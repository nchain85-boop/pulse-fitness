# Implementation register and traceability matrix

Source: the first-time-user audit of commit `c2195c8` (18 Dec 2026) and the follow-up implementation brief.
This branch builds on PR 1 (`claude/project-thread-l9itmq`, QA fixes), which was reviewed and kept.

Test files: `tests/plan.test.js` (unit, `npm test`), `tests/e2e/journeys.test.js` and
`tests/e2e/a11y.test.js` (browser, `npm run test:e2e`). Test names are quoted below.

Status key: **Tested** = implemented and covered by an automated test. **Implemented** = built and checked
by hand in the browser, no dedicated automated test. **Deferred** = not built, with the reason.

## Audit findings

| ID | Recommendation | What was done | Evidence | Status |
|---|---|---|---|---|
| F1 | Safety checks in the plan engine | New pure engine `js/plan.js` (`PL.targets`, `PL.assess`). Under-18s get no calorie, protein or weight targets and can't pick Lose fat; underweight adults (BMI < 18.5) and adults within 2 kg of BMI 18.5 can't pick Lose fat; goal weight never below BMI 18.5; deficit capped at 500 kcal or 20%; floors 1,200 (female) / 1,500 (male or not given) and never below BMR; surplus capped at 300 kcal or 10%; protein uses BMI-25 weight above BMI 30. Onboarding shows a safety step that explains why and offers allowed goals. Targets sheet blocks values under the safe floor or a goal weight under BMI 18.5. Existing unsafe profiles are corrected on load (old values kept in `safetyPrev`) with a notice on Today. | 25 unit tests incl. "audit case", "minors never lose", "underweight adult", "BMI 18.5 boundary", "goal weight never below BMI 18.5", "sex floors", "never below BMR"; journeys "B", "B2", "J" | Tested |
| F2 | Cancel auto-advance on manual Continue | Auto-advance timer is stored and cleared on any navigation, and only fires if still on the same question with the same answer | Journey "F2" | Tested |
| F3 | Plans that match goal and equipment | Session templates per goal and day count; strength rotations per equipment (gym, dumbbells, bodyweight). Added Dumbbell upper body, Dumbbell lower body, Bodyweight upper body | Unit "home users never get gym workouts" (all goals, 2 to 6 days), "dumbbell muscle week"; journey "A", "F" | Tested |
| F4 | Week one starts on the plan start | `S.plan.start`; days before it show as faded "before your plan started", count is "x of n planned sessions" this week | Unit "week-one strip"; journeys "A", "E" | Tested |
| F5 | No recap before a full week | Recaps only for full weeks on or after the start (`PL.recapEligible`); Today and the recap button say when the first recap arrives | Unit "recap eligibility"; journeys "A", "E" | Tested |
| F6 | No misleading placeholders, inline validation | Placeholders removed; labels carry units; errors appear under each field after leaving it or on Continue; a hint explains why Continue is unavailable | Journey "B2" | Tested |
| F7 | Living Up next | Today shows today's planned session until done, then "Done today" plus the next planned day; rest days get a rest card with the next session; starting the same workout twice in a day asks first | Journey "C" | Tested |
| F8 | Contextual finish copy | `PL.finishLine` picks from what happened (first workout, records, milestones, week complete, short version, volume, bodyweight). Bodyweight sessions show minutes, never "0 kg" | Unit "finishLine bodyweight"; journey "C" | Tested |
| F9 | Larger offline food list, honest errors | 317 foods from USDA FoodData Central SR Legacy (public domain) via the CC-BY-4.0 TempoLife dataset, with food-group filter. Online search shows searching, results, nothing found, offline, can't reach, server error and timeout states, each with Try again | Journey "D" (search + online result) | Tested |
| F10 | iPhone install steps | PR 1, plus desktop wording; now in Settings | Manual | Implemented |
| F11 | Plurals | `PL.plural` used across counts (minutes, sets, sessions, workouts, items) | Unit "plural" | Tested |
| F12 | Pick your training days | Tappable day buttons plus a stepper that keeps days evenly spread | Unit "setDayCount"; journey "A" (Mon/Wed/Fri chosen) | Tested |
| F13 | Crowded Goals tab | Renamed to You (plan, targets, weigh-in, habits); new Settings sheet (units, sound, appearance, data, install). Old `#goals` links redirect | Journey "H" | Tested |
| F14 | Digit reels read aloud | Real number in visually hidden text; reels `aria-hidden`; plain number when reduced motion is on | a11y "numbers are read as real values" | Tested |
| F15 | Close on every sheet | Every sheet gets a 44px close button; form sheets ask before discarding typed changes on close, backdrop, Escape or swipe | Journey "H" (Escape, focus return); manual for discard prompt | Tested |
| F16 | Portion after choosing a food | Tapping a food opens a portion panel (½ to 3×, live totals, meal); a + button still adds one portion in a tap | Journey "D" | Tested |
| F17 | Comma out of line in rolling numbers | Separators share the digit line box | Manual screenshot | Implemented |
| F18 | Breakfast row wrapping | PR 1; Eat header now one row with smaller actions | Journey "I" (no overflow) | Tested |
| F19 | Freeze message with a 0 streak | Freeze text only when the streak is above 0; otherwise a "start a streak" line | Journey "A" | Tested |
| F20 | Chart axes | Nice round ticks (`PL.niceMax`), grid lines, latest value labelled; weight axis fitted to the data | Unit "niceMax"; manual screenshot | Tested |
| F21 | Text-syntax workout builder | Visual builder: search and filter the exercise list, add your own move, sets/reps/weight fields, reorder, remove with undo, edit and delete | a11y "builder", "builder picker"; manual | Implemented |
| F22 | Plan changes restart setup | "Change an answer" opens one question and shows what changes before saving; history and plan start are kept | Journey "F" | Tested |
| F23 | Background focusable, small targets | Layers make everything beneath `inert`; Tab stays in the top layer; focus returns to the opener; 44px minimum targets | a11y "overlays make the background inert…" | Tested |
| F24 | Welcome lacks identity | Pulse name and tagline beside the logo | Manual screenshot | Implemented |
| F25 | Two competing sample-mode prompts | One route: banner "Set up my own plan" removes sample data and opens setup; plan card hidden in sample mode | Manual | Implemented |
| F26 | Finishing with few sets asks nothing | "Finish early?" check when under half the sets are ticked | Journey "C" | Tested |
| F27 | Copy yesterday on day one | Copy only shows when the day before has food for that meal | Manual | Implemented |
| F28 | Chosen meal plan hidden | Your plan is first, labelled "Your plan"; lighter cards | Manual screenshot | Implemented |
| F29 | Weight column for bodyweight | Bodyweight moves show "Bodyweight" instead of a weight box | Manual | Implemented |
| F30 | Keyboard opens on every sheet | Focus goes to the sheet title; text fields only get focus on devices with a fine pointer | a11y focus checks | Tested |
| F31 | Calendar without months | Date range caption and month labels on the 1st | Manual screenshot | Implemented |
| F32 | Tabata time mismatch | Copy now says "about 4 minutes (no rest after the last round)" | Manual | Implemented |
| F33 | Empty Progress on day one | Empty states that say what will appear plus a first goal; badges show earned plus the next 3 | Manual screenshot | Implemented |

