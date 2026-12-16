// FARLAND_GAME / the broken archive. Generate the material maps before
// the fall, then sample them from the walls of a changing, hollow shaft.
const {min,max,abs,sin,cos,sqrt,floor,log2,atan,PI}=Math
const clip=x=>max(0,min(1,x))
function ease(a,b,x){const t=clip((x-a)/(b-a));return t*t*(3-2*t)}
function dice(x){return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)}
function surface(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h
 return a.getContext('2d',{willReadFrequently:true})
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function map(c){return new Uint32Array(c.getImageData(0,0,c.canvas.width,c.canvas.height).data.buffer)}
function* terminal(blue){
 const c=surface(1024,512),r=dice(blue?91:123)
 const labels=blue?['FARLAND_GAME','ERR  0x0000FFA9','UNREACHABLE','SYSTEM HALTED','C:\\FLOWER\\','MISSING SECTOR','INTERRUPT  13h','TRACEBACK','OUT OF MEMORY']:
 ['FARLAND_GAME','NULL','0101 1001','BOOT SECTOR','THE OTHER SIDE','KEEP LOOKING','DEC 16','F L O W E R','YOU ARE HERE','FOLLOW THE HEART','PRESS ANY KEY','ROOT','01100100','ARCHIVE','CTRL + Z']
 if(blue){
  // Window fragments break the flat blue into missing blocks and torn lines.
  for(let i=0;i<54;i++){
   const x=floor(r()*34)*32,y=floor(r()*18)*32
   fill(c,i%4?'#060ca2':'#1317bd',x,y,32*(2+floor(8*r())),32*(1+floor(4*r())))
   fill(c,'#373ad4',x,y,98,1.3)
  }
  for(let i=0;i<126;i++)fill(c,i%2?'#070984':'#1418aded',floor(r()*64)*16,floor(r()*32)*16,r()*46+6,3+r()*7)
 }else {
  fill(c,'#010907',0,0,1024,512)
  for(let i=0;i<48;i++){
   const x=floor(r()*48)*21,y=floor(r()*15)*34
   fill(c,i%5?'#041b10':'#073a23',x,y,r()*213,2.1)
  }
 }
 c.font='bold 29px monospace';c.textBaseline='top'
 for(let y=0;y<15;y++){
  const bright=r(),x0=floor(r()*27),label=labels[floor(r()*labels.length)]
  for(let x=0;x<48;x++){
   const tag=x>=x0&&x<x0+label.length
   if(blue&&!tag&&r()<.62)continue
   const ch=tag?label[x-x0]:(r()<.5?'0':'1')
   c.fillStyle=blue?(tag?'#fafcff':'#819aff'):tag?(y%4?'#65ffc5':'#e4ffeb'):(r()<.085?'#9cf8cb':'#1bef78')
   c.globalAlpha=blue?1:tag?.62+.38*bright:.13+.73*bright*r()+r()*.3
   c.fillText(ch,1+x*21.33,y*34.13)
  }
  if(y%4===3)yield
 }
 c.globalAlpha=1
 if(!blue)return map(c)
 const fragments=map(c)
 for(let i=0;i<fragments.length;i++)fragments[i]=fragments[i]>>>24<96?0:fragments[i]|0xff000000
 return fragments
}

// A small desktop landscape from seeded value noise. Clouds, distant fields
// and close blades of grass use independent spatial frequencies.
function* hillside(){
 const n=512,r=dice(8009),noise=new Float32Array(65536)
 for(let i=0;i<noise.length;i++)noise[i]=r()
 const sample=(x,y)=>{
  const l=floor(x),k=floor(y),a=l&255,b=(l+1)&255,m=(k&255)<<8,o=((k+1)&255)<<8
  const dx=x-l,dy=y-k,u=dx*dx*(3-2*dx),v=dy*dy*(3-2*dy)
  return (noise[m+a]*(1-u)+noise[m+b]*u)*(1-v)+(noise[o+a]*(1-u)+noise[o+b]*u)*v
 }
 const rgb=new Uint8ClampedArray(n*n*4)
 for(let y=0;y<n;y++){
  const v=y/n
  for(let x=0;x<n;x++){
   const u=x/n,ptr=(y*n+x)*4
   const far=.535+.017*sin(6*u-.9)+.019*sin(14*u-.5)+.007*sample(u*141,4)
   const ridge=.55+.066*sin(5.3*u-.8)-.014*cos(u*9)
   let R,G,B
   if(v<far){
    const a=sample(u*5.7,2+v*12),b=sample(u*11+45,v*24),d=sample(u*24,v*58)
    const w=a*.47+b*.29+d*.13+sample(u*54,v*88)*.073+sample(u*124,v*167)*.037
    const cloud=ease(.607-v*.163,.69-v*.175,w),veil=ease(.26,.65,w)*.112
    const tint=273-45*ease(.61,.86,w)-24*b
    const haze=ease(.08,.57,v),q=cloud+veil*(1-cloud)
    R=(13+148*haze)*(1-q)+tint*q
    G=(81+118*haze)*(1-q)+(tint+4)*q
    B=(230+25*haze)*(1-q)+(tint+15)*q
   }else if(v<ridge){
    const m=sample(u*21,v*41)*29+12*r()
    R=41+m;G=71+m;B=69+m
   }else{
    const g=sample(u*6,v*17),d=sample(u*28,v*98)
    const offset=v-ridge
    const light=.96-.46*ease(.46,.93,v)+.28*g-.13*ease(.36,.86,d)+.176*ease(.29,0,offset)
       -.27*ease(.58,.68,sample(u*3.1,v*11)+.04*d)
    const grass=(r()-.47)*(14+58*(v-.57))+6*sample(u*189,v*251)
    const path=ease(.48,.75,v)*ease(.025,.002,abs(v-.836-.073*sin(u*5.7)))
    R=113*light+grass-12*path;G=181*light+grass-17*path;B=15*light+grass*.53+12*g
   }
   rgb[ptr]=R;rgb[ptr+1]=G;rgb[ptr+2]=B;rgb[ptr+3]=255
  }
  if((y&31)===31)yield
 }
 const walls=[]
 for(let side=0;side<4;side++){
  const strip=new Uint32Array(512*1024),pixels=new Uint8ClampedArray(strip.buffer)
  const luma=[1.07,1.04,.99,.96][side]
  for(let y=0;y<512;y++){
   const k=y/512,half=255*(1-.06*k),front=255*(1-.61*k)
   const light=luma*(1-.18*k*k-.24*ease(.92,1,k))
   for(let x=0;x<1024;x++){
    const along=(x/512-1)*half
    const u=side===0?along:side===1?front:side===2?-along:-front
    const v=side===0?-front:side===1?along:side===2?front:-along
    const off=(floor(256+v)*n+floor(256+u))*4,to=((y<<10)+x)*4
    pixels[to]=rgb[off]*light;pixels[to+1]=rgb[off+1]*light;pixels[to+2]=rgb[off+2]*light;pixels[to+3]=255
   }
   if(y===255)yield
  }
  walls.push(strip);yield
 }
 return walls
}

// Small two-sided objects in free fall. Each has a separate angular velocity.
function sprites(){
 return ['folder','disk','page','cursor','alert'].map(kind=>{
  const c=surface(36,36),box=(x,y,w,h,color)=>fill(c,color,x,y,w,h)
  if(kind==='folder'){
   box(1,5,14,24,'#1c1805');box(2,6,12,10,'#fff78b');box(1,9,33,22,'#25160e')
   box(2,10,31,20,'#ffb826');box(4,11,26,10,'#fffee0');box(2,14,31,15,'#ffde47')
   box(2,14,31,2,'#fffdb5');box(2,29,31,1,'#a9570b')
  }else if(kind==='disk'){
   box(3,3,30,30,'#171440');box(4,4,27,27,'#424eab');box(10,4,16,10,'#bbc7db')
   box(20,5,4,8,'#110e2a');box(8,19,20,13,'#fffdf9');box(8,19,20,3,'#ea3854')
   for(let y=25;y<32;y+=3)box(10,y,14,1,'#636fa0')
  }else if(kind==='page'){
   box(6,1,24,34,'#222741');box(7,2,22,32,'#edf5ff');box(23,2,6,6,'#888fad')
   for(let j=0;j<6;j++)box(9,10+j*3,16-j%3*3,1,j===2?'#dec525':'#545c81')
  }else if(kind==='cursor'){
   c.fillStyle='#fff';c.strokeStyle='#060812';c.lineWidth=2;c.beginPath()
   for(const [x,y] of [[6,3],[28,22],[19,22],[24,32],[19,34],[14,24],[6,30]])c.lineTo(x,y)
   c.closePath();c.fill();c.stroke()
  }else{
   box(1,4,34,28,'#070d25');box(2,5,32,26,'#dcdcdc');box(3,6,29,5,'#162799')
   box(28,6,4,4,'#ff5252');box(5,15,7,9,'#d81c39');box(8,16,1,7,'#fff')
   box(15,16,15,2,'#262239');box(15,20,12,1,'#211d37');box(13,25,11,4,'#85858a')
  }
  return c.canvas
 })
}

export function makeTunnel(canvas){
 const c=canvas.getContext('2d'),r=dice(590),bits=surface(1,1)
 let items,frame,dst,coords,radii,depths,shade,ww,hh,unit,zoom,rows
 const skyDot=surface(112,112),sun=skyDot.canvas
 const f=skyDot.createRadialGradient(56,56,0,56,56,56)
 for(const [x,color] of [[0,'#ffffff'],[.065,'#f3ffffdc'],[.32,'#bcfaff61'],[1,'#72ccff00']])f.addColorStop(x,color)
 fill(skyDot,f,0,0,112,112)
 const streaks=Array.from({length:76},(_,j)=>{
  const a=2.4*j+r()*.4
  return {x:cos(a),y:sin(a),span:.033+r()*.17,rate:.44+r()*.41,d:r()}
 })
 const shards=Array.from({length:58},(_,i)=>({
  x:i%3===0?1.13-r()*.28:-1.19+r()*.26,
  y:(r()-.53)*1.95,birth:3.32+r()*.7,
  rot:6+r()*10,a:r()*1.23,w:.035+r()**3*.114,h:.04+r()**2*.127,
  ink:['#121ac6','#101171','#172bb3','#2142ce'][i%4]
 }))
 const profiles=[],faults=[],cache=[]
 const speed=748/512
 const bend=new Int16Array(1024),arc=new Int16Array(1024)
 const objects=Array.from({length:87},(_,i)=>({
  birth:.14+i*.044+r()*.071,azimuth:i*2.399+r()*.65,spin:3+r()*6,
  drift:r()-.45,speed:1.75+r()*1.25,large:i%3===0,size:.55+r()*.78,kind:floor(r()*5)
 }))
 function resize(){
  ww=canvas.width;hh=canvas.height
  const w=ww+.157*hh,h=hh+.157*ww
  zoom=min(1,sqrt(475000/(w*h)))
  const X=Math.ceil(w*zoom*.5),Y=Math.ceil(h*zoom*.5),W=X*2,H=Y*2
  bits.canvas.width=W;bits.canvas.height=H
  unit=min(ww,hh)*zoom
  frame=bits.createImageData(W,H);dst=new Uint32Array(frame.data.buffer)
  coords=new Uint16Array(W*H);radii=new Uint16Array(W*H)
  depths=new Int16Array(max(X,Y));rows=new Uint32Array(depths.length)
  for(let i=0;i<depths.length;i++)depths[i]=floor(-log2((i+.5)*2/unit)*748)
  // Reuse a single pole, wall ID and texture coordinate for every ray.
  for(let y=-Y,i=0;y<Y;y++)for(let x=-X;x<X;x++,i++){
   const l=x+.5,v=y+.5,m=max(abs(l),abs(v)),side=abs(l)>abs(v)?l>0?1:3:v>0?2:0
   const u=side===0?l:side===1?v:side===2?-l:-v
   radii[i]=floor(m)
   coords[i]=(side<<10)|min(1023,floor((u/m+1)*512))
  }
  shade=c.createRadialGradient(0,0,.19*min(ww,hh),0,0,.545*Math.hypot(ww,hh))
  shade.addColorStop(0,'#00030000');shade.addColorStop(.64,'#00010b1b');shade.addColorStop(1,'#01000ca8')
 }
 function* warm(){
  const binary=yield* terminal(false)
  yield
  const blue=yield* terminal(true)
  yield
  const hills=yield* hillside()
  // Every corridor cross-section is a four-sided strip. The untouched and
  // damaged tiles share coordinates, so the camera never jumps at a seam.
  for(let side=0;side<4;side++){
   const wall=profiles[side]=new Uint32Array(524288)
   const damage=faults[side]=side===0?hills[0]:new Uint32Array(524288)
   for(let j=0;j<512;j++){
    const row=(side===2?511-j:j)<<10
    for(let i=0;i<1024;i++){
     const ix=(j<<10)+i
     const x=((side===2?1023-i:i)+side*253)&1023
     const shell=hills[side][ix]
     wall[ix]=binary[row+x]
     const mask=((side===2||side===3)&&j>33||side===1&&j>115)
     damage[ix]=(mask&&blue[row+((x+87)&1023)])||shell
    }
    if(j===255)yield
   }
   yield
  }
  // Bank ids are looked up once per projected scan depth.
  cache.push(...profiles,...hills,...faults)
  items=sprites()
  yield
  resize()
 }
 let work=warm()
 function prepare(){
  if(work&&work.next().done)work=null
  return !work
 }
 // The velocity changes as the sky opens and the archive fails.
 function advance(t,reduced){
   return reduced?t*.47+(t<.69?0:t<3.36?2.55:7.6):
    t*2.52+.71*ease(.68,1.22,t)-.58*ease(1.7,2.6,t)+.58*ease(3,3.8,t)
 }
 function paint(t,reduced){
  const round=1-ease(.16,.585,t),phase=floor(512*advance(t,reduced))
  if(round>0){
   for(let i=0;i<1024;i++){
    const a=i/512-1
    bend[i]=-374*log2(1+a*a)*round
    arc[i]=(atan(a)*2048/PI+512-i)*round
   }
   for(let i=0;i<dst.length;i++){
    const p=coords[i],s=p>>>10,u=p&1023,y=radii[i]
    const q=phase+depths[y]+bend[u]
    const x=(u+arc[u]+floor(round*(q*.165+t*201)))&1023
    dst[i]=profiles[s][((q&511)<<10)+x]
   }
  }else{
   const xp=t>=.665?3:80,damage=t>=3.22?10:80
   for(let i=0;i<depths.length;i++){
    const q=phase+depths[i],sector=q>>9
    const material=sector>=damage?8:sector>=xp&&sector&1?4:0
    rows[i]=(material<<19)|((q&511)<<10)
   }
   for(let i=0;i<dst.length;i++){
    const p=coords[i],row=rows[radii[i]]
    dst[i]=cache[(row>>>19)+(p>>>10)][(row&0x7ffff)+(p&1023)]
   }
  }
  bits.putImageData(frame,0,0)
 }
 // Plate edges are projected with the same lens law as the projected
 // texels. Each ring has a dark underside and catches the next room's light.
 function gates(t,m,reduced,hole){
  const pos=advance(t,reduced),reach=1.05*Math.max(ww,hh)
  const amount=ease(.37,.81,t)*(1-ease(4.17,4.58,t))
  if(amount<=0)return
  c.save()
  const line=(r,width,color)=>{
   c.strokeStyle=color;c.lineWidth=width
   c.strokeRect(-r,-r,r*2,r*2)
  }
  for(let n=Math.max(0,Math.floor(pos-3));n<pos+5;n++){
   const d=.5*m*2**((pos-n)/speed)
   if(d<hole||d>reach)continue
   const h=d*.025,error=t>=3.22&&n>=11
   const q=error?'#a1deff':n>=3&&t>=.66?'#bcf9ff':'#8dffc1'
   c.globalAlpha=amount*ease(hole,hole*1.35,d)*.91
   line(d,h,'#03081ad0')
   line(d+.7*h,max(.72,d*.004),q+'ae')
   line(d-.94*h,max(.65,d*.003),q+'4e')
   if(d<m*.21)continue
   // The brief flicker on the corner clips runs against the flight.
   const pulse=reduced?0:.5+.5*cos(t*11-n*2.35)
   c.globalAlpha*=.47+.47*pulse
   c.strokeStyle=q;c.lineWidth=max(.9,d*.007)
   c.beginPath()
   for(let i of [-1,1])for(let j of [-1,1]){
    c.moveTo(i*d*.938,j*d);c.lineTo(i*d,j*d);c.lineTo(i*d,j*d*.938)
   }
   c.stroke()
   if(!reduced&&n>=3&&(n&1)){
    const x=-d*.68,y=-d
    c.fillStyle='#e2f5ff';c.globalAlpha*=.6
    c.fillRect(x-d*.37,y-1,d*.74,1.7)
    c.drawImage(sun,x-d*.46,y-d*.37,d*.92,d*.74)
   }
  }
  c.restore()
 }
 // Thin trails are particles in front of the projecting code wall. Their
 // head and tail follow slightly different depths to suggest shutter blur.
 function streams(t,m,reduced,hole){
  if(reduced)return
  const p=ease(.068,.39,t)*(1-ease(4.16,4.48,t))
  if(!p)return
  c.save()
  c.globalAlpha=.73*p
  const pos=advance(t,false)
  for(let i=0;i<3;i++){
   c.strokeStyle=(t<3.41?['#7dfbad80','#60dffa9a','#c5ffe1ad']:['#7c7bed55','#97bcff83','#ffdfdfc3'])[i]
   c.lineWidth=m*(.00087+.00044*i)
   c.beginPath()
   for(let j=i;j<76;j+=3){
    const seed=streaks[j]
    const age=(pos*seed.rate+seed.d)%1
    const radius=hole*1.18*Math.exp(2.83*age),span=radius*seed.span
    const x=radius*seed.x,y=radius*seed.y
    c.moveTo(x,y);c.lineTo(x+seed.x*span,y+seed.y*span)
   }
   c.stroke()
  }
  c.restore()
 }
 // Shards lift off the sides at the instant a corrupted page is read.
 // Project four corners independently so the cut-outs recede in depth.
 function shatter(t,m,reduced,hole){
  if(reduced||t<3.32||t>4.61)return
  const arrival=ease(3.32,3.54,t)*(1-ease(4.16,4.61,t))
  c.save()
  for(const g of shards){
   const f=t-g.birth
   if(f<0||f>.96)continue
   const d=m*.17*Math.exp(f*2.14),x=d*g.x,y=d*g.y
   if(max(abs(x),abs(y))<hole*1.11||abs(x)>ww*.62||abs(y)>hh*.62)continue
   const h=d*g.h,w=d*g.w,roll=g.rot*f,a=roll*.5+g.a
   const u=w*cos(a),v=w*sin(a),k=h*cos(roll)
   c.save();c.translate(x,y)
   c.globalAlpha=arrival*ease(0,.1,f)*(1-ease(.76,.96,f))
   c.transform(u,v,-k*sin(a),k*cos(a),0,0)
   fill(c,'#060724bc',-.39,-.37,1,1)
   fill(c,g.ink,-.5,-.5,1,1);fill(c,'#bee9ff',-.5,-.5,1,.047)
   if(g.w>.07){
    fill(c,'#b1daff',-.4,-.17,.73,.079);fill(c,'#90a1f7',-.4,.04,.48,.079)
   }
   c.restore()
  }
  c.restore()
 }
 function fall(t,small,hole,reduced){
  if(reduced)return
  c.save();c.imageSmoothingEnabled=false
  for(const a of objects){
   const q=t-a.birth
   if(q<0||q>1.68)continue
   const d=small*.066*Math.exp(q*a.speed)
   if(d<hole*1.12||d>max(ww,hh)*.8)continue
   const rad=a.azimuth+a.drift*q
   const x=cos(rad)*d,y=sin(rad)*d
   const size=d*a.size*(a.large?.149:.033)
   c.save();c.translate(x,y)
   c.globalAlpha=.89*ease(hole*1.1,hole*1.74,d)
   c.rotate(rad+a.spin*q)
   c.scale(1,.17+.83*abs(cos(q*5.7+a.azimuth)))
   if(a.large)c.drawImage(items[a.kind],-size*.5,-size*.5,size,size)
   else fill(c,a.kind%2?'#cddce8':'#50be92',-size*.5,-size*.5,size,size*.56)
   c.restore()
  }
  c.restore()
 }
 function draw(time,reduced=false){
  while(work)prepare()
  if(ww!==canvas.width||hh!==canvas.height)resize()
  const t=min(4.7,max(0,time)),m=min(ww,hh)
  const round=1-ease(.2,.52,t)
  const border=ease(3.21,3.69,t)
  const hole=m*(.061+.056*(1-ease(0,.27,t))+.02*ease(1.34,2.1,t)+.052*ease(3,3.74,t)+.108*ease(3.73,4.4,t))/(1-.90*ease(4.31,4.75,t)**2)
  const angle=reduced?0:.079*sin(t*4.66)+.061*sin(t*2.56+1.53)+.013*sin(t*9)*ease(3.24,4.41,t)
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
  c.imageSmoothingEnabled=true;c.translate(ww*.5,hh*.5)
  if(t>=4.69){
   fill(c,'#000',-ww*.5,-hh*.5,ww,hh);c.restore();return
  }
  paint(t,reduced)
  c.save();c.rotate(angle)
  const w=bits.canvas.width/zoom,h=bits.canvas.height/zoom
  c.drawImage(bits.canvas,-w/2,-h/2,w,h)
  gates(t,m,reduced,hole)
  streams(t,m,reduced,hole)
  shatter(t,m,reduced,hole)
  const glow=c.createRadialGradient(0,0,hole*.8,0,0,hole+min(m*.27,hole*2.1))
  glow.addColorStop(0,border?'#010613e7':'#04aa72c2')
  glow.addColorStop(.43,border?'#0109194a':'#00885941')
  glow.addColorStop(1,'#00000000')
  const radius=hole+min(m*.27,hole*2.1)
  fill(c,glow,-radius,-radius,2*radius,2*radius)
  if(border){
   c.globalAlpha=border
   const response=reduced?0:Math.pow(max(0,cos(18*t-1)),4)
   if(response>.025){
    for(let i=0;i<4;i++){
     c.save();c.rotate(i*PI*.5)
     c.globalAlpha=border*.5*response
     c.drawImage(sun,-hole*1.95,-hole*1.33,hole*3.9,hole*.56)
     c.restore()
    }
   }
   for(const [k,col] of [[1.077,'#020621'],[1.059,'#82bcfa'],[1.039,'#05175d'],[1.013,'#527cbe']])
    fill(c,col,-hole*k,-hole*k,hole*2*k,hole*2*k)
   c.globalAlpha=1
  }
  if(round){
   const h=hole,a=h*(1-round),b=a+h*round*.5523
   c.beginPath();c.moveTo(-a,-h)
   c.lineTo(a,-h);c.bezierCurveTo(b,-h,h,-b,h,-a)
   c.lineTo(h,a);c.bezierCurveTo(h,b,b,h,a,h)
   c.lineTo(-a,h);c.bezierCurveTo(-b,h,-h,b,-h,a)
   c.lineTo(-h,-a);c.bezierCurveTo(-h,-b,-b,-h,-a,-h)
   c.fillStyle='#000';c.fill()
  }else fill(c,'#000',-hole,-hole,2*hole,2*hole)
  fall(t,m,hole,reduced)
  c.restore()
  fill(c,shade,-ww*.5,-hh*.5,ww,hh)
  const dim=.84*ease(.42,.57,t)*(1-ease(.635,.82,t))+.65*ease(3.07,3.21,t)*(1-ease(3.23,3.55,t))
  c.globalAlpha=max(reduced?0:dim,ease(4.56,4.69,t))
  if(c.globalAlpha>0)fill(c,'#000',-ww*.5,-hh*.5,ww,hh)
  c.restore()
 }
 draw.prepare=prepare
 return draw
}
