// Both banks are drawn in profile, in bridge coordinates. The slate and
// its hanging roots are stationary; the only live marks are the fireflies.
const {sin,cos,PI,abs,floor,min}=Math;
const cache=[],stamps=[];
function stream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function poly(c,col,...p){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fillStyle=col;c.fill()
}
function line(c,col,d,...p){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.lineWidth=d;c.strokeStyle=col;c.stroke()
}
function gradient(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
}
function glow(c,x,y,w,h,f){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
// Etch the pattern through the paint, so each digit picks up the colour
// of the bough, leaf, bark or stone under it.
function etch(c,r){
 const a=document.createElement('canvas');a.width=138;a.height=165;
 const d=a.getContext('2d');d.font='bold 10px monospace';d.textBaseline='top';
 for(let j=0;j<15;j++)for(let i=0;i<23;i++){
  d.fillStyle=r()<.47?'#091026':r()<.25?'#aac4d8':'#597995';
  d.fillText(r()<.54?'0':'1',6*i,11*j)
 }
 c.save();c.resetTransform();c.globalCompositeOperation='source-atop';
 c.globalAlpha=.21;c.fillStyle=c.createPattern(a,'repeat');
 c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
}
function leaf(c,r,x,y,h){
 c.save();c.translate(x,y);c.scale(h,h);
 for(let i=-3;i<=3;i++){
  const a=i*.44+(r()-.5)*.34,L=1-r()*.46;
  const tip=sin(a)*L,fy=-cos(a)*L;
  const pt=v=>[tip*v,fy*v-.9*v*(1-v)];
  line(c,'#668b75',.027,0,0,...pt(.3),...pt(.63),tip,fy);
  for(let j=1;j<10;j++){
   const v=.1*j,[p,q]=pt(v),[b,d]=pt(v+.12);
   const u=.13*(1-v*v);
   for(const s of [-1,1]){
    const X=b-s*u*(fy-.9+1.8*v),Y=d+s*u*tip;
    poly(c,s===1?'#294f46':'#3e7461',p,q,X,Y,(b+p)*.5,(d+q)*.5);
    line(c,'#98cd9c9a',.019,p,q,X,Y)
   }
  }
 }
 c.restore()
}
function roots(c,r,n,...p){
 // A root dives back into a fissure. The narrow side catches cold light.
 let d=n;
 for(let j=0;j<p.length-2;j+=2){
  const x=p[j],y=p[j+1],u=p[j+2],v=p[j+3];
  line(c,'#040710b8',d+1.4,x-1,y+2,u-1,v+2);
  line(c,'#382936',d,x,y,u,v);
  line(c,j%6?'#716064':'#9b8580',d*.21,x+d*.31,y,u+d*.27,v);
  line(c,'#241c2a',d*.15,x-d*.13,y,u-d*.2,v);
  if(j>1&&r()<.49){
   const h=10+r()*21,k=r()*23-11;
   line(c,'#41313b',1.1,x,y,x+k,y+h*.4,x+k-4,y+h*.51,x+k*2,y+h);
   line(c,'#a883795c',.56,x,y,x+k,y+h*.4)
  }
  d*=.77
 }
}
// Branches carry small combs of needles, each lit only along one side.
function fronds(c,r,x,y,h,d){
 c.save();c.translate(x,y);c.scale(h/320,h/320);c.globalAlpha=d;
 const lean=17*r()-6;
 const bark=gradient(c,-11,0,13,0,'#070b16','#241e2a','#191b29','#464055');
 poly(c,bark,-25,0,-9,-41,-7,-106,lean,-321,8,-156,11,-36,18,-12,31,1);
 for(let i=0;i<18;i++){
  const u=r()*16-8;
  line(c,i%2?'#090e16':'#343448',.8,u*2,-8,u*.86,-31,u,-67,u*.4,-164)
 }
 for(let j=0;j<17;j++){
  const v=(j+.5)/20,y=-324+v*257,x=lean*(1-v);
  for(const s of [-1,1]){
   const L=(.5+r()*.59)*(11+87*v),dx=s*L,dy=12+r()*24+v*18;
   const X=x+dx,Y=y+dy;
   const lit=s>0&&r()<.79;
   poly(c,'#080e1c',x,y-8,X,Y,X*.81,Y+7,X*.67,Y-3,X*.72,Y+11,x,y+27);
   for(let k=0;k<10;k++){
    const m=k/10,b=x+dx*m,a=y+dy*m-6*sin(m*PI);
    const w=s*(9+r()*15),z=8+r()*25;
    poly(c,'#0a1822',b,a-3,b+w*.6,a+z,b+w*.6,a+z*.48,b+w,a+z*.75,b+dx*.08,a+1);
    for(let n=0;n<3;n++){
     const U=b+w*.18*n,V=a+2*n;
     line(c,lit?['#365b62','#1c3d43','#10242e'][n]:['#19323e','#142537','#0b1422'][n],
      1+r(),U,V,U+w*.46,V+z*(.46+r()*.35))
    }
    if(lit&&r()<.35)line(c,'#81a4b89c',.65,b,a-2,b+w*.54,a+z*.32);
   }
  }
 }
 c.restore()
}
function boulder(c,r,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/50,h/36);
 const k=r()*9;
 poly(c,gradient(c,7,-32,-13,3,'#566780','#293b54','#0c1122'),-28,1,-23,-14,-12,-30,k,-35,17,-29,25,-10,21,2);
 poly(c,'#121a2d',-28,1,-22,-15,-12,-30,k,-35,k-10,-22,-4,-18,-11,-3);
 poly(c,'#35465a',k-10,-22,10,-24,16,-19,11,-13,6,-16);
 line(c,'#93bad3',.72,k,-34,12,-29,16,-29,23,-12);
 line(c,'#111c2c',1.4,12,-28,11,-21,4,-16,6,-12,3,-6);
 c.restore()
}
// One fractured sheet of shale. Staggered fracture planes take separate
// colours. Each edge is broken into smaller chips and parallel seams.
function flake(c,r,x,y,w,h){
 c.save();c.translate(x,y);c.scale(w/60,h/88);
 const k=r()*17;
 const rim=[-32,7,-18,-2,5,-1,18,-5,31,7,26,13,27,23];
 poly(c,gradient(c,27,0,-9,82,'#43546e','#233249','#141c30','#070c19'),...rim,19,35,15,56,6,69,k-13,88,-19,71,-25,39);
 c.clip();
 poly(c,'#0a122597',-41,6,-11,10,-10,26,-16,28,-6,61,3,39,-8,86,-41,95);
 poly(c,'#43556b98',7,-3,18,-5,31,6,19,11,22,18,8,31,12,14);
 poly(c,'#182138',7,-3,12,14,8,31,-1,43,-7,25,3,15,-4,10);
 poly(c,'#677b9192',-32,7,-18,-2,5,-1,18,-5,31,7,14,6,3,11,-6,7,-12,10);
 line(c,'#adcbd69c',1.3,...rim);
 for(let i=0;i<28;i++){
  const a=r()*62-31,b=r()**2*52,h=3+r()*16;
  line(c,i%3?'#090e204d':'#99b7df47',r()*2+.35,a,b,a-h*.18,b+h)
 }
 line(c,'#080c19',1.48,-18,0,-13,9,-19,20,-15,29,-19,41);
 line(c,'#809fba75',.68,-17,0,-12,9,-18,20,-14,29);
 if(r()>.42)line(c,'#0a1124',1.36,32,16,20,22,17,20,7,28,1,39,-10,42);
 for(let i=0;i<40;i++){
  const u=r()*67-34,v=r()**2*51,z=r()*4+.6;
  poly(c,i%4?'#121f365e':'#8dc1e364',u,v,u+z*1.5,v-z*.25,u+z*.6,v+z*.51,u+z*.2,v+z*.81)
 }
 c.restore()
}
function vine(c,r,x,y,h){
 const n=floor(h/4),s=r()*5;
 for(let i=0;i<n;i++){
  const a=x+sin(i*.28+s)*2.4,b=y+i*4;
  line(c,'#344139',1.2,a,b,x+sin((i+1)*.28+s)*2.4,b+4);
  if(r()>.79)continue;
  const dx=(i%2?-1:1)*(2+r()*5)*(1-i*.62/n);
  poly(c,i%3?'#203e39':'#385c49',a,b,a+dx,b-1,a+dx*.9,b+3,a+dx*.5,b+7);
  line(c,'#7990679f',.7,a,b,a+dx*.81,b+4)
 }
}
// A short set of ink plates keeps the stamping cost independent of the
// number of individual needles in the forest.
function stamp(id){
 const a=document.createElement('canvas'),r=stream(id*73+8664);
 const fir=id<2,fern=id===2;
 a.width=fir?252:fern?86:116;a.height=fir?398:fern?48:156;
 a.addEventListener('contextlost',()=>{if(stamps[id]===a)stamps[id]=null},{once:true});
 const c=a.getContext('2d',{willReadFrequently:true});
 if(fir)fronds(c,r,126,396,370,1);
 else if(fern)leaf(c,r,43,43,36);
 else flake(c,r,58,10,104,145);
 stamps[id]=a;return a
}
function pine(c,r,x,y,h,d){
 const k=r()<.55?0:1;
 c.save();c.globalAlpha=d;c.translate(x,y);c.scale(h/370*(.75+r()*.37),h/370);
 c.drawImage(stamps[k]||stamp(k),-126,-396);c.restore()
}
function fern(c,r,x,y,h){
 c.drawImage(stamps[2]||stamp(2),x-1.2*h,y-1.2*h,2.4*h,1.34*h)
}
function shale(c,r,x,y,w,h){
 const k=3+floor(r()*3);
 c.save();c.translate(x,y);
 c.transform(r()<.4?-1:1,.24*r()-.12,.41*r()-.26,1,0,0);
 c.globalAlpha=.44+r()*.56;
 c.drawImage(stamps[k]||stamp(k),-.56*w,-.069*h,w*1.12,h*1.075);
 c.restore()
}
const width=468,top=456,bottom=344,margin=80;
function paint(id){
 const a=document.createElement('canvas'),scale=1.25;
 a.width=(width+margin*2)*scale;a.height=(top+bottom)*scale;
 a.addEventListener('contextlost',()=>{if(cache[id]===a)cache[id]=null},{once:true});
 const c=a.getContext('2d',{willReadFrequently:true}),r=stream(63278+id*1557);
 c.scale(scale,scale);c.translate(width+margin,top);c.lineJoin='bevel';c.lineCap='round';
 const end=id?0:margin,start=-width-margin;
 // Tree line framing a clear patch of sky behind the traveller.
 const far=stream(id+697);
 for(let j=0;j<10;j++){
  const xx=(id?-223:47)-j*(id?32:59);
  pine(c,far,xx,-6,99+far()*96,.52)
 }
 c.fillStyle=gradient(c,0,-114,0,-24,'#11263400','#132330');
 if(id)poly(c,c.fillStyle,start,-114,-315,-114,-234,-86,-205,-35,-184,-9,start,-9);
 else c.fillRect(start,-114,end-start,105);
 if(id===1){
  pine(c,r,-223,-17,142,.7);pine(c,r,-331,-20,201,.84);
  pine(c,r,-410,-14,316,1);pine(c,r,-312,-20,356,1);
 }else if(id===2){
  pine(c,r,-263,-19,113,.65);pine(c,r,-335,-22,336,.88);
  pine(c,r,-409,-18,231,.96);pine(c,r,-381,-19,394,1);
  // A wind-stripped tree on the far shore.
  roots(c,r,16,-292,-4,-277,-53,-253,-86,-251,-128,-227,-151,-214,-184,-209,-211);
  roots(c,r,7,-251,-124,-283,-163,-290,-189,-315,-203);
  roots(c,r,6,-260,-79,-211,-99,-181,-129,-160,-126,-143,-137);
  roots(c,r,3,-213,-99,-190,-99,-169,-111);
  roots(c,far,2,-211,-192,-221,-218,-217,-234,-219,-245,-215,-249);
  roots(c,far,2,-210,-202,-192,-207,-183,-219,-171,-221);
  roots(c,far,1.8,-190,-210,-193,-219,-190,-231);
  roots(c,far,2.5,-230,-149,-238,-163,-239,-176,-244,-192);
  roots(c,far,2.5,-281,-162,-297,-172,-313,-166,-322,-173);
  roots(c,far,2,-288,-186,-279,-209,-286,-216,-282,-226);
  roots(c,far,2,-315,-203,-316,-215,-323,-223,-325,-236);
  roots(c,far,2,-315,-203,-329,-205,-343,-198);
  roots(c,far,2,-183,-126,-178,-140,-181,-148,-176,-159,-162,-165);
  roots(c,far,2,-172,-130,-159,-145,-159,-153);
  roots(c,far,2,-201,-112,-203,-130,-197,-138);
  roots(c,far,2,-234,-90,-209,-78,-201,-80,-197,-76);
 }else{
  for(let j=0;j<7;j++)pine(c,r,-j*73,-21,160+r()*97,.83);
  for(let j=0;j<4;j++)pine(c,r,-j*126-66,-23,266+r()*103,1)
 }
 for(let i=0;i<19;i++){
  const x=end-29-r()*(end-start-69),s=min(1,abs(x-end)/280);
  boulder(c,r,x,-13,18+s*r()*83,7+s*s*r()*49)
 }
 if(id)boulder(c,r,-238,-12,81,41);
 for(let i=0;i<31;i++)fern(c,r,start+r()*(end-start-21),-12,7+r()*23);
 // Inward slope leaves a dark, broken overhang. The banks have different profiles.
 const e=id===1?[-9,18,-28,42,-53,67,-97,71,-132,100,-125,114,-127,134,-153,157,-152,202,-140,213,-159,245,-187,bottom]:
  [-3,17,-44,32,-57,59,-67,73,-69,123,-89,142,-99,146,-95,162,-78,177,-107,218,-128,244,-135,bottom];
 poly(c,'#060a17',start,-12,end,-14,end,14,...(id?e:[end,bottom]),start,bottom);
 const rows=id===1?[179,145,159,116,85,39]:[132,114,96,94,73,28];
 for(let j=0;j<6;j++){
  for(let x=end-(id?rows[j]:0);x>start-25;){
   const w=24+r()**.6*113;
   shale(c,r,x,8+(5-j)*55+r()*32,w,71+r()*101);
   x-=w*.75
  }
 }
 for(let i=0;i<26;i++){
  const x=end-far()*(end-start)-12;
  shale(c,far,x,12+far()*7,12+far()*24,11+far()*22)
 }
 if(id){
  c.save();
  if(id===2)c.transform(1.19,.19,.32,.87,-15,13);
  roots(c,r,11,-113,5,-109,24,-86,51,-70,55,-56,83,-54,94,-41,123,-43,145,-30,165);
  roots(c,r,6,-91,44,-96,75,-86,94,-88,111,-66,146,-69,168);
  roots(c,r,12,-93,6,-151,61,-143,98,-168,116,-187,166,-214,189,-236,258);
  roots(c,r,7,-149,59,-157,76,-193,87,-204,106,-212,130,-244,159);c.restore()
 }
 for(let i=0;i<22;i++){
  const x=end-r()*(end-start);
  vine(c,r,x,6,15+r()**3*147);
  if(i%4===2)vine(c,r,x+3,5,53+r()*70)
 }
 if(id){
  vine(c,r,-31,6,159);vine(c,r,-24,6,99);vine(c,r,-115,3,167)
 }
 // Cracked stepping stones and scattered rain-slick grit.
 poly(c,gradient(c,0,-16,0,12,'#243338','#545262','#26263b','#141826'),start,-17,end,-16,end,11,start,14);
 for(let j=0;j<3;j++){
  for(let x=end;x>start;){
   const y=-16+9*j+r()*1.7,w=13+r()*24;
   poly(c,['#263949','#384558','#3c4052','#334150'][floor(r()*4)],x,y+1,x-3,y+8,x-w+2,y+9,x-w,y+2,x-w*.28,y);
   line(c,'#788b9e',.7,x-w,y+2,x-w*.28,y,x,y+1);
   x-=w+1
  }
 }
 for(let i=0;i<540;i++){
  const x=end-r()*(end-start),y=-16+r()**1.3*28;
  c.fillStyle=i%3?'#08102183':'#b9e3ec86';c.fillRect(x,y,r()*6,.3+r()*.8)
 }
 for(const y of [-13,12]){
  for(let i=0;i<122;i++){
   const x=end-4-r()*(end-start),s=2+r()**1.8*(y<0?14:7);
   for(let j=0;j<6;j+=2){
    const p=x+r()*7,q=y+r()*4;
    const m=p+8*r()-4;
    line(c,['#0b1d28','#143531','#2c514a','#395e51','#557367','#84a37d'][j],1.1,p,q,m,q-r()*s)
   }
  }
 }
 for(let i=0;i<14;i++){
  const x=end-18-r()*(end-start),y=-14;
  for(let j=0;j<4;j++){
   const p=x+r()*14-7,q=y-4-r()*21;
   line(c,'#436f64',.79,x,y,p,q);
   glow(c,p,q,5,5,'#5ddeda87');
   c.fillStyle=j%2?'#a0efe3':'#b9b8ff';c.fillRect(p-1,q-1,2.4,1.8)
  }
 }
 if(id){
  glow(c,-19,-8,95,41,'#f5a86565');
  // The lantern grazes the wall below the handrail.
  c.globalCompositeOperation='source-atop';
  glow(c,-14,32,62,121,'#e176386b')
 }
 // Lower planes disappear into the blue haze without a hard cut.
 c.globalCompositeOperation='source-atop';
 c.fillStyle=gradient(c,0,64,0,bottom,'#060a1900','#0a10237e','#080d1c');c.fillRect(start,58,width+2*margin,bottom);
 c.globalCompositeOperation='destination-out';
 c.fillStyle=gradient(c,0,bottom-88,0,bottom,'#ffffff00','#fff');c.fillRect(start,bottom-88,width+2*margin,88);
 c.fillStyle=gradient(c,start,0,start+64,0,'#fff','#ffffff00');
 c.fillRect(start,-top,64,top+bottom);
 etch(c,r);
 cache[id]=a;return a
}
let primed=false;
export function warmBluff(){
 if(primed||typeof document==='undefined')return;
 primed=true;
 const next=id=>{
  if(id<0){if(!stamps[id+6])stamp(id+6)}
  else if(!cache[id])paint(id);
  if(id===2)return;
  if(globalThis.requestIdleCallback)requestIdleCallback(()=>next(id+1),{timeout:430});
  else setTimeout(()=>next(id+1),15)
 };
 if(globalThis.requestIdleCallback)requestIdleCallback(()=>next(-6),{timeout:280});
 else setTimeout(()=>next(-6),11)
}
export function shelf(c,w,t,right){
 c.save();
 const id=right?1:2;
 // Continue the cliff into deep shadow on tall screens and during the dive.
 const edge=right?-172:-137;
 poly(c,gradient(c,0,340,0,620,'#080d1c','#080d1c00'),
  -w-180,216,edge-42,216,edge,292,edge-28,383,edge-9,431,edge-24,457,edge-77,625,-w-180,625);
 for(let i=Math.floor((w*.72+180)/width);i>=0;i--){
  const k=i?0:id;
  c.drawImage(cache[k]||paint(k),-width*(i+1)-margin,-top,width+2*margin,top+bottom)
 }
 c.font='bold 6.5px monospace';c.textBaseline='middle';
 for(let i=0;i<30;i++){
  const s=i*3.275,u=(t*.121+i*.518)%1;
  const x=-9-(51*i%313)+7*cos(s+t),y=-7-u*(23+37*abs(sin(i*.43)));
  c.globalAlpha=sin(PI*u)*(.48+.38*cos(s+t*.44));
  if(i%3===0)glow(c,x,y,8,8,right?'#73ffdb8c':'#a8beff8c');
  c.fillStyle=right?'#baf9eb':'#d0c6ff';c.fillText(i%2?'1':'0',x,y)
 }
 c.restore()
}
