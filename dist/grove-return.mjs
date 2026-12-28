import {makeKeyScan} from './grove-keyscan.mjs'
import {makeAtlas} from './grove-atlas.mjs'
import {makeStream} from './grove-stream.mjs'
// The return ticket is held by the grove module, never in a URL or storage.
import {violetOffer} from './grove-cycle.mjs'
import {keyIcon} from './key-model.mjs?v=34'

const labels={
 fa:['میخوای از کلید بنفش استفاده کنی؟','اول کلید بنفش رو پیدا کن.','اول تاج رو به Farland_game بده و «نه» رو انتخاب کن.','ورود با کلید بنفش','رد کردن'],
 en:['Use the violet key?','Find the violet key first.','Crown Farland_game and choose “No” first.','Enter with the violet key','Skip'],
 es:['¿Usar la llave violeta?','Primero encuentra la llave violeta.','Corona a Farland_game y elige «No».','Entrar con la llave violeta','Saltar'],
 ru:['Использовать фиолетовый ключ?','Сначала найди фиолетовый ключ.','Коронуй Farland_game и выбери «Нет».','Войти с ключом','Пропустить'],
 ja:['紫の鍵を使う？','まず紫の鍵を見つけよう。','Farland_game に王冠を授け、「いいえ」を選ぼう。','紫の鍵で進む','スキップ'],
 ko:['보라색 열쇠를 사용할까요?','먼저 보라색 열쇠를 찾으세요.','Farland_game에게 왕관을 씌우고 ‘아니요’를 선택하세요.','보라색 열쇠로 입장','건너뛰기'],
 zh:['使用紫色钥匙吗？','先找到紫色钥匙。','先为 Farland_game 加冕，再选择“否”。','用紫色钥匙进入','跳过']
}
export function keyChoice(screen,lang,go,click){
 const offer=violetOffer()
 if(!offer)return null
 const [title,missing,uncrowned,confirm]=labels[lang]||labels.en
 const label=go.querySelector('[data-violet-label]'),regular=label.textContent
 const toggle=document.createElement('button')
 toggle.type='button';toggle.className='violet-lock';toggle.disabled=!offer.available
 toggle.setAttribute('aria-pressed','false')
 toggle.innerHTML=keyIcon('violet')+'<span>'+title+'</span><i aria-hidden="true"></i>'
 if(!offer.available){
  const hint=document.createElement('small')
  hint.textContent=offer.violetKey?uncrowned:missing
  toggle.querySelector('span').append(hint)
 }
 screen.insertBefore(toggle,go);screen.classList.add('violet-return')
 let use=false
 toggle.onclick=()=>{
  use=!!(violetOffer()?.available&&!use)
  toggle.setAttribute('aria-pressed',String(use))
  label.textContent=use?confirm:regular
  go.setAttribute('aria-label',label.textContent)
  click('lock',+use)
 }
 return {
  selected:()=>use&&!!violetOffer()?.available,
  remove(){
   toggle.remove();screen.classList.remove('violet-return')
   label.textContent=regular;go.setAttribute('aria-label',regular)
  }
 }
}

