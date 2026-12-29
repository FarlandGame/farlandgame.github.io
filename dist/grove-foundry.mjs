// Below the old bridge. The rear wall and the two sizes of flywheel are
// painted once, in world units. Nothing here samples the main game canvas.
import {haze} from './grove-ravine.mjs';
const {PI,sin,cos,floor,max,min,exp}=Math,turn=2*PI;
const rand=n=>{const a=sin(n*78.31+832)*5751.73;return a-floor(a)};
function wash(c,x,y,X,Y,...inks){
 const f=c.createLinearGradient(x,y,X,Y);
 inks.forEach((ink,i)=>f.addColorStop(i/(inks.length-1),ink));
 return f
}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(c,col,w,...p){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.stroke()
}
function arc(c,col,r,w,a=0,b=turn){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,a,b);c.stroke()
}
function rivet(c,x,y,d=1){
 c.fillStyle='#060717';c.beginPath();c.arc(x,y,d*1.3,0,turn);c.fill();
 c.fillStyle='#58464b';c.beginPath();c.arc(x,y-.15*d,d*.9,0,turn);c.fill();
 rect(c,'#bc9677',x-.48*d,y-.8*d,d*.83,d*.47)
}
const stamps=new Map();
function stamp(art,w,h,origin,scale){
 let tile=stamps.get(art);
 if(tile)return tile;
 tile=document.createElement('canvas');
 tile.width=w*scale;tile.height=h*scale;
 tile.addEventListener('contextlost',()=>stamps.delete(art),{once:true});
 const b=tile.getContext('2d',{willReadFrequently:true});
 b.scale(scale,scale);b.translate(w/2,origin);b.lineJoin='round';
 art(b);stamps.set(art,tile);return tile
}
function scratches(c,x,y,w,h,count){
 for(let i=1;i<=count;i++){
  const u=x+w*rand(i+7),v=y+h*rand(i-57);
  rect(c,i%7?'#09091873':'#d9cdbe50',u,v,.33+rand(54+i),.46+rand(37+i)**4*3.6);
  if(i%41===0)line(c,'#adaeb534',.44,u,v,u+4,v-4,u+5,v-4,u+7,v-6)
 }
}
// Bundled high pressure lines; broken glints against worn copper.
function conduit(c,d,...points){
 for(const [k,ink,off] of [[1.3,'#0b0d19',.04],[1,'#241f2d',0],[.74,'#563c39',-.09],[.36,'#7b5750',-.16],[.1,'#b59583',-.26],[.12,'#2e2028',.16]]){
  c.save();c.translate(d*off,d*off);
  line(c,ink,k*d,...points);c.restore()
 }
}
function linework(c,side){
 c.save();c.scale(side,1);
 const pipeBand=wash(c,77,0,113,0,'#161523','#655254','#282235','#513e3e','#151629');
 for(let i=0;i<3;i++){
  const x=77+i*12,y=-199-6*i-side*19;
  conduit(c,[6,9,4][i],x,-364,x,y,x+12,y+12,x+28,y+12,x+42,y+26,x+42,4)
 }
 for(const y of [-289,-246]){
  rect(c,'#080d1c',71,y,38,8);
  rect(c,pipeBand,71,y+.8,38,5);line(c,'#938da380',.6,71,y+.8,108,y+.8);
  for(const x of [74,86,101])rivet(c,x,y+3,.85)
 }
 const steel=wash(c,162,0,207,0,'#070b18','#3b4256','#101421','#292c40','#0c0e19');
 for(const x of [180,267]){
  rect(c,steel,x,-364,33,372);
  for(const u of [x,x+29]){
   rect(c,'#070d1c',u,-364,4,370);
   rect(c,'#59708a',u,-364,.75,370);
   for(let j=-293;j<-96;j+=21)rivet(c,u+2,j,1)
  }
  line(c,'#050817',6,x-45,-308,x,-240,x+69,-269);
  line(c,'#404859',.8,x-45,-312,x,-244,x+69,-273)
 }
 conduit(c,13,309,-355,309,-269,295,-255,246,-255,224,-233,224,4);
 for(const x of [254,283]){
  rect(c,'#090915',x,-265,6,21);line(c,'#785650',2,x+1,-265,x+1,-244)
 }
 // Hot slits behind the wheel spokes.
 for(let i=0;i<7;i++){
  const x=135+i*12;
  rect(c,'#100c18',x,-191,7,126);
  rect(c,wash(c,0,-190,0,-89,'#3a2630','#934426','#cd6527','#682120'),x+1,-188,4,115)
 }
 for(let y=-185;y<-100;y+=24)rect(c,'#19131e',134,y,80,4);
 haze(c,158,-100,101,161,'#eb602f49');
 // Cast-iron stanchions tying the shaft bearings to the masonry.
 for(const [x,y] of [[164,-119],[258,-159]]){
  line(c,'#080a15',13,x-58,y+114,x,y,x+52,y+118);
  line(c,'#49383d',8,x-58,y+114,x,y,x+52,y+118);
  line(c,'#251e2c',4,x-58,y+114,x,y,x+52,y+118);
  line(c,'#b17f61',.56,x-64,y+114,x-4,y,x+48,y+118)
 }
 // The feed cable droops towards a set of three ageing couplings.
 c.beginPath();c.moveTo(118,-182);c.bezierCurveTo(89,-194,80,-139,64,-166);c.quadraticCurveTo(55,-186,91,-219,82,-305);
 c.strokeStyle='#0a0917';c.lineWidth=side===1?1.4:2.1;c.stroke();
 for(let j=0;j<3;j++){
  const x=117-j*5,y=-184+side*19+4*j;
  line(c,'#161120',4,x,y,x+7,y+7);
  line(c,'#966b5a',.93,x,y+1,x+6,y+7)
 }
 c.restore()
}
function boiler(c){
 // A soot-stained firebox with recessed ribs and hot, hand-worn keyways.
 c.save();c.translate(0,-19);
 const iron=wash(c,-100,-115,15,3,'#687186','#272537','#211c2b','#695051');
 arc(c,'#080919',88,39);arc(c,iron,89,31);
 for(const [r,color,w] of [[104,'#7888a2',1.3],[100,'#120e1a',3],[97,'#795555',1.5],[91,'#110e1a',9],[86,'#9a6348',1],[83,'#231422',2],[78,'#9f5c44',1],[75,'#eb8848',1.3]]){
  arc(c,color,r,w)
 }
 for(let i=-6;i<=6;i++){
  c.save();c.rotate(i*PI/12);
  line(c,'#0d0e1d',1.3,0,-105,0,-99,1,-96,1,-76);
  line(c,'#816667',.55,1,-105,1,-99,2,-96,2,-76);
  for(const x of [-5,5])rivet(c,x,-80,1.37);
  c.rotate(PI/24);
  const light=i%3?'#e8904d':'#99593e';
  const bits=[1,0,0,1,1,0,1];
  for(let j=-1;j<2;j++){
   const u=j*5;
   if(bits[(i*3+j+22)%7])line(c,light,.79,u-1,-92.1,u+.2,-93.1,u+.2,-89,u+1.17,-89);
   else line(c,light,.71,u-1,-93,u+1,-93,u+1,-89,u-1,-89,u-1,-93)
  }
  c.restore()
 }
 c.beginPath();c.arc(0,0,73,0,turn);c.clip();
 rect(c,wash(c,0,-73,0,26,'#231324','#6b2d2b','#be4f22','#ffad42','#f8c975'),-76,-73,152,103);
 for(let i=0;i<175;i++){
  const x=rand(i)*150-75,y=rand(i+87)*81-70;
  rect(c,i%7?'#591d293f':'#f9b26265',x,y,2+rand(i-5)*13,.85+rand(i+31)*2)
 }
 for(let i=-5;i<=5;i++){
  const x=i*13-5;
  rect(c,wash(c,x,0,x+10,0,'#a6492b','#39202a','#28192a','#221928','#93452b'),x,-77,10,105);
  line(c,'#e48645',.53,x+9.8,-39,x+9.8,16)
 }
 for(const y of [-48,-26]){
  rect(c,'#1d1220',-73,y,146,5);rect(c,'#b26343',-70,y+4,140,.75);
  for(let x=-52;x<=52;x+=13)rivet(c,x,y+2,.97)
 }
 haze(c,0,-7,91,86,'#ff9b4b83');
 c.restore()
}
function engine(c){
 rect(c,wash(c,0,-360,0,-65,'#11182780','#222637','#070c1a','#0f0d1a'),-336,-360,672,364);
 haze(c,-60,-290,218,125,'#52729272');
 // A high maintenance ledge crossing the shaft; winding cables at unequal heights.
 for(let j=0;j<5;j++){
  c.beginPath();c.moveTo(-310,-359+20*j);
  c.bezierCurveTo(-160,-195+42*j,41,-350+62*j,314,-321-17*j);
  c.strokeStyle='#111221';c.lineWidth=.94+(j%3)*.74;c.stroke()
 }
 for(const x of [-196,60,211]){
  line(c,'#090e1c',1.6,x,-249,x,-223);
  line(c,'#2b1e25',6.4,x,-227,x,-217);
  line(c,'#db824d',2.5,x,-224,x,-218);
  haze(c,x,-221,23,27,'#ff903586')
 }
 for(let x=-335;x<=335;x+=37){
  line(c,'#080c18',1.6,x,-263,x,-241,x+15,-222,x+37,-239)
 }
 for(let y of [-264,-255,-245,-240]){
  rect(c,'#0e121f',-336,y,672,y<-245?1.1:4.5);rect(c,'#525568',-336,y,672,.54)
 }
 for(const d of [1,-1])linework(c,d);
 haze(c,0,-176,203,138,'#34304885');
 boiler(c);
 haze(c,0,-29,157,132,'#d965304a');
 scratches(c,-310,-318,620,321,2400);
 c.globalCompositeOperation='destination-in';
 rect(c,wash(c,0,-358,0,-235,'#0000','#0008','#000'),-336,-360,672,365);
 rect(c,wash(c,-333,0,333,0,'#0000','#000','#000','#000','#000','#000','#000','#000','#0000'),-336,-360,672,365);
 c.globalCompositeOperation='source-over'
}
function flywheel(c,r,n){
 const edge=r-2.5;
 const steel=wash(c,-r,-r,r*.5,r,'#6b7790','#282939','#372630','#1d2133','#51556a');
 for(let i=0;i<n;i++){
  c.save();c.rotate(turn*i/n);
  line(c,'#080a16',9.5,0,-edge+3,0,-r-3);
  line(c,'#2b2837',6.8,0,-edge+3,0,-r-2);
  line(c,'#626076',.8,-3.4,-edge,-3.1,-r-3,2.4,-r-3);
  if(i%3===0){
   line(c,'#090d1b',r*.225,0,0,0,-r+7);
   line(c,'#3f3640',r*.161,0,0,0,-r+7);
   line(c,'#69545a',.83,-r*.061,0,-r*.061,-r+10);
   line(c,'#1b1623',r*.067,0,0,0,-r+8)
  }
  c.restore()
 }
 arc(c,'#0a0b19',edge-5,15);arc(c,steel,edge-5,11);
 arc(c,'#7b5a53',edge-1,.8);arc(c,'#8d6f65',edge-10,1.1);
 for(let i=0;i<n/3;i++){
  c.save();c.rotate(turn*i*3/n);
  rivet(c,0,-edge+5,1.5);c.restore()
 }
 arc(c,'#090a13',r*.17,r*.34);arc(c,steel,r*.2,r*.19);
 arc(c,'#806356',r*.26,1);arc(c,'#80665a',r*.12,.8);
 line(c,'#181625',r*.11,-.12*r,-.18*r,-.09*r,-.15*r);
 c.globalCompositeOperation='source-atop';
 scratches(c,-r,-r,r*2,r*2,395);
 c.globalCompositeOperation='source-over'
}
const gear=c=>flywheel(c,68,24),pinion=c=>flywheel(c,34,12);
const wall=()=>stamp(engine,672,364,360,1.5);
const wheel=()=>stamp(gear,154,154,77,2);
const driver=()=>stamp(pinion,86,86,43,2);
export function warmFoundry(){
 wall();wheel();driver()
}
export function foundry(c,half,time,impact,reduced){
 c.save();
 // Sample the baked wall as pixel art; filter only the rotating edges.
 c.imageSmoothingEnabled=false;
 c.drawImage(wall(),-336,-360,672,364);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
 const clock=reduced?0:time;
 // Matched tooth pitch. The sudden stop at lock makes the train kick back.
 const kick=max(0,impact);
 const phase=reduced?0:.34*min(impact,0)+.35*max(-.42,min(impact,0))+.036*exp(-kick*10)*sin(43*kick)-.25*max(0,min(.8,impact-.55));
 const skew=-.40;
 for(const d of [-1,1]){
  c.save();c.scale(d,1);c.translate(164,-119);
  const twist=phase+.18*d;
  c.save();c.rotate(twist);c.drawImage(wheel(),-77,-77,154,154);c.restore();
  if(half>209){
   c.save();c.translate(102*cos(skew),102*sin(skew));c.rotate(3*skew-2*twist+PI/12);
   c.drawImage(driver(),-43,-43,86,86);c.restore()
  }
  c.restore()
 }
 const pulse=.71+.11*sin(clock*13)+.08*sin(clock*21);
 c.save();c.globalAlpha*=pulse;
 haze(c,0,-14,144,106,'#ff873944');
 haze(c,0,-12,84,56,'#ffc36f76');
 c.restore();
 const alpha=c.globalAlpha;
 c.font='5px monospace';
 for(let j=0;j<(reduced?12:36);j++){
  const v=(rand(j+17)+(.36+.28*rand(j-7))*clock)%1;
  c.globalAlpha=alpha*min(1,(1-v)*5);
  const x=rand(j+126)*178-89+sin(j+5*v)*8,y=-12-(60+rand(j+51)*97)*v;
  c.fillStyle=j%4?'#f89f5a8c':'#ffd188b3';
  if(j%7)c.fillRect(x,y,.5+.61*sin(PI*v),1+v);
  else c.fillText(j%2?'0':'1',x,y)
 }
 c.restore()
}
