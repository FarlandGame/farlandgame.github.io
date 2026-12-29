// The violet intro owns the audio context and its visibility/gesture policy.
// The grove owns just this graph. Ambient events follow the game's clock.
export function makeSound(context) {
  const random = Math.random, sin = Math.sin;
  const live = new Set();
  let ac, grain, master, rainL, rainR, wind, hum, dead = false;
  let nextMix, nextDrop, nextNote, phrase = 0, foot = 1, lastFoot = -1;
  const melody = [493.88, 659.26, 369.99, 392, 329.63, 246.94];

  // A shared buffer, read at independent rates and positions. Only the four
  // ambient voices loop. Stops also cancel notes scheduled in the future.
  function voice(hz, pan, rate = 0, q = 1) {
    const src = rate ? ac.createBufferSource() : ac.createOscillator();
    const vol = ac.createGain();
    let filter;
    if (rate) {
      src.buffer = grain;
      src.playbackRate.value = rate;
      src.loop = true;
      filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q;
      src.connect(filter);
    }
    const pitch = (filter || src).frequency;
    pitch.value = hz;
    vol.gain.value = 0;
    (filter || src).connect(vol);
    const stereo = pan && ac.createStereoPanner?.();
    if (stereo) {
      stereo.pan.value = pan;
      vol.connect(stereo);
      stereo.connect(master);
    } else vol.connect(master);
    live.add(src);
    src.onended = () => {
      live.delete(src);
      src.disconnect();
      filter?.disconnect();
      vol.disconnect();
      if (stereo) stereo.disconnect();
    };
    return {src, level: vol.gain, pitch};
  }

  function bed(hz, pan, rate, q) {
    const v = voice(hz, pan, rate, q);
    v.src.start(ac.currentTime, rate ? random() * grain.duration : 0);
    return v;
  }

  function enable(on) {
    if (dead || !!master === !!on) return;
    if (!on) {
      const at = ac.currentTime;
      master.gain.setTargetAtTime(0, at, .005);
      for (const src of live) src.stop(at + .032);
      live.clear();
      master = rainL = rainR = wind = hum = null;
      return;
    }
    ac = typeof context === 'function' ? context() : context;
    if (!ac || ac.state === 'closed' || !ac.createBuffer || !ac.createBiquadFilter || !ac.createOscillator) return;
    if (!grain) {
      grain = ac.createBuffer(1, Math.ceil(2.37 * ac.sampleRate), ac.sampleRate);
      const data = grain.getChannelData(0);
      for (let i = 0; i < data.length; ++i) data[i] = random() * 2 - 1;
    }
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    master.gain.setTargetAtTime(.33, ac.currentTime, .075);
    rainL = bed(1560, -.73, .91, .81);
    rainR = bed(1940, .73, .773, .87);
    wind = bed(175, -.15, .48, .69);
    hum = bed(82.41, .18);
    lastFoot = -1;
    nextMix = -Infinity;
    nextDrop = nextNote = null;
  }

  function hit(at, hz, end, duration, level, pan = 0, attack = .005, noiseQ = 0) {
    const v = voice(hz, pan, noiseQ ? .78 + random() * .21 : 0, noiseQ);
    v.pitch.setValueAtTime(hz, at);
    v.pitch.exponentialRampToValueAtTime(end, at + duration);
    v.level.setValueAtTime(0, at);
    v.level.linearRampToValueAtTime(level, at + attack);
    v.level.exponentialRampToValueAtTime(.00001, at + duration);
    v.src.start(at, noiseQ ? random() * grain.duration : 0);
    v.src.stop(at + duration + .01);
  }

  // A slightly stretched partial gives the note a glass edge. The detuned
  // opposite-channel tail keeps a sense of space without a convolution buffer.
  function glass(at, hz, amp, pan, attack = .014) {
    hit(at, hz, hz, 2.2, amp, pan, attack);
    hit(at, hz * 2.016, hz * 2.01, .85, amp * .23, pan, attack);
    hit(at + .112, hz * .998, hz, 3.1, amp * .36, -pan, .14);
  }

  function update(t, inside, water = 0, near = 0) {
    if (!master || ac.state !== 'running' || (t < nextMix && t > nextMix - .2)) return;
    const at = ac.currentTime;
    nextMix = t + .09;
    const r = inside ? .026 : .095 + .021 * sin(t * .51) + .043 * water;
    rainL.level.setTargetAtTime(r, at, .22);
    rainR.level.setTargetAtTime(r * (.92 + .1 * sin(t * .77)), at, .22);
    rainL.pitch.setTargetAtTime(inside ? 570 : 1400 + 450 * water, at, .25);
    rainR.pitch.setTargetAtTime(inside ? 760 : 1940 + 580 * water, at, .25);
    wind.pitch.setTargetAtTime(inside ? 245 : 172 + 47 * sin(t * .87), at, .32);
    wind.level.setTargetAtTime(inside ? .24 : .32 + .072 * sin(t * .67) + .044 * sin(t * 1.5), at, .32);
    hum.level.setTargetAtTime(inside ? .017 + .022 * near : .008 * near, at, .18);

    if (nextDrop == null || nextDrop > t + 1) nextDrop = t + .17;
    if (t >= nextDrop) {
      nextDrop = t + .09 + random() * (inside ? .61 : .35);
      const pan = inside ? -.48 : random() * 1.8 - .9;
      if (inside) {
        hit(at, 1900, 450, .07, .06 + random() * .12, pan, .001, 1.1);
        hit(at + .023, 800, 290, .15, .08, pan, .003, 1);
      } else {
        const hz = 850 + random() * 2900;
        hit(at, hz, hz * .54, .09, .06 + random() * .043, pan, .002, 2.8);
        if (water > .18) hit(at, hz * .35, hz * .8, .107, .035 * water, pan);
      }
    }
    if (nextNote == null || nextNote > t + 8) nextNote = t + 4;
    if (t >= nextNote) {
      nextNote = t + 4 + random() * 3.3;
      if (!inside) glass(at, melody[phrase++ % melody.length], .023 + near * .013, random() - .5, .28);
    }
  }

  function cue(name) {
    if (!master || ac.state === 'closed') return;
    const at = ac.currentTime + .008;
    if (name === 'wind') {
      hit(at, 440, 168, 1.85, .31, -.34, .34, .85);
      hit(at+.12, 230, 142, .72, .12, .33, .057, 3.5);
    } else if (name === 'drop') {
      hit(at, 517, 143, .42, .22, .15, .013, 2.3);
      hit(at+.05, 1200, 160, .28, .24, -.1, .002, .92);
      hit(at+.09, 175, 2300, 1.74, .41, -.32, 1.29, .78);
      hit(at+.15, 285, 1190, 1.56, .34, .42, 1.18, 1.1);
    } else if (name === 'iron') {
      hit(at, 150, 43, .53, .45, .1, .007);
      hit(at, 2500, 305, .19, .29, -.18, .003, 1.42);
      hit(at+.026, 1031, 750, .63, .064, .11, .003);
      hit(at+.09, 191, 84, .54, .13, .42, .018, 2.6);
      hit(at+.226, 2140, 1914, .42, .032, -.44, .003);
    } else if (name === 'slash') {
      hit(at, 560, 3900, .166, .34, -.22, .044, .85);
      hit(at + .066, 3300, 620, .22, .28, .18, .016, .74);
      hit(at + .114, 1320, 990, .29, .046, .1, .003);
    } else if (name === 'clash') {
      // A short blade impact and the lower sound of the armour taking the blow.
      hit(at, 1660, 3150, .082, .22, -.12, .004, 2.2);
      hit(at + .008, 193, 68, .19, .16, .05, .009);
      hit(at + .015, 2900, 1330, .28, .038, .25, .005);
    } else if (name === 'burst') {
      hit(at, 275, 52, .23, .17, .18, .009);
      hit(at + .022, 220, 1740, .18, .24, -.1, .024, 1.2);
      for(let i=0;i<4;i++) hit(at+.044*i,289+i*114,578+i*228,.13,.055,i*.1-.18,.004);
      glass(at+.17,987.77,.044,.16);
    } else if (name === 'bump') {
      hit(at, 162, 62, .28, .11, -.16, .01);
      hit(at+.05, 96, 235, .16, .07, .16, .03);
    } else if (name === 'greet') {
      glass(at,493.88,.059,-.19);
      glass(at+.12,739.99,.048,.12);
    } else if (name === 'wake') {
      hit(at, 75, 82.41, 3.7, .104, 0, .55);
      hit(at, 660, 2780, 1.6, .13, -.4, .42, .9);
      glass(at + .18, 329.63, .075, -.27, .12);
      glass(at + .72, 493.88, .059, .34, .19);
      glass(at + 1.32, 987.77, .031, -.14);
    } else if (name === 'step' || name === 'wood' || name === 'splash') {
      if (at - lastFoot < .09) return;
      lastFoot = at;
      foot = -foot;
      const p = foot * .13, n = random();
      hit(at, 108 + 28 * n, 51, .21, .15, p, .012);
      if (name === 'wood') {
        hit(at, 1240, 400, .12, .4, p, .003, .9);
        hit(at + .007, 213 + n * 40, 141 + n * 35, .22, .09, p);
        hit(at + .071, 524, 380, .16, .13, p, .008, 1);
      } else if (name === 'splash') {
        hit(at, 420, 3100, .36, .45, p, .041, .73);
        for (let i = 0; i < 4; i++) {
          const f = 310 + random() * 650;
          hit(at + .025 + .042 * i, f, f * 2.3, .073, .032 - i * .006, p + random() * .4 - .2);
        }
      } else {
        hit(at, 450 + n * 100, 175, .2, .49, p, .013, .7);
        hit(at + .032, 2530 + n * 700, 560, .25, .23, p, .024, 1.2);
      }
    } else if (name === 'door' || name === 'leave') {
      hit(at, 1470, 420, .1, .49, .19, .002, 1.2);
      hit(at + .047, 570, 210, .22, .43, .19, .006, .85);
      hit(at + .07, 275, 570, .59, .19, -.16, .091, 5);
      hit(at + .11, 271, 453, .48, .023, -.16, .09);
      hit(at + .49, 145, 54, .31, .19, 0, .014);
      hit(at + .49, 620, 220, .29, .29, 0, .004, 1.2);
    } else if (name === 'boot') {
      hit(at, 3200, 700, .128, .35, .1, .002, .8);
      hit(at + .07, 37, 165, 1.84, .077, .06, .31);
      hit(at + .06, 210, 1460, 1.46, .23, .12, .44, 2.3);
      for (let i = 0; i < 7; ++i) hit(at + .17 + .046 * i, 1200 + 580 * (i % 3), 660, .039, .14, .1, .002, 1);
      hit(at + .69, 987.77, 987.77, .22, .083);
    } else if (name === 'ready') {
      glass(at, 493.88, .103, -.18);
      glass(at + .129, 659.26, .092, .18);
      glass(at + .284, 987.77, .068, .04);
    }
  }

  function destroy() {
    enable(false);
    dead = true;
    grain = context = ac = null;
  }
  return {enable, update, cue, destroy};
}
