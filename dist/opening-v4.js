/* Farland opening, phase 04 — original procedural motion and sound, no external dependencies. */
(()=>{'use strict';
const root=document.getElementById('farland-opening-v4'), html=document.documentElement;
if(!root||!html.classList.contains('farland-opening-v4'))return;
if(typeof window.createFarlandLanguageGate!=='function'){html.classList.remove('farland-opening-v4');root.remove();return;}
const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),studio=document.getElementById('studio');
if(!ctx){html.classList.remove('farland-opening-v4');root.remove();return;}
const soundBtn=root.querySelector('[data-sound]'),replayBtn=root.querySelector('[data-replay]'),exitBtn=root.querySelector('[data-exit]');
const texts={fa:['پخش با صدا','قطع صدا','پخش دوباره','رد کردن','ورود به سایت','نمای نهایی','قرمز','آبی روشن','بنفش','سبز','زرد','نارنجی','مشکی','صورتی'],en:['Play with sound','Mute sound','Replay','Skip','Enter site','Final view','Red','Light blue','Purple','Green','Yellow','Orange','Black','Pink'],ja:['音声付きで再生','消音','リプレイ','スキップ','サイトへ','最終画面','赤','水色','紫','緑','黄色','オレンジ','黒','ピンク'],ru:['Включить звук','Без звука','Повторить','Пропустить','На сайт','Финальный кадр','Красный','Голубой','Фиолетовый','Зелёный','Жёлтый','Оранжевый','Чёрный','Розовый']};
texts.es=['Activar sonido','Silenciar','Repetir','Saltar','Entrar al sitio','Vista final','Rojo','Azul claro','Violeta','Verde','Amarillo','Naranja','Negro','Rosa'];texts.ko=['소리 켜기','음소거','다시 재생','건너뛰기','사이트 입장','최종 화면','빨강','하늘색','보라','초록','노랑','주황','검정','분홍'];
texts.zh=['开启声音','静音','重新播放','跳过','进入网站','最终画面','红色','浅蓝色','紫色','绿色','黄色','橙色','黑色','粉色'];
const introLabels={
 fa:['انیمیشن آغازین فارلند','اگر مرورگر پخش خودکار را مسدود کند، صدا با نخستین کلیک عادی فعال می‌شود.'],
 en:['Farland opening','Audio starts on the first interaction if autoplay is blocked.'],
 ja:['Farland オープニング','自動再生がブロックされている場合は、最初の操作で音声が流れます。'],
 ru:['Заставка Farland','Если автовоспроизведение заблокировано, звук включится при первом нажатии.'],
 es:['Introducción de Farland','Si se bloquea la reproducción automática, el sonido se activará al primer toque.'],
 ko:['Farland 오프닝','자동 재생이 차단된 경우 처음 화면을 누르면 소리가 켜집니다.'],
 zh:['Farland 开场动画','如果浏览器阻止自动播放，首次点击后将开启声音。']
};
let lang=new URLSearchParams(location.search).get('lang');try{lang=lang||localStorage.getItem('farland-language')}catch{}lang=window.FarlandLocale?.(lang)??lang;lang=Object.hasOwn(texts,lang)?lang:'fa';let words=texts[lang];root.lang=lang;root.dir=lang==='fa'?'rtl':'ltr';
const preview=root.hasAttribute('data-preview'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors=['#e42a36','#53c7f4','#8b42dc','#2fb95e','#f6d22d','#ff8b22','#141414','#f063b0'];
const T={gather:.46,hold:3.15,pulse1:3.22,pulse2:3.83,burst:4.54,white:6.12,drop:6.31,land:7.43,crack:7.81,split:8.05,arrival:9.35,stagger:.078,end:10.35};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},out=x=>1-(1-clamp(x))**3,inout=x=>(x=clamp(x),x<.5?4*x*x*x:1-(-2*x+2)**3/2), TAU=Math.PI*2;
let W=1,H=1,D=1,M=1,raf=0,origin=0,t=0,lastFrame=0,paused=0,finished=false,closed=false,started=false,enabled=false,audioStart=0,hover=-1,keyFocus=-1,phase='energy';
let seed=902718;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const particles=Array.from({length:1020},(_,i)=>({edge:i%4,start:.46+rand()*1.88,duration:.65+rand()*.99,u:rand(),v:rand(),curve:(rand()-.5)*.52,twist:(rand()-.5)*1.7,r:.40+rand()**2*2.45,light:.40+rand()*.60,phase:rand()*TAU}));
const embers=Array.from({length:390},()=>({a:rand()*TAU,s:.15+rand()*.85,r:.35+rand()**2*3.1,life:.45+rand()*.55,spin:(rand()-.5)*.8}));
const fragments=Array.from({length:144},(_,i)=>({a:rand()*TAU,v:.25+rand()*.75,r:1+rand()**2*4.8,spin:rand()*TAU,rot:(rand()-.5)*9,color:colors[i%8]}));
const filaments=Array.from({length:76},(_,i)=>({a:i*TAU/76+(rand()-.5)*.06,reach:.32+rand()*.95,width:.35+rand()*2.0,phase:rand()*TAU,bend:(rand()-.5)*.48,hot:rand()}));
const orbitMotes=Array.from({length:92},()=>({a:rand()*TAU,z:rand()*2-1,s:.45+rand()*1.9,p:rand()*TAU}));
const hoverScale=Array(8).fill(1),hoverLift=Array(8).fill(0),targets=[];
let ac,limiter,bus,analyser,noiseBuffer,detonationBuffer,peakSamples,scoreNodes=new Set(),audioGeneration=0,peak=0;

const themeIds=['red','cyan','violet','green','yellow','orange','black','pink'];
const themeCopy={
 fa:['تم رنگی خود را انتخاب کنید','تم انتخاب شد'],
 en:['Choose your color theme','Theme selected'],
 ja:['カラーテーマを選択してください','テーマを選択しました'],
 ru:['Выберите цветовую тему','Тема выбрана'],
 es:['Elige tu tema de color','Tema seleccionado'],
 zh:['请选择主题颜色','已选择主题'],
 ko:['색상 테마를 선택하세요','테마를 선택했습니다']
};
const themeTitle=document.createElement('h2');themeTitle.className='opening-theme-title';themeTitle.hidden=true;
const themeStatus=document.createElement('p');themeStatus.className='sr';themeStatus.setAttribute('role','status');themeStatus.setAttribute('aria-live','polite');
root.append(themeTitle,themeStatus);
let themeAge=0,themeIndex=0,chosenTheme=-1,themeTimer=0,themeStarted=false,redFlow=null,overlayFlow=null;
function themeText(){const c=themeCopy[lang]||themeCopy.en;themeTitle.lang=lang;themeTitle.dir=lang==='fa'?'rtl':'ltr';themeTitle.textContent=chosenTheme<0?c[0]:c[1]+' · '+words[6+chosenTheme];}
function themeColor(i){themeIndex=i;themeTitle.style.color=colors[i];themeTitle.style.setProperty('--theme-title-edge',i===4?'#977800':i===1?'#287b9b':'transparent');}
function themeTick(i){if(!enabled||!bus||ac?.state!=='running'||document.hidden)return;const at=ac.currentTime+.012;noise(at,3300+i*180,770,.060,.045,0,.003,'bandpass',1.8);tone(at,540+i*29,440+i*23,.055,.033,0,'sine',.003);}
function themeSlam(){if(!enabled||!bus||ac?.state!=='running'||document.hidden)return;const at=ac.currentTime+.013;tone(at,112,39,.32,.32,0,'sine',.003);noise(at,2900,105,.24,.21,0,.004,'lowpass',.8);noise(at+.009,5800,1150,.072,.10,0,.002,'bandpass',1.6);}
function stopThemeTimer(){if(themeTimer){clearTimeout(themeTimer);themeTimer=0;}}
function scheduleThemeTick(){stopThemeTimer();if(closed||!themeStarted||chosenTheme>=0||reduced)return;themeTimer=setTimeout(()=>{themeTimer=0;if(closed||!themeStarted||chosenTheme>=0)return;if(!document.hidden){themeColor((themeIndex+1)%colors.length);themeTick(themeIndex);}scheduleThemeTick();},1040);}
function resetTheme(){overlayFlow?.destroy();overlayFlow=null;redFlow?.destroy();redFlow=null;stopThemeTimer();themeStarted=false;themeAge=0;chosenTheme=-1;themeIndex=0;themeTitle.hidden=true;themeTitle.classList.remove('opening-theme-hit');themeStatus.textContent='';for(const b of targets)b.setAttribute('aria-pressed','false');}
function beginTheme(){if(themeStarted)return;finished=true;phase='done';themeStarted=true;themeAge=reduced?.42:0;chosenTheme=-1;releaseAudio();if(enabled&&ac?.state==='running')makeBus();themeText();themeColor(0);themeTitle.hidden=false;themeTitle.classList.remove('opening-theme-hit');void themeTitle.offsetWidth;themeTitle.classList.add('opening-theme-hit');themeSlam();syncUI();scheduleThemeTick();}
function returnToThemes(){
  if(closed)return;
  resetTheme();hover=-1;keyFocus=-1;hoverScale.fill(1);hoverLift.fill(0);
  delete html.dataset.farlandTheme;try{localStorage.removeItem('farland-theme-v1');}catch{}
  beginTheme();themeStatus.textContent=themeTitle.textContent;root.focus({preventScroll:true});render(t);animateHover();
}
const themeLoadError={
  fa:'تم بارگیری نشد. صفحه را تازه کنید یا مکعب دیگری را انتخاب کنید.',
  en:'Theme unavailable. Reload the page or choose another cube.',
  ja:'テーマを読み込めませんでした。再読み込みするか、別のキューブを選択してください。',
  ru:'Тема не загрузилась. Обновите страницу или выберите другой куб.',
  es:'No se pudo cargar el tema. Recarga la página o elige otro cubo.',
  ko:'테마를 불러오지 못했습니다. 새로고침하거나 다른 큐브를 선택하세요.',
  zh:'主题加载失败。请刷新页面或选择另一个方块。'
};
function showThemeLoadError(){
  returnToThemes();
  stopThemeTimer();
  themeTitle.textContent=themeLoadError[lang];
  themeStatus.textContent=themeTitle.textContent;
}
function chooseTheme(i){
  if(!themeStarted||!finished||!themeIds[i]||overlayFlow||redFlow?.blocksScene())return;
  if(i===0&&redFlow?.active())return;
  redFlow?.destroy();redFlow=null;chosenTheme=i;stopThemeTimer();themeColor(i);themeText();themeStatus.textContent=themeTitle.textContent;
  for(let j=0;j<targets.length;j++)targets[j].setAttribute('aria-pressed',String(j===i));
  const id=themeIds[i];
  const factory={red:window.createFarlandRedMode,cyan:window.createFarlandCyanMode,violet:window.createFarlandVioletMode,black:window.createFarlandBlackMode};
  const common={root,lang,reduced,sound:wanted,onExit:exit,onBack:returnToThemes};
  try{
    if(Object.hasOwn(factory,id)){
      if(typeof factory[id]!=='function')throw new Error('Missing theme script');
      releaseAudio();
      if(id==='red'){
        redFlow=factory.red({...common,canvas,onPhase:()=>{syncUI();render(t);}});
        redFlow.start();
      }else{
        overlayFlow=factory[id]({...common,colors,geometry,drawScene,rotate:rot,
          themeIds,names:words.slice(6),onSelect(i){returnToThemes();chooseTheme(i);},
          initial:packedPositions(geometry()).map((pos,i)=>({pos,scale:hoverScale[i],lift:hoverLift[i]})),
          onSound(value){
            wanted=value;rememberSound();
            if(!wanted){enabled=false;releaseAudio();}else trySound();
            syncUI();
          }
        });
        if(!overlayFlow)throw new Error('Could not start theme');
      }
    }else{
      if(enabled&&ac?.state==='running'&&!bus)makeBus();
      uiSound(i,true);
    }
  }catch(error){
    console.warn('Farland could not start the '+id+' theme.',error);
    showThemeLoadError();
    return;
  }
  html.dataset.farlandTheme=id;
  try{localStorage.setItem('farland-theme-v1',id);}catch{}
  syncUI();render(t);
}

let wanted=true;try{wanted=localStorage.getItem('farland-opening-muted')!=='true'}catch{}
function rememberSound(){try{localStorage.setItem('farland-opening-muted',String(!wanted))}catch{}}
function enableSound(){if(closed||!wanted||enabled||ac?.state!=='running'||document.hidden)return;enabled=true;makeBus();if(!finished&&!reduced&&phase!=='language'){audioStart=ac.currentTime-t+.08;scheduleScore(audioStart,phase);origin=performance.now()-t*1000+80;}syncUI();}
function trySound(){if(!wanted||closed||enabled||document.hidden)return;unlock().then(ok=>{if(ok)enableSound();}).catch(()=>{});}
function unlockOnGesture(e){if(!e.isTrusted||!wanted||closed||enabled||e.target?.closest?.('[data-sound],[data-exit]')||e.key==='Escape'||e.key==='Tab')return;trySound();}
function releaseAudio(){audioGeneration++;for(const n of scoreNodes){try{n.stop()}catch{}}scoreNodes.clear();if(bus){try{bus.disconnect()}catch{}bus=null;}audioStart=0;}
async function unlock(){const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return false;try{if(!ac){ac=new Engine({latencyHint:'interactive'});limiter=ac.createDynamicsCompressor();limiter.threshold.value=-11;limiter.knee.value=14;limiter.ratio.value=9;limiter.attack.value=.002;limiter.release.value=.13;analyser=ac.createAnalyser();analyser.fftSize=1024;limiter.connect(analyser).connect(ac.destination);noiseBuffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*5),ac.sampleRate);let n=12345;const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;a[i]=n/2147483648-1;}}await ac.resume();return ac.state==='running';}catch{return false;}}
function makeBus(){bus=ac.createGain();bus.gain.value=.84;bus.connect(limiter);}
function route(n,env,pan){let p;if(ac.createStereoPanner){p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1);env.connect(p).connect(bus);}else env.connect(bus);scoreNodes.add(n);n.onended=()=>{scoreNodes.delete(n);try{n.disconnect();env.disconnect();p?.disconnect()}catch{}};}
function envShape(param,at,dur,vol,attack=.01){param.setValueAtTime(.0001,at);param.exponentialRampToValueAtTime(Math.max(.0002,vol),at+Math.min(attack,dur*.8));param.exponentialRampToValueAtTime(.0001,at+dur);}
function tone(at,from,to,dur,vol,pan=0,type='sine',attack=.008){if(!bus||at<ac.currentTime+.004)return;const n=ac.createOscillator(),e=ac.createGain();n.type=type;n.frequency.setValueAtTime(Math.max(18,from),at);n.frequency.exponentialRampToValueAtTime(Math.max(18,to),at+dur);envShape(e.gain,at,dur,vol,attack);n.connect(e);route(n,e,pan);n.start(at);n.stop(at+dur+.014);}
function noise(at,from,to,dur,vol,pan=0,attack=.02,type='bandpass',Q=.8){if(!bus||at<ac.currentTime+.004)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),e=ac.createGain();n.buffer=noiseBuffer;f.type=type;f.Q.value=Q;f.frequency.setValueAtTime(from,at);f.frequency.exponentialRampToValueAtTime(to,at+dur);envShape(e.gain,at,dur,vol,attack);n.connect(f).connect(e);route(n,e,pan);n.start(at);n.stop(at+dur+.014);}
function rumble(at,dur,vol){tone(at,61,29,dur,vol,0,'sine',.015);tone(at+.014,93,42,dur*.8,vol*.28,0,'triangle',.022);noise(at,165,44,dur,vol*.65,0,.019,'lowpass');}
function heartbeat(at,vol){tone(at,91,38,.24,vol,0,'sine',.006);noise(at,165,61,.20,vol*.48,0,.012,'lowpass');tone(at+.155,76,34,.22,vol*.71,0,'sine',.008);noise(at+.155,135,55,.18,vol*.31,0,.01,'lowpass');tone(at+.013,290,144,.095,.035,0,'triangle');}
function fracture(at,vol){noise(at,7800,950,.22,vol,-.1,.004,'highpass');noise(at+.017,2200,210,.34,vol*.7,.12,.006);tone(at,180,63,.29,vol*.54,0,'triangle',.006);for(let i=0;i<9;i++){const off=.017+i*.024;noise(at+off,5800-i*240,700,.072,vol*.27,Math.sin(i*2.4)*.82,.003,'bandpass',2.1);tone(at+off,1480+i*135,500+i*38,.095,vol*.055,Math.sin(i*2.4)*.82,'triangle',.003);}}
function landSound(at,i,big=false){const pan=big?0:(i-3.5)/4.5,vol=big?.72:.26;
  tone(at,big?126:138+i*6,big?29:51+i*3,big?.77:.28,vol,pan,'sine',.006);tone(at+.008,big?218:243+i*9,big?48:98+i*4,big?.28:.14,vol*.27,pan,'triangle',.003);noise(at,big?3800:4700,100,big?.38:.17,vol*.66,pan,.004,'lowpass');noise(at+.008,8600,2300,.087,vol*.27,pan,.002,'highpass');if(big){rumble(at+.035,.94,.31);noise(at+.07,340,84,.48,.26,0,.024,'lowpass');}else{tone(at+.012,440*2**([0,2,3,5,7,9,10,12][i]/12),440*2**([0,2,3,5,7,9,10,12][i]/12)*.98,.26,.066,pan,'sine',.004);}}
