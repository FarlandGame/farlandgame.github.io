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
function squ(x){ return x*x }
function hill(x,y){
  const z=1+(x*x+y*y)*.16, d=z*z*z
  return 1/(d*d)
}

// Sculpt a hollow casting in a relief map. The two oblique lights skim over
// the orbital rims and cheekbones. Store the lit porcelain, not one image
// per frame. Yield between strips during the first turns of the corner.
const MW=460,MH=650
function* cast(){
  const c=surface(MW,MH),img=c.createImageData(MW,MH),data=img.data
  const mesh=new Float32Array(MW*MH),r=seed(13579)
  for(let j=1;j<MH-1;j++){
    const y=j/2-164,Y=y/150
    const width=110-19*ease(20,117,y)-6*hill((y+27)/30,0)
    for(let i=1;i<MW-1;i++){
      const x0=i/2-115,x=sqrt(x0*x0+1.4),q=1-Y*Y-squ(x/width)
      if(q<=0)continue
      const u=j*MW+i,p=u*4
      const v=y+17+.048*(x-39)+(x0>0?1.2:0)
      const orbit=hill((x-42)/35,v/24)
      const inset=hill((x-42)/29,v/14)
      const bag=v-21+.011*squ(x-40)
      const nasalY=y+13
      const a=20+.038*nasalY
      const socket=hill((x-42)/40,(v+5)/30)
      const brow=hill((x-38)/36,(v+28-.006*squ(x-35))/13)
      const nostril=hill((x-13)/6,(y-34+.19*(x-14))/3.35)
      const temple=hill((x-84)/12,v/30)
      const hollow=hill((x-69)/23,(y-54+.49*(x-60))/32)
      const fold=hill((x-29-(y-40)*.67+(y-44)*(y-44)*.004)/4,(y-47)/17)
      const mouth=y-77+.002*x*x
      const cheekArc=hill((x-39)/34,bag/5)
      const nose=hill(x/(11+ease(-18,26,y)*6),nasalY/51)
      const alae=hill((x-18)/6.7,(y-27)/7.6)
      const lip=hill(x/47,(mouth+5-.07*x)/6)
      const lipShadow=hill(x/49,mouth/4)
      mesh[u]=87*sqrt(q)
          -27*socket-8*inset-11*temple
          +14*brow+7*hill(x/20,(y+39)/15)
          +12*hill((x-62)/31,(y-13+.32*(x-52))/16)
          -3.1*cheekArc-14*hollow-4*fold
          +28*nose+25*hill(x/14,(y-24)/14)+14*alae-9*nostril
          -6*hill(x/a,(y-38+.04*x)/5)
          +2.3*hill((x-6-(y-53)*.104)/4.3,(y-54)/14)
          +13*hill(x/46,(y-66)/32)+5*lip-8*lipShadow
          +5*hill(x/33,(mouth-8)/5)
          -5*hill(x/28,(y-97)/6)
          +12*hill(x/30,(y-120)/18)
          +.078*(r()-.5)
      const cavity=sat(1-orbit*.65-inset*1.52)
      const ao=cavity*(1-socket*.58)*(1-temple*.61)*(1-2*nostril)
          *(1-hollow*.63)*(1-fold*.17)*(1-cheekArc*.15)
          *(1-lip*.47)*(1-lipShadow*.97)*(1-.73*hill(x/27,(y-36)/7))
          *(1-.48*ease(84,144,y))
      data[p]=255*ao
      data[p+1]=255*sat(q*13)
      data[p+2]=255*sat(.5*orbit+.67*lip+.33*hollow+.61*temple)
    }
    if(j%19===0)yield
  }
  for(let j=1;j<MH-1;j++){
    for(let i=1;i<MW-1;i++){
      const u=j*MW+i,p=u*4
      if(!mesh[u])continue
      const x=mesh[u-1]-mesh[u+1],y=mesh[u-MW]-mesh[u+MW]
      const n=1/sqrt(x*x+y*y+1)
      const main=sat((-x*.63-y*.69+.355)*n),rim=sat((.956*x-.24*y-.165)*n)
      const spec=sat((-x*.378-y*.424+.819)*n)
      const grain=(r()-.5)*16
      const pock=(sin(i*.18+sin(j*.45))*sin(j*.086)+sin((i+j)*.58)+sin(i*1.98-j*1.7))*3
      const a=data[p]/255,f=data[p+1],b=data[p+2]/255
      const glaze=pow(spec,29)*44
      const l=(18+main*177+13*n+glaze+pock+grain)*a
      const t=rim*a*143
      data[p]=3+l*(.918+b*.13)+t
      data[p+1]=4+l*(.986-b*.24)+t*.51
      data[p+2]=6+l*(.961-b*.17)+t*.245
      data[p+3]=f
    }
    if(j%30===0)yield
  }
  c.putImageData(img,0,0)
  c.translate(230,328);c.scale(2,2)
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<1650;i++){
    const x=r()*220-110,y=r()*300-150
    oval(c,x,y,.12+r()*.9,.13+r()**3*1.1,r()<.7?'#05030a30':'#fff9e414')
  }
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    // Tarnish beneath the empty sockets.
    for(let j=0;j<39;j++){
      const x=r()*46+20,y=-5+r()*6,l=(15+71*r()**3)
      c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x-3,y+10,x+6,y+.37*l,x+8+r()*4,y+l)
      stroke(c,shade(c,x,y,x,y+l,'#0c050caf','#36251836','#1a140b00'),r()*3+.24)
    }
    c.restore()
  }
  function fracture(x,y,angle,len,width,depth){
    const points=[x,y]
    let a=angle
    for(let l=0;l<len;){
      a=mix(a,angle,.24)+(r()-.5)*1.25
      const step=1+r()*6
      x+=cos(a)*step;y+=sin(a)*step;l+=step
      points.push(x,y)
      if(depth&&r()<.112)fracture(x,y,a+(r()<.5?1:-1)*1.13,9+r()*26,width*.5,depth-1)
    }
    c.save();c.translate(.4,.6);line(c,'#f8f2cd52',width*.65,...points);c.restore()
    line(c,'#120d0ee3',width,...points)
  }
  for(const p of [[-60,-33,-2,111,1.9],[33,-26,-.97,74,1.1],
    [24,-151,1.85,87,.82],[-15,-151,1.35,76,.43],[-43,-138,1.95,62,1.1],
    [103,2,2.4,61,.64],[62,69,-.45,71,1.7],[-55,70,-2.82,71,1.34],
    [41,139,-2.1,43,.85],[-13,148,-1.27,60,.76],[-89,10,.48,33,.98],
    [-41,-14,1.98,53,.71],[19,36,-.6,22,.55],[15,-14,-2,48,.5]])fracture(...p,2)
  c.globalCompositeOperation='source-over'
  return c.canvas
}

