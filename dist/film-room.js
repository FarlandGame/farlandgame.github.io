/*! Bardiya Alizadeh · Farland_game
 *   .------------------------.
 *   | []  []  []  []  []  [] |     Sixty little doors per second.
 *   |        |  |     |      |     This time we left them all open.
 *   |        \__/     |  F_  |     Quadrant · 60 fps
 *   | []  []  []  []  []  [] |
 *   '------------------------'
 */
(function filmRoom(){
  'use strict';
  // The cut, captions and credits must refer to the same untrimmed master.
  const films = [
    {id:'redline', title:'REDLINE', time:'01:54', credits:54.65, role:0},
    {id:'alpine-bloom', title:'Alpine Bloom', time:'00:48', credits:23.30, role:1},
    {id:'ending-one', title:'THE APEX · Ending One', time:'00:45', credits:30.05, role:1},
    {id:'minab', title:'Minab', time:'01:40', credits:73.25, role:2, notice:true}
  ];
  const reel={id:'software', title:'Software · Bardiya Alizadeh (Kabir)',time:'00:30'};
  const highlights={id:'highlights',title:'Bardiya Alizadeh · Animation',time:'00:35'};
  const cues={goldbrain:2,rokhdesk:12,autoclicker:17,'frame-grade':20,'motion-timing-desk':23.5};
  const cutTimes=['00:20','00:18','00:17','00:21'];
  const cuts=films.map((film,i)=>({id:film.id+'-cut',title:film.title,original:film,role:film.role,time:cutTimes[i]}));
  const editLabels={
    fa:['تماشای تیزر','همهٔ انیمیشن‌ها','تیزر','ویدیوی برنامه‌ها','منتخب انیمیشن‌ها'],
    en:['Watch trailer','All animations','Trailer','Software reel','Animation reel'],
    ru:['Трейлер','Все мультфильмы','Трейлер','Видео о программах','Анимационный ролик'],
    ja:['予告編を見る','すべてのアニメーション','予告編','ソフトウェア作品集','アニメーション作品集'],
    es:['Ver tráiler','Todas las animaciones','Tráiler','Vídeo de programas','Reel de animación'],
    ko:['예고편 보기','모든 애니메이션','예고편','소프트웨어 영상','애니메이션 모음'],
    zh:['观看预告片','全部动画','预告片','软件作品集','动画作品集']
  };
  const action=lang=>editLabels[lang]||editLabels.en;
  const reelWords={
    en:['Watch software reel','Chapters & projects'],fa:['تماشای ویدیوی برنامه‌ها','دیدن هر برنامه در ویدیو'],
    ja:['ソフトウェア作品集','チャプターと作品'],ru:['Обзор программ','Главы и проекты'],
    es:['Ver programas','Capítulos y proyectos'],ko:['소프트웨어 영상','챕터와 프로젝트'],zh:['观看软件作品集','章节和项目']
  };
  const words = {
    en:['Animation','Animation & rigging','Direction & animation','Co-creator','Close player','Film & credits','Portfolio','A memorial to children. Includes sirens, an explosion and a bright flash.','Play film','Open video file','Watch credits','Back to start','Full archive'],
    fa:['انیمیشن‌ها','انیمیشن و ریگ‌بندی','کارگردانی و انیمیشن','ساخت با همکاری گروه کوادرانت','بستن پخش‌کننده','فیلم و تیتراژ','نمونه‌کارها','یادبود کودکان میناب. فیلم شامل آژیر، صدای انفجار و نور ناگهانی است.','پخش فیلم','باز کردن فایل فیلم','نمایش تیتراژ','بازگشت به آغاز','همهٔ آثار'],
    ja:['アニメーション','アニメーション・リギング','監督・アニメーション','共同制作','閉じる','作品とクレジット','ポートフォリオ','子どもたちを悼む作品です。サイレン、爆発音、強い閃光があります。','再生する','動画ファイルを開く','クレジットを見る','最初に戻る','全作品'],
    ru:['Анимация','Анимация и риггинг','Режиссура и анимация','Соавтор','Закрыть','Фильм и титры','Портфолио','Памяти детей. В фильме есть звуки сирен, взрыв и яркая вспышка.','Смотреть фильм','Открыть файл','Смотреть титры','К началу','Все работы'],
    es:['Animación','Animación y rigging','Dirección y animación','Cocreación','Cerrar','Película y créditos','Portafolio','Homenaje a los niños. Contiene sirenas, una explosión y un destello intenso.','Ver película','Abrir vídeo','Ver créditos','Volver al inicio','Archivo completo'],
    ko:['애니메이션','애니메이션 및 리깅','연출 및 애니메이션','공동 제작','닫기','영화 및 크레딧','포트폴리오','아이들을 추모하는 작품입니다. 사이렌과 폭발음, 강한 섬광이 나옵니다.','영화 재생','동영상 파일 열기','크레딧 보기','처음으로','전체 작품'],
    zh:['动画','动画与绑定','导演与动画','共同创作','关闭播放器','影片与片尾字幕','作品集','本片纪念逝去的孩子。含有警笛声、爆炸声和强烈的闪光。','播放影片','打开视频文件','观看片尾字幕','回到开头','全部作品']
  };
  const labels = lang => Object.hasOwn(words,lang) ? words[lang] : words.en;
  const edition = lang => ['fa','ja','ru'].includes(lang) ? lang : 'en';
  const base = '/assets/films/';
  const link = (film,lang) => film===reel ? '/portfolio/software/' : film===highlights ? '/portfolio/films/' : film.original ? '/portfolio/films/#'+film.id : '/item/'+film.id+'/'+edition(lang)+'/';
  const glyph = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M3 1.6v12.8L14 8z"/></svg>';
  const list = (visible) => films.filter(f=>!visible || visible.includes(f.id));
  const title = (film,lang) => film===highlights ? action(lang)[4] : film===reel ? action(lang)[3]+' · Kabir'
    : film.original ? title(film.original,lang)+' · '+action(lang)[2] : film.notice && lang==='fa' ? 'میناب' : film.title;
  const cutFor = f=>cuts.find(cut=>cut.original===f);
  function cutLink(f,lang){
    const cut=cutFor(f);
    return `<a class="film-cut" href="${link(cut,lang)}" data-film="${cut.id}" aria-label="${action(lang)[0]} · ${title(f,lang)}">${glyph} ${action(lang)[0]} <bdi dir="ltr">${cut.time}</bdi></a>`;
  }

  function reelLink(lang){
    const text=reelWords[lang]||reelWords.en;
    return '<a class="reel-link" data-film="software" href="'+link(reel,lang)+'">'+glyph+text[0]+' <bdi dir="ltr">'+reel.time+'</bdi></a>';
  }
  // The browser can choose the 400px print without downloading a poster.
  // Keep the original src available for older clients and high density screens.
  function thumbnail(film,small=false){
    const src=base+film.id+'-thumb.webp';
    const sizes=small?'128px':'(max-width:980px) 46vw, min(23vw, 376px)';
    return `<img src="${src}" srcset="/assets/mini/${film.id}-thumb.webp 400w, ${src} 800w" sizes="${sizes}" width="${small?160:800}" height="${small?90:450}" alt="" ${small?'fetchpriority="low"':'loading="lazy"'} decoding="async">`;
  }
  function shelf(lang,portfolio=false,visible=globalThis.STUDIO_SHORTS){
    const t=labels(lang), items=list(visible);
    if(!items.length)return '';
    return `<section class="film-shelf${portfolio?'':' area'}" id="films" aria-labelledby="film-shelf-title">
      <div class="film-head"><h2 id="film-shelf-title">${t[0]}</h2><a href="${portfolio?'/archive/en/':'/portfolio/films/'}">${portfolio?t[12]:action(lang)[1]} <span aria-hidden="true">↗</span></a></div>
      <div class="film-grid">${items.map(f=>`<div class="film-item"><a href="${link(f,lang)}" data-film="${f.id}" class="film-entry">
        <span class="film-print">${thumbnail(f)}<span class="film-play">${glyph}</span></span>
        <span class="film-info"><strong dir="auto">${title(f,lang)}</strong><span dir="ltr">${f.time}</span></span><span class="film-role">${t[f.role+1]}</span>
      </a>${cutLink(f,lang)}</div>`).join('')}</div>
    </section>`;
  }
  function player(f,lang){
    const t=labels(lang), src=base+f.id;
    return `<video class="film-screen" poster="${src}-wide.webp" controls playsinline preload="none" aria-label="${title(f,lang)}" width="1280" height="720" src="${src}.mp4">
      <track kind="captions" label="English" srclang="en" src="${src}.en.vtt">
      <track kind="captions" label="فارسی" srclang="fa" src="${src}.fa.vtt">
      <a href="${src}.mp4">${t[9]}</a>
    </video>`;
  }
  // Keep a single video element and the same caption tracks across quality
  // changes. Both encodes start at zero and carry the entire end credits.
  const qualityLabels={
    en:['Video quality','Auto','Full quality','Less data'],
    fa:['کیفیت ویدیو','خودکار','کیفیت اصلی','کم‌حجم'],
    ru:['Качество видео','Авто','Оригинал','Экономия трафика'],
    ja:['画質','自動','オリジナル','データ節約'],
    es:['Calidad de vídeo','Auto','Original','Ahorro de datos'],
    ko:['동영상 화질','자동','원본','데이터 절약'],
    zh:['视频画质','自动','原画','省流量']
  };
  function preparePlayer(video,bar,lang='en'){
    if(!video||!bar||bar.querySelector('.film-quality'))return;
    const original=video.getAttribute('src');
    if(!original?.startsWith(base))return;
    const compact=base+'compact/'+original.slice(base.length);
    const height=original===base+'software.mp4'?'1080p':'720p';
    const [name,auto,full,light]=qualityLabels[lang]||qualityLabels.en;
    const picker=document.createElement('select');
    picker.className='film-quality';
    picker.setAttribute('aria-label',name);
    picker.title=name;
    const automatic=new Option(auto,'auto');
    picker.append(automatic,new Option(full+' · '+height,'full'),new Option(light+' · 540p','compact'));
    bar.append(picker);

    const key='farland-video-quality';
    try{
      const saved=sessionStorage.getItem(key);
      if(saved==='full'||saved==='compact')picker.value=saved;
    }catch{} // Storage is optional, including in private browsing.
    const network=navigator.connection;
    const economical=network?.saveData||['slow-2g','2g','3g'].includes(network?.effectiveType);
    let timer,waitingForPlay=false;
    const clear=()=>{clearTimeout(timer);timer=null;};
    function switchTo(smaller,resume=!video.paused){
      clear();
      const next=smaller?compact:original;
      automatic.textContent=auto+' · '+(smaller?'540p':height);
      if(video.getAttribute('src')===next)return;
      const time=video.currentTime;
      if(video.readyState>=2&&!resume)video.preload='metadata';
      video.defaultPlaybackRate=video.playbackRate;
      video.src=next;
      if(time)video.currentTime=time;
      if(resume)video.play().catch(()=>{});
    }
    const apply=()=>switchTo(picker.value==='compact'||(picker.value==='auto'&&economical));
    picker.addEventListener('change',()=>{
      try{sessionStorage.setItem(key,picker.value);}catch{}
      apply();
    });
    apply();

    // Fetch only the selected film's two tiny caption files before a long
    // range request can hold them up. Keep the viewer's display preference.
    for(const track of video.textTracks)if(track.mode==='disabled')track.mode='hidden';
    const canStepDown=()=>picker.value==='auto'&&video.isConnected&&video.getAttribute('src')===original;
    function stalled(){
      if(timer||!canStepDown()||video.paused)return;
      timer=setTimeout(()=>{
        timer=null;
        if(canStepDown()&&!video.paused&&video.readyState<3)switchTo(true,true);
      },4500);
    }
    video.addEventListener('play',()=>{waitingForPlay=true;stalled();});
    video.addEventListener('waiting',stalled);
    video.addEventListener('playing',clear);
    video.addEventListener('pause',()=>{
      if(!video.error)waitingForPlay=false;
      clear();
    });
    video.addEventListener('error',()=>{
      if(waitingForPlay&&canStepDown())switchTo(true,true);
    });
    video.addEventListener('emptied',clear);
  }
  const api={preparePlayer,films,reel,cuts,cues,highlights,cutLink,action,reelLink,labels,base,link,list,title,shelf,player,glyph,thumbnail};
  if(typeof module!=='undefined' && module.exports){module.exports=api;return;}
  window.FarlandFilms=api;
  if(window.STUDIO_PRERENDER)return;
  const announce=()=>window.dispatchEvent(new Event('farland:screening'));
  const closeIcon='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 4l12 12M4 16 16 4"/></svg>';
  let room;
  function show(f,lang,trigger){
    if(room?.open)return;
    const t=labels(lang);
    const dialog=document.createElement('dialog');
    room=dialog;
    dialog.className='film-dialog';
    dialog.setAttribute('aria-labelledby','film-name');
    dialog.innerHTML=`<div class="film-panel">
      <div class="film-bar"><h2 id="film-name" dir="auto">${title(f,lang)}</h2><button class="film-close" aria-label="${t[4]}" autofocus>${closeIcon}</button></div>
      ${f.notice?`<div class="film-notice"><p>${t[7]}</p><button class="film-continue">${glyph} ${t[8]}</button></div>`:''}
      ${player(f,lang)}
      <div class="film-bar film-extras"><span>${f===reel||f===highlights?'Bardiya Alizadeh · Kabir':t[f.role+1]} · <bdi>${f.time}</bdi></span><a href="${link(f.original||f,lang)}">${f===highlights?action(lang)[1]:f===reel?(reelWords[lang]||reelWords.en)[1]:t[5]} <span aria-hidden="true">↗</span></a></div>
    </div>`;
    const video=dialog.querySelector('video');
    preparePlayer(video,dialog.querySelector('.film-extras'),lang);
    if(f===reel){
      const chapter=new URL(trigger.href,location.href).hash.slice(1);
      if(Object.hasOwn(cues,chapter))video.currentTime=cues[chapter];
    }
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
      video.pause();
      video.removeAttribute('src');video.load();
      dialog.remove();
      document.documentElement.classList.remove('screening-now');
      if(trigger.isConnected) trigger.focus({preventScroll:true});
      announce();
    },{once:true});
    dialog.querySelector('.film-close').onclick=()=>dialog.close();
    dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});
    dialog.showModal();
    document.documentElement.classList.add('screening-now');
    document.querySelectorAll('video,audio').forEach(el=>{if(el!==video && !el.paused)el.pause();});
    announce();
    function start(){
      dialog.querySelector('.film-notice')?.remove();
      video.focus({preventScroll:true});
      video.play().catch(()=>{}); // Native controls stay available when play requires a second tap.
    }
    const gate=dialog.querySelector('.film-continue');
    if(gate){gate.onclick=start;gate.focus({preventScroll:true});}
    else start();
  }
  // The standalone credit page uses native controls even with scripts off.
  const actions=document.querySelector?.('.edition-actions');
  if(actions)preparePlayer(document.querySelector('.film-screen'),actions,document.documentElement.lang);
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    const el=e.target.closest('a[data-film]');
    if(el && window.HTMLDialogElement?.prototype.showModal){
      const f=[reel,highlights,...films,...cuts].find(f=>f.id===el.dataset.film);
      if(f){e.preventDefault();show(f,document.documentElement.lang,el);}
    }
    const jump=e.target.closest('[data-film-seek]');
    if(jump){
      const screen=document.querySelector('video.film-screen');
      if(!screen)return;
      screen.currentTime=Number(jump.dataset.filmSeek);
      screen.play().catch(()=>{});
      screen.focus({preventScroll:true});
      screen.scrollIntoView({block:'nearest'});
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)document.querySelectorAll('.film-screen').forEach(v=>{if(!v.paused && v!==document.pictureInPictureElement)v.pause();});
  });
  window.addEventListener('pagehide',()=>{if(room?.open)room.close();});
})();
