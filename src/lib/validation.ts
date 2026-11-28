export type ActionState = { error?: string; message?: string; ok?: boolean };
export const EMPTY_STATE: ActionState = {};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const USERNAME_RE = /^[a-z0-9._]{3,20}$/i;

export function text(value: FormDataEntryValue | null | undefined): string {
  return String(value ?? "").trim();
}

export function passwordProblem(password: string): string | null {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[a-zA-Z]/.test(password)) return "Include at least one letter.";
  if (!/[0-9]/.test(password)) return "Include at least one number.";
  return null;
}

export function isValidDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

export function isValidDateTime(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

/** Reads an uploaded image and returns a data URL, or null when nothing was sent. */
export async function readImageFile(
  file: FormDataEntryValue | null,
  maxBytes = 600_000,
): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type)) {
    throw new Error("Images must be PNG, JPEG, WebP, GIF or AVIF.");
  }
  if (file.size > maxBytes) {
    throw new Error(`That image is too large (max ${Math.round(maxBytes / 1000)} KB).`);
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buffer.toString("base64")}`;
}

export function oneOf<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}
