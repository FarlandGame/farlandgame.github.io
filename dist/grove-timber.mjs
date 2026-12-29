// The bridge is a row of flexible bays. Paint their material layers once at
// two texels per world unit; only the weight, wind and light move each frame.
const {PI,sin,cos,abs,min,max,floor}=Math;
const bays=12,W=120;
const rand=i=>{const f=sin(i*131.252+6.85)*14567.733;return f-floor(f)};
// A tiny stipple plate breaks up the specular edges of wet wood and cord.
let patina;
function wear(c,x,y){
 if(!patina)patina=plate(146,146,0,0,g=>{
  const p=g.createImageData(292,292);
  let s=537143;
  for(let i=0;i<p.data.length;i+=4){
   s=(Math.imul(s,1664525)+1013904223)>>>0;
   const bright=s>3880000000;
   p.data[i]=bright?192:4;p.data[i+1]=bright?205:9;p.data[i+2]=bright?242:25;
   p.data[i+3]=(s>>>17)&85
  }
  g.putImageData(p,0,0)
 });
 c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.62;c.translate(x,y);patina(c);c.restore()
}
function plate(w,h,ox,oy,paint,res=2){
 const a=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w*res,h*res):document.createElement('canvas');
 if(a.width!==w*res)a.width=w*res;
 if(a.height!==h*res)a.height=h*res;
 const g=a.getContext('2d',{willReadFrequently:true});
 g.scale(res,res);g.translate(ox,oy);g.lineJoin=g.lineCap='round';paint(g);
 return c=>c.drawImage(a,-ox,-oy,w,h)
}
function rect(c,f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(c,p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function line(c,f,w,...p){path(c,p);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function shape(c,f,...p){path(c,p);c.closePath();c.fillStyle=f;c.fill()}
function ellipse(c,f,x,y,r,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.fillStyle=f;c.fill()}
function fade(c,x,y,w,h,...colors){
 const g=c.createLinearGradient(x,y,w,h);
 colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g
}
function stud(c,x,y,r){
 ellipse(c,'#0c0a1a',x+.1,y+.46,r*1.32,r);
 ellipse(c,'#675047',x,y,r,.83*r);
 ellipse(c,'#d6ccac',x-.25*r,y-.42*r,.61*r,.37*r)
}
// Cross-lit three-strand cord with a darker splice on its lee side.
function cord(c,x,y,b,h,d,hot=false){
 const dx=b-x,dy=h-y,L=Math.hypot(dx,dy);
 if(L<.01)return;
 c.save();c.transform(dx/L,dy/L,-dy/L,dx/L,x,y);
 line(c,'#090815',d+.75,0,0,L,0);
 const body=hot?'#804f3f':'#474250',lit=hot?'#f4aa65':'#9daebd',lo=hot?'#c4713a':'#796057';
 rect(c,body,-.1,-d*.45,L+.2,d*.9);
 rect(c,lit,0,-d*.48,L,d*.19);
 rect(c,lo,0,d*.2,L,d*.12);
 const turns=Math.ceil(L/(d*.82));
 for(let light=0;light<2;light++){
  c.beginPath();
  for(let i=0;i<turns;i++){
   const q=L*i/turns;
   if(light){c.moveTo(q+d*.21,-d*.39);c.lineTo(q+d*.43,-d*.08)}
   else{c.moveTo(q,-d*.42);c.lineTo(q+d*.48,d*.44)}
  }
  c.strokeStyle=light?(hot?'#f6b96cc9':'#aab6c794'):'#130f23b5';c.lineWidth=d*(light?.13:.27);c.stroke()
 }
 c.restore()
}
function lashing(c,x,y,r,hot){
 c.save();c.translate(x,y);c.rotate(-.18);c.scale(r,r);
 for(let j=-1;j<=1;j++)cord(c,-5,j*3,5,j*3-1,3,hot);
 cord(c,-3.5,-5.2,4.2,4.4,2.5,hot);c.restore()
}
function cable(c,y,sag,d,hot){
 const py=a=>y+4*a*(1-a)*sag;
 for(let i=0;i<10;i++)cord(c,i*12,py(i/10),i*12+12,py((i+1)/10),d,hot)
}
// Brief fragments of the traveller's binary script show through the stain.
function marks(c,n,x,y,size){
 c.save();c.translate(x,y);c.scale(size,size);
 for(let i=0;i<3;i++){
  const k=rand(n+31*i),ink=k>.58?'#c3f5ffb8':'#cae4f695';
  if(k>.5)line(c,ink,.84,1,1,2,0,2,5,.5,5,3,5);
  else line(c,ink,.8,.4,.4,2.6,.4,2.6,5,.4,5,.4,.4);
  c.translate(4.6,.01)
 }
 c.restore()
}
function board(c,n,heat){
 const k=n*309,r=q=>rand(q+k);
 const l=.4+r(4)*.7,b=30-r(7),a=-13-r(3)*6,z=11+r(5)*5;
 const wood=['#554946','#62493c','#746154','#423949','#60453f'][floor(r(201)*5)];
 const edge=z-1-r(8);
 shape(c,'#0b0b18',l+1,a-1,b-2,a-1,b,z+7,b-4,z+10,2,z+9,l,z+6);
 shape(c,fade(c,0,z,0,z+9,'#6a4a38','#432527','#261729'),l,z-2,b,z-2,b,z+5,b-4,z+7,3,z+7,l,z+5);
 for(let i=0;i<18;i++){
  const x=2+r(33+i)*26;
  rect(c,i%3?'#0c0c1c75':'#d7894e5e',x,z,.4+r(i),2+r(51+i)*5)
 }
 c.save();
 const notch=4+r(9)*14,chip=r(49)**3*8;
 shape(c,fade(c,0,a,0,z,'#252639','#4b4043',wood,'#2f2630','#654938'),l+1,a,l+3,a-1,b-12,a+.33,b-10,a+chip,b-9,a+1,b-1,a+2,b,edge-4,b-1,z-1,notch+2,z,notch,z-3,notch+.7,z,l,z-1,l+.5,z-6);
 c.clip();
 // Lengthwise grain curves around the knot. Specular scratches follow it.
 const kx=r(77)*18+6,ky=r(78)*17-8;
 for(let i=0;i<39;i++){
  const x=.4+r(98+i)*29,warp=(n%3?3:.8)/(1+abs(x-kx))*(x>kx?1:-1);
  const start=a+r(145+i)*14;
  line(c,['#23162387','#ffe2ba44','#160d22a8','#dfb68266'][i%4],r(i+175)*1.12+.27,x,start,x-.4,ky-4,x+warp,ky,x,ky+5,x+r(70+i)*2-1,z-r(i)*5)
 }
 if(n%3===1){ellipse(c,'#b4846159',kx,ky,2.1,4);ellipse(c,'#1a0e1dcd',kx,ky,1.7,2.8)}
 for(let i=0;i<3;i++){
  const x=r(i+78)*26+2;
  line(c,'#120e20cf',1,x,a,x+.3,a+3,x+2,a+7,x+2,a+8+r(i)*7)
 }
 // Water in the worn centre of each board catches the sky.
 rect(c,fade(c,0,a,0,z,'#426fa754','#81b8e740','#3849774a','#120c2300'),0,a,30,z-a);
 for(let i=0;i<8;i++)rect(c,'#d2eaf955',r(265+i)*29,r(257+i)*12-12,1+r(i)*5,.29+r(i+3)*.43);
 if(heat>0){c.globalAlpha=heat*.86;rect(c,fade(c,0,0,0,z,'#e8934800','#e87a385c','#ed9646c7'),0,0,30,z)}
 c.globalAlpha=.74;
 if(n%4===1||n%7===0)marks(c,n,5+r(38)*8,-8+r(24)*7,1.04);
 c.restore();
 line(c,'#afc6debd',1.2,l+1,a+.3,b-12,a+.55,b-10,a+chip,b-9,a+1,b-1,a+2);
 line(c,heat>.4?'#eaab63':'#998074',1,l+1,z-1,notch-.4,z,notch+2,z-1,b-1,edge);
 line(c,'#251829',.8,notch,z-1,notch+.5,z-6,notch-1,z-8);
 stud(c,5.7,a+4,1.45);stud(c,24.3,z-4,1.72)
}
function moss(c,x,y,n,length){
 const color=['#101829','#1b3536','#28504d','#4f765a','#8eb87b'];
 for(let d=0;d<length;d+=2){
  const a=x+2*sin(d*.17),b=y+d,k=n+34*d;
  line(c,'#151829',1.3,a,b,x+2*sin((d+2)*.17),b+2);
  if(rand(k)>.22){
   const f=(rand(1+k)>.5?1:-1)*(.8+rand(k-1)*3);
   shape(c,color[floor(rand(k+2)*4)],a,b,a+f,b-1,a+f*.8,b+3.8,a,b+1)
  }
 }
 for(let i=0;i<12;i++){
  const a=x+rand(n+i)*13-7,b=y-4+rand(n-i)*5;
  ellipse(c,color[floor(rand(i+33+n)*5)],a,b,rand(i)*1.5+.3,.5+rand(n+23*i)*1.6)
 }
}
function bay(n,front){
 const litL=n%3===1,litR=n%3===0;
 return plate(144,front?129:142,12,front?58:93,c=>{
  const slop=rand(n+401)*6,high=front?-33:-73;
  if(!front){
   cable(c,11,4,7,false);
   for(let j=0;j<4;j++){
    c.save();c.translate(j*30,rand(n*4+j)*2.9-1.6);
    board(c,n*4+j,litL?1-j*.29:litR?.13+j*.29:0);c.restore()
   }
  }else{
   // A load-bearing hawser and loose loops of failing safety rope below it.
   cable(c,19,1.8,6,litL||litR);
   if(n===2){
    cord(c,1,22,23,37,2.7,false);cord(c,23,37,28,56,2.5,false);
    for(let i=0;i<5;i++)line(c,'#766052',.8,28,55,26+i,58+rand(i)*8);
    cord(c,120,21,106,24,2.3,true);cord(c,106,24,101,31,2.3,false)
   }else cable(c,22,14+slop*2,2.45,litL||litR);
   for(let i=1;i<4;i++){
    const x=30*i,r=rand(n*10+i);
    if(r>.26)cord(c,x-6,12,x+1,24,2.97,litL&&i===1||litR&&i===3);
    if(r>.69)cord(c,x-2,12,x+5,24,3,false);
    if(r>.62)moss(c,x+4,15,n*17+i,4+r**4*38)
   }
  }
  const slack=(front?7:10)+slop,base=front?16:-15;
  if(n!==0){
   const u=front?1:-2;
   cord(c,0,high-4,u,base+4,front?4:3.6,litL&&front);
   if(n%3!==2||front)cord(c,1,high+4,14,base+4,2.1,false);
   if(n%2)cord(c,-1,high+2,-10,base+4,2.25,false);
   if(rand(10+n)>.6){
    for(let i=0;i<5;i++){
     const dx=i*1.8-4;
     line(c,'#a5886c',.76,0,high+4,dx*.4,high+11,dx,high+11+rand(n+i)*13)
    }
   }
  }
  cable(c,high,slack,front?4.1:3.65,false);
  if(!front&&n%3!==1)cable(c,high+3,slack+5,1.65,false);
  if(n){
   lashing(c,0,high,1,false);lashing(c,0,base,1.15,litL&&front)
  }
  if(front){
   for(let j=0;j<2;j++){
    const x=23+rand(j+n*7)*82,y=high+4*(x/120)*(1-x/120)*slack;
    line(c,'#876b59',1,x,y,x-1,y+5,x+2,y+6+rand(n+j)*5)
   }
  }
  wear(c,-12,front?-58:-93)
 })
}
function lamp(c){
 // Glazed amber panels in a hammered iron cage, crowned with a pierced cap.
 const metal=fade(c,-11,0,11,0,'#101122','#674739','#e8b46d','#6f3829','#241624');
 line(c,'#120d17',2.8,-3,-14,-2,-21,0,-23,2,-21,3,-14);
 line(c,'#c6a57b',.8,-3,-16,-2,-21,0,-23,1,-22);
 shape(c,'#16101f',-12,-10,-4,-16,-3,-19,3,-19,4,-16,12,-10,11,-7,8,9,10,12,4,16,0,22,-4,16,-10,12,-8,9,-11,-7);
 shape(c,metal,-11,-10,-4,-16,-3,-19,3,-19,4,-16,11,-10);
 shape(c,'#180d19',-5,-11,-2,-15,-2,-11,0,-14,2,-11,2,-15,6,-11);
 const fire=fade(c,0,-8,0,11,'#f78b25','#ffe881','#fffed1','#ffa40d');
 shape(c,fire,-9,-8,9,-8,6,10,-6,10);
 shape(c,'#fffde5',-3,8,-3,0,0,-7,1,1,3,-2,3,8);
 for(let side of [-1,1]){
  shape(c,'#ff6c11a5',side*6,-7,side*9,-7,side*6,10,side*4,10);
  line(c,'#7f3216',.9,side*5,-8,side*3.7,10);
  line(c,'#ffd377',.8,side*9,-8,side*6,10)
 }
 for(let y of [-18,-10,10,14]){
  const b=y===-10?12:y===10?10:5;
  rect(c,metal,-b,y,b*2,2);rect(c,'#febe61',-b+.3,y+.2,b-.7,.66)
 }
 stud(c,0,18,1.6)
}
function aura(c){
 const g=c.createRadialGradient(0,0,1,0,0,100);
 for(const [u,f] of [[0,'#fff4aef5'],[.08,'#ffcf6dce'],[.17,'#ff951a99'],[.37,'#f5791f52'],[.67,'#ed562619'],[1,'#da461600']])g.addColorStop(u,f);
 rect(c,g,-100,-100,200,200)
}
function post(c){
 // Left bank. The right anchor mirrors the buttresses and the pickets.
 shape(c,'#111222',-52,7,-46,-5,-6,-12,9,8,9,22,-39,15);
 shape(c,'#3f393b',-54,3,-48,-6,-1,-10,6,7,-32,10);
 for(let i=0;i<8;i++)line(c,i%2?'#97929b':'#272231',1+rand(i+1),-52+rand(i)*15,i*2-6,7,i*2-8);
 cord(c,-46,4,-2,17,5,false);
 for(const [x,y,d] of [[-64,-5,-72],[-88,-9,-32]]){
  cord(c,x,y,0,d,5,false);cord(c,x+3,y+1,0,d+5,3,false);
  shape(c,'#0d0d17',x-6,2,x-9,-21,x-1,-23,x+6,1);
  line(c,'#94aabc',1.35,x-8,-21,x-1,-22,x,-12);
  lashing(c,x,-9,.95,false)
 }
 shape(c,'#121121',-48,-2,-7,-70,-2,-62,-36,1);
 line(c,'#956948',2.55,-46,-4,-7,-65);
 shape(c,'#151322',-16,14,-16,-106,-13,-117,5,-118,11,-104,10,16,3,27,-10,26);
 const shade=fade(c,-15,0,10,0,'#383044','#936348','#4e2f28','#281d25','#674436');
 shape(c,shade,-14,12,-14,-105,-9,-114,4,-114,9,-104,8,15,1,24,-9,22);
 for(let i=0;i<75;i++){
  const x=-13+rand(i)*20,y=-101+rand(200+i)*108;
  line(c,i%2?'#bd876750':'#160d209e',.3+rand(i)*1.5,x,y,x+.4,y+5,x-.3,y+8+rand(i)*8)
 }
 rect(c,fade(c,0,-112,0,-46,'#ffb244ba','#eb6d1900'),-14,-111,23,65);
 for(let y of [-111,-98,-57,-14,5]){
  const metal=fade(c,-16,0,12,0,'#394064','#ae7e52','#312930','#57352a','#100c1b');
  rect(c,'#100d1b',-18,y,31,9);rect(c,metal,-17,y,28,6);
  line(c,y< -75?'#ffb163':'#9aa6b8',1,-17,y,10,y);
  for(let x of [-11,4])stud(c,x,y+3,1.55)
 }
 for(let y of [-73,-33,17]){
  for(let j=-2;j<=2;j++)cord(c,-16,y+4*j-1,12,y+4*j+2,4,y===-73);
  cord(c,-6,y-11,2,y+10,4,false);
 }
 moss(c,-10,-12,87,33);moss(c,6,6,51,48);moss(c,-33,8,77,35);moss(c,-25,6,47,14);
 wear(c,-100,-120);wear(c,-100,26)
}
function streamer(c){
 shape(c,'#401629',-6,-3,7,-1,6,16,11,30,16,50,8,42,5,51,3,28,-4,38,-4,16);
 shape(c,fade(c,0,-3,4,50,'#b96257','#751d35','#982c3d','#481831'),-5,-3,5,-1,6,16,10,28,14,47,8,38,5,48,3,26,-3,35,-2,16);
 line(c,'#cb865d',.65,-4,1,-2,18,-3,30);
 line(c,'#e89764',.8,2,6,5,11,3,17,0,12,2,6);
 wear(c,-6,-3);
 line(c,'#4b172d',1.6,5,1,5,15,7,22,9,38);
 lashing(c,0,-1,.73,false)
}
let cache,warming=false;
function textures(){
 if(cache)return cache;
 return cache={
  boards:[],ropes:[],beam:plate(116,184,100,120,post),
  lamp:plate(32,52,16,26,lamp,3),halo:plate(200,200,100,100,aura,1),
  flag:plate(42,59,13,7,streamer,2),
  chain:plate(12,40,6,0,c=>{
   for(let j=0;j<7;j++){
    const y=j*4.8+1,x=j%2?1.2:2.2;
    ellipse(c,'#100e1b',0,y,x,3.6);ellipse(c,'#e2a057',-.23,y,x*.68,2.8);ellipse(c,'#190e20',.1,y,x*.5,2)
   }
  })
 }
}
// Start at the forest side. Each idle slice only paints one material layer.
// A direct visit to the bridge can request its visible bays synchronously.
function warm(){
 if(warming||typeof document==='undefined')return;
 warming=true;
 const art=textures(),order=[5,4,3,2,1,6,0];
 let layer=0;
 function next(){
  while(layer<order.length*2){
   const n=order[layer>>1],front=!!(layer++%2),sheet=front?art.ropes:art.boards;
   if(sheet[n])continue;
   sheet[n]=bay(n,front);
   if(typeof requestIdleCallback==='function'){
    requestIdleCallback(next,{timeout:120});return
   }
  }
 }
 next()
}
export function makeTimber({span,reduced}){
 const pitch=span/bays;
 function lantern(c,x,y,t,i,k,chain){
  const art=textures();
  const offset=t*2.01+i*4.8,wind=reduced?0:.17*sin(offset)+.073*sin(.75*offset+1.7);
  const flash=reduced?.9:.87+.055*cos(13*t+i)+.075*sin(t*4+i)+.058*sin(t*21+i*.75);
  const opacity=c.globalAlpha;
  c.save();c.translate(x,y);c.scale(k,k);
  if(chain){
   c.rotate(wind);art.chain(c);c.translate(0,52);c.rotate(-wind*.35)
  }
  c.save();c.globalAlpha*=flash;art.halo(c);c.restore();art.lamp(c);
  c.save();c.globalAlpha*=flash*.53;c.scale(.37,.34);art.halo(c);c.restore();
  if(!reduced)for(let j=0;j<5;j++){
   const phase=(rand(i+j)+t*(.38+.15*rand(j)))%1,a=sin(j*3+i+phase*PI)*14+phase*17;
   c.globalAlpha=opacity*sin(phase*PI)*.7;
   rect(c,'#ffcf6d',a,-13-phase*35,1.25,1.8)
  }
  c.restore()
 }
 function anchor(c,x,t=0){
  c.save();c.translate(x,0);if(x>0)c.scale(-1,1);
  textures().beam(c);lantern(c,-3,-133,t,x,1.3,false);c.restore()
 }
 function timber(c,left,right,front,sag,t=0,sway=0){
  const art=textures(),sheet=front?art.ropes:art.boards;
  const start=max(0,floor((left-94)/pitch)),end=min(bays,Math.ceil((right+94)/pitch));
  for(let i=start;i<end;i++){
   const x=i*pitch,y=sag(x),b=sag(x+pitch),n= i===6?6:i%6;
   const tilt=(reduced?0:.115)*sway*sin((i+.5)*PI/bays);
   c.save();c.transform(pitch/W,(b-y)/W,0,1+(front?tilt:-tilt),x,y);
   (sheet[n]??=bay(n,front))(c);c.restore();
   if(!front)continue;
   if(i%3===1)lantern(c,x,y+19,t,i,.89,true);
   if(i===2||i===6||i===9){
    c.save();c.translate(x,y+18);
    c.rotate(reduced?-.15:-.19+.16*sin(t*3+i)+.06*sin(t*6.2+i));
    art.flag(c);c.restore()
   }
  }
 }
 return {timber,anchor,warm}
}
