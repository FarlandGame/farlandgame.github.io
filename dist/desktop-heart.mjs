// FARLAND_GAME.exe / the lost media player.
import {makeFigure,prepareFigure} from './desktop-figure.mjs?v=22';
export {prepareFigure as warmHeart};
import {makeTunnel} from './desktop-tunnel.mjs?v=22';
import {makeSecret} from './desktop-secret.mjs?v=19';
import {cacheSpider} from './desktop-crawler.mjs?v=22';
import {makePalm} from './desktop-palms.mjs?v=22';
import {makeEye,makeChamber,makeRuby,pulse} from './desktop-signal.mjs?v=22';
import {makeMirror} from './desktop-mirror.mjs?v=22';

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
function screenArt(W,H,X,Y,w,h,u){
 return sheet(W,H,c=>{
  box(c,0,0,W,H,'#008480');
  const start=W*.13,spacing=min(W*.245,104*u);
  const items=['My Computer','My Music','Internet','Recycle Bin'];
  items.forEach((s,i)=>{
   const left=X>92*u;
   c.save();c.translate(left?min(65*u,X/2):start+spacing*i,left?(55+i*90)*u:(Y-43*u)*.43);c.scale(u,u);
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
  label(c,'▶   Media Player',87*u,task+16*u,12*u);
  bevel(c,W-78*u,task+3*u,73*u,25*u,u,true);label(c,'4:04 PM',W-42*u,task+16*u,11*u,'#080808',true);
  // Dithered bevel and a cast shadow on the desktop.
  for(let n=0;n<6;n++)box(c,X-5*u+(n*.96+1)*u,Y-43*u+(n*1.04+2)*u,w+(10+n*.7)*u,h+(104+n*.84)*u,'#00152415');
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
  if(w>371*u){
   bevel(c,X+187*u,Y+h+35*u,w-273*u,21*u,u,true);
   box(c,X+189*u,Y+h+37*u,w-277*u,17*u,'#101e21')
  }
  c.clearRect(X,Y,w,h)
 })
}
export function makeHeartFilm(canvas){
 const out=canvas.getContext('2d'),W=canvas.width,H=canvas.height,A=W/2,B=H/2,S=min(W,H);
 const u=min(W/346,H/714),w=min(W*.925,H*1.04),h=min(H*.653,W*1.34),X=A-w/2,Y=B-h/2+H*.021;
 let c=out,eyes,prize,grid,projection,mirror;
 const fig=makeFigure(),tunnel=makeTunnel(canvas),ruby=makeRuby(),hands=[],crawler=cacheSpider();
 const desktop=screenArt(W,H,X,Y,w,h,u);
 const scan=sheet(3,3,k=>box(k,0,0,3,1,'#00000023')),stripes=c.createPattern(scan,'repeat');
 const edge=sheet(W/4,H/4,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(w/2,h/2,S*.095,w/2,h/2,hypot(A,B)*.2725);
  g.addColorStop(0,'#00031000');g.addColorStop(.71,'#00030c1c');g.addColorStop(1,'#00020a99');
  box(ctx,0,0,w,h,g)
 });
 let t=0,reduced=false;
 function heart(x,y,size,part=-1,rot=0){ruby.draw(c,t,reduced,x,y,size,part,rot)}
 function scatter(x,y,size,p,color){if(!reduced)ruby.shards(c,x,y,size,p,color[1]==='f')}
 function wire(ax,ay,bx,by,bend,slack,phase,width){
  const k=reduced?0:sin(t*36+phase)*slack;
  const x=mix(ax,bx,.54)+bend+k,y=mix(ay,by,.54)+slack+.28*k;
  c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(x,y,bx,by);
  c.strokeStyle='#290619';c.lineWidth=width*3.1;c.stroke();
  c.strokeStyle='#fa003d';c.lineWidth=width*1.72;c.stroke();
  c.strokeStyle='#ff9581';c.lineWidth=width*.56;c.stroke();
  if(reduced)return;
  for(let i=0;i<4;i++){
   const a=(i*.25+.93*t+.07*phase)%1,b=1-a;
   const xx=b*b*ax+2*b*a*x+a*a*bx,yy=b*b*ay+2*b*a*y+a*a*by;
   box(c,xx-width,yy-width,width*2.7,width*2.7,'#fff6df');
  }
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
  const start=smooth(0,.1,t),drop=smooth(3.88,4.47,t);
  const f=min(.91*h,w*1.16),shift=reduced?0:sin(t*82)*(smooth(1.34,1.53,t)*(1-smooth(1.53,1.83,t))+smooth(3.37,3.54,t)*(1-smooth(3.58,3.9,t)))*5*u;
  const warp=end?0:smooth(4.44,4.93,t);
  c.save();
  if(warp&&!reduced){
   const zoom=1+warp*1.26;
   c.translate(A,B);c.scale(zoom,zoom);c.translate(-A,-mix(B,Y+.39*h,warp))
  }
  box(c,0,0,W,H,'#010207');
  c.save();c.beginPath();c.rect(X,Y,w,h);c.clip();
  if(!end&&t>=1.9){
   eyes??=makeEye();
   eyes(c,A+shift,Y+.39*h,min(w*1.014,h*1.7),t,reduced)
  }
  const swell=end?smooth(18.43,18.96,t):0;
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
  if(w>371*u){
   const cols=min(84,floor((w/u-282)/5));
   for(let j=0;j<cols;j++){
    const hot=sin(t*8.6+j*.4)**2*(.64+.36*cos(j*.33+t*3));
    const level=min(14,2+8.8*hot+4*pulse(t));
    box(c,X+(191+(w/u-282)*j/cols)*u,Y+h+(52-level)*u,(w/u-282)*u/cols*.8,level*u,level>11?'#ff8b38':j%8?'#62ce70':'#b0e347')
   }
  }
  const [a,b]=pos.chest;
  if(end){
   fade(c,W,H,swell);heart(mix(a,A,swell),mix(b,B,swell),mix(f*.137,min(W/449,H/623)*91,swell));c.restore();return
  }
  const sp=smooth(.55,1.08,t),retreat=smooth(4.1,4.56,t);
  const sc=min(w/324,h/400)*1.13;
  const sx=A+(.181+.06*(1-sp))*w+(reduced?0:f*(.038*sin(t*4.6)+.046*smooth(1.81,1.98,t)-.064*smooth(2.42,2.7,t)+.102*smooth(3.21,3.55,t)));
  const sy=mix(-.14*f,Y-23*u,sp)-retreat*f*.49+(reduced?0:sc*(3.6*sin(t*12)+7*pulse(t)));
  const catchHand=smooth(1.8,2.04,t),yank=smooth(3.54,3.84,t),catchEye=smooth(4.21,4.68,t);
  const ex=mix(mix(mix(a,pos.hand[0],catchHand),sx,yank),A,catchEye);
  const ey=mix(mix(mix(b,pos.hand[1],catchHand),sy+54*sc,yank),Y+.39*h,catchEye);
  if(t>1.01&&t<4.4){
   const k=smooth(1.01,1.21,t)*(1-smooth(4.21,4.4,t));
   for(const j of [-1,1]){
    const ax=sx+10*sc*j,ay=sy+34*sc;
    wire(ax,ay,mix(ax,ex+f*.025*j,k),mix(ay,ey,k),j*22*u*(1-catchHand)+shift,u*(2+10*(1-catchHand)),j,max(1,1.27*u))
   }
  }
  if(t>.55&&t<4.55)crawler(c,sx,sy,sc,t,reduced);
  const thread=smooth(1.82,2,t)*(1-smooth(3.55,3.78,t));
  if(thread>0)wire(a,b,ex,ey,shift*2,f*(.1-.065*smooth(2.2,3.48,t)),2,thread*max(1.25,u));
  scatter(ex,ey,f*.48,smooth(3.48,3.92,t),'#f60939');
  heart(ex,ey,f*.139*(1-.71*catchEye));
  if(t<1.02){
   const left=X>92*u;
   const tr=smooth(.12,.58,t),toX=left?min(65*u,X/2):W*.13+min(W*.245,104*u),toY=left?145*u:(Y-43*u)*.43;
   const select=smooth(.52,.56,t)*(1-smooth(.71,.81,t));
   if(select){c.save();c.globalAlpha=select*.5;box(c,toX-25*u,toY-18*u,50*u,49*u,'#2630be');c.restore()}
   c.save();c.translate(mix(A+w*.24,toX,tr),mix(Y+.22*f,toY,tr));c.scale(u,u);
   c.beginPath();c.moveTo(0,0);for(const p of [[0,20],[5,15],[9,24],[13,22],[9,13],[17,13],[0,0]])c.lineTo(...p);
   c.fillStyle='white';c.fill();c.strokeStyle='black';c.lineWidth=1.2;c.stroke();c.restore()
  }
  fade(c,W,H,1-start);c.restore()
 }
 function descend(){
  const p=t-4.8,launch=smooth(1.27,2.4,p),through=smooth(3.04,4.39,p),sz=min(.51*H,.72*W);
  tunnel(p,reduced);
  c.save();
  c.translate(A+(reduced?0:-sin(p*3)*S*.088*(1-through)),H*(.821-.235*launch-.086*through));
  if(!reduced)c.rotate(.27*sin(p*2.7)-.19*launch);
  fig(c,0,0,sz*(.78+.22*launch-.99*through),t,keypose([[1.03,'down'],[1.77,'rise'],[2.31,'fall'],[3.02,'swim'],[3.57,'fall'],[4.5,'swim']],p),'silver');c.restore();
  heart(A,B,S*(.074+.012*cos(4*p))*(1-through));fade(c,W,H,smooth(4.36,4.7,p))
 }
 function duet(overlay=false){
  const rise=smooth(10.03,11,t),stand=smooth(11.04,12,t),reach=smooth(11.98,12.85,t);
  const close=smooth(12.88,13.26,t),grip=smooth(13.64,14.09,t),split=.21*smooth(14.06,14.27,t)+.79*smooth(14.31,14.94,t);
  const tall=min(.452*H,.66*W),dx=tall*(.21+.11*reach),dy=mix(.43*H,min(.245*H,tall*.579),stand)-rise*(1-stand)*.079*H;
  if(!overlay){grid??=makeChamber(W,H);grid(c,t,reduced)}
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
  function palms(front){
   if(close<=0)return;
   const approach=smooth(13.03,13.92,t);
   for(let j=0;j<2;j++){
    c.save();c.globalAlpha=close;const k=j?-1:1;c.scale(k,k);
    const d=S*(.082+(1-approach)*(reduced?.11:.32));
    c.translate(-d-gap,S*(.037+(1-approach)*.2)+bias);c.rotate(-.16-.17*split-.17*(1-approach));
    c.scale(S/825,S/825);hands[j]??=makePalm(j);hands[j](c,grip,split,t,reduced,front);c.restore()
   }
  }
  palms(false)
  if(split>0&&t<14.93){
   for(let j=0;j<3;j++){
    const py=size*(j-1)*.11,width=1-smooth(14.37+j*.19,14.48+j*.19,t);
    if(width<=0)continue;
    wire(-gap,bias+py,gap,-bias+py,S*.019*cos(j*2.7+t*16),S*.04*sin(j+t*15),j,width*(.65+S*.0016))
   }
  }
  for(const j of [0,1]){
   const k=j?1:-1;heart(k*gap,-k*bias,size,j,k*(split*.18+opening))
  }
  palms(true)
  scatter(0,0,size*1.07,smooth(14.26,14.92,t),'#ff1b49');c.restore();
  fade(c,W,H,1-smooth(9.49,9.78,t))
 }
 function reunite(arrival=1){
  const turn=smooth(15.49,16.17,t),merge=smooth(16.25,16.81,t),expand=smooth(16.57,16.85,t)*(1-smooth(16.91,17.42,t));
  const sz=mix(min(.428*H,.69*W),min(.766*H,1.03*W),turn)*(1+(reduced?.06:.27)*expand),dx=.307*sz*(1-merge);
  const color=smooth(16.79,17.47,t),bodyY=B+.14*sz*expand;
  box(c,0,0,W,H,'#010205');
  grid??=makeChamber(W,H);grid(c,t,reduced,1-smooth(15.27,15.92,t));
  c.save();c.globalAlpha=arrival;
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
   const recoil=smooth(15.34,15.89,t);
   const hx=mix(p.hand[0],p.chest[0],recoil),hy=mix(p.hand[1],p.chest[1],recoil);
   if(recoil<1)scatter(hx,hy,.19*sz,recoil,'#d91032');
   heart(hx,hy,sz*.137,i,i?-PI*(1-turn):0);c.restore()
  }
  c.restore();
  light(c,A,bodyY-.26*sz,sz*.45,'#ff314c',.36*expand);
  scatter(A,bodyY-.26*sz,sz*.52,smooth(16.68,17.42,t),'#56ffb7');
  fade(c,W,H,smooth(17.37,17.48,t))
 }

 // Push into the iris. The outer player remains visible until the tunnel
 // has crossed the corners on both wide and tall displays.
 function playback(){
  if(t<4.8){
   if(t>.13)tunnel.prepare();
   if(t>.43)prepareFigure(1);
   if(t>.54)(eyes??=makeEye()).prepare();
   if(t>2.42)prize??=makeSecret(canvas);
   player(false)
  }else if(t<9.5){
   descend();
   if(t>5.46)prepareFigure(2);
   if(t>7.06)grid??=makeChamber(W,H);
   if(t<5.04&&!reduced){
    c.save();c.beginPath();c.rect(0,0,W,H);c.arc(A,B,S*.1+hypot(A,B)*smooth(4.79,5.04,t),0,PI*2);c.clip('evenodd');
    player(false);c.restore()
   }
  }
  else if(t<15.42){
   if(t>9.75)hands[0]??=makePalm(false);
   if(t>10.23)hands[1]??=makePalm(true);
   if(t>15.12&&!reduced){
    const pull=smooth(15.12,15.42,t);
    reunite(pull);
    projection??=sheet(W,H,()=>{});
    c=projection.getContext('2d');c.clearRect(0,0,W,H);duet(true);c=out;
    c.save();c.globalAlpha=1-pull;c.translate(A,B);
    const scale=1-.71*pull;
    c.scale(scale,scale);c.drawImage(projection,-A,-B);c.restore();
   }else duet()
  }
  else if(t<17.48)reunite();
  else{
   if(!reduced&&t<18.5){
    projection??=sheet(W,H,()=>{});
    mirror??=makeMirror(canvas);
    c=projection.getContext('2d');player(true);c=out;
    mirror(t,projection)
   }else player(true);
   fade(c,W,H,1-smooth(17.48,17.57,t))
  }
 }
 return function draw(seconds,low){
  t=seconds;reduced=low;
  if(t>=19){prize??=makeSecret(canvas);prize(t-19,low);return}
  c.save();
  playback()
  if(!reduced)box(c,0,0,W,H,stripes);c.drawImage(edge,0,0,W,H);
  c.restore()
 }
}
