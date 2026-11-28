import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Flash } from "@/components/Flash";
import { SubmitButton } from "@/components/SubmitButton";
import { Badge, Progress, StatusBadge } from "@/components/ui";
import { QuestCard } from "@/components/QuestCard";
import { getQuestBySlug, getRegistration, getQuests } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";
import { cancelRegistrationAction, registerForQuestAction } from "@/actions/member";
import { ageFromBirthDate, countdownLabel, formatDate, formatLongDate, formatTimeRange, isPast } from "@/lib/time";
import { coverGradient, percent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const quest = getQuestBySlug(slug);
  if (!quest) return { title: "Quest not found" };
  return { title: quest.title, description: quest.summary };
}

function BulletList({ raw, icon }: { raw: string; icon: string }) {
  let items: string[] = [];
  try {
    items = JSON.parse(raw || "[]");
  } catch {
    items = [];
  }
  if (!items.length) return null;
  return (
    <ul className="list-check">
      {items.map((item) => (
        <li key={item}>
          <span aria-hidden="true" style={{ color: "var(--teal)" }}>
            {icon}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function safeParse(raw: string): string[] {
  try {
    const value = JSON.parse(raw || "[]");
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

export default async function QuestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const quest = getQuestBySlug(slug);
  if (!quest) notFound();

  const user = await getSessionUser();
  const registration = user ? getRegistration(Number(quest.id), user.id) : undefined;
  const spotsLeft = Math.max(0, Number(quest.capacity) - Number(quest.taken));
  const full = spotsLeft === 0;
  const past = isPast(quest.starts_at);
  const age = user ? ageFromBirthDate(user.birth_date) : null;
  const ageBlocked = age !== null && age < Number(quest.min_age);
  const isMinor = age !== null && age < 18;
  const needsGuardian = isMinor && !user?.guardian_consent;

  const lockedStatuses = ["pending", "approved", "waitlisted", "completed"];
  const canCancel = registration && ["pending", "approved", "waitlisted"].includes(registration.status);

  const related = getQuests({ category: quest.category_slug, limit: 4 }).filter(
    (item) => item.id !== quest.id,
  );

  const objectives = safeParse(quest.objectives);
  const activities = safeParse(quest.activities);
  const requirements = safeParse(quest.requirements);
  const bring = safeParse(quest.bring);

  return (
    <>
      <SiteHeader />
      <main className="container" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
        <div className="row tiny muted-2 mb-2" style={{ gap: "0.4rem" }}>
          <Link href="/quests">Quests</Link>
          <span>/</span>
          <Link href={`/quests?category=${quest.category_slug}`}>{quest.category_name}</Link>
          <span>/</span>
          <span>{quest.title}</span>
        </div>

        <Flash ok={query.ok as string | undefined} err={query.err as string | undefined} />

        <div
          className="card ticks"
          style={{
            overflow: "hidden",
            background: quest.cover_url
              ? `linear-gradient(180deg, rgba(5,6,11,0.45), rgba(5,6,11,0.96)), url(${quest.cover_url}) center/cover`
              : `${coverGradient(quest.cover_accent)}`,
          }}
        >
          <div style={{ padding: "clamp(1.4rem, 4vw, 2.6rem)", background: quest.cover_url ? undefined : "rgba(5,6,11,0.45)" }}>
            <div className="row" style={{ gap: "0.45rem" }}>
              <Badge tone="badge-solid">
                {quest.category_icon} {quest.category_name}
              </Badge>
              <Badge tone={quest.difficulty === "easy" ? "badge-teal" : quest.difficulty === "medium" ? "badge-yellow" : "badge-pink"}>
                {quest.difficulty}
              </Badge>
              {quest.status !== "published" ? <Badge tone="badge-danger">{quest.status}</Badge> : null}
              <Badge tone="badge-violet">{countdownLabel(quest.starts_at)}</Badge>
            </div>
            <h1 style={{ margin: "0.9rem 0 0.7rem", fontSize: "clamp(2rem, 5vw, 3.4rem)", maxWidth: "22ch" }}>
              {quest.title}
            </h1>
            <p className="small" style={{ maxWidth: "62ch", color: "#dbe3f4" }}>
              {quest.summary}
            </p>
            <div className="row mt-2" style={{ gap: "0.5rem" }}>
              <span className="pill">📅 {formatDate(quest.starts_at)}</span>
              <span className="pill">⏰ {formatTimeRange(quest.starts_at, quest.ends_at)}</span>
              <span className="pill">📍 {quest.location}</span>
              <span className="pill">⏱ {Number(quest.hours)} verified hours</span>
            </div>
          </div>
        </div>

        <div className="grid mt-3 quest-detail-grid">
          <div className="stack" style={{ gap: "1.1rem" }}>
            <section className="card card-pad">
              <span className="kicker">Mission briefing</span>
              <div className="prose">
                {quest.description.split("\n\n").map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
              </div>
            </section>

            {objectives.length ? (
              <section className="card card-pad">
                <h3 style={{ marginBottom: "0.8rem" }}>Mission objectives</h3>
                <ul className="list-check">
                  {objectives.map((item, index) => (
                    <li key={item}>
                      <span className="mono teal tiny">{String(index + 1).padStart(2, "0")}</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div className="grid grid-2">
              {activities.length ? (
                <section className="card card-pad">
                  <h3 style={{ marginBottom: "0.8rem", fontSize: "1.1rem" }}>What you will do</h3>
                  <BulletList raw={quest.activities} icon="▸" />
                </section>
              ) : null}
              {requirements.length ? (
                <section className="card card-pad">
                  <h3 style={{ marginBottom: "0.8rem", fontSize: "1.1rem" }}>Requirements</h3>
                  <BulletList raw={quest.requirements} icon="✓" />
                </section>
              ) : null}
            </div>

            <div className="grid grid-2">
              {bring.length ? (
                <section className="card card-pad">
                  <h3 style={{ marginBottom: "0.8rem", fontSize: "1.1rem" }}>Bring with you</h3>
                  <BulletList raw={quest.bring} icon="•" />
                </section>
              ) : null}
              <section className="card card-pad">
                <h3 style={{ marginBottom: "0.8rem", fontSize: "1.1rem" }}>Location & schedule</h3>
                <p className="small mb-1">
                  <strong>{quest.location}</strong>
                  {quest.address ? (
                    <>
                      <br />
                      <span className="muted">{quest.address}</span>
                    </>
                  ) : null}
                </p>
                <p className="tiny muted">
                  {formatLongDate(quest.starts_at)} · {formatTimeRange(quest.starts_at, quest.ends_at)}
                  <br />
                  Minimum age {quest.min_age} · {quest.type === "remote" ? "Remote" : "On site"}
                </p>
              </section>
            </div>

            {quest.safety ? (
              <section className="card card-pad" style={{ borderColor: "rgba(255,198,41,0.3)" }}>
                <h3 style={{ marginBottom: "0.7rem", fontSize: "1.1rem" }}>🛡 Safety information</h3>
                <p className="small muted" style={{ color: "#e6dcbf" }}>
                  {quest.safety}
                </p>
                <p className="tiny muted-2 mt-1">
                  An adult supervisor is present for the whole activity. If you are under 18, your
                  guardian authorisation covers you once you have completed it.
                </p>
              </section>
            ) : null}

            {quest.partner_name ? (
              <section className="card card-pad">
                <span className="kicker">Organised by</span>
                <h3 style={{ fontSize: "1.15rem" }}>{quest.partner_name}</h3>
                <p className="muted small mt-1">
                  This Quest is designed and delivered with {quest.partner_name}, a VOLUNTEEN partner
                  organisation. All supervision and insurance are handled by them and by VOLUNTEEN.
                </p>
                <Link className="btn btn-ghost btn-sm mt-1" href={`/quests?partner=${quest.partner_slug}`}>
                  More Quests with this partner →
                </Link>
              </section>
            ) : null}
          </div>

          {/* ---------------- registration panel ---------------- */}
          <aside className="stack quest-aside" style={{ gap: "0.9rem" }}>
            <div className="card card-pad ticks">
              <div className="row-between mb-1">
                <span className="tiny muted-2 uppercase" style={{ letterSpacing: "0.08em" }}>
                  Availability
                </span>
                <span className={`spots ${full ? "full" : spotsLeft <= 3 ? "low" : ""}`}>
                  <b>{spotsLeft}</b>/{quest.capacity}
                </span>
              </div>
              <Progress value={percent(Number(quest.taken), Number(quest.capacity))} tone={full ? "pink" : ""} />
              <p className="tiny muted-2 mt-1">
                {Number(quest.taken)} registered
                {Number(quest.pending_count) > 0 ? ` · ${quest.pending_count} awaiting review` : ""}
              </p>

              <div className="divider" />

              {!user ? (
                <div className="stack-sm">
                  <p className="small">
                    Sign in to claim a spot. Registration is free and takes one click.
                  </p>
                  <Link className="btn btn-primary btn-block" href={`/login?next=/quests/${quest.slug}`}>
                    Sign in to join
                  </Link>
                  <Link className="btn btn-outline btn-block" href="/register">
                    Create an account
                  </Link>
                </div>
              ) : registration && lockedStatuses.includes(registration.status) ? (
                <div className="stack-sm">
                  <div className="row-between">
                    <span className="small">Your registration</span>
                    <StatusBadge status={registration.status} />
                  </div>
                  {registration.status === "completed" ? (
                    <p className="tiny muted">
                      Validated on {formatDate(registration.updated_at.slice(0, 10))} ·{" "}
                      {Number(registration.hours_awarded)} verified hours.
                    </p>
                  ) : registration.status === "pending" ? (
                    <p className="tiny muted">
                      The team reviews registrations before confirming. You will see the status in your
                      Quest Log.
                    </p>
                  ) : registration.status === "waitlisted" ? (
                    <p className="tiny muted">
                      The Quest is full. If someone withdraws, the team promotes from the waitlist.
                    </p>
                  ) : (
                    <p className="tiny muted">
                      You are confirmed. Check the briefing above, and bring what the Quest asks for.
                    </p>
                  )}
                  {canCancel ? (
                    <form action={cancelRegistrationAction}>
                      <input type="hidden" name="registration_id" value={registration.id} />
                      <input type="hidden" name="return_to" value={`/quests/${quest.slug}`} />
                      <SubmitButton
                        className="btn btn-danger btn-sm btn-block"
                        pendingLabel="Cancelling…"
                        confirm="Cancel your registration for this Quest?"
                      >
                        Withdraw
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              ) : past ? (
                <div className="alert alert-warn">
                  <span>🕒</span>
                  <span>This Quest has already taken place.</span>
                </div>
              ) : quest.status !== "published" ? (
                <div className="alert alert-warn">
                  <span>🔒</span>
                  <span>This Quest is not open for registration.</span>
                </div>
              ) : ageBlocked ? (
                <div className="alert alert-warn">
                  <span>🎂</span>
                  <span>
                    This Quest is for ages {quest.min_age}+. You can join Quests that match your age
                    group.
                  </span>
                </div>
              ) : (
                <form action={registerForQuestAction} className="stack-sm">
                  <input type="hidden" name="quest_id" value={quest.id} />
                  {needsGuardian ? (
                    <label className="checkbox">
                      <input type="checkbox" name="guardian_confirm" required />
                      <span>
                        My parent or guardian has authorised me to take part in VOLUNTEEN activities.
                      </span>
                    </label>
                  ) : null}
                  <SubmitButton className="btn btn-primary btn-block btn-lg" pendingLabel="Claiming…">
                    {full ? "Join the waitlist" : "Claim my spot"}
                  </SubmitButton>
                  <p className="tiny muted-2">
                    {quest.approval_required
                      ? "Registrations are reviewed by the organising team."
                      : "Confirmed instantly — you are on the team."}
                    {full ? " This Quest is full, so you will join the waitlist." : ""}
                  </p>
                </form>
              )}

              <div className="divider" />
              <div className="stack-sm tiny muted-2">
                <div className="row" style={{ gap: "0.4rem" }}>
                  <span aria-hidden="true">🎂</span> Ages {quest.min_age}+
                </div>
                <div className="row" style={{ gap: "0.4rem" }}>
                  <span aria-hidden="true">🛡</span> Supervised activity
                </div>
                <div className="row" style={{ gap: "0.4rem" }}>
                  <span aria-hidden="true">✅</span> Hours verified by the organiser
                </div>
              </div>
            </div>

            {user && isMinor && user.guardian_consent === 0 ? (
              <div className="alert alert-info">
                <span>👨‍👩‍👧</span>
                <span>
                  You are under 18, so a guardian must authorise participation.{" "}
                  <Link href="/dashboard/profile" style={{ color: "var(--teal)" }}>
                    Add guardian details →
                  </Link>
                </span>
              </div>
            ) : null}
          </aside>
        </div>

        {related.length ? (
          <section className="section-tight mt-3">
            <div className="row-between mb-2">
              <h2 style={{ fontSize: "1.5rem" }}>More {quest.category_name} Quests</h2>
              <Link className="btn btn-ghost btn-sm" href={`/quests?category=${quest.category_slug}`}>
                See all →
              </Link>
            </div>
            <div className="grid grid-3">
              {related.slice(0, 3).map((item) => (
                <QuestCard key={item.id} quest={item} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
