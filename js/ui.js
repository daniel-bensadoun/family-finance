// התנהגות הממשק: פס החלוקה בכותרת, תפריט "עוד", כרטיסי טבלה במובייל ופתיחת נושאים לטיפול
(function () {
  const fm = document.querySelector('.fm');

  // פס החלוקה בין דניאל לג׳והנה
  dash.draw('herobar', el => {
    const t = dash.data('totals');
    el.replaceChildren();
    if (t.status !== 'ok' || !t.data || !t.data[0]) return;
    const { daniel, johanna, total } = t.data[0];
    [['d1', daniel], ['d2', johanna]].forEach(([cls, v]) => {
      const i = document.createElement('i');
      i.className = cls;
      i.style.flexGrow = Math.max(0, v / (total || 1));
      el.append(i);
    });
  });

  // תפריט "עוד" במובייל
  const more = fm.querySelector('.bottomnav .more');
  const sheet = document.getElementById('moresheet');
  const moreTabs = [...sheet.querySelectorAll('.tab')].map(b => b.dataset.tab);
  function setSheet(open) {
    sheet.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('sheet-open', open);
  }
  more.addEventListener('click', () => setSheet(sheet.hidden));
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.tab')) setSheet(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) setSheet(false); });

  // בכל מעבר לשונית: לסמן את "עוד" אם הלשונית בתוכו, ולעלות לראש העמוד
  function syncMore() {
    const active = fm.querySelector('.tab[aria-selected="true"]');
    more.classList.toggle('active', !!active && moreTabs.includes(active.dataset.tab));
  }
  fm.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
    syncMore(); syncTitle();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }));
  syncMore();

  // הכותרת הגדולה מופיעה רק בלשונית הסקירה
  const hero = fm.querySelector('.hero');
  const title = document.getElementById('pagetitle');
  function syncTitle() {
    const ov = document.getElementById('overview');
    hero.hidden = ov.hidden;
    const active = fm.querySelector('.sidenav .tab[aria-selected="true"]');
    title.hidden = !ov.hidden;
    title.textContent = active ? active.textContent.trim() : '';
  }
  new MutationObserver(syncTitle).observe(document.getElementById('overview'), { attributes: true, attributeFilter: ['hidden'] });
  syncTitle();

  // טבלאות: כל תא מקבל את שם העמודה, כדי שבמובייל כל שורה תוצג ככרטיס
  function labelTable(tb) {
    const head = tb.closest('table').tHead;
    if (!head) return;
    const names = [...head.rows[0].cells].map(c => c.textContent.trim());
    [...tb.rows].forEach(tr => [...tr.cells].forEach((td, i) => { td.dataset.label = names[i] || ''; }));
  }
  document.querySelectorAll('.fm tbody').forEach(tb => {
    new MutationObserver(() => labelTable(tb)).observe(tb, { childList: true });
  });

  // נושאים לטיפול: לחיצה פותחת את הפירוט המלא
  const alerts = document.getElementById('alerts');
  alerts.addEventListener('click', e => {
    const al = e.target.closest('.al');
    if (al) al.classList.toggle('open');
  });
  new MutationObserver(() => alerts.querySelectorAll('.al').forEach(a => {
    a.tabIndex = 0; a.setAttribute('role', 'button');
  })).observe(alerts, { childList: true });
  alerts.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('al')) { e.preventDefault(); e.target.classList.toggle('open'); }
  });
})();

