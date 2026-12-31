import { EX, SESSIONS } from './data.js';
import { planDay, amount, iso, addDays, day, lifted, isWork, between } from './engine.js';
import { svg, animate } from './figure.js';
import { S, save, logs, put, sync, status } from './store.js';
const $ = q => document.querySelector(q), view = $('#view'), sheet = $('#sheet');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => iso(new Date());
const long = d => day(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const plan = (d = today()) => planDay(logs(), d, { bell: S.hasBell ? S.bell : 0, overrides: S.coach?.overrides || [], gym: S.gym === d || logs().some(l => l.type === 'gym' && l.date === d) });
const done = (d, slot) => S.logs[`${d}-${slot}`];
const row = i => `<li><button data-ex="${i.ex}">${svg(i.ex)}<span><b>${EX[i.ex].name}</b><span class="soft">${amount(i.ex, i.sets, i.reps)}</span></span></button></li>`;
let tab = 'today';
function paint(html, focus) { view.className = ''; document.body.classList.remove('training'); view.innerHTML = html; if (focus) { scrollTo(0, 0); view.focus({ preventScroll: true }); } document.querySelectorAll('nav button').forEach(b => b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); }
const on = (q, f) => view.querySelectorAll(q).forEach(e => e.onclick = () => f(e));

const says = p => {
  const c = S.coach; const out = [];
  if (c?.message && between(c.date, today()) <= 1 && between(c.date, today()) >= 0) out.push(c.message);
  else if (!logs().some(isWork)) out.push('First session. Go slowly, stop every set with two good reps left, and tell me honestly how it felt.');
  out.push(...p.why);
  if (!c?.message || c.date !== today()) for (const x of p.changes.slice(0, 3)) out.push(`${EX[x.ex].name}: ${amount(x.ex, x.from.sets, x.from.reps)} is now ${amount(x.ex, x.to.sets, x.to.reps)}.`);
  return [...new Set(out)].join('\n');
};
function showToday(f) {
  const d = today(), p = plan(), am = done(d, 'am'), pm = done(d, 'pm'), late = new Date().getHours() >= 14;
  const slot = am && pm ? null : am ? 'pm' : pm ? 'am' : late ? 'pm' : 'am', other = slot === 'am' ? 'pm' : 'am';
  if (!slot) {
    const n = plan(addDays(d, 1));
    paint(`<p class="soft date">${long(d)}</p><h1>Both done</h1><p class="when">Eat, sleep, and I will adjust tomorrow from what you logged.</p><section><h2>Tomorrow morning: ${n.am.name}</h2><ul class="rows">${n.am.items.filter(i => !i.warm).map(row).join('')}</ul></section>${foot()}`, f);
    return bind();
  }
  const s = p[slot], main = s.items.filter(i => !i.warm), when = slot === 'am' ? 'Morning' : 'Evening', live = S.live && S.live.date === d && S.live.slot === slot, msg = says(p);
  paint(`<div class="hero"><p class="soft date">${long(d)}</p><h1>${s.name}</h1><p class="when">${when}, ${s.minutes} minutes</p>${svg(main.find(i => EX[i.ex].bell)?.ex || main[0].ex, 'live')}
    <button class="go" data-start="${slot}">${live ? 'Carry on' : `Start ${when.toLowerCase()} session`}</button></div>
    ${msg ? `<p class="coach">${esc(msg)}</p>` : ''}<ul class="rows">${main.map(row).join('')}</ul>
    <div class="line"><span><b>${slot === 'am' ? 'Evening' : 'Morning'}: ${p[other].name}</b><br><span class="soft">${done(d, other) ? 'Done' : p[other].minutes + ' minutes'}</span></span>${done(d, other) ? '' : `<button class="ask" data-start="${other}">Start</button>`}</div>
    ${am || pm ? '' : `<div class="line"><span>${S.gym === d ? 'Gym day. Stretching only here.' : 'Going to the gym today?'}</span><button class="ask" id="gym">${S.gym === d ? 'Undo' : 'Yes'}</button></div>`}${foot()}`, f);
  bind();
}
const foot = () => S.token && !status.bad ? '' : `<p class="when ${status.bad ? 'bad' : 'soft'}">${esc(status.text || 'Not connected to your coach yet.')} <button class="link" data-setup>${S.token ? 'Open setup' : 'Connect'}</button></p>`;
function bind() {
  on('[data-start]', e => start(e.dataset.start)); on('[data-ex]', e => how(e.dataset.ex)); on('[data-setup]', () => setup(true));
  on('#gym', () => { const d = today(), n = `${d}-gym`; if (S.gym === d) { S.gym = ''; put(n, { v: 1, type: 'gym-undone', date: d }); } else { S.gym = d; put(n, { v: 1, type: 'gym', date: d }); } save(); showToday(); sync(); });
}
function how(id) {
  const e = EX[id];
  sheet.innerHTML = `<h2>${e.name}</h2><p class="soft">${e.works}</p>${svg(id, 'live')}<ol>${e.how.map(h => `<li>${h}</li>`).join('')}</ol><p><b>Avoid:</b> ${e.avoid}</p><p class="when"><a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + e.name + ' beginner form')}">Watch real people do it on YouTube</a></p><button class="go">Close</button>`;
  sheet.querySelector('.go').onclick = () => sheet.close(); sheet.showModal(); sheet.scrollTop = 0;
}
sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
function showMoves(f) {
  const g = [['With the kettlebell', Object.keys(EX).filter(i => EX[i].bell)], ['No equipment', Object.keys(EX).filter(i => !EX[i].bell && !EX[i].easy)], ['Easy and stretching', Object.keys(EX).filter(i => EX[i].easy)]];
  paint(`<h1>Exercises</h1><p class="when soft">Tap one to see it move.</p>${g.map(([n, l]) => `<section><h2>${n}</h2><ul class="rows">${l.map(i => `<li><button data-ex="${i}">${svg(i)}<span><b>${EX[i].name}</b><span class="soft">${EX[i].works}</span></span></button></li>`).join('')}</ul></section>`).join('')}`, f); bind();
}
function showProgress(f) {
  const d = today(), all = logs().filter(isWork), mon = addDays(d, -((day(d).getDay() + 6) % 7)), p = plan(addDays(d, 1));
  const weeks = [3, 2, 1, 0].map(w => addDays(mon, -7 * w));
  const body = logs().filter(l => l.type === 'body').sort((a, b) => a.date.localeCompare(b.date)), first = body[0], last = body.at(-1);
  const trained = Object.keys(EX).filter(id => !EX[id].easy && all.some(l => l.items.some(i => i.ex === id && !i.warm && i.done.length)));
  const best = id => { const v = all.sort((a, b) => a.date.localeCompare(b.date)).flatMap(l => l.items.filter(i => i.ex === id && !i.warm && i.done.length)); const a = amount(id, v[0].target.sets, v[0].target.reps), b = amount(id, p.state.t[id].sets, p.state.t[id].reps); return a === b ? b : `Started at ${a}. Now ${b}.`; };
  const wk = all.filter(l => l.date >= mon);
  paint(`<h1>Progress</h1><div class="big"><p><b>${wk.length} of 14</b>sessions this week</p><p><b>${Math.round(all.reduce((a, l) => a + lifted(l), 0)).toLocaleString('en-GB')}</b>kg moved in total</p></div>
  <section><h2>Last four weeks</h2><div class="weeks" role="img" aria-label="${wk.length} sessions this week"><span></span>${'MTWTFSS'.split('').map(x => `<span class="soft">${x}</span>`).join('')}${weeks.map(w => `<span class="w soft">${day(w).getDate()}/${day(w).getMonth() + 1}</span>${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = addDays(w, i), g = S.logs[x + '-gym']?.type === 'gym'; return `<div class="cell">${['am', 'pm'].map(s => `<i class="${done(x, s) ? 'y' : g ? 'g' : ''}"></i>`).join('')}</div>`; }).join('')}`).join('')}</div><p class="soft when">Top half is morning, bottom half is evening. Grey is a gym day.</p></section>
  <section><h2>Exercises</h2>${trained.length ? trained.map(id => `<div class="line"><span><b>${EX[id].name}</b><br><span class="soft">${best(id)}</span></span></div>`).join('') : '<p class="when">Your first session will show up here.</p>'}</section>
  <section><h2>Weight and waist</h2><p class="when">${last ? `${last.kg ? last.kg + ' kg' : ''}${last.kg && last.waist ? ', ' : ''}${last.waist ? last.waist + ' cm waist' : ''}${body.length > 1 ? `. Started at ${[first.kg && first.kg + ' kg', first.waist && first.waist + ' cm'].filter(Boolean).join(', ')}.` : ''}` : 'Once a week is plenty. Waist at belly button height shows fat loss better than the scales.'}</p><label for="kg">Weight in kg</label><input id="kg" inputmode="decimal"><label for="waist">Waist in cm</label><input id="waist" inputmode="decimal"><p class="bad" id="err"></p><button class="ask" id="body" style="margin-top:12px">Save</button></section>
  <section><h2>Setup</h2><p class="when">${esc(status.text)}</p><button class="link" data-setup>Open setup</button></section>`, f); bind();
  on('#body', () => { const n = q => parseFloat($(q).value.replace(',', '.')), kg = n('#kg'), w = n('#waist'); if (!(kg > 30 && kg < 300) && !(w > 40 && w < 250)) { $('#err').textContent = 'Enter a weight in kg, a waist in cm, or both.'; return; } put(`${d}-body`, { v: 1, type: 'body', date: d, ...(kg > 30 && kg < 300 ? { kg } : {}), ...(w > 40 && w < 250 ? { waist: w } : {}) }); showProgress(); sync(); });
}

