// The last three dreams. Each begins with the same wake, each takes a
// different thing away from the dreamer — the light, the shore, or time.
import {light} from './grove-forest.mjs?v=50';
import {diadem} from './grove-regalia.mjs';
const {sin,cos,PI,min,max,abs}=Math;
const clip=t=>min(1,max(0,t)),ease=x=>(x=clip(x),x*x*(3-2*x));
function crystal(c,t,f,reduced){
 for(let i=-6;i<=6;i++){
  const x=i*17.4,y=9-4*cos(i),k=1-abs(i)/10;
  const height=k*159*ease((t-2.52-.1*cos(i))/.94);
  const drift=(reduced?0:sin(i*1937)*f*66);
  c.save();c.translate(x+drift,y-f*f*212+sin(i)*f*63);
  c.rotate((reduced?0:sin(i*6.17)*.2+f*cos(i*1.6)*1.7));
  if(height>.02){
   const edge=-height,d=11+f*2;
   for(const [dx,col] of [[-1,'#572977'],[1,'#240e37']]){
    c.fillStyle=col;c.beginPath();c.moveTo(1,edge);c.lineTo(dx*d,edge*.77);c.lineTo(dx*d,4);c.lineTo(0,16);c.fill();
   }
   c.strokeStyle='#c38cff';c.lineWidth=1;c.beginPath();c.moveTo(-d,0);c.lineTo(-d,edge*.77);c.lineTo(1,edge);c.lineTo(0,16);c.stroke();
   light(c,0,edge,19,'#cc71ff94')
  }
  c.restore()
 }
}
function breaker(c,t,f){
 for(let j=0;j<12;j++){
  const k=ease((t-2.09-.06*j)/1.39),y=59+j*10-(160+28*sin(j*.62))*k;
  c.save();c.translate(0,320*f);
  const wave=x=>y+sin(x*.041+j*.63+t*3)*9+19*cos(x*.016+t*4)-abs(x*.15);
  c.fillStyle=j%2?'#42112b':'#76172d';c.beginPath();c.moveTo(-820,500);
  for(let x=-820;x<=820;x+=8)c.lineTo(x,wave(x));
  c.lineTo(820,500);c.closePath();c.fill();
  for(let l=0;l<66;l++){
   const x=276*sin(l*674);
   c.fillStyle=l%3?'#ce3449':'#ff9a83';
   c.fillRect(x,wave(x)-1-10*sin(x+t)*k,2+l%7,1.5)
  }
  c.restore()
 }
}
function clock(c,t,f,reduced){
 c.save();c.translate(0,-64);if(!reduced)c.rotate(t*.23+2*f);
 const turn=ease((t-1.74)/1.65);
 c.globalAlpha*=turn;
 for(let i=0;i<72;i++){
  c.rotate(PI/36);
  c.save();c.translate(0,-(i%6===0?127:116)+turn*13+f*f*(109+i%11));
  c.rotate(f*i*.2);c.fillStyle=i%6===0?'#ffedbb':'#e47965';
  c.fillRect(-1.1,0,i%6===0?3:1.6,i%6===0?21:9);
  c.restore()
 }
 c.restore();
 for(let i=0;i<26;i++){
  const x=i*31-391,slide=turn*(32+21*cos(i))+f*f*212;
  c.fillStyle=i%2?'#160f20':'#342032';c.fillRect(x,-520,27,315+slide+43*cos(i));
  c.fillStyle='#eb8e56';c.fillRect(x,-205+slide+43*cos(i),27,1.3);
 }
}
export function drawNight(c,w,h,t,ending,hero,reduced){
 const scale=min(w/317,h/312)*(reduced?1:1+.07*ease(t/3.32)),switchOff=ease((t-3.64)/.6);
 const tint=['#ae63ffb9','#ff5e52a9','#ffc662ba'][ending];
 c.fillStyle='#090613';c.fillRect(0,0,w,h);
 c.save();c.translate(w*.5,h*.7);c.scale(scale,scale);
 const visibleW=w/scale;
 light(c,0,-79,169,tint);c.fillStyle='#100b1c';c.fillRect(-visibleW*.5,0,visibleW,h);
 for(let j=0;j<13;j++){
  c.strokeStyle=j%3?'#ae7aa453':'#f6c795a3';c.lineWidth=.5;
  c.beginPath();c.ellipse(0,0,21+j*11,4+j*2.8,0,0,PI*2);c.stroke()
 }
 const wake=ease((t-.32)/1.83),reach=ease((t-2)/1.59);
 c.save();c.globalAlpha=1-ease((t-3.38)/.39);
 hero(c,t,1.05-.8*wake+.35*reach,0,0,wake,{crowned:true,bare:true,unarmed:true,brace:.58*reach});c.restore();
 if(ending===1)breaker(c,t,switchOff);
 else if(ending===2)clock(c,t,switchOff,reduced);
 else crystal(c,t,switchOff,reduced);
 const lift=1-ease((t-3.74)/.87);
 c.save();c.translate(0,-11-119*reach*lift+sin(t*4)*1.4);c.rotate(.12*sin(t*2));
 light(c,0,0,37,'#ffcf5e9a');
 for(const front of [false,true])diadem(c,[0,0],[0,-.96,.23],t*.56,t,front);
 c.restore();
 if(t>3.55)for(let i=0;i<97;i++){
  const a=i*2.4+.3*t,R=i%9+31,v=(t-3.55)*(1+i%7*.14);
  c.fillStyle=i%3?'#eba873':'#fffee3';
  c.fillRect(R*v*cos(a)*2,-126+R*v*sin(a)+15*v*v,1.2,1.8)
 }
 c.restore();c.save();c.globalAlpha=max(1-ease(t/.4),ease((t-4.8)/1.22));
 c.fillStyle='#050410';c.fillRect(0,0,w,h);c.restore()
}