## Enhancements

| ID | Recommendation | What was done | Evidence | Status |
|---|---|---|---|---|
| E1 | Safe plan engine | See F1 | See F1 | Tested |
| E2 | Week one starts today | See F4, F5 | See F4, F5 | Tested |
| E3 | Living Up next | See F7 | Journey "C" | Tested |
| E4 | Plan that matches goal and kit | See F3; workout library grouped (Strength, Cardio and quick, Core, Recovery) with equipment tags and an equipment filter that defaults to your kit | Unit + journeys "A", "F"; axe on Train | Tested |
| E5 | Edit one plan answer | See F22 | Journey "F" | Tested |
| E6 | Pick your training days | See F12 | Journey "A" | Tested |
| E7 | Better food logging | See F9, F16; editable log (tap an item: name, kcal, macros, scale, move meal, swap, delete) | Journey "D"; manual for edit sheet | Tested |
| E8 | Context-aware celebration copy | See F8 | Journey "C" | Tested |
| E9 | Builder from the exercise list | See F21 | a11y "builder" | Implemented |
| E10 | Screen-reader pass | See F14, F23; labelled progress bars, week dots, badges and calendar days; axe-core checks on every tab, setup, food sheet and builder, light and dark | a11y tests | Tested |
| E11 | Clear settings home | See F13 | Journey "H" | Tested |
| E12 | Useful empty states | See F33 | Manual | Implemented |

## Product ideas from the brief

