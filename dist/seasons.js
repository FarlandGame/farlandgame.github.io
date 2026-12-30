/*! 02 / 04 · Farland_game
      \  |  /    وقتی خورشید به خواب رفت، راه کاغذی را دنبال کن.
    --  (•)  --  Bardiya Alizadeh, also known as Kabir
      /  |  \    PS. There are exactly 49 drops in the first shower.
*/
(() => {
  'use strict';
  const copy = {
    en: [
      'Back to colours','Firefly','Ring','Tile','Koi','Peony','Crane','Left','Centre','Right','Gate',
      ['A light for the forest','Touch the five fireflies to guide them home.','The forest is awake.'],
      ['The hidden sun','Tap each ring to bring its diamond to the top.','The moon meets the sun.'],
      ['A letter on the wind','Steer through four rings. Tap a ring or steer with the arrow keys.','Your letter is on its way.'],
      ['Paper memories','Turn over two cards at a time to find the three pairs.','Every memory has found its twin.']
    ],
    fa: [
      'بازگشت به رنگ‌ها','کرم شب‌تاب','حلقه','کارت','ماهی','گل صدتومانی','درنا','چپ','وسط','راست','دروازه',
      ['چراغی برای جنگل','پنج کرم شب‌تاب را لمس کن تا به خانه برگردند.','جنگل بیدار شد.'],
      ['خورشید پنهان','هر حلقه را لمس کن تا لوزیِ آن بالای دایره قرار بگیرد.','ماه به خورشید رسید.'],
      ['نامه‌ای در باد','از چهار حلقه بگذر. حلقه را لمس کن یا با کلیدهای جهت حرکت کن.','نامه‌ات به راه افتاد.'],
      ['خاطره‌های کاغذی','هر بار دو کارت را برگردان و سه جفت را پیدا کن.','خاطره‌ها همدیگر را پیدا کردند.']
    ],
    es: [
      'Volver a los colores','Luciérnaga','Anillo','Carta','Carpa','Peonía','Grulla','Izquierda','Centro','Derecha','Aro',
      ['Una luz para el bosque','Toca las cinco luciérnagas para guiarlas a casa.','El bosque despierta.'],
      ['El sol oculto','Gira cada anillo hasta que el rombo quede arriba.','La luna y el sol se encuentran.'],
      ['Una carta al viento','Cruza cuatro aros. Toca un carril o usa las flechas.','La carta está en camino.'],
      ['Recuerdos de papel','Gira dos cartas a la vez y encuentra las tres parejas.','Cada recuerdo ha encontrado su pareja.']
    ],
    ru: [
      'Назад к цветам','Светлячок','Кольцо','Карточка','Карп','Пион','Журавль','Слева','По центру','Справа','Обруч',
      ['Огоньки леса','Коснись пяти светлячков, чтобы проводить их домой.','Лес проснулся.'],
      ['Скрытое солнце','Вращай кольца, пока все ромбы не окажутся наверху.','Луна встретилась с солнцем.'],
      ['Письмо на ветру','Пролети сквозь четыре обруча. Выбери путь касанием или стрелками.','Письмо уже в пути.'],
      ['Бумажные воспоминания','Открывай по две карточки и найди три пары.','Каждое воспоминание нашло свою пару.']
    ],
    ja: [
      '色選びに戻る','ホタル','輪','カード','鯉','牡丹','鶴','左','中央','右','ゲート',
      ['森の灯り','5匹のホタルに触れて、家まで導こう。','森が目を覚ました。'],
      ['隠れた太陽','ひし形が真上に来るまで、それぞれの輪を回そう。','月と太陽が出会った。'],
      ['風の手紙','進路をタップするか矢印キーを使い、4つの輪をくぐろう。','手紙は風に乗った。'],
      ['紙の記憶','カードを2枚ずつめくって、3組のペアを見つけよう。','思い出がそろった。']
    ],
    ko: [
      '색상 선택으로 돌아가기','반딧불이','고리','카드','잉어','모란','두루미','왼쪽','가운데','오른쪽','관문',
      ['숲을 위한 빛','반딧불이 다섯 마리를 눌러 집으로 이끌어 주세요.','숲이 깨어났어요.'],
      ['숨은 태양','마름모가 맨 위에 오도록 고리를 각각 돌려 주세요.','달과 태양이 만났어요.'],
      ['바람에 실린 편지','경로를 누르거나 방향키로 움직여 고리 네 개를 통과하세요.','편지가 출발했어요.'],
      ['종이 속 추억','카드를 두 장씩 뒤집어 세 쌍을 찾으세요.','모든 추억이 짝을 찾았어요.']
    ],
    zh: [
      '返回颜色选择','萤火虫','圆环','卡片','锦鲤','牡丹','纸鹤','左边','中间','右边','光环',
      ['森林之光','轻触五只萤火虫，带它们回家。','森林醒来了。'],
      ['藏起来的太阳','转动每个圆环，让菱形标记都停在正上方。','太阳和月亮相遇了。'],
      ['风中的信','点选航道或使用方向键，穿过四个光环。','信件随风出发了。'],
      ['纸上的回忆','每次翻两张卡片，找出三对相同的图案。','回忆都成双成对了。']
    ]
  };
  const path = {
    back:'M20 12H4m7-7-7 7 7 7',
    again:'M4 10a8 8 0 1 1 1.1 6M4 4v6h6',
    on:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    off:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6'
  };
  const icon = key=>`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="${path[key]}"/></svg>`;
  const order=['green','yellow','orange','pink'];

  // Only decorative effects live here. The puzzle still works without canvas.
  function weather(canvas,id,reduced){
    const c=canvas.getContext('2d',{alpha:true});
    if(!c||reduced)return ()=>{};
    const falling=id==='pink', rain=id==='green', wind=id==='orange';
    const motes=Array.from({length:rain?49:falling?22:34},()=>[Math.random(),Math.random(),.3+Math.random()*.7,6.28*Math.random()]);
    let w=0,h=0;
    return (t)=>{
      const W=canvas.clientWidth,H=canvas.clientHeight;
      if(W!==w||H!==h){
        w=W;h=H;
        const d=Math.min(1.5,devicePixelRatio||1,Math.sqrt(1760000/(w*h||1)));
        canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);
      }
      c.clearRect(0,0,w,h);
      for(const [x,y,z,phi] of motes){
        if(rain){
          const u=(x-.033*t*z%1+1)%1*w,v=(y+.61*t*z)%1*h;
          c.globalAlpha=.074+z*.14;c.strokeStyle='#c9f8dd';c.lineWidth=.85;
          c.beginPath();c.moveTo(u,v);c.lineTo(u+z*2,v-z*25);c.stroke();
          if(v>.72*h){
            const r=(.62*t+x)%1;c.globalAlpha=(1-r)*.18;
            c.beginPath();c.ellipse(x*w,(.72+.24*y)*h,r*z*24,r*z*4.5,0,0,Math.PI*2);c.stroke();
          }
        }else if(falling){
          c.save();c.globalAlpha=.36*z+.27;
          c.translate(w*x+Math.sin(phi+t*.47)*35,(h+40)*((y+t*z*.06)%1)-20);
          c.rotate(phi+t*z+Math.sin(phi+t)*.56);
          c.scale(z,.12+z*Math.abs(Math.sin(t+phi)));
          c.fillStyle=y<.55?'#ff8baf':'#ffd3be';c.beginPath();
          c.moveTo(-6,0);c.bezierCurveTo(-3,-8,3,-4,7,0);c.quadraticCurveTo(-1,7,-6,0);c.fill();c.restore();
        }else{
          const a=Math.sin(t*z+phi);
          c.globalAlpha=.35+z*.28+a*.21;c.fillStyle='#ffebb3';
          const u=(x+Math.sin(phi+t*.32)*.02)*w,v=(y+(wind?.19:.006)*z*t)%1*h;
          c.beginPath();c.ellipse(u,v,z*1.35,wind?z*5:z*1.25,wind?(0.5-x)*1.7:0,0,Math.PI*2);c.fill();
        }
      }
    };
  }

  window.createFarlandSeasonMode=function createSeason({id,root,lang,reduced,sound:on,onSound,onSeasonEnd,onBack,cue,controls}){
    const fn=window.FarlandLightScenes?.[id]||window.FarlandPaperScenes?.[id];
    if(!fn)throw Error('Missing scene '+id);
    const words=copy[lang]||copy.en;
    const [title,guide,end]=words[11+order.indexOf(id)];
    const labels=Object.fromEntries(['firefly','ring','tile','koi','peony','crane','left','center','right','gate'].map((key,i)=>[key,words[i+1]]));
    const format=new Intl.NumberFormat(lang,{useGrouping:false});
    const scene=document.createElement('section');
    scene.className='season-screen';
    scene.dataset.season=id;
    scene.setAttribute('aria-labelledby','season-title');
    scene.setAttribute('aria-describedby','season-hint');
    scene.tabIndex=-1;
    scene.innerHTML=`<img class="season-art" alt="" src="assets/seasons/${id}.webp" fetchpriority="high">
      <canvas class="season-weather" aria-hidden="true"></canvas>
      <div class="season-tools" dir="${lang==='fa'?'rtl':'ltr'}">
        <button data-season-btn="back" title="${words[0]}" aria-label="${words[0]}">${icon('back')}</button>
        <h2 id="season-title">${title}</h2>
        <div><button data-season-btn="again" aria-label="${controls[2]}" title="${controls[2]}">${icon('again')}</button><button data-season-btn="audio"></button></div>
      </div>
      <div class="season-stage" dir="ltr"></div>
      <div class="season-foot" dir="${lang==='fa'?'rtl':'ltr'}">
        <div class="season-progress" dir="ltr" role="status" aria-atomic="true"></div>
        <p id="season-hint" aria-live="polite">${guide}</p>
      </div>`;
    root.classList.add('season-active');
    root.append(scene);
    const stage=scene.querySelector('.season-stage'),bar=scene.querySelector('.season-progress'),hint=scene.querySelector('#season-hint');
    const audio=scene.querySelector('[data-season-btn=audio]');
    const atmosphere=weather(scene.querySelector('.season-weather'),id,reduced);
    let run,closed=false,won=false,stop,raf=0,prior=0,time=0,field=false,fieldMode;
    const timers=new Set(),ticks=[];
    function draw(now){
      raf=0;
      if(closed||document.hidden)return;
      if(!reduced&&!field)raf=requestAnimationFrame(draw);
      if(!reduced && prior && now-prior<30)return;
      const dt=prior?Math.min(.075,Math.max(0,(now-prior)*.001)):1/30;
      prior=now;time+=dt;
      if(!field)atmosphere(time);
      for(const tick of ticks)tick(time,dt);
    }
    function wake(){
      if(!raf&&!closed&&!document.hidden)raf=requestAnimationFrame(draw);
    }
    const listen=(el,name,cb,options={})=>{
      const opts=typeof options==='boolean'?{capture:options}:options;
      el.addEventListener(name,cb,{...opts,signal:run.signal});
    };
    function delay(cb,ms){
      const token=setTimeout(()=>{timers.delete(token);if(!closed) {cb();wake();}},ms);
      timers.add(token);return token;
    }
    function progress(n,total){
      const dots=Array.from({length:total},(_,i)=>`<i aria-hidden="true" class="${i<n?'lit':''}"></i>`);
      bar.innerHTML=dots.join('')+`<span>${format.format(n)} / ${format.format(total)}</span>`;
    }
    function syncSound(){
      audio.setAttribute('aria-label',audio.title=controls[on?1:0]);
      audio.setAttribute('aria-pressed',String(on));audio.innerHTML=icon(on?'on':'off');
    }
    function teardown(){
      cancelAnimationFrame(raf);raf=prior=0;run?.abort();
      for(const timer of timers)clearTimeout(timer);
      timers.clear();ticks.length=0;
      if(typeof stop==='function')stop();
      stop=null;fieldMode=null;
      scene.classList.remove("in-field","field-loading","at-map");
      stage.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
      stage.replaceChildren();
    }
    function complete(){
      if(won||closed)return;
      won=true;scene.dataset.complete='true';hint.textContent=end;
      stage.inert=true;cue(2);
      delay(()=>{if(!document.hidden)onSeasonEnd();else listen(document,'visibilitychange',onSeasonEnd,{once:true});},reduced?730:1660);
    }
    function start(entered=false){
      teardown();
      run=new AbortController();time=0;won=false;stage.inert=false;
      field=id==='green'&&!entered;
      scene.querySelector('#season-title').textContent=title;
      delete scene.dataset.complete;bar.replaceChildren();hint.textContent=guide;
      syncSound();
      listen(window,'resize',wake,{passive:true});
      listen(document,'visibilitychange',()=>{
        if(document.hidden){cancelAnimationFrame(raf);raf=prior=0;}else wake();
      });
      if(reduced)for(const e of ['click','keydown','pointerup'])listen(scene,e,wake,true);
      listen(scene.querySelector('[data-season-btn=back]'),'click',()=>onBack());
      listen(scene.querySelector('[data-season-btn=again]'),'click',()=>{if(!won)start();});
      listen(audio,'click',()=>{on=!on;onSound(on);syncSound();});
      scene.focus({preventScroll:true});
      const keys={stage,scene,lang,reduced,sound:(strength=1)=>{if(on)cue(strength);},progress,complete,listen,delay,frame:cb=>ticks.push(cb),labels};
      if(field){
        // Keep the 3D module and landscape maps out of every other palette.
        const {signal}=run;
        const loading={en:'Field 49',fa:'دشت ۴۹',ru:'Поле 49',ja:'第49野原',ko:'49번 들판',zh:'49 号草地',es:'Campo 49'};
        scene.classList.add('in-field','field-loading');
        scene.querySelector('#season-title').textContent=loading[lang]||loading.en;
        hint.textContent='';stage.setAttribute('aria-busy','true');
        const enter=()=>{if(!signal.aborted&&!closed)start(true);};
        const getImage=name=>{const el=new Image();el.fetchPriority='high';el.src='assets/seasons/'+name+'.webp';return el.decode().then(()=>el);};
        const green=scene.querySelector('.season-art');
        // Start decoding while the module builds geometry on its worker.
        const textures=Promise.all([getImage('print'),getImage('meadow'),green.decode()])
          .then(([print,meadow])=>({green,print,meadow})).catch(()=>null);
        import('./field.mjs?v=49.1').then(async module=>{
          if(signal.aborted||closed)return;
          const mode=await module.explore({...keys,enter,signal,textures});
          if(signal.aborted||closed){mode?.destroy();return}
          fieldMode=mode;
          stop=fieldMode.destroy;stage.removeAttribute('aria-busy');
          scene.classList.remove('field-loading');
        }).catch(e=>{if(!signal.aborted){console.warn('Opening the glade directly.',e);enter();}});
      }else{
        stage.removeAttribute('aria-busy');
        stop=fn(keys);
      }
      wake();
    }
    function destroy(){
      if(closed)return;
      closed=true;teardown();scene.remove();root.classList.remove('season-active');
    }
    try{start();}catch(e){destroy();throw e;}
    return {destroy,handleEscape:()=>{if(!fieldMode?.escape())onBack();}};
  };
})();
