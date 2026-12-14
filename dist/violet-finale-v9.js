/* Farland Violet Act II — binary compilation, contact, collapse and blackout. */
(()=>{
'use strict';
const {min,max,sin,cos,hypot,atan2,PI,floor,ceil}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const CONTACT=1.62,HIT=1.26,VORTEX=2.75,LOADING=2;
function hash(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296}
function surface(w,h){const a=document.createElement('canvas');a.width=max(1,Math.round(w));a.height=max(1,Math.round(h));return a}
function path(c,points){c.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i===0)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath()}
const colors=['#4b4357','#766785','#a392b8','#d0bfdc','#eee8f5','#8f58c5','#c491ff','#eee0ff'];
const steps=['INITIALIZE','DECODE','ASSEMBLE','LINK','VERIFY','EXECUTE'];
function create({left,right}){
 const size=20,atlas=surface(size*2,size*colors.length),ac=atlas.getContext('2d');
 ac.textAlign='center';ac.textBaseline='middle';ac.font='700 16px monospace';
 colors.forEach((v,i)=>{ac.fillStyle=v;ac.fillText('0',size*.5,size*(i+.5));ac.fillText('1',size*1.5,size*(i+.5))});
 let contactImage=null,source=null,sourceCtx=null,particles=[],sw=1,sh=1,core=[],remaining=0,tips=null;
 function bit(c,v,x,y,s,tint,alpha=1){if(alpha<=.005||s<.5)return;c.globalAlpha=clamp(alpha);c.drawImage(atlas,v*size,tint*size,size,size,x-s*.5,y-s*.5,s,s)}
 function metrics(w,h){const compact=h<490,wide=w>=650;return {height:compact?min(88,h*.29):wide?min(144,h*.205):min(128,h*.19),margin:max(10,min(24,w*.025)),compact,wide}}
 function filmHeight(w,h){const d=metrics(w,h);return max(h*.63,h-d.height-d.margin*.55)}
 function progress(c,w,h,p,t,reduced=false){
  p=clamp(p);const d=metrics(w,h),m=d.margin,W=min(w-m*2,960),H=d.height,x=(w-W)*.5,y=h-H-m*.45;
  const pad=max(10,min(22,W*.026)),barX=x+pad,barW=W-pad*2,headH=d.compact?16:21;
  const barY=y+headH+7,barH=d.compact?15:23,agentY=barY+barH+(d.compact?7:12),bottom=y+H-7;
  const phase=steps[min(steps.length-1,floor(p*steps.length))],pct=p>=1?100:floor(p*100);
  const a=reduced?1:ease(t/.48);
  c.save();c.globalAlpha=.96*a;c.fillStyle='#08060eee';c.strokeStyle='#4b365f';c.lineWidth=1;
  path(c,[[x+9,y],[x+W-8,y],[x+W,y+8],[x+W,y+H-8],[x+W-8,y+H],[x+8,y+H],[x,y+H-8],[x,y+8]]);c.fill();c.stroke();
  c.strokeStyle='#b48beaa8';c.beginPath();c.moveTo(x+10,y);c.lineTo(x+min(92,W*.23),y);c.moveTo(x+W-min(92,W*.23),y+H);c.lineTo(x+W-9,y+H);c.stroke();
  c.font='600 '+(d.compact?9:10)+'px monospace';c.textBaseline='middle';c.textAlign='left';c.fillStyle='#bc9bdd';
  c.fillText('FARLAND // '+phase,barX,y+headH*.55);
  c.textAlign='right';c.fillStyle='#e4d1f6';c.fillText(String(pct).padStart(3,'0')+'%',x+W-pad,y+headH*.55);
  c.fillStyle='#0c0914';c.fillRect(barX,barY,barW,barH);c.strokeStyle='#8c65ad8c';c.strokeRect(barX+.5,barY+.5,barW-1,barH-1);
  // Fill the progress bar with readable binary cells; the illuminated write head
  // follows the actual media playback time, never an arbitrary timer.
  const cols=max(14,floor((barW-4)/(d.compact?9:11))),cw=(barW-4)/cols,rows=d.compact?1:2,rh=(barH-4)/rows;
  c.save();c.beginPath();c.rect(barX+2,barY+2,(barW-4)*p,barH-4);c.clip();
  const fill=c.createLinearGradient(barX,barY,barX+barW,barY);fill.addColorStop(0,'#1c102c');fill.addColorStop(.7,'#2e1748');fill.addColorStop(1,'#48266d');c.fillStyle=fill;c.fillRect(barX+2,barY+2,barW-4,barH-4);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const k=i*rows+j,xx=barX+2+(i+.5)*cw,yy=barY+2+(j+.5)*rh,v=hash(k,17)>.5?1:0;
   const near=clamp(1-abs0((i+.5)/cols-p)*cols/5),s=min(cw*1.20,rh*1.30);
   bit(c,v,xx,yy,s,near>.6?7:hash(k,3)>.86?6:3,a*(.70+.30*near));
  }
  c.restore();
  if(p>0&&p<1){
   const head=barX+2+(barW-4)*p,g=c.createLinearGradient(head-18,0,head+8,0);
   g.addColorStop(0,'#c6a0ff00');g.addColorStop(.65,'#bf93ff5e');g.addColorStop(1,'#d7c2ff00');c.globalAlpha=.85*a;c.fillStyle=g;c.fillRect(head-18,barY+1,26,barH-2);c.fillStyle='#e8d2ff';c.fillRect(head-1,barY+1,1.5,barH-2);
  }
  // An original, tiny agent avatar is built from binary tiles, not a generic icon.
  const icon=max(24,min(d.compact?30:42,bottom-agentY)),cx=barX+icon*.5,cy=agentY+icon*.5;
  c.globalAlpha=a;c.strokeStyle='#9771c2';c.fillStyle='#120c1c';c.lineWidth=1;
  path(c,[[cx,cy-icon*.49],[cx+icon*.43,cy-icon*.27],[cx+icon*.43,cy+icon*.25],[cx,cy+icon*.49],[cx-icon*.43,cy+icon*.25],[cx-icon*.43,cy-icon*.27]]);c.fill();c.stroke();
  for(let i=0;i<7;i++)for(let j=0;j<5;j++){
   const dx=i-3,dy=j-2,inside=abs0(dx)<=2||abs0(dy)<=1;if(!inside)continue;
   const eye=(j===1&&(i===1||i===5)),n=hash(i,j,reduced?0:floor(t*4));
   if(!eye&&n<.2)continue;
   bit(c,n>.5?1:0,cx+dx*icon*.104,cy+dy*icon*.122,icon*.15,eye?7:n>.72?6:3,a*(eye?1:.64));
  }
  const tx=barX+icon+9,tw=barX+barW-tx,small=max(8,min(d.compact?9:11,tw/28)),lineH=d.compact?12:15;
  c.globalAlpha=a;c.textAlign='left';c.textBaseline='middle';c.font='600 '+small+'px monospace';c.fillStyle='#bca2d6';
  const label=p>=1?'AGENT_01 / EXECUTE':'AGENT_01 / WRITING';
  c.fillText(label,tx,agentY+small*.5,tw);
  const ncols=max(7,floor(tw/(small*.625))),speed=42,typed=p>=1?ceil(23*speed):floor(t*speed);
  const lines=d.compact?1:2;let first=max(0,typed-ncols*lines);
  c.font='600 '+small+'px monospace';
  for(let r=0;r<lines;r++){
   let str='';const count=max(0,min(ncols,typed-(first+r*ncols)));
   for(let j=0;j<count;j++){let idx=first+r*ncols+j;str+=idx%9===8?' ':hash(idx,61,3)>.5?'1':'0'}
   const yy=agentY+small+lineH*(r+.46);
   c.fillStyle=r===lines-1?'#e4d9ef':'#8c79a3';c.globalAlpha=a*(r===lines-1?1:.75);
   c.fillText(str,tx,yy,tw);
   if(r===lines-1&&p<1&&(!reduced||t===0)){const caret=tx+str.length*small*.60;if(caret<tx+tw){c.globalAlpha=a*(reduced?.8:.52+.42*sin(t*7.2));c.fillStyle='#dfbaff';c.fillRect(caret+1,yy-small*.43,max(2,small*.46),small*.87)}}
  }
  c.restore();
 }
 function abs0(x){return Math.abs(x)}
 // Locate the actual rightmost finger on each alpha texture. Both source
 // hands point to the right; the second is reflected when it is drawn.
 function fingertip(image,fallbackY){
  const a=surface(260,178),q=a.getContext('2d',{willReadFrequently:true});
  if(!image||!image.width)return {x:.961,y:fallbackY};
  q.drawImage(image,0,0,a.width,a.height);
  const d=q.getImageData(0,0,a.width,a.height).data;
  for(let x=a.width-1;x>=floor(a.width*.66);x--){
   let sum=0,count=0;
   for(let y=0;y<a.height;y++){const alpha=d[(y*a.width+x)*4+3];if(alpha>45){sum+=y*alpha;count+=alpha}}
   if(count>0)return {x:(x+.5)/a.width,y:(sum/count+.5)/a.height};
  }
  return {x:.961,y:fallbackY};
 }
 function copy(canvas,w,h){const a=surface(w,h);a.getContext('2d').drawImage(canvas,0,0,a.width,a.height);return a}
 function captureContact(canvas,w,h){contactImage=copy(canvas,w,h)}
 function contact(c,w,h,t){
  const q=ease(t/HIT),cx=w*.5,cy=h*.46,span=w*.57,hh=min(span*250/520,h*.55);
  if(!tips)tips=[fingertip(left,.56),fingertip(right,.37)];
  const gap=(1-q)*w*.36,vertical=(1-q)*min(h*.085,span*.16),a=ease(t/.27);
  c.save();c.globalAlpha=1;c.fillStyle='#050408';c.fillRect(0,0,w,h);
  if(contactImage){c.globalAlpha=(1-ease(t/.60))*.85;c.drawImage(contactImage,0,0,w,h)}
  const grid=max(12,min(23,w/62));c.font='600 '+max(7,grid*.46)+'px monospace';c.textAlign='center';c.textBaseline='middle';
  for(let y=grid*.5,j=0;y<h;y+=grid,j++)for(let x=grid*.5,i=0;x<w;x+=grid,i++){
   const r=hash(i,j,30),v=hash(i,j,7);if(r<.70)continue;const dist=hypot((x-cx)/w,(y-cy)/h);
   c.globalAlpha=a*(.035+.19*v)*(1-clamp(dist)*.8);c.fillStyle=r>.94?'#bf8ef8':'#82718f';c.fillText(v>.5?'1':'0',x,y)
  }
  function paint(image,tip,x,y,flip){
   c.save();c.globalAlpha=a;c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(image,-tip.x*span,-tip.y*hh,span,hh);c.restore();
  }
  paint(left,tips[0],cx-gap,cy-vertical,false);paint(right,tips[1],cx+gap,cy+vertical,true);
  // Compression of the last gap, then a short, localized contact bloom.
  const spark=ease((t-HIT+.23)/.23),after=clamp((t-HIT)/.36),r=min(w,h)*(.019+.056*after);
  if(spark>.01){c.globalAlpha=spark*(1-.38*after);const g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'#eedbffb5');g.addColorStop(.14,'#bb89f4a0');g.addColorStop(.40,'#8c54d251');g.addColorStop(1,'#6e35bd00');c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);
   for(let i=0;i<44;i++){const n=hash(i,8),angle=i*2.39996+t*.68,dist=r*(.08+n*.82)*(.55+after);bit(c,i%2,cx+cos(angle)*dist,cy+sin(angle)*dist*.8,max(5,min(11,r*.16)),n>.8?7:6,spark*(.22+.58*n)*(1-after*.52))}
  }
  c.restore();progress(c,w,h,1,23+t,false);
 }
 // Every cell of the actual contact image becomes a binary particle. The
 // source is locally erased as each cell enters the inward spiral.
 function captureVortex(canvas,w,h){
  sw=w;sh=h;source=copy(canvas,w,h);sourceCtx=source.getContext('2d');
  const step=max(6,ceil(Math.sqrt(w*h/6700))),cols=ceil(w/step),rows=ceil(h/step),sample=surface(cols,rows),sc=sample.getContext('2d',{willReadFrequently:true});
  sc.drawImage(source,0,0,cols,rows);const data=sc.getImageData(0,0,cols,rows).data;
  particles=[];remaining=0;core=[];const cx=w*.5,cy=h*.46,R=hypot(w*.5,h*.54);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const index=j*cols+i,k=index*4,x=i*w/cols,y=j*h/rows,cw=w/cols,ch=h/rows,px=x+cw*.5,py=y+ch*.5,dx=px-cx,dy=py-cy,rad=hypot(dx,dy),r=hash(i,j,4),r2=hash(i,j,83);
   const v=(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2])/255,d=rad/R,delay=.06+d*.49+r*.12;
   particles.push({x,y,cw,ch,rad,angle:atan2(dy,dx),delay,end:VORTEX-.18-r2*.16,size:step*(1.1+.60*r),tone:v>.50?4:v>.24?3:r>.90?6:r>.55?2:1,lum:clamp(.20+v*.80+r*.20),bit:r2>.5?1:0,seed:index,removed:false,twist:8.0+2.6*r2});
  }
  remaining=particles.length;
  for(let i=0;i<620;i++){const r=hash(i,66),a=hash(i,7)*TAU;core.push({r,a,b:i%2,t:hash(i,5,4),z:hash(i,13)})}
  return particles.length;
 }
 function vortex(c,w,h,t){
  if(!source){c.fillStyle='#000';c.fillRect(0,0,w,h);return}
  for(const p of particles){if(!p.removed&&t>=p.delay){p.removed=true;remaining--;sourceCtx.clearRect(p.x-.02,p.y-.02,p.cw+.04,p.ch+.04)}}
  const sx=w/sw,sy=h/sh,cx=sw*.5,cy=sh*.46,R=min(sw,sh),fade=1-ease((t-(VORTEX-.48))/.48);
  c.save();c.fillStyle='#000';c.fillRect(0,0,w,h);if(remaining>0)c.drawImage(source,0,0,w,h);c.scale(sx,sy);
  const strength=ease((t-.05)/.55)*fade;
  if(strength>.01){
   const radius=R*(.13+.14*sin(clamp(t/VORTEX)*PI)),g=c.createRadialGradient(cx,cy,0,cx,cy,radius);
   g.addColorStop(0,'#000000ee');g.addColorStop(.13,'#160b25bb');g.addColorStop(.36,'#7643a632');g.addColorStop(.68,'#4e286b19');g.addColorStop(1,'#00000000');
   c.globalAlpha=strength;c.fillStyle=g;c.fillRect(cx-radius,cy-radius,radius*2,radius*2);
  }
  for(const p of particles){
   if(!p.removed)continue;const u=clamp((t-p.delay)/max(.2,p.end-p.delay));if(u>=1)continue;
   const twist=p.twist*u*u,angle=p.angle+twist,rad=p.rad*(1-u)**1.39;
   const xx=cx+cos(angle)*rad,yy=cy+sin(angle)*rad;
   const sz=p.size*(.98-.50*u),al=p.lum*(.73+.27*ease(u/.10))*(1-ease((u-.83)/.17))*fade;
   if(p.seed%9===0&&u>.10&&u<.90){const tail=angle-.12-.13*u;bit(c,p.bit,cx+cos(tail)*rad*1.04,cy+sin(tail)*rad*1.04,sz*.82,p.tone,al*.27)}
   bit(c,p.bit,xx,yy,sz,p.tone,al);
  }
  // A pair of dense helical streams gives the collapse a visible vortex throat.
  for(const p of core){
   const z=(p.t+t*.50)%1,rr=R*(.021+.29*(1-z)**1.43)*(.65+.35*p.r),angle=p.a*.12+p.r*2.1+z*13+t*3.4+(p.b?PI:0);
   const xx=cx+cos(angle)*rr,yy=cy+sin(angle)*rr*.74;
   bit(c,p.b,xx,yy,max(4,min(11,R*.012))*(.48+.65*p.z),p.z>.85?7:p.z>.56?6:2,strength*(.22+.48*p.z)*(1-z)**.3);
  }
  c.restore();
 }
 function loading(c,w,h,t,reduced=false){
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
  const dots='.'.repeat(min(3,floor(max(0,t)/.5))),font=max(16,min(25,w*.027));
  c.textAlign='center';c.textBaseline='middle';c.font='500 '+font+'px system-ui, sans-serif';
  c.fillStyle='#e8e4ed';c.globalAlpha=reduced?.83:.44+.48*(.5+.5*cos(t*TAU/1.05));
  // Fixed anchor prevents the word from shifting as the dots appear.
  const y=h-max(26,min(65,h*.076)),base=c.measureText('Loading').width,dot=c.measureText('...').width;
  c.textAlign='left';c.fillText('Loading'+dots,w*.5-(base+dot)*.5,y);c.restore();
 }
 function black(c,w,h){c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);c.restore()}
 function reset(){contactImage=null;source=null;sourceCtx=null;particles=[];core=[];remaining=0}
 return {filmHeight,progress,captureContact,contact,captureVortex,vortex,loading,black,reset,stats:()=>({particles:particles.length,remaining})};
}
window.FarlandVioletFinale={create,CONTACT,HIT,VORTEX,LOADING};
})();
