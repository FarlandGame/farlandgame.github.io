import {drawLilac} from './grove-lilac.mjs';
import {light} from './grove-forest.mjs?v=50';
const {sin,cos,PI,min,max,hypot}=Math;
const clip=x=>min(1,max(0,x)),smooth=x=>(x=clip(x),x*x*(3-2*x));
const ease=(a,b,t)=>smooth((t-a)/(b-a));
export const throughTime=7.64;
const metal=['#523238','#a96039','#efad4e','#ffe89d','#fff6d0'];
function oval(c,color,x,y,rx,ry){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI*2);c.fillStyle=color;c.fill()
}
function path(c,color,...pts){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.closePath();c.fillStyle=color;c.fill()
}
function band(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function gem(c,x,y,r){
 path(c,metal[0],x-r,y,x,y-r*1.21,x+r,y,x,y+r*1.21);
 path(c,metal[3],x-r+1,y,x,y-r*1.14,x+r-1,y,x,y+r*1.14);
 path(c,'#074740',x-r*.7,y,x,y-.82*r,x+.7*r,y,x,y+.84*r);
 path(c,'#22c388',x-r*.7,y,x,y-.82*r,x,y+.7*r);
 path(c,'#b4ffbb',x-r*.58,y,x,y-.75*r,x+.4*r,y-.13*r)
}
function finish(c,r,colors){
 const g=c.createLinearGradient(-r,0,r,0);
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
export function urn(c,x,y,height,t,age,reduced){
 if(!(height>.76))return;
 const size=height/175,planted=age>=0,arrival=ease(.1,1.56,age),open=ease(1.05,2.23,age);
 c.save();c.translate(x,y);c.scale(size,size);
 // The stone pedestal and the vase share the same ground contact.
 oval(c,'#1418209c',0,1,71,10);
 const limestone=finish(c,52,['#9d8584','#f3d6a6','#ffffd6','#d0ab8f','#846574']);
 const brass=finish(c,44,['#5c3940','#f9be69','#fff3c6','#da963e','#815043']);
 const glaze=finish(c,47,['#041d29','#106b5b','#32aa7d','#166e5c','#0c444a','#0a1c2b']);
 for(let [radius,yy,hh] of [[52,-11,12],[47,-19,9],[37,-25,8]]){
  band(c,-radius,yy,2*radius,hh,limestone);
  oval(c,'#66505a',0,yy+1,radius,5);oval(c,'#f1d9b8',0,yy-1,radius,5)
 }
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  c.lineWidth=5.5;c.strokeStyle=brass;
  c.beginPath();c.moveTo(26,-42);c.bezierCurveTo(70,-48,61,-89,38,-62);c.stroke();
  c.lineWidth=.9;c.strokeStyle=metal[4];c.stroke();
  gem(c,52,-58,4.3);c.restore()
 }
 c.beginPath();c.moveTo(-42,-78);c.bezierCurveTo(-44,-54,-32,-40,-19,-31);
 c.lineTo(-19,-26);c.quadraticCurveTo(0,-20,19,-26);
 c.bezierCurveTo(19,-38,45,-40,42,-78);c.closePath();c.fillStyle=glaze;c.fill();
 for(let i=-4;i<=4;i++){
  c.strokeStyle=i%2?'#0d424181':'#a3f5935e';c.lineWidth=1.6;
  c.beginPath();c.moveTo(i*9.4,-72);c.quadraticCurveTo(i*10,-50,i*4.5,-31);c.stroke()
 }
 band(c,-43,-81,86,8,brass);oval(c,brass,0,-81,44,8);
 oval(c,'#32182a',0,-81,39,5.55);oval(c,'#130e1c',0,-80,35,4.2);
 for(const [yy,rr] of [[-28,22],[-66,41],[-32,20]]){
  c.strokeStyle=brass;c.lineWidth=yy===-66?1.7:3.2;
  c.beginPath();c.ellipse(0,yy,rr,5,0,0,PI);c.stroke()
 }
 for(let i=-2;i<=2;i++){
  if(!i)continue;
  const dx=i*16;gem(c,dx,-54-i*i,4.8)
 }
 gem(c,0,-50,11);light(c,0,-49,23,'#61ecad66');
 if(!planted&&height>22){
  const v=reduced?0:sin(t*2.8)*4;
  light(c,0,-120,32,'#85ffb4ce');
  path(c,'#154b48',-11,-124+v,0,-114+v,11,-124+v,0,-108+v);
  path(c,'#e6ffc1',-11,-127+v,0,-116+v,11,-127+v,0,-111+v);
  gem(c,0,-142+v,6)
 }
 if(planted){
  c.save();
  c.globalAlpha=clip(age/.29);
  const arc=sin(PI*arrival);
  c.translate((reduced?0:83*(1-arrival)),-80-arc*32);
  c.rotate(reduced?0:.65*(1-arrival));
  const m=.48+.17*open;
  c.scale(m,m);drawLilac(c,.66+.34*open,t,reduced);c.restore();
  light(c,0,-115,69,'#d8a9ff60');
  if(!reduced)for(let i=0;i<24;i++){
   const v=(t*.43+i*.146)%1;
   c.fillStyle=i%2?'#deffbc':'#fff1f8';c.fillRect(sin(t+2.4*i+v*4)*v*57,-83-v*97,2,2)
  }
 }
 c.restore()
}
// These are the very same 960 × 480 architectural coordinates as highCourt.
// The leaves pivot at x = ±37. Shortening them exposes the illuminated vault.
function ogee(c){
 c.beginPath();c.moveTo(-37,0);c.lineTo(-37,-43);
 c.quadraticCurveTo(-35,-67,0,-85);c.quadraticCurveTo(35,-67,37,-43);
 c.lineTo(37,0);c.closePath()
}
function leaf(c,dir,angle){
 c.save();c.scale(dir,1);
 const span=37*cos(angle),tilt=12*sin(angle);
 c.translate(37,0);
 c.transform(max(.015,span/37),tilt/37,0,1,0,0);
 const g=c.createLinearGradient(-37,0,0,0);
 g.addColorStop(0,'#592a37');g.addColorStop(.24,'#7a3b37');g.addColorStop(.77,'#43263a');g.addColorStop(1,'#291e30');
 band(c,-37,-87,38,88,g);
 for(let i=-5;i<=0;i++){
  band(c,i*7,-86,1,88,'#241527');band(c,i*7+.9,-86,.49,88,'#b26649')
 }
 for(let y of [-48,-28,-9]){
  path(c,metal[1],-33,y,-28,y-2,0,y-2,0,y+2,-28,y+2);
  band(c,-27,y-1.7,27,.61,metal[3]);
  for(let j=1;j<=4;j++)oval(c,metal[2],-j*6,y,.96,.9)
 }
 for(let i=0;i<11;i++)oval(c,metal[3],-34,-7-i*7,.66,.66);
 band(c,-37,-86,1.67,86,'#ebac69');
 gem(c,-29,-34,3.6);
 c.restore()
}
// The arches recede toward a single vanishing point. Planting the lilac
// opens two wooden leaves, then each arch picks up the reflected colour.
function cloister(c,amount,t,reduced){
 const floor=c.createLinearGradient(0,-31,0,0);
 floor.addColorStop(0,'#fff4c3');floor.addColorStop(.42,'#94d0aa');floor.addColorStop(1,'#1d594e');
 band(c,-38,-31,76,32,floor);
 for(let i=-4;i<5;i++){
  path(c,i%2?'#fff2c659':'#22485443',0,-31,10*i,0,10*(i+1),0)
 }
 for(let i=0;i<8;i++){
  const y=31/(1+.44*i)-31;
  band(c,-38,y,76,.33,'#fff6c7c1');
  band(c,-38,y+.43,76,.32,'#34655b71')
 }
 for(let side of [-1,1]){
  path(c,'#31675e',0,-31,side*41,1,side*41,-91,0,-39);
  path(c,'#529376',0,-31,side*38,0,side*38,-31,0,-33);
 }
 for(let i=6;i>=0;i--){
  c.save();
  const depth=1/(1+i*.48-.15*amount);
  c.translate(0,-31*(1-depth));c.scale(depth,depth);
  ogee(c);c.strokeStyle='#154b46';c.lineWidth=5;c.stroke();
  c.strokeStyle='#ffdd97';c.lineWidth=1.36;c.stroke();
  c.scale(.961,.977);ogee(c);c.strokeStyle='#f3e6a3';c.lineWidth=.41;c.stroke();
  for(let dir of [-1,1]){
   c.save();c.scale(dir,1);
   band(c,35,-46,2.5,47,'#457279');
   band(c,35,-46,.7,47,'#fbdc95');
   for(let y of [-48,-43,-5,-1]){
    band(c,32.25,y,9,1.7,'#734b4a');band(c,32.25,y,9,.58,'#efdb97')
   }
   gem(c,35,-46,2.7);
   c.restore()
  }
  c.restore()
 }
 light(c,0,-32,36,'#ffde8bdb');
 light(c,0,-32,17,'#ffffddd9');
 for(let i=0;i<16;i++){
  const a=i*PI*.125+(reduced?0:t*.07);
  const v=.03+.14*amount;
  c.save();c.translate(0,-32);c.rotate(a);
  const ray=c.createLinearGradient(0,0,0,-59);
  ray.addColorStop(0,'#ffffecb2');ray.addColorStop(1,'#fffbce00');
  path(c,ray,0,0,-32*v,-61,9*v,-61);c.restore()
 }
 if(!reduced)for(let i=0;i<33;i++){
  const n=(t*.21+i*.381)%1,p=n*n;
  const x=sin(i*37+t*.58)*(4+p*46),y=-32+cos(i*21+t*.16)*p*61;
  c.save();c.globalAlpha=sin(n*PI);
  light(c,x,y,1.28+2*p,'#fff8bce8');
  band(c,x-.2,y-1,.4,2,'#fff7d6');band(c,x-.8,y-.18,1.6,.36,'#fffde3');c.restore()
 }
}
export function vault(c,x,foot,k,age,t,reduced){
 if(k<.068)return;
 const travelled=ease(2.44,4.94,age),seal=ease(1.43,2.74,age);
 c.save();c.translate(x,foot-13*k);c.scale(k,k);
 c.save();ogee(c);c.clip();
 const dawn=c.createLinearGradient(0,-90,0,0);
 dawn.addColorStop(0,'#efffc8');dawn.addColorStop(.5,'#fffceb');dawn.addColorStop(1,'#90edbb');
 c.fillStyle=dawn;c.fillRect(-38,-89,76,90);
 if(travelled>0)cloister(c,travelled,t,reduced);
 for(const side of [-1,1])leaf(c,side,travelled*1.553);
 c.restore();
 c.lineWidth=1.4;ogee(c);c.strokeStyle='#ffce79';c.stroke();
 if(seal>0){
  light(c,0,-129,50,'#69faab9e');
  c.save();c.translate(0,-129);c.rotate(seal*PI);
  for(let i=0;i<8;i++){c.rotate(PI/4);gem(c,0,-11,3)}
  gem(c,0,0,10);c.restore()
 }
 if(travelled>0){
  c.save();c.globalAlpha=travelled*(.42+.49*ease(4.95,6.55,age));
  light(c,0,-39,110,'#faffcdde');
  light(c,0,-13,92,'#b0ffc5d4',.27);c.restore()
 }
 c.restore()
}
export function crossingGlow(c,w,h,t,reduced){
 const s=min(w,h),a=ease(1.22,2.77,t),b=ease(2.63,4.84,t),u=ease(4.86,7.04,t);
 c.save();
 if(a>0&&!reduced){
  // A column of luminous pollen describes the unlock. It fans out as
  // the viewer crosses the threshold and resolves into the studio violet.
  for(let i=0;i<105;i++){
   const phase=(t*.37+i*.604)%1,turn=8.6*phase+t*1.7+i*31;
   const width=(.03+.17*b+u*.55)*s*phase;
   const x=.5*w+width*cos(turn)*1.54;
   const y=h*(.58-phase*.51)+.36*s*u*sin(turn);
   c.globalAlpha=a*(1-phase)*.93;
   c.translate(x,y);c.rotate(turn);
   c.fillStyle=i%3?'#fffac1':i%2?'#baffbf':'#dbafff';
   c.fillRect(0,0,s*.003*(1+u),s*(.006+.016*u));
   c.rotate(-turn);c.translate(-x,-y)
  }
 }
 c.globalAlpha=ease(5.94,7.1,t);
 const sky=c.createLinearGradient(0,h,0,0);
 sky.addColorStop(0,'#d7ffe3');sky.addColorStop(.53,'#fff9df');sky.addColorStop(1,'#fff');
 band(c,0,0,w,h,sky);
 const gate=ease(6.52,7.61,t);
 if(gate){
  c.globalAlpha=gate;band(c,0,0,w,h,'#130f24');
  const d=s*(.065+.025*sin(PI*gate));
  c.save();c.translate(w*.5,h*.5);c.scale(d/50,d/50);c.globalAlpha=sin(PI*gate);
  c.rotate(reduced?0:(1-gate)*.63);
  light(c,0,0,118,'#bc90fa91');
  path(c,'#fee4ac',-24,-25,26,-25,19,-14,-11,-14,-11,-7,14,-7,7,4,-11,4,-11,25,-24,25);
  path(c,'#ffc28f',2,14,26,14,26,24,10,24);
  c.restore()
 }
 c.restore()
}
