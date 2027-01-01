// Scene, framing and frame evaluation, shared by the live viewer, the contact sheets and the thumbnails.
import { Scene, BufferGeometry, BufferAttribute, Mesh, PerspectiveCamera, OrthographicCamera, PlaneGeometry, MeshBasicMaterial, Color, Vector3, Group, Shape, ExtrudeGeometry, BoxGeometry, DataTexture, DepthTexture, RGBAFormat, FloatType, UnsignedIntType, LessEqualCompare, LinearFilter, WebGLRenderTarget, NoToneMapping, LinearSRGBColorSpace, WebGLRenderer } from 'three';
import { Rig, D2R } from './rig.js';
import { decode, Skin, smoothNormals } from './skin.js';
import { makeMoves } from './moves.js';
import { bellGeometry, BELL } from './bell.js';
import { Shades } from './shade.js';

export const MATH = .012;
export class Solver { // no WebGL in here: also used by the checks in node
  constructor(buf) { this.body = decode(buf); this.rig = new Rig(this.body.meta); this.skin = new Skin(this.body); this.moves = makeMoves(this.rig); }
  floor(mv) { if (!mv.bench) return 0; const { y, z } = mv.bench; return (x, zz) => (zz > z - .02 ? y : 0); }
  solve(mv, t) { return this.pose(mv.pose(((t % mv.dur) + mv.dur) % mv.dur)); }
  solveIntro(mv, t) { return this.pose(mv.intro.pose(Math.max(0, Math.min(mv.intro.dur, t)))); }
  pose(P) { this.rig.pose(P); return P; }
  // the cage and all node matrices for the pose the rig is in
  bend() { const R = this.rig; R.shanks = this.skin.shanks = [...'LR'].map(s => [R.at('shin.' + s), R.at('foot.' + s)]); return this.skin.bend(R.matrices()); }
  frame(mv, t, intro) { if (intro) this.solveIntro(mv, t); else this.solve(mv, t); return this.deform(mv); }
  deform(mv, mode) { const R = this.rig; this.skin.shanks = [...'LR'].map(s => [R.at('shin.' + s), R.at('foot.' + s)]); if (mode === 'rest') mv = {}; const f = this.floor(mv); if (typeof f === 'function') { this.skin.run(this.rig.matrices(), (x, z) => (this.bz(z, mv) ? mv.bench.y : 0)); } else this.skin.run(this.rig.matrices(), f, mv.wall && mv.wall.plane); return this.skin; }
  bz(z, mv) { return z > mv.bench.z + .035 && z < mv.bench.z + .3; }
  extent(mv, n = 16) { // points that must stay in frame
    const k = mv.intro ? 8 : 0;
    const pts = [], add = (p, r) => pts.push([p.x, p.y, p.z, r]);
    for (let i = -k; i < n; i++) {
      if (i < 0) this.solveIntro(mv, (i + k) / k * mv.intro.dur); else this.solve(mv, i / n * mv.dur); const R = this.rig;
      for (const b of ['pelvis', 'spine2', 'chest', 'shin.L', 'shin.R', 'farmA.L', 'farmA.R', 'uarmA.L', 'uarmA.R']) add(R.at(b), .10);
      add(R.at('head').add(new Vector3(0, .09, .03).applyQuaternion(R.Q('head'))), .125);
      for (const s of 'LR') { add(R.at('hand.' + s), .05); add(R.at('f33.' + s), .04); add(R.at('foot.' + s), .09); add(R.at('toe.' + s), .08); add(R.at('toe.' + s).add(new Vector3(0, 0, .09).applyQuaternion(R.Q('toe.' + s))), .04); }
      if (R.bq) { add(R.bp, .09); add(R.bp.clone().add(new Vector3(0, BELL.cy - BELL.grip, 0).applyQuaternion(R.bq)), .11); }
    }
    if (mv.bench) for (const x of [-.45, .45]) for (const z of [0, .34]) for (const y of [0, mv.bench.y]) add(new Vector3(x, y, mv.bench.z + z), .02);
    if (mv.wall) { const { x, z, w, h, turn } = mv.wall; for (const q of [-w / 2, w / 2]) for (const y of [0, h]) add(new Vector3(x + (turn ? 0 : q), y, z + (turn ? q : 0)), .0); }
    if (mv.mat) { const [cx, cz, w, l] = mv.mat; for (const x of [-1, 1]) for (const z of [-1, 1]) add(new Vector3(cx + x * w / 2, 0, cz + z * l / 2), .0); }
    return pts;
  }
}
// colours are finished in the shaders
export function makeRenderer(canvas, opts = {}) { const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', ...opts }); r.setClearColor(0, 0); r.outputColorSpace = LinearSRGBColorSpace; r.toneMapping = NoToneMapping; r.autoClear = true; return r; }
// body shadows itself in capsules: from joint, to joint, radius
const LIMBS = [['thighB.L', 'thighB.R', .115], ['spine2', 'neck', .135], ['head', 'head+', .095], ['uarmB.L', 'farmA.L', .048], ['farmA.L', 'f31.L', .038], ['uarmB.R', 'farmA.R', .048], ['farmA.R', 'f31.R', .038], ['thighB.L', 'shin.L', .078], ['shin.L', 'foot.L', .052], ['foot.L', 'toe.L', .046], ['thighB.R', 'shin.R', .078], ['shin.R', 'foot.R', .052], ['foot.R', 'toe.R', .046]];
export class Stage {
  constructor(solver) {
    this.solver = solver; const b = solver.body, s = this.scene = new Scene(), N = b.n, sh = this.sh = new Shades(b.meta), g = this.geo = new BufferGeometry(), A = (k, a, n, z) => g.setAttribute(k, new BufferAttribute(a, n, z)); this.shadow = new Scene(); s.matrixWorldAutoUpdate = true;
    const aux = new Float32Array(N * 3); for (let i = 0; i < N; i++) { aux[i * 3] = Math.min(1, .30 + .78 * b.ao[i] / 255); aux[i * 3 + 1] = b.d1[i] / 127; aux[i * 3 + 2] = b.d2[i] / 127; }
    const bl = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) bl[i] = b.blink[i] * 1e-5;
    A('position', b.pos, 3); A('normal', smoothNormals(b.pos, b.index, new Float32Array(N * 3)), 3); A('ni', Float32Array.from(b.ni), 4); A('nw', b.nw, 4, true); A('aux', aux, 3); A('blink', bl, 3); A('part', Float32Array.from(b.part), 1); A('limb', Float32Array.from(b.limb), 1); g.setIndex(new BufferAttribute(b.index, 1));
    const M = solver.skin.M; this.tex = new DataTexture(M, 512, M.length / 2048, RGBAFormat, FloatType); this.tex.needsUpdate = true; sh.u.nodes.value = this.tex;
    this.body = this.mesh(g, sh.body, sh.depthBody); const bg = bellGeometry(), c = bg.attributes.color; bg.setAttribute('tint', new BufferAttribute(Float32Array.from({ length: c.count * 3 }, (_, i) => c.array[i]), 3)); this.bellMat = sh.prop('#1b1d1f', 1, .6); this.bell = this.mesh(bg, this.bellMat, sh.depth);
    this.ground = new Mesh(tinted(new PlaneGeometry(6, 6).rotateX(-Math.PI / 2)), sh.ground); this.ground.renderOrder = -2; this.ground.frustumCulled = false; s.add(this.ground);
    this.side = 1; this.props = new Group(); s.add(this.props); this.propsD = new Group(); this.shadow.add(this.propsD); this.cam = new PerspectiveCamera(24, 1, .3, 30); this.sun = new OrthographicCamera(-1, 1, 1, -1, .1, 9); this.size(1024); this.theme(false);
  }
  mesh(g, m, d) { const a = new Mesh(g, m), b = new Mesh(g, d); a.frustumCulled = b.frustumCulled = false; this.scene.add(a); this.shadow.add(b); b.matrixAutoUpdate = false; a.twin = b; return a; }
  size(n) { this.rt?.dispose(); const d = new DepthTexture(n, n, UnsignedIntType); d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; this.rt = new WebGLRenderTarget(n, n, { depthTexture: d }); this.sh.u.shade.value = d; this.sh.u.texel.value = 1 / n; this.sh.u.soft.value = 7 * n / 1024; }
  // level 0 is everything, each step takes something away that costs time on a slow phone
  quality(l) { this.level = l; this.sh.u.taps.value = [14, 10, 6, 5][l]; this.sh.u.fine.value = l < 3 ? 1 : 0; const n = l < 2 ? 1024 : 512; if (this.rt.width !== n) this.size(n); }
  theme(dark) { this.dark = dark; this.sh.theme(dark); this.bellMat.uniforms.base.value.set(dark ? '#353a3e' : '#1b1d1f'); }
  clearProps() { for (const g of [this.props, this.propsD]) for (const c of [...g.children]) { g.remove(c); c.geometry.dispose(); if (g === this.props) c.material.dispose(); } this.marks = null; this.floor(0, 0, 0, 1.2); this.sh.u.bench.value = 0; this.sh.u.wall.value.x = -1; }
  floor(y, x, z, r) { this.ground.position.y = y - .0005; this.mid = [x, z]; this.ground.uniforms; const u = this.sh.ground.uniforms; u.mid.value.set(x * this.side, 0, z); u.size.value = r * 1.35; }
  setMove(id) {
    const mv = this.mv = this.solver.moves[id]; this.clearProps(); this.pts = this.solver.extent(mv); const base = mv.mat ? -MATH : 0, u = this.sh.u; let r = .95;
    const add = (g, col, x, y, z, kind = 0, rough = .9) => { tinted(g); g.translate(x, y, z); this.props.add(new Mesh(g, this.sh.prop(col, kind, rough))); this.propsD.add(new Mesh(g, this.sh.depth)); };
    if (mv.mat) { const [cx, cz, w, l] = mv.mat; add(rbox(w, l, MATH, .035), '#74877c', cx, -MATH - .0005, cz, 2, .86); r = 1.35; }
    if (mv.bench) { const { y, z } = mv.bench, w = .98; add(rbox(w, .36, .038, .012), '#b58a5c', 0, y - .038, z + .17, 3, .5); add(new BoxGeometry(w - .05, y - .038 - .09, .31), '#c9c7c0', 0, (y - .038 + .09) / 2, z + .19, 0, .7); add(new BoxGeometry(w - .06, .09, .26), '#7d8180', 0, .045, z + .20); add(new BoxGeometry(.004, y - .16, .004), '#8f9190', 0, (y + .05) / 2, z + .0345); r = 1.1; u.bench.value = y; u.benchZ.value.set(z + .035, z + .3); }
    if (mv.wall) { const { x, z, w, h, turn, plane } = mv.wall, T = .05, o = plane[1] * -T / 2, g = (a, y, b) => new BoxGeometry(turn ? b : a, y, turn ? a : b), at = k => [x + (turn ? o + k : 0), z + (turn ? 0 : o + k)]; let [a, b] = at(0); add(g(w, h, T), '#cfd1cb', a, h / 2, b, 2, .95); [a, b] = at(plane[1] * .006); add(g(w + .004, .09, T), '#979d99', a, .045, b); r = 1.15; u.wall.value.set(plane[0], plane[1], plane[2]); }
    if (mv.tread) { this.marks = []; for (let i = 0; i < 9; i++) { const q = new Mesh(new PlaneGeometry(.62, .022), new MeshBasicMaterial({ transparent: true, depthWrite: false })); q.rotation.x = -Math.PI / 2; q.renderOrder = -1.5; this.props.add(q); this.marks.push(q); } }
    Object.assign(this, box(this.pts, {}, base)); this.floor(base, this.center.x, this.center.z, r); this.yaw = mv.cam[0]; this.pitch = mv.cam[1]; return mv;
  }
  // show the other side of the body: everything is reflected, the bell keeps its lettering because it is the same left and right
  flip(on) { this.side = on ? -1 : 1; this.body.scale.x = this.props.scale.x = this.propsD.scale.x = this.side; this.sh.ground.uniforms.mid.value.x = (this.mid ? this.mid[0] : 0) * this.side; }
  // where the camera has to be so that every phase of the movement fits. yaw: as seen on screen, so the stored yaw has to be reflected by the caller
  solveView(aspect, yaw, pitch, pad = 1.06, set = this) {
    const sx = this.side, cam = this.cam, { r, u, dir } = axes(yaw, pitch), tv = Math.tan(cam.fov * D2R / 2) / pad, th = tv * aspect; let x = 0, y = 0, d = 3; const c = set.center.clone().setX(set.center.x * sx), q = new Vector3();
    for (let it = 0; it < 5; it++) { // a few rounds: find the distance and the shift that centre the extreme points
      let l = 1e9, R = -1e9, lo = 1e9, hi = -1e9, need = 0; for (const p of set.pts) { q.set(p[0] * sx - c.x, p[1] - c.y, p[2] - c.z); const px = q.dot(r) - x, py = q.dot(u) - y, pz = q.dot(dir), z = d - pz; l = Math.min(l, (px - p[3]) / z); R = Math.max(R, (px + p[3]) / z); lo = Math.min(lo, (py - p[3]) / z); hi = Math.max(hi, (py + p[3]) / z); }
      x += (l + R) / 2 * d; y += (lo + hi) / 2 * d; for (const p of set.pts) { q.set(p[0] * sx - c.x, p[1] - c.y, p[2] - c.z); const px = Math.abs(q.dot(r) - x) + p[3], py = Math.abs(q.dot(u) - y) + p[3]; need = Math.max(need, q.dot(dir) + px / th, q.dot(dir) + py / tv); } d = need;
    }
    return { t: c.clone().addScaledVector(r, x).addScaledVector(u, y), d, yaw, pitch, c, span: set.span, aspect };
  }
  aim(v) {
    const cam = this.cam, u = this.sh.u, { r, dir } = axes(v.yaw, v.pitch), { t, d, c } = v; cam.aspect = v.aspect; cam.position.copy(t).addScaledVector(dir, d); cam.up.set(0, 1, 0); cam.lookAt(t); cam.near = Math.max(.1, d - 3); cam.far = d + 6; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); u.eye.value.copy(cam.position);
    // the lights turn with the camera, so that shape stays readable while the figure is turned: key up and to the left, fill low right, rim from behind
    const flat = new Vector3().copy(dir).setY(0).normalize(), K = u.keyD.value.copy(flat).multiplyScalar(1.0).addScaledVector(r, -.95).setY(1.95).normalize(); u.fillD.value.copy(flat).multiplyScalar(.5).addScaledVector(r, 1).setY(.25).normalize(); u.rimD.value.copy(flat).multiplyScalar(-1).addScaledVector(r, .55).setY(.8).normalize();
    const S = this.sun, e = v.span + .12; S.left = S.bottom = -e; S.right = S.top = e; S.near = 4 - e - .5; S.far = 4 + e + 1.4; S.position.copy(c).addScaledVector(K, 4); S.up.set(0, 1, 0); S.lookAt(c); S.updateProjectionMatrix(); S.updateMatrixWorld(); u.sun.value.multiplyMatrices(S.projectionMatrix, S.matrixWorldInverse); this.reach = e; u.soft.value = .021 / (2 * e) * this.rt.width;
  }
  frameUp(aspect, yaw = this.yaw, pitch = this.pitch, pad = 1.06) { this.aim(this.solveView(aspect, yaw, pitch, pad)); }
  // framing for standing easy between sets, with the bell where he put it
  restView(bell) {
    const R = this.solver.rig, pts = []; R.pose(this.solver.moves.easy(0, 0)); const add = (n, r) => { const p = R.at(n); pts.push([p.x, p.y, p.z, r]); pts.push([-p.x, p.y, p.z, r]); };
    for (const n of ['pelvis', 'chest', 'farmA.L', 'farmA.R', 'foot.L', 'foot.R', 'toe.L', 'toe.R']) add(n, .11); { const p = R.at('head'); pts.push([0, p.y + .10, p.z, .15]); } if (bell) pts.push([bell.p.x, bell.p.y - .11, bell.p.z, .13]); return box(pts, { yaw: -24, pitch: 5 });
  }
  bellAt(p = this.solver.rig.bp, q = this.solver.rig.bq) { this.bell.visible = this.bell.twin.visible = !!q; if (q) { this.bell.position.copy(p); this.bell.quaternion.copy(q); if (this.side < 0) { this.bell.position.x *= -1; this.bell.quaternion.y *= -1; this.bell.quaternion.z *= -1; } } }
  tread(t) { if (!this.marks) return; const L = .45, n = this.marks.length; this.marks.forEach((q, i) => { let z = (i - n / 2) * L - (this.mv.tread * t) % L + L / 2; const a = Math.max(0, 1 - Math.abs(z) / 1.35); q.position.set(0, -.0002, z); q.material.color.set(this.dark ? '#8b9296' : '#8f9492'); q.material.opacity = a * .55; }); }
  // the rig has been posed: bend the cage, place the bell and the shadows between the limbs
  put(mv, rest) {
    const R = this.solver.rig, u = this.sh.u; this.solver.bend(); this.tex.needsUpdate = true; this.bellAt(); R.shanks.forEach((s, i) => { u.shank.value[i * 2].copy(s[0]); u.shank.value[i * 2 + 1].copy(s[1]); }); void mv; void rest;
    LIMBS.forEach(([a, b, r], i) => { const p = R.at(a), q = b === 'head+' ? R.at('head').add(new Vector3(0, .12, .02).applyQuaternion(R.Q('head'))) : R.at(b), A = u.capA.value[i], B = u.capB.value[i]; A.set(p.x, p.y, p.z, r); B.set(q.x, q.y, q.z, 0); });
  }
  face(blink, x, y) { const u = this.sh.u; u.uBlink.value = blink; u.gaze.value.set(x, y); }
  frame(act, t) { this.put(act.mv); const on = act.mode !== 'rest' && act.mode !== 'ready'; if (this.marks) for (const q of this.marks) q.visible = on; if (on) this.tread(t - act.t0); if (act.look) { const l = act.look(t); this.face(l.blink, l.x, l.y); } }
  show(t, intro) { if (intro) this.solver.solveIntro(this.mv, t); else this.solver.solve(this.mv, t); this.put(this.mv); this.tread(t); }
  render(r) {
    for (const m of [this.body, this.bell]) { m.updateMatrixWorld(); m.twin.matrixWorld.copy(m.matrixWorld); } const sx = this.side; this.sh.u.flipX.value = sx;
    r.setRenderTarget(this.rt); r.clear(); r.render(this.shadow, this.sun); r.setRenderTarget(null); r.render(this.scene, this.cam);
  }
}
const tinted = g => { const n = g.attributes.position.count; g.setAttribute('tint', new BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return g; };
export function rbox(w, l, h, r) { const s = new Shape(), x = w / 2, y = l / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); const b = Math.min(.003, h / 3), g = new ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g; }
const axes = (yaw, pitch) => { const a = yaw * D2R, b = pitch * D2R, dir = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), f = dir.clone().negate(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(); return { dir, r, u: new Vector3().crossVectors(r, f) }; };
const box = (pts, o = {}, base = 0) => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const q of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - q[3]); hi[i] = Math.max(hi[i], q[i] + q[3]); } return { pts, center: new Vector3((lo[0] + hi[0]) / 2, (Math.max(lo[1], base) + hi[1]) / 2, (lo[2] + hi[2]) / 2), span: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, ...o }; };
