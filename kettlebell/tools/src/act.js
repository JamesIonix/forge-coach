// Decides what the man is doing at any moment: looping an exercise, waiting, doing exactly n reps, holding, resting, and everything in between.
// Pure maths on the clock, no WebGL: the same code runs in the viewer and in the checks. Times are in seconds.
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (6 * x - 15) + 10); };
const soft = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const win = (x, a, b) => ease((x - a) / (b - a));
const mixK = (a, b, w) => { const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * w; return o; };
const STAND = new Set(['deadlift', 'swing', 'goblet', 'row', 'carrymarch', 'lunge', 'march', 'airsquat', 'hinge', 'squathold', 'walk']);
const CYCLE = { carrymarch: 1, march: 1, walk: 1 }; // holds that are really a rhythm: always whole loops

export class Director {
  constructor(solver) { this.s = solver; this.rig = solver.rig; this.list = []; this.mv = null; this.mode = ''; this.t0 = 0; this.zero = 0; }
  // eyes: blinks at uneven times, small movements of the gaze, and the eyes lead when he turns his head
  look(t) {
    const h = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, P = 3.3, i = Math.floor(t / P); let blink = 0; for (let k = i - 1; k <= i; k++) for (const [o, on] of [[h(k) * 2.4, 1], [h(k) * 2.4 + .34, h(k + .5) > .84]]) { const x = t - k * P - o; if (on && x > 0 && x < .3) blink = Math.max(blink, x < .075 ? soft(x / .075) : x < .11 ? 1 : 1 - soft((x - .11) / .17)); }
    const S = 1.15, j = Math.floor(t / S + h(7)), a = h(j * 1.7), g = soft((t / S + h(7) - j) / .06), px = h((j - 1) * 1.7), q = this.mode === 'rest' ? 1 : .45, turn = this.mode === 'rest' ? .16 * Math.sin(t / 7.3) : 0; return { blink, x: ((px + (a - px) * g) - .5) * .22 * q + turn, y: ((h(j * 2.9) - .5) * g + (h((j - 1) * 2.9) - .5) * (1 - g)) * .12 * q - .03 };
  }
  // a clip is a function that poses the rig for its own local time
  P(P) { this.rig.pose(P); return P; }
  loopOf(mv) { return t => this.P(mv.pose(((t % mv.dur) + mv.dur) % mv.dur)); }
  introOf(mv) { return t => this.P(mv.intro.pose(Math.max(0, Math.min(mv.intro.dur, t)))); }
  // the start position, breathing; br0: where the breath was when he arrived
  wait(mv, br0 = .2) {
    return t => {
      const P = mv.intro ? mv.intro.pose(0) : mv.from ? mv.from() : mv.pose(0), k = soft(t / 1.5), b = .5 - .5 * Math.cos(t / 3.9 * 6.2832 + Math.acos(1 - 2 * Math.max(.02, Math.min(.98, br0))));
      P.br = (P.br || 0) * (1 - k) + b * k * .95; if (!P.hq) P.nf = (P.nf || 0) + k * (1.1 * Math.sin(t / 5.3 * 6.28) - .8 * b); return this.P(P);
    };
  }
  easy(mv, side) { // standing easy. The arms come off the hips now and then, at times that do not repeat for over two minutes
    const bell = this.bell, rig = this.rig; void mv; void side;
    return t => {
      let e = 0, k = 0; const c = t % 137; for (const [a, b] of [[7.5, 14], [24, 32.5], [47, 52], [63, 73], [86, 93.5], [108, 118], [127, 133]]) if (c > a && c < b) { e = Math.min(win(c, a, a + 1.3), 1 - win(c, b - 1.5, b)); k = Math.min(soft((c - a - 1) / .5), 1 - soft((c - a - 3.1) / .8)) * (a > 40 && a < 70 ? 0 : 1); }
      const calm = 1 - soft(t / 2.5), easy = this.s.moves.easy;
      if (e <= 0) this.P(easy(t, 0, 0, calm)); else if (e >= 1) this.P(easy(t, 1, k, calm)); else { this.P(easy(t, 0, 0, calm)); const A = rig.state(); this.P(easy(t, 1, k, calm)); const B = rig.state(); rig.mix(A, B, e, { out: .7 }); }
      if (bell) { rig.bp = bell.p.clone(); rig.bq = bell.q.clone(); } else rig.bq = null; rig.holds = {};
    };
  }
  blend(f, g, dur, o = {}) { // from clip f to clip g, both of which keep running; g starts at local time 0
    const rig = this.rig; return t => { const w = ease(t / dur); if (w >= 1) return g(t); f(t); const A = rig.state(); g(t); const B = rig.state(), x = t / dur, step = o.step ? { f: { L: win(x, .05, .55), R: win(x, .45, .95) } } : {}; rig.mix(A, B, step.f ? (step.f.L + step.f.R) / 2 : w, { ...o, ...step, a: o.step ? w : undefined, b: w }); if (o.bell) { rig.bp = o.bell.p.clone(); rig.bq = o.bell.q.clone(); } };
  }
  // how long a change should take, from how far he has to move
  span(f, g, lo = .4, hi = 1.9) { const J = ['pelvis', 'head', 'hand.L', 'hand.R', 'foot.L', 'foot.R', 'shin.L', 'shin.R'], at = h => { h(0); return J.map(n => this.rig.at(n)); }, a = at(f), b = at(g); return Math.max(lo, Math.min(hi, .32 + 1.15 * Math.max(...a.map((p, i) => p.distanceTo(b[i]))))); }
  frozen(st) { return () => this.rig.mix(st, st, 0); }
  // ---- the list: each entry runs from its time until the next one starts
  now(t) { let e = this.list[0]; for (const x of this.list) if (x.at <= t + 1e-9) e = x; return e; }
  sample(t) { const e = this.now(t); if (!e) return; e.f((t - e.at) * (e.rate || 1)); }
  stateAt(t) { this.sample(t); return this.rig.state(); }
  // what is on screen now, as a clip that carries on from here
  carry(t) { const e = this.now(t); if (e && !e.busy) { const o = (t - e.at) * (e.rate || 1), r = e.rate || 1; return x => e.f(o + x * r); } const st = this.stateAt(t); return this.frozen(st); }
  set(list) { this.list = list; }
  shift(d) { for (const e of this.list) e.at += d; this.t0 += d; }
  begin(mode, mv, t) { this.prev = { mode: this.mode, mv: this.mv }; this.mode = mode; this.mv = mv; this.t0 = t; }

