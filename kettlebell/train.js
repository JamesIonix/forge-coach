// The training screen. Everything it needs to pick up again lives in S.live, saved at every step.
// S.live.now = { mode, side, part, val, end, len }. record() strips it, so the log keeps its format.
import { EX } from './data.js';
import { amount, isWork, lifted } from './engine.js';
import { S, save, logs, put } from './store.js';
import { $, all, on, esc, clock, today, thisWeek, look, unlook, tally, cue, unlock, level, slide, open, close, sheet, guard, exercise } from './ui.js';

const CUE = {
  deadlift: 'Hips back, flat back, stand tall', swing: 'Snap your hips, loose arms', goblet: 'Chest up, heels down', row: 'Elbow to your back pocket',
  floorpress: 'Straight up, straight wrist', carrymarch: 'Stand tall, shoulders level', incline: 'Body in one straight line', pushup: 'Chest low, body straight',
  lunge: 'Step straight back, stay tall', bridge: 'Push through your heels, squeeze', deadbug: 'Lower back stays on the floor', plank: 'Squeeze your backside, breathe',
  sideplank: 'Hips up, one straight line', birddog: 'Reach long, hips level', march: 'Stand tall, land softly', airsquat: 'Heels down, chest up',
  hinge: 'Hips back, long flat back', catcow: 'Round up, then belly down', hipstretch: 'Squeeze your backside, ease in', childpose: 'Sit back, breathe slowly',
  downdog: 'Hips high, bend your knees', walk: 'Brisk, but you can still talk',
};
const GET_READY = 3, SWAP = 8;
const root = $('#train');
let timer = null, lock = null, leaveTo = () => {}, armed = 0;
const L = () => S.live, item = () => L().items[L().i], n = () => L().now;
export const training = () => !root.hidden;

// Logs
export function record(l) {
  const { i, now, at, feel, notes, ...rec } = l;
  return { ...rec, items: l.items.filter(x => x.done.length || x.pain), feel: feel || 'okay', notes: (notes || '').trim(), finished: at || new Date().toISOString() };
}
export function commit(l) { const r = record(l); if (!r.items.length) return false; put(`${l.date}-${l.slot}`, r); return true; }
// A session left open on another day is saved as it stands, never thrown away.
export function rescue() { if (S.live && S.live.date !== today() && !training()) { commit(S.live); S.live = null; save(); } }
const keep = () => { L().at = new Date().toISOString(); save(); };

async function awake() {
  // A long walk is done with the phone in a pocket, so let it lock.
  if (n()?.mode === 'hold' && n().val > 120) return sleep();
  try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch {}
}
const sleep = () => { lock?.release?.().catch(() => {}); lock = null; };

export function start(slot, plan, back) {
  leaveTo = back; unlock(); const d = today();
  if (!(L() && L().date === d && L().slot === slot)) {
    if (L()) commit(L());
    const s = plan[slot];
    S.live = { v: 1, date: d, slot, session: s.key, name: s.name, started: new Date().toISOString(), bell: S.hasBell ? S.bell : 0, i: 0, items: s.items.map(i => ({ ex: i.ex, target: { sets: i.sets, reps: i.reps }, rest: i.rest, warm: !!i.warm, done: [], effort: null, pain: '' })) };
  }
  const from = level(); document.body.classList.add('training'); root.hidden = false; scrollTo(0, 0); guard();
  root.innerHTML = `<div class="top"><button class="leave">Leave</button><div class="path" role="img"></div><button class="how">How to</button></div><div class="stage"></div><div class="floor"><div class="edge"><i></i></div><div class="in"></div></div>`;
  $('.leave', root).onclick = leave; $('.how', root).onclick = () => exercise(shown(), restage);
  if (n()) delete n().left;
  // A session left open in the first version has no `now`.
  if (!n()) { if (item() && ended(item())) L().i++; enter(); } else draw();
  slideOnce(from);
  timer = setInterval(tick, 200); awake();
}
const slideOnce = from => slide(from, $('.floor', root));
function exit() { clearInterval(timer); timer = null; sleep(); unlook(); root.hidden = true; root.innerHTML = ''; document.body.classList.remove('training'); }
export function wake() { if (training()) { awake(); tick(); } }

export function leave() {
  if (!L().items.some(i => i.done.length || i.pain)) { S.live = null; save(); return gone(); }
  open(`<h2>Stop here?</h2><button class="go">Keep going</button><button class="opt" data-l="later"><b>Leave for now</b><span class="soft">Carry on later today</span></button><button class="opt" data-l="end"><b>Finish early</b><span class="soft">Saves what you have done</span></button>`, 'small');
  $('.go', sheet).onclick = close;
  on(sheet, '[data-l]', b => { close(); if (b.dataset.l === 'end') { L().i = L().items.length; finish(); } else { n().left = 1; save(); gone(); } });
}
const gone = () => { const from = level(); exit(); leaveTo(from); };

