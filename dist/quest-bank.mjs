// One continuous view from the saddle to the paving at the mouth. Units
// are the road's world units. The inside edge of the stone rim is at 232.
const {min,max,cos,sin,hypot,sqrt,PI}=Math
const edge=193,rockX=226,release=.99
const mix=(x,y,p)=>x+(y-x)*p
function smooth(a,b,t){const p=max(0,min(1,(t-a)/(b-a)));return p*p*(3-2*p)}
function disk(c,color,x,y,w,h){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill()
}
function glow(c,x,y,r){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fff0d3a9');g.addColorStop(.38,'#ffc17464');g.addColorStop(1,'#ffb66700')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function chip(c,x,y,rotation,scale,glint){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale)
 glow(c,0,0,15+7*glint)
 const v=[[-9,1],[-6,-6],[0,-8],[8,-3],[9,2],[3,7],[-5,6]]
 const ink=['#958aad','#eee4df','#c2b8d5','#766987','#534860','#342c48','#5f526b']
 for(let j=0;j<v.length;j++){
   c.beginPath();c.moveTo(-1,-2);c.lineTo(...v[j]);c.lineTo(...v[(j+1)%v.length]);c.closePath()
   c.fillStyle=ink[(j+Math.floor(rotation*1.15))%7];c.fill()
 }
 if(glint>.25){
   c.globalAlpha*=glint;c.fillStyle='#fff5b6';c.fillRect(-6,-6,9,1.2);c.fillRect(-2,-11,1.2,11)
 }
 c.restore()
}
function dust(c,x,t){
 if(t<=0||t>.43)return
 c.save();c.font='bold 5px monospace';c.globalAlpha*=1-t/.43
 for(let i=0;i<12;i++){
   const u=i/12,y=t*((i%5)*16+18)-140*t*t
   if(y<=0)continue
   c.fillStyle=i%3?'#ba9478':'#c3a1f1';c.fillText(i%2?'0':'1',x+t*(u-.5)*146,-y)
 }
 c.restore()
}
// Draw from shoulder to palm. The far elbow is solved in projection so
// the hand remains on the stone while the body rises from the crouch.
function reach(c,sx,sy,x,y){
 const dx=x-sx,dy=y-sy,d=max(.001,hypot(dx,dy))
 const lift=sqrt(max(0,28*28-.25*d*d))
 const ex=sx+dx*.47-dy*lift/d,ey=sy+dy*.47+dx*lift/d
 function link(u,v,j,k,bracer){
   c.save();c.translate(u,v);c.rotate(Math.atan2(k-v,j-u))
   const w=hypot(j-u,k-v)
   c.lineCap='round';c.lineWidth=bracer?9:11;c.strokeStyle='#1a112c'
   c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.stroke()
   c.font='bold 4px monospace';c.textBaseline='middle'
   for(let i=0;i<9;i++){
     const x=w*i/9
     c.fillStyle=bracer?'#d0b9e4':'#936cb5';c.fillText('01:}'[i%4],x,-3)
     c.fillStyle=i===6?'#f7bd83':'#684c89';c.fillText('{:0+'[i%4],x,.66)
     c.fillStyle='#462c63';c.fillText('/1'[i%2],x,3.3)
   }
   c.restore()
 }
 link(sx,sy,ex,ey,false);link(ex,ey,x,y,true)
 disk(c,'#231a34',x,y,6.5,6);disk(c,'#a08bb9',x+1,y-2,4,2)
}
function tossPose(c,t,age,hero,reduced){
 const down=smooth(.015,.42,age)-smooth(.48,.831,age)
 const swing=smooth(.756,1.054,age)
 const after=smooth(1.058,1.53,age)
 const dip=1-.286*down-.127*after
 const angle=1.16+.21*down+.23*swing
 const hand=smooth(0,.425,age),rise=smooth(.47,.768,age)
 const px=edge-4*down+4*after
 const hx=mix(mix(edge+8,rockX,hand),edge+17,rise)+48*swing-23*after
 const hy=mix(mix(-51,-7,hand),-54,rise)-43*swing+35*after
 const ax=px+9+16*down,ay=-104+43*down+16*after
 if(hand>0)reach(c,ax,ay,hx,hy)
 c.save();c.translate(px,3);c.scale(1.3,1.3);hero(c,t,angle,0,0,dip);c.restore()
 const glint=reduced?0:.52+.48*sin(t*4)
 if(age<.425){
   disk(c,'#060513aa',rockX,-1,12,4)
   chip(c,rockX,-7,0,1,glint)
 }else if(age<release){
   chip(c,hx,hy,rise*.8,1,glint)
 }else{
   // Preserve the release velocity over the cut to the downward view.
   const a=age-release,k=smooth(.756,1.054,release)
   const x=edge+17+48*k,y=-54-43*k
   const at=q=>[x+238*q,y-151*q+478*q*q]
   if(!reduced){
     c.save();c.font='bold 6px monospace'
     for(let i=0;i<8;i++){
       const q=a-.013*i;if(q<0)break
       const [u,v]=at(q);c.globalAlpha=.72-i*.08;c.fillStyle=i%2?'#e9bb9d':'#d2bdee'
       c.fillText(i%2?'0':'1',u-6,v+5*sin(i))
     }
     c.restore()
   }
   chip(c,...at(a),reduced?.8:.8+6.4*a,1-.31*a,0)
 }
 if(!reduced)dust(c,rockX,age-.48)
}
export function makeBank(horse,hero,direct=false){
 return function draw(c,x,y,k,time,scene,age,reduced){
   c.save();c.translate(x,y);c.scale(k,k)
   const t=reduced?0:time
   const alight=scene==='alight',mounted=scene==='dismount'
   const a=mounted?0:alight?age:2.9
   const m=max(0,1-a/.935)
   disk(c,'#080014a8',0,4,124,11)
   horse(c,0,0,1,t,0,0,m,reduced)
   const walk=smooth(1.015,2.776,a),speed=sin(PI*walk)**.52
   const u=mix(-35,edge,walk),v=3+9*sin(PI*walk)
   if(!reduced&&alight)dust(c,-35,a-.91)
   if(m===0)disk(c,'#0904169f',u,v,31,6)
   if(!alight&&!mounted){
     tossPose(c,t,scene==='toss'?age:0,hero,reduced)
   }else{
     if(m===0){
       const wake=1-.068*sin(PI*smooth(.935,1.105,a))
       const heading=1.16+.26*sin(PI*walk)
       const spring=direct?smooth(2.32,2.9,a):0
       c.save();c.translate(u+119*spring,v-92*sin(spring*2.22));c.scale(1.3,1.3)
       hero(c,t,heading,walk*18.85,speed,wake);c.restore()
     }
     if(!direct){
       disk(c,'#060513aa',rockX,-1,12,4)
       chip(c,rockX,-7,0,1,reduced?0:.52+.48*sin(t*4))
     }
   }
   c.restore()
 }
}
