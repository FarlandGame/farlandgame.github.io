(() => {
  'use strict';
  const key = 'farland-motion';
  const labels = {
    fa: ['حرکت‌های تصویری سایت', 'توقف جلوه‌های حرکتی', 'فعال‌کردن جلوه‌های حرکتی', 'حرکت‌ها با تنظیمات کاهش حرکت دستگاه متوقف‌اند.'],
    en: ['Site motion effects', 'Pause motion effects', 'Enable motion effects', 'Effects are paused by your reduced-motion setting.'],
    ja: ['サイトのモーション効果', '動きを止める', '動きを有効にする', '端末の設定に合わせて動きを抑えています。'],
    ru: ['Анимация сайта', 'Приостановить анимацию', 'Включить анимацию', 'Анимация отключена системной настройкой уменьшения движения.'],
  };
  const symbol = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path class="motion-play" d="m8 5 10.5 7L8 19Z"/><path class="motion-pause" d="M8.5 5.5v13m7-13v13"/></svg>';
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  let release = () => {};

  window.mountStudioMotion = function mountStudioMotion() {
    release();
    const hero = document.querySelector('.hero');
    const slot = document.getElementById('studio-motion');
    if (!hero || !slot) return;
    const doc = document.documentElement;
    const words = labels[doc.lang] || labels.en;
    const controller = new AbortController();
    const { signal } = controller;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const wrapper = hero.querySelector('.portrait-wrapper');
    const photo = hero.querySelector('.portrait-shot');
    const stage = hero.querySelector('.portrait-stage');
    const screen = hero.querySelector('.shot-frame');
    const light = document.createElement('div');
    light.className = 'cinema-air';
    light.setAttribute('aria-hidden', 'true');
    hero.prepend(light);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'motion-switch';
    button.innerHTML = symbol;
    button.setAttribute('aria-label', words[0]);
    slot.replaceChildren(button);
    const saveData = navigator.connection?.saveData === true;
    let running = false;
    let onScreen = true;
    let frame = 0;
    let x = 0;
    let y = 0;
    let overlay = null;
    let dissolve = null;
    let revision = 0;
    let previousSource = photo?.getAttribute('src');
    let previousVariant = photo?.dataset.variant ?? '0';

    function resetPosition() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!wrapper) return;
      for (const name of ['--print-x', '--print-y', '--print-pitch', '--print-yaw']) wrapper.style.removeProperty(name);
    }
    function removeOverlay() {
      revision++;
      if (dissolve) dissolve.cancel();
      dissolve = null;
      overlay?.remove();
      overlay = null;
    }
    function reflectVisibility() {
      hero.classList.toggle('motion-visible', running && onScreen && !document.hidden);
      if (document.hidden || !onScreen) resetPosition();
    }
    function setMode() {
      running = !reduced.matches && (preference === 'on' || (preference !== 'off' && !saveData));
      doc.dataset.studioMotion = running ? 'on' : 'off';
      button.disabled = reduced.matches;
      button.setAttribute('aria-pressed', String(running));
      button.title = reduced.matches ? words[3] : running ? words[1] : words[2];
      button.setAttribute('aria-description', button.title);
      if (!running) {
        removeOverlay();
        resetPosition();
      }
      reflectVisibility();
    }
    button.addEventListener('click', () => {
      preference = running ? 'off' : 'on';
      try { localStorage.setItem(key, preference); } catch {}
      setMode();
    }, {signal});
    reduced.addEventListener('change', setMode, {signal});
    finePointer.addEventListener('change', resetPosition, {signal});
    document.addEventListener('visibilitychange', reflectVisibility, {signal});
    setMode();

    let sections;
    if ('IntersectionObserver' in window) {
      sections = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.target === hero) {
            onScreen = entry.isIntersecting;
            reflectVisibility();
          } else if (entry.isIntersecting) {
            if (running) entry.target.classList.add('motion-arrived');
            sections.unobserve(entry.target);
          }
        }
      }, {threshold:0});
      sections.observe(hero);
      for (const card of document.querySelectorAll('.selected-grid .project-card')) sections.observe(card);
    }
    if (stage && wrapper) {
      stage.addEventListener('pointermove', event => {
        if (!running || !onScreen || document.hidden || !finePointer.matches || event.pointerType === 'touch') return;
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const bounds = stage.getBoundingClientRect();
          const fraction = (value, from, size) => Math.max(-1, Math.min(1, 2 * (value - from) / Math.max(1, size) - 1));
          const dx = fraction(x, bounds.left, bounds.width);
          const dy = fraction(y, bounds.top, bounds.height);
          wrapper.style.setProperty('--print-x', (dx * 3).toFixed(2) + 'px');
          wrapper.style.setProperty('--print-y', (dy * 2).toFixed(2) + 'px');
          wrapper.style.setProperty('--print-pitch', (-dy * 1.45).toFixed(2) + 'deg');
          wrapper.style.setProperty('--print-yaw', (dx * 1.95).toFixed(2) + 'deg');
        });
      }, {passive:true, signal});
      stage.addEventListener('pointerleave', resetPosition, {signal});
    }

    let portraits;
    if (photo && screen && 'MutationObserver' in window) {
      portraits = new MutationObserver(() => {
        const next = photo.getAttribute('src');
        if (next === previousSource) return;
        const old = previousSource;
        const variant = previousVariant;
        previousSource = next;
        previousVariant = photo.dataset.variant ?? '0';
        removeOverlay();
        if (!running || !onScreen || document.hidden || !old || !Element.prototype.animate) return;
        const stamp = revision;
        overlay = new Image();
        overlay.alt = '';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.className = 'portrait-motion-overlay';
        overlay.dataset.variant = variant;
        overlay.src = old;
        screen.append(overlay);
        photo.decode().then(() => {
          if (stamp !== revision || !overlay) return;
          dissolve = overlay.animate([{opacity:1}, {opacity:0}], {duration:360,easing:'ease-in-out',fill:'forwards'});
          dissolve.finished.then(() => { if (stamp === revision) removeOverlay(); }, () => {});
        }).catch(() => { if (stamp === revision) removeOverlay(); });
      });
      portraits.observe(photo, {attributes:true,attributeFilter:['src']});
    }

    release = () => {
      controller.abort();
      sections?.disconnect();
      portraits?.disconnect();
      removeOverlay();
      resetPosition();
      light.remove();
      button.remove();
      hero.classList.remove('motion-visible');
      for (const el of document.querySelectorAll('.motion-arrived')) el.classList.remove('motion-arrived');
      delete doc.dataset.studioMotion;
      release = () => {};
    };
  };
})();
