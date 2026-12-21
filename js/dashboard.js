// הגרפים והטבלאות (מהדאשבורד המקורי)
window.fmNum=d3.format(',.0f');
window.fmShort=v=>Math.abs(v)>=1e6?d3.format('.2f')(v/1e6)+'M':Math.abs(v)>=1e3?d3.format('.1f')(v/1e3).replace(/\.0$/,'')+'K':d3.format(',')(v);
const ICONS={
  car:['M5 17h14','M3 13l2-6h14l2 6v4H3z','C7 17 2','C17 17 2'],
  home:['M3 11l9-7 9 7','M5 10v10h14V10','M10 20v-6h4v6'],
  health:['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z','M9 11h6M12 8v6'],
  life:['M3 12a9 9 0 0 1 18 0z','M12 12v7a2 2 0 0 1-4 0'],
  mortgage:['M3 10l9-6 9 6','M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 21h18'],
  loan:['E12 6 7 3','M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6','M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6'],
  savings:['M3 17l6-6 4 4 8-8','M14 7h7v7'],
  spend:['M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z','M2 10h20M6 15h4'],
  food:['M6 3v8a3 3 0 0 0 6 0V3','M9 3v18','M17 3c-2 2-2 6 0 8v10'],
  plane:['M2 16l20-8-8 12-2-5z','M12 15l-3 3'],
  shirt:['M8 3l4 3 4-3 5 4-3 3v11H6V10L3 7z'],
  bank:['M3 10l9-6 9 6','M5 10v9M19 10v9M3 21h18'],
  phone:['M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z'],
  gift:['M3 9h18v4H3z','M5 13v8h14v-8','M12 9v12','M12 9c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z'],
  bolt:['M13 2L4 14h7l-1 8 9-12h-7z'],
  swap:['M7 7h13l-3-3','M17 17H4l3 3'],
  doc:['M6 3h9l4 4v14H6z','M14 3v5h5']
};
window.fmIcon=(name,small,cls)=>{
  const NS='http://www.w3.org/2000/svg', span=document.createElement('span');
  span.className='ic'+(small?' sm':'')+' c-'+(cls||name);
  const svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
  (ICONS[name]||ICONS.doc).forEach(d=>{let el;
    if(d[0]==='C'){const [x,y,r]=d.slice(1).trim().split(' ');el=document.createElementNS(NS,'circle');el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',r);}
    else if(d[0]==='E'){const [x,y,rx,ry]=d.slice(1).trim().split(' ');el=document.createElementNS(NS,'ellipse');el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('rx',rx);el.setAttribute('ry',ry);}
    else {el=document.createElementNS(NS,'path');el.setAttribute('d',d);}
    svg.append(el);});
  span.append(svg); return span;
};
window.fmCat=t=>{t=String(t||'');
  if(/רכב/.test(t))return 'car';
  if(/דירה|מבנה|תכולה|תכשיט/.test(t))return 'home';
  if(/בריאות|מחלות|תרופות|מדיהו|ניתוח|הידרותרפיה|מכבי/.test(t))return 'health';
  if(/חיים|ריסק/.test(t))return 'life';
  if(/משכנתא|טפחות/.test(t))return 'mortgage';
  if(/הלוואה|הלוואות/.test(t))return 'loan';
  if(/מינוס|חשבון הבנק|כרטיס|הוצאות|מקס/.test(t))return 'spend';
  if(/פנסיה|השתלמות|גמל|חיסכון|ניוד/.test(t))return 'savings';
  return 'doc';};
const SPENDICON={"מזון וסופר":["food","home"],"מסעדות ואוכל בחוץ":["food","spend"],"טיסות ונופש":["plane","car"],"אופנה":["shirt","spend"],"בית וריהוט":["home","home"],"ביטוח רכב":["car","health"],"ביטוח דירה":["home","health"],"ביטוח בריאות":["health","health"],"ביטוח חיים":["doc","health"],"רפואה ופארם":["health","health"],"תרומות":["gift","life"],"הוצאות של מאירים":["gift","life"],"ילדים: גנים וחוגים":["home","life"],"ארנונה ועירייה":["bank","doc"],"אגרות ורשויות":["bank","doc"],"חשמל, מים, גז ואחזקה":["bolt","loan"],"רכב ותחבורה":["car","car"],"תקשורת":["phone","car"],"מכשירים וטלפונים":["phone","spend"],"מנויים ודיגיטל":["phone","life"],"פנאי ובידור":["spend","life"],"טיפוח":["spend","spend"],"ספרים ומתנות":["gift","spend"],"העברות בביט":["swap","savings"],"חשבונות מסחר":["swap","savings"],"חיות מחמד":["home","spend"],"עמלות":["bank","doc"],"לא מזוהה":["doc","doc"],"העסק של ג׳והנה":["doc","savings"]};

dash.calc('totals',{inputs:['savings','loans','payments','alerts'],title:'סיכומים',description:'סכום הצבירות לכל אחד, יתרות ההלוואות, התשלומים הקבועים ומספר הנושאים הדחופים',
  fn:(savings,loans,payments,alerts)=>{
    const s=o=>d3.sum(savings.filter(r=>r.owner===o),r=>+r.balance);
    const daniel=s('דניאל'),johanna=s('ג׳והנה');
    return [{daniel,johanna,total:daniel+johanna,
      loans:d3.sum(loans,r=>+r.balance),
      debt:d3.sum(loans.filter(r=>r.lender==='לאומי למשכנתאות'),r=>+r.balance),
      monthly_out:Math.round(d3.sum(payments.filter(r=>r.category!=='חיסכון'),r=>+r.monthly||0)),
      urgent:alerts.filter(a=>a.level==='דחוף').length}];
  }});
dash.calc('paycat',{inputs:['payments'],title:'תשלומים לפי סוג',description:'סכום התשלומים החודשיים בכל סוג',
  fn:(payments)=>d3.rollups(payments.filter(r=>r.monthly!=null),v=>Math.round(d3.sum(v,r=>+r.monthly)),r=>r.category).map(([category,monthly])=>({category,monthly}))});
dash.calc('cashflow',{inputs:['schedule'],title:'תשלום חודשי לפי חודש',description:'לכל חודש מיולי 2026 עד דצמבר 2027: סכום כל התשלומים הקבועים שפעילים באותו חודש, מחולק להלוואות, לביטוחים ולחשבונות קבועים (ארנונה, ועד בית, חשמל, מים, גז, תקשורת, חוגים, רכב), ומה השתנה לעומת החודש הקודם (תשלום שנגמר, נוסף או עבר לחברה אחרת). מינואר 2027 – תחזית.',
  fn:(schedule)=>{
    const months=[]; for(let y=2026,m=7;y<2027||(y===2027&&m<=12);){months.push(y+'-'+String(m).padStart(2,'0')); m++; if(m>12){m=1;y++;}}
    const split=t=>{const i=t.indexOf(' – ');return i<0?[t,'']:[t.slice(0,i),t.slice(i+3).replace(/\s*\(.*\)\s*/,'')];};
    let prev=null;
    return months.map(month=>{
      const act=schedule.filter(s=>s.start<=month&&s.end>=month);
      const loans=d3.sum(act.filter(s=>s.group==='loans'),s=>+s.monthly), insurance=d3.sum(act.filter(s=>s.group==='insurance'),s=>+s.monthly), bills=d3.sum(act.filter(s=>s.group==='bills'),s=>+s.monthly);
      const why=[];
      if(prev){
        const gone=prev.filter(s=>!act.includes(s)), added=act.filter(s=>!prev.includes(s));
        const keys=[...new Set([...gone,...added].map(s=>s.icon))];
        keys.forEach(k=>{const g=gone.filter(s=>s.icon===k), a=added.filter(s=>s.icon===k);
          const delta=d3.sum(a,s=>+s.monthly)-d3.sum(g,s=>+s.monthly);
          let text;
          if(g.length===1&&a.length===1&&split(g[0].item)[0]===split(a[0].item)[0]) text=split(g[0].item)[0]+': מעבר מ'+split(g[0].item)[1]+' ל'+split(a[0].item)[1]+' ('+fmNum(g[0].monthly)+' ← '+fmNum(a[0].monthly)+' ₪ בחודש)';
          else text=[...g.map(s=>'נגמרו התשלומים: '+s.item.replace(/\s*\(.*\)\s*/,'')),...a.map(s=>'נוסף: '+s.item.replace(/\s*\(.*\)\s*/,''))].join(' · ');
          why.push({text,delta,short:split((g[0]||a[0]).item)[0]});});
      }
      prev=act;
      return {month,loans,insurance,bills,total:loans+insurance+bills,forecast:month>'2026-12',why};});
  }});
dash.calc('cashsum',{inputs:['cashflow'],title:'לפני ואחרי',description:'התשלום החודשי בנובמבר 2026 (לפני השינויים), בדצמבר 2026, בינואר 2027 (אחרי השינויים) והחיסכון',
  fn:(cashflow)=>{const g=m=>(cashflow.find(r=>r.month===m)||{}).total||0;
    const before=g('2026-11'),now=g('2026-12'),next=g('2027-01');
    return [{before,now,next,saved_month:before-next,saved_year:(before-next)*12}];}});
dash.calc('spendsum',{inputs:['spending'],title:'ממוצע הוצאות בכרטיסים',description:'ממוצע ההוצאות החודשיות בכרטיסי מקס ב-12 חודשי הוצאה מלאים (12/2025–11/2026)',
  fn:(spending)=>{const full=spending.filter(r=>r.month>='2025-12'&&r.month<='2026-11'); return [{avg:Math.round(d3.mean(full,r=>+r.total)),year:d3.sum(full,r=>+r.total)}];}});

function numFrom(src,name,field){
  dash.draw(name,el=>{const t=dash.data(src);
    if(t.status!=='loading')el.classList.remove('dash-skeleton');
    el.textContent=t.status==='ok'&&t.data&&t.data[0]?fmNum(t.data[0][field]):'—';});
}
numFrom('totals','t_total','total');numFrom('totals','t_debt','debt');numFrom('totals','t_urgent','urgent');
numFrom('totals','k_daniel','daniel');numFrom('totals','k_johanna','johanna');numFrom('totals','k_debt','loans');
numFrom('spendsum','k_spend','avg');
numFrom('cashsum','f_before','before');numFrom('cashsum','f_next','next');numFrom('cashsum','f_sm','saved_month');numFrom('cashsum','f_sy','saved_year');

function failMsg(el,s,word){ if(s.status==='error'){el.textContent='לא ניתן לטעון את '+word;return true;} if(s.status!=='ok'){el.textContent='—';return true;} return false; }

dash.draw('alerts',el=>{const s=dash.data('alerts'); el.replaceChildren(); if(failMsg(el,s,'הנושאים'))return;
  s.data.forEach((a,i)=>{const d=document.createElement('div');d.className='al';
    const body=document.createElement('div');
    const head=document.createElement('div');
    const lv=document.createElement('span');lv.className='lv '+(a.level==='דחוף'?'u':a.level==='מעקב'?'f':'w');lv.textContent=a.level;
    const b=document.createElement('b');b.textContent=a.title;b.dataset.source='alerts';b.dataset.field='title';b.dataset.row=i;
    head.append(lv,b);
    const p=document.createElement('p');p.textContent=a.detail+' · '+d3.utcFormat('%d/%m/%Y')(new Date(a.date));
    body.append(head,p); d.append(fmIcon(fmCat(a.title+' '+a.detail),true),body); el.append(d);});});

function rows(name,id,cols,fmt,iconCol,iconText){
  dash.draw(name,tb=>{const s=dash.data(id); tb.replaceChildren();
    if(s.status!=='ok'){const tr=tb.insertRow();const td=tr.insertCell();td.colSpan=cols.length;td.textContent=s.status==='error'?'לא ניתן לטעון':'—';return;}
    s.data.forEach(r=>{const tr=tb.insertRow();cols.forEach(c=>{const td=tr.insertCell();const v=r[c];const txt=(fmt&&fmt[c])?fmt[c](v):(v==null?'—':v);
      if(c===iconCol){const w=document.createElement('div');w.className='row';const t=document.createElement('span');t.textContent=txt;w.append(fmIcon(fmCat(iconText(r)),true),t);td.append(w);}
      else td.textContent=txt;});});});
}
const money=v=>v==null?'—':fmNum(v), dt=v=>v?d3.utcFormat('%d/%m/%Y')(new Date(v)):'—';
rows('savings_rows','savings',['owner','type','provider','account','balance','monthly','fee_dep','fee_acc','status'],{balance:money,monthly:money},'type',()=>'חיסכון');
rows('loan_rows','loans',['name','lender','number','original','balance','monthly','rate','end','asof'],{original:money,balance:money,monthly:money,end:dt,asof:dt},'name',r=>r.name);
rows('pay_rows','payments',['item','who','category','monthly','when','asof'],{monthly:money,asof:dt},'item',r=>r.item);

dash.draw('inscards',el=>{const s=dash.data('insurance'); el.replaceChildren(); if(failMsg(el,s,'הפוליסות'))return;
  const groups=[['car','רכב'],['home','דירה'],['health','בריאות'],['life','חיים'],['savings','פנסיה'],['doc','אחר']];
  groups.forEach(([cat,label])=>{
    const items=s.data.map((r,i)=>({r,i})).filter(({r})=>{const c=fmCat(r.kind);return (c==='spend'||c==='mortgage'||c==='loan'?'doc':c)===cat;});
    if(!items.length)return;
    const g=document.createElement('div');g.className='insgroup';
    const h=document.createElement('h3');const ht=document.createElement('span');ht.textContent=label;const cnt=document.createElement('span');cnt.className='pill';cnt.textContent=items.length+' פוליסות';h.append(fmIcon(cat),ht,cnt);
    const cards=document.createElement('div');cards.className='inscards';
    items.forEach(({r,i})=>{const c=document.createElement('div');c.className='card ins c-'+cat;
      const top=document.createElement('div');top.className='top';
      const t=document.createElement('div');t.className='t';t.textContent=r.kind;t.dataset.source='insurance';t.dataset.field='kind';t.dataset.row=i;
      const st=document.createElement('span');st.className='pill '+(/^פעיל$/.test(r.status)?'ok':/ביטול|מוחלף|נדחתה|החלפה|עובר/.test(r.status)?'warn':/חדש|תהליך/.test(r.status)?'new':'');st.textContent=r.status;
      top.append(t,st);
      const m=document.createElement('div');m.className='m';m.textContent=r.company+' · '+r.insured+(r.policy&&r.policy!=='—'?' · '+r.policy:'');
      const p=document.createElement('div');p.className='p';p.textContent=r.premium;p.dataset.source='insurance';p.dataset.field='premium';p.dataset.row=i;
      const pr=document.createElement('div');pr.className='m';pr.textContent=r.period+(r.agent&&r.agent!=='—'?' · '+r.agent:'');
      c.append(top,m,p,pr);
      if(r.note){const n=document.createElement('div');n.className='n';n.textContent=r.note;c.append(n);}
      cards.append(c);});
    g.append(h,cards);el.append(g);});});

function tipper(el){let t=el.querySelector('.tip');if(!t){t=document.createElement('div');t.className='tip';t.hidden=true;el.append(t);}return t;}
function showTip(el,t,ev,text){const r=el.getBoundingClientRect();t.textContent=text;t.hidden=false;
  let x=ev.clientX-r.left+12,y=ev.clientY-r.top+12; const w=t.offsetWidth; if(x+w>r.width)x=Math.max(0,r.width-w); t.style.left=x+'px';t.style.top=y+'px';}
const mlong=m=>{const [yy,mm]=m.split('-');return mm+'/'+yy.slice(2);};
const css=v=>{const root=document.querySelector('.fm');return root?getComputedStyle(root).getPropertyValue(v).trim():'#888';};

function stackedMonths(el,data,keys,colors,names,opts){
  el.replaceChildren(); const W=el.clientWidth||320, H=opts.H||250, top=26, bot=30, side=6;
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img').attr('aria-label',opts.aria);
  const x=d3.scaleBand().domain(data.map(d=>d.month)).range([side,W-side]).paddingInner(0.28).paddingOuter(0.1);
  const max=d3.max(data,d=>d3.sum(keys,k=>+d[k]||0))||1;
  const y=d3.scaleLinear().domain([0,max*1.12]).range([H-bot,top]);
  const bw=x.bandwidth(), tip=tipper(el);
  y.ticks(4).slice(1).forEach(t=>{svg.append('line').attr('x1',side).attr('x2',W-side).attr('y1',y(t)).attr('y2',y(t)).style('stroke','var(--cds-chart-grid)');});
  if(opts.forecastFrom){const fi=data.findIndex(d=>d.month>=opts.forecastFrom); if(fi>0){const xs=x(data[fi].month)-x.step()*x.paddingInner()/2;
    svg.append('rect').attr('x',xs).attr('y',top-6).attr('width',Math.max(0,W-side-xs)).attr('height',H-bot-top+6).style('fill','var(--cds-chart-grid)').style('opacity',0.35).attr('rx',8);
    svg.append('text').attr('x',xs+8).attr('y',top+8).attr('text-anchor','start').text('תחזית');}}
  data.forEach((d,i)=>{let acc=0; const tot=d3.sum(keys,k=>+d[k]||0);
    keys.forEach((k,j)=>{const v=+d[k]||0; if(v<=0)return; const y0=y(acc), y1=y(acc+v);
      svg.append('rect').attr('x',x(d.month)).attr('width',bw).attr('y',y1).attr('height',Math.max(0,y0-y1)).style('fill',colors[j]).attr('rx',Math.min(5,bw/4)); acc+=v;});
    if(opts.mark===d.month)svg.append('rect').attr('x',x(d.month)-3).attr('width',bw+6).attr('y',y(tot)-3).attr('height',y(0)-y(tot)+3).attr('fill','none').style('stroke','var(--color-fg)').style('stroke-width',1.5).attr('rx',6);
    const prev=data[i-1], show=bw>=34||i===0||i===data.length-1||d.month===opts.mark||(opts.showChanges&&prev&&d3.sum(keys,k=>+prev[k]||0)!==tot)||(opts.showMax&&tot===max);
    if(show)svg.append('text').attr('class','tot').attr('x',x(d.month)+bw/2).attr('y',y(tot)-6).attr('text-anchor','middle').text(bw>=34?fmNum(tot):fmShort(tot));
    const every=bw>=26?1:bw>=13?2:3;
    if(i%every===0||d.month===opts.mark)svg.append('text').attr('x',x(d.month)+bw/2).attr('y',H-bot+16).attr('text-anchor','middle').style('font-weight',d.month===opts.mark?'700':null).text(d.month===opts.mark&&opts.markLabel?opts.markLabel:mlong(d.month));
    svg.append('rect').attr('x',x(d.month)-x.step()*x.paddingInner()/2).attr('width',x.step()).attr('y',top).attr('height',H-bot-top).attr('fill','transparent')
      .on('pointermove',ev=>showTip(el,tip,ev,mlong(d.month)+(opts.forecastFrom&&d.month>=opts.forecastFrom?' (תחזית)':'')+'\nסה״כ: '+fmNum(tot)+' ₪'+keys.map((k,j)=>'\n'+names[j]+': '+fmNum(+d[k]||0)+' ₪').join('')))
      .on('pointerleave',()=>tip.hidden=true);});
  svg.append('line').attr('x1',side).attr('x2',W-side).attr('y1',y(0)).attr('y2',y(0)).style('stroke','var(--cds-chart-axis)');
  el.append(tip);
}
function stepChart(el,data,opts){
  el.replaceChildren(); const W=el.clientWidth||320, compact=W<560, H=compact?230:(opts.H||260), top=compact?30:64, bot=34, side=8;
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img').attr('aria-label',opts.aria);
  const n=data.length, x=d3.scaleLinear().domain([0,n]).range([compact?side:side+40,W-side]);
  const lo=d3.min(data,d=>d.total), hi=d3.max(data,d=>d.total), pad=Math.max(300,(hi-lo)*0.6);
  const y=d3.scaleLinear().domain([Math.max(0,lo-pad*1.4),hi+pad*0.5]).range([H-bot,top]);
  const mi=data.findIndex(d=>d.month===opts.mark), fi=data.findIndex(d=>d.forecast), good=css('--color-ok')||css('--mortgage'), base=css('--mortgage');
  y.ticks(4).forEach(t=>{svg.append('line').attr('x1',side).attr('x2',W-side).attr('y1',y(t)).attr('y2',y(t)).style('stroke','var(--cds-chart-grid)');
    if(!compact)svg.append('text').attr('x',side).attr('y',y(t)-4).text(fmNum(t));});
  if(fi>0)svg.append('rect').attr('x',x(fi)).attr('y',top-14).attr('width',x(n)-x(fi)).attr('height',H-bot-top+14).style('fill','var(--cds-chart-grid)').style('opacity',0.4).attr('rx',8);
  if(fi>0)svg.append('text').attr('x',(x(fi)+x(n))/2).attr('y',top-2).attr('text-anchor','middle').text('תחזית');
  const pts=[]; data.forEach((d,i)=>{pts.push([x(i),y(d.total)],[x(i+1),y(d.total)]);});
  const area=d3.area().x(p=>p[0]).y0(y.range()[0]).y1(p=>p[1]);
  svg.append('path').attr('d',area(pts)).style('fill',base).style('opacity',0.12);
  const line=d3.line();
  const cut=(fi>0?fi:n)*2;
  svg.append('path').attr('d',line(pts.slice(0,cut))).attr('fill','none').style('stroke',base).style('stroke-width',3).style('stroke-linejoin','round');
  if(fi>0)svg.append('path').attr('d',line(pts.slice(cut-1))).attr('fill','none').style('stroke',base).style('stroke-width',3).style('stroke-dasharray','6 5');
  // labels at each level change
  data.forEach((d,i)=>{const prev=data[i-1]; if(i===0||prev.total!==d.total){
      const cx=(x(i)+x(Math.min(n,i+ (data.slice(i).findIndex((e,k)=>k>0&&e.total!==d.total)>0?data.slice(i).findIndex((e,k)=>k>0&&e.total!==d.total):n-i))))/2;
      const down=prev&&d.total<prev.total;
      const segW=2*Math.abs(cx-x(i));
      if(!compact||segW>=70)svg.append('text').attr('class','tot').attr('x',Math.max(side+30,Math.min(W-side-30,cx))).attr('y',y(d.total)-10).attr('text-anchor','middle').style('font-size',compact?'13px':'14px').text(fmNum(d.total)+' ₪');
      if(prev&&!compact){const yy=y(Math.max(d.total,prev.total));
        svg.append('text').attr('x',x(i)).attr('y',yy-44).attr('text-anchor','middle').style('fill',down?good:css('--health')).style('font-weight','600').text((down?'▼ ':'▲ ')+fmNum(Math.abs(d.total-prev.total))+' ₪');
        const why=(d.why||[]).map(w=>w.short).join(' + ');
        if(why)svg.append('text').attr('x',x(i)).attr('y',yy-28).attr('text-anchor','middle').attr('direction','rtl').style('fill',down?good:css('--health')).text(why);}
  }});
  if(mi>=0){svg.append('line').attr('x1',x(mi+0.5)).attr('x2',x(mi+0.5)).attr('y1',top-6).attr('y2',H-bot).style('stroke','var(--color-fg)').style('stroke-dasharray','2 3');
    svg.append('circle').attr('cx',x(mi+0.5)).attr('cy',y(data[mi].total)).attr('r',5).style('fill','var(--color-fg)');}
  data.forEach((d,i)=>{ if(i===mi){svg.append('text').attr('x',x(i+0.5)).attr('y',H-bot+18).attr('text-anchor','middle').style('font-weight','700').style('fill','var(--color-fg)').text('היום');return;}
    if(Math.abs(i-mi)<2)return; if((i-mi)%3!==0)return;
    svg.append('text').attr('x',x(i+0.5)).attr('y',H-bot+18).attr('text-anchor','middle').text(mlong(d.month));});
  const tip=tipper(el);
  data.forEach((d,i)=>svg.append('rect').attr('x',x(i)).attr('width',x(i+1)-x(i)).attr('y',top).attr('height',H-bot-top).attr('fill','transparent')
    .on('pointermove',ev=>showTip(el,tip,ev,mlong(d.month)+(d.forecast?' (תחזית)':'')+'\nסה״כ: '+fmNum(d.total)+' ₪\nמשכנתא והלוואות: '+fmNum(d.loans)+' ₪\nביטוחים: '+fmNum(d.insurance)+' ₪\nחשבונות ומנויים: '+fmNum(d.bills)+' ₪'))
    .on('pointerleave',()=>tip.hidden=true));
  el.append(tip);
}
dash.draw('flowchart',el=>{const s=dash.data('cashflow'); if(failMsg(el,s,'התשלומים'))return;
  stepChart(el,s.data,{aria:'סך התשלומים הקבועים בכל חודש, יולי 2026 עד דצמבר 2027',mark:'2026-12',H:310});});
const OVST={'לא אומת':['warn','--color-warn'],'לא בוטל':['warn','--color-bad'],'כפל קיים':['warn','--color-bad'],'לא מוסבר':['warn','--color-warn'],'חפיפה חלקית':['','--doc'],'תקין':['ok','--color-ok']};
const ovStyle=st=>OVST[st]||['new','--car'];
dash.draw('ovsum',el=>{const s=dash.data('overlaps'); el.replaceChildren(); if(s.status!=='ok')return;
  const open=s.data.filter(r=>!['תקין','חפיפה חלקית'].includes(r.status)).length;
  const p=document.createElement('span');p.className='pill '+(open?'warn':'ok');p.textContent=open?open+' נושאים פתוחים':'אין כפל פתוח';
  const q=document.createElement('span');q.className='pill';q.textContent='נבדקו '+s.data.length+' נושאים · 21/12/2026';el.append(p,q);});
dash.draw('overlaps',el=>{const s=dash.data('overlaps'); el.replaceChildren(); if(failMsg(el,s,'הבדיקה'))return;
  s.data.forEach((r,i)=>{const [cls,col]=ovStyle(r.status);const d=document.createElement('div');d.className='ov';d.style.setProperty('--st','var('+col+')');
    const body=document.createElement('div');
    const h=document.createElement('div');h.className='h';const t=document.createElement('b');t.textContent=r.topic;t.dataset.source='overlaps';t.dataset.field='topic';t.dataset.row=i;
    const pl=document.createElement('span');pl.className='pill '+cls;pl.textContent=r.status;h.append(t,pl);
    const vs=document.createElement('div');vs.className='vs';
    const a=document.createElement('div');const al=document.createElement('span');al.className='lbl';al.textContent='ישן / קיים';a.append(al,document.createTextNode(r.old));
    const ar=document.createElement('span');ar.className='arrow';ar.textContent='⟵';
    const b=document.createElement('div');const bl=document.createElement('span');bl.className='lbl';bl.textContent='חדש / מקביל';b.append(bl,document.createTextNode(r.new));
    vs.append(a,ar,b);
    const act=document.createElement('div');act.className='act';act.textContent='מה לעשות: '+r.action;
    body.append(h,vs,act);d.append(fmIcon(r.area,true),body);el.append(d);});});
window.INVTYPES=[['pension','פנסיה','--savings'],['hish','קרנות השתלמות','--car'],['gemel','קופות גמל','--life']];
window.invSel=()=>{const p=(dash.params()||{}).invtypes; const v=Array.isArray(p)?p.filter(t=>INVTYPES.some(k=>k[0]===t)):[]; return v.length?v:INVTYPES.map(k=>k[0]);};
dash.calc('invsum',{inputs:['invgain'],title:'רווח כולל',description:'סכום הרווח המשוער בשקלים של הקופות מהסוגים שנבחרו בסינון (פנסיה, השתלמות, גמל) בשנה, 3 ו-5 שנים',
  fn:(invgain)=>{const sel=invSel(); const g=invgain.filter(r=>sel.includes(r.type));
    return [{g1:d3.sum(g,r=>+r.g1),g3:d3.sum(g,r=>+r.g3),g5:d3.sum(g,r=>+r.g5),balance:d3.sum(g,r=>+r.balance)}];}});
dash.draw('invchips',el=>{el.replaceChildren(); const sel=invSel(), all=sel.length===INVTYPES.length;
  const mk=(label,c,pressed,cls,on)=>{const b=document.createElement('button');b.type='button';b.className='chip'+(cls?' '+cls:'');if(c)b.style.setProperty('--c','var('+c+')');b.setAttribute('aria-pressed',String(pressed));
    const i=document.createElement('i');b.append(i,document.createTextNode(label));b.addEventListener('click',on);el.append(b);};
  mk('הכול',null,all,'all',()=>dash.setParams({invtypes:INVTYPES.map(k=>k[0])}));
  INVTYPES.forEach(([k,l,c])=>mk(l,c,!all&&sel.includes(k),'',()=>{
    let next; if(all) next=[k]; else next=sel.includes(k)?sel.filter(t=>t!==k):[...sel,k];
    if(!next.length) next=INVTYPES.map(t=>t[0]);
    dash.setParams({invtypes:next});}));});
numFrom('invsum','k_g1','g1');numFrom('invsum','k_g3','g3');numFrom('invsum','k_g5','g5');
dash.draw('invgain_rows',tb=>{const s=dash.data('invgain'); tb.replaceChildren();
  if(s.status!=='ok'){const tr=tb.insertRow();const td=tr.insertCell();td.colSpan=8;td.textContent=s.status==='error'?'לא ניתן לטעון':'—';return;}
  const sel=invSel();
  s.data.filter(r=>sel.includes(r.type)).forEach(r=>{const tr=tb.insertRow();tr.dataset.key=r.id;
    const t=INVTYPES.find(k=>k[0]===r.type);
    [['name',r.name],['owner',r.owner],['balance',money(r.balance)],['g1',money(r.g1)],['g3',money(r.g3)],['g5',money(r.g5)],['r1',r.r1+'%'],['r5',r.r5+'%']].forEach(([f,v],i)=>{const td=tr.insertCell();
      if(i===0){const w=document.createElement('div');w.className='row';const dot=document.createElement('span');dot.style.cssText='width:10px;height:10px;border-radius:50%;flex:none;background:var('+t[2]+')';const tx=document.createElement('span');tx.textContent=v;w.append(dot,tx);td.append(w);}
      else td.textContent=v;});});});
dash.draw('invchart',el=>{const s=dash.data('invseries'); if(failMsg(el,s,'הנתונים'))return;
  el.replaceChildren(); const sel=invSel(), keys=INVTYPES.filter(k=>sel.includes(k[0]));
  const data=s.data.map(d=>{const o={month:d.month,value:0,money_in:0};keys.forEach(([k])=>{o[k]=+d[k];o.value+=+d[k];o.money_in+=+d[k+'_in'];});o.gain=o.value-o.money_in;return o;});
  const W=el.clientWidth||320, H=330, top=34, bot=30, L=48, Rr=Math.max(110,Math.min(170,W*0.26));
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img').attr('aria-label','שווי החסכונות לפי סוג ('+keys.map(k=>k[1]).join(', ')+'), 2021–2026, וקו הכסף שהופקד');
  const n=data.length-1, x=d3.scaleLinear().domain([0,n]).range([L,W-Rr]);
  const y=d3.scaleLinear().domain([0,d3.max(data,d=>d.value)*1.1]).nice().range([H-bot,top]);
  y.ticks(4).forEach(t=>{svg.append('line').attr('x1',L).attr('x2',W-Rr).attr('y1',y(t)).attr('y2',y(t)).style('stroke','var(--cds-chart-grid)');svg.append('text').attr('x',L-8).attr('y',y(t)+4).attr('text-anchor','end').text(fmShort(t));});
  const st=d3.stack().keys(keys.map(k=>k[0]))(data);
  st.forEach((layer,j)=>svg.append('path').attr('d',d3.area().x((d,i)=>x(i)).y0(d=>y(d[0])).y1(d=>y(d[1])).curve(d3.curveMonotoneX)(layer)).style('fill',css(keys[j][2])).style('opacity',0.88));
  // top outline + deposits line
  svg.append('path').attr('d',d3.line().x((d,i)=>x(i)).y(d=>y(d.value)).curve(d3.curveMonotoneX)(data)).attr('fill','none').style('stroke','var(--color-fg)').style('stroke-width',1.5).style('opacity',0.6);
  svg.append('path').attr('d',d3.line().x((d,i)=>x(i)).y(d=>y(d.money_in)).curve(d3.curveMonotoneX)(data)).attr('fill','none').style('stroke','var(--color-fg)').style('stroke-width',2).style('stroke-dasharray','6 4');
  // period markers
  [[n-36,'לפני 3 שנים'],[n-12,'לפני שנה']].forEach(([i,l])=>{if(i<=0)return;
    svg.append('line').attr('x1',x(i)).attr('x2',x(i)).attr('y1',top-8).attr('y2',H-bot).style('stroke','var(--cds-chart-axis)').style('stroke-dasharray','2 3');
    svg.append('text').attr('x',x(i)).attr('y',top-14).attr('text-anchor','middle').text(l);});
  data.forEach((d,i)=>{if(d.month.endsWith('-06'))svg.append('text').attr('x',x(i)).attr('y',H-bot+18).attr('text-anchor','middle').text(d.month.slice(0,4));});
  // right margin: total, gain bracket, layer labels with collision avoidance
  const last=data[n], gx=x(n)+10;
  svg.append('text').attr('class','tot').attr('x',gx).attr('y',y(last.value)-10).style('font-size','14px').text(fmNum(last.value)+' ₪');
  svg.append('path').attr('d',`M${gx},${y(last.value)} h6 V${y(last.money_in)} h-6`).attr('fill','none').style('stroke',css('--color-ok')||'#2f9466').style('stroke-width',2);
  svg.append('text').attr('x',gx+12).attr('y',(y(last.value)+y(last.money_in))/2-2).style('fill',css('--color-ok')||'#2f9466').style('font-weight','700').text('רווח');
  svg.append('text').attr('x',gx+12).attr('y',(y(last.value)+y(last.money_in))/2+14).style('fill',css('--color-ok')||'#2f9466').style('font-weight','700').text('+'+fmNum(last.gain)+' ₪');
  const gainLo=(y(last.value)+y(last.money_in))/2+24;
  let labs=st.map((layer,j)=>({j,y:(y(layer[n][0])+y(layer[n][1]))/2,v:layer[n][1]-layer[n][0]}));
  labs.sort((a,b)=>a.y-b.y); let prev=gainLo+16;
  labs.forEach(l=>{l.y=Math.max(l.y,prev);prev=l.y+36;});
  const over=prev-36-(H-bot-6); if(over>0)labs.forEach(l=>{l.y-=over;});
  labs.forEach(l=>{const k=keys[l.j];
    svg.append('rect').attr('x',gx+12).attr('y',l.y-15).attr('width',4).attr('height',30).attr('rx',2).style('fill',css(k[2]));
    svg.append('text').attr('x',gx+22).attr('y',l.y-2).style('fill',css(k[2])).style('font-weight','600').text(k[1]);
    svg.append('text').attr('x',gx+22).attr('y',l.y+13).text(fmNum(l.v)+' ₪');});
  const tip=tipper(el); const hl=svg.append('line').attr('y1',top).attr('y2',H-bot).style('stroke','var(--color-fg)').style('opacity',0);
  svg.append('rect').attr('x',x(0)).attr('y',top).attr('width',x(n)-x(0)).attr('height',H-bot-top).attr('fill','transparent')
    .on('pointermove',ev=>{const r=el.getBoundingClientRect(), px=(ev.clientX-r.left)*(W/r.width); const i=Math.max(0,Math.min(n,Math.round(x.invert(px)))); const d=data[i];
      hl.attr('x1',x(i)).attr('x2',x(i)).style('opacity',0.4);
      showTip(el,tip,ev,mlong(d.month)+keys.map(k=>'\n'+k[1]+': '+fmNum(d[k[0]])+' ₪').join('')+'\nסה״כ: '+fmNum(d.value)+' ₪\nמתוכם הופקד: '+fmNum(d.money_in)+' ₪\nרווח מצטבר: '+fmNum(d.gain)+' ₪');})
    .on('pointerleave',()=>{tip.hidden=true;hl.style('opacity',0);});
  el.append(tip);});
dash.draw('fundmap',el=>{const s=dash.data('fundmap'); el.replaceChildren(); if(failMsg(el,s,'הקופות'))return;
  const sel=invSel(), rows=s.data.filter(r=>sel.includes(r.type)), col=t=>(INVTYPES.find(k=>k[0]===t)||[])[2]||'--doc';
  const pct=v=>v==null?'—':(v>0?'+':'')+v+'%';
  ['דניאל','ג׳והנה'].forEach(owner=>{const mine=rows.filter(r=>r.owner===owner); if(!mine.length)return;
    const total=d3.sum(mine,r=>r.amount);
    const box=document.createElement('div');box.className='person';
    const h=document.createElement('h3');const nm=document.createElement('span');nm.textContent=owner;const amt=document.createElement('span');amt.className='amt';amt.textContent=fmNum(total)+' ₪';h.append(nm,amt);
    const pb=document.createElement('div');pb.className='pbar';
    INVTYPES.forEach(([k,l,c])=>{const v=d3.sum(mine.filter(r=>r.type===k),r=>r.amount);if(!v)return;const i=document.createElement('i');i.style.flex=String(v);i.style.background='var('+c+')';i.title=l+': '+fmNum(v)+' ₪ ('+Math.round(100*v/total)+'%)';pb.append(i);});
    const leg=document.createElement('div');leg.className='legend';leg.style.marginTop='-6px';
    INVTYPES.forEach(([k,l,c])=>{const v=d3.sum(mine.filter(r=>r.type===k),r=>r.amount);if(!v)return;const sp=document.createElement('span');const sw=document.createElement('i');sw.className='sw';sw.style.background='var('+c+')';sp.append(sw,document.createTextNode(l+' '+fmNum(v)+' ₪ · '+Math.round(100*v/total)+'%'));leg.append(sp);});
    const grid=document.createElement('div');grid.className='funds';
    const funds=[...new Set(mine.map(r=>r.fund))].map(f=>mine.filter(r=>r.fund===f)).sort((a,b)=>d3.sum(b,r=>r.amount)-d3.sum(a,r=>r.amount));
    funds.forEach(tr=>{const f=tr[0], ft=d3.sum(tr,r=>r.amount);
      const c=document.createElement('div');c.className='card fund';c.style.setProperty('--c','var('+col(f.type)+')');
      const top=document.createElement('div');top.className='top';
      const info=document.createElement('div');const n=document.createElement('div');n.className='nm';n.textContent=f.fund_name+' · '+f.provider;
      const sub=document.createElement('div');sub.className='sub';sub.textContent=f.why;info.append(n,sub);
      const bal=document.createElement('div');bal.className='bal';const bb=document.createElement('b');bb.textContent=fmNum(ft)+' ₪';bb.dataset.source='fundmap';
      const bd=document.createElement('div');bd.textContent=Math.round(100*ft/total)+'% מהכסף של '+owner;bal.append(bb,bd);
      top.append(fmIcon(f.type==='pension'?'savings':f.type==='hish'?'bank':'spend',true,f.type==='pension'?'savings':f.type==='hish'?'car':'life'),info,bal);
      c.append(top);
      tr.forEach(t=>{const idx=s.data.indexOf(t);const w=document.createElement('div');w.className='trk';
        const l=document.createElement('div');l.className='l';const tn=document.createElement('b');tn.textContent=(tr.length>1?'מסלול ':'מסלול ')+t.track;
        const tv=document.createElement('span');tv.textContent=fmNum(t.amount)+' ₪'+(tr.length>1?' · '+t.share+'%':'');tv.dataset.source='fundmap';tv.dataset.field='amount';tv.dataset.row=idx;l.append(tn,tv);
        const bar=document.createElement('div');bar.className='bar';const fi=document.createElement('i');fi.style.width=t.share+'%';bar.append(fi);
        const r=document.createElement('div');r.className='r';
        [['שנה',t.r1],['3 שנים',t.r3],['5 שנים',t.r5]].forEach(([lab,v])=>{const sp=document.createElement('span');sp.append(document.createTextNode(lab+': '));const b=document.createElement('b');b.textContent=pct(v);if(v==null)b.style.color='var(--color-fg-muted)';sp.append(b);r.append(sp);});
        w.append(l,bar,r);c.append(w);});
      grid.append(c);});
    box.append(h,pb,leg,grid);el.append(box);});
  if(!rows.length)el.textContent='אין קופות בסוג שנבחר';});
dash.draw('flowwhy',ul=>{const s=dash.data('cashflow'); ul.replaceChildren(); if(s.status!=='ok'){const li=document.createElement('li');li.textContent=s.status==='error'?'לא ניתן לטעון':'—';ul.append(li);return;}
  s.data.forEach(d=>(d.why||[]).forEach(w=>{const li=document.createElement('li');
    const icon=fmIcon(w.delta<0?'savings':'doc',true,w.delta<0?'mortgage':'health');
    const body=document.createElement('div');
    const t=document.createElement('div');const b=document.createElement('b');b.textContent=(w.delta<0?'▼ ':'▲ ')+fmNum(Math.abs(w.delta))+' ₪ בחודש';b.style.color=w.delta<0?'var(--color-ok)':'var(--color-bad)';
    t.append(b,document.createTextNode(' · '+w.text));
    const dd=document.createElement('div');dd.className='d';dd.textContent='מ-'+mlong(d.month)+(d.forecast?' (תחזית)':'');
    body.append(t,dd);li.append(icon,body);ul.append(li);}));
  if(!ul.children.length){const li=document.createElement('li');li.textContent='אין שינויים';ul.append(li);}});
dash.draw('spendchart',el=>{const s=dash.data('spending'); if(failMsg(el,s,'ההוצאות'))return;
  stackedMonths(el,s.data,['card_9726','card_7446'],[css('--spend'),css('--life')],['כרטיס 9726 (דניאל)','כרטיס 7446 (ג׳והנה)'],{aria:'חיובים בכרטיסי מקס לפי חודש',showMax:true,H:250});});

dash.draw('catlist',el=>{const s=dash.data('spendcat'); el.replaceChildren(); if(failMsg(el,s,'הקטגוריות'))return;
  const rowsd=s.data.filter(r=>+r.monthly_avg>=100).slice(0,12), max=d3.max(rowsd,r=>+r.monthly_avg)||1;
  rowsd.forEach(r=>{const [ic,col]=SPENDICON[r.category]||['doc','doc']; const row=document.createElement('div');row.className='catrow c-'+col;
    const n=document.createElement('span');n.textContent=r.category;
    const bar=document.createElement('div');bar.className='bar';const fill=document.createElement('i');fill.style.width=(100*r.monthly_avg/max)+'%';bar.append(fill);
    const v=document.createElement('span');v.className='v';const b=document.createElement('b');b.textContent=fmNum(r.monthly_avg)+' ₪';const sm=document.createElement('small');sm.textContent=' / חודש';v.append(b,sm);
    row.append(fmIcon(ic,true,col),n,bar,v);el.append(row);});});

dash.draw('merchants',ul=>{const s=dash.data('merchants'); ul.replaceChildren(); if(s.status!=='ok'){const li=document.createElement('li');li.textContent='—';ul.append(li);return;}
  s.data.forEach(m=>{const li=document.createElement('li');const a=document.createElement('span');const nm=document.createElement('div');nm.textContent=m.merchant;const k=document.createElement('div');k.className='k';k.textContent=m.category;a.append(nm,k);
    const b=document.createElement('span');b.textContent=fmNum(m.total)+' ₪';li.append(a,b);ul.append(li);});});

function hbars(el,data,label,series,opts){
  el.replaceChildren(); const W=el.clientWidth||320; const rowH=opts.rowH||26; const H=data.length*rowH+12;
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img').attr('aria-label',opts.aria);
  const tmp=svg.append('g'); let lw=0; data.forEach(d=>{const n=tmp.append('text').text(label(d));lw=Math.max(lw,n.node().getComputedTextLength());}); tmp.remove();
  lw=Math.min(lw+12,W*0.45);
  const max=d3.max(data,d=>d3.max(series,s=>+d[s.key]||0))||1;
  const x=d3.scaleLinear().domain([0,max]).range([0,Math.max(40,W-lw-(opts.valW||70))]);
  const band=(rowH-8)/series.length;
  const tip=tipper(el);
  data.forEach((d,i)=>{const y0=i*rowH+4;
    svg.append('text').attr('x',W).attr('y',y0+(rowH-8)/2).attr('dy','0.35em').attr('text-anchor','start').attr('direction','rtl').style('fill','var(--color-fg)').text(label(d));
    series.forEach((s,j)=>{const v=+d[s.key]||0;
      svg.append('rect').attr('x',W-lw-x(v)).attr('y',y0+j*band).attr('width',Math.max(4,x(v))).attr('height',band-3).attr('rx',Math.min(5,(band-3)/2,Math.max(4,x(v))/2)).style('fill',s.color(d))
        .on('pointermove',ev=>showTip(el,tip,ev,label(d)+' · '+s.name+': '+opts.fmt(v))).on('pointerleave',()=>tip.hidden=true);
      if(opts.values) svg.append('text').attr('x',W-lw-Math.max(4,x(v))-8).style('fill','var(--color-fg)').style('font-variant-numeric','tabular-nums').attr('y',y0+j*band+(band-3)/2).attr('dy','0.35em').attr('text-anchor','end').text(opts.fmtShort(v));
    });});
  el.append(tip);
}

dash.draw('loanchart',el=>{const s=dash.data('loans'); if(failMsg(el,s,'ההלוואות'))return;
  hbars(el,s.data.filter(d=>+d.balance>0),d=>d.name,[{key:'balance',name:'יתרה',color:()=>css('--mortgage')},{key:'original',name:'סכום מקורי',color:()=>'var(--cds-chart-muted)'}],{aria:'יתרת הלוואות מול סכום מקורי',fmt:v=>fmNum(v)+' ₪',fmtShort:v=>fmNum(v)+' ₪',values:true,rowH:48,valW:105});});

dash.draw('paychart',el=>{const s=dash.data('paycat'); if(failMsg(el,s,'התשלומים'))return;
  const cc={'הלוואות':'--mortgage','ביטוח':'--health','חיסכון':'--savings'};
  hbars(el,s.data.slice().sort((a,b)=>b.monthly-a.monthly),d=>d.category,[{key:'monthly',name:'בחודש',color:d=>css(cc[d.category]||'--doc')}],{aria:'תשלומים חודשיים לפי סוג',fmt:v=>fmNum(v)+' ₪',fmtShort:v=>fmNum(v)+' ₪',values:true,rowH:36,valW:80});});

dash.draw('mix_svg_unused',el=>{const s=dash.data('mix'); if(failMsg(el,s,'פיזור ההשקעות'))return;
  el.replaceChildren(); const W=el.clientWidth||320; const owners=['דניאל','ג׳והנה']; const assets=[...new Set(s.data.map(d=>d.asset))];
  const pal=['--savings','--car','--life','--home','--health','--mortgage','--loan','--spend','--doc'].map(css);
  const col=d3.scaleOrdinal(assets,pal); const H=owners.length*44+20+Math.ceil(assets.length/3)*20;
  const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img').attr('aria-label','פיזור נכסים לדניאל ולג׳והנה');
  const lw=56,x=d3.scaleLinear().domain([0,100]).range([0,W-lw]); const tip=tipper(el);
  owners.forEach((o,i)=>{let acc=0; const y=i*44+6;
    svg.append('text').attr('x',W).attr('y',y+13).attr('dy','0.35em').attr('text-anchor','start').style('fill','var(--color-fg)').text(o);
    s.data.filter(d=>d.owner===o&&d.pct>0).forEach(d=>{const w=x(d.pct)-x(0);
      svg.append('rect').attr('x',W-lw-x(acc)-w).attr('y',y).attr('width',Math.max(0,w-2)).attr('height',26).attr('rx',4).style('fill',col(d.asset))
       .on('pointermove',ev=>showTip(el,tip,ev,o+' · '+d.asset+': '+d.pct+'%')).on('pointerleave',()=>tip.hidden=true);
      if(w>34)svg.append('text').attr('x',W-lw-x(acc)-w/2).attr('y',y+13).attr('dy','0.35em').attr('text-anchor','middle').style('fill','#fff').text(d.pct+'%');
      acc+=d.pct;});});
  const ly=owners.length*44+12, cw=W/3;
  assets.forEach((a,i)=>{const gx=W-(i%3)*cw, gy=ly+Math.floor(i/3)*20;
    svg.append('rect').attr('x',gx-10).attr('y',gy).attr('width',10).attr('height',10).attr('rx',3).style('fill',col(a));
    svg.append('text').attr('x',gx-15).attr('y',gy+5).attr('dy','0.35em').attr('text-anchor','end').attr('direction','rtl').text(a);});
  el.append(tip);});

dash.draw('changes',ul=>{const s=dash.data('changes'); ul.replaceChildren(); if(s.status!=='ok'){const li=document.createElement('li');li.textContent=s.status==='error'?'לא ניתן לטעון':'—';ul.append(li);return;}
  s.data.slice().sort((a,b)=>b.date.localeCompare(a.date)).forEach(c=>{const li=document.createElement('li');
    const body=document.createElement('div');
    const t=document.createElement('div');t.textContent=c.what;
    const d=document.createElement('div');d.className='d';d.textContent=dt(c.date)+' · '+c.who+' · '+c.area;
    body.append(t,d);
    li.append(fmIcon(fmCat(c.area==='ביטוח'?c.what:c.area+' '+c.what),true),body);ul.append(li);});});

dash.draw('contacts',el=>{const s=dash.data('contacts'); el.replaceChildren(); if(failMsg(el,s,'אנשי הקשר'))return;
  s.data.forEach(c=>{const d=document.createElement('div');d.className='card';
    const head=document.createElement('div');head.className='kh';
    const nm=document.createElement('div');const n=document.createElement('b');n.textContent=c.name;const r=document.createElement('div');r.className='kl';r.textContent=c.role;nm.append(n,r);
    head.append(fmIcon(fmCat(c.handles),true),nm);
    const h=document.createElement('div');h.style.marginTop='10px';h.textContent=c.handles;
    d.append(head,h);
    if(c.phone){const p=document.createElement('div');p.className='ln';p.textContent='☎ '+c.phone;d.append(p);}
    if(c.email){const e=document.createElement('div');e.className='ln';e.textContent='✉ '+c.email;d.append(e);}
    el.append(d);});});
