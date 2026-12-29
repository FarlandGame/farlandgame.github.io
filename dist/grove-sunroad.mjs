import {westTrail,bend,undergrowth} from './grove-pass.mjs';
// The Sun Road. The lake keeps its old western shortcut. On the crowned
// journey the guide takes the longer eastern bank through the old court.
const {sin,cos,PI,abs,max,min,hypot,floor,sqrt}=Math,tau=PI*2;
const way=[
 [0,0],[180,48],[380,95],[620,94],[860,90],[1090,-17],[1390,-140],
 [1600,-220],[1820,-300],[2070,-368],[2250,-442],[2380,-495],[2550,-640],
 [2710,-760],[2710,-985],[2660,-1180],[2390,-1284],[2100,-1350],[1820,-1302],
 [1520,-1220],[1240,-1208],[1020,-1160],[810,-1210],[560,-1300],
 [352,-1408],[248,-1550],[400,-1655],[440,-1758]
];
const courts=[[0,-9,195],[1330,-180,229],[2860,-900,370],[1490,-1291,206],[3240,-902,181]];
const gold='#f5c379',lemon='#fff1ae',brown='#704329',dark='#151222';
function path(c,p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function line(c,col,w,...p){path(c,p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function poly(c,col,...p){path(c,p);c.fillStyle=col;c.fill()}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(c,col,x,y,w,h=w){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
function ring(c,col,w,r,ry=r){
 c.beginPath();c.ellipse(0,0,r,ry,0,0,tau);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function glint(c,x,y,d,col=lemon){
 poly(c,col,x-d,y,x-.14*d,y-.13*d,x,y-1.6*d,x+.14*d,y-.13*d,x+d,y,x+.14*d,y+.13*d,x,y+1.6*d,x-.14*d,y+.13*d)
}
function crest(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 poly(c,gold,-13,4,-18,-9,-7,-3,0,-15,7,-3,18,-9,13,4);
 poly(c,lemon,-13,4,-18,-9,-9,4,0,-15,1,4);
 line(c,gold,2,-13,8,13,8);line(c,lemon,1,-7,11,7,11);
 poly(c,'#532563',-3,0,0,-5,3,0,0,4);c.restore()
}
// The stone is glazed only on its moon-facing edges.
function plinth(c,x,y,w,h){
 poly(c,dark,x-w,y-h,x+w,y-h,x+w+3,y,x+w-2,y+5,x-w,y+5,x-w-4,y);
 box(c,'#414052',x-w,y-h,w*2,h);
 box(c,'#222036',x+.19*w,y-h,.81*w,h);
 box(c,'#796472',x-w,y-h,3,h);
 line(c,'#c59865',1.8,x-w,y-h,x+w,y-h);
 line(c,'#6f5460',1,x-w+5,y-3,x+w-4,y-3);
 line(c,'#100d1c',1,x+1,y-h,x+4,y-h*.5,x+2,y)
}
function standard(c){
 plinth(c,0,0,29,11);plinth(c,0,-12,22,10);plinth(c,0,-23,14,30);
 line(c,dark,10,0,-35,0,-216);line(c,'#b67b50',4,-2,-35,-2,-216);line(c,gold,1,-4,-35,-4,-216);
 for(const y of [-54,-63,-172,-183,-204]){box(c,brown,-9,y,18,6);box(c,gold,-9,y,18,1)}
 poly(c,brown,0,-239,-9,-212,0,-202,9,-212);poly(c,lemon,0,-239,-9,-212,0,-209);
 line(c,brown,8,-51,-187,51,-187);line(c,gold,2,-54,-190,54,-190);
 for(const side of [-1,1]){
  oval(c,gold,side*52,-187,4);
  line(c,brown,2,side*42,-189,0,-206)
 }
 const shade=c.createLinearGradient(-38,0,38,0);
 ['#321636','#78284c','#421842','#732a55','#501435','#221528'].forEach((col,i)=>shade.addColorStop(i/5,col));
 poly(c,shade,-37,-185,37,-185,36,-82,28,-89,24,-75,18,-79,-2,-59,-31,-83,-37,-75);
 line(c,gold,1.3,-32,-184,-32,-91,-1,-68,30,-93,31,-184);
 line(c,'#c27061',1,-27,-182,-27,-96,-2,-75,26,-96,26,-182);
 for(let i=-1;i<=1;i++)box(c,'#bd8360',i*25-5,-192,10,10);
 c.save();c.translate(0,-132);ring(c,gold,1.5,23);ring(c,'#e59271',.9,19);
 for(let i=0;i<24;i++){c.rotate(tau/24);line(c,gold,1,0,22,0,i%3?24:27)}
 c.restore();crest(c,0,-132,.84);glint(c,0,-96,6);
 c.font='8px monospace';c.fillStyle=gold;c.fillText('01 / 00',-17,-169)
}
function pavilion(c){
 // A silk awning with a pair of brass lamp chains and a table of tiny folios.
 for(const side of [-1,1]){
  line(c,'#ab7e5e',1.6,92*side,-142,163*side,7);
  line(c,'#483240',6,160*side,-14,166*side,9)
 }
 box(c,'#231329',-100,-135,200,132);box(c,'#120e20',-80,-120,160,119);
 for(let i=0;i<10;i++){
  const side=i<5?-1:1,x=side*(88-i%5*7);
  poly(c,['#763654','#4a2042','#612745','#391736','#4d183b'][i%5],x,-132,x+side*25,-133,side*(93+i%5*5),-2,x,-6)
 }
 for(const x of [-99,99]){
  box(c,brown,x-6,-146,12,146);box(c,gold,x-5,-146,2,136);
  for(const y of [-116,-105,-36,-15])box(c,'#c49368',x-11,y,22,4);
  plinth(c,x,0,16,11)
 }
 for(let s=-1;s<=1;s+=2){
  line(c,'#784335',3,s*66,-136,s*87,-62,s*101,-62);
  for(let n=0;n<3;n++)line(c,gold,1.3,s*86,-63+n*3,s*106,-63+n*3)
 }
 line(c,'#be8854',4,0,-206,0,-266);
 poly(c,'#84274e',0,-263,35,-266,68,-258,42,-254,63,-244,27,-250,0,-245);
 line(c,gold,1,1,-263,35,-266,68,-258);oval(c,gold,0,-267,4);
 const hem=[-135,-144,-151,-153,-157,-155,-151,-144,-135];
 for(let i=0;i<8;i++){
  const x=i*33-132,y=hem[i],next=hem[i+1];
  poly(c,['#3d1736','#883257','#49193a','#ad4961','#6b2646','#92304e','#421a32','#6c2542'][i],0,-242,x,y,x+33,next);
  line(c,'#d59462',1,0,-242,x,y);
  poly(c,'#50204a',x,y,x+33,next,x+30,next+19,x+16,y+29,x,y+16);
  line(c,gold,1.5,x,y+15,x+16,y+29,x+31,next+18,x+33,next);
  oval(c,gold,x+16,y+30,2.4);glint(c,x+16,y+14,4)
 }
 line(c,gold,3,-132,-135,0,-159,132,-135);
 poly(c,brown,0,-251,-16,-213,16,-213);poly(c,lemon,0,-251,-16,-213,-4,-213);
 for(const x of [-60,60]){line(c,gold,1,x,-127,x,-96);box(c,brown,x-10,-98,20,27);box(c,'#ffb64b',x-7,-94,14,18);box(c,lemon,x-3,-94,6,18)}
 box(c,'#422a2e',-68,-41,136,36);
 for(let i=-5;i<=5;i++)line(c,'#251824',2,i*11,-38,i*11,-6);
 box(c,'#8e6241',-75,-46,150,9);box(c,gold,-73,-46,142,1.7);
 for(let i=0;i<10;i++){
  const x=-55+(i%3)*16,y=-51-i*4;
  box(c,['#85443b','#614161','#796444'][i%3],x,y,34,4);box(c,'#cbab76',x+2,y,30,1)
 }
 for(const x of [30,39,47]){box(c,'#e4b47d',x,-61,5,14);glint(c,x+2,-65,3)}
 crest(c,4,-23,.63)
}
function ancient(c){
 for(let side of [-1,1]){
  const x=side*156;
  plinth(c,x,0,36,16);plinth(c,x,-16,28,18);
  for(let i=0;i<6;i++)plinth(c,x+(i%2),-35-i*29,23,26)
 }
 for(let i=0;i<11;i++){
  if(i===3||i===4||i===8)continue;
  const a=-PI+i*PI/11,b=a+PI/11-.016,rx=149,ry=139;
  poly(c,i%2?'#464055':'#332f44',rx*cos(a),ry*sin(a)-177,(rx+35)*cos(a),(ry+34)*sin(a)-177,(rx+35)*cos(b),(ry+34)*sin(b)-177,rx*cos(b),ry*sin(b)-177);
  line(c,gold,1.5,rx*cos(a),ry*sin(a)-177,rx*cos(b),ry*sin(b)-177);
  glint(c,165*cos((a+b)/2),154*sin((a+b)/2)-177,4)
 }
 for(const [w,y,h] of [[120,-4,17],[99,-21,16],[78,-37,25],[42,-62,21]])plinth(c,0,y,w,h);
 for(let i=0;i<36;i++){
  const a=i/35*PI;
  line(c,i%2?brown:gold,2,cos(a)*83,-102+sin(a)*39,cos(a)*88,-108+sin(a)*41)
 }
 crest(c,-8,-49,.91)
}
// The ruined school bell, remembered by Nava.
function belfry(c){
 plinth(c,0,-1,127,13);plinth(c,0,-15,112,19);
 for(const side of [-1,1]){
  const x=side*85;
  plinth(c,x,-35,27,17);plinth(c,x,-53,22,44);
  box(c,'#472938',x-11,-229,22,129);
  box(c,'#8a5250',x-11,-229,5,129);
  for(const y of [-216,-188,-122,-100]){
   box(c,brown,x-17,y,34,8);box(c,gold,x-16,y,33,1.3);
   oval(c,gold,x,y+4,2)
  }
  line(c,brown,9,x,-170,0,-247);
  line(c,'#ed9967',2,x+side*2,-167,0,-242);
  line(c,brown,2,x,-118,0,-83);line(c,brown,2,x,-101,0,-66)
 }
 for(let i=0;i<5;i++){
  const y=-239-22*i;
  const w=143-i*21;
  poly(c,'#191a33',-w,y-8,0,y-54,w,y-8,w-5,y,0,y-21,-w+5,y);
  line(c,'#836657',2,-w,y,0,y-21,w,y);
  for(let k=-w+4;k<w;k+=12)line(c,'#3f375a',2,k,y-5-(1-abs(k/w))*22,k*.85,y-23-(1-abs(k/w))*17)
 }
 line(c,gold,2,0,-376,0,-343);glint(c,0,-369,8);
 plinth(c,0,-222,110,15);crest(c,0,-255,1.3);
 for(let i=-1;i<=1;i++)line(c,gold,3,i*6,-221,i*6,-199)
}
function pillar(c){
 for(const [w,y,h] of [[26,0,12],[20,-12,10],[13,-22,37],[17,-59,6],[24,-65,7]])plinth(c,0,y,w,h);
 poly(c,'#6c3647',-28,-87,-18,-71,18,-71,28,-87);
 line(c,gold,3,-28,-87,28,-87);crest(c,0,-40,.5)
}
function armillary(c,t,light){
 c.save();c.translate(0,-195+sin(t*.88)*6);
 light(c,0,0,215,'#d6683377');
 c.save();c.rotate(-.07*t);
 ring(c,'#e69049',2,100);ring(c,lemon,1,104);
 for(let i=0;i<60;i++){
  c.rotate(tau/60);
  if(i%5===0){
   poly(c,'#b67e43',-6,106,0,132,6,106,0,88);line(c,lemon,1.3,0,94,0,130)
  }else line(c,gold,1,0,99,0,109)
 }
 c.restore();
 for(let i=-1;i<=1;i++){
  c.save();c.rotate(i*.82+t*.13);
  const x=38+25*sin(t*.61+i*2.7),v=t*.7+i*2;
  ring(c,brown,4,x,85);ring(c,lemon,1.2,x,85);
  oval(c,lemon,x*cos(v),85*sin(v),5);light(c,x*cos(v),85*sin(v),26,'#ffd688b0');
  c.restore()
 }
 light(c,0,0,74,'#ffb626df');oval(c,'#fff6b8',1,-2,32);oval(c,'#1f142b',-3,-2,31);
 crest(c,-3,-1,1.1);glint(c,32,1,14);
 c.restore()
}
const relics=[
 // A threshold, the silk camp, the court, the return beacon.
 [-143,-102,'standard',.91],[161,-88,'standard',.91],[400,-22,'pillar',.95],
 [585,225,'pillar',.9],[855,-55,'standard',.91],[1160,111,'pillar',.87],
 [1337,-314,'pavilion',1],[1523,-291,'standard',.8],[1680,-89,'pillar',.92],
 [1860,-460,'standard',.95],[2080,-226,'pillar',.82],[2220,-598,'pillar',1],
 [2440,-375,'standard',.88],[2490,-874,'pillar',1],
 [2910,-1090,'ancient',1],[3037,-656,'pillar',.91],[3160,-1084,'standard',.9],
 [3350,-1002,'standard',1],[3350,-784,'pillar',.89],[2580,-1358,'standard',1.05],
 [2150,-1480,'pillar',1.1],[1930,-1145,'pillar',.88],[1513,-1465,'belfry',.92],
 [1320,-1410,'standard',.98],[1120,-1023,'pillar',.9],[900,-1355,'standard',1.05],
 [680,-1097,'pillar',.92],[585,-1475,'standard',.92]
];
const forms={
 belfry:[328,412,112,belfry],standard:[150,302,24,standard],pavilion:[372,324,103,pavilion],ancient:[414,438,107,ancient],pillar:[101,185,23,pillar]
};
export function makeSunroad({light,canvas,random,route}){
 const guide=route(way),westPath=route(westTrail);
 // After the trial the high bank goes straight to the cabin. Don't send
 // a survivor around the entire lake for a second time.
 const high=[[-1550,-1470],[-1290,-1545],[-1020,-1510],[-775,-1610],[-525,-1580],[-286,-1480],[-38,-1480],[106,-1540],[239,-1551],[400,-1655],[440,-1758]];
 const home=route([...westTrail.slice(11).reverse(),...high]);
 const branches=guide.segments.concat(westPath.segments,route(high.slice(0,-2)).segments,route(bend).segments);
 // Index nearby path segments once. The ground sampler runs at 5-unit intervals.
 const cells=new Map();
 for(const seg of branches){
  const [x,y,dx,dy]=seg;
  for(let i=floor((min(y,y+dy)-200)/200);i<=floor((max(y,y+dy)+200)/200);i++){
   for(let j=floor((min(x,x+dx)-200)/256);j<=floor((max(x,x+dx)+200)/256);j++){
    const key=i*64+j;
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(seg)
   }
  }
 }
 function distance(x,y){
  if(x< -4510||x>3400)return Infinity;
  const nearby=cells.get(floor(y/200)*64+floor(x/256));if(!nearby)return x>2730&&x<3340?abs(y+901):Infinity;
  let d=1e8;
  for(let i=0;i<nearby.length;i++){
   const s=nearby[i],xx=x-s[0],yy=y-s[1];
   const u=min(1,max(0,(xx*s[2]+yy*s[3])*s[4]));
   d=min(d,(xx-u*s[2])**2+(yy-u*s[3])**2)
  }
  if(x>2730&&x<3340)d=min(d,(y+901)**2);
  return sqrt(d)
 }
 function clear(x,y,kind,s){
  const tree=kind==='tree';
  if(distance(x,y)<(x< -1760?(tree?134:80+41*s):160)||tree&&(distance(x,y-185*s)<125||distance(x,y-358*s)<76))return true;
  for(const [a,b,index,size] of relics){
   const radius=forms[index][2]*size;
   if(abs(x-a)<radius+(tree?89:57)&&y>b-radius*.7&&y<b+(tree?s*397:74))return true
  }
  return courts.some(([a,b,r])=>hypot(a-x,1.45*(b-y+(tree?168*s:0)))<r+(tree?148:32))
 }
 function populate(add,obstacles){
  const r=random(847);
  // Broken scree at the last two turns. Keep the open middle walkable.
  const gravel=random(2603);
  for(const [a,b,size,n] of [[-2025,-1484,.4,3],[-2200,-1812,.68,5],[-2400,-1520,.32,2],[-2705,-1820,.45,4],[-2870,-1580,.73,3],[-3250,-2075,.38,3]]){
   for(let i=0;i<n;i++){
    const x=a+(gravel()-.5)*149,y=b+(gravel()-.5)*47;
    const s=i===0?size:gravel()*.3+.12;
    add(x,y,'rock',s,6+floor(gravel()*3),38*s)
   }
  }
  for(let i=29;i<49;i++)for(let j=0;j<33;j++){
   const x=i*151-1860+r()*119,y=j*137-2810+r()*115;
   if(x<3450&&y<560&&r()>.39)continue;
   const s=.62+r()*.64;add(x,y,'tree',s,floor(r()*6),14+s*11)
  }
  for(let i=0;i<138;i++){
   const x=1560+r()*2050,y=r()*2840-2230,s=.25+.74*r();
   add(x,y,'rock',s,6+floor(r()*3),13+41*s)
  }
  for(const [x,y,index,s] of relics){
   add(x,y,'royal',s,index,forms[index][2]*s);
   if(index==='ancient')for(const dir of [-1,1])obstacles.push({x:x+dir*156,y,r:32})
  }
 }
 const cache=new Map();
 function sprite(name){
  const ready=cache.get(name);
  if(ready&&!ready.discarded)return ready;
  const [w,h,,paint]=forms[name],img=canvas(w,h),c=img.getContext('2d',{willReadFrequently:true});
  c.translate(floor(w/2),h-25);
  paint(c);
  // Pick up a little of the same scattered type as the trees and cabin.
  c.globalCompositeOperation='source-atop';c.font='bold 8px monospace';
  const r=random(w);
  for(let i=0;i<w*h/50;i++){
   c.fillStyle=r()<.45?'#ffe9be35':'#08081747';c.fillText('01*+:/|#'[i%8],r()*w-w/2,24-h*r())
  }
  cache.set(name,img);return img
 }
 function draw(c,t,o,hero){
  const {x,y,index,s}=o;
  const img=sprite(index);
  const occludes=hero.y<y&&y-hero.y<s*(img.height-32)&&abs(x-hero.x)<img.width*s*.42+8;
  o.alpha+=.2*((occludes?.2:1)-o.alpha);
  c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=o.alpha;
  light(c,0,0,forms[index][2]*1.7,'#040313de',.32);
  c.drawImage(img,-floor(img.width/2),25-img.height);
  if(index==='ancient')armillary(c,t,light);
  if(index==='belfry'){
   c.save();c.translate(0,-201);c.rotate(.115*sin(1.7*t));
   const bronze=c.createLinearGradient(-55,0,55,0);
   ['#6c322b','#d59248','#fcdc8a','#9d5234','#562838','#b57444'].forEach((a,i)=>bronze.addColorStop(i/5,a));
   poly(c,bronze,-7,0,-29,11,-37,25,-40,64,-55,74,-57,84,57,84,55,74,40,64,37,25,29,11,7,0);
   for(const [y,w] of [[13,30],[20,33],[62,40],[70,48],[76,54]])line(c,gold,2,-w,y,w,y);
   oval(c,dark,0,84,57,7);oval(c,bronze,0,86,10,12);crest(c,0,43,.76);
   light(c,0,74,107,'#ffc25282');c.restore()
  }
  if(index==='pavilion'){
   for(const a of [-60,60])light(c,a,-84,75+sin(t*3)*4,'#ff9132bf');
   light(c,5,-60,80,'#f8784499')
  }
  if(index==='pillar'){
   light(c,0,-94,124,'#ff7c247e');
   light(c,0,-94,44,'#ffa833bd');
   for(let j=0;j<9;j++){
    const u=(t*1.1+j*.292)%1,v=(15-14*u)*sin(j*3.6+u*1.7);
    poly(c,j%3===0?lemon:'#ffa01cbb',v-6,-88,v+sin(t*4+j)*5,-99-u*38,v+6,-88)
   }
  }
  if(index==='standard'){
   light(c,0,-132,78,'#f098344d');glint(c,0,-222,5+2*cos(t*4+x));
  }
  c.restore()
 }
 // Paving is pre-baked in the forest tile cache. Cut and offset each slab
 // from a repeatable world-space seed, so seams survive tile eviction.
 const paving=[];
 for(const [i,[x,y,dx,dy]] of branches.entries()){
  const n=Math.max(2,Math.round(hypot(dx,dy)/34)),r=random(101+i);
  for(let j=0;j<n;j++)paving.push([x+dx*(j+.5)/n,y+dy*(j+.5)/n,Math.atan2(dy,dx),r()*3000|0])
 }
 function tile(c,sx,sy,b){
  c.save();c.translate(-sx,-sy);
  for(const [x,y,ang,seed] of paving){
   const margin=x< -1490?157:76;
   if(x<sx-margin||x>sx+b+margin||y<sy-margin||y>sy+b+margin)continue;
   const r=random(seed);
   c.save();c.translate(x,y);
   if(x< -1490){
    const tilt=ang+(ang<0?PI:-PI);
    c.rotate(tilt);
    undergrowth(c,r,light,x,y,tilt);
    if(x< -1855){c.restore();continue}
    c.globalAlpha=(x+1855)/365;
    c.rotate(ang-tilt)
   }else c.rotate(ang)
   for(let i=-2;i<=2;i++){
    if(i&&r()<.32)continue;
    const v=i*27+3*r(),w=11+4*r(),h=7+6*r();
    poly(c,(x< -145?['#48897965','#5dab9f4a','#7c918b62']:['#66537549','#78534a66','#a87c533f'])[floor(r()*3)],-w,v-h+2,w-5,v-h,w,v-h+6,w-1,v+h,-w+2,v+h-2);
    line(c,'#ffcb7a61',1,-w,v-h+2,w-5,v-h)
   }
   for(const side of [-1,1]){
    const v=side*(60+6*r());line(c,x< -145?'#69c99a55':'#fec66685',1,-10,v,11,v);
    glint(c,14,v,1+r()*2,x< -145?'#a2edc5bb':'#fec679cc')
   }
   c.restore()
  }
  for(const [x,y,r] of courts){
   if(x+r<sx||x-r>sx+b||y+r*.6<sy||y-r*.6>sy+b)continue;
   c.save();c.translate(x,y);c.scale(1,.55);
   light(c,0,0,r,'#99512994');
   for(const k of [.52,.75,.77,.94,1])ring(c,k===.77?'#ffe8ae99':'#e6934277',1.8,r*k);
   c.font='bold 12px monospace';c.textAlign='center';c.fillStyle='#ffefa3ba';
   for(let j=0;j<96;j++){
    c.rotate(tau/96);
    if(!(j%8))poly(c,'#ffbb6d99',0,r,-6,r*.92,0,r*.73,6,r*.92);
    else if(j%2)c.fillText('01100110'[j%8],0,r*.89);
    else line(c,gold,1,0,r*.93,0,r*.97)
   }
   c.restore()
  }
  c.restore()
 }
 const motes=westTrail.concat(bend.slice(1));
 let glow;
 function warmLights(){
  if(!glow||glow.discarded){
   glow=canvas(162,68);
   const g=glow.getContext('2d',{willReadFrequently:true});
   light(g,81,13,80,'#8ccde821',.16);
   light(g,81,32,80,'#9bc8ff14',.07);
   light(g,14,53,14,'#19ffa768')
  }
 }
 function haze(c,x,y,drift){
  c.drawImage(glow,0,0,162,26,x+drift-207,y-164+sin(x*.012)*57,414,108);
  c.drawImage(glow,0,26,162,12,x-drift-149,y+60-cos(x*.016)*32,298,54)
 }
 function floorEffects(c,t,{left,right,top,bottom}){
  c.save();
  warmLights();
  for(let i=1;i<motes.length;i++){
   const [x,y]=motes[i];if(x<left-260||x>right+260||y<top-150||y>bottom+225)continue;
   if(x< -1700){
    // Cold mist slides low across the tree roots near the ravine.
    const drift=sin(t*.39+i*7)*52;
    haze(c,x,y,drift)
   }
   for(let n=0;n<(x< -1450?4:6);n++){
    const a=x+sin(i+n*4)*96,b=y-58+cos(n*7+i)*40+sin(t*1.8+i+n)*11;
    glint(c,a,b,2.2+sin(t+n),'#abffe0');
    c.drawImage(glow,0,39,28,28,a-14,b-14,28,28)
   }
  }
  for(const [x,y,r] of courts){
   if(x+r<left||x-r>right||y+r*.62<top||y-r>bottom)continue;
   light(c,x,y,.81*r,'#ffac3125',.61);
   for(let i=0;i<44;i++){
    const u=(i*.397+t*.227)%1,ang=i*1.324+t*.08;
    const a=x+r*cos(ang)*(.72+.14*cos(i)),b=y+r*.46*sin(ang)-75*u;
    c.globalAlpha=sin(u*PI)*.91;
    glint(c,a,b,1.4+1.6*cos(i)*cos(i),i%4?gold:lemon);
    if(i%4===0)light(c,a,b,17,'#ff963398')
   }
   c.globalAlpha=1
  }
  c.restore()
 }
 return {guide,westPath,home,clear,populate,distance,draw,warm:sprite,tile,floor:floorEffects}
}
