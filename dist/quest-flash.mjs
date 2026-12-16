// Final desktop cue. The glass light is drawn in screen space over the
// unbroken error windows. All times are seconds from the recycle bin click.
import {surface,random,fill,line,linear,light,stops} from './quest-obsidian.mjs?v=26'
const {abs,sin,cos,min,max,sqrt,exp,PI,hypot}=Math
const TAU=2*PI,DROP=11.55,LAND=12.02,SKIP=12.285,SETTLE=12.395,PULSE=12.635
const clamp=x=>max(0,min(1,x))
function ease(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function oval(g,x,y,w,h,col,thick=0){
 g.beginPath();g.ellipse(x,y,w,h,0,0,TAU)
 if(thick){g.strokeStyle=col;g.lineWidth=thick;g.stroke()}
 else{g.fillStyle=col;g.fill()}
}
function spot(g,x,y,r,...cols){
 return stops(g.createRadialGradient(x,y,0,x,y,r),...cols)
}
// Reflect the room lights over a convex glass surface once. Leave the
// foreground cage and the central plasma independent of the reflections.
function* polish(ball){
 const W=ball.width,g=ball.getContext('2d'),im=g.createImageData(W,W),q=im.data
 const r=random(882),N=W/2
 for(let y=0;y<W;y++){
   const v=(y+.5-N)/N
   for(let x=0;x<W;x++){
     const u=(x+.5-N)/N,a=u*u+v*v
     if(a>1)continue
     const z=sqrt(1-a),nx=2*z*u,ny=2*z*v,nz=2*z*z-1
     const rim=(1-z)**2
     const fres=exp(-(((z-.162)*15)**2)),tint=(.7+.3*cos(40*z+nx*1.6))
     const band=ny+.34*nx+.32*nz
     const strip=exp(-((band*14)**2))*(.2+.65*a)
     const pane=(ny<-.47&&ny>-.91&&nx<.13&&nx>-.89&&abs(nx+.42)>.034&&abs(ny+.71)>.03)?(.18-.48*ny):0
     const high=max(0,-nx*.54-ny*.73+nz*.42)**38,edge=max(0,.82*nx-.36*ny-.43*nz)**8
     const shimmer=4*r()+4+12*tint+157*strip+223*high+pane*193
     const k=4*(y*W+x)
     q[k]=.8*shimmer+133*fres+56*rim+88*edge+35*a
     q[k+1]=shimmer+161*fres+25*rim+13*edge+19*a
     q[k+2]=24+shimmer*1.13+177*fres+115*rim+153*edge+54*a
     q[k+3]=255*clamp((1-a)*N*.6)
   }
   if(y%22===21)yield
 }
 g.putImageData(im,0,0)
 g.translate(N,N);g.scale(N,N)
 oval(g,0,0,.988,.988,'#cbc6ff',.009)
 oval(g,0,0,.944,.944,'#14123982',.021)
 g.rotate(-.27)
 for(let i=0;i<34;i++){
   const a=.27*r()+.12*r(),t=i/34*TAU
   g.beginPath();g.arc(0,0,.96-r()*.11,t,t+a)
   g.lineWidth=r()*.008+.002;g.strokeStyle=i%2?'#ffffffa1':'#c6ebff74';g.stroke()
 }
}
// The two rings consist of individually lit facets. Projection sorts
// the far halves behind the glass and keeps the near halves in front.
function gyros(g,t,charge,front){
 for(let ring=0;ring<2;ring++){
   const spin=ring?-.92+t*2.7:1.04+t*3.1
   const tilt=(ring?1:-1)*(.99+.4*sin(4*t+ring*3.7))+.13*charge
   const a=cos(spin),b=sin(spin),l=cos(tilt),m=sin(tilt),R=1.025+.095*ring+charge*.098
   function point(u,r){
     const x=r*cos(u),y=r*sin(u)*l,z=r*sin(u)*m,p=1/(1-z*.137)
     return [(x*a-y*b)*p,(x*b+y*a)*p,z]
   }
   for(let k=0;k<88;k++){
     const u=k*TAU/88,v=(k+1.01)*TAU/88
     const p=point(u,R),q=point(v,R)
     if((p[2]+q[2]>=0)!==front)continue
     const lit=.47+.39*cos(u*3+spin)+.14*sin(u*7.7)
     const n=19+Math.round(158*lit)
     line(g,'#0c0a23',.128,p[0],p[1],q[0],q[1])
     line(g,'rgb('+n+','+(n+7)+','+(n+31)+')',.096,p[0],p[1],q[0],q[1])
     const s=point(u,R+.033),e=point(v,R+.033)
     line(g,'#f1f8ffad',.011,s[0],s[1],e[0],e[1])
     if(k%11===0){
       oval(g,p[0],p[1],.071,.071,'#201934')
       oval(g,p[0],p[1],.038,.038,'#e4faff')
     }else if(k%11!==1)line(g,ring?'#b699ff':'#8de6ff',.021,p[0],p[1],q[0],q[1])
   }
 }
}
function heart(g,t,charge){
 g.save();g.rotate(-t*1.83)
 const n=8
 for(let i=0;i<n;i++){
   g.rotate(TAU/n)
   const f=.24+.036*sin(t*9+i*.51),r=.56+.08*cos(t*5-i*1.1)
   g.beginPath();g.moveTo(-.08,.14);g.quadraticCurveTo(-.18,.34,0,r)
   g.quadraticCurveTo(f,.36,.1,.10);g.closePath()
   g.fillStyle=linear(g,0,.13,.06,r,'#ffffff','#bfceff','#845bffa3','#7657ff00')
   g.fill()
 }
 g.restore()
 const size=.32+.045*sin(t*9)+.25*charge
 oval(g,0,0,.8,.8,spot(g,0,0,.8,'#ffffff','#d2f6ff','#9281ff9f','#484aff00'))
 oval(g,0,0,size,size,spot(g,0,0,size,'#ffffff','#ffffff','#ecfaff','#affbff22'))
}
function chargeRays(g,x,y,r,brightness,seed){
 if(brightness<=.002)return
 const rand=random(seed)
 g.save();g.translate(x,y);g.globalAlpha*=brightness
 for(let i=0;i<56;i++){
   const a=rand()*TAU,d=r*(.45+rand()**3*1.7)
   const u=cos(a),v=sin(a),z=r*(.00036+.0039*rand()**3)
   for(const wide of [true,false]){
     const q=wide?z*11:z
     const grad=wide?linear(g,0,0,d*u,d*v,'#e1f3ff7f','#958cff1a','#7f6dff00'):
       linear(g,0,0,d*u,d*v,'#ffffffec','#d4eaff9b','#acacff32','#847cff00')
     g.beginPath();g.moveTo(-v*q,u*q);g.lineTo(u*d,v*d);g.lineTo(v*q,-u*q);g.fillStyle=grad;g.fill()
   }
 }
 g.restore()
}
function shadow(g,x,y,r,height){
 const f=clamp(1-height/(r*4))
 if(f<=0)return
 g.save();g.globalAlpha=f;light(g,x,y,r*(2.1-.63*f),r*.28,'#030012fd')
 light(g,x,y,r*.84,r*.04,'#c7e1ffff');g.restore()
}
function bounce(t){
 if(t<LAND)return 1-clamp((t-DROP)/(LAND-DROP))**2
 if(t>=SETTLE)return 0
 const first=t<SKIP,u=first?(t-LAND)/(SKIP-LAND):(t-SKIP)/(SETTLE-SKIP)
 const span=(first?SKIP-LAND:SETTLE-SKIP)/(LAND-DROP)
 return span*span*u*(1-u)
}
function flare(g,x,y,w,h,size,amount){
 if(amount<=0)return
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=clamp(amount)
 light(g,x,y,size*2.6,size*2.6,'#8388fff0')
 light(g,x,y,max(w*.43,size*2),size*.065,'#8bd9ffff')
 light(g,x,y,w*.55,size*.017,'#ecfbffff')
 light(g,x,y,size*.05,min(h*.6,size*1.8),'#948bffab')
 g.restore()
}

export function makeFlash(canvas){
 const c=canvas.getContext('2d'),ball=surface(336),bake=polish(ball)
 let ready=false
 function warm(t){
   if(t<.75||ready)return
   const end=performance.now()+1.15
   do{ready=bake.next().done}while(!ready&&(t>=DROP||performance.now()<end))
 }
 function draw(t,quiet){
   const w=canvas.width,h=canvas.height,d=min(w,h),cx=w*.5,cy=h*.50
   const fade=ease(11.36,11.86,t)
   const r=d*(.117+.012*clamp(1-w/h))
   const air=quiet?0:bounce(t)*(.5*h+1.43*r)
   const x=cx+(quiet?0:d*.116*(1-ease(DROP-.21,SETTLE,t))),y=cy-air
   const charge=ease(12.30,12.623,t)
   const blast=quiet?ease(12.04,13.13,t):ease(PULSE-.008,PULSE+.237,t)
   c.save()
   if(blast>=1){fill(c,'white',0,0,w,h);c.restore();return}
   // Compress the desktop contrast only once. The windows remain intact.
   c.globalAlpha=fade*(quiet?.51:.79);fill(c,'#060617',0,0,w,h)
   const shadowEdge=c.createRadialGradient(cx,cy,d*.1,cx,cy,hypot(w,h)*.54)
   shadowEdge.addColorStop(0,'#1c255c00');shadowEdge.addColorStop(.59,'#0f072c47')
   shadowEdge.addColorStop(1,'#000007dd')
   fill(c,shadowEdge,0,0,w,h);c.globalAlpha=1
   if(t>=DROP){
     if(!quiet){
       shadow(c,x,cy+r*1.12,r,air)
       for(const [at,p] of [[LAND,1],[SKIP,.46],[SETTLE,.19]]){
         const u=(t-at)/.34
         if(u<=0||u>=1)continue
         c.save();c.globalAlpha=p*(1-u)**2
         const len=r*(.22+3.7*(1-(1-u)**2))
         oval(c,cx,cy+r*1.08,len,len*.115,'#b0cfff',max(1,r*.029))
         light(c,cx,cy+r*1.08,len,r*.138,'#96ccffdf');c.restore()
       }
       if(t<LAND){
         const velocity=1-bounce(t)
         light(c,x,y-r,r*.89,r*(1+3.7*velocity),'#7569ffad')
         for(let j=0;j<20;j++){
           const a=x+r*.9*sin(j*234.7),v=y-(1.14+sin(j*3.2))*r
           line(c,'#eaf6ff87',r*.012,a,v,a+r*.034,v-r*.53*velocity)
         }
       }
     }
     const spin=quiet?.38:(min(t,SETTLE)-DROP)*2.34+.012*charge
     c.save()
     if(quiet)c.globalAlpha=ease(DROP,12.02,t)
     c.translate(x,y);c.scale(r,r)
     light(c,0,0,2.1,2.1,'#6f86ffc4')
     gyros(c,spin,charge,false)
     c.drawImage(ball,-1,-1,2,2)
     heart(c,spin,charge)
     gyros(c,spin,charge,true)
     c.restore()
     if(!quiet){
       chargeRays(c,x,y,r*2.37,charge*charge*.87,621)
       flare(c,x,y,w,h,r,.12+charge*.71)
     }
   }
   if(quiet){
     c.globalAlpha=blast;fill(c,'white',0,0,w,h)
   }else if(blast>0){
     // One expanding exposure, then sustained white. No strobe.
     const reach=hypot(cx,cy),v=1-(1-blast)**2
     const radius=r*.56+reach*1.55*v
     chargeRays(c,cx,cy,reach*(.71+.66*v),1-blast,492)
     flare(c,cx,cy,w,h,r+v*d,1)
     const bloom=c.createRadialGradient(cx,cy,0,cx,cy,radius)
     bloom.addColorStop(0,'#fff');bloom.addColorStop(.58,'#fff')
     bloom.addColorStop(.74,'#e4faff');bloom.addColorStop(.87,'#a4acffd3');bloom.addColorStop(1,'#afa6ff00')
     fill(c,bloom,0,0,w,h)
     c.globalAlpha=blast;fill(c,'white',0,0,w,h)
   }
   c.restore()
 }
 return {draw,warm}
}
