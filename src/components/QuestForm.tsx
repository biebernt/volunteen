"use client";

import { useActionState } from "react";
import { saveQuestAction } from "@/actions/admin";
import { EMPTY_STATE } from "@/lib/validation";
import type { Category, Partner, Quest } from "@/lib/types";
import { SubmitButton } from "./SubmitButton";

function listValue(raw: string | undefined | null): string {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed.join("\n") : "";
  } catch {
    return "";
  }
}

const ACCENTS = ["teal", "pink", "yellow", "violet", "blue"];

export function QuestForm({
  quest,
  categories,
  partners,
}: {
  quest?: Quest;
  categories: Category[];
  partners: Partner[];
}) {
  const [state, formAction] = useActionState(saveQuestAction, EMPTY_STATE);

  return (
    <form action={formAction} className="stack">
      <input type="hidden" name="id" value={quest?.id ?? 0} />

      {state.error ? (
        <div className="alert alert-error" role="alert">
          <span>⚠</span>
          <span>{state.error}</span>
        </div>
      ) : null}

      <section className="card card-pad">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>The briefing</h2>
        <div className="form-grid">
          <div className="field span-2">
            <label className="label" htmlFor="title">
              Quest title
            </label>
            <input className="input" id="title" name="title" required defaultValue={quest?.title ?? ""} placeholder="Operation River Clean" />
          </div>
          <div className="field span-2">
            <label className="label" htmlFor="summary">
              Short summary <span className="muted-2">(shown on the card)</span>
            </label>
            <input className="input" id="summary" name="summary" required defaultValue={quest?.summary ?? ""} />
          </div>
          <div className="field span-2">
            <label className="label" htmlFor="description">
              Mission briefing <span className="muted-2">(blank line = new paragraph)</span>
            </label>
            <textarea className="textarea" id="description" name="description" rows={7} required defaultValue={quest?.description ?? ""} />
          </div>
          <div className="field">
            <label className="label" htmlFor="objectives">
              Objectives <span className="muted-2">(one per line)</span>
            </label>
            <textarea className="textarea" id="objectives" name="objectives" rows={4} defaultValue={listValue(quest?.objectives)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="activities">
              What volunteers will do <span className="muted-2">(one per line)</span>
            </label>
            <textarea className="textarea" id="activities" name="activities" rows={4} defaultValue={listValue(quest?.activities)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="requirements">
              Requirements <span className="muted-2">(one per line)</span>
            </label>
            <textarea className="textarea" id="requirements" name="requirements" rows={4} defaultValue={listValue(quest?.requirements)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="bring">
              What to bring <span className="muted-2">(one per line)</span>
            </label>
            <textarea className="textarea" id="bring" name="bring" rows={4} defaultValue={listValue(quest?.bring)} />
          </div>
          <div className="field span-2">
            <label className="label" htmlFor="safety">
              Safety information
            </label>
            <textarea className="textarea" id="safety" name="safety" rows={3} defaultValue={quest?.safety ?? ""} />
          </div>
        </div>
      </section>

      <section className="card card-pad">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Logistics</h2>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="category_id">
              Category
            </label>
            <select className="select" id="category_id" name="category_id" required defaultValue={quest?.category_id ?? ""}>
              <option value="" disabled>
                Choose…
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="partner_id">
              Partner organisation
            </label>
            <select className="select" id="partner_id" name="partner_id" defaultValue={quest?.partner_id ?? ""}>
              <option value="">No partner (VOLUNTEEN-led)</option>
              {partners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="location">
              Location name
            </label>
            <input className="input" id="location" name="location" required defaultValue={quest?.location ?? ""} placeholder="Parque de Cabecera" />
          </div>
          <div className="field">
            <label className="label" htmlFor="address">
              Address / meeting point
            </label>
            <input className="input" id="address" name="address" defaultValue={quest?.address ?? ""} />
          </div>
          <div className="field">
            <label className="label" htmlFor="starts_at">
              Starts at
            </label>
            <input
              className="input"
              id="starts_at"
              name="starts_at"
              type="datetime-local"
              required
              defaultValue={quest?.starts_at ?? ""}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="hours">
              Verified hours
            </label>
            <input
              className="input"
              id="hours"
              name="hours"
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              required
              defaultValue={quest?.hours ?? 3}
            />
          </div>
          <div className="field">
            <label className="label" htmlFor="capacity">
              Participant limit
            </label>
            <input className="input" id="capacity" name="capacity" type="number" min="1" max="500" required defaultValue={quest?.capacity ?? 12} />
          </div>
          <div className="field">
            <label className="label" htmlFor="min_age">
              Minimum age
            </label>
            <input className="input" id="min_age" name="min_age" type="number" min="13" max="30" required defaultValue={quest?.min_age ?? 14} />
          </div>
          <div className="field">
            <label className="label" htmlFor="difficulty">
              Difficulty
            </label>
            <select className="select" id="difficulty" name="difficulty" defaultValue={quest?.difficulty ?? "easy"}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="type">
              Activity type
            </label>
            <select className="select" id="type" name="type" defaultValue={quest?.type ?? "field"}>
              <option value="field">On site</option>
              <option value="workshop">Workshop</option>
              <option value="event">Event</option>
              <option value="remote">Remote</option>
            </select>
          </div>
        </div>

        <div className="row mt-2" style={{ gap: "1.2rem" }}>
          <label className="checkbox">
            <input type="checkbox" name="approval_required" defaultChecked={(quest?.approval_required ?? 1) === 1} />
            <span>Review registrations before approving</span>
          </label>
        </div>
      </section>

      <section className="card card-pad">
        <h2 style={{ fontSize: "1.1rem", marginBottom: "1rem" }}>Cover & publication</h2>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cover">
              Upload cover image
            </label>
            <input className="input" id="cover" name="cover" type="file" accept="image/png,image/jpeg,image/webp" />
            <span className="hint">Optional. Max 900 KB. Stored with the Quest record.</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="cover_url">
              …or paste an image URL
            </label>
            <input className="input" id="cover_url" name="cover_url" placeholder="https://…" />
          </div>
          <div className="field">
            <label className="label" htmlFor="cover_accent">
              Fallback colour
            </label>
            <select className="select" id="cover_accent" name="cover_accent" defaultValue={quest?.cover_accent ?? "teal"}>
              {ACCENTS.map((accent) => (
                <option key={accent} value={accent}>
                  {accent}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="status">
              Status
            </label>
            <select className="select" id="status" name="status" defaultValue={quest?.status ?? "draft"}>
              <option value="draft">Draft — hidden</option>
              <option value="published">Published — on the board</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
        {quest?.cover_url ? (
          <label className="checkbox mt-2">
            <input type="checkbox" name="remove_cover" />
            <span>Remove current cover image</span>
          </label>
        ) : null}
      </section>

      <div className="row">
        <SubmitButton className="btn btn-primary btn-lg" pendingLabel="Saving Quest…">
          {quest ? "Save changes" : "Create Quest"}
        </SubmitButton>
        <span className="tiny muted-2">
          Publishing makes the Quest immediately visible to all members.
        </span>
      </div>
    </form>
  );
}
