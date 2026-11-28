"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, one, run, transaction } from "@/lib/db";
import { assertAdmin } from "@/lib/auth";
import { audit, awardManual, evaluateAchievements, getProgress, revokeManual } from "@/lib/gamification";
import { addHours, stamp } from "@/lib/time";
import { parseList, slugify, toFloat, toInt } from "@/lib/utils";
import {
  EMAIL_RE,
  EMPTY_STATE,
  isValidDateTime,
  oneOf,
  readImageFile,
  text,
  type ActionState,
} from "@/lib/validation";

function back(formData: FormData, fallback: string): string {
  const value = String(formData.get("return_to") ?? "");
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

function uniqueSlug(table: "quests" | "partners", base: string, excludeId = 0): string {
  let candidate = base || "item";
  let suffix = 2;
  for (;;) {
    const clash = one<{ id: number }>(
      `SELECT id FROM ${table} WHERE slug = ? AND id != ?`,
      candidate,
      excludeId,
    );
    if (!clash) return candidate;
    candidate = `${base}-${suffix++}`;
    if (suffix > 200) return `${base}-${Date.now()}`;
  }
}

/* ================================================================== */
/* Quests                                                             */
/* ================================================================== */

export async function saveQuestAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("id"), 0);
  const title = text(formData.get("title"));
  const summary = text(formData.get("summary"));
  const description = text(formData.get("description"));
  const categoryId = toInt(formData.get("category_id"), 0);
  const partnerRaw = text(formData.get("partner_id"));
  const partnerId = partnerRaw ? Number(partnerRaw) : null;
  const location = text(formData.get("location"));
  const address = text(formData.get("address"));
  const startsAt = text(formData.get("starts_at"));
  const hours = toFloat(formData.get("hours"), 3);
  const capacity = toInt(formData.get("capacity"), 10);
  const difficulty = oneOf(text(formData.get("difficulty")), ["easy", "medium", "hard"] as const, "easy");
  const type = oneOf(text(formData.get("type")), ["field", "workshop", "remote", "event"] as const, "field");
  const minAge = toInt(formData.get("min_age"), 14);
  const approvalRequired = formData.get("approval_required") === "on" ? 1 : 0;
  const status = oneOf(text(formData.get("status")), ["draft", "published", "archived"] as const, "draft");
  const coverAccent = oneOf(
    text(formData.get("cover_accent")),
    ["teal", "pink", "yellow", "violet", "blue"] as const,
    "teal",
  );
  const coverUrlText = text(formData.get("cover_url"));
  const removeCover = formData.get("remove_cover") === "on";
  const safety = text(formData.get("safety"));

  if (title.length < 4) return { error: "Give the Quest a title (at least 4 characters)." };
  if (summary.length < 10) return { error: "The short summary needs at least 10 characters — it is what members see on the card." };
  if (description.length < 30) return { error: "The mission briefing needs a bit more detail (at least 30 characters)." };
  if (!categoryId) return { error: "Choose a category." };
  if (!location) return { error: "Add a location." };
  if (!isValidDateTime(startsAt)) return { error: "Add a start date and time." };
  if (hours <= 0 || hours > 24) return { error: "Verified hours must be between 0 and 24." };
  if (capacity < 1 || capacity > 500) return { error: "Capacity must be between 1 and 500." };
  if (minAge < 13 || minAge > 30) return { error: "Minimum age must be between 13 and 30." };

  let cover: string | null | undefined;
  try {
    cover = await readImageFile(formData.get("cover"), 900_000);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not read that image." };
  }
  if (coverUrlText && !/^https?:\/\//i.test(coverUrlText) && !coverUrlText.startsWith("data:image/")) {
    return { error: "Cover image URLs must start with http:// or https://." };
  }

  const endsAt = addHours(startsAt, hours);
  const now = stamp();
  const slug = uniqueSlug("quests", slugify(title));

  let questId = id;

  transaction(() => {
    if (id) {
      const existing = one<{ published_at: string | null }>(
        `SELECT published_at FROM quests WHERE id = ?`,
        id,
      );
      if (!existing) throw new Error("Quest not found.");
      run(
        `UPDATE quests SET title = ?, summary = ?, description = ?, objectives = ?, activities = ?,
           requirements = ?, bring = ?, safety = ?, category_id = ?, partner_id = ?, location = ?,
           address = ?, starts_at = ?, ends_at = ?, capacity = ?, difficulty = ?, type = ?, hours = ?,
           status = ?, cover_accent = ?, approval_required = ?, min_age = ?, updated_at = ?,
           published_at = ?
         WHERE id = ?`,
        title,
        summary,
        description,
        JSON.stringify(parseList(formData.get("objectives"))),
        JSON.stringify(parseList(formData.get("activities"))),
        JSON.stringify(parseList(formData.get("requirements"))),
        JSON.stringify(parseList(formData.get("bring"))),
        safety || null,
        categoryId,
        partnerId,
        location,
        address || null,
        startsAt,
        endsAt,
        capacity,
        difficulty,
        type,
        hours,
        status,
        coverAccent,
        approvalRequired,
        minAge,
        now,
        existing.published_at ?? (status === "published" ? now : null),
        id,
      );
      if (cover) run(`UPDATE quests SET cover_url = ? WHERE id = ?`, cover, id);
      else if (removeCover) run(`UPDATE quests SET cover_url = NULL WHERE id = ?`, id);
      else if (coverUrlText) run(`UPDATE quests SET cover_url = ? WHERE id = ?`, coverUrlText, id);
    } else {
      const result = run(
        `INSERT INTO quests (slug, title, summary, description, objectives, activities, requirements, bring,
           safety, category_id, partner_id, location, address, starts_at, ends_at, capacity, difficulty, type,
           hours, status, cover_url, cover_accent, approval_required, min_age, created_by, created_at,
           updated_at, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        slug,
        title,
        summary,
        description,
        JSON.stringify(parseList(formData.get("objectives"))),
        JSON.stringify(parseList(formData.get("activities"))),
        JSON.stringify(parseList(formData.get("requirements"))),
        JSON.stringify(parseList(formData.get("bring"))),
        safety || null,
        categoryId,
        partnerId,
        location,
        address || null,
        startsAt,
        endsAt,
        capacity,
        difficulty,
        type,
        hours,
        status,
        cover ?? (coverUrlText || null),
        coverAccent,
        approvalRequired,
        minAge,
        admin.id,
        now,
        now,
        status === "published" ? now : null,
      );
      questId = Number(result.lastInsertRowid);
    }
    audit(
      getDb(),
      admin.id,
      "hq",
      `${id ? "Updated" : "Created"} Quest "${title}" (${status}).`,
    );
  });

  revalidatePath("/hq/quests");
  revalidatePath("/dashboard/quests");
  revalidatePath("/quests");
  redirect(`/hq/quests/${questId}?ok=saved`);
}

export async function setQuestStatusAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("quest_id"), 0);
  const status = oneOf(text(formData.get("status")), ["draft", "published", "archived"] as const, "draft");
  const quest = one<{ title: string; published_at: string | null }>(
    `SELECT title, published_at FROM quests WHERE id = ?`,
    id,
  );
  if (!quest) redirect("/hq/quests?err=missing");

  run(
    `UPDATE quests SET status = ?, updated_at = ?, published_at = ? WHERE id = ?`,
    status,
    stamp(),
    quest.published_at ?? (status === "published" ? stamp() : null),
    id,
  );
  audit(getDb(), admin.id, "hq", `Set "${quest.title}" to ${status}.`);

  revalidatePath("/hq/quests");
  revalidatePath(`/hq/quests/${id}`);
  revalidatePath("/quests");
  revalidatePath("/dashboard/quests");
  redirect(back(formData, `/hq/quests/${id}`) + `?ok=${status}`);
}

export async function deleteQuestAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("quest_id"), 0);
  const quest = one<{ title: string }>(`SELECT title FROM quests WHERE id = ?`, id);
  if (!quest) redirect("/hq/quests?err=missing");

  run(`DELETE FROM quests WHERE id = ?`, id);
  audit(getDb(), admin.id, "hq", `Deleted Quest "${quest.title}".`);
  revalidatePath("/hq/quests");
  revalidatePath("/quests");
  redirect("/hq/quests?ok=deleted");
}

/* ================================================================== */
/* Registrations                                                      */
/* ================================================================== */

export async function reviewRegistrationAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("registration_id"), 0);
  const decision = oneOf(
    text(formData.get("decision")),
    ["approved", "rejected", "waitlisted", "cancelled"] as const,
    "approved",
  );
  const target = back(formData, "/hq/registrations");

  const registration = one<{
    id: number;
    user_id: number;
    status: string;
    quest_id: number;
    capacity: number;
    title: string;
    member_name: string;
  }>(
    `SELECT r.id, r.user_id, r.status, r.quest_id, q.capacity, q.title, u.name AS member_name
     FROM registrations r JOIN quests q ON q.id = r.quest_id JOIN users u ON u.id = r.user_id
     WHERE r.id = ?`,
    id,
  );
  if (!registration) redirect(`${target}?err=missing`);
  if (registration.status === "completed") redirect(`${target}?err=locked`);

  if (decision === "approved") {
    const taken = Number(
      (
        one<{ c: number }>(
          `SELECT COUNT(*) AS c FROM registrations WHERE quest_id = ? AND status IN ('approved','completed')`,
          registration.quest_id,
        ) ?? { c: 0 }
      ).c,
    );
    if (taken >= Number(registration.capacity)) {
      run(`UPDATE registrations SET status = 'waitlisted', updated_at = ? WHERE id = ?`, stamp(), id);
      revalidatePath(target);
      redirect(`${target}?err=full`);
    }
  }

  run(`UPDATE registrations SET status = ?, updated_at = ? WHERE id = ?`, decision, stamp(), id);
  audit(
    getDb(),
    registration.user_id,
    "registration",
    `Your registration for ${registration.title} was ${decision}.`,
  );
  audit(getDb(), admin.id, "hq", `Set ${registration.member_name}'s registration to ${decision}.`);

  revalidatePath(target);
  revalidatePath("/hq/registrations");
  revalidatePath("/dashboard/log");
  redirect(`${target}?ok=${decision}`);
}

export async function markAttendanceAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("registration_id"), 0);
  const attended = formData.get("attended") === "1" ? 1 : 0;
  const target = back(formData, "/hq/registrations");

  const registration = one<{ user_id: number; status: string; title: string }>(
    `SELECT r.user_id, r.status, q.title FROM registrations r JOIN quests q ON q.id = r.quest_id WHERE r.id = ?`,
    id,
  );
  if (!registration) redirect(`${target}?err=missing`);
  if (registration.status !== "approved") redirect(`${target}?err=not-approved`);

  run(`UPDATE registrations SET attended = ?, updated_at = ? WHERE id = ?`, attended, stamp(), id);
  audit(getDb(), admin.id, "hq", `Attendance ${attended ? "confirmed" : "cleared"} for ${registration.title}.`);
  revalidatePath(target);
  revalidatePath("/hq/registrations");
  redirect(`${target}?ok=attendance`);
}

export async function validateCompletionAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("registration_id"), 0);
  const hours = toFloat(formData.get("hours"), 0);

  if (hours <= 0 || hours > 24) return { error: "Verified hours must be between 0 and 24." };

  const registration = one<{
    user_id: number;
    status: string;
    attended: number;
    title: string;
    quest_id: number;
    member_name: string;
  }>(
    `SELECT r.user_id, r.status, r.attended, q.title, q.id AS quest_id, u.name AS member_name
     FROM registrations r JOIN quests q ON q.id = r.quest_id JOIN users u ON u.id = r.user_id
     WHERE r.id = ?`,
    id,
  );

  if (!registration) return { error: "Registration not found." };
  if (registration.status !== "approved") return { error: "Only approved registrations can be validated." };
  if (!registration.attended) return { error: "Confirm attendance before validating completion." };

  const before = getProgress(getDb(), Number(registration.user_id));

  transaction(() => {
    run(
      `UPDATE registrations SET status = 'completed', completed = 1, hours_awarded = ?, attended = 1, updated_at = ?
       WHERE id = ?`,
      hours,
      stamp(),
      id,
    );
    evaluateAchievements(getDb(), Number(registration.user_id), registration.quest_id);
    audit(
      getDb(),
      Number(registration.user_id),
      "completion",
      `${registration.title} validated · ${hours}h added to your impact.`,
    );
    audit(
      getDb(),
      admin.id,
      "hq",
      `Validated ${registration.member_name}'s participation in "${registration.title}" (${hours} h).`,
    );
  });

  const after = getProgress(getDb(), Number(registration.user_id));

  revalidatePath("/hq/registrations");
  revalidatePath("/hq");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/log");
  revalidatePath("/dashboard/achievements");
  revalidatePath(`/hq/members/${registration.user_id}`);

  const levelled = after.levelIndex > before.levelIndex;
  return {
    ok: true,
    message: levelled
      ? `Validated ${hours} h. ${registration.member_name} reached ${after.level.name}!`
      : `Validated ${hours} h for ${registration.member_name}.`,
  };
}

