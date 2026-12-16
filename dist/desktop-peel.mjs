import {makeVirus} from './desktop-virus.mjs?v=20'
import {makeVisitor,warmVisitor} from './desktop-visitor.mjs?v=20'
export {warmVisitor}
// The underside of the cabin display. Everything lives on an isolated,
// transparent canvas. No screen capture or OS windows are involved.
const { sin, cos, abs, PI, floor, min, max, hypot, atan2, sqrt, pow } = Math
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
function oval(c,x,y,u,v,col){
  c.beginPath();c.ellipse(x,y,u,v,0,0,PI*2);ink(c,col)
}
function line(c,k,w,x,y,...p){
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  stroke(c,k,w)
}

function mourningCoat(){
 const c=surface(800,1020),r=seed(912)
 c.translate(400,88)
 c.beginPath();c.moveTo(-92,85);c.lineTo(91,80);c.lineTo(127,195)
 c.bezierCurveTo(168,237,259,227,280,304)
 c.bezierCurveTo(220,511,128,686,193,940)
 c.lineTo(-203,940);c.bezierCurveTo(-146,674,-232,519,-284,289)
 c.bezierCurveTo(-268,221,-143,243,-126,197);c.closePath()
 ink(c,shade(c,-290,0,290,0,'#954142','#200f12','#08090b','#141113','#070609','#0d0a0c','#180d10','#d22821'))
 c.clip()
 for(let n=0;n<100;n++){
   const x=r()*590-295
   c.beginPath();c.moveTo(x,124);c.bezierCurveTo(x*1.37,490,x*.58,615,x*.58,950)
   stroke(c,r()>.52?'#87838a0c':'#02020834',1+r()*4)
 }
 for(let n=0;n<22000;n++)box(c,r()>.5?'#bdb4c111':'#0000002a',r()*570-285,148+r()*730,r()*2+.4,r()*2)
 line(c,'#060308',7,-4,202,5,940);line(c,'#7c777033',1,1,206,8,940)
 for(let j=0;j<5;j++){
   const y=275+j*104
   oval(c,0,y,14,13,'#040306');oval(c,0,y-1,12,11,shade(c,0,y-13,0,y+11,'#484042','#0a0808','#160e0e'))
   oval(c,0,y-2,9,8,'#080607')
 }
 glow(c,0,160,169,100,'#000000e0')
 box(c,shade(c,0,294,0,887,'#03010800','#050001ff'),-411,285,822,700)
 return c.canvas
}
function blind(c,t,attack){
 // If a portrait texture cannot load, keep the apparition in silhouette.
 c.save();c.fillStyle='#060407';c.beginPath();c.ellipse(0,-8,112,164,0,0,2*PI);c.fill()
 for(let dir of [-1,1]){
  const x=dir*41;glow(c,x,-4,29,17,'#e5442c7a');oval(c,x,-3,3,3.8,'#ffc794')
 }
 c.restore()
}
function hand(){
  const c=surface(364,518)
  c.scale(2,2);c.translate(91,135)
  function digit(x,y,a,l,w){
    c.save();c.translate(x,y);c.rotate(a)
    c.beginPath();c.moveTo(-w,-20)
    c.bezierCurveTo(-w,-7,-w*1.28,5,-w*.94,15)
    c.lineTo(-.72*w,l*.61);c.lineTo(-.83*w,l*.67)
    c.lineTo(-.62*w,l-2);c.quadraticCurveTo(-1,l+7,w*.6,l)
    c.lineTo(.79*w,l*.63);c.lineTo(.93*w,19);c.quadraticCurveTo(1.31*w,9,w*.97,-22);c.quadraticCurveTo(0,-29,-w,-20)
    ink(c,shade(c,-w,0,w,0,'#1a161e','#826653','#c9baa1','#635449','#24191c'))
    stroke(c,'#130d13a1',.84)
    c.clip()
    box(c,shade(c,0,-12,0,l,'#1b0e1676','#1c111800','#1a07134f','#27131a7a'),-w*1.5,-21,w*3,l+24)
    for(const [j,z] of [[11,w*.88],[l*.62,w*.76]]){
      for(let i=0;i<4;i++){
        c.beginPath();c.moveTo(-z,j-4+i*2);c.quadraticCurveTo(1,j+i*1.9,z*.71,j-3+i*1.66)
        stroke(c,i===2?'#f4e9cd75':'#1c1119a3',.73)
      }
    }
    c.beginPath();c.moveTo(-w*.54,l-3);c.lineTo(-w*.52,l-16)
    c.quadraticCurveTo(0,l-21,w*.48,l-15);c.lineTo(w*.44,l-7);c.lineTo(1,l+5);c.closePath()
    ink(c,shade(c,-w*.54,l-9,w*.52,l-12,'#665345','#e2c197','#77634f','#261c1d'))
    stroke(c,'#19151c',1)
    c.restore()
  }
  digit(-35,-43,.45,72,12)
  c.beginPath();c.moveTo(-23,-78);c.quadraticCurveTo(0,-98,25,-78)
  c.bezierCurveTo(27,-60,48,-38,39,-4);c.lineTo(-39,-4)
  c.bezierCurveTo(-55,-26,-19,-74,-23,-78)
  ink(c,shade(c,-45,-27,44,-34,'#362931','#a69b84','#5b524f','#ae987c','#281a20'))
  for(let i=0;i<4;i++){
    const x=-29+20.4*i,y=-3-abs(i-1)*1.6
    line(c,'#15141c81',4,x*.42,-85,x,-13)
    line(c,'#dcd5be91',2,x*.42-3,-85,x-2,-13)
    digit(x,y,.23-.146*i,[68,88,81,59][i],10.6-i*.46)
    glow(c,x,-18,14,26,'#d1c5ae93')
  }
  c.globalCompositeOperation='source-atop'
  box(c,shade(c,0,-88,0,9,'#0c0d13f4','#51382d11','#191c242b','#1820261f'),-90,-94,185,175)
  const r=seed(715)
  for(let i=0;i<685;i++)box(c,r()<.5?'#1b080e71':'#dedaca5d',r()*104-56,r()*145-78,r()+.24,r()*1.4)
  // Threadbare cuff curving over the back of the hand.
  c.globalCompositeOperation='source-over'
  c.beginPath();c.moveTo(-29,-104);c.lineTo(28,-104);c.lineTo(31,-75);c.quadraticCurveTo(0,-63,-29,-77);c.closePath()
  ink(c,shade(c,-25,-97,28,-85,'#2b1d1d','#a49579','#867462','#23171b'))
  stroke(c,'#1c1114',1.7)
  c.beginPath();c.moveTo(-32,-115);c.quadraticCurveTo(0,-129,31,-115);c.lineTo(32,-86);c.quadraticCurveTo(0,-72,-33,-87);c.closePath()
  ink(c,shade(c,-32,-107,31,-107,'#070813','#26303b','#10131e','#0b0913'))
  stroke(c,'#080810',1.46)
  return c.canvas
}

