/* Farland Violet V7 — coherent binary erosion, suspense bed and private reference playback. */
(()=>{
'use strict';
const {min,max,sin,cos,hypot,PI}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function hash(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return((a^(a>>>16))>>>0)/4294967296}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function createDissolve(){
 let particles=[],snapshot=null,sc=null,sourceW=1,sourceH=1,removed=0;
 const inks=['#ffb8be','#b8eaff','#d6adff','#a9eccb','#ffeaad','#ffd3b4','#bfb6d0','#ffc5e5','#d7c6ee','#f0e9fa','#bc89ff','#847398'];
 const cell=22,atlas=canvas(cell*2,cell*inks.length),ac=atlas.getContext('2d');ac.textAlign='center';ac.textBaseline='middle';ac.font='700 18px monospace';
 inks.forEach((v,i)=>{ac.fillStyle=v;ac.fillText('0',cell*.5,cell*i+cell*.5);ac.fillText('1',cell*1.5,cell*i+cell*.5)});
 function capture(layer,w,h,centers,g){
  sourceW=w;sourceH=h;snapshot=canvas(Math.ceil(w),Math.ceil(h));sc=snapshot.getContext('2d',{willReadFrequently:true});sc.drawImage(layer,0,0,snapshot.width,snapshot.height);
  const W=snapshot.width,H=snapshot.height,data=sc.getImageData(0,0,W,H).data,N=max(3,min(6,Math.round(g.s*.052)));particles=[];removed=0;
  for(let y=0;y<H;y+=N)for(let x=0;x<W;x+=N){
   let a=0,lum=0,count=0;
   for(let yy=y;yy<min(H,y+N);yy++)for(let xx=x;xx<min(W,x+N);xx++){const k=(yy*W+xx)*4,f=data[k+3]/255;if(f<.08)continue;a=max(a,f);lum+=(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2])*f/255;count+=f}
   if(a<.10||!count)continue;lum/=count;
   const px=x+N*.5,py=y+N*.5;let id=0,dist=Infinity;
   centers.forEach((p,i)=>{const d=hypot(g.cx+p[0]-px,g.cy-p[1]-py);if(d<dist){dist=d;id=i}});
   const p=centers[id],rx=(px-g.cx-p[0])/g.s,ry=(py-g.cy+p[1])/g.s,r=hash(x,y,31),r2=hash(x,y,73),r3=hash(x,y,19);
   // Decode the cube on a scan front, leaving the glyphs exactly in the silhouette.
   // Hold every decoded tile before detaching it into a coherent upward plume.
   const scan=clamp(.48+.65*ry+.12*sin(rx*11+id)),decode=.025+id*.076+scan*.24+r*.045;
   const detach=.40+id*.076+scan*.61+r*.19,life=1.50+r2*1.12;
   const shade=clamp(.54+.56*lum),curl=(r3-.5)*.8;
   particles.push({x,y,px,py,n:N,id,decode,detach,life,shade,a,rx,ry,r,r2,r3,seed:x*17+y*31+id*197,
    vx:g.s*(rx*.58+(r-.5)*.62),vy:-g.s*(.60+r2*1.03),wind:g.s*(.18+.32*sin(id*1.7)),curl:g.s*curl,removed:false});
  }
  return particles.length;
 }
 function draw(c,w,h,t){
  if(!snapshot)return;
  // Erasure is spatially local. No global fading of the solid objects.
  for(const p of particles)if(!p.removed&&t>=p.decode){p.removed=true;removed++;sc.clearRect(p.x,p.y,p.n,p.n)}
  c.save();if(removed<particles.length)c.drawImage(snapshot,0,0,w,h);c.scale(w/sourceW,h/sourceH);
  for(const p of particles){
   if(!p.removed)continue;
   const age=t-p.detach,q=clamp(age/p.life);if(age>=p.life)continue;
   const flight=max(0,age),launch=ease(flight/.35),fade=(1-q)**.76;
   // Neighboring cells share a broad rising current. Small differences form a turbulent plume.
   const phase=flight*2.7+p.id*.8+p.ry*2;
   const flow=ease(flight/.45),eddy=sin(phase*1.43+p.rx*3.1)*p.n*2.6*flight*flow;
   const px=p.px+(p.vx+p.wind)*flight+p.curl*sin(phase)*flight*.42+eddy;
   const py=p.py+p.vy*flight-(p.n*7.5)*flight*flight+sin(phase+p.rx*2)*p.n*flight*1.2;
   if(px<-20||px>sourceW+20||py<-20||py>sourceH+20)continue;
   const glyph=hash(p.seed,Math.floor(flight*(p.r2>.6?5:1.6)),7)>.49?1:0;
   const prominent=p.r3>.86,sz=p.n*(1.56+(prominent?.85:0))*(1-.37*q);
   const pal=age<.13?p.id:p.r>.88?10:p.r>.44?9:p.r>.16?8:11;
   c.globalAlpha=clamp(p.a*p.shade*fade*(.85+.15*launch));
   // A dim moving echo behind the most luminous digits keeps the plume layered.
   if(age>0&&p.r3>.86&&q<.58){const trail=min(15,flight*8+2);c.globalAlpha*=.25;c.drawImage(atlas,glyph*cell,pal*cell,cell,cell,px-sz*.5-p.vx*.028,py-sz*.5+trail,sz*.84,sz*.84);c.globalAlpha=clamp(p.a*p.shade*fade*(.85+.15*launch))}
   c.drawImage(atlas,glyph*cell,pal*cell,cell,cell,px-sz*.5,py-sz*.5,sz,sz);
   if(age>0&&q<.75&&p.r2<.35){
    // Fine dust is separated from the large readable binary symbols.
    c.globalAlpha=fade*.42;c.fillStyle=inks[pal];
    const spread=p.n*(1.4+flight*2.8);
    c.fillRect(px+sin(p.seed+phase)*spread,py+spread*.65,1.3,1.3);
    if(prominent){c.globalAlpha=fade*.25;c.fillRect(px,py+2,1.0,sz*(.7+flight));}
   }
  }
  c.restore();
 }
 return {capture,draw,reset(){particles=[];snapshot=null;sc=null;removed=0},stats:()=>({particles:particles.length,removed})};
}
function createTension(enabled=true){
 let ctx,master,compressor,noise,live=[],active=false,dead=false,stage=0,latestPulse=-1;
 const AC=window.AudioContext||window.webkitAudioContext;
 function prepare(){if(dead||!enabled||!AC)return false;
  try{if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=0;compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-21;compressor.ratio.value=5;compressor.attack.value=.012;compressor.release.value=.24;master.connect(compressor);compressor.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const data=noise.getChannelData(0);let z=0;for(let i=0;i<data.length;i++){z=z*.94+(hash(i,8,2)*2-1)*.06;data[i]=z*.85+(hash(i,1,6)*2-1)*.15}}
   if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true}catch{return false}
 }
 function register(node){live.push(node);return node}
 function envelope(vol){const g=ctx.createGain();g.gain.value=vol;g.connect(master);return g}
 function begin(){
  if(!enabled||dead||active||!prepare())return;
  active=true;latestPulse=-1;stage=0;const at=ctx.currentTime;
  const drone=envelope(.42);
  // A quiet low, dissonant tonal bed with slow amplitude beats and filtered noise.
  [[49.0,.22,'sine'],[51.2,.15,'triangle'],[73.2,.095,'sine'],[146.8,.028,'triangle'],[155.2,.025,'sine']].forEach(([f,v,type],i)=>{
    const o=register(ctx.createOscillator()),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(drone);o.start(at);
    const mod=register(ctx.createOscillator()),mg=ctx.createGain();mod.frequency.value=.11+i*.057;mg.gain.value=f*.006;mod.connect(mg);mg.connect(o.frequency);mod.start(at);
  });
  const breath=register(ctx.createOscillator()),bg=ctx.createGain();breath.frequency.value=.47;bg.gain.value=.14;breath.connect(bg);bg.connect(drone.gain);breath.start(at);
  const src=register(ctx.createBufferSource());src.buffer=noise;src.loop=true;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=280;f.Q.value=.9;src.connect(f);const g=envelope(.15);f.connect(g);src.start(at);
  const swell=register(ctx.createOscillator()),sg=ctx.createGain();swell.frequency.value=.19;sg.gain.value=100;swell.connect(sg);sg.connect(f.frequency);swell.start(at);
  master.gain.cancelScheduledValues(at);master.gain.setTargetAtTime(.62,at,.20);
 }
 function pulse(t){
  if(!active||!enabled||!ctx||ctx.state!=='running'||document.hidden)return;
  const idx=Math.floor(t/1.26);if(idx===latestPulse)return;latestPulse=idx;
  const at=ctx.currentTime+.015;
  [0,.16].forEach((dt,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),p=at+dt;o.frequency.setValueAtTime(i?62:78,p);o.frequency.exponentialRampToValueAtTime(36,p+.22);g.gain.setValueAtTime(.0001,p);g.gain.exponentialRampToValueAtTime(i?.12:.23,p+.023);g.gain.exponentialRampToValueAtTime(.0001,p+.24);o.connect(g);g.connect(master);o.start(p);o.stop(p+.27);o.onended=()=>{o.disconnect();g.disconnect()}});
 }
 function sequence(){if(!active)return;stage=1;master.gain.setTargetAtTime(.35,ctx.currentTime,.25)}
 function stop(){if(!active||!ctx)return;active=false;const at=ctx.currentTime;master.gain.cancelScheduledValues(at);master.gain.setTargetAtTime(0,at,.11);for(const n of live)try{n.stop(at+.45);n.onended=()=>n.disconnect()}catch{}live=[]}
 function setSound(v){enabled=v;if(!v){if(master&&ctx){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.025)}}else if(active){prepare();master.gain.setTargetAtTime(stage?.35:.62,ctx.currentTime,.10)}}
 return {begin,pulse,sequence,stop,setSound,visibility(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled&&active)prepare()},destroy(){stop();dead=true;ctx?.close().catch(()=>{})}};
}
// Local reference playback is opt-in. The selected file is stored only in this browser;
// it is never uploaded to the repository or to any remote service.
function createReference(screen,lang,isEnabled){
 let video=null,url=null,dead=false,wanted=false,selected=false,db=null,loadToken=0;
 const enabled=new URLSearchParams(location.search).get('violetAudio')==='local'||new URLSearchParams(location.search).get('violetReference')==='local';
 const buffer=canvas(520,312),b=buffer.getContext('2d',{willReadFrequently:true});
 const fa=lang==='fa';let btn=null,input=null;
 function openDB(){return new Promise((resolve,reject)=>{if(!window.indexedDB){reject();return}const r=indexedDB.open('farland-violet-private',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>{db=r.result;resolve(db)};r.onerror=()=>reject(r.error)})}
 async function restore(){try{const d=await openDB();if(dead){d.close();return}const file=await new Promise((resolve,reject)=>{const r=d.transaction('files','readonly').objectStore('files').get('reference');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});if(!selected&&file&&!dead)attach(file)}catch{}}
 function attach(file){if(dead)return;const token=++loadToken;if(video){video.pause();video.removeAttribute('src');video.load()}if(url)URL.revokeObjectURL(url);
  selected=true;url=URL.createObjectURL(file);video=document.createElement('video');video.preload='auto';video.playsInline=true;video.loop=true;video.src=url;video.muted=!isEnabled();video.volume=1;
  video.addEventListener('loadeddata',()=>{if(dead||token!==loadToken)return;btn.textContent=fa?'رفرنس آماده ✓':'Reference ready ✓';if(wanted)play()});
  video.addEventListener('error',()=>{if(!dead&&token===loadToken){btn.textContent=fa?'فایل خوانده نشد':'Reference unavailable';selected=false}});
  btn.textContent=fa?'در حال آماده‌سازی…':'Preparing reference…';
 }
 async function store(file){try{const d=db||await openDB();if(dead){d.close();return}d.transaction('files','readwrite').objectStore('files').put(file,'reference')}catch{}}
 function play(){wanted=true;if(!video)return false;video.muted=!isEnabled();video.play().catch(()=>{if(btn&&!dead){btn.textContent=fa?'پخش رفرنس':'Play reference';btn.dataset.play='true'}});return true}
 function pause(){video?.pause()}
 function stop(){wanted=false;video?.pause();if(video)try{video.currentTime=0}catch{}}
 function prime(){if(!video||video.readyState<2)return;const v=video;v.muted=true;v.play().then(()=>{if(v!==video||dead)return;if(!wanted){v.pause();v.currentTime=0}v.muted=!isEnabled()}).catch(()=>{v.muted=!isEnabled()})}
 if(enabled){
  btn=document.createElement('button');input=document.createElement('input');btn.type='button';btn.textContent=fa?'انتخاب ویدیوی مرجع':'Select reference video';btn.title=fa?'فایل فقط در مرورگر خودت ذخیره می‌شود. برای تغییر فایل، روی دکمه دوباره بزن.':'The file stays on this device.';
  input.type='file';input.accept='video/mp4,video/webm,video/*';input.hidden=true;screen.append(input);screen.querySelector('.violet-tools').append(btn);
  btn.addEventListener('click',()=>{if(btn.dataset.play){delete btn.dataset.play;play()}else input.click()});
  input.addEventListener('change',()=>{const f=input.files?.[0];if(!f)return;delete btn.dataset.play;attach(f);store(f)});restore();
 }
 function draw(c,w,h){
  if(!video||video.readyState<2||!wanted)return false;
  const vw=video.videoWidth,vh=video.videoHeight;
  // The provided portrait recording contains a tilted landscape preview window.
  // Rectify its small vertical slope with narrow source strips, then color-grade the
  // actual image using its original luminance. No scene or timing is substituted.
  if(vh/vw>1.55){
   for(let x=0;x<520;x+=4){const u=x/520,sx=(37+u*518)*vw/576,sy=(331+u*18)*vh/1024,sw=4*518/520*vw/576,sh=311*vh/1024;b.drawImage(video,sx,sy,sw,sh,x,0,4,312)}
  }else b.drawImage(video,0,0,vw,vh,0,0,520,312);
  const img=b.getImageData(0,0,520,312),d=img.data;
  for(let k=0;k<d.length;k+=4){let r=d[k],g=d[k+1],blue=d[k+2],v=.2126*r+.7152*g+.0722*blue,sat=(max(r,g,blue)-min(r,g,blue))/255;
   const boost=1.08*v,accent=sat*.55;d[k]=min(255,boost*(1+.12*accent)+accent*14);d[k+1]=min(255,boost*(1-.26*accent));d[k+2]=min(255,boost*(1+.40*accent)+accent*22)}
  b.putImageData(img,0,0);const aw=min(w,h*520/312),ah=aw*312/520;c.save();c.fillStyle='#050408';c.fillRect(0,0,w,h);c.drawImage(buffer,(w-aw)/2,(h-ah)/2,aw,ah);c.restore();return true;
 }
 return {enabled,ready:()=>selected&&!!video&&video.readyState>=2,draw,prime,play,stop,pause,resume(){if(wanted)play()},setSound(v){if(video)video.muted=!v},destroy(){dead=true;stop();if(video){video.removeAttribute('src');video.load()}if(url)URL.revokeObjectURL(url);db?.close()}};
}
window.FarlandVioletV7={createDissolve,createTension,createReference};
})();
