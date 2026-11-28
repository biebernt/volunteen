import {
  markAttendanceAction,
  promoteWaitlistAction,
  reviewRegistrationAction,
  validateCompletionFormAction,
} from "@/actions/admin";
import { SubmitButton } from "./SubmitButton";
import { Badge } from "./ui";

export function RegistrationActions({
  registrationId,
  status,
  attended,
  defaultHours,
  returnTo,
  compact = false,
}: {
  registrationId: number;
  status: string;
  attended: number;
  defaultHours: number;
  returnTo: string;
  compact?: boolean;
}) {
  if (status === "completed") {
    return (
      <div className="row" style={{ gap: "0.3rem" }}>
        <Badge tone="badge-teal">Validated</Badge>
        {attended ? <Badge tone="badge-yellow">Attended</Badge> : null}
      </div>
    );
  }

  return (
    <div className="row" style={{ gap: "0.3rem", justifyContent: compact ? "flex-start" : "flex-end" }}>
      {status === "pending" ? (
        <>
          <form action={reviewRegistrationAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="decision" value="approved" />
            <SubmitButton className="btn btn-primary btn-sm" pendingLabel="…">
              Approve
            </SubmitButton>
          </form>
          <form action={reviewRegistrationAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="decision" value="waitlisted" />
            <SubmitButton className="btn btn-outline btn-sm" pendingLabel="…">
              Waitlist
            </SubmitButton>
          </form>
          <form action={reviewRegistrationAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="decision" value="rejected" />
            <SubmitButton
              className="btn btn-danger btn-sm"
              pendingLabel="…"
              confirm="Reject this registration?"
            >
              Reject
            </SubmitButton>
          </form>
        </>
      ) : null}

      {status === "waitlisted" ? (
        <>
          <form action={promoteWaitlistAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <SubmitButton className="btn btn-primary btn-sm" pendingLabel="…">
              Promote
            </SubmitButton>
          </form>
          <form action={reviewRegistrationAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="decision" value="rejected" />
            <SubmitButton className="btn btn-ghost btn-sm" pendingLabel="…">
              Remove
            </SubmitButton>
          </form>
        </>
      ) : null}

      {status === "approved" ? (
        <>
          <form action={markAttendanceAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="attended" value={attended ? "0" : "1"} />
            <SubmitButton
              className={attended ? "btn btn-outline btn-sm" : "btn btn-outline btn-sm"}
              pendingLabel="…"
            >
              {attended ? "Undo attendance" : "Confirm attendance"}
            </SubmitButton>
          </form>

          {attended ? (
            <form action={validateCompletionFormAction} className="row" style={{ gap: "0.3rem" }}>
              <input type="hidden" name="registration_id" value={registrationId} />
              <input type="hidden" name="return_to" value={returnTo} />
              <input
                className="input"
                name="hours"
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                defaultValue={defaultHours}
                aria-label="Verified hours"
                style={{ width: 76, minHeight: 32, padding: "0.25rem 0.4rem", fontSize: "0.8rem" }}
              />
              <SubmitButton
                className="btn btn-primary btn-sm"
                pendingLabel="…"
                confirm={`Validate completion and award ${defaultHours} hours?`}
              >
                Validate
              </SubmitButton>
            </form>
          ) : (
            <span className="tiny muted-2">Confirm attendance to validate</span>
          )}

          <form action={reviewRegistrationAction}>
            <input type="hidden" name="registration_id" value={registrationId} />
            <input type="hidden" name="return_to" value={returnTo} />
            <input type="hidden" name="decision" value="cancelled" />
            <SubmitButton className="btn btn-ghost btn-sm" pendingLabel="…">
              Cancel
            </SubmitButton>
          </form>
        </>
      ) : null}

      {status === "cancelled" || status === "rejected" ? (
        <Badge>Inactive</Badge>
      ) : null}
    </div>
  );
}
