// The camera follows one world-space contact, from the line of planks
// through the flooded stonework to the iron-bound palisade below.
import {haze} from './grove-ravine.mjs';
import {diadem,blade} from './grove-regalia.mjs';
const {PI,cos,sin,min,max,floor,abs,exp}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const rand=i=>{const f=sin(i*67.63+51)*8263.649;return f-floor(f)};
export const landing=876,hitTime=1.85,revive=4.12;
export function descent(age){
 // Let go, accelerate, then slow the shot just short of contact.
 const v=clamp((age-.13)/(hitTime-.13));
 if(v<.78)return .767*(v/.78)**2;
 const r=1-(v-.78)/.22;
 return v>=1?1:1-.033*r-.2*r*r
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
function strip(c,x,y,X,Y,...colors){
 const f=c.createLinearGradient(x,y,X,Y);
 for(let i=0;i<colors.length;i++)f.addColorStop(i/(colors.length-1),colors[i]);
 return f
}
function box(c,col,x,y,w,h){
 c.fillStyle=col;c.fillRect(x,y,w,h)
}
function dot(c,col,x,y,r){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
// Cache only small strips. Nothing here depends on the player's screen size.
const etchings=new Map();
function plate(id,w,h,d,paint){
 let v=etchings.get(id);
 if(v)return v;
 v=document.createElement('canvas');v.width=w*d;v.height=h*d;
 v.addEventListener('contextlost',()=>etchings.delete(id),{once:true});
 const b=v.getContext('2d',{willReadFrequently:true});b.scale(d,d);b.lineJoin='round';
 paint(b);etchings.set(id,v);return v
}
const stones=()=>plate('masonry',420,620,1,masonry);
const links=()=>plate('links',12,420,2,chain);
const points=n=>plate('tip'+n,58,144,3,b=>forge(b,n));
const bed=()=>plate('rubble',302,132,2,rubble);
let warming=false;
export function warmShaft(){
 if(warming||typeof document==='undefined')return;
 warming=true;
 const jobs=[stones,links,bed,...[0,1,2,3].map(i=>()=>points(i))];
 // Only prepare one strip in each quiet slot. Drawing may happen first.
 const queue=()=>globalThis.requestIdleCallback?requestIdleCallback(next,{timeout:250}):setTimeout(next,35);
 function next(){
  jobs.shift()();
  if(jobs.length)queue();
  else warming=false
 }
 queue()
}
function masonry(b){
 // Wet masonry, layered shale, jagged seams and water tracks.
 box(b,'#0e1324',0,0,420,620);
 for(let y=0,i=0;y<620;){
  const h=12+floor(rand(i-4)*38);
  for(let x=-rand(i+8)*36;x<420;){
   const w=42+rand(i*13+2)*84,k=rand(i*12+1),l=x+1,r=x+w-1,bottom=y+h-.5,q=y+rand(i)*5;
   i++;
   facet(b,strip(b,l,q,r,bottom,k<.55?'#324056':'#2b394e','#1c293e','#12192d'),
    l,q+3,l+6,q,r-6,y+1,r,q+4,r-1,bottom-9,r-7,bottom,l+5,bottom-1,l,bottom-7);
   thread(b,'#59637596',.85,l+1,q+5,l+6,q+1,r-7,y+1.6);
   thread(b,'#070f20',1.13,l+1,bottom-6,l+6,bottom-1,r-7,bottom);
   if(k>.38){
    const a=l+w*rand(92+i)*.88+3;
    thread(b,'#101226',1.3,a,y,a-6,q+h*.29,a+5,q+h*.53,a+3,bottom-5);
    thread(b,'#617497b8',.6,a+1,y+2,a-5,q+h*.29,a+3,q+h*.48)
   }
   for(let j=1;j<20;j++){
    const q=i*48+j,A=l+2+(w-6)*rand(q),B=y+3+(h-6)*rand(q+20);
    box(b,j%4?'#090d2150':'#8facbc42',A,B,1.2+rand(q-2)*3,1.2+rand(q+7)*5)
   }
   x+=w
  }
  y+=h
 }
 for(let k=0;k<60;k++){
  const a=rand(k)*420,B=rand(k+701)*481;
  thread(b,'#07122389',2+4*rand(k+88),a,B,a-3,B+49,a+1,B+89,a-2,B+143);
  thread(b,'#7fbbee5e',.62,a+2,B+14,a+2,B+57,a,B+61,a,B+123)
 }
 for(let k=0;k<15;k++){
  const a=rand(k+773)*420,y=rand(k+124)*538;
  for(let j=0;j<24;j++){
   const u=rand(k*20+j+1),v=rand(k*20+j+2),x=a+u*50-25,z=y+v*41*(1-abs(.5-u)*2);
   facet(b,j%4?'#091924':'#2e4945',x,z,x+5,z+10,x+2,z+7,x+3,z+18,x-3,z+4);
   if(j%4===0)thread(b,'#618a77a6',.6,x,z,x+1,z+6)
  }
 }
 b.font='bold 5px monospace';
 for(let i=0;i<104;i++){
  let row='';
  for(let j=0;j<140;j++){
   const v=rand(i*140+j);
   row+=v<.09?'0':v<.18?'1':' '
  }
  b.fillStyle=i%3?'#6ba1cd43':'#070c1c81';b.fillText(row,0,6*i)
 }
}
function chain(b){
 for(let i=0;i<40;i++){
  const y=9+i*10;
  if(i%2){
   thread(b,'#080d1e',3.8,6,y-6,6,y+6);
   thread(b,'#687687',.72,5,y-5,5,y+3)
  }else{
   b.beginPath();b.ellipse(6,y,3.66,6.6,.11,0,TAU);
   b.strokeStyle='#070c19';b.lineWidth=2.8;b.stroke();
   thread(b,'#5a5d73',.9,2.4,y+1,3,y-4,5,y-6,7,y-6);
   thread(b,'#73443d',.81,8,y+4,7,y+6,5,y+6)
  }
 }
}
function slab(c,scroll,half,top){
 const wall=stones();
 const sy=landing+scroll*.54-502;
 for(let i=floor(-half/420);i<half/420;i++){
  for(let y=sy;y>=top-620;y-=620)c.drawImage(wall,i*420,y,421,621)
 }
 const glowY=landing+scroll*.57-98;
 box(c,strip(c,0,sy,0,sy+620,'#0d1f349c','#0f1a3699','#192c477b','#11142c38'),-half,top,2*half,sy+620-top);
 // Broken buttresses silhouetted against mist.
 haze(c,0,glowY,400,208,'#88acd17a');
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1);c.translate(0,landing+scroll*.26);
  for(let i=0,x=125;i<8&&x<half;i++){
   const w=79+floor(rand(i+sign*13)*49),top=-460+rand(41+i-13*sign)*264;
   c.save();
   c.beginPath();c.moveTo(x+12,top);
   c.lineTo(x+w*.48,top+6);c.lineTo(x+w*.75,top-22);
   c.lineTo(x+w+6,top);c.lineTo(x+w+4,235);c.lineTo(x-7,235);
   c.lineTo(x-5,top+136);c.lineTo(x+4,top+109);c.lineTo(x-2,top+102);c.closePath();c.clip();
   c.drawImage(wall,rand(i+12)*224,0,w+23,620,x-10,top-24,w+24,755);
   box(c,strip(c,x-4,0,x+w*.81,0,'#95b8ce5a','#0d173483','#06091eda'),x-10,top-28,w+24,764);
   thread(c,'#738db69e',1,x+12,top,x+1,top+75,x+8,top+60,x+5,top+120,x-2,top+156);
   c.restore();x+=w
  }
  c.restore()
 }
}
function shaft(c,top,bottom,scroll,half,age){
 const hanging=links();
 for(let i=-4;i<=4;i++){
  if(!i)continue;
  const s=.66+rand(i+11)*.75,y=485+rand(i*9+11)*362+scroll*.28;
  const x=i*156+25-53*rand(i+63);
  if(abs(x)>half+8)continue;
  c.save();c.translate(x,y-405*s);c.rotate(.037*sin(i+age)*.8);c.globalAlpha*=.5+.24*s;
  c.drawImage(hanging,-6*s,0,12*s,420*s);c.restore()
 }
 c.font='5px monospace';
 for(let i=1;i<80;i++){
  const x=(rand(i+950)-.5)*960;
  if(abs(x)>half)continue;
  const v=rand(i+31)*155+210,y=(rand(i+384)*650+age*v)%650+275+scroll*.21;
  if(y<top-6||y>bottom+16)continue;
  if(i%5)thread(c,'#abbfd954',.58,x,y,x-.5,y-8);
  else {c.fillStyle='#cedcff69';c.fillText(i%2?'0':'1',x,y)}
 }
}
// Sculpt each central head in its own light. Left facets catch the cold sky,
// the right edge the amber reflection of lamps. Knots sit in cut channels.
function forge(b,n){
 b.translate(29,2);b.lineJoin='round';
 const chip=20+rand(n)*8;
 const brass=strip(b,-13,0,13,0,'#402735','#e19857','#a46641','#4c3040','#2e202a','#85534a');
 const oak=strip(b,-11,0,11,0,'#120e1c','#896549','#683d30','#452535','#120e18','#463038');
 const cold=strip(b,-9,10,3,52,'#ecfaff','#6294b5','#344266','#afbbcd','#38526f','#111831');
 const dark=strip(b,0,4,8,50,'#7185ac','#243250','#0d1129','#334565','#22253d','#0b0c20');
 facet(b,oak,-9,40,9,40,11,84,10,139,-11,139,-10,102,-12,82);
 for(let i=0;i<34;i++){
  const u=rand(n*34+i)*18-9,v=52+rand(53+i)*65;
  thread(b,i%3?'#160e206a':'#e3a36b55',.25+rand(i)*.78,u,v,u+1,v+5,u-.5,v+14,u+.4,v+27)
 }
 thread(b,'#c98855',.85,-9.5,60,-11,84,-10.4,102);
 thread(b,'#180b19',1.2,-3,70,-5,88,-3,91,-5,101,-7,99,-7,112);
 thread(b,'#f6b874a8',.5,-4,83,-2,91,-4,101);
 for(let i=0;i<14;i++){
  const u=-10+rand(i+n*31)*20,v=71+rand(i+954)*37;
  if(i%3===0)facet(b,'#11132186',u,v,u+1,v+8,u-1,v+5)
 }
 if(n>1){
  // Split oak, hand-hewn bark and a blackened iron shoe.
  const x=n===2?-3:4;
  facet(b,'#0b0d20',x,0,-8,25,-12,52,11,52,8,32);
  facet(b,strip(b,-5,0,2,47,'#f8c384','#b18766','#74534a','#452b35'),x,0,-8,25,-10,49,0,44);
  facet(b,strip(b,0,0,5,47,'#9c7258','#5e382d','#261820'),x,0,8,30,10,53,-1,46);
  for(let i=0;i<28;i++){
   const v=12+rand(139+i)*34,u=x*(1-v/48)+(rand(397+i)-.5)*v*.34;
   thread(b,i%3?'#1a101ba9':'#f0b78580',.45+rand(410+i)*.53,u,v,u-.5,v+3,u+(x<0?.3:-1),v+7)
  }
  facet(b,cold,x,0,-6,21,-1,26,1,19);
  facet(b,dark,x,0,1,19,0,25,6,28);
  thread(b,'#e8f7ff',.73,x,0,-6,21,-1,26);
  thread(b,'#fac388',.57,x,0,5.6,27);
  facet(b,cold,-10,38,11,44,11,49,-10,43);
  thread(b,'#ade4fc',.78,-10,38,1,41);
  dot(b,'#351923',-5,42,1.4);dot(b,'#cb9861',-5.3,41.5,.88)
 }else{
 // Ragged, bright cutting planes and a central hollow grind.
 const x=n===0?0:-3+rand(n-1)*5;
 facet(b,'#070c1c',x,-1,-9,26,-8,28,-12,34,-14,49,-10,47,-9,57,10,57,11,48,14,50,11,34,7,23);
 facet(b,cold,x,0,-8.4,chip,-7.5,chip+1,-9.6,chip+5,-13,48,-5,43,0,54);
 facet(b,dark,x,0,7,22,10.3,34,13,47,6,43,0,53);
 facet(b,'#d9eaffcc',x,0,-8.4,chip,-7.5,chip+1,-9.6,chip+5,-13,48,-10.8,44,-8,chip+3,-6.3,chip+1);
 facet(b,'#172640',x,7,-4.3,38,0,51,4,37);
 facet(b,'#7192a2',x,4,-.4,38,-4,40);
 facet(b,'#19223d',x,9,.2,35,4.4,40);
 facet(b,'#f8cf9c',x,0,6.5,21,10.3,34,13,47,11.5,43,9,35);
 thread(b,'#ffffff',.74,x,.1,x*.65-1.95,6,-7,chip-3);
 thread(b,'#e8f7ff',.55,-9,chip+4,-12.9,47,-7,43);
 thread(b,'#dee2e4a0',.62,x*.83,10,-.12,34);
 // Stipple marks, scale, corrosion and sharp diagonal cuts in the steel.
 for(let i=0;i<59;i++){
  const v=13+rand(i+n*153)*31,u=(rand(i+323)-.5)*v*.43;
  const r=rand(i+44);
  box(b,r>.82?'#b67a58ad':r>.72?'#c4d2d789':'#0d132b7a',u,v,.4+rand(i+13)*.72,.74)
 }
 for(let i=0;i<8;i++){
  const v=15+rand(n*13+i)*27,u=-v*.271;
  thread(b,'#0d122897',.55,u,v,u+2.3,v-2);
  thread(b,'#d3f4ff99',.36,u+.1,v+.5,u+3,v-1.2)
 }
 thread(b,'#0d1426',1,-10,50,-6,47,-1,51,6,47,10,50);
 facet(b,brass,-9,45,-6,39,0,44,6,39,9,46,8,57,-8,57);
 facet(b,'#1f213b',-7,48,-5,43,0,47,5,43,7,48,0,53);
 thread(b,'#ffdf98',.63,-9,45,-6,39,.3,44,6,39);
 facet(b,'#161728',-6,27,0,23,6,27,4,42,0,47,-4,42);
 thread(b,'#a88961',.8,-5.7,27,0,23.4,5.7,27,4,42,0,46,-4,42,-5.7,27);
 thread(b,'#ffcf82',.46,-5.8,27,0,23,3,25);
 b.font='bold 5.5px monospace';b.textAlign='center';b.textBaseline='middle';
 for(let i=0;i<3;i++){
  b.fillStyle='#edc18b';b.fillText((i+n)%2?'0':'1',0,29+i*5.8)
 }
 }
 // Iron ferrules with punched brass rivets, then tight twisted bindings.
 for(let y of [52,82]){
  box(b,'#110f1d',-12,y-1,24,10);
  box(b,brass,-11.5,y,23,7);
  thread(b,'#ffdaa6',.75,-11,y,-1,y);
  thread(b,'#bd6938',.64,-8,y+6,7,y+6);
  for(let x of [-7,1,8]){
   dot(b,'#251524',x,y+3.4,1.65);dot(b,'#91695b',x-.1,y+3.1,1.03);dot(b,'#ffe2ad',x-.41,y+2.73,.5)
  }
 }
 for(let j=0;j<4;j++){
  const y=61+2.56*j;
  b.save();b.translate(-12,y);b.rotate(-.12+j*.035);
  thread(b,'#1a1221',3.45,0,0,23.8,0);
  for(let i=0;i<12;i++){
   const x=i*2;
   thread(b,i<7?'#926e55':'#422636',2,x,-.72,x+1.2,1.06);
   thread(b,i<7?'#e6b485':'#936a5b',.58,x,-.72,x+.47,.12)
  }
  b.restore()
 }
 if(n!==0){
  const side=n%2?1:-1;
  thread(b,'#35202b',2.9,side*9,64,side*15,70,side*14,74,side*16,78);
  thread(b,'#ba987b',.42,side*8,63,side*15,70,side*14,74,side*16,78);
  for(let j=-1;j<=1;j++)thread(b,'#726159',.78,side*15,76,side*(16+2*j),80+2*j)
 }
}
function stake(c,x,y,h,w,rot,n){
 const tip=points(n);
 c.save();c.translate(x,y);c.rotate(rot);c.scale(w,h);c.drawImage(tip,-29,-2,58,144);c.restore()
}
function rubble(b){
 b.translate(0,12);
 const color=strip(b,0,0,0,79,'#292337','#111126','#0b0c18','#080914');
 box(b,color,0,0,302,115);
 for(let i=0;i<97;i++){
  const x=rand(i)*320-6,y=i*.32+rand(i-11)*9-6,u=4+rand(i-803)*19;
  const v=2+rand(i+130)*7;
  facet(b,i%2?'#101021':'#191528',x-u,y,x-4,y-v,x+u*.72,y-v+3,x+u,y+3,x+u*.6,y+9,x-4,y+6);
  facet(b,i%3?'#282334':'#483344',x-u,y,x-4,y-v,x+u*.72,y-v+3,x-5,y+2);
  thread(b,i%5?'#635369':'#d79062',.72,x-u,y,x-4,y-v,x+u*.36,y-v+1)
 }
}
export function undercroft(c,x,camY,vw,vh,depth,age){
 const top=camY-vh*.5,bottom=top+vh;
 if(bottom<308||depth<.07)return;
 c.save();c.translate(x,0);
 const half=vw*.65+84,scroll=camY-landing;
 c.globalAlpha=ease((depth-.07)/.36)*ease((bottom-305)/240);
 slab(c,scroll,half,top);
 haze(c,0,818+scroll*.46,vw*.7,181,'#607eb355');
 shaft(c,top,bottom,scroll,half,age);
 // Dark, more distant defences sit behind the amber ribbon of embers.
 if(bottom>landing-225&&depth>.1){
  haze(c,0,landing-32,380,150,'#7981ad80');
  for(let i=floor(-half/38);i<=half/38;i++){
   const px=i*38,y=landing+62+rand(i*2)*61;
   const ox=rand(i*7)*10;
   facet(c,'#121225',px-14,y+63,px-10,y,px+ox,y-64,px+11,y,px+13,y+63);
   thread(c,'#7b7793',.72,px+ox,y-62,px-9,y-2);
   thread(c,'#513138',1.6,px-10,y+2,px+10,y+1)
  }
  box(c,'#080c1b',-half,landing+84,2*half,730);
  haze(c,0,landing+91,335,76,'#cd5b2e92');
  for(let j=0;j<66;j++){
   const px=(rand(j+332)-.5)*560,p=(rand(j)+age*.51)%1;
   if(abs(px)>half)continue;
   c.globalAlpha=.79*sin(PI*p);box(c,'#ffbd70',px+6*sin(j+p*3),landing+92-p*86,.91,1+p)
  }
  c.globalAlpha=1;
  for(let j=floor(-half/47);j<=half/47;j++)if(j){
   const h=.71+rand(j-30)*.46,w=.77+rand(j+99)*.38;
   stake(c,j*47+rand(j+21)*7,landing+(abs(j)===1?32:5)+rand(37+j)*30,h,w,(rand(j)*2-1)*.20,1+abs(j)%3)
  }
  stake(c,0,landing-23,1.20,1.17,0,0);
  const bank=bed();
  for(let i=floor(-half/300);i<=half/300;i++)c.drawImage(bank,i*300,landing+78,302,132);
  const falloff=strip(c,0,landing+88,0,landing+139,'#10062100','#07081bb0','#080914');
  box(c,falloff,-half,landing+88,2*half,258)
 }
 c.restore()
}
function dissolve(c,clock,side,reduced){
 // The unravelling starts at the cracked buckle, then reaches the far
 // ends of the folds. The last few glyphs carry the original gold trim.
 c.save();
 c.font='bold 5px monospace';c.textBaseline='middle';c.textAlign='center';
 const n=reduced?54:262;
 for(let i=0;i<n;i++){
  const sx=(rand(i+67)-.5)*108;
  const life=clock-.38-.48*abs(sx)/54-rand(i+166)*.39;
  if(life<=0)continue;
  const z=clamp(life/1.22);
  if(z>=1)continue;
  const r=(21+rand(i+17)*40)*z;
  const x=sx*(1+.42*z)+r*cos(z*3.7+i*.57)+z**2*17*side;
  const y=(rand(1+i*2)*21-9)+z*6-z**1.56*(101+rand(i-17)*129);
  c.globalAlpha=clamp(life*12)*(1-ease((z-.33)/.67));
  c.fillStyle=abs(sx)>45?'#ffe3a1':i%3?'#cb96ff':'#fff0ff';
  if(i%3)c.fillText(i%2?'1':'0',x,y);
  else c.fillRect(x,y,1.4,1.4+z*4)
 }
 c.restore()
}
function fracture(c,age){
 if(age>1.83)return;
 c.save();
 const start=clamp(age/.12);
 c.save();
 if(start<1){
  // The point emerges behind the fading flash of the waist clasp.
  c.beginPath();c.rect(-23,2-25*start,46,47);c.clip()
 }
 c.beginPath();c.rect(-24,-26,48,84);c.clip();stake(c,0,-23,1.2,1.17,0,0);c.restore();
 const intensity=exp(-age*8);
 if(intensity>.001){
  c.globalAlpha=intensity;
  haze(c,0,-14,168,36,'#cf72fff0');haze(c,0,-14,44,44,'#ffffcb');
  thread(c,'#fff5cf',.78,-109,-11,0,-14,127,-17)
 }
 if(age<.9)for(let i=1;i<=48;i++){
  const a=rand(i+321)*TAU,r=age*(56+rand(i-17)*146);
  const x=cos(a)*r,y=sin(a)*r*.61+age*age*153-7;
  c.globalAlpha=1-ease(age/.88);
  thread(c,i%4?'#d29aff':'#ffd890',1.16,x,y,x-cos(a)*5,y-sin(a)*4-age*4)
 }
 // Fragments of the red etched seal gather at the iron collar, then fall.
 for(let i=0;i<4;i++){
  const v=clamp((age-.15*i-.09)/1.15);
  if(!v||v>=1)continue;
  c.globalAlpha=1-ease((v-.71)/.29);
  const p=clamp(v/.57),x=(i%2?-1:1)*(2+3*p+i*.8),y=6+p*31+285*(v-p*.57)**2;
  thread(c,'#661d39',1.68,x*.46,2,x*.84,6+13*p,x,6+31*p);
  thread(c,'#c4314e',.94,x*.46,2,x*.84,6+13*p,x,6+31*p);
  dot(c,'#611139',x,y+1,1.9);box(c,'#d72043',x-1.29,y-2.6,2.5,4.8);box(c,'#ff8b99',x-.83,y-.86,.8,1.75)
 }
 c.restore()
}
function regalia(c,impact,sway,t){
 if(impact>1.39)return;
 const u=min(impact/.85,1);
 const bounce=(v,h)=>v>0&&v<1?4*v*(1-v)*h:0;
 c.save();c.globalAlpha=1-ease((impact-.83)/.56);
 c.save();c.translate(sway*(41+62*u),-34-bounce(u,39)+111*u-bounce((impact-.85)/.34,12));
 c.rotate(sway*(1.4+impact*5.6));
 for(const near of [false,true])diadem(c,[0,0],[0,-1,.2],.26,t,near);
 c.restore();
 const X=-sway*(9+54*u),launch=-37-29*sway;
 const Y=launch+(81-launch)*u*u-bounce(u,19)-bounce((impact-.85)/.25,4);
 const a=.91+(sway<0?PI:0)-u*2.48;
 blade(c,[X,Y],[X+sin(a)*47,Y-cos(a)*47],t);
 c.restore()
}
export function tumble(c,{hero,x,ground,age,depth,sway,t,reduced,stride,angle,release}){
 const impact=max(0,age-hitTime),fall=clamp(age/hitTime),drift=ease(age/.48);
 // Roll away from the slack rope, then flatten against the updraft.
 const u=x+(release-x)*ease(fall/.95)+sway*(24*sin(fall*PI)+14*(1-drift));
 const settle=ease(impact/.16)+sin(max(0,impact-.16)*29)*exp(-max(0,impact-.16)*9)*.12;
 const y=ground-48+(landing-ground+10)*depth-9*sin(min(PI,age*5))+45*settle;
 const turn=.28+1.29*ease(fall)+.38*sin(fall*TAU)+.17*sin(fall*PI*4)-.05*settle;
 const spin=sway*(reduced?1.56*ease(fall):turn);
 c.save();c.translate(u,y);
 if(impact<1.4){
  c.globalAlpha=1-ease((impact-.8)/.6);haze(c,0,0,83,63,'#992fff6c');
  c.rotate(spin);
  const pose={crowned:true,bare:impact>0,unarmed:impact>0,swing:0,fall:drift*(1-.85*ease(impact/.28))};
  // Break the linked armour into two clouds of individually dissolving glyphs.
  if(impact>.38){
   c.beginPath();
   const edge=(impact-.38)*71;
   for(let j=-19;j<=19;j++){
    const d=max(0,edge+rand(j+54)*17-9);
    c.rect(j*3,-86,3.25,86-d);c.rect(j*3,d*.92,3.25,86-d*.92)
   }
   c.clip()
  }
  c.globalAlpha=1-ease((impact-.83)/.46);
  const split=ease((impact-.12)/.61);
  const facing=angle*(1-drift)+sway*(.18+.68*sin(PI*fall))*drift;
  const render=()=>hero(c,reduced?0:t,facing,stride+sin(age*5)*drift,(.52+.33*sin(age*8))*drift*(1-ease(impact/.24)),1,pose);
  if(!split){c.translate(0,48);render()}
  else for(const part of [-1,1]){
   c.save();c.translate(sway*split*6,part*split*6);c.rotate(part*sway*split*.19);
   c.beginPath();c.rect(-90,part<0?-128:0,180,128);c.clip();c.translate(0,48);render();c.restore()
  }
 }
 c.restore();
 if(impact<=0)return;
 c.save();c.translate(release,landing);
 fracture(c,impact);
 regalia(c,impact,sway,t);
 c.translate(0,10);dissolve(c,impact,sway,reduced);
 c.restore()
}
