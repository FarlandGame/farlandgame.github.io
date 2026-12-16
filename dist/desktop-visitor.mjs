// Head insert and articulated full-body mesh share a camera and lighting rig.
import {height,chassisRow,chassisMesh,actuate} from './desktop-chassis.mjs?v=25.1'
import {yoke} from './desktop-yoke.mjs?v=23'
import {makeHarness} from './desktop-harness.mjs?v=24'
const {min,max,sqrt,cos,sin,abs,exp,floor,ceil,hypot,PI}=Math
const clip=x=>max(0,min(1,x))
function ease(a,b,x){const v=clip((x-a)/(b-a));return v*v*(3-2*v)}
function surface(w,h){
 const v=document.createElement('canvas')
 v.width=w;v.height=h
 return v.getContext('2d',{willReadFrequently:true})
}
let files
export function warmVisitor(){
 if(!files&&typeof Image!=='undefined'){
  files={}
  const plate=new Image()
  plate.decoding='async'
  plate.onload=()=>{files.visitor=plate}
  plate.onerror=()=>{files=null}
  plate.src=new URL('assets/violet/marrow-rig.webp?v=24',import.meta.url).href
 }
 return files||{}
}
// The teeth, hinge bearings and underside of the jaw have different contours.
// Trace those in rest space so that the two rows can overlap as the jaw shuts.
function contour(points){
 const line=new Int16Array(1024)
 for(let j=2;j<points.length;j+=2){
  const u=points[j-2],v=points[j-1],dest=points[j],dy=points[j+1]-v
  for(let i=u;i<dest;i++)line[i]=Math.round(v+dy*(i-u)/(dest-u))
 }
 return line
}
const gum=contour([0,802,234,802,257,773,289,759,301,697,315,709,328,701,339,727,349,702,367,727,380,734,385,686,401,699,417,716,422,660,451,664,463,691,482,712,487,702,492,667,500,680,505,664,515,658,520,619,525,622,531,674,546,661,555,667,561,641,572,695,585,674,599,635,601,720,616,706,637,674,640,728,658,703,664,723,700,683,709,735,754,772,773,799,1024,802])
const teeth=contour([0,766,242,753,281,748,299,808,316,800,328,786,346,799,358,803,368,821,382,792,391,787,399,868,408,845,420,826,425,830,439,882,449,858,460,836,467,841,471,874,481,871,501,878,512,879,519,868,538,857,544,867,550,894,565,831,571,809,579,813,592,842,596,881,609,833,624,819,630,828,645,796,655,803,664,790,688,776,698,815,724,743,773,753,1024,753])
const chin=contour([0,923,244,919,292,944,327,938,373,980,415,1022,457,1044,520,1046,567,1035,594,1022,637,975,695,930,760,928,1024,925])
// body, jaw, skull. Assign the plate once, including a one-pixel overlap at
// the hinge. Keep open space between individual teeth for the throat cables.
function* material(image){
 const c=surface(1024,height)
 c.drawImage(image,0,0,1024,height)
 yield
 const levels=[]
 for(let lod=0;lod<3;lod++){
  const w=1024>>lod,h=height>>lod
  const p=lod?surface(w,h):c
  if(lod)p.drawImage(c.canvas,0,0,w,h)
  const data=p.getImageData(0,0,w,h).data
  yield
  const parts=new Uint8Array(w*h)
  for(let j=0;j<h;j++){
   if(j===608||j===820||j===1420)yield
   const y=j<<lod
   if(y<585){parts.fill(3,j*w,(j+1)*w);continue}
   if(y>1055){chassisRow(j,parts,w,lod);continue}
   for(let i=0;i<w;i++){
    const u=i<<lod
    parts[j*w+i]=y<=gum[u]?3:y<teeth[u]?0:y<=chin[u]?2:0
   }
  }
  levels.push({data,parts,w,h,lod})
  if(lod)p.canvas.width=1
  yield
 }
 c.canvas.width=1
 return levels
}
const bell=(x,y)=>exp(-x*x-y*y)
function depth(id,u,v){
 const a=u-512,b=v-378,m=abs(a)
 if(id===1){
  return -107+114*bell(a/455,(v-1290)/435)+42*bell((m-420)/89,(v-1200)/130)
 }
 if(id===2){
  const curved=sqrt(max(0,1-a*a/58621))
  return 36+281*curved+17*bell(a/103,(v-955)/95)
 }
 const dome=sqrt(max(0,1-a*a/182200-b*b/242000))
 return 250*dome+53*bell(a/110,(v-505)/132)+81*bell((m-236)/114,(v-558)/74)
    -60*bell((m-194)/121,b/108)+83*bell(a/182,(v-628)/107)
    +29*bell((m-194)/120,(b+125)/42)
}
function grid(id,x0,x1,y0,y1,n,m){
 const points=[],faces=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=x0+(x1-x0)*i/n,v=y0+(y1-y0)*j/m,z=depth(id,u,v)
  const nx=(depth(id,u-5,v)-depth(id,u+5,v))*.1
  const ny=(depth(id,u,v-5)-depth(id,u,v+5))*.1
  const d=1/hypot(nx,ny,1)
  const k=points.length
  points.push({u,v,z,nx:nx*d,ny:ny*d,nz:d,X:0,Y:0,r:0,g:0,b:0,
   glass:id===3?ease(91,70,hypot(u-717,v-373)):0,
   led:id===3?bell((u-341)/65,(v-374)/60):0,
   temple:id===3?bell((u-750)/145,(v-140)/140):0,
   lamp:0})
  if(i&&j)faces.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k)
 }
 return {id,points,faces}
}
// Triangle spans sample a mip level picked from the projected head size.
// Lighting is interpolated from the actual surface normals, not a tint
// painted on top of the finished frame.
function triangle(a,b,c,mat,dst,W,H,part){
 if(a.Y>b.Y){const q=a;a=b;b=q}
 if(b.Y>c.Y){const q=b;b=c;c=q}
 if(a.Y>b.Y){const q=a;a=b;b=q}
 const y0=max(0,ceil(a.Y)),end=min(H,ceil(c.Y))
 if(y0>=end)return
 const {w,h,data,parts,lod}=mat
 const div=1/(1<<lod),dy=1/(c.Y-a.Y)
 for(let y=y0;y<end;y++){
  const p=y<b.Y?a:b,q=y<b.Y?b:c
  const f=(y-a.Y)*dy,g=(y-p.Y)/(q.Y-p.Y)
  const x0=a.X+(c.X-a.X)*f,x1=p.X+(q.X-p.X)*g
  const l=max(0,ceil(min(x0,x1))),r=min(W,ceil(max(x0,x1)))
  if(l>=r)continue
  const dx=1/(x1-x0),off=l-x0
  let u=(a.u+(c.u-a.u)*f)*div,v=(a.v+(c.v-a.v)*f)*div
  let cr=a.r+(c.r-a.r)*f,cg=a.g+(c.g-a.g)*f,cb=a.b+(c.b-a.b)*f
  const du=((p.u+(q.u-p.u)*g)*div-u)*dx,dv=((p.v+(q.v-p.v)*g)*div-v)*dx
  const dr=(p.r+(q.r-p.r)*g-cr)*dx,dg=(p.g+(q.g-p.g)*g-cg)*dx,db=(p.b+(q.b-p.b)*g-cb)*dx
  u+=du*off;v+=dv*off;cr+=dr*off;cg+=dg*off;cb+=db*off
  for(let x=l,o=(y*W+l)*4;x<r;x++,o+=4,u+=du,v+=dv,cr+=dr,cg+=dg,cb+=db){
   const col=(u+.5)|0,row=(v+.5)|0
   if(col>=w||row>=h)continue
   const k=row*w+col
   if(parts[k]!==part)continue
   const s=k*4,A=data[s+3]
   if(A<8)continue
   dst[o]=data[s]*cr;dst[o+1]=data[s+1]*cg;dst[o+2]=data[s+2]*cb;dst[o+3]=A
  }
 }
}
function light(c,x,y,r,color,level=1){
 if(r<.1||level<=0)return
 c.save();c.globalAlpha*=clip(level)
 const f=c.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,color);f.addColorStop(.21,color+'90');f.addColorStop(1,color+'00')
 c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