function arm(c,k,x0,y0,xe,ye,x1,y1){
  function sleeve(x,y,u,v,a,b,end){
    c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x));c.scale(k,k)
    const l=hypot(u-x,v-y)/k
    c.beginPath();c.moveTo(0,-a)
    c.quadraticCurveTo(.36*l,-a-3,l,-b)
    c.lineTo(l,b)
    c.quadraticCurveTo(.6*l,b+29,0,a)
    c.bezierCurveTo(-a*1.4,a,-a*1.3,-a,0,-a)
    ink(c,shade(c,0,-a,0,a,'#642626','#160e10','#050406','#181417','#070506','#5b150e'))
    c.clip()
    for(let j=-4;j<=4;j++)line(c,'#76878b35',1,-a,j*a/5,l*.66,j*b/4,l,j*b/5)
    for(let j=0;j<6;j++){
      const q=j*17
      line(c,'#01030a77',5,-20+q,-a,7+q,8,7+q*.5,a)
    }
    if(end){
      box(c,shade(c,0,-b,0,b,'#4a181b','#110b0b','#120908','#190508'),l-23,-b-1,24,2*b+2)
      line(c,'#0a0910',3,l-24,-b,l-24,b)
      oval(c,l-16,-b*.49,4,5,'#433c35')
      oval(c,l-17,-b*.55,2,2,'#d1b483')
    }
    c.restore()
  }
  sleeve(x0,y0,xe,ye,64,50,false)
  sleeve(xe,ye,x1,y1,54,39,true)
}

function reach(c,art,fold,x,y,k,t,s,grip,attack,over){
  const {q,point,nx,ny,w,h}=fold
  const side=s<0?-.59:.64
  const z=side*min(q*.92,.29*min(w,h))
  const p=point(z,0),angle=atan2(nx,ny)
  const spread=mix(287,min(247,w*.469/k),attack)
  const hx=mix(x+s*spread*k,p[0]+nx*k*8,grip),hy=mix(y+k*(788-(690+19*s)*attack),p[1]-ny*k*8,grip)
  const a=mix(s*(.055+(2.35+.15*s)*attack),angle+.019*cos(4*t+s),grip),f=k*(1+grip*.38+attack*.18)
  const wx=hx+sin(a)*f*92,wy=hy-cos(a)*f*92
  const ex=mix(x+s*(282+94*attack)*k,x+s*278*k,grip)
  const ey=mix(y+(525-196*attack)*k,y+(s===1?371:431)*k,grip)
  if(!over){
    arm(c,k,x+s*210*k,y+k*302,ex,ey,wx,wy)
  }
  if(over&&grip<.68)return
  c.save();c.translate(hx,hy);c.rotate(a);c.scale(f*s,f)
  if(over){
    c.globalAlpha=ease(.68,.92,grip)
    glow(c,2,28,69,101,'#08132fa5')
    c.beginPath();c.rect(-100,-17,200,160);c.clip()
  }
  c.drawImage(art.glove||art.hand,-91,-135,182,259)
  c.restore()
}

