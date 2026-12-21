// מעבר בין לשוניות (מהדאשבורד המקורי)
(function(){
  const tabs=[...document.querySelectorAll('.fm .tab')];
  function open(id){
    if(!document.getElementById(id))return;
    tabs.forEach(t=>t.setAttribute('aria-selected',String(t.dataset.tab===id)));
    document.querySelectorAll('.fm [data-tabpanel]').forEach(s=>{s.hidden=s.id!==id;});
    dash.setLink(id);
  }
  tabs.forEach(t=>t.addEventListener('click',()=>{open(t.dataset.tab);window.scrollTo(0,0);}));
  const h=(location.hash||'').slice(1); if(h&&tabs.some(t=>t.dataset.tab===h))open(h);
  window.addEventListener('beforeprint',()=>document.querySelectorAll('.fm [data-tabpanel]').forEach(s=>s.hidden=false));
  window.addEventListener('afterprint',()=>{const a=tabs.find(t=>t.getAttribute('aria-selected')==='true');open(a?a.dataset.tab:'overview');});
})();
