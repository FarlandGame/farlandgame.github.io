(function studio(){
'use strict';
const labels=window.STUDIO_LANGUAGE, projects=(window.PORTFOLIO_PROJECTS||[]).filter(p=>!window.STUDIO_VISIBLE_CASES || window.STUDIO_VISIBLE_CASES.includes(p.id)), root=document.getElementById('studio');
const contact='farland.game158@gmail.com', home='https://github.com/FarlandGame', journal='https://farlandgame.github.io/Personal-Portfolio/';
const getSaved=()=>{try{return localStorage.getItem('farland-language')}catch{return null}};
const normalize=code=>window.FarlandLocale?.(code)??code;
let lang=normalize(new URLSearchParams(location.search).get('lang')||getSaved()||'fa');
if(!Object.hasOwn(labels,lang))lang='fa';
const archiveState={type:'all', status:'all', query:'', limit:12};
let lastFocus=null, resetFocus=null;
const drawings={play:'<path d="m9 5 11 7-11 7z"/>',grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',left:'<path d="m14 5-7 7 7 7"/>',right:'<path d="m10 5 7 7-7 7"/>',copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V4H4v12h4"/>',plus:'<path d="M12 4v16M4 12h16"/>',pin:'<path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',book:'<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/>',camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>'};
const icon=(key)=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[key]||''}</svg>`;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local=v=>typeof v==='string'?v:(v?.[lang]??v?.en??'');
const num=n=>new Intl.NumberFormat(lang).format(n);
const t=()=>labels[lang];
const img=(file,alt,cls='')=>`<img loading="lazy" decoding="async" class="${cls}" src="assets/${esc(file)}" alt="${esc(alt)}">`;
const keyLink=p=>`#project/${encodeURIComponent(p.id)}`;
const langNames=Object.fromEntries(Object.entries({fa:'فارسی',en:'English',ja:'日本語',ru:'Русский',es:'Español',ko:'한국어',zh:'简体中文'}).filter(([code])=>Object.hasOwn(labels,code)));
const pageLocale=window.FarlandWall?.pageLocale ?? (l=>['fa','en','ja','ru'].includes(l)?l:'en');
const signature="Hi, my name is Mr. King of Gods, Bardiya Alizadeh, also known as Kabir. But you can call me Farland.";
const preventScroll=()=>{document.body.classList.toggle('scroll-lock',!!document.querySelector('dialog[open]'))};
function route(){
 const d=document.getElementById('case-dialog'); if(!d)return;
 const id=location.hash.startsWith('#project/')?location.hash.slice(9):'';
 const project=projects.find(p=>p.id===id);
 if(!project){if(d.open)d.close();preventScroll();return}
 const p=project,ui=t(),copy=edition(lang),hasGallery=Array.isArray(p.gallery)&&p.gallery.length;
 const chapter=['goldbrain','rokhdesk','autoclicker'].includes(p.id);
 const watch=chapter?'<a class="edition-link watch-gold" data-film="software" href="/portfolio/software/#'+p.id+'">'+window.FarlandFilms.glyph+'<span>'+esc((ui.watchSoftware||'{title}').replace('{title}',local(p.title)))+'</span></a>':'';
 d.innerHTML=`<div class="case-top"><span>${esc(ui.projectIndex)} <i>/</i> ${esc(ui[p.category])}</span><button class="circle" data-close aria-label="${ui.close}" autofocus>${icon('close')}</button></div>
 <article class="case-body"><img class="case-cover" src="assets/${esc(p.image)}" alt="${esc(local(p.title))}"><div class="case-text"><p class="category">${esc(ui[p.category])}</p><h2 id="case-title">${esc(local(p.title))}</h2><p class="case-lead">${esc(local(p.summary))}</p><div class="static-actions"><a class="button primary" href="work/${esc(p.id)}/${pageLocale(lang)}/">${p.id==='goldbrain'?copy.view:esc(ui.caseStudy)}</a>${watch}</div><div class="case-block">${p.id==='goldbrain'?'':'<h3>'+esc(p.category==='software'?ui.softwareRole:ui.role)+'</h3>'}<p>${esc(local(p.role))}</p></div><div class="case-block"><h3>${esc(ui.story)}</h3><p>${esc(local(p.story))}</p></div><div class="case-block"><h3>${esc(ui.evidence)}</h3><p>${esc(local(p.evidence))}</p></div>${hasGallery?`<div class="case-gallery">${p.gallery.map(g=>`<figure>${img(g.image,local(g.caption))}<figcaption>${esc(local(g.caption))}</figcaption></figure>`).join('')}</div>`:''}
 <div class="tech-list">${p.tech.map(x=>`<span dir="auto">${esc(x)}</span>`).join('')}</div><div class="static-actions"><a class="archive-go" href="${esc(local(p.url))}">${esc(ui.source)}</a></div></div></article>`;
 if(!d.open)d.showModal();d.scrollTop=0;preventScroll();
}
function closeCase(){if(!document.getElementById('case-dialog').open)return;
 if(history.state?.projectFromSite){history.back()}else{history.replaceState(null,'',location.pathname+location.search+'#archive');route();document.getElementById('archive').scrollIntoView()}
}
// Kabir / F_ — the same credits, in the studio and on a printed page.
const editionCopy = {
 fa:['ملقب به کبیر','انیماتور و برنامه‌نویس','انیمیشن سه‌بعدی می‌سازم و برای کارهایی مثل زمان‌بندی حرکت و تنظیم رنگ، ابزار می‌نویسم.','تغییر تم رنگی','انیمیشن‌ها','آرشیو','ویدیوی انیمیشن‌ها','ویدیوی برنامه‌ها','رزومه','نمونه‌کارها به انگلیسی','ویدیوی گلدبرین','مشاهدهٔ پروژه'],
 en:['Also known as Kabir','Animator and software developer.','I direct and animate 3D films. I also build tools for motion timing and color grading.','Change theme','Films','Archive','Film reel','Software reel','Résumé','English portfolio','Watch GoldBrain','View project'],
 ru:['Также известен как Кабир','Аниматор и разработчик.','Я снимаю анимационные фильмы и создаю инструменты для настройки движения и цветокоррекции.','Сменить тему','Фильмы','Архив','Анимация','Программы','Резюме','Портфолио на английском','Смотреть GoldBrain','О проекте'],
 ja:['愛称はカビール','アニメーター・ソフトウェア開発者','アニメーション作品を制作し、動きの調整やカラーグレーディングに使うツールを開発しています。','テーマを変更','映像','アーカイブ','アニメ作品集','ソフトウェア紹介','略歴','英語版ポートフォリオ','GoldBrain の映像','作品を見る'],
 es:['También conocido como Kabir','Animador y desarrollador de software.','Creo películas de animación y herramientas para ajustar el ritmo del movimiento y el color.','Cambiar tema','Cine','Archivo','Animación','Software','Currículum','Portafolio en inglés','Ver GoldBrain','Ver proyecto'],
 ko:['카비르라는 이름으로도 활동합니다','애니메이터이자 소프트웨어 개발자','애니메이션을 제작하고 동작의 타이밍과 색을 조절하는 도구를 만듭니다.','테마 변경','애니메이션','아카이브','애니메이션 릴','프로그램 소개','이력서','영어 포트폴리오','GoldBrain 영상','프로젝트 보기'],
 zh:['也叫卡比尔','动画师与软件开发者','我制作动画电影，也开发调整动作节奏和为画面调色的工具。','切换主题','动画','作品库','动画作品集','软件演示','简历','英文作品集','观看 GoldBrain','查看项目']
};
function edition(locale){
 const [alias,profession,blurb,theme,films,archive,animation,software,resume,portfolio,gold,view]=editionCopy[locale]||editionCopy.en;
 return {alias,profession,blurb,theme,films,archive,animation,software,resume,portfolio,gold,view};
}
const arrow='<svg class="edition-arrow" aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h15m-6-6 6 6-6 6"/></svg>';
function brand(locale,href){
 return `<a class="brand edition-brand" href="${href}" aria-label="Farland_game · ${esc(labels[locale].identity)}" dir="ltr">
   <svg width="40" height="24" viewBox="0 0 48 30" aria-hidden="true" fill="currentColor"><path d="M4 1h22l-2 6H11l-1 5h12l-2 6H9l-2 10H0zm21 23h21v5H25z"/></svg>
   <span>FARLAND_GAME</span></a>`;
}
function themeLink(locale,surface){
 return `<a class="edition-theme" href="/?lang=${locale}&amp;intro=themes&amp;return=${surface}">
   <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
     <circle cx="11" cy="11" r="9" stroke="currentColor" opacity=".22" stroke-width="3"/>
     ${['#f0767b','#fca466','#ffe26e','#75d692','#58cfe3','#788cfd','#bf96ff','#f67db1'].map((color,i)=>`<path d="M11 2a9 9 0 0 1 6.365 2.635" transform="rotate(${i*45-45} 11 11)" stroke="${color}" stroke-width="3.1"/>`).join('')}
   </svg>${edition(locale).theme}</a>`;
}
function reels(locale){
 const copy=edition(locale),play=window.FarlandFilms.glyph;
 return `<div class="edition-reels">
   <a class="edition-play" href="/portfolio/films/" data-film="highlights">${play}<span>${copy.animation}</span><bdi dir="ltr">00:35</bdi></a>
   <a class="edition-play" href="/portfolio/software/" data-film="software">${play}<span>${copy.software}</span><bdi dir="ltr">00:30</bdi></a>
 </div>`;
}
function watchGold(locale){
 return `<a class="edition-link watch-gold" data-film="software" href="/portfolio/software/#goldbrain">${window.FarlandFilms.glyph}<span>${edition(locale).gold}</span></a>`;
}
function opening(code,includeAlbum=false){
 const lang=code,ui=labels[lang],copy=edition(lang);
 const includeCase=id=>!window.STUDIO_VISIBLE_CASES || window.STUDIO_VISIBLE_CASES.includes(id);
 const navItem=(id,title)=>`<a href="#${id}">${esc(title)}</a>`;
 return `<a href="#main" class="skip">${ui.skip}</a><span id="top" aria-hidden="true"></span>
 <header class="site-header"><div class="nav-inner">
   ${brand(lang,'#top')}
   <nav id="site-nav" aria-label="${esc(ui.menu)}">
     <div class="studio-primary">${navItem('work',ui.work)}${window.STUDIO_SHORTS?.length?navItem('films',copy.films):''}${navItem('archive',copy.archive)}${navItem('contact',ui.contact)}</div>
     <div class="studio-more">
       ${navItem('labs',labTitles[lang])}${includeCase('personal')?navItem('journal',ui.galleryAction):''}${includeCase('apex')?navItem('screening',ui.theatre):''}${includeCase('music')?navItem('listening',ui.music):''}${navItem('about',ui.about)}
     </div>
   </nav>
   <div class="nav-tools">
     ${themeLink(lang,'studio')}<div id="studio-sound"></div><div id="studio-motion"></div>
     <label class="language">${icon('globe')}<select aria-label="${ui.lang}">${Object.entries(langNames).map(([k,v])=>`<option value="${k}" ${k===lang?'selected':''}>${v}</option>`).join('')}</select></label>
     <button class="nav-toggle" aria-label="${ui.menu}" aria-controls="site-nav" aria-expanded="false">${icon('menu')}${icon('close')}</button>
   </div>
 </div></header>
 <main id="main"><section class="hero edition-hero" id="identity"><canvas class="light-ribbons" aria-hidden="true" hidden></canvas><div class="hero-inner">
   <div class="hero-heading">
     <h1 class="edition-name" aria-label="${esc(ui.name)}"><span>${esc(ui.first)}</span> <span>${esc(ui.last)}</span></h1>
     <p class="edition-alias">${copy.alias}</p>
   </div>
   <div class="hero-details">
     <p class="edition-profession">${copy.profession}</p><p class="edition-intro">${copy.blurb}</p>
     ${reels(lang)}
     <div class="studio-index">
       <a class="edition-link studio-resume" href="/resume/${pageLocale(lang)}/">${copy.resume}${arrow}</a>
       <a class="edition-link studio-portfolio" href="/portfolio/" hreflang="en">${copy.portfolio}${arrow}</a>
       ${includeCase('goldbrain')?watchGold(lang):''}
     </div>
     ${ui.localeNotice?`<p class="locale-notice" lang="${lang}">${esc(ui.localeNotice)}</p>`:''}
   </div>
   <div id="identity-stage">${includeAlbum?window.identityMarkup(lang):''}</div></div></section>`;
}
const labTitles={fa:'ابزارهای استودیو',en:'Studio tools',zh:'工作室工具',ja:'制作ツール',ru:'Инструменты студии',es:'Herramientas de estudio',ko:'스튜디오 도구'};
if(window.STUDIO_PRERENDER){
 window.studioOpening=code=>opening(code,true)+'</main>';
 window.studioEdition={edition,brand,arrow,themeLink,reels,watchGold};
 return;
}
function labShelf(lang){
 const labels={
  fa:['تماشای ویدیو','زمان‌بندی حرکت','فریم‌ها را پخش کنید و فاصلهٔ بین آن‌ها را بسنجید.','تنظیم رنگ تصویر','رنگ‌ها را مقایسه کنید و خروجی PNG بگیرید.','ارائهٔ پودمان ۲','۲۲ صحنهٔ تعاملی · فارسی و انگلیسی'],
  en:['Watch demo','Motion Timing Desk','Play the frames and explore their spacing','Frame Grade','Compare color grades and export a PNG','ICT · Module 02','22 interactive scenes · Persian and English'],
  zh:['观看演示','动画时间轴','播放画面，观察帧与帧之间的间隔','画面调色','比较调色效果并导出 PNG','信息技术 · 模块 02','22 个互动场景 · 波斯语和英语'],
  ja:['デモを見る','モーション・タイミング','動きを再生してコマの間隔を比較','フレーム・カラー','色調を比較して PNG を保存','ICT 第2モジュール','22のシーン・ペルシア語と英語'],
  ru:['Смотреть демо','Студия движения','Воспроизведение и интервалы между кадрами','Цветокоррекция кадра','Сравнение цвета и экспорт PNG','ИКТ · Модуль 2','22 интерактивные сцены · персидский и английский'],
  es:['Ver demostración','Mesa de movimiento','Reproduce fotogramas y explora su ritmo','Color del fotograma','Compara colores y exporta PNG','TIC · Módulo 2','22 escenas interactivas · persa e inglés'],
  ko:['시연 보기','모션 타이밍 데스크','프레임 재생과 간격 비교','프레임 컬러','색상 비교 및 PNG 내보내기','ICT · 모듈 2','22개 인터랙티브 장면 · 페르시아어와 영어']
 }[lang];
 const edition=lang==='fa'?'fa':'en';
 const cards=[
 ['https://farlandgame.github.io/Office-Portfolio/projects/ict-module-02/?lang='+edition,'assets/lab-ict.webp',labels[5],labels[6]],
 ['lab/motion-timing-desk/?lang='+pageLocale(lang),'lab/motion-timing-desk/preview.webp',labels[1],labels[2],'motion-timing-desk'],
 ['lab/frame-grade/?lang='+pageLocale(lang),'lab/frame-grade/preview.webp',labels[3],labels[4],'frame-grade']
 ];
 return `<section id="labs" class="area lab-shelf"><h2>${labTitles[lang]}</h2><div>
   ${cards.map(([url,image,title,summary,chapter])=>`<article>
     <a class="lab-open" href="${url}"><img loading="lazy" width="640" height="360" src="${image}" alt=""><h3>${title}</h3><p>${summary}</p></a>
     ${chapter?`<a class="lab-watch" href="/portfolio/software/#${chapter}" data-film="software" aria-label="${labels[0]} · ${title}">${window.FarlandFilms.glyph}${labels[0]}</a>`:''}
   </article>`).join('')}
 </div></section>`;
}
// Mount the gallery, media and motion loop only when the portfolio is shown.
let behindIntro=document.documentElement.classList.contains('farland-opening-v4');
function render(){
 if(behindIntro)return;
 const currentSong=document.querySelector("#listening audio");
 const songState=currentSong?{index:Number(currentSong.dataset.track),time:currentSong.currentTime,playing:!currentSong.paused && !currentSong.ended}:null;
 document.querySelectorAll("audio,video").forEach(media=>media.pause());
 const ui=t(); document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.title=`${ui.identity} | Farland_game`;
 const repos=(window.PORTFOLIO_REPOSITORIES||[]).filter(p=>!['farlandgame','farlandgame.github.io','personal-portfolio'].includes(p.name.toLowerCase()));
 const content=`${opening(lang)}
 ${window.FarlandFilms?.shelf(lang)||''}
 <section id="work" class="work-gallery"><div id="work-wall"></div></section>
 ${labShelf(lang)}
 <section id="updates" class="news-strip" hidden><div class="area news-inner"><h2>${esc(ui.latest)}</h2><ol></ol></div></section>
 <div id="journal"></div>
 <section class="screening" id="screening"><div class="area"><p class="kicker"><i></i>THE APEX</p><h2>${ui.screen}</h2><div id="cut-room"></div><a class="screening-case button ghost" href="work/apex/${pageLocale(lang)}/#screening">${icon('play')}${esc(ui.behindApex)}</a></div></section>
 <section id="listening" class="listening"><div id="listening-room" class="area"></div></section>
 <section class="area archive" id="archive">${window.FarlandWall.heading('h2',lang,ui)}${window.FarlandWall.controls(lang,ui,[])}<div class="archive-feedback"><span id="archive-count" aria-live="polite"></span><button class="text-btn" type="button" id="archive-reset" hidden>${ui.clear}</button></div><div class="archive-grid" id="archive-grid"></div><div class="wall-actions"><button class="archive-go" type="button" id="archive-more" hidden>${ui.showMore}</button><a id="archive-full" class="wall-full" href="/archive/${pageLocale(lang)}/">${window.FarlandWall.edition[lang].full} <span aria-hidden="true">↗</span></a></div>
 <details class="repositories"><summary>${ui.repos}</summary><div>${repos.map(r=>`<a href="${esc(r.url)}" dir="ltr">${esc(r.name)}</a>`).join('')}</div></details></section>
 <section id="about" class="about"><div class="area about-layout"><figure>${img('portrait-editorial.webp',ui.aboutCaption)}<figcaption>${ui.aboutCaption}</figcaption></figure><div><p class="kicker"><i></i>FARLAND_GAME</p><h2>${ui.aboutTitle}</h2><p>${ui.aboutBody}</p><details class="stage-name"><summary>${esc(ui.stageName)}</summary><blockquote class="signature" lang="en" dir="ltr">${signature}</blockquote></details><div class="about-links"><a href="#journal">${icon('camera')}${ui.storyLink}</a><a href="${home}/FarlandGame/blob/main/docs/credentials/README.${pageLocale(lang)}.md">${icon('book')}${ui.credLink}</a></div></div></div></section></main>
 <footer id="contact"><div class="area"><div class="contact-row"><div><p class="kicker" aria-hidden="true"><i></i></p><h2>${ui.contactTitle}</h2></div><div class="email-line"><a href="mailto:${contact}" dir="ltr">${contact}</a><button class="circle" data-copy aria-label="${ui.copy}" title="${ui.copy}">${icon('copy')}</button><small role="status" id="copy-status"></small></div></div><div class="footer-tail"><span>© ${esc(ui.identity)} · <bdi>Farland_game</bdi></span><div><a href="${home}">GitHub</a><a href="https://www.youtube.com/@Farland_animation">YouTube</a><a href="https://www.instagram.com/farland_game/">Instagram</a><a href="${journal}links/?lang=${pageLocale(lang)}">${ui.links}</a></div><a href="#top">${ui.backTop}</a></div></div></footer><dialog id="case-dialog" aria-labelledby="case-title"></dialog>`;
 if(root.dataset.prerendered && root.querySelector(".edition-hero")) {
   // Preserve the actual LCP image node. Moving it to a new parent also repaints it in Chromium.
   const next=document.createElement('template');
   next.innerHTML=content;
   const nextMain=next.content.querySelector('main');
   const currentMain=root.querySelector('main');
   // The static Persian header is built before extra-locales.js is loaded.
   // Refresh its menu even if the opening language was also Persian.
   root.querySelector('header').replaceChildren(...next.content.querySelector('header').childNodes);
   if(root.dataset.prerendered!==lang) {
     root.querySelector('.skip').textContent=ui.skip;
     for(const selector of ['.hero-heading','.hero-details']){
       root.querySelector(selector).replaceChildren(...nextMain.querySelector(selector).childNodes);
     }
   }
   nextMain.querySelector('#identity').remove();
   currentMain.append(...nextMain.children);
   root.append(next.content.querySelector('footer'),next.content.querySelector('#case-dialog'));
   delete root.dataset.prerendered;
 }else {root.innerHTML=content;delete root.dataset.prerendered}
 // An explicit link still carries the edition if this browser blocks storage.
 const theme=document.documentElement.dataset.farlandTheme;
 const resume=root.querySelector('.studio-resume');
 if(resume&&theme){
   const address=new URL(resume.href);
   address.searchParams.set('theme',theme);
   resume.href=address.href;
 }
 const visibleCases=new Set(projects.map(p=>p.id));
 for(const [id,section] of [['apex','screening'],['personal','journal'],['music','listening']]){
   if(!visibleCases.has(id)){
     document.getElementById(section)?.remove();
     root.querySelectorAll('a[href="#'+section+'"],a[href^="work/'+id+'/"]').forEach(a=>a.remove());
   }
 }
 const mediaLocale=lang==='zh'?lang:pageLocale(lang);
 window.mountIdentity(document.getElementById('identity-stage'),lang);
 window.mountShowcase(document.getElementById('work-wall'),lang);
 if(visibleCases.has('music'))window.mountListening(document.getElementById('listening-room'),lang,songState);
 window.mountDiscovery(lang,archiveState);
 window.mountStudioSound?.(document.getElementById('studio-sound'),lang);

 if(visibleCases.has('personal') && typeof window.mountJournal==='function')window.mountJournal(document.getElementById('journal'),mediaLocale);
 if(visibleCases.has('apex') && typeof window.mountCutRoom==='function')window.mountCutRoom(document.getElementById('cut-room'),mediaLocale);
 const d=document.getElementById('case-dialog');d.addEventListener('cancel',ev=>{ev.preventDefault();closeCase()});d.addEventListener('close',()=>{preventScroll();lastFocus?.focus({preventScroll:true})});
 route();
 window.mountStudioMotion?.();
}
function changeLang(l){if(!Object.hasOwn(labels,l))return; const activeAnchor=Array.from(document.querySelectorAll('main > [id],footer')).find(s=>s.getBoundingClientRect().bottom>120)?.id;lang=l;
 try{localStorage.setItem('farland-language',lang)}catch{}
 try{
   const url=new URL(location.href);
   url.searchParams.set('lang',lang);
   if(url.href!==location.href)history.replaceState(history.state,'',url);
 }catch{} // A sandboxed page can change language even without history access.
 render();
 if(!root.inert){
   if(activeAnchor&&!location.hash.startsWith('#project/'))document.getElementById(activeAnchor)?.scrollIntoView({behavior:'instant',block:'start'});
   document.querySelector('.language select')?.focus({preventScroll:true});
 }
}
window.FarlandSetLanguage=code=>{const l=normalize(code);if(!Object.hasOwn(labels,l))return false;if(l!==lang)changeLang(l);return true;};
function closeNav(){const m=document.querySelector('.nav-toggle');if(m){m.setAttribute('aria-expanded','false');document.getElementById('site-nav').classList.remove('shown')}}
root.addEventListener('change',e=>{if(e.target.matches('.language select'))changeLang(e.target.value)});
root.addEventListener('click',async e=>{
 const el=e.target.closest('a,button,dialog');if(!el)return;
 if(el.id==='case-dialog'&&e.target===el){const b=el.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeCase();return}
 if(el.matches('[data-project]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();lastFocus=el;history.pushState({projectFromSite:true},'',el.href);route();return}
 if(el.matches('[data-close]'))closeCase();
 if(el.matches('.nav-toggle')){
   const nav=document.getElementById('site-nav');
   const opened=nav.classList.toggle('shown');
   el.setAttribute('aria-expanded',String(opened));
   if(opened){
     const first=nav.querySelector(matchMedia('(min-width:1081px)').matches?'.studio-more a':'.studio-primary a');
     first?.focus({preventScroll:true});
   }
 }
 if(el.closest('#site-nav'))closeNav();
 if(el.matches('[data-copy]')){const s=document.getElementById('copy-status');let copied=false;try{await navigator.clipboard.writeText(contact);copied=true}catch{const range=document.createRange();range.selectNodeContents(document.querySelector('.email-line a'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);try{copied=document.execCommand('copy')}catch{}}
 s.textContent=copied?t().copied:t().copyFail;clearTimeout(resetFocus);resetFocus=setTimeout(()=>s.textContent='',3200)}
});
for(const type of ['pointerdown','focusin']){
 document.addEventListener(type,event=>{
   if(!event.target.closest?.('#site-nav,.nav-toggle') && document.querySelector('.nav-toggle[aria-expanded=true]'))closeNav();
 });
}
window.addEventListener('hashchange',route);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.nav-toggle')?.getAttribute('aria-expanded')==='true'){closeNav();document.querySelector('.nav-toggle').focus()}});
// Cyan opens the water onto the actual page. Translate the inert portrait
// before the surface breaks, without running any background media or galleries.
let revealObserver;
function prepareReveal(){
 if(!behindIntro || !document.documentElement.classList.contains('cyan-breach'))return;
 if(root.dataset.prerendered && root.dataset.prerendered!==lang){
   root.innerHTML=opening(lang,true)+'</main>';
   root.dataset.prerendered=lang;
 }
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='fa'?'rtl':'ltr';
}
function showPortfolio(){
 revealObserver?.disconnect();
 behindIntro=false;
 render();
 if(location.hash&&!location.hash.startsWith('#project/'))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
}
if(behindIntro){
 revealObserver=new MutationObserver(prepareReveal);
 revealObserver.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 prepareReveal();
 window.addEventListener('farland:intro-end',showPortfolio,{once:true});
}
else showPortfolio();
})();
