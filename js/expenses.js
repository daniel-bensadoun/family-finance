// כל ההוצאות: כרטיסי אשראי (לפי חודש ההוצאה) + כל מה שיורד ישירות מהעו"ש (לפי מועד החיוב)
(function () {
  const num = v => +v || 0;
  const css = n => getComputedStyle(document.querySelector('.fm') || document.documentElement).getPropertyValue(n).trim();
  const mlong = m => { const [yy, mm] = String(m).split('-'); return mm + '/' + yy.slice(2); };
  const KEYS = ['card', 'mortgage', 'mom_mortgage', 'loan', 'hesed', 'kupah', 'bankfees', 'smalltx'];
  const NAMES = ['כרטיסי אשראי', 'המשכנתא שלנו (לאומי)', 'המשכנתא של אמא (טפחות)', 'הלוואת רכב', 'מעון התאומים (חסד ואמת)', 'קופות חולים', 'ריבית ועמלות בנק', 'העברות קטנות ומזומן'];
  const COLS = ['--spend', '--loan', '--life', '--car', '--doc', '--health', '--bad', '--savings'];
  const FULL = m => m >= '2025-12' && m <= '2026-11';
  const total = d => d3.sum(KEYS, k => num(d[k]));
  const sorted = s => s.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month)));
  const fail = (el, s) => { if (s.status === 'error') { el.textContent = 'לא ניתן לטעון את ההוצאות'; return true; } if (s.status !== 'ok') { el.textContent = '—'; return true; } return false; };

  dash.calc('outsum', {
    inputs: ['outflow'],
    fn: rows => {
      const full = rows.filter(r => FULL(r.month));
      const by = {}; KEYS.forEach(k => by[k] = Math.round(d3.mean(full, r => num(r[k])) || 0));
      return [Object.assign({ avg: Math.round(d3.mean(full, total) || 0), big: Math.round(d3.sum(full, r => num(r.bigtx))) }, by)];
    }
  });
  dash.draw('o_avg', el => { const t = dash.data('outsum'); if (t.status !== 'loading') el.classList.remove('dash-skeleton'); el.textContent = t.status === 'ok' && t.data[0] ? fmNum(t.data[0].avg) : '—'; });
  dash.draw('o_big', el => { const t = dash.data('outsum'); el.textContent = t.status === 'ok' && t.data[0] ? fmNum(t.data[0].big) : '—'; });

  dash.draw('outlegend', el => {
    el.replaceChildren();
    NAMES.forEach((n, j) => { const s = document.createElement('span'); const i = document.createElement('i'); i.className = 'sw'; i.style.background = 'var(' + COLS[j] + ')'; s.append(i, document.createTextNode(n)); el.append(s); });
  });

  // עמודות לפי חודש: מהישן (שמאל) לחדש (ימין)
  dash.draw('outchart', el => {
    const s = dash.data('outflow'); el.replaceChildren(); if (fail(el, s)) return;
    const data = sorted(s);
    const W = el.clientWidth || 320, H = 280, top = 26, bot = 30, side = 6;
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('height', H).attr('role', 'img').attr('aria-label', 'כל ההוצאות לפי חודש');
    const x = d3.scaleBand().domain(data.map(d => d.month)).range([side, W - side]).paddingInner(0.28).paddingOuter(0.1);
    const inc = dash.data('income'); const ir = inc.status === 'ok' ? inc.data.slice().sort((a, b) => String(a.month).localeCompare(String(b.month))).slice(-3) : [];
    const regInc = ir.length ? ir.reduce((a, r) => a + num(r.salary) + num(r.child), 0) / ir.length : 0;
    const isFc = d => d.forecast === true || d.forecast === 'TRUE';
    const y = d3.scaleLinear().domain([0, Math.max(d3.max(data, total) || 1, regInc) * 1.12]).range([H - bot, top]);
    const bw = x.bandwidth();
    const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
    y.ticks(4).slice(1).forEach(t => svg.append('line').attr('x1', side).attr('x2', W - side).attr('y1', y(t)).attr('y2', y(t)).style('stroke', 'var(--cds-chart-grid)'));
    data.forEach((d, i) => {
      let acc = 0;
      KEYS.forEach((k, j) => {
        const v = num(d[k]); if (v <= 0) return;
        svg.append('rect').attr('x', x(d.month)).attr('width', bw).attr('y', y(acc + v)).attr('height', Math.max(0, y(acc) - y(acc + v))).style('fill', css(COLS[j])).style('opacity', isFc(d) ? 0.5 : 1);
        acc += v;
      });
      if (isFc(d)) {
        svg.append('rect').attr('x', x(d.month) + .5).attr('width', bw - 1).attr('y', y(acc)).attr('height', Math.max(0, y(0) - y(acc))).style('fill', 'none').style('stroke', 'var(--ink)').style('stroke-dasharray', '3 3').style('opacity', .6);
        svg.append('text').attr('class', 'fc').attr('x', i === data.length - 1 ? x(d.month) + bw : x(d.month) + bw / 2).attr('y', y(acc) - 20).attr('text-anchor', i === data.length - 1 ? 'end' : 'middle').text('לא סופי');
      }
      if (bw >= 30 || i === 0 || i === data.length - 1)
        svg.append('text').attr('class', 'tot').attr('x', x(d.month) + bw / 2).attr('y', y(acc) - 6).attr('text-anchor', 'middle').text(bw >= 34 ? fmNum(acc) : fmShort(acc));
      if (bw >= 26 || i % 2 === 0) svg.append('text').attr('x', x(d.month) + bw / 2).attr('y', H - bot + 16).attr('text-anchor', 'middle').text(mlong(d.month));
      svg.append('rect').attr('x', x(d.month) - x.step() * x.paddingInner() / 2).attr('width', x.step()).attr('y', top).attr('height', H - bot - top).attr('fill', 'transparent')
        .on('pointermove', ev => {
          const r = el.getBoundingClientRect();
          tip.textContent = mlong(d.month) + '\nסה״כ: ' + fmNum(total(d)) + ' ₪' +
            KEYS.map((k, j) => num(d[k]) ? '\n' + NAMES[j] + ': ' + fmNum(num(d[k])) + ' ₪' : '').join('') +
            (num(d.bigtx) ? '\nהעברות גדולות (לא בגרף): ' + fmNum(num(d.bigtx)) + ' ₪' : '') + (d.note ? '\n' + d.note : '');
          tip.hidden = false;
          tip.style.left = Math.min(Math.max(8, ev.clientX - r.left + 12), Math.max(8, r.width - 240)) + 'px';
          tip.style.top = Math.max(0, ev.clientY - r.top - 20) + 'px';
        })
        .on('pointerleave', () => tip.hidden = true);
    });
    svg.append('line').attr('x1', side).attr('x2', W - side).attr('y1', y(0)).attr('y2', y(0)).style('stroke', 'var(--cds-chart-axis)');
    if (regInc) {
      svg.append('line').attr('class', 'incline').attr('x1', side).attr('x2', W - side).attr('y1', y(regInc)).attr('y2', y(regInc));
      const lab = svg.append('g').attr('class', 'inclab');
      const t = lab.append('text').attr('x', side + 6).attr('y', y(regInc) - 6).text('הכנסה קבועה ' + fmNum(regInc) + ' ₪');
      const bb = t.node().getBBox(); lab.insert('rect', 'text').attr('x', bb.x - 4).attr('y', bb.y - 2).attr('width', bb.width + 8).attr('height', bb.height + 4).attr('rx', 4);
    }
    el.append(tip);
  });

  // ממוצע חודשי לפי סוג
  dash.draw('outparts', el => {
    const t = dash.data('outsum'); el.replaceChildren(); if (t.status !== 'ok' || !t.data[0]) { el.textContent = '—'; return; }
    const r = t.data[0];
    KEYS.map((k, j) => ({ n: NAMES[j], v: r[k], c: COLS[j] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).forEach(x => {
      const li = document.createElement('li'); const a = document.createElement('span'); const i = document.createElement('i'); i.className = 'sw'; i.style.background = 'var(' + x.c + ')';
      i.style.display = 'inline-block'; i.style.width = i.style.height = '10px'; i.style.borderRadius = '3px'; i.style.marginInlineEnd = '6px';
      a.append(i, document.createTextNode(x.n));
      const b = document.createElement('span'); b.textContent = fmNum(x.v) + ' ₪'; li.append(a, b); el.append(li);
    });
  });

  // העברות חד-פעמיות גדולות
  dash.draw('outbig', el => {
    const s = dash.data('outflow'); el.replaceChildren(); if (fail(el, s)) return;
    sorted(s).filter(r => num(r.bigtx) > 0).forEach(r => {
      const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = mlong(r.month) + (r.note ? ' · ' + r.note : '');
      const b = document.createElement('span'); b.textContent = fmNum(num(r.bigtx)) + ' ₪'; li.append(a, b); el.append(li);
    });
  });
})();
