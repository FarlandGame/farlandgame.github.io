(() => {
  'use strict';

  const projectTypes = {
    rokhdesk:'app', nova:'office', book:'book', apex:'animation', powerpoint:'office',
    music:'music', manhunt:'game', goldbrain:'app', phone:'animation', personal:'collection', autoclicker:'tool'
  };
  const projectStates = {rokhdesk:'published', nova:'study', book:'published', powerpoint:'published', music:'published', manhunt:'published', goldbrain:'archived', phone:'archived', autoclicker:'published'};
  const wall=window.FarlandWall;
  function display(value, lang) {
    if(typeof value==='string') return {value,language:lang};
    const language = [lang,'en','fa','ja','ru'].find(key=>typeof value?.[key]==='string' && value[key].trim());
    return {value:value?.[language] || '',language};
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
    return wall.order([...records.values()]);
  }

  window.mountDiscovery = function mountDiscovery(lang,remember) {
    const ui=window.STUDIO_LANGUAGE[lang], esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const standalone=document.body.classList.contains('archive-edition');
    const records=()=>standalone?wall.order(window.STUDIO_WORKS||[]):getRecords();
    let all=records();
    const paged=standalone?document.querySelector('.wall-pages'):null;
    const fullLink=document.getElementById('archive-full');
    const pageStart=standalone?Number(document.getElementById('archive-grid').dataset.start||0):0;
    const batch=standalone?24:12;
    const href=r=>esc(r.path.replace('{lang}',['es','ko'].includes(lang)?'en':lang));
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
    const controls=document.querySelector('[data-controls]');
    if(controls)controls.hidden=false;
    function rebuild() {
      all=records();
      if(!standalone){
        const mark=document.querySelector('#archive .wall-mark');
        if(mark)mark.innerHTML=wall.sleeves(all);
      }
      const counts=new Map();
      for(const r of all)counts.set(r.type,1+(counts.get(r.type)||0));
      const number=new Intl.NumberFormat(lang);
      const focused=filters.contains(document.activeElement) ? document.activeElement.dataset.filter : null;
      filters.innerHTML=['all',...Object.keys(ui.types).filter(key=>counts.has(key))].map(key=>
        '<button type="button" data-filter="'+key+'">'+esc(ui.types[key]||ui.all)+' <span>'+number.format(key==='all'?all.length:counts.get(key))+'</span></button>').join('');
      if(focused) filters.querySelector('[data-filter="'+focused+'"]')?.focus({preventScroll:true});
      index=all.map(record=>({record,haystack:wall.searchable(record,ui)}));
    }
    input.value=remember.query;
    status.value=remember.status;
    function redraw(focusNext=false) {
      const tokens=remember.query.trim().split(/\s+/u).map(wall.normalize).filter(Boolean);
      const matches=index.filter(({record,haystack})=>
        (remember.type==='all'||record.type===remember.type) && (remember.status==='all'||record.status===remember.status) &&
        tokens.every(term=>haystack.includes(term))
      ).map(x=>x.record);
      const previous=grid.children.length;
      const filtered=remember.type!=='all'||remember.status!=='all'||!!remember.query.trim();
      const start=standalone && !filtered?pageStart:0;
      grid.innerHTML=matches.length?matches.slice(start,start+remember.limit).map(r=>wall.card(r,lang,ui)).join(''):'<p class="no-results">'+esc(ui.none)+'</p>';
      count.textContent=new Intl.NumberFormat(lang).format(matches.length)+' '+ui.results;
      more.hidden=(standalone && !filtered)||remember.limit>=matches.length;
      if(paged)paged.hidden=filtered;
      if(fullLink)fullLink.href=wall.paramURL(lang,remember);
      if(standalone){
        const url=new URL(location.href);
        for(const [key,value] of [['q',remember.query.trim()],['type',remember.type],['status',remember.status]]){
          if(value && value!=='all')url.searchParams.set(key,value);else url.searchParams.delete(key);
        }
        if(url.href!==location.href)history.replaceState(history.state,'',url);
        for(const link of document.querySelectorAll('.static-languages a')) {
          const target=new URL(link.href);
          target.search=url.search;
          link.href=target.href;
        }
      }
      reset.hidden=remember.type==='all' && remember.status==='all' && !remember.query;
      for(const b of filters.children) b.setAttribute('aria-pressed',String(b.dataset.filter===remember.type));
      if(focusNext)grid.children[previous]?.focus();
    }
    filters.addEventListener('click',event=>{
      const button=event.target.closest('[data-filter]');
      if(button){remember.type=button.dataset.filter;remember.limit=batch;redraw()}
    });
    input.addEventListener('input',()=>{remember.query=input.value;remember.limit=batch;redraw()});
    status.addEventListener('change',()=>{remember.status=status.value;remember.limit=batch;redraw()});
    more.addEventListener('click',()=>{remember.limit+=batch;redraw(true)});
    reset.addEventListener('click',()=>{
      Object.assign(remember,{query:'',type:'all',status:'all',limit:batch});
      input.value='';status.value='all';redraw();input.focus();
    });
    function headlines() {
      const news=document.getElementById('updates');
      if(!news)return;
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
  if(document.body.classList.contains('archive-edition') && window.STUDIO_WORKS){
    const lang=document.documentElement.lang,ui=window.STUDIO_LANGUAGE[lang],params=new URLSearchParams(location.search);
    window.mountDiscovery(lang,{query:params.get('q')||'',type:Object.hasOwn(ui.types,params.get('type'))?params.get('type'):'all',status:Object.hasOwn(ui.statuses,params.get('status'))?params.get('status'):'all',limit:24});
  }
})();
