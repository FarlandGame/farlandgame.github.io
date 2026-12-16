// The inventory reads the same key flags as the cabin and the labyrinth.
// No storage or gameplay changes belong to this view.
const copy={
 fa:['موجودی','کلید طلایی','کلید بنفش','هنوز کلیدی پیدا نکردی','بستن موجودی',n=>'۰۱۲۳'[n]+' کلید'],
 en:['Inventory','Golden key','Violet key','No keys found yet','Close inventory',n=>n+(n===1?' key':' keys')],
 ru:['Инвентарь','Золотой ключ','Фиолетовый ключ','Ключей пока нет','Закрыть инвентарь',n=>n+[' ключей',' ключ',' ключа',' ключа'][n]],
 es:['Inventario','Llave de oro','Llave violeta','Aún no has encontrado llaves','Cerrar inventario',n=>n+(n===1?' llave':' llaves')],
 ja:['持ち物','金の鍵','紫の鍵','まだ鍵を見つけていません','持ち物を閉じる',n=>'鍵 '+n+' 本'],
 ko:['소지품','황금 열쇠','보라색 열쇠','아직 찾은 열쇠가 없습니다','소지품 닫기',n=>'열쇠 '+n+'개'],
 zh:['物品栏','金钥匙','紫色钥匙','还没有找到钥匙','关闭物品栏',n=>n+' 把钥匙']
}
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const star=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="#ffffec" d="M0-12 1-1 9 0 1 1 0 12 -1 1 -9 0 -1-1Z"/>`
const gem=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">
 <path d="M0-9 7 0 0 9-7 0Z" fill="#a92eff" stroke="#fff0d9" stroke-width="1.5"/>
 <path fill="#f3b2ff" d="M0-9 7 0 0-3-7 0Z"/><path fill="#6109b8" d="M0 9 7 0 0-3Z"/>
 <path fill="#fff" d="M-5-1 0-7-2 0Z"/></g>`
