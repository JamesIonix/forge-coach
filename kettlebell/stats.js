// What the log says about strength, bests, flexibility and consistency. Pure functions of the log, nothing stored.
// Tests: node --test stats.test.js
import { EX } from './data.js';
import { addDays, between, day, isWork, lifted, order, state, swingReady } from './engine.js';

const WINDOW = 28; // days. A light day inside it does not count as getting weaker.
const hold = id => EX[id].kind === 'hold';
export const monday = d => addDays(d, -((day(d).getDay() + 6) % 7));
export const work = logs => logs.filter(l => isWork(l) && l.items.some(i => i.done?.length)).sort(order);
const strong = id => EX[id] && !EX[id].easy;
const loaded = (id, l) => EX[id].bell ? l.bell || 0 : 0;
// Every main exercise he did, in order, warm-ups left out.
const sets = (logs, want = strong) => work(logs).flatMap(l => l.items.filter(i => !i.warm && i.done?.length && want(i.ex)).map(i => ({ id: i.ex, date: l.date, slot: l.slot, bell: loaded(i.ex, l), done: i.done, top: Math.max(...i.done), at: i.asked ? i.done[i.asked - 1] : undefined, left: i.left ?? { easy: 4, right: 2, hard: 0 }[i.effort] ?? 2, rated: i.left !== undefined || !!i.effort, pain: i.pain || '' }))).filter(s => s.top > 0);

// Strength of one exercise on one day: the best set plus what he said was left, put on the Epley scale
// (weight x (1 + reps / 30)) so reps and a heavier bell count on one measure. Three seconds of a hold count as one rep.
export function power(s) {
  // Asked after an early set: what was left counts on top of that set, not on top of a bigger one later.
  const could = Math.max(s.top, (s.at ?? s.top) + s.left * (hold(s.id) ? 5 : 1)), reps = hold(s.id) ? could / 3 : could;
  return (s.bell || 1) * (1 + reps / 30);
}
// The strength line. Each exercise is only ever compared with itself, and the changes are averaged over the
// exercises he is using. A new exercise joins at no change, so the bell arriving or a swap moves nothing.
export function strength(logs) {
  const all = sets(logs), days = [...new Set(all.map(s => s.date))], seen = {}, last = {}, count = {}; let level = 0; const points = [];
  for (const d of days) {
    const today = [...new Set(all.filter(s => s.date === d).map(s => s.id))]; let sum = 0;
    for (const id of today) {
      last[id] = d; count[id] = (count[id] || 0) + 1;
      const near = all.filter(s => s.id === id && s.date <= d && between(s.date, d) < WINDOW); let now = Math.max(...near.map(power));
      // '4 or more left' only says he could do at least that. When the plan adds a set and drops the reps, that is not a fall.
      if (now < seen[id] && !near.some(s => s.rated && s.left < 4)) now = seen[id];
      if (seen[id]) sum += Math.log(now / seen[id]);
      seen[id] = now;
    }
    level += sum / Object.keys(last).filter(id => between(last[id], d) < WINDOW).length;
    points.push({ date: d, pct: (Math.exp(level) - 1) * 100 });
  }
  const repeated = Object.values(count).filter(n => n > 2).length, span = days.length ? between(days[0], days.at(-1)) : 0;
  // Two exercises done three times, over ten days or more. Before that a line would be noise.
  return { points, sessions: new Set(all.map(s => s.date + s.slot)).size, enough: repeated >= 2 && span >= 10, pct: points.at(-1)?.pct || 0, since: days[0] || null, month: (then => then ? ((1 + points.at(-1).pct / 100) / (1 + then.pct / 100) - 1) * 100 : null)(points.filter(p => between(p.date, points.at(-1).date) >= WINDOW).at(-1)) };
}

// Bests. A heavier bell beats a lighter one, then most reps in a set or the longest hold.
const beats = (a, b) => a.bell > b.bell || (a.bell === b.bell && a.top > b.top);
export function bests(logs, want = strong) {
  const out = {};
  for (const s of sets(logs, want)) {
    const b = out[s.id] ||= { id: s.id, n: 0, first: s, best: s, was: null };
    b.n++; if (beats(s, b.best)) { b.was = b.best; b.best = s; }
  }
  return Object.values(out);
}
export const isNew = (b, date, within = 7) => !!b.was && between(b.best.date, date) < within && between(b.best.date, date) >= 0;
// The bests set by one session. The first time he does an exercise is a start, not a best.
export const fresh = (logs, rec) => {
  const before = Object.fromEntries(bests(logs.filter(l => isWork(l) && order(l, rec) < 0), id => !!EX[id] && id !== 'walk').map(b => [b.id, b.best]));
  return bests([rec], id => !!EX[id] && id !== 'walk').filter(b => before[b.id] && beats(b.best, before[b.id])).map(b => ({ ...b, was: before[b.id] }));
};
export const history = (logs, id) => sets(logs, x => x === id);

// Flexibility. Time counts both sides.
const stretch = id => !!EX[id]?.stretch;
export function flex(logs, date, weeks = 8) {
  const all = sets(logs, stretch), mins = (a, b) => Math.round(all.filter(s => s.date >= a && s.date <= b).reduce((t, s) => t + s.done.reduce((x, y) => x + y, 0) * EX[s.id].sides, 0) / 60);
  const mon = monday(date), from = all[0] ? Math.min(weeks, Math.round(between(monday(all[0].date), mon) / 7) + 1) : 0;
  return { weeks: Array.from({ length: from }, (_, i) => addDays(mon, -7 * (from - 1 - i))).map(w => ({ date: w, min: mins(w, addDays(w, 6)) })), holds: bests(logs, stretch).sort((a, b) => (b.best.top - b.first.top) - (a.best.top - a.first.top) || b.n - a.n) };
}

