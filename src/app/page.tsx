import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { QuestCard } from "@/components/QuestCard";
import { Badge, Bars, MeterList, SectionHead } from "@/components/ui";
import { getAchievements, getAnalytics, getCategories, getOverview, getQuests } from "@/lib/data";
import { LEVELS } from "@/lib/gamification";
import { formatDate, formatTimeRange } from "@/lib/time";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    n: "01",
    title: "Discover a Quest",
    text: "Filter by cause, city, date and difficulty. Every Quest is a real activity with a real partner organisation behind it.",
  },
  {
    n: "02",
    title: "Read the briefing",
    text: "Objectives, schedule, what to bring, what to expect and the safety information — before you commit to anything.",
  },
  {
    n: "03",
    title: "Join the team",
    text: "Request your spot. Under 18? Your guardian authorises it once, and it covers every Quest afterwards.",
  },
  {
    n: "04",
    title: "Show up and do the thing",
    text: "You will never be dropped in unsupervised. An organiser briefs you, works with you and checks you are alright.",
  },
  {
    n: "05",
    title: "Get validated, level up",
    text: "Attendance is confirmed, hours are verified and your Quest Log grows. Badges unlock from contribution, not from hours alone.",
  },
];

const VALUES = [
  {
    icon: "🎯",
    title: "Real missions, not busywork",
    text: "Every Quest has objectives and a measurable outcome. If it doesn't need you, it isn't on the platform.",
  },
  {
    icon: "🛡",
    title: "Safety is designed in",
    text: "Adult supervision, guardian authorisation for minors, no direct messaging with strangers, published safety briefings.",
  },
  {
    icon: "🌱",
    title: "Progress without pressure",
    text: "Levels reward consistency, collaboration and responsibility. Nobody is ranked by how many hours they can burn.",
  },
  {
    icon: "🤝",
    title: "Built with partners",
    text: "Environmental foundations, shelters, schools and health centres design the Quests with us — not for us.",
  },
];

