import Link from "next/link";
import type { Metadata } from "next";
import { getAllRegistrations, getQuestOptions } from "@/lib/data";
import { RegistrationActions } from "@/components/RegistrationActions";
import { Badge, EmptyState, StatusBadge } from "@/components/ui";
import { Flash } from "@/components/Flash";
import { formatDate, formatTimeRange } from "@/lib/time";

export const metadata: Metadata = { title: "Registrations · HQ" };

export default async function RegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";
  const quest = typeof params.quest === "string" ? params.quest : "";
  const q = typeof params.q === "string" ? params.q : "";

  const registrations = getAllRegistrations({ status: status || undefined, quest: quest || undefined, q: q || undefined });
  const quests = getQuestOptions();
  const returnTo = `/hq/registrations${status ? `?status=${status}` : ""}`;

  const counts = registrations.reduce<Record<string, number>>((acc, item) => {
    acc[item.status] = (acc[item.status] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Registration management</span>
          <h1 className="page-title">Applications & attendance</h1>
          <p className="page-sub">
            Review applications, manage waiting lists, confirm attendance and validate completion.
            Hours only count once you validate them here.
          </p>
        </div>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <div className="chips mb-2">
        <Link className="chip" data-active={!status} href="/hq/registrations">
          All
        </Link>
        {["pending", "approved", "waitlisted", "completed", "cancelled", "rejected"].map((value) => (
          <Link
            key={value}
            className="chip"
            data-active={status === value}
            href={`/hq/registrations?status=${value}`}
          >
            {value} {counts[value] ? `· ${counts[value]}` : ""}
          </Link>
        ))}
      </div>

      <form className="filters" method="get">
        <div className="field" style={{ flex: "2 1 200px" }}>
          <label className="label" htmlFor="q">
            Search
          </label>
          <input className="input" id="q" name="q" defaultValue={q} placeholder="Member or Quest" />
        </div>
        <div className="field" style={{ flex: "2 1 220px" }}>
          <label className="label" htmlFor="quest">
            Quest
          </label>
          <select className="select" id="quest" name="quest" defaultValue={quest}>
            <option value="">All Quests</option>
            {quests.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title} · {formatDate(item.starts_at)}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="status">
            Status
          </label>
          <select className="select" id="status" name="status" defaultValue={status}>
            <option value="">All</option>
            {["pending", "approved", "waitlisted", "completed", "cancelled", "rejected"].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-outline" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/hq/registrations">
          Reset
        </Link>
      </form>

      {registrations.length === 0 ? (
        <EmptyState icon="📋" title="No registrations match">
          Try clearing the filters — or publish a new Quest to get applications moving.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Quest</th>
                <th>Date</th>
                <th>Status</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((registration) => (
                <tr key={registration.id}>
                  <td>
                    <Link href={`/hq/members/${registration.user_id}`} style={{ fontWeight: 600 }}>
                      {registration.member_name}
                    </Link>
                    <div className="tiny muted-2">@{registration.member_username}</div>
                  </td>
                  <td>
                    <Link href={`/hq/quests/${registration.quest_id}`} style={{ color: "var(--text)" }}>
                      <div style={{ maxWidth: 230 }}>{registration.quest_title}</div>
                    </Link>
                    <div className="tiny muted-2">
                      {registration.category_name} · {registration.partner_name ?? "VOLUNTEEN"}
                    </div>
                  </td>
                  <td className="tiny muted nowrap">
                    {formatDate(registration.starts_at)}
                    <div className="muted-2">{formatTimeRange(registration.starts_at, registration.ends_at)}</div>
                  </td>
                  <td>
                    <StatusBadge status={registration.status} />
                    {registration.completed ? (
                      <div className="tiny teal mono mt-1">{Number(registration.hours_awarded)} h</div>
                    ) : null}
                  </td>
                  <td>
                    <RegistrationActions
                      registrationId={Number(registration.id)}
                      status={registration.status}
                      attended={Number(registration.attended)}
                      defaultHours={Number(registration.quest_hours)}
                      returnTo={returnTo}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="alert alert-info mt-3">
        <span>ℹ</span>
        <span>
          Sequence: approve the application → confirm attendance after the activity → validate
          completion with the verified hours. Badges unlock automatically when you validate.{" "}
          <Badge tone="badge-teal">Validated hours feed every metric in HQ</Badge>
        </span>
      </div>
    </>
  );
}
