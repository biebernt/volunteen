import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "./SiteChrome";

export function LegalShell({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="container section-tight" style={{ maxWidth: 860, paddingBottom: "4rem" }}>
        <span className="kicker">Policy</span>
        <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: "0.7rem" }}>{title}</h1>
        <div className="row mb-3" style={{ gap: "0.5rem" }}>
          <span className="badge badge-teal">Last updated {updated}</span>
          <span className="badge">Applies to members and HQ staff</span>
        </div>
        <div className="alert alert-info mb-3">
          <span>ℹ</span>
          <span>{intro}</span>
        </div>
        <div className="prose">{children}</div>
        <div className="card card-pad mt-4">
          <div className="row-between">
            <div>
              <strong className="small">Questions about this policy?</strong>
              <p className="tiny muted mt-1">
                Write to{" "}
                <a href={`mailto:${process.env.ORG_EMAIL || "hola@volunteen.org"}`}>
                  {process.env.ORG_EMAIL || "hola@volunteen.org"}
                </a>{" "}
                and a member of the team will reply.
              </p>
            </div>
            <Link className="btn btn-outline btn-sm" href="/participation-policy">
              Safeguarding policy
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
