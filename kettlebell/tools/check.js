// Automatic checks on the deformed mesh. Bundled by build.sh, run with: node check.mjs [ids]
import { readFileSync } from 'node:fs';
import { Solver } from './src/stage.js';
import { v, ap, D2R } from './src/rig.js';
import { BELL, bellR } from './src/bell.js';
import { tempo, ids } from '../figure.js';
import { EX } from '../data.js';
const b = readFileSync(process.env.BIN || '/home/claude/forge-coach/kettlebell/body.bin' || new URL('../body.bin', import.meta.url)), S = new Solver(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), R = S.rig, B = S.body;
const pick = process.argv[2] ? process.argv[2].split(',') : Object.keys(S.moves), detail = process.argv.includes('-v');
const seg = [['pelvis', 'spine2', .16], ['spine2', 'chest', .13], ['chest', 'neck', .21], ['head', 'head', .08], ...['L', 'R'].flatMap(s => [['uarmB.' + s, 'farmA.' + s, .028], ['farmA.' + s, 'hand.' + s, .016], ['hand.' + s, 'f31.' + s, .006], ['thighB.' + s, 'shin.' + s, .10], ['shin.' + s, 'foot.' + s, .0465], ['foot.' + s, 'toe.' + s, .0145]])];
const isHand = B.meta.names.map(n => /^(hand|f\d)/.test(n)), handV = new Uint8Array(B.n); for (let i = 0; i < B.n; i++) { let w = 0; for (let k = 0; k < 4; k++) if (isHand[B.ji[i * 4 + k]]) w += B.jw[i * 4 + k]; handV[i] = w > 90 ? 1 : 0; }
const handle = [[-.070, -.092], [-.0825, -.038], [-.077, -.014], [-.058, -.001], [.058, -.001], [.077, -.014], [.0825, -.038], [.070, -.092]];
const bellDepth = (x, y, z) => { const yy = y + BELL.grip; let d = -1; if (yy > 0 && yy < BELL.cy + .09) d = bellR(yy) - Math.hypot(x, z); let e = 1; for (let i = 0; i < 7; i++) { const [ax, ay] = handle[i], [bx, by] = handle[i + 1], ux = bx - ax, uy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy))); e = Math.min(e, Math.hypot(x - ax - ux * t, y - ay - uy * t, z)); } return [d, .018 - e]; };
const out = [];
for (const id of pick) {
  const mv = S.moves[id], fps = 30, n = Math.round(mv.dur * fps), q = { id, ik: 0, slide: 0, drift: 0, low: 1, grip: 0, bell: 0, bellH: 0, bellLow: 1, wrist: 0, twist: 0, elbow: 180, knee: 180, nan: 0, seam: 0, acc: 0 }; let prev = null, prevRaw, first = null; const always = new Uint8Array(B.n).fill(1), lo = new Float32Array(B.n * 2).fill(9), hi = new Float32Array(B.n * 2).fill(-9), com = [9, -9]; let where = {}, pp = null, p0 = null, p1 = null;
  let P; const raw = t => { P = S.solve(mv, t); S.skin.run(R.matrices()); return S.skin.p; };
  for (let f = 0; f <= n; f++) {
    const t = f / n * mv.dur, p = raw(t); for (let i = 0; i < p.length; i += 97) if (!Number.isFinite(p[i])) q.nan++;
    if (f === 0) first = p.slice(); if (f === n) { let m = 0; for (let i = 0; i < p.length; i++) m = Math.max(m, Math.abs(p[i] - first[i])); q.seam = m * 1000; }
    for (const s of ['L', 'R']) { const o = R.S[s]; const e = Math.max(o.legErr, o.armErr) * 1000; if (e > q.ik) { q.ik = e; where.ik = (o.legErr > o.armErr ? 'leg' : 'arm') + s + '@' + t.toFixed(2); } if (o.wristBend > q.wrist) { q.wrist = o.wristBend; where.wrist = s + '@' + t.toFixed(2); } q.elbow = Math.min(q.elbow, o.elbow); { const a = R.at('shin.' + s), k = a.clone().sub(R.at('thighB.' + s)).angleTo(R.at('foot.' + s).sub(a)) / D2R; q.knee = Math.min(q.knee, k); } if (Math.abs(o.twist) > Math.abs(q.twist)) q.twist = o.twist; }
    const low = (() => { let m = 9, k = 0; for (let i = 0; i < B.n; i++) if (p[i * 3 + 1] < m && !(mv.bench && p[i * 3 + 2] > mv.bench.z)) { m = p[i * 3 + 1]; k = i; } return [m, k]; })(); if (low[0] < q.low) { q.low = low[0]; where.lowb = B.meta.names[B.ji[low[1] * 4]]; where.low = 'part' + B.part[low[1]] + '@' + t.toFixed(2); }
    const shift = mv.tread ? mv.tread * mv.dur / n : 0;
    for (let i = 0; i < B.n; i++) {
      const y = p[i * 3 + 1], c = y < .004 && (B.part[i] >= 7 || handV[i]), d = prev && prev[i * 3 + 1] < .004; if (!c) always[i] = 0; else { lo[i * 2] = Math.min(lo[i * 2], p[i * 3]); hi[i * 2] = Math.max(hi[i * 2], p[i * 3]); lo[i * 2 + 1] = Math.min(lo[i * 2 + 1], p[i * 3 + 2]); hi[i * 2 + 1] = Math.max(hi[i * 2 + 1], p[i * 3 + 2]); }
      if (c && d && f < n + 1) { const m = Math.hypot(p[i * 3] - prev[i * 3], p[i * 3 + 2] - prev[i * 3 + 2] + shift) * 1000; if (m > q.slide) { q.slide = m; where.slide = 'part' + B.part[i] + '@' + t.toFixed(2); } }
    }
    if (R.bq) {
      const inv = R.bq.clone().invert(), a = v(0, 0, 0); for (let i = 0; i < B.n; i++) { a.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]).sub(R.bp); if (a.lengthSq() > .09) continue; a.applyQuaternion(inv); const [d, e] = bellDepth(a.x, a.y, a.z); if (!handV[i]) { const m = Math.max(d, e) * 1000; if (m > q.bell) { q.bell = m; where.bell = 'part' + B.part[i] + '@' + t.toFixed(2); } } else if (Math.max(d, e) * 1000 > q.bellH) { q.bellH = Math.max(d, e) * 1000; where.bellH = (d > e ? 'ball' : 'handle') + '@' + t.toFixed(2); } }
      for (const s of ['L', 'R']) { const o = R.S[s], g = R.at('hand.' + s).add(ap(R.Q('hand.' + s), o.grip)).sub(R.bp).applyQuaternion(inv); if (id === 'goblet') { q.grip = Math.max(q.grip, Math.hypot(Math.abs(g.x) - .081, g.z) * 1000); } else if (!P.A[s].ref && !P.A[s].fk) q.grip = Math.max(q.grip, Math.hypot(g.y, g.z) * 1000); }
      const down = v(0, -1, 0).applyQuaternion(inv); let L = 9; for (let k = 0; k < 40; k++) { const y = k / 39 * .178, r = bellR(Math.max(.004, y)); const c = R.bp.y + (y - BELL.grip) * -down.y - r * Math.hypot(down.x, down.z); L = Math.min(L, c); } q.bellLow = Math.min(q.bellLow, L * 1000);
    }
    let cz = 0, cm = 0; for (const [a, c, m] of seg) { cz += m * (R.at(a).z + R.at(c).z) / 2; cm += m; } if (R.bq && R.bp.y > .235) { cz += .25 * R.bp.z; cm += .25; } cz /= cm; com[0] = Math.min(com[0], cz); com[1] = Math.max(com[1], cz);
    if (pp && prevRaw) { let m = 0, w = 0; for (let i = 0; i < p.length; i += 11) { const a = Math.abs(p[i] - 2 * pp[i] + prevRaw[i]); if (a > m) { m = a; w = i / 3 | 0; } } const g = m * fps * fps; if (g > q.acc) { q.acc = g; where.acc = 'part' + B.part[w] + '@' + t.toFixed(2); } } prevRaw = pp; pp = p.slice(); prev = pp;
  }
  for (let i = 0; i < B.n; i++) if (always[i] && B.jw[i * 4] > 225) { const d = Math.hypot(hi[i * 2] - lo[i * 2], hi[i * 2 + 1] - lo[i * 2 + 1]) * 1000; if (d > q.drift) { q.drift = d; where.drift = 'part' + B.part[i] + ' ' + [...B.jw.slice(i * 4, i * 4 + 2)].map((w, k) => B.meta.names[B.ji[i * 4 + k]] + w).join('+'); } }
  q.contact = always.reduce((a, c) => a + c, 0); q.low *= 1000; q.com = com.map(x => (x * 100).toFixed(0)).join('..'); q.where = where; out.push(q); void p0; void p1;
}
const f = x => (typeof x === 'number' ? x.toFixed(1) : x); console.log('mm unless stated. ik=unreached target, slide=worst per frame at 30fps, drift=permanent contacts (not the flexing strip of the sole), low=lowest vertex before soft contact, bell=body inside bell, bellH=hand inside bell, wrist/twist deg, acc m/s2, com cm along z');
const cols = ['id', 'ik', 'slide', 'drift', 'contact', 'low', 'grip', 'bell', 'bellH', 'bellLow', 'wrist', 'twist', 'elbow', 'knee', 'nan', 'seam', 'acc', 'com']; console.log(cols.map(c => c.padEnd(c === 'id' ? 11 : 8)).join('')); for (const q of out) { console.log(cols.map(c => String(f(q[c])).padEnd(c === 'id' ? 11 : 8)).join('')); if (detail) console.log('   ', JSON.stringify(q.where)); }

