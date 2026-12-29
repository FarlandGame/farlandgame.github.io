// Amethyst blood on the west forge. All particles and drips are functions of
// the same strike clock. No persistent state to reset on a second fall.
import {opening,recoil,ease,rand,strip,plate,dot,thread} from './grove-press.mjs';
import {haze} from './grove-ravine.mjs';
const {PI,sin,cos,min,max,atan2}=Math;
const dark='#2c0448',ink='#7408ae',violet='#9822de',glint='#ecafff';

function bead(c,x,y,r,len,angle=0){
 if(r<.85){
  c.fillStyle=r<.45?'#d683ff':'#b634ee';
  c.beginPath();c.ellipse(x,y,len,r,angle,0,2*PI);c.fill();return
 }
 c.fillStyle=dark;
 c.beginPath();c.ellipse(x,y,len+.29,r+.28,angle,0,2*PI);c.fill();
 c.fillStyle=r>1.3?ink:violet;
 c.beginPath();c.ellipse(x,y-.2,len,r,angle,0,2*PI);c.fill();
 if(r>1.3){
  c.fillStyle='#be54ff';c.beginPath();c.ellipse(x-.12*r,y-.44*r,len*.73,r*.49,angle,0,2*PI);c.fill()
 }
 if(r>1)dot(c,glint,x-.29*r,y-.45*r,.24*r)
}
// Asymmetric deposits stay in the dies' local coordinates as they retract.
function stain(side){
 return plate('stain'+side,68,106,3,b=>{
  b.translate(0,105);
  const left=side<0;
  b.fillStyle=strip(b,0,-77,13,-15,'#6412aaeb','#b83bf7f2','#7b10cbee','#50057ad6');
  b.beginPath();b.moveTo(0,-6);
  if(left){
   b.bezierCurveTo(6,-4,4,-22,12,-21);
   b.bezierCurveTo(15,-21,19,-15,24,-19);
   b.bezierCurveTo(31,-24,39,-18,46,-21);
   b.bezierCurveTo(37,-21,15,-29,21,-35);
   b.bezierCurveTo(26,-42,34,-38,42,-46);
   b.bezierCurveTo(20,-36,13,-47,30,-63);
   b.bezierCurveTo(18,-57,14,-44,9,-61);
   b.bezierCurveTo(7,-69,12,-74,13,-84);
   b.bezierCurveTo(8,-75,5,-57,0,-72)
  }else{
   b.bezierCurveTo(8,-9,2,-20,14,-15);
   b.bezierCurveTo(20,-12,18,-24,27,-22);
   b.bezierCurveTo(36,-19,44,-24,51,-29);
   b.bezierCurveTo(37,-23,16,-23,19,-30);
   b.bezierCurveTo(24,-40,41,-32,50,-44);
   b.bezierCurveTo(35,-36,21,-43,9,-40);
   b.bezierCurveTo(5,-45,10,-52,18,-57);
   b.bezierCurveTo(32,-65,27,-67,37,-76);
   b.bezierCurveTo(17,-61,9,-55,5,-62);
   b.bezierCurveTo(2,-70,5,-84,0,-91)
  }
  b.closePath();b.fill();
  // Highlight the upper menisci and collect fluid at the bevels.
  b.lineCap='round';
  for(const y of [-62,-41,-21]){
   const w=8+rand(y*side)*12;
   thread(b,'#42026f97',1.3,0,y,w*.64,y,w,y-1);
   thread(b,'#f6adffbd',.53,1,y-.92,w*.6,y-.8)
  }
  for(let i=0;i<91;i++){
   const s=i+239*side,x=2+rand(s)**2*59,y=-12-rand(s+8)*(89-x*.49);
   const size=.25+rand(s+92)**4*1.58;
   bead(b,x,y,size,size*(1+rand(s+1)*1.14),atan2(y+31,x))
  }
  b.beginPath();b.moveTo(1,-60);b.bezierCurveTo(4,-36,1,-40,15,-43);
  b.strokeStyle='#fdd5ffb9';b.lineWidth=.85;b.stroke()
 })
}
export const warmIchor=[()=>stain(-1),()=>stain(1)];

