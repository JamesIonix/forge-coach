import test from 'node:test'; import assert from 'node:assert/strict';
import { addDays } from './engine.js';
import { strength, bests, isNew, fresh, history, flex, runs, milestones, reached, trials, trialDue, trialNext } from './stats.js';
const D = '2027-01-04';
const it = (ex, done, o = {}) => ({ ex, target: { sets: done.length, reps: 8 }, rest: 60, warm: false, done, effort: 'right', left: 2, pain: '', ...o });
const log = (n, items, o = {}) => ({ v: 1, date: addDays(D, n), slot: 'am', session: 'strengthA', name: 'x', started: '', bell: 20, items, feel: 'okay', notes: '', finished: '', ...o });
const near = (a, b, e = .05) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);

test('nothing logged', () => { const s = strength([]); assert.equal(s.enough, false); assert.equal(s.since, null); assert.deepEqual(bests([]), []); assert.equal(milestones([], D).next.id, 'first'); assert.deepEqual(flex([], D), { weeks: [], holds: [] }); assert.deepEqual(runs([], D), { days: 0, weeks: 0 }); });
test('one or two sessions are never called a trend', () => { assert.equal(strength([log(0, [it('goblet', [8]), it('row', [8])])]).enough, false); assert.equal(strength([log(0, [it('goblet', [8]), it('row', [8])]), log(14, [it('goblet', [12]), it('row', [12])])]).enough, false); });
test('more reps with the same left is stronger, on the Epley scale', () => { const s = strength([0, 5, 10].map((n, i) => log(n, [it('goblet', [8 + i]), it('row', [8 + i])]))); assert.ok(s.enough); near(s.pct, ((1 + 12 / 30) / (1 + 10 / 30) - 1) * 100); });
test('a new exercise moves nothing, and neither does the bell arriving', () => {
  const before = [0, 3, 6].map(n => log(n, [it('airsquat', [10]), it('incline', [10])], { bell: 0 }));
  near(strength(before).pct, 0); const after = [...before, log(9, [it('goblet', [6]), it('floorpress', [5])]), log(12, [it('goblet', [6]), it('floorpress', [5])])]; for (const p of strength(after).points) near(p.pct, 0);
});
test('an easy day or a dropped set is not a fall, a long break is', () => {
  const base = [0, 4, 8].map(n => log(n, [it('goblet', [12, 12, 12]), it('row', [12, 12])]));
  near(strength([...base, log(12, [it('goblet', [9]), it('row', [9])])]).pct, 0); assert.ok(strength([...base, log(60, [it('goblet', [6]), it('row', [6])])]).pct < -5);
});
test('the plan adding a set and dropping the reps is not a fall', () => { const a = [0, 4, 8].map(n => log(n, [it('goblet', [12, 12, 12]), it('row', [12])])), b = [40, 44].map(n => log(n, [it('goblet', [6, 6, 6, 6], { left: 4, effort: 'easy' }), it('row', [12])])); near(strength([...a, ...b]).pct, 0); });
test('a heavier bell counts, even with fewer reps', () => { const s = strength([log(0, [it('goblet', [12])]), log(5, [it('goblet', [8])], { bell: 24 })]); assert.ok(s.pct > 0); });
test('the first version had no "left": its rating stands in, so turning it on is not a jump', () => { const a = it('goblet', [10], { effort: 'easy' }); delete a.left; near(strength([log(0, [a]), log(3, [it('goblet', [10], { effort: 'easy', left: 4 })])]).pct, 0); });
test('warm-ups, stretches and walks are not strength', () => { assert.equal(strength([log(0, [it('airsquat', [8], { warm: true }), it('hamstring', [30]), it('walk', [1200])])]).points.length, 0); });
test('bests: reps, holds, heaviest bell, and the first time is not a best', () => {
  const l = [log(0, [it('goblet', [6, 8, 7]), it('plank', [20])]), log(2, [it('goblet', [9])]), log(4, [it('goblet', [6])], { bell: 24 }), log(5, [it('plank', [25])])], b = Object.fromEntries(bests(l).map(x => [x.id, x]));
  assert.equal(b.goblet.best.bell, 24); assert.equal(b.goblet.best.top, 6); assert.equal(b.goblet.was.top, 9); assert.equal(b.plank.best.top, 25); assert.ok(isNew(b.plank, addDays(D, 6))); assert.ok(!isNew(b.plank, addDays(D, 20))); assert.ok(!isNew(bests(l.slice(0, 1))[0], D));
  assert.deepEqual(fresh(l, l[1]).map(x => [x.id, x.was.top]), [['goblet', 8]]); assert.deepEqual(fresh(l, l[0]), []); assert.deepEqual(fresh(l, { ...l[1], items: [it('goblet', [8])] }), []); assert.equal(history(l, 'goblet').length, 3);
});
test('flexibility counts both sides and only stretches', () => { const f = flex([log(0, [it('hamstring', [30, 30]), it('cobra', [60]), it('goblet', [9])]), log(8, [it('hamstring', [40])])], addDays(D, 9)); assert.deepEqual(f.weeks.map(w => w.min), [3, 1]); assert.equal(f.holds[0].id, 'hamstring'); assert.equal(f.holds[0].best.top - f.holds[0].first.top, 10); });
test('runs survive a day or week that is still open, and count gym days', () => {
  const l = [0, 1, 2].map(n => log(n, [it('goblet', [6])])); assert.deepEqual(runs(l, addDays(D, 2)), { days: 3, weeks: 1 }); assert.equal(runs(l, addDays(D, 3)).days, 3); assert.equal(runs(l, addDays(D, 4)).days, 0); assert.equal(runs(l, addDays(D, 7)).weeks, 1); assert.equal(runs([...l, { type: 'gym', date: addDays(D, 3) }], addDays(D, 3)).days, 4);
});
test('milestones: dates, next and what one session reached', () => {
  const l = Array.from({ length: 7 }, (_, n) => log(n, [it('deadlift', [8, 8, 8])])), m = milestones(l, addDays(D, 6)), got = Object.fromEntries(m.done.map(x => [x.id, x.date]));
  assert.equal(got.first, D); assert.equal(got.week, addDays(D, 6)); assert.equal(got.bell, D); assert.equal(got.kg1000, addDays(D, 2)); assert.equal(got.swing, addDays(D, 4)); assert.ok(!got.pushup); assert.ok(m.next && !got[m.next.id]);
  assert.deepEqual(reached(l, l[6]).map(x => x.id), ['week']); assert.deepEqual(reached(l.slice(0, 1), l[0]).map(x => x.id).sort(), ['bell', 'first']);
  const none = milestones([log(0, [it('airsquat', [8])], { bell: 0 })], D); assert.equal(none.done.length, 1); assert.equal(none.rest.find(x => x.id === 'bell').togo, 'When it arrives');
});
test('a back that hurt does not unlock swings', () => { const l = Array.from({ length: 6 }, (_, n) => log(n, [it('deadlift', [8, 8, 8], n === 3 ? { pain: 'lower back' } : {})])); assert.ok(!milestones(l, addDays(D, 6)).done.some(x => x.id === 'swing')); });
test('strength test: first on a walking day once he has trained, then four weeks apart', () => {
  const l = [log(-3, [it('airsquat', [8])])], t = (date, m = { plank: 30 }) => ({ v: 1, type: 'test', date, moves: m });
  assert.equal(trialDue([], '2027-01-03'), false); assert.equal(trialDue(l, '2027-01-03'), true); assert.equal(trialDue(l, '2027-01-02'), false); assert.equal(trialNext(l, '2027-01-02'), '2027-01-03');
  const a = [...l, t('2027-01-03')]; assert.equal(trialDue(a, '2027-01-03'), false); assert.equal(trialDue(a, '2027-01-28'), false); assert.equal(trialDue(a, '2027-01-31'), true); assert.equal(trialNext(a, '2027-01-03'), '2027-01-31');
  assert.equal(trialNext([...l, t('2027-01-05')], '2027-01-06'), '2027-02-04'); assert.equal(trialDue(a, '2027-02-07'), true); assert.equal(trialNext(a, '2027-02-05'), '2027-02-07'); assert.equal(trials([...l, t('2027-01-03', {})]).length, 0);
  assert.equal(strength(a).sessions, strength(l).sessions); assert.equal(milestones(a, D).done.length, milestones(l, D).done.length);
});
