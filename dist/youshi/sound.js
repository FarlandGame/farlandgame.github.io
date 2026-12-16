/* Visual memory. All session state is local and only the personal best persists. */
(() => {
  'use strict';
  const recordKey = 'youshi.echo.endless.best.v1';
  let sessionBest = 0;

  function readBest() {
    try {
      const value = Number(window.localStorage.getItem(recordKey));
      if (Number.isSafeInteger(value)) sessionBest = Math.max(value, sessionBest);
    } catch { /* The in-memory record still works if browser storage is disabled. */ }
    return sessionBest;
  }

  window.createEcho = function createEcho(container, { en = false, contact } = {}) {
    const t = (fa, english) => en ? english : fa;
    const fmt = new Intl.NumberFormat(en ? 'en-US' : 'fa-IR');
    const num = n => fmt.format(n);
    const root = document.createElement('section');
    root.className = 'echo-root';
    root.dir = en ? 'ltr' : 'rtl';
    root.lang = en ? 'en' : 'fa';
    root.setAttribute('aria-label', t('حافظهٔ دیداری', 'Visual memory'));
    root.innerHTML = `
      <p class="echo-intro">${t('ترتیب روشن شدن کلیدها را به خاطر بسپارید. وقتی نوبت شما شد، کلیدها را به همان ترتیب بزنید.', 'Watch the keys light up. When it’s your turn, select them in the same order.')}</p>
      <dl class="echo-stats">
        <div><dt>${t('مرحله', 'Round')}</dt><dd class="echo-round"></dd></div>
        <div><dt>${t('فرصت باقی‌مانده', 'Attempts left')}</dt><dd class="echo-lives"></dd></div>
        <div><dt>${t('امتیاز', 'Score')}</dt><dd class="echo-score"></dd></div>
        <div><dt>${t('رکورد', 'Best')}</dt><dd class="echo-best"></dd></div>
      </dl>
      <div class="echo-stage">
        <div class="echo-prompt" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="echo-progress" aria-hidden="true"></div>
      </div>
      <div class="echo-pads" dir="ltr" role="group" aria-label="${t('کلیدهای شمارهٔ ۱ تا ۴','Number keys 1 to 4')}">
        ${[1, 2, 3, 4].map(n => `<button type="button" class="echo-pad" aria-keyshortcuts="${n}" aria-label="${num(n)}"><span>${num(n)}</span></button>`).join('')}
      </div>
      <div class="echo-actions">
        <button type="button" class="echo-action" aria-keyshortcuts="R"></button>
        <button type="button" class="echo-contact" hidden>${t('تماس با مطب','Contact the office')}</button>
      </div>
      <div class="echo-keys">${t('برای انتخاب از کلیدهای ۱ تا ۴ و برای شروع یا تکرار از <bdi>R</bdi> استفاده کنید.', 'Use keys 1–4 to select, and R to start or replay.')}</div>`;
    container.replaceChildren(root);

    const el = key => root.querySelector('.echo-' + key);
    const pads = Array.from(root.querySelectorAll('.echo-pad'));
    const action = el('action'), cta = el('contact');
    const keyTarget = container.closest('dialog') || root;
    let phase = 'ready', stage = 1, lives = 3, score = 0, best = readBest();
    let pattern = [], step = 0, streak = 0, mistake = false, newBest = false;
    let advanceTimer, lightTimer, disposed = false;

    function clearLights() {
      clearTimeout(lightTimer);
      pads.forEach(p => p.classList.remove('echo-lit'));
    }
    function illuminate(index, duration) {
      clearLights();
      pads[index].classList.add('echo-lit');
      lightTimer = setTimeout(clearLights, duration);
    }
    function progress(n) {
      el('progress').innerHTML = Array.from({length: pattern.length || 2}, (_, i) =>
        i < n ? '<i class="echo-hit"></i>' : '<i></i>').join('');
    }
    function display(next, title) {
      phase = next;
      root.dataset.phase = phase;
      const playing = phase === 'turn', finished = phase === 'done';
      const enabled = playing || finished || phase === 'ready' || phase === 'paused';
      el('round').textContent = num(stage);
      el('lives').textContent = num(lives);
      el('score').textContent = num(score);
      el('best').textContent = num(best);
      const prompt = el('prompt');
      prompt.textContent = title;
      if (playing) {
        // Announce the full ordered pattern once, rather than rapid partial live updates.
        const assist = document.createElement('span');
        assist.className = 'echo-assist';
        assist.textContent = ' ' + pattern.map(i => num(i + 1)).join(t('، ', ', '));
        prompt.appendChild(assist);
      }
      pads.forEach(p => p.setAttribute('aria-disabled', String(!playing)));
      action.setAttribute('aria-disabled', String(!enabled));
      action.textContent = phase === 'ready' ? t('شروع بازی', 'Start game') :
        finished ? t('بازی دوباره', 'Play again') : t('تکرار الگو', 'Replay sequence');
      cta.hidden = !finished || typeof contact !== 'function';
    }
    function replay() {
      step = 0;
      clearLights();
      progress(0);
      display('show', t('به ترتیب کلیدها دقت کنید', 'Watch the sequence'));
      const spacing = Math.max(440, 780 - (stage - 1) * 18);
      function show(i) {
        if (disposed) return;
        if (document.hidden) { pause(); return; }
        if (i === pattern.length) {
          progress(0);
          display('turn', t('نوبت شماست', 'Your turn'));
          return;
        }
        illuminate(pattern[i], Math.round(spacing * .68));
        progress(i + 1);
        // Schedule one step at a time so a delayed frame cannot skip the whole round.
        advanceTimer = setTimeout(() => show(i + 1), spacing);
      }
      advanceTimer = setTimeout(() => show(0), 400);
    }
    function pause() {
      if (!document.hidden || !['show', 'turn', 'retry'].includes(phase)) return;
      clearTimeout(advanceTimer);
      clearLights();
      progress(0);
      display('paused', t('برای ادامه، الگو را تکرار کنید', 'Replay the sequence to continue'));
    }
    function nextRound() {
      // Limit each individual pattern, leaving the number of rounds unlimited.
      const length = Math.min(10, 2 + Math.floor(stage / 2));
      const first = pattern[0];
      if (pattern.length >= length) pattern = [];
      while (pattern.length < length) {
        const previous = pattern.length ? pattern[pattern.length - 1] : first;
        const choices = [0, 1, 2, 3].filter(i => i !== previous && (pattern.length !== 2 || i !== pattern[0]));
        pattern.push(choices[Math.floor(Math.random() * choices.length)]);
      }
      replay();
    }
    function start() {
      if (disposed || action.getAttribute('aria-disabled') === 'true') return;
      if (phase === 'turn' || phase === 'paused') return replay();
      stage = 1; score = 0; lives = 3; streak = 0;
      mistake = false; newBest = false; pattern = []; best = readBest();
      nextRound();
    }
    function press(index) {
      if (disposed || phase !== 'turn') return;
      illuminate(index, 200);
      if (index !== pattern[step]) {
        lives--; mistake = true; streak = 0;
        if (lives === 0) {
          const label = newBest && score >= readBest() ? t('رکورد جدید', 'New best') : t('پایان بازی', 'Game over');
          display('done', label + ' · ' + num(score) + t(' امتیاز', ' points'));
          return;
        }
        display('retry', t('تلاش دوباره · ' + num(lives) + ' فرصت باقی مانده', 'Try again · ' + lives + (lives === 1 ? ' attempt left' : ' attempts left')));
        advanceTimer = setTimeout(replay, 1100);
        return;
      }
      progress(++step);
      if (step < pattern.length) return;
      streak = mistake ? 0 : streak + 1;
      const bonus = Math.min(5, Math.max(streak - 1, 0)) * 5;
      const points = pattern.length * 10 + bonus;
      score += points;
      mistake = false;
      best = readBest();
      if (score > best) {
        newBest = true;
        best = sessionBest = score;
        try { window.localStorage.setItem(recordKey, String(score)); } catch {}
      }
      display('correct', t('الگوی درست · ' + num(points) + ' امتیاز', 'Correct · ' + num(points) + ' points'));
      advanceTimer = setTimeout(() => { stage++; nextRound(); }, 1150);
    }
    function keyboard(e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat || disposed) return;
      const n = ['1۱١','2۲٢','3۳٣','4۴٤'].findIndex(keys => keys.includes(e.key));
      if (n !== -1 && phase === 'turn') {
        e.preventDefault(); press(n); return;
      }
      const bare = !e.target?.closest?.('button,a,input,select,textarea');
      if (e.code === 'KeyR' || e.key.toLowerCase() === 'r' || (bare && (e.key === 'Enter' || e.key === ' '))) {
        e.preventDefault(); start();
      }
    }
    pads.forEach((pad, i) => pad.addEventListener('click', () => press(i)));
    action.addEventListener('click', start);
    cta.addEventListener('click', () => { if (!disposed && !cta.hidden) contact(); });
    keyTarget.addEventListener('keydown', keyboard);
    document.addEventListener('visibilitychange', pause);
    progress(0);
    display('ready', t('برای شروع، سه فرصت دارید', 'You have three attempts'));

    return function destroy() {
      if (disposed) return;
      disposed = true;
      clearTimeout(advanceTimer);
      clearLights();
      keyTarget.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', pause);
      root.remove();
    };
  };
})();
