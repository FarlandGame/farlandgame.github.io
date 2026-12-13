// Song of the Deep. The water, percussive notes and score share one clock and one acoustic space.
(() => {
  'use strict';

  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  function send(ctx, destination, node, pan) {
    if (!ctx.createStereoPanner || !pan) return node.connect(destination);
    const panner = ctx.createStereoPanner();
    panner.pan.value = pan;
    node.connect(panner).connect(destination);
  }

  // Build each struck note once at a modest sample rate. Each key excites
  // three slightly different strings and a quieter, slower soundboard response.
  function createPiano(ctx, destination) {
    const keys = [62,64,66,67,69,71,73,74];
    const samples = [], voices = new Map(), rate = 24000;
    let last = -Infinity;
    function strike(index) {
      if (samples[index]) return samples[index];
      const pitch = hz(keys[index]), stiffness = .000164 + .000017 * index;
      const buffer = ctx.createBuffer(1, Math.ceil(2.85 * rate), rate);
      const data = buffer.getChannelData(0);
      // A damped resonator per partial, with faster attenuation in the treble.
      function mode(frequency, level, seconds, delay = 0) {
        const angle = 2 * Math.PI * frequency / rate;
        const decay = Math.exp(-1 / (seconds * rate)), square = decay * decay;
        const c = 2 * decay * Math.cos(angle);
        let previous = 0, current = level * Math.sin(angle);
        const end = Math.min(data.length, Math.ceil(delay + seconds * rate * 7));
        for (let j = delay; j < end; j++) {
          data[j] += current;
          const next = c * current - square * previous;
          previous = current;
          current = next;
        }
      }
      const levels = [1,.61,.32,.182,.132,.071,.025,.009,.032,.034,.021,.014,.009,.006];
      levels.forEach((level, i) => {
        const n = i + 1;
        const f = pitch * n * Math.sqrt(1 + stiffness * (n*n - 1));
        const decay = .695 / (1 + .21 * i + .047 * i*i + index * .039);
        mode(f, level * .091, decay);
        if (n <= 6) {
          mode(f * .99911, level * .043, decay * .58, 2);
          mode(f * 1.00069, level * .046, decay * 1.22, 3);
        }
      });
      mode(pitch * .5, .012, .74, 226);
      mode(pitch * 1.501, .011, .59, 182);
      mode(pitch * 2.003, .023, .51, 125);
      mode(135 + index * 6, .05, .02);
      // Felt contact is broad and short. The higher partials disappear first.
      let felt = 0, strength = .112;
      for (let j = 0; j < 2200; j++) {
        felt += (Math.random() * 2 - 1 - felt) * .32;
        data[j] = data[j] * Math.min(1, j / 105) + felt * strength * Math.min(1, j / 16);
        strength *= .995;
      }
      for (let j = 0; j < 7200; j++) data[data.length - 1 - j] *= j / 7200;
      samples[index] = buffer;
      return buffer;
    }
    function damp(index, t) {
      const current = voices.get(index);
      if (!current) return;
      current.gain.setTargetAtTime(0, t, .043);
      voices.delete(index);
    }
    return {
      play(t, i) {
        if (keys[i] === undefined || t - last < .039 || t - voices.get(i)?.time < .174) return;
        last = t;
        damp(i, t);
        if (voices.size >= 4) damp(voices.keys().next().value, t);
        const source = ctx.createBufferSource(), level = ctx.createGain();
        source.buffer = strike(i);
        level.gain.value = 1.16 - .009 * i;
        source.connect(level);
        send(ctx, destination, level, (i - 3.5) * .139);
        voices.set(i, {time:t, gain:level.gain});
        source.onended = () => { if (voices.get(i)?.time === t) voices.delete(i); };
        source.start(t);
      },
      release(t) { for (const i of voices.keys()) damp(i, t); }
    };
  }

  function instrument(ctx) {
    const mix = ctx.createGain(), room = ctx.createConvolver(), reflections = ctx.createGain();
    const compressor = ctx.createDynamicsCompressor(), master = ctx.createGain();
    const sea = ctx.createGain();
    sea.connect(mix);
    let destination = sea;
    compressor.threshold.value = -12;
    compressor.knee.value = 10;
    compressor.ratio.value = 5;
    compressor.attack.value = .003;
    compressor.release.value = .19;
    // A long rendering stall can bunch multiple cube impacts into a single audio block.
    // Leave the normal mix untouched and round off only unusually high transients.
    const ceiling = ctx.createWaveShaper();
    ceiling.curve = Float32Array.from({length: 2049}, (_, i) => {
      const x = i / 1024 - 1;
      const over = Math.abs(x) - .74;
      return over <= 0 ? x : Math.sign(x) * (.74 + .16 * Math.tanh(over / .16));
    });
    mix.connect(compressor).connect(ceiling).connect(master).connect(ctx.destination);
    mix.connect(room).connect(reflections).connect(compressor);
    reflections.gain.value = .29;

    // Decorrelated tails and a short pre-delay leave space for the sharp bubble attacks.
    let seed = 90733;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const rate = ctx.sampleRate;
    const impulse = ctx.createBuffer(2, Math.ceil(rate * 2.4), rate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      let filtered = 0;
      for (let i = Math.floor(rate * .039); i < data.length; i++) {
        filtered += (random() * 2 - 1 - filtered) * .32;
        const tail = 1 - i / data.length;
        data[i] = filtered * tail * tail * tail * tail;
      }
    }
    room.buffer = impulse;
    const noise = ctx.createBuffer(1, Math.ceil(rate * 3.8), rate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    const piano = createPiano(ctx, sea);
    const reed = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0,1,.24,.14,.037,.021]));
    const pixel = ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0,1,0,.29,0,.12,0,.06]));

    function place(node, pan) { send(ctx, destination, node, pan); }
    function envelope(at, length, level, attack, pan, swell) {
      const volume = ctx.createGain();
      const gain = volume.gain;
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(level, at + attack);
      if (swell) gain.linearRampToValueAtTime(level * .76, at + attack + (length - attack) * .45);
      gain.exponentialRampToValueAtTime(level * .002, at + length);
      place(volume, pan);
      return volume;
    }
    function note(at, hz, length, level, pan, attack = .012, end = hz, swell = false) {
      const source = ctx.createOscillator();
      if (swell) source.setPeriodicWave(reed);
      source.frequency.setValueAtTime(hz, at);
      source.frequency.exponentialRampToValueAtTime(end, at + length);
      source.connect(envelope(at, length, level, attack, pan, swell));
      source.start(at);
      source.stop(at + length + .01);
    }
    function wash(at, from, to, length, level, pan, attack, sustain = false) {
      const source = ctx.createBufferSource(), band = ctx.createBiquadFilter();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = .92 + random() * .16;
      band.type = 'bandpass';
      band.Q.value = 1.15;
      band.frequency.setValueAtTime(from, at);
      band.frequency.exponentialRampToValueAtTime(to, at + length);
      source.connect(band).connect(envelope(at, length, level, attack, pan, sustain));
      source.start(at, random() * 3);
      source.stop(at + length + .01);
    }

    // Cache one short resonance per semitone and mix each spray into a single
    // source. A curtain of 430 bubbles then costs two audio nodes, even on mobile.
    const drops = new Map();
    function droplet(frequency) {
      const step = Math.round(12 * Math.log2(frequency / 440));
      if (drops.has(step)) return drops.get(step);
      const pitch = 440 * 2 ** (step / 12);
      const wave = new Float32Array(Math.floor(rate * Math.min(.13, 30 / pitch)));
      const phase = 2 * Math.PI * pitch / rate;
      for (let j = 0; j < wave.length; j++) {
        const progress = j / wave.length, f = 1 - progress;
        wave[j] = Math.sin(phase * j * (1 + progress * .38)) * f*f*f*f*f;
      }
      drops.set(step, wave);
      return wave;
    }
    function spray(at, duration, count, level, pan, pitch = 1) {
      const buffer = ctx.createBuffer(1, Math.ceil((duration + .13) * rate), rate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < count; i++) {
        const t = random();
        const offset = Math.floor(duration * rate * t);
        const wave = droplet(pitch * (220 + 1540 * random() ** 2));
        const amplitude = level * (.3 + random() * .7) * (1 - t ** 4);
        for (let j = 0; j < wave.length; j++) samples[offset + j] += wave[j] * amplitude;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      place(source, pan);
      source.start(at);
    }

    function bell(at, midi, level, pan, length = 2.3) {
      const f = hz(midi);
      note(at, f, length, level, pan);
      note(at + .003, f * 2.006, length * .53, level * .32, pan);
      note(at + .005, f * 4.132, length * .22, level * .1, pan);
      note(at + .255, f, length * .8, level * .21, -pan, .055);
    }
    function pop(at, f, level, pan) {
      note(at, f, .16, level, pan, .003, f * 2.6);
      note(at + .007, f * 2.25, .079, level * .44, pan, .002, f * 4.1);
      wash(at, 2900, 620, .101, level * .41, pan, .003);
      spray(at + .019, .255, 13, level * .25, pan);
    }

    // A fractured pane rings in inharmonic modes. Render the many small impacts
    // once, then vary their pitch and stereo position with each cube.
    let shards;
    function glass() {
      if (shards) return shards;
      shards = ctx.createBuffer(2, Math.ceil(rate * .68), rate);
      const left = shards.getChannelData(0), right = shards.getChannelData(1);
      for (let i = 0; i < 53; i++) {
        const delay = .004 + .43 * random() ** 2, start = Math.floor(rate * delay);
        const pan = random(), f = 1140 + random() * 3670;
        const volume = (.04 + .055 * random()) * (1 - 1.65 * delay);
        const length = (.045 + .17 * random()) * rate;
        for (const ratio of [1, 1.617, 2.74]) {
          if (f * ratio > Math.min(7800, rate * .39)) break;
          const phase = 2 * Math.PI * f * ratio / rate;
          const decay = Math.exp(-6 * ratio / length);
          const coefficient = 2 * Math.cos(phase) * decay;
          let previous = 0, sample = Math.sin(phase) * volume / ratio;
          for (let j = 0; j < length; j++) {
            left[start + j] += sample * (1 - pan);
            right[start + j] += sample * pan;
            const next = coefficient * sample - decay * decay * previous;
            previous = sample;
            sample = next;
          }
        }
      }
      return shards;
    }
    function shatter(at, speed, pan, strength) {
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = glass();
      source.playbackRate.value = speed;
      gain.gain.value = strength;
      source.connect(gain);
      place(gain, pan);
      source.start(at);
      wash(at, 4900, 620, .19, .29 * strength, pan, .001);
      wash(at + .029, 2600, 770, .46, .14 * strength, pan, .035);
      note(at, 925 * speed, .27, .075 * strength, pan, .001, 899 * speed);
      note(at + .01, 2085 * speed, .36, .053 * strength, pan, .002);
    }
    function splash(at, strength) {
      note(at, 138, .78, .24 * strength, 0, .014, 42);
      for (const pan of [-.68,.68]) {
        wash(at, 350, 1240, .57, .33 * strength, pan, .06);
        spray(at + .016, .75, 96, .047 * strength, pan, 1 + .26 * pan);
        pop(at + .073 + pan * .05, 238 + pan * 98, .13 * strength, pan);
      }
    }
    function chord(at, notes, length, strength) {
      notes.forEach((midi, i) => {
        const f = hz(midi), pan = Math.sin(i * 2.4) * .65;
        const level = strength / (1 + i * .38);
        note(at + i * .039, f, length, level, pan, length * .29, f * .999, true);
        note(at + i * .067, f * 1.004, length, level * .47, -pan, length * .36, f, true);
      });
    }

    // An unmetered bed can continue for as long as the visitor considers the button.
    function current(pan, speed) {
      const source = ctx.createBufferSource(), band = ctx.createBiquadFilter(), level = ctx.createGain();
      const tide = ctx.createOscillator(), depth = ctx.createGain();
      band.type = 'bandpass';
      band.frequency.value = 244;
      tide.frequency.value = speed;
      depth.gain.value = 125;
      tide.connect(depth).connect(band.frequency);
      level.gain.setValueAtTime(0, ctx.currentTime);
      level.gain.linearRampToValueAtTime(.113, ctx.currentTime + 2.5);
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = .7 + pan * .05;
      source.connect(band).connect(level);
      place(level, pan);
      tide.start();
      source.start(0, random() * 3);
    }
    current(-.8, .119);
    current(.8, .089);

    // Eight bars in B minor. The glass notes answer the earlier cube motif.
    // Schedule one bar ahead on the audio clock so a busy animation frame won't
    // move the beat. Suspending the context also freezes the playback position.
    const harmony = [
      [35,54,57,61,62], [31,50,54,59,69], [38,52,54,57,64], [33,52,59,62,69],
      [30,49,52,57,59], [31,50,57,59,66], [40,55,59,62,66], [33,52,57,59,64]
    ];
    const melody = [[66,64,69], [62,71], [69,76,74], [64], [61,64,69], [71,69], [67,66,62], [64,61]];
    const beat = 60 / 88, bar = beat * 4;
    let timer, nextBar, measure = 0;
    function phrase(t, i) {
      const notes = harmony[i % harmony.length];
      chord(t, notes, bar * 1.51, .059);
      // Soft sonar pulse on the downbeat, delayed bass, then syncopated keys.
      note(t, 104, .43, .114, 0, .018, 48);
      note(t + 2.5 * beat, hz(notes[0] + 12), .66, .065, 0, .042);
      const pattern = i % 2 ? [2,3,1,4,3] : [1,2,4,3,2];
      [.5,1,1.75,2.5,3.5].forEach((step, j) => {
        const f = hz(notes[pattern[j]]), pan = Math.sin(2.4 * j + i) * .59;
        note(t + step * beat, f, .77, .049, pan, .019, f * 1.002, true);
        wash(t + step * beat, 2920, 680, .12, .023, -pan, .009);
      });
      melody[i % melody.length].forEach((midi, j) => {
        const at = t + [1,2.5,3.25][j] * beat;
        bell(at, midi + (i % 16 >= 8 ? 12 : 0), .053 - .009 * j, .42 - .37 * j, 2.9);
      });
    }
    function scheduleMusic() {
      const now = ctx.currentTime;
      if (nextBar < now) nextBar = now + .04;
      while (nextBar < now + 1.55) {
        phrase(nextBar, measure);
        measure = (measure + 1) % 16;
        nextBar += bar;
      }
    }
    function stopMusic() {
      clearInterval(timer);
      timer = undefined;
    }

    const cues = {
      hover: piano.play,
      flood(t) {
        [-.86, .86, .72, -.72].forEach((pan, i) => {
          const a = t + (i < 2 ? .045 : .295) + (i % 2) * .018;
          wash(a, 5100, 810, .16, .205, pan, .002);
          note(a, 245 + i * 19, .23, .153, pan, .003, 62);
          for (let j = 0; j < 5; j++) {
            wash(a + .013 + random() * .088, 1650 + random() * 2700, 530, .063, .09, pan, .002);
          }
          wash(a + .083, 2050, 470, 4.12, .13, pan, .45 + i * .16, true);
          spray(a + .095, 3.89, 134, .039, pan, 1.2 - i * .16);
        });
        wash(t + .2, 170, 390, 4.7, .54, 0, 2.1, true);
        wash(t + 2.95, 1400, 130, 1.9, .36, 0, .85);
        note(t + 3.79, 160, 1.14, .23, 0, .157, 44);
        spray(t + 3.87, .83, 27, .066, -.29, .68);
      },
      bubble(t) {
        wash(t, 260, 850, 1.4, .16, .5, .82);
        [50,57,62,64].forEach((midi, i) => {
          const pan = .87 - i * .26;
          bell(t + i * .31, midi, .072, pan);
          spray(t + i * .31, .23, 6, .042, pan, .71);
        });
      },
      pop(t) {
        glass();
        pop(t, 326, .3, 0);
        spray(t + .03, .44, 35, .038, -.3);
        bell(t + .063, 66, .113, 0);
        chord(t, [38,57,64], 3.9, .048);
      },
      start(t) {
        piano.release(t);
        shatter(t, .76, 0, 1);
        pop(t + .013, 167, .27, 0);
        splash(t + .021, .92);
        chord(t, [38,45,54,59], 4.1, .069);
      },
      cube(t, i) {
        const midi = [62,66,69,64,71,69,76,74][i];
        if (midi === undefined) return;
        const pan = (i - 3.5) * .218;
        shatter(t, .87 + .024 * i + .05 * random(), pan, .79);
        pop(t + .015, hz(midi) * .61, .226, pan);
        spray(t + .032, .37, 39, .062, pan * .74, .83);
        bell(t + .039, midi, .146, pan);
      },
      curtain(t) {
        for (const pan of [-.65,.65]) {
          wash(t, 256, 1410, 2.51, .254, pan, .91, true);
          spray(t, 2.42, 215, .055, pan, 1.1 + pan * .32);
        }
        note(t, 72, 2.65, .127, 0, .6, 117);
        wash(t + 1.35, 430, 105, 1.43, .49, 0, .42);
      },
      deep(t) {
        if (timer !== undefined) return;
        piano.release(t);
        destination = sea;
        for (const bus of [sea, mix]) {
          bus.gain.cancelScheduledValues(t);
          bus.gain.setTargetAtTime(1, t, .057);
        }
        reflections.gain.cancelScheduledValues(t);
        reflections.gain.setTargetAtTime(.29, t, .057);
        nextBar = t + .42;
        measure = 0;
        scheduleMusic();
        timer = setInterval(scheduleMusic, 500);
        wash(t + 1.54, 188, 455, 3.9, .114, .57, 1.65);
        spray(t + 1.7, 3.45, 37, .029, .5, .67);
      },
      spark(t) {
        wash(t, 480, 2850, .78, .106, .12, .266);
        note(t, 247, .54, .067, .28, .075, 988);
        [71,78,83,90].forEach((midi, i) => bell(t + .088 * i, midi, .097 - .014 * i, .57 - .31 * i, 1.84));
        spray(t + .094, .57, 28, .031, 0, 1.35);
      },
      panic(t) {
        // Duck phrases already queued on the audio clock as the ninth red diamond fills.
        stopMusic();
        sea.gain.setTargetAtTime(.097, t, .065);
        destination = mix;
        wash(t, 150, 1310, 1.88, .145, 0, 1.38);
        [0,.38,.72,1.02,1.28,1.5].forEach((delay, i) => {
          const at = t + delay, pan = i % 2 ? .29 : -.29;
          note(at, 128, .31, .178, 0, .01, 53);
          note(at, 494, .249, .082, pan, .018, 466, true);
          note(at + .087, 233, .181, .059, -pan, .013, 221);
        });
      },
      lost(t) {
        stopMusic();
        wash(t, 1150, 127, 1.87, .31, 0, .089);
        note(t, 184, 1.25, .138, 0, .052, 48, true);
        [71,66,62,59].forEach((midi, i) => bell(t + .216 * i, midi, .126, .31 - .21 * i, 2.01));
        chord(t + .36, [35,50,54,59], 2.05, .079);
      },
      crack(t) {
        stopMusic();
        // A central fracture sends two curtains of smaller shards to the sides.
        // The shared low impact remains audible even when the channels fold to mono.
        shatter(t, .89, 0, 1.14);
        note(t + .003, 214, .216, .29, 0, .003, 57);
        note(t + .014, 89, .93, .342, 0, .021, 33);
        note(t + .021, 181, .62, .16, 0, .017, 69);
        wash(t + .016, 710, 107, .99, .496, 0, .044, true);
        pop(t + .023, 146, .214, .14);
        for (const side of [-1,1]) {
          const at = t + .114 + side * .043;
          shatter(at, 1.07 + side * .27, .79 * side, .65);
          wash(at, 1460, 385, .93, .158, side * .71, .154, true);
          spray(at + .14, .92, 82, .046, .82 * side, .76);
          note(at + .156, 721 + 141 * side, .91, .062, -.56 * side, .003, 610 + 127 * side);
        }
        shatter(t + .472, .63, -.21, .29);
        for (const node of [mix, reflections]) {
          node.gain.setValueAtTime(node === mix ? 1 : .29, t + .88);
          node.gain.linearRampToValueAtTime(0, t + 1.416);
        }
      },
      type(t, i) {
        const f = hz([74,78,81,83,76,78,71][Math.abs(i | 0) % 7]);
        note(t, f, .078, .031, 0, .002, f * 1.015);
        wash(t, 3150, 1100, .034, .032, 0, .002);
      },
      shot(t) {
        pop(t, 295 + 70 * random(), .155, 0);
        note(t + .025, 480, .141, .065, .2, .009, 1080);
      },
      bite(t, i) {
        const pan = i % 2 ? .18 : -.18;
        // A hollow jaw snap followed by a cluster of short, irregular crunches.
        note(t, 278, .131, .17, pan, .003, 73, true);
        wash(t, 1160, 3160, .078, .198, pan, .006);
        [0,.012,.029,.039,.061,.084,.096,.135].forEach((delay, j) => {
          const f = 1180 + random() * 2980;
          wash(t + delay, f, .28 * f, .042 + random() * .047, .223 - .014 * j, pan, .001);
        });
        note(t + .092, 156, .206, .214, -pan, .004, 62, true);
        wash(t + .09, 970, 114, .212, .252, -pan, .01);
        spray(t + .126, .18, 19, .058, -pan, .54);
      },
      repel(t, i) {
        const pan = i % 2 ? .24 : -.24;
        const pitch = hz([74,76,78,81][Math.abs(i | 0) % 4]);
        const ping = ctx.createOscillator();
        ping.setPeriodicWave(pixel);
        for (const [time, ratio] of [[0,.5],[.018,1],[.045,1.5],[.071,2]]) {
          ping.frequency.setValueAtTime(pitch * ratio, t + time);
        }
        ping.connect(envelope(t, .188, .146, .004, pan, true));
        ping.start(t);
        ping.stop(t + .195);
        pop(t, 317, .137, pan);
        wash(t, 4430, 1020, .084, .088, pan, .002);
        note(t + .102, pitch * 2, .18, .056, -pan, .004);
      },
      ready(t) {
        [62,66,69,76,74].forEach((midi, i) => bell(t + i * .085, midi, .111, i * .19 - .38, 1.59));
        spray(t, .58, 38, .041, 0, 1.35);
      },
      run(t) {
        wash(t, 180, 1570, .64, .21, 0, .22);
        [47,54,59,66].forEach((midi, i) => note(t + i * .065, hz(midi), .366, .099, 0, .014, hz(midi), true));
      },
      error(t) {
        note(t, 349, .181, .116, 0, .009, 332, true);
        note(t + .13, 247, .318, .122, 0, .01, 207, true);
      },
      fix(t) {
        pop(t, 441, .104, -.1);
        bell(t + .014, 74, .093, -.21, 1.11);
        bell(t + .106, 81, .098, .21, 1.27);
      },
      compile(t) {
        stopMusic();
        sea.gain.setTargetAtTime(.07, t, .13);
        destination = mix;
        // The symbols gather into a pitched spiral that narrows to the centre.
        [50,57,62,66,69,71,74,76,78,81,83,86].forEach((midi, i) => {
          const progress = i / 11, f = hz(midi);
          const at = t + .025 + 1.38 * progress * (1.42 - .42 * progress);
          const pan = Math.cos(progress * 5 * Math.PI) * (.83 - .67 * progress);
          note(at, f, .63, .078, pan, .009, f * 1.003);
          note(at + .017, f * 2.007, .254, .022, pan, .013);
        });
        wash(t, 270, 1830, 1.58, .14, 0, 1.28);
        // The glass locks in place. Shortening intervals and a suction sweep
        // leave a short pocket of silence just before the bubble gives way.
        bell(t + 1.5, 74, .134, 0, 1.13);
        pop(t + 1.503, 318, .172, 0);
        [1.5,1.79,2.025,2.208,2.35,2.46,2.54].forEach((delay, i) => {
          const length = .32 - .037 * i;
          note(t + delay, 117 + 11 * i, length, .165, 0, .009, 62 + 7 * i);
          note(t + delay, 587, length, .039 + .007 * i, i%2 ? .27 : -.27, .012, 624 + i * 58);
        });
        wash(t + 1.6, 370, 2950, 1.003, .186, 0, .865);
        note(t + 1.9, 147, .71, .105, 0, .61, 588);
      },
      final(t) {
        stopMusic();
        // Centre impact, low pressure wave, then two fans of finer droplets.
        pop(t, 112, .374, 0);
        note(t + .008, 213, .24, .266, 0, .004, 47);
        note(t + .048, 86, 1.19, .314, 0, .034, 36);
        note(t + .061, 172, .84, .121, 0, .042, 73);
        splash(t + .024, 1.22);
        wash(t + .091, 1270, 130, 1.38, .36, 0, .109, true);
        for (const pan of [-.84,.84]) {
          const at = t + .166 + .038 * pan;
          spray(at, 1.3, 142, .052, pan, .76 + .25 * pan);
          wash(at, 530, 2370, 1.29, .094, pan, .47, true);
          pop(at + .26, 293 + 96 * pan, .104, pan);
          spray(at + .53, .84, 72, .042, -.67 * pan, 1.47);
        }
        chord(t + .117, [38,57,62,66], 1.82, .093);
        [62,69,74,78,81,86].forEach((midi, i) => {
          bell(t + .086 + .079 * i + .017 * i * i, midi, .126 - .01 * i, .61 * Math.cos(2.4 * i), 1.73);
        });
        // Fade both paths, including the reverb tail, before the site takes over.
        for (const node of [mix, reflections]) {
          node.gain.setValueAtTime(node === mix ? 1 : .29, t + 1.35);
          node.gain.linearRampToValueAtTime(0, t + 1.625);
        }
      }
    };
    return {cues, master, stopMusic};
  }

  window.createCyanAudio = ({sound = true} = {}) => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    let ctx, engine, paused = false, dead = false;
    // Limit duplicate input cues when a stalled frame processes several events together.
    const spacing = {spark:.41, panic:1.85, lost:1.9, crack:.92,
      type:.034, shot:.052, bite:.09, repel:.08, ready:.42, run:.22, error:.16, fix:.094, compile:2.65, final:1.65};
    const last = {};
    function destroy() {
      if (dead) return;
      dead = true;
      engine?.stopMusic();
      if (!ctx || ctx.state === 'closed') return;
      const close = () => ctx.close().catch(() => {});
      if (!engine || ctx.state !== 'running') return close();
      engine.master.gain.setTargetAtTime(0, ctx.currentTime, .007);
      setTimeout(close, 50);
    }
    function resume() {
      if (!paused && ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    }
    return {
      cue(name, index = 0) {
        if (dead || !Audio || (name === 'hover' && (!sound || paused))) return;
        try {
          // Keep the score clock moving under mute so re-enabling never restarts a cue.
          if (!ctx) {
            ctx = new Audio({latencyHint:'interactive'});
            engine = instrument(ctx);
            engine.master.gain.value = sound ? 1 : 0;
            if (paused) ctx.suspend().catch(() => {});
          }
          resume();
          const now = ctx.currentTime;
          if (spacing[name] && now - last[name] < spacing[name]) return;
          last[name] = now;
          engine.cues[name]?.(now + .013, index);
        } catch { destroy(); } // The visual path must also work without Web Audio.
      },
      setSound(value) {
        sound = value;
        if (dead || !ctx) return;
        engine.master.gain.setTargetAtTime(sound ? 1 : 0, ctx.currentTime, .009);
        if (sound) resume();
      },
      pause(value) {
        paused = value;
        if (dead || !ctx) return;
        // A fast tab switch may leave a suspension pending while state still reads running.
        if (paused) ctx.suspend().catch(() => {});
        else ctx.resume().catch(() => {});
      },
      destroy
    };
  };
})();
