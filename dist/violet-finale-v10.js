/* Farland Violet V10 — full-frame compile overlay, binary shockwave, blackout. */
(()=>{
'use strict';
const {min,max,sin,cos,hypot,PI,floor,ceil,exp,abs}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const HIT=1.04,CONTACT=1.42,DISSOLVE=2.65,LOADING=2;
function hash(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296}
function surface(w,h){let a=document.createElement('canvas');a.width=max(1,Math.round(w));a.height=max(1,Math.round(h));return a}
function path(c,p){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
const colors=['#514561','#78668a','#ad9bc0','#d3c3e1','#f4eafc','#8755c0','#bf8dff','#f0ddff'];
const steps=['INITIALIZE','DECODE','ASSEMBLE','LINK','VERIFY','EXECUTE'];
function create({left,right}){
 const size=20,atlas=surface(size*2,size*colors.length),ac=atlas.getContext('2d');
 ac.textAlign='center';ac.textBaseline='middle';ac.direction='ltr';ac.font='700 16px monospace';
 colors.forEach((v,i)=>{ac.fillStyle=v;ac.fillText('0',size*.5,size*(i+.5));ac.fillText('1',size*1.5,size*(i+.5))});
 let lastImage=null,source=null,sourceCtx=null,parts=[],sw=1,sh=1,remaining=0,tips=null;
 function bit(c,v,x,y,s,tint,alpha=1){if(alpha<=.005||s<.5)return;c.globalAlpha=clamp(alpha);c.drawImage(atlas,v*size,tint*size,size,size,x-s*.5,y-s*.5,s,s)}
 function metrics(w,h){const short=h<510,narrow=w<650;return {short,narrow,H:short?min(88,h*.24):narrow?113:124,margin:max(10,min(25,h*.025))}}
 // Only the overlay uses these dimensions. The underlying film always keeps
 // the full viewport; nothing reserves or subtracts space for the panel.
 function filmHeight(w,h){return h}
 function progress(c,w,h,p,t,reduced=false,opacity=1){
  p=clamp(p);const d=metrics(w,h),W=min(w-2*d.margin,d.narrow?w: w*.88,1320),H=d.H,x=(w-W)*.5,y=h-H-d.margin,pad=d.narrow?12:19;
  const X=x+pad,BW=W-pad*2,hh=d.short?16:21,BY=y+hh+7,BH=d.short?16:24,AY=BY+BH+(d.short?7:10);
  const a=clamp(opacity)*(reduced?1:ease((t+.10)/.30)),phase=steps[min(5,floor(p*6))],pct=p>=1?100:floor(p*100),f=d.narrow?10:12;
  c.save();c.direction='ltr';c.textBaseline='middle';c.globalAlpha=a;
  // Translucent optical layer with a fine, machined frame and chamfered corners.
  const g=c.createLinearGradient(0,y,0,y+H);g.addColorStop(0,'#0e0919db');g.addColorStop(.60,'#0a0712eb');g.addColorStop(1,'#07050ceF');
  path(c,[[x+12,y],[x+W-12,y],[x+W,y+12],[x+W,y+H-9],[x+W-9,y+H],[x+9,y+H],[x,y+H-9],[x,y+12]]);
  c.fillStyle=g;c.fill();c.strokeStyle='#8964b38c';c.lineWidth=1;c.stroke();
  c.save();c.clip();c.fillStyle='#b593dc0a';for(let j=y+3;j<y+H;j+=5)c.fillRect(x,j,W,1);c.restore();
  c.strokeStyle='#c9a1f2c0';c.beginPath();c.moveTo(x+12,y);c.lineTo(x+min(106,W*.25),y);c.moveTo(x+W-min(106,W*.25),y+H);c.lineTo(x+W-9,y+H);c.stroke();
  c.fillStyle='#d5b6fb';c.font='700 '+f+'px monospace';c.textAlign='left';c.fillText('FARLAND / '+phase,X,y+hh*.57);
  c.textAlign='right';c.fillStyle='#f0defe';c.fillText(String(pct).padStart(3,'0')+'%',x+W-pad,y+hh*.57);
  if(!d.narrow&&!d.short){
   const sw=min(260,BW*.28),sx=x+W*.50-sw*.5;const gap=5,slot=(sw-5*gap)/6;
   for(let i=0;i<6;i++){const px=sx+i*(slot+gap),v=clamp(p*6-i);c.fillStyle='#332541';c.fillRect(px,y+9,slot,3);c.fillStyle=v>=1?'#c297f6':'#8562b1';c.fillRect(px,y+9,slot*v,3)}
  }
  c.fillStyle='#090610d9';c.fillRect(X,BY,BW,BH);c.strokeStyle='#9471bf91';c.strokeRect(X+.5,BY+.5,BW-1,BH-1);
  const cols=max(12,floor((BW-6)/(d.short?10:12))),cw=(BW-6)/cols,rows=d.short?1:2,rh=(BH-5)/rows;
  // Low-contrast unfilled code remains visible through the glass.
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const k=i*rows+j,xx=X+3+(i+.5)*cw,yy=BY+2.5+(j+.5)*rh;bit(c,hash(k,5)>.5?1:0,xx,yy,min(cw*1.18,rh*1.25),0,a*.26);
  }
  c.save();c.beginPath();c.rect(X+2,BY+2,(BW-4)*p,BH-4);c.clip();c.globalAlpha=a;
  const fill=c.createLinearGradient(X,0,X+BW,0);fill.addColorStop(0,'#20152e');fill.addColorStop(.6,'#3b2458');fill.addColorStop(1,'#573080');c.fillStyle=fill;c.fillRect(X+2,BY+2,BW-4,BH-4);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const k=i*rows+j,xx=X+3+(i+.5)*cw,yy=BY+2.5+(j+.5)*rh,dist=abs((i+.5)/cols-p)*cols,near=clamp(1-dist/6);
   const v=hash(k,near>.1&&!reduced?floor(t*8):31)>.5?1:0;
   bit(c,v,xx,yy,min(cw*1.18,rh*1.28),near>.4?7:hash(k,7)>.84?6:3,a*(.76+.24*near));
   if(i%8===7&&j===0){c.globalAlpha=a*.32;c.fillStyle='#d7b4ff';c.fillRect(xx+cw*.44,BY+2,1,BH-4)}
  }
  c.restore();c.globalAlpha=a;
  if(p>0){const head=X+2+(BW-4)*p,glow=c.createLinearGradient(head-24,0,head+9,0);glow.addColorStop(0,'#ae72ff00');glow.addColorStop(.74,'#dfbaff55');glow.addColorStop(1,'#e5c7ff00');c.save();c.beginPath();c.rect(X+1,BY+1,BW-2,BH-2);c.clip();c.fillStyle=glow;c.fillRect(head-24,BY+1,33,BH-2);c.fillStyle='#f0daff';c.fillRect(min(head,X+BW-2),BY+2,1.7,BH-4);c.restore()}
  // Agent is a compact illuminated binary face with a status indicator, not
  // a generic hexagon icon; lines are progressively typed and then scroll.
  const icon=d.short?26:d.narrow?32:38,cx=X+icon*.5,cy=AY+icon*.5,tx=X+icon+12,tw=X+BW-tx;
  c.globalAlpha=a;c.fillStyle='#171021';c.strokeStyle='#9570ba';
  path(c,[[cx,cy-icon*.49],[cx+icon*.43,cy-icon*.25],[cx+icon*.43,cy+icon*.25],[cx,cy+icon*.49],[cx-icon*.43,cy+icon*.25],[cx-icon*.43,cy-icon*.25]]);c.fill();c.stroke();
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   const dx=i-3,dy=j-2,eye=j===1&&(i===1||i===5),n=hash(i,j,reduced?0:floor(t*3));
   if(abs(dx)>2&&abs(dy)>1)continue;if(!eye&&n<.17)continue;
   bit(c,n>.5?1:0,cx+dx*icon*.106,cy+dy*icon*.12,icon*.16,eye?7:n>.72?6:3,a*(eye?1:.64));
  }
  c.globalAlpha=a;c.fillStyle=p>=1?'#e4cbff':'#a975e3';c.beginPath();c.arc(X+icon-1,AY+2,2.4,0,TAU);c.fill();
  const small=d.short||d.narrow?10:12,lineH=d.short?12:14,lines=d.short?1:2;
  c.font='700 '+small+'px monospace';c.textAlign='left';c.fillStyle='#ccb0e9';c.fillText('AGENT_01 / '+(p>=1?'COMPLETE':'WRITING'),tx,AY+small*.5,tw);
  const status=p>=1?'LINK ESTABLISHED':'BUILD '+String(min(6,floor(p*6)+1)).padStart(2,'0')+'/06';
  if(!d.narrow&&!d.short){c.textAlign='right';c.fillStyle='#9e8cb9';c.font='600 10px monospace';c.fillText(status,X+BW,AY+small*.5);c.textAlign='left'}
  c.font='600 '+small+'px monospace';
  const charW=c.measureText('0').width,ncols=max(7,floor((tw-8)/max(1,charW))),typed=p>=1?960:floor(t*43),active=floor(typed/ncols),remainder=typed%ncols;
  const first=max(0,active-lines+1);
  for(let row=0;row<lines;row++){
   const line=first+row;if(line>active)break;const count=line===active?remainder:ncols;
   let str='';for(let j=0;j<count;j++){let i=line*ncols+j;str+=i%9===8?' ':hash(i,61,3)>.5?'1':'0'}
   const yy=AY+small+lineH*(row+.48);
   c.globalAlpha=a*(line===active?1:.65);c.fillStyle=line===active?'#eaddf8':'#9f8bb5';c.fillText(str,tx,yy,tw);
   if(line===active&&p<1){c.globalAlpha=a*(reduced?.8:.45+.55*(.5+.5*cos(t*TAU*1.6)));c.fillStyle='#e2bdff';c.fillRect(tx+count*charW+1,yy-small*.43,max(2,small*.46),small*.87)}
  }
  c.restore();
 }
 function copy(canvas,w,h){const a=surface(w,h);a.getContext('2d').drawImage(canvas,0,0,a.width,a.height);return a}
 function fingertip(image,fallbackY){
  const a=surface(280,190),q=a.getContext('2d',{willReadFrequently:true});if(!image?.width)return {x:.961,y:fallbackY};q.drawImage(image,0,0,a.width,a.height);const d=q.getImageData(0,0,a.width,a.height).data;
  for(let x=a.width-1;x>=floor(a.width*.66);x--){let sum=0,count=0;for(let y=0;y<a.height;y++){const alpha=d[(y*a.width+x)*4+3];if(alpha>40){sum+=y*alpha;count+=alpha}}if(count>0)return {x:(x+.5)/a.width,y:(sum/count+.5)/a.height}}
  return {x:.961,y:fallbackY}
 }
 function captureContact(canvas,w,h){lastImage=copy(canvas,w,h)}
 function contact(c,w,h,t){
  const cx=w*.5,cy=h*.46,q=ease(t/HIT),span=w*.57,hh=min(span*250/520,h*.55),gap=(1-q)*w*.31,vertical=(1-q)*min(h*.085,span*.16),a=ease(t/.28);
  if(!tips)tips=[fingertip(left,.56),fingertip(right,.37)];
  c.save();c.globalAlpha=1;c.fillStyle='#050408';c.fillRect(0,0,w,h);
  if(lastImage){c.globalAlpha=1-ease(t/.66);c.drawImage(lastImage,0,0,w,h)}
  const grid=max(12,min(23,w/62));c.textAlign='center';c.textBaseline='middle';c.direction='ltr';c.font='600 '+max(7,grid*.46)+'px monospace';
  for(let y=grid*.5,j=0;y<h;y+=grid,j++)for(let x=grid*.5,i=0;x<w;x+=grid,i++){
   const r=hash(i,j,30),v=hash(i,j,7);if(r<.79)continue;const dist=hypot((x-cx)/w,(y-cy)/h);
   c.globalAlpha=a*(.035+.14*v)*(1-clamp(dist)*.7);c.fillStyle=r>.95?'#ba8cf0':'#766582';c.fillText(v>.5?'1':'0',x,y)
  }
  function paint(image,tip,x,y,flip){c.save();c.globalAlpha=a;c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(image,-tip.x*span,-tip.y*hh,span,hh);c.restore()}
  paint(left,tips[0],cx-gap,cy-vertical,false);paint(right,tips[1],cx+gap,cy+vertical,true);
  // Tiny electrical arcs before contact, then a short shock front rather than
  // a full-screen flash. The origin matches the two measured fingertip positions.
  const pre=ease((t-HIT+.23)/.23),after=clamp((t-HIT)/.38),r=min(w,h)*(.019+.066*after);
  if(pre>.01){
   c.globalAlpha=pre*(1-.35*after);const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'#f2e7ffc8');g.addColorStop(.15,'#c7a2f9aa');g.addColorStop(.43,'#9b64db55');g.addColorStop(1,'#7844bf00');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);
   for(let i=0;i<42;i++){const n=hash(i,8),ang=i*2.39996,rad=r*(.08+n*.82)*(.55+after);bit(c,i%2,cx+cos(ang)*rad,cy+sin(ang)*rad*.82,max(5,min(10,r*.14)),n>.8?7:6,pre*(.24+.55*n)*(1-after*.55))}
  }
  if(t>=HIT){const z=clamp((t-HIT)/.38),radius=min(w,h)*(.014+.24*z);c.globalAlpha=(1-z)*.72;c.strokeStyle='#d7afff';c.lineWidth=1.1;c.beginPath();c.arc(cx,cy,radius,0,TAU);c.stroke()}
  c.restore();progress(c,w,h,1,22.833333+t,false,1);
 }
 function captureDust(canvas,w,h){
  sw=w;sh=h;source=copy(canvas,w,h);sourceCtx=source.getContext('2d');
  const step=max(5,ceil(Math.sqrt(w*h/10000))),cols=ceil(w/step),rows=ceil(h/step),sample=surface(cols,rows),sc=sample.getContext('2d',{willReadFrequently:true});
  sc.drawImage(source,0,0,cols,rows);const d=sc.getImageData(0,0,cols,rows).data,cx=w*.5,cy=h*.46,R=hypot(w*.5,h*.54),S=min(w,h);
  parts=[];remaining=0;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=(j*cols+i)*4,x=floor(i*source.width/cols),y=floor(j*source.height/rows),cw=floor((i+1)*source.width/cols)-x,ch=floor((j+1)*source.height/rows)-y,px=x+cw*.5,py=y+ch*.5,dx=px-cx,dy=py-cy,rad=hypot(dx,dy),n=hash(i,j,17),n2=hash(i,j,31),n3=hash(i,j,43),v=(.2126*d[k]+.7152*d[k+1]+.0722*d[k+2])/255;
   const dir=rad>0?Math.atan2(dy,dx):n*TAU,ang=dir+(n2-.5)*.8,speed=S*(.06+.19*n2+.065*v);
   const delay=.035+.69*rad/R+.17*n3,life=1.04+.46*n+.16*v;
   // Every cell is erased, but near-black cells rarely emit visible dust.
   parts.push({x,y,cw,ch,px,py,delay,life,v,n,n2,n3,emit:v>.045||n>.96,removed:false,bit:n2>.5?1:0,size:step*(.77+.72*n3),vx:cos(ang)*speed,vy:sin(ang)*speed-S*(.035+.11*n),tone:v>.58?4:v>.24?3:n>.88?6:v>.08?2:0});
  }
  remaining=parts.length;return remaining;
 }
 function dust(c,w,h,t){
  if(!source){black(c,w,h);return}
  for(const p of parts)if(!p.removed&&t>=p.delay){p.removed=true;remaining--;sourceCtx.clearRect(p.x,p.y,p.cw,p.ch)}
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);if(remaining)c.drawImage(source,0,0,w,h);
  c.scale(w/sw,h/sh);const S=min(sw,sh),fade=1-ease((t-(DISSOLVE-.54))/.54);
  for(const p of parts){
   if(!p.removed||!p.emit)continue;const z=t-p.delay,u=clamp(z/p.life);if(u>=1)continue;
   // Pressure sends particles AWAY from the center. They decelerate, disperse,
   // rise a little and disappear; no radial attraction or shrinking vortex.
   const travel=z*(1-.20*u),curl=sin(z*5.2+p.n*TAU)*S*.018*z,xx=p.px+p.vx*travel+curl,yy=p.py+p.vy*travel-S*.028*z*z;
   const a=clamp((.13+p.v*.94+p.n*.11)*(1-u)**1.25*fade),s=p.size*(1-.35*u);
   if(xx<-20||xx>sw+20||yy<-20||yy>sh+20)continue;
   if(p.n3>.82&&u<.74){bit(c,p.bit,xx-p.vx*.028,yy-p.vy*.028,s*.9,p.tone,a*.24)}
   bit(c,p.bit,xx,yy,s,p.tone,a);
   if(p.n2>.55&&p.v>.06&&u<.8){c.globalAlpha=a*.45;c.fillStyle=colors[p.tone];const f=2+z*13;c.fillRect(xx+sin(p.n*TAU+z*4)*f,yy+cos(p.n3*TAU+z*3)*f,1.2,1.2)}
  }
  // The travelling rim is a scattered, low-opacity wave, not a solid flash.
  if(t<.93){const u=clamp(t/.93),R=hypot(sw*.5,sh*.54),cx=sw*.5,cy=sh*.46;
   for(let i=0;i<94;i++){const n=hash(i,19),ang=i*TAU/94+n*.04,r=R*u*(.96+.06*n);bit(c,i%2,cx+cos(ang)*r,cy+sin(ang)*r,max(4,min(9,S*.010)),n>.85?6:2,(1-u)*.27*n)}
  }
  c.restore();if(t>=DISSOLVE)black(c,w,h);
 }
 function loading(c,w,h,t,reduced=false){
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
  const dots=min(3,1+floor(max(0,t)/.48)),font=max(16,min(25,w*.027));
  c.direction='ltr';c.textAlign='left';c.textBaseline='middle';c.font='500 '+font+'px system-ui, sans-serif';
  c.fillStyle='#ece8f1';c.globalAlpha=(reduced?.86:.40+.57*(.5+.5*cos(t*TAU/1.05)))*(1-ease((t-1.76)/.24));
  const y=h-max(26,min(62,h*.076)),base=c.measureText('Loading').width,dw=c.measureText('...').width,x=(w-base-dw)*.5;
  c.fillText('Loading',x,y);
  // Separate LTR draw calls prevent Arabic/Persian inherited bidi from
  // reordering neutral punctuation in front of the English word.
  for(let i=0;i<dots;i++)c.fillText('.',x+base+c.measureText('.').width*i,y);
  c.restore();
 }
 function black(c,w,h){c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);c.restore()}
 function reset(){lastImage=null;source=null;sourceCtx=null;parts=[];remaining=0}
 return {filmHeight,progress,captureContact,contact,captureDust,dust,loading,black,reset,stats:()=>({particles:parts.length,remaining})};
}
// Original sound design. Three deliberately distinct stereo layers are
// prebuilt and unlocked by the user's Continue click, before the music ends.
function createSound(enabled=true){
 const AC=window.AudioContext||window.webkitAudioContext;let ctx,master,limiter,buffers={},nodes=new Set(),generation=0,dead=false;
 const lengths={approach:1.04,hit:1.15,dust:2.55};
 function make(kind){
  const rate=ctx.sampleRate,duration=lengths[kind],b=ctx.createBuffer(2,ceil(rate*duration),rate);
  for(let ch=0;ch<2;ch++){
   const d=b.getChannelData(ch);let seed=ch*193+kind.length*311+17,lp=0,slow=0,peak=0;
   for(let i=0;i<d.length;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)|0;const n=(seed>>>0)/2147483648-1;lp=.84*lp+.16*n;slow=.995*slow+.005*n;let v=0;
    if(kind==='approach'){
     const p=clamp(t/duration),env=sin(PI*p)**.85;
     v=env*(.11*sin(TAU*(44*t+18*t*t))+.05*sin(TAU*(124*t+55*t*t+ch*.08))+.12*lp+.035*(n-lp));
    }else if(kind==='hit'){
     const attack=min(1,t/.004),sub=sin(TAU*(39*t+110*(1-exp(-13*t))/13))*exp(-7.3*t),
     body=sin(TAU*(114*t+230*(1-exp(-23*t))/23))*exp(-11*t),metal=(sin(TAU*733*t+ch*.18)+.58*sin(TAU*1163*t+ch*.48)+.22*sin(TAU*2341*t))*exp(-13.5*t);
     v=attack*(.48*sub+.20*body+.11*metal+.31*(n-lp)*exp(-32*t)+.20*lp*exp(-7*t));
    }else{
     const u=clamp(t/duration),env=min(1,t/.09)*(1-u)**1.8,pulse=.35+.65*abs(sin(t*97+ch*.73)*sin(t*43+1.4));
     v=env*(.11*(n-lp)*pulse+.24*lp+.12*slow+.095*sin(TAU*(72*t-8*t*t))*exp(-2.2*t)+.024*sin(TAU*(840*t-95*t*t)+ch*.9)*pulse);
    }
    d[i]=v;peak=max(peak,abs(v));
   }
   const target=kind==='hit'?.87:kind==='dust'?.52:.37,gain=peak?target/peak:1;for(let i=0;i<d.length;i++)d[i]*=gain;
  }
  return b;
 }
 function prime(){
  if(!enabled||dead||!AC)return false;
  try{if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.78;limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.19;master.connect(limiter);limiter.connect(ctx.destination);for(const k of Object.keys(lengths))buffers[k]=make(k)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}
 }
 function play(kind){
  if(!enabled||dead||!prime()||!buffers[kind])return;const ticket=generation;
  function go(){if(dead||!enabled||ticket!==generation||ctx.state!=='running')return;const node=ctx.createBufferSource();node.buffer=buffers[kind];node.connect(master);nodes.add(node);node.onended=()=>{nodes.delete(node);try{node.disconnect()}catch{}};node.start(ctx.currentTime+.006)}
  if(ctx.state==='running')go();else ctx.resume().then(go).catch(()=>{});
 }
 function reset(){generation++;for(const n of nodes){try{n.stop();n.disconnect()}catch{}}nodes.clear()}
 function setSound(v){enabled=v;if(v)prime();if(master&&ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v?.78:0,ctx.currentTime,.018)}}
 function visibility(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled)ctx.resume().catch(()=>{})}
 function diagnostics(){return Object.fromEntries(Object.entries(buffers).map(([k,b])=>{let peak=0,sum=0,n=0;for(let ch=0;ch<2;ch++)for(const x of b.getChannelData(ch)){peak=max(peak,abs(x));sum+=x*x;n++}return [k,{peak,rms:Math.sqrt(sum/n),duration:b.duration}]}))}
 return {prime,play,reset,setSound,visibility,diagnostics,destroy(){reset();dead=true;ctx?.close().catch(()=>{})}};
}
window.FarlandVioletFinale={create,createSound,HIT,CONTACT,DISSOLVE,LOADING};
})();