function detonation(at){
  if(!bus||at<ac.currentTime+.004)return;
  // Original synthesized SFX: irregular low/mid/high pressure and debris instead of a pitched zap.
  const dur=1.65, rate=ac.sampleRate, length=Math.ceil(rate*dur), buffer=detonationBuffer||ac.createBuffer(2,length,rate);
  if(!detonationBuffer)for(let ch=0;ch<2;ch++){
    const samples=buffer.getChannelData(ch);let seed=173811+ch*3097, slow=0,mid=0,high=0,tail=0;
    const k1=1-Math.exp(-2*Math.PI*95/rate),k2=1-Math.exp(-2*Math.PI*570/rate),k3=1-Math.exp(-2*Math.PI*3200/rate);
    for(let i=0;i<length;i++){
      const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const white=seed/2147483648-1;
      slow+=k1*(white-slow);mid+=k2*(white-mid);high+=k3*(white-high);tail+=.004*(white-tail);
      const gate=Math.min(1,t/.0018), crack=Math.exp(-t*44), slam=Math.exp(-t*8), body=Math.exp(-t*3.0), grow=(1-Math.exp(-t*39));
      const turbulence=.72+.13*Math.sin(t*49+ch)+.10*Math.sin(t*81+ch*.6)+.05*Math.sin(t*133);
      const echo1=t>.145+ch*.026?Math.exp(-(t-.145-ch*.026)*13)*.36:0;
      const echo2=t>.31+(1-ch)*.044?Math.exp(-(t-.31-(1-ch)*.044)*9)*.18:0;
      const air=white-high, mids=high-mid, lows=mid-slow;
      const pressure=(slow*4.0+tail*1.6)*body*grow*turbulence;
      const blast=(air*.38+mids*.78)*crack+(mids*.76+lows*1.65)*slam+(lows*.85+mids*.37)*body*grow*turbulence;
      samples[i]=Math.tanh((pressure+blast+(mids*.75+lows*1.4)*(echo1+echo2))*1.7)*gate*Math.min(1,(dur-t)/.15);
    }
  }
  detonationBuffer=buffer;const source=ac.createBufferSource(),g=ac.createGain();source.buffer=buffer;g.gain.value=1.05;source.connect(g);g.connect(bus);scoreNodes.add(source);source.onended=()=>{scoreNodes.delete(source);try{source.disconnect();g.disconnect()}catch{}};source.start(at);
  tone(at,105,30,.85,.80,0,'sine',.003);tone(at+.018,65,26,1.30,.43,0,'sine',.008);
  noise(at,15500,2400,.13,.76,0,.002,'highpass',.6);noise(at+.006,2400,100,.89,.48,0,.006,'lowpass',.68);
  for(let i=0;i<24;i++){const delay=.045+i*.037,pan=Math.sin(i*2.399)*.93;noise(at+delay,4800+(i%4)*1230,490+i*48,.085+(i%3)*.025,.13*Math.exp(-i*.07),pan,.0018,'bandpass',1.6);}
  noise(at+.11,1700,105,1.36,.34,-.78,.05,'lowpass',.7);noise(at+.18,2000,91,1.29,.32,.81,.062,'lowpass',.7);
}
function scheduleScore(start,part='energy'){
  // A dense but controlled mix: four stereo particle streams, sub-bass, two double heartbeats,
  // a three-layer detonation, falling mass, material crack, eight separated impacts and harmonic tail.
  const at=v=>start+v;
  if(part==='energy'){
  noise(at(.46),105,6400,2.73,.40,0,2.35);tone(at(.52),34,92,2.69,.31,0,'sine',2.28);tone(at(.70),115,386,2.48,.09,0,'triangle',2.03);noise(at(.61),290,3400,2.51,.21,-.74,2.1);noise(at(.75),340,5000,2.35,.22,.76,1.96);
  for(let i=0;i<62;i++){const q=i/61,st=.60+q*2.47+.037*Math.sin(i*5.2),pan=Math.cos(i*2.399)*(1-q*.76),freq=970+q*1950+440*Math.sin(i*4.72);tone(at(st),freq,freq*.75,.08+.09*(1-q),.018+.021*q,pan,'sine',.002);if(i%3===0)noise(at(st),4600,1850,.10,.035,pan,.007,'bandpass',2.3);}
  tone(at(2.72),52,42,1.70,.23,0,'sine',.27);noise(at(2.98),900,170,1.32,.095,0,.23);heartbeat(at(T.pulse1),.59);heartbeat(at(T.pulse2),.73);noise(at(4.05),320,10400,.35,.40,0,.31);tone(at(4.04),118,630,.36,.25,0,'sine',.32);tone(at(4.22),410,1250,.18,.08,0,'triangle',.15);
  // Detonation: a broadband crack, compressed pressure wave, expanding fire and stereo decay.
  detonation(at(T.burst));
  return;
  }
  noise(at(T.drop),5100,220,.99,.44,0,.86);tone(at(T.drop),210,65,1.10,.19,0,'triangle',.88);landSound(at(T.land),0,true);
  fracture(at(T.crack),.51);noise(at(T.split),1700,6800,.32,.28,0,.058);tone(at(T.split),95,248,.29,.085,0,'triangle');
  for(let i=0;i<8;i++){const end=T.arrival+i*T.stagger,pan=(i-3.5)/4.6;noise(at(T.split+.06+i*.035),2800,410,.70,.09,pan,.24);landSound(at(end),i);}
  // No score or musical tail in the color selection stage.
}
function uiSound(i,select=false){if(!enabled||!bus||!ac||ac.state!=='running'||!finished)return;const at=ac.currentTime+.008,f=392*2**([0,2,3,5,7,9,10,12][i]/12),pan=(i-3.5)/5;noise(at,select?4200:2300,500,select?.15:.08,select?.13:.07,pan,.003);tone(at,f*.96,f,.17,select?.12:.055,pan,'sine',.008);tone(at+.014,f*2,f*1.99,.12,select?.045:.019,pan,'triangle',.006);}
function readPeak(){if(!analyser||!enabled)return;const a=peakSamples||(peakSamples=new Float32Array(analyser.fftSize));analyser.getFloatTimeDomainData(a);for(const n of a)peak=Math.max(peak,Math.abs(n));}
const sprite=document.createElement('canvas');sprite.width=sprite.height=64;{const p=sprite.getContext('2d'),g=p.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.10,'rgba(255,255,255,.9)');g.addColorStop(.27,'rgba(221,238,255,.32)');g.addColorStop(.60,'rgba(137,184,255,.055)');g.addColorStop(1,'rgba(100,150,255,0)');p.fillStyle=g;p.fillRect(0,0,64,64);}
function glow(x,y,r,alpha=1){if(r<=0||alpha<=0)return;ctx.globalAlpha=clamp(alpha);ctx.drawImage(sprite,x-r,y-r,2*r,2*r);ctx.globalAlpha=1;}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);ctx.fillStyle=color;ctx.fill();}
function pulseAt(time,at){const x=(time-at)/.16;return Math.exp(-x*x*2.0)+.47*Math.exp(-(((time-at-.155)/.11)**2)*2.2);}
function particlePosition(p,q){const angle=(p.edge===0?-2.36:p.edge===1?-.785:p.edge===2?2.36:.785);const x0=(p.edge%2===0?-1:1)*W*(.51+.06*p.v),y0=(p.edge<2?-1:1)*H*(.50+.08*p.u);const theta=p.twist*Math.sin(Math.PI*q)*.62;const d=(1-q)**1.10;const x=x0*Math.cos(theta)-y0*Math.sin(theta),y=x0*Math.sin(theta)+y0*Math.cos(theta);const curl=Math.sin(q*Math.PI)*p.curve*M*.36;return [W/2+x*d+Math.cos(angle+Math.PI/2)*curl,H/2+y*d+Math.sin(angle+Math.PI/2)*curl];}
function convergence(time){const cx=W/2,cy=H/2,progress=smooth((time-T.gather)/(T.hold-T.gather));const base=M*(.006+.069*progress),beat=time>=3?pulseAt(time,T.pulse1)+pulseAt(time,T.pulse2):0,compression=smooth((time-(T.burst-.18))/.15),rad=base*(1+.24*beat+.025*Math.sin(time*38))*(1-.64*compression);ctx.save();ctx.globalCompositeOperation='lighter';
  for(const p of particles){const q=(time-p.start)/p.duration;if(q<=0||q>=1)continue;const fade=smooth(q/.10)*smooth((1-q)/.13);const u=1-(1-q)**1.52;const [x,y]=particlePosition(p,u),[px,py]=particlePosition(p,Math.max(0,u-.009-.018*q));const rr=p.r*(.60+.58*q)*Math.min(1.5,Math.max(.7,M/650));ctx.globalAlpha=fade*p.light;ctx.strokeStyle='#d8ecff';ctx.lineWidth=Math.max(.40,rr*.65);ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,rr*.72,0,TAU);ctx.fill();ctx.globalAlpha=1;if(p.r>1.05)glow(x,y,rr*5.8,fade*p.light*.70);}
  if(progress>.015){
    // Swirling halo filaments and suspended sparks create a layered energy sphere.
    for(let i=0;i<4;i++){const tilt=.17+i*.21,rr=rad*(1.26+i*.15),ang=time*(.8+i*.19)+i*1.52;ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.beginPath();ctx.ellipse(0,0,rr,rr*tilt,0,.1+i*.5,Math.PI*1.67+i*.5);ctx.strokeStyle='rgba(161,200,255,'+(.15*progress+.10*beat)+')';ctx.lineWidth=.85+i*.17;ctx.stroke();ctx.restore();}
    for(const p of orbitMotes){const a=p.a+time*(.82+.35*p.z), rr=rad*(1.12+.33*Math.sin(p.p+time*2.2))*(1+.11*beat),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*(.65+.25*p.z);glow(x,y,p.s*3.9,progress*(.19+.42*(.5+.5*Math.sin(time*9+p.p))));}
    glow(cx,cy,rad*(5.1+beat*.8),.36*progress+.16*beat);glow(cx,cy,rad*2.5,.85*progress);const halo=ctx.createRadialGradient(cx,cy,rad*.71,cx,cy,rad*1.55);halo.addColorStop(0,'rgba(255,255,255,0)');halo.addColorStop(.28,'rgba(224,240,255,.29)');halo.addColorStop(.52,'rgba(180,211,255,.07)');halo.addColorStop(1,'rgba(180,211,255,0)');ellipse(cx,cy,rad*1.55,rad*1.55,halo);
    for(let i=0;i<64;i++){const a=i*2.399+time*(.55+(i%3)*.19),stretch=rad*(1.05+.25*Math.sin(i*12.31+time*7)),f=.13+.26*(.5+.5*Math.sin(i*6.52+time*11));glow(cx+Math.cos(a)*stretch,cy+Math.sin(a)*stretch,1.5+(i%4)*.48,f*progress);}
    const core=ctx.createRadialGradient(cx-rad*.15,cy-rad*.18,0,cx,cy,Math.max(1,rad));core.addColorStop(0,'#fff');core.addColorStop(.77,'#fff');core.addColorStop(.94,'#f2f8ff');core.addColorStop(1,'rgba(216,233,255,.80)');ellipse(cx,cy,rad,rad,core);
    if(beat>.05){for(let k=0;k<3;k++){ctx.strokeStyle='rgba(210,235,255,'+clamp(beat*(.28-k*.07))+')';ctx.lineWidth=(1.7-k*.4)*Math.max(.65,M/750);ctx.beginPath();ctx.arc(cx,cy,rad*(1.45+k*.27+beat*.40),0,TAU);ctx.stroke();}}
    if(compression>.01){glow(cx,cy,base*3.3,compression*.44);ctx.strokeStyle='rgba(214,239,255,'+(compression*.52)+')';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,base*(2.0-1.52*compression),0,TAU);ctx.stroke();}
  }ctx.restore();}
