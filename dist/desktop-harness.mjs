// Exposed looms on the disconnected shoulder housings.
// The sockets are fixed to projected metal. Flex increases towards the torn ends.
const {sin,cos,hypot,floor,max,min,exp,atan2,PI}=Math
function seed(n){
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
function sprite(w,h,paint){
 const e=document.createElement('canvas');e.width=w;e.height=h
 const c=e.getContext('2d')
 c.translate(w*.5,h*.5);paint(c)
 return e
}
function haze(palette,size=64){
 return sprite(size,size,c=>{
  c.scale(size/128,size/128)
  const g=c.createRadialGradient(0,0,0,0,0,64)
  for(const [x,s] of palette)g.addColorStop(x,s)
  c.fillStyle=g;c.fillRect(-64,-64,128,128)
 })
}
function spot(c,art,x,y,r,s=r){
 c.drawImage(art,x-r,y-s,2*r,2*s)
}
function pen(c,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function ferrule(i){
 const rng=seed(9432+i*7433)
 return sprite(104,126,c=>{
  c.lineCap='round';c.scale(2,2)
  // Vary the lengths and individual kinks of peeled copper strands.
  for(let n=0;n<11;n++){
   const x=(rng()-.5)*8,u=x*2+rng()*6-3,v=11+rng()*14
   c.beginPath();c.moveTo(x,0)
   c.bezierCurveTo(x+rng()*6-3,9,u*.74+rng()*5-2,v*.46,u,v)
   c.lineTo(u+rng()*6-3,v+rng()*4)
   pen(c,'#30120b',1.8)
   pen(c,['#bd502a','#ffc082','#873620','#d16a38'][n%4],1.12)
  }
  const g=c.createLinearGradient(-8,0,8,0)
  ;['#07040b','#6c4830','#d3ac83','#513221','#1b0908','#422426','#b3774c'].forEach((col,k)=>g.addColorStop(k/6,col))
  c.fillStyle=g;c.fillRect(-7,-12,14,17)
  for(let n=0;n<4;n++){
   c.fillStyle='#180b0cc5';c.fillRect(-7,-12+4*n,14,1.8)
   c.fillStyle='#f0daae9f';c.fillRect(-5,-11+4*n,6,1)
  }
  c.fillStyle='#0b080c';c.fillRect(-7.6,-17,15.2,8)
  for(let n=0;n<46;n++){
   c.fillStyle=n%4?'#08060c8a':'#d7e4f38a';c.fillRect(rng()*13-6.5,rng()*21-17,1.3,1.4)
  }
 })
}
const insulation=[
 ['#09080b','#211d21','#706872','#413a3b','#bcccec'],
 ['#150709','#4a1012','#a9402a','#813229','#ffb09d'],
 ['#09080c','#25232b','#776971','#41404c','#a1b7c8']
]
// The two different harnesses do not move in unison.
// Each cubic begins on the lip of an actual wire in the housing.
const cuts=[
 [[-12,9,142,-6,190,77,172,140,17],[1,24,112,8,105,143,122,202,13],[8,-13,70,-8,68,82,82,114,9]],
 [[-8,20,124,1,206,92,190,187,17],[1,20,117,6,116,79,130,132,13],[11,-17,91,36,82,151,72,194,10]]
]
function loom(cut,j,terminal){
 return sprite(176,216,c=>{
    c.scale(.75,.75);c.translate(-84,-100)
    const [x0,y0,m,n,control,q,end,drop,w]=cut,z=w/14
    const angle=atan2(drop-q,end-control)-PI*.5
    c.lineCap=c.lineJoin='round'
    const ink=insulation[j]
    // Tarnished rubber jacket, reflected light, narrow cracks.
    function stripe(dx,dy,thickness,color){
     c.beginPath();c.moveTo(x0+dx,y0+dy)
     c.bezierCurveTo(m+dx,n+dy,control+dx,q+dy,end+dx,drop+dy)
     pen(c,color,thickness)
    }
    stripe(-2,3,w+5,'#03010868')
    stripe(0,0,w+1.5,ink[0]);stripe(0,0,w*.85,ink[1])
    stripe(w*.2,-w*.22,w*.18,ink[3])
    c.setLineDash([6,3,7,9,2,2,3,7,11,2,4,3]);stripe(w*.3,-w*.28,w*.14,ink[4])
    c.setLineDash(j===0?[2,5]:[1.4,12,2,30,1,15]);stripe(0,0,w*.89,'#08050ac1')
    c.setLineDash([])
    c.translate(end,drop);c.rotate(angle);c.scale(z,z)
    c.drawImage(terminal,-26,-31.5,52,63)
 })
}
function impulse(t,a,f){
 const v=t-a
 return v<=0?0:sin(f*v)*exp(-6*v)
}
// Branching dielectric discharge. Generate from fixed intervals, independent
// of the framerate. Each strike has a fine white core within a cold envelope.
function zig(c,x,y,u,v,rng,depth){
 if(!depth){c.lineTo(u,v);return}
 const a=(rng()-.5)*.49,b=.3+rng()*.4
 const mx=x+(u-x)*b+(v-y)*a,my=y+(v-y)*b-(u-x)*a
 zig(c,x,y,mx,my,rng,depth-1)
 zig(c,mx,my,u,v,rng,depth-1)
}
function strike(c,p,q,rand,k){
 const [x,y]=p,[u,v]=q
 const rx=(rand()-.5)*.39
 const mx=.5*(x+u)+(v-y)*rx,my=.5*(y+v)-(u-x)*rx
 c.beginPath();c.moveTo(x,y)
 zig(c,x,y,mx,my,rand,3)
 zig(c,mx,my,u,v,rand,3)
 pen(c,'#1744ff43',18*k);pen(c,'#1770ff88',7*k)
 pen(c,'#86ddff',3.3*k);pen(c,'#ffffff',1.3*k)
 c.beginPath()
 for(let n=0;n<2;n++){
  const hx=mx,hy=my
  c.moveTo(hx,hy)
  zig(c,hx,hy,hx+(rand()-.5)*81,hy+(rand()-.5)*96,rand,3)
 }
 pen(c,'#113aff6e',5*k);pen(c,'#66cfff',1.25*k)
}
const hits=[3.5,4.45,5.34,5.76,6.42,6.84,7.30,7.84]
export function makeHarness(){
 const copper=[0,1,2].map(ferrule)
 const looms=cuts.map(side=>side.map((cut,j)=>loom(cut,j,copper[j])))
 const cool=haze([[0,'#e1ffff'],[.065,'#72ccff'],[.23,'#197aff87'],[.53,'#284aff36'],[1,'#0858ff00']])
 const ember=haze([[0,'#ffffe4'],[.17,'#ffb053d1'],[.52,'#ff5b152d'],[1,'#dc230000']],20)
 const bursts=hits.map((at,n)=>{
  const random=seed(4417+n*717),side=n%3===0?0:1
  const stars=Array.from({length:28},(_,i)=>{
   const a=random()*3.43-2.45
   const velocity=190+random()**2*830
   return [i%4?side:1-side,random()*.101,cos(a)*velocity,sin(a)*velocity,.17+random()*.42,1.3+random()*2.9]
  })
  return {at,stars}
 })
 return function draw(c,t,low,project,front,charge){
  const sec=low?0:t,level=low?0:min(1,max(0,charge||0))
  const frame=floor(sec*30),alpha=c.globalAlpha
  for(let i=0;i<2;i++){
   const side=i*2-1,u=i?954:69,v=1194
   const [x,y]=project(u,v,0),[a,b]=project(u-128*side,v,0),[g,h]=project(u,v+192,0)
   const scale=(hypot(a-x,b-y)/128+hypot(g-x,h-y)/192)*.5
   if(!(scale>0)||y-500*scale>c.canvas.height||x+730*scale<0||x-730*scale>c.canvas.width)continue
   const prng=seed(503+55*i+frame*978)
   c.save();c.transform((x-a)/128,(y-b)/128,(g-x)/192,(h-y)/192,x,y)
   c.lineJoin=c.lineCap='round'
   const socket=[44,i?-48:38],tips=[]
   const jerk=impulse(sec,3.54,16)-impulse(sec,4.42,14)+impulse(sec,5.3,17)*.9+impulse(sec,5.76,20)*1.6-impulse(sec,6.39,17)+impulse(sec,7.28,13)-impulse(sec,7.78,14)
   for(let j=0;j<3;j++){
    const [x0,y0,m,n,p,q,f,l,w]=cuts[i][j]
    const phase=sec*(3.92+j*.48)+i*2.7+j*.85
    const sway=low?0:(7+3*j)*sin(phase)+4*cos(phase*1.72)+jerk*(21-j*3)
    const shear=sway/(l-y0)
    const angle=atan2(l-q,f-p)-PI*.5,z=w/14
    const vertical=l+19*z*cos(angle),shift=(vertical-y0)*shear
    tips[j]=[f-19*z*sin(angle)+shift,vertical-.32*shift]
    if(front!==(j!==0))continue
    c.save();c.transform(1,0,shear,1-.32*shear,-shear*y0,.32*shear*y0)
    c.drawImage(looms[i][j],84-88/.75,-44,176/.75,288)
    if(level>.06){
     c.globalAlpha*=level*.84
     const dx=-w*.26,dy=w*.27
     c.beginPath();c.moveTo(x0+dx,y0+dy)
     c.bezierCurveTo(m+dx,n+dy,p+dx,q+dy,f+dx,l+dy)
     pen(c,'#6399ff',w*.13)
    }
    c.restore()
   }
   if(!front){c.restore();continue}
   c.globalCompositeOperation='lighter'
   c.globalAlpha=alpha*(low?.18:.16+.12*cos(sec*11+i*2))
   spot(c,cool,...tips[1],32)
   if(level>.02){
    const from=tips[frame%3===0?0:1],to=prng()>.57?tips[2]:socket
    const flash=level*(.65+.35*prng())
    c.globalAlpha=alpha*flash
    spot(c,cool,...from,135);spot(c,cool,...to,120)
    spot(c,cool,17,14,235,174)
    strike(c,from,to,prng,1.3)
    if(level>.5)strike(c,tips[0],tips[2],prng,.76)
    c.globalAlpha=alpha*flash*.8
    spot(c,cool,...from,143,6);spot(c,cool,...to,96,4)
   }
   if(!low)for(const {at,stars} of bursts){
    if(t<at||t>at+.71)continue
    for(const [side,delay,vx,vy,life,r] of stars){
     const dt=t-at-delay
     if(i!==side||dt<=0||dt>life)continue
     const [sx,sy]=tips[1],age=dt/life
     const tx=sx+vx*dt,ty=sy+(vy+957*dt)*dt
     c.globalAlpha=alpha*(1-age*age)
     c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-vx*.016,ty-(vy+1914*dt)*.016)
     pen(c,age<.54?'#ffbf68':'#ff6119',max(r*(1-age),.75/scale))
     spot(c,ember,tx,ty,r*5)
    }
   }
   c.restore()
  }
 }
}
