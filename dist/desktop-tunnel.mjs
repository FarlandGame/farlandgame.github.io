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
 ['FARLAND_GAME','NULL','0101 1001','BOOT SECTOR','THE OTHER SIDE','KEEP LOOKING','DEC 16','F L O W E R','YOU ARE HERE','HIDDEN FILE','PRESS ANY KEY','ROOT','01100100','ARCHIVE','CTRL + Z']
 if(blue){
  // Window fragments break the flat blue into missing blocks and torn lines.
  for(let i=0;i<34;i++){
   const x=floor(r()*34)*32,y=floor(r()*18)*32
   fill(c,i%4?'#060ca2':'#1317bd',x,y,32*(2+floor(8*r())),32*(1+floor(4*r())))
   fill(c,'#373ad4',x,y,98,1.3)
  }
  for(let i=0;i<126;i++)fill(c,i%2?'#070984':'#1418aded',floor(r()*64)*16,floor(r()*32)*16,r()*46+6,3+r()*7)
 }else fill(c,'#000806',0,0,1024,512)
 c.font='bold 29px monospace';c.textBaseline='top'
 for(let y=0;y<15;y++){
  const bright=r(),x0=floor(r()*27),label=labels[floor(r()*labels.length)]
  for(let x=0;x<48;x++){
   const tag=x>=x0&&x<x0+label.length
   if(blue&&!tag&&r()<.62)continue
   const ch=tag?label[x-x0]:(r()<.5?'0':'1')
   c.fillStyle=blue?(tag?'#fafcff':'#819aff'):tag?(y%4?'#4bffb4':'#caffea'):(r()<.08?'#a1f4c8':'#39ff90')
   c.globalAlpha=blue?1:tag?.62+.38*bright:.18+.64*bright*r()+r()*.28
   c.fillText(ch,1+x*21.33,y*34.13)
  }
  if(y%8===7)yield
 }
 c.globalAlpha=1
 if(!blue){
  // Print a second, reduced atlas for distant walls to suppress shimmering.
  const mini=surface(256,128)
  mini.imageSmoothingQuality='high';mini.drawImage(c.canvas,0,0,256,128)
  return [map(c),map(mini)]
 }
 const fragments=map(c)
 for(let i=0;i<fragments.length;i++)fragments[i]=fragments[i]>>>24<96?0:fragments[i]|0xff000000
 return fragments
}