// A mourning coat with a tall, torn collar and one dried boutonnière.
function coat(){
  const c=surface(560,714),r=seed(57)
  c.scale(.7,.7)
  c.translate(400,88)
  c.beginPath();c.moveTo(-92,85);c.lineTo(91,80);c.lineTo(127,195)
  c.bezierCurveTo(168,237,259,227,280,304)
  c.bezierCurveTo(220,511,128,686,193,940)
  c.lineTo(-203,940);c.bezierCurveTo(-146,674,-232,519,-284,289)
  c.bezierCurveTo(-268,221,-143,243,-126,197);c.closePath()
  ink(c,shade(c,-290,0,290,0,'#274455','#101923','#020409','#0c1016','#020407','#08080e','#1c1111','#733e24'))
  c.save();c.clip()
  for(let i=0;i<120;i++){
    const x=r()*580-290
    c.beginPath();c.moveTo(x,100);c.bezierCurveTo(x*1.1,690,x*.57,656,x*.63,970)
    stroke(c,'#8191a117',.35+r()*.73)
  }
  for(let i=0;i<260;i++){
    const x=r()*580-290,y=r()*622+175
    c.beginPath();c.moveTo(x,y);c.lineTo(x*.69,y+25+r()*134);c.lineTo(x+2+r()*13,y+15);c.closePath()
    ink(c,r()<.43?'#9bb2c007':'#0102094b')
  }
  c.restore()
  // Elongated neck in deep shadow.
  c.beginPath();c.moveTo(-79,13);c.quadraticCurveTo(-41,148,-91,238)
  c.lineTo(0,296);c.lineTo(91,238);c.quadraticCurveTo(48,124,80,11);c.closePath()
  ink(c,shade(c,-83,30,85,5,'#5e716b','#151d23','#110f14','#04060a','#191417','#613328'))
  for(let i=0;i<46;i++){
    const x=148*r()-74
    line(c,i%2?'#9ca69d19':'#05090e63',r()*4,x,73,x*.47,201+r()*99)
  }
  glow(c,-10,107,150,129,'#020308ff')
  c.beginPath();c.moveTo(-69,207);c.lineTo(101,193);c.lineTo(2,532);c.closePath()
  ink(c,shade(c,-53,217,60,209,'#363e3f','#84847a','#1a1e20','#464442','#16151b'))
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(98,126);c.lineTo(110,237);c.lineTo(45,358);c.lineTo(12,245);c.lineTo(64,200);c.closePath()
    ink(c,shade(c,33,236,99,215,s===1?'#795443':'#b8beb5','#444345','#131215'))
    for(let i=0;i<24;i++){
      const x=r()*50
      line(c,i%2?'#0c0a08ad':'#c6b8a32b',r()*2,14+x,242-x*.83,44+x*.6,298-x*.75)
    }
    c.beginPath();c.moveTo(91,112);c.quadraticCurveTo(145,188,171,264)
    c.lineTo(123,278);c.lineTo(170,304);c.quadraticCurveTo(113,334,2,580)
    c.quadraticCurveTo(69,362,91,112)
    ink(c,shade(c,0,395,147,385,'#030507','#121b21','#03060b',s===1?'#392426':'#202f39'))
    stroke(c,s===1?'#784a34':'#526368',1.25)
    for(let i=0;i<27;i++){
      const p=r(),y=303+274*p,x=166-188*p+24*p*p
      line(c,'#85827e45',r()*2,x,y,x-13*r(),y+10*r(),x+3*r(),y+r()*32)
    }
    c.beginPath();c.moveTo(98,157);c.lineTo(133,219);c.lineTo(249,255)
    stroke(c,s===1?'#ae745299':'#517183ac',2.24)
    c.restore()
  }
  c.beginPath();c.moveTo(-31,231);c.lineTo(20,224);c.lineTo(33,257);c.lineTo(7,279);c.lineTo(24,438);c.lineTo(-7,522);c.lineTo(-29,401);c.lineTo(-16,276);c.closePath()
  ink(c,shade(c,-30,236,24,239,'#01050b','#171c1e','#03060a','#0d0e17','#07060a'))
  for(let i=0;i<4;i++){
    const y=571+88*i
    oval(c,-13,y,8,9,shade(c,-21,y-8,-4,y+7,'#889093','#171411','#07070a','#615e54'))
    oval(c,-13,y,5,6,'#080810')
  }
  c.translate(129,339)
  line(c,'#614638',3,-21,87,-11,48,1,1)
  for(let j=17;j>=0;j--){
    c.rotate(2.4)
    const v=j*1.4+6
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-v,-v*.44,-v*.4,-v*1.2,-2,-v)
    c.quadraticCurveTo(v*.7,-v*1.2,0,0)
    ink(c,shade(c,0,-v,0,0,'#935845','#351010','#0b0709'))
    stroke(c,'#250d13',.9)
  }
  return c.canvas
}

