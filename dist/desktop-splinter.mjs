// The same radial fractures as the physical CRT in quest-fire. Only
// specular edges and faults are painted here. The underlying scene stays live.
const {PI,min,max,hypot,sin,cos,round,floor}=Math
const TAU=2*PI
function dice(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function path(c,p){
 c.beginPath();c.moveTo(...p[0])
 for(let i=1;i<p.length;i++)c.lineTo(...p[i])
}
function pen(c,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function tint(c,color){c.fillStyle=color;c.fill()}
function glow(c,x,y,size,color){
 const g=c.createRadialGradient(x,y,0,x,y,size)
 g.addColorStop(0,color);g.addColorStop(.32,color.slice(0,7)+'47');g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
}
function split(w,h){
 const r=dice(210),arms=[],n=21
 const sx=1.58*max(w/94,h/87),sy=max(h/50,w/145)
 for(let i=0;i<n;i++){
  const a=TAU*(i+r()*.68)/n,points=[[0,0]]
  for(const distance of [1.9,4.5,7.7,12.1,17,24,33,55]){
   const len=distance*(1+r()*.22),b=a+(r()-.5)*.125
   points.push([sx*len*cos(b),sy*len*sin(b)])
  }
  arms.push(points)
 }
 const stitch=([x,y],[u,v])=>{
  const z=r()*.48+.22
  return [x+(u-x)*z+(v-y)*(r()-.5)*.25*sx/(sy*1.58),y+(v-y)*z+(x-u)*(r()-.5)*.25*sy*1.58/sx]
 }
 const ribs=arms.map(ray=>ray.map((v,j)=>j?stitch(ray[j-1],v):[0,0]))
 const faces=[]
 for(let i=0;i<n;i++){
  const k=(i+1)%n,u=arms[i],v=arms[k]
  let tail=[0,0]
  for(let j=1;j<u.length;j++){
   const tip=stitch(u[j],v[j])
   // Preserve the CRT's facet sequence, including its refraction offsets.
   const jump=.7+r()*2.3,tone=r(),dx=(r()-.5)*jump,dy=(r()-.5)*jump
   const cross=r()<1.09-j*.11
   faces.push({p:[u[j-1],ribs[i][j],u[j],tip,v[j],ribs[k][j],v[j-1],tail],tone,dx,dy,cross,j})
   tail=tip
  }
 }
 return {faces,rays:arms.map((a,i)=>a.flatMap((p,j)=>j?[ribs[i][j],p]:[p]))}
}
// Bake the tiny silver lips, recessed cuts, spalls and side fissures once.
function glass(w,h,x,y){
 const el=document.createElement('canvas'),s=min(1,1664/max(w,h))
 el.width=max(1,round(w*s));el.height=max(1,round(h*s))
 const c=el.getContext('2d'),d=min(w,h),b=max(.68,d/790)
 c.scale(s,s);c.translate(x,y);c.lineJoin='bevel'
 const {faces,rays}=split(w,h),r=dice(6008)
 for(const {p,tone,dx,dy,cross,j} of faces){
  if(tone<.63){
   path(c,p)
   const [u,v]=p[3],[a,l]=p[7]
   const g=c.createLinearGradient(u+dx*b,v+dy*b,a,l)
   g.addColorStop(0,tone<.22?'#00031332':tone<.33?'#d3efff1f':'#65b9ff0e')
   g.addColorStop(1,'#91d5ff00');tint(c,g)
  }
  if(!cross)continue
  const p1=[p[2],p[3],p[4]]
  path(c,p1);pen(c,'#060716bb',b*1.57)
  path(c,p1.map(([x,y])=>[x+b*.37,y-b*.65]))
  pen(c,j<4?'#b8e3ff9a':'#b8e3ff65',b*.75)
 }
 for(const ray of rays){
  const main=r()>.66
  for(let j=1;j<ray.length;j++){
   const [x0,y0]=ray[j-1],[x1,y1]=ray[j],u=x1-x0,v=y1-y0
   const len=hypot(u,v),depth=(1-.034*j)*b
   const l=depth*(.8+r()*.85+(main ? .83 : 0)),nx=l*v/len,ny=-l*u/len
   path(c,[ray[j-1],ray[j]]);pen(c,'#000414ed',l*1.59)
   path(c,[[x0+nx*.65,y0+ny*.65],[x1+nx*.47,y1+ny*.47]])
   pen(c,r()>.46?'#eafbffdf':'#8fcff9ad',.43*l+.29*b)
   const f=.17+.57*r()
   path(c,[[x0-nx,y0-ny],[x0+u*f+nx*.22,y0+v*f+ny*.22],[x1-nx*.48,y1-ny*.48]])
   tint(c,r()>.5?'#c3edf996':'#628caf57')
   if(r()<.45||j<3)continue
   const a=Math.atan2(v,u)+(r()<.5?-1:1)*(.31+r()*.73),points=[[x0,y0]]
   let p=x0,q=y0
   const n=2+floor(r()*5)
   for(let z=0;z<n;z++){
    const t=a+(r()-.5)*.86,k=d*(.002+r()*.016)
    p+=cos(t)*k;q+=sin(t)*k;points.push([p,q])
   }
   path(c,points);pen(c,'#010613af',1.25*b)
   path(c,points.map(([x,y])=>[x+.45*b,y-.5*b]));pen(c,'#9cc7e08f',.68*b)
  }
 }
 for(let i=0;i<216;i++){
  const a=r()*TAU,len=r()**3*d*.157,m=b*(.28+3.1*r())
  const p=1.29*len*cos(a),q=len*sin(a)
  path(c,[[p,q],[p+m*cos(a+1.4),q+m*sin(a+1.4)],[p+m*2.7*cos(a),q+m*2.7*sin(a)]])
  tint(c,i%3===0?'#030414ed':i%3===1?'#e0f6ffca':'#6291b49c')
 }
 return {w,h,x,y,d,b,rays,el}
}
// A tiny hot contact traces a particular fracture. Its halo never covers
// the whole pane, and the light weakens behind the advancing contact.
function plasma(c,rays,b,time){
 for(const [id,start,speed] of [[3,.014,38],[11,.078,36],[16,.193,35],[0,.32,30],[8,.38,26]]){
  const step=(time-start)*speed
  if(step<=0||step>14)continue
  const ray=rays[id],end=min(12,floor(step)),r=dice(id+8307)
  const power=max(0,min(1,(14-step)*.51,step))
  for(let j=max(0,end-3);j<=end;j++){
   const [x,y]=ray[j],[u,v]=ray[j+1],f=min(1,step-j)
   const p=[[x,y]]
   for(let n=1;n<6;n++){
    const t=f*n/6,off=(r()-.5)*.125
    p.push([x+(u-x)*t+(v-y)*off,y+(v-y)*t+(x-u)*off])
   }
   const a=x+(u-x)*f,l=y+(v-y)*f
   p.push([a,l])
   c.globalAlpha=power*max(.001,1-(step-j)*.24)
   path(c,p);pen(c,'#2268ff3b',10*b);pen(c,'#2ba6ffbb',3*b);pen(c,'#dbffff',1.18*b)
   if(j===end)glow(c,a,l,b*13,'#6fedffdc')
  }
 }
}
function fault(c,rays,b,h,time){
 const r=dice(238)
 for(const [id,j,start,sign] of [[1,6,.05,1],[9,4,.083,-1],[9,5,.138,-1],[14,7,.2,1],[5,4,.245,1]]){
  const k=min(1,(time-start)*22)
  if(k<=0)continue
  const [x,y]=rays[id][j]
  c.globalAlpha=(.46+.085*sin(time*40+id))*k
  c.fillStyle='#080117';c.fillRect(round(x-b*2),y,b*5,h*k*sign)
  let a=round(x-2*b)
  for(const col of ['#0568ff','#89ecff','#081235','#e21f74']){
   const w=.43+r()*b
   c.fillStyle=col;c.fillRect(a,y,w,h*sign*k);a+=w
  }
  for(let i=0;i<11;i++){
   c.fillStyle=i%3?'#3ad9ff':'#fe043c'
   c.fillRect(round(x+(r()-.5)*13*b),round(y+r()*sign*b*51),b*.81,b*(1+r()*6))
  }
 }
}
function scatter(c,time,d,b){
 const r=dice(2374)
 for(let i=0;i<49;i++){
  const t=time-r()*.04,a=r()*TAU,q=.25+r()**2*1.6,m=(1+r()**2*11)*b
  const spin=t*(r()*25-12),phase=t*17+i
  if(t<=0)continue
  const z=t*q*d,alpha=min(1,(.665-t)*2.5)
  if(alpha<=0)continue
  c.save();c.translate(cos(a)*z,sin(a)*z+d*t*t*1.32);c.rotate(spin+a)
  const w=m*(.48+.38*sin(phase))
  c.globalAlpha=alpha
  path(c,[[-m*.5,0],[.12*m,-.52*w],[m*1.27,-.11*w],[-m*.23,w]])
  c.closePath();tint(c,cos(phase)>.49?'#e6f9ffb5':'#3b62836b')
  pen(c,'#9be1ff91',b*.63)
  path(c,[[-m*.5,0],[m*1.27,-.11*w]]);pen(c,'#ebffffda',b*.66)
  c.restore()
 }
}
export function makeSplinter(canvas){
 const c=canvas.getContext('2d')
 let plate
 return function splinter(time,low,x=canvas.width*.5,y=canvas.height*.5){
  const w=canvas.width,h=canvas.height
  if(!w||!h)return
  if(!plate||plate.w!==w||plate.h!==h)plate=glass(w,h,x,y)
  if(time<0)return
  const {rays,d,b,el}=plate
  c.save();c.translate(plate.x,plate.y)
  const progress=min(1,.023+time*5.7)
  if(!low&&progress<1){
   const radius=progress*hypot(max(plate.x,w-plate.x),max(plate.y,h-plate.y))
   c.save();c.beginPath()
   for(let i=0;i<40;i++){
    const a=TAU*i/40,p=radius*(1+(.41*sin(a*7)+.33*cos(a*13))*(1-progress))
    c.lineTo(p*cos(a),p*sin(a))
   }
   c.clip()
  }
  c.globalAlpha=low ? .63*min(1,time*5) : .88
  c.drawImage(el,-plate.x,-plate.y,w,h)
  if(!low){
   if(progress<1)c.restore()
   fault(c,rays,b,h,time)
   plasma(c,rays,b,time)
   scatter(c,time,d,b)
  }
  c.restore()
 }
}
