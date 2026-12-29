// The world chest and the close-up share a single hinge and keyhole.
// Screen transforms interpolate from the actual left bank on every resize.
import {drawCoffer,warmCoffer} from './grove-coffer.mjs';
import {drawLilac,warmLilac} from './grove-lilac.mjs';
import {makeType} from './grove-scripture.mjs?v=49';
import {haze} from './grove-ravine.mjs';
import {drawKey} from './key-model.mjs?v=34';
import {ease,rand} from './grove-press.mjs';
const {PI,min,max,sin,cos}=Math,TAU=PI*2;
const phase=(a,b,t)=>ease((t-a)/(b-a)),mix=(a,b,p)=>a+(b-a)*p;
function glint(c,x,y,r,alpha,colour){
 if(alpha<=0)return;
 c.save();c.globalAlpha*=alpha;
 haze(c,x,y,r*2.8,r*2.8,colour);
 c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x,y,x,y-r*1.4);
 c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r*1.4);
 c.quadraticCurveTo(x,y,x-r,y);c.fillStyle='#fff9e8';c.fill();
 c.restore()
}
export function bankChest(c,x,t,opened,alarm,reduced){
 c.save();c.translate(x,-1);
 haze(c,0,-3,80,11,'#020712ed');
 if(!opened)haze(c,0,-28,92,69,alarm?'#ff332976':'#17d9994a');
 c.translate(!reduced&&alarm&&alarm<.31?sin(alarm*89)*(1-alarm/.31)*3:0,0);
 drawCoffer(c,+opened,+opened,t,reduced);
 if(!opened){
  glint(c,-8,-40,4,.32+.64*(.5+.5*cos(t*3.31))**4,'#ffdc5b9a');
  if(alarm)haze(c,0,-34,20,26,'#ff2906dc');
  else if(!reduced){
   c.font='bold 5px monospace';c.fillStyle='#69ffd4';
   for(let i=0;i<15;i++){
    const p=(t*.34+rand(i))%1;
    c.globalAlpha=sin(p*PI)*.76;
    c.fillText(i%2?'1':'0',62*cos(i*4.1+p*.26),-5-94*p)
   }
  }
 }
 c.restore()
}
function particles(c,w,h,t,reduced){
 const spread=min(w,h),n=reduced?22:87;
 c.save();c.globalCompositeOperation='lighter';
 c.font='bold '+max(7,spread*.013)+'px monospace';c.textAlign='center';
 for(let i=0;i<n;i++){
  const u=(rand(i*7)+t*(.06+.035*rand(i-3)))%1;
  const x=w*rand(i+987)+spread*.025*sin(t*1.33+i*45),y=h*(1.03-u*1.09);
  const a=sin(u*PI)*(.58+.32*cos(i*6.883+t*2)),r=spread*(.002+rand(i+7)*.008);
  c.globalAlpha=a;
  if(i%6===0)haze(c,x,y,r*2,r*2,i%4?'#f6ceff89':'#f7c6866f');
  else{c.fillStyle=i%3?'#bf8efe93':'#f4cf958f';c.fillText(i%2?'0':'1',x,y)}
 }
 c.restore()
}
function key(c,s,reduced){
 if(s>.88||s<.09)return;
 const enter=phase(.09,.45,s),turn=phase(.4,.68,s),fade=1-phase(.64,.88,s);
 c.save();c.translate(0,-33);c.globalAlpha=enter*fade;
 if(!reduced)c.translate(20*(1-enter),37*(1-enter));
 c.rotate(-2.24+.52*turn);
 const scale=.123*(1-.34*turn);c.scale(scale,scale);c.translate(0,-204);
 drawKey(c,'green',.49+turn*PI);
 c.restore()
}
function wake(c,t,reduced){
 c.save();c.font='bold 3px monospace';c.textAlign='center';
 const high=phase(2.16,5.64,t);
 for(let i=0;i<(reduced?15:96);i++){
  const p=(t-1.3)*(.33+rand(i+5)*.24)-rand(i+8);
  if(p<0)continue;
  const a=p%1,u=i*3.99+a*3.23,depth=cos(u),extent=(1-a*.68)*38+high*a*28;
  const x=sin(u)*extent,y=-44-(45+high*110)*a+depth*4;
  c.globalAlpha=sin(a*PI)*(.34+depth*.21)*phase(1.34,2.1,t);
  c.fillStyle=i%5?'#d4a8ff':'#ffd28e';
  c.fillText(i%2?'1':'0',x,y)
 }
 c.restore()
}
function ring(c,t){
 c.save();c.translate(0,2);c.scale(1,.148);
 for(let i=0;i<3;i++){
  const r=(t*.34+i/3)%1;
  c.globalAlpha=.55*sin(PI*r);
  c.strokeStyle=i===1?'#ffca83':'#b06bff';
  c.lineWidth=i===1?.52:.84;
  c.beginPath();c.arc(0,0,34+68*r,0,TAU);c.stroke()
 }
 c.restore()
}
export function makeChestFilm(reduced){
 warmCoffer();warmLilac();
 const type=makeType();
 return (c,w,h,s,[bx,by,k,hx,hy])=>{
  const t=reduced?0:s,into=phase(0,.66,s),out=phase(6.31,7.27,s),stage=into*(1-out);
  const zoom=phase(1.12,4.92,s),open=phase(1.1,1.96,s),unlock=phase(.57,1.08,s);
  const growth=phase(1.88,5.82,s),pickup=phase(6.15,7.23,s);
  const close=min(w/145,h/132),far=min(w/159,h/258);
  const z=mix(k,reduced?far:mix(close,far,zoom),stage);
  const centerX=mix(bx,w*.5,stage),centerY=mix(by-k,h*.5+mix(33,99,reduced?1:zoom)*z,stage);
  c.save();
  if(stage){
   c.save();c.globalAlpha=stage;c.fillStyle='#020109';c.fillRect(0,0,w,h);
   haze(c,w*.5,h*.42,w*.49,h*.64,'#27114788');
   c.restore();
   c.save();c.globalAlpha=stage;particles(c,w,h,t,reduced);c.restore()
  }
  c.save();c.translate(centerX,centerY);c.scale(z,z);
  const pulse=sin(PI*phase(.53,.89,s)),tint=stage*phase(.32,.98,s);
  c.save();c.globalAlpha=stage;
  haze(c,0,-34,84,83,'#28cc9c36');
  haze(c,0,-32-96*growth,98,95,'#8e32d248');
  haze(c,0,0,97,9,'#bc77ff88');
  if(!reduced)ring(c,t);
  wake(c,t,reduced);c.restore();
  // The light runs from the lock into the inscription. Keep some polished
  // material under the type so that small mobile screens retain the bevels.
  c.save();c.globalAlpha=1-.78*tint;drawCoffer(c,open,unlock,t,reduced);c.restore();
  if(tint>.005){
   c.save();c.globalAlpha=tint;c.globalCompositeOperation='lighter';
   type(c,s,open,unlock,t,reduced);c.restore()
  }
  key(c,s,reduced);
  if(pulse>.01){
   c.save();c.globalAlpha=pulse*(reduced?.25:1);
   haze(c,0,-34,31,29,'#55ffbddd');haze(c,0,-34,77,1.69,'#e3ffdcff');
   glint(c,0,-34,8,1,'#c5fffbb5');c.restore()
  }
  if(open>0){
   c.save();c.globalAlpha=open*stage;
   haze(c,0,-43,54,6,'#e387ffda');haze(c,0,-45,41,53,'#a036dd6b');
   c.restore()
  }
  c.restore();
  if(growth>0&&pickup<1){
   // The complete branch leaves the open box and lands on the traveller.
   const size=mix(z,k*.12,pickup);
   const x=mix(centerX,hx,pickup),y=mix(centerY-43*z,hy,pickup)-(reduced?0:sin(PI*pickup)*min(w,h)*.21);
   c.save();c.translate(x,y);c.scale(size,size);c.rotate((reduced?0:.24*pickup));
   c.globalAlpha=1-phase(6.95,7.25,s);
   drawLilac(c,growth,t,reduced);
   if(!reduced){
    for(let i=0;i<34;i++){
     const r=rand(i+91),u=(s-3.27-r*1.76-rand(i+7)*.73)/.85;
     if(u<=0||u>=1)continue;
     const dx=sin(i*12.25)*(39-18*r),dy=-67-r*78;
     glint(c,dx,dy,1.3+rand(i+18)*2.2,sin(PI*u)**3,'#ffadfcb3')
    }
   }
   c.restore()
  }
  const wisp=sin(PI*phase(6.92,7.55,s));
  if(wisp>.01){
   c.save();c.globalAlpha=wisp;haze(c,hx,hy,55*k,60*k,'#d369ffa4');
   glint(c,hx,hy,k*11,1,'#ffeaffd6');c.restore()
  }
  c.restore()
 }
}
