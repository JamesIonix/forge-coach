// Progress: four weeks of chalk marks, one small chart per exercise, weight and waist.
import { EX } from './data.js';
import { amount, addDays, day, isWork, lifted, order } from './engine.js';
import { S, save, logs, put, status } from './store.js';
import { $, all, on, esc, today, monday, thisWeek } from './ui.js';

const short = d => day(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

// One column per session, height is everything done that session. Tap one to read it.
function bars(points, unit) {
  const max = Math.max(...points.map(p => p.v)), W = 320, H = 72, slot = Math.min(28, W / points.length), w = Math.max(5, slot - 4);
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`From ${points[0].v} ${unit} to ${points.at(-1).v} ${unit}`)}">
    <path class="base" d="M0 ${H - .5}H${W}"/>${points.map((p, i) => { const h = Math.max(3, p.v / max * (H - 4)); return `<rect class="${i === points.length - 1 ? 'last' : ''}" x="${i * slot}" y="${H - 1 - h}" width="${w}" height="${h}"/><rect class="hit" data-say="${esc(`${short(p.d)}: ${p.v} ${unit}`)}" x="${i * slot}" y="0" width="${slot}" height="${H}"/>`; }).join('')}</svg>`;
}
function line(points, unit) {
  const W = 320, H = 96, v = points.map(p => p.v), lo = Math.min(...v), hi = Math.max(...v), pad = Math.max((hi - lo) * .15, .5), t0 = +day(points[0].d), t1 = +day(points.at(-1).d);
  const X = p => 5 + (day(p.d) - t0) / (t1 - t0 || 1) * (W - 10), Y = p => 6 + (hi + pad - p.v) / (hi - lo + 2 * pad) * (H - 12);
  return `<svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`From ${v[0]} to ${v.at(-1)} ${unit}`)}"><path class="base" d="M0 ${H - .5}H${W}"/><path class="ln" d="M${points.map(p => `${X(p).toFixed(1)} ${Y(p).toFixed(1)}`).join('L')}"/>
    ${points.map((p, i) => `<circle class="${i === points.length - 1 ? 'last' : ''}" cx="${X(p)}" cy="${Y(p)}" r="${i === points.length - 1 ? 5 : 3.5}"/><circle class="hit" data-say="${esc(`${short(p.d)}: ${p.v} ${unit}`)}" cx="${X(p)}" cy="${Y(p)}" r="16"/>`).join('')}</svg>`;
}
const across = n => Math.min(28, 320 / n) * n / 3.2;
const ends = (points, wide = 100) => `<p class="ends soft" style="--w:${Math.max(38, wide)}%"><span>${short(points[0].d)}</span><span class="say" aria-live="polite"></span><span>${points.length > 1 ? short(points.at(-1).d) : ''}</span></p>`;

export function progressHTML(state) {
  const d = today(), work = logs().filter(isWork).sort(order), mon = monday(d), kg = Math.round(work.reduce((a, l) => a + lifted(l), 0));
  const gym = x => S.logs[x + '-gym']?.type === 'gym', mark = (x, s, i) => `<path class="${S.logs[`${x}-${s}`] ? 'y' : ''}" d="M${i ? 25 : 14} 4q${i ? 1 : .6} 11 ${i ? -1.2 : -2} 22"/>`;
  const weeks = [3, 2, 1, 0].map(w => addDays(mon, -7 * w));
  const grid = `<div class="weeks" role="img" aria-label="${thisWeek()} sessions this week"><span></span>${'MTWTFSS'.split('').map(x => `<span>${x}</span>`).join('')}${weeks.map(w => `<span class="wk">${short(w)}</span>${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = addDays(w, i); return `<span class="cell${x === d ? ' now' : ''}">${gym(x) && !S.logs[x + '-am'] && !S.logs[x + '-pm'] ? 'gym' : `<svg viewBox="0 0 39 30">${mark(x, 'am', 0)}${mark(x, 'pm', 1)}</svg>`}</span>`; }).join('')}`).join('')}</div>`;

  const list = Object.keys(EX).filter(id => !EX[id].easy).map(id => ({ id, p: work.flatMap(l => l.items.filter(i => i.ex === id && !i.warm && i.done.length).map(i => ({ d: l.date, i, v: i.done.reduce((a, b) => a + b, 0) }))) })).filter(x => x.p.length).sort((a, b) => (EX[b.id].bell || 0) - (EX[a.id].bell || 0) || b.p.length - a.p.length);
  const charts = list.map(({ id, p }, n) => {
    const pts = p.slice(-24), t = state.t[id], a = amount(id, p[0].i.target.sets, p[0].i.target.reps), b = amount(id, t.sets, t.reps), unit = (EX[id].kind === 'hold' ? 'seconds' : 'reps') + (EX[id].sides > 1 ? ' each side' : '');
    return `<figure${n > 3 && list.length > 5 ? ' class="more" hidden' : ''}><figcaption><b>${EX[id].name}</b><span class="soft">${a === b ? b : `${a.replace(' each side', '')}, now ${b}`}</span></figcaption>${pts.length > 1 ? bars(pts, unit) + ends(pts, across(pts.length)) : ''}</figure>`;
  }).join('');

  const body = logs().filter(l => l.type === 'body').sort((a, b) => a.date.localeCompare(b.date));
  const chart = (k, name, unit) => { const p = body.filter(b => b[k]).map(b => ({ d: b.date, v: b[k] })); if (!p.length) return ''; const diff = Math.round((p.at(-1).v - p[0].v) * 10) / 10;
    return `<figure><figcaption><b>${name}</b><span class="soft">${p.at(-1).v} ${unit}${p.length > 1 ? diff ? `, ${diff > 0 ? 'up' : 'down'} ${Math.abs(diff)}` : ', no change' : ''}</span></figcaption>${p.length > 1 ? line(p, unit) + ends(p) : ''}</figure>`; };
  return `<header><h1>Progress</h1><p class="lead">${thisWeek()} of 14 sessions this week.${kg ? ` ${kg.toLocaleString('en-GB')} kg lifted so far.` : ''}</p></header>
    <section class="first">${grid}<p class="soft key">Left mark is morning, right is evening.</p></section>
    <section><h2>Exercises</h2>${charts || '<p>Your first session will show here.</p>'}${list.some(x => x.p.length > 1) ? '<p class="soft key">Each bar is one session, everything you did in it. Tap a bar to read it.</p>' : ''}${list.length > 5 ? `<button class="quiet" id="rest">Show all ${list.length} exercises</button>` : ''}</section>
    <section><h2>Weight and waist</h2>${body.length ? '' : '<p>Once a week is plenty. Measure your waist at the belly button.</p>'}${chart('kg', 'Weight', 'kg')}${chart('waist', 'Waist', 'cm')}
      <form id="body" novalidate><div><label for="kg">Weight, kg</label><input id="kg" inputmode="decimal" autocomplete="off"></div><div><label for="waist">Waist, cm</label><input id="waist" inputmode="decimal" autocomplete="off"></div><button class="plain">Save</button></form><p class="bad" id="err" role="alert"></p></section>
    <section><button class="line" data-setup><span><b>Setup</b><span class="soft ${status.bad ? 'bad' : ''}">${esc(S.token ? status.text || 'GitHub key and kettlebell' : 'Not connected to your coach yet')}</span></span><i class="chev"></i></button></section>`;
}
export function bindProgress(redraw) {
  all('#view figure').forEach(f => { const say = $('.say', f); on(f, '[data-say]', h => say.textContent = h.dataset.say); all('[data-say]', f).forEach(h => h.onpointerenter = () => say.textContent = h.dataset.say); });
  const more = $('#rest'); if (more) more.onclick = () => { all('.more').forEach(f => f.hidden = false); more.remove(); };
  $('#body').onsubmit = e => {
    e.preventDefault(); const read = q => parseFloat($(q).value.replace(',', '.')), kg = read('#kg'), w = read('#waist'), okK = kg > 30 && kg < 300, okW = w > 40 && w < 250;
    if (($('#kg').value && !okK) || ($('#waist').value && !okW) || (!okK && !okW)) { $('#err').textContent = 'Enter your weight in kg, your waist in cm, or both.'; return; }
    const name = `${today()}-body`; put(name, { ...(S.logs[name] || {}), v: 1, type: 'body', date: today(), ...(okK ? { kg } : {}), ...(okW ? { waist: w } : {}) }); save(); redraw();
  };
}
