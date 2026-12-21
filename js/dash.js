// שכבת נתונים קטנה: אותו ממשק שהדאשבורד המקורי השתמש בו (data / calc / draw / params)
(function () {
  const raw = {};          // name -> rows from the sheet
  const calcs = {};        // name -> {inputs, fn}
  const cache = {};        // name -> computed result
  const draws = [];        // [name, fn]
  let params = {};
  let state = 'loading';   // loading | ok | error

  function data(name) {
    if (state !== 'ok') return { status: state, data: null };
    if (name in raw) return { status: 'ok', data: raw[name] };
    if (name in calcs) {
      if (!(name in cache)) {
        const c = calcs[name];
        const ins = c.inputs.map(i => data(i));
        if (ins.some(x => x.status !== 'ok')) return { status: 'error', data: null };
        try { cache[name] = c.fn(...ins.map(x => x.data)); }
        catch (e) { console.error('calc', name, e); return { status: 'error', data: null }; }
      }
      return { status: 'ok', data: cache[name] };
    }
    return { status: 'error', data: null };
  }

  function render() {
    draws.forEach(([name, fn]) => {
      document.querySelectorAll('[data-draw="' + name + '"]').forEach(el => {
        if (el.closest('[data-tabpanel][hidden]')) return; // drawn when its tab opens (needs width)
        try { fn(el); } catch (e) { console.error('draw', name, e); }
      });
    });
  }

  let t = null;
  function schedule() { clearTimeout(t); t = setTimeout(render, 30); }
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; schedule(); } });

  window.dash = {
    data,
    calc(name, def) { calcs[name] = def; },
    draw(name, fn) { draws.push([name, fn]); },
    params() { return params; },
    setParams(p) { params = Object.assign({}, params, p); Object.keys(cache).forEach(k => delete cache[k]); schedule(); },
    setLink(id) { try { history.replaceState(null, '', '#' + id); } catch (e) {} schedule(); },
    load(rows) { Object.assign(raw, rows);
      (rows.notes || []).forEach(n => document.querySelectorAll('[data-note="' + n.id + '"]').forEach(el => { el.textContent = String(n.text || '').replace(/\d{1,2}\/\d{4}\s*[–-]\s*\d{1,2}\/\d{4}/g, m => '\u2066' + m + '\u2069'); })); Object.keys(cache).forEach(k => delete cache[k]); state = 'ok'; render(); },
    fail() { state = 'error'; render(); },
    render
  };
})();