// Generate the identical fire/smoke texture data off the main animation thread.
// A small procedural fallback is available immediately, even under restrictive CSP.
const fireSprites=Array(9),smokeSprites=Array(9);
const FIRE_PALETTE=[[0,40,4,0],[.16,115,15,2],[.34,224,49,2],[.52,255,104,5],[.70,255,182,17],[.88,255,237,92],[1,255,253,206]];
function hashNoise(x,y,k){let n=(Math.imul(x+307,374761393)+Math.imul(y+521,668265263)+Math.imul(k+17,2246822519))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function valueNoise(x,y,k){const ix=Math.floor(x),iy=Math.floor(y),u=smooth(x-ix),v=smooth(y-iy);return mix(mix(hashNoise(ix,iy,k),hashNoise(ix+1,iy,k),u),mix(hashNoise(ix,iy+1,k),hashNoise(ix+1,iy+1,k),u),v);}
function fbm(x,y,k){let a=.53,sum=0;for(let i=0;i<5;i++){sum+=a*valueNoise(x,y,k+i*31);x=x*2.03+1.7;y=y*2.03-2.1;a*=.50;}return sum;}
function paletteAt(q){const stops=FIRE_PALETTE;q=clamp(q);for(let i=1;i<stops.length;i++){if(q<=stops[i][0]){const a=stops[i-1],b=stops[i],t=(q-a[0])/(b[0]-a[0]);return [mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)];}}return [255,253,206];}
function makeVolume(k,n){
 const fire=new Uint8ClampedArray(n*n*4),smoke=new Uint8ClampedArray(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const nx=(x+.5-n/2)/(n/2),ny=(y+.5-n/2)/(n/2),r=Math.hypot(nx,ny),i=(y*n+x)*4;
  if(r>=1)continue;
  const a=fbm(nx*3.8+k*.83,ny*3.8-k*.41,k*17),b=fbm(nx*7.8+2.4,ny*7.8-1.9,k*37+11);
  const density=(1-r)+(.55*a+.22*b-.39)*.84,edge=smooth((1-r)/.19),alpha=smooth(density/.23)*edge;
  const heat=clamp(density*.79+a*.58+b*.11-.11),[red,green,blue]=paletteAt(heat);
  fire[i]=red;fire[i+1]=green;fire[i+2]=blue;fire[i+3]=alpha*255;
  const soot=clamp((a*.65+b*.35)*1.15);smoke[i]=30+soot*45;smoke[i+1]=17+soot*25;smoke[i+2]=12+soot*17;smoke[i+3]=alpha*soot*200;
 }
 return {k,n,fire,smoke};
}
function volumeCanvas(n,data){
 const a=document.createElement('canvas');a.width=a.height=n;const c=a.getContext('2d'),im=c.createImageData(n,n);im.data.set(data);c.putImageData(im,0,0);return a;
}
let fallbackFire=null,fallbackSmoke=null,volumeWorker=null,volumeURL=null,volumeTimer=0,volumeReady=0;
function installVolume(v){
 if(!v||v.k<0||v.k>=9||fireSprites[v.k])return;
 fireSprites[v.k]=volumeCanvas(v.n,v.fire);smokeSprites[v.k]=volumeCanvas(v.n,v.smoke);volumeReady++;
}
function releaseVolumeWorker(){
 if(volumeWorker){volumeWorker.terminate();volumeWorker=null;}
 if(volumeURL){URL.revokeObjectURL(volumeURL);volumeURL=null;}
}
function stopVolumes(){releaseVolumeWorker();if(volumeTimer){clearTimeout(volumeTimer);volumeTimer=0;}}
function queueVolumes(){
 if(closed||volumeReady===9||volumeTimer)return;
 volumeTimer=setTimeout(()=>{volumeTimer=0;if(closed)return;
  const k=fireSprites.findIndex(v=>!v);
  if(k>=0){installVolume(makeVolume(k,144));queueVolumes();}
 },90);
}
function prepareVolumes(){
 if(!fallbackFire){const v=makeVolume(0,48);fallbackFire=volumeCanvas(v.n,v.fire);fallbackSmoke=volumeCanvas(v.n,v.smoke);}
 if(closed||volumeReady===9||volumeWorker||volumeTimer)return;
 try{
  if(typeof Worker==='undefined'||typeof Blob==='undefined')throw Error('Worker unavailable');
  const code='const clamp='+clamp.toString()+';const mix='+mix.toString()+';const smooth='+smooth.toString()+';const FIRE_PALETTE='+JSON.stringify(FIRE_PALETTE)+';\n'+[hashNoise,valueNoise,fbm,paletteAt,makeVolume].map(fn=>fn.toString()).join('\n')+'\nfor(let k=0;k<9;k++){const v=makeVolume(k,144);self.postMessage(v,[v.fire.buffer,v.smoke.buffer]);}';
  volumeURL=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));volumeWorker=new Worker(volumeURL);
  volumeWorker.onmessage=e=>{if(closed)return;try{installVolume(e.data);if(volumeReady===9)releaseVolumeWorker();}catch{releaseVolumeWorker();queueVolumes();}};
  volumeWorker.onerror=e=>{e.preventDefault?.();releaseVolumeWorker();queueVolumes();};
 }catch{releaseVolumeWorker();queueVolumes();}
}
const fireLobes=Array.from({length:37},(_,i)=>({a:i*2.399963+rand()*.36,s:.27+rand()*.70,v:.44+rand()*.59,r:.65+rand()*.48,spin:(rand()-.5)*1.4,delay:rand()*.08,k:i%9}));
const smokeLobes=Array.from({length:22},(_,i)=>({a:i*2.399963,s:.50+rand()*.55,r:.68+rand()*.60,k:i%9,spin:(rand()-.5)*.9}));
// One cached radial light replaces dozens of per-frame gradient allocations.
const hotSprite=document.createElement('canvas');hotSprite.width=hotSprite.height=192;
{const c=hotSprite.getContext('2d'),g=c.createRadialGradient(96,96,0,96,96,96);g.addColorStop(0,'rgba(255,250,176,1)');g.addColorStop(.20,'rgba(255,200,50,.70)');g.addColorStop(.50,'rgba(255,100,8,.27)');g.addColorStop(.80,'rgba(230,35,0,.055)');g.addColorStop(1,'rgba(160,12,0,0)');c.fillStyle=g;c.fillRect(0,0,192,192);}
function hotGlow(x,y,r,alpha){if(r<1||alpha<=0||x+r<0||y+r<0||x-r>W||y-r>H)return;const prior=ctx.globalAlpha;ctx.globalAlpha=prior*clamp(alpha);ctx.drawImage(hotSprite,x-r,y-r,2*r,2*r);ctx.globalAlpha=prior;}
function plume(sprite,x,y,r,rotation,alpha){const bound=r*1.415;if(!sprite||alpha<.004||r<1||x+bound<0||y+bound<0||x-bound>W||y-bound>H)return;ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.globalAlpha=clamp(alpha);ctx.drawImage(sprite,-r,-r,r*2,r*2);ctx.restore();}
function explosion(time){
  if(!fallbackFire)prepareVolumes();
  const age=time-T.burst,q=clamp(age/(T.white-T.burst)),cx=W/2,cy=H/2,R=Math.hypot(cx,cy),size=M*.072;
  const travel=1-Math.exp(-age*3.25),front=size+R*1.22*travel,fade=1-smooth((q-.62)/.38),shock=Math.exp(-age*2.8),energy=Math.exp(-age*3.9);
  const shake=M*.011*Math.exp(-age*7);ctx.save();ctx.translate(Math.sin(age*81)*shake,Math.sin(age*103)*shake*.69);
  ctx.globalCompositeOperation='source-over';
  // Dim red atmospheric illumination, then backlit expanding smoke and turbulent fire.
  const ambient=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(size*3,front*1.4));ambient.addColorStop(0,'rgba(255,105,8,'+(.45*shock*fade)+')');ambient.addColorStop(.32,'rgba(158,25,0,'+(.28*shock*fade)+')');ambient.addColorStop(1,'rgba(0,0,0,0)');ellipse(cx,cy,Math.max(size*3,front*1.4),Math.max(size*3,front*1.4),ambient);
  const scale=size+M*.40*(1-Math.exp(-age*4.4));
  for(const p of smokeLobes){const d=scale*(.25+.95*travel)*p.s,rr=scale*p.r*(.66+age*.28),rise=age*age*M*.12;plume(smokeSprites[p.k]||fallbackSmoke,cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d*.88-rise,rr,p.a+p.spin*age,fade*smooth(age/.16)*.92);}
  // The lobe edges remain irregular and red; interior fire is golden and very bright.
  for(const p of fireLobes){const t=age-p.delay;if(t<0)continue;const u=1-Math.exp(-t*5.2),d=scale*p.v*(.18+.89*u),rr=scale*p.r*(.55+.49*u),dy=Math.sin(p.a)*d*.88-t*t*M*.055;
    plume(fireSprites[p.k]||fallbackFire,cx+Math.cos(p.a)*d,cy+dy,rr,p.a+p.spin*t,fade*Math.exp(-t*(.7+p.s*.8))*smooth(t/.036));}
  ctx.globalCompositeOperation='screen';
  hotGlow(cx,cy,Math.max(size,scale*1.20),.85*fade*energy);
  for(let i=0;i<12;i++){const a=i*2.39996,rr=scale*(.48+.2*Math.sin(i*1.3));hotGlow(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.83,scale*(.37+.13*Math.sin(i)),.16*fade*shock);}
  ctx.globalCompositeOperation='lighter';
  // Hot fragments and long incandescent trails; yellow near the core, orange/red farther out.
  for(const p of filaments){const len=size+R*travel*p.reach,tail=Math.max(0,len-M*(.025+.16*energy)*(1+p.hot*.7)),a=p.a+p.bend*age*.28,alpha=fade*shock*(.21+.65*p.hot);if(alpha<.004)continue;const x=cx+Math.cos(a)*len,y=cy+Math.sin(a)*len,tx=cx+Math.cos(a-p.bend*.08)*tail,ty=cy+Math.sin(a-p.bend*.08)*tail;if((x<-M*.05&&tx<-M*.05)||(y<-M*.05&&ty<-M*.05)||(x>W+M*.05&&tx>W+M*.05)||(y>H+M*.05&&ty>H+M*.05))continue;const g=ctx.createLinearGradient(tx,ty,x,y);g.addColorStop(0,'rgba(255,32,0,0)');g.addColorStop(.40,'rgba(255,65,0,'+(alpha*.40)+')');g.addColorStop(.78,'rgba(255,151,12,'+alpha+')');g.addColorStop(1,'rgba(255,241,128,'+alpha+')');ctx.strokeStyle=g;ctx.lineWidth=p.width*(.8+energy*1.7);ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+x)*.5+Math.sin(a)*p.bend*M*.035,(ty+y)*.5-Math.cos(a)*p.bend*M*.035,x,y);ctx.stroke();}
  for(const p of embers){const u=clamp(age/(.59+.74*p.life)),dist=size*.48+R*(1-Math.exp(-u*3.1))*p.s*1.33,a=p.a+p.spin*u*.42,x=cx+Math.cos(a)*dist,y=cy+Math.sin(a)*dist+age*age*M*.036,alpha=fade*(1-u)**.72*(.39+.60*p.s);if(alpha<.007)continue;const len=(9+52*energy)*p.s*(.30+p.r*.35);if(x<-len-16||y<-len-16||x>W+len+16||y>H+len+16)continue;ctx.strokeStyle='rgba(255,'+Math.round(65+155*(1-u))+','+Math.round(5+65*(1-u))+','+alpha+')';ctx.lineWidth=Math.max(.42,p.r*.72*(1-u*.44));ctx.beginPath();ctx.moveTo(x-Math.cos(a)*len,y-Math.sin(a)*len);ctx.lineTo(x,y);ctx.stroke();if(p.r>1.0){ellipse(x,y,p.r*.58,p.r*.58,'rgba(255,229,123,'+alpha+')');if(p.r>2.2)hotGlow(x,y,p.r*4,alpha*.38);}}
  // A fast, partly transparent amber pressure front travels ahead of the fireball.
  for(let j=0;j<2;j++){const el=age-j*.052;if(el<0)continue;const f=clamp(el/.91),rr=size*.5+R*(1-(1-f)**2.0)*(1.22-j*.16),a=fade*(1-f)**2*(.43-j*.15);if(a<.005)continue;ctx.beginPath();for(let k=0;k<=144;k++){const z=k*TAU/144,rough=1+.013*Math.sin(z*13+age*7+j)+.005*Math.sin(z*27-age*8),r=rr*rough,x=cx+Math.cos(z)*r,y=cy+Math.sin(z)*r;k?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.strokeStyle='rgba(255,73,0,'+(a*.38)+')';ctx.lineWidth=8+M*.012*(1-f);ctx.stroke();ctx.strokeStyle='rgba(255,173,30,'+(a*.65)+')';ctx.lineWidth=2+M*.003*(1-f);ctx.stroke();}
  // The brightest flash is restrained to the center, not the entire viewport.
  const coreFade=Math.exp(-age*12)*fade;hotGlow(cx,cy,size*(1.3+4*out(clamp(age/.25))),.97*coreFade);ellipse(cx,cy,size*(.50+1.15*out(clamp(age/.19))),size*(.49+1.05*out(clamp(age/.19))),'rgba(255,251,220,'+coreFade+')');
  ctx.restore();
  // Give the viewer time to see orange and red fire before the single white transition.
  const exposure=smooth((q-.56)/.44);ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(255,255,255,'+exposure+')';ctx.fillRect(0,0,W,H);
}
const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces=[{i:[0,3,2,1],n:[0,0,-1]},{i:[4,5,6,7],n:[0,0,1]},{i:[0,4,7,3],n:[-1,0,0]},{i:[1,2,6,5],n:[1,0,0]},{i:[0,1,5,4],n:[0,-1,0]},{i:[3,7,6,2],n:[0,1,0]}];
function rot(v,a){let [x,y,z]=v;const [ax,ay,az]=a,cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);[y,z]=[y*cx-z*sx,y*sx+z*cx];[x,z]=[x*cy+z*sy,-x*sy+z*cy];return [x*cz-y*sz,x*sz+y*cz,z];}
function hexRGB(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function tint(hex,k){return 'rgb('+hexRGB(hex).map(v=>Math.round(clamp(k>=0?v+(255-v)*k:v*(1+k),0,255))).join(',')+')';}
function project(v,cx,cy){const f=Math.max(550,M*1.3),p=f/(f-v[2]);return [cx+v[0]*p,cy-v[1]*p];}
const finalAngle=[.30,-.39,0];
function drawScene(cubes,cx,cy,brush=ctx,finishFace){
  const ctx=brush;
  function facePath(points){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();}
  const list=[];for(const c of cubes){const verts=V.map(v=>rot(v.map(x=>x*c.s*.5),c.a).map((x,k)=>x+c.pos[k]));for(const f of faces){const n=rot(f.n,c.a);if(n[2]<.025)continue;const points=f.i.map(i=>{const world=project(verts[i],cx,cy);if(!c.local)return world;const local=project([verts[i][0]-c.pos[0],verts[i][1]-c.pos[1],verts[i][2]-c.pos[2]],cx+c.pos[0],cy-c.pos[1]);return world.map((v,j)=>mix(v,local[j],c.local));});const z=f.i.reduce((sum,i)=>sum+verts[i][2],0)/4;list.push({points,z,n,color:c.color,priority:c.priority||0});}}
  list.sort((a,b)=>a.priority-b.priority||a.z-b.z);for(const f of list){const p=f.points,n=f.n,light=n[0]*-.36+n[1]*.80+n[2]*.51,k=clamp(light*.44-.16,-.41,.31)*(f.color===colors[6]?.48:1),mid=[p.reduce((a,v)=>a+v[0],0)/4,p.reduce((a,v)=>a+v[1],0)/4],inner=p.map(v=>[mix(v[0],mid[0],.055),mix(v[1],mid[1],.055)]);
    const g=ctx.createLinearGradient(p[0][0],p[0][1],p[2][0],p[2][1]);g.addColorStop(0,tint(f.color,k+.075));g.addColorStop(.52,tint(f.color,k+.015));g.addColorStop(1,tint(f.color,k-.075));facePath(p);ctx.fillStyle=tint(f.color,k-.045);ctx.fill();ctx.lineWidth=.55;ctx.strokeStyle='rgba(14,14,20,.10)';ctx.stroke();
    // A small chamfer gives each cube a tactile, polished material without busy ornament.
    for(let j=0;j<4;j++){const k2=(j+1)%4,ey=(p[j][1]+p[k2][1])/2-mid[1],ex=(p[j][0]+p[k2][0])/2-mid[0],bevel=clamp(-ey/(Math.hypot(ex,ey)||1)*.13-ex/(Math.hypot(ex,ey)||1)*.055,-.15,.18);facePath([p[j],p[k2],inner[k2],inner[j]]);ctx.fillStyle=tint(f.color,k+bevel);ctx.fill();}
    facePath(inner);ctx.fillStyle=g;ctx.fill();ctx.save();ctx.clip();const sheen=ctx.createLinearGradient(mid[0]-24,Math.min(...p.map(v=>v[1])),mid[0]+20,Math.max(...p.map(v=>v[1])));sheen.addColorStop(0,'rgba(255,255,255,.16)');sheen.addColorStop(.20,'rgba(255,255,255,.045)');sheen.addColorStop(.65,'rgba(255,255,255,0)');sheen.addColorStop(1,'rgba(0,0,0,.055)');ctx.fillStyle=sheen;ctx.fillRect(Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0]))-Math.min(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))-Math.min(...p.map(v=>v[1])));ctx.restore();
    if(finishFace)finishFace(f,mid);
  }
}
function shadow(x,y,rx,ry,opacity){if(opacity<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(Math.max(1,rx),Math.max(1,ry));const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(21,21,26,'+opacity+')');g.addColorStop(.45,'rgba(21,21,26,'+(opacity*.53)+')');g.addColorStop(1,'rgba(21,21,26,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}
function cubeAngle(sc){return finalAngle.map((v,j)=>v+(sc-1)*(j===0?.17:j===1?-.13:0));}
function cubeBounds(s,angle){const points=V.map(v=>project(rot(v.map(n=>n*s*.5),angle),0,0));return {min:Math.min(...points.map(v=>v[0])),max:Math.max(...points.map(v=>v[0]))};}
function geometry(){const cols=W<620?4:8,rows=8/cols,s=Math.min(99,W*.87/(cols*1.59),H*(rows===2?.115:.135)),base=cubeBounds(s,finalAngle),step=Math.max(s*1.59,base.max-base.min+s*.12);return {s,step,cols,rows,base,large:Math.min(M*.29,W*.48,263),cx:W/2,cy:H*.49};}
function finalPos(i,g){return [(i%g.cols-(g.cols-1)/2)*g.step,((g.rows-1)/2-Math.floor(i/g.cols))*g.s*2.25,0];}
function packedPositions(g){const result=[];const baseWidth=g.base.max-g.base.min,mid=(g.base.max+g.base.min)/2,gap=Math.max(g.s*.10,g.step-baseWidth);
 for(let row=0;row<g.rows;row++){const ids=Array.from({length:g.cols},(_,j)=>row*g.cols+j),bounds=ids.map(i=>cubeBounds(g.s*hoverScale[i],cubeAngle(hoverScale[i]))),widths=bounds.map(b=>b.max-b.min);const total=widths.reduce((a,b)=>a+b,0)+gap*(g.cols-1);let cursor=-total/2+mid;ids.forEach((i,j)=>{result[i]=[cursor-bounds[j].min,finalPos(i,g)[1],0];cursor+=widths[j]+gap;});}return result;}
function assembled(i,side,angles,center=[0,0,0],spread=1){const q=[(i%2?1:-1)*side*.25,(i&2?1:-1)*side*.25,(i&4?1:-1)*side*.25];return rot(q.map(x=>x*spread),angles).map((x,j)=>x+center[j]);}
function impactWave(time,at,x,y,scale){const q=(time-at)/.52;if(q<=0||q>=1)return;ctx.save();ctx.strokeStyle='rgba(90,90,105,'+(.19*(1-q)**2)+')';ctx.lineWidth=1.3*(1-q)+.5;ctx.beginPath();ctx.ellipse(x,y,scale*(.45+out(q)*1.85),scale*(.085+out(q)*.22),0,0,TAU);ctx.stroke();ctx.restore();}
function breakupDust(time,g){const q=(time-T.split)/.82;if(q<=0||q>=1)return;ctx.save();for(const p of fragments){const x=g.cx+Math.cos(p.a)*g.large*out(q)*p.v*2.6,y=g.cy+Math.sin(p.a)*g.large*out(q)*p.v*.90+q*q*g.large*.55;ctx.globalAlpha=(1-q)**2*.66;ctx.translate(x,y);ctx.rotate(p.spin+p.rot*q);ctx.fillStyle=p.color;const s=p.r*Math.max(.7,g.large/150);ctx.fillRect(-s*.5,-s*.5,s,s);ctx.setTransform(D,0,0,D,0,0);}ctx.restore();}
function boxes(time){const g=geometry(),{s,large,cx,cy}=g;if(time<T.drop)return;const cubes=[];if(time<T.split){const p=clamp((time-T.drop)/(T.land-T.drop)),a=clamp((time-T.land)/.37),b=time>=T.land?Math.sin(a*Math.PI)*large*.10:0,cr=clamp((time-T.crack)/(T.split-T.crack)),dy=mix(-H*.85-large,0,p**2.12)+b;const angles=[mix(-.99,finalAngle[0],out(p))+.055*Math.sin(a*TAU)*(1-a),mix(-1.36,finalAngle[1],out(p)),mix(.44,-.015,out(p))+.04*Math.sin(a*TAU)*(1-a)];const scale=1+.032*Math.sin(cr*Math.PI*4)*cr;shadow(cx,cy+large*.70,large*(.75+.25*p),large*.19,.06+.24*smooth(p));impactWave(time,T.land,cx,cy+large*.70,large*.85);for(let i=0;i<8;i++)cubes.push({pos:assembled(i,large,angles,[0,dy,0],1+.006+cr*.16),a:angles,s:large*.5*scale*.997,color:colors[i]});}
  else{const splitTime=time-T.split,packed=packedPositions(g);breakupDust(time,g);for(let i=0;i<8;i++){const end=T.arrival+i*T.stagger,dur=end-T.split,p=clamp(splitTime/dur),e=inout(p),arc=Math.sin(p*Math.PI),from=assembled(i,large,finalAngle,[0,0,0],1.14),to=packed[i],h=hoverLift[i],sc=hoverScale[i];const lift=arc*(large*.32+((i%3)*.09*large)),landing=clamp((time-end)/.29),bounce=time>=end?Math.sin(landing*Math.PI)*s*.095:0;const pos=[mix(from[0],to[0],e),mix(from[1],to[1],e)+lift+bounce+h,mix(from[2],0,e)];const angle=finalAngle.map((x,j)=>x+arc*(j===0?((i%2?1:-1)*1.1):j===1?((i%3-1)*1.8):((i-3.5)*.14))+(sc-1)*(j===0?.17:j===1?-.13:0));const size=mix(large*.5,s,e)*sc;shadow(cx+pos[0],cy-to[1]+s*.67,s*(.66+.27*sc),s*.18,.19/(1+Math.abs(pos[1]-to[1])/s*.7));impactWave(time,end,cx+to[0],cy-to[1]+s*.67,s*.74);cubes.push({pos,a:angle,s:size,color:colors[i],local:smooth((p-.65)/.35),priority:sc>1.04?1:0});}}
  drawScene(cubes,cx,cy);
  if(time>=T.land&&time<T.land+.48){const q=(time-T.land)/.48;ctx.save();for(let j=0;j<24;j++){const a=j*TAU/24,rr=large*(.50+out(q)*1.07),x=cx+Math.cos(a)*rr,y=cy+large*.68+Math.sin(a)*rr*.15;ctx.globalAlpha=(1-q)**2*.22;ellipse(x,y,2.0+(j%3)*.6,1.0+(j%3)*.3,'#7d7785');}ctx.restore();}
  if(time>=T.crack&&time<T.split){const p=clamp((time-T.crack)/(T.split-T.crack));ctx.save();ctx.globalCompositeOperation='screen';const intensity=Math.sin(p*Math.PI)*.7;const g=ctx.createRadialGradient(cx,cy,large*.12,cx,cy,large*.78);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.60,'rgba(255,255,255,'+(intensity*.12)+')');g.addColorStop(1,'rgba(255,255,255,0)');ellipse(cx,cy,large*.83,large*.83,g);ctx.restore();}
}
function render(time){if(overlayFlow)return;ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(phase==='language'){gate.draw();return;}if(redFlow?.active()){const backdrop=ctx.createRadialGradient(W*.45,H*.35,0,W*.5,H*.48,Math.max(W,H)*.8);backdrop.addColorStop(0,'#4b1628');backdrop.addColorStop(.58,'#290d19');backdrop.addColorStop(1,'#130b10');ctx.fillStyle=backdrop;}else ctx.fillStyle=time>=T.white?'#fff':'#000';ctx.fillRect(0,0,W,H);if(time>=T.gather&&time<T.burst)convergence(time);else if(time>=T.burst&&time<T.white){explosion(time);}if(time>=T.drop){ctx.save();if(themeStarted&&!reduced&&themeAge<.42){const a=themeAge,k=(1-a/.42)**2*Math.min(6.5,M*.010);ctx.translate(Math.sin(a*96)*k,Math.sin(a*119)*k*.64);}boxes(time);ctx.restore();}}
function layoutTargets(){const g=geometry();const {s,step,cx,cy}=g;for(let i=0;i<8;i++){const b=targets[i],pos=finalPos(i,g);b.style.left=(cx+pos[0]-step/2)+'px';b.style.top=(cy-pos[1]-s*.92)+'px';b.style.width=step+'px';b.style.height=s*1.84+'px';b.hidden=!finished;}if(phase==='language')gate.layout();themeTitle.style.bottom=Math.max(0,H-(cy-finalPos(0,g)[1]-s*1.22-Math.max(13,Math.min(35,H*.044))))+'px';}
let energyTier=0,slowFrames=0,lastQualityChange=0,qualityDirty=false;
const energyScale=[1,.85,.70];
function resizeBuffer(){
 const native=Math.min(2,devicePixelRatio||1),heavy=phase==='energy'&&!reduced;
 D=heavy?Math.max(.25,Math.min(native,Math.sqrt(2200000/(W*H)))*energyScale[energyTier]):native;
 const width=Math.max(1,Math.round(W*D)),height=Math.max(1,Math.round(H*D));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 qualityDirty=false;
}
function resetQuality(){energyTier=0;slowFrames=0;lastQualityChange=0;qualityDirty=false;}
function monitorEnergy(now,frameMs,drawMs){
 if(phase!=='energy'||reduced||t<T.gather||t>=T.white-.16||energyTier>=2)return;
 const slow=frameMs>24||drawMs>15;
 slowFrames=slow?slowFrames+1:Math.max(0,slowFrames-1);
 if(slowFrames>=5&&now-lastQualityChange>570){energyTier++;slowFrames=0;lastQualityChange=now;qualityDirty=true;}
}
function resize(){W=Math.max(1,root.clientWidth);H=Math.max(1,root.clientHeight);M=Math.min(W,H);resizeBuffer();layoutTargets();render(t);}
function syncUI(){root.dataset.controls=String(t>=.46||reduced);root.dataset.phase=t>=T.white?'white':'black';root.dataset.finished=String(finished);soundBtn.textContent=wanted?words[1]:words[0];soundBtn.setAttribute('aria-pressed',String(wanted));root.dataset.audioState=enabled?'playing':wanted?'pending':'muted';root.setAttribute('aria-label',introLabels[lang][0]);soundBtn.title=wanted&&!enabled?introLabels[lang][1]:'';replayBtn.textContent=words[2];replayBtn.hidden=!finished;exitBtn.textContent=finished&&chosenTheme>=0?(preview?words[5]:words[4]):words[3];layoutTargets();}
function updateHover(dt){const {s}=geometry();let moving=false;const selected=hover>=0?hover:keyFocus,k=1-Math.exp(-dt*18);for(let i=0;i<8;i++){const on=finished&&selected===i,sc=on?1.40:1,up=on?s*.30:0;hoverScale[i]=mix(hoverScale[i],sc,k);hoverLift[i]=mix(hoverLift[i],up,k);if(Math.abs(hoverScale[i]-sc)<.001)hoverScale[i]=sc;if(Math.abs(hoverLift[i]-up)<.05)hoverLift[i]=up;if(hoverScale[i]!==sc||hoverLift[i]!==up)moving=true;}return moving;}
function gateSound(kind,i){if(!enabled||!bus||ac?.state!=='running'||document.hidden)return;const at=ac.currentTime+.012,pan=-.33;
 if(kind==='land'){landSound(at,0,true);return;}
 if(kind==='spin'){noise(at,180,6900,1.30,.26,pan,.68);tone(at,72,235,1.25,.085,pan,'triangle',.62);return;}
 if(kind==='open'){noise(at,2600,740,.12,.19,pan,.004,'bandpass',1.6);tone(at,330,125,.11,.07,pan,'triangle',.004);return;}
 if(kind==='eject'){noise(at,5100,1800,.065,.13,pan,.002,'bandpass',2.8);tone(at+.015,1680,970,.13,.055,pan,'triangle',.002);tone(at+.08,2110,1380,.15,.035,-.5,'triangle',.003);return;}
 if(kind==='reload'){noise(at,7800,2200,.081,.19,pan,.002,'bandpass',2.3);tone(at+.045,850,340,.105,.09,pan,'triangle',.003);noise(at+.045,5200,1200,.071,.18,pan,.002,'bandpass',1.8);return;}
 if(kind==='close'){noise(at,4200,480,.14,.34,pan,.002,'bandpass',1.4);tone(at,222,87,.17,.19,pan,'triangle',.003);noise(at+.014,9800,3700,.063,.15,pan,.002,'highpass');return;}
 if(kind==='shot'){const force=1+i*.23; // Original, increasingly emphatic cinematic impact synthesis.
   tone(at,150,29,.49+i*.10,.68*force,pan,'sine',.002);
   tone(at+.018,89,35,.29,.19*force,-.08,'triangle',.003);
   noise(at,14200,1700,.16,.77*force,pan,.0018,'highpass',.7);
   noise(at+.004,5300,110,.40+i*.10,.64*force,pan,.002,'lowpass',.76);
   noise(at+.025,780,62,.37,.26*force,0,.007,'lowpass',.9);
   tone(at+.01,77,27,.61,.30*force,0,'sine',.006);
   noise(at+.095,2100,190,.38+i*.09,.21*force,.47,.008,'lowpass',.7);
   noise(at+.195,1300,95,.48,.13*force,-.51,.023,'lowpass',.7);return;}
 if(kind==='chip'||kind==='break'){const strength=kind==='break'?.78:.42+i*.11;fracture(at,strength);tone(at,112,32,.41,.34+i*.075,0,'sine',.002);noise(at+.009,1280,105,.31,.34+i*.065,0,.003,'lowpass',.82);noise(at+.022,7100,780,.21,strength*.7,.25,.002,'bandpass',1.25);tone(at+.008,192,47,.30,strength*.45,0,'triangle',.003);
   if(kind==='break'){rumble(at+.035,.67,.24);for(let j=0;j<19;j++){const d=.025+j*.027;noise(at+d,4300+j%4*1150,420+j*49,.09+(j%3)*.035,.13*Math.exp(-j*.055),Math.sin(j*2.399)*.85,.002,'bandpass',1.8);tone(at+d,440+j*44,187+j*19,.085,.026,Math.sin(j*2.399)*.74,'triangle',.002);}}return;}
 if(kind==='title'){tone(at,146,63,.19,.16,0,'triangle',.004);noise(at,2300,360,.13,.11,0,.003);return;}
 if(kind==='rhythm'){
   // Original tension ostinato, tempo controlled by the gate. No external song or recording.
   const j=i%16,notes=[55,55,58.27,55,65.41,55,58.27,61.74,55,55,58.27,55,65.41,55,61.74,58.27],f=notes[j];
   tone(at,f*1.08,f,.18,j%4===0?.20:.125,0,'triangle',.009);tone(at+.007,f*2.01,f*2,.12,.053,-.16,'sine',.004);
   if(j%2===0){tone(at+.012,f*3.0,f*2.99,.18,.027,-.52,'triangle',.016);tone(at+.019,f*2.828,f*2.825,.17,.022,.52,'sine',.020);}
   if(j%8===0){tone(at,46.25,45.95,.72,.065,-.24,'sine',.10);tone(at+.013,65.4,65.0,.69,.041,.29,'triangle',.13);noise(at+.055,230,510,.64,.035,0,.28,'bandpass',2.1);}
   if(j%2===0){tone(at,87,36,.17,j%4===0?.27:.19,0,'sine',.003);noise(at,360,82,.095,.13,0,.003,'lowpass');}
   else{noise(at,7300,2900,.045,.045,j%4===1?-.45:.45,.002,'highpass',.8);}
   if(j%4===2){noise(at,2900,510,.11,.14,0,.003,'bandpass',.9);tone(at,205,103,.09,.062,0,'triangle',.003);}
   if(j%8===7){noise(at,240,3600,.19,.11,.3,.13);tone(at,110,164.8,.16,.061,-.28,'sine',.09);}if(j===11||j===15){tone(at+.034,233.08,232.7,.10,.035,.46,'triangle',.004);}
   return;}
 const hz=440*2**(i/12);tone(at,hz*.95,hz,.18,kind==='select'?.16:.055,(i-2.5)/4,'sine',.006);if(kind==='select'){noise(at,350,2400,.42,.16,0,.20);tone(at,80,165,.46,.12,0,'sine',.30);}
}
function applyChosenLanguage(code){
  if(!Object.hasOwn(texts,code))return;
  lang=code;words=texts[lang];root.lang=lang;root.dir=lang==='fa'?'rtl':'ltr';
  targets.forEach((b,i)=>b.setAttribute('aria-label',words[6+i]));
  if(themeStarted)themeText();
  syncUI();
  root.focus({preventScroll:true});
  // The picker remains usable when storage or history access is restricted.
  try{localStorage.setItem('farland-language',lang);}catch{}
  try{
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    if(url.href!==location.href)history.replaceState(history.state,'',url);
  }catch{}
  try{window.FarlandSetLanguage?.(lang);}catch(error){console.warn("Farland could not update the portfolio language.",error);}
}
const gate=window.createFarlandLanguageGate({root,ctx,metrics:()=>({W,H,M}),playCue:gateSound,chooseLanguage:applyChosenLanguage,reduced,requestFrame:()=>animateHover()});
function startGate(){phase='language';t=T.white;resizeBuffer();releaseAudio();if(enabled&&ac?.state==='running')makeBus();gate.start();syncUI();}
function startBoxes(){gate.reset();phase='boxes';t=T.white;releaseAudio();if(enabled&&ac?.state==='running')makeBus();origin=performance.now()-t*1000;if(reduced){t=T.end;beginTheme();return;}if(enabled&&ac?.state==='running'){audioStart=ac.currentTime-t+.08;scheduleScore(audioStart,'boxes');origin+=80;}syncUI();}
function frame(now){raf=0;if(closed||paused)return;const frameMs=lastFrame?now-lastFrame:0,dt=clamp(frameMs/1000,.001,.1);lastFrame=now;
 if(phase==='language'){if(gate.step(dt))startBoxes();}
 else if(!finished){const sec=enabled&&audioStart&&ac?.state==='running'?ac.currentTime-audioStart:(now-origin)/1000;t=clamp(sec,phase==='boxes'?T.white:0,T.end);if(phase==='energy'&&t>=T.white){startGate();}else if(phase==='boxes'&&t>=T.end){beginTheme();}}
 const shake=themeStarted&&themeAge<.42;if(shake)themeAge=Math.min(.42,themeAge+dt);const moving=finished&&updateHover(dt);if(qualityDirty)resizeBuffer();const mark=phase==='energy'?performance.now():0;render(t);if(phase==='energy')monitorEnergy(now,frameMs,performance.now()-mark);if(preview)readPeak();if(!finished||moving||(themeStarted&&themeAge<.42))raf=requestAnimationFrame(frame);if(!finished&&root.dataset.phase!==(t>=T.white?'white':'black'))syncUI();if(root.dataset.controls==='false'&&t>=.46)syncUI();
}
function animateHover(){if(!raf&&!closed)raf=requestAnimationFrame(frame);}
function play(){if(closed)return;releaseAudio();cancelAnimationFrame(raf);raf=0;hover=-1;keyFocus=-1;resetTheme();gate.reset();phase='energy';resetQuality();resizeBuffer();if(!reduced)prepareVolumes();hoverScale.fill(1);hoverLift.fill(0);t=0;finished=false;started=true;paused=0;peak=0;lastFrame=0;origin=performance.now();if(enabled&&ac?.state==='running'){makeBus();if(!reduced){audioStart=ac.currentTime+.08;scheduleScore(audioStart,'energy');origin=performance.now()+80;}}if(reduced)startGate();syncUI();render(t);raf=requestAnimationFrame(frame);}
function settle(){gate.reset();resetTheme();cancelAnimationFrame(raf);raf=0;t=T.end;beginTheme();themeAge=.42;resizeBuffer();render(t);syncUI();}
function exit(){if(preview){settle();return;}if(closed)return;closed=true;stopVolumes();overlayFlow?.destroy();overlayFlow=null;redFlow?.destroy();redFlow=null;stopThemeTimer();cancelAnimationFrame(raf);releaseAudio();ac?.close().catch(()=>{});window.removeEventListener('resize',resize);window.removeEventListener('blur',clearHover);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key,true);document.removeEventListener('pointerdown',unlockOnGesture,true);document.removeEventListener('keydown',unlockOnGesture,true);document.removeEventListener('click',unlockOnGesture,true);html.classList.remove('farland-opening-v4');if(studio)studio.inert=false;root.remove();window.dispatchEvent(new Event('farland:intro-end'));document.querySelector('#studio .brand')?.focus({preventScroll:true});}
function setHover(i){if(hover!==i){hover=i;if(i>=0)uiSound(i);}animateHover();}
function clearHover(){hover=-1;keyFocus=-1;animateHover();}
for(let i=0;i<8;i++){const b=document.createElement('button');b.type='button';b.className='cube-target';b.dataset.cube=String(i);b.dataset.theme=themeIds[i];b.setAttribute('aria-label',words[6+i]);b.setAttribute('aria-pressed','false');b.hidden=true;
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){keyFocus=-1;setHover(i);}});
 b.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&hover===i)setHover(-1);});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){keyFocus=i;setHover(-1);uiSound(i);}});
 b.addEventListener('blur',()=>{if(keyFocus===i)keyFocus=-1;animateHover();});
 b.addEventListener('click',e=>{chooseTheme(i);if(e.detail>0){keyFocus=-1;b.blur();}if(e.pointerType==='touch')setHover(-1);animateHover();});root.append(b);targets.push(b);}
