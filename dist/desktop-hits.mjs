// Impacts on the glass in front of the simulated desktop. Distances for
// the damage are local to a plate. The burst of dust is in screen space.
const {PI,min,max,cos,sin,exp,floor,round}=Math,turn=PI*2
const marks=[
 [.30,.365,.618,1.04],
 [.68,.61,.422,.90],
 [1.05,.759,.245,1.10],
 [1.27,.88,.105,.86]
]
const bound=n=>max(0,min(1,n))
function random(start){return ()=>((start=Math.imul(1664525,start)+1013904223>>>0)/4294967296)}
function pt(a,r){return [cos(a)*r,sin(a)*r]}
function path(c,p){
 c.beginPath();c.moveTo(...p[0])
 for(let i=1;i<p.length;i++)c.lineTo(...p[i])
}
function fill(c,color){c.fillStyle=color;c.fill()}
function edge(c,w,k){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function light(c,x,y,rx,ry,col){
 c.save();c.translate(x,y);c.scale(rx,ry)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}

// Bake each splintered plate only once. A fracture has an unlit inner edge
// and a thin, displaced highlight, broken up at branches and chipped facets.
function plate(id){
 const surface=document.createElement('canvas')
 surface.width=surface.height=384
 const c=surface.getContext('2d'),r=random(931+id*1303)
 c.translate(192,192);c.rotate(id*.72-.32)
 c.lineJoin='bevel'
 light(c,0,0,62,60,'#05061cd6')
 const n=17+id,arms=[]
 for(let i=0;i<n;i++){
  const a=turn*(i+r()*.79)/n
  const points=[9,17,25,38,57,81,112,140,174].map((d,j)=>pt(a+(r()-.5)*(j<3?.24:.089),d*(.86+.21*r())))
  arms.push(points)
 }
 for(let i=0;i<n;i++){
  const p=arms[i],q=arms[(i+1)%n]
  const len=i%3===0?8:3+floor(r()*5)
  for(let j=1;j<=len;j++){
   const [x,y]=p[j-1],[u,v]=p[j]
   const h=2.5-j*.23,l=.2+r()*.6
   const k=[x+(u-x)*l+(r()-.5)*h*1.36,y+(v-y)*l+(r()-.5)*h*1.4]
   path(c,[[x,y],k,[u,v]])
   edge(c,h*1.8,'#030b27d8')
   c.save();c.translate(h*.39,-h*.55)
   path(c,[[x,y],k,[u,v]])
   edge(c,h*.8,j>6?'#bbf4ff89':'#d7fcffec');c.restore()
   if(j>2&&r()<.41){
    const a=Math.atan2(v-y,u-x)+(r()-.5)*1.93,b=7+r()*21
    const tip=[k[0]+cos(a)*b,k[1]+sin(a)*b]
    const notch=[k[0]+cos(a-.17)*b*.39,k[1]+sin(a-.17)*b*.39]
    path(c,[k,notch,tip]);edge(c,1.15,'#04112bad')
    c.save();c.translate(.58,-.89);path(c,[k,notch,tip]);edge(c,.78,'#d9f7ffa3');c.restore()
   }
   if(j>4||r()>.98-.13*j)continue
   const [U,V]=q[j]
   const middle=[(u+U)*.5+(r()-.5)*h*2,(v+V)*.5+(r()-.5)*h*2]
   path(c,[p[j],middle,q[j],q[j-1],p[j-1]])
   fill(c,['#0013353c','#5c89ae36','#e1ffff4e','#ad94eb48','#defaff2f'][floor(r()*5)])
   path(c,[p[j],middle,q[j]]);edge(c,1.4,'#04142da9')
   c.translate(0,-.76);path(c,[p[j],middle,q[j]]);edge(c,1.02,'#c8f3ffbb');c.translate(0,.76)
  }
 }
 // Angular pits in the silvered layer. Give the ring a rough conical
 // outline, keeping the opening dark when the short flare has passed.
 const facets=38
 const seam=Array.from({length:facets},(_,i)=>{
  const a=(i+.36*r())*turn/facets
  return [pt(a,8+r()*5),pt(a,15+r()*5),pt(a,20+r()**2*18)]
 })
 for(let i=0;i<facets;i++){
  const [a,b,d]=seam[i],[u,v,e]=seam[(i+1)%facets]
  path(c,[a,b,v,u]);fill(c,['#253046','#93acbc','#efeff9','#344868','#8ce4fa'][floor(r()*5)])
  path(c,[b,d,e,v]);fill(c,['#c4dfffd6','#abc1ddd5','#e2ecfdc5','#88b9d2a0'][i%4])
  path(c,[a,d,b]);fill(c,i%3?'#b5deefa4':'#121a34a8')
  path(c,[d,b,v]);edge(c,.95,'#f6ffffe6')
 }
 for(let i=0;i<268;i++){
  const a=turn*r(),z=11+54*r()**3,w=.5+r()*2.4
  path(c,[pt(a,z),pt(a+w/z,z-.66),pt(a,z+w*r()*2.8)])
  fill(c,i%3===0?'#23344ea3':i%5===0?'#7edaffee':'#f5ffffee')
 }
 path(c,seam.map(s=>s[0]));c.closePath();fill(c,'#020417');edge(c,1.75,'#10121d')
 path(c,seam.slice(18,35).map(s=>s[0]));edge(c,1.3,'#97defa')
 return surface
}
function eject(c,age,s,id){
 const r=random(42+id*717),alpha=c.globalAlpha
 c.save();c.scale(s,s)
 for(let i=0;i<49;i++){
  const a=r()*turn,v=88+278*r(),t=age-r()*.06
  const life=.19+r()*.46,m=.62+r()**2*4,hot=i%3===0
  if(t<0||t>life)continue
  const v0=1-exp(-t*4.8),u=cos(a)*v,j=sin(a)*v
  const x=u*v0,y=j*v0+600*t*t
  c.globalAlpha=alpha*(1-t/life)**.77
  if(hot){
   const tail=1-exp(-max(0,t-.019)*4.8)
   path(c,[[u*tail,j*tail+600*(t-.019)**2],[x,y]])
   edge(c,m*1.56,'#ff813685');edge(c,m*.63,'#fff3bd')
  }else{
   const spin=a+t*(i%2?19:-14)
   const b=sin(spin),k=cos(spin)
   path(c,[[x-k*m,y-b*m],[x+b*m*.55,y-k*m*.55],[x+1.9*k*m,y+1.9*b*m]])
   fill(c,b>.36?'#e4fbff':'#2e5383');edge(c,.69,'#e4ffffca')
  }
 }
 c.restore()
}
export function makeHits(){
 const sheets=[]
 return function draw(c,w,h,t,reduced=false){
  if(t<0||t>=3.28)return
  // Precompute one plate in the quiet stretch before each impact.
  const next=sheets.length
  if(next<marks.length&&t>marks[next][0]-.18)sheets[next]=plate(next)
  if(t<.3)return
  const d=min(w,h),base=min(d*1.19,Math.sqrt(w*h))
  for(let i=0;i<marks.length;i++){
   const [time,u,v,k]=marks[i],age=t-time
   if(age<0)break
   const s=base*k/998
   const alpha=c.globalAlpha*bound((3.28-t)/.78)
   c.save();c.translate(round(w*u),round(h*v))
   c.globalAlpha=alpha*(reduced?.78*bound(age*8):1)
   const plateImage=sheets[i]??=plate(i)
   c.save();c.scale(s,s)
   if(!reduced&&age<.146){
    c.beginPath();c.arc(0,0,27+174*(1-exp(-age*18)),0,turn);c.clip()
   }
   c.drawImage(plateImage,-192,-192)
   c.restore()
   if(!reduced){
    if(age<.7)eject(c,age,s,i)
    if(age<.48){
     c.globalCompositeOperation='lighter'
     const heat=exp(-age*6.1),flash=exp(-age*24)
     c.globalAlpha=heat*alpha
     light(c,0,0,73*s,73*s,'#ff5216b1')
     light(c,0,0,19*s,19*s,'#ffb637bd')
     if(age<.15){
      c.globalAlpha=flash*alpha
      light(c,0,0,185*s,148*s,'#ffdbacb6')
      light(c,0,0,320*s,8*s,'#ffe884ee')
      light(c,0,0,55*s,51*s,'#ffffff')
     }
    }
   }
   c.restore()
  }
 }
}
