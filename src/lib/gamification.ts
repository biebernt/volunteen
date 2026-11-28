import type { DatabaseSync } from "node:sqlite";
import { stamp } from "./time";

export type Level = {
  key: string;
  name: string;
  icon: string;
  requirement: number;
  blurb: string;
  award?: boolean;
};

/**
 * Progression recognises responsibility and consistency, not hours alone.
 * The last two tiers are awarded by the VOLUNTEEN team for organising and
 * leading activities — they cannot be farmed by signing up to more Quests.
 */
export const LEVELS: Level[] = [
  {
    key: "newcomer",
    name: "Newcomer",
    icon: "✦",
    requirement: 0,
    blurb: "You are in. Pick your first Quest and the story starts.",
  },
  {
    key: "rookie",
    name: "Rookie",
    icon: "🥾",
    requirement: 1,
    blurb: "First Quest validated. You showed up — that is the hardest part.",
  },
  {
    key: "explorer",
    name: "Explorer",
    icon: "🧭",
    requirement: 3,
    blurb: "Three different Quests, three different worlds. Keep exploring.",
  },
  {
    key: "regular",
    name: "Regular",
    icon: "🎖",
    requirement: 5,
    blurb: "Five validated Quests. The community knows your name now.",
  },
  {
    key: "quest-leader",
    name: "Quest Leader",
    icon: "🛡",
    requirement: 5,
    blurb: "You help organise a Quest: logistics, team, good energy.",
    award: true,
  },
  {
    key: "game-master",
    name: "Game Master",
    icon: "👑",
    requirement: 5,
    blurb: "You lead your own Quest with the VOLUNTEEN team behind you.",
    award: true,
  },
];

export type Progress = {
  completed: number;
  hours: number;
  categories: number;
  partners: number;
  levelIndex: number;
  level: Level;
  nextLevel: Level | null;
  levelPercent: number;
  toNext: number;
};

type CountRow = { completed: number; hours: number };

export function getProgress(db: DatabaseSync, userId: number): Progress {
  const totals = db
    .prepare(
      `SELECT COUNT(*) AS completed, COALESCE(SUM(hours_awarded),0) AS hours
       FROM registrations WHERE user_id = ? AND completed = 1`,
    )
    .get(userId) as CountRow;

  const categories = (
    db
      .prepare(
        `SELECT COUNT(DISTINCT q.category_id) AS c FROM registrations r
         JOIN quests q ON q.id = r.quest_id
         WHERE r.user_id = ? AND r.completed = 1`,
      )
      .get(userId) as { c: number }
  ).c;

  const partners = (
    db
      .prepare(
        `SELECT COUNT(DISTINCT q.partner_id) AS c FROM registrations r
         JOIN quests q ON q.id = r.quest_id
         WHERE r.user_id = ? AND r.completed = 1 AND q.partner_id IS NOT NULL`,
      )
      .get(userId) as { c: number }
  ).c;

  const awards = db
    .prepare(
      `SELECT a.slug FROM user_achievements ua
       JOIN achievements a ON a.id = ua.achievement_id
       WHERE ua.user_id = ? AND a.criteria_type = 'manual'`,
    )
    .all(userId) as { slug: string }[];
  const awardSlugs = new Set(awards.map((row) => row.slug));

  const completed = Number(totals.completed);
  const hours = Number(totals.hours);

  let levelIndex = 0;
  if (completed >= 1) levelIndex = 1;
  if (completed >= 3) levelIndex = 2;
  if (completed >= 5) levelIndex = 3;
  if (awardSlugs.has("quest-leader")) levelIndex = Math.max(levelIndex, 4);
  if (awardSlugs.has("game-master")) levelIndex = Math.max(levelIndex, 5);

  const level = LEVELS[levelIndex];
  const nextLevel = LEVELS[levelIndex + 1] ?? null;

  let levelPercent = 100;
  let toNext = 0;
  if (nextLevel) {
    if (nextLevel.award) {
      // Award-based tier: show a locked state rather than a fake percentage.
      levelPercent = 0;
      toNext = 0;
    } else {
      const from = level.requirement;
      const span = nextLevel.requirement - from;
      levelPercent = span <= 0 ? 100 : Math.min(100, Math.round(((completed - from) / span) * 100));
      toNext = Math.max(0, nextLevel.requirement - completed);
    }
  }

  return {
    completed,
    hours: Math.round(hours * 10) / 10,
    categories: Number(categories),
    partners: Number(partners),
    levelIndex,
    level,
    nextLevel,
    levelPercent,
    toNext,
  };
}

