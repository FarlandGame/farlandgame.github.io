// Follow the traveller from the timber all the way into the old iron works.
// The landing, blade, fragments and cloth share one world-space contact point.
import {haze,strata} from './grove-ravine.mjs';
import {diadem} from './grove-regalia.mjs';
const {PI,cos,sin,min,max,floor,abs,exp}=Math;
const clamp=x=>max(0,min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const rand=i=>{const f=sin(i*67.63+51)*8263.649;return f-floor(f)};
export const landing=876,hitTime=1.85,revive=4.12;
export function descent(age){
 // A brief loss of footing, acceleration, then a short slow-motion deceleration.
 const v=clamp((age-.16)/(hitTime-.16));
 return v>=1?1:v<.79?.773*(v/.79)**2:1-.227*(1-(v-.79)/.21)**1.81
}
function facet(c,col,...p){
 c.fillStyle=col;c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fill()
}
function thread(c,col,w,...p){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.stroke()
}
function walls(c,left,right,height,d,pale){
 const tex=strata(),width=124*d;
 c.save();
 for(let n=floor(left/width)-1;n<=Math.ceil(right/width);n++){
  const seed=110+n*23+(pale?0:87),a=width*n,b=a+width;
  const y=height+(rand(seed)*132-78)*d;
  c.save();c.beginPath();
  const steps=16;
  // Sharp pen strokes break the crest into slanted flakes of slate.
  for(let j=0;j<=steps;j++){
   const x=a+width*j/steps;
   const v=y+sin(j*.38+n*6)*16+cos(j*.85)*6-8*rand(seed-j);
   c.lineTo(x,v)
  }
  c.lineTo(b+4,y+663);c.lineTo(a-2,y+663);c.closePath();c.clip();
  c.fillStyle=pale?'#364269':'#182140';c.fillRect(a-2,y-44,width+6,705);
  if(tex){
   const tx=floor(rand(seed-6)*536),tw=147+rand(seed-120)*177;
   c.globalAlpha=pale?.59:.83;
   c.drawImage(tex,tx,810,tw,443,a-3,y-42,width+7,685)
  }
  c.globalAlpha=1;
  const f=c.createLinearGradient(a,y,b,y+249);
  f.addColorStop(0,pale?'#8c9ac574':'#786aae3e');f.addColorStop(.22,'#38478531');f.addColorStop(1,'#120f2933');
  c.fillStyle=f;c.fillRect(a-3,y-46,width+7,700);
  for(let j=0;j<3;j++){
   const x=a+rand(seed+j+1)*width,dy=73+rand(j*2+seed)*240;
   thread(c,'#94c9ff37',.8,x,y,x+1,y+dy*.31,x-3,y+dy);
   thread(c,'#a7d1f536',.45,x+3,y,x+2,y+dy*.76)
  }
  c.restore()
 }
 c.restore()
}
function footing(c,left,right,y){
 const tex=strata(),pitch=96;
 for(let i=floor(left/pitch);i<right/pitch;i++){
  const a=i*pitch,b=a+pitch,lip=y+rand(i-17)*7;
  c.save();c.beginPath();
  for(let j=0;j<=18;j++)c.lineTo(a-4+(pitch+8)*j/18,lip+rand(i*28+j)*10+4*cos(.61*j));
  c.lineTo(b+4,y+144);c.lineTo(a-4,y+145);c.closePath();c.clip();
  c.fillStyle='#131528';c.fillRect(a-4,y-5,pitch+8,152);
  if(tex)c.drawImage(tex,rand(31-i)*547,850,240,376,a-5,y-11,pitch+11,173);
  c.restore();
  for(let j=0;j<16;j++){
   const u=a+rand(j*4+i*2)*pitch,v=lip+2+rand(j+i*17)*13,w=2+rand(i+11*j)*10;
   facet(c,j%4?'#23213b':'#4a4861',u,v,u-w*.56,v-3,u-w,v+2,u+w*.3,v+6);
   thread(c,'#acadcdaa',.7,u,v,u-w*.56,v-3,u-w,v+2)
  }
 }
}
// Oxidised spears, a chamfer lit from the valley, wet chips and iron bands.
function spear(c,x,y,len,width,rake,shade,center=false){
 c.save();c.translate(x,y);c.transform(width,0,rake,len/120,0,0);
 const edge=c.createLinearGradient(0,0,0,116);
 edge.addColorStop(0,center?'#fff4cb':'#b3c9e5');edge.addColorStop(.28,'#586e86');
 edge.addColorStop(.46,'#47516a');edge.addColorStop(1,'#0b1122');
 facet(c,'#0d1323',0,0,14,77,10,83,12,138,-12,138,-10,82,-14,74);
 facet(c,edge,0,0,-14,74,-6,89,-3,70,1,61);
 facet(c,'#313551',0,0,14,77,8,83,3,64);
 facet(c,'#171b30',0,14,6,67,0,86,-4,67);
 thread(c,'#bfd1df',.85,-13,73,-7,42,-7.4,37,-5.5,34,0,0);
 thread(c,'#5a5472',.8,0,5,3,60,0,80);
 for(let i=0;i<11;i++){
  const u=16+rand(i+shade)*55;
  thread(c,i%2?'#14183599':'#cedfff91',.48,-.158*u,u,-.059*u,u-2.5)
 }
 c.fillStyle='#88624f';c.fillRect(-11,87,22,9);c.fillStyle='#d4a479';c.fillRect(-10,87,12,1.1);
 c.fillStyle='#272032';c.fillRect(-11,90,22,1.9);
 c.font='bold 6px monospace';c.fillStyle='#c0ae8c';
 for(let i=0;i<3;i++)c.fillText((i+shade)%2?'0':'1',-1,53+i*6.5);
 c.restore()
}
export function undercroft(c,x,camY,vw,vh,depth,age){
 const top=camY-vh*.5,bottom=top+vh;
 if(bottom<308)return;
 c.save();c.translate(x,0);
 const left=-vw*.65-74,right=-left;
 const f=c.createLinearGradient(0,304,0,846);
 f.addColorStop(0,'#0d143100');f.addColorStop(.55,'#252849b3');f.addColorStop(1,'#392850');
 c.fillStyle=f;c.fillRect(left,304,right-left,1080);
 const scroll=(camY-landing);
 c.globalAlpha=ease((bottom-305)/310);
 walls(c,left,right,551+scroll*.68,1.38,true);
 walls(c,left,right,728+scroll*.42,1.95,false);
 haze(c,0,818+scroll*.46,vw*.69,205,'#916adc6f');
 // Hanging chains change their parallax by distance. Links are broken at different heights.
 for(let j=-5;j<=5;j++){
  const a=j*147+67-38*rand(j);
  if(abs(a)>right||j===0)continue;
  const b=431+rand(j+6)*389+scroll*.28;
  c.lineWidth=1.95;c.strokeStyle='#151629c9';c.beginPath();
  for(let i=0;i<38;i++){
   const y=b-i*10;if(y<top-10)break;
   if(y>bottom+12)continue;
   const xx=a+5*sin(y*.012+j);
   c.moveTo(xx+(i%2?3:1),y);c.ellipse(xx,y,i%2?3:1,6,0,0,2*PI)
  }
  c.stroke();
  for(let i=0;i<20;i++){
   const y=b-i*20;if(y>bottom+13||y<top-10)continue;
   const xx=a+5*sin(y*.012+j);
   thread(c,'#8884afaa',.75,xx-2.8,y,xx-2,y-3,xx,y-5)
  }
 }
 if(bottom>landing-180){
  haze(c,0,landing-47,414,144,'#d9b4ff58');
  for(let i=floor(left/26);i<right/26;i++){
   const px=i*26,y=landing+39+rand(i*2)*78;
   facet(c,'#141427',px-21,y+137,px+i%6,y-60,px+24,y+139);
   thread(c,'#757599',1,px+i%6,y-57,px-10,y+43)
  }
  c.fillStyle='#0a1022';c.fillRect(left,landing+83,right-left,744);
  for(let i=floor(left/42);i<=right/42;i++)if(i!==0){
   const len=65+rand(i-30)*51;
   spear(c,i*42+rand(i+17)*6,landing+126-len,len,.8+rand(i-15)*.62,(rand(i)*2-1)*.19,i)
  }
  spear(c,0,landing-15,140,1.14,0,2,true);
  footing(c,left,right,landing+91);
  haze(c,0,landing+18,313,147,'#8752ae75')
 }
 c.restore()
}
function dissolve(c,clock,PX,PY,side,reduced){
 // A stream of letterforms first inherits the motion of the armour,
 // then drifts up through the cold shaft of light.
 c.save();c.translate(PX,PY);
 c.font='bold 6px monospace';c.textBaseline='middle';c.textAlign='center';
 const n=reduced?44:226;
 for(let i=0;i<n;i++){
  const start=rand(9*i)*.75,life=clock-.26-start;
  if(life<0)continue;
  const z=clamp(life/1.25),sx=(rand(i+67)-.5)*106;
  const r=(26+rand(i+17)*47)*z;
  const x=sx*(1+.28*z)+r*cos(z*3.7+i*.57)+z**2*30*side;
  const y=(rand(1+i*2)*20-10)+z*12-z*z*(100+rand(i-17)*233);
  c.globalAlpha=clamp(life*9)*(1-ease((z-.36)/.64));
  c.fillStyle=abs(sx)>46?'#ffe8a1':i%3?'#d09dff':'#fff0ff';
  if(i%3)c.fillText(i%2?'1':'0',x,y);
  else c.fillRect(x,y,1.8,1.8+z*3)
 }
 c.restore()
}
export function tumble(c,{hero,x,ground,age,depth,sway,t,reduced,stride,angle,release}){
 const impact=max(0,age-hitTime),fall=clamp(age/hitTime),drift=ease(age/.42);
 const u=x+(release-x)*ease(fall/.95)+sway*14*sin(fall*PI);
 const y=ground-48+(landing-ground+48)*depth-14*sin(min(PI,age*5))+13*ease(impact/.112);
 const turn=sway*(.27+1.3*ease(fall*.99)+.39*sin(fall*TAU)-.17*sin(fall*PI*3)-.077*ease(impact/.34));
 const spin=reduced?sway*1.56*ease(fall):turn;
 const vanish=ease((impact-.32)/.88);
 c.save();c.translate(u,y);
 if(vanish<1){
  haze(c,0,0,83,63,'#992fff6c');
  c.rotate(spin);
  const a=1-vanish;
  const pose={crowned:true,bare:impact>0,swing:0,fall:drift*(1-ease(impact/.275))};
  // Fracture only the woven silhouette, with a rough, advancing edge.
  if(impact>.32){
   c.beginPath();
   for(let i=-23;i<=23;i++){
    const width=max(0,98*(1-vanish)+(rand(i)*15-8));
    c.rect(i*3,-width,3.25,width*2)
   }
   c.clip()
  }
  c.globalAlpha=a;
  c.translate(0,48);
  const split=ease((impact-.07)/.67);
  const render=()=>hero(c,reduced?0:t,angle*(1-drift)+sway*(.47+.54*sin(PI*fall))*drift,stride+sin(age*6)*drift,.78*drift*(1-ease(impact/.32)),1,pose);
  if(!split)render();
  else for(const part of [-1,1]){
   // Break the armour into two drifting fields of code at the seam.
   c.save();c.translate(0,-47);c.translate(sway*split*4,part*split*14);c.rotate(part*sway*split*.23);
   c.beginPath();c.rect(-90,part<0?-128:0,180,128);c.clip();c.translate(0,47);render();c.restore()
  }
 }
 c.restore();
 if(impact<=0)return;
 const bounce=min(1,impact/.88);
 if(impact<1.17){
  c.save();c.translate(u+sway*(56+53*bounce),landing-48*sin(bounce*PI)+50*bounce);
  c.rotate(sway*impact*7);c.globalAlpha=1-ease((impact-.67)/.48);
  for(const front of [false,true])diadem(c,[0,0],[0,-1,.2],.28,t,front);
  c.restore()
 }
 c.save();c.translate(release,landing);
 // The broken sigil sheds crimson drops onto the steel.
 c.save();c.beginPath();c.rect(-21,-21,42,106);c.clip();spear(c,0,-15,140,1.14,0,2,true);c.restore();
 if(impact<1.8){
  for(let i=0;i<5;i++){
   const z=clamp((impact-.068*i)/.86),xx=-2+i%3*1.7;
   if(!z||z===1)continue;
   const y=17+z*z*(55+i*5);
   thread(c,'#650e32',1.7,xx,12,xx-1,17+i,xx,y);
   c.fillStyle='#ff4062';c.beginPath();c.ellipse(xx,y,1.2,2.5,0,0,TAU);c.fill()
  }
 }
 const flash=exp(-impact*6);
 if(flash>.002){
  c.globalAlpha=flash;
  haze(c,0,2,201,55,'#f83062eb');haze(c,0,4,47,79,'#ffffd7');
  thread(c,'#fff2aa',1,-89,0,0,3,89,-4)
 }
 if(impact<.95){
  for(let i=0;i<64;i++){
   const a=rand(i+17)*TAU,r=impact*(22+rand(i-17)*187);
   const x=cos(a)*r,y=sin(a)*r*.72+impact*impact*123+9;
   c.globalAlpha=1-ease(impact/.89);
   thread(c,i%5?'#fa3b64':'#ffd890',1.25,x,y,x-cos(a)*7,y-sin(a)*4-impact*5)
  }
 }
 c.restore();
 dissolve(c,impact,release,landing+10,sway,reduced)
}
const TAU=PI*2;
