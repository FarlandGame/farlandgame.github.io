// The far western clearing belongs to the original walk only.
const {abs,sin,cos,min,max,hypot,floor}=Math;
const x=-1900,y=-1820;
export const stone={
 x,y,front:[x,y+205],
 hit(a,b){return abs(a-x)<164&&b>y-240&&b<y+12},
 obscuredBy(a,b,kind,s){
  const u=abs(a-x),v=b-y;
  if(kind==='rock')return u<178&&v> -50&&v<45;
  // Test the tapered crowns too, not just the trunks.
  return kind==='tree'&&v>0&&v<425*s+6&&u<124+max(10,120*s-.30*v)
 }
};

const fade=v=>{v=max(0,min(1,v));return v*v*(3-2*v)};
export function makeInscription({hut,canvas,random,light,poly,line,oval}){
 // Cache the weathered slate separately from its cuts. No per-frame type,
 // shadow blurs or texture uploads, and no clues legible from the cabin.
 const r=random(8467),pick=a=>a[floor(r()*a.length)];
 function layer(){
  const img=canvas(880,680),c=img.getContext('2d');
  c.scale(2,2);c.translate(220,288);c.direction='ltr';return c
 }
 function wash(c,x0,y0,x1,y1,...stops){
  const g=c.createLinearGradient(x0,y0,x1,y1);
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g
 }
 const c=layer();
 light(c,8,-4,218,'#010210ff',.25);
 oval(c,12,-2,184,24,'#050715bd');
 const edge=[-175,-15,-169,-75,-162,-89,-164,-142,-158,-187,-137,-205,-101,-222,-88,-221,-72,-242,-32,-259,1,-254,18,-247,27,-251,84,-236,104,-212,125,-199,138,-196,158,-158,155,-136,170,-111,176,-57,172,-40,183,-8,139,7,62,10,-99,10,-136,3];
 const face=[-151,-29,-144,-91,-147,-119,-139,-173,-101,-190,-67,-213,-55,-225,-23,-236,46,-215,70,-214,91,-195,103,-171,127,-167,136,-149,133,-132,145,-104,153,-36,121,-15,24,-10,-98,-13];
 c.save();
 poly(c,edge,wash(c,-145,-210,95,-42,'#9db6c7','#3e4b69','#202338','#100f20','#161d2c'));c.clip();
 poly(c,[-174,-7,-158,-196,-95,-229,-145,-105,-129,-50,-100,6],'#475479');
 poly(c,[-162,-77,-145,-107,-109,-22,-142,2,-183,0],'#212b41');
 poly(c,[-178,-6,-173,-94,-128,-25,-125,1],'#161831');
 poly(c,[-133,-229,-73,-246,1,-275,58,-251,124,-240,91,-212,28,-193,-98,-195],
  wash(c,-80,-260,28,-196,'#bed5d9','#526786','#253350'));
 poly(c,[-115,-217,-26,-228,-59,-208,-117,-190,-156,-142],'#67849d');
 poly(c,[14,-233,53,-257,126,-232,87,-212],'#465879');
 poly(c,[124,-213,158,-201,164,-143,151,-116,125,-151],'#35415f');
 poly(c,[147,-118,174,-92,184,-39,137,-69],'#242337');
 poly(c,[130,-36,181,-57,189,0,127,11,66,-2],'#0b1020');
 poly(c,face,wash(c,-58,-225,6,-11,'#3c4c68','#29384e','#222838','#192238','#14192a'));
 c.save();c.clip();
 light(c,-96,-191,158,'#51839453');light(c,106,-85,155,'#54357937');
 for(let i=0;i<82;i++){
  const u=r()*350-175,v=r()*300-260,len=10+r()*65;
  poly(c,[u,v,u+len,v-len*.48,u+len*.65,v-len*.2,u-22,v+11],pick(['#06091819','#b2c8da0a','#0b0a1624']))
 }
 c.restore();
 // Individual split edges and mineral strata echo the coded forest.
 for(let i=0;i<2800;i++){
  const u=r()*365-182,v=r()*270-255;
  c.fillStyle=pick(['#10101f44','#0d142055','#9cb9cb21','#dae9dc18']);
  c.fillRect(u,v,1+r()*4,.5+r()*2.5)
 }
 c.font='bold 7px monospace';
 for(let v=-255;v<15;v+=7)for(let u=-177;u<180;u+=5){
  if(r()>.72)continue;
  c.fillStyle=pick(['#171a2666','#12122199','#cadbe826','#dff9f22b']);
  c.fillText(pick('%:.01-+=/'),u+r()*2,v+r()*2)
 }
 function seam(points,bright,dark){
  for(let i=2;i<points.length;i+=2){
   const [a,b,d,e]=points.slice(i-2,i+2);
   line(c,a,b+1.6,d,e+1.6,bright,1.4);line(c,a,b,d,e,dark,1.6)
  }
 }
 seam(face.slice(2,28),'#b0d0e484','#192237b0');
 seam([-152,-190,-134,-204,-103,-219,-88,-218,-71,-241,-31,-257,14,-246],'#d8edf4de','#92aec7');
 for(const vein of [[-69,-250,-64,-234,-74,-211,-71,-199,-88,-191,-95,-173,-114,-162,-121,-135],
  [-71,-202,-53,-210,-43,-207],[134,-199,117,-160,126,-144,114,-133],
  [-156,-66,-117,-82,-97,-72,-88,-79],[66,8,88,-23,113,-30,109,-51,129,-70,144,-68,166,-104],
  [109,-51,113,-64,105,-73],[-65,12,-61,-21,-80,-41,-93,-39]]){
  seam(vein,'#778aa783','#060912d9')
 }
 c.restore();
 // Wet moss hangs from the lip in little shelves.
 function moss(a,b,n){
  for(let i=0;i<n;i++){
   const u=a+(r()-r())*30,v=b+r()*8-4+(u-a)*.18;
   const size=1+r()*4;
   if(r()<.19){
    const length=9+r()*23;
    line(c,u,v,u-3,v+length,'#0b1c24',2.3);
    for(let j=2;j<length;j+=5)oval(c,u-j*.12+sin(j)*2,v+j,2,3,pick(['#2b6051','#124844','#123638']))
   }
   oval(c,u,v+3,size*1.6,size,'#0d252c');oval(c,u,v,size*1.45,size*.77,pick(['#2e5952','#426e61','#1a4742']));
   c.fillStyle='#a6d7ae8c';c.fillRect(u-2,v-size*.72,2.5,1.3)
  }
 }
 for(const tuft of [[-121,-211,21],[-85,-223,19],[41,-243,26],[114,-204,16],[-151,-92,16],[155,-106,11]])moss(...tuft);
 for(let i=0;i<34;i++){
  const u=(r()>.5?1:-1)*(86+r()*99),v=r()*21-9,k=3+r()*12;
  poly(c,[u-k,v,u-k*.6,v-k*.74,u+k*.23,v-k,u+k,v-3,u+k*.6,v+2,u-k*.6,v+3],'#161c2a');
  poly(c,[u-k,v,u-k*.6,v-k*.74,u+k*.23,v-k,u,v-k*.27],'#47576c')
 }
 for(let i=0;i<290;i++){
  const u=r()*396-198,v=14+cos(u*.08)*5+r()*17-abs(u)*.065;
  const lean=(r()-.52)*17,h=(4+r()*14)*(abs(u)>117?1.8:.74);
  line(c,u,v,u+lean,v-h,pick(['#265458','#15262c','#080e1e','#2f424c']),1+r()*2);
  if(i%7===0){c.fillStyle='#b8f8ffab';c.fillRect(u+lean,v-h,1.7,1.7)}
 }
 // Hand-cut paths in local stone coordinates. Small chips and gaps stay fixed
 // while the camera moves. Each pass shares the same crooked centreline.
 const g=layer(),cuts=[];
 function gouge(points,width=3.2){
  const trail=[];
  for(let i=2;i<points.length;i+=2){
   const a=points[i-2],b=points[i-1],dx=points[i]-a,dy=points[i+1]-b;
   const count=Math.ceil(hypot(dx,dy)/2.4);
   for(let j=0;j<count;j++){
    const f=j/count;
    trail.push([a+dx*f+(r()-.5)*.96,b+dy*f+(r()-.5)*1.05,width*(.68+r()*.54)])
   }
  }
  trail.push([...points.slice(-2),.37*width]);
  trail[0][2]*=.55;
  cuts.push(trail)
 }
 // Mixed-case letter shapes, not a typeset label. Each row has its own drift.
 const alphabet={
  A:[19,[0,28,5,12,10,-2,14,11,20,28],[1,18,17,15]],
  n:[14,[0,28,1,8],[0,21,4,14,10,8,13,11,14,27]],
  i:[4,[2,10,1,28],[2,2,3,0]],
  m:[22,[0,29,1,9],[1,21,5,12,9,9,11,13,11,27],[11,19,18,8,21,11,22,27]],
  e:[14,[0,20,13,16,11,10,7,8,2,12,0,22,4,28,10,27,14,23]],
  F:[17,[0,29,2,11,2,0],[0,2,18,-1],[0,14,14,12]],
  a:[14,[12,13,8,9,4,10,0,19,1,26,5,27,10,22,13,15],[13,8,12,23,15,28]],
  r:[12,[0,28,1,10],[1,20,5,12,12,8]],
  l:[5,[2,-1,0,23,1,28,5,26]],
  d:[15,[13,12,6,9,1,15,0,24,4,28,9,24,13,17],[15,-2,12,24,14,28]],
  _:[16,[0,32,9,31,16,31]],
  g:[14,[13,14,8,9,4,11,0,21,2,26,6,26,12,18],[13,9,12,30,9,36,5,38,0,35]]
 };
 function scratch(word,u,v,k,slope){
  for(const ch of word){
   const [advance,...paths]=alphabet[ch],lean=r()*.22-.075,h=k*(.89+r()*.21);
   const b=v+u*slope+(r()-.5)*4;
   for(const path of paths){
    const points=[];
    for(let i=0;i<path.length;i+=2){
     const x0=path[i],y0=path[i+1];
     points.push(u+k*(x0+(24-y0)*lean)+r()-.5,b+h*y0+r()-.5)
    }
    gouge(points,k*(2.6+r()*.85))
   }
   u+=k*(advance+4.8+r()*1.7)
  }
 }
 scratch('Anime',-68,-193,1.32,-.063);
 scratch('Farland_game',-125,-138,1.09,.027);

 // A single chalk spiral unwinds towards the computer inside the cabin.
 // Rotate the arrow by the bearing from the reading spot, not the boulder's top.
 const angle=Math.atan2(hut[1]-stone.front[1],hut[0]-stone.front[0]);
 const shaft=[];
 for(let i=0;i<=48;i++){
  const f=i/48,a=3.26-f*7.94;
  const radius=7+f*19;
  shaft.push(-65+cos(a)*radius*1.17,-60+sin(a)*radius)
 }
 shaft.push(-46,-33,-26,-37,-9,-44,6,-52,24,-58,41,-59);
 function arrow(p){
  const points=[];
  for(let i=0;i<p.length;i+=2){
   const u=p[i],v=p[i+1]+59;
   points.push(u*cos(angle)-v*sin(angle),-59+u*sin(angle)+v*cos(angle))
  }
  gouge(points,4.6)
 }
 arrow(shaft);arrow([18,-74,42,-59,20,-45]);
 // A rough CRT and a tabbed folder, drawn with the same incisions.
 gouge([56,-77,79,-80,113,-79,111,-42,57,-40,56,-79],3.5);
 gouge([82,-41,81,-31,68,-28,99,-30],3.4);
 gouge([68,-50,67,-69,79,-70,84,-65,102,-66,99,-51,68,-50],2.8);
 gouge([69,-60,100,-62],2.2);
 g.lineCap='round';
 for(const [dx,dy,extra,ink] of [[.6,1.5,2,'#b8bba96b'],[-.8,-1.1,2.8,'#060c17d9'],[0,0,0,'#f5f6f0']]){
  for(const path of cuts)for(let i=1;i<path.length;i++){
   const [a,b,w]=path[i-1],[u,v,q]=path[i];
   g.globalAlpha=extra?1:.55+r()*.44;
   line(g,a+dx,b+dy,u+dx,v+dy,ink,(w+q)*.5+extra)
  }
 }
 for(const path of cuts)for(const [a,b,w] of path){
  if(r()<.42){
   g.globalAlpha=r()*.43;
   line(g,a-2,b+1,a+r()*4,b-2,'#ffffff',.45+r()*1.15);
   g.fillStyle='#ffffff';g.fillRect(a+(r()-.5)*w*2,b+(r()-.5)*w*2,1.3,.9)
  }
 }
 g.globalAlpha=1;g.globalCompositeOperation='destination-out';
 for(let i=0;i<3900;i++){
  g.fillStyle=pick(['#0005','#0009','#000b']);
  g.fillRect(r()*263-131,r()*180-200,.4+r()*1.8,.6+r()*1.2)
 }
 // A split in the slate continues through the chalk rather than under it.
 for(const [a,b,u,v] of [[-74,-211,-33,-170],[-33,-170,-14,-153],[7,-60,41,-105],[41,-105,53,-138]]){
  line(g,a,b,u,v,'#0007',1.15)
 }
 return (ctx,_time,hero)=>{
  const dx=hero.x-x,dy=hero.y-y;
  const near=fade((510-hypot(dx,dy))/210);
  // Keep the traveller visible when they go around the back of the slate.
  const behind=fade((186-abs(dx))/44)*fade(-dy/36);
  ctx.globalAlpha=1-.78*behind;
  ctx.drawImage(c.canvas,-220,-288,440,340);
  if(!near)return;
  ctx.globalAlpha*=near*(1-behind);
  ctx.drawImage(g.canvas,-220,-288,440,340);
 }
}
