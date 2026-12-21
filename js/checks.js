// ===== בדיקת עקביות: רצה על כל הנתונים בכל טעינה, ומראה איפה יש סתירה =====
// אותו קובץ רץ גם בדפדפן (כרטיס באתר) וגם ב-node (tools/check.js) לפני שדוחפים שינוי.
(function (root) {
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[,₪\s\u200e]/g, '')); return isFinite(n) ? n : 0; };
  const str = v => String(v == null ? '' : v).trim();
  const fm = v => Math.round(v).toLocaleString('en-US');
  const near = (a, b, abs, rel) => Math.abs(a - b) <= Math.max(abs || 0, Math.abs(b) * (rel || 0));
  const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const keysOf = v => str(v).split('+').map(s => s.trim()).filter(Boolean);

  // השדות שבהם שם של פריט צריך להיות השם הקבוע (לא הערות חופשיות)
  const NAME_FIELDS = { schedule: ['item'], payments: ['item'], loans: ['name'], insurance: ['kind'], spendtx: ['merchant'], cardnow: ['merchant'], merchants: ['merchant'], alerts: ['title'], overlaps: ['topic'] };
  const CAT_FIELDS = { spendtx: 'category', spendcat: 'category', cardnow: 'category', merchants: 'category' };
  const KEYED = ['schedule', 'payments', 'loans', 'insurance'];

  function run(D, opts) {
    opts = opts || {};
    const now = opts.month || ym(new Date());
    const out = [];
    const seenId = new Set();
    const add = (id, level, area, text) => { if (seenId.has(id)) return; seenId.add(id); out.push({ id, level, area, text: text.replace(/\b(\d{4})-(\d{2})\b(?!-)/g, '$2/$1') }); };
    const T = (D.terms || []).filter(t => str(t.kind));
    const items = new Map(T.filter(t => t.kind === 'item').map(t => [str(t.key), t]));
    const cats = new Set(T.filter(t => t.kind === 'category').map(t => str(t.name)));
    const tab = n => D[n] || [];

    // ---------- 1. מספרים: אותו סכום שמופיע בשני מקומות ----------
    const spending = tab('spending'), spendtx = tab('spendtx');
    const months = spending.map(r => str(r.month));
    spending.forEach(r => {
      const m = str(r.month), t = num(r.total);
      if (r.card_9726 != null && !near(t, num(r.card_9726) + num(r.card_7446), 2))
        add('N1:' + m, 'error', 'מספרים', `הוצאות ${m}: הסה״כ ${fm(t)} ₪ לא שווה לסכום שני הכרטיסים (${fm(num(r.card_9726) + num(r.card_7446))} ₪)`);
      if (spendtx.length && ('m' + m) in spendtx[0]) {
        const s = spendtx.reduce((a, x) => a + num(x['m' + m]), 0);
        // הפירוט מעוגל לשקל בכל שורה, ולכן הפרש של עד 10 ₪ הוא עיגול
        if (!near(t, s, 10)) add('N2:' + m, 'error', 'מספרים', `הוצאות ${m}: בגרף ${fm(t)} ₪, אבל פירוט העסקאות מסתכם ב-${fm(s)} ₪`);
      }
    });
    tab('outflow').forEach(r => {
      const m = str(r.month), sp = spending.find(x => str(x.month) === m);
      if (sp && !near(num(r.card), num(sp.total), 2))
        add('N3:' + m, 'error', 'מספרים', `כל ההוצאות ${m}: כרטיסי אשראי ${fm(num(r.card))} ₪, אבל בדף ההוצאות בכרטיסים ${fm(num(sp.total))} ₪`);
    });
    // קטגוריות: הסיכום השנתי מול פירוט העסקאות, ב-12 חודשים מלאים
    const full = months.slice(-12);
    if (spendtx.length && tab('spendcat').length && full.every(m => ('m' + m) in spendtx[0])) {
      const byCat = {};
      spendtx.forEach(x => { const c = str(x.category); byCat[c] = (byCat[c] || 0) + full.reduce((a, m) => a + num(x['m' + m]), 0); });
      tab('spendcat').forEach(r => {
        const c = str(r.category), y = num(r.year_total), s = byCat[c] || 0;
        if (!near(y, s, 3)) add('N4:' + c, 'error', 'מספרים', `קטגוריה "${c}": בסיכום ${fm(y)} ₪ לשנה, בפירוט ${fm(s)} ₪`);
        if (!near(num(r.monthly_avg), y / 12, 1.5)) add('N4m:' + c, 'warn', 'מספרים', `קטגוריה "${c}": הממוצע החודשי ${fm(num(r.monthly_avg))} ₪ לא שווה לסכום השנתי חלקי 12 (${fm(y / 12)} ₪)`);
      });
      Object.keys(byCat).forEach(c => { if (byCat[c] && !tab('spendcat').some(r => str(r.category) === c)) add('N4x:' + c, 'error', 'קטגוריות', `הקטגוריה "${c}" (${fm(byCat[c])} ₪) מופיעה בפירוט אבל חסרה בסיכום הקטגוריות`); });
    }
    // פריטים קבועים: אותו מפתח צריך את אותו סכום חודשי בכל הטבלאות
    const sched = tab('schedule').filter(s => str(s.item));
    const active = m => sched.filter(s => str(s.start) <= m && str(s.end) >= m);
    const schedBy = m => { const o = {}; active(m).forEach(s => keysOf(s.key).forEach(k => { o[k] = (o[k] || 0) + num(s.monthly); })); return o; };
    const cur = schedBy(now);
    const name = k => (items.get(k) && str(items.get(k).name)) || k;
    [['loans', 'הלוואות', 'error'], ['payments', 'תשלומים קבועים', 'error'], ['insurance', 'ביטוחים', 'warn']].forEach(([t, label, lvl]) => {
      const grp = {};
      tab(t).forEach(r => { const ks = keysOf(r.key); if (!ks.length || str(r.monthly) === '' || str(r.category) === 'חיסכון') return;
        if (/בוטל|ביטול|מוחלף|הסתיים/.test(str(r.status)) && !ks.every(k => k in cur)) return; // פוליסה שהסתיימה
        const g = ks.join('+'); grp[g] = (grp[g] || 0) + num(r.monthly); });
      Object.entries(grp).forEach(([g, a]) => {
        const ks = g.split('+');
        // פריט שעוד לא התחיל (או כבר נגמר) נבדק מול השורה שלו בלוח התשלומים
        const exp = k => k in cur ? cur[k] : (() => { const r = sched.filter(x => keysOf(x.key).includes(k)).sort((a, b) => str(b.start).localeCompare(str(a.start)))[0]; return r ? num(r.monthly) : null; })();
        if (ks.some(k => exp(k) === null)) { add('N5:' + t + ':' + g, 'warn', 'מספרים', `"${name(ks[0])}" מופיע ב${label} אבל חסר בלוח התשלומים הקבועים`); return; }
        const b = ks.reduce((x, k) => x + exp(k), 0);
        if (!near(a, b, 2, 0.01)) add('N5:' + t + ':' + g, lvl, 'מספרים', `"${name(ks[0])}": ב${label} ${fm(a)} ₪ בחודש, בגרף התשלומים הקבועים ${fm(b)} ₪`);
      });
    });
    // מה שירד מהעו״ש בחודש המלא האחרון מול הסכום הקבוע
    const ofl = tab('outflow').filter(r => months.includes(str(r.month)));
    const lastOut = ofl[ofl.length - 1];
    if (lastOut) { const e = schedBy(str(lastOut.month));
      [['mortgage', 'mortgage_leumi'], ['mom_mortgage', 'mortgage_mom'], ['loan', 'loan_car'], ['kupah', 'kupah_maccabi']].forEach(([f, k]) => {
        if (!(k in e) || lastOut[f] == null) return;
        if (!near(num(lastOut[f]), e[k], 5, 0.03)) add('N11:' + k, 'warn', 'מספרים', `"${name(k)}": מהעו״ש ירדו ${fm(num(lastOut[f]))} ₪ ב-${str(lastOut.month)}, בתשלומים הקבועים ${fm(e[k])} ₪`); }); }
    // בתי עסק מובילים: הסכום צריך להיות סכום השורות של אותו בית עסק בפירוט, באותם 12 חודשים
    if (spendtx.length && full.length) tab('merchants').forEach(r => {
      const mname = str(r.merchant), rows = spendtx.filter(x => str(x.merchant) === mname);
      if (!rows.length) { add('N10:' + mname, 'warn', 'מספרים', `בית העסק "${mname}" ברשימת המובילים לא נמצא בפירוט ההוצאות`); return; }
      const sum = rows.reduce((a, x) => a + full.reduce((b, m) => b + num(x['m' + m]), 0), 0);
      if (!near(num(r.total), sum, 3)) add('N10:' + mname, 'error', 'מספרים', `"${mname}": ברשימת בתי העסק ${fm(num(r.total))} ₪, בפירוט ${fm(sum)} ₪ ב-12 החודשים`);
      const c = str(r.category); if (rows.every(x => str(x.category) !== c)) add('C3:' + mname, 'error', 'קטגוריות', `"${mname}": ברשימת בתי העסק בקטגוריה "${c}", בפירוט "${str(rows[0].category)}"`);
    });
    // סה״כ בטאב "תשלומים קבועים" מול הגרף בסקירה, לחודש הנוכחי
    if (tab('payments').length && sched.length) {
      const p = tab('payments').filter(r => str(r.category) !== 'חיסכון').reduce((a, r) => a + num(r.monthly), 0);
      const s = active(now).reduce((a, r) => a + num(r.monthly), 0);
      if (!near(p, s, 3)) add('N6:' + now, 'error', 'מספרים', `תשלומים קבועים ב-${now}: בטאב התשלומים ${fm(p)} ₪, בגרף בסקירה ${fm(s)} ₪`);
    }
    // מה שבאמת חויב בכרטיס בחודש האחרון מול הסכום הקבוע (רק לפריטים שמחויבים כל חודש אותו סכום)
    const lastM = months[months.length - 1];
    if (lastM && spendtx.length && 'key' in spendtx[0]) {
      const exp = schedBy(lastM), got = {};
      spendtx.forEach(x => keysOf(x.key).forEach(k => { got[k] = (got[k] || 0) + num(x['m' + lastM]) / keysOf(x.key).length; }));
      const grp = {}; // שורה אחת בכרטיס יכולה לכסות כמה מפתחות (למשל הראל)
      spendtx.forEach(x => { const ks = keysOf(x.key); if (ks.length) { const g = ks.join('+'); grp[g] = (grp[g] || 0) + num(x['m' + lastM]); } });
      Object.entries(grp).forEach(([g, v]) => {
        const ks = g.split('+'); if (!ks.every(k => items.get(k) && /^(true|כן|1)$/i.test(str(items.get(k).monthly_check)))) return;
        const e = ks.reduce((a, k) => a + (exp[k] || 0), 0);
        if (!near(v, e, 3, 0.03)) add('N7:' + g, 'warn', 'מספרים', `"${name(ks[0])}": בכרטיס חויבו ${fm(v)} ₪ ב-${lastM}, בתשלומים הקבועים ${fm(e)} ₪`);
      });
    }
    // החודש הנוכחי בכרטיסים: הוראת קבע או תשלומים שלא נמצאים בתשלומים הקבועים לא נספרים באף מקום
    tab('cardnow').forEach(r => {
      if (!str(r.kind)) return;
      const m = str(r.date).slice(0, 7) || now, ks = keysOf(r.key), act = schedBy(m);
      const label = `"${str(r.merchant)}" (${fm(num(r.amount))} ₪, ${str(r.kind)})`;
      if (!ks.length) add('N12:' + str(r.merchant), 'warn', 'מספרים', `${label} יורד בכרטיס ב-${m} אבל לא מופיע בתשלומים הקבועים, ולכן לא נספר בהוצאות החודש`);
      else if (!ks.every(k => k in act)) add('N12:' + ks.join('+') + ':' + m, 'warn', 'מספרים', `${label} חויב ב-${m}, אבל בתשלומים הקבועים "${name(ks[0])}" לא פעיל בחודש הזה`);
    });
    // משכורת: ההכנסה בחודש האחרון מול הנטו בתלוש
    const inc = tab('income').filter(r => !/^(true|TRUE)$/.test(str(r.forecast)));
    const net = tab('payslip').find(r => str(r.kind) === 'net');
    if (inc.length && net && !near(num(inc[inc.length - 1].salary), num(net.amount), 5))
      add('N8', 'warn', 'מספרים', `משכורת: בהכנסות ${fm(num(inc[inc.length - 1].salary))} ₪, בתלוש נטו ${fm(num(net.amount))} ₪`);
    // יתרת העו״ש בהתראות מול המינוס
    const od = tab('odstatus')[0];
    if (od) tab('alerts').forEach(a => { const mm = str(a.detail).match(/היתרה היא\s*\u200e?-?([\d,]+)/); if (mm && !near(num(mm[1]), Math.abs(num(od.balance)), 1)) add('N9', 'error', 'מספרים', `יתרת העו״ש: בהתראה ${mm[1]} ₪, בכרטיס המינוס ${fm(Math.abs(num(od.balance)))} ₪`); });

    // ---------- 2. קטגוריות: רק מהרשימה הקבועה ----------
    const alias = new Map(); T.forEach(t => str(t.aliases).split('|').map(s => s.trim()).filter(Boolean).forEach(a => alias.set(a, t)));
    Object.entries(CAT_FIELDS).forEach(([t, f]) => {
      const seen = new Set();
      tab(t).forEach(r => { const c = str(r[f]); if (!c || cats.has(c) || seen.has(c)) return; seen.add(c);
        const a = alias.get(c);
        add('C1:' + t + ':' + c, 'error', 'קטגוריות', a && a.kind === 'category' ? `בטבלת ${t} הקטגוריה "${c}" צריכה להיות "${a.name}"` : `בטבלת ${t} יש קטגוריה שלא ברשימה: "${c}"`); });
    });
    // אותו פריט – אותה קטגוריה בכל מקום
    spendtx.forEach(x => keysOf(x.key).forEach(k => { const t = items.get(k); if (t && str(t.category) && str(x.category) !== str(t.category)) add('C2:' + k, 'error', 'קטגוריות', `"${name(k)}" בפירוט ההוצאות בקטגוריה "${str(x.category)}", ובמילון בקטגוריה "${str(t.category)}"`); }));

    // ---------- 3. שמות: אותו דבר נקרא תמיד באותו שם ----------
    KEYED.forEach(t => tab(t).forEach(r => {
      const nm = str(r[NAME_FIELDS[t][0]]); if (!nm) return;
      const ks = keysOf(r.key);
      if (!ks.length) { add('T1:' + t + ':' + nm, 'warn', 'שמות', `בטבלת ${t} לשורה "${nm}" אין מפתח – לא ניתן להשוות אותה לשאר האתר`); return; }
      ks.forEach(k => { const it = items.get(k);
        if (!it) add('T2:' + k, 'error', 'שמות', `המפתח "${k}" (בשורה "${nm}") לא קיים במילון`);
        else if (t !== 'insurance' && ks.length === 1 && !nm.startsWith(str(it.name))) add('T3:' + t + ':' + k, 'warn', 'שמות', `בטבלת ${t} "${nm}" – השם הקבוע הוא "${it.name}"`); });
    }));
    // ניסוחים אסורים או כתיב לא אחיד (למשל ביטוח רכב ודירה יחד, ג'והנה עם גרש רגיל)
    T.filter(t => str(t.aliases) && t.kind !== 'category').forEach(t => {
      const al = str(t.aliases).split('|').map(s => s.trim()).filter(Boolean);
      Object.keys(D).forEach(tn => { if (tn === 'terms' || tn === 'checkok') return;
        const fields = str(t.scope) === 'all' ? null : NAME_FIELDS[tn]; if (str(t.scope) !== 'all' && !fields) return;
        (D[tn] || []).forEach(r => Object.entries(r).forEach(([f, v]) => { if (fields && !fields.includes(f)) return;
          const s = str(v); const hit = al.find(a => s.includes(a));
          if (hit) add('T4:' + tn + ':' + hit + ':' + s.slice(0, 30), 'warn', 'שמות', `בטבלת ${tn}: "${s.length > 60 ? s.slice(0, 60) + '…' : s}" – ${t.kind === 'rule' ? t.name : 'לכתוב "' + t.name + '" ולא "' + hit + '"'}`); })); });
    });

    // ---------- חריגות מאושרות ----------
    const ok = new Map((D.checkok || []).map(r => [str(r.id), str(r.reason)]));
    const res = out.map(o => Object.assign(o, { accepted: ok.has(o.id) ? ok.get(o.id) : '' }));
    return { month: now, ran: Object.keys(D).length, issues: res.filter(o => !o.accepted), accepted: res.filter(o => o.accepted) };
  }
  root.FFChecks = { run };
})(typeof window !== 'undefined' ? window : globalThis);

