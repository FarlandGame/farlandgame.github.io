// The hanging branch of the mill. Origin is the centre of the flat shoe.
// Prepaint the casting and one repeat of the tackle, never the whole shaft.
import {plate,thread,box,strip,facet,dot,rand,clamp} from './grove-press.mjs';
import {haze} from './grove-ravine.mjs';
const ink='#080817',silver='#c6dcf9',gold='#ffe0a0';
const steel=['#161828','#485575','#c6d4e6','#65718b','#303044','#191624','#8d5942','#2b1720'];
const bronze=['#371a20','#b76031','#ffdf92','#bd6432','#602726','#33161c','#813825','#341a1b'];
function rod(c,x,y,r,h,tone){
 box(c,ink,x-r-1,y,r*2+2,h);
 box(c,strip(c,x-r,0,x+r,0,...tone),x-r,y,r*2,h)
}
function collar(c,x,y,r,h,tone=steel){
 rod(c,x,y,r,h,tone);
 thread(c,'#ecdfd9b5',.78,x-r,y,x+r,y);
 thread(c,ink,1.26,x-r,y+h,x+r,y+h)
}
function stud(c,x,y,r){
 dot(c,ink,x,y+.45,r*1.31);
 dot(c,'#a76540',x,y,r);
 facet(c,'#363448',x-r,y,x-r*.59,y-.81*r,x+r*.49,y-.8*r,x+r,y,x+r*.58,y+.77*r,x-r*.5,y+.82*r);
 thread(c,gold,.54,x-r,y,x-r*.59,y-.81*r,x+r*.44,y-.8*r);
 thread(c,ink,.84,x-.53*r,y+.27*r,x+.49*r,y-.24*r)
}
function scuff(c,x,y,w,h,n){
 for(let i=0;i<n;i++){
  const a=x+rand(i*5)*w,b=y+rand(i*5+1)*h;
  box(c,i%5?'#05081d5e':'#ffe4b153',a,b,.32+rand(i*5+2)*1.46,.22+rand(i*5+3)**4*1.62);
  if(i%21===0)thread(c,'#fff5c865',.39,a,b,a+2.6,b-1.8,a+4.3,b-4)
 }
}
function tackle(c){
 c.translate(56,0);
 for(const side of [-1,1]){
  const x=45*side;
  for(let i=0;i<6;i++){
   const y=i*20;
   c.beginPath();c.roundRect(x-3.4,y+1.7,6.8,16.6,3.3);
   c.strokeStyle=ink;c.lineWidth=4.36;c.stroke();
   c.strokeStyle='#434259';c.lineWidth=2.34;c.stroke();
   thread(c,'#93a1b3',.83,x-3.36,y+11,x-3.36,y+4,x-1.86,y+2,x+.4,y+2);
   thread(c,'#e18e61',.72,x+3.5,y+12,x+3.5,y+16,x+1,y+18)
  }
  for(let y=0;y<=120;y+=20)rod(c,x,y-5,1.46,10,bronze)
 }
 for(let x of [-31,31]){
  rod(c,x,0,3.6,120,bronze);
  collar(c,x,42,4.8,9)
 }
 rod(c,0,0,15,120,steel);
 scuff(c,-14,6,24,108,91)
}
function housing(c){
 c.translate(27,0);
 rod(c,0,0,22,144,steel);
 for(let i=0;i<6;i++)collar(c,0,78+i*8,24,5,bronze);
 collar(c,0,126,26,13);
 collar(c,0,139,24,4,bronze);
 scuff(c,-20,6,38,127,114)
}
function hammer(c){
 c.translate(56,128);
 rod(c,0,-128,15,49,steel);
 for(const side of [-1,1]){
  const x=side*45;
  rod(c,side*31,-128,4,53,bronze);
  collar(c,side*31,-111,6,16);
  dot(c,ink,x,-109,9);dot(c,'#647188',x,-109,7.4);
  dot(c,ink,x,-109,4.3);rod(c,x,-128,1.47,19,bronze);
  rod(c,x,-104,4.7,25,steel);
  collar(c,x,-101,6,9,bronze)
 }
 collar(c,0,-120,18,5,bronze);
 collar(c,0,-114,21,24);
 for(let i=0;i<4;i++)collar(c,0,-113+i*5,23,3,bronze);
 // Octagonal blue-black casting, braced with inset retaining rails.
 facet(c,ink,-54,-23,-54,-76,-44,-89,-26,-89,-19,-96,19,-96,26,-89,44,-89,54,-76,54,-23);
 facet(c,strip(c,-37,-92,10,-20,'#9fb5c8','#464c69','#1b1b30','#664433','#1c192a'),
  -52,-23,-52,-75,-43,-86,-24,-86,-18,-93,18,-93,24,-86,43,-86,52,-75,52,-23);
 thread(c,silver,1,-52,-52,-52,-75,-43,-86,-24,-86,-18,-93,18,-93,24,-86,43,-86,52,-75);
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  facet(c,ink,24,-27,24,-78,33,-83,41,-83,47,-76,47,-27);
  rod(c,35,-78,5,52,steel);
  for(let y of [-71,-47])collar(c,35,y,7.55,9,bronze);
  for(let y of [-77,-36])stud(c,35,y,3.3);
  thread(c,'#8d5544',.77,48,-31,48,-76,42,-83);
  c.restore()
 }
 // Embossed brass double chevron below a row of four recessed lamps.
 facet(c,ink,-25,-28,-25,-73,-17,-81,17,-81,25,-73,25,-28);
 facet(c,strip(c,0,-81,0,-29,'#473244','#160f21','#382232','#611f20'),-22,-29,-22,-72,-16,-78,16,-78,22,-72,22,-29);
 for(let y of [-63,-50]){
  facet(c,ink,-18,y-1,0,y+9,18,y-1,18,y+8,0,y+18,-18,y+8);
  facet(c,strip(c,-15,y,15,y+7,'#c56534','#ffde85','#da7f32'),-17,y,0,y+10,17,y,17,y+7,0,y+16,-17,y+7);
  thread(c,'#ffedca',.69,-17,y,0,y+10,17,y)
 }
 box(c,ink,-15,-76,30,10);
 thread(c,'#86544b',.84,-15,-76,-15,-66,15,-66);
 for(let i=0;i<4;i++)box(c,'#8c2e21',-12.6+i*6.59,-74,5.3,5.7);
 for(let x of [-14,14])stud(c,x,-86,2.7);
 // Continuous copper tie and five riveted shoes. No teeth along the bed.
 box(c,ink,-55,-31,110,31);
 box(c,strip(c,0,-30,0,-21,...bronze),-53.6,-30,107.2,9.3);
 for(let i=0;i<5;i++){
  const x=-53+i*21.32;
  thread(c,ink,1,x,-30,x,-21);
  facet(c,strip(c,x,-21,x+4,-1,'#baaf9d','#4d566e','#272439','#693e39','#ffcb82'),
   x,-4,x,-16,x+3,-19,x+17.6,-19,x+20.6,-16,x+20.6,-4,x+18,-1,x+2,-1);
  thread(c,silver,.69,x,-12,x,-16,x+3,-19,x+16,-19);
  stud(c,x+10.3,-11,3.2);
  thread(c,'#ffa661',.76,x+2,-2,x+18,-2)
 }
 scuff(c,-50,-79,96,75,486)
}
const head=()=>plate('ramHead',112,128,3,hammer);
const cables=()=>plate('ramLift',112,120,2,tackle);
const sleeve=()=>plate('ramHousing',54,144,2,housing);
export function warmRam(){head();cables();sleeve()}
export function drawRam(c,travel,t,reduced=false){
 const p=clamp(travel),chain=cables(),outer=sleeve();
 c.save();
 for(let y=-110;y>-1600;y-=120)c.drawImage(chain,-56,y-120,112,120);
 // The outer cylinder stays above the inner shaft during extension.
 for(let y=-129-p*100;y>-1600;y-=144)c.drawImage(outer,-27,y-144,54,144);
 c.drawImage(head(),-56,-128,112,128);
 c.globalAlpha*=reduced?1:.91+.09*Math.sin(15*t);
 haze(c,0,-71,32,20,'#ff261986');
 for(let i=0;i<4;i++){
  if(p*4+.45<i)break;
  const x=-12.6+i*6.59;
  box(c,'#ff4a24',x,-74,5.3,5.7);
  box(c,'#fff7c4',x+.61,-73.4,4.1,4.12)
 }
 if(p>.66)haze(c,0,-3,55,11,'#ff672f70');
 c.restore()
}
