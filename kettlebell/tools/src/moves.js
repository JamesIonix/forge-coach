// The 22 exercises. Every pose is contact driven: feet, knees, hands and bell are placed, the body follows by inverse kinematics.
// World: y up, the man faces +z, his left is +x. Metres, degrees, seconds.
import { bellR } from './bell.js';
import { basis, v, vec, ap, rx, ry, rz, mul, D2R, smooth, SIDES } from './rig.js';
const sin = d => Math.sin(d * D2R), cos = d => Math.cos(d * D2R), lerp = (a, b, t) => a + (b - a) * t, m = { L: 1, R: -1 };

// ---- keyframes: monotone cubic through every number in the key objects, so held poses really hold and nothing overshoots
const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
function flat(o, p, out) { for (const k in o) { const x = o[k], q = p ? p + '.' + k : k; if (typeof x === 'number') out[q] = x; else if (Array.isArray(x)) x.forEach((n, i) => { out[q + '.' + i] = n; }); else if (isObj(x)) flat(x, q, out); } return out; }
export function track(dur, keys) {
  const ts = keys.map(k => k[0]), n = ts.length, fl = keys.map(k => flat(k[1], '', {})), ch = {};
  for (const name in fl[0]) {
    const y = fl.map(f => f[name]), h = ts.map((t, i) => (i < n - 1 ? ts[i + 1] : ts[0] + dur) - t), d = y.map((a, i) => (y[(i + 1) % n] - a) / h[i]);
    const s = y.map((_, i) => { const a = d[(i + n - 1) % n], b = d[i], ha = h[(i + n - 1) % n], hb = h[i]; if (a * b <= 0) return 0; const w1 = 2 * hb + ha, w2 = hb + 2 * ha; return (w1 + w2) / (w1 / a + w2 / b); });
    ch[name] = { y, s, h };
  }
  return t => {
    t = ((t % dur) + dur) % dur; let i = n - 1; for (let k = 0; k < n - 1; k++) if (t >= ts[k] && t < ts[k + 1]) { i = k; break; } if (t < ts[0]) { t += dur; }
    const out = {};
    for (const name in ch) {
      const { y, s, h } = ch[name], u = Math.min(1, (t - ts[i]) / h[i]), j = (i + 1) % n, u2 = u * u, u3 = u2 * u;
      const val = (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h[i] * s[i] + (-2 * u3 + 3 * u2) * y[j] + (u3 - u2) * h[i] * s[j];
      const p = name.split('.'); let o = out; for (let k = 0; k < p.length - 1; k++) o = o[p[k]] ??= {}; o[p[p.length - 1]] = val;
    }
    return out;
  };
}

export function makeMoves(rig) {
  const S = rig.S, lt = S.L.lt, ls = S.L.ls, lu = S.L.lu, lf = S.L.lf, ANK = rig.r('foot.L').y, a2b = Math.hypot(rig.r('toe.L').x - rig.r('foot.L').x, rig.r('toe.L').z - rig.r('foot.L').z);
  const HX = rig.r('thighB.L').x, SH = rig.r('uarmB.L').sub(rig.hipMid), GR = S.L.grip.length();
  const REACH = (lu + lf + S.L.grip.dot(S.L.D)) * .994;
  const breath = (t, T = 3.6) => .5 - .5 * Math.cos(t / T * Math.PI * 2);
  // foot planted with the ankle above (x, z)
  const foot = (s, x, z, to = 8, o = {}) => ({ p: [m[s] * (x + a2b * sin(to)), 0, z + a2b * cos(to)], to, ...o });
  const feet = (x, z, to, o) => ({ L: foot('L', x, z, to, o), R: foot('R', x, z, to, o) });
  // hip centre from joint angles (shin tilt forwards, knee flexion) above an ankle at (x, z)
  const hipFrom = (shin, knee, x = .15, z = 0, y = ANK) => { const Y = ls * cos(shin) + lt * cos(knee - shin), Z = ls * sin(shin) - lt * sin(knee - shin), dx = x - HX; return [0, y + Math.sqrt(Math.max(.01, Y * Y - dx * dx)), z + Z]; };
  const relaxed = (s, o = {}) => ({ fk: 1, f: 2, a: 9, e: 14, r: 12, t: 12, g: { relax: 1 }, ...o });
  const shoulders = P => { rig.torso(P); const c = rig.Q('chest'), p = rig.at('chest'); const o = {}; for (const s of SIDES) o[s] = p.clone().add(ap(c, rig.r('uarmB.' + s).sub(rig.r('chest')))); o.mid = o.L.clone().add(o.R).multiplyScalar(.5); o.q = c; return o; };
  // two hands side by side on the handle. dir: from the shoulders to the hands
  const twoHands = (P, p, dir, gx = .0455) => { const d = vec(dir).normalize(), N = v(0, -d.z, d.y); return { L: { p: [p.x + gx, p.y, p.z], d, n: N, e: [1, .2, -.4], g: { grip: 1 }, cu: -3 }, R: { p: [p.x - gx, p.y, p.z], d, n: N, e: [-1, .2, -.4], g: { grip: 1 }, cu: -3 } }; };
  const bisect = (lo, hi, f, n = 22) => { for (let i = 0; i < n; i++) { const c = (lo + hi) / 2; if (f(c) > 0) hi = c; else lo = c; } return (lo + hi) / 2; };
  const WRY = .012 + .017, ARM = (lu + lf) * .996; // wrist height over a flat palm, straight arm
  // elbow flexion that the solver really gives for an arm, shoulder girdle movement included
  const elbowOf = (P, s = 'L') => { rig.torso(P); rig.arm(s, P.A[s]); return rig.S[s].elbow + rig.S[s].armErr * 4000 * -1; };
  // wrist distance for a given elbow bend
  const span = e => Math.sqrt(lu * lu + lf * lf + 2 * lu * lf * cos(e));
  // Moves the hand target along dir until the elbow has bend e. The shoulder girdle follows the arm, so this is repeated a few times.
  const fit = (P, s, p, dir, mk, e = 3) => {
    p = p.clone(); const d = vec(dir).normalize(), D = span(e);
    for (let i = 0; i < 6; i++) { const A = mk(p); rig.arm(s, A); const w = vec(A.p).sub(ap(rig.Q('hand.' + s), S[s][A.ref || 'grip'])).sub(rig.at('uarmB.' + s)), b = w.dot(d), q = b * b - w.lengthSq() + D * D; p.addScaledVector(d, -b + Math.sqrt(Math.max(0, q))); }
    return p;
  };
  // grip point from the direction of the upper arm and of the forearm, measured from where the shoulder really ends up
  const placed = (s, u, f, mk) => { let p = null, sh = rig.at('uarmB.' + s); for (let i = 0; i < 6; i++) { const w = sh.clone().addScaledVector(u, lu).addScaledVector(f, lf); if (!p) { rig.arm(s, mk(w)); } p = w.add(ap(rig.Q('hand.' + s), S[s].grip)); rig.arm(s, mk(p)); sh = rig.at('uarmB.' + s); } return p; };
  const M = {};
  // want: real length of the loop, when the keys were written for another length. rep: seconds per counted rep; holds have none.
  const def = (id, o) => { const k = o.want ? o.dur / o.want : 1, f = o.pose, mv = M[id] = { id, fps: 20, ...o, k }; if (k !== 1) { mv.dur = o.want; mv.thumb = o.thumb / k; mv.pose = t => f(t * k); } if (o.reps) mv.rep = mv.dur / o.reps; };
  // the same pose on the other side
  const nx = a => { const q = vec(a); return [-q.x, q.y, q.z]; }, flipLimb = o => { const r = { ...o }; for (const c of ['p', 'k', 'd', 'n', 'e']) if (r[c] && typeof r[c] !== 'number') r[c] = nx(r[c]); for (const c of ['yaw', 'roll']) if (r[c]) r[c] = -r[c]; return r; };
  const flip = P => { const r = { ...P, H: nx(P.H), F: { L: flipLimb(P.F.R), R: flipLimb(P.F.L) }, A: { L: flipLimb(P.A.R), R: flipLimb(P.A.L) } }; for (const c of ['y', 'r', 'sl', 'st', 'nl', 'nt']) if (r[c]) r[c] = -r[c]; return r; };

  // ---------------------------------------------------------------- deadlift
  {
    const W = .195, F = feet(W, 0, 10), K = o => { return { sh: o.sh, kn: o.kn, p: o.p, nf: o.nf ?? 0, bz: o.bz, lift: o.lift, b: o.b || 0, cu: o.cu || 0 }; };
    const hands = (P, y, bz) => { const p = v(0, y, bz), s = shoulders(P); return twoHands(P, p, [0, y - s.mid.y, bz - s.mid.z]); };
    const bp = bisect(55, 78, p => { const P = { p, H: hipFrom(10, 69, W) }; P.A = hands(P, .232, .045); P.A.R.cu = -2; return elbowOf(P, 'R') - 3.5; });
    const bot = { p: bp, sh: 10, kn: 69, bz: .045, lift: 0, nf: -8 }, top = { p: -1, sh: 1, kn: 2, bz: .185, lift: 1, nf: 1 };
    const T = track(4.2, [[0, K(bot)], [.35, K({ ...bot, cu: 1 })], [.80, K({ p: 46, sh: 5, kn: 36, bz: .085, lift: 1, nf: -5 })], [1.12, K({ p: 17, sh: 2, kn: 11, bz: .15, lift: 1, nf: -2 })], [1.38, K(top)], [1.95, K({ ...top, b: 1 })], [2.5, K({ p: 26, sh: 1, kn: 11, bz: .15, lift: 1, nf: -3 })], [3.15, K({ p: 56, sh: 5, kn: 40, bz: .07, lift: 1, nf: -6 })], [3.72, K(bot)]]);
    def('deadlift', { lean: t => T(t).p, reps: 1, want: 4, dur: 4.2, thumb: .82, cam: [-72, 7], pose: t => {
      const P = T(t); P.H = hipFrom(P.sh, P.kn, W); P.F = F; P.br = P.b; const s = shoulders(P);
      const mk = p => { const A = twoHands(P, v(0, p.y, p.z), [0, p.y - s.mid.y, p.z - s.mid.z]).R; A.cu = -2; return A; }, p = fit(P, 'R', v(-.0455, s.mid.y - .6, P.bz), [0, -1, 0], q => mk(q)); p.x = 0; p.y = Math.max(p.y, .232);
      P.A = twoHands(P, p, [0, p.y - s.mid.y, p.z - s.mid.z]); for (const q of SIDES) P.A[q].cu = -2; const tilt = lerp(0, .10, smooth(P.p, 40, 0)); P.B = { p, a: [1, 0, 0], u: [0, 1, tilt] }; return P;
    } });
  }
  // ---------------------------------------------------------------- swing: hips drive, bell is a pendulum from the shoulders
  {
    const W = .280, F0 = feet(W, 0, 18), F = { L: { ...F0.L, ko: 9 }, R: { ...F0.R, ko: 9 } }, T0 = 1.7;
    const K = (p, sh, kn, th, lag, nf = -.15 * p) => ({ sh, kn, p, th, lag, nf });
    const P1 = K(61, 2, 32, -47, -6);
    const T = track(T0, [[0, P1], [.13, K(54, 2, 28, -37, -2)], [.25, K(33, 2, 17, -9, 4)], [.36, K(8, 1, 5, 22, 6)], [.45, K(-1, 1, 2, 44, 4)], [.60, K(-1, 1, 2, 69, 0)], [.76, K(-1, 1, 2, 79, -3)], [.88, K(-1, 1, 2, 79, -5)], [1.04, K(-1, 1, 2, 66, -4)], [1.20, K(-1, 1, 2, 38, -2)], [1.31, K(1, 1, 3, 14, 0)], [1.38, K(13, 1, 8, 4, 2)], [1.46, K(35, 2, 18, -12, 0)], [1.57, K(55, 2, 28, -39, -5)]]);
    // long arms from the shoulders in direction th
    const arms = (P, th, e = 3) => { const s = shoulders(P), d = v(0, -cos(th), sin(th)), mk = q => twoHands(P, v(0, q.y, q.z), d).R, p = fit(P, 'R', s.mid.clone().addScaledVector(d, .6), d, mk, e); p.x = 0; return p; };
    const bell = (p, b) => ({ p, a: [1, 0, 0], u: [0, cos(b), -sin(b)] });
    const pose = P => { P.H = hipFrom(P.sh, P.kn, W); P.F = F; P.br = smooth(P.th, 0, 70) * -.3 + .5; const p = arms(P, P.th); P.A = twoHands(P, p, [0, -cos(P.th), sin(P.th)]); P.B = bell(p, P.th + P.lag); return P; };
    // The start, shown once: bell a foot in front, hinge, grip, tip the handle back, hike.
    const Z = .455, lowest = b => { let l = 9; for (let i = 0; i <= 40; i++) { const y = .0015 + i / 40 * .17; l = Math.min(l, (y - .232) * cos(b) - (i ? bellR(y) : BASE) * Math.abs(sin(b))); } return l; }, BASE = bellR(.004) * .98;
    const tipped = b => { const r = BASE * .9; return v(0, -lowest(b), Z - r + r * cos(b) - .232 * sin(b)); }; // handle height keeps the lowest point on the floor
    const t0 = 0, tHinge = .45, tGrip = 1.75, tTip = 2.1, tHike = 2.5, tEnd = 3.05, TIP = 24, setup = { sh: 7, kn: 65 };
    const gripAt = (P, b) => { const p = tipped(b), s = shoulders(P); return [p, twoHands(P, p, [0, p.y - s.mid.y, p.z - s.mid.z])]; };
    const pitchFor = (sh, kn, b) => bisect(50, 88, p => { const P = { p, H: hipFrom(sh, kn, W) }; P.A = gripAt(P, b)[1]; return elbowOf(P, 'R') - 3.2; }, 18);
    let held, start;
    const intro = t => { const P = intro0(t), w = smooth(t, 0, 1); P.nf = (P.nf || 0) + smooth(t, tHike, tEnd) * .24 * (T(-.1).p - T(0).p); P.nt = (P.nt || 0) + 1.1; P.nl = (P.nl || 0) + .7; void w; return P; };
    const intro0 = t => {
      held ??= pitchFor(setup.sh, setup.kn, 0);
      const u = smooth(t, tHinge, tGrip - .1), tip = smooth(t, tTip, tHike), P = { br: .5 };
      if (t <= tHike) {
        P.sh = lerp(1, setup.sh, u); P.kn = lerp(3, setup.kn, u * u * .35 + u * .65); const b = TIP * tip; P.p = t < tGrip ? lerp(-1, held, u) : pitchFor(P.sh, P.kn, b); P.nf = -.15 * P.p; P.H = hipFrom(P.sh, P.kn, W); P.F = F;
        const s = shoulders(P), [gp, GA] = gripAt(P, b), w = smooth(t, tHinge + .35, tGrip);
        if (w >= 1) P.A = GA; else { P.A = {}; for (const q of SIDES) { const o = GA[q], x = m[q], hang = fit(P, q, v(x * .235, s.mid.y - .6, s.mid.z + .05), [x * .06, -1, .08], c => ({ ...o, p: c, d: [x * .05, -1, .08], n: [-x * .8, 0, -.6] }), 12), g = smooth(t, tGrip - .12, tGrip + .12);
          P.A[q] = { ...o, p: hang.lerp(vec(o.p).add(v(x * .02 * (1 - w), .05 * Math.sin(Math.PI * w), 0)), w), d: v(x * .05, -1, .08).lerp(vec(o.d), w), n: v(-x * .8, 0, -.6).lerp(vec(o.n), w), g: { relax: 1 - w * .6 - g * .4 + .001, grip: w * .5 + g * .5 } }; } }
        if (t < tGrip + .12 && w >= 1) { const g = smooth(t, tGrip - .12, tGrip + .12); for (const q of SIDES) P.A[q].g = { relax: (1 - g) * .4 + .001, grip: .5 + .5 * g }; }
        if (w < 1) { rig.torso(P); for (const q of SIDES) for (let i = 0; i < 4; i++) { rig.arm(q, P.A[q]); const e = rig.S[q].armErr; if (e > 0) P.A[q].p = vec(P.A[q].p).add(rig.at('uarmB.' + q).sub(vec(P.A[q].p)).normalize().multiplyScalar(e * 1.3 + .001)); } } // never reach further than the arm is long
        P.B = bell(gp, b); return P;
      }
      // hike: the bell is thrown back between the thighs while the hips rise a little
      if (!start) { const p = pitchFor(setup.sh, setup.kn, TIP), Q = { p, H: hipFrom(setup.sh, setup.kn, W) }, s = shoulders(Q); Q.A = gripAt(Q, TIP)[1]; rig.arm('R', Q.A.R); const g = tipped(TIP); start = { p, th: Math.atan2(g.z - s.mid.z, s.mid.y - g.y) / D2R }; }
      const x = (t - tHike) / (tEnd - tHike), k = smooth(x, 0, 1);
      P.sh = lerp(setup.sh, P1.sh, k); P.kn = lerp(setup.kn, P1.kn, smooth(x, -.1, .8)); P.p = lerp(start.p, P1.p, smooth(x, 0, .9)); P.nf = -.15 * P.p; P.th = lerp(start.th, P1.th, k); P.lag = 0; pose(P); P.br = .5;
      const b = lerp(TIP, P1.th + P1.lag, k), low = P.B.p.y + lowest(b) - .001; if (low < 0) { P.B.p.y -= low; P.A = twoHands(P, P.B.p, [0, -cos(P.th), sin(P.th)]); } P.B = bell(P.B.p, b); return P;
    };
    def('swing', { lean: t => T(t).p, reps: 1, dur: T0, fps: 40, thumb: .82, cam: [-90, 4], intro: { dur: tEnd, fps: 24, pose: intro, keys: [0, tGrip + .2, tHike, tEnd], times: { t0, tGrip, tTip, tHike } }, pose: t => pose(T(t)) });
  }
  // ---------------------------------------------------------------- squats
  const GB = { t: 38, y: .082, z: .285, e: .15, f: -.10, cf: 2 };
  const squat = (dur, times, bot, W, to, extra) => { const K = (sh, kn, p, o = {}) => ({ sh, kn, p, nf: -p * .35, b: 0, a: 0, ...o }); return track(dur, times(K, bot)); };
  {
    const W = .185, F = feet(W, 0, 20, { ko: 6 });
    const T = squat(4.0, K => [[0, K(1, 2, 2)], [.35, K(1, 3, 3, { b: 1 })], [1.0, K(15, 52, 17)], [2.05, K(29, 116, 29)], [2.45, K(29, 116, 29)], [2.95, K(19, 70, 24)], [3.45, K(4, 12, 6)], [3.7, K(1, 2, 2)]], null, W);
    def('goblet', { lean: t => T(t).p, reps: 1, dur: 4, thumb: 2.2, cam: [-38, 6], pose: t => {
      const P = T(t); P.H = hipFrom(P.sh, P.kn, W); P.F = F; P.br = P.b; rig.torso(P); const c = rig.Q('chest'), cp = rig.at('chest');
      const TL = GB.t, u0 = v(0, cos(TL), -sin(TL)), fr = v(0, sin(TL), cos(TL)), p = cp.clone().add(ap(c, v(0, GB.y, GB.z).addScaledVector(u0, .144))); P.B = { p, a: [1, 0, 0], u: ap(c, u0) };
      P.A = {}; for (const s of SIDES) { const q = m[s]; P.A[s] = { p: p.clone().add(ap(c, v(q * .080, 0, 0).addScaledVector(u0, -.040))), d: ap(c, v(-q * .10, .88, .50)), n: ap(c, v(-q, .02, -.05)), e: ap(c, v(q * GB.e, -.85, GB.f)), g: { grip: 1 }, cu: -2, cf: GB.cf }; } return P;
    } });
  }
  {
    const W = .185, F = feet(W, 0, 20, { ko: 6 });
    const T = squat(3.6, K => [[0, K(1, 2, 0)], [.35, K(1, 3, 1, { b: 1 })], [1.1, K(14, 50, 19, { a: 50 })], [2.15, K(28, 113, 36, { a: 100 })], [2.4, K(28, 113, 36, { a: 100 })], [2.8, K(18, 66, 27, { a: 72 })], [3.2, K(4, 12, 7, { a: 20 })], [3.45, K(1, 2, 0)]], null, W);
    def('airsquat', { lean: t => T(t).p, reps: 1, dur: 3.6, thumb: 2.25, cam: [-42, 6], pose: t => { const P = T(t); P.H = hipFrom(P.sh, P.kn, W); P.F = F; P.br = P.b; P.A = {}; const k = smooth(P.a, 0, 60); for (const s of SIDES) P.A[s] = { fk: 1, f: 3 + P.a * 1.26, a: 8 - 4 * k, e: 12 - 7 * k, r: 10 * (1 - k), t: 14 + 60 * k, g: { relax: 1 - k + .01, flat: k } }; return P; } });
  }
  // ---------------------------------------------------------------- hip hinge drill
  {
    const W = .13, F = feet(W, 0, 6), HG = { k: .90, o: .100 }, K = (sh, kn, p, z, b = 0) => ({ sh, kn, p, nf: -p * .12, hy: z, b });
    const T = track(3.2, [[0, K(4, 11, 0, 0)], [.3, K(3, 17, 10, .08, 1)], [1.55, K(1, 21, 54, 1)], [1.9, K(1, 21, 54, 1)], [2.3, K(2, 18, 28, .34)], [2.62, K(3, 11, 2, .0)], [2.8, K(4, 11, 0, 0)]]);
    def('hinge', { lean: t => T(t).p, reps: 1, dur: 3.2, thumb: 1.7, cam: [-90, 4], pose: t => {
      const P = T(t); P.H = hipFrom(P.sh, P.kn, W); P.F = F; P.br = P.b; const f = P;
      rig.torso(P); P.A = {}; for (const s of SIDES) rig.leg(s, F[s], P);
      for (const s of SIDES) { const hip = rig.at('thighB.' + s), kn = rig.at('shin.' + s), dir = kn.clone().sub(hip).normalize(), fr = v(0, -dir.z, dir.y).negate(); if (fr.z < 0) fr.negate();
        const k = lerp(.36, HG.k, P.hy), p = hip.clone().addScaledVector(dir, lt * k).addScaledVector(fr, lerp(.142, HG.o, P.hy)); p.x += m[s] * .012;
        P.A[s] = { p, ref: 'palm', d: dir.clone().addScaledVector(v(-m[s], 0, 0), .10), n: fr.clone().negate(), e: [m[s] * .8, .1, -1], g: { flat: .75, relax: .25 } }; } void f; return P;
    } });
  }
  // ---------------------------------------------------------------- one-arm row (bell right, left leg in front, left forearm on the thigh)
  {
    const RW = { hy: .682, p: 40, fz: .350, bz: -.72, hl: 48, up: .058, x: .095 }, FL = foot('L', .12, RW.fz, 4), FR = { p: [-.12, 0, RW.bz + a2b], to: 8, hl: RW.hl };
    let sup; let lowP; const base = { H: [0, RW.hy, 0], p: RW.p, sv: [5, 1, -3], y: 0, r: 0 };
    const T = track(3.8, [[0, { u: 0, b: 0 }], [.85, { u: 1, b: .2 }], [1.75, { u: 1, b: .3 }], [2.5, { u: .5, b: .6 }], [3.3, { u: 0, b: 1 }]]);
    def('row', { reps: 1, dur: 3.8, thumb: 1.3, cam: [-52, 9], pose: (t, low) => {
      const k = T(t), P = { ...base, H: [...base.H], F: { L: FL, R: FR }, nf: -12, br: k.b * .7 }; if (low) { if (!sup) M.row.pose(0); const u0 = v(-sin(1.5) * .3, -cos(1.5), -sin(1.5)).normalize(); P.p = lowP ??= bisect(RW.p, RW.p + 40, a => { P.p = a; rig.torso(P); return .2325 - placed('R', u0, v(0, -1, 0), q => ({ p: q, d: [0, -1, 0], n: [1, 0, 0], e: u0.clone().add(v(-.02, .02, -.05)), g: { grip: 1 }, cu: -3, cf: 5 })).y; }, 14); } rig.torso(P);
      if (!sup) { // left elbow: the point on top of the thigh that the upper arm can just reach, so it really carries weight
        rig.leg('L', FL, P); const kn = rig.at('shin.L'), hip = rig.at('thighB.L'), td = kn.clone().sub(hip).normalize(), up = v(0, -td.z, td.y); if (up.y < 0) up.negate(); let el = kn.clone(), A;
        for (let i = 0; i < 8; i++) { const fd = td.clone().multiplyScalar(.36).add(v(-.93, 0, 0)).normalize(); A = { ref: 'wrist', p: el.clone().addScaledVector(fd, lf), d: fd.clone().add(v(0, -.10, 0)), n: up.clone().negate(), e: el.clone().sub(rig.at('uarmB.L')).add(v(.02, 0, -.02)), g: { relax: .3, fist: .7 }, cu: 8, cf: -6 }; rig.arm('L', A);
          const o = kn.clone().addScaledVector(up, RW.up).add(v(RW.x, 0, 0)).sub(rig.at('uarmB.L')), b = o.dot(td), q = b * b - o.lengthSq() + lu * lu, x = q > 0 ? -b - Math.sqrt(q) : -b, x2 = q > 0 ? -b + Math.sqrt(q) : -b; el = kn.clone().addScaledVector(up, RW.up).add(v(RW.x, 0, 0)).addScaledVector(td, x2 < -.04 ? x2 : Math.min(x, -.04)); }
        sup = A; }
      const al = lerp(1.5, 80, k.u), out = .30, u = v(-sin(al) * out, -cos(al), -sin(al)).normalize(), mk = p => ({ p, d: [0, -1, 0], n: [1, 0, 0], e: u.clone().add(v(-.02, .02, -.05)), g: { grip: 1 }, cu: -3 + 4 * k.u, cf: 5 - 17 * k.u }), p = placed('R', u, v(0, -1, 0), mk);
      P.A = { L: sup, R: mk(p) }; P.B = { p, a: [0, 0, 1], u: [0, 1, 0] }; return P;
    } });
  }
  // ---------------------------------------------------------------- lying on the back
  const lie = (o = {}) => ({ H: [0, .098, 0], p: -90, sv: [0, 0, 0], nf: 4, ...o });
  const lyingFeet = (z, x = .13, o = {}) => ({ L: foot('L', x, z, 6, { lying: 1, ...o }), R: foot('R', x, z, 6, { lying: 1, ...o }) });
  {
    const F = lyingFeet(.50, .15), T = track(3.6, [[0, { u: 0, b: 1 }], [.95, { u: 1, b: .1 }], [1.35, { u: 1, b: .15 }], [3.0, { u: 0, b: .9 }]]);
    def('floorpress', { reps: 1, dur: 3.6, thumb: .5, mat: [0, .02, .70, 1.62], cam: [-20, 35], pose: t => {
      const k = T(t), P = lie({ F, br: k.b * .8 }); rig.torso(P);
      // the forearm stays vertical: the hand is always straight above the elbow, which swings up and in from the floor
      const A = 47, turn = 45 - 20 * k.u, ax = v(sin(turn), 0, -cos(turn)); // index finger side points in and towards the head, the palm towards the feet
      const up = v(0, 1, 0); let u, p; const mk = q => ({ p: q, d: [0, 1, 0], n: v(cos(turn), 0, sin(turn)), e: u.clone().add(v(-.03, -.05, .03)), g: { grip: 1 }, cu: -4, cf: -4 });
      let sy = rig.at('chest').y; for (let i = 0; i < 3; i++) { const b0 = Math.asin((.048 - sy) / lu) / D2R, be = lerp(b0, 86.5, k.u); u = v(-sin(A) * cos(be), sin(be), cos(A) * cos(be)); p = placed('R', u, up, mk); if (k.u < .02 || !i) sy = rig.at('uarmB.R').y; }
      P.A = { R: mk(p), L: { ref: 'palm', p: [.565, .012, -.045], d: [.62, 0, .8], n: [0, -1, 0], e: [.3, 0, -1], g: { flat: 1 } } };
      const nn = vec(P.A.R.n), back = nn.clone().negate(); // back of the hand
      const bd = back.clone().multiplyScalar(sin(70)).add(v(0, -cos(70), 0)); P.B = { p, a: ax, u: bd.negate() }; return P;
    } });
  }
  {
    const F = lyingFeet(.332, .13), hz = 0; const T = track(3.6, [[0, { u: 0, b: 1 }], [.95, { u: 1, b: .1 }], [1.45, { u: 1.0, b: .3 }], [1.95, { u: 1, b: .15 }], [3.25, { u: 0, b: .8 }]]);
    def('bridge', { reps: 1, dur: 3.6, thumb: 1.4, mat: [0, -.03, .70, 1.65], cam: [-90, 7], pose: t => {
      const k = T(t), ang = 29 * k.u; // the shoulders stay, the trunk turns about them
      const P = lie({ F, br: k.b * .6 }); const L = Math.hypot(SH.y, .0), sy = .098, sz = -SH.y; P.p = -90 - ang; P.H = [0, sy + sin(ang) * L * .985, sz + cos(ang) * L]; P.nf = 5 + ang * 1.04; P.sv = [-1 * k.u, 0, 1 * k.u];
      P.A = {}; for (const s of SIDES) P.A[s] = { ref: 'palm', p: [m[s] * .335, .012, .125], d: [m[s] * .10, 0, 1], n: [0, -1, 0], e: [m[s] * 1, .1, -.2], g: { flat: 1 }, cu: -3 }; return P;
    } });
  }
  {
    const T0 = 9.6, half = T0 / 2, U = track(T0, [[0, { l: 0, b: .8 }], [.4, { l: 0, b: 1 }], [2.2, { l: 1, b: .1 }], [2.7, { l: 1, b: 0 }], [4.3, { l: 0, b: .8 }]]), kn0 = ls;
    def('deadbug', { reps: 1, want: 7, dur: T0, thumb: 2.4, mat: [0, -.05, .70, 1.70], cam: [-90, 6], pose: t => {
      const a = U(t).l, b = U(t - half).l, br = U(t).b + U(t - half).b - .8; // a: right arm and left leg, b: left arm and right leg
      const P = lie({ F: {}, br: Math.max(0, br) * .7 }), hy = .098; const leg = (s, u) => { const h = 90 - 72 * u, kf = 90 - 84 * u, x = m[s] * lerp(.115, .10, u); const kz = lt * cos(h), ky = hy + lt * sin(h), sa = h - kf; return { ank: 1, p: [x, ky + ls * sin(sa), kz + ls * cos(sa)], pitch: -90 + sa * -1 + 12 * (1 - u) * 0 + lerp(18, 26, u), to: 2, k: [0, 1, .15] }; };
      P.F = { L: leg('L', a), R: leg('R', b) }; const arm = u => ({ fk: 1, f: 90 + 78 * u, a: lerp(2, 5, u), e: 4, r: 0, t: 8 + 10 * u, g: { flat: .6, relax: .4 }, cf: 4 * (1 - u) }); P.A = { R: arm(a), L: arm(b) }; return P;
    } });
  }
  // ---------------------------------------------------------------- push-ups and planks: the body is one line from ankle to shoulder
  const line = (slope, x, hl, z0 = 0, o = {}) => { // ankles follow from the balls of the feet
    const f = s => ({ p: [m[s] * x, 0, z0], to: 0, hl, pitch: o.tp || 0, k: [0, -1, 0], tc: 0 }); const F = { L: f('L'), R: f('R') };
    rig.torso({ H: [0, 1, 0] }); rig.leg('L', F.L, {}); const a = rig.S.L.ankTarget; const len = (lt + ls) * .9992, dx = Math.abs(x) - HX, l = Math.sqrt(len * len - dx * dx);
    return { H: [0, a.y + l * sin(slope), a.z + l * cos(slope)], p: 90 - slope, F };
  };
  {
    const hx = .315, low = 3.3, T = track(3.2, [[0, { u: 0, b: 1 }], [1.5, { u: 1, b: .9 }], [1.72, { u: 1, b: .9 }], [2.6, { u: 0, b: .1 }], [2.95, { u: 0, b: .5 }]]);
    const puArm = (s, hz, u) => ({ ref: 'palm', p: [m[s] * hx, .012, hz], d: [m[s] * .06, 0, 1], n: [0, -1, 0], e: [m[s] * .55, .45, -1], g: { flat: 1 }, cf: 5 - 13 * u, cu: 2 }); const at = (sl, u) => { const P = line(sl, .10, 74 + 6 * u); P.p -= 4; P.sv = [6, 1, -4]; return P; }, hz = shoulders(at(low, 1)).mid.z - .095;
    const tops = bisect(10, 32, a => { const P = at(a, 0); P.A = { L: puArm('L', hz, 0) }; return 5 - elbowOf(P); });
    def('pushup', { reps: 1, dur: 3.2, thumb: 1.6, mat: [0, .80, .70, 1.98], cam: [-68, 13], pose: t => {
      const k = T(t), sl = lerp(tops, low, k.u), P = at(sl, k.u); P.nf = -14 - 5 * k.u; P.br = k.b * .5; P.A = {};
      for (const s of SIDES) P.A[s] = puArm(s, hz, k.u); return P;
    } });
  }
  {
    const BY = .90, low = 44, T = track(3.2, [[0, { u: 0, b: 1 }], [1.6, { u: 1, b: .9 }], [1.82, { u: 1, b: .9 }], [2.72, { u: 0, b: .1 }], [2.98, { u: 0, b: .5 }]]);
    const inArm = (s, z, u) => ({ ref: 'palm', p: [m[s] * .335, BY + .012, z], d: [m[s] * .05, 0, 1], n: [0, -1, 0], e: [m[s] * .75, -.1, -.9], g: { flat: 1 }, cf: 5 - 12 * u }), at = (sl, u) => { const P = line(sl, .11, 24 + 16 * u); P.p -= 4; P.sv = [6, 1, -4]; return P; };
    const hz = shoulders(at(low, 1)).mid.z + .16, tops = bisect(low + 4, 85, a => { const P = at(a, 0); P.A = { L: inArm('L', hz, 0) }; return 5 - elbowOf(P); });
    def('incline', { reps: 1, dur: 3.2, thumb: 1.7, cam: [-74, 7], bench: { y: BY, z: hz - .075 }, pose: t => {
      const k = T(t), P = at(lerp(tops, low, k.u), k.u); P.nf = -8 - 4 * k.u; P.br = k.b * .5; P.A = {};
      for (const s of SIDES) P.A[s] = inArm(s, hz, k.u); return P;
    } });
  }
  {
    // forearm plank: solve the slope that puts the shoulders one upper arm above the elbows
    const pl = c => { const P = line(c, .09, 78); P.p -= 9; P.sv = [11, 3, -4.5]; return P; }, ey = .056, want = ey + lu * .995; let a = 0, b = 25; for (let i = 0; i < 24; i++) { const c = (a + b) / 2, P = pl(c); shoulders(P).mid.y > want ? b = c : a = c; } const sl = a, P0 = pl(sl), s0 = shoulders(P0), ez = (() => { let z = s0.mid.z; for (let i = 0; i < 5; i++) { rig.torso(P0); rig.arm('L', { ref: 'wrist', p: [.185, .050, z + lf], d: [-.02, 0, 1], n: [-.75, -.6, 0], e: [.1, -1, -.02], cf: 6 }); z = rig.at('uarmB.L').z; } return z; })();
    def('plank', { dur: 7.2, thumb: 1, mat: [0, .80, .70, 1.98], cam: [-80, 8], pose: t => {
      const br = breath(t, 3.6), P = line(sl + .22 * (br - .5), .09, 78); P.p -= 9; P.nf = -9 + br; P.br = br * 1.3 - .2; P.sv = [11, 3, -5 + br]; P.A = {};
      for (const s of SIDES) P.A[s] = { ref: 'wrist', p: [m[s] * .185, .050, ez + lf], d: [m[s] * -.02, 0, 1], n: [m[s] * -.75, -.6, 0], e: [m[s] * .1, -1, -.02], g: { fist: 1 }, cf: 6 }; return P;
    } });
  }
  {
    const yR = .056, len = (lt + ls) * .9992;
    const build = (sl, br) => { // lying on the right side, head towards -x, chest to the camera
      const r = 90 - sl, ax = v(-sin(r), cos(r), 0), dn = v(-cos(r), -sin(r), 0); const ankR = v(.62, yR, 0), hipR = ankR.clone().addScaledVector(ax, len), H = hipR.clone().addScaledVector(dn, -HX);
      const ankL = ankR.clone().add(v(.02, .094, .0)); return { H: [H.x, H.y, 0], p: 0, r, br, F: { R: { ank: 1, p: ankR, roll: r + 4, to: 0, k: [0, 0, 1], pitch: -4 }, L: { ank: 1, p: ankL, roll: r - 3, to: 0, k: [0, 0, 1], pitch: -4 } } };
    };
    const want = .054 + lu * .995; let a = 0, b = 30; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; shoulders(build(c, 0)).R.y > want ? b = c : a = c; } const sl = a; const sh = shoulders(build(sl, 0)).R;
    const SD = .205, T = track(7.6, [[0, { d: 1 }], [.3, { d: 1 }], [1.25, { d: 0 }], [6.2, { d: 0 }], [7.3, { d: 1 }]]);
    def('sideplank', { dur: 7.6, thumb: 3, mat: [-.15, 0, 2.0, .75], cam: [6, 9], T, pose: (t, K0) => {
      const k = K0 || T(t), br = breath(t - 1.2, 3.8), P = build(sl, br); const drop = SD * k.d; P.H[1] -= drop; // the hip goes down to the mat, both ends stay
      const lg = Math.asin(drop / len) / D2R; P.r += lg; P.nf = 0; P.H[0] = .62 - Math.sqrt(len * len - (P.H[1] - yR - HX * sin(P.r)) ** 2) + HX * cos(P.r) + .017 * k.d; // the pelvis follows the legs, the waist bends until the shoulder is back over the elbow
      P.sl = k.d < .001 ? 0 : -bisect(0, 60, a => { P.sl = -a; const q = shoulders(P).R; return q.y - .054 - Math.sqrt(Math.max(0, (lu * .995) ** 2 - (q.x - sh.x) ** 2)); }, 14); P.nl = 3 - P.sl * .45;
      P.A = { R: { ref: 'wrist', p: [sh.x, .040, lf + .004], d: [0, -.03, 1], n: [0, -1, 0], e: [0, -1, -.05], g: { flat: .5, relax: .5 }, cu: 8 }, L: {} };
      const pq = mul(rz(P.r)), hp = ap(pq, v(.178, .080, .020)).add(vec(P.H)); P.A.L = { ref: 'palm', p: hp, d: ap(pq, v(-.22, -.50, .84)), n: ap(pq, v(-1, -.05, -.24)), e: ap(pq, v(1, .25, -.55)), g: { flat: .8, relax: .2 } }; return P;
    } });
  }
  // ---------------------------------------------------------------- on hands and knees
  const KY = .031, ankY = .062; // the front of the shin and the kneecap lie this far under the joint
  const four = (o = {}) => ({ H: [0, KY + lt * .9995, 0], p: 65, sv: [5, 0, -4], nf: -8, ...o });
  const kneelFoot = (s, x, z = 0, o = {}) => ({ ank: 1, p: [m[s] * x, ankY + .012, z - Math.sqrt(ls * ls - .016 ** 2)], pitch: 158, to: -2, yaw: 0, k: [0, -.6, 1], ...o }); // top of the foot on the mat
  const fourHand = (s, z, o = {}) => ({ ref: 'palm', p: [m[s] * .205, .012, z], d: [m[s] * .03, 0, 1], n: [0, -1, 0], e: [m[s] * .5, 0, -1], g: { flat: 1 }, ...o });
  // trunk pitch that gives straight arms over hands under the shoulders
  const straightFour = (P, s, z, o, n = 14) => (P.p = bisect(25, 110, p => { P.p = p; P.A = { [s]: fourHand(s, z, o) }; return elbowOf(P, s) - 5; }, n));
  const HANDZ = (() => { const P = four(); let z = .4; for (let i = 0; i < 6; i++) { straightFour(P, 'L', z + .058, { cf: 4 }); z = rig.at('uarmB.L').z; } return z; })(), FP = (() => { const P = four(); straightFour(P, 'L', HANDZ + .058, { cf: 4 }); return P.p; })();
  {
    const T0 = 10, half = 5, U = track(T0, [[0, { l: 0, b: .8 }], [.2, { l: 0, b: 1 }], [1.5, { l: 1, b: .2 }], [2.6, { l: 1, b: .7 }], [3.65, { l: 1, b: .2 }], [4.9, { l: 0, b: .8 }]]), hz = HANDZ + .058;
    def('birddog', { reps: 1, want: 7, dur: T0, thumb: 2.6, mat: [0, .02, .70, 1.72], cam: [-76, 9], pose: t => {
      const A = U(t), B = U(t - half), a = A.l, b = B.l; // a: right arm, left leg
      const shift = .028 * (smooth(a, 0, .35) - smooth(b, 0, .35)); const P = four({ br: (A.b + B.b - .8) * .7 }); P.H = [-shift * 1, P.H[1], .004]; P.p = FP; P.r = 1.2 * (b - a); straightFour(P, b > a ? 'R' : 'L', hz, { cf: 4 }, 12);
      // support is right knee and left hand when a = 1, so weight moves towards the right knee
      P.F = {}; for (const s of SIDES) { const u = s === 'L' ? a : b, hip = vec(P.H).add(v(m[s] * HX, 0, 0)), th = 90 - 12 + 0; void th; const hipA = lerp(0, 84.5, smooth(u, .0, 1)), knee = lerp(90, 3, Math.pow(u, 1.15)); // thigh angle from straight down towards the back
        const kx = v(0, -cos(hipA), -sin(hipA)), sd = v(0, -cos(hipA + knee), -sin(hipA + knee)); const k0 = v(m[s] * .115, KY, .0), an = hip.clone().addScaledVector(kx, lt * .9995).addScaledVector(sd, ls * .9995); const rest = kneelFoot(s, .115);
        const pk = smooth(u, 0, .14), px = lerp(rest.p[0], an.x, pk), py = lerp(rest.p[1], an.y, pk) + .0, pz = lerp(rest.p[2], an.z, pk); P.F[s] = { ...rest, p: [px, Math.max(py, rest.p[1]) + .050 * Math.sin(Math.PI * Math.min(1, u / .4)), pz], pitch: lerp(158, 112, smooth(u, .1, 1)), k: [0, -1, lerp(.7, .15, u)] }; void k0; }
      P.A = {}; for (const s of SIDES) { const u = s === 'R' ? a : b; if (u < .001) { P.A[s] = fourHand(s, hz, { cf: 4 }); continue; } const sh = shoulders(P)[s], w = smooth(u, 0, 1), ang = lerp(-6, 96, w); // hand leaves the mat and swings up in front
        const L = (lu + lf + .07) * lerp(.97, 1.16, w * w), lift = v(sh.x + m[s] * .01, sh.y - L * cos(ang) , sh.z + L * sin(ang)), st = v(m[s] * .205, .012, hz), q = smooth(u, 0, .42), p = v(st.x, st.y, st.z).lerp(lift, q); p.y = Math.max(p.y, .012) + .075 * Math.sin(Math.PI * Math.min(1, u / .36)) * (u < .36 ? 1 : 0);
        const d = v(0, lerp(0, .12, w) - .06 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (u < .625 ? 1 : 0), 1), roll = 80 * smooth(u, .15, .9); P.A[s] = { ref: 'palm', p, d, n: [-m[s] * sin(roll), -cos(roll), 0], e: [m[s] * .6, -.5, -.5], g: { flat: 1 }, cf: 4, cu: 10 * w }; }
      return P;
    } });
  }
  {
    const K = o => ({ a: 5, b: 0, c: -4, nf: -8, cf: 4, br: .5, ...o }), cat = K({ a: 15, b: 21, c: 17, nf: 30, cf: 12, br: 0 }), cow = K({ a: -15, b: -13, c: -9, nf: -16, cf: -3, br: 1 });
    const T = track(5.2, [[0, cow], [.35, cow], [2.35, cat], [2.75, cat], [4.95, cow]]);
    def('catcow', { reps: 1, dur: 5.2, thumb: 2.6, mat: [0, .02, .70, 1.72], cam: [-90, 5], pose: t => {
      const P = T(t), l = T(t - .2), n = T(t - .35); P.sv = [P.a, l.b, l.c]; P.nf = n.nf; P.F = { L: kneelFoot('L', .115), R: kneelFoot('R', .115) }; P.br = l.br;
      // straight arms over fixed hands: solve the pelvic tilt, then share what is left between hips and shoulders
      const hz = HANDZ + .058; let dz = 0; for (let k = 0; k < 4; k++) { P.H = [0, KY + Math.sqrt(lt * lt - dz * dz) * .9995, dz]; straightFour(P, 'L', hz, { cf: l.cf }, 15); const e = HANDZ - rig.at('uarmB.L').z; dz = Math.max(-.02, Math.min(.02, dz + e * .7)); }
      P.A = {}; for (const q of SIDES) P.A[q] = fourHand(q, hz, { cf: l.cf }); return P;
    } });
  }
  {
    const FL = foot('L', .11, .435, 4), kx = -.105, T = track(8.6, [[0, { a: -1, p: 9, tk: 0, b: 0 }], [.3, { a: -1, p: 9, tk: 0, b: 0 }], [1.25, { a: -1, p: -8, tk: 1, b: .4 }], [1.6, { a: -1, p: -8, tk: 1, b: .5 }], [3.0, { a: 12, p: -8, tk: 1, b: 1 }], [4.7, { a: 12.8, p: -8, tk: 1, b: 0 }], [5.9, { a: 13.4, p: -8, tk: 1, b: 1 }], [7.0, { a: 14, p: -8, tk: 1, b: 0 }], [8.3, { a: -1, p: 9, tk: 0, b: .4 }]]);
    def('hipstretch', { dur: 8.6, keyT: [.1, 1.45, 5], thumb: 5, mat: [0, .0, .70, 1.45], cam: [-84, 6], T, pose: (t, K0) => {
      const k = K0 || T(t), P = { p: k.p, sv: [lerp(-9, 5, k.tk), lerp(-2, 2, k.tk), 0], br: k.b, nf: 1 }; const kn = v(kx, KY, 0), hip = kn.clone().add(v(kx * -1 - HX, lt * cos(k.a), lt * sin(k.a))); P.H = [0, hip.y, hip.z];
      P.F = { L: FL, R: { ...kneelFoot('R', .105), k: [0, -.4, 1] } }; P.F.R.p = [kx, ankY + .012, -Math.sqrt(ls * ls - .016 ** 2)]; P.A = {};
      rig.torso(P); rig.leg('L', FL, P); const h = rig.at('thighB.L'), kl = rig.at('shin.L'), dir = kl.clone().sub(h).normalize(), up = v(0, -dir.z, dir.y); if (up.y < 0) up.negate();
      for (const s of SIDES) { const p = kl.clone().addScaledVector(dir, s === 'L' ? -.075 : -.100).addScaledVector(up, s === 'L' ? .066 : .072); p.x += s === 'L' ? .030 : -.045; P.A[s] = { ref: 'palm', p, d: dir.clone().add(v(-m[s] * .28, -.12, 0)), n: up.clone().negate().add(v(-m[s] * .25, 0, 0)), e: [m[s] * 1, -.4, -.7], g: { flat: .5, relax: .5 }, cf: 5 }; } return P;
    } });
  }
  {
    const T = track(9, [[0, { b: 0 }], [2.2, { b: 1 }], [4.5, { b: 0 }], [6.7, { b: 1 }]]);
    const cpArm = (s, z) => ({ ref: 'palm', p: [m[s] * .205, .012, z], d: [m[s] * .04, 0, 1], n: [0, -1, 0], e: [m[s] * 1, .05, -.1], g: { flat: 1 }, cf: 4 }), kf0 = 27;
    const cz = bisect(.4, 1.2, z => 14 - elbowOf({ H: [0, KY + .014 + lt * sin(kf0), -lt * cos(kf0)], p: 84, sv: [14, 9, -8], A: { L: cpArm('L', z) } }));
    let cpZ; const cpH = .072 + lt * sin(27), cpFoot = (s, z) => ({ ank: 1, p: [m[s] * .085, ankY + .004, z], pitch: 172, to: 6, k: [m[s] * .55, .1, 1] }), cpAnk = () => bisect(-.62, -.40, z => { const P = { H: [0, cpH, -lt * cos(27)], p: 84, sv: [14, 9, -8] }; rig.torso(P); rig.leg('L', cpFoot('L', z), P); return rig.at('shin.L').y - KY + .006; });
    def('childpose', { dur: 9, thumb: 0, mat: [0, .19, .75, 1.76], cam: [-78, 13], pose: t => {
      const b = T(t).b, kf = 27, P = { H: [0, cpH + .004 * b, -lt * cos(kf)], p: 84 - b * .8, sv: [14, 9 + b * 1.4, -8], nf: -10, br: b * 1.5 }; P.F = {}; for (const s of SIDES) P.F[s] = cpFoot(s, cpZ ??= cpAnk());
      P.A = {}; for (const s of SIDES) P.A[s] = cpArm(s, cz); return P;
    } });
  }
  {
    const T = track(6.4, [[0, { a: 0, b: 1 }], [.7, { a: 1, b: 0 }], [1.6, { a: 1, b: .8 }], [2.5, { a: 1, b: .2 }], [3.2, { a: 0, b: .8 }], [3.9, { a: -1, b: 0 }], [4.8, { a: -1, b: .8 }], [5.7, { a: -1, b: .2 }]]);
    const P0 = { H: [0, .855, .385], p: 139, sv: [5, -2, -6] }, s0 = shoulders(P0).mid, ddArm = (s, pz) => ({ ref: 'palm', p: [m[s] * .22, .012, pz], d: [m[s] * .04, 0, 1], n: [0, -1, 0], e: [m[s] * 1, -.3, 0], g: { flat: 1 }, cu: 2 }), pz = bisect(s0.z + .1, s0.z + .7, z => 4 - elbowOf({ ...P0, A: { L: ddArm('L', z) } }));
    def('downdog', { dur: 6.4, thumb: 0, mat: [0, .62, .75, 1.75], cam: [-86, 5], T, pose: (t, K0) => {
      const k = K0 || T(t), P = { H: [0, .855, .385], p: 139, sv: [5, -2, -6], nf: 2, br: k.b * .8, r: -k.a * .7 }; P.F = {}; for (const s of SIDES) { const u = .5 + .5 * k.a * m[s]; P.F[s] = { p: [m[s] * .12, 0, .150], to: 2, hl: lerp(0, 30, u), stand: 1, k: [m[s] * .05, -.3, 1] }; }
      P.A = {}; for (const s of SIDES) P.A[s] = ddArm(s, pz); return P;
    } });
  }
  // ---------------------------------------------------------------- reverse lunge
  {
    const f0 = foot('R', .115, 0, 4), hips = (s, P) => { const pq = mul(ry(P.y || 0), rx(P.p || 0)); return { ref: 'palm', p: ap(pq, v(m[s] * .178, .085, .020)).add(vec(P.H)), d: ap(pq, v(-m[s] * .22, -.45, .86)), n: ap(pq, v(-m[s], -.05, -.24)), e: ap(pq, v(m[s] * 1, .12, -.62)), g: { flat: .8, relax: .2 } }; };
    const K = (hy, hz, p, fz, fy, hl, fp, b = 0) => ({ H: [0, hy, hz], p, fz, fy, hl, fp, b });
    const st = hipFrom(1, 2, .115), low = [0, .452, -.405];
    const T = track(3.8, [[0, K(st[1], st[2], 0, f0.p[2], 0, 0, 0, 1)], [.16, K(st[1] - .004, -.002, .6, f0.p[2] - .004, .003, 13, 0, 1)], [.34, K(st[1] - .022, -.018, 1.6, .03, .038, 34, 7)], [.56, K(.840, -.088, 2.8, -.33, .070, 46, 8)], [.76, K(.752, -.200, 3.6, -.70, .034, 51, 2)], [.90, K(.690, -.268, 4, -.83, 0, 53, 0)], [1.30, K(.575, -.350, 5, -.83, 0, 61, 0)], [1.78, K(low[1], low[2], 6, -.83, 0, 68, 0)], [2.0, K(low[1], low[2], 6, -.83, 0, 68, 0)], [2.42, K(.625, -.315, 6.5, -.83, 0, 59, 0)], [2.66, K(.726, -.232, 5.5, -.80, .012, 52, 2)], [2.90, K(.838, -.100, 4, -.48, .066, 43, 9)], [3.12, K(.908, -.024, 2, -.06, .046, 24, 8)], [3.34, K(st[1] - .004, -.001, .6, f0.p[2] - .010, .010, 7, 2)], [3.50, K(st[1], st[2], 0, f0.p[2], 0, 0, 0)]]);
    def('lunge', { reps: 1, want: 6.8, dur: 7.6, thumb: 1.8, cam: [68, 7], pose: t => (t < 3.8 ? step(t) : flip(step(t - 3.8))) });
    function step(t) {
      const P = T(t); P.H = Object.values(P.H); P.H[0] = .020 * smooth(P.hl, 0, 46); P.r = -1.6 * smooth(P.fy, 0, .07); P.sl = 1.2 * smooth(P.fy, 0, .07); P.y = -1.5 * smooth(-P.fz, 0, .8); P.F = { L: foot('L', .115, 0, 4), R: { p: [f0.p[0], P.fy, P.fz], to: 4, hl: P.hl, pitch: P.fp, k: [-.02, -.05, 1] } }; P.br = P.b * .7; P.nf = -1 + (T(t - .1).p - P.p) * .3; P.nt = 1.5 * smooth(-P.fz, 0, .8); P.A = { L: hips('L', P), R: hips('R', P) }; return P;
    }
  }
  // ---------------------------------------------------------------- marching and walking
  const marchLeg = (s, u, x, hy, toe = 1) => { const h = 90 * u, kf = 90 * u; void hy; const base = foot(s, x, 0, 5); const kz = lt * sin(h), ky = hy - lt * cos(h), sa = -h * .92 * (1 - smooth(u, .12, .88)), an = v(m[s] * x, ky - ls * cos(sa), .012 * (1 - u) + kz + ls * sin(sa) * 1); return { base, an, pitch: 14 * Math.sin(Math.min(1, u) * Math.PI) * toe + 8 * u }; };
  const lifted = (s, u, x, hy) => { // from planted to thigh level, ball leaves last and lands first
    const g = marchLeg(s, Math.max(u, 0), x, hy), b = g.base, w = smooth(u, 0, .22), wz = smooth(u, .06, .36), hl = 26 * Math.sin(Math.PI * Math.min(1, u / .5)) * (u < .5 ? 1 : 0); if (u <= .0005) return { ...b };
    const tp = rig.S[s]; void tp; const off = v(0, 0, 0); const pit = g.pitch + hl * .7, yq = ry(m[s] * 5), a2t = v(0, rig.r('toe.L').y - ANK, a2b), toe = g.an.clone().add(ap(mul(yq, rx(pit)), a2t)), c = toe.add(ap(mul(yq, rx(pit - hl)), v(0, -rig.r('toe.L').y, 0))).add(off); const q = v(lerp(b.p[0], c.x, wz), lerp(0, c.y, w) + .042 * smooth(u, 0, .07) * (1 - smooth(u, .12, .34)), lerp(b.p[2], c.z, wz)); q.y = Math.max(q.y, .0); return { p: q, to: 5, hl, pitch: pit - hl, ko: 0, k: [m[s] * .03, .2, 1] }; };
  {
    const T0 = 2.6, half = T0 / 2, U = track(T0, [[0, { u: 0 }], [.16, { u: 0 }], [.60, { u: 1 }], [.80, { u: 1 }], [1.24, { u: 0 }]]);
    def('carrymarch', { dur: T0, thumb: .7, cam: [-14, 5], pose: t => {
      const a = U(t).u, b = U(t - half).u, sh = track(T0, [[0, { x: 0 }], [.3, { x: 1 }], [1.0, { x: 1 }], [half, { x: 0 }], [half + .3, { x: -1 }], [half + 1.0, { x: -1 }]])(t).x; // a: left knee up
      const st = hipFrom(.5, 1.2, .10), P = { H: [-.030 * sh, st[1] - .004, .005], p: -.4 * Math.max(a, b), r: -1.5 * (a - b), sl: 1.4 * (a - b), y: 1.6 * (a - b), st: -1.8 * (a - b), br: breath(t, T0) * .6, nf: .8 * Math.max(a, b), nl: .4 * (a - b) }; P.F = { L: lifted('L', a, .10, P.H[1]), R: lifted('R', b, .10, P.H[1]) };
      const s = shoulders(P), cd = v(-sin(9.5), -cos(9.5), .02), mk = p => ({ p, d: cd, n: [cos(9.5), -sin(9.5), 0], e: [-.3, 0, -1], g: { grip: 1 }, cu: -3 }), p = fit(P, 'R', s.R.clone().addScaledVector(cd, .6), cd, mk, 3); P.A = { R: mk(p), L: relaxed('L', { f: 2 + 5 * (U(t - half - .09).u - U(t - .09).u), a: 14 + 2 * Math.max(a, b), e: 13 + 4 * U(t - half - .14).u, g: { relax: .6, fist: .4 } }) }; P.B = { p, a: [0, 0, 1], u: [0, 1, 0] }; return P;
    } });
  }
  {
    const T0 = 1.3, half = T0 / 2, U = track(T0, [[0, { u: 0 }], [.31, { u: .85 }], [.35, { u: .855 }], [.645, { u: 0 }]]), SW = track(T0, [[0, { x: 0, s: 0, y: 0 }], [.30, { x: 1, s: 1, y: 1 }], [half, { x: 0, s: 0, y: 0 }], [half + .30, { x: -1, s: -1, y: 1 }]]);
    def('march', { dur: T0, fps: 40, thumb: .32, cam: [-36, 6], pose: t => {
      const a = U(t).u, b = U(t - half).u * .97, w = SW(t), w2 = SW(t - .035), w3 = SW(t - .085), st = hipFrom(2, 5, .095), P = { H: [-.024 * w.x, st[1] - .012 + .009 * w.y, .006], p: 1.5 - 1.2 * w.y, y: 3.5 * w.s, st: -8 * w2.s, r: -2 * w.x, sl: 2 * w2.x, br: .3, nf: -.5 + 1.4 * SW(t - .07).y }; P.F = { L: lifted('L', a, .095, P.H[1]), R: lifted('R', b, .095, P.H[1]) }; P.nt = 4.2 * w3.s;
      const arm = (x, y) => ({ fk: 1, f: 3 + 27 * x, a: 13 - 2 * x, e: 86 + 15 * y, r: 4, t: 6 + 4 * y, g: { fist: .75, relax: .25 } }); P.A = { R: arm(w2.s, w3.s), L: arm(-w2.s * .96, -w3.s) }; return P;
    } });
  }
  {
    const T0 = 1.04, sp = 1.20, st = .58, z0 = .262; // stance share, metres per second, ankle at heel strike
    const heel = -(a2b + .055);
    const legW = (s, ph) => { ph = ((ph % 1) + 1) % 1; const to = 6, x = .075, bx = m[s] * (x + a2b * sin(to)); const stanceZ = q => z0 + a2b - sp * T0 * q; // ball contact track during stance
      if (ph < st) { const pit = -20 * (1 - smooth(ph, 0, .10)), hl = 62 * smooth(ph, .31, st + .02); const zh = stanceZ(ph) + heel; const p = pit < 0 ? [bx, -heel * sin(-pit), zh - heel * cos(pit)] : [bx, 0, stanceZ(ph)]; return { p, to, pitch: pit, hl, k: [m[s] * .05, 0, 1] }; }
      const u = (ph - st) / (1 - st), zs = stanceZ(st), ze = z0 + a2b + heel - heel * cos(20), e = u * u * (3 - 2 * u), v0 = -sp * T0 * (1 - st), h00 = 1 - e, zz = zs * h00 + ze * e + v0 * (u * (1 - u) ** 2) + v0 * -(u * u * (1 - u)); const hl0 = 62 * smooth(st, .31, st + .02);
      const y = .062 * u * u * Math.pow(1 - u, 1.7) / .0665 + (-heel * sin(20)) * smooth(u, .3, 1); const hl = hl0 * (1 - smooth(u, .08, .62)), pit = 24 * smooth(u, 0, .30) * (1 - smooth(u, .30, .74)) - 20 * smooth(u, .52, 1); return { p: [bx, y, zz], to, pitch: pit, hl, k: [m[s] * .05, .1, 1] }; };
    def('walk', { dur: T0, fps: 48, thumb: .52, cam: [-68, 5], tread: sp, pose: t => {
      // the hips ride on the standing leg: highest as it passes under him, lowest just after the heel lands
      const TAU = 2 * Math.PI, mk = (ph, y) => { const c = Math.cos(ph * TAU), sw = Math.sin((ph - .06) * TAU), P = { H: [.021 * sw, y, .006 * Math.cos((ph - .1) * 2 * TAU)], p: 3.5 + .9 * Math.cos((ph - .05) * 2 * TAU), y: -5.5 * c, r: 2.4 * sw, st: 12 * Math.cos((ph - .03) * TAU), nt: -5.6 * Math.cos((ph - .05) * TAU), nf: -2.4 - .9 * Math.cos((ph - .12) * 2 * TAU), br: .3, sl: -2.6 * Math.sin((ph - .09) * TAU), nl: .3 * sw }; P.F = { L: legW('L', ph), R: legW('R', ph + .5) }; return P; };
      const ph = t / T0, P = mk(ph, .9314 + .0026 * Math.cos(2 * TAU * (ph - .28))), arm = (x, y) => ({ fk: 1, f: -2 + 26 * x, a: 8, e: 60 + 20 * y, r: 8, t: 8 + 5 * y, g: { fist: .55, relax: .45 }, cu: -2 }), c2 = Math.cos((ph - .03) * TAU), c3 = Math.cos((ph - .10) * TAU); P.A = { R: arm(c2, c3), L: arm(-c2 * .97, -c3) }; return P;
    } });
  }

  // ================================================================ stretches: in over 3 seconds, a long breathing hold that gives a little on every out-breath, back off, again
  // u: 0 eased, 1 in the stretch. b: breath. Each loop starts eased.
  const hold = (D = 12) => track(D, [[0, { u: 0, b: .2 }], [.3, { u: 0, b: .6 }], [3.1, { u: .93, b: .1 }], [4.8, { u: .935, b: 1 }], [6.6, { u: .97, b: 0 }], [8.1, { u: .972, b: 1 }], [D - 2.3, { u: 1, b: 0 }], [D - .2, { u: 0, b: .2 }]]);
  const still = (id, o) => def(id, { dur: 12, fps: 12, ...o });
  const near = (o, d, n) => { const p = o.clone(); return p.addScaledVector(d, n); };
  // ---------------------------------------------------------------- lying hamstring stretch, right leg up
  {
    const T = hold(), FL = { ...foot('L', .13, .40, 6), lying: 1 };
    still('hamstring', { thumb: 7, mat: [0, -.05, .70, 1.72], cam: [-78, 9], T, pose: (t, K0) => {
      const k = K0 || T(t), P = lie({ nf: 5, br: k.b * .8 }), th = lerp(83, 91, k.u), kf = lerp(54, 16, k.u), hip = v(-HX, .098, 0), td = v(0, sin(th), cos(th)), sa = th - kf, kn = near(hip, td, lt * .9995), an = kn.clone().add(v(0, sin(sa), cos(sa)).multiplyScalar(ls * .9995));
      P.F = { L: FL, R: { ank: 1, p: an, k: [0, 1, -1.2], rel: 12 } };
      // both hands wrap round the back of the thigh, well below the knee
      const bk = v(0, -cos(th), sin(th)), c = near(hip, td, lt * .48); P.A = {};
      for (const s of SIDES) { const q = m[s]; P.A[s] = { ref: 'wrist', p: near(c, bk, .016).add(v(q * .112, 0, 0)).addScaledVector(td, q * .012), d: bk.clone().add(v(-q * .30, 0, 0)).addScaledVector(td, .25), n: v(-q, 0, 0).addScaledVector(bk, -.35), e: [q * .9, .1, .1], g: { relax: .75, grip: .25 }, cf: 15, cu: -3 }; } return P;
    } });
  }
  // ---------------------------------------------------------------- figure four, right ankle over the left thigh
  {
    const T = hold();
    still('figurefour', { thumb: 7, mat: [0, -.05, .70, 1.72], cam: [-74, 26], T, pose: (t, K0) => {
      const k = K0 || T(t), P = lie({ nf: 5, br: k.b * .8 }), th = lerp(82, 98.5, k.u), kf = lerp(92, 100, k.u), hip = v(HX, .098, 0), td = v(0, sin(th), cos(th)), sa = th - kf, kn = near(hip, td, lt * .9995), an = kn.clone().add(v(0, sin(sa), cos(sa)).multiplyScalar(ls * .9995));
      const fr = v(0, cos(th), -sin(th)), bk = fr.clone().negate(), aR = near(hip, td, lt * .80).addScaledVector(fr, .098).add(v(.045, 0, 0));
      P.F = { L: { ank: 1, p: an, k: [0, 1, -.3], rel: 14 }, R: { ank: 1, p: aR, k: [-1, .25, .30], rel: -4 } };
      const c = near(hip, td, lt * .50); P.A = {};
      for (const s of SIDES) { const q = m[s]; P.A[s] = { ref: 'wrist', p: near(c, bk, .016).add(v(q * .112, 0, 0)).addScaledVector(td, q * .012), d: bk.clone().add(v(-q * .30, 0, 0)).addScaledVector(td, .2), n: v(-q, 0, 0).addScaledVector(bk, -.35), e: [q * .9, .1, .1], g: { relax: .75, grip: .25 }, cf: 15, cu: -3 }; } return P;
    } });
  }
  // ---------------------------------------------------------------- calf stretch at a wall, right leg back
  {
    const T = hold(), WZ = .345, za = -.52, zb = .0, len = lt + ls, hy = 1.33;
    still('calf', { thumb: 7, cam: [-112, 7], wall: { x: 0, z: WZ, w: .95, h: 1.72, plane: [2, -1, WZ] }, T, pose: (t, K0) => {
      const k = K0 || T(t), a = lerp(18.5, 25, k.u), x = .10, l = Math.sqrt((len * .9985) ** 2 - (x - HX) ** 2), P = { H: [0, ANK + l * cos(a), za + l * sin(a)], p: lerp(7, 13, k.u), nf: -4, br: k.b * .7, F: { R: foot('R', x, za, 0), L: foot('L', x, zb, 4) } }; P.A = {};
      for (const s of SIDES) { const q = m[s]; P.A[s] = { ref: 'palm', p: [q * .20, hy, WZ - .012], d: [0, 1, .0], n: [0, 0, 1], e: [q * .35, -1, -.25], g: { flat: 1 }, cu: -4, cf: 2 }; } return P;
    } });
  }
  // ---------------------------------------------------------------- chest stretch at a wall, right arm
  {
    const T = hold(), WX = -.745, F = { L: foot('L', .13, -.03, 14), R: foot('R', .13, .03, -4) }, hand = [WX + .012, 1.395, -.235];
    still('chest', { thumb: 7, cam: [38, 9], wall: { x: WX, z: -.32, w: 1.15, h: 1.78, turn: 1, plane: [0, 1, WX] }, T, pose: (t, K0) => {
      const k = K0 || T(t), tw = lerp(-20, 8, k.u), P = { H: [0, hipFrom(1, 4, .13)[1] - .004, .0], p: 1, y: tw * .55, st: tw * .45, nt: tw * .15 + 6 * k.u, nf: 0, br: k.b * .9, F };
      P.A = { L: relaxed('L', { a: 10, e: 12 }), R: { ref: 'palm', p: hand, d: [0, .45, -.89], n: [-1, 0, 0], e: [0, -.55, -1], g: { flat: 1 }, cu: -9 } }; P.H[0] = bisect(-.12, .14, x => { P.H[0] = x; return 7 - elbowOf(P, 'R'); }, 14); return P; // his weight shifts a little so that the arm stays long
    } });
  }
  // ---------------------------------------------------------------- deep squat hold
  {
    const W = .205, T = hold(), F0 = feet(W, 0, 24);
    still('squathold', { thumb: 7, cam: [-34, 7], T, pose: (t, K0) => {
      const k = K0 || T(t), P = { H: hipFrom(lerp(26, 30, k.u), lerp(119, 131, k.u), W), p: lerp(40, 32, k.u), sv: [3, 2, lerp(1, -2, k.u)], nf: lerp(-22, -18, k.u), br: k.b * .9 }; const o = { ko: lerp(3, 9, k.u) }; P.F = { L: { ...F0.L, ...o }, R: { ...F0.R, ...o } };
      rig.torso(P); for (const s of SIDES) rig.leg(s, P.F[s], P); P.A = {};
      for (const s of SIDES) { // elbow on the inside of the knee, hands together in front of the breastbone
        const q = m[s], kn = rig.at('shin.' + s), hip = rig.at('thighB.' + s), inner = kn.clone().lerp(hip, .10).add(v(-q * .080, .030, -.005)); let A, sh = shoulders(P)[s];
        for (let i = 0; i < 5; i++) { const el = near(sh, inner.clone().sub(sh).normalize(), lu), x = q * .016, dx = x - el.x, r = Math.sqrt(Math.max(.01, lf * lf - dx * dx)), w = el.clone().add(v(dx, r * .90, r * .436)); A = { ref: 'wrist', p: w, d: [-q * .02, .93, .36], n: [-q, 0, 0], e: el.clone().sub(sh.clone().add(w).multiplyScalar(.5)), g: { flat: 1 }, cu: -4, cf: 6 }; rig.arm(s, A); sh = rig.at('uarmB.' + s); }
        P.A[s] = A; } return P;
    } });
  }
  // ---------------------------------------------------------------- thread the needle, right arm
  {
    const D = 13, hz = HANDZ + .058, K = (u, w, h, b) => ({ u, w, h, b }); // u: trunk down and turned, w: hand across, h: hand lifted
    const T = track(D, [[0, K(0, 0, 0, .3)], [.3, K(0, 0, 0, .8)], [1.1, K(.10, .16, 1, .6)], [2.2, K(.55, .66, .5, .3)], [3.4, K(.95, .97, 0, 0)], [5.1, K(.955, .975, 0, 1)], [6.9, K(.98, .99, 0, 0)], [8.5, K(.982, .99, 0, 1)], [10.1, K(1, 1, 0, 0)], [11.2, K(.55, .60, .6, .3)], [12.2, K(.08, .12, .9, .4)], [12.9, K(0, 0, 0, .3)]]);
    const pose = (k, pp, nl) => {
      const u = k.u, P = four({ br: k.b * .8 }); P.H = [lerp(0, .01, u), KY + lt * .9995 - .006 * u, lerp(0, -.045, u)]; P.p = lerp(FP, pp, u); P.sv = [lerp(5, 8, u), lerp(0, 6, u), lerp(-4, -2, u)]; P.r = -6 * u; P.st = 42 * u; P.nf = lerp(-8, -5, u); P.hq = mul(ry(-6), rx(nl), basis(v(0, 1, 0), v(0, 0, 1)), ry(-12)); P.hw = smooth(u, 0, 1);
      P.F = { L: kneelFoot('L', .125), R: kneelFoot('R', .125) }; const s = shoulders(P), st = v(-.205, .012, hz), en = v(s.R.x + .60, .034, s.R.z + .12), p = st.clone().lerp(en, k.w); p.y += .05 * k.h * (1 - .4 * u); const ro = 180 * smooth(k.w, .1, .8);
      P.A = { L: fourHand('L', hz - .02, { p: [.275, .012, hz - .02], e: [1, .3, -.5], cf: 4 }), R: { ref: 'palm', p, d: v(.03, 0, 1).lerp(v(1, .0, .22), smooth(k.w, 0, .7)), n: [0, -cos(ro), TN * sin(ro)], e: [-.25, .12, -1], g: { flat: 1 - .5 * u, relax: .01 + .5 * u }, cf: lerp(4, 0, u), cu: -8 * u } }; return P;
    }, TN = -1, full = K(1, 1, 0, 0); let pe, ne;
    still('threadneedle', { dur: D, thumb: 9, mat: [.13, .02, 1.14, 1.72], cam: [52, 14], T, pose: (t, K0) => {
      if (pe === undefined) for (let i = 0, n = 20; i < 3; i++) { // the shoulder and the side of the head come to rest on the mat
        pe = bisect(80, 125, a => { const P = pose(full, a, n); rig.torso(P); rig.arm('R', P.A.R); return .066 - rig.at('uarmB.R').y; }); ne = n = bisect(-20, 60, a => { rig.torso(pose(full, pe, a)); return .084 - rig.at('head').add(ap(rig.Q('head'), v(0, .085, .035))).y; }); }
      return pose(K0 || T(t), pe, ne);
    } });
  }
  // ---------------------------------------------------------------- cobra
  {
    const D = 11, T = hold(D), HY = .124, legs = x => { const f = s => ({ ank: 1, p: [m[s] * x, .074, -Math.sqrt((lt + ls) ** 2 * .998 - .03 ** 2)], pitch: 156, to: -2, k: [0, -1, .02] }); return { L: f('L'), R: f('R') }; }; let hz;
    const trunk = u => ({ H: [0, HY, 0], p: lerp(92, 89, u), sv: [lerp(-4, -17, u), lerp(-5, -15, u), lerp(-3, -11, u)], nf: lerp(2, -14, u) });
    still('cobra', { dur: D, thumb: 6, mat: [0, -.13, .70, 1.98], cam: [-66, 9], T, pose: (t, K0) => {
      const k = K0 || T(t), P = trunk(k.u); P.br = k.b * .6; P.F = legs(.11); hz ??= shoulders(trunk(0)).mid.z + .035; P.A = {};
      for (const s of SIDES) P.A[s] = { ref: 'palm', p: [m[s] * .225, .012, hz], d: [m[s] * .04, 0, 1], n: [0, -1, 0], e: [m[s] * .30, .2, -1], g: { flat: 1 }, cu: -5, cf: -3 }; return P;
    } });
  }
  // ---------------------------------------------------------------- seated butterfly
  {
    const T = hold();
    still('butterfly', { thumb: 7, mat: [0, .12, 1.05, 1.0], cam: [-30, 13], T, pose: (t, K0) => {
      const k = K0 || T(t), P = { H: [0, .104, 0], p: lerp(-4, 12, k.u), sv: [4, 2, lerp(1, 0, k.u)], nf: lerp(0, -4, k.u), br: k.b }; P.F = {}; P.A = {};
      for (const s of SIDES) { const q = m[s], an = v(q * .104, .056, .315); P.F[s] = { ank: 1, p: an, roll: -q * 84, pitch: 0, to: 4, k: [q, lerp(.62, .40, k.u), .12] };
        P.A[s] = { ref: 'grip', p: [q * .085, .144, .332], d: [-q * .12, -.62, .75], n: [-q * .25, -.8, -.5], e: [q * 1, -.1, -.35], g: { relax: .7, grip: .3 }, cf: 6 }; } return P;
    } });
  }

  for (const q of Object.values(M)) if (q.lean) { const f = q.pose, L = q.lean, k = q.k || 1; q.pose = t => { const P = f(t); P.nf = (P.nf || 0) + .24 * (L(t * k - .1) - L(t * k)); P.nt = (P.nt || 0) + 1.1; P.nl = (P.nl || 0) + .7; return P; }; }
  // ================================================================ around the exercises: picking the bell up, putting it down, waiting, resting
  // in, out: where in the loop he has arrived in the position, and where he starts to leave it
  Object.entries({ sideplank: [1.25, 6.2], hipstretch: [3, 7], hamstring: [3.1, 9.7], figurefour: [3.1, 9.7], calf: [3.1, 9.7], chest: [3.1, 9.7], squathold: [3.1, 9.7], threadneedle: [3.4, 10.1], cobra: [3.1, 8.7], butterfly: [3.1, 9.7] }).forEach(([i, [a, b]]) => { M[i].in = a; M[i].out = b; });
  // both hands on the handle, bell on the floor between the feet (bz) or standing tall with it
  const lift = (W, to, bz = .045) => { let bp; return up => {
    const P = up ? { p: -1, nf: 1, H: hipFrom(1, 2, W) } : { nf: -8, H: hipFrom(10, 69, W) }; P.F = feet(W, 0, to); P.br = .4; const y = up ? .72 : .232, z = up ? .185 : bz, mk = p => { const s = shoulders(P), A = twoHands(P, v(0, p.y, p.z), [0, p.y - s.mid.y, p.z - s.mid.z]); A.L.cu = A.R.cu = -2; return A; };
    if (!up) P.p = bp ??= bisect(52, 80, a => { P.p = a; P.A = mk(v(0, y, z)); return elbowOf(P, 'R') - 3.5; });
    const s = shoulders(P), p = up ? fit(P, 'R', v(-.0455, s.mid.y - .6, z), [0, -1, 0], q => mk(q).R) : v(0, y, z); p.x = 0; P.A = mk(p); P.B = { p, a: [1, 0, 0], u: [0, 1, up ? .10 : 0] }; return P;
  }; };
  const gl = lift(.185, 20, .05); M.goblet.down = () => gl(0); M.goblet.via = () => gl(1);
  M.deadlift.down = () => M.deadlift.pose(0);
  M.row.down = () => M.row.pose(0, 1);
  { // suitcase march: sit down beside the bell, back flat
    let bp; const mk = (P, x) => { const s = shoulders(P), p = v(-.265, .232, .015), d = p.clone().sub(s.R); return { p, A: { p, d, n: [1, 0, 0], e: [-.4, 0, -1], g: { grip: 1 }, cu: -3, cf: x || 0 } }; };
    M.carrymarch.down = () => { const P = { H: hipFrom(20, 88, .10), nf: -16, br: .4, sl: 0, F: { L: foot('L', .10, 0, 5), R: foot('R', .10, 0, 5) } }; const set = a => { P.p = a; const k = mk(P); P.A = { R: k.A, L: relaxed('L', { f: a * .8, a: 12, e: 16 }) }; P.B = { p: k.p, a: [0, 0, 1], u: [0, 1, 0] }; return P; }; bp ??= bisect(20, 75, a => elbowOf(set(a), 'R') - 4); return set(bp); };
  }
  // kneeling versions to wait in before a plank, and hands and knees before the two poses that start there
  { const kneel = id => { const q = M[id].pose(0); return q; }; void kneel;
    M.plank.from = () => { const P = M.plank.pose(0); const d = .135; P.H[1] -= d * .72; P.H[2] += .0; P.p += 3; for (const s of SIDES) P.F[s] = { ...P.F[s], k: [0, -1, .0] }; const sh = shoulders(M.plank.pose(0)).mid; for (let i = 0; i < 3; i++) { const q = shoulders(P).mid; P.H[2] += sh.z - q.z; P.p += (Math.asin((sh.y - P.H[1]) / SH.y) - Math.asin((q.y - P.H[1]) / SH.y)) / D2R * -1; } return P; };
    const all4 = (foots, hx, hz, k = {}) => { const P = four({ br: .4 }); P.p = FP; P.F = foots; P.A = {}; for (const s of SIDES) P.A[s] = fourHand(s, hz, { p: [m[s] * hx, .012, hz], cf: 4, ...k }); return P; };
    M.childpose.from = () => { const c = M.childpose.pose(0); return all4({ L: kneelFoot('L', .09), R: kneelFoot('R', .09) }, .205, HANDZ + .058); void c; };
    M.downdog.from = () => { const D = M.downdog.pose(0), pz = D.A.L.p[2], P = four({ br: .4 }), dz = pz - .05 - (HANDZ + .058); P.H[2] += dz; P.p = FP - 2; P.A = {}; P.F = {}; for (const s of SIDES) { P.A[s] = { ...D.A[s], cu: 0, cf: 4 }; P.F[s] = { p: [m[s] * .12, 0, .150], to: 2, hl: 62, k: [0, -1, .35] }; } const s0 = shoulders(P).mid; P.H[2] += pz - .05 - s0.z - .01; rig.torso(P); for (const q of SIDES) { rig.arm(q, P.A[q]); if (rig.S[q].armErr > 0) P.H[1] -= rig.S[q].armErr * .75; } return P; };
  }
  M.walk.from = () => ({ ...M.march.pose(0), A: { L: relaxed('L'), R: relaxed('R') }, y: 0, st: 0, nt: 0 });
  // ---------------------------------------------------------------- standing easy between sets
  const Q2 = (t, a, b, c) => Math.sin(t / a * 6.283) * .55 + Math.sin(t / b * 6.283 + 1.3) * .3 + Math.sin(t / c * 6.283 + 4.1) * .15;
  const easyFeet = { L: foot('L', .115, .035, 15), R: foot('R', .125, -.02, 11) };
  // arms: 0 hands on hips, 1 hanging, shake: how much he shakes them out
  Object.defineProperty(M, 'easy', { enumerable: false, value: (t, arms, shake = 0, calmer = 0) => {
    const q = 1 - calmer, sh = Math.max(-1, Math.min(1, Q2(t, 11.3, 17.9, 7.1) * 1.9)) * q, b = breath(t, 4.1), P = { br: b * 1.1, F: easyFeet }; const X = -.008 + .034 * sh, st = sh > 0 ? 'L' : 'R', fx = st === 'L' ? .115 : .125;
    P.r = -2.6 * sh; P.sl = 3.4 * sh; P.y = 2.2 * Q2(t + 3, 13.7, 9.1, 23) * q; P.p = 2 - b * .5; P.sv = [-1.5, 1, 2 - b * 1.6]; P.st = -1.5 * P.y; const Y = (lt + ls) * .9975, dx = fx - HX - .034 * Math.abs(sh); P.H = [X, ANK + Math.sqrt(Y * Y - dx * dx) - .006 - .008 * (1 - Math.abs(sh)), .008 + .006 * Q2(t + 9, 8.3, 14.9, 5.3) * q];
    P.nf = 3 + 5 * smooth(Q2(t + 5, 19.3, 12.1, 31), .2, .8) * q; P.nt = 9 * Q2(t + 14, 15.7, 23.3, 9.9) * q - P.y; P.nl = -.6 * P.r; const pq = mul(ry(P.y), rx(P.p), rz(P.r)), H = vec(P.H); P.A = {};
    for (const s of SIDES) { const x = m[s], w = Math.sin(t * 6.283 * 2.7 + (s === 'L' ? .9 : 0)) * shake, w2 = Math.sin(t * 6.283 * 2.7 + 1.9 + (s === 'L' ? .7 : 0)) * shake;
      P.A[s] = arms ? { fk: 1, f: 1 + 4 * shake + w * 3, a: 9 + 7 * shake + w2 * 3, e: 13 + 9 * shake + w2 * 7, r: 14 + w * 14, t: 12 + w * 24, g: { relax: 1 }, cu: -2 + w * 1.5 }
        : { ref: 'palm', p: ap(pq, v(x * .190, .088, .022)).add(H), d: ap(pq, v(-x * .22, -.42, .88)), n: ap(pq, v(-x, -.05, -.24)), e: ap(pq, v(x, .10, -.60)), g: { flat: .6, relax: .4 }, cu: -3 + b * 1.5 }; } return P;
  } });
  return M;
}

