// Contact sheet page (development only): ?id=..&n=8&bg=light|dark
import { Solver, Stage, makeRenderer } from './src/stage.js';
const P = new URLSearchParams(location.search), W = +(P.get('w') || 300), H = +(P.get('h') || 340);
const buf = await (await fetch(P.get('bin'))).arrayBuffer(), solver = new Solver(buf), stage = new Stage(solver), cv = document.createElement('canvas');
const r = makeRenderer(cv, { preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(W, H); document.body.style.margin = 0;
window.sheet = (id, n, dark, views, t0 = 0, t1 = 1) => {
  document.body.innerHTML = ''; const intro = id.endsWith('+intro'); id = id.replace('+intro', ''); const mv = stage.setMove(id), out = document.createElement('canvas'); stage.theme(dark); out.width = W * n; out.height = H * (views ? views.length : 2); out.style.display = 'block'; document.body.append(out); const c = out.getContext('2d'); c.fillStyle = dark ? '#1a1c1d' : '#e6e7e5'; c.fillRect(0, 0, out.width, out.height); c.font = '13px sans-serif';
  const vs = views || [[mv.cam[0], mv.cam[1]], [mv.cam[0] + (Math.abs(mv.cam[0]) > 55 ? 62 : -58), mv.cam[1] + 6]];
  for (let i = 0; i < n; i++) { const t = (t0 + (t1 - t0) * i / n) * (intro ? mv.intro.dur : mv.dur); stage.show(t, intro); vs.forEach(([y, p, z, cx, cy, cz], j) => { stage.frameUp(W / H, y, p); if (z) { const cam = stage.cam, d = cam.position.clone().sub(stage.center).normalize(); const B = z.length ? solver.rig.at(z) : null; const q = B || { x: cx, y: cy, z: cz }; cam.fov = 24; cam.position.set(q.x, q.y, q.z).addScaledVector(d, (cx && B ? cx : 1.2)); cam.lookAt(q.x, q.y, q.z); cam.near = .05; cam.updateProjectionMatrix(); } r.render(stage.scene, stage.cam); c.drawImage(cv, i * W, j * H); if (!j) { c.fillStyle = dark ? '#ccc' : '#444'; c.fillText(`${id}${intro ? ' start' : ''} ${t.toFixed(2)}s`, i * W + 6, 15); } }); }
  return [out.width, out.height];
};
window.thumbPng = id => { const mv = stage.setMove(id); stage.theme(false); stage.rim.value = .9; stage.glow.visible = false; stage.bellMat.color.set('#303336'); stage.show(mv.thumb); stage.pts = solver.extent({ ...mv, dur: 1e-9, pose: () => mv.pose(mv.thumb) }, 1); const c = [0, 1, 2].map(k => [Math.min(...stage.pts.map(p => p[k])), Math.max(...stage.pts.map(p => p[k]))]); stage.center.set(...c.map(a => (a[0] + a[1]) / 2)); stage.show(mv.thumb); stage.frameUp(1, mv.cam[0], mv.cam[1], 1.03); r.render(stage.scene, stage.cam); const u = cv.toDataURL('image/png'); stage.glow.visible = true; return u; };
window.ids = Object.keys(solver.moves); window.done = 1;
