"use client";

import { useState } from "react";
import Link from "next/link";

export function MobileNav({
  links,
  signedIn,
}: {
  links: { href: string; label: string }[];
  signedIn: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mobile-toggle" style={{ position: "relative" }}>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        aria-expanded={open}
        aria-label="Menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "✕" : "☰"}
      </button>
      {open ? (
        <div
          className="card"
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 0.5rem)",
            minWidth: 210,
            padding: "0.6rem",
            zIndex: 60,
          }}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              style={{ display: "block", padding: "0.55rem 0.6rem", fontSize: "0.9rem" }}
            >
              {link.label}
            </Link>
          ))}
          <div className="divider" style={{ margin: "0.4rem 0" }} />
          {signedIn ? (
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              style={{ display: "block", padding: "0.55rem 0.6rem", fontSize: "0.9rem" }}
            >
              My dashboard →
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                style={{ display: "block", padding: "0.55rem 0.6rem", fontSize: "0.9rem" }}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                style={{ display: "block", padding: "0.55rem 0.6rem", fontSize: "0.9rem", color: "var(--teal)" }}
              >
                Join the community
              </Link>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
