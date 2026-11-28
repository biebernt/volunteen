import { all, one } from "./db";
import { madridNow, monthKey, monthRange } from "./time";
import type {
  Achievement,
  ActivityRow,
  Category,
  MemberProfile,
  MemberRow,
  Partner,
  Quest,
  Registration,
} from "./types";

const QUEST_SELECT = `
  SELECT q.*,
         c.name AS category_name, c.icon AS category_icon, c.slug AS category_slug, c.accent AS category_accent,
         p.name AS partner_name, p.slug AS partner_slug,
         (SELECT COUNT(*) FROM registrations r WHERE r.quest_id = q.id AND r.status IN ('approved','completed')) AS taken,
         (SELECT COUNT(*) FROM registrations r WHERE r.quest_id = q.id AND r.status = 'pending') AS pending_count
  FROM quests q
  JOIN categories c ON c.id = q.category_id
  LEFT JOIN partners p ON p.id = q.partner_id
`;

/* ---------------- taxonomy ---------------- */

export function getCategories(): Category[] {
  return all<Category>(`SELECT * FROM categories ORDER BY id`);
}

export function getCategory(slug: string): Category | undefined {
  return one<Category>(`SELECT * FROM categories WHERE slug = ?`, slug);
}

export function getPartners(includeAll = true): Partner[] {
  const where = includeAll ? "" : "WHERE p.status = 'active'";
  return all<Partner>(
    `SELECT p.*, (SELECT COUNT(*) FROM quests q WHERE q.partner_id = p.id AND q.status != 'archived') AS quest_count
     FROM partners p ${where} ORDER BY p.name`,
  );
}

export function getPartner(id: number): Partner | undefined {
  return one<Partner>(`SELECT * FROM partners WHERE id = ?`, id);
}

/* ---------------- quests ---------------- */

export type QuestFilters = {
  q?: string;
  category?: string;
  location?: string;
  difficulty?: string;
  type?: string;
  availability?: string;
  from?: string;
  to?: string;
  status?: string;
  partner?: string;
  limit?: number;
  includePast?: boolean;
};

export function getQuests(filters: QuestFilters = {}): Quest[] {
  const where: string[] = [];
  const params: (string | number)[] = [];

  if (filters.status) {
    where.push("q.status = ?");
    params.push(filters.status);
  } else {
    where.push("q.status = 'published'");
  }
  if (!filters.includePast) {
    where.push("q.starts_at >= ?");
    params.push(madridNow());
  }
  if (filters.q) {
    where.push("(q.title LIKE ? OR q.summary LIKE ? OR p.name LIKE ? OR q.location LIKE ?)");
    const term = `%${filters.q}%`;
    params.push(term, term, term, term);
  }
  if (filters.category) {
    where.push("c.slug = ?");
    params.push(filters.category);
  }
  if (filters.partner) {
    where.push("p.slug = ?");
    params.push(filters.partner);
  }
  if (filters.location) {
    where.push("q.location = ?");
    params.push(filters.location);
  }
  if (filters.difficulty) {
    where.push("q.difficulty = ?");
    params.push(filters.difficulty);
  }
  if (filters.type) {
    where.push("q.type = ?");
    params.push(filters.type);
  }
  if (filters.from) {
    where.push("q.starts_at >= ?");
    params.push(`${filters.from}T00:00`);
  }
  if (filters.to) {
    where.push("q.starts_at <= ?");
    params.push(`${filters.to}T23:59`);
  }
  if (filters.availability === "open") {
    where.push(
      "(SELECT COUNT(*) FROM registrations r WHERE r.quest_id = q.id AND r.status IN ('approved','completed')) < q.capacity",
    );
  }
  if (filters.availability === "full") {
    where.push(
      "(SELECT COUNT(*) FROM registrations r WHERE r.quest_id = q.id AND r.status IN ('approved','completed')) >= q.capacity",
    );
  }

  const limit = filters.limit ? `LIMIT ${Number(filters.limit)}` : "";
  return all<Quest>(
    `${QUEST_SELECT} WHERE ${where.join(" AND ")} ORDER BY q.starts_at ASC ${limit}`,
    ...params,
  );
}

