export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function plural(count: number, singular: string, pluralForm?: string): string {
  return count === 1 ? singular : pluralForm ?? `${singular}s`;
}

export function parseList(raw: FormDataEntryValue | null | undefined): string[] {
  return String(raw ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseCsv(raw: FormDataEntryValue | null | undefined): string[] {
  return String(raw ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toInt(raw: FormDataEntryValue | null | undefined, fallback = 0): number {
  const n = Number(String(raw ?? "").trim());
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function toFloat(raw: FormDataEntryValue | null | undefined, fallback = 0): number {
  const n = Number(String(raw ?? "").replace(",", ".").trim());
  return Number.isFinite(n) ? n : fallback;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export function truncate(text: string, max = 120): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export const AVATAR_TONES = ["", "avatar-pink", "avatar-violet", "avatar-yellow"] as const;
export function avatarTone(seed: number): string {
  return AVATAR_TONES[Math.abs(seed) % AVATAR_TONES.length];
}

const ACCENTS: Record<string, { from: string; to: string; ink: string }> = {
  teal: { from: "#0fe0b4", to: "#075e54", ink: "#031a16" },
  pink: { from: "#ff2e7e", to: "#5d0b2c", ink: "#24030f" },
  yellow: { from: "#ffc629", to: "#6b4d00", ink: "#241a00" },
  violet: { from: "#8a6bff", to: "#2a1a63", ink: "#100535" },
  blue: { from: "#42a5ff", to: "#0b2f5c", ink: "#03101f" },
};

export function coverGradient(accent: string | null | undefined): string {
  const tone = ACCENTS[accent ?? "teal"] ?? ACCENTS.teal;
  return `linear-gradient(135deg, ${tone.from} 0%, ${tone.to} 78%)`;
}

export const COVER_ACCENTS = Object.keys(ACCENTS);

export function statusLabel(status: string): string {
  return status.replace(/_/g, " ");
}

export function statusTone(status: string): string {
  switch (status) {
    case "published":
    case "approved":
    case "active":
    case "completed":
      return "badge-teal";
    case "pending":
    case "draft":
    case "waitlisted":
      return "badge-yellow";
    case "rejected":
    case "cancelled":
    case "suspended":
      return "badge-danger";
    case "archived":
    case "paused":
      return "badge";
    default:
      return "badge-violet";
  }
}
