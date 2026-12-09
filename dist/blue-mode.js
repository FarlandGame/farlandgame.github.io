/* Farland / the frozen archive. A small, reversible cyan journey. */
(() => {
  'use strict';
  const copy={
    fa:{tag:'آرشیو منجمد',selected:'زمان اینجا منتظر تو مانده.',selectedNote:'تم آبی انتخاب شد. پشت این شیشه، جهانی در خواب است.',enter:'ورود به آرشیو',back:'انتخاب رنگ دیگر',skip:'ورود مستقیم به سایت',transit:'آن‌سوی شیشه',transitNote:'وارد جهانِ ساخته‌ها می‌شوی.',archive:'آرشیو در خواب است.',archiveNote:'هسته را بیدار کن؛ زمان دوباره جریان می‌گیرد.',hold:'لمس کن و نگه دار',holdNote:'با کلیک یا لمس هسته، نور را کامل کن.',holding:'نور در حال بیدارشدن است…',paused:'نور منتظر توست. دوباره نگه دار.',awake:'زمان دوباره جریان دارد.',awakeNote:'جهانِ فارلند بیدار می‌شود.',reveal:'به جهان من خوش آمدی.',name:'بردیا علیزاده، ملقب به کبیر',progress:'بیداری آرشیو',keyboard:'با نگه‌داشتن کلید فاصله هم می‌توانی هسته را بیدار کنی.',ready:'آرشیو بیدار شد.'},
    en:{tag:'The frozen archive',selected:'Time has been waiting for you.',selectedNote:'Blue is selected. A world sleeps behind the glass.',enter:'Enter the archive',back:'Choose another color',skip:'Enter the site directly',transit:'Beyond the glass',transitNote:'Step into a world of things made.',archive:'The archive is asleep.',archiveNote:'Awaken its core. Let time flow again.',hold:'Touch and hold',holdNote:'Hold the core to fill it with light.',holding:'The light is awakening…',paused:'Your light is waiting. Hold again.',awake:'Time is flowing again.',awakeNote:'The world of Farland awakens.',reveal:'Welcome to my world.',name:'Bardiya Alizadeh · Kabir',progress:'Archive awakening',keyboard:'You can also hold the Space key to awaken the core.',ready:'The archive is awake.'},
    ja:{tag:'凍てついたアーカイブ',selected:'時は、あなたを待っていた。',selectedNote:'青を選択しました。ガラスの向こうで、世界が眠っています。',enter:'アーカイブへ',back:'別の色を選ぶ',skip:'サイトに直接入る',transit:'ガラスの向こうへ',transitNote:'創り出された世界へ。',archive:'アーカイブは眠っている。',archiveNote:'核を目覚めさせ、時を再び動かそう。',hold:'触れて、長押し',holdNote:'核を長押しして、光を満たしてください。',holding:'光が目覚めています…',paused:'光は待っています。もう一度長押し。',awake:'時が再び流れ始めた。',awakeNote:'ファーランドの世界が目覚めます。',reveal:'私の世界へ、ようこそ。',name:'バルディヤ・アリザデ · カビール',progress:'アーカイブの目覚め',keyboard:'スペースキーの長押しでも核を目覚めさせられます。',ready:'アーカイブが目覚めました。'},
    ru:{tag:'Замёрзший архив',selected:'Время ждало тебя.',selectedNote:'Выбран голубой. За стеклом спит целый мир.',enter:'Войти в архив',back:'Выбрать другой цвет',skip:'Сразу перейти на сайт',transit:'По ту сторону стекла',transitNote:'В мир созданных вещей.',archive:'Архив спит.',archiveNote:'Пробуди ядро. Пусть время снова течёт.',hold:'Нажми и удерживай',holdNote:'Удерживай ядро, чтобы наполнить его светом.',holding:'Свет пробуждается…',paused:'Свет ждёт тебя. Удерживай снова.',awake:'Время снова движется.',awakeNote:'Мир Farland пробуждается.',reveal:'Добро пожаловать в мой мир.',name:'Бардия Ализаде · Кабир',progress:'Пробуждение архива',keyboard:'Можно также удерживать пробел, чтобы пробудить ядро.',ready:'Архив пробудился.'},
    es:{tag:'El archivo congelado',selected:'El tiempo te estaba esperando.',selectedNote:'Azul seleccionado. Un mundo duerme tras el cristal.',enter:'Entrar al archivo',back:'Elegir otro color',skip:'Entrar directamente al sitio',transit:'Al otro lado del cristal',transitNote:'Entra en un mundo de creaciones.',archive:'El archivo está dormido.',archiveNote:'Despierta su núcleo. Deja que el tiempo vuelva a fluir.',hold:'Toca y mantén pulsado',holdNote:'Mantén pulsado el núcleo para llenarlo de luz.',holding:'La luz está despertando…',paused:'Tu luz espera. Mantén pulsado de nuevo.',awake:'El tiempo vuelve a fluir.',awakeNote:'El mundo de Farland despierta.',reveal:'Bienvenido a mi mundo.',name:'Bardiya Alizadeh · Kabir',progress:'Despertar del archivo',keyboard:'También puedes mantener pulsada la barra espaciadora.',ready:'El archivo ha despertado.'},
    ko:{tag:'얼어붙은 아카이브',selected:'시간이 당신을 기다렸어요.',selectedNote:'파란색을 선택했어요. 유리 너머에 잠든 세계가 있어요.',enter:'아카이브 입장',back:'다른 색 선택',skip:'사이트로 바로 가기',transit:'유리 너머로',transitNote:'창작의 세계로 들어갑니다.',archive:'아카이브가 잠들어 있어요.',archiveNote:'코어를 깨워 시간을 다시 흐르게 하세요.',hold:'터치하고 길게 누르세요',holdNote:'코어를 길게 눌러 빛으로 채우세요.',holding:'빛이 깨어나는 중…',paused:'빛이 기다리고 있어요. 다시 길게 누르세요.',awake:'시간이 다시 흐릅니다.',awakeNote:'Farland의 세계가 깨어납니다.',reveal:'나의 세계에 오신 걸 환영해요.',name:'바르디야 알리자데 · 카비르',progress:'아카이브 깨우기',keyboard:'스페이스 키를 길게 눌러도 코어를 깨울 수 있어요.',ready:'아카이브가 깨어났어요.'}
  };
  const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
  const sigil='<svg viewBox="0 0 40 44" fill="none" aria-hidden="true"><path d="M20 2 36 11v22l-16 9L4 33V11Z"/><path d="m4 11 16 9 16-9M20 20v22M20 2v18M4 33l16-13 16 13"/><path d="m14 14 12 0-5 5h-3v10"/></svg>';

  window.createFarlandBlueMode=function({root,canvas,lang='fa',reduced=false,sound=true,onExit,onBack,onPhase}={}){
    const c=copy[lang]||copy.en;
    const duration=reduced?{transit:1.2,awakening:1.8,reveal:1.6}:{transit:4.1,awakening:4.8,reveal:4.2};
    let phase='idle',age=0,time=0,charge=0,holding=false,holdSource=null,heldPointer=null,dead=false,raf=0,last=0,enabled=!!sound,exited=false,quarter=-1,lastClick=0;
    const pointer={x:.5,y:.5,active:false},listeners=[];
    const layer=document.createElement('section');layer.className='blue-experience';layer.lang=lang;layer.dir=lang==='fa'?'rtl':'ltr';
    layer.setAttribute('aria-label',c.tag);
    layer.innerHTML=`<canvas class="blue-stage" aria-hidden="true"></canvas>
      <div class="blue-vignette" aria-hidden="true"></div>
      <header class="blue-top"><div class="blue-brand" dir="ltr">${sigil}<span>FARLAND<span class="blue-brand-tail">_GAME</span></span></div><button class="blue-back" type="button" data-blue-back>${c.back}</button></header>
      <div class="blue-heading"><p class="blue-eyebrow">${c.tag}</p><h2 class="blue-title" tabindex="-1"></h2><p class="blue-note"></p></div>
      <div class="blue-entry"><button type="button" class="blue-enter" data-blue-enter><span class="blue-entry-glint" aria-hidden="true"></span><span>${c.enter}</span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 20V4h14v16M3 20h18M8 7h8v13M12 12h1"/></svg></button><span class="blue-entry-caption" dir="ltr">FARLAND / FROZEN ARCHIVE</span></div>
      <button type="button" class="blue-core-target" data-blue-core aria-label="${c.hold}" aria-describedby="blue-core-help" hidden><span class="blue-core-fallback" aria-hidden="true">${sigil}</span></button>
      <div class="blue-core-interface" hidden><p class="blue-hold-label" id="blue-hold-label">${c.hold}</p><p class="blue-core-help" id="blue-core-help">${c.holdNote}</p><div class="blue-progress" role="progressbar" aria-label="${c.progress}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p class="blue-key-help">${c.keyboard}</p></div>
      <div class="blue-signature" hidden><span class="blue-signature-rule" aria-hidden="true"></span><p class="blue-signature-word" dir="ltr">Farland<span>_game</span></p><p class="blue-signature-name">${c.name}</p></div>
      <p class="blue-sr" role="status" aria-live="polite" aria-atomic="true"></p><button class="blue-skip" type="button" data-blue-skip>${c.skip}</button>`;
    root.append(layer);
    const $=selector=>layer.querySelector(selector),stage=$('.blue-stage'),title=$('.blue-title'),note=$('.blue-note'),entry=$('.blue-entry'),enter=$('[data-blue-enter]'),core=$('[data-blue-core]'),coreUI=$('.blue-core-interface'),holdLabel=$('.blue-hold-label'),help=$('.blue-core-help'),progress=$('.blue-progress'),signature=$('.blue-signature'),status=$('[role=status]');
    let visual,audio;
    try{visual=window.createFarlandBlueVisuals?.(stage,{reduced});}catch(_){/* Entry and hold remain usable when canvas is unavailable. */}
    try{audio=window.createFarlandBlueAudio?.();}catch(_){/* Sound is optional. */}
    layer.classList.toggle('blue-render-fallback',!visual);
    if(reduced)layer.dataset.reduced='true';
    Promise.resolve(visual?.prepare?.()).then(ok=>{if(!dead)layer.dataset.assets=ok?'ready':'fallback';}).catch(()=>{if(!dead)layer.dataset.assets='fallback';});

    function listen(target,name,fn,options){target.addEventListener(name,fn,options);listeners.push(()=>target.removeEventListener(name,fn,options));}
    function safeAudio(method,...args){try{const result=audio?.[method]?.(...args);if(result?.catch)result.catch(()=>{});}catch(_){} }
    async function wakeAudio(cueName,expectedPhase){
      if(!enabled||dead||document.hidden)return false;
      try{
        const ready=await audio?.setEnabled?.(true);
        if(!ready||!enabled||dead||document.hidden)return false;
        if(cueName&&phase===expectedPhase)safeAudio('cue',cueName);
        return true;
      }catch(_){return false;}
    }
    function coreLayout(){
      const bounds=visual?.coreBounds?.()||{x:root.clientWidth*.5,y:root.clientHeight*.51,r:Math.min(root.clientWidth*.2,root.clientHeight*.15)};
      const size=Math.max(84,Math.min(bounds.r*2.35,root.clientWidth*.66));
      core.style.left=bounds.x+'px';core.style.top=bounds.y+'px';core.style.width=size+'px';core.style.height=size+'px';
    }
    function resize(){if(dead)return;visual?.resize?.(root.clientWidth,root.clientHeight);coreLayout();draw();}
    function draw(){
      try{visual?.draw?.({phase,age,time,charge,holding,pointer});}catch(_){layer.classList.add('blue-render-fallback');}
      layer.style.setProperty('--blue-charge',String(charge));
      layer.style.setProperty('--blue-age',String(age));
      if(phase==='archive')coreLayout();
    }
    function setPhase(next){
      if(dead||phase===next)return;
      stopHolding();phase=next;age=0;root.dataset.bluePhase=next;layer.dataset.phase=next;
      entry.hidden=next!=='selection';core.hidden=next!=='archive';coreUI.hidden=next!=='archive';signature.hidden=next!=='reveal';
      enter.disabled=next!=='selection';
      title.textContent=next==='selection'?c.selected:next==='transit'?c.transit:next==='archive'?c.archive:next==='awakening'?c.awake:c.reveal;
      note.textContent=next==='selection'?c.selectedNote:next==='transit'?c.transitNote:next==='archive'?c.archiveNote:next==='awakening'?c.awakeNote:'';
      safeAudio('setMood',next==='reveal'?'awakening':next);
      if(next==='awakening'){status.textContent=c.ready;safeAudio('cue','awaken');}
      if(next==='reveal')safeAudio('cue','reveal');
      if(next==='archive'){holdLabel.textContent=c.hold;help.textContent=c.holdNote;core.focus({preventScroll:true});}
      else if(next==='selection')title.focus({preventScroll:true});
      onPhase?.(next);draw();
    }
    function startHolding(source,event){
      if(dead||phase!=='archive'||document.hidden||holding||charge>=1)return;
      wakeAudio();holding=true;holdSource=source;layer.dataset.holding='true';holdLabel.textContent=c.holding;safeAudio('cue','chargeStart');
      if(source==='pointer'&&event){heldPointer=event.pointerId;try{core.setPointerCapture(heldPointer);}catch(_){}}
      safeAudio('setCharge',charge,true);requestFrame();
    }
    function stopHolding(){
      if(!holding)return;
      holding=false;holdSource=null;layer.dataset.holding='false';
      if(heldPointer!==null){try{if(core.hasPointerCapture(heldPointer))core.releasePointerCapture(heldPointer);}catch(_){}heldPointer=null;}
      safeAudio('setCharge',charge,false);safeAudio('cue','chargeStop');
      if(phase==='archive'&&charge<1){holdLabel.textContent=charge>0?c.paused:c.hold;}
    }
    function finish(){
      if(dead||exited)return;exited=true;
      document.documentElement.dataset.blueArrival='true';
      try{sessionStorage.setItem('farland-blue-seen','true');}catch(_){}
      onExit?.();
    }
    function frame(now){
      raf=0;if(dead||document.hidden)return;
      const dt=last?Math.min(.06,Math.max(0,(now-last)/1000)):0;last=now;age+=dt;time+=dt;
      if(phase==='archive'&&holding){
        charge=Math.min(1,charge+dt/2.8);safeAudio('setCharge',charge,true);
        const q=Math.floor(charge*4);if(q!==quarter){quarter=q;progress.setAttribute('aria-valuenow',String(Math.round(charge*100)));}
        if(charge>=1){progress.setAttribute('aria-valuenow','100');setPhase('awakening');}
      }
      if(phase==='transit'&&age>=duration.transit)setPhase('archive');
      else if(phase==='awakening'&&age>=duration.awakening)setPhase('reveal');
      else if(phase==='reveal'&&age>=duration.reveal){finish();return;}
      draw();requestFrame();
    }
    function requestFrame(){if(!raf&&!dead&&!document.hidden)raf=requestAnimationFrame(frame);}
    function enterArchive(){if(dead||phase!=='selection')return;setPhase('transit');wakeAudio('enter','transit');}
    function back(){if(dead||exited)return;onBack?.();}
    function handleVisibility(){
      last=0;
      if(document.hidden){stopHolding();cancelAnimationFrame(raf);raf=0;safeAudio('suspend');}
      else{safeAudio('resume');requestFrame();}
    }
    listen(enter,'click',enterArchive);
    listen($('[data-blue-back]'),'click',back);
    listen($('[data-blue-skip]'),'click',()=>{wakeAudio();finish();});
    listen(core,'pointerdown',event=>{if(event.button!==0||event.isPrimary===false)return;event.preventDefault();pointer.x=clamp(event.clientX/root.clientWidth);pointer.y=clamp(event.clientY/root.clientHeight);pointer.active=true;lastClick=performance.now();startHolding('pointer',event);});
    listen(core,'pointerup',event=>{if(event.pointerId===heldPointer)stopHolding();});
    listen(core,'pointercancel',stopHolding);listen(core,'lostpointercapture',()=>{if(holdSource==='pointer')stopHolding();});
    listen(core,'keydown',event=>{if(event.code==='Space'||event.code==='Enter'){event.preventDefault();lastClick=performance.now();if(!event.repeat)startHolding('keyboard');}});
    listen(core,'keyup',event=>{if(event.code==='Space'||event.code==='Enter'){event.preventDefault();lastClick=performance.now();stopHolding();}});
    listen(core,'click',event=>{if(event.detail===0&&performance.now()-lastClick>300){if(holding)stopHolding();else startHolding('assistive');}});
    listen(core,'blur',()=>{if(holdSource==='keyboard'||holdSource==='assistive')stopHolding();});
    listen(layer,'pointermove',event=>{const box=root.getBoundingClientRect();pointer.x=clamp((event.clientX-box.left)/box.width);pointer.y=clamp((event.clientY-box.top)/box.height);pointer.active=true;layer.style.setProperty('--blue-pointer-x',pointer.x*100+'%');layer.style.setProperty('--blue-pointer-y',pointer.y*100+'%');});
    listen(layer,'pointerleave',()=>{pointer.active=false;});
    listen(enter,'pointerenter',()=>{safeAudio('cue','hover');});
    listen(window,'blur',()=>{stopHolding();});
    listen(window,'resize',resize,{passive:true});listen(document,'visibilitychange',handleVisibility);

    function destroy(){
      if(dead)return;stopHolding();dead=true;cancelAnimationFrame(raf);raf=0;
      for(const remove of listeners)remove();listeners.length=0;safeAudio('destroy');visual?.destroy?.();layer.remove();delete root.dataset.bluePhase;
      stage.width=stage.height=1;
    }
    return {
      start(){if(dead||phase!=='idle')return;setPhase('selection');resize();if(enabled)wakeAudio('select','selection');else safeAudio('setEnabled',false);requestFrame();},
      setSound(value){enabled=!!value;safeAudio('setEnabled',enabled);if(enabled)wakeAudio();},
      active:()=>!dead&&phase!=='idle',blocksScene:()=>!dead&&phase!=='idle',
      handleEscape(){if(dead)return false;back();return true;},destroy,
      state:()=>({phase,age,time,charge,holding,dead,enabled,exited,visual:visual?.state?.(),audio:audio?.state?.()})
    };
  };
})();
