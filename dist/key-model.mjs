// All three keys use the same turned shaft, with distinct machined bows
// and bits. Coordinates run from the top at -220 to the tip at +220.
const {PI,sin,cos,abs,hypot}=Math
const metals={
 gold:['#331807','#6b360e','#ad6018','#e29b2c','#ffc754','#ffdf8d','#fff1c5','#fffdf2'],
 violet:['#1e0c34','#41187d','#692abe','#9450e6','#b376ff','#ce9dfd','#e7cdff','#fff5ff'],
 green:['#031f1e','#064337','#056b51','#10986c','#31cb93','#7ae5ba','#b9ffda','#f3fff9']
}
// Fine steps on the turned rim avoid visible bands during rotation.
const tints=Object.fromEntries(Object.entries(metals).map(([name,colors])=>{
 const rgb=colors.map(col=>col.slice(1).match(/../g).map(x=>parseInt(x,16)))
 return [name,Array.from({length:112},(_,i)=>{
  const n=i>>4,u=(i%16)/16
  return 'rgb('+rgb[n].map((v,k)=>Math.round(v+(rgb[n+1][k]-v)*u)).join(',')+')'
 })]
}))
// Rounded corners and narrow flats remain identifiable without a jewel.
function bow(name){
 if(name==='gold')return Array.from({length:48},(_,i)=>[cos(i*PI/24),sin(i*PI/24)])
 const points=[]
 if(name==='green')return [[-.57,-.94],[.57,-.94],[.91,-.59],[.91,.59],[.57,.94],[-.57,.94],[-.91,.59],[-.91,-.59]]
 for(let i=0;i<4;i++){
  const a=i*PI/2
  for(let j=-3;j<=3;j++){
   const b=a+j*PI/12
   points.push([.72*cos(a)+.37*cos(b),.72*sin(a)+.37*sin(b)])
  }
 }
 return points
}
const bows=Object.fromEntries(Object.keys(metals).map(name=>[name,bow(name)]))
const bits={
 gold:[[0,119],[75,119],[75,145],[47,145],[47,173],[84,173],[84,203],[0,203]],
 violet:[[0,119],[84,119],[84,145],[52,145],[52,165],[72,165],[72,191],[46,191],[46,203],[0,203]],
 green:[[0,119],[81,119],[81,146],[59,146],[59,174],[81,174],[81,203],[0,203]]
}
function gradient(c,x,y,u,v,colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
 return g
}
function loop(c,path){
 c.moveTo(...path[0])
 for(let i=1;i<path.length;i++)c.lineTo(...path[i])
 c.closePath()
}
function fill(c,col,edge,width=1){
 c.fillStyle=col;c.fill('evenodd')
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function band(c,outer,inner,color,edge,w){
 c.beginPath();loop(c,outer)
 if(inner)loop(c,inner)
 fill(c,color,edge,w)
}
// Project the front, back, and sloping ground edges separately so the
// opening still reads as a hole while the key is turning edge-on.
export function drawKey(c,type,yaw=.38,split=0){
 const m=metals[type],tones=tints[type],face=cos(yaw),slide=sin(yaw)
 const project=([x,y],z)=>[face*x+(face<0?-1:1)*slide*z,.983*y+.18*(x*slide-z*abs(face))]
 function wall(path,a,b,inner=false,bevel=false){
  for(let i=0;i<path.length;i++){
   const j=(i+1)%path.length,dx=path[j][0]-path[i][0],dy=path[j][1]-path[i][1]
   const u=a[j][0]-a[i][0],v=a[j][1]-a[i][1]
   if(((b[i][0]-a[i][0])*v-(b[i][1]-a[i][1])*u)*(inner?-1:1)*face>0)continue
   const n=(.8*dx-(.6*face+.12*slide)*dy)*(inner?-1:1)/hypot(dx,dy)
   const tone=tones[Math.round(bevel?56+52*n:29+26*n)]
   band(c,[a[i],a[j],b[j],b[i]],null,tone,tone,.86)
  }
 }
 function finish(y,w){
  const v=slide*44
  return gradient(c,-w*.45+v,y-w,w*.45+v,y+w,[m[2],m[5],m[7],m[4],m[3],m[2],m[4],m[5],m[3]])
 }
 c.save();c.lineJoin='round'
 // Split into the bow, shaft and bit only during the emerald assembly.
 c.save();c.translate(155*split,110*split);c.rotate(split*.74)
 const p=bits[type],a=p.map(v=>project(v,-11)),b=p.map(v=>project(v,11))
 wall(p,a,b)
 band(c,b,null,finish(153,71),m[1],1.8)
 c.beginPath();loop(c,b);c.save();c.clip()
 c.strokeStyle=m[6];c.lineWidth=4.5*abs(face);c.stroke();c.restore()
 c.restore()
 c.save();c.translate(-60*split,150*split)
 function stock(y,r,h){
  const g=gradient(c,-r,0,r,0,[m[1],m[4],m[6],m[5],m[3],m[2],m[1],m[2],m[4],m[2]])
  const d=r*.16
  c.beginPath();c.moveTo(-r,y);c.ellipse(0,y,r,d,0,PI,2*PI)
  c.lineTo(r,y+h);c.ellipse(0,y+h,r,d,0,0,PI);c.closePath()
  fill(c,g,m[0],1.5)
  c.beginPath();c.ellipse(0,y,r,d,0,0,2*PI);fill(c,m[5],m[1],.8)
  c.beginPath();c.ellipse(0,y+h-1,r,d,0,0,PI);c.strokeStyle=m[1];c.lineWidth=1.8;c.stroke()
 }
 stock(-75,17,290)
 stock(-57,25,15)
 stock(-40,20,7)
 stock(97,21,11)
 c.restore()
 c.translate(0,-178*split)
 const ring=bows[type]
 const contour=(r,z)=>ring.map(([x,y])=>project([x*r,y*r-136],z))
 const outer=contour(83,12),inner=contour(47,12),lip=contour(76,18),hole=contour(54,18)
 wall(ring,contour(83,-12),outer)
 wall(ring,contour(47,-12),inner,true)
 wall(ring,outer,lip,false,true)
 wall(ring,inner,hole,true,true)
 band(c,lip,hole,finish(-136,89),m[6],1.2)
 c.restore()
}
// Deliberately chunky strokes survive 22px taskbar scaling. No repeated
// SVG resource IDs when the key is also visible in a notification.
export function keyIcon(type){
 const m=metals[type],d={
  gold:'M-9-12a9 9 0 1 1 18 0a9 9 0 1 1-18 0Z',
  violet:'M-1-22Q0-23 1-22L10-13Q11-12 10-11L1-2Q0-1-1-2L-10-11Q-11-12-10-13Z',
  green:'M-5-21H5L9-17V-7L5-3H-5L-9-7V-17Z'
 }[type]+'M0-3V23M0 11H7M0 19H9'
 return `<svg viewBox="0 0 42 42" aria-hidden="true"><g transform="translate(20 22) rotate(-43) scale(.89)" fill="none" stroke-linejoin="round" stroke-linecap="round">
 <path d="${d}" stroke="${m[0]}" stroke-width="8"/><path d="${d}" stroke="${m[2]}" stroke-width="6"/>
 <path d="${d}" transform="translate(-.6 -.8)" stroke="${m[4]}" stroke-width="4.5"/>
 <path d="${d}" transform="translate(-1.3 -1.5)" stroke="${m[6]}" stroke-width="1.4"/>
 </g></svg>`
}
