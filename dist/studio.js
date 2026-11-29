(function studio(){
'use strict';
const labels=window.STUDIO_LANGUAGE, projects=window.PORTFOLIO_PROJECTS||[], root=document.getElementById('studio');
const contact='farland.game158@gmail.com', home='https://github.com/FarlandGame', journal='https://farlandgame.github.io/Personal-Portfolio/';
const getSaved=()=>{try{return localStorage.getItem('farland-language')}catch{return null}};
let lang=new URLSearchParams(location.search).get('lang')||getSaved()||'fa'; if(!Object.hasOwn(labels,lang))lang='fa';
let filter='all', query='', lastFocus=null, resetFocus=null;
const drawings={play:'<path d="m9 5 11 7-11 7z"/>',grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V4H4v12h4"/>',plus:'<path d="M12 4v16M4 12h16"/>',pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',book:'<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/>',camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>'};
const icon=(key)=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[key]||''}</svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=v=>typeof v==='string'?v:(v?.[lang]??v?.en??'');
const num=n=>new Intl.NumberFormat(lang).format(n);
const t=()=>labels[lang];
const img=(file,alt,cls='')=>`<img loading="lazy" decoding="async" class="${cls}" src="assets/${esc(file)}" alt="${esc(alt)}">`;
const keyLink=p=>`#project/${encodeURIComponent(p.id)}`;
const langNames={fa:'فارسی',en:'English',ja:'日本語',ru:'Русский'};
const signature="Hi, my name is Mr. King of Gods, Bardiya Alizadeh, also known as Kabir. But you can call me Farland.";
const preventScroll=()=>{document.body.classList.toggle('scroll-lock',!!document.querySelector('dialog[open]'))};
function listPortfolio(){
 const ui=t(); const normalize=v=>String(v).normalize('NFKC').replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/\u200c/g,' ').toLocaleLowerCase().trim();
 const results=projects.filter(p=>(filter==='all'||p.category===filter)&&normalize([local(p.title),p.title.en,p.id,local(p.summary),ui[p.category],...p.tech].join(' ')).includes(normalize(query)));
 document.getElementById('archive-count').textContent=`${num(results.length)} ${ui.results}`;
 document.getElementById('archive-grid').innerHTML=results.length?results.map(p=>`<a class="archive-item" href="${keyLink(p)}" data-project="${esc(p.id)}">${img(p.image,'')}<div><small>${esc(ui[p.category])}</small><h3>${esc(local(p.title))}</h3><span dir="ltr">${esc(p.tech.slice(0,2).join(' / '))}</span></div>${icon('plus')}</a>`).join(''):`<div class="no-results"><p>${esc(ui.none)}</p><button class="text-btn" data-clear>${esc(ui.clear)}</button></div>`;
 document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===filter)));
}
function route(){
 const d=document.getElementById('case-dialog'); if(!d)return;
 const id=location.hash.startsWith('#project/')?location.hash.slice(9):'';
 const project=projects.find(p=>p.id===id);
 if(!project){if(d.open)d.close();preventScroll();return}
 const p=project,ui=t(),hasGallery=Array.isArray(p.gallery)&&p.gallery.length;
 d.innerHTML=`<div class="case-top"><span>${esc(ui.projectIndex)} <i>/</i> ${esc(ui[p.category])}</span><button class="circle" data-close aria-label="${ui.close}" autofocus>${icon('close')}</button></div>
 <article class="case-body"><img class="case-cover" src="assets/${esc(p.image)}" alt="${esc(local(p.title))}"><div class="case-text"><p class="category">${esc(ui[p.category])}</p><h2 id="case-title">${esc(local(p.title))}</h2><p class="case-lead">${esc(local(p.summary))}</p><div class="case-block"><h3>${esc(ui.role)}</h3><p>${esc(local(p.role))}</p></div><div class="case-block"><h3>${esc(ui.story)}</h3><p>${esc(local(p.story))}</p></div><div class="case-block"><h3>${esc(ui.evidence)}</h3><p>${esc(local(p.evidence))}</p></div>${hasGallery?`<div class="case-gallery">${p.gallery.map(g=>`<figure>${img(g.image,local(g.caption))}<figcaption>${esc(local(g.caption))}</figcaption></figure>`).join('')}</div>`:''}
 <div class="tech-list">${p.tech.map(x=>`<span dir="auto">${esc(x)}</span>`).join('')}</div><div class="static-actions"><a class="button primary" href="${esc(local(p.url))}">${esc(ui.source)}</a><a class="archive-go" href="work/${esc(p.id)}/${lang}/index.html">${({fa:"صفحهٔ مستقل پروژه",en:"Project permalink",ru:"Постоянная ссылка",ja:"作品の個別ページ"})[lang]}</a></div></div></article>`;
 if(!d.open)d.showModal();d.scrollTop=0;preventScroll();
}
function closeCase(){if(!document.getElementById('case-dialog').open)return;
 if(history.state?.projectFromSite){history.back()}else{history.replaceState(null,'',location.pathname+location.search+'#archive');route();document.getElementById('archive').scrollIntoView()}
}
function render(){
 const currentSong=document.querySelector("#listening audio");
 const songState=currentSong?{index:Number(currentSong.dataset.track),time:currentSong.currentTime,playing:!currentSong.paused && !currentSong.ended}:null;
 document.querySelectorAll("audio,video").forEach(media=>media.pause());
 const ui=t(); document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.title=`${ui.name} | Farland_game`;
 const archiveCats=['all','software','animation','publishing','office','music','personal'];
 const repos=(window.PORTFOLIO_REPOSITORIES||[]).filter(p=>!['farlandgame','farlandgame.github.io'].includes(p.name.toLowerCase()));
 root.innerHTML=`<a href="#main" class="skip">${ui.skip}</a><span id="top" aria-hidden="true"></span><header class="site-header"><div class="nav-inner"><a class="brand" href="#top" aria-label="${ui.name}"><img src="assets/mark.svg" alt="" width="38" height="38"><span dir="ltr">FARLAND<span class="brand-tail">_GAME</span></span></a>
 <nav id="site-nav"><a href="#work">${ui.work}</a><a href="#journal">${ui.galleryAction}</a><a href="#screening">${ui.theatre}</a><a href="#listening">${ui.music}</a><a href="#contact">${ui.contact}</a></nav><div class="nav-tools"><div id="studio-sound"></div><div id="studio-motion"></div><label class="language">${icon('globe')}<select aria-label="${ui.lang}">${Object.entries(langNames).map(([k,v])=>`<option value="${k}" ${k===lang?'selected':''}>${v}</option>`).join('')}</select></label><button class="nav-toggle" aria-label="${ui.menu}" aria-controls="site-nav" aria-expanded="false">${icon('menu')}</button></div></div></header>
 <main id="main"><section class="hero" id="identity"><canvas class="light-ribbons" aria-hidden="true"></canvas><div class="hero-inner">
 <div class="hero-heading"><p class="hero-name">${esc(ui.identity)}</p><h1 class="hero-wordmark" dir="ltr" aria-label="Farland_game"><span>Farland</span><em>_game</em></h1><p class="hero-alias">${esc(ui.stageName)}</p></div>
 <div id="identity-stage"></div><div class="hero-details"><p class="hero-intro">${esc(ui.intro)}</p><div class="hero-actions"><a href="#work" class="button primary">${icon('grid')}${esc(ui.select)}</a><a href="#journal" class="button ghost">${icon('camera')}${esc(ui.galleryAction)}</a></div></div></div></section>
 <section id="work" class="work-gallery"><div id="work-wall"></div></section>
 <div id="journal"></div>
 <section class="screening" id="screening"><div class="area"><p class="kicker"><i></i>THE APEX</p><h2>${ui.screen}</h2><div id="cut-room"></div></div></section>
 <section id="listening" class="listening"><div id="listening-room" class="area"></div></section>
 <section class="area archive" id="archive"><div class="section-head"><div><p class="kicker" aria-hidden="true"><i></i></p><h2>${ui.archive}</h2></div><p>${ui.archiveDesc}</p></div><div class="archive-toolbar"><label class="search">${icon('search')}<input id="search-box" type="search" aria-label="${ui.search}" placeholder="${ui.placeholder}" value="${esc(query)}"></label><span id="archive-count" aria-live="polite"></span></div><div class="filters" role="group" aria-label="${ui.archive}">${archiveCats.map(k=>`<button data-filter="${k}">${ui[k]}</button>`).join('')}</div><div class="archive-grid" id="archive-grid"></div>
 <details class="repositories"><summary>${ui.repos}</summary><div>${repos.map(r=>`<a href="${esc(r.url)}" dir="ltr">${esc(r.name)}</a>`).join('')}</div></details></section>
 <section id="about" class="about"><div class="area about-layout"><figure>${img('portrait-editorial.webp',ui.aboutCaption)}<figcaption>${ui.aboutCaption}</figcaption></figure><div><p class="kicker"><i></i>FARLAND_GAME</p><h2>${ui.aboutTitle}</h2><p>${ui.aboutBody}</p><blockquote class="signature" lang="en" dir="ltr">${signature}</blockquote><div class="about-links"><a href="#journal">${icon('camera')}${ui.storyLink}</a><a href="${home}/FarlandGame/blob/main/docs/credentials/README.${lang}.md">${icon('book')}${ui.credLink}</a></div></div></div></section></main>
 <footer id="contact"><div class="area"><div class="contact-row"><div><p class="kicker" aria-hidden="true"><i></i></p><h2>${ui.contactTitle}</h2></div><div class="email-line"><a href="mailto:${contact}" dir="ltr">${contact}</a><button class="circle" data-copy aria-label="${ui.copy}" title="${ui.copy}">${icon('copy')}</button><small role="status" id="copy-status"></small></div></div><div class="footer-tail"><span dir="ltr">© Bardiya Alizadeh · Farland_game</span><div><a href="${home}">GitHub</a><a href="https://www.youtube.com/@Farland_animation">YouTube</a><a href="https://www.instagram.com/farland_game/">Instagram</a><a href="${journal}links/?lang=${lang}">${ui.links}</a></div><a href="#top">${ui.backTop}</a></div></div></footer><dialog id="case-dialog" aria-labelledby="case-title"></dialog>`;
 window.mountIdentity(document.getElementById('identity-stage'),lang);
 window.mountShowcase(document.getElementById('work-wall'),lang);
 window.mountListening(document.getElementById('listening-room'),lang,songState);
 listPortfolio();
 window.mountStudioSound?.(document.getElementById('studio-sound'),lang);

 if(typeof window.mountJournal==='function')window.mountJournal(document.getElementById('journal'),lang);
 if(typeof window.mountCutRoom==='function')window.mountCutRoom(document.getElementById('cut-room'),lang);
 const d=document.getElementById('case-dialog');d.addEventListener('cancel',ev=>{ev.preventDefault();closeCase()});d.addEventListener('close',()=>{preventScroll();lastFocus?.focus({preventScroll:true})});
 route();
 window.mountStudioMotion?.();
}
function changeLang(l){if(!Object.hasOwn(labels,l))return; const activeAnchor=Array.from(document.querySelectorAll('main > [id],footer')).find(s=>s.getBoundingClientRect().bottom>120)?.id;lang=l;
 try{localStorage.setItem('farland-language',lang)}catch{}const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(history.state,'',url);render();if(activeAnchor&&!location.hash.startsWith('#project/'))document.getElementById(activeAnchor)?.scrollIntoView({behavior:'instant',block:'start'});document.querySelector('.language select')?.focus({preventScroll:true});
}
function closeNav(){const m=document.querySelector('.nav-toggle');if(m){m.setAttribute('aria-expanded','false');document.getElementById('site-nav').classList.remove('shown')}}
root.addEventListener('change',e=>{if(e.target.matches('.language select'))changeLang(e.target.value)});
root.addEventListener('input',e=>{if(e.target.id==='search-box'){query=e.target.value;listPortfolio()}});
root.addEventListener('click',async e=>{
 const el=e.target.closest('a,button,dialog');if(!el)return;
 if(el.id==='case-dialog'&&e.target===el){const b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeCase();return}
 if(el.matches('[data-project]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();lastFocus=el;history.pushState({projectFromSite:true},'',el.href);route();return}
 if(el.matches('[data-close]'))closeCase();
 if(el.matches('[data-filter]')){filter=el.dataset.filter;listPortfolio()}
 if(el.matches('[data-clear]')){filter='all';query='';document.getElementById('search-box').value='';listPortfolio();document.getElementById('search-box').focus()}
 if(el.matches('.nav-toggle')){const nav=document.getElementById('site-nav');el.setAttribute('aria-expanded',String(nav.classList.toggle('shown')))}
 if(el.closest('#site-nav'))closeNav();
 if(el.matches('[data-copy]')){const s=document.getElementById('copy-status');let copied=false;try{await navigator.clipboard.writeText(contact);copied=true}catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email-line a'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);try{copied=document.execCommand('copy')}catch{}}
 s.textContent=copied?t().copied:t().copyFail;clearTimeout(resetFocus);resetFocus=setTimeout(()=>s.textContent='',3200)}
});
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.nav-toggle')?.getAttribute('aria-expanded')==='true'){closeNav();document.querySelector('.nav-toggle').focus()}});
render();
if(location.hash&&!location.hash.startsWith('#project/'))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
