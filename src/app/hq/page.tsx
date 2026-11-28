import Link from "next/link";
import type { Metadata } from "next";
import {
  getAllRegistrations,
  getAnalytics,
  getGlobalActivity,
  getOverview,
  getQuests,
} from "@/lib/data";
import { Badge, Bars, MeterList, StatCard } from "@/components/ui";
import { formatDate, formatRelative, formatTimeRange } from "@/lib/time";
import { Flash } from "@/components/Flash";

export const metadata: Metadata = { title: "HQ Overview" };

export default async function HqOverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const overview = getOverview();
  const analytics = getAnalytics();
  const pending = getAllRegistrations({ status: "pending" }).slice(0, 6);
  const upcoming = getQuests({ limit: 5 });
  const activity = getGlobalActivity(8);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">VOLUNTEEN HQ</span>
          <h1 className="page-title">Organisation overview</h1>
          <p className="page-sub">
            Every number below is computed from the live database — members, registrations, validated
            hours and partnerships.
          </p>
        </div>
        <div className="row">
          <Link className="btn btn-outline" href="/hq/analytics">
            Full analytics
          </Link>
          <Link className="btn btn-primary" href="/hq/quests/new">
            + Create Quest
          </Link>
        </div>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <div className="grid grid-4 mb-2">
        <StatCard label="Registered members" value={overview.members} foot={`${overview.newMembers30d} joined in 30 days`} icon="👥" />
        <StatCard label="Active members" value={overview.activeMembers} foot="Registered or attended recently" icon="⚡" />
        <StatCard label="Published Quests" value={overview.publishedQuests} foot={`${overview.completedQuests} completed all-time`} icon="🎯" />
        <StatCard label="Upcoming activities" value={overview.upcomingActivities} foot="Open for registration" icon="📅" />
      </div>

      <div className="grid grid-4 mb-3">
        <StatCard label="Verified hours" value={overview.verifiedHours} foot="Signed off by organisers" icon="⏱" />
        <StatCard label="Partner organisations" value={overview.partners} foot={`${overview.activeCauses} active causes`} icon="🤝" />
        <StatCard label="Pending registrations" value={overview.pendingRegistrations} foot="Awaiting review" icon="⏳" />
        <StatCard label="Retention" value={`${overview.retentionRate}%`} foot={`${overview.returningVolunteers}/${overview.uniqueVolunteers} volunteers returned`} icon="🔁" />
      </div>

      <div className="grid dash-grid">
        <div className="stack">
          <section className="card card-pad">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.2rem" }}>Registrations needing review</h2>
              <Link className="btn btn-ghost btn-sm" href="/hq/registrations?status=pending">
                Open queue →
              </Link>
            </div>
            {pending.length === 0 ? (
              <p className="muted small">Nothing pending. The queue is clear.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Quest</th>
                      <th>When</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {pending.map((registration) => (
                      <tr key={registration.id}>
                        <td>
                          <Link href={`/hq/members/${registration.user_id}`} style={{ color: "var(--text)" }}>
                            {registration.member_name}
                          </Link>
                          <div className="tiny muted-2">@{registration.member_username}</div>
                        </td>
                        <td>
                          <div style={{ maxWidth: 220 }}>{registration.quest_title}</div>
                          <div className="tiny muted-2">{registration.category_name}</div>
                        </td>
                        <td className="tiny muted nowrap">
                          {formatDate(registration.starts_at)}
                          <div className="muted-2">
                            {formatTimeRange(registration.starts_at, registration.ends_at)}
                          </div>
                        </td>
                        <td className="right">
                          <Link className="btn btn-sm btn-outline" href={`/hq/registrations?status=pending`}>
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card card-pad">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.2rem" }}>Monthly validated activity</h2>
              <Badge tone="badge-teal">Last 6 months</Badge>
            </div>
            <Bars data={analytics.monthly.map((month) => ({ label: month.label, value: month.completions }))} />
            <p className="tiny muted-2 mt-2">
              {analytics.monthly.reduce((sum, month) => sum + month.completions, 0)} validated
              participations in the period.
            </p>
          </section>

          <section className="card card-pad">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.2rem" }}>Upcoming Quests</h2>
              <Link className="btn btn-ghost btn-sm" href="/hq/quests">
                Manage →
              </Link>
            </div>
            {upcoming.length === 0 ? (
              <p className="muted small">No published Quests with future dates.</p>
            ) : (
              <div className="stack-sm">
                {upcoming.map((quest) => (
                  <Link
                    key={quest.id}
                    href={`/hq/quests/${quest.id}`}
                    className="row-between"
                    style={{ padding: "0.55rem 0", borderBottom: "1px solid var(--line-soft)" }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="small" style={{ fontWeight: 600 }}>
                        {quest.category_icon} {quest.title}
                      </div>
                      <div className="tiny muted-2">
                        {formatDate(quest.starts_at)} · {quest.location}
                      </div>
                    </div>
                    <span className="tiny mono muted">
                      {quest.taken}/{quest.capacity}
                      {Number(quest.pending_count) > 0 ? ` · ${quest.pending_count} pending` : ""}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card card-pad">
            <h2 style={{ fontSize: "1.15rem", marginBottom: "0.9rem" }}>Participation by cause</h2>
            {analytics.categories.length === 0 ? (
              <p className="muted small">No validated participations yet.</p>
            ) : (
              <MeterList
                data={analytics.categories.map((category) => ({
                  label: `${category.icon} ${category.name}`,
                  value: category.count,
                }))}
              />
            )}
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.15rem", marginBottom: "0.9rem" }}>Capacity fill</h2>
            <div className="row-between mb-1">
              <span className="small muted">Published Quests</span>
              <span className="mono small">{analytics.capacityFill}%</span>
            </div>
            <div className="progress">
              <i style={{ width: `${analytics.capacityFill}%` }} />
            </div>
            <div className="divider" />
            <div className="row-between">
              <span className="small muted">Attendance rate</span>
              <span className="mono small">{analytics.attendanceRate}%</span>
            </div>
            <p className="tiny muted-2 mt-2">
              Attendance is confirmed by organisers before completion is validated.
            </p>
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.15rem", marginBottom: "0.9rem" }}>Recent activity</h2>
            <div className="timeline">
              {activity.map((item) => (
                <div className="timeline-item" key={item.id}>
                  <span className={`timeline-dot ${item.type === "hq" ? "pink" : ""}`} />
                  <div>
                    <div className="timeline-text">{item.message}</div>
                    <div className="timeline-date">
                      {item.member_name ? `${item.member_name} · ` : ""}
                      {formatRelative(item.created_at)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