// Training
let tick = null, lock = null;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const stop = () => { clearInterval(tick); tick = null; };
async function awake() { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }
function start(slot) {
  const d = today();
  if (!(S.live && S.live.date === d && S.live.slot === slot)) { const s = plan()[slot]; S.live = { v: 1, date: d, slot, session: s.key, name: s.name, started: new Date().toISOString(), bell: S.hasBell ? S.bell : 0, i: 0, items: s.items.map(i => ({ ex: i.ex, target: { sets: i.sets, reps: i.reps }, rest: i.rest, warm: !!i.warm, done: [], effort: null, pain: '' })) }; }
  save(); awake(); setView(); scrollTo(0, 0);
}
function frame(html) { document.body.classList.add('training'); view.className = 'player'; const L = S.live, n = L.items.length, i = Math.min(L.i, n - 1), it = L.items[i], frac = (L.i + (it.done.length / it.target.sets) * (L.i < n)) / n;
  view.innerHTML = `<div class="top"><button id="quit" class="link">Leave</button><span class="soft">${it.warm && L.i < n ? 'Warm-up' : `${Math.min(L.i + 1, n)} of ${n}`}</span><button id="how" class="link">How to</button></div><div class="bar"><i style="width:${Math.min(100, frac * 100)}%"></i></div>${html}`;
  on('#quit', () => { stop(); lock?.release?.().catch(() => {}); if (!L.items.some(i => i.done.length)) S.live = null; save(); go('today'); }); on('#how', () => how(it.ex)); }
