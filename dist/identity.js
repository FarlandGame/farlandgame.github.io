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
 {id:'profile',file:'bardiya-kabir.webp',
  title:words('پرترهٔ من','My portrait','私の写真','Мой портрет'),
  tab:words('عکس اصلی','Profile','プロフィール','Профиль'),
  alt:words('بردیا علیزاده، ملقب به کبیر، با تی‌شرت تیره در نور کم','Bardiya Alizadeh (Kabir) in a dark T-shirt in low light','薄暗い場所で黒いTシャツを着たバルディヤ・アリザデ（カビール）','Бардия Ализаде (Кабир) в тёмной футболке при приглушённом свете'),
  note:words('برای عکس پروفایلم همین قابِ دوربین را بدون روتوش انتخاب کردم.','I chose this photograph straight from the camera, without retouching.','撮影したままの、レタッチをしていない一枚を選びました。','Для профиля я выбрал фотографию без ретуши.')},
 {id:'editorial',file:'portrait-editorial.webp',path:'personal-137',
  title:words('از ژست تا تصویر','From pose to portrait','ポーズから作品へ','От позы до портрета'),
  tab:words('پرتره','Portrait','ポートレート','Портрет'),
  alt:words('بردیا در پرترهٔ نشسته با کت مشکی و نور گرم','Bardiya seated in a black jacket in a warm, low-lit scene','暖かい照明の中で黒い上着を着て座るバルディヤ','Бардия в чёрном пиджаке в тёплом свете'),
  note:words('اول خودم در همین حالت نشستم و عکس گرفتم. بعد در بلندر و فتوشاپ رویش کار کردم و با هوش مصنوعی لباس و محیط را تغییر دادم.','I posed for the photograph first. Then I worked on it in Blender and Photoshop, using AI to change the clothes and setting.','まず自分でポーズを取り、撮影しました。BlenderとPhotoshopで加工し、服装と背景にはAIを使っています。','Сначала я сфотографировался в этой позе. Потом работал над снимком в Blender и Photoshop, а одежду и обстановку изменил с помощью ИИ.')},
 {id:'suit',file:'portrait-suit.webp',path:'personal-132',
  title:words('کت‌وشلوار و کراوات قرمز','The red tie','スーツと赤いネクタイ','Костюм и красный галстук'),
  tab:words('کت‌وشلوار','Red tie','スーツ','Костюм'),
  alt:words('نسخهٔ کت‌وشلواری پرترهٔ بردیا با کراوات قرمز','Bardiya’s suit variation of his portrait with a red tie','赤いネクタイとスーツを着たバルディヤのポートレート','Вариант портрета Бардии в костюме с красным галстуком'),
  note:words('در این نسخه، کراوات قرمز روی کت تیره به چشم می‌آید.','A red tie stands out against the dark jacket in this version.','このバージョンでは、ダークスーツに赤いネクタイが映えます。','В этом варианте красный галстук выделяется на фоне тёмного пиджака.')}
];
const expand='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const close='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12m0-12L6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
const chevron=d=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${d==='right'?'m9 5 7 7-7 7':'m15 5-7 7 7 7'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
window.identityMarkup=function identityMarkup(lang,src=p=>'assets/'+p.file){
 if(!Object.hasOwn(labels.album,lang))lang='en';
 const l=k=>labels[k][lang],rtl=lang==='fa';
 const {background='',lens='',mark=''}=window.FarlandPortrait||{};
 return `<section class="ident-atlas" data-photo="${photos[0].id}" aria-label="${l('album')}">
   <div class="ident-scene">
   <button type="button" class="ident-portrait" aria-label="${l('enlarge')}">${background}<span class="ident-plate portrait-plate">${lens}<span class="ident-focus portrait-crop"><img class="ident-live" src="${src(photos[0])}" alt="${photos[0].alt[lang]}" fetchpriority="high" decoding="async" width="1600" height="1200"></span>${mark}</span><span class="ident-zoom">${expand}</span></button></div>
   <div class="ident-legend"><span class="ident-caption" aria-live="polite">${photos[0].title[lang]}</span>
   <div class="ident-choices" role="group" aria-label="${l('album')}">${photos.map((p,i)=>`<button type="button" data-ident="${i}" aria-pressed="${i===0}" tabindex="${i===0?0:-1}" aria-label="${p.title[lang]}" title="${p.title[lang]}"><img src="${src(p)}" loading="lazy" width="112" height="63" alt="" decoding="async"><span>${p.tab[lang]}</span></button>`).join('')}</div>
   <span class="ident-index" dir="ltr">01 / ${String(photos.length).padStart(2,'0')}</span></div>
   <dialog class="ident-dialog" aria-label="${l('album')}"><div class="ident-view-head"><span class="ident-view-title" aria-live="polite"></span><button type="button" class="ident-close" aria-label="${l('close')}" autofocus>${close}</button></div>
   <div class="ident-full"><img alt=""></div><div class="ident-view-foot"><div><p></p><a></a></div><div class="ident-controls"><button type="button" class="ident-prev" aria-label="${l('prev')}">${chevron(rtl?'right':'left')}</button><button type="button" class="ident-next" aria-label="${l('next')}">${chevron(rtl?'left':'right')}</button></div></div></dialog></section>`;
};
const zh={
 album:'巴尔迪亚的肖像',enlarge:'查看完整照片',close:'关闭照片',prev:'上一张照片',next:'下一张照片',source:'图片来源'
};
for(const [key,value] of Object.entries(zh))labels[key].zh=value;
const portraits={
 profile:['我的照片','头像','巴尔迪亚·阿里扎德（卡比尔）身穿深色 T 恤，光线柔和。','我选了这张未经修饰的原照作为头像。'],
 suit:['西装和红领带','红领带','身穿西装、系着红领带的巴尔迪亚。','这张照片里，红领带在深色西装的衬托下格外醒目。'],
 editorial:['从摆姿势到完成肖像','肖像','巴尔迪亚穿着黑色外套，坐在昏暗的暖光中。','我先摆好姿势拍了一张照片，然后用 Blender 和 Photoshop 加工，再用 AI 改变衣着和场景。']
};
for(const p of photos){
 [p.title.zh,p.tab.zh,p.alt.zh,p.note.zh]=portraits[p.id]||[p.title.en,p.tab.en,p.alt.en,p.note.en];
}
const extra={
 es:{
   labels:['Retratos de Bardiya','Ver foto completa','Cerrar foto','Foto anterior','Foto siguiente','Origen de la foto'],
   profile:['Mi foto','Perfil','Bardiya Alizadeh (Kabir) con camiseta oscura y luz tenue','Para mi perfil elegí esta fotografía sin retocar.'],
   suit:['La corbata roja','Corbata roja','Versión del retrato de Bardiya con traje y corbata roja.','En esta versión, la corbata roja destaca sobre la chaqueta oscura.'],
   editorial:['De la pose al retrato','Retrato','Bardiya sentado con una chaqueta negra bajo una luz cálida.','Primero me fotografié en esta pose. Después trabajé en Blender y Photoshop y usé IA para cambiar la ropa y el entorno.']
 },
 ko:{
   labels:['바르디야의 인물 사진','전체 사진 보기','사진 닫기','이전 사진','다음 사진','사진 출처'],
   profile:['내 사진','프로필','어두운 조명 아래 짙은 색 티셔츠를 입은 바르디야 알리자데(카비르)','프로필 사진으로 보정하지 않은 원본을 골랐어요.'],
   suit:['빨간 넥타이','넥타이','정장을 입고 빨간 넥타이를 맨 바르디야.','이 사진에서는 어두운 정장에 빨간 넥타이가 돋보여요.'],
   editorial:['포즈에서 인물 사진까지','인물 사진','따뜻한 조명 아래 검은 재킷을 입고 앉은 바르디야.','먼저 이 자세로 사진을 찍었습니다. Blender와 Photoshop으로 작업한 뒤 AI를 사용해 옷과 배경을 바꿨습니다.']
 }
};
for(const [lang,data] of Object.entries(extra)){
 Object.keys(labels).forEach((key,i)=>{labels[key][lang]=data.labels[i]});
 for(const p of photos)[p.title[lang],p.tab[lang],p.alt[lang],p.note[lang]]=data[p.id];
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
  const link=dlg.querySelector('.ident-view-foot a');link.textContent=l('source');link.href=!p.path?src(p):`https://github.com/FarlandGame/Personal-Portfolio/blob/main/stories/${p.path}.${window.FarlandWall.pageLocale(lang)}.md`;
 };
 let running=null;
 function select(next,animated=true){
  const prev=chosen;chosen=(next+photos.length)%photos.length;const p=photos[chosen];atlas.dataset.photo=p.id;
  if(live.src!==src(p))live.src=src(p);live.alt=p.alt[lang];b.setAttribute('aria-label',l('enlarge')+' · '+p.title[lang]);caption.textContent=p.title[lang];
  index.textContent=String(chosen+1).padStart(2,'0')+' / '+String(photos.length).padStart(2,'0');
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
 dispose=()=>{running?.cancel();if(dlg.open)dlg.close();signaler.abort();document.documentElement.classList.remove('ident-modal-open')};
};
})();
