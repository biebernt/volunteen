import type { Metadata } from "next";
import { all, getDb } from "@/lib/db";
import { getAchievements, getCategories } from "@/lib/data";
import { LEVELS } from "@/lib/gamification";
import { AchievementForm } from "@/components/AchievementForm";
import { deleteAchievementAction } from "@/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge } from "@/components/ui";
import { Flash } from "@/components/Flash";

export const metadata: Metadata = { title: "Badges & levels · HQ" };

const TIER_TONE: Record<string, string> = {
  bronze: "badge-yellow",
  silver: "badge",
  gold: "badge-teal",
  legend: "badge-violet",
};

export default async function HqAchievementsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const achievements = getAchievements();
  const categories = getCategories();

  const earnedCounts = new Map(
    all<{ achievement_id: number; c: number }>(
      `SELECT achievement_id, COUNT(*) AS c FROM user_achievements GROUP BY achievement_id`,
    ).map((row) => [Number(row.achievement_id), Number(row.c)]),
  );

  const holders = Number(
    (getDb().prepare(`SELECT COUNT(*) AS c FROM users WHERE role = 'member'`).get() as { c: number }).c,
  );

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Gamification</span>
          <h1 className="page-title">Badges & community levels</h1>
          <p className="page-sub">
            Automatic badges unlock when a validated Quest crosses their threshold. Manual badges are
            awarded from a member&apos;s HQ profile.
          </p>
        </div>
        <Badge tone="badge-violet">{achievements.length} badges defined</Badge>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <section className="card card-pad mb-3">
        <h2 style={{ fontSize: "1.2rem", marginBottom: "0.9rem" }}>Community levels</h2>
        <div className="grid grid-3">
          {LEVELS.map((level, index) => (
            <div key={level.key} className="card" style={{ padding: "0.85rem" }}>
              <div className="row-between">
                <span style={{ fontSize: "1.3rem" }}>{level.icon}</span>
                <Badge>{index === 0 ? "Starting tier" : level.award ? "Manual award" : `${level.requirement} Quests`}</Badge>
              </div>
              <div className="card-title mt-1" style={{ fontSize: "1rem" }}>
                {level.name}
              </div>
              <p className="tiny muted mt-1">{level.blurb}</p>
            </div>
          ))}
        </div>
        <p className="tiny muted-2 mt-2">
          Thresholds live in the progression engine (<span className="mono">src/lib/gamification.ts</span>)
          so they cannot be edited into an unsafe or gameable state from the UI.
        </p>
      </section>

      <div className="grid dash-grid">
        <section className="card card-pad">
          <h2 style={{ fontSize: "1.2rem", marginBottom: "0.8rem" }}>All badges</h2>
          <div className="stack-sm">
            {achievements.map((achievement) => {
              const earned = earnedCounts.get(Number(achievement.id)) ?? 0;
              return (
                <div key={achievement.id} className="card" style={{ padding: "0.8rem 0.9rem" }}>
                  <div className="row-between" style={{ alignItems: "flex-start" }}>
                    <div className="row" style={{ gap: "0.6rem", flexWrap: "nowrap" }}>
                      <span className="achv-icon" style={{ width: 36, height: 36, fontSize: "1.05rem" }}>
                        {achievement.icon}
                      </span>
                      <div>
                        <div className="row" style={{ gap: "0.4rem" }}>
                          <strong className="small">{achievement.name}</strong>
                          <Badge tone={TIER_TONE[achievement.tier]}>{achievement.tier}</Badge>
                        </div>
                        <div className="tiny muted">{achievement.description}</div>
                        <div className="tiny muted-2 mt-1">
                          {achievement.criteria_type === "manual"
                            ? "Manual award"
                            : `${achievement.criteria_type} ≥ ${achievement.criteria_value}`}
                          {achievement.criteria_extra ? ` · ${achievement.criteria_extra}` : ""}
                        </div>
                      </div>
                    </div>
                    <div className="stack-sm" style={{ alignItems: "flex-end" }}>
                      <span className="tiny mono muted">
                        {earned}/{holders}
                      </span>
                      <form action={deleteAchievementAction}>
                        <input type="hidden" name="achievement_id" value={achievement.id} />
                        <SubmitButton
                          className="btn btn-ghost btn-sm"
                          pendingLabel="…"
                          confirm={`Delete the badge "${achievement.name}"? Members who earned it will lose it.`}
                        >
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                  </div>
                  <details className="mt-1">
                    <summary className="tiny teal" style={{ cursor: "pointer" }}>
                      Edit badge
                    </summary>
                    <div className="mt-2">
                      <AchievementForm achievement={achievement} categories={categories} />
                    </div>
                  </details>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card card-pad">
          <h2 style={{ fontSize: "1.2rem", marginBottom: "0.8rem" }}>Create a badge</h2>
          <AchievementForm categories={categories} />
          <div className="divider" />
          <p className="tiny muted-2">
            Badges are awarded automatically when the member&apos;s validated statistics cross the
            threshold. Editing criteria does not retroactively award — the engine re-evaluates on the
            next validation.
          </p>
        </section>
      </div>
    </>
  );
}
