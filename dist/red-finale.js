/* Farland / the last curtain.
   The performance is taken from the owner's supplied reference video. It is muted,
   edited locally, and deliberately rendered to a small, nearest-neighbour surface.
   Audio and navigation belong to red-mode; this renderer never requests a camera. */
(() => {
  'use strict';

  const SCRIPT_URL = document.currentScript?.src || new URL('red-finale.js', document.baseURI).href;
  const asset = name => new URL(`assets/${name}`, SCRIPT_URL).href;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const ease = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const out = q => 1 - (1 - clamp(q)) ** 3;
  const NORMAL = Object.freeze({black: .52, ritual: 8.02, retreat: 9.30, lunge: 9.92,
    lift: 10.44, slam: 11.64, blast: 12.22, dissolve: 13.92, end: 15.18});
  const CUES = Object.freeze([
    [.95, 'clownLaugh'], [NORMAL.ritual, 'clownRetreat'], [NORMAL.lunge, 'clownLunge'],
    [NORMAL.lift, 'bombLift'], [NORMAL.blast - .045, 'bombSlam'], [NORMAL.blast, 'bombBlast']
  ]);
  const REDUCED_CUES = Object.freeze([[.85, 'clownLaugh'], [1.8, 'clownRetreat'],
    [2.6, 'bombLift'], [3.65, 'bombBlast']]);

  function random(seed) {
    let n = seed >>> 0;
    return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  }
  function surface(w = 1, h = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function ellipse(p, x, y, rx, ry, color) {
    p.fillStyle = color; p.beginPath(); p.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); p.fill();
  }
  function line(p, ax, ay, bx, by, color, width = 1) {
    p.beginPath(); p.moveTo(ax, ay); p.lineTo(bx, by); p.strokeStyle = color; p.lineWidth = width; p.stroke();
  }

  window.createFarlandRedFinale = (canvas, {reduced = false, onCue = () => {}} = {}) => {
    const main = canvas.getContext('2d');
    const pixel = surface(), p = pixel.getContext('2d', {alpha: false, willReadFrequently: true});
    const heldFrame = surface(240, 316), hold = heldFrame.getContext('2d', {alpha: false});
    const video = document.createElement('video');
    video.muted = true; video.defaultMuted = true; video.volume = 0;
    video.playsInline = true; video.preload = 'auto'; video.disablePictureInPicture = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1;
    const covered = new Image(), reveal = new Image();
    covered.decoding = 'async'; reveal.decoding = 'async';
    const rng = random(8041987);
    const dust = Array.from({length: 110}, () => ({x: rng(), y: rng(), speed: .1 + rng(), light: rng()}));
    const fragments = Array.from({length: 122}, (_, i) => ({
      angle: rng() * TAU, speed: .18 + rng() * .86, size: .6 + rng() * 3.2,
      spin: rng() * 8 - 4, phase: rng() * TAU, color: i % 9, drag: .4 + rng() * .8
    }));
    const clouds = Array.from({length: 35}, () => ({
      angle: rng() * TAU, speed: .07 + rng() * .38, size: .04 + rng() * .15,
      offset: rng() * .15, shade: rng(), shape: rng()
    }));
    const stains = Array.from({length: 46}, () => ({
      x: rng(), y: rng(), r: .006 + rng() * .038, time: .08 + rng() * .37,
      length: .05 + rng() * .25, shade: rng(), satellites: rng() * 20
    }));
    const cracks = Array.from({length: 13}, (_, i) => ({
      a: TAU * i / 13 + rng() * .2, r: .34 + rng() * .65, kink: rng() * .24 - .12
    }));
    let W = 1, H = 1, pw = 1, ph = 1, dpr = 1, disposed = false, prepared = false;
    let preparePromise, videoFailed = false, playPending = false, started = false, hidden = document.hidden, suspended = false;
    let held = false, lastSeek = -10, phase = 'idle', currentAge = 0, fallbackUsed = false;
    let pixelReadable = true, liveFrame = false;
    const fired = new Set(), cleanups = new Set();

    function loadImage(image, url) {
      return new Promise(resolve => {
        let settled = false;
        const finish = ok => {
          if (settled) return; settled = true; clearTimeout(timer);
          image.onload = null; image.onerror = null; cleanups.delete(cancel); resolve(ok);
        };
        const cancel = () => finish(false);
        const timer = setTimeout(() => finish(image.complete && image.naturalWidth > 0), 6500);
        cleanups.add(cancel); image.onload = () => finish(true); image.onerror = () => finish(false); image.src = url;
      });
    }
    function prepare() {
      if (disposed) return Promise.resolve(false);
      if (preparePromise) return preparePromise;
      const movie = new Promise(resolve => {
        let settled = false;
        const finish = ok => {
          if (settled) return; settled = true; clearTimeout(timer);
          video.removeEventListener('loadeddata', ready); video.removeEventListener('error', fail);
          cleanups.delete(cancel); resolve(ok);
        };
        const ready = () => finish(video.readyState >= 2);
        const fail = () => { videoFailed = true; finish(false); };
        const cancel = () => finish(false);
        const timer = setTimeout(() => finish(video.readyState >= 2), 6500);
        cleanups.add(cancel); video.addEventListener('loadeddata', ready); video.addEventListener('error', fail);
        video.src = asset('red-clown-ritual.mp4'); video.load();
      });
      preparePromise = Promise.all([
        movie, loadImage(covered, asset('red-clown-covered.webp')), loadImage(reveal, asset('red-clown-reveal.webp'))
      ]).then(results => { prepared = !disposed; return !disposed && results.some(Boolean); });
      return preparePromise;
    }
    function visibility() {
      hidden = document.hidden;
      if (hidden) video.pause();
      // The owner's phase clock pauses while hidden. The next draw re-syncs the muted
      // clip to that clock; media events cannot advance the experience or navigate.
    }
    document.addEventListener('visibilitychange', visibility);

    function syncVideo(age) {
      if (disposed || hidden || suspended || reduced || age < NORMAL.black || age >= NORMAL.ritual || videoFailed) {
        if (!video.paused) video.pause(); return;
      }
      if (video.readyState < 2) { fallbackUsed = true; return; }
      const target = clamp(age - NORMAL.black, 0, Number.isFinite(video.duration) ? video.duration - .035 : 7.46);
      if ((!started && target > .08) || (started && Math.abs(video.currentTime - target) > .32 && age - lastSeek > .45)) {
        try { video.currentTime = target; lastSeek = age; } catch (_) { /* A decoded still remains available. */ }
      }
      started = true;
      if (video.paused && !playPending) {
        playPending = true;
        Promise.resolve(video.play()).then(() => {
          playPending = false; if (disposed || hidden || suspended || currentAge >= NORMAL.ritual) video.pause();
        }).catch(() => { playPending = false; fallbackUsed = true; });
      }
    }
    function resize(width, height) {
      if (disposed) return;
      W = Math.max(1, width); H = Math.max(1, height); dpr = Math.min(2, window.devicePixelRatio || 1);
      // A 5px desktop / 2.3px phone grid. All artwork, including the original footage,
      // shares it, so "pixel" is actual raster structure rather than a CSS filter.
      pw = Math.max(112, Math.min(320, Math.round(W / (W < 700 ? 2.3 : 4.7))));
      ph = Math.max(80, Math.round(pw * H / W)); pixel.width = pw; pixel.height = ph;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      main.imageSmoothingEnabled = false; p.imageSmoothingEnabled = true;
    }

    function cue(age) {
      for (const [at, name] of (reduced ? REDUCED_CUES : CUES)) {
        if (age >= at && !fired.has(name)) {
          fired.add(name); try { onCue(name); } catch (_) { /* Sound is optional. */ }
        }
      }
    }
    function characterBox(scale = 1, cx = .5, cy = .52) {
      const h = Math.min(ph * .96, pw * 1.25) * scale, w = h * 240 / 316;
      return {x: pw * cx - w / 2, y: ph * cy - h / 2, w, h};
    }
    function background(time, strength = 1) {
      p.fillStyle = '#010102'; p.fillRect(0, 0, pw, ph);
      const g = p.createRadialGradient(pw * .5, ph * .54, 0, pw * .5, ph * .54, Math.max(pw, ph) * .63);
      g.addColorStop(0, `rgba(51,9,21,${.33 * strength})`); g.addColorStop(1, '#010102');
      p.fillStyle = g; p.fillRect(0, 0, pw, ph);
      for (const d of dust) {
        const y = ((d.y + time * .004 * d.speed) % 1) * ph;
        p.fillStyle = d.light > .8 ? `rgba(159,72,61,${.16 * strength})` : `rgba(72,34,41,${.16 * strength})`;
        p.fillRect(Math.floor(d.x * pw + Math.sin(time * .21 + d.y * 40) * 2), Math.floor(y), 1, 1);
      }
      // The frame is a dark theatre, with small thread-like webs in its upper corners.
      p.strokeStyle = `rgba(118,81,77,${.11 * strength})`; p.lineWidth = .4;
      for (const flip of [false, true]) {
        p.save(); if (flip) { p.translate(pw, 0); p.scale(-1, 1); }
        const radius = Math.min(pw * .23, ph * .32);
        for (let a = .12; a < 1.6; a += .25) line(p, 0, 0, Math.cos(a) * radius, Math.sin(a) * radius, p.strokeStyle, .45);
        for (let r = radius * .25; r <= radius; r += radius * .25) {
          p.beginPath(); p.moveTo(r, 0);
          for (let a = .25; a < 1.7; a += .25) p.lineTo(Math.cos(a) * r * .93, Math.sin(a) * r * .93);
          p.stroke();
        }
        p.restore();
      }
    }
    function emergencyClown(box, open = false) {
      // An offline/decode fallback still carries the costume and the passage to the
      // site. It is never the preferred rendition of the supplied performance.
      const {x, y, w, h} = box; p.save(); p.translate(x, y); p.scale(w / 100, h / 132);
      ellipse(p, 50, 117, 41, 38, '#300c17');
      for (let i = 0; i < 10; i++) ellipse(p, 17 + i * 7.3, 92 + Math.sin(i / 2) * 7, 7, 5, '#817463');
      ellipse(p, 50, 51, 30, 44, '#151016'); ellipse(p, 50, 57, 25, 32, '#af8975');
      p.fillStyle = '#08070a'; p.fillRect(29, 42, 17, 15); p.fillRect(55, 42, 17, 15);
      ellipse(p, 38, 48, 3.8, 3.5, '#c9ac83'); ellipse(p, 63, 48, 3.8, 3.5, '#c9ac83');
      p.fillStyle = '#08070a'; p.fillRect(38, 48, 2, 4); p.fillRect(62, 48, 2, 4);
      ellipse(p, 50, 62, 6, 5, '#301018'); ellipse(p, 50, 77, 12, open ? 15 : 4, '#030204');
      if (!open) {
        for (const side of [-1, 1]) {
          p.save(); p.translate(50 + side * 13, 61); p.rotate(side * .10);
          p.fillStyle = '#bc9983'; p.fillRect(-10, -20, 20, 40);
          for (let k = 0; k < 4; k++) line(p, -7 + k * 5, -17, -7 + k * 5, 6, '#69514a', 1);
          p.fillStyle = '#d1b6a1'; p.fillRect(-10, 23, 20, 27);
          for (let k = 0; k < 4; k++) { p.fillStyle = '#101015'; p.fillRect(-10, 22 + k * 8, 20, 5); }
          p.restore();
        }
      }
      p.restore();
    }
    function imageClown(source, box, alpha = 1, headAndBody = false) {
      p.save(); p.globalAlpha = clamp(alpha);
      if (headAndBody) {
        // Remove the reference's two raised palms before articulating new arms.
        // The original painted face, hair, cap and fur-trimmed red body remain.
        const {x, y, w, h} = box;
        p.beginPath();
        const outline = [[.35,.03],[.50,.005],[.66,.055],[.76,.18],[.77,.35],[.74,.50],
          [.78,.66],[.92,.88],[.96,1],[.06,1],[.13,.80],[.24,.65],[.25,.43],[.22,.22],[.28,.09]];
        outline.forEach(([u, v], i) => i ? p.lineTo(x + u * w, y + v * h) : p.moveTo(x + u * w, y + v * h));
        p.closePath(); p.clip();
      }
      try {
        if (source && (source === heldFrame || source.readyState >= 2 || source.naturalWidth > 0)) {
          // The source was filmed against black. Screen compositing lets that black
          // disappear into the theatre instead of exposing a rectangular video card.
          p.globalCompositeOperation = 'screen';
          p.drawImage(source, Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h));
        } else { fallbackUsed = true; emergencyClown(box, source === reveal); }
      } catch (_) { fallbackUsed = true; emergencyClown(box, source === reveal); }
      p.restore();
    }
    function film(time, opacity = 1) {
      // Sparse fixed pixels and a very gentle rolling scanline. No flashing overlay.
      p.globalAlpha = .12 * opacity; p.fillStyle = '#030106';
      for (let y = 0; y < ph; y += 3) p.fillRect(0, y, pw, 1);
      p.globalAlpha = 1;
      const y = Math.floor((time * 9) % (ph + 24)) - 12;
      p.fillStyle = `rgba(124,54,55,${.045 * opacity})`; p.fillRect(0, y, pw, 2);
    }
    function ritual(age, time) {
      const q = clamp((age - NORMAL.black) / .55), box = characterBox(1, .5, .52);
      let source = covered;
      if (video.readyState >= 2 && !videoFailed) {
        source = video; liveFrame = true;
        if (age > NORMAL.ritual - .20) {
          try { hold.drawImage(video, 0, 0, 240, 316); held = true; } catch (_) { /* Still fallback. */ }
        }
      } else {
        fallbackUsed = true;
        box.y += Math.sin(time * 2.1) * ph * .012; box.x += Math.sin(time * .81) * pw * .008;
      }
      imageClown(source, box, ease(q));
      // Low red reflected light is confined to the edges of the theatre.
      const haze = p.createLinearGradient(0, 0, pw, 0);
      haze.addColorStop(0, 'rgba(58,5,16,.20)'); haze.addColorStop(.28, '#00000000');
      haze.addColorStop(.72, '#00000000'); haze.addColorStop(1, 'rgba(58,5,16,.20)');
      p.fillStyle = haze; p.fillRect(0, 0, pw, ph); film(time);
    }
    function retreat(age, time) {
      const q = clamp((age - NORMAL.ritual) / (NORMAL.retreat - NORMAL.ritual));
      const box = characterBox(lerp(1, .17, ease(q)), .5, lerp(.52, .47, q));
      imageClown(held ? heldFrame : covered, box, (1 - q) ** 1.18);
      film(time, 1 - q);
    }
    function lunge(age, time) {
      const q = clamp((age - NORMAL.lunge) / (NORMAL.lift - NORMAL.lunge));
      // A single, readable approach. The peak is held long enough to see the face.
      const zoom = lerp(.26, W < 700 ? 2.12 : 2.75, out(q / .65));
      const box = characterBox(zoom, .5 + Math.sin(q * 7) * .009, .63);
      imageClown(reveal, box, out(q * 5));
      p.fillStyle = `rgba(111,11,24,${.13 * Math.sin(clamp(q) * Math.PI)})`; p.fillRect(0, 0, pw, ph);
      film(time, .7);
    }

    function sleeve(a, b, r) {
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
      p.save(); p.translate(a.x, a.y); p.rotate(angle);
      p.beginPath(); p.roundRect(-r, -r, len + r * 2, r * 2, r); p.fillStyle = '#09060b'; p.fill(); p.clip();
      p.fillStyle = '#b7a792'; p.fillRect(-r, -r * .80, len + r * 2, r * 1.60);
      const step = Math.max(4, r * .98);
      for (let x = -r; x < len + r; x += step * 1.8) {
        p.fillStyle = '#111017'; p.beginPath(); p.moveTo(x, -r); p.lineTo(x + step, -r);
        p.lineTo(x + step + r * .45, r); p.lineTo(x + r * .45, r); p.fill();
        line(p, x + step + .4, -r * .65, x + step + r * .45 + .4, r * .60, '#ded0b3', .65);
      }
      const shade = p.createLinearGradient(0, -r, 0, r);
      shade.addColorStop(0, '#0301068a'); shade.addColorStop(.40, '#00000000'); shade.addColorStop(1, '#09020dcc');
      p.fillStyle = shade; p.fillRect(-r, -r, len + r * 2, r * 2); p.restore();
    }
    function hand(x, y, size, angle = 0, gripping = false) {
      p.save(); p.translate(x, y); p.rotate(angle); p.scale(size, size);
      ellipse(p, 0, 0, 5.2, 6.7, '#3a171b'); ellipse(p, -.6, -.8, 4.4, 5.6, '#aa6550');
      for (let i = 0; i < 4; i++) {
        const x = -4.1 + i * 2.6, top = -6.8 - Math.sin(i * .9) * 2.5;
        p.beginPath(); p.moveTo(x, -.6); p.quadraticCurveTo(x - 1.1, top, x + (gripping ? 2.0 : -.5), top - (gripping ? -.6 : 3.2));
        p.strokeStyle = '#371318'; p.lineWidth = 3.1; p.lineCap = 'round'; p.stroke();
        p.strokeStyle = '#b6745a'; p.lineWidth = 2.0; p.stroke();
        line(p, x + (gripping ? 1.4 : -.6), top - (gripping ? -.5 : 2.4), x + (gripping ? 2.5 : -.6), top - (gripping ? .4 : 4.2), '#1a0d13', 1.25);
      }
      p.beginPath(); p.moveTo(-2, 3); p.quadraticCurveTo(-9, 0, -7, -4);
      p.strokeStyle = '#b6745a'; p.lineWidth = 2.8; p.stroke();
      line(p, -.8, .2, 1.7, 2.9, '#603023', .7); p.restore();
    }
    function bomb(x, y, r, angle, time) {
      p.save(); p.translate(x, y); p.rotate(angle);
      // A heavy cast-iron theatre prop: riveted band, worn ribs, collar, braided fuse.
      ellipse(p, r * .10, r * .17, r * 1.06, r * 1.06, '#080409');
      const metal = p.createRadialGradient(-r * .34, -r * .38, 0, 0, 0, r);
      metal.addColorStop(0, '#827b72'); metal.addColorStop(.22, '#4d4b4d'); metal.addColorStop(.55, '#29282e'); metal.addColorStop(.84, '#17131c'); metal.addColorStop(1, '#08060d');
      ellipse(p, 0, 0, r, r, metal);
      p.save(); p.beginPath(); p.arc(0, 0, r * .97, 0, TAU); p.clip();
      p.fillStyle = '#3a2f32'; p.fillRect(-r, -r * .12, r * 2, r * .25);
      line(p, -r, -r * .13, r, -r * .13, '#7e6555', Math.max(.6, r * .025));
      line(p, -r, r * .14, r, r * .14, '#0a080c', Math.max(.6, r * .03));
      for (let i = -2; i <= 2; i++) {
        const xx = i * r * .33;
        ellipse(p, xx, 0, Math.max(.8, r * .035), Math.max(.8, r * .035), '#a08c75');
        p.beginPath(); p.ellipse(xx * .67, 0, r * .47, r * .98, 0, -1.5, 1.5);
        p.strokeStyle = '#beb4a518'; p.lineWidth = Math.max(.5, r * .015); p.stroke();
      }
      // An etched skull mark is drawn by pixels, never a text/font glyph.
      const s = r * .038; p.save(); p.translate(-r * .15, r * .32); p.scale(s, s);
      p.fillStyle = '#9b382c'; p.fillRect(1, 0, 7, 6); p.fillRect(0, 1, 9, 3); p.fillRect(2, 6, 5, 2);
      p.fillStyle = '#211019'; p.fillRect(1, 2, 2, 2); p.fillRect(6, 2, 2, 2); p.fillRect(4, 4, 1, 2);
      p.fillRect(3, 7, 1, 2); p.fillRect(5, 7, 1, 2); p.restore(); p.restore();
      p.fillStyle = '#19121b'; p.fillRect(-r * .18, -r * 1.17, r * .36, r * .30);
      p.fillStyle = '#a18c6f'; p.fillRect(-r * .20, -r * 1.14, r * .40, r * .08);
      p.fillStyle = '#423e40'; p.fillRect(-r * .15, -r * 1.27, r * .30, r * .13);
      p.beginPath(); p.moveTo(0, -r * 1.24); p.bezierCurveTo(-r * .05, -r * 1.69, r * .49, -r * 1.3, r * .42, -r * 1.71);
      p.strokeStyle = '#1c1015'; p.lineWidth = Math.max(2, r * .1); p.stroke();
      p.strokeStyle = '#9a7f57'; p.lineWidth = Math.max(1, r * .045); p.stroke();
      const fx = r * .42, fy = -r * 1.71;
      ellipse(p, fx, fy, Math.max(1.3, r * .07), Math.max(1.4, r * .08), '#cb6437');
      p.fillStyle = '#e9b86e'; p.fillRect(fx - .5, fy - 1, 1.5, 1.5);
      for (let i = 0; i < 5; i++) {
        const a = i * 2.4 + time * 1.7, distance = (2 + i * .8) * (r / 17);
        p.fillStyle = i % 2 ? '#c6592a' : '#db9151';
        p.fillRect(Math.round(fx + Math.cos(a) * distance), Math.round(fy + Math.sin(a) * distance), 1, 1);
      }
      p.restore();
    }
    function armsAndBomb(box, age, time, quiet = false) {
      const s = Math.min(pw, ph), reach = clamp((age - NORMAL.lift) / (NORMAL.slam - NORMAL.lift));
      const slam = quiet ? 0 : clamp((age - NORMAL.slam) / (NORMAL.blast - NORMAL.slam));
      const shoulder = {x: box.x + box.w * .75, y: box.y + box.h * .79};
      let wrist, elbow, bx, by, r = s * .132, angle = -.22;
      const start = {x: box.x + box.w * .84, y: box.y + box.h * .45};
      if (reach < .55 && !quiet) {
        const q = ease(reach / .55);
        wrist = {x: lerp(start.x, pw * .74, q), y: lerp(start.y, -s * .14, q)};
        elbow = {x: lerp(box.x + box.w * .98, pw * .83, q), y: lerp(box.y + box.h * .70, ph * .35, q)};
        bx = wrist.x - s * .025; by = wrist.y - r * 1.15;
      } else {
        const q = quiet ? 1 : ease((reach - .55) / .45);
        wrist = {x: lerp(pw * .74, pw * .76, q), y: lerp(-s * .14, ph * .22, q)};
        elbow = {x: pw * .84, y: lerp(ph * .35, ph * .58, q)};
        bx = wrist.x - r * .30; by = wrist.y + r * .91; angle = lerp(-.22, .17, q);
      }
      if (slam > 0) {
        const pull = Math.sin(clamp(slam / .34) * Math.PI / 2);
        const force = clamp((slam - .28) / .72) ** 2.25;
        bx = lerp(pw * .76 + s * .05 * pull, pw * .50, force);
        by = lerp(ph * .22 + r * .91 - s * .045 * pull, ph * .58, force);
        r = lerp(r, s * .70, force); angle = lerp(.17, -.34, force);
        wrist = {x: bx + r * .28, y: by - r * .90};
        elbow = {x: lerp(pw * .84, pw * .88, force), y: lerp(ph * .58, ph * .31, force)};
      }
      const thickness = Math.max(4.5, s * .052);
      const leftShoulder = {x: box.x + box.w * .25, y: box.y + box.h * .79};
      const leftElbow = {x: box.x - box.w * .025, y: box.y + box.h * .95};
      const leftWrist = {x: box.x + box.w * .16, y: box.y + box.h * .67};
      sleeve(leftShoulder, leftElbow, thickness); sleeve(leftElbow, leftWrist, thickness * .88);
      hand(leftWrist.x, leftWrist.y - thickness * .3, thickness * .18, -.3);
      sleeve(shoulder, elbow, thickness); sleeve(elbow, wrist, thickness * .86);
      if (reach >= .54 || quiet) bomb(bx, by, r, angle, time);
      hand(wrist.x, wrist.y, Math.max(thickness * .17, r * .065), angle + .2, reach >= .5);
    }
    function bombScene(age, time, quiet = false) {
      const settle = quiet ? 1 : ease((age - NORMAL.lift) / .32);
      const zoom = lerp(W < 700 ? 2.12 : 2.75, 1.07, settle);
      const box = quiet ? characterBox(.92, .5, .52) : characterBox(zoom, .47, .55);
      // A maroon body silhouette makes the moving arm's attachment unmistakable.
      p.beginPath(); p.moveTo(box.x + box.w * .22, box.y + box.h * .80);
      p.lineTo(box.x + box.w * .80, box.y + box.h * .80);
      p.lineTo(box.x + box.w * .95, ph + 10); p.lineTo(box.x + box.w * .03, ph + 10);
      p.closePath(); p.fillStyle = '#190710'; p.fill();
      imageClown(reveal, box, 1, true); armsAndBomb(box, age, time, quiet); film(time, .7);
    }

    function stain(x, y, radius, value, index) {
      const color = value > .6 ? '#6d1322' : value > .3 ? '#4a0b1c' : '#310817';
      p.fillStyle = color;
      const r = Math.max(1, radius), seed = random(1904 + index);
      for (let i = 0; i < 10; i++) {
        const xx = x + (seed() - .5) * r * 1.9, yy = y + (seed() - .5) * r * 1.5;
        const sz = Math.max(1, r * (.22 + seed() * .7));
        p.fillRect(Math.round(xx - sz * .5), Math.round(yy - sz * .5), Math.ceil(sz), Math.ceil(sz * .9));
      }
      for (let i = 0; i < 5; i++) {
        const a = seed() * TAU, d = r * (1.25 + seed() * 1.5);
        p.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 1 + (seed() * 2 | 0), 1);
      }
    }
    function explosion(age, time, quiet = false) {
      const t = Math.max(0, age - NORMAL.blast), s = Math.min(pw, ph), x = pw * .5, y = ph * .58;
      const q = clamp(t / 1.7), glow = Math.max(0, 1 - t / .7);
      if (!quiet) {
        const fire = p.createRadialGradient(x, y, 0, x, y, s * (.28 + q));
        fire.addColorStop(0, `rgba(213,134,74,${glow * .80})`);
        fire.addColorStop(.29, `rgba(139,44,28,${glow * .72})`); fire.addColorStop(1, '#31041300');
        p.fillStyle = fire; p.fillRect(0, 0, pw, ph);
        if (t < .56) {
          // A single large, irregular hot bloom establishes the force before smoke
          // and shards overtake it. Amber and rust keep it away from a white flash.
          const radius = s * (.17 + out(t / .35) * .43), alpha = (1 - t / .56) * .88;
          for (let layer = 0; layer < 3; layer++) {
            p.beginPath();
            for (let i = 0; i <= 30; i++) {
              const a = i * TAU / 30, r = radius * (1 - layer * .18) * (i % 2 ? .72 : 1 + .11 * Math.sin(i * 7));
              const xx = x + Math.cos(a) * r, yy = y + Math.sin(a) * r;
              i ? p.lineTo(xx, yy) : p.moveTo(xx, yy);
            }
            p.closePath(); p.fillStyle = layer === 0 ? `rgba(127,34,26,${alpha})`
              : layer === 1 ? `rgba(180,69,34,${alpha})` : `rgba(211,133,66,${alpha})`;
            p.fill();
          }
        }
        // One expanding broken ring, not a series of fullscreen flashes.
        if (t < .45) {
          p.strokeStyle = `rgba(205,100,62,${(1 - t / .45) * .8})`; p.lineWidth = Math.max(1, s * .025 * (1 - q));
          p.beginPath(); const radius = s * (.12 + t * 1.50);
          for (let i = 0; i <= 34; i++) {
            const a = i * TAU / 34, r = radius * (i % 3 === 0 ? .95 : 1.04);
            i ? p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : p.moveTo(x + r, y);
          }
          p.stroke();
        }
      }
      for (const c of clouds) {
        const age = Math.max(0, t - c.offset), travel = (1 - Math.exp(-age * 1.9)) * s * c.speed * 1.6;
        const xx = x + Math.cos(c.angle) * travel, yy = y + Math.sin(c.angle) * travel - age * s * .035;
        const r = s * c.size * (age * 1.65 + .16);
        if (r <= .1) continue;
        const hot = !quiet && t < .55 && c.shade > .35;
        const alpha = clamp((1 - t / 3) * .9);
        const color = hot ? `rgba(${137 + c.shade * 70 | 0},${41 + c.shade * 40 | 0},30,${alpha})`
          : `rgba(${22 + c.shade * 25 | 0},${13 + c.shade * 8 | 0},${20 + c.shade * 9 | 0},${alpha})`;
        ellipse(p, xx, yy, r, r * (.65 + c.shape * .45), color);
        ellipse(p, xx - r * .35, yy - r * .35, r * .63, r * .70, color);
      }
      if (!quiet) {
        const palette = ['#24202a','#8e7c68','#4a2732','#9d3e2b','#39121f','#131018','#db9b57','#ae9a7a','#7f1727'];
        for (const f of fragments) {
          const travel = (1 - Math.exp(-t * f.drag * 2.5)) * s * f.speed;
          const xx = x + Math.cos(f.angle) * travel;
          const yy = y + Math.sin(f.angle) * travel + t * t * s * .07;
          const size = f.size * (1 - q * .45);
          p.save(); p.translate(Math.round(xx), Math.round(yy)); p.rotate(f.phase + t * f.spin);
          p.fillStyle = palette[f.color]; p.fillRect(-size * .5, -size, size, size * 2);
          if (f.color === 1 || f.color === 7) { p.fillStyle = '#191019'; p.fillRect(-size * .5, 0, size, size * .5); }
          p.restore();
        }
        p.globalAlpha = clamp(t * 4) * .37;
        for (const c of cracks) {
          const r = Math.min(pw, ph) * c.r;
          const mx = x + Math.cos(c.a + c.kink) * r * .45, my = y + Math.sin(c.a + c.kink) * r * .45;
          const ex = x + Math.cos(c.a) * r, ey = y + Math.sin(c.a) * r;
          p.beginPath(); p.moveTo(x, y); p.lineTo(mx, my); p.lineTo(ex, ey);
          p.strokeStyle = '#a86360'; p.lineWidth = .65; p.stroke();
          line(p, mx, my, mx + Math.cos(c.a + .5) * r * .30, my + Math.sin(c.a + .5) * r * .30, '#6d3e45', .55);
        }
        p.globalAlpha = 1;
      }
      stains.forEach((v, i) => {
        if (t < v.time) return;
        const a = t - v.time, grow = quiet ? ease(a / .8) : out(a / .10);
        const xx = v.x * pw, yy = v.y * ph, r = s * v.r * grow;
        stain(xx, yy, r, v.shade, i);
        if (a > .28) {
          const len = Math.min(v.length * ph, (a - .28) * ph * .055);
          p.fillStyle = v.shade > .5 ? '#5d1021' : '#3a0b1c';
          p.fillRect(Math.round(xx), Math.round(yy), Math.max(1, Math.round(r * .17)), Math.round(len));
          p.fillRect(Math.round(xx - r * .07), Math.round(yy + len), Math.max(1, Math.round(r * .22)), Math.max(1, Math.round(r * .28)));
        }
      });
      film(time, .3);
    }
    function reducedScene(age, time) {
      background(time * .15, .55);
      if (age < .4) return;
      if (age < 2.6) {
        const source = age < 1.8 ? covered : reveal;
        imageClown(source, characterBox(.92), Math.min(1, (age - .4) / .5));
      } else if (age < 3.65) {
        bombScene(NORMAL.slam, time * .15, true);
      } else {
        // In reduced motion the last frame gently becomes a stained dark curtain.
        explosion(NORMAL.blast + (age - 3.65), time * .15, true);
      }
      if (age > 4.35) { p.fillStyle = `rgba(1,0,3,${ease((age - 4.35) / .85)})`; p.fillRect(0, 0, pw, ph); }
    }
    function palette() {
      if (!pixelReadable) return;
      try {
        const image = p.getImageData(0, 0, pw, ph), data = image.data;
        for (let i = 0; i < data.length; i += 4) {
          // Keep warm bone, deep wine and charcoal distinct while reducing the
          // photographic footage's smooth gradients to visible pixel-art tones.
          data[i] = Math.round(data[i] / 11) * 11;
          data[i + 1] = Math.round(data[i + 1] / 12) * 12;
          data[i + 2] = Math.round(data[i + 2] / 13) * 13;
        }
        p.putImageData(image, 0, 0);
      } catch (_) { pixelReadable = false; /* Nearest-neighbour rasterisation still works. */ }
    }
    function draw({age = 0, time = age} = {}) {
      if (disposed || !main || !p) return;
      if (!preparePromise) prepare();
      currentAge = Math.max(0, age); cue(currentAge); syncVideo(currentAge);
      p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = 'source-over';
      if (reduced) {
        phase = currentAge < .4 ? 'black' : currentAge < 1.8 ? 'ritual' : currentAge < 2.6 ? 'reveal' : currentAge < 3.65 ? 'bomb' : 'dissolve';
        reducedScene(currentAge, time);
      } else {
        background(time, currentAge > NORMAL.retreat && currentAge < NORMAL.lunge ? .10 : 1);
        if (currentAge < NORMAL.black) phase = 'black';
        else if (currentAge < NORMAL.ritual) { phase = 'ritual'; ritual(currentAge, time); }
        else if (currentAge < NORMAL.retreat) { phase = 'retreat'; retreat(currentAge, time); }
        else if (currentAge < NORMAL.lunge) { phase = 'blackout'; p.fillStyle = '#010002'; p.fillRect(0, 0, pw, ph); }
        else if (currentAge < NORMAL.lift) { phase = 'lunge'; lunge(currentAge, time); }
        else if (currentAge < NORMAL.blast) { phase = currentAge < NORMAL.slam ? 'bomb-lift' : 'bomb-slam'; bombScene(currentAge, time); }
        else {
          phase = currentAge < NORMAL.dissolve ? 'blast' : 'dissolve'; explosion(currentAge, time);
          if (currentAge >= NORMAL.dissolve) {
            p.fillStyle = `rgba(2,0,4,${ease((currentAge - NORMAL.dissolve) / (NORMAL.end - NORMAL.dissolve))})`;
            p.fillRect(0, 0, pw, ph);
          }
        }
      }
      palette();
      main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
      main.imageSmoothingEnabled = false; main.clearRect(0, 0, canvas.width, canvas.height);
      main.drawImage(pixel, 0, 0, canvas.width, canvas.height);
    }
    function destroy() {
      if (disposed) return; disposed = true; video.pause();
      document.removeEventListener('visibilitychange', visibility);
      for (const cancel of [...cleanups]) cancel(); cleanups.clear();
      video.removeAttribute('src'); video.load(); covered.removeAttribute('src'); reveal.removeAttribute('src');
      pixel.width = pixel.height = heldFrame.width = heldFrame.height = 1;
    }
    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {
      prepare, resize, draw, destroy,
      suspend: () => { suspended = true; video.pause(); },
      resume: () => { suspended = false; },
      duration: reduced ? 5.2 : NORMAL.end,
      state: () => ({phase, age: currentAge, prepared, disposed, videoReady: video.readyState >= 2,
        videoFailed, videoPlaying: !video.paused, videoTime: video.currentTime, liveFrame, suspended,
        fallbackUsed, width: W, height: H, pixelWidth: pw, pixelHeight: ph, cues: [...fired]})
    };
  };
})();
