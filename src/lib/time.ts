const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Quest datetimes are stored as naive Madrid wall-clock strings: YYYY-MM-DDTHH:mm */
export function madridNow(): string {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
  return parts.replace(" ", "T");
}

/** Timestamp for audit columns: UTC ISO. */
export function stamp(): string {
  return new Date().toISOString();
}

type Parts = { y: number; m: number; d: number; hh: number; mm: number };

function parts(value: string): Parts {
  const [datePart, timePart = "00:00"] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  return { y, m, d, hh: hh || 0, mm: mm || 0 };
}

function weekdayIndex(value: string) {
  const p = parts(value);
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay();
}

export function formatDate(value: string): string {
  const p = parts(value);
  return `${WEEKDAYS_SHORT[weekdayIndex(value)]} ${p.d} ${MONTHS[p.m - 1].slice(0, 3)} ${p.y}`;
}

export function formatDateShort(value: string): string {
  const p = parts(value);
  return `${p.d} ${MONTHS[p.m - 1].slice(0, 3)}`;
}

export function formatLongDate(value: string): string {
  const p = parts(value);
  return `${WEEKDAYS[weekdayIndex(value)]} ${p.d} ${MONTHS[p.m - 1]} ${p.y}`;
}

export function formatTime(value: string): string {
  const p = parts(value);
  return `${String(p.hh).padStart(2, "0")}:${String(p.mm).padStart(2, "0")}`;
}

export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function formatStamp(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Madrid",
  }).format(date);
}

export function formatRelative(value: string): string {
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const mins = Math.round(diff / 60000);
  if (Number.isNaN(mins)) return "";
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatStamp(value);
}

/** Days from now (Madrid wall clock) until a quest datetime. Negative = past. */
export function daysUntil(value: string): number {
  const now = madridNow();
  const a = parts(now);
  const b = parts(value);
  const nowMs = Date.UTC(a.y, a.m - 1, a.d, a.hh, a.mm);
  const thenMs = Date.UTC(b.y, b.m - 1, b.d, b.hh, b.mm);
  return Math.round((thenMs - nowMs) / 86400000);
}

export function isPast(value: string): boolean {
  return value < madridNow();
}

export function countdownLabel(value: string): string {
  const days = daysUntil(value);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  if (days === -1) return "Yesterday";
  return `${Math.abs(days)} days ago`;
}

/** Build a naive datetime string N days from today at hh:mm. */
export function shiftDate(days: number, time = "10:00"): string {
  const base = new Date();
  base.setUTCDate(base.getUTCDate() + days);
  const y = base.getUTCFullYear();
  const m = String(base.getUTCMonth() + 1).padStart(2, "0");
  const d = String(base.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}T${time}`;
}

export function addHours(value: string, hours: number): string {
  const p = parts(value);
  const total = p.hh * 60 + p.mm + Math.round(hours * 60);
  const dayShift = Math.floor(total / 1440);
  const minutes = ((total % 1440) + 1440) % 1440;
  const hh = Math.floor(minutes / 60);
  const mm = minutes % 60;
  const date = new Date(Date.UTC(p.y, p.m - 1, p.d + dayShift));
  return `${date.toISOString().slice(0, 10)}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function monthKey(value: string): string {
  return value.slice(0, 7);
}

export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${String(y).slice(2)}`;
}

export function monthRange(count: number): string[] {
  const now = parts(madridNow());
  const out: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.y, now.m - 1 - i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

export function ageFromBirthDate(birthDate: string | null): number | null {
  if (!birthDate) return null;
  const b = parts(birthDate);
  const n = parts(madridNow());
  let age = n.y - b.y;
  if (n.m < b.m || (n.m === b.m && n.d < b.d)) age--;
  return age;
}
