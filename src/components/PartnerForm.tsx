"use client";

import { useActionState } from "react";
import { savePartnerAction } from "@/actions/admin";
import { EMPTY_STATE } from "@/lib/validation";
import type { Partner } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

export function PartnerForm({ partner }: { partner?: Partner }) {
  const [state, formAction] = useActionState(savePartnerAction, EMPTY_STATE);

  return (
    <form action={formAction} className="stack-sm">
      <input type="hidden" name="id" value={partner?.id ?? 0} />
      {state.error ? (
        <div className="alert alert-error">
          <span>⚠</span>
          <span>{state.error}</span>
        </div>
      ) : null}
      {state.ok && state.message ? (
        <div className="alert alert-success">
          <span>✓</span>
          <span>{state.message}</span>
        </div>
      ) : null}

      <div className="form-grid">
        <div className="field">
          <label className="label">Organisation name</label>
          <input className="input" name="name" required defaultValue={partner?.name ?? ""} />
        </div>
        <div className="field">
          <label className="label">Location</label>
          <input className="input" name="location" defaultValue={partner?.location ?? ""} />
        </div>
        <div className="field span-2">
          <label className="label">Description</label>
          <textarea className="textarea" name="description" rows={2} required defaultValue={partner?.description ?? ""} />
        </div>
        <div className="field">
          <label className="label">Contact name</label>
          <input className="input" name="contact_name" defaultValue={partner?.contact_name ?? ""} />
        </div>
        <div className="field">
          <label className="label">Contact email</label>
          <input className="input" name="contact_email" type="email" defaultValue={partner?.contact_email ?? ""} />
        </div>
        <div className="field">
          <label className="label">Phone</label>
          <input className="input" name="contact_phone" defaultValue={partner?.contact_phone ?? ""} />
        </div>
        <div className="field">
          <label className="label">Website</label>
          <input className="input" name="website" placeholder="https://" defaultValue={partner?.website ?? ""} />
        </div>
        <div className="field">
          <label className="label">Partnership status</label>
          <select className="select" name="status" defaultValue={partner?.status ?? "active"}>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="paused">Paused</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Logo</label>
          <input className="input" name="logo" type="file" accept="image/png,image/jpeg,image/webp" />
          <span className="hint">Max 400 KB</span>
        </div>
      </div>

      {partner?.logo_url ? (
        <label className="checkbox">
          <input type="checkbox" name="remove_logo" />
          <span>Remove current logo</span>
        </label>
      ) : null}

      <div>
        <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Saving…">
          {partner ? "Save partner" : "Add partner"}
        </SubmitButton>
      </div>
    </form>
  );
}
