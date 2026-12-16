// A swarm of pointer glyphs. All windows and cursors are painted props.
const {sin, cos, PI, abs, min, max, round, floor, hypot, atan2} = Math
const tau = PI * 2
const mix = (a,b,k) => a+(b-a)*k
const clamp = (x,a=0,b=1) => min(b,max(a,x))
function ease(a,b,t) {
  const k=clamp((t-a)/(b-a))
  return k*k*(3-2*k)
}
function random(seed) {
  return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
function surface(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a.getContext('2d')
}
function gradient(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
function box(c,k,x,y,w,h) {
  c.fillStyle=k;c.fillRect(x,y,w,h)
}
function panel(c,k,x,y,w,h,r,stroke) {
  c.beginPath();c.roundRect(x,y,w,h,r)
  c.fillStyle=k;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
}
function halo(c,x,y,w,h,shade) {
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,shade)
  g.addColorStop(1,shade.slice(0,7)+'00')
  box(c,g,-1,-1,2,2)
  c.restore()
}
function stroke(c,k,w,...p){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.lineWidth=w;c.strokeStyle=k;c.stroke()
}

function glyphs(){
  const c=surface(40,84)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 22px monospace'
  for(const [j,tone] of ['#ffffff','#96eeff','#ff4948'].entries()){
    for(let i=0;i<2;i++){
      c.strokeStyle='#09233ede';c.lineWidth=3;c.strokeText(String(i),10+20*i,14+28*j)
      c.fillStyle=tone;c.fillText(String(i),10+20*i,14+28*j)
    }
  }
  return c.canvas
}

const warnings=[
  ['Explorer.exe','The pointer cannot be found.','0x00000001    •    CURSOR_LOST'],
  ['Windows Explorer','Too many active cursors.','0x00000008    •    SWARM'],
  ['Archive','The archive is damaged.','0x0000000F    •    FLOWER'],
  ['Desktop Window Manager','Desktop composition failed.','0x00000010    •    LAYER_0'],
  ['Farland_game','The connection has been lost.','0x00000011    •    NO SIGNAL'],
  ['Violet.exe','A critical error has occurred.','0x000000FF    •    VIOLET'],
  ['Fatal Error','System failure.','0xFFFFFFFF    •    HALT']
]
function dialog(id) {
  const c=surface(585,233),[title,reason,detail]=warnings[id]
  c.scale(1.5,1.5)
  const hot=id===6
  c.shadowColor='#00081788';c.shadowOffsetY=7;c.shadowBlur=10
  panel(c,hot?'#f48676':'#9ec8f2',8,6,374,140,7,'#041b37')
  c.shadowColor='transparent'
  panel(c,gradient(c,7,138,'#ffffff6b','#bcd9ec36','#00062a22'),9,7,372,138,6,'#e5ffffce')
  c.fillStyle='#071829';c.font='13px "Segoe UI",Tahoma,Arial,sans-serif'
  c.fillText(title,19,25,253)
  panel(c,gradient(c,7,19,'#ffb490','#b42d12','#ca4b29'),329,7,44,19,[0,0,4,4],'#85301c')
  stroke(c,'#fff',2.4,346,12,356,21);stroke(c,'#fff',2.4,356,12,346,21)
  box(c,'#516e89',14,33,362,107)
  box(c,'#fff',15,34,360,105)
  box(c,'#cfcfcf',15,98,360,41)
  box(c,'#efefef',15,99,360,40)
  panel(c,gradient(c,48,34,'#ffbbaa','#ff311a','#c00000'),31,49,35,35,18,'#9b0101')
  stroke(c,'white',4,41,59,56,74);stroke(c,'white',4,41,74,56,59)
  c.fillStyle=hot?'#bb1512':'#1a2028';c.font='bold 15px "Segoe UI",Tahoma,Arial,sans-serif';c.fillText(reason,83,63,278)
  c.fillStyle='#555d6a';c.font='11px monospace';c.fillText(detail,83,81)
  panel(c,gradient(c,107,23,'#f8fcff','#adddf5','#def3ff'),283,107,78,23,3,'#1a6594')
  c.fillStyle='#070c12';c.font='13px Arial,sans-serif';c.fillText('OK',312,123)
  return c.canvas
}

// Attack times align with sound cues in the chapter score.
const hits=[4.76,5.88,6.86,7.65,8.29,8.79]
function plan(w,h,d,quiet){
  const ww=min(w*.61,max(252,d*.50)),hh=ww*31/78
  const routes=[[.23,.26],[.77,.25],[.75,.75],[.24,.72],[.33,.26],[.72,.45]]
  let px=.52*w, py=.50*h, a=0
  const out=[]
  for(let i=0;i<hits.length;i++){
    const [u,v]=routes[i],side=i%2?1:-1
    const tx=clamp(u*w,.49*ww,w-.49*ww),ty=clamp(v*h,.51*hh,h-.51*hh)
    const vx=tx-.50*w,vy=ty-.50*h,r=hypot(vx,vy)||1
    const reach=min(.355*d,r*.93)
    const x=quiet?.5*w:clamp(tx-reach*vx/r,.31*d,w-.31*d)
    const y=quiet?.50*h:clamp(ty-reach*vy/r,.33*d,h-.33*d)
    const endAngle=quiet?0:atan2(tx-x,y-ty)-side*.39
    const turn=atan2(sin(endAngle-a),cos(endAngle-a))
    out.push({x,y,tx,ty,ww,hh,angle:a+turn,px,py,a,side,
      open:hits[i]-[.69,.69,.64,.57,.52,.43][i],
      start:i?hits[i-1]+.17:4.01,hit:hits[i]})
    a+=turn;px=x;py=y
  }
  return out
}
function pose(attacks,t,w,h,d,quiet) {
  let attack=attacks[0]
  for(let i=1;i<attacks.length;i++)if(t>attacks[i].start)attack=attacks[i]
  const {start,hit,x,y,tx,ty,px,py,a,angle,side}=attack
  const k=ease(start,hit-.06,t),after=ease(8.90,9.57,t)
  const turn=mix(a,angle,ease(start,hit-.14,t))
  const strike=quiet?0:ease(hit-.12,hit,t)*(1-ease(hit+.04,hit+.17,t))
  const recoil=quiet?0:.035*d*sin(PI*ease(hit,hit+.17,t))
  const frantic=quiet?0:ease(9.04,10.9,t)
  const facing=turn+frantic*(sin(t*10)*.37+sin(t*3.2)*.34)
  const fx=mix(mix(px,x,k)-recoil*sin(turn),w*.50,after)+frantic*d*.064*sin(t*9)
  const fy=mix(mix(py,y,k)+recoil*cos(turn),h*.50,after)+frantic*d*.047*cos(t*8)
  return {x:fx,y:fy,angle:facing,phase:quiet?0:t,tx,ty,strike,side,frantic,hit}
}

// Each entry describes one leg, from its attachment through the raised
// knee to a pointed toe. Advancing a leg also moves the knee outwards.
const limbs=[
  [.055,-.073,.165,-.205,.225,-.369],
  [.076,-.033,.202,-.161,.390,-.184],
  [.081, .009,.224, .038,.384, .181],
  [.062, .058,.210, .155,.261, .371]
]

// The swarm sheds its white cursor shell on the way out of the glass.
// Geometry is in 1/1000 of the short screen side. The lids, chitin, hairs
// and lens maps are baked incrementally under the earlier desktop action.
const sockets=[[36,-26,31.8],[85,-37,14.8],[71,-71,10.8],[30,-80,13.8]]
function orb(c,x,y,u,v,fill){
  c.beginPath();c.ellipse(x,y,u,v,0,0,tau);c.fillStyle=fill;c.fill()
}
function thread(c,k,r,x,y,i,j,u,v){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(i,j,u,v)
  c.lineWidth=r;c.strokeStyle=k;c.stroke()
}
function pelt(c,r,x,y,dx,dy,n,scale,warm=false){
  const light=warm?'#fd937a':'#cad8f0',dark='#040409'
  for(let i=0;i<n;i++){
    const a=dx*(.52+.55*r())+dy*(r()-.5)*.49,b=dy*(.44+.64*r())-dx*(r()-.5)*.49
    const sx=x+(r()-.5)*scale,sy=y+(r()-.5)*scale
    const width=.15+.58*r()**5
    thread(c,dark,width*1.35,sx,sy,sx+a*.31,sy+b*.56,sx+a,sy+b)
    if(i%3===0)thread(c,light+(i%9?'4b':'88'),width*.66,sx+a*.11,sy+b*.22-.34,sx+a*.31,sy+b*.56-.34,sx+a,sy+b)
  }
}
function* shell(){
  const scale=2.5,width=320*scale,height=284*scale
  const p=surface(width,height),img=p.createImageData(width,height),data=img.data
  const rnd=random(7931),zmap=new Float32Array(width*height)
  const sq=x=>x*x,root=Math.sqrt
  // A continuous height field under the socket ridges. The broken edges
  // of the brow catch cold light on one side and monitor red on the other.
  function relief(j){
    const y=j/scale-140
    if(y< -120||y>115)return
    for(let i=75;i<width-75;i++){
      const x=i/scale-160,u=abs(x),edge=1-sq(x/(123-9*sq(y/110)))-sq((y+6)/110)
      if(edge<=0)continue
      const shell=root(edge)
      const brow=abs(y+58-u*.014+6*cos(u*.163)+.33*sin(x*2.7))
      const hinge=abs(u-54-y*.56+4*sin(y*.11))
      const fold=abs(u-6-3*sin(y*.18))
      const lip=abs(y+5-u*.155)
      let z=84*shell
      if(y<-24)z+=max(0,1-brow/13)**2*6
      if(y>4)z+=max(0,1-hinge/12)**2*4.5
      if(y<18)z+=max(0,1-fold/7)**2*3.4
      z+=max(0,1-lip/15)**2*3
      const grub=sin(y*1.57+u*.88+sin(u*.52+y*.32))*sin(x*1.8-y*.185)
      const lines=cos(y*.54+u*.4+.5*cos(y*.24+x*.29))
      zmap[j*width+i]=z+.32*grub+.34*lines+.26*(rnd()-.5)+.2*sin(x*3.52+cos(y*.83)+sin(x*.6+y*.42))
    }
  }
  for(let j=0;j<height;j++){relief(j);if(j%12===0)yield}
  function light(j){
    for(let i=74;i<width-74;i++){
      const a=j*width+i,z=zmap[a];if(z<=0)continue
      const dx=(zmap[a-1]-zmap[a+1])*1.14,dy=(zmap[a-width]-zmap[a+width])*1.14
      const nz=1/root(1+dx*dx+dy*dy),nx=dx*nz,ny=dy*nz
      const cool=max(0,-nx*.611-ny*.73+nz*.31),hot=max(0,nx*.93-ny*.356-nz*.04)
      const rim=max(0,.82-nz)*.95,val=2+7*cool+4*rim+3*rnd()
      const a1=max(0,-nx*.433-ny*.676+nz*.591)
      const a2=max(0,nx*.772-ny*.32+nz*.549)
      const u1=sq(sq(sq(a1))),u2=sq(sq(sq(a2)))
      const blue=4*rim+14*cool+28*sq(sq(cool))+116*sq(u1)*u1
      const red=16*rim+32*hot+53*sq(sq(hot))+94*sq(u2)*a2
      const m=a*4,bump=.56+.57*rnd()
      data[m]=val+(red+blue*.68)*bump
      data[m+1]=val+(red*.23+blue*.87)*bump
      data[m+2]=val+(red*.22+blue*1.25)*bump
      data[m+3]=255*min(1,z*.082)
    }
  }
  for(let j=1;j<height-1;j++){light(j);if(j%14===0)yield}
  p.putImageData(img,0,0);p.scale(scale,scale);p.translate(160,140);yield
  for(let j=0;j<960;j++){
    if(j%96===0)yield
    const a=rnd()*tau,f=.48+.51*root(rnd()),dir=cos(a),v=sin(a)
    const x=dir*119*f,y=v*109*f-5
    const len=(3+16*rnd()**3)*f
    const slope=dir*.85+v*.49
    pelt(p,rnd,x,y,len*dir,len*(v+.2*slope),4,5,x>0)
  }
  for(const s of [-1,1])for(const [x,y,r] of sockets){
    const u=s*x
    halo(p,u,y,r*1.62,r*1.56,'#000000fc')
    orb(p,u,y,r*1.169,r*1.185,gradient(p,y-r,r*2,'#090407','#12070a','#401015','#060102'))
    for(let j=0;j<260;j++){
      const a=j*tau/260,v=sin(a),z=cos(a),d=r*(1.027+.15*rnd())
      const tip=1+rnd()*.16
      const color=v<-.42?z>0?'#ab575751':'#c6daed68':'#0a010498'
      stroke(p,color,.17+.67*rnd()**3,u+z*d,y+v*d,u+z*d*tip,y+v*d*tip)
    }
    orb(p,u,y,r*1.095,r*1.106,gradient(p,y-r,r*2,'#020304','#241720','#0d0a11','#743734','#0e0006'))
    orb(p,u,y,r*1.053,r*1.05,'#060007')
    yield
  }
  // Bristled folds where the claw bases meet. Lighter spines cross the
  // socket edge so the lenses feel embedded under the carapace.
  halo(p,0,54,43,59,'#000000fc')
  halo(p,0,53,38,47,'#000000fe')
  for(const s of [-1,1]){
    for(let i=0;i<285;i++){
      const a=i/285*PI,curve=.42+.66*sin(a*.76)
      const x=sin(a)*s*(23+5*cos(8*a)+rnd()*8),y=51+cos(a)*(34+rnd()*11)
      const rad=4+rnd()**2*16
      const f=i%8===0?'#97605a88':'#1b0b1196'
      thread(p,f,.29+rnd()*.48,x,y,x*.75,y-rad*.44,x-.74*rad*s,y-.39*rad)
      if(i%3===0)pelt(p,rnd,x,y,-rad*s*curve,5*cos(a)-4,3,7,s>0)
    }
    for(let i=0;i<95;i++){
      const a=i/95*2.35-.46
      const x=(36+36*sin(a))*s,y=-26-35*cos(a)
      const reach=2+rnd()**3*10
      const ex=x+.38*s*reach,ey=y+(1-rnd()*.48)*reach
      thread(p,'#03020ad1',.27+rnd()*.48,x,y,x+s*reach*.54,y+reach*.49,ex,ey)
      if(i%3===0)thread(p,'#c7cbe459',.22,x,y-.27,x+s*reach*.54,y+reach*.49-.27,ex,ey)
    }
  }
  return p.canvas
}
function* lens(){
  const n=232,p=surface(n,n),image=p.createImageData(n,n),d=image.data,r=random(381204)
  function raysAt(j){
    for(let i=0;i<n;i++){
      const x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,rad=hypot(x,y)
      if(rad>1)continue
      const a=atan2(y,x),edge=1-rad
      // Fine irregular tapetal rays. A small off-axis light brings out
      // the colour mostly below the central cavity, not an emissive iris.
      const strand=sin(a*187+sin(a*32+rad*5)*5+sin(a*95+rad*11)*2)
      const fleck=sin(542*a+21*rad+sin(a*57)*12)
      const cells=cos(a*41.7+rad*17)*cos(a*83.3-rad*23)
      const rays=1+.205*strand+.12*fleck+.22*cells+.28*(r()-.5)
      const drow=.62+.033*sin(a*12)+.016*cos(a*7)
      const pupil=ease(.46,drow,rad)
      const ring=(1-ease(.64,.905,rad))*(.24+.76*ease(-.34,.74,y))
      const color=pupil*ring*171*rays+8*(1-rad)+23*(1-ease(0,.10,edge))
      const refl=ease(.85,.995,rad)*(1-ease(.995,1,rad))*(18+66*max(0,-y)+24*max(0,-x))
      const white=2+refl+9*r()**9*rad
      const idx=4*(j*n+i)
      d[idx]=white+color
      d[idx+1]=white+color*.174
      d[idx+2]=white*1.34+color*.085+3
      d[idx+3]=255*min(1,edge*190)
    }
  }
  for(let j=0;j<n;j++){raysAt(j);if(j%14===0)yield}
  p.putImageData(image,0,0)
  return p.canvas
}
function shine(){
  const p=surface(280,280);p.translate(140,140);p.scale(1.38,1.38)
  p.beginPath();p.arc(0,0,99,0,tau);p.clip()
  halo(p,-41,-55,114,90,'#ace3ff41');halo(p,80,-13,36,64,'#ff553b45')
  // Project rectangular desktop windows on the curved corneal surface.
  function point(a,b){
    const f=1-.000027*(a*a+b*b)
    return [a*f,b*f]
  }
  function patch(x,y,w,h,ink){
    p.fillStyle=ink;p.beginPath()
    for(let i=0;i<=6;i++)p.lineTo(...point(x+i*w/6,y))
    for(let i=0;i<=4;i++)p.lineTo(...point(x+w,y+i*h/4))
    for(let i=0;i<=6;i++)p.lineTo(...point(x+w-i*w/6,y+h))
    for(let i=0;i<=4;i++)p.lineTo(...point(x,y+h-i*h/4))
    p.closePath();p.fill()
  }
  p.rotate(-.16)
  for(let k=0;k<4;k++){
    const x=-100+k*9,y=-90+k*8
    patch(x,y,62,39,'#9cc7eb29')
    patch(x+2,y+2,58,8,'#daffffff')
    patch(x+47,y+4,10,5,'#ff8b88')
    patch(x+2,y+13,58,20,'#9fd9f054')
    patch(x+7,y+16,8,7,'#ed4e54aa')
    patch(x+18,y+17,35,3,'#21162452')
    patch(x+18,y+22,17,2,'#1421464f')
  }
  patch(63,-77,14,39,'#ffffffaa');patch(81,-77,19,39,'#ffa099bb')
  patch(-53,-119,70,6,'#ebffffcc')
  halo(p,-55,-62,21,21,'#ffffffcd')
  orb(p,-54,-64,5.1,3.8,'#ffffff')
  orb(p,-45,-56,2,2,'#f3fcff')
  orb(p,55,50,2.4,1.4,'#ff987a')
  orb(p,47,55,1.3,1.4,'#ffd9a1')
  for(let j=0;j<3;j++)thread(p,j?'#dca2a668':'#eec8b8b0',.7+j*.47,-44,70+j*3,-12,97+j*3,45,68+j*3)
  thread(p,'#ffae8b9b',2.4,85,11,83,44,63,52)
  return p.canvas
}
function* mandible(side){
  const c=surface(336,436),r=random(side>0?3331:5533)
  c.scale(3.2,3.2);c.translate(66,22)
  // Basal cheliceral segment. Fibres flow lengthwise towards the hinge.
  for(let i=0;i<91;i++){
    const u=i/46-1,s=Math.sqrt(1-u*u)
    const f=170*max(0,1-abs(u+.46*side))**16+24*(1-s)+r()*21
    c.beginPath();c.moveTo(u*13,1);c.bezierCurveTo(u*32-15,9,u*29+6,52,u*12+4,62)
    c.strokeStyle='rgb('+round(16+f)+','+round(5+.64*f)+','+round(9+.73*f)+')'
    c.lineWidth=1.1;c.stroke()
  }
  for(let j=0;j<175;j++){
    const f=r(),u=(r()*2-1),x=u*(14+6*sin(PI*f))-3+6*f
    pelt(c,r,x,f*51,8*u-1,4+12*r(),3,4,side>0)
  }
  yield
  for(let j=0;j<5;j++){
    c.save();c.translate(4,58+j*.74);c.rotate(-.08)
    orb(c,0,0,13-j,5.7,'#17050b')
    thread(c,side>0?'#ab5d52':'#a0867a',.74,-11,0,1,7,10,-3)
    c.restore()
  }
  // The pointed end is a single curved hook, bevelled across its width.
  const cut=gradient(c,59,43,'#452224','#633322','#986448','#b4a08d','#f1f3eb')
  for(let j=0;j<52;j++){
    const u=j/26-1
    const f=max(0,1-abs(u+.55*side))**19*.63+max(0,1-abs(u-.73*side))**12*.32+(.05+.18*u*u)+.07*r()
    c.globalAlpha=clamp(f)
    c.beginPath();c.moveTo(6+u*12,56);c.bezierCurveTo(10+u*11,84,-10+u*7,92,-49,106)
    c.strokeStyle=cut;c.lineWidth=1.34;c.stroke()
  }
  c.globalAlpha=1
  for(let j=0;j<6;j++){
    c.beginPath();c.moveTo(13-r()*3,62);c.bezierCurveTo(16-r()*4,82,-13,95-r(),-49,106)
    c.lineWidth=.25;c.strokeStyle='#ffe2c0a3';c.stroke()
  }
  for(let j=0;j<13;j++){
    const x=-r()*11,y=73-x*.95
    stroke(c,'#f2dfbe42',.42,x,y,x+1,y+1)
  }
  return c.canvas
}
function* limb(){
  const p=surface(608,232),r=random(93721)
  p.scale(3.2,3.2);p.translate(27,36)
  const s=gradient(p,-19,38,'#44181a','#83443a','#241217','#08050e','#010308','#1b2332','#6e8494','#0a0a17')
  orb(p,55,0,78,19,s)
  for(let q=0;q<15;q++){
    for(let i=0;i<80;i++){
      const u=r(),y=(2*r()-1)*Math.sqrt(1-(2*u-1)**2)
      const x=u*156-23,dist=2+r()**4*23
      pelt(p,r,x,y*20,dist,y*(dist+4),2,3,y<0)
    }
    yield
  }
  return p.canvas
}
function* prepareMacro(art){
  art.shell=yield* shell()
  art.lens=yield* lens();yield
  art.shine=shine();yield
  art.fangs=[yield* mandible(-1),yield* mandible(1)]
  art.limb=yield* limb()
}

export function makeSpider(canvas){
  const c=canvas.getContext('2d'),bits=glyphs()
  const rnd=random(64293),dialogs=[]
  const swarm=Array.from({length:240},(_,i)=>{
    const p=i*2.399963,dist=Math.sqrt((i+.58)/240)
    const delay=.132+1.26*(i/240)**.49
    return {x:.106*dist*cos(p),y:.131*dist*sin(p),phase:rnd()*tau,
      size:.81+rnd()*.37,dx:rnd()-.5,dy:rnd()-.5,delay,span:1.02+rnd()*.25}
  })
  const dust=Array.from({length:164},(_,i)=>{
    const x=rnd()-.5,y=rnd()-.5
    return {x,y,dx:x*1.8+rnd()-.5,dy:y*1.2-rnd(),size:.73+rnd()*.56,
      delay:abs(x+y*.11)*.19,life:.39+rnd()*.49,id:i%2,tint:i%8===0?2:i%4===0?1:0}
  })
  let w,h,d,s,attacks,quiet,storm,cache,written
  function arrow(x,y,angle,size) {
    // Expand the rotated pointer polygon directly in canvas coordinates.
    // The one-pixel minimum outline also holds up on tiny screens.
    const u=cos(angle)*size/48,v=sin(angle)*size/48
    c.beginPath()
    c.moveTo(x+20*v,y-20*u)
    c.lineTo(x+12*u-9*v,y+12*v+9*u)
    c.lineTo(x+4*u-6*v,y+4*v+6*u)
    c.lineTo(x+4*u-18*v,y+4*v+18*u)
    c.lineTo(x-4*u-18*v,y-4*v+18*u)
    c.lineTo(x-4*u-6*v,y-4*v+6*u)
    c.lineTo(x-12*u-9*v,y-12*v+9*u)
    c.closePath()
    c.lineWidth=max(1.42,size*.084); c.stroke()
    c.fill()
  }
  function windowArt(id){return dialogs[id]??=dialog(id)}
  function build(){
    w=canvas.width;h=canvas.height;d=min(w,h);s=clamp(d*.038,15,44)
    attacks=plan(w,h,d,quiet)
    cache=surface(w,h);written=0
    const r=random(3571)
    storm=[]
    // A few staggered diagonal runs spill in from the edges, followed
    // by a rolling curtain of overlapping windows and a final fatal one.
    function add(at,x,y,ww,id) {
      storm.push({at,x,y,ww,hh:ww*31/78,id})
    }
    for(let i=0;i<6;i++){
      const originX=(.13+.74*r())*w,originY=(.12+.76*r())*h
      const dx=(i%2?1:-1)*d*.026
      for(let j=0;j<6;j++)add(8.95+i*.174+j*.085,originX+j*dx,originY+j*d*.021,d*.41,i)
    }
    const across=max(3,Math.ceil(w/(d*.405))),fw=w/(across-1)*1.32,fh=fw*31/78
    const down=Math.ceil(h/(fh*.74))+1
    for(let j=0;j<down;j++)for(let i=0;i<across;i++){
      const u=i/(across-1),v=j/(down-1)
      add(9.68+.46*v+.42*r()+.38*(1-abs(u-.5)*2),
        u*w+fw*(r()-.5)*.11,v*h+fh*(r()-.5)*.12,fw,floor(r()*6))
    }
    for(let i=0;i<23;i++){
      add(10.55+i*.024,w*(.2+.6*r()),h*(.14+.72*r()),d*(.39+.17*r()),floor(r()*6))
    }
    for(let i=0;i<5;i++){
      add(11.04+i*.082,w*.5+(i-4)*d*.026,h*.5+(i-4)*d*.024,min(d*.676,w*.86),6)
    }
    storm.sort((a,b)=>a.at-b.at)
  }
  function arrival(t,p) {
    const {x,y,phase}=p
    const jolt=quiet?0:sin(t*9)*.021
    const breathe=quiet?1:1+.021*sin(t*4.7)+p.frantic*.07*sin(t*16)
    const rad=d*breathe
    const spin=(1-ease(1.5,2.86,t))*phase*3.2
    const rot=p.angle+spin
    const lean=cos(rot),roll=sin(rot)
    const fly=ease(.16,1.24,t)
    c.strokeStyle='#080c1b';c.fillStyle='#fafcff'
    if(t<.35){
      c.globalAlpha=1-ease(.22,.35,t)
      arrow(w*.12,h*.17,-.52,s*.93)
      c.globalAlpha=1
    }
    for(let i=0;i<swarm.length;i++){
      const a=swarm[i]
      if(t<a.delay)continue
      const u=ease(a.delay,a.delay+a.span,t),scatter=4*u*(1-u)*(quiet?.27:1)
      const wiggle=quiet?0:.0045
      const ax=a.x+wiggle*sin(phase*5+a.phase+8*a.y)
      const ay=a.y+wiggle*cos(phase*4+a.phase+6*a.x)
      const xx=x+rad*(ax*lean-ay*roll),yy=y+rad*(ay*lean+ax*roll)
      const fx=mix(.12*w,xx,u)+scatter*d*(a.dx*.27+.014)
      const fy=mix(.17*h,yy,u)+scatter*d*(a.dy*.30+.009)
      const bearing=rot+.32*a.dx+ax*.84+ay*.37
      const heading=mix(-.52,bearing,.76*u+.24*fly)+scatter*(a.dx+2.1)+jolt
      const size=s*a.size*(1.25-.395*u+ay*.74)
      arrow(fx,fy,heading,size)
    }
  }
  function legs(t,p){
    const clock=p.phase
    const ca=cos(p.angle),sa=sin(p.angle)
    const strands=[]
    for(let i=0;i<4;i++)for(const side of [-1,1]){
      const open=ease(2.21+i*.262+(side<0?.06:0),2.93+i*.265+(side<0?.06:0),t)
      if(open<=0)continue
      const [a,b,u,v,m,n]=limbs[i]
      const walk=clock*9.1+i*2.92+side*1.57
      const wave=quiet?0:sin(walk)*(.78+.63*p.frantic)
      const lift=quiet?0:max(0,cos(walk))
      const strain=side===p.side&&i===0?p.strike:0
      const loose=i<2?-1:1
      const x0=side*a,y0=b
      const windup=side===p.side&&i===0&&!quiet
        ?ease(p.hit-.38,p.hit-.20,t)*(1-ease(p.hit-.12,p.hit,t)):0
      let x1=side*(u+.026*lift-.031*wave+.076*windup),y1=v+wave*.028+.017*loose*lift+.069*windup
      let x2=side*(m-.048*lift-.027*wave),y2=n+.051*wave-.009*lift
      if(windup>0){x2=mix(x2,side*.087,windup);y2=mix(y2,-.193,windup)}
      if(strain>0){
        const sx=(p.tx-p.x)/d,sy=(p.ty-p.y)/d
        x2=mix(x2,ca*sx+sa*sy,strain);y2=mix(y2,ca*sy-sa*sx,strain)
      }
      if(p.turn){
        // The spider rotates its front towards the lens. Its back legs
        // push off the crack as the opposed front claws reach forwards.
        const q=p.turn
        const z=p.fly
        const a=quiet?0:sin(t*22+side+i)*.013
        const xx=[.137,.274,.304,.185],yy=[-.147,-.161,.056,.171]
        const xx2=[.153-.058*z,.359,.358,.241],yy2=[.09+.069*z,-.067,.217,.331]
        x1=mix(x1,side*(xx[i]+a+.053*z),q);y1=mix(y1,yy[i]+a,q)
        x2=mix(x2,side*(xx2[i]+a),q);y2=mix(y2,yy2[i]+a,q)
      }
      const bend=side*(.041*loose+wave*.011)
      const count=max(21,round(d*.066/s*23)),end=round(count*open)
      const points=[]
      for(let j=0;j<=end;j++){
        const q=j/count
        let x,y
        if(q<=.43){
          const r=q/.43
          x=mix(x0,x1,r);y=mix(y0,y1,r)
        }else{
          const r=(q-.43)/.57,k=r*(1-r)
          const shift=bend*(1-strain)+side*.019*wave
          x=mix(x1,x2,r)+shift*k*2.8
          y=mix(y1,y2,r)-shift*k*side*2.1
        }
        const size=s*(.852-.406*q+.128*lift)*(1+(i===0?(p.turn||0)*q*1.24:0))
        points.push([p.x+(ca*x-sa*y)*d,p.y+(sa*x+ca*y)*d,size])
      }
      if(points.length<2)continue
      c.beginPath()
      for(const [x,y] of points)c.lineTo(x+d*.005,y+d*.014)
      c.lineCap='round'
      for(const weight of [.035,.021,.012]){
        c.strokeStyle='#01062121';c.lineWidth=d*weight;c.stroke()
      }
      strands.push({points,side,fang:i===0&&open===1})
    }
    c.strokeStyle='#070d1a'; c.fillStyle='#fcfdff'
    for(const {points,side,fang} of strands){
      // The front legs terminate in two small, opposed cursor talons.
      if(fang){
        const [x,y,r]=points[points.length-1],[a,b]=points[points.length-2]
        const axis=atan2(x-a,b-y)
        const pinch=side===p.side?p.strike:0
        for(const n of [-1,1])for(let j=1;j<=6;j++){
          const u=j/6
          const w=(1-.79*pinch)*n*d*(.013*sin(PI*u)+.008*u)
          const v=d*.042*u
          arrow(x+sin(axis)*v+cos(axis)*w,y-cos(axis)*v+sin(axis)*w,axis+n*(1-2*u)*.85,r*(1.2-.47*u))
        }
      }
      // Shoulder scales overlap the previous segment like tiny arrowheads.
      for(let j=0;j<points.length;j++){
        const [x,y,r]=points[j],[a,b]=points[max(j-1,0)],[u,v]=points[min(j+1,points.length-1)]
        const head=atan2(u-a,b-v)
        arrow(x,y,head,r)
      }
    }
  }
  function loose(t,p) {
    if(quiet)return
    c.strokeStyle='#08101d';c.fillStyle='#fbfdff'
    for(let i=0;i<17;i++){
      const a=swarm[(i*7)%240]
      const u=(a.phase/tau+t*.86)%1
      const x=p.x+(.23*a.dx-.087*sin(p.angle))*d
      const y=p.y+(.15*a.dy+.13*cos(p.angle))*d
      const r=(1-u)*.15*d
      c.globalAlpha=sin(PI*u)*.87
      arrow(x+r*a.dx*1.4,y+r,atan2(-a.dx,1),s*(.37+a.size*.22))
    }
    c.globalAlpha=1
  }
  function impact(t,attack,i){
    const {tx,ty,ww,hh,open,hit,angle,side}=attack
    if(t<open||t>hit+1.01)return
    const card=windowArt(i)
    const age=t-hit,fade=ease(open,open+.116,t)
    const scale=quiet?1:.83+.17*fade
    const width=ww*scale,height=hh*scale
    const left=tx-width*.5,top=ty-height*.5
    if(age<0||quiet){
      c.globalAlpha=fade*(1-ease(0,.44,age))
      c.drawImage(card,left,top,width,height)
      c.globalAlpha=1
      return
    }
    if(age<.37){
      // Peel away opposing strips, with the initial fracture at the claw.
      for(let j=0;j<23;j++){
        const q=j/23-.50
        const v=ease(abs(q)*.14,.287+abs(q)*.1,age)
        if(v>=1)continue
        const k=(.77+.22*sin(j*9.14))*v
        c.globalAlpha=1-v
        c.drawImage(card,j*card.width/23,0,card.width/23,card.height,
          tx+width*q*(1+.46*k),top+(q*side+sin(j*31)*.28)*k*height,
          width*(1-v)/23+1,height*(1-.24*v))
      }
      c.globalAlpha=1
      halo(c,tx,ty,width*.57,height*1.13,'#91d4ff70')
      const edge=ease(.01,.27,age)
      c.globalAlpha=1-edge
      for(let j=0;j<3;j++){
        const x=tx+(j-1)*width*.067
        const y=ty-(j-1)*height*.15
        const u=side*width*(edge*.4+.14)
        const v=height*(edge*.38+.42)
        stroke(c,'#2f8de589',height*.04,x-u,y+v,x,y,x+u*.86,y-v)
        stroke(c,'#ffffff',height*.014,x-u,y+v,x,y,x+u*.86,y-v)
      }
      c.globalAlpha=1
    }
    const f=sin(angle),g=-cos(angle)
    for(let j=0;j<dust.length;j++){
      const a=dust[j],u=(age-a.delay)/a.life
      if(u<=0||u>=1)continue
      const k=u*(2-u)
      const x=tx+ww*a.x+d*(a.dx*.206+f*.054)*k
      const y=ty+hh*a.y+d*((a.dy*.217+g*.087)*k+u*u*.186)
      const r=clamp(d*.027,12,21)*a.size*(1-.24*u)
      c.globalAlpha=1-ease(.40,1,u)
      c.drawImage(bits,a.id*20,a.tint*28,20,28,x,y,r*.71,r)
    }
    c.globalAlpha=1
  }
  function avalanche(t) {
    if(t<8.95)return
    if(written&&storm[written-1].at>t-.084){
      written=0;cache.clearRect(0,0,w,h)
    }
    while(written<storm.length&&storm[written].at<=t-.084){
      const {id,x,y,ww,hh}=storm[written++]
      cache.drawImage(windowArt(id),x-ww/2,y-hh/2,ww,hh)
    }
    c.drawImage(cache.canvas,0,0)
    for(let i=written;i<storm.length&&storm[i].at<=t;i++){
      const {at,id,x,y,ww,hh}=storm[i],k=ease(at,at+.084,t)
      const z=quiet?1:.79+.21*k
      c.globalAlpha=k
      c.drawImage(windowArt(id),x-ww*z*.5,y-hh*z*.5,ww*z,hh*z)
    }
    c.globalAlpha=1
  }
  // The centre dialog splits under the spider's weight. Radial cracks
  // precede the broken shards, with the folded backs casting a dark rim.
  function rupture(t,open,fly) {
    const r=random(852)
    const x=w/2,y=h/2
    const radius=d*(.012+.26*open+.72*fly)
    const edges=[]
    for(let i=0;i<52;i++){
      const angle=i*tau/52
      const len=radius*(.74+.32*r()+(i%4===0?.22:0))
      edges.push([cos(angle)*len,sin(angle)*len])
    }
    c.save()
    c.translate(x,y)
    c.globalAlpha=ease(11.36,11.49,t)
    for(let i=0;i<52;i+=4){
      const [u,v]=edges[i],k=1+.64*r()
      stroke(c,'#090714',d*.0028,0,0,u*.75,v*.8,u*.81,v*.79,u,v,u*k,v*k)
      stroke(c,'#fcffff',d*.001,u*.82,v*.79,u+1,v+1,u*k,v*k)
    }
    c.beginPath()
    for(const e of edges)c.lineTo(...e)
    c.closePath()
    c.fillStyle='#030514';c.fill()
    c.strokeStyle='#000515a8';c.lineWidth=7;c.stroke()
    c.strokeStyle='#bbddff';c.lineWidth=1.1;c.stroke()
    halo(c,0,0,radius*.9,radius*.86,'#432159de')
    if(!quiet){
      for(let i=0;i<52;i+=2){
        const [u,v]=edges[i],[a,b]=edges[(i+1)%52]
        const k=.86+r()*.51
        c.beginPath();c.moveTo(u,v);c.lineTo(a,b);c.lineTo((u+a)*k*.55,(v+b)*k*.55);c.closePath()
        c.fillStyle=gradient(c,v,(v-b)*.6||1,'#faffff','#8eb3d5','#15294e')
        c.fill()
      }
      // Broken alert fragments carry their own rotation and tumble away.
      for(let i=0;i<34;i++){
        const f=i*tau/34, speed=.45+r()*.73,rot=(r()-.5)*13
        const u=clamp((t-11.40-r()*.28)*1.72)
        const size=(.020+.037*r())*d
        const dist=(.08+.91*u*speed)*d
        const chunk=windowArt(i%7)
        const sx=r()*(chunk.width-64),sy=r()*(chunk.height-49)
        if(u<=0||u>=1)continue
        c.save()
        c.globalAlpha=1-ease(.42,1,u)
        c.translate(cos(f)*dist,sin(f)*dist+d*.16*u*u)
        c.rotate(f+rot*u)
        c.scale(1,cos(7.06*u+f))
        c.beginPath();c.moveTo(-size,-.55*size);c.lineTo(size,-.03*size);c.lineTo(-.21*size,.76*size);c.closePath()
        c.clip()
        c.drawImage(chunk,sx,sy,64,49,-size,-.65*size,2*size,1.5*size)
        c.restore()
      }
    }
    c.restore()
  }
  // Only allocate the macro plates for this ending and retire the
  // pointer listener with the view. Aim moves the reflections a few mm.
  const art={},bake=prepareMacro(art)
  let ready=false,aimX=0,aimY=0
  function aim(e){
    const b=canvas.getBoundingClientRect()
    aimX=clamp(2*(e.clientX-b.left)/b.width-1,-1,1)
    aimY=clamp(2*(e.clientY-b.top)/b.height-1,-1,1)
  }
  canvas.addEventListener?.('pointermove',aim,{passive:true})
  function warm(t){
    if(ready||t<.3)return
    const end=performance.now()+2.2
    do{ready=bake.next().done}while(!ready&&(t>11.36||performance.now()<end))
  }
  function stare(t,turn,fly) {
    if(!turn)return
    if(t>12.42)canvas.removeEventListener?.('pointermove',aim)
    const hunt=quiet?0:ease(11.84,12.11,t),open=quiet?.38:(.19+.88*ease(11.93,12.36,t)-.89*ease(12.365,12.46,t))
    const dx=quiet?0:aimX*6+2.6*sin(16*t)-4*fly,dy=quiet?0:aimY*5+3*cos(18*t)+4*fly
    c.save();c.scale(d*.001,d*.001)
    c.globalAlpha=turn
    halo(c,0,-12,193,192,'#000000fc')
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(let j=0;j<4;j++){
        const angle=[-.96,-.41,.4,.94][j]+(quiet?0:sin(t*16+j*1.27+side*2)*.061)+(.18-.11*j)*fly
        c.save();c.translate(73,[-54,-22,5,39][j]);c.rotate(angle)
        c.drawImage(art.limb,-27,-36,190,72)
        c.restore()
      }
      c.restore()
    }
    c.drawImage(art.shell,-160,-140,320,284)
    for(const side of [-1,1]){
      // Fine silk between the moving pedipalps, stretched during takeoff.
      const k=open*13+12,shift=quiet?0:3.1*sin(t*24)
      thread(c,side>0?'#bfd6db49':'#764749a4',.24,-k,62+shift,k*.17,79+6*side,k,55+shift)
      thread(c,'#d7c9e459',.27,side*k,62+side*2,side*k*.62,56,side*12,32)
      thread(c,'#e1e3ff70',.18,side*k,62+side*2,side*k*.6,66,side*8,82+shift)
      for(let i=0;i<4;i++){
        const [x,y,r]=sockets[i]
        c.save();c.translate(side*x,y)
        c.rotate(side*x*.0025)
        c.scale(1-.1*(i===1),1-.072*(i>1))
        const rx=dx*.014+side*x*.0022,ry=dy*.016+.055*sin(i*3+side)
        c.drawImage(art.lens,-r,-r,r*2,r*2)
        c.beginPath();c.arc(0,0,r*.992,0,tau);c.clip()
        const power=quiet?1:(.38+.48*fly+.09*hunt)*(i===0?1:.53)
        c.globalAlpha*=power
        halo(c,0,.55*r,1.23*r,.45*r,quiet?'#ff2b12cc':'#ff2b1269')
        const a=r*(.618-.088*hunt+.091*fly-.065*ease(12.32,12.44,t)+.056*(i>0))
        c.globalAlpha=turn
        orb(c,r*rx*.78,r*ry*.78,a,a,'#030307')
        if(i>0)orb(c,0,0,r,r,'#02040b70')
        c.globalAlpha=turn*(i===0?1:.76)
        c.rotate(.004*side*x-.002*(y+26))
        c.drawImage(art.shine,r*(rx-1),r*(ry-1),2*r,2*r)
        c.restore()
      }
      c.save();c.scale(side,1)
      c.translate(40,8);c.rotate(-.33*open+(quiet?0:.036*cos(42*t+side)));c.scale(1,.86)
      c.drawImage(art.fangs[(side+1)/2],-66,-22,105,136)
      c.restore()
      // Forward pedipalps brace and spread as the hooks snap shut.
      c.save();c.scale(side,1);c.translate(72,34)
      c.rotate(1.69-.58*open+(quiet?0:.101*sin(t*24+side)))
      c.scale(.69,.85);c.drawImage(art.limb,-27,-36,190,72)
      c.restore()
    }
    c.restore()
  }
  function leap(t){
    const reveal=ease(11.41,quiet?12.32:11.74,t)
    const turn=ease(11.48,quiet?12.42:11.86,t)
    const jump=quiet?0:ease(11.99,12.34,t)
    // The tiny retreat is the crouch. Perspective compresses the
    // last part of the jump into a few frames before the glass goes white.
    const fly=.37*jump/(1-.63*jump)
    const impact=quiet?0:ease(12.25,12.34,t)
    const shake=quiet?0:impact*d*.012
    const zoom=quiet?1.72:.72+.62*reveal-.17*ease(11.85,12.04,t)+3.27*fly+.47*ease(12.35,12.46,t)
    c.save()
    box(c,'#08051c'+(round(169*reveal)).toString(16).padStart(2,'0'),0,0,w,h)
    rupture(t,reveal,fly)
    if(reveal>0){
      c.translate(.5*w+shake*sin(88*t),.5*h+shake*cos(112*t)+(quiet?0:d*(.064*sin(PI*reveal)-.093*sin(PI*jump)-.038*fly)))
      c.rotate(quiet?0:(1-turn)*.59-.099*turn+.049*sin(91*t)*impact)
      c.scale(zoom,zoom)
      const p={x:0,y:0,angle:0,phase:quiet?0:t,strike:0,frantic:0,hit:0,side:0,turn,fly}
      c.globalAlpha=reveal
      halo(c,0,0,d*.20,d*.215,'#010011fe')
      legs(t,p)
      if(turn<1)arrival(t,p)
      if(turn>0){
        c.globalAlpha=turn
        box(c,'#03020bcd',-w,-h,2*w,2*h)
        stare(t,turn,fly)
      }
    }
    c.restore()
  }
  return function draw(t,reduced=false) {
    if(canvas.width<1||canvas.height<1)return
    warm(t)
    if(w!==canvas.width||h!==canvas.height||quiet!==reduced){
      quiet=reduced;build()
    }
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.lineJoin='round'
    c.globalAlpha=.24*ease(1.34,3.6,t)+.11*ease(7.73,9.14,t)+.65*ease(10.36,11.30,t)
    box(c,'#020d27',0,0,w,h);c.globalAlpha=1
    if(t<11.36){
      const p=pose(attacks,t,w,h,d,quiet)
      for(let i=0;i<attacks.length;i++)impact(t,attacks[i],i)
      const strength=ease(1.28,2.46,t)
      c.globalAlpha=strength
      halo(c,p.x+d*.018,p.y+d*.038,.205*d,.213*d,'#00102bd9')
      halo(c,p.x+d*.012,p.y+d*.028,.157*d,.176*d,'#00051bed')
      c.globalAlpha=1
      legs(t,p)
      arrival(t,p)
      if(t>2.17)loose(t,p)
    }
    avalanche(t)
    if(t>11.36)leap(t)
    c.restore()
  }
}
