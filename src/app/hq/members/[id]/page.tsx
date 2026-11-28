import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAchievements, getMember, getMemberRegistrations } from "@/lib/data";
import { getDb } from "@/lib/db";
import { getProgress } from "@/lib/gamification";
import { awardBadgeAction, revokeBadgeAction, setMemberRoleAction, setMemberStatusAction } from "@/actions/admin";
import { RegistrationActions } from "@/components/RegistrationActions";
import { SubmitButton } from "@/components/SubmitButton";
import { Avatar, Badge, Progress, StatCard, StatusBadge } from "@/components/ui";
import { Flash } from "@/components/Flash";
import { ageFromBirthDate, formatStamp, formatDate } from "@/lib/time";

export const metadata: Metadata = { title: "Member · HQ" };

export default async function MemberDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const member = getMember(Number(id));
  if (!member || member.role === "admin") notFound();

  const progress = getProgress(getDb(), member.id);
  const registrations = getMemberRegistrations(member.id);
  const achievements = getAchievements(member.id);
  const manual = achievements.filter((item) => item.criteria_type === "manual");
  const age = ageFromBirthDate(member.birth_date);
  const isMinor = age !== null && age < 18;
  const returnTo = `/hq/members/${member.id}`;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="row tiny muted-2 mb-1" style={{ gap: "0.4rem" }}>
            <Link href="/hq/members">Members</Link>
            <span>/</span>
            <span>@{member.username}</span>
          </div>
          <div className="row" style={{ gap: "0.8rem" }}>
            <Avatar name={member.name} src={member.avatar_url} id={member.id} size="lg" />
            <div>
              <h1 className="page-title" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
                {member.name}
              </h1>
              <p className="page-sub">
                @{member.username} · {member.email} · {progress.level.icon} {progress.level.name}
              </p>
            </div>
          </div>
        </div>
        <div className="row">
          <StatusBadge status={member.status} />
          <form action={setMemberStatusAction}>
            <input type="hidden" name="user_id" value={member.id} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="status" value={member.status === "suspended" ? "active" : "suspended"} />
            <SubmitButton
              className={member.status === "suspended" ? "btn btn-outline" : "btn btn-danger"}
              pendingLabel="…"
              confirm={
                member.status === "suspended"
                  ? "Reactivate this account?"
                  : "Suspend this account? All their sessions will be revoked."
              }
            >
              {member.status === "suspended" ? "Reactivate" : "Suspend account"}
            </SubmitButton>
          </form>
        </div>
      </div>

      <Flash ok={query.ok as string | undefined} err={query.err as string | undefined} />

      <div className="grid grid-3 mb-3">
        <StatCard label="Validated Quests" value={progress.completed} icon="🎯" foot={`${progress.categories} causes`} />
        <StatCard label="Verified hours" value={progress.hours} icon="⏱" foot={`${progress.partners} partners`} />
        <StatCard label="Member since" value={formatStamp(member.created_at)} icon="📅" foot={member.last_login_at ? `Last login ${formatStamp(member.last_login_at)}` : "Never signed in"} />
      </div>

      <div className="grid dash-grid">
        <div className="stack">
          <section className="card card-pad">
            <h2 style={{ fontSize: "1.2rem", marginBottom: "0.8rem" }}>Volunteering history</h2>
            {registrations.length === 0 ? (
              <p className="muted small">No registrations yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Quest</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th className="right" />
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((registration) => (
                      <tr key={registration.id}>
                        <td>
                          <Link href={`/hq/quests/${registration.quest_id}`} style={{ color: "var(--text)" }}>
                            {registration.quest_title}
                          </Link>
                          <div className="tiny muted-2">{registration.partner_name ?? registration.category_name}</div>
                        </td>
                        <td className="tiny muted nowrap">{formatDate(registration.starts_at)}</td>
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
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.2rem", marginBottom: "0.8rem" }}>Level progress</h2>
            <div className="row" style={{ gap: "1rem" }}>
              <div className="level-badge">{progress.level.icon}</div>
              <div style={{ flex: 1 }}>
                <div className="row-between">
                  <strong>{progress.level.name}</strong>
                  <span className="tiny muted-2">
                    {progress.nextLevel ? `Next: ${progress.nextLevel.name}` : "Top tier"}
                  </span>
                </div>
                <Progress value={progress.levelPercent} />
                <p className="tiny muted-2 mt-1">
                  {progress.nextLevel?.award
                    ? "Next tier is awarded manually by the team."
                    : progress.nextLevel
                      ? `${progress.toNext} more validated Quests needed.`
                      : "Maximum level reached."}
                </p>
              </div>
            </div>

            <div className="divider" />
            <h3 style={{ fontSize: "1rem", marginBottom: "0.6rem" }}>Manual awards</h3>
            <div className="row" style={{ gap: "0.5rem" }}>
              {manual.map((achievement) => (
                <form key={achievement.slug} action={achievement.earned_at ? revokeBadgeAction : awardBadgeAction}>
                  <input type="hidden" name="user_id" value={member.id} />
                  <input type="hidden" name="slug" value={achievement.slug} />
                  <input type="hidden" name="return_to" value={returnTo} />
                  <SubmitButton
                    className={achievement.earned_at ? "btn btn-outline btn-sm" : "btn btn-ghost btn-sm"}
                    pendingLabel="…"
                  >
                    {achievement.icon} {achievement.name}
                    {achievement.earned_at ? " ✓" : " + award"}
                  </SubmitButton>
                </form>
              ))}
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.7rem" }}>Private record</h2>
            <div className="stack-sm tiny">
              <div className="row-between">
                <span className="muted-2">Email</span>
                <span className="mono">{member.email}</span>
              </div>
              <div className="row-between">
                <span className="muted-2">Date of birth</span>
                <span>{member.birth_date ? `${member.birth_date} (${age}y)` : "—"}</span>
              </div>
              <div className="row-between">
                <span className="muted-2">City</span>
                <span>{member.location ?? "—"}</span>
              </div>
              <div className="row-between">
                <span className="muted-2">Guardian</span>
                <span>{member.guardian_name ?? "—"}</span>
              </div>
              <div className="row-between">
                <span className="muted-2">Guardian email</span>
                <span className="mono">{member.guardian_email ?? "—"}</span>
              </div>
              <div className="row-between">
                <span className="muted-2">Authorisation</span>
                {member.guardian_consent ? <Badge tone="badge-teal">On file</Badge> : isMinor ? <Badge tone="badge-danger">Missing</Badge> : <Badge>Not required</Badge>}
              </div>
            </div>
            <p className="tiny muted-2 mt-2">
              Private data. Never expose this to other members, and never in a public channel.
            </p>
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.7rem" }}>Badges ({achievements.filter((item) => item.earned_at).length})</h2>
            <div className="chips">
              {achievements
                .filter((item) => item.earned_at)
                .map((achievement) => (
                  <Badge key={achievement.slug} tone="badge-yellow">
                    {achievement.icon} {achievement.name}
                  </Badge>
                ))}
              {achievements.every((item) => !item.earned_at) ? <span className="muted small">No badges yet.</span> : null}
            </div>
          </section>

          <section className="card card-pad">
            <h2 style={{ fontSize: "1.1rem", marginBottom: "0.6rem" }}>Access</h2>
            <p className="tiny muted mb-1">
              Members never see HQ. Promote only founding team members you trust with private data.
            </p>
            <form action={setMemberRoleAction}>
              <input type="hidden" name="user_id" value={member.id} />
              <input type="hidden" name="return_to" value={returnTo} />
              <input type="hidden" name="role" value="admin" />
              <SubmitButton
                className="btn btn-outline btn-sm"
                pendingLabel="…"
                confirm="Give this member full HQ administrator access?"
              >
                Promote to HQ administrator
              </SubmitButton>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
