/* Shared markup for the interactive catalogue and its server-rendered editions. */
(function (global) {
  'use strict';
  const edition = {
    fa: {full:'ورود به گالری کامل', previous:'صفحهٔ قبل', next:'صفحهٔ بعد', page:'صفحه', pages:'صفحه‌های گالری'},
    en: {full:'Open the full gallery', previous:'Previous page', next:'Next page', page:'Page', pages:'Gallery pages'},
    ru: {full:'Открыть всю галерею', previous:'Назад', next:'Далее', page:'Страница', pages:'Страницы галереи'},
    ja: {full:'ギャラリーをすべて見る', previous:'前のページ', next:'次のページ', page:'ページ', pages:'ギャラリーのページ'}
  };
  const first = ['redline','ict-module-02','apex','rokhdesk','goldbrain','alpine-bloom','nova','motion-timing-desk','book','ending-one','frame-grade','minab','main-07','come-rain','b20','personal-video-01','powerpoint','manhunt','times-wheel-turns-back','phone','swimming'];
  const aliases = {rokhdesk:'رخ به رخ رخ‌دسک',manhunt:'Vexland_Manhunt وکسلند منهانت',nova:'NOVA TECH نوا تک',apex:'THE APEX دیپکس',phone:'Stick Nodes StickNodes استیک نودز',autoclicker:'Farland_autcliker auto clicker اتو کلیکر',goldbrain:'GoldBrain گلد برین'};
  const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function translation(value,lang) {
    if(typeof value==='string') return [lang,value];
    const key=[lang,'en','fa','ja','ru'].find(l=>value?.[l]);
    return [key||lang, value?.[key]||''];
  }
  function order(records) {
    const ranks=new Map(first.map((id,i)=>[id,i]));
    return [...records].sort((a,b)=>(ranks.get(a.id)??999)-(ranks.get(b.id)??999));
  }
  function normalize(text) {
    return String(text||'').normalize('NFKD').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\p{M}\p{P}\p{Z}\u200c\u200d]/gu,'');
  }
  function searchable(r, ui) {
    return [r.id,r.repository,...Object.values(r.title||{}),...Object.values(r.summary||{}),...(r.tech||[]),aliases[r.id],ui.types[r.type],ui.statuses[r.status],...(r.collaborators||[]).map(x=>typeof x==='string'?x:x.name)].filter(Boolean).map(normalize).join(' ');
  }
  // Only these four document trees are built for the static site.
  const pageLocale=lang=>['fa','en','ja','ru'].includes(lang)?lang:'en';
  function card(r,lang,ui) {
    const [tl,title]=translation(r.title,lang);
    const [sl,summary]=translation(r.summary,lang);
    const href='/'+r.path.replace(/^\//,'').replace('{lang}',pageLocale(lang));
    const safeID=/^[a-z][a-z0-9-]{0,90}$/.test(r.id);
    const photo=r.media && safeID ? '/assets/prints/'+r.id+'.webp' : r.cover;
    const cover=photo?'<img loading="lazy" decoding="async" alt="" src="'+escape(photo)+'">':'<span class="print-type" aria-hidden="true" dir="auto">'+escape(title)+'</span>';
    const type=escape(ui.types[r.type]||ui.types.collection);
    const tech=r.tech?.find(v=>typeof v==='string' && v.length<32);
    const state=ui.statuses[r.status];
    return '<a class="print-card" data-kind="'+escape(r.type)+'" href="'+escape(href)+'"><div class="print-stage">'+cover+
      '<span class="print-badge">'+type+'</span></div><div class="print-info"><div class="print-meta">'+
      (state?'<span class="print-state" data-state="'+escape(r.status)+'">'+escape(state)+'</span>':'')+
      (tech?'<bdi class="print-tech">'+escape(tech)+'</bdi>':'')+
      '</div><h3 lang="'+escape(tl)+'" dir="auto">'+escape(title)+'</h3>'+
      (summary?'<p lang="'+escape(sl)+'" dir="auto">'+escape(summary)+'</p>':'')+
      '</div></a>';
  }
  function controls(lang,ui,records) {
    const counts=new Map();
    for(const r of records) counts.set(r.type,1+(counts.get(r.type)||0));
    const numbers=new Intl.NumberFormat(lang);
    const typeButtons=['all',...Object.keys(ui.types).filter(k=>counts.has(k))].map(key=>
      '<button type="button" data-filter="'+escape(key)+'" aria-pressed="'+(key==='all')+'">'+escape(ui.types[key]||ui.all)+' <span>'+numbers.format(key==='all'?records.length:counts.get(key))+'</span></button>');
    return '<div class="wall-controls" data-controls hidden><div class="archive-toolbar"><label class="search"><span aria-hidden="true">⌕</span><input id="search-box" type="search" aria-label="'+escape(ui.search)+'" placeholder="'+escape(ui.placeholder)+'"></label>'+
      '<label class="archive-status"><span>'+escape(ui.statusLabel)+'</span><select id="archive-status"><option value="all">'+escape(ui.anyStatus)+'</option>'+
      Object.entries(ui.statuses).map(([key,name])=>'<option value="'+escape(key)+'">'+escape(name)+'</option>').join('')+'</select></label></div>'+
      '<div class="filters" role="group" id="archive-types" aria-label="'+escape(ui.archive)+'">'+typeButtons.join('')+'</div></div>';
  }
  function sleeves(records) {
    const active=new Set(records.filter(r=>r.media).map(r=>r.id));
    return ['main-07','come-rain','personal-video-12'].map(id=>active.has(id)
      ?'<i class="wall-sleeve"><img src="/assets/prints/'+id+'.webp" loading="lazy" decoding="async" alt=""></i>'
      :'<i></i>').join('');
  }
  function heading(tag,lang,ui,records=[]) {
    return '<div class="wall-mast"><div><'+tag+'>'+escape(ui.archive)+'</'+tag+'><p>'+escape(ui.archiveDesc)+'</p></div>'+
      '<div class="wall-mark" aria-hidden="true">'+sleeves(records)+'</div></div>';
  }
  const paramURL=(lang,state)=> {
    const p=new URLSearchParams();
    if(state.query?.trim())p.set('q',state.query.trim());
    if(state.type && state.type!=='all')p.set('type',state.type);
    if(state.status && state.status!=='all')p.set('status',state.status);
    return '/archive/'+pageLocale(lang)+'/'+(p.size?'?'+p:'');
  };
  const api={edition,escape,order,card,controls,heading,sleeves,searchable,normalize,paramURL,pageLocale};
  if(typeof module==='object' && module.exports) module.exports=api;
  else global.FarlandWall=api;
})(typeof window==='object'?window:globalThis);
