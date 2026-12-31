// Shared pieces: the 3D viewer, the exercise page, chalk marks, feedback.
import { EX } from './data.js';
import { iso, day, addDays, isWork } from './engine.js';
import { mount, thumb } from './figure.js';
import { S, save, logs } from './store.js';

export { thumb };
export const $ = (q, el = document) => el.querySelector(q);
export const all = (q, el = document) => [...el.querySelectorAll(q)];
export const on = (el, q, f) => all(q, el).forEach(e => e.onclick = () => f(e));
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const today = () => iso(new Date());
export const clock = v => v > 120 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : String(v);
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const monday = d => addDays(d, -((day(d).getDay() + 6) % 7));
export const thisWeek = () => logs().filter(l => isWork(l) && l.date >= monday(today()) && l.date <= today()).length;

// One viewer at a time. Asking for the same spot again only changes the exercise.
let viewer = null, spot = null, showing = '';
export function look(el, id, opts = {}) {
  if (viewer && spot === el) { if (showing !== id) viewer.show(id); showing = id; return viewer; }
  unlook(); spot = el; showing = id; viewer = mount(el, id, opts);
  if (opts.controls && !S.turned) {
    const tip = document.createElement('p'); tip.className = 'tip'; tip.textContent = 'Drag to turn'; el.append(tip);
    let x = null; const gone = () => { S.turned = true; save(); tip.remove(); };
    el.addEventListener('pointerdown', e => x = e.clientX);
    el.addEventListener('pointermove', e => { if (x !== null && Math.abs(e.clientX - x) > 24 && tip.isConnected) gone(); });
    el.addEventListener('pointerup', () => x = null); setTimeout(() => tip.isConnected && gone(), 7000);
  }
  return viewer;
}
export function unlook() { try { viewer?.destroy(); } catch {} viewer = spot = null; showing = ''; }

// Chalk tally, five to a gate. `fresh` is the stroke that draws itself.
const wob = n => ((Math.sin(n * 12.9898) * 43758.5453) % 1) * 2.4;
export function tally(done, total, fresh = -1) {
  let x = 6; const out = [];
  for (let i = 0; i < total; i++) {
    const gate = i % 5 === 4, d = gate
      ? `M${x - 45} ${31 + wob(i)}Q${x - 24} ${19 + wob(i + 3)} ${x - 1} ${8 + wob(i + 5)}`
      : `M${x + wob(i)} ${5 + wob(i + 2)}Q${x + wob(i + 4) * 1.2} 20 ${x + wob(i + 7)} ${35 + wob(i + 1)}`;
    out.push(`<path pathLength="1" class="${i < done ? 'y' : 'n'}${i === fresh ? ' fresh' : ''}" d="${d}"/>`);
    x += gate ? 14 : 11;
  }
  return `<svg class="tally" viewBox="0 0 ${x} 40" style="aspect-ratio:${x}/40" aria-hidden="true">${out.sort((a, b) => a.includes('"n') ? -1 : b.includes('"n') ? 1 : 0).join('')}</svg>`;
}

// Feedback. Vibration always, sound only when switched on.
let ac = null;
export function unlock() { if (!S.sound) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
export function cue(kind) {
  try { navigator.vibrate?.({ tap: 40, go: 200, end: [150, 90, 150] }[kind]); } catch {}
  if (!S.sound || kind === 'tap') return;
  unlock(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = kind === 'go' ? 880 : 660; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .3);
}

// The floor slides from where it was to where it is now.
export const level = () => { const f = all('.floor').find(e => e.offsetParent !== null || e.getClientRects().length); return f ? f.getBoundingClientRect() : null; };
export function slide(from, el) {
  if (!from || calm() || !el?.animate) return; const to = el.getBoundingClientRect(), dy = from.top - to.top;
  if (Math.abs(dy) > 4 && Math.abs(from.left - to.left) < 4) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

// Sheets and the exercise page share one dialog.
export const sheet = $('#sheet');
let after = null;
export function open(html, cls, closed) { after = closed || null; sheet.className = cls; sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; guard(); }
export const close = () => sheet.open && sheet.close();
sheet.addEventListener('close', () => { if (sheet.contains(spot)) unlook(); sheet.innerHTML = ''; const f = after; after = null; f?.(); });
sheet.addEventListener('click', e => { if (e.target === sheet) close(); });

// The phone's back gesture closes what is on top instead of leaving the app.
let held = false;
export function guard() { if (!held) { held = true; history.pushState({ k: 1 }, ''); } }
export function onBack(f) { addEventListener('popstate', () => { held = false; if (sheet.open) { close(); if (f(true)) guard(); } else if (f(false)) guard(); }); }

export function exercise(id, closed) {
  const e = EX[id];
  open(`<div class="show"><div class="stage"></div><button class="slow" aria-pressed="false">Slow motion</button></div>
    <div class="body"><h1 tabindex="-1">${e.name}</h1><p class="soft">${e.works}</p>
    <ol class="steps">${e.how.map(h => `<li>${h}</li>`).join('')}</ol>
    <h2>Avoid</h2><p>${e.avoid}</p>
    <p class="yt"><a class="quiet" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + e.name + ' beginner form')}">Watch it on YouTube</a></p></div>
    <div class="floor"><button class="plain">Close</button></div>`, 'page', closed);
  const v = look($('.stage', sheet), id, { controls: true }), s = $('.slow', sheet);
  s.onclick = () => { const slow = s.getAttribute('aria-pressed') !== 'true'; s.setAttribute('aria-pressed', slow); v.speed(slow ? .35 : 1); };
  $('.plain', sheet).onclick = close; $('h1', sheet).focus({ preventScroll: true });
}
