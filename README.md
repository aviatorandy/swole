# Swole

A single-file workout planner and logger built around 11 muscle groups (shoulders, chest, back, biceps, triceps, forearms, abs, glutes, quads, hamstrings, calves).

- **This week**: hard sets per group against a 10–20 set weekly zone, plus how often each group was trained.
- **Your split**: pick 2–6 days, a goal (balanced, V-taper, legs) and up to 3 weak points. It builds full-body, upper/lower or push/pull/legs days that hit every group at least twice a week, capped near 28 sets a session.
- **Catch-up session**: built from the groups furthest behind this week.
- **Train**: log weight, reps and reps in reserve. Tap ✓ after a set to log it and start the rest timer (3:00 heavy compounds, 2:00 moderate, 1:30 isolation; +0:30 button, beep and vibrate at zero).
- **Import from Hevy** (Setup): pick Hevy's workout CSV export. Parsed in the browser; warm-ups and cardio skipped; exercises matched to the library or sorted into the 11 groups by name; re-importing never duplicates. The split then prefers the lifts you actually do.
- **The science**: the research behind each rule.

Open `index.html` in a browser. Data is saved in the browser's localStorage.

## Sync between devices (Vercel)

`api/sync.js` stores the whole log as one private JSON file in Vercel Blob. Each device enters the same sync code (the `SYNC_KEY` environment variable) in Setup. Devices merge per workout (newest edit wins, deletions are remembered) and retry on conflicts.

Needs, in the Vercel project: a **private Blob store connected to the project** (provides `BLOB_READ_WRITE_TOKEN`) and `SYNC_KEY`.

## Install on your phone

Open https://swole-one.vercel.app on the phone.
- iPhone (Safari): Share, then Add to Home Screen.
- Android (Chrome): menu, then Install app.

It then opens full screen from its icon, works offline (`sw.js` caches the app), and keeps the screen awake during a workout.