export default function LandingPage() {
  const overview = getOverview();
  const featured = getQuests({ limit: 3 });
  const categories = getCategories();
  const achievements = getAchievements().slice(0, 6);
  const analytics = getAnalytics();
  const nextQuest = featured[0];

  return (
    <>
      <SiteHeader />

      <main>
        {/* ---------------- hero ---------------- */}
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow">
                <span className="teal">◆</span> Youth-led · Valencia · Est. 2024
              </span>
              <h1 className="hero-title">
                <span className="l1">Your free time</span>
                <span className="l2">deserves a side quest</span>
              </h1>
              <p className="hero-lede">
                VOLUNTEEN turns volunteering into something you actually want to do on a Saturday.
                Pick a Quest, join a team, do something that matters — and build a record of impact
                that is verified, not self-reported.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary btn-lg" href="/quests">
                  Explore Quests →
                </Link>
                <Link className="btn btn-outline btn-lg" href="/register">
                  Join the community
                </Link>
              </div>
              <div className="hero-stats">
                <div className="hero-stat">
                  <b>{overview.members}</b>
                  <span>Members</span>
                </div>
                <div className="hero-stat">
                  <b>{overview.verifiedHours}</b>
                  <span>Verified hours</span>
                </div>
                <div className="hero-stat">
                  <b>{overview.publishedQuests}</b>
                  <span>Live Quests</span>
                </div>
                <div className="hero-stat">
                  <b>{overview.partners}</b>
                  <span>Partners</span>
                </div>
              </div>
            </div>

            <div className="hero-art ticks">
              <div className="hud">
                <span>quest_feed.exe</span>
                <span className="hud-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span>LVL {String(overview.completedQuests).padStart(2, "0")}</span>
              </div>

              {nextQuest ? (
                <Link href={`/quests/${nextQuest.slug}`} className="quest-preview">
                  <div
                    className="quest-preview-cover"
                    style={
                      nextQuest.cover_url
                        ? { backgroundImage: `url(${nextQuest.cover_url})`, backgroundSize: "cover" }
                        : undefined
                    }
                  />
                  <div className="quest-preview-body">
                    <div className="row" style={{ gap: "0.4rem" }}>
                      <Badge tone="badge-solid">{nextQuest.category_name}</Badge>
                      <Badge tone="badge-yellow">{nextQuest.difficulty}</Badge>
                    </div>
                    <div className="quest-title" style={{ fontSize: "1.05rem" }}>
                      {nextQuest.title}
                    </div>
                    <div className="mini-row">
                      <span>
                        {formatDate(nextQuest.starts_at)} ·{" "}
                        {formatTimeRange(nextQuest.starts_at, nextQuest.ends_at)}
                      </span>
                      <span className="teal mono">{Number(nextQuest.hours)}h</span>
                    </div>
                    <div className="mini-row">
                      <span>{nextQuest.location}</span>
                      <span className="muted-2">
                        {Math.max(0, Number(nextQuest.capacity) - Number(nextQuest.taken))} spots
                      </span>
                    </div>
                  </div>
                </Link>
              ) : null}

              <div className="xp-chip">
                <span className="ring">★</span>
                <div>
                  <div className="tiny" style={{ fontWeight: 600 }}>
                    Impact verified by the team
                  </div>
                  <div className="tiny muted-2">
                    {overview.completedQuests} Quests validated · {overview.uniqueVolunteers} young
                    volunteers
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- about ---------------- */}
        <section className="section" id="about">
          <div className="container">
            <SectionHead
              kicker="About VOLUNTEEN"
              title="More than volunteering"
              aside={
                <Link className="btn btn-outline" href="/register">
                  Be part of it
                </Link>
              }
            >
              VOLUNTEEN is a youth-led organisation that makes volunteering accessible, attractive
              and genuinely meaningful. We do not sell hours. We build experiences that young people
              want to repeat — and that communities actually need.
            </SectionHead>

            <div className="grid grid-2" style={{ alignItems: "start" }}>
              <div className="card card-pad">
                <span className="kicker">Mission</span>
                <h3 style={{ marginBottom: "0.7rem" }}>Make impact the easy choice</h3>
                <p className="muted small">
                  Help young people discover opportunities, participate in meaningful community
                  activities, develop skills, meet people and create a positive impact — without the
                  barriers that usually stop them: unclear information, confusing sign-ups, and the
                  feeling that they do not belong yet.
                </p>
                <div className="divider" />
                <span className="kicker">Vision</span>
                <h3 style={{ marginBottom: "0.7rem" }}>A generation that shows up</h3>
                <p className="muted small">
                  A region where every young person has at least one cause they are part of, and
                  where organisations working on those causes can count on them.
                </p>
              </div>

              <div className="grid" style={{ gap: "0.8rem" }}>
                {VALUES.map((value) => (
                  <div className="card card-pad" key={value.title} style={{ padding: "1rem 1.1rem" }}>
                    <div className="row" style={{ gap: "0.7rem", alignItems: "flex-start" }}>
                      <span style={{ fontSize: "1.3rem" }} aria-hidden="true">
                        {value.icon}
                      </span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>{value.title}</div>
                        <p className="muted tiny" style={{ marginTop: "0.2rem" }}>
                          {value.text}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="row mt-3" style={{ gap: "0.5rem" }}>
              {categories.map((category) => (
                <Link key={category.slug} href={`/quests?category=${category.slug}`} className="pill">
                  <span aria-hidden="true">{category.icon}</span> {category.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- how it works ---------------- */}
        <section className="section" id="how" style={{ background: "rgba(255,255,255,0.012)", borderBlock: "1px solid var(--line-soft)" }}>
          <div className="container">
            <SectionHead kicker="How it works" title="Five steps. One Quest at a time.">
              No forms in triplicate, no 40-minute onboarding. A Quest is a mission: you get a
              briefing, a team, a time, and a validated result at the end.
            </SectionHead>

            <div className="grid grid-3">
              {STEPS.map((step) => (
                <div className="card card-pad" key={step.n}>
                  <div
                    className="pixel"
                    style={{ fontSize: "0.55rem", color: "var(--teal)", marginBottom: "0.7rem" }}
                  >
                    {step.n}
                  </div>
                  <h3 style={{ fontSize: "1.12rem", marginBottom: "0.45rem" }}>{step.title}</h3>
                  <p className="muted tiny">{step.text}</p>
                </div>
              ))}
              <div
                className="card card-pad"
                style={{
                  display: "grid",
                  placeItems: "center",
                  textAlign: "center",
                  background:
                    "radial-gradient(circle at 50% 0%, rgba(255,46,126,0.18), rgba(9,12,20,0.95))",
                }}
              >
                <div>
                  <div style={{ fontSize: "1.8rem" }}>★</div>
                  <h3 style={{ fontSize: "1.05rem", margin: "0.6rem 0" }}>Ready for your first Quest?</h3>
                  <Link className="btn btn-pink btn-sm" href="/register">
                    Create your account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- featured quests ---------------- */}
        <section className="section">
          <div className="container">
            <SectionHead
              kicker="Featured Quests"
              title="Next up on the board"
              aside={<Link className="btn btn-outline" href="/quests">See all Quests</Link>}
            >
              Every card is a live activity with an open registration window, a partner organisation
              and a supervision plan.
            </SectionHead>

            <div className="grid grid-3">
              {featured.map((quest) => (
                <QuestCard key={quest.id} quest={quest} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- community ---------------- */}
        <section
          className="section"
          id="community"
          style={{ background: "rgba(255,255,255,0.012)", borderBlock: "1px solid var(--line-soft)" }}
        >
          <div className="container">
            <SectionHead kicker="Community" title="Levels, badges and reputation">
              Progression here means trust. Levels unlock with validated participation, and the two
              highest tiers are awarded by the team for organising and leading — you cannot grind
              your way there.
            </SectionHead>

            <div className="grid grid-2" style={{ alignItems: "start" }}>
              <div className="stack-sm">
                {LEVELS.map((level, index) => (
                  <div className="card card-pad" key={level.key} style={{ padding: "0.9rem 1rem" }}>
                    <div className="row" style={{ gap: "0.85rem", flexWrap: "nowrap" }}>
                      <div
                        className="level-badge"
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: 13,
                          fontSize: "1.2rem",
                          opacity: index === 0 ? 0.6 : 1,
                        }}
                      >
                        {level.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div className="row" style={{ justifyContent: "space-between" }}>
                          <strong style={{ fontSize: "0.95rem" }}>{level.name}</strong>
                          <span className="tiny muted-2">
                            {level.award ? "Awarded by the team" : `${level.requirement} Quests`}
                          </span>
                        </div>
                        <p className="muted tiny">{level.blurb}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="card card-pad">
                <div className="row-between mb-2">
                  <h3 style={{ fontSize: "1.1rem" }}>Achievement gallery</h3>
                  <Badge tone="badge-yellow">{achievements.length}+ badges</Badge>
                </div>
                <div className="grid" style={{ gap: "0.55rem" }}>
                  {achievements.map((achievement) => (
                    <div className="achv" key={achievement.slug}>
                      <span className="achv-icon" aria-hidden="true">
                        {achievement.icon}
                      </span>
                      <div>
                        <div className="achv-name">{achievement.name}</div>
                        <div className="achv-desc">{achievement.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="tiny muted-2 mt-2">
                  Badges are earned from validated Quests only. Nothing is self-reported.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- impact ---------------- */}
        <section className="section" id="impact">
          <div className="container">
            <SectionHead
              kicker="Impact · live platform data"
              title="The numbers, not the marketing"
            >
              These figures come straight from validated participation records in the platform
              database. If a number is small, it is because we have not earned more yet.
            </SectionHead>

            <div className="grid grid-4 mb-3">
              <div className="stat">
                <div className="stat-label">Verified hours</div>
                <div className="stat-value">{overview.verifiedHours}</div>
                <div className="stat-foot">Confirmed by organisers</div>
              </div>
              <div className="stat">
                <div className="stat-label">Quests completed</div>
                <div className="stat-value">{overview.completedQuests}</div>
                <div className="stat-foot">Unique activities delivered</div>
              </div>
              <div className="stat">
                <div className="stat-label">Young volunteers</div>
                <div className="stat-value">{overview.uniqueVolunteers}</div>
                <div className="stat-foot">{overview.activeMembers} active right now</div>
              </div>
              <div className="stat">
                <div className="stat-label">Return rate</div>
                <div className="stat-value">{overview.retentionRate}%</div>
                <div className="stat-foot">{overview.returningVolunteers} came back for another Quest</div>
              </div>
            </div>

            <div className="grid grid-2">
              <div className="card card-pad">
                <h3 style={{ fontSize: "1.05rem", marginBottom: "0.9rem" }}>Participation by cause</h3>
                {analytics.categories.length ? (
                  <MeterList
                    data={analytics.categories.map((category) => ({
                      label: `${category.icon} ${category.name}`,
                      value: category.count,
                    }))}
                  />
                ) : (
                  <p className="muted small">No validated participations yet.</p>
                )}
              </div>
              <div className="card card-pad">
                <h3 style={{ fontSize: "1.05rem", marginBottom: "0.9rem" }}>Monthly validated Quests</h3>
                <Bars data={analytics.monthly.map((month) => ({ label: month.label, value: month.completions }))} />
                <p className="tiny muted-2 mt-2">
                  Measured from activity dates, last 6 months.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- cta ---------------- */}
        <section className="section-tight">
          <div className="container">
            <div
              className="card card-pad ticks"
              style={{
                padding: "clamp(1.6rem, 4vw, 2.8rem)",
                background:
                  "radial-gradient(700px 300px at 10% 0%, rgba(15,224,180,0.16), transparent 60%), radial-gradient(600px 300px at 95% 100%, rgba(255,46,126,0.18), transparent 60%), linear-gradient(180deg, rgba(16,22,37,0.95), rgba(9,12,20,0.98))",
              }}
            >
              <div className="row-between">
                <div>
                  <span className="kicker">Good plans. Real impact.</span>
                  <h2 style={{ maxWidth: "22ch" }}>Your next Quest is already on the board.</h2>
                  <p className="muted small mt-1" style={{ maxWidth: "52ch" }}>
                    Create an account in under a minute. Browse Quests first if you prefer — no
                    account needed to read the briefings.
                  </p>
                </div>
                <div className="row">
                  <Link className="btn btn-primary btn-lg" href="/register">
                    Join the community
                  </Link>
                  <Link className="btn btn-outline btn-lg" href="/quests">
                    Browse Quests
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
