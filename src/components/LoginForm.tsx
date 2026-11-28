"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction } from "@/actions/auth";
import { EMPTY_STATE } from "@/lib/validation";
import { SubmitButton } from "./SubmitButton";

export function LoginForm({ next, showDemo }: { next: string; showDemo: boolean }) {
  const [state, formAction] = useActionState(signInAction, EMPTY_STATE);

  return (
    <>
      <form action={formAction} className="stack">
        <input type="hidden" name="next" value={next} />
        <div className="field">
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            className="input"
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.org"
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            className="input"
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
          />
        </div>

        {state.error ? (
          <div className="alert alert-error" role="alert">
            <span>⚠</span>
            <span>{state.error}</span>
          </div>
        ) : null}

        <SubmitButton className="btn btn-primary btn-block btn-lg" pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>

      <p className="tiny muted center mt-2">
        New here?{" "}
        <Link href="/register" style={{ color: "var(--teal)" }}>
          Create your account
        </Link>
      </p>

      {showDemo ? (
        <div className="demo-hint">
          <strong className="tiny" style={{ letterSpacing: "0.06em" }}>
            DEMO ACCOUNTS
          </strong>
          <div className="mt-1">
            Member — <code>lucia@example.org</code> / <code>Quest-2026</code>
          </div>
          <div>
            HQ admin — <code>hq@volunteen.org</code> / <code>HQ-Volunteen-2026</code>
          </div>
          <div className="mt-1 muted-2">
            Remove SHOW_DEMO_CREDENTIALS from the environment before going live.
          </div>
        </div>
      ) : null}
    </>
  );
}
