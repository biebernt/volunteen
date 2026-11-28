const OK: Record<string, string> = {
  registered: "You're in. Your registration is confirmed and waiting for the team to review it.",
  waitlisted: "The Quest is full, so you joined the waitlist. We'll promote you if a spot opens.",
  cancelled: "Registration cancelled. You can register again while spots remain.",
  saved: "Changes saved.",
  deleted: "Deleted.",
  published: "Quest published — it is now visible to members.",
  draft: "Quest moved back to drafts.",
  archived: "Quest archived.",
  approved: "Registration approved.",
  rejected: "Registration rejected.",
  completed: "Participation validated and hours awarded.",
  attendance: "Attendance updated.",
  promoted: "Member moved off the waitlist.",
  suspended: "Account suspended.",
  active: "Account reactivated.",
  role: "Role updated.",
  badge: "Badge awarded.",
  revoked: "Badge revoked.",
  validated: "Validated.",
};

const ERR: Record<string, string> = {
  closed: "This Quest is no longer accepting registrations.",
  past: "This Quest has already taken place.",
  already: "You already have a registration for this Quest.",
  age: "You are under the minimum age for this Quest.",
  guardian: "A guardian must authorise your participation first.",
  "guardian-missing": "Add your guardian's details in your profile before joining Quests.",
  profile: "Add your date of birth in your profile to join Quests.",
  rejected: "Your registration was declined. Contact the team if you think this is a mistake.",
  full: "That Quest is at capacity. Use the waitlist instead.",
  locked: "This record can no longer be changed here.",
  missing: "We couldn't find that record.",
  notfound: "We couldn't find that record.",
  "not-approved": "Confirm attendance on an approved registration first.",
  admin: "Administrator accounts can't be modified this way.",
  self: "You can't remove your own admin access.",
  "has-quests": "Remove or reassign this partner's Quests first.",
  noop: "Nothing changed.",
  denied: "That area is restricted to VOLUNTEER HQ staff.",
};

export function flash(ok?: string, err?: string) {
  if (err && ERR[err]) return { tone: "alert alert-error", text: ERR[err] };
  if (ok && OK[ok]) return { tone: "alert alert-success", text: OK[ok] };
  return null;
}

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  const message = flash(ok, err);
  if (!message) return null;
  return (
    <div className={message.tone} role="status" style={{ marginBottom: "1rem" }}>
      <span aria-hidden="true">{message.tone.includes("error") ? "⚠" : "✓"}</span>
      <span>{message.text}</span>
    </div>
  );
}
