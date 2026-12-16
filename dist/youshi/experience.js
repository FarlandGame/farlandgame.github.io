'use strict';
let photoIndex=0,lightbox=null,appearObserver,scrollFrame=0;
const portraits=['assets/studio.webp','assets/ai-window.webp','assets/consult.webp','assets/ai-reading.webp','assets/doctor.jpg'];
const officePhotos=['assets/door.webp','assets/reception.webp','assets/waiting.webp'];
const locator='https://nshn.ir/?destination=35.7259505,51.4269979&vehicle=d';
const movementOK=clinicPreferences.smooth;
paths.zoom='<path d="M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6"/><path d="m3 3 6 6m6 6 6 6"/>';
paths.zoomIn='<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>';
paths.route='<path d="m12 2 10 10-10 10L2 12z"/><path d="M8.5 15v-3a1 1 0 0 1 1-1H16m-2.5-2.5L16 11l-2.5 2.5"/>';
paths.pause='<path stroke-width="3" d="M8 5v14m8-14v14"/>';
paths.play='<path d="M6 4v16l13-8z"/>';
paths.backTop='<path d="m5 11 7-7 7 7m-7-7v16"/>';
paths.grid='<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>';
const registry='https://membersearch.irimc.org/member/profile?id=6ac85996-21da-4de8-9ab1-18f66d242ee0';
paths.files='<path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M7 9l5-5 5 5m-5-5v12"/>';
function photoLabels(office=false){
 if(office)return t(['ورودی ساختمان','پذیرش مطب','سالن انتظار'],['Building entrance','Reception','Waiting room']);
 return t(['پرترهٔ روبه‌رو','کنار پنجره','پشت میز','در حال مطالعه','عکس اصلی دکتر یوشی · داروها'],['Front portrait','By the window','At the desk','Reading','Original portrait · Darooha'])
}
function bioSection(){
 const info=photoLabels();
 return `<section id="about" class="about">
 <div class="inner about-layout">
 <div class="about-copy reveal">
 <div class="kicker">${t('دربارهٔ پزشک','Meet the doctor')}</div>
 <h2>${nameOfDoctor()}</h2>
 <h3>${speciality()}</h3>
 <div class="id-line">${icon('license')}<a target="_blank" rel="noopener noreferrer" href="${registry}">${t('شمارهٔ نظام پزشکی ۲۳۱۸۶','Medical Council No. 23186')}${icon(en?'right':'left')}</a></div>
 <p>${t('برای مشاورهٔ جراحی بینی یا گوش می‌توانید به مطب دکتر یوشی در خیابان میرعماد تهران مراجعه کنید. پیش از مراجعه، زمان ویزیت را با پذیرش هماهنگ کنید.','The practice is on Mir Emad Street in Tehran. To discuss nasal or ear surgery with Dr. Youshi, please call reception to arrange your visit.')}</p>
 <div class="row">${btn('prep',prepareText(),'task','outline')}${btn('contact',contactText(),'phone','text')}</div>
 </div>
 <figure class="doctor-album reveal">
 <div class="album-main"><button class="album-open" data-action="doc-zoom" aria-label="${t('بزرگ‌نمایی عکس پزشک','Open portrait')}">
 ${portraits.map((src,i)=>`<img src="${src}" alt="${info[i]}" aria-hidden="${i!==photoIndex}" class="album-page ${i===portraits.length-1?'official-photo':''} ${i===photoIndex?'active':''} page-${i}" loading="lazy" />`).join('')}
 <span class="expand">${icon('zoom')}</span></button>
 <div class="photo-meta"><span class="doctor-caption" aria-live="polite">${info[photoIndex]}</span><bdi dir="ltr">${num('0'+(photoIndex+1)+' / 0'+portraits.length)}</bdi></div>
 <div class="thumbs">${portraits.map((src,i)=>`<button data-action="portrait" data-index="${i}" aria-label="${info[i]}" aria-pressed="${i===photoIndex}"><img alt="" src="${src}" loading="lazy"></button>`).join('')}</div>
 </div>

 </figure>
 </div></section>`
}
function enableAlbumGestures(){
 const frame=$('.album-open');
 let gesture=null,skipClick=false;
 function advance(by){changePortrait((photoIndex+portraits.length+by)%portraits.length)}
 frame.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){gesture=null;return}
  skipClick=false;
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId};
  frame.setPointerCapture?.(e.pointerId)
 });
 frame.addEventListener('pointercancel',()=>{gesture=null});
 frame.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  gesture=null;
  if(Math.abs(dx)>32&&Math.abs(dx)>1.25*Math.abs(dy)){
   skipClick=true;advance((dx<0?1:-1)*(en?1:-1))
  }
 });
 frame.addEventListener('click',ev=>{
  if(skipClick&&ev.detail){ev.preventDefault();ev.stopPropagation()}
  skipClick=false
 });
 frame.addEventListener('keydown',ev=>{
  if(ev.key!=='ArrowLeft'&&ev.key!=='ArrowRight')return;
  ev.preventDefault();advance((ev.key==='ArrowRight'?1:-1)*(en?1:-1))
 });
}
function changePortrait(i){
 photoIndex=i;$$('.album-page').forEach((el,j)=>{el.classList.toggle('active',i===j);el.setAttribute('aria-hidden',String(i!==j))});
 $$('.thumbs button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 $('.doctor-caption').textContent=photoLabels()[i];$('.photo-meta bdi').textContent=num('0'+(i+1)+' / 0'+portraits.length);
}
function clinicSection(){
 return `<section id="office" class="office"><div class="inner">
 <div class="office-head reveal"><div><div class="kicker">${t('از ورودی تا پذیرش','From the entrance to reception')}</div><h2>${t('گالری مطب','Inside the practice')}</h2></div>
 <button class="btn text" data-action="tour">${icon('play')}${t('پخش تور تصویری','Play slideshow')}</button></div>
 <div class="office-reel">${officePhotos.map((url,i)=>`<button class="scene reveal" data-action="scene" data-index="${i}" style="--delay:${i*.12}s">
 <span class="scene-photo"><img loading="lazy" src="${url}" alt=""><span class="expand">${icon('zoom')}</span></span>
 <span class="scene-caption"><small>${num('0'+(i+1))}</small>${photoLabels(true)[i]}</span></button>`).join('')}</div>
 <div class="gallery-credit">${t('عکس‌های فوریهٔ ۲۰۲۴ از گوگل مپس','Google Maps photographs from February 2024')} · <bdi>Roozbeh Sayyadi Nezhad</bdi></div>
 </div></section>`
}
function closeMedia(){if(lightbox){clearTimeout(lightbox.timer);lightbox=null}}
function openMedia(office,n,autoplay=false){
 const images=office?officePhotos:portraits;
 modal(office?t('گالری مطب','Office gallery'):nameOfDoctor(),`<div class="light-content">
 <div class="media-stage">
 ${images.map((url,i)=>`<img src="${url}" alt="${photoLabels(office)[i]}" class="media-${i} ${!office&&i===portraits.length-1?'original-headshot':''}">`).join('')}
 <button data-action="media-back" aria-label="${t('تصویر قبلی','Previous image')}">${icon(en?'left':'right')}</button>
 <button data-action="media-forward" aria-label="${t('تصویر بعدی','Next image')}">${icon(en?'right':'left')}</button>
 </div>
 <div class="media-credit"><strong aria-live="polite"></strong><button data-action="slideshow"></button>
 <bdi dir="ltr"></bdi></div><div class="media-time"><i></i></div></div>`,'media-modal');
 lightbox={office,n,autoplay,timer:null};paintMedia(0);
 let swipe;
 const stage=$('.media-stage');stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;swipe=e.clientX;stage.setPointerCapture?.(e.pointerId)});
 stage.addEventListener('pointercancel',()=>{swipe=undefined});
 stage.addEventListener('pointerup',e=>{if(swipe!==undefined&&Math.abs(e.clientX-swipe)>40)paintMedia((e.clientX<swipe?1:-1)*(en?1:-1));swipe=undefined})
}
function paintMedia(by){
 const b=lightbox;if(!b)return;
 const len=b.office?officePhotos.length:portraits.length;clearTimeout(b.timer);b.n=(b.n+by+len)%len;
 $$('.media-stage img').forEach((el,i)=>{el.classList.toggle('active',b.n===i);el.setAttribute('aria-hidden',String(b.n!==i))});
 $('.media-credit strong').textContent=photoLabels(b.office)[b.n];
 $('.media-credit bdi').textContent=num('0'+(1+b.n)+' / 0'+len);
 const ctl=$('[data-action="slideshow"]');ctl.innerHTML=icon(b.autoplay?'pause':'play');
 ctl.setAttribute('aria-label',b.autoplay?t('توقف تور','Pause slides'):t('پخش تور','Play slides'));
 const holder=$('.media-time');holder.innerHTML=b.autoplay?'<i></i>':'';
 if(!b.office&&b.n!==photoIndex)changePortrait(b.n);
 if(b.autoplay)b.timer=setTimeout(()=>{if(lightbox===b)paintMedia(1)},4400);
}
function streetMap(){
 return `<figure class="mini-map">
 <a href="${mapURL}" target="_blank" rel="noopener noreferrer" aria-label="${t('نمایش در گوگل مپس','Open in Google Maps')}"><img src="${en?'assets/map-en.svg':'assets/map-fa.svg'}" alt="${street()}" loading="lazy" width="480" height="340"><i class="map-radar"></i></a>
 <figcaption>${t('کروکی تقریبی محله','Approximate street map')} · <a dir="ltr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></figcaption></figure>`
}
function directionLinks(){return `<div class="directions row">
 <a href="${mapURL}" class="btn primary" target="_blank" rel="noopener noreferrer">${icon('route')}${t('گوگل مپس','Google Maps')}</a>
 <a href="${locator}" class="btn outline" target="_blank" rel="noopener noreferrer">${icon('location')}${t('نشان','Neshan')}</a></div>`}
