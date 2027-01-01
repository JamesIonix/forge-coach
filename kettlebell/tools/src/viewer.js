// The live 3D viewer. figure.js loads this bundle on the first mount. One renderer and one WebGL context for the whole app.
import { Quaternion, Vector3 } from 'three';
import { Solver, Stage, makeRenderer } from './stage.js';
const DATA = new URL('./body.bin', import.meta.url);
let solver, stage, canvas, renderer, owner = null, raf = 0, ready = null;
const dark = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const load = () => (ready ??= fetch(DATA).then(r => { if (!r.ok) throw new Error('body ' + r.status); return r.arrayBuffer(); }).then(b => { solver = new Solver(b); }).catch(e => { ready = null; throw e; }));

function context() {
  if (renderer) return;
  canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;outline:none';
  renderer = makeRenderer(canvas); stage = new Stage(solver); stage.theme(dark.matches);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; owner?.fail(); });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; owner?.ok(); });
}
let lost = false;
export const alive = () => !!owner;

// Deformed frames are worked out once, stored as 16 bit positions and 8 bit normals, and blended between.
class Cache {
  constructor(mv, intro) {
    this.mv = mv; this.intro = intro; this.dur = intro ? mv.intro.dur : mv.dur; this.n = Math.max(2, Math.round(this.dur * (intro ? mv.intro.fps : mv.fps))); this.f = new Array(this.n + (intro ? 1 : 0)); // a loop wraps, the start does not
    const N = solver.body.n; this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.bp = new Vector3(); this.bq = new Quaternion();
  }
  at(i) { return this.intro ? Math.max(0, Math.min(this.n, i)) : ((i % this.n) + this.n) % this.n; }
  get(i) {
    i = this.at(i); let c = this.f[i]; if (c) return c; const s = solver.frame(this.mv, i / this.n * this.dur, this.intro), N = s.p.length, p = new Int16Array(N), n = new Int8Array(N), R = solver.rig;
    for (let k = 0; k < N; k++) { p[k] = Math.round(s.p[k] * 12000); n[k] = Math.round(s.n[k] * 127); } return (this.f[i] = { p, n, b: R.bq && { p: R.bp.clone(), q: R.bq.clone() } });
  }
  show(t) {
    const x = this.intro ? Math.max(0, Math.min(1, t / this.dur)) * this.n : ((t / this.dur) % 1 + 1) % 1 * this.n, i = Math.floor(x), w = x - i, a = this.get(i), b = this.get(i + 1), { p, q } = this, k = (1 - w) / 12000, m = w / 12000;
    for (let j = 0; j < p.length; j++) { p[j] = a.p[j] * k + b.p[j] * m; q[j] = a.n[j] * (1 - w) + b.n[j] * w; }
    stage.upload(p, q); if (a.b) stage.bellAt(this.bp.lerpVectors(a.b.p, b.b.p, w), this.bq.slerpQuaternions(a.b.q, b.b.q, w)); else stage.bellAt(null, null); stage.tread(t);
  }
  ahead(t, ms) { // work on the frames that come next, a few milliseconds at a time; true when all are there
    const s = performance.now(), i = Math.floor(t / this.dur * this.n) + 2, n = this.f.length; for (let k = 0; k < n; k++) { const j = this.intro ? i + k : this.at(i + k); if (this.intro && j > this.n) return true; if (this.f[j]) continue; if (performance.now() - s > ms) return false; this.get(j); } return true;
  }
}

