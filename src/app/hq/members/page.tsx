import Link from "next/link";
import type { Metadata } from "next";
import { getMembers } from "@/lib/data";
import { LEVELS } from "@/lib/gamification";
import { Avatar, Badge, EmptyState, StatusBadge } from "@/components/ui";
import { ageFromBirthDate, formatStamp } from "@/lib/time";
import { Flash } from "@/components/Flash";

export const metadata: Metadata = { title: "Members · HQ" };

function levelFor(completed: number): string {
  if (completed >= 5) return LEVELS[3].name;
  if (completed >= 3) return LEVELS[2].name;
  if (completed >= 1) return LEVELS[1].name;
  return LEVELS[0].name;
}

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "";
  const sort = typeof params.sort === "string" ? params.sort : "";

  const members = getMembers({ q: q || undefined, status: status || undefined, sort: sort || undefined });

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Member management</span>
          <h1 className="page-title">Members</h1>
          <p className="page-sub">
            {members.length} member {members.length === 1 ? "record" : "records"}. Search, review
            histories and manage account status.
          </p>
        </div>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <form className="filters" method="get">
        <div className="field" style={{ flex: "2 1 200px" }}>
          <label className="label" htmlFor="q">
            Search
          </label>
          <input className="input" id="q" name="q" defaultValue={q} placeholder="Name, username or email" />
        </div>
        <div className="field">
          <label className="label" htmlFor="status">
            Account
          </label>
          <select className="select" id="status" name="status" defaultValue={status}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="guardian-pending">Guardian pending</option>
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor="sort">
            Sort by
          </label>
          <select className="select" id="sort" name="sort" defaultValue={sort}>
            <option value="">Quests completed</option>
            <option value="hours">Verified hours</option>
            <option value="name">Name</option>
            <option value="newest">Newest members</option>
          </select>
        </div>
        <button className="btn btn-outline" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/hq/members">
          Reset
        </Link>
      </form>

      {members.length === 0 ? (
        <EmptyState icon="👥" title="No members match">
          Try a different search or clear the filters.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Level</th>
                <th>Quests</th>
                <th>Hours</th>
                <th>Account</th>
                <th>Joined</th>
                <th className="right" />
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const age = ageFromBirthDate(member.birth_date);
                return (
                  <tr key={member.id}>
                    <td>
                      <div className="row" style={{ gap: "0.55rem", flexWrap: "nowrap" }}>
                        <Avatar name={member.name} id={member.id} />
                        <span style={{ minWidth: 0 }}>
                          <Link href={`/hq/members/${member.id}`} style={{ fontWeight: 600 }}>
                            {member.name}
                          </Link>
                          <div className="tiny muted-2">
                            @{member.username}
                            {age !== null ? ` · ${age}y` : ""}
                          </div>
                        </span>
                      </div>
                    </td>
                    <td>
                      <Badge tone="badge-violet">{levelFor(Number(member.completed))}</Badge>
                    </td>
                    <td className="mono tiny">{member.completed}</td>
                    <td className="mono tiny">{Number(member.hours)}</td>
                    <td>
                      <StatusBadge status={member.status} />
                      {member.birth_date && age !== null && age < 18 && !member.guardian_consent ? (
                        <div className="tiny yellow mt-1">Guardian pending</div>
                      ) : null}
                    </td>
                    <td className="tiny muted nowrap">{formatStamp(member.created_at)}</td>
                    <td className="right">
                      <Link className="btn btn-ghost btn-sm" href={`/hq/members/${member.id}`}>
                        Open →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
