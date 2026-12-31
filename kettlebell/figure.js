// Exercise figures: small stills, and one live 3D man at a time. The 3D code and data load on the first mount.
export const ids = ['deadlift', 'swing', 'goblet', 'row', 'floorpress', 'carrymarch', 'incline', 'pushup', 'lunge', 'bridge', 'deadbug', 'plank', 'sideplank', 'birddog', 'march', 'airsquat', 'hinge', 'catcow', 'hipstretch', 'childpose', 'downdog', 'walk'];
const known = id => (ids.includes(id) ? id : 'deadlift');
export const thumb = id => `<img class="thumb" src="thumbs/${known(id)}.webp" width="160" height="160" alt="" loading="lazy">`;
let lib = null;
const load = () => (lib ??= import('./figure3d.js').catch(e => { lib = null; throw e; }));
const webgl = () => { try { return !!window.WebGL2RenderingContext; } catch { return false; } };

export function mount(el, id, opts = {}) {
  let gone = false, view = null, paused = false, rate = 1; id = known(id); if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  const still = document.createElement('img'); still.alt = ''; still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none;transition:opacity .25s';
  const pic = () => { still.src = new URL(`thumbs/${id}.webp`, import.meta.url).href; }; pic(); el.append(still);
  const hooks = { ready: () => { still.style.opacity = 0; }, fail: () => { still.style.opacity = 1; } };
  if (webgl()) load().then(m => { if (gone) return; view = m.attach(el, id, { controls: !!opts.controls }, hooks); view.speed(rate); if (paused) view.pause(); return view.ready; }).catch(e => { hooks.fail(); view?.destroy(); view = null; console.warn('3D figure not available:', e.message); });
  return {
    show(x) { id = known(x); pic(); view?.show(id); }, play() { paused = false; view?.play(); }, pause() { paused = true; view?.pause(); }, speed(x) { rate = x; view?.speed(x); },
    destroy() { if (gone) return; gone = true; view?.destroy(); view = null; still.remove(); },
  };
}
