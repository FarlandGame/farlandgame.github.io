// Terminal props. The rows are typeset from the names of the places in
// this world. They are never parsed, evaluated or sent to a system shell.
const {min,max,sin,cos,floor,round,abs}=Math
const clip=n=>min(1,max(0,n)),smooth=n=>{const v=clip(n);return v*v*(3-2*v)}
const hex=(n,pad=4)=>n.toString(16).toUpperCase().padStart(pad,'0')
const mix=n=>{const x=sin(n*152.419+4.13)*16354.2;return x-floor(x)}
const scripts=[
 ['FARLAND_GAME','read   violet.key','match  crown / gold','open   glasswood.II','link   key :: crown','verify seal  [OK]'],
 ['MOONWATER','map    forest / 02','trace  lake [315,-416]','index  cabin / lights','load   north.gate','trace  beacon [03]'],
 ['GLASSWOOD','ERR    sector 04F1','retry  cabin.link','FAIL   route lost','ERR    00 00 00 00','WAIT   local echo'],
 ['ECHO','mount  echo / crown','trace  alternate.path','remap  04F1 -> 04F2','link   restored','check  gate    [OK]'],
 ['FARLAND','spawn  wanderer [01]','spawn  wanderer [02]','spawn  wanderer [03]','equip  sunblade','crown  player'],
 ['GATE','seal   complete','open   door / north','load   forest.II','ready  archive','world  02  [READY]']
]
const names=['VIOLET.KEY','GLASSWOOD','LINK ERROR','RELINK','BEACONS','WORLD.02']
const subtitles={
 fa:['باز کردن قفل با کلید بنفش','ردیابی مسیر جنگل','ارتباط با دروازه قطع شد','مسیر جایگزین پیدا شد','سه مسافر در انتظارند','دروازه باز شد'],
 en:['Turning the violet key','Tracing the forest path','Gate connection lost','Alternate route found','Three travellers await','The gate is open'],
 ru:['Поворот фиолетового ключа','Поиск тропы в лесу','Связь с вратами потеряна','Найден обходной путь','Три путника ждут','Врата открыты'],
 es:['Girando la llave violeta','Trazando la ruta del bosque','Conexión con la puerta perdida','Ruta alternativa encontrada','Tres viajeros te esperan','La puerta está abierta'],
 ja:['紫の鍵を回す','森の小道をたどる','門との接続が切れた','別の道を発見','三人の旅人が待っている','門が開いた'],
 ko:['보라색 열쇠를 돌리는 중','숲길 추적 중','관문 연결 끊김','다른 길 발견','세 여행자가 기다린다','문이 열렸다'],
 zh:['转动紫色钥匙','追踪林间小径','与大门的连接中断','找到备用路线','三位旅人正在等你','大门已开启']
}
const mono='px ui-monospace,Consolas,"Liberation Mono",monospace'
const face='px Vazirmatn,system-ui,sans-serif'
function text(c,word,x,y,ink,size,align='right',width=1e4,font=mono,bold=false){
 c.font=(bold?'bold ':'')+size+font
 c.fillStyle=ink;c.textAlign=align;c.fillText(word,round(x),round(y),width)
}
function rect(c,x,y,w,h,ink){c.fillStyle=ink;c.fillRect(round(x),round(y),w,h)}
function led(c,x,y,s,color){
 c.save();c.translate(x,y);c.rotate(Math.PI/4)
 c.fillStyle=color;c.fillRect(-s*.5,-s*.5,s,s);c.restore()
}
function rows(){
 const out=[]
 for(const [stage,[word,...phrases]] of scripts.entries()){
  const bits=Array.from(word,ch=>ch.charCodeAt(0).toString(2).padStart(8,'0'))
  for(let i=0;i<20;i++){
   const k=i+stage*20,code=i%4===0
   let bytes=''
   if(code)bytes=phrases[i>>2]
   else{
    const length=3+floor(mix(k*23)*6)
    for(let j=0;j<length;j++)bytes=bits[(i+j)%bits.length]+(j>0?' ':'')+bytes
    bytes=bytes.trim()
   }
   out.push({bytes,code,id:hex(0x400+k*8)})
  }
 }
 return out
}
// Word-sized packets assemble in reverse order. Keep the characters of each
// byte intact and reveal from the right edge so the command stays readable.
function code(c,bank,x,y,width,height,font,position,interrupt,reduced,elapsed){
 const step=round(font*1.57),n=max(2,floor(height/step)),idx=min(bank.length-1,floor(position))
 const slide=position-idx,move=reduced?0:smooth(slide*3)
 const gutter=font*3.7,room=width-gutter-10,count=floor(room/(font*.607))
 c.save();c.beginPath();c.rect(x-width-2,y-1,width+4,height+4);c.clip()
 const last=y+height-font*.36
 const pale=interrupt?'#ffe7d5':'#eff8ff'
 for(let j=0;j<=min(n,idx);j++){
  const row=bank[idx-j],hot=j===0
  const top=last-(j-(1-move)) * step
  let line=row.code?':: '+row.bytes:row.bytes.slice(-max(8,floor((count+1)/9)*9-1))
  if(hot)line=line.slice(max(0,line.length-floor(line.length*smooth((slide-.08)*1.5))))
  const a=c.globalAlpha
  c.globalAlpha*=(.16+.84*clip((1-j/(n+.1))**.84))*(hot?move:1)
  if(hot){
   const g=c.createLinearGradient(x-width,y,x,y)
   g.addColorStop(0,'#915bff00');g.addColorStop(1,interrupt?'#de342556':'#844fed4b')
   rect(c,x-width,top-font*1.09,width,step,g)
   rect(c,x-2,top-font*1.09,2,step,pale)
  }
  text(c,row.id,x-width,top,interrupt?'#fc8074':'#967abe',max(9,round(font*.73)),'left')
  if(interrupt&&j%3===1){
   text(c,'!!   '+['FRAME LOST','BLOCK 04F1','RETRY'][j%5%3],x-9,top,'#ff7e65',font,'right',room)
  }else{
   text(c,line,x-9,top,hot?pale:interrupt?'#ff7e61':row.code?'#88e6ed':j%2?'#c6a2ff':'#ab7aff',font,'right',room,mono,row.code)
  }
  if(hot&&elapsed<1){
   const cx=x-13-min(room,c.measureText(line).width)
   rect(c,cx,top-font*.83,2.5,font,pale)
  }
  c.globalAlpha=a
 }
 c.restore()
}
// The entire fault is one interruption, with a failing trace and a new
// route gradually sweeping in from the far end. No repeating modal boxes.
function scope(c,x,y,w,h,t,fault,reduced){
 c.save()
 const needle=reduced?.4:1-(t*.48%1)
 const ink=fault?'#ff8462':'#bb90ff'
 for(let j=0;j<3;j++)rect(c,x,y+(j+1)*h*.25,w,1,'#aaa3cd1a')
 const n=max(32,min(240,floor(w*.56)))
 c.beginPath()
 for(let j=0;j<=n;j++){
  const a=j/n,z=a*4+(reduced?0:t*.35),k=z-floor(z)
  const beat=sin(43*k)*Math.exp(-((k-.56)**2)*106)
  const v=fault?.75*(mix(j+(reduced?0:floor(t*12)))-.5)+beat*.24:beat*.37+.036*sin(7*z)
  c.lineTo(x+a*w,y+h*(.5+v))
 }
 c.lineWidth=1;c.strokeStyle=ink;c.stroke()
 rect(c,x+needle*w,y,1,h,ink)
 rect(c,x+needle*w-2,y-1,5,2,'#fff')
 c.restore()
}
function alert(c,x,y,w,h,s,t,reduced){
 const outline='#ff593d',edge=max(1,round(s*.11))
 const g=c.createLinearGradient(x,y,x+w,y+h)
 g.addColorStop(0,'#29040eef');g.addColorStop(1,'#59141bf7')
 rect(c,x,y,w,h,g)
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 for(let j=-h;j<w;j+=s*.7){
  c.beginPath();c.moveTo(x+j,y+h);c.lineTo(x+j+h,y);c.lineWidth=.55;c.strokeStyle='#ff81421a';c.stroke()
 }
 for(const sign of [0,1]){
  const y0=y+sign*(h-edge)
  rect(c,x,y0,w,edge,outline)
  for(let k=0;k<9;k++)rect(c,x+k*6,y0,3,edge,'#fbe1c9')
 }
 const u=min(h*.24,w*.097)
 c.save();c.translate(x+u*1.36,y+h*.5)
 c.beginPath();c.moveTo(0,-u*.85);c.lineTo(u*.93,u*.73);c.lineTo(-u*.93,u*.73);c.closePath()
 c.lineJoin='round';c.lineWidth=max(1,u*.095);c.strokeStyle='#ff8e60';c.stroke()
 rect(c,-u*.06,-.33*u,u*.12,u*.53,'#fff3cd');rect(c,-u*.06,.34*u,u*.12,u*.12,'#fff3cd')
 c.restore()
 text(c,'E : 04F1   /   LINK',x+w-s,y+h*.34,'#ffb495',s*.82)
 text(c,'SIGNAL LOST',x+w-s,y+h*.69,'#fff3e4',min(s*2.1,h*.30),'right',w-3*u-s*1.3,mono,true)
 c.restore()
}
function enter(c,x,y,w,h,s,age,quiet){
 const hit=age>=0,shift=hit&&!quiet?3:0
 const key=min(.4*w,7.4*s),top=y-h*.5
 rect(c,x-key,top+5,key,h,'#6735ad')
 rect(c,x-key,top+shift,key,h,hit?'#fffaff':'#d2bcff')
 text(c,'ENTER ↵',x-key/2,y+s*.32+shift,'#170b2d',s,'center',key*.87,mono,true)
 const label='> RUN  WORLD.02'
 text(c,label.slice(floor(label.length*(1-smooth((age+.94)/.56)))),x-key-s,y+s*.34,'#f4ebff',s*1.08,'right',w-key-s*1.1,mono,true)
}
export function makeStream(lang,reduced){
 const bank=rows(),langpack=subtitles[lang]||subtitles.en
 return function stream(c,x,y,w,h,s,t,stage,p,progress,fault,end){
  const bad=stage===2
  const red=bad?'#ff8862':'#b791f9',title=names[stage]
  const small=max(9,round(s*.77)),head=min(h*.26,s*4.7),tail=min(h*.26,s*4.5)
  const ht=min(s*1.84,head*.44),sub=min(head*.32,s*1.05)
  const right=x+w
  c.save();c.textBaseline='alphabetic';c.direction='ltr'
  led(c,x+s*.35,y+ht*.61,s*.56,red)
  text(c,'0'+(1+stage)+' / 06',x+s*1.19,y+ht*.76,red,small,'left',w*.24)
  text(c,title,right,y+ht*.9,bad?'#ffbaa7':'#efeaff',ht,'right',w*.64,mono,true)
  c.direction=lang==='fa'?'rtl':'ltr'
  text(c,langpack[stage],right,y+ht*1.04+sub*1.22,bad?'#ffab8d':'#ccaefb',sub,'right',w,face)
  c.direction='ltr'
  const a=y+head,b=y+h-tail,body=b-a
  rect(c,x,a,w,1,bad?'#c74739':'#543775')
  code(c,bank,right,a+s*.55,w,body-s*.9,s,20*stage+min(19.94,p*20),bad,reduced,progress)
  if(bad)alert(c,x,a+body*.25,w,body*.5,s,t,reduced)
  rect(c,x,b,w,1,'#8569a66e')
  if(end>-.94)enter(c,right,b+tail*.52,w,tail*.54,s,end,reduced)
  else{
   const box=min(w*.39,s*10.5)
   scope(c,x,b+tail*.29,box,tail*.48,t,bad,reduced)
   text(c, bad?'NO CARRIER':'0x'+hex(floor(progress*65535),4),right-s*5.1,b+tail*.62,red,small,'right',w-box-s*6)
   text(c,String(floor(progress*100)).padStart(2,'0')+'%',right,b+tail*.65,'#f2e6ff',s*1.38,'right',s*4.9,mono,true)
  }
  c.restore()
 }
}
