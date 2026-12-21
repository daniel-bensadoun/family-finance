// כניסה עם Google וטעינת הנתונים מהגיליון הפרטי.
// הטוקן נשמר רק בזיכרון של הדף (לא ב-localStorage ולא בעוגיות) ונמחק בסגירה או ביציאה.
(function () {
  const cfg = window.APP_CONFIG;
  const SCOPES = 'openid email https://www.googleapis.com/auth/spreadsheets.readonly';
  const $ = id => document.getElementById(id);
  let token = null, client = null, expiryTimer = null;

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
    b.disabled = true; b.classList.add('busy');
    try {
      await loadData();
      const now = new Date();
      toast('הנתונים עודכנו (' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ')');
    } catch (e) {
      if (e.status === 401) { signOut('expired'); return; }
      toast('לא הצלחתי לרענן. בדוק חיבור ונסה שוב.');
    } finally {
      b.disabled = false; b.classList.remove('busy');
    }
  }

  async function afterToken(resp) {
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
      msg('טוען נתונים…');
      $('who').textContent = me.email;
      show('app');
      try { await loadData(); } catch (err) { show('gate'); throw err; }
      const secs = Math.max(60, (+resp.expires_in || 3600) - 60);
      expiryTimer = setTimeout(() => signOut('expired'), secs * 1000);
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
  }

  $('signin').addEventListener('click', () => { if (!client) return; busy(true); msg(''); client.requestAccessToken(); });
  $('signout').addEventListener('click', () => signOut('1'));
  $('refresh').addEventListener('click', refresh);
  show('gate');
  init();
})();
