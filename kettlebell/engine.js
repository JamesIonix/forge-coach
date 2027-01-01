// Coaching rules. A pure function of the training log, so the phone and the morning check always agree.
import { EX, SESSIONS, WEEK, WARM } from './data.js';
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
export const between = (a, b) => Math.round((day(b) - day(a)) / 864e5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const active = (o, date) => (!o.from || o.from <= date) && (!o.until || date <= o.until);
export const isWork = l => l && l.date && Array.isArray(l.items);
export const order = (a, b) => (a.date + a.slot).localeCompare(b.date + b.slot);

export function judge(ex, item) {
  // up2, up, hold, down or pain for one exercise in one session
  if (item.pain) return 'pain';
  const want = item.target.sets * item.target.reps, got = item.done.reduce((a, b) => a + b, 0);
  if (got < want * 0.8) return 'down';
  if (got < want || item.effort === 'hard') return 'hold';
  return item.effort === 'easy' ? 'up2' : 'up';
}
// During a session: the number for the sets that are left, from how many more he says he could have done.
// 4 or more: 3 up. 3: 2 up. 2: 1 up. 1: the same. 0: 1 down. The bell goes up by 1 at most until he has used it for two weeks.
export function tune(ex, did, left, careful) {
  const e = EX[ex], by = Math.min([-1, 0, 1, 2, 3][left], e.bell && careful ? 1 : 3) * e.step;
  return by > 0 ? Math.max(did, Math.min(e.hi, did + by)) : Math.max(1, did + by);
}
export const newToBell = (logs, date) => { const d = logs.filter(l => isWork(l) && l.bell && l.items.some(i => EX[i.ex]?.bell && i.done.length)).map(l => l.date).sort()[0]; return !d || between(d, date) < 14; };
function move(ex, t, v) {
  const e = EX[ex];
  if (v === 'up' || v === 'up2') {
    let reps = t.reps + e.step * (v === 'up2' ? 2 : 1);
    if (reps > e.hi) {
      if (t.reps < e.hi) reps = e.hi;
      else if (t.sets < e.max) return { sets: t.sets + 1, reps: e.lo };
      else return { ...t, topped: true };
    }
    return { sets: t.sets, reps };
  }
  if (v === 'down') return { sets: t.sets, reps: Math.max(Math.ceil(e.lo * 0.6), t.reps - e.step * 2) };
  return t;
}
export function state(logs, date) {
  const t = {}, pain = {}, good = {}, felt = {}, held = {}, notes = [];
  const past = logs.filter(l => isWork(l) && l.date < date).sort(order);
  let prev = null;
  for (const [id, e] of Object.entries(EX)) t[id] = { sets: e.start[0], reps: e.start[1] };
  // The same bodyweight moves are main work until the bell arrives.
  const rust = gap => { if (gap >= 5) for (const id in t) if (!EX[id].easy) { const k = gap >= 21 ? .6 : .8; t[id] = { sets: gap >= 21 ? EX[id].start[0] : t[id].sets, reps: Math.max(Math.ceil(EX[id].lo * .6), Math.round(t[id].reps * k)) }; } };
  const byDay = {}; past.forEach(l => (byDay[l.date] ||= []).push(l));
  const changed = (id, d, from, why) => { if (d === Object.keys(byDay).sort().at(-1) && (t[id].sets !== from.sets || t[id].reps !== from.reps)) notes.push({ ex: id, from, to: t[id], why }); };
  for (const d of Object.keys(byDay).sort()) {
    if (prev) rust(between(prev, d));
    const rank = { pain: 0, down: 1, hold: 2, up: 3, up2: 4 }, v = {};
    for (const l of byDay[d]) for (const it of l.items) {
      if (EX[it.ex]?.stretch && it.done.length && Math.min(...it.done) >= it.target.reps) { held[it.ex] = (held[it.ex] || 0) + 1; continue; }
      if (it.warm || !EX[it.ex] || EX[it.ex].easy) continue;
      if (!it.done.length && !it.pain) continue;
      const j = judge(it.ex, it);
      if (v[it.ex] === undefined || rank[j] < rank[v[it.ex].j]) v[it.ex] = { j, it };
    }
    for (const [id, { j, it }] of Object.entries(v)) {
      if (j === 'pain') { pain[id] = { date: d, where: it.pain }; good[id] = 0; t[id] = move(id, t[id], 'down'); continue; }
      if (j !== 'down' && it.effort !== 'hard') good[id] = (good[id] || 0) + 1;
      if (it.effort) felt[id] = it.effort;
      const before = t[id];
      // An easy day or a coach change never inflates the target.
      if (it.target.reps < before.reps && (j === 'up' || j === 'up2')) continue;
      // If he did more than the target, build from what he really did: his average set, but no more than two steps above his lowest.
      const e = EX[id], now = it.asked && it.asked < it.done.length ? it.done.slice(it.asked) : null;
      // The sets were already moved up during the session: next time starts where he got to, and at least a normal step up.
      if (now && (j === 'up' || j === 'up2') && before.reps < e.hi) { t[id] = { sets: before.sets, reps: Math.min(e.hi, Math.max(before.reps + e.step * (j === 'up2' ? 2 : 1), Math.min(...now))) }; changed(id, d, before, j); continue; }
      const low = it.done.length >= it.target.sets ? Math.min(Math.min(...it.done) + 2 * e.step, Math.floor(it.done.reduce((a, b) => a + b, 0) / it.done.length)) : 0;
      const from = j === 'up' || j === 'up2' ? { ...before, reps: Math.max(before.reps, Math.min(low, e.hi, before.reps + 6 * e.step)) } : before;
      t[id] = move(id, from, j === 'up2' && it.target.sets < before.sets ? 'up' : j);
      changed(id, d, before, j);
    }
    prev = d;
  }
  if (prev) rust(between(prev, date));
  for (const [id, n] of Object.entries(held)) t[id] = { sets: 1, reps: Math.min(EX[id].hi, EX[id].start[1] + 5 * Math.floor(n / 2)) };
  return { t, pain, good, felt, last: prev, first: past[0]?.date || null, changes: notes, past };
}
const hurtBack = (s, date) => ['deadlift', 'swing'].some(id => s.pain[id] && between(s.pain[id].date, date) < 14);
export const swingReady = (s, date) => (s.good.deadlift || 0) >= 5 && !hurtBack(s, date);
export const pushReady = s => s.t.incline.sets >= 3 && s.t.incline.reps >= EX.incline.hi || s.t.incline.sets > 3;

export function planDay(logs, date, opt = {}) {
  const { bell = 20, overrides = [], gym = false } = opt;
  const s = state(logs, date), ov = overrides.filter(o => active(o, date)), why = [];
  const weekNo = s.first ? Math.floor(between(s.first, date) / 7) : 0;
  const lastDay = s.past.filter(l => l.date === s.last), rated = lastDay.flatMap(l => l.items).filter(i => i.effort);
  const tired = lastDay.length && between(s.last, date) <= 2 && (lastDay.filter(l => l.feel === 'tired').length >= 1 || (rated.length >= 3 && rated.filter(i => i.effort === 'hard').length / rated.length > .6));
  const deload = weekNo % 4 === 3;
  const easy = tired || deload || ov.some(o => o.action === 'easy');
  if (deload) why.push('Easier week. Every fourth week drops a set so you recover and grow.');
  else if (tired) why.push('One set less today, because the last session took a lot out of you.');
  if (s.last && between(s.last, date) >= 5) why.push(`Eased back in after ${between(s.last, date)} days off.`);
  let [am, pm] = WEEK[day(date).getDay()];
  if (gym) { am = 'stretch'; pm = 'stretch'; why.push('Gym day, so both sessions here are stretching.'); }
  if (ov.some(o => o.action === 'rest')) { am = 'walk'; pm = 'stretch'; }
  const pick = raw => {
    let id = raw === 'hinge*' ? (swingReady(s, date) ? 'swing' : 'deadlift') : raw === 'push*' ? (pushReady(s) ? 'pushup' : 'incline') : raw;
    for (let i = 0; i < 4; i++) {
      const o = ov.find(o => o.ex === id && (o.action === 'swap' || o.action === 'block'));
      const p = s.pain[id];
      if (o) id = o.to || EX[id].alt || id;
      else if (p && between(p.date, date) < 4) { why.push(`${EX[id].name} is out until ${addDays(p.date, 4).slice(8)}/${addDays(p.date, 4).slice(5, 7)} because it hurt.`); id = EX[id].alt; }
      else if (EX[id].bell && !bell && EX[id].noBell) id = EX[id].noBell;
      else break;
    }
    return id;
  };
  const build = (key, slot) => {
    const S = SESSIONS[key], items = [];
    if (S.warm) for (const [ex, sets, reps] of WARM) items.push({ ex, sets, reps, warm: true, rest: 5 });
    const used = new Set();
    for (const raw of S.items) {
      const id = pick(raw); if (!id || used.has(id)) continue; used.add(id);
      let { sets, reps } = s.t[id];
      if (['airsquat', 'hinge'].includes(id)) sets = Math.max(3, sets);
      const o = ov.find(o => o.ex === id && o.action === 'set'); if (o) { sets = o.sets ?? sets; reps = o.reps ?? reps; }
      if (easy && !EX[id].easy) sets = Math.max(2, sets - 1);
      items.push({ ex: id, sets, reps, rest: o?.rest ?? restFor(id, s.felt[id]) });
    }
    for (const id of S.cool || []) if (!ov.some(o => o.ex === id && o.action === 'block')) items.push({ ex: id, sets: 1, reps: s.t[id].reps, rest: 8, cool: true });
    fit(items, s.felt, easy);
    return { slot, key, name: S.name, items, minutes: Math.round(seconds(items) / 60) };
  };
  return { date, am: build(am, 'am'), pm: build(pm, 'pm'), why: [...new Set(why)], changes: s.changes, week: weekNo + 1, easy: !!easy, state: s };
}
const work = i => i.sets * i.reps * EX[i.ex].sides * (EX[i.ex].kind === 'hold' ? 1 : EX[i.ex].sec);
export const seconds = items => items.reduce((a, i) => a + work(i) + i.sets * ((i.rest || 0) + (i.ex === 'walk' ? 0 : 5)), 0);
// Rest follows how the exercise felt last time. Lifting the bell gets longer than bodyweight.
export function restFor(id, felt) {
  const x = EX[id]; if (id === 'walk') return 0; if (x.easy) return 8;
  return (x.bell ? { easy: 45, right: 75, hard: 105 } : { easy: 30, right: 45, hard: 75 })[felt] || (x.bell ? 75 : 45);
}
function fit(items, felt, light) {
  // At most about 20 minutes. Spare time goes on more stretching, then on a set of what felt easy, never on sitting about.
  const long = () => seconds(items), main = items.filter(i => !i.warm && !i.cool && !EX[i.ex].easy), cool = items.filter(i => i.cool);
  if (items[0].ex === 'walk') return;
  for (let n = 0; n < 40 && long() > 1290; n++) { const big = main.filter(i => i.sets > 2).sort((a, b) => work(b) - work(a))[0]; if (!big) break; big.sets--; }
  while (long() > 1290 && cool.length > 1) items.splice(items.indexOf(cool.pop()), 1);
  const room = i => long() + work(i) / i.sets + i.rest + 5 <= 1230;
  for (const i of cool) if (room(i)) i.sets = 2;
  if (!light) for (const i of main) if (i.sets < 4 && !EX[i.ex].bell && felt[i.ex] === 'easy' && room(i)) i.sets++;
  if (!main.length) for (const i of cool) if (room(i)) i.sets = 3;
}
export const amount = (id, sets, reps) => { const e = EX[id]; if (id === 'walk') return '20 minutes'; const u = e.kind === 'hold' ? ' sec' : ''; return `${sets > 1 ? sets + ' × ' : ''}${reps}${u || (sets > 1 ? '' : ' reps')}${e.sides > 1 ? ' each side' : ''}`; };
export const lifted = l => isWork(l) ? l.items.reduce((a, i) => a + (EX[i.ex]?.bell && EX[i.ex].kind === 'reps' ? i.done.reduce((p, q) => p + q, 0) * EX[i.ex].sides * (l.bell || 0) : 0), 0) : 0;
