// The blue cube. The two acts have separate playheads: the visitor can stay
// with the floating cubes indefinitely before starting the dive.
(() => {
  'use strict';
  const base = new URL('assets/cyan/',document.currentScript.src);
  // This script belongs to the lazy blue pack. Hold onto its two textures
  // so leaving and returning to blue doesn't race the initial flood.
  const artwork=new Map();
  function preload(){
    for(const file of ['deep.webp','capsule.webp']){
      const image=new Image();
      image.fetchPriority='low';
      image.src=new URL(file,base);
      artwork.set(file,image);
    }
  }
  if(document.documentElement.classList.contains('farland-opening-v4')&&!navigator.connection?.saveData)preload();
  const text = {
    fa:['بازگشت','اجرای کد','شروع غواصی','قطع صدا','وصل صدا','پخش دوباره','روی ماهی‌ها بزن تا هر ۹ لوزی سبز شود','در حال اجرای کد','اصلاح خطا'],
    en:['Back','Run code','Dive in','Mute','Unmute','Replay','Tap the fish to turn all 9 diamonds green','Running code','Fixing error'],
    ja:['戻る','コードを実行','ダイビング開始','消音','音声オン','リプレイ','魚をタップして9個すべてを緑にしよう','実行中','エラーを修正中'],
    zh:['返回','运行代码','开始潜水','静音','取消静音','重播','点击小鱼，让 9 个菱形都变绿','正在运行代码','正在修复错误'],
    ru:['Назад','Запустить код','Начать погружение','Выключить звук','Включить звук','Повторить','Нажимай на рыб, чтобы зажечь 9 зелёных ромбов','Запуск кода','Исправление ошибки'],
    es:['Volver','Ejecutar código','Empezar a bucear','Silenciar','Activar sonido','Repetir','Toca los peces para activar los 9 rombos verdes','Ejecutando código','Corrigiendo error'],
    ko:['뒤로','코드 실행','잠수 시작','소리 끄기','소리 켜기','다시 재생','물고기를 눌러 9칸을 모두 초록색으로 만드세요','실행 중','오류 수정 중']
  };
  const pianoCopy = {
    fa:['پیانوی مکعب‌ها','روی مکعب‌ها بزن یا انگشتت را روی آن‌ها بکش.','برای نواختن، صدا را روشن کن.','دو رِ می فا سُل لا سی دو'],
    en:['Cube piano','Tap or slide across the cubes to play.','Unmute to play the piano.'],
    ja:['キューブピアノ','キューブをタップするか、指でなぞって演奏。','消音を解除して演奏。','ド レ ミ ファ ソ ラ シ ド'],
    zh:['方块钢琴','轻点或滑过方块即可演奏。','取消静音即可演奏。'],
    ru:['Пианино','Нажимай на кубики или проведи по ним пальцем.','Включи звук, чтобы играть.','До Ре Ми Фа Соль Ля Си До'],
    es:['Piano de cubos','Toca los cubos o desliza el dedo sobre ellos.','Activa el sonido para tocar.','Do Re Mi Fa Sol La Si Do'],
    ko:['큐브 피아노','큐브를 누르거나 손가락으로 쓸어 연주하세요.','소리를 켜고 연주하세요.','도 레 미 파 솔 라 시 도']
  };
  const {min,max,sin,cos}=Math;
  const clamp=x=>max(0,min(1,x));
  const ramp=(x,a,b)=>clamp((x-a)/(b-a))**2*(3-2*clamp((x-a)/(b-a)));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const arrival=4.75, pop=arrival+1.35, ready=pop+.105;
  const hit=i=>.65+i*.42, floodOfBubbles=hit(7)+.62, ocean=floodOfBubbles+2.76;
  const svg=(content,box='0 0 24 24')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>';

  window.createFarlandCyanMode=function({root,lang,reduced,colors,initial,geometry,drawScene,rotate,themeIds,names,onSelect,sound,onExit,onBack,onSound,cubeKeyboard}){
    const labels=text[lang]||text.en, keyText=pianoCopy[lang]||pianoCopy.en;
    const screen=document.createElement('section');
    screen.className='cyan-screen';
    screen.lang=lang;
    screen.dir=lang==='fa'?'rtl':'ltr';
    screen.innerHTML=`
      <img alt="" class="cyan-abyss" draggable="false">
      <canvas aria-hidden="true" class="cyan-flood"></canvas>
      <canvas aria-hidden="true" class="cyan-fx"></canvas>
      <div class="cyan-nav">
        <button type="button" class="cyan-back" data-cyan-back>`+svg('<path d="M2 12h19m-7-7 7 7-7 7"/>')+labels[0]+`</button>
        <div class="cyan-tools">
          <button type="button" data-cyan-piano>`+svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 5v14m5-14v14m5-14v14"/><path fill="currentColor" stroke="none" d="M5.4 5h3.2v8H5.4zm5 0h3.2v8h-3.2z"/>')+`</button>
          <button type="button" data-cyan-mute>`+svg('<path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="cyan-audible" d="M15.5 8.5a5 5 0 0 1 0 7M18 5.5a9.3 9.3 0 0 1 0 13"/><path class="cyan-silent" d="m16 9 6 6m-6 0 6-6"/>')+`</button>
          <button type="button" data-cyan-replay>`+svg('<path d="M4.6 8a9 9 0 1 1-1 7M4.6 2v6h6"/>')+`</button>
        </div>
      </div>
      <button type="button" class="cyan-start" data-cyan-start hidden>
        <img alt="" draggable="false">`+labels[2]+svg('<path d="M4 3.8Q4 1 6.6 2.6L20 10.3Q22.9 12 20 13.7L6.6 21.4Q4 23 4 20.2Z" stroke-width="2.1"/>')+`
      </button>
      <div class="cyan-piano-hint" role="status"></div>
      <div class="cyan-message" role="status" hidden></div>
      <div class="cyan-aim" tabindex="0" role="application" aria-keyshortcuts="ArrowUp ArrowDown Space" hidden></div>
      <output class="cyan-announce cyan-count" aria-live="polite" aria-atomic="true"></output>
      <button type="button" class="cyan-run" data-cyan-run hidden>`+svg('<path d="M5 3V21L20 12Z" fill="currentColor"/>')+labels[1]+`</button>
`;
    const get=sel=>screen.querySelector(sel);
    const pianoButton=get('[data-cyan-piano]'),pianoHint=get('.cyan-piano-hint');
    const start=get('.cyan-start'), mute=get('[data-cyan-mute]'), replay=get('[data-cyan-replay]');

    const layer=get('.cyan-fx'), bg=get('.cyan-abyss');
    let waterLayer=get('.cyan-flood'),water;
    const c=layer.getContext('2d');
    const reef=document.createElement('canvas'),sea=reef.getContext('2d');
    const abort=new AbortController(), options={signal:abort.signal};
    if(!c||!sea||!window.createCyanWater||!window.createCyanEffects||!window.createCyanOcean||!window.createCyanSchool||!window.createCyanFailure||!window.createCyanVictory||!window.createCyanGame||!window.createCyanShatter) return null;
    const fx=window.createCyanEffects(c,colors);
    const farFX=window.createCyanEffects(sea,colors);
    const capsule=get('.cyan-start img');
    const shatter=window.createCyanShatter(c,fx,colors);
    const oceanScene=window.createCyanOcean(sea,bg);
    let seaTime=-1;
    // Reveal the original white selector through the falling glass.
    function reveal(){
      const {cols,rows,step,s,cx,cy}=setup;
      c.save();c.fillStyle='#fff';c.fillRect(0,0,width,height);
      const boxes=colors.map((color,i)=>({
        pos:[(i%cols-(cols-1)/2)*step,((rows-1)/2-Math.floor(i/cols))*s*2.25,0],
        a:[.30,-.39,0],s,color,local:1,priority:0
      }));
      drawScene(boxes,cx,cy,c);
      c.restore();
    }
    const game=window.createCyanGame({
      c,fx,shatter,screen,labels,reduced,options,setStage,reveal,drawScene,rotate,
      cue:(id,index)=>audio?.cue(id,index)
    });
    let hovered=-1,focused=-1,pianoMode=false;
    const picks=themeIds.map((id,i)=>{
      const pick=document.createElement('button');
      pick.type='button';
      pick.dataset.cyanPick=id;
      pick.className='cyan-pick';
      pick.setAttribute('aria-label',names[i]);
      pick.setAttribute('aria-pressed',String(i===1));
      pick.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')hovered=i;},options);
      pick.addEventListener('pointerleave',()=>{if(hovered===i)hovered=-1;},options);
      pick.addEventListener('focus',()=>{if(pick.matches(':focus-visible'))focused=i;},options);
      pick.addEventListener('blur',()=>{focused=-1;},options);
      pick.addEventListener('click',()=>{
        if(dive!==null)return;
        if(i!==1)onSelect(i);
        else if(!start.hidden)start.focus({preventScroll:true});
      },options);
      screen.insertBefore(pick,start);
      return pick;
    });
    start.classList.add('cyan-fallback');
    capsule.addEventListener('load',()=>start.classList.remove('cyan-fallback'),options);
    capsule.addEventListener('error',()=>{capsule.hidden=true;},options);
    bg.addEventListener('load',()=>{seaTime=-1;if(reduced&&dive===null)draw();},options);
    bg.addEventListener('error',()=>{bg.hidden=true;},options);
    bg.src=artwork.get('deep.webp')?.src||new URL('deep.webp',base);
    capsule.src=artwork.get('capsule.webp')?.src||new URL('capsule.webp',base);

    let steady=false;
    let width,height,short,ctaY,ctaWidth,setup,raf=0,dead=false;
    let intro=0, dive=null, clock=0, last=0, audio, cueIndex=0;
    const notes=keyText[3]?.split(' ');
    const clearKeys=cubeKeyboard.bind(picks,{
      signal:abort.signal, ready:()=>!dead && dive===null && intro>=arrival,
      play:i=>audio?.cue('hover',i), playing:()=>pianoMode, columns:()=>setup.cols
    });
    picks.forEach((pick,i)=>{
      pick.dataset.solfege=notes?.[i]||pick.dataset.note;
    });
    function pianoModeChanged(active){
      pianoMode=active;
      screen.dataset.piano=active?'on':'off';
      pianoButton.setAttribute('aria-pressed',String(active));
      pianoHint.textContent=active?keyText[sound?1:2]:'';
      picks.forEach((pick,i)=>{
        pick.setAttribute('aria-label',active?pick.dataset.solfege+' · '+names[i]:names[i]);
        if(active)pick.removeAttribute('aria-pressed');
        else pick.setAttribute('aria-pressed',String(i===1));
      });
    }
    pianoButton.title=keyText[0];
    pianoButton.setAttribute('aria-label',keyText[0]);
    pianoButton.addEventListener('click',()=>{
      pianoModeChanged(!pianoMode);
      if(pianoMode&&sound)audio?.setSound(true);
    },options);
    const firstCues=[[arrival,'bubble'],[pop,'pop']];
    const nextCues=colors.map((_,i)=>[hit(i),'cube',i]).concat([[floodOfBubbles,'curtain'],[ocean,'deep']]);
    function cues(list,t){
      while(cueIndex<list.length && t>=list[cueIndex][0]){
        const [,name,index]=list[cueIndex++];
        audio?.cue(name,index);
      }
    }
    function setStage(value){
      if(screen.dataset.stage!==value)screen.dataset.stage=value;
    }
    function syncSound(){
      const label=labels[sound?3:4];
      mute.setAttribute('aria-pressed',String(sound));
      mute.setAttribute('aria-label',label);
      mute.title=label;
    }
    function resize(){
      steady=false;
      width=screen.clientWidth||1; height=screen.clientHeight||1;
      short=min(width,height);
      const ratio=min(devicePixelRatio||1,2,Math.sqrt(2350000/(width*height)));
      layer.width=Math.ceil(width*ratio);
      layer.height=Math.ceil(height*ratio);
      c.setTransform(layer.width/width,0,0,layer.height/height,0,0);
      // Keep foreground pixel art and text sharp. Limit only the soft
      // background plane, which can run on a slower clock during play.
      const reefScale=min(ratio,1.5,Math.sqrt(1000000/(width*height)));
      reef.width=Math.ceil(width*reefScale);
      reef.height=Math.ceil(height*reefScale);
      sea.setTransform(reef.width/width,0,0,reef.height/height,0,0);
      seaTime=-1;
      water?.resize(width,height,ratio);
      fx.resize(width,height);
      farFX.resize(width,height);
      game.resize(width,height);
      oceanScene.resize(width,height);
      shatter.resize(width,height);
      const css=getComputedStyle(screen);
      ctaY=parseFloat(css.getPropertyValue('--cta-y'))*height/100;
      // Use the real responsive button size for its explosion, even when hidden.
      ctaWidth=parseFloat(getComputedStyle(start).width)||width*.46;
      setup=geometry();
      // Short landscape phones leave no space between a second row and
      // the dive button. Use the full width as a single octave instead.
      if(setup.rows===2 && width>=430 && width>=height*1.35){
        setup={...setup,cols:8,rows:1,s:min(setup.s,width*.067)};
      }
      screen.dataset.rows=String(setup.rows);
      for(const pick of picks){
        pick.style.width=pick.style.height=Math.max(36,setup.s*1.52)+'px';
      }
      if(reduced&&intro>=ready)draw();
    }
    const submerged=['#ef2634','#00b9ff','#8732e8','#0bc45b','#ffd035','#ff7512','#132330','#f5389e'];
    function cube(i,t,age){
      const {cols,rows,step,s}=setup;
      const row=Math.floor(i/cols),col=i%cols;
      const blend=ramp(t,.07,.87);
      const wet=ramp(t,2.1+(.5-row)*.22,3.54);
      const weight=(i===1?1.12:1)*(1+.036*sin(t*1.65+i));
      const distance=cols===8 ? min(s*1.83,width*.109):step;
      const x=lerp(initial[i].pos[0],(col-(cols-1)/2)*lerp(step,distance,wet),blend);
      const lift=s*((i===1?.36:0)+.105*sin(1.61*t+i*.85)+.03*cos(t*2.7+i*3));
      const y=lerp(initial[i].pos[1]+initial[i].lift,
        ((rows-1)/2-row)*s*lerp(2.25,1.98,wet)+height*(.01+.065*wet)+lift*wet,blend);
      const swell=ramp(age,-.23,0);
      const fit=rows===2&&height<560 ? .86 : 1;
      const scale=lerp(initial[i].scale,lerp(1,weight*fit,wet),blend)*(1+.105*swell);
      const rot=initial[i].scale-1;
      const angle=[.3+.17*rot*(1-blend)+wet*(.02+.125*cos(t*1.04+i)),
        -.39-.13*rot*(1-blend)+wet*.13*sin(t*1.21+i)+.27*swell,
        wet*(.09*sin(t*1.13+i*2.3)+(i===1?-.115:0))+.16*swell];
      return {pos:[x,y,0],a:angle,s:s*scale,local:1,priority:i===1?1:0,
        color:wet>.28?submerged[i]:colors[i]};
    }
    function cubes(t,elapsed){
      const s=setup.s, objects=[], wet=ramp(t,2.19,3.42);
      for(let i=0;i<8;i++){
        const age=elapsed-hit(i);
        if(age>=0)continue;
        const obj=cube(i,t,age);
        const x=width*.5+obj.pos[0],y=height*.5-obj.pos[1];
        const active=elapsed<0&&(hovered===i||focused===i||picks[i].hasAttribute('data-struck'));
        if(elapsed<0){
          picks[i].style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
          if(active&&!reduced)obj.s*=1.08;
        }
        fx.glow(x,y,s*1.12,colors[i],wet*(i===1?.31:.18));
        objects.push(obj);
      }
      drawScene(objects,width/2,height/2,c,wet?(face,mid)=>fx.glass(face,mid,t,wet,s):null);
      if(elapsed<0)return;
      for(let i=0;i<8;i++){
        const age=elapsed-hit(i);
        if(age<0||age>2.25)continue;
        const obj=cube(i,t-age,0);
        const x=width*.5+obj.pos[0],y=height*.5-obj.pos[1];
        fx.burst(x,y,s*.8,age,i+1);
        shatter.cube(x,y,obj.s,age,i,obj.a);
      }
    }
    // The pair of corner impacts and the camera use the same flood clock.
    function shock(t){
      if(reduced||t>=.82){
        if(screen.style.transform)screen.style.removeProperty('transform');
        return;
      }
      const pulse=dt=>dt<0?0:Math.exp(-dt*8.6)*(1-Math.exp(-dt*170));
      const first=pulse(t-.045),second=pulse(t-.295);
      const size=min(8,short*.009),x=size*(first-second)*cos(56*t);
      const y=size*(first+second)*sin(61*t)*.72;
      const spin=.27*(first-second)*sin(t*48);
      screen.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+spin+'deg) scale('+
        (1+.033*(first+second))+')';
    }
    function reefBehind(t,opacity,elapsed){
      const rate=elapsed<0?30:20;
      if(seaTime<0||opacity<1||t-seaTime>=1/rate-.001){
        seaTime=t;
        sea.clearRect(0,0,width,height);
        oceanScene.draw(t,opacity,ramp(elapsed,floodOfBubbles,ocean+.65));
        farFX.sea(t,opacity,1-.80*ramp(elapsed,2.7,4.45));
      }
      c.drawImage(reef,0,0,width,height);
    }
    function draw(){
      if(dead)return;
      const t=clock, elapsed=dive??-1, depth=elapsed-ocean;
      const opacity=ramp(intro,3.8,4.84);
      shock(intro);
      const flood=water?.canvas||waterLayer;
      if(opacity<1&&water){
        if(flood.hidden)flood.hidden=false;
        flood.style.opacity=1-opacity;
        water.draw(intro);
      }else if(water){
        // The jets are finished. A transferred canvas cannot be reused on
        // replay, so leave a tiny unbound surface and release the worker.
        water.destroy();water=null;
        waterLayer=flood.cloneNode();
        waterLayer.width=waterLayer.height=1;
        waterLayer.hidden=true;
        flood.replaceWith(waterLayer);
      }else waterLayer.hidden=true;
      // Between landing and submersion the cubes have no movement.
      if(t>=.92&&t<1.96&&steady)return;
      steady=t>=.92&&t<1.96;
      c.clearRect(0,0,width,height);
      if(opacity>0)reefBehind(t,opacity,elapsed);
      if(elapsed<hit(7)+2.25)cubes(t,elapsed);
      const r=min(short*.109,ctaWidth*.265);
      if(dive===null){
        setStage(intro<4?'flood':intro<ready?'bubble':'ready');
        fx.messenger(intro-arrival,width*.5,ctaY,r);
        if(!reduced)fx.burst(width*.5,ctaY,r,intro-pop);
        if(intro>=ready)fx.effervescence(ctaY,ctaWidth,t);
        if(intro>=ready && start.hidden){
          start.hidden=false;
          if(document.activeElement===root||document.activeElement===replay)
            start.focus({preventScroll:true});
        }
      }else{
        if(depth>=0){
          const done=game.draw(depth);
          if(done==='lost')onBack();
          else if(done===true)onExit();
          return;
        }
        setStage(elapsed>=floodOfBubbles?'curtain':'burst');
        if(elapsed<2.25){
          fx.burst(width*.5,ctaY,ctaWidth*.132,elapsed,0,ctaWidth*.83);
          shatter.button(width*.5,ctaY,ctaWidth,elapsed,capsule,labels[2],screen.dir);
        }
        fx.sweep(elapsed-floodOfBubbles);
      }
    }
    function loop(now){
      raf=0;
      if(dead||document.hidden)return;
      const waiting=screen.dataset.stage==='ready'||screen.dataset.stage==='ready-to-run';
      if(last&&waiting&&now-last<32){
        raf=requestAnimationFrame(loop);return;
      }
      const dt=last?max(0,(now-last)/1000):0;
      last=now;
      if(!reduced)clock+=dt;
      if(dive===null){
        intro+=dt;
        if(!reduced)cues(firstCues,intro);
      }else{
        dive+=dt;
        if(!reduced)cues(nextCues,dive);
      }
      draw();
      if(reduced&&screen.dataset.stage==='ready-to-run'){last=0;return;}
      if(!dead&&(!reduced||dive!==null))raf=requestAnimationFrame(loop);
    }
    function restart(){
      cancelAnimationFrame(raf);raf=0;
      audio?.destroy();
      clearKeys(); pianoModeChanged(false);
      audio=window.createCyanAudio?.({sound,keyboard:cubeKeyboard});
      intro=clock=reduced?ready+.55:0;
      dive=null; last=0; cueIndex=0;seaTime=-1;steady=false;
      if(!reduced&&!water){
        water=window.createCyanWater(waterLayer);
        water.resize(width,height,layer.width/width);
      }
      start.hidden=true;
      game.reset();
      hovered=focused=-1;
      for(const pick of picks)pick.hidden=false;

      if(!reduced)audio?.cue('flood');
      draw();
      if(!reduced)raf=requestAnimationFrame(loop);
    }
    function play(){
      if(dive!==null||start.hidden||dead)return;
      clearKeys(); pianoModeChanged(false);
      ctaWidth=start.offsetWidth;
      dive=reduced?ocean:0;cueIndex=0;last=performance.now();
      seaTime=-1;
      start.hidden=true;
      for(const pick of picks)pick.hidden=true;
      root.focus({preventScroll:true});
      audio?.cue(reduced?'deep':'start');
      draw();
      if(!raf)raf=requestAnimationFrame(loop);
    }
    function visibility(){
      cancelAnimationFrame(raf);raf=0;last=0;
      audio?.pause(document.hidden);
      if(!document.hidden&&(!reduced||dive!==null))raf=requestAnimationFrame(loop);
    }
    function destroy(){
      if(dead)return;
      dead=true;abort.abort();
      game.reset();
      cancelAnimationFrame(raf);
      audio?.destroy();
      water?.destroy();
      reef.width=reef.height=1;
      screen.remove();root.classList.remove('cyan-active');
    }
    if(reduced){
      get('.cyan-run').addEventListener('click',()=>{
        if(!raf)raf=requestAnimationFrame(loop);
      },options);
    }
    start.addEventListener('click',play,options);
    get('.cyan-back').addEventListener('click',onBack,options);
    replay.addEventListener('click',restart,options);
    replay.title=labels[5];replay.setAttribute('aria-label',labels[5]);
    mute.addEventListener('click',()=>{
      sound=!sound;audio?.setSound(sound);syncSound();onSound(sound);
      if(pianoMode)pianoModeChanged(true);
    },options);
    window.addEventListener('resize',resize,options);
    document.addEventListener('visibilitychange',visibility,options);
    syncSound();
    root.classList.add('cyan-active');
    root.append(screen);
    root.focus({preventScroll:true});
    resize();
    restart();
    return {destroy,handleEscape:()=>pianoMode?pianoModeChanged(false):onBack()};
  };
})();
