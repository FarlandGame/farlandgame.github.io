// The playable trail ends where the forest gives way to the ravine.
// Ground and canopy continue past it so even a wide camera sees a bend.
export const entrance=[-2420,-1660];
export const westTrail=[
 [0,0],[-155,-76],[-330,-170],[-455,-355],[-468,-564],[-698,-688],[-819,-895],
 [-1002,-1048],[-1304,-1085],[-1460,-1240],[-1550,-1470],[-1735,-1566],
 [-1900,-1615],[-2078,-1622],[-2258,-1646],entrance
];
export const bend=[entrance,[-2600,-1663],[-2750,-1688],[-2860,-1774],[-3020,-1825],
 [-3170,-1870],[-3318,-2010],[-3490,-2060],[-3700,-2068],[-3890,-2028],[-4210,-2022]];

const {sin,cos,min,max}=Math;
const shade=['#101c2a','#23343b','#224948','#316765','#5b8979'];
function fern(c,r,x,y,size){
 c.save();c.translate(x,y);c.scale(size,size);
 for(let j=0;j<5;j++){
  const a=(j-2)*.54+r()*.24,k=17+15*r(),dx=sin(a)*k*1.5,dy=cos(a)*k;
  c.strokeStyle=shade[2];c.lineWidth=1.3;c.beginPath();
  c.moveTo(0,0);c.quadraticCurveTo(dx*.52,-27,dx,6-dy);c.stroke();
  for(let i=1;i<=7;i++){
   const v=i/8,X=dx*v,Y=(6-dy)*v*v-54*v*(1-v),L=(1-v)*5+1;
   c.fillStyle=shade[1+((i+j)%3)];
   c.beginPath();c.moveTo(X,Y+2);
   c.lineTo(X-5+v*dx*.15,Y-3-L);
   c.lineTo(X+dx*.12,Y-2);
   c.lineTo(X+5+dx*.13,Y-L-1);
   c.fill();
   c.fillStyle=shade[4];c.fillRect(X-3,Y-L-1,1.5,.9)
  }
 }
 c.restore()
}
function root(c,r,x,y){
 c.save();c.translate(x,y);c.scale(r()<.5?1:-1,y>0?-1:1);
 const tip=27+22*r(),a=10+r()*12;
 // Half-buried birch roots fork just before the road.
 for(let pass=0;pass<2;pass++){
  c.lineWidth=pass?1.3:4;c.strokeStyle=pass?'#926e5f7a':'#141223bc';
  c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(a,5,2,18,15,tip*.61);
  c.quadraticCurveTo(21,tip-6,21+tip*.61,tip);c.stroke();
  c.lineWidth=pass?.8:2;
  c.beginPath();c.moveTo(15,tip*.61);c.quadraticCurveTo(11,tip*.73,3,tip);c.stroke();
  c.translate(-.75,-1)
 }
 c.restore()
}
// Paint the bank into the terrain cache. Its seed and clipping are shared
// by adjoining tiles so the same fern or puddle can straddle their seam.
export function undergrowth(c,r,light,x,y,ang){
 const T=min(1,max(0,(-x-1490)/365));
 light(c,0,0,65,'#90644227',1.19);
 // Silver reflections in shallow pools on the low parts of the track.
 if(r()<.12*T){
  const v=r()*42-21;
  c.save();c.translate(0,v);c.rotate(-ang);
  light(c,0,0,48,'#0d1829d1',.42);
  for(let i=0;i<14;i++){
   const s=r()*22-11,w=(1-s*s/125)*(12+17*r());
   c.fillStyle=i%4?'#7798b536':'#b4d2e454';
   c.fillRect(-w+6*r(),s,w*(1+r()),r()+.5)
  }
  c.restore()
 }
 for(let i=0;i<24;i++){
  const u=r()*34-17,v=r()*146-73,k=r()*4;
  c.fillStyle='#0b1120aa';c.fillRect(u,v,k*2,k);
  c.fillStyle=i%4?'#91847966':'#9fb6d18a';c.fillRect(u-1,v-.5,k,.9)
 }
 for(const side of [-1,1]){
  const t=sin((x+y)*.016+side*7)+cos(x*.023-y*.016);
  const u=(r()-.5)*32,v=side*(72+t*11+r()*14);
  if(r()<.105)root(c,r,u,v);
  if(r()<.38*T)fern(c,r,u,v,r()*.55+.51);
  // Rushes and last autumn's leaves mark the edges of the muddy track.
  for(let i=0;i<14;i++){
   const a=u+r()*34-17,b=v+r()*26-13,h=r()*16+6;
   c.fillStyle=shade[1+(i%3)];c.beginPath();c.moveTo(a,b);
   c.lineTo(a+7*sin(h),b-h);c.lineTo(a+3,b);c.fill();
   const d=b-side*r()*38,l=1+r()*4;
   c.fillStyle=i%3?'#9d855860':'#b3925685';c.fillRect(a,d,l,1.4);c.fillRect(a+l*.7,d-1,l*.4,1)
  }
 }
}
