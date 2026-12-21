// הכנסות, תלוש משכורת ומשיכות מחיסכון
(function () {
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || getComputedStyle(document.querySelector('.fm')).getPropertyValue(n).trim();
  const num = v => +v || 0;
  const fail = (el, s, word) => {
    if (s.status === 'error') { el.textContent = 'לא ניתן לטעון את ' + word; return true; }
    if (s.status !== 'ok') { el.textContent = '—'; return true; }
    return false;
  };
  const mlong = m => { const [yy, mm] = String(m).split('-'); return mm + '/' + yy.slice(2); };

  // סיכומים לכותרת הלשונית
  dash.calc('incsum', {
    inputs: ['income'],
    fn: (income) => {
      const full = income.filter(r => !r.forecast || r.forecast === 'FALSE');
      return [{ regular: Math.round(d3.mean(full, r => num(r.salary) + num(r.child))) }];
    }
  });
  const put = (name, field, fmt) => dash.draw(name, el => {
    const t = dash.data('incsum');
    if (t.status !== 'loading') el.classList.remove('dash-skeleton');
    el.textContent = t.status === 'ok' && t.data[0] ? (fmt || fmNum)(t.data[0][field]) : '—';
  });
  put('i_regular', 'regular');

  // הכנסות לפי חודש: הציר מהישן (שמאל) לחדש (ימין)
  const KEYS = ['salary', 'child', 'miluim', 'other'];
  const NAMES = ['משכורת נטו', 'קצבת ילדים', 'מילואים', 'אחר (ביט, העברות, מזומן)'];
  const COLS = ['--money', '--savings', '--car', '--doc'];
  dash.draw('incchart', el => {
    const s = dash.data('income'); el.replaceChildren(); if (fail(el, s, 'ההכנסות')) return;
    const data = s.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)));
    const W = el.clientWidth || 320, H = 260, top = 26, bot = 30, side = 6;
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'הכנסות לפי חודש');
    const x = d3.scaleBand().domain(data.map(d => d.month)).range([side, W - side]).paddingInner(0.28).paddingOuter(0.1);
    const tot = d => d3.sum(KEYS, k => num(d[k]));
    const max = d3.max(data, tot) || 1;
    const y = d3.scaleLinear().domain([0, max * 1.12]).range([H - bot, top]);
    const bw = x.bandwidth();
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
    y.ticks(4).slice(1).forEach(t => svg.append('line').attr('x1', side).attr('x2', W - side).attr('y1', y(t)).attr('y2', y(t)).style('stroke', 'var(--cds-chart-grid)'));
    data.forEach((d, i) => {
      let acc = 0;
      KEYS.forEach((k, j) => {
        const v = num(d[k]); if (v <= 0) return;
        svg.append('rect').attr('x', x(d.month)).attr('width', bw).attr('y', y(acc + v)).attr('height', Math.max(0, y(acc) - y(acc + v)))
          .style('fill', css(COLS[j])).attr('rx', Math.min(4, bw / 4)); acc += v;
      });
      const every = bw >= 26 ? 1 : 2;
      if (bw >= 30 || i === 0 || i === data.length - 1)
        svg.append('text').attr('class', 'tot').attr('x', x(d.month) + bw / 2).attr('y', y(acc) - 6).attr('text-anchor', 'middle').text(bw >= 34 ? fmNum(acc) : fmShort(acc));
      if (i % every === 0) svg.append('text').attr('x', x(d.month) + bw / 2).attr('y', H - bot + 16).attr('text-anchor', 'middle').text(mlong(d.month));
      svg.append('rect').attr('x', x(d.month) - x.step() * x.paddingInner() / 2).attr('width', x.step()).attr('y', top).attr('height', H - bot - top).attr('fill', 'transparent')
        .on('pointermove', ev => {
          const r = el.getBoundingClientRect();
          tip.textContent = mlong(d.month) + '\nסה״כ: ' + fmNum(tot(d)) + ' ₪' + KEYS.map((k, j) => '\n' + NAMES[j] + ': ' + fmNum(num(d[k])) + ' ₪').join('') +
            (num(d.savings_draw) ? '\nמשיכה מחיסכון (לא הכנסה): ' + fmNum(num(d.savings_draw)) + ' ₪' : '') + (d.note ? '\n' + d.note : '');
          tip.hidden = false;
          const tx = Math.min(Math.max(8, ev.clientX - r.left + 12), Math.max(8, r.width - 230));
          tip.style.left = tx + 'px'; tip.style.top = Math.max(0, ev.clientY - r.top - 20) + 'px';
        })
        .on('pointerleave', () => tip.hidden = true);
    });
    svg.append('line').attr('x1', side).attr('x2', W - side).attr('y1', y(0)).attr('y2', y(0)).style('stroke', 'var(--cds-chart-axis)');
    el.append(tip);
  });
  dash.draw('inclegend', el => {
    el.replaceChildren();
    NAMES.forEach((n, j) => { const s = document.createElement('span'); const i = document.createElement('i'); i.className = 'sw'; i.style.background = 'var(' + COLS[j] + ')'; s.append(i, document.createTextNode(n)); el.append(s); });
  });

  // משיכות מחיסכון לפי חודש
  dash.draw('incdraws', el => {
    const s = dash.data('income'); el.replaceChildren(); if (fail(el, s, 'המשיכות'))return;
    s.data.filter(r => num(r.savings_draw) > 0).sort((a, b) => String(a.month).localeCompare(String(b.month))).forEach(r => {
      const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = mlong(r.month);
      const b = document.createElement('span'); b.textContent = fmNum(num(r.savings_draw)) + ' ₪'; li.append(a, b); el.append(li);
    });
  });

  // תלוש משכורת
  const KIND = { gross: 'ברוטו', deduct: 'ניכויים', net: 'נטו', employer: 'הפרשות המעסיק (לא נכנסות לעו״ש)', benefit: 'שווי' };
  dash.draw('payslip', el => {
    const s = dash.data('payslip'); el.replaceChildren(); if (fail(el, s, 'התלוש')) return;
    ['gross', 'deduct', 'net', 'employer', 'benefit'].forEach(k => {
      const rows = s.data.filter(r => r.kind === k); if (!rows.length) return;
      const h = document.createElement('div'); h.className = 'kl'; h.style.marginTop = 'var(--cds-gap-sm)';
      const sum = d3.sum(rows, r => num(r.amount));
      h.textContent = KIND[k] + (rows.length > 1 ? ' · ' + fmNum(sum) + ' ₪' : '');
      const ul = document.createElement('ul'); ul.className = 'mlist';
      rows.forEach(r => {
        const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = r.item;
        const b = document.createElement('span'); b.textContent = (k === 'deduct' ? '−' : '') + fmNum(num(r.amount)) + ' ₪';
        if (k === 'net') { a.style.fontWeight = b.style.fontWeight = '700'; }
        li.append(a, b); ul.append(li);
      });
      el.append(h, ul);
    });
  });

})();