function findSection(){
 return `<section class="find" id="contact"><div class="inner find-grid">
 <div class="find-copy reveal"><div class="kicker">${t('راهنمای مراجعه','Plan your visit')}</div>
 <h2>${t('آدرس و تماس با مطب','Contact and directions')}</h2>
 <div class="find-line">${icon('location')}<div><strong>${street()}</strong>
 <button data-action="copyaddr">${icon('copy')}${t('کپی نشانی','Copy address')}</button></div></div>
 <div class="find-line">${icon('phone')}<div>${tel()} <button data-action="copytel">${icon('copy')}${t('کپی شماره','Copy phone')}</button></div></div>
 <div class="find-line">${icon('time')}<div>${t('برای اطلاع از ساعت حضور پزشک با پذیرش تماس بگیرید.','Call reception to confirm today’s office hours.')}</div></div>
 ${directionLinks()}
 <div class="row sub-actions">${btn('vcard',t('کارت ویزیت دیجیتال','Digital contact card'),'license','text')}${btn('scene',t('عکس ورودی','Entrance photo'),'zoomIn','text','data-index="0"')}</div>
 </div><div class="reveal">${streetMap()}</div>
 </div></section>`
}
function guideSection(){
 const steps=[
 [t('موضوع مشاوره را انتخاب کنید','Choose your topic'),t('پرسش‌های مربوط به جراحی بینی یا گوش را انتخاب و در گوشی‌تان کپی کنید.','Choose questions about nasal or ear surgery and copy them to your phone.'),btn('prep',t('فهرست پرسش‌ها','Choose questions'),'task','text')],
 [t('زمان ویزیت را هماهنگ کنید','Arrange a visit'),t('برای تعیین وقت و پرسیدن هزینهٔ ویزیت با پذیرش تماس بگیرید. تقویم سایت آزمایشی است.','Call reception to agree a time and confirm the fee. The calendar here is a demo.'),btn('contact',contactText(),'phone','text')],
 [t('نشانی مطب را همراه ببرید','Save the address'),t('شماره و نشانی مطب را در مخاطبین گوشی‌تان ذخیره کنید. عکس ورودی در گالری مطب است.','Save the office contact card on your phone. The office gallery shows the entrance.'),btn('vcard',t('ذخیرهٔ کارت مطب','Save contact card'),'license','text')]
 ];
 return `<section class="guide" id="guide"><div class="inner">
 <div class="kicker reveal">${t('پیش از مراجعه','Before your appointment')}</div>
 <h2 class="reveal">${t('راهنمای اولین ویزیت','Your first visit')}</h2>
 <ol>${steps.map(([title,detail,cta],i)=>`<li class="reveal"><span>${num('0'+(i+1))}</span><h3>${title}</h3><p>${detail}</p>${cta}</li>`).join('')}</ol>
 </div></section>`
}
function observeSections(firstRender){
 appearObserver?.disconnect();
 if(!movementOK()){
   for(const node of $$('.reveal.waiting'))node.classList.remove('waiting');
   return;
 }
 if('IntersectionObserver' in window&&movementOK()){
   appearObserver=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
       entry.target.classList.remove('waiting');appearObserver.unobserve(entry.target)
     }
   },{rootMargin:'0px 0px 36px 0px',threshold:.016});
   for(const node of $$('.reveal, .service, .faq details')){
     if(!firstRender&&node.getBoundingClientRect().top<=innerHeight+18){node.classList.remove('waiting');continue}
     node.classList.add('reveal','waiting');appearObserver.observe(node);
   }
 }
}
function initExperience(){
 observeSections(true);
 enableAlbumGestures();
 $$('.service').forEach((el,i)=>{
   el.style.setProperty('--delay',i*.09+'s');
   el.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch'||!movementOK())return;
    $$('path',el).forEach(path=>{let l=path.getTotalLength();path.animate([{strokeDasharray:l,strokeDashoffset:l},{strokeDasharray:l,strokeDashoffset:0}],{duration:930,easing:'cubic-bezier(.15,.55,.3,1)'})})
   })
 });
 $$('.faq details').forEach(el=>el.addEventListener('toggle',()=>{
   if(el.open&&movementOK())$('div',el).animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:330})
 }));
 $('.hero').addEventListener('keydown',e=>{if(e.key==='ArrowRight')changeSlide(1);if(e.key==='ArrowLeft')changeSlide(-1)});
 page.insertAdjacentHTML('beforeend',`<button class="to-top" data-action="up" aria-label="${t('بازگشت به بالای صفحه','Back to top')}">${icon('backTop')}</button>`);

 paintScroll()
}
function paintScroll(){
 scrollFrame=0;
 $('.to-top')?.classList.toggle('visible',scrollY>innerHeight*.85);
 const photo=$('.hero .art');
 if(photo&&innerWidth>760&&scrollY<innerHeight*1.6&&movementOK()){
   photo.style.setProperty('--drift',Math.min(scrollY*.046,32)+'px')
 }
}
addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(paintScroll)},{passive:true});
document.addEventListener('keydown',e=>{

 if(lightbox&&panel.open&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();paintMedia((e.key==='ArrowLeft'?1:-1)*(en?-1:1))
 }
});
function extraAction(a,target){
 switch(a){
  case 'start-tour':startWalk();break;
  case 'tour-toggle':walkPause();break;
  case 'tour-skip':nextWalk();break;
  case 'tour-stop':endWalk();break;
  case 'share-site':shareDemo();break;
  case 'copydemo':copyText(demoAddress);break;
  case 'up':window.scrollTo({top:0,behavior:movementOK()?'smooth':'instant'});break;
  case 'portrait':changePortrait(Number(target.dataset.index));break;
  case 'doc-zoom':openMedia(false,photoIndex);break;
  case 'tour':openMedia(true,0,true);break;
  case 'scene':openMedia(true,Number(target.dataset.index));break;
  case 'media-back':paintMedia(-1);break;
  case 'media-forward':paintMedia(1);break;
  case 'slideshow':if(lightbox){lightbox.autoplay=!lightbox.autoplay;paintMedia(0)}break;
  case 'copyaddr':copyText(street());break;
  case 'getmap':modal(t('کروکی و مسیریابی','Map and directions'),streetMap()+directionLinks()+btn('contact',contactText(),'phone','text full'));break;
  case 'own-images':openLocalCompare();break;
  case 'local-use':useLocalCompare();break;
  case 'local-clear':openLocalCompare();break;
  default:return false;
 }
 return true
}