function gradient(id,colors,axis='x2="1" y2="0"'){
 return `<linearGradient id="${id}" ${axis}>${colors.split(' ').map((color,i,arr)=>`<stop offset="${i/(arr.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`
}
function dial(color){
 return `<g fill="none" stroke="${color}">
  <circle opacity=".33" r="90"/><circle opacity=".23" r="75"/><circle opacity=".2" r="65" stroke-dasharray="1 9.21"/>
  <path opacity=".13" d="M-54-54H54V54H-54Z M0-77 77 0 0 77-77 0Z"/>
  <g opacity=".56" stroke-width=".8">${repeat(72,i=>`<path transform="rotate(${i*5})" d="${i%9?'M0-86v'+(i%3?3:7):'M0-98 3-89 0-79-3-89Z'}"/>`)}</g>
  <g fill="${color}" stroke="none">${repeat(22,i=>`<circle transform="rotate(${i*137})" cy="${(59*i)%98}" r="${i%4?.7:1.35}" opacity="${.22+.12*(i%6)}"/>`)}</g></g>`
}
function cut(name){
 const gold=name==='gold',p='violetCase-'+name;
 const metal='url(#'+p+'-metal)',rim='url(#'+p+'-rim)',edge=gold?'#451d16':'#200a30',warm=gold?'#ffeea6':'#f6dfff'
 function ring(y,width,half=12){
  return `<rect x="${-half}" y="${y}" width="${half*2}" height="${width}" rx="1.7" fill="${metal}" stroke="${edge}" stroke-width="1.2"/><path d="M${1-half} ${y+1}h${half*2-2}" stroke="#fff5df" stroke-width=".9"/>`
 }
 const shaft=`<path d="M-7-37H7V101L0 110-7 101Z" stroke="${edge}" stroke-width="2" fill="${metal}"/>
  <path d="M-4-10V90" stroke="${warm}" stroke-width="1"/>
  ${[-23,-17,33,40,92,98].map((y,i)=>ring(y,5,i%2?10:12)).join('')}`
 const trefoil=`<path d="M7 52H34V47H43V66H34V62H7M7 77H34V72H43V91H34V87H7" stroke="${edge}" stroke-width="2.8" fill="${rim}"/>
  <path d="M6 53H35V48H42M6 78H35V73H42" fill="none" stroke="#ffffc2" stroke-width="2"/>
  ${shaft}<g transform="translate(0 -57)" fill="none">
  ${[[13,edge],[10,rim],[5,'#8e4a24'],[3.6,rim]].map(([w,k])=>`<circle r="30" stroke-width="${w}" stroke="${k}"/>`).join('')}
  ${[-90,0,90].map(t=>`<g transform="rotate(${t})">
    <circle cy="-34" r="12" stroke="${edge}" stroke-width="10"/>
    <circle cy="-34" r="12" stroke="${rim}" stroke-width="7.5"/>
    <path d="M-4-21 0-11 4-21 0-27Z" fill="${metal}" stroke="${warm}" stroke-width=".8"/></g>`).join('')}
   <path fill="${rim}" d="M0-14 3-3 15 0 3 3 0 14-3 3-15 0-3-3Z"/>
   ${star(0,0,.79)}${star(-31,-22,.94)}
  </g>`
 const amethyst=`<path d="M4 45H18L22 49H39V61H33V55H27V65H35V72H27V81H32V77H40V90H4Z" fill="${rim}" stroke="${warm}" stroke-width="1.4"/>
  <path fill="#2f104d" d="M10 48H17L21 53V82L17 86H10Z"/>
  ${[55,67,79].map(y=>gem(15,y,.47)).join('')}${shaft}
  <path d="M0-12V30" stroke="#d390ff" stroke-width="1.4"/>${gem(0,103,.7)}
  <g transform="translate(0 -54)">
   ${repeat(4,i=>`<g transform="rotate(${90*i})">
    <path d="M-4-37Q18-38 34-32Q21-9 36 4L9-13ZM1-42 6-26 35-33 23-8Z" fill="#32134e" stroke="${rim}" stroke-width="3.3"/>
    <path d="M6-26 35-33 21-20 1-9Z" fill="${rim}"/>
    <path d="M-11-34 0-53 11-34 0-23Z" fill="${metal}" stroke="${warm}" stroke-width="1"/>${gem(0,-37)}
    ${gem(30,-29,.5)}</g>`)}
   <circle r="26" fill="#220634" stroke="${rim}" stroke-width="3.8"/>
   <circle r="23.5" fill="#150839" stroke="#ffe2b7" stroke-width="1" stroke-dasharray="1.4 2"/>
   <ellipse rx="18" ry="21" fill="url(#${p}-crystal)" stroke="#d883ff"/>
   ${repeat(12,i=>`<path d="M0-21 9-18 0-13Z" transform="scale(.86 1) rotate(${30*i})" fill="${['#ffe2ff','#bb53fc','#8127ce','#d173ff'][i%4]}"/>`)}
   ${gem(0,0,1.22)}${star(-12,-14,1.2)}${star(26,22,.58)}
  </g>`
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-110 -110 220 220">
  <defs>${gradient(p+'-metal',gold?'491c21 ffac39 ffffc6 e8a542 824624 ffd673 562227':'240d4c 723fae f5ecff 9e75ff 39117f e0acff 3e1057')}
  ${gradient(p+'-rim',gold?'ae5527 fef8b4 ba652e ffe491 813416 fff6b3 d99345':'9157be ffe6fc 773dbe d6bcff 4d2087 f9caff 8565a1','x2="0.35" y2="1"')}
  ${gradient(p+'-crystal','fdd8ff f764ff 4c07c0 ff6fff','x2=".6" y2="1"')}</defs>
  ${dial(gold?'#ffc76e':'#c896ff')}
  <g class="kq-float"><g transform="rotate(39) scale(.883)" stroke-linejoin="round">${gold?trefoil:amethyst}</g></g>
 </svg>`
}
// The empty key ring is distinct from either prize.
function ring(){
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-110 -110 220 220">
  <defs>${gradient('violetCase-loop','684764 f4cd95 fff7ce ab7263 583244 f1d398 8c665d','x2="0.55" y2="1"')}</defs>
  ${dial('#c196cf')}
  <g class="kq-float"><g stroke="url(#violetCase-loop)" stroke-width="6" fill="none" transform="rotate(24)">
   <circle cy="9" r="45"/><path stroke-width="2" d="M-45 30A51 51 0 1 1 37 44"/>
   <path stroke-width="4" d="M1-30C-14-35-9-66 1-66S11-40 1-36" />
  </g>${gem(23,-55,1.5)}${star(-37,-19,1.12)}${star(37,34,.68)}</g></svg>`
}
const trigger=`<svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
 <path d="M10 8V6a4 4 0 1 1 8 0v2m-11 0h14l2 15H5ZM6 14l6 2m4 0 6-2"/>
 <path d="m14 12 3 4-3 4-3-4Z" fill="#ad67ff" stroke="#eed5ff"/></svg><kbd dir="ltr">F</kbd>`
