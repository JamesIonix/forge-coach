// Everything is saved on the phone first, then copied to the private GitHub repo.
const K = 'kettlebell-v1', API = 'https://api.github.com/repos/';
const blank = { ready: false, bell: 20, hasBell: false, repo: 'JamesIonix/kettlebell-data', token: '', logs: {}, sent: {}, shas: {}, coach: null, live: null, gym: '' };
let s = { ...blank }; try { s = { ...blank, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch {}
export const S = s;
export const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch {} };
export const logs = () => Object.values(S.logs);
export const put = (name, body) => { S.logs[name] = body; delete S.sent[name]; save(); };
const enc = o => { const b = new TextEncoder().encode(JSON.stringify(o, null, 1)); let t = ''; b.forEach(c => t += String.fromCharCode(c)); return btoa(t); };
const dec = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0))));
async function call(path, o = {}) {
  const r = await fetch(API + S.repo + path, { ...o, cache: 'no-store', headers: { Authorization: 'Bearer ' + S.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  if (!r.ok) throw Object.assign(new Error(r.status), { status: r.status });
  return r.json();
}
export const status = { text: '', bad: false };
let busy = null, again = false;
// Anything saved while a sync is running gets its own pass straight after.
export const sync = () => busy ? (again = true, busy) : busy = (async () => { let ok; do { again = false; ok = await run(); } while (again && ok); return ok; })().finally(() => busy = null);
async function run() {
  if (!S.token) { status.text = 'Not connected to your coach yet.'; status.bad = false; return false; }
  try {
    const info = await call(''); if (!info.private) throw Object.assign(new Error('public'), { status: 'public' });
    let tree = []; try { tree = (await call('/git/trees/' + encodeURIComponent(info.default_branch) + '?recursive=1')).tree; } catch (e) { if (![404, 409].includes(e.status)) throw e; }
    for (const f of tree) {
      const m = /^logs\/([\w-]+)\.json$/.exec(f.path);
      if (f.path === 'plan.json' && S.shas['plan.json'] !== f.sha) { S.coach = dec((await call('/git/blobs/' + f.sha)).content); S.shas['plan.json'] = f.sha; }
      else if (m && S.shas[m[1]] !== f.sha && (!S.logs[m[1]] || S.sent[m[1]])) { S.logs[m[1]] = dec((await call('/git/blobs/' + f.sha)).content); S.sent[m[1]] = 1; S.shas[m[1]] = f.sha; }
    }
    for (const n of Object.keys(S.logs)) if (!S.sent[n]) {
      const body = S.logs[n], old = tree.find(f => f.path === `logs/${n}.json`);
      const r = await call(`/contents/logs/${n}.json`, { method: 'PUT', body: JSON.stringify({ message: 'Log ' + n, content: enc(body), ...(old ? { sha: old.sha } : {}) }) });
      if (S.logs[n] === body) { S.sent[n] = 1; S.shas[n] = r.content.sha; } save();
    }
    save(); status.text = 'Connected. Everything is saved to GitHub.'; status.bad = false; return true;
  } catch (e) {
    status.bad = !!e.status; const w = Object.keys(S.logs).filter(n => !S.sent[n]).length;
    status.text = e.status === 'public' ? 'That repository is public. Make it private in GitHub, then try again.' : e.status === 401 ? 'GitHub no longer accepts this key. Make a new one and paste it in Setup.' : e.status === 404 ? 'GitHub cannot find the repository with this key. Check the name, and that the key covers it.' : e.status === 403 ? 'This key can read but not save. Give it Contents: Read and write.' : e.status ? `GitHub returned an error (${e.status}). It will retry next time you open the app.` : `Offline. ${w ? w + ' saved on this phone, will send later.' : 'Your plan still works.'}`;
    save(); return false;
  }
}
