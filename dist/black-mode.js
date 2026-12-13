/* Fetch the Farland cinematic after the visitor chooses black. */
(() => {
  'use strict';
  const scriptURL = new URL(document.currentScript.src);
  const assets = new URL('assets/black-cinematic/', scriptURL);
  // Tie both encodes and both posters to the revision loaded by this page.
  function mediaURL(file) {
    const url = new URL(file, assets);
    url.search = scriptURL.search;
    return url.href;
  }
  const labels = {
    fa: ['بازگشت به تم‌ها','ورود به سایت','قطع صدا','وصل صدا','پخش دوباره','پخش فیلم','در حال بارگذاری فیلم…','فیلم بارگذاری نشد.','تلاش دوباره','برای پخش، دکمهٔ پخش فیلم را بزنید.'],
    en: ['Back to themes','Enter site','Mute','Unmute','Replay','Play film','Loading film…','The film could not load.','Retry','Select Play film to start.'],
    zh: ['返回主题选择','进入网站','静音','取消静音','重新播放','播放影片','正在加载影片…','影片加载失败。','重试','点击“播放影片”开始观看。'],
    ja: ['テーマに戻る','サイトへ','消音','音声オン','もう一度見る','映像を再生','映像を読み込み中…','映像を読み込めませんでした。','再試行','再生ボタンを押してください。'],
    ru: ['К темам','На сайт','Без звука','Включить звук','Сначала','Смотреть фильм','Загрузка фильма…','Не удалось загрузить фильм.','Повторить','Нажмите «Смотреть фильм».'],
    es: ['Volver a los temas','Entrar al sitio','Silenciar','Activar sonido','Volver a ver','Ver película','Cargando la película…','No se pudo cargar la película.','Reintentar','Pulsa «Ver película» para empezar.'],
    ko: ['테마로 돌아가기','사이트 입장','음소거','소리 켜기','처음부터','영상 재생','영상 로딩 중…','영상을 불러오지 못했습니다.','다시 시도','영상 재생을 눌러 시작하세요.']
  };

  window.createFarlandBlackMode = function ({root, lang, sound, reduced, onExit, onBack, onSound}) {
    const copy = labels[lang] || labels.en;
    const section = document.createElement('div');
    section.className = 'black-screen';
    section.lang = labels[lang] ? lang : 'en';
    section.dir = lang === 'fa' ? 'rtl' : 'ltr';
    section.innerHTML = `<video playsinline preload="none" aria-label="FARLAND GAME"></video>
      <picture aria-hidden="true"><source media="(orientation: portrait)"><img alt=""></picture>
      <div class="black-tools"><button type="button" data-black-back></button><button type="button" data-black-mute></button></div>
      <div class="black-feedback"><p role="status" aria-live="polite"></p><button type="button" data-black-play hidden></button></div>
      <div class="black-actions"><button type="button" data-black-enter></button><button type="button" data-black-replay hidden></button></div>`;
    const video = section.querySelector('video');
    const select = name => section.querySelector('[data-black-' + name + ']');
    const [back, mute, play, enter, replay] = ['back','mute','play','enter','replay'].map(select);
    const status = section.querySelector('[role=status]');
    const listeners = new AbortController();
    const options = {signal: listeners.signal};
    let dead = false, intent = false, generation = 0, frame = 0, hasFrame = false;
    back.textContent = copy[0];
    enter.textContent = copy[1];
    replay.textContent = copy[4];
    section.querySelector('source').srcset = mediaURL('poster-mobile.jpg');
    section.querySelector('img').src = mediaURL('poster.jpg');

    function syncSound() {
      video.muted = !sound;
      mute.textContent = sound ? copy[2] : copy[3];
    }
    function feedback(message = '', action = '') {
      section.classList.toggle('show-still', !intent && !hasFrame);
      status.textContent = message;
      play.textContent = action;
      play.hidden = !action;
    }
    function failed() {
      intent = false;
      feedback(copy[7], copy[8]);
    }
    function showFrame() {
      if (dead || !intent || video.readyState < 2) return;
      hasFrame = true;
      section.classList.add('has-frame');
      replay.hidden = false;
      feedback();
    }
    function waitFrame() {
      if (video.requestVideoFrameCallback) {
        if (frame) video.cancelVideoFrameCallback(frame);
        frame = video.requestVideoFrameCallback(() => {frame = 0; showFrame();});
      } else showFrame();
    }
    function start() {
      if (dead || document.hidden) return;
      if (!video.hasAttribute('src') || video.error) {
        const portrait = matchMedia('(orientation: portrait)').matches;
        video.src = mediaURL(portrait ? 'mobile.mp4' : 'desktop.mp4');
        video.load();
      }
      const request = ++generation;
      intent = true;
      feedback(copy[6]);
      video.play().catch(error => {
        if (dead || request !== generation || document.hidden || error.name === 'AbortError') return;
        intent = false;
        if (video.error || error.name === 'NotSupportedError') failed();
        else feedback(copy[9], copy[5]);
      });
    }
    function visibility() {
      if (document.hidden) {
        ++generation;
        video.pause();
      } else if (intent) start();
    }
    function destroy() {
      if (dead) return;
      dead = true;
      listeners.abort();
      if (frame) video.cancelVideoFrameCallback(frame);
      video.pause();
      video.removeAttribute('src');
      video.load();
      section.remove();
      root.classList.remove('black-active');
    }
    back.addEventListener('click', onBack, options);
    enter.addEventListener('click', onExit, options);
    mute.addEventListener('click', () => {sound = !sound; syncSound(); onSound(sound);}, options);
    play.addEventListener('click', start, options);
    replay.addEventListener('click', () => {video.currentTime = 0; start();}, options);
    video.addEventListener('waiting', () => {if (intent) feedback(copy[6]);}, options);
    video.addEventListener('playing', () => {if (hasFrame) feedback(); else waitFrame();}, options);
    video.addEventListener('error', failed, options);
    video.addEventListener('ended', () => {if (video.ended && !dead) onExit();}, options);
    document.addEventListener('visibilitychange', visibility, options);
    root.classList.add('black-active');
    root.append(section);
    syncSound();
    enter.focus({preventScroll:true});
    if (reduced) feedback('', copy[5]);
    else start(); // Synchronous with the original cube click for mobile audio activation.
    return {destroy};
  };
})();
