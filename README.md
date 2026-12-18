# Pulse fitness

A mobile-first fitness and nutrition web app. Log workouts, follow a personal plan, track meals and watch your streaks, records and charts grow. It runs in the phone's browser and can be installed to the home screen like a native app. There are no accounts or ads, and all data stays on your device.

## Features

- **Personal plan:** six quick questions (goal, body stats, activity, training days, equipment, diet) set daily calorie and protein targets (Mifflin-St Jeor) and build a weekly workout schedule and meal plan.
- **Guided workouts:** 14 ready-made workouts (strength, HIIT, Tabata, running intervals, yoga, mobility) plus a custom builder. Tick off sets, use the automatic rest timer, and finish with a celebration.
- **Exercise guides:** 44 exercises with an animated figure, form cues, target muscles and one-tap swaps for similar moves.
- **Timers:** interval, Tabata and EMOM timers with beeps, vibration and the screen kept awake. Timed sets in workouts start a countdown and tick themselves off.
- **Progressive overload:** each exercise is prefilled from last time, with a small suggested increase when you hit every rep.
- **Personal records and badges:** new records are celebrated, and there are 12 badges to unlock.
- **Nutrition:** a food log for each meal with about 40 common foods, custom foods, and 3 meal plans scaled to your calorie target.
- **Food database:** search millions of products from [Open Food Facts](https://world.openfoodfacts.org), or scan a barcode with the camera (Chrome on Android) or type its number, then enter the grams you had.
- **Fast logging:** recent and starred foods, portion sizes (½× to 2×), copy yesterday's meals, and saved meals you add in one tap.
- **Water and habits:** a daily water goal with an animated glass, plus daily habits (sleep, steps, fruit and veg, or your own). Both count towards your streak.
- **Streaks:** a day counts when you train, log food, drink water or tick a habit. One free streak freeze a week.
- **Workout history:** every session grouped by month. Open one to see its sets, change its date or delete it, and records are recalculated.
- **Progress:** workouts per week, calories over 7 or 30 days, a body weight trend and a streak calendar.
- **Weekly recap:** a summary of last week, coach's notes, and the plan adjusts if the week felt too hard or too easy.
- **Share cards:** images of a finished workout, your streak or your week, ready for stories.
- **Look and feel:** illustrated workout covers, nested activity rings, a streak flame that grows, a header that changes with the time of day, rolling numbers, swipeable tabs, and a full-screen celebration for new records.
- **Juice:** particle bursts and rising combo notes when you tick sets, calorie chips that fly into your rings, a water splash, ring bursts when goals are hit, a streak flare, badge coin flips, pull to refresh, flick-to-close sheets, card tilt, tab icon flourishes and a GO punch after rest. Sounds and vibration can be switched off in Goals.
- **Today your way:** rings and the next workout stay at the top. Choose which cards show below them, and in what order.
- **Units:** metric (kg, cm, litres) or imperial (lb, ft and in, fl oz). Data is stored in metric, so you can switch at any time.
- **Accessibility:** readable contrast, screen reader labels, keyboard support and no text smaller than 12px.
- **Themes:** auto, light or dark mode and four accent colours (coral, ocean, forest, violet).
- **Battery friendly:** exercise animations only run while they're on screen and pause when the app is in the background.
- **Works offline** once loaded.

## Run it

It's a static site with no build step: `index.html`, `css/app.css` and plain scripts in `js/` (`core`, `views`, `progress`, `tools`, `fx`, `app`, loaded in that order and sharing one global scope). Serve the folder:

```sh
npx serve .
```

On Android, open the hosted address in Chrome and choose **Add to Home screen** (or **Install app**).

## Data

Everything is stored in the browser's `localStorage` under the key `pulse.v1`, and the app asks the browser to keep it persistent. **Goals → Your data** saves a backup file, restores one, or copies the data as text. Today shows a gentle reminder if you haven't saved a backup for a week.

When you change the CSS or JS, bump the `?v=` number in `index.html` and `sw.js` and the `CACHE` name in `sw.js`, so installed copies pick up the new files.

## Roadmap

- Accounts and sync across devices
- Reminders and notifications
- Health Connect, Google Fit and wearable import
- AI-generated workouts and meal suggestions
- Friends and group challenges

## Disclaimer

Targets and plans are general guidance, not medical advice.
