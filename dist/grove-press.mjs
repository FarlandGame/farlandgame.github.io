// The west forge. All dimensions are stage coordinates with the anvil at y=0.
// The two mirrored dies share one score, so the jaw faces, sparks and sound
// meet on the same frame even after a dropped animation frame.
import {haze} from './grove-ravine.mjs';
const {PI,sin,min,max,floor,exp}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const rand=i=>{const f=sin(i*67.63+51)*8263.649;return f-floor(f)};
function facet(c,col,...p){
 c.fillStyle=col;c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fill()
}
function thread(c,col,w,...p){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.stroke()
}
function strip(c,x,y,X,Y,...colors){
 const f=c.createLinearGradient(x,y,X,Y);
 for(let i=0;i<colors.length;i++)f.addColorStop(i/(colors.length-1),colors[i]);
 return f
}
function box(c,col,x,y,w,h){
 c.fillStyle=col;c.fillRect(x,y,w,h)
}
function dot(c,col,x,y,r){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
// Cache only small strips. Nothing here depends on the player's screen size.
const etchings=new Map();
function plate(id,w,h,d,paint){
 let v=etchings.get(id);
 if(v)return v;
 v=document.createElement('canvas');v.width=w*d;v.height=h*d;
 v.addEventListener('contextlost',()=>etchings.delete(id),{once:true});
 const b=v.getContext('2d',{willReadFrequently:true});b.scale(d,d);b.lineJoin='round';
 paint(b);etchings.set(id,v);return v
}

export {plate,strip,thread,box,facet,dot,rand,ease,clamp};
// Hand stamped iron, abraded edges and hammer marks. Use the same patina
// on the advancing block, polished shafts and the fixed foundation.
const steel=['#161b29','#47516b','#d4e4f4','#667795','#202231','#130e1c','#895342','#241420'];
const copper=['#391a22','#c47242','#fff2b1','#af5a30','#551e19','#310f16','#8a3723','#371a18'];
function bolt(c,x,y,r){
 dot(c,'#080715',x,y+r*.2,r*1.28);
 dot(c,'#7c4d3e',x,y,r);
 facet(c,'#373648',x-r*.85,y,x-r*.56,y-r*.7,x+r*.5,y-r*.73,x+r*.83,y,x+r*.41,y+r*.66,x-r*.5,y+r*.63);
 thread(c,'#efb575',r*.19,x-r*.85,y,x-r*.54,y-r*.7,x+r*.46,y-r*.73);
 thread(c,'#0a0b18',r*.25,x-r*.47,y+r*.2,x+r*.47,y-r*.2)
}
function wear(c,x,y,w,h,n,seed){
 for(let i=0;i<n;i++){
  const j=seed+7*i,a=x+w*rand(j),b=y+h*rand(j+1),r=rand(j+2);
  box(c,r>.82?'#ffe2a05e':r>.68?'#cb622742':'#05081465',a,b,.34+rand(j+3)*1.6,.24+rand(j+4)**4*2);
  if(r>.94)thread(c,'#ffdfb558',.38,a,b,a+1.8,b-.8,a+3.5,b-3.3)
 }
}
function conduit(c,x,y,w,r,palette){
 box(c,'#070613',x-1,y-r-1,w+2,2*r+2);
 box(c,strip(c,0,y-r,0,y+r,...palette),x,y-r,w,r*2);
 thread(c,'#fff3d489',.55,x+1,y-r*.52,x+w-2,y-r*.52)
}
function socket(c,x,y,r){
 for(let i=0;i<2;i++){
  const s=i?r*.88:r;
  conduit(c,x-5+i*6,y,5,s,i?copper:steel);
  thread(c,'#111022',.9,x+1+i*5,y-s,x+1+i*5,y+s)
 }
}
function cylinder(c){
 c.translate(0,130);
 for(const y of [-89,-21,-54]){
  const r=y===-54?20:10;
  conduit(c,52,y,171,r,steel);
  // Axial wear lines, oil and rings on the moving piston rods.
  for(let i=0;i<26;i++){
   const u=71+rand(81+i)*122,v=y-r+rand(124+i)*r*2;
   thread(c,i%3?'#10091755':'#ffe5b959',.35,u,v,u+rand(i)*25,v)
  }
  for(let x of [71,78,85,116,119,124,146,149,154,181])thread(c,'#0e0d20a1',.81,x,y-r,x,y+r);
  socket(c,75,y,r+3)
 }
 // Cast body, with raised seams, a copper binding and steel strike face.
 facet(c,'#070714',0,0,0,-104,6,-110,33,-110,37,-106,54,-106,67,-95,67,-76,78,-69,78,-38,67,-31,67,-16,56,-5,35,-5,31,0);
 facet(c,strip(c,7,-108,41,-4,'#ada6a0','#495269','#2a2333','#161422','#674034'),3,-3,3,-102,9,-108,31,-108,35,-104,52,-104,65,-92,65,-74,76,-68,76,-40,64,-32,64,-17,54,-7,34,-7,31,-3);
 thread(c,'#c4d4e2',1.31,6,-104,11,-108,31,-108,35,-104,52,-104,65,-92);
 thread(c,'#a6613a',1,65,-18,54,-7,35,-7,31,-3,10,-3);
 facet(c,'#171523',25,-98,49,-98,59,-88,59,-68,71,-62,71,-45,57,-38,57,-21,50,-14,25,-14);
 facet(c,strip(c,0,-89,0,-17,'#5a4444','#341e2d','#1a1020','#342b38'),29,-95,48,-95,56,-87,56,-68,67,-60,67,-47,54,-39,54,-22,49,-17,29,-17);
 // A pair of faded chevrons point into the die, painted across the ribs.
 for(let x of [30,41]){
  facet(c,'#090815',x,-55,x+10,-72,x+17,-72,x+7,-55,x+17,-38,x+10,-38);
  facet(c,strip(c,0,-70,0,-40,'#cc6c37','#ffc466','#b25124'),x,-56,x+9,-72,x+15,-72,x+6,-56,x+15,-40,x+9,-40);
  thread(c,'#ffeaa271',.7,x,-56,x+9,-72,x+13,-72)
 }
 for(const y of [-86,-25]){
  conduit(c,28,y,29,4,steel);
  bolt(c,45,y,4.2)
 }
 // Stacked, replaceable steel blocks with a warm rim on the inner face.
 box(c,'#0a0614',0,-103,24,103);
 for(let i=0;i<5;i++){
  const y=-103+i*20.55;
  facet(c,strip(c,0,y,22,y+8,'#fbda98','#743d36','#33405c','#918589','#373145','#171122'),
   .1,y+2,4,y,20,y,22,y+3,22,y+17,19,y+19.8,2,y+19.8,.1,y+18);
  thread(c,'#fff0cf',.75,.5,y+3,4,y+.5,19,y+.5);
  thread(c,'#130d1b',1.1,2,y+18,19,y+18,21,y+16);
  bolt(c,13,y+9.6,2.65);
  thread(c,'#fff1ae',.71,.5,y+3,.5,y+14);
  for(let j=0;j<3;j++){
   const a=y+4+rand(j+i*3)*11;
   thread(c,'#211427ba',.55,2,a,6+j,a-1.65)
  }
 }
 box(c,strip(c,21,0,31,0,...copper),21,-109,9.5,107);
 for(let i=0;i<5;i++){
  const y=-99+22*i;
  thread(c,'#180b19',1,21,y,31,y);thread(c,'#efbe7899',.7,21,y+1,31,y+1)
 }
 for(const y of [-96,-15,-55])bolt(c,y===-55?65:36,y,2.6);
 wear(c,3,-100,52,92,512,429);
 // Guard strip with an inset row of emissive slits.
 box(c,'#0b0b18',32,-121,21,15);
 conduit(c,31,-112,24,4,steel);
 bolt(c,62,-55,4.2);
 thread(c,'#e2c096',.82,32,-119,34,-121,52,-121);
 for(let j=0;j<4;j++)box(c,'#8d2810',34+4.7*j,-119,3.5,6)
}
function pedestal(c){
 c.translate(0,146);
 for(let y of [-103,-16]){
  conduit(c,11,y,116,10,copper);socket(c,38,y,12);
  for(let j=0;j<9;j++)conduit(c,64+j*6,y,4,12,steel)
 }
 conduit(c,14,-55,126,35,steel);
 socket(c,43,-55,38);
 for(let i=0;i<9;i++)conduit(c,60+6*i,-55,4,37,copper);
 facet(c,'#080811',0,1,0,-110,16,-129,40,-129,57,-114,57,2);
 facet(c,strip(c,0,-99,53,-40,'#6e6a72','#39354a','#22182b','#693627','#1c121e'),
  3,0,3,-108,17,-126,39,-126,53,-112,53,0);
 thread(c,'#ebcfab',1,4,-108,18,-126,39,-126,50,-114);
 for(let y of [-89,-21,-54]){
  const s=y===-54?23:12;
  socket(c,5,y,s);
  conduit(c,7,y,28,s,steel);
  socket(c,35,y,s+1.5)
 }
 for(const y of [-114,-7])for(const x of [19,38])bolt(c,x,y,3);
 wear(c,7,-104,45,100,196,35)
}
function floorPanel(c){
 c.translate(0,14);
 box(c,'#090817',0,0,160,162);
 box(c,strip(c,0,-11,0,6,'#100919','#433545','#685264','#211722'),0,-11,160,19);
 box(c,'#ffc57e',0,.1,160,.92);
 box(c,'#ad5329',0,2,160,.51);
 for(let i=0;i<4;i++){
  const x=i*40;
  thread(c,'#10111a',1,x,-9,x+1,0,x+1,8);
  thread(c,'#b78e76',.72,x+1,-9,x+2,0,x+2,5);
  facet(c,strip(c,0,8,0,42,'#6b5a5a','#302435','#15101e','#482731'),x,8,x+39,8,x+39,28,x+33,35,x+6,35,x,29);
  thread(c,'#bd8970',.76,x,9,x+39,9);
  bolt(c,x+7,16,2.25);bolt(c,x+32,16,2.25);
  for(let j=0;j<4;j++){
   const X=x+12+4.25*j;
   box(c,'#150b19',X,14,3,14);
   box(c,strip(c,0,14,0,25,'#531529','#ef6530','#ffcb73'),X+.66,15,1.61,11)
  }
  thread(c,'#604347',1,x+5,33,x+32,33,x+36,29)
 }
 box(c,strip(c,0,38,0,104,'#271721','#97402b','#401a22','#0c0814'),0,39,160,66);
 for(let i=0;i<18;i++){
  const x=i*9.3;
  box(c,'#160f1f',x,40,6,60);box(c,'#58303a',x,40,.92,58)
 }
 for(let y of [40,76])conduit(c,0,y,160,3,steel);
 for(let x of [39,119]){
  facet(c,'#0b0914',x-13,36,x+13,36,x+10,73,x+17,89,x-16,89,x-9,70);
  thread(c,'#644343',.88,x-13,36,x-9,70,x-16,89);
  bolt(c,x,49,4)
 }
 wear(c,0,-7,158,40,278,308);
 box(c,strip(c,0,33,0,93,'#0d061500','#110b1e43','#0b0916d0','#070714'),0,33,161,128)
}
const die=()=>plate('die',227,136,3,cylinder);
const base=()=>plate('seat',140,150,2,pedestal);
const foundation=()=>plate('rail',160,176,2,floorPanel);
export const warmPress=[die,base,foundation];
export function anvil(c,half,impact,floorDepth){
 c.save();
 const deck=foundation();
 box(c,'#070714',-half,0,half*2,1900);
 for(let i=floor(-half/160);i*160<half;i++)c.drawImage(deck,i*160,-14,160.24,176);
 // Tall screens see the underside of the stamping bed. Keep the steel
 // supports in shadow, rim-lit by the spill from the furnace below.
 if(floorDepth>78){
  haze(c,0,182,202,108,'#85332268');
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   for(let j=0;j<3;j++){
    const x=63+65*j;
    thread(c,'#0a0812',9,x-55,86,x+3,159,x+11,161);
    thread(c,'#623331',.84,x-58,88,x,163);
    thread(c,'#0d0b1a',21,x,85,x,256);
    thread(c,'#331d28',2,x-10,91,x-10,245);
    for(let y of [121,153,160,213])thread(c,'#170f1a',5,x-15,y,x+15,y)
   }
   thread(c,'#070612',9,0,161,217,161);thread(c,'#603235',.55,0,165,217,165);
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(-7,82+i*6);c.quadraticCurveTo(72+i*13,130+30*i,212,86);
    c.strokeStyle='#080714';c.lineWidth=i+1.2;c.stroke()
   }
   c.restore()
  }
  box(c,strip(c,0,80,0,263,'#07071400','#07071467','#070714'),-half,80,2*half,186)
 }
 haze(c,0,0,188,15,'#fe75324a');
 if(impact>0&&impact<1){
  c.globalAlpha*=exp(-impact*4);haze(c,0,26,197,59,'#e95522af')
 }
 c.restore()
}
// Each half of the mill travels in world units, measured from the seam.
// The catch is audible at -450 ms. The flywheel still has to drive the last
// stroke, so we let the cylinders kick back against the jam for one beat.
export function opening(d){
 if(d<-.76)return 100-6*ease((d+1.16)/.1)+10*ease((d+.91)/.15);
 if(d<-.45){
  const u=(d+.76)/.31;
  return 104-58*u*u*(1.5-.5*u)
 }
 if(d<-.34){
  const u=(d+.45)/.11;
  return 46-4*ease(u)-3.1*sin(u*PI*2)*(1-u)
 }
 if(d<-.14)return 42-13*ease((d+.34)/.2);
 if(d<0){
  const u=(d+.14)/.14;
  return 29*(1-u*u*(.55+.45*u))
 }
 if(d<.55)return d<.09?5*sin(PI*d/.09)*exp(-d*13):0;
 return 97*ease((d-.55)/.58)+3*ease((d-1.13)/.23)
}
export function recoil(d,reduced){
 if(reduced||d<-.45)return 0;
 return d<0?.65*sin((d+.45)*115)*ease(-d/.07):exp(-d*10)*2.35*sin(d*65)
}
export function press(c,half,d,reduced){
 const gap=opening(d),block=die(),frame=base();
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  // Fixed pipework under the movable, glinting triple piston.
  if(half>285)for(let y of [-104,-74,-32,-13])conduit(c,290,y,half-280,7,steel);
  const force=recoil(d,reduced);
  c.translate(0,force);
  c.drawImage(block,gap-.2,-130,227,136);
  c.drawImage(frame,195,-146,140,150);
  const charge=clamp((d+1.16)*3.3)*(1-ease((d-.53)/.49));
  if(charge){
   c.globalAlpha=charge;haze(c,gap+43,-116,39,22,'#ff2916bf');
   const load=clamp((d+.45)/.36);
   box(c,'#581519',gap+33,-119,19,6);
   for(let j=0;j<4;j++){
    if(d<[-1.16,-.76,-.45,-.14][j])break;
    box(c,'#ff411e',gap+33.4+j*4.7,-119,4.5,6);
    box(c,'#fff3bf',gap+34+j*4.7,-118,3.4,3.7)
   }
   if(load){
    c.globalAlpha*=load;
    haze(c,gap+1,-19,24,37,'#fa42ff98');
    haze(c,gap+43,-116,52,17,'#ff452b8e');
    c.globalAlpha=charge
   }
   haze(c,gap+1,-48,16,81,'#ff56226e');
   thread(c,'#ffe59d',1,gap+1,-95,gap+1,-7)
  }
  c.restore()
 }
}