export async function validateCompletionFormAction(formData: FormData): Promise<void> {
  const target = back(formData, "/hq/registrations");
  const result = await validateCompletionAction(EMPTY_STATE, formData);
  revalidatePath(target);
  redirect(`${target}?${result.ok ? "ok=validated" : "err=validation"}`);
}

export async function promoteWaitlistAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("registration_id"), 0);
  const target = back(formData, "/hq/registrations");

  const registration = one<{
    user_id: number;
    status: string;
    quest_id: number;
    capacity: number;
    title: string;
  }>(
    `SELECT r.user_id, r.status, r.quest_id, q.capacity, q.title
     FROM registrations r JOIN quests q ON q.id = r.quest_id WHERE r.id = ?`,
    id,
  );
  if (!registration || registration.status !== "waitlisted") redirect(`${target}?err=missing`);

  const taken = Number(
    (
      one<{ c: number }>(
        `SELECT COUNT(*) AS c FROM registrations WHERE quest_id = ? AND status IN ('approved','completed')`,
        registration.quest_id,
      ) ?? { c: 0 }
    ).c,
  );
  if (taken >= Number(registration.capacity)) redirect(`${target}?err=full`);

  run(`UPDATE registrations SET status = 'approved', updated_at = ? WHERE id = ?`, stamp(), id);
  audit(getDb(), registration.user_id, "registration", `You are off the waitlist for ${registration.title}.`);
  audit(getDb(), admin.id, "hq", `Promoted a waitlisted spot for "${registration.title}".`);

  revalidatePath(target);
  revalidatePath("/hq/registrations");
  redirect(`${target}?ok=promoted`);
}

