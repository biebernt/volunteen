import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand, LogoMark } from "@/components/Logo";
import { LoginForm } from "@/components/LoginForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextParam = typeof params.next === "string" ? params.next : "";
  const user = await getSessionUser();
  if (user) redirect(user.role === "admin" && nextParam.startsWith("/hq") ? nextParam : user.role === "admin" ? "/hq" : "/dashboard");

  return (
    <div>
      <header className="site-nav">
        <div className="container site-nav-inner">
          <Link href="/" aria-label="VOLUNTEEN home">
            <Brand />
          </Link>
          <Link className="btn btn-ghost btn-sm" href="/quests">
            Browse Quests
          </Link>
        </div>
      </header>

      <div className="auth-wrap">
        <aside className="auth-art">
          <Brand size={30} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <span className="eyebrow">Member access</span>
            <h2 style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)", margin: "1rem 0" }}>
              Welcome back,
              <br />
              volunteer.
            </h2>
            <p className="muted small" style={{ maxWidth: "40ch" }}>
              Your Quest Log, verified hours, badges and upcoming activities are waiting exactly where
              you left them.
            </p>
            <div className="grid mt-3" style={{ gap: "0.7rem", maxWidth: 420 }}>
              {[
                ["🗺", "Your registered Quests and briefing details"],
                ["⭐", "Levels and badges earned through validated work"],
                ["⏱", "A verified record of every hour you have given"],
              ].map(([icon, text]) => (
                <div key={text} className="row" style={{ gap: "0.6rem", flexWrap: "nowrap" }}>
                  <span className="pill" style={{ padding: "0.35rem 0.5rem" }}>
                    {icon}
                  </span>
                  <span className="tiny muted">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="row tiny muted-2" style={{ gap: "0.5rem", position: "relative", zIndex: 1 }}>
            <LogoMark size={16} /> Good plans. Real impact.
          </div>
        </aside>

        <main className="auth-form-side">
          <div className="auth-card">
            <span className="kicker">Sign in</span>
            <h2 style={{ fontSize: "2rem", marginBottom: "0.4rem" }}>Back to the board</h2>
            <p className="muted small mb-2">Use the email you signed up with.</p>
            <LoginForm next={nextParam} showDemo={process.env.SHOW_DEMO_CREDENTIALS === "true"} />
          </div>
        </main>
      </div>
    </div>
  );
}
