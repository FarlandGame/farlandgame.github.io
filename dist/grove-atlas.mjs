// Glasswood, in relief. The survey is sampled once in world coordinates.
// The camera passes between the two pillars at the end of the shot.
const {PI,sin,cos,max,min,sqrt,abs,exp,floor}=Math, tau=2*PI
const ease=x=>(x=max(0,min(x,1)),x*x*(3-2*x))
const sq=x=>x*x
const spring=(x,z,a,b,u,v)=>exp(-sq((x-a)/u)-sq((z-b)/v))
function ground(x,z){
 const lake=spring(x,z,-.57,.4,.44,.32)
 const rock=.6*spring(x,z,-.82,-.63,.34,.38)+.34*spring(x,z,-1.07,-.17,.29,.31)
    +.54*spring(x,z,.72,-.75,.38,.28)+.48*spring(x,z,1.07,-.27,.28,.33)
    +.25*spring(x,z,-.04,-1.03,.56,.26)
 const ridges=abs(sin(x*8+z*4+.45*sin(z*10))*.28+.58*sin(z*9-x*4)+.23*sin(x*29+z*19)+.09*sin(z*51-x*30))
 return -.032+rock*(.82+ridges*.55)+(.041*sin(x*6+z*3)*cos(z*6-x)+.013*sin(x*13-z*16)+.01*cos(x*32+z*22))*(1-lake)-.055*lake
}
function trail(z){return .132*sin((z+.16)*6)*sin((z+.16)*2.8)}
function shore(a,k=1){
 const d=k*(1+.12*sin(a*3+.8)+.06*cos(a*5-2)+.033*cos(a*9))
 return [-.576+.39*cos(a)*d,-.005,.385+.256*sin(a)*d]
}
function series(n,f){return Array.from({length:n+1},(_,i)=>f(i/n,i))}
function ring(x,y,z,r,n=44){return series(n,u=>[x+r*cos(u*tau),y,z+r*sin(u*tau)])}
function survey(modest){
 let seed=127
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const contours=[],pines=[],ticks=[],dashes=[],dust=[],strata=[],peaks=[],falls=[]
 const rows=modest?38:49,cols=modest?51:64
 for(let j=1;j<rows;j++){
  const v=j/rows*2-1,z=v*1.25,span=1.34*sqrt(1-v*v)
  const points=series(cols,(u,i)=>{
   const x=(2*u-1)*span,y=ground(x,z)
   if(i%4===1&&rand()<.67)dust.push([x,y+.011,z,rand()*tau])
   if(y>.19&&rand()<.15)peaks.push([x,y+.006,z,rand()*tau])
   if((i===0||i===cols)&&rand()<.75)falls.push([x,y,z,.1+rand()*.29,rand()])
   return [x,y,z]
  })
  contours.push({points,z,j})
 }
 // Sparse meridians run across the changing elevations.
 for(let i=1;i<15;i++){
  const x=(i/7.5-1)*1.34,half=1.25*sqrt(1-sq(x/1.34))
  strata.push(series(modest?30:44,u=>{const z=(2*u-1)*half;return [x,ground(x,z),z]}))
 }
 for(let i=0;i<120;i++){
  const a=tau*i/120,l=i%10===0?.095:i%3===0?.043:.019
  ticks.push([[1.43*cos(a),-.17,1.43*sin(a)],[(1.43+l)*cos(a),-.17,(1.43+l)*sin(a)]])
  if(!(i%2))dashes.push(series(2,k=>[1.386*cos(a+.034*k),-.17,1.386*sin(a+.034*k)]))
 }
 const pineCount=modest?37:49
 for(let i=0;i<420&&pines.length<pineCount;i++){
  const x=rand()*2.5-1.25,z=rand()*1.91-1.01,y=ground(x,z)
  if(sq(x/1.28)+sq(z/1.21)>1||abs(x)<.25||y>.27||
     sq((x+.58)/.47)+sq((z-.38)/.34)<1||
     sq((x-.67)/.30)+sq((z-.37)/.29)<1)continue
  if(pines.some(q=>sq(x-q[0])+sq(z-q[2])<.0037))continue
  pines.push([x,y,z,rand()*.165+.073,rand()])
 }
 pines.sort((a,b)=>a[2]-b[2])
 const water=series(96,u=>shore(tau*u))
 const coast=series(64,u=>shore(tau*u,1.08))
 const sky=Array.from({length:modest?51:121},()=>[(rand()-.5)*2.7,rand(),(rand()-.5)*2.4,rand()*tau])
 const mist=Array.from({length:modest?28:63},()=>[(rand()-.5)*.327,rand(),rand()*.074,rand()*tau])
 return {contours,pines,ticks,dashes,dust,strata,peaks,falls,water,coast,sky,mist,
  rim:ring(0,-.17,0,1.42,144),path:series(91,u=>{const z=1.08-u*1.26,x=trail(z);return [x,ground(x,z)+.025,z]})}
}
export function makeAtlas(modest=false,reduced=false){
 const world=survey(modest)
 // Share one soft light texture per color instead of evaluating gradients
 // across every pixel of every light, especially on software canvases.
 const sprites=new Map()
 function pine(color){
  if(!sprites.has('fir'+color)){
   const sprite=document.createElement('canvas')
   sprite.width=27;sprite.height=45
   const c=sprite.getContext('2d')
   c.scale(.5625,.5625);c.lineJoin='bevel';c.lineWidth=2.15;c.strokeStyle=color;c.fillStyle='#130527'
   c.beginPath();c.moveTo(24,2)
   for(const s of [1,-1]){
    for(let j=s>0?1:5;j>0&&j<=5;j+=s){
     const x=6+j*2.8,y=5+j*12
     c.lineTo(24+s*(s>0?x:4),y-(s>0?0:5));c.lineTo(24+s*(s>0?4:x),y-(s>0?5:0))
    }
    if(s>0)c.lineTo(24,75)
   }
   c.closePath();c.fill();c.stroke()
   sprites.set('fir'+color,sprite)
  }
  return sprites.get('fir'+color)
 }
 function glow(c,x,y,w,h,color){
  let sprite=sprites.get(color)
  if(!sprite){
   sprite=document.createElement('canvas')
   sprite.width=sprite.height=128
   const ctx=sprite.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,color);g.addColorStop(.31,color+'70');g.addColorStop(1,color+'00')
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
   sprites.set(color,sprite)
  }
  c.drawImage(sprite,x-w,y-h,w*2,h*2)
 }
 return function draw(c,cx,cy,size,t,p,fault=0,burst=0){
  if(!(size>0&&c.globalAlpha>0))return
  const shimmer=reduced?0:t
  const reveal=ease((p+.026)/.148),gate=ease((p-.45)/.27),open=ease((p-.68)/.21)
  const fly=reduced?0:burst*burst
  const yaw=(reduced?.11:-.72+1.16*ease(p/.7)-.425*ease((p-.59)/.43))*(1-fly)
  const pitch=(reduced?.49:.83-.47*ease((p-.06)/.85))*(1-fly)
  const center=.09+.127*gate+.11*fly,targetZ=-.21*fly
  const C=cos(yaw),S=sin(yaw),cp=cos(pitch),sp=sin(pitch)
  const distance=4.12-3.93*fly,lens=503+33*p+61*gate
  const alpha=c.globalAlpha,glitch=reduced?0:fault
  const pulse=sin(1.8*shimmer)
  const T=fault>.36?['#ffa583','#ff5539','#ff2b2b','#ffded8','#ff7358']:['#dbbaff','#ad59ff','#7523ff','#fff7ff','#80eaff']
  const [lilac,violet,deep,ice,cyan]=T
  c.save();c.translate(cx,cy);c.scale(size/400,size/400)
  c.lineJoin='bevel';c.lineCap='butt';c.imageSmoothingEnabled=true
  const opacity=k=>{c.globalAlpha=alpha*min(1,max(0,k))}
  function stroke(color,width=1){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function fill(color){c.fillStyle=color;c.fill()}
  function at(x,y,z){
   z-=targetZ;y-=center
   const d=z*C+x*S,k=lens/max(.15,distance-(d*cp+y*sp))
   return [(x*C-z*S)*k,(d*sp-y*cp)*k,k]
  }
  function trace(points){
   let first=true
   for(const v of points){
    const a=at(v[0],v[1],v[2])
    if(first)c.moveTo(a[0],a[1]);else c.lineTo(a[0],a[1])
    first=false
   }
  }
  function line(points,color,width=.75){
   c.beginPath();trace(points);stroke(color,width)
  }
  function face(points,color,rim,width=.8){
   c.beginPath();trace(points);c.closePath();fill(color);if(rim)stroke(rim,width)
  }
  function star(x,y,r,col){
   glow(c,x,y,r*2.1,r*2.1,col)
   c.fillStyle=ice;c.beginPath()
   c.moveTo(x-r*1.4,y);c.lineTo(x-.7,y-.68);c.lineTo(x,y-r*2)
   c.lineTo(x+.7,y-.68);c.lineTo(x+r*1.4,y);c.lineTo(x+.7,y+.68)
   c.lineTo(x,y+r*2);c.lineTo(x-.7,y+.68);c.closePath();c.fill()
  }
  // Keep the survey suspended above a broken engraved dial.
  function terrain(){
   const strength=(1-ease((fly-.03)/.45))*ease(p/.065)
   opacity(strength*.37)
   line(world.rim,violet,.65)
   c.beginPath();world.dashes.forEach(trace);stroke(lilac,1.1)
   c.beginPath();world.ticks.forEach(trace);stroke(lilac,.65)
   opacity(strength*.9)
   for(let i=0;i<3;i++){
    const a=shimmer*.24+i*tau/3
    line(series(21,u=>[1.434*cos(a+u*.55),-.168,1.434*sin(a+u*.55)]),i===0?cyan:lilac,1.15)
   }
   opacity(strength*.285)
   c.beginPath()
   for(const [x,y,z,h] of world.falls)trace([[x,y,z],[x,y-h,z]])
   stroke(violet,.7)
   c.beginPath();world.strata.forEach(trace);stroke(violet,.48)
   const sweep=2.75*((shimmer*.233)%1)-1.4
   for(const {points,z,j} of world.contours){
    const f=exp(-sq((z-sweep)/.098))
    const lit=(j%5===0?.62:.344)+.058*sin(13*z+shimmer*3)
    opacity(strength*ease((reveal*1.75-.5*z-.52)*6)*(lit+.45*f))
    const jitter=sin(j*15+floor(t*22)*1.82)*glitch*(j%8?1:15)
    if(jitter)c.translate(jitter,0)
    line(points,f>.62?cyan:j%5? violet:lilac,j%5===0?.85:.60)
    if(jitter)c.translate(-jitter,0)
   }
   opacity(strength*.81)
   c.fillStyle=lilac
   for(const [x,y,z,a] of world.dust){
    const [u,v]=at(x,y,z),w=.65+.64*sq(sin(a+shimmer*1.58))
    c.fillRect(u,v,w,w)
   }
   opacity(strength*.75);c.fillStyle=ice
   for(const [x,y,z] of world.peaks){
    const [u,v]=at(x,y,z)
    c.fillRect(u,v,1,1)
   }
   opacity(strength*reveal)
   // Blackwater reflects thin bands of cyan under its contour.
   face(world.water,'#100b28',cyan,.94)
   opacity(strength*reveal*.54);line(world.coast,violet,.82)
   const [mx,my]=at(-.58,0,.4)
   glow(c,mx,my,42,23,cyan)
   c.beginPath()
   for(let i=0;i<25;i++){
    const x=-.59+.193*cos(22*i+shimmer*.41),z=.388+.16*sin(i*16.84)
    trace([[x,0,z],[x+.049+.044*sin(i*34+shimmer),0,z]])
   }
   stroke(cyan,.8)
   opacity(strength*reveal*.88)
   for(const [x,y,z,h,k] of world.pines){
    const [a,b,R]=at(x,y,z),H=h*R*cp
    c.drawImage(pine(k>.34?violet:lilac),a-H*.3,b-H,H*.6,H)
   }
   cabin()
  }
  function cabin(){
   const x=.676,y=.018,z=.366
   const front=[[x-.16,y,z+.115],[x-.16,y+.17,z+.115],[x,y+.31,z+.115],[x+.16,y+.17,z+.115],[x+.16,y,z+.115]]
   face([[x+.16,y,z+.115],[x+.16,y+.17,z+.115],[x+.16,y+.17,z-.115],[x+.16,y,z-.115]],'#120526',violet)
   face(front,'#1f0944',lilac,.89)
   for(const j of [-1,1]){
    const roof=d=>[x+j*d*.199,y+.337-d*.18,z+.14]
    face([roof(0),roof(1),[x+.199*j,y+.157,z-.15],[x,y+.337,z-.15]],'#230852',lilac,.89)
    for(let n=1;n<5;n++)line([roof(.2*n),[x+.199*.2*j*n,y+.337-.18*.2*n,z-.15]],violet,.5)
    const a=x+.105*j
    face([[a-.026,y+.059,z+.122],[a-.026,y+.131,z+.122],[a+.026,y+.131,z+.122],[a+.026,y+.059,z+.122]],cyan)
   }
   line([[x-.04,y,z+.12],[x-.04,y+.118,z+.12],[x+.04,y+.118,z+.12],[x+.04,y,z+.12]],lilac,1)
   line([[x-.174,y+.171,z+.13],[x,y+.31,z+.13],[x+.174,y+.171,z+.13]],lilac,.92)
   for(const j of [-1,1]){
    const a=x+.105*j
    line([[a,y+.061,z+.127],[a,y+.131,z+.127]],deep,.86)
    line([[a-.026,y+.094,z+.127],[a+.026,y+.094,z+.127]],deep,.75)
   }
   face([[x-.117,y+.294,z-.01],[x-.117,y+.407,z-.01],[x-.054,y+.407,z-.01],[x-.054,y+.312,z-.01]],'#1a0c30',lilac,.76)
   const [u,v]=at(x,y+.091,z+.13)
   glow(c,u,v,23,14,cyan)
  }
  function route(){
   const a=ease((p-.125)/.15)*(1-ease(fly/.36))
   if(!a)return
   opacity(a*.54)
   line(world.path,violet,1.15)
   const f=shimmer*.52%1
   for(let i=0;i<world.path.length;i+=2){
    const [x,y,z]=world.path[i],[u,v]=at(x,y,z),k=exp(-sq((i/91-f)/.092))
    opacity(a*(.5+.5*k));c.fillStyle=k>.34?cyan:ice
    const w=1.14+1.6*k
    c.fillRect(u-w/2,v-w/2,w,w)
   }
   for(let i=0;i<3;i++){
    const z=.914-i*.34,x=trail(z),y=ground(x,z)+.032
    const power=ease((p-.367-.111*i)/.092),height=.051+.083*power+.015*sin(shimmer*2.65+i)
    const [u,v]=at(x,y+height,z),[h,b]=at(x,y,z)
    opacity(a*(.4+power*.6))
    line(ring(x,y,z,.065,26),cyan,1.05)
    line([[x,y,z],[x,y+height,z]],ice,1.06)
    if(power){
     glow(c,h,b,18,6,deep);glow(c,u,v,4,27*power,violet)
     star(u,v,3.7+power*2.4,cyan)
    }else glow(c,u,v,5,5,lilac)
   }
  }
  function threshold(){
   const z=-.196,y=-.027
   const D=(x,h,b=0)=>[x,y+h,z+b]
   const [u,v,R]=at(0,y+.365,z)
   const k=min(3,R/160)
   // An illuminated halo hangs behind the lancet.
   const halo=ease((p-.32)/.28)*(1-ease(fly/.28))
   if(halo){
    opacity(.45*halo)
    for(const r of [.57,.596])line(series(83,a=>D(r*cos(a*tau),.402+r*sin(a*tau),-.106)),violet,.8)
    c.beginPath()
    for(let i=0;i<76;i++){
     const a=i*tau/76+.061*shimmer,d=i%4===0?.632:.607
     trace([D(.585*cos(a),.402+.585*sin(a),-.106),D(d*cos(a),.402+d*sin(a),-.106)])
    }
    stroke(lilac,.87)
   }
   if(gate<=0)return
   opacity(gate*.63);glow(c,u,v,k*117,k*137,deep)
   const entrance=(r,base,tip,b=0)=>{
    const points=[D(-r,0,b)]
    for(const s of [-1,1])for(let i=0;i<=16;i++){
     const a=s===-1?i/16:1-i/16
     points.push(D(s*r*(1-a*a),base+(tip-base)*a,b))
    }
    points.push(D(r,0,b));return points
   }
   const foot=at(0,0,z)[1],top=at(0,1.19,z)[1],scan=foot+(top-foot)*gate
   c.save();c.beginPath();c.rect(-450,scan,900,1800);c.clip()
   opacity(ease((p-.45)/.058))
   face(entrance(.32,.43,.94,-.059),'#090419',deep,2*k)
   const g=c.createLinearGradient(0,v-R*.34,0,v+R*.37)
   g.addColorStop(0,'#13042e');g.addColorStop(.53,'#290b53')
   g.addColorStop(1,'#57299a')
   face(entrance(.209,.411,.755),g,lilac,1.29*k)
   for(const j of [-1,1]){
    const x=j*.305
    for(let m=0;m<2;m++){
     const a=x+j*m*.096,H=1.075-m*.33,w=.046-.012*m
     face([D(a-w,0,.07),D(a-w,.72*H,.07),D(a,H,.07),D(a+w,.72*H,.07),D(a+w,0,.07)],'#100726',lilac,k*.88)
     line([D(a,0,.07),D(a,H,.07)],violet,k)
     for(const d of [.082,.528,.68,.73]){
      line([D(a-w*1.27,d*H,.07),D(a+w*1.27,d*H,.07)],cyan,k*.84)
     }
     const [tx,ty]=at(...D(a,H,.07))
     if(gate>.8)star(tx,ty,m?2.4:3.55,lilac)
    }
    for(let i=0;i<2;i++){
     const h=.56-i*.322
     const strip=[D(x,h,.07),D(x+j*.034,h-.103,.07),D(x,h-.204,.07),D(x-j*.034,h-.103,.07),D(x,h,.07)]
     line(strip,violet,k*.74)
    }
    const a=x*.67
    line([D(a,.463),D(a,.736),D(.111*j,.807),D(.11*j,.62)],violet,k*.92)
   }
   for(let i=0;i<4;i++){
    const a=i/3
    line(entrance(.218+a*.079,.42+a*.039,.768+a*.152,.02+a*.034),i===3?ice:i===0?cyan:violet,k*(i===3?1.35:.91))
   }
   for(let i=-3;i<=3;i++){
    const x=i*.054,d=.643-.17*sq(i/3)
    opacity((1-open)*.77)
    line([D(x,0),D(x,d),D(x-.014,d-.061),D(x+.014,d-.061),D(x,d)],lilac,.84*k)
   }
   opacity(1)
   for(let i=0;i<3;i++){
    const w=.34+.048*i,d=.08+.043*i
    line([D(-w,-.012*i,d),D(0,-.012*i,d+.046),D(w,-.012*i,d)],lilac,k)
   }
   const rosette=series(72,a=>{
    const d=.066+.021*cos(a*tau*8)
    return D(d*cos(a*tau),.802+d*sin(a*tau),.064)
   })
   face(rosette,'#221153',ice,k*.93)
   line(series(30,a=>D(.054*cos(a*tau),.802+.054*sin(a*tau),.064)),cyan,k*.85)
   const [rx,ry]=at(...D(0,.802,.064))
   star(rx,ry,5*k,lilac)
   if(open>0){
    opacity(open)
    for(let i=0;i<4;i++){
     const d=(shimmer*.67+i/4)%1
     opacity(open*.55*sin(PI*d))
     line(entrance(.199*(1-d*.74),.41-.115*d,.74-.313*d,-d*.072),lilac,.93*k)
    }
    opacity(open)
    for(const [x,b,z,a] of world.mist){
     const q=(b+shimmer*.265)%1
     const [m,n]=at(...D(x*(1-.39*q),q*.598,z))
     c.fillStyle=sin(a+shimmer)>0?cyan:ice;c.fillRect(m,n,k*.86,k*(1+.042*R*b))
    }
    glow(c,u,v+k*25,R*.202,R*.43,violet)
    glow(c,u,v+k*17,R*(.055+.15*burst),R*.41,ice)
    star(u,v+k*14,(6+pulse+burst*11)*k,ice)
   }
   c.restore()
   if(gate<1){
    opacity(sin(gate*PI))
    glow(c,u,scan,105,7,cyan)
    glow(c,u,scan,31,2,ice)
   }
  }
  if(fly<.48)terrain()
  threshold()
  if(fly<.36)route()
  opacity(.75*reveal*(1-fly))
  for(const [x,h,z,a] of world.sky){
   const [u,v]=at(x,.22+((h+.087*shimmer)%1),z)
   if(abs(u)>205||abs(v)>192)continue
   const r=.43+.96*sq(sin(a+shimmer))
   c.fillStyle=a>3.9?cyan:lilac;c.fillRect(u,v,r,r)
  }
  if(burst>.32){
   opacity(ease((burst-.32)/.68))
   glow(c,0,0,92+190*burst,122+178*burst,ice)
  }
  c.restore()
 }
}
