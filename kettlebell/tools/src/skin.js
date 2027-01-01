// Decodes body.bin. A coarse cage of about 1300 points is bent on the CPU: linear blend skinning followed by delta mush, which keeps
// hips, knees and shoulders round in deep positions. Every vertex of skin and cloth follows three cage points, head, hands and shoes follow
// their bones. That last step runs on the GPU (shade.js); expand() does the same sum here for the checks.
export function decode(buf) {
  const dv = new DataView(buf), hl = dv.getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl;
  const g = (n, T) => new T(buf, base + meta.a[n][0], meta.a[n][1]), un = q => { const p = new Float32Array(q.length); for (let i = 0; i < q.length; i++) p[i] = meta.lo[i % 3] + q[i] / 65535 * (meta.hi[i % 3] - meta.lo[i % 3]); return p; };
  const src = { pos: un(g('pos', Uint16Array)), ni: g('ni', Uint16Array), nw: g('nw', Uint8Array), ao: g('ao', Uint8Array), d1: g('d1', Int8Array), d2: g('d2', Int8Array), index: g('index', Uint16Array) }, nc = meta.nc, names = meta.names;
  const flip = names.map(n => names.indexOf(n.endsWith('.L') ? n.slice(0, -1) + 'R' : n.endsWith('.R') ? n.slice(0, -1) + 'L' : n)), list = [];
  for (const [p, o, n, fo, fn] of meta.parts) { list.push([p, o, n, fo, fn, 0]); for (const m in meta.mirror) if (meta.mirror[m] === p) list.push([+m, o, n, fo, fn, 1]); }
  const N = list.reduce((a, l) => a + l[2], 0), T = list.reduce((a, l) => a + l[4], 0), b = { meta, n: N, nc, pos: new Float32Array(N * 3), part: new Uint8Array(N), ni: new Uint16Array(N * 4), nw: new Uint8Array(N * 4), ao: new Uint8Array(N), d1: new Int8Array(N), d2: new Int8Array(N), index: new Uint16Array(T * 3), blink: new Int16Array(N * 3), limb: new Uint8Array(N), ji: new Uint8Array(N * 4), jw: new Uint8Array(N * 4) }; let v = 0, f = 0;
  const bi = g('bi', Uint16Array), bd = g('bd', Int16Array);
  for (const [p, o, n, fo, fn, m] of list) {
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) b.pos[(v + i) * 3 + k] = src.pos[(o + i) * 3 + k] * (m && !k ? -1 : 1); for (let k = 0; k < 4; k++) { const q = src.ni[(o + i) * 4 + k]; b.ni[(v + i) * 4 + k] = m && q >= nc ? nc + flip[q - nc] : q; b.nw[(v + i) * 4 + k] = src.nw[(o + i) * 4 + k]; } b.part[v + i] = p; for (const k of ['ao', 'd1', 'd2']) b[k][v + i] = src[k][o + i]; }
    for (let i = 0; i < fn; i++) for (let k = 0; k < 3; k++) b.index[(f + i) * 3 + k] = src.index[(fo + i) * 3 + (m ? 2 - k : k)] - o + v;
    if (!m) bi.forEach((i, q) => { if (i >= o && i < o + n) for (let k = 0; k < 3; k++) b.blink[(i - o + v) * 3 + k] = bd[q * 3 + k]; }); v += n; f += fn;
  }
  b.cage = { n: nc, pos: un(g('cpos', Uint16Array)), F: g('cindex', Uint16Array), ji: g('ji', Uint8Array), jw: g('jw', Uint8Array) };
  // the bones behind every vertex, for the checks and for the shadows between limbs
  const limbs = ['pelvis', 'spine1|spine2|chest|clav|neck', 'head', 'uarm.*L', '(farm|hand|f\\d).*L', 'uarm.*R', '(farm|hand|f\\d).*R', 'thigh.*L', 'shin.L', '(foot|toe).L', 'thigh.*R', 'shin.R', '(foot|toe).R'].map(x => new RegExp('^(' + x + ')')), lim = names.map(n => limbs.findIndex(r => r.test(n)));
  for (let i = 0; i < N; i++) {
    const w = new Map(); for (let k = 0; k < 4; k++) { const q = b.ni[i * 4 + k], a = b.nw[i * 4 + k] / 255; if (!a) continue; if (q >= nc) w.set(q - nc, (w.get(q - nc) || 0) + a); else for (let j = 0; j < 4; j++) { const z = b.cage.jw[q * 4 + j] / 255; if (z) w.set(b.cage.ji[q * 4 + j], (w.get(b.cage.ji[q * 4 + j]) || 0) + a * z); } }
    const s = [...w].sort((a, c) => c[1] - a[1]).slice(0, 4), t = s.reduce((a, c) => a + c[1], 0); s.forEach(([j, a], k) => { b.ji[i * 4 + k] = j; b.jw[i * 4 + k] = Math.round(a / t * 255); }); b.limb[i] = lim[s[0][0]];
  }
  return b;
}
const ITER = 5, smooth = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export class Skin {
  constructor(b) {
    this.b = b; const c = b.cage, N = c.n, F = c.F, names = b.meta.names, rigid = names.map(n => /^(head|hand|f\d|toe|foot)/.test(n)), edge = new Map(), list = []; this.nodes = N + names.length;
    for (let i = 0; i < F.length; i += 3) for (let k = 0; k < 3; k++) { const a = F[i + k], d = F[i + (k + 1) % 3], q = a < d ? a * 65536 + d : d * 65536 + a; edge.set(q, (edge.get(q) || 0) + 1); } const rim = new Uint8Array(N); for (const [q, n] of edge) if (n === 1) { rim[q >> 16] = 1; rim[q & 65535] = 1; }
    for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < 4; k++) if (rigid[c.ji[i * 4 + k]]) r += c.jw[i * 4 + k]; if (r < 225 && !rim[i]) list.push(i); } this.list = Uint16Array.from(list); this.soft = new Uint8Array(N); for (const i of list) this.soft[i] = 1;
    const nb = Array.from({ length: N }, () => new Set()); for (let i = 0; i < F.length; i += 3) { const [a, d, e] = [F[i], F[i + 1], F[i + 2]]; nb[a].add(d).add(e); nb[d].add(a).add(e); nb[e].add(a).add(d); }
    this.off = new Uint32Array(N + 1); const adj = []; nb.forEach((s, i) => { adj.push(...s); this.off[i + 1] = adj.length; }); this.adj = Uint16Array.from(adj); this.ref = Uint16Array.from({ length: N }, (_, i) => this.adj[this.off[i]]);
    for (const k of ['cp', 's', 't', 'cn', 'd']) this[k] = new Float32Array(N * 3); this.area = new Float32Array(N); this.area0 = new Float32Array(N).fill(1); this.squash = new Float32Array(N); this.R0 = new Float32Array(N * 9); this.f = new Float32Array(9); this.B = new Float32Array(12);
    this.M = new Float32Array(Math.ceil(this.nodes / 128) * 128 * 16); // what the GPU reads: three rows of a matrix per node, then how much the cloth is squashed there
    this.smooth(c.pos); this.normals(this.s, this.cn); const f = this.f;
    for (let i = 0; i < N; i++) { this.frame(i); for (let k = 0; k < 9; k++) this.R0[i * 9 + k] = f[k]; for (let k = 0; k < 3; k++) this.d[i * 3 + k] = f[k * 3] * (c.pos[i * 3] - this.s[i * 3]) + f[k * 3 + 1] * (c.pos[i * 3 + 1] - this.s[i * 3 + 1]) + f[k * 3 + 2] * (c.pos[i * 3 + 2] - this.s[i * 3 + 2]); }
    this.area0.set(this.area);
  }
  smooth(src) {
    const { list, off, adj } = this; let a = this.s, b = this.t; a.set(src); b.set(src);
    for (let it = 0; it < ITER; it++) {
      for (let k = 0; k < list.length; k++) { const v = list[k], s = off[v], e = off[v + 1], w = .6 / (e - s), i = v * 3; let x = 0, y = 0, z = 0; for (let j = s; j < e; j++) { const o = adj[j] * 3; x += a[o]; y += a[o + 1]; z += a[o + 2]; } b[i] = a[i] * .4 + x * w; b[i + 1] = a[i + 1] * .4 + y * w; b[i + 2] = a[i + 2] * .4 + z * w; }
      const t = a; a = b; b = t;
    }
    this.s = a; this.t = b;
  }
  normals(p, n) {
    const F = this.b.cage.F, A = this.area; n.fill(0);
    for (let i = 0; i < F.length; i += 3) {
      const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
    }
    for (let i = 0, k = 0; i < n.length; i += 3, k++) { const h = Math.hypot(n[i], n[i + 1], n[i + 2]), l = 1 / (h || 1); A[k] = h; n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; }
  }
  frame(i) { // normal, tangent, binormal of the smoothed surface; the tangent follows all neighbours so that one bad edge cannot twist it
    const { s, cn: n, f, off, adj } = this, o = i * 3, st = off[i], e = off[i + 1], h = st + ((e - st) >> 1); let tx = 0, ty = 0, tz = 0;
    for (let j = st; j < e; j++) { const q = adj[j] * 3, w = j < h ? 1 : -1; tx += w * (s[q] - s[o]); ty += w * (s[q + 1] - s[o + 1]); tz += w * (s[q + 2] - s[o + 2]); }
    const nx = n[o], ny = n[o + 1], nz = n[o + 2], d = tx * nx + ty * ny + tz * nz; tx -= d * nx; ty -= d * ny; tz -= d * nz; const l = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
    f[0] = nx; f[1] = ny; f[2] = nz; f[3] = tx; f[4] = ty; f[5] = tz; f[6] = ny * tz - nz * ty; f[7] = nz * tx - nx * tz; f[8] = nx * ty - ny * tx;
  }
  // bones: 3x4 matrices from the rig. Fills M for all nodes
  bend(bones) {
    const { b, cp, M, f, d, R0, B } = this, c = b.cage, { pos, ji, jw, n: N } = c, rest = pos;
    const put = (o, x) => { for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) M[o + r * 4 + k] = x[r * 4 + k]; M[o + 12] = 0; };
    const lbs = i => { B.fill(0); for (let k = 0; k < 4; k++) { const w = jw[i * 4 + k] / 255; if (!w) continue; const o = ji[i * 4 + k] * 12; for (let q = 0; q < 12; q++) B[q] += w * bones[o + q]; } };
    for (let i = 0; i < N; i++) { lbs(i); const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; cp[i * 3] = B[0] * x + B[1] * y + B[2] * z + B[3]; cp[i * 3 + 1] = B[4] * x + B[5] * y + B[6] * z + B[7]; cp[i * 3 + 2] = B[8] * x + B[9] * y + B[10] * z + B[11]; if (!this.soft[i]) put(i * 16, B); }
    this.smooth(cp); this.normals(this.s, this.cn); const s = this.s;
    for (const i of this.list) {
      this.frame(i); const o = i * 3, m = i * 16, q = i * 9; for (let k = 0; k < 3; k++) { const px = s[o + k] + f[k] * d[o] + f[3 + k] * d[o + 1] + f[6 + k] * d[o + 2]; let t = px; for (let j = 0; j < 3; j++) { const r = f[k] * R0[q + j] + f[3 + k] * R0[q + 3 + j] + f[6 + k] * R0[q + 6 + j]; M[m + k * 4 + j] = r; t -= r * rest[o + j]; } M[m + k * 4 + 3] = t; }
    }
    this.knees(bones);
    for (let i = 0; i < N; i++) { let v = this.area[i] / (this.area0[i] || 1), k = 1; for (let j = this.off[i]; j < this.off[i + 1]; j++) { const q = this.adj[j]; v += this.area[q] / (this.area0[q] || 1); k++; } this.squash[i] = v / k; M[i * 16 + 12] = 1 - v / k; }
    for (let i = 0; i < b.meta.names.length; i++) { const o = (N + i) * 16; for (let q = 0; q < 12; q++) M[o + q] = bones[i * 12 + q]; M[o + 12] = 0; }
    return M;
  }
  // smoothing makes a bent knee too thin: the front of the knee keeps its distance from the joint, so that he really kneels on it
  knees(bones) {
    const { b, M } = this, { pos, n: N } = b.cage; if (!this.shanks) return;
    this.cap ??= this.shanks.map(([k], s) => { const o = b.meta.names.indexOf('shin.' + 'LR'[s]) * 12, q = [k.x - bones[o + 3], k.y - bones[o + 7], k.z - bones[o + 11]], r = [0, 1, 2].map(j => bones[o + j] * q[0] + bones[o + 4 + j] * q[1] + bones[o + 8 + j] * q[2]), l = []; for (let i = 0; i < N; i++) { if (!this.soft[i]) continue; const d = Math.hypot(pos[i * 3] - r[0], pos[i * 3 + 1] - r[1], pos[i * 3 + 2] - r[2]), w = smooth(d, .135, .085) * smooth((pos[i * 3 + 2] - r[2]) / d, -.35, .35); if (w > 0) l.push([i, d * .98, w]); } return l; });
    this.cap.forEach((l, s) => { const k = this.shanks[s][0]; for (const [i, r, w] of l) { const o = i * 16, x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], a = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3] - k.x, c = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7] - k.y, e = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11] - k.z, d = Math.hypot(a, c, e), g = Math.max(0, r - d) * w / (d || 1); M[o + 3] += a * g; M[o + 7] += c * g; M[o + 11] += e * g; } });
  }
  // all vertices on the CPU, for the checks. floor: height or function; wall: [axis, side the body is on, position]
  run(bones, floor, wall) {
    const { b } = this, N = b.n, M = this.bend(bones), p = this.p ??= new Float32Array(N * 3), n = this.n ??= new Float32Array(N * 3), { pos, ni, nw } = b;
    for (let i = 0; i < N; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let a = 0, c = 0, e = 0; for (let k = 0; k < 4; k++) { const w = nw[i * 4 + k] / 255; if (!w) continue; const o = ni[i * 4 + k] * 16; a += w * (M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]); c += w * (M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]); e += w * (M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]); } p[i * 3] = a; p[i * 3 + 1] = c; p[i * 3 + 2] = e; }
    // loose shorts lie over a folded calf instead of cutting through it
    if (this.shanks) for (const [k, a] of this.shanks) { const x = a.x - k.x, y = a.y - k.y, z = a.z - k.z, L = x * x + y * y + z * z; for (let i = 0; i < N; i++) { if (b.part[i] !== 6) continue; const o = i * 3, dx = p[o] - k.x, dy = p[o + 1] - k.y, dz = p[o + 2] - k.z, t = (dx * x + dy * y + dz * z) / L; if (t < .02 || t > .8) continue; const ex = dx - t * x, ey = dy - t * y, ez = dz - t * z, l = Math.hypot(ex, ey, ez) || 1e-6, r = .068 * Math.min(1, (t - .02) / .12); if (l < r) { const g = r / l - 1; p[o] += ex * g; p[o + 1] += ey * g; p[o + 2] += ez * g; } } }
    this.low = 1e9; for (let i = 1; i < N * 3; i += 3) { if (p[i] < this.low) this.low = p[i]; if (floor !== undefined) { const fl = typeof floor === 'function' ? floor(p[i - 1], p[i + 1]) : floor; if (p[i] < fl) p[i] = fl + (p[i] - fl) * .02; } }
    if (wall) { const [a, d, w] = wall; this.deep = 0; for (let i = a; i < N * 3; i += 3) { const e = (p[i] - w) * d; if (e < 0) { this.deep = Math.max(this.deep, -e); p[i] = w - d * e * -.02; } } }
    smoothNormals(p, b.index, n); return p;
  }
}
export function smoothNormals(p, F, n) {
  n.fill(0);
  for (let i = 0; i < F.length; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z; }
  for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.hypot(n[i], n[i + 1], n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; } return n;
}
