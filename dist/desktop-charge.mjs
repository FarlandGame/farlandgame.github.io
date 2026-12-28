const {abs,max,min,sqrt,atan2,sin,cos,PI,floor,exp,hypot}=Math, TAU=2*PI
const limit=n=>max(0,min(1,n))
const ease=(a,b,t)=>{const q=limit((t-a)/(b-a));return q*q*(3-2*q)}
function seed(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}
function plate(size){
 const el=document.createElement('canvas');el.width=el.height=size;return el.getContext('2d')
}
function path(c,...p){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function pen(c,col,b){c.strokeStyle=col;c.lineWidth=b;c.stroke()}
function shape(c,col,...p){path(c,...p);c.closePath();c.fillStyle=col;c.fill()}
function ramp(c,x,y,u,v,...inks){
 const l=c.createLinearGradient(x,y,u,v)
 for(let j=0;j<inks.length;j++)l.addColorStop(j/(inks.length-1),inks[j])
 return l
}
function halo(c,x,y,w,h,k){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function* plume(c){
 const size=c.canvas.width,img=c.createImageData(size,size),q=img.data
 const r=seed(1782),map=Float32Array.from({length:16384},()=>r())
 function field(x,y){
  const i=floor(x),j=floor(y),dx=ease(0,1,x-i),dy=ease(0,1,y-j)
  const k=(j&127)*128,l=((j+1)&127)*128,u=i&127,v=(i+1)&127
  return ((1-dx)*map[k+u]+dx*map[k+v])*(1-dy)+((1-dx)*map[l+u]+dx*map[l+v])*dy
 }
 for(let j=0;j<size;j++){
  for(let i=0;i<size;i++){
   const x=(i+.5)/size*2-1,y=(j+.5)/size*2-1
   const rad=sqrt(x*x+y*y)
   if(rad>1)continue
   const a=field(3*x,3*y),b=field(10+x*4.7,7+y*4.7)
   let f=0,g=1.01,u=5.4*x+a,v=5.4*y+b
   for(let n=0;n<6;n++){
    f+=abs(.5-field(u,v))*g
    const m=u*1.84-v*.87;v=u*.87+v*1.84;u=m;g*=.57
   }
   const density=1.15-rad-.48*f+.3*(a-.5)+.46*(b-.5)
   const heat=ease(.056,.87,density)
   const k=(j*size+i)*4
   q[k]=22+285*ease(0,.42,heat);q[k+1]=12+264*heat**1.65;q[k+2]=15+239*heat**3.9
   q[k+3]=255*ease(-.09,.2,density)*ease(1,.72,rad)
  }
  if(j%6===5)yield
 }
 c.putImageData(img,0,0)
}
// Growing lobes of turbulent smoke. The dark outer edge reaches the copper
// reflections in the glass just as the electron beam collapses.
function blast(c,img,d,t,quiet,sparse,fog){
 const span=quiet?.48:.355
 const p=limit(t/span),radius=d*(.12+(quiet?.37:.88)*(1-(1-p)**3))
 const fade=1-ease(.24,.68,t),r=seed(563)
 c.save()
 c.globalAlpha=fade*(quiet?.53:1)
 // Compact the billowing layers into one smoke plate. Blending ten
 // overlapping layers directly over a large canvas stalls software GPUs.
 const m=fog.canvas.width/2
 fog.clearRect(0,0,m*2,m*2)
 fog.save();fog.translate(m,m)
 fog.scale(m/(radius*1.28),m/(radius*1.28))
 for(let i=0;i<(sparse?6:10);i++){
  const a=TAU*i/(sparse?6:10)
  const len=radius*(.34+.19*r()),s=radius*(.44+r()*.29)
  fog.save();fog.translate(cos(a)*len,sin(a)*len);fog.rotate(a+(r()-.5)*p*1.62)
  fog.drawImage(img,-s,-s,s*2,s*2);fog.restore()
 }
 fog.drawImage(img,-radius*.72,-radius*.73,1.44*radius,1.44*radius)
 fog.restore()
 c.drawImage(fog.canvas,-radius*1.28,-radius*1.28,2.56*radius,2.56*radius)
 if(!quiet){
  c.globalCompositeOperation='lighter';c.globalAlpha=fade*(1-.69*p)
  halo(c,0,0,radius*1.26,radius,'#fd5514')
  halo(c,0,0,radius*.8,radius*.72,'#fff3ad')
  halo(c,0,0,d*1.4,d*.045,'#fff7d0')
  for(let i=0;i<(sparse?66:133);i++){
   const a=TAU*r(),x=cos(a),y=sin(a),k=d*(.17+(1-exp(-t*6))*(.39+1.45*r()))
   const size=d*(.01+.27*r()**2)*(1-.7*p)
   path(c,x*(k-size),y*(k-size),x*k,y*k)
   pen(c,i%3?'#ffc452':'#fff3b6',d*(.0007+.003*r()**4))
  }
 }
 c.restore()
}

// The case rotates about its long axis, not in the screen plane. Store the
// curved surface coordinates and stationary strip lights just once. Only
// the material passes under those lights while the grenade rolls.
const R=106,W=324,H=216,U=320,V=1024,C=.934,S=sqrt(1-C*C)
const profile=[
 [-1.39,.51],[-1.37,.57],[-1.31,.62],[-1.29,.65],[-1.24,.65],
 [-1.19,.73],[-1.11,.82],[-.98,.9],[-.84,.96],[-.65,.995],[-.51,1],
 [.42,1],[.59,.979],[.7,.95],[.85,.88],[1.02,.75],[1.13,.59],
 [1.14,.49],[1.18,.49],[1.195,.55],[1.25,.55],[1.28,.46],[1.31,.43],
 [1.32,.4],[1.37,.4],[1.4,.32],[1.53,.32],[1.54,.37],[1.64,.37],
 [1.67,.28],[1.68,.16],[1.70,.14],[1.71,0]
]
// ARGB canvas texture: stonewashed enamel, edge wear, a recessed emitter
// and a small hand-stencilled F on a smooth inset in the middle band.
function* wrapping(){
 const a=plate(1);a.canvas.width=U;a.canvas.height=V
 const rnd=seed(1741)
 a.fillStyle='#495562';a.fillRect(0,0,U,V)
 for(let j=-1;j<=12;j++){
  const cy=(j+.5)*V/12
  a.fillStyle=j%3?'#161d28':'#121720';a.fillRect(52,cy-38,201,76)
  a.fillStyle='#04060b';a.fillRect(70,cy-39,152,78)
  const xs=[52,77,111,158,195,225,250]
  for(let k=0;k<6;k++){
   const l=xs[k]+2,r=xs[k+1]-1
   const amber=k===4
   const m=k===2&&j===0
   const b=cy-36,h=72
   a.beginPath();a.roundRect(l,b,r-l,h,4)
   a.fillStyle=amber?'#b07c35':m?'#131821':j%3?'#36404c':'#313b46';a.fill()
   a.strokeStyle=amber?'#efb663':'#53616d';a.lineWidth=1.3;a.stroke()
   a.fillStyle='#c5e6f367';a.fillRect(l+2,b+1,r-l-4,1.6)
   a.fillStyle='#080c13b9';a.fillRect(l+2,b+h-3,r-l-4,2)
   if(amber){
    a.fillStyle='#231f24';a.fillRect(l+2,b+13,r-l-4,43)
    a.fillStyle='#ad874e';a.fillRect(l+3,b+17,r-l-6,2)
    a.fillStyle='#ff9233';a.fillRect(l+3,b+26,r-l-6,16)
    a.fillStyle='#fff4a5';a.fillRect(l+3,b+29,r-l-6,7)
   }else if(k===0||k===5){
    for(let y=b+8;y<b+65;y+=8){
     a.fillStyle='#040914';a.fillRect(l+3,y,r-l-5,3)
     a.fillStyle='#768b91';a.fillRect(l+3,y+2,r-l-5,1)
    }
   }
   if(m){
    shape(a,'#dfdae0',l+9,cy-17,l+32,cy-17,l+32,cy-10,l+17,cy-10,l+17,cy-4,l+29,cy-4,l+29,cy+3,l+17,cy+3,l+17,cy+16,l+9,cy+16)
    for(const y of [-27,26])for(const x of [5,35]){
     a.fillStyle='#95a3b8';a.fillRect(l+x,cy+y,2,3)
    }
   }
  }
  for(let i=0;i<380;i++){
   const x=50+rnd()*197,y=cy-35+rnd()*70
   a.fillStyle=i%3?'#100f1688':'#d9e4dc5c'
   a.fillRect(x,y,.5+rnd()**4*3,.5+rnd())
  }
  yield
 }
 return a.getImageData(0,0,U,V).data
}
function metalHull(){
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d')
 const im=c.createImageData(W,H),out=im.data,rand=seed(14031)
 const coord=new Int32Array(W*H),lit=new Uint8ClampedArray(W*H*4),glow=new Uint8Array(W*H)
 let skin
 const tx=u=>157+u*R*C
 function* init(){
  skin=yield* wrapping()
  for(let j=0;j<H;j++){
   const y=(j+.5-H/2)/R
   // Intersect a scan line with the front of each conical section.
   for(let n=0;n<profile.length-1;n++){
    const [u0,r0]=profile[n],[u1,r1]=profile[n+1]
    if(abs(y)>=max(r0,r1))continue
    const steps=1+floor((u1-u0)*95+abs(r1-r0)*57)
    const slope=(r1-r0)/(u1-u0),norm=1/sqrt(1+slope*slope)
    let prev=-1
    for(let i=0;i<=steps;i++){
     const q=i/steps,r=r0+(r1-r0)*q,u=u0+q*(u1-u0)
     if(abs(y)>=r)continue
     const z=sqrt(r*r-y*y),a=atan2(y,z),screen=tx(u)-z*S*R
     const nx=(-slope*C-S*z/r)*norm,ny=(y/r)*norm,nz=(-slope*S+C*z/r)*norm
     if(nz<=-.01)continue
     const overhead=limit(.45-.81*ny+.18*nz-.25*nx)
     const window=limit(-.53*nx-.61*ny+.587*nz)**22
     const blue=limit(-.82*nx-.51*ny+.255*nz)**9
     const strip=limit(1-abs(ny+.42*nz+.15*nx)*19)
     const edge=limit(nx*.83-ny*.42+nz*.37)**11
     const floorLight=limit(ny*.86+nz*.48)**11
     const edgeTint=limit(1-nz)**3
     const up=u>1.15||u< -1.22,band=up&&n%3!==1
     const value=up?(band?.65:.08):.58
     const index=floor(screen)
     for(let x=prev<0?index:prev+1;x<=index;x++){
      if(x<0||x>=W)continue
      const p=j*W+x,k=p*4
      coord[p]=(floor((a/TAU+1/24)*V)*U+floor(136+u*98))
      const grain=rand(),speck=grain**25*13+grain*6
      const steel=value*(.29+.7*overhead)
      const shine=(window*66+strip*31+blue*54+edgeTint*94)*steel
      const warm=(81*edge+20*floorLight)*value
      lit[k]=speck+shine*1.04+warm
      lit[k+1]=speck+shine*1.3+warm*.35
      lit[k+2]=speck+shine*1.53+warm*.19
      lit[k+3]=255*steel
      if(u>.64&&u<.92)glow[p]=250
      out[k+3]=255
     }
     prev=index
    }
   }
   // A faint cold edge along the silhouette keeps the prop grounded in haze.
   if(j%4===3)yield
  }
 }
 function roll(theta,pulse){
  const delta=-floor(theta/TAU*V)*U
  for(let p=0,k=0;p<coord.length;p++,k+=4){
   if(!out[k+3])continue
   const src=((coord[p]+delta+U*V*48)%(U*V))*4
   const base=lit[k+3]/188
   const isHot=glow[p]&&skin[src]>=215&&skin[src+2]<180
   const b=isHot?(.57+1.09*pulse):base
   out[k]=lit[k]+skin[src]*b+(isHot?40:0)
   out[k+1]=lit[k+1]+skin[src+1]*b
   out[k+2]=lit[k+2]+skin[src+2]*b
  }
  c.putImageData(im,0,0)
 }
 return {canvas,roll,init}
}
function loop(c,t,a,near){
 // A loose wire loop swings after each knock, outside the rotating shell.
 const tilt=a+.45*sin(2.6*a+7*t)*limit((8-t)*2),z=cos(tilt)
 if((z>0)!==near)return
 c.save();c.translate(1.51,.21*sin(tilt))
 const ink=ramp(c,-.3,-.44,.3,.37,'#151018','#a2acb6','#152638','#030813','#f39155')
 c.beginPath();c.ellipse(.245,.04,.30,.105+.157*abs(z),-.15+.53*sin(tilt),0,TAU)
 pen(c,'#040914',.065);pen(c,ink,.039)
 c.restore()
}
function brace(c,a,front){
 const rot=a-1.18,z=cos(rot),d=sin(rot)
 if((z>0)!==front)return
 const h=1.07*d,u=1.45-S*.41*z,end=.36-S*z
 const metal=ramp(c,.25,h-.18,.23,h+.22,'#17263a','#7596af','#182634','#030611')
 shape(c,metal,u+.15,.27*d,u+.17,.54*d,u-.41,h,end,h*1.024,end-.021,h*.955,u-.45,h*.91,u,.45*d,u,.27*d)
 pen(c,'#050a12',.022)
 path(c,u+.16,.54*d,u-.42,h,end,h*1.024);pen(c,front?'#8aa3ba':'#334452',.014)
 c.beginPath();c.arc(u+.09,.35*d,.065,0,TAU);c.fillStyle='#0c1117';c.fill();pen(c,'#a8bac2',.012)
}
const hops=[[3.95,4.38,2.25],[4.38,4.79,1.03],[4.79,5.08,.43],[5.08,5.26,.16],
 [5.88,5.96,.12],[6.46,6.57,.102],[7.025,7.13,.071],[7.47,7.54,.042],[7.82,7.87,.018]]
function motion(t){
 const p=limit((t-3.95)/3.97),rest=limit((t-7.44)/.5),rem=1-p
 const distance=11.6*rem**2.25
 const size=1/(1+distance)
 // A small deflection at the far doorway grows in projection as the
 // rolling body approaches, then eases back onto the camera axis.
 const side=.115*sin(p*8.2+1.77)*(.043+.957*ease(0,.345,p))*(1-ease(.66,.978,p))
 let hop=0,kick=0
 for(const [a,b,h] of hops){
  if(t>=a&&t<=b){
   const f=(t-a)/(b-a);hop=4*h*f*(1-f)
  }
  if(t>b&&t<b+.21)kick-=h*.063*sin((t-b)*27)*exp(-12*(t-b))
 }
 const pitch=-.14-distance*4.43+.16*sin(rest*8)*sin(PI*rest)+kick
 const roll=.105+.11*sin(t*5.6)*(1-p)+.09*sin(pitch*1.4)*rem+kick
 return {hop,side,size,pitch,roll}
}
export function makeCharge(){
 const subject=metalHull(),fire=plate(204),fog=plate(442)
 const sprite=plate(450);sprite.canvas.height=300
 function* bake(){yield* subject.init();yield* plume(fire)}
 let job=bake()
 function prepare(t){
  if(!job||t<.52)return
  const end=performance.now()+(t<3?.86:1.75)
  do{if(job.next().done)job=null}while(job&&(t>=3.95||performance.now()<end))
 }
 function draw(c,w,h,t,quiet){
  if(t<3.95)return
  prepare(t)
  const d=min(w,h),sparse=d<490
  const center=h*.57+d*.10
  c.save()
  if(t>=8.44){
   c.translate(w*.5,center)
   blast(c,fire.canvas,d,t-8.44,quiet,sparse,fog)
   c.restore();return
  }
  const fired=ease(8.09,8.22,t)*(1-ease(8.22,8.31,t))*.43+ease(8.26,8.44,t)
  const {hop,side,size,pitch,roll}=motion(t)
  const r=d*.144*size,air=quiet?0:hop
  const x=w*.5+d*side*(quiet?.26:1)
  const floorY=h*.553+(center+.14*d-h*.553)*size
  const y=floorY-r*(.975+air)
  subject.roll(pitch,fired)
  const s=sprite;s.clearRect(0,0,450,300);s.save()
  s.translate(204,150);s.scale(R,R);s.rotate(roll)
  loop(s,t,pitch-.28,false);brace(s,pitch,false)
  s.drawImage(subject.canvas,-157/R,-H/2/R,W/R,H/R)
  brace(s,pitch,true);loop(s,t,pitch-.28,true)
  s.restore()
  c.globalAlpha=ease(3.95,4.12,t)
  const base=c.globalAlpha
  c.translate(x,floorY)
  const sx=-204/R*r,sy=-150/R*r,sw=450/R*r,sh=300/R*r
  c.save();c.scale(1,-.73)
  c.globalAlpha=base*.33;const top=sy-r*(1+air)
  // Break up projected highlights in the thin layer of water on the tiles.
  for(let i=0;i<13;i++){
   const y0=i*22
   c.globalAlpha=base*(.06+.29*i/13)
   c.drawImage(s.canvas,0,y0,450,20,sx+sin(y0*49.2+t)*r*.049,top+sh*y0/300,sw,sh*20/300)
  }
  c.restore()
  const heat=.2+.8*fired
  halo(c,0,0,r*2.37,r*.50,'#000006d0')
  halo(c,-r*.22,r*.035,r*1.69,r*(.29+air*.3),'#000004f0')
  if(air<.16)halo(c,-r*.19,-r*.04,r*1.26,r*.105,'#000001fc')
  c.save();c.globalCompositeOperation='lighter'
  c.globalAlpha=base*(.6+heat*.4)
  halo(c,.54*r,.56*r,.25*r,1.1*r,'#f5680f5b')
  halo(c,.5*r,.15*r,.77*r,.29*r,'#f45a1546')
  c.restore()
  c.translate(0,y-floorY)
  c.drawImage(s.canvas,sx,sy,sw,sh)
  c.globalCompositeOperation='lighter'
  halo(c,-.41*r,-.73*r,r*1.22,r*.39,'#428aea35')
  const spotY=(sin(pitch*12)*.13+.05)*r
  halo(c,.43*r,spotY,r*(.42+heat),r*(.78+heat),'#ff540f78')
  if(fired>.005){
   c.globalAlpha=base*fired
   halo(c,.43*r,spotY,r*3.4,r*.032,'#ffb22b')
   halo(c,.43*r,spotY,r*.49,r*.67,'#ff9627e9')
   halo(c,.43*r,spotY,r*6.3,r*4.3,'#fd48047c')
  }
  c.restore()
 }
 return {prepare,draw}
}
