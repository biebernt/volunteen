import Link from "next/link";
import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { getDb, one } from "@/lib/db";
import { getProgress, LEVELS } from "@/lib/gamification";
import { getAchievements, getRecentActivity, getRecommendedQuests, getUpcomingForMember } from "@/lib/data";
import { ageFromBirthDate, countdownLabel, formatDate, formatRelative, formatTimeRange } from "@/lib/time";
import { Badge, EmptyState, Progress, StatCard, StatusBadge } from "@/components/ui";
import { QuestCard } from "@/components/QuestCard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const params = await searchParams;
  const db = getDb();
  const progress = getProgress(db, user.id);

  const profile = one<{ categories: string | null; created_at: string; last_login_at: string | null }>(
    `SELECT categories, created_at, last_login_at FROM users WHERE id = ?`,
    user.id,
  );

  let preferred: number[] = [];
  try {
    const slugs: string[] = JSON.parse(profile?.categories || "[]");
    if (slugs.length) {
      preferred = db
        .prepare(`SELECT id FROM categories WHERE slug IN (${slugs.map(() => "?").join(",")})`)
        .all(...slugs)
        .map((row) => Number((row as { id: number }).id));
    }
  } catch {
    preferred = [];
  }

  const upcoming = getUpcomingForMember(user.id);
  const recommended = getRecommendedQuests(user.id, preferred, 3);
  const achievements = getAchievements(user.id);
  const earned = achievements.filter((item) => item.earned_at);
  const activity = getRecentActivity(user.id, 5);
  const age = ageFromBirthDate(user.birth_date);
  const isMinor = age !== null && age < 18;
  const next = LEVELS[progress.levelIndex + 1];

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Member dashboard</span>
          <h1 className="page-title">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="page-sub">
            {progress.completed === 0
              ? "Your first Quest is the hardest one to book. After that it gets addictive."
              : `You have ${progress.completed} validated ${progress.completed === 1 ? "Quest" : "Quests"} and ${progress.hours} verified hours. Keep going.`}
          </p>
        </div>
        <div className="row">
          <Link className="btn btn-outline" href="/dashboard/log">
            Quest Log
          </Link>
          <Link className="btn btn-primary" href="/dashboard/quests">
            Find a Quest →
          </Link>
        </div>
      </div>

      {params.welcome ? (
        <div className="alert alert-success mb-2">
          <span>🎉</span>
          <span>
            Account created. Your profile is live — browse the Quest board and claim your first spot.
          </span>
        </div>
      ) : null}
      {params.denied === "hq" ? (
        <div className="alert alert-error mb-2">
          <span>🔒</span>
          <span>VOLUNTEEN HQ is restricted to administrators. Your member account is unaffected.</span>
        </div>
      ) : null}
      {isMinor && user.guardian_consent === 0 ? (
        <div className="alert alert-warn mb-2">
          <span>🛡</span>
          <span>
            You are under 18 and have no guardian authorisation on file yet.{" "}
            <Link href="/dashboard/profile" style={{ color: "var(--yellow)", textDecoration: "underline" }}>
              Add your guardian&apos;s details
            </Link>{" "}
            to unlock Quest registration.
          </span>
        </div>
      ) : null}

      {/* level + stats */}
      <div className="card card-pad mb-2 ticks">
        <div className="level-card">
          <div className="level-badge" aria-hidden="true">
            {progress.level.icon}
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="row" style={{ justifyContent: "space-between", gap: "0.5rem" }}>
              <div>
                <span className="tiny muted-2 uppercase" style={{ letterSpacing: "0.1em" }}>
                  Community level {progress.levelIndex + 1}/{LEVELS.length}
                </span>
                <h2 style={{ fontSize: "1.75rem", lineHeight: 1 }}>{progress.level.name}</h2>
              </div>
              <Badge tone="badge-teal">{progress.hours} verified h</Badge>
            </div>
            <p className="tiny muted mt-1">{progress.level.blurb}</p>
            <div className="mt-1">
              {next ? (
                next.award ? (
                  <>
                    <Progress value={0} />
                    <p className="tiny muted-2 mt-1">
                      Next: <strong>{next.name}</strong> — awarded by the team for organising or
                      leading a Quest. You cannot unlock this with hours alone.
                    </p>
                  </>
                ) : (
                  <>
                    <Progress value={progress.levelPercent} />
                    <p className="tiny muted-2 mt-1">
                      {progress.toNext > 0
                        ? `${progress.toNext} more validated ${progress.toNext === 1 ? "Quest" : "Quests"} to reach ${next.name}.`
                        : `${next.name} unlocked on your next validation.`}
                    </p>
                  </>
                )
              ) : (
                <>
                  <Progress value={100} />
                  <p className="tiny muted-2 mt-1">Top tier reached. Now help someone else get here.</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-4 mb-2">
        <StatCard label="Quests completed" value={progress.completed} foot="Validated by organisers" icon="🎯" />
        <StatCard label="Verified hours" value={progress.hours} foot="Counted toward your record" icon="⏱" />
        <StatCard
          label="Badges earned"
          value={`${earned.length}/${achievements.length}`}
          foot={earned.length ? `Latest: ${earned[earned.length - 1].name}` : "Your first badge is one Quest away"}
          icon="🏆"
        />
        <StatCard
          label="Upcoming Quests"
          value={upcoming.length}
          foot={upcoming.length ? countdownLabel(upcoming[0].starts_at) : "Nothing booked yet"}
          icon="📅"
        />
      </div>

      <div className="grid dash-grid">
        <div className="stack">
          <section className="card card-pad">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.35rem" }}>Your next activities</h2>
              <Link className="btn btn-ghost btn-sm" href="/dashboard/log">
                Full log →
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <EmptyState
                icon="🗓"
                title="Nothing booked"
                action={
                  <Link className="btn btn-primary btn-sm" href="/dashboard/quests">
                    Browse Quests
                  </Link>
                }
              >
                Register for a Quest and it will appear here with its briefing.
              </EmptyState>
            ) : (
              <div className="stack-sm">
                {upcoming.map((registration) => (
                  <Link
                    key={registration.id}
                    href={`/quests/${registration.quest_slug}`}
                    className="card"
                    style={{ padding: "0.85rem", display: "block", background: "rgba(255,255,255,0.018)" }}
                  >
                    <div className="row-between">
                      <div>
                        <div className="tiny muted-2">
                          {registration.category_icon} {registration.category_name} ·{" "}
                          {countdownLabel(registration.starts_at)}
                        </div>
                        <div style={{ fontFamily: "var(--display)", fontSize: "1.05rem", textTransform: "uppercase" }}>
                          {registration.quest_title}
                        </div>
                        <div className="tiny muted">
                          {formatDate(registration.starts_at)} ·{" "}
                          {formatTimeRange(registration.starts_at, registration.ends_at)} ·{" "}
                          {registration.location}
                        </div>
                      </div>
                      <StatusBadge status={registration.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.35rem" }}>Recommended for you</h2>
              <Link className="btn btn-ghost btn-sm" href="/dashboard/quests">
                Explorer →
              </Link>
            </div>
            {recommended.length === 0 ? (
              <EmptyState icon="🧭" title="No new Quests right now">
                New Quests are published weekly. Check back soon.
              </EmptyState>
            ) : (
              <div className="grid grid-2">
                {recommended.slice(0, 2).map((quest) => (
                  <QuestCard key={quest.id} quest={quest} />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card card-pad">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.2rem" }}>Achievements</h2>
              <Link className="btn btn-ghost btn-sm" href="/dashboard/achievements">
                Gallery
              </Link>
            </div>
            {earned.length === 0 ? (
              <p className="muted small">
                No badges yet. Complete your first Quest and the team validates it — badges unlock
                automatically from there.
              </p>
            ) : (
              <div className="stack-sm">
                {earned.slice(-3).reverse().map((achievement) => (
                  <div className="achv" key={achievement.slug}>
                    <span className="achv-icon" aria-hidden="true">
                      {achievement.icon}
                    </span>
                    <div>
                      <div className="achv-name">{achievement.name}</div>
                      <div className="achv-desc">
                        Earned {achievement.earned_at ? formatRelative(achievement.earned_at) : ""}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.2rem", marginBottom: "0.9rem" }}>Recent activity</h2>
            {activity.length === 0 ? (
              <p className="muted small">Nothing yet — your activity will show up here.</p>
            ) : (
              <div className="timeline">
                {activity.map((item) => (
                  <div className="timeline-item" key={item.id}>
                    <span className={`timeline-dot ${item.type === "achievement" ? "pink" : ""}`} />
                    <div>
                      <div className="timeline-text">{item.message}</div>
                      <div className="timeline-date">{formatRelative(item.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
