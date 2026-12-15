// The last pulse of the cabin terminal. Every effect is sampled from local
// scene time, so jumping to a frame or rotating the phone preserves the shot.
const {PI,sin,cos,min,max,abs,floor,exp} = Math, turn = 2*PI;
const clamp=n=>min(1,max(0,n)),mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function dice(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function surface(w,h,read=false){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 return a.getContext('2d',{willReadFrequently:read});
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function stroke(c,col,w,...p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function poly(c,col,...p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fillStyle=col;c.fill()
}
function ramp(c,y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function halo(c,col,x,y,w,h=w){
 c.save();c.translate(x,y);c.scale(max(.01,w),max(.01,h));
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 fill(c,g,-1,-1,2,2);c.restore()
}
function print(c,col,str,x,y,s){
 c.font='bold '+s+'px monospace';c.fillStyle=col;c.fillText(str,x,y)
}

// A small advected heat field drives both the silhouette and the printed
// characters inside it. Paint the glyphs from the atlas in one image upload.
function hearth(){
 const chars='.,:|/!1*0+#%08X@',cw=7,ch=10,nx=98,ny=73,W=cw*nx,H=ch*ny;
 const font=surface(chars.length*cw,ch,true),plate=surface(W,H,true);
 font.fillStyle='white';font.font='bold 10px monospace';font.textAlign='center';
 for(let i=0;i<chars.length;i++)font.fillText(chars[i],i*cw+cw*.5,ch-2);
 const atlas=font.getImageData(0,0,chars.length*cw,ch).data,r=dice(141);
 const offsets=[];
 for(let i=0;i<chars.length;++i){
  const bits=[];
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
   const a=atlas[(x+i*cw+y*cw*chars.length)*4+3];
   if(a>78)bits.push(y*W+x)
  }
  offsets.push(bits)
 }
 const frame=plate.createImageData(W,H),pixels=new Uint32Array(frame.data.buffer);
 const heat=new Float32Array(nx*ny),noise=new Float32Array(128*128);
 for(let i=0;i<noise.length;i++)noise[i]=r()-.5;
 const palette=new Uint32Array(256),ink=new Uint32Array(256);
 const color=(v,a)=>(floor(255*a)<<24)|(floor(255*clamp((v-.58)*2.15))<<16)|
  (floor(249*clamp((v-.16)*1.57))<<8)|floor(255*clamp(.50+v*1.8));
 for(let i=0;i<256;i++){
  const t=i/255;
  palette[i]=color(t*.91,clamp(t*2.04));
  ink[i]=color(t*1.27+.18,clamp(.17+t*4))
 }
 function grain(x,y){
  const u=floor(x),v=floor(y),a=u&127,b=(u+1)&127,m=(v&127)*128,n=((v+1)&127)*128;
  return mix(mix(noise[m+a],noise[m+b],x-u),mix(noise[n+a],noise[n+b],x-u),y-v)
 }
 return (t,sources)=>{
  heat.fill(0);pixels.fill(0);
  for(const [x,y,wide,high] of sources){
   if(high<3||wide<2)continue;
   const base=(y+H-12)/ch,mid=(x+W/2)/cw,hh=high/ch,ww=wide/cw;
   const lo=max(0,floor(mid-ww*1.32-4)),hi=min(nx,mid+ww*1.65+8);
   const a=max(0,floor(base-hh*1.24)),b=min(ny,base+2);
   const offset=(x+y*.427)*.037;
   for(let j=a;j<b;j++){
    const v=(base-j)/hh;
    const wind=(sin(v*7.7-t*3.64+offset)+.5*sin(v*17-t*5.1+offset*3))*min(ww*.24,2.6)*v;
    const center=mid+wind+v*v*min(7,hh*.19);
    for(let i=lo;i<hi;i++){
     const dx=(i-center)/ww,absx=abs(dx);
     if(absx>1.38)continue;
     const clump=grain(i*.265-v*.3,j*.126+t*2.98);
     const tongues=grain(i*.57+clump*.53-v*.5,j*.245+t*6.9);
     const fine=grain(i*.88,j*.57+t*11.2);
     const toe=clamp(.17+(base-j)*.33+fine*.70+clump*.56);
     const raw=(1.13-dx*dx*1.1-abs(v)*1.53+clump*.95+tongues*.69+fine*.38)*toe*clamp(hh*.25);
     if(raw>0){const k=i+nx*j;heat[k]=max(heat[k]+raw*.077,raw+heat[k]*.077)}
    }
   }
  }
  const phase=floor(t*8);
  for(let j=0,k=0;j<ny;j++)for(let i=0;i<nx;i++,k++){
   const h=heat[k];if(h<=0)continue;
   const value=min(255,floor(h*206));
   let at=j*ch*W+i*cw;
   const tint=palette[value],hot=ink[value];
   const mark=min(chars.length-1,floor(h*9+3.01+noise[(k*137+phase)&16383]*6));
   for(let dy=0,z=at;dy<ch;dy++,z+=W)pixels.fill(tint,z,z+cw);
   const bits=offsets[mark];
   for(let a=0;a<bits.length;a++)pixels[at+bits[a]]=hot;
  }
  plate.putImageData(frame,0,0);
  return plate.canvas
 }
}

function display(c,t,reduced){
 const fall=ease(.54,.91,t),collapse=ease(.92,1.17,t),after=ease(1.12,1.55,t);
 const pulse=ease(1.11,1.9,t);
 c.save();c.translate(-.5,-.5);
 fill(c,'#162332',-51,-30,102,60);fill(c,'#000312',-49,-28,98,56);
 const bezel=ramp(c,-27,54,'#07121a','#172226','#070e16');
 fill(c,bezel,-47,-25,94,50);
 for(let j=0;j<29;j++)fill(c,'#00091485',-46,j*1.67-24,92,.41);
 c.save();c.beginPath();c.rect(-46.5,-24.5,93,49);c.clip();
 if(collapse<1){
  const r=dice(654),x=1-collapse, y=1-fall*.98;
  c.save();c.scale(x,y);
  fill(c,'#0b0409',-47,-25,94,50);
  c.font='bold 2.7px monospace';
  for(let i=0;i<18;i++){
   const u=(sin(t*14+i*5.2)+1)*.5;
   c.fillStyle=i%3?'#9d2e3b':'#d04948';
   for(let j=0;j<6;j++){
    let s='';for(let k=0;k<9;++k)s+=r()<.5?'0':'1';
    c.globalAlpha=.15+r()*.62;
    c.fillText(s,-48+(j*16)+(reduced?0:u*1.4),-22+i*2.7)
   }
  }
  c.globalAlpha=1;
  for(let i=0;i<4;i++)fill(c,'#ff958f2d',-47,(i*17+t*32)%50-25,94,.2+i*.2);
  halo(c,'#f015216a',0,0,40,21);fill(c,'#f8686949',-45,-.25,90,.5);
  c.restore()
 }
 const spark=1-ease(1.16,1.37,t);
 c.globalAlpha=fall*spark;
 const len=max(.7,46*(1-collapse));
 halo(c,'#58d8ffda',0,0,len*1.5+2,7);
 fill(c,'#ecffff',-len,-.36,2*len,.72);
 c.globalAlpha=1;poly(c,'#ccefff12',-48,-26,18,-26,-29,25,-48,25);
 if(t>1.12){
  halo(c,'#ff370047',0,0,31*pulse,22*pulse);
  halo(c,'#ff8015e7',0,0,9*pulse,8*pulse)
 }
 c.restore();
 c.globalAlpha=1-after;
 fill(c,'#76dce0',33.4,30,11,2);halo(c,'#96eaff83',39,31,13,5);
 c.globalAlpha=1;fill(c,'#172432',-55,28,17,4);
 print(c,'#a7bea5','F R L',-53,30.9,2.6);
 c.restore()
}
function broken(c,t,reduced){
 const born=ease(1.20,1.92,t),dt=max(0,t-1.90),r=dice(81),arc=dice(32+(reduced?0:floor(t*15)));
 c.save();
 for(let i=0;i<19;i++){
  const a=i*turn/19+r()*.27,p=[0,0],q=[0,0],l=(28+38*r())*born;
  for(let j=1;j<=9;j++){
   const ang=a+(r()-.5)*.35,d=j/9*l;
   p.push(cos(ang)*d,sin(ang)*d*.62);
   q.push(p[j*2]+(arc()-.5)*3.6,p[j*2+1]+(arc()-.5)*3.6)
  }
  stroke(c,'#0b0916',1.16,...p);
  stroke(c,i%2?'#ffc99674':'#b4fdff98',.29,...p);
  if(i%3===1&&dt<.57){
   c.globalAlpha=(1-ease(.042,.55,dt))*born;
   stroke(c,'#407dff40',3,...q);stroke(c,'#c0feff',.39,...q);
   c.globalAlpha=1
  }
 }
 if(dt>0){
  const radius=18+min(20,dt*91);
  c.beginPath();
  for(let j=0;j<36;j++){
   const a=j*turn/36;
   c.lineTo(cos(a)*radius*(.66+r()*.55),sin(a)*radius*(.4+r()*.2))
  }
  c.closePath();c.fillStyle='#090412';c.fill();
  c.lineWidth=1.2;c.strokeStyle='#ff6c35';c.stroke();
  for(let j=0;j<90;j++){
   const x=(r()-.5)*116,y=(r()-.5)*70;
   if(abs(x)<38&&abs(y)<22)continue;
   fill(c,'#130616a9',x,y,1+r()*7,1.5+r()*4)
  }
 }
 c.restore()
}
function shatter(c,dt,reduced){
 const r=dice(904),k=reduced?.5:1;
 c.save();
 for(let i=0;i<145;i++){
  const a=r()*turn,v=64+r()**2*490,x=cos(a),y=sin(a),start=r()*.095;
  const u=max(0,dt-start),d=k*(7+v*(u-.24*u*u));
  const X=x*d,Y=y*d*.64-25*u+u*u*(38+v*.24);
  const spin=r()*turn+u*(r()-.5)*31;
  const s=(.21+r()**3*2.25)*(1+u*.58);
  if(u<=0||u>1.22)continue;
  c.globalAlpha=1-ease(.65,1.22,u);
  if(i%3){
   stroke(c,i%5?'#ffbd55':'#fff8b7',s*.3,X,Y,X-x*v*.048,Y-y*v*.029);
   fill(c,'#fff2d0',X,Y,s,s);
   if(i%7===2)print(c,'#fae5bf',i%2?'0':'1',X,Y,4.5)
  }else{
   c.save();c.translate(X,Y);c.rotate(spin);c.scale(s,s);
   poly(c,i%2?'#2a1e25':'#3e4248',-3,-6,1.4,-1,2,4,-1.3,2);
   poly(c,i%2?'#fec667':'#cde7ff',-3,-6,2,4,.3,1.3);
   stroke(c,'#ff6826',.39,-3,-6,-1.3,2,2,4);c.restore()
  }
 }
 c.restore()
}
function smoke(){
 const a=surface(136,136,true),r=dice(121);
 for(let i=0;i<66;i++){
  const theta=r()*turn,d=r()*33;
  halo(a,i%4?'#1e141958':'#55445344',68+cos(theta)*d,68+sin(theta)*d,16+r()*18)
 }
 for(let i=0;i<160;i++){
  const theta=r()*turn,d=r()*48;
  fill(a,'#24171f72',68+cos(theta)*d,68+sin(theta)*d,3,4)
 }
 return a.canvas
}
function pine(c,r,x,y,h,tint,ink,lift){
 c.save();c.translate(x,y);
 c.scale(h/334,h/334);
 poly(c,'#060414',-9,0,-3,-275,3,-268,8,0);
 c.font='bold 9px monospace';c.fillStyle=ink;
 for(let j=0;j<11;++j){
  const d=(10-j)/10,y=-330+d*221,w=19+64*d;
  for(let k of [-1,1]){
   poly(c,tint,0,y,w*.33*k,y+34,w*k,y+69+r()*19,w*.38*k,y+71,0,y+94);
   c.fillStyle=ink;
   for(let n=0;n<9;n++){
    const f=r(),x=(.35+f*.62)*w*k;
    const dy=y+30+f*47+r()*12;
    if(lift||n%3===0)c.fillText(k===1?'\\':'/',x,dy);
    else c.fillRect(x,dy,2,5);
    if(lift&&(x*k>61||r()<.3)){
     c.fillStyle=lift;c.fillText('!1^.'[n%4],x,dy-2);c.fillStyle=ink
    }
   }
  }
 }
 c.restore()
}
function* backdrop(){
 const bg=surface(1728,874,true),r=dice(991);
 // Flush each slice on deferred-rendering canvases before yielding.
 const flush=()=>{bg.getImageData(0,0,1,1)};
 bg.translate(680,605);
 fill(bg,ramp(bg,-605,610,'#0b0920','#24193c','#49405e','#171629'),-680,-605,1728,874);
 for(let i=0;i<447;i++)fill(bg,'#d7d4ff5f',r()*1728-680,r()*380-604,1.8,1.8);
 yield;
 for(let j=0;j<3;j++){
  for(let i=0;i<25;i++){
   const x=-680+i*72+r()*42,y=-130+j*58+r()*42;
   const h=166+r()*190+j*45;
   pine(bg,r,x,y,h,['#211f37','#131325','#0b0b1a'][j],['#3a3a5d70','#34365a7d','#252b4f99'][j])
   if(i%3===2)yield flush();
  }
  halo(bg,j===0?'#7973ad69':'#57488c44',470,-129,620,200)
 }
 fill(bg,ramp(bg,-42,265,'#0e0a1800','#121127','#100d21','#070614'),-680,-52,1728,321);
 // Leading path snakes into a blue fissure beyond the fire.
 bg.beginPath();bg.moveTo(0,6);
 bg.bezierCurveTo(-89,161,131,98,339,45);
 bg.bezierCurveTo(402,22,518,13,550,-31);
 bg.bezierCurveTo(564,-58,561,-81,580,-97);
 bg.bezierCurveTo(564,-50,638,-19,560,9);
 bg.bezierCurveTo(465,41,337,191,74,158);
 bg.bezierCurveTo(-30,151,-103,110,0,6);
 bg.closePath();
 // Mist and gravel soften the dirt edges.
 bg.fillStyle=ramp(bg,-100,295,'#2a224f','#493672','#322659','#242039','#171128');bg.fill();
 for(let j=0;j<4;j++){
  bg.strokeStyle=['#191a358a','#19183591','#18162f90','#13122791'][j];
  bg.lineWidth=42-j*10;bg.stroke()
 }
 yield;
 bg.font='bold 10px monospace';
 for(let i=0;i<8200;i++){
  const x=-677+r()*1724,y=-65+324*r(),a=sin(.034*x-y*.048);
  bg.fillStyle=a>.5?'#887cac4f':a<-.2?'#4e537a52':'#7c9ac635';
  if(i%2===1)bg.fillText('^1%~=:.0/'[i%9],x,y);
  else bg.fillRect(x,y,r()*5,1+r()*3);
  if(i%800===799)yield flush()
 }
 for(let i=0;i<1350;i++){
  const d=r(),x=573*d,y=125-137*d*d-55*d**6;
  const w=9+34*(1-d),dx=(r()-.5)*w*1.8,dy=(r()-.5)*w*1.3;
  bg.fillStyle=i%4===0?'#968db562':'#6f629d57';bg.fillRect(x+dx,y+dy,r()*6+1,r()+1)
 }
 yield;
 for(const x of [-450,-343,310,398,688,806]){
  pine(bg,r,x,23-r()*66,424+r()*260,'#070713','#141937',abs(x)<370?'#67304777':'#4a487080');yield flush()
 }
 halo(bg,'#5d4fdf53',568,-86,300,190);
 for(let i=0;i<375;i++){
  const x=r()*640+32,y=r()**2*141+30-abs(x-265)*.16;
  stroke(bg,'#60597858',.8,x,y,x+r()*11,y-r()*13)
 }
 // Fade to the unlit forest for tall or ultrawide windows.
 fill(bg,ramp(bg,-605,123,'#070414','#07041400'),-680,-605,1728,123);
 fill(bg,ramp(bg,143,126,'#07041400','#070414'),-680,143,1728,126);
 for(const [x,end] of [[-680,-548],[1048,922]]){
  const g=bg.createLinearGradient(x,0,end,0);
  g.addColorStop(0,'#070414');g.addColorStop(1,'#07041400');
  fill(bg,g,x,-605,end-x,874)
 }
 return bg.canvas
}

function embers(c,t,strength){
 c.save();c.font='bold 7px monospace';
 const r=dice(729);
 for(let i=0;i<340;i++){
  const u=(i*.381966+t*(.21+r()*.4))%1;
  const v=r()*326-146,phase=r()*turn;
  const x=v+u*u*(125+90*r())+sin(16*u+phase)*12+sin(u*5.2+t)*29;
  const y=-6-u*(232+461*r())-18*sin(3*u+phase);
  const size=.8+r()*1.4;
  c.globalAlpha=clamp((strength-.2)*2)*sin(PI*u);
  if(i%8===1){
   c.fillStyle=i%3?'#ffbc65':'#fffad9';c.fillText(i%2?'0':'1',x,y)
  }else fill(c,i%4?'#ff7731':'#ffe280',x,y,size,size*1.7)
 }
 c.restore()
}
function trail(c,t,reduced){
 const u=ease(5.22,6.55,t);
 if(!u)return;
 c.save();
 const posts=[[188,113,1.05],[361,68,.81],[485,-8,.53],[547,-47,.34],[568,-78,.25]];
 posts.forEach(([x,y,s],i)=>{
  c.save();c.translate(x,y);c.scale(s,s);
  const on=ease(5.18+i*.38,5.91+i*.38,t);
  const f=reduced?1:1+.07*sin(t*7+i);
  c.globalAlpha=u;
  halo(c,'#050317a4',5,0,27,9);
  fill(c,'#080416',-3,-77,6,83);fill(c,'#605075',-3,-77,1,78);
  stroke(c,'#141327',5,0,-68,13,-84,26,-84);
  stroke(c,'#75668e',1,0,-69,13,-85,26,-85);
  stroke(c,'#140e2b',2,22,-83,22,-68);
  poly(c,'#070818',7,-56,22,-72,37,-56,30,-28,13,-28);
  c.globalAlpha=on;fill(c,'#b591ff',14,-55,16,23);
  halo(c,'#9d63ffda',22,-45,56*f);
  halo(c,'#7036fd96',21,0,58,16);
  fill(c,'#fff6ea',20,-51,5,16);
  stroke(c,'#150d389c',1.8,13,-33,32,-33);stroke(c,'#150d389c',1.8,13,-49,32,-49);
  c.restore()
 });
 c.globalAlpha=ease(6.12,7.55,t);c.font='bold 10px monospace';
 for(let i=0;i<57;i++){
  const d=(i*.2111+(reduced?.37:t*.32))%1;
  const x=134+d*446+sin(i*21)*12;
  const y=122-d*113-d*d*84+cos(i*314)*19-abs(sin(d*13+i*18))*25;
  c.fillStyle=i%4?'#dbaeff':'#fffce7';c.fillText(i%2?'0':'1',x,y)
 }
 c.restore()
}
function ignition(c,dt,reduced){
 if(dt<0)return;
 c.save();
 c.globalCompositeOperation='lighter';
 const fade=1-ease(.015,.51,dt);
 c.globalAlpha=fade*(reduced?.32:.85);
 const radius=7+dt*211;
 halo(c,'#ffa222',0,0,113,103);
 halo(c,'#fffdd6',0,0,66,58);
 halo(c,'#fff3ae',0,0,173,6);
 c.lineWidth=1.85;c.strokeStyle='#fe994a67';c.beginPath();c.arc(0,0,radius,0,turn);c.stroke();
 const r=dice(872);
 for(let i=0;i<41;i++){
  const a=r()*turn,f=(42+61*r())*(.57+dt*5);
  poly(c,'#ffd68859',-4,-4,cos(a)*f,sin(a)*f,5,3)
 }
 c.restore()
}

export function makeFire(canvas,cabin){
 const c=canvas.getContext('2d'),flame=hearth(),puff=smoke();
 const prepare=backdrop();
 let woods;
 function inside(t,w,h,reduced){
  const dt=t-1.9,reverse=ease(.12,1.6,t)*.11+ease(1.83,3.25,t)*.89;
  const scale=min(w/mix(126,347,reverse),h/mix(91,238,reverse));
  const j=reduced?0:ease(-.04,.035,dt)*(1-ease(.03,.66,dt));
  const portrait=1-ease(.55,1,w/h);
  c.save();c.translate(w*.5+sin(t*104)*j*5,h*(.50+(.06-.11*portrait)*reverse)+j*6*cos(t*74));
  c.scale(scale,scale);c.rotate(reduced?0:mix(-.017,.021,reverse)+sin(t*81)*j*.013);
  c.save();c.translate(-125,210);cabin.inside(c,t,true);c.restore();
  fill(c,'#0904153a',-320,-207,640,650);
  fill(c,ramp(c,-207,107,'#070414','#070414f6','#07041400'),-345,-207,690,107);
  fill(c,ramp(c,205,226,'#07041400','#070414ee','#070414'),-345,205,690,226);
  display(c,t,reduced);
  if(t>1.21)broken(c,t,reduced);
  if(dt>=0){
   const strength=ease(0,1.2,dt);
   halo(c,'#f2591870',-6,7,195*strength,148*strength);
   const u=ease(-.02,.42,dt);
   const a=flame(t*1.4,[[0,0,113*u,385*u],[105,7,56*strength,410*strength],[-77,7,53*u,138*u]]);
   c.drawImage(a,-72,-148,144,155);
   halo(c,'#ff3d0073',0,-12,94*u,80*u);
   const r=dice(628);
   for(let j=0;j<149;j++){
    const u=dt*(.52+.79*r())-r()*.55;
    const v=r(),f=r();
    if(u<0||u>1)continue;
    const x=(v-.5)*(39+91*u)+sin(f*21+u*4)*u*21+u*u*48;
    const y=12-u*(92+179*f);
    c.globalAlpha=sin(PI*u);
    if(j%11===1)print(c,'#ffe59c',j%2?'0':'1',x,y,2.5);
    else fill(c,j%3?'#ff9343':'#ffdb8a',x,y,.42+v*.36,.55+v*.59)
   }
   c.globalAlpha=1;shatter(c,dt,reduced);
   ignition(c,dt,reduced)
  }
  c.restore();
  if(t<.32)fill(c,'rgba(1,0,5,'+(1-ease(.03,.32,t))+')',0,0,w,h)
 }
 function outside(t,w,h,reduced){

  const r=dice(5),s=t-3.1,d=ease(3.22,4.32,t),f=ease(4.01,5.82,t);
  const pan=ease(6.22,8.55,t);
  const k=min(w/mix(402,597,d),h/mix(455,735,d));
  const scale=k*(reduced?1:1+.042*pan);
  const j=reduced?0:exp(-s*8)*3.2;
  const X=w*.5-464*pan*scale+sin(t*71)*j,Y=h*.70-116*scale*pan+cos(t*64)*j;
  c.save();c.translate(X,Y);c.scale(scale,scale);
  c.drawImage(woods,-680,-605);
  halo(c,'#7d2e21da',23,-238,558,484);
  halo(c,'#ff8e3bba',103,-250,293*d+95,302*d+98);
  for(let i=0;i<39;i++){
   const u=(i*.381966+t*(.17+.086*r()))%1;
   const x=144-263*r()*d+u*u*117+36*sin(6*u+i);
   const y=-168-u*624;
   const size=(84+101*u)*(1+.6*r());
   c.globalAlpha=d*(1-u*.43);
   c.drawImage(puff,x-size*.5,y-size*.5,size,size)
  }
  c.globalAlpha=1;
  cabin.outside(c,t,clamp(ease(4.12,4.35,t)));
  c.save();c.globalCompositeOperation='lighter';
  halo(c,'#ff51196f',139,-94,157+26*sin(13*t),179);
  if(d>0){
   c.globalAlpha=d;
   halo(c,'#ff6d2283',-47,-154,318,256);
   halo(c,'#ff48208a',14,32,388,97);
   for(let side of [-1,1]){
    const x=side*136;
    poly(c,ramp(c,-52,156,'#ff93366a','#ff782a34','#ff793700'),x-28,-52,x+28,-52,x+112*side+68,104,x+112*side-68,104)
   }
  }
  c.restore();
  const start=(a,b)=>ease(a,b,t);
  const src=[
   [137,-55,48,263*start(3.11,3.8)],
   [112,-119,41,151*start(3.32,4.18)],
   [199,-100,34,223*start(3.57,4.25)],
   [6,-18,45,201*start(4.08,4.72)],
   [-137,-51,42,222*start(3.95,4.65)],
   [-135,-185,38,142*start(4.2,5.12)],
   [-53,-156,25,149*start(4.07,4.78)],
   [160,-324,65,279*start(3.57,4.57)],
   [110,-322,87,190*start(3.88,4.68)],
   [38,-314,72,202*start(4,4.96)],
   [-33,-317,73,252*start(4.12,5.18)],
   [-97,-320,69,162*start(4.2,5.41)],
   [-175,-321,82,197*start(4.29,5.61)]
  ];
  for(let i=0;i<13;i++){
   const x=223-i*37;
   src.push([x,-159-x*x*.00025,34,171*(.35+r()*.85)*start(3.67+i*.09,4.51+i*.093)]);
   src.push([x,-4-r()*11,43,174*(.27+r()*.98)*start(4.32+i*.086,5.61+i*.12)]);
   if(i%3===1)src.push([x,-244,42,(59+143*r())*f])
  }
  c.drawImage(flame(t,src),-343,-718);
  c.save();c.globalCompositeOperation='lighter';
  c.globalAlpha=.54+sin(19*t)*.046;
  halo(c,'#ff4a1580',28,-298,380*d,248*d);
  halo(c,'#ff841475',10,-43,264*d,103*d);c.restore();
  c.save();c.translate(138,-96);c.scale(1.68,1.68);
  if(t>=3.4&&t<4.67){shatter(c,t-3.4,reduced);ignition(c,t-3.4,reduced)}
  c.restore();
  embers(c,t,d);trail(c,t,reduced);
  c.restore()
 }
 return function draw(t,reduced=false){
  const w=canvas.width,h=canvas.height;
  c.save();c.setTransform(1,0,0,1,0,0);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';c.direction='ltr';c.textAlign='left';c.textBaseline='alphabetic';
  fill(c,'#070414',0,0,w,h);
  if(t>=8.48){fill(c,'#000000',0,0,w,h);c.restore();return}
  // Prepare scenery in small slices while the terminal is in frame.
  if(!woods){
   do {woods=prepare.next().value} while(t>=3.1&&!woods);
  }
  if(t<3.1)inside(t,w,h,reduced);
  else outside(t,w,h,reduced);
  const focus=c.createRadialGradient(w*.5,h*.48,min(w,h)*.255,w*.5,h*.5,Math.hypot(w,h)*.55);
  focus.addColorStop(0,'#02000a00');focus.addColorStop(.63,'#01000929');focus.addColorStop(1,'#020010c7');
  fill(c,focus,0,0,w,h);
  if(t>7.94){c.globalAlpha=ease(7.94,8.48,t);fill(c,'#000',0,0,w,h)}
  c.restore()
 }
}
