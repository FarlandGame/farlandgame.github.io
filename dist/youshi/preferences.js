'use strict';
// Apply the saved colours before the page paints. Keep the offline copy usable without storage.
const clinicPreferences=(()=>{
 const key='youshi.appearance.v1',root=document.documentElement;
 const schemes=[
  ['wine','زرشکی','Burgundy','#71172b','#f4e8e2','#fffefd'],
  ['jade','یشمی','Jade','#10594f','#dceee9','#fcfefd'],
  ['blue','لاجوردی','Cobalt','#214884','#dce8f6','#fcfdff'],
  ['umber','کهربایی','Amber','#75421b','#f4e4cb','#fffdf8'],
  ['iris','بنفش','Iris','#613e79','#eee2f2','#fffdfd'],
  ['night','شب','Night','#a9ddd8','#243845','#101d26']
 ];
 const system=matchMedia('(prefers-reduced-motion: reduce)');
 const standard={theme:'wine',motion:'auto'};
 let stored=true,preferences=standard;
 function choose(obj){
  const found=schemes.find(s=>s[0]===obj?.theme)||schemes[0];
  const mode=obj?.motion==='reduce'?'reduce':'auto';
  preferences={theme:found[0],motion:mode};
  root.dataset.theme=found[0];
  root.dataset.motion=mode;
  document.querySelector('meta[name=theme-color]').setAttribute('content',found[5]);
 }
 try{choose(JSON.parse(localStorage.getItem(key)))}catch{choose(standard);stored=false}
 const smooth=()=>preferences.motion==='auto'&&!system.matches;
 function refreshMotion(){
  if(!document.querySelector('.hero'))return;
  observeSections(false);
  setupClinicMotion();
  if(!smooth()){
   document.querySelector('.art').style.removeProperty('--drift');
   document.getAnimations?.().forEach(x=>{if(x.effect?.target?.closest?.('#page')&&x.constructor.name==='Animation')x.cancel()});
  }
 }
 function update(changes){
  const before=preferences.motion;
  choose({...preferences,...changes});
  try{localStorage.setItem(key,JSON.stringify(preferences));stored=true}catch{stored=false}
  if(before!==preferences.motion)refreshMotion();
  syncControls();
 }
 function syncControls(){
  const area=document.querySelector('.view-settings');
  if(!area)return;
  for(const el of area.querySelectorAll('input[type=radio]'))el.checked=el.value===preferences[el.name];
  const status=area.querySelector('[role=status]');
  status.textContent=!stored?t('تنظیمات فقط تا زمان بستن این صفحه می‌ماند.','Preferences apply to this page only.'):
   system.matches?t('کاهش حرکت در تنظیمات دستگاه شما فعال است.','Your device has reduced motion enabled.'):
   t('تغییرات روی همین دستگاه ذخیره می‌شوند.','Saved on this device.');
 }
 function control(){
  return `<button type="button" class="view-trigger" data-action="settings" aria-haspopup="dialog" aria-label="${t('تنظیمات ظاهر','Appearance settings')}" title="${t('تنظیمات ظاهر','Appearance settings')}">${icon('adjust')}</button>`
 }
 function show(){
  const swatch=([id,fa,english,accent,tint,bg])=>`<label class="palette" style="--sw-accent:${accent};--sw-tint:${tint};--sw-bg:${bg}">
   <input type="radio" name="theme" value="${id}" ${preferences.theme===id?'checked':''}>
   <span class="swatch" aria-hidden="true"><i></i><i></i><i></i></span>
   <span>${t(fa,english)}</span>${icon('check')}</label>`;
  modal(t('تنظیمات ظاهر','Appearance settings'),`<div class="view-settings">
   <fieldset><legend>${t('تم سایت','Colour theme')}</legend>
   <div class="palettes">${schemes.map(swatch).join('')}</div></fieldset>
   <fieldset><legend>${t('حرکت و انیمیشن','Animation')}</legend>
   <div class="motion-modes">${[['auto',t('حرکت طبیعی','Standard')],['reduce',t('کاهش حرکت','Reduced motion')]].map(([id,label])=>`<label><input type="radio" name="motion" value="${id}" ${preferences.motion===id?'checked':''}><span>${label}</span></label>`).join('')}</div></fieldset>
   <p role="status"></p><div class="pref-actions">${btn('pref-reset',t('بازگشت به پیش‌فرض','Reset defaults'),'undo','text')}${btn('close',t('انجام شد','Done'),'check')}</div>
  </div>`,'view-panel');
  const area=document.querySelector('.view-settings');
  area.addEventListener('change',ev=>{
   const el=ev.target;
   if(el.type==='radio')update({[el.name]:el.value})
  });
  syncControls();
 }
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  const before=preferences.motion;
  try{choose(JSON.parse(e.newValue))}catch{return}
  if(before!==preferences.motion)refreshMotion();
  syncControls()
 });
 system.addEventListener?.('change',()=>{refreshMotion();syncControls()});
 return {smooth,show,control,reset:()=>update(standard)}
})();