const tau=2*PI
function disk(c,x,y,r,k){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=k;c.fill()}
// The iris is a nine-leaf shutter inside the left lens. Its axis and the
// broken glass on the other side move independently of the skull.
function lens(c,point,P){
 const {t,low,attack,charge,lightLevel}=P
 const live=ease(3.43,3.54,t),clock=low?0:t
 const seek=low?0:(1-ease(4.41,4.48,t))*21-12*(ease(6.39,6.45,t)-ease(6.85,6.92,t))
 const [x,y]=point(3,330,375),[ax,ay]=point(3,394,375),[bx,by]=point(3,330,439)
 c.save();c.transform((ax-x)/64,(ay-y)/64,(bx-x)/64,(by-y)/64,x,y)
 const pt=live*(low?.7:(.89+.10*sin(clock*20)+.1*charge))*(.84+.16*lightLevel)
 const iris=low?14:7+12*live-11*(ease(6.41,6.51,t)-ease(6.85,6.94,t))+12*attack+5*charge
 c.save();c.beginPath();c.arc(0,0,64,0,tau);c.clip();disk(c,0,0,64,'#090407de')
 c.translate(seek,low?0:6*cos(clock*2.7)*(1-attack))
 c.rotate(iris*.021)
 for(let j=0;j<9;j++){
  c.rotate(tau/9);c.beginPath();c.moveTo(iris,0)
  c.quadraticCurveTo(23,39,73,55);c.lineTo(99,-25);c.quadraticCurveTo(39,12,iris,-1)
  c.fillStyle=j%2?'#24181488':'#1510139a';c.fill()
  c.lineWidth=1.6;c.strokeStyle='#59453c7c';c.stroke()
 }
 disk(c,0,0,iris+2,'#07040b')
 c.globalCompositeOperation='lighter'
 light(c,0,0,iris*1.76,'#ef0c02',pt)
 light(c,0,0,6+live*(12+attack*9),'#ff3e1a',pt*.91)
 disk(c,0,0,1.8+live*(2.2+attack*2.7),'rgba(255,231,211,'+clip(pt*1.37)+')')
 disk(c,-6,-10,2.7,'#d7eaffad')
 c.restore()
 c.globalCompositeOperation='lighter'
 light(c,seek,0,81+attack*54,'#ec0103',.48*pt)
 if(!low&&pt>.1){
   c.translate(seek,0);c.scale(1,.044);light(c,0,0,115+138*attack,'#f91c0e',pt*(.23+attack*.39+charge*.19))
 }
 c.restore()
}
function thread(c,a,b,width,color){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
// Back of the mouth: the hanging jaw is held by two telescoping rams.
function mechanism(c,point,P){
 const {k,charge,t,low,attack}=P
 const path=(id,list)=>list.map(([u,v])=>point(id,u,v))
 const top=path(3,[[225,636],[552,510],[766,639],[741,751]])
 const base=path(2,[[724,857],[631,921],[505,1000],[295,889],[264,820]])
 const neck=path(1,[[289,1090],[721,1090]])
 c.save()
 c.beginPath()
 for(const p of [top[0],...top,neck[1],neck[0]])c.lineTo(...p)
 c.closePath();c.fillStyle='#070507';c.fill()
 yoke(c,point,P)
 c.beginPath();for(const p of [...top,...base])c.lineTo(...p)
 c.closePath();c.fillStyle='#030204';c.fill()
 for(let n=0;n<11;n++){
  const [x,y]=point(3,318+34*n,607),[a,b]=point(2,332+n*36,911)
  const f=n*.69,flex=low?0:attack*13*cos(t*31+f)
  c.beginPath();c.moveTo(x,y)
  c.bezierCurveTo(x+(41*sin(f)+flex)*k,y+35*k,a+33*k*cos(f),b-46*k,a,b)
  c.strokeStyle=n%2?'#120c0d':'#0a0808';c.lineWidth=(n%2?7:14)*k;c.stroke()
 }
 for(let sign of [-1,1]){
  const a=point(3,504+251*sign,734),b=point(2,504+224*sign,886)
  const d=[a[0]+(b[0]-a[0])*.58,a[1]+(b[1]-a[1])*.58]
  thread(c,a,b,28*k,'#080506');thread(c,a,b,15*k,'#65575a')
  thread(c,a,b,4*k,'#d5cdc5');thread(c,a,d,25*k,'#261e22');thread(c,a,d,5*k,'#8e8283')
  if(charge)light(c,a[0],a[1],69*k,'#70a6ff',charge*.14)
 }
 c.restore()
}
export function makeVisitor(image){
 let maps,harness,frame,out,pixels
 const meshes=[]
 // Fit the expensive texture reads into the opening two seconds. Complete
 // synchronously only when a resize or late decode lands inside the shot.
 function* build(){
  maps=yield* material(image)
  harness=makeHarness()
  yield
  meshes.push(chassisMesh(false),chassisMesh(true))
  yield
  meshes.push(grid(2,221,793,728,1054,30,16),grid(3,65,963,0,813,44,40))
 }
 let task=build()
 function draw(c,P){
  while(task)draw.prepare()
  const {x,y,k,t,roll,yaw,pitch,jaw,lean,low,travel,attack,charge,lightLevel}=P
  const W=c.canvas.width,H=c.canvas.height
  if(!frame||frame.width!==W||frame.height!==H){
   frame=surface(W,H);out=frame.createImageData(W,H);pixels=out.data
  }
  pixels.fill(0)
  const clock=low?0:t
  const focus=3550-attack*1730
  const a=cos(yaw),b=sin(yaw),d=cos(pitch),e=sin(pitch)
  const ca=cos(roll),sa=sin(roll),ja=cos(jaw),js=sin(jaw)
  const tA=cos(lean),tB=sin(lean)
  const shift=low?0:ease(4.06,4.18,t)-ease(4.59,4.7,t)+.45*sin(clock*50)*charge
  let left=W,right=0,top=H,bottom=0
  function project(id,u,v,z,vert){
   // The rest pose is calibrated for a 3550-unit lens. Rotate the jaw in
   // model space about the steel axle, then apply the neck yoke.
   let X=(u-512)*(1-z/3550),Y=(v-378)*(1-z/3550),Z=z
   if(id!==1){
    if(id===2){
     const py=Y-333,pz=Z-15
     Y=333+py*ja-pz*js;Z=15+py*js+pz*ja
     X+=7*js+(low?0:sin(t*61)*3*attack)
    }
    const tx=X*a+(Z-64)*b,tz=(Z-64)*a-X*b
    const ty=Y*d-e*tz
    Z=tz*d+e*Y+64
    X=ca*tx-sa*(ty-245)-245*sa*.61
    Y=sa*tx+ca*(ty-245)+245
    if(vert?.glass){X+=vert.glass*15*shift;Y+=vert.glass*8*shift}
   }else{
    const tx=X*tA-(Y-811)*tB
    Y=X*tB+(Y-811)*tA+811+attack*61
    X=tx+lean*188
   }
   const f=k*focus/(focus-Z)
   if(!vert)return [x+X*f,y+Y*f]
   vert.X=x+X*f;vert.Y=y+Y*f
  }
  function point(id,u,v,z=0){return project(id,u,v,depth(id,u,v)+z)}
  const body=(u,v,z=0)=>point(1,u,v,z)
  const axis=low?-.2:sin(t*2.72)*.32+b
  const white=lightLevel*(.9+.08*travel+.08*attack)
  const flicker=low?0:(.5+.5*cos(t*44))*.09
  const move=actuate(P)
  const face=maps[k<.34?2:k<.71?1:0]
  const suit=maps[k<.12?2:k<.26?1:0]
  for(const {id,points,faces} of meshes){
   const chassis=id>=4
   if(chassis&&y+k*486>=H)continue
   const level=chassis?suit:face
   for(const p of points){
    if(chassis){
     const q=move(p),f=k*focus/(focus-q.z)
     p.X=x+q.x*f;p.Y=y+q.y*f
    }else project(id,p.u,p.v,p.z,p)
    left=min(left,p.X);right=max(right,p.X);top=min(top,p.Y);bottom=max(bottom,p.Y)
    const X=p.nx*a+p.nz*b,Y=p.ny*d-p.nz*e
    const key=max(0,p.nz*.6-X*.4-Y*.56)
    const rim=max(0,(X*.94-Y*.41)*(1-p.nz*.46))
    const steel=max(0,1-2.7*((X-axis)**2+(Y+.38)**2))**5
    const lamp=(.67*p.lamp+.49*p.temple+steel*.16)*charge
    const exposed=chassis?1.13:1
    const l=exposed*white*(.44+key*.69+steel*(.11+flicker)+.12*p.nz)
    const red=(.11+rim*.88+p.led*.42)*lightLevel
    p.r=l*.901+red+.37*lamp
    p.g=l*.972+lamp*.97
    p.b=l*1.05+lamp*1.68+rim*.061
   }
   for(let i=0;i<faces.length;i+=3)triangle(points[faces[i]],points[faces[i+1]],points[faces[i+2]],level,pixels,W,H,id)
  }
  const dx=max(0,floor(left)),dy=max(0,floor(top))
  const dw=min(W,ceil(right)+1)-dx,dh=min(H,ceil(bottom)+1)-dy
  frame.putImageData(out,0,0,dx,dy,dw,dh)
  harness(c,t,low,body,false,charge)
  mechanism(c,point,P)
  c.drawImage(frame.canvas,dx,dy,dw,dh,dx,dy,dw,dh)
  lens(c,point,P)
  if(!low&&charge>.025){
   // A narrow fault at the exposed temple. Its roots are attached to the
   // head, so the discharge stays in register as the camera moves in.
   const [u,v]=point(3,733,153),[r,s]=point(3,809,182)
   const phase=floor(t*36)
   c.save();c.globalAlpha*=charge;c.globalCompositeOperation='lighter'
   c.beginPath();c.moveTo(u,v)
   for(let j=1;j<11;j++)c.lineTo(u+(r-u)*j/11+7*k*sin(j*91+phase),v+(s-v)*j/11+14*k*cos(j*22.87+phase))
   c.lineTo(r,s);c.lineJoin='round';c.lineWidth=7*k;c.strokeStyle='#2159fc9a';c.stroke()
   c.lineWidth=max(.91,2.1*k);c.strokeStyle='#ddfaff';c.stroke()
   light(c,u,v,k*170,'#1c5ad1',.58);light(c,r,s,k*54,'#77cfff',.74)
   const [px,py]=point(3,674,333)
   light(c,px,py,22*k,'#aadfff',.4)
   c.restore()
  }
  harness(c,t,low,body,true,charge)
  return {body,point}
 }
 draw.prepare=()=>{if(task&&task.next().done)task=null}
 return draw
}
