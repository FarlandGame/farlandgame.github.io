/* Farland / THE WATCHER — an original procedural score and foley library.
 * Nothing is downloaded or recorded. Audio is created only after setEnabled(true).
 * Music and effects have separate buses: a stopped score cannot leak into a cut.
 */
(() => {
  'use strict';
  const Engine = window.AudioContext || window.webkitAudioContext;
  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  window.createFarlandRedAudio = function createFarlandRedAudio() {
    let context, master, musicBus, effectBus, reverb, effectReverb, dry, wet, effectWet, limiter, noiseBuffer;
    let enabled = false, disposed = false, paused = false, mood = 'off', volume = .7;
    let timer = 0, beat = 0, nextBeat = 0, generation = 0, stopTimer = 0;
    let scorePlaying = false, randomSeed = 929319;
    const voices = new Set();
    const random = () => ((randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0) / 4294967296);
    function create() {
      if (context || !Engine || disposed) return Boolean(context);
      try {
        context = new Engine({latencyHint:'interactive'});
        master = context.createGain(); master.gain.value = 0;
        musicBus = context.createGain(); musicBus.gain.value = .7;
        effectBus = context.createGain(); effectBus.gain.value = .8;
        dry = context.createGain(); dry.gain.value = .88;
        wet = context.createGain(); wet.gain.value = .20;
        reverb = context.createConvolver(); effectReverb = context.createConvolver();
        effectWet = context.createGain(); effectWet.gain.value = .17;
        const impulse = context.createBuffer(2, Math.floor(context.sampleRate * 2.4), context.sampleRate);
        for (let channel = 0; channel < 2; channel++) {
          const data = impulse.getChannelData(channel);
          let smoothed = 0;
          for (let i = 0; i < data.length; i++) {
            const p = i / data.length;
            smoothed += .33 * (random() * 2 - 1 - smoothed);
            data[i] = smoothed * (1 - p) ** 3.8 * (i < context.sampleRate * .024 ? 0 : .72);
          }
        }
        reverb.buffer = impulse; effectReverb.buffer = impulse;
        musicBus.connect(dry); effectBus.connect(dry);
        musicBus.connect(reverb); effectBus.connect(effectReverb);
        dry.connect(master); reverb.connect(wet).connect(master); effectReverb.connect(effectWet).connect(master);
        limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -16; limiter.knee.value = 14; limiter.ratio.value = 8;
        limiter.attack.value = .003; limiter.release.value = .25;
        master.connect(limiter).connect(context.destination);
        noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
        return true;
      } catch {
        context?.close().catch(() => {}); context = null;
        return false;
      }
    }
    function voice(source, envelope, nodes, at, duration, isMusic, pan = 0) {
      const panner = context.createStereoPanner?.();
      if (panner) { panner.pan.value = clamp(pan, -1, 1); envelope.connect(panner).connect(isMusic ? musicBus : effectBus); }
      else envelope.connect(isMusic ? musicBus : effectBus);
      const record = {source, envelope, nodes:[...nodes, envelope, ...(panner ? [panner] : [])], isMusic};
      voices.add(record);
      source.onended = () => {
        voices.delete(record);
        for (const node of record.nodes) { try { node.disconnect(); } catch {} }
        try { source.disconnect(); } catch {}
      };
      source.start(at);
      source.stop(at + duration + .035);
    }
    function envelope(at, duration, gain, attack = .015, release = .2) {
      const result = context.createGain(), param = result.gain;
      const a = Math.min(attack, duration * .44), r = Math.min(release, duration * .5);
      param.setValueAtTime(.00001, at);
      param.exponentialRampToValueAtTime(Math.max(.00002, gain), at + a);
      param.setValueAtTime(Math.max(.00002, gain), at + Math.max(a, duration - r));
      param.exponentialRampToValueAtTime(.00001, at + duration);
      return result;
    }
    function oscillator(at, frequency, duration, gain, options = {}) {
      if (!context || disposed) return;
      const {type = 'sine', end = frequency, attack = .015, release = duration * .78, music = false, pan = 0, detune = 0, filter = 0} = options;
      const source = context.createOscillator(), env = envelope(at, duration, gain, attack, release), nodes = [];
      source.type = type; source.detune.value = detune;
      source.frequency.setValueAtTime(Math.max(19, frequency), at);
      source.frequency.exponentialRampToValueAtTime(Math.max(19, end), at + duration);
      if (filter) {
        const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = filter; low.Q.value = .45;
        source.connect(low).connect(env); nodes.push(low);
      } else source.connect(env);
      voice(source, env, nodes, at, duration, music, pan);
    }
    function air(at, duration, gain, from, to = from, options = {}) {
      if (!context || disposed) return;
      const {type = 'bandpass', q = .8, attack = .02, release = duration * .7, music = false, pan = 0} = options;
      const source = context.createBufferSource(), filter = context.createBiquadFilter(), env = envelope(at, duration, gain, attack, release);
      source.buffer = noiseBuffer; source.loop = true;
      filter.type = type; filter.Q.value = q;
      filter.frequency.setValueAtTime(clamp(from, 25, 16000), at);
      filter.frequency.exponentialRampToValueAtTime(clamp(to, 25, 16000), at + duration);
      source.connect(filter).connect(env);
      voice(source, env, [filter], at, duration, music, pan);
    }
    function piano(at, note, gain, pan = 0, duration = 2.8, music = true) {
      const frequency = midi(note);
      oscillator(at, frequency, duration, gain, {music, pan, attack:.004, release:duration - .025, type:'sine'});
      oscillator(at + .003, frequency * 2.006, duration * .59, gain * .22, {music, pan:-pan * .4, attack:.002, release:duration, type:'sine'});
      oscillator(at + .004, frequency * 3.985, duration * .30, gain * .055, {music, pan, attack:.002, release:duration, type:'sine'});
      air(at, .055, gain * .11, 900, 420, {music, pan, attack:.002, type:'lowpass'});
    }
    function heartbeat(at, gain = .14, music = true) {
      oscillator(at, 73, .26, gain, {end:34, attack:.006, music});
      oscillator(at + .22, 61, .22, gain * .64, {end:30, attack:.004, music});
      air(at + .005, .17, gain * .55, 180, 65, {music, type:'lowpass', attack:.008});
      air(at + .225, .13, gain * .34, 150, 55, {music, type:'lowpass', attack:.004});
    }
    function bow(at, note, duration, gain, pan) {
      const f = midi(note);
      oscillator(at, f, duration, gain, {music:true, type:'sawtooth', filter:640, detune:-4, attack:.8, release:1.9, pan});
      oscillator(at + .04, f, duration - .04, gain * .7, {music:true, type:'triangle', detune:6.5, attack:1.1, release:1.8, pan:-pan});
      air(at + .08, duration - .08, gain * .24, 710, 960, {music:true, q:2.4, attack:1.2, release:1.2, pan});
    }
    function compose(at, index, seconds) {
      const bar = Math.floor(index / 4), position = index % 4, intense = mood === 'eye', isVictory = mood === 'victory';
      const bass = [26,26,25,29][bar % 4]; // D / C-sharp / F: a restrained, unsettled pedal.
      if (position === 0) {
        bow(at, bass + 24, seconds * 7.8, intense ? .018 : .015, -.34);
        if (bar % 2 === 0) bow(at + .19, bass + (isVictory ? 31 : 37), seconds * 7.1, .007, .42);
        oscillator(at, midi(bass), seconds * 3.8, intense ? .068 : .055, {music:true, attack:.3, release:.9});
        air(at, seconds * 3.75, .014, intense ? 610 : 380, 240, {music:true, attack:.8, release:1.3, type:'lowpass', pan:bar % 2 ? .4 : -.4});
      }
      if (!isVictory && (position === 0 || (intense && position === 2))) heartbeat(at + .025, intense ? .12 : .095, true);
      const motif = isVictory ? [62,null,69,65,74,null,69,null] : [62,null,null,63,57,null,60,null,62,null,null,53,61,null,57,null];
      const note = motif[index % motif.length];
      if (note !== null && note !== undefined) piano(at + .08, note, intense ? .038 : .033, index % 3 === 0 ? -.38 : .32, seconds * 3.1);
      if (!isVictory && index % 16 === 11) piano(at + seconds * .71, 86, .007, -.56, 3.3);
    }
    function canPlay() { return !disposed && enabled && !paused && !document.hidden && context?.state === 'running'; }
    function clock() {
      if (!canPlay() || mood === 'off') { stopClock(); return; }
      const seconds = 60 / (mood === 'eye' ? 78 : mood === 'victory' ? 61 : 64);
      while (nextBeat < context.currentTime + .45) {
        if (nextBeat < context.currentTime) nextBeat = context.currentTime + .025;
        compose(nextBeat, beat++, seconds); nextBeat += seconds;
      }
      timer = window.setTimeout(clock, 170);
    }
    function stopClock() { if (timer) { clearTimeout(timer); timer = 0; } scorePlaying = false; }
    function stopVoices(musicOnly = false) {
      if (!context) return;
      const at = context.currentTime;
      for (const record of [...voices]) {
        if (musicOnly && !record.isMusic) continue;
        try {
          record.envelope.gain.cancelScheduledValues(at);
          record.envelope.gain.setTargetAtTime(.00001, at, .009);
          record.source.stop(at + .045);
        } catch {}
      }
    }
    function startMusic() {
      if (!canPlay() || mood === 'off' || timer || scorePlaying) return;
      musicBus.gain.cancelScheduledValues(context.currentTime);
      musicBus.gain.setTargetAtTime(.7, context.currentTime, .14);
      wet.gain.setTargetAtTime(.20, context.currentTime, .14);
      scorePlaying = true; beat = 0; nextBeat = context.currentTime + .045; clock();
    }
    function setMood(value) {
      if (disposed) return;
      const next = ['selection','eye','victory','off'].includes(value) ? value : 'off';
      if (mood === next) { startMusic(); return; }
      mood = next;
      stopClock(); stopVoices(true);
      // Disconnecting the music send immediately also cuts its reverberant tail.
      if (musicBus && next === 'off') {
        musicBus.gain.cancelScheduledValues(context.currentTime);
        musicBus.gain.setTargetAtTime(0, context.currentTime, .008);
        wet.gain.setTargetAtTime(0, context.currentTime, .008);
      }
      startMusic();
    }
    async function setEnabled(value) {
      if (disposed) return false;
      enabled = Boolean(value);
      const ticket = ++generation;
      clearTimeout(stopTimer);
      if (!enabled) {
        stopClock(); stopVoices();
        if (context) {
          master.gain.setTargetAtTime(0, context.currentTime, .018);
          stopTimer = window.setTimeout(() => { if (!enabled && !disposed) context?.suspend().catch(() => {}); }, 90);
        }
        return false;
      }
      if (disposed || paused || document.hidden || !create()) return false;
      try {
        await context.resume();
        if (disposed || ticket !== generation || !enabled || paused || document.hidden) return false;
        master.gain.setTargetAtTime(volume * .67, context.currentTime, .08);
        startMusic(); return context.state === 'running';
      } catch { return false; }
    }
    function setVolume(value) {
      volume = clamp(Number.isFinite(value) ? value : .7);
      if (context && !disposed) master.gain.setTargetAtTime(enabled && !paused ? volume * .67 : 0, context.currentTime, .035);
    }
    function cue(kind) {
      if (!canPlay()) return;
      const at = context.currentTime + .012;
      if (kind === 'select') {
        oscillator(at, 111, .77, .23, {end:37, attack:.006});
        piano(at + .045, 50, .09, -.15, 2.1, false);
        air(at, .54, .12, 1600, 130, {attack:.02, type:'lowpass'});
      } else if (kind === 'slash') {
        air(at, .27, .20, 320, 4200, {attack:.10, q:.6, pan:-.66});
        air(at + .12, .23, .16, 6200, 1400, {attack:.003, q:.9, pan:.66});
        oscillator(at + .16, 1250, .30, .024, {end:630, attack:.002, type:'triangle', pan:.3});
      } else if (kind === 'confirm') {
        heartbeat(at, .21, false);
        oscillator(at, 123, .66, .05, {end:48, attack:.006, type:'triangle'});
        air(at, .42, .15, 520, 80, {attack:.004, type:'lowpass'});
      } else if (kind === 'shatter') {
        oscillator(at, 117, .67, .30, {end:28, attack:.003});
        air(at, .28, .34, 6500, 590, {attack:.002, type:'highpass'});
        air(at + .018, .77, .21, 1900, 120, {attack:.006, type:'lowpass'});
        for (let i = 0; i < 13; i++) {
          const delay = .04 + i * .038, pan = Math.sin(i * 2.4) * .8;
          air(at + delay, .075 + i % 3 * .024, .065 * Math.exp(-i * .06), 4800 - i * 120, 640, {attack:.002, q:2, pan});
          oscillator(at + delay, 1800 + i * 197, .13, .008, {end:820 + i * 41, attack:.002, type:'triangle', pan});
        }
      } else if (kind === 'split') {
        air(at, .82, .22, 2400, 80, {attack:.025, type:'lowpass'});
        oscillator(at, 84, 1.15, .22, {end:26, attack:.007});
        air(at + .12, .45, .11, 4800, 280, {attack:.005, q:1.2, pan:.65});
      } else if (kind === 'correct') {
        piano(at, 62, .065, -.12, .7, false);
        piano(at + .08, 69, .045, .12, .8, false);
        air(at, .09, .11, 1600, 250, {attack:.002, q:2.1});
      } else if (kind === 'wrong') {
        oscillator(at, 104, .32, .13, {end:49, type:'triangle', filter:570, attack:.004});
        oscillator(at + .014, 110, .29, .065, {end:51, type:'sine', attack:.006});
        air(at, .19, .10, 760, 150, {attack:.003, type:'lowpass'});
      } else if (kind === 'unlock') {
        air(at, .11, .13, 4200, 800, {attack:.002, q:2.4});
        oscillator(at + .02, 240, .34, .075, {end:79, type:'triangle', attack:.002});
        [50,57,62,69].forEach((note, i) => piano(at + .09 + i * .13, note, .062, (i - 1.5) * .2, 1.9, false));
      } else if (kind === 'blink') {
        air(at, .18, .018, 250, 80, {attack:.03, type:'lowpass'});
      }
    }
    function suspend() {
      if (disposed) return;
      paused = true; generation++; stopClock(); stopVoices();
      if (context) { master.gain.setValueAtTime(0, context.currentTime); context.suspend().catch(() => {}); }
    }
    async function resume() {
      if (disposed) return false;
      paused = false;
      if (!enabled || !context || document.hidden) return false;
      const ticket = ++generation;
      try {
        await context.resume();
        if (disposed || ticket !== generation || !enabled || paused || document.hidden) return false;
        master.gain.setTargetAtTime(volume * .67, context.currentTime, .08); startMusic(); return true;
      } catch { return false; }
    }
    function destroy() {
      if (disposed) return;
      disposed = true; enabled = false; paused = true; mood = 'off'; generation++; clearTimeout(stopTimer); stopClock(); stopVoices();
      for (const record of [...voices]) {
        try { record.source.stop(); record.source.disconnect(); } catch {}
        for (const node of record.nodes) { try { node.disconnect(); } catch {} }
      }
      voices.clear();
      window.removeEventListener('pagehide', suspend);
      context?.close().catch(() => {});
    }
    window.addEventListener('pagehide', suspend);
    return {setEnabled, setMood, setVolume, cue, suspend, resume, destroy,
      state:() => ({enabled, mood, paused, disposed, playing:scorePlaying && canPlay(), contextState:context?.state || 'uninitialized', voices:voices.size, volume})};
  };
})();
