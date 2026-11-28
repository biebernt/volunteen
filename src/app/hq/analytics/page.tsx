import Link from "next/link";
import type { Metadata } from "next";
import { getAnalytics, getOverview } from "@/lib/data";
import { Badge, Bars, MeterList, StatCard } from "@/components/ui";
import { percent } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics · HQ" };

export default async function AnalyticsPage() {
  const analytics = getAnalytics();
  const overview = getOverview();

  const totalCompletions = analytics.monthly.reduce((sum, month) => sum + month.completions, 0);
  const totalHours = analytics.monthly.reduce((sum, month) => sum + month.hours, 0);
  const statusTotal = analytics.registrationStatus.reduce((sum, item) => sum + item.count, 0);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Organisational intelligence</span>
          <h1 className="page-title">Analytics & impact</h1>
          <p className="page-sub">
            Retention, participation and impact, measured only from validated records. Nothing here is
            estimated or invented.
          </p>
        </div>
        <Link className="btn btn-outline" href="/hq/registrations">
          Registration manager
        </Link>
      </div>

      <div className="grid grid-4 mb-2">
        <StatCard label="Total verified hours" value={overview.verifiedHours} foot="All-time, validated" icon="⏱" />
        <StatCard label="Quests completed" value={overview.completedQuests} foot="Unique activities delivered" icon="🎯" />
        <StatCard label="Unique volunteers" value={overview.uniqueVolunteers} foot={`of ${overview.members} members`} icon="👥" />
        <StatCard label="Returning volunteers" value={overview.returningVolunteers} foot={`${overview.retentionRate}% retention`} icon="🔁" />
      </div>

      <div className="grid dash-grid mb-3">
        <section className="card card-pad">
          <div className="row-between mb-2">
            <h2 style={{ fontSize: "1.2rem" }}>Monthly validated participations</h2>
            <Badge tone="badge-teal">Last 6 months</Badge>
          </div>
          <Bars data={analytics.monthly.map((month) => ({ label: month.label, value: month.completions }))} />
          <div className="divider" />
          <div className="grid grid-3">
            <div>
              <div className="stat-label">Participations</div>
              <div className="mono">{totalCompletions}</div>
            </div>
            <div>
              <div className="stat-label">Hours</div>
              <div className="mono">{Math.round(totalHours * 10) / 10}</div>
            </div>
            <div>
              <div className="stat-label">Avg hours / participation</div>
              <div className="mono">{analytics.averageHours}</div>
            </div>
          </div>
          <table className="table mt-2" style={{ minWidth: 0 }}>
            <thead>
              <tr>
                <th>Month</th>
                <th>Participations</th>
                <th>Verified hours</th>
              </tr>
            </thead>
            <tbody>
              {analytics.monthly.map((month) => (
                <tr key={month.key}>
                  <td className="tiny">{month.label}</td>
                  <td className="mono tiny">{month.completions}</td>
                  <td className="mono tiny">{Math.round(month.hours * 10) / 10}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="stack">
          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.8rem" }}>Most popular causes</h2>
            {analytics.categories.length === 0 ? (
              <p className="muted small">No validated participation yet.</p>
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
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.8rem" }}>Retention</h2>
            <div className="row-between">
              <span className="small muted">Came back for another Quest</span>
              <span className="mono">{overview.retentionRate}%</span>
            </div>
            <div className="progress mt-1">
              <i style={{ width: `${overview.retentionRate}%` }} />
            </div>
            <p className="tiny muted-2 mt-2">
              {overview.returningVolunteers} of {overview.uniqueVolunteers} volunteers with at least
              one validated Quest have completed a second one. This is our most important indicator:
              a young person who returns is a young person who felt it was worth it.
            </p>
            <div className="divider" />
            <div className="row-between">
              <span className="small muted">Attendance rate</span>
              <span className="mono">{analytics.attendanceRate}%</span>
            </div>
            <div className="row-between mt-1">
              <span className="small muted">Capacity fill</span>
              <span className="mono">{analytics.capacityFill}%</span>
            </div>
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.8rem" }}>Registration funnel</h2>
            <div className="stack-sm">
              {analytics.registrationStatus.map((item) => (
                <div key={item.status} className="row-between tiny">
                  <span className="muted">{item.status}</span>
                  <span className="row" style={{ gap: "0.5rem" }}>
                    <span className="mono">{item.count}</span>
                    <span className="muted-2">{percent(item.count, statusTotal)}%</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="card card-pad">
        <div className="row-between mb-2">
          <h2 style={{ fontSize: "1.2rem" }}>Most engaged volunteers</h2>
          <Badge>Validated hours only</Badge>
        </div>
        {analytics.topMembers.length === 0 ? (
          <p className="muted small">No validated participation yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Validated Quests</th>
                  <th>Verified hours</th>
                  <th className="right" />
                </tr>
              </thead>
              <tbody>
                {analytics.topMembers.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <Link href={`/hq/members/${member.id}`} style={{ fontWeight: 600 }}>
                        {member.name}
                      </Link>
                      <div className="tiny muted-2">@{member.username}</div>
                    </td>
                    <td className="mono tiny">{member.completed}</td>
                    <td className="mono tiny">{member.hours}</td>
                    <td className="right">
                      <Link className="btn btn-ghost btn-sm" href={`/hq/members/${member.id}`}>
                        Profile →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="tiny muted-2 mt-2">
          Rankings here are for operational insight only. Members never see a leaderboard — levels
          recognise consistency, and no one is ranked publicly by hours.
        </p>
      </section>
    </>
  );
}
