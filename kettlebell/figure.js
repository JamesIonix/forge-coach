// Exercise figures: small stills, and one live 3D man at a time. The 3D code and data load on the first mount.
export const ids = ['deadlift', 'swing', 'goblet', 'row', 'floorpress', 'carrymarch', 'incline', 'pushup', 'lunge', 'bridge', 'deadbug', 'plank', 'sideplank', 'birddog', 'march', 'airsquat', 'hinge', 'catcow', 'hipstretch', 'childpose', 'downdog', 'walk', 'hamstring', 'figurefour', 'calf', 'chest', 'squathold', 'threadneedle', 'cobra', 'butterfly'];
const known = id => (ids.includes(id) ? id : 'deadlift');
export const thumb = id => `<img class="thumb" src="thumbs/${known(id)}.webp" width="160" height="160" alt="" loading="lazy">`;
// Seconds per counted rep in the live loop, and seconds from show(id) to the start of the first rep. lunge, deadbug and birddog: a rep is left plus right.
// For holds rep is the length of one loop. tools/check.js measures the animation and fails when these numbers are wrong.
const REP = { deadlift: 4, swing: 1.7, goblet: 4, row: 3.8, floorpress: 3.6, carrymarch: 2.6, incline: 3.2, pushup: 3.2, lunge: 6.8, bridge: 3.6, deadbug: 7, plank: 7.2, sideplank: 7.6, birddog: 7, march: 1.3, airsquat: 3.6, hinge: 3.2, catcow: 5.2, hipstretch: 8.6, childpose: 9, downdog: 6.4, walk: 1.04, hamstring: 12, figurefour: 12, calf: 12, chest: 12, squathold: 12, threadneedle: 13, cobra: 11, butterfly: 12 };
const LEAD = { swing: 3.05 };
export const tempo = id => ({ rep: REP[known(id)], lead: LEAD[known(id)] || 0 });
let lib = null;
const load = () => (lib ??= import('./figure3d.js').catch(e => { lib = null; throw e; }));
const webgl = () => { try { return !!window.WebGL2RenderingContext; } catch { return false; } };

export function mount(el, id, opts = {}) {
  let gone = false, view = null, paused = false, rate = 1, other = false; id = known(id); if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const still = document.createElement('img'); still.alt = ''; still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;transition:opacity .25s';
  const pic = () => { still.src = new URL(`thumbs/${id}.webp`, import.meta.url).href; }; pic(); el.append(still);
  const hooks = { ready: () => { still.style.opacity = 0; }, fail: () => { still.style.opacity = 1; } };
  // The last order, kept with its start time until the 3D has loaded. He then joins in at the right moment.
  let order = null; const ask = f => { order = f; if (view?.up) f(view); };
  if (webgl()) load().then(m => { if (gone) return; view = m.attach(el, id, { controls: !!opts.controls }, hooks); view.speed(rate); view.mirror(other); if (paused) view.pause(); return view.loaded.then(() => { if (!view) return; view.up = true; order?.(view); }); }).catch(e => { hooks.fail(); view?.destroy(); view = null; console.warn('3D figure not available:', e.message); });
  return {
    // show and restart begin at the start of the movement. time(): seconds since then at the current speed, or null while nothing is moving (loading, no 3D).
    show(x) { id = known(x); order = null; pic(); view?.show(id); }, play() { paused = false; view?.play(); }, pause() { paused = true; view?.pause(); }, speed(x) { rate = x; view?.speed(x); },
    restart() { view?.restart(); }, time() { return view ? view.time() : null; },
    // mirror(true) shows the other side: the working side is his right until then. It stays on for the next exercise, too.
    mirror(on) { other = !!on; still.style.transform = other ? 'scaleX(-1)' : ''; view?.mirror(other); },
    // ready(): wait in the start position. reps(n, startMs): exactly n reps at tempo(id), the way in first where there is one, then wait in the start position.
    // hold(seconds, startMs): one real hold. rest(): put the bell down and stand easy. startMs is a performance.now() time, now if left out.
    ready() { ask(v => v.ready()); }, reps(n, at = performance.now()) { ask(v => v.reps(n, at)); }, hold(s, at = performance.now()) { ask(v => v.hold(s, at)); }, rest() { ask(v => v.rest()); },
    destroy() { if (gone) return; gone = true; view?.destroy(); view = null; still.remove(); },
  };
}
