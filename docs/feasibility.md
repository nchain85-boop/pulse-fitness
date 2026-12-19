# Feasibility: accounts and sync, health integrations, buddy accountability

Status: research only. Nothing in this note is built. Pulse stays local-first: all data lives in the
browser (`localStorage` key `pulse.v1`), with backup files for safety.

## 1. Accounts and sync

**Goal.** Use Pulse on more than one device, and never lose data when a browser clears storage.

**Recommended architecture.**
- Keep the local store as the source of truth on each device (offline first). Add an outbox of changes
  (append-only events such as `session.added`, `food.updated`) alongside the current state.
- A small sync service stores the same events per user and returns the ones a device hasn't seen.
  Each record already has an `id`; add `updatedAt` and a device id so merges are last-writer-wins per
  record, with deletes kept as tombstones.
- Managed backend options: Supabase (Postgres + row-level security + auth), Firebase (Firestore offline
  cache), or a Cloudflare Worker with D1. Supabase fits best: SQL for reporting, row-level security for
  per-user isolation, and email magic-link or passkey sign-in.
- Sign-in stays optional. The app must keep working fully without an account.

**Dependencies.** Auth provider, hosted database, a sync endpoint, a privacy policy and terms, and a
domain other than `github.io` for cookies and passkeys.

**Risks.** Merge conflicts when the same day is edited on two devices; schema migrations across app
versions on different devices; account recovery; cost if usage grows.

**Complexity.** Medium to high: about 3 to 5 weeks for a careful first version (auth, sync protocol,
conflict handling, migration of existing local data, tests).

**Privacy.** Health-adjacent data (weight, food, age). Store the minimum, encrypt in transit and at rest,
allow full export and deletion, and never use the data for advertising. In the UK and EU this is personal
data under UK GDPR / GDPR, and weight or health notes may be treated as special category data, so a data
protection impact assessment is advisable.

**Next steps.** 1) Add `updatedAt` to every record locally (no backend needed). 2) Prototype the event
log and merge rules with two browser profiles. 3) Choose the backend and write the privacy policy.

## 2. Health integrations (Apple Health, Health Connect, wearables)

**Goal.** Bring in steps, workouts and weight automatically; send Pulse workouts out.

**Key constraint.** A web app (PWA) cannot read Apple HealthKit at all, and cannot read Android Health
Connect directly. Both need native code.

**Options.**
- Wrap Pulse in a thin native shell with Capacitor, and use community plugins for HealthKit and Health
  Connect. The existing HTML, CSS and JS can be reused almost unchanged.
- Cloud APIs for wearables that have them (Fitbit Web API, Garmin Health API, Withings, Strava). These
  need the accounts backend above (OAuth tokens must be stored server-side) and partner approval for
  some (Garmin).

**Dependencies.** Apple developer account and App Store review; Google Play console and Health Connect
permissions declaration; accounts backend for cloud wearables.

**Risks.** Store review of health permissions; keeping two app shells in sync; duplicate workouts when the
same session arrives from several sources (needs de-duplication by time window).

**Complexity.** High: about 4 to 8 weeks including store submission. Cloud wearables add 1 to 2 weeks each.

**Privacy.** Ask for the narrowest permissions (read steps and weight; write workouts). Explain each one
on screen. Health data from HealthKit must not be used for advertising or sold (Apple guidelines).

**Next steps.** 1) Decide whether a native app is wanted at all. 2) If yes, spike Capacitor with Health
Connect on Android first (no review fee, faster loop). 3) Keep importing optional and reversible.

## 3. Buddy accountability

**Goal.** Share progress with a friend and nudge each other, without social pressure or public feeds.

**Recommended design.**
- Pairs or small groups only, invite by link. Share a minimal summary: "trained today" and weekly
  sessions done of planned. Never share food, weight or age by default.
- Gentle nudges (one a day at most), and a mute option. No leaderboards that punish rest days.
- Needs the accounts backend for identity, and web push for nudges (supported on Android and on iOS
  16.4+ for installed web apps).

**Dependencies.** Accounts and sync; push notification service (Web Push with VAPID keys); moderation
basics (block and report) and an under-18 policy.

**Risks.** Harassment or pressure between buddies; under-18 users (Pulse allows 13+), which raises
safeguarding duties; notification fatigue.

**Complexity.** Medium once accounts exist: about 2 to 3 weeks.

**Privacy.** Opt-in per field, revocable at any time; buddies see only what the user chose; no contact
list upload.

**Next steps.** 1) Build accounts first. 2) Prototype invite links and the shared weekly summary.
3) Write a safeguarding policy before opening it to under-18s (or limit buddies to adults).
