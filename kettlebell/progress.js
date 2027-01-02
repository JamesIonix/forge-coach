// Progress: is he getting stronger, his bests, how flexible, how often, and what comes next. The sums are in stats.js.
import { EX } from './data.js';
import { addDays, isWork } from './engine.js';
import { S, save, logs, put, status } from './store.js';
import { strength, bests, isNew, history, flex, runs, milestones, work, TRIAL, trials, trialNext } from './stats.js';
import { trialPast } from './trial.js';
import { $, all, on, esc, today, monday, short, clock, thumb, unit, bestText, line, bars, ends, across, readable, shortlist, openMore, open, close, sheet, exercise, TICK } from './ui.js';

const each = id => EX[id].sides > 1 ? ' each side' : '';
const big = (n, u) => `<span class="big">${n}<small>${u}</small></span>`;

function headline(s) {
  if (!s.sessions) return ['Nothing to show yet', 'Do one session and your first numbers go up here.'];
  if (!s.enough) return [`${s.sessions === 1 ? 'One strength session' : `${s.sessions} strength sessions`} in`, 'Too early to say if you are stronger. It takes about ten days and the same exercises a few times over.'];
  const p = Math.round(s.pct), since = short(s.since), m = Math.round(s.month ?? 0);
  const recent = s.month === null ? '' : m > 1 ? `Up ${m}% in the last four weeks.` : m < -1 ? `Down ${-m}% in the last four weeks.` : 'Level for the last four weeks.';
  return [p > 1 ? `${p}% stronger since ${since}` : p < -1 ? `${-p}% down since ${since}` : `Holding steady since ${since}`, recent];
}
function board(s) {
  const [h, p] = headline(s), pts = s.points.map(x => ({ d: x.date, v: x.pct })), say = x => `${short(x.d)}: ${Math.round(x.v) > 0 ? '+' : ''}${Math.round(x.v)}%`;
  return `<header class="floor board"><h1>${h}</h1>${p ? `<p class="lead">${p}</p>` : ''}${s.enough ? `<figure>${line(pts, say, { H: 120, pad: 2, zero: true })}${ends(short(s.since), short(s.points.at(-1).date))}</figure><p class="soft">Worked out from your best sets and how many more you had left. Each exercise is only compared with itself.</p>` : ''}</header>`;
}
const bestRow = (b, now) => `<li><button data-past="${b.id}">${thumb(b.id)}<span><b>${EX[b.id].name}</b><span class="soft">${isNew(b, now) ? `<em>New best</em>${b.best.bell !== b.was.bell ? ` with ${b.best.bell} kg` : `, was ${clock(b.was.top)}`}` : [each(b.id).trim(), b.best.bell ? `${b.best.bell} kg` : ''].filter(Boolean).join(', ')}</span></span>${big(clock(b.best.top), unit(b.id))}</button></li>`;

