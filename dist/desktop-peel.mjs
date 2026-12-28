import {makeVirus} from './desktop-virus.mjs?v=20'
import {makeCharge} from './desktop-charge.mjs'
import {makeSplinter} from './desktop-splinter.mjs?v=23'
// The underside of the cabin display. Everything lives on an isolated,
// transparent canvas. No screen capture or OS windows are involved.
const { sin, cos, PI, floor, min, max, atan2 } = Math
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
 const a=low?ease(8.68,9.37,t):ease(8.88,9.21,t)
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
// The wall of alert windows grows out of the exposed corner. The lights
// inside the cabinet go out in sequence before the charge breaks through.
export function makePeel(canvas,reduced=false){
 const c=canvas.getContext('2d'),backdrop=makeVirus(canvas),fracture=makeSplinter(canvas)
 const charge=makeCharge()
 let glass
 return (seconds,low=reduced)=>{
  const w=canvas.width,h=canvas.height,d=min(w,h)
  if(!d)return
  const t=max(0,seconds)
  c.clearRect(0,0,w,h)
  if(t>9.46){box(c,'black',0,0,w,h);return}
  const paper=fold(w,h,t,low)
  if(paper.closed)return
  charge.prepare(t)
  if(!glass){
   const f=surface(256,256),g=f.createRadialGradient(128,115,53,128,124,182)
   g.addColorStop(0,'#00000700');g.addColorStop(.59,'#0102094b');g.addColorStop(1,'#000006e8')
   box(f,g,0,0,256,256);glass=f.canvas
  }
  const travel=ease(5.12,6.25,t),surgeLevel=low?0:surge(t)
  const x=mix(w-.22*d,w*.5,travel),y=mix(.19*d,h*.45,travel)
  const impact=t-8.44,shock=low?0:ease(0,.13,impact)
  const dark=ease(6.62,7.18,t)*(1-ease(7.29,8.47,t))
  c.save()
  if(!paper.off)crease(c,paper)
  // Pull the wall away from the viewer while the glass stays at its true
  // panel coordinates. Avoid rerendering an occluded rack after detonation.
  if(impact<.27){
   backdrop(t,low,x,y,d/1100,travel,shock)
   box(c,'rgba(3,1,7,'+(.05+.81*dark+.11*travel)+')',0,0,w,h)
   c.drawImage(glass,0,0,w,h)
   if(!low)badSignal(c,w,h,t,.52*surgeLevel+.53*shock)
   if(impact>.12)box(c,'rgba(3,1,7,'+ease(.12,.27,impact)+')',0,0,w,h)
  }else box(c,'#030107',0,0,w,h)
  charge.draw(c,w,h,t,low)
  c.restore()
  if(!paper.off){
    sheet(c,paper,t,low)
    if(!low)fray(c,paper,t)
  }
  if(t>.8)fracture(impact,low,w*.5,h*.5)
  blackout(c,w,h,t,low)
 }
}
