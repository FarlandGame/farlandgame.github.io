// The three strains of living code: bud, ice and ember. Coordinates are relative
// to the slime's footprint. All motion is clock-driven, including the debris.
const {sin,cos,PI,max,min}=Math;
const turn=2*PI;
const strains=[
 {ink:'#072538',shade:'#065165',gel:'#0abb92',edge:'#6affb7',tip:'#deff94',light:'#ebffdb'},
 {ink:'#121b49',shade:'#2d357d',gel:'#1c91e0',edge:'#48eaff',tip:'#c4f8ff',light:'#f0ffff'},
 {ink:'#340e36',shade:'#841444',gel:'#ed3767',edge:'#ff8076',tip:'#ffcd67',light:'#fff8ca'}
];
function oval(c,x,y,w,h,fill,angle=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,angle,0,turn);c.fill()
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function gleam(c,x,y,r,color){
 c.beginPath();c.moveTo(x,y-r);c.lineTo(x+.24*r,y-.21*r);c.lineTo(x+r*.76,y);
 c.lineTo(x+.21*r,y+.21*r);c.lineTo(x,y+r);c.lineTo(x-.24*r,y+.21*r);
 c.lineTo(x-r*.76,y);c.lineTo(x-.22*r,y-.21*r);c.fillStyle=color;c.fill()
}
function finish(c,fill,stroke,width=1){
 c.fillStyle=fill;c.fill();
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function crest(c,p,kind,t,jump){
 const sw=sin(t*3.1),flicker=sin(t*8);
 if(kind===0){
  // The stalk bends a beat after the dome. Its two sides catch different light.
  c.save();c.translate(-5,-39);c.rotate(.15*sw-.24*jump);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-3,-8,0,-13);
  c.strokeStyle=p.tip;c.lineWidth=2;c.stroke();
  for(let i=0;i<2;i++){
   c.save();c.translate(-1,-7+i*2);c.scale(i?-.88:1,i?1.12:.9);c.rotate(.08*sin(4*t+i));
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(2,-13,13,-8,19,-12);c.bezierCurveTo(16,-3,10,3,0,0);
   finish(c,p.gel,p.tip,1.1);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(3,-9,17,-11);c.quadraticCurveTo(8,-5,0,0);finish(c,p.tip);
   c.restore()
  }
  c.restore()
 }else if(kind===1){
  for(let i=-1;i<=1;i++){
   c.save();c.translate(-8+i*12,-37);c.rotate(-.16+i*.43+.04*sw);
   const length=i===0?21:15;
   c.beginPath();c.moveTo(-5,0);c.lineTo(-5,6-length);c.lineTo(-1,-length);
   c.lineTo(5,8-length);c.lineTo(4,0);finish(c,p.gel,p.edge,1.2);
   c.beginPath();c.moveTo(-5,6-length);c.lineTo(-1,-length);c.lineTo(0,0);finish(c,p.tip);
   c.beginPath();c.moveTo(0,0);c.lineTo(5,8-length);c.lineTo(0,5-length);finish(c,p.shade);
   c.restore()
  }
 }else{
  for(const s of [-1,1]){
   c.save();c.translate(s*17,-37);c.scale(s,1);
   const f=flicker*s,a=11+3*sw*s;
   c.beginPath();c.moveTo(-8,1);c.bezierCurveTo(-10,-15,6,-9,a,-21-f*3);
   c.bezierCurveTo(9,-13,16,-7,8,2);finish(c,p.gel,p.edge,1.2);
   c.beginPath();c.moveTo(-3,0);c.quadraticCurveTo(-4,-6,7,-12-f*3);c.quadraticCurveTo(10,-6,5,0);finish(c,p.tip);
   c.restore()
  }
 }
}
function face(c,p,t,hit,angry){
 const blink=max(0,(cos(1.63*t+2)-.982)/.018);
 c.save();c.translate(4+1.5*sin(t*1.6),-22+sin(t*3.2));
 const open=angry?3.5+sin(7*t):1.6;
 c.beginPath();c.moveTo(-6,7);c.quadraticCurveTo(-4,8,-2,7);
 c.quadraticCurveTo(0,5,3,7);c.lineTo(6,7);c.quadraticCurveTo(1,8+open*2,-6,7);
 finish(c,'#060626',p.edge+'99',.7);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  c.beginPath();c.moveTo(2.4,7);c.lineTo(5,7);c.lineTo(3,8.5+open*.52);finish(c,p.light);
  c.translate(11,0);c.rotate(angry?-.44:-.21);
  c.scale(side===1?.93:1,max(.08,1-.93*blink-.75*hit));
  // Light iris set deep in a dark, bevelled socket.
  c.beginPath();c.moveTo(-8,-5);c.quadraticCurveTo(1,-5,8,-7);
  c.bezierCurveTo(12,6,-5,14,-8,-5);finish(c,'#090927',p.edge+'ba',1.2);
  c.beginPath();c.moveTo(-6,-3.3);c.quadraticCurveTo(0,-3,6,-4.4);
  c.bezierCurveTo(7,6,-4,9,-6,-3.3);finish(c,angry?'#ffb151':p.tip);
  oval(c,side,0,1.8,3.8,p.ink);
  oval(c,side+1,-1.7,1.25,1.35,'#ffffff');
  c.restore()
 }
 c.restore()
}
function dome(c,p,kind,t,jump,hit,aggressive,faceRight){
 const ripple=sin(4.5*t+1.2),tilt=sin(t*2.7)*1.6;
 crest(c,p,kind,t,jump);
 c.beginPath();c.moveTo(-33,-12);
 c.bezierCurveTo(-28+tilt,-28,-27,-46,tilt-3,-46);
 c.bezierCurveTo(21+tilt,-46,27,-29,32,-15);
 c.bezierCurveTo(37,-9,36,-4,30,-3);
 c.quadraticCurveTo(26,-2+ripple,23,-4);
 c.bezierCurveTo(18,3,10,2,6,0);
 c.quadraticCurveTo(-4,6,-14,0);
 c.quadraticCurveTo(-22,2,-26,-4-ripple);
 c.bezierCurveTo(-32,-2,-39,-4,-33,-12);c.closePath();
 const body=c.createLinearGradient(0,-47,0,2);
 body.addColorStop(0,p.tip);body.addColorStop(.14,p.gel);body.addColorStop(.55,p.shade);
 body.addColorStop(.76,p.ink);body.addColorStop(1,p.gel);
 c.strokeStyle='#09091ee0';c.lineWidth=4;c.stroke();
 finish(c,body,p.edge,1.7);
 c.save();c.clip();
 const sheen=c.createRadialGradient(1,-19,8,0,-18,35);
 sheen.addColorStop(0,p.ink+'00');sheen.addColorStop(.66,p.edge+'0f');sheen.addColorStop(1,p.edge+'dc');
 c.fillStyle=sheen;c.fillRect(-38,-48,76,54);
 // Backlit inclusions drift upward, wrapped in the meniscus.
 c.save();if(!faceRight)c.scale(-1,1);
 c.font='bold 6px monospace';c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<16;i++){
  const u=(t*.19+i*.382)%1,x=((i*19+5)%60)-30+1.5*sin(t+i),y=-2-u*42;
  if(y> -33&&y< -9&&x> -11&&x<11)continue;
  if(i%3===0){c.fillStyle=p.light+'96';c.fillText(i%2?'0':'1',x,y)}
  else oval(c,x,y,.6+i%3*.42,.65+i%3*.43,p.light+'78')
 }
 c.restore();
 c.beginPath();c.moveTo(-34,-11);c.quadraticCurveTo(-29,-4,-23,-10);
 c.quadraticCurveTo(-16,-3+ripple,-10,-6);c.quadraticCurveTo(-5,-11,2,-5);
 c.quadraticCurveTo(14,0,20,-7-ripple);c.quadraticCurveTo(25,-12,33,-7);
 c.lineTo(38,5);c.lineTo(-38,5);finish(c,p.edge+'7b');
 c.beginPath();c.moveTo(-26,-23);c.bezierCurveTo(-25,-39,-9,-45,10,-41);
 c.quadraticCurveTo(-15,-41,-26,-23);finish(c,p.light+'ae');
 oval(c,-14+tilt,-37,6.6,2.4,p.light,-.49);oval(c,-21+tilt,-31,1.8,1.5,p.light);
 oval(c,23,-26,1.5,4,p.tip+'b8',-.38);
 oval(c,-19,-6,4.2,1.15,p.tip+'bb',.3);oval(c,13,-3.7,3.6,.93,p.light+'b8',-.23);
 face(c,p,t,hit,aggressive);
 if(hit>0){c.globalAlpha*=hit*.91;c.fillStyle='#fffae1';c.fillRect(-40,-49,80,54)}
 c.restore();
 const glint=max(0,sin(t*3.3-.31));
 if(glint>.15)gleam(c,-16+tilt,-37,glint*5,'#fff')
}
function scatter(c,p,u){
 // A short, bright rupture followed by ballistic drops and a rising code trail.
 const a=1-u,r=1-a*a,alpha=c.globalAlpha;
 if(u<.38){
  c.globalAlpha=alpha*(1-u/.38);
  glow(c,0,0,24+r*61,p.tip);
  c.strokeStyle=p.light;c.lineWidth=(1-u/.38)*3;
  c.beginPath();c.ellipse(0,0,11+r*84,9+r*62,0,0,turn);c.stroke()
 }
 c.font='bold 11px monospace';c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<34;i++){
  const dir=i*2.4,reach=25+(i*29)%55,bit=i%3===0;
  const x=cos(dir)*reach*r+(bit?5*sin(6*u+i):0);
  const y=sin(dir)*reach*r*.64+(bit?-u*(51+i):u*(u*87-36));
  const size=2+i%4;
  c.globalAlpha=alpha*min(1,a*2.3);
  if(bit){
   c.fillStyle=i%2?p.tip:p.edge;c.fillText(i%2?'0':'1',x,y)
  }else if(i%3===1){
   gleam(c,x,y,size*a*1.65,p.light)
  }else{
   oval(c,x,y,size*a,size*a,p.gel);oval(c,x-a,y-a,size*a*.5,size*a*.5,p.light)
  }
 }
}
export function drawSlime(c,kind,t,jump,hit,dead,faceRight,aggressive){
 if(dead>=1)return;
 const p=strains[kind];
 c.save();c.lineJoin='round';c.lineCap='round';
 if(dead>0)c.globalAlpha*=1-dead;
 const floor=1-.35*jump;
 oval(c,0,-1,35*floor,9*floor,'#030519cf');
 c.save();c.scale(1,.32);glow(c,0,0,61,p.edge+'57');c.restore();
 c.translate(0,-jump*30);
 if(dead>0){
  c.translate(0,-22);scatter(c,p,dead);c.restore();return
 }
 const pulse=sin(t*4.5+kind),wobble=1+.04*pulse-.115*jump+.14*hit;
 c.scale(faceRight?1:-1,1);
 c.transform(wobble,0,-.045*sin(t*3.7)-.14*jump+.13*hit,1/wobble,0,0);
 glow(c,0,-20,54,p.gel+'73');
 dome(c,p,kind,t,jump,hit,aggressive,faceRight);
 c.restore()
}
