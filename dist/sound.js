(() => {
  'use strict';

  const copy = {
    fa: ['صدا', 'موسیقی و صدای دکمه‌ها', 'پخش صدا در این مرورگر در دسترس نیست.'],
    en: ['Sound', 'Music and interaction sounds', 'Audio is unavailable in this browser.'],
    ja: ['サウンド', 'BGMと操作音', 'このブラウザーでは音声を再生できません。'],
    ru: ['Звук', 'Музыка и звуки интерфейса', 'В этом браузере звук недоступен.']
  };
  const Audio = window.AudioContext || window.webkitAudioContext;
  // A six-bar score in D major. Close voicings let the inner notes move by step.
  const score = [
    { chord: [38, 54, 57, 61], melody: [69, 66] },
    { chord: [35, 54, 57, 62], melody: [66, 64] },
    { chord: [31, 54, 59, 62], melody: [62, 69] },
    { chord: [33, 52, 57, 59], melody: [64, 61] },
    { chord: [40, 55, 59, 62], melody: [67, 66] },
    { chord: [33, 52, 57, 61], melody: [64, 62] }
  ];
  const beat = 60 / 62;
  const barLength = beat * 8;
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  let ctx, master, dry, tapped, toneFilter;
  let enabled = false, failed = false, button, label, lang = 'fa';
  let nextBar = 0, bar = 0, interval = 0, suspendTimer = 0, revision = 0;
  let lastCue = -100;

  function showState() {
    if (!button) return;
    const words = copy[lang] || copy.en;
    const unavailable = !Audio || failed;
    button.disabled = unavailable;
    button.setAttribute('aria-pressed', String(enabled && !unavailable));
    button.setAttribute('aria-label', words[1]);
    button.title = unavailable ? words[2] : words[1];
    label.textContent = words[0];
  }

  function makeInstrument() {
    ctx = new Audio({ latencyHint: 'interactive' });
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.value = 1160;
    toneFilter.Q.value = 0.45;
    toneFilter.connect(master);
    dry = ctx.createGain();
    dry.connect(master);
    tapped = ctx.createGain();
    tapped.connect(dry);
    // Two soft reflections, without feedback. The room fades even on rapid clicks.
    for (const [delaySeconds, gain] of [[beat * 0.28, 0.19], [beat * 0.56, 0.09]]) {
      const delay = ctx.createDelay(1), tail = ctx.createGain();
      const cutoff = ctx.createBiquadFilter();
      delay.delayTime.value = delaySeconds;
      cutoff.type = 'lowpass';
      cutoff.frequency.value = 1200;
      tail.gain.value = gain;
      tapped.connect(delay).connect(cutoff).connect(tail).connect(master);
    }
  }

  function voice(midi, start, duration, peak, attack, wave, pan, bus, cents = 0) {
    const osc = ctx.createOscillator(), env = ctx.createGain();
    const stereo = ctx.createStereoPanner?.();
    osc.type = wave;
    osc.frequency.value = hz(midi);
    osc.detune.value = cents;
    env.gain.setValueAtTime(0.00001, start);
    env.gain.exponentialRampToValueAtTime(peak, start + attack);
    env.gain.exponentialRampToValueAtTime(0.00001, start + duration);
    osc.connect(env);
    if (stereo) {
      stereo.pan.value = pan;
      env.connect(stereo).connect(bus);
    } else {
      env.connect(bus);
    }
    osc.start(start);
    osc.stop(start + duration + 0.03);
    osc.onended = () => { osc.disconnect(); env.disconnect(); stereo?.disconnect(); };
  }

  function schedule() {
    const now = ctx.currentTime;
    if (nextBar > now + 0.32) return;
    const start = Math.max(now + 0.04, nextBar);
    const { chord, melody } = score[bar % score.length];
    const pans = [0, -0.45, 0.3, 0.52];
    chord.forEach((note, i) => {
      voice(note, start + i * 0.075, barLength + 2, i === 0 ? 0.095 : 0.047,
        i === 0 ? 0.85 : 1.55, i === 1 ? 'triangle' : 'sine', pans[i], toneFilter, [-1, 2, -3, 1][i]);
    });
    voice(melody[0], start + beat * 2.5, 2.4, 0.061, 0.025, 'sine', -0.23, tapped);
    voice(melody[1], start + beat * (bar % 2 === 0 ? 5.5 : 6.25), 2.9, 0.042, 0.055, 'sine', 0.28, tapped);
    nextBar = start + barLength;
    bar++;
  }

  function playingMedia() {
    return Array.from(document.querySelectorAll('video,audio')).some(media =>
      !media.paused && !media.ended && !media.error);
  }

  function mayPlay() { return enabled && !document.hidden && !playingMedia(); }

  function sync(playOpeningCue) {
    showState();
    if (!ctx) return;
    const current = ++revision;
    clearTimeout(suspendTimer);
    if (mayPlay()) {
      ctx.resume().then(() => {
        if (revision !== current || ctx.state !== 'running' || !mayPlay()) return;
        master.gain.setTargetAtTime(0.66, ctx.currentTime, 0.095);
        schedule();
        if (!interval) interval = setInterval(schedule, 220);
        if (playOpeningCue === true) cue('open');
      }).catch(() => {
        if (current === revision) { enabled = false; showState(); }
      });
    } else {
      clearInterval(interval);
      interval = 0;
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.022);
      const suspend = () => {
        if (revision === current && ctx.state === 'running') ctx.suspend().catch(() => {});
      };
      if (document.hidden) suspend(); else suspendTimer = setTimeout(suspend, 125);
    }
  }

  function cue(kind) {
    if (!ctx || ctx.state !== 'running' || !mayPlay()) return;
    const start = ctx.currentTime + 0.008;
    if (start - lastCue < 0.08) return;
    lastCue = start;
    const notes = { open: [66, 73], close: [69, 62], select: [69, 71], tap: [69] }[kind];
    notes.forEach((note, i) => {
      voice(note, start + i * 0.078, i ? 0.38 : 0.22, i ? 0.054 : 0.067, 0.008,
        'sine', i ? 0.18 : -0.13, tapped);
    });
  }

  document.addEventListener('click', event => {
    const el = event.target.closest?.('button, a, summary');
    if (!el || el === button || el.matches(':disabled, [aria-disabled="true"]')) return;
    if (el.matches('[data-project], summary, [href="#screening"]')) cue('open');
    else if (el.matches('[data-close]')) cue('close');
    else if (el.matches('[data-filter], [data-photo], .cutroom-shot')) cue('select');
    else cue('tap');
  }, true);
  document.addEventListener('change', event => { if (event.target.matches?.('select')) cue('select'); }, true);
  document.addEventListener('visibilitychange', sync);
  for (const event of ['play','playing','pause','ended','emptied','error']) {
    document.addEventListener(event, e => { if (e.target instanceof HTMLMediaElement) sync(); }, true);
  }
  window.addEventListener('pageshow', sync);
  window.addEventListener('pagehide', () => {
    revision++;
    clearInterval(interval);
    clearTimeout(suspendTimer);
    interval = 0;
    if (ctx?.state === 'running') ctx.suspend().catch(() => {});
  });

  window.mountStudioSound = (element, language) => {
    if (!element) return;
    lang = language;
    if (!button) {
      button = document.createElement('button');
      button.className = 'studio-sound';
      button.type = 'button';
      const meter = document.createElement('span');
      meter.className = 'studio-sound-bars';
      meter.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 5; i++) meter.append(document.createElement('i'));
      label = document.createElement('span');
      label.className = 'studio-sound-label';
      button.append(meter, label);
      button.addEventListener('click', () => {
        if (!ctx) {
          try { makeInstrument(); }
          catch { failed = true; showState(); return; }
        }
        enabled = !enabled;
        sync(enabled);
      });
    }
    element.replaceChildren(button);
    sync();
  };
})();
