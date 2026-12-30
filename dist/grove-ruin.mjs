import {diadem} from './grove-regalia.mjs';
import {light} from './grove-forest.mjs?v=50';
const {cos,sin,min,max,PI,hypot}=Math;
const q=x=>min(1,max(0,x)),ease=x=>(x=q(x),x*x*(3-2*x));
const seed=i=>{let f=sin(18+i*13.17)*43758.635;return f-Math.floor(f)};
// A sealed eclipse, a crown hurled to the floor, then the oath breaks.
export function drawRuin(c,w,h,t,hero,reduced){
 const crack=ease((t-2.53)/.59),wash=ease((t-3.45)/1.63),fall=q((t-.78)/.85);
 const d=min(w/296,h/261)*(reduced?1:.93+.16*ease(t/2)-.21*crack);
 const s=reduced?0:crack*(1-ease(t-2.83));
 c.save();c.translate(w/2+s*6*sin(t*43),h*.68+s*4*cos(t*40));c.scale(d,d);
 light(c,0,-70,210,'#84364f87');
 c.fillStyle='#07050d';c.strokeStyle='#f2a557';c.lineWidth=.55;
 c.beginPath();c.arc(0,-71,78,0,Math.PI*2);c.fill();c.stroke();
 for(let i=0;i<84;i++){
  const a=i*PI/42+.04*t,r=i%7?80:87;
  c.beginPath();c.moveTo(cos(a)*78,sin(a)*78-71);c.lineTo(cos(a)*r,sin(a)*r-71);c.stroke()
 }
 for(let i=-8;i<=8;i++){
  const x=i*33;
  c.fillStyle='#10091b';c.fillRect(x,-20-seed(i)*41,29,104);
  c.fillStyle='#2e2034';c.fillRect(x,-20-seed(i)*41,29,1)
 }
 c.fillStyle='#0c0813';c.fillRect(-370,0,740,240);
 light(c,0,0,159,'#d739612d',.28);
 c.strokeStyle='#cf8d5c88';c.lineWidth=.35;
 for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,0,100+i*i*5,16+i*i,0,0,PI*2);c.stroke()}
 const x=-27+fall*56,y=-95*(1-fall)-47*sin(fall*PI)-max(0,6*sin(PI*q((t-1.63)/.3)));
 c.save();c.translate(-27,0);
 const anger=ease(t/.56)-ease((t-.76)/.26);
 c.rotate(anger*.16+sin(t*47)*anger*.019);
 light(c,0,-66,67,'#f2212e45');
 const swing=.24*ease((t-1.79)/.49)+.42*ease((t-2.28)/.32)+.34*ease((t-2.81)/.78);
 hero(c,t,.58+.57*fall,0,0,1,{crowned:true,bare:t>=.78,swing});c.restore();
 if(t>=.78&&t<2.53){
  c.save();c.translate(x,y);c.rotate(-.32*sin(fall*PI)+.14*fall);
  for(const front of [false,true])diadem(c,[0,0],[0,-.96,.23],fall*3.45,t,front);
  c.restore()
 }
 if(t>2.53){
  const a=t-2.53;
  c.translate(29,-7);light(c,0,0,72+crack*72,'#ffb553ae');
  for(let i=0;i<44;i++){
   const angle=i*3.884,r=(.31+seed(i))*min(a,.95)*124;
   c.save();c.translate(cos(angle)*r,sin(angle)*r*.7+a*(a-.94)*108);
   c.rotate(i+a*(5+seed(i)));c.fillStyle=i%4?'#ffe094':'#c28eff';
   c.beginPath();c.moveTo(0,0);c.lineTo(4,2);c.lineTo(2,6+seed(i)*8);c.fill();c.restore()
  }
  c.strokeStyle='#fff2d4';c.lineWidth=.66;
  for(let i=0;i<16;i++){
   c.save();c.rotate(i*.392+seed(i)*.18);c.beginPath();c.moveTo(0,0);
   for(let j=1;j<=13;j++)c.lineTo(j*crack*30,(seed(j*16+i)-.5)*21);
   c.stroke();c.restore()
  }
  c.font='bold 6px monospace';
  for(let j=0;j<210;j++){
   const a=j*2.4+wash*.37,r=(4+seed(j+8)*224)*crack;
   c.fillStyle=j%3?'#fff1bb':'#a979ff';c.fillText(j%2?'0':'1',cos(a)*r,sin(a)*r-33*wash)
  }
  c.translate(-29,7)
 }
 c.restore();
 c.save();
 c.fillStyle='#05040a';c.globalAlpha=1-ease(t/.51);c.fillRect(0,0,w,h);
 if(wash){c.globalAlpha=wash;c.fillStyle='#fff';c.fillRect(0,0,w,h)}
 c.restore()
}