function flexHTML(f) {
  if (!f.holds.length) return '<p>Your stretches show here once you have held a few.</p>';
  const w = f.weeks, pts = w.map(x => ({ d: x.date, v: x.min })), say = p => `Week of ${short(p.d)}: ${p.v} min`, grown = f.holds.filter(b => b.best.top > b.first.top).length;
  return `<p>${w.at(-1).min} ${w.at(-1).min === 1 ? 'minute' : 'minutes'} stretched this week.${grown ? ` ${grown} ${grown === 1 ? 'hold has' : 'holds have'} got longer.` : ''}</p>
    ${w.length > 1 ? `<figure>${bars(pts, say, { mark: (p, i) => i === pts.length - 1 })}${ends(short(pts[0].d), 'This week', across(pts.length))}</figure>` : ''}
    <ul class="rows tight">${shortlist(f.holds.map(b => `<li><button data-past="${b.id}"><span><b>${EX[b.id].name}</b><span class="soft">${b.best.top > b.first.top ? `from ${b.first.top}` : each(b.id).trim()}</span></span>${big(clock(b.best.top), 'sec')}</button></li>`), 4, 'All stretches')}`;
}
function trialHTML(l, d) {
  const t = trials(l), on = trialNext(l, d), when = on === d ? 'today' : short(on), now = {}, first = {};
  for (const x of t) for (const [id, v] of Object.entries(x.moves)) { first[id] ??= { v, d: x.date }; now[id] = { v, d: x.date }; }
  const ids = Object.keys(TRIAL).filter(i => now[i]);
  return `${ids.length ? `<ul class="rows">${ids.map(i => `<li><button data-trial="${i}">${thumb(i)}<span><b>${TRIAL[i]}</b><span class="soft">${first[i].d === now[i].d ? `starting point, ${short(first[i].d)}` : `was ${clock(first[i].v)} on ${short(first[i].d)}`}</span></span>${big(clock(now[i].v), unit(i))}</button></li>`).join('')}</ul>` : '<p>Push-ups, squats and a plank, about 10 minutes. It gives you a real number to beat.</p>'}
    <p class="soft again">${ids.length ? 'Next' : 'First'} one: ${when}. <button class="quiet" data-test>Do it now</button></p>`;
}
function turnUp(d) {
  const r = runs(logs(), d), n = work(logs()).length, mon = monday(d), gym = x => S.logs[x + '-gym']?.type === 'gym';
  const run = r.weeks > 1 ? `${r.weeks} weeks running.` : r.days > 2 ? `${r.days} days running.` : '', from = work(logs())[0]?.date, back = from ? Math.min(3, Math.max(0, Math.round((new Date(mon) - new Date(monday(from))) / 6048e5))) : 0;
  const mark = (x, s, i) => `<path class="${['am', 'pm'].filter(k => S.logs[`${x}-${k}`]?.items).length > s ? 'y' : ''}" d="M${i ? 25 : 14} 4q${i ? 1 : .6} 11 ${i ? -1.2 : -2} 22"/>`;
  const grid = Array.from({ length: back + 1 }, (_, i) => addDays(mon, -7 * (back - i))).map(w => `<span class="wk">${short(w)}</span>${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = addDays(w, i), got = S.logs[x + '-am'] || S.logs[x + '-pm']; return `<span class="cell${x === d ? ' now' : ''}${x > d ? ' to' : ''}">${gym(x) && !got ? 'gym' : `<svg viewBox="0 0 39 30">${mark(x, 0, 0)}${mark(x, 1, 1)}</svg>`}</span>`; }).join('')}`).join('');
  return `<p>${n} ${n === 1 ? 'session' : 'sessions'} so far.${run ? ` ${run}` : ''}</p><div class="weeks" role="img" aria-label="Sessions over the last ${back + 1} weeks"><span></span>${'MTWTFSS'.split('').map(x => `<span>${x}</span>`).join('')}${grid}</div><p class="soft key">One mark for each session, two a day.</p>`;
}
function milestoneHTML(m) {
  const part = m.next ? Math.round(m.next.have / m.next.want * 100) : 0;
  return `${m.next ? `<div class="next"><p><b>Next: ${m.next.name.charAt(0).toLowerCase() + m.next.name.slice(1)}</b><span class="soft">${m.next.togo}</span></p><i><u style="width:${part}%"></u></i></div>` : ''}
    <ul class="marks">${shortlist(m.done.map(x => `<li>${TICK}<b>${x.name}</b><span class="soft">${short(x.date)}</span></li>`), 4, `All ${m.done.length}`)}`;
}

