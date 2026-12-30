// The Scarlet Mere · tide line / causeway / characters / spray.
// The far plate never deforms. Every obstacle and reflection is projected from
// the same world coordinates used for the jump, a sword arc or a dash.
import {light,beacon} from './grove-forest.mjs?v=50';
import {breaks,shore,gapWidth} from './grove-tide-rules.mjs';
import {wraith,minerals} from './grove-wraith.mjs';
import {drawNight} from './grove-tide-night.mjs';
const {sin,cos,PI,abs,min,max,round,floor}=Math,TAU=PI*2;
const clip=(v,a=0,b=1)=>min(b,max(a,v)),ease=v=>(v=clip(v),v*v*(3-2*v));
const seeds=Array.from({length:503},(_,i)=>{let n=sin(23.72*i+41.69)*48207.33;return n-floor(n)});
const r=n=>seeds[abs(n)%503];
let panorama;
export function loadTide(){
 if(panorama||typeof Image==='undefined')return;
 panorama=new Image();panorama.decoding='async';
 panorama.src=new URL('assets/violet/drowned50.webp',document.baseURI).href;
 panorama.decode?.().catch(()=>{})
}
function poly(c,tint,pts){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.closePath();c.fillStyle=tint;c.fill()
}
function oval(c,x,y,wx,wy,fill){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,wx,wy,0,0,TAU);c.fill()
}
function ring(c,x,y,wx,wy,color,width=1){
 c.beginPath();c.ellipse(x,y,wx,wy,0,0,TAU);
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function block(c,x,y,d,f,tilt=0){
 c.save();c.translate(x,y);c.rotate(tilt);
 poly(c,'#0f0c20',[-d,-d*.6,-d*.3,-d,d,-d*.76,d*.8,d*.3,-d*.22,d*.72,-d*.78,d*.47]);
 poly(c,'#583048',[-d,-d*.6,-d*.3,-d,d,-d*.76,d*.22,-d*.4]);
 poly(c,'#2c1937',[d*.22,-d*.4,d,-d*.76,d*.8,d*.3,-d*.22,d*.72]);
 c.fillStyle=f;c.fillRect(-d*.64,-d*.4,d*.64,.92);c.restore()
}
function dusk(c,w,h,hz,t,f){
 const img=panorama?.naturalWidth?panorama:null;
 let mx=w*.24;
 if(img){
  // Keep the eclipse in the opening composition on a narrow portrait display.
  const k=max(w/img.width,hz/(img.height*.703));
  const sw=img.width*k,sh=min(img.height*k,hz*1.7);
  const x=clip(w*.23-sw*(.231+.49*f),w-sw,0);
  c.drawImage(img,x,hz-.706*sh,sw,sh);
  mx=x+.224*sw
 }else{
  const col=c.createLinearGradient(0,0,0,hz);
  col.addColorStop(0,'#1c1236');col.addColorStop(.67,'#9d4164');col.addColorStop(1,'#41142c');
  c.fillStyle=col;c.fillRect(0,0,w,hz+1);
  light(c,mx,hz*.33,hz*.34,'#ff8654e0');
  oval(c,mx,hz*.33,hz*.173,hz*.173,'#ffc6a3');
  oval(c,mx+hz*.045,hz*.32,hz*.166,hz*.166,'#241332')
 }
 const water=c.createLinearGradient(0,hz,0,h);
 for(const [a,col] of [[0,'#ed6a74'],[.017,'#ac2646'],[.125,'#76213f'],[.35,'#af1536'],[.72,'#75122b'],[1,'#1b0b20']])water.addColorStop(a,col);
 c.fillStyle=water;c.fillRect(0,hz,w,h-hz+1);
 if(img){
  const width=max(w,(h-hz)*3.65);
  c.save();c.globalAlpha=.87;
  c.drawImage(img,0,665,img.width,img.height-665,clip(mx-.225*width,w-width,0),hz-1,width,h-hz+2);
  c.restore()
 }
 light(c,mx,hz+15,min(267,w*.24),'#ffac6c55',.58);
 // Capillary waves converge on the horizon, with a long red specular path.
 const width=w*.04;
 for(let i=0;i<248;i++){
  const d=r(i),wave=sin(1.36*t+97*d+.8*i),a=r(i+133);
  const x=i%4?w*a:mx+(a-.5)*w*(.06+.46*d)+6*wave;
  const y=hz+d*d*(h-hz);
  c.fillStyle=i%4?i%2?'#ff8d8e30':'#2b132c65':'#ffd68767';
  c.fillRect(x+wave*d*12,y,width*(.09+1.14*d)*(.2+r(i+56)),.46+1.53*d)
 }
}
function ashlar(c,x,y,width,h,seed){
 // Staggered courses with a broken corner and a wet, warm edge.
 const crack=width*(.09+r(seed+77)*.18),s=min(2,h*.18);
 c.save();c.translate(x,y);
 poly(c,'#100b1c',[0,s,s,0,width-1,0,width,h*.23,width-1,h-.3,.5,h-.16]);
 poly(c,seed%2?'#28162c':'#341e34',[.38,s,s,0,width*.69,.5,width*.62,h-1,1,h-.4]);
 poly(c,'#452433',[.03,s,crack,.6,width*.29,h-1,1,h-.77]);
 poly(c,'#a05458',[.3,s,s,.3,width*.7,.3,width*.57,1.1,s,1.2,.72,h-2]);
 poly(c,'#75435a',[width*.62,1,width*.679,.2,width*.65,h-2]);
 for(let i=0;i<7;i++){
  const key=seed*8+i;
  c.fillStyle=i%3?'#0d0b1a85':'#ad677a59';
  c.fillRect(1+r(key)*width*.76,1.3+r(key+14)*(h-3),.5+r(key+27)*width*.18,.34+r(key+18)*.59)
 }
 if(seed%3===0){
  poly(c,'#130d20',[crack,0,crack+4,h*.42,crack+2,h*.53,crack+7,h,crack,h*.58,crack+2,h*.43]);
  c.fillStyle='#ff87566a';c.fillRect(crack,.05,1.27,1.85);
 }
 c.restore()
}
function arch(c,x,y,scale,t,breakage,j){
 c.save();c.translate(x,y);c.scale(scale,scale);
 c.save();c.translate(0,breakage*61);c.rotate(breakage*.3);
 for(let i=0;i<9;i++){
  const a=i*PI/16,b=a+PI/17;
  const p=(a,r)=>[sin(a)*r,-36-cos(a)*r];
  const offset=breakage*i*4;
  c.save();c.translate(offset*.35,offset);
  poly(c,i%3?'#28132e':'#331930',[...p(a,63),...p(a,84),...p(b,84),...p(b,63)]);
  const cut=84-r(i+90)*2.7;
  poly(c,'#55263a',[...p(a,70),...p(a,cut),...p(b,cut-1.8),...p(b,76)]);
  poly(c,'#b3514f',[...p(a,63),...p(a,66.4),...p(b,67),...p(b,63)]);
  poly(c,'#ed9866',[...p(a,63),...p(a,64.3),...p(b,63.9),...p(b,63)]);
  poly(c,'#231128',[...p(a,73),...p(a+.067,70),...p(b,79),...p(b,83)]);
  poly(c,'#b3645d',[...p(a,cut-.65),...p(a,cut+.6),...p(b,cut-1.5)]);
  if(i%3===0){
   const [xx,yy]=p(a+.097,74);
   c.save();c.translate(xx,yy);c.rotate(a);poly(c,'#ffb971',[0,-3,1.42,0,0,3,-1.43,0]);c.restore()
  }
  c.restore()
 }
 c.restore();
 for(let i=0;i<5;i++){
  const off=breakage*(4-i)*6,y=-57+i*14;
  ashlar(c,62+off,y,24,14,j*5+i);
  if(i===1||i===4)ashlar(c,59+off,y-.4,30,4.5,j*8+i)
 }
 ashlar(c,56,-17,36,4.3,2);ashlar(c,53,-13,42,13,3);
 for(let i=0;i<9;i++){
  const x=53+r(j*9+i)*40;
  c.fillStyle=i%2?'#dc635483':'#451839';c.fillRect(x,1.8+r(i)*5,3+r(i+9)*7,.68)
 }
 for(let i=0;i<5;i++){
  const n=i+24*j;block(c,27+r(n)*80,-91-r(n+1)*49+breakage*99+sin(t+n)*3,3+4*r(n+18),'#904553',sin(n)*1.1+breakage)
 }
 c.restore()
}
let lamp;
function lamps(c,x,y,s,t){
 if(!lamp||lamp.discarded)lamp=beacon();
 c.save();c.translate(x,y);c.scale(s,s);
 c.drawImage(lamp,-44,-98,88,114.97);
 light(c,0,-66,42+sin(t*2.1+x)*4,'#ff8139ce');
 light(c,0,0,21,'#ec62496e',.21);
 c.restore()
}
function parapets(c,left,right,t,f){
 for(let j=floor(left/210);j<=right/210+1;j++){
  const x=j*210-61,y=-41+6*r(17*j);
  const failure=ease((f*shore-x+22)/230);
  if(j%3===2)arch(c,x,y,.74+f*.12,t,failure,j);
  else if(j%3===0){
   c.save();c.translate(x,y+8+failure*6);c.rotate(failure*.41);
   for(let i=0;i<5;i++){
    ashlar(c,-13+(i%2)*.5,-i*13,27+(i%2)*1.5,13,j*13+i);
   }
   ashlar(c,-18,-58,37,6,j+27);ashlar(c,-21,-63,43,5,j+61);
   ashlar(c,-18,5,36,6,j+41);lamps(c,0,-63,.6,t);
   c.restore()
  }
  for(let i=0;i<6;i++){
   const n=abs(j*11+i+28);if(r(n+19)<.27)continue;
   const a=(t*.106+r(n+20))%1,up=a*a,near=1+f*f*2.5;
   const z=r(n)*182,k=4+near*r(n+41)*4;
   block(c,x+z+12*sin(t*.6+n),y-299+up*292,k,'#9e4755',r(n+1)*3+t*.41)
  }
  ring(c,x+79,y+4,38,2.35,'#ff918866',1)
 }
}
function pavement(c,x1,x2,id,t,f){
 if(x2<=x1)return;
 c.save();c.beginPath();c.rect(x1,-33,x2-x1,80);c.clip();
 // Only the crowns of the drowned paving stones break the surface.
 const line=c.createLinearGradient(0,-30,0,40);
 line.addColorStop(0,'#360b231c');line.addColorStop(.55,'#120c267d');line.addColorStop(1,'#56152911');
 c.fillStyle=line;c.fillRect(x1,-29,x2-x1,62);
 for(let i=floor(x1/39);i<x2/39;i++){
  const x=i*39,seed=i+id*7;
  const a=x+4*r(seed),b=x+36+4*r(seed+4);
  const y0=-17-r(seed+7)*9,y1=13+r(seed+11)*12;
  const tide=sin(t*1.41+seed)*2;
  const state=r(seed+132);
  if(state>.11){
   c.save();c.globalAlpha=.28+state*.26;
   const middle=-7+12*r(i+18),split=a+5+(b-a)*r(seed+666)*.47;
   poly(c,'#391331',[a,y0+3,a+8,y0,b-6,y0+2,b-1,middle-1,split+1,middle+2,a,middle-3]);
   poly(c,'#2e1027',[a,middle-1,split+1,middle+2.6,b,middle+1,b-4,y1-4,b-15,y1,a+4,y1-4]);
   poly(c,'#aa445a',[a,middle-1,split+1,middle+2.6,a+5,middle+.94]);
   if(state>.52){
    poly(c,'#0d0920',[split,y0+1,split-4,y0+7,split+3,middle,split-6,y0+7]);
    c.fillStyle='#f4a192';c.fillRect(split-5,y0+6,2,.6);
   }
   poly(c,'#100d22',[a,y1-4,b-15,y1,b-4,y1-4,b-5,y1,b-11,y1+7,a+2,y1+3]);
   poly(c,'#da6856',[a,y0+3,a+8,y0,b-6,y0+2,b,y0+3,a+8,y0+1]);
   c.fillStyle='#efa37897';c.fillRect(a+4,y1-4,9+r(i)*7,1);
   for(let j=0;j<8;j++){
    const xx=a+(b-a)*r(i+j+29),yy=y0+(y1-y0)*r(13*i+j);
    c.fillStyle=j%2?'#dc778a44':'#130a1969';c.fillRect(xx,yy,2+4*r(i-j),.9)
   }
   c.restore()
  }
  for(let j=0;j<4;j++){
   c.fillStyle=j%2?'#f6856673':'#ffddaa5e';c.fillRect(x+4*r(seed+j),y1+j+5+tide,3+16*r(seed+j+13),.65)
  }
  if(r(seed)>.82){
   c.save();c.globalAlpha=.82;
   block(c,a+8,y0-.6,3+4*r(i),'#d97362',-.05);
   c.restore()
  }
 }
 c.restore()
}
function abyss(c,x,wide,t,gate=false){
 for(let i=0;i<4;i++){
  const z=-19+i*15;
  block(c,x+2,z+r(i)*4,5+r(i)*3,'#f09681',.13*sin(i));
  if(!gate)block(c,x+wide-2,z+i,5+r(i+18)*3,'#f88c85',-.32*cos(i))
 }
 light(c,x+wide*.5,14,wide*.86,gate?'#61ebac88':'#ff463485',.57);
 const mx=x+wide*.5;
 for(let i=0;i<6;i++){
  const a=((t*.47+r(i*7))%1),ra=max(3,(.12+a*.37)*wide);
  ring(c,mx,13+a*13,ra,ra*.23,gate?'#96ffd580':'#ff99806a',.76)
 }
 oval(c,mx,7,wide*.44,19,'#170b1bee');oval(c,mx,7,wide*.36,14,'#040311');
 for(let i=0;i<26;i++){
  const a=i*2.354+t*1.5,d=r(i)*.36+.05;
  c.fillStyle=gate?'#95ffcf':'#ffa666';
  c.fillRect(mx+wide*d*cos(a),8+d*43*sin(a),1.6,1.4)
 }
 for(const side of [0,1]){
  if(gate&&side)break;
  const sx=x+side*wide;
  for(let i=0;i<11;i++){
   const a=(i*.175+t*.31)%1;
   const z=sx+2.1*cos(i*4.3+t);
   c.fillStyle=gate?'#aaffcb':'#ffb78a';
   c.fillRect(z,26-i*5-a*4,2,1.3);
   if(i%3===0)light(c,z,26-i*5-a*4,9,gate?'#b3ffaa99':'#ff654ba6')
  }
 }
 if(gate){
  for(let i=0;i<56;i++){
   const v=(r(i+98)+t*.24)%1;
   c.fillStyle=i%3?'#54eda5':'#d1ffd9';
   c.fillRect(mx+sin(i*5+t*2+v)*(16+v*65),6-v*v*183,1.8,2+v*2.6)
  }
 }
}
function hint(c,g,t){
 const f=clip(g.age/g.warning),d=129+g.kind*17,b=[25,30,34][g.kind]*.455;
 const x=g.x-d,y=g.aim*.455;
 c.save();c.translate(x,y);c.fillStyle='#e705275e';c.fillRect(0,-b,d,2*b);
 c.fillStyle='#ff7e414a';c.fillRect(d*(1-f),-b,d*f,2*b);
 c.strokeStyle='#ffd096';c.lineWidth=.86;c.strokeRect(0,-b,d,2*b);
 for(let i=0;i<5;i++){
  const p=(d*i/5+20-19*f)%d;c.strokeStyle='#ffecd1af';c.lineWidth=1.4;
  c.beginPath();c.moveTo(p+4,-4);c.lineTo(p,0);c.lineTo(p+4,4);c.stroke()
 }
 c.restore()
}
function shield(c,g){
 const k=g.kind===2?1.21:1,sy=-120*k;
 for(let i=0;i<g.max;i++){
  const x=10*(i-g.max/2);
  c.fillStyle='#13081de0';c.fillRect(x-1,sy-1,10,5);
  c.fillStyle=i<g.life?minerals[g.kind][3]:'#ab6983';c.fillRect(x,sy,8,i<g.life?3:1);
 }
 if(g.phase==='guard')for(let i=0;i<2;i++)ring(c,-5,-63,49+i*6,75+i*6,'#ffc389ad',1.8-i)
}
function readyPlayer(c,p,hero,t,s,reflect){
 const lost=s.mode==='sink',sink=lost?ease((s.age-.24)/1.37):0;
 const leave=s.mode==='leaving'?clip(s.age):0;
 const wake=s.mode==='wake'?ease(s.age/.81):1;
 c.save();
 c.translate(107*leave+sin(s.age*8)*sink*3,-p.height+sink*94-294*leave*(.65-leave));
 c.rotate(-.44*sink+.68*leave);c.globalAlpha*=1-.9*sink;
 if(p.immune>0&&!reflect){
  light(c,0,-42,66,'#ffc38191');
  if(p.immune>.15)ring(c,0,-46,35+sin(t*11)*2,55,'#ffc68983',1.14)
 }
 if(!reflect)light(c,-2,-46,39,'#c377ff79');
 if(p.swing>.19&&p.swing<.74&&!reflect){
  const a=(p.swing-.19)*PI*1.87-1.27;
  c.save();c.translate(14,-48);c.rotate(a);
  for(let i=0;i<9;i++){
   c.strokeStyle=i===0?'#fff7bf':'#ffb1435d';c.lineWidth=i===0?2:1.8;
   c.beginPath();c.arc(0,0,78-i*1.31,-1.12+i*.065,.04);c.stroke()
  }c.restore()
 }
 hero(c,t,p.angle,p.stride,p.speed,wake,{crowned:true,swing:p.swing,brace:sink*.8});
 c.restore()
}
function waterline(c,x,y,t,wide){
 for(let j=0;j<3;j++){
  const p=(t*.85+j/3)%1;
  ring(c,x,y+p*2,wide*(.44+p*.65),2+p*4,'#ffb6a594',.76)
 }
}
function fighter(c,f,s,t,hero){
 const player=f===s.hero,sy=f.z*.455;
 const sunk=player?s.mode==='sink'||s.mode==='leaving':f.phase==='rise';
 const shift=s.sink>0&&player?s.sink*s.sink*3:0;
 // A separate draw pass beneath each pair of feet keeps the reflection
 // anchored to the ripple while jumping or dodging sideways.
 c.save();c.translate(f.x,sy+shift);
 oval(c,0,0,player?29:43,5.8,'#10091eb5');
 c.save();c.beginPath();c.rect(-139,0,316,180);c.clip();
 c.transform(1,0,.17+.06*sin(t*2+f.x),-.62,0,3);c.globalAlpha=.21;
 if(player)readyPlayer(c,f,hero,t,s,true);else wraith(c,f,t,true);
 c.restore();
 if(!player||f.height<=1)waterline(c,0,1,t,player?33:48);
 c.save();
 if(sunk||!player){c.beginPath();c.rect(-175,-280,395,285);c.clip()}
 if(player)readyPlayer(c,f,hero,t,s,false);
 else{
  wraith(c,f,t);if(f.life&&f.phase!=='rise')shield(c,f);
  if(f.phase==='strike'){
   const a=clip(f.age/.33);c.save();c.translate(-32,(f.aim-f.z)*.455-14);c.scale(1,.36);
   for(let j=0;j<8;j++){
    c.beginPath();c.arc(0,0,103+j*(1+f.kind*1.33),2.4-a*.31,2.8+a*1.6);
    c.lineWidth=j===7?3:2;c.strokeStyle=j===7?'#fffbc1':'#fb474e8f';c.stroke()
   }
   c.restore()
  }
 }
 c.restore();
 if(sunk)waterline(c,0,0,t,51);
 c.restore()
}
function letters(c,w,h,t,fast){
 c.font='9px monospace';
 for(let i=0;i<54;i++){
  const v=(r(i+153)+t*(fast?.21:.048)*(.45+r(i+17)))%1;
  c.fillStyle=i%4?'#ffd0a394':'#d3b2ffaa';
  if(i%6===0)c.fillText(String((i/6)%2),w*r(i),h*v);
  else c.fillRect(w*r(i)+6*sin(t+i),h*v,1.25,1+r(i+34)*1.65)
 }
}
export function renderTide(c,w,h,s,hero,reduced){
 const p=s.hero,t=reduced?0:s.time,f=clip(p.x/shore);
 const unit=min(w/435,h/357),view=w/unit;
 const horizon=h*(w<h?.551:.596),ground=h*(w<h?.663:.745);
 dusk(c,w,h,horizon,t,f);
 const goal=shore-34,centre=min(goal+view*.018,p.x+min(114,view*.175));
 const left=centre-view*.5,right=centre+view*.5;
 const shake=reduced?0:s.quake*11;
 c.save();c.translate(w*.5-centre*unit+shake*cos(t*57),ground+shake*sin(t*44));c.scale(unit,unit);
 c.save();c.translate(centre*.33,0);parapets(c,left-centre*.33-130,right-centre*.33,t,f*.67);c.restore();
 for(let i=0;i<=breaks.length;i++){
  const a=i?breaks[i-1]+gapWidth:-10000,b=breaks[i]??shore+12;
  if(a>right+85||b<left-200)continue;
  pavement(c,max(a,left-33),min(b,right+33),i,t,f);
  if(b>=left-154&&b<right+30){
   const end=i===breaks.length;
   lamps(c,b-16,-28,.8,t);
   abyss(c,b,end?189:gapWidth,t,end)
  }
 }
 if(p.x<view*.66){
  lamps(c,-71,-26,1.51,t);lamps(c,103,-41,.48,t);
  light(c,-71,-129,34,'#ec7b2b61')
 }
 if(s.enemy?.phase==='tell')hint(c,s.enemy,t);
 const actors=[p,...s.enemies.filter(g=>g.phase!=='sleep'&&(g.life>0||g.age<1))];
 actors.sort((a,b)=>a.z-b.z);
 for(const actor of actors)fighter(c,actor,s,t,hero);
 if(!reduced)for(const q of s.particles){
  if(q.y<-9)continue;
  const k=clip(1-q.life/q.until);c.fillStyle=q.color;
  c.fillRect(q.x,q.z*.455-q.y,.7+2*k,.6+4*k)
 }
 for(let i=0;i<64;i++){
  const x=left+r(i+70)*view;
  c.fillStyle=i%2?'#ff6c6091':'#f9b79978';
  c.fillRect(x,39+r(i)*58+sin(t*2+i),1+8*r(i+66),.52)
 }
 if(p.x>2530){
  const edge=left+ease((p.x-2530)/780)*(view*.38);
  for(let i=0;i<22;i++){
   const k=r(i+107),x=edge-k*min(view*.43,190),dy=sin(t+i)*6;
   block(c,x,20-k*k*162+dy,5+r(i+8)*19,'#9d5147',t*.72+i);
   light(c,x,30+dy,19,'#ff725957')
  }
 }
 c.restore();
 if(!reduced)letters(c,w,h,t,f>.76);
 const grad=c.createLinearGradient(0,0,0,h);
 grad.addColorStop(0,'#090519c7');grad.addColorStop(.23,'#130e2200');
 grad.addColorStop(.76,'#14052100');grad.addColorStop(1,'#090518cb');
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 if(s.damage>0){
  c.save();c.globalAlpha=s.damage*(reduced?.24:.71);
  c.fillStyle='#bf3040';c.fillRect(0,0,w,h);c.restore()
 }
 if(s.mode==='night'){drawNight(c,w,h,s.age,s.ending,hero,reduced);return}
 const veil=s.mode==='wake'?1-ease(s.age/.68):s.mode==='leaving'?ease((s.age-.53)/.53):s.mode==='sink'?ease((s.age-1.22)/.99):0;
 if(veil>0){c.save();c.globalAlpha=veil;c.fillStyle='#080613';c.fillRect(0,0,w,h);c.restore()}
}
