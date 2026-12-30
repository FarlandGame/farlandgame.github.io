/* Farland opening, Supernova — original procedural motion and sound, no external dependencies. */
(()=>{'use strict';
const root=document.getElementById('farland-opening-v4'), html=document.documentElement;
if(!root||!html.classList.contains('farland-opening-v4'))return;
const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),studio=document.getElementById('studio');
if(!ctx)return;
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
// Set the tab and reading direction even when the studio is still asleep.
const names={"es":"Bardiya Alizadeh, también conocido como Kabir","ko":"바르디야 알리자데, 별칭 카비르","fa":"بردیا علیزاده، ملقب به کبیر","en":"Bardiya Alizadeh, also known as Kabir","ja":"バルディヤ・アリザデ、愛称はカビール","ru":"Бардия Ализаде, известный как Кабир","zh":"巴尔迪亚·阿里扎德，也叫卡比尔"};
function introLocale(){
 html.lang=root.lang=lang;html.dir=root.dir=lang==='fa'?'rtl':'ltr';
 document.title=(window.STUDIO_LANGUAGE?.[lang]?.identity||names[lang]||names.en)+' | Farland_game';
}
let lang=new URLSearchParams(location.search).get('lang');try{lang=lang||localStorage.getItem('farland-language')}catch{}lang=window.FarlandLocale?.(lang)??lang;lang=Object.hasOwn(texts,lang)?lang:'fa';let words=texts[lang];introLocale();
const preview=root.hasAttribute('data-preview'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors=['#e42a36','#53c7f4','#8b42dc','#2fb95e','#f6d22d','#ff8b22','#141414','#f063b0'];
const T={gather:.46,hold:3.15,pulse1:3.22,pulse2:3.83,burst:4.54,white:6.12,drop:6.31,land:7.43,crack:7.81,split:8.05,arrival:9.35,stagger:.078,end:10.35};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},out=x=>1-(1-clamp(x))**3,inout=x=>(x=clamp(x),x<.5?4*x*x*x:1-(-2*x+2)**3/2), TAU=Math.PI*2;
let W=1,H=1,D=1,M=1,raf=0,origin=0,t=0,lastFrame=0,paused=0,finished=false,closed=false,started=false,enabled=false,audioStart=0,hover=-1,keyFocus=-1,phase='energy';
let seed=902718;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
// The two shots keep separate random seeds so restoring the inward paths
// never changes the cloud of sparks, the shockwave or the cube debris.
const particles=Array.from({length:1020},(_,i)=>({edge:i%4,start:.46+rand()*1.88,duration:.65+rand()*.99,u:rand(),v:rand(),curve:(rand()-.5)*.52,twist:(rand()-.5)*1.7,r:.40+rand()**2*2.45,light:.40+rand()*.60,phase:rand()*TAU}));
seed=2714008688; // Original orbit positions.
const orbitMotes=Array.from({length:54},()=>({a:rand()*TAU,z:rand()*2-1,s:.45+rand()*1.9,p:rand()*TAU}));
seed=902718;
const fragments=Array.from({length:144},(_,i)=>({a:rand()*TAU,v:.25+rand()*.75,r:1+rand()**2*4.8,spin:rand()*TAU,rot:(rand()-.5)*9,color:colors[i%8]}));
const hoverScale=Array(8).fill(1),hoverLift=Array(8).fill(0),targets=[];
let ac,limiter,bus,analyser,noiseBuffer,detonationBuffer,peakSamples,scoreNodes=new Set(),audioGeneration=0,peak=0;

const themeIds=['red','cyan','violet','green','yellow','orange','black','pink'];
const routeParams=new URLSearchParams(location.search);
const introRoute=routeParams.get('intro');
const returning=introRoute==='themes'&&['studio','resume','portfolio'].includes(routeParams.get('return'))?routeParams.get('return'):'';
function finishSwitch(){
  // Returning visitors have already passed the opening. The same instrument
  // changes their saved colours without writing any game progress.
  const id=themeIds[chosenTheme];
  if(!id)return;
  if(returning==='resume'){
    const folder=['en','fa','ru','ja'].includes(lang)?lang:'en';
    location.replace('/resume/'+folder+'/?theme='+id);return
  }
  if(returning==='portfolio'){location.replace('/portfolio/?theme='+id);return}
  try{history.replaceState(null,'','/?lang='+lang+'&intro=off&theme='+id)}catch{}
  exit();
}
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
function themeSlam(){if(!enabled||!bus||ac?.state!=='running'||document.hidden)return;const at=ac.currentTime+.013;tone(at,112,39,.32,.32,0,'sine',.003);noise(at,2900,105,.24,.21,0,.004,'lowpass',.8);noise(at+.009,5800,1150,.072,.10,0,.002,'bandpass',1.6);}
function stopThemeTimer(){if(themeTimer){clearTimeout(themeTimer);themeTimer=0;}}
function scheduleThemeTick(){stopThemeTimer();if(closed||!themeStarted||chosenTheme>=0||reduced)return;themeTimer=setTimeout(()=>{themeTimer=0;if(closed||!themeStarted||chosenTheme>=0)return;if(!document.hidden){themeColor((themeIndex+1)%colors.length);}scheduleThemeTick();},1040);}
function resetTheme(){cancelSelection();overlayFlow?.destroy();overlayFlow=null;redFlow?.destroy();redFlow=null;stopThemeTimer();themeStarted=false;themeAge=0;chosenTheme=-1;themeIndex=0;themeTitle.hidden=true;themeTitle.classList.remove('opening-theme-hit');themeStatus.textContent='';for(const b of targets)b.setAttribute('aria-pressed','false');}
function beginTheme(){if(themeStarted)return;rising=false;finished=true;phase='done';themeStarted=true;themeAge=reduced?.42:0;chosenTheme=-1;releaseAudio();if(enabled&&ac?.state==='running')makeBus();themeText();themeColor(0);themeTitle.hidden=false;themeTitle.classList.remove('opening-theme-hit');void themeTitle.offsetWidth;themeTitle.classList.add('opening-theme-hit');themeSlam();syncUI();scheduleThemeTick();}
let rising=false;
function returnToThemes(reason){
  if(closed)return;
  html.classList.remove('field-landing');
  resetTheme();hover=-1;keyFocus=-1;hoverScale.fill(1);hoverLift.fill(0);
  delete html.dataset.farlandTheme;try{localStorage.removeItem('farland-theme-v1');}catch{}
  if(reason==='flash'&&!reduced){
    // On the white frame the original cube rig rises back into the shot.
    // Reuse its split, landings, hitboxes and score. Keep the chosen language.
    cancelAnimationFrame(raf);raf=0;lastFrame=0;started=true;finished=false;paused=0;
    rising=true;startBoxes();resizeBuffer();render(t);root.focus({preventScroll:true});animateHover();return
  }
  beginTheme();resizeBuffer();themeStatus.textContent=themeTitle.textContent;root.focus({preventScroll:true});render(t);animateHover();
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
// Load each scene when a visitor shows interest in that colour. Keep the
// small black player synchronous so a tap can also start its video on iOS.
const packs=new Map(),styles=new Set();
let selection=0,warmTimer=0,paletteFinish=null;
const seasons=new Set(['green','yellow','orange','pink']);
function loadTheme(id){
 if(seasons.has(id))id='seasons';
 const previous=packs.get(id);
 if(previous)return previous.ready?null:previous.promise;
 const group=document.getElementById('theme-pack-'+id)?.content;
 if(!group)return null;
 const state={ready:false};
 // Preserve each script's original URL (some scenes use currentScript),
 // and request its neighbours in parallel while executing in source order.
 const jobs=Array.from(group.querySelectorAll('script,link'),entry=>new Promise((resolve,reject)=>{
   const js=entry.localName==='script',url=entry.getAttribute(js?'src':'href');
   if(!js&&styles.has(url)){resolve();return}
   const el=document.createElement(js?'script':'link');
   el.onload=()=>{if(!js)styles.add(url);resolve()};
   el.onerror=()=>{el.remove();reject(new Error('Could not load '+url))};
   if(id==='seasons'&&themeIds[chosenTheme]==='green')el.fetchPriority='high';
   if(js){el.async=false;el.src=url}
   else{el.rel='stylesheet';el.href=url}
   document.head.append(el)
 }));
 state.promise=Promise.all(jobs).then(()=>{state.ready=true},err=>{packs.delete(id);throw err});
 packs.set(id,state);
 return state.promise;
}
function warmTheme(i){
 clearTimeout(warmTimer);
 if(i<0||closed||overlayFlow||returning||window.navigator?.connection?.saveData)return;
 warmTimer=setTimeout(()=>{
  if(!closed&&themeStarted&&!overlayFlow&&(hover===i||keyFocus===i))loadTheme(themeIds[i])?.catch(()=>{});
 },130)
}
// The four journeys finish with the original wave from the selected cube.
function completePalette(i){
  const g=geometry(),pos=packedPositions(g)[i],ticket=selection;
  const cx=(g.cx+pos[0])/W*100,cy=(g.cy-pos[1]-hoverLift[i])/H*100;
  const film=document.createElement('div');
  film.setAttribute('aria-hidden','true');
  film.dataset.seasonWave='';
  film.style.cssText='position:absolute;inset:0;z-index:120;overflow:hidden;pointer-events:auto;';
  root.append(film);
  const duration=reduced?170:1240,animations=[];
  for(const delay of reduced?[0]:[0,115,204]){
    const wave=document.createElement('div');
    wave.style.cssText='position:absolute;inset:0;background:'+colors[i]+';opacity:'+(reduced||delay===204?1:delay?.46:.24);
    film.append(wave);
    const disc=r=>'circle('+r+'% at '+cx+'% '+cy+'%)';
    const frames=reduced?[{opacity:0},{opacity:1}]:[{clipPath:disc(0)},{clipPath:disc(145)}];
    if(wave.animate)animations.push(wave.animate(frames,{duration:duration-(reduced?0:270),delay,easing:'cubic-bezier(.64,.02,.17,1)',fill:'both'}));
  }
  const timer=setTimeout(()=>{if(!closed&&selection===ticket){if(returning)finishSwitch();else exit()}},duration);
  paletteFinish=()=>{clearTimeout(timer);for(const animation of animations)animation.cancel();film.remove()};
}
function cancelSelection(){
 paletteFinish?.();paletteFinish=null;
 clearTimeout(warmTimer);selection++;
 themeTitle.removeAttribute?.('aria-busy');
}

function chooseTheme(i,shortcut){
  if(!themeStarted||!finished||!themeIds[i]||overlayFlow||redFlow?.blocksScene())return;
  if(i===0&&redFlow?.active())return;
  cancelSelection();
  redFlow?.destroy();redFlow=null;chosenTheme=i;stopThemeTimer();themeColor(i);themeText();themeStatus.textContent=themeTitle.textContent;
  for(let j=0;j<targets.length;j++)targets[j].setAttribute('aria-pressed',String(j===i));
  const id=themeIds[i];
  if(returning){
    html.dataset.farlandTheme=id;
    try{localStorage.setItem('farland-theme-v1',id)}catch{}
    uiSound(i);completePalette(i);syncUI();render(t);return;
  }
  if(id==='green'){
    const seeds=document.getElementById('field-resources')?.content;
    if(seeds?.childElementCount)document.head.append(seeds);
  }
  const waiting=loadTheme(id);
  if(waiting){
    const ticket=selection;
    themeTitle.setAttribute('aria-busy','true');
    waiting.then(()=>{
      if(!closed&&ticket===selection&&chosenTheme===i)chooseTheme(i,shortcut);
    },()=>{if(!closed&&ticket===selection)showThemeLoadError()});
    return;
  }
  html.classList.remove('field-landing');
  const factory={red:window.createFarlandRedMode,cyan:window.createFarlandCyanMode,violet:window.createFarlandVioletMode,black:window.createFarlandBlackMode};
  if(seasons.has(id))factory[id]=window.createFarlandSeasonMode;
  const common={id,root,lang,reduced,shortcut,sound:wanted,onExit:exit,onBack:returnToThemes};
  try{
    if(Object.hasOwn(factory,id)){
      if(typeof factory[id]!=='function')throw new Error('Missing theme script');
      releaseAudio();
      if(id==='red'){
        redFlow=factory.red({...common,canvas,onPhase:()=>{syncUI();render(t);}});
        redFlow.start();
      }else{
        overlayFlow=factory[id]({...common,colors,geometry,drawScene,rotate:rot,cubeKeyboard,
          controls:words.slice(0,3),
          onSeasonEnd(){if(!closed && overlayFlow && chosenTheme===i) completePalette(i);},
          cue(strength){
            if(!wanted||!enabled||ac?.state!=='running')return;
            if(!bus)makeBus();
            const pan=(i-3.5)/6, at=ac.currentTime+.008;
            if(strength==='breeze'){
              noise(at,490,205,3.8,.062,Math.random()*.6-.3,1.15,'lowpass');
              noise(at+.08,2150,4650,2.4,.012,-.2,.72);
              return;
            }
            if(strength==='step'){
              const foot=Math.random()*.2-.1;
              noise(at,370+Math.random()*65,75,.22,.102,foot,.02,'lowpass');
              noise(at+.02,5700,1560,.215,.024,foot,.022);
              return;
            }
            noise(at,[4100,2400,6100,1350][[3,4,5,7].indexOf(i)],500,strength===2?.32:.11,strength===0?.04:.085,pan,.009);
            tone(at,360+14*i,160+65*strength,.12,.04,pan,'sine',.004);
          },
          themeIds,names:words.slice(6),onSelect(i){returnToThemes();chooseTheme(i);},
          initial:packedPositions(geometry()).map((pos,i)=>({pos,scale:hoverScale[i],lift:hoverLift[i]})),
          onSound(value){
            wanted=value;rememberSound();
            if(!wanted){enabled=false;releaseAudio();}else trySound();
            syncUI();
          }
        });
        if(!overlayFlow)throw new Error('Could not start theme');
        resizeBuffer();
      }
    }else{
      if(enabled&&ac?.state==='running'&&!bus)makeBus();
      uiSound(i);
      completePalette(i);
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
function enableSound(){if(closed||!wanted||enabled||ac?.state!=='running'||document.hidden)return;enabled=true;makeBus();if(!finished&&!reduced&&phase!=='language'){const lead=t===0?.08:0;audioStart=ac.currentTime-t+lead;scheduleScore(audioStart,phase);origin=performance.now()+(lead-t)*1000;}syncUI();}
function trySound(){if(!wanted||closed||enabled||document.hidden)return;unlock().then(ok=>{if(ok)enableSound();}).catch(()=>{});}
function unlockOnGesture(e){if(!e.isTrusted||!wanted||closed||enabled||e.target?.closest?.('[data-sound],[data-exit]')||e.key==='Escape'||e.key==='Tab')return;trySound();}
function releaseAudio(){selectorPiano?.release(ac.currentTime);audioGeneration++;for(const n of scoreNodes){try{n.stop()}catch{}}scoreNodes.clear();if(bus){try{bus.disconnect()}catch{}bus=null;}audioStart=0;}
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
  tone(at,big?126:138+i*6,big?29:51+i*3,big?.77:.28,vol,pan,'sine',.006);tone(at+.008,big?218:243+i*9,big?48:98+i*4,big?.28:.14,vol*.27,pan,'triangle',.003);noise(at,big?3800:4700,100,big?.38:.17,vol*.66,pan,.004,'lowpass');noise(at+.008,8600,2300,.087,vol*.27,pan,.002,'highpass');if(big){rumble(at+.035,.94,.31);noise(at+.07,340,84,.48,.26,0,.024,'lowpass');}else{const pitch=440*2**((cubeMidi[i]-69)/12);tone(at+.012,pitch,pitch,.26,.048,pan,'sine',.004);}}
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
  noise(at(T.drop),rising?230:5100,rising?4200:220,.99,.44,0,.86);tone(at(T.drop),rising?51:210,rising?237:65,1.10,.19,0,'triangle',.88);landSound(at(T.land),0,true);
  fracture(at(T.crack),.51);noise(at(T.split),1700,6800,.32,.28,0,.058);tone(at(T.split),95,248,.29,.085,0,'triangle');
  for(let i=0;i<8;i++){const end=T.arrival+i*T.stagger,pan=(i-3.5)/4.6;noise(at(T.split+.06+i*.035),2800,410,.70,.09,pan,.24);landSound(at(end),i);}
  // No score or musical tail in the color selection stage.
}
// Kabir’s octave    ▏▐ ▐  ▏▐ ▐ ▐  ▏
//                   A S D F G H J K
// All three selectors use the same physical keyboard, including RTL pages.
const cubeMidi = [60, 62, 64, 65, 67, 69, 71, 72];
const cubeNotes = ['C4','D4','E4','F4','G4','A4','B4','C5'];
const cubeKeys = 'ASDFGHJK';
const cubeKeyboard = {midi:cubeMidi, create:createCubePiano, bind:bindCubePiano};
let selectorPiano;
// Build each struck note once at a modest sample rate. Each key excites
// three slightly different strings and a quieter, slower soundboard response.
function createCubePiano(ctx, destination) {
  const samples = [], voices = new Map(), rate = 24000;
  function strike(index) {
    if (samples[index]) return samples[index];
    const pitch = 440 * 2 ** ((cubeMidi[index] - 69) / 12), stiffness = .000164 + .000017 * index;
    const buffer = ctx.createBuffer(1, Math.ceil(2.85 * rate), rate);
    const data = buffer.getChannelData(0);
    // A damped resonator per partial, with faster attenuation in the treble.
    function mode(frequency, level, seconds, delay = 0) {
      const angle = 2 * Math.PI * frequency / rate;
      const decay = Math.exp(-1 / (seconds * rate)), square = decay * decay;
      const c = 2 * decay * Math.cos(angle);
      let previous = 0, current = level * Math.sin(angle);
      const end = Math.min(data.length, Math.ceil(delay + seconds * rate * 7));
      for (let j = delay; j < end; j++) {
        data[j] += current;
        const next = c * current - square * previous;
        previous = current;
        current = next;
      }
    }
    const levels = [1,.61,.32,.182,.132,.071,.025,.009,.032,.034,.021,.014,.009,.006];
    levels.forEach((level, i) => {
      const n = i + 1;
      const f = pitch * n * Math.sqrt(1 + stiffness * (n*n - 1));
      const decay = .695 / (1 + .21 * i + .047 * i*i + index * .039);
      mode(f, level * .091, decay);
      if (n <= 6) {
        mode(f * .99932, level * .056, decay * .84, 2);
        mode(f * 1.00064, level * .034, decay * 1.22, 3);
      }
    });
    mode(pitch * .5, .004, .74, 226);
    mode(pitch * 1.501, .011, .59, 182);
    mode(pitch * 2.003, .023, .51, 125);
    mode(135 + index * 6, .05, .02);
    // Felt contact is broad and short. The higher partials disappear first.
    let felt = 0, strength = .087, seed = 420 + index;
    for (let j = 0; j < 2200; j++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      felt += (seed / 2147483648 - 1 - felt) * .32;
      data[j] = data[j] * Math.min(1, j / 105) + felt * strength * Math.min(1, j / 16);
      strength *= .995;
    }
    for (let j = 0; j < 7200; j++) data[data.length - 1 - j] *= j / 7200;
    samples[index] = buffer;
    return buffer;
  }
  function damp(index, t) {
    const current = voices.get(index);
    if (!current) return;
    current.gain.setTargetAtTime(0, t, .027);
    current.source.stop(t + .16);
    voices.delete(index);
  }
  return {
    play(t, i) {
      // Only de-bounce the same key. Adjacent notes may start on the
      // same audio frame, including a chord played with both hands.
      const last = voices.get(i);
      if (cubeMidi[i] === undefined || last && t - last.time < .064) return;
      damp(i, t);
      if (voices.size >= 6) damp(voices.keys().next().value, t);
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = strike(i);
      level.gain.value = 1.12 - .009 * i;
      source.connect(level);
      const pan = ctx.createStereoPanner?.();
      if (pan) {
        pan.pan.value = (i - 3.5) * .109;
        level.connect(pan).connect(destination);
      } else level.connect(destination);
      voices.set(i, {time:t, source, gain:level.gain});
      source.onended = () => {
        if (voices.get(i)?.source === source) voices.delete(i);
        source.disconnect(); level.disconnect(); pan?.disconnect();
      };
      source.start(t);
    },
    release(t) { for (const i of voices.keys()) damp(i, t); }
  };
}

// A tap still chooses a theme. A swipe belongs to the instrument, even
// on devices which keep sending every touch event to the first button.
function bindCubePiano(buttons, {signal, ready, play, redraw, playing = () => false, columns = () => geometry().cols}) {
  const timers = [], drags = new Map(), blocked = new Set();
  const options = {signal}, capture = {signal, capture:true};
  let hovered = -1, lastSwipeTarget, tapTimer;
  const cancelTap = () => clearTimeout(tapTimer);
  function blockClick(id, target) {
    lastSwipeTarget = target;
    blocked.add(id);
    if (blocked.size > 12) blocked.delete(blocked.values().next().value);
  }
  function strike(i) {
    if (i < 0 || !ready() || document.hidden) return;
    const button = buttons[i];
    play(i);
    button.dataset.struck = '';
    redraw?.();
    clearTimeout(timers[i]);
    timers[i] = setTimeout(() => {
      delete button.dataset.struck;
      if (ready()) redraw?.();
    }, 228);
  }
  function clear() {
    cancelTap(); hovered = -1; lastSwipeTarget = null;
    drags.clear(); blocked.clear();
    buttons.forEach((b, i) => { clearTimeout(timers[i]); delete b.dataset.struck; });
  }
  signal.addEventListener('abort', clear, {once:true});
  window.addEventListener('blur', clear, options);
  buttons.forEach((b, i) => {
    b.dataset.note = cubeNotes[i];
    b.setAttribute('aria-keyshortcuts', cubeKeys[i]);
    b.setAttribute('aria-description', cubeNotes[i] + ' · ' + cubeKeys[i]);
    b.addEventListener('focus', () => {
      if (b.matches(':focus-visible') && hovered !== i) strike(i);
    }, options);
    b.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !ready()) return;
      cancelTap(); lastSwipeTarget = null;
      blocked.delete(e.pointerId);
      drags.set(e.pointerId, {x:e.clientX, y:e.clientY, key:i, swept:false, at:e.timeStamp});
      if (e.isTrusted) b.setPointerCapture?.(e.pointerId);
      strike(i);
    }, options);
    b.addEventListener('click', e => {
      cancelTap();
      // Older touch browsers send a MouseEvent without a pointerId.
      if (e.detail && (blocked.delete(e.pointerId) || e.pointerId == null && lastSwipeTarget === b)) {
        e.preventDefault(); e.stopImmediatePropagation(); return;
      }
      if (!playing() || !ready()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.detail) strike(i);
    }, capture);
  });
  document.addEventListener('pointermove', e => {
    if (!ready() || document.hidden) return;
    const drag = drags.get(e.pointerId);
    if (!drag) {
      if (e.pointerType === 'touch' || e.buttons) return;
      const i = buttons.indexOf(e.target);
      if (i !== hovered) { hovered = i; strike(i); }
      return;
    }
    const distance = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    const i = buttons.indexOf(document.elementFromPoint(e.clientX, e.clientY));
    if (distance > 10 || i >= 0 && i !== drag.key) drag.swept = true;
    if (i < 0 || i === drag.key) return;
    const cols = columns();
    // Keep fast glissandi intact even when the browser coalesces moves.
    if (Math.floor(i / cols) === Math.floor(drag.key / cols)) {
      const step = Math.sign(i - drag.key);
      for (let j = drag.key + step; j !== i; j += step) strike(j);
    }
    strike(i);
    drag.key = i;
  }, {signal, passive:true});
  const release = e => {
    const drag = drags.get(e.pointerId);
    if (!drag) return;
    if (drag.swept || Math.hypot(e.clientX - drag.x,e.clientY - drag.y) > 10) {
      blockClick(e.pointerId, e.target);
    } else if (e.type === 'pointerup' && e.pointerType === 'touch' && e.isPrimary &&
               e.timeStamp - drag.at < 550 && !playing() && ready()) {
      // Chromium may drop the first click after a sweep and a viewport change.
      // Let a native click win, then recover only a short tap on the same key.
      const key = buttons[drag.key], id = e.pointerId;
      if (document.elementFromPoint(e.clientX, e.clientY) === key) {
        cancelTap();
        tapTimer = setTimeout(() => {
          if (signal.aborted || !ready() || document.hidden || playing()) return;
          blockClick(id, key);
          key.click();
        }, 115);
      }
    }
    drags.delete(e.pointerId);
  };
  document.addEventListener('pointerup', release, capture);
  document.addEventListener('pointercancel', release, capture);
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || !ready() || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    const code = /^Key[A-Z]$/.test(e.code) ? e.code[3] : e.key.toUpperCase();
    const i = code.length === 1 ? cubeKeys.indexOf(code) : -1;
    if (i >= 0) {
      e.preventDefault();
      if (!e.repeat) strike(i);
      return;
    }
    const from = buttons.indexOf(document.activeElement);
    if (from < 0 || !e.key.startsWith('Arrow')) return;
    const cols = columns();
    const offset = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-cols, ArrowDown:cols}[e.key];
    if (!offset) return;
    e.preventDefault(); hovered = -1;
    buttons[(from + offset + buttons.length) % buttons.length].focus({preventScroll:true});
  }, options);
  return clear;
}
function uiSound(i) {
  if (!wanted || !finished || document.hidden || closed) return;
  const start = () => {
    if (!enabled || ac?.state !== 'running' || document.hidden || closed) return;
    selectorPiano ??= createCubePiano(ac, limiter);
    selectorPiano.play(ac.currentTime + .004, i);
  };
  if (ac?.state === 'running') { enableSound(); start(); return; }
  // Don't queue hover notes before autoplay permission. A first key press
  // can unlock Web Audio asynchronously and must still play that same key.
  if (navigator.userActivation && !navigator.userActivation.isActive) return;
  const before = performance.now(), generation = audioGeneration;
  unlock().then(ok => {
    if (!ok || !wanted || generation !== audioGeneration || performance.now() - before > 220) return;
    enableSound(); start();
  });
}
function readPeak(){if(!analyser||!enabled)return;const a=peakSamples||(peakSamples=new Float32Array(analyser.fftSize));analyser.getFloatTimeDomainData(a);for(const n of a)peak=Math.max(peak,Math.abs(n));}
// Procedural plates share one coordinate system. Noise is generated once per
// play, outside the paint loop. The fallback runs in short strips without workers.
// The cube palette wraps around the star in spectral order. A cool black
// seam between violet and rose travels with the luminous surface.
const spectrum=[0,5,4,3,1,2,6,7].map(i=>colors[i]);
function plasmaMap(kind,n,hues){
 const {abs,sqrt,exp,min,max,floor}=Math;
 const unit=x=>min(1,max(0,x)),ease=x=>(x=unit(x),x*x*(3-2*x));
 const field=new Float32Array(65536),data=new Uint8ClampedArray(n*n*4);
 let seed=910399+(kind+1)*4391;
 for(let j=0;j<field.length;j++){
  seed=(Math.imul(seed,1664525)+1013904223)|0;
  field[j]=seed/2147483648;
 }
 function noise(x,y){
  const i=floor(x),j=floor(y),k=(i+256*j)&65535;
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  return (field[k]*(1-u)+field[(k+1)&65535]*u)*(1-v)+(field[(k+256)&65535]*(1-u)+field[(k+257)&65535]*u)*v;
 }
 function turbulence(x,y,layers){
  let sum=0,amp=.58;
  for(let i=0;i<layers;i++){
   sum+=amp*noise(x,y);
   const p=x*1.63+y*1.22+23.4;
   y=y*1.63-x*1.22+17.1;x=p;amp*=.54;
  }return sum;
 }
 // Black-body ramp, with cooler soot around the edge.
 const ramp=kind===0?hues.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))):
  [[7,3,9],[45,10,12],[113,21,6],[193,40,4],[252,79,6],[255,144,16],[255,200,58],[255,239,153],[255,254,236]];
 const color=new Uint8ClampedArray(1024);
 for(let i=0;i<256;i++){
  const z=i/32,k=floor(z),v=kind===0?ease((z-k-.14)*1.39):z-k;
  for(let j=0;j<3;j++)color[4*i+j]=ramp[k][j]+(ramp[(k+1)%ramp.length][j]-ramp[k][j])*v;
 }
 function rows(first,end){
  for(let j=first;j<end;j++){
   const y=(j+.5)*2/n-1;
   for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,r=sqrt(x*x+y*y),k=(j*n+i)*4;
    if(r>=1)continue;
    const dx=x/(r+.00001),dy=y/(r+.00001);
    let red,green,blue,a;
    if(kind===0){
     // Project two warped noise bands over a hemisphere. Bright narrow folds
     // and a translucent corona share the limb, so the rim never floats.
     const d=1.6*r, z=sqrt(max(0,1-d*d));
     const u=3*x+.8*z,v=3*y-.6*z;
     const w=turbulence(u,v,4),q=turbulence(v+4,u+2,4);
     const stream=turbulence(3*u+1.8*q,3*v+1.65*w,5);
     const ridge=1/(1+abs(stream+.13*q)*29);
     const edge=d-1+.011*stream;
     // Twist the hues into the folds. The same current crosses the limb
     // into the corona without a hard change of hue.
     const angle=Math.atan2(y,x)+1.62*z+.57*w+.41*q+.21*stream;
     const ix=(floor(angle*(128/Math.PI))&255)*4;
     let light,white;
     if(edge<=0){
      const core=1-ease((d-.06+stream*.19+w*.10)*2.08);
      light=1.00+.65*w+.55*stream+.42*ridge;
      white=unit(core+.52*ridge*ridge+.92*exp(edge*57));
      a=1;
     }else{
      const jets=turbulence(dx*11+q,dy*11+w+edge*1.2,4);
      light=1.18;white=.7*ridge;
      a=(.67+jets+ridge)*exp(-edge*10)*ease((1-r)*8);
     }
     light*=1-white;
     red=(color[ix]-16)*light+255*white;green=(color[ix+1]-16)*light+255*white;blue=(color[ix+2]-16)*light+255*white;
    }else{
     // Advect radial ridges through two independent folds. The outer
     // shell is hollow so its motion reveals the hotter, faster layer below.
     const shell=kind===2,cloud=kind===3;
     const spoke=turbulence(dx*8+r*2,dy*8-r,4);
     const u=turbulence(x*4+1.6*spoke,y*4,4),v=turbulence(y*4+31,x*4+spoke,4);
     const grain=turbulence(8*x+1.45*u+dx*spoke,8*y+1.45*v+dy*spoke,6);
     const fold=turbulence(16*x+2*u+grain,16*y+2*v-grain,4);
     const flame=1/(1+abs(grain+.26*fold)*14);
     const d=r+.16*u+.09*v+.097*grain-.142*spoke;
     let heat;
     if(shell){
      const ridge=abs(d-.66);
      a=ease((.22-ridge)*9)*(.72+fold*.38);
      heat=.69-ridge*3.4+.29*fold+.21*flame+.14*grain;
     }else{
      const k=cloud?.55:.70;
      a=ease((k+.16-d)*6);
      heat=(cloud?.63:1.04)-d*(cloud?.68:1.13)+.34*grain+.21*fold+.20*flame+.11*u;
     }
     const ix=floor(unit(heat)*255)*4;
     red=color[ix];green=color[ix+1];blue=color[ix+2];
     a*=ease((1-r)*7);
    }
    data[k]=red;data[k+1]=green;data[k+2]=blue;data[k+3]=unit(a)*255;
   }
  }
 }
 return {rows,data};
}
const maps=[],mapSizes=[352,640,496,160];
let volumeWorker=null,volumeURL=null,volumeTimer=0,volumeReady=0;
function installVolume(k,n,data){
 if(maps[k])return;
 const buffer=document.createElement('canvas');buffer.width=buffer.height=n;
 const c=buffer.getContext('2d');if(!c)return false;
 const im=c.createImageData(n,n);
 im.data.set(data);c.putImageData(im,0,0);maps[k]=buffer;volumeReady++;return true;
}
function releaseVolumeWorker(){
 if(volumeWorker){volumeWorker.terminate();volumeWorker=null;}
 if(volumeURL){URL.revokeObjectURL(volumeURL);volumeURL=null;}
}
function stopVolumes(){
 releaseVolumeWorker();clearTimeout(volumeTimer);volumeTimer=0;
 maps.length=0;volumeReady=0;
}
function queueVolumes(){
 let layer,row=0,n;
 function strip(){
  volumeTimer=0;
  if(closed||phase!=='energy'||volumeReady>=mapSizes.length)return;
  const k=volumeReady;
  if(!layer){n=k===0?256:mapSizes[k]/2;layer=plasmaMap(k,n,spectrum);row=0;}
  const at=performance.now();
  do{layer.rows(row,Math.min(row+4,n));row+=4;}while(row<n&&performance.now()-at<3);
  if(row>=n){try{if(!installVolume(k,n,layer.data))return;}catch{return;}layer=null;}
  if(volumeReady<mapSizes.length)volumeTimer=setTimeout(strip,5);
 }
 volumeTimer=setTimeout(strip,1);
}
function prepareVolumes(){
 if(closed||volumeReady===mapSizes.length||volumeWorker||volumeTimer)return;
 try{
  // The minified page and the worker have independent function names.
  const code='const plasmaMap=('+plasmaMap.toString()+');\nself.onmessage=({data:{sizes,spectrum}})=>{sizes.forEach((n,k)=>{const a=plasmaMap(k,n,spectrum);a.rows(0,n);self.postMessage({k,n,data:a.data},[a.data.buffer])})}';
  volumeURL=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
  const worker=volumeWorker=new Worker(volumeURL);
  worker.onmessage=e=>{
   if(closed||volumeWorker!==worker)return;
   try{const {k,n,data}=e.data;if(!installVolume(k,n,data)||volumeReady===mapSizes.length)releaseVolumeWorker();}
   catch{releaseVolumeWorker();queueVolumes();}
  };
  worker.onerror=e=>{e.preventDefault?.();if(volumeWorker===worker){releaseVolumeWorker();queueVolumes();}};
  worker.postMessage({spectrum,sizes:mapSizes.map(n=>M<500?Math.round(n*.75):n)});
 }catch{releaseVolumeWorker();queueVolumes();}
}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);ctx.fillStyle=color;ctx.fill();}
function pulseAt(time,at){const x=(time-at)/.16;return Math.exp(-x*x*2)+.47*Math.exp(-(((time-at-.155)/.11)**2)*2.2);}
function flare(stops,n=192){
 const a=document.createElement('canvas');a.width=a.height=n;
 const c=a.getContext('2d');if(!c)return null;
 const r=n/2,g=c.createRadialGradient(r,r,0,r,r,r);
 for(const [q,color] of stops)g.addColorStop(q,color);
 c.fillStyle=g;c.fillRect(0,0,n,n);return a;
}
// Small points use small source textures, avoiding hundreds of full-size
// flare minifications on software-backed canvas.
const spriteRamp=[[0,'rgba(255,255,255,1)'],[.10,'rgba(255,255,255,.9)'],[.27,'rgba(221,238,255,.32)'],[.60,'rgba(137,184,255,.055)'],[1,'rgba(100,150,255,0)']];
const sprite=flare(spriteRamp,64),tiny=flare(spriteRamp,22);
function glow(x,y,r,alpha=1){
 if(!sprite||r<=0||alpha<=0)return;
 ctx.globalAlpha=clamp(alpha);ctx.drawImage(r<12&&tiny?tiny:sprite,x-r,y-r,r*2,r*2);ctx.globalAlpha=1;
}
const solarRamp=[[0,'#fffef9'],[.16,'#fff9b8'],[.36,'#ffb329c9'],[.63,'#f6401140'],[1,'#b4090000']];
const solar=flare(solarRamp),ember=flare(solarRamp,18);
const flash=flare([[0,'#fff'],[.43,'#fff'],[.56,'#fffadbfb'],[.69,'#ffde84e0'],[.83,'#ff813883'],[1,'#ff652100']],384);
const pin=flare([[0,'#fff'],[.22,'#fff'],[.41,'#c7eaffcb'],[.66,'#5797ff38'],[1,'#6dadff00']],32);
const halos=spectrum.map(hue=>flare([[0,hue],[.34,hue+'72'],[1,hue+'00']],48));
function plate(img,x,y,rx,ry,alpha,turn=0){
 if(!img||alpha<.004||rx<.1||ry<.1)return;
 ctx.globalAlpha=clamp(alpha);
 if(turn){ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.drawImage(img,-rx,-ry,rx*2,ry*2);ctx.restore();}
 else ctx.drawImage(img,x-rx,y-ry,rx*2,ry*2);
}
function streak(img,x,y,span,power){
 plate(img,x,y,span,M*.013,power*.56);
 plate(img,x,y,span*.78,Math.max(1.3,M*.0026),power);
 plate(img,x,y,span*.19,M*.032,power*.74);
}
const motes=Array.from({length:620},(_,i)=>{
 const lane=i%6,d=rand(),r=rand()**3,a=lane*TAU/6+(rand()-.5)*(.088+d*d*1.68);
 rand();rand(); // Keep the original star-field sequence after dropping two motion attributes.
 return {a,s:.5+r*1.68,v:rand(),phase:rand()*TAU};
});
seed=1182533688; // Supernova debris.
const sparks=Array.from({length:740},(_,i)=>{
 const a=rand()*TAU,v=rand(),big=rand()**3;
 return {dx:Math.cos(a),dy:Math.sin(a),s:.5+big*2.35,v,lag:rand()**3*.49,speed:.42+rand()*1.01,life:.5+rand()*.91};
});
const {sin,cos,exp,abs}=Math;
// Backlit particulate sheet. Stars at different depths slow and twinkle
// independently of the inflowing matter.
function stars(time,alpha,rush=0){
 ctx.fillStyle='#cef1ff';
 const scale=Math.max(.75,M/740);
 for(let i=0;i<620-120*energyTier;i++){
  const p=motes[i],z=1+time*p.v*.024+rush*(.5+p.v);
  const x=cos(p.a*7.7+p.phase)*W*z*.59,y=sin(p.phase*2.52)*H*z*.56;
  if(abs(x)>W/2||abs(y)>H/2)continue;
  const a=alpha*(.29+.17*sin(p.phase+time*(1+4*p.v)))*p.v;
  const r=p.s*scale;
  if(p.s>1.82)plate(pin,x,y,r*2,r*2,a*1.9);
  else{ctx.globalAlpha=a;ctx.fillRect(x,y,r,r);}
 }
}
// Pool paths by streak width and brightness. No per-frame coordinate arrays
// or color strings for the 1,020 original inward paths.
const streakBins=Array.from({length:20},()=>[]),head=new Float32Array(4);
const edgeAngles=[-2.36,-.785,2.36,.785];
function traceParticle(p,q,j){
 const wave=sin(Math.PI*q),angle=p.twist*wave*.62;
 const d=(1-q)**1.10,c=cos(angle)*d,s=sin(angle)*d;
 const curl=wave*p.curve*M*.36;
 head[j]=W/2+p.x*W*c-p.y*H*s+p.cx*curl;
 head[j+1]=H/2+p.x*W*s+p.y*H*c+p.cy*curl;
}
for(const p of particles){
 const a=edgeAngles[p.edge];p.cx=-sin(a);p.cy=cos(a);
 p.x=(p.edge%2===0?-1:1)*(.51+.06*p.v);
 p.y=(p.edge<2?-1:1)*(.50+.08*p.u);
}
function gather(time,rad){
 const scale=clamp(M/650,.7,1.5),radius=rad*rad*.87;
 for(let i=0;i<particles.length;i++){
  const p=particles[i],q=(time-p.start)/p.duration;
  if(q<=0||q>=1||(energyTier>0&&p.r<.46+.18*energyTier&&i%2))continue;
  const u=1-(1-q)**1.52;
  traceParticle(p,u,0);
  const x=head[0],y=head[1],x0=x-W/2,y0=y-H/2;
  if(x0*x0+y0*y0<radius||abs(x0)>W*.5+35||abs(y0)>H*.5+35)continue;
  const a=p.light*smooth(q/.10)*smooth((1-q)/.13);
  if(a<.035)continue;
  traceParticle(p,Math.max(0,u-.009-.018*q),2);
  const rr=p.r*(.60+.58*q),band=Math.min(3,Math.floor(rr*1.42));
  streakBins[band*5+Math.min(4,Math.floor(a*5))].push(x,y,head[2],head[3]);
  if(p.r>1.05)plate(tiny,x,y,rr*scale*5.8,rr*scale*5.8,a*.70);
 }
 ctx.strokeStyle='#d8ecff';ctx.fillStyle='#fff';
 for(let j=0;j<streakBins.length;j++){
  const bin=streakBins[j];if(!bin.length)continue;
  const r=(.41+.69*Math.floor(j/5))*scale;
  ctx.lineWidth=Math.max(.4,r*.65);ctx.globalAlpha=(j%5+.5)*.20;
  ctx.beginPath();
  for(let i=0;i<bin.length;i+=4){
   ctx.moveTo(bin[i+2],bin[i+3]);ctx.lineTo(bin[i],bin[i+1]);
  }
  ctx.stroke();
  for(let i=0;i<bin.length;i+=4)ctx.fillRect(bin[i]-r*.65,bin[i+1]-r*.65,r*1.30,r*1.30);
  bin.length=0;
 }
 ctx.globalAlpha=1;
}
// Magnetically tethered arcs bloom and sweep along the spinning limb.
function prominences(time,x,y,r,power,spin){
 ctx.save();ctx.translate(x,y);ctx.scale(r,r);
 for(let i=0;i<7;i++){
  const phase=i*17+time*(1.45+.26*(i%3)),step=.5+.5*sin(phase);
  if(step<.09)continue;
  const arc=i*2.4+time*(.65+.27*sin(i*42))+.12*cos(phase);
  ctx.save();ctx.rotate(arc);
  const span=.09+.17*step, height=.13+step*.26;
  ctx.beginPath();
  for(let j=0;j<3;j++){
   ctx.moveTo(.93,-span);
   ctx.bezierCurveTo(1+height*.7,-span*(1.5+j*.2),
     1+height*(1.23+j*.12),span*(1+.4*cos(phase*2)),.92,span);
  }
  ctx.globalAlpha=power*step*.31;ctx.lineWidth=.032;
  ctx.strokeStyle=spectrum[Math.round((arc-spin)*8/TAU)&7];ctx.stroke();
  ctx.lineWidth=Math.max(.006,.58/r);ctx.strokeStyle='#e7faff';ctx.stroke();
  plate(pin,.99,-span,.16,.15,power*step*.84);
  ctx.restore();
 }
 ctx.restore();
}
function convergence(time){
 const cx=W/2,cy=H/2,progress=smooth((time-T.gather)/(T.hold-T.gather));
 const base=M*(.006+.069*progress),beat=time>=3?pulseAt(time,T.pulse1)+pulseAt(time,T.pulse2):0;
 const compression=smooth((time-(T.burst-.18))/.15);
 const rad=base*(1+.24*beat+.025*sin(time*38))*(1-.64*compression);
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(time<4)gather(time,rad); // Last particle lands before 3.98 s.
 if(progress>.015){
  for(let i=0;i<4;i++){
   const tilt=.17+i*.21,rr=rad*(1.26+i*.15),ang=time*(.8+i*.19)+i*1.52;
   ctx.globalAlpha=.15*progress+.10*beat;
   ctx.beginPath();ctx.ellipse(cx,cy,rr,rr*tilt,ang,.1+i*.5,Math.PI*1.67+i*.5);
   ctx.strokeStyle='#a1c8ff';ctx.lineWidth=.85+i*.17;ctx.stroke();
  }
  for(const p of orbitMotes){
   const a=p.a+time*(.82+.35*p.z),rr=rad*(1.12+.33*sin(p.p+time*2.2))*(1+.11*beat);
   const x=cx+cos(a)*rr,y=cy+sin(a)*rr*(.65+.25*p.z);
   glow(x,y,p.s*3.9,progress*(.19+.42*(.5+.5*sin(time*9+p.p))));
  }
  glow(cx,cy,rad*(5.1+beat*.8),.24*progress+.07*beat);
  glow(cx,cy,rad*2.5,.35*progress);
  const size=rad*1.6,spin=1.79*time+.17*sin(time*3.85)+compression*.27;
  // Each limb throws a little of its colour onto the surrounding dust.
  // Vary the emission independently of the two pulses in the white core.
  for(let i=0;i<halos.length;i++){
   const angle=spin+i*TAU/8,charge=.52+.44*cos(i*2.4-time*6.3);
   const width=rad*(.91+charge*.22+beat*.12);
   plate(halos[i],cx+cos(angle)*rad,cy+sin(angle)*rad,width,width,(.12+.34*charge+.20*beat)*progress);
  }
  if(maps[0]){
   ctx.globalCompositeOperation='source-over';
   plate(maps[0],cx,cy,size,size,1,spin);
   plate(maps[0],cx,cy,size,size,.13,-.73*time);
   ctx.globalCompositeOperation='lighter';
  }else{
   ctx.globalAlpha=1;ellipse(cx,cy,rad,rad,'#f7fbff');
  }
  if(progress>.1){
   prominences(time,cx,cy,rad,progress,spin);
   streak(pin,cx,cy,rad*(2.4+beat*2),progress*(.20+beat*.45));
   glow(cx,cy,rad*1.40,.16+.27*beat);
  }
  if(beat>.05)for(let k=0;k<3;k++){
   ctx.globalAlpha=beat*(.28-k*.07);ctx.strokeStyle='#d2ebff';
   ctx.lineWidth=(1.7-k*.4)*Math.max(.65,M/750);
   ctx.beginPath();ctx.arc(cx,cy,rad*(1.45+k*.27+beat*.40),0,TAU);ctx.stroke();
  }
  if(compression>.01){
   glow(cx,cy,base*3.3,compression*.44);
   ctx.strokeStyle='rgba(214,239,255,'+(compression*.52)+')';ctx.lineWidth=1;
   ctx.beginPath();ctx.arc(cx,cy,base*(2.0-1.52*compression),0,TAU);ctx.stroke();
  }
 }
 ctx.restore();
}
function blastDebris(age,R,fade){
 const zoom=1-exp(-age*3.8),unit=clamp(M/800,.64,1.55);
 ctx.lineCap='round';
 for(let i=0;i<4;i++){
  ctx.beginPath();
  for(let j=i;j<740-130*energyTier;j+=4){
   const p=sparks[j],z=age-p.lag;
   if(z<=0||z>=p.life)continue;
   const f=z/p.life,s=exp(-z*2.85),d=M*.018+R*(1-s)*p.speed;
   const x=d*p.dx,y=d*p.dy+M*z*z*(.036+.16*p.v);
   if(abs(x)>W*.55||abs(y)>H*.55)continue;
   const tail=(.06+R*s*(.011+.067*p.v*p.v))*Math.min(1,z*36)*(1-f*f);
   ctx.moveTo(x,y);ctx.lineTo(x-p.dx*tail,y-p.dy*tail);
  }
  ctx.globalAlpha=fade*(.49+i*.15)*(1-.37*zoom);
  ctx.strokeStyle=['#ff4710','#ff981B','#ffbe55','#fff7cc'][i];ctx.lineWidth=unit*(.67+i*.22);ctx.stroke();
 }
 for(let j=0;j<350-64*energyTier;j++){
  const p=sparks[j],z=age-p.lag;if(z<=0||z>=p.life)continue;
  const d=M*.018+R*(1-exp(-z*2.85))*p.speed;
  const x=d*p.dx,y=d*p.dy+M*z*z*(.036+.16*p.v),r=unit*p.s*(2+3*p.v);
  if(abs(x)>W*.52||abs(y)>H*.52)continue;
  plate(ember,x,y,r,r,fade*(1-z/p.life)**.75);
 }
}
function explosion(time){
 const age=time-T.burst,shock=exp(-age*4.2),R=Math.hypot(W,H)/2;
 if(age>1.47){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);return;}
 const front=1-exp(-age*2.42),heat=1-smooth((age-1.10)/.42),white=smooth((age-.9)/.68);
 const scale=M*(.059+.49*front)+R*age*.235;
 const kick=M*.013*exp(-age*6);
 ctx.save();ctx.translate(W/2+sin(age*91)*kick,H/2+sin(age*68)*kick*.73);
 ctx.globalCompositeOperation='lighter';
 if(age<.64)stars(time,.76*shock,front*.62);
 if(age<.26)plate(pin,0,0,M*1.05,M*.62,.052*(1-age/.26));
 const hot=scale*(1.63+.23*shock);
 plate(solar,0,0,hot,hot*.86,.64*heat);
 const frontRadius=M*.02+R*(1-exp(-age*3.85))*1.12;
 // A ragged, ray-lit outer front runs ahead of the fire.
 const shellRadius=frontRadius*1.21;
 plate(maps[2],0,0,shellRadius,shellRadius,.47*heat*(1-.72*front));
 ctx.globalCompositeOperation='source-over';
 plate(maps[1],0,0,scale,scale,heat,.26*age);
 const roll=M*(.028+.195*front);
 for(let i=0;i<13-energyTier*2;i++){
  const p=sparks[i],d=scale*(.48+.38*p.v),s=roll*(.56+.72*p.speed);
  plate(maps[3],p.dx*d,p.dy*d-M*age*age*.098,s,s,heat*front*(.53+.31*p.v),age*(p.v-.5)*2.6+i);
 }
 ctx.globalCompositeOperation='lighter';
 const curl=scale*(.83+.28*front);
 plate(maps[2],0,0,curl,curl,heat*(.64+.16*sin(age*12)),.68-age*.44);
 const luminosity=scale*(.81+.41*shock);
 plate(solar,0,0,luminosity,luminosity,.91*heat);
 // The flash races along the equator ahead of the hot core.
 if(age<.62){
  const progress=age/.62,shockR=R*(.03+1.23*out(progress));
  ctx.save();ctx.scale(1,.23+progress*.18);ctx.beginPath();
  ctx.ellipse(0,0,shockR,shockR,0,0,TAU);
  ctx.strokeStyle='#ffae52';ctx.lineWidth=M*(.012+.033*progress);ctx.globalAlpha=.39*(1-progress)**2;ctx.stroke();
  ctx.strokeStyle='#fff1ab';ctx.lineWidth=M*(.002+.003*progress);ctx.globalAlpha=.76*(1-progress)**2;ctx.stroke();
  ctx.restore();
  for(const s of [-1,1])plate(solar,s*shockR,0,M*.15,M*.033,.8*(1-progress)**2);
 }
 plate(solar,0,0,hot*1.43,scale*.082,heat*(.12+.78*shock));
 streak(solar,0,0,M*(.48+age*2),shock*.97);
 blastDebris(age,R,heat);
 const outflow=R*white*1.76+M*.012;
 if(white>.001)plate(flash,0,0,outflow,outflow,white*2);
 ctx.restore();
 if(white>.28){ctx.globalAlpha=smooth((white-.28)/.72);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
}
const V=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const faces=[{i:[0,3,2,1],n:[0,0,-1]},{i:[4,5,6,7],n:[0,0,1]},{i:[0,4,7,3],n:[-1,0,0]},{i:[1,2,6,5],n:[1,0,0]},{i:[0,1,5,4],n:[0,-1,0]},{i:[3,7,6,2],n:[0,1,0]}];
function rot(v,a){let [x,y,z]=v;const [ax,ay,az]=a,cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),cz=Math.cos(az),sz=Math.sin(az);[y,z]=[y*cx-z*sx,y*sx+z*cx];[x,z]=[x*cy+z*sy,-x*sy+z*cy];return [x*cz-y*sz,x*sz+y*cz,z];}
function hexRGB(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}
function tint(hex,k){return 'rgb('+hexRGB(hex).map(v=>Math.round(clamp(k>=0?v+(255-v)*k:v*(1+k),0,255))).join(',')+')';}
function project(v,cx,cy){const f=Math.max(550,M*1.3),p=f/(f-v[2]);return [cx+v[0]*p,cy-v[1]*p];}
const finalAngle=[.30,-.39,0];
function drawScene(cubes,cx,cy,brush=ctx,finishFace,ownMaterial=false){
  const ctx=brush;
  function facePath(points){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();}
  const list=[];for(const c of cubes){const verts=V.map(v=>rot(v.map(x=>x*c.s*.5),c.a).map((x,k)=>x+c.pos[k]));for(const f of faces){const n=rot(f.n,c.a);if(n[2]<.025)continue;const points=f.i.map(i=>{const world=project(verts[i],cx,cy);if(!c.local)return world;const local=project([verts[i][0]-c.pos[0],verts[i][1]-c.pos[1],verts[i][2]-c.pos[2]],cx+c.pos[0],cy-c.pos[1]);return world.map((v,j)=>mix(v,local[j],c.local));});const z=f.i.reduce((sum,i)=>sum+verts[i][2],0)/4;list.push({points,z,n,color:c.color,priority:c.priority||0});}}
  list.sort((a,b)=>a.priority-b.priority||a.z-b.z);for(const f of list){const p=f.points,n=f.n,light=n[0]*-.36+n[1]*.80+n[2]*.51,k=clamp(light*.44-.16,-.41,.31)*(f.color===colors[6]?.48:1),mid=[p.reduce((a,v)=>a+v[0],0)/4,p.reduce((a,v)=>a+v[1],0)/4],inner=p.map(v=>[mix(v[0],mid[0],.055),mix(v[1],mid[1],.055)]);
    // A custom glass surface replaces the solid material after its reveal.
    if(ownMaterial&&finishFace){finishFace(f,mid);continue}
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
function boxes(time){const g=geometry(),{s,large,cx,cy}=g;if(time<T.drop)return;const cubes=[];if(time<T.split){const p=clamp((time-T.drop)/(T.land-T.drop)),a=clamp((time-T.land)/.37),b=time>=T.land?Math.sin(a*Math.PI)*large*.10:0,cr=clamp((time-T.crack)/(T.split-T.crack)),dy=rising?mix(-H*.61-large,0,1-(1-p)**2.65)+Math.sin(p*Math.PI)*large*.38+b*.39:mix(-H*.85-large,0,p**2.12)+b;const angles=[mix(rising?1.04:-.99,finalAngle[0],out(p))+.055*Math.sin(a*TAU)*(1-a),mix(-1.36,finalAngle[1],out(p)),mix(.44,-.015,out(p))+.04*Math.sin(a*TAU)*(1-a)];const scale=1+.032*Math.sin(cr*Math.PI*4)*cr;shadow(cx,cy+large*.70+(rising?Math.max(0,-dy):0),large*(.75+.25*p),large*.19,rising?.30*smooth(p):.06+.24*smooth(p));impactWave(time,T.land,cx,cy+large*.70,large*.85);for(let i=0;i<8;i++)cubes.push({pos:assembled(i,large,angles,[0,dy,0],1+.006+cr*.16),a:angles,s:large*.5*scale*.997,color:colors[i]});}
  else{const splitTime=time-T.split,packed=packedPositions(g);breakupDust(time,g);for(let i=0;i<8;i++){const end=T.arrival+i*T.stagger,dur=end-T.split,p=clamp(splitTime/dur),e=inout(p),arc=Math.sin(p*Math.PI),from=assembled(i,large,finalAngle,[0,0,0],1.14),to=packed[i],h=hoverLift[i],sc=hoverScale[i];const lift=arc*(large*.32+((i%3)*.09*large)),landing=clamp((time-end)/.29),bounce=time>=end?Math.sin(landing*Math.PI)*s*.095:0;const pos=[mix(from[0],to[0],e),mix(from[1],to[1],e)+lift+bounce+h,mix(from[2],0,e)];const angle=finalAngle.map((x,j)=>x+arc*(j===0?((i%2?1:-1)*1.1):j===1?((i%3-1)*1.8):((i-3.5)*.14))+(sc-1)*(j===0?.17:j===1?-.13:0));const size=mix(large*.5,s,e)*sc;shadow(cx+pos[0],cy-to[1]+s*.67,s*(.66+.27*sc),s*.18,.19/(1+Math.abs(pos[1]-to[1])/s*.7));impactWave(time,end,cx+to[0],cy-to[1]+s*.67,s*.74);cubes.push({pos,a:angle,s:size,color:colors[i],local:smooth((p-.65)/.35),priority:sc>1.04?1:0});}}
  if (finished && chosenTheme < 0) {
    // The lit cube grows, moving its neighbours. Keep note labels aligned
    // to the packed artwork but leave the hitboxes stable under a swipe.
    for (let i=0; i<cubes.length; i++) {
      const delta = Math.round(cubes[i].pos[0] - finalPos(i,g)[0]);
      targets[i].style.setProperty('--key-x',delta+'px');
    }
  }
  drawScene(cubes,cx,cy);
  if(time>=T.land&&time<T.land+.48){const q=(time-T.land)/.48;ctx.save();for(let j=0;j<24;j++){const a=j*TAU/24,rr=large*(.50+out(q)*1.07),x=cx+Math.cos(a)*rr,y=cy+large*.68+Math.sin(a)*rr*.15;ctx.globalAlpha=(1-q)**2*.22;ellipse(x,y,2.0+(j%3)*.6,1.0+(j%3)*.3,'#7d7785');}ctx.restore();}
  if(time>=T.crack&&time<T.split){const p=clamp((time-T.crack)/(T.split-T.crack));ctx.save();ctx.globalCompositeOperation='screen';const intensity=Math.sin(p*Math.PI)*.7;const g=ctx.createRadialGradient(cx,cy,large*.12,cx,cy,large*.78);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.60,'rgba(255,255,255,'+(intensity*.12)+')');g.addColorStop(1,'rgba(255,255,255,0)');ellipse(cx,cy,large*.83,large*.83,g);ctx.restore();}
}
function render(time){if(overlayFlow)return;ctx.setTransform(D,0,0,D,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(phase==='language'){gate.draw();return;}if(redFlow?.active()){const backdrop=ctx.createRadialGradient(W*.45,H*.35,0,W*.5,H*.48,Math.max(W,H)*.8);backdrop.addColorStop(0,'#4b1628');backdrop.addColorStop(.58,'#290d19');backdrop.addColorStop(1,'#130b10');ctx.fillStyle=backdrop;}else ctx.fillStyle=time>=T.white?'#fff':'#000';ctx.fillRect(0,0,W,H);if(time>=T.gather&&time<T.burst)convergence(time);else if(time>=T.burst&&time<T.white){explosion(time);}if(time>=T.drop){ctx.save();if(themeStarted&&!reduced&&themeAge<.42){const a=themeAge,k=(1-a/.42)**2*Math.min(6.5,M*.010);ctx.translate(Math.sin(a*96)*k,Math.sin(a*119)*k*.64);}boxes(time);ctx.restore();}}
function layoutTargets(){const g=geometry();const {s,step,cx,cy}=g;for(let i=0;i<8;i++){const b=targets[i],pos=finalPos(i,g);b.style.left=(cx+pos[0]-step/2)+'px';b.style.top=(cy-pos[1]-s*.92)+'px';b.style.width=step+'px';b.style.height=s*1.84+'px';b.hidden=!finished;}if(phase==='language')gate.layout();themeTitle.style.bottom=Math.max(0,H-(cy-finalPos(0,g)[1]-s*1.22-Math.max(13,Math.min(35,H*.044))))+'px';}
let energyTier=0,slowFrames=0,lastQualityChange=0,qualityDirty=false;
// The fire plates fill most of the screen and are bandwidth bound. Draw
// those at a separate pixel budget. UI and language selection keep full DPR.
const energyScale=[1,.8,.64];
let burstBuffer=false;
function resizeBuffer(){
 if(overlayFlow){canvas.width=canvas.height=1;return}
 const native=Math.min(2,devicePixelRatio||1,Math.sqrt(2640000/(W*H))),heavy=phase==='energy'&&!reduced;
 burstBuffer=heavy&&t>=T.burst;
 const pixels=burstBuffer?400000:960000;
 D=heavy?Math.max(.16,Math.min(native,Math.sqrt(pixels/(W*H)))*energyScale[energyTier]):native;
 const width=Math.max(1,Math.floor(W*D)),height=Math.max(1,Math.floor(H*D));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
 qualityDirty=false;
}
function resetQuality(){energyTier=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4?1:0;slowFrames=0;lastQualityChange=0;qualityDirty=false;}
function monitorEnergy(now,frameMs,drawMs){
 if(phase!=='energy'||reduced||t<T.gather||t>=T.white-.16||energyTier>=2)return;
 const slow=frameMs>24||drawMs>15;
 slowFrames=slow?slowFrames+1:Math.max(0,slowFrames-1);
 if((slowFrames>=5||slowFrames>=3&&frameMs>40)&&now-lastQualityChange>425){energyTier++;slowFrames=0;lastQualityChange=now;qualityDirty=true;}
}
function resize(){W=Math.max(1,root.clientWidth);H=Math.max(1,root.clientHeight);M=Math.min(W,H);resizeBuffer();layoutTargets();render(t);}
function waitingForAudio(){return wanted&&!enabled&&finished&&themeStarted&&chosenTheme<0}
function syncUI(){
 root.dataset.controls=String(t>=.46||reduced);
 root.dataset.phase=t>=T.white?'white':'black';
 root.dataset.finished=String(finished);
 const audioOn=wanted&&!waitingForAudio();
 soundBtn.textContent=audioOn?words[1]:words[0];
 soundBtn.setAttribute('aria-pressed',String(audioOn));
 root.dataset.audioState=enabled?'playing':wanted?'pending':'muted';
 root.setAttribute('aria-label',introLabels[lang][0]);
 soundBtn.title=wanted&&!enabled?introLabels[lang][1]:'';
 replayBtn.textContent=words[2];replayBtn.hidden=!finished;
 const canSkip=phase==='energy'||(phase==='language'&&(gate.state().selected??-1)<0);
 exitBtn.hidden=exitBtn.disabled=!canSkip;
 exitBtn.textContent=words[3];
 root.dataset.step=phase==='language'?(gate.visible?.()?'language':canSkip?'weapon':'depart'):phase;
 layoutTargets();
}
function updateHover(dt){
 if(reduced)return false;
 const {s}=geometry(), selected=hover>=0?hover:keyFocus, k=1-Math.exp(-dt*18);
 let moving=false;
 for(let i=0;i<8;i++){
   const on=finished&&selected===i,pressed=finished&&targets[i].hasAttribute('data-struck');
   const sc=on?1.40:1,up=on?s*.30:pressed?s*.105:0;
   hoverScale[i]=mix(hoverScale[i],sc,k); hoverLift[i]=mix(hoverLift[i],up,k);
   if(Math.abs(hoverScale[i]-sc)<.001)hoverScale[i]=sc;
   if(Math.abs(hoverLift[i]-up)<.05)hoverLift[i]=up;
   if(hoverScale[i]!==sc||hoverLift[i]!==up)moving=true;
 }
 return moving;
}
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
  lang=code;words=texts[lang];introLocale();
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
// A missing optional language picker should skip only that step, never the cubes.
const makeGate=typeof window.createFarlandLanguageGate==='function'
  ? window.createFarlandLanguageGate
  : ()=>({reset(){},start(){},layout(){},draw(){},step:()=>true,state:()=>({})});
const gate=makeGate({root,ctx,metrics:()=>({W,H,M}),playCue:gateSound,chooseLanguage:applyChosenLanguage,reduced,requestFrame:()=>animateHover()});
function startGate(){stopVolumes();phase='language';t=T.white;resizeBuffer();releaseAudio();if(enabled&&ac?.state==='running')makeBus();gate.start();syncUI();}
function startBoxes(){gate.reset();phase='boxes';t=T.white;releaseAudio();if(enabled&&ac?.state==='running')makeBus();origin=performance.now()-t*1000;if(reduced){t=T.end;beginTheme();return;}if(enabled&&ac?.state==='running'){audioStart=ac.currentTime-t+.08;scheduleScore(audioStart,'boxes');origin+=80;}syncUI();}
// A skip belongs to the current shot. Only a theme's ending may dismiss the intro.
function skipStage(){
 if(closed||finished||overlayFlow||redFlow||exitBtn.disabled)return;
 if(phase==='energy'){
  startGate();
 }else if(phase==='language'&&gate.state().selected>=0){
  return;
 }else if(phase==='language'&&gate.visible?.()){
  applyChosenLanguage('en');
  startBoxes();
 }else if(phase==='language'){
  releaseAudio();
  if(enabled&&ac?.state==='running')makeBus();
  gate.showMenu?.();
 }else return;
 lastFrame=0;syncUI();render(t);animateHover();trySound();
}
function frame(now){raf=0;if(closed||paused||overlayFlow)return;const frameMs=lastFrame?now-lastFrame:0,dt=clamp(frameMs/1000,.001,.1);lastFrame=now;
 // While the HTML language controls wait, only their clock needs ticking.
 const staticMenu=phase==='language'&&gate.visible?.();
 if(phase==='language'){if(gate.step(dt))startBoxes();else if(!staticMenu&&gate.visible?.())syncUI();}
 else if(!finished){// The audio clock can stall on a suspended device. Keep visuals moving.
  const elapsed=(now-origin)/1000;
  const sec=enabled&&audioStart&&ac?.state==='running'?clamp(ac.currentTime-audioStart,elapsed-.10,elapsed+.10):elapsed;
  t=clamp(Math.max(t,sec),phase==='boxes'?T.white:0,T.end);if(phase==='energy'&&t>=T.white){startGate();}else if(phase==='boxes'&&t>=T.end){beginTheme();}}
 const shake=themeStarted&&themeAge<.42;if(shake)themeAge=Math.min(.42,themeAge+dt);const moving=finished&&updateHover(dt);if(qualityDirty||(phase==='energy'&&!burstBuffer&&t>=T.burst))resizeBuffer();const mark=phase==='energy'?performance.now():0;if(!staticMenu||phase!=='language')render(t);if(phase==='energy')monitorEnergy(now,frameMs,performance.now()-mark);if(preview)readPeak();if(!finished||moving||(themeStarted&&themeAge<.42))raf=requestAnimationFrame(frame);if(!finished&&root.dataset.phase!==(t>=T.white?'white':'black'))syncUI();if(root.dataset.controls==='false'&&t>=.46)syncUI();
}
function animateHover(){if(!raf&&!closed&&!overlayFlow)raf=requestAnimationFrame(frame);}
function play(){if(closed)return;rising=false;releaseAudio();cancelAnimationFrame(raf);raf=0;hover=-1;keyFocus=-1;resetTheme();gate.reset();phase='energy';t=0;resetQuality();resizeBuffer();if(!reduced)prepareVolumes();hoverScale.fill(1);hoverLift.fill(0);finished=false;started=true;paused=0;peak=0;lastFrame=0;origin=performance.now();if(enabled&&ac?.state==='running'){makeBus();if(!reduced){audioStart=ac.currentTime+.08;scheduleScore(audioStart,'energy');origin=performance.now()+80;}}if(reduced)startGate();syncUI();render(t);raf=requestAnimationFrame(frame);}
function settle(){stopVolumes();gate.reset();resetTheme();cancelAnimationFrame(raf);raf=0;t=T.end;beginTheme();themeAge=.42;resizeBuffer();render(t);syncUI();}
function exit(){if(preview){settle();return;}if(closed)return;closed=true;keyboardController.abort();cancelSelection();stopVolumes();overlayFlow?.destroy();overlayFlow=null;redFlow?.destroy();redFlow=null;stopThemeTimer();cancelAnimationFrame(raf);releaseAudio();ac?.close().catch(()=>{});window.removeEventListener('resize',resize);window.removeEventListener('blur',clearHover);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key,true);document.removeEventListener('pointerdown',unlockOnGesture,true);document.removeEventListener('keydown',unlockOnGesture,true);document.removeEventListener('click',unlockOnGesture,true);html.classList.remove('farland-opening-v4');if(studio)studio.inert=false;root.remove();window.dispatchEvent(new Event('farland:intro-end'));document.querySelector('#studio .brand')?.focus({preventScroll:true});}
function setHover(i){if(hover!==i){hover=i;warmTheme(i);}animateHover();}
function clearHover(){hover=-1;keyFocus=-1;animateHover();}
for(let i=0;i<8;i++){const b=document.createElement('button');b.type='button';b.className='cube-target';b.dataset.cube=String(i);b.dataset.theme=themeIds[i];b.setAttribute('aria-label',words[6+i]);b.setAttribute('aria-pressed','false');b.hidden=true;
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){keyFocus=-1;setHover(i);}});
 b.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&hover===i)setHover(-1);});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){keyFocus=i;setHover(-1);warmTheme(i);}});
 b.addEventListener('blur',()=>{if(keyFocus===i)keyFocus=-1;animateHover();});
 b.addEventListener('click',e=>{chooseTheme(i);if(e.detail>0){keyFocus=-1;b.blur();}if(e.pointerType==='touch')setHover(-1);animateHover();});root.append(b);targets.push(b);}
