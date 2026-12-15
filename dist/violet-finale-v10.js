/* Farland Violet V11 — binary console, charged contact and a travelling wave of luminous ash. */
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
 function drawAgent(c,x,y,s,t,done,still){
  const cycle=still?0:t,look=done?0:1.55*sin(cycle*3.1),lid=done?1:1-ease((cos(cycle*2.7+.3)-.952)/.048);
  c.save();c.translate(x,y);c.scale(s/48,s/48);
  c.lineJoin='round';c.lineCap='round';
  function rect(x,y,w,h,r,fill,edge){
   c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
   c.fillStyle=fill;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=1.2;c.stroke()}
  }
  rect(-22,16,44,5,2,'#241636','#9c72dd');
  for(let i=0;i<8;i++){
   c.fillStyle=!done&&i===floor(cycle*13)%8?'#fbf8ff':'#8c66c4';c.fillRect(-18+i*4.6,17.4,3,1.8);
  }
  c.save();c.translate(0,done?-1.5:sin(cycle*4.4)*1.25);
  c.strokeStyle='#c398ff';c.lineWidth=1.5;c.beginPath();c.moveTo(6,-14);c.lineTo(9,-20);c.stroke();
  c.fillStyle='#efe4ff';c.beginPath();c.arc(9,-20,2.1,0,TAU);c.fill();
  rect(-20,-8,40,13,4,'#684393','#bc8fff');
  const g=c.createLinearGradient(-7,-16,4,10);g.addColorStop(0,'#faf6ff');g.addColorStop(.31,'#d7c3fd');g.addColorStop(.74,'#b495ed');g.addColorStop(1,'#7744d5');
  rect(-17.5,-15,35,25,9,g);
  rect(-15,-12.1,30,18.3,7,'#120d22','#7953ae');
  c.translate(look,0);c.lineWidth=2.8;c.strokeStyle=done?'#d9fff3':'#ecdbff';
  for(let side of [-1,1]){
   const u=side*6.4;c.beginPath();
   if(done){c.moveTo(u-2.7,-2.1);c.quadraticCurveTo(u,-8.6,u+2.7,-2.1)}
   else{c.moveTo(u-1.6*(1-lid),-3.1-lid*2.7);c.lineTo(u+1.6*(1-lid),-3.1+lid*2.7)}
   c.stroke()
  }
  c.restore();
  for(let side of [-1,1]){
   const key=done?1:sin(cycle*24)*side;
   rect(side*10.4-4.1,10.7+key*1.6,8.2,5.3,2.6,'#ebdfff','#ae80f1');
  }
  c.restore()
 }
 function filmHeight(w,h){return h}
 function progress(c,w,h,p,t,reduced=false,opacity=1){
  p=clamp(p);
  const completed=p>=1,stage=min(steps.length-1,floor(p*steps.length)),time=reduced?0:t;
  const compact=h<505,mobile=w<650;
  const W=min(w*(mobile?.895:.808),1152),leftX=(w-W)*.5,rightX=leftX+W;
  const scale=min(1.16,max(.80,w/1270),h/(compact?340:665)),track=compact?15:mobile?21:24*scale;
  const base=h-max(8,min(44,h*(compact?.028:.049))),foot=compact?30:mobile?47:54*scale;
  const y=base-foot-track-4,head=leftX+p*W,header=y-(compact?12:18);
  const alpha=clamp(opacity)*(reduced?1:ease((t+.1)/.32));
  const size=mobile||compact?10:12,unit=compact?8:mobile?9:10.7*scale;
  c.save();c.direction='ltr';c.textBaseline='middle';c.textAlign='left';c.globalAlpha=alpha;
  const fade=c.createLinearGradient(0,header-47,0,h);
  fade.addColorStop(0,'#05020c00');fade.addColorStop(.32,'#06040feb');fade.addColorStop(1,'#040209fa');
  c.fillStyle=fade;c.fillRect(0,header-47,w,h-header+47);
  // Two interlocked brackets form the channel mark.
  const y0=header-1;
  c.lineWidth=1.65;c.lineJoin='round';c.strokeStyle='#cb9eff';c.beginPath();
  for(let d of [-1,1]){
   c.moveTo(leftX+8+3*d,y0-4.6);c.lineTo(leftX+8+7.5*d,y0);c.lineTo(leftX+8+3*d,y0+4.6);
  }
  c.stroke();c.fillStyle='#f8f3ff';c.font=font(size,700);
  c.fillText('FARLAND',leftX+24,header);
  const start=leftX+24+c.measureText('FARLAND').width+10;
  c.fillStyle='#877097';c.fillText('/',start,header);
  c.fillStyle='#d5afff';c.fillText(steps[stage],start+15,header,max(16,rightX-start-76));
  c.textAlign='right';c.font=font(compact?15:mobile?18:22,600);
  c.fillStyle='#f7eeff';c.fillText(floor(p*100)+'%',rightX,header);
  if(W>500){
   // Six milestones, with a bright notch for the current stage.
   const spacing=min(46,W*.047);
   for(let j=0;j<6;j++){
    const x=w*.5+(j-3)*spacing;
    c.fillStyle='#483958';c.fillRect(x,header-1,spacing-6,2);
    c.fillStyle='#d6affe';c.fillRect(x,header-1,(spacing-6)*clamp(p*6-j),2);
    if(j===stage&&!completed){c.fillStyle='#efe4ff';c.fillRect(x,header-2,2,4)}
   }
  }
  const gutter=compact?2:3;
  c.fillStyle='#120e21';c.fillRect(leftX,y,W,track);
  c.strokeStyle='#5e497f';c.lineWidth=1;c.strokeRect(leftX+.5,y+.5,W-1,track-1);
  const fill=c.createLinearGradient(leftX,0,max(leftX+.01,head),0);
  fill.addColorStop(0,'#40238e');fill.addColorStop(.57,'#7230d2');fill.addColorStop(.94,'#9952ee');fill.addColorStop(1,'#de9dff');
  c.fillStyle=fill;c.fillRect(leftX+1,y+1,(W-2)*p,track-2);
  // Code freezes into place behind the playhead. Only the leading bytes
  // are scrambled. All phase labels and particles pause with the song.
  const count=max(1,floor((W-6)/unit)),pitch=(W-6)/count,digit=min(track-2,pitch*1.53);
  for(let j=0;j<count;j++){
   const x=leftX+3+pitch*(j+.5),delta=(head-x)/pitch;
   const near=!reduced&&!completed&&abs(delta)<4;
   const value=near?+(hash(j,floor(t*14),39)>.5):+(stream[j%stream.length]==='1');
   const bright=delta>=0,lo=hash(j,41);
   bit(c,value,x,y+track*.5,digit,bright?4:2,alpha*(bright?.73+.27*lo:.17+.19*lo));
   if(j%8===7){
    c.globalAlpha=alpha;c.fillStyle=bright?'#19053760':'#8a6dac38';
    c.fillRect(x+pitch*.45,y+1,1,track-2);
   }
  }
  c.globalAlpha=alpha;c.fillStyle='#ddadff';c.fillRect(leftX,y,W*p,1);
  c.fillStyle='#bf87ff';c.fillRect(leftX,y+track-1,W*p,1);
  if(p>0){
   const q=completed?.56:.95;
   c.save();c.globalCompositeOperation='lighter';
   shine(c,aura,head,y+track*.5,64,track*1.68,alpha*q);
   shine(c,star,head,y+track*.5,13,track*1.31,alpha*q);
   shine(c,star,head,y,62,3.8,alpha*q);
   if(!completed&&!reduced)for(let i=0;i<24;i++){
    const m=hash(i,8),u=(time*(.8+m)+hash(i,12))%1;
    const px=head-u*(9+43*m),py=y+track*.34+sin(i*4.7)*u*(track*.5+14);
    if(px<leftX||px>rightX||py<header+8)continue;
    if(i%4===0)bit(c,i%3?1:0,px,py,9,7,alpha*(1-u)*.87);
    else{c.globalAlpha=alpha*(1-u);c.fillStyle='#f9ddff';c.fillRect(px,py,1.6,1.5)}
   }
   c.restore();c.globalAlpha=alpha;c.fillStyle='#fff4ff';c.fillRect(min(rightX-1.6,head),y-gutter,1.6,track+gutter*2);
  }
  // The agent types bytes on a rolling fixed-width line beside the keyboard.
  const agent=min(foot*.93,compact?28:mobile?41:49),cy=base-foot*.47;
  c.globalAlpha=alpha;drawAgent(c,leftX+agent*.50,cy,agent,time,completed,reduced);
  const tx=leftX+agent+(compact?9:13),room=rightX-tx;
  const dual=!compact&&W>244,upper=dual?cy-8:cy,lower=dual?cy+9:cy;
  const typed=floor(p*stream.length),fs=mobile||compact?10:max(11,13*scale);
  const monitor=room>546&&!compact?min(132,room*.16):0;
  c.font=font(size);c.textAlign='left';
  if(dual){
   c.fillStyle='#e6d9fc';c.fillText('AGENT_01',tx,upper);
   const cx=tx+c.measureText('AGENT_01').width+10;
   c.fillStyle=completed?'#a1f7e3':'#d098ff';c.beginPath();c.arc(cx,upper-.5,2.2,0,TAU);c.fill();
   c.fillStyle='#bba7db';c.font=font(size-1);c.fillText(completed?'LINKED':'WRITING',cx+9,upper);
  }
  c.font=font(fs,500);c.fillStyle='#c99dff';c.fillText('>',tx,lower);
  const offset=tx+14,advance=c.measureText('0').width;
  const cap=max(1,floor((rightX-offset-monitor-14)/max(1,advance))),bits=stream.slice(max(0,typed-cap),typed);
  c.fillStyle='#d5ccec';c.fillText(bits,offset,lower);
  if(!completed){
   c.globalAlpha=alpha*(reduced?.8:.67+.33*sin(time*11));
   c.fillStyle='#f5cfff';c.fillRect(offset+advance*bits.length+1,lower-fs*.48,max(2,fs*.45),fs*.96)
  }
  if(monitor){
   const bars=floor((monitor-19)/4);
   for(let i=0;i<bars;i++){
    const d=i/(bars-1),k=typed-bars+i,z=hash(k,39);
    const amp=completed?1:2+sin(d*PI)*((stream[k]==='1'?10:4)+z*9);
    c.fillStyle=i===bars-1?'#fff':i%3?'#ac81fc':'#e2cbff';c.globalAlpha=alpha*(.42+.5*d);
    c.fillRect(rightX-(bars-i)*4,cy-amp*.5,2,amp)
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
 // Each circuit traces the space between the actual, animated fingertip anchors.
 // Its rotating normal carries two opposed streams of digits on a braided path.
 function circuit(c,gap,rise,s,t,power){
  const d=hypot(gap,rise);if(d<1||power<.003)return;
  c.save();c.rotate(Math.atan2(rise,gap));c.lineCap='round';
  const span=min(s*.116,d*.81),amp=span*(.89+.15*cos(t*5)),count=45;
  for(let j=0;j<12;j++){
   const phase=t*5.7+(j%2)*PI+(j>>1)*.18,arc=j>=8;
   c.beginPath();c.moveTo(-d,0);
   for(let i=1;i<=count;i++){
    const u=i/count,k=u*TAU,xx=(u*2-1)*d;
    const strand=sin(phase+k*1.35)*(.44+.15*cos(k+phase*2))+.18*sin(phase*1.9-k*1.6);
    const spark=.48*sin(6.7*k-t*14+j)+.48*(hash(i,j,floor(t*23))-.5);
    c.lineTo(xx,amp*sin(PI*u)*(arc?.31*spark:strand))
   }
   c.globalAlpha=power*(arc?.41+.15*sin(t*16+j):.49);
   c.lineWidth=(arc?1.12:.72)*max(.78,s/880);c.strokeStyle=arc?j===9?'#f7faff':'#ae84ff':j%2?'#766fff':'#c667ff';c.stroke()
  }
  shine(c,star,0,0,d*1.4,amp*.42,.47*power);
  for(let n=0;n<2;n++){
   const k=(t*1.53+n*.26)%1,xx=(n?1:-1)*d*(1-2*k);
   const yy=.29*amp*sin(k*PI)*sin(t*5.7+(xx/d+1)*PI*1.35+n*PI);
   shine(c,star,xx,yy,.65*amp,.15*amp,power*sin(k*PI))
  }
  for(let i=0;i<78;i++){
   const q=hash(i,3),v=(q+t*(.74+.23*hash(i,4)))%1,u=i%2?v:1-v,phase=t*5.7+(i%2)*PI;
   const y=amp*sin(u*PI)*(.51*sin(phase+u*TAU*1.35)+.92*(hash(i,30)-.5));
   bit(c,i%2,d*(2*u-1),y,min(14,max(6,s*.015),d*.30),i%4?6:7,power*(.3+.66*q))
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
  if(!tips)tips=[fingertip(left,.56),fingertip(right,.37)];
  const s=min(w,h),portrait=ease((1.29-w/h)/.77),cx=w*.5,cy=enter?h*.46:impactY(h);
  // The last gap closes quickly after a fractional pause under tension.
  const strike=clamp((t-HIT+.18)/.18),after=enter?-1:t-HIT;
  const q=enter?ease((t-1.85)/4.59):.829*ease(t/.83)+.171*strike**2;
  const pre=enter?ease((q-.38)/.58):ease((q-.1)/.60);
  const gap=enter?mix(.55*w,.039*s,q):.32*w*(1-q),rise=min(gap*(.22+.58*portrait)+.024*s*sin(q*PI),h*(.048+.34*portrait));
  const span=min(w*(.626+.214*portrait),h*1.31)*(1-.055*(1-q)),height=span*250/520;
  const angle=.024+.45*portrait+.04*(1-q)+.012*sin(t*3.1)*(enter?1:1-q);
  const charge=a*(.32+.68*pre),pulse=1+.1*sin(t*8.6);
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
   shine(c,aura,0,0,s*.17,s*.15,charge*.66*pulse);
   shine(c,star,0,0,s*.054,s*.054,charge*.94*pulse);
   shine(c,star,0,0,s*.10,s*.0032,charge);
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
 // Store a full-frame plate and one luminance sample per debris cell. Cells
 // are grouped by release time to avoid scanning dormant debris.
 function captureDust(canvas,w,h){
  sw=w;sh=h;lastImage=null;
  const scale=min(1,Math.sqrt(2048000/(w*h)));
  source=copy(canvas,w*scale,h*scale);
  const step=max(8,Math.sqrt(w*h/(min(w,h)<600?3600:6050))),cols=ceil(w/step),rows=ceil(h/step);
  const sample=surface(cols,rows),sc=sample.getContext('2d',{willReadFrequently:true});
  sc.imageSmoothingQuality='medium';sc.drawImage(source,0,0,cols,rows);
  const d=sc.getImageData(0,0,cols,rows).data,cx=w*.5,cy=impactY(h),R=hypot(cx,h-cy),s=min(w,h);
  const bins=Array.from({length:112},()=>[]);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=(j*cols+i)*4,v=(d[k]*.22+d[k+1]*.65+d[k+2]*.13)/255;
   const n=hash(i,j,17),n2=hash(i,j,31),n3=hash(i,j,43);
   if(v<.074&&n<.978)continue;
   const px=w*(i+.22+.56*n)/cols,py=h*(j+.22+.56*n2)/rows;
   const dx=px-cx,dy=py-cy,rad=hypot(dx,dy)/R,angle=Math.atan2(dy,dx);
   const eddy=sin(9*angle+rad*12)+.48*cos(23*angle-rad*14)+.25*sin(47*angle+rad*30);
   const delay=max(0,floor((.81*rad+.04*eddy*rad+.139*n3+.02*sin(j*.7))*100));
   const b=angle+.48*eddy+1.01*(n2-.5),speed=s*(.011+.17*n3*n3+.069*v)*(.12+.88*n);
   const bright=clamp((v-.025)*2.8);
   bins[min(delay,bins.length-1)].push({px,py,n,n2,n3,delay:delay*.01,bright,life:1.09+.66*n+.13*bright,
    vx:cos(b)*speed,vy:sin(b)*speed,lift:s*(.061+.21*n),digit:hash(i,j,5)>.5?1:0,
    size:max(7,min(20,step*(.71+.93*n))),tone:bright>.72?4:n>.83?7:n2>.82?3:6})
  }
  parts=bins.flat();remaining=parts.length;return remaining
 }
 function dust(c,w,h,t){
  if((!source&&t<1.17)||t>=DISSOLVE){remaining=0;black(c,w,h);return}
  let count=parts.length-remaining;
  while(count<parts.length&&parts[count].delay<=t)count++;
  remaining=parts.length-count;
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
  c.scale(w/sw,h/sh);
  const s=min(sw,sh),fade=1-ease((t-(DISSOLVE-.61))/.61),unit=max(.78,s/850);
  const cx=sw*.5,cy=impactY(sh);
  if(t<1.17){
   c.drawImage(source,0,0,sw,sh);
   const R=hypot(cx,sh-cy),r=max(.1,R*t/.81),width=R*.23;
   const shade=c.createRadialGradient(cx,cy,max(0,r-width),cx,cy,r);
   shade.addColorStop(0,'#000');shade.addColorStop(.33,'#000000f2');shade.addColorStop(.64,'#090212b0');shade.addColorStop(.83,'#2d09563d');shade.addColorStop(1,'#290d5900');
   c.globalAlpha=ease(t/.18);c.fillStyle=shade;c.fillRect(0,0,sw,sh);c.globalAlpha=1
  }else if(source)source=null;
  if(t<.61){
   const tail=(1-t/.61)**2;
   shine(c,star,cx,cy,s*.49,s*.005,tail*.44);
   shine(c,aura,cx,cy,s*.44,s*.28,tail*.34)
  }
  // Diffuse bloom follows the luminous ash with a much shorter life.
  if(t<1.86){
   const f=ease(t/.31)*(1-ease((t-.52)/1.34));
   for(let j=0;j<12;j++){
    const u=j/11-.5,rx=sw*(.12+.053*sin(j+2*t)),ry=s*(.10+.072*t);
    const x=cx+sw*u*(.68+.46*t),y=cy+.12*s*sin(j*2.39+t*2)+u*s*.13-t*t*s*.078;
    shine(c,aura,x,y,rx,ry,f*(.06+.088*hash(j,65)))
   }
  }
  c.fillStyle='#d9b3ff';
  for(let i=0;i<count;i++){
   const p=parts[i],z=t-p.delay,u=z/p.life;
   if(u>=1)continue;
   // Outward impulse gives way to buoyancy. Slow billows carry fine dust
   // farther than the larger digits, and no point is pulled to the origin.
   const travel=1-exp(-z*3.65),lift=z*(.28+.57*u),wind=sin(5*z+11*p.py/sh+p.n2)*u;
   const x=p.px+p.vx*travel+s*.073*wind,y=p.py+p.vy*travel-p.lift*lift+s*.024*u*sin(8*z+17*p.px/sw);
   if(x<-28||x>sw+28||y<-28||y>sh+28)continue;
   const flash=clamp(1-z*5)**2,level=.22+.94*p.bright+.21*p.n3;
   const alpha=level*(1-u*u)*fade+.38*flash,sz=p.size*(1-.39*u);
   if(p.n3>.958){
    const glow=s*(.006+.011*p.n+.006*flash);
    shine(c,star,x,y,glow,glow,alpha*(.62+.23*flash))
   }
   if(p.n2>.53||p.bright>.92)bit(c,p.digit,x,y,sz,flash>.45?4:p.tone,alpha);
   else{
    c.globalAlpha=clamp(alpha);c.fillRect(x,y,unit*(1.3+p.n3),unit*(.85+p.n))
   }
   if(p.n2>.89){
    const spread=1+u*5.4,drift=p.n*4.9+z*2.7;
    c.globalAlpha=clamp(alpha*(.72+.28*sin(z*18+p.n*TAU)));
    c.fillRect(x+sz*spread*sin(drift),y-sz*spread*(.94+.72*cos(drift)),unit,unit)
   }
  }
  c.restore()
 }
 function loading(c,w,h,t,reduced=false){
  c.save();c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);
  const dots=reduced?3:1+floor(max(0,t)/.42)%3,font=max(16,min(25,w*.027));
  c.direction='ltr';c.textAlign='left';c.textBaseline='middle';c.font='500 '+font+'px '+faceFont;
  c.fillStyle='#ece8f1';c.globalAlpha=(reduced?.86:.40+.57*(.5+.5*cos(t*TAU/1.05)))*(1-ease((t-1.76)/.24));
  const y=h-max(26,min(62,h*.076)),base=c.measureText('Loading').width,dw=c.measureText('...').width,x=(w-base-dw)*.5;
  c.fillText('Loading',x,y);
  // Separate LTR draw calls prevent Arabic/Persian inherited bidi from
  // reordering neutral punctuation in front of the English word.
  for(let i=0;i<dots;i++)c.fillText('.',x+base+c.measureText('.').width*i,y);
  c.restore();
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