export function attach(el, id, opts, hooks) {
  let playing = true, rate = 1, acc = 0, since = performance.now(), t = 0, last = 0, seen = true, dead = false, cache = null, intro = null, shown = null, yaw = 0, pitch = 0, vy = 0, w = 0, h = 0, dirty = true, flipped = false, back = 0, bad = false;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '40px' }) : null, ro = new ResizeObserver(() => { dirty = true; wake(); });
  const me = { fail() { bad = true; cancelAnimationFrame(raf); raf = 0; hooks.fail(); }, ok() { bad = false; dirty = true; hooks.ready(); wake(); }, steal() { api.destroy(true); } };
  // Position in seconds since the exercise was shown. It follows the clock, not the frames, so the app can count in step even when drawing is slow or off screen.
  const pos = () => acc + (playing ? (performance.now() - since) / 1000 * rate : 0), hold = () => { acc = pos(); since = performance.now(); };
  const place = () => { // what to draw now: the start once, then the loop
    const mv = stage.mv; let p = pos(), d = mv.dur; const L = mv.intro ? mv.intro.dur : 0;
    if (calm.matches) { if (!mv.rep && d < 4) p *= d / 7.6; if (p < L) { p = mv.intro.keys.filter(k => k <= p + 1e-6).pop(); } else { const q = (p - L) % d; p = L + keysOf(mv).filter(k => k <= q + 1e-6).pop(); } } // only key positions, changing with the count
    else if (L && p >= L) intro = null; // free the memory
    return p < L && intro ? [intro, p] : [cache, calm.matches ? p - L : Math.max(0, p - L)];
  };
  const wake = () => { if (!raf && !dead && !bad && owner === me) { last = 0; raf = requestAnimationFrame(loop); } };
  const rest = () => dead || bad || document.hidden || !seen;
  function size() {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1.1e6 / (r.width * r.height)));
    if (r.width !== w || r.height !== h) { w = r.width; h = r.height; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); } return true;
  }
  function draw() { stage.frameUp(w / h, stage.yaw * stage.side + yaw, Math.max(-2, Math.min(60, stage.pitch + pitch)), 1.05); renderer.render(stage.scene, stage.cam); }
  function loop(now) {
    raf = 0; if (rest()) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; let turn = false;
    if (dirty) { if (!size()) { raf = requestAnimationFrame(loop); return; } }
    if (back) { const k = Math.exp(-dt * 9); yaw *= k; pitch *= k; if (Math.abs(yaw) + Math.abs(pitch) < .1) { yaw = pitch = back = 0; } turn = true; }
    else if (!grab && Math.abs(vy) > 2) { yaw += vy * dt; vy *= Math.exp(-dt * 4); turn = true; }
    const mv = stage.mv, wasDirty = dirty; dirty = false;
    const [c, at] = place(), moved = c !== shown || at !== t; if (moved || turn || grab || wasDirty) { c.show(at); draw(); shown = c; t = at; }
    if (!playing && !turn && !grab) return;
    if (calm.matches) { if (!turn && !grab) { setTimeout(wake, 60); return; } } else if (c === intro) intro.ahead(at, 5) && cache.ahead(0, 4); else cache.ahead(at % mv.dur, 5);
    raf = requestAnimationFrame(loop);
  }
  // drag to turn; vertical movement is left to the page
  let grab = null, tap = 0;
  const down = e => { if (e.pointerType === 'mouse' && e.button) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: 0 }; vy = 0; back = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } wake(); };
  const move = e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y, dt = Math.max(1, e.timeStamp - grab.t); grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0)); yaw -= dx * .55; if (e.pointerType === 'mouse') pitch = Math.max(-25, Math.min(45, pitch + dy * .25)); vy = vy * .6 - dx * .55 / dt * 1000 * .4; grab.x = e.clientX; grab.y = e.clientY; grab.t = e.timeStamp; };
  const up = e => { if (!grab || e.pointerId !== grab.id) return; const still = grab.far < 8 && e.type === 'pointerup'; if (e.timeStamp - grab.t > 80) vy = 0; grab = null; if (still) { if (e.timeStamp - tap < 350) { yaw = ((yaw + 540) % 360) - 180; back = 1; tap = 0; } else tap = e.timeStamp; } wake(); };
  const pts = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]], theme = () => { stage.theme(dark.matches); dirty = true; wake(); }, motion = () => { dirty = true; wake(); }, vis = () => wake();
  const begin = () => { const mv = stage.mv; acc = 0; since = performance.now(); if (mv.intro && !intro) intro = new Cache(mv, true); dirty = true; };
  const select = x => { const mv = stage.setMove(x); cache = new Cache(mv); intro = shown = null; yaw = pitch = vy = back = 0; begin(); };
  const api = {
    show(x) { if (dead) return; id = x; if (!bad) { select(x); wake(); } }, play() { if (!playing) { since = performance.now(); playing = true; } wake(); }, pause() { hold(); playing = false; }, speed(x) { hold(); rate = Math.max(.1, Math.min(3, +x || 1)); },
    restart() { if (!dead && owner === me) { begin(); wake(); } }, mirror(on) { flipped = !!on; if (!dead && owner === me) { stage.flip(flipped); yaw = -yaw; dirty = true; wake(); } }, time() { return dead || bad || owner !== me ? null : pos(); },
    destroy(stolen) { if (dead) return; dead = true; cache = intro = shown = null; io?.disconnect(); ro.disconnect(); for (const [n, f] of pts) canvas?.removeEventListener(n, f); dark.removeEventListener('change', theme); calm.removeEventListener('change', motion); document.removeEventListener('visibilitychange', vis); if (owner === me) { owner = null; cancelAnimationFrame(raf); raf = 0; canvas.remove(); } if (stolen) hooks.fail(); },
  };
  api.ready = load().then(() => {
    if (dead) return; context(); if (lost) throw new Error('context lost'); owner?.steal(); owner = me; cancelAnimationFrame(raf); raf = 0; el.append(canvas); canvas.style.pointerEvents = opts.controls ? 'auto' : 'none'; canvas.style.cursor = opts.controls ? 'grab' : '';
    if (opts.controls) for (const [n, f] of pts) canvas.addEventListener(n, f); dark.addEventListener('change', theme); calm.addEventListener('change', motion); document.addEventListener('visibilitychange', vis); io?.observe(el); ro.observe(el);
    w = h = 0; stage.theme(dark.matches); stage.flip(flipped); select(id); if (size()) { [shown, t] = place(); shown.show(t); draw(); } hooks.ready(); wake();
  });
  return api;
}
// still positions that tell the story of the movement; the first is the start of a rep
const keysOf = mv => (mv.keys ??= mv.rep && mv.rep < 2.5 ? [0, mv.thumb] : [0, .25, .5, .75].map(k => k * mv.dur));
export { solver as _solver };