// Moving through the session
const to = (mode, o = {}) => { const from = level(); L().now = { mode, ...o }; keep(); draw(); slideOnce(from); };
const known = id => (S.taught || []).includes(id) || logs().some(l => isWork(l) && l.date !== today() && l.items.some(i => i.ex === id && i.done.length));
function enter(skipLearn) {
  const l = L(); if (l.i >= l.items.length) return finish();
  if (!skipLearn && !item().done.length && !known(item().ex)) return to('learn');
  to('set', { side: 0, part: 0, val: item().target.reps });
}
const upNext = () => { const l = L(), it = item(); return ended(it) ? l.items[l.i + 1] : it; };
const ended = it => it.done.length >= it.target.sets || !!it.pain;
const rates = it => ended(it) && !it.warm && !EX[it.ex].easy && !it.pain;
function did(v) {
  const it = item(); it.done.push(v); cue('tap'); breathe();
}
function breathe() {
  const it = item(), next = upNext(), ask = rates(it);
  if (!next && !ask) { L().i++; return finish(); }
  if (!it.rest && !ask) { if (ended(it)) L().i++; return enter(); }
  const len = Math.max(it.rest || 0, it.pain ? 30 : 0);
  to('rest', next ? { end: Date.now() + len * 1000, len } : {});
}
function onward() { if (ended(item())) L().i++; cue('go'); enter(); }
function undo() { const it = item(); if (it.pain) it.pain = ''; else it.done.pop(); it.effort = null; delete it.left; enter(true); }
function skip() {
  const l = L(), name = EX[item().ex].name, i = l.i; l.i++; enter();
  toast(`Skipped ${name.toLowerCase()}`, () => { l.i = i; enter(true); });
}
function toast(text, back) {
  $('.toast', root)?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<span>${esc(text)}</span><button>Undo</button>`; root.append(t); $('button', t).onclick = () => { t.remove(); back(); }; setTimeout(() => t.remove(), 6000);
}

function tick() {
  if (!L() || !n()?.end) return; const m = n(), late = Date.now() - m.end, left = Math.ceil(-late / 1000);
  if (left > 0) return paintTime(left);
  if (m.mode === 'ready') {
    // Closed or locked during the get-ready: wait for him instead of counting time he did not do.
    if (late > 2000) return to('set', { side: m.side, part: m.part, val: m.val });
    cue('go'); to('hold', { ...m, mode: 'hold', end: m.end + m.val * 1000, len: m.val }); awake();
  } else if (m.mode === 'hold') {
    if (late > Math.max(120, m.val) * 1000) return to('set', { side: m.side, part: m.part, val: m.val });
    held(m.val, late);
  } else if (m.mode === 'rest') {
    if (sheet.open) return; const it = item();
    if (rates(it) && !it.effort) { if (!m.over) { m.over = 1; cue('end'); draw(); } return; }
    onward();
  }
}
function held(got) {
  const m = n(), it = item(); cue('end'); flash();
  if (EX[it.ex].sides > 1 && !m.side) return to('ready', { side: 1, part: got, val: it.target.reps, end: Date.now() + SWAP * 1000, len: SWAP });
  did(EX[it.ex].sides > 1 ? Math.min(m.part, got) : got); awake();
}
const flash = () => { const f = $('.floor', root); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); };

// Drawing
const shown = () => { const l = L(); return (n().mode === 'rest' && upNext() || l.items[Math.min(l.i, l.items.length - 1)]).ex; };
const restage = () => { if (training() && n()?.mode !== 'finish') look($('.stage', root), shown(), { controls: true }); };
const quiet = list => `<div class="quiets">${list.filter(Boolean).map(([id, t]) => `<button data-q="${id}">${t}</button>`).join('')}</div>`;
function paintTime(left) {
  const o = $('output', root); if (o && o.textContent !== clock(left)) o.textContent = clock(left);
  const b = $('.edge i', root); if (b) b.style.transform = `scaleX(${Math.max(0, (n().end - Date.now()) / 1000 / n().len)})`;
}
function draw() {
  if (n().mode === 'finish') return drawFinish();
  const l = L(), m = n(), it = item(), e = EX[it.ex], hold = e.kind === 'hold', two = e.sides > 1, sets = it.target.sets, k = Math.min(it.done.length + 1, sets);
  root.className = m.mode; restage();
  const path = $('.path', root); path.setAttribute('aria-label', `Exercise ${l.i + 1} of ${l.items.length}`);
  path.innerHTML = l.items.map((x, i) => `<i class="${i < l.i || (i === l.i && m.mode === 'rest' && ended(x)) ? 'y' : i === l.i ? 'now' : ''}"></i>`).join('');
  const box = $('.in', root);
  // Name and cue on the left, chalk marks and set number on the right.
  const top = (name, line, marks, note) => `<div class="head"><div><h1>${name}</h1>${marks}</div><div><p>${line}</p><p class="note">${note}</p></div></div>`;
  const head = top(e.name, CUE[it.ex] || '', sets > 1 ? tally(it.done.length, sets) : '', sets > 1 ? `Set ${k} of ${sets}` : it.warm ? 'Warm-up' : '');
  const side = two && hold ? (m.side ? ', right side' : ', left side') : '';
  if (m.mode === 'learn') {
    box.innerHTML = `<h1>${e.name}</h1><ol class="steps">${e.how.map(h => `<li>${h}</li>`).join('')}</ol><button class="go">Got it</button>`;
    $('.go', box).onclick = () => { S.taught = [...new Set([...(S.taught || []), it.ex])]; enter(true); };
  } else if (m.mode === 'set') {
    box.innerHTML = `${head}<div class="count">${hold ? '' : '<button data-d="-1" aria-label="One less">−</button>'}<div><output>${clock(m.val)}</output><span>${hold ? (m.val > 120 ? 'minutes' : 'seconds') + side : two ? 'reps each side' : 'reps'}</span></div>${hold ? '' : '<button data-d="1" aria-label="One more">+</button>'}</div>
      <button class="go">${hold ? (m.side ? 'Start right side' : 'Start') : 'Done'}</button>${quiet([['skip', 'Skip'], ['hurt', 'It hurts']])}`;
    on(box, '[data-d]', b => { m.val = Math.max(0, m.val + +b.dataset.d); $('output', box).textContent = m.val; keep(); });
    $('.go', box).onclick = () => { unlock(); hold ? to('ready', { side: m.side, part: m.part, val: it.target.reps, end: Date.now() + GET_READY * 1000, len: GET_READY }) : did(m.val); };
  } else if (m.mode === 'ready' || m.mode === 'hold') {
    const r = m.mode === 'ready', long = m.val > 120; armed = 0;
    box.innerHTML = `${head}<div class="count"><div><output></output><span>${r ? (m.side ? 'Swap to your right side' : 'Get ready') : (long ? 'minutes' : 'seconds') + side}</span></div></div>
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
  const q = { skip, undo, hurt: pain, more: () => { m.end += 15000; m.len += 15; keep(); tick(); } };
  on(box, '[data-q]', b => q[b.dataset.q]());
  if (document.activeElement === document.body) $('.go,.plain', box)?.focus({ preventScroll: true });
  $('.edge i', root).style.transform = 'scaleX(0)'; $('.edge', root).hidden = !m.end;
  if (m.end) paintTime(Math.max(0, Math.ceil((m.end - Date.now()) / 1000)));
}

