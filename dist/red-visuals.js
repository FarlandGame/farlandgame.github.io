/* The crimson observatory. Original canvas artwork, deterministic textures, no remote assets. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const clamp = (n, low = 0, high = 1) => Math.max(low, Math.min(high, n));
  const mix = (a, b, q) => a + (b - a) * q;
  const smooth = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const easeOut = q => 1 - (1 - clamp(q)) ** 3;
  function random(seed) {
    let value = seed >>> 0;
    return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
  }
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    return c;
  }
  function oval(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), 0, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  }

  function tint(from, to, amount) {
    const a = from.match(/\w\w/g).map(v => parseInt(v, 16)), b = to.match(/\w\w/g).map(v => parseInt(v, 16));
    return `rgb(${a.map((v, i) => Math.round(mix(v, b[i], amount))).join(',')})`;
  }
  // The actual final image is rasterized to large square pixels and a fixed horror
  // palette. This is separate from the detailed drawing surface: scanlines alone
  // did not produce the deliberately low-resolution look of the requested scene.
  const horrorPalette = (() => {
    const ramps=[['020104','31101c'],['18040d','a92345'],['4b1427','ee6873'],['6e3344','e7a594'],['4c343d','f1d8be']];
    const values=[];
    for(const [from,to]of ramps){const a=from.match(/\w\w/g).map(v=>parseInt(v,16)),b=to.match(/\w\w/g).map(v=>parseInt(v,16));for(let i=0;i<21;i++)values.push(a.map((v,k)=>Math.round(mix(v,b[k],i/20))));}
    return values;
  })();
  let paletteLookup;
  function getPaletteLookup() {
    if (paletteLookup) return paletteLookup;
    paletteLookup = new Uint8Array(32768 * 3);
    for (let r = 0; r < 32; r++) for (let g = 0; g < 32; g++) for (let b = 0; b < 32; b++) {
      let closest = 0, best = Infinity;
      for (let i = 0; i < horrorPalette.length; i++) {
        const c = horrorPalette[i], dr = r * 8 + 4 - c[0], dg = g * 8 + 4 - c[1], db = b * 8 + 4 - c[2];
        const difference = dr * dr * .85 + dg * dg * 1.15 + db * db;
        if (difference < best) { best = difference; closest = i; }
      }
      const offset = ((r << 10) | (g << 5) | b) * 3;
      paletteLookup.set(horrorPalette[closest], offset);
    }
    return paletteLookup;
  }

  function irisTexture(angry) {
    const image = surface(320, 320), p = image.getContext('2d');
    const r = random(174229), cx = 160, cy = 160, R = 151;
    const base = p.createRadialGradient(cx, cy, 23, cx, cy, R);
    base.addColorStop(0, angry ? '#4a1515' : '#3a2729');
    base.addColorStop(.24, angry ? '#bc3e35' : '#9d6d57');
    base.addColorStop(.50, angry ? '#802523' : '#70514a');
    base.addColorStop(.78, angry ? '#9a302d' : '#6f4a43');
    base.addColorStop(.94, angry ? '#461219' : '#35252c');
    base.addColorStop(1, '#0b090f');
    oval(p, cx, cy, R, R, base);
    p.save(); p.beginPath(); p.arc(cx, cy, R, 0, TAU); p.clip();
    // Radial crypts, delicate stromal filaments and irregular collarette. These are drawn
    // once at full resolution, then sampled by the low resolution scene surface.
    for (let i = 0; i < 1450; i++) {
      const a = i * TAU / 1450 + r() * .012, bend = (r() - .5) * .068;
      const inner = 28 + r() * 40, end = R * (.72 + r() * .29);
      const light = r(), alpha = .12 + r() * .49;
      p.strokeStyle = light > .58
        ? (angry ? `rgba(255,${100 + (r() * 65 | 0)},${72 + (r() * 40 | 0)},${alpha})` : `rgba(221,${160 + (r() * 49 | 0)},${126 + (r() * 47 | 0)},${alpha})`)
        : `rgba(16,6,13,${alpha * .78})`;
      p.lineWidth = .30 + r() * 1.12;
      p.beginPath(); p.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      p.bezierCurveTo(cx + Math.cos(a + bend) * R * .46, cy + Math.sin(a + bend) * R * .46,
        cx + Math.cos(a - bend * .6) * R * .78, cy + Math.sin(a - bend * .6) * R * .78,
        cx + Math.cos(a) * end, cy + Math.sin(a) * end);
      p.stroke();
    }
    for (let j = 0; j < 5; j++) {
      p.beginPath();
      for (let i = 0; i <= 360; i++) {
        const a = i * TAU / 360, n = R * (.38 + j * .11) + Math.sin(a * 31 + j) * 1.8 + Math.sin(a * 17) * 1.2;
        const x = cx + Math.cos(a) * n, y = cy + Math.sin(a) * n;
        if (i) p.lineTo(x, y); else p.moveTo(x, y);
      }
      p.strokeStyle = j % 2 ? '#0e050d46' : '#f3a08736'; p.lineWidth = .55; p.stroke();
    }
    for (let i = 0; i < 180; i++) {
      const a = r() * TAU, rad = 47 + r() * 88;
      p.save(); p.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); p.rotate(a);
      oval(p, 0, 0, .6 + r() * 1.2, 1 + r() * 2.3, `rgba(18,6,12,${.16 + r() * .4})`); p.restore();
    }
    p.restore();
    return image;
  }

  // Detailed iris artwork is baked once. Its circular limbus stays thin, so the
  // clipped iris reads as a human eye rather than two dark vertical bars.
  function humanIrisTexture(angry) {
    const image=surface(512,512),q=image.getContext('2d'),rnd=random(90417),R=244,c=256;
    const base=q.createRadialGradient(c,c,22,c,c,R);
    for(const [at,normal,hot] of [[0,'#2d101a','#38020c'],[.24,'#ca9b75','#e78369'],[.40,'#b97962','#d74747'],[.63,'#7b4542','#ae2438'],[.84,'#874744','#c03842'],[.97,'#5e2a35','#6a1228'],[1,'#21101c','#2d0715']])base.addColorStop(at,angry?hot:normal);
    oval(q,c,c,R,R,base);q.save();q.beginPath();q.arc(c,c,R,0,TAU);q.clip();
    for(let i=0;i<680;i++){
      const a=i/680*TAU+(rnd()-.5)*.004,from=56+rnd()*58,to=R*(.87+rnd()*.13),bend=(rnd()-.5)*.10;
      const x=r=>c+Math.cos(a+bend*Math.sin(r/R*Math.PI))*r,y=r=>c+Math.sin(a+bend*Math.sin(r/R*Math.PI))*r;
      q.beginPath();q.moveTo(x(from),y(from));q.bezierCurveTo(x(R*.46),y(R*.46),x(R*.74),y(R*.74),x(to),y(to));
      q.strokeStyle=angry?'#3504118c':'#2914208c';q.lineWidth=1.5+rnd()*1.8;q.stroke();
      q.beginPath();q.moveTo(x(from)+.8,y(from));q.bezierCurveTo(x(R*.47)+.4,y(R*.47),x(R*.77)+.6,y(R*.77),x(to),y(to));
      q.strokeStyle=angry?`rgba(255,${125+rnd()*80|0},${106+rnd()*69|0},${.24+rnd()*.5})`:`rgba(244,${177+rnd()*47|0},${145+rnd()*44|0},${.18+rnd()*.38})`;q.lineWidth=.4+rnd()*.9;q.stroke();
      if(i%3===0){const split=R*(.55+rnd()*.22);q.beginPath();q.moveTo(x(split),y(split));q.quadraticCurveTo(c+Math.cos(a+.045)*R*.77,c+Math.sin(a+.045)*R*.77,c+Math.cos(a+.022)*to,c+Math.sin(a+.022)*to);q.lineWidth=.45;q.stroke();}
    }
    for(let i=0;i<2000;i++){
      const a=rnd()*TAU,r=R*(.34+rnd()*.64),len=5+rnd()*45;
      q.strokeStyle=rnd()>.5?(angry?'#f7b19b36':'#e9c6a93a'):'#1409164a';q.lineWidth=.25+rnd()*.5;
      q.beginPath();q.moveTo(c+Math.cos(a)*r,c+Math.sin(a)*r);q.lineTo(c+Math.cos(a+.006)*(r+len),c+Math.sin(a+.006)*(r+len));q.stroke();
    }
    // Irregular crypts and a scalloped collarette interrupt the regular spokes.
    for(let j=0;j<90;j++){
      const a=rnd()*TAU,r=R*(.38+rnd()*.20);q.save();q.translate(c+Math.cos(a)*r,c+Math.sin(a)*r);q.rotate(a);
      oval(q,0,0,3+rnd()*8,1+rnd()*2.2,angry?'#53091c99':'#37212b99');q.restore();
    }
    // Short, broken contraction furrows cross the radial fibres. Their irregular
    // spacing gives the iris tissue depth without turning it into a target pattern.
    for(let j=0;j<68;j++){
      const a=rnd()*TAU,r=R*(.62+rnd()*.29),span=.14+rnd()*.43;
      q.beginPath();for(let k=0;k<=24;k++){const t=k/24,angle=a+span*t,rr=r+Math.sin(angle*23+j)*1.8;
        q[k?'lineTo':'moveTo'](c+Math.cos(angle)*rr,c+Math.sin(angle)*rr);}
      q.strokeStyle=angry?'#35081962':'#26112356';q.lineWidth=.7+rnd()*.8;q.stroke();
      q.strokeStyle=angry?'#f8aa9335':'#e6bfa036';q.lineWidth=.35;q.stroke();
    }
    for(let j=0;j<3;j++){
      q.beginPath();for(let i=0;i<=500;i++){const a=i/500*TAU,r=R*(.395+j*.027)+Math.sin(a*43)*2.7+Math.sin(a*79)*1.3;const x=c+Math.cos(a)*r,y=c+Math.sin(a)*r;q[i?'lineTo':'moveTo'](x,y);}
      q.strokeStyle=j===1?(angry?'#ffc1a572':'#ebc4a566'):'#49102078';q.lineWidth=j===1?1.1:1.8;q.stroke();
    }
    const ring=q.createRadialGradient(c,c,R*.975,c,c,R);ring.addColorStop(0,'#18050e00');ring.addColorStop(1,'#170810c0');oval(q,c,c,R,R,ring);
    q.restore();return image;
  }

  window.createFarlandRedVisuals = (canvas, {reduced = false} = {}) => {
    const main = canvas.getContext('2d', {alpha: true});
    if (!main) return {resize() {}, draw() {}, eyeBounds: () => ({x: .39, y: .49, rx: .29, ry: .18}), destroy() {}};
    const pixel = surface(640, 360), p = pixel.getContext('2d', {alpha: false});
    const backdrop = surface(640, 360), back = backdrop.getContext('2d', {alpha: false});
    const presentation = surface(320, 180), screen = presentation.getContext('2d', {alpha: false, willReadFrequently: true});
    const lastDestruction = surface(1, 1), fracture = lastDestruction.getContext('2d');
    const calmIris = irisTexture(false), hotIris = irisTexture(true);
    const detailedIris=humanIrisTexture(false), detailedRedIris=humanIrisTexture(true);
    const humanBackdrop=surface(640,360), skin=humanBackdrop.getContext('2d',{alpha:false});
    const rng = random(845311);
    const fibers = Array.from({length: 1200}, () => ({x: rng() * 2 - 1, y: rng() * 2 - 1, a: rng(), n: rng()}));
    const vessels = Array.from({length: 30}, (_, i) => ({
      side: i % 2 ? 1 : -1, u: .18 + rng() * .81, v: (rng() - .5) * 1.42,
      angle: rng() * TAU, reach: .20 + rng() * .40, branches: 1 + (rng() * 3 | 0), phase: rng() * TAU
    }));
    // Independent seed: the established destruction particles and knife cuts do not change.
    const bloodRandom = random(782031);
    const bloodVessels = Array.from({length: 18}, (_, i) => ({
      side: i % 2 ? 1 : -1, u: .4 + bloodRandom() * .58, v: (bloodRandom() - .5) * 1.6,
      angle: (bloodRandom() - .5) * 1.4, reach: .32 + bloodRandom() * .44, phase: bloodRandom() * TAU
    }));
    const capillaryRandom=random(419803);
    const capillaries=Array.from({length:46},(_,i)=>({side:i%2?1:-1,
      start:.76+capillaryRandom()*.22,y:(capillaryRandom()-.5)*1.6,
      reach:.12+capillaryRandom()*.25,bend:(capillaryRandom()-.5)*.8,
      fork:.32+capillaryRandom()*.34,light:capillaryRandom()}));
    const edgeNoise = Array.from({length: 3300}, () => ({x: rng(), y: rng(), size: rng(), light: rng(), phase: rng() * TAU}));
    const debris = Array.from({length: 155}, (_, i) => ({
      x: rng(), y: .25 + rng() * .35, vx: (rng() - .5) * 1.4, vy: -.12 - rng() * .33,
      spin: (rng() - .5) * 15, size: .002 + rng() * .009, delay: rng() * .74, color: i % 8,
      texture: i % 3
    }));
    const knifeCuts = Array.from({length: 13}, (_, i) => ({
      at: .08 + i * .112, fromLeft: i % 2 === 0, y: .14 + rng() * .69,
      angle: (rng() - .5) * .78, target: .25 + rng() * .5, size: .09 + rng() * .045
    }));
    let W = 1, H = 1, dpr = 1, pw = 640, ph = 360, mobile = false, disposed = false;
    let bx = .39, by = .49, brx = .30, bry = .18;
    let gazeX = 0, gazeY = 0, lastTime = 0, lastPhase = '', splitReady = false;
    let previousNear = 0, nearGlitchAt = -10;
    let shards = [];

    function eyeShape(cx, cy, rx, ry, open, anger) {
      const lift = ry * open, squint = 1 - anger * .43;
      p.beginPath();
      p.moveTo(cx - rx, cy + ry * .06);
      p.bezierCurveTo(cx - rx * .65, cy - lift * (.91 * squint + anger * .09), cx + rx * .44, cy - lift * (1.14 * squint - anger * .08), cx + rx, cy - ry * .02);
      p.bezierCurveTo(cx + rx * .58, cy + lift * .80, cx - rx * .43, cy + lift * .91, cx - rx, cy + ry * .06);
      p.closePath();
    }

    function rebuildBackdrop() {
      backdrop.width = pw; backdrop.height = ph;
      const gx = pw * bx, gy = ph * by, rx = pw * brx, ry = ph * bry;
      back.fillStyle = '#08070b'; back.fillRect(0, 0, pw, ph);
      const g = back.createRadialGradient(gx, gy, rx * .15, gx, gy, rx * 1.8);
      g.addColorStop(0, '#431c24'); g.addColorStop(.34, '#24121b'); g.addColorStop(.65, '#100b11'); g.addColorStop(1, '#08070b');
      back.fillStyle = g; back.fillRect(0, 0, pw, ph);
      // Stippled film/skin just outside the almond. Density follows the organic socket,
      // leaving black negative space for the actual interface panel.
      for (const n of edgeNoise) {
        const x = n.x * pw, y = n.y * ph;
        const ex = (x - gx) / (rx * 1.16), ey = (y - gy) / (ry * 1.25);
        const ell = ex * ex + ey * ey;
        const scatter = Math.max(0, 1 - Math.abs(ell - 1.12) / .95);
        if (scatter < .05 || (mobile && y > ph * .59) || (!mobile && x > pw * .74)) continue;
        const a = scatter * (.055 + n.light * .27);
        back.fillStyle = `rgba(${128 + (n.light * 85 | 0)},${62 + (n.light * 59 | 0)},${64 + (n.light * 60 | 0)},${a})`;
        const s = 1 + (n.size * 3 | 0);
        back.fillRect(Math.floor(x), Math.floor(y), s * (n.size > .85 ? 3 : 1), s);
      }
      // Faint framing ticks are part of the specimen view, not UI copy.
      back.strokeStyle = '#b2716b22'; back.lineWidth = .6;
      const left = gx - rx * 1.12, right = gx + rx * 1.12, top = gy - ry * 1.51, bottom = gy + ry * 1.5;
      for (const [x, y, sx, sy] of [[left, top, 1, 1], [right, top, -1, 1], [left, bottom, 1, -1], [right, bottom, -1, -1]]) {
        back.beginPath(); back.moveTo(x, y + sy * 8); back.lineTo(x, y); back.lineTo(x + sx * 12, y); back.stroke();
      }
    }

    function createShards() {
      const r = random(4429), cols = 8, rows = 5, points = [];
      for (let y = 0; y <= rows; y++) {
        points[y] = [];
        for (let x = 0; x <= cols; x++) points[y][x] = [
          x === 0 ? 0 : x === cols ? W : W * (x / cols + (r() - .5) * .065),
          y === 0 ? 0 : y === rows ? H : H * (y / rows + (r() - .5) * .09)
        ];
      }
      shards = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const a = points[y][x], b = points[y][x + 1], c = points[y + 1][x + 1], d = points[y + 1][x];
        for (const poly of [[a, b, c], [a, c, d]]) shards.push({
          poly, cx: poly.reduce((n, q) => n + q[0], 0) / 3, cy: poly.reduce((n, q) => n + q[1], 0) / 3,
          delay: .5 + r() * .62, vx: (r() - .5) * W * .26, vy: (-.3 + r() * .22) * H,
          rotate: (r() - .5) * 1.4, light: r()
        });
      }
    }

    function resize(width, height) {
      if (disposed) return;
      W = Math.max(1, width); H = Math.max(1, height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      mobile = W <= 760;
      bx = mobile ? .5 : .385; by = mobile ? .305 : .47;
      // Match the real console's clamp(260px,25vw,340px) and its 4% right margin.
      // Near the desktop breakpoint a fixed eye width would extend into that panel.
      const consoleWidth = clamp(W * .25, 260, 340);
      const clearRight = .96 - consoleWidth / W - bx - 14 / W;
      brx = mobile ? .445 : Math.max(.15, Math.min(.315, (W - 330) / W * .435, clearRight));
      bry = Math.min(mobile ? .145 : .235, W * brx * .49 / H);
      // Keep square pixels even when the viewport aspect ratio changes.
      pw = Math.max(320, Math.min(700, Math.round(W / (mobile ? 1.45 : 2.0))));
      ph = Math.max(180, Math.round(pw * H / W));
      pixel.width = pw; pixel.height = ph;
      lastDestruction.width = Math.round(W * dpr); lastDestruction.height = Math.round(H * dpr);
      splitReady = false; rebuildBackdrop(); rebuildHumanBackdrop(); createShards();
      main.imageSmoothingEnabled = false;
    }

    function vessel(x, y, direction, length, angle, branchCount, alpha, width, phase) {
      const dx = Math.cos(angle) * length * direction, dy = Math.sin(angle) * length * .35;
      p.beginPath(); p.moveTo(x, y);
      p.bezierCurveTo(x + dx * .32, y + dy * .4 + Math.sin(phase) * length * .09,
        x + dx * .69, y + dy - Math.cos(phase) * length * .08, x + dx, y + dy);
      p.strokeStyle = `rgba(118,17,28,${alpha})`; p.lineWidth = width; p.stroke();
      for (let j = 0; j < branchCount; j++) {
        const at = .30 + j * .19, xx = x + dx * at, yy = y + dy * at;
        const turn = (j % 2 ? 1 : -1) * (.7 + Math.sin(phase + j) * .4);
        p.beginPath(); p.moveTo(xx, yy);
        p.quadraticCurveTo(xx + dx * .17, yy + length * turn * .12, xx + dx * .30, yy + length * turn * .23);
        p.strokeStyle = `rgba(134,23,35,${alpha * .68})`; p.lineWidth = Math.max(.25, width * .58); p.stroke();
      }
    }

    function blinkAt(time) {
      if (reduced) return 1;
      const cycle = time % 9.2;
      const dip = (start, width) => { const q = (cycle - start) / width; return q > 0 && q < 1 ? Math.sin(q * Math.PI) ** 2 : 0; };
      return 1 - Math.max(dip(3.13, .22), dip(6.42, .24), dip(6.82, .18)) * .985;
    }

    function presentEye(anger, victory, age) {
      const corruption = Math.floor(clamp(anger) * 4) / 4;
      const width = Math.round(clamp(W / (mobile ? 1.85 : 3.0), mobile ? 154 : 292, mobile ? 212 : 468) * (1 - corruption * .08));
      const height = Math.max(1, Math.round(width * H / W));
      if (presentation.width !== width || presentation.height !== height) {
        presentation.width = width; presentation.height = height;
      }
      screen.imageSmoothingEnabled = true;
      screen.drawImage(pixel, 0, 0, width, height);
      const frame = screen.getImageData(0, 0, width, height), data = frame.data, lookup = getPaletteLookup();
      // A quiet coordinate hash avoids the repeating 4x4 checkerboard that can
      // otherwise show through the skin while retaining a stable pixel palette.
      for (let y = 0, offset = 0; y < height; y++) for (let x = 0; x < width; x++, offset += 4) {
        const noise=(Math.imul(x+17,1973)^Math.imul(y+31,9277)^Math.imul(x*y+11,26699))>>>0;
        const grain=(((noise^(noise>>>7))&15)-7.5)*.105;
        const r = clamp(data[offset] + grain, 0, 255) >> 3;
        const g = clamp(data[offset + 1] + grain, 0, 255) >> 3;
        const b = clamp(data[offset + 2] + grain, 0, 255) >> 3;
        const index = ((r << 10) | (g << 5) | b) * 3;
        data[offset] = lookup[index]; data[offset + 1] = lookup[index + 1]; data[offset + 2] = lookup[index + 2];
      }
      screen.putImageData(frame, 0, 0);
      main.imageSmoothingEnabled = false;
      main.drawImage(presentation, 0, 0, W, H);
      if (victory && age >= 2.30) { main.fillStyle = '#000'; main.fillRect(0, 0, W, H); }
    }

    function web(x, y, sx, sy, strength, time) {
      p.save(); p.translate(x, y); p.scale(sx, sy);
      const span = Math.min(pw * .22, ph * .25);
      p.strokeStyle = `rgba(203,174,172,${strength})`; p.lineWidth = .42;
      const rays = 7;
      for (let i = 0; i < rays; i++) {
        const a = .03 + i / (rays - 1) * 1.5;
        p.beginPath(); p.moveTo(0, 0); p.lineTo(Math.cos(a) * span, Math.sin(a) * span); p.stroke();
      }
      for (let k = 1; k < 8; k++) {
        const rad = span * (k / 8) ** 1.15;
        for (let i = 0; i < rays - 1; i++) {
          const a = .03 + i / (rays - 1) * 1.5, b = .03 + (i + 1) / (rays - 1) * 1.5;
          p.beginPath(); p.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          p.quadraticCurveTo(Math.cos((a + b) / 2) * rad * .90, Math.sin((a + b) / 2) * rad * .90,
            Math.cos(b) * rad, Math.sin(b) * rad); p.stroke();
        }
      }
      p.restore();
    }

    function spider(x, y, size, phase, time, alpha) {
      const sway = reduced ? 0 : Math.sin(time * .62 + phase) * 1.3;
      p.strokeStyle = `rgba(167,142,143,${alpha * .33})`; p.lineWidth = .4;
      p.beginPath(); p.moveTo(x - sway, 0); p.lineTo(x + sway, y); p.stroke();
      p.save(); p.translate(x + sway, y); p.fillStyle = '#100a10'; p.strokeStyle = `rgba(183,139,145,${alpha})`; p.lineWidth = .6;
      for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
        const wave = reduced ? 0 : Math.sin(time * 1.6 + i + phase) * .18;
        p.beginPath(); p.moveTo(side * size * .2, size * (.12 + i * .04));
        p.lineTo(side * size * (.9 + i * .08), size * (-.7 + i * .40 + wave));
        p.lineTo(side * size * (1.2 - i * .1), size * (.28 + i * .22)); p.stroke();
      }
      oval(p, 0, size * .36, size * .5, size * .65, '#21111a');
      oval(p, 0, -size * .14, size * .31, size * .32, '#3a1c24');
      p.fillStyle = '#b54c4d'; p.fillRect(-.65, -size * .22, .45, .45); p.fillRect(.3, -size * .22, .45, .45);
      p.restore();
    }

    function drawTransitionEye({phase = 'eye', age = 2, time = 0, pointer, anger = 0, hit = 0, victory = false}) {
      const splitting = phase === 'split';
      anger = clamp(anger); hit = reduced ? 0 : clamp(hit);
      p.setTransform(1, 0, 0, 1, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = 'source-over';
      p.drawImage(backdrop, 0, 0);
      const cx = pw * bx, cy = ph * by, rx = pw * brx, ry = ph * bry;
      const pointerX = pointer?.active ? clamp(pointer.x, -.2, 1.2) : bx + Math.sin(time * .19) * .065;
      const pointerY = pointer?.active ? clamp(pointer.y, -.2, 1.2) : by + Math.sin(time * .27) * .045;
      const near = pointer?.active ? clamp(1 - Math.hypot((pointerX - bx) / brx, (pointerY - by) / (bry * 1.8)) / 1.35) : .15;
      const dt = clamp(time - lastTime, 0, .08); lastTime = time;
      const follow = lastPhase !== 'eye' && lastPhase !== 'victory' ? 1 : 1 - Math.exp(-dt * 9);
      gazeX = mix(gazeX, clamp((pointerX - bx) / brx, -1, 1) * rx * .17, follow);
      gazeY = mix(gazeY, clamp((pointerY - by) / (bry * 2), -1, 1) * ry * .20, follow);
      const open = reduced || victory ? 1 : smooth(age / 1.28) * blinkAt(time);
      const eyeOpen = victory ? open * (1 - smooth((age - 1.25) / .50)) : open;
      const ix = cx + gazeX, iy = cy + gazeY, irisR = ry * .93;
      const pupilR = irisR * clamp(.37 - near * .185 - anger * .045, .12, .39);

      // The socket has several translucent tissue planes instead of a flat eye icon.
      const socket = p.createRadialGradient(cx, cy, ry * .55, cx, cy, rx * 1.22);
      socket.addColorStop(0, '#130a11'); socket.addColorStop(.42, '#3b2028'); socket.addColorStop(.67, '#21131d'); socket.addColorStop(1, '#08070b00');
      oval(p, cx, cy, rx * 1.24, ry * 2.12, socket);
      p.save(); eyeShape(cx, cy, rx, ry, eyeOpen, anger); p.clip();
      const sclera = p.createRadialGradient(cx - rx * .18, cy + ry * .1, ry * .05, cx, cy - ry * .2, rx);
      const blood = smooth(anger * 1.10);
      sclera.addColorStop(0, tint('ded5bd', 'cf7060', blood));
      sclera.addColorStop(.34, tint('cdc0ac', 'b54948', blood));
      sclera.addColorStop(.65, tint('a9988c', '8b2131', blood));
      sclera.addColorStop(.88, tint('6d4b4d', '590e23', blood));
      sclera.addColorStop(1, tint('48232e', '310b1b', blood));
      p.fillStyle = sclera; p.fillRect(cx - rx, cy - ry * 1.4, rx * 2, ry * 2.8);
      // Individually seeded translucent specks create tactile film grain. No frame noise.
      for (const f of fibers) {
        const x = cx + f.x * rx, y = cy + f.y * ry;
        p.fillStyle = f.a > .5 ? `rgba(254,238,218,${f.n * .11})` : `rgba(70,23,31,${f.n * .16})`;
        p.fillRect(x | 0, y | 0, f.a > .92 ? 2 : 1, .6);
      }
      for (const v of vessels) {
        const x = cx + v.side * rx * (.59 + v.u * .39), y = cy + v.v * ry;
        vessel(x, y, -v.side, rx * v.reach, Math.cos(v.angle) * .8, v.branches,
          splitting ? .10 : .18 + anger * .78, splitting ? .36 : .65 + anger * 2.4, v.phase);
      }
      if (anger > .25) for (const v of bloodVessels) {
        const x = cx + v.side * rx * v.u, y = cy + v.v * ry;
        vessel(x, y, -v.side, rx * v.reach, v.angle, 3, smooth((anger - .25) / .60) * .78, .6 + anger * 1.9, v.phase);
      }
      // A subtle pink caruncle in the near corner and a wet lower tear line.
      oval(p, cx - rx * .955, cy + ry * .04, rx * .066, ry * .145, '#82454d');
      oval(p, cx - rx * .964, cy + ry * .015, rx * .035, ry * .055, '#cf9a91');
      oval(p, ix, iy, irisR, irisR, '#110b12');
      p.drawImage(calmIris, ix - irisR, iy - irisR, irisR * 2, irisR * 2);
      p.globalAlpha = splitting ? .15 : clamp(.22 + anger * 1.22); p.drawImage(hotIris, ix - irisR, iy - irisR, irisR * 2, irisR * 2); p.globalAlpha = 1;
      if (anger > .45) {
        const fever = p.createRadialGradient(ix, iy, pupilR * 1.2, ix, iy, irisR);
        fever.addColorStop(0, `rgba(196,24,42,${(anger - .45) * .55})`);
        fever.addColorStop(.65, `rgba(191,26,38,${(anger - .45) * .30})`); fever.addColorStop(1, '#35051e00');
        oval(p, ix, iy, irisR, irisR, fever);
      }
      const limbal = p.createRadialGradient(ix, iy, irisR * .81, ix, iy, irisR * 1.03);
      limbal.addColorStop(0, '#09070d00'); limbal.addColorStop(.7, '#0b070f66'); limbal.addColorStop(1, '#0a060c');
      oval(p, ix, iy, irisR * 1.03, irisR * 1.03, limbal);
      const pupil = p.createRadialGradient(ix - pupilR * .14, iy + pupilR * .1, pupilR * .12, ix, iy, pupilR * 1.22);
      pupil.addColorStop(0, '#010104'); pupil.addColorStop(.68, '#020207'); pupil.addColorStop(.86, '#08040a'); pupil.addColorStop(1, '#1b090eaa');
      oval(p, ix, iy, pupilR * 1.22, pupilR * 1.22, pupil);
      // Pigment frill follows the changing pupil radius.
      p.strokeStyle = '#19070ca0'; p.lineWidth = .7;
      for (let k = 0; k < 95; k++) {
        const a = k * TAU / 95, length = irisR * (.035 + .022 * Math.sin(k * 12.73));
        p.beginPath(); p.moveTo(ix + Math.cos(a) * pupilR * 1.02, iy + Math.sin(a) * pupilR * 1.02);
        p.lineTo(ix + Math.cos(a + .01) * (pupilR + length), iy + Math.sin(a + .01) * (pupilR + length)); p.stroke();
      }
      if (anger > .25) {
        const red = p.createRadialGradient(ix, iy, pupilR * .13, ix, iy, pupilR * .9);
        red.addColorStop(0, `rgba(111,11,26,${anger * .24})`); red.addColorStop(1, '#17030a00');
        oval(p, ix, iy, pupilR * .95, pupilR * .95, red);
      }
      // Reflected rectangular lights give the curved cornea scale and moisture.
      p.save(); p.translate(ix - irisR * .34, iy - irisR * .35); p.rotate(-.27);
      p.fillStyle = '#f9eee2c2'; p.fillRect(-irisR * .08, -irisR * .035, irisR * .14, irisR * .055);
      p.fillStyle = '#f9eee241'; p.fillRect(irisR * .085, -irisR * .025, irisR * .045, irisR * .045); p.restore();
      oval(p, ix + irisR * .41, iy + irisR * .43, irisR * .038, irisR * .018, '#f4cabb75');
      // Real upper lid shadow moves with the aperture and darkens the upper iris.
      const shade = p.createLinearGradient(0, cy - ry, 0, cy + ry);
      shade.addColorStop(0, '#100912ed'); shade.addColorStop(.18, '#1c1014a3'); shade.addColorStop(.42, '#21101815'); shade.addColorStop(.76, '#10070d00'); shade.addColorStop(1, '#10070d99');
      p.fillStyle = shade; p.fillRect(cx - rx, cy - ry * 1.25, rx * 2, ry * 2.5);
      p.restore();

      // Eyelid rims, fold and asymmetrical eyelashes remain above the clipped eyeball.
      eyeShape(cx, cy, rx, ry, eyeOpen, anger); p.strokeStyle = '#120a0e'; p.lineWidth = ry * .055 + .8; p.stroke();
      const upper = ry * eyeOpen * (1 - anger * .43);
      p.beginPath(); p.moveTo(cx - rx, cy + ry * .07);
      p.bezierCurveTo(cx - rx * .61, cy - upper * 1.03, cx + rx * .44, cy - upper * 1.21, cx + rx, cy - ry * .02);
      p.strokeStyle = '#a06b6866'; p.lineWidth = .55; p.stroke();
      p.beginPath(); p.moveTo(cx - rx * .96, cy + ry * .12);
      p.bezierCurveTo(cx - rx * .43, cy + ry * eyeOpen * .95, cx + rx * .59, cy + ry * eyeOpen * .82, cx + rx * .98, cy + ry * .03);
      p.strokeStyle = '#d1aaa17a'; p.lineWidth = .75; p.stroke();
      for (let j = 0; j < 4; j++) {
        p.beginPath(); p.moveTo(cx - rx * .80, cy - upper * .54 - ry * (.23 + j * .12));
        p.bezierCurveTo(cx - rx * .33, cy - upper * 1.17 - ry * (.20 + j * .10), cx + rx * .38, cy - upper * 1.16 - ry * (.14 + j * .09), cx + rx * .9, cy - upper * .25 - ry * (.17 + j * .07));
        p.strokeStyle = j % 2 ? '#04050b4d' : '#8c5c542d'; p.lineWidth = j === 0 ? 1 : .55; p.stroke();
      }
      for (let j = 0; j < 3; j++) {
        p.beginPath(); p.moveTo(cx - rx * .8, cy + ry * (.48 * eyeOpen + .32 + j * .09));
        p.bezierCurveTo(cx - rx * .18, cy + ry * (eyeOpen + .37 + j * .12), cx + rx * .53, cy + ry * (.81 * eyeOpen + .32 + j * .10), cx + rx * .93, cy + ry * .29);
        p.strokeStyle = '#b0787022'; p.lineWidth = .5; p.stroke();
      }
      if (anger > .3) {
        // The increasingly angular upper socket and pixel blood tears are deliberate
        // silhouettes, large enough to survive the final low-resolution raster.
        p.globalAlpha = smooth((anger - .3) / .7);
        p.strokeStyle = '#1c0711'; p.lineWidth = ry * .09;
        p.beginPath(); p.moveTo(cx - rx * .85, cy - upper * .55 - ry * .26);
        p.lineTo(cx - rx * .25, cy - upper * .70 - ry * .15); p.lineTo(cx + rx * .16, cy - upper * .86 - ry * .13); p.stroke();
        if (anger > .6 && eyeOpen > .1) for (let i = 0; i < 4; i++) {
          const x = cx + (i % 2 ? 1 : -1) * rx * (.54 + i * .06);
          const y = cy + ry * eyeOpen * (.60 - i * .06), length = ry * (.12 + (i % 3) * .13) * smooth((anger - .6) / .4);
          p.fillStyle = i % 2 ? '#6d0f25' : '#9d1c2b'; p.fillRect(Math.floor(x), Math.floor(y), 1.3 + i % 2, length);
          p.fillRect(Math.floor(x - .5), Math.floor(y + length), 2.2, 1.8);
        }
        p.globalAlpha = 1;
      }
      // Sparse individual lashes along the top curve, with the greatest density laterally.
      for (let i = 0; i < 32; i++) {
        const q = i / 31, x = cx - rx * .92 + q * rx * 1.84;
        const yy = cy - Math.sin(q * Math.PI) * upper * .82 + ry * .02;
        const len = ry * (.08 + .10 * Math.sin(q * 7.3) ** 2) * (q < .15 ? .35 : 1);
        p.beginPath(); p.moveTo(x, yy); p.quadraticCurveTo(x + (q - .4) * len, yy - len * .6, x + (q - .32) * len * 1.35, yy - len);
        p.strokeStyle = '#07060be0'; p.lineWidth = .5; p.stroke();
      }

      web(pw * .032, ph * .075, 1, 1, .14 + anger * .05, time);
      web(pw * (mobile ? .96 : .69), ph * (mobile ? .52 : .82), -1, -1, .09 + anger * .08, time);
      spider(pw * .075, ph * (mobile ? .22 : .32) + (reduced ? 0 : Math.sin(time * .18) * ph * .02), 2.2, .4, time, .45);
      if (anger > .45) spider(pw * (mobile ? .91 : .66), ph * (mobile ? .15 : .24), 1.65, 2.8, time, .35);

      // Terminal corruption stays around the specimen perimeter, at deliberately sparse intervals.
      const cycle = time % 5.7;
      if (!reduced && near > .65 && previousNear <= .65 && time - nearGlitchAt > 1.2) nearGlitchAt = time;
      previousNear = near;
      const nearbyPulse = time - nearGlitchAt >= 0 && time - nearGlitchAt < .15;
      const glitch = !reduced && ((cycle > 4.84 && cycle < 4.99) || nearbyPulse || hit > .05) ? .35 + near * .65 + hit + anger * .75 : 0;
      if (glitch) {
        for (let i = 0; i < 7; i++) {
          const y = Math.floor(cy - ry * 1.2 + ((i * 43.27 + time * 16) % (ry * 2.4)));
          const sx = Math.floor(cx - rx * .95), width = Math.floor(rx * (1.2 + .6 * Math.sin(i + time)));
          p.drawImage(pixel, sx, y, width, 1 + (i % 3), sx + Math.sin(i * 5 + time * 7) * glitch * 7, y, width, 1 + (i % 3));
          p.fillStyle = i % 2 ? '#bc3c4d48' : '#b4c9c120'; p.fillRect(sx + (i * 39 % Math.max(1, rx)), y - 1, width * .17, 1);
        }
        p.font = splitting ? '6px monospace' : 'bold 9px monospace'; p.fillStyle = splitting ? '#d18182b3' : '#c95b64cc';
        p.fillText((splitting ? 'ERR_0x0' : 'ERROR / 0x0') + (Math.floor(time) % 8), cx - rx * .98, cy + ry * 1.48);
        p.fillText('0xFF // 0x00', cx + rx * .30, cy - ry * 1.48);
      }
      // Fine scanlines are stable; there is no full-screen strobe.
      p.fillStyle = '#05050a21'; for (let y = 0; y < ph; y += 3) p.fillRect(0, y, pw, 1);
      const vignette = p.createRadialGradient(cx, cy, rx * .3, pw * .46, ph * .47, Math.hypot(pw, ph) * .59);
      vignette.addColorStop(0, '#02020700'); vignette.addColorStop(.60, '#02020713'); vignette.addColorStop(1, '#020207cc');
      p.fillStyle = vignette; p.fillRect(0, 0, pw, ph);
      if (victory && age > 1.15) {
        const q = smooth((age - 1.15) / 1.05);
        for (const piece of debris) {
          const x = cx + (piece.x - .5) * rx * 2.25 + piece.vx * rx * q;
          const y = cy + (piece.y - .5) * ry * 2 + piece.vy * ry * q + q * q * ph * .5;
          p.fillStyle = `rgba(158,51,60,${(1 - q) * .44})`; const size = 1 + piece.size * pw;
          p.fillRect(Math.round(x), Math.round(y), size, Math.max(1, size * .42));
        }
        p.fillStyle = `rgba(5,5,10,${smooth((age - 1.72) / .58)})`; p.fillRect(0, 0, pw, ph);
      }
      // The already-approved torn-page transition retains its original backdrop.
      // Coarse palette corruption begins when the eye itself opens.
      if (splitting) { main.imageSmoothingEnabled = false; main.drawImage(pixel, 0, 0, W, H); }
      else presentEye(anger, victory, age);
    }

    function rebuildHumanBackdrop(){
      humanBackdrop.width=pw;humanBackdrop.height=ph;
      const cx=pw*bx,cy=ph*by,rx=pw*brx,ry=ph*bry,rnd=random(618713);
      skin.fillStyle='#040205';skin.fillRect(0,0,pw,ph);
      const glow=skin.createRadialGradient(cx,cy,ry*.4,cx,cy,rx*1.38);
      glow.addColorStop(0,'#2d1018');glow.addColorStop(.46,'#251018');glow.addColorStop(.75,'#0e070d');glow.addColorStop(1,'#040205');skin.fillStyle=glow;skin.fillRect(0,0,pw,ph);
      const flesh=skin.createRadialGradient(cx-rx*.11,cy+ry*.1,ry*.5,cx,cy,rx*1.05);
      flesh.addColorStop(0,'#7e3c3b66');flesh.addColorStop(.45,'#71353851');flesh.addColorStop(.74,'#3a1c2534');flesh.addColorStop(1,'#16081100');oval(skin,cx,cy,rx*1.16,ry*1.95,flesh);
      // Seeded pores and broken pixels stay near the eye socket. The black field
      // is quiet; the skin is mottled, rather than a full-screen checkerboard.
      for(let i=0;i<5600;i++){
        const x=cx+(rnd()*2-1)*rx*1.28,y=cy+(rnd()*2-1)*ry*2.35;
        const e=((x-cx)/(rx*1.08))**2+((y-cy)/(ry*1.31))**2;
        const a=Math.max(0,1-Math.abs(e-1.10)/1.50);if(!a||x>pw*(mobile?.99:.725))continue;
        const light=rnd(),size=light>.96?1+rnd()*3:.3+rnd()*.8;
        skin.fillStyle=light>.50?`rgba(183,112,102,${a*(.025+rnd()*.15)})`:`rgba(5,2,7,${a*(.09+rnd()*.36)})`;
        skin.fillRect(x,y,size,light>.96?size*.5:size);
      }
      for(let i=0;i<620;i++){
        const a=rnd()*TAU,r=1.0+rnd()*.35,x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r*1.1;
        if(x>pw*(mobile?.98:.72))continue;
        skin.fillStyle=rnd()>.7?'#d8a99a25':'#a74b5533';const w=1+rnd()*3;skin.fillRect(Math.floor(x),Math.floor(y),w,rnd()>.7?1:2);
      }
    }

    function livingEyePath(cx,cy,rx,ry,open,anger){
      const height=ry*open,squint=1-anger*.29;
      p.beginPath();p.moveTo(cx-rx,cy+ry*.045);
      p.bezierCurveTo(cx-rx*.63,cy-height*(.98*squint+anger*.12),cx+rx*.39,cy-height*(1.17*squint-anger*.04),cx+rx,cy-ry*.035);
      p.bezierCurveTo(cx+rx*.58,cy+height*.81,cx-rx*.38,cy+height*.96,cx-rx,cy+ry*.045);p.closePath();
    }

    function drawEye({age=2,time=0,pointer,anger=0,hit=0,victory=false}){
      anger=clamp(anger);hit=reduced?0:clamp(hit);
      p.setTransform(1,0,0,1,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';p.drawImage(humanBackdrop,0,0);
      const cx=pw*bx,cy=ph*by,rx=pw*brx,ry=ph*bry;
      const pointerX=pointer?.active?clamp(pointer.x,-.2,1.2):bx+Math.sin(time*.19)*.065;
      const pointerY=pointer?.active?clamp(pointer.y,-.2,1.2):by+Math.sin(time*.27)*.045;
      const near=pointer?.active?clamp(1-Math.hypot((pointerX-bx)/brx,(pointerY-by)/(bry*1.8))/1.35):.15;
      const dt=clamp(time-lastTime,0,.08);lastTime=time;
      const follow=lastPhase!=='eye'&&lastPhase!=='victory'?1:1-Math.exp(-dt*9);
      gazeX=mix(gazeX,clamp((pointerX-bx)/brx,-1,1)*rx*.19,follow);
      gazeY=mix(gazeY,clamp((pointerY-by)/(bry*2),-1,1)*ry*.19,follow);
      const opening=reduced||victory?1:smooth(age/1.28)*blinkAt(time);
      const eyeOpen=victory?opening*(1-smooth((age-1.25)/.50)):opening;
      const ix=cx+gazeX,iy=cy+gazeY,irisR=ry*.90,pupilR=irisR*clamp(.435-near*.205-anger*.035,.18,.44);
      const upper=ry*eyeOpen*(1-anger*.29),blood=smooth(anger);
      // Sculpted orbital shadow and warm skin planes sit behind the eyelids.
      const socket=p.createRadialGradient(cx,cy,ry*.6,cx,cy,rx*1.14);socket.addColorStop(0,'#08020800');socket.addColorStop(.60,'#14080e24');socket.addColorStop(1,'#03010500');oval(p,cx,cy,rx*1.15,ry*1.9,socket);
      p.save();livingEyePath(cx,cy,rx,ry,eyeOpen,anger);p.clip();
      const sclera=p.createRadialGradient(cx-rx*.22,cy+ry*.20,ry*.1,cx-rx*.05,cy-ry*.1,rx*1.02);
      for(const [at,normal,hot]of [[0,'f0d7be','e4a397'],[.29,'e2c6af','d07c74'],[.54,'c49f93','b14b53'],[.80,'98656b','7f1e35'],[1,'58283e','410c25']])sclera.addColorStop(at,tint(normal,hot,blood));
      p.fillStyle=sclera;p.fillRect(cx-rx,cy-ry*1.4,rx*2,ry*2.8);
      const rim=p.createLinearGradient(0,cy-ry,0,cy+ry);rim.addColorStop(0,'#2b0b28c9');rim.addColorStop(.42,'#50162a00');rim.addColorStop(.75,'#410f2200');rim.addColorStop(1,'#2f082c87');p.fillStyle=rim;p.fillRect(cx-rx,cy-ry,rx*2,ry*2);
      // Deep vascular blush lives underneath the thin surface capillaries; it
      // grows from the corners and limbus rather than washing the eye flat red.
      for(const side of [-1,1]){
        const blush=p.createRadialGradient(cx+side*rx*.84,cy+ry*.03,1,cx+side*rx*.76,cy,rx*.36);
        blush.addColorStop(0,`rgba(147,19,43,${.06+blood*.25})`);blush.addColorStop(1,'#850b2900');
        p.fillStyle=blush;p.fillRect(cx-rx,cy-ry,rx*2,ry*2);
      }
      for(const v of capillaries){
        const x=cx+v.side*rx*v.start,y=cy+v.y*ry,dx=-v.side*rx*v.reach,dy=ry*v.bend;
        p.beginPath();p.moveTo(x,y);p.bezierCurveTo(x+dx*.28,y+dy*.2,x+dx*.70,y+dy*.8,x+dx,y+dy);
        p.strokeStyle=`rgba(151,21,43,${.07+blood*(.17+v.light*.17)})`;p.lineWidth=.22+blood*.17;p.stroke();
        const t=v.fork,bx=x+dx*t,by=y+dy*(3*t*t-2*t*t*t);
        p.beginPath();p.moveTo(bx,by);p.quadraticCurveTo(bx+dx*.13,by-dy*.27,bx+dx*.29,by-dy*.52+ry*.055);
        p.strokeStyle=`rgba(178,32,49,${.06+blood*.25})`;p.lineWidth=.20;p.stroke();
      }
      // Fine membrane texture and branching capillaries. Main vessels have a dark
      // core and translucent red edge; they do not become uniform thick stripes.
      for(const f of fibers){const x=cx+f.x*rx,y=cy+f.y*ry;p.fillStyle=f.a>.48?`rgba(255,232,210,${f.n*.10})`:`rgba(116,34,51,${f.n*.17})`;p.fillRect(x,y,f.a>.94?1.7:.6,.45);}
      for(let i=0;i<54;i++){
        const v=vessels[i%vessels.length],side=i%2?1:-1;
        const x=cx+side*rx*(.66+v.u*.31),y=cy+((v.v+(i>29?.27:0))*ry);
        const reach=rx*(.16+v.reach*.62),ang=Math.cos(v.angle)*1.6;
        vessel(x,y,-side,reach,ang,2+(i%3===0),.13+anger*.45,.28+anger*.66,v.phase+i*.23);
        if(i%5===0)vessel(x,y,-side,reach*.94,ang,3,.14+anger*.46,.42+anger*.77,v.phase+i*.23);
      }
      if(anger>.24)for(const v of bloodVessels){
        const x=cx+v.side*rx*(.72+v.u*.22),y=cy+v.v*ry;
        vessel(x,y,-v.side,rx*v.reach*.79,v.angle,3,smooth((anger-.24)/.76)*.63,.40+anger*.86,v.phase);
      }
      // The moist inner corner has a tapered caruncle, a darker fold and tiny
      // punctum; it stays inside the same aperture throughout the blink.
      p.save();p.translate(cx-rx*.948,cy+ry*.046);p.scale(rx*.049,ry*.117);
      p.fillStyle=tint('b97677','a52649',blood);p.beginPath();p.moveTo(-1.1,.12);
      p.bezierCurveTo(-.52,-.65,.22,-.74,.94,-.08);p.bezierCurveTo(.59,.43,-.39,.75,-1.1,.12);p.fill();
      p.beginPath();p.moveTo(-.72,.23);p.quadraticCurveTo(.04,-.17,.77,.13);p.strokeStyle='#641e3b9c';p.lineWidth=.14;p.stroke();
      oval(p,-.12,-.27,.28,.13,'#ffe0ce92');oval(p,.53,.26,.10,.08,'#4e1633');
      p.restore();
      oval(p,ix,iy,irisR*1.012,irisR*1.012,'#401027');
      p.drawImage(detailedIris,ix-irisR,iy-irisR,irisR*2,irisR*2);
      p.globalAlpha=.30+anger*.70;p.drawImage(detailedRedIris,ix-irisR,iy-irisR,irisR*2,irisR*2);p.globalAlpha=1;
      // Rounded corneal lighting keeps the circular iris readable through the lid.
      const cornea=p.createRadialGradient(ix-irisR*.24,iy+irisR*.30,irisR*.08,ix,iy,irisR);
      cornea.addColorStop(0,'#ffc4ac15');cornea.addColorStop(.70,'#c63e5300');cornea.addColorStop(.94,'#24071b13');cornea.addColorStop(1,'#22071575');oval(p,ix,iy,irisR,irisR,cornea);
      const pupil=p.createRadialGradient(ix-pupilR*.15,iy+pupilR*.1,0,ix,iy,pupilR*1.035);
      pupil.addColorStop(0,'#010104');pupil.addColorStop(.91,'#030107');pupil.addColorStop(1,'#1c0413');oval(p,ix,iy,pupilR*1.035,pupilR*1.035,pupil);
      p.strokeStyle='#1b0214b0';p.lineWidth=.48;
      for(let k=0;k<110;k++){const a=k*TAU/110,len=irisR*(.015+.025*Math.sin(k*12.73)**2);p.beginPath();p.moveTo(ix+Math.cos(a)*pupilR,iy+Math.sin(a)*pupilR);p.lineTo(ix+Math.cos(a+.009)*(pupilR+len),iy+Math.sin(a+.009)*(pupilR+len));p.stroke();}
      // A broken window-shaped reflection bends around the cornea, plus a small
      // soft catchlight. These provide moisture without obscuring the pupil.
      p.save();p.translate(ix-irisR*.34,iy-irisR*.30);p.rotate(-.30);
      p.fillStyle='#fff0e3c4';p.beginPath();p.moveTo(-irisR*.09,-irisR*.025);p.quadraticCurveTo(0,-irisR*.065,irisR*.11,-irisR*.035);p.lineTo(irisR*.09,irisR*.02);p.quadraticCurveTo(0,irisR*.006,-irisR*.075,irisR*.03);p.closePath();p.fill();
      p.fillStyle='#efdbca76';p.fillRect(irisR*.135,-irisR*.023,irisR*.04,irisR*.04);p.restore();
      oval(p,ix+irisR*.34,iy+irisR*.42,irisR*.055,irisR*.025,'#f3c9b244');
      const upperShade=p.createLinearGradient(0,cy-upper*.94,0,cy+ry*.5);
      upperShade.addColorStop(0,'#100311ee');upperShade.addColorStop(.20,'#17051592');upperShade.addColorStop(.57,'#1a061c13');upperShade.addColorStop(1,'#1a061c00');p.fillStyle=upperShade;p.fillRect(cx-rx,cy-ry*1.25,rx*2,ry*2.5);
      p.restore();
      // Layered rims and skin folds follow the moving aperture, including a clean
      // single closing motion at the end of the challenge.
      livingEyePath(cx,cy,rx,ry,eyeOpen,anger);p.strokeStyle='#100309';p.lineWidth=1.35+ry*.018;p.stroke();
      p.beginPath();p.moveTo(cx-rx*.97,cy+ry*.07);p.bezierCurveTo(cx-rx*.52,cy-upper*1.05,cx+rx*.42,cy-upper*1.19,cx+rx*.98,cy-ry*.01);p.strokeStyle='#b5736f89';p.lineWidth=.8;p.stroke();
      p.beginPath();p.moveTo(cx-rx*.96,cy+ry*.10);p.bezierCurveTo(cx-rx*.40,cy+ry*eyeOpen*1.02,cx+rx*.57,cy+ry*eyeOpen*.90,cx+rx*.98,cy+ry*.025);p.strokeStyle='#6b263d';p.lineWidth=ry*.045+1.0;p.stroke();
      p.strokeStyle='#deb0a39d';p.lineWidth=.60;p.stroke();
      // Fine meniscus highlights and the gland openings break up the lid edge.
      // Their placement follows the actual lower cubic, so they move with closure.
      const wetPoint=t=>{const u=1-t;return{x:cx+rx*(-.96*u*u*u-1.20*u*u*t+1.71*u*t*t+.98*t*t*t),
        y:cy+ry*(.10*u*u*u+eyeOpen*(3.06*u*u*t+2.70*u*t*t)+.025*t*t*t)};};
      for(let j=0;j<33;j++){
        const t=.09+j*.025,a=wetPoint(t),b=wetPoint(t+.009+(j%3)*.002);
        p.beginPath();p.moveTo(a.x,a.y-.28);p.lineTo(b.x,b.y-.28);
        p.strokeStyle=j%4?'#f3cbbb5b':'#ffdfcaae';p.lineWidth=.38+(j%4)*.06;p.stroke();
        if(j%2===0){oval(p,a.x,a.y+.9,.34,.22,'#581d344f');}
      }
      p.beginPath();p.moveTo(cx-rx*.79,cy-upper*.59-ry*.24);p.bezierCurveTo(cx-rx*.30,cy-upper*1.29-ry*.15,cx+rx*.45,cy-upper*1.23-ry*.17,cx+rx*.91,cy-upper*.24-ry*.16);p.strokeStyle='#050208a1';p.lineWidth=ry*.05+1.1;p.stroke();
      p.strokeStyle='#b46d684f';p.lineWidth=.68;p.stroke();
      for(let j=0;j<5;j++){
        const n=j/4;p.beginPath();p.moveTo(cx-rx*(.79-n*.09),cy+ry*(eyeOpen*.54+.28+j*.065));
        p.bezierCurveTo(cx-rx*.27,cy+ry*(eyeOpen*.92+.27+j*.08),cx+rx*.45,cy+ry*(eyeOpen*.91+.23+j*.06),cx+rx*(.94-n*.05),cy+ry*(.31+j*.045));
        p.strokeStyle=j%2?'#08020849':'#b16b6140';p.lineWidth=j===0?.85:.45;p.stroke();
      }
      for(const side of [-1,1])for(let j=0;j<4;j++){
        const x=cx+side*rx*(.91+j*.014),y=cy+ry*(.08+j*.10);
        p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+side*rx*.09,y+ry*(.06+j*.04),x+side*rx*.13,y+ry*(.12+j*.09));
        p.strokeStyle=j%2?'#b46c6140':'#08020877';p.lineWidth=.42;p.stroke();
      }
      for(let i=0;i<42;i++){
        const q=i/41,x=cx-rx*.94+q*rx*1.88,yy=cy-Math.sin(q*Math.PI)*upper*.82+ry*.015,len=ry*(.06+.105*Math.sin(q*7.9)**2);
        p.beginPath();p.moveTo(x,yy);p.quadraticCurveTo(x+(q-.48)*len*.8,yy-len*.7,x+(q-.43)*len*1.7,yy-len);p.strokeStyle='#090209de';p.lineWidth=.45+(i%4)*.08;p.stroke();
      }
      for(let i=0;i<19;i++){const q=i/18,x=cx-rx*.86+q*rx*1.72,y=cy+Math.sin(q*Math.PI)*ry*eyeOpen*.68+ry*.05;p.beginPath();p.moveTo(x,y);p.lineTo(x+(q-.5)*ry*.08,y+ry*(.05+(i%3)*.016));p.strokeStyle='#25061279';p.lineWidth=.4;p.stroke();}
      if(anger>.55&&eyeOpen>.1){
        for(let i=0;i<5;i++){const side=i%2?1:-1,x=cx+side*rx*(.61+i*.035),y=cy+ry*eyeOpen*(.58-i*.025),length=ry*(.08+(i%3)*.15)*smooth((anger-.55)/.45);
          p.strokeStyle=i%2?'#7b102b':'#b1283f';p.lineWidth=1+(i%2)*.6;p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+side*1.8,y+length*.6,x+side*1.1,y+length);p.stroke();oval(p,x+side*1.1,y+length,.8,1.3,'#9b1b38');
        }
      }
      web(pw*.03,ph*.055,1,1,.10+anger*.05,time);web(pw*(mobile?.96:.71),ph*(mobile?.51:.83),-1,-1,.10,time);
      spider(pw*.075,ph*(mobile?.19:.29)+(reduced?0:Math.sin(time*.18)*ph*.015),2.1,.4,time,.48);
      const cycle=time%5.7;if(!reduced&&near>.65&&previousNear<=.65&&time-nearGlitchAt>1.2)nearGlitchAt=time;previousNear=near;
      const pulse=time-nearGlitchAt>=0&&time-nearGlitchAt<.15;
      const glitch=!reduced&&((cycle>4.84&&cycle<4.99)||pulse||hit>.05)?(.35+near*.5+hit+anger*.55):0;
      if(glitch){for(let i=0;i<5;i++){const y=Math.floor(cy-ry*1.25+(i*43.27+time*16)%(ry*2.5)),sx=Math.floor(cx-rx*.98),w=Math.floor(rx*(1.3+.6*Math.sin(i+time)));p.drawImage(pixel,sx,y,w,1+i%2,sx+Math.sin(i*5+time*7)*glitch*4,y,w,1+i%2);p.fillStyle=i%2?'#e83b5a66':'#e9c9b549';p.fillRect(sx+i*39%Math.max(1,rx),y-1,w*.12,1);}
        p.font='bold 8px monospace';p.fillStyle='#d2757c';p.fillText('ERROR / 0x0'+(Math.floor(time)%8),cx-rx*.95,cy+ry*1.50);
      }
      p.fillStyle='#03020710';for(let y=0;y<ph;y+=3)p.fillRect(0,y,pw,1);
      const vignette=p.createRadialGradient(cx,cy,rx*.6,cx,cy,rx*1.55);vignette.addColorStop(0,'#03010500');vignette.addColorStop(.68,'#03010518');vignette.addColorStop(1,'#030105e8');p.fillStyle=vignette;p.fillRect(0,0,pw,ph);
      if(victory&&age>1.72){p.fillStyle=`rgba(0,0,0,${smooth((age-1.72)/.58)})`;p.fillRect(0,0,pw,ph);}
      presentEye(anger,victory,age);
    }

    function drawKnife(x, y, size, angle, glint = 1) {
      main.save(); main.translate(x, y); main.rotate(angle); main.scale(size / 120, size / 120);
      main.shadowColor = '#040408bb'; main.shadowBlur = 12; main.shadowOffsetY = 6;
      main.beginPath(); main.moveTo(-14, -8); main.lineTo(59, -8); main.bezierCurveTo(53, 2, 26, 10, -14, 11); main.closePath();
      const metal = main.createLinearGradient(0, -8, 0, 11); metal.addColorStop(0, '#e1d4ca'); metal.addColorStop(.18, '#7b7f8a'); metal.addColorStop(.52, '#a8a9b0'); metal.addColorStop(.8, '#454a5c'); metal.addColorStop(1, '#e6d5bd');
      main.fillStyle = metal; main.fill(); main.shadowBlur = 0; main.shadowOffsetY = 0;
      main.beginPath(); main.moveTo(-11, 6); main.quadraticCurveTo(34, 8, 58, -7); main.strokeStyle = '#fff1dc'; main.lineWidth = 1.05; main.stroke();
      main.beginPath(); main.moveTo(-7, -4); main.lineTo(42, -4); main.strokeStyle = '#2c304277'; main.lineWidth = 1; main.stroke();
      main.fillStyle = '#a29483'; main.fillRect(-17, -12, 4, 27);
      const handle = main.createLinearGradient(0, -10, 0, 10); handle.addColorStop(0, '#35232c'); handle.addColorStop(.46, '#130f1b'); handle.addColorStop(1, '#4b3036');
      main.fillStyle = handle; main.beginPath(); main.roundRect(-59, -9, 42, 19, 3); main.fill();
      for (const xx of [-51, -29]) { oval(main, xx, 0, 2, 2, '#c2aa88'); oval(main, xx + .45, -.45, .65, .65, '#ece4ca'); }
      main.strokeStyle = '#9b7d752d'; main.lineWidth = .7; for (let j = 0; j < 4; j++) { main.beginPath(); main.moveTo(-56, -6 + j * 3.8); main.lineTo(-21, -6 + j * 3.8); main.stroke(); }
      if (glint > 0) { main.fillStyle = `rgba(255,239,205,${clamp(glint) * .75})`; main.fillRect(9, -7, 17, .7); }
      main.restore();
    }

    function drawDestruction(state) {
      const age = Math.max(0, state.age || 0), snap = state.snapshot;
      main.fillStyle = '#160a11'; main.fillRect(0, 0, W, H);
      if (reduced) {
        if (snap) { main.globalAlpha = 1 - smooth(age / .30); main.drawImage(snap, 0, 0, W, H); main.globalAlpha = 1; }
        return;
      }
      const shake = Math.sin(age * 85) * Math.max(0, Math.sin(age * 14)) * Math.min(W, H) * .0035;
      main.save(); main.translate(shake, Math.cos(age * 79) * shake * .6);
      if (snap) {
        for (const s of shards) {
          const q = Math.max(0, age - s.delay), fall = q * q;
          main.save(); main.translate(s.cx + s.vx * q, s.cy + s.vy * q + fall * H * .78); main.rotate(s.rotate * q);
          main.translate(-s.cx, -s.cy); main.beginPath(); s.poly.forEach(([x, y], i) => i ? main.lineTo(x, y) : main.moveTo(x, y)); main.closePath(); main.clip();
          main.drawImage(snap, 0, 0, W, H);
          if (q > .03) { main.fillStyle = `rgba(6,5,11,${clamp(q * .16)})`; main.fillRect(0, 0, W, H); }
          main.restore();
          if (q > 0 && q < .23) {
            main.save(); main.translate(s.vx * q, s.vy * q + fall * H * .78); main.beginPath(); s.poly.forEach(([x, y], i) => i ? main.lineTo(x, y) : main.moveTo(x, y)); main.closePath(); main.strokeStyle = '#d0a89940'; main.lineWidth = .75; main.stroke(); main.restore();
          }
        }
      }
      for (const cut of knifeCuts) {
        const q = (age - cut.at) / .32;
        if (q < 0 || q > 2.6) continue;
        const progress = clamp(q), startX = cut.fromLeft ? -W * .16 : W * 1.16;
        const endX = cut.fromLeft ? W * 1.16 : -W * .16;
        const y0 = cut.y * H, dy = Math.tan(cut.angle) * W;
        const xx = mix(startX, endX, easeOut(progress)), yy = y0 + (xx / W - .5) * dy;
        const alpha = clamp(1 - (q - 1) / 1.6);
        main.beginPath(); main.moveTo(startX, y0 + (startX / W - .5) * dy); main.lineTo(xx, yy);
        main.strokeStyle = `rgba(0,0,4,${alpha * .9})`; main.lineWidth = 2 + Math.sin(cut.at * 29) ** 2 * 3; main.stroke();
        main.strokeStyle = `rgba(198,126,126,${alpha * .6})`; main.lineWidth = .65; main.stroke();
        if (q < 1.1) drawKnife(xx, yy, W * cut.size, cut.fromLeft ? cut.angle : Math.PI + cut.angle, 1 - progress);
      }
      const colors = ['#b52e42', '#60a3b4', '#745893', '#427c66', '#a89a49', '#ab6341', '#29232d', '#a35b80'];
      for (const d of debris) {
        const q = Math.max(0, age - d.delay - .38); if (!q) continue;
        const x = d.x * W + d.vx * W * q * .30, y = d.y * H + d.vy * H * q + q * q * H * .60;
        const size = Math.max(2, d.size * W); main.save(); main.translate(x, y); main.rotate(d.spin * q); main.globalAlpha = clamp(1 - q * .35);
        main.fillStyle = d.texture ? colors[d.color] : '#d9c8b7';
        main.beginPath(); main.moveTo(-size, -size * .4); main.lineTo(size * .65, -size * .65); main.lineTo(size, size * .4); main.lineTo(-size * .46, size * .65); main.closePath(); main.fill();
        main.strokeStyle = '#fbe2cd45'; main.lineWidth = .7; main.beginPath(); main.moveTo(-size, -size * .4); main.lineTo(size * .65, -size * .65); main.stroke(); main.restore();
      }
      main.restore();
      fracture.setTransform(1, 0, 0, 1, 0, 0); fracture.clearRect(0, 0, lastDestruction.width, lastDestruction.height); fracture.drawImage(canvas, 0, 0);
      splitReady = true;
    }

    function drawSplit(state) {
      const age = Math.max(0, state.age || 0), q = smooth(age / (reduced ? .32 : 1.15));
      drawTransitionEye({...state, age: 0, anger: 0});
      const snap = splitReady ? lastDestruction : state.snapshot;
      if (!snap || q >= 1) return;
      main.save();
      if (reduced) { main.globalAlpha = 1 - q; main.drawImage(snap, 0, 0, W, H); main.restore(); return; }
      const move = easeOut(q) * H * .63, center = H * .49;
      // Uneven seam makes the viewport feel physically torn instead of simply wiped.
      for (const top of [true, false]) {
        main.save(); main.translate(0, top ? -move : move);
        main.beginPath(); main.moveTo(-3, top ? -3 : H + 3); main.lineTo(W + 3, top ? -3 : H + 3);
        for (let i = 16; i >= 0; i--) main.lineTo(i / 16 * W, center + Math.sin(i * 17.73) * 7 + Math.sin(i * 2.7) * 4);
        main.closePath(); main.clip(); main.drawImage(snap, 0, 0, W, H);
        main.beginPath(); for (let i = 0; i <= 16; i++) { const y = center + Math.sin(i * 17.73) * 7 + Math.sin(i * 2.7) * 4; if (!i) main.moveTo(0, y); else main.lineTo(i / 16 * W, y); }
        main.strokeStyle = '#ab77747a'; main.lineWidth = 2; main.stroke(); main.restore();
      }
      main.restore();
    }

    function draw(state = {}) {
      if (disposed) return;
      const phase = state.phase || 'eye';
      main.setTransform(dpr, 0, 0, dpr, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
      main.clearRect(0, 0, W, H);
      if (phase === 'destruction') drawDestruction(state);
      else if (phase === 'split') drawSplit(state);
      else drawEye({...state, victory: phase === 'victory', anger: phase === 'victory' ? 1 : state.anger});
      lastPhase = phase;
    }

    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {
      resize, draw,
      eyeBounds: () => ({x: bx, y: by, rx: brx, ry: bry}),
      destroy() {
        disposed = true; calmIris.width = hotIris.width = pixel.width = presentation.width = backdrop.width = lastDestruction.width = 1;
        detailedIris.width=detailedRedIris.width=humanBackdrop.width=1;
        shards = [];
      }
    };
  };
})();
