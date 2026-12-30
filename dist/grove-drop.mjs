// A continuous descent from the rope deck to the stamping mill below it.
import {haze} from './grove-ravine.mjs';
import {diadem,blade} from './grove-regalia.mjs';
import {foundry,warmFoundry} from './grove-foundry.mjs';
import {plate,strip,thread,box,facet,rand,ease,clamp,anvil,press,opening,warmPress} from './grove-press.mjs';
const {PI,cos,sin,min,max,floor,abs,exp}=Math,TAU=2*PI;
export const landing=876,hitTime=1.85,slamTime=hitTime+1.16,revive=slamTime+2.14;
export const fallCues=[[hitTime-.55,'ratchet'],[hitTime,'anvil'],[hitTime+.4,'piston'],[hitTime+.71,'strain'],[slamTime,'crush'],[slamTime+.55,'vent'],[slamTime+.95,'lament']];
export function descent(age){
 // Slow the last few metres, but retain a hard landing on the metal.
 const v=clamp((age-.13)/(hitTime-.13));
 if(v<.78)return .767*(v/.78)**2;
 const r=1-(v-.78)/.22;
 return v>=1?1:1-.115*r-.118*r*r
}
const stones=()=>plate('masonry',420,620,1,masonry);
const links=()=>plate('links',12,420,2,chain);
let warming=false;
export function warmShaft(){
 if(warming||typeof document==='undefined')return;
 warming=true;
 const jobs=[stones,links,...warmPress,warmFoundry,chipSheet,steam];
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
export function undercroft(c,x,camY,vw,vh,depth,age,reduced){
 const top=camY-vh*.5,bottom=top+vh;
 if(bottom<308||depth<.07)return;
 c.save();c.translate(x,0);
 const half=vw*.65+84,scroll=camY-landing;
 c.globalAlpha=ease((depth-.07)/.36)*ease((bottom-305)/240);
 slab(c,scroll,half,top);
 haze(c,0,818+scroll*.46,vw*.7,181,'#607eb355');
 shaft(c,top,bottom,scroll,half,age);

 if(bottom>landing-385){
  c.save();c.translate(0,landing);
  foundry(c,half,age,age-slamTime,reduced);
  if(bottom>=landing-48)anvil(c,half,age-slamTime,bottom-landing);
  c.restore()
 }
 c.restore()
}
function bounce(p,h){
 return p>0&&p<1?4*p*(1-p)*h:0
}
function looseGear(c,a,side,t,gap){
 // Keep both objects in the well, so the approaching jaws sweep them
 // along the rail. The crown springs free of the die at the last instant.
 const u=clamp(a/.49),v=clamp(a/.53);
 const crownX=side*min(42+33*u,max(0,gap-17));
 const crownY=-22+16*u-bounce(u,39)-bounce((a-.49)/.19,8)-43*ease((a-.57)/.24)-51*ease((a-1)/.16);
 c.save();c.translate(crownX,crownY);
 c.rotate(side*(1.51+u*4.51+.28*sin(12*a)));
 for(const front of [false,true])diadem(c,[0,0],[0,-1,.22],.22,t,front);
 c.restore();
 const x=-side*min(9+64*v,gap*.8),y=-28-13*side+(23+13*side)*v-bounce(v,40)-bounce((a-.53)/.17,9);
 const theta=side*(.75+v*(TAU+.77)-1.46*ease((46-gap)/41));
 blade(c,[x,y],[x+sin(theta)*47,y-cos(theta)*47],t)
}
function sparkSpray(c,d,reduced,hard){
 if(d<0||d>1.15)return;
 c.save();
 const power=hard?1.39:.42;
 const count=(hard?82:30)*(reduced?.35:1);
 for(let i=0;i<count;i++){
  const side=i%2?-1:1;
  const u=d-.085*rand(i*11);
  if(u<0)continue;
  const age=u/(.42+.65*rand(i-27));
  if(age>=1)continue;
  const speed=power*(24+rand(i+333)*377);
  const x=side*((hard?0:rand(112-i)*40)+speed*u);
  const vy=power*(73+rand(i-52)*326),g=293*u;
  const y=(hard?-92*rand(i*61):0)+(g-vy)*u;
  const lean=.009+.034*rand(i+91);
  c.globalAlpha=(1-ease(age))*(.8+.2*cos(u*43+i));
  if(hard&&i%5===0&&age<.7)haze(c,x,y,8,6,'#ff762d94');
  thread(c,i%3===0?'#fc6c21':'#ffb737',.58+rand(i)*.7,x,y,x-side*lean*speed,y+lean*(vy-2*g));
  box(c,'#fff6c7',x-.66,y-.66,1.35,1.35)
 }
 c.restore()
}
// Derive the broken pieces from the actual insignia and sword, down to
// the inlaid stones. Layout is packed into a single little debris sheet.
function chipSheet(){
 return plate('chips',256,48,3,b=>{
  for(let j=0;j<8;j++){
   b.save();b.translate(16+32*j,24);
   if(j<3){
    const offset=(j-1)*10;
    b.beginPath();b.moveTo(-5,-16);b.lineTo(5,-16);b.lineTo(5,-3);
    b.lineTo(3,2);b.lineTo(6,5);b.lineTo(5,16);b.lineTo(-5,16);
    b.lineTo(-4,7);b.lineTo(-7,5);b.lineTo(-5,1);b.clip();
    for(const front of [false,true])diadem(b,[-offset,10],[0,-1,.22],.22,0,front)
   }else if(j<5){
    b.beginPath();
    if(j===3){
     b.moveTo(-15,16);b.lineTo(-15,-18);b.lineTo(-4,-18);
     b.lineTo(-1,-14);b.lineTo(3,-17);b.lineTo(15,-16);b.lineTo(15,16)
    }else{
     b.moveTo(-6,17);b.lineTo(-5,-18);b.lineTo(5,-18);b.lineTo(5,13);
     b.lineTo(1,16);b.lineTo(-2,13)
    }
    b.closePath();b.clip();blade(b,[0,j===3?2:32],[0,j===3?-46:-16],0)
   }else if(j===5){
    for(let i=0;i<3;i++){
     b.strokeStyle='#171323';b.lineWidth=3;b.beginPath();b.ellipse(0,i*6-6,3-i%2*2,4.5,0,0,TAU);b.stroke();
     thread(b,'#e1c8e5',1,-3+i%2*2,i*6-6,-2,i*6-9,0,i*6-10)
    }
   }else{
    const tone=j===6?['#08091a','#723bb3','#2e1458','#dea8ff']:['#0a0b1f','#2d3349','#888396','#434463'];
    facet(b,strip(b,-8,-7,7,8,...tone),-8,6,-6,-6,4,-10,7,-3,4,6,-4,8);
    thread(b,'#f0ceef',.72,-8,6,-6,-6,4,-10);
    thread(b,'#100a1c',1,4,-10,7,-3,4,6,-4,8);
    b.font='bold 4px monospace';b.fillStyle='#ebc5fbd6';
    b.fillText('01',-4,-2);b.fillText('10',-4,3)
   }
   b.restore()
  }
  // Remove the soft halos at the broken edges only on this tiny cached
  // sheet. Their bloom was designed for a whole crown and blade.
  const img=b.getImageData(0,0,480,144),rgba=img.data;
  for(let i=3;i<rgba.length;i+=4)rgba[i]*=ease((rgba[i]-100)/115);
  b.putImageData(img,0,0)
 })
}
function shards(c,d,reduced,side){
 const flight=d-.075*(1-exp(-d*5)),n=reduced?16:63,sheet=chipSheet();
 c.save();
 for(let i=0;i<n;i++){
  const u=flight-rand(i+6)*.041;
  if(u<0||u>1.45)continue;
  const k=i%2?1:-1,dx=k*(60+rand(i+41)*236);
  const j=i<5?i:5+i%3,hero=j<5;
  const y=(j<3?-103:j<5?-13:-21-68*rand(i+225))-u*(95+(hero?180:315)*rand(i+12))+332*u*u;
  const x=dx*u+side*4;
  const size=(hero?1.03:(.09+.39*rand(i-8)))*(1-ease((u-.59)/.76));
  c.save();c.translate(x,y);c.rotate(k*(i*5.1+u*(4+rand(i-1)*13)));
  c.scale(size*(.29+.71*abs(cos(5*u+i*3))),size);
  c.drawImage(sheet,j*96,0,96,144,-16,-24,32,48);
  c.restore()
 }
 c.restore()
}
function wakeTrail(c,d,reduced){
 // A single stream unwinds from the open seam. The brightest letters
 // hang back until both pistons have cleared the centre of the screen.
 c.save();c.font='bold 6px monospace';c.textAlign='center';c.textBaseline='middle';
 const n=reduced?58:226;
 for(let i=0;i<n;i++){
  const early=i%4===0;
  const clock=d-(early?.18*rand(45+i):.56+.41*rand(81+i));
  if(clock<0)continue;
  const u=clock/(.73+rand(7+i)*.54);
  if(u>=1)continue;
  const axis=cos(u*4+i*2);
  const x=axis*(early?15+56*u:3+41*u)+(i%3-1)*12*cos(7*u)+14*sin(5*u);
  const y=early?-92-(91+112*rand(i-65))*u+50*u*u:-8-18*rand(i)-u**1.34*(100+rand(i-6)*155);
  c.globalAlpha=clamp(clock*11)*(1-ease((u-.42)/.58));
  c.fillStyle=i%7===0?'#ffd37d':i%4?'#d9a4ff':'#fffaff';
  if(i%3)c.fillText(rand(i+83)>.5?'0':'1',x,y);
  else c.fillRect(x,y,1.44,1+3*u)
 }
 c.restore()
}
// Reuse the two soft-edged vapour sprites instead of building a gradient for
// each wisp on every frame while the press is opening.
function steam(){
 return plate('vent',192,96,1,b=>{
  haze(b,48,48,48,48,'#f5d7c291');
  haze(b,144,48,48,48,'#e2c9f0a0')
 })
}
function flare(c,d,reduced){
 const glow=exp(-d*6);
 c.save();
 if(d<.8){
  c.globalAlpha=glow*(reduced?.36:1);
  haze(c,0,-54,270,144,'#e752ffa6');
  haze(c,0,-55,29,160,'#ffe2ffff');
  haze(c,0,-99,180,17,'#ffd6ffdf');
  thread(c,'#fffde4',1.7,0,-8,0,-113);
  if(!reduced){
   c.globalAlpha=1-ease(d/.25);
   if(d<.25){
    // Light escapes through the vertical seam, then through both ends.
    c.globalCompositeOperation='lighter';
    const R=16+d*320;
    haze(c,0,-58,R,153,'#d280f8c2');
    haze(c,0,-99,199,4,'#fff3d6bb');
    haze(c,0,-10,134,11,'#ffd3a398');
    for(let i=0;i<22;i++){
     const a=TAU*rand(121+i),x=cos(a),y=sin(a),v=rand(i*13+65);
     const r=(12+275*d)*(1+1.9*v),l=r*(1.33+1.3*rand(i+76));
     facet(c,i%2?'#ef7afa80':'#fffcebaa',x*r-y*2,y*r-55,x*l,y*l-55,x*r+y*2,y*r-55)
    }
    c.globalCompositeOperation='source-over'
   }
  }
 }
 c.globalAlpha=ease(d/.16)*(1-ease((d-.77)/1.24));
 haze(c,0,-63,68,110,'#b853fc7f');
 if(d<.7)thread(c,'#fff4fb',.82,0,-2,0,-103);
 // Trapped air vents through the sides and then the reopened gap.
 const vapour=steam();
 for(let j=0;j<(reduced?6:23);j++){
  const side=j%2?1:-1,early=j%4<2;
  const u=(d-(early?0:.53)-rand(j+10)*.28)/.95;
  if(u<=0||u>=1)continue;
  const x=side*((early?45:4)+(early?158:61)*u+rand(j)*16+sin(u*7+j)*10);
  const y=(early?-118:-16)-(55+rand(j+21)*117)*u,r=13+rand(j-6)*42*u;
  c.globalAlpha=sin(PI*u)*.46;
  c.drawImage(vapour,early?0:96,0,96,96,x-r*1.52,y-r,r*3.04,r*2)
 }
 c.restore()
}
// As the crown lets go, a handful of its glyphs are caught in the
// updraft. The last light to leave the forge recalls the lilac.
function driftLight(c,d,reduced){
 if(d<.58)return;
 const u=ease((d-.58)/1.49);
 const flicker=1+sin((d-.95)*8)*.13;
 const path=v=>[(reduced?0:18)*sin(v*TAU)*(1-v*.7),-19-132*v];
 const [x,y]=path(u);
 c.save();c.globalAlpha=ease((d-.58)/.32)*(1-ease((d-1.82)/.32));
 const a=c.globalAlpha;
 if(!reduced){
  c.font='bold 5px monospace';c.textAlign='center';
  for(let i=0;i<38;i++){
   const phase=rand(i+330),p=u-.36*phase;
   if(p<=0)continue;
   const [px,py]=path(p);
   c.globalAlpha=a*(1-phase);
   const v=i*3.6+10*p,dx=phase*(14+3*sin(i*11));
   c.fillStyle=i%4?'#d7baff':'#ffce87';
   c.fillText(i%2?'0':'1',px+dx*cos(v),py+sin(v)*3)
  }
 }
 c.globalAlpha=a;c.translate(x,y);
 haze(c,0,0,39*flicker,39*flicker,'#b586ffc0');
 haze(c,0,0,37,2,'#efe3ffad');
 c.rotate(reduced?.4:.2+u*.88);
 const k=flicker*(.52+.58*ease((d-.7)/.63));
 c.scale(k,k);
 for(let i=0;i<4;i++){
  c.rotate(PI*.5);
  c.fillStyle=strip(c,0,-12,0,0,'#ffeaff','#de9dff','#8033d8');
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(-8,-9,-3,-14,0,-10);
  c.bezierCurveTo(3,-14,8,-9,0,0);
  c.fill();
  thread(c,'#f8eaffbb',.59,0,-1,.3,-6,0,-7)
 }
 facet(c,'#fffada',-2.7,0,0,-2.7,2.7,0,0,2.7);c.restore()
}
function shedRunes(c,d,side,reduced){
 if(d<-.72||d>.27)return;
 c.save();c.textAlign='center';c.font='bold 5px monospace';
 const bright=ease((d+.72)/.39)*(1-ease((d+.05)/.32));
 c.globalAlpha=bright;
 haze(c,0,-26,68,31,'#7325dc94');
 for(let i=0;i<(reduced?22:81);i++){
  const start=(d+.72)-.38*rand(i+17);
  if(start<0)continue;
  const u=start/.67;
  if(u>1)continue;
  const q=(rand(i-24)-.5)*75;
  const x=(q*(1-u)+sin(u*8+i*4)*u*17)*side;
  const y=-9-20*rand(i*3)-u*u*(36+99*rand(i-83));
  c.globalAlpha=sin(u*PI)*bright;
  c.fillStyle=i%3?'#d3aaff':'#fff4d8';
  if(i%5)c.fillText(i%2?'1':'0',x,y);
  else thread(c,'#f6d4ff',1,x,y,x,y+1+u*7)
 }
 c.restore()
}
export function tumble(c,{hero,x,ground,age,depth,sway,t,reduced,stride,angle,release,half,visible}){
 const d=age-slamTime,a=max(0,age-hitTime),fall=clamp(age/hitTime),drift=ease(age/.48);
 c.save();c.translate(release,landing);
 if(d<0){
  const bend=bounce(a/.244,12)+bounce((a-.244)/.114,3);
  const u=(x-release)*(1-ease(fall/.95))+sway*(24*sin(fall*PI)+14*(1-drift));
  const y=ground-landing-48+(landing-ground+31)*depth-9*sin(min(PI,age*5))-bend;
  const turn=.28+1.29*ease(fall)+.38*sin(fall*TAU)+.17*sin(fall*PI*4)-.11*bounce(a/.29,1);
  const spin=sway*(reduced?1.56*ease(fall):turn);
  const gap=opening(d);
  c.save();
  if(visible){
   haze(c,0,0,76,9,'#090311cc');
   c.beginPath();c.rect(-gap,-1600,gap*2,1603);c.clip()
  }
  // Let the silhouette come to rest, then dissolve into the rising
  // digits before the two sides meet. Preserve the character proportions.
  const brace=ease((a-.08)/.41);
  if(d<-.27){
   c.save();c.translate(u,y-4*brace);
   c.globalAlpha=1-ease((d+.71)/.44);
   haze(c,0,0,84,59,'#992fff7a');
   c.rotate(spin);c.translate(0,48);
   const pose={crowned:true,bare:a>0,unarmed:a>0,swing:0,fall:drift*(1-ease(a/.18)),brace};
   const facing=angle*(1-drift)+sway*(.18+.68*sin(PI*fall)-.48*brace)*drift;
   hero(c,reduced?0:t,facing,stride+sin(age*5)*drift,(.54+.33*sin(age*8))*drift*(1-ease(a/.24)),1,pose);
   c.restore();
  }
  if(a>0&&gap>.01)looseGear(c,a,sway,t,gap);
  c.restore()
 }
 if(visible){
  press(c,half,d,reduced);
  if(a>0&&d<0)sparkSpray(c,a,reduced,false);
  if(d>=0)flare(c,d,reduced);
  shedRunes(c,d,sway,reduced);
  if(d>=0){
   sparkSpray(c,d,reduced,true);
   if(d<1.53)shards(c,d,reduced,sway);
   wakeTrail(c,d,reduced);
   driftLight(c,d,reduced)
  }
 }
 c.restore()
}
