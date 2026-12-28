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

// The displayed byte stream is scenery. Nothing in it is interpreted or run.
const {min,max,sin,cos,PI,floor,round,abs}=Math,TAU=2*PI
const clamp=x=>min(1,max(0,x)),ramp=x=>(x=clamp(x),x*x*(3-2*x))
const hash=n=>{const v=sin(n*127.317+4.33)*7543.331;return v-floor(v)}
const hex=(v,len=4)=>v.toString(16).padStart(len,'0').toUpperCase()
const passes=['READ  /  VIOLET.KEY','LINK  /  CROWN','TRACE  /  GLASSWOOD','MOUNT  /  ARCHIVE','BIND  /  WANDERERS × 03','WRITE  /  WORLD.02']
const stamps=['key.violet','relic.crown','terrain','cabin.archive','actors[03]','grove.II']
let data,models
function buildRows(){return Array.from({length:240},(_,j)=>{
 const id=floor(j/40),bytes=Array.from({length:12},(_,i)=>floor(256*hash(107*j+i)).toString(2).padStart(8,'0'))
 const line=j%40
 if(line%8===0)return ':: '+['init','scan','decode','verify','commit'][floor(line/8)]+' ( '+stamps[id]+' )'
 return bytes.slice(0,4+floor(hash(j+6)*8)).join(' ')
})}

// Layered contours of a key, a diadem, the forest, the archive, three
// travellers and a gate. These share one softly lit, rotating projection.
function sculpture(stage){
 const paths=[],particles=[]
 function path(points,weight=1){paths.push({points,weight})}
 function outline(xy,z1,z2){
  const slice=t=>xy.map(([x,y])=>[x,y,t])
  path(slice(z1),1);path(slice(z2),.6)
  for(const [x,y] of xy)path([[x,y,z1],[x,y,z2]],.36)
 }
 function ring(rx,rz,y,n=48,weight=.5){
  path(Array.from({length:n+1},(_,i)=>[rx*cos(i*TAU/n),y,rz*sin(i*TAU/n)]),weight)
 }
 if(stage===0){
  for(const r of [.47,.30])outline([[0,-.53-r],[r,-.53],[0,-.53+r],[-r,-.53],[0,-.53-r]],-.065,.065)
  outline([[-.062,-.12],[-.062,.86],[.32,.86],[.32,.73],[.064,.73],[.064,.53],[.25,.53],[.25,.4],[.064,.4],[.064,-.12]],-.058,.058)
 }else if(stage===1){
  for(let i=0;i<5;i++)ring(.74+i*.015,.74+i*.015,.45-.052*i,40,.65)
  const pt=(i,r,y)=>[cos(i*TAU/16)*r,y,sin(i*TAU/16)*r]
  for(let i=0;i<16;i++){
   const a=pt(i,.8,.24),b=pt(i+1,.8,.24),p=pt(i,i%2?.82:1,i%2?-.11:-.64)
   path([a,p,b],.75);path([p,pt(i+1,i%2?1:.82,i%2?-.64:-.11)],1)
   if(!(i%2))particles.push(p)
  }
 }else if(stage===2){
  const height=(x,z)=>.28-.18*sin(x*4+z)*cos(z*3)-.08*sin(z*7-x*5)
  for(let i=0;i<=24;i++){
   const z=(i/12-1)*.9
   path(Array.from({length:33},(_,j)=>{const x=(j/16-1)*.9;return [x,height(x,z),z]}),.51)
   if(i%2===0)path(Array.from({length:25},(_,j)=>{const x=(j/12-1)*.9;return [z,height(z,x),x]}),.35)
  }
  for(let i=0;i<18;i++){
   const x=hash(i)*1.6-.8,z=hash(i+91)*1.65-.825,h=height(x,z),l=.25+.37*hash(i+9)
   path([[x,h,z],[x,h-l,z]],.57)
   for(let j=0;j<3;j++){
    const y=h-l*(.11+j*.23),r=l*(.23-j*.03)
    path([[x-r,y,z],[x,y-l*.42,z],[x+r,y,z],[x-r,y,z]],.87)
   }
  }
 }else if(stage===3){
  for(let i=0;i<6;i++){
   const z=i*.211-.5
   const y=-.54+i*.042
   path([[-.74,y,z],[-.19,y,z],[-.04,y+.16,z],[.74,y+.16,z],[.74,.49,z],[-.74,.49,z],[-.74,y,z]],1-i*.094)
  }
 }else if(stage===4){
  for(let i=-1;i<=1;i++){
   const x=i*.62,y=abs(i)*.125,z=abs(i)*.34
   outline([[x-.12,y-.61],[x+.12,y-.61],[x+.12,y-.36],[x-.12,y-.36],[x-.12,y-.61]],z-.115,z+.115)
   outline([[x,y-.35],[x-.19,y-.26],[x-.23,y+.44],[x+.22,y+.44],[x+.19,y-.26],[x,y-.35]],z-.11,z+.11)
   for(const j of [-1,1])path([[x+j*.095,y+.44,z],[x+j*.115,y+.64,z]],1)
  }
 }else{
  for(let j=0;j<=8;j++){
   const z=j*.16-.68,r=.71-j*.023
   path([[-r,.77,z],[-r,-.29,z],[0,-.97,z],[r,-.29,z],[r,.77,z],[-r,.77,z]],1-j*.08)
  }
  for(let j=-5;j<6;j++)path([[j*.085,.77,-.68],[j*.085,-.72+abs(j)*.077,-.68]],.65)
 }
 for(let i=0;i<3;i++)ring(1.13+.055*i,1.13+.055*i,.99,72,i===1?.65:.23)
 return {paths,particles}
}

