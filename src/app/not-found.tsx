import Link from "next/link";
import { Brand } from "@/components/Logo";

export default function NotFound() {
  return (
    <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div className="card card-pad ticks" style={{ maxWidth: 520, textAlign: "center" }}>
        <div className="pixel" style={{ color: "var(--pink)", fontSize: "0.6rem" }}>
          ERROR 404
        </div>
        <h1 style={{ fontSize: "2.4rem", margin: "0.8rem 0" }}>Quest not found</h1>
        <p className="muted small mb-3">
          This page either moved, was archived, or never existed. The board is still open, though.
        </p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link className="btn btn-primary" href="/quests">
            Back to the Quest board
          </Link>
          <Link className="btn btn-outline" href="/">
            Home
          </Link>
        </div>
        <div className="mt-3" style={{ display: "flex", justifyContent: "center" }}>
          <Brand size={26} />
        </div>
      </div>
    </div>
  );
}
