// The camera stays at this bend while the traveller walks out of frame.
// Extend the footpath past the widest shot, including zoom and tile bleed.
export const entrance=[-2420,-1660];
export const westTrail=[
 [0,0],[-155,-76],[-330,-170],[-455,-355],[-468,-564],[-698,-688],[-819,-895],
 [-1002,-1048],[-1304,-1085],[-1460,-1240],[-1550,-1470],[-1735,-1566],
 [-1900,-1615],[-2078,-1622],[-2258,-1646],entrance
];
export const bend=[entrance,[-2600,-1660],[-2770,-1660],[-2930,-1660],[-3130,-1660],
 [-3310,-1660],[-3500,-1660],[-3660,-1660],[-3860,-1660],[-4060,-1660],[-4230,-1660],[-4410,-1660]];

// The silver seam along the north edge breaks into scree on the near bank.
// Locations are ordered in the direction the player walks. Each group
// gets a slightly different silhouette, with a narrow line of ferns in front.
export function groveBanks(add,r){
 for(const [x,y,scale,index] of [
  [-1734,-1766,1.24,1],[-1803,-1811,.84,4],[-1865,-1786,1.08,3],[-1953,-1871,.81,2],[-2000,-1767,.71,4],
  [-2093,-1846,1.12,1],[-2222,-1833,.97,4],[-2286,-1793,.79,3],
  [-2365,-1840,1.21,5],[-2461,-1810,1.12,2],[-2520,-1810,.72,2],
  [-2604,-1848,.93,3],[-2718,-1836,1.19,1],[-2801,-1798,.86,4],
  [-2874,-1835,1.26,5],[-3003,-1865,1.1,2],[-3053,-1812,.95,1],
  [-3181,-1812,.76,5],[-3274,-1810,1.12,1],[-3351,-1802,.82,4],
  [-3414,-1861,1.25,3],[-3532,-1812,1.06,5],[-3654,-1799,.81,3],
  [-3750,-1834,1.3,1],[-3862,-1810,.89,2],[-3982,-1837,1.11,3]
 ])add(x,y,'tree',scale,index,13+14*scale);
 // Stagger the near tops so they gently frame the boots without hiding them.
 for(const [x,tip,index,scale] of [
  [-1870,-1374,4,.71],[-1951,-1480,5,.79],[-2070,-1440,1,.71],
  [-2174,-1515,4,.58],[-2258,-1390,5,.81],[-2373,-1422,1,.98],
  [-2425,-1493,4,.59],[-2547,-1478,3,.73],[-2659,-1469,2,.55],
  [-2741,-1538,5,.72],[-2851,-1443,1,.68],[-2923,-1460,4,.79],
  [-3026,-1522,3,.7],[-3150,-1417,2,.79],[-3238,-1516,1,.87],
  [-3321,-1472,4,.78],[-3416,-1462,5,.69],[-3526,-1522,1,.79],
  [-3636,-1460,4,.89],[-3695,-1406,1,.85],[-3800,-1510,5,.92],[-3931,-1461,1,.74]
 ])add(x,tip+420*scale,'tree',scale,index,13+14*scale);
 for(const [a,b,s,type] of [
  [-1884,-1727,.71,7],[-2082,-1783,1.13,6],[-2146,-1770,.73,7],[-2312,-1764,.47,8],
  [-2469,-1790,.85,8],[-2560,-1777,.61,6],[-2667,-1798,1.15,7],
  [-2818,-1778,.51,8],[-2958,-1790,.92,6],[-3055,-1791,.84,7],
  [-3192,-1775,.46,7],[-3421,-1797,1.12,8],[-3573,-1782,.73,6],[-3715,-1790,.85,6],[-3884,-1784,.97,7],
  [-1914,-1421,1.15,8],[-2078,-1463,.85,6],[-2243,-1499,.58,7],[-2337,-1457,1.08,8],
  [-2446,-1520,.52,6],[-2580,-1472,1.14,7],[-2645,-1502,.83,8],[-2822,-1512,.75,7],
  [-2980,-1483,.95,8],[-3124,-1492,.99,6],[-3257,-1520,.75,8],[-3343,-1443,1.26,7],
  [-3530,-1470,1.15,6],[-3651,-1516,.72,8],[-3747,-1450,1.04,7],[-3910,-1524,.52,8]
 ]){
  add(a,b,'bank',s,type+(r()<.5?3:6),45*s)
 }
}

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
 if(r()<.19*T){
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
  const u=(r()-.5)*32,v=side*(75+t*11+r()*14);
  if(r()<.15)root(c,r,u,v);
  // Weathered track edges and silver reflections on loose stones.
  if(T>.8){
   const z=side*(49+5*t);
   light(c,u,z,36,'#0d152675',.51);
   for(let j=0;j<10;j++){
    const a=u+r()*31-15,b=z+(r()-.5)*14,d=1+r()*6;
    c.fillStyle='#101027b3';c.fillRect(a,b,d+1,2.1);
    c.fillStyle=j%3?'#5353679e':'#9595ac99';c.fillRect(a-.3,b-.8,d,.8)
   }
  }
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
// Each seam uses a different fracture and slope. Cache the loose stone,
// undercut, blade grass and the first year's growth together.
export function outcrop(c,r,stone,light,variant){
 c.translate(120,106);
 const profile=[
  [-68,3,-58,-40,-44,-46,-15,-76,12,-71,24,-54,39,-53,64,-28,71,3],
  [-78,4,-60,-32,-38,-39,-21,-57,6,-51,35,-62,60,-39,64,-26,77,3],
  [-65,3,-55,-27,-48,-60,-31,-78,-22,-73,2,-82,26,-62,42,-28,68,3]
 ][variant%3];
 function sliver(col,...p){
  c.fillStyle=col;c.beginPath();
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.fill()
 }
 function vein(col,w,...p){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();
  for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.stroke()
 }
 light(c,0,4,115,'#010416cc',.37);
 light(c,-2,6,91,'#030815dc',.2);
 c.save();if(variant>2)c.scale(-1,1);
 const grad=c.createLinearGradient(-40,-65,12,3);
 for(const [a,b] of [[0,'#465a6f'],[.37,'#273a50'],[.76,'#111c2d'],[1,'#0a1020']])grad.addColorStop(a,b);
 sliver(grad,...profile,-14,15);
 c.save();c.clip();
 for(let i=1;i<profile.length/2;i++){
  const a=profile[i*2-2],b=profile[i*2-1],x=profile[i*2],y=profile[i*2+1];
  const u=x-8+r()*15,v=y+5+r()*9;
  sliver(i%2?'#090f2154':'#888fa033',a,b,x,y,u,v,a+(u-x),b+20);
  sliver(i%3?'#07112267':'#657f9e4f',a,b,a+(u-x),b+20,u,v,(a+u)*.5+6,8);
  sliver('#080c1e4a',x,y,u,v,u-10,y+24,x+11,8,x-14,7,x-5,y+22);
  vein('#7fa3b2c2',1.4,a,b+1,x,y+1,x-3,y+4);
  vein('#070e2192',1.1,x,y,u,v,x-6,y+22);
  for(let j=0;j<3;j++){
   const z=x+r()*16-10,b=y+r()*20;
   vein('#637ca97f',.8,z,b,z+7,b-1)
  }
 }
 for(let i=0;i<6;i++){
  const x=-63+r()*124,y=-14-r()*59;
  vein('#080e1d91',1.5,x-13,y-5,x,y+3,x+16,y+2,x+29,y+14);
  vein('#88a6b860',.8,x-13,y-6,x+1,y+2,x+13,y)
 }
 c.restore();c.restore();
 c.save();c.beginPath();
 for(let i=0;i<profile.length;i+=2)c.lineTo(variant>2?-profile[i]:profile[i],profile[i+1]);
 c.closePath();c.clip();
 c.font='bold 8px monospace';
 for(let y=-83;y<9;y+=7){
  for(let x=-79;x<78;x+=5){
   const high=y+.3*x< -32;
   c.fillStyle=r()<.44?'#060c206f':high?'#b4d4e052':'#6c93a544';
   c.fillText(r()<.5?'0':'1',x,y+5)
  }
 }
 c.restore();
 for(let i=0;i<8;i++){
  const n=(r()*(profile.length/2-2)|0)*2,v=r();
  let x=profile[n]*(1-v)+profile[n+2]*v;
  if(variant>2)x=-x;
  const y=profile[n+1]*(1-v)+profile[n+3]*v+2;
  const drop=10+25*r();
  for(let k=0;k<7;k++){
   const u=x+3*k-9,h=drop*r()*.83;
   vein('#061322ed',2.7,u,y,u-1,y+3,u+1,y+h);
   vein('#376969',1.4,u,y-1,u+1,y+2,u+.35*k-1,y+h*.67);
   c.fillStyle=r()>.5?'#507d73':'#6f9a8c';c.fillRect(u,y,2,1.3)
  }
 }
 for(let j=0;j<4;j++){
  const s=j===0?.37+.3*r():.16+.23*r(),x=(j%2?1:-1)*(42+43*r()),y=2+13*r();
  light(c,x,y+3,92*s,'#040817f9',.38);
  c.drawImage(stone(6+(r()*3|0)),x-72*s,y-82*s,144*s,104*s);
  fern(c,r,x+3,y+4,.39+.35*r())
 }
 for(let j=0;j<12;j++){
  const x=r()*180-90,y=r()*21+9;
  for(let i=0;i<11;i++){
   const u=x+r()*20-10,v=y+r()*5,h=r()*23+4,d=(r()-.5)*17;
   sliver(shade[i%3],u-1,v,u+d,v-h,u+3,v-3);
   vein(i%3?'#264044':'#3c6867',1.1,u+.4,v-3,u+d,v-h)
  }
  if(j%3===0)fern(c,r,x,y,.59+.41*r())
 }
}
