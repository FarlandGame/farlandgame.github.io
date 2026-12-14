/* Farland: original violet ASCII renderer. 30 procedural motifs, reference-paced edit. */
(()=>{'use strict';
const {sin,cos,PI,abs,hypot,min,max,exp,atan2,sqrt}=Math,T=2*PI;
const clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)},bell=x=>exp(-x*x);
function rnd(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const cuts=[[0,'eye'],[.56,'morph'],[.83,'hands'],[1.13,'corruption'],[1.28,'reward'],[1.46,'noise'],[1.72,'black'],[1.98,'type'],[2.24,'molecule'],[2.52,'handScan'],[2.88,'corruption'],[3.12,'core'],[3.48,'figure'],[3.78,'cursor'],[4.06,'type'],[4.34,'windows'],[4.68,'dopamineField'],[5.24,'morph'],[5.54,'singularity'],[5.83,'columns'],[6.04,'black'],[6.21,'formula'],[6.52,'spectrum'],[6.82,'hands'],[7.12,'code'],[7.42,'brain'],[7.72,'wave'],[8.16,'brainSlice'],[8.48,'palm'],[8.77,'profile'],[9.08,'corruption'],[9.39,'ring'],[9.70,'figure'],[10.23,'columns'],[10.52,'singularity'],[10.82,'hands'],[11.12,'eye'],[11.43,'vortex'],[11.74,'morph'],[12.04,'core'],[12.35,'torus'],[12.65,'gears'],[12.95,'handScan'],[13.52,'network'],[13.81,'type'],[14.12,'noise'],[14.43,'hands'],[14.72,'corruption'],[15.03,'type'],[15.32,'brain'],[15.62,'handScan'],[15.93,'palm'],[16.13,'figure'],[16.30,'eyeMolecule'],[16.46,'cursor'],[16.76,'wave'],[17.06,'lattice'],[17.37,'timer'],[17.67,'ring'],[17.97,'eye'],[18.27,'corruption'],[18.58,'spectrum'],[19.15,'figure'],[19.46,'corruption'],[20.10,'core'],[20.40,'singularity'],[20.68,'profile'],[20.98,'morph'],[21.56,'hands'],[21.87,'black'],[22.01,'eye'],[22.47,'end']];
const duration=22.833333;
function shotAt(t){t=((t%duration)+duration)%duration;let i=cuts.length-1;while(i>0&&t<cuts[i][0])i--;let end=cuts[i+1]?.[0]??duration;return {name:cuts[i][1],index:i,t:t-cuts[i][0],life:end-cuts[i][0],time:t}}
// Hand anatomy is shaded before conversion into typographic pixels, not painted as a flat icon.
function handMask(right){
 const a=canvas(720,350),c=a.getContext('2d',{willReadFrequently:true});c.scale(720/520,350/250);
 const p=right?'M-14 80 C46 87 95 81 140 70 C194 58 234 64 278 72 C318 80 350 83 389 83 L472 87 Q498 87 508 96 Q512 104 501 109 Q490 114 468 112 L407 109 L354 110 Q326 110 312 123 Q301 136 299 155 L294 181 Q291 199 279 198 Q265 197 266 179 L269 153 Q261 143 253 159 L241 190 Q235 205 224 202 Q212 199 217 181 L223 150 Q208 138 201 156 L191 177 Q184 191 174 184 Q164 178 170 163 L177 141 C155 131 124 133 102 138 C54 146 24 154 -14 154 Z':'M-14 87 C38 88 86 69 132 56 C173 43 210 45 248 55 C289 66 312 81 348 91 L397 102 C435 110 466 122 490 129 Q509 136 504 146 Q500 153 485 150 L414 135 L351 125 Q329 122 310 117 Q293 112 287 123 L303 143 Q315 159 307 168 Q301 175 290 167 L264 145 Q251 137 247 149 L262 175 Q269 190 257 193 Q247 196 240 182 L224 159 Q212 150 207 159 L212 179 Q216 193 204 196 Q194 198 188 183 L176 161 C160 146 137 142 110 142 C68 145 27 157 -14 164 Z';
 const shape=new Path2D(p);c.save();c.clip(shape);
 let g=c.createLinearGradient(0,42,0,205);[[0,'#ddd'],[.18,'#999'],[.33,'#777'],[.53,'#242424'],[.75,'#454545'],[.92,'#161616'],[1,'#080808']].forEach(([x,col])=>g.addColorStop(x,col));c.fillStyle=g;c.fillRect(-20,0,570,250);
 function glow(x,y,rx,ry,v){c.save();c.translate(x,y);c.scale(rx,ry);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,'+v+')');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 [[55,88,84,38,.22],[132,71,63,29,.45],[185,66,50,27,.56],[239,78,43,23,.66],[281,94,34,19,.49],[343,right?91:109,58,14,.58],[412,right?96:125,47,10,.60],[484,right?100:139,24,8,.70],[292,152,22,32,.39],[244,177,12,24,.29],[200,166,10,20,.25]].forEach(a=>glow(...a));
 c.lineJoin='round';c.lineCap='round';
 const lines=['M-10 108 Q79 90 132 90 T249 111','M0 123 Q83 112 146 116 Q205 118 238 140','M130 67 Q173 57 210 66 Q247 75 274 91','M162 82 Q189 77 218 88 L242 103','M218 103 Q236 110 245 126','M264 115 Q279 124 286 138 Q294 151 308 157','M225 140 Q239 152 247 172','M181 145 Q197 161 201 182','M337 103 Q343 111 340 119','M404 113 Q409 121 404 131'];
 for(let i=0;i<lines.length;i++){c.lineWidth=i<3?2.8:1.6;c.strokeStyle=i%3?'#d4d4d45c':'#11111199';c.stroke(new Path2D(lines[i]));}
 // Small cross-grain, light on knuckles and realistic irregular terminal edge.
 for(let i=0;i<2200;i++){const x=rnd(i,1)*520,y=40+rnd(i,2)*170;c.globalAlpha=.05+rnd(i,3)*.10;c.fillStyle=rnd(i,4)>.58?'#fff':'#000';c.fillRect(x,y,1+rnd(i,5)*4,.65+rnd(i,6));}c.globalAlpha=1;c.restore();
 c.lineWidth=1.1;c.strokeStyle='#dddddd55';c.stroke(shape);return a;
}
function handTexture(right){const src=handMask(right),data=src.getContext('2d').getImageData(0,0,720,350).data,a=canvas(1440,700),c=a.getContext('2d');const chars=' .:;i+01x#%@';c.font='700 8px monospace';c.textBaseline='top';for(let j=0;j<350;j+=3.5)for(let i=0;i<720;i+=3){let x=i|0,y=j|0,k=(y*720+x)*4;if(data[k+3]<60)continue;let r=rnd(x,y,7),v=clamp(data[k]/255*.92+r*.1);if(v<.095)continue;v=v**.55;c.globalAlpha=.48+.52*v;c.fillStyle=r>.94?'#dab6ff':v>.70?'#fff':v>.42?'#e1d8ed':'#aaa1be';c.fillText(chars[max(1,min(11,Math.floor(v*11)))],i*2,j*2)}return a}
function makeHands(){return [handTexture(false),handTexture(true)]}
function create(left,right){
 const raster=canvas(1,1),q=raster.getContext('2d',{alpha:false}),mask=canvas(1,1),m=mask.getContext('2d',{willReadFrequently:true});
 const chars=' .:;i+01x#%@',palette=['#51475f','#7b6a8e','#afa0c2','#d7cce5','#f5efff','#ffffff','#8654b7','#b377f0','#d3a9ff','#f6dcff'];
 const cw=7,ch=10,atlas=canvas(chars.length*cw,palette.length*ch),a=atlas.getContext('2d');a.font='900 10px monospace';a.textBaseline='top';for(let v=0;v<palette.length;v++){a.fillStyle=palette[v];for(let j=1;j<chars.length;j++){a.globalAlpha=.13+.022*j;a.fillRect(j*cw,v*ch+2,cw-1,5);a.globalAlpha=1;a.fillText(chars[j],j*cw+.5,v*ch-.5)}}
 let cols=0,rows=0,prev=-1,maskName='',md=null;
 function setup(w,h){let n=w<600?140:w>1600?244:210,r=max(48,min(112,Math.round(n*h/w*.70)));if(n===cols&&r===rows)return;cols=n;rows=r;raster.width=cols*cw;raster.height=rows*ch;mask.width=cols;mask.height=rows;prev=-1;maskName=''}
 const textShots={reward:'REWARD',dopamineField:'DOPAMINE',formula:'C8H11NO2',code:'CODE',timer:'03:07',end:'CODE / ART'};
 function createMask(name){
  m.clearRect(0,0,cols,rows);m.save();m.scale(cols/240,rows/120);m.fillStyle='#fff';m.strokeStyle='#fff';m.lineJoin='round';
  if(textShots[name]){m.textAlign='center';m.textBaseline='middle';m.font='900 '+(name==='code'?69:name==='timer'?60:name==='formula'?48:44)+'px monospace';m.fillText(textShots[name],120,60,220)}
  else if(name==='cursor'){m.translate(38,0);m.fill(new Path2D('M88 13 L88 102 L104 84 L118 111 L132 104 L115 77 L144 77 Z'));m.globalCompositeOperation='destination-out';m.fill(new Path2D('M94 26 L94 88 L105 74 L123 102 L124 100 L108 71 L133 71 Z'));m.globalCompositeOperation='source-over'}
  else if(name==='type'){m.font='900 27px sans-serif';m.textAlign='left';for(let i=0;i<4;i++){m.globalAlpha=i%2?.54:.92;m.fillText(['次元の信号','未知の世界','コードの記憶','次の接続'][i],(i%2?-10:14),26+i*30,244)}m.globalAlpha=1}
  else if(name==='windows'||name==='network'){
   const boxes=name==='windows'?[[9,8,90,42],[122,30,105,42],[42,73,109,40]]:[[12,13,35,18],[76,13,36,18],[138,13,35,18],[40,50,35,18],[107,50,35,18],[16,85,40,18],[96,85,41,18],[185,11,45,92]];m.lineWidth=.85;
   if(name==='network'){m.strokeStyle='#777';for(let i=0;i<7;i++){const [x,y,w,h]=boxes[i];m.beginPath();m.moveTo(x+w/2,y+h/2);m.lineTo(120,58);m.stroke()}}
   const ls=['const field = signal();','kernel.decode(0x03);','await frame.sync();','return wave.sample();','01210110 // READY'];
   boxes.forEach(([x,y,w,h],i)=>{m.strokeStyle='#a5a5a5';m.strokeRect(x,y,w,h);m.fillStyle='#eee';m.font='5px monospace';m.textBaseline='top';for(let j=0;j<Math.floor((h-4)/8);j++)m.fillText(name==='windows'?ls[(i+j)%ls.length]:j===0?'NODE '+(i+1):'0x'+(i*17+j*7).toString(16),x+3,y+3+j*8,w-5)});
  }else if(name==='profile'){
   const p=new Path2D('M48 120 L47 86 C31 65 33 37 47 21 C64 3 98 0 124 12 C146 23 153 38 151 52 Q157 65 173 74 L167 80 L157 81 L161 87 L154 91 L158 95 Q151 106 133 103 L129 120 Z');m.translate(28,0);m.fill(p);m.globalCompositeOperation='source-atop';let g=m.createLinearGradient(40,0,170,0);g.addColorStop(0,'#222');g.addColorStop(.28,'#888');g.addColorStop(.63,'#e1e1e1');g.addColorStop(.85,'#aaa');g.addColorStop(1,'#454545');m.fillStyle=g;m.fillRect(0,0,240,120);m.globalCompositeOperation='source-over';m.strokeStyle='#333';m.lineWidth=2;for(let p of ['M132 45 Q145 40 153 49','M140 56 Q146 60 154 55','M151 79 L160 80','M148 91 L156 91','M81 61 Q70 74 87 84'])m.stroke(new Path2D(p));
  }else if(name==='palm'){
   m.fill(new Path2D('M91 120 L86 95 Q61 85 48 69 L24 45 Q18 35 27 31 Q36 26 44 36 L70 60 L67 16 Q66 4 77 4 Q87 4 89 17 L94 51 L100 5 Q102 -2 112 1 Q120 3 119 16 L118 52 L130 9 Q134 0 144 6 Q151 10 147 23 L136 56 L157 26 Q165 16 174 24 Q181 31 175 42 L156 77 Q147 92 133 99 L132 120 Z'));m.globalCompositeOperation='source-atop';let g=m.createLinearGradient(55,0,160,120);g.addColorStop(0,'#eee');g.addColorStop(.37,'#696969');g.addColorStop(.68,'#ccc');g.addColorStop(1,'#292929');m.fillStyle=g;m.fillRect(0,0,240,120);m.globalCompositeOperation='source-over';m.strokeStyle='#252525';m.lineWidth=2;for(let p of ['M68 73 Q98 53 141 70','M82 84 Q110 68 135 81','M102 95 Q106 78 124 78','M78 28 L83 43 M109 23 L109 43 M138 24 L133 44'])m.stroke(new Path2D(p));
  }else if(name==='handScan'){let hm=handMask(false);m.translate(64,7);m.rotate(-.16);m.drawImage(hm,0,0,181,94);m.translate(-30,20);m.rotate(.42);m.drawImage(handMask(true),0,0,195,94)}
  m.restore();md=m.getImageData(0,0,cols,rows).data;maskName=name;
 }
 function field(name,x,y,tick,t,r,n,i,j){const rad=hypot(x,y),ang=atan2(y,x),ph=tick/24;let v=0,u=0;
  const wave=sin(x*6.2+y*5.7+sin(y*7-ph)*2+ph*2),cloud=.5+.5*wave;
  if(name==='eye'||name==='eyeMolecule'){
   const yy=y+.015,ex=x-.038*sin(t*4),edge=.49*max(0,1-(abs(x)/.95)**1.57)**.62,rr=hypot(ex*1.72,yy),a=atan2(yy,ex*1.72),outside=abs(yy)>edge;
   v=outside?(.34+.13*sin(y*76+x*5)+.1*cloud)*bell(yy*.65):.02;
   if(abs(x)<.98){v+=.48*bell((abs(yy)-edge)*55);if(!outside&&rr<.42&&rr>.14){const fib=.55+.19*sin(a*79+rr*51)+.18*cos(a*133-rr*42)+.08*sin(a*31);v=max(v,(.32+.67*fib)*ease((rr-.14)/.028)*(1-ease((rr-.38)/.042))+.33*bell((rr-.38)*50));u=rr>.31?.72:.3}if(rr<.14)v=.025;v+=.98*bell((ex+.11)*25)*bell((yy+.13)*33)+.45*bell((ex-.13)*36)*bell((yy-.07)*42)}
   if(name==='eyeMolecule'){let p=molecule(x,y,ph);v=max(v*.5,p[0]);u=max(u,p[1])}else if(outside)u=.35;
  }else if(name==='molecule'){return molecule(x,y,ph)}
  else if(name==='core'){
   const a=ang+ph*.9,rr=rad*(1+.11*cos(a*5)+.05*sin(a*9));let facets=.5+.5*sin(a*6+rad*14+sin(a*3)*2);v=(.09+.38*cloud+.35*facets)*bell(rad*1.55)*(rad<.75?1:.1)+.26*bell((rr-.65)*42)+.16*bell((rr-.49)*20);u=facets>.54?1:.2;
  }else if(name==='morph'||name==='figure'){
   const s=name==='morph'?1:0,dx=x*(1+.08*sin(ph)),dy=y+.09,body=s?bell(dx/(.12+.64*ease((.55-dy)/1.2)))*ease((.78-dy)/.4)*ease((dy+.77)/.3):bell(dx/(.18+.41*ease((dy+.20)/.8)))*ease((.88-dy)/.4)*ease((dy+.83)/.18),head=s?0:bell(dx*5.7)*bell((dy+.58)*6.7),sym=.5+.5*cos(dx*32+dy*21+sin(dx*10-dy*7));v=(.11+.53*cloud+.29*sym)*max(body,head);v+=.28*bell(dx*42)*body;u=cloud>.50?1:.25;if(rnd(j,tick>>1,81)>.9)v*=.32;
  }else if(name==='brain'||name==='brainSlice'){
   const z=min(((x+.25)/.43)**2+((y+.05)/.64)**2,((x-.25)/.43)**2+((y+.05)/.64)**2),fold=.5+.5*sin(x*27+sin(y*21+x*9)*2.6+sin(x*18-y*19)*1.8);if(z<1){v=.23+.57*fold+.16*bell((z-.83)*14);u=fold>.62?.85:.1;}v+=.35*bell((z-1)*23);if(name==='brainSlice'){v=max(v,.8*bell((abs(x)-.10)*29)*bell(y*4));u=.1}else v*=.72+.28*sin(y*55+ph*9);
  }else if(name==='wave'){let z=sin(x*12+y*9+2.7*sin(y*4+ph*2)+ph*2.7);v=.025+.85*bell(z*5.3)*(.57+.43*bell(sin(x*9-y*17)*1.8));u=.60+r*.25}
  else if(name==='vortex'||name==='singularity'){
   const a=ang+2.1/(rad+.11)+ph*.61,arms=.5+.5*cos(a*(name==='vortex'?6:4)),ribs=.52+.48*sin(rad*76-a*1.7);v=(.04+.9*arms**2.0)*(.62+.38*ribs)*exp(-rad*.5);if(rad<.11)v*=.06;if(name==='singularity'){v=.13*v+.76*bell((y-.19*sin(x*8+ph))*12)*(.24+.76*arms)+.42*bell((rad-.28)*30)*arms;v*=.55+.45*cloud}u=arms>.65?.55:.1;
  }else if(name==='torus'||name==='ring'){
   const rr=hypot(x*1.69,y*1.03),thick=name==='torus'?.19:.038,z=(rr-.51)/thick;if(abs(z)<1){v=(.30+.68*sqrt(1-z*z))*(.60+.40*cos(ang*67+z*13+ph*2));u=name==='ring'?.94:.08}else v=.10*bell((rr-.51)*16);
  }else if(name==='gears'){
   for(let k=0;k<3;k++){const a=[[-.34,.10,.34],[.32,-.17,.23],[.17,.51,.12]][k],xx=x-a[0],yy=y-a[1],rr=hypot(xx,yy),an=atan2(yy,xx)+(k%2?1:-1)*ph*.9,edge=a[2]*(1+.17*(cos(an*(k===0?12:9))>.22));if(rr<edge&&rr>a[2]*.60){v=max(v,.55+.40*cos(an*7));u=k===1?.92:0}v=max(v,.6*bell((rr-a[2]*.60)*75));if(rr<a[2]*.22)v=max(v,.45*bell(rr*30));}
  }else if(name==='columns'){
   const line=rnd(i,91),speed=rnd(i,44),tail=((y+ph*speed*.3+line*5)%2+2)%2;v=(line>.72?.38:.045)*(.4+.6*bell((tail-.9)*1.6));if(rnd(i,(j+tick/4)|0)>.94)v+=.25;u=line>.95?.8:0;
  }else if(name==='lattice'){
   let z=abs(x),a=y+.46+z*.94,b=y-.29+z*1.28;if(z<.44&&y>-.38-z*1.22&&y<.39-z*1.55){let u1=bell(sin(a*26+z*13)*6),u2=bell(sin(b*24-z*12)*6);v=(.10+.59*max(u1,u2)+.24*u1*u2)*(.54+.46*(1-z/.45));u=.72;}v=max(v,.82*bell(x*95)*ease((y-.02)/.30)*ease((.98-y)/.25));
  }else if(name==='spectrum'){
   if(y<.08){v=.15+.36*cloud+.20*sin(y*89+ph*2);v*=.53+.47*bell((y+.36)*2);u=.95}else{let bar=rnd(i,Math.floor(ph*8),13),yy=.49+.20*sin(x*13+ph*3);v=.08+.72*bell((y-yy)*56)+.37*(abs(y-.5)<bar*.32);u=.38}
  }else if(name==='corruption'){
   const slash=sin(x*14+y*12+sin(y*7+ph)*2),ribbon=slash>.69&&cloud>.25;v=.18+.24*cloud+.13*abs(sin(y*91));if(ribbon){v+=.28;u=1}if(abs(x)<.18&&abs(y)<.075)v=.06;
  }else if(name==='noise'){v=.17+.75*r;u=n>.87?.95:0;if(rnd(j,tick>>2)>.93)v*=.42}
  else if(name==='black')return [0,0];
  else if(name==='dopamineField'){v=.17+.45*cloud;u=cloud>.35?1:.3}
  else if(name==='code'){v=.13+.33*bell(sin(x*17+y*12+ph)*4);u=.8}
  else if(name==='cursor'){v=.20+.22*((i+j)%3===0)+.10*cloud;u=(i%3===0?.85:0)}
  else if(name==='windows'||name==='network'){v=.025+.18*(rnd(i,22)>.91);u=.4}
  else if(name==='type'){v=.04+.12*cloud;u=.12}
  return [clamp(v),u];
 }
 let molFrame=-1,molPoints=null;function molecule(x,y,ph){const points=[[-.51,.1],[-.32,-.18],[0,-.17],[.17,.1],[-.01,.36],[-.32,.37],[.32,-.36],[.54,-.48],[.68,-.22],[-.66,-.3],[-.48,.65],[.14,.66]],a=ph*.44,p=(molFrame===ph?molPoints:(molFrame=ph,molPoints=points.map(([x,y],i)=>[x*cos(a*.7)-y*sin(a)*.38,y+x*sin(a)*.24,i===7||i===9?.105:i%3===0?.089:.065]))),edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[6,8],[1,9],[5,10],[4,11]];let v=0,u=0;for(let [i,j] of edges){let A=p[i],B=p[j],dx=B[0]-A[0],dy=B[1]-A[1],k=clamp(((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1));v=max(v,.50*bell(hypot(x-A[0]-k*dx,y-A[1]-k*dy)*85));}for(let k=0;k<p.length;k++){let [xx,yy,rr]=p[k],d=hypot(x-xx,y-yy);if(d<rr){v=max(v,.20+.67*sqrt(1-(d/rr)**2)+.22*bell((x-xx+rr*.3)/rr*4)*bell((y-yy+rr*.3)/rr*4));if(k===7||k===9)u=1}}return [v,u]}
 function render(w,h,time,reduced){
  setup(w,h);let tick=reduced?0:Math.floor(time*24),S=shotAt(reduced?.25:tick/24),name=S.name;if(tick===prev)return raster;prev=tick;if(name!==maskName)createMask(name);
  q.fillStyle='#08060d';q.fillRect(0,0,raster.width,raster.height);
  if(name==='hands'||name==='black')return raster;
  const aspect=w/h,scale=aspect/1.76,soft=.93+.07*cos(time*T*3.19);
  for(let j=0;j<rows;j++){let y=(j+.5-rows*.5)/(rows*.5),rn=rnd(j,tick>>1,78),tear=rn>.94?(rn-.5)*.045:0;
   for(let i=0;i<cols;i++){let x=((i+.5-cols*.5)/(cols*.5)+tear)*scale,r=rnd(i,j,7),n=rnd(i,j,tick>>1),[v,u]=field(name,x,y,tick,S.t,r,n,i,j),ix=(j*cols+i)*4,ma=md[ix+3]/255;
    if(ma>.02){const value=md[ix]/255;v=max(v,ma*value*(.82+.18*r));if(['reward','formula'].includes(name))u=1;else if(ma>.4&&!['palm','handScan','profile'].includes(name))u=0;else if(ma>.4&&['palm','profile','handScan'].includes(name))u=r>.86?.92:0;}
    if(name==='handScan'&&i<cols*.23){v=max(v,.12+.5*r);u=0}
    if(name==='morph'||name==='figure'||name==='palm'){if(rn>.90&&v>.14){u=1;v*=.75+.25*n}}
    v=clamp(v*(.83+.31*r)*soft);if(n>.988)v*=.24;if(v<.075)continue;v=v**.62;
    let color=u>.70&&r>.38?6+min(3,Math.floor(v*4)):min(5,Math.floor(v*6));let k=min(chars.length-1,max(1,Math.floor(v*(chars.length-1)+n*.7)));q.drawImage(atlas,k*cw,color*ch,cw,ch,i*cw,j*ch,cw,ch);
   }
  }
  // CRT raster and subtle chromatic drift. No high-intensity full-screen flashing.
  q.globalAlpha=.075;q.fillStyle='#030207';for(let y=2;y<raster.height;y+=4)q.fillRect(0,y,raster.width,1);q.globalAlpha=1;return raster;
 }
 function draw(c,w,h,time,reduced=false){
  const S=shotAt(reduced?.25:time),name=S.name,aw=min(w,h*1.82),ah=aw/1.82,ox=(w-aw)/2,oy=(h-ah)/2;
  c.save();c.fillStyle='#050408';c.fillRect(0,0,w,h);c.translate(ox,oy);w=aw;h=ah;
  if(name==='hands'){let span=w*.56,hh=span*.43,shift=w*(.014+.009*cos(S.t*5));c.save();c.drawImage(left,w*.5-span-shift,h*.38-hh*.35,span,hh);c.translate(w,0);c.scale(-1,1);c.drawImage(right,w*.5-span-shift,h*.51-hh*.35,span,hh);c.restore();}
  else if(name!=='black'){let img=render(w,h,time,reduced);c.drawImage(img,0,0,w,h);if(!reduced&&['morph','figure','profile','corruption','handScan','noise'].includes(name)){let tick=Math.floor(time*24);for(let i=0;i<6;i++){let yy=h*(.12+rnd(i,tick,2)*.78),hh=1+h*.027*rnd(i,tick,5);c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.50;c.drawImage(img,(rnd(i,tick,7)-.5)*w*.06,0,w,h);c.restore()}}}
  if(['figure','palm','corruption','handScan'].includes(name)){c.strokeStyle='#b687e363';c.lineWidth=1;for(let i=0;i<4;i++){const x=w*(.15+.62*rnd(i,S.index)),y=h*(.13+.62*rnd(i,S.index,3));c.strokeRect(x,y,w*(.09+.10*rnd(i,22)),h*(.06+.10*rnd(i,17)));}if(name==='corruption'){c.fillStyle='#0c0814';c.fillRect(w*.415,h*.46,w*.17,h*.076);c.strokeStyle='#be86f4';c.strokeRect(w*.415,h*.46,w*.17,h*.076);c.font='700 '+max(9,w*.012)+'px monospace';c.textAlign='center';c.fillStyle='#e2c8ff';c.fillText('SIGNAL LOST',w*.5,h*.51)}}
  if(name==='black'){c.fillStyle='#9c5ad6';c.globalAlpha=.30;c.fillRect(w*.484,h*.5,w*.032,1);}
  else{c.globalAlpha=.52;c.fillStyle='#c2abd6';c.font='600 '+max(7,min(12,w*.009))+'px monospace';c.textAlign='left';c.textBaseline='top';c.fillText('FARLAND / '+name.toUpperCase(),w*.017,h*.024);c.textAlign='right';c.fillText('SIGNAL 03 // '+String(S.index+1).padStart(2,'0'),w*.98,h*.95);c.globalAlpha=1;}
  let g=c.createRadialGradient(w*.5,h*.5,h*.16,w*.5,h*.5,w*.59);g.addColorStop(0,'#05040800');g.addColorStop(1,'#05040844');c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
 }
 return {draw,shotAt};
}
window.FarlandVioletCinema={makeHands,create,duration,shotAt,cuts:cuts.map(x=>x.slice())};
})();

