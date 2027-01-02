// The training screen. Everything it needs to pick up again lives in S.live, saved at every step.
// S.live.now = { mode, side, part, val, end, len }. record() strips it, so the log keeps its format.
// Hands-free (S.auto !== false): learn, ready, reps or hold, rest, next, all by the clock. Every screen that runs by itself has
// an outlined button. Yellow means the app is waiting for him. Time the app did not see him train is never logged.
import { EX } from './data.js';
import { amount, isWork, lifted, tune, newToBell } from './engine.js';
import { S, save, logs, put } from './store.js';
import { fresh as newBests, reached } from './stats.js';
import { tempo, act, canRest, follow, steady, bestText, TICK, mirror, $, all, on, esc, calm, clock, today, thisWeek, weekGoal, look, unlook, tally, cue, unlock, level, slide, open, close, sheet, guard, exercise } from './ui.js';

const CUE = {
  deadlift: 'Hips back, flat back, stand tall', swing: 'Snap your hips, loose arms', goblet: 'Chest up, heels down', row: 'Elbow to your back pocket',
  floorpress: 'Straight up, straight wrist', carrymarch: 'Stand tall, shoulders level', incline: 'Body in one straight line', pushup: 'Chest low, body straight',
  lunge: 'Step straight back, stay tall', bridge: 'Push through heels, squeeze', deadbug: 'Lower back stays on the floor', plank: 'Squeeze backside, breathe',
  sideplank: 'Hips up, one straight line', birddog: 'Reach long, hips level', march: 'Stand tall, land softly', airsquat: 'Heels down, chest up',
  hinge: 'Hips back, long flat back', catcow: 'Round up, then belly down', hipstretch: 'Squeeze backside, ease in', childpose: 'Sit back, breathe slowly',
  downdog: 'Hips high, bend your knees', walk: 'Brisk, but you can still talk',
  hamstring: 'Bent knee is fine, breathe out', figurefour: 'Ankle on thigh, draw it in', calf: 'Back heel down, lean in', chest: 'Shoulder down, turn away',
  squathold: 'Heels down, knees out', threadneedle: 'Arm under, shoulder down', cobra: 'Hips down, elbows bent', butterfly: 'Sit tall, let your knees sink',
};
const GET_READY = 3, SWAP = 8, AGAIN = 5, CHANGE = 8, LEARN = 15, TURN = 10;
const auto = () => S.auto !== false;
const root = $('#train');
let timer = null, lock = null, leaveTo = () => {}, armed = 0, beat = 0, drawn = '';
const L = () => S.live, item = () => L().items[L().i], n = () => L().now;
export const training = () => !root.hidden;

// Logs
export function record(l) {
  const { i, now, at, feel, notes, ...rec } = l;
  return { ...rec, items: l.items.filter(x => x.done.length || x.pain).map(({ aim, ...x }) => x), feel: feel || 'okay', notes: (notes || '').trim(), finished: at || new Date().toISOString() };
}
export function commit(l) { const r = record(l); if (!r.items.length) return false; put(`${l.date}-${l.slot}`, r); return true; }
// A session left open on another day is saved as it stands, never thrown away.
export function rescue() { if (S.live && S.live.date !== today() && !training()) { commit(S.live); S.live = null; save(); } }
// The number for his next set: the plan, or what he changed it to. A change lasts for the rest of that exercise today.
const aim = it => it.aim ?? it.target.reps;
const keep = () => { L().at = new Date().toISOString(); save(); };

async function awake() {
  // A long walk is done with the phone in a pocket, so let it lock.
  if (n()?.mode === 'hold' && n().val > 120) return sleep();
  try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch {}
}
const sleep = () => { lock?.release?.().catch(() => {}); lock = null; };

