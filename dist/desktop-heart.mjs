// FARLAND_GAME.exe • a lost media player, a borrowed heart, two copies of a file.
import {makeFigure} from './desktop-figure.mjs?v=20';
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
function glyphSkin(tint){
 // A sheet of glyphs stays aligned to the CRT while the joints move underneath.
 return sheet(992,562,c=>{
  const ink=tint?['#13a869','#1eff87','#77ffb4','#dfffeb']:['#83999e','#c4d5dc','#eefbff','#fffeed'];
  const keys='00110F_101ABC▼RLMDA*J%=+01Ⅲ!:#01F';
  let seed=44411;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle=tint?'#032213':'#0e191d';c.fillRect(0,0,992,562);
  c.textBaseline='top';c.font='bold 11px monospace';
  // Short runs preserve the grid across browsers without per-pixel draws.
  for(let row=0;row<54;row++)for(let col=0;col<132;col+=3){
   c.fillStyle=ink[floor(rand()*4)];
   let run='';
   for(let j=0;j<3;j++)run+=keys[floor(rand()*keys.length)];
   c.fillText(run,7.6*col,10.5*row)
  }
 })
}
function makePalm(tint){
 const texture=glyphSkin(tint);
 // Finger bases, three phalanges, lengths, and relaxed angle in radians.
 const joints=[[-142,-57,75,49,32,-.64],[-123,-23,76,53,35,-.3],[-126,12,70,44,31,-.07],[-148,45,58,39,26,.17]];
 return function palm(c,grip,pull,t,low){
  const k=grip-.29*pull;
  c.save();
  c.lineCap=c.lineJoin='round';
  const skin=()=>{
   c.drawImage(texture,-830+(low?0:4*sin(11*t)),-209+(low?0:5*cos(17*t)));
   // Moving scan echoes reveal the code in the shadows of the arm.
   if(!low){
    c.globalAlpha*=.2;
    const a=round((t*1.1%1)*475);
    c.drawImage(texture,0,a,992,24,-825,a-209,992,24)
   }
  };
  c.beginPath();
  c.moveTo(-805,214);c.bezierCurveTo(-610,123,-425,123,-301,25);
  c.bezierCurveTo(-229,-35,-191,-91,-123,-66);c.lineTo(-108,37);
  c.bezierCurveTo(-144,98,-217,85,-270,116);
  c.bezierCurveTo(-425,207,-593,341,-805,390);c.closePath();
  function digit(x1,y1,x2,y2,r){
   const a=Math.atan2(y2-y1,x2-x1);
   c.moveTo(x1-r*sin(a),y1+r*cos(a));c.arc(x1,y1,r,a+.5*PI,a+1.5*PI);
   c.arc(x2,y2,r*.84,a-.5*PI,a+.5*PI);c.closePath();
  }
  for(let i=3;i>=0;i--){
   let [x,y,a,b,d,theta]=joints[i];
   const flex=k*(.43+.06*i);
   let angle=theta-flex*.57+(low?0:.044*sin(7*t+i));
   for(let j=0;j<3;j++){
    const len=[a,b,d][j],lx=x+len*cos(angle),ly=y+len*sin(angle);
    digit(x,y,lx,ly,18.3-j*1.9-i*.59);x=lx;y=ly;angle+=flex+.09
   }
  }
  // Opposable thumb draws over the heart once the two hands engage.
  const up=-72+k*39,tip=-129+67*k;
  digit(-245,-1,-225,up,27);digit(-225,up,-163,tip,22);
  digit(-163,tip,-115+14*k,tip+3+k*50,18);
  // One nonzero clip for all 15 segments avoids repeatedly rasterizing the skin.
  c.strokeStyle=tint?'#052516':'#091217';c.lineWidth=3.1;c.stroke();
  c.save();c.clip();skin();c.restore();
  c.strokeStyle=tint?'#62ffa641':'#e0f3ff47';c.lineWidth=2;c.stroke();
  c.restore()
 }
}
function plateEye(){
 const w=1032,h=430;
 return sheet(w,h,c=>{
  let s=81901;const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<37;j++)for(let i=0;i<115;i++){
   const x=(i-57)/57,y=(j-18)/18,d=hypot(x*2.35,y);
   if(abs(y)>1.03-Math.pow(abs(x),1.53)||d<.33)continue;
   const on=abs(y)>.88-Math.pow(abs(x),1.53),iris=d<.89;
   const p=9*i,q=j*11.6,a=rand(),gleam=hypot(x+.169,y+.31)<.155;
   c.globalAlpha=gleam?1:.6+.4*rand();
   box(c,p,q,8.5,10.8,gleam?'#ffffff':on?'#596860':iris?(d>.78?'#677774':a>.8?'#d1e4dc':'#0d191a'):'#e9f1e7');
   if(a<.26||iris){
    c.globalAlpha=iris?.63:.94;
    label(c,['1','0','%','+','×'][floor(rand()*5)],p+4,q+6,10,iris?'#cee8cf':'#717779',true,'monospace')
   }
  }
 })
}
function cacheSpider(){
 // Cache the small icon plates, leave all eight joints and the cable free.
 const core=sheet(244,224,c=>{
  c.translate(122,112);c.scale(3,3);
  for(let i=0;i<43;i++){
   const r=28*Math.sqrt(1-i/43);
   c.save();c.translate(r*cos(i*2.4),r*.84*sin(i*2.4));c.rotate(sin(i)*.83);bevel(c,-9,-6,18,14,.9);
   box(c,-8,-5,15,3,i%2?'#01167b':'#400458');box(c,3,-4,3,2,'#fa175c');label(c,i%2?'01':'×',-1,2,7,'black',true);c.restore()
  }
  for(let s of [-1,1])for(let i=0;i<3;i++){
   const x=s*(6+i*6),y=14-i*2;
   box(c,x-4,y-4,9,9,'#120311');box(c,x-3,y-3,6,6,'#ad0017');
   box(c,x-2,y-2,4,4,'#ff0b2f');box(c,x-2,y-2,2,2,'#ffc1b4')
  }
 });
 const limb=sheet(240,36,(c,w,h)=>{
  box(c,0,0,w,h,'#03060a');
  for(let i=0;i<6;i++){
   const x=i*40;
   bevel(c,x,2,39,32,2);box(c,x+3,6,31,9,i%2?'#211274':'#054286');box(c,x+26,6,7,8,'#ce2a4e');
   box(c,x+6,17,14,10,'#202133');box(c,x+8,18,10,7,'#eee8ba');box(c,x+24,18,8,2,'#202133');box(c,x+24,23,6,2,'#525260')
  }
 });
 return function crawler(c,x,y,s,t){
  c.save();c.translate(x,y);c.scale(s,s);
  for(let side of [-1,1])for(let i=0;i<4;i++){
   const step=sin(t*12+i*2.7+side*.8),k=side*(40+i*15),a=[side*(12+i*2),3*i],b=[k,-29+9*i+7*step],d=[side*(50+i*18)+8*step,32+i*5+min(0,step)*15];
   for(let [p,q] of [[a,b],[b,d]]){
    const L=hypot(q[0]-p[0],q[1]-p[1]);c.save();c.translate(...p);c.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));
    c.drawImage(limb,-4,-5,L+8,10);c.restore()
   }
  }
  c.drawImage(core,-41,-37,82,74);
  light(c,0,12,20,'#ff003e',.4+.22*cos(t*10));c.restore()
 }
}
export function makeHeartFilm(canvas){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,A=W/2,B=H/2,S=min(W,H);
 const u=min(W/346,H/714),w=min(W*.925,H*1.04),h=min(H*.653,W*1.34),X=A-w/2,Y=B-h/2+H*.021;
 const fig=makeFigure(),tunnel=makeTunnel(canvas),prize=makeSecret(canvas);
 const halves=[half(true),half(false)],hands=[],crawler=cacheSpider(),eyes=plateEye(),desktop=screenArt(W,H,X,Y,w,h,u);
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
 function keypose(track,age){
  for(let i=1;i<track.length;i++){
   const [t0,left]=track[i-1],[t1,right]=track[i];
   if(age<=t1)return [left,right,smooth(t0,t1,age)]
  }
  return track.at(-1)[1]
 }
 // Contact points, two pulls against the thread, loss of chroma, collapse.
 const struggle=[[.89,'idle'],[1.21,'brace'],[1.62,'wrest'],[2.15,'clutch'],[2.81,'wrest'],[3.31,'strain'],[3.61,'pull'],[3.87,'recoil'],[4.18,'rise'],[4.46,'down']];
 function player(end){
  const n=end?smooth(17.39,17.63,t):1,start=smooth(0,.1,t),drop=smooth(3.88,4.47,t);
  const tilt=end&&!reduced?smooth(17.63,17.84,t)*(1-smooth(18.05,18.34,t)):0;
  const f=min(.92*h,w*.91),shift=reduced?0:sin(t*82)*(smooth(1.34,1.53,t)*(1-smooth(1.53,1.83,t))+smooth(3.37,3.54,t)*(1-smooth(3.58,3.9,t)))*5*u;
  const warp=end?0:smooth(4.44,4.93,t);
  c.save();
  if(end){
   box(c,0,0,W,H,'#020507');
   if(tilt>0){
    // Wires and shelves project from the centre of the video window.
    for(let i=0;i<8;i++){
     c.save();c.translate(A,B);c.rotate(i*PI*.25+tilt*.83);
     c.beginPath();c.moveTo(0,0);c.lineTo(H*1.6,-H*.66);c.lineTo(H*1.6,H*.66);c.closePath();
     c.fillStyle=i&1?'#072b2c':'#080f27';c.fill();
     path(c,[[0,0],[H*1.6,H*.66]],i&1?'#348792':'#524bbe',2);
     for(let q=0;q<7;q++){
      const d=H*.07*(1.55**(q+tilt*1.7%1));
      path(c,[[d,-d*.414],[d,d*.414]],'#67abab',.7)
     }
     c.restore()
    }
   }
   c.translate(A,B);c.rotate(tilt*.66*sin((t-17.61)*8.4));
   const depth=1+(1-n)*.56;
   c.transform(depth*(1-.28*tilt),tilt*.29,0,depth*(1-.21*tilt),0,0);
   c.translate(-A,-B)
  }
  if(warp&&!reduced){
   const zoom=1+warp*1.6;
   c.translate(A,B);c.scale(zoom,zoom);c.translate(-A,-mix(B,Y+.39*h,warp))
  }
  box(c,0,0,W,H,'#010207');
  c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();
  const iris=end?0:smooth(1.86,3.82,t);
  if(iris>0){
   const ew=min(w*1.01,h*1.67),eh=ew*.423*iris;
   c.save();c.globalAlpha=iris*.885;c.drawImage(eyes,A-ew*.5+shift,Y+.39*h-eh*.5,ew,eh);c.restore();
   light(c,A,Y+.39*h,ew*.18,'#fc2547',iris*.23)
  }
  const swell=end?smooth(18.58,18.985,t):0;
  const px=A+(end?0:-smooth(.91,1.61,t)*(1-smooth(3.42,4.49,t))*f*.18+shift);
  const py=Y+h-f*.515+(end?0:(drop*.39-.086*sin(PI*smooth(1.09,1.58,t)))*f);
  const pose=end?'idle':keypose(struggle,t);
  const pos=fig(c,px,py,f,t,pose,!end&&t>=3.88?'silver':'color');
  if(!end){
   scatter(px,py-.255*f,f*.47,smooth(1.99,2.52,t),'#f3214c');
   scatter(px,py-.255*f,f*.47,smooth(3.48,4.06,t),'#d0e4eb');
   scatter(px,Y+h-f*.1,f*.49,smooth(4.26,4.93,t),'#d0e4eb')
  }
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
  const sp=smooth(.56,1.1,t),retreat=smooth(4.13,4.56,t);
  const sx=A+(.208+.09*(1-sp))*w+.05*f*sin(t*4.6),sy=mix(-.11*f,Y-34*u,sp)-retreat*f*.49;
  const catchHand=smooth(1.8,2.04,t),yank=smooth(3.39,3.78,t),catchEye=smooth(4.21,4.68,t);
  const ex=mix(mix(mix(a,pos.hand[0],catchHand),A+.284*f,yank),A,catchEye);
  const ey=mix(mix(mix(b,pos.hand[1],catchHand),Y+.043*f,yank),Y+.39*h,catchEye);
  if(t>1.01&&t<4.4){
   const k=smooth(1.01,1.21,t)*(1-smooth(4.21,4.4,t));
   for(let j of [-1,1]){
    let startX=sx+10*u*j,xx=mix(startX,ex+f*.02*j,k),yy=mix(sy,ey,k);
    c.beginPath();c.moveTo(startX,sy);c.quadraticCurveTo(mix(startX,xx,.47)+j*22*u*(1-catchHand)+shift,mix(sy,yy,.6),xx,yy);
    c.strokeStyle='#990029';c.lineWidth=3.1*u;c.stroke();c.lineWidth=1.1*u;c.strokeStyle='#ff5379';c.stroke()
   }
  }
  if(t>.55&&t<4.55)crawler(c,sx,sy,min(w/330,h/401)*1.12,reduced?1:t);
  const wire=smooth(1.82,2,t)*(1-smooth(3.45,3.65,t));
  if(wire){
   c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(.5*(a+ex)+shift*3,(b+ey)*.5+f*.15,ex,ey);
   c.strokeStyle='#dc0938';c.lineWidth=2.2*u*wire;c.stroke()
  }
  scatter(ex,ey,f*.48,smooth(3.48,3.92,t),'#f60939');
  heart(ex,ey,f*.139*(1-.71*catchEye));
  if(t<1.02){
   const left=W>1.3*H&&X>92*u;
   const tr=smooth(.12,.58,t),toX=left?X/2:W*.13+min(W*.245,104*u),toY=left?123*u:Y*.39;
   const select=smooth(.52,.56,t)*(1-smooth(.71,.81,t));
   if(select){c.save();c.globalAlpha=select*.5;box(c,toX-25*u,toY-18*u,50*u,49*u,'#2630be');c.restore()}
   c.save();c.translate(mix(A+w*.24,toX,tr),mix(Y+.22*f,toY,tr));c.scale(u,u);
   c.beginPath();c.moveTo(0,0);for(const p of [[0,20],[5,15],[9,24],[13,22],[9,13],[17,13],[0,0]])c.lineTo(...p);
   c.fillStyle='white';c.fill();c.strokeStyle='black';c.lineWidth=1.2;c.stroke();c.restore()
  }
  fade(c,W,H,1-start);c.restore()
 }
 function descend(){
  const p=t-4.8,launch=smooth(1.27,2.4,p),through=smooth(3.04,4.6,p),sz=min(.51*H,.72*W);
  tunnel(p,reduced);
  c.save();
  c.translate(A+(reduced?0:-sin(p*3)*S*.075),H*(.78-.24*launch-.04*through));
  if(!reduced)c.rotate(.27*sin(p*2.7)-.19*launch);
  fig(c,0,0,sz*(.78+.22*launch-.99*through),t,keypose([[1.03,'down'],[1.77,'rise'],[2.31,'fall'],[3.02,'swim'],[3.57,'fall'],[4.5,'swim']],p),'silver');c.restore();
  heart(A,B,S*(.074+.014*cos(4*p))*(1-through));fade(c,W,H,smooth(4.36,4.7,p))
 }
 function duet(){
  const rise=smooth(10.03,11,t),stand=smooth(11.04,12,t),reach=smooth(12.13,13.16,t);
  const close=smooth(12.9,13.29,t),grip=smooth(13.71,14.06,t),split=smooth(14.03,14.96,t);
  const tall=min(.452*H,.66*W),dx=tall*(.21+.11*reach),dy=mix(.43*H,min(.245*H,tall*.579),stand)-rise*(1-stand)*.079*H;
  c.drawImage(grid,0,0);
  c.save();c.translate(A,B);
  const opening=.11*sin(PI*smooth(11.96,12.41,t));
  const size=mix(tall*.205,S*.302,close);
  const gap=S*.163*split,bias=split*S*.079;
  light(c,0,0,size*1.6,'#175126',.37+.08*cos(t*9));
  if(close<1){
   c.save();c.globalAlpha=1-close;
   if(!reduced)c.scale(1+close*1.58,1+close*1.58);
   for(let i of [1,-1]){
    c.save();c.scale(i,i);const tint=i===1?'silver':'green';
    const pose=t<11.04?['down','rise',rise]:t<12.13?['rise','idle',stand]:['idle','reach',reach];
    fig(c,-dx,dy,tall,t,pose,tint);c.restore()
   }
   c.restore()
  }
  if(close>0){
   const approach=smooth(13.03,13.92,t);
   for(let j=0;j<2;j++){
    c.save();c.globalAlpha=close;const k=j?-1:1;c.scale(k,k);
    const d=S*(.082+(1-approach)*(reduced?.11:.32));
    c.translate(-d-gap,S*(.037+(1-approach)*.2)+bias);c.rotate(-.16-.17*split-.17*(1-approach));
    c.scale(S/825,S/825);hands[j]??=makePalm(j);hands[j](c,grip,split,t,reduced);c.restore()
   }
  }
  if(split>0&&t<14.93){
   for(let j=0;j<3;j++){
    const py=size*(j-1)*.11,width=1-smooth(14.43+j*.19,14.49+j*.19,t);
    if(width<=0)continue;
    c.beginPath();c.moveTo(-gap,bias+py);c.quadraticCurveTo(S*.03*cos(j+t*22),S*.04*sin(j+t*15)+py,gap,-bias+py);
    c.strokeStyle='#fe1541';c.lineWidth=(1+width*S*.003)*width;c.stroke()
   }
  }
  for(let j of [0,1]){
   const k=j?1:-1;heart(k*gap,-k*bias,size,j,k*(split*.18+opening))
  }
  scatter(0,0,size*1.07,smooth(14.22,14.92,t),'#ff1b49');c.restore();
  fade(c,W,H,1-smooth(9.5,9.79,t)+smooth(15.17,15.34,t))
 }
 function reunite(){
  const turn=smooth(15.5,16.17,t),merge=smooth(16.25,16.81,t),expand=smooth(16.57,16.85,t)*(1-smooth(16.91,17.42,t));
  const sz=mix(min(.428*H,.69*W),min(.766*H,1.14*W),turn)*(1+(reduced?.06:.27)*expand),dx=.307*sz*(1-merge);
  const color=smooth(16.79,17.47,t),bodyY=B+.14*sz*expand;
  box(c,0,0,W,H,'#010205');
  for(let i of [0,1]){
   const k=i?1:-1;
   c.save();
   if(turn>=1){c.beginPath();c.rect(i?A:0,0,A,H);c.clip()}
   const xx=A+dx*k,yy=bodyY-k*.53*sz*(1-turn);
   c.translate(xx,yy);c.rotate(i?PI*(1-turn):0);
   light(c,0,0,sz*.59,i?'#0b8042':'#4a4b70',.28*(1-color));
   const pose=keypose([[15.34,'reach'],[15.59,'clutch'],[15.83,'gather'],[16.2,'idle']],t);
   const p=fig(c,0,0,sz,t,pose,i?'green':'silver');
   if(color>0){
    c.save();c.beginPath();c.rect(-sz*.49,-sz*.54,.98*sz,sz*1.1*color);c.clip();
    fig(c,0,0,sz,t,'idle','color');c.restore()
   }
   const recoil=smooth(15.35,15.89,t);
   const hx=mix(p.hand[0],p.chest[0],recoil),hy=mix(p.hand[1],p.chest[1],recoil);
   if(recoil<1)scatter(hx,hy,.19*sz,recoil,'#d91032');
   heart(hx,hy,sz*.137,i,i?-PI*(1-turn):0);c.restore()
  }
  light(c,A,bodyY-.26*sz,sz*.45,'#ff314c',.36*expand);
  scatter(A,bodyY-.26*sz,sz*.52,smooth(16.68,17.42,t),'#56ffb7');
  fade(c,W,H,1-smooth(15.34,15.48,t)+smooth(17.37,17.48,t))
 }
 return function draw(seconds,low){
  t=seconds;reduced=low;
  if(t>=19){prize(t-19,low);return}
  c.save();
  if(t<4.8){
   if(t>.24)tunnel.prepare();
   if(t>.45)fig(c,0,0,0,0,'idle','silver');
   player(false)
  }else if(t<9.5){
   descend();fig(c,0,0,0,0,'idle','green');
   if(t<5.04){
    c.save();c.beginPath();c.rect(0,0,W,H);c.arc(A,B,S*(.111+2.7*smooth(4.79,5.04,t)),0,PI*2);c.clip('evenodd');
    player(false);c.restore()
   }
  }
  else if(t<15.34){
   if(t>9.75)hands[0]??=makePalm(false);
   if(t>10.23)hands[1]??=makePalm(true);
   duet()
  }
  else if(t<17.48)reunite();
  else{player(true);fade(c,W,H,1-smooth(17.48,17.57,t))}
  box(c,0,0,W,H,stripes);c.restore()
 }
}
