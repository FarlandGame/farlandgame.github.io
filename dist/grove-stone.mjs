// The northeast clearing belongs to the original walk only.
const {abs,sin,cos,min,max,hypot,floor}=Math;
const x=1310,y=-1930;
export const stone={
 x,y,front:[x,y+205],
 hit(a,b){return abs(a-x)<164&&b>y-240&&b<y+12},
 obscuredBy(a,b,kind,s){
  const u=abs(a-x),v=b-y;
  if(kind==='rock')return u<178&&v> -50&&v<96;
  // Test the tapered crowns too, not just the trunks.
  return kind==='tree'&&v>0&&v<425*s+6&&u<130+max(10,125*s-.29*v)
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
 const edge=[-175,-15,-169,-75,-162,-89,-164,-142,-151,-190,-126,-220,-85,-232,-78,-241,-21,-253,21,-251,38,-245,87,-242,123,-223,128,-208,144,-201,158,-158,155,-136,170,-111,176,-57,172,-40,183,-8,139,7,62,10,-99,10,-136,3];
 const face=[-151,-29,-144,-91,-147,-119,-134,-177,-110,-204,-67,-216,-55,-223,-4,-228,41,-222,78,-224,110,-204,119,-186,127,-178,136,-149,133,-132,145,-104,153,-36,121,-15,24,-10,-98,-13];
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
 seam([-148,-182,-121,-217,-82,-232,-75,-239,-22,-251,22,-248,41,-243],'#d8edf4de','#92aec7');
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
 for(const tuft of [[-117,-215,32],[-86,-229,22],[29,-244,24],[106,-222,27],[-151,-92,16],[155,-106,11]])moss(...tuft);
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
 const g=layer();g.lineJoin='round';g.textAlign='center';
 // Dark upper bevel, sky-lit lip and inlaid colour inside each cut.
 function cut(tint,ink,draw){
  for(const [dy,colour,expand] of [[2,'#b6cce39e',3],[-2,'#050815',4],[0,'#0c1120',2],[0,ink,0]]){
   g.save();g.translate(0,dy);g.fillStyle=g.strokeStyle=colour;
   if(!expand){g.shadowColor=tint;g.shadowBlur=7}
   draw(expand);g.restore()
  }
 }
 function name(s,v,size,top,base,tint){
  g.font='bold '+size+'px Georgia, "Times New Roman", serif';
  cut(tint,wash(g,0,v-size*.8,0,v+5,base,top,top,base),extra=>{
   if(extra){g.lineWidth=extra;g.strokeText(s,0,v,251)}
   else g.fillText(s,0,v,251)
  })
 }
 name('Anime',-156,43,'#e3fff0','#62cdb4','#43e4ad9a');
 name('Farland_game',-102,39,'#f8edff','#c098fb','#b470ffad');
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1);
  poly(g,[69,-172,79,-176,115,-172,79,-168],'#0e1423');
  poly(g,[70,-171,79,-174,112,-171,79,-170],'#b9f6cece');g.restore()
 }
 const toward=Math.atan2(y-hut[1],x-hut[0]);
 const monitor=new Path2D('M-92 -69h52v32h-52z M-66 -37v9 M-80 -28h28');
 const folder=new Path2D('M-78 -44v-19h9l4 4h12v15z M-78 -54h25');
 const shaft=new Path2D('M-44 0h126 M-44 0l19 -11 M-44 0l19 11 M54 0l13 -9 M54 0l13 9 M69 0l13 -9 M69 0l13 9');
 cut('#ffbc5355',wash(g,0,-68,0,-28,'#e8b467','#fff3c8','#ffd684'),extra=>{
  g.lineWidth=extra+3.2;g.stroke(monitor);
  g.lineWidth=extra+2.6;g.stroke(folder);
  g.translate(26,-56);g.rotate(toward);g.lineWidth=extra+4.1;g.stroke(shaft)
 });
 // A few flecks cut across the letters so the surface stays continuous.
 g.globalCompositeOperation='destination-out';g.fillStyle='#0005';
 for(let i=0;i<680;i++)g.fillRect(r()*260-130,r()*168-191,r()*2,.4+r()*1.6);
 const dust=Array.from({length:15},()=>[r()*358-179,r()*6.28,r()*52]);
 return (ctx,t,hero)=>{
  const dx=hero.x-x,dy=hero.y-y;
  const near=fade((510-hypot(dx,dy))/210);
  // Keep the traveller visible when they go around the back of the slate.
  const behind=fade((186-abs(dx))/44)*fade(-dy/36);
  ctx.globalAlpha=1-.78*behind;
  ctx.drawImage(c.canvas,-220,-288,440,340);
  if(!near)return;
  ctx.globalAlpha*=near*(1-behind);
  ctx.drawImage(g.canvas,-220,-288,440,340);
  light(ctx,0,-155,145,'#69f4bd12',.38);
  light(ctx,0,-104,176,'#b367fa21',.35);
  light(ctx,-66,-49,55,'#ffbf4d24');
  const beat=(t*.37)%1;
  light(ctx,99-119*beat,-68+19*beat,20,beat<.84?'#ffe59246':'#ffda7413');
  for(const [u,a,h] of dust){
   const px=u+sin(t+a)*8,py=-h+sin(t*.55+a)*13-6,b=.6+.56*cos(a+t*1.6);
   if(b<.1)continue;
   light(ctx,px,py,11*b,a>3?'#60ffd76f':'#b784ff8f');
   oval(ctx,px,py,1.6*b,1.6*b,'#e0faff')
  }
 }
}
