// דף הביטוחים: מסודר לפי נושא (בריאות, חיים ומשכנתא, דירה, רכב, עסק), עם מעקב ביטולים והחלפות ומסמכים מ-Drive.
// הנתונים מגיעים רק מהגיליון הפרטי (insurance, overlaps, policydocs). policydocs לא חובה.
(function () {
  const TOPICS = [
    { id: 'health', label: 'בריאות', icon: 'health', doc: '01', re: /בריאות|מחלות|תרופות|מדיהו|ניתוח/ },
    { id: 'life', label: 'חיים, משכנתא ונכות', short: 'חיים ומשכנתא', icon: 'life', doc: '02', re: /חיים|ריסק|משכנתא|נכות|שארים/ },
    { id: 'home', label: 'דירה', icon: 'home', doc: '03', re: /דירה|מבנה|תכולה|תכשיט/ },
    { id: 'car', label: 'רכב', icon: 'car', doc: '04', re: /רכב/ },
    { id: 'biz', label: 'העסק של ג׳והנה', short: 'עסק', icon: 'doc', cls: 'savings', doc: '05', re: /עסק/ },
    { id: 'travel', label: 'נסיעות לחו״ל', short: 'נסיעות', icon: 'plane', cls: 'car', doc: '06', re: /נסיעות|חו"ל|חו״ל/ },
    { id: 'other', label: 'אחר', icon: 'doc', doc: '00', re: /.^/ }
  ];
  const ORDER = ['car', 'home', 'biz', 'travel', 'health', 'life']; // סדר הזיהוי לפי שם הפוליסה
  function topicOf(kind) {
    const k = String(kind || '');
    for (const id of ORDER) { const t = TOPICS.find(x => x.id === id); if (t.re.test(k)) return t; }
    return TOPICS.find(x => x.id === 'other');
  }
  // סטטוס אחיד: active | ending | new | off
  function norm(st) {
    const s = String(st || '');
    if (/בוטל|לא פעיל|הסתיים/.test(s)) return 'off';
    if (/בביטול|מוחלף|עובר|פעיל עד|החלפה/.test(s)) return 'ending';
    if (/^חדש|בתהליך|הופק/.test(s)) return 'new';
    return 'active';
  }
  const LBL = { active: 'פעיל', ending: 'בביטול', new: 'חדש', off: 'לא פעיל' };
  const PILL = { active: 'ok', ending: 'warn', new: 'new', off: '' };
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const fm = v => window.fmNum ? fmNum(v) : String(Math.round(v));
  function mk(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function rowsWithTopic() {
    const s = dash.data('insurance');
    if (s.status !== 'ok') return s;
    return { status: 'ok', data: s.data.map((r, i) => ({ r, i, t: topicOf(r.kind), st: norm(r.status) })) };
  }
  function docs() {
    const s = dash.data('policydocs');
    return s.status === 'ok' && Array.isArray(s.data) ? s.data.filter(d => d && d.name) : [];
  }
  function docTopic(d) { const m = String(d.topic || '').match(/^(\d\d)/); return m ? m[1] : ''; }
  function sums(items) {
    const now = d3.sum(items.filter(x => x.st === 'active' || x.st === 'ending'), x => num(x.r.monthly));
    const after = d3.sum(items.filter(x => x.st === 'active' || x.st === 'new'), x => num(x.r.monthly));
    const unknown = items.filter(x => x.st === 'new' && !num(x.r.monthly)).map(x => x.r.kind);
    return { now, after, unknown };
  }

  // ===== מעקב ביטולים והחלפות (למעלה בדף) =====
  dash.draw('instrans', el => {
    el.replaceChildren();
    const s = rowsWithTopic();
    if (s.status !== 'ok') { el.textContent = s.status === 'error' ? 'לא ניתן לטעון את הפוליסות' : '—'; return; }
    const tr = s.data.filter(x => x.st !== 'active');
    const tot = sums(s.data);
    const head = mk('div', 'tr-sum');
    const a = mk('div'); a.append(mk('span', null, 'משלמים היום על ביטוחים'), mk('b', null, fm(tot.now) + ' ₪ בחודש'));
    const b = mk('div'); b.append(mk('span', null, 'אחרי המעברים' + (tot.unknown.length ? ' (בלי ' + tot.unknown.length + ' שהמחיר שלהן עוד לא ידוע)' : '')), mk('b', null, fm(tot.after) + ' ₪ בחודש'));
    head.append(a, b);
    if (tot.now - tot.after > 0) { const c = mk('div', 'save'); c.append(mk('span', null, 'הפרש צפוי'), mk('b', null, '−' + fm(tot.now - tot.after) + ' ₪ בחודש')); head.append(c); }
    el.append(head);
    const order = { ending: 0, new: 1, off: 2 };
    tr.sort((x, y) => order[x.st] - order[y.st]);
    const list = mk('div', 'tr-list');
    tr.forEach(x => {
      const row = mk('div', 'tr-row st-' + x.st);
      row.append(fmIcon(x.t.icon, true, x.t.cls || x.t.icon));
      const body = mk('div', 'b');
      const top = mk('div', 't');
      const nm = mk('b', null, x.r.kind); nm.dataset.source = 'insurance'; nm.dataset.field = 'kind'; nm.dataset.row = x.i;
      const v = num(x.r.monthly);
      top.append(nm, mk('span', 'v', v ? fm(v) + ' ₪ בחודש' : 'מחיר עוד לא ידוע'), mk('span', 'pill ' + PILL[x.st], LBL[x.st]));
      body.append(top, mk('div', 'm', [x.r.company, x.r.status].filter(Boolean).join(' · ')));
      if (x.r.tracking) body.append(mk('div', 'trk', x.r.tracking));
      row.append(body);
      list.append(row);
    });
    if (!tr.length) list.append(mk('div', 'kl', 'אין כרגע ביטולים או החלפות פתוחים.'));
    el.append(list);
  });

  // ===== פוליסות לפי נושא =====
  function docList(arr) {
    const ul = mk('ul', 'doclist');
    arr.sort((x, y) => String(y.date || y.name).localeCompare(String(x.date || x.name))).forEach(d => {
      const li = mk('li');
      const ok = /^https:\/\/(drive|docs)\.google\.com\//.test(String(d.url || ''));
      const a = mk(ok ? 'a' : 'span', 'doc');
      if (ok) { a.href = d.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      // תצוגה קצרה: סוג המסמך + חברה, סוג ביטוח וחודש (במקום שם הקובץ המלא)
      const dt = d.doc_type || String(d.name).replace(/\.pdf$/i, '');
      const ym = /^(\d{4})-(\d{2})/.exec(String(d.date || ''));
      const meta = [d.company, d.kind, d.policy, ym ? ym[2] + '/' + ym[1] : null].filter(Boolean).join(' · ');
      a.append(mk('span', 'dn', dt), mk('span', 'dm', meta));
      a.title = String(d.name);
      li.append(a); ul.append(li);
    });
    return ul;
  }
  function docsBlock(code, ds) {
    const mine = ds.filter(d => docTopic(d) === code);
    if (!mine.length) return null;
    const box = mk('div', 'docs');
    const h = mk('div', 'docs-h'); h.append(mk('b', null, 'מסמכים'), mk('span', 'pill', mine.length + ' קבצים'));
    box.append(h);
    const cur = mine.filter(d => /^(פעיל|בביטול)$/.test(String(d.status)));
    const old = mine.filter(d => !/^(פעיל|בביטול)$/.test(String(d.status)));
    ['פעיל', 'בביטול'].forEach(st => { const a = cur.filter(d => d.status === st); if (a.length) { box.append(mk('div', 'docs-st', st)); box.append(docList(a)); } });
    if (old.length) {
      const det = mk('details', 'more-d docs-old');
      const sm = mk('summary'); sm.append(mk('span', null, 'היסטוריה, תביעות ואישורים (' + old.length + ')'), mk('i', 'chev')); sm.lastChild.setAttribute('aria-hidden', 'true');
      det.append(sm);
      const groups = {};
      old.forEach(d => { (groups[d.status || 'אחר'] = groups[d.status || 'אחר'] || []).push(d); });
      Object.keys(groups).forEach(g => { det.append(mk('div', 'docs-st', g)); det.append(docList(groups[g])); });
      box.append(det);
    }
    return box;
  }
  function card(x) {
    const c = mk('div', 'card ins c-' + (x.t.cls || x.t.icon) + ' st-' + x.st);
    const top = mk('div', 'top');
    const t = mk('div', 't', x.r.kind); t.dataset.source = 'insurance'; t.dataset.field = 'kind'; t.dataset.row = x.i;
    top.append(t, mk('span', 'pill ' + PILL[x.st], LBL[x.st]));
    const ok = v => v && v !== '—' && v !== 'לא ידוע';
    const m = mk('div', 'm', [x.r.company, x.r.insured, ok(x.r.policy) ? x.r.policy : null].filter(Boolean).join(' · '));
    // מספר אחד בולט (תשלום חודשי), והתיאור המלא של הפרמיה בטקסט קטן מתחתיו
    const mv = num(x.r.monthly);
    const big = mk('div', 'p', mv ? fm(mv) + ' ₪ לחודש' : (x.st === 'new' ? 'מחיר עוד לא ידוע' : '—'));
    const p = mk('div', 'm prem', x.r.premium || ''); p.dataset.source = 'insurance'; p.dataset.field = 'premium'; p.dataset.row = x.i;
    const pr = mk('div', 'm', [ok(x.r.period) ? x.r.period : null, ok(x.r.agent) ? x.r.agent : null].filter(Boolean).join(' · '));
    c.append(top, m, big);
    const pt = String(x.r.premium || '').trim();
    if (pt && pt !== '—' && !(mv && pt.length < 22 && pt.replace(/[^\d]/g, '').startsWith(String(Math.round(mv))))) c.append(p);
    c.append(pr);
    if (x.r.status && x.r.status !== LBL[x.st]) c.append(mk('div', 'm st', 'סטטוס: ' + x.r.status));
    if (x.r.tracking) c.append(mk('div', 'trk', x.r.tracking));
    if (x.r.note) {
      const det = mk('details', 'n');
      const sm = mk('summary', null, 'פרטי הכיסוי'); det.append(sm, mk('div', null, x.r.note));
      c.append(det);
    }
    return c;
  }
  dash.draw('inscards', el => {
    el.replaceChildren();
    const s = rowsWithTopic();
    if (s.status !== 'ok') { el.textContent = s.status === 'error' ? 'לא ניתן לטעון את הפוליסות' : '—'; return; }
    const ds = docs();
    const shown = ['health', 'life', 'home', 'car', 'biz', 'travel', 'other'];
    const extra = []; // נושאים שיש בהם רק מסמכים (נסיעות, כללי) – מקובצים בסוף
    shown.forEach(id => {
      const t = TOPICS.find(x => x.id === id);
      const items = s.data.filter(x => x.t.id === id);
      const db = docsBlock(t.doc, ds);
      if (!items.length) { if (db) extra.push({ t, db }); return; }
      const g = mk('div', 'insgroup c-' + (t.cls || t.icon));
      g.id = 'ins-' + id; g.dataset.sub = t.short || t.label; g.dataset.subColor = '--' + (t.cls || t.icon);
      const h = mk('h3');
      h.append(fmIcon(t.icon, false, t.cls || t.icon), mk('span', 'ht', t.label));
      const sm = sums(items);
      const meta = mk('div', 'gm');
      const cnt = items.filter(x => x.st !== 'off').length;
      if (items.length) meta.append(mk('span', 'pill', cnt + (cnt === 1 ? ' פוליסה' : ' פוליסות')));
      if (sm.now || sm.after || sm.unknown.length) {
        const txt = sm.now === sm.after && !sm.unknown.length ? fm(sm.now) + ' ₪ בחודש'
          : 'היום ' + fm(sm.now) + ' ₪ · אחרי המעבר ' + (sm.unknown.length ? (sm.after ? fm(sm.after) + ' ₪ + ' : '') + 'מחיר חדש שעוד לא ידוע' : fm(sm.after) + ' ₪ בחודש');
        meta.append(mk('span', 'gcost', txt));
      }
      g.append(h, meta);
      if (items.length) {
        const order = { active: 0, new: 1, ending: 2, off: 3 };
        const live = items.filter(x => x.st !== 'off').sort((a, b) => order[a.st] - order[b.st]);
        const off = items.filter(x => x.st === 'off');
        const cards = mk('div', 'inscards'); live.forEach(x => cards.append(card(x))); g.append(cards);
        if (off.length) {
          const det = mk('details', 'more-d offs');
          const su = mk('summary'); su.append(mk('span', null, 'פוליסות שבוטלו (' + off.length + ')'), mk('i', 'chev')); det.append(su);
          const c2 = mk('div', 'inscards'); off.forEach(x => c2.append(card(x))); det.append(c2); g.append(det);
        }
      }
      if (db) g.append(db);
      el.append(g);
    });
    if (extra.length) {
      const g = mk('div', 'insgroup c-doc'); g.id = 'ins-extra'; g.dataset.sub = 'מסמכים נוספים';
      const h = mk('h3'); h.append(fmIcon('doc', false, 'doc'), mk('span', 'ht', 'מסמכים נוספים')); g.append(h);
      extra.forEach(e => { const sub = mk('div', 'docs-st', e.t.label); e.db.querySelector('.docs-h').replaceWith(sub); g.append(e.db); });
      el.append(g);
    }
    const root = ds.find(d => docTopic(d) === '00' && /folders\//.test(String(d.url || '')));
    const url = root ? root.url : (window.APP_CONFIG || {}).docsFolder;
    const link = document.getElementById('insfolder');
    if (link) { if (/^https:\/\/drive\.google\.com\//.test(String(url || ''))) { link.href = url; link.hidden = false; } else link.hidden = true; }
  });
})();
