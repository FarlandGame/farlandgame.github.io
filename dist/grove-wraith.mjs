// Each mask belongs to the same submerged order. A broken brass collar, a
// folded shell and a tattered train are shared, but each gait has its own rig.
import {light} from './grove-forest.mjs?v=50';
const {sin,cos,PI,min,max,abs}=Math;
const clamp=x=>max(0,min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export const minerals=[
 ['#122333','#204d62','#468c9a','#a0eddc','#e9fff7'],
 ['#220f3b','#50216a','#9054a9','#dcaafa','#fcf3ff'],
 ['#391124','#72213a','#b34254','#fc8967','#fff2b8']
];
const brass=['#492531','#995433','#e59c53','#fff4b8'];
function poly(c,color,...pts){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
 c.closePath();c.fillStyle=color;c.fill()
}
function line(c,color,width,...pts){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function socket(c,x,y,r,palette){
 c.save();c.translate(x,y);
 for(let i=0;i<4;i++){
  const a=i===3?r*.29:r*(1-i*.24);
  poly(c,palette[i],-a,0,0,-a,a,0,0,a)
 }
 c.restore()
}
function link(c,x,y,a,b,r,ink){
 const l=Math.hypot(b-y,a-x);
 c.save();c.translate(x,y);c.rotate(Math.atan2(b-y,a-x));
 poly(c,'#0e091a',-r,-r*.6,0,-r,l,-r*.63,l+r*.46,0,l,r*.6,0,r,-r,r*.4);
 poly(c,ink[1],0,-r*.74,l,-r*.42,l,0,4,r*.49);
 poly(c,ink[2],-r*.4,-r*.45,0,-r*.85,l,-r*.45,l-2,-r*.15,3,-r*.12);
 line(c,ink[3],.68,0,-r*.83,l*.54,-r*.72,l*.78,-r*.61);
 for(let i=1;i<4;i++){
  c.fillStyle=ink[0];c.fillRect(i*l*.19,-r*.48,1.7,r*.78)
 }
 c.restore()
}
function hand(c,x,y,bend,m,front,kind){
 const hand=kind===2?1.23:1;
 c.save();c.translate(x,y);c.rotate(bend);c.scale(hand,hand);
 socket(c,0,0,6,brass);
 for(let i=0;i<(kind===1?4:3);i++){
  c.save();c.translate(-3,2+i*2.2);c.rotate(-.16*i);
  const f=16+(i===1?8:0)+(kind===1?6:0);
  poly(c,'#0b0713',3,-3,-f*.63,-6,-f,3,-f*.6,-1,2,2);
  poly(c,m[2],1,-3,-f*.63,-5,-f,3,-f*.57,-2);
  line(c,front?m[4]:m[2],.66,0,-2,-f*.63,-4.7,-f,3);c.restore()
 }
 c.restore()
}
function face(c,m,k,t,alert){
 // A split enamel mask. Its light goes out just before the lunge.
 if(k===2){
  c.save();c.translate(4,-6);
  for(const r of [23,26]){
   c.strokeStyle=r===23?brass[2]:'#ffbd6088';c.lineWidth=r===23?1:.64;
   c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()
  }
  for(let i=0;i<12;i++){
   c.rotate(PI/6);c.fillStyle=i%3?brass[2]:brass[3];c.fillRect(-1,22,1.5,i%3?4:9)
  }
  c.restore()
 }
 if(k===1){
  for(let j=0;j<3;j++){
   const y=j*4-15;
   poly(c,m[0],0,y,21,y-7,36-j*3,y-21,28-j*3,y+1,5,y+8);
   poly(c,m[2],3,y+1,23,y-7,36-j*3,y-21,23,y-1)
  }
 }else{
  for(let i of [-1,1]){
   c.save();c.translate(2,-9);c.scale(i,1);
   poly(c,'#140e1e',3,0,18,-9,21,-24,24,-10,16,7,8,11);
   poly(c,m[2],5,-1,19,-10,21,-24,22,-9,14,5);
   line(c,m[3],.8,5,0,19,-10,21,-22);
   line(c,brass[2],2,14,-4,19,0);c.restore()
  }
 }
 poly(c,'#0c0a1b',-18,-4,-9,-17,8,-16,17,-8,11,9,-10,18,-17,11);
 poly(c,m[2],-17,-4,-9,-16,7,-15,12,-6,6,5,-9,14,-15,9);
 poly(c,m[3],-17,-4,-9,-16,-3,-9,-9,4,-15,8);
 poly(c,m[4],-16,-4,-9,-16,-6,-12,-12,-8);
 poly(c,m[1],-2,-8,7,-14,13,-8,10,0,4,4,-1,12,-7,12);
 poly(c,'#130e1e',-15,-1,-9,1,5,-6,0,1,-11,6,-16,2);
 poly(c,'#0c0a19',-15,4,-9,7,-10,17,-15,11);
 line(c,m[3],.7,3,-11,0,-8,3,-6);
 line(c,brass[2],1.3,-15,7,-10,9,-11,15);
 const col=alert?'#ffc65d':m[3];
 line(c,col,1.7,-14,1,-9,3,-1,-1);
 light(c,-10,2,alert?19:13,alert?'#ff5925de':m[2]+'ab');
 socket(c,9,4,4,brass);
 for(let j=0;j<3;j++){c.fillStyle=m[3];c.fillRect(6+j*2.3,-7-j,1,2.5)}
}
function trail(c,m,k,t,lunge){
 const tone=['#0b0b18',m[0],m[1]];
 for(let j=0;j<11;j++){
  const a=sin(j*4+1),b=sin(2.8*t+.93*j),x=a*18,flap=sin(3.2*t+j*.8);
  const f=8+j*2.88+b*8+lunge*26;
  const tail=21+sin(j*6.74)*13;
  c.beginPath();c.moveTo(x-5,-60);c.bezierCurveTo(x+4,-29,x+f-12,-16,x+f+flap*14,tail);
  c.bezierCurveTo(x+f,-23,x+28,-25,x+10,-64);c.fillStyle=tone[j%3];c.fill();
  if(j%2===0){
   c.strokeStyle=m[2]+'99';c.lineWidth=.72;c.beginPath();c.moveTo(x+3,-40);
   c.quadraticCurveTo(x+f-6,-12,x+f+flap*14,tail);c.stroke()
  }
 }
}
// Stance, coil, cut-through and recovery are part of the encounter clock.
// The outer transform tracks position and ground contact; these are local joints.
export function wraith(c,g,t,reflection=false){
 const k=g.kind,m=minerals[k],state=g.phase,a=g.age;
 const dissolving=state==='dissolve'?clamp(a/.96):0;
 if(state==='sleep'||dissolving>=1)return;
 const rise=state==='rise'?smooth(a/.73):1;
 const charge=state==='tell'?smooth(a/g.warning):0;
 const cut=state==='strike'?smooth(a/.119)*(1-smooth((a-.15)/.21)):0;
 const guard=state==='guard'?sin(PI*clamp(a/.95)):0;
 const recoil=g.flash/.195,phase=sin(t*(2.2+k*.34)+k);
 const scale=[.94,.94,1.22][k],lean=k===1?-.14:k===2?.02:-.04;
 c.save();c.globalAlpha*=1-dissolving;
 c.translate(14*charge-48*cut+12*recoil,78*(1-rise)-6-3*phase+5*charge+15*cut-dissolving*24);
 c.scale(scale,scale);c.rotate(lean+charge*.16-.31*cut+recoil*.095);
 if(!reflection)light(c,2,-60,68,m[1]+'a0');
 trail(c,m,k,t,cut);
 if(k===2||guard){
  for(let j=0;j<8;j++){
   const x=37+j*3,y=-79+sin(j*.94+t)*7+4*j;
   poly(c,m[0],-2,-64,x-13,y-12,x+13,y-26,31-j*2,y+26);
   poly(c,m[1],4,-61,x-13,y-12,x+13,y-26,x-11,y);
   line(c,m[2],1.3,x-11,y-11,x+13,y-26)
  }
 }
 function arm(front){
  const f=front?1:0;
  const sx=front?12:-12,sy=-63+f*2;
  const ex=sx+(front?10:-7)-cut*26+charge*(front?4:0);
  const ey=-39-f*2-charge*24-cut*16+sin(t*3+f)*2;
  const wx=ex-14-11*cut-7*guard+(front?charge*17:0);
  const wy=ey+20-charge*33-cut*19-guard*20;
  link(c,sx,sy,ex,ey,6,m);link(c,ex,ey,wx,wy,5.5,m);
  socket(c,ex,ey,4.9,brass);hand(c,wx,wy,.69*charge-.47-.19*guard,m,front,k)
 }
 arm(false);
 poly(c,m[0],-18,-69,6,-79,23,-61,6,-24,-10,-32,-22,-57);
 for(let i=0;i<5;i++){
  const r=19-i*1.9,y=-68+i*6.9;
  poly(c,m[1],-r,y,r,y-5,r*.62,y+4,-9,y+12,-r,y+5);
  poly(c,m[2],-r,y,-7,y+5,r,y-5,6,y+5,-8,y+8);
  line(c,i===0||k===2?brass[2]:m[3],.86,-r,y,-7,y+6,r,y-4)
 }
 socket(c,-9,-52,6,m);
 if(!reflection)light(c,-8,-51,10,m[3]+'aa');
 c.save();c.translate(-6,-79+2*sin(t*3.1)+charge*2+4*guard);
 c.rotate(.06*phase-.17*charge-.1*guard+.23*cut);face(c,m,k,t,!!charge);c.restore();
 arm(true);
 poly(c,m[0],1,-71,13,-78,24,-73,31,-60,12,-55,3,-59);
 poly(c,m[2],3,-70,12,-76,24,-72,28,-63,13,-61);
 poly(c,m[1],7,-68,17,-70,27,-61,13,-59);
 line(c,brass[2],1,4,-63,13,-58,28,-61);socket(c,15,-66,4,brass);
 if(g.flash>0&&!reflection){c.save();c.globalAlpha*=recoil;light(c,-6,-51,68,'#fff1c8fa');c.restore()}
 if(dissolving){
  for(let j=0;j<43;j++){
   c.fillStyle=m[j%5];c.fillRect(sin(j*15+t*4)*24*(1+dissolving),-j*2.1-sin(j*1.4)*21*dissolving,2,4)
  }
 }
 c.restore()
}
