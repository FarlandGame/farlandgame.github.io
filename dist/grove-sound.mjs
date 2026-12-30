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

  // A steel plate seats very quickly, but its foundation keeps vibrating.
  // Keep the low end centred so the blow also survives a mono downmix.
  function impact(at, pitch, gain, tail) {
    const v = voice(pitch * 3.4, 0);
    v.pitch.setValueAtTime(pitch * 3.4, at);
    v.pitch.exponentialRampToValueAtTime(pitch, at + .037);
    v.pitch.exponentialRampToValueAtTime(pitch * .68, at + tail);
    v.level.setValueAtTime(0, at);
    v.level.linearRampToValueAtTime(gain, at + .006);
    v.level.exponentialRampToValueAtTime(gain * .24, at + tail * .36);
    v.level.exponentialRampToValueAtTime(.00001, at + tail);
    v.src.start(at);
    v.src.stop(at + tail + .01);
  }

  function clink(at, hz, level, pan) {
    hit(at, hz * 2.7, hz * .64, .106, level, pan, .001, .96);
    hit(at + .002, hz, hz * .973, .31, level * .27, pan, .001);
  }

  // A slightly stretched partial gives the note a glass edge. The detuned
  // opposite-channel tail keeps a sense of space without a convolution buffer.
  function glass(at, hz, amp, pan, attack = .014) {
    hit(at, hz, hz, 2.2, amp, pan, attack);
    hit(at, hz * 2.016, hz * 2.01, .85, amp * .23, pan, attack);
    hit(at + .112, hz * .998, hz, 3.1, amp * .36, -pan, .14);
  }

  // One moving resonance for the swollen wooden lid, and two bands of air
  // for the growing sprig. Interpolate on the audio clock, even at low fps.
  function texture(at, pan, q, points) {
    const v = voice(points[0][1], pan, .81 + random() * .15, q);
    v.level.setValueAtTime(0, at);
    v.pitch.setValueAtTime(points[0][1], at);
    for (const [dt, hz, amp] of points) {
      v.pitch.exponentialRampToValueAtTime(hz, at + dt);
      v.level.linearRampToValueAtTime(amp, at + dt);
    }
    v.src.start(at, random() * grain.duration);
    v.src.stop(at + points[points.length - 1][0] + .01);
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
    if (name === 'lament') {
      // Air escaping the shaft, a bowed cable and a distant, unstable echo.
      texture(at, -.24, 1.65, [[.008,440,.027],[.48,702,.18],[1.6,218,.08],[2.25,143,0]]);
      for (const [delay, pan, level] of [[0,.09,.054],[.28,-.43,.021],[.63,.32,.014]]) {
        const s = at + delay;
        hit(s, 378, 241, 1.72, level, pan, .29);
        hit(s+.021, 761, 484, 1.35, level*.34, pan, .23);
        hit(s+.055, 1128, 723, 1.43, level*.17, pan, .2);
      }
    } else if (name === 'undertow') {
      texture(at,-.42,.85,[[.02,146,.024],[.35,395,.22],[.69,1650,.12],[1.6,169,0]]);
      texture(at+.08,.45,1.3,[[.02,128,.04],[.6,619,.16],[1.55,180,0]]);
      impact(at+.53,64,.1,.76);
    } else if (name === 'growl') {
      texture(at,.17,3.8,[[.007,454,.01],[.12,198,.17],[.4,259,.22],[.64,94,0]]);
      hit(at,117,43,.62,.087,.11,.08);
    } else if (name === 'wind') {
      hit(at, 440, 168, 1.85, .31, -.34, .34, .85);
      hit(at+.12, 230, 142, .72, .12, .33, .057, 3.5);
    } else if (name === 'locked') {
      // The bolt meets a hard stop. No ringing release.
      impact(at, 141, .21, .16);
      hit(at + .009, 1670, 380, .13, .29, -.08, .002, 1.4);
      hit(at + .091, 297, 123, .14, .096);
    } else if (name === 'latch') {
      // An inserted key pushes each pin up before the shackle springs free.
      hit(at, 1840, 480, .29, .32, -.14, .036, 1.39);
      clink(at + .034, 1180, .21, -.16);
      for (const [dt, hz] of [[.19, 975], [.298, 1625], [.372, 813], [.426, 1438]]) {
        clink(at + dt, hz, .13, dt - .29);
      }
      hit(at + .46, 270, 1320, .205, .31, .1, .145, 3.6);
      impact(at + .68, 114, .46, .278);
      hit(at + .681, 4180, 394, .243, .74, -.05, .002, .81);
      clink(at + .699, 1557, .38, .17);
      clink(at + .79, 893, .19, -.14);
      hit(at + .811, 1842, 1558, .44, .038, -.16);
    } else if (name === 'hinge') {
      impact(at, 81, .27, .41);
      texture(at, -.26, 3.7, [
        [.042, 183, .41], [.22, 296, .67], [.26, 274, .13], [.36, 341, .54],
        [.53, 459, .34], [.57, 398, .06], [.69, 416, .42], [.867, 220, 0]
      ]);
      hit(at + .067, 740, 255, .67, .29, .27, .161, 2);
      hit(at + .183, 297, 330, .22, .044, -.14, .021);
      hit(at + .365, 346, 495, .41, .051, .18, .034);
      impact(at + .855, 91, .36, .41);
      hit(at + .858, 1080, 176, .32, .42, .12, .002, .9);
      clink(at + .902, 732, .143, -.27);
    } else if (name === 'unfurl') {
      // Breath in the stem splits into two soft rustling lobes. Flecks of
      // digital static open in uneven clusters, then give way to quiet air.
      texture(at, -.43, 2.6, [
        [.33, 248, .415], [.94, 780, .35], [1.63, 1250, .198],
        [2.64, 2010, .27], [3.35, 2650, .12], [3.82, 1590, 0]
      ]);
      texture(at + .19, .47, 4.8, [
        [.4, 468, .36], [1.45, 1660, .203], [2.18, 1160, .34],
        [2.95, 3390, .207], [3.69, 1860, 0]
      ]);
      for (const [i, dt] of [.16, .46, .91, 1.14, 1.53, 1.937, 2.29, 2.72, 3.21].entries()) {
        const side = (i % 2 ? .46 : -.46) * (.64 + .36 * random());
        const hz = 710 + random() * 860 + dt * 390;
        hit(at + dt, hz, hz * 2.04, .084, .175, side, .009, 1.37);
        hit(at + dt + .037, hz * .62, hz * 1.44, .164, .045, side, .009);
      }
      hit(at + 2.55, 3322, 3387, 1.41, .012, -.29, .61);
      hit(at + 2.61, 3467, 3384, 1.45, .011, .28, .63);
    } else if (name === 'gather') {
      // A brief inward rush folds into a single shard of ringing glass.
      hit(at, 2940, 384, .37, .28, -.31, .158, 1.3);
      hit(at + .035, 267, 1634, .293, .057, .33, .158);
      impact(at + .197, 149, .172, .29);
      hit(at + .2, 1412, 1410, .62, .094, -.18, .004);
      hit(at + .204, 3344, 3274, .51, .031, .24, .003);
      hit(at + .252, 1398, 1413, .58, .049, .43, .074);
    } else if (name === 'drop') {
      hit(at, 517, 143, .42, .22, .15, .013, 2.3);
      hit(at+.05, 1200, 160, .28, .24, -.1, .002, .92);
      hit(at+.09, 175, 2300, 1.74, .41, -.32, 1.29, .78);
      hit(at+.15, 285, 1190, 1.56, .34, .42, 1.18, 1.1);
    } else if (name === 'ratchet') {
      // Chain taking up slack under the falling wind.
      hit(at, 169, 428, .53, .56, -.12, .28, 1.9);
      for (const [i, dt] of [0, .134, .237, .31, .366].entries()) {
        clink(at + dt, i % 2 ? 967 : 723, .26 + .038 * i, i % 2 ? -.48 : .45);
      }
    } else if (name === 'anvil') {
      impact(at, 78, .43, .4);
      hit(at, 3120, 416, .32, .44, -.13, .002, .8);
      hit(at + .006, 373, 354, .79, .16, .15, .002);
      hit(at + .01, 821, 795, .54, .086, -.25, .003);
      clink(at + .079, 1563, .24, .42);
      clink(at + .202, 1814, .15, -.55);
    } else if (name === 'piston') {
      // The guides run free until contact at 310 ms.
      hit(at, 2470, 117, .25, .46, -.3, .005, .77);
      hit(at + .021, 112, 610, .307, .61, -.32, .264, .89);
      hit(at + .038, 380, 2360, .291, .47, .37, .249, 1.38);
      hit(at + .044, 68, 153, .293, .21, 0, .259);
      clink(at + .12, 412, .24, -.34);
      clink(at + .214, 484, .27, .22);
      clink(at + .267, 591, .25, -.1);
    } else if (name === 'strain') {
      // The pawl catches, then the loaded frame flexes in short slips.
      impact(at, 105, .39, .21);
      clink(at, 1523, .48, .23);
      clink(at + .027, 708, .37, -.24);
      hit(at + .018, 108, 184, .382, .19, 0, .325);
      hit(at + .013, 335, 1780, .377, .46, -.14, .313, 1.53);
      const frame = voice(412, .16);
      frame.level.setValueAtTime(0, at);
      frame.pitch.setValueAtTime(412, at);
      for (const [dt, hz, volume] of [
        [.051, 449, .034], [.082, 464, .012], [.143, 512, .083],
        [.154, 479, .013], [.212, 549, .095], [.226, 438, .006],
        [.255, 532, .034], [.302, 588, .075], [.313, 573, .045],
        [.351, 634, .108], [.364, 588, 0]
      ]) {
        frame.pitch.linearRampToValueAtTime(hz, at + dt);
        frame.level.linearRampToValueAtTime(volume, at + dt);
      }
      frame.src.start(at);
      frame.src.stop(at + .37);
      // Armour splits mid-stroke. Leave ~80 ms of air before the slam.
      hit(at + .218, 4480, 614, .145, .64, -.2, .001, .71);
      hit(at + .221, 310, 112, .135, .24, 0, .002);
      hit(at + .238, 2160, 734, .083, .44, .35, .001, .84);
    } else if (name === 'crush') {
      impact(at, 56, 1.06, .98);
      hit(at, 3680, 235, .29, .72, 0, .002, .71);
      hit(at + .009, 698, 87, .77, .76, -.15, .012, .63);
      hit(at + .014, 181, 121, .66, .31, .09, .004);
      hit(at + .032, 523, 473, 1.07, .13, .2, .005);
      // Wet snap just behind the plate, then droplets flick out to the sides.
      hit(at + .037, 720, 2860, .155, .56, .25, .024, .79);
      hit(at + .057, 1980, 368, .245, .44, -.35, .028, .72);
      for (const [dt, hz, pan] of [[.052, 379, -.19], [.071, 629, .27],
                                    [.106, 512, -.54], [.138, 944, .64], [.232, 770, -.69]]) {
        hit(at + dt, hz, hz * 3.8, .055, .11 - dt * .31, pan, .005);
      }
      // First reflection across the well, then loose hardware bouncing out.
      hit(at + .115, 1010, 141, .67, .39, -.54, .008, .84);
      hit(at + .205, 441, 130, .64, .26, .53, .014, .91);
      clink(at + .077, 1133, .32, -.4);
      clink(at + .17, 874, .25, .58);
      clink(at + .332, 1691, .15, -.71);
      clink(at + .426, 1650, .083, -.67);
    } else if (name === 'vent') {
      hit(at, 260, 88, .29, .18, 0, .004);
      hit(at + .018, 3310, 462, 1.24, .57, -.58, .041, .77);
      hit(at + .049, 2580, 579, 1.38, .52, .59, .148, .83);
      hit(at + .084, 479, 96, .77, .56, -.1, .215, 1.83);
      clink(at + .402, 641, .14, .3);
      clink(at + .465, 649, .11, -.33);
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
