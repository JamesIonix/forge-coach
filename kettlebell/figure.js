// Moving exercise figures. Limb lengths are fixed and joints are solved, so every pose keeps real proportions.
const L = { torso: 48, ua: 26, fa: 25, th: 42, sh: 40, foot: 13, neck: 20 };
const R = Math.PI / 180, C = Math.cos, S = Math.sin;
const P = (ang, len) => ({ p: ang, len });               // arm by angle, for straight-arm arcs
// h hip, a lean from upright, n head angle, f ankles, t foot angles, w wrists. First of each pair is the near side.
const stand = { h: [1, 86.8], a: 0, n: 0, f: [[-2, 5], [4, 5]], t: [0, 0], w: [P(-88, 50.8), P(-84, 50.8)] };
const quad = { h: [-20, 46], a: 81, n: 80, f: [[-60, 5], [-60, 5]], t: [180, 180], w: [[28, 3], [30, 3]] };
const back = { h: [10, 10], a: -90, n: -90, f: [[42, 5], [40, 5]], t: [0, 0], w: [[12.8, 5], [12.8, 5]] };
const line = (ax, ay, th) => ({ h: [ax + 82 * C(th * R), ay + 82 * S(th * R)], a: 90 - th, n: 90 - th, f: [[ax, ay], [ax - 1, ay]], t: [-78, -78] });
const on = (b, o) => ({ ...b, ...o });
const squatLow = { h: [-20, 42], a: 28, n: 10, f: [[-2, 5], [4, 5]], t: [0, 0] };
const A = {
  deadlift: { bell: 'down', k: [on(stand, { h: [-23, 55], a: 60, n: 48, w: [[7, 30], [8, 30]] }), on(stand, { w: [[7, 86], [8, 86]] })], ms: [1300, 1500] },
  swing: { bell: 'arm', k: [on(stand, { h: [-20, 66], a: 58, n: 45, w: [P(-134, 50), P(-134, 50)] }), on(stand, { a: -2, w: [P(-7, 50.9), P(-7, 50.9)] })], ms: [620, 720], hold: 60 },
  goblet: { bell: 'goblet', k: [on(stand, { w: [[15, 116], [16, 116]] }), on(squatLow, { w: [[19, 66], [20, 66]] })], ms: [1500, 1200] },
  row: { bell: 'down', near: 1, eb: [-1, -1], k: [{ h: [-14, 74], a: 60, n: 50, f: [[-30, 5], [18, 5]], t: [0, 0], w: [[28, 48], [20, 53]] }, { h: [-14, 74], a: 58, n: 50, f: [[-30, 5], [18, 5]], t: [0, 0], w: [[6, 74], [20, 53]] }], ms: [1000, 1400] },
  floorpress: { bell: 'press', near: 1, eb: [-1, -1], k: [on(back, { w: [[-15, 31], [12.8, 5]] }), on(back, { w: [[-37, 60], [12.8, 5]] })], ms: [1100, 1400] },
  carrymarch: { bell: 'down', near: 1, k: [on(stand, { w: [P(-90, 50.8), P(-80, 48)] }), on(stand, { f: [[-2, 5], [20, 46]], w: [P(-90, 50.8), P(-95, 48)] }), on(stand, { w: [P(-90, 50.8), P(-80, 48)] }), on(stand, { f: [[18, 46], [4, 5]], w: [P(-90, 50.8), P(-75, 48)] })], ms: [600, 600, 600, 600] },
  incline: { box: [44, 49, 60], eb: [-1, -1], k: [on(line(-70, 13, 40), { w: [[50, 51], [51, 51]] }), on(line(-70, 13, 26), { w: [[50, 51], [51, 51]] })], ms: [1500, 1000] },
  pushup: { eb: [-1, -1], k: [on(line(-77, 13, 17.5), { w: [[47, 4], [49, 4]] }), on(line(-77, 13, 3), { w: [[47, 4], [49, 4]] })], ms: [1400, 900] },
  lunge: { k: [on(stand, { f: [[-2, 5], [6, 5]], w: [[4, 92], [5, 92]] }), { h: [-14, 48], a: 4, n: 0, f: [[-58, 13], [8, 5]], t: [-62, 0], w: [[-10, 54], [-9, 54]] }], ms: [1300, 1100] },
  bridge: { k: [back, on(back, { h: [6, 31], a: -115, n: -92 })], ms: [1000, 1500], hold: 500 },
  deadbug: { eb: [1, 1], k: [on(back, { f: [[50, 50], [48, 50]], t: [80, 80], w: [P(90, 50.8), P(88, 50.8)] }), on(back, { f: [[88, 20], [48, 50]], t: [60, 80], w: [P(90, 50.8), P(170, 50.8)] }), on(back, { f: [[50, 50], [48, 50]], t: [80, 80], w: [P(90, 50.8), P(88, 50.8)] }), on(back, { f: [[50, 50], [88, 20]], t: [80, 60], w: [P(170, 50.8), P(88, 50.8)] })], ms: [1300, 1100, 1300, 1100] },
  plank: { eb: [-1, -1], k: [on(line(-84, 13, 7), { w: [[66, 4], [68, 4]] }), on(line(-84, 13, 7.8), { w: [[66, 4], [68, 4]] })], ms: [1800, 1800] },
  sideplank: { eb: [1, -1], k: [on(line(-84, 9, 8.5), { t: [-20, -20], w: [P(90, 50.8), [66, 4]] }), on(line(-84, 9, 9.2), { t: [-20, -20], w: [P(92, 50.8), [66, 4]] })], ms: [1800, 1800] },
  birddog: { k: [quad, on(quad, { f: [[-98, 47], [-60, 5]], t: [230, 180], w: [[28, 3], P(8, 50.8)] }), quad, on(quad, { f: [[-60, 5], [-98, 47]], t: [180, 230], w: [P(8, 50.8), [30, 3]] })], ms: [1200, 1000, 1200, 1000], hold: 500 },
  march: { eb: [1, 1], k: [on(stand, { f: [[-2, 5], [20, 46]], w: [[22, 104], [-14, 96]] }), on(stand, { w: [[6, 92], [4, 92]] }), on(stand, { f: [[18, 46], [4, 5]], w: [[-14, 96], [22, 104]] }), on(stand, { w: [[4, 92], [6, 92]] })], ms: [260, 260, 260, 260], hold: 40 },
  airsquat: { eb: [-1, -1], k: [on(stand, { w: [P(-60, 48), P(-58, 48)] }), on(squatLow, { w: [P(2, 48), P(4, 48)] })], ms: [1500, 1100] },
  hinge: { k: [on(stand, { w: [[7, 88], [8, 88]] }), on(stand, { h: [-24, 74], a: 66, n: 55, w: [[4, 52], [5, 52]] })], ms: [1500, 1000] },
  catcow: { k: [on(quad, { c: 13, n: 140 }), on(quad, { c: -9, n: 45 })], ms: [2000, 2000] },
  hipstretch: { k: [{ h: [-6, 45], a: 0, n: 0, f: [[-52, 5], [30, 5]], t: [180, 0], w: [[2, 52], [3, 52]] }, { h: [6, 42], a: -3, n: 0, f: [[-40, 5], [30, 5]], t: [180, 0], w: [[14, 49], [15, 49]] }], ms: [2200, 2200], hold: 700 },
  childpose: { k: [on(quad, { f: [[-60, 5], [-60, 5]] }), { h: [-52, 30], a: 103, n: 112, c: 5, f: [[-58, 6], [-58, 6]], t: [180, 180], w: [[48, 3], [50, 3]] }], ms: [2200, 2000], hold: 1200 },
  downdog: { eb: [1, 1], k: [on(line(-52, 13, 17.5), { h: [22, 40], w: [[69, 4], [71, 4]] }), { h: [-2, 82], a: 128, n: 140, f: [[-34, 9], [-35, 9]], t: [-25, -25], w: [[69, 7], [71, 7]] }], ms: [1800, 1800], hold: 900 },
  walk: { eb: [1, 1], k: [on(stand, { h: [0, 83], a: 4, f: [[22, 7], [-24, 11]], t: [15, -35], w: [[-18, 98], [24, 104]] }), on(stand, { h: [0, 86], a: 4, f: [[0, 5], [-4, 20]], t: [0, -40], w: [[2, 90], [6, 90]] }), on(stand, { h: [0, 83], a: 4, f: [[-24, 11], [22, 7]], t: [-35, 15], w: [[24, 104], [-18, 98]] }), on(stand, { h: [0, 86], a: 4, f: [[-4, 20], [0, 5]], t: [-40, 0], w: [[6, 90], [2, 90]] })], ms: [270, 270, 270, 270], hold: 0 },
};
const mix = (a, b, u) => a + (b - a) * u, mix2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
function ik([x, y], [tx, ty], l1, l2, s) {
  let dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .03;
  if (d > m) { tx = x + dx / d * m; ty = y + dy / d * m; d = m; }
  const b = Math.atan2(dy, dx) + s * Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [[x + l1 * C(b), y + l1 * S(b)], [tx, ty]];
}
export function solve(id, time) {
  const m = A[id], n = m.k.length, hold = m.hold ?? 220, total = m.ms.reduce((a, b) => a + b + hold, 0);
  let t = ((time % total) + total) % total, i = 0;
  while (t > m.ms[i] + hold) t -= m.ms[i++] + hold;
  let u = Math.max(0, (t - hold) / m.ms[i]); u = hold ? u * u * (3 - 2 * u) : u;
  const p = m.k[i], q = m.k[(i + 1) % n], h = mix2(p.h, q.h, u), a = mix(p.a, q.a, u), sh = [h[0] + L.torso * S(a * R), h[1] + L.torso * C(a * R)];
  const nk = mix(p.n, q.n, u), at = (z) => z.p !== undefined ? [sh[0] + z.len * C(z.p * R), sh[1] + z.len * S(z.p * R)] : z;
  const eb = m.eb || [-1, -1], legs = [], arms = [];
  for (const k of [0, 1]) {
    const [kn, an] = ik(h, mix2(p.f[k], q.f[k], u), L.th, L.sh, 1), fa = mix(p.t[k], q.t[k], u);
    legs.push([h, kn, an, [an[0] + L.foot * C(fa * R), an[1] + L.foot * S(fa * R)]]);
    const wp = p.w[k], wq = q.w[k], w = wp.p !== undefined && wq.p !== undefined ? at(P(mix(wp.p, wq.p, u), mix(wp.len, wq.len, u))) : mix2(at(wp), at(wq), u);
    arms.push([sh, ...ik(sh, w, L.ua, L.fa, eb[k])]);
  }
  const c = mix(p.c || 0, q.c || 0, u), mid = [(h[0] + sh[0]) / 2 - c * 2 * C(a * R), (h[1] + sh[1]) / 2 + c * 2 * S(a * R)];
  return { h, sh, mid, a, head: [sh[0] + L.neck * S(nk * R), sh[1] + L.neck * C(nk * R)], legs, arms, bell: m.bell, box: m.box };
}
const pt = ([x, y]) => `${x.toFixed(1)} ${(-y).toFixed(1)}`, path = a => 'M' + a.map(pt).join('L');
export function markup(id, time = 0) {
  const s = solve(id, time), leg = (l, c) => `<path class="${c}" stroke-width="13" d="${path(l.slice(0, 2))}"/><path class="${c}" stroke-width="10" d="${path(l.slice(1, 3))}"/><path class="${c}" stroke-width="7.5" d="${path(l.slice(2))}"/>`;
  const arm = (l, c) => `<path class="${c}" stroke-width="9" d="${path(l.slice(0, 2))}"/><path class="${c}" stroke-width="7.5" d="${path(l.slice(1))}"/>`;
  let bell = '';
  if (s.bell) {
    const w = s.arms[0][2], e = s.arms[0][1];
    let ang = 180; if (s.bell === 'arm') ang = 90 - Math.atan2(w[1] - e[1], w[0] - e[0]) / R; if (s.bell === 'press') ang = 150;
    bell = `<g transform="translate(${pt(w).replace(' ', ',')}) rotate(${ang.toFixed(1)})"><path class="handle" d="M-6 -7C-9 3 -7 4 0 4S9 3 6 -7"/><circle class="bell" cx="0" cy="-16" r="12"/><circle class="face" cx="0" cy="-16" r="5.4"/></g>`;
  }
  const [, far] = s.arms, near = s.arms[0], over = s.bell && s.bell !== 'press';
  return `<path class="ground" d="M-112 1H112"/>${s.box ? `<rect class="box" x="${s.box[0]}" y="${-s.box[1]}" width="${s.box[2]}" height="${s.box[1]}"/>` : ''}${arm(far, 'far')}${leg(s.legs[1], 'far')}${s.bell === 'press' ? bell : ''}<path class="body" stroke-width="19" d="M${pt(s.h)}Q${pt(s.mid)} ${pt(s.sh)}"/><circle class="head" cx="${s.head[0].toFixed(1)}" cy="${(-s.head[1]).toFixed(1)}" r="10.5"/>${leg(s.legs[0], 'near')}${over ? bell : ''}${arm(near, 'near')}`;
}
export const svg = (id, cls = '') => `<svg class="fig ${cls}" data-fig="${id}" viewBox="-114 -170 228 178" role="img" aria-label="Moving demonstration">${markup(id, 0)}</svg>`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let t0 = 0;
export function animate() {
  const f = t => { t0 ||= t; if (!document.hidden) document.querySelectorAll('svg.live').forEach(e => { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) e.innerHTML = markup(e.dataset.fig, still() ? (Math.floor((t - t0) / 1600)) * 1600 : t - t0); }); requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
export const ids = Object.keys(A);
export const period = id => A[id].ms.reduce((a, b) => a + b + (A[id].hold ?? 220), 0);
