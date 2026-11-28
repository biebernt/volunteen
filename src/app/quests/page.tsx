import Link from "next/link";
import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { QuestCard } from "@/components/QuestCard";
import { QuestFilters, FilterSummary } from "@/components/QuestFilters";
import { EmptyState, SectionHead } from "@/components/ui";
import { getCategories, getQuests, getQuestLocations } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";
import { all } from "@/lib/db";

export const metadata: Metadata = {
  title: "Quest Explorer",
  description: "Browse every open volunteering Quest: filter by cause, city, date, difficulty and availability.",
};

export const dynamic = "force-dynamic";

function readParam(params: Record<string, string | string[] | undefined>, key: string): string | undefined {
  const value = params[key];
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

export default async function QuestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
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

  const user = await getSessionUser();
  const quests = getQuests(filters);
  const categories = getCategories();
  const locations = getQuestLocations();

  const myRegistrations = user
    ? new Map(
        all<{ quest_id: number; status: string }>(
          `SELECT quest_id, status FROM registrations WHERE user_id = ?`,
          user.id,
        ).map((row) => [Number(row.quest_id), row.status]),
      )
    : new Map<number, string>();

  return (
    <>
      <SiteHeader />
      <main className="container section-tight" style={{ paddingTop: "2.2rem", paddingBottom: "3rem" }}>
        <SectionHead kicker="Quest board" title="Find your next side quest">
          Every Quest below is a real activity with a partner organisation, a briefing and a
          supervisor. Read anything you like — an account is only needed to register.
        </SectionHead>

        <QuestFilters
          categories={categories}
          locations={locations}
          current={filters}
          basePath="/quests"
        />

        <FilterSummary count={quests.length} current={filters} />

        <div className="mt-2">
          {quests.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No Quests match those filters"
              action={
                <Link className="btn btn-outline" href="/quests">
                  Clear filters
                </Link>
              }
            >
              Try widening the date range or choosing “All causes”. New Quests are published every
              week.
            </EmptyState>
          ) : (
            <div className="grid grid-3">
              {quests.map((quest) => (
                <QuestCard
                  key={quest.id}
                  quest={quest}
                  registration={user ? myRegistrations.get(Number(quest.id)) ?? null : null}
                />
              ))}
            </div>
          )}
        </div>

        {!user ? (
          <div className="card card-pad mt-3" style={{ textAlign: "center" }}>
            <h3 style={{ marginBottom: "0.4rem" }}>Ready to join one?</h3>
            <p className="muted small mb-2">
              Create a free account to register, track verified hours and earn badges.
            </p>
            <div className="row" style={{ justifyContent: "center" }}>
              <Link className="btn btn-primary" href="/register">
                Join the community
              </Link>
              <Link className="btn btn-outline" href="/login">
                I already have an account
              </Link>
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