// Keep the opening sweep and the Enter keystroke in real time. Only the
// scan and reconstruction vary, so that a short cut still has a clean ending.
const {sin,cos,min,max,floor,round,abs}=Math
const sat=x=>max(0,min(1,x))
const ramp=(a,b,x)=>{const p=sat((x-a)/(b-a));return p*p*(3-2*p)}
const hash=i=>{const n=sin(i*252.815+1.3)*47233;return n-floor(n)}
const stages=[0,.30,.478,.581,.70,.886,1]
export function returnTimeline(seconds=16+floor(Math.random()*15)){
 const scan=seconds-2.96
 return {
  seconds,
  cues:[[1.12,'scan'],[1.1+scan*.255,'bolt'],[1.1+scan*stages[2],'fault'],
   [1.1+scan*stages[3],'recover'],[1.1+scan*.875,'gate'],[seconds-.91,'press']],
  at(t){
   const progress=sat((t-1.1)/scan)
   let stage=0
   while(stage<5&&progress>=stages[stage+1])stage++
   const p=(progress-stages[stage])/(stages[stage+1]-stages[stage])
   const fault=ramp(.468,.484,progress)*(1-ramp(.558,.61,progress))
   return {progress,p,stage,fault,end:t-seconds+.91}
  }
 }
}
function fade(c,x,y,rx,ry,ink){
 c.save();c.translate(x,y);c.scale(rx,ry)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,ink);g.addColorStop(1,ink.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function curtain(c,still,w,h,t,reduced){
 c.drawImage(still,0,0,w,h)
 c.fillStyle='#020105'
 if(reduced){c.globalAlpha=ramp(.02,.88,t);c.fillRect(0,0,w,h);return}
 const head=w*(1.3-1.66*ramp(0,1.06,t)),d=min(w,h)
 const edge=y=>head+d*(.23*cos(y/h*3.6+t*3.5)+.046*sin(y/h*15-t*7)+.014*sin(y/h*41+t*6))
 c.beginPath();c.moveTo(w,-2)
 for(let y=-2;y<h+7;y+=4)c.lineTo(edge(y),y)
 c.lineTo(w,h+8);c.closePath();c.fill()
 c.save();c.clip()
 c.font='bold '+round(max(9,d*.015))+'px monospace'
 for(let i=0;i<330;i++){
  const y=hash(i)*h,q=(hash(i+6)+t*.94)%1,x=edge(y)+d*.55*q*q
  c.globalAlpha=.93*(1-q)
  c.fillStyle=i%6?'#9e56ff':'#eadcff'
  if(i%4===0)c.fillText(i%8?'1':'0',x,y)
  else c.fillRect(x,y,(i%17+1)*(1-q),i%2+1)
 }
 c.restore()
}
// A small photographic registration scale surrounds the projection. The
// distance ticks and the static falloff are redrawn only on a size change.
function exposure(w,h,x,y,size,modest){
 const a=document.createElement('canvas')
 const ratio=min(1,Math.sqrt((modest?480000:1100000)/(w*h)))
 a.width=Math.ceil(w*ratio);a.height=Math.ceil(h*ratio)
 const c=a.getContext('2d')
 c.scale(a.width/w,a.height/h)
 c.fillStyle='#04020a';c.fillRect(0,0,w,h)
 fade(c,x,y,size*.88,size*.84,'#3c186abd')
 fade(c,w*.82,h*.45,w*.43,h*.72,'#200e416c')
 const step=max(20,round(size/16))
 c.fillStyle='#d8caff29'
 for(let j=y%step;j<h;j+=step)for(let i=x%step;i<w;i+=step)c.fillRect(round(i),round(j),1.1,1.1)
 c.fillStyle='#c6aff124'
 for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
  if(abs(i)+abs(j)<4)continue
  const u=round(x+i*step*2.5),v=round(y+j*step*2.5)
  c.fillRect(u-2,v,5,1);c.fillRect(u,v-2,1,5)
 }
 for(let i=0;i<1800;i++){
  const a=hash(i+8)*6.283,r=(.12+hash(i+789)*.66)*size
  c.fillStyle=i%2?'#e0c1ff24':'#a877ff36';c.fillRect(x+cos(a)*r,y+sin(a)*r,.93,.93)
 }
 return a
}
function annotations(c,w,h,m,s,t,v,reduced){
 const {progress,stage}=v,fail=stage===2
 const ink=fail?'#ff6448':'#bb8bff'
 const top=round(max(25,h*.062)),bottom=round(h-max(59,h*.086))
 const size=round(min(17,max(10,s*.85))),tight=w<480
 c.save()
 c.translate(m,top-size*.36);c.scale(size/14,size/14)
 c.fillStyle=ink
 // Custom broken-F mark, cut from three tape strips.
 for(let j=0;j<3;j++){
  const u=23-j*8,y=-10+j*7
  c.beginPath();c.moveTo(0,y);c.lineTo(u,y);c.lineTo(u-4,y+5);c.lineTo(0,y+5);c.fill()
 }
 c.restore()
 c.font='bold '+size+'px ui-monospace,Consolas,monospace'
 c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle='#eee5ff'
 c.fillText('FARLAND_GAME',m+size*2.11,top)
 if(!tight){
  c.fillStyle='#a08bc1'
  c.fillText(' /  GLASSWOOD   II',m+size*10,top)
 }
 c.textAlign='right';c.fillStyle=ink
 c.fillText(fail?'04F1  ──  ERR':tight?'GLASSWOOD II':'CH.02   /   VIOLET',w-m,top)
 const n=max(32,min(152,floor((w-2*m)/7))),step=(w-m*2)/n
 for(let i=0;i<n;i++){
  const hot=i/n<=progress
  c.fillStyle=hot?ink:'#a879ed44'
  const length=i%10===0?7:i%5===0?5:3
  c.fillRect(round(w-m-i*step),bottom-length,max(1,step*.41),length)
 }
 const marker=round(w-m-progress*(w-2*m))
 c.fillStyle='#fff';c.fillRect(marker-1,bottom-10,2,13)
 if(w>530){
  c.fillStyle=fail?'#ffaf86':'#b698db';c.font='bold '+max(10,size-1)+'px monospace'
  c.fillText(fail?'ECHO     /     04F1':'SECTOR    '+(stage<3?'04F1':'04F2')+'     ·     '+(stage<3?'A':'B'),w-m,bottom+size*1.7)
 }
}
// A ring of key data resolves into oblique topographic scan lines.
function transfer(c,x,y,size,p,quiet){
 const k=ramp(.269,.39,p)
 if(k<=0||k>=1)return
 c.save()
 const alpha=c.globalAlpha*Math.sin(k*Math.PI)
 c.globalAlpha=alpha;c.globalCompositeOperation='lighter'
 const r=size*(.04+k*.47)
 fade(c,x,y,r,r*.46,'#731ece94')
 fade(c,x,y,r*1.2,size*.012,'#b58affb8')
 fade(c,x,y,size*.084,size*.079,'#ebfffede')
 if(!quiet){
  c.strokeStyle='#d5c4ff';c.lineWidth=.95
  c.font='bold '+max(7,round(size*.019))+'px monospace'
  for(let j=0;j<6;j++){
   const a=j*1.047+k*2
   c.beginPath();c.ellipse(x,y,r,r*(.94-k*.56),0,a,a+.8);c.stroke()
  }
  for(let i=0;i<104;i++){
   const q=hash(i+873),u=i*2.4+k*(.38+q),l=r*(.6+q*.65)
   c.globalAlpha=alpha*(1-q)
   c.fillStyle=i%7?'#ad77ff':'#9ef4ff'
   c.fillText(i%2?'1':'0',x+cos(u)*l,y+sin(u)*l*(.89-k*.46))
  }
 }
 c.restore()
}
// Corruption affects the terrain, the text and the margins at once. Sample
// only a few thin strips of the current frame without a CPU pixel readback.
function dropout(c,w,h,t,level){
 const sx=c.canvas.width/w,sy=c.canvas.height/h,n=floor(t*16)*37
 c.save();c.globalAlpha=.78*level
 for(let j=0;j<10;j++){
  const y=h*hash(n+j),height=1+hash(j*8+n)*h*.023
  const delta=w*(hash(n+j+11)-.5)*.101
  c.drawImage(c.canvas,0,y*sy,c.canvas.width,height*sy,delta,y,w,height)
  c.fillStyle=j%3?'#ec301e66':'#fceadc'
  c.fillRect(hash(n+7*j)*w,y,w*.2,1.45)
 }
 c.restore()
}
export function makeReturnFilm(screen,canvas,lang,reduced,modest,cue){
 const timeline=returnTimeline()
 let still=document.createElement('canvas')
 still.width=canvas.width;still.height=canvas.height
 still.getContext('2d').drawImage(canvas,0,0)
 const stream=makeStream(lang,reduced)
 let skip=document.createElement('button')
 skip.type='button';skip.className='violet-skip-code';skip.hidden=true
 skip.textContent=(labels[lang]||labels.en)[4]
 let cut=false,offset=0,frame=-1,prevW=0,prevH=0,next=0,tap=0
 let key,atlas,back
 skip.onclick=()=>{cut=true;skip.hidden=true}
 screen.append(skip);screen.classList.add('violet-override')
 function draw(c,w,h,age){
  if(w<=0||h<=0)return
  if(cut){
   offset=max(0,timeline.seconds-1.75-age)
   next=timeline.cues.length-1;cut=false
  }
  const t=age+offset,tick=floor(t*(reduced?12:modest?24:30))
  while(next<timeline.cues.length&&t>=timeline.cues[next][0])cue(timeline.cues[next++][1])
  if(tick===frame&&w===prevW&&h===prevH)return
  if(prevW!==w||prevH!==h)back=null
  frame=tick;prevW=w;prevH=h
  const v=timeline.at(t),{progress:p,stage,p:section,fault,end}=v
  skip.hidden=t<4||end>=-.95
  const tall=h>w*1.06,small=h<450
  const margin=round(max(15,min(w*.057,h*.081))),head=max(44,h*.119),foot=h-max(69,h*.121)
  const span=foot-head
  const size=tall?min(w*.77,h*.342):min(w*.436,span*.95)
  const cx=tall?w*.5:w*.27,cy=tall?head+size*.515:(head+foot)*.5
  const right=w-margin,tx=tall?margin:min(w*.56,w*.49+size*.104)
  const ty=tall?head+size*1.091:head+.028*span
  const tw=right-tx,th=max(85,foot-ty-6)
  const font=max(10,round(min(tall?17:21,tw/27.6,th/(small?16:tall?18:25))))
  if(t>.2&&!key)key=makeKeyScan(modest,reduced)
  if(t>.65&&!back)back=exposure(w,h,cx,cy,size,modest)
  if(t>1.3&&!atlas)atlas=makeAtlas(modest,reduced)
  if(!reduced&&p<1&&p>0&&stage!==2&&t>tap){
   tap=t+.058+hash(tick+3)*.085+(section*20%4>3.35?.084:0)
   cue('type',tick%5)
  }
  c.save();c.direction='ltr';c.globalAlpha=1;c.fillStyle='#020105';c.fillRect(0,0,w,h)
  if(t<1.06&&still)curtain(c,still,w,h,t,reduced)
  else{
   still=null
   const burst=ramp(.035,.86,end),alpha=ramp(1.055,1.56,t)*(1-ramp(.54,.882,end))
   const wipe=ramp(.278,.324,p)
   c.globalAlpha=alpha
   if(back)c.drawImage(back,0,0,w,h)
   if(fault>.001){
    c.globalAlpha=alpha*fault;fade(c,cx,cy,size*1.16,size*.87,'#890f15bb')
    fade(c,right,ty+th*.58,tw*1.8,th,'#710b0f93')
   }
   c.save()
   if(!reduced&&burst>0){
    c.translate((w*.5-cx)*burst,(h*.5-cy)*burst)
   }
   if(key&&wipe<1){c.globalAlpha=alpha*(1-wipe);key(c,cx,cy,size,t,sat(p/.30))}
   if(atlas&&wipe>0){c.globalAlpha=alpha*wipe;atlas(c,cx,cy,size,t,sat((p-.30)/.7),fault,burst)}
   c.globalAlpha=alpha
   transfer(c,cx,cy,size,p,reduced)
   c.restore()
   c.globalAlpha=alpha*(1-ramp(.025,.32,end))
   annotations(c,w,h,margin,font,t,v,reduced)
   stream(c,tx,ty,tw,th,font,t,stage,section,p,fault,end)
   if(!reduced&&fault>0){
    const tear=max(0,1-abs(p-.482)*57,1-abs(p-.569)*83)
    if(tear>0)dropout(c,w,h,t,tear)
   }
   if(burst>0&&!reduced){
    c.globalAlpha=alpha*burst
    fade(c,w*.5,h*.5,w,h*.26,'#cb8effbc')
   }
  }
  c.restore()
 }
 return {
  draw,done:age=>age+offset>=timeline.seconds,
  destroy(){still=key=atlas=back=null;skip.onclick=null;skip.remove();screen.classList.remove('violet-override')}
 }
}
