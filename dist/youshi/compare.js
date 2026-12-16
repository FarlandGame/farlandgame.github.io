'use strict';
// A fictional line drawing for demonstrating the comparison interface.
// No result prediction, biometric processing, photo upload or persistent image storage.
let sampleIndex=0,localPhotos=[],comparePosition=64,compareAnim=0,selectionVersion=0;
function profileStudy(model,variant){
 const id='art-'+model+'-'+variant;
 const from='M28 461Q138 450 175 394Q204 351 181 306C120 261 88 135 183 49C271 -31 397 11 429 63Q453 98 447 124Q443 134 447 148';
 const bridge=[
 ['C451 163 472 168 479 188Q484 204 504 226C514 239 497 243 483 245Q471 247 469 262',
  'C454 171 478 200 494 220C505 234 491 239 478 242Q468 245 469 262'],
 ['C452 165 473 202 492 220C506 235 500 251 486 252Q473 252 469 262',
  'C452 165 475 206 497 220C511 230 498 240 484 240Q471 242 469 262']
 ][model][variant];
 const lower='C469 267 480 270 478 276C476 282 469 283 469 286C477 289 473 300 467 302Q457 307 458 315C465 336 463 354 444 357C422 361 385 346 367 359C340 380 342 413 356 465';
 const feature=model===1?'M324 129Q360 112 407 140Q375 129 324 129':'M314 139Q365 109 414 130Q388 131 370 126Q344 127 314 139';
 return `<svg aria-hidden="true" viewBox="0 0 640 460" fill="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="${id}bg" x2="1" y2="1"><stop stop-color="#eadad1"/><stop offset="1" stop-color="#fff5ec"/></linearGradient>
 <linearGradient id="${id}skin" x1="0" x2="1" y2=".3"><stop stop-color="#b87468"/><stop offset=".45" stop-color="#deb29c"/><stop offset=".82" stop-color="#f8d8c0"/><stop offset="1" stop-color="#f2c8ab"/></linearGradient>
 <linearGradient id="${id}hair" x2="1" y2=".4"><stop stop-color="#2a161a"/><stop offset=".6" stop-color="${model?'#693e36':'#513034'}"/><stop offset="1" stop-color="#2b171b"/></linearGradient>
 <radialGradient id="${id}cheek"><stop stop-color="#b95749" stop-opacity=".34"/><stop offset="1" stop-color="#d47a65" stop-opacity="0"/></radialGradient>
 <pattern id="${id}grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="#ad8678" stroke-opacity=".18"/></pattern>
 </defs>
 <path fill="url(#${id}bg)" d="M0 0H640V460H0z"/><path fill="url(#${id}grid)" d="M0 0H640V460H0z"/>
 <circle cx="305" cy="214" r="209" stroke="#fff9f4" stroke-width="1.5"/><circle cx="305" cy="214" r="197" stroke="#fff9f4" opacity=".8" stroke-dasharray="2 7"/>
 <g stroke="#774339" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
 <path d="${from}${bridge}${lower}L200 510Z" fill="url(#${id}skin)"/>
 <path d="M225 249Q260 302 415 353Q348 348 345 416Q303 326 225 249Z" fill="#ad6657" opacity=".4" stroke="none"/>
 <path d="M239 268Q282 327 384 351" stroke="#925348" opacity=".5"/>
 <ellipse cx="355" cy="235" rx="84" ry="66" fill="url(#${id}cheek)" stroke="none"/>
 <path d="M78 305Q23 250 88 176Q68 76 129 30Q235 -55 386 10Q424 27 434 72Q403 39 385 58Q315 109 287 123C249 146 253 180 250 219Q213 161 201 229Q194 267 226 277Q167 318 157 364Q129 355 101 331Z" fill="url(#${id}hair)" stroke="#48242b"/>
 <path d="M127 183C40 95 -24 284 76 322C105 330 118 308 123 287L132 211" fill="url(#${id}hair)" stroke="#512e31"/>
 ${Array.from({length:14},(_,i)=>`<path d="M${379-i*8} ${27-i*2}Q${289-i*14} ${118-i*5} ${119-i*2} ${143+i*8}" stroke="#d3a585" stroke-width="${i%4?1:2}" opacity="${i%4?.17:.21}"/>`).join('')}
 <path d="M253 221C231 182 190 185 198 220C204 250 217 276 238 273Q253 270 249 249M209 218Q216 192 236 218Q209 226 236 248Q245 246 243 237" fill="#e4b19a"/>
 <path d="${feature}" fill="#683d36" stroke="#553631" stroke-width="4"/>
 <path d="M358 157Q390 145 417 164M368 177Q396 175 412 172" opacity=".45"/>
 <path d="M347 161Q381 183 422 165Q398 186 347 161Z" fill="#56322e" stroke-width="1.7"/>
 <path d="M409 172l14-4M404 173l16 1M399 174l15 4M395 176l12 5" stroke-width="1.3"/>
 <path d="M441 220Q426 248 461 242Q476 238 481 241" opacity=".8"/><path d="M449 240Q461 229 475 240Q462 237 449 240" fill="#79413a"/>
 <path d="M432 287Q455 273 469 264Q491 286 432 287" fill="#aa5a55"/>
 <path d="M433 287Q457 304 468 299Q478 292 469 286Q455 282 433 287" fill="#cc7c72"/>
 <path d="M22 463Q92 428 161 395Q211 446 355 435L398 466Z" fill="#872c3c" stroke="none"/>
 <path d="M156 397Q232 460 352 442" stroke="#e1ae8d"/>
 </g>
 <g fill="none" stroke="#8d2940" stroke-width="1.3"><path d="M421 148H575M420 245H575M492 106V286" stroke-dasharray="4 5" opacity=".57"/>
 <path d="M447 148${bridge}" stroke-width="2.7" stroke-linecap="round"/>
 <circle cx="447" cy="148" r="4" fill="white"/><circle cx="469" cy="262" r="4" fill="white"/>
 </g></svg>`
}
function comparisonSection(){
 return `<section id="samples" class="samples"><div class="inner sample-grid">
 <div class="study-copy reveal"><div class="kicker">${t('گالری آموزشی','Illustrated examples')}</div>
 <h2>${t('مقایسهٔ نیم‌رخ','Compare profiles')}</h2>
 <p>${t('خط را روی تصویر بکشید تا تفاوت دو طرح را ببینید. در جلسهٔ مشاوره می‌توانید سؤال‌هایتان دربارهٔ هر بخش را مطرح کنید.','Drag the divider to compare two drawings. You can use them to explain your questions during a consultation.')}</p>
 <div class="art-tabs">${[t('پل بینی','Bridge'),t('نوک بینی','Tip')].map((s,i)=>`<button data-index="${i}" data-action="example" aria-pressed="${sampleIndex===i}">${s}</button>`).join('')}</div>
 <p class="disclaimer">${t('این‌ها طرح‌های آموزشی هستند. نمونه‌عمل پزشک یا پیش‌بینی نتیجهٔ جراحی نیستند.','These are illustrations. They do not show the doctor’s work or predict a surgical result.')}</p>
 <div class="row">${btn('sampleBook',t('مشاورهٔ بینی','Nasal consultation'),'calendar','outline')}${btn('own-images',t('مقایسهٔ دو عکس','Compare two photos'),'files','text')}</div>
 </div>
 <figure class="study-figure reveal">
 <div dir="ltr" class="wipe">
 <div class="draws"></div><span class="wipe-tag first"></span><span class="wipe-tag second"></span>
 <div class="split"><i>${icon('left')}${icon('right')}</i></div>
 <input type="range" min="0" max="100" step="1" value="${comparePosition}" aria-label="${t('محل خط مقایسه','Comparison divider')}">
 </div>
 <figcaption class="study-caption"></figcaption>
 </figure>
 </div></section>`
}
function setPosition(val){
 comparePosition=+val;$('.wipe').style.setProperty('--pos',val+'%');$('.wipe input').value=val;
 $('.wipe .first').style.opacity=val<23?0:1;$('.wipe .second').style.opacity=val>77?0:1;
}
function paintStudy(){
 const local=sampleIndex===-1&&localPhotos.length===2;
 $$('.art-tabs button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===sampleIndex)));
 const area=$('.draws');area.innerHTML='';
 for(let i=0;i<2;++i){
  if(local){const img=new Image();img.src=localPhotos[i];img.alt=i?t('عکس دوم','Second photo'):t('عکس اول','First photo');area.append(img)}
  else area.insertAdjacentHTML('beforeend',profileStudy(sampleIndex,i));
 }
 $('.wipe .first').textContent=local?t('عکس اول','First'):t('طرح اول','Study A');
 $('.wipe .second').textContent=local?t('عکس دوم','Second'):t('طرح دوم','Study B');
 $('.study-caption').innerHTML=local?`${t('نمایش موقت در این صفحه','Local preview only')} ${btn('local-clear',t('حذف عکس‌ها','Remove photos'),'close','text')}`:t('طرح فرضی  ·  دسته را به چپ و راست بکشید','Illustrations  ·  Drag left and right');
 setPosition(comparePosition);
}
function selectExample(index){
 clearLocal(false);sampleIndex=index;paintStudy();
 cancelAnimationFrame(compareAnim);
 if(movementOK()){
 const start=performance.now();
 function move(now){
   const f=Math.min(1,Math.max(0,(now-start)/1470));
   setPosition(Math.round(65+23*Math.sin(f*2*Math.PI)*(1-.48*f)));
   if(f<1)compareAnim=requestAnimationFrame(move)
 }
 compareAnim=requestAnimationFrame(move)
 }else setPosition(64);
}
function initComparison(){
 paintStudy();
 const input=$('.wipe input');
 input.addEventListener('input',()=>{cancelAnimationFrame(compareAnim);setPosition(input.value)});
 input.addEventListener('pointerdown',()=>cancelAnimationFrame(compareAnim));
}
function clearLocal(paint=true){
 ++selectionVersion;for(const img of localPhotos)URL.revokeObjectURL(img);
 localPhotos=[];sampleIndex=0;if(paint){paintStudy();toast(t('عکس‌ها از صفحه پاک شدند.','Photos removed.'))}
}
function openLocalCompare(){
 modal(t('مقایسهٔ دو عکس','Compare two photos'),`<div class="info local-note">
 <p>${t('دو عکس مجاز از یک زاویه انتخاب کنید. عکس‌ها فقط در همین صفحه نمایش داده می‌شوند و با بارگذاری دوباره پاک می‌شوند. از عکس قابل شناسایی بیمار بدون رضایت او استفاده نکنید.','Choose two photos you have permission to use, taken at the same angle. They stay in this tab and disappear on reload. Do not select identifiable patient photos without consent.')}</p>
 ${[t('عکس اول','First photo'),t('عکس دوم','Second photo')].map(title=>`<label>${title}<input type="file" accept="image/png,image/jpeg,image/webp"></label>`).join('')}
 <span class="local-status" role="status"></span>
 ${btn('local-use',t('نمایش مقایسه','View comparison'),'files','primary full')}</div>`)
}
async function useLocalCompare(){
 const chosen=$$('.local-note input').map(f=>f.files[0]),status=$('.local-status');
 if(chosen.length!==2||chosen.some(f=>!f||!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>15*1024*1024)){
 status.textContent=t('دو فایل JPG، PNG یا WebP تا ۱۵ مگابایت انتخاب کنید.','Select two JPG, PNG or WebP files up to 15 MB each.');return
 }
 const id=++selectionVersion,urls=chosen.map(f=>URL.createObjectURL(f));
 try{
 await Promise.all(urls.map(url=>{let img=new Image();img.src=url;return img.decode()}));
 if(id!==selectionVersion||!panel.open||!status.isConnected)throw Error();
 cancelAnimationFrame(compareAnim);clearLocal(false);localPhotos=urls;sampleIndex=-1;comparePosition=50;paintStudy();panel.close();
 $('.study-figure').scrollIntoView({block:'center',behavior:movementOK()?'smooth':'instant'})
 }catch{urls.forEach(u=>URL.revokeObjectURL(u));status.textContent=t('عکس خوانده نشد. یک فایل دیگر انتخاب کنید.','Could not open that image. Try another file.')}
}
window.addEventListener('pagehide',()=>{if(localPhotos.length){clearLocal(false);paintStudy()}})

