"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, one, run, transaction } from "@/lib/db";
import { assertMember, hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { audit } from "@/lib/gamification";
import { ageFromBirthDate, madridNow, stamp } from "@/lib/time";
import { EMAIL_RE, USERNAME_RE, isValidDate, passwordProblem, readImageFile, text, type ActionState } from "@/lib/validation";

function returnTo(formData: FormData, fallback: string): string {
  const value = String(formData.get("return_to") ?? "");
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

/* ------------------------------------------------------------------ */
/* Quest registration                                                  */
/* ------------------------------------------------------------------ */

export async function registerForQuestAction(formData: FormData): Promise<void> {
  const user = await assertMember();
  const questId = Number(formData.get("quest_id"));
  const guardianCheckbox = formData.get("guardian_confirm") === "on";

  const quest = one<{
    id: number;
    slug: string;
    title: string;
    status: string;
    starts_at: string;
    capacity: number;
    approval_required: number;
    min_age: number;
  }>(
    `SELECT id, slug, title, status, starts_at, capacity, approval_required, min_age FROM quests WHERE id = ?`,
    questId,
  );

  if (!quest) redirect("/dashboard/quests?err=missing");
  const detailUrl = `/quests/${quest.slug}`;

  if (quest.status !== "published") redirect(`${detailUrl}?err=closed`);
  if (quest.starts_at < madridNow()) redirect(`${detailUrl}?err=past`);

  const age = ageFromBirthDate(user.birth_date);
  if (age === null) redirect(`${detailUrl}?err=profile`);
  if (age < Number(quest.min_age)) redirect(`${detailUrl}?err=age`);

  const isMinor = age < 18;

  if (isMinor) {
    const profile = one<{ guardian_name: string | null; guardian_email: string | null }>(
      `SELECT guardian_name, guardian_email FROM users WHERE id = ?`,
      user.id,
    );
    if (!profile?.guardian_name || !profile?.guardian_email) {
      redirect(`${detailUrl}?err=guardian-missing`);
    }
    if (!user.guardian_consent && !guardianCheckbox) {
      redirect(`${detailUrl}?err=guardian`);
    }
  }

  const existing = one<{ id: number; status: string }>(
    `SELECT id, status FROM registrations WHERE quest_id = ? AND user_id = ?`,
    questId,
    user.id,
  );

  if (existing && existing.status !== "cancelled" && existing.status !== "rejected") {
    redirect(`${detailUrl}?err=already`);
  }
  if (existing && existing.status === "rejected") {
    redirect(`${detailUrl}?err=rejected`);
  }

  const taken = Number(
    (
      one<{ c: number }>(
        `SELECT COUNT(*) AS c FROM registrations WHERE quest_id = ? AND status IN ('approved','completed')`,
        questId,
      ) ?? { c: 0 }
    ).c,
  );
  const isFull = taken >= Number(quest.capacity);

  let status: string;
  if (isFull) status = "waitlisted";
  else if (quest.approval_required === 1) status = "pending";
  else status = "approved";

  const now = stamp();
  transaction(() => {
    if (isMinor && guardianCheckbox && !user.guardian_consent) {
      run(`UPDATE users SET guardian_consent = 1 WHERE id = ?`, user.id);
    }
    if (existing) {
      run(
        `UPDATE registrations SET status = ?, guardian_consent = ?, updated_at = ?, note = NULL,
           attended = 0, completed = 0, hours_awarded = 0
         WHERE id = ?`,
        status,
        isMinor ? 1 : 0,
        now,
        existing.id,
      );
    } else {
      run(
        `INSERT INTO registrations (quest_id, user_id, status, attended, completed, hours_awarded,
           guardian_consent, created_at, updated_at)
         VALUES (?, ?, ?, 0, 0, 0, ?, ?, ?)`,
        questId,
        user.id,
        status,
        isMinor ? 1 : 0,
        now,
        now,
      );
    }
    audit(
      getDb(),
      user.id,
      "registration",
      isFull
        ? `Joined the waitlist for ${quest.title}.`
        : `Registered for ${quest.title}.`,
    );
  });

  revalidatePath(detailUrl);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/log");
  redirect(`${detailUrl}?ok=${isFull ? "waitlisted" : "registered"}`);
}

export async function cancelRegistrationAction(formData: FormData): Promise<void> {
  const user = await assertMember();
  const registrationId = Number(formData.get("registration_id"));
  const back = returnTo(formData, "/dashboard/log");

  const registration = one<{ id: number; user_id: number; status: string; quest_id: number; title: string; slug: string }>(
    `SELECT r.id, r.user_id, r.status, r.quest_id, q.title, q.slug
     FROM registrations r JOIN quests q ON q.id = r.quest_id
     WHERE r.id = ?`,
    registrationId,
  );

  if (!registration || Number(registration.user_id) !== user.id) {
    redirect(`${back}?err=notfound`);
  }
  if (!["pending", "approved", "waitlisted"].includes(registration.status)) {
    redirect(`${back}?err=locked`);
  }

  run(
    `UPDATE registrations SET status = 'cancelled', updated_at = ? WHERE id = ?`,
    stamp(),
    registrationId,
  );
  audit(getDb(), user.id, "registration", `Withdrew from ${registration.title}.`);

  revalidatePath(back);
  revalidatePath(`/quests/${registration.slug}`);
  revalidatePath("/dashboard");
  redirect(`${back}?ok=cancelled`);
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await assertMember();
  const name = text(formData.get("name"));
  const username = text(formData.get("username")).toLowerCase();
  const bio = text(formData.get("bio")).slice(0, 500);
  const location = text(formData.get("location"));
  const interests = text(formData.get("interests")).slice(0, 200);
  const categories = formData.getAll("categories").map(String).filter(Boolean).slice(0, 6);
  const removeAvatar = formData.get("remove_avatar") === "on";

  if (name.length < 2) return { error: "Your name needs at least 2 characters." };
  if (!USERNAME_RE.test(username))
    return { error: "Usernames are 3–20 characters: letters, numbers, dots or underscores." };
  if (!location) return { error: "Add your city or town." };

  const clash = one<{ id: number }>(
    `SELECT id FROM users WHERE username = ? AND id != ?`,
    username,
    user.id,
  );
  if (clash) return { error: "That username is already taken." };

  let avatar: string | null | undefined;
  try {
    const uploaded = await readImageFile(formData.get("avatar"));
    if (uploaded) avatar = uploaded;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not read that image." };
  }

  run(
    `UPDATE users SET name = ?, username = ?, bio = ?, location = ?, interests = ?, categories = ? WHERE id = ?`,
    name,
    username,
    bio || null,
    location,
    interests || null,
    JSON.stringify(categories),
    user.id,
  );
  if (removeAvatar) run(`UPDATE users SET avatar_url = NULL WHERE id = ?`, user.id);
  if (avatar) run(`UPDATE users SET avatar_url = ? WHERE id = ?`, avatar, user.id);

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { ok: true, message: "Profile updated." };
}

export async function updateGuardianAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await assertMember();
  const guardianName = text(formData.get("guardian_name"));
  const guardianEmail = text(formData.get("guardian_email")).toLowerCase();
  const confirmed = formData.get("guardian_confirm") === "on";

  if (!guardianName) return { error: "Add the name of your parent or guardian." };
  if (!EMAIL_RE.test(guardianEmail)) return { error: "That guardian email doesn't look right." };
  if (!confirmed) return { error: "Tick the box to confirm your guardian has authorised your participation." };

  run(
    `UPDATE users SET guardian_name = ?, guardian_email = ?, guardian_consent = 1 WHERE id = ?`,
    guardianName,
    guardianEmail,
    user.id,
  );
  audit(getDb(), user.id, "guardian", "Guardian authorisation recorded.");
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Guardian authorisation recorded — you can now join Quests." };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await assertMember();
  const current = String(formData.get("current_password") ?? "");
  const next = String(formData.get("new_password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");

  const row = one<{ password_hash: string }>(`SELECT password_hash FROM users WHERE id = ?`, user.id);
  if (!row || !verifyPassword(current, row.password_hash)) {
    return { error: "Your current password is not correct." };
  }
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  if (next !== confirm) return { error: "The new passwords don't match." };

  run(`UPDATE users SET password_hash = ? WHERE id = ?`, hashPassword(next), user.id);
  run(`DELETE FROM sessions WHERE user_id = ?`, user.id);
  await startSession(user.id);
  audit(getDb(), user.id, "security", "Password changed.");
  return { ok: true, message: "Password updated. Other devices have been signed out." };
}

export async function updateBirthDateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await assertMember();
  const birthDate = text(formData.get("birth_date"));
  if (!isValidDate(birthDate)) return { error: "Add a valid date." };
  const age = ageFromBirthDate(birthDate);
  if (age === null || age < 13) return { error: "VOLUNTEEN is open to ages 13 and up." };
  if (age < 18 && !user.guardian_consent) {
    return { error: "Under 18? Ask the team to update your date of birth after guardian authorisation." };
  }
  run(`UPDATE users SET birth_date = ? WHERE id = ?`, birthDate, user.id);
  revalidatePath("/dashboard/profile");
  return { ok: true, message: "Date of birth updated." };
}
