// The head is a high resolution insert. Below it the atlas contains the
// complete chassis, in a different texel scale. Coordinates here use the
// standing figure's plate (1024 x 1536) until the last projection.
export const offset=752, height=1536+offset
const {cos,sin,abs,min,max,exp,hypot}=Math
function ease(a,b,x){
 const u=max(0,min(1,(x-a)/(b-a)))
 return u*u*(3-2*u)
}
const dome=(x,y)=>exp(-x*x-y*y)
const X=u=>2.64*(u-540), Y=v=>665+2.68*(v-375)
// Exclude the smaller chin on the lower plate. Follow the steel lip and
// shoulder socket, keeping the ball bearing attached to the chest.
export function chassisRow(row,parts,w,lod){
 const v=(row<<lod)-offset
 const end=row*w+w
 if(v>990){parts.fill(4,end-w,end);return}
 const seam=v<458?379:v<515?379-(v-458)*.79:v<592?334-(v-515)*.4:302
 for(let j=0;j<w;j++){
  const u=j<<lod
  if(v<380&&u>=431&&u<=643&&v<376-.0054*(u-538)**2)continue
  parts[end-w+j]=u<seam?5:4
 }
}
function depth(arm,u,v){
 if(arm){
  const upper=dome((u-316)/102,(v-432)/102)
  const elbow=dome((u-165)/78,(v-623)/72)
  const hand=dome((u-146)/88,(v-814)/113)
  return -55+116*upper+71*elbow+63*hand+61*ease(420,820,v)
 }
 const out=abs(u-540)
 const dx=out-(144+104*ease(758,1330,v))
 return -79+99*dome(out/159,(v-508)/193)+90*dome(dx/66,(v-1040)/74)
    +72*dome(out/80,(v-765)/71)+67*dome(dx/82,(v-1480)/69)
}
// The elbow, wrist and fingers each have a separate hinge and a small
// weighted bearing at either end. Bake the bind weights once per scene.
export function chassisMesh(arm){
 const points=[],faces=[]
 // Cull the offscreen lower body after a generous margin below the waist.
 const x0=arm?50:136,x1=arm?396:952,y0=arm?312:319,y1=arm?990:925.5
 const n=arm?27:31,m=arm?55:23
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=x0+(x1-x0)*i/n,v=y0+(y1-y0)*j/m
  const z=depth(arm,u,v)
  const nx=(depth(arm,u-4,v)-depth(arm,u+4,v))/21
  const ny=(depth(arm,u,v-4)-depth(arm,u,v+4))/21
  const d=1/hypot(nx,ny,1)
  const k=points.length
  points.push({u,v:v+offset,z,nx:nx*d,ny:ny*d,nz:d,X:0,Y:0,r:0,g:0,b:0,
   x0:X(u)*(1-z/3550),y0:Y(v)*(1-z/3550),
   arm,shoulder:ease(460,514,v)*ease(376,326,u-.49*(v-442)),
   elbow:ease(597,654,v),wrist:ease(726,775,v+max(0,u-143)*.64),
   finger:arm?ease(810,865,v+max(0,u-146)*.31):0,thumb:arm?ease(147,201,u)*ease(711,741,v)*(1-ease(791,828,v)):0,
   spine:1-ease(538,851,v),hips:ease(485,775,v)*(1-ease(793,1135,v)),
   knee:ease(762,1046,v)*(1-ease(1046,1370,v)),
   lamp:arm?0:dome((u-699)/87,(v-430)/99),temple:0,led:0})
  if(i&&j){
   // Skip the empty space outside the wrist.
   if(arm&&v>736&&u>315)continue
   faces.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k)
  }
 }
 return {id:arm?5:4,points,faces}
}
// Rigid hinges are evaluated in local coordinates, distal to proximal.
// Pitch sends the arm towards the glass, roll steers it across the frame.
function joint(u,v,pitch,roll){
 const ca=cos(pitch),sa=sin(pitch),cr=cos(roll),sr=sin(roll)
 const x=X(u),y=Y(v)
 return (q,weight)=>{
  if(weight<=0)return
  const dx=q.x-x,dy=q.y-y
  const ty=dy*ca-q.z*sa,tz=dy*sa+q.z*ca
  q.x+=weight*(cr*dx-sr*ty-dx)
  q.y+=weight*(sr*dx+cr*ty-dy)
  q.z+=weight*(tz-q.z)
 }
}
export function actuate(P){
 const {t,lean,low,attack,travel}=P
 const E=(a,b)=>ease(a,b,t),v=low?0:1,clock=low?0:t
 const pull=v*(E(4.09,4.78)-E(5.18,5.75))
 const reach=v*(E(5.86,6.51)-E(6.91,7.37))
 const jolt=v*(E(6.37,6.47)-E(6.54,6.84))
 const brace=v*(E(6.71,7.35)-E(7.7,7.86))
 const grab=v*(E(6.45,6.80)-E(7.1,7.27))
 // Fold the working arm up across the glass. The forearm rises from
 // below frame, with a shallower swing on narrow portrait screens.
 const narrow=P.mobile||0
 const lift=low?1:E(5.58,6.38)-E(7.21,7.66)
 const extension=low ? .44 : reach
 const arm=joint(326,440,.11*pull+.40*extension+.41*attack,
   .05*sin(clock*3.1)+.17*pull-.25*travel+.41*extension+.048*jolt-.14*brace-(.75+.23*v)*narrow*lift)
 const elbow=joint(171,623,.14*pull+.57*extension+.054*jolt+.44*attack,
    .22*pull-(2.69-(.81+.21*v)*narrow)*lift-.29*extension-.072*jolt+.06*sin(clock*5.7))
 const wrist=joint(116,774,-.24*extension-.26*attack,
   -.18*pull+(.55+.87*narrow)*lift+.093*extension-.19*grab+.04*sin(clock*4.5))
 const fingers=joint(121,830,-.39*reach+.64*grab,.17*reach-.26*grab)
 const thumb=joint(147,798,.08*reach,-.08*reach+.27*grab)
 const ca=cos(lean),sa=sin(lean)
 const q={x:0,y:0,z:0}
 const weight=v*(.4*sin(clock*3.4)+.94*reach-.91*brace)
 return (p)=>{
  q.x=p.x0;q.y=p.y0;q.z=p.z
  if(p.arm){
   fingers(q,p.finger);thumb(q,p.thumb)
   wrist(q,p.wrist);elbow(q,p.elbow);arm(q,p.shoulder)
  }
  const flex=p.arm?1:p.spine
  const side=p.u<540?-1:1
  const dx=q.x*(ca-1)-(q.y-811)*sa+lean*188
  const dy=q.x*sa+(q.y-811)*(ca-1)+attack*61
  q.x+=flex*dx
  q.y+=flex*dy
  if(!p.arm){
   q.x+=p.hips*weight*40+p.knee*side*(16*brace+11*weight)
   q.y+=p.hips*brace*57+p.knee*9*weight
   q.z+=p.knee*(67*brace-24*side*weight)
  }
  return q
 }
}