// Back hair and airborne strands are separate from the rigid casting.
function locks(foreground){
  const c=surface(456,624),r=seed(foreground?90:21)
  c.scale(1.2,1.2);c.translate(190,193)
  if(!foreground){
    oval(c,0,-28,122,137,'#050609')
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      c.beginPath();c.moveTo(-3,-166);c.bezierCurveTo(176,-149,82,63,151,223)
      c.lineTo(63,142);c.lineTo(0,112);c.closePath()
      ink(c,'#07060a');c.restore()
    }
  }
  c.lineCap='round'
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    for(let j=0;j<(foreground?72:236);j++){
      const moss=foreground?76:104
      const x=moss+r()*33,xx=x+r()*29-13,y=r()**1.5*221+78
      const a=r()*60-25,u=foreground?84:132
      c.beginPath();c.moveTo(a,-144-r()*18);c.bezierCurveTo(u+14*r(),-130,x-16,-71,x,30)
      c.quadraticCurveTo(x-8+r()*24,y*.65,xx,y)
      const glint=r()
      stroke(c,glint<.76?'#08080bed':s<0?'#9cafaf53':'#cd8d544f',
        glint>.76?r()*.98+.13:r()*(foreground?1.61:3.71)+.21)
    }
    if(foreground){
      for(let i=0;i<12;i++){
        c.beginPath();c.moveTo(-2+r()*40,-155)
        c.bezierCurveTo(51,-146,58+r()*39,-100,72+r()*16,26+r()*142)
        stroke(c,i%5?'#070811a3':'#b2bdb845',.3+r()*1.17)
      }
    }
    c.restore()
  }
  return c.canvas
}

