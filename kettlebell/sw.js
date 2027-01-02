// Newest version when online, saved copy when not, or when the network is too slow to wait for.
// Bump C whenever any file changes.
const C = 'kettlebell-13';
const APP = ['./', 'app.js', 'train.js', 'ui.js', 'progress.js', 'splash.js', 'trial.js', 'stats.js', 'data.js', 'engine.js', 'store.js', 'figure.js', 'style.css', 'archivo.woff2', 'manifest.json', 'icon-192.png'];
// The 3D person and the pictures. The app still installs if one of these is missing.
const MOVES = ['deadlift', 'swing', 'goblet', 'row', 'floorpress', 'carrymarch', 'incline', 'pushup', 'lunge', 'bridge', 'deadbug', 'plank', 'sideplank', 'birddog', 'march', 'airsquat', 'hinge', 'catcow', 'hipstretch', 'childpose', 'downdog', 'walk', 'hamstring', 'figurefour', 'calf', 'chest', 'squathold', 'threadneedle', 'cobra', 'butterfly'];
const EXTRA = ['figure3d.js', 'body.bin', ...MOVES.map(m => `thumbs/${m}.webp`)];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(async c => { const get = u => new Request(u, { cache: 'reload' }); await c.addAll(APP.map(get)); await Promise.allSettled(EXTRA.map(u => c.add(get(u)))); }));
});
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kettlebell-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
const saved = r => caches.open(C).then(c => c.match(r, { ignoreSearch: true }));
async function answer(e) {
  // Pictures and the font never change within a version.
  const fixed = /\.(webp|png|woff2)$/.test(new URL(e.request.url).pathname), have = await saved(e.request);
  if (fixed && have) return have;
  const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; });
  if (!have) return net;
  net.catch(() => {});
  return Promise.race([net.then(r => r.ok ? r : have), new Promise(f => setTimeout(f, 2500, have))]).catch(() => have);
}
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(answer(e)); });
