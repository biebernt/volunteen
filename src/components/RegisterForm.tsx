"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUpAction } from "@/actions/auth";
import { EMPTY_STATE } from "@/lib/validation";
import type { Category } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

function ageFrom(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const birth = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const month = now.getUTCMonth();
  if (month < birth.getUTCMonth() || (month === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate())) {
    age--;
  }
  return age;
}

export function RegisterForm({ categories }: { categories: Category[] }) {
  const [state, formAction] = useActionState(signUpAction, EMPTY_STATE);
  const [birthDate, setBirthDate] = useState("");
  const age = ageFrom(birthDate);
  const isMinor = age !== null && age < 18;

  return (
    <form action={formAction} className="stack">
      <div className="form-grid">
        <div className="field">
          <label className="label" htmlFor="name">
            Full name
          </label>
          <input className="input" id="name" name="name" required placeholder="Ada Lovelace" />
        </div>
        <div className="field">
          <label className="label" htmlFor="username">
            Username
          </label>
          <input
            className="input"
            id="username"
            name="username"
            required
            placeholder="ada"
            pattern="[A-Za-z0-9._]{3,20}"
          />
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="email">
            Email
          </label>
          <input className="input" id="email" name="email" type="email" required placeholder="you@example.org" />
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
            minLength={8}
            required
            autoComplete="new-password"
            placeholder="8+ chars, 1 number"
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="confirm">
            Confirm password
          </label>
          <input
            className="input"
            id="confirm"
            name="confirm"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="birth_date">
            Date of birth
          </label>
          <input
            className="input"
            id="birth_date"
            name="birth_date"
            type="date"
            required
            value={birthDate}
            onChange={(event) => setBirthDate(event.target.value)}
          />
          <span className="hint">Sets which Quests you are eligible for. Only HQ can change it later.</span>
        </div>
        <div className="field">
          <label className="label" htmlFor="location">
            City / town
          </label>
          <input className="input" id="location" name="location" required placeholder="Valencia" />
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="interests">
            Interests <span className="muted-2">(optional)</span>
          </label>
          <input className="input" id="interests" name="interests" placeholder="Rivers, animals, radio, football…" />
        </div>

        <div className="field span-2">
          <label className="label" htmlFor="bio">
            Short bio <span className="muted-2">(optional, visible to other members)</span>
          </label>
          <textarea className="textarea" id="bio" name="bio" rows={2} maxLength={400} placeholder="One or two lines about what you're into." />
        </div>
      </div>

      <fieldset style={{ border: "1px dashed var(--line)", borderRadius: 12, padding: "0.8rem" }}>
        <legend className="label" style={{ padding: "0 0.4rem" }}>
          Preferred causes
        </legend>
        <div className="chips">
          {categories.map((category) => (
            <label key={category.slug} className="chip" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                name="categories"
                value={category.slug}
                style={{ marginRight: "0.35rem", accentColor: "var(--teal)" }}
              />
              {category.icon} {category.name}
            </label>
          ))}
        </div>
        <p className="hint mt-1">Used to recommend Quests. You can change this any time.</p>
      </fieldset>

      {isMinor ? (
        <fieldset
          style={{
            border: "1px solid rgba(255,198,41,0.4)",
            borderRadius: 12,
            padding: "0.85rem",
            background: "rgba(255,198,41,0.06)",
          }}
        >
          <legend className="label" style={{ padding: "0 0.4rem", color: "var(--yellow)" }}>
            Guardian authorisation · required under 18
          </legend>
          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="guardian_name">
                Guardian name
              </label>
              <input className="input" id="guardian_name" name="guardian_name" required={isMinor} />
            </div>
            <div className="field">
              <label className="label" htmlFor="guardian_email">
                Guardian email
              </label>
              <input
                className="input"
                id="guardian_email"
                name="guardian_email"
                type="email"
                required={isMinor}
              />
            </div>
          </div>
          <label className="checkbox mt-2">
            <input type="checkbox" name="guardian_confirm" required={isMinor} />
            <span>
              My parent or guardian knows I am joining VOLUNTEEN and authorises my participation in
              supervised volunteering activities.
            </span>
          </label>
        </fieldset>
      ) : null}

      <label className="checkbox">
        <input type="checkbox" name="terms" required />
        <span>
          I accept the{" "}
          <Link href="/terms" style={{ color: "var(--teal)" }} target="_blank">
            terms of use
          </Link>
          , the{" "}
          <Link href="/privacy" style={{ color: "var(--teal)" }} target="_blank">
            privacy policy
          </Link>{" "}
          and the{" "}
          <Link href="/participation-policy" style={{ color: "var(--teal)" }} target="_blank">
            participation & safeguarding policy
          </Link>
          .
        </span>
      </label>

      {state.error ? (
        <div className="alert alert-error" role="alert">
          <span>⚠</span>
          <span>{state.error}</span>
        </div>
      ) : null}

      <SubmitButton className="btn btn-primary btn-block btn-lg" pendingLabel="Creating account…">
        Create my account
      </SubmitButton>
    </form>
  );
}