function teeth(bottom){
  const c=surface(338,116),r=seed(bottom?5318:621)
  c.scale(2,2);c.translate(84,26)
  // Receding molars, two worn canines, unequal enamel. The black
  // gumline stays hidden behind a cut in the mask.
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    let x=.24
    for(let i=0;i<8;i++){
      const w=[13,11.7,9.3,8.5,7.5,6,6,4][i]*(bottom?.913:1)
      const y=-squ(x)*(bottom?-.00136:.0028)
      const end=(bottom?13.5:18.8)-i*1.1+r()*3+(i===2?6:0)
      c.save();c.translate(x,y)
      c.rotate((r()-.47)*.19-.018*i)
      c.beginPath()
      c.moveTo(-.8,-6);c.quadraticCurveTo(-.3,end*.36,r()+.48,end-1.6)
      c.lineTo(w*.44,end-r());c.lineTo(w*.55,end-1)
      c.quadraticCurveTo(w*.9,end-.26,w-1,end-2.8)
      c.lineTo(w+.76,-5);c.closePath()
      ink(c,shade(c,0,0,w,0,'#251824','#8a7358','#e5d7af','#aca182','#543d33'))
      c.clip()
      box(c,shade(c,0,0,0,end,'#11080afb','#27121881','#110d150f','#331d1c79'),-1,-5,w+2,end+6)
      for(let j=0;j<7;j++){
        const X=r()*w
        line(c,'#30191060',.25+r()*.7,X,0,X-2*r(),r()*end)
      }
      oval(c,w*.48,end*.69,.69,1.56,'#fff9e584')
      box(c,'rgba(2, 4, 9,'+(.07+i*.092)+')',-1,-6,w+2,end+8)
      c.restore()
      x+=w-.17
    }
    c.restore()
  }
  return c.canvas
}

