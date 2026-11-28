import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getQuests } from "@/lib/data";
import { coverGradient } from "@/lib/utils";
import { countdownLabel, formatDate, formatTimeRange } from "@/lib/time";
import { deleteQuestAction, setQuestStatusAction } from "@/actions/admin";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, EmptyState, StatusBadge } from "@/components/ui";
import { Flash } from "@/components/Flash";

export const metadata: Metadata = { title: "Quests · HQ" };

export default async function HqQuestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";
  const q = typeof params.q === "string" ? params.q : "";

  const quests = getQuests({
    status: status || undefined,
    q: q || undefined,
    includePast: true,
  });
  const categories = getCategories();

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Quest management</span>
          <h1 className="page-title">All Quests</h1>
          <p className="page-sub">
            Create, edit, publish and archive Quests. Drafts stay invisible to members until you
            publish them.
          </p>
        </div>
        <Link className="btn btn-primary" href="/hq/quests/new">
          + New Quest
        </Link>
      </div>

      <Flash ok={params.ok as string | undefined} err={params.err as string | undefined} />

      <form className="filters" method="get">
        <div className="field" style={{ flex: "2 1 200px" }}>
          <label className="label" htmlFor="q">
            Search
          </label>
          <input className="input" id="q" name="q" defaultValue={q} placeholder="Title or location" />
        </div>
        <div className="field">
          <label className="label" htmlFor="status">
            Status
          </label>
          <select className="select" id="status" name="status" defaultValue={status}>
            <option value="">All</option>
            <option value="draft">Drafts</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <button className="btn btn-outline" type="submit">
          Filter
        </button>
        <Link className="btn btn-ghost" href="/hq/quests">
          Reset
        </Link>
      </form>

      {quests.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No Quests here"
          action={
            <Link className="btn btn-primary" href="/hq/quests/new">
              Create the first one
            </Link>
          }
        >
          Publish a Quest and it appears on the member board immediately.
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Quest</th>
                <th>When</th>
                <th>Registrations</th>
                <th>Status</th>
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {quests.map((quest) => (
                <tr key={quest.id}>
                  <td>
                    <div className="row" style={{ gap: "0.6rem", flexWrap: "nowrap" }}>
                      <span
                        aria-hidden="true"
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 9,
                          background: quest.cover_url ? undefined : coverGradient(quest.cover_accent),
                          display: "grid",
                          placeItems: "center",
                          flex: "0 0 auto",
                          fontSize: "0.9rem",
                        }}
                      >
                        {quest.category_icon}
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <Link href={`/hq/quests/${quest.id}`} style={{ fontWeight: 600 }}>
                          {quest.title}
                        </Link>
                        <div className="tiny muted-2">
                          {quest.category_name}
                          {quest.partner_name ? ` · ${quest.partner_name}` : ""}
                        </div>
                      </span>
                    </div>
                  </td>
                  <td className="tiny muted nowrap">
                    {formatDate(quest.starts_at)}
                    <div className="muted-2">{formatTimeRange(quest.starts_at, quest.ends_at)}</div>
                  </td>
                  <td className="tiny">
                    <span className="mono">
                      {quest.taken}/{quest.capacity}
                    </span>
                    {Number(quest.pending_count) > 0 ? (
                      <div className="yellow tiny">{quest.pending_count} pending</div>
                    ) : null}
                  </td>
                  <td>
                    <StatusBadge status={quest.status} />
                    <div className="tiny muted-2">{countdownLabel(quest.starts_at)}</div>
                  </td>
                  <td>
                    <div className="row" style={{ justifyContent: "flex-end", gap: "0.3rem" }}>
                      <Link className="btn btn-ghost btn-sm" href={`/hq/quests/${quest.id}`}>
                        Edit
                      </Link>
                      <form action={setQuestStatusAction}>
                        <input type="hidden" name="quest_id" value={quest.id} />
                        <input type="hidden" name="return_to" value="/hq/quests" />
                        <input
                          type="hidden"
                          name="status"
                          value={quest.status === "published" ? "draft" : "published"}
                        />
                        <SubmitButton className="btn btn-outline btn-sm" pendingLabel="…">
                          {quest.status === "published" ? "Unpublish" : "Publish"}
                        </SubmitButton>
                      </form>
                      <form action={deleteQuestAction}>
                        <input type="hidden" name="quest_id" value={quest.id} />
                        <SubmitButton
                          className="btn btn-danger btn-sm"
                          pendingLabel="…"
                          confirm={`Delete "${quest.title}"? Registrations for it will be removed too.`}
                        >
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="row mt-3" style={{ gap: "0.4rem" }}>
        <span className="tiny muted-2">Categories:</span>
        {categories.map((category) => (
          <Badge key={category.slug}>
            {category.icon} {category.name}
          </Badge>
        ))}
      </div>
    </>
  );
}