export function progressHTML() {
  const d = today(), l = logs(), b = bests(l).sort((x, y) => isNew(y, d) - isNew(x, d) || y.best.bell - x.best.bell || y.n - x.n), body = l.filter(x => x.type === 'body' && x.kg).sort((x, y) => x.date.localeCompare(y.date)), kg = body.map(x => ({ d: x.date, v: x.kg }));
  return `${board(strength(l))}
    ${b.length ? `<section><h2>Your bests</h2><ul class="rows">${shortlist(b.map(x => bestRow(x, d)), 4, `All ${b.length} exercises`)}</section>` : ''}
    <section><h2>Strength test</h2>${trialHTML(l, d)}</section>
    <section><h2>Flexibility</h2>${flexHTML(flex(l, d))}</section>
    <section><h2>Turning up</h2>${turnUp(d)}</section>
    <section><h2>Milestones</h2>${milestoneHTML(milestones(l, d))}</section>
    <section><h2>Weight</h2>${kg.length > 1 ? `<figure><figcaption><b>${kg.at(-1).v} kg</b></figcaption>${line(kg, p => `${short(p.d)}: ${p.v} kg`)}${ends(short(kg[0].d), short(kg.at(-1).d))}</figure>` : kg.length ? `<p>${kg[0].v} kg on ${short(kg[0].d)}.</p>` : ''}
      <form id="body" novalidate><label for="kg">Today, in kg</label><div><input id="kg" inputmode="decimal" autocomplete="off"><button class="plain">Save</button></div></form><p class="bad" id="err" role="alert"></p></section>
    <section><button class="line" data-setup><span><b>Setup</b><span class="soft ${status.bad ? 'bad' : ''}">${esc(S.token ? status.text || 'GitHub key and kettlebell' : 'Not connected to your coach yet')}</span></span><i class="chev"></i></button></section>`;
}
export function bindProgress(redraw) {
  const v = $('#view'); readable(v); openMore(v); on(v, '[data-past]', e => past(e.dataset.past)); on(v, '[data-trial]', e => trialPast(e.dataset.trial));
  $('#body').onsubmit = e => {
    e.preventDefault(); const kg = parseFloat($('#kg').value.replace(',', '.'));
    if (!(kg > 30 && kg < 300)) { $('#err').textContent = 'Enter your weight in kg.'; return; }
    const name = `${today()}-body`; put(name, { ...(S.logs[name] || {}), v: 1, type: 'body', date: today(), kg }); save(); redraw();
  };
}
// Everything he has done of one exercise, newest first.
export function past(id) {
  const h = history(logs(), id), b = bests(logs(), x => x === id)[0], e = EX[id], u = unit(id), bells = new Set(h.map(s => s.bell)).size > 1, show = h.slice(-24), left = s => !s.rated || e.easy ? '' : e.kind === 'hold' ? `${s.left * 5}${s.left > 3 ? '+' : ''} sec left` : `${s.left}${s.left > 3 ? '+' : ''} left`;
  open(`<div class="body past"><h1 tabindex="-1">${e.name}</h1><p class="lead">Best: ${bestText(b)}, ${short(b.best.date)}</p>
    ${h.length > 1 ? `<figure>${bars(show.map(s => ({ d: s.date, v: s.top })), p => `${short(p.d)}: ${clock(p.v)} ${u}`, { H: 110, mark: (p, i) => show[i].date === b.best.date && show[i].slot === b.best.slot })}${ends(short(show[0].date), short(show.at(-1).date), across(show.length))}</figure><p class="soft">Best set each time.</p>` : ''}
    <ul class="log">${shortlist([...h].reverse().map(s => `<li><span>${short(s.date)}</span><b>${s.done.map(clock).join(', ')}</b><span class="soft">${s.pain ? `hurt, ${s.pain}` : [bells && s.bell ? `${s.bell} kg` : '', left(s)].filter(Boolean).join(', ')}</span></li>`), 10, 'Show all')}
    <button class="quiet" id="how">How to do it</button></div><div class="floor"><button class="plain">Close</button></div>`, 'page');
  readable(sheet); openMore(sheet); $('.floor .plain', sheet).onclick = close; $('#how').onclick = () => exercise(id); $('h1', sheet).focus({ preventScroll: true });
}
