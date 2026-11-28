"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: "2rem" }}>
      <div className="card card-pad ticks" style={{ maxWidth: 560 }}>
        <div className="pixel" style={{ color: "var(--yellow)", fontSize: "0.6rem" }}>
          SYSTEM ERROR
        </div>
        <h1 style={{ fontSize: "2.2rem", margin: "0.8rem 0" }}>Something broke</h1>
        <p className="muted small mb-2">
          A server error interrupted that action. Nothing was half-saved — records are written in
          transactions.
        </p>
        {error.digest ? <p className="tiny muted-2 mono">digest: {error.digest}</p> : null}
        <div className="row mt-2">
          <button className="btn btn-primary" type="button" onClick={reset}>
            Try again
          </button>
          <Link className="btn btn-outline" href="/">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
