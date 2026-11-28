"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getDb, one, run } from "@/lib/db";
import { hashPassword, startSession, verifyPassword, destroySession, getSessionUser } from "@/lib/auth";
import { audit } from "@/lib/gamification";
import { ageFromBirthDate, stamp } from "@/lib/time";
import { EMAIL_RE, USERNAME_RE, isValidDate, passwordProblem, text, type ActionState } from "@/lib/validation";

function safeNext(raw: FormDataEntryValue | null, fallback: string): string {
  const value = String(raw ?? "");
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = text(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"), "");

  if (!email || !password) return { error: "Enter your email and password." };

  const user = one<{
    id: number;
    password_hash: string;
    role: string;
    status: string;
  }>(`SELECT id, password_hash, role, status FROM users WHERE email = ?`, email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: "That email and password combination doesn't match an account." };
  }
  if (user.status === "suspended") {
    return { error: "This account is suspended. Contact the VOLUNTEEN team." };
  }

  await startSession(Number(user.id));
  run(`UPDATE users SET last_login_at = ? WHERE id = ?`, stamp(), Number(user.id));

  const target = next || (user.role === "admin" ? "/hq" : "/dashboard");
  revalidatePath("/", "layout");
  redirect(target);
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = text(formData.get("name"));
  const username = text(formData.get("username")).toLowerCase();
  const email = text(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const birthDate = text(formData.get("birth_date"));
  const location = text(formData.get("location"));
  const bio = text(formData.get("bio")).slice(0, 400);
  const categories = formData.getAll("categories").map(String).filter(Boolean).slice(0, 6);
  const interests = text(formData.get("interests")).slice(0, 200);
  const guardianName = text(formData.get("guardian_name"));
  const guardianEmail = text(formData.get("guardian_email")).toLowerCase();
  const guardianConfirmed = formData.get("guardian_confirm") === "on";
  const termsAccepted = formData.get("terms") === "on";

  if (name.length < 2) return { error: "Tell us your name (at least 2 characters)." };
  if (!USERNAME_RE.test(username))
    return { error: "Usernames are 3–20 characters: letters, numbers, dots or underscores." };
  if (!EMAIL_RE.test(email)) return { error: "That email address doesn't look right." };
  const pwProblem = passwordProblem(password);
  if (pwProblem) return { error: pwProblem };
  if (password !== confirm) return { error: "The two passwords don't match." };
  if (!isValidDate(birthDate)) return { error: "Add your date of birth — it decides which Quests you can join." };
  if (!location) return { error: "Add your city or town." };
  if (!termsAccepted) return { error: "You need to accept the participation terms to join." };

  const age = ageFromBirthDate(birthDate);
  if (age === null || age < 13) return { error: "VOLUNTEEN is open to ages 13 and up." };
  if (age > 30) return { error: "VOLUNTEEN is designed for young people up to 30." };

  const isMinor = age < 18;
  if (isMinor) {
    if (!guardianName || !guardianEmail || !EMAIL_RE.test(guardianEmail)) {
      return { error: "Under 18? Add a guardian's name and email so we can register their authorisation." };
    }
    if (!guardianConfirmed) {
      return { error: "A guardian must authorise your participation before you create the account." };
    }
  }

  const existingEmail = one<{ id: number }>(`SELECT id FROM users WHERE email = ?`, email);
  if (existingEmail) return { error: "An account already exists with that email. Try signing in." };
  const existingUsername = one<{ id: number }>(`SELECT id FROM users WHERE username = ?`, username);
  if (existingUsername) return { error: "That username is taken. Try another one." };

  const result = run(
    `INSERT INTO users (email, password_hash, name, username, role, status, birth_date, guardian_name,
       guardian_email, guardian_consent, bio, avatar_url, location, interests, categories, created_at)
     VALUES (?, ?, ?, ?, 'member', 'active', ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`,
    email,
    hashPassword(password),
    name,
    username,
    birthDate,
    isMinor ? guardianName : null,
    isMinor ? guardianEmail : null,
    isMinor && guardianConfirmed ? 1 : 0,
    bio,
    location,
    interests,
    JSON.stringify(categories),
    stamp(),
  );

  const userId = Number(result.lastInsertRowid);
  audit(getDb(), userId, "welcome", "Joined the VOLUNTEEN community.");
  await startSession(userId);
  revalidatePath("/", "layout");
  redirect("/dashboard?welcome=1");
}

export async function signOutAction(): Promise<void> {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function switchAccountHint(): Promise<void> {
  const user = await getSessionUser();
  if (user) await destroySession();
  redirect("/login");
}
