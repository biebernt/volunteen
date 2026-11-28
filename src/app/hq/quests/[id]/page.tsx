import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategories, getPartners, getQuestById, getQuestRegistrations } from "@/lib/data";
import { QuestForm } from "@/components/QuestForm";
import { RegistrationActions } from "@/components/RegistrationActions";
import { deleteQuestAction, setQuestStatusAction } from "@/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, StatusBadge } from "@/components/ui";
import { Flash } from "@/components/Flash";
import { formatDate, formatTimeRange } from "@/lib/time";
import { percent } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit Quest · HQ" };

export default async function EditQuestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const quest = getQuestById(Number(id));
  if (!quest) notFound();

  const categories = getCategories();
  const partners = getPartners();
  const registrations = getQuestRegistrations(Number(quest.id));
  const returnTo = `/hq/quests/${quest.id}`;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="row tiny muted-2 mb-1" style={{ gap: "0.4rem" }}>
            <Link href="/hq/quests">Quests</Link>
            <span>/</span>
            <span>{quest.title}</span>
          </div>
          <h1 className="page-title" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
            {quest.title}
          </h1>
          <p className="page-sub">
            {quest.category_name} · {formatDate(quest.starts_at)} ·{" "}
            {formatTimeRange(quest.starts_at, quest.ends_at)} · {quest.location}
          </p>
        </div>
        <div className="row">
          <Link className="btn btn-ghost" href={`/quests/${quest.slug}`} target="_blank">
            View public page ↗
          </Link>
          <StatusBadge status={quest.status} />
        </div>
      </div>

      <Flash ok={query.ok as string | undefined} err={query.err as string | undefined} />

      <div className="card card-pad mb-2">
        <div className="row-between" style={{ alignItems: "flex-start" }}>
          <div className="row" style={{ gap: "2rem" }}>
            <div>
              <div className="stat-label">Registrations</div>
              <div className="stat-value" style={{ fontSize: "1.6rem" }}>
                {quest.taken}
                <span className="muted-2" style={{ fontSize: "1rem" }}>
                  /{quest.capacity}
                </span>
              </div>
              <div className="tiny muted-2">{percent(Number(quest.taken), Number(quest.capacity))}% full</div>
            </div>
            <div>
              <div className="stat-label">Pending review</div>
              <div className="stat-value" style={{ fontSize: "1.6rem" }}>
                {quest.pending_count}
              </div>
              <div className="tiny muted-2">awaiting a decision</div>
            </div>
            <div>
              <div className="stat-label">Verified hours</div>
              <div className="stat-value" style={{ fontSize: "1.6rem" }}>
                {Number(quest.hours)}
              </div>
              <div className="tiny muted-2">per volunteer</div>
            </div>
          </div>

          <div className="row">
            <form action={setQuestStatusAction}>
              <input type="hidden" name="quest_id" value={quest.id} />
              <input type="hidden" name="return_to" value={returnTo} />
              <input type="hidden" name="status" value={quest.status === "published" ? "draft" : "published"} />
              <SubmitButton className="btn btn-outline" pendingLabel="…">
                {quest.status === "published" ? "Unpublish" : "Publish now"}
              </SubmitButton>
            </form>
            <form action={deleteQuestAction}>
              <input type="hidden" name="quest_id" value={quest.id} />
              <SubmitButton
                className="btn btn-danger"
                pendingLabel="…"
                confirm={`Delete "${quest.title}" and all of its registrations? This cannot be undone.`}
              >
                Delete
              </SubmitButton>
            </form>
          </div>
        </div>
      </div>

      <section className="card card-pad mb-3">
        <div className="row-between mb-2">
          <h2 style={{ fontSize: "1.2rem" }}>Registrations ({registrations.length})</h2>
          <Link className="btn btn-ghost btn-sm" href={`/hq/registrations?quest=${quest.id}`}>
            Open in registration manager →
          </Link>
        </div>

        {registrations.length === 0 ? (
          <p className="muted small">No registrations yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Status</th>
                  <th>Registered</th>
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
                      <StatusBadge status={registration.status} />
                    </td>
                    <td className="tiny muted nowrap">{formatDate(registration.created_at.slice(0, 10))}</td>
                    <td>
                      <RegistrationActions
                        registrationId={Number(registration.id)}
                        status={registration.status}
                        attended={Number(registration.attended)}
                        defaultHours={Number(quest.hours)}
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

      <div className="row-between mb-2">
        <h2 style={{ fontSize: "1.2rem" }}>Quest content</h2>
        <Badge tone="badge-violet">Changes are live as soon as you save</Badge>
      </div>

      <QuestForm quest={quest} categories={categories} partners={partners} />
    </>
  );
}