function hologram(c,cx,cy,size,t,stage,progress,reduced,modest){
 const alpha=c.globalAlpha
 if(!alpha)return
 const m=models[stage],angle=reduced?.49:sin(t*.52)*.62+(stage===1?t*.4:stage===2?.37:0)
 const C=cos(angle),S=sin(angle),s=size*.37,tilt=stage===2?.38:.19
 const y0=reduced?0:sin(1.9*t)*.035
 function point([x,y,z]){
  const d=z*C+x*S
  return [(C*x-z*S)*s,(y+tilt*d+y0)*s]
 }
 c.save();c.translate(cx,cy)
 const glow=c.createRadialGradient(0,0,0,0,0,size*.6)
 glow.addColorStop(0,'#7d22f13d');glow.addColorStop(.56,'#6116b21e');glow.addColorStop(1,'#31004600')
 c.fillStyle=glow;c.fillRect(-size,-size,2*size,2*size)
 // A ring of angled ticks and two counter-rotating arcs ground the projection.
 c.save();c.translate(0,s*.99);c.scale(1,.21);c.rotate(reduced?0:t*.24)
 c.strokeStyle='#b772ff';c.lineWidth=1.25
 for(let j=0;j<72;j++){
  const r=1.26*s
  c.rotate(TAU/72);c.globalAlpha=alpha*(j%6?.42:.96)
  c.beginPath();c.moveTo(r,0);c.lineTo(r+(j%6?.035:.086)*s,0);c.stroke()
 }
 for(let j=0;j<3;j++){
  const a=TAU*j/3-(reduced?0:t*.49)
  c.beginPath();c.lineWidth=3;c.arc(0,0,1.17*s,a,a+.58);c.globalAlpha=alpha*.8;c.stroke()
 }
 c.restore()
 c.lineJoin='round';c.lineWidth=max(.98,size*.0031)
 const scan=1.14-2.36*((progress*2)%1)
 const beam=c.createLinearGradient(0,-s*1.3,0,s*1.3)
 const peak=clamp(.5+scan/2.6)
 beam.addColorStop(0,'#8545e9');beam.addColorStop(max(0,peak-.1),'#ae78ff')
 beam.addColorStop(peak,'#f6eaff');beam.addColorStop(min(1,peak+.1),'#c084ff');beam.addColorStop(1,'#6823bb')
 for(let n=0;n<m.paths.length;n++){
  const {points,weight}=m.paths[n]
  c.beginPath()
  for(const v of points)c.lineTo(...point(v))
  c.strokeStyle=n%5&&!reduced?beam:'#dfc0ff'
  c.globalAlpha=alpha*weight*(.15+.85*ramp(progress*2.4-n/m.paths.length))
  c.stroke()
 }
 c.fillStyle='#f7e7ff';c.globalAlpha=alpha
 for(const v of m.particles){const [x,y]=point(v);c.fillRect(x-1.7,y-1.7,3.4,3.4)}

 if(!reduced){
  c.globalAlpha=alpha*.47;c.fillStyle='#bf7cff'
  c.fillRect(-1.18*s,scan*s,2.36*s,1)
  c.fillStyle='#eccdff'
  for(let j=0;j<(modest?48:110);j++){
   const u=(hash(j)+t*(.08+.15*hash(43+j)))%1
   c.globalAlpha=alpha*.68*sin(PI*u)*hash(j+115)
   const x=(hash(j+14)-.5)*size
   c.fillRect(x,(.5-u)*size,1.35,j%13?1.45:8)
  }
 }
 c.restore()
}