export function getQuestLocations(): string[] {
  return all<{ location: string }>(
    `SELECT DISTINCT location FROM quests WHERE status = 'published' ORDER BY location`,
  ).map((row) => row.location);
}

export function getQuestBySlug(slug: string): Quest | undefined {
  return one<Quest>(`${QUEST_SELECT} WHERE q.slug = ?`, slug);
}

export function getQuestById(id: number): Quest | undefined {
  return one<Quest>(`${QUEST_SELECT} WHERE q.id = ?`, id);
}

export function getQuestRegistrations(questId: number): (Registration & { member_name: string; member_username: string; member_email: string; member_age: string | null; member_guardian_consent: number })[] {
  return all(
    `SELECT r.*, q.title AS quest_title, q.slug AS quest_slug, q.starts_at, q.ends_at, q.difficulty,
            q.hours AS quest_hours, q.location, c.name AS category_name, c.icon AS category_icon,
            p.name AS partner_name,
            u.name AS member_name, u.username AS member_username, u.email AS member_email,
            u.birth_date AS member_age, u.guardian_consent AS member_guardian_consent
     FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     JOIN categories c ON c.id = q.category_id
     LEFT JOIN partners p ON p.id = q.partner_id
     JOIN users u ON u.id = r.user_id
     WHERE r.quest_id = ?
     ORDER BY CASE r.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 WHEN 'waitlisted' THEN 2
              WHEN 'completed' THEN 3 ELSE 4 END, r.created_at ASC`,
    questId,
  );
}

export function getRegistration(questId: number, userId: number): Registration | undefined {
  return one<Registration>(
    `SELECT r.*, q.title AS quest_title, q.slug AS quest_slug, q.starts_at, q.ends_at, q.difficulty,
            q.hours AS quest_hours, q.location, c.name AS category_name, c.icon AS category_icon,
            p.name AS partner_name
     FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     JOIN categories c ON c.id = q.category_id
     LEFT JOIN partners p ON p.id = q.partner_id
     WHERE r.quest_id = ? AND r.user_id = ?`,
    questId,
    userId,
  );
}

/* ---------------- member data ---------------- */

export function getMemberRegistrations(userId: number): Registration[] {
  return all<Registration>(
    `SELECT r.*, q.title AS quest_title, q.slug AS quest_slug, q.starts_at, q.ends_at, q.difficulty,
            q.hours AS quest_hours, q.location, c.name AS category_name, c.icon AS category_icon,
            p.name AS partner_name
     FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     JOIN categories c ON c.id = q.category_id
     LEFT JOIN partners p ON p.id = q.partner_id
     WHERE r.user_id = ?
     ORDER BY q.starts_at DESC`,
    userId,
  );
}

export function getUpcomingForMember(userId: number): Registration[] {
  return all<Registration>(
    `SELECT r.*, q.title AS quest_title, q.slug AS quest_slug, q.starts_at, q.ends_at, q.difficulty,
            q.hours AS quest_hours, q.location, c.name AS category_name, c.icon AS category_icon,
            p.name AS partner_name
     FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     JOIN categories c ON c.id = q.category_id
     LEFT JOIN partners p ON p.id = q.partner_id
     WHERE r.user_id = ? AND r.status IN ('pending','approved','waitlisted') AND q.starts_at >= ?
     ORDER BY q.starts_at ASC`,
    userId,
    madridNow(),
  );
}

export function getRecommendedQuests(userId: number, preferred: number[], limit = 3): Quest[] {
  const registered = new Set(
    all<{ quest_id: number }>(`SELECT quest_id FROM registrations WHERE user_id = ?`, userId).map(
      (row) => Number(row.quest_id),
    ),
  );
  const pool = getQuests({ limit: 40 });
  const preferredSet = new Set(preferred);
  return pool
    .filter((quest) => !registered.has(Number(quest.id)))
    .sort((a, b) => {
      const pa = preferredSet.has(Number(a.category_id)) ? 0 : 1;
      const pb = preferredSet.has(Number(b.category_id)) ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return a.starts_at.localeCompare(b.starts_at);
    })
    .slice(0, limit);
}