| Idea | What was done | Evidence | Status |
|---|---|---|---|
| Adaptive week | `PL.adaptWeek`: deterministic rules from last week (sessions done vs planned, how it felt). At most one change: one session more or fewer (2 to 6), or a lighter week (one set fewer). Shown as a card with Accept / Keep my plan; accepted changes can be undone. No external AI | Unit "adaptive week rules"; journey "G" | Tested |
| One-tap day and meal logging | Today lists each plan meal with "Ate this" and "Swap"; "Log whole day"; Eat has "Plan" per empty meal; items stay editable | Journey "K" | Tested |
| Gentle, plan-aware streaks | Planned rest days never break a streak and count once the streak carries past them; one freeze a week; existing streaks only count rest days from the migration date, so no streak goes down | Unit "gentle streak"; journey "J" (best kept) | Tested |
| Exercise progress pages | From records or a session: chart of best set, record, last done, next target from the overload rules, best sets, history | Manual | Implemented |
| Short on time | 15-minute version of any longer workout: first 3 moves, 2 sets each (cardio: half the rounds), with an explanation; logs as the base workout | Unit "shortVersion"; journey "K" | Tested |
| Habit insights | Last 7 days per habit, counts only, with "These are counts, not causes" | Manual | Implemented |
| Beginner badges | First meal, First weigh-in, First habit, Week one, Still showed up | Manual | Implemented |
| Visual elevation | Deeper accent shade for buttons and accent text (4.5:1), lighter meal cards, grouped library, chart ticks, labelled accent picker with preview, two-column layout from 900px, header moon removed | axe colour-contrast passes light and dark; journey "I" at 390, 768, 1366 | Tested |
| Feasibility: accounts, health, buddies | `docs/feasibility.md` | n/a | Implemented (document only, as asked) |

## Data integrity

- Saved data is migrated in place (`migrate()` in `js/app.js`). It only adds fields; nothing is deleted.
- Before the first migration, the old data is copied to `localStorage['pulse.v1.pre-v2']`.
- Restoring a backup runs the same migration and can be undone from the toast.
- Journey "J" checks a v1 profile keeps its sessions, food, weights and best streak.

## Deferred

| Item | Reason | Next step |
|---|---|---|
| Accounts and sync, health integrations, buddies | Out of scope by request (feasibility only) | See `docs/feasibility.md` |
| Real-device check of keyboard behaviour (F30) and swipe-to-close | Needs a physical phone | Try on Android Chrome and iPhone Safari |
| Screen-reader walkthrough with VoiceOver/TalkBack | Automated axe checks only | Manual pass on a phone |
| Live Open Food Facts results | The test environment blocks the site; tests use a mocked response | Check on the hosted app |

## December 2026 ecosystem audit (21 Dec)

Source: the ecosystem audit register (findings XLS-F-01 to F-26, backlog B-01 to B-19, test matrix QA-001 to QA-130) plus a re-check of every item above. The full traceability matrix, QA report and deferred register for all four repos is `pulse-implementation-register.xlsx` in the project files; decisions still needed are in the project's decision record.

What changed in this app:

| ID | What was done | Evidence |
|---|---|---|
| XLS-F-01 | Cross-app insights use a Welch t-test (p < 0.01, 7+ days a side) and non-causal wording (shared `js/family.js` 1.1.0) | `tests/insights.test.js`: 21/1000 noise trials fire any insight, 3/1000 the sleep one; 183/200 real effects found |
| XLS-F-03 | Promise is "Your logs stay on this phone"; Open Food Facts named beside search and in Settings | e2e `audit.test.js` |
| XLS-F-02, F-08 | Privacy notice and Pulse family home linked from Settings and You | e2e `audit.test.js` |
| XLS-F-04, F-19 | Strict CSP meta tag; toast/ask use one delegated listener (no inline handlers); CSP violations fail every browser test | e2e helpers, `audit.test.js` |
| XLS-F-07 | Custom foods and food edits refuse over 5,000 kcal or 500 g per item | e2e `audit.test.js` |
| XLS-F-09 | "Food and body worries" note on Eat and Progress with eating-disorder support by country | e2e `audit.test.js` (UK and Ireland) |
| XLS-F-18 | Renamed Pulse Fitness (title, manifest, share card, family lists) | `tests/family.test.js` |
| XLS-F-20 | Backups can be locked with a passphrase (AES-GCM, PBKDF2 310,000 rounds) and restored | e2e `audit.test.js` |
| XLS-F-21, F-22, F-23 | Flame is a button; decorative icons hidden; effects canvas hidden; meal headings in order | e2e `a11y.test.js` strict best-practice test |
| XLS-F-10 | CI workflow runs syntax check, unit and browser tests, and checks `js/family.js` matches the master copy | `.github/workflows/test.yml` |
| PDF-F1 to F33, E1 to E12, ideas 1 to 5 | Re-verified: all automated tests above still pass; manual items checked in code | `npm run test:all` 21 Dec: 37 unit, 34 browser |