const corner=`<svg aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="#cda372">
  <path d="M1 56V15L15 1H56M5 38V20L20 5H38M1 15H15V1"/>
  <path d="m3 3 7 2-5 5Z" fill="#ebbb82"/><path d="M12 24Q22 23 24 12Q18 19 12 24Z" fill="#e1ae74"/>
 </svg>`
export function greenLabel(lang){
 return ({fa:'کلید زمردی',en:'Emerald key',ru:'Изумрудный ключ',es:'Llave esmeralda',ja:'エメラルドの鍵',ko:'에메랄드 열쇠',zh:'翡翠钥匙'})[lang]||'Emerald key'
}
export function makeInventory({screen,lang,memory,onChange}){
 const rtl=lang==='fa',[title,gold,violet,empty,closeLabel,count]=copy[lang]||copy.en
 const host=document.createElement('div')
 host.className='kq';host.lang=lang;host.dir=rtl?'rtl':'ltr'
 host.innerHTML=`
 <button class="kq-open" type="button" aria-label="${title}" title="${title} (F)" aria-haspopup="dialog" aria-keyshortcuts="F" hidden>${trigger}</button>
 <div class="kq-veil" hidden>
  <div class="kq-panel" role="dialog" aria-modal="true" aria-labelledby="kq-title" aria-describedby="kq-total">
    <div class="kq-rim">${corner.repeat(4)}</div>
    <button class="kq-close" type="button" aria-label="${closeLabel}" title="${closeLabel}">
     <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M6 6 22 22M6 22 22 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
    </button>
    <div id="kq-title">${title}</div>
    <div class="kq-divider" aria-hidden="true"><i></i></div>
    <div id="kq-total" aria-live="polite"></div>
    <div class="kq-tray"></div>
  </div>
 </div>`
 screen.append(host)
 const find=s=>host.querySelector(s),button=find('.kq-open'),veil=find('.kq-veil'),close=find('.kq-close')
 const total=find('#kq-total'),tray=find('.kq-tray')
 let allowed=false,opened=false,previous=null,held=-1,blocked=[]
 function refresh(){
  if(!opened)return
  const next=(memory.goldenKey?1:0)+(memory.violetKey?2:0)+(memory.greenKey?4:0)
  if(held===next)return
  held=next
  const keys=[]
  if(held&1)keys.push(['gold',gold])
  if(held&2)keys.push(['violet',violet])
  if(held&4)keys.push(['green',greenLabel(lang)])
  total.textContent=count(keys.length)
  if(!keys.length)keys.push(['empty',empty])
  tray.innerHTML=keys.map(([type,name])=>`<div class="kq-piece kq-${type}">${type==='empty'?ring():type==='green'?'<img alt="" class="kq-float" src="assets/violet/emerald30.webp">':cut(type)}<span>${name}</span></div>`).join('')
 }
 function change(show){
  if(opened===show)return
  opened=show
  if(show)previous=document.activeElement
  veil.hidden=!show;button.hidden=!allowed||show
  if(show){
    refresh()
    // Leave the game's own inert regions exactly as we found them.
    blocked=[...screen.children].filter(el=>el!==host&&!el.inert)
    for(const el of blocked)el.inert=true
    close.focus({preventScroll:true})
  }else{
    for(const el of blocked)el.inert=false
    blocked=[]
    if(allowed&&previous?.isConnected)previous.focus?.({preventScroll:true})
    previous=null
  }
  onChange?.(show)
 }
 function toggle(){if(allowed)change(!opened)}
 function available(value){
  allowed=!!value
  if(!allowed)change(false)
  button.hidden=!allowed||opened
 }
 button.addEventListener('click',toggle)
 close.addEventListener('click',()=>change(false))
 veil.addEventListener('click',e=>{if(e.target===veil)change(false)})
 veil.addEventListener('keydown',e=>{
  if(e.key==='Tab'){e.preventDefault();close.focus({preventScroll:true})}
 })
 return {get opened(){return opened},toggle,available,refresh,destroy(){available(false);host.remove()}}
}
