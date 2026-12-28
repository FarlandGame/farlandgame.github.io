import {drawKey} from './key-model.mjs?v=34'
// FARLAND_GAME. The archive seal releases the key through a moving scanline.
// Everything runs on the desktop clock, including the particles and the iris.
const {PI,min,max,sin,cos,hypot,abs,round}=Math, tau=2*PI
const clip=t=>max(0,min(1,t))
function ease(a,b,t){const p=clip((t-a)/(b-a));return p*p*(3-2*p)}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function plate(w,h,paint,zoom=1){
 const page=document.createElement('canvas')
 page.width=w*zoom;page.height=h*zoom
 const c=page.getContext('2d')
 c.scale(zoom,zoom);c.translate(w/2,h/2)
 paint(c);return page
}
function line(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
 return g
}
function glow(c,x,y,r,col,scale=1){
 c.save();c.translate(x,y);c.scale(1,scale)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,col);g.addColorStop(.4,col+'66');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function ink(c,col,w){
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
function poly(c,col,...p){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();ink(c,col)
}
function circle(c,x,y,r,col,w=0){
 c.beginPath();c.arc(x,y,r,0,tau);ink(c,col,w)
}
function jewel(c,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w,h)
 poly(c,'#19092f',0,-1.23,1.22,0,0,1.23,-1.22,0)
 poly(c,'#fffada',0,-1.10,1.1,0,0,1.1,-1.1,0)
 poly(c,'#512972',0,-1,1,0,0,1,-1,0)
 poly(c,'#cd85ff',0,-1,.38,-.1,-.28,.19,-1,0)
 poly(c,'#9b36fc',.38,-.1,1,0,0,1,-.28,.19)
 poly(c,'#fff',-.85,0,0,-1,-.28,-.12)
 poly(c,'#ffbfff',0,1,.26,.25,1,0)
 c.restore()
}
function glint(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r)
 poly(c,'#fff8ff',-1,0,-.08,-.06,0,-1.6,.08,-.06,1,0,.08,.08,0,1.6,-.08,.08)
 c.restore()
}
function instrument(c){
 const metal=line(c,-210,-210,260,197,'#553c99','#ffdfa0','#8849b4','#ffd198','#824ffa','#efb3ff')
 for(const [r,w,col] of [[292,1,'#993df9'],[280,.65,metal],[267,1,metal],[251,1.9,metal],[244,1,'#cca5ff'],[238,4,'#6922af'],[186,1,metal],[175,.85,metal]])circle(c,0,0,r,col,w)
 for(let i=0;i<96;i++){
  c.rotate(tau/96)
  c.fillStyle=i%4?'#a77bcc':metal
  c.fillRect(-.85,-264,1.7,i%4?5:12)
  if(i%4===0){
   c.beginPath();c.moveTo(-34,-231);c.bezierCurveTo(-8,-232,-3,-180,0,-177)
   c.bezierCurveTo(3,-180,8,-232,34,-231);ink(c,metal,1)
   poly(c,metal,-5,-218,0,-236,5,-218,0,-202)
   circle(c,0,-218,2,'#2c1562')
   if(i%12===0){
    poly(c,'#faccac',-14,-273,0,-308,14,-273,0,-231)
    poly(c,'#290d65',-11,-273,0,-303,11,-273,0,-240)
    jewel(c,0,-274,6,14)
   }else circle(c,0,-275,2.4,metal)
  }
 }
}
function seal(c){
 // An interlocked pair of initials splits down the centre like two shutters.
 const gold=line(c,-40,-62,36,68,'#ffb3ff','#ffffea','#ffbb77','#905094','#fff4dd')
 for(const [r,col,w] of [[106,'#090318',0],[105,gold,2],[97,gold,.8],[82,'#a777eb',.8]])circle(c,0,0,r,col,w)
 for(let i=0;i<40;i++){c.rotate(tau/40);circle(c,0,-91,i%5?1.7:3.2,gold)}
 poly(c,gold,-64,-41,5,-41,-6,-29,-40,-29,-40,-9,-11,-9,-21,3,-40,3,-40,45,-54,32,-54,-31)
 poly(c,gold,63,-41,49,-29,26,-29,8,-9,8,14,24,29,43,29,43,9,16,9,26,-3,58,-3,58,43,18,43,-5,19,-5,-14,18,-41)
 jewel(c,0,-64,6,9);jewel(c,0,62,6,9)
}
function heart(c,t,reduced){
 if(t>.85)return
 const p=ease(.31,.60,t),k=1-ease(.54,.85,t),s=reduced?1:1+.16*Math.pow(sin(PI*clip(t/.36)),4)-.42*(1-k)
 c.save();c.scale(s,s);c.globalAlpha=k
 c.save();c.globalAlpha*=.25+.35*p;glow(c,0,0,85,p>.5?'#b300ff':'#fa0a3b');c.restore()
 const rows=['0011100011100','0111110111110','1111111111111','1111111111111','0111111111110','0011111111100','0001111111000','0000111110000','0000011100000','0000001000000']
 rows.forEach((row,j)=>{
  for(let i=0;i<row.length;i++){
    if(row[i]==='0')continue
    const x=7*(i-6.5),y=7*(j-5),bright=(i+j)%3===1
    c.fillStyle='rgb('+round(245-84*p)+','+(bright?42:9)+','+round(48+202*p)+')'
    c.fillRect(x,y,6,5.9);c.fillStyle=bright?'#ffeeff':'#ffb0ca'
    c.fillRect(x,y,6,1.4);c.fillRect(x+1.5,y+2,1.3,1.8)
    if(i%2)c.fillRect(x+3.4,y+2,1.2,1.8)
  }
 })
 c.restore()
}
const bitplane=()=>plate(20,14,c=>{
 c.fillStyle='#f8cfff';c.fillRect(-8,-6,6,2);c.fillRect(-8,4,6,2)
 c.fillRect(-8,-5,2,10);c.fillRect(-4,-5,2,10);c.fillRect(4,-6,2,12);c.fillRect(2,-5,2,2);c.fillRect(2,4,6,2)
})
function backdrop(c,w,h){
 const sky=c.createRadialGradient(0,-10,0,0,-10,hypot(w*.53,h*.61))
 sky.addColorStop(0,'#2c0757');sky.addColorStop(.4,'#0e0421');sky.addColorStop(1,'#020006')
 c.fillStyle=sky;c.fillRect(-w/2,-h/2,w,h)
 c.save();c.globalAlpha*=.34;glow(c,0,-60,400,'#711dce',.8)
 c.globalAlpha*=.64
 for(let i=0;i<12;i++){
   c.rotate(tau/12)
   poly(c,line(c,0,0,0,-615,'#c4a0ff00','#a042fa5a','#5d1b9600'),0,0,19,-626,89,-626)
 }
 c.restore()
 const floor=min(260,h*.415)
 c.save();c.globalAlpha*=.53;glow(c,0,floor,410,'#762ee6',.128)
 c.restore()
}
function reflection(c,h,v){
 c.save();c.globalAlpha*=.53
 c.translate(0,min(260,h*.415));c.scale(1,.125)
 for(let j=0;j<4;j++){
   const k=(j+.26*v)%4
   c.save();c.globalAlpha*=sin(k*PI/4);circle(c,0,0,66+k*83,'#d7adff',1.8);c.restore()
 }
 c.restore()
}
export function makeSecret(canvas){
 const c=canvas.getContext('2d'),dial=plate(624,624,instrument,1.25)
 const lock=plate(218,218,seal,2),bit=bitplane()
 const width=max(1,canvas.width),height=max(1,canvas.height),unit=min(width/449,height/623)
 const plateZoom=min(2,Math.ceil(unit)),mask=plate(256,512,()=>{},plateZoom),texture=mask.getContext('2d')
 const sky=plate(max(1,round(width*.38)),max(1,round(height*.38)),c=>{
  c.scale(.38*unit,.38*unit);backdrop(c,width/unit+4,height/unit+4)
 })
 const corona=plate(500,660,c=>{
  glow(c,0,-128,197,'#c46cff',1.16);glow(c,0,18,238,'#731bff',1.32)
 },.5)
 const rnd=rng(64691)
 const dust=Array.from({length:width*height<850000?240:370},(_,i)=>{
  const y=rnd()*480-238
  return {x:y<-23?(rnd()-.5)*166:y>134?rnd()*80:26*rnd()-13,y,
   a:rnd()*tau,r:rnd()*466+86,z:rnd(),s:rnd()*6+2,d:rnd(),bit:(i%2)*10}
 })
 function bits(t,v,reduced,opacity){
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<dust.length;i++){
   const p=dust[i],spin=p.a+v*(.18+p.z*.55)
   let r=p.r,level=opacity*(.22+.20*cos(v*3+i)),k=p.s*.7
   if(i<dust.length*.62&&!reduced){
    const u=ease(.3,1.28,t)
    r*=u;level*=.6+.5*u
   }
   if(i%3===0){c.globalAlpha=level;c.fillStyle='#c189ff';c.fillRect(cos(spin)*r,sin(spin)*r,k*.45,k*.45)}
   else{c.globalAlpha=level*.64;c.drawImage(bit,p.bit,0,10,14,cos(spin)*r,sin(spin)*r,k,k*1.4)}
  }
  c.restore()
 }
 function cast(t,v,reduced){
   const born=ease(1.05,2.2,t),hit=ease(2.12,2.24,t)*(1-ease(2.24,2.76,t))
   const out=ease(4.5,5.32,t),y=reduced?256:-256+512*born
   const yaw=reduced?.41:1.47*(1-born)+.36*born+.32*sin((v-2.2)*2.57)+.92*out
   const tilt=reduced ? .57 : .19+born*.52+.06*sin(v*2)+.32*out
   const scale=reduced ? 1 : (.5+.5*born+.055*hit)*(1-.96*out)
   c.save();c.rotate(tilt);c.scale(scale,scale)
   c.save();c.globalAlpha*=.28+.5*hit
   c.drawImage(corona,-250,-330,500,660)
   c.restore()
   const sx=cos(yaw),dx=sin(yaw),shineY=(v-3.1)*720-253
   if(!reduced&&(born<1||shineY>-256&&shineY<328)){
    texture.clearRect(-128,-256,256,512)
    drawKey(texture,'violet',yaw)
    texture.save();texture.globalCompositeOperation='source-atop'
    const scan=born<1?y:shineY,span=born<1?22:79
    texture.fillStyle=line(texture,0,scan-span,0,scan,'#fff8ff00','#efdcff9e',born<1?'#ffffff':'#efdcff00')
    texture.fillRect(-128,scan-span,256,span)
    texture.restore()
    if(y>-256)c.drawImage(mask,0,0,mask.width,(y+256)*plateZoom,-128,-256,256,y+256)
   }else drawKey(c,'violet',yaw)
   if(!reduced&&t<2.6){
    c.save();c.globalCompositeOperation='lighter'
    for(const p of dust){
      const start=.77+(p.y+240)*.00128+p.z*.23
      const u=ease(start,start+.65,t)
      if(!u||u===1)continue
      const a=p.a+u*3.4,r=p.r*(1-u),x=cos(a)*r+u*p.x*sx,v=sin(a)*r+u*p.y
      c.globalAlpha=.92*sin(PI*u)*ease(1.05,1.34,t)
      c.drawImage(bit,p.bit,0,10,14,x,v,p.s,p.s*1.4)
    }
    c.restore()
   }
   if(!reduced&&t<2.2){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=1-born**10
    glow(c,0,y,166,'#cc66ff',.26);glow(c,0,y,233,'#fac7ff',.024)
    c.restore()
   }
   if(!reduced&&born>.76){
    c.save();c.globalCompositeOperation='lighter'
    c.globalAlpha*=ease(.76,1,born)
    c.globalAlpha*=.15+.16*hit
    glow(c,0,-135,94,'#aa4dff',.8)
    c.globalAlpha=ease(.76,1,born)
    for(const [x,y,a] of [[0,-212,2.24],[-79,-136,3.05],[75,120,3.8],[12,104,4.21]]){
      const u=1-ease(0,.27,abs(t-a))
      if(u>0)glint(c,x*sx+dx*12,.983*y+dx*.18*x-1,(14+18*hit)*u)
    }
    c.restore()
   }
   c.restore()
 }
 return (t,reduced=false)=>{
   if(!(canvas.width&&canvas.height))return
   const W=canvas.width,H=canvas.height,s=min(W/449,H/623),w=W/s,h=H/s
   const v=reduced?0:t,open=ease(1,1.78,t),end=ease(4.5,5.32,t),rise=ease(.35,1.12,t)
   c.save();c.fillStyle='#000';c.fillRect(0,0,W,H)
   c.translate(W/2,H/2);c.scale(s,s)
   if(rise>0){
    c.save();c.globalAlpha=rise*(1-end)
    c.drawImage(sky,-w/2,-h/2,w,h);reflection(c,h,v)
    c.save()
    const dialScale=reduced ? .92 : .56+.37*rise+.16*open
    c.scale(dialScale,dialScale)
    c.rotate(reduced?0:-.93*(1-rise)+open*.47+v*.056)
    c.globalAlpha*=.84-open*.59
    c.drawImage(dial,-312,-312,624,624)
    c.restore()
    if(t<1.78){
      c.save();c.globalAlpha*=ease(.49,.81,t)*(1-open)
      const k=reduced?1:.54+.46*rise
      c.scale(k,k)
      for(const d of [-1,1]){
        c.drawImage(lock,d===-1?0:218,0,218,436,(d===-1?-109:0)+(reduced?0:open*d*170),-109,109,218)
      }
      c.restore()
    }
    c.restore()
    c.save()
    if(end<.95)bits(t,v,reduced,rise*(1-end))
    c.restore()
   }
   heart(c,t,reduced)
   if(t>1.05&&t<5.4){
    c.save()
    if(!reduced&&end){
      const x=w*(.5-(W>H?150:105)/(canvas.clientWidth||W))
      const y=h*(.5-21/(canvas.clientHeight||H))
      c.translate(x*end,y*end*end)
    }
    if(!reduced)c.translate(0,(sin(v*3)*6-10)*(1-end))
    c.globalAlpha=ease(1.05,reduced?2.16:1.34,t)*(1-ease(reduced?4.6:5.25,5.4,t))
    cast(t,v,reduced);c.restore()
    if(!reduced&&t>2.12&&t<2.68){
      c.save();c.globalCompositeOperation='lighter'
      const p=ease(2.12,2.68,t)
      c.globalAlpha=.65*(1-p)*ease(2.12,2.2,t);glow(c,80,-106,520,'#d283ff',.14)
      circle(c,80,-106,48+324*p,'#ad69ff',3*(1-p));c.restore()
    }
   }
   c.restore()
 }
}