// untouched: the app opened itself after a reload, so nobody has said they are ready.
export function start(slot, plan, back, untouched) {
  leaveTo = back; unlock(); const d = today();
  if (!(L() && L().date === d && L().slot === slot)) {
    if (L()) commit(L());
    const s = plan[slot];
    S.live = { v: 1, date: d, slot, session: s.key, name: s.name, started: new Date().toISOString(), bell: S.hasBell ? S.bell : 0, ...(auto() ? { auto: true } : {}), i: 0, items: s.items.map(i => ({ ex: i.ex, target: { sets: i.sets, reps: i.reps }, rest: i.rest, warm: !!i.warm, done: [], effort: null, pain: '' })) };
  }
  const from = level(); document.body.classList.add('training'); root.hidden = false; scrollTo(0, 0); guard();
  root.innerHTML = `<div class="top"><button class="leave">Leave</button><div class="path" role="img"></div><button class="how">How to</button></div><div class="stage"></div><div class="floor"><div class="edge"></div><div class="in"></div></div>`;
  $('.leave', root).onclick = leave; $('.how', root).onclick = () => { halt(); exercise(n().mode === 'rest' ? (upNext() || item()).ex : shown(), () => training() && n()?.mode !== 'finish' && pose()); };
  if (n()) delete n().left;
  // A session left open in the first version has no `now`.
  if (!n()) { if (item() && ended(item())) L().i++; enter(); } else settle(untouched);
  slideOnce(from);
  beat = Date.now(); timer = setInterval(tick, 100); awake();
}
const slideOnce = from => slide(from, $('.floor', root));
function exit() { clearInterval(timer); timer = null; sleep(); unlook(); root.hidden = true; root.innerHTML = ''; document.body.classList.remove('training'); }
// Picks up a saved session in whichever way of training is switched on now.
function settle(untouched) {
  const m = n();
  if (m.mode === 'finish') return draw();
  if (!auto()) { if (m.mode === 'learn') delete m.end; else if (['reps', 'paused'].includes(m.mode) || (m.mode === 'ready' && EX[item().ex].kind !== 'hold')) return to('set', { side: EX[item().ex].kind === 'hold' ? m.side : 0, part: m.part, val: aim(item()) }); return draw(); }
  if (m.mode === 'learn') { if (untouched) delete m.end; else if (!m.end) Object.assign(m, { end: Date.now() + LEARN * 1000, len: LEARN }); return draw(); }
  if (m.mode === 'rest') { if (!m.end || m.end > Date.now() || asking()) return draw(); if (ended(item())) L().i++; return enter(false, untouched); }
  if (walking()) return draw();
  const o = { side: m.side || 0, part: m.part || 0, val: aim(item()) };
  return untouched ? to('paused', o) : getReady(AGAIN, o);
}
const walking = () => n()?.mode === 'hold' && n().val > 120;
// Stops anything that runs by itself. Rest may run on, because nothing is logged while he rests.
function halt() {
  if (!auto() || !training() || walking()) return; const m = n();
  if (m.mode === 'learn') { if (m.end) { delete m.end; keep(); draw(); } }
  else if (['ready', 'reps', 'hold'].includes(m.mode)) to('paused', { side: m.side, part: m.part, val: m.val });
}
export const hide = halt;
function resume() { const m = n(); if (auto() && m.mode === 'paused') getReady(AGAIN, { side: m.side, part: m.part, val: m.val }); }
export function wake() { if (training()) { awake(); tick(); } }

export function leave() {
  if (!L().items.some(i => i.done.length || i.pain)) { S.live = null; save(); return gone(); }
  halt(); open(`<h2>Stop here?</h2><button class="go">Keep going</button><button class="opt" data-l="later"><b>Leave for now</b><span class="soft">Carry on later today</span></button><button class="opt" data-l="end"><b>Finish early</b><span class="soft">Saves what you have done</span></button>`, 'small');
  $('.go', sheet).onclick = () => { close(); resume(); };
  on(sheet, '[data-l]', b => { close(); if (b.dataset.l === 'end') { L().i = L().items.length; finish(); } else { n().left = 1; save(); gone(); } });
}
const gone = () => { const from = level(); exit(); leaveTo(from); };