// Runs. Today and this week still to come never break one.
export function runs(logs, date) {
  const days = new Set(logs.filter(l => (isWork(l) && l.items.some(i => i.done?.length)) || l.type === 'gym').map(l => l.date)), weeks = new Set([...days].map(monday));
  let d = days.has(date) ? date : addDays(date, -1), w = weeks.has(monday(date)) ? monday(date) : addDays(monday(date), -7), nd = 0, nw = 0;
  for (; days.has(d); d = addDays(d, -1)) nd++; for (; weeks.has(w); w = addDays(w, -7)) nw++;
  return { days: nd, weeks: nw };
}

const num = n => n.toLocaleString('en-GB');
export function milestones(logs, date) {
  const all = work(logs), out = [], nth = n => all[n - 1]?.date || null, dates = [...new Set(all.map(l => l.date))], kg = all.map(l => lifted(l)), did = id => sets(logs, x => x === id);
  const span = all.length ? between(all[0].date, date) + 1 : 1, pace = Math.max(.5, all.length / Math.max(3, span)); // sessions a day
  const add = (id, name, got, have, want, togo, wait = Infinity) => out.push({ id, name, date: got, have: Math.min(have, want), want, togo, wait });
  const count = (n, have, one, many) => `${num(n - have)} ${n - have === 1 ? one : many} to go`;
  add('first', 'First session', nth(1), all.length, 1, 'Ready when you are', 0);
  add('week', 'First week trained', dates[6] || null, dates.length, 7, count(7, Math.min(7, dates.length), 'day', 'days'), 7 - dates.length);
  const bell = all.filter(l => l.bell && l.items.some(i => EX[i.ex]?.bell && i.done?.length));
  add('bell', 'First kettlebell session', bell[0]?.date || null, 0, 1, 'When it arrives');
  const lifts = [...new Set(did('deadlift').map(s => s.date))], swings = did('swing')[0]?.date, open = swings || (lifts.length > 4 ? lifts.find(d => swingReady(state(logs, addDays(d, 1)), addDays(d, 1))) : null), good = open ? 5 : lifts.length ? Math.min(4, state(logs, addDays(date, 1)).good.deadlift || 0) : 0;
  add('swing', 'Swings unlocked', open || null, good, 5, `${5 - good} good deadlift ${5 - good === 1 ? 'session' : 'sessions'} to go`, lifts.length ? (5 - good) * 3 : Infinity);
  const inc = state(logs, addDays(date, 1)).t.incline, far = did('incline').length ? Math.max(.05, Math.min(.95, (inc.sets > 3 ? 1 : (inc.reps - EX.incline.lo) / (EX.incline.hi - EX.incline.lo)))) : 0;
  add('pushup', 'First full push-ups', did('pushup')[0]?.date || null, far, 1, `When incline push-ups reach 3 × ${EX.incline.hi}`, far ? 3 + (EX.incline.hi - inc.reps) * 2 : Infinity);
  let sum = 0; const total = Math.round(kg.reduce((a, b) => a + b, 0)), when = n => { sum = 0; for (let i = 0; i < all.length; i++) if ((sum += kg[i]) >= n) return all[i].date; return null; };
  for (const n of [1000, 10000, 50000, 100000]) add('kg' + n, `${num(n)} kg moved`, when(n), total, n, `${num(Math.max(0, n - total))} kg to go`, total ? (n - total) / (total / Math.max(3, span)) : Infinity);
  for (const n of [25, 50, 100, 200, 365]) add('s' + n, `${n} sessions`, nth(n), all.length, n, count(n, Math.min(n, all.length), 'session', 'sessions'), (n - all.length) / pace);
  const done = out.filter(m => m.date).sort((a, b) => b.date.localeCompare(a.date)), rest = out.filter(m => !m.date);
  return { done, next: [...rest].sort((a, b) => a.wait - b.wait || b.have / b.want - a.have / a.want)[0] || null, rest };
}
export const reached = (logs, rec) => { const a = new Set(milestones(logs.filter(l => l !== rec && !(l.date === rec.date && l.slot === rec.slot && isWork(l))), rec.date).done.map(m => m.id)); return milestones(logs, rec.date).done.filter(m => !a.has(m.id)); };

// The strength test. First on the next walking day, then every four weeks. Walking days keep him fresh for it.
export const TRIAL = { incline: 'Worktop push-ups', airsquat: 'Squats in a minute', plank: 'Longest plank' };
export const trials = logs => logs.filter(l => l.type === 'test' && l.moves && Object.keys(l.moves).length).sort((a, b) => a.date.localeCompare(b.date));
const walking = d => [0, 4].includes(day(d).getDay());
export const trialDue = (logs, date) => { const t = trials(logs).filter(x => x.date < date).at(-1); return walking(date) && !trials(logs).some(x => x.date === date) && (t ? between(t.date, date) >= 28 : work(logs).length > 0); };
// The day it comes up next: four weeks after the last one, or the first walking day after that.
export function trialNext(logs, date) {
  const t = trials(logs).at(-1); let d = t ? addDays(t.date, 28) : date; if (d < date) d = date;
  while (!walking(d) || d === t?.date) d = addDays(d, 1); return d;
}
