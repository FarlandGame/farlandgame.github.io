import {makeVirus} from './desktop-virus.mjs?v=20'
import {makeVisitor,warmVisitor} from './desktop-visitor.mjs?v=24'
import {makeSplinter} from './desktop-splinter.mjs?v=23'
export {warmVisitor}
// The underside of the cabin display. Everything lives on an isolated,
// transparent canvas. No screen capture or OS windows are involved.
const { sin, cos, abs, PI, floor, min, max, hypot, atan2 } = Math
const sat = x => min(1,max(0,x))
const mix = (a,b,t) => a+(b-a)*t
function ease(a,b,t) {
  const x=sat((t-a)/(b-a))
  return x*x*(3-2*x)
}
function seed(n) {
  return () => (n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296
}
function surface(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a.getContext('2d')
}
function box(c,k,x,y,w,h) {
  c.fillStyle=k;c.fillRect(x,y,w,h)
}
function shade(c,x,y,u,v,...cols) {
  const g=c.createLinearGradient(x,y,u,v)
  for(let j=0;j<cols.length;j++)g.addColorStop(j/(cols.length-1),cols[j])
  return g
}
function glow(c,x,y,w,h,color) {
  c.save(); c.translate(x,y); c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00')
  box(c,g,-1,-1,2,2); c.restore()
}
function ink(c,k){c.fillStyle=k;c.fill()}
// A plane folds about the perpendicular bisector of the mouse's displacement.
// Compute the pulled polygon by clipping the four real screen corners against
// that moving crease. After the midpoint it becomes a quadrilateral, then a
// pentagon. This also works for a long phone screen or a very wide monitor.
function fold(w,h,t,quiet){
  const d=min(w,h),grab=ease(3.9,5.17,t),snap=ease(5.34,6.31,t)
  const at=quiet?ease(.2,6.32,t):snap
  const a=mix(.79+.044*sin(t*3.2)*grab,atan2(h,w),at)
  const nx=cos(a),ny=sin(a),full=w*nx+h*ny
  const q0=d*(.052*ease(.015,.39,t)+.284*ease(.24,2.07,t)+.198*ease(1.86,3.73,t)+.093*ease(4.1,4.99,t)-.058*ease(4.98,5.36,t))
  const q=quiet?at*full:mix(q0,full*1.024,snap)
  const corners=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>({x,y,p:(w-x)*nx+y*ny,z:(x-w)*ny+y*nx}))
  const poly=[]
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4]
    if(a.p<=q)poly.push(a)
    if((a.p<=q)!==(b.p<=q)){
      const u=(q-a.p)/(b.p-a.p)
      poly.push({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),p:q,z:mix(a.z,b.z,u)})
    }
  }
  const curl=mix(.91+.026*sin(t*3),.81,snap)
  function point(z,r){
    const bulge=.086*q*sin(r*PI)*(1+.36*sin(z*.011+t*3.2))
    const u=q+curl*q*r+bulge,b=z*(1-.032*r)+q*.016*r*sin(t*4)
    return [w-u*nx+ny*b,u*ny+nx*b]
  }
  return {w,h,nx,ny,poly,q,point,off:q>=full,closed:q<.15}
}
function crease(c,fold){
  c.beginPath()
  for(const pt of fold.poly)c.lineTo(pt.x,pt.y)
  c.closePath();c.clip()
}
function sheet(c,fold,t,quiet){
  const {w,h,nx,ny,poly,q,point}=fold
  const z0=poly.reduce((a,b)=>min(a,b.z),0),z1=poly.reduce((a,b)=>max(a,b.z),0)
  c.save()
  const edge=point(0,0),corner=point(0,1)
  function path(){
    c.beginPath()
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length]
      for(let j=0;j<21;j++){
        const p=mix(a.p,b.p,j/21),z=mix(a.z,b.z,j/21)
        const [x,y]=point(z,1-p/q)
        c.lineTo(x,y)
      }
    }
    c.closePath()
  }
  for(const [distance,col] of [[.042,'#0207243e'],[.018,'#04061c52']]){
    c.save(); c.translate(-q*nx*distance,q*ny*distance)
    path(); ink(c,col);c.restore()
  }
  path()
  const g=c.createLinearGradient(...edge,...corner)
  for(const [u,k] of [[0,'#152654'],[.008,'#2c3b58'],[.042,'#838d9e'],[.087,'#e0e0e6'],[.14,'#eff4f9'],[.3,'#adbecd'],[.56,'#dedfea'],[.85,'#c0cbd6'],[1,'#ecfaff']])g.addColorStop(u,k)
  ink(c,g);stroke(c,'#d2e3ff',.72);c.clip()
  c.strokeStyle='#677a9d4f';c.lineWidth=.8
  c.beginPath()
  const step=max(12,min(w,h)*.033)
  for(let z=z0;z<z1;z+=step){
    c.moveTo(...point(z,0))
    for(let j=1;j<=9;j++)c.lineTo(...point(z,j/9))
  }
  for(let k=step;k<q;k+=step){
    c.moveTo(...point(z0,k/q))
    for(let j=1;j<=25;j++)c.lineTo(...point(mix(z0,z1,j/25),k/q))
  }
  c.stroke()
  if(q>36){
    c.save()
    c.translate(...point(0,.38));c.rotate(atan2(nx,ny))
    const unit=min(q*.0022,min(w,h)/880)
    c.scale(unit,unit)
    c.font='bold 22px monospace'; c.textAlign='center';c.fillStyle='#722940af'
    c.fillText('LAYER_0  //  DO NOT PEEL',0,6)
    c.strokeStyle='#79243d7d';c.lineWidth=2;c.strokeRect(-175,-20,350,39)
    c.font='bold 12px monospace';c.fillStyle='#142d4e8f'
    c.fillText('0x46 0x4C 0x4F 0x57 0x45 0x52',0,-35)
    c.font='bold 20px monospace';c.fillStyle='#0c274758';c.fillText('FARLAND',0,56)
    for(let x=-44;x<46;x+=3)box(c,'#15274171',x,63,x%7<3?1.2:2.4,x%13===0?29:23)
    c.restore()
  }
  c.restore()
  c.save()
  c.translate(...corner);c.scale(.73,.73)
  if(!quiet)c.rotate(.13*sin(t*16))
  c.beginPath();c.moveTo(0,0);c.lineTo(0,27);c.lineTo(7,20);c.lineTo(11,30)
  c.lineTo(16,28);c.lineTo(12,18);c.lineTo(21,18);c.closePath()
  stroke(c,'#100e20',3.4);ink(c,'white');c.restore()
}
// Small strings of adhesive stretch across the rolling edge. During the
// yank they shear off into glowing pixels and the grid peels out of view.
function fray(c,fold,t) {
  const {poly,q,point,nx,ny}=fold
  let lo=Infinity,hi=-Infinity
  for(const pt of poly)if(pt.p===q){lo=min(lo,pt.z);hi=max(hi,pt.z)}
  if(hi-lo<70)return
  const random=seed(6217)
  const pull=ease(5.29,5.64,t),length=min(q*.045,18)*(1+pull*2.2)
  c.save()
  c.lineCap='round'
  for(let i=0;i<24;i++){
    const at=mix(lo,hi,random())
    const d=length*(.2+random()),cycle=(random()+t*.3+pull*.61)%1,loose=cycle>.68
    const [x,y]=point(at,0),stretch=loose?1-(cycle-.68)/.32:cycle/.68
    const a=x+nx*d*stretch,b=y-ny*d*stretch
    c.beginPath();c.moveTo(x-nx*3,y+ny*3)
    c.quadraticCurveTo(.5*(x+a)-ny*6,.5*(y+b)+nx*3,a,b)
    stroke(c,loose?'#ff673c9b':'#eef0ff78',.42+random())
    if(loose)box(c,'#ffdaa3',a,b,1.65,1.8)
  }
  c.restore()
}