// An optional, fully local, narrated-by-motion walkthrough for the presentation.
const demoAddress='https://farlandgame.github.io/youshi/';
paths.qrcode='<rect x="3" y="3" width="6.8" height="6.8" rx=".8"/><rect x="14" y="3" width="6.8" height="6.8" rx=".8"/><rect x="3" y="14" width="6.8" height="6.8" rx=".8"/><path d="M14 14h2.5v3H14v4m4-1h3v-2m0-4h-.1M6.4 6.4h.1m.1 11h.1M17.4 6.5h.1"/>';
paths.forward='<path d="m6 5 10 7-10 7zM19 5v14"/>';
let walk=null,walkTick;
function tourEntry(){
 return `<div class="tour-entry"><button data-action="start-tour">${icon('play')}${t('معرفی در ۴۵ ثانیه','45-second tour')}</button>
 <button data-action="share-site">${icon('qrcode')}${t('اشتراک سایت','Share site')}</button></div>`
}
function shareDemo(){
 modal(t('نمایش سایت روی گوشی','Open the site on your phone'),`<div class="vcard demo-card">
 <p>${t('برای باز کردن این پیش‌نمایش، کد را با دوربین گوشی اسکن کنید.','Scan the code with your phone camera to open this demo.')}</p>
 <img src="assets/visit-qr.png" width="246" height="246" alt="${t('کد ورود به نسخهٔ پیشنهادی سایت','Site preview QR code')}">
 <a dir="ltr" href="${demoAddress}" rel="noopener noreferrer" target="_blank">farlandgame.github.io/youshi/</a>
 <div class="row evenly">${btn('copydemo',t('کپی لینک','Copy link'),'copy')}${btn('vcard',t('کارت ویزیت مطب','Office vCard'),'license','outline')}</div></div>`)
}
function jumpTo(node,top=false){
 node.scrollIntoView({block:top?'start':'center',inline:'nearest',behavior:movementOK()?'smooth':'instant'})
}
function startWalk(){
 if(walk)return;
 const narrow=()=>window.innerWidth<761;
 const visit=(id,mobile=id)=>()=>jumpTo($(narrow()?mobile:id));
 const scenes=[
 [0,t('جراحی بینی','Nasal surgery'),()=>{window.scrollTo({top:0,behavior:'instant'});changeSlide(-slide)}],
 [4300,t('جراحی گوش','Ear surgery'),()=>changeSlide(1-slide)],
 [8200,t('مشاورهٔ جراحی','Consultations'),visit('#services')],
 [11700,t('معرفی پزشک','Meet the doctor'),()=>{changePortrait(0);visit('#about','.about-copy')()}],
 [15100,t('پرترهٔ روبه‌رو','Front portrait'),visit('#about','.doctor-album')],
 [18600,t('کنار پنجره','By the window'),()=>changePortrait(1)],
 [21500,t('در حال مطالعه','Reading'),()=>changePortrait(3)],
 [24400,t('ورودی مطب','Entrance'),()=>{changePortrait(0);visit('#office','.scene')();$('.office-reel').scrollTo({left:0,behavior:'instant'})}],
 [27400,t('پذیرش','Reception'),()=>{if(narrow())jumpTo($$('.scene')[1])}],
 [29900,t('سالن انتظار','Waiting room'),()=>{if(narrow())jumpTo($$('.scene')[2])}],
 [32400,t('راهنمای ویزیت','Visit guide'),visit('#guide','#guide li')],
 [36300,t('پرسش‌های متداول','FAQ'),visit('#faq')],
 [39200,t('نشانی و تماس','Find the practice'),visit('#contact','.find-copy')],
 [42400,t('موقعیت مطب','Location'),visit('#contact','.mini-map')]
 ];
 const bar=document.createElement('div');bar.className='walkbar';
 bar.innerHTML=`<span class="walk-name" aria-live="polite"></span><bdi dir="ltr"></bdi>
 <button data-action="tour-toggle" aria-label="${t('توقف تور','Pause tour')}">${icon('pause')}</button>
 <button data-action="tour-skip" aria-label="${t('بخش بعدی','Next scene')}">${icon('forward')}</button>
 <button data-action="tour-stop" aria-label="${t('خروج از تور','Leave tour')}">${icon('close')}</button><i></i>`;
 document.body.append(bar);document.body.classList.add('presenting');
 walk={scenes,idx:-1,ms:0,at:performance.now(),paused:false,bar};
 walkStep();walkTick=setInterval(walkStep,100)
}
function walkStep(){
 const w=walk;if(!w||w.paused)return;
 const now=performance.now();w.ms+=now-w.at;w.at=now;
 if(w.ms>=45000){endWalk(true);return}
 let i=w.idx;
 while(i+1<w.scenes.length&&w.ms>=w.scenes[i+1][0])i++;
 if(i!==w.idx){
   w.idx=i;const [,label,act]=w.scenes[i];$('.walk-name',w.bar).textContent=label;act();
 }
 $('bdi',w.bar).textContent=num('0:'+String(Math.ceil((45000-w.ms)/1000)).padStart(2,'0'));
 $('i',w.bar).style.width=(w.ms/450)+'%'
}
function walkPause(){
 if(!walk)return;
 const w=walk;w.paused=!w.paused;w.at=performance.now();
 const ctl=$('[data-action="tour-toggle"]');
 ctl.innerHTML=icon(w.paused?'play':'pause');
 ctl.setAttribute('aria-label',w.paused?t('ادامهٔ تور','Resume tour'):t('توقف تور','Pause tour'));

}
function nextWalk(){
 if(!walk)return;
 if(walk.paused)walkPause();
 walk.ms=walk.scenes[walk.idx+1]?.[0]??45000;walk.at=performance.now();walkStep()
}
function endWalk(share=false){
 if(!walk)return;
 const w=walk;walk=null;clearInterval(walkTick);w.bar.remove();document.body.classList.remove('presenting');

 if(share){changeSlide(-slide);changePortrait(0);shareDemo()}
}
document.addEventListener('click',ev=>{
 if(walk&&!ev.target.closest('.walkbar'))endWalk()
},true);
document.addEventListener('wheel',()=>{if(walk)endWalk()},{passive:true});
document.addEventListener('touchmove',ev=>{if(walk&&!ev.target.closest('.walkbar'))endWalk()},{passive:true});
document.addEventListener('keydown',ev=>{if(!walk)return;if(ev.key==='Escape')endWalk();else if(ev.code==='Space'&&!ev.target.closest('button')){ev.preventDefault();walkPause()}});
document.addEventListener('visibilitychange',()=>{if(walk&&document.hidden&&!walk.paused)walkPause()});