export function audit(db: DatabaseSync, userId: number | null, type: string, message: string) {
  db.prepare(`INSERT INTO activity (user_id, type, message, created_at) VALUES (?, ?, ?, ?)`).run(
    userId,
    type,
    message,
    stamp(),
  );
}

type AchievementRow = {
  id: number;
  slug: string;
  name: string;
  criteria_type: string;
  criteria_value: number;
  criteria_extra: string | null;
};

/** Awards every automatic achievement the member now qualifies for. */
export function evaluateAchievements(db: DatabaseSync, userId: number, questId?: number): string[] {
  const progress = getProgress(db, userId);
  const achievements = db.prepare(`SELECT * FROM achievements`).all() as AchievementRow[];
  const owned = new Set(
    (db.prepare(`SELECT achievement_id FROM user_achievements WHERE user_id = ?`).all(userId) as {
      achievement_id: number;
    }[]).map((row) => Number(row.achievement_id)),
  );

  const countInCategory = (slug: string) =>
    (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM registrations r
           JOIN quests q ON q.id = r.quest_id
           JOIN categories c ON c.id = q.category_id
           WHERE r.user_id = ? AND r.completed = 1 AND c.slug = ?`,
        )
        .get(userId, slug) as { c: number }
    ).c;

  const newlyAwarded: string[] = [];

  for (const achievement of achievements) {
    if (owned.has(Number(achievement.id))) continue;
    let qualifies = false;

    switch (achievement.criteria_type) {
      case "quests":
        qualifies = progress.completed >= achievement.criteria_value;
        break;
      case "hours":
        qualifies = progress.hours >= achievement.criteria_value;
        break;
      case "categories":
        qualifies = progress.categories >= achievement.criteria_value;
        break;
      case "partners":
        qualifies = progress.partners >= achievement.criteria_value;
        break;
      case "category":
        qualifies =
          achievement.criteria_extra !== null &&
          Number(countInCategory(achievement.criteria_extra)) >= achievement.criteria_value;
        break;
      default:
        qualifies = false;
    }

    if (!qualifies) continue;

    db.prepare(
      `INSERT OR IGNORE INTO user_achievements (user_id, achievement_id, earned_at, quest_id)
       VALUES (?, ?, ?, ?)`,
    ).run(userId, achievement.id, stamp(), questId ?? null);
    audit(db, userId, "achievement", `Unlocked the "${achievement.name}" badge.`);
    newlyAwarded.push(achievement.slug);
  }

  return newlyAwarded;
}

export function awardManual(db: DatabaseSync, userId: number, slug: string): boolean {
  const achievement = db.prepare(`SELECT id, name, criteria_type FROM achievements WHERE slug = ?`).get(slug) as
    | { id: number; name: string; criteria_type: string }
    | undefined;
  if (!achievement || achievement.criteria_type !== "manual") return false;
  const result = db
    .prepare(`INSERT OR IGNORE INTO user_achievements (user_id, achievement_id, earned_at) VALUES (?, ?, ?)`)
    .run(userId, achievement.id, stamp());
  if (result.changes > 0) {
    audit(db, userId, "achievement", `The team awarded you "${achievement.name}".`);
    return true;
  }
  return false;
}

export function revokeManual(db: DatabaseSync, userId: number, slug: string): boolean {
  const achievement = db.prepare(`SELECT id FROM achievements WHERE slug = ?`).get(slug) as
    | { id: number }
    | undefined;
  if (!achievement) return false;
  const result = db
    .prepare(`DELETE FROM user_achievements WHERE user_id = ? AND achievement_id = ?`)
    .run(userId, achievement.id);
  return result.changes > 0;
}
