// The opening screen. The kettlebell lands, then gets one chalk mark for each thing that is ready. The fifth stroke means go.
// It also looks for a newer version and swaps to it straight away, so one opening is always enough.
import { $, calm } from './ui.js';

const box = $('#splash'), FLAG = 'kettlebell-updated', wait = ms => new Promise(r => setTimeout(r, ms));
const flag = { get: () => { try { return sessionStorage.getItem(FLAG); } catch { return '1'; } }, set: v => { try { v ? sessionStorage.setItem(FLAG, v) : sessionStorage.removeItem(FLAG); } catch { /* private mode */ } } };
const installed = async () => { try { const n = (await caches.keys()).map(k => +(/^kettlebell-(\d+)$/.exec(k)?.[1] || 0)); return Math.max(0, ...n); } catch { return 0; } };
const say = t => { if (box?.isConnected) $('.boot', box).textContent = t; };
let limit = 4500, open = !!box;

// Resolves to 'new' just after an update, 'same', or 'offline'. Never resolves when the page is about to load again.
async function version() {
  const sw = navigator.serviceWorker; if (!sw || !isSecureContext) return 'same';
  const had = !!sw.controller, before = flag.get(); flag.set('');
  let swapped = false; const swap = new Promise(r => sw.addEventListener('controllerchange', () => { swapped = true; r(); }, { once: true }));
  let reg; try { reg = await sw.register('sw.js'); if (!had) return 'same'; await reg.update(); } catch { return navigator.onLine ? 'same' : 'offline'; }
  const next = reg.installing || reg.waiting;
  if (next && !swapped) { limit = 15000; say('Getting the new version'); await Promise.race([swap, new Promise(r => next.addEventListener('statechange', () => next.state === 'redundant' && r()))]); }
  if (swapped && open && !before) { flag.set('1'); location.reload(); return new Promise(() => {}); }
  return before ? 'new' : 'same';
}

// plan: the promise of the first sync. skip: no opening screen, he is in the middle of a session. landed: called when the heavy work may start.
export async function splash(plan, skip, landed) {
  const ver = version(); if (!box || skip) { open = false; box?.remove(); landed(); return; }
  const t0 = performance.now(), marks = [...box.querySelectorAll('.m')]; let drawn = 0, skipNow; const tapped = new Promise(r => skipNow = r); box.addEventListener('click', skipNow);
  // He starts once the bell is down, so the drop is smooth. Loaded means his first picture is up, or that he is not on this screen.
  const person = wait(calm() ? 0 : 620).then(async () => {
    landed(); await Promise.all([import('./figure3d.js'), fetch('body.bin')]);
    for (let i = 0; i < 25; i++) { const c = $('#view .stage'); if (!c || c.querySelector('img')?.style.opacity) return; await wait(100); }
  }).catch(() => {});
  let result = 'same'; const parts = [[Promise.resolve(), ''], [person, 'Loading the exercises'], [plan, 'Getting your plan'], [ver.then(v => { result = v; }), 'Checking for a new version']];
  const left = new Set(parts); let queue = wait(calm() ? 0 : 560);
  const all = Promise.all(parts.map(p => Promise.resolve(p[0]).catch(() => {}).then(() => {
    left.delete(p); const t = [...left].at(-1)?.[1]; if (t && limit < 15000) say(t);
    return queue = queue.then(() => { marks[drawn++]?.classList.add('on'); return wait(calm() ? 60 : 170); });
  })));
  const late = (async () => { while (performance.now() - t0 < limit) await wait(100); })();
  const how = await Promise.race([all.then(() => 'all'), late, tapped.then(() => 'tap')]);
  if (how !== 'tap') {
    const n = await installed(), v = n ? ` Version ${n}.` : '';
    say(result === 'new' ? `Updated.${v}` : result === 'offline' || !navigator.onLine ? `No signal. Using your saved copy.` : how === 'all' ? `Up to date.${v}` : 'Ready.');
    marks.forEach(m => m.classList.add('on')); await wait(calm() ? 500 : 780);
  }
  open = false; box.classList.add('off'); await wait(calm() ? 200 : 420); box.remove();
}
