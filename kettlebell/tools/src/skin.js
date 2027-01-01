// Decodes body.bin and deforms it on the CPU: linear blend skinning followed by delta mush, which keeps
// hips, knees and shoulders round in deep positions. Frames are cached by the viewer, so this runs once per loop.
export function decode(buf) {
  const dv = new DataView(buf), hl = dv.getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl;
  const g = (n, T) => new T(buf, base + meta.a[n][0], meta.a[n][1]);
  const N = meta.n, q = g('pos', Uint16Array), pos = new Float32Array(N * 3);
  for (let i = 0; i < N * 3; i++) pos[i] = meta.lo[i % 3] + q[i] / 65535 * (meta.hi[i % 3] - meta.lo[i % 3]);
  return { meta, n: N, pos, src: g('src', Uint16Array), index: g('index', Uint16Array), ji: g('ji', Uint8Array), jw: g('jw', Uint8Array), ao: g('ao', Uint8Array), part: g('part', Uint8Array), reg: g('reg', Uint8Array) };
}
const ITER = 8;
export class Skin {
  constructor(b) {
    this.b = b; const N = b.n, T = b.index.length, F = this.F = new Uint16Array(T); for (let i = 0; i < T; i++) F[i] = b.src[b.index[i]];
    // which vertices need smoothing: everything except head, hands, shoes
    const names = b.meta.names, rigid = names.map(n => /^(head|hand|f\d|toe|foot)/.test(n)); this.m = new Uint8Array(N); const list = [];
    for (let i = 0; i < N; i++) { let r = 0; for (let k = 0; k < 4; k++) if (rigid[b.ji[i * 4 + k]]) r += b.jw[i * 4 + k]; const s = r < 230 && ![1, 2, 3, 7, 8].includes(b.part[i]); this.m[i] = s ? 1 : 0; if (s) list.push(i); }
    this.list = Uint16Array.from(list); this.shorts = []; for (let i = 0; i < N; i++) if (b.part[i] === 6) this.shorts.push(i);
    const nb = Array.from({ length: N }, () => new Set());
    for (let i = 0; i < T; i += 3) { const [a, c, d] = [F[i], F[i + 1], F[i + 2]]; nb[a].add(c).add(d); nb[c].add(a).add(d); nb[d].add(a).add(c); }
    this.off = new Uint32Array(list.length + 1); const adj = []; list.forEach((i, k) => { for (const j of nb[i]) adj.push(j); this.off[k + 1] = adj.length; }); this.adj = Uint16Array.from(adj);
    this.p = new Float32Array(N * 3); this.s = new Float32Array(N * 3); this.t = new Float32Array(N * 3); this.n = new Float32Array(N * 3);
    this.d = new Float32Array(N * 3); // rest detail in the local frame of the smoothed surface
    this.smooth(b.pos); this.normals(this.s, this.n);
    const f = this.f = new Float32Array(9);
    for (const i of this.list) { this.frame(i, nb); for (let k = 0; k < 3; k++) this.d[i * 3 + k] = f[k * 3] * (b.pos[i * 3] - this.s[i * 3]) + f[k * 3 + 1] * (b.pos[i * 3 + 1] - this.s[i * 3 + 1]) + f[k * 3 + 2] * (b.pos[i * 3 + 2] - this.s[i * 3 + 2]); }
  }
  smooth(src) {
    const { list, off, adj } = this; let a = this.s, b = this.t; a.set(src); b.set(src);
    for (let it = 0; it < ITER; it++) {
      for (let k = 0; k < list.length; k++) {
        let x = 0, y = 0, z = 0; const e = off[k + 1], s = off[k], w = .6 / (e - s), i = list[k] * 3;
        for (let j = s; j < e; j++) { const o = adj[j] * 3; x += a[o]; y += a[o + 1]; z += a[o + 2]; }
        b[i] = a[i] * .4 + x * w; b[i + 1] = a[i + 1] * .4 + y * w; b[i + 2] = a[i + 2] * .4 + z * w;
      }
      const t = a; a = b; b = t;
    }
    this.s = a; this.t = b;
  }
  normals(p, n) {
    const F = this.F; n.fill(0);
    for (let i = 0; i < F.length; i += 3) {
      const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      n[a] += x; n[a + 1] += y; n[a + 2] += z; n[b] += x; n[b + 1] += y; n[b + 2] += z; n[c] += x; n[c + 1] += y; n[c + 2] += z;
    }
    for (let i = 0; i < n.length; i += 3) { const l = 1 / (Math.hypot(n[i], n[i + 1], n[i + 2]) || 1); n[i] *= l; n[i + 1] *= l; n[i + 2] *= l; }
  }
  frame(i) { // normal, tangent towards the first neighbours, binormal of the smoothed surface
    const { s, n, f } = this, o = i * 3, k = this.slot ? this.slot[i] : (this.slot = this.makeSlot())[i]; let tx = 0, ty = 0, tz = 0; const st = this.off[k], e = this.off[k + 1], h = st + ((e - st) >> 1);
    for (let j = st; j < e; j++) { const q = this.adj[j] * 3, w = j < h ? 1 : -1; tx += w * s[q]; ty += w * s[q + 1]; tz += w * s[q + 2]; }
    if ((e - st) & 1) { const w = h - st - (e - h); tx -= w * s[o]; ty -= w * s[o + 1]; tz -= w * s[o + 2]; }
    const nx = n[o], ny = n[o + 1], nz = n[o + 2], d = tx * nx + ty * ny + tz * nz; tx -= d * nx; ty -= d * ny; tz -= d * nz; const l = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= l; ty *= l; tz *= l;
    f[0] = nx; f[1] = ny; f[2] = nz; f[3] = tx; f[4] = ty; f[5] = tz; f[6] = ny * tz - nz * ty; f[7] = nz * tx - nx * tz; f[8] = nx * ty - ny * tx;
  }
  makeSlot() { const s = new Uint16Array(this.b.n); this.list.forEach((i, k) => s[i] = k); return s; }
  // M: bone matrices, floor: height field for soft contact (number)
  // wall: [axis, side the body is on, position]
  run(M, floor, wall) {
    const { b, p, d, f } = this, { pos, ji, jw, n: N } = b;
    for (let i = 0; i < N; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; let a = 0, c = 0, e = 0;
      for (let k = 0; k < 4; k++) { const w = jw[i * 4 + k] / 255; if (!w) continue; const o = ji[i * 4 + k] * 12; a += w * (M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]); c += w * (M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]); e += w * (M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11]); }
      p[i * 3] = a; p[i * 3 + 1] = c; p[i * 3 + 2] = e;
    }
    this.smooth(p); this.normals(this.s, this.n); const s = this.s;
    for (const i of this.list) { this.frame(i); const o = i * 3; for (let k = 0; k < 3; k++) p[o + k] = s[o + k] + f[k] * d[o] + f[3 + k] * d[o + 1] + f[6 + k] * d[o + 2]; }
    // loose shorts lie over a folded calf instead of cutting through it
    if (this.shanks) for (const [k, a] of this.shanks) { const x = a.x - k.x, y = a.y - k.y, z = a.z - k.z, L = x * x + y * y + z * z; for (const i of this.shorts) { const o = i * 3, dx = p[o] - k.x, dy = p[o + 1] - k.y, dz = p[o + 2] - k.z, t = (dx * x + dy * y + dz * z) / L; if (t < .02 || t > .8) continue; const ex = dx - t * x, ey = dy - t * y, ez = dz - t * z, l = Math.hypot(ex, ey, ez) || 1e-6, r = .068 * Math.min(1, (t - .02) / .12); if (l < r) { const g = r / l - 1; p[o] += ex * g; p[o + 1] += ey * g; p[o + 2] += ez * g; } } }
    this.low = 1e9; for (let i = 1; i < N * 3; i += 3) { if (p[i] < this.low) this.low = p[i]; if (floor !== undefined) { const fl = typeof floor === 'function' ? floor(p[i - 1], p[i + 1]) : floor; if (p[i] < fl) p[i] = fl + (p[i] - fl) * .02; } }
    if (wall) { const [a, d, w] = wall; this.deep = 0; for (let i = a; i < N * 3; i += 3) { const e = (p[i] - w) * d; if (e < 0) { this.deep = Math.max(this.deep, -e); p[i] = w - d * e * -.02; } } }
    this.normals(p, this.n); return p;
  }
}
