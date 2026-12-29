// Night over the west cut. Four plates, each with a different travel distance.
// Pines are stamped from inked branches. The moon and waterfalls use the same
// rows of type as the traveller. Nothing here depends on a background download.
import {warmBluff} from './grove-bluff.mjs';
export {shelf} from './grove-bluff.mjs';
const {sin,cos,PI,max,min,abs,floor,sqrt,pow}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x));
const noise=i=>{const n=sin(i*127.113+552)*43758.5;return n-floor(n)};
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}
export function haze(c,x,y,rx,ry,color){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function wash(c,w,y,h,...stops){
 const g=c.createLinearGradient(0,y,0,y+h);
 stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
 c.fillStyle=g;c.fillRect(0,y,w,h)
}
function line(c,color,b,x,y,u,v){
 c.beginPath();c.strokeStyle=color;c.lineWidth=b;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function pin(c,x,y,z){
 haze(c,x,y,z*5,z*4,'#85dbfc55');
 line(c,'#d6f2ffe6',.85,x,y-z,x,y+z);
 line(c,'#d6f2ffe6',.7,x-z*.68,y,x+z*.68,y)
}
function plate(w,h,fn,scale=1){
 const v=document.createElement('canvas');v.width=Math.ceil(w*scale);v.height=Math.ceil(h*scale);
 v.addEventListener('contextlost',()=>{v.discarded=true},{once:true});
 const c=v.getContext('2d',{willReadFrequently:true});
 c.scale(scale,scale);fn(c,w,h);return v
}
function sky(c,w,h){
 const r=rng(52);
 wash(c,w,0,h,'#080e22','#182746','#4d788a','#162940','#0c1327');
 haze(c,805,241,563,336,'#7ec0d564');
 for(let i=0;i<560;i++){
  const x=r()*w,y=r()*370,f=r();
  if(f>.963)pin(c,x,y,1.4+r()*2.9);
  else {c.fillStyle=f<.69?'#a6c1e555':'#d2e2ff9c';c.fillRect(x,y,1.4,1.2)}
 }
 // Windswept horizontal marks in the cloud banks.
 for(let j=0;j<33;j++){
  const u=r()*w,v=66+r()*302,a=70+r()*219,d=7+r()*25;
  haze(c,u,v,a,d,j%3?'#101a3668':'#b2e3ee28');
  for(let k=0;k<20;k++){
   const x=(r()-.5)*1.68;
   const y=v-5*x+sin(8*x)*2+(r()-.5)*d;
   line(c,j%3?'#09102921':'#cbfdff19',.5+r()*1.7,u+x*a,y,u+x*a+r()*a*.34,y-1.6)
  }
 }
}
function luna(c){
 const r=rng(191);
 c.translate(270,270);
 haze(c,0,0,266,266,'#93f0fa57');haze(c,0,0,142,142,'#bdfff3ad');
 c.save();c.beginPath();c.arc(0,0,85,0,TAU);c.clip();
 const g=c.createRadialGradient(-44,-48,6,0,0,94);
 g.addColorStop(0,'#ffffdb');g.addColorStop(.63,'#cbeae1');g.addColorStop(.9,'#91c3cd');g.addColorStop(1,'#eeffec');
 c.fillStyle=g;c.fillRect(-86,-86,172,172);
 for(let i=0;i<87;i++){
  const a=r()*TAU,s=sqrt(r())*87,u=cos(a)*s,v=sin(a)*s,d=1+r()**3*34;
  haze(c,u,v,d,d*.82,i%4?'#3865908a':'#ffffdbc9')
 }
 // Cut away horizontal strips; retain the tiny counters of the type.
 c.font='bold 9px monospace';c.textBaseline='top';c.textAlign='center';
 for(let y=-87;y<=86;y+=8){
  c.fillStyle='#14325229';c.fillRect(-89,y+7,178,1);
  for(let x=-85;x<=86;x+=5){
   const u=x/86,v=y/86;
   const q=sin(7*u+sin(3*v))+cos(10*v-u*3)+sin(6*v+cos(u*5));
   c.fillStyle=q+.56*r()>1.1?'#284368a5':r()<.2?'#29618b79':'#faffde';
   c.fillText(r()>.49?'0':'1',x,y)
  }
 }
 c.restore();c.strokeStyle='#fffde2cd';c.lineWidth=1.4;c.stroke();
 for(let i=0;i<50;i++){
  const y=r()*35+11,x=r()*81-134;
  line(c,i%3?'#14254730':'#dfffe83d',.6+r()*2.8,x,y,x+r()*164,y-.7)
 }
}
function cedar(c,w,h,index,ink,edge){
 const r=rng(893+index*355);
 c.translate(w/2,h);
 const bend=(r()-.5)*.18,lean=v=>.5*bend*h*v*v;
 line(c,ink,2,0,0,lean(1),-h);
 for(let k=0;k<27;k++){
  const u=k/27,v=1-u*.91,X=lean(v),Y=-h*v;
  for(let d of [-1,1]){
   if(r()<.08)continue;
   const l=d*w*(.035+pow(u,.87)*.455)*(.37+.61*r());
   const b=h*(.009+.104*u)*(.26+.62*r());
   c.fillStyle=ink;c.beginPath();c.moveTo(X,Y-4);
   c.quadraticCurveTo(X+l*.6,Y+b*.78,X+l,Y+b);
   for(let i=9;i>0;i--){
    const f=i/10,x=X+l*f,y=Y+b*(f+.14)+(1-f)*(.06*h+3)*(.18+r());
    c.lineTo(x,y);c.lineTo(x-l*.126,y+r()*h*.038)
   }
   c.lineTo(X,Y+6);c.fill();
   if(d>0||r()<.19)line(c,edge,.6+r(),X+l*.42,Y+b*.45,X+l,Y+b)
  }
 }
}
function pines(c,r,w,base,height,ink,edge,density=1){
 const stamps=Array.from({length:6},(_,n)=>plate(62,198,(g,W,H)=>cedar(g,W,H,n,ink,edge)));
 for(let x=-32;x<w+18;){
  const y=base(x),H=height(x)*(.37+r()**1.9*.85),W=H*(.21+.24*r());
  c.drawImage(stamps[floor(6*r())],x-W/2,y-H+3,W,H+5);
  x+=max(2,(2+.27*W)*density)
 }
}
const W=2220,H=800;
function hill(c,r,w,base,height,ink,edge,density){
 c.fillStyle=ink;c.beginPath();c.moveTo(0,H);
 for(let x=0;x<=w+6;x+=5)c.lineTo(x,base(x)-r()*5);
 c.lineTo(w,H);c.closePath();c.fill();
 pines(c,r,w,base,height,ink,edge,density)
}
function far(c,w){
 const r=rng(6372);
 const fold=x=>.54*abs(x-936)+21*sin(.022*x)+10*sin(.039*x);
 hill(c,r,w,x=>378-fold(x)*.36,x=>50+12*sin(.02*x),'#2d4960','#799caeae',.66);
 haze(c,980,338,780,105,'#c7f9f94f');
 hill(c,r,w,x=>422-fold(x+130)*.36+24*cos(x*.014),x=>58+16*sin(.05*x),'#203950','#87bfd58f',.68);
 haze(c,1020,436,760,156,'#b7edf591');
 for(let k=0;k<11;k++){
  const x=325+r()*1510,y=365+sin(x*.008+2)*52+r()*42;
  haze(c,x,y,150+r()*310,8+r()*22,'#d0ffff26')
 }
}
// Split basalt wall with ledges, wet facets and strands of descending type.
const crest=x=>488-min(320,abs(x-1010)*.33)+17*sin(.016*x)+6*sin(.032*x+2);
const falls=[[742,34],[793,8],[1362,17],[1415,57],[1489,10]];
function gorge(c,w){
 const r=rng(141);
 c.save();c.beginPath();c.moveTo(0,H);
 for(let x=0;x<w+8;x+=6)c.lineTo(x,crest(x)-r()*4);
 c.lineTo(w,H);c.clip();
 wash(c,w,0,H,'#0a192b','#14253c','#254264','#382e5a');
 for(let x=0;x<w;){
  const y=crest(x)-8,d=9+r()**2*54;
  for(let i=0;i<12;i++){
   const k=r()*d,l=(1-r())**2*221+21,a=x+k,b=y+r()*136;
   c.fillStyle=i===0?'#0a152cad':i%3?'#aaf8fc0b':'#0c10324b';
   c.beginPath();c.moveTo(a,b-56);c.lineTo(a+d*.33,b-50);c.lineTo(a+d*.23,b+l);c.lineTo(a-3,b+l+17);c.fill();
   line(c,'#9edfff20',.55,a,b,a-2,b+l)
  }
  x+=d
 }
 c.restore();
 pines(c,r,w,crest,x=>74+27*sin(x*.03),'#14263a','#427087b5',.64);
 for(const [x,d] of falls){
  const y=crest(x);
  const mist=c.createLinearGradient(x-d,y,x+d,y);
  mist.addColorStop(0,'#8be9ee00');mist.addColorStop(.5,'#73e8ed47');mist.addColorStop(1,'#8be9ee00');
  c.fillStyle=mist;c.fillRect(x-d,y,d*2,317);
  for(let n=0;n<d*1.5;n++){
   const a=x+(r()-.5)*d,k=crest(a),len=25+r()**.65*228;
   line(c,n%4?'#99d9ea41':'#b4f1ff87',.54+r(),a,k,a+1+r()*4,k+len);
   if(n%2)continue;
   c.fillStyle=n%3?'#9bd3ea9f':'#c4fff7d0';c.font='bold 7px monospace';
   for(let j=0;j<len;j+=9)if(r()>.59)c.fillText(r()<.5?'0':'1',a,k+j)
  }
  haze(c,x,y+173,d+66,133,'#9cdef841')
 }
 wash(c,w,480,320,'#6060a000','#736ab26b','#191735');
 haze(c,1080,554,720,154,'#9991d196')
}
function hollow(c,w){
 const r=rng(1551);
 const edge=x=>min(720,742-abs(x-1150)*.39)+22*sin(x*.013)+15*sin(x*.018);
 hill(c,r,w,edge,x=>124+53*cos(.032*x),'#0e1a32','#4e7792b3',.77);
 haze(c,1287,671,866,175,'#605ca376');
 hill(c,r,w,x=>877-.55*abs(x-1070)+23*sin(.011*x),x=>156+67*sin(x*.018),'#091124','#284562bc',.65)
}
// Prepare one depth per idle turn as the player approaches the bend.
// Memory is bounded and a discarded plate can be painted independently.
const art=[sky,luna,far,gorge,hollow],sheets=[],sizes=[.56,1,.59,.8,.72];
function sheet(i){
 if(!sheets[i]||sheets[i].discarded)sheets[i]=plate(i===1?540:W,i===1?540:H,art[i],sizes[i]);
 return sheets[i]
}
let waiting=false;
export function prefetch(){
 if(waiting||!globalThis.document)return;
 waiting=true;warmBluff();
 let n=0;
 const schedule=fn=>globalThis.requestIdleCallback?requestIdleCallback(fn,{timeout:200}):setTimeout(fn,15);
 function prep(){
  sheet(n++);
  if(n<art.length)schedule(prep);else waiting=false
 }
 schedule(prep)
}
export function horizon(c,w,h,progress,dive,t,reduced){
 // Preserve the moon in tall views and keep the bridge silhouette legible.
 const k=max(h/H,w/1780),u=w/k,v=h/k,pan=clamp(progress)-.5;
 c.save();
 c.fillStyle='#0a1125';c.fillRect(0,0,w,h);
 if(dive<.975){
  c.scale(k,k);
  const left=(i)=>(u-W)/2+pan*min(390,u*.26)*i;
  const dy=(i)=>-dive*(210+260*i)-max(0,H-v)*.12;
  c.drawImage(sheet(0),left(.12),dy(.08),W,H);
  const moonX=u/2-min(.21*u,245)+pan*min(46,.065*u);
  const moonY=min(v*.31,204)+dy(.08)*.6;
  const radius=min(270,u*.37,v*.41);
  c.drawImage(sheet(1),moonX-radius,moonY-radius,2*radius,2*radius);
  for(let j=0;j<4;j++){
   const f=j*.74;
   haze(c,moonX-55+94*sin(.08*t+f),moonY+radius*(.14+j*.048),201+19*j,5+3*j,j===1?'#16274686':'#99d7e433')
  }
  c.drawImage(sheet(2),left(.27),dy(.27),W,H);
  c.save();c.translate(left(.57),dy(.57));c.drawImage(sheet(3),0,0,W,H);
  c.font='bold 8px monospace';
  for(const [x,d] of falls){
   if(x+left(.57)<-90||x+left(.57)>u+90)continue;
   for(let j=0;j<d*.64;j++){
    const a=x+(noise(j+352)-.5)*d,p=(noise(j+531)+t*(.62+noise(j+44)*.55))%1,b=crest(a)+p*200;
    c.globalAlpha=.74*sin(PI*p);c.fillStyle='#d3fff9';c.fillText(j%3?'1':'0',a,b)
   }
  }
  c.restore();
  for(let i=0;i<7;i++){
   const x=u*(noise(i+71)+.07*sin(.12*t+i))+.1*u*pan;
   haze(c,x,382+35*i+dy(.6),290+130*noise(23+i),17+13*sin(i*3.1+2),'#b1ced527')
  }
  c.drawImage(sheet(4),left(1),dy(1),W,H);
  // All layers meet the shadow of the gorge below the nearest tree line.
  // Cover the overscan as the camera follows the traveller downward.
  const floorY=dy(1)+H;
  if(floorY<v+1){
   c.fillStyle='#091124';c.fillRect(0,floorY-1.5,u,v-floorY+3);
   wash(c,u,floorY-65,65,'#09112400','#091124')
  }
 }
 c.restore();
 if(dive>0){
  c.save();c.globalAlpha=clamp(dive*1.9);
  wash(c,w,0,h,'#080d24','#222544','#0d0d1c');c.restore()
 }
}
export function air(c,w,h,t,wind,fall,depth){
 const n=min(140,55+floor(w*h/21300));
 c.save();c.textAlign='center';
 for(let layer=0;layer<2;layer++){
  c.beginPath();
  for(let i=layer;i<n;i+=2){
   const x=((noise(i)*w+t*(18+14*layer)+wind*17)%(w+24)+w+24)%(w+24);
   const y=((h*noise(i+440)+t*(210+layer*125)-depth*(330+250*layer))%(h+24)+h+24)%(h+24);
   c.moveTo(x,y);c.lineTo(x+wind*(2+layer)-2,y+(4+layer*5)*(1-fall*3.8))
  }
  c.strokeStyle=layer?'#c0dcff46':'#d9dffd24';c.lineWidth=layer?1:.72;c.stroke()
 }
 c.font='bold '+min(12,max(8,h/85))+'px monospace';
 for(let i=1;i<31;i++){
  const u=(i*.547+t*.091)%1;
  const x=w*noise(i*8)+u*(42+wind*25),y=h*(1-u)*.64+h*.33;
  c.globalAlpha=(.26+noise(i)*.5)*sin(PI*u);
  c.fillStyle=i%4?'#dec7ff':'#ffcb78';c.fillText(i%2?'1':'0',x,y+cos(t+i)*9)
 }
 c.restore()
}
