// Tripping the lock summons a vertical drop hammer. Screen effects and
// time stamps are tied to the same clock, including the final cube cut.
import {drawRam} from './grove-overhead.mjs';
import {ease,rand,thread,facet} from './grove-press.mjs';
import {haze} from './grove-ravine.mjs';
const {sin,cos,PI,min,max,exp}=Math;
export const trapStrike=1.42;
export function trapHero(c,hero,age,clock,reduced){
 const d=age-trapStrike,r=ease((age-.21)/.7);
 const drop=ease((d+.32)/.32);
 const clearance=(1-r)*1350+(1-drop*drop)*134+(d>0?7*sin(min(PI,d*29))*exp(-d*9):0)+51*ease((d-.66)/.79);
 c.save();
 haze(c,0,1,75,8,'#04020bef');
 if(d<0){
  const u=ease((age-.1)/.78);
  c.save();c.beginPath();c.rect(-100,-clearance,200,clearance+2);c.clip();
  c.scale(1+.065*drop,min(1,clearance/124));
  hero(c,clock,-1.34+u*1.23,0,0,1,{crowned:true,brace:.28*drop,swing:0});c.restore()
 }
 if(age>.21){
  if(d<0)haze(c,0,-3,48+19*r,9,'#f34a2999');
  c.save();c.translate(0,-clearance);drawRam(c,.31*r+.69*drop,clock,reduced);c.restore()
 }
 if(d>=0){
  const power=exp(-d*5.6);
  c.save();c.globalAlpha=power*(reduced?.38:1);
  haze(c,0,-3,164,45,'#b14cffff');haze(c,0,0,205,3,'#fffaf6ee');c.restore();
  c.font='bold 6px monospace';c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<(reduced?28:121);i++){
   const t=d-.11*rand(21+i);
   if(t<0||t>1.64)continue;
   const side=i%2?1:-1,bit=i%4!==0,speed=36+rand(202+i)*199;
   const x=side*(24*rand(i-152)+speed*(1-exp(-t*2.3))*.68);
   const y=-3-t*(42+rand(i+14)*175)+(bit?12:162)*t*t;
   c.globalAlpha=1-ease((t-.16)/(bit?1.39:.83));
   if(bit){
    c.fillStyle=i%5?'#ebacff':'#fff5c9';
    if(i%7===0)haze(c,x,y,12,15,'#c941ff9e');
    c.fillText(i%3?'1':'0',x,y)
   }else{
    thread(c,'#ffad5e',1.04,x,y,x-side*8,y+3);
    facet(c,'#fff1b1',x-2,y,x,y-2,x+2,y+1)
   }
  }
  c.globalAlpha=1;
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(let j=0;j<4;j++){
    const p=ease((d-j*.027)/.14),x=26+j*9;
    const y=p*(11+rand(j*side+17)*25);
    thread(c,'#190c29',2.6,x,0,x+9,y*.32,x+6,y*.66,x+11,y);
    thread(c,'#c360fd',.76,x,0,x+9,y*.32,x+6,y*.66,x+11,y)
   }
   c.restore()
  }
 }
 c.restore()
}
export function noKeyTitle(c,w,h,age,label,lang,reduced){
 const a=ease((age-trapStrike-.36)/.56);
 if(!a)return;
 c.save();c.globalAlpha=a;c.fillStyle='#050211c9';c.fillRect(0,0,w,h);
 const em=min(w*.075,h*.067,54);
 c.translate(w*.5,h*(.5+.04*(1-a)));c.direction=lang==='fa'?'rtl':'ltr';
 c.font='bold '+em+'px Vazirmatn,Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';
 const extent=min(c.measureText(label).width,w*.82)*.5;
 haze(c,0,0,extent+em*2,em*2.65,'#55195299');
 c.fillStyle='#fff2e0';c.fillText(label,0,0,w*.82);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  thread(c,'#cea870',1,em*.24,em*.92,max(em*.26,extent*a),em*.92);
  c.restore()
 }
 const y=.92*em;
 facet(c,'#e5acff',0,y-.105*em,.075*em,y,0,y+.105*em,-.075*em,y);
 c.restore();
 const wash=ease((age-3.72)/.56);
 if(wash>0){
  c.save();c.globalAlpha=wash;c.fillStyle=reduced?'#090413':'#fff';c.fillRect(0,0,w,h);c.restore()
 }
}