// A painted run with a rounded lip. When the bead falls the stain remains.
function run(c,x,y,length,w,dt,bend,free=false){
 if(dt<=0)return;
 const t=ease(dt),h=length*t,tip=x+bend*t;
 if(h<.4)return;
 c.beginPath();c.moveTo(x-w*1.46,y);
 c.bezierCurveTo(x+w*.39,y+4,tip-w,y+h*.68,tip-w*.74,y+h);
 c.quadraticCurveTo(tip,y+h+w,tip+w*.73,y+h);
 c.bezierCurveTo(tip-w*.26,y+h*.46,x+w*.73,y+2,x+w*1.82,y-.6);
 c.fillStyle=ink;c.fill();
 thread(c,'#d768ff',w*.43,x,y,tip-.24*w,y+h*.93);
 const v=free?max(0,dt-1):0;
 if(v<.58)bead(c,tip,y+h+198*v*v,w*.92,w*(1.19+2*v),1.54)
}

function onSteel(c,d,reduced,gap){
 const spread=ease((d+.045)/.165);
 for(let side of [-1,1]){
  const left=side<0;
  c.save();c.scale(side,1);c.translate(gap,recoil(d,reduced));
  c.globalAlpha=spread;
  // Wet edges advance out from the meeting line.
  c.save();c.translate(0,-28);c.scale(.14+.86*spread,.27+.73*spread);
  c.drawImage(stain(side),0,-77,68,106);c.restore();
  run(c,4,-23,22,1.7,(d-.06)/.53,side*.4,true);
  run(c,11,left?-26:-18,left?24:16,1.19,(d-.13)/.91,-.85,true);
  run(c,19,left?-24:-25,left?11:17,1.17,(d-.21)/.94,1.67);
  run(c,left?33:40,left?-22:-27,10,1.04,(d-.26)/.67,-.34);
  run(c,left?27:23,left?-59:-63,11,1.03,(d-.2)/.86,.4);
  c.restore()
 }
 // Threads stretch between the two edges and part at staggered intervals.
 if(d>.55&&d<.92){
  for(let i=0;i<4;i++){
   const phase=(d-.55)/(.16+.054*i);
   if(phase>=1)continue;
   const y=-16-i*12,dy=phase*phase*(29+i*1.8);
   c.beginPath();c.moveTo(-gap,y);c.quadraticCurveTo(gap*.32,y+dy,gap,y+5*sin(i));
   c.lineWidth=3.4*(1-phase)+.31;c.strokeStyle=violet;c.stroke();
   c.lineWidth=.47;c.strokeStyle=glint;c.stroke()
  }
 }
}
function spill(c,d){
 const wet=ease((d+.025)/.36);
 c.save();c.globalAlpha=wet;
 // A low irregular puddle interrupts the reflected orange line on the bed.
 c.save();c.scale(.04+wet*.96,1);
 c.beginPath();c.moveTo(-83,3);c.quadraticCurveTo(-58,1,-57,-1);
 c.lineTo(20,-2);c.quadraticCurveTo(42,1,74,2);
 c.quadraticCurveTo(54,5,39,4);c.bezierCurveTo(18,10,-5,2,-20,5);
 c.quadraticCurveTo(-36,9,-59,4);c.closePath();
 c.fillStyle=strip(c,0,-2,0,6,'#460574','#d050ff','#7d06c9','#400b63');c.fill();
 thread(c,'#f2b3ff',.79,-52,2,-31,1,-9,2,5,1);
 thread(c,'#f6c4ff',.69,12,2,38,2,48,3);c.restore();
 run(c,-28,4,16,2.25,(d-.21)/.6,1.35);
 run(c,-21,4,36,1.43,(d-.25)/1.08,-1.38,true);
 run(c,4,3,23,1.92,(d-.13)/.65,.82,true);
 run(c,10,3,9,.95,(d-.31)/.69,-.3);
 run(c,36,4,18,1.26,(d-.29)/.78,-.67,true);
 c.restore()
}

