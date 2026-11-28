import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { Brand, LogoMark } from "./Logo";
import { MobileNav } from "./MobileNav";

const NAV_LINKS = [
  { href: "/quests", label: "Quests" },
  { href: "/#about", label: "About" },
  { href: "/#how", label: "How it works" },
  { href: "/#impact", label: "Impact" },
  { href: "/#community", label: "Community" },
];

export async function SiteHeader() {
  const user = await getSessionUser();

  return (
    <header className="site-nav">
      <div className="container site-nav-inner">
        <Link href="/" aria-label="VOLUNTEEN home">
          <Brand />
        </Link>

        <nav className="nav-links" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <Link className="btn btn-ghost btn-sm desktop-only" href="/dashboard">
                My area
              </Link>
              {user.role === "admin" ? (
                <Link className="btn btn-outline btn-sm" href="/hq">
                  HQ
                </Link>
              ) : null}
              <Link className="btn btn-primary btn-sm" href="/dashboard">
                Continue →
              </Link>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm desktop-only" href="/login">
                Sign in
              </Link>
              <Link className="btn btn-primary btn-sm" href="/register">
                Join the community
              </Link>
            </>
          )}
          <MobileNav links={NAV_LINKS} signedIn={Boolean(user)} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const email = process.env.ORG_EMAIL || "hola@volunteen.org";
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Brand />
            <p className="muted small mt-2" style={{ maxWidth: "34ch" }}>
              A youth-led volunteering community. Good plans, real impact — and a side quest for
              every free afternoon.
            </p>
            <div className="row mt-2" style={{ gap: "0.4rem" }}>
              <span className="badge badge-teal badge-dot">Youth-led</span>
              <span className="badge badge-violet">14–30</span>
            </div>
          </div>

          <div>
            <h5>Explore</h5>
            <div className="footer-links">
              <Link href="/quests">All Quests</Link>
              <Link href="/register">Join the community</Link>
              <Link href="/login">Member sign in</Link>
              <Link href="/hq">VOLUNTEEN HQ</Link>
            </div>
          </div>

          <div>
            <h5>Organisation</h5>
            <div className="footer-links">
              <Link href="/#about">Mission & values</Link>
              <Link href="/#impact">Impact</Link>
              <Link href="/#community">Levels & badges</Link>
              <a href={`mailto:${email}`}>{email}</a>
            </div>
          </div>

          <div>
            <h5>Policies</h5>
            <div className="footer-links">
              <Link href="/terms">Terms of use</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/participation-policy">Participation & safeguarding</Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="row" style={{ gap: "0.5rem" }}>
            <LogoMark size={18} />
            <span>© {new Date().getFullYear()} VOLUNTEEN. Built by and for young people.</span>
          </div>
          <span>Quests are delivered with our partner organisations.</span>
        </div>
      </div>
    </footer>
  );
}