// ===== עלות המינוס בעו״ש =====
(function () {
  const nf = v => Math.round(v).toLocaleString('en-US');
  const get = n => { const s = dash.data(n); return s.status === 'ok' ? s.data : null; };
  function monthlyCost(debt, tiers) {
    return tiers.reduce((sum, t) => {
      const from = +t.from || 0, to = t.to == null || t.to === '' ? Infinity : +t.to;
      const part = Math.max(0, Math.min(debt, to) - from);
      return sum + part * (+t.rate) / 100 / 12;
    }, 0);
  }
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  dash.draw('od_asof', box => { const st = get('odstatus'); box.textContent = st && st[0] ? [st[0].asof, st[0].expiry].filter(Boolean).join('. ') : ''; });

  dash.draw('od_main', box => {
    box.replaceChildren(); const st = get('odstatus'), tiers = get('odtiers'); if (!st || !st[0] || !tiers) return;
    const debt = Math.max(0, -(+st[0].balance)), m = monthlyCost(debt, tiers);
    box.append(el('div', 'od-sub', 'כ-' + nf(m * 12) + ' ₪ בשנה, על מינוס של ' + nf(debt) + ' ₪ מתוך מסגרת של ' + nf(+st[0].limit) + ' ₪'));
  });
  dash.draw('od_v', box => {
    const st = get('odstatus'), tiers = get('odtiers'); if (!st || !st[0] || !tiers) { box.textContent = '—'; return; }
    box.replaceChildren(el('b', null, 'כ-' + nf(monthlyCost(Math.max(0, -(+st[0].balance)), tiers)) + ' ₪'), el('small', null, 'בחודש'));
  });
  dash.draw('od_line', box => {
    const st = get('odstatus'), q = get('odinterest'); if (!st || !st[0]) { box.textContent = ''; return; }
    const fc = (q || []).find(r => r.forecast === true || r.forecast === 'TRUE');
    box.textContent = 'מינוס ' + nf(Math.max(0, -(+st[0].balance))) + ' ₪' + (fc ? ' · בחיוב הרבעוני הקרוב: כ-' + nf(+fc.interest) + ' ₪' : '');
  });

  dash.draw('od_bar', box => {
    box.replaceChildren(); const st = get('odstatus'), tiers = get('odtiers'); if (!st || !st[0] || !tiers) return;
    const debt = Math.max(0, -(+st[0].balance)), limit = +st[0].limit || 50000;
    tiers.filter(t => t.to !== '' && t.to != null).forEach((t, i) => {
      const seg = el('div', 'seg t' + (i + 1)); seg.style.flexGrow = (+t.to - +t.from);
      const used = Math.max(0, Math.min(debt, +t.to) - +t.from) / (+t.to - +t.from);
      const fill = el('i'); fill.style.width = (used * 100) + '%'; seg.append(fill); box.append(seg);
    });
    const mk = el('div', 'od-marker'); mk.style.insetInlineStart = Math.min(100, debt / limit * 100) + '%'; box.append(mk);
  });

  dash.draw('od_tiers', box => {
    box.replaceChildren(); const st = get('odstatus'), tiers = get('odtiers'); if (!st || !st[0] || !tiers) return;
    const debt = Math.max(0, -(+st[0].balance));
    tiers.forEach((t, i) => {
      const from = +t.from || 0, open = t.to === '' || t.to == null;
      const part = Math.max(0, Math.min(debt, open ? Infinity : +t.to) - from);
      const row = el('div', 'od-tier t' + (i + 1) + (part ? '' : ' off'));
      const range = open ? 'מעל ' + nf(from) + ' ₪' : (from ? nf(from) + '–' + nf(+t.to) : 'עד ' + nf(+t.to)) + ' ₪';
      const name = el('div', 'n'); name.append(el('i', 'sw'), el('span', null, range));
      const rate = el('div', 'r', (+t.rate).toFixed(2) + '%');
      const cost = el('div', 'c', part ? nf(part * (+t.rate) / 100 / 12) + ' ₪ בחודש' : '—');
      row.append(name, rate, cost); box.append(row);
    });
  });

  dash.draw('od_warn', box => { const st = get('odstatus'); box.textContent = st && st[0] && st[0].low_note ? st[0].low_note : ''; box.hidden = !box.textContent; });

  dash.draw('od_q', box => {
    box.replaceChildren(); const q = get('odinterest'); if (!q) return;
    const max = Math.max(...q.map(r => +r.interest || 0), 1);
    q.forEach(r => {
      const row = el('div', 'od-qrow' + (r.forecast === true || r.forecast === 'TRUE' ? ' fc' : ''));
      const lab = el('div', 'l'); lab.append(el('b', null, r.quarter), el('span', null, 'מינוס ממוצע ' + nf(+r.avg_overdraft) + ' ₪'));
      const bar = el('div', 'bar'); const f = el('i'); f.style.width = (100 * (+r.interest) / max) + '%'; bar.append(f);
      const v = el('div', 'v', ((r.forecast === true || r.forecast === 'TRUE') ? 'צפי ' : '') + nf(+r.interest) + ' ₪');
      row.append(lab, v, bar);
      if (r.note) row.append(el('div', 'nt', r.note));
      box.append(row);
    });
  });
})();

// ===== במה הכסף מושקע: פסים + טבלה, ב-HTML (במקום ה-SVG הישן) =====
(function () {
  const PAL = ['--savings', '--car', '--life', '--home', '--health', '--mortgage', '--loan', '--spend', '--doc'];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  dash.draw('mix', box => {
    const s = dash.data('mix'); box.replaceChildren(); box.classList.add('mix');
    if (s.status !== 'ok') { box.textContent = s.status === 'error' ? 'לא ניתן לטעון' : '—'; return; }
    const owners = [...new Set(s.data.map(d => d.owner))];
    const assets = [...new Set(s.data.map(d => d.asset))];
    // סדר הנכסים: לפי האחוז הכולל, מהגדול לקטן
    const tot = a => s.data.filter(d => d.asset === a).reduce((x, d) => x + Math.max(0, +d.pct), 0);
    assets.sort((a, b) => tot(b) - tot(a));
    const color = a => 'var(' + PAL[assets.indexOf(a) % PAL.length] + ')';
    const pct = (o, a) => { const r = s.data.find(d => d.owner === o && d.asset === a); return r ? +r.pct : null; };

    const bars = el('div', 'mix-bars');
    owners.forEach(o => {
      const row = el('div', 'mix-row');
      row.append(el('div', 'mix-name', o));
      const bar = el('div', 'mix-bar');
      assets.forEach(a => {
        const p = pct(o, a); if (!(p > 0)) return;
        const seg = el('i'); seg.style.flexGrow = p; seg.style.background = color(a); seg.title = a + ': ' + p + '%';
        if (p >= 9) seg.textContent = p + '%';
        bar.append(seg);
      });
      row.append(bar); bars.append(row);
    });

    const tbl = el('table', 'mix-table');
    const thead = el('thead'); const hr = el('tr'); hr.append(el('th', null, 'סוג נכס'));
    owners.forEach(o => hr.append(el('th', 'num', o))); thead.append(hr); tbl.append(thead);
    const tb = el('tbody');
    assets.forEach(a => {
      const tr = el('tr'); const name = el('td'); const sw = el('span', 'sw'); sw.style.background = color(a);
      name.append(sw, document.createTextNode(a)); tr.append(name);
      owners.forEach(o => { const p = pct(o, a); tr.append(el('td', 'num' + (p < 0 ? ' neg' : ''), p == null ? '—' : p + '%')); });
      tb.append(tr);
    });
    tbl.append(tb);
    box.append(bars, tbl);
  });
})();

