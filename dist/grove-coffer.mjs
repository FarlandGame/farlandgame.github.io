// An oak coffer on the far bank. The outer staves of the lid rotate about
// its two rear hinges. Its underside is a miniature enamel night sky.
const {PI,cos,sin,max,min,floor}=Math;
const black='#0a0b18',brass=['#69422e','#eaba6e','#9f6233','#512c29','#b78a55'];
const rand=i=>{const f=sin(17.43*i+3.39)*48715;return f-floor(f)};
function grad(c,x,y,u,v,...inks){
 const g=c.createLinearGradient(x,y,u,v);
 inks.forEach((s,i)=>g.addColorStop(i/(inks.length-1),s));return g
}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function facet(c,col,...p){path(c,p);c.closePath();c.fillStyle=col;c.fill()}
function line(c,col,w,...p){path(c,p);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function dot(c,col,x,y,r){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=col;c.fill()}
function stud(c,x,y,r=.94){
 dot(c,'#1e1124',x,y+.24,r*1.23);dot(c,'#995d36',x,y,r);
 dot(c,'#fff1b0',x-r*.27,y-r*.4,r*.51)
}
function bloom(c,x,y,r,h,color){
 c.save();c.translate(x,y);c.scale(r,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 box(c,g,-1,-1,2,2);c.restore()
}
function star(c,x,y,r,s,col){
 facet(c,col,x-r,y,x-r*.18,y-s*.18,x,y-s,x+r*.18,y-s*.18,x+r,y,x+r*.18,y+s*.18,x,y+s,x-r*.18,y+s*.18)
}
function turn(c,paint){
 for(const s of [-1,1]){c.save();c.scale(s,1);paint(s);c.restore()}
}
function strap(c,x,y,h){
 box(c,black,x-4.75,y,9.5,h);
 box(c,grad(c,x-4,y,x+4,y,...brass),x-4,y,8,h);
 box(c,'#33252b',x-2.7,y,5.4,h);
 box(c,grad(c,x-2,y,x+2,y,'#4d3330','#97653b','#683c30'),x-1.95,y,3.9,h);
 box(c,'#ffe0a4',x-3.1,y,.44,h);
 box(c,'#a2754c',x+3.1,y,.43,h)
}
function band(c,y,width,h){
 box(c,black,-width,y,width*2,h);
 box(c,grad(c,0,y,0,y+h,'#80523d','#f3c377','#895132','#482737','#915942'),1-width,y+.5,width*2-2,h-1);
 line(c,'#ffd18c',.58,1-width,y+.9,width-1,y+.9);
 for(const i of [-1,1])for(const j of [26,44])stud(c,i*j,y+h/2,.65)
}
function board(c,y,h,seed,lid){
 const fill=lid?['#0a3032','#136657','#145446','#123539']:['#152b30','#214947','#173734','#11252a'];
 box(c,'#080e1a',-47,y,94,h);
 box(c,grad(c,0,y,0,y+h,...fill),-46,y+.64,92,h-.74);
 line(c,'#bdeacc5e',.37,-45,y+.95,45,y+.95);
 for(let i=0;i<63;i++){
  const n=seed+7*i,x=rand(n)*77-45,b=y+1.4+rand(n+1)*(h-2.3),l=1+rand(n+5)*12;
  line(c,i%3?'#020f1c51':'#9dffdc33',.15+.35*rand(n+4),x,b,x+l*.35,b-.45*rand(n+3),x+l,b+.14)
 }
}
function base(c){
 turn(c,()=>{
  facet(c,black,29,-9,47,-9,46,0,31,0);
  box(c,grad(c,30,0,46,0,...brass),31,-7,14,5.7);
  box(c,'#412b2b',31,-5.7,14,2.5)
 });
 box(c,black,-48,-39,96,35);
 for(let i=0;i<3;i++)board(c,-36+9.25*i,9.25,201*i,false);
 // Tarnish beneath the trim.
 box(c,grad(c,-46,0,46,0,'#0403138e','#0f102000','#0d001780','#0f102000','#04031496'),-46,-35,92,26);
 turn(c,()=>{
  strap(c,35,-36,28);
  for(const y of [-31,-16,-10])stud(c,35,y);
  box(c,'#926337',45,-38,1.6,31);
  line(c,'#e49d5b',.65,46,-35,46,-8);
  facet(c,'#090c15',28,-7,29,-13,42,-13,42,-20,48,-20,48,-7);
  facet(c,grad(c,30,-8,48,-10,...brass),30,-7,30,-12,43,-12,43,-19,47.2,-19,47.2,-7);
  line(c,'#ffda97',.48,30.3,-11.7,43.4,-11.7,43.4,-18.7,47.2,-18.7);
  stud(c,45,-15,.83);
  // Thin engraved shoots, following the grain into the corner clasps.
  const twig='#c4884a';
  c.beginPath();c.moveTo(2,-12);c.bezierCurveTo(20,-12,26,-24,26,-32);
  c.bezierCurveTo(27,-21,21,-25,21,-20);c.bezierCurveTo(21,-15,29,-18,27,-20);
  c.strokeStyle=twig;c.lineWidth=.64;c.stroke();
  facet(c,twig,19,-17,16,-17,14,-21,17,-20);
  facet(c,twig,24,-24,19,-26,19,-30,23,-27);
  star(c,16,-27,1.6,3,'#ffcf8e');
  line(c,'#ffd081b3',.5,28,-32,28,-29,29,-28,29,-15,22,-15,21,-14,18,-14);
  stud(c,28,-31,.62);
  facet(c,'#1a100f',0,-11,7,-16,1,-21,0,-21);
  facet(c,'#0da26f',0,-13,4,-16,0,-20);
  facet(c,'#80f3b7',0,-16,4,-16,0,-20);
  line(c,'#c28b57',.76,0,-12,6,-16,0,-22)
 });
 band(c,-9,49,5.75);
 band(c,-39,49,5.4);
 // Receiver plate for the shackle remains visible when the lid is up.
 facet(c,black,-9,-38,9,-38,9,-31,0,-22,-9,-31);
 facet(c,grad(c,-8,-36,8,-28,...brass),-8,-38,8,-38,8,-32,0,-23,-8,-32);
 facet(c,'#352432',-6,-37,6,-37,6,-32,0,-25,-6,-32);
 box(c,'#160a1d',-3.8,-37,7.6,2.5);
 star(c,0,-31,3.5,4.2,'#ffbf70')
}
function inner(c){
 box(c,black,-47,0,94,42);
 box(c,grad(c,0,0,0,42,...brass),-46,.5,92,41);
 box(c,'#0d101f',-43,3,86,36);
 box(c,grad(c,0,3,0,39,'#12162e','#43325f','#1c3c40','#0e1823'),-40,5,80,32);
 bloom(c,0,20,32,20,'#743fc684');
 for(let i=1;i<54;i++)dot(c,i%3?'#e6e3c2ad':'#ffe7b9',rand(i)*74-37,7+26*rand(i+60),.16+.26*rand(i-8));
 turn(c,()=>{
  line(c,'#bc905e',.61,0,35,32,35,38,29,38,12,31,6,0,6);
  line(c,'#bd8958',.69,31,7,31,13,38,13);
  star(c,17,20,2.2,3.8,'#ffdfa0');
  star(c,26,25,1.4,2.35,'#e0b17c');
  star(c,29,15,1.65,2.6,'#f2d2a4');
  for(let y of [3,37])stud(c,44,y,.81)
 });
 c.beginPath();c.arc(0,20,12,0,PI*2);c.strokeStyle='#efc287';c.lineWidth=.62;c.stroke();
 c.beginPath();c.arc(0,20,9,-1.04,1.04,true);
 c.bezierCurveTo(-5,26,-5,14,4.56,12.25);c.fillStyle='#ffdc94';c.fill();
 star(c,4,20,3,4.2,'#fff8d2')
}
function latch(c){
 facet(c,black,-13,-43,-8,-47,8,-47,13,-43,13,-27,8,-22,-8,-22,-13,-27);
 facet(c,grad(c,0,-46,0,-22,'#fff6bf','#f6c35b','#cd702c','#754127','#efb851'),-12,-42,-8,-46,8,-46,12,-42,12,-27,8,-23,-8,-23,-12,-27);
 facet(c,grad(c,-9,-42,7,-24,'#693421','#ffdf7c','#b26829','#482828'),-10,-41,-7,-44,7,-44,10,-41,10,-28,7,-25,-7,-25,-10,-28);
 facet(c,grad(c,-7,-43,6,-24,'#ffa636','#fffab5','#ffda61','#cd6a21'),-8.9,-40.5,-6.5,-43,6.5,-43,8.9,-40.5,8.9,-28.6,6.5,-26,-6.5,-26,-8.9,-28.6);
 for(let i of [-1,1])for(let j of [-1,1])stud(c,i*7,-34.5+j*5.8,.68);
 function keyhole(f,r,w,y){
  dot(c,f,0,-35,r);
  facet(c,f,0,-35-r*.6,w,y,-w,y)
 }
 keyhole('#ffecab',4.22,3.18,-27.5);
 keyhole('#8b4a20',4,3,-28.25);
 keyhole('#100b1a',3.48,2.5,-28.65)
}
// Paint stationary detail once. Offscreen surfaces stay below 600×520.
let plates;
function patina(c){
 const {width:w,height:h}=c.canvas,surface=c.getImageData(0,0,w,h),d=surface.data;
 let seed=8317;
 for(let i=0;i<d.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  if(!d[i+3])continue;
  const n=((seed>>>27)-15.5)*.72;
  d[i]+=n;d[i+1]+=n;d[i+2]+=n
 }
 c.putImageData(surface,0,0)
}
function plate(x,y,w,h,paint){
 const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w*5,h*5):document.createElement('canvas');
 a.width=w*5;a.height=h*5;
 a.addEventListener('contextlost',()=>{plates=null},{once:true});
 const c=a.getContext('2d',{willReadFrequently:true});
 c.scale(5,5);c.translate(-x,-y);c.lineCap=c.lineJoin='round';paint(c);patina(c);
 return ctx=>ctx.drawImage(a,x,y,w,h)
}
function outside(c){
 for(let i=0;i<6;i++)board(c,i*9,9,881+i*149,true);
 box(c,grad(c,-46,0,46,0,'#0403139a','#0f102000','#0d001727','#0f102000','#04031496'),-46,0,92,54);
 turn(c,()=>{
  strap(c,35,0,54);strap(c,45,0,54);
  for(let y=3;y<54;y+=10){stud(c,35,y);stud(c,45,y,.68)}
  line(c,'#d3aa67',.7,0,19,18,19,24,24,28,24,28,43,12,43,9,46,0,46);
  star(c,21,33,3,6,'#ffe6a0');
  star(c,15,30,1.1,2.8,'#c79764');
  line(c,'#9e8756',.51,26,39,26,34,22,39,12,39);
  dot(c,'#ffda92',26,30,.59)
 });
 band(c,48,50,6);
 facet(c,'#2a1421',-12,54,-12,29,0,21,12,29,12,54);
 facet(c,grad(c,-10,33,10,48,...brass),-10,54,-10,30,0,23,10,30,10,54);
 facet(c,'#43272a',-8,49,-8,31,0,25,8,31,8,49);
 star(c,0,36,5.2,9.2,'#efc672');
 for(const s of [-1,1])stud(c,s*7.8,50.5)
}
function topPlate(){
 const a=document.createElement('canvas');a.width=520;a.height=270;
 a.addEventListener('contextlost',()=>{plates=null},{once:true});
 const c=a.getContext('2d',{willReadFrequently:true});c.scale(5,5);c.translate(52,0);outside(c);patina(c);return a
}
export function warmCoffer(){
 if(typeof document==='undefined')return;
 if(!plates){
  const lid=topPlate();
  plates={face:plate(-52,-41,104,43,base),back:plate(-50,-2,100,46,inner),
   lock:plate(-15,-49,30,29,latch),closed:plate(-52,-69,104,33,c=>hood(c,0,{lid})),lid}
 }
 return plates
}
function hood(c,open,p){
 const a=1.265+1.965*open,k=cos(a);
 if(k<-.002){
  c.save();c.translate(0,-51+42*k);c.scale(1,-k);p.back(c);c.restore()
 }
 const start=min(PI,a),y=phi=>-51+21*(k-cos(phi-a)),top=y(start),lip=y(PI);
 if(lip-top>.05){
  box(c,black,-49,top,98,lip-top);
  const slices=17;
  for(let i=0;i<slices;i++){
   const phi=start+(PI-start)*i/slices,next=start+(PI-start)*(i+1)/slices;
   const dy=y(next)-y(phi);
   // Material travels with the lid. Only the near-facing staves show.
   const sy=(phi-1.265)/(PI-1.265)*270;
   c.drawImage(p.lid,0,sy,520,(270-sy)/(slices-i),-52,y(phi),104,dy+.22)
  }
  const reflection=grad(c,0,top,0,lip,'#d1ffffb9','#85d1d233','#90390002','#36112748');
  box(c,reflection,-48,top,96,lip-top);
  line(c,'#efebc8',.61,-47,top,47,top)
 }
 if(open>0){c.save();c.globalAlpha*=min(1,open*6);band(c,lip-1.6,48,3.1);c.restore()}
}
function lock(c,p,u,t){
 if(u>=1)return;
 const pop=min(1,u/.32),drop=max(0,(u-.36)/.64);
 c.save();c.globalAlpha*=1-drop**2;
 c.translate(0,-33);c.rotate(-.64*drop+.10*sin(PI*pop));c.translate(-10*drop,33+33*drop**2-9*drop);
 c.save();c.translate(-6,-43-4*pop);c.rotate(-pop*.39);
 c.beginPath();c.moveTo(0,7);c.lineTo(0,-2);c.bezierCurveTo(0,-11,12,-11,12,-2);c.lineTo(12,2);
 for(const [col,w] of [[black,5.3],['#9c632c',3.75],['#ffdc8c',2],['#fffae2',.63]]){
  c.lineWidth=w;c.strokeStyle=col;c.stroke();c.translate(-.29,-.23)
 }
 c.restore();
 p.lock(c);
 const pulse=(.5+.5*sin(t*2.7))**5;
 bloom(c,0,-34,23,22,'#ffc43535');
 star(c,-9,-42,1+2*pulse,1+4*pulse,'#ffffdc');
 if(u>0)bloom(c,0,-34,15+7*pop,16+5*pop,'#65ffd389');
 c.restore()
}
export function drawRim(c,t){
 c.save();warmCoffer().face(c);
 line(c,'#f7cbffca',.63,-41,-38.7,41,-38.7);
 c.restore()
}
export function drawCoffer(c,open,unlock,t,reduced=false){
 const p=warmCoffer(),clock=reduced?0:t;
 c.save();c.lineCap=c.lineJoin='round';
 bloom(c,0,-1,65,7,'#050410de');
 box(c,black,-47,-51,94,14);
 box(c,grad(c,0,-51,0,-38,'#c38446','#39202f','#0c091c','#24112d'),-45,-51,90,13);
 if(open){
  turn(c,()=>{
   box(c,grad(c,41,-51,47,-51,...brass),41,-51,6,13);
   box(c,'#ffe1b1',41,-50,1.2,11);
   box(c,grad(c,0,-54,0,-49,...brass),28,-54,12,5);
   for(const x of [30,37])line(c,'#412837',.8,x,-54,x,-49)
  });
  c.save();c.globalAlpha*=open;
  box(c,grad(c,0,-50,0,-38,'#160c1c','#6824a0','#eea9ff'),-41,-50,82,12);
  c.restore();hood(c,open,p);
  c.save();c.globalAlpha*=open;
  bloom(c,0,-42,54,46,'#933dfc94');bloom(c,0,-42,38,14,'#ffe3ffff');c.restore()
 }else p.closed(c);
 p.face(c);lock(c,p,unlock,clock);c.restore()
}
