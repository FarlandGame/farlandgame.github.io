// Cut from the player's viewpoint to a hanging instant. The fracture and
// the falling diadem share one clock with the two impacts in the shock cue.
import {crown} from './quest-relic.mjs?v=34'
const {max,min,PI,sin,cos,hypot}=Math
const rise=(a,b,t)=>{
 const x=min(1,max(0,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
export const verdictEnd=4.65
export function verdict(canvas,reduced){
 const c=canvas.getContext('2d')
 const snap=document.createElement('canvas'),photo=snap.getContext('2d')
 const rays=Array.from({length:27},(_,j)=>{
  const a=2*PI*(j+.33*sin(j*17))/27
  const points=[]
  for(let k=1;k<=8;k++){
   const f=k*k/64,tilt=a+.059*sin(153*k+j*171)
   points.push([cos(tilt)*f,sin(tilt)*f])
  }
  return points
 })
 const motes=Array.from({length:104},(_,i)=>{
  const a=i*2.4,d=.11+.74*(.5+.5*sin(i*56.8))
  return [d*cos(a),d*sin(a),.5+.48*cos(i*3.52),i%2?'1':'0']
 })
 let captured=false
 return (t,draw)=>{
  const w=canvas.width,h=canvas.height,s=min(w,h)
  const reach=rise(.41,.85,t),ripple=rise(.84,1.4,t),fall=rise(1.56,4.64,t)
  const hit=reduced?0:rise(.65,.873,t)
  const cx=.5*w,cy=.458*h,px=cx+s*.2,py=cy+s*(.18-.125*reach)
  if(!captured){
   draw(reduced?0:reach)
   if(t>=.86&&!reduced){
    snap.width=w;snap.height=h;photo.drawImage(canvas,0,0);captured=true
   }
  }
  c.save()
  if(captured){
   c.fillStyle='#060411';c.fillRect(0,0,w,h)
   // Shards hang in the air, then each yields to gravity at a different rate.
   const R=hypot(w,h)
   for(let i=0;i<rays.length;i++){
    const edge=rays[i],next=rays[(i+1)%rays.length],[x,y]=edge[7]
    const f=rise(1.44+.3*cos(i*3.4),4.45,t)
    const d=s*(.003*ripple+.58*f*f)*(.9+.42*sin(i*24))
    c.save();c.translate(px+x*d,py+y*d+f*f*s*(.72+.5*sin(i)))
    c.rotate((f*.82+.002*ripple)*cos(6.8*i))
    c.beginPath();c.moveTo(0,0); 
    for(const [a,b] of edge)c.lineTo(a*R,b*R)
    for(let k=7;k>=0;k--)c.lineTo(next[k][0]*R,next[k][1]*R)
    c.closePath()
    c.clip();c.globalAlpha=1-.95*f;c.drawImage(snap,-px,-py,w,h)
    c.strokeStyle='#ffeaba';c.globalAlpha=(1-f)*ripple*.72;c.lineWidth=.9;c.stroke()
    c.restore()
   }
  }
  const shade=c.createRadialGradient(cx,cy,s*.05,cx,cy,hypot(w,h)*.56)
  shade.addColorStop(0,'#18071800');shade.addColorStop(1,'#0f0017ed')
  c.globalAlpha=.5+.5*rise(0,.6,t);c.fillStyle=shade;c.fillRect(0,0,w,h)
  if(!reduced){
   // The seal gathers in his raised hand, then breaks through the lens.
   const glow=rise(.24,.8,t)*(1-rise(.87,1.21,t))
   if(glow>0){
    c.save();c.translate(px,py)
    const r=s*(.052+.084*reach+.71*ripple)
    const light=c.createRadialGradient(0,0,0,0,0,r)
    light.addColorStop(0,'#fffbe5');light.addColorStop(.2,'#ffdf86bd');light.addColorStop(1,'#ffa54f00')
    c.globalAlpha=glow;c.fillStyle=light;c.fillRect(-r,-r,r*2,r*2)
    c.strokeStyle='#ffefb4';c.lineWidth=max(1,r*.013)
    for(let j=0;j<2;j++){
     c.rotate((j?-2.4:1)*t*3.6);c.beginPath();c.arc(0,0,r*(.57+j*.2),0,PI*2);c.stroke()
     for(let i=0;i<12;i++){
      c.rotate(PI/6);c.fillStyle='#fff6d2';c.fillRect(-1,r*(.5+j*.2),2,r*(i%3?.12:.32))
     }
    }
    c.restore()
   }
   if(hit>0){
    c.globalAlpha=.49*(1-rise(.86,1.12,t))*hit
    c.fillStyle='#ffdfac';c.fillRect(0,0,w,h)
    const release=rise(.85,1.34,t)*.33+rise(.85,4.5,t)
    c.font='bold '+max(8,s*.018)+'px monospace'
    for(const [x,y,a,digit] of motes){
     c.globalAlpha=a*hit*(1-fall)
     c.fillStyle=a>.61?'#ffe6aa':'#e7baff'
     c.fillText(digit,px+x*s*release,py+y*s*release+s*fall*fall)
    }
    const arc=min(1,max(0,(t-1.36)/2.91))
    if(arc>0&&arc<1){
     c.save();c.translate(cx+s*(.22-.48*arc),h+s*(.19-3.6*arc+3.8*arc*arc))
     c.rotate(-.7+arc*4.5);c.scale(1,.35+.65*Math.abs(cos(arc*PI*1.7)))
     c.globalAlpha=rise(0,.1,arc)*(1-fall);crown(c,0,0,s*(.22+.08*arc),t,false);c.restore()
    }
   }
  }
  c.globalAlpha=1;c.fillStyle='#05030c'
  const matte=h*.099*rise(0,.7,t)
  c.fillRect(0,0,w,matte);c.fillRect(0,h-matte,w,matte)
  c.globalAlpha=rise(reduced?.51:3.2,4.45,t);c.fillRect(0,0,w,h)
  c.restore()
 }
}
