// עדכון אוטומטי: אתר שנשמר למסך הבית באייפון לא נטען מחדש לבד.
// בכל פתיחה, ובכל חזרה לאפליקציה, בודקים אם יש גרסה חדשה בשרת, ואם כן טוענים אותה.
(function () {
  const meta = document.querySelector('meta[name="app-version"]');
  const current = meta ? meta.content : '';
  let last = 0;
  async function check() {
    if (Date.now() - last < 30000) return;
    last = Date.now();
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return;
      const { v } = await r.json();
      const tried = new URLSearchParams(location.search).get('u');
      if (v && v !== current && tried !== v) {
        // כתובת חדשה כדי לעקוף את המטמון של הדף עצמו
        location.replace(location.pathname + '?u=' + encodeURIComponent(v) + location.hash);
      }
    } catch (e) { /* בלי רשת: ממשיכים עם מה שיש */ }
  }
  check();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  window.addEventListener('pageshow', e => { if (e.persisted) check(); });
})();
