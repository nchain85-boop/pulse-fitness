# Pulse Fitness

A mobile-first fitness and nutrition web app. Log workouts, follow a personal plan, track meals and watch your streaks, records and charts grow. It runs in the phone's browser and can be installed to the home screen like a native app. There are no accounts, ads or tracking, and your logs are stored only on your phone. Food search and barcode lookups go to Open Food Facts when you use them; see the [Pulse privacy notice](https://nchain85-boop.github.io/pulse/privacy.html). Part of the [Pulse family](https://nchain85-boop.github.io/pulse/) with Pulse Rest and Pulse Money.

## Features

- **Personal plan:** six quick questions (goal, body stats, activity, the days you can train, equipment, diet) set daily calorie and protein targets (Mifflin-St Jeor) and build a weekly workout schedule and meal plan. Change any single answer later and see what changes before saving.
- **Safe targets:** no weight-loss plans or calorie targets for under-18s; no weight loss for underweight adults; goal weight never below BMI 18.5; deficit capped at 500 kcal a day; calorie floors of 1,200 (female) or 1,500 kcal and never below resting energy. The rules live in `js/plan.js` and are unit tested.
- **Week one starts when you do:** days before you joined don't count against you, and the first weekly recap arrives after your first full week.
- **Adaptive week:** each Monday Pulse may suggest one small, explained change (one session more or fewer, or a lighter week) based on last week. Accept, keep your plan, or undo.
- **Guided workouts:** 17 ready-made workouts grouped by type and tagged by equipment (gym, dumbbells, none), a visual builder for your own, and a 15-minute version of any longer workout when you're short on time. Tick off sets, use the automatic rest timer, and finish with a message that fits what you did.
- **Exercise progress:** each exercise has a page with your record, best sets, history chart and next target.
- **Exercise guides:** 44 exercises with an animated figure, form cues, target muscles and one-tap swaps for similar moves.
- **Timers:** interval, Tabata and EMOM timers with beeps, vibration and the screen kept awake. Timed sets in workouts start a countdown and tick themselves off.
- **Progressive overload:** each exercise is prefilled from last time, with a small suggested increase when you hit every rep.
- **Personal records and badges:** new records are celebrated, and there are 19 badges, starting with easy first steps.
- **Nutrition:** a food log for each meal with 317 built-in foods (values from USDA FoodData Central), custom foods (values over 5,000 kcal or 500 g per item are refused as likely typos), and 3 meal plans scaled to your calorie target. Log a plan meal or a whole day in one tap, then tap any item to edit or swap it.
- **Food database:** search millions of products from [Open Food Facts](https://world.openfoodfacts.org), or scan a barcode with the camera (Chrome on Android) or type its number, then enter the grams you had. What you type or scan is sent to Open Food Facts to search, and the app says so next to the search box.
- **Fast logging:** recent and starred foods, pick the portion after choosing a food (½× to 3×) or add one portion with +, copy the day before, and saved meals you add in one tap.
- **Water and habits:** a daily water goal with an animated glass, plus daily habits (sleep, steps, fruit and veg, or your own). Both count towards your streak.
- **Streaks:** a day counts when you train, log food, drink water or tick a habit. Planned rest days never break a streak, and there's one free streak freeze a week.
- **Workout history:** every session grouped by month. Open one to see its sets, change its date or delete it, and records are recalculated.
- **Progress:** workouts per week, calories over 7 or 30 days, a body weight trend and a streak calendar.
- **Weekly recap:** a summary of last week with notes for next week. Say how it felt and Pulse uses it for next week's suggestion.
- **Food and body worries:** Eat and Progress carry a short note that targets are a guide, that it is fine to stop tracking, and where to find eating-disorder support for your country (Beat in the UK).
- **Habit insights:** how often you kept each habit over the last 7 days (counts only, no claims about causes).
- **Share cards:** images of a finished workout, your streak or your week, ready for stories.
- **Look and feel:** illustrated workout covers, nested activity rings, a streak flame that grows, a header that changes with the time of day, rolling numbers, swipeable tabs, and a full-screen celebration for new records.
- **Juice:** particle bursts and rising combo notes when you tick sets, calorie chips that fly into your rings, a water splash, ring bursts when goals are hit, a streak flare, badge coin flips, pull to refresh, flick-to-close sheets, card tilt, tab icon flourishes and a GO punch after rest. Sounds and vibration can be switched off in Settings.
- **Today your way:** rings and the next workout stay at the top. Choose which cards show below them, and in what order.
- **Units:** metric (kg, cm, litres) or imperial (lb, ft and in, fl oz). Data is stored in metric, so you can switch at any time.
- **Accessibility:** WCAG AA contrast (checked with axe-core in light and dark), screen reader labels, real numbers behind animated digits, overlays that trap focus and make the page behind inert, focus returned when they close, 44px touch targets, and reduced-motion support.
- **Wide screens:** two columns of cards from 900px.
- **Themes:** auto, light or dark mode and four accent colours (coral, ocean, forest, violet).
- **Battery friendly:** exercise animations only run while they're on screen and pause when the app is in the background.
- **Works offline** once loaded.

## Run it

It's a static site with no build step: `index.html`, `css/app.css` and plain scripts in `js/` (`foods`, `core`, `plan`, `ux`, `views`, `progress`, `tools`, `features`, `fx`, `app`, loaded in that order and sharing one global scope). `plan.js` is pure logic with no DOM, so it also runs in Node for tests. Serve the folder:

```sh
npx serve .
```

On Android, open the hosted address in Chrome and choose **Add to Home screen** (or **Install app**).

## Data

Everything is stored in the browser's `localStorage` under the key `pulse.v1`, and the app asks the browser to keep it persistent. **You → Settings → Your data** saves a backup file (optionally locked with a passphrase: AES-GCM with a PBKDF2 key, made in the browser), restores one, or copies the data as text. Pulse Fitness, Pulse Rest and Pulse Money share the `nchain85-boop.github.io` site and so one browser storage area; see `docs/security.md`. Today shows a gentle reminder if you haven't saved a backup for a week.

Saved data is migrated in place when the app updates (fields are only added), and the previous copy is kept under `pulse.v1.pre-v2`.

When you change the CSS or JS, bump the `?v=` number in `index.html` and `sw.js` and the `CACHE` name in `sw.js`, so installed copies pick up the new files.

## Tests

```sh
npm install          # axe-core for the accessibility checks
npm test             # plan engine and safety rules (node:test)
npm run test:e2e     # browser journeys and accessibility checks (needs Playwright with Chromium)
```

CI: `.github/workflows/test.yml` runs a syntax check, the unit tests and the browser tests on every pull request and push to `main`, and checks that `js/family.js` is identical to the master copy in [nchain85-boop/pulse](https://github.com/nchain85-boop/pulse/blob/main/js/family.js). Make the **Tests** check required for `main` (Settings, Branches) so a red build can't deploy.

See `docs/implementation-register.md` for what each test covers, `docs/feasibility.md` for accounts, health integrations and buddies, and `docs/security.md` for the threat model and Content Security Policy.

## Link previews

`index.html` carries Open Graph and Twitter tags so the GitHub Pages link shows a large preview card in WhatsApp, iMessage, Facebook, X and Slack. The card image is `icons/og-image.jpg` (1200×630, under 300 KB so WhatsApp shows it). The tags use absolute URLs to `https://nchain85-boop.github.io/pulse-fitness/`, so update them if the site moves. WhatsApp caches previews per link; add `?v=2` to the URL to see a changed card straight away.

## Roadmap

Each of these needs a decision from the owner first (see the Dec 2026 decision record linked from `docs/security.md`):

- Accounts and sync across devices (needs a backend)
- Health Connect, Google Fit and wearable import (needs a native wrapper)
- AI-generated workouts and meal suggestions
- Friends and group challenges

## Disclaimer

Targets and plans are general guidance, not medical advice. Pulse Fitness is not a medical service.