root.addEventListener('pointerleave',clearHover);root.addEventListener('pointercancel',clearHover);root.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;keyFocus=-1;const b=e.target.closest?.('.cube-target');setHover(b?Number(b.dataset.cube):-1);});
window.addEventListener('blur',clearHover);
function key(e){if(e.key==='Escape'){e.preventDefault();if(overlayFlow){returnToThemes();return;}if(!redFlow?.handleEscape())exit();return;}if(e.key==='Tab'&&!preview){const bs=[...root.querySelectorAll('button,a[href],input,select,[tabindex="0"]')].filter(b=>!b.hidden&&!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');if(bs.length){const i=bs.indexOf(document.activeElement);if(i===-1||(e.shiftKey&&i===0)||(!e.shiftKey&&i===bs.length-1)){e.preventDefault();bs[e.shiftKey?bs.length-1:0].focus();}}}}
function visibility(){if(document.hidden){stopThemeTimer();clearHover();if(!finished&&started&&!paused){paused=performance.now();cancelAnimationFrame(raf);raf=0;}if(ac?.state==='running')ac.suspend().catch(()=>{});}else{if(enabled&&ac)ac.resume().catch(()=>{});else if(wanted)trySound();if(themeStarted&&chosenTheme<0)scheduleThemeTick();if(paused){origin+=performance.now()-paused;paused=0;lastFrame=0;animateHover();}}}
soundBtn.addEventListener('click',()=>{wanted=!wanted;rememberSound();if(!wanted){const nowT=t;enabled=false;releaseAudio();origin=performance.now()-nowT*1000;}else trySound();redFlow?.setSound(wanted);syncUI();});
replayBtn.addEventListener('click',()=>{play();trySound();});exitBtn.addEventListener('click',exit);document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize,{passive:true});if(studio)studio.inert=true;root.dataset.ready='true';root.tabIndex=-1;root.focus({preventScroll:true});resize();
const themesOnly=new URLSearchParams(location.search).get('intro')==='themes';
if(themesOnly)settle();
else play();
// Attempt audio immediately, without a start prompt. Respect browser autoplay policy and mute preference.
document.addEventListener('pointerdown',unlockOnGesture,true);document.addEventListener('keydown',unlockOnGesture,true);document.addEventListener('click',unlockOnGesture,true);if(!themesOnly)trySound();
// Diagnostics only in the explicitly marked preview, not the public site.
if(preview)window.FarlandIntroPreview={state:()=>({t,phase,finished,enabled,audioState:ac?.state,peak,energyTier,renderScale:D,volumeReady,hover,keyFocus,scales:[...hoverScale],targets:targets.length,gate:gate.state(),theme:{started:themeStarted,index:themeIndex,selected:chosenTheme,age:themeAge,title:themeTitle.textContent},red:redFlow?.state()}),seek(seconds){cancelAnimationFrame(raf);raf=0;releaseAudio();if(enabled&&ac?.state==='running')makeBus();gate.reset();resetTheme();t=clamp(seconds,0,T.end);finished=false;phase=t>=T.white?'boxes':'energy';if(t>=T.end){beginTheme();themeAge=.42;}resetQuality();resizeBuffer();if(phase==='energy'&&!reduced)prepareVolumes();render(t);syncUI();},replay:play};
})();