export function getAchievements(userId?: number): Achievement[] {
  const rows = all<Achievement & { earned_at?: string | null }>(
    `SELECT a.*, ua.earned_at FROM achievements a
     LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = ?
     ORDER BY CASE a.tier WHEN 'bronze' THEN 0 WHEN 'silver' THEN 1 WHEN 'gold' THEN 2 ELSE 3 END, a.id`,
    userId ?? -1,
  );
  return rows;
}

export function getRecentActivity(userId: number, limit = 6): ActivityRow[] {
  return all<ActivityRow>(
    `SELECT * FROM activity WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)}`,
    userId,
  );
}

export function getGlobalActivity(limit = 8): ActivityRow[] {
  return all<ActivityRow>(
    `SELECT a.*, u.name AS member_name, u.username AS member_username
     FROM activity a LEFT JOIN users u ON u.id = a.user_id
     ORDER BY a.created_at DESC, a.id DESC LIMIT ${Number(limit)}`,
  );
}

export function getMember(id: number): MemberProfile | undefined {
  return one<MemberProfile>(
    `SELECT u.id, u.name, u.username, u.email, u.status, u.role, u.location, u.birth_date,
            u.guardian_consent, u.created_at, u.last_login_at, u.bio, u.interests, u.categories,
            u.avatar_url, u.guardian_name, u.guardian_email,
            (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id AND r.completed = 1) AS completed,
            (SELECT COALESCE(SUM(r.hours_awarded),0) FROM registrations r WHERE r.user_id = u.id AND r.completed = 1) AS hours,
            (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id AND r.status IN ('pending','approved','waitlisted')) AS upcoming
     FROM users u WHERE u.id = ?`,
    id,
  );
}

export type MemberFilters = {
  q?: string;
  status?: string;
  level?: string;
  sort?: string;
};

