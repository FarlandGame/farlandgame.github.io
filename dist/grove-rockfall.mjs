// A second waking. The shadow arrives before its source does.
import {light,fir,beacon,boulder} from './grove-forest.mjs?v=50';
import {diadem} from './grove-regalia.mjs';
const {sin,cos,PI,min,max,round}=Math;
const rand=n=>{const f=sin(n*27.725+89)*2965.29;return f-Math.floor(f)};
const clamp=t=>max(0,min(1,t));
const ease=t=>{const p=clamp(t);return p*p*(3-2*p)};
export const rockTime=6.85;
export const rockCues=[[.32,'wake'],[1.81,'strain'],[2.72,'wood'],[3.22,'drop'],[3.91,'crush'],[4.54,'lament'],[5.69,'ratchet']];

function poly(c,fill,points){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();c.fillStyle=fill;c.fill()
}
// Use the actual trees and lantern from the first walk for this reverse shot.
let grove;
function wakingWood(c,spread,t,still){
 if(!grove||grove.some(img=>img.discarded))grove=[fir(157,true),fir(334,false),fir(216,true),beacon(),boulder(13)];
 const sway=still?0:2*sin(t*.38);
 const rows=[42,74,143];
 for(let i=0;i<3;i++){
  const step=rows[i],n=Math.ceil(spread/step)+1;
  for(let j=-n;j<=n;j++){
   const q=rand(i*51+j),x=(j+q*.83-.32)*step,depth=.31+i*.19+.17*q;
   if(i===2&&Math.abs(x)<149)continue;
   const y=-9+(i-1)*7;
   const tree=grove[Math.floor(rand(j*7+i+443)*3)];
   c.save();c.globalAlpha=.33+.235*i;
   c.translate(x,y);c.scale(depth*(j%2?-1:1),depth);
   c.drawImage(tree,-tree.width/2,-438);
   c.restore()
  }
  light(c,-25+sway*3,-35+i*3,spread+110,i===2?'#c587ca3c':'#b48df14e',.31)
 }
 for(let i=0;i<6;i++){
  const x=(rand(i+380)-.5)*spread*2;
  light(c,x+sway*4,-18-i*6,74+rand(i)*59,'#af89ce28',.11)
 }
 for(const dir of [-1,1]){
  c.save();c.scale(dir,1);
  c.drawImage(grove[4],113,-45,93,57);
  c.restore()
 }
 for(let i=0;i<52;i++){
  const phase=(i*12.17+(still?0:t*.68)),x=(rand(i+771)-.5)*spread*2+sin(phase)*3,y=-rand(i+387)*191+cos(phase*1.8)*7;
  c.save();c.globalAlpha=.4+.3*sin(phase);
  light(c,x,y,3+rand(i+77)*3,'#e3bcefcc');
  c.fillStyle='#ffe6cc';c.fillRect(round(x),round(y),1,1);c.restore()
 }
}
// Fractures stay registered to the stone, even during the camera push.
function stone(c,r){
 const pts=Array.from({length:13},(_,i)=>{
  const a=2*PI*i/13;
  return [Math.round(r*(.93+rand(i)*.12)*cos(a)),Math.round(r*(.84+rand(i+40)*.21)*sin(a))];
 });
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i],next=pts[(i+1)%pts.length];
  poly(c,['#403348','#19121e','#1f192b','#352c43','#2d233e'][i%5],[[x,y],next,[-r*.24,-r*.34]]);
  if(i<6)poly(c,'#baa189',[[x,y],next,[x-2,y-4]])
 }
 poly(c,'#0e0c18',[[-.34*r,-.73*r],[.48*r,-.64*r],[.69*r,-.14*r],[.1*r,.53*r],[-.5*r,.69*r],[-.72*r,-.1*r]]);
 for(let i=0;i<28;i++){
  c.save();c.translate((rand(i+83)-.5)*r*1.18,(rand(i+162)-.5)*r*1.11);
  c.rotate(i);c.fillStyle=i%3?'#352638':'#4e3c55';c.fillRect(-3,-.5,3+rand(i)*8,.8);c.restore()
 }
}
export function drawRockfall(c,w,h,t,hero,reduced){
 const impact=3.91,decay=max(0,t-impact);
 const wake=ease((t-.46)/1.67),look=ease((t-2.37)/.66);
 const shadow=ease((t-1.8)/1.82),drop=clamp((t-3.13)/.78);
 const size=min(w/282,h/289)*(reduced?1:1+.1*wake+.08*look);
 const shake=reduced||t<impact?0:Math.exp(-7*decay);
 c.save();
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#120e25');sky.addColorStop(.61,'#50325c');sky.addColorStop(.72,'#32223b');sky.addColorStop(1,'#070713');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.translate(w*.5+18*shake*cos(t*55),h*.72+11*shake*sin(t*76));c.scale(size,size);
 light(c,-40,-101,164,'#be70be54');const spread=w/(2*size);
 const earth=c.createLinearGradient(0,-28,0,80);
 earth.addColorStop(0,'#23172900');earth.addColorStop(.2,'#241a31');earth.addColorStop(1,'#080813');
 c.fillStyle=earth;c.fillRect(-spread-20,-28,spread*2+40,h/size);
 wakingWood(c,spread,t,reduced);
 light(c,-52,-5,200,'#ae83ba49',.31);
 for(let j=0;j<95;j++){
  c.fillStyle=j%4?'#85609655':'#bb868465';
  c.fillRect((rand(j)-.5)*spread*2,rand(j+14)*71-16,1+rand(j+47)*8,1)
 }
 for(let i of [-1,1]){
  const x=i*108;
  const flame=reduced?1:1+.03*cos(t*8+i)+.012*sin(t*14);
  light(c,x,-1,54,'#fda15538',.24);
  c.drawImage(grove[3],x-40,-93,80,104);
  light(c,x,-63,50*flame,'#ffaf5572');
 }
 // An approaching mass blocks both pools of light before it enters the frame.
 c.save();
 c.scale(1,.265);
 const r=29+shadow*142;
 const pool=c.createRadialGradient(0,2,0,0,2,r);
 pool.addColorStop(0,'#03020bef');pool.addColorStop(.42,'#05030de3');
 pool.addColorStop(.78,'#05030d64');pool.addColorStop(1,'#09061400');
 c.fillStyle=pool;c.fillRect(-r,-r,r*2,r*2+4);
 c.restore();
 light(c,0,1,25,'#070612db',.18);
 if(t<impact){
  c.save();c.rotate(-look*.06);
  hero(c,t,.56-look*.41,0,0,wake,{crowned:true,brace:.4*look});c.restore()
 }
 for(let i=0;i<48;i++){
  const a=clamp((t-1.97-rand(i)*1.67)/.94);
  if(a<=0||a>=1)continue;
  const x=(rand(i+19)-.5)*245,y=-284+288*a*a;
  c.fillStyle='#160e20';c.fillRect(x,y,1+i%4,1+i%3)
 }
 if(t>3.13){
  c.save();c.translate(0,-115-410*(1-drop*drop)+min(1,decay*3)*7);
  c.rotate(reduced?0:(1-drop)*.32);stone(c,130);c.restore()
 }
 if(t>=impact){
  // Cut on the concussion; a lost crown is all that remains.
  c.save();c.translate(88+30*ease(decay),-7-49*Math.sin(PI*clamp(decay/.94))-9*sin(PI*clamp((decay-.94)/.46)));
  c.rotate(1.2*ease(decay/.62));
  for(const front of [false,true])diadem(c,[0,0],[0,-.96,.23],decay,t,front);
  c.restore();
  for(let i=0;i<49;i++){
   const side=i%2===0?1:-1,life=decay*1.1;
   const x=side*(rand(i)*86+(34+rand(i+22)*113)*life);
   const y=max(-120,(-31-rand(i+67)*151)*life+167*life*life);
   if(y>14)continue;
   c.fillStyle=i%3?'#130f21':'#98809f';c.fillRect(round(x),round(y),2+i%6,3+i%4)
  }
  for(let i=0;i<28;i++){
   c.save();c.globalAlpha=.5*(1-ease(decay/(1.26+rand(i))));
   light(c,(rand(i)-.5)*(268+decay*79),7-decay*(12+rand(i+10)*33),27+decay*26,'#b397afdc',.61);c.restore()
  }
 }
 c.restore();
 const cover=max(1-ease(t/.74),ease((t-5.1)/1.51),t>=impact?1-ease(decay/.22):0);
 c.fillStyle='rgba(5,4,12,'+cover+')';c.fillRect(0,0,w,h)
}
