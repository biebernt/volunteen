import Link from "next/link";
import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getMemberRegistrations } from "@/lib/data";
import { getProgress } from "@/lib/gamification";
import { cancelRegistrationAction } from "@/actions/member";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, EmptyState, Progress, StatusBadge } from "@/components/ui";
import { formatDate, formatStamp, formatTimeRange, isPast } from "@/lib/time";
import type { Registration } from "@/lib/types";

export const metadata: Metadata = { title: "Quest Log" };

export default async function QuestLogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const params = await searchParams;
  const registrations = getMemberRegistrations(user.id);
  const progress = getProgress(getDb(), user.id);

  const active = registrations.filter((item) =>
    ["pending", "approved", "waitlisted"].includes(item.status) && !isPast(item.starts_at),
  );
  const awaitingValidation = registrations.filter(
    (item) => item.status === "approved" && isPast(item.starts_at),
  );
  const completed = registrations.filter((item) => item.status === "completed");
  const closed = registrations.filter((item) => ["cancelled", "rejected"].includes(item.status));

  const countBadge = (ok?: string, err?: string) =>
    ok ? (
      <div className="alert alert-success mb-2">
        <span>✓</span>
        <span>
          {ok === "cancelled"
            ? "Registration withdrawn. The place is back on the board."
            : "Saved."}
        </span>
      </div>
    ) : err ? (
      <div className="alert alert-error mb-2">
        <span>⚠</span>
        <span>
          {err === "locked"
            ? "Only pending or confirmed registrations can be withdrawn."
            : "We couldn't complete that request."}
        </span>
      </div>
    ) : null;

  const Card = ({ registration, tone }: { registration: Registration; tone?: string }) => (
    <div className="card card-pad" style={{ padding: "1rem 1.1rem" }}>
      <div className="row-between" style={{ alignItems: "flex-start" }}>
        <div style={{ minWidth: 0 }}>
          <div className="tiny muted-2">
            {registration.category_icon} {registration.category_name}
            {registration.partner_name ? ` · ${registration.partner_name}` : ""}
          </div>
          <Link href={`/quests/${registration.quest_slug}`}>
            <div style={{ fontFamily: "var(--display)", fontSize: "1.15rem", textTransform: "uppercase" }}>
              {registration.quest_title}
            </div>
          </Link>
          <div className="tiny muted mt-1">
            {formatDate(registration.starts_at)} ·{" "}
            {formatTimeRange(registration.starts_at, registration.ends_at)} · {registration.location}
          </div>
          {registration.status === "completed" ? (
            <div className="row mt-1" style={{ gap: "0.4rem" }}>
              <Badge tone="badge-teal">{Number(registration.hours_awarded)} verified h</Badge>
              <Badge tone="badge-violet">Validated {formatStamp(registration.updated_at)}</Badge>
              {registration.attended ? <Badge tone="badge-yellow">Attended</Badge> : null}
            </div>
          ) : null}
        </div>
        <div className="stack-sm" style={{ alignItems: "flex-end" }}>
          <StatusBadge status={registration.status} />
          {["pending", "approved", "waitlisted"].includes(registration.status) && !isPast(registration.starts_at) ? (
            <form action={cancelRegistrationAction}>
              <input type="hidden" name="registration_id" value={registration.id} />
              <input type="hidden" name="return_to" value="/dashboard/log" />
              <SubmitButton
                className="btn btn-ghost btn-sm"
                pendingLabel="…"
                confirm="Withdraw from this Quest?"
              >
                Withdraw
              </SubmitButton>
            </form>
          ) : null}
        </div>
      </div>
      {tone === "awaiting" ? (
        <p className="tiny muted-2 mt-1" style={{ borderTop: "1px dashed var(--line-soft)", paddingTop: "0.5rem" }}>
          This Quest has taken place. An organiser will confirm attendance and validate your hours —
          that is when it counts.
        </p>
      ) : null}
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Quest log</span>
          <h1 className="page-title">Your whole record</h1>
          <p className="page-sub">
            Every Quest you have joined, in one place. Only validated participations count toward
            hours, levels and badges.
          </p>
        </div>
        <Link className="btn btn-primary" href="/dashboard/quests">
          Find another Quest →
        </Link>
      </div>

      {countBadge(params.ok as string | undefined, params.err as string | undefined)}

      <div className="grid grid-4 mb-3">
        <div className="stat">
          <div className="stat-label">Validated</div>
          <div className="stat-value">{progress.completed}</div>
          <div className="stat-foot">Quests completed</div>
        </div>
        <div className="stat">
          <div className="stat-label">Verified hours</div>
          <div className="stat-value">{progress.hours}</div>
          <div className="stat-foot">Confirmed by organisers</div>
        </div>
        <div className="stat">
          <div className="stat-label">Booked</div>
          <div className="stat-value">{active.length}</div>
          <div className="stat-foot">Upcoming Quests</div>
        </div>
        <div className="stat">
          <div className="stat-label">Level</div>
          <div className="stat-value" style={{ fontSize: "1.4rem" }}>
            {progress.level.icon} {progress.level.name}
          </div>
          <div className="stat-foot">{progress.categories} causes explored</div>
        </div>
      </div>

      <div className="stack" style={{ gap: "1.6rem" }}>
        <section>
          <div className="row-between mb-2">
            <h2 style={{ fontSize: "1.25rem" }}>Upcoming Quest{active.length === 1 ? "" : "s"}</h2>
            <Badge>{active.length}</Badge>
          </div>
          {active.length === 0 ? (
            <EmptyState
              icon="🗓"
              title="Nothing booked"
              action={
                <Link className="btn btn-outline btn-sm" href="/dashboard/quests">
                  Open the Quest board
                </Link>
              }
            >
              Registered Quests appear here with their briefing and status.
            </EmptyState>
          ) : (
            <div className="stack-sm">
              {active.map((registration) => (
                <Card key={registration.id} registration={registration} />
              ))}
            </div>
          )}
        </section>

        {awaitingValidation.length > 0 ? (
          <section>
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.25rem" }}>Awaiting validation</h2>
              <Badge tone="badge-yellow">{awaitingValidation.length}</Badge>
            </div>
            <div className="stack-sm">
              {awaitingValidation.map((registration) => (
                <Card key={registration.id} registration={registration} tone="awaiting" />
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="row-between mb-2">
            <h2 style={{ fontSize: "1.25rem" }}>Completed Quests</h2>
            <Badge tone="badge-teal">{completed.length}</Badge>
          </div>
          {completed.length === 0 ? (
            <EmptyState icon="🎯" title="No validated Quests yet">
              After an activity, an organiser confirms attendance and validates your hours. Then it
              lands here.
            </EmptyState>
          ) : (
            <div className="stack-sm">
              {completed.map((registration) => (
                <Card key={registration.id} registration={registration} />
              ))}
            </div>
          )}
        </section>

        {closed.length > 0 ? (
          <section>
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.25rem" }}>Cancelled & withdrawn</h2>
              <Badge>{closed.length}</Badge>
            </div>
            <div className="stack-sm">
              {closed.map((registration) => (
                <Card key={registration.id} registration={registration} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      <section className="card card-pad mt-3">
        <div className="row-between">
          <div>
            <strong className="small">How validation works</strong>
            <p className="tiny muted mt-1" style={{ maxWidth: "70ch" }}>
              Registering is step one. After the activity, the organising team confirms you attended
              and records your hours. Only then is the Quest marked completed, your hours added, and
              badges unlocked. Nothing is self-reported — that is what makes your record worth
              something.
            </p>
          </div>
          <Progress value={progress.levelPercent} />
        </div>
      </section>
    </>
  );
}
