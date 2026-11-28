import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getPartners } from "@/lib/data";
import { QuestForm } from "@/components/QuestForm";

export const metadata: Metadata = { title: "New Quest · HQ" };

export default async function NewQuestPage() {
  const categories = getCategories();
  const partners = getPartners();

  return (
    <>
      <div className="page-head">
        <div>
          <span className="kicker">Quest management</span>
          <h1 className="page-title">Create a Quest</h1>
          <p className="page-sub">
            Write the briefing the way you would explain it to a 16-year-old who has never volunteered
            before. Save as a draft until the partner confirms the details.
          </p>
        </div>
        <Link className="btn btn-outline" href="/hq/quests">
          ← All Quests
        </Link>
      </div>

      <QuestForm categories={categories} partners={partners} />
    </>
  );
}
