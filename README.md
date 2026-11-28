# VOLUNTEEN

A full-stack youth volunteering platform: public site, member area with gamified progression, and
**VOLUNTEEN HQ** — the administrative control centre. One database, one design system, role-based
access control on every request.

> Your free time deserves a side quest.

---

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15 (App Router, React 19, TypeScript) | Server components + server actions: one codebase, no separate API to secure twice |
| Database | SQLite via Node's built-in `node:sqlite` | Persistent, zero native dependencies, real transactions and foreign keys |
| Auth | Cookie sessions + scrypt password hashing | HTTP-only, same-site cookies; tokens stored only as SHA-256 hashes |
| Authz | Server-side guards (`requireMember`, `requireAdmin`, `assertAdmin`) | Role is checked in every layout and every server action — not in middleware alone |
| Styling | Hand-written design system (`src/app/globals.css`) | One token set driving public site, member area and HQ |
| Images | Uploads stored as data URLs in the DB (size-capped) | No external bucket required for a self-hosted deployment |

No fake integrations, no external services, no credentials to obtain.

---

## Run it

```bash
npm install
cp .env.example .env.local   # optional: only needed to override defaults
npm run dev                  # http://localhost:3000
```

The database is created and seeded automatically on first request (`.data/volunteen.db`, configurable
via `DATABASE_PATH`). To start from an empty platform, stop the server and delete
`data/volunteen.db*`.

Other scripts:

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm start           # serve the production build
```

### Demo accounts

Seeded so you can explore both environments immediately. **Change or delete these before going live.**

| Role | Email | Password |
| --- | --- | --- |
| Member | `lucia@example.org` | `Quest-2026` |
| Member (new) | `pablo@example.org` | `Quest-2026` |
| Member (under 18, guardian on file) | `ainhoa@example.org` | `Quest-2026` |
| HQ administrator | `hq@volunteen.org` | `HQ-Volunteen-2026` |

The login page shows these only when `SHOW_DEMO_CREDENTIALS=true`.

---

## What works

### Public site
- Landing page with mission, values, five-step flow, featured Quests, level/badge explainer and an
  impact section pulled from validated database records (never invented numbers).
- Quest board with filters (cause, city, date range, difficulty, activity type, availability).
- Full Quest detail pages: briefing, objectives, activities, requirements, what to bring, safety
  information, partner, capacity, live registration state.
- Terms, privacy and participation/safeguarding policies.

### Member area
- Registration with server-side validation, guardian authorisation flow for under-18s.
- Dashboard: level and progress to next tier, validated Quests, verified hours, badges, upcoming
  activities, recommendations based on preferred causes, activity feed.
- Quest Explorer (member view) and Quest Log split into upcoming / awaiting validation / completed /
  cancelled.
- Registration rules enforced in SQL, not the UI: no duplicates, no registration when full (waitlist
  instead), no registration below the Quest's minimum age, no registration for closed or past Quests,
  guardian consent required for minors.
- Achievements gallery with locked/unlocked states, level ladder, personal statistics.
- Profile editing (picture, name, username, bio, location, interests, preferred causes), guardian
  authorisation, date of birth, password change (revokes other sessions).

### VOLUNTEEN HQ
- Overview: members, active members, published Quests, completed Quests, upcoming activities,
  verified hours, partners, active causes, pending registrations and retention — all from the DB.
- Quest management: create/edit with rich briefing fields, cover upload or URL, draft/publish/
  archive, delete, capacity and minimum age controls.
- Registration management: approve, reject, waitlist, promote from waitlist, confirm attendance,
  validate completion with verified hours.
- Member management: search, filter, sort, full profile, private record (email/birth/guardian),
  volunteering history, badges, suspend/reactivate, promote to HQ administrator.
- Partners: create/edit, contacts, status, associated Quests.
- Badges & levels: create/edit/delete automatic badges, award/revoke manual tiers.
- Analytics: monthly participations and hours, popular causes, registration funnel, attendance rate,
  capacity fill, top volunteers, **retention** (volunteers with 2+ validated Quests ÷ volunteers with
  1+).

### Gamification
Automatic badges are evaluated inside the same transaction that validates a Quest, so hours, levels
and badges can never drift out of sync. Level tiers: Newcomer → Rookie (1) → Explorer (3) → Regular
(5) → Quest Leader → Game Master. The last two are **manual awards** for organising and leading —
they cannot be ground out through volume, which protects against rewarding overcommitment.

---

## Architecture

```
src/
  app/
    page.tsx                 public landing
    quests/                  public board + detail
    login/ register/         auth
    terms/ privacy/ participation-policy/
    dashboard/               member area (layout guards role)
      page, quests, log, achievements, profile
    hq/                      admin area (layout guards role)
      page, quests, quests/new, quests/[id],
      registrations, members, members/[id],
      partners, achievements, analytics
  actions/                   server actions = the backend
    auth.ts  member.ts  admin.ts
  lib/
    db.ts        connection, schema, query helpers, transactions
    seed.ts      one-time starting content
    auth.ts      sessions, password hashing, guards
    data.ts      all read queries
    gamification.ts  levels, progress, badge engine
    time.ts utils.ts validation.ts types.ts
  components/                reusable UI (design system, cards, forms, nav)
```

Business rules live in `src/actions/*` and `src/lib/*`; UI components never make authorization
decisions. Every admin action calls `assertAdmin()` before touching data.

### Security & safeguarding
- Passwords: scrypt with per-user salt; never logged.
- Sessions: random 256-bit token, stored hashed; HTTP-only, same-site, secure in production;
  revoked on password change, suspension or logout.
- Authorization: layout-level guards plus per-action assertions. Changing a URL cannot grant admin
  access.
- Validation: all input validated server-side (lengths, formats, ranges, enums, ownership checks).
- SQL: parameterised statements throughout.
- Privacy: members cannot query other members' private fields; profiles expose only name, username,
  avatar, bio, interests and level. No direct messaging exists by design.
- Minors: guardian name/email + explicit authorisation required at sign-up or before the first Quest;
  minimum age enforced per Quest; HQ can review and revoke authorisation.
- Safety: every Quest publishes safety information and a supervision note; completion requires
  confirmed attendance before hours can be validated.

### Data model
`users`, `sessions`, `categories`, `partners`, `quests`, `registrations`, `achievements`,
`user_achievements`, `activity`. Foreign keys are enforced, registration is unique per
(quest, member), and all multi-step writes run in a transaction.

### Seed data
`src/lib/seed.ts` runs once, only when the database has no categories. It creates starting content —
six categories, six partners, 16 Quests (published, draft and archived), 13 badges, a demo HQ
administrator and ten demo members with real registration history so analytics and retention have
something to calculate. Everything it creates is ordinary database content you can edit or delete
from HQ.

---

## Before production
1. Set `DATABASE_PATH` to a persistent volume (and back it up — it is the whole platform).
2. Set `SHOW_DEMO_CREDENTIALS=false`, change the seeded HQ password, delete demo members.
3. Serve over HTTPS (`secure` cookies are enabled automatically in production).
4. Configure `ORG_EMAIL` for policy contact links.
5. Wire an email provider for guardian authorisation if you need signed consent; the current flow
   records guardian details plus an explicit declaration.
