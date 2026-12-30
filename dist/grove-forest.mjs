// The hollows · a hand-plotted walk through a field of type.
import {stone,makeInscription} from './grove-stone.mjs';
import {groveBanks,outcrop} from './grove-pass.mjs';
import {makeSunroad} from './grove-sunroad.mjs';
import {west} from './grove-maze.mjs?v=18';
// Coordinates are in the projected ground plane, +y points towards the viewer.
export const lake=[315,-416], hut=[440,-1790];
export const trail=[[0,0],[-115,-49],[-318,-156],[-455,-355],[-393,-575],[-250,-735],[-43,-867],[196,-932],[370,-1060],[331,-1260],[219,-1400],[248,-1550],[400,-1655],[440,-1758]];
const {sin,cos,hypot,abs,max,min,floor,PI,exp,sqrt}=Math, tau=PI*2;
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+t*(b-a);
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 // A browser can discard a single offscreen sprite without losing the visible surface.
 c.addEventListener('contextlost',()=>{c.discarded=true},{once:true});
 return c
}
function oval(c,x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
}
function poly(c,p,color){
 c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()
}
function line(c,x,y,u,v,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
// Lamps, wildflowers and the trail repeatedly use the same small set of hues.
const glows=new Map();
export function light(c,x,y,r,col,flat=1){
 let img=glows.get(col);
 if(!img||img.discarded){
  const size=r>72?128:r>20?64:32,k=size/2;
  img=canvas(size,size);
  const b=img.getContext('2d',{willReadFrequently:true}),g=b.createRadialGradient(k,k,0,k,k,k);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  b.fillStyle=g;b.fillRect(0,0,size,size);glows.set(col,img)
 }
 c.drawImage(img,x-r,y-r*flat,2*r,2*r*flat)
}
function route(trail){
 const segments=trail.slice(1).map(([x,y],i)=>{
  const [a,b]=trail[i],dx=x-a,dy=y-b;return [a,b,dx,dy,1/(dx*dx+dy*dy)]
 });
 function nearest(x,y){
  let best=1e10,pos=0;
  for(let i=0;i<segments.length;i++){
   const s=segments[i],xx=x-s[0],yy=y-s[1],u=clamp((xx*s[2]+yy*s[3])*s[4]);
   const dx=xx-u*s[2],dy=yy-u*s[3],dist=dx*dx+dy*dy;
   if(dist<best){best=dist;pos=i+u}
  }
  return [sqrt(best),pos]
 }
 function point(u){
  const i=min(segments.length-1,floor(max(0,u))),s=segments[i],v=clamp(u-i);
  return [s[0]+s[2]*v,s[1]+s[3]*v]
 }
 return {trail,segments,nearest,point}
}
const original=route(trail),{segments,nearest,point}=original;
export {nearest,point};
function distance(x,y){
 let d=1e9;
 for(let i=0;i<segments.length;i++){
  const s=segments[i];if(y>s[1]+155||y<s[1]+s[3]-155)continue;
  const xx=x-s[0],yy=y-s[1],u=clamp((xx*s[2]+yy*s[3])*s[4]);
  const a=xx-s[2]*u,b=yy-s[3]*u;d=min(d,a*a+b*b)
 }
 return sqrt(d)
}
// Pale flecks are individual flowers, tiny strokes are the blades, not a tiled photo.
const symbols='.,:·;+-_01238%#@ovY*/\\|!i()~≋x<>=^';
const colors=['#192336','#27344a','#364963','#627590','#8799ab','#d1e9f8',
 '#11212b','#193638','#255052','#357065','#649e82','#a5c9a9',
 '#241f3d','#413659','#645587','#9384b5','#c4a8fc','#ffe9c6'];
function typecase(){
 const a=canvas(symbols.length*10,colors.length*13),c=a.getContext('2d',{willReadFrequently:true});
 c.font='bold 10px monospace';c.textAlign='center';
 colors.forEach((col,j)=>{c.fillStyle=col;for(let i=0;i<symbols.length;i++)c.fillText(symbols[i],i*10+5,j*13+10)});
 const bitmap=c.getImageData(0,0,a.width,13).data;
 // Cache the non-empty pixels of each glyph at its exact requested size.
 // Every palette row has the same mask. Sharing it removes the inner
 // resampling loop from the thousands of grass strokes in each new tile.
 const marks=[];
 function glyph(i,h){
  const id=h*symbols.length+i;
  if(marks[id])return marks[id];
  const width=floor(h*.77+.5),rows=[];
  for(let v=0;v<h;v++){
   const src=floor((v+.5)*13/h)*a.width+i*10;
   for(let k=0;k<width;k++){
    const f=bitmap[(src+floor((k+.5)*10/width))*4+3];
    if(f)rows.push(4*(v*(tileSize+2*border)+k),f)
   }
  }
  return marks[id]=new Uint16Array(rows)
 }
 const palette=colors.map(t=>parseInt(t.slice(1),16));
 const ink=(ctx,i,j,x,y,h)=>{ctx.font='bold 9px monospace';ctx.fillStyle=colors[j];ctx.fillText(symbols[i],x-3,y-1)};
 ink.glyph=glyph;ink.palette=palette;return ink
}
const tileSize=344, border=44;
function ground(ix,iy,stamp,royal,cell){
 const b=tileSize+2*border;
 cell??=canvas(b,b);
 const c=cell.getContext('2d',{alpha:false,willReadFrequently:true}),sx=ix*tileSize,sy=iy*tileSize;
 // putImageData copies the full bitmap. Reuse one scratch buffer per forest.
 const frame=stamp.frame??=c.createImageData(b,b),pixels=frame.data,words=new Uint32Array(pixels.buffer);
 words.fill(0xff190d08);
 const palette=stamp.palette;
 function mark(i,j,x,y,h,alpha){
  const color=palette[j],red=color>>16,green=color>>8&255,blue=color&255;
  const width=floor(h*.77+.5),start=floor(x-sx+border-width*.5),top=floor(y-sy+border-h);
  if(start<0||top<0||top+h+1>=b||start+width>=b)return;
  const hits=stamp.glyph(i,h),offset=(top*b+start)*4;
  for(let k=0;k<hits.length;k+=2){
   const n=offset+hits[k],a=hits[k+1]*alpha/255;
   pixels[n]+=a*(red-pixels[n]);pixels[n+1]+=a*(green-pixels[n+1]);pixels[n+2]+=a*(blue-pixels[n+2])
  }
 }
 const leaf=[0x1a1009,0x1f160a,0x211b0b,0x26200e,0x2a2613],earth=[0x1e100d,0x271914,0x302015,0x3a2a20,0x49382d];
 // Extend identical deterministic rows beyond each tile, then trim their overhang.
 const xs=floor((sx-border)/5),ys=floor((sy-border)/5);
 let state=0;
 function r(){state=Math.imul(state,1664525)+1013904223|0;return (state>>>0)/4294967296}
 for(let j=ys;j<ys+88;j++){
  const y=j*5,phase=.8*sin(.023*y),cross=.13*cos(.081*y),bend=6*cos(y*.061),tilt=sin(y*.012)*.25,shade=cos(.031*y);
  for(let i=xs;i<xs+88;i++){
   const seed=Math.imul(i,52711)^Math.imul(j,392113);
   state=seed^Math.imul(seed,734821);
   const x=i*5+r()*5,v=y+r()*5;
   const fold=sin(.014*x+phase)+sin(.021*y-.01*x)+.47*cos(.034*x+.033*y);
   const field=.48+.175*fold+.085*sin(.09*x-.04*y)+cross;
   const d=royal?min(x>615?Infinity:distance(x,v),royal.distance(x,v)):distance(x,v), rough=d+8*sin(x*.038+y*.02)+bend+8*fold;
   const secret=!royal&&x< -140&&x>west[0]-119?clamp((55-abs(v+9*sin(x*.021))+fold*8)*.04):0;
   const path=max(secret*.79,clamp((86-rough)*.036)),start=abs(x)<153&&abs(v+10)<100?clamp((153-hypot(x,(v+10)*1.55))*.024):0;
   const porch=abs(x-440)<322&&abs(v+1830)<262 ? .88*clamp((322-hypot(x-440,(v+1830)*1.24))*.01):0;
   const grass=1-max(path,start,porch);
   const stone=1-grass,glow=clamp(field*.66+stone*.32+.06+.32*(r()-.5));
   const bg=(grass>.5?leaf:earth)[min(4,floor(glow*5))];
   const ox=i*5+border-sx,oy=j*5+border-sy;
   if(ox>=0&&oy>=0&&ox<b-5&&oy<b-5)for(let l=0;l<5;l++){
    const m=(oy+l)*b+ox;words[m]=words[m+1]=words[m+2]=words[m+3]=words[m+4]=0xff000000|bg
   }
   if(grass<.7||r()<.28){
    const n=clamp(glow+.26*(r()-.6));
    const pass=royal&&x< -1590&&v< -1330&&v> -2270,rng=r(),f=r();
    mark(pass&&rng<.72?8+floor(f*2):rng<.6?floor(f*8):8+floor(f*7),(fold<-.55?12:0)+floor(n*4),x,v,7+floor(r()*4),.25+r()*.49);
    if(stone>.75&&r()<.09){
     const a=3+floor(r()*12);
     mark(pass?8+((i+j)&1):32,glow>.62?3:2,x,v,8+a,.6)
    }
   }
   if(r()>.94*grass)continue;
   const lean=sin(x*.026+.016*y)*.28+cos(y*.074-x*.033)*.42+tilt;
   const h=8+12*glow+r()*6,idx=clamp(.05+field*.54+.32*r()),l=floor(4.8*idx);
   const base=(sin(x*.024+y*.013)+shade>.34?6:0);
   const alpha=.5+r()*.44;
   mark(lean>.13?20:lean<-.13?21:r()>.3?22:24,base+l,x+lean*4,v,floor(h),alpha);
   if(r()<.46)mark(r()<.5?20:21,base+min(4,l+1),x-2,v+1,floor(h*.63),alpha);
   if(r()<.072&&field>.46){

    mark(r()<.48?19:15,r()<.35?5:((i+j)&2)?11:16,x+lean*4,v-h*.56,6+floor(r()*5),.65+r()*.35)
   }else if(r()<.065)mark(8+floor(5*r()),l+12,x,v-4,9,alpha)
  }
 }
 c.putImageData(frame,0,0);
 if(royal)royal.tile(c,sx-border,sy-border,b);
 return cell
}
// Build the silhouettes branch by branch, with four planes of needles facing the moon.
export function fir(seed,slim){
 const r=random(seed),img=canvas(slim?186:312,462),c=img.getContext('2d',{willReadFrequently:true});c.translate(img.width/2,438);
 const width=slim?65:122,top=398+r()*24,bend=r()*16-8;
 const bark=random(seed*257);
 const pal=(seed%3)?['#0b1420','#10232b','#183639','#235155','#427572','#628a80']:['#0c1322','#12232f','#1a2f41','#2a485a','#42647a','#668691'];
 poly(c,[-21,4,-11,-34,-6,-250,2,-top,8,-246,12,-38,22,1,9,-4,0,1,-8,-6],'#080c17');
 c.font='bold 9px monospace';
 for(let y=0;y<304;y+=7){
  const k=1-y/420;
  for(let j=-1;j<2;j++){c.fillStyle=j===-1?'#475064':j===0?'#313548':'#192031';c.fillText(':/0|8'[floor(r()*5)],j*k*8-3,-y)}
 }
 for(let z=0;z<7;z++){
  const a=z*1.7+seed,d=10+r()*34,x=cos(a)*d,y=sin(a)*d*.29;
  poly(c,[x*.15,-25,x*.37,-9,x*.73,y-4,x,y,x*.7,y-2,x*.31,1,-3,1],z%2?'#0f1722':'#18202a');
  line(c,x*.13,-21,x*.33,-8,'#354057',1.4);
  for(let n=0;n<8;n++){
   const u=x+(bark()-.5)*23;
   line(c,u,y+1,u-bark()*6,y-bark()*15,n%2?'#203646':'#162a30',1.4)
  }
 }
 const needles='i!/:;vY1|/\\x';
 for(let row=0;row<18;row++){
  const amt=(row+1)/18,x0=bend*(1-amt),y0=-top+amt*(slim?326:307);
  const len=width*(.085+amt**.78*.94)*(.89+r()*.16);
  for(let i=0;i<8;i++){
   const a=i*2.4+row*1.63, side=cos(a),front=sin(a);
   const dx=len*side*(.8+r()*.26),dy=(slim?25:20)+len*(.23+front*.29)+r()*15;
   const high=clamp(.33+(.6-amt)*.5-.18*side+.09*front+.35*r());
   const tx=x0+dx,ty=y0+dy,delta=slim?13:19;
   // Notches in the hanging lower limbs keep the trunk visible, even
   // against the dark understory. Each tree has its own needle contour.
   const limbs=[x0-4,y0-11,tx,ty];
   for(let n=6;n>0;n--){
    const q=n/7;
    limbs.push(x0+dx*q,y0+dy*q+delta*(n%2?.29:1.2)*(.75+.4*bark()))
   }
   poly(c,limbs,front<-.3?'#08101a':'#0b1821');
   line(c,x0,y0,tx,ty,'#0f2029',3);
   for(let k=0;k<18;k++){
    const p=r(),x=x0+dx*p,y=y0+dy*p-9*sin(p*PI);
    const lean=side*(6+17*(1-p)),drop=5+r()*22;
    const lum=clamp(high*.72+r()*.45-.13-p*.08);
    const j=floor(lum*5.9);
    line(c,x,y,x+lean,y+drop,pal[max(0,j-2)],3.7);
    c.fillStyle=pal[j];c.fillText(needles[floor(r()*needles.length)],x+lean*.64-3,y+drop*.76);
    c.fillStyle=pal[max(0,j-1)];c.fillText(r()<.5?'v':side<0?'\\':'/',x+lean-3,y+drop+3);
    if(r()<.18)line(c,x-1,y-1,x+lean*.4,y+drop*.4,pal[min(5,j+1)],.8)
   }
  }
 }
 return img
}
export function boulder(seed){
 const r=random(seed*18779),img=canvas(144,104),c=img.getContext('2d',{willReadFrequently:true});c.translate(72,82);
 // Three distinct outcrops. The upper shelf catches the sky, the lower
 // planes take the blue-green bounce from the wet ground.
 const [profile,top,p,q]=[
  [[-63,-7,-54,-32,-29,-59,6,-66,29,-58,45,-40,56,-34,63,-13,59,-4,22,6,-37,5],
   [-54,-32,-29,-59,6,-66,29,-58,5,-47,-11,-46,-27,-34],-26,-34],
  [[-62,-5,-58,-21,-39,-47,-12,-48,7,-59,33,-55,59,-28,61,-2,32,7,-18,6,-44,4],
   [-59,-20,-39,-47,-12,-48,7,-59,33,-55,9,-44,-3,-32,-36,-26],-36,-26],
  [[-58,-1,-54,-22,-47,-27,-39,-57,-23,-69,5,-68,35,-52,43,-31,60,-21,63,-5,17,8,-27,5],
   [-47,-27,-39,-57,-23,-69,5,-68,35,-52,10,-54,-14,-31],-14,-31]
 ][seed%3];
 const g=c.createLinearGradient(-46,-57,16,-7);
 g.addColorStop(0,'#33435a');g.addColorStop(.56,'#1c283c');g.addColorStop(1,'#0c1120');
 c.save();poly(c,profile,g);c.clip();
 poly(c,[p,q,...top.slice(-6),p+19,-3,p+10,-10,p+3,5,p-3,-8,p+2,-15],'#34465a62');
 poly(c,[p,q,p-10,-9,p-28,-2,p-21,q-7],'#5060798a');
 poly(c,[33,-54,54,-29,40,-19,19,-22,12,-43],'#20314887');
 poly(c,[16,-55,8,-39,20,-17,33,-1,40,-10,31,-13,14,-40],'#080e1b9f');
 poly(c,top,'#495b6ccc');
 line(c,p,q,p+11,q-2,'#708393ad',1.4);
 line(c,p-12,q+4,p,q,'#98a9ad95',1.2);
 for(let i=0;i<3;i++){
  let x=-35+r()*50,y=-73+r()*16;
  for(let j=0;j<6;j++){
   const b=x+(r()-.4)*18,d=y+5+r()*6;
   line(c,x+1,y,b+1,d,'#718b9a59');line(c,x,y,b,d,'#080d1aa6',1.6);
   x=b;y=d
  }
 }
 c.font='bold 6px monospace';
 for(let y=-71;y<7;y+=4){
  for(let x=-64;x<64;x+=3.7){
   const light=x*.47+y< -24;
   const bright=light?'#aec6d13d':'#62789835';
   c.fillStyle=r()>.53?bright:'#02071544';
   c.fillRect(x+r(),y+r(),r()*3+1,r()*3+1);
   if(r()<.51){
    c.fillStyle=r()<.35?'#00071565':bright;
    c.fillText('=+#/08%:.-'[floor(r()*10)],x,y+3)
   }
  }
 }
 const foot=c.createLinearGradient(0,-19,0,7);
 foot.addColorStop(0,'#070b1400');foot.addColorStop(1,'#030617dd');
 c.fillStyle=foot;c.fillRect(-66,-19,132,29);
 c.restore();c.font='bold 7px monospace';
 for(let i=0;i<18;i++){
  const n=floor(r()*(top.length/2-1))*2,f=r(),x=mix(top[n],top[n+2],f),y=mix(top[n+1],top[n+3],f);
  for(let j=0;j<9;j++){
   const h=r()*4+(i%6===0?8:0);
   line(c,x+j*.6,y+1,x+j*.6-r()*2,y+h,'#14222c',1.8);
   line(c,x+j*.6,y-.3,x+j*.6-r(),y+h*.52,r()<.5?'#2b4c4c':'#3c5a59',1.4)
  }
  c.fillStyle='#6a928bd4';c.fillText(',:*~'[i%4],x,y+1)
 }
 return img
}
export function beacon(){
 const img=canvas(124,162),c=img.getContext('2d',{willReadFrequently:true});c.translate(62,139);
 const r=random(97);
 poly(c,[-15,1,-13,-17,-6,-24,-4,-85,5,-85,7,-26,14,-18,17,1,4,4],'#070d18');
 for(let i=0;i<11;i++){
  c.fillStyle=i%2?'#553939':'#976849';c.font='bold 9px monospace';c.fillText(i%3?'[]':'<>',-6,-i*7)
 }
 for(let y of [-4,-19,-75,-79,-104]){line(c,-13,y,14,y,'#161925',5);line(c,-12,y-2,10,y-2,'#8c705b',1)}
 light(c,0,-91,58,'#ff693f61');poly(c,[-10,-79,-12,-105,12,-105,9,-79],'#ff8d34');
 for(let j=0;j<24;j++){c.fillStyle=r()>.4?'#ffffc4':'#f7c571';c.fillText('01'[j%2],r()*16-11,r()*17-95)}
 for(let x of [-11,-5,7,11])line(c,x,-106,x*.82,-80,'#392733',2.1);
 poly(c,[-19,-105,-8,-112,-3,-118,3,-118,10,-111,19,-105],'#161624');
 line(c,-18,-105,-3,-116,'#ad9382',1.8);line(c,-16,-104,15,-104,'#f99946',1.6);
 light(c,-1,-92,17,'#ffe096b0');return img
}
function ring(){
 const a=canvas(640,330),c=a.getContext('2d',{willReadFrequently:true});c.translate(320,165);c.scale(2,1);
 for(const r of [82,87,112,115,127]){
  c.lineWidth=r===112?1.2:.65;c.strokeStyle=r===82?'#ebdcffb3':'#cca4f880';c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 for(let i=0;i<80;i++){
  c.rotate(tau/80);const major=!(i%10);
  line(c,0,115,0,major?148:i%5?120:132,major?'#dac6ff':'#c379f9a6',major?1.8:.75);
  if(!(i%2)){c.save();c.scale(1,1.25);c.font='bold 13px monospace';c.fillStyle='#e3caee';
   c.fillText('0X01:Σ01;Y∆101/110+0'[i/2%20],-4,84);c.restore()}
  if(major){poly(c,[0,117,4,127,0,142,-4,127],'#ffe1f8');poly(c,[0,122,2,127,0,136,-2,127],'#623181')}
 }
 return a
}
// A low causeway, marked by constellations rather than the cabin lanterns.
function stones(c,t,lit,left,right){
 const [x,y]=west;
 c.save();
 for(let i=0;i<49;i++){
  const a=x+65+i*30,b=13*sin(i*.37)-11;
  if(a<left-32||a>right+32)continue;
  const f=.5+.5*cos(i*.48+t*1.9);
  c.globalAlpha=.36+.58*f;
  const col=lit?'#a869ff':'#61e3e9';
  light(c,a,b,25,col+'78',.56);
  if(i%8===1||i===47){
   for(let j=0;j<2;j++){
    line(c,a+7*j,b-6,a+7*j-7,b,col,1.8);line(c,a+7*j-7,b,a+7*j,b+6,col,1.8)
   }
  }else{
   const h=3+5*f;
   poly(c,[a-4,b+2,a,b-h,a+3,b-1,a-1,b],col);
  }
 }
 if(x<left-211||x>right+211){c.restore();return}
 c.globalAlpha=1;
 light(c,x,y,211,lit?'#9b43ff82':'#58e6fd9d',.68);
 c.save();c.translate(x,y);c.scale(1,.56);
 for(const radius of [67,73,104,110]){
  c.beginPath();c.arc(0,0,radius,0,tau);
  c.lineWidth=1.7;c.strokeStyle=lit?'#d3afff':'#9ffdf0';c.stroke()
 }
 c.rotate(t*.21);c.font='bold 14px monospace';
 for(let k=0;k<36;k++){
  c.rotate(tau/36);
  if(k%6===0)poly(c,[-5,83,0,110,5,83,0,65],'#fff5d8');
  else {c.fillStyle='#a0f9ff';c.fillText('010101'.charAt(k%6),-5,94)}
 }
 c.restore();
 // Fragments drift up in the narrow seam above the marker.
 for(let j=0;j<27;j++){
  const v=(j*.619+t*.32)%1;
  const u=x+52*cos(j*.94+2*v)*(1-v),b=y-168*v;
  c.globalAlpha=sin(v*PI);
  light(c,u,b,13,'#a2efff93');line(c,u,b,u,b-5,'#ffffff',1.3)
 }
 c.restore()
}
export function makeForest(water,crowned=false){
 const royal=crowned?makeSunroad({light,canvas,random,route}):null;
 const r=random(17),stamp=typecase(),tiles=new Map(),objects=[],obstacles=[],pics=[];
 let lantern=beacon(),rune=crowned?null:ring(),shade;
 const depth=(x,y)=>water.depth(x-lake[0],y-lake[1]);
 // A safe corridor through the trees, edged with lamps.
 const lamps=[[-210,57],[-503,-233],[-552,-521],[-285,-832],[78,-989],[460,-1090],[244,-1221],[108,-1430],[399,-1572],[568,-1748]];
 function add(x,y,kind,s,index,radius){
  if((kind==='tree'||kind==='rock')&&x< -160&&x>west[0]-175&&y> -113&&y<(kind==='tree'?420*s+52:133))return;
  if(!royal&&stone.obscuredBy(x,y,kind,s))return;
  if(royal&&(kind==='tree'||kind==='rock')){
   if(x< -1820&&y> -2060&&y< -970)return;
   if(royal.clear(x,y,kind,s))return
  }
  const obj={x,y,kind,s,index,alpha:1};objects.push(obj);
  if(radius)obstacles.push({x,y,r:radius})
 }
 for(const [x,y] of lamps)if(!royal||x!==399)add(x,y,'lamp',1,0,18);
 // Entrances and water views are clear, even at a wide field of view.
 const open=(x,y)=>distance(x,y)<115||abs(x-hut[0])<311&&y<hut[1]+100&&y>hut[1]-384||
   hypot(x,y*1.4)<214||depth(x,y)>=0||lamps.some(([a,b])=>hypot(x-a,y-b)<100);
 for(let j=0;j<28;j++)for(let i=0;i<26;i++){
  const x=i*151-1860+r()*119,y=j*137-2810+r()*115;
  const density=.53+.25*sin(x/230+y/143)+.19*cos(y/115-x/185);
  if(open(x,y)||r()>density&&abs(x)<1240&&y<450&&y>-2160)continue;
  const s=.55+r()*.62;
  if(x>95&&x<550&&y<158&&y>-700||abs(x)<145&&y<438&&y>0)continue;
  if(distance(x,y-170*s)<87||abs(x-440)<300&&abs(y+1770)<490&&y>-1830)continue;
  add(x,y,'tree',s,floor(r()*6),14+s*11)
 }
 for(let i=0;i<320;i++){
  const x=r()*2800-1290,y=r()*2960-2370,s=.24+r()*.76;
  if(!open(x,y))add(x,y,'rock',s,6+floor(r()*3),13+41*s)
 }
 for(const [x,y,s,n] of [[-340,95,.87,2],[225,162,.66,4],[-670,-85,1.2,0],[-120,-1527,.9,1],[828,-1640,1,2],[830,-1840,1.2,4],[100,-1825,1.1,0]]){
  add(x,y,'tree',s,n,26)
 }
 const flowers=[];
 for(let i=0;i<750;i++){
  let x,y;
  if(i<380){const p=point(r()*13);x=p[0]+r()*308-154;y=p[1]+r()*240-120;if(distance(x,y)<64)continue}
  else {x=r()*2450-1100;y=r()*2440-2100}
  if(depth(x,y)<0)flowers.push({x,y,a:r()*tau,b:r()})
 }
 // The path to the observatory remains under cover of the existing forest.
 // The extra border keeps the west edge wooded even at maximum camera zoom.
 const extension=random(217);
 for(let j=0;j<33;j++)for(let i=crowned?-14:-9;i<31;i++){
  if(j<28&&i>=0&&i<26)continue;
  const x=i*151-1860+extension()*119,y=j*137-2810+extension()*115;
  if(extension()<.36)continue;
  const s=.7+extension()*.59;
  add(x,y,'tree',s,floor(extension()*6),12+s*12)
 }
 for(let k=0;k<90;k++){
  const x=extension()*920-2100,y=extension()*2650-2010,s=.33+extension()*.56;
  add(x,y,'rock',s,6+floor(extension()*3),11+43*s)
 }
 for(const [x,y,s] of [[-1270,-126,1.56],[-1373,-145,.94],[-1199,-113,.86],[-1279,181,1.52],[-1385,151,.86],[-1192,165,1],[-1739,-27,1.2],[-1745,78,.76]]){
  add(x,y,'gate',s,6+floor(extension()*3),49*s)
 }
 if(royal){
  royal.populate(add,obstacles);
  groveBanks((x,y,kind,s,index,r)=>{
   objects.push({x,y,kind,s,index,alpha:1});
   obstacles.push({x,y,r})
  },random(91771))
 }
 else{
  add(stone.x,stone.y,'inscription',1,0,58);
  for(const dx of [-105,105])obstacles.push({x:stone.x+dx,y:stone.y,r:58})
 }
 let inscription;
 add(...hut,'cabin',1,0,0);
 objects.sort((a,b)=>a.y-b.y);
 function picture(i){
  if(!pics[i]||pics[i].discarded){
   if(i>=9){
    const slab=canvas(240,148);
    outcrop(slab.getContext('2d',{willReadFrequently:true}),random(3701*i),picture,light,i-9);
    pics[i]=slab
   }else pics[i]=i>=6?boulder(i+6):fir(157+i*59,i%2===0)
  }
  return pics[i]
 }
 // Repaint evicted surfaces instead of creating a canvas at each boundary.
 // Always leave room for the visible rectangle and its prefetch margin.
 let capacity=32;
 function tile(i,j){
  const key=i*100+j;
  let v=tiles.get(key);
  if(v)tiles.delete(key);
  if(!v||v.discarded){
   if(tiles.size>=capacity){
    const oldest=tiles.keys().next().value;
    v=tiles.get(oldest);tiles.delete(oldest)
   }
   v=ground(i,j,stamp,royal,v?.discarded?null:v)
  }
  tiles.set(key,v);return v
 }
 function *warm({w=1536,h=729,shortcut,spawn}){
  while(water.prepare&&!water.prepare())yield;
  for(let i=0;i<9;i++)yield picture(i);
  if(royal)for(const name of ['standard','pillar'])yield royal.warm?.(name);
  // Warm the final wide shot of the wake-up dolly, or the actual landing
  // point of a shortcut. A wrong prefetch would stall the first camera pan.
  const crossing=royal&&['crossing','bridge'].includes(shortcut);
  if(crossing)for(let i=9;i<15;i++)yield picture(i);
  const [x,y]=spawn??(crossing?royal.westPath.trail.at(-1):shortcut==='stone'?stone.front:shortcut==='pond'?lake:[0,0]);
  const k=max(w/2200,.42,min(2.6,x||y?max(w/1800,h/940,min(w/1120,h/750)):h/965));
  const X=w/(2*k),Y=h/(2*k),mid=y-min(215,.436*Y);
  const left=floor((x-X)/tileSize),right=floor((x+X)/tileSize);
  const top=floor((mid-Y)/tileSize),bottom=floor((mid+Y)/tileSize);
  capacity=max(32,(right-left+1)*(bottom-top+1));
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++)yield tile(i,j)
 }
 let preload,ready=false;
 function prepare(options={}){
  if(ready)return true;
  preload??=warm(options);
  if(preload.next().done){preload=null;ready=true}
  return ready
 }
 // Keep the respawn off the critical frame after a fall. Only one missing
 // patch per step; already cached patches are promoted before recycling.
 let homeQueue;
 function primeHome(w,h){
  if(!homeQueue||homeQueue.w!==w||homeQueue.h!==h){
   const k=max(w/2200,.42,min(2.6,h/965)),X=w/(2*k),Y=h/(2*k);
   const mid=-min(215,.436*Y),list=[];
   for(let j=floor((mid-Y)/tileSize);j<=floor((mid+Y)/tileSize);j++)
    for(let i=floor(-X/tileSize);i<=floor(X/tileSize);i++){
     if(tiles.has(i*100+j))tile(i,j);
     else list.push([i,j])
    }
   homeQueue={w,h,list:list.sort(([x,y],[a,b])=>x*x+y*y-a*a-b*b)}
  }
  const patch=homeQueue.list.shift();
  if(patch)tile(...patch)
 }
 function draw(c,t,view,hero,drawHero,cabin,door,lit,actors){
  homeQueue=null;
  const {left,right,top,bottom}=view;
  const padding=right-left>2370?0:92;
  const cols=Math.ceil((right-left+2*padding)/tileSize)+1;
  const rows=Math.ceil((bottom-top+2*padding)/tileSize)+1;
  capacity=max(32,cols*rows);
  while(tiles.size>capacity)tiles.delete(tiles.keys().next().value);
  for(let j=floor(top/tileSize);j<=floor(bottom/tileSize);j++)for(let i=floor(left/tileSize);i<=floor(right/tileSize);i++){
   c.drawImage(tile(i,j),border,border,tileSize+1,tileSize+1,i*tileSize,j*tileSize,tileSize+1,tileSize+1)
  }
  // Prepare one approaching tile per frame before crossing a tile boundary.
  // Spreading this work avoids a row of new mosaics on a single step.
  nextTile:for(let j=floor((top-padding)/tileSize);j<=floor((bottom+padding)/tileSize);j++){
   for(let i=floor((left-padding)/tileSize);i<=floor((right+padding)/tileSize);i++){
    if(!tiles.has(i*100+j)){tile(i,j);break nextTile}
   }
  }
  if(top<lake[1]+447&&bottom>lake[1]-447&&left<lake[0]+850&&right>lake[0]-850){
   c.save();c.translate(...lake);water.draw(c,t);c.restore()
  }
  if(royal)royal.floor(c,t,view);
  else if(bottom>-160&&top<120){
   c.save();c.translate(0,-12);c.globalAlpha=.55+.17*cos(t*2);
   light(c,0,0,205,'#8433fa82',.6);
   if(rune.discarded)rune=ring();
   c.drawImage(rune,-160,-82.5,320,165);c.restore()
  }
  if(!royal&&left< -55&&top<110&&bottom> -167)stones(c,t,lit,left,right);
  // Flecks of blossoming code move in the same wind as the rain.
  for(const f of flowers){
   const {x,y,a,b}=f;if(x<left-24||x>right+24||y<top-15||y>bottom+30)continue;
   const dx=4*sin(t*1.3+y*.03+x*.021)+2,h=17+b*10;
   for(let i=-1;i<=1;i++){
    const u=x+i*8,v=y+i*4,dy=h*(i?.73:1);
    line(c,u,v,u+dx+i*3,v-dy,'#72b6ac92',1);
    stamp(c,i?16:19,b>.82?17:b>.39?16:5,u+dx+i*3,v-dy+4,9+b*4)
   }
   if(b>.5){c.globalAlpha=.66+sin(a+t*2)*.32;light(c,x+dx,y-h,14,b>.82?'#ffb66068':'#697aff8a');c.globalAlpha=1}
  }
  const visible=[];
  for(const o of objects){
   const {x,y,s,kind}=o;
   if(y>bottom+580)break;
   const dx=kind==='rock'?74*s:kind==='bank'?120*s:kind==='tree'?158*s:kind==='lamp'?130:400;
   const dy=kind==='rock'?87*s:kind==='bank'?106*s:kind==='tree'?444*s:kind==='lamp'?155:524;
   if(x<left-dx||x>right+dx||y<top-78||y>bottom+dy)continue;
   visible.push(o);
   if(kind==='lamp'){light(c,x,y,128,'#ffa03864',.59);light(c,x,y,51,'#ff774855',.46)}
   else if(kind==='tree'&&y-bottom<=78*s+4){
    if(!shade||shade.discarded){
     shade=canvas(172,94);
     const sh=shade.getContext('2d',{willReadFrequently:true});
     sh.translate(86,47);sh.scale(.6,.6);
     light(sh,0,0,143,'#02040ef8',.53);oval(sh,-10,4,25,9,'#041018e0')
    }
    c.drawImage(shade,x-133*s,y-82*s,286*s,156*s)
   }
   else if(kind==='rock'||kind==='gate')oval(c,x,y,64*s,14*s,'#050816b0')
  }
  // Moving actors use world coordinates and the same depth order as scenery.
  if(actors?.length){
   for(const a of actors)if(a.x>=left-200&&a.x<=right+200&&a.y>=top-160&&a.y<=bottom+220)visible.push(a);
   visible.sort((a,b)=>a.y-b.y)
  }
  let drawn=false;
  for(const o of visible){
   const {x,y,s,index,kind}=o;
   if(!drawn&&y>hero.y){drawHero();drawn=true}
   if(o.draw){c.save();o.draw(c);c.restore()}
   else if(kind==='inscription'){
    inscription??=makeInscription({hut,canvas,random,light,poly,line,oval});
    c.save();c.translate(x,y);inscription(c,t,hero);c.restore()
   }
   else if(kind==='royal'){royal.draw(c,t,o,hero)}
   else if(kind==='lamp'){
    if(lantern.discarded)lantern=beacon();
    c.drawImage(lantern,x-49.6,y-111.2,99.2,129.6);
    light(c,x,y-73,72+sin(t*6+x)*4,'#ff843974');light(c,x,y-73,19,'#ffdf8ab0')
   }else if(kind==='cabin'){
    c.save();c.translate(x,y);cabin.outside(c,t,door);c.restore()
   }else{
    const tree=kind==='tree',img=picture(index),width=img.width*s,dy=(tree?438:kind==='bank'?106:82)*s;
    const through=y>hero.y&&y-hero.y<dy&&abs(x-hero.x)<width*(tree?.38:.46)+15;
    // The canopy gradually becomes transparent over the traveller.
    const target=through?.17:1;
    o.alpha+=.19*(target-o.alpha);if(abs(o.alpha-target)<.01)o.alpha=target;
    c.globalAlpha=o.alpha;c.drawImage(img,x-width/2,y-dy,width,img.height*s);c.globalAlpha=1
    if(!royal&&kind==='gate'&&s>1.4){
     c.save();c.translate(x,y-41*s);c.scale(s,s);c.globalAlpha=o.alpha;
     light(c,0,0,61,'#4cedf09f');const v=lit?'#cb91ff':'#c2fff8';
     for(const d of [-1,1]){
      line(c,0,d*21,d*13,0,v,2);line(c,0,d*21,-d*13,0,v,2)
     }
     line(c,-9,0,9,0,v,1.5);line(c,0,-14,0,14,v,1.5);c.restore()
    }
   }
  }
  if(!drawn)drawHero()
 }
 const guide=royal?.guide??original;
 return {depth,draw,obstacles,prepare,primeHome,trail:guide.trail,nearest:guide.nearest,point:guide.point,westPath:royal?.westPath,home:royal?.home,minX:royal?-4100:-1900,maxX:royal?3540:1540}
}
