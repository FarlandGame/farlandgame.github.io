'use strict';
let en=false,slide=0,killGame,stopArt,toastTimer,article=0,endIntro;
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const page=$('#page'),panel=$('#panel'),notice=$('#notice');
const t=(fa,english)=>en?english:fa;
const num=x=>en?String(x):String(x).replace(/[0-9]/g,n=>'۰۱۲۳۴۵۶۷۸۹'[+n]);
const nameOfDoctor=()=>t('دکتر محمدرضا یوشی','Dr. Mohammadreza Youshi');
const speciality=()=>t('متخصص گوش، حلق و بینی و جراح سر و گردن','ENT and Head & Neck Surgeon');
const street=()=>t('تهران، خیابان مطهری، خیابان میرعماد، کوچه چهارم، پلاک ۱','No. 1, 4th Alley, Mir Emad Street, Motahari Street, Tehran');
const tel=()=>`<a class="tel" dir="ltr" href="tel:+982188766569">${t('۰۲۱ ۸۸۷۶ ۶۵۶۹','+98 21 8876 6569')}</a>`;
const mapURL='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('دکتر محمد رضا یوشی خیابان میرعماد چهارم تهران')+'&query_place_id=ChIJDfV51EkBjj8R9-gAB6RzZh8';
const selectText=()=>t('رزرو نوبت مشاوره','Book a consultation');
const contactText=()=>t('تماس با مطب','Contact the office');
const gameText=()=>t('بازی ردِ صدا','Play Echo');
const demoDesk=()=>t('پنل آزمایشی منشی','Demo reception desk');
const prepareText=()=>t('آمادگی برای ویزیت','Prepare for your visit');
function btn(a,label,ic='',cl='primary',more=''){
 return `<button type="button" class="btn ${cl}" data-action="${a}" ${more}>${ic?icon(ic):''}${label}</button>`
}
function topics(){
return [
 [t('جراحی بینی','Nasal surgery'), t('مشاوره فرم بینی و تنفس','Nasal shape and breathing'),t('مشاوره جراحی بینی و بررسی مشکلات تنفسی در تهران','Consultations for nasal surgery and breathing concerns in Tehran.'), t('در جلسهٔ مشاوره می‌توانید دربارهٔ فرم بینی، تنفس یا هر دو صحبت کنید. با پزشک دربارهٔ انتظارتان و گزینه‌هایی که برای شما مناسب‌اند گفت‌وگو کنید.','Bring up any concerns about your nasal shape, breathing, or both. Discuss your expectations and the options that may suit you.')],
 [t('گوش و شنوایی','Ear and hearing'),t('بررسی تغییرات شنوایی','Hearing and ear concerns'),t('برای بررسی تغییرات شنوایی و مشکلات گوش وقت بگیرید.','Plan a visit to discuss changes in hearing or ear symptoms.'),t('اگر تغییری در شنوایی خود حس کرده‌اید یا صدای زنگ در گوشتان می‌شنوید، زمان شروع و مواردی را که متوجه شده‌اید برای پزشک توضیح دهید.','If you have noticed a change in hearing or ringing in your ears, tell the doctor when it started and what you have noticed.')],
 [t('حلق و حنجره','Throat and voice'),t('بررسی گرفتگی صدا و بلع','Voice and swallowing concerns'),t('مشاوره دربارهٔ تغییر صدا، ناراحتی گلو و دشواری بلع','Consultations for voice changes, throat or swallowing concerns.'),t('دربارهٔ تغییر صدا، ناراحتی گلو یا مشکل بلع و تأثیر آن بر زندگی روزمره‌تان با پزشک صحبت کنید. اگر با صدایتان کار می‌کنید، این موضوع را هم مطرح کنید.','Describe changes in your voice, throat or swallowing and how they affect your day. Mention if you rely on your voice at work.')]
]}
function navItems(){return [['home',t('خانه','Home')],['services',t('خدمات','Services')],['about',t('درباره دکتر','Doctor')],['office',t('مطب','Gallery')],['samples',t('نمونه‌ها','Examples')],['echo',t('ردِ صدا','Echo')],['faq',t('پرسش‌ها','FAQ')],['contact',t('آدرس و تماس','Find us')]]}
function faqItems(){return [
 [t('چطور برای ویزیت وقت بگیرم؟','How can I book a visit?'),t('برای هماهنگی نوبت با مطب تماس بگیرید. زمان‌های تقویم این نسخه آزمایشی‌اند و درخواست‌ها به مطب ارسال نمی‌شوند.','Call the office to arrange a visit. Calendar times are illustrative and requests in this preview are not sent to the office.')+' '+tel()],
 [t('برای مشاوره جراحی بینی چه سؤالاتی بپرسم؟','What should I ask about nasal surgery?'),t('می‌توانید دربارهٔ گزینه‌های بدون جراحی، تأثیر احتمالی عمل بر تنفس، خطرات، زمان بهبودی و هزینه‌ها سؤال کنید. فهرست دلخواهتان را پیش از مراجعه آماده کنید.','Ask about alternatives to surgery, potential effects on breathing, risks, recovery and costs. Make a list of the questions that matter to you.')+btn('prep',prepareText(),'task','text')],
 [t('برای روز ویزیت چه مدارکی همراه داشته باشم؟','What should I bring to my appointment?'),t('اگر نتیجهٔ آزمایش، تصویر یا گزارش مرتبطی از قبل دارید، همراه بیاورید. برای اطلاع از مدارک شناسایی و بیمهٔ مورد نیاز با پذیرش هماهنگ کنید.','Bring any relevant test results, images or reports you already have. Check identification and insurance requirements with reception.')],
 [t('هزینهٔ ویزیت و مشاوره چقدر است؟','What does a consultation cost?'),t('برای اطلاع از تعرفهٔ روز و بیمه‌های طرف قرارداد، پیش از مراجعه با مطب تماس بگیرید.','Please call reception before your visit for current fees and insurance arrangements.')+btn('contact',contactText(),'phone','text')],
 [t('مطب کجاست و چطور مسیر را پیدا کنم؟','Where is the office?'),street()+'<br>'+mapLink('text')]
]}
function mapLink(cl='outline'){return `<a class="btn ${cl}" href="${mapURL}" target="_blank" rel="noopener noreferrer">${icon('pin')}${t('نمایش روی نقشه','View on map')}</a>`}
function brand(){return `<a class="brand" dir="rtl" href="#home" aria-label="${nameOfDoctor()}"><img src="assets/mark.svg" alt="" width="58" height="74"><span>دکتر یوشی<small dir="ltr">DR. YOUSHI</small></span></a>`}
function build(){
 stopArt?.();endIntro?.();
 document.documentElement.lang=en?'en':'fa';
 document.documentElement.dir=en?'ltr':'rtl';
 document.title=nameOfDoctor()+' | '+t('گوش، حلق و بینی','ENT in Tehran');
 page.innerHTML=`
 <a class="skip" href="#main">${t('رفتن به محتوا','Skip to content')}</a>
 <header id="bar"><div class="wrap top">
 ${brand()}
 <nav id="links" aria-label="${t('منوی اصلی','Main menu')}">${navItems().map(([id,title])=>`<a href="#${id}" class="${id==='home'?'current':''}">${id==='echo'?icon('sound'):''}${title}</a>`).join('')}</nav>
 <div class="actions">
 ${musicPlayer()}
 <button class="locale" data-action="locale" aria-label="${t('English','فارسی')}">${icon('globe')}${t('EN','فا')}</button>
 ${btn('book',t('دریافت نوبت','Book a visit'),'calendar')}
 <button class="hamburger" aria-controls="links" aria-label="${t('فهرست','Menu')}" aria-expanded="false" data-action="menu">${icon('menu')}</button>
 </div></div></header>
 <main id="main"><div class="readline" aria-hidden="true"></div>
 <section id="home" class="hero">
 <div class="art" aria-hidden="true">${[0,1,2].map(portrait).join('')}</div>
 <div class="wrap lead"><div class="hero-copy">
 <div class="kicker hero-kicker">${t('طرح پیشنهادی مطب  ·  تهران، میرعماد','Practice concept  ·  Mir Emad, Tehran')}</div>
 <h1>${nameOfDoctor()}</h1>
 <h2>${speciality()}</h2>
 <p class="hero-summary" aria-live="polite">${topics()[slide][2]}</p>
 <div class="row lead-ctas">${btn('book',selectText(),'calendar')}${btn('contact',contactText(),'phone','outline')}</div>
 ${tourEntry()}
 </div></div>
 <div class="hero-nav" dir="ltr">
 <button data-action="prev" aria-label="${t('تصویر قبلی','Previous slide')}">${icon('left')}</button>
 <button data-action="next" aria-label="${t('تصویر بعدی','Next slide')}">${icon('right')}</button>
 <span class="meter"><i></i></span><span class="count">0${slide+1} / 03</span>
 <button class="replay" data-action="replay" aria-label="${t('بازپخش انیمیشن','Replay animation')}" title="${t('بازپخش انیمیشن','Replay animation')}">${icon('star')}</button></div></section>
 <section class="service-section" id="services" aria-label="${t('خدمات','Services')}"><div class="wrap services">
 ${topics().map(([title,desc],i)=>`<button class="service" data-action="service" data-index="${i}">${anatomy(i)}<span><strong>${title}</strong><span>${desc}</span></span></button>`).join('')}</div></section>
 ${bioSection()}
 ${clinicSection()}
 ${comparisonSection()}
 <section id="echo" class="sound-strip">
 <div class="inner sound-in"><div class="sound-copy"><div class="kicker">${t('بازی حافظهٔ موسیقایی','Musical memory game')}</div><h2>${t('ردِ صدا','Echo')}</h2>
 <p>${t('ملودی را با صدا یا نور دنبال کنید و همان ترتیب را تکرار کنید. با سه فرصت تا کجا پیش می‌روید؟','Follow the melody by sound or light and repeat the sequence. How far can you go with three lives?')}</p>
 ${btn('game',t('شروع بازی','Start game'),'sound','light')}
 <span class="game-best">${bestLabel()}</span>
 </div><div class="sound-art"><canvas width="540" height="340" aria-hidden="true" id="aura"></canvas></div></div></section>
 <section id="faq" class="inner faq"><h2>${t('پرسش‌های متداول','Frequently asked questions')}</h2>
 ${faqItems().map(([q,a])=>`<details name="faqs"><summary>${q}${icon('plus')}</summary><div>${a}</div></details>`).join('')}</section>
 ${findSection()}
 </main>
 <footer><div class="inner">
 <div class="footer-start">${brand()} <div class="foot-middle">${tel()}<small>${street()}</small></div>
 ${btn('book',selectText(),'calendar','light')}</div>
 <div class="meta"><div><p>${t('طرح پیشنهادی و غیررسمی مطب. تصاویر مدل‌ها و طرح‌های آموزشی نتیجهٔ جراحی نیستند.','Independent demonstration. Photos of models and illustrations do not show surgical outcomes.')}</p>
 <button data-action="credits">${t('منابع تصاویر','Photo credits')}</button> <span dir="ltr">Quadrant Studio</span></div><div class="meta-buttons">
 ${btn('vcard',t('کارت ویزیت','Contact card'),'license','foot-action')}${btn('history',t('درخواست‌های من','My requests'),'calendar','foot-action')}${btn('desk',demoDesk(),'desk','foot-action')}</div></div>
 </div></footer>`;
 initExperience();stopArt=renderAura($('#aura')); setMeter();syncNav();
 const art=$('.art');let pt;
 art.addEventListener('pointerdown',e=>{pt=[e.clientX,e.clientY];art.setPointerCapture?.(e.pointerId)});
 art.addEventListener('pointerup',e=>{if(!pt)return;const d=e.clientX-pt[0];if(Math.abs(d)>40&&Math.abs(d)>Math.abs(e.clientY-pt[1]))changeSlide(d<0?1:-1);pt=null});
 art.addEventListener('pointercancel',()=>pt=null);
}
function setMeter(){$('.meter i').style.transform='translateX('+(slide*100)+'%)'}
function changeSlide(by){
 endIntro?.();
 slide=(slide+by+3)%3;
 $$('.picture').forEach((el,i)=>el.classList.toggle('on',i===slide));
 $('.count').textContent='0'+(slide+1)+' / 03';setMeter();
 let p=$('.hero-summary');p.textContent=topics()[slide][2];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)p.animate([{opacity:.15,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:480});
}
function syncNav(){
 const progress=scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight);$('.readline')?.style.setProperty('--progress',Math.min(1,progress));
 let current='home';
 for(let [id] of navItems())if($('#'+id).getBoundingClientRect().top<=innerHeight*.32)current=id;
 if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)current='contact';
 $$('#links a').forEach(a=>{let on=a.hash==='#'+current;a.classList.toggle('current',on);on?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});
 $('#bar').classList.toggle('stuck',scrollY>12)
}
function menu(open){
 $('#links').classList.toggle('open',open);
 $('.hamburger').setAttribute('aria-expanded',String(open));$('.hamburger').innerHTML=icon(open?'close':'menu')
}
function toast(txt){clearTimeout(toastTimer);notice.textContent=txt;notice.classList.add('show');toastTimer=setTimeout(()=>{notice.classList.remove('show');notice.textContent=''},2600)}
async function copyText(s){
 let success=false;
 try{await navigator.clipboard.writeText(s);success=true}catch{
 let a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;top:0;left:0;opacity:0';(panel.open?panel:document.body).append(a);a.select();
 try{success=document.execCommand('copy')}catch{}a.remove()}
 if(success)toast(t('کپی شد','Copied'));else window.prompt(t('متن را کپی کنید','Copy the text'),s)
}
function cleanUp(){killGame?.();killGame=null;updateBest();closeMedia()}
function modal(title,content,cl='',preserve=false){
 const scroll=panel.scrollTop;cleanUp();
 panel.className=cl;
 panel.innerHTML=`<div class="modal-head"><h2 tabindex="-1" id="modal-heading">${title}</h2><button class="close" data-action="close" aria-label="${t('بستن','Close')}">${icon('close')}</button></div>${content}`;
 if(!panel.open){panel.showModal();document.documentElement.classList.add('modal-open')}
 panel.append(notice);panel.scrollTop=preserve?scroll:0;
 if(!preserve)$('#modal-heading').focus({preventScroll:true})
}
panel.addEventListener('close',()=>{if(!panel.open){cleanUp();document.body.append(notice);document.documentElement.classList.remove('modal-open')}});
let outerClick=false;
function outside(e){let r=panel.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
panel.addEventListener('pointerdown',e=>outerClick=outside(e));
panel.addEventListener('click',e=>{if(e.target===panel&&outerClick&&outside(e))panel.close()});
function contact(){
 modal(contactText(),`<div class="info"><p>${t('برای هماهنگی زمان مراجعه، با پذیرش مطب تماس بگیرید.','Please call reception to arrange your visit.')}</p>
 <div class="number">${tel()}<button aria-label="${t('کپی شماره','Copy number')}" data-action="copytel">${icon('copy')}</button></div>
 <div class="address">${icon('location')}${street()}</div>
 <div class="sub-actions">${btn('copyaddr',t('کپی نشانی','Copy address'),'copy','text')}${btn('getmap',t('دیدن کروکی','View street map'),'pin','text')}</div>
 <div class="row"><a class="btn primary" href="tel:+982188766569">${icon('phone')}${t('تماس تلفنی','Call the office')}</a>${mapLink()}</div>
 <div class="row find-tools">${btn('vcard',t('کارت ویزیت دیجیتال','Digital contact card'),'license','text')}${btn('share-site',t('اشتراک سایت','Share site'),'qrcode','text')}</div>
 </div>`)
}
function service(i){
 article=i;
 modal(topics()[i][0],`<div class="info"><div class="feature">${anatomy(i)}<p>${topics()[i][3]}</p></div>
 <h3>${t('یک سؤال برای شروع','A question to start with')}</h3><p>${questions(i)[0]}</p>
 <div class="row">${btn('topicbook',selectText(),'calendar')}${btn('topicprep',t('انتخاب سؤال‌ها','Choose questions'),'task','outline')}</div>
 ${btn('contact',contactText(),'phone','text')}</div>`);
}
function credits(){
 modal(t('منابع تصاویر و اطلاعات','Images and information'),`<div class="info"><p>${t('پرترهٔ اصلی و اطلاعات مطب از نمایه‌های عمومی دکتر هستند. دو تصویر پیشنهادی با هوش مصنوعی بازسازی شده‌اند.','The original headshot and details come from public medical profiles. Two proposed portraits are AI reconstructions.')}</p>
 <div class="sources" dir="ltr"><a href="https://www.darooha.com/doctors/mohammadreza-youshi" target="_blank" rel="noopener noreferrer">Darooha · Dr. Youshi</a>
 <a href="https://axon.me/hcps/23186-mohammad-reza-yoshi/" target="_blank" rel="noopener noreferrer">Axon · 23186</a></div>
 <p>${t('عکس‌های ورودی، پذیرش و سالن انتظار از صفحهٔ مطب در گوگل مپس، فوریهٔ ۲۰۲۴ هستند.','Office photographs are from the Google Maps listing, February 2024.')}</p>
 <div class="sources" dir="ltr"><a href="${mapURL}" target="_blank" rel="noopener noreferrer">Roozbeh Sayyadi Nezhad · Google Maps</a>
 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors · ODbL</a></div>
 <p>${t('چهره‌های اسلایدها مدل‌اند و ارتباطی با مطب ندارند.','The editorial models in the slideshow are not affiliated with this practice.')}</p>
 <div class="sources" dir="ltr">${[['Kássia Melo','a-side-view-of-a-woman-in-striped-long-sleeves-with-her-eyes-closed-14148025'],['krishna prasad','close-up-of-woman-with-minimalist-jewelry-32360763'],['cottonbro studio','portrait-of-a-woman-with-her-eyes-closed-7304350']].map(([n,s])=>`<a href="https://www.pexels.com/photo/${s}/" target="_blank" rel="noopener noreferrer">${n} · Pexels</a>`).join('')}</div></div>`)
}
function game(){
 modal(t('ردِ صدا','Echo'),'<div id="play"></div>','game-modal');
 killGame=window.createEcho($('#play'),{en,contact})
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]'),a=target?.dataset.action;
 if(a==='menu'){menu(!$('#links').classList.contains('open'));return}
 if($('#links.open'))menu(false);
 if(!target)return;
 if(extraAction(a,target))return;
 switch(a){
 case 'close':panel.close();break;
 case 'replay':playIntro(true);break;
 case 'prev':changeSlide(-1);break;
 case 'next':changeSlide(1);break;
 case 'locale':{let old=$('#links .current')?.hash;en=!en;build();if(old&&old!=='#home')$(old)?.scrollIntoView({behavior:'instant'});break}
 case 'service':service(+target.dataset.index);break;
 case 'game':game();break;
 case 'contact':contact();break;
 case 'copytel':copyText('02188766569');break;
 case 'credits':credits();break;
 case 'vcard':digitalCard();break;
 case 'book':startBooking(slide);break;
 case 'topicbook':startBooking(article);break;
 case 'prep':showPrep(slide);break;
 case 'topicprep':showPrep(article);break;
 default:visitAction(a,target);
 }
});
addEventListener('scroll',syncNav,{passive:true});
addEventListener('resize',()=>{syncNav();if(innerWidth>1022&&$('#links.open'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open){menu(false);endIntro?.()}});
build();

function playIntro(userAction=false){
 if(!userAction && (matchMedia('(prefers-reduced-motion: reduce)').matches||location.hash&&location.hash!=='#home'))return;
 const hero=$('.hero');
 if(hero.classList.contains('opening')){endIntro?.();return}
 endIntro?.();
 const layer=document.createElement('div'),c=document.createElement('canvas'),btn=$('.replay');
 layer.className='curtain';c.width=540;c.height=340;layer.setAttribute('aria-hidden','true');
 layer.append(c);hero.insertBefore(layer,$('.lead'));
 const finish=renderAura(c,true);
 hero.classList.add('opening');
 btn.innerHTML=icon('close');btn.title=t('رد کردن انیمیشن','Skip animation');btn.setAttribute('aria-label',btn.title);
 let timer;
 function fade(){
   hero.classList.remove('opening');layer.classList.add('leave');
   btn.innerHTML=icon('star');btn.title=t('بازپخش انیمیشن','Replay animation');btn.setAttribute('aria-label',btn.title);
 }
 endIntro=()=>{clearTimeout(timer);finish();fade();layer.remove();endIntro=null};
 timer=setTimeout(()=>{fade();timer=setTimeout(()=>endIntro?.(),1030)},3700)
}
playIntro();

function digitalCard(){
 modal(t('کارت ویزیت دیجیتال','Digital contact card'),`<div class="vcard">
 <p class="note">${t('برای افزودن اطلاعات مطب به مخاطبین، کد را با دوربین گوشی اسکن کنید یا فایل مخاطب را بگیرید.','Scan the code with your phone camera or download the contact file.')}</p>
 <img src="assets/contact.png" width="245" height="245" alt="${t('کد QR اطلاعات مطب','Office vCard QR code')}">
 <h3>${nameOfDoctor()}</h3>${tel()}<p>${street()}</p>
 <div class="row evenly"><a class="btn primary" href="assets/Dr-Youshi.vcf" download="Dr-Youshi.vcf">${icon('person')}${t('ذخیرهٔ مخاطب','Save contact')}</a>${btn('contact',contactText(),'phone','outline')}</div></div>`)
}
