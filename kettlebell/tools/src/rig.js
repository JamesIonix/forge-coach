// Turns a pose description into world bone transforms. Pure maths: used by the viewer, the checks and the thumbnails.
import { Vector3 as V3, Quaternion as Q4, Matrix4 } from 'three';
export const D2R = Math.PI / 180;
export const v = (x, y, z) => new V3(x, y, z);
const X = v(1, 0, 0), Y = v(0, 1, 0), Z = v(0, 0, 1);
export const rot = (axis, deg) => new Q4().setFromAxisAngle(axis, deg * D2R);
export const rx = d => rot(X, d), ry = d => rot(Y, d), rz = d => rot(Z, d);
export const mul = (...q) => q.reduce((a, b) => a.clone().multiply(b));
export const ap = (q, p) => p.clone().applyQuaternion(q);
export const vec = a => (a.isVector3 ? a.clone() : v(a[0], a[1], a[2]));
export const smooth = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const m4 = new Matrix4();
export function basis(a, b) { // quaternion whose x axis is a and whose y axis is b made square to a
  const x = a.clone().normalize(), z = x.clone().cross(b).normalize(), y = z.clone().cross(x);
  return new Q4().setFromRotationMatrix(m4.makeBasis(x, y, z));
}
export const SIDES = ['L', 'R'];
const sgn = { L: 1, R: -1 };

