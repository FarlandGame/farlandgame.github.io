/* FARLAND VIOLET / SIGNAL. Original procedural code-art, act 01. */
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,hypot,atan2,exp}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},bell=x=>exp(-x*x);
function hash(x,y=0,z=0){let n=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
const ink=['#6d657c','#a29aaf','#e0dce8','#ae7deb','#dabaff'],glyphs='01.:;+-=*#%@$';
const labels={
fa:['بازگشت به تم‌ها','ادامه با تم بنفش','قطع صدا','وصل صدا','پخش دوباره','ورود به سایت','سیگنال آماده است','سیگنال در حال تغییر است','آغاز جهان کدی'],
en:['Back to themes','Continue with purple theme','Mute','Unmute','Replay','Enter site','Signal ready','Signal transforming','Code-art sequence'],
ja:['テーマに戻る','紫のテーマで続ける','消音','音声オン','もう一度見る','サイトへ','信号の準備完了','信号を変換中','コードアート'],
ru:['К темам','Продолжить с фиолетовой темой','Выключить звук','Включить звук','Повторить','На сайт','Сигнал готов','Преобразование сигнала','Мир кода'],
es:['Volver a los temas','Continuar con el tema morado','Silenciar','Activar sonido','Repetir','Entrar al sitio','Señal lista','Transformando la señal','Mundo de código'],
ko:['테마로 돌아가기','보라색 테마로 계속','소리 끄기','소리 켜기','다시 재생','사이트 입장','신호 준비 완료','신호 변환 중','코드 아트'],
zh:['返回主题选择','继续紫色主题','静音','取消静音','重播','进入网站','信号已就绪','信号转换中','代码艺术']
};
function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function glyph(q,x,y,v,r,accent=0){
 v=clamp(v);q.globalAlpha=.18+.82*v;q.fillStyle=accent>.68&&r>.67?ink[4]:v>.68?ink[2]:v>.40?ink[1]:ink[0];q.fillText(glyphs[Math.floor(v*(glyphs.length-1))],x,y);
}
function codeTexture(){
 const a=surface(768,480),q=a.getContext('2d');q.font='600 8px monospace';q.textBaseline='top';
 const chars='01.:;~+-=<>[]/xabcdef#';
 for(let y=0;y<60;y++)for(let x=0;x<128;x++){const r=hash(x,y,1),v=hash(x,y,2),cloud=.38+.27*sin(x*.21+y*.19)+.19*cos(y*.31-x*.11);if(r<.23)continue;q.globalAlpha=clamp(.11+cloud*.5+v*.22);q.fillStyle=v>.94?ink[3]:v>.74?ink[2]:v>.42?ink[1]:'#494451';q.fillText(chars[Math.floor(hash(x,y,3)*chars.length)],x*6,y*8);if(r>.97){q.globalAlpha=.20;q.fillRect(x*6,y*8+3,12,1)}}
 return a;
}
// The hands are original hand-drawn vector silhouettes, rasterized into shaded text cells.
function handTexture(){
 const a=surface(520,250),q=a.getContext('2d');
 const shape=new Path2D('M -12 84 C 45 87 88 73 134 62 C 174 52 198 43 232 48 C 263 51 295 60 319 66 L 372 72 C 406 74 438 72 465 77 C 488 78 501 85 503 94 C 504 102 492 106 478 106 L 417 104 L 352 107 L 304 108 C 293 112 289 118 298 123 L 339 137 C 353 144 362 159 353 166 C 343 173 328 169 316 162 L 288 147 C 278 144 274 148 280 157 L 309 177 C 323 186 320 202 310 203 C 300 206 285 197 277 191 L 250 171 C 241 166 235 172 240 180 L 256 197 C 265 212 253 225 242 218 C 227 209 212 195 195 181 C 167 162 148 149 117 142 C 78 135 33 146 -12 159 Z');
 q.save();q.clip(shape);
 const g=q.createLinearGradient(0,42,0,220);['#e8e8e8','#bdbdbd','#858585','#373737','#777777','#222'].forEach((v,i)=>g.addColorStop([0,.18,.38,.64,.82,1][i],v));q.fillStyle=g;q.fillRect(0,0,520,250);
 function glow(x,y,rx,ry,alpha){q.save();q.translate(x,y);q.scale(rx,ry);const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,'+alpha+')');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore()}
 [[171,78,125,38,.60],[247,79,56,27,.68],[367,87,116,17,.60],[481,91,26,12,.52],[312,151,45,16,.40],[277,186,37,16,.32],[239,202,22,16,.31]].forEach(p=>glow(...p));
 q.lineCap='round';q.lineJoin='round';
 for(const [p,width,alpha] of [['M 0 111 Q 91 87 155 91 Q 208 88 255 103',3,.45],['M 14 122 Q 105 108 169 116 Q 213 118 246 140',2,.42],['M 152 66 Q 197 59 236 69 Q 278 78 304 82',2,.56],['M 256 104 Q 273 107 283 121 Q 292 139 323 148',3,.50],['M 233 133 Q 250 149 264 159 Q 283 179 302 188',2,.48],['M 201 152 Q 218 169 235 183 Q 248 195 249 207',2,.44],['M 326 80 L 349 84 M 396 84 L 404 87 M 466 82 L 482 87',2,.48]]){q.strokeStyle='rgba(255,255,255,'+alpha+')';q.lineWidth=width;q.stroke(new Path2D(p))}
 for(const p of ['M 202 97 Q 221 102 229 124','M 253 115 Q 246 135 258 151','M 291 129 Q 286 143 297 148','M 310 82 Q 314 92 309 102','M 399 78 Q 393 91 399 102']){q.strokeStyle='#0007';q.lineWidth=3;q.stroke(new Path2D(p))}
 q.restore();q.strokeStyle='#eeeeee88';q.lineWidth=1.3;q.stroke(shape);
 const data=q.getImageData(0,0,520,250).data,out=surface(1040,500),c=out.getContext('2d');c.font='600 8px monospace';c.textBaseline='top';
 for(let y=0;y<250;y+=3.5)for(let x=0;x<520;x+=3){const xx=Math.floor(x),yy=Math.floor(y),k=(yy*520+xx)*4;if(data[k+3]<85)continue;const r=hash(xx,yy,7),v=clamp(data[k]/255*.91+r*.12);glyph(c,x*2,y*2,v,r,r>.90?1:0)}
 return out;
}
function artTexture(kind){
 const a=surface(960,540),q=a.getContext('2d');q.textBaseline='top';q.font='600 8px monospace';
 for(let j=0;j<77;j++)for(let i=0;i<160;i++){
  const x=(i-80)/80,y=(j-38.5)/38.5,r=hash(i,j,12),n=hash(i,j,16);let v=0,accent=0;
  if(kind===0){
   const yy=y+.055,xx=x*.98,edge=.49*max(0,1-(abs(xx)/.91)**1.65)**.63,rr=hypot(xx*1.07,yy),angle=atan2(yy,xx*1.07),outside=abs(yy)>edge;
   if(abs(xx)<.94){v=outside?.12+(.28+.18*sin(y*52+x*5))*exp(-abs(yy)*1.9):.035;v+=bell((abs(yy)-edge)*34)*.49;
    if(!outside&&rr<.39&&rr>.14){const fibers=.51+.28*sin(angle*73+rr*28)+.14*cos(angle*107-rr*41);v=max(v,(.35+.54*fibers)*smooth((rr-.14)/.07)*(1-smooth((rr-.34)/.055))+.23*bell((rr-.31)*36));accent=.35+.45*sin(angle*4)}
    v+=.72*bell((xx+.105)*21)*bell((yy+.13)*30)+.32*bell((xx-.14)*25)*bell((yy-.065)*30);if(rr<.137)v*=.07}
  }else if(kind===1){
   const xx=x*1.22,yy=y*.86,rad=hypot(xx,yy),a=atan2(yy,xx),bend=a+2.15/(rad+.17),swirl=.5+.5*cos(bend*5+rad*15),bands=.5+.5*sin(rad*81-bend*2.6);
   v=(.17+.69*swirl**5)*(.20+.80*bands**1.8)*exp(-rad*.9)+.44*bell((rad-.23)*36)*(1+.32*cos(a*7))+.29*bell((rad-.49)*17)*swirl;if(rad<.15)v=0;accent=swirl;
  }else{
   const z=abs(x),a=(y+.56)-z*.83,b=(y+.56)+z*.84;
   if(z<.63&&y>-.72&&y<.65-z*.38&&y>-.59+z*.14){const u=abs(sin((a*13+z*2)*PI)),v2=abs(sin((b*10-z*3)*PI));v=(.08+.48*(u>.89||v2>.91)+.29*(u>.89&&v2>.91))*(.47+.53*(1-z/.7));accent=1-z}
   v=max(v,exp(-abs(x)*62)*.65*(1-smooth((y-.35)/.35)));
  }
  v=clamp(v*(.70+.45*r));if(v<.11||n>.95)continue;glyph(q,i*6,j*7,v,r,accent);
 }
 return a;
}
function audioEngine(enabled){
 let ac,master,buffer,dead=false;const A=window.AudioContext||window.webkitAudioContext;
 function unlock(){if(!enabled||dead||!A)return;try{if(!ac){ac=new A();master=ac.createGain();master.gain.value=.32;master.connect(ac.destination);buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.42),ac.sampleRate);const d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(hash(i,5,4)*2-1)*(.7+.3*cos(i*.063))}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
 function tone(at,f,to,dur,amp,type='sine'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(max(18,to),at+dur);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.015)}
 function noise(at,f,dur,amp){const o=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();o.buffer=buffer;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=2.7;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(filter);filter.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.01)}
 function cue(type,i=0){if(!enabled||dead||document.hidden)return;unlock();if(!ac||ac.state!=='running')return;const at=ac.currentTime+.015;try{
  if(type==='pulse'){tone(at,62,37,.24,.17);tone(at+.23,51,34,.19,.10)}
  else if(type==='hover'){const f=[260,405,570,335,720,480,195,910][i];for(let k=0;k<2+i%3;k++){noise(at+k*.025,760+i*390+k*240,.048,.10);tone(at+k*.025,f*(1+k*.33),f*.62,.047,.048,i%2?'triangle':'sawtooth')}}
  else if(type==='ready'){noise(at,1850,.17,.17);noise(at+.12,3900,.12,.09);tone(at,460,660,.18,.07,'triangle')}
  else if(type==='break'){noise(at,1050,.38,.20);noise(at+.16,3150,.26,.10);tone(at,133,32,.46,.20);for(let j=0;j<6;j++)tone(at+j*.044,540+j*72,180+j*36,.065,.028,'square')}
  else if(type==='hands'){tone(at,94,61,.75,.07);tone(at+.06,211,119,.62,.033,'triangle')}
  else if(type==='art'){noise(at,1900,.27,.14);tone(at,182,62,.52,.14)}
  else{noise(at,1320,.21,.12);tone(at,110,43,.38,.12)}
 }catch{}}
 return {cue,setSound(value){enabled=value;if(value){unlock();if(master)master.gain.setTargetAtTime(.32,ac.currentTime,.025)}else if(master)master.gain.setTargetAtTime(.0001,ac.currentTime,.015)},visibility(){if(ac){if(document.hidden)ac.suspend().catch(()=>{});else if(enabled)unlock()}},destroy(){dead=true;ac?.close().catch(()=>{})}};
}
window.createFarlandVioletMode=function({root,lang,reduced,colors,initial,geometry,drawScene,themeIds,names,onSelect,sound,onExit,onBack,onSound}){
 const words=labels[lang]||labels.en,screen=document.createElement('section');screen.className='violet-screen';screen.lang=labels[lang]?lang:'en';screen.dir=lang==='fa'?'rtl':'ltr';
 screen.innerHTML='<canvas class="violet-canvas" aria-hidden="true"></canvas><div class="violet-scan" aria-hidden="true"></div><div class="violet-nav"><button type="button" data-violet-back></button><div class="violet-tools"><button type="button" data-violet-mute></button><button type="button" data-violet-replay></button><button type="button" data-violet-exit></button></div></div><div class="violet-signal" aria-hidden="true"><span>FARLAND_GAME / VIOLET</span><span data-violet-channel>CHANNEL_03</span></div><button type="button" class="violet-continue" data-violet-continue hidden><span aria-hidden="true">[ 01 ]</span><span data-violet-label></span><span aria-hidden="true">↗</span></button><span role="status" aria-live="polite" class="sr" data-violet-status></span>';
 const $=s=>screen.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false});if(!c)return null;
 const layer=surface(1,1),cc=layer.getContext('2d');if(!cc)return null;
 const texture=codeTexture(),hand=handTexture(),art=[0,1,2].map(artTexture),audio=audioEngine(sound),abort=new AbortController(),opts={signal:abort.signal};
 const go=$('[data-violet-continue]'),back=$('[data-violet-back]'),mute=$('[data-violet-mute]'),replay=$('[data-violet-replay]'),exit=$('[data-violet-exit]'),status=$('[data-violet-status]'),channel=$('[data-violet-channel]');
 back.textContent='‹ '+words[0];replay.textContent='↻ '+words[4];exit.textContent=words[5];$('[data-violet-label]').textContent=words[1];go.setAttribute('aria-label',words[1]);
 let w=1,h=1,raf=0,last=0,age=0,clock=0,phase='',dead=false,hover=-1,particles=[],g,centers=[],pulseAt=0,handCue=false;
 const START=3.15,ART=5.8;
 function setStage(next){phase=next;age=0;screen.dataset.stage=next;channel.textContent=next==='art'?'CHANNEL_03 / DECODED':next==='sequence'?'CHANNEL_03 / TRANSFER':'CHANNEL_03 / SIGNAL';status.textContent=next==='ready'?words[6]:next==='sequence'?words[7]:next==='art'?words[8]:''}
 function syncSound(){mute.textContent=sound?'◖))':'◖×';mute.setAttribute('aria-label',words[sound?2:3]);mute.title=words[sound?2:3];mute.setAttribute('aria-pressed',String(sound))}
 const picks=themeIds.map((id,i)=>{const b=document.createElement('button');b.type='button';b.className='violet-pick';b.dataset.violetPick=id;b.setAttribute('aria-label',names[i]);b.setAttribute('aria-pressed',String(i===2));
  const enter=()=>{if(phase==='intro'||phase==='ready'){hover=i;audio.cue('hover',i);if(reduced)draw()}};
  const leave=()=>{if(hover===i){hover=-1;if(reduced)draw()}};
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')enter()},opts);b.addEventListener('pointerleave',leave,opts);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))enter()},opts);b.addEventListener('blur',leave,opts);
  b.addEventListener('click',()=>{if(phase!=='intro'&&phase!=='ready')return;if(i!==2)onSelect(i);else if(!go.hidden)go.focus({preventScroll:true})},opts);screen.insertBefore(b,go);return b});
 function layout(){
  const ow=w,oh=h;w=max(1,screen.clientWidth);h=max(1,screen.clientHeight);const d=min(2,window.devicePixelRatio||1,Math.sqrt(2600000/(w*h)));canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);layer.width=canvas.width;layer.height=canvas.height;c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);cc.setTransform(layer.width/w,0,0,layer.height/h,0,0);
  g=geometry();centers=colors.map((_,i)=>[(i%g.cols-(g.cols-1)/2)*g.step,((g.rows-1)/2-Math.floor(i/g.cols))*g.s*2.25,0]);if(phase==='sequence'&&particles.length)for(const p of particles){p.x*=w/ow;p.y*=h/oh;p.vx*=w/ow;p.vy*=h/oh}draw();
 }
 function background(t,strength,artMode=false){
  const a=c.createRadialGradient(w*.50,h*.48,0,w*.50,h*.48,max(w,h)*.68),pulse=reduced?.5:.5+.5*sin(t*TAU/2.7-.65);a.addColorStop(0,strength>.4?'#29163e':'#1b1426');a.addColorStop(.48,strength>.4?'#160d25':'#110e19');a.addColorStop(1,'#07060c');c.fillStyle=a;c.fillRect(0,0,w,h);
  c.save();c.globalAlpha=artMode?.14:.58+.10*pulse;const tw=768*(w<650?.72:1),th=480*(w<650?.72:1),dx=reduced?0:-(t*8%tw),dy=reduced?0:-(t*4%th);for(let y=dy;y<h;y+=th)for(let x=dx;x<w;x+=tw)c.drawImage(texture,x,y,tw,th);
  c.globalAlpha=.17+strength*.15;c.fillStyle='#31194d';c.fillRect(0,0,w,h);const v=c.createRadialGradient(w*.5,h*.46,min(w,h)*.10,w*.5,h*.48,max(w,h)*.63);v.addColorStop(0,'#08071000');v.addColorStop(1,'#030207dd');c.globalAlpha=1;c.fillStyle=v;c.fillRect(0,0,w,h);
  if(!reduced){const sy=(t*47)%(h+120)-60,scan=c.createLinearGradient(0,sy-38,0,sy+38);scan.addColorStop(0,'#b778ff00');scan.addColorStop(.5,'#b778ff12');scan.addColorStop(1,'#b778ff00');c.fillStyle=scan;c.fillRect(0,sy-38,w,76)}c.restore();
 }
 function cubes(t,transition=0,capture=false){
  cc.clearRect(0,0,w,h);const p=reduced?1:smooth(clock/.78),burst=reduced?0:max(0,sin(t*3.2+.2)-.87)*3.3;
  const objects=colors.map((color,i)=>{const a=initial[i]||{pos:centers[i],scale:1,lift:0},b=centers[i],active=hover===i,disrupt=burst*(hash(i,Math.floor(t*12),4)-.5);return {pos:[mix(a.pos[0],b[0],p)+disrupt*g.s*.13,mix(a.pos[1]+a.lift,b[1]+(active?g.s*.13:0),p)+(reduced?0:sin(t*2.8+i*2.2)*g.s*.026),0],a:[.30+.016*sin(t+i),-.39+.025*cos(t*1.2+i),disrupt*.035],s:g.s*mix(a.scale,active?1.15:1,p)*(1-.055*transition),color:i===2?'#a765ee':i===6?'#44404d':color,local:1,priority:active?1:0}});
  const faces=[];drawScene(objects,g.cx,g.cy,cc,(f,mid)=>{
   if(capture)faces.push(f.points.map(p=>p.slice()));
   cc.save();cc.beginPath();cc.moveTo(...f.points[0]);for(let k=1;k<f.points.length;k++)cc.lineTo(...f.points[k]);cc.closePath();cc.clip();
   const xmin=min(...f.points.map(a=>a[0])),xmax=max(...f.points.map(a=>a[0])),ymin=min(...f.points.map(a=>a[1])),ymax=max(...f.points.map(a=>a[1]));
   cc.globalAlpha=.27;cc.fillStyle='#10091b';cc.fillRect(xmin,ymin,xmax-xmin,ymax-ymin);cc.font='600 '+max(6,g.s*.105)+'px monospace';cc.textBaseline='top';cc.fillStyle='#eee3fb';const step=max(5,g.s*.14);
   for(let yy=ymin,k=0;yy<ymax;yy+=step,k++){if(hash(k,Math.floor(mid[0]),8)<.28)continue;let line='';for(let j=0;j<(xmax-xmin)/step*1.5;j++)line+=hash(j,k,Math.floor(mid[0]+t*5))>.49?'1':'0';cc.globalAlpha=.11+.12*hash(k,Math.floor(mid[1]));cc.fillText(line,xmin,yy)}
   cc.restore();
  });if(capture)return faces;
  c.save();c.globalAlpha=1-smooth(transition);c.drawImage(layer,0,0,w,h);
  if(!reduced&&burst>.05){const tick=Math.floor(t*12);for(let k=0;k<5;k++){const yy=g.cy-g.s*1.3+hash(k,tick,33)*g.s*2.6,hh=2+hash(k,tick,34)*g.s*.17;c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.75*(1-transition);c.drawImage(layer,(hash(k,tick,35)-.5)*g.s*.30,0,w,h);c.restore()}}
  c.restore();for(let i=0;i<picks.length;i++){const o=objects[i],b=picks[i],side=max(30,g.s*1.43);b.style.width=side+'px';b.style.height=side+'px';b.style.left=g.cx+o.pos[0]+'px';b.style.top=g.cy-o.pos[1]+'px'}
 }
 function seedParticles(){
  const faces=cubes(clock,0,true);particles=[];
  faces.forEach((p,f)=>{const side=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),n=max(5,min(17,Math.round(side/6)));for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=(x+.4+hash(x,y,f)*.22)/n,v=(y+.4)/n,xx=mix(mix(p[0][0],p[1][0],u),mix(p[3][0],p[2][0],u),v),yy=mix(mix(p[0][1],p[1][1],u),mix(p[3][1],p[2][1],u),v),r=hash(x,y,f+49),s=hash(y,x,f+73),dx=(xx-w*.5)/w;
   particles.push({x:xx,y:yy,vx:(r-.5)*g.s*4+dx*g.s*2.5,vy:-g.s*(.45+2.3*s),delay:hash(x,y,f+12)*.58,life:1.3+hash(x,y,f+14)*1.3,seed:f*n*n+y*n+x,size:max(5,min(12,g.s*.10))*(.7+.55*r),tint:r>.88?ink[4]:r>.42?ink[2]:ink[1]})
  }});
 }
 function binary(t){c.save();c.textBaseline='middle';c.textAlign='center';for(const p of particles){const a=t-p.delay;if(a<0)continue;const q=clamp(a/p.life);if(q>=1)continue;c.globalAlpha=(1-q)**.85*smooth(a/.12);c.fillStyle=p.tint;c.font='600 '+p.size+'px monospace';c.fillText(hash(p.seed,Math.floor(a*8))>.5?'1':'0',p.x+p.vx*a+sin(p.seed+a*3)*g.s*.14*a,p.y+p.vy*a-g.s*a*a*.20)}c.restore()}
 function hands(t,fade=1){
  const q=smooth((t-1.45)/3.75),alpha=smooth((t-1.35)/.8)*fade;if(alpha<=0)return;
  const span=min(w*.50,h*1.3),hh=span*hand.height/hand.width,reach=mix(-span*.90,w*.5-span-w*.014,q);
  c.save();c.globalAlpha=alpha;c.translate(reach,h*.48-hh*.38);c.rotate(.025);c.drawImage(hand,0,0,span,hh);c.restore();
  c.save();c.globalAlpha=alpha;c.translate(w-reach,h*.50-hh*.38);c.scale(-1,1);c.rotate(-.025);c.drawImage(hand,0,0,span,hh);c.restore();
  const energy=smooth((t-3.95)/1.1)*fade;if(energy>.01){const x=w*.5,y=h*.49,r=min(w,h)*.105;c.save();c.globalAlpha=energy*.77;const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'#e5caff88');v.addColorStop(.18,'#9a5cff55');v.addColorStop(1,'#8751cf00');c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2);c.font='600 '+max(7,min(w,h)*.015)+'px monospace';c.fillStyle='#d8bbff';c.textAlign='center';for(let i=0;i<20;i++){const k=hash(i,3),a=i*2.4+t*.9,rad=r*(.09+.50*k);c.globalAlpha=energy*(.18+.48*k);c.fillText(i%2?'1':'0',x+cos(a)*rad,y+sin(a)*rad*.63)}c.restore()}
 }
 function artScene(t){
  const time=reduced?0:t,slot=Math.floor(time/4.6)%art.length,within=time%4.6,fade=reduced?0:smooth((within-3.7)/.9),entry=reduced?1:smooth(t/.65);
  const aw=min(w*.95,h*1.67),ah=aw*art[0].height/art[0].width,x=(w-aw)/2,y=(h-ah)/2;
  function panel(idx,a){c.save();c.globalAlpha=a*entry;c.translate(w*.5,h*.5);if(!reduced){const scale=1+.035*sin(t*.65+idx);c.scale(scale,scale);if(idx===1)c.rotate(.04*sin(t*.53))}c.drawImage(art[idx],-aw/2,-ah/2,aw,ah);c.restore()}
  panel(slot,1-fade);if(fade>0)panel((slot+1)%art.length,fade);
  if(!reduced){const tick=Math.floor(t*7),s=max(0,sin(t*2.4)-.8)*2.8;if(s>.02)for(let i=0;i<6;i++){const yy=y+hash(i,tick,12)*ah,hh=2+hash(i,tick,17)*ah*.035;c.save();c.beginPath();c.rect(x,yy,aw,hh);c.clip();c.globalAlpha=s*.46;c.drawImage(art[slot],x+(hash(i,tick,18)-.5)*aw*.065,y,aw,ah);c.restore()}}
  c.save();c.globalAlpha=.58*entry;c.font='600 '+max(8,min(13,w*.012))+'px monospace';c.fillStyle='#bca8d6';c.fillText(['SIGNAL // OCULUS','SIGNAL // EVENT HORIZON','SIGNAL // LATTICE'][slot],max(18,x),max(h*.15,y-15));c.textAlign='right';c.fillText('03 // FARLAND',min(w-18,x+aw),min(h*.88,y+ah+20));c.restore();
 }
 function draw(){
  if(dead||!g)return;const t=reduced?0:clock;
  if(phase==='intro'||phase==='ready'){background(t,.18);cubes(t);
   if(!reduced&&sin(t*3.2)>.91){const tick=Math.floor(t*9);c.save();c.globalAlpha=.19;for(let i=0;i<7;i++){const y=hash(i,tick,8)*h;c.fillStyle=i%3?'#9172b7':'#c19cff';c.fillRect(hash(i,tick,9)*w*.7,y,w*(.06+hash(i,tick,10)*.23),1+hash(i,tick,11)*3)}c.restore()}
  }else if(phase==='sequence'){background(t,.78);if(age<1.32)cubes(t,clamp(age/1.16));binary(age);hands(age,1-smooth((age-5.20)/.60));if(age>5.20)artScene(age-5.20)}
  else if(phase==='art'){background(t,.72,true);artScene(reduced?1:age+.60)}
 }
 function showReady(){if(phase!=='intro')return;setStage('ready');go.hidden=false;audio.cue('ready');if(document.activeElement===root||document.activeElement===replay)go.focus({preventScroll:true})}
 function start(){if(phase!=='ready'||go.hidden||dead)return;if(!reduced)seedParticles();go.hidden=true;picks.forEach(b=>b.hidden=true);hover=-1;root.focus({preventScroll:true});audio.cue('break');if(reduced){setStage('art');draw();return}handCue=false;setStage('sequence');draw()}
 function loop(now){raf=0;if(dead||document.hidden)return;const dt=last?min(.10,max(0,(now-last)/1000)):0;last=now;clock+=dt;age+=dt;if((phase==='intro'||phase==='ready')&&clock>=pulseAt){pulseAt=clock+2.7;audio.cue('pulse')}if(phase==='intro'&&age>=START)showReady();if(phase==='sequence'){if(age>=1.55&&!handCue){handCue=true;audio.cue('hands')}if(age>=ART){setStage('art');audio.cue('art')}}draw();raf=requestAnimationFrame(loop)}
 function restart(){cancelAnimationFrame(raf);raf=0;last=0;clock=0;pulseAt=.25;hover=-1;particles=[];handCue=false;go.hidden=true;picks.forEach(b=>b.hidden=false);setStage('intro');audio.cue('entry');if(reduced)showReady();draw();if(!reduced&&!document.hidden)raf=requestAnimationFrame(loop)}
 function visibility(){cancelAnimationFrame(raf);raf=0;last=0;audio.visibility();if(!document.hidden&&!reduced&&!dead)raf=requestAnimationFrame(loop)}
 function destroy(){if(dead)return;dead=true;abort.abort();cancelAnimationFrame(raf);audio.destroy();screen.remove();root.classList.remove('violet-active')}
 back.addEventListener('click',onBack,opts);exit.addEventListener('click',onExit,opts);go.addEventListener('click',start,opts);replay.addEventListener('click',restart,opts);mute.addEventListener('click',()=>{sound=!sound;audio.setSound(sound);syncSound();onSound(sound)},opts);window.addEventListener('resize',layout,opts);document.addEventListener('visibilitychange',visibility,opts);
 syncSound();root.classList.add('violet-active');root.append(screen);root.focus({preventScroll:true});layout();restart();
 return {destroy};
};
})();