function setView(side = 0, part = 0) {
  stop(); const L = S.live; if (L.i >= L.items.length) return finish();
  const it = L.items[L.i], e = EX[it.ex], n = it.done.length + 1, hold = e.kind === 'hold';
  let val = it.target.reps; const mins = v => v > 120 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : v;
  const sub = `${it.target.sets > 1 ? `Set ${n} of ${it.target.sets}` : 'One set'}${e.sides > 1 ? hold ? (side ? ', right side' : ', left side') : ', each side' : ''}`;
  frame(`${svg(it.ex, 'live')}<h1>${e.name}</h1><p class="when soft">${sub}</p><div class="count">${hold ? '<span></span>' : '<button id="less" aria-label="One less">−</button>'}<output>${mins(val)}</output>${hold ? '<span></span>' : '<button id="more" aria-label="One more">+</button>'}<span class="unit soft">${hold ? (val > 120 ? 'minutes' : 'seconds') : `reps${e.bell && L.bell ? `, ${L.bell} kg` : ''}`}</span></div><div class="foot"><button class="go">${hold ? 'Start timer' : 'Done'}</button><button class="link" id="skip">${it.warm ? 'Skip' : 'Skip this exercise'}</button></div>`);
  const out = view.querySelector('output'), b = view.querySelector('.go');
  on('#less', () => { val = Math.max(0, val - 1); out.textContent = val; }); on('#more', () => { val++; out.textContent = val; });
  on('#skip', () => { L.i++; save(); setView(); });
  const record = v => { it.done.push(v); buzz(80); save(); rest(); };
  if (!hold) { b.onclick = () => record(val); return; }
  b.onclick = () => {
    const end = Date.now() + val * 1000; b.textContent = 'Stop'; view.querySelector('#skip').hidden = true;
    const close = got => { stop(); buzz([120, 80, 120]); if (e.sides > 1 && !side) return setView(1, got); record(e.sides > 1 ? Math.min(part, got) : got); };
    b.onclick = () => close(Math.max(0, val - Math.ceil((end - Date.now()) / 1000)));
    tick = setInterval(() => { const l = Math.ceil((end - Date.now()) / 1000); if (l <= 0) close(val); else out.textContent = mins(l); }, 200);
  };
}
function rest() {
  const L = S.live, it = L.items[L.i], last = it.done.length >= it.target.sets, rate = last && !it.warm && !EX[it.ex].easy;
  const next = last ? L.items[L.i + 1] : it;
  const advance = () => { stop(); buzz(200); if (last) { if (rate && !it.effort && !it.pain) it.effort = 'right'; L.i++; } save(); setView(); };
  if (!rate && (!next || !it.rest)) return advance();
  let end = Date.now() + Math.max(it.rest || 0, rate ? 20 : 0) * 1000;
  frame(`<h1 style="margin-top:24px">Rest</h1><p class="when soft">${next ? `Next: ${EX[next.ex].name}` : 'Last one done.'}</p><div class="count"><span></span><output></output><span></span><span class="unit soft">seconds</span></div>${rate ? `<div><b>How was that?</b><div class="three">${[['easy', 'Easy'], ['right', 'About right'], ['hard', 'Hard']].map(([k, t]) => `<button data-e="${k}" aria-pressed="false">${t}</button>`).join('')}</div><button class="link" id="hurt">Something hurt</button></div>` : ''}<div class="foot"><button class="go">${next ? 'Next' : 'Finish'}</button></div>`);
  on('[data-e]', b => { it.effort = b.dataset.e; save(); view.querySelectorAll('[data-e]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  on('#hurt', () => pain(it, () => { const b = view.querySelector('#hurt'); if (b) b.textContent = it.pain ? `Noted: ${it.pain}` : 'Something hurt'; }));
  view.querySelector('.go').onclick = advance; const out = view.querySelector('output');
  const f = () => { const l = Math.ceil((end - Date.now()) / 1000); if (l > 0) out.textContent = l; else if (next && !sheet.open && (!rate || it.effort || it.pain)) advance(); else out.textContent = 0; }; f(); tick = setInterval(f, 200);
}
function pain(it, cb) {
  sheet.innerHTML = `<h2>Where did it hurt?</h2><p class="when">Tired muscles are normal. Sharp or joint pain is not, so I will take this exercise out for a few days.</p><div class="rows">${['Lower back', 'Shoulder', 'Elbow or wrist', 'Knee', 'Hip', 'Somewhere else'].map(x => `<div class="line"><button style="width:100%" data-p="${x.toLowerCase()}"><b>${x}</b></button></div>`).join('')}</div><p class="when bad">Chest pain, fainting or bad breathlessness: stop now and call 999.</p><button class="go">Nothing, go back</button>`;
  sheet.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { it.pain = b.dataset.p; save(); sheet.close(); cb(); }); sheet.querySelector('.go').onclick = () => { it.pain = ''; save(); sheet.close(); cb(); }; sheet.showModal();
}
function finish() {
  stop(); const L = S.live; let feel = 'okay';
  frame(`<h1 style="margin-top:24px">Session done</h1><p class="when">How do you feel?</p><div class="three">${[['fresh', 'Fresh'], ['okay', 'Okay'], ['tired', 'Wiped out']].map(([k, t]) => `<button data-f="${k}" aria-pressed="${k === feel}">${t}</button>`).join('')}</div><label for="note">Anything I should know? (optional)</label><textarea id="note" maxlength="600" placeholder="Slept badly, swings felt off, short on time"></textarea><div class="foot" style="margin-top:auto;padding-top:24px"><button class="go">Save session</button></div>`);
  view.querySelector('#how').hidden = true;
  on('[data-f]', b => { feel = b.dataset.f; view.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  view.querySelector('.go').onclick = () => {
    const { i, ...rec } = L; rec.items = L.items.filter(x => x.done.length || x.pain); rec.feel = feel; rec.notes = view.querySelector('#note').value.trim(); rec.finished = new Date().toISOString();
    if (rec.items.length) put(`${L.date}-${L.slot}`, rec); S.live = null; save(); lock?.release?.().catch(() => {}); go('today'); sync().then(() => tab === 'today' && !S.live && showToday());
  };
}

// Setup
function setup(back) {
  tab = 'progress';
  paint(`<div class="setup"><h1>${S.ready ? 'Setup' : 'Kettlebell'}</h1><p class="when">Two 20-minute sessions a day. You log it, I adjust it every morning.</p>
  <section><h2>Your kettlebell</h2><div class="three" style="grid-template-columns:1fr 1fr"><button data-has="1" aria-pressed="${S.hasBell}">I have it</button><button data-has="0" aria-pressed="${!S.hasBell}">Not here yet</button></div><p class="soft" id="nobell" ${S.hasBell ? 'hidden' : ''}>You get bodyweight sessions until it arrives. Then come back here (Progress, Open setup) and switch.</p><label for="bell">Weight in kg</label><input id="bell" inputmode="decimal" value="${S.bell}"></section>
  <section><h2>Connect your coach</h2><p class="when">This lets me read your sessions and send back changes. Do it once.</p><ol><li><a class="link" target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=Kettlebell+phone&description=Kettlebell+app+on+my+phone&expires_in=365&contents=write">Open the GitHub key page</a> and sign in.</li><li>Repository access: choose <b>Only select repositories</b>, then <b>kettlebell-data</b>.</li><li>Permissions: check <b>Contents</b> says <b>Read and write</b>.</li><li>Tap <b>Generate token</b>, copy it, and paste it here.</li></ol>
  <label for="token">GitHub key</label><input id="token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${S.token ? 'Saved on this phone' : 'github_pat_…'}"><details><summary class="soft">Using a different repository?</summary><input id="repo" aria-label="Private repository" autocapitalize="off" spellcheck="false" value="${esc(S.repo)}"></details><p class="when ${status.bad ? 'bad' : ''}" id="st" role="status">${esc(S.token ? status.text : '')}</p></section>
  <button class="go">${S.ready ? 'Save' : 'Save and see today'}</button></div>`, true);
  if (!S.ready) document.body.classList.add('training');
  const keep = () => { const b = parseFloat($('#bell').value); if (b >= 4 && b <= 60) S.bell = b; };
  on('[data-has]', b => { keep(); S.hasBell = b.dataset.has === '1'; save(); view.querySelectorAll('[data-has]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#nobell').hidden = S.hasBell; });
  view.querySelector('.go').onclick = async e => {
    keep(); const t = $('#token').value.trim(), r = $('#repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
    if (/^[\w.-]+\/[\w.-]+$/.test(r) && r !== S.repo) { S.repo = r; S.shas = {}; S.sent = {}; } if (t) S.token = t; save();
    if (t) { e.target.disabled = true; $('#st').textContent = 'Checking with GitHub'; const ok = await sync(); e.target.disabled = false; $('#st').textContent = status.text; $('#st').className = 'when ' + (status.bad ? 'bad' : ''); if (!ok) { $('#st').scrollIntoView({ block: 'center' }); S.ready = true; save(); return; } }
    S.ready = true; save(); go('today');
  };
}
const go = t => { tab = t; ({ today: showToday, moves: showMoves, progress: showProgress })[t](true); };
document.querySelectorAll('nav button').forEach(b => b.onclick = () => go(b.dataset.go));
animate();
S.ready ? go('today') : setup();
sync().then(() => S.ready && !S.live && !sheet.open && !document.body.classList.contains('training') && tab === 'today' && showToday());
let seen = today();
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (S.live && document.body.classList.contains('training')) awake(); else sync().then(() => { if (tab === 'today' && S.ready && !document.body.classList.contains('training') && !sheet.open) showToday(seen !== today()); seen = today(); }); });
addEventListener('online', () => sync());
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
