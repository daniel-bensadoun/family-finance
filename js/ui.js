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
