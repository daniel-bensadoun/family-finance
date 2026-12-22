// כניסה עם Google וטעינת הנתונים מהגיליון הפרטי.
// "זכור אותי": אחרי כניסה נשמר בדפדפן רק המייל ותאריך תפוגה (24 שעות), בלי טוקן ובלי נתונים.
// הטוקן עצמו (תקף עד שעה) נשמר רק ב-sessionStorage של הכרטיסייה, כדי שרענון הדף לא ידרוש כניסה מחדש.
(function () {
  const cfg = window.APP_CONFIG;
  const SCOPES = 'openid email https://www.googleapis.com/auth/spreadsheets.readonly';
  const $ = id => document.getElementById(id);
  let token = null, client = null, expiryTimer = null, renewing = false;
  const REM = 'ff_remember', TOK = 'ff_token', DAY = 24 * 3600 * 1000;
  const store = {
    get(k, where) { try { const v = JSON.parse(where.getItem(k) || 'null'); return v; } catch (e) { return null; } },
    set(k, v, where) { try { where.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k, where) { try { where.removeItem(k); } catch (e) {} }
  };
  function remembered() {
    const r = store.get(REM, localStorage);
    return r && r.until > Date.now() && cfg.allowedEmails.map(e => e.toLowerCase()).includes(String(r.email).toLowerCase()) ? r : null;
  }
  function savedToken() {
    const t = store.get(TOK, sessionStorage);
    return t && t.exp > Date.now() + 60000 ? t : null;
  }

  function show(view) {
    $('gate').hidden = view === 'app';
    $('app').hidden = view !== 'app';
  }
  function msg(text, isError) {
    const m = $('gate-msg');
    m.textContent = text || '';
    m.classList.toggle('err', !!isError);
  }
  function busy(on) { $('signin').disabled = on; $('signin').classList.toggle('busy', on); }

  function signOut(reason) {
    if (token && window.google && google.accounts) { try { google.accounts.oauth2.revoke(token, () => {}); } catch (e) {} }
    token = null; clearTimeout(expiryTimer);
    store.del(TOK, sessionStorage);
    if (reason !== 'expired') store.del(REM, localStorage);
    location.replace(location.pathname + (reason ? '?out=' + reason : ''));
  }

  async function api(url) {
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
    if (!r.ok) { const e = new Error('http ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }

  function toRows(values) {
    if (!values || !values.length) return [];
    const head = values[0];
    return values.slice(1).filter(r => r.some(v => v !== '' && v != null)).map(r => {
      const o = {};
      head.forEach((k, i) => { const v = r[i]; o[k] = (v === '' || v === undefined) ? null : v; });
      return o;
    });
  }

  async function loadData() {
    const qs = cfg.datasets.map(n => 'ranges=' + encodeURIComponent(n)).join('&');
    const res = await api('https://sheets.googleapis.com/v4/spreadsheets/' + cfg.sheetId +
      '/values:batchGet?' + qs + '&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING');
    const rows = {};
    (res.valueRanges || []).forEach((vr, i) => { rows[cfg.datasets[i]] = toRows(vr.values); });
    // לשוניות רשות: כל אחת בבקשה משלה, כדי שלשונית שעוד לא נוצרה לא תפיל את כל הטעינה
    await Promise.all((cfg.optionalDatasets || []).map(async n => {
      try {
        const r = await api('https://sheets.googleapis.com/v4/spreadsheets/' + cfg.sheetId + '/values:batchGet?ranges=' +
          encodeURIComponent(n) + '&valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING');
        rows[n] = toRows(((r.valueRanges || [])[0] || {}).values);
      } catch (e) { rows[n] = []; }
    }));
    dash.load(rows);
  }

  let toastTimer = null;
  function toast(text) {
    const t = $('toast'); t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  async function refresh() {
    const b = $('refresh');
    if (b.disabled) return;
    if (!token) { renew(); return; }
    b.disabled = true; b.classList.add('busy');
    try {
      await loadData();
      const now = new Date();
      toast('הנתונים עודכנו (' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ')');
    } catch (e) {
      if (e.status === 401) { tokenExpired(); return; }
      toast('לא הצלחתי לרענן. בדוק חיבור ונסה שוב.');
    } finally {
      b.disabled = false; b.classList.remove('busy');
    }
  }

  async function start(email, exp) {
    msg('טוען נתונים…');
    $('who').textContent = email;
    show('app');
    try { await loadData(); } catch (err) { show('gate'); throw err; }
    store.set(TOK, { token, exp, email }, sessionStorage);
    store.set(REM, { email, until: Date.now() + DAY }, localStorage);
    clearTimeout(expiryTimer);
    expiryTimer = setTimeout(tokenExpired, Math.max(30000, exp - Date.now() - 60000));
  }

  // החיבור לגוגל פג (שעה): אם עדיין בתוך 24 השעות, ממשיכים בלחיצה אחת
  function tokenExpired() {
    token = null; store.del(TOK, sessionStorage); clearTimeout(expiryTimer);
    if (!remembered()) { signOut('expired'); return; }
    toast('החיבור לגוגל מתחדש כל שעה. לחיצה על רענון תחדש אותו.');
  }
  function renew() {
    if (!client || renewing) return;
    renewing = true; $('refresh').classList.add('busy');
    client.requestAccessToken({ prompt: '' });
  }

  async function afterToken(resp) {
    const wasRenew = renewing; renewing = false; $('refresh').classList.remove('busy');
    if (wasRenew && !resp.error && token === null && $('gate').hidden) {
      token = resp.access_token;
      try { await loadData(); toast('הנתונים עודכנו'); const exp = Date.now() + (+resp.expires_in || 3600) * 1000;
        const r = remembered(); store.set(TOK, { token, exp, email: r ? r.email : '' }, sessionStorage);
        if (r) store.set(REM, { email: r.email, until: Date.now() + DAY }, localStorage);
        clearTimeout(expiryTimer); expiryTimer = setTimeout(tokenExpired, Math.max(30000, exp - Date.now() - 60000)); }
      catch (e) { signOut('expired'); }
      return;
    }
    if (resp.error) { busy(false); msg('הכניסה בוטלה או נכשלה. נסה שוב.', true); return; }
    if (!google.accounts.oauth2.hasGrantedAllScopes(resp, 'https://www.googleapis.com/auth/spreadsheets.readonly')) {
      busy(false); msg('צריך לאשר גישת קריאה לגיליון כדי לראות את הנתונים.', true); return;
    }
    token = resp.access_token;
    try {
      const me = await api('https://openidconnect.googleapis.com/v1/userinfo');
      const email = String(me.email || '').toLowerCase();
      if (!me.email_verified || !cfg.allowedEmails.map(e => e.toLowerCase()).includes(email)) {
        try { google.accounts.oauth2.revoke(token, () => {}); } catch (e) {}
        token = null; busy(false);
        msg('לחשבון ' + (me.email || 'הזה') + ' אין גישה לדאשבורד.', true);
        return;
      }
      const exp = Date.now() + (+resp.expires_in || 3600) * 1000;
      await start(me.email, exp);
    } catch (e) {
      console.error(e);
      token = null; busy(false);
      msg(e.status === 403 || e.status === 404
        ? 'לחשבון הזה אין הרשאה לגיליון הנתונים.'
        : 'לא הצלחתי לטעון את הנתונים. בדוק חיבור ונסה שוב.', true);
    }
  }

  function init() {
    const q = new URLSearchParams(location.search).get('out');
    if (q === 'expired') msg('החיבור פג אחרי שעה. היכנס שוב.');
    if (q === '1') msg('יצאת מהחשבון.');
    if (!window.google || !google.accounts || !google.accounts.oauth2) { setTimeout(init, 150); return; }
    client = google.accounts.oauth2.initTokenClient({
      client_id: cfg.clientId,
      scope: SCOPES,
      hint: cfg.allowedEmails[0],
      prompt: '',
      callback: afterToken,
      error_callback: () => { busy(false); msg('חלון הכניסה נסגר. נסה שוב.', true); }
    });
    $('signin').disabled = false;
    const r = remembered();
    if (r) {
      $('signin').textContent = 'המשך כ-' + r.email;
      msg('נכנסת לאחרונה במכשיר הזה. לחיצה אחת ממשיכה.');
    }
  }

  // אותה כרטיסייה, בתוך שעה: ממשיכים בלי לחיצה
  async function resume() {
    const t = savedToken();
    if (!t || !remembered()) return false;
    token = t.token;
    try { await start(t.email, t.exp); return true; }
    catch (e) { token = null; store.del(TOK, sessionStorage); show('gate'); return false; }
  }

  $('signin').addEventListener('click', () => {
    if (!client) return; busy(true); msg('');
    const r = remembered();
    client.requestAccessToken(r ? { prompt: '', login_hint: r.email } : {});
  });
  $('signout').addEventListener('click', () => signOut('1'));
  $('refresh').addEventListener('click', refresh);
  show('gate');
  resume().then(init);
})();
