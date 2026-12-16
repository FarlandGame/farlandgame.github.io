// FARLAND_GAME.exe • a lost media player, a borrowed heart, two copies of a file.
import {makeFigure} from './desktop-figure.mjs?v=19';
import {makeTunnel} from './desktop-tunnel.mjs?v=19';
import {makeSecret} from './desktop-secret.mjs?v=19';

const {PI,sin,cos,min,max,hypot,abs,round,floor}=Math;
const sat=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function smooth(a,b,t){const p=sat((t-a)/(b-a));return p*p*(3-2*p)}
function sheet(w,h,paint){
 const e=document.createElement('canvas');e.width=max(1,round(w));e.height=max(1,round(h));
 paint(e.getContext('2d'),e.width,e.height);return e
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function label(c,s,x,y,px,col='#080808',center=false,font='Tahoma, sans-serif'){
 c.fillStyle=col;c.textAlign=center?'center':'left';c.font=px+'px '+font;c.textBaseline='middle';c.fillText(s,x,y)
}
function fade(c,w,h,a){if(a<=0)return;c.save();c.globalAlpha=sat(a);box(c,0,0,w,h,'black');c.restore()}
function path(c,pts,color,weight=1){
 c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.stroke()
}
function bevel(c,x,y,w,h,r=1,pressed=false){
 box(c,x,y,w,h,'#c7c7c7');
 for(let i=0;i<2;i++){
  const light=pressed?['#676767','#25252b']:['#ececec','white'],dark=pressed?['white','#e4e4e4']:['#111121','#737373'];
  const l=x+r*(i+.5),u=y+r*(i+.5),right=x+w-r*(i+.5),base=y+h-r*(i+.5);
  path(c,[[l,base],[l,u],[right,u]],light[i],r);
  path(c,[[right,u],[right,base],[l,base]],dark[i],r)
 }
}
function light(c,x,y,r,color,strength=1){
 if(r<.1)return;
 c.save();c.globalAlpha*=strength;
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
 box(c,x-r,y-r,2*r,2*r,g);c.restore()
}
const shape=['0011100011100','0111110111110','1111111111111','1111111111111','0111111111110','0011111111100','0001111111000','0000111110000','0000011100000','0000001000000'];
function half(side){
 return sheet(260,200,c=>{
  for(let j=0;j<shape.length;j++)for(let i=0;i<13;i++){
   if(shape[j][i]==='0'||(i<=6+(j%3===0?-1:0))!==side)continue;
   const x=i*20,y=j*20,n=(i*17+j*31)%5;
   box(c,x,y,20,20,'#460215');box(c,x+.5,y+.5,18.5,18.5,['#e50431','#b90024','#fb1e35','#810018','#fe2450'][n]);
   box(c,x+1,y+1,17,2,'#ffb0ac');box(c,x+2,y+3,1,14,'#ff686a');
   if(n===0||n===3){
    path(c,[[x+5,y+6],[x+14,y+15]],'#ffe0d7',2);
    path(c,[[x+5,y+15],[x+14,y+6]],'#ffe0d7',2)
   }else if(n===2)box(c,x+5,y+12,9,2,'#ffbabb');
   else {box(c,x+5,y+6,10,9,'#ffafaf');box(c,x+6,y+9,8,5,'#c71938')}
  }
 });
}
function screenArt(W,H,X,Y,w,h,u){
 return sheet(W,H,c=>{
  box(c,0,0,W,H,'#008480');
  const start=W>1.3*H?29*u:W*.13,spacing=min(W*.245,104*u);
  const items=['My Computer','My Music','Internet','Recycle Bin'];
  items.forEach((s,i)=>{
   const left=W>1.3*H&&X>92*u;
   c.save();c.translate(left?X/2:start+spacing*i,left?(42+i*81)*u:Y*.39);c.scale(u,u);
   if(i===0){bevel(c,-13,-13,26,21);box(c,-10,-10,20,14,'#02013e');box(c,-9,-9,18,11,'#2843bc');bevel(c,-15,8,30,6);box(c,6,10,6,1,'#080808')}
   if(i===1){box(c,-15,-9,30,22,'#251900');box(c,-14,-13,14,7,'#ffed87');box(c,-14,-9,28,21,'#ffd44a');box(c,-13,-6,26,2,'#fff6bc');box(c,-11,-5,24,16,'#ffe780')}
   if(i===2){c.beginPath();c.arc(0,0,14,0,2*PI);c.fillStyle='#153991';c.fill();light(c,-5,-5,16,'#53e4ff');for(let j=0;j<17;j++)box(c,8*cos(7*j)-3,9*sin(j)-2,5,4,'#47ba4b')}
   if(i===3){bevel(c,-10,-9,20,22);bevel(c,-12,-12,24,6);for(let n=-6;n<=6;n+=4)box(c,n,-3,2,12,'#727277');label(c,'♻',0,2,14,'#026134',true)}
   label(c,s,1,25,11,'#044543',true);label(c,s,0,24,11,'white',true);c.restore()
  });
  const task=H-31*u;
  bevel(c,0,task,W,32*u,u);bevel(c,3*u,task+3*u,65*u,25*u,u);
  label(c,'Start',27*u,task+16*u,13*u);
  for(let i=0;i<4;i++)box(c,(9+7*(i%2))*u,task+(10+7*(i>>1))*u,6*u,6*u,['#e22','#163','#13a','#fd1'][i]);
  bevel(c,76*u,task+3*u,145*u,25*u,u,true);
  label(c,'▸   Media Player',87*u,task+16*u,12*u);
  bevel(c,W-78*u,task+3*u,73*u,25*u,u,true);label(c,'4:04 PM',W-42*u,task+16*u,11*u,'#080808',true);
  // Media player chrome. The playback surface is cut out of this plate.
  bevel(c,X-5*u,Y-43*u,w+10*u,h+104*u,u);
  const title=c.createLinearGradient(X,0,X+w,0);title.addColorStop(0,'#000080');title.addColorStop(1,'#087ac0');
  box(c,X-2*u,Y-40*u,w+4*u,20*u,title);
  label(c,'▧  FARLAND_GAME.avi - Media Player',X+3*u,Y-29*u,11.3*u,'white');
  for(let j=0;j<3;j++){bevel(c,X+w-(16+17*j)*u,Y-38*u,16*u,16*u,u);label(c,['×','□','_'][j],X+w-(8+17*j)*u,Y-30*u,13*u,'black',true)}
  label(c,'File      Edit      Device      Scale      Help',X+5*u,Y-11*u,11.5*u);
  bevel(c,X-2*u,Y-2*u,w+4*u,h+4*u,u,true);
  bevel(c,X,Y+h+14*u,w,18*u,u,true);
  for(let i=0;i<7;i++){
   bevel(c,X+i*24*u,Y+h+35*u,22*u,21*u,u,i===0);
   label(c,['▶','Ⅱ','■','◀◀','◀','▶▶','▸|'][i],X+(i*24+11)*u,Y+h+46*u,10*u,'#262635',true)
  }
  box(c,X+4*u,Y+h+7*u,w-8*u,2*u,'#61616a');box(c,X+4*u,Y+h+9*u,w-8*u,u,'#fff');
  c.clearRect(X,Y,w,h)
 })
}
function eyePlate(){
 return sheet(780,330,(c,w,h)=>{
  c.textAlign='center';c.font='11px monospace';c.textBaseline='middle';
  for(let i=0;i<83;i++)for(let j=0;j<30;j++){
   const x=(i-41)/40,y=(j-14.5)/14,d=hypot(2.4*x,y);
   if(abs(y)>1-Math.pow(abs(x),1.44)||d<.32)continue;
   const rim=abs(y)> .86-Math.pow(abs(x),1.44),glyph=d<.82?(d>.68?'#':'1'):rim?'▓':i%4?'█':'▊';
   c.fillStyle=d<.76?'#74ffbc':rim?'#658777':'#ecfff7';c.fillText(glyph,w*.5+9.3*(i-41),h*.5+11*(j-14.5))
  }
 })
}
function crawler(c,x,y,s,t){
 // Hinged limbs assembled from title bars and miniature dialog boxes.
 c.save();c.translate(x,y);c.scale(s,s);
 for(let side of [-1,1])for(let i=0;i<4;i++){
  const stride=sin(t*12+i*2.7+side*.8),k=side*(41+i*15),a=[side*(12+i*2),3*i],b=[k,-29+9*i+5*stride],d=[side*(58+i*18)+8*stride,20+i*6+min(0,stride)*12];
  for(let [p,q] of [[a,b],[b,d]]){
   const L=hypot(q[0]-p[0],q[1]-p[1]);c.save();c.translate(...p);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));
   path(c,[[0,0],[L,0]],'#070011',9);
   for(let j=0;j<L-3;j+=12){bevel(c,j,-4,11,8,.75);box(c,j+2,-2.5,6,2,'#271377');box(c,j+7,-2.5,2,2,'#e22149')}
   c.restore()
  }
 }
 for(let i=0;i<37;i++){
  const r=28*Math.sqrt(1-i/37);
  c.save();c.translate(r*cos(i*2.4),r*.84*sin(i*2.4));c.rotate(sin(i)*.83);bevel(c,-9,-6,18,14,.9);
  box(c,-8,-5,15,3,i%2?'#01167b':'#400458');box(c,3,-4,3,2,'#fa175c');label(c,i%2?'01':'×',-1,2,7,'black',true);c.restore()
 }
 for(let f of [-1,1]){box(c,f*8-5,10,11,9,'#11020b');box(c,f*8-3,11,7,5,'#ff052c');light(c,f*8,13,16,'#ff092d',.7)}
 c.restore()
}
export function makeHeartFilm(canvas){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,A=W/2,B=H/2,S=min(W,H);
 const u=min(W/346,H/714),w=min(W*.925,H*1.04),h=min(H*.63,W*1.14),X=A-w/2,Y=B-h/2+H*.027;
 const fig=makeFigure(),tunnel=makeTunnel(canvas),prize=makeSecret(canvas);
 const halves=[half(true),half(false)],eyes=eyePlate(),desktop=screenArt(W,H,X,Y,w,h,u);
 const grid=sheet(W,H,(p,w,h)=>{
   box(p,0,0,w,h,'#010604');light(p,A,B,S*.89,'#00361c',.67);
   for(let j=0;j<h;j+=11){
    const row=Array.from({length:Math.ceil(w/7)},(_,i)=>sin(i*4+j*9)>0?'1':'0').join('');
    label(p,row,0,j,11,j%4?'#0c41234a':'#73996722',false,'monospace')
   }
 });
 const scan=sheet(3,3,k=>box(k,0,0,3,1,'#00000031')),stripes=c.createPattern(scan,'repeat');
 let t=0,reduced=false;
 function heart(x,y,size,part=-1,rot=0){
  if(size<1)return;
  c.save();c.translate(x,y);c.rotate(rot);
  const a=size*(reduced?1:1+.105*Math.pow(max(0,cos(t*9)),6));
  light(c,0,0,a,'#f30039',.51);
  for(let i=0;i<2;i++)if(i===part||part===-1)c.drawImage(halves[i],-a*.5,-a*.385,a,a*.77);
  c.restore()
 }
 function scatter(x,y,size,p,color){
  if(reduced||p<=0||p>=1)return;
  c.save();c.globalAlpha*=(1-p);
  for(let i=0;i<110;i++){
   const k=i*2.39,r=size*(.1+.89*(i%13)/13)*p,side=size*.017;
   const a=x+r*cos(k),b=y+r*sin(k)+p*p*size*.34;
   box(c,a,b,side*1.4,side,i%4?color:'#fff');box(c,a,b,side*1.4,side*.33,'#380e91')
  }
  c.restore()
 }
 function player(end){
  const n=end?smooth(17.25,18.05,t):1,start=smooth(0,.27,t),lost=smooth(2.22,3.55,t),drop=smooth(3.83,4.61,t);
  const f=min(.91*h,w*.91),shift=reduced?0:sin(t*82)*smooth(2.3,3.2,t)*(1-smooth(3.6,4.2,t))*4*u;
  c.save();
  if(end&&!reduced){c.translate(A,B);c.rotate((1-n)*.34);c.scale(1+(1-n)*1.12,1+(1-n)*1.12);c.translate(-A,-B)}
  box(c,0,0,W,H,'#010207');
  c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();
  const iris=end?0:smooth(2.15,3.85,t)*(1-smooth(4.5,4.87,t));
  if(iris>0){
   const ew=min(w*1.01,h*1.67),eh=ew*.423*iris;
   c.save();c.globalAlpha=iris*.83;c.drawImage(eyes,A-ew*.5+shift,Y+.4*h-eh*.5,ew,eh);c.restore();
   light(c,A,Y+.4*h,ew*.18,'#fc2547',iris*.42)
  }
  const swell=end?smooth(18.36,18.97,t):0;
  const px=A+(end?0:-smooth(1,2.4,t)*f*.105+shift),py=Y+h-f*.515+(end?0:drop*f*.38);
  const pos=fig(c,px,py,f,t,end?'idle':t<3.79?['idle','pull',smooth(1.34,2.9,t)]:['pull','down',drop],!end&&t>3.64?'silver':'color');
  if(!end)scatter(px,py-.255*f,f*.47,smooth(2.26,3.66,t),'#f3214c');
  c.restore();
  c.drawImage(desktop,0,0);
  const status=end?'Playback complete.':t<1.17?'C:\\Archive\\FARLAND_GAME.exe':t<2.36?'New connection: spider.net':t<3.81?'Cable unplugged':'Missing resource: heart.dll';
  label(c,status,X+6*u,Y+h+23*u,11*u);
  label(c,end?'2 of 2':t<2?'PCM 44.1 kHz':'1 of 2',X+w-41*u,Y+h+23*u,11*u,'#080808',true);
  label(c,'0:00:'+String(floor(t)).padStart(2,'0'),X+w-41*u,Y+h+46*u,12*u,'#15141c',true,'monospace');
  bevel(c,X+4*u+(w-20*u)*min(1,t/19),Y+h+2*u,12*u,12*u,u);
  const [a,b]=pos.chest;
  if(end){
   fade(c,W,H,swell);heart(mix(a,A,swell),mix(b,B,swell),mix(f*.137,S*.15,swell));c.restore();return
  }
  const sp=smooth(.41,1.3,t),retreat=smooth(3.78,4.71,t);
  const sx=A+w*(.23+.46*(1-sp))+.03*f*sin(t*4.6),sy=mix(-.11*f,Y-34*u,sp)-retreat*f*.49;
  const ex=mix(a,A+.274*f,lost),ey=mix(b,Y+.091*f,lost)-f*.3*retreat;
  if(t>1.08&&t<4.67){
   const k=smooth(1.08,1.42,t);
   for(let j of [-1,1]){
    let startX=sx+10*u*j,xx=mix(startX,ex+f*.02*j,k),yy=mix(sy,ey,k);
    c.beginPath();c.moveTo(startX,sy);c.quadraticCurveTo(mix(startX,xx,.47)+j*18*u*(1-lost),mix(sy,yy,.6),xx,yy);
    c.strokeStyle='#a90030';c.lineWidth=2.7*u;c.stroke();c.lineWidth=.85*u;c.strokeStyle='#ff5379';c.stroke()
   }
  }
  if(t>.4&&t<4.6)crawler(c,sx,sy,min(w/330,h/401)*1.12,reduced?1:t);
  heart(ex,ey,f*.139);
  if(t<1.9){
   c.save();c.translate(A+w*.18+cos(3*t)*32*u,Y+.2*f+sin(2*t)*31*u);c.scale(u,u);
   c.beginPath();c.moveTo(0,0);for(const p of [[0,20],[5,15],[9,24],[13,22],[9,13],[17,13],[0,0]])c.lineTo(...p);
   c.fillStyle='white';c.fill();c.strokeStyle='black';c.lineWidth=1.2;c.stroke();c.restore()
  }
  fade(c,W,H,1-start+smooth(4.59,4.8,t));c.restore()
 }
 function descend(){
  const p=t-4.8,launch=smooth(1.26,2.61,p),through=smooth(2.85,4.64,p),sz=min(.51*H,.72*W);
  tunnel(p,reduced);
  c.save();
  c.translate(A+(reduced?0:cos(p*3)*S*.11),H*(.78-.24*launch));
  if(!reduced)c.rotate(.46*sin(p*2.3)-.32*launch);
  fig(c,0,0,sz*(.78+.22*launch-.82*through),t,['down','fall',launch],'silver');c.restore();
  heart(A,B,S*(.074+.014*cos(4*p)));
  fade(c,W,H,smooth(4.2,4.7,p))
 }
 function mirrored(){
  const rise=smooth(10.3,11.35,t),stand=smooth(11.45,12.21,t),reach=smooth(12.3,13.63,t);
  const zoom=smooth(13.34,14.01,t),split=smooth(14.46,15.14,t);
  const tall=min(.452*H,.66*W),dx=tall*(.21+.11*reach),dy=mix(.43*H,min(.245*H,tall*.579),stand)-rise*(1-stand)*.079*H;
  c.drawImage(grid,0,0);
  c.save();c.translate(A,B);const z=reduced?1+zoom:1+3.1*zoom;c.scale(z,z);
  for(let i of [1,-1]){
   c.save();c.scale(i,i);const tint=i===1?'silver':'green';
   const pose=t<11.4?['down','rise',rise]:t<12.27?['rise','idle',stand]:['idle','reach',reach];
   const actor=fig(c,-dx-.085*tall*split,dy+.13*tall*split,tall,t,pose,tint);
   if(reach>.18){
    const [x,y]=actor.hand;
    for(let j=0;j<68;j++){
     const k=(j*.7+t*11)%7/7,b=(1-split)*(1-k)*reach;
     box(c,x*b+tall*.04*cos(9*j),y*b+.036*tall*sin(j*4),1.3,1.3,i===1?'#e1e2e8':'#35ff9f')
    }
   }
   c.restore()
  }
  const sz=tall*.19;
  for(let j of [0,1]){
   const k=j?1:-1;heart(k*sz*.48*split,-k*sz*.84*split,sz,j,k*split*.24)
  }
  scatter(0,0,tall*.34,smooth(14.51,15.26,t),'#ff1b49');c.restore();
  fade(c,W,H,1-smooth(9.5,9.79,t)+smooth(15,15.4,t))
 }
 function reunite(){
  const merge=smooth(16.18,17.1,t),sz=min(.736*H,.985*W),dx=.307*sz*(1-merge);
  box(c,0,0,W,H,'#010205');
  for(let i of [0,1]){
   const k=i?1:-1;
   c.save();c.beginPath();c.rect(i?A:0,0,A,H);c.clip();
   light(c,A+k*dx,B,sz*.59,i?'#0b8042':'#4a4b70',.28);
   const p=fig(c,A+dx*k,B,sz,t,'idle',i?'green':'silver');
   heart(...p.chest,sz*.14,i);c.restore()
  }
  scatter(A,B-.26*sz,sz*.48,smooth(16.87,17.6,t),'#56ffb7');
  fade(c,W,H,1-smooth(15.4,15.73,t)+smooth(17.19,17.46,t))
 }
 return function draw(seconds,low){
  t=seconds;reduced=low;
  if(t>=19){prize(t-19,low);return}
  c.save();
  if(t<4.8){
   if(t>.24)tunnel.prepare();
   if(t>.45)fig(c,0,0,0,0,'idle','silver');
   player(false)
  }else if(t<9.5){descend();fig(c,0,0,0,0,'idle','green')}
  else if(t<15.4)mirrored();
  else if(t<17.46)reunite();
  else{player(true);fade(c,W,H,1-smooth(17.46,17.66,t))}
  box(c,0,0,W,H,stripes);c.restore()
 }
}
