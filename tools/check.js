#!/usr/bin/env node
// הרצת בדיקת העקביות מחוץ לאתר, לפני שדוחפים שינוי.
// שימוש: node tools/check.js <תיקייה>
// בתיקייה: קובץ JSON לכל טבלה בגיליון (terms.json, schedule.json ...), כל אחד הוא מערך השורות כמו ש-get_values מחזיר
// (או האובייקט {range, values}). יוצא עם קוד 1 אם יש סתירה (⛔).
const fs = require('fs'), path = require('path');
require(path.join(__dirname, '..', 'js', 'checks.js'));
const dir = process.argv[2] || '.';
const month = process.argv[3];
const D = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  let v = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  if (!Array.isArray(v) && v && v.values) v = v.values;
  if (!Array.isArray(v) || !v.length) { D[f.slice(0, -5)] = []; continue; }
  const head = v[0];
  D[f.slice(0, -5)] = v.slice(1).filter(r => r.some(x => x !== '' && x != null)).map(r => {
    const o = {}; head.forEach((k, i) => { const x = r[i]; o[k] = (x === '' || x === undefined) ? null : x; }); return o;
  });
}
const r = globalThis.FFChecks.run(D, month ? { month } : {});
const err = r.issues.filter(i => i.level === 'error');
console.log(`בדיקת עקביות · ${r.month} · ${Object.keys(D).length} טבלאות · ${err.length} סתירות, ${r.issues.length - err.length} לבדיקה, ${r.accepted.length} חריגות מאושרות`);
for (const area of ['מספרים', 'קטגוריות', 'שמות']) {
  const g = r.issues.filter(i => i.area === area); if (!g.length) continue;
  console.log('\n' + area);
  g.forEach(i => console.log(`  ${i.level === 'error' ? '⛔' : '⚠️'} ${i.text}   [${i.id}]`));
}
process.exit(err.length ? 1 : 0);