const keyboardController = new AbortController();
bindCubePiano(targets, {
  signal:keyboardController.signal,
  ready:() => !closed && finished && themeStarted && chosenTheme < 0 && !overlayFlow && !redFlow,
  play:uiSound, redraw:reduced?null:animateHover
});
root.addEventListener('pointerleave',clearHover);root.addEventListener('pointercancel',clearHover);root.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;keyFocus=-1;const b=e.target.closest?.('.cube-target');setHover(b?Number(b.dataset.cube):-1);});
window.addEventListener('blur',clearHover);
function key(e){if(e.key==='Escape'){e.preventDefault();if(e.repeat)return;
 if(overlayFlow)overlayFlow.handleEscape?.();
 else if(redFlow)redFlow.handleEscape?.();
 else if(paletteFinish)returnToThemes();
 else skipStage();
 return;}if(e.key==='Tab'&&!preview){const bs=[...root.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(b=>!b.hidden&&!b.disabled&&!b.closest?.('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden');if(bs.length){const i=bs.indexOf(document.activeElement);if(i===-1||(e.shiftKey&&i===0)||(!e.shiftKey&&i===bs.length-1)){e.preventDefault();bs[e.shiftKey?bs.length-1:0].focus();}}}}
function visibility(){if(document.hidden){stopThemeTimer();clearHover();if(!finished&&started&&!paused){paused=performance.now();cancelAnimationFrame(raf);raf=0;}if(ac?.state==='running')ac.suspend().catch(()=>{});}else{if(enabled&&ac)ac.resume().catch(()=>{});else if(wanted)trySound();if(themeStarted&&chosenTheme<0)scheduleThemeTick();if(paused){origin+=performance.now()-paused;paused=0;lastFrame=0;animateHover();}}}
soundBtn.addEventListener('click',()=>{
 if(waitingForAudio()){trySound();return}
 wanted=!wanted;rememberSound();
 if(!wanted){const nowT=t;enabled=false;releaseAudio();origin=performance.now()-nowT*1000;}
 else trySound();
 redFlow?.setSound(wanted);syncUI();
});
replayBtn.addEventListener('click',()=>{play();trySound();});exitBtn.addEventListener('click',skipStage);document.addEventListener('keydown',key,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',resize,{passive:true});if(studio)studio.inert=true;root.tabIndex=-1;root.focus({preventScroll:true});resize();
const inGrove=['red-water','last-light','rockfall','green-bloom','citadel','homecoming','reckoning','key-warning','bridge-return','abyss','afterfall','grove','pond','stone','crown','crossing','bridge','chest','chest-locked','hunt','castle','verdict','ruin','maze','desktop','flower','bloom','keyfilm','breach','fire','escape','ride','pit','meadow','choice','flash','anime'].includes(introRoute);
const directTheme=introRoute==='field'?'green':themeIds.includes(introRoute)?introRoute:null;
const themesOnly=introRoute==='themes'||inGrove||!!directTheme;
if(introRoute==='weapon'||introRoute==='language'){
 started=true;startGate();
 if(introRoute==='language')gate.showMenu?.();
 syncUI();render(t);animateHover();
}else if(themesOnly){settle();if(inGrove)chooseTheme(2,introRoute);else if(directTheme)chooseTheme(themeIds.indexOf(directTheme))}
else play();
root.dataset.ready='true';
// Attempt audio immediately, without a start prompt. Respect browser autoplay policy and mute preference.
document.addEventListener('pointerdown',unlockOnGesture,true);document.addEventListener('keydown',unlockOnGesture,true);document.addEventListener('click',unlockOnGesture,true);if(!themesOnly)trySound();
// Diagnostics only in the explicitly marked preview, not the public site.
if(preview)window.FarlandIntroPreview={state:()=>({t,phase,finished,enabled,audioState:ac?.state,peak,energyTier,renderScale:D,volumeReady,hover,keyFocus,scales:[...hoverScale],targets:targets.length,gate:gate.state(),theme:{started:themeStarted,index:themeIndex,selected:chosenTheme,age:themeAge,title:themeTitle.textContent},red:redFlow?.state()}),seek(seconds){cancelAnimationFrame(raf);raf=0;releaseAudio();if(enabled&&ac?.state==='running')makeBus();gate.reset();resetTheme();t=clamp(seconds,0,T.end);finished=false;phase=t>=T.white?'boxes':'energy';if(t>=T.end){beginTheme();themeAge=.42;}resetQuality();resizeBuffer();if(phase==='energy'&&!reduced)prepareVolumes();render(t);syncUI();},replay:play};
})();