function grin(c,a,jaw,split,t){
  const dy=jaw*105, dx=split*4*sin(t*21)
  // The chin hinges away from the face. Keep the two edges of the break
  // registered with the upper and lower teeth as the throat opens.
  c.save()
  c.beginPath();c.moveTo(-83,54);c.quadraticCurveTo(0,99,83,54)
  c.bezierCurveTo(70,79,72+dx,75+dy,51+dx,94+dy)
  c.quadraticCurveTo(dx,119+dy,-51+dx,94+dy)
  c.bezierCurveTo(-72+dx,75+dy,-70,79,-83,54)
  ink(c,'#030204')
  c.clip()
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(27,65);c.bezierCurveTo(63,89,51,54+dy,37,110+dy)
    c.lineTo(98,136+dy);c.lineTo(88,56)
    ink(c,shade(c,37,72,78,100,'#080309','#231217','#541f1a','#080509'))
    c.clip()
    for(let i=0;i<13;i++){
      const tx=41+i*2.35
      c.beginPath();c.moveTo(tx,53)
      c.bezierCurveTo(tx+4,91,tx-7,37+dy,tx-5,94+dy)
      stroke(c,i%3?'#1e060f9f':'#85533c42',1+(i%3)*.65)
    }
    c.restore()
  }
  c.drawImage(a.upper,-84,49,169,58)
  c.save();c.translate(dx,79+dy);c.scale(1,-1);c.drawImage(a.lower,-84,-26,169,58);c.restore()
  if(jaw>.2){
    for(let j=0;j<7;j++){
      const x=[-59,-43,-36,-29,24,41,57][j], y=78+dy-(j%2?8:11)
      c.beginPath();c.moveTo(x,82);c.quadraticCurveTo(x+dx+4*sin(17*t+j),y-16,x+dx*.7,y)
      stroke(c,j%2?'#ddd7be65':'#c5d6e541',.39+(j%3)*.14)
      oval(c,x+dx*.7,y,.64,1.5,'#fef5cd75')
    }
  }
  c.restore()
  // Cutting the two pieces separately avoids stretching the porcelain
  // or its veins, even at the closest distance.
  for(const bottom of [true,false]){
    c.save()
    if(bottom)c.translate(dx,dy)
    c.beginPath();c.moveTo(-120,57);c.lineTo(-77,56);c.lineTo(-62,64)
    c.bezierCurveTo(-36,76,-24,74,0,76)
    c.bezierCurveTo(23,74,35,77,64,64)
    c.lineTo(78,56);c.lineTo(119,56)
    const y=bottom?164:-166
    c.lineTo(119,y);c.lineTo(-120,y);c.closePath();c.clip()
    c.drawImage(a.mask,-115,-164,230,325)
    c.restore()
  }
}
function stare(c,eyes,attack){
  if(eyes<=0)return
  for(const s of [-1,1]){
    c.save();c.translate(s*41,-17.5-s);c.scale(1,eyes)
    const scale=1+attack*.24
    c.scale(scale,scale)
    c.beginPath();c.moveTo(-25,1)
    c.bezierCurveTo(-16,-11,6,-14,22,0);c.bezierCurveTo(7,9,-14,10,-25,1)
    c.closePath()
    ink(c,shade(c,-23,-2,20,2,'#0b0709','#3a2f26','#1f1b1b','#0e1014','#070507'))
    c.clip()
    oval(c,0,-1,12,12,'#020207')
    glow(c,0,0,16,16,'#cdf3ea63')
    oval(c,0,0,6.1,6.1,shade(c,1,-6,-2,7,'#564e3e','#d1d0a6','#f3ffe6'))
    for(let i=0;i<19;i++){
      const q=PI*i*2/19,x=cos(q),y=sin(q)
      line(c,'#2c221d75',.54,x*3.1,y*3.1,x*6,y*6)
    }
    oval(c,0,0,2.1+attack*1.6,2.1+attack*1.6,'#010002')
    oval(c,-3,-2,1.88,1.41,'#ffffff')
    oval(c,-.3,-1.5,.57,.53,'#ffffff')
    c.restore()
  }
}

