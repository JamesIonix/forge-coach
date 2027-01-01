// Checks for the session behaviour: ready, exactly n reps, hold, rest and every change between them. node acts.mjs [ids] [-v]
import { readFileSync } from 'node:fs';
import { Solver } from './src/stage.js';
import { Director } from './src/act.js';
import { tempo, ids } from '../figure.js';
import { EX } from '../data.js';
import { ap } from './src/rig.js';
import { bellR } from './src/bell.js';
const b = readFileSync(process.env.BIN || '/home/claude/forge-coach/kettlebell/body.bin' || new URL('../body.bin', import.meta.url)), S = new Solver(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), R = S.rig;
const J = ['pelvis', 'chest', 'head', ...['L', 'R'].flatMap(s => ['hand.', 'farmA.', 'foot.', 'shin.', 'toe.', 'f33.'].map(k => k + s))], pts = () => J.map(n => R.at(n)), far = (a, c) => { let m = 0, k = 0; a.forEach((p, i) => { const d = p.distanceTo(c[i]); if (d > m) { m = d; k = i; } }); return [m, J[k]]; };
const pick = process.argv[2] && !process.argv[2].startsWith('-') ? process.argv[2].split(',') : ids, v = process.argv.includes('-v'), F = 120; let bad = 0;
console.log('end: ms between the last rep and the clock. sync: mm from the demonstration at the same count. jump: worst step at 120 fps against its neighbours, mm. speed: fastest joint in the changes, m/s. low/bell: lowest joint and bell, mm. slip: hand on the handle, mm. still: joint drift in a hold, mm');
for (const id of pick) {
  const gait = ['march', 'walk', 'carrymarch'].includes(id), mv = S.moves[id], reps = EX[id].kind === 'reps', t = tempo(id), n = 3, e = [], D = new Director(S); let now = 10; const log = [], fades = [];
  const len = reps ? t.lead + n * t.rep : 22, plan = [[0, () => D.show(mv, now)], [1.3, () => D.ready(mv, now)], [6, () => (reps ? D.reps(mv, n, now, now) : D.hold(mv, len, now, now))], [6 + len + .12, () => D.rest(now)], [6 + len + 34, () => D.ready(mv, now)], [6 + len + 40, () => (reps ? D.reps(mv, 1, now + .5, now) : D.hold(mv, 12, now, now))], [6 + len + 42, () => D.rest(now)], [6 + len + 50, () => 0]];
  let prev = null, pv = null, jump = [0], speed = [0], low = 9, bell = 9, slip = 0, err = 0, sync = 0, still = 0, hold0 = null, bp = null, pbj = 0; const T0 = 10, end = plan[plan.length - 1][0]; let k = 0, cut = 0;
  for (let i = 0; i <= end * F; i++) {
    now = T0 + i / F; while (k < plan.length && plan[k][0] <= i / F + 1e-9) { const r = plan[k][1](); if (r && r.fade) { prev = null; pv = null; bp = null; fades.push(k); } k++; cut = now; }
    D.sample(now); const p = pts(), x = now - T0; if (p.some(q => !Number.isFinite(q.x + q.y + q.z))) { e.push('NaN'); break; }
    for (const s of ['L', 'R']) err = Math.max(err, R.S[s].legErr, R.S[s].armErr);
    for (let j = 0; j < p.length; j++) if (!/^(f33|toe)/.test(J[j])) low = Math.min(low, p[j].y);
    if (R.bq) { const dn = ap(R.bq.clone().invert(), { clone: () => R.S.L.D.clone().set(0, -1, 0) }); let L = 9; for (let q = 0; q <= 20; q++) { const y = q ? q / 20 * .177 : .0015, r = q ? bellR(Math.max(.004, y)) : bellR(.004) * .98; L = Math.min(L, R.bp.y - (y - .232) * dn.y - r * Math.hypot(dn.x, dn.z)); } bell = Math.min(bell, L);
      for (const s of ['L', 'R']) if (R.holds[s] && id !== 'goblet') { const g = R.at('hand.' + s).add(ap(R.Q('hand.' + s), R.S[s].grip)).sub(R.bp).applyQuaternion(R.bq.clone().invert()); slip = Math.max(slip, Math.hypot(g.y, g.z)); }
      if (bp && bp.distanceTo(R.bp) > .06) { pbj = Math.max(pbj, bp.distanceTo(R.bp)); } bp = R.bp.clone(); } else if (bp && mv.down) { bp = null; }
    if (prev) { const d = far(p, prev), ve = p.map((q, j) => q.clone().sub(prev[j])); if (pv) { let a = 0, w = 0; ve.forEach((q, j) => { const g = q.distanceTo(pv[j]); if (g > a) { a = g; w = j; } }); if (a > jump[0]) jump = [a, J[w], x.toFixed(2)]; } pv = ve; const moving = D.mode === 'rest' || D.mode === 'ready' || (D.mode === 'reps' && x < 6.5); if (moving && d[0] * F > speed[0]) speed = [d[0] * F, d[1], x.toFixed(2)]; } prev = p;
    if (reps && x > 6.6 && x < 6 + len) { const c = x - 6; if (c > t.lead + .01) { S.solve(mv, c - t.lead); sync = Math.max(sync, far(p, pts())[0]); } }
    if (!reps && !['march', 'carrymarch', 'walk', 'downdog'].includes(id) && x > 6 + 5 && x < 6 + len - 4) { hold0 ??= p; still = Math.max(still, far(p, hold0)[0]); }
  }
  // exactly on time: at the last rep's end he is at the start of a rep, and a moment later he is waiting
  const D2 = new Director(S); D2.show(mv, 0); D2.ready(mv, .5); if (reps) { D2.reps(mv, 8, 5, 5); D2.sample(5 + t.lead + 8 * t.rep - 1e-6); const a = pts(); S.solve(mv, 0); const o = far(a, pts())[0]; if (o > .002) e.push('not at the start when the count ends: ' + (o * 1000).toFixed(1)); if (Math.abs(D2.end - (5 + t.lead + 8 * t.rep)) > 1e-9) e.push('ends at ' + D2.end); D2.sample(5 + t.lead + 8 * t.rep + 1e-6); const q = far(pts(), a)[0]; if (q > .002) e.push('jumps when the count ends: ' + (q * 1000).toFixed(1));
    const D3 = new Director(S); D3.show(mv, 0); D3.reps(mv, 8, 5, 5 + t.lead + 2.5 * t.rep); D3.sample(5 + t.lead + 4 * t.rep); const z = pts(); S.solve(mv, 0); if (far(z, pts())[0] > .002) e.push('joining late is out of step'); }
  else { D2.hold(mv, 20, 5, 5); D2.sample(25 - 1e-6); const a = pts(); D2.sample(25 + 1e-6); const q = far(pts(), a)[0]; if (q > .002) e.push('jumps when the hold ends: ' + (q * 1000).toFixed(1)); }
  if (jump[0] * F * F > 300) e.push('pop ' + jump.slice(1).join(' @')); if (speed[0] > (gait ? 4.5 : 3.9)) e.push('too fast ' + speed.slice(1).join(' @')); if (low < .01) e.push('joint near the floor'); if (bell < -.003) e.push('bell in the floor'); if (slip > .0065) e.push('hand off the handle'); if (sync > .002) e.push('out of step'); if (still > .05) e.push('hold moves'); if (pbj) e.push('bell jumps ' + pbj.toFixed(2)); if (err > .03) e.push('reach ' + (err * 1000).toFixed(0));
  if (e.length) bad++; console.log((e.length ? 'FAIL ' : 'ok   ') + id.padEnd(13) + `sync ${(sync * 1000).toFixed(2)}  acc ${(jump[0] * F * F).toFixed(0).padStart(4)} m/s2  speed ${speed[0].toFixed(2)}  low ${(low * 1000).toFixed(0)}  bell ${bell < 9 ? (bell * 1000).toFixed(1) : '-'}  slip ${(slip * 1000).toFixed(1)}  reach ${(err * 1000).toFixed(1)}  still ${reps ? '-' : (still * 1000).toFixed(0)}  fades ${fades.join(',')}  ` + e.join('; ') + (v ? '  ' + JSON.stringify([jump, speed]) : ''));
}
console.log(bad ? bad + ' session problems' : 'sessions fine'); if (bad) process.exitCode = 1;