export function makeReturnFilm(screen,canvas,lang,reduced,modest,cue){
 data??=buildRows();models??=passes.map((_,i)=>sculpture(i))
 let still=document.createElement('canvas')
 still.width=canvas.width;still.height=canvas.height
 still.getContext('2d').drawImage(canvas,0,0)
 const skip=document.createElement('button')
 skip.type='button';skip.className='violet-skip-code';skip.hidden=true
 skip.textContent=(labels[lang]||labels.en)[4]
 let cut=false,hit=false,frame=-1,lastClick=0,offset=0,prevW=0,prevH=0
 skip.onclick=()=>{cut=true;skip.hidden=true}
 screen.append(skip);screen.classList.add('violet-override')
 function draw(c,w,h,age){
  if(cut){offset=max(0,59.1-age);cut=false}
  const t=age+offset,tick=floor(t*(reduced?10:modest?24:30))
  if(tick===frame&&w===prevW&&h===prevH)return
  frame=tick;prevW=w;prevH=h
  skip.hidden=t<4||t>=58.9
  c.save();c.direction='ltr';c.fillStyle='#000';c.fillRect(0,0,w,h)
  if(t<1.55&&still){
   c.drawImage(still,0,0,w,h)
   if(reduced){c.fillStyle='rgba(0,0,0,'+clamp(t/.9)+')';c.fillRect(0,0,w,h)}
   else{
    const front=w*(1.23-1.52*ramp(t/1.55))
    c.beginPath();c.moveTo(w,-4)
    for(let y=-4;y<h+12;y+=6){
     const v=y/h
     c.lineTo(front+w*(.15*(v-.5)**2+.054*sin(v*6+t*4)+.012*cos(26*v-9*t)+.003*sin(88*v+9*t)),y)
    }
    c.lineTo(w,h+10);c.closePath();c.fillStyle='#000';c.fill()
    c.lineWidth=2;c.strokeStyle='#a66aff';c.shadowColor='#6e23ff';c.shadowBlur=16;c.stroke()
   }
  }else{
   still=null
   if(t>1.86)terminal(c,w,h,t)
  }
  c.restore()
  if(t>=60&&!hit){hit=true;cue('execute')}
 }
 function terminal(c,w,h,t){
  const elapsed=clamp((t-1.86)/56.7),n=min(239,elapsed*240),i=floor(n)
  const stage=floor(i/40),p=elapsed===1?1:(i%40+n-i)/40
  const tall=h>w*1.09,margin=round(clamp(w/1300)*43+12)
  const font=round(min(21,max(12,min(w/(tall?26:64),h/28))))
  const mono='px ui-monospace,Consolas,monospace'
  const dy=round(font*1.56),small=max(10,round(font*.76))
  const x=w-margin,yt=round(max(46,h*.112)),bottom=h-max(69,round(.095*h)),mid=tall?round(.49*h):yt+dy
  const size=min(w*(tall?.62:.34),h*(tall?.31:.63))
  const finish=ramp((t-60)/1.18)
  c.save();c.globalAlpha=ramp((t-1.86)/.47)*(1-finish)
  if(!reduced&&finish>0){c.translate(w/2,h/2);c.scale(1+finish*.14,max(.002,1-finish**4));c.translate(-w/2,-h/2)}
  c.font='bold '+small+mono;c.fillStyle='#cfabff';c.textAlign='left'
  c.fillText('FARLAND_GAME',margin,yt-12)
  c.textAlign='right';c.fillText('0'+(stage+1)+'   '+passes[stage],x,yt-12)
  c.fillStyle='#36224d';c.fillRect(margin,yt,w-margin*2,1)
  c.fillStyle='#cca2ff';c.fillRect(x-(w-margin*2)*elapsed,yt,(w-margin*2)*elapsed,1.5)
  c.save()
  hologram(c,tall?w/2:w*.22,tall?(yt+mid)*.5:h*.5,size,t,stage,p,reduced,modest)
  c.restore()
  const left=tall?margin:w*.43,rows=max(2,floor((bottom-mid)/dy)-1)
  const charWidth=font*.604,count=max(12,floor((x-left-6)/charWidth))
  c.font=font+mono;c.textAlign='right'
  const typed=ramp((n-i)*1.28)
  for(let j=min(i,rows-1);j>=0;j--){
   const row=i-j,cmd=row%8===0,txt=data[row].slice(cmd?-count:1-9*floor((count+1)/9))
   const line=j||elapsed===1?txt:txt.slice(txt.length-floor(typed*txt.length))
   const y=mid+(min(rows-1,i)-j+1)*dy
   c.globalAlpha=ramp((t-1.86)/.47)*(1-finish)*clamp(1-j/rows+.09)
   c.fillStyle=cmd?'#eadbff':j?row%2?'#a462ff':'#874ddd':'#d7afff'
   c.fillText(line,x,y)
   if(!j&&t<58.7){
    c.fillStyle='#f9eaff';c.shadowBlur=9;c.shadowColor='#ae5aff'
    c.fillRect(x-c.measureText(line).width-6,y-font*.8,3,font*.93)
    c.shadowBlur=0
   }
  }
  if(!reduced&&t<58.5&&t>lastClick+.11+hash(frame)*.12){
   lastClick=t;cue('type',i%5)
  }
  c.globalAlpha=(1-finish)*ramp((t-1.86)/.47)
  c.font='bold '+small+mono;c.fillStyle='#ae7ff7'
  if(t<58.6)c.fillText('0x'+hex(i*64,6)+'  /  '+floor(elapsed*100).toString().padStart(2,'0')+'%',x,bottom+11)
  else{
   const command='> RUN   WORLD.02    [ ENTER ]'
   const pressed=t>=60
   c.fillStyle=pressed?'#dbc1ff':'#40225b';c.fillRect(x-font*18,bottom-font,18*font,2*font)
   c.fillStyle=pressed?'#1f0d34':'#f8edff'
   c.font='bold '+font*.91+mono;c.fillText(command.slice(0,floor(clamp((t-58.6)/.77)*command.length)),x-9,bottom+font*.31+(pressed?2:0))
  }
  c.restore()
 }
 return {
  draw,done:age=>age+offset>=61.42,
  destroy(){still=null;skip.remove();screen.classList.remove('violet-override')}
 }
}
