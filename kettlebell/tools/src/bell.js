// 20kg cast iron bell. Origin: centre of the grip. y up, x along the handle, +z is the front with the moulded weight.
import { BufferGeometry, LatheGeometry, Vector2, Vector3, CatmullRomCurve3, TubeGeometry, Float32BufferAttribute } from 'three';
export const BELL = { grip: .232, r: .098, cy: .088, half: .066 };
const merge = gs => { const p = [], n = [], ix = [], c = []; let o = 0; for (const [g, col] of gs) { p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); const N = g.attributes.position.count; for (let i = 0; i < N; i++) c.push(col, col, col); const I = g.index ? [...g.index.array] : [...Array(N).keys()]; ix.push(...I.map(i => i + o)); o += N; } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('normal', new Float32BufferAttribute(n, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; };
export const bellR = y => { const { r, cy } = BELL, h = (y - cy) / (y < cy ? .100 : .090); return r * Math.pow(Math.max(0, 1 - Math.abs(h) ** 2.15), 1 / 2.15); };
export function bellGeometry() {
  const { grip, cy } = BELL, prof = [new Vector2(0, 0)], R0 = bellR(.004) * .98; prof.push(new Vector2(R0 - .006, 0), new Vector2(R0, .0015));
  for (let i = 1; i <= 30; i++) { const y = .004 + (cy + .0899 - .004) * (1 - Math.cos(i / 30 * Math.PI)) / 2; prof.push(new Vector2(Math.max(bellR(y), 1e-4), y)); }
  prof.push(new Vector2(0, cy + .0899)); const body = new LatheGeometry(prof, 44); body.translate(0, -grip, 0);
  const pts = [[-.070, -.092], [-.079, -.066], [-.0825, -.038], [-.077, -.014], [-.058, -.001], [-.025, 0], [.025, 0], [.058, -.001], [.077, -.014], [.0825, -.038], [.079, -.066], [.070, -.092]].map(a => new Vector3(a[0], a[1], 0));
  const tube = new TubeGeometry(new CatmullRomCurve3(pts, false, 'centripetal'), 56, .018, 14, false);
  { // the horns flare where they meet the body
    const p = tube.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = Math.max(0, Math.min(1, (-.045 - y) / .045)); const s = 1 + .55 * k * k; p.setZ(i, p.getZ(i) * s); const cx = Math.sign(p.getX(i)) * (.0825 - .0115 * k); p.setX(i, cx * k + (p.getX(i) - 0) * (1 - k) + (p.getX(i) - cx) * s * k); } tube.computeVertexNormals();
  }
  const gs = [[body, 1], [tube, 1]];
  // moulded 20KG: letter strokes laid on the curved front
  const W = .0062, arc = (cx, cy2, r, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r[0] * Math.cos(a), cy2 + r[1] * Math.sin(a)]; });
  const L = { 2: [[...arc(0, .75, [.42, .25], 165, -35), [-.42, 0], [.44, 0]]], 0: [arc(0, .5, [.40, .5], 90, 450, 20)], K: [[[-.38, 0], [-.38, 1]], [[.42, 1], [-.36, .42]], [[-.12, .6], [.44, 0]]], G: [[...arc(0, .5, [.44, .5], 48, 360, 18), [.05, .5]]] };
  const place = (s, x0, y0, w, h) => { for (const line of L[s]) { const q = []; for (let i = 0; i < line.length; i++) q.push([x0 + line[i][0] * w, y0 + line[i][1] * h]); stroke(q); } };
  const stroke = q => {
    const P = [], I = []; const n = q.length, closed = Math.hypot(q[0][0] - q[n - 1][0], q[0][1] - q[n - 1][1]) < 1e-6;
    q.forEach((c, i) => {
      const a = q[i ? i - 1 : closed ? n - 2 : 0], b = q[i < n - 1 ? i + 1 : closed ? 1 : n - 1]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      let ex = 0, ey = 0; if (!closed && (i === 0 || i === n - 1)) { const s = i ? .3 : -.3; ex = tx * W * s; ey = ty * W * s; }
      for (const [s, h] of [[-.62, -.001], [-.42, .0024], [.42, .0024], [.62, -.001]]) { const x = c[0] - ty * W * s + ex, y = c[1] + tx * W * s + ey, r = bellR(y + grip) , z = Math.sqrt(Math.max(1e-6, r * r - x * x)) + h; P.push(x, y, z); }
      if (i) for (let k = 0; k < 3; k++) { const o = (i - 1) * 4 + k; I.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); }
    });
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); const N = q.length; void N; g.computeVertexNormals();
    // face outwards
    if (g.attributes.normal.getZ(1) < 0) { g.setIndex(I.map((_, i) => I[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals(); } gs.push([g, 2.6]);
  };
  const top = cy - grip + .004; place('2', -.0215, top, .030, .040); place('0', .0215, top, .030, .040); place('K', -.0165, top - .036, .021, .025); place('G', .0175, top - .036, .021, .025);
  return merge(gs);
}
