import {drawKey} from './key-model.mjs?v=34'
// The Archive's jade key. All motion is sampled from the reward clock so
// a late frame or a rotated display never restarts the summoning.
const {sin,cos,PI,min,max,abs,exp,pow,hypot}=Math,TAU=2*PI
const clip=x=>max(0,min(1,x))
function ramp(a,b,t){const p=clip((t-a)/(b-a));return p*p*(3-2*p)}
const pulse=(a,len,t)=>exp(-(((t-a)/len)**2))
const noise=i=>{const n=sin((i+73)*819.73)*48771;return n-Math.floor(n)}
const sparks=Array.from({length:192},(_,i)=>[noise(i)*TAU,noise(i+300),noise(i+600),noise(i+900)])
function gradient(c,x,y,u,v,...cols){
 const g=c.createLinearGradient(x,y,u,v)
 cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s))
 return g
}
function paint(c,col,edge,width=1){
 if(col){c.fillStyle=col;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function poly(c,p,col,edge,width){
 c.beginPath();c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();paint(c,col,edge,width)
}
function line(c,x,y,u,v,ink,width=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(c,null,ink,width)
}
function circle(c,x,y,r,ink,outline,lw){
 c.beginPath();c.arc(x,y,r,0,TAU);paint(c,ink,outline,lw)
}
function glow(c,x,y,r,col,a=1,squash=1){
 if(a<=.001||r<.2)return
 c.save();c.translate(x,y);c.scale(1,squash);c.globalAlpha*=clip(a)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,col);g.addColorStop(.24,col+'9a');g.addColorStop(.6,col+'30');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function glint(c,x,y,size,angle=0,col='#a2ffdd'){
 if(size<.6)return
 c.save();c.translate(x,y);c.rotate(angle)
 glow(c,0,0,1.9*size,col,.54)
 glow(c,0,0,3.8*size,col,.45,.04)
 c.scale(size,size)
 poly(c,[-1.85,0,-.11,-.06,0,-1.23,.09,-.06,1.85,0,.09,.06,0,1.23,-.11,.06],'#fffffd')
 c.restore()
}
function key(c,yaw,t,split,reduced){
 const turn=yaw+.43
 drawKey(c,'green',turn,split)
 if(reduced)return
 c.save();c.translate(0,-178*split);c.globalCompositeOperation='lighter'
 const face=cos(turn),slide=sin(turn)
 for(const [x,y,a,r] of [[-54,-194,1.55,19],[74,-158,2.55,12],[-46,-68,2.97,9]]){
  glint(c,x*face+slide*14,y,r*pulse(a,.13,t),-.48)
 }
 glint(c,78*face+slide*8,118,14*pulse(2.16,.16,t),-.48)
 c.restore()
}
function seal(c,t,a,round){
 if(a<.002)return
 c.save();c.globalAlpha=a;c.rotate(.07*t);c.scale(round,round)
 const ink='#87ffbf',gold='#ffd890'
 circle(c,0,0,235,null,'#8bf7b540',1)
 circle(c,0,0,230,null,'#8bf7b586',1)
 circle(c,0,0,215,null,'#b3eed05d',1)
 circle(c,0,0,178,null,'#58ffd834',.8)
 c.beginPath()
 for(let j=0;j<120;j++){
  const p=j*TAU/120,d=j%15===0?242:j%5===0?230:224
  c.moveTo(217*sin(p),217*cos(p));c.lineTo(d*sin(p),d*cos(p))
 }
 paint(c,null,'#ceffcfb0',1)
 for(let j=0;j<8;j++){
  c.rotate(PI/4)
  c.beginPath();c.arc(0,0,239,.08,PI*.25-.08);paint(c,null,'#ffe692ba',1.25)
  poly(c,[0,-257,7,-238,0,-227,-7,-238],'#042922',gold,1.3)
  poly(c,[0,-252,3,-239,0,-233,-3,-239],ink)
  poly(c,[0,-212,12,-198,0,-205,-12,-198],ink)
  for(const s of [-1,1])circle(c,s*14,-239,1.8,gold)
 }
 c.rotate(-.16*t);c.globalAlpha*=.48
 for(let j=0;j<3;j++){
  c.rotate(PI/6);poly(c,[-145,-145,145,-145,145,145,-145,145],null,ink,.9)
 }
 c.restore()
}
// The broad light shafts share a soft, low-resolution layer. Only the
// particles and etched metal need to be drawn at the full display scale.
let backdrop
function background(c,w,h,s,...args){
 const shrink=min(1,430/max(w,h))
 const bw=Math.ceil(w*shrink),bh=Math.ceil(h*shrink)
 if(!backdrop||backdrop.width!==bw||backdrop.height!==bh){
  backdrop=c.canvas.cloneNode?.(false)??new c.canvas.constructor(bw,bh)
  backdrop.width=bw;backdrop.height=bh
 }
 const ctx=backdrop.getContext('2d')
 ctx.setTransform(s*bw/w,0,0,s*bh/h,bw*.5,bh*.5-39*s*bh/h)
 atmos(ctx,w/s,h/s,...args)
 c.imageSmoothingEnabled=true
 c.drawImage(backdrop,0,0,w,h)
}
function atmos(c,w,h,t,u,join,collect,bang,reduced){
 const red=1-ramp(.16,.88,t),r=hypot(w,h)
 const tone=gradient(c,0,-h*.5,0,h*.53,'#02080d','#011213','#01050b')
 c.fillStyle=tone;c.fillRect(-w*.5-2,-h*.5-2,w+4,h*1.1+4)
 c.save();c.globalCompositeOperation='lighter'
 if(red)glow(c,0,0,max(w,h)*.85,'#ac1008',red*.37,.74)
 const dist=min(r*.65,930),bloom=(.23+.34*join+.32*bang)*(1-collect)
 glow(c,0,-31,dist,'#008869',bloom*.72,.72)
 glow(c,0,-8,394,'#00da62',bloom*.67,.88)
 // Long, diffused shafts behind the seal.
 c.save();c.translate(0,-38);c.rotate(.21+.025*sin(u*1.8));c.globalAlpha=join*(1-collect)*.42
 const beam=gradient(c,0,-510,0,355,'#009b630e','#3edb9f1f','#42eeae00')
 for(let j=-14;j<=14;j++){
  const x=j*70+36*sin(u*.4+j),d=4+46*noise(j+99)
  poly(c,[x,-510,x+d,-510,.4*x+35,355,.4*x,355],beam)
 }
 c.restore()
 c.save();c.rotate(u*.25);c.globalAlpha=(.17*join+.77*bang)*(1-collect)
 const flare=gradient(c,0,0,0,-530,'#c8ffbb84','#39ffc02a','#49ffb300')
 for(let j=0;j<48;j++){
  c.rotate(TAU/48)
  const d=1+18*noise(j+9)
  poly(c,[0,0,d,-540,-d,-540],flare)
 }
 c.restore()
 if(!reduced){
  const before=1-ramp(.78,1.08,t),p=ramp(0,1.05,t),phase=1-ramp(1.05,1.7,t)
  if(before){
   c.save();c.rotate(p*3.2)
   for(let j=0;j<3;j++){
    c.rotate(TAU/3)
    const a=118*(1-p)+35
    c.beginPath();c.moveTo(-1,1);c.bezierCurveTo(30,-a,5*a,-1.7*a,a*6,a*1.9)
    c.bezierCurveTo(5*a,-1.37*a,53,-a,0,1)
    c.globalAlpha=before*.78;paint(c,gradient(c,0,0,6*a,0,'#e7ffe2e0','#1bff9a94','#38ffb900'))
   }
   c.restore()
  }
  if(t>1.05&&phase){
   c.save();c.globalAlpha=phase
   for(const v of [1,.75]){
    const radius=60+660*(1-phase)*v
    circle(c,0,0,radius,null,'#adffcf77',1+3*phase)
    circle(c,0,0,radius-6,null,'#21fea485',2*phase)
   }
   c.restore()
  }
 }
 c.restore()
}
function fragments(c,w,h,t,u,collect,front){
 const med=hypot(w,h)/2,gate=ramp(.12,.95,t),blast=1-exp(-max(0,t-1.05)*3.65)
 c.save();c.globalCompositeOperation='lighter'
 for(let i=front?142:0;i<(front?192:142);i++){
  const [a,d,v,f]=sparks[i],delay=ramp(.05+.39*f,1.025,t)
  const shatter=blast*(.76+.4*v)
  const spread=1-(1-collect)*(1-collect)
  const r=((1-delay)*(132+d*med)+(10+med*d)*shatter+24*f)*(1-spread)
  const theta=a+2.6*delay*(.72+.35*f)+shatter*.37+u*.14+collect*1.8
  const x=r*cos(theta)*min(1.65,w/h+.48),y=r*sin(theta)+blast*(28*sin(3*u+f*10)-54*(t-1.05)*v)
  if(abs(x)>w*.55+22||abs(y)>h*.6+22)continue
  const flake=i%4===0
  const size=(.3+f*f*2)*(front?1.9:1)
  const color=v>gate+.11?'#ff4a24':i%5?'#56ffb7':'#ffc35c'
  c.globalAlpha=(.38+.34*pow(cos(5*u+i),4))*(front?.82:1)*(1-collect)
  if(front&&r<205)c.globalAlpha*=.16
  if(flake&&v>.44){
   c.save();c.translate(x,y);c.rotate(theta+u*(1+v));c.scale(size*(.6+.5*blast),size)
   poly(c,[-3,0,.4,-1.65,4.7,.3,.2,1.3],color)
   poly(c,[-3,0,.4,-1.65,.2,1.3],'#a2ffe4')
   c.restore()
  }else if(front&&i%3===0)glow(c,x,y,size*6,color,.62)
  else {
   const length=(1-gate)*13+90*blast*(1-blast)+collect*40
   line(c,x,y,x+length*cos(theta),y+length*sin(theta)+1,color,size)
  }
 }
 c.restore()
}
function caption(c,t,label,alpha,width,reduced){
 c.save();c.globalAlpha=alpha
 c.translate(0,289+(reduced?0:15*(1-alpha)))
 c.textAlign='center';c.textBaseline='middle'
 c.direction=/[\u0600-\u06ff]/.test(label)?'rtl':'ltr'
 c.font='600 38px Vazirmatn, "Segoe UI", Tahoma, "Noto Naskh Arabic", "DejaVu Sans", "Noto Sans CJK SC", sans-serif'
 const half=min(width*.32,c.measureText(label).width*.5)+25
 const ink=gradient(c,0,-24,0,26,'#d9ffdb','#ffffff','#77ffbf')
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  const edge=min(width*.48,half+112),k=half+(edge-half)*alpha
  line(c,half+6,0,k,0,gradient(c,half,0,edge,0,'#fff4c6','#c8eb9e80','#adffa500'),1.7)
  poly(c,[half-8,0,half,-5,half+7,0,half,5],'#f2cd7a')
  glint(c,k-6,0,7*pulse(1.66,.24,t),0,'#ffe189')
  c.restore()
 }
 glow(c,0,-5,half*1.45,'#00ae61',.22,.3)
 c.fillStyle=ink;c.fillText(label,0,0,width*.64)
 c.restore()
}
export function drawEmerald(c,w,h,t,label,reduced=false,seeded=false){
 if(w<=0||h<=0)return
 const s=min(w/455,h/760),vw=w/s,vh=h/s
 const u=reduced?1.55:t,assemble=ramp(.26,1.05,t),join=ramp(.05,1.07,t)
 const impact=reduced?0:pulse(1.055,.111,t)
 const collect=ramp(3.29,3.665,t),depart=ramp(3.62,4.085,t)
 c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
 background(c,w,h,s,t,u,join,collect,impact,reduced)
 c.translate(w*.5,h*.5-39*s);c.scale(s,s)
 if(!reduced)fragments(c,vw,vh,t,u,collect,false)
 const drift=sin(u*3.3),bounce=t>1.05?exp((1.05-t)*6)*sin((t-1.05)*15):0
 const settle=reduced?1:1-.09*bounce+.012*drift
 const close=reduced?1:1-collect
 const radius=reduced?1:(.5+.5*join+.05*bounce)*close
 seal(c,u,join*(1-collect)*.68,radius)
 const start=ramp(.29,.83,t)
 if(start>0&&collect<1){
  const k=reduced?1:((.12+.88*assemble)*settle+.08*pulse(3.27,.1,t))*close
  const yaw=reduced?0:TAU*(assemble-1)+.26*sin((t-1.05)*2.65)+.68*bounce+collect*PI
  const angle=reduced?.59:.59+.04*drift-1.4*(1-assemble)+.14*bounce-.68*collect
  c.save();c.translate(0,reduced?0:(6*drift-14*bounce)*close)
  c.rotate(angle);c.scale(k,k);c.globalAlpha=start*(1-collect)
  glow(c,0,-108,202,'#6cffab',.38)
  glow(c,0,92,106,'#021c16',.85,1.89)
  key(c,yaw,u,reduced?0:1-assemble,reduced)
  c.restore()
 }
 if(!reduced){
  fragments(c,vw,vh,t,u,collect,true)
  const star=pulse(3.666,.098,t)
  c.save();c.globalCompositeOperation='lighter'
  glow(c,0,0,136,'#c6ffe3',(1-assemble)*.6);glint(c,0,0,35*(1-assemble),t*.7)
  glow(c,0,0,340,'#4affbb',impact*.67+star*.67)
  glint(c,0,0,impact*89+star*81,-.04)
  c.restore()
 }
 const text=ramp(1.14,1.59,t)*(1-ramp(3.14,3.48,t))
 if(text>0)caption(c,t,label,text,vw,reduced)
 if(depart>0){c.globalAlpha=depart;c.fillStyle='#010205';c.fillRect(-vw,-vh,2*vw,2*vh)}
 c.restore()
}