function pain() {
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
  unlook(); root.className = 'finish';
  $('.in', root).innerHTML = `<div class="won">${tally(k, 14, fresh ? k - 1 : -1)}<h1>Session done</h1><p>${l.name}: ${[sets > 1 ? `${sets} sets` : '', min > 0 && min < 90 ? `${min} ${min === 1 ? 'minute' : 'minutes'}` : '', kg ? `${kg.toLocaleString('en-GB')} kg lifted` : ''].filter(Boolean).join(', ')}. Session ${k} of 14 this week.</p></div>
    <p class="ask" id="fq">How do you feel?</p><div class="three even" role="group" aria-labelledby="fq">${[['fresh', 'Fresh'], ['okay', 'Okay'], ['tired', 'Wiped out']].map(([v, t]) => `<button data-f="${v}" aria-pressed="${v === feel}">${t}</button>`).join('')}</div>
    <label for="note">Note for your coach, if you want</label><textarea id="note" maxlength="600" rows="2">${esc(l.notes)}</textarea>
    <button class="go">Save session</button>`;
  $('.edge', root).hidden = true;
  on(root, '[data-f]', b => { l.feel = b.dataset.f; save(); all('[data-f]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#note').oninput = e => { l.notes = e.target.value; save(); };
  $('.in .go', root).onclick = () => { commit(l); S.live = null; save(); gone(); };
}
