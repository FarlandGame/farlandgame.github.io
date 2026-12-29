(() => {
  'use strict';
  try{const theme=localStorage.getItem('farland-theme-v1');if(['red','cyan','violet','green','yellow','orange','black','pink'].includes(theme))document.documentElement.dataset.farlandTheme=theme;}catch{}
  const messages = {
    es: ['Sonido','Ajustes de sonido','Música de fondo','Sonidos de botones','Volumen','Este navegador no admite el audio del estudio.','Volver a reproducir la música'],
    ko: ['소리','스튜디오 소리 설정','배경 음악','버튼 효과음','음량','이 브라우저에서는 스튜디오 소리를 재생할 수 없습니다.','음악 재생 다시 시도'],
    zh: ['声音','工作室声音设置','背景音乐','按钮音效','音量','此浏览器无法播放工作室音频。','重新播放音乐'],
    fa: ['صدا', 'تنظیم صدای استودیو', 'موسیقی زمینه', 'صدای دکمه‌ها', 'بلندی صدا', 'صدای استودیو در این مرورگر در دسترس نیست.', 'تلاش دوباره برای پخش موسیقی'],
    en: ['Sound', 'Studio sound settings', 'Background music', 'Interaction sounds', 'Volume', 'Studio audio is unavailable in this browser.', 'Retry the music'],
    ja: ['音', 'スタジオのサウンド設定', '背景音楽', '操作音', '音量', 'このブラウザーでは音声を再生できません。', '音楽を再読み込み'],
    ru: ['Звук', 'Настройки звука', 'Фоновая музыка', 'Звуки интерфейса', 'Громкость', 'Браузер не поддерживает звук студии.', 'Загрузить музыку ещё раз']
  };
  const soundBase = new URL('.', document.currentScript.src);
  const scoreURL = new URL('assets/studio-score.mjs', soundBase).href;
  const redScoreURL = new URL('red-audio.js?v=14.0', soundBase).href;
  const redStyleURL = new URL('red-site.css?v=49', soundBase).href;
  const isRed = () => document.documentElement.dataset.farlandTheme === 'red';
  const reading = !document.getElementById('studio');
  let redScore, redLoading, redRefresh = 0;
  function ensureThemeStyle() {
    const theme = document.documentElement.dataset.farlandTheme;
    if (theme === 'black' || theme === 'cyan') {
      const file = theme + '-site.css';
      if (!document.querySelector('link[href*="' + file + '"]')) {
        const link=document.createElement('link');
        link.rel='stylesheet';link.href=new URL(file+(theme==='cyan'?'?v=49':'?v=1'),soundBase).href;document.head.append(link);
      }
      return;
    }
    if (!isRed() || [...document.querySelectorAll('link[rel=stylesheet]')].some(link => new URL(link.href).pathname.endsWith('/red-site.css'))) return;
    const link=document.createElement('link');link.rel='stylesheet';link.href=redStyleURL;
    if (reading) link.media='screen';
    document.head.append(link);
  }
  ensureThemeStyle();
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const settingsKey = 'farland-mix-v1';
  function settings() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(settingsKey) || '{}'); } catch { saved = {}; }
    return {music:saved?.music !== false, effects:saved?.effects !== false, volume:Number.isFinite(saved?.volume) ? Math.max(0, Math.min(1, saved.volume)) : .48};
  }

  let prefs = settings();
  // Reading a résumé or a case study should be silent, even after a game.
  // Keep the visitor's volume, but let them opt into each channel on this page.
  if (reading) prefs.music = prefs.effects = false;
  function openingMutePreference() {try{return localStorage.getItem('farland-opening-muted')==='true';}catch{return false;}}
  let mutedByOpening=openingMutePreference();
  let context, master, scoreLevel, buffer, source, loading, streamError = false;
  let origin = 0, offset = 0, active = false, foreground = true, lastHover = -1, lastTap = -1;
  let ui, words = messages.fa, switchButton, panel, musicBox, fxBox, volumeSlider, retry, rowLabels;
  // Only carry the playhead between pages in the same tab.
  try { offset = Math.max(0, Number(sessionStorage.getItem('farland-playhead')) || 0); } catch {}
  function save() {
    try { localStorage.setItem(settingsKey, JSON.stringify(prefs)); } catch {}
  }
  function mediaPlaying() {
    return Array.from(document.querySelectorAll('video,audio')).some(el => !el.paused && !el.ended && !el.error);
  }
  function mayPlay() {
    return active && !mutedByOpening && !document.documentElement.classList.contains('farland-opening-v4') && !document.hidden && foreground && !document.documentElement.classList.contains('screening-now') && !mediaPlaying();
  }
  function show() {
    if (!ui) return;
    const sounding = Boolean(prefs.volume > 0 && (isRed() ? redScore?.state().playing : source && context?.state === 'running'));
    ui.dataset.playing = String(sounding);
    switchButton.disabled = !AudioEngine;
    switchButton.setAttribute('aria-label', words[1]);
    switchButton.title = AudioEngine ? words[1] : words[5];
    ui.querySelector('.studio-sound-label').textContent = words[0];
    panel.setAttribute('aria-label', words[1]);
    [musicBox, fxBox].forEach((box,i) => {
      box.checked = !mutedByOpening && (i === 0 ? prefs.music : prefs.effects);
      rowLabels[i].textContent = words[i+2];
    });
    rowLabels[2].textContent = words[4];
    volumeSlider.value = String(Math.round(100 * prefs.volume));
    retry.hidden = mutedByOpening || !streamError || !prefs.music;
    retry.textContent = words[6];
  }

  function stopScore() {
    if (!source) return;
    offset = (offset + context.currentTime - origin) % buffer.duration;
    const last = source;
    source = null;
    const now = context.currentTime;
    const tail = last.fade;
    tail.gain.cancelScheduledValues(now);
    tail.gain.setTargetAtTime(0, now, .012);
    last.stop(now + .065);
    last.onended = () => { last.disconnect(); tail.disconnect(); };
  }
  function startScore() {
    if (isRed()) return;
    if (source || !buffer || !prefs.music || !mayPlay() || context.state !== 'running') return;
    source = context.createBufferSource();
    const fade = context.createGain();
    source.fade = fade;
    source.buffer = buffer;
    source.loop = true;
    fade.gain.setValueAtTime(.001, context.currentTime);
    fade.gain.setTargetAtTime(1, context.currentTime, .11);
    source.connect(fade).connect(scoreLevel);
    offset %= buffer.duration;
    origin = context.currentTime;
    source.start(origin,offset);
    show();
  }
  function ensureScore() {
    if (isRed()) { syncRedScore(); return; }
    if (buffer) { startScore(); return; }
    if (loading || streamError) return;
    loading = import(scoreURL).then(module => context.decodeAudioData(module.default())).then(audio => {
      buffer = audio;
      startScore();
    }).catch(() => { streamError = true; }).finally(() => { loading = null; show(); });
  }
  function loadRedScore() {
    if (redScore) return Promise.resolve(redScore);
    if (redLoading) return redLoading;
    if (typeof window.createFarlandRedAudio === 'function') {
      redScore = window.createFarlandRedAudio();
      return Promise.resolve(redScore);
    }
    redLoading = new Promise((resolve,reject) => {
      const script=document.createElement('script');script.src=redScoreURL;
      script.onload=()=>{
        if(typeof window.createFarlandRedAudio==='function')resolve();
        else reject(new Error('Red score unavailable'));
      };
      script.onerror=()=>{script.remove();reject(new Error('Red score unavailable'));};
      document.head.append(script);
    }).then(()=>redScore=window.createFarlandRedAudio()).finally(()=>{redLoading=null;});
    return redLoading;
  }
  function syncRedScore() {
    const ticket=++redRefresh;
    const audible=isRed() && prefs.music && prefs.volume>0 && mayPlay();
    if(!audible){if(redScore)redScore.setEnabled(false);return;}
    ensureThemeStyle();
    if(streamError)return;
    loadRedScore().then(async score=>{
      if(ticket!==redRefresh || !isRed() || !mayPlay() || !prefs.music || prefs.volume<=0)return;
      score.setVolume(prefs.volume*.82);score.setMood('haunted');
      if(score.state().paused)await score.resume();
      if(ticket!==redRefresh || !isRed() || !mayPlay() || !prefs.music || prefs.volume<=0)return;
      await score.setEnabled(true);show();
    }).catch(()=>{streamError=true;show();});
  }
  function refresh() {
    if (isRed()) {stopScore();syncRedScore();} else {redRefresh++;redScore?.setEnabled(false);}
    if (!context) { show(); return; }
    master.gain.setTargetAtTime(prefs.volume, context.currentTime, .035);
    if (!mayPlay() || !prefs.music || prefs.volume === 0) stopScore();
    if (mayPlay() && (prefs.effects || prefs.music) && prefs.volume > 0) {
      context.resume().then(() => {
        if (prefs.music && mayPlay() && prefs.volume > 0) ensureScore();
      }).catch(() => {});
    } else if (document.hidden || !foreground) {
      context.suspend().catch(() => {});
    }
    show();
  }
  function activateAudio(entrance = false) {
    if (mutedByOpening || (!prefs.music && !prefs.effects) || !AudioEngine || document.hidden) return false;
    if (!context) {
      try {
        context = new AudioEngine({latencyHint:'interactive'});
        master = context.createGain();
        master.gain.value = prefs.volume;
        scoreLevel = context.createGain(); scoreLevel.gain.value = 1;
        scoreLevel.connect(master);
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -12; limiter.ratio.value = 3;
        master.connect(limiter).connect(context.destination);
      } catch { context?.close().catch(()=>{});context=null;return false; }
    }
    const first = !active;
    active = true;
    refresh();
    if (first && entrance) context.resume().then(() => cue('entrance')).catch(() => {});
    return true;
  }
  function unlock(event) {
    if (document.documentElement.classList.contains('farland-opening-v4') || event.target?.closest?.('#farland-opening-v4') || mutedByOpening || !event.isTrusted || (!prefs.music && !prefs.effects) || !AudioEngine || document.hidden) return;
    if (event.type === 'keydown' && (event.repeat || event.metaKey || event.ctrlKey || event.altKey || /^(Alt|Control|Meta|Shift|Escape)$/.test(event.key))) return;
    // A prior intro gesture can unlock the new score. If a browser deferred that
    // resume, an ordinary trusted interaction retries both contexts here.
    if (active && context?.state === 'running' && (!isRed() || !prefs.music || redScore?.state().playing)) return;
    const mediaIntent = event.target?.closest?.('video,audio,.deck-play,[data-track],.cutroom-play,[data-film]');
    activateAudio(!mediaIntent);
  }
  const gestures = ['pointerup','keydown','click'];
  if (!reading) for (const name of gestures) document.addEventListener(name,unlock,true);

  // Each gesture has a short interval and a different envelope. Hover is deliberately quiet.
  const cues = {
    entrance:[[69,0,.37],[72,.10,.40],[79,.22,.72]],
    open:[[64,0,.15],[72,.059,.33]], close:[[74,0,.14],[67,.054,.19]],
    select:[[72,0,.13],[76,.07,.27]], tap:[[67,0,.135]], hover:[[83,0,.13]]
  };
  function cue(kind) {
    if (!prefs.effects || !context || context.state !== 'running' || !mayPlay() || prefs.volume === 0) return;
    const now = context.currentTime;
    if (kind === 'hover') {
      if (now-lastHover < .34 || now-lastTap < .18) return;
      lastHover=now;
    } else {
      if (now-lastTap < .045 && kind !== 'entrance') return;
      lastTap=now;
    }
    const peaks = {entrance:.18,open:.19,close:.16,select:.15,tap:.12,hover:.032};
    cues[kind].forEach(([note,delay,duration],i) => {
      if(isRed())note-=12;
      const start=now+delay+.004, hz=440 * 2 ** ((note-69)/12);
      const env=context.createGain(), osc=context.createOscillator(), overtone=context.createOscillator(), high=context.createGain();
      osc.type = kind === 'tap' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(hz * (kind === 'tap'?1.45:1.008),start);
      osc.frequency.exponentialRampToValueAtTime(hz,start+.029);
      overtone.frequency.value=hz*(i%2?3.005:2.012);high.gain.value=.14;
      env.gain.setValueAtTime(.00001,start);env.gain.exponentialRampToValueAtTime(peaks[kind],start+.009);env.gain.exponentialRampToValueAtTime(.00001,start+duration);
      osc.connect(env);overtone.connect(high).connect(env);env.connect(master);
      osc.start(start);overtone.start(start);osc.stop(start+duration+.008);overtone.stop(start+duration+.008);
      osc.onended=()=>{osc.disconnect();overtone.disconnect();high.disconnect();env.disconnect();};
    });
  }
  const controls = 'button,a[href],summary,select,input[type=checkbox]';
  document.addEventListener('pointerover', e => {
    if(e.pointerType !== 'mouse' || !matchMedia('(hover:hover)').matches) return;
    const el=e.target.closest?.(controls);
    if(el && !el.contains(e.relatedTarget) && !el.disabled) cue('hover');
  },true);
  document.addEventListener('click', e => {
    const el=e.target.closest?.(controls);
    if (panel && !panel.hidden && !ui.contains(e.target)) closePanel(false);
    if (!el || el.disabled || el.matches('.deck-play,[data-track]')) return;
    let kind='tap';
    if(el.matches('[data-close],.ident-close,.journal-close')) kind='close';
    else if(el.matches('[aria-haspopup],a.button,summary,.ident-portrait,[data-frame]')) kind='open';
    else if(el.matches('[data-ident],[data-filter],[data-shot],[data-mode]')) kind='select';
    cue(kind);
  },true);
  document.addEventListener('change', e=>{if(e.target.matches?.('select'))cue('select');});
  if (!reading) window.addEventListener('storage',e=>{if(e.key===settingsKey){prefs=settings();refresh();}else if(e.key==='farland-opening-muted'){mutedByOpening=openingMutePreference();refresh();}});
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('farland:screening',refresh);
  window.addEventListener('farland:intro-end',()=>{
    mutedByOpening=openingMutePreference();
    const priorGesture=!navigator.userActivation || navigator.userActivation.hasBeenActive;
    if(isRed() && !mutedByOpening && prefs.music && prefs.volume>0 && priorGesture) activateAudio();
    else refresh();
  });
  new MutationObserver(()=>{ensureThemeStyle();refresh();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-farland-theme']});
  for (const name of ['play','playing','pause','ended','emptied','error']) {
    document.addEventListener(name,e=>{if(e.target instanceof HTMLMediaElement)refresh();},true);
  }
  window.addEventListener('pagehide',()=>{
    foreground=false;stopScore();try { sessionStorage.setItem('farland-playhead',String(offset)); } catch {}
    refresh();
  });
  window.addEventListener('pageshow',()=>{foreground=true;refresh();});

  function closePanel(focus) {
    if (!panel || panel.hidden) return;
    panel.hidden=true;switchButton.setAttribute('aria-expanded','false');
    if (focus) switchButton.focus();
  }
  function buildMixer() {
    ui=document.createElement('div');ui.className='studio-mix';
    ui.innerHTML=`<button type="button" class="studio-sound" aria-expanded="false" aria-controls="studio-mix-panel"><span class="studio-sound-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="studio-sound-label"></span></button>
      <div id="studio-mix-panel" class="studio-mix-panel" role="group" hidden>
       <label class="mix-toggle"><span></span><input type="checkbox" data-channel="music"></label>
       <label class="mix-toggle"><span></span><input type="checkbox" data-channel="effects"></label>
       <label class="mix-volume"><span></span><input type="range" min="0" max="100" step="1" dir="ltr"></label>
       <button type="button" class="mix-retry" hidden></button></div>`;
    panel=ui.querySelector('.studio-mix-panel');switchButton=ui.querySelector('.studio-sound');
    rowLabels=Array.from(panel.querySelectorAll('label span'));
    musicBox=panel.querySelector('[data-channel=music]');fxBox=panel.querySelector('[data-channel=effects]');
    volumeSlider=panel.querySelector('input[type=range]');retry=panel.querySelector('.mix-retry');
    retry.addEventListener('click',e=>{streamError=false;unlock(e);refresh();});
    switchButton.addEventListener('click',()=>{
      if (!panel.hidden) {closePanel(true);return;}
      panel.hidden=false;switchButton.setAttribute('aria-expanded','true');
      // Anchor to the viewport so the popover also fits on a 320px phone.
      const rect=switchButton.getBoundingClientRect();
      const width=panel.offsetWidth;
      panel.style.left=Math.max(8,Math.min(innerWidth-width-8,rect.left+rect.width/2-width/2))+'px';
      const corner=Boolean(ui.closest('.sound-corner'));
      panel.style.top=corner?'auto':rect.bottom+8+'px';
      panel.style.bottom=corner?innerHeight-rect.top+8+'px':'auto';
      musicBox.focus({preventScroll:true});
    });
    panel.addEventListener('input',e=>{
      if(e.target===volumeSlider){prefs={...prefs,volume:Number(volumeSlider.value)/100};}
      else {
        prefs={music:musicBox.checked,effects:fxBox.checked,volume:Number(volumeSlider.value)/100};
        mutedByOpening=false;
        if (!reading) try{localStorage.setItem('farland-opening-muted',String(!prefs.music&&!prefs.effects));}catch{}
      }
      if (!reading) save();
      unlock(e);refresh();
    });
    ui.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closePanel(true);}});
    ui.addEventListener('focusout',e=>{if(!ui.contains(e.relatedTarget))closePanel(false);});
    window.addEventListener('resize',()=>closePanel(false));
  }
  window.mountStudioSound=(host,language)=>{
    if(!host)return;
    words=messages[language]||messages.en;
    if(!ui)buildMixer();
    closePanel(false);host.replaceChildren(ui);refresh();
  };
  if (reading && document.body && !document.getElementById('studio-sound')) {
    const host=document.createElement('div');host.className='sound-corner';
    document.body.append(host);window.mountStudioSound(host,document.documentElement.lang);
  }
})();
