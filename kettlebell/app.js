import { EX } from './data.js';
import { planDay, amount, addDays, day, isWork, between, newToBell } from './engine.js';
import { S, save, logs, put, sync, status } from './store.js';
import { $, all, on, esc, today, thumb, look, unlook, tally, thisWeek, level, slide, sheet, open, close, onBack, exercise, calm } from './ui.js';
import { start, training, rescue, wake, hide, leave } from './train.js';
import { progressHTML, bindProgress } from './progress.js';
import { splash } from './splash.js';
import { trial } from './trial.js';
import { trialDue } from './stats.js';

const view = $('#view'), dock = $('#dock'), act = $('#act');
const long = d => day(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const plan = (d = today()) => planDay(logs(), d, { bell: S.hasBell ? S.bell : 0, overrides: S.coach?.overrides || [], gym: S.gym === d || logs().some(l => l.type === 'gym' && l.date === d) });
const done = (d, slot) => S.logs[`${d}-${slot}`];
const dateline = d => `<div class="date"><p class="soft">${long(d)}</p><button class="quiet" id="week">Next 7 days</button></div>`;
let tab = 'today', reopening = false, turn = 0;

// button: the one action, held in the dock where the thumb is.
function paint(html, button = '', fresh, from = level()) {
  unlook(); view.innerHTML = html; act.innerHTML = button; document.body.classList.toggle('first', !S.ready);
  all('nav button').forEach(b => b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if (fresh) { scrollTo(0, 0); view.focus({ preventScroll: true }); view.animate?.(calm() ? [] : [{ opacity: 0, transform: `translateX(${18 * turn}px)` }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' }); turn = 0; }
  slide(from, dock);
  on(document, '#view [data-ex]', e => exercise(e.dataset.ex, () => tab === 'today' && stage()));
  on(document, '[data-start]', e => { unlook(); start(e.dataset.start, plan(), f => { go('today', f); sync().then(refresh); }, reopening); });
  on(document, '[data-setup]', () => setup()); on(document, '#week', week);
  on(document, '[data-test]', () => trial(() => { const t = tab; go(t); sync().then(() => { if (tab === t && !training() && !sheet.open) t === 'progress' ? showProgress() : refresh(); }); }));
}
let down = false; // the 3D man waits until the opening screen says so
const stage = () => { const s = down && $('#view .stage'); if (s) look(s, s.dataset.show); };

// On the floor he needs less wall above him.
const LOW = ['catcow', 'deadbug', 'bridge', 'birddog', 'plank', 'sideplank', 'pushup', 'hamstring', 'cobra', 'childpose', 'threadneedle', 'floorpress'];
// '3 × 8' and the small print that goes with it
const size = (ex, sets, reps) => ex === 'walk' ? ['20', 'min'] : [`${sets > 1 ? `${sets} × ` : ''}${reps}`, EX[ex].kind === 'hold' ? 'sec' : sets > 1 ? '' : 'reps'];
const row = (i, changes = []) => {
  const c = changes.find(x => x.ex === i.ex && x.to.sets === i.sets && x.to.reps === i.reps), [n, u] = size(i.ex, i.sets, i.reps);
  return `<li><button data-ex="${i.ex}">${thumb(i.ex)}<span><b>${EX[i.ex].name}</b><span class="soft">${[EX[i.ex].sides > 1 ? 'each side' : '', c ? `was ${size(i.ex, c.from.sets, c.from.reps)[0]}` : ''].filter(Boolean).join(', ')}</span></span><span class="big">${n}<small>${u}</small></span></button></li>`;
};
// Main exercises get a row each. The stretches at the end share one line.
function rows(items, changes) {
  const main = items.filter(i => !EX[i.ex].stretch), end = main.some(i => !EX[i.ex].easy) ? items.filter(i => EX[i.ex].stretch) : [];
  return `<ul class="rows">${(end.length ? main : items).map(i => row(i, changes)).join('')}</ul>${end.length ? `<p class="then">Then stretches: ${end.map(i => EX[i.ex].name.toLowerCase().replace(/ stretch$/, '')).join(', ')}.</p>` : ''}`;
}
// The next seven days, as the plan stands now.
function week() {
  const test = Array.from({ length: 7 }, (_, n) => addDays(today(), n)).find(x => trialDue(logs(), x));
  const d = today(), names = p => [...new Set(p.items.filter(i => !i.warm && !i.cool).map(i => EX[i.ex].name.replace(/^Kettlebell |^Bodyweight /, '').toLowerCase()))].filter((x, i, a) => a.length < 3 || x !== 'cat and cow').slice(0, 5).join(', ');
  const list = Array.from({ length: 7 }, (_, n) => { const x = addDays(d, n), p = plan(x), slot = (s, t) => { const ok = done(x, s), what = names(p[s]); return `<p class="${ok ? 'ok' : ''}"><span>${t}</span><b>${ok?.name || p[s].name}</b>${ok ? '<span class="soft">Done</span>' : what && s === 'am' && p[s].key !== 'walk' ? `<span class="soft">${what}</span>` : ''}</p>`; };
    return `<li><h2>${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : day(x).toLocaleDateString('en-GB', { weekday: 'long' })}</h2>${slot('am', 'Morning')}${x === test ? '<p><span>Test</span><b>Strength test</b><span class="soft">10 minutes, after your walk</span></p>' : ''}${slot('pm', 'Evening')}</li>`; }).join('');
  open(`<div class="body"><h1 tabindex="-1">Next 7 days</h1><ul class="ahead">${list}</ul></div><div class="floor"><button class="plain">Close</button></div>`, 'page'); $('.plain', sheet).onclick = close; $('h1', sheet).focus({ preventScroll: true });
}
function coachSays(p) {
  const c = S.coach, out = [], age = c?.message ? between(c.date, today()) : 9;
  if (age === 0 || age === 1) out.push(c.message);
  else if (!logs().some(isWork)) out.push('First session. Go slowly and stop each set while you still have two good reps left.');
  if (S.hasBell && newToBell(logs(), today()) && p.am.items.some(i => ['deadlift', 'goblet'].includes(i.ex)) && !done(today(), 'am')) out.push('Film one set from the side with another phone and send it to Claude, to check your back stays flat.');
  return [...out, ...p.why].map(t => `<p>${esc(t)}</p>`).join('');
}
const trouble = () => S.token && !status.bad ? '' : `<p class="trouble">${esc(status.text || 'Not connected to your coach yet.')} <button class="quiet" data-setup>${S.token ? 'Fix it' : 'Connect'}</button></p>`;

function showToday(fresh, from) {
  rescue();
  const test = trialDue(logs(), today()) ? '<button class="line" data-test><span><b>Strength test</b><span class="soft">10 minutes, after your walk</span></span><i class="chev"></i></button>' : '';
  const d = today(), p = plan(), live = S.live, am = done(d, 'am'), pm = done(d, 'pm'), late = new Date().getHours() >= 14;
  const slot = live ? live.slot : am && pm ? null : am ? 'pm' : pm ? 'am' : late ? 'pm' : 'am';
  if (!slot) {
    const n = plan(addDays(d, 1));
    return paint(`<header class="today">${dateline(d)}<h1>Both done</h1><p class="lead">Eat well and sleep. Tomorrow is adjusted from what you logged today.</p></header>
      <div class="week">${tally(thisWeek(), 14)}<p class="soft">${thisWeek()} of 14 this week</p></div>${test}
      <section><h2>Tomorrow morning, ${n.am.name.toLowerCase().replace(/ ([a-d])$/, x => x.toUpperCase())}</h2>${rows(n.am.items.filter(i => !i.warm), n.changes)}</section>${trouble()}`, '', fresh, from);
  }
  const s = p[slot], other = slot === 'am' ? 'pm' : 'am', When = { am: 'Morning', pm: 'Evening' }, main = s.items.filter(i => !i.warm), items = live ? live.items.filter(i => !i.warm).map(i => ({ ex: i.ex, sets: i.target.sets, reps: i.target.reps })) : main;
  const early = !live && slot === 'pm' && am && !late, hero = (items.find(i => EX[i.ex].bell) || items[0]).ex, says = live ? '' : coachSays(p);
  const at = live ? Math.min(live.i, live.items.length - 1) : 0;
  const title = early ? 'Morning done' : live ? live.name : s.name;
  const lead = live ? `Stopped at ${EX[live.items[at].ex].name.toLowerCase()}, ${at + 1} of ${live.items.length}` : early ? `${s.name} this evening, ${s.minutes} minutes` : `${When[slot]}, ${s.minutes} minutes${s.items.some(i => i.warm) ? ' with warm-up' : ''}`;
  const button = live ? `<button class="go" data-start="${slot}">Carry on</button>` : early ? `<button class="plain" data-start="pm">Start evening early</button>` : `<button class="go" data-start="${slot}">Start</button>`;
  paint(`<header class="today">${dateline(d)}<h1>${title}</h1><p class="lead">${lead}</p></header>
    <div class="stage${LOW.includes(hero) ? ' low' : ''}" data-show="${hero}"></div>
    ${says ? `<div class="says">${says}</div>` : ''}
    ${rows(items, live ? [] : p.changes)}${live ? '' : test}
    ${live || early ? '' : `<div class="line"><span><b>${When[other]}: ${done(d, other)?.name || p[other].name}</b><span class="soft">${done(d, other) ? 'Done' : `${p[other].minutes} minutes`}</span></span>${done(d, other) ? '' : `<button class="quiet" data-start="${other}">Do it now</button>`}</div>`}
    ${am || pm || live ? '' : `<button class="line" id="gym" role="switch" aria-checked="${S.gym === d}"><span><b>Gym day</b><span class="soft">${S.gym === d ? 'Only stretching here today' : 'Swaps today to stretching'}</span></span><i class="switch"></i></button>`}${trouble()}`, button, fresh, from);
  stage();
  const g = $('#gym'); if (g) g.onclick = () => {
    const off = S.gym === d; S.gym = off ? '' : d; put(`${d}-gym`, { v: 1, type: off ? 'gym-undone' : 'gym', date: d }); save(); showToday(); $('#gym')?.focus({ preventScroll: true }); sync();
  };
}

function showMoves(fresh, from) {
  const ids = Object.keys(EX), g = [['Strength with the kettlebell', ids.filter(i => EX[i].bell)], ['Strength without it', ids.filter(i => !EX[i].bell && !EX[i].easy)], ['Flexibility', ids.filter(i => EX[i].stretch)], ['Warm-up and walking', ids.filter(i => EX[i].easy && !EX[i].stretch)]];
  paint(`<header><h1>Exercises</h1></header>${g.map(([n, l]) => `<section><h2>${n}</h2><ul class="wall">${l.map(i => `<li><button data-ex="${i}">${thumb(i)}<b>${EX[i].name}</b></button></li>`).join('')}</ul></section>`).join('')}`, '', fresh, from);
}
function showProgress(fresh, from) {
  paint(progressHTML(), '', fresh, from); bindProgress(async () => {
    showProgress(); const say = (t, bad) => { const e = $('#err'); if (e) { e.textContent = t; e.className = bad ? 'bad' : 'soft'; } };
    say('Saved. Sending to your coach.'); const ok = await sync(); if (tab !== 'progress' || training()) return;
    showProgress(); say(ok ? 'Saved and sent to your coach.' : `Saved on this phone, not sent. ${status.text}`, !ok);
  });
}

const KEY = 'https://github.com/settings/personal-access-tokens/new?name=Kettlebell+phone&description=Kettlebell+app+on+my+phone&expires_in=365&contents=write';
function setup() {
  tab = S.ready ? 'progress' : 'today';
  const sw = (id, v, t, s) => `<button class="line" id="${id}" role="switch" aria-checked="${v}"><span><b>${t}</b><span class="soft">${s}</span></span><i class="switch"></i></button>`;
  const bellText = () => S.hasBell ? 'Sessions use the kettlebell' : 'Bodyweight sessions until then';
  const steps = `<ol class="steps"><li><a class="quiet" target="_blank" rel="noopener" href="${KEY}">Open the GitHub key page</a> and sign in.</li><li>Under Repository access choose <b>Only select repositories</b>, then <b>kettlebell-data</b>.</li><li>Under Permissions check that <b>Contents</b> says <b>Read and write</b>.</li><li>Tap <b>Generate token</b>, copy it and paste it here.</li></ol>
    <label for="token">GitHub key</label><input id="token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_"><details><summary>Using a different repository?</summary><input id="repo" aria-label="Private repository" autocapitalize="off" spellcheck="false" value="${esc(S.repo)}"></details>`;
  paint(`<header><h1>${S.ready ? 'Setup' : 'Kettlebell'}</h1>${S.ready ? '' : '<p class="lead">Twenty minutes in the morning, twenty in the evening. Log it here and tomorrow adjusts itself.</p>'}</header>
    <section class="first">${sw('bell', S.hasBell, 'My kettlebell has arrived', bellText())}
    <div class="line" id="kgline" ${S.hasBell ? '' : 'hidden'}><label for="kg">Its weight in kg</label><input id="kg" class="short" inputmode="decimal" value="${S.bell}"></div>
    ${S.ready ? sw('auto', S.auto !== false, 'Hands-free', 'Counts and moves on by itself') + sw('sound', !!S.sound, 'Sound', 'Ticks for reps, tones for go and rest') : ''}</section>
    <section><h2>Your coach</h2><p id="st" role="status" class="${status.bad ? 'bad' : ''}">${esc(S.token ? status.text || 'Checking the connection.' : 'A GitHub key lets your coach read your sessions and change the plan. You do this once.')}</p>
    ${S.token && !status.bad ? `<details><summary>Change the key</summary>${steps}</details>` : steps}</section>`,
  `<button class="go">${S.ready ? 'Save' : 'See today'}</button>`, true);
  const weight = () => { const b = parseFloat($('#kg').value.replace(',', '.')); if (b >= 4 && b <= 60) S.bell = b; save(); };
  const flip = (id, k, f) => $(id).onclick = e => { S[k] = e.currentTarget.getAttribute('aria-checked') !== 'true'; save(); e.currentTarget.setAttribute('aria-checked', S[k]); f?.(e.currentTarget); };
  flip('#bell', 'hasBell', b => { $('#kgline').hidden = !S.hasBell; $('.soft', b).textContent = bellText(); }); if (S.ready) { flip('#auto', 'auto'); flip('#sound', 'sound'); }
  $('#kg').onchange = weight;
  $('.go', act).onclick = async e => {
    weight(); const b = e.currentTarget, st = $('#st'), t = $('#token').value.trim(), r = $('#repo').value.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
    const moved = /^[\w.-]+\/[\w.-]+$/.test(r) && r !== S.repo; if (moved) { S.repo = r; S.shas = {}; S.sent = {}; } if (t) S.token = t; save();
    if (t || moved && S.token) {
      b.disabled = true; b.textContent = 'Checking'; const ok = await sync(); b.disabled = false; b.textContent = S.ready ? 'Save' : 'See today';
      if (!ok) { S.ready = true; save(); st.textContent = status.text; st.className = 'bad'; st.scrollIntoView({ block: 'center' }); return; }
    }
    S.ready = true; save(); go('today');
  };
}

const TABS = ['today', 'moves', 'progress'];
const go = (t, from) => { turn = Math.sign(TABS.indexOf(t) - TABS.indexOf(tab)); tab = t; ({ today: showToday, moves: showMoves, progress: showProgress })[t](true, from); };
all('nav button').forEach(b => b.onclick = () => go(b.dataset.go));
const idle = () => S.ready && !training() && !sheet.open && !$('#st');
let seen = today();
const refresh = () => { if (idle() && tab === 'today') showToday(seen !== today()); seen = today(); };

onBack(wasSheet => { if (!training()) return false; if (!wasSheet) leave(); return training(); });
S.ready ? go('today') : setup();
// Picked up exactly where it was if the phone closed the app in the middle of something.
if (S.live?.now && !S.live.now.left && Date.now() - new Date(S.live.at) < 18e5) { reopening = true; $('[data-start]')?.click(); reopening = false; }
const first = sync(); first.then(() => { refresh(); const st = $('#st'); if (st && S.token) { st.textContent = status.text; st.className = status.bad ? 'bad' : ''; } });
// Back after an hour or more: open fresh, with the opening screen and a check for a new version.
let away = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return hide(); } if (training()) return wake(); if (away && Date.now() - away > 36e5 && navigator.onLine && idle()) return location.reload(); sync().then(refresh); });
addEventListener('online', () => sync());
navigator.storage?.persist?.().catch(() => {});
splash(first, training(), () => { down = true; if (!training()) stage(); });
