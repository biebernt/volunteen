import Link from "next/link";
import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getAchievements } from "@/lib/data";
import { getProgress, LEVELS } from "@/lib/gamification";
import { Badge, EmptyState, Progress, StatCard } from "@/components/ui";
import { formatStamp } from "@/lib/time";

export const metadata: Metadata = { title: "Achievements" };

const TIER_TONE: Record<string, string> = {
  bronze: "badge-yellow",
  silver: "badge",
  gold: "badge-teal",
  legend: "badge-violet",
};

export default async function AchievementsPage() {
  const user = await requireMember();
  const progress = getProgress(getDb(), user.id);
  const achievements = getAchievements(user.id);
  const earned = achievements.filter((item) => item.earned_at);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Achievements</span>
          <h1 className="page-title">Progress & badges</h1>
          <p className="page-sub">
            Levels unlock with validated participation. Badges recognise specific contributions.
            Nothing here can be bought, self-reported or grinded.
          </p>
        </div>
        <Link className="btn btn-outline" href="/dashboard/log">
          View Quest Log
        </Link>
      </div>

      <div className="grid grid-4 mb-3">
        <StatCard label="Level" value={progress.level.name} foot={`Tier ${progress.levelIndex + 1} of ${LEVELS.length}`} icon={progress.level.icon} />
        <StatCard label="Validated Quests" value={progress.completed} foot="Only confirmed attendance counts" icon="🎯" />
        <StatCard label="Verified hours" value={progress.hours} foot="Signed off by organisers" icon="⏱" />
        <StatCard label="Badges" value={`${earned.length}/${achievements.length}`} foot="Unlocked so far" icon="🏅" />
      </div>

      <section className="card card-pad mb-3">
        <div className="row-between mb-2">
          <h2 style={{ fontSize: "1.25rem" }}>Community level path</h2>
          <Badge tone="badge-teal">{progress.completed} validated</Badge>
        </div>
        <div className="grid grid-3">
          {LEVELS.map((level, index) => {
            const unlocked = index <= progress.levelIndex;
            const current = index === progress.levelIndex;
            return (
              <div
                key={level.key}
                className="card"
                style={{
                  padding: "0.9rem",
                  background: current
                    ? "linear-gradient(160deg, rgba(15,224,180,0.16), rgba(9,12,20,0.9))"
                    : undefined,
                  borderColor: current ? "rgba(15,224,180,0.45)" : undefined,
                  opacity: unlocked ? 1 : 0.55,
                }}
              >
                <div className="row-between">
                  <span style={{ fontSize: "1.35rem" }} aria-hidden="true">
                    {level.icon}
                  </span>
                  {current ? <Badge tone="badge-solid">Current</Badge> : unlocked ? <Badge tone="badge-teal">Unlocked</Badge> : <Badge>Locked</Badge>}
                </div>
                <div className="card-title mt-1" style={{ fontSize: "1.02rem" }}>
                  {level.name}
                </div>
                <p className="tiny muted mt-1">{level.blurb}</p>
                <p className="tiny muted-2 mt-1">
                  {level.award ? "Awarded by the team" : `${level.requirement} validated Quest${level.requirement === 1 ? "" : "s"}`}
                </p>
              </div>
            );
          })}
        </div>
        {progress.nextLevel && !progress.nextLevel.award ? (
          <div className="mt-2">
            <Progress value={progress.levelPercent} />
            <p className="tiny muted-2 mt-1">
              {progress.toNext} more validated {progress.toNext === 1 ? "Quest" : "Quests"} to{" "}
              {progress.nextLevel.name}.
            </p>
          </div>
        ) : null}
      </section>

      <section>
        <div className="row-between mb-2">
          <h2 style={{ fontSize: "1.25rem" }}>Badge gallery</h2>
          <span className="tiny muted-2">
            {earned.length} of {achievements.length} unlocked
          </span>
        </div>

        {achievements.length === 0 ? (
          <EmptyState icon="🏅" title="No badges defined yet">
            VOLUNTEEN HQ has not published any badges.
          </EmptyState>
        ) : (
          <div className="grid grid-3">
            {achievements.map((achievement) => (
              <div
                className={`card card-pad ${achievement.earned_at ? "" : "locked-achv"}`}
                key={achievement.slug}
                style={{ padding: "1rem" }}
              >
                <div className="row" style={{ gap: "0.7rem", alignItems: "flex-start" }}>
                  <span className="achv-icon" aria-hidden="true" style={{ fontSize: "1.4rem" }}>
                    {achievement.icon}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div className="row-between">
                      <strong style={{ fontSize: "0.9rem" }}>{achievement.name}</strong>
                      <Badge tone={TIER_TONE[achievement.tier]}>{achievement.tier}</Badge>
                    </div>
                    <p className="tiny muted mt-1">{achievement.description}</p>
                    <p className="tiny muted-2 mt-1">
                      {achievement.earned_at
                        ? `Earned ${formatStamp(achievement.earned_at)}`
                        : "Not unlocked yet"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="alert alert-info mt-3">
        <span>💡</span>
        <span>
          Badges come from validated Quests only. Quest Leader and Game Master are awarded by the team
          for organising and leading activities — ask an organiser if you want to help run one.
        </span>
      </div>
    </>
  );
}