// Tempo: the numbers the app counts with, against the animation itself. d(t) is how far the joints are from where they start.
{
  let bad = 0; const B2 = ['pelvis', 'chest', 'head', ...'LR'].flatMap(n => (n.length > 1 ? [n] : ['hand.', 'foot.', 'shin.', 'farmA.'].map(k => k + n))), pts = (m, t) => { S.solve(m, t); return B2.map(n => R.at(n)); }, far = (a, b) => Math.max(...a.map((p, i) => p.distanceTo(b[i])));
  console.log('\nTempo: rep and lead from figure.js, cycles seen in one loop, mm off the start at each rep start, speed at a rep start as % of the fastest'); const same = [...ids].sort().join() === Object.keys(S.moves).sort().join() && Object.keys(EX).every(i => ids.includes(i)); if (!same) { bad++; console.log('FAIL ids, moves and data.js differ'); }
  for (const id of ids) {
    const m = S.moves[id], { rep, lead } = tempo(id), reps = EX[id].kind === 'reps', e = [], n = m.dur / rep, N = 400, p0 = pts(m, 0), d = []; let v0 = 0, vm = 0;
    if (!reps !== !m.rep) e.push('counted in data.js but not here, or the reverse'); if (Math.abs(n - Math.round(n)) > 1e-9) e.push('loop is not a whole number of reps'); if (Math.abs(rep - (m.rep || m.dur)) > 1e-9) e.push('rep is really ' + (m.rep || m.dur)); if (Math.abs(lead - (m.intro ? m.intro.dur : 0)) > 1e-9) e.push('lead is really ' + (m.intro ? m.intro.dur : 0));
    for (let i = 0; i <= N; i++) d.push(far(p0, pts(m, i / N * m.dur))); const top = Math.max(...d); let seen = 0; for (let i = 1; i <= N; i++) if (d[i - 1] < top * .5 && d[i] >= top * .5) seen++; // one swing out and back per cycle
    let off = 0; for (let k = 1; k <= Math.round(n); k++) off = Math.max(off, far(p0, pts(m, k * rep - 1e-7)) * 1000);
    for (let i = 0; i < N; i++) { const s = far(pts(m, i / N * m.dur), pts(m, i / N * m.dur + .01)) / .01; vm = Math.max(vm, s); if (i === 0) v0 = s; }
    const want = Math.round(n) * (['lunge', 'deadbug', 'birddog'].includes(id) ? 2 : 1); if (reps && seen !== want) e.push('sees ' + seen + ' cycles, wanted ' + want); if (off > 1) e.push('does not come back to the start'); if (reps && v0 / vm > .25) e.push('rep starts in full motion');
    if (e.length) bad++; console.log((e.length ? 'FAIL ' : 'ok   ') + id.padEnd(13) + String(rep).padStart(5) + 's lead ' + String(lead).padEnd(5) + (reps ? 'reps ' : 'hold ') + String(seen).padStart(2) + off.toFixed(2).padStart(7) + (v0 / vm * 100).toFixed(0).padStart(5) + '%  ' + e.join('; '));
  }
  console.log(bad ? bad + ' tempo problems' : 'tempo matches'); if (bad) process.exitCode = 1;
}