// A small desktop landscape from seeded value noise. Clouds, distant fields
// and close blades of grass use independent spatial frequencies.
function* hillside(){
 const n=768,r=dice(8009),noise=new Float32Array(65536)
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
   const far=.542+.03*sin(5*u-.9)+.021*sin(14*u-.5)+.003*sample(u*99,4)
   const ridge=.59+.05*sin(5.3*u-.8)-.01*cos(u*9)
   let R,G,B
   if(v<far){
    const a=sample(u*4.5,2+v*8),b=sample(u*11+45,v*19),d=sample(u*24,v*40)
    const w=a*.47+b*.29+d*.13+sample(u*54,v*88)*.073+sample(u*124,v*167)*.037
    const cloud=ease(.558-v*.13,.68-v*.16,w),veil=ease(.26,.65,w)*.16
    const tint=251-42*ease(.62,.85,w)-14*b
    const haze=ease(.12,.59,v),q=cloud+veil*(1-cloud)
    R=(43+110*haze)*(1-q)+tint*q
    G=(107+85*haze)*(1-q)+(tint+4)*q
    B=(218+22*haze)*(1-q)+(tint+15)*q
   }else if(v<ridge){
    const m=sample(u*21,v*41)*29+12*r()
    R=63+m;G=90+m;B=69+m
   }else{
    const g=sample(u*6,v*17),d=sample(u*28,v*98)
    const light=1-.33*ease(.55,.93,v)+.27*g-.16*ease(.36,.86,d)
    const grass=(r()-.47)*(14+58*(v-.57))+6*sample(u*189,v*251)
    const path=ease(.48,.75,v)*ease(.025,.002,abs(v-.836-.073*sin(u*5.7)))
    R=107*light+grass-12*path;G=157*light+grass-17*path;B=30*light+grass*.53+12*g
   }
   rgb[ptr]=R;rgb[ptr+1]=G;rgb[ptr+2]=B;rgb[ptr+3]=255
  }
  if((y&31)===31)yield
 }
 const walls=[]
 for(let side=0;side<4;side++){
  const strip=new Uint32Array(512*1024),pixels=new Uint8ClampedArray(strip.buffer)
  const luma=[1.06,.87,.94,.78][side]
  for(let y=0;y<512;y++){
   const k=y/512,half=383*(1-.18*k),front=383*(1-.65*k)
   const light=luma*(1-.27*k*k-.12*ease(.88,1,k))
   for(let x=0;x<1024;x++){
    const along=(x/512-1)*half
    const u=side===0?along:side===1?front:side===2?-along:-front
    const v=side===0?-front:side===1?along:side===2?front:-along
    const off=(floor(384+v)*n+floor(384+u))*4,to=((y<<10)+x)*4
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
 let binary,mini,blue,hills,items,frame,dst,coords,radii,depths,shade,ww,hh,unit,zoom
 const bend=new Int16Array(1024),arc=new Int16Array(1024)
 const objects=Array.from({length:50},(_,i)=>({
  birth:.22+i*.069+r()*.08,azimuth:i*2.399+r()*.65,spin:3+r()*6,
  drift:r()-.45,speed:1.75+r()*1.25,large:i%3===0,size:.55+r()*.78,kind:floor(r()*5)
 }))
 function resize(){
  ww=canvas.width;hh=canvas.height
  const w=ww+.131*hh,h=hh+.131*ww
  zoom=min(1,sqrt(599000/(w*h)))
  const X=Math.ceil(w*zoom*.5),Y=Math.ceil(h*zoom*.5),W=X*2,H=Y*2
  bits.canvas.width=W;bits.canvas.height=H
  unit=min(ww,hh)*zoom
  frame=bits.createImageData(W,H);dst=new Uint32Array(frame.data.buffer)
  coords=new Uint16Array(W*H);radii=new Uint16Array(W*H)
  depths=new Int16Array(max(X,Y))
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
  ;[binary,mini]=yield* terminal(false)
  yield
  blue=yield* terminal(true)
  yield
  hills=yield* hillside()
  items=sprites()
  yield
  resize()
 }
 let work=warm()
 function prepare(){
  if(work&&work.next().done)work=null
  return !work
 }
 function paint(t,reduced){
  const round=1-ease(.17,.61,t),phase=floor(512*(reduced?t*.47+(t<.69?0:t<3.36?2.55:7.6):t*2.52))
  const low=.22*unit
  const xpStart=t>=.68?3:80
  const damage=t>=3.29?9:80
  if(round>0){
   for(let i=0;i<1024;i++){
    const a=i/512-1
    bend[i]=-374*log2(1+a*a)*round
    arc[i]=(atan(a)*2048/PI+512-i)*round
   }
  }
  // Along the optical axis one material occupies a constant log-depth.
  // Its projected glyphs grow with distance from the vanishing point.
  for(let i=0;i<dst.length;i++){
   const p=coords[i],s=p>>>10,u=p&1023,y=radii[i]
   const q=phase+depths[y]+(round>0?bend[u]:0)
   const sector=q>>9,v=q&511
   if(sector>=xpStart&&(sector&1||sector>=damage)){
    const row=sector>=damage?min(511,(q-4608)>>1):v
    const index=(row<<10)|u
    const fault=sector>=damage&&(s===3||s===2&&sector&1||s===1&&sector>9)
    const col=(s===2?1023-u:u)+sector*81+s*237
    const crack=fault?blue[((s===2?511-v:v)<<10)|(col&1023)]:0
    dst[i]=crack||hills[s][index]
   }else{
    const along=u+(round>0?arc[u]+floor(round*(q*.165+t*201)):0)
    const x=((s===2?1023-along:along)+s*253+sector*96)&1023
    const row=s===2?511-v:v
    dst[i]=y<low?mini[((row>>2)<<8)|(x>>2)]:binary[(row<<10)|x]
   }
  }
  bits.putImageData(frame,0,0)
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
   const size=d*a.size*(a.large?.125:.025)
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
  const angle=reduced?0:.048*sin(t*4.66)+.039*sin(t*2.56+1.53)
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'
  c.imageSmoothingEnabled=true;c.translate(ww*.5,hh*.5)
  if(t>=4.69){
   fill(c,'#000',-ww*.5,-hh*.5,ww,hh);c.restore();return
  }
  paint(t,reduced)
  c.save();c.rotate(angle)
  const w=bits.canvas.width/zoom,h=bits.canvas.height/zoom
  c.drawImage(bits.canvas,-w/2,-h/2,w,h)
  const glow=c.createRadialGradient(0,0,hole*.8,0,0,hole+min(m*.27,hole*2.1))
  glow.addColorStop(0,border?'#010613e7':'#04aa72c2')
  glow.addColorStop(.43,border?'#0109194a':'#00885941')
  glow.addColorStop(1,'#00000000')
  fill(c,glow,-w*.5,-h*.5,w,h)
  if(border){
   c.globalAlpha=border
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
  const dim=.76*ease(.42,.57,t)*(1-ease(.57,.82,t))+.67*ease(3.17,3.38,t)*(1-ease(3.38,3.63,t))
  c.globalAlpha=max(reduced?0:dim,ease(4.56,4.69,t))
  fill(c,'#000',-ww*.5,-hh*.5,ww,hh)
  c.restore()
 }
 draw.prepare=prepare
 return draw
}
