import {drawDoor} from './desktop-door.mjs?v=30';
import {drawActor} from './desktop-actor.mjs?v=30';
import {performanceAt} from './desktop-motion.mjs?v=30';
export {drawEmerald} from './desktop-emerald.mjs?v=30';

// Local units match the black skin's 8x8 head and 8x12 F shirt.
const {sin,cos,min,max}=Math
function blocks(c,t,left,right){
 const wave=(a,b)=>{let x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
 const lean=wave(5.1,6.1)-wave(11.45,12.25)+wave(12.58,13)-wave(17.4,18)
 const laugh=wave(12.68,13)-wave(14.55,15.2)
 const yaw=-.31+.25*lean+.15*sin(t*3),roll=.12*sin(t*2)+laugh*.16, pitch=.12*cos(t*3.1)+.09*laugh*sin(17*t)
 const x=353-63*lean+15*sin(3*t),y=274+14*cos(4*t)+14*laugh*sin(17*t)
 const size=38+9*lean+8*laugh
 const g=c.createLinearGradient(left,0,right,720)
 g.addColorStop(0,'#050006');g.addColorStop(.65,'#900412');g.addColorStop(1,'#ff2113')
 c.fillStyle=g;c.fillRect(left,-900,right-left,2500)
 for(let j=0;j<4;j++){c.fillStyle='#280008';c.fillRect(510-j*24,0,14,720);c.fillStyle='#ff3e1b';c.fillRect(508-j*24,0,2,720)}
 function part(cx,cy,s,a,b,r){
  const project=(u,v,w)=>{
   const X=u*cos(a)+w*sin(a),Z=w*cos(a)-u*sin(a),Y=v*cos(b)-Z*sin(b),q=s/(1-(Z*cos(b)+v*sin(b))*.019)
   return [cx+q*(X*cos(r)-Y*sin(r)),cy+q*(Y*cos(r)+X*sin(r))]
  }
  function poly(p,color,stroke){
   c.beginPath();for(const v of p)c.lineTo(...project(...v));c.closePath();c.fillStyle=color;c.fill()
   if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}
  }
  const face=(u,v,w,h,z,col,edge)=>poly([[u,v,z],[u+w,v,z],[u+w,v+h,z],[u,v+h,z]],col,edge)
  function box(u,v,w,h,z,d,col){
   const l=a<0?u+w:u,k=b>0?v+h:v
   poly([[l,v,z],[l,v,z-d],[l,v+h,z-d],[l,v+h,z]],'#4d0d19','#fc4b33')
   poly([[u,k,z],[u+w,k,z],[u+w,k,z-d],[u,k,z-d]],'#23182b','#ef4740')
   face(u,v,w,h,z,col,'#7f2530')
  }
  return {box,face}
 }
 for(let j=550;j<right;j+=108){
  c.fillStyle='#280008';c.fillRect(j,-900,36,2500);c.fillStyle='#ff4026';c.fillRect(j+36,-900,5,2500)
 }
 const body=part(x+44,y+size*4,size*.94,-.24,.03,-.09)
 body.box(-4,-1,8,12,2,4,'#101017');body.box(4,-1,4,12,2,4,'#19141e')
 body.face(-3,1,2,9,2,'#ead7dd');body.face(-1,1,4,2,2,'#ead7dd');body.face(-1,4,4,2,2,'#ead7dd')
 const {box,face}=part(x,y,size,yaw,pitch,roll)
 box(-4,-4,8,8,4,8,'#111117')
 for(let j=0;j<64;j++)face(j%8-4,(j>>3)-4,1,1,4,'rgba(165,121,160,'+(.032+.028*sin(78*j))+')')
 for(let j=0;j<8;j++)box(j-4,-4.24,1,[1.1,1.3,1,1.5,1.8,1.15,1,1.2][j],4.22,.55,j%2?'#0c0b11':'#17151f')
 let blink=1
 for(const u of [6.8,8.94,10.82,12.6,16.47])blink=min(blink,max(.045,Math.abs(t-u)*8))
 c.shadowColor='#ffacab';c.shadowBlur=18
 for(const j of [-3,1])face(j,-1.5-blink/2,2,blink,4,'white')
 c.shadowBlur=0
 face(-2,1,4,1,4,'#fff6f5');face(-1,2,2,1,4,'#fff6f5')
 if(laugh>.1)face(-1,1.65,2,laugh*.76*(.55+.45*sin(t*18)),4,'#471420')
 const edge=202-111*lean+15*sin(3*t)
 c.fillStyle='#080308';c.beginPath();c.moveTo(left,-900);c.lineTo(edge-222,-900);c.lineTo(edge+228,1600);c.lineTo(left,1600);c.fill()
 c.lineWidth=4;c.strokeStyle='#e32726';c.stroke()
 const hand=part(edge+7,382+10*sin(3*t),32,-.34,.12,-.17)
 hand.box(-1.6,-1.7,3.3,3.5,1.6,3,'#15141c')
 hand.face(-1.6,1.25,3.3,.55,1.6,'#ffe5df')
}

export function drawCut(c,w,h,t,mode,reduced=false){
 if(t<5.1){drawDoor(c,w,h,t,reduced);return}
 if(mode==='cel'){drawActor(c,w,h,t,performanceAt(t),reduced);return}
 c.save()
 const s=Math.min(h/719,w/475),offset=w*.5-275*s
 c.fillStyle='#0d0309';c.fillRect(0,0,w,h)
 c.translate(offset,Math.max(0,(h-s*720)*.34))
 c.scale(s,s)
 blocks(c,t,-offset/s-2,(w-offset)/s+2)
 c.restore()
 if(t<5.26){c.save();c.globalAlpha=(5.26-t)/.16;c.fillStyle='#ea020d';c.fillRect(0,0,w,h);c.restore()}
}