/* ================================================================== */
/* Partners                                                           */
/* ================================================================== */

export async function savePartnerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("id"), 0);
  const name = text(formData.get("name"));
  const description = text(formData.get("description"));
  const contactName = text(formData.get("contact_name"));
  const contactEmail = text(formData.get("contact_email")).toLowerCase();
  const contactPhone = text(formData.get("contact_phone"));
  const website = text(formData.get("website"));
  const location = text(formData.get("location"));
  const status = oneOf(text(formData.get("status")), ["active", "pending", "paused"] as const, "active");

  if (name.length < 2) return { error: "Add the organisation name." };
  if (description.length < 10) return { error: "Add a short description (at least 10 characters)." };
  if (contactEmail && !EMAIL_RE.test(contactEmail)) return { error: "That contact email doesn't look right." };
  if (website && !/^https?:\/\//i.test(website)) return { error: "Website must start with http:// or https://." };

  let logo: string | null | undefined;
  try {
    logo = await readImageFile(formData.get("logo"), 400_000);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not read that image." };
  }

  if (id) {
    run(
      `UPDATE partners SET name = ?, description = ?, contact_name = ?, contact_email = ?, contact_phone = ?,
         website = ?, location = ?, status = ? WHERE id = ?`,
      name,
      description,
      contactName || null,
      contactEmail || null,
      contactPhone || null,
      website || null,
      location || null,
      status,
      id,
    );
    if (logo) run(`UPDATE partners SET logo_url = ? WHERE id = ?`, logo, id);
    if (formData.get("remove_logo") === "on") run(`UPDATE partners SET logo_url = NULL WHERE id = ?`, id);
  } else {
    const slug = uniqueSlug("partners", slugify(name));
    run(
      `INSERT INTO partners (name, slug, description, logo_url, contact_name, contact_email, contact_phone,
         website, location, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      name,
      slug,
      description,
      logo ?? null,
      contactName || null,
      contactEmail || null,
      contactPhone || null,
      website || null,
      location || null,
      status,
      stamp(),
    );
  }

  audit(getDb(), admin.id, "hq", `${id ? "Updated" : "Added"} partner "${name}".`);
  revalidatePath("/hq/partners");
  revalidatePath("/");
  return { ok: true, message: `${name} saved.` };
}

export async function deletePartnerAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("partner_id"), 0);
  const partner = one<{ name: string; quests: number }>(
    `SELECT p.name, (SELECT COUNT(*) FROM quests q WHERE q.partner_id = p.id) AS quests FROM partners p WHERE p.id = ?`,
    id,
  );
  if (!partner) redirect("/hq/partners?err=missing");
  if (Number(partner.quests) > 0) redirect("/hq/partners?err=has-quests");

  run(`DELETE FROM partners WHERE id = ?`, id);
  audit(getDb(), admin.id, "hq", `Removed partner "${partner.name}".`);
  revalidatePath("/hq/partners");
  redirect("/hq/partners?ok=deleted");
}

/* ================================================================== */
/* Members                                                            */
/* ================================================================== */

export async function setMemberStatusAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("user_id"), 0);
  const status = text(formData.get("status")) === "suspended" ? "suspended" : "active";
  const target = back(formData, `/hq/members/${id}`);

  const member = one<{ name: string; role: string }>(`SELECT name, role FROM users WHERE id = ?`, id);
  if (!member) redirect(`${target}?err=missing`);
  if (member.role === "admin") redirect(`${target}?err=admin`);

  run(`UPDATE users SET status = ? WHERE id = ?`, status, id);
  if (status === "suspended") run(`DELETE FROM sessions WHERE user_id = ?`, id);
  audit(getDb(), admin.id, "hq", `${status === "suspended" ? "Suspended" : "Reactivated"} ${member.name}.`);
  revalidatePath("/hq/members");
  revalidatePath(target);
  redirect(`${target}?ok=${status}`);
}

export async function setMemberRoleAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("user_id"), 0);
  const role = text(formData.get("role")) === "admin" ? "admin" : "member";
  const target = back(formData, `/hq/members/${id}`);

  if (id === admin.id && role === "member") redirect(`${target}?err=self`);

  const member = one<{ name: string }>(`SELECT name FROM users WHERE id = ?`, id);
  if (!member) redirect(`${target}?err=missing`);

  run(`UPDATE users SET role = ? WHERE id = ?`, role, id);
  audit(getDb(), admin.id, "hq", `${member.name} is now ${role === "admin" ? "an HQ administrator" : "a member"}.`);
  revalidatePath("/hq/members");
  revalidatePath(target);
  redirect(`${target}?ok=role`);
}

export async function awardBadgeAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const userId = toInt(formData.get("user_id"), 0);
  const slug = text(formData.get("slug"));
  const target = back(formData, `/hq/members/${userId}`);

  const ok = awardManual(getDb(), userId, slug);
  audit(getDb(), admin.id, "hq", `${ok ? "Awarded" : "Attempted to award"} badge "${slug}".`);
  revalidatePath(target);
  revalidatePath("/dashboard/achievements");
  redirect(`${target}?ok=${ok ? "badge" : "noop"}`);
}

export async function revokeBadgeAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const userId = toInt(formData.get("user_id"), 0);
  const slug = text(formData.get("slug"));
  const target = back(formData, `/hq/members/${userId}`);

  revokeManual(getDb(), userId, slug);
  audit(getDb(), admin.id, "hq", `Revoked badge "${slug}" from member ${userId}.`);
  revalidatePath(target);
  revalidatePath("/dashboard/achievements");
  redirect(`${target}?ok=revoked`);
}

/* ================================================================== */
/* Achievements                                                       */
/* ================================================================== */

export async function saveAchievementAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("id"), 0);
  const name = text(formData.get("name"));
  const description = text(formData.get("description"));
  const icon = text(formData.get("icon")) || "⭐";
  const tier = oneOf(text(formData.get("tier")), ["bronze", "silver", "gold", "legend"] as const, "bronze");
  const criteriaType = oneOf(
    text(formData.get("criteria_type")),
    ["quests", "hours", "categories", "partners", "category", "manual"] as const,
    "quests",
  );
  const criteriaValue = toInt(formData.get("criteria_value"), 1);
  const criteriaExtra = text(formData.get("criteria_extra")) || null;

  if (name.length < 3) return { error: "Give the badge a name." };
  if (description.length < 10) return { error: "Describe how the badge is earned." };
  if (criteriaType !== "manual" && (criteriaValue < 1 || criteriaValue > 500)) {
    return { error: "Set a threshold between 1 and 500." };
  }
  if (criteriaType === "category" && !criteriaExtra) {
    return { error: "Choose which category this badge counts." };
  }

  if (id) {
    run(
      `UPDATE achievements SET name = ?, description = ?, icon = ?, tier = ?, criteria_type = ?,
         criteria_value = ?, criteria_extra = ? WHERE id = ?`,
      name,
      description,
      icon,
      tier,
      criteriaType,
      criteriaValue,
      criteriaExtra,
      id,
    );
  } else {
    const slug = slugify(name);
    const clash = one<{ id: number }>(`SELECT id FROM achievements WHERE slug = ?`, slug);
    if (clash) return { error: "A badge with that name already exists." };
    run(
      `INSERT INTO achievements (slug, name, description, icon, tier, criteria_type, criteria_value, criteria_extra)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      slug,
      name,
      description,
      icon,
      tier,
      criteriaType,
      criteriaValue,
      criteriaExtra,
    );
  }

  audit(getDb(), admin.id, "hq", `${id ? "Updated" : "Created"} badge "${name}".`);
  revalidatePath("/hq/achievements");
  revalidatePath("/dashboard/achievements");
  return { ok: true, message: `${name} saved.` };
}

export async function deleteAchievementAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = toInt(formData.get("achievement_id"), 0);
  const row = one<{ name: string }>(`SELECT name FROM achievements WHERE id = ?`, id);
  if (!row) redirect("/hq/achievements?err=missing");
  run(`DELETE FROM achievements WHERE id = ?`, id);
  audit(getDb(), admin.id, "hq", `Deleted badge "${row.name}".`);
  revalidatePath("/hq/achievements");
  redirect("/hq/achievements?ok=deleted");
}