  show(mv, t) { // the looping demonstration
    this.begin('show', mv, t); const L = mv.intro ? mv.intro.dur : 0; this.set([...(L ? [{ at: t, f: this.introOf(mv) }] : []), { at: t + L, f: this.loopOf(mv) }]); this.bell = null; return { fade: true };
  }
  rate(r, t) { for (const e of this.list) { const k = e.rate || 1; e.at = t - (t - e.at) * k / r; e.rate = r; } } // only for show: the position stays, the speed changes
  // wait in the start position. fade: the change is too big to move through, the viewer cross-fades
  ready(mv, t, from) {
    const was = from || { mode: this.mode, mv: this.mv, t }, same = was.mv === mv; let fade = !same, f = null, list; const w = this.wait(mv);
    if (same && was.mode && was.mode !== 'rest') { f = this.carry(t); const d = this.span(f, w, .6) * (STAND.has(mv.id) ? 1.25 : 1); this.begin('ready', mv, t); this.set([{ at: t, f: this.blend(f, w, d, { step: STAND.has(mv.id), kneel: mv.id === 'childpose' }), busy: 1 }, { at: t + d, f: x => w(x + d) }]); return { fade }; }
    const stand = STAND.has(mv.id);
    if (was.mode === 'rest' && stand && !(same && this.rested !== mv)) {
      // from standing easy: step in and, when there is a bell, pick it up properly
      if (!same || !this.bell !== !(mv.down || mv.intro)) { this.bell = this.ground(mv); f = this.easy(mv); fade = true; const o = f; f = x => o(x + .2); } else f = this.carry(t);
      this.begin('ready', mv, t); list = this.pick(mv, t, f); this.set(list); return { fade };
    }
    this.begin('ready', mv, t); this.bell = null; this.set([{ at: t, f: w }]); return { fade: true };
  }
  ground(mv) { if (mv.intro) { this.P(mv.intro.pose(0)); } else if (mv.down) this.P(mv.down()); else return null; return { p: this.rig.bp.clone(), q: this.rig.bq.clone() }; }
  posed(mv, k) { this.P(mv[k]()); return this.rig.state(); }
  pick(mv, t, f) {
    const w = this.wait(mv), B = this.bell;
    if (!mv.down || mv.intro) return [{ at: t, f: this.blend(f, w, 1.1, { step: 1, bell: mv.intro && B }), busy: 1 }, { at: t + 1.1, f: x => w(x + 1.1) }];
    const d = this.frozen(this.posed(mv, 'down')), a = { at: t, f: this.blend(f, d, 1.25, { step: 1, bell: B }), busy: 1 }; if (mv.id === 'deadlift') return [a, { at: t + 1.25, f: this.blend(d, w, .5), busy: 1 }, { at: t + 1.75, f: x => w(x + .5) }];
    if (mv.via) { const v = this.frozen(this.posed(mv, 'via')); return [a, { at: t + 1.25, f: this.blend(d, v, 1.0), busy: 1 }, { at: t + 2.25, f: this.blend(v, w, .9, { arc: .07 }), busy: 1 }, { at: t + 3.15, f: x => w(x + .9) }]; }
    return [a, { at: t + 1.25, f: this.blend(d, w, 1.0), busy: 1 }, { at: t + 2.25, f: x => w(x + 1.0) }];
  }
  // exactly n reps, the first one starting lead seconds after t0
  reps(mv, n, t0, t) {
    // Only the number changed: he carries on exactly as he is and stops at the new end.
    if (this.mode === 'reps' && this.mv === mv && Math.abs(this.t0 - t0) < .08 && t < this.end) { const old = this.end; this.end = this.t0 + (mv.intro ? mv.intro.dur : 0) + n * (mv.rep || mv.dur); this.set([...this.list.filter(e => e.at < old - 1e-6), ...this.after(mv, this.end)]); return { fade: false }; }
    const L = mv.intro ? mv.intro.dur : 0, rep = mv.rep || mv.dur, end = t0 + L + n * rep, same = this.mv === mv && this.mode && this.mode !== 'rest', loop = this.loopOf(mv), intro = L && this.introOf(mv); let fade = !same, list = []; const from = same ? this.carry(t) : null;
    this.begin('reps', mv, t0); this.bell = null; this.end = end;
    const run = x => (x < L ? intro(x) : loop(x - L)), s = Math.max(t, t0), join = same ? Math.min(.45, rep * .25) : 0, off = s - t0;
    if (t0 > t) { const w = from || this.wait(mv); list.push({ at: t, f: w }); }
    if (same && off < L + n * rep - join) { const c = t0 > t ? list[0].f : from, d = s - t; list.push({ at: s, f: this.blend(x => c(x + d), x => run(x + off), join), busy: 1 }); } list.push({ at: same ? s + join : s, f: x => run(x + off + join * (same ? 1 : 0)) });
    list.push(...this.after(mv, end)); list = list.filter((e, i) => i === 0 || e.at >= list[0].at); this.set(list); return { fade };
  }
  after(mv, end) { // back in the start position and breathing. The swing lands the bell in front of him and he stands up
    if (!mv.intro) { const br = mv.pose(0).br || 0, w = this.wait(mv, br); return [{ at: end, f: w }]; }
    const I = mv.intro, a = I.dur - I.times.tHike, w = this.wait(mv), run = this.introOf(mv), T = .62, D = 2.35, back = x => run(x < T ? I.dur - a * (x / T) : I.times.tHike - I.times.tHike * soft((x - T) / (D - T)));
    return [{ at: end, f: back, down: D }, { at: end + D, f: w }];
  }
  // a real hold for sec seconds: in, stay, out
  hold(mv, sec, t0, t) {
    const same = this.mv === mv && this.mode && this.mode !== 'rest', from = same ? this.carry(t) : null, s = Math.max(t, t0), off = s - t0, end = t0 + sec; let g;
    if (mv.rep) return this.reps(mv, Math.max(1, Math.round(sec / mv.rep)), t0, t);
    if (CYCLE[mv.id]) { const h = mv.dur / CYCLE[mv.id], n = Math.max(1, Math.round(sec / h)), r = n * h / sec, l = this.loopOf(mv), run = x => l(Math.min(x, sec - 1e-6) * r), rig = this.rig, d = .9, w = mv.from && (() => this.P(mv.from())), inn = w && this.blend(w, run, d, { step: 1 }), o = { lift: .03 };
      g = !w ? run : x => { if (x < d) return inn(x); if (x < sec - d) return run(x); run(x); const A = rig.state(); w(); const B = rig.state(); rig.mix(A, B, ease((x - sec + d) / d), o); }; }
    else if (mv.in) { // his own way in and out; in between he sinks a little further on every out-breath
      const o = mv.dur - mv.out, k = Math.min(1, sec / (mv.in + o + 2)), a = mv.in * k, z = o * k, A = mv.T(mv.in), Z = mv.T(mv.out), T = 4.2, n = Math.max(1, sec - a - z);
      g = x => { if (x < a) return this.P(mv.pose(0, mv.T(x / k))); if (x > sec - z) { const K = mv.T(mv.out + Math.max(0, x - sec + z) / k); return this.P(mv.pose(0, K)); }
        const y = x - a, c = y / T, i = Math.floor(c), q = Math.min(1, (i + soft((c - i - .45) / .5)) / Math.max(1, n / T - .5)), K = mixK(A, Z, q), b0 = A.b ?? .1, b = .5 - .5 * Math.cos(c * 6.2832), edge = soft(y / 1.2) * soft((n - y) / 1.2); if ('b' in K) K.b = (1 - edge) * (y < n / 2 ? b0 : Z.b) + edge * (.06 + .9 * b); return this.P(mv.pose(x, K)); }; }
    else { const w = mv.from ? () => this.P(mv.from()) : this.wait(mv), l = this.loopOf(mv), d = mv.from ? Math.min(mv.id === 'plank' ? 1.1 : 1.9, sec / 4) : .5; const o = { out: .2, kneel: mv.id === 'childpose', lift: mv.id === 'childpose' ? 0 : undefined }, inn = this.blend(w, l, d, o), rig = this.rig;
      g = x => { if (x < d) return inn(x); if (x < sec - d) return l(x); l(x); const A = rig.state(); w(x); const B = rig.state(); rig.mix(A, B, ease((x - sec + d) / d), o); }; }
    this.begin('hold', mv, t0); this.bell = null; this.end = end; const w0 = this.wait(mv, mv.in ? mv.T(0).b ?? .2 : .2), list = [];
    if (t0 > t) list.push({ at: t, f: from || this.wait(mv) }); const J = .4; if (same && off < sec - J) { const c = t0 > t ? list[0].f : from, d = s - t; list.push({ at: s, f: this.blend(x => c(x + d), x => g(x + off), J), busy: 1 }, { at: s + J, f: x => g(x + off + J) }); } else list.push({ at: s, f: x => g(x + off) });
    list.push({ at: end, f: w0 }); this.set(list); return { fade: !same };
  }
  // put the bell down and stand easy
  rest(t, side) {
    const mv = this.mv, was = this.mode; if (was === 'rest') return { fade: false }; const stand = mv && STAND.has(mv.id) && was; this.rested = mv;
    if (!stand) { this.begin('rest', mv, t); this.bell = null; const e = this.easy(mv, side); this.set([{ at: t, f: x => e(x + .1) }]); return { fade: true }; }
    const cur = this.now(t), e0 = { at: t }; let f = this.carry(t), list = [], at = t; const held = (() => { this.sample(t); return this.rig.bq ? { ...this.rig.holds } : {}; })();
    this.bell = mv.down || mv.intro ? this.ground(mv) : null; const B = this.bell;
    if (mv.intro) { // the swing: it may still be landing, or hanging back between the legs
      if (held.R && cur.down) { const o = t - cur.at; list.push({ at, f: x => cur.f(o + x) }); at += cur.down - o; f = this.wait(mv); }
      else if (held.R) { const b = this.after(mv, 0)[0]; list.push({ at, f: this.blend(f, b.f, .25), busy: 1 }, { at: at + .25, f: x => b.f(x + .25) }); at += b.down; f = this.wait(mv); }
    } else if (mv.down && held.R) {
      const d = this.frozen(this.posed(mv, 'down')); if (mv.via) { const v = this.frozen(this.posed(mv, 'via')); const d1 = this.span(f, v, .8); list.push({ at, f: this.blend(f, v, d1, { arc: .07 }), busy: 1 }); at += d1; f = v; }
      const T = this.span(f, d, mv.id === 'deadlift' ? .35 : 1.0); list.push({ at, f: this.blend(f, d, T), busy: 1 }); at += T; f = d;
    }
    const e = this.easy(mv, side), D = this.span(f, e, 1.1, 2.4) * 1.15; list.push({ at, f: this.blend(f, e, D, { step: 1, bell: B, a: undefined }), busy: 1 }, { at: at + D, f: x => e(x + D) }); void e0;
    this.begin('rest', mv, t); this.set(list); return { fade: false };
  }
}
