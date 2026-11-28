"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  updateBirthDateAction,
  updateGuardianAction,
  updateProfileAction,
} from "@/actions/member";
import { EMPTY_STATE, type ActionState } from "@/lib/validation";
import type { Category } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";
import { Avatar } from "./ui";

function StateNote({ state }: { state: ActionState }) {
  if (state.error)
    return (
      <div className="alert alert-error" role="alert">
        <span>⚠</span>
        <span>{state.error}</span>
      </div>
    );
  if (state.ok && state.message)
    return (
      <div className="alert alert-success" role="status">
        <span>✓</span>
        <span>{state.message}</span>
      </div>
    );
  return null;
}

export function ProfileForm({
  user,
  categories,
}: {
  user: {
    id: number;
    name: string;
    username: string;
    bio: string | null;
    location: string | null;
    interests: string | null;
    categories: string | null;
    avatar_url: string | null;
  };
  categories: Category[];
}) {
  const [state, formAction] = useActionState(updateProfileAction, EMPTY_STATE);
  let preferred: string[] = [];
  try {
    preferred = JSON.parse(user.categories || "[]");
  } catch {
    preferred = [];
  }

  return (
    <form action={formAction} className="stack" encType="multipart/form-data">
      <div className="row" style={{ gap: "1rem" }}>
        <Avatar name={user.name} src={user.avatar_url} id={user.id} size="lg" />
        <div className="flex-1">
          <label className="label" htmlFor="avatar">
            Profile picture
          </label>
          <input className="input" id="avatar" name="avatar" type="file" accept="image/png,image/jpeg,image/webp" />
          <p className="hint">Square images work best. Max 600 KB.</p>
          {user.avatar_url ? (
            <label className="checkbox mt-1">
              <input type="checkbox" name="remove_avatar" />
              <span>Remove current picture</span>
            </label>
          ) : null}
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label className="label" htmlFor="profile-name">
            Full name
          </label>
          <input className="input" id="profile-name" name="name" defaultValue={user.name} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="profile-username">
            Username
          </label>
          <input
            className="input"
            id="profile-username"
            name="username"
            defaultValue={user.username}
            pattern="[A-Za-z0-9._]{3,20}"
            required
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="profile-location">
            City / town
          </label>
          <input className="input" id="profile-location" name="location" defaultValue={user.location ?? ""} required />
        </div>
        <div className="field">
          <label className="label" htmlFor="profile-interests">
            Interests
          </label>
          <input className="input" id="profile-interests" name="interests" defaultValue={user.interests ?? ""} />
        </div>
        <div className="field span-2">
          <label className="label" htmlFor="profile-bio">
            Short bio <span className="muted-2">(visible to other members)</span>
          </label>
          <textarea className="textarea" id="profile-bio" name="bio" rows={3} maxLength={500} defaultValue={user.bio ?? ""} />
          <span className="hint">Never include your address, phone number or school name.</span>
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
                defaultChecked={preferred.includes(category.slug)}
                style={{ marginRight: "0.35rem", accentColor: "var(--teal)" }}
              />
              {category.icon} {category.name}
            </label>
          ))}
        </div>
      </fieldset>

      <StateNote state={state} />
      <div>
        <SubmitButton className="btn btn-primary">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export function GuardianForm({
  guardianName,
  guardianEmail,
  consent,
  isMinor,
}: {
  guardianName: string | null;
  guardianEmail: string | null;
  consent: number;
  isMinor: boolean;
}) {
  const [state, formAction] = useActionState(updateGuardianAction, EMPTY_STATE);

  return (
    <form action={formAction} className="stack-sm">
      <p className="tiny muted">
        {isMinor
          ? "Under 18? Your guardian must authorise your participation once. It covers every Quest afterwards."
          : "Optional for adults. Needed if you will accompany or supervise minors in a Quest."}
      </p>
      <div className="field">
        <label className="label" htmlFor="guardian-name">
          Guardian name
        </label>
        <input className="input" id="guardian-name" name="guardian_name" defaultValue={guardianName ?? ""} required />
      </div>
      <div className="field">
        <label className="label" htmlFor="guardian-email">
          Guardian email
        </label>
        <input
          className="input"
          id="guardian-email"
          name="guardian_email"
          type="email"
          defaultValue={guardianEmail ?? ""}
          required
        />
      </div>
      <label className="checkbox">
        <input type="checkbox" name="guardian_confirm" defaultChecked={consent === 1} />
        <span>My guardian has authorised my participation in VOLUNTEEN activities.</span>
      </label>
      <StateNote state={state} />
      <div>
        <SubmitButton className="btn btn-outline btn-sm">Save guardian authorisation</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, EMPTY_STATE);
  return (
    <form action={formAction} className="stack-sm">
      <div className="field">
        <label className="label" htmlFor="current_password">
          Current password
        </label>
        <input className="input" id="current_password" name="current_password" type="password" required autoComplete="current-password" />
      </div>
      <div className="field">
        <label className="label" htmlFor="new_password">
          New password
        </label>
        <input className="input" id="new_password" name="new_password" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      <div className="field">
        <label className="label" htmlFor="confirm_password">
          Confirm new password
        </label>
        <input className="input" id="confirm_password" name="confirm_password" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      <StateNote state={state} />
      <div>
        <SubmitButton className="btn btn-outline btn-sm" pendingLabel="Updating…">
          Change password
        </SubmitButton>
      </div>
    </form>
  );
}

export function BirthDateForm({ birthDate }: { birthDate: string | null }) {
  const [state, formAction] = useActionState(updateBirthDateAction, EMPTY_STATE);
  return (
    <form action={formAction} className="stack-sm">
      <div className="field">
        <label className="label" htmlFor="birth_date">
          Date of birth
        </label>
        <input className="input" id="birth_date" name="birth_date" type="date" defaultValue={birthDate ?? ""} required />
        <span className="hint">Used to check Quest minimum ages. Only HQ can change it for minors.</span>
      </div>
      <StateNote state={state} />
      <div>
        <SubmitButton className="btn btn-outline btn-sm">Update</SubmitButton>
      </div>
    </form>
  );
}