// ===== בדפדפן: כרטיס "בדיקת עקביות" בסקירה =====
if (typeof window !== 'undefined' && window.dash) (function () {
  const SETS = ['terms', 'checkok', 'schedule', 'payments', 'loans', 'insurance', 'spending', 'spendtx', 'spendcat', 'cardnow', 'merchants', 'outflow', 'income', 'payslip', 'odstatus', 'alerts', 'overlaps'];
  dash.calc('checks', { inputs: SETS, title: 'בדיקת עקביות', description: 'השוואה בין כל הטבלאות: סכומים שמופיעים בשני מקומות, קטגוריות מהרשימה הקבועה ושמות אחידים לפי המילון',
    fn: (...a) => { const D = {}; SETS.forEach((n, i) => { D[n] = a[i]; }); const r = FFChecks.run(D);
      return r.issues.map(i => ({ id: i.id, level: i.level, area: i.area, text: i.text })).concat([{ id: '_meta', level: 'meta', area: '', text: String(r.accepted.length) }]); } });
  dash.draw('chk_line', el => {
    const s = dash.data('checks'); el.replaceChildren(); if (s.status !== 'ok') return;
    const rows = s.data.filter(r => r.level !== 'meta'), err = rows.filter(r => r.level === 'error').length;
    const p = document.createElement('span'); p.className = 'pill ' + (err ? 'warn' : rows.length ? '' : 'ok');
    p.textContent = err ? err + ' סתירות' : rows.length ? rows.length + ' לבדיקה' : 'הכול תואם'; el.append(p);
  });
  dash.draw('checks', el => {
    const s = dash.data('checks'); el.replaceChildren();
    if (s.status === 'loading') { el.textContent = 'בודק…'; return; }
    if (s.status !== 'ok') { el.textContent = 'הבדיקה לא רצה: חסרה טבלה (' + (s.error || '') + ')'; return; }
    const rows = s.data.filter(r => r.level !== 'meta'), acc = +(s.data.find(r => r.level === 'meta') || {}).text || 0;
    if (!rows.length) { const ok = document.createElement('div'); ok.className = 'kl'; ok.textContent = 'כל הסכומים, הקטגוריות והשמות תואמים בין הטבלאות.'; el.append(ok); }
    if (acc) { const q = document.createElement('div'); q.className = 'kl'; q.textContent = acc + ' חריגות מאושרות (בטבלה checkok) לא מוצגות.'; el.append(q); }
    ['מספרים', 'קטגוריות', 'שמות'].forEach(area => {
      const g = rows.filter(r => r.area === area); if (!g.length) return;
      const h = document.createElement('div'); h.className = 'kl'; h.style.marginTop = '10px'; h.textContent = area; el.append(h);
      const ul = document.createElement('ul'); ul.className = 'mlist';
      g.forEach(r => { const li = document.createElement('li'); const t = document.createElement('span'); t.style.whiteSpace = 'normal'; t.style.fontVariantNumeric = 'normal'; t.textContent = (r.level === 'error' ? '⛔ ' : '⚠️ ') + r.text; li.title = r.id; li.append(t); ul.append(li); });
      el.append(ul);
    });
  });
})();