// ===== תאריך עדכון, יציאות קבועות החודש =====
(function () {
  const nf = v => Math.round(v).toLocaleString('en-US');
  const get = n => { const s = dash.data(n); return s.status === 'ok' ? s.data : null; };
  const ym = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const dmy = iso => { const [y, m, d] = String(iso).split('-'); return d && m && y ? d + '/' + m + '/' + y : iso; };

  // "מעודכן ל-": התאריך האחרון ביומן השינויים
  dash.draw('asof_hero', el => {
    const c = get('changes'); if (!c) return;
    const last = c.map(r => String(r.date || '')).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort().pop();
    el.textContent = last ? 'מעודכן ל-' + dmy(last) : '';
  });

  // יציאות קבועות מהעו״ש בחודש הנוכחי, לפי לוח התשלומים (בלי פוליסות שהסתיימו או שעוד לא התחילו)
  dash.calc('paycat', { inputs: ['schedule'], title: 'יציאות קבועות החודש', description: 'תשלומים קבועים שפעילים בחודש הנוכחי, לפי סוג',
    fn: (schedule) => {
      const m = ym(new Date());
      const act = schedule.filter(x => String(x.start) <= m && String(x.end) >= m);
      const by = { loans: 'הלוואות', insurance: 'ביטוח', bills: 'חשבונות ומנויים' }, out = {};
      act.forEach(x => { const k = by[x.group] || x.group; out[k] = (out[k] || 0) + (+x.monthly || 0); });
      return Object.entries(out).map(([category, monthly]) => ({ category, monthly: Math.round(monthly) }));
    } });
  dash.draw('paymonth', el => {
    const s = dash.data('paycat'); if (s.status !== 'ok') return;
    const tot = s.data.reduce((a, r) => a + r.monthly, 0);
    const d = new Date(); const names = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
    el.textContent = 'סה״כ ' + nf(tot) + ' ₪ ב' + names[d.getMonth()] + ' ' + d.getFullYear() + '. ביטוח שנתי מחולק ל-12.';
  });
  dash.draw('paysave', el => {
    const p = get('payments'), slip = get('payslip'); if (!p) return;
    const sav = p.filter(r => r.category === 'חיסכון').reduce((a, r) => a + (+r.monthly || 0), 0);
    const emp = slip ? slip.filter(r => r.kind === 'employer').reduce((a, r) => a + (+r.amount || 0), 0) : 0;
    el.textContent = sav ? 'לא כולל הפקדות לפנסיה ולהשתלמות (' + nf(sav) + ' ₪ בחודש' + (emp ? ', מתוכם ' + nf(emp) + ' ₪ מהמעסיק' : '') + '). הן יורדות מהשכר, לא מהעו״ש.' : '';
  });
})();