// A narrow hall seen in forced perspective. Two different light sources
// in the hall account for the differences between the sides of the figure.
function passage(){
  const c=surface(882,574),r=seed(148)
  c.scale(.7,.7)
  c.translate(630,0)
  box(c,shade(c,0,0,0,820,'#02060c','#202422','#0c171c','#091016'),-630,0,1260,820)
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    const light=s>0?'#f48943':'#8baebb'
    c.beginPath();c.moveTo(90,250);c.lineTo(620,-430);c.lineTo(720,981);c.lineTo(90,603)
    ink(c,shade(c,0,0,650,0,'#1f2c2d','#111a1f','#101012','#080c11'))
    c.save();c.clip()
    for(let i=0;i<850;i++){
      const x=r()*625,y=r()*802
      const k=r()<.1?light+'16':'#04050b5a'
      box(c,k,x,y,.3+r()**3*6,r()**2*238)
    }
    for(const x of [105,169,298,532]){
      const w=x*.537,y=480-1.91*x,h=x*3
      c.save();c.translate(x,y)
      c.transform(1,-1.91,0,1,0,0)
      box(c,'#06070a',-3,0,w,h*1.63)
      box(c,'#2c2823',0,0,w,x*.078)
      box(c,light+'47',0,x*.02,w,x*.014)
      c.restore()
      box(c,shade(c,x,0,x+x*.1,0,light+'86','#454036','#07070a','#262626'),x,y,x*.1,h)
      box(c,light+'55',x+x*.099,y,x*.009,h)
      box(c,light+'31',x-.03*x,y-.3*x,x*.009,h)
    }
    c.restore()
    for(let i=0;i<5;i++){
      const x=105*1.68**i
      line(c,'#06090e',.07*x,0,469-2.61*x,x,469-2.61*x,x,480+x)
      line(c,light+'50',.009*x,0,473-2.59*x,x,473-2.59*x,x,480+x)
      line(c,light+'28',1.45,x,480+x,90,600)
    }
    for(let i=0;i<8;i++){
      line(c,'#5160632d',1.4,0,482,100*i+19,869)
    }
    for(let i=0;i<6;i++){
      const x=80+r()*400
      c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-3,40,x+6,173,x+9,r()*421)
      stroke(c,'#00000acd',.96+r()*2)
    }
    for(const x of [206,416]){
      const y=463-x*.38
      glow(c,x,y,x*.7,x*.96,light+'5c')
      glow(c,x,y,x*.25,x*.4,light+'8a')
      box(c,'#0a0a11',x-x*.03,y-x*.16,x*.06,x*.32)
      box(c,light,x-x*.022,y-x*.14,x*.044,x*.28)
      box(c,'#fcf3cf',x-x*.014,y-x*.13,x*.024,x*.24)
      for(let j=-1;j<2;j++)box(c,'#050810a8',x-x*.03,y+j*x*.08,x*.06,x*.01)
      glow(c,x,y,x*.18,x*.27,light+'81')
    }
    c.restore()
  }
  for(const x of [67,135,222]){
    const y=452-2*x
    glow(c,0,y,x*1.52,x*.72,'#b9dbe140')
    box(c,'#a8c6c586',-.53*x,y,x*1.06,x*.054)
    box(c,'#fffdea',-.51*x,y,x*1.02,x*.039)
  }
  glow(c,-45,378,525,481,'#8dc6c585')
  for(let i=0;i<2500;i++)box(c,r()<.5?'#b8bfab19':'#0508112b',r()*1260-630,r()*820,.35+r()*2,r()**6*16+1)
  return c.canvas
}
function hall(c,art,w,h,t,x,y,k,travel,impact){
  const u=max(w/1257,h/815)*(1+impact*.42)
  if(travel<1)box(c,'#03060a',0,0,w,h)
  const px=mix(w-228*u,w*.5,travel),py=mix(-161*u,h*.5-410*u,travel)
  c.drawImage(art.hall,px-630*u,py,1260*u,820*u)

  const v=c.createRadialGradient(x,y,k*45,x,y,max(250*k,min(w,h)*.8))
  v.addColorStop(0,'#01030903');v.addColorStop(.52,'#0202093e');v.addColorStop(1,'#000208e2')
  box(c,v,0,0,w,h)
  const r=seed(239)
  for(let j=0;j<81;j++){
    const z=r()*.8+.28
    const xx=(w*r()+sin(j+t*z)*24*u),yy=(h*r()+t*z*13*u)%h
    box(c,j%2?'#b8c2c123':'#e6d9cd55',xx,yy,u*z*1.67,u*z*1.42)
  }
}

