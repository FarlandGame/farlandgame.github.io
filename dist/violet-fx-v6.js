/* Farland Violet V6: pixel-by-pixel binary erosion, stereo granular destruction and original score. */
(()=>{'use strict';
const {min,max,sin,cos,hypot,PI}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function rand(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function createDissolve(){
 let particles=[],cursor=0,snapshot=null,sc=null,sourceW=1,sourceH=1,step=3;
 const palette=['#d7c6ed','#e9e3f2','#b983ff','#ffffff','#9d84be','#bfb7cf'];
 const cell=18,atlas=canvas(cell*2,cell*palette.length),ac=atlas.getContext('2d');ac.textAlign='center';ac.textBaseline='middle';ac.font='700 16px monospace';for(let i=0;i<palette.length;i++){ac.fillStyle=palette[i];ac.fillText('0',cell*.5,cell*i+cell*.5);ac.fillText('1',cell*1.5,cell*i+cell*.5)}
 function capture(layer,w,h,centers,g){
  sourceW=w;sourceH=h;step=max(2.2,min(4.5,g.s*.039));snapshot=canvas(Math.ceil(w),Math.ceil(h));sc=snapshot.getContext('2d',{willReadFrequently:true});sc.drawImage(layer,0,0,snapshot.width,snapshot.height);
  const W=snapshot.width,H=snapshot.height,data=sc.getImageData(0,0,W,H).data,N=Math.max(2,Math.round(step));particles=[];cursor=0;
  for(let y=0;y<H;y+=N)for(let x=0;x<W;x+=N){
   let alpha=0,red=0,green=0,blue=0,weight=0;
   for(let yy=y;yy<min(H,y+N);yy++)for(let xx=x;xx<min(W,x+N);xx++){let idx=(yy*W+xx)*4,a=data[idx+3]/255;if(a<.05)continue;alpha=max(alpha,a);red+=data[idx]*a;green+=data[idx+1]*a;blue+=data[idx+2]*a;weight+=a}
   if(alpha<.08||weight===0)continue;red/=weight;green/=weight;blue/=weight;
   let px=x+N*.5,py=y+N*.5,id=0,best=Infinity;for(let i=0;i<centers.length;i++){let p=centers[i],dd=hypot(g.cx+p[0]-px,g.cy-p[1]-py);if(dd<best){best=dd;id=i}}
   let p=centers[id],rx=(px-g.cx-p[0])/g.s,ry=(py-g.cy+p[1])/g.s,n=rand(x,y,31),n2=rand(x,y,44),n3=rand(x,y,91),front=clamp(.48+.56*ry+.09*sin(rx*11+id));
   // Local erosion front spreads from top and edges, not a simultaneous opacity fade.
   let delay=.055+id*.076+front*.72+n*.27,life=1.55+1.25*n2;
   particles.push({x,y,px,py,n:N,delay,life,vx:(rx*1.9+(n-.5)*2.7)*g.s,vy:-(.48+n2*2.35)*g.s,ax:(n3-.5)*g.s*.56,ay:-g.s*(.16+.30*n),spin:n3*TAU,seed:x*17+y*31+id*197,color:'rgb('+Math.round(red)+','+Math.round(green)+','+Math.round(blue)+')',pal:n>.86?2:n>.68?3:n>.43?1:n>.23?0:4,size:n3>.89?min(15,N*3.4):max(5.5,min(10,N*(1.75+n3*.9))),alpha})
  }
  particles.sort((a,b)=>a.delay-b.delay);return particles.length;
 }
 function draw(c,w,h,t){
  if(!snapshot)return;let sx=w/sourceW,sy=h/sourceH;
  while(cursor<particles.length&&particles[cursor].delay<=t){let p=particles[cursor++];sc.clearRect(p.x,p.y,p.n,p.n)}
  c.save();if(cursor<particles.length)c.drawImage(snapshot,0,0,w,h);c.scale(sx,sy);c.globalCompositeOperation='source-over';
  for(let i=0;i<cursor;i++){
   const p=particles[i],age=t-p.delay,q=age/p.life;if(q>=1)continue;
   let swirl=sin(p.spin+age*3.1)*p.n*age*2.2,px=p.px+p.vx*age+p.ax*age*age+swirl,py=p.py+p.vy*age+p.ay*age*age;
   if(px<-30||px>sourceW+30||py<-30||py>sourceH+30)continue;
   const dissolve=ease(age/.12),fade=(1-q)**.64,sz=p.size*(.82+.18*sin(age*4+p.spin))*(1-.38*q),glyph=rand(p.seed,Math.floor(age*8),11)>.5?1:0;
   // A shard begins with the cube's actual color, becomes a binary glyph at the exact same point.
   if(dissolve<1){c.globalAlpha=(1-dissolve)*p.alpha;c.fillStyle=p.color;let n=p.n*(1+.3*ease(age/.12));c.fillRect(px-n*.5,py-n*.5,n,n)}
   if(q<.62&&i%5===0){c.globalAlpha=fade*.18*ease(age/.10);c.fillStyle=palette[p.pal];c.fillRect(px-1,py,1,max(1.5,sz*(.7+q)*2))}
   c.globalAlpha=fade*(.72+.28*dissolve);c.drawImage(atlas,glyph*cell,p.pal*cell,cell,cell,px-sz*.5,py-sz*.5,sz,sz);
   if(i%11===0&&q<.75){c.globalAlpha=fade*.26;c.fillStyle=palette[p.pal];c.fillRect(px+sin(p.spin+age*5)*sz,py+sz*2,1.3,1.3)}
  }
  c.restore();
 }
 function reset(){particles=[];cursor=0;snapshot=null;sc=null}
 return {capture,draw,reset,stats:()=>({particles:particles.length,removed:cursor})};
}
function createSound(enabled=true){
 let ac,master,limiter,noise,analyser,live=new Set(),dead=false,played=0,scoreIndex=-1,sequence=false;
 const A=window.AudioContext||window.webkitAudioContext;
 function unlock(){if(dead||!enabled||!A)return false;try{if(!ac){ac=new A();master=ac.createGain();master.gain.value=.36;limiter=ac.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=12;limiter.ratio.value=7;limiter.attack.value=.003;limiter.release.value=.10;master.connect(limiter);analyser=ac.createAnalyser();analyser.fftSize=1024;limiter.connect(analyser);analyser.connect(ac.destination);noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.65),ac.sampleRate);let v=noise.getChannelData(0),last=0;for(let i=0;i<v.length;i++){const a=rand(i,73,4)*2-1;last=last*.74+a*.26;v[i]=a*.68+last*.32}}
  if(ac.state==='suspended')ac.resume().catch(()=>{});return true}catch{return false}}
 function route(node,amp,at,dur,pan,attack=.005){
  let g=ac.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(max(.0002,amp),at+min(attack,dur*.32));g.gain.exponentialRampToValueAtTime(.0001,at+dur);node.connect(g);
  let stereo=ac.createStereoPanner?.();if(stereo){stereo.pan.value=max(-1,min(1,pan));g.connect(stereo);stereo.connect(master)}else g.connect(master);
  return {g,stereo};
 }
 function nodeLife(node,at,dur,routeNodes,filter){live.add(node);node.onended=()=>{live.delete(node);try{node.disconnect();filter?.disconnect();routeNodes?.g.disconnect();routeNodes?.stereo?.disconnect()}catch{}};node.start(at);node.stop(at+dur+.025)}
 function tone(at,hz,end,dur,amp,pan=0,type='sine',attack=.006){let o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(max(18,hz),at);o.frequency.exponentialRampToValueAtTime(max(18,end),at+dur);const nodes=route(o,amp,at,dur,pan,attack);nodeLife(o,at,dur,nodes)}
 function grit(at,from,to,dur,amp,pan=0,q=1.5){let src=ac.createBufferSource(),f=ac.createBiquadFilter();src.buffer=noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(max(90,to),at+dur);src.connect(f);const nodes=route(f,amp,at,dur,pan,.004);nodeLife(src,at,dur,nodes,f)}
 function now(){return ac.currentTime+.012}
 function can(){return enabled&&!dead&&ac?.state==='running'&&!document.hidden}
 function start(){played=0;scoreIndex=-1;sequence=true;unlock();if(!can())return;try{let at=now();tone(at,108,31,.38,.28,0,'sine');grit(at,4600,700,.25,.16,0,1.1);tone(at,780,205,.14,.08,0,'triangle')}catch{}}
 function fracture(i){if(!can())return;let at=now(),pan=(i-3.5)/4.3;try{
  // Each cube has its own pitch, location, crack and stream of falling granular fragments.
  tone(at,168+i*17,52+i*7,.16,.12,pan,'triangle');grit(at,5200+i*210,880+i*90,.21,.23,pan,1.15);
  for(let k=0;k<8;k++){let n=rand(k,i,17),dt=.014+k*.019+n*.013,f=2100+n*3900;grit(at+dt,f,f*.49,.035+n*.024,.065*(1-k/10),pan+(n-.5)*.24,2.2);if(k%2===0)tone(at+dt,640+n*1600,180+n*570,.034,.024,pan,'square')}
  grit(at+.12,1680+i*180,420,.36,.065,pan,.8);
 }catch{}}
 function advance(t){if(!sequence)return;while(played<8&&t>=.18+played*.076){fracture(played);played++}}
 function music(t){
  if(!can())return;const idx=Math.floor(t*3.19);if(idx===scoreIndex)return;scoreIndex=idx;const at=now();
  // An original, sparse suspense score; no sampled or copied track.
  try{const bass=[43,43,46,41,43,50,45,41],f=440*2**((bass[Math.floor(idx/4)%bass.length]-69)/12);if(idx%2===0){tone(at,123,37,.20,.25,0);tone(at+.015,f,f*.995,.26,.12,0,'triangle')}
   else{grit(at,2300,640,.105,.15,0,.7);tone(at,185,90,.075,.075,0,'triangle')}
   grit(at+.078,7200,5200,.041,.045,idx%2?.28:-.28,1.4);
   if(idx%4===0){tone(at,f*3,f*3.008,.48,.037,-.3,'triangle',.04);tone(at+.018,f*4.48,f*4.46,.42,.028,.35,'sine',.04)}
   if(idx%8===7){grit(at,750,3900,.23,.055,0,1.3);tone(at,380,810,.22,.025,.32,'triangle')}
  }catch{}
 }
 function reset(){played=0;scoreIndex=-1;sequence=false;for(let n of live)try{n.stop()}catch{}live.clear()}
 function setSound(v){enabled=v;if(v){unlock();if(master)master.gain.setTargetAtTime(.36,ac.currentTime,.015)}else if(master)master.gain.setTargetAtTime(.0001,ac.currentTime,.015)}
 function visibility(){if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else if(enabled)unlock()}
 function destroy(){reset();dead=true;ac?.close().catch(()=>{})}
 return{unlock,start,advance,music,reset,setSound,visibility,destroy,diagnostics:()=>{let rms=0;if(analyser){let d=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(d);for(let x of d)rms+=x*x;rms=Math.sqrt(rms/d.length)}return {played,scoreIndex,active:live.size,state:ac?.state||'uninitialized',rms}}};
}
window.FarlandVioletFX={createDissolve,createSound};
})();