// ===== חיסכון: שינוי מהחודש הקודם לפי סוג, ולחיצה לפירוט לפי קופה =====
(function () {
  const TYPES = [['pension', 'פנסיה', '--savings'], ['hish', 'קרנות השתלמות', '--car'], ['gemel', 'קופות גמל', '--life']];
  const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
  const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '');
  const pct = (a, b) => (b ? (a / b * 100) : 0);
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const mname = m => { const [y, mm] = String(m).split('-'); return MONTHS[+mm - 1] + ' ' + y; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  function trend(delta, base, cls) {
    const t = el('span', 'st-trend ' + (delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat') + (cls ? ' ' + cls : ''));
    t.append(el('i', null, delta > 0 ? '▲' : delta < 0 ? '▼' : '•'), el('b', null, sign(delta) + nf(delta) + ' ₪'), el('small', null, sign(delta) + Math.abs(pct(delta, base)).toFixed(1) + '%'));
    return t;
  }
  const open = new Set();

  dash.draw('savtypes_asof', e => {
    const s = dash.data('invseries'); if (s.status !== 'ok' || s.data.length < 2) { e.textContent = ''; return; }
    const d = s.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)));
    e.textContent = mname(d[d.length - 1].month) + ' לעומת ' + mname(d[d.length - 2].month) + '. לחיצה על סוג מציגה את הקופות שבו.';
  });

  dash.draw('savtypes', box => {
    box.replaceChildren();
    const ser = dash.data('invseries'), gain = dash.data('invgain');
    if (ser.status !== 'ok' || ser.data.length < 2) { box.textContent = '—'; return; }
    const d = ser.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)));
    const cur = d[d.length - 1], prev = d[d.length - 2];
    const funds = gain.status === 'ok' ? gain.data : [];
    TYPES.forEach(([k, name, col]) => {
      if (cur[k] == null) return;
      const now = +cur[k], before = +prev[k], delta = now - before;
      const dep = (+cur[k + '_in'] || 0) - (+prev[k + '_in'] || 0), market = delta - dep;
      const item = el('div', 'st-item' + (open.has(k) ? ' open' : ''));
      const head = el('button', 'st-head'); head.type = 'button'; head.setAttribute('aria-expanded', String(open.has(k)));
      const nm = el('span', 'st-name'); const dot = el('i', 'st-dot'); dot.style.background = 'var(' + col + ')';
      nm.append(dot, el('span', null, name));
      const val = el('span', 'st-val', nf(now) + ' ₪');
      head.append(nm, val, trend(delta, before), el('span', 'st-chev'));
      const why = el('div', 'st-why');
      why.textContent = (dep ? 'הפקדות ' + sign(dep) + nf(dep) + ' ₪' : 'בלי הפקדות') + ', ' + (market >= 0 ? 'רווח מהשוק ' : 'הפסד בשוק ') + sign(market) + nf(market) + ' ₪';
      const det = el('div', 'st-detail');
      funds.filter(f => f.type === k).sort((a, b) => b.balance - a.balance).forEach(f => {
        const bal = +f.balance, dep2 = +f.monthly || 0, rm = Math.pow(1 + (+f.r1 || 0) / 100, 1 / 12) - 1;
        const pb = (bal - dep2) / (1 + rm), dlt = bal - pb, mk = dlt - dep2;
        const row = el('div', 'st-fund');
        const a = el('div', 'st-fname'); a.append(el('b', null, f.name), el('small', null, f.owner + (dep2 ? ' · הפקדה ' + nf(dep2) + ' ₪' : ' · בלי הפקדות') + ' · תשואה בשנה ' + (+f.r1).toFixed(1) + '%'));
        row.append(a, el('span', 'st-fval', nf(bal) + ' ₪'), trend(dlt, pb, 'sm'));
        const w = el('div', 'st-fwhy', 'מזה ' + (mk >= 0 ? 'רווח מהשוק ' : 'הפסד ') + sign(mk) + nf(mk) + ' ₪ (הערכה)');
        row.append(w); det.append(row);
      });
      if (!det.children.length) det.append(el('div', 'st-fwhy', 'אין פירוט לפי קופה'));
      head.addEventListener('click', () => {
        const isOpen = item.classList.toggle('open'); head.setAttribute('aria-expanded', String(isOpen));
        isOpen ? open.add(k) : open.delete(k);
      });
      item.append(head, why, det); box.append(item);
    });
  });
})();

