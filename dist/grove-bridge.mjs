import {vault} from './grove-vault.mjs';
import {drawTiger} from './grove-tiger.mjs';

const {sin,cos,PI,max,min,abs,floor,exp}=Math,TAU=PI*2,span=1420,start=1544,end=-78;
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)};
const noise=i=>{const n=sin(i*127.113+552)*43758.5;return n-floor(n)};
const captions={
 fa:['به چپ حرکت کن','تعادل','برگشت به جنگل','باز کردن گاوصندوق','کلید سبز لازم است'],
 en:['Move left','Balance','Return to the forest','Open the safe','Green key required'],
 es:['Ve a la izquierda','Equilibrio','Volver al bosque','Abrir la caja fuerte','Necesitas la llave verde'],
 ru:['Иди влево','Баланс','Вернуться в лес','Открыть сейф','Нужен зелёный ключ'],
 ja:['左へ進む','バランス','森へ戻る','金庫を開ける','緑の鍵が必要'],
 ko:['왼쪽으로 이동','균형','숲으로 돌아가기','금고 열기','초록색 열쇠가 필요합니다'],
 zh:['向左移动','平衡','返回森林','打开保险箱','需要绿色钥匙']
};
function gradient(c,y,h,...colors){
 const g=c.createLinearGradient(0,y,0,h);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function dot(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function path(c,p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function face(c,f,...p){path(c,p);c.fillStyle=f;c.fill()}
function stroke(c,f,w,...p){path(c,p);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
function oval(c,x,y,r,h,f){
 c.save();c.translate(x,y);c.scale(1,h/r);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');dot(c,0,0,r,g);c.restore()
}
function pine(c,x,y,h,f,n){
 rect(c,x-h*.014,y-h,h*.028,h,f);
 for(let i=0;i<16;i++){
  const u=(i+1)/18,b=y-h+h*u,l=(.075+.18*u)*h*(.5+noise(n+i)*.65);
  for(let d of [-1,1]){
   const a=d*l*(.7+noise(n-i+d)*.27);
   face(c,f,x,b-h*.15,x+a*.6,b-h*.036,x+a,b,x+a*.38,b-h*.018,x+a*.68,b+h*.025,x,b)
  }
 }
}
// Distant layers are painted once. World-space parallax remains independent of the rope motion.
function gorge(c,w,h){
 rect(c,0,0,w,h,gradient(c,0,h,'#07091e','#272851','#56618a','#555079','#1b203d','#09091b'));
 const x=w*.42,y=h*.39,r=h*.135;
 oval(c,x,y,r*3.1,r*3.1,'#a4d9ff91');
 for(let i=0;i<550;i++){
  const X=w*noise(i),Y=h*.58*noise(3*i);
  dot(c,X,Y,noise(i+1)*1.1,'#c5e9ffd0');
  if(i%21===0)oval(c,X,Y,6,6,'#c1e3ff9e')
 }
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
 dot(c,x,y,r,'#d3eefb');dot(c,x+r*.31,y-r*.18,r*.91,'#657fa5');
 oval(c,x+r*.47,y-r*.26,r,r,'#526697c0');
 for(let i=0;i<92;i++){
  const a=TAU*noise(i+8),d=noise(i)*r;
  dot(c,x+d*cos(a),y+d*sin(a),noise(i+10)**3*r*.13,'#59728e24')
 }
 c.restore();
 for(let i=0;i<2;i++){
  c.beginPath();c.ellipse(x,y,r*(1.24+.1*i),r*(1.24+.1*i),0,0,TAU);
  c.strokeStyle='#bddfff6a';c.lineWidth=.7;c.stroke()
 }
 for(let i=0;i<37;i++)oval(c,noise(i+20)*w,h*(.27+noise(i+51)*.3),w*(.13+noise(i)*.18),8+noise(i+11)*27,'#a9bfdd41');
 // The last watchtower rises behind the ridgeline.
 c.save();c.translate(w*.69,h*.424);c.scale(h/710,h/710);
 for(let i=-2;i<=2;i++){
  const a=i*19,b=abs(i)*28+noise(i)*21,ink='#313659';
  rect(c,a-11,b,23,212,ink);rect(c,a+6,b,6,215,'#202644');
  face(c,ink,a-15,b+2,a,b-47,a+16,b+2);
  face(c,'#202644',a,b-47,a+16,b+2,a+6,b+2);
  rect(c,a-.6,b-57,1,18,ink);
  face(c,'#703d5d',a,b-56,a+13,b-55,a+19,b-58,a+13,b-50,a,b-51);
  for(let j=0;j<3;j++){
   const u=a-8+j*5;
   rect(c,u,b+9,2,8,'#ffd28c');oval(c,u,b+10,9,12,'#ffad6582')
  }
 }
 c.restore();
 for(let k=0;k<3;k++){
  const step=38+32*k,f=['#494f78','#33385d','#1d2544'][k],rim=['#6978a0','#495885','#303f62'][k];
  for(let i=-1;i<w/step+2;i++){
   const xx=step*i,yy=h*(.34+.09*k+noise(i+k*220)*.28+.04*cos(i*2.3));
   face(c,f,xx-step,yy+h*.29,xx-step*.23,yy+12,xx,yy,xx+step*.35,yy+7,xx+step*1.1,yy+h*.28,xx+step*1.4,h,xx-step*1.3,h);
   face(c,rim,xx,yy,xx-step*.23,yy+12,xx-step*.79,yy+h*.21,xx-5,yy+33,xx-step*.13,yy+66,xx+5,yy+26);
   if(k>0){
    for(let j=-3;j<4;j++)pine(c,xx+j*7,yy+12+abs(j)*7,12+noise(i*4+j)*32,f,i+j*3)
   }
   if(k===2&&i%3===0){
    const len=h-yy;
    const g=gradient(c,yy,h,'#9be5ffab','#6198b58c','#517c9700');
    for(let j=0;j<19;j++)rect(c,xx-10+noise(j+1)*21,yy+10+noise(j)*12,1+noise(j-1)*2,len,g);
    oval(c,xx,yy+44,49,95,'#8fcfff60')
   }
  }
  for(let i=0;i<13;i++)oval(c,w*noise(i+34),h*(.61+.095*k+noise(i)*.15),w*.31,h*.078,'#87a0cb52')
 }
 rect(c,0,h*.66,w,h*.34,gradient(c,h*.66,h,'#16234200','#0c0e22'));
 // A subtle grain keeps the dark sky from banding on low-contrast displays.
 for(let i=0;i<22000;i++)rect(c,w*noise(i),h*noise(i*3.2),noise(i)*2.1,1.2,i%2?'#07041528':'#adc9ff19')
}
// A side shelf includes the basalt face, scree, roots, silver grass and rope anchor.
function shelf(c){
 const rock=gradient(c,-11,271,'#354151','#1a1b32','#090917');
 face(c,rock,-1200,-10,-18,-14,1,-5,5,26,-34,68,-39,140,-98,201,-124,1240,-1200,1240);
 for(let i=0;i<25;i++){
  const x=-i*37-18,h=49+noise(i)*168,y=-13+noise(i+6)*8;
  face(c,i%3?'#16172d':'#1c2038',x-45,y,x+9,y,x+12,h*.4,x,h+11,x-22,h*1.2,x-35,h*.77);
  face(c,'#30334b',x-30,y,x-13,y,x-23,h*.64,x-40,h*.69);
  face(c,'#46536b',x-41,y+5,x-28,y-4,x+3,y-3,x+7,y+3,x-15,y+11);
  if(i===0||i>4){
   for(let j=0;j<8;j++){
    const a=x-j*5,b=noise(j*4+i)*19;
    face(c,j%2?'#348781':'#214958',a-3,y,a-10+b*.75,y-b,a+2,y);
    if(j%5===0)dot(c,a-9+b*.7,y-b,1.4,'#bafafa')
   }
  }
 }
 for(let i=0;i<6;i++){
  const x=-285-i*38;
  pine(c,x,-6,183+noise(i)*312,'#0a1223',i)
 }
 for(let i=0;i<4;i++){
  const x=-260-i*68;
  face(c,'#0a1021',x-37,0,x+7,-168,x-5,-207,x+12,-209,x+30,-166,x+20,0);
  face(c,'#0a1021',x-6,-104,x+54,-167,x+71,-224,x+135,-289,x+67,-225,x+45,-174,x+3,-155);
  face(c,'#0a1021',x+51,-164,x+117,-196,x+146,-231,x+115,-199,x+51,-172);
  stroke(c,'#263548',2,x+28,-10,x+18,-67,x+11,-113,x+53,-165);
  stroke(c,'#1e293e',1,x+8,-20,x+3,-52,x-3,-89);
  for(let j=0;j<6;j++){
   const a=x+41+j*15,b=-159-j*9;
   stroke(c,'#0c1626',1.3,a,b,a+17,b+noise(j)*13,a+25,b-1)
  }
 }
 for(let i=0;i<60;i++){
  const a=-15-noise(i)*382,b=-8+noise(7*i)*9,l=6+noise(i+9)**3*64;
  stroke(c,i%2?'#1c3a41':'#33505a',1.9,a,b,a-2,b+l*.75,a+1,b+l);
  for(let j=0;j<l/7;j++){
   const side=j%2?1:-1,yy=b+j*7;
   face(c,j%3?'#286468':'#408384',a,yy,a+side*5,yy+2,a+side*6,yy+6,a+side*2,yy+5)
  }
 }
}
function lamp(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);
 oval(c,0,0,60,60,'#ff993b69');oval(c,0,0,24,24,'#ffb34da8');
 face(c,'#351f20',-10,-8,0,-19,10,-8,7,10,0,19,-7,10);
 face(c,'#ffc159',-7,-7,0,-12,7,-7,5,8,0,13,-5,8);
 face(c,'#ffffce',-3,-7,0,-10,3,-7,3,8,0,11,-3,8);
 for(let d of [-1,1])rect(c,-10,d*9-1,20,2,'#99602f');
 c.restore()
}
function anchor(c,x){
 c.save();c.translate(x,-8);
 rect(c,-7,-105,14,125,'#201717');rect(c,-5,-106,7,120,'#664030');
 rect(c,-4,-105,2,120,'#a96f48');
 for(let y of [-91,-66,-21,4]){
  rect(c,-9,y,18,9,'#35272c');rect(c,-9,y,18,2,'#b4926c');
  dot(c,0,y+5,1.75,'#ffca83')
 }
 lamp(c,0,-116,1.12);c.restore()
}

export function makeBridge({lang='en',reduced=false,cue=()=>{},hero,hasKey}){
 const text=captions[lang]||captions.en;
 const touch=globalThis.matchMedia?.("(pointer: coarse)")?.matches;
 let x=start,t=0,faceDir=-1.34,stride=0,speed=0,wind=0,sway=0,velocity=0;
 let mode='',age=0,result='',locked=0,foot=0,sky=null,ledge=null;
 function drawShelf(c){
  // The two banks share a mirrored texture. The lock, lanterns and rider stay live.
  if(typeof OffscreenCanvas!=='function'){shelf(c);return}
  if(!ledge){
   ledge=new OffscreenCanvas(908,800);
   const b=ledge.getContext('2d');b.translate(880,512);b.lineJoin='round';
   shelf(b)
  }
  rect(c,-3200,-6,2321,1410,'#090917');
  rect(c,-890,287,766,1100,'#090917');
  c.drawImage(ledge,-880,-512)
 }
 const progress=()=>(start-x)/(start-end);
 const onRope=()=>x>0&&x<span;
 function step(dt,dx=0,dy=0){
  if(result)return;
  t+=dt;locked=max(0,locked-dt);
  if(mode){
   const last=age;age+=dt;
   if(mode==='fall'){
    if(last<1.19&&age>=1.19){cue('bump');cue('slash')}
    if(age>2.29)result='fall'
   }else{
    if(last<.62&&age>=.62)cue('wood');
    if(last<1.35&&age>=1.35)cue('door');
    if(last<2.4&&age>=2.4)cue('ready');
    if(age>3.68)result='opened'
   }
   return
  }
  // Use small substeps so an identical gust is recoverable on slower displays.
  const length=max(1,Math.hypot(dx,dy)),vx=dx/length,vy=dy/length;
  let remain=dt;
  while(remain>0){
   const d=min(remain,1/90),prev=x;remain-=d;
   x=clamp(x+d*177*vx,end,start);
   const dist=abs(x-prev);
   if(dist>.001)faceDir+=(Math.sign(vx)*1.34-faceDir)*min(1,16*d);
   stride+=dist*.084;
   speed+=((dist>.001?.83:0)-speed)*min(1,d*15);
   if(stride-foot>PI){foot=stride;cue(onRope()?'wood':'step')}
   if(!onRope()){sway=velocity=wind=0;continue}
   wind+=d;
   const gust=1.7*sin(wind*1.39+.35)+.6*sin(wind*2.7+.9);
   velocity+=(gust+.58*sway+3.1*vy-2.4*velocity)*d;
   const old=sway;sway+=velocity*d;
   if(abs(old)<.76&&abs(sway)>=.76)cue('wood');
   if(abs(sway)>=1){
    sway=Math.sign(sway);mode='fall';speed=0;cue('slash');return
   }
  }
 }
 function interact(){
  if(mode||result)return;
  if(x>span+40){result='back';return}
  if(x>end+39)return;
  if(!hasKey){if(locked<.15)cue('bump');locked=.92;return}
  mode='opened';faceDir=-1.34;speed=0;cue('greet')
 }
 function sag(a){
  const n=clamp(a/span);
  return 4*n*(1-n)*(96+(reduced?0:sin(t*3.84)*2.3+sway*8))+
   7*max(0,1-abs(x-a)/174)*sin(PI*n)
 }
 function timber(c,left,right,front){
  const n=44,dx=span/n,lean=sway*(reduced?2:5);
  const first=clamp(floor(left/dx)-1,0,n),last=clamp(floor(right/dx)+2,0,n);
  if(!front){
   for(let i=first;i<last;i++){
    const a=i*dx+1,b=a+dx-2.6,ay=sag(a),by=sag(b),e=noise(i)*2;
    const u=ay+9+lean,v=by+8+lean;
    face(c,'#211624',a,u,b,v,b-2,v+10,a+2,u+10);
    face(c,i%3?'#905c46':'#775145',a+3,u+1,b-2,v+1,b-4,v+6,a+3,u+8);
    face(c,i%3?'#715345':'#8c6d54',a+4,ay-13-lean,b-2,by-12-lean,b,v,a,u);
    for(let j=0;j<4;j++){
     const ox=noise(i*7+j)*15,dy=noise(i*3+j)*9;
     stroke(c,j%2?'#310e184d':'#f9bf8d5c',.9,a+4+ox,ay-8+dy,a+10+ox,ay-8+dy-e,a+12+ox,ay-7+dy)
    }
    stroke(c,'#c39671',1.3,a,u-1,b,v-1);
    stroke(c,'#443030',1,a+4,u-5-e,b-4,v-6+e);
    stroke(c,'#402932',1,a+e*6,ay-9,a+e*7+2,ay-2,a+e*9,ay+4);
    for(let j of [a+5,b-6]){dot(c,j,u-4,1.9,'#352632');dot(c,j,u-5,1,'#ceb287')}
   }
  }
  const dir=front?1:-1;
  const lower=[],upper=[];
  for(let i=first;i<=last;i++){
   const a=i*dx,y=sag(a),ha=y-66+dir*13+sin(i*PI/4)*sin(i*PI/4)*9+dir*lean;
   lower.push(a,y+dir*11+lean*.46);upper.push(a,ha);
   if(i%4===0){
    stroke(c,'#2e1c26',4,a,ha-4,a,y+dir*11+4);
    stroke(c,'#ad8866',1.2,a-1,ha,a-1,y+dir*11+4);
    for(let j=0;j<3;j++)stroke(c,'#845642',1.7,a-4,ha-5+j*3,a+4,ha-3+j*3);
   }
   if(front&&i%8===4){
    const ox=a+sin(t*2.5+i)*5,oy=y+46;
    stroke(c,'#634032',2,a,y+10,ox,oy-13);lamp(c,ox,oy,.73);
   }
   if(front&&i%8===2){
    const fl=reduced?0:sin(t*5+i)*.5;
    face(c,'#983d4a',a,ha-2,a+15,ha-2,a+17+fl*12,ha+18,a+8+fl*12,ha+12,a+4+fl*9,ha+23)
   }
  }
  if(last>first)for(const p of [lower,upper]){
   stroke(c,'#231921',front?5:4,...p);
   stroke(c,front?'#a87253':'#78584e',front?3:2,...p);
   stroke(c,front?'#e0af78':'#98765d',.9,...p)
  }
 }
 function hud(c,w,h){
  if(mode||x<0)return;
  const amber='#ffe1a3',red='#ff7766',pale='#fff6d7';
  const k=min(1.22,w/360,max(.74,h/680));
  c.save();c.translate(w/2,h*.195);c.scale(k,k);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 15px Vazirmatn, Tahoma, sans-serif';
  c.shadowBlur=4;c.shadowColor='#000';
  c.fillStyle=pale;c.direction=lang==='fa'?'rtl':'ltr';
  c.fillText(onRope()?text[1]:text[0],0,-23);
  c.direction='ltr';
  if(!onRope()){
   c.fillStyle=amber;c.fillText(touch?'⟵':'←   A',0,2);c.restore();return
  }
  c.shadowBlur=0;face(c,'#0c0e21cf',-120,0,-110,-9,110,-9,120,0,110,9,-110,9);
  const warn=abs(sway)>.7;
  for(let i=-20;i<=20;i++){
   const z=i%4===0?5:2;
   rect(c,i*5.4-.8,-z,1.6,z*2,abs(i)>=15?red:(abs(i)<6?'#80f9d0':amber))
  }
  c.font='bold 16px monospace';
  for(let d of [-1,1]){
   const selected=d*sway<-.14;
   face(c,'#0b0c229c',d*118,0,d*127,-11,d*160,-11,d*167,0,d*160,11,d*127,11);
   c.fillStyle=selected?(warn?red:pale):'#d5cedf';
   c.fillText(touch?(d<0?'↑':'↓'):(d<0?'W ↑':'↓ S'),d*144,0);
   if(selected)stroke(c,c.fillStyle,1.5,d*131,12,d*157,12)
  }
  c.translate(108*sway,0);
  oval(c,0,0,20,23,warn?'#ff5836ed':'#ded4ffbc');
  face(c,'#101628',-9,0,0,-15,9,0,0,15);face(c,warn?red:pale,-7,0,0,-12,7,0,0,12);
  c.restore()
 }
 function draw(c,w,h){
  if(w<=0||h<=0)return;
  const falling=mode==='fall',unlock=mode==='opened';
  const impact=falling?max(0,age-1.19):0,zoom=unlock?smooth(age/.82):0;
  const chasm=sag(x),drop=falling?min(1,(age/1.19)**2):0,fallY=604-chasm;
  const base=min(h/530,w/344);
  const k=base+(min(w/321,base*(reduced?1.13:2.07))-base)*zoom;
  const vw=w/k,vh=h/k,seek=x-min(vw*.125,134);
  const camX=seek+(x-seek)*smooth(drop*3)+(-187-seek)*zoom;
  const camY=chasm-vh*.133+drop*(fallY+vh*.09)+zoom*vh*.02;
  const shake=!reduced&&impact>0?exp(-impact*12)*10:0;
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineJoin='round';
  const sw=w+min(240,w*.48),sh=h*1.14,scale=min(1,1720/sw,1050/sh);
  if(!sky||sky.w!==sw||sky.h!==sh){
   const buffer=typeof OffscreenCanvas==='function'?new OffscreenCanvas(Math.ceil(sw*scale),Math.ceil(sh*scale)):null;
   if(buffer){const b=buffer.getContext('2d');b.scale(scale,scale);gorge(b,sw,sh)}
   sky={buffer,w:sw,h:sh}
  }
  const sx=(w-sw)*(1-progress()),sy=-h*(.005+.127*clamp(chasm/110));
  if(sky.buffer)c.drawImage(sky.buffer,sx,sy,sw,sh);
  else{c.save();c.translate(sx,sy);gorge(c,sw,sh);c.restore()}
  if(falling)rect(c,0,0,w,h,'rgba(9,5,21,'+drop*.85+')');
  c.save();c.translate(w*.5+shake*sin(age*109),h*.5+shake*cos(age*98));c.scale(k,k);c.translate(-camX,-camY);
  const left=camX-vw/2-26,right=camX+vw/2+26;
  if(!reduced)for(let i=0;i<79;i++){
   const a=left+(noise(i)*vw+t*(9+i%8)*2)%(vw+50),b=camY+vh*(noise(i+100)-.5)+sin(i+t)*8;
   if(i<18)stroke(c,'#c1cdff42',.9,a,b,a+14+i,b-1,a+24+i,b+.5);
   else dot(c,a,b,.7+noise(i)*.9,i%5?'#ece1ff91':'#ffc578')
  }
  if(left<40){drawShelf(c);vault(c,reduced?0:t,unlock?age:0,locked,hasKey);anchor(c,0)}
  if(right>span-46){
   c.save();c.translate(span,0);c.scale(-1,1);drawShelf(c);c.restore();anchor(c,span)
  }
  timber(c,left,right,false);
  if(!falling)oval(c,x,chasm+4,36,7,'#080216ed');
  const px=x+(falling?-sin(min(1,age/1.19)*PI)*43:0),py=chasm+fallY*drop;
  if(!impact){
   if(falling)timber(c,left,right,true);
   c.save();c.translate(px,py-1);
   c.rotate((reduced?.08:.31)*sway+(falling&&!reduced?age*2.28*sway:0));
   if(falling)c.translate(0,37*drop);
   oval(c,0,-42,74,79,'#9b3dfe77');
   hero(c,reduced?0:t,faceDir,stride,speed,1,{crowned:true,swing:0});c.restore();
  }
  if(!falling)timber(c,left,right,true);
  if(unlock&&age>2.48){
   const p=smooth((age-2.48)/.69),s=.24+.73*p;
   c.save();c.translate(-179-18*(1-p),-57*(1-p)-17*sin(PI*p));
   oval(c,0,-16,82,55,'#4affe674');
   c.globalAlpha=smooth((age-2.48)/.23);c.scale(s,s);
   drawTiger(c,reduced?0:t,reduced?0:sin(PI*p),1);c.restore()
  }
  if(falling){
   for(let i=0;i<28;i++){
    const xx=x+(i-14)*33,y=610+noise(i)*40;
    face(c,'#120f23',xx-26,y+113,xx+5,y-44,xx+23,y+100);
    face(c,'#685787',xx-8,y+22,xx+5,y-44,xx+5,y+44)
   }
   rect(c,x-800,686,1600,900,'#0b0616');
   if(impact){
    const a=impact;
    oval(c,x,600,170,145,'#8b48ffac');
    for(let i=0;i<63;i++){
     const xx=x+(noise(i)-.5)*a*422,y=595-a*(90+noise(i+3)*340)+a*a*439;
     const d=2+noise(i+9)*5;
     face(c,i%4?'#ba87f8':'#ffe690',xx,y,xx+d,y-d*.7,xx+d*1.45,y+d)
    }
   }
  }
  c.restore();
  const vignette=c.createRadialGradient(w/2,h/2,min(w,h)*.22,w/2,h/2,Math.hypot(w,h)*.54);
  vignette.addColorStop(0,'#06031400');vignette.addColorStop(1,'#060314ac');rect(c,0,0,w,h,vignette);
  if(impact){
   c.save();c.translate(w*.5,h*.535);
   for(let i=0;i<12;i++){
    c.rotate(TAU/12);const l=min(w,h)*(.3+noise(i)*.5)*smooth(impact/.3);
    stroke(c,'#eadaff96',1,0,0,l*.28,6,l*.34,-2,l*.45,4,l,-13);
    stroke(c,'#9c90b7ad',.8,l*.34,-2,l*.42,-16,l*.59,-22)
   }
   c.restore();
   rect(c,0,0,w,h,'rgba(7,4,14,'+smooth((impact-.17)/.68)+')')
  }
  if(unlock&&age>3)rect(c,0,0,w,h,'rgba(7,21,21,'+smooth((age-3)/.66)+')');
  hud(c,w,h);c.restore()
 }
 return {step,interact,draw,get progress(){return progress()},get balance(){return sway},
  get result(){return result},get prompt(){return mode||result?'':x>span+40?text[2]:x<=end+39?text[hasKey?3:4]:''}}
}