// Hold the head almost still after the release. The pull, eye contact and
// impact correspond to the three sound cues in the desktop timeline.
export function makePeel(canvas,files=warmVisitor()){
  const c=canvas.getContext('2d'),art={},backdrop=makeVirus(canvas)
  return (seconds,reducedMotion=false)=>{
    const w=canvas.width,h=canvas.height,d=min(w,h)
    if(!d)return
    const t=max(0,seconds),clock=reducedMotion?2.8:t
    c.clearRect(0,0,w,h)
    if(t>=(reducedMotion?9.33:8.78)){box(c,'black',0,0,w,h);return}
    const paper=fold(w,h,t,reducedMotion)
    if(files.visitor&&!art.face)art.face=makeVisitor(files.visitor)
    if(files.grip)art.glove=files.grip
    if(paper.closed)return
    if(t>.31&&!art.hand&&!art.glove)art.hand=hand()
    if(t>.54&&!art.coat)art.coat=mourningCoat()
    const action=reducedMotion?0:1
    const reveal=ease(2.64,3.43,t)
    const travel=reducedMotion?ease(1.48,6.21,t):ease(5.03,6.39,t)
    const yank=action*ease(3.75,4.32,t)*(1-ease(5.64,6.04,t))
    const left=action*ease(3.26,3.76,t)*(1-ease(5.53,5.91,t))
    const recoil=action*ease(6.96,7.36,t)
    const attack=action*ease(7.72,7.97,t)
    const sway=attack*(1-.64*ease(7.97,8.29,t))
    const close=ease(8.055,8.193,t)*action
    const bite=ease(8.204,8.58,t)*action
    const peak=attack-.17*close+.39*bite
    const base=mix(d/1420,min(w/508,h/766),travel)
    const k=mix(base*(1-.18*recoil),min(w/233,h/302),peak)
    const x=mix(w-.219*d,.5*w,travel)+k*(action*4*sin(clock*2.7)+sway*(4*sin(t*106)+3*sin(t*76)))
    const y=mix(d*.207,h*.337,travel)+k*(5*sin(clock*3.1)+sway*4*cos(t*84))-attack*h*.127-.018*h*bite
    const tilt=mix(.205,-.085,travel)+action*(.024*cos(3*t)-.19*ease(6.41,6.53,t)+.328*recoil+.06*sin(t*51)*attack-.11*bite)
    c.save()
    if(!paper.off)crease(c,paper)
    backdrop(t,reducedMotion,x,y,k,travel,attack)
    if(reveal>0){
      c.save()
      c.globalAlpha=reveal
      if(y+72*k<h)c.drawImage(art.coat,x-400*k,y-88*k,800*k,1020*k)
      if(attack<.38||w>k*118){
        reach(c,art,paper,x,y,k,clock,-1,left,attack,false)
        reach(c,art,paper,x,y,k,clock,1,yank,attack,false)
      }
      if(art.face)art.face(c,t,reducedMotion,x,y,k,travel,attack,tilt)
      else{c.translate(x,y);c.scale(k,k);c.rotate(tilt);blind(c,t,attack)}
      c.restore()
    }
    if(y+620*k<h){
      // Fade the hem into the bottom of the chamber.
      box(c,shade(c,0,y+540*k,0,y+919*k,'#02030800','#020308bc','#020308'),0,y+540*k,w,h)
    }
    c.restore()
    if(!paper.off){
      sheet(c,paper,t,reducedMotion)
      if(!reducedMotion)fray(c,paper,t)
      if(left>.68)reach(c,art,paper,x,y,k,t,-1,left,0,true)
      if(yank>.68)reach(c,art,paper,x,y,k,t,1,yank,0,true)
    }
    const dark=recoil*(1-attack)
    if(dark>0){
      c.save();c.globalAlpha=.941*dark
      box(c,'#000105',0,0,w,h)
      c.restore()
    }
    if(sway>.62){
      const smear=seed(floor(t*30))
      c.save()
      c.globalAlpha=.13*sway
      for(let j=0;j<2;j++){
        const py=smear()*h,height=1+smear()**3*.047*h
        box(c,j?'#04070a':'#928076',0,py,w,height)
      }
      c.restore()
    }
    if(reducedMotion&&t>7.69){
      c.save();c.globalAlpha=ease(7.69,9.33,t);box(c,'black',0,0,w,h);c.restore()
    }
  }
}