export function getMembers(filters: MemberFilters = {}): MemberRow[] {
  const where: string[] = ["u.role = 'member'"];
  const params: (string | number)[] = [];

  if (filters.q) {
    where.push("(u.name LIKE ? OR u.username LIKE ? OR u.email LIKE ?)");
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  if (filters.status === "suspended" || filters.status === "active") {
    where.push("u.status = ?");
    params.push(filters.status);
  }
  if (filters.status === "guardian-pending") {
    where.push("u.guardian_consent = 0 AND u.birth_date IS NOT NULL");
  }

  const order =
    filters.sort === "hours"
      ? "hours DESC"
      : filters.sort === "name"
        ? "u.name ASC"
        : filters.sort === "newest"
          ? "u.created_at DESC"
          : "completed DESC, hours DESC";

  return all<MemberRow>(
    `SELECT u.id, u.name, u.username, u.email, u.status, u.role, u.location, u.birth_date,
            u.guardian_consent, u.created_at, u.last_login_at,
            (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id AND r.completed = 1) AS completed,
            (SELECT COALESCE(SUM(r.hours_awarded),0) FROM registrations r WHERE r.user_id = u.id AND r.completed = 1) AS hours,
            (SELECT COUNT(*) FROM registrations r WHERE r.user_id = u.id AND r.status IN ('pending','approved','waitlisted')) AS upcoming
     FROM users u WHERE ${where.join(" AND ")} ORDER BY ${order}`,
    ...params,
  );
}

/* ---------------- HQ metrics ---------------- */

export type Overview = {
  members: number;
  activeMembers: number;
  publishedQuests: number;
  completedQuests: number;
  upcomingActivities: number;
  verifiedHours: number;
  partners: number;
  activeCauses: number;
  pendingRegistrations: number;
  newMembers30d: number;
  retentionRate: number;
  returningVolunteers: number;
  uniqueVolunteers: number;
};

export function getOverview(): Overview {
  const num = (sql: string, ...params: (string | number)[]) =>
    Number((one<{ v: number }>(sql, ...params) ?? { v: 0 }).v);

  const now = madridNow();
  const members = num(`SELECT COUNT(*) AS v FROM users WHERE role = 'member'`);
  const activeMembers = num(
    `SELECT COUNT(DISTINCT r.user_id) AS v FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     WHERE q.starts_at >= ? OR r.created_at >= ?`,
    madridNow(),
    new Date(Date.now() - 60 * 86400000).toISOString(),
  );
  const publishedQuests = num(`SELECT COUNT(*) AS v FROM quests WHERE status = 'published'`);
  const completedQuests = num(
    `SELECT COUNT(DISTINCT quest_id) AS v FROM registrations WHERE completed = 1`,
  );
  const upcomingActivities = num(
    `SELECT COUNT(*) AS v FROM quests WHERE status = 'published' AND starts_at >= ?`,
    now,
  );
  const verifiedHours = Math.round(
    num(`SELECT COALESCE(SUM(hours_awarded),0) AS v FROM registrations WHERE completed = 1`) * 10,
  ) / 10;
  const partners = num(`SELECT COUNT(*) AS v FROM partners WHERE status = 'active'`);
  const activeCauses = num(
    `SELECT COUNT(DISTINCT category_id) AS v FROM quests WHERE status = 'published'`,
  );
  const pendingRegistrations = num(
    `SELECT COUNT(*) AS v FROM registrations WHERE status = 'pending'`,
  );
  const newMembers30d = num(
    `SELECT COUNT(*) AS v FROM users WHERE role = 'member' AND created_at >= ?`,
    new Date(Date.now() - 30 * 86400000).toISOString(),
  );
  const uniqueVolunteers = num(
    `SELECT COUNT(*) AS v FROM (SELECT user_id FROM registrations WHERE completed = 1 GROUP BY user_id)`,
  );
  const returningVolunteers = num(
    `SELECT COUNT(*) AS v FROM (SELECT user_id FROM registrations WHERE completed = 1 GROUP BY user_id HAVING COUNT(*) >= 2)`,
  );
  const retentionRate =
    uniqueVolunteers === 0 ? 0 : Math.round((returningVolunteers / uniqueVolunteers) * 100);

  return {
    members,
    activeMembers,
    publishedQuests,
    completedQuests,
    upcomingActivities,
    verifiedHours,
    partners,
    activeCauses,
    pendingRegistrations,
    newMembers30d,
    retentionRate,
    returningVolunteers,
    uniqueVolunteers,
  };
}

export type Analytics = {
  monthly: { key: string; label: string; completions: number; hours: number }[];
  categories: { name: string; icon: string; count: number; hours: number }[];
  registrationStatus: { status: string; count: number }[];
  topMembers: { id: number; name: string; username: string; completed: number; hours: number }[];
  averageHours: number;
  attendanceRate: number;
  capacityFill: number;
};

export function getAnalytics(): Analytics {
  const months = monthRange(6);
  const rows = all<{ month: string; c: number; hours: number }>(
    `SELECT substr(q.starts_at, 1, 7) AS month, COUNT(*) AS c, COALESCE(SUM(r.hours_awarded),0) AS hours
     FROM registrations r JOIN quests q ON q.id = r.quest_id
     WHERE r.completed = 1 GROUP BY month`,
  );
  const monthMap = new Map(rows.map((row) => [row.month, row]));
  const monthly = months.map((key) => ({
    key,
    label: new Date(`${key}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short" }),
    completions: Number(monthMap.get(key)?.c ?? 0),
    hours: Number(monthMap.get(key)?.hours ?? 0),
  }));

  const categories = all<{ name: string; icon: string; count: number; hours: number }>(
    `SELECT c.name, c.icon, COUNT(*) AS count, COALESCE(SUM(r.hours_awarded),0) AS hours
     FROM registrations r JOIN quests q ON q.id = r.quest_id JOIN categories c ON c.id = q.category_id
     WHERE r.completed = 1 GROUP BY c.id ORDER BY count DESC`,
  ).map((row) => ({ ...row, count: Number(row.count), hours: Number(row.hours) }));

  const registrationStatus = all<{ status: string; count: number }>(
    `SELECT status, COUNT(*) AS count FROM registrations GROUP BY status ORDER BY count DESC`,
  ).map((row) => ({ status: row.status, count: Number(row.count) }));

  const topMembers = all<{ id: number; name: string; username: string; completed: number; hours: number }>(
    `SELECT u.id, u.name, u.username,
            COUNT(r.id) AS completed, COALESCE(SUM(r.hours_awarded),0) AS hours
     FROM users u JOIN registrations r ON r.user_id = u.id AND r.completed = 1
     WHERE u.role = 'member'
     GROUP BY u.id ORDER BY hours DESC, completed DESC LIMIT 6`,
  ).map((row) => ({ ...row, completed: Number(row.completed), hours: Number(row.hours) }));

  const totals = one<{ completions: number; hours: number }>(
    `SELECT COUNT(*) AS completions, COALESCE(SUM(hours_awarded),0) AS hours
     FROM registrations WHERE completed = 1`,
  );
  const averageHours =
    totals && Number(totals.completions) > 0
      ? Math.round((Number(totals.hours) / Number(totals.completions)) * 10) / 10
      : 0;

  const attended = Number(
    (one<{ v: number }>(`SELECT COUNT(*) AS v FROM registrations WHERE status = 'completed' AND attended = 1`) ?? {
      v: 0,
    }).v,
  );
  const completed = Number(
    (one<{ v: number }>(`SELECT COUNT(*) AS v FROM registrations WHERE completed = 1`) ?? { v: 0 }).v,
  );
  const attendanceRate = completed === 0 ? 0 : Math.round((attended / completed) * 100);

  const capacity = one<{ cap: number; taken: number }>(
    `SELECT COALESCE(SUM(q.capacity),0) AS cap,
            (SELECT COUNT(*) FROM registrations r2 JOIN quests q2 ON q2.id = r2.quest_id
              WHERE q2.status = 'published' AND r2.status IN ('approved','completed')) AS taken
     FROM quests q WHERE q.status = 'published'`,
  );
  const capacityFill =
    capacity && Number(capacity.cap) > 0
      ? Math.round((Number(capacity.taken) / Number(capacity.cap)) * 100)
      : 0;

  return {
    monthly,
    categories,
    registrationStatus,
    topMembers,
    averageHours,
    attendanceRate,
    capacityFill,
  };
}

export function getCategoryPopularity(): { label: string; value: number }[] {
  return all<{ label: string; value: number }>(
    `SELECT c.name AS label, COUNT(r.id) AS value
     FROM categories c LEFT JOIN quests q ON q.category_id = c.id
     LEFT JOIN registrations r ON r.quest_id = q.id AND r.status IN ('approved','completed')
     GROUP BY c.id ORDER BY value DESC`,
  ).map((row) => ({ label: row.label, value: Number(row.value) }));
}

/* ---------------- HQ registrations ---------------- */

export type RegistrationFilters = {
  status?: string;
  quest?: string;
  q?: string;
};

export function getAllRegistrations(filters: RegistrationFilters = {}): (Registration & {
  member_name: string;
  member_username: string;
  member_email: string;
})[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filters.status) {
    where.push("r.status = ?");
    params.push(filters.status);
  }
  if (filters.quest) {
    where.push("q.id = ?");
    params.push(Number(filters.quest));
  }
  if (filters.q) {
    where.push("(u.name LIKE ? OR u.username LIKE ? OR q.title LIKE ?)");
    const term = `%${filters.q}%`;
    params.push(term, term, term);
  }
  return all(
    `SELECT r.*, q.title AS quest_title, q.slug AS quest_slug, q.starts_at, q.ends_at, q.difficulty,
            q.hours AS quest_hours, q.location, c.name AS category_name, c.icon AS category_icon,
            p.name AS partner_name, u.name AS member_name, u.username AS member_username, u.email AS member_email
     FROM registrations r
     JOIN quests q ON q.id = r.quest_id
     JOIN categories c ON c.id = q.category_id
     LEFT JOIN partners p ON p.id = q.partner_id
     JOIN users u ON u.id = r.user_id
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY q.starts_at DESC, r.created_at DESC
     LIMIT 300`,
    ...params,
  );
}

export function getQuestOptions(): { id: number; title: string; starts_at: string }[] {
  return all(`SELECT id, title, starts_at FROM quests ORDER BY starts_at DESC`);
}

export function getMonthCompletionSeries(): { label: string; value: number }[] {
  return getAnalytics().monthly.map((month) => ({
    label: month.label,
    value: month.completions,
  }));
}

export { monthKey };
