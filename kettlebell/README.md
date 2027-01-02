# Kettlebell

Two 20-minute sessions a day, at any time and in any order. The log calls them `am` and `pm`, which only means first and second. His day runs until 4am. The app logs them, and a morning check adjusts the next ones.

- App: https://jamesionix.github.io/forge-coach/kettlebell/ (this folder, public, holds no personal data)
- Data: private repository `kettlebell-data`. The app writes only `logs/`. The morning check writes only `plan.json`. They can never overwrite each other.
- `data.js` exercises and the week. `engine.js` the coaching rules. `figure.js` the 3D person. `app.js` the pages, `train.js` the training screen, `progress.js` the Progress page, `stats.js` its sums (`node --test stats.test.js`), `ui.js` shared pieces, `trial.js` the strength test every four weeks (`logs/<date>-test.json`), `splash.js` the opening screen and the switch to a newer version. `coach/` the morning check.

If the morning check does not run, the app still works out today's session itself from the log.

## Rules
- Hands-free by default: reps are counted at the 3D man's pace (`tempo()` in figure.js), one tap per exercise for the rating. It asks after the first set and adjusts the rest of the sets straight away: 4+ left is 3 more reps, 3 is 2 more, 2 is 1 more, 1 stays, 0 is 1 fewer. With the kettlebell it is 1 more at most for the first two weeks.
- Rest follows the last rating: 45, 75 or 105 seconds with the kettlebell, 30, 45 or 75 without. Spare time goes to stretching, then extra sets.
- Every strength session ends with stretches, and four evenings are for flexibility. A stretch grows by 5 seconds after every second time it is finished.
- After each exercise he taps how many more he could have done. 4 or more adds 2 reps, 2 or 3 adds 1, 0 or 1 stays the same. If every set beat the target, it builds from what he did. More than 20% short drops 2.
- Top of the range adds a set. Swings replace deadlifts after 5 clean deadlift sessions with no back pain.
- Pain takes that exercise out for 4 days. Every fourth week is lighter. Five or more days off eases back in.

When any file changes, change the cache name at the top of `sw.js`.
