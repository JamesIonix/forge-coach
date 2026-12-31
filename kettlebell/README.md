# Kettlebell

Two 20-minute sessions a day. The app logs them, and a morning check adjusts the next ones.

- App: https://jamesionix.github.io/forge-coach/kettlebell/ (this folder, public, holds no personal data)
- Data: private repository `kettlebell-data`. The app writes only `logs/`. The morning check writes only `plan.json`. They can never overwrite each other.
- `data.js` exercises and the week. `engine.js` the coaching rules. `figure.js` the 3D person. `app.js` the pages, `train.js` the training screen, `progress.js` the charts, `ui.js` shared pieces. `coach/` the morning check.

If the morning check does not run, the app still works out today's session itself from the log.

## Rules
- All reps done: easy adds 2, about right adds 1, hard stays the same. More than 20% short drops 2.
- Top of the range adds a set. Swings replace deadlifts after 5 clean deadlift sessions with no back pain.
- Pain takes that exercise out for 4 days. Every fourth week is lighter. Five or more days off eases back in.

When any file changes, change the cache name at the top of `sw.js`.
