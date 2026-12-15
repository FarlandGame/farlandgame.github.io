// The underside of the cabin display. Everything lives on an isolated,
// transparent canvas. No screen capture or OS windows are involved.
const { sin, cos, exp, abs, PI, floor, min, max, hypot, atan2, round, sqrt, pow } = Math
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

function field() {
  const c=surface(1180,1140), r=seed(731)
  const rows=['LAYER_0  ::  SURFACE DETACHED', '0x0000DEAD', 'YOU LEFT IT OPEN', 'VOID_ENTITY_FAILURE', 'ROOT / R', 'DO_NOT_LOOK_BEHIND', 'SYS_LAYER_1', 'F L O W E R', 'ERROR  //  UNKNOWN DEVICE', 'EYES=OPEN', 'FARLAND.EXE', 'WATCHING_YOU', '01000001 01010111 01000001 01001011 01000101', 'WALLPAPER_SEAL', 'PATH NOT FOUND', 'CLOSE_IT_NOW']
  box(c,'#0b0007',0,0,1180,1140)
  glow(c,764,194,586,525,'#510407a0')
  for(const f of [15,20,24]){
    c.font='bold '+f+'px monospace'
    for(let x=-132;x<1180;x+=f*15){
      for(let y=0;y<1150;y+=f*1.27){
        if(r()<.17)continue
        c.globalAlpha=r()**2*f*.021+.075
        c.fillStyle=r()<.15?'#ff8b70':'#ff3639'
        const str=r()<.6?rows[floor(r()*rows.length)]:'0x'+floor(r()*4294967296).toString(16).toUpperCase()
        c.fillText(str,x,y,15*f-7)
      }
    }
  }
  c.globalAlpha=1
  for(let j=0;j<450;j++)box(c,r()<.5?'#0000008c':'#c4000a29',r()*1180,r()*1140,r()*380,1+3*r())
  for(let j=0;j<1140;j+=4)box(c,'#0000006b',0,j,1180,1)
  return c.canvas
}
const tau=2*PI
function oval(c,x,y,w,h,k,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);ink(c,k)
}
function stroke(c,k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function spot(x,y,w,h){return exp(-(x*x/(w*w)+y*y/(h*h)))}
function radius(v){
  return sqrt(max(0,4*v*(1-v)))*(169-48*spot(v-.455,0,.135,1)+20*spot(v-.735,0,.088,1))
}
// Bake a striated mantle, recessed sockets, lateral photophores and scarred
// calligraphy into its skin. Generate rows during the first lift of the paper.
function* mantle(){
  const r=seed(3589),c=surface(640,800),p=c.createImageData(640,800)
  for(let j=0;j<733;j++){
    if(j%24===0)yield
    const y=(j-552)*.625,v=(y+333)/441
    if(v<=0||v>=1)continue
    const span=radius(v),flute=6*sin(v*9)+9*sin(v*2),k0=cos(y*.063),k1=.34*sin(y*.14)
    for(let i=round(320-1.6*span);i<=320+1.6*span;i++){
      const x=(i-320)*.625,u=x/span,a=abs(u)
      if(a>=1)continue
      const z=sqrt(1-u*u)
      const theta=atan2(u,z)
      const l=theta*18+flute*u+k1
      const crest=sin(l)+.53*cos(l*2.1)+.21*sin(l*3.2)+.43*sin(.51*l+y*.048)
      const fiber=sin(theta*114+flute*u*6+.007*y+.2*crest+k0)
      const ax=abs(x)
      const orbit=spot(ax-88,y+54+.26*(ax-88),53,37)
      const rill=spot(ax-82,y+100+.32*(ax-82),55,9)
      const fold=spot(ax-124,y+13+.39*(ax-124),40,27)
      const flank=spot(ax-151,y+32,14,49)
      const cheeks=spot(ax-56,y-2+.5*(ax-56),62,17)
      const grain=.4+r()*.95+.07*crest+.04*fiber
      const fore=spot(x+51,y+279,63,37)+.65*spot(x-47,y+254,44,74)
      const spec=(1+.5*crest+.12*fiber)*(.39*fore+.35*rill+.37*fold+.26*flank+.35*cheeks)
      const lit=sat(.91-orbit*1.38-spot(x,y-60,70,69))*(.16+.044*crest+.024*fiber+.61*spec)
      const edge=pow(a,9)*(.66+.15*crest+.08*fiber)
      const red=lit*grain+edge*(u<0?.36:1.04)
      const ice=edge*(u<0?1:.08)+sat(.21*spot(u+.75,v-.3,.3,.27)*(1+crest*.63))
      const shine=sat((spec*grain-.395)*1.7)
      const k=(j*640+i)*4
      p.data[k]=red*224+47*ice+165*shine+5
      p.data[k+1]=red*31+98*ice+88*shine+1
      p.data[k+2]=red*58+163*ice+65*shine+8
      p.data[k+3]=255
    }
  }
  c.putImageData(p,0,0)
  c.translate(320,552);c.scale(1.6,1.6)
  yield
  c.save();c.globalCompositeOperation='source-atop'
  c.textAlign='center';c.font='bold 7.2px monospace'
  for(let j=0;j<52;j++){
    const v=(j+.5)/52,y=441*v-333,span=radius(v)
    for(let x=-span;x<span;x+=6){
      if(r()<.36)continue
      const u=x/span
      c.fillStyle=r()<.43?'#020003a8':'#ff929747'
      c.fillText(r()<.48?'1':'0',x,y+18*u*u+3*sin(v*28+u*3))
    }
    if(!(j%13))yield
  }
  for(let j=0;j<1300;j++){
    const x=r()*340-170,y=r()*410-329,b=r()**4*2.4+.21
    oval(c,x,y,b,b*1.35,r()<.5?'#04000994':'#ffbca54a')
  }
  c.restore()
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    c.beginPath();c.moveTo(25,-49)
    c.bezierCurveTo(36,-121,122,-77,157,-124)
    c.quadraticCurveTo(136,-66,83,-79);c.lineTo(34,-48)
    ink(c,shade(c,113,-105,94,-67,'#0e0110','#a53449','#34091c','#0f0612'))
    c.beginPath();c.moveTo(31,-60);c.quadraticCurveTo(53,-93,100,-89);c.quadraticCurveTo(125,-86,151,-112)
    stroke(c,'#ff928f8a',1.5)
    for(let j=0;j<8;j++){
      const x=34+j*9.7,y=-258+19*j+(x-72)*.22,b=2+3*sin(j*.41)
      oval(c,x,y,b*1.7,b*2.2,'#280718',-.32)
      oval(c,x+1,y-2,b,b*1.35,'#bf334d',-.32)
      oval(c,x+2,y-3,b*.5,b*.57,'#ffd4ac',-.32)
    }
    for(let j=0;j<4;j++){
      const x=96+j*12.7, y=-8+(j%2?0:22)-j*5
      oval(c,x,y,11-j*1.5,15-j*1.4,'#ff9c8959',-.38)
      oval(c,x,y,10-j*1.5,13-j*1.4,'#0c0109',-.38)
      glow(c,x,y-2,8,7,'#fd061a')
      oval(c,x,y-2,2.7,1.8,'#ffc476',-.32)
    }
    c.restore()
  }
  for(let y=-332;y<107;y+=3.2)box(c,'#0d061d2a',-178,y,356,.7)
  return c.canvas
}
function iris(){
  const c=surface(300,300),r=seed(30)
  c.translate(150,150)
  oval(c,0,0,148,148,'#2d0307')
  glow(c,0,0,147,142,'#ff1700')
  for(let i=0;i<180;i++){
    c.rotate(tau/180)
    c.beginPath();c.moveTo(124*r(),1);c.lineTo(98+r()*47,0)
    stroke(c,i%6?'#ac060869':'#ffe3ac80',1.1+3*r())
  }
  c.beginPath();c.arc(0,0,97,0,tau);stroke(c,'#ff6503',5)
  oval(c,0,0,72,72,'#ffc251')
  oval(c,0,0,63,63,'#fff1cd')
  oval(c,0,0,51,76,'#0b0001')
  oval(c,19,-26,22,16,'#fff',.3)
  oval(c,-28,12,6,8,'#ff4600')
  return c.canvas
}
function maw(){
  const c=surface(630,630),r=seed(932)
  c.translate(315,315);c.scale(3,3)
  oval(c,0,0,104,104,'#100008')
  for(let i=0;i<5;i++){
    c.beginPath();c.arc(0,0,98-i*3,0,tau);stroke(c,i%2?'#64122d':'#320113',3.2)
  }
  oval(c,0,0,86,85,'#040006')
  for(let j=2;j>=0;j--){
    const n=[53,42,32][j],base=90-j*17
    c.globalAlpha=[1,.63,.35][j]
    for(let i=0;i<n;i++){
      c.rotate(tau/n)
      const width=base*PI/n*(.74+.23*r())
      const root=base+4*r(),tip=base*(.87-.32*r()-(i%8===0?.16:0)),dx=(r()-.58)*12
      c.beginPath();c.moveTo(root,-width)
      c.quadraticCurveTo(root-8,-.9*width,tip,dx)
      c.quadraticCurveTo(root-18,width*.7,root,width)
      c.quadraticCurveTo(root+5,0,root,-width)
      ink(c,shade(c,root,-4,tip,2,'#510616','#e88863','#ffefb5'))
      c.beginPath();c.moveTo(root,-width*.42);c.quadraticCurveTo(root-8,-width*.59,tip,dx)
      stroke(c,'#fffacf8c',.9)
      if(!j)oval(c,root+4,0,.6+r()*.92,.92+r()*1.6,'#f99397bf')
    }
  }
  return c.canvas
}
function sucker(){
  const c=surface(48,48)
  oval(c,24,24,23,23,'#160616')
  oval(c,24,22,20,20,shade(c,26,0,21,44,'#f69786','#9a233f','#340417','#ff8c7b'))
  oval(c,24,22,15,14,'#200417')
  oval(c,24,25,11,10,'#ac334c')
  oval(c,24,25,8,7,'#100214')
  oval(c,16,8,6,2,'#ffe9cb',-.54)
  return c.canvas
}
// Eight independent chains. Keep the outer loops open as the wrists roll,
// so the viewer can trace each tentacle back through the folds of the mantle.
const limbs=[
 [[95,-20],[199,-63],[264,-174],[233,-265],[257,-336],[344,-363],[408,-318],[398,-232],[332,-214],[321,-261],[351,-277]],
 [[103,8],[232,33],[329,-66],[425,-117],[528,-95],[601,-134],[589,-218],[533,-235],[507,-197],[540,-177]],
 [[83,61],[161,153],[264,217],[396,193],[486,119],[497,25],[430,-3],[362,53],[393,110],[437,88],[419,56]],
 [[39,57],[71,145],[142,242],[227,317],[338,332],[432,291],[481,338],[466,394],[421,402],[403,374],[420,361]]
]
// At portrait aspect ratios the two dorsal and ventral pairs unfold
// vertically. Keep the terminal spirals round on both axes.
const tall=[
 [[95,-20],[195,-220],[155,-378],[120,-602],[177,-770],[321,-757],[375,-605],[293,-540],[229,-600],[264,-661],[288,-618]],
 [[103,8],[245,-41],[366,-127],[429,-248],[376,-389],[261,-373],[243,-261],[299,-209],[342,-284],[296,-304]],
 [[83,61],[145,178],[262,332],[386,291],[449,138],[391,38],[247,69],[268,153],[338,209],[366,128],[323,118]],
 [[39,57],[120,257],[95,417],[140,602],[226,785],[363,792],[424,686],[366,552],[259,594],[278,689],[326,652]]
]
function lerp4(a,b,c,d,u){
  return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
}
function chain(c,shape,s,index,t,skin,reach,zoom){
  const p=shape.length-1,m=5*p,bones=[],side=index%2?1:-1,radius=[41,47,47,48][index]
  // Cardinal spline with tangents from neighbouring points.
  for(let j=0;j<=m;j++){
    const u=j/m,i=min(p-1,floor(u*p)),k=u*p-i
    const a=shape[max(0,i-1)],b=shape[i],d=shape[i+1],e=shape[min(p,i+2)]
    let x=lerp4(a[0],b[0],d[0],e[0],k), y=lerp4(a[1],b[1],d[1],e[1],k)
    const size=2+radius*((1-u)**.93)*(.91+.06*cos(u*58+t*3+s))*(1+reach*.68*u)
    bones.push({x,y,size})
  }
  let travelled=0
  for(let j=0;j<=m;j++){
    const a=bones[max(0,j-1)],b=bones[min(m,j+1)],pt=bones[j],u=j/m
    const x=b.x-a.x,y=b.y-a.y,inv=1/max(.01,hypot(x,y))
    pt.cx=-y*inv*pt.size;pt.cy=x*inv*pt.size
    pt.r=side*(.42+.17*sin(u*13+t*1.48+s*1.5))

    pt.arc=travelled+=hypot(pt.x-a.x,pt.y-a.y)
  }
  function ribbon(low,high,fill,edge=0) {
    c.beginPath()
    for(const {x,y,cx,cy} of bones)c.lineTo(x+cx*low,y+cy*low)
    for(let i=m;i>=0;i--){
      const {x,y,cx,cy}=bones[i];c.lineTo(x+cx*high,y+cy*high)
    }
    c.closePath()
    if(edge)stroke(c,edge,2.6)
    ink(c,fill)
  }
  c.save();c.scale(s,1);c.lineJoin='round'
  if(reach>.03){
    c.save();c.translate(10,17);ribbon(-1.15,1.15,'#05011572');c.restore()
  }
  ribbon(-1,1,'#220415',s===1?'#ec5266':'#a06eaa')
  ribbon(-.88,.3,'#4e0e24')
  ribbon(-.82,-.26,'#7e1d39')
  ribbon(-.77,-.71,'#dc676e')
  ribbon(-.44,.83,'#1301108f')
  // Circumferential creases are dense where the tip hooks inward.
  c.beginPath()
  for(let j=1;j<m;j++){
    const b=bones[j]
    c.moveTo(b.x-b.cx*.97,b.y-b.cy*.97)
    c.quadraticCurveTo(b.x-b.cy*.24,b.y+b.cx*.24,b.x+b.cx*.96,b.y+b.cy*.96)
  }
  stroke(c,'#02000676',1)
  c.beginPath()
  for(let j=1;j<m;j+=2){
    const b=bones[j]
    c.moveTo(b.x-b.cx*.88,b.y-b.cy*.88)
    c.quadraticCurveTo(b.x-b.cx*.5-b.cy*.125,b.y-b.cy*.5+b.cx*.125,b.x-b.cx*.47,b.y-b.cy*.47)
  }
  stroke(c,s>0?'#f394748f':'#849fe697',1.5)
  let prev=0,n=0
  for(let j=1;j<m;j++){
    const a=bones[j-1],b=bones[j]
    for(;prev<b.arc;){
      const v=sat((prev-a.arc)/(b.arc-a.arc)),x=mix(a.x,b.x,v),y=mix(a.y,b.y,v)
      const off=b.r+(n%2?.19:-.2)
      const k=(.28+.035*sin(n*17))*b.size
      prev+=max(6,.39*b.size);n++
      if(k*zoom<(reach?.84:1.45))continue
      c.drawImage(skin,x+b.cx*off-k,y+b.cy*off-k,2*k,2*k)
      if((n+index)%3===0){
        const u=x-b.cx*.51,v=y-b.cy*.51,g=1+k*.12
        box(c,n%7?'#ffc592ce':'#ff260b',u,v,g,g)
      }
    }
  }
  // Hook at the final joint, articulated along the current tangent.
  const tip=bones[m]
  c.translate(tip.x,tip.y);c.rotate(atan2(-tip.cx,tip.cy))
  c.beginPath();c.moveTo(-16,-6);c.quadraticCurveTo(13,-9,18,12);c.quadraticCurveTo(7,1,-13,5)
  ink(c,shade(c,-13,-5,10,6,'#260418','#c56868','#ffdebc'))
  c.restore()
}
function head(c,art,t,eyes,anger){
  const roll=.024*sin(3*t)+.054*anger*cos(17*t)
  c.save();c.rotate(roll);c.translate(0,5*sin(t*2))
  c.drawImage(art.skin,-200,-345,400,500)
  const blink=1-.96*ease(7.1,7.17,t)*(1-ease(7.17,7.25,t))
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.translate(86,-54);c.rotate(-.32)
    oval(c,0,0,49,31,'#050005')
    if(eyes>0){
      c.save();c.scale(1,eyes*blink)
      oval(c,0,0,43,25,shade(c,-42,3,40,-4,'#421014','#ffb18b','#a71525','#170003'))
      c.clip()
      const drift=(1-anger)*max(0,sin(t*2.03))*11
      c.drawImage(art.iris,-34+drift*s,-29,60,60)
      c.restore()
      c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=eyes*blink
      glow(c,0,0,93,56,'#f3100675')
      glow(c,0,0,110*(.68+anger*.4),1.8,'#ff280a')
      c.restore()
    }
    c.restore()
  }
  const bite=ease(3.7,5.15,t)*.14+.08*sin(t*4.6)+anger*(.7+.08*sin(28*t))
  c.save();c.translate(0,34+38*bite);c.scale(.78+.14*bite,.39+.81*bite)
  c.rotate(.03*sin(t*2)+anger*.085*cos(17*t))
  c.drawImage(art.maw,-105,-105,210,210);c.restore()
  c.restore()
}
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
function corona(){
  const c=surface(600,470)
  c.translate(300,235)
  glow(c,0,-14,296,218,'#a00728de')
  glow(c,-97,13,146,175,'#630f849e')
  glow(c,131,-29,149,171,'#fd2c0d9d')
  return c.canvas
}
function world(c,art,t,w,h,x,y,k,anger){
  box(c,'#070107',0,0,w,h)
  const d=max(k*472,min(w,h)*.52)
  if(anger>0){
    c.save();c.globalAlpha=anger;box(c,'#70041a',0,0,w,h);c.restore()
  }
  if(anger<.98){
    c.save();c.globalAlpha=.69-.66*anger
    c.drawImage(art.field,0,0,w,h)
    c.restore()
    c.save();c.globalAlpha=1-anger; c.drawImage(art.corona,x-d*1.5,y-d*1.175,d*3,d*2.35); c.restore()
  }
  const r=seed(982)
  c.save();c.translate(x,y)
  for(let j=0;j<88;j++){
    const a=r()*tau,dist=d*(.46+r()*.45),span=(.06+.09*r())*d*(.52+anger*3)
    const b=.3+.24*sin(t*5+j)
    c.globalAlpha=b
    c.beginPath();c.moveTo(cos(a)*dist,sin(a)*dist)
    c.lineTo(cos(a)*(dist+span),sin(a)*(dist+span))
    stroke(c,j%3?'#ed2142':'#ff966d',.6+1.6*r())
  }
  c.restore()
  const flakes=seed(48)
  for(let j=0;j<94;j++){
    const u=(flakes()+t*(.018+.044*flakes()))%1
    const a=flakes()*tau+t*.022,r=u*hypot(w,h)*.65
    const size=1.3+5*flakes()
    box(c,j%4?'#f63a444f':'#ffab8185',x+r*cos(a),y+r*sin(a),size,.5+size*.48)
  }
}
function pose(t,index,s,fold,x,y,k,angle,reach,ex,ey,anger){
  const row=limbs[index],p=row.length-1
  const normal=row.map(([a,b],i)=>{
    const u=i/p,roll=t*(1.72+.24*index)+s*1.69+index*3.43-u*6.7
    const portrait=ease(1.13,1.69,ey),[X,Y]=tall[index][i]
    const flex=ease(0,4,i),force=flex*(1-.29*portrait)
    return [
      mix(a*(1+(ex-1)*flex),X,portrait)+force*(32*sin(roll)+13*sin(roll*2+3)+28*s*cos(index*3.1)+anger*46*sin(2*roll)),
      mix(b*(1+(ey-1)*flex),Y*ey/1.92,portrait)+force*(26*cos(roll)+9*sin(roll*2.3)+28*sin(2.2*index+s)+anger*36*cos(2*roll))
    ]
  })
  if(reach>.001){
    // Two wrists reach from the creature in world space, turn over the
    // moving lip of the paper, then flex the terminal hook back underneath.
    const tension=ease(4.22,5.04,t)*(1-ease(5.29,5.9,t))
    const hook=[[0,0],[.36,-.38],[.58,-.33],[.724,-.17],[.68,-.036],[.46,.095],[.36,.22],[.44,.34],[.55,.32],[.56,.24],[.51,.27]]
    for(let j=1;j<=p;j++){
      const [b,a]=hook[j]
      const twist=ease(4,10,j)*tension
      const [X,Y]=fold.point(s*(b+.022*sin(t*6+j*.21)+twist*.01)*fold.q,a-.068*twist),dx=(X-x)/k,dy=(Y-y)/k
      const u=reach*ease(0,2,j)
      normal[j][0]=mix(normal[j][0],s*(dx*cos(angle)+dy*sin(angle)),u)
      normal[j][1]=mix(normal[j][1],dy*cos(angle)-dx*sin(angle),u)
    }
  }
  return normal
}
export function makePeel(canvas){
  const c=canvas.getContext('2d'),prepare=mantle(),art={}
  return (seconds,reducedMotion=false)=>{
    const w=canvas.width,h=canvas.height,d=min(w,h)
    const t=max(0,seconds),clock=reducedMotion?2.8:t
    const fade=ease(reducedMotion?7.69:8.69,9.33,t)
    c.clearRect(0,0,w,h)
    if(t>=9.33){box(c,'black',0,0,w,h);return}
    const paper=fold(w,h,t,reducedMotion)
    if(!art.skin){
      do {art.skin=prepare.next().value}while(!art.skin&&t>=2.83)
    }
    if(paper.closed)return
    if(!art.field){art.field=field();art.corona=corona()}
    if(!art.iris&&t>.33)art.iris=iris()
    if(!art.maw&&t>.74)art.maw=maw()
    if(!art.cup&&t>1.17)art.cup=sucker()
    const emerge=ease(2.83,3.77,t)
    const travel=reducedMotion?ease(1.24,6.22,t):ease(4.94,6.52,t)
    const action=reducedMotion?0:1
    const ambush=action*ease(7.72,7.985,t),withdraw=action*ease(7.04,7.64,t)
    const peak=ambush*(1-.185*ease(7.985,8.18,t)+.32*ease(8.21,8.74,t))
    const tremor=ambush*(1-.68*ease(8.1,8.65,t))
    const zoom=min(h/225,w/314)
    const base=min(h/902,w/1040)
    const normal=mix(d/1520,base,travel)*(1+.035*sin(t*1.14)*action-.14*withdraw)
    const k=mix(normal,zoom,peak),eyes=ease(3.46,3.62,t)
    const x=mix(w-.266*d,.5*w,travel)+k*(action*6*sin(clock*3)+tremor*(8*sin(86*t)+3*cos(t*47)))
    const y=mix(.255*d,h*.48,travel)+k*(action*4*sin(1.73*t)-ambush*5+6*sin(t*73)*tremor)
    const angle=mix(.36,.016,travel)+.04*cos(clock*2)+.09*tremor*sin(t*17)
    const reach=action*ease(3.51,4.34,t)*(1-ease(5.67,6.02,t))
    const ex=mix(.91,min(1.47,(w*.5/base-64)/624),travel)
    const ey=mix(.88,min(1.92,(h*.486/base-58)/411),travel)
    function setup(){
      c.translate(x,y);c.scale(k,k);c.rotate(angle)
    }
    function arms(n){
      for(const s of [-1,1]){
        const grip=n===2?reach:0
        const path=pose(clock,n,s,paper,x,y,k,angle,grip,ex,ey,ambush)
        chain(c,path,s,n,clock,art.cup,grip,k)
      }
    }
    c.save()
    if(!paper.off)crease(c,paper)
    world(c,art,clock,w,h,x,y,k,ambush)
    if(emerge>0){
      c.save();setup();c.globalAlpha=emerge
      if(ambush<.91){arms(0);arms(1)}
      arms(3)
      if(!reach){arms(2);head(c,art,clock,eyes,ambush)}
      c.restore()
    }
    c.restore()
    if(!paper.off){
      sheet(c,paper,t,reducedMotion)
      if(!reducedMotion)fray(c,paper,t)
    }
    if(reach>0){
      c.save()
      if(t<3.77)crease(c,paper)
      setup();c.globalAlpha=emerge;arms(2);c.restore()
      c.save();crease(c,paper);setup();c.globalAlpha=emerge;head(c,art,clock,eyes,ambush);c.restore()
    }
    const dim=withdraw*(1-ambush)
    if(dim>0){
      c.save();c.globalAlpha=dim*.37;box(c,'#080014',0,0,w,h);c.restore()
    }
    if(ambush>0){
      c.save()
      const r=seed(floor(t*23))
      for(let j=0;j<10;j++){
        const u=r()*w,v=r()*h,l=.02+r()*.21
        box(c,j%3?'#08011197':'#f50c2985',u,v,w*l,r()*4+1)
      }
      c.restore()
    }
    if(fade>0){
      c.save();c.globalAlpha=fade;box(c,'black',0,0,w,h);c.restore()
    }
  }
}