// ===== הוצאות: כל קטגוריה מול החודש הקודם, ולחיצה לפירוט לפי בית עסק =====
(function () {
  const CAT = {
    'מזון וסופר': ['מזון וסופר', 'food', 'home'], 'מסעדות ואוכל בחוץ': ['מסעדות ואוכל בחוץ', 'food', 'spend'],
    'טיסות ונופש': ['טיסות ונופש', 'plane', 'car'], 'אופנה': ['אופנה', 'shirt', 'spend'], 'בית וריהוט': ['בית וריהוט', 'home', 'home'],
    'ביטוח רכב': ['ביטוח רכב', 'car', 'health'], 'ביטוח דירה': ['ביטוח דירה (מבנה ותכולה)', 'home', 'health'], 'העסק של ג׳והנה': ['העסק של ג׳והנה (ג׳ולי עיצובים)', 'doc', 'savings'], 'ביטוח בריאות': ['ביטוח בריאות', 'health', 'health'], 'ביטוח חיים': ['ביטוח חיים', 'doc', 'health'],
    'רפואה ופארם': ['רפואה ופארם', 'health', 'health'], 'תרומות': ['תרומות', 'gift', 'savings'], 'הוצאות של מאירים': ['הוצאות של מאירים (יעברו לעמותה)', 'doc', 'savings'],
    'ילדים: גנים וחוגים': ['ילדים: גנים וחוגים', 'gift', 'life'], 'ארנונה ועירייה': ['ארנונה ועירייה', 'bank', 'doc'],
    'חשמל, מים, גז ואחזקה': ['חשמל, מים, גז וועד בית', 'bolt', 'loan'], 'רכב ותחבורה': ['רכב ותחבורה', 'car', 'car'], 'תקשורת': ['תקשורת', 'phone', 'car'],
    'מכשירים וטלפונים': ['מכשירים וטלפונים', 'phone', 'life'], 'מנויים ודיגיטל': ['מנויים ודיגיטל', 'phone', 'life'], 'פנאי ובידור': ['פנאי ובידור', 'gift', 'life'],
    'טיפוח': ['טיפוח', 'spend', 'spend'], 'ספרים ומתנות': ['ספרים ומתנות', 'doc', 'doc'], 'העברות בביט': ['העברות בביט', 'swap', 'savings'],
    'חשבונות מסחר': ['חשבונות מסחר (Apex, Legends)', 'swap', 'loan'], 'חיות מחמד': ['חיות מחמד', 'home', 'home'],
    'עמלות': ['עמלות כרטיס', 'doc', 'doc'], 'לא מזוהה': ['לא מזוהה', 'doc', 'doc']
  };
  window.SPEND_CAT_NAMES = Object.fromEntries(Object.entries(CAT).map(([k, v]) => [k, v[0]]));
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const mname = m => { const [y, mm] = m.split('-'); return MONTHS[+mm - 1] + ' ' + y; };
  const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const open = new Set();
  function months(rows) { return Object.keys(rows[0] || {}).filter(k => /^m\d{4}-\d{2}$/.test(k)).sort(); }
  function trend(cur, prev, cls) {
    const d = cur - prev, t = el('span', 'sx-trend ' + (d > 0 ? 'up' : d < 0 ? 'down' : 'flat') + (cls ? ' ' + cls : ''));
    const pct = prev > 0 ? Math.round(d / prev * 100) : null;
    t.append(el('i', null, d > 0 ? '▲' : d < 0 ? '▼' : '•'), el('b', null, d === 0 ? 'ללא שינוי' : (d > 0 ? '+' : '−') + nf(d) + ' ₪'),
      el('small', null, d === 0 ? '' : pct == null ? 'חדש החודש' : (pct === 0 ? '' : d > 0 ? '+' : '−') + Math.abs(pct) + '%'));
    t.title = d > 0 ? 'יותר מהחודש הקודם' : d < 0 ? 'פחות מהחודש הקודם' : 'כמו בחודש הקודם';
    return t;
  }
  function spark(vals, ms) {
    const W = 260, H = 44, n = vals.length, max = Math.max(1, ...vals), bw = W / n;
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H + 14}`); svg.setAttribute('class', 'sx-spark'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'חיובים בקטגוריה ב-13 החודשים האחרונים');
    vals.forEach((v, i) => {
      const h = Math.max(1, Math.max(0, v) / max * H), r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', i * bw + 2); r.setAttribute('width', bw - 4); r.setAttribute('y', H - h); r.setAttribute('height', h); r.setAttribute('rx', 2);
      r.setAttribute('class', i === n - 1 ? 'cur' : i === n - 2 ? 'prev' : '');
      const tt = document.createElementNS(ns, 'title'); tt.textContent = mname(ms[i].slice(1)) + ': ' + nf(v) + ' ₪'; r.append(tt); svg.append(r);
      if (i === 0 || i === n - 1) { const tx = document.createElementNS(ns, 'text'); tx.setAttribute('x', i === 0 ? 2 : W - 2); tx.setAttribute('y', H + 12); tx.setAttribute('text-anchor', i === 0 ? 'start' : 'end'); tx.textContent = ms[i].slice(6) + '/' + ms[i].slice(3, 5); svg.append(tx); }
    });
    return svg;
  }
  dash.draw('spendtrend_asof', e => {
    const s = dash.data('spendtx'); if (s.status !== 'ok' || !s.data.length) { e.textContent = ''; return; }
    const ms = months(s.data); const c = ms[ms.length - 1].slice(1), p = ms[ms.length - 2].slice(1);
    e.textContent = 'הוצאות ' + mname(c) + ' לעומת ' + mname(p) + '. לחיצה על קטגוריה מציגה את בתי העסק שבה.';
  });
  dash.draw('spendtrend', box => {
    box.replaceChildren();
    const s = dash.data('spendtx');
    if (s.status !== 'ok' || !s.data.length) { box.textContent = s.status === 'ok' ? 'אין נתונים' : 'לא הצלחתי לטעון את פירוט ההוצאות'; return; }
    const ms = months(s.data), cK = ms[ms.length - 1], pK = ms[ms.length - 2];
    const byCat = new Map();
    s.data.forEach(r => { if (!byCat.has(r.category)) byCat.set(r.category, []); byCat.get(r.category).push(r); });
    const cats = [...byCat.entries()].map(([k, rows]) => {
      const series = ms.map(m => rows.reduce((a, r) => a + (+r[m] || 0), 0));
      return { k, rows, series, cur: series[series.length - 1], prev: series[series.length - 2], avg: series.reduce((a, b) => a + b, 0) / series.length };
    }).filter(c => c.avg >= 50 || c.cur > 0 || c.prev > 0).sort((a, b) => (b.cur - a.cur) || (b.avg - a.avg));
    const max = Math.max(1, ...cats.map(c => Math.max(c.cur, c.prev)));
    cats.forEach(c => {
      const [name, ic, col] = CAT[c.k] || [c.k, 'doc', 'doc'];
      const item = el('div', 'sx-item c-' + col + (open.has(c.k) ? ' open' : ''));
      const head = el('button', 'sx-head'); head.type = 'button'; head.setAttribute('aria-expanded', String(open.has(c.k)));
      const nm = el('span', 'sx-name'); nm.append(el('b', null, name), el('small', null, 'ממוצע ' + nf(c.avg) + ' ₪ בחודש'));
      const val = el('span', 'sx-val', nf(c.cur) + ' ₪');
      const bar = el('span', 'sx-bar'); const f = el('i'); f.style.width = (100 * Math.max(0, c.cur) / max) + '%'; const pm = el('u'); pm.style.insetInlineStart = (100 * Math.max(0, c.prev) / max) + '%'; pm.title = 'החודש הקודם: ' + nf(c.prev) + ' ₪'; bar.append(f, pm);
      head.append(fmIcon(ic, true, col), nm, val, trend(c.cur, c.prev), bar, el('span', 'sx-chev'));
      const det = el('div', 'sx-detail');
      det.append(spark(c.series, ms));
      const list = el('div', 'sx-mlist');
      c.rows.map(r => ({ r, cur: +r[cK] || 0, prev: +r[pK] || 0 })).filter(x => x.cur !== 0 || x.prev !== 0)
        .sort((a, b) => (b.cur - a.cur) || (b.prev - a.prev)).forEach(x => {
          const row = el('div', 'sx-m');
          const a = el('div', 'sx-mname'); a.append(el('b', null, x.r.merchant === 'אחר' ? 'עסקים קטנים אחרים' : x.r.merchant));
          const sub = [x.r.kind, 'בחודש הקודם ' + nf(x.prev) + ' ₪'].filter(Boolean).join(' · ');
          a.append(el('small', null, sub));
          row.append(a, el('span', 'sx-mval', nf(x.cur) + ' ₪'), trend(x.cur, x.prev, 'sm')); list.append(row);
        });
      if (!list.children.length) list.append(el('div', 'sx-empty', 'אין חיובים בקטגוריה הזו בחודשיים האחרונים.'));
      det.append(list);
      head.addEventListener('click', () => { const o = item.classList.toggle('open'); head.setAttribute('aria-expanded', String(o)); o ? open.add(c.k) : open.delete(c.k); });
      item.append(head, det); box.append(item);
    });
  });
})();

// ===== סקירה: הוצאות משתנות בכרטיסים, ומעבר ללשונית =====
(function () {
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const mname = m => { const [y, mm] = m.slice(1).split('-'); return MONTHS[+mm - 1] + ' ' + y; };
  const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const FIXED = k => /^(הוראת קבע|תשלומים|\d+ תשלומי)/.test(String(k || ''));
  function prep() {
    const s = dash.data('spendtx'); if (s.status !== 'ok' || !s.data.length) return null;
    const ms = Object.keys(s.data[0]).filter(k => /^m\d{4}-\d{2}$/.test(k)).sort(); if (ms.length < 2) return null;
    const c = ms[ms.length - 1], p = ms[ms.length - 2];
    const sum = (m, f) => s.data.filter(f).reduce((a, r) => a + (+r[m] || 0), 0);
    const vr = r => !FIXED(r.kind);
    return { s, ms, c, p, cur: sum(c, vr), prev: sum(p, vr), fixed: sum(c, r => FIXED(r.kind)), total: sum(c, () => true),
      avg: ms.reduce((a, m) => a + sum(m, vr), 0) / ms.length };
  }
  function chip(d, base) {
    const t = el('span', 'sx-trend ' + (d > 0 ? 'up' : d < 0 ? 'down' : 'flat'));
    t.append(el('i', null, d > 0 ? '▲' : d < 0 ? '▼' : '•'), el('b', null, (d > 0 ? '+' : d < 0 ? '−' : '') + nf(d) + ' ₪'),
      el('small', null, base > 0 ? Math.round(Math.abs(d) / base * 100) + '%' : ''));
    return t;
  }
  dash.draw('var_asof', e => { const x = prep(); e.textContent = x ? 'הוצאות ' + mname(x.c) + ' לעומת ' + mname(x.p) + ', בלי הוראות קבע ותשלומים' : ''; });
  dash.draw('var_main', box => {
    box.replaceChildren(); const x = prep(); if (!x) { box.textContent = 'אין עדיין פירוט חיובים'; return; }
    const top = el('div', 'var-top'); top.append(el('b', 'var-big', nf(x.cur) + ' ₪'), chip(x.cur - x.prev, x.prev));
    box.append(top, el('div', 'var-sub', 'ממוצע ' + nf(x.avg) + ' ₪ בחודש. סך החיוב בכרטיסים ' + nf(x.total) + ' ₪, מזה ' + nf(x.fixed) + ' ₪ הוראות קבע ותשלומים.'));
  });
  dash.draw('var_movers', box => {
    box.replaceChildren(); const x = prep(); if (!x) return;
    const cat = new Map();
    x.s.data.filter(r => !FIXED(r.kind)).forEach(r => { const o = cat.get(r.category) || { c: 0, p: 0 }; o.c += +r[x.c] || 0; o.p += +r[x.p] || 0; cat.set(r.category, o); });
    const names = (window.SPEND_CAT_NAMES || {});
    const list = [...cat.entries()].map(([k, o]) => ({ k, d: o.c - o.p, p: o.p })).filter(o => Math.abs(o.d) >= 200).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 4);
    if (!list.length) return;
    box.append(el('div', 'var-h', 'השינויים הגדולים מהחודש הקודם'));
    list.forEach(o => { const row = el('div', 'var-row'); row.append(el('span', null, names[o.k] || o.k), chip(o.d, o.p)); box.append(row); });
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-goto]'); if (!b) return;
    const t = document.querySelector('.tab[data-tab="' + b.dataset.goto + '"]'); if (t) { t.click(); window.scrollTo({ top: 0 }); }
  });
})();

// ===== סקירה: תקציב חודשי – הכנסה קבועה, הוצאות קבועות, ומה נשאר להוצאות השוטפות =====
(function () {
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const mname = m => MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
  const mshort = m => MONTHS[+m.slice(5, 7) - 1];
  const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const OUT = ['card', 'mortgage', 'mom_mortgage', 'loan', 'hesed', 'kupah', 'bankfees', 'smalltx'];
  function line(sign, label, sub, val, cls) {
    const r = el('div', 'bg-line ' + (cls || ''));
    const t = el('div', 'bg-t'); t.append(el('span', 'bg-label', label)); if (sub) t.append(el('small', null, sub));
    r.append(el('span', 'bg-sign', sign), t, el('b', 'bg-val', nf(val) + ' ₪')); return r;
  }
  dash.draw('budget', box => {
    box.replaceChildren();
    const inc = dash.data('income'), out = dash.data('outflow'), cf = dash.data('cashflow');
    if ([inc, out, cf].some(s => s.status === 'loading')) { box.textContent = '—'; return; }
    if ([inc, out, cf].some(s => s.status !== 'ok')) { box.textContent = 'לא הצלחתי לטעון את הנתונים'; return; }
    const fixedOf = m => (cf.data.find(r => r.month === m) || {}).total;
    // הכנסה קבועה: משכורת וקצבת ילדים, ממוצע 3 החודשים האחרונים
    const ir = inc.data.slice().sort((a, b) => a.month.localeCompare(b.month)).slice(-3);
    const salary = ir.reduce((a, r) => a + (+r.salary || 0), 0) / ir.length, child = ir.reduce((a, r) => a + (+r.child || 0), 0) / ir.length;
    const income = salary + child;
    // הוצאות קבועות לחודש רגיל: החודש הראשון בתחזית (אחרי השינויים)
    const plan = cf.data.find(r => r.forecast) || cf.data[cf.data.length - 1];
    const fixed = plan.total, left = income - fixed;
    // הוצאות שוטפות בפועל: כל מה שיצא, פחות הקבועות, ב-3 החודשים האחרונים שיש להם נתונים
    const rows = out.data.filter(r => fixedOf(r.month) != null && !(r.forecast === true || r.forecast === 'TRUE')).sort((a, b) => a.month.localeCompare(b.month)).slice(-3)
      .map(r => ({ m: r.month, v: OUT.reduce((a, k) => a + (+r[k] || 0), 0) - fixedOf(r.month) }));
    const avg = rows.reduce((a, r) => a + r.v, 0) / rows.length, last = rows[rows.length - 1];
    const gap = left - avg;

    const L = el('div', 'bg-ledger');
    L.append(line('+', 'הכנסה קבועה', 'משכורת ' + nf(salary) + ' ₪ וקצבת ילדים ' + nf(child) + ' ₪', income, 'in'));
    L.append(line('−', 'הוצאות קבועות', 'משכנתאות, הלוואות, ביטוחים וחשבונות, לפי ' + mname(plan.month), fixed, 'fx'));
    L.append(line('=', 'נשאר להוצאות השוטפות', 'אוכל, קניות, בגדים, יציאות, בית ונסיעות', left, 'left'));
    box.append(L);

    const act = el('div', 'bg-actual');
    const head = el('div', 'bg-ah'); head.append(el('span', null, 'הוצאות שוטפות בפועל, ממוצע ' + rows.map(r => mshort(r.m)).join(', ')), el('b', null, nf(avg) + ' ₪'));
    const max = Math.max(left, avg, 1);
    const bar = el('div', 'bg-bar'); const fill = el('i', avg > left ? 'over' : ''); fill.style.width = (100 * avg / max) + '%';
    const mk = el('u'); mk.style.insetInlineStart = (100 * Math.max(0, left) / max) + '%'; mk.title = 'התקציב: ' + nf(left) + ' ₪';
    bar.append(fill, mk);
    const legend = el('div', 'bg-leg'); legend.append(el('span', null, 'הקו: התקציב ' + nf(left) + ' ₪'), el('span', null, mname(last.m) + ': ' + nf(last.v) + ' ₪'));
    act.append(head, bar, legend);
    box.append(act);

    const res = el('div', 'bg-result ' + (gap < 0 ? 'neg' : 'pos'));
    if (gap < 0) {
      res.append(el('b', null, 'חסרים כ-' + nf(gap) + ' ₪ בכל חודש'));
      const draws = inc.data.slice(-2).reduce((a, r) => a + (+r.savings_draw || 0), 0);
      res.append(el('span', null, 'ההוצאות השוטפות גבוהות פי ' + (avg / Math.max(left, 1)).toFixed(1) + ' ממה שנשאר אחרי הקבועות. כדי להיות מאוזנים צריך לרדת לכ-' + nf(left) + ' ₪ בחודש, או להגדיל הכנסה.' + (draws ? ' בחודשיים האחרונים הפער מומן ממשיכות מהחיסכון (' + nf(draws) + ' ₪).' : '')));
    } else {
      res.append(el('b', null, 'נשארים כ-' + nf(gap) + ' ₪ בכל חודש'));
      res.append(el('span', null, 'ההוצאות השוטפות נמוכות ממה שנשאר אחרי הקבועות.'));
    }
    box.append(res);
    const go = el('button', 'linkbtn', 'איפה הכסף השוטף הולך'); go.type = 'button'; go.dataset.goto = 'spending'; box.append(go);
  });
})();

// ===== סקירה: הוצאות משתנות בחודש הנוכחי, עד היום =====
(function () {
  const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
  const nf = v => Math.round(Math.abs(v)).toLocaleString('en-US');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function prep() {
    const s = dash.data('cardnow'); if (s.status !== 'ok' || !s.data.length) return null;
    const dated = s.data.filter(r => r.date).map(r => String(r.date)).sort();
    const last = dated[dated.length - 1] || ''; const month = last.slice(0, 7);
    const vr = s.data.filter(r => !r.kind && r.status !== 'צפוי');
    const spent = vr.reduce((a, r) => a + (+r.amount || 0), 0);
    const pending = vr.filter(r => r.status === 'ממתין לקליטה').reduce((a, r) => a + (+r.amount || 0), 0);
    const by = new Map(); vr.forEach(r => by.set(r.category, (by.get(r.category) || 0) + (+r.amount || 0)));
    const inc = dash.data('income'), cf = dash.data('cashflow');
    let budget = null, income = 0, fixed = 0;
    if (inc.status === 'ok' && cf.status === 'ok') {
      const ir = inc.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month))).slice(-3);
      income = ir.reduce((a, r) => a + (+r.salary || 0) + (+r.child || 0), 0) / ir.length;
      const f = cf.data.find(r => r.month === month); if (f) { fixed = f.total; budget = income - fixed; }
    }
    return { month, last, spent, pending, by, budget, income, fixed };
  }
  dash.draw('cm_title', e => { const x = prep(); e.textContent = x && x.month ? 'הוצאות משתנות ב' + MONTHS[+x.month.slice(5, 7) - 1] : 'הוצאות משתנות החודש'; });
  dash.draw('cm_main', box => {
    box.replaceChildren(); const x = prep();
    if (!x) { box.textContent = dash.data('cardnow').status === 'loading' ? '—' : 'אין עדיין נתונים לחודש הזה'; return; }
    const d = x.last.split('-'); const asof = d.length === 3 ? d[2] + '/' + d[1] : '';
    const top = el('div', 'cm-top'); top.append(el('b', 'cm-big', nf(x.spent) + ' ₪'), el('span', 'cm-asof', 'עד ' + asof));
    box.append(top);
    if (x.pending) box.append(el('div', 'cm-sub', 'כולל ' + nf(x.pending) + ' ₪ בעסקאות שאושרו ועוד לא נקלטו. בלי הוראות קבע ותשלומים, שכבר נספרו בתשלומים הקבועים.'));
    if (x.budget != null) {
      const y = +x.month.slice(0, 4), m = +x.month.slice(5, 7), days = new Date(y, m, 0).getDate(), today = +d[2] || days;
      const max = Math.max(x.budget, x.spent, 1);
      const bar = el('div', 'bg-bar'); const fill = el('i', x.spent > x.budget ? 'over' : ''); fill.style.width = (100 * x.spent / max) + '%';
      const mk = el('u'); mk.style.insetInlineStart = (100 * Math.max(0, x.budget) / max) + '%'; bar.append(fill, mk);
      const leg = el('div', 'bg-leg'); leg.append(el('span', null, 'הקו: ' + nf(x.budget) + ' ₪ שנשארים אחרי הקבועות'), el('span', null, (days - today) + ' ימים לסוף החודש'));
      const why = el('div', 'cm-why', 'הכנסה קבועה ' + nf(x.income) + ' ₪ פחות תשלומים קבועים ' + nf(x.fixed) + ' ₪ = ' + nf(x.budget) + ' ₪ להוצאות המשתנות.');
      const res = el('div', 'cm-res ' + (x.spent > x.budget ? 'neg' : 'pos'), x.spent > x.budget ? 'כבר ' + nf(x.spent - x.budget) + ' ₪ מעבר למה שנשאר החודש' : 'נשארו ' + nf(x.budget - x.spent) + ' ₪ עד סוף החודש');
      box.append(bar, leg, res, why);
    }
    const list = el('div', 'cm-cats'); list.append(el('div', 'var-h', 'על מה'));
    [...x.by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).forEach(([k, v]) => {
      const r = el('div', 'var-row'); r.append(el('span', null, k), el('b', null, nf(v) + ' ₪')); list.append(r);
    });
    box.append(list);
  });
})();
