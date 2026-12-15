/* Farland Violet V12 — binary console, charged contact and a travelling wave of luminous ash. */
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
 let lastImage=null,source=null,parts=[],sw=1,sh=1,remaining=0,tips=null;
 function bit(c,v,x,y,s,tint,alpha=1){if(alpha<=.005||s<.5)return;c.globalAlpha=clamp(alpha);c.drawImage(atlas,v*size,tint*size,size,size,x-s*.5,y-s*.5,s,s)}
 // Binary payloads are real, ordered bytes. The head updates the track and
 // the terminal from the same clock, including after resuming the soundtrack.
 const payload=steps.map((step,i)=>'FARLAND_GAME/'+String(i+1).padStart(2,'0')+'/'+step+'/VIOLET/').join('');
 const stream=Array.from(payload,ch=>ch.charCodeAt(0).toString(2).padStart(8,'0')).join(' ');
 const faceFont='ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace';
 const font=(n,weight=600)=>weight+' '+n+'px '+faceFont;
 const cells=stream.replace(/ /g,'');
 // 24 Hz bass, mid and treble envelopes sampled from the published soundtrack.
 const levels=[
  '031110003000121000021003111000720022113000000031110b2f9b9c73321172711213fc963511111d9a8c74221131525212edc72117282d986e73321111311213f9d72111212cb69c7e73157d5b4232f9e52102151da97a7353126321aeaecbdc4112423fcc9be97fcc776575241439415c853eb97e8353233121311771114012212f822b6b7322fa7d4111fba93234f7ed8a7c74651172713213fba63313232f9a8433143f833389b7b8e76337ca2ce8b9aa93137f8c9dad4232f9b722314523244e4f4c586f445433e7243539a87ab687f96332121311211113312a2223103eceb31153239e87a99a362ba98c93521210422214f8c61112152fa97a825313f32221314132e222b52f11211035001000',
  '0a93fba64001fccba975000b876fb85000799340000002ab3fb99a756d775c5676a345c667b765475c6a768d84496648b854c65496d5645b7979baeca78ea8a649b6b998a8767b688fc9ba975579ed88b7e744c9c97a5ed88d876a87b777ddbb8888a778c996d5a65754443f887c988674ca796779a74b575896bc87c967fccb9879a77e765fba7a8a87b6d867ea98895f9c88748d88574866a354b577c6764a6b67759878586a69688566a65697a7c9897facb9d88cba9799c8eb99c986788a9cba8d76867e8f97a67356e9a97655e978965f979769a9778b775578a986f88b7767555d876a87b785e9b98776974a576a74eca6a886fccbba989855975fa97b7b76c4d886a7a6b94fb87575854422000000',
  '03323222100173333222000423232210003232100000022323223f8875468f89768896a65647f779786d8976757b96af8c86874438f8b8777c8b75459fc9767887766658f768776d7876547fbb9996bc9a6459fb88ab954455358d65bc9964565676a869a76935565587357766c8a77657a68788754455358d9aa88aa955c856e75ac6458bd6446f965464c9554445d7b6585f8775369f8b769887966647f77bdac8887c9d8c94bfba85555447fab858ea8866567fba75648564da984649b98b98868576c6dad797caecaebadcdaca435435553455559aa865567565876c66678665458ea7cc97534655389b793555357d86557975865436f8d8c8c63545357f9654888998b8b859d959ca9874222a221000'
 ].map(line=>Uint8Array.from(line,ch=>parseInt(ch,16)));
 function level(band,z){
  if(z<=0||z>=1)return 0;
  const data=levels[band],x=z*(data.length-1),i=floor(x);
  return mix(data[i],data[i+1]||0,x-i)/15
 }
 function ramp(c,x,y,x1,y1,stops){
  const g=c.createLinearGradient(x,y,x1,y1);
  for(const [v,col] of stops)g.addColorStop(v,col);
  return g
 }
 function badge(c,x,y,d){
  c.save();c.translate(x,y);c.scale(d/24,d/24);
  for(const [p,col] of [
    [[[-11,-6],[0,-12],[11,-6],[0,0]],'#eee7ff'],
    [[[-11,-4],[-1,1],[-1,12],[-11,6]],'#b693ff'],
    [[[1,1],[11,-4],[11,6],[1,12]],'#8249ff']]){
   path(c,p);c.fillStyle=col;c.fill()
  }
  c.restore()
 }
 // Floating console operator. The two manipulators follow the active byte.
 function operator(c,x,y,d,t,done,still){
  const rot=still?0:sin(t*3.13)*.036,bob=still?0:sin(t*3.27)*1.5;
  const up=still||done?0:sin(t*20.7),blink=still||done?1:1-ease((cos(t*2.62)-.978)/.022);
  c.save();c.translate(x,y);c.scale(d/64,d/64);
  const line=(p,col,width=1.3)=>{
   c.beginPath();p.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.strokeStyle=col;c.lineWidth=width;c.stroke()
  };
  const panel=(p,col)=>{path(c,p);c.fillStyle=col;c.fill()};
  const shell=ramp(c,-8,-23,5,10,[[0,'#ffffff'],[.4,'#e7e0ff'],[.63,'#b0a8df'],[1,'#625292']]);
  const edge=ramp(c,0,0,0,14,[[0,'#645b9c'],[1,'#23213e']]);
  c.lineJoin='round';c.lineCap='round';
  panel([[-26,18],[22,18],[30,24],[-22,24]],'#8d68ff');
  panel([[-26,17],[22,17],[30,22],[-22,22]],'#39325f');
  for(let j=0;j<8;j++){c.fillStyle=j===floor(t*20)%8?'#fff':'#c6b2ff';c.fillRect(-20+j*6,19,4,1.25)}
  c.save();c.translate(0,bob);c.rotate(rot);
  panel([[-13,3],[15,3],[11,14],[-8,14]],edge);
  panel([[-7,10],[9,10],[6,15],[-5,15]],shell);
  for(let j of [-1,1]){
   const v=j*24;
   line([[v*.62,-14],[v*1.15,-25]],'#bc9aff',1.6);
   line([[v*1.06,-22],[v*1.15,-25]],'#f8ecff',2.8);
   panel([[v,-11],[v*1.17,-8],[v*1.14,0],[v*.88,6],[v*.75,-9]],'#9e8be3')
  }
  panel([[-23,-12],[-15,-21],[15,-21],[24,-13],[21,3],[13,9],[-12,9],[-22,2]],shell);
  panel([[-19,-9],[-14,-15],[17,-15],[22,-10],[19,0],[13,5],[-11,5],[-18,0]],'#100e24');
  line([[-18,-7],[-13,-13],[17,-13]],'#614b99',1);
  for(let j of [-1,1]){
   c.save();c.translate(2+j*7,-5);c.scale(1,max(.13,blink));
   if(done)line([[-3,0],[-.5,2],[4,-3]],'#a0fbff',2.9);
   else line([[-3,1*j],[2,-1*j]],'#dbbaff',3.7);
   c.restore()
  }
  c.restore();
  for(let j of [-1,1]){
   c.save();c.translate(j*16,13+up*j*2.3);
   panel([[-7,-1],[-3,-5],[4,-5],[7,0],[4,4],[-6,4]],shell);
   line([[-3,3],[-3,0]],'#76619b',1);line([[1,3],[1,0]],'#76619b',1);c.restore()
  }
  c.restore()
 }
 // Carrier rail: lit glass over etched bit cells, with an indexed read head.
 function filmHeight(w,h){return h}
 function progress(c,w,h,p,t,reduced=false,opacity=1,song=p){
  p=clamp(p);
  const done=p>=1,stage=min(steps.length-1,floor(p*steps.length)),time=reduced?0:t;
  const phone=w<620,slim=h<485,short=h<635;
  const W=min(w*(phone?.888:w<980?.86:.762),1112),l=(w-W)*.5,r=w-l;
  const s=min(1.26,max(.82,w/1260),slim?.77:short?.88:h/660);
  const pad=max(9,min(h*(slim?.033:.04),47));
  const foot=slim?30:phone?51:59*s,H=slim?16:phone?21:25*s;
  const bottom=h-pad,Y=bottom-foot-H,mid=Y+H*.5,header=Y-(slim?17:23*s);
  const head=l+p*W,alpha=clamp(opacity)*(reduced?1:ease((t+.04)/.29));
  const bass=reduced?0:level(0,song),beat=reduced?0:level(2,song);
  const silver='#ebe5ff',violet='#bf9bff';
  c.save();c.direction='ltr';c.textBaseline='middle';c.textAlign='left';c.globalAlpha=alpha;
  const fade=ramp(c,0,header-58,0,h,[[0,'#02010800'],[.27,'#050211cc'],[.52,'#04020bee'],[1,'#010105']]);
  c.fillStyle=fade;c.fillRect(0,header-58,w,h-header+58);
  // One line of type, anchored to the ends rather than the moving playhead.
  const em=slim?10:phone?11:13*s;
  badge(c,l+em*.73,header,em*1.53);
  c.font=font(em,700);c.fillStyle=silver;
  const labelX=l+em*2.2;
  c.fillText('VIOLET',labelX,header+.5);
  const statusX=labelX+c.measureText('VIOLET').width+em*.9;
  c.fillStyle='#76659c';c.fillText('/',statusX,header+.5);
  c.fillStyle=done?'#aefffe':violet;
  c.fillText(done?'ONLINE':steps[stage],statusX+em*1.42,header+.5,max(25,W-(statusX-l)-em*9.4));
  // Raked counter with a smaller percent sign.
  c.save();c.translate(r,header);c.transform(1,0,-.115,1,0,0);c.textAlign='right';
  c.font=font(em*1.42,700);c.fillStyle=violet;c.fillText('%',0,em*.18);
  c.font='800 '+(em*2.28)+'px "Liberation Sans",Arial, system-ui, sans-serif';c.fillStyle='#fffaff';
  const number=String(floor(p*100));
  c.fillText(number,-em*1.10,0);
  c.restore();
  // Fine graduations, fractional secondary scale and split corner brackets.
  const h0=Y-5,d=slim?4:6;
  c.fillStyle='#9d80d27d';c.fillRect(l+7,h0,W-14,.65);
  if(W>455){
   const span=W*.36,n=42,xx=w*.5-span*.5;
   for(let i=0;i<=n;i++){
    const m=i%7===0?9:i%7===3?5:3;
    c.fillStyle=p+1e-6>=i/n?'#dfc7ff':'#766496';
    c.fillRect(xx+span*i/n,header-m*.5,1.2,m)
   }
  }
  // Faceted case with cut-away corners.
  const rim=(u,v,a,b,k)=>path(c,[[u+k,v],[a-k,v],[a,v+k],[a,b-k],[a-k,b],[u+k,b],[u,b-k],[u,v+k]]);
  rim(l-5,Y-4,r+5,Y+H+4,d+3);
  c.fillStyle=ramp(c,0,Y-4,0,Y+H+4,[[0,'#c3b2e5'],[.07,'#514469'],[.18,'#292537'],[.53,'#080810'],[.88,'#332546'],[1,'#8b75b4']]);c.fill();
  rim(l-4,Y-3,r+4,Y+H+3,d+2);c.fillStyle='#080712';c.fill();
  for(const dir of [-1,1]){
   c.save();c.translate(dir===1?r:l,mid);c.scale(dir,1);
   for(let j=0;j<(phone?1:3);j++){
    c.beginPath();c.moveTo(5+j*4,-H*.48);c.lineTo(9+j*4,-H*.25);c.lineTo(9+j*4,H*.25);c.lineTo(5+j*4,H*.48);
    c.strokeStyle=j===0?'#e4d4ff':j===1?'#9566d3':'#573e74';c.lineWidth=j?1.2:2;c.stroke()
   }
   c.restore()
  }
  c.save();rim(l,Y,r,Y+H,d);c.clip();
  c.fillStyle='#171326';c.fillRect(l,Y,W,H);
  const n=max(12,floor(W/(slim?10:phone?12:13.8*s))),pitch=W/n;
  const core=ramp(c,l,Y,max(l+.01,head),Y,[[0,'#3b1bbc'],[.39,'#5f2bdf'],[.78,'#9031f6'],[.94,'#c469ff'],[1,'#fbf1ff']]);
  c.fillStyle=core;c.fillRect(l,Y,W*p,H);
  const light=ramp(c,0,Y,0,Y+H,[[0,'#ffffff7d'],[.11,'#deccff32'],[.34,'#ffffff05'],[.82,'#19024752'],[1,'#c1a3ff69']]);
  c.fillStyle=light;c.fillRect(l,Y,W*p,H);
  c.save();c.globalCompositeOperation='lighter';
  const flight=(time*.62)%1;
  if(!done&&!reduced){
   c.beginPath();c.rect(l,Y,W*p,H);c.clip();
   shine(c,star,l+flight*W,mid,W*.16,H*1.56,alpha*(.20+.17*beat))
  }
  c.restore();
  for(let j=0;j<n;j++){
   const x=l+pitch*j,delta=(head-x)/pitch,lit=delta>.48;
   c.globalAlpha=alpha;
   if(j){
    c.fillStyle=lit?'#120331a1':'#05040b';
    const gap=j%8===0?2.55:1.32;
    path(c,[[x+1.6,Y],[x+1.6+gap,Y],[x-1.6+gap,Y+H],[x-1.6,Y+H]]);c.fill()
   }
   const value=!done&&!reduced&&abs(delta)<3?+(hash(j,floor(time*16),31)>.5):+(cells[j]==='1');
   if(lit||delta>-1.6)bit(c,value,x+pitch*.53,mid,min(H*.86,pitch*1.27),lit?4:6,alpha*(lit?.91:.46));
   else{
    c.fillStyle=j%8===0?'#827099':'#594575';c.fillRect(x+pitch*.47,mid-1,2,2)
   }
  }
  c.globalAlpha=alpha;c.fillStyle='#eddcff';c.fillRect(l,Y,W*p,1.1);
  c.restore();
  c.save();c.globalCompositeOperation='lighter';
  shine(c,aura,l+W*p*.52,mid,W*p*.66,H*(2+.4*bass),alpha*.24);
  if(!done){
   const k=alpha*(.83+.17*bass);
   shine(c,aura,head,mid,H*3.8,H*2.44,k);
   shine(c,star,head,mid,H*1.08,H*1.53,k);
   shine(c,star,head,mid,H*5,3,k);
   shine(c,star,head,mid,3,H*2.4,k*.7);
   if(!reduced)for(let i=0;i<(phone?17:35);i++){
    const u=(time*(1.25+.62*hash(i,11))+hash(i,12))%1,q=hash(i,9),dir=i%2?-1:1;
    const x=head-u*(8+q*H*3.7),y=mid+dir*(H*.18+u*(8+hash(i,16)*H*1.13));
    if(x<l||x>r||y<header+em*.48)continue;
    if(i%4===0)bit(c,i%3?1:0,x,y,7+u*4,7,alpha*(1-u)*.84);
    else{c.globalAlpha=alpha*(1-u);c.fillStyle='#e8cbff';c.fillRect(x,y,1+q*2.1,1.15)}
   }
  }else{
   const u=clamp((t-22.83)/.56);
   shine(c,star,l+W*ease(u),mid,W*.15,H*2,alpha*sin(u*PI)*.6)
  }
  c.restore();
  c.globalAlpha=alpha;c.fillStyle='#fff';
  if(!done){
   const xx=max(l+2,min(r-2,head));
   c.fillRect(xx-1,Y-2,2,H+4);
   for(const u of [-1,1]){
    const yy=mid+u*(H*.5+7);
    path(c,[[xx-4.5,yy],[xx+4.5,yy],[xx,yy-u*5]]);c.fill()
   }
  }
  const base=Y+H+foot*.55+2,sz=slim?29:phone?44:52*s;
  operator(c,l+sz*.48,base,sz,time,done,reduced);
  const tx=l+sz+em*.7,fs=slim?10:phone?11:12.8*s;
  c.font=font(fs,700);c.textAlign='left';c.fillStyle='#f5f0ff';
  const dual=!slim,top=dual?base-fs*.72:base,bt=dual?base+fs*.66:base;
  if(dual){
   c.fillText('AGENT 01',tx,top);
   c.fillStyle='#b78cfb';c.font=font(fs*.91,500);
   c.fillText(done?'// READY':'// WRITING',tx+fs*5.58,top)
  }
  c.font=font(fs,500);c.fillStyle='#bf84ff';c.fillText('>',tx,bt);
  // A window onto the actual music, centred on the current note.
  const scope=phone?0:min(158,W*.193),offset=tx+fs*1.26;
  const advance=c.measureText('0').width,capacity=max(1,floor((r-offset-scope-15)/max(1,advance)));
  const typed=floor(p*stream.length),start=max(0,typed-capacity),bits=stream.slice(start,typed);
  if(bits){
   c.fillStyle=ramp(c,offset,0,offset+advance*max(2,bits.length),0,[[0,'#846eaa'],[.6,'#cebeec'],[1,'#faf8ff']]);
   c.fillText(bits,offset,bt,r-offset-scope-8)
  }
  if(!done){
   c.globalAlpha=alpha*(reduced?.85:.78+.22*sin(time*11));c.fillStyle='#c899ff';
   c.fillRect(offset+advance*bits.length+1,bt-fs*.45,fs*.49,fs*.94)
  }
  if(scope){
   const n=2*floor((scope-16)/7)+1,center=floor(n/2);
   for(let j=0;j<n;j++){
    const z=(j-center)/center,sec=song+z*.046,vol=(!song||reduced||done)?0:level(j%3,sec);
    const hh=2+(1-z*z)*min(foot*.62,36)*vol;
    c.fillStyle=j===center?'#fff':j<center?'#b388ff':'#6a568e';
    c.globalAlpha=alpha*(.93-.39*abs(z));c.fillRect(r-2-(n-1-j)*3.5,base-hh*.5,2,hh)
   }
  }
  c.restore()
 }
 function copy(canvas,w,h){const a=surface(w,h);a.getContext('2d').drawImage(canvas,0,0,a.width,a.height);return a}
 function fingertip(image,fallbackY){
  const a=surface(280,190),q=a.getContext('2d',{willReadFrequently:true});if(!image?.width)return {x:.961,y:fallbackY};q.drawImage(image,0,0,a.width,a.height);const d=q.getImageData(0,0,a.width,a.height).data;
  for(let x=a.width-1;x>=floor(a.width*.66);x--){let sum=0,count=0;for(let y=0;y<a.height;y++){const alpha=d[(y*a.width+x)*4+3];if(alpha>40){sum+=y*alpha;count+=alpha}}if(count>0)return {x:(x+.5)/a.width,y:(sum/count+.5)/a.height}}
  return {x:.961,y:fallbackY}
 }
 function captureContact(canvas,w,h){lastImage=copy(canvas,w,h)}
 // Small falloff maps are shared by all depth layers, including the dust.
 function lightMap(stops){
  const map=surface(192,192),p=map.getContext('2d'),g=p.createRadialGradient(96,96,0,96,96,96);
  for(const [r,ink] of stops)g.addColorStop(r,ink);
  p.fillStyle=g;p.fillRect(0,0,192,192);return map
 }
 const aura=lightMap([[0,'#b060ffbf'],[.18,'#8e39f385'],[.47,'#772aec37'],[1,'#461ba500']]);
 const star=lightMap([[0,'#ffffff'],[.075,'#fbf8ff'],[.19,'#ebe1ffc5'],[.35,'#b39aff68'],[.60,'#845def27'],[1,'#675dff00']]);
 function shine(c,map,x,y,rx,ry,a){
  if(a<.006||rx<=0||ry<=0)return;
  c.globalAlpha=clamp(a);c.drawImage(map,x-rx,y-ry,rx*2,ry*2)
 }
 function mist(c,w,h,t,a){
  const s=min(w,h),scale=max(.8,min(1.7,s/760)),count=min(105,ceil(w/(16*scale)));
  shine(c,aura,w*.5,h*.45,s*.62,s*.51,a*.21);
  for(let i=0;i<count;i++){
   const k=hash(i,18),x=w*(i+.22+.54*k)/count,f=(hash(i,7)+t*(.03+.086*k))%1.3;
   const y=f*h,size=(7+hash(i,54)*6)*scale,bright=a*(.10+.26*k*k);
   for(let j=0;j<7;j++){
    const yy=y-j*size;
    if(yy>h||yy<0)continue;
    bit(c,hash(i,j+floor(t*3),88)>.5?1:0,x,yy,size,j?5:3,bright*(1-j/7)**1.6)
   }
  }
  c.fillStyle='#ddc1ff';
  for(let i=0;i<count*3;i++){
   const k=hash(i,26),x=w*hash(i,14)+sin(t*.82+i)*s*.009,y=h*((1+hash(i,50)-t*(.01+.034*k))%1);
   c.globalAlpha=a*(.09+.64*k**4)*(.57+.43*sin(t*3+i*8));
   c.fillRect(x,y,scale,scale*(.95+2*k**8))
  }
 }
 // Each fingertip emits a separate stream. The empty channel between the
 // streams stays visible until impact, even as the two charges strengthen.
 function circuit(c,gap,rise,s,t,power){
  const d=hypot(gap,rise);if(d<2||power<.003)return;
  c.save();c.rotate(Math.atan2(rise,gap));c.lineCap='round';
  const length=min(s*.115,d*.68),amp=min(s*.039,length*.45);
  for(let side=0;side<2;side++){
   c.save();const k=side?1:-1;c.translate(k*d,0);c.scale(-k,1);
   for(let j=0;j<6;j++){
    const phase=t*5.7+j*1.8+PI*side,reach=length*(.78+.17*sin(phase));
    c.beginPath();c.moveTo(0,0);
    for(let i=1;i<=22;i++){
     const u=i/22,v=sin(u*PI),wave=sin(u*TAU+phase)+.28*sin(u*TAU*2.7+phase);
     const spark=.30*(hash(i,j,floor(t*21))-.5);
     c.lineTo(reach*u,amp*v*(.54*wave+spark))
    }
    c.globalAlpha=power*(.32+.15*sin(t*12+j));
    c.lineWidth=(j===2?1.18:.72)*max(.78,s/880);c.strokeStyle=j===2?'#ece1ff':j%2?'#766fff':'#c667ff';c.stroke()
   }
   const v=(t*1.9+side*.42)%1;
   shine(c,star,length*v,0,length*.28,amp*.34,power*sin(v*PI));
   c.restore();
   for(let i=0;i<32;i++){
    const q=hash(i,3,side),u=(q+t*(.74+.23*hash(i,4)))%1;
    const y=amp*sin(u*PI)*(.67*sin(t*5.7+u*TAU*1.35)+1.38*(hash(i,30)-.5));
    bit(c,i%2,k*(d-length*u),y,min(14,max(6,s*.015),d*.26),i%4?6:7,power*(1-u*u)*(.3+.66*q))
   }
  }
  c.restore()
 }
 // Pressure ripples bend differently in each direction and break up into streaks.
 function release(c,s,elapsed,a){
  const u=clamp(elapsed/(CONTACT-HIT)),drive=1-(1-u)**2.4,r=s*(.008+.335*drive),hit=exp(-elapsed*13);
  c.save();c.rotate(-.16);
  for(let j=0;j<9;j++){
   const z=j/8,phase=elapsed*9+z*.87;
   c.beginPath();
   for(let i=0;i<=126;i++){
    const b=i*TAU/126,twist=.056*sin(b*5-phase)+.034*sin(b*9+phase*2)+.012*cos(b*24+phase*3);
    const rad=r*(1-z*.23+twist),x=rad*cos(b),y=rad*sin(b)*(.73+.08*z);
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
   c.strokeStyle=j%2?'#9864ff':'#dbaaff';c.lineWidth=(j===0?1.28:.67)*max(.85,s/850);c.globalAlpha=a*(1-.82*u)*(j===0?.8:.33);c.stroke()
  }
  const total=s<580?128:244;
  c.strokeStyle='#c398fa';c.lineWidth=max(.78,s*.0011);
  c.beginPath();
  for(let i=0;i<total;i++){
   const b=i*2.39996+.05*sin(i+elapsed*2),n=hash(i,8),depth=hash(i,33);
   const length=r*(.19+1.12*n)+s*depth*elapsed*.24,x=cos(b)*length,y=sin(b)*length*.77;
   const weight=a*(.25+.75*depth)*(1-.55*u);
   if(i%4){
    const l=1-(.035+.45*hit)*depth;
    c.moveTo(x*l,y*l);c.lineTo(x,y);
    if(depth>.93)shine(c,star,x,y,s*.012,s*.012,weight)
   }else bit(c,i%3?0:1,x,y,max(7,s*(.009+.013*depth)),n>.68?7:6,weight)
  }
  c.globalAlpha=a*(.32+.54*hit);c.stroke();
  c.restore();
  shine(c,aura,0,0,s*(.53+.22*hit),s*(.35+.24*hit),a*(.52+.46*hit));
  shine(c,star,0,0,s*(.56+.69*hit),s*(.009+.026*hit),a*(.81+.19*hit));
  shine(c,star,0,0,s*(.11+.28*hit),s*(.10+.23*hit),a*(.54+.46*hit))
 }
 function impactY(h){return h*(.46-.042*ease((615-h)/200))}
 function choreography(c,w,h,t,enter,a){
  if(a<=.001)return;
  const s=min(w,h),cx=w*.5;
  // The last film shot leaves a short, visible gap. Keep its framing while
  // the soundtrack ends, then accelerate the final few pixels on the hit.
  const strike=enter?0:clamp((t-HIT+.18)/.18),after=enter?-1:t-HIT;
  const q=enter?ease((t-1.85)/4.59):.52*ease(t/(HIT-.18))+.48*strike**2;
  const pre=enter?ease((q-.38)/.58):.5+.5*ease(t/(HIT-.18));
  const pose=window.FarlandVioletCinema?.handPose?.(w,h,enter?0:1,enter?q:1,enter?0:q);
  if(!tips)tips=pose?.tips??[fingertip(left,.56),fingertip(right,.37)];
  const gap=pose?.gap??(enter?mix(.55*w,.109*w,q):.043*w*(1-q));
  const rise=pose?.rise??gap*.18,cy=pose?.cy??(enter?h*.46:impactY(h));
  const span=pose?.span??min(w*.62,h*1.31),height=span*250/520,angle=pose?.angle??.024;
  const charge=a*(.24+.76*pre),pulse=1+.1*sin(t*8.6);
  const core=after>=0?s*.054:min(s*.045,gap*.57);
  c.save();c.translate(cx,cy);c.globalCompositeOperation='lighter';
  shine(c,aura,0,0,s*.71,s*.32,charge*.18);
  for(let side=0;side<2;side++){
   const tip=tips[side],image=side?right:left,k=side?1:-1;
   c.save();c.translate(k*gap,k*rise);c.rotate(angle);if(side)c.scale(-1,1);
   shine(c,aura,-.45*span,-height*.046,span*.48,height*.57,a*.14);
   const x=-tip.x*span,y=-tip.y*height;
   c.globalAlpha=a;c.globalCompositeOperation='source-over';c.drawImage(image,x,y,span,height);
   // Mirror just the cuff beyond the wrist on ultra-wide displays.
   if(-x<w*.52-gap){
    const extra=w*.54-gap+x,piece=max(span*.09,extra/12);
    for(let i=0;i<ceil(extra/piece);i++){
     c.save();c.translate(x-i*piece,y);
     if(i%2===0)c.scale(-1,1);else c.translate(-piece,0);
     c.drawImage(image,0,0,image.width*.09,image.height,0,0,piece+.5,height);c.restore()
    }
   }
   c.globalCompositeOperation='lighter';
   // The transfer lights a narrow strip of glyphs, then races back up
   // each arm when the tips touch.
   const scan=after>=0?clamp(1-after*2.85):(t*.86+.48*side)%1,strip=after>=0?.118:.084;
   const brightness=a*(after>=0?.47:.28)*sin(scan*PI);
   for(let j=1;j<=4&&brightness>.01;j++){
    const u=max(0,scan-strip*j*.36),v=min(1,scan+strip*j*.36);
    c.globalAlpha=brightness*(5-j)*.10;
    c.drawImage(image,u*image.width,0,(v-u)*image.width,image.height,x+u*span,y,(v-u)*span,height)
   }
   shine(c,aura,0,0,core*3.1,core*2.8,charge*.54*pulse);
   shine(c,star,0,0,core,core,charge*.77*pulse);
   shine(c,star,0,0,core*1.65,s*.0032,charge*.8);
   c.restore()
  }
  if(after>=0)release(c,s,after,a);
  else circuit(c,gap,rise,s,t,a*pre);
  c.restore()
 }
 function approach(c,w,h,t,opacity=1){
  const a=ease((t-1.85)/1.08)*clamp(opacity);
  if(a<.001)return;
  c.save();mist(c,w,h,t,a*.81);c.restore();choreography(c,w,h,t,true,a)
 }
 function contact(c,w,h,t){
  const a=ease(t/.28);
  c.save();c.globalAlpha=1;c.fillStyle='#030207';c.fillRect(0,0,w,h);
  if(lastImage&&t<.62){c.globalAlpha=1-ease(t/.62);c.drawImage(lastImage,0,0,w,h)}
  else if(lastImage)lastImage=null;
  mist(c,w,h,t,a);
  c.restore();choreography(c,w,h,t,false,a);
  progress(c,w,h,1,22.833333+t,false,1)
 }
 // A folded wave radiates from the exact contact point. Use the same
 // pressure field to release fragments and to draw the moving boundary.
 function swell(a,u){
  return .035*sin(7*a-6*u)+.023*cos(13*a+12*u)+.013*sin(29*a-17*u)+.008*cos(61*a+24*u)
 }
 function captureDust(canvas,w,h){
  sw=w;sh=h;lastImage=null;
  const scale=min(1,canvas.width/w,canvas.height/h,Math.sqrt(1560000/(w*h)));
  source=copy(canvas,w*scale,h*scale);
  const s=min(w,h),compact=s<600||canvas.width*canvas.height<850000||(window.navigator?.deviceMemory||8)<=4;
  const step=max(7,Math.sqrt(w*h/(compact?3000:5300))),cols=ceil(w/step),rows=ceil(h/step);
  // Read only a thumbnail. Sorting by release time keeps dormant dust
  // out of the animation loop, even on wide screens.
  const sample=surface(cols,rows),sc=sample.getContext('2d',{willReadFrequently:true});
  sc.drawImage(source,0,0,cols,rows);
  const d=sc.getImageData(0,0,cols,rows).data,cx=w*.5,cy=impactY(h),R=hypot(cx,h-cy);
  const bins=Array.from({length:128},()=>[]);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=(j*cols+i)*4,v=(d[k]*.22+d[k+1]*.65+d[k+2]*.13)/255;
   const n=hash(i,j,17),n2=hash(i,j,31),n3=hash(i,j,43);
   if(v<.061&&n<.972)continue;
   const px=w*(i+.22+.56*n)/cols,py=h*(j+.22+.56*n2)/rows;
   const dx=px-cx,dy=py-cy,rad=hypot(dx,dy)/R,angle=Math.atan2(dy,dx);
   const front=rad/(1+swell(angle,rad));
   const delay=max(0,floor((.99*front+.057*n3-.026)*100));
   const eddy=sin(9*angle+rad*12)+.48*cos(23*angle-rad*14);
   const b=angle+.43*eddy+.92*(n2-.5),speed=s*(.026+.15*n3*n3+.083*v)*(.16+.84*n);
   const bright=clamp((v-.016)*2.6),vx=cos(b)*speed,vy=sin(b)*speed;
   bins[min(delay,bins.length-1)].push({
    px,py,n,n2,n3,delay:delay*.01,bright,life:1.06+.77*n+.15*bright,
    vx,vy,lift:s*(.065+.23*n),digit:hash(i,j,5)>.5?1:0,
    size:max(7,min(19,step*(.66+.69*n)))
   })
  }
  parts=bins.flat();remaining=parts.length;return remaining
 }
 // Trace the edge once per wave. The leading front consumes the plate,
 // two smaller crests follow it through the detached grains.
 function pressure(c,R,u,s,order){
  if(u<=0||u>=1.14)return;
  const r=R*u,unit=max(.8,s/845),N=s<600?138:230;
  const gain=ease(u*14)*(1-ease((u-.57)/.57))*(order===0?1:order===1?.52:.27);
  c.beginPath();
  for(let i=0;i<=N;i++){
   const a=i*TAU/N,d=r*(1+swell(a,u));
   const x=cos(a)*d,y=sin(a)*d;
   if(i)c.lineTo(x,y);else c.moveTo(x,y)
  }
  c.closePath();
  if(!order){
   c.globalAlpha=.42+.58*ease(u*5);c.fillStyle='#000';c.fill();
   c.globalAlpha=gain*.14;c.strokeStyle='#6022bc';c.lineWidth=unit*30;c.stroke()
  }
  c.lineJoin='round';
  c.globalAlpha=gain*.32;c.strokeStyle='#823df7';c.lineWidth=unit*(order?3:8);c.stroke();
  c.globalAlpha=gain*.72;c.strokeStyle=order?'#bc91ff':'#ecd6ff';c.lineWidth=unit*(order?.86:1.4);c.stroke();
  // Uneven, drifting trails behind the pressure ridge. Each filament
  // follows the same slow folds with its own higher-frequency ripples.
  c.beginPath();
  for(let j=1;j<=(order?2:5);j++){
   for(let i=0;i<=N;i++){
    const a=i*TAU/N,offset=(.012+.004*sin(a*13+u*22+j))*(j-3);
    const d=r*(1+swell(a,u-j*.018)+offset+.004*sin(43*a+j+u*29));
    const x=cos(a)*d,y=sin(a)*d;
    if(i&&sin(a*11+j+u*21)>.18-j*.12)c.lineTo(x,y);else c.moveTo(x,y)
   }
  }
  c.globalAlpha=.43*gain;c.lineWidth=.81*unit;c.strokeStyle='#a27cff';c.stroke()
 }
 function dust(c,w,h,t){
  if((!source&&t<1.1)||t>=DISSOLVE){remaining=0;black(c,w,h);return}
  let count=parts.length-remaining;
  while(count<parts.length&&parts[count].delay<=t)count++;
  remaining=parts.length-count;
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
  c.scale(w/sw,h/sh);
  const s=min(sw,sh),fade=1-ease((t-(DISSOLVE-.61))/.61),unit=max(.78,s/850);
  const cx=sw*.5,cy=impactY(sh),R=hypot(cx,sh-cy);
  if(t<1.1)c.drawImage(source,0,0,sw,sh);
  else if(source)source=null;
  if(t===0){c.restore();return}
  c.save();c.translate(cx,cy);
  pressure(c,R,t/.99,s,0);
  pressure(c,R,(t-.154)/1.06,s,1);
  pressure(c,R,(t-.304)/1.17,s,2);
  c.restore();
  // A moving rim light reflects off each wrist as it breaks up.
  if(t<.94){
   const a=window.FarlandVioletCinema?.handPose?.(sw,sh,1,1,1)?.angle??.024,r=t*R/.99;
   const amp=ease(t/.06)*(1-ease((t-.62)/.32));
   c.save();c.globalCompositeOperation='lighter';
   for(let k=0;k<2;k++){
    const theta=a+k*PI+(k?.155:.173)+.038*sin(11*t+2*k),d=r*(1+swell(theta,t/.99));
    const x=cx+d*cos(theta),y=cy+d*sin(theta);
    shine(c,aura,x,y,s*.26,s*.21,amp*.79);
    shine(c,star,x,y,s*.105,s*.045,amp*.68);
    shine(c,star,x,y,s*.19,s*.006,amp*.59)
   }
   c.restore()
  }
  if(t<.61){
   const tail=(1-t/.61)**2*ease(t/.08);
   shine(c,star,cx,cy,s*.49,s*.005,tail*.61);
   shine(c,aura,cx,cy,s*.44,s*.28,tail*.74)
  }
  if(t<1.95){
   const f=ease(t/.22)*(1-ease((t-.65)/1.3));
   for(let j=0;j<8;j++){
    const u=j/7-.5,rx=sw*(.17+.053*sin(j+2*t)),ry=s*(.10+.072*t);
    const x=cx+sw*u*(.68+.46*t),y=cy+.12*s*sin(j*2.39+t*2)+u*s*.13-t*t*s*.078;
    shine(c,aura,x,y,rx,ry,f*(.14+.24*hash(j,65)))
   }
  }
  // Individual hot fragments cool into small, turbulent clusters.
  // Two passes of pressure accelerate the ash before buoyancy takes over.
  c.fillStyle='#e3cfff';c.beginPath();
  for(let i=0;i<count;i++){
   const p=parts[i],z=t-p.delay,u=z/p.life;
   if(u>=1)continue;
   const echo=clamp(1-abs(z-.226)*9),wake=clamp(1-abs(z-.45)*7);
   const travel=.71*(1-exp(-z*4.1))+.19*ease((z-.17)/.13)+.10*ease((z-.37)/.18);
   const lift=z*(.25+.63*u),wind=sin(5*z+11*p.py/sh+p.n2)*u;
   const x=p.px+p.vx*travel+s*.073*wind,y=p.py+p.vy*travel-p.lift*lift+s*.024*u*sin(8*z+17*p.px/sw);
   if(x<-28||x>sw+28||y<-28||y>sh+28)continue;
   const flash=clamp(1-z*5)**2+.44*echo+.22*wake,level=.23+.87*p.bright+.17*p.n3;
   const alpha=clamp(level*(1-u*u)+.36*flash)*fade*ease((z+.009)/.03),sz=p.size*(1-.45*u);
   if(p.n3>.991&&u<.84){
    const glow=s*(.006+.009*p.n+.006*flash);
    shine(c,star,x,y,glow,glow,alpha*(.56+.30*flash))
   }
   // Fragments of binary type break down into single pixels.
   if(p.n2>.73&&u<.81){
    const thick=max(.76,sz*.088),hh=sz*.60,ww=sz*.34,top=y-hh*.5;
    c.globalAlpha=alpha*(1-ease((u-.48)/.33));
    if(p.digit){
     c.fillRect(x,top,thick,hh);
     c.fillRect(x-ww*.29,top+thick,ww*.3,thick);
     c.fillRect(x-ww*.36,top+hh,ww*.83,thick)
    }else{
     c.fillRect(x-ww*.5,top+thick,thick,hh-thick);
     c.fillRect(x+ww*.5,top+thick,thick,hh-thick);
     c.fillRect(x-ww*.5+thick,top,ww-thick,thick);
     c.fillRect(x-ww*.5+thick,top+hh,ww-thick,thick)
    }
   }else{
    c.globalAlpha=alpha*(p.n2>.73?ease((u-.81)/.12):1);c.fillRect(x,y,unit*(1.35+p.n3),unit*(1.06+p.n))
   }
   // Lift and rotate progressively finer motes away from their parent.
   const spread=unit*(1.9+z*(8+21*p.n3)),drift=p.n*TAU+z*(2.7+3.1*p.n2);
   const a=spread*sin(drift),b=spread*cos(drift);
   c.globalAlpha=alpha*(.74+.23*sin(z*17+p.n*TAU));
   c.fillRect(x+a,y-b,unit*1.34,unit*1.66);
   c.fillRect(x-.47*b,y-.61*a,unit*1.47,unit*1.21);
   if(p.bright>.33){
    c.fillRect(x-a*.8,y+b*.7,unit,unit);
    c.fillRect(x+b*1.5,y+a*.96-z*13,unit,unit*1.46)
   }
   if(z<.18&&p.n>.46){
    const streak=.19*(1-z/.18);
    c.moveTo(x-p.vx*streak,y-p.vy*streak);c.lineTo(x,y)
   }
  }
  c.lineWidth=unit*.9;c.strokeStyle='#ebd9ff';c.globalAlpha=.54*fade;c.stroke();
  c.restore()
 }
 // Perspective projection of nested, independently turning crystal cubes.
 // Keep near and far edges separate so light passes behind the glass.
 function crystal(c,x,y,size,time,alpha,still=false){
  if(alpha<.005||size<.1)return;
  const angle=still?.72:.48+time*1.72,tilt=still?.51:.50+.11*sin(time*3.4);
  const project=(X,Y,Z,a)=>{
   const u=X*cos(a)+Z*sin(a),k=Z*cos(a)-X*sin(a);
   const v=Y*cos(tilt)-k*sin(tilt),z=Y*sin(tilt)+k*cos(tilt),persp=8/(8-z);
   return [u*persp*size,v*persp*size,z]
  };
  c.save();c.translate(x,y);c.lineJoin='round';c.lineCap='round';
  const faces=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,4,6,2],[1,5,7,3]];
  function glass(radius,a,inner=false){
   const vertices=Array.from({length:8},(_,i)=>project(i&1?radius:-radius,i&2?radius:-radius,i&4?radius:-radius,a));
   const polys=faces.map((f,i)=>{const pts=f.map(k=>vertices[k]);return {pts,i,z:pts.reduce((n,p)=>n+p[2],0)/4}}).sort((q,r)=>q.z-r.z);
   const face=({pts,i,z})=>{
    const [X,Y]=pts[0],[U,V]=pts[2];
    const tint=i===2?'#efe4ff':i>3?'#845dff':'#c6a2ff',front=z>0;
    path(c,pts);
    c.globalAlpha=alpha*(inner?.95:front?.51:.21);
    c.fillStyle=ramp(c,X,Y,U,V,[[0,inner?'#fffaff':tint],[.35,inner?tint:'#5836b4a0'],[.72,inner?'#957aff':'#9961ff22'],[1,inner?'#8247ff':tint]]);c.fill();
    c.globalAlpha=alpha*(inner?.88:front?.87:.32);
    c.strokeStyle=ramp(c,X,Y,U,V,[[0,'#8359f7'],[.54,'#f4eeff'],[1,'#9a72ff']]);c.lineWidth=max(.72,size*(inner?.037:.043));c.stroke()
   };
   if(inner){polys.forEach(face);return}
   polys.filter(v=>v.z<=0).forEach(face);
   c.globalCompositeOperation='lighter';shine(c,aura,0,0,size*2.72,size*2.72,alpha*.93);c.globalCompositeOperation='source-over';
   glass(radius*.51,-a*1.39,true);
   polys.filter(v=>v.z>0).forEach(face);
   for(let i=0;i<8;i++){
    const [u,v,z]=vertices[i];if(z<-.12)continue;
    c.strokeStyle='#f6f2ff';c.lineWidth=max(1.1,size*.086);c.globalAlpha=alpha;
    c.beginPath();
    for(const mask of [1,2,4]){
     const [u1,v1]=vertices[i^mask];c.moveTo(u,v);c.lineTo(mix(u,u1,.15),mix(v,v1,.15))
    }
    c.stroke();
    shine(c,star,u,v,size*.55,size*.55,alpha*clamp(.30+z*.31))
   }
  }
  glass(1,angle);c.restore()
 }
 function loading(c,w,h,t,reduced=false){
  black(c,w,h);
  if(t>=LOADING)return;
  const compact=h<510,unit=max(.64,min(1.32,w/570+.26,h/720));
  const u=reduced?.85:t,enter=reduced?1:ease(t/.38),exit=reduced?0:ease((t-1.67)/.30);
  const a=(1-exit)*(reduced?1:ease(t/.16)),breathe=.5+.5*sin(u*TAU*1.38-.65);
  const x=w*.5,baseline=h-max(30,min(79,h*.094)),y=baseline-unit*(compact?65:71)-2.4*unit*sin(u*6);
  const d=unit*(17.5+breathe)*enter*(1-exit);
  c.save();c.direction='ltr';c.globalCompositeOperation='lighter';
  shine(c,aura,x,y,unit*126,unit*89,a*(.32+breathe*.11));
  const ring=unit*(61+3*sin(u*6))*enter*(1-exit);
  function orbit(front){
   for(let lane=0;lane<2;lane++){
    const phi=(lane?-.24:.23)+.07*sin(2*u),R=ring*(lane?.87:1.08);
    c.save();c.translate(x,y);c.rotate(phi);c.lineWidth=max(.7,unit*.89);
    for(let j=0;j<34;j++){
     const k=(front?0:PI)+PI*j/34,v=k+PI/34;
     const aa=(lane?1:-1)*u*5.8+lane*2.4;
     const edge=(.5+.5*cos(aa-k))**6;
     c.beginPath();c.moveTo(cos(k)*R,sin(k)*R*.24);c.lineTo(cos(v)*R,sin(v)*R*.24);
     c.strokeStyle=lane?'#b173ff':'#c9bcff';
     c.globalAlpha=a*((front?.18:.08)+edge*.63);c.stroke()
    }
    const phase=(lane?1:-1)*u*5.8+lane*2.4;
    if((sin(phase)>=0)===front)shine(c,star,R*cos(phase),R*.24*sin(phase),unit*17,unit*10,a);
    c.restore()
   }
  }
  orbit(false);
  if(!reduced)for(let i=0;i<68;i++){
   const k=(hash(i,89)+u*.85)%1,theta=(i*2.4+k*3.4+u*.66);
   const rad=unit*(32+127*k*k)*(1-exit),xx=x+cos(theta)*rad,yy=y+sin(theta)*rad*.34-k*k*unit*(23+94*hash(i,61));
   const alpha=a*(.15+.73*hash(i,76))*sin(k*PI);
   if(i%4===0)bit(c,i%3?0:1,xx,yy,(7+hash(i,59)*6)*unit,6,alpha);
   else{c.globalAlpha=alpha;c.fillStyle=i%3?'#935dff':'#eddcff';c.fillRect(xx,yy,1.32*unit,1.32*unit)}
  }
  c.globalCompositeOperation='source-over';crystal(c,x,y,d,u,a,reduced);
  c.globalCompositeOperation='lighter';orbit(true);
  shine(c,star,x,y,unit*140,unit*2.7,a*(.37+.25*breathe));
  if(!reduced){
   const flash=exp(-(((t-1.836)/.088)**2))+.58*exp(-(((t-.26)/.116)**2));
   shine(c,star,x,y,unit*210,unit*9,flash*a*1.35);
   shine(c,star,x,y,unit*34,unit*33,flash*a*1.5)
  }
  const fs=compact?15:max(17,unit*21),spacing=fs*.155,delta=fs*.44;
  const word='Loading',letters=[...word],dots=reduced?3:1+floor(u/.3125)%3;
  c.font='600 '+fs+'px "Segoe UI", "Helvetica Neue", "Liberation Sans", Arial, sans-serif';c.textAlign='left';c.textBaseline='middle';
  const sizes=letters.map(ch=>c.measureText(ch).width),length=sizes.reduce((sum,v)=>sum+v+spacing,0)+3*delta;
  const bright=a*(.52+.47*breathe),dy=baseline+fs*.25;
  let cursor=x-length*.5;
  c.globalCompositeOperation='source-over';
  for(let i=0;i<letters.length;i++){
   const level=reduced?1:ease((t-.019*i)/.15);
   c.globalAlpha=level*bright;c.fillStyle='#f3f1ff';
   c.fillText(letters[i],cursor,baseline+fs*(1-level)*.38);cursor+=sizes[i]+spacing
  }
  // Independent right-side dots keep the word fixed under RTL page layouts.
  for(let i=0;i<dots;i++){
   const px=cursor+delta*(i+.45);
   c.globalAlpha=a*(i===dots-1?1:.72);c.fillStyle=i===dots-1?'#e7d7ff':'#bb8aff';
   c.beginPath();c.arc(px,dy,fs*.088,0,TAU);c.fill();
   shine(c,aura,px,dy,fs*.44,fs*.44,a*.54)
  }
  c.restore()
 }
 function black(c,w,h){c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);c.restore()}
 function reset(){lastImage=null;source=null;parts=[];remaining=0}
 return {approach,filmHeight,progress,captureContact,contact,captureDust,dust,loading,black,reset,stats:()=>({particles:parts.length,remaining})};
}
// Original sound design. Three deliberately distinct stereo layers are
// unlocked on Continue and generated in short slices while the music plays.
function createSound(enabled=true){
 const AC=window.AudioContext||window.webkitAudioContext;let ctx,master,limiter,buffers={},nodes=new Set(),generation=0,dead=false;
 const lengths={approach:1.04,hit:1.15,dust:2.55};
 function* make(kind){
  const rate=ctx.sampleRate,duration=lengths[kind],b=ctx.createBuffer(2,ceil(rate*duration),rate);
  for(let ch=0;ch<2;ch++){
   const d=b.getChannelData(ch);let seed=ch*193+kind.length*311+17,lp=0,slow=0,peak=0;
   for(let i=0;i<d.length;i++){
    if(i>0&&i%4096===0)yield;
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)|0;const n=(seed>>>0)/2147483648-1;lp=.84*lp+.16*n;slow=.995*slow+.005*n;let v=0;
    if(kind==='approach'){
     const p=clamp(t/duration),env=sin(PI*p)**.85;
     v=env*(.11*sin(TAU*(44*t+18*t*t))+.05*sin(TAU*(124*t+55*t*t+ch*.08))+.12*lp+.035*(n-lp));
    }else if(kind==='hit'){
     const attack=min(1,t/.004),sub=sin(TAU*(39*t+110*(1-exp(-13*t))/13))*exp(-7.3*t),
     body=sin(TAU*(114*t+230*(1-exp(-23*t))/23))*exp(-11*t),metal=(sin(TAU*733*t+ch*.18)+.58*sin(TAU*1163*t+ch*.48)+.22*sin(TAU*2341*t))*exp(-13.5*t);
     const resonance=(sin(TAU*587.33*t)+.62*sin(TAU*880*t+ch*.37)+.36*sin(TAU*1174.66*t+ch*.53))*exp(-4.4*t);
     const echo=max(0,t-.11-.04*ch),shards=sin(TAU*(2400*echo-1650*echo*echo))*min(1,echo*170)*exp(-24*echo);
     v=attack*(.48*sub+.20*body+.11*metal+.31*(n-lp)*exp(-32*t)+.20*lp*exp(-7*t)+.056*resonance+.055*shards);
    }else{
     const u=clamp(t/duration),env=min(1,t/.09)*(1-u)**1.8,pulse=.35+.65*abs(sin(t*97+ch*.73)*sin(t*43+1.4));
     v=env*(.11*(n-lp)*pulse+.24*lp+.12*slow+.095*sin(TAU*(72*t-8*t*t))*exp(-2.2*t)+.024*sin(TAU*(840*t-95*t*t)+ch*.9)*pulse);
    }
    v*=min(1,(duration-t)*48);d[i]=v;peak=max(peak,abs(v));
   }
   const target=kind==='hit'?.87:kind==='dust'?.52:.37,gain=peak?target/peak:1;for(let i=0;i<d.length;i++)d[i]*=gain;
  }
  return b;
 }
 let timer=0;
 const jobs=new Map();
 function build(kind,immediate=false){
  if(buffers[kind]||!lengths[kind])return;
  if(!jobs.has(kind))jobs.set(kind,make(kind));
  const work=jobs.get(kind);
  let result;
  do{result=work.next()}while(immediate&&!result.done);
  if(result.done){buffers[kind]=result.value;jobs.delete(kind)}
 }
 function prepare(){
  timer=0;if(dead||!ctx)return;
  const start=performance.now();
  do{
   const kind=Object.keys(lengths).find(key=>!buffers[key]);
   if(!kind)return;
   try{build(kind)}catch{return}
  }while(performance.now()-start<2);
  timer=setTimeout(prepare,18)
 }
 function prime(){
  if(!enabled||dead||!AC)return false;
  try{if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.78;limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=9;limiter.ratio.value=5;limiter.attack.value=.004;limiter.release.value=.19;master.connect(limiter);limiter.connect(ctx.destination);timer=setTimeout(prepare,24)}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}
 }
 function play(kind){
  if(!enabled||dead||!prime())return;
  try{build(kind,true)}catch{return}
  if(!buffers[kind])return;const ticket=generation;
  function go(){if(dead||!enabled||ticket!==generation||ctx.state!=='running')return;const node=ctx.createBufferSource();node.buffer=buffers[kind];node.connect(master);nodes.add(node);node.onended=()=>{nodes.delete(node);try{node.disconnect()}catch{}};node.start(ctx.currentTime+.006)}
  if(ctx.state==='running')go();else ctx.resume().then(go).catch(()=>{});
 }
 function reset(){generation++;for(const n of nodes){try{n.stop();n.disconnect()}catch{}}nodes.clear()}
 function setSound(v){enabled=v;if(v)prime();if(master&&ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(v?.78:0,ctx.currentTime,.018)}}
 function visibility(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled)ctx.resume().catch(()=>{})}
 function diagnostics(){return Object.fromEntries(Object.entries(buffers).map(([k,b])=>{let peak=0,sum=0,n=0;for(let ch=0;ch<2;ch++)for(const x of b.getChannelData(ch)){peak=max(peak,abs(x));sum+=x*x;n++}return [k,{peak,rms:Math.sqrt(sum/n),duration:b.duration}]}))}
 return {prime,play,reset,setSound,visibility,diagnostics,destroy(){reset();dead=true;clearTimeout(timer);jobs.clear();buffers={};ctx?.close().catch(()=>{})}};
}
window.FarlandVioletFinale={create,createSound,HIT,CONTACT,DISSOLVE,LOADING};
})();
