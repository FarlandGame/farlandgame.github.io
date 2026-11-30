(() => {
  'use strict';

  const projectTypes = {
    rokhdesk:'app', nova:'office', book:'book', apex:'animation', powerpoint:'office',
    music:'music', manhunt:'game', goldbrain:'app', phone:'animation', personal:'collection', autoclicker:'tool'
  };
  const projectStates = {rokhdesk:'published', nova:'study', book:'published', powerpoint:'published', music:'published', manhunt:'published', goldbrain:'archived', phone:'archived', autoclicker:'published'};
  const aliases = {rokhdesk:'RokhDesk رخ‌دسک رخ به رخ رخ‌به‌رخ',manhunt:'Vexland_Manhunt وکسلند منهانت',nova:'NOVA TECH نوا تک',apex:'THE APEX دیپکس',phone:'Stick Nodes StickNodes استیک نودز',autoclicker:'Farland_autcliker auto clicker اتو کلیکر',goldbrain:'GoldBrain گلد برین'};
  const glyphs = {app:'▤',book:'▥',office:'▦',game:'◇',music:'♪',animation:'▷',video:'▸',artwork:'◈',photo:'◎',source:'{ }',credential:'✧',tool:'⌘',collection:'▦'};
  const languages = {fa:'فارسی',en:'English',ja:'日本語',ru:'Русский'};
  function display(value, lang) {
    if(typeof value==='string') return {value,language:lang};
    const language = [lang,'en','fa','ja','ru'].find(key=>typeof value?.[key]==='string' && value[key].trim());
    return {value:value?.[language] || '',language};
  }
  function normalize(text) {
    return String(text || '').normalize('NFKD').toLowerCase().replace(/ي|ى/g,'ی')
      .replace(/ك/g,'ک').replace(/[\p{M}\p{P}\p{Z}\u200c\u200d]/gu,'');
  }
  function getRecords() {
    const records=new Map();
    const permitted=new Set(window.STUDIO_VISIBLE_CASES || (window.STUDIO_WORKS || window.PORTFOLIO_PROJECTS || []).map(r=>r.id));
    for(const p of window.PORTFOLIO_PROJECTS || []) {
      if(!permitted.has(p.id)) continue;
      const path='work/'+p.id+'/{lang}/';
      records.set(path,{...p,path,type:projectTypes[p.id] || 'collection',status:projectStates[p.id],cover:'assets/'+p.image});
    }
    for(const r of window.STUDIO_WORKS || []) {
      if(!r.path || !r.title) continue;
      const path=r.path.replace(/^\//,'').replace(/index\.html$/,'');
      if(path.startsWith('work/') && !permitted.has(r.id)) continue;
      const existing=records.get(path);
      records.set(path, existing ? {...r,...existing,status:r.status || existing.status} : {...r,path});
    }
    return [...records.values()];
  }

  window.mountDiscovery = function mountDiscovery(lang,remember) {
    const ui=window.STUDIO_LANGUAGE[lang], esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    let all=getRecords();
    const href=r=>esc(r.path.replace('{lang}',lang));
    const title=r=>{
      const tr=display(r.title,lang);
      return '<bdi lang="'+esc(tr.language)+'">'+esc(tr.value)+'</bdi>';
    };
    const grid=document.getElementById('archive-grid');
    const input=document.getElementById('search-box');
    const status=document.getElementById('archive-status');
    const more=document.getElementById('archive-more');
    const reset=document.getElementById('archive-reset');
    const filters=document.getElementById('archive-types');
    const count=document.getElementById('archive-count');
    let index=[];
    function rebuild() {
      all=getRecords();
      const usedTypes=new Set(all.map(r=>r.type));
      const focused=filters.contains(document.activeElement) ? document.activeElement.dataset.filter : null;
      filters.innerHTML=['all',...Object.keys(ui.types).filter(key=>usedTypes.has(key))].map(key=>
        '<button type="button" data-filter="'+key+'">'+esc(ui.types[key]||ui.all)+'</button>').join('');
      if(focused) filters.querySelector('[data-filter="'+focused+'"]')?.focus({preventScroll:true});
      index=all.map(r=>({
        record:r, haystack:[
          r.id,...Object.values(r.title||{}),...Object.values(r.summary||{}),...(r.tech||[]),
          aliases[r.id],ui.types[r.type],ui.statuses[r.status],...(r.collaborators||[]).map(x=>typeof x==='string'?x:x.name)
        ].filter(Boolean).map(normalize).join(' ')
      }));
    }
    input.value=remember.query;
    status.value=remember.status;
    function card(r) {
      const tr=display(r.title,lang);
      const label=ui.types[r.type] || ui.types.collection;
      const state=ui.statuses[r.status];
      const fallback=tr.language && tr.language!==lang ? ' · '+esc(ui.partial)+' <bdi lang="'+tr.language+'">'+esc(languages[tr.language])+'</bdi>' : '';
      const lead=r.cover?'<img src="'+esc(r.cover)+'" alt="" loading="lazy" decoding="async" width="108" height="66">':'<span class="archive-symbol" data-kind="'+esc(r.type)+'" aria-hidden="true">'+esc(glyphs[r.type]||'▦')+'</span>';
      return '<a class="archive-item" href="'+href(r)+'">'+lead+'<div><small>'+esc(label)+(state?' · '+esc(state):'')+fallback+'</small><h3>'+title(r)+'</h3></div><span class="item-arrow" aria-hidden="true">↗</span></a>';
    }
    function redraw(focusNext=false) {
      const tokens=remember.query.trim().split(/\s+/u).map(normalize).filter(Boolean);
      const matches=index.filter(({record,haystack})=>
        (remember.type==='all'||record.type===remember.type) && (remember.status==='all'||record.status===remember.status) &&
        tokens.every(term=>haystack.includes(term))
      ).map(x=>x.record);
      const previous=grid.children.length;
      grid.innerHTML=matches.length?matches.slice(0,remember.limit).map(card).join(''):'<p class="no-results">'+esc(ui.none)+'</p>';
      count.textContent=new Intl.NumberFormat(lang).format(matches.length)+' '+ui.results;
      more.hidden=remember.limit>=matches.length;
      reset.hidden=remember.type==='all' && remember.status==='all' && !remember.query;
      for(const b of filters.children) b.setAttribute('aria-pressed',String(b.dataset.filter===remember.type));
      if(focusNext)grid.children[previous]?.focus();
    }
    filters.addEventListener('click',event=>{
      const button=event.target.closest('[data-filter]');
      if(button){remember.type=button.dataset.filter;remember.limit=12;redraw()}
    });
    input.addEventListener('input',()=>{remember.query=input.value;remember.limit=12;redraw()});
    status.addEventListener('change',()=>{remember.status=status.value;remember.limit=12;redraw()});
    more.addEventListener('click',()=>{remember.limit+=12;redraw(true)});
    reset.addEventListener('click',()=>{
      Object.assign(remember,{query:'',type:'all',status:'all',limit:12});
      input.value='';status.value='all';redraw();input.focus();
    });
    function headlines() {
      const news=document.getElementById('updates');
      const latest=all.filter(r=>/^\d{4}-\d\d-\d\d/.test(r.updated || r.published || ''))
        .sort((a,b)=>String(b.updated || b.published).localeCompare(String(a.updated || a.published))||a.id.localeCompare(b.id)).slice(0,3);
      news.hidden=latest.length===0;
      const format=new Intl.DateTimeFormat(lang,{year:'numeric',month:'short',day:'numeric',timeZone:'UTC'});
      news.querySelector('ol').innerHTML=latest.map(r=>{
        const date=(r.updated || r.published).slice(0,10);
        return '<li><a href="'+href(r)+'"><div><time datetime="'+esc(date)+'">'+esc(format.format(new Date(date+'T12:00:00Z')))+'</time><small> · '+esc(r.updated && r.updated!==r.published?ui.contentEdit:ui.contentRelease)+'</small></div><strong>'+title(r)+'</strong><span class="item-arrow" aria-hidden="true">↗</span></a></li>';
      }).join('');
    }
    function refresh() {
      if(!grid.isConnected) return;
      rebuild();
      redraw();
      headlines();
    }
    refresh();
    if(!window.STUDIO_WORKS) window.addEventListener('studio:index-ready',refresh,{once:true});

  };
})();
