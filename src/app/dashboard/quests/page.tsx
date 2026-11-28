import Link from "next/link";
import type { Metadata } from "next";
import { requireMember } from "@/lib/auth";
import { all } from "@/lib/db";
import { getCategories, getQuests, getQuestLocations } from "@/lib/data";
import { FilterSummary, QuestFilters } from "@/components/QuestFilters";
import { QuestCard } from "@/components/QuestCard";
import { EmptyState } from "@/components/ui";

export const metadata: Metadata = { title: "Quest Explorer" };

function readParam(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

export default async function MemberQuestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const params = await searchParams;

  const filters = {
    q: readParam(params, "q"),
    category: readParam(params, "category"),
    location: readParam(params, "location"),
    difficulty: readParam(params, "difficulty"),
    type: readParam(params, "type"),
    availability: readParam(params, "availability"),
    from: readParam(params, "from"),
    to: readParam(params, "to"),
  };

  const quests = getQuests(filters);
  const categories = getCategories();
  const locations = getQuestLocations();
  const mine = new Map(
    all<{ quest_id: number; status: string }>(
      `SELECT quest_id, status FROM registrations WHERE user_id = ?`,
      user.id,
    ).map((row) => [Number(row.quest_id), row.status]),
  );

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Quest explorer</span>
          <h1 className="page-title">Every open Quest</h1>
          <p className="page-sub">
            Filter the board by cause, city, date and difficulty. Your registrations are marked on
            each card.
          </p>
        </div>
        <Link className="btn btn-outline" href="/dashboard/log">
          My Quest Log
        </Link>
      </div>

      <QuestFilters categories={categories} locations={locations} current={filters} basePath="/dashboard/quests" />
      <FilterSummary count={quests.length} current={filters} />

      <div className="mt-2">
        {quests.length === 0 ? (
          <EmptyState
            icon="🔍"
            title="No Quests match those filters"
            action={
              <Link className="btn btn-outline" href="/dashboard/quests">
                Clear filters
              </Link>
            }
          >
            Try a wider date range or a different cause. New Quests are published every week.
          </EmptyState>
        ) : (
          <div className="grid grid-3">
            {quests.map((quest) => (
              <QuestCard key={quest.id} quest={quest} registration={mine.get(Number(quest.id)) ?? null} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