function stroke(c,k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
const incidents=[3.5,4.45,5.34,5.76,6.42,6.84,7.3,7.84]
function surge(t){
 let intensity=0
 for(const cue of incidents){
  const u=t-cue
  if(u<-.04||u>.35)continue
  const p=ease(-.04,0,u)*(1-ease(.021,.116,u))
  intensity=max(intensity,p,.54*ease(.08,.14,u)*(1-ease(.14,.26,u)))
 }
 return intensity
}
function kick(t,start,rate=18){
 const dt=t-start
 return dt>0?Math.exp(-dt*6.2)*sin(dt*rate):0
}
// The rack is still mounted behind the desktop as its adhesive releases.
// A motor stalls, the shutter hunts for focus, then the whole rack lunges.
function pose(w,h,t,low){
 const d=min(w,h),mobile=ease(.93,.52,w/h)
 const E=(a,b)=>ease(a,b,t),v=low?0:1,clock=low?0:t
 const waking=E(2.42,3.54),lock=E(3.43,3.56)-E(4.33,4.52)
 const travel=low?E(2.1,6.2):E(5.04,6.17)
 const drag=E(4.16,4.97)-E(4.99,5.41)
 const twitch=E(6.375,6.47)-E(6.81,6.95)
 const recoil=E(6.95,7.57),attack=v*E(7.717,7.972)
 const second=E(8.166,8.448),snap=E(7.979,8.142)

 const charge=low?0:surge(t)
 const shock=low?0:kick(t,7.86,62)*.044+kick(t,8.41,74)*.049
 const kickback=low?0:kick(t,5.72,14)+kick(t,6.4,22)-kick(t,6.84,27)
 const push=v*(attack-.23*snap+.51*second)
 // Pull back as the sheet leaves so the feet clear the lower edge.
 // Keep the ground fixed through the motor kick; only then rack in.
 const wide=min(w/2940,h/4540)
 const reveal=low?travel:E(5.04,5.91)
 const dolly=v*E(6.96,7.43)
 const stand=wide*(1+v*(.019*kickback+.008*sin(clock*2.7)))
 const rest=mix(d*(.000288+.000068*waking+.000028*drag),stand,reveal)
 const k=mix(mix(rest,min(w/1330,h/1680),dolly),min(w/712,h/650),push)
 const s=attack*(1-.64*snap+.31*second)
 // Balance the outstretched hand on narrow screens without sliding the
 // planted feet. Return to the centre line before the close-up.
 const centre=.5+.078*ease(.82,.635,w/h)*(1-dolly)
 const x=mix(w-d*(.185+.029*waking),centre*w,travel)
   +v*d*((1-attack)*(.012*sin(t*4.2)*(1-travel+dolly)-.009*kickback)+s*.017*sin(t*40)+.63*shock)
 const ground=h*.5+2070*wide
 const standY=ground-3725*stand
 const y=mix(mix(d*(.188+.019*drag+.006*sin(clock*3.1)),standY,reveal),
   h*(.27+.102*mobile+.014*kickback+.038*recoil),dolly)
   +v*attack*h*(-.106+.075*mobile+.068*snap-.173*second+shock)
 const roll=v*(.087*sin(2.6*t)+.171*(1-travel)-.23*lock-.083*drag-.29*twitch+.22*recoil
  +.17*kickback+attack*(-.17-.068*sin(t*24)+.136*snap-.20*second))
 const yaw=v*(.24*(1-travel)-lock*.16-.086*cos(2*t)-.19*twitch-.11*kickback+.08*sin(t*21)*s)
 const pitch=v*(.128*(1-waking)+.087*lock+.038*sin(4*t)+.062*kickback+.10*recoil-.15*attack-.065*second)
 const prepare=v*(E(6.9,7.17)-E(7.67,7.88))
 const jaw=low?.092:.28+.052*cos(t*4.9)-.116*lock-.14*drag-.13*twitch+.062*kickback
   +.057*prepare-.367*attack+.424*snap-.51*second+.033*sin(t*49)*attack+.12*kick(t,8.445,49)
 const lean=v*(.054*(1-travel)-.065*lock+.049*kickback+.032*sin(t*3.2))
 const lightLevel=low?.76: .36+.42*waking+.09*travel+.25*charge+.056*sin(clock*7.7)-.14*prepare+.11*attack
 return {x,y,k,t,roll,yaw,pitch,jaw,lean,low,travel,attack,charge,lightLevel}
}
// Short the folded sheet to the severed shoulder loom. The arc follows the
// moving crease and dies as the last contact tears away.
function tripped(c,fold,actor,t,level){
 const {w,h,q,nx,ny,point}=fold,d=min(w,h)
 const [x,y]=actor.body(928,1280)
 let a=Infinity,b=-Infinity
 for(const p of fold.poly)if(abs(p.p-q)<.001){a=min(a,p.z);b=max(b,p.z)}
 if(a>=b)return
 const at=(x-w)*ny+y*nx
 const [u,v]=point(min(b-3,max(a+3,at-d*.097)),0)
 const r=seed(301+floor(t*34))
 const len=hypot(u-x,v-y)
 if(len<5||len>.78*d)return
 c.save();c.globalAlpha=level;c.lineCap='round';c.lineJoin='round'
 c.globalCompositeOperation='lighter'
 c.beginPath();c.moveTo(x,y)
 for(let i=1;i<17;i++){
   const j=i/17,l=(.5-r())*len*.13
   c.lineTo(mix(x,u,j)+l,mix(y,v,j)+(.5-r())*.12*len)
 }
 c.lineTo(u,v)
 stroke(c,'#154bff4d',d*.011);stroke(c,'#6adaffbd',d*.004);stroke(c,'#e6faff',max(.74,d*.00156))
 glow(c,u,v,d*.092,d*.093,'#207affc8');glow(c,x,y,d*.142,d*.137,'#508fff7a')
 glow(c,u,v,d*.131,d*.004,'#90deffda')
 c.restore()
}
function stage(c,P,w,h){
 const {x,y,k,travel,attack,charge}=P
 const floorY=y+3724*k
 if(floorY>h+k*490||travel<.21||attack)return
 c.save()
 c.globalAlpha*=ease(.21,.91,travel)
 const rise=y+2040*k
 // Light reflected from the monitor, fading down into the contact plane.
 box(c,shade(c,0,rise,0,floorY,'#05020900','#0a010735','#090207bf'),0,rise,w,h)
 glow(c,x,floorY-530*k,1890*k,1810*k,'#9b12185b')
 glow(c,x,floorY-128*k,2405*k,495*k,'#ba233045')
 glow(c,x-695*k,floorY-96*k,1090*k,288*k,'#6483bd66')
 if(charge){
  c.save();c.globalAlpha*=charge
  glow(c,x+604*k,floorY-132*k,928*k,319*k,'#4164b955');c.restore()
 }
 for(const side of [-1,1]){
  const cx=x+(side<0?-690:632)*k,gy=floorY-(side<0?0:64)*k
  glow(c,cx,gy-28*k,643*k,102*k,'#030006fc')
  glow(c,cx,gy-8*k,421*k,30*k,'#010004f5')
 }
 c.restore()
}
// Floats and sparks are deterministic on the soundtrack clock.
function chamber(c,P,w,h){
 const {x,y,k,t,attack,travel,low,charge}=P,d=min(w,h)
 const random=seed(9891),clock=low?0:t
 c.save()
 const depth=1+1.9*attack
 c.globalCompositeOperation='lighter'
 for(let i=0;i<43;i++){
  const z=random(),v=(random()+clock*(.023+.063*z))%1
  const px=x+(w*(random()-.5)+sin(i+clock)*d*.041)*depth
  const py=y+(h*(.6-v)+cos(2*i+clock)*d*.024)*depth
  const sz=(.4+1.5*z*z)*d/640
  const bright=.24+.39*z+.16*cos(clock*7+i)
  c.globalAlpha=bright
  if(i%5===0)glow(c,px,py,sz*5,sz*5,'#ff390a63')
  box(c,i%3?'#ac170a':'#ffa467',px,py,sz,sz*(1+attack*11))
 }
 const cx=x+.19*d,cy=y+.68*d
 c.globalAlpha=(1-attack)*(.48+.19*charge)
 glow(c,cx,cy,k*875,k*640,'#78070758')
 c.restore()
}
function badSignal(c,w,h,t,intensity){
 if(intensity<=.02)return
 const rand=seed(floor(t*30)*33)
 c.save();c.globalAlpha=intensity
 for(let i=0;i<9;i++){
   const x=rand()*w,y=rand()*h
   box(c,i%3?'#a1ceff59':'#fe253565',x,y,w*(.04+rand()*.21),1+rand()*1.7)
   if(i%3===0)box(c,'#03111b97',0,y,w,rand()**3*.035*h+.9)
 }
 c.restore()
}
function blackout(c,w,h,t,low){
 const a=low?ease(8.38,9.37,t):ease(8.79,9.21,t)
 if(!a)return
 c.save()
 if(low){
  c.globalAlpha=a;box(c,'#020206',0,0,w,h)
 }else{
  const k=1-a,ry=h*.5*k*k
  box(c,'#010103',0,0,w,h*.5-ry)
  box(c,'#010103',0,h*.5+ry,w,h)
  const length=(1-ease(9.15,9.36,t))*w*.5
  c.globalAlpha=ease(8.98,9.17,t)*(1-ease(9.31,9.42,t))
  glow(c,w*.5,h*.5,length*1.14+1,h*.042,'#4063ffbb')
  box(c,'#bdeeff',w*.5-length,h*.5-1,length*2,2)
  glow(c,w*.5,h*.5,12,7,'#ebffff')
 }
 c.restore()
}
export function makePeel(canvas,files=warmVisitor()){
 const c=canvas.getContext('2d'),backdrop=makeVirus(canvas),fracture=makeSplinter(canvas)
 let actor,glass
 return (seconds,low=false)=>{
  const w=canvas.width,h=canvas.height,d=min(w,h)
  if(!d)return
  const t=max(0,seconds)
  c.clearRect(0,0,w,h)
  if(t>9.46){box(c,'black',0,0,w,h);return}
  if(!actor&&files.visitor&&t>.08)actor=makeVisitor(files.visitor)
  if(actor&&t<2.32)actor.prepare()
  const paper=fold(w,h,t,low)
  if(paper.closed)return
  if(!glass){
   const f=surface(256,256),g=f.createRadialGradient(128,115,53,128,124,182)
   g.addColorStop(0,'#00000700');g.addColorStop(.59,'#0102094b');g.addColorStop(1,'#000006e8')
   box(f,g,0,0,256,256);glass=f.canvas
  }
  const P=pose(w,h,t,low),{x,y,k,attack,charge,travel}=P
  const reveal=ease(2.27,3.25,t)
  const dark=low?0:ease(7.03,7.41,t)*(1-ease(7.704,7.81,t))
  c.save()
  if(!paper.off)crease(c,paper)
  backdrop(t,low,x,y,k*2.35,travel,attack)
  box(c,'rgba(3,1,7,'+(.085+.21*travel+.29*attack)+')',0,0,w,h)
  if(reveal>0&&t<9.21){
    c.save();c.globalAlpha=reveal
    glow(c,x,y+463*k,943*k,1202*k,'#080207ed')
    if(!low&&charge)glow(c,x-110*k,y+907*k,k*1062,k*610,'#3477bc68')
    stage(c,P,w,h)
    let coordinates
    if(actor)coordinates=actor(c,P)
    // Keep the eye visible if the network is still decoding the full plate.
    if(!actor)glow(c,x-184*k,y,k*30,k*21,'#ff0c0cfa')
    if(coordinates&&!low&&t>3.37&&t<5.96&&charge>.081)tripped(c,paper,coordinates,t,charge)
    c.restore()
    chamber(c,P,w,h)
  }
  c.drawImage(glass,0,0,w,h)
  if(!low)badSignal(c,w,h,t,.4*charge+.36*attack)
  if(dark>0){
    c.save();c.globalAlpha=.989*dark;box(c,'#010105',0,0,w,h)
    const pinpoint=1-ease(7.41,7.56,t)+ease(7.61,7.74,t)
    c.globalAlpha=dark*pinpoint
    glow(c,x-170*k,y,28*k,24*k,'#ff0303ef')
    glow(c,x-170*k,y,4.6*k,4*k,'#fff1c8')
    c.restore()
  }
  c.restore()
  if(!paper.off){
    sheet(c,paper,t,low)
    if(!low)fray(c,paper,t)
  }
  if(t>.8)fracture(t-8.44,low,w*.5,h*.5)
  blackout(c,w,h,t,low)
 }
}
