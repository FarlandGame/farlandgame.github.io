/*
 * Roshana / روشنا — original instrumental, 6/8, for the Youshi demo.
 * The felt piano, string section and room are synthesized here. No requests,
 * recordings, audio permissions, timers or AudioContext before playback.
 */
(() => {
  'use strict';
  if (window.YMusic) return;

  // A, A', B, return. Bass, open string voicing, right hand [sixteenth, MIDI].
  // A quick half-flat passing tone ornaments a few descending phrases.
  const score = [
    [38, [45, 53, 60], [[0.35, 69], [5, 72], [8, 74]]],
    [34, [46, 53, 62], [[2, 77], [6.8, 76], [8, 74]]],
    [33, [48, 53, 60], [[0, 72], [5, 69], [9, 67]]],
    [31, [43, 52, 60], [[0, 67], [4, 64], [6, 62]]],
    [31, [46, 53, 62], [[1, 65], [6, 69], [9, 70]]],
    [41, [45, 53, 62], [[0, 69], [4, 65], [8, 62]]],
    [39, [46, 55, 62], [[2, 67], [5.4, 65], [6, 63], [9, 62]]],
    [33, [45, 52, 55], [[0, 62], [6, 61], [10, 64]]],

    [38, [45, 53, 60], [[0, 69], [3, 72], [5.6, 73.55], [6, 74], [10, 76]]],
    [34, [46, 53, 62], [[0, 77], [5, 76], [6, 74], [10, 72]]],
    [31, [46, 53, 62], [[1, 70], [5, 69], [8, 67]]],
    [33, [45, 52, 55], [[0, 64], [4, 67], [6, 69]]],
    [34, [46, 53, 62], [[0, 74], [5.55, 75.55], [6, 74], [8, 72], [10, 70]]],
    [33, [48, 53, 60], [[0, 69], [4, 65], [8, 60]]],
    [31, [43, 52, 60], [[1, 64], [6, 67], [9, 69]]],
    [36, [43, 53, 58], [[0, 67], [6, 64]]],

    [41, [48, 57, 64], [[0, 72], [4, 77], [8, 79]]],
    [40, [48, 55, 60], [[0, 79], [5, 77], [8, 76]]],
    [38, [45, 53, 60], [[0, 74], [4, 77], [6, 81], [10, 79]]],
    [36, [45, 52, 60], [[0, 76], [6, 72], [9, 69]]],
    [34, [46, 53, 62], [[0, 70], [3, 72], [6, 74], [10, 77]]],
    [33, [48, 53, 60], [[0, 76], [5.6, 75.55], [6, 74], [9, 72]]],
    [31, [46, 53, 62], [[0, 69], [4, 70], [6, 67], [9, 65]]],
    [36, [43, 52, 58], [[0, 64], [4, 62], [6, 60]]],

    [38, [45, 53, 60], [[1, 69], [5, 72], [8, 74]]],
    [34, [46, 53, 62], [[0, 77], [6, 74], [10, 72]]],
    [33, [48, 53, 60], [[0, 69], [5, 67], [8, 65]]],
    [36, [43, 52, 60], [[1, 64], [5, 67], [8, 72]]],
    [31, [46, 53, 62], [[0, 70], [5, 69], [8, 67]]],
    [34, [46, 53, 62], [[0, 65], [6, 62]]],
    [33, [45, 52, 55], [[0, 64], [5, 65], [7, 64], [10, 62]]],
    [33, [45, 52, 61], [[0, 61], [5, 57]]]
  ];
  const answers = {
    1: [[0, 77], [4, 79], [6, 77], [8, 74]],
    2: [[0, 72], [7, 69]],
    5: [[0, 69], [3, 72], [6, 69], [9, 65]],
    9: [[0, 77], [4, 74], [7, 70], [10, 69]],
    11: [[0, 69], [6, 67], [9, 64]],
    17: [[0, 76], [5, 72], [9, 76]],
    18: [[0, 77], [6, 74], [10, 72]],
    22: [[0, 70], [3, 69], [6, 67]],
    25: [[1, 74], [6, 70], [9, 69]],
    29: [[0, 65], [4, 62], [8, 58]]
  };
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const twoPi = 2 * Math.PI;
  let seed = 12047;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  let ctx, piano, strings, bow, master, mix;
  const bank = new Map();
  let active = false, duck = false, level = .78, epoch = 0;
  let timer, sleep, nextBar = 0, bar = 0;
  const hidden = () => document.visibilityState === 'hidden';

  // Two slightly mismatched strings per key, with the upper partials starting
  // brighter, stretching in pitch and dying away earlier than the soundboard.
  function sample(key) {
    if (bank.has(key)) return bank.get(key);
    const sr = 24000, fundamental = hz(key);
    const length = Math.floor(sr * (6.1 - (key - 33) * .059));
    const buffer = ctx.createBuffer(1, length, sr);
    const data = buffer.getChannelData(0);
    const stretch = .00009 + .000006 * Math.abs(key - 51);
    const harmonics = [1, .52, .23, .105, .055, .029, .017, .011, .005];
    harmonics.forEach((value, i) => {
      const n = i + 1, freq = fundamental * n * Math.sqrt(1 + stretch * (n * n - 1));
      if (freq > 8400) return;
      const amp = value * (i === 0 && key < 42 ? .77 : 1);
      const tau = (1.45 - (key - 33) * .015) / (1 + .26 * i + .042 * i * i);
      for (const [cents, share, resonance] of [[-.65, .56, .76], [1.05, .44, 1.33]]) {
        const step = twoPi * freq * 2 ** (cents / 1200) / sr;
        const loss = Math.exp(-1 / (sr * tau * resonance));
        const a = 2 * Math.cos(step) * loss, b = loss * loss;
        const phase = n * n * .21 + (random() - .5) * .09;
        let x = Math.sin(phase - step) * share * amp;
        let y = Math.sin(phase) * share * amp;
        for (let j = 0, end = Math.min(length, 8 * tau * resonance * sr); j < end; j++) {
          const s = a * y - b * x;
          data[j] += s;
          x = y; y = s;
        }
      }
    });
    let felt = 0;
    for (let i = 0; i < length; i++) {
      if (i < 3000) {
        felt = .72 * felt + .28 * (2 * random() - 1);
        data[i] += .095 * felt * Math.exp(-i / 550);
      }
      const attack = Math.min(1, i / 230), tail = Math.min(1, (length - 1 - i) / 6400);
      data[i] *= .61 * attack * (2 - attack) * tail * tail;
    }
    bank.set(key, buffer);
    return buffer;
  }

  // Early stereo wall reflections and a diffuse, gently darkening tail.
  function room() {
    const sr = ctx.sampleRate, size = Math.floor(2.85 * sr);
    const impulse = ctx.createBuffer(2, size, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      let low = 0;
      for (let i = Math.floor(.031 * sr); i < size; i++) {
        const t = i / sr;
        low += (2 * random() - 1 - low) * (.36 / (1 + t));
        d[i] = low * .026 * Math.sqrt(48000 / sr) * Math.min(1, (t - .031) * 18) * Math.exp(-2.85 * t);
      }
      [.021, .034, .051, .067, .092].forEach((time, j) => {
        d[Math.round((time + .004 * random()) * sr)] += (j % 2 ? -.38 : .38) / (1 + j * .58);
      });
    }
    return impulse;
  }

  function bus(destination, gain) {
    const node = ctx.createGain();
    node.gain.value = gain;
    node.connect(destination);
    return node;
  }
  function pan(destination, pos) {
    if (!ctx.createStereoPanner) return destination;
    const node = ctx.createStereoPanner();
    node.pan.value = pos;
    node.connect(destination);
    return node;
  }
  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio();
    master = bus(ctx.destination, 0);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 42; hp.Q.value = .58;
    hp.connect(master);
    mix = bus(hp, .83);
    piano = bus(mix, 1);
    strings = bus(mix, 1);
    const reverb = ctx.createConvolver();
    reverb.normalize = false;
    reverb.buffer = room();
    const cut = ctx.createBiquadFilter();
    cut.type = 'highpass'; cut.frequency.value = 175;
    cut.connect(mix); reverb.connect(cut);
    piano.connect(bus(reverb, .29));
    strings.connect(bus(reverb, .37));
    bow = ctx.createPeriodicWave(
      new Float32Array([0, 0, .14, -.09, .033, 0, .013, -.004]),
      new Float32Array([0, 1, .32, .149, .061, .037, .012, .009])
    );
    nextBar = 0; bar = 0;
    bank.clear();
  }

  function strike(key, at, duration, intensity) {
    const base = 33 + 6 * Math.round((key - 33) / 6);
    const source = ctx.createBufferSource();
    source.buffer = sample(base);
    source.playbackRate.value = 2 ** ((key - base + (random() - .5) * .014) / 12);
    const amp = bus(pan(piano, (key - 54) * .011 + (random() - .5) * .06), 0);
    const v = intensity * (.93 + .14 * random());
    amp.gain.setValueAtTime(v, at);
    amp.gain.setValueAtTime(v, at + duration);
    amp.gain.exponentialRampToValueAtTime(.00001, at + duration + .82);
    source.connect(amp);
    source.start(at);
    source.stop(at + duration + .85);
  }

  function sustain(key, at, length, intensity, position) {
    for (const side of [-1, 1]) {
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(bow);
      osc.frequency.value = hz(key);
      const cents = side * (1.9 + random() * 2.6);
      osc.detune.setValueAtTime(cents, at);
      osc.detune.linearRampToValueAtTime(cents * .58, at + length * .5);
      osc.detune.linearRampToValueAtTime(cents * 1.21, at + length + .5);
      const amp = bus(pan(strings, .43 * side + position), 0);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(intensity * .48, at + .74 + random() * .28);
      amp.gain.linearRampToValueAtTime(intensity * .34, at + length - .26);
      amp.gain.exponentialRampToValueAtTime(.00001, at + length + 1.58);
      osc.connect(amp);
      osc.start(at);
      osc.stop(at + length + 1.61);
    }
  }

  function playBar(number, at) {
    const i = number % score.length, turn = Math.floor(number / score.length);
    const [bass, harmony, melody] = score[i];
    const notes = turn % 2 && answers[i] ? answers[i] : melody;
    const wave = [.83, .91, .99, .78][Math.floor(i / 8)];
    const breath = [1, 1.008, .994, 1.026, .996, 1, 1.012, 1.062][i % 8];
    const duration = 2.40 * breath + (random() - .5) * .035 + (i === 31 ? .22 : 0);
    const tick = duration / 12;
    const human = () => (random() - .5) * .029;
    strike(bass, at, duration * .9, .117 * wave);
    if (i % 8 !== 7) {
      strike(harmony[0], at + tick * (i % 3 ? 2 : 2.9) + human(), duration * .73, .072 * wave);
      strike(harmony[1], at + tick * (i % 2 ? 7 : 6) + human(), duration * .4, .065 * wave);
    }
    harmony.forEach((key, j) => {
      if (j === 2 && (i === 0 || i === 31)) return;
      sustain(key, at + .06 * j, duration, (.027 - .003 * j) * wave, (j - 1) * .18);
    });
    notes.forEach(([keyTime, key], j) => {
      const gap = (notes[j + 1]?.[0] ?? 13.5) - keyTime;
      const grace = gap < 1;
      const time = at + .026 + tick * keyTime + human();
      const hold = grace ? .081 : Math.min(1.95, tick * gap + .25);
      const v = (grace ? .075 : j === 0 ? .164 : .139) * wave;
      strike(key, time, hold, v);
      if (i >= 16 && i < 23 && j === 0 && turn % 3 !== 2)
        strike(key - 12, time + .037, hold, .058);
    });
    return duration;
  }

  function schedule() {
    if (!active || hidden() || ctx.state !== 'running') return;
    if (nextBar < ctx.currentTime + .013) nextBar = ctx.currentTime + .066;
    while (nextBar < ctx.currentTime + .52) nextBar += playBar(bar++, nextBar);
  }
  function emit() {
    window.dispatchEvent(new CustomEvent('music-state', {detail: {on: active}}));
  }
  function fade(tau) {
    if (!master || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(active && !hidden() ? level * (duck ? .048 : 1) : 0, now, tau);
  }
  function pause() {
    ++epoch;
    clearInterval(timer); clearTimeout(sleep);
    fade(.044);
    if (ctx && ctx.state !== 'closed') {
      sleep = setTimeout(() => {
        if ((!active || hidden()) && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 275);
    }
  }
  function disable() {
    active = false;
    pause(); emit();
    return false;
  }
  async function wake() {
    const id = ++epoch;
    clearInterval(timer); clearTimeout(sleep);
    try {
      if (!ctx || ctx.state === 'closed') prepare();
      if (ctx.state !== 'running') await ctx.resume();
      if (id !== epoch) return active;
      if (hidden()) { pause(); return active; }
      if (ctx.state !== 'running') return disable();
      fade(.083);
      schedule();
      timer = setInterval(schedule, 190);
      return true;
    } catch {
      if (id === epoch) return disable();
      return active;
    }
  }
  function toggle() {
    if (active) return disable();
    active = true;
    emit();
    if (!hidden()) wake();
    return active;
  }
  function volume(value) {
    if (Number.isFinite(value)) {
      level = Math.min(1, Math.max(0, value));
      fade(.055);
    }
    return level;
  }
  function visibility() {
    if (active) hidden() ? pause() : wake();
  }
  window.addEventListener('echo-start', () => { duck = true; fade(.026); });
  window.addEventListener('echo-end', () => { duck = false; fade(.36); });
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', visibility);
  window.YMusic = Object.freeze({toggle, volume, get on() { return active; }});
})();