// Each hand is drawn palm down. In its local coordinates y=0 is the
// rolling lip of the desktop. The knuckles clear the page before it tears.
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
    ink(c,shade(c,0,-a,0,a,'#485353','#1c242c','#070812','#12161d','#06060d','#3a2a27'))
    c.clip()
    for(let j=-4;j<=4;j++)line(c,'#76878b35',1,-a,j*a/5,l*.66,j*b/4,l,j*b/5)
    for(let j=0;j<6;j++){
      const q=j*17
      line(c,'#01030a77',5,-20+q,-a,7+q,8,7+q*.5,a)
    }
    if(end){
      box(c,shade(c,0,-b,0,b,'#cdc3a6','#797363','#403837','#191820'),l-23,-b-1,24,2*b+2)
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
  const spread=mix(296,max(240,min(367,w*.452/k)),attack)
  const hx=mix(x+s*spread*k,p[0]+nx*k*8,grip),hy=mix(y+k*(818-(754+17*s)*attack),p[1]-ny*k*8,grip)
  const a=mix(s*(.055+(2.35+.15*s)*attack),angle+.019*cos(4*t+s),grip),f=k*(1+grip*.38+attack*.91)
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
  c.drawImage(art.hand,-91,-135,182,259)
  c.restore()
}

// Hold the head almost still after the release. The pull, eye contact and
// impact correspond to the three sound cues in the desktop timeline.
export function makePeel(canvas){
  const c=canvas.getContext('2d'),art={},prepare=cast()
  return (seconds,reducedMotion=false)=>{
    const w=canvas.width,h=canvas.height,d=min(w,h)
    if(!d)return
    const t=max(0,seconds),clock=reducedMotion?2.8:t
    c.clearRect(0,0,w,h)
    if(t>=(reducedMotion?9.33:8.78)){box(c,'black',0,0,w,h);return}
    const paper=fold(w,h,t,reducedMotion)
    if(!art.mask){
      // A low frame rate can leave fewer than 55 frames before the reveal.
      // Keep the bake in step by doing a second strip as needed.
      art.mask=prepare.next().value
      if(!art.mask&&t>.6)art.mask=prepare.next().value
      if(t>=2.64)while(!art.mask)art.mask=prepare.next().value
    }
    if(paper.closed)return
    if(!art.hall)art.hall=passage()
    if(t>.31&&!art.hand)art.hand=hand()
    if(t>.54&&!art.coat)art.coat=coat()
    if(t>.89&&!art.back)art.back=locks(false)
    if(t>1.3&&!art.front)art.front=locks(true)
    if(t>1.57&&!art.upper){art.upper=teeth(false);art.lower=teeth(true)}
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
    const eyes=ease(3.493,3.565,t)
    const jaw=.043+.011*cos(clock*5)+.063*ease(6.48,6.64,t)*action+.846*attack-.85*close+.92*bite
    const base=mix(d/1460,min(w/495,h/930),travel)
    const k=mix(base*(1-.21*recoil),min(w/230,h/269),peak)
    const x=mix(w-.219*d,.5*w,travel)+k*(action*4*sin(clock*2.7)+sway*(5*sin(t*106)+3*sin(t*76)))
    const y=mix(d*.207,h*.289,travel)+k*(6*sin(clock*3.1)+sway*5*cos(t*84))+attack*h*.062-.055*h*bite
    const tilt=mix(.28,-.091,travel)+action*(.045*cos(3*t)-.219*ease(6.49,6.596,t)+.328*recoil+.074*sin(t*51)*attack-.11*bite)
    c.save()
    if(!paper.off)crease(c,paper)
    hall(c,art,w,h,clock,x,y,k,travel,attack)
    if(reveal>0){
      c.save()
      c.globalAlpha=reveal
      if(y+72*k<h)c.drawImage(art.coat,x-400*k,y-88*k,800*k,1020*k)
      if(attack<.38||w>k*118){
        reach(c,art,paper,x,y,k,clock,-1,left,attack,false)
        reach(c,art,paper,x,y,k,clock,1,yank,attack,false)
      }
      c.translate(x,y);c.scale(k,k);c.rotate(tilt)
      c.drawImage(art.back,-190,-193,380,520)
      grin(c,art,jaw,attack,clock)
      stare(c,eyes,attack)
      c.rotate(.012*cos(clock*3)+attack*.033*cos(clock*23))
      c.drawImage(art.front,-190,-193,380,520)
      c.restore()
    }
    if(y+620*k<h){
      // Beyond the hem, the lower hallway disappears into complete dark.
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
