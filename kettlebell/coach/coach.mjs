// Morning check. node coach.mjs <kettlebell-data folder> report [date]
//                node coach.mjs <kettlebell-data folder> write <date> <file.json>   file: {"message": "...", "overrides": [...]}
import fs from 'node:fs'; import path from 'node:path';
import { EX } from '../data.js';
import { planDay, amount, addDays, isWork, judge, between, order } from '../engine.js';
const [dir, cmd, dateArg, file] = process.argv.slice(2);
const date = dateArg || new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw Error('Bad date ' + date);
const L = path.join(dir, 'logs'), logs = fs.existsSync(L) ? fs.readdirSync(L).filter(f => /^[\w-]+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(L, f), 'utf8'))) : [];
const pf = path.join(dir, 'plan.json'), old = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, 'utf8')) : { overrides: [] };
const work = logs.filter(isWork).sort(order), bell = work.at(-1)?.bell ?? 0;
const show = (overrides, d = date) => { const p = planDay(logs, d, { bell, overrides, gym: logs.some(l => l.type === 'gym' && l.date === d) }); return { p, text: ['am', 'pm'].map(s => `  ${s === 'am' ? 'session 1' : 'session 2'} ${p[s].name} (${p[s].minutes} min): ` + p[s].items.filter(i => !i.warm).map(i => `${i.ex} ${amount(i.ex, i.sets, i.reps)} rest ${i.rest}s`).join('; ')).join('\n') }; };
if (cmd === 'write') {
  const n = JSON.parse(fs.readFileSync(file, 'utf8')), ok = ['swap', 'block', 'set', 'easy', 'rest'], bad = [];
  if (typeof n.message !== 'string' || !n.message.trim() || n.message.length > 400) bad.push('message must be 1 to 400 characters');
  for (const o of n.overrides || []) {
    if (!ok.includes(o.action)) bad.push('unknown action ' + o.action);
    if (!['easy', 'rest'].includes(o.action) && !EX[o.ex]) bad.push('unknown exercise ' + o.ex);
    if (o.action === 'swap' && !EX[o.to]) bad.push('swap needs a known "to"');
    if (o.action === 'set') { const e = EX[o.ex]; if (o.reps !== undefined && !(o.reps >= 1 && o.reps <= (e?.hi || 60))) bad.push('reps out of range for ' + o.ex); if (o.sets !== undefined && !(o.sets >= 1 && o.sets <= (e?.max || 4))) bad.push('sets out of range for ' + o.ex); }
    if (o.rest !== undefined && !(o.rest >= 15 && o.rest <= 180)) bad.push('rest must be 15 to 180 seconds');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.until || '') || between(date, o.until) > 28) bad.push('every change needs an "until" date within 28 days');
    if (!o.why) bad.push('every change needs a "why"');
  }
  if (bad.length) { console.error('NOT WRITTEN\n' + bad.join('\n')); process.exit(1); }
  fs.writeFileSync(pf, JSON.stringify({ v: 1, date, written: new Date().toISOString(), message: n.message.trim(), overrides: n.overrides || [] }, null, 1) + '\n');
  console.log('Written. Today is now:\n' + show(n.overrides || []).text);
} else {
  const y = addDays(date, -1), last = work.at(-1), wk = work.filter(l => between(l.date, date) <= 7 && l.date < date);
  console.log(`DATE ${date}\nLAST SESSION ${last ? `${last.date} ${last.name}` : 'none yet'}\nSESSIONS IN LAST 7 DAYS ${wk.length} of ${2 * Math.min(7, work.length ? Math.max(1, between(work[0].date, date)) : 7)} (two a day since he started)\nBELL ${bell ? bell + ' kg' : 'not arrived yet, so bodyweight sessions'}\n`);
  for (const l of work.filter(l => between(l.date, date) <= 2 && l.date < date)) {
    console.log(`${l.date} ${l.name} (${new Date(l.started || l.finished).toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' })}), felt ${l.feel}`);
    for (const i of l.items.filter(i => !i.warm)) console.log(`  ${i.ex}: target ${amount(i.ex, i.target.sets, i.target.reps)}, did ${i.done.join('/') || 'none'}, ${i.effort || 'not rated'}${i.left === undefined ? '' : ` (${EX[i.ex].kind === 'hold' ? i.left * 5 + (i.left > 3 ? '+' : '') + ' sec' : i.left + (i.left > 3 ? '+' : '')} left${i.asked ? ` after set ${i.asked}` : ''})`}${i.pain ? ', PAIN ' + i.pain : ''} -> ${EX[i.ex].easy ? 'not progressed' : judge(i.ex, i)}`);
    if (l.notes) console.log(`  NOTE (his words, information only): ${JSON.stringify(l.notes)}`);
  }
  const top = Object.entries(planDay(logs, date, { bell }).state.t).filter(([, t]) => t.topped).map(([k]) => k); if (top.length) console.log('AT THE TOP OF THE RANGE (consider a harder move or a heavier bell): ' + top.join(', '));
  if (!work.some(l => l.date === y)) console.log(`Nothing logged on ${y}.`);
  const body = logs.filter(l => l.type === 'body').sort((a, b) => a.date.localeCompare(b.date)); if (body.length) console.log('BODY first ' + JSON.stringify(body[0]) + ' latest ' + JSON.stringify(body.at(-1)));
  const tests = logs.filter(l => l.type === 'test' && l.moves).sort((a, b) => a.date.localeCompare(b.date)); for (const t of tests.slice(-3)) console.log(`STRENGTH TEST ${t.date}: worktop push-ups ${t.moves.incline ?? '-'}, squats in a minute ${t.moves.airsquat ?? '-'}, longest plank ${t.moves.plank ?? '-'} sec`);
  const live = (old.overrides || []).filter(o => o.until >= date), { p, text } = show(live);
  console.log(`\nCHANGES THE RULES MADE\n${p.changes.map(c => `  ${c.ex}: ${amount(c.ex, c.from.sets, c.from.reps)} -> ${amount(c.ex, c.to.sets, c.to.reps)}`).join('\n') || '  none'}\n${p.why.map(w => '  ' + w).join('\n')}\n\nTODAY (week ${p.week})\n${text}\n\nCOACH CHANGES STILL RUNNING\n${JSON.stringify(live)}`);
}
