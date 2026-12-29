import {sprigName} from './grove-petal.mjs?v=49';
import {drawLilac} from './grove-lilac.mjs';
import {drawKey} from './key-model.mjs?v=34'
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
function piece(type){
 if(type==='empty')return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="-110 -110 220 220">
  <defs><linearGradient id="violetCase-loop" x2=".55" y2="1"><stop stop-color="#efc99e"/><stop offset=".32" stop-color="#fff5d6"/>
   <stop offset=".7" stop-color="#975862"/><stop offset="1" stop-color="#f1cf96"/></linearGradient></defs>
  <g class="kq-float"><g stroke="url(#violetCase-loop)" stroke-width="6" fill="none" transform="rotate(24)">
   <circle cy="9" r="45"/><path stroke-width="2" d="M-45 30A51 51 0 1 1 37 44"/>
   <path stroke-width="4" d="M1-30C-14-35-9-66 1-66S11-40 1-36"/>
  </g></g></svg>`
 return `<canvas class="kq-float" width="448" height="448" aria-hidden="true" data-metal="${type}"></canvas>`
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
export function inventoryTotal(lang,keyCount,hasLilac){
 const count=(copy[lang]||copy.en)[5]
 if(!hasLilac)return count(keyCount)
 return keyCount?count(keyCount)+' + '+sprigName(lang):sprigName(lang)
}
export function makeInventory({screen,lang,memory,onChange}){
 const rtl=lang==='fa',[title,gold,violet,empty,closeLabel]=copy[lang]||copy.en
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
    <div id="kq-total" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="kq-tray" role="list"></div>
  </div>
 </div>`
 screen.append(host)
 const find=s=>host.querySelector(s),button=find('.kq-open'),veil=find('.kq-veil'),close=find('.kq-close')
 const total=find('#kq-total'),tray=find('.kq-tray')
 let allowed=false,opened=false,previous=null,held=-1,blocked=[]
 function refresh(){
  if(!opened)return
  const next=(memory.goldenKey?1:0)+(memory.violetKey?2:0)+(memory.greenKey?4:0)+(memory.lilac?8:0)
  if(held===next)return
  held=next
  const keys=[]
  if(held&1)keys.push(['gold',gold])
  if(held&2)keys.push(['violet',violet])
  if(held&4)keys.push(['green',greenLabel(lang)])
  total.textContent=inventoryTotal(lang,keys.length,memory.lilac)
  total.classList.toggle('kq-both',!!(held&8)&&keys.length>0)
  if(held&8)keys.push(['lilac',sprigName(lang)])
  if(!keys.length)keys.push(['empty',empty])
  tray.innerHTML=keys.map(([type,name])=>`<div class="kq-piece kq-${type}" role="listitem">${piece(type)}<span>${name}</span></div>`).join('')
  for(const el of tray.querySelectorAll('canvas[data-metal]')){
   const c=el.getContext('2d')
   if(el.dataset.metal==='lilac'){
    c.translate(el.width/2,el.height*.94);c.scale(2.43,2.43)
    drawLilac(c,1,3.8,true);continue
   }
   c.translate(el.width/2+4,el.height/2+9);c.rotate(-.68);c.scale(1.02,1.02)
   drawKey(c,el.dataset.metal,.43)
  }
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