export class Rig {
  constructor(meta) {
    this.names = meta.names; this.n = meta.names.length; this.i = Object.fromEntries(meta.names.map((n, i) => [n, i]));
    this.parent = meta.parents; this.rest = meta.bones.map(b => v(...b)); this.pos = this.rest.map(p => p.clone()); this.q = this.rest.map(() => new Q4());
    this.scale = this.rest.map(() => null);
    this.hipMid = this.r('thighB.L').clone().add(this.r('thighB.R')).multiplyScalar(.5);
    this.S = {};
    SIDES.forEach((s, si) => {
      const g = n => this.r(n + '.' + s), o = this.S[s] = { m: sgn[s] };
      o.lt = g('thighB').distanceTo(g('shin')); o.ls = g('shin').distanceTo(g('foot'));
      o.lu = g('uarmB').distanceTo(g('farmA')); o.lf = g('farmA').distanceTo(g('hand'));
      o.toeYaw = Math.atan2(g('toe').x - g('foot').x, g('toe').z - g('foot').z) / D2R;
      const t = g('toe'); o.ball = v(t.x, 0, t.z);
      // hinge axes: bending the knee moves the shin back, bending the elbow moves the forearm forward
      const td = g('shin').sub(g('thighB')).normalize(), sd = g('foot').sub(g('shin')).normalize();
      o.thighB = basis(td, X); o.shinB = basis(sd, X);
      const ud = g('farmA').sub(g('uarmB')).normalize(), fd = g('hand').sub(g('farmA')).normalize(), h = ud.clone().cross(fd).normalize();
      o.uB = basis(ud, h); o.fB = basis(fd, h); o.ud = ud; o.td = td; o.fd = fd;
      // hand frame: D along the fingers, N out of the palm, K towards the index finger
      const w = g('hand'), kn = g('f31').add(g('f41')).multiplyScalar(.5), D = kn.clone().sub(w).normalize();
      const K = g('f21').sub(g('f51')); K.addScaledVector(D, -K.dot(D)).normalize(); const N = D.clone().cross(K).multiplyScalar(o.m);
      o.D = D; o.N = N; o.K = K; o.hB = basis(D, N);
      o.grip = kn.clone().sub(w).addScaledVector(N, .030).addScaledVector(D, -.004);
      o.palm = kn.clone().sub(w).multiplyScalar(.72).addScaledVector(N, .017);
      o.wrist = v(0, 0, 0);
      o.fing = [];
      for (let f = 1; f < 6; f++) for (let k = 1; k < 4; k++) {
        const a = g(`f${f}${k}`), b = k < 3 ? g(`f${f}${k + 1}`) : v(...meta.tips[si * 5 + f - 1]);
        const d = b.sub(a).normalize(); o.fing.push({ i: this.i[`f${f}${k}.${s}`], f, k, d, l: v(d.dot(D), d.dot(N), d.dot(K)) });
      }
      // how far a finger leans sideways in the bind pose, kept when it curls
    });
    this.mat = new Float32Array(this.n * 12);
  }
  r(n) { return this.rest[this.i[n]].clone(); }
  set(n, p, q) { const i = this.i[n]; this.pos[i].copy(p); this.q[i].copy(q); }
  child(n, q) { // place bone n from its parent's transform, with world rotation q
    const i = this.i[n], p = this.parent[i]; const off = this.rest[i].clone().sub(this.rest[p]); if (this.scale[p]) off.multiply(this.scale[p]);
    this.pos[i].copy(off.applyQuaternion(this.q[p]).add(this.pos[p])); this.q[i].copy(q); return this.pos[i];
  }
  at(n) { return this.pos[this.i[n]].clone(); }
  Q(n) { return this.q[this.i[n]].clone(); }
  torso(P) {
    const pq = mul(ry(P.y || 0), rx(P.p || 0), rz(P.r || 0));
    this.set('pelvis', ap(pq, this.r('pelvis').sub(this.hipMid)).add(vec(P.H)), pq);
    const sd = P.sd || [.3, .37, .33], sf = P.sf || 0, sl = P.sl || 0, st = P.st || 0; let q = pq;
    ['spine1', 'spine2', 'chest'].forEach((n, i) => { const f = P.sv ? P.sv[i] : sf * sd[i]; q = mul(q, rx(f), rz(sl * sd[i]), ry(st * [.1, .4, .5][i])); this.child(n, q); });
    const b = 1 + (P.br || 0) * .022; this.scale[this.i.chest] = v(1 + (b - 1) * .5, 1, b); this.scale[this.i.spine2] = v(1 + (b - 1) * .4, 1, 1 + (b - 1) * .7);
    const a = mul(q, rx((P.nf || 0) * .5), rz((P.nl || 0) * .5), ry((P.nt || 0) * .4)), b2 = mul(a, rx((P.nf || 0) * .5), rz((P.nl || 0) * .5), ry((P.nt || 0) * .6));
    if (P.hq) { b2.slerp(P.hq, P.hw); a.slerp(q.clone().slerp(b2, .5), P.hw); } // hq, hw: a head that rests in a given direction, and how much
    this.child('neck', a); this.child('head', b2);
  }
  leg(s, F, P) {
    const o = this.S[s], m = o.m, pq = this.Q('pelvis');
    const yaw = m * (F.to ?? 8) + (F.yaw || 0), base = mul(ry(yaw), rx(F.pitch || 0), rz(F.roll || 0)), un = ry(-o.toeYaw);
    const tq = mul(base, un), fq = mul(ry(yaw), rx((F.pitch || 0) + (F.hl || 0)), rz(F.roll || 0), un);
    let ank, toe; const a2t = this.r('toe.' + s).sub(this.r('foot.' + s));
    if (F.ank) { ank = vec(F.p); toe = ank.clone().add(ap(fq, a2t)); }
    else { toe = vec(F.p).add(ap(tq, this.r('toe.' + s).sub(o.ball))); ank = toe.clone().sub(ap(fq, a2t)); }
    const fwd = ap(ry(yaw), Z), pf = ap(pq, Z);
    this.legTo(s, ank, fq, tq, F.k ? vec(F.k) : (F.lying ? pf : fwd), F);
  }
  legTo(s, ank, fq, tq, pole, F) {
    const o = this.S[s], m = o.m, pq = this.Q('pelvis'), hip = this.pos[this.i['pelvis']].clone().add(ap(pq, this.r('thighB.' + s).sub(this.r('pelvis'))));
    const { mid, h, err } = twoBone(hip, ank, o.lt, o.ls, pole, F.ko ? F.ko * m : 0);
    o.legErr = err; const kn = mid; o.ankTarget = ank;
    const tdir = kn.clone().sub(hip).normalize(), sdir = ank.clone().sub(kn).normalize();
    const thq = mul(basis(tdir, h), o.thighB.clone().invert()), shq = mul(basis(sdir, h), o.shinB.clone().invert());
    if (F.rel !== undefined) { fq.copy(mul(shq, ry(F.turn || 0), rx(F.rel))); tq.copy(fq); } // a free foot hangs from the shin: rel is how far it points
    // thigh root: full swing, part of the twist
    const sw = mul(new Q4().setFromUnitVectors(ap(pq, o.td), tdir), pq);
    this.child('thighA.' + s, sw.clone().slerp(thq, .5)); this.set('thighB.' + s, hip, thq);
    this.set('shin.' + s, kn, shq); this.set('foot.' + s, kn.clone().addScaledVector(sdir, o.ls), fq); this.child('toe.' + s, mul(tq, rx(F.tc || 0)));
  }
  arm(s, A) {
    const o = this.S[s], m = o.m, cq = this.Q('chest'), ci = cq.clone().invert();
    const placeClav = u => { // u: arm direction in the chest frame
      const el = Math.max(0, Math.asin(Math.max(-1, Math.min(1, u.y))) / D2R + 60), side = Math.min(1, Math.hypot(u.x, u.y) + .0), over = Math.pow(Math.min(1, el / 150), 1.6);
      const up = over * 34 + (A.cu || 0), fw = Math.max(-1, u.z) * 9 * (1 - .5 * over) + (A.cf || 0);
      const q = mul(cq, ry(-m * fw), rz(m * up)); this.child('clav.' + s, q); return this.child('uarmA.' + s, q).clone();
    };
    let sh, wrist, hq, pole;
    if (A.fk) {
      const f = A.f || 0, a = A.a || 0, e = A.e || 0;
      const uq = mul(rx(-f), rz(m * a), ry(-m * (A.r || 0))), u = ap(uq, v(0, -1, 0));
      sh = placeClav(u); const fdir = ap(uq, v(0, -Math.cos(e * D2R), Math.sin(e * D2R)));
      const wu = ap(cq, u), wf = ap(cq, fdir), n = ap(mul(rot(fdir, m * (A.t || 0)), uq), v(-m, 0, 0));
      const el = sh.clone().addScaledVector(wu, o.lu); wrist = el.clone().addScaledVector(wf, o.lf);
      hq = this.handQ(o, wf, ap(cq, n), A.wf || 0); pole = ap(cq, ap(uq, v(0, -Math.sin((e || 0) * D2R / 2) - .001, -1)));
      o.fkElbow = el;
    } else {
      hq = this.handQ(o, vec(A.d), vec(A.n), 0); wrist = vec(A.p).sub(ap(hq, o[A.ref || 'grip']));
      const s0 = placeClav(v(0, -1, 0)); sh = placeClav(ap(ci, wrist.clone().sub(s0).normalize())); sh = placeClav(ap(ci, wrist.clone().sub(sh).normalize()));
      pole = vec(A.e || [m * .3, -.3, -1]);
    }
    this.armTo(s, sh, wrist, hq, pole); this.fingers(o, hq, A);
  }
  armTo(s, sh, wrist, hq, pole) {
    const o = this.S[s], m = o.m, cq = this.Q('chest');
    const { mid: el, h, err } = twoBone(sh, wrist, o.lu, o.lf, pole.clone(), 0); o.armErr = err; o.hinge = h;
    const ud = el.clone().sub(sh).normalize(), fd = wrist.clone().sub(el).normalize();
    const uq = mul(basis(ud, h), o.uB.clone().invert()), fq = mul(basis(fd, h), o.fB.clone().invert()), pq = this.Q('clav.' + s);
    const sw = mul(new Q4().setFromUnitVectors(ap(cq, o.ud), ud), cq), sw2 = mul(new Q4().setFromUnitVectors(ap(pq, o.ud), ud), pq); sw.slerp(sw2, .5);
    this.set('uarmA.' + s, sh, sw.slerp(uq, .55)); this.set('uarmB.' + s, sh, uq);
    // spread the forearm twist between elbow and wrist
    const rel = mul(fq.clone().invert(), hq), ax = o.fd; let tw = 2 * Math.atan2(v(rel.x, rel.y, rel.z).dot(ax), rel.w) / D2R; tw = ((tw + 540) % 360) - 180; o.twist = tw * m;
    this.set('farmA.' + s, el, mul(fq, rot(ax, tw * .22))); this.set('farmB.' + s, el, mul(fq, rot(ax, tw * .68)));
    const wpos = el.clone().addScaledVector(fd, o.lf); this.set('hand.' + s, wpos, hq); o.wristBend = fd.angleTo(ap(hq, o.D)) / D2R; o.elbow = ud.angleTo(fd) / D2R;
  }
  handQ(o, d, n, bend) { const D = d.clone().normalize(), N = n.clone(); N.addScaledVector(D, -N.dot(D)).normalize(); const q = mul(basis(D, N), o.hB.clone().invert()); return bend ? mul(rot(ap(q, D.clone().cross(N)), bend), q) : q; }
  fingers(o, hq, A) {
    const g = A.g || { relax: 1 };
    for (const b of o.fing) {
      const t = v(0, 0, 0); let w = 0; for (const k in g) { const p = HAND[k](b); t.addScaledVector(p.normalize(), g[k]); w += g[k]; }
      t.normalize(); const d = o.D.clone().multiplyScalar(t.x).addScaledVector(o.N, t.y).addScaledVector(o.K, t.z).normalize();
      const q = mul(hq, new Q4().setFromUnitVectors(b.d, d)); this.child(this.names[b.i], q);
    }
  }
  pose(P) {
    this.torso(P); for (const s of SIDES) { this.leg(s, P.F[s], P); this.arm(s, P.A[s]); }
    if (P.B) { const a = vec(P.B.a), up = vec(P.B.u); this.bq = basis(a, up); this.bp = vec(P.B.p); } else this.bq = null;
    this.holds = {}; for (const s of SIDES) this.holds[s] = P.B && P.A[s].g && P.A[s].g.grip > .5 && !P.A[s].ref ? 1 : 0;
    return this;
  }
  // ---- solved states: everything needed to blend between any two poses and solve the limbs again
  state() {
    const loc = {}; for (const n of ['spine1', 'spine2', 'chest', 'neck', 'head', 'clav.L', 'clav.R']) { const i = this.i[n]; loc[n] = this.q[this.parent[i]].clone().invert().multiply(this.q[i]); }
    const st = { p: this.at('pelvis'), q: this.Q('pelvis'), loc, sc: [this.scale[this.i.spine2].clone(), this.scale[this.i.chest].clone()], F: {}, A: {}, B: this.bq ? { p: this.bp.clone(), q: this.bq.clone() } : null };
    for (const s of SIDES) {
      const o = this.S[s], sh = this.at('uarmB.' + s), w = this.at('hand.' + s), hq = this.Q('hand.' + s), d = w.clone().sub(sh).normalize(), hi = hq.clone().invert();
      st.F[s] = { a: this.at('foot.' + s), f: this.Q('foot.' + s), t: this.Q('toe.' + s), k: ap(this.Q('shin.' + s), Z), n: this.at('shin.' + s) };
      const A = st.A[s] = { w, q: hq, d: d.clone(), e: d.cross(o.hinge).normalize(), g: o.fing.map(b => hi.clone().multiply(this.q[b.i])), h: this.holds ? this.holds[s] : 0 }, ci = this.Q('chest').invert(); A.c = ap(ci, w.clone().sub(this.at('chest'))); A.cq = ci.clone().multiply(hq); A.ce = ap(ci, A.e); A.cd = ap(ci, A.d);
      if (st.B && A.h) { const bi = st.B.q.clone().invert(); A.bp = ap(bi, w.clone().sub(st.B.p)); A.bq = bi.multiply(hq); }
    }
    return st;
  }
  // w: body weight 0..1, o.f / o.a: own weights for feet and hands, o.lift: how high a moving foot steps, o.out: how far moving hands stay off the body
  mix(a, b, w, o = {}) {
    const lp = (p, q, t) => p.clone().lerp(q, t), sp = (p, q, t) => p.clone().slerp(q, t), pq = sp(a.q, b.q, w); const pp = lp(a.p, b.p, w), feet = {};
    if (o.kneel) { const ka = a.F.L.n.clone().add(a.F.R.n).multiplyScalar(.5), kb = b.F.L.n.clone().add(b.F.R.n).multiplyScalar(.5), x = a.p.clone().sub(ka), y = b.p.clone().sub(kb), l = x.length() + (y.length() - x.length()) * w, t = new Q4().setFromUnitVectors(x.clone().normalize(), y.normalize()); pp.copy(x.normalize().applyQuaternion(new Q4().slerp(t, w)).multiplyScalar(l)).add(lp(ka, kb, w)); } // the hips swing round the planted knees
    for (const s of SIDES) { const x = a.F[s], y = b.F[s], wf = o.f ? o.f[s] : w, far = Math.min(1, Math.hypot(x.a.x - y.a.x, x.a.z - y.a.z) / .12), an = feet[s] = lp(x.a, y.a, wf); an.y += (o.lift ?? .05) * far * Math.sin(Math.PI * wf); }
    const mid = Math.sin(Math.PI * w), kk = 1e-4 + .016 * mid, sp1 = x => (x > 30 * kk ? x : kk * Math.log(1 + Math.exp(x / kk)));
    for (let it = 0; it < 2; it++) for (const s of SIDES) { // the hips sink as far as the legs need, and softly, because a leg that snaps straight looks like a jolt
      const q = this.S[s], h = pp.clone().add(ap(pq, this.r('thighB.' + s).sub(this.r('pelvis')))), d = h.clone().sub(feet[s]), L = (q.lt + q.ls) * (.9992 - .022 * mid), g = Math.hypot(d.x, d.z), y = d.y - Math.sqrt(L * L - Math.min(g, L * .9) ** 2); if (mid > .001 || y > 0) pp.y -= sp1(y); }
    this.set('pelvis', pp, pq);
    for (const [n, i] of [['spine2', 0], ['chest', 1]]) this.scale[this.i[n]] = lp(a.sc[i], b.sc[i], w);
    const ch = n => this.child(n, this.Q(this.names[this.parent[this.i[n]]]).multiply(sp(a.loc[n], b.loc[n], w))); ['spine1', 'spine2', 'chest', 'neck', 'head', 'clav.L', 'clav.R'].forEach(ch);
    const wb = o.b ?? w; if (a.B && b.B) { this.bp = lp(a.B.p, b.B.p, wb); if (o.arc) this.bp.add(v(0, 0, o.arc * Math.sin(Math.PI * wb))); this.bq = sp(a.B.q, b.B.q, wb); } else { const q = a.B || b.B; this.bp = q && q.p.clone(); this.bq = q ? q.q.clone() : null; }
    if (this.bq) { // arms are only so long: the bell comes along when both states hold it
      let n = 0; const mv = v(0, 0, 0); for (const s of SIDES) { const A = a.A[s], C = b.A[s], wa = o.a ? o.a[s] ?? o.a : w; if (!A.bp || !C.bp) continue; n++; const c = ap(this.bq, lp(A.bp, C.bp, wa)).add(this.bp).sub(this.child('uarmA.' + s, this.Q('clav.' + s))), L = (this.S[s].lu + this.S[s].lf) * .9985, l = c.length(); if (l > L) mv.addScaledVector(c, L / l - 1); } if (n) this.bp.addScaledVector(mv, 1 / n);
    }
    this.holds = {};
    for (const s of SIDES) {
      const x = a.F[s], y = b.F[s], wf = o.f ? o.f[s] : w; this.legTo(s, feet[s], sp(x.f, y.f, wf), sp(x.t, y.t, wf), lp(x.k, y.k, wf), {});
      const A = a.A[s], C = b.A[s], wa = o.a ? o.a[s] ?? o.a : w; let p, q, ea = A.e, eb = C.e, da = A.d, db = C.d; if (A.bp && C.bp) { p = ap(this.bq, lp(A.bp, C.bp, wa)).add(this.bp); q = this.bq.clone().multiply(sp(A.bq, C.bq, wa)); this.holds[s] = 1; }
      else { // a free hand travels with the chest, a hand that stays on the floor does not
        const cq = this.Q('chest'), cp = this.at('chest'), c = smooth(Math.min(A.w.y, C.w.y), .10, .20) * smooth(A.w.distanceTo(C.w), .03, .14), cw = (x, y) => lp(x, ap(cq, y), c);
        p = lp(A.w, C.w, wa).lerp(ap(cq, lp(A.c, C.c, wa)).add(cp), c); q = sp(A.q, C.q, wa).slerp(cq.clone().multiply(sp(A.cq, C.cq, wa)), c); ea = cw(A.e, A.ce); eb = cw(C.e, C.ce); da = cw(A.d, A.cd); db = cw(C.d, C.cd); const d = Math.min(1, A.w.distanceTo(C.w) / .35); p.add(ap(pq, v(this.S[s].m * .07 * (o.out ?? 1), 0, .05)).multiplyScalar(d * Math.sin(Math.PI * wa))); p.y = Math.max(p.y, Math.min(A.w.y, C.w.y, .12)); this.holds[s] = wa < .001 ? A.h : wa > .999 ? C.h : 0; }
      const sh = this.child('uarmA.' + s, this.Q('clav.' + s)).clone(); { const d = p.clone().sub(sh), l = d.length(), L = (this.S[s].lu + this.S[s].lf) * .999; if (l > L && !this.holds[s]) p.addScaledVector(d, L / l - 1); } this.armTo(s, sh, p, q, elbow(ea, da, eb, db, p.clone().sub(sh).normalize(), wa, ap(pq, v(this.S[s].m * .7, -.5, -.5)))); const hq = this.Q('hand.' + s); this.S[s].fing.forEach((b2, i) => this.child(this.names[b2.i], hq.clone().multiply(sp(A.g[i], C.g[i], wa))));
    }
    return this;
  }
  matrices() { // 3x4 row major, from bind pose to world
    const M = this.mat;
    for (let i = 0; i < this.n; i++) {
      const q = this.q[i], { x, y, z, w } = q, s = this.scale[i], sx = s ? s.x : 1, sy = s ? s.y : 1, sz = s ? s.z : 1, r = this.rest[i], p = this.pos[i], o = i * 12;
      const a = [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y - w * z) * sy, 2 * (x * z + w * y) * sz, 2 * (x * y + w * z) * sx, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z - w * x) * sz, 2 * (x * z - w * y) * sx, 2 * (y * z + w * x) * sy, (1 - 2 * (x * x + y * y)) * sz];
      for (let k = 0; k < 3; k++) { M[o + k * 4] = a[k * 3]; M[o + k * 4 + 1] = a[k * 3 + 1]; M[o + k * 4 + 2] = a[k * 3 + 2]; M[o + k * 4 + 3] = p.getComponent(k) - a[k * 3] * r.x - a[k * 3 + 1] * r.y - a[k * 3 + 2] * r.z; }
    }
    return M;
  }
}
// where the elbow points while an arm goes from one pose to another: both directions are carried over to the arm as it is now, then turned
// round it by the angle between them, so the elbow never flips. The long way round goes past out, down and back
function elbow(ea, da, eb, db, d, w, pref) {
  const on = (e, f, t) => { const x = ap(new Q4().setFromUnitVectors(f.clone().normalize(), t), e); return x.addScaledVector(t, -x.dot(t)).normalize(); }, a = da.clone().normalize(), x = on(ea, a, a), y = on(eb, db, a);
  let g = Math.atan2(a.dot(x.clone().cross(y)), x.dot(y)); if (Math.abs(g) > 2.3) { const h = ap(new Q4().setFromAxisAngle(a, g / 2), x); if (h.dot(pref) < 0) g -= Math.sign(g) * 2 * Math.PI; }
  return ap(new Q4().setFromAxisAngle(d, g * w), on(x, a, d));
}
// two bone solver: returns the middle joint and the hinge axis
function twoBone(a, c, l1, l2, pole, swing) {
  const d = c.clone().sub(a), L = d.length(), max = (l1 + l2) * .9995, D = Math.min(Math.max(L, Math.abs(l1 - l2) + .02), max); d.divideScalar(L || 1);
  let p = pole.addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-8) p = v(0, 0, 1).addScaledVector(d, -d.z); p.normalize(); if (swing) p.applyQuaternion(rot(d, -swing));
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const mid = a.clone().addScaledVector(d, x).addScaledVector(p, hh); return { mid, h: p.clone().cross(d).normalize(), err: Math.max(0, L - max) };
}
// finger directions in the hand frame: x along the hand, y out of the palm, z towards the index finger
const deg = (t, z) => v(Math.cos(t * D2R), Math.sin(t * D2R), z);
const curl = (a, b, c, th) => b2 => b2.f === 1 ? v(...th[b2.k - 1]) : deg([a, b, c][b2.k - 1] + (b2.f - 3) * 2, b2.l.z * .35);
export const HAND = {
  grip: curl(48, 124, 178, [[.62, .62, .45], [.70, .72, -.02], [.80, .30, -.50]]),
  fist: curl(62, 150, 225, [[.70, .52, .42], [.78, .55, -.15], [.70, .05, -.70]]),
  flat: b => b.f === 1 ? v(...[[.62, .16, .76], [.78, .10, .62], [.88, .05, .47]][b.k - 1]) : deg(b.k === 1 ? 2 : b.k === 2 ? 4 : 6, b.l.z * .6),
  relax: curl(22, 46, 62, [[.70, .40, .56], [.84, .38, .36], [.92, .32, .18]]),
};
