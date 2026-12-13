(function identity(){
'use strict';
const assetBase=new URL('assets/',document.currentScript?.src||document.baseURI);
const words=(fa,en,ja,ru)=>({fa,en,ja,ru});
const labels={
 album:words('آلبوم بردیا','Bardiya’s portraits','バルディヤのポートレート','Портреты Бардии'),
 enlarge:words('دیدن عکس کامل','View full photograph','写真を大きく表示','Открыть фотографию'),
 close:words('بستن عکس','Close photograph','写真を閉じる','Закрыть фотографию'),
 prev:words('عکس قبلی','Previous photograph','前の写真','Предыдущее фото'),
 next:words('عکس بعدی','Next photograph','次の写真','Следующее фото'),
 source:words('منبع عکس','Image source','写真の出典','Источник фотографии')
};
const photos=[
 {id:'profile',file:'identity-github.jpg',link:'https://github.com/FarlandGame',tint:'#be9aff',
  title:words('پروفایل گیت‌هابم','My GitHub portrait','GitHubのプロフィール写真','Мой портрет в GitHub'),
  tab:words('گیت‌هاب','GitHub','GitHub','GitHub'),
  alt:words('پرترهٔ بردیا با پیراهن بنفش در عکس فعلی گیت‌هاب','Bardiya in a plum shirt in his current GitHub avatar','現在のGitHubアイコン。紫のシャツを着たバルディヤ','Бардия в сливовой рубашке на действующей аватарке GitHub'),
  note:words('این همان پرتره‌ای است که برای پروفایل گیت‌هابم انتخاب کردم.','This is the portrait I chose for my GitHub profile.','自分のGitHubプロフィールに選んだ一枚です。','Именно этот портрет я выбрал для своего профиля в GitHub.')},
 {id:'suit',file:'portrait-suit.webp',path:'personal-132',tint:'#ff82bb',
  title:words('کت‌وشلوار و کراوات قرمز','The red tie','スーツと赤いネクタイ','Костюм и красный галстук'),
  tab:words('کت‌وشلوار','Red tie','スーツ','Костюм'),
  alt:words('نسخهٔ کت‌وشلواری پرترهٔ بردیا با کراوات قرمز','Bardiya’s suit variation of his portrait with a red tie','赤いネクタイとスーツを着たバルディヤのポートレート','Вариант портрета Бардии в костюме с красным галстуком'),
  note:words('بین نسخه‌های عکس پروفایلم، این یکی را از همه بیشتر دوست دارم.','Of the versions of my profile portrait, this one is my favourite.','プロフィール写真のバリエーションの中で、これがいちばんのお気に入りです。','Из всех вариантов моего портрета для профиля этот мне нравится больше всего.')},
 {id:'child',file:'identity-child-sunglasses.jpg',path:'personal-061',tint:'#e8e4b7',
  title:words('عینک آفتابیِ کودکی','My childhood sunglasses','幼い頃のサングラス','Мои детские очки'),
  tab:words('کودکی','Childhood','子ども時代','Детство'),
  alt:words('بردیا در کودکی با عینک آفتابی بزرگ و پیراهن سبز و نارنجی','Bardiya as a child wearing large sunglasses and a green and orange shirt','大きなサングラスと緑とオレンジのシャツを着た幼いバルディヤ','Маленький Бардия в больших тёмных очках и зелёно-оранжевой футболке'),
  note:words('حدود یک تا دو ساله بودم. این تصویر را سال‌ها بعد از روی عکس آلبوم گرفتم.','I was about one or two. Years later I took this picture of the print in our family album.','1、2歳の頃の一枚です。何年も後に、家族のアルバムにある写真を撮り直しました。','Мне было около года или двух. Много лет спустя я переснял эту фотографию из семейного альбома.')},
 {id:'editorial',file:'portrait-editorial.webp',path:'personal-137',tint:'#f88283',
  title:words('از ژست تا تصویر','From pose to portrait','ポーズから作品へ','От позы до портрета'),
  tab:words('پرتره','Portrait','ポートレート','Портрет'),
  alt:words('بردیا در پرترهٔ نشسته با کت مشکی و نور گرم','Bardiya seated in a black jacket in a warm, low-lit scene','暖かい照明の中で黒い上着を着て座るバルディヤ','Бардия в чёрном пиджаке в тёплом свете'),
  note:words('اول خودم در همین حالت نشستم و عکس گرفتم. بعد در بلندر و فتوشاپ رویش کار کردم و با هوش مصنوعی لباس و محیط را تغییر دادم.','I posed for the photograph first. Then I worked on it in Blender and Photoshop, using AI to change the clothes and setting.','まず自分でポーズを取り、撮影しました。BlenderとPhotoshopで加工し、服装と背景にはAIを使っています。','Сначала я сфотографировался в этой позе. Потом работал над снимком в Blender и Photoshop, а одежду и обстановку изменил с помощью ИИ.')}
];
const expand='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const close='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const chevron=d=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${d==='right'?'m9 5 7 7-7 7':'m15 5-7 7 7 7'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const orbit=`<svg class="ident-orbits" viewBox="0 0 600 460" preserveAspectRatio="none" fill="none" aria-hidden="true">
 <ellipse class="ident-orbit-soft" cx="300" cy="228" rx="262" ry="108" transform="rotate(-32 300 228)"/>
 <ellipse class="ident-orbit-hair" cx="301" cy="225" rx="251" ry="108" transform="rotate(29 301 225)"/>
 <path class="ident-orbit-dash" d="M55 298C60 197 195 85 364 62c90-12 153-4 181 19"/>
 <path class="ident-spark" d="M484 50q-2 11-12 13 10 2 12 13 2-11 12-13-10-2-12-13Z"/>
 <path class="ident-spark tiny" d="M93 343q-1 7-8 8 7 2 8 9 1-7 8-9-7-1-8-8Z"/></svg>`;
window.identityMarkup=function identityMarkup(lang,src=p=>'assets/'+p.file){
 if(!Object.hasOwn(labels.album,lang))lang='en';
 const l=k=>labels[k][lang],rtl=lang==='fa';
 return `<section class="ident-atlas" data-photo="profile" aria-label="${l('album')}">
   <div class="ident-scene">${orbit}<div class="ident-core"><div class="ident-sweep" aria-hidden="true"></div>
   <button type="button" class="ident-portrait" aria-label="${l('enlarge')}"><img class="ident-live" src="${src(photos[0])}" alt="${photos[0].alt[lang]}" fetchpriority="high" decoding="async" width="460" height="460"><span class="ident-zoom">${expand}</span></button></div>
   <button type="button" class="ident-memory"><img src="${src(photos[2])}" alt="" width="90" height="115"><span>${photos[2].tab[lang]}</span></button></div>
   <div class="ident-legend"><span class="ident-caption" aria-live="polite">${photos[0].title[lang]}</span><span class="ident-track" aria-hidden="true"><i></i></span><span class="ident-index" dir="ltr">01 / 04</span></div>
   <div class="ident-choices" role="group" aria-label="${l('album')}">${photos.map((p,i)=>`<button type="button" data-ident="${i}" aria-pressed="${i===0}" tabindex="${i===0?0:-1}" aria-label="${p.title[lang]}" title="${p.title[lang]}"><img src="${src(p)}" width="58" height="44" alt="" decoding="async"><span>${p.tab[lang]}</span></button>`).join('')}</div>
   <dialog class="ident-dialog" aria-label="${l('album')}"><div class="ident-view-head"><span class="ident-view-title" aria-live="polite"></span><button type="button" class="ident-close" aria-label="${l('close')}" autofocus>${close}</button></div>
   <div class="ident-full"><img alt=""></div><div class="ident-view-foot"><div><p></p><a></a></div><div class="ident-controls"><button type="button" class="ident-prev" aria-label="${l('prev')}">${chevron(rtl?'right':'left')}</button><button type="button" class="ident-next" aria-label="${l('next')}">${chevron(rtl?'left':'right')}</button></div></div></dialog></section>`;
};
const zh={
 album:'巴尔迪亚的肖像',enlarge:'查看完整照片',close:'关闭照片',prev:'上一张照片',next:'下一张照片',source:'图片来源'
};
for(const [key,value] of Object.entries(zh))labels[key].zh=value;
const portraits={
 profile:['我的 GitHub 头像','GitHub','穿着紫色衬衫的巴尔迪亚，这是他现在的 GitHub 头像。','这是我为 GitHub 主页选的肖像。'],
 suit:['西装和红领带','红领带','身穿西装、系着红领带的巴尔迪亚。','在我的几版头像中，我最喜欢这张。'],
 child:['小时候的太阳镜','童年','小时候的巴尔迪亚戴着大太阳镜，穿着绿橙相间的衬衫。','当时我大约一两岁。多年后，我翻拍了家庭相册里的这张照片。'],
 editorial:['从摆姿势到完成肖像','肖像','巴尔迪亚穿着黑色外套，坐在昏暗的暖光中。','我先摆好姿势拍了一张照片，然后用 Blender 和 Photoshop 加工，再用 AI 改变衣着和场景。']
};
for(const p of photos){
 [p.title.zh,p.tab.zh,p.alt.zh,p.note.zh]=portraits[p.id]||[p.title.en,p.tab.en,p.alt.en,p.note.en];
}
let chosen=0,dispose=()=>{};
window.mountIdentity=function mountIdentity(host,locale='fa'){
 dispose();if(!host)return;
 const lang=Object.hasOwn(labels.album,locale)?locale:'en',rtl=lang==='fa';
 const l=k=>labels[k][lang],src=p=>new URL(p.file,assetBase).href;
 const signaler=new AbortController(),events={signal:signaler.signal};
 if(!host.querySelector('.ident-atlas')) host.innerHTML=window.identityMarkup(lang,src);
 const atlas=host.querySelector('.ident-atlas'),b=host.querySelector('.ident-portrait'),live=b.querySelector('.ident-live'),caption=host.querySelector('.ident-caption'),index=host.querySelector('.ident-index'),buttons=[...host.querySelectorAll('[data-ident]')],dlg=host.querySelector('.ident-dialog'),full=dlg.querySelector('.ident-full img'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),canMove=()=>!reduced.matches&&document.documentElement.dataset.studioMotion!=='off';
 // The first portrait was painted from static HTML. Localize its controls in place.
 atlas.setAttribute('aria-label',l('album'));
 host.querySelector('.ident-choices').setAttribute('aria-label',l('album'));
 dlg.setAttribute('aria-label',l('album'));
 for(const [selector,label] of [['.ident-close','close'],['.ident-prev','prev'],['.ident-next','next']]) {
   const button=dlg.querySelector(selector);
   button.setAttribute('aria-label',l(label));
   if(label!=='close') button.innerHTML=chevron((label==='prev')===rtl?'right':'left');
 }
 buttons.forEach((button,i)=>{
   button.querySelector('span').textContent=photos[i].tab[lang];
   button.setAttribute('aria-label',photos[i].title[lang]);
   button.title=photos[i].title[lang];
 });
 const updateFull=()=>{
  const p=photos[chosen];full.src=src(p);full.alt=p.alt[lang];
  dlg.querySelector('.ident-view-title').textContent=p.title[lang];dlg.querySelector('.ident-view-foot p').textContent=p.note[lang];
  const link=dlg.querySelector('.ident-view-foot a');link.textContent=l('source');link.href=p.link||`https://github.com/FarlandGame/Personal-Portfolio/blob/main/stories/${p.path}.${window.FarlandWall.pageLocale(lang)}.md`;
 };
 const memory=atlas.querySelector('.ident-memory'),memoryImg=memory.querySelector('img'),memoryTitle=memory.querySelector('span');
 memory.addEventListener('click',()=>select(chosen===2?0:2),events);
 let running=null;
 function select(next,animated=true){
  const prev=chosen;chosen=(next+photos.length)%photos.length;const p=photos[chosen];atlas.dataset.photo=p.id;atlas.style.setProperty('--ident-tint',p.tint);
  if(live.src!==src(p))live.src=src(p);live.alt=p.alt[lang];b.setAttribute('aria-label',l('enlarge')+' · '+p.title[lang]);caption.textContent=p.title[lang];
  index.textContent=String(chosen+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
  const companion=photos[chosen===2?0:2];
  if(memoryImg.src!==src(companion))memoryImg.src=src(companion);memoryTitle.textContent=chosen===2?photos[0].tab[lang]:photos[2].tab[lang];
  memory.setAttribute('aria-label',companion.title[lang]);memory.dataset.companion=companion.id;
  buttons.forEach((btn,i)=>{btn.setAttribute('aria-pressed',String(i===chosen));btn.tabIndex=i===chosen?0:-1});
  if(running)running.cancel();
  if(animated&&prev!==chosen&&canMove()&&live.animate)running=live.animate([{opacity:.25,transform:'scale(1.04)'},{opacity:1,transform:'scale(1)'}],{duration:330,easing:'cubic-bezier(.16,.76,.25,1)'});
  if(dlg.open)updateFull();
 }
 buttons.forEach((btn,i)=>btn.addEventListener('click',()=>select(i),events));
 const advance=(ev,focus)=>{
  let next;if(ev.key==='Home')next=0;else if(ev.key==='End')next=photos.length-1;else if(ev.key==='ArrowRight')next=chosen+(rtl?-1:1);else if(ev.key==='ArrowLeft')next=chosen+(rtl?1:-1);else return;
  ev.preventDefault();select(next);if(focus)buttons[chosen].focus({preventScroll:true});
 };
 host.querySelector('.ident-choices').addEventListener('keydown',e=>advance(e,true),events);
 dlg.addEventListener('keydown',e=>advance(e,false),events);
 dlg.querySelector('.ident-prev').addEventListener('click',()=>select(chosen-1),events);
 dlg.querySelector('.ident-next').addEventListener('click',()=>select(chosen+1),events);
 dlg.querySelector('.ident-close').addEventListener('click',()=>dlg.close(),events);
 dlg.addEventListener('click',e=>{if(e.target===dlg){const box=dlg.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dlg.close()}},events);
 dlg.addEventListener('close',()=>{document.documentElement.classList.remove('ident-modal-open');if(b.isConnected)b.focus({preventScroll:true})},events);
 let swipedAt=-Infinity;
 const swipe=target=>{
  let start=null;
  target.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.isPrimary)start={x:e.clientX,y:e.clientY}},events);
  target.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
   if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4){swipedAt=performance.now();select(chosen+(dx<0?(rtl?-1:1):(rtl?1:-1)))}},events);
  target.addEventListener('pointercancel',()=>{start=null},events);
 };
 swipe(b);swipe(dlg.querySelector('.ident-full'));
 b.addEventListener('click',()=>{if(performance.now()-swipedAt<350)return;updateFull();dlg.showModal();document.documentElement.classList.add('ident-modal-open')},events);
 select(chosen,false);
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{atlas.classList.toggle('ident-visible',entries[0].isIntersecting)}):null;
 if(observer)observer.observe(atlas);else atlas.classList.add('ident-visible');
 dispose=()=>{observer?.disconnect();running?.cancel();if(dlg.open)dlg.close();signaler.abort();document.documentElement.classList.remove('ident-modal-open')};
};
})();
