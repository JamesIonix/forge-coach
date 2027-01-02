// The strength test: three moves, the same way every time, every four weeks. Kept apart from training so a hard number sits beside the estimate.
import { EX } from './data.js';
import { S, save, put, logs } from './store.js';
import { TRIAL, trials } from './stats.js';
import { $, on, today, clock, short, look, cue, unlock, open, close, sheet, TICK, calm, unit } from './ui.js';

const HOW = {
  incline: { say: 'As many as you can, no time limit.', rules: ['Use the same worktop every time.', 'Chest to the edge, arms straight at the top.', 'Stop when your hips sag or you need a rest.'] },
  airsquat: { say: 'As many as you can in one minute.', secs: 60, lead: 5, rules: ['Thighs level with the floor if you can.', 'Heels down, stand up fully each time.', 'Count out loud. Slow down if it gets messy.'] },
  plank: { say: 'Hold it as long as you can.', up: 1, lead: 5, rules: ['Elbows under your shoulders, one straight line.', 'Keep breathing.', 'Stop when your hips drop or your back hurts.'] },
};
const REST = 90, ids = Object.keys(TRIAL);
let m = null, timer = null, lock = null, leaving = null;
const got = () => S.trial.got, next = () => ids.find(i => !(i in got()));
const awake = async () => { try { if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen'); } catch { /* not allowed */ } };
const secs = () => Math.floor((Date.now() - m.at) / 1000);

export function trial(closed) {
  const d = today(); leaving = closed; unlock();
  if (S.trial?.date !== d) S.trial = { date: d, got: {} };
  if (!next()) S.trial.got = {}; // finished already today, so this is another go
  m = { mode: Object.keys(got()).length ? 'ready' : 'intro' };
  open('<div class="stage"></div><div class="floor"><div class="in"></div></div>', 'page trial', () => { clearInterval(timer); timer = null; lock?.release?.().catch(() => {}); lock = null; m = null; leaving?.(); });
  timer = setInterval(tick, 200); awake(); draw();
}
const to = (mode, o = {}) => { m = { mode, ...o }; draw(); };
function tick() {
  if (!m) return;
  // Locked or switched away in the middle: that go does not count.
  if (document.hidden) { if (['lead', 'go'].includes(m.mode) && m.at) to('ready', { again: 1 }); return; }
  const o = $('output', sheet), h = HOW[next()]; if (!m.at || !o) return;
  const s = secs(), left = m.mode === 'lead' ? h.lead - s : m.mode === 'rest' ? REST - s : h.secs ? h.secs - s : s;
  if (m.mode === 'lead' && left <= 0) { cue('go'); return to('go', { at: Date.now() }); }
  if (m.mode === 'rest' && left <= 0) { cue('ready'); return to('ready'); }
  if (m.mode === 'go' && h.secs && left <= 0) { cue('end'); return to('score', { val: last(next()) ?? 20 }); }
  if (o.textContent !== clock(left)) { if (m.mode === 'lead' && left < 4) cue('tick'); o.textContent = clock(left); }
}
const last = id => trials(logs()).filter(t => t.date !== S.trial.date).at(-1)?.moves[id];
const quiet = l => `<div class="quiets">${l.map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>`;
function draw() {
  const box = $('.in', sheet), id = next(), h = HOW[id], n = ids.filter(i => i in got()).length + 1, was = id && last(id);
  const head = (t, p) => `<h1 tabindex="-1">${t}</h1><p class="lead">${p}</p>`, out = label => `<div class="count"><div><output></output><span>${label}</span></div></div>`;
  sheet.dataset.mode = m.mode; if (m.mode === 'done') $('.stage', sheet).hidden = true; else look($('.stage', sheet), id, { controls: true });
  if (m.mode === 'intro') box.innerHTML = `${head('Strength test', 'Three moves, about 10 minutes. Do it warm, after your walk.')}<ol class="steps">${ids.map(i => `<li>${TRIAL[i]}</li>`).join('')}</ol><p class="soft">Stop each one when your form goes, or if anything hurts.</p><button class="go">Start</button>${quiet([['leave', 'Not now']])}`;
  else if (m.mode === 'ready') box.innerHTML = `${head(TRIAL[id], m.again ? 'That one stopped when you left the app. Start it again.' : h.say)}<ol class="steps">${h.rules.map(r => `<li>${r}</li>`).join('')}</ol>${was !== undefined && was !== null ? `<p class="soft">Last time: ${clock(was)}${unit(id) === 'sec' ? ' seconds' : ''}</p>` : ''}<button class="go">Start ${n} of ${ids.length}</button>${quiet([['skip', 'Skip this one'], ['leave', 'Leave']])}`;
  else if (m.mode === 'lead') box.innerHTML = `${head(TRIAL[id], 'Get into position.')}${out('Get ready')}<button class="plain">Start now</button>`;
  else if (m.mode === 'go') box.innerHTML = `${head(TRIAL[id], h.say)}${h.secs || h.up ? out(h.up ? 'seconds held' : 'seconds left') : '<div class="count"><div><p class="word">Go</p><span>Count them as you do them</span></div></div>'}<button class="go">${h.secs ? 'Stop early' : 'I have stopped'}</button>`;
  else if (m.mode === 'score') box.innerHTML = `${head(h.up ? 'How long was that?' : 'How many was that?', TRIAL[id])}<div class="count"><button data-d="-1" aria-label="One less">−</button><div><label class="hide" for="score">${TRIAL[id]}</label><input id="score" inputmode="numeric" autocomplete="off" value="${m.val}"><span>${unit(id) === 'sec' ? 'seconds' : 'reps'}</span></div><button data-d="1" aria-label="One more">+</button></div><p class="bad" role="alert"></p><button class="go">Save</button>${quiet([['again', 'Do it again']])}`;
  else if (m.mode === 'rest') box.innerHTML = `${head('Rest', `Next: ${TRIAL[id].toLowerCase()}`)}${out('seconds')}<button class="plain">Skip rest</button>`;
  else {
    const t = trials(logs()).at(-1)?.moves || got(), first = !trials(logs()).filter(x => x.date !== S.trial.date).length;
    box.innerHTML = `${head(first ? 'That is your starting point' : 'Test done', first ? 'You do it again in four weeks. Then you see how much stronger you are.' : 'Compared with last time.')}<ul class="news">${Object.entries(t).map(([i, v]) => { const w = last(i); return `<li>${TICK}<span><b>${TRIAL[i]}</b> ${clock(v)}${unit(i) === 'sec' ? ' sec' : ''}${w !== undefined ? `, was ${clock(w)}` : ''}</span></li>`; }).join('') || '<li><span>Nothing tested this time.</span></li>'}</ul><button class="go">Done</button>`;
  }
  const b = $('.go,.plain', box); b.onclick = () => ({ intro: () => to('ready'), ready: () => { unlock(); awake(); if (!h.lead) { cue('go'); return to('go'); } cue('ready'); to('lead', { at: Date.now() }); }, lead: () => { cue('go'); to('go', { at: Date.now() }); }, go: () => { cue('end'); to('score', { val: h.up ? Math.max(0, secs()) : last(id) ?? (h.secs ? 20 : 10) }); }, score: () => keep(id), rest: () => to('ready'), done: close })[m.mode]();
  on(box, '[data-d]', e => { const i = $('#score', box); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + +e.dataset.d); $('.bad', box).textContent = ''; cue('tap'); });
  on(box, '[data-t]', e => ({ leave: close, skip: () => { got()[id] = null; step(); }, again: () => to('ready') })[e.dataset.t]());
  const i = $('#score', box); if (i) { i.onfocus = () => i.select(); i.oninput = () => { $('.bad', box).textContent = ''; }; }
  $('h1', box).focus({ preventScroll: true }); tick();
  if (!calm()) box.animate?.([{ opacity: .2 }, { opacity: 1 }], { duration: 220 });
}
function keep(id) {
  const v = +$('#score', sheet).value.trim(); if (!Number.isInteger(v) || v < 0 || v > 1200) { $('.bad', sheet).textContent = 'Enter a whole number.'; return; }
  got()[id] = v; cue('tap'); step();
}
// Saved after every move, so leaving halfway loses nothing.
function step() {
  const moves = Object.fromEntries(Object.entries(got()).filter(([, v]) => v !== null)); save();
  if (Object.keys(moves).length) put(`${S.trial.date}-test`, { v: 1, type: 'test', date: S.trial.date, moves: { ...S.logs[`${S.trial.date}-test`]?.moves, ...moves } });
  next() ? to(Object.values(got()).at(-1) === null ? 'ready' : 'rest', Object.values(got()).at(-1) === null ? {} : { at: Date.now() }) : to('done');
}
// Every test so far, for one move.
export function trialPast(id) {
  const t = trials(logs()).filter(x => id in x.moves).reverse();
  open(`<div class="body past"><h1 tabindex="-1">${TRIAL[id]}</h1><p class="lead">${EX[id].works}</p><ul class="log">${t.map(x => `<li><span>${short(x.date)}</span><b>${clock(x.moves[id])}</b><span class="soft">${unit(id)}</span></li>`).join('')}</ul></div><div class="floor"><button class="plain">Close</button></div>`, 'page');
  $('.floor .plain', sheet).onclick = close; $('h1', sheet).focus({ preventScroll: true });
}
