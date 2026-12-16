/* Echo · endless musical memory game. No microphone or remote services. */
(() => {
  'use strict';
  let serial = 0, sessionBest = 0;
  window.createEcho = function createEcho(container, { en = false, contact } = {}) {
    const t = (fa, english) => en ? english : fa;
    const digits = n => en ? String(n) : String(n).replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[+c]);
    const pitch = [261.63, 329.63, 392, 440];
    const names = t(['دو', 'می', 'سُل', 'لا'], ['C', 'E', 'G', 'A']);
    const shades = ['#ffc68a', '#ff96ae', '#d2aeff', '#81e6e3'];
    const storageKey = 'youshi.echo.endless.best.v1';
    const fmt = new Intl.NumberFormat(en ? 'en-US' : 'fa-IR');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const uid = 'echo-wave-' + ++serial;
    let ctx, audioUnavailable = false, muted = false, disposed = false;
    let phase = 'ready', score = 0, best = sessionBest, stage = 1, step = 0;
    let lives = 3, streak = 0, personalRecord = false;
    let melody = [], mistake = false, frame = 0, lightTimer;
    const timers = new Set();
    try {
      const previous = Number(window.localStorage.getItem(storageKey));
      if (Number.isSafeInteger(previous) && previous > best) sessionBest = best = previous;
    } catch { /* Optional, the game also works with cookies and storage blocked. */ }

    const vectors = {
      heart: '<path fill="currentColor" stroke-width="1" d="M12 21C9 18 2 13.8 2 8.5a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3C22 13.8 15 18 12 21Z"/>',
      sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
      silent: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m-6 0 6-6"/>',
      play: '<path d="M7 4.6a.8.8 0 0 1 1.2-.7l12 7.4a.8.8 0 0 1 0 1.4l-12 7.4a.8.8 0 0 1-1.2-.7Z"/>',
      repeat: '<path d="M3.5 10a8.6 8.6 0 1 1 1.6 7.4M3.5 4v6H10"/>',
      trophy: '<path d="M6.5 3.5h11v5a5.5 5.5 0 0 1-11 0zM6.5 5h-4c0 4 1.4 6 4.7 6M17.5 5h4c0 4-1.4 6-4.7 6M12 14v6m-4 .5h8"/>',
      phone: '<path d="M4.6 3.6 8 3l2.1 5-2.2 2.4a16 16 0 0 0 5.7 5.7l2.4-2.2 5 2.1-.6 3.4q-.6 2.6-4.7 1.4A19 19 0 0 1 3.2 8.3Q2 4.2 4.6 3.6Z"/>'
    };
    const icon = key => '<svg class="echo-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + vectors[key] + '</svg>';
    const root = document.createElement('section');
    root.className = 'echo-root';
    root.dir = en ? 'ltr' : 'rtl';
    root.lang = en ? 'en' : 'fa';
    root.setAttribute('aria-label', t('بازی ردِ صدا', 'Echo memory game'));
    root.innerHTML = `
      <p class="echo-intro">${t('نت‌های روشن را به ترتیب تکرار کنید. با هر اشتباه، یک قلب از دست می‌دهید.', 'Tap the notes in the order they light up. Each mistake costs one heart.')}</p>
      <div class="echo-stage">
        <div class="echo-top">
          <span class="echo-round"></span>
          <span class="echo-hearts" role="img"></span>
          <button type="button" class="echo-sound" aria-keyshortcuts="M"></button>
        </div>
        <svg class="echo-wave" aria-hidden="true" viewBox="0 0 560 104" preserveAspectRatio="none">
          <defs>
            <linearGradient id="${uid}" x1="0%" x2="100%">
              <stop stop-color="#f8a0b8" stop-opacity="0"/>
              <stop offset=".18" stop-color="#ff9fbb"/>
              <stop offset=".5" stop-color="#fff5df" class="echo-center"/>
              <stop offset=".82" stop-color="#ffbe92"/>
              <stop offset="1" stop-color="#ffbf9b" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <g stroke="url(#${uid})" fill="none">
            ${Array.from({ length: 19 }, (_, j) => '<path stroke-width="' + (j % 9 === 0 ? 1.65 : .9) + '" opacity="' + (j % 9 === 0 ? .98 : .42) + '"/>').join('')}
          </g>
          <g fill="#fff5df">${Array.from({ length: 38 }, (_, j) => '<circle cx="' + ((j * 163 + 37) % 529 + 15) + '" cy="' + ((j * 23 + 13) % 99 + 2) + '" r="' + (j % 4 === 1 ? 1.45 : .85) + '" opacity="' + (.19 + (j % 7) * .1) + '"/>').join('')}</g>
        </svg>
        <div class="echo-sparks" aria-hidden="true"></div>
        <div class="echo-prompt" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="echo-progress" aria-hidden="true"></div>
      </div>
      <div class="echo-pads" dir="ltr" role="group" aria-label="${t('کلیدهای نت، از ۱ تا ۴','Note keys, 1 to 4')}">
        ${names.map((name, i) => `<button type="button" class="echo-pad echo-note-${i}" aria-label="${digits(i+1)} ${name}" aria-keyshortcuts="${i+1}"><b>${digits(i + 1)}</b><span>${name}</span></button>`).join('')}
      </div>
      <div class="echo-stats">
        <span>${t('امتیاز','Score')} <b class="echo-score"></b></span>
        <span class="echo-streak" hidden></span>
        <span>${icon('trophy')} ${t('رکورد','Best')} <b class="echo-best"></b></span>
      </div>
      <div class="echo-actions">
        <button type="button" class="echo-action" aria-keyshortcuts="R"></button>
        <button type="button" class="echo-contact" hidden>${icon('phone')}${t('تماس با مطب','Contact clinic')}</button>
      </div>
      <div class="echo-keys">${t('کلیدهای ۱ تا ۴ برای نت‌ها، R برای پخش و M برای صدا', '1–4 play notes · R starts or replays · M toggles sound')}</div>
      <p class="echo-foot">${t('این بازی فقط برای سرگرمی است و شنوایی را ارزیابی نمی‌کند.', 'For fun only. This game does not assess hearing.')}</p>`;
    container.replaceChildren(root);
    const el = key => root.querySelector('.echo-' + key);
    const pads = Array.from(root.querySelectorAll('.echo-pad'));
    const lines = Array.from(root.querySelectorAll('.echo-wave path'));
    const action = el('action'), sound = el('sound'), cta = el('contact');
    const center = el('center'), stageBox = el('stage');
    const hearts = el('hearts'), sparks = el('sparks'), combo = el('streak');
    function after(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        if (!disposed) fn();
      }, ms);
      timers.add(id);
      return id;
    }

    // Sine ribbons converge at the edges. Animate only while a note is ringing.
    function draw(energy = 0, offset = 0, note = 0) {
      for (let j = 0; j < lines.length; j++) {
        const a = (j - 9) / 9;
        let d = '';
        for (let k = 0; k <= 112; k++) {
          const u = k / 112, x = u - .5;
          const envelope = Math.exp(-13.5 * x * x);
          const base = (13 + 19 * Math.abs(a) + 10 * energy) * Math.sin(17 * x + 2.6 * a + offset);
          const harmonic = (7 + energy * 7) * Math.sin((27 + note * 3) * x - 1.6 * a - offset);
          d += (k ? 'L' : 'M') + (k * 5) + ' ' + (52 + envelope * (base + harmonic)).toFixed(1);
        }
        lines[j].setAttribute('d', d);
      }
    }
    function animate(index) {
      cancelAnimationFrame(frame);
      if (reduced?.matches) return;
      const start = performance.now();
      let previousTime = -100;
      function tick(now) {
        if (disposed) return;
        const ms = now - start;
        if (ms > 750 || reduced?.matches) { draw(); return; }
        if (ms - previousTime >= 31) {
          const power = (1 - ms / 750) ** 2;
          draw(power, power * (1.35 + index * .47), index * power);
          previousTime = ms;
        }
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    function soundLabel() {
      const on = !muted && !audioUnavailable;
      sound.setAttribute('aria-pressed', String(on));
      sound.setAttribute('aria-label', t('پخش صدا', 'Sound'));
      sound.innerHTML = icon(on ? 'sound' : 'silent') + (on ? t('صدا','Sound') : t('بی‌صدا','Muted'));
      if (audioUnavailable) {
        sound.disabled = true;
        sound.setAttribute('aria-label', t('پخش صدا در دسترس نیست', 'Audio is unavailable'));
      }
    }
    function unlock() {
      if (muted || disposed || audioUnavailable) return;
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!ctx) ctx = new Context();
        if (ctx.state === 'suspended') ctx.resume().catch(() => {
          if (!disposed) { audioUnavailable = true; soundLabel(); }
        });
      } catch { audioUnavailable = true; soundLabel(); }
    }
    function tone(index) {
      if (muted || audioUnavailable || !ctx || ctx.state === 'closed') return;
      const t0 = ctx.currentTime;
      try {
        for (const [ratio, volume, decay] of [[1, .075, .64], [2, .023, .39], [3, .007, .2]]) {
          const oscillator = ctx.createOscillator(), gain = ctx.createGain();
          oscillator.type = 'sine';
          oscillator.frequency.value = pitch[index] * ratio;
          gain.gain.setValueAtTime(0, t0);
          gain.gain.linearRampToValueAtTime(volume, t0 + .022);
          gain.gain.exponentialRampToValueAtTime(.0001, t0 + decay);
          oscillator.connect(gain); gain.connect(ctx.destination);
          oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
          oscillator.start(t0); oscillator.stop(t0 + decay + .02);
        }
      } catch { audioUnavailable = true; soundLabel(); }
    }
    function unlight() {
      pads.forEach(p => p.classList.remove('echo-lit'));
      center.setAttribute('stop-color', '#fff5df');
      stageBox.style.removeProperty('--echo-glow');
    }
    function glow(index, duration) {
      clearTimeout(lightTimer);
      timers.delete(lightTimer);
      unlight();
      pads[index].classList.add('echo-lit');
      center.setAttribute('stop-color', shades[index]);
      stageBox.style.setProperty('--echo-glow', shades[index] + '54');
      animate(index);
      tone(index);
      lightTimer = after(unlight, duration);
    }
    function progress(n) {
      // Only a phrase is bounded. The score and round count are never capped.
      el('progress').innerHTML = Array.from({ length: melody.length || 2 }, (_, i) =>
        i < n ? '<i class="echo-hit"></i>' : '<i></i>').join('');
    }
    function celebrate() {
      if (reduced?.matches) return;
      const count = stage % 5 === 0 ? 32 : 20;
      sparks.innerHTML = Array.from({length: count}, (_, i) => {
        const a = i * Math.PI * 2 / count;
        const x = Math.cos(a) * (31 + (i % 3) * 7);
        const y = Math.sin(a) * (23 + (i % 3) * 8);
        return '<i style="--dx:' + x.toFixed(2) + 'cqi;--dy:' + y.toFixed(2) + 'px;--delay:' + (i % 5) * 27 + 'ms;--hue:' + shades[i % 4] + '"></i>';
      }).join('');
    }
    function display(next, title) {
      phase = next;
      root.dataset.phase = phase;
      const playing = phase === 'turn', finished = phase === 'done';
      const disabled = !playing && !finished && phase !== 'ready' && phase !== 'paused';
      el('round').textContent = t('مرحلهٔ ' + digits(stage), 'Round ' + stage);
      hearts.setAttribute('aria-label', t(digits(lives) + ' فرصت باقی مانده', lives + (lives === 1 ? ' life left' : ' lives left')));
      hearts.innerHTML = [0,1,2].map(i => '<span class="' + (i < lives ? 'echo-full' : 'echo-empty') + '">' + icon('heart') + '</span>').join('');
      const prompt = el('prompt');
      prompt.textContent = title;
      if (playing) {
        const assist = document.createElement('span');
        assist.className = 'echo-assist';
        assist.textContent = ' ' + melody.map(i => digits(i + 1)).join(t('، ', ', '));
        prompt.appendChild(assist);
      }
      pads.forEach(p => p.setAttribute('aria-disabled', String(!playing && phase !== 'ready')));
      action.setAttribute('aria-disabled', String(disabled));
      action.innerHTML = phase === 'ready' ? icon('play') + t('شروع بازی', 'Start game') :
        icon('repeat') + (finished ? t('بازی دوباره', 'Play again') : t('تکرار ملودی', 'Replay melody'));
      cta.hidden = !finished || typeof contact !== 'function';
      el('score').textContent = fmt.format(score);
      el('best').textContent = fmt.format(best);
      combo.hidden = streak < 2;
      combo.textContent = t(digits(streak) + ' پیاپی', streak + ' in a row');
      if (next === 'correct' || (finished && personalRecord)) celebrate();
      else sparks.innerHTML = '';
    }
    function addNote() {
      let choices = [0, 1, 2, 3].filter(i => i !== melody[melody.length - 1]);
      if (melody.length === 2) choices = choices.filter(i => !melody.includes(i));
      melody.push(choices[Math.floor(Math.random() * choices.length)]);
    }
    function nextPhrase() {
      // Extend the current phrase, then give a fresh phrase at the same difficulty.
      const length = Math.min(10, 2 + Math.floor(stage / 2));
      if (melody.length >= length) {
        const previous = melody[0];
        melody = [];
        addNote();
        if (melody[0] === previous) melody[0] = (previous + 1 + Math.floor(Math.random() * 3)) % 4;
      }
      while (melody.length < length) addNote();
      replay();
    }
    function replay() {
      step = 0;
      unlight(); progress(0);
      display('listen', t('به ترتیب نت‌ها دقت کنید', 'Watch the sequence'));
      const spacing = Math.max(405, 750 - (stage - 1) * 18);
      const duration = Math.round(spacing * .69);
      // Advance a note at a time. If a browser throttles, notes won't all play at once.
      function play(i) {
        if (document.hidden) {
          progress(0);
          display('paused', t('برای ادامه ملودی را پخش کنید', 'Replay to continue'));
          return;
        }
        if (i === melody.length) {
          progress(0);
          display('turn', t('حالا نوبت شماست', 'Your turn'));
          return;
        }
        glow(melody[i], duration);
        progress(i + 1);
        after(() => play(i + 1), spacing);
      }
      after(() => play(0), 350);
    }
    function start() {
      if (disposed || action.getAttribute('aria-disabled') === 'true') return;
      unlock();
      if (phase === 'turn' || phase === 'paused') replay();
      else {
        stage = 1; score = 0; mistake = false; melody = [];
        lives = 3; streak = 0; personalRecord = false;
        nextPhrase();
      }
    }
    function record() {
      let previous = sessionBest;
      try {
        const local = Number(window.localStorage.getItem(storageKey));
        if (Number.isSafeInteger(local) && local > previous) previous = local;
      } catch {}
      best = sessionBest = Math.max(best, previous, score);
      if (score > previous) {
        personalRecord = true;
        try { window.localStorage.setItem(storageKey, String(score)); } catch {}
      }
    }
    function press(index) {
      if (disposed || !(phase === 'turn' || phase === 'ready')) return;
      unlock(); glow(index, 310);
      if (phase === 'ready') return;
      if (index !== melody[step]) {
        lives--; mistake = true; streak = 0;
        if (lives === 0) {
          const label = personalRecord && score >= best ? t('رکورد تازه!', 'New best!') : t('پایان بازی', 'Game over');
          display('done', label + '  ·  ' + fmt.format(score) + t(' امتیاز', score === 1 ? ' point' : ' points'));
          return;
        }
        display('retry', t('دوباره امتحان کنید', 'Give it another try'));
        after(replay, 1030);
        return;
      }
      progress(++step);
      if (step < melody.length) return;
      streak = mistake ? 0 : streak + 1;
      const bonus = Math.min(5, Math.max(streak - 1, 0)) * 5;
      const points = melody.length * 10 + bonus;
      score += points;
      mistake = false;
      record();
      const praise = stage % 5 === 0 ? t('عالی بود!', 'Excellent!') : t('آفرین!', 'Well played!');
      display('correct', praise + t(' ' + digits(points) + ' امتیاز گرفتید', ' +' + points + ' points'));
      after(() => { stage++; nextPhrase(); }, 1200);
    }
    function keyboard(e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat || disposed) return;
      const n = ['1۱١','2۲٢','3۳٣','4۴٤'].findIndex(keys => keys.includes(e.key));
      if (n !== -1 && (phase === 'turn' || phase === 'ready')) {
        e.preventDefault(); press(n); return;
      }
      if (e.code === 'KeyM' || e.key.toLowerCase() === 'm') {
        e.preventDefault(); sound.click(); return;
      }
      const bare = !e.target?.closest?.('button,a,input,select,textarea');
      if (e.code === 'KeyR' || e.key.toLowerCase() === 'r' || (bare && (e.key === 'Enter' || e.key === ' '))) {
        e.preventDefault(); start();
      }
    }
    pads.forEach((pad, i) => pad.addEventListener('click', () => press(i)));
    action.addEventListener('click', start);
    sound.addEventListener('click', () => {
      muted = !muted;
      if (muted && ctx && ctx.state !== 'closed') {
        const old = ctx;
        ctx = null;
        old.close().catch(() => {});
      } else if (!muted) unlock();
      soundLabel();
    });
    cta.addEventListener('click', () => { if (!disposed && !cta.hidden) contact(); });
    const keyTarget = container.closest('dialog') || root;
    keyTarget.addEventListener('keydown', keyboard);
    draw(); soundLabel(); progress(0);
    display('ready', t('آماده‌اید؟', 'Ready to play?'));
    window.dispatchEvent(new Event('echo-start'));

    return function destroy() {
      if (disposed) return;
      disposed = true;
      timers.forEach(clearTimeout);
      timers.clear();
      cancelAnimationFrame(frame);
      keyTarget.removeEventListener('keydown', keyboard);
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {});
      root.remove();
      window.dispatchEvent(new Event('echo-end'));
    };
  };
})();
