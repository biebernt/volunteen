import Link from "next/link";
import type { Quest } from "@/lib/types";
import { coverGradient } from "@/lib/utils";
import { countdownLabel, formatDate, formatTimeRange } from "@/lib/time";
import { Badge } from "./ui";

const DIFFICULTY_TONE: Record<string, string> = {
  easy: "badge-teal",
  medium: "badge-yellow",
  hard: "badge-pink",
};

const TYPE_LABEL: Record<string, string> = {
  field: "On site",
  workshop: "Workshop",
  remote: "Remote",
  event: "Event",
};

export function QuestCard({
  quest,
  registration,
}: {
  quest: Quest;
  registration?: string | null;
}) {
  const spotsLeft = Math.max(0, Number(quest.capacity) - Number(quest.taken));
  const full = spotsLeft === 0;
  const low = spotsLeft > 0 && spotsLeft <= 3;
  const hours = Number(quest.hours);

  return (
    <article className="card card-hover quest-card ticks">
      <Link href={`/quests/${quest.slug}`} aria-label={quest.title}>
        <div
          className="quest-cover"
          style={{ background: quest.cover_url ? undefined : coverGradient(quest.cover_accent) }}
        >
          {quest.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={quest.cover_url} alt="" />
          ) : (
            <span className="quest-cover-icon" aria-hidden="true">
              {quest.category_icon}
            </span>
          )}
          <span className="quest-cover-tags">
            <Badge tone="badge-solid">{quest.category_name}</Badge>
            <Badge tone={DIFFICULTY_TONE[quest.difficulty]}>{quest.difficulty}</Badge>
          </span>
        </div>
      </Link>

      <div className="quest-body">
        <Link href={`/quests/${quest.slug}`}>
          <h3 className="quest-title">{quest.title}</h3>
        </Link>
        <p className="quest-summary">{quest.summary}</p>

        <div className="quest-meta">
          <div className="row" style={{ gap: "0.35rem" }}>
            <span aria-hidden="true">📅</span>
            <span>
              {formatDate(quest.starts_at)} · {formatTimeRange(quest.starts_at, quest.ends_at)}
            </span>
          </div>
          <div className="row" style={{ gap: "0.35rem" }}>
            <span aria-hidden="true">📍</span>
            <span>{quest.location}</span>
            {quest.partner_name ? <span className="muted-2">· {quest.partner_name}</span> : null}
          </div>
          <div className="row" style={{ gap: "0.35rem" }}>
            <span aria-hidden="true">⏱</span>
            <span>{hours} verified h</span>
            <span className="muted-2">· {TYPE_LABEL[quest.type]}</span>
          </div>
        </div>

        <div className="quest-foot">
          <span className={`spots ${full ? "full" : low ? "low" : ""}`}>
            {full ? (
              <>
                Full · waitlist <b>open</b>
              </>
            ) : (
              <>
                <b>{spotsLeft}</b>/{quest.capacity} spots left
              </>
            )}
          </span>
          {registration ? (
            <Badge tone="badge-violet">Your status: {registration.replace(/_/g, " ")}</Badge>
          ) : (
            <span className="tiny muted-2">{countdownLabel(quest.starts_at)}</span>
          )}
        </div>
      </div>
    </article>
  );
}
