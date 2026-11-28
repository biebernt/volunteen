"use client";

import { useActionState } from "react";
import { saveAchievementAction } from "@/actions/admin";
import { EMPTY_STATE } from "@/lib/validation";
import type { Achievement, Category } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

export function AchievementForm({
  achievement,
  categories,
}: {
  achievement?: Achievement;
  categories: Category[];
}) {
  const [state, formAction] = useActionState(saveAchievementAction, EMPTY_STATE);

  return (
    <form action={formAction} className="stack-sm">
      <input type="hidden" name="id" value={achievement?.id ?? 0} />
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
          <label className="label">Badge name</label>
          <input className="input" name="name" required defaultValue={achievement?.name ?? ""} />
        </div>
        <div className="field">
          <label className="label">Icon (emoji)</label>
          <input className="input" name="icon" maxLength={4} defaultValue={achievement?.icon ?? "⭐"} />
        </div>
        <div className="field span-2">
          <label className="label">How it is earned</label>
          <input className="input" name="description" required defaultValue={achievement?.description ?? ""} />
        </div>
        <div className="field">
          <label className="label">Tier</label>
          <select className="select" name="tier" defaultValue={achievement?.tier ?? "bronze"}>
            <option value="bronze">Bronze</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="legend">Legend</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Criteria</label>
          <select className="select" name="criteria_type" defaultValue={achievement?.criteria_type ?? "quests"}>
            <option value="quests">Completed Quests</option>
            <option value="hours">Verified hours</option>
            <option value="categories">Distinct categories</option>
            <option value="partners">Distinct partners</option>
            <option value="category">Quests in one category</option>
            <option value="manual">Manual award only</option>
          </select>
        </div>
        <div className="field">
          <label className="label">Threshold</label>
          <input
            className="input"
            name="criteria_value"
            type="number"
            min="0"
            max="500"
            defaultValue={achievement?.criteria_value ?? 1}
          />
        </div>
        <div className="field">
          <label className="label">Category (if used)</label>
          <select className="select" name="criteria_extra" defaultValue={achievement?.criteria_extra ?? ""}>
            <option value="">None</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <SubmitButton className="btn btn-primary btn-sm" pendingLabel="Saving…">
          {achievement ? "Save badge" : "Create badge"}
        </SubmitButton>
      </div>
    </form>
  );
}
