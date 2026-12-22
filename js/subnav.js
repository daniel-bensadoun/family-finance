// ניווט בתוך כל דף: פס כפתורים דביק שנבנה מהחלקים המסומנים ב-data-sub, ומסמן את החלק שמוצג כרגע.
(function () {
  const fm = document.querySelector('.fm');
  if (!fm) return;
  const panels = [...fm.querySelectorAll('[data-tabpanel]')];
  // אזור החשבון (משתמש, רענון, יציאה): בתחתית התפריט הצדדי במחשב, ובתפריט "עוד" בטלפון. אין שורה עליונה.
  (function () {
    const a = document.getElementById('acct'), side = fm.querySelector('.sidenav'), sheet = fm.querySelector('.sheet-panel');
    if (!a || !side || !sheet) return;
    const mq = matchMedia('(min-width:900px)');
    const place = () => (mq.matches ? side : sheet).append(a);
    place(); mq.addEventListener('change', place);
    // עיגול עם האות הראשונה של המייל; המייל המלא מופיע כשמעבירים עכבר
    const who = document.getElementById('who');
    if (who) { const upd = () => { const t = who.textContent.trim(); who.title = t; who.dataset.initial = (t || '?').charAt(0).toUpperCase(); };
      upd(); new MutationObserver(upd).observe(who, { childList: true, characterData: true, subtree: true }); }
  })();
  function offset(nav) {
    return (nav ? nav.getBoundingClientRect().height : 48) + 8;
  }
  function items(sec) {
    return [...sec.querySelectorAll('[data-sub]')].filter(e => !e.hidden && e.getClientRects().length);
  }
  function build(sec) {
    if (sec.hidden) return;
    let nav = sec.querySelector(':scope > .subnav');
    const its = items(sec);
    if (its.length < 2) { if (nav) nav.remove(); return; }
    const key = its.map(e => e.dataset.sub).join('|');
    if (nav && nav.dataset.key === key) { spy(); return; }
    if (!nav) { nav = document.createElement('nav'); nav.className = 'subnav'; nav.setAttribute('aria-label', 'חלקים בדף'); sec.prepend(nav); }
    nav.dataset.key = key; nav.replaceChildren();
    its.forEach((e, i) => {
      if (!e.id) e.id = 'sub-' + sec.id + '-' + i;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sn'; b.dataset.target = e.id;
      if (e.dataset.subColor) b.style.setProperty('--c', 'var(' + e.dataset.subColor + ')');
      b.textContent = e.dataset.sub;
      b.addEventListener('click', () => {
        const y = e.getBoundingClientRect().top + window.scrollY - offset(nav) + 4;
        lock = Date.now() + 700; mark(nav, e.id);
        window.scrollTo({ top: Math.max(0, y), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
      nav.append(b);
    });
    spy();
  }
  let lock = 0;
  function mark(nav, id) {
    nav.querySelectorAll('.sn').forEach(b => {
      const on = b.dataset.target === id;
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      if (on) { // להביא את הכפתור לתוך הפס בלי לגלול את הדף
        const nr = nav.getBoundingClientRect(), br = b.getBoundingClientRect();
        if (br.left < nr.left || br.right > nr.right) nav.scrollLeft += (br.left + br.width / 2) - (nr.left + nr.width / 2);
      }
    });
  }
  function spy() {
    if (Date.now() < lock) return;
    const sec = panels.find(p => !p.hidden); if (!sec) return;
    const nav = sec.querySelector(':scope > .subnav'); if (!nav) return;
    const its = items(sec); if (!its.length) return;
    const line = offset(nav) + 12;
    let cur = its[0];
    its.forEach(e => { if (e.getBoundingClientRect().top <= line) cur = e; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = its[its.length - 1];
    mark(nav, cur.id);
  }
  let t = null;
  function soon() { clearTimeout(t); t = setTimeout(() => panels.forEach(build), 120); }
  new MutationObserver(soon).observe(fm.querySelector('.main') || fm, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  window.addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  window.addEventListener('resize', soon);
  soon();
})();
