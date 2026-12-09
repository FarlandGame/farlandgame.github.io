/* Farland / the frozen archive. Original canvas scenery; real portfolio plates.
   This renderer owns no controls, audio, animation loop, or navigation. */
(() => {
  'use strict';
  const SCRIPT_URL = document.currentScript?.src || new URL('blue-visuals.js', document.baseURI).href;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, q) => a + (b - a) * q;
  const ease = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const out = q => 1 - (1 - clamp(q)) ** 3;
  const rgba = (r, g, b, a) => `rgba(${r},${g},${b},${clamp(a)})`;
  const assets = ['apex.webp', 'rokhdesk.webp', 'book.webp', 'nova.webp', 'identity-github.jpg'];
  function random(seed) {
    let n = seed >>> 0;
    return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
  }
  function surface(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function polygon(p, points) { p.beginPath(); points.forEach((v, i) => p[i ? 'lineTo' : 'moveTo'](v.x, v.y)); p.closePath(); }
  function hull(points) {
    const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y), lower = [], upper = [];
    const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    for (const q of sorted) { while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
    for (const q of sorted.reverse()) { while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
    lower.pop(); upper.pop(); return lower.concat(upper);
  }
  function rotate(v, yaw, pitch = 0, roll = 0) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    const x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy;
    const y = v[1] * cp - z * sp, zz = v[1] * sp + z * cp;
    return [x * cr - y * sr, x * sr + y * cr, zz];
  }

  window.createFarlandBlueVisuals = (canvas, {reduced = false} = {}) => {
    const p = canvas.getContext('2d', {alpha: false});
    const rand = random(517291);
    const plates = assets.map(name => ({name, image: new Image(), canvas: null, ready: false}));
    const motes = Array.from({length: 95}, () => ({x: rand(), y: rand(), z: rand(), a: rand() * TAU, r: .4 + rand() * 1.2}));
    const splinters = Array.from({length: 11}, (_, i) => ({a: i * TAU / 11 + rand() * .28, r: .89 + rand() * .59, size: .10 + rand() * .13, tilt: rand() * 2 - 1}));
    const inclusions = Array.from({length: 74}, () => ({x: (rand() - .5) * .94, y: (rand() - .5) * 1.8, z: (rand() - .5) * .6, r: .25 + rand() * .7}));
    const fractures = Array.from({length: 17}, () => {
      const x = (rand() - .5) * .85, y = (rand() - .5) * 1.7, z = (rand() - .5) * .45;
      return [[x, y, z], [x + (rand() - .5) * .16, y + .09 + rand() * .13, z + .08], [x + (rand() - .5) * .23, y + .20 + rand() * .17, z - .04]];
    });
    const vertices = [[0, -1.32, 0], [0, 1.23, 0]];
    for (const [y, radius] of [[-.40, .65], [.48, .55]]) {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + Math.PI / 8;
        vertices.push([Math.cos(a) * radius, y + Math.sin(a * 2) * .045, Math.sin(a) * radius]);
      }
    }
    const faces = [];
    for (let i = 0; i < 8; i++) {
      const n = (i + 1) % 8;
      faces.push([0, 2 + i, 2 + n], [2 + i, 10 + i, 10 + n], [2 + i, 10 + n, 2 + n], [1, 10 + n, 10 + i]);
    }
    let W = 1, H = 1, D = 1, small = false, disposed = false, prepared = false, promise = null;
    let phase = 'selection', age = 0, lastCharge = 0, frames = 0, imageFailures = 0;
    let pointer = {x: .5, y: .5, active: false};
    const bounds = {x: .5, y: .5, r: 1};
    const cleanups = new Set();
    const grain = surface(96, 96), gp = grain.getContext('2d');
    const grainData = gp.createImageData(96, 96);
    for (let i = 0; i < grainData.data.length; i += 4) {
      const value = 95 + Math.round(rand() * 115);
      grainData.data[i] = value * .52; grainData.data[i + 1] = value * .86; grainData.data[i + 2] = value;
      grainData.data[i + 3] = rand() > .52 ? 6 : 0;
    }
    gp.putImageData(grainData, 0, 0);
    let grainPattern = p?.createPattern(grain, 'repeat');

    function prepare() {
      if (disposed) return Promise.resolve(false);
      if (promise) return promise;
      promise = Promise.all(plates.map((plate, i) => new Promise(resolve => {
        const image = plate.image; let done = false;
        const finish = ok => {
          if (done) return; done = true; clearTimeout(timer); cleanups.delete(cancel);
          image.onload = image.onerror = null;
          if (ok && !disposed) {
            const width = i === 4 ? 440 : 480, height = i === 4 ? 440 : 300;
            const c = surface(width, height), cp = c.getContext('2d', {alpha: false});
            const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
            const sw = width / scale, sh = height / scale;
            cp.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) / 2, sw, sh, 0, 0, width, height);
            plate.canvas = c; plate.ready = true;
          } else if (!disposed) imageFailures++;
          resolve(ok && !disposed);
        };
        const cancel = () => finish(false);
        const timer = setTimeout(() => finish(image.complete && image.naturalWidth > 0), 6500);
        cleanups.add(cancel); image.decoding = 'async'; image.onload = () => finish(true); image.onerror = () => finish(false);
        image.src = new URL(`assets/${plate.name}`, SCRIPT_URL).href;
      }))).then(results => { prepared = !disposed; return !disposed && results.some(Boolean); });
      return promise;
    }
    function resize(width, height) {
      if (disposed || !p) return;
      W = Math.max(1, width); H = Math.max(1, height); small = W < 700;
      D = Math.min(1.6, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
      p.imageSmoothingEnabled = true;
      grainPattern = p.createPattern(grain, 'repeat');
      setBounds();
    }
    function crystalSize() { return Math.min(W * (small ? .22 : .16), H * (small ? .135 : .166)) * .85; }
    function setBounds() {
      bounds.x = W * .5; bounds.y = H * (small ? .51 : .505); bounds.r = crystalSize() * .92;
    }
    function glow(x, y, radius, color, strength = 1, stretch = 1) {
      if (radius <= 0 || strength <= 0) return;
      p.save(); p.translate(x, y); p.scale(1, stretch);
      const g = p.createRadialGradient(0, 0, 0, 0, 0, radius);
      g.addColorStop(0, rgba(...color, .38 * strength)); g.addColorStop(.24, rgba(...color, .17 * strength));
      g.addColorStop(.6, rgba(...color, .035 * strength)); g.addColorStop(1, rgba(...color, 0));
      p.fillStyle = g; p.fillRect(-radius, -radius, radius * 2, radius * 2); p.restore();
    }
    function chamber(time, light = 0, depth = 1) {
      const bg = p.createLinearGradient(0, 0, W * .2, H);
      bg.addColorStop(0, '#030c14'); bg.addColorStop(.46, '#061c2a'); bg.addColorStop(1, '#01080e');
      p.fillStyle = bg; p.fillRect(0, 0, W, H);
      glow(W * .5, H * .49, Math.max(W * .48, H * .53), [52, 141, 171], .54 + light * .33, .85);
      // Distant arched glass ribs and oblique light shafts imply a room beyond the frame.
      const shift = reduced ? 0 : (pointer.x - .5) * 12;
      p.save(); p.translate(shift, 0);
      for (let i = 0; i < 4; i++) {
        const inset = W * (.055 + i * .105), top = -H * (.37 - i * .045), bottom = H * (.87 - i * .025);
        const g = p.createLinearGradient(inset, H * .22, inset + W * .07, bottom);
        g.addColorStop(0, rgba(132, 220, 237, .017 + light * .012));
        g.addColorStop(.6, rgba(84, 169, 192, .006)); g.addColorStop(1, 'rgba(0,0,0,0)');
        p.fillStyle = g;
        for (const mirror of [false, true]) {
          p.save(); if (mirror) { p.translate(W, 0); p.scale(-1, 1); }
          p.beginPath(); p.moveTo(inset, top); p.lineTo(inset + W * .115, top); p.lineTo(inset + W * .038, bottom); p.lineTo(inset - W * .026, bottom); p.closePath(); p.fill();
          p.strokeStyle = rgba(104, 189, 213, (.055 - i * .009) * depth); p.lineWidth = i ? .6 : 1;
          p.beginPath(); p.moveTo(inset, top); p.bezierCurveTo(inset + W * .08, H * .20, inset - W * .03, H * .54, inset - W * .035, bottom); p.stroke(); p.restore();
        }
      }
      p.restore();
      const horizon = H * .78;
      glow(W * .5, horizon, Math.min(W * .43, H * .67), [80, 196, 220], .42 + light * .8, .14);
      // Floor facets reflect the central light without resembling a dashboard grid.
      for (let i = 0; i < 13; i++) {
        const x = W * (i / 12), y = horizon + Math.abs(i - 6) * H * .006;
        p.strokeStyle = rgba(96, 181, 202, .022 + light * .022); p.lineWidth = .65;
        p.beginPath(); p.moveTo(W * .5 + (x - W * .5) * .18, horizon - H * .012); p.lineTo(x, H); p.stroke();
        if (i % 3 === 0) {
          p.strokeStyle = rgba(137, 220, 233, .065 + light * .08); p.beginPath(); p.moveTo(x, y + H * .024); p.lineTo(x + W * .033, y + H * .018); p.lineTo(x + W * .068, y + H * .028); p.stroke();
        }
      }
      const px = pointer.active ? pointer.x * W : W * .52, py = pointer.active ? pointer.y * H : H * .47;
      glow(px, py, Math.min(W, H) * .24, [81, 169, 199], pointer.active ? .16 : .04, 1);
      const move = reduced ? 0 : time;
      p.save(); p.globalCompositeOperation = 'screen';
      for (const d of motes) {
        const drift = move * (.7 + d.z) * .42;
        const x = (d.x * W + Math.sin(move * .05 + d.a) * 9 + shift * d.z + W) % W;
        const y = (d.y * H - drift + H * 100) % H;
        p.fillStyle = rgba(135, 211, 227, (.10 + d.z * .16) * (.6 + light * .45));
        p.fillRect(Math.round(x), Math.round(y), d.r, d.r);
      }
      p.restore();
    }
    function project(v, x, y, scale) {
      const perspective = 1 / (1 + v[2] * .14);
      return {x: x + v[0] * scale * perspective, y: y + v[1] * scale * perspective, z: v[2]};
    }
    function crystal(x, y, size, rotation, energy, alpha = 1, split = 0, reflection = false) {
      if (alpha <= 0 || size <= 0) return;
      p.save(); p.globalAlpha = alpha;
      const tilt = reduced ? -.04 : -.04 + (pointer.y - .5) * .055;
      const roll = reduced ? 0 : (pointer.x - .5) * .045;
      const transformed = vertices.map(v => rotate(v, rotation, tilt, roll));
      const screen = transformed.map(v => project(v, x, y, size));
      const sorted = faces.map((v, i) => ({v, i, z: v.reduce((sum, j) => sum + transformed[j][2], 0) / v.length})).sort((a, b) => b.z - a.z);
      if (!reflection) {
        glow(x, y, size * 2.7, [79, 212, 235], .32 + energy * .70, 1.15);
        glow(x, y, size * 1.05, [141, 240, 250], .20 + energy * .32, 1.55);
      }
      // Ice has a visible volume even before its core is powered. The tinted body
      // and offset rim establish thickness underneath the individually lit facets.
      const outline = hull(screen);
      const rim = outline.map(q => ({x: q.x + size * .022, y: q.y + size * .015}));
      polygon(p, rim); p.fillStyle = 'rgba(27,79,106,.86)'; p.fill();
      const body = p.createLinearGradient(x - size * .56, y - size * 1.20, x + size * .57, y + size * 1.18);
      body.addColorStop(0, 'rgba(166,230,242,.85)');
      body.addColorStop(.24, 'rgba(43,119,150,.92)');
      body.addColorStop(.47, 'rgba(106,195,216,.83)');
      body.addColorStop(.70, 'rgba(15,62,90,.93)');
      body.addColorStop(1, 'rgba(80,177,204,.87)');
      polygon(p, outline); p.fillStyle = body; p.fill();
      for (const face of sorted) {
        const v = face.v.map(i => screen[i]);
        const center = {x: v.reduce((s, q) => s + q.x, 0) / 3, y: v.reduce((s, q) => s + q.y, 0) / 3};
        const separation = split * size * .2;
        const dx = (center.x - x) / size * separation, dy = (center.y - y) / size * separation;
        const pts = v.map(q => ({x: q.x + dx, y: q.y + dy}));
        const shade = .5 + .5 * Math.cos(face.i * 1.97 + rotation * 1.2);
        const front = face.z < 0;
        const g = p.createLinearGradient(center.x - size * .7, y - size * 1.2, center.x + size * .38, y + size * 1.25);
        g.addColorStop(0, rgba(194, 248, 255, (front ? .47 : .16) + shade * .21 + energy * .08));
        g.addColorStop(.30, rgba(Math.round(62 + shade * 44), Math.round(157 + shade * 43), Math.round(192 + shade * 37), (front ? .34 : .13) + shade * .16));
        g.addColorStop(.66, rgba(9, 52, 80, (front ? .27 : .10) + (1 - shade) * .22));
        g.addColorStop(1, rgba(112, 224, 242, .30 + shade * .18 + energy * .15));
        polygon(p, pts); p.fillStyle = g; p.fill();
        p.strokeStyle = rgba(197, 246, 254, (front ? .30 : .10) + shade * .20 + energy * .10);
        p.lineWidth = front ? .85 : .55; p.stroke();
        if (front && face.i % 3 === 0) {
          const middle = pts.map(q => ({x: mix(q.x, center.x, .08), y: mix(q.y, center.y, .08)}));
          polygon(p, middle); p.strokeStyle = rgba(193, 244, 251, .065 + energy * .05); p.lineWidth = .4; p.stroke();
        }
      }
      if (!reflection) {
        // Nested refracted spines and fine trapped inclusions supply material detail.
        p.save(); polygon(p, hull(screen)); p.clip(); p.globalCompositeOperation = 'screen';
        for (let i = 0; i < 4; i++) {
          const shift = -.35 + i * .19;
          const shard = [[shift, -1.14, -.18], [shift + .14, -.28, -.23], [shift - .04, 1.03, -.14], [shift - .11, .38, -.20]].map(v => project(rotate(v, rotation, tilt, roll), x, y, size));
          const shine = p.createLinearGradient(shard[0].x, shard[0].y, shard[2].x, shard[2].y);
          shine.addColorStop(0, rgba(221, 252, 255, .18 + i * .025));
          shine.addColorStop(.29, rgba(126, 222, 243, .045));
          shine.addColorStop(.63, rgba(212, 251, 255, .24 + energy * .08));
          shine.addColorStop(1, rgba(101, 209, 241, .045));
          polygon(p, shard); p.fillStyle = shine; p.fill();
          p.beginPath(); p.moveTo(shard[0].x, shard[0].y); p.lineTo(shard[1].x, shard[1].y); p.lineTo(shard[2].x, shard[2].y);
          p.strokeStyle = rgba(220, 253, 255, .35 + energy * .12); p.lineWidth = i === 1 ? 1.3 : .65; p.stroke();
        }
        for (const shift of [-.13, .11, .0]) {
          const top = project(rotate([shift, -1.15, -.18], rotation, tilt, roll), x, y, size);
          const mid = project(rotate([shift * 1.7, -.1, -.23], rotation, tilt, roll), x, y, size);
          const bottom = project(rotate([-shift * .4, 1.1, -.12], rotation, tilt, roll), x, y, size);
          const g = p.createLinearGradient(top.x, top.y, bottom.x, bottom.y);
          g.addColorStop(0, rgba(215, 254, 255, .36 + energy * .28)); g.addColorStop(.53, rgba(104, 218, 242, .10)); g.addColorStop(1, rgba(209, 250, 255, .40));
          p.strokeStyle = g; p.lineWidth = shift ? .7 : 1.5;
          p.beginPath(); p.moveTo(top.x, top.y); p.lineTo(mid.x, mid.y); p.lineTo(bottom.x, bottom.y); p.stroke();
        }
        for (let i = 0; i < fractures.length; i++) {
          const pts = fractures[i].map(v => project(rotate(v, rotation, tilt, roll), x, y, size));
          p.strokeStyle = rgba(206, 245, 253, .25 + energy * .17); p.lineWidth = .55;
          p.beginPath(); pts.forEach((v, j) => p[j ? 'lineTo' : 'moveTo'](v.x, v.y)); p.stroke();
        }
        for (const d of inclusions) {
          const q = project(rotate([d.x, d.y, d.z], rotation, tilt, roll), x, y, size);
          p.fillStyle = rgba(216, 251, 255, .15 + energy * .25); p.fillRect(q.x, q.y, d.r, d.r);
        }
        glow(x - size * .035, y, size * (.37 + energy * .28), [190, 250, 255], .9 + energy * 1.1, 1.5);
        p.fillStyle = rgba(219, 253, 255, .44 + energy * .38);
        p.beginPath(); p.ellipse(x - size * .03, y, size * (.017 + energy * .015), size * (.11 + energy * .10), -.13, 0, TAU); p.fill();
        p.restore();
        // A crisp bevel catches light along the outer silhouette; no halo stroke.
        polygon(p, outline); p.strokeStyle = 'rgba(197,244,253,.67)'; p.lineWidth = 1.1; p.stroke();
      }
      p.restore();
    }
    function shardField(x, y, size, time, energy, alpha, front = false, spread = 1) {
      if (alpha <= 0) return;
      p.save(); p.globalAlpha = alpha;
      for (const s of splinters) {
        const a = s.a + (reduced ? 0 : time * .027), z = Math.sin(a);
        if ((z < 0) !== front) continue;
        const xx = x + Math.cos(a) * size * s.r * 1.65 * spread, yy = y + Math.sin(a) * size * .90 * spread;
        const ww = size * s.size * (.70 + z * .15), hh = ww * 2.4;
        p.save(); p.translate(xx, yy); p.rotate(s.tilt * .65 + Math.sin(a) * .35);
        const q = [{x: 0, y: -hh / 2}, {x: ww * .48, y: -hh * .13}, {x: ww * .24, y: hh / 2}, {x: -ww * .42, y: hh * .24}];
        const g = p.createLinearGradient(-ww, -hh, ww, hh);
        g.addColorStop(0, rgba(190, 240, 253, .31 + energy * .13)); g.addColorStop(.45, rgba(53, 117, 153, .08)); g.addColorStop(1, rgba(133, 225, 238, .21));
        polygon(p, q); p.fillStyle = g; p.fill(); p.strokeStyle = rgba(174, 231, 245, .30); p.lineWidth = .65; p.stroke();
        p.beginPath(); p.moveTo(0, -hh / 2); p.lineTo(-ww * .07, hh * .13); p.lineTo(ww * .24, hh / 2); p.strokeStyle = rgba(191, 246, 254, .28); p.lineWidth = .45; p.stroke(); p.restore();
      }
      p.restore();
    }
    function imageTriangle(image, source, target) {
      const [s0, s1, s2] = source, [t0, t1, t2] = target;
      const den = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y);
      if (Math.abs(den) < .001) return;
      const axis = key => [
        (t0[key] * (s1.y - s2.y) + t1[key] * (s2.y - s0.y) + t2[key] * (s0.y - s1.y)) / den,
        (t0[key] * (s2.x - s1.x) + t1[key] * (s0.x - s2.x) + t2[key] * (s1.x - s0.x)) / den,
        (t0[key] * (s1.x * s2.y - s2.x * s1.y) + t1[key] * (s2.x * s0.y - s0.x * s2.y) + t2[key] * (s0.x * s1.y - s1.x * s0.y)) / den
      ];
      const [a, c, e] = axis('x'), [b, d, f] = axis('y');
      p.save(); polygon(p, target); p.clip(); p.transform(a, b, c, d, e, f); p.drawImage(image, 0, 0); p.restore();
    }
    function panelQuad(cx, cy, width, height, yaw, roll) {
      return [[-width / 2, -height / 2], [width / 2, -height / 2], [width / 2, height / 2], [-width / 2, height / 2]].map(([x, y]) => {
        const v = rotate([x, y, 0], yaw, -.055, roll), k = 1 / (1 + v[2] / Math.max(W, H) * 1.05);
        return {x: cx + v[0] * k, y: cy + v[1] * k};
      });
    }
    function plate(index, cx, cy, width, yaw, roll, alpha, awaken = 0) {
      if (alpha <= 0 || width < 2) return;
      const item = plates[index], portrait = index === 4, height = width * (portrait ? 1 : .625);
      const corners = panelQuad(cx, cy, width, height, yaw, roll);
      p.save(); p.globalAlpha = alpha;
      const edge = corners.map(q => ({x: cx + (q.x - cx) * 1.038, y: cy + (q.y - cy) * 1.067}));
      const thickness = edge.map(q => ({x: q.x + 3, y: q.y + 5}));
      polygon(p, thickness); p.fillStyle = '#020b11'; p.fill(); p.strokeStyle = rgba(62, 137, 160, .29); p.lineWidth = 1; p.stroke();
      polygon(p, edge); p.fillStyle = '#082334'; p.fill();
      if (item.ready) {
        const image = item.canvas, sw = image.width, sh = image.height;
        imageTriangle(image, [{x: 0, y: 0}, {x: sw, y: 0}, {x: sw, y: sh}], [corners[0], corners[1], corners[2]]);
        imageTriangle(image, [{x: 0, y: 0}, {x: sw, y: sh}, {x: 0, y: sh}], [corners[0], corners[2], corners[3]]);
        polygon(p, corners); p.fillStyle = rgba(3, 19, 30, .71 * (1 - awaken)); p.fill();
        p.fillStyle = rgba(38, 110, 142, .12 * (1 - awaken)); p.fill();
      } else {
        const g = p.createLinearGradient(cx - width / 2, cy, cx + width / 2, cy + height);
        g.addColorStop(0, '#193f52'); g.addColorStop(1, '#030d16'); polygon(p, corners); p.fillStyle = g; p.fill();
      }
      // A restrained reflected strip and chipped frost stay on the glass surface.
      p.save(); polygon(p, corners); p.clip();
      const reflection = p.createLinearGradient(cx - width * .7, cy - height * .5, cx + width * .5, cy + height * .3);
      reflection.addColorStop(0, 'rgba(209,247,255,0)'); reflection.addColorStop(.38, 'rgba(209,247,255,.025)'); reflection.addColorStop(.48, 'rgba(209,247,255,.12)'); reflection.addColorStop(.56, 'rgba(209,247,255,.025)'); reflection.addColorStop(1, 'rgba(209,247,255,0)');
      p.fillStyle = reflection; p.fillRect(cx - width, cy - height, width * 2, height * 2);
      p.strokeStyle = rgba(195, 234, 245, .14 * (1 - awaken)); p.lineWidth = .7;
      for (let i = 0; i < 7; i++) {
        const xx = cx - width * .5 + width * (i * .137 + .06), yy = cy - height * .5;
        p.beginPath(); p.moveTo(xx, yy); p.lineTo(xx + width * .022, yy + height * .07); p.lineTo(xx - width * .007, yy + height * .13); p.stroke();
      }
      p.restore();
      polygon(p, corners); p.strokeStyle = rgba(166, 230, 245, .36 + awaken * .24); p.lineWidth = .8; p.stroke();
      p.beginPath(); p.moveTo(edge[0].x, edge[0].y); p.lineTo(edge[1].x, edge[1].y); p.strokeStyle = rgba(203, 249, 254, .58 + awaken * .23); p.lineWidth = 1.05; p.stroke();
      p.beginPath(); p.moveTo(edge[0].x, edge[0].y); p.lineTo(edge[3].x, edge[3].y); p.strokeStyle = rgba(111, 210, 232, .36); p.lineWidth = .65; p.stroke();
      if (awaken > .2) {
        const x = corners[0].x + (corners[1].x - corners[0].x) * .07, y = corners[0].y + (corners[1].y - corners[0].y) * .07;
        glow(x, y, width * .18, [105, 223, 244], .33 * awaken, .4);
      }
      p.restore();
    }
    function archivePanels(time, progress, alpha = 1, assemble = 0) {
      const unit = Math.min(W * (small ? .54 : .26), H * .43);
      const positions = small ? [[-.70, -.58, .69, .30, -.10], [.70, -.18, .64, -.32, .09], [-.72, .42, .62, .29, -.09], [.75, .72, .61, -.26, .08]] : [[-1.06, -.46, .74, .28, -.055], [1.06, -.43, .73, -.31, .06], [-1.12, .48, .64, .24, .07], [1.11, .51, .65, -.26, -.055]];
      for (let i = 0; i < 4; i++) {
        const v = positions[i], sway = reduced ? 0 : progress * Math.sin(time * .35 + i * 1.7);
        let x = W * .5 + v[0] * unit + sway * 5, y = H * .51 + v[1] * unit + sway * 2;
        let width = unit * v[2], yaw = v[3] * (1 - progress * .30), roll = v[4] + sway * .004;
        if (assemble > 0) {
          const align = out(assemble / .70);
          const tx = small ? W * (i % 2 ? .73 : .27) : W * (.18 + i * .215), ty = H * .81;
          const targetWidth = Math.min(W * (small ? .40 : .185), H * (small ? .13 : .17) / .625);
          x = mix(x, tx, align); y = mix(y, ty, align); width = mix(width, targetWidth, align);
          yaw = mix(yaw, 0, align); roll = mix(roll, 0, align);
        }
        const a = alpha * (small ? .53 : .76) * (small && i > 1 ? 1 - ease(assemble / .55) : 1);
        plate(i, x, y, width, yaw, roll, a, progress);
      }
      if (!small) {
        // Unlit far panes establish depth, but never compete with the readable work.
        for (const side of [-1, 1]) {
          const x = W * .5 + side * unit * 1.68, y = H * .50 - unit * .12;
          const q = panelQuad(x, y, unit * .33, unit * .55, side * -.40, side * -.035);
          p.save(); p.globalAlpha = alpha * (1 - assemble); polygon(p, q); p.fillStyle = 'rgba(48,100,124,.025)'; p.fill(); p.strokeStyle = 'rgba(104,178,204,.12)'; p.lineWidth = .65; p.stroke(); p.restore();
        }
      }
      if (assemble > 0) {
        // The work frames settle into their lower row before the portrait appears.
        const a = ease((assemble - .50) / .40) * alpha;
        plate(4, W * (small ? .5 : .28), H * (small ? .42 : .46), Math.min(W * (small ? .52 : .24), H * (small ? .24 : .36)), -.08 * (1 - assemble), -.025 * (1 - assemble), a, 1);
      }
    }
    function groundReflection(x, y, size, rotation, energy, alpha = 1) {
      const floor = H * .78;
      p.save(); p.translate(0, floor * 1.44); p.scale(1, -.44);
      crystal(x, y, size, rotation, energy, .15 * alpha, 0, true); p.restore();
      glow(x, floor, size * 1.75, [104, 227, 242], (.30 + energy * .55) * alpha, .085);
    }
    function freezeWave(q) {
      if (q <= 0 || q >= 1 || reduced) return;
      p.save(); p.globalCompositeOperation = 'screen';
      const radius = Math.max(W, H) * out(q), alpha = Math.sin(q * Math.PI) * .18;
      p.strokeStyle = rgba(159, 228, 243, alpha); p.lineWidth = 1.2;
      p.beginPath(); p.ellipse(W * .5, H * .51, radius, radius * .59, 0, 0, TAU); p.stroke();
      p.strokeStyle = rgba(92, 170, 197, alpha * .5); p.lineWidth = 6;
      p.beginPath(); p.ellipse(W * .5, H * .51, radius - 4, Math.max(1, radius * .59 - 4), 0, 0, TAU); p.stroke(); p.restore();
    }
    function chargeRing(charge, holding, t) {
      if (charge <= 0 && !holding) return;
      const radius = crystalSize() * 1.32;
      p.save(); p.translate(bounds.x, bounds.y); p.scale(1, .48); p.rotate(-.08);
      p.strokeStyle = 'rgba(142,213,234,.10)'; p.lineWidth = 1; p.beginPath(); p.arc(0, 0, radius, 0, TAU); p.stroke();
      p.strokeStyle = rgba(174, 242, 251, .65 + .13 * Math.sin(t * 3)); p.lineWidth = 1.7;
      p.beginPath(); p.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(charge)); p.stroke();
      p.restore();
    }
    function finishFrame() {
      if (grainPattern) { p.fillStyle = grainPattern; p.fillRect(0, 0, W, H); }
      const vignette = p.createRadialGradient(W * .5, H * .48, Math.min(W, H) * .28, W * .5, H * .5, Math.max(W, H) * .68);
      vignette.addColorStop(0, 'rgba(0,3,7,0)'); vignette.addColorStop(1, 'rgba(0,3,7,.55)');
      p.fillStyle = vignette; p.fillRect(0, 0, W, H);
      // Keep the text and lower interaction areas quiet without flattening the art.
      const shade = p.createLinearGradient(0, 0, 0, H * .30);
      shade.addColorStop(0, 'rgba(1,8,14,.30)'); shade.addColorStop(1, 'rgba(1,8,14,0)'); p.fillStyle = shade; p.fillRect(0, 0, W, H * .30);
    }
    function draw(input = {}) {
      if (disposed || !p) return;
      if (!promise) prepare();
      phase = input.phase || 'selection'; age = Math.max(0, Number(input.age) || 0);
      const time = Math.max(0, Number(input.time) || age), charge = clamp(Number(input.charge) || 0), holding = !!input.holding;
      pointer = {x: clamp(Number.isFinite(input.pointer?.x) ? input.pointer.x : .5), y: clamp(Number.isFinite(input.pointer?.y) ? input.pointer.y : .5), active: !!input.pointer?.active};
      lastCharge = charge; frames++; setBounds();
      p.setTransform(D, 0, 0, D, 0, 0); p.globalAlpha = 1; p.globalCompositeOperation = 'source-over'; p.imageSmoothingEnabled = true;
      const size = crystalSize(), rotation = .53 + (reduced ? 0 : Math.sin(time * .13) * .10);
      if (phase === 'selection') {
        const arrival = reduced ? 1 : ease(age / 1.6);
        chamber(time * .25, .08);
        const y = bounds.y + (1 - arrival) * H * .06;
        groundReflection(bounds.x, y, size, rotation, .10, arrival);
        shardField(bounds.x, y, size, time, .05, arrival * .85, false);
        crystal(bounds.x, y, size, rotation, .08, arrival);
        shardField(bounds.x, y, size, time, .05, arrival * .65, true);
        freezeWave(age / 1.5);
      } else if (phase === 'transit') {
        const q = clamp(age / (reduced ? 1.2 : 4.1)), room = ease((q - .42) / .48);
        chamber(time * .10, .06 + room * .12);
        archivePanels(0, 0, room);
        const old = 1 - ease((q - .33) / .43), zoom = reduced ? 1 : 1 + q * q * 9;
        if (old > 0) {
          shardField(bounds.x, bounds.y, size * zoom, time, .18, old * .6, false, 1 + q);
          crystal(bounds.x, bounds.y, size * zoom, rotation + q * .20, .15 + q * .35, old);
        }
        if (room > 0) {
          const local = ease((q - .67) / .33);
          groundReflection(bounds.x, bounds.y, size, .53, .02, local);
          crystal(bounds.x, bounds.y, size * mix(.83, 1, local), .53, .02, local);
        }
        if (!reduced && q > .22 && q < .84) {
          p.save(); p.globalAlpha = Math.sin(clamp((q - .22) / .62) * Math.PI) * .22;
          for (let i = 0; i < 16; i++) {
            const a = i * TAU / 16 + .14, r = Math.min(W, H) * (.2 + q * q * .8);
            p.strokeStyle = i % 3 ? 'rgba(90,175,207,.21)' : 'rgba(184,238,251,.35)'; p.lineWidth = i % 3 ? .6 : 1.2;
            p.beginPath(); p.moveTo(bounds.x + Math.cos(a) * r, bounds.y + Math.sin(a) * r); p.lineTo(bounds.x + Math.cos(a) * r * 2, bounds.y + Math.sin(a) * r * 2); p.stroke();
          }
          p.restore();
        }
      } else if (phase === 'archive') {
        const arrival = reduced ? 1 : ease(age / 1.2);
        chamber(charge * 3, charge * .38);
        archivePanels(charge * 3, charge * .42, arrival);
        groundReflection(bounds.x, bounds.y, size, .53 + charge * .28, charge * .8);
        shardField(bounds.x, bounds.y, size, charge * 13, charge, arrival * .65, false, 1 + charge * .11);
        crystal(bounds.x, bounds.y, size * (1 + charge * .035), .53 + charge * .28, .04 + charge * .86, 1);
        shardField(bounds.x, bounds.y, size, charge * 13, charge, arrival * .55, true, 1 + charge * .11);
        chargeRing(charge, holding, time);
      } else if (phase === 'awakening') {
        const q = clamp(age / (reduced ? 1.8 : 4.8)), light = out(q / .65);
        chamber(time * .8, .4 + Math.sin(q * Math.PI) * .45);
        archivePanels(time, light, 1);
        groundReflection(bounds.x, bounds.y, size, .81 + q * .18, 1 - q * .45);
        shardField(bounds.x, bounds.y, size, time + 13, 1, 1 - q * .6, false, 1 + q * 1.2);
        crystal(bounds.x, bounds.y, size * (1 + Math.sin(q * Math.PI) * .05), .81 + q * .18, .95 - q * .35, 1, ease(q) * .35);
        shardField(bounds.x, bounds.y, size, time + 13, 1, 1 - q * .6, true, 1 + q * 1.2);
        freezeWave(q / .76);
        if (q > .22 && q < .9) {
          for (let i = 0; i < 16; i++) {
            const a = i * 2.399, r = size * (1.3 + q * 2.2), xx = bounds.x + Math.cos(a) * r, yy = bounds.y + Math.sin(a) * r * .6;
            p.fillStyle = rgba(199, 246, 255, .45 * Math.sin(q * Math.PI)); p.fillRect(xx, yy, 1.5, 1.5);
          }
        }
      } else if (phase === 'reveal') {
        const q = ease(age / (reduced ? 1.4 : 4.2));
        chamber(time * .8, .38 * (1 - q * .4));
        archivePanels(time, 1, 1, q);
        const x = mix(bounds.x, W * (small ? .5 : .74), q), y = mix(bounds.y, H * .44, q);
        crystal(x, y, size * (1 - q * .68), .99 + q * .25, .6, 1 - ease(q / .42), q * .6);
        if (q > .72) {
          const dark = ease((q - .72) / .28) * .15; p.fillStyle = rgba(1, 12, 20, dark); p.fillRect(0, 0, W, H);
        }
      } else {
        chamber(time, .20); archivePanels(time, 1); crystal(bounds.x, bounds.y, size, rotation, .30);
      }
      finishFrame();
    }
    function destroy() {
      if (disposed) return; disposed = true;
      for (const cancel of [...cleanups]) cancel(); cleanups.clear();
      for (const plate of plates) {
        plate.image.onload = plate.image.onerror = null; plate.image.removeAttribute('src');
        if (plate.canvas) plate.canvas.width = plate.canvas.height = 1;
        plate.canvas = null; plate.ready = false;
      }
      grain.width = grain.height = 1; grainPattern = null;
    }
    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {prepare, resize, draw, coreBounds: () => ({...bounds}), destroy,
      state: () => ({phase, age, charge: lastCharge, frames, disposed, prepared, loadedImages: plates.filter(q => q.ready).length, imageFailures, width: W, height: H, dpr: D})};
  };
})();
