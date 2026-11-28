import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { one, run } from "./db";
import { stamp } from "./time";
import { hashPassword, verifyPassword } from "./password";

export { hashPassword, verifyPassword };

export const SESSION_COOKIE = "vt_session";
const SESSION_DAYS = Math.max(1, Number(process.env.SESSION_DAYS || 14));

export type SessionUser = {
  id: number;
  email: string;
  name: string;
  username: string;
  role: "member" | "admin";
  status: "active" | "suspended";
  avatar_url: string | null;
  location: string | null;
  birth_date: string | null;
  guardian_consent: number;
};

/* ---------------- sessions ---------------- */

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Creates a session row and sets the http-only cookie. Server actions only. */
export async function startSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  run(
    `INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`,
    hashToken(token),
    userId,
    stamp(),
    expires.toISOString(),
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    run(`DELETE FROM sessions WHERE token = ?`, hashToken(token));
  }
  jar.delete(SESSION_COOKIE);
}

/** Reads the current user from the session cookie (deduped per request). */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const row = one<SessionUser & { expires_at: string }>(
    `SELECT u.id, u.email, u.name, u.username, u.role, u.status, u.avatar_url, u.location,
            u.birth_date, u.guardian_consent, s.expires_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ?`,
    hashToken(token),
  );

  if (!row) return null;
  if (row.expires_at < new Date().toISOString()) {
    run(`DELETE FROM sessions WHERE token = ?`, hashToken(token));
    return null;
  }
  if (row.status === "suspended") return null;

  return {
    id: Number(row.id),
    email: row.email,
    name: row.name,
    username: row.username,
    role: row.role,
    status: row.status,
    avatar_url: row.avatar_url,
    location: row.location,
    birth_date: row.birth_date,
    guardian_consent: Number(row.guardian_consent),
  };
});

/** Server-side guard for member routes. Never rely on middleware alone. */
export async function requireMember(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard");
  return user;
}

/** Server-side guard for HQ routes. Membership is not enough. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/hq");
  if (user.role !== "admin") redirect("/dashboard?denied=hq");
  return user;
}

/** For server actions: throws instead of redirecting. */
export async function assertAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new AuthError("You need to sign in to do that.");
  if (user.role !== "admin") throw new AuthError("Only VOLUNTEEN HQ staff can do that.");
  return user;
}

export async function assertMember(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new AuthError("You need to sign in to do that.");
  return user;
}

export class AuthError extends Error {}
