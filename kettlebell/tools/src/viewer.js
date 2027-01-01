// The live 3D viewer. figure.js loads this bundle on the first mount. One renderer and one WebGL context for the whole app.
import { Director } from './act.js';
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
// Slow phone: first fewer pixels, then a simpler light. Measured on real frames. If a step brings nothing, the screen itself is slow (battery saver) and the step is taken back.
const STEP = [[2.5, 1.5e6], [2, 9e5], [1.5, 6e5], [1.2, 4e5]]; let level = 0, times = [], skip = 12, before = 0, fixed = false;
function measure(ms) {
  if (fixed || ms > 400) return false; if (skip > 0) { skip--; return false; } times.push(ms); if (times.length < 36) return false; const m = times.sort((a, b) => a - b)[18]; times = []; 
  if (before && m > before * .88) { level--; before = 0; fixed = true; stage.quality(level); return true; }
  before = 0; if (m < 29 || level > 2) return false; before = m; level++; skip = 6; stage.quality(level); return true;
}
export const alive = () => !!owner;


export function attach(el, id, opts, hooks) {
  let playing = true, rate = 1, gap = 0, stopped = 0, last = 0, seen = true, dead = false, yaw = 0, pitch = 0, vy = 0, w = 0, h = 0, dirty = true, flipped = false, back = 0, bad = false, was = null;
  let act = null, view = null, old = null, moved = 0, ghost = null, key = null;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; wake(); }, { rootMargin: '40px' }) : null, ro = new ResizeObserver(() => { dirty = true; wake(); });
  const me = { fail() { bad = true; cancelAnimationFrame(raf); raf = 0; hooks.fail(); }, ok() { bad = false; dirty = true; hooks.ready(); wake(); }, steal() { api.destroy(true); } };
  // His own clock, in seconds: performance.now() less the time spent paused. Nothing depends on how many frames were drawn.
  const clk = (p = performance.now()) => (playing ? p : Math.min(p, stopped)) / 1000 - gap;
  const wake = () => { if (!raf && !dead && !bad && owner === me) { last = 0; raf = requestAnimationFrame(loop); } };
  const rest = () => dead || bad || document.hidden || !seen;
  function size() {
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const dpr = Math.min(window.devicePixelRatio || 1, STEP[level][0], Math.sqrt(STEP[level][1] / (r.width * r.height)));
    if (r.width !== w || r.height !== h || dpr !== ratio) { ratio = dpr; w = r.width; h = r.height; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); } return true;
  }
  const when = t => { // reduced motion: only key positions, changing with the count
    if (!calm.matches) return t; const mv = act.mv, p = Math.max(0, t - act.t0), L = mv.intro ? mv.intro.dur : 0, z = act.mode;
    if (z === 'rest' || z === 'ready') return act.t0 + 6; if (z === 'hold') return Math.min(t, act.end) < act.end ? act.t0 + Math.min(p, (act.end - act.t0) / 2) * 0 + (act.end - act.t0) / 2 : act.end + 6; if (z === 'reps' && t >= act.end) return act.end + 6;
    if (p < L) return act.t0 + mv.intro.keys.filter(k => k <= p + 1e-6).pop(); const d = mv.dur, slow = !mv.rep && d < 4 ? d / 7.6 : 1, x = (p - L) * slow, n = Math.floor(x / d + 1e-9); return act.t0 + L + (n * d + keysOf(mv).filter(k => k <= x - n * d + 1e-6).pop());
  };
  function draw(t) {
    const Y = stage.yaw * stage.side + yaw, P = Math.max(-2, Math.min(60, stage.pitch + pitch)), v = stage.solveView(w / h, Y, P, 1.05, view); let out = v;
    if (old) { const k = Math.min(1, (performance.now() - moved) / cam), e = k * k * (3 - 2 * k); if (k >= 1) old = null; else { const o = stage.solveView(w / h, old.yaw * stage.side + yaw, Math.max(-2, Math.min(60, old.pitch + pitch)), 1.05, old); out = { ...v, t: o.t.lerp(v.t, e), c: o.c.lerp(v.c, e), d: o.d + (v.d - o.d) * e, yaw: o.yaw + (v.yaw - o.yaw) * e, pitch: o.pitch + (v.pitch - o.pitch) * e, span: Math.max(o.span, v.span) }; } }
    stage.aim(out); void t; stage.render(renderer);
  }
  // keep a picture of what was there and let it fade away over the new scene
  function fade() {
    if (!w || !h || owner !== me || !shown) return; ghost ??= Object.assign(document.createElement('canvas'), { ariaHidden: 'true' }); ghost.width = canvas.width; ghost.height = canvas.height; ghost.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:1';
    draw(0); ghost.getContext('2d').drawImage(canvas, 0, 0); el.append(ghost); const g = ghost; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = 'opacity .45s ease-in-out'; g.style.opacity = 0; })); clearTimeout(key); key = setTimeout(() => g.remove(), 620);
  }
  let shown = false, ratio = 0, cam = 900;
  function loop(now) {
    raf = 0; if (rest()) return; const dt = last ? Math.min(.1, (now - last) / 1000) : 0; if (last && playing && !calm.matches && measure(now - last)) dirty = true; last = now; let turn = !!old;
    if (dirty) { if (!size()) { raf = requestAnimationFrame(loop); return; } }
    if (back) { const k = Math.exp(-dt * 9); yaw *= k; pitch *= k; if (Math.abs(yaw) + Math.abs(pitch) < .1) { yaw = pitch = back = 0; } turn = true; }
    else if (!grab && Math.abs(vy) > 2) { yaw += vy * dt; vy *= Math.exp(-dt * 4); turn = true; }
    const t = when(clk()), fresh = dirty || t !== was; dirty = false; if (fresh) { act.sample(t); stage.frame(act, t); was = t; } if (fresh || turn || grab) { draw(t); shown = true; }
    if (!playing && !turn && !grab) return; if (calm.matches && !turn && !grab) { setTimeout(wake, 60); return; }
    raf = requestAnimationFrame(loop);
  }
  // drag to turn; vertical movement is left to the page
  let grab = null, tap = 0;
  const down = e => { if (e.pointerType === 'mouse' && e.button) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: 0 }; vy = 0; back = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } wake(); };
  const move = e => { if (!grab || e.pointerId !== grab.id) return; const dx = e.clientX - grab.x, dy = e.clientY - grab.y, dt = Math.max(1, e.timeStamp - grab.t); grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0)); yaw -= dx * .55; if (e.pointerType === 'mouse') pitch = Math.max(-25, Math.min(45, pitch + dy * .25)); vy = vy * .6 - dx * .55 / dt * 1000 * .4; grab.x = e.clientX; grab.y = e.clientY; grab.t = e.timeStamp; };
  const up = e => { if (!grab || e.pointerId !== grab.id) return; const still = grab.far < 8 && e.type === 'pointerup'; if (e.timeStamp - grab.t > 80) vy = 0; grab = null; if (still) { if (e.timeStamp - tap < 350) { yaw = ((yaw + 540) % 360) - 180; back = 1; tap = 0; } else tap = e.timeStamp; } wake(); };
  const pts = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]], theme = () => { stage.theme(dark.matches); dirty = true; wake(); }, motion = () => { dirty = true; wake(); }, vis = () => wake();
  const sceneOf = () => (act.mode === 'rest' ? 'rest' : act.mv.id); let scene = '', cut = null;
  // after every order: load the props and move the camera when the scene has changed
  const settle = r => {
    const k = sceneOf(); if (r.fade) fade(); if (k !== scene) { const prev = view && !r.fade ? { ...view, yaw: stage.yaw, pitch: stage.pitch } : null;
      if (k === 'rest') { if (r.fade) stage.clearProps(); view = stage.restView(act.bell); stage.yaw = view.yaw; stage.pitch = view.pitch; } else { if (r.fade || stage.mv !== act.mv) stage.setMove(k); view = { pts: stage.pts, center: stage.center, span: stage.span }; stage.yaw = act.mv.cam[0]; stage.pitch = act.mv.cam[1]; }
      old = prev; moved = performance.now(); { const c = clk(), s = act.list.find(e => !e.busy && e.at > c); cam = r.fade || !s ? 900 : Math.max(900, Math.min(4200, (s.at - c) * 1000)); } scene = k; if (r.fade) yaw = pitch = vy = back = 0; } was = null; dirty = true; wake();
  };
  const up2 = () => !dead && owner === me && !bad, mv = () => solver.moves[id], order = f => { if (up2()) { rate = 1; settle(f(clk())); } };
  const api = {
    show(x) { if (dead) return; id = x; if (up2()) { const c = clk(); cut = { mode: act.mode, mv: act.mv, t: c }; settle(act.show(mv(), c)); if (rate !== 1) act.rate(rate, c); queueMicrotask(() => setTimeout(() => { cut = null; }, 60)); } },
    play() { if (!playing) { gap += (performance.now() - stopped) / 1000; playing = true; } wake(); }, pause() { if (playing) { stopped = performance.now(); playing = false; } },
    speed(x) { const r = Math.max(.1, Math.min(3, +x || 1)); if (r === rate && act?.mode === 'show') return; rate = r; if (up2() && act.mode === 'show') act.rate(r, clk()); },
    restart() { if (up2()) { const c = clk(); act.show(mv(), c); if (rate !== 1) act.rate(rate, c); settle({ fade: false }); } },
    ready() { order(c => { const from = cut; cut = null; return act.ready(mv(), c, from && from.mv ? from : undefined); }); },
    reps(n, at) { order(c => act.reps(mv(), Math.max(1, Math.round(n)), at === undefined ? c : clk(at), c)); }, hold(s, at) { order(c => act.hold(mv(), Math.max(1, s), at === undefined ? c : clk(at), c)); }, rest() { order(c => act.rest(c)); },
    mirror(on) { if (flipped === !!on && up2()) return; flipped = !!on; if (up2()) { if (act.mode === 'rest' || act.mode === 'ready') fade(); stage.flip(flipped); yaw = -yaw; dirty = true; wake(); } },
    time() { return !up2() ? null : act.mode === 'show' ? (clk() - act.t0) * rate : clk() - act.t0; }, state() { return up2() ? act.mode : ''; }, quality() { return { level, ratio, fixed }; },
    destroy(stolen) { if (dead) return; dead = true; clearTimeout(key); ghost?.remove(); io?.disconnect(); ro.disconnect(); for (const [n, f] of pts) canvas?.removeEventListener(n, f); dark.removeEventListener('change', theme); calm.removeEventListener('change', motion); document.removeEventListener('visibilitychange', vis); if (owner === me) { owner = null; cancelAnimationFrame(raf); raf = 0; canvas.remove(); } if (stolen) hooks.fail(); },
  };
  api.loaded = load().then(() => {
    if (dead) return; context(); if (lost) throw new Error('context lost'); owner?.steal(); owner = me; cancelAnimationFrame(raf); raf = 0; el.append(canvas); canvas.style.pointerEvents = opts.controls ? 'auto' : 'none'; canvas.style.cursor = opts.controls ? 'grab' : '';
    if (opts.controls) for (const [n, f] of pts) canvas.addEventListener(n, f); dark.addEventListener('change', theme); calm.addEventListener('change', motion); document.addEventListener('visibilitychange', vis); io?.observe(el); ro.observe(el);
    w = h = 0; stage.theme(dark.matches); stage.flip(flipped); act = new Director(solver); const c = clk(); act.show(mv(), c); if (rate !== 1) act.rate(rate, c); settle({ fade: false }); if (size()) { act.sample(c); stage.frame(act, c); draw(c); shown = true; } hooks.ready(); wake();
  });
  return api;
}
// still positions that tell the story of the movement; the first is the start of a rep
const keysOf = mv => (mv.keys ??= mv.rep && mv.rep < 2.5 ? [0, mv.thumb] : [0, .25, .5, .75].map(k => k * mv.dur));
export { solver as _solver };
