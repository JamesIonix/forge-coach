// Scene, materials, framing and frame evaluation, shared by the live viewer, the contact sheets and the thumbnails.
import { Scene, BufferGeometry, BufferAttribute, Mesh, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, HemisphereLight, DirectionalLight, PerspectiveCamera, PlaneGeometry, CircleGeometry, Color, Vector3, Matrix4, Quaternion, Group, Shape, ExtrudeGeometry, BoxGeometry, DynamicDrawUsage, Float32BufferAttribute, VSMShadowMap, SRGBColorSpace, WebGLRenderer } from 'three';
import { Rig, D2R, vec } from './rig.js';
import { decode, Skin } from './skin.js';
import { makeMoves } from './moves.js';
import { bellGeometry, BELL } from './bell.js';

// skin hair brow lip eyewhite iris shirt collar shorts stripe sock upper sole shirt-lining lining fade
export const PALETTE = ['c99776', '3a2c23', '45332a', 'b0735f', 'e9e4dd', '3b2c22', '4f7f9c', '42708c', '868c91', 'd6d8d8', 'eae8e3', '56626d', 'e8e6e0', '37596e', '5c6267', '6d5040'];
export const MATH = .012;
export class Solver { // no WebGL in here: also used by the checks in node
  constructor(buf) { this.body = decode(buf); this.rig = new Rig(this.body.meta); this.skin = new Skin(this.body); this.moves = makeMoves(this.rig); }
  floor(mv) { if (!mv.bench) return 0; const { y, z } = mv.bench; return (x, zz) => (zz > z - .02 ? y : 0); }
  solve(mv, t) { return this.pose(mv.pose(((t % mv.dur) + mv.dur) % mv.dur)); }
  solveIntro(mv, t) { return this.pose(mv.intro.pose(Math.max(0, Math.min(mv.intro.dur, t)))); }
  pose(P) { const R = this.rig; R.pose(P); this.skin.shanks = [...'LR'].map(s => [R.at('shin.' + s), R.at('foot.' + s)]); return P; }
  frame(mv, t, intro) { if (intro) this.solveIntro(mv, t); else this.solve(mv, t); const f = this.floor(mv); if (typeof f === 'function') { this.skin.run(this.rig.matrices(), (x, z) => (this.bz(z, mv) ? mv.bench.y : 0)); } else this.skin.run(this.rig.matrices(), f, mv.wall && mv.wall.plane); return this.skin; }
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
const lin = h => new Color('#' + h);
export function makeRenderer(canvas, opts = {}) { const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', ...opts }); r.setClearColor(0, 0); r.outputColorSpace = SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = VSMShadowMap; return r; }
export class Stage {
  constructor(solver) {
    this.solver = solver; const b = solver.body, s = this.scene = new Scene(), D = b.src.length; this.rim = { value: .25 }; this.rimC = { value: new Color(1, 1, 1) };
    const g = this.geo = new BufferGeometry(); this.pos = new BufferAttribute(new Float32Array(D * 3), 3).setUsage(DynamicDrawUsage); this.nor = new BufferAttribute(new Float32Array(D * 3), 3).setUsage(DynamicDrawUsage);
    const c = new Float32Array(D * 3), pal = PALETTE.map(lin); for (let i = 0; i < D; i++) { const a = b.ao[b.src[i]] / 255, r = b.reg[i], k = r === 14 || r === 13 ? .55 : .42 + .58 * Math.min(1, a * 1.25), p = pal[r]; c[i * 3] = p.r * (r === 0 ? .06 + .94 * k : k); c[i * 3 + 1] = p.g * k; c[i * 3 + 2] = p.b * k; }
    g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('color', new BufferAttribute(c, 3)); g.setIndex(new BufferAttribute(b.index, 1));
    this.body = new Mesh(g, this.mat({ vertexColors: true, roughness: .88 })); this.body.frustumCulled = false; this.body.castShadow = this.body.receiveShadow = true; s.add(this.body);
    this.bellMat = this.mat({ color: lin('26282a'), roughness: .62, metalness: .05, vertexColors: true }, 1.5); this.bell = new Mesh(bellGeometry(), this.bellMat); this.bell.castShadow = this.bell.receiveShadow = true; this.bell.frustumCulled = false; s.add(this.bell);
    this.hemi = new HemisphereLight(0xffffff, 0x9a9690, 1.75); s.add(this.hemi); const k = this.key = new DirectionalLight(0xfff6ea, 2.3); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -.0004; k.shadow.normalBias = .014; k.shadow.blurSamples = 12; k.shadow.radius = 9; s.add(k, k.target);
    this.fill = new DirectionalLight(0xe4eeff, .55); s.add(this.fill, this.fill.target);
    this.glow = new Mesh(new CircleGeometry(1, 48), new MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false })); { const n = this.glow.geometry.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 1; a[i * 4 + 3] = i ? 0 : 1; } this.glow.geometry.setAttribute('color', new BufferAttribute(a, 4)); this.glow.rotation.x = -Math.PI / 2; this.glow.renderOrder = -2; s.add(this.glow); }
    this.ground = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial({ opacity: .3, depthWrite: false })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.ground.renderOrder = -1; s.add(this.ground);
    this.side = 1; this.props = new Group(); s.add(this.props); this.cam = new PerspectiveCamera(24, 1, .3, 30); this.theme(false);
  }
  mat(o, k = 1) { const m = new MeshStandardMaterial(o); m.onBeforeCompile = sh => { sh.uniforms.rim = this.rim; sh.uniforms.rimC = this.rimC; sh.fragmentShader = 'uniform float rim;uniform vec3 rimC;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `float rf=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);outgoingLight+=rim*${k.toFixed(2)}*rf*(diffuseColor.rgb*.8+.10)*rimC*(.45+.55*clamp(normal.y+.5,0.,1.));\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'rim' + k; return m; }
  theme(dark) { this.dark = dark; this.rim.value = dark ? 1.3 : .35; this.hemi.intensity = dark ? 1.65 : 1.8; this.ground.material.opacity = dark ? .55 : .26; this.glow.material.color.set(dark ? '#5a6063' : '#ffffff'); this.glow.material.opacity = dark ? .5 : .55; this.bellMat.color.set(dark ? '#3a3d40' : '#26282a'); }
  setMove(id) {
    const mv = this.mv = this.solver.moves[id], p = this.props; for (const c of [...p.children]) { p.remove(c); c.geometry.dispose(); c.material.dispose(); }
    this.pts = this.solver.extent(mv); const base = mv.mat ? -MATH : 0; this.ground.position.y = base - .0005; let r = .95;
    const add = (g, col, x, y, z, o = {}) => { const q = new Mesh(g, this.mat({ color: lin(col), roughness: .95, ...o }, .3)); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    if (mv.mat) { const [cx, cz, w, l] = mv.mat; add(rbox(w, l, MATH, .035), '9aa59f', cx, -MATH - .0005, cz); r = 1.35; }
    if (mv.bench) { const { y, z } = mv.bench, w = .98; add(rbox(w, .36, .038, .012), 'b99b78', 0, y - .038, z + .17); add(new BoxGeometry(w - .05, y - .038 - .09, .31), 'dcdad4', 0, (y - .038 + .09) / 2, z + .19); add(new BoxGeometry(w - .06, .09, .26), '8f9392', 0, .045, z + .20); for (const x of [0]) add(new BoxGeometry(.004, y - .16, .004), 'a5a7a5', x, (y + .05) / 2, z + .0345); r = 1.1; }
    if (mv.wall) { const { x, z, w, h, turn, plane } = mv.wall, T = .05, o = plane[1] * -T / 2, g = (a, y, b) => new BoxGeometry(turn ? b : a, y, turn ? a : b), at = k => [x + (turn ? o + k : 0), z + (turn ? 0 : o + k)]; let [a, b] = at(0); add(g(w, h, T), 'e9eae5', a, h / 2, b); [a, b] = at(plane[1] * .006); add(g(w + .004, .09, T), 'a9aeaa', a, .045, b); r = 1.15; }
    this.marks = null; if (mv.tread) { this.marks = []; for (let i = 0; i < 9; i++) { const q = new Mesh(new PlaneGeometry(.62, .022), new MeshBasicMaterial({ transparent: true, depthWrite: false })); q.rotation.x = -Math.PI / 2; q.renderOrder = -1.5; p.add(q); this.marks.push(q); } }
    const c = new Vector3(); let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const q of this.pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - q[3]); hi[i] = Math.max(hi[i], q[i] + q[3]); } c.set((lo[0] + hi[0]) / 2, (Math.max(lo[1], base) + hi[1]) / 2, (lo[2] + hi[2]) / 2); this.center = c; this.lo = lo; this.hi = hi;
    this.glow.position.set(c.x * this.side, base - .001, c.z); this.glow.scale.setScalar(r * 1.25); this.span = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2;
    this.yaw = mv.cam[0]; this.pitch = mv.cam[1]; return mv;
  }
  // show the other side of the body: everything is reflected, the bell keeps its lettering because it is the same left and right
  flip(on) { this.side = on ? -1 : 1; this.body.scale.x = this.props.scale.x = this.side; this.glow.position.x = this.center ? this.center.x * this.side : 0; }
  // place the camera so that every phase of the movement fits
  frameUp(aspect, yaw = this.yaw, pitch = this.pitch, pad = 1.06) { // yaw: as seen on screen, so the stored yaw has to be reflected by the caller
    const sx = this.side, cam = this.cam, a = yaw * D2R, b = pitch * D2R, dir = new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), f = dir.clone().negate(), r = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), u = new Vector3().crossVectors(r, f);
    const tv = Math.tan(cam.fov * D2R / 2) / pad, th = tv * aspect; let x = 0, y = 0, d = 3; const c = this.center.clone().setX(this.center.x * sx), q = new Vector3();
    // a few rounds: find the distance and the shift that centre the extreme points
    for (let it = 0; it < 5; it++) {
      let l = 1e9, R = -1e9, lo = 1e9, hi = -1e9, need = 0; for (const p of this.pts) { q.set(p[0] * sx - c.x, p[1] - c.y, p[2] - c.z); const px = q.dot(r) - x, py = q.dot(u) - y, pz = q.dot(dir), z = d - pz; l = Math.min(l, (px - p[3]) / z); R = Math.max(R, (px + p[3]) / z); lo = Math.min(lo, (py - p[3]) / z); hi = Math.max(hi, (py + p[3]) / z); }
      x += (l + R) / 2 * d; y += (lo + hi) / 2 * d; for (const p of this.pts) { q.set(p[0] * sx - c.x, p[1] - c.y, p[2] - c.z); const px = Math.abs(q.dot(r) - x) + p[3], py = Math.abs(q.dot(u) - y) + p[3]; need = Math.max(need, q.dot(dir) + px / th, q.dot(dir) + py / tv); } d = need;
    }
    const t = c.clone().addScaledVector(r, x).addScaledVector(u, y); cam.aspect = aspect; cam.position.copy(t).addScaledVector(dir, d); cam.up.set(0, 1, 0); cam.lookAt(t); cam.near = Math.max(.1, d - 3); cam.far = d + 6; cam.updateProjectionMatrix();
    // the key light sits up and to the left of the camera, so that shape stays readable while the figure is turned
    const k = this.key, kd = new Vector3().copy(dir).setY(0).normalize().multiplyScalar(.9).addScaledVector(r, -.75).setY(2.9).normalize(); k.position.copy(c).addScaledVector(kd, 4); k.target.position.copy(c); const sc = k.shadow.camera, e = this.span + .15; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 4 - e - .6; sc.far = 4 + e + 1.6; sc.updateProjectionMatrix(); k.target.updateMatrixWorld();
    this.fill.position.copy(c).addScaledVector(r, 2.5).addScaledVector(dir, .6).add(new Vector3(0, .8, 0)); this.fill.target.position.copy(c); this.fill.target.updateMatrixWorld();
  }
  upload(p, n) { const s = this.solver.body.src, a = this.pos.array, b = this.nor.array; for (let i = 0; i < s.length; i++) { const o = s[i] * 3, q = i * 3; a[q] = p[o]; a[q + 1] = p[o + 1]; a[q + 2] = p[o + 2]; b[q] = n[o]; b[q + 1] = n[o + 1]; b[q + 2] = n[o + 2]; } this.pos.needsUpdate = this.nor.needsUpdate = true; }
  bellAt(p = this.solver.rig.bp, q = this.solver.rig.bq) { this.bell.visible = !!q; if (q) { this.bell.position.copy(p); this.bell.quaternion.copy(q); if (this.side < 0) { this.bell.position.x *= -1; this.bell.quaternion.y *= -1; this.bell.quaternion.z *= -1; } } }
  tread(t) { if (!this.marks) return; const L = .45, n = this.marks.length; this.marks.forEach((q, i) => { let z = (i - n / 2) * L - (this.mv.tread * t) % L + L / 2; const a = Math.max(0, 1 - Math.abs(z) / 1.35); q.position.set(0, -.0002, z); q.material.color.set(this.dark ? '#8b9296' : '#8f9492'); q.material.opacity = a * .55; }); }
  show(t, intro) { const f = this.solver.frame(this.mv, t, intro); this.upload(f.p, f.n); this.bellAt(); this.tread(t); }
}
export function rbox(w, l, h, r) { const s = new Shape(), x = w / 2, y = l / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); const b = Math.min(.003, h / 3), g = new ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return g; }
