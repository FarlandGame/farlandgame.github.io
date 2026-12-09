/* Farland / FROZEN ARCHIVE.
   An original glass-and-air score synthesized on the visitor's device.
   No recordings, external requests or microphone access are used. */
(() => {
  'use strict';
  const Engine = window.AudioContext || window.webkitAudioContext;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const midi = note => 440 * 2 ** ((note - 69) / 12);
  const moods = new Set(['selection', 'transit', 'archive', 'awakening', 'site', 'off']);
  window.createFarlandBlueAudio = function createFarlandBlueAudio() {
    let context, master, music, effects, dry, room, wet, limiter, impulse, noise;
    let enabled = false, disposed = false, paused = false, mood = 'off', volume = .7;
    let timer = 0, generation = 0, bar = 0, nextBar = 0, nextPulse = 0;
    let charge = 0, holding = false, lastHover = -100, lastChargeCue = -100;
    const voices = new Set();
    const playedCues = Object.create(null);
    let seed = 193465;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const canPlay = () => enabled && !disposed && !paused && !document.hidden && context?.state === 'running';

    function create() {
      if (context || disposed || !Engine) return Boolean(context);
      try {
        context = new Engine({latencyHint:'interactive'});
        master = context.createGain(); master.gain.value = 0;
        music = context.createGain(); music.gain.value = .78;
        effects = context.createGain(); effects.gain.value = .84;
        dry = context.createGain(); dry.gain.value = .83;
        wet = context.createGain(); wet.gain.value = .32;
        room = context.createConvolver();
        impulse = context.createBuffer(2, Math.floor(context.sampleRate * 2.85), context.sampleRate);
        for (let channel = 0; channel < 2; channel++) {
          const data = impulse.getChannelData(channel); let smooth = 0;
          for (let i = 0; i < data.length; i++) {
            smooth += .23 * (random() * 2 - 1 - smooth);
            const age = i / context.sampleRate;
            const early = age < .035 ? 0 : 1;
            data[i] = smooth * (1 - i / data.length) ** 2.8 * early * .75;
          }
        }
        room.buffer = impulse;
        music.connect(dry); effects.connect(dry);
        music.connect(room); effects.connect(room);
        dry.connect(master); room.connect(wet).connect(master);
        limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -17; limiter.knee.value = 17; limiter.ratio.value = 5;
        limiter.attack.value = .008; limiter.release.value = .33;
        master.connect(limiter).connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
        return true;
      } catch (_) {
        context?.close().catch(() => {}); context = null;
        return false;
      }
    }
    function envelope(at, duration, gain, attack = .015, release = duration * .7) {
      const node = context.createGain(), p = node.gain;
      const a = Math.min(attack, duration * .45), r = Math.min(release, duration - a);
      p.setValueAtTime(.00001, at);
      p.exponentialRampToValueAtTime(Math.max(.00002, gain), at + a);
      p.setValueAtTime(Math.max(.00002, gain), at + Math.max(a, duration - r));
      p.exponentialRampToValueAtTime(.00001, at + duration);
      return node;
    }
    function route(source, env, nodes, at, duration, group, pan = 0) {
      const panner = context.createStereoPanner?.();
      const bus = group === 'effect' ? effects : music;
      if (panner) { panner.pan.value = clamp(pan, -1, 1); env.connect(panner).connect(bus); }
      else env.connect(bus);
      const record = {source, env, nodes:[...nodes, env, ...(panner ? [panner] : [])], group};
      voices.add(record);
      source.onended = () => {
        voices.delete(record);
        try { source.disconnect(); } catch (_) {}
        for (const n of record.nodes) { try { n.disconnect(); } catch (_) {} }
      };
      source.start(at); source.stop(at + duration + .035);
    }
    function tone(at, note, duration, gain, {type = 'sine', group = 'music', pan = 0, attack = .012,
      release = duration * .77, detune = 0, ratio = 1, endRatio = ratio, filter = 0} = {}) {
      if (disposed || !context || voices.size > 96) return;
      const osc = context.createOscillator(), env = envelope(at, duration, gain, attack, release), nodes = [];
      osc.type = type; osc.detune.value = detune;
      const hz = midi(note);
      osc.frequency.setValueAtTime(hz * ratio, at);
      osc.frequency.exponentialRampToValueAtTime(hz * endRatio, at + duration);
      if (filter) {
        const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = filter; low.Q.value = .55;
        osc.connect(low).connect(env); nodes.push(low);
      } else osc.connect(env);
      route(osc, env, nodes, at, duration, group, pan);
    }
    function air(at, duration, gain, from, to, {attack = .2, pan = 0, group = 'effect', type = 'bandpass', q = .55} = {}) {
      if (disposed || !context || voices.size > 96) return;
      const source = context.createBufferSource(), filter = context.createBiquadFilter();
      const env = envelope(at, duration, gain, attack, duration * .62);
      source.buffer = noise; source.loop = true;
      filter.type = type; filter.Q.value = q;
      filter.frequency.setValueAtTime(from, at); filter.frequency.exponentialRampToValueAtTime(to, at + duration);
      source.connect(filter).connect(env); route(source, env, [filter], at, duration, group, pan);
    }
    function glass(at, note, gain = .045, pan = 0, duration = 2.7, group = 'music') {
      tone(at, note, duration, gain, {group, pan, attack:.006, release:duration - .035});
      tone(at + .003, note, duration * .6, gain * .18, {group, pan:-pan * .4, ratio:2.003, attack:.004, release:duration});
      tone(at + .005, note, duration * .33, gain * .047, {group, pan, ratio:3.98, attack:.002, release:duration});
    }
    function pad(at, notes, gain, duration, brightness = 820) {
      notes.forEach((note, i) => {
        tone(at + i * .027, note, duration, gain, {attack:1.55, release:2.6, pan:(i - 1.5) * .28, type:'triangle', filter:brightness, detune:i % 2 ? 3 : -3});
        tone(at + .11 + i * .019, note, duration * .96, gain * .29, {attack:1.7, release:2.5, pan:(1.5 - i) * .26, detune:i % 2 ? -4 : 4});
      });
    }
    function stopVoices(group = null, fade = .035) {
      if (!context) return;
      const now = context.currentTime;
      for (const record of voices) {
        if (group && record.group !== group) continue;
        try {
          record.env.gain.cancelScheduledValues(now);
          record.env.gain.setTargetAtTime(.00001, now, Math.max(.002, fade / 3));
          record.source.stop(now + fade + .012);
        } catch (_) {}
      }
    }
    function clearClock() { if (timer) { clearTimeout(timer); timer = 0; } }
    function playBar(at) {
      // A restrained D-minor/add9 phrase. It opens into F-major colour when awake.
      const chords = [[38,57,62,64],[41,57,60,64],[43,55,62,69],[34,53,60,62]];
      const bright = mood === 'awakening' || mood === 'site';
      const notes = bright ? chords[bar % chords.length] : [38,50,57,64];
      const dormant = mood === 'archive', transit = mood === 'transit';
      const duration = dormant ? 7.8 : 6.6;
      pad(at, notes, dormant ? .011 : transit ? .020 : bright ? .017 : .014, duration, bright ? 1050 : 620);
      tone(at + .06, notes[0] - 12, duration, dormant ? .017 : .026, {attack:.8, release:2.5, filter:250});
      if (dormant) {
        if (bar % 2 === 0) glass(at + 1.7, 81, .013, -.42, 3.8);
      } else if (mood === 'selection') {
        glass(at + .45, 74, .029, -.40, 3.4);
        glass(at + 2.25, 81, .018, .43, 3.5);
      } else if (transit) {
        air(at + .1, 3.6, .033, 470, 1600, {attack:1.6, group:'music', pan:-.1});
        glass(at + 1.5, 76, .027, .4, 3.0);
      } else {
        const motif = bar % 2 ? [76,74,69,72] : [74,76,81,79];
        motif.forEach((note, i) => glass(at + .35 + i * 1.12, note, mood === 'site' ? .022 : .034,
          Math.sin(i * 1.6 + bar) * .43, 2.7));
        if (mood === 'awakening') air(at, 3.9, .026, 250, 1400, {attack:1.8, group:'music'});
      }
      bar++;
      nextBar = at + (dormant ? 6.1 : 5.2);
    }
    function clock() {
      clearClock();
      if (!canPlay() || mood === 'off') return;
      const now = context.currentTime;
      if (nextBar < now - .2) nextBar = now + .045;
      if (nextBar < now + .22) playBar(nextBar);
      if (holding) {
        if (nextPulse < now - .1) nextPulse = now + .035;
        if (nextPulse < now + .15) {
          const at = nextPulse, gain = .021 + charge * .026;
          tone(at, 38, .32, gain, {group:'charge', attack:.025, release:.25});
          tone(at + .025, 62, .39, gain * .35, {group:'charge', attack:.016, release:.35, pan:Math.sin(charge * Math.PI) * .2});
          nextPulse = at + .72 - charge * .25;
        }
      }
      timer = setTimeout(clock, 120);
    }
    function startClock() {
      if (!canPlay() || mood === 'off' || timer) return;
      nextBar = Math.max(context.currentTime + .045, nextBar);
      clock();
    }
    function silence() {
      clearClock(); nextBar = 0; nextPulse = 0;
      if (context) {
        master.gain.cancelScheduledValues(context.currentTime); master.gain.setValueAtTime(0, context.currentTime);
        for (const record of voices) {
          try { record.source.stop(); record.source.disconnect(); } catch (_) {}
          for (const node of record.nodes) { try { node.disconnect(); } catch (_) {} }
        }
        voices.clear();
        // Clear the reverberation memory as well, so an old chord cannot return
        // when sound is enabled again after a theme switch or a hidden tab.
        try { room.buffer = null; room.buffer = impulse; } catch (_) {}
        context.suspend().catch(() => {});
      }
    }
    async function unlock() {
      if (disposed || paused || document.hidden || !create()) return false;
      const ticket = generation;
      try {
        await context.resume();
        if (disposed || paused || document.hidden || ticket !== generation) return false;
        if (enabled) {
          master.gain.cancelScheduledValues(context.currentTime);
          master.gain.setTargetAtTime(volume * .66, context.currentTime, .14);
          startClock();
        }
        return context.state === 'running';
      } catch (_) { return false; }
    }
    async function setEnabled(value) {
      if (disposed) return false;
      const next = Boolean(value);
      if (next !== enabled) generation++;
      enabled = next;
      if (!enabled) { silence(); return false; }
      return unlock();
    }
    function setMood(value) {
      if (disposed || !moods.has(value) || mood === value) return;
      mood = value; clearClock(); stopVoices('music', .32); stopVoices('charge', .08);
      holding = false; charge = 0; bar = 0; nextBar = context ? context.currentTime + .055 : 0; nextPulse = 0;
      if (mood !== 'off') startClock();
    }
    function setCharge(value, isHolding = false) {
      if (disposed) return;
      charge = clamp(Number(value) || 0);
      const next = Boolean(isHolding) && mood === 'archive';
      if (holding && !next) stopVoices('charge', .09);
      if (!holding && next) nextPulse = context ? context.currentTime + .025 : 0;
      holding = next;
      if (holding) startClock();
    }
    function cue(name) {
      if (!canPlay()) return;
      const now = context.currentTime, at = now + .012;
      if (name === 'hover' && now - lastHover < .4) return;
      if (name === 'hover') lastHover = now;
      if ((name === 'chargeStart' || name === 'chargeStop') && now - lastChargeCue < .12) return;
      if (name === 'chargeStart' || name === 'chargeStop') lastChargeCue = now;
      playedCues[name] = (playedCues[name] || 0) + 1;
      if (name === 'select') {
        glass(at, 62, .115, -.13, 3.7, 'effect'); glass(at + .06, 81, .045, .28, 3.2, 'effect');
        tone(at, 38, .8, .10, {group:'effect', attack:.02, release:.7});
        air(at, .85, .038, 2100, 360, {attack:.035, pan:.12});
      } else if (name === 'enter') {
        glass(at, 69, .065, -.4, 3.2, 'effect'); glass(at + .22, 76, .045, .4, 3.5, 'effect');
        air(at, 2.4, .078, 180, 2300, {attack:1.1});
        tone(at, 26, 2.4, .061, {group:'effect', attack:.65, release:1.4, endRatio:2});
      } else if (name === 'chargeStart') {
        glass(at, 74, .039, -.1, 1.3, 'effect');
        air(at, .55, .023, 550, 1700, {attack:.15});
      } else if (name === 'chargeStop') {
        glass(at, 69, .018, .1, .9, 'effect');
      } else if (name === 'awaken') {
        [38,57,62,64,69,76].forEach((note, i) => tone(at + i * .05, note, 4.1 - i * .14, i < 2 ? .061 : .036,
          {group:'effect', attack:.26, release:2.5, pan:(i - 2.5) * .12, type:i < 2 ? 'sine':'triangle', filter:1800}));
        [74,81,86].forEach((note,i) => glass(at + .32 + i * .2, note, .041, (i - 1) * .4, 3.3, 'effect'));
        air(at, 2.9, .052, 320, 2200, {attack:.7});
      } else if (name === 'reveal') {
        glass(at, 74, .057, -.4, 3.5, 'effect');
        glass(at + .17, 81, .040, .4, 3.5, 'effect');
        tone(at + .12, 50, 3.1, .043, {group:'effect', attack:.6, release:2.1});
      } else if (name === 'hover') {
        glass(at, 86, .012, .1, .7, 'effect');
      }
    }
    function setVolume(value) {
      volume = clamp(Number(value) || 0);
      if (context && !disposed) {
        master.gain.cancelScheduledValues(context.currentTime);
        master.gain.setTargetAtTime(canPlay() ? volume * .66 : 0, context.currentTime, .055);
      }
    }
    function suspend() { if (disposed) return; paused = true; holding = false; generation++; silence(); }
    async function resume() {
      if (disposed) return false;
      paused = false;
      if (!enabled) return false;
      return unlock();
    }
    function visibility() {
      if (disposed) return;
      if (document.hidden) { holding = false; generation++; silence(); }
      else if (enabled && !paused) unlock();
    }
    function destroy() {
      if (disposed) return;
      disposed = true; enabled = false; paused = true; mood = 'off'; generation++; clearClock();
      for (const record of voices) {
        try { record.source.stop(); record.source.disconnect(); } catch (_) {}
        for (const node of record.nodes) { try { node.disconnect(); } catch (_) {} }
      }
      voices.clear();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', suspend);
      for (const node of [master,music,effects,dry,room,wet,limiter]) { try { node?.disconnect(); } catch (_) {} }
      if (room) room.buffer = null;
      impulse = noise = null;
      context?.close().catch(() => {});
    }
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', suspend);
    return {unlock,setEnabled,setMood,setCharge,cue,setVolume,suspend,resume,destroy,
      state:() => ({enabled,paused,disposed,mood,volume,charge,holding,
        playing:canPlay() && mood !== 'off',contextState:context?.state || 'uninitialized',
        voices:voices.size,scheduled:Boolean(timer),cues:{...playedCues}})};
  };
})();
