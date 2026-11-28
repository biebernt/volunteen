import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/Logo";
import { RegisterForm } from "@/components/RegisterForm";
import { getCategories } from "@/lib/data";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Join the community" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect(user.role === "admin" ? "/hq" : "/dashboard");
  const categories = getCategories();

  return (
    <div>
      <header className="site-nav">
        <div className="container site-nav-inner">
          <Link href="/" aria-label="VOLUNTEEN home">
            <Brand />
          </Link>
          <div className="row">
            <Link className="btn btn-ghost btn-sm desktop-only" href="/quests">
              Browse Quests
            </Link>
            <Link className="btn btn-outline btn-sm" href="/login">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <div className="auth-wrap">
        <aside className="auth-art" style={{ padding: "2.5rem" }}>
          <Brand size={30} />
          <div style={{ position: "relative", zIndex: 1 }}>
            <span className="eyebrow">Join the community</span>
            <h2 style={{ fontSize: "clamp(2.1rem, 3.6vw, 3.1rem)", margin: "1rem 0" }}>
              Your free time
              <br />
              deserves a side quest.
            </h2>
            <p className="muted small" style={{ maxWidth: "40ch" }}>
              Create an account to register for Quests, build a verified record of impact and unlock
              badges the honest way — by showing up.
            </p>
            <div className="grid mt-3" style={{ gap: "0.55rem", maxWidth: 430 }}>
              {[
                ["🛡", "Under 18? One guardian authorisation covers every Quest."],
                ["🔒", "Your email, birth date and guardian details are never public."],
                ["✅", "Hours only count once an organiser validates them."],
                ["🎮", "Levels reward consistency and responsibility, not volume."],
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
          <p className="tiny muted-2" style={{ position: "relative", zIndex: 1 }}>
            Free, always. VOLUNTEEN is a youth-led non-profit organisation.
          </p>
        </aside>

        <main className="auth-form-side">
          <div className="auth-card" style={{ width: "min(560px, 100%)" }}>
            <span className="kicker">Create account</span>
            <h2 style={{ fontSize: "2rem", marginBottom: "0.4rem" }}>Get on the board</h2>
            <p className="muted small mb-2">
              Takes about a minute. You can complete your profile later.
            </p>
            <RegisterForm categories={categories} />
          </div>
        </main>
      </div>
    </div>
  );
}