// The head of a jet is ballistic. Pull the tail along the same parabola
// until it necks off, leaving droplets rather than a straight radial line.
const jets=[
 [-365,265,5.6,0], [246,350,4.7,.012], [405,156,4.1,.02],
 [-178,452,3.8,.025], [-289,125,3.3,.016], [141,465,3.9,.052],
 [287,224,2.7,.068], [-402,196,2.8,.08], [-91,391,3.2,.038]
];
function spray(c,d,reduced){
 if(d>1.1)return;
 const n=reduced?4:jets.length;
 c.save();c.lineCap='round';
 for(let j=0;j<n;j++){
  const [vx,vy,w,start]=jets[j],t=d-start,tail=t-max(0,t-.14)**2*3;
  if(t<=0||t>.62)continue;
  const y0=-29-j%3*5,head=min(.095+.047*rand(j),max(0,tail))*(1-ease((t-.09)/.23));
  const width=w*(1-ease((t-.06)/.29));
  if(head>0&&width>.03){
   // Unequal spurs shear off broader sheets. Change the local width along
   // the tangent so the flow narrows in the middle before separating.
   const a=t-head,twist=sin(j*39+1.2);
   c.beginPath();
   for(const edge of [-1,1]){
    for(let i=0;i<=13;i++){
     const u=edge<0?i/13:1-i/13,p=a+u*head;
     const rot=atan2(886*p-vy,vx),crest=.74+sin(7*u+2*j)*.29;
     const radius=width*(.14+crest*(1-u)**2*2.45+.17*u+.16*sin(14*u+5*j));
     const off=edge*radius+width*twist*sin(u*6.4)*.41;
     c.lineTo(vx*p-sin(rot)*off,y0+(443*p-vy)*p+cos(rot)*off)
    }
   }
   c.closePath();c.fillStyle=j%3?'#800ec2':'#a826ef';c.fill();
   c.strokeStyle=dark;c.lineWidth=.48;c.stroke();
   const b=a+head*.76;
   c.beginPath();c.moveTo(vx*a,y0+(443*a-vy)*a-width*.48);
   c.quadraticCurveTo(vx*(b+a)/2,y0+443*b*a-vy*(a+b)/2-width*.33,vx*b,y0+(443*b-vy)*b);
   c.lineWidth=width*.115+.09;c.strokeStyle=glint;c.stroke()
  }
  const r=w*(.27+rand(j+22)*.25)*(1-ease((t-.23)/.37));
  if(r>.1){
   bead(c,vx*t,y0+(443*t-vy)*t,r,r*(1.5+rand(j)),atan2(886*t-vy,vx));
   const h=t*(1.13+.15*rand(j+91));
   bead(c,vx*h,y0+(443*h-vy)*h+sin(j+7)*11*t,r*.62,r,atan2(886*h-vy,vx))
  }
 }
 // Fine droplets take separate paths with a wider range of launch times.
 for(let i=0;i<(reduced?22:91);i++){
  const t=d-.145*rand(i+35);
  if(t<=0)continue;
  const vx=(i%2?-1:1)*(18+rand(i*6)*374),vy=rand(i+62)*515-53;
  const y=-24-34*rand(i+40)+t*(492*t-vy);
  if(y>116)continue;
  const r=(.36+1.41*rand(i+33)**3)*(1-ease((t-.34)/.63));
  if(r<.17)continue;
  bead(c,vx*t,y,r,r*(1.3+rand(i-6)),atan2(984*t-vy,vx))
 }
 c.restore()
}

export function ichor(c,d,reduced){
 if(d<-.45)return;
 const gap=opening(d);
 if(d<0){
  // Shards of luminous plates escape through the joint under load.
  const u=ease((d+.45)/.43);
  c.save();
  for(const side of [-1,1]){
   c.save();c.scale(side,1);c.translate(gap,-19);
   haze(c,0,0,9+9*u,12+13*u,'#c742ff8a');
   for(let j=0;j<(reduced?4:17);j++){
    const t=d+.45-.38*rand(j*side+3);
    if(t<=0||t>.29)continue;
    const x=t*(23+rand(j+17)*109),v=77+230*rand(j*side+47),y=-v*t+308*t*t;
    c.globalAlpha=1-ease(t/.29);
    thread(c,j%2?'#ffe8ab':'#ecacff',.73,x,y,x*.91,y+.021*v);
    dot(c,'#fff7fe',x,y,.79)
   }
   c.restore()
  }
  c.restore()
 }
 if(d<=-.045)return;
 c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineCap='round';
 onSteel(c,d,reduced,gap);
 spill(c,d);
 if(d>0)spray(c,d,reduced);
 c.restore()
}