// Moving through the session
const to = (mode, o = {}) => { const from = level(); L().now = { mode, ...o }; keep(); draw(); slideOnce(from); };
const known = id => (S.taught || []).includes(id) || logs().some(l => isWork(l) && l.date !== today() && l.items.some(i => i.ex === id && i.done.length));
function enter(skipLearn, wait) {
  const l = L(); if (l.i >= l.items.length) return finish();
  const it = item(), o = { side: 0, part: 0, val: aim(it) };
  if (!skipLearn && !it.done.length && !known(it.ex)) return to('learn', auto() && !wait ? { end: Date.now() + LEARN * 1000, len: LEARN } : {});
  if (!auto()) return to('set', o);
  if (wait) return to('paused', o);
  getReady(skipLearn || it.done.length || !l.i ? AGAIN : CHANGE, o);
}
const getReady = (len, o) => { cue('ready'); to('ready', { ...o, end: Date.now() + len * 1000, len }); awake(); };
function begin() {
  const m = n(), e = EX[item().ex], o = { side: m.side, part: m.part, val: m.val }; cue('go');
  if (e.kind === 'hold') to('hold', { ...o, end: Date.now() + m.val * 1000, len: m.val });
  else { const t = tempo(item().ex), len = t.lead + t.rep * m.val; to('reps', { ...o, ...t, end: Date.now() + len * 1000, len }); }
  awake();
}
const rep = m => Math.max(0, Math.min(m.val, Math.floor((m.len - (m.end - Date.now()) / 1000 - m.lead) / m.rep) + 1));
// More or fewer reps while the set is running. The count carries on from where it is.
function change(d) {
  const m = n(), v = Math.max(1, rep(m), m.val + d), more = (v - m.val) * m.rep; if (v === m.val) return;
  item().aim = m.val = v; m.end += more * 1000; m.len += more; cue('tap'); keep(); draw();
}
// The set is done: counted to the end, or he said so.
function counted() {
  const m = n(); cue('end'); flash();
  if (EX[item().ex].swap && !m.side) return to('ready', { side: 1, part: m.val, val: m.val, end: Date.now() + SWAP * 1000, len: SWAP });
  did(m.val);
}
const learnt = () => { S.taught = [...new Set([...(S.taught || []), item().ex])]; enter(true); };
const upNext = () => { const l = L(), it = item(); return ended(it) ? l.items[l.i + 1] : it; };
const ended = it => it.done.length >= it.target.sets || !!it.pain;
const asking = () => rates(item()) && !item().effort;
// Hands-free asks after the first set, so the sets that are left can still be changed. It waits for an answer only after the last one.
const early = () => { const it = item(); return auto() && n().mode === 'rest' && !ended(it) && it.done.length > 0 && !it.effort && !it.warm && !EX[it.ex].easy && !it.pain; };
const rates = it => ended(it) && !it.warm && !EX[it.ex].easy && !it.pain;
function did(v) {
  const it = item(); it.done.push(v); cue('tap'); breathe();
}
function breathe() {
  const it = item(), next = upNext(), ask = asking();
  if (!next && !ask) { L().i++; return finish(); }
  if (!it.rest && !ask) { if (ended(it)) L().i++; return enter(); }
  // Warm-up moves and stretches run straight on: the get-ready is the rest.
  if (auto() && !ask && !it.pain && it.rest <= 8) { if (ended(it)) L().i++; return enter(); }
  const len = Math.max(it.rest || 0, it.pain ? 30 : 0);
  to('rest', next ? { end: Date.now() + len * 1000, len } : {});
}
function onward() { if (ended(item())) L().i++; if (!auto()) cue('go'); enter(); }
function undo() { const it = item(); if (it.pain) it.pain = ''; else it.done.pop(); it.effort = null; delete it.left; delete it.asked; enter(true); }
function skip() {
  const l = L(), name = EX[item().ex].name, i = l.i; l.i++; enter();
  toast(`Skipped ${name.toLowerCase()}`, () => { l.i = i; enter(true); });
}
function toast(text, back) {
  $('.toast', root)?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(text)}</span><button>Undo</button>`; root.append(t); $('button', t).onclick = () => { t.remove(); back(); }; setTimeout(() => t.remove(), 6000);
}

function tick() {
  // Hidden or asleep: nothing moves on. Back after a gap: stop and wait for him.
  if (auto() && document.hidden && !walking()) return;
  const gap = Date.now() - beat; beat = Date.now();
  if (!L() || !n()?.end) return; const away = auto() && gap > 5000; // less than that is a slow phone loading the 3D man
  if (away) halt();
  if (!n().end) return; const m = n(), late = Date.now() - m.end, left = Math.ceil(-late / 1000);
  if (left > 0) {
    // He rests first, then takes up the start of the next exercise.
    if (m.mode === 'rest' && auto() && canRest() && !m.turned && left <= TURN && upNext()) { m.turned = 1; keep(); pose(); }
    return paintTime(left);
  }
  // The last rep lands, he stops, then the screen moves on.
  if (m.mode === 'reps' && auto() && late < 500) return paintCount();
  if (auto()) {
    if (m.mode === 'learn') return learnt();
    if (m.mode === 'ready') return begin();
    if (m.mode === 'reps') return counted();
    if (m.mode === 'hold' && m.val > 120 && late > m.val * 1000) return to('paused', { side: m.side, part: m.part, val: m.val });
    if (m.mode === 'rest' && away && !sheet.open && !asking()) { if (ended(item())) L().i++; return enter(false, true); }
  }
  if (m.mode === 'ready') {
    // Closed or locked during the get-ready: wait for him instead of counting time he did not do.
    if (late > 2000) return to('set', { side: m.side, part: m.part, val: m.val });
    cue('go'); to('hold', { ...m, mode: 'hold', end: m.end + m.val * 1000, len: m.val }); awake();
  } else if (m.mode === 'hold') {
    if (late > Math.max(120, m.val) * 1000) return to('set', { side: m.side, part: m.part, val: m.val });
    held(m.val, late);
  } else if (m.mode === 'rest') {
    if (sheet.open) return; const it = item();
    if (rates(it) && !it.effort) { if (!m.over) { m.over = 1; m.turned = 1; cue(auto() ? 'ready' : 'end'); draw(); } return; }
    onward();
  }
}
function held(got) {
  const m = n(), it = item(); cue('end'); flash();
  if (EX[it.ex].sides > 1 && !m.side) return to('ready', { side: 1, part: got, val: aim(it), end: Date.now() + SWAP * 1000, len: SWAP });
  did(EX[it.ex].sides > 1 ? Math.min(m.part, got) : got); awake();
}
const flash = () => { const f = $('.floor', root); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); };

// Drawing
const resting = () => n().mode === 'rest' && auto() && canRest() && !(n().turned && upNext());
const shown = () => { const l = L(); return (n().mode === 'rest' && !resting() && upNext() || l.items[Math.min(l.i, l.items.length - 1)]).ex; };
const restage = () => { if (training() && n()?.mode !== 'finish') look($('.stage', root), shown(), { controls: true }); };
function pose() {
  restage(); const l = L(), m = n(), key = `${l.i}/${item()?.done.length}/${m.side || 0}/${m.end || 0}`; mirror(!!m.side && m.mode !== 'rest');
  const began = () => performance.now() + m.end - m.len * 1000 - Date.now();
  if (!auto() || m.mode === 'learn') act('loop');
  else if (m.mode === 'reps') act('reps', key, m.val, began());
  else if (m.mode === 'hold') act('hold', key, m.val);
  else if (resting()) act('rest', String(l.i));
  else act('ready', shown() + (m.side || 0));
  if (m.mode !== 'reps') steady();
}
const quiet = list => `<div class="quiets">${list.filter(Boolean).map(([id, t]) => `<button data-q="${id}">${t}</button>`).join('')}</div>`;
function paintTime(left) {
  if (n().mode === 'reps') return paintCount();
  if (n().mode === 'ready' && auto() && left < 4 && n().said !== left) { n().said = left; cue('tick'); }
  const o = $('output', root); if (o && o.textContent !== clock(left)) o.textContent = clock(left);
  const b = $('.edge i', root); if (b) b.style.transform = `scaleX(${Math.max(0, (n().end - Date.now()) / 1000 / n().len)})`;
}
function paintCount() {
  const m = n(), gone = m.len - (m.end - Date.now()) / 1000 - m.lead, k = rep(m), o = $('output', root);
  follow(gone + m.lead, m.rep, m.lead);
  if (o && o.textContent !== String(k)) {
    const first = !o.textContent; o.textContent = k; if (k > 1) cue('tick');
    if (!first && !calm()) o.animate([{ transform: 'translateY(.1em) scale(.94)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,1.3,.4,1)' });
  }
  all('.edge i', root).forEach((b, i) => b.style.transform = `scaleX(${Math.max(0, Math.min(1, gone / m.rep - i))})`);
}
const edge = count => { $('.edge', root).innerHTML = '<s><i></i></s>'.repeat(count); };
function draw() {
  if (n().mode === 'finish') return drawFinish();
  const l = L(), m = n(), it = item(), e = EX[it.ex], hold = e.kind === 'hold', two = e.sides > 1, sets = it.target.sets, k = Math.min(it.done.length + 1, sets);
  root.className = `${m.mode}${auto() ? ' auto' : ''}`; pose();
  const path = $('.path', root); path.setAttribute('aria-label', `Exercise ${l.i + 1} of ${l.items.length}`);
  path.innerHTML = l.items.map((x, i) => `<i class="${i < l.i || (i === l.i && m.mode === 'rest' && ended(x)) ? 'y' : i === l.i ? 'now' : ''}"></i>`).join('');
  const box = $('.in', root);
  // Name and cue on the left, chalk marks and set number on the right.
  const top = (name, line, marks, note) => `<div class="head"><div><h1${name.length > 18 ? ' class="long"' : ''}>${name}</h1>${marks}</div><div><p>${line}</p><p class="note">${note}</p></div></div>`;
  const head = top(e.name, CUE[it.ex] || '', sets > 1 ? tally(it.done.length, sets) : '', sets > 1 ? `Set ${k} of ${sets}` : it.warm ? 'Warm-up' : '');
  const side = two && hold ? (m.side ? ', left side' : ', right side') : '';
  if (auto()) drawAuto(box, head, top);
  else if (m.mode === 'learn') {
    box.innerHTML = `<h1>${e.name}</h1><ol class="steps">${e.how.map(h => `<li>${h}</li>`).join('')}</ol><button class="go">Got it</button>`;
    $('.go', box).onclick = learnt;
  } else if (m.mode === 'set') {
    box.innerHTML = `${head}<div class="count">${hold ? '' : '<button data-d="-1" aria-label="One less">−</button>'}<div><output>${clock(m.val)}</output><span>${hold ? (m.val > 120 ? 'minutes' : 'seconds') + side : two ? 'reps each side' : 'reps'}</span></div>${hold ? '' : '<button data-d="1" aria-label="One more">+</button>'}</div>
      <button class="go">${hold ? (m.side ? 'Start left side' : 'Start') : 'Done'}</button>${quiet([['skip', 'Skip'], ['hurt', 'It hurts']])}`;
    on(box, '[data-d]', b => { m.val = Math.max(0, m.val + +b.dataset.d); if (m.val >= it.target.reps) it.aim = m.val; else delete it.aim; $('output', box).textContent = m.val; keep(); });
    $('.go', box).onclick = () => { unlock(); hold ? to('ready', { side: m.side, part: m.part, val: aim(it), end: Date.now() + GET_READY * 1000, len: GET_READY }) : did(m.val); };
  } else if (m.mode === 'ready' || m.mode === 'hold') {
    const r = m.mode === 'ready', long = m.val > 120; armed = 0;
    box.innerHTML = `${head}<div class="count"><div><output></output><span>${r ? (m.side ? 'Swap to your left side' : 'Get ready') : (long ? 'minutes' : 'seconds') + side}</span></div></div>
      <button class="${r ? 'go' : 'plain'}">${r ? 'Go now' : 'Stop'}</button>${quiet([['hurt', 'It hurts']])}`;
    $('.go,.plain', box).onclick = ev => {
      if (r) { m.end = Date.now(); return tick(); }
      if (long && Date.now() - armed > 3000) { armed = Date.now(); const b = ev.currentTarget; b.textContent = 'Tap again to stop'; setTimeout(() => b.textContent = 'Stop', 3000); return; }
      held(Math.max(0, m.val - Math.ceil((m.end - Date.now()) / 1000)));
    };
  } else if (m.mode === 'rest') {
    const next = upNext(), ask = rates(it) && !it.effort, same = next === it, last = it.done.at(-1);
    const what = !next ? 'That was the last one' : same ? `Next: set ${it.done.length + 1} of ${sets}` : `Next: ${EX[next.ex].name.toLowerCase()}`;
    box.innerHTML = `${top(it.pain ? 'Noted' : m.end && !m.over ? 'Rest' : 'Well done', it.pain && !it.warm ? 'You will not see this one for a few days.' : what, sets > 1 ? tally(it.done.length, sets, it.pain || !m.end || m.seen ? -1 : it.done.length - 1) : '', it.pain ? '' : `${clock(last)} ${hold ? last > 120 ? 'min' : 'sec' : last === 1 ? 'rep' : 'reps'}`)}
      <div class="count${ask ? ' small' : ''}"><div>${m.end && !m.over ? `<output></output>${ask ? '' : '<span>seconds</span>'}` : ''}</div></div>
      ${ask ? `<p class="ask">${e.kind === 'hold' ? `${e.name}: how many seconds longer could you have held it?` : `${e.name}: how many more could you have done?`}</p><div class="five">${[0, 1, 2, 3, 4].map(n => `<button data-left="${n}">${e.kind === 'hold' ? n * 5 : n}${n === 4 ? '+' : ''}</button>`).join('')}</div>` : `<button class="go">${next ? same ? 'Start next set' : 'Start next' : 'Finish'}</button>`}
      ${quiet([['undo', 'Undo'], m.end && !ask && ['more', '+15 seconds'], !it.pain && ['hurt', 'It hurt']])}`;
    on(box, '[data-left]', b => { it.left = +b.dataset.left; it.effort = it.left > 3 ? 'easy' : it.left > 1 ? 'right' : 'hard'; cue('tap'); if (!next || m.over) return onward(); keep(); draw(); });
    if ($('.go', box)) $('.go', box).onclick = onward;
    m.seen = 1;
  }
  const q = { skip, undo, go: onward, hurt: pain, more: () => { m.end += 15000; m.len += 15; keep(); tick(); }, pause: halt, wait: halt };
  on(box, '[data-q]', b => q[b.dataset.q]());
  if (document.activeElement === document.body) $('.go,.plain', box)?.focus({ preventScroll: true });
  edge(m.mode === 'reps' ? m.val : 1); $('.edge', root).hidden = !m.end;
  const c = $('.count', box); if (c && drawn !== m.mode + l.i && !calm()) c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
  drawn = m.mode + l.i;
  if (m.end) paintTime(Math.max(0, Math.ceil((m.end - Date.now()) / 1000)));
}

// Hands-free screens. One shape for all of them, so only the number and the label change.
function drawAuto(box, head, top) {
  const l = L(), m = n(), it = item(), e = EX[it.ex], hold = e.kind === 'hold', long = hold && m.val > 120, sets = it.target.sets, turns = e.sides > 1 && (hold || e.swap);
  const controls = quiet([m.mode !== 'paused' && !long && ['pause', 'Pause'], ['skip', 'Skip'], ['hurt', 'It hurts']]);
  const panel = (label, button, waits) => { box.innerHTML = `${head}<div class="count"><div><output></output><span>${label}</span></div></div><button class="${waits ? 'go' : 'plain'}">${button}</button>${controls}`; return $('.go,.plain', box); };
  const whole = `${clock(m.val)} ${long ? 'minutes' : hold ? 'seconds' : m.val === 1 ? 'rep' : 'reps'}${e.sides > 1 ? ' each side' : ''}`, side = turns ? (m.side ? ', left side' : ', right side') : '';
  if (m.mode === 'learn') {
    box.innerHTML = `<div class="head"><div><h1>${e.name}</h1>${m.end ? '<output class="mini"></output>' : ''}</div></div><ol class="steps">${e.how.map(h => `<li>${h}</li>`).join('')}</ol><button class="${m.end ? 'plain' : 'go'}">${m.end ? 'Start now' : 'Start'}</button>${quiet([m.end && ['wait', 'Wait'], ['skip', 'Skip']])}`;
    $('.go,.plain', box).onclick = learnt;
  } else if (m.mode === 'ready') panel(!m.side ? `Get ready for ${whole}` : e.swap || e.bell ? 'Change hands' : 'Now your left side', 'Start now').onclick = begin;
  else if (m.mode === 'paused') { panel((turns ? `${whole.replace(' each side', '')}${side}` : whole), 'Carry on', true).onclick = () => { unlock(); resume(); }; const o = $('output', box); o.textContent = 'Paused'; o.className = 'word'; }
  else if (m.mode === 'reps') { panel(`of ${m.val}${e.sides > 1 && !turns ? ' each side' : side}`, 'Done').onclick = counted; $('output', box).textContent = '';
    // Both sides get the same number, so it can only change on the first.
    if (!m.side) { $('.count', box).insertAdjacentHTML('afterbegin', '<button data-r="-1" aria-label="One rep fewer">−</button>'); $('.count', box).insertAdjacentHTML('beforeend', '<button data-r="1" aria-label="One rep more">+</button>'); on(box, '[data-r]', b => change(+b.dataset.r)); } }
  else if (m.mode === 'hold') {
    armed = 0; const b = panel((long ? 'minutes' : 'seconds') + side, 'Stop');
    b.onclick = () => {
      if (long && Date.now() - armed > 3000) { armed = Date.now(); b.textContent = 'Tap again to stop'; setTimeout(() => b.textContent = 'Stop', 3000); return; }
      held(Math.max(0, m.val - Math.ceil((m.end - Date.now()) / 1000)));
    };
  } else if (m.mode === 'rest') {
    const next = upNext(), same = next === it, ask = asking() || early(), last = it.done.length - 1, more = same && !it.pain && it.target.reps <= 120, by = it.asked === it.done.length ? aim(it) - it.done[last] : 0, unit = hold ? more ? 'last set' : 'seconds' : e.sides > 1 ? more ? 'last set' : 'each side' : more ? 'last set' : 'reps done', step = hold ? e.step : 1;
    const what = it.pain && !it.warm ? 'You will not see this one for a few days.' : !next ? 'That was the last one' : same ? `Next: set ${it.done.length + 1} of ${sets}${by ? `, ${Math.abs(by)} ${hold ? 'sec ' : ''}${by > 0 ? 'more' : 'fewer'}` : ''}` : `Next: ${EX[next.ex].name.toLowerCase()}`;
    box.innerHTML = `${top(it.pain ? 'Noted' : m.end && !m.over ? 'Rest' : 'Well done', what, sets > 1 ? tally(it.done.length, sets, it.pain || m.seen ? -1 : last) : '', '')}
      <div class="count split"><div>${m.end && !m.over ? '<output></output>' : ''}</div>${last >= 0 && !it.pain ? `<div class="nums">${more && !ask ? `<div class="did next"><button data-n="${-step}" aria-label="Fewer in the next set">−</button><p><b>${aim(it)}</b><span>next set</span></p><button data-n="${step}" aria-label="More in the next set">+</button></div>` : ''}<div class="did"><button data-d="${-step}" aria-label="Did fewer">−</button><p><b>${it.done[last]}</b><span>${unit}</span></p><button data-d="${step}" aria-label="Did more">+</button></div></div>` : ''}</div>
      ${ask ? `<p class="ask">${hold ? 'How many seconds more could you hold?' : 'How many more could you have done?'}</p><div class="five">${[0, 1, 2, 3, 4].map(k => `<button data-left="${k}">${hold ? k * 5 : k}${k === 4 ? '+' : ''}</button>`).join('')}</div>` : `<button class="${next ? 'plain' : 'go'}">${next ? 'Skip rest' : 'Finish'}</button>`}
      ${quiet([it.pain && ['undo', 'Undo'], ask && same && ['go', 'Skip rest'], m.end && !m.over && ['more', '+15 seconds'], !it.pain && ['hurt', 'It hurt']])}`;
    on(box, '[data-d]', b => { it.done[last] = Math.max(0, it.done[last] + +b.dataset.d); $('.did:not(.next) b', box).textContent = it.done[last]; cue('tap'); keep(); });
    on(box, '[data-n]', b => { it.aim = Math.max(step, aim(it) + +b.dataset.n); $('.next b', box).textContent = it.aim; cue('tap'); keep(); });
    on(box, '[data-left]', b => { it.left = +b.dataset.left; it.effort = it.left > 3 ? 'easy' : it.left > 1 ? 'right' : 'hard'; it.asked = it.done.length; cue('tap'); if (!next || m.over) return onward();
      if (same) it.aim = tune(it.ex, it.done[last], it.left, newToBell(logs(), today()));
      keep(); draw(); if (same && !calm()) $('.next b', box)?.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.3,.4,1)' }); });
    if ($('.go,.plain', box)) $('.go,.plain', box).onclick = onward;
    m.seen = 1;
  }
}

function pain() {
  halt();
  const it = item();
  open(`<h2>Where does it hurt?</h2><p>Tired muscles are fine. Sharp or joint pain is not, so this exercise stops here.</p><div class="where">${['Lower back', 'Shoulder', 'Elbow or wrist', 'Knee', 'Hip', 'Somewhere else'].map(x => `<button data-p="${x.toLowerCase()}">${x}</button>`).join('')}</div><p class="bad">Chest pain, fainting or bad breathlessness: stop and call 999.</p><button class="plain">Go back</button>`, 'small');
  on(sheet, '[data-p]', b => {
    it.pain = b.dataset.p; it.effort = null; delete it.left;
    close(); breathe();
  });
  $('.plain', sheet).onclick = close;
}

function finish() {
  // The rules skip warm-up moves, so any pain there goes in the note where the coach will read it.
  for (const x of L().items) { const t = `${EX[x.ex].name} hurt in the warm-up: ${x.pain}.`; if (x.warm && x.pain && !(L().notes || '').includes(t)) L().notes = `${L().notes || ''} ${t}`.trim(); }
  L().now = { mode: 'finish' }; keep();
  if (!commit(L())) { S.live = null; save(); return gone(); }
  cue('end'); const from = level(); drawFinish(true); slideOnce(from);
}
function drawFinish(fresh) {
  const l = L(), r = record(l), k = thisWeek(), kg = lifted(r), sets = r.items.filter(i => !i.warm).reduce((a, i) => a + i.done.length, 0), min = Math.round((new Date(r.finished) - new Date(r.started)) / 6e4), feel = l.feel || 'okay';
  const won = newBests(logs(), r).map(b => `<b>${EX[b.id].name}</b> best yet: ${bestText(b)}`), marks = reached(logs(), r).map(m => `<b>${m.name}</b>`);
  const more = [...marks, ...won], news = more.slice(0, more.length > 3 ? 2 : 3); if (more.length > 3) news.push(`and ${more.length - 2} more on Progress`);
  unlook(); root.className = 'finish';
  $('.in', root).innerHTML = `<div class="won">${tally(k, weekGoal(), fresh ? k - 1 : -1)}<h1>Session done</h1><p>${l.name}: ${[sets > 1 ? `${sets} sets` : '', min > 0 && min < 90 ? `${min} ${min === 1 ? 'minute' : 'minutes'}` : '', kg ? `${kg.toLocaleString('en-GB')} kg lifted` : ''].filter(Boolean).join(', ')}. Session ${k} of 14 this week.</p>${news.length ? `<ul class="news">${news.map(t => `<li>${TICK}<span>${t}</span></li>`).join('')}</ul>` : ''}</div>
    <p class="ask" id="fq">How do you feel?</p><div class="three even" role="group" aria-labelledby="fq">${[['fresh', 'Fresh'], ['okay', 'Okay'], ['tired', 'Wiped out']].map(([v, t]) => `<button data-f="${v}" aria-pressed="${v === feel}">${t}</button>`).join('')}</div>
    <details${l.notes ? ' open' : ''}><summary>Add a note for your coach</summary><textarea id="note" aria-label="Note for your coach" maxlength="600" rows="2">${esc(l.notes)}</textarea></details>
    <button class="go">Save session</button>`;
  $('.edge', root).hidden = true;
  on(root, '[data-f]', b => { l.feel = b.dataset.f; save(); all('[data-f]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#note').oninput = e => { l.notes = e.target.value; save(); };
  $('.in .go', root).onclick = () => { commit(l); S.live = null; save(); gone(); };
}
