/*!
 *         ,.--~~~~--.
 *   ___,-'   /'o'\   '-.___
 *      '-.__ \___/ __.-'      Farland_game  /  01
 *           '-----'           چشماتو بستی، من هنوز اینجام.
 */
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
    const ramps=[['020104','31101c'],['28020b','dc1536'],['4b0719','f85a66'],['6e3344','e7a594'],['4c343d','f1d8be']];
    const values=[];
    for(const [from,to]of ramps){const a=from.match(/\w\w/g).map(v=>parseInt(v,16)),b=to.match(/\w\w/g).map(v=>parseInt(v,16));for(let i=0;i<21;i++)values.push(a.map((v,k)=>Math.round(mix(v,b[k],i/20))));}
    return values;
  })();
  // A dim frame samples only a fraction of the 32³ colours. Map each one
  // to the original ink palette on first encounter, avoiding a cold-start stall.
  const inkIndex = new Uint8Array(32768);
  function nearestInk(key) {
    const r=(key>>10)*8+4, g=((key>>5)&31)*8+4, b=(key&31)*8+4;
    let closest=0, best=Infinity;
    for(let i=0;i<horrorPalette.length;i++){
      const c=horrorPalette[i], dr=r-c[0], dg=g-c[1], db=b-c[2];
      const difference=dr*dr*.85+dg*dg*1.15+db*db;
      if(difference<best){best=difference;closest=i;}
    }
    return inkIndex[key]=closest+1;
  }

  // Detailed iris artwork is baked once. Its circular limbus stays thin, so the
  // clipped iris reads as a human eye rather than two dark vertical bars.
  function humanIrisTexture(angry) {
    const image=surface(512,512),q=image.getContext('2d',{willReadFrequently:true}),rnd=random(90417),R=244,c=256;
    const base=q.createRadialGradient(c,c,22,c,c,R);
    for(const [at,normal,hot] of [[0,'#340b17','#48020a'],[.24,'#c87c68','#ff765c'],[.40,'#ad5154','#ef2639'],[.63,'#7a2c3b','#c00b28'],[.84,'#963a48','#da1631'],[.97,'#642039','#81071e'],[1,'#240c19','#35050e']])base.addColorStop(at,angry?hot:normal);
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
    if (!main) return {resize() {}, draw() {}, eyeBounds: () => ({x: .39, y: .49, rx: .29, ry: .18}), pupilBounds:()=>null, hitTestPupil:()=>false, proximity:()=>0, destroy() {}};
    const pixel=surface(1,1),p=pixel.getContext('2d',{alpha:false,willReadFrequently:true});
    const membranePlate=surface(1,1),membrane=membranePlate.getContext('2d',{alpha:false,willReadFrequently:true});
    const veinPlate=surface(1,1),inkMask=veinPlate.getContext('2d',{willReadFrequently:true});
    let plateX,plateY,cachedAnger=null;
    const presentation = surface(320, 180), screen = presentation.getContext('2d', {alpha: false, willReadFrequently: true});
    const vascularMask=surface(1,1),vascular=vascularMask.getContext('2d',{willReadFrequently:true});
    const vascularRaster=surface(320,180),vascularScreen=vascularRaster.getContext('2d',{willReadFrequently:true});
    const lastDestruction = surface(1, 1), fracture = lastDestruction.getContext('2d');
    const detailedIris=humanIrisTexture(false), detailedRedIris=humanIrisTexture(true);
    const humanBackdrop=surface(1,1),skin=humanBackdrop.getContext('2d',{alpha:false,willReadFrequently:true});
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
    // Continue the v48 particle stream after the retired grain pass.
    const fragments=random(3728097639);
    const debris = Array.from({length: 155}, (_, i) => ({
      x: fragments(), y: .25 + fragments() * .35, vx: (fragments() - .5) * 1.4, vy: -.12 - fragments() * .33,
      spin: (fragments() - .5) * 15, size: .002 + fragments() * .009, delay: fragments() * .74, color: i % 8,
      texture: i % 3
    }));
    const knifeCuts = Array.from({length: 13}, (_, i) => ({
      at: .08 + i * .112, fromLeft: i % 2 === 0, y: .14 + fragments() * .69,
      angle: (fragments() - .5) * .78, target: .25 + fragments() * .5, size: .09 + fragments() * .045
    }));
    let W = 1, H = 1, dpr = 1, pw = 640, ph = 360, mobile = false, disposed = false;
    let bx = .39, by = .49, brx = .30, bry = .18;
    let gazeX = 0, gazeY = 0, lastTime = 0, lastPhase = '', splitReady = false;
    let previousNear = 0, nearGlitchAt = -10, mouseNear = 0;
    let renderedPupil = null, pupilAperture = null, eyeInteractive = false;
    let shards = [], crimsonVeins = [];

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
      const w=Math.max(1,width),h=Math.max(1,height);
      const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
      if(w===W&&h===H&&ratio===dpr&&plateX!==undefined)return;
      W=w; H=h; dpr=ratio;
      canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
      const compact=W>=540&&H<=520&&W>H;
      mobile=W<=760&&!compact;
      // Widen the shutter into free space beside the console on tablets.
      const available=.96 - clamp(W*.25,286,340)/W;
      brx=mobile?.445:compact?.215:Math.min(.315,available*.443);
      bx=mobile?.5:compact?.267:Math.min(.385,available-brx-14/W);
      by=mobile?(H<=680?.285:.305):compact?.46:.47;
      bry=Math.min(mobile?(H<=680?.12:.145):.235,W*brx*.49/H);
      // Keep square pixels even when the viewport aspect ratio changes.
      pw = Math.max(320, Math.min(700, Math.round(W / (mobile ? 1.45 : 2.0))));
      ph = Math.max(180, Math.round(pw * H / W));
      pixel.width = vascularMask.width = pw; pixel.height = vascularMask.height = ph;
      plateX=Math.floor(pw*(bx-brx))-2;plateY=Math.floor(ph*(by-bry))-2;
      membranePlate.width=veinPlate.width=Math.ceil(2*pw*brx)+6;
      membranePlate.height=veinPlate.height=Math.ceil(2*ph*bry)+6;
      for(const brush of [membrane,inkMask])brush.setTransform(1,0,0,1,-plateX,-plateY);
      cachedAnger=null; splitReady=false; renderedPupil=pupilAperture=null; mouseNear=0;
      rebuildHumanBackdrop();rebuildCrimsonVeins();createShards();
      main.imageSmoothingEnabled = false;
    }

    function vessel(p, x, y, direction, length, angle, branchCount, alpha, width, phase) {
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

    // Each released seal gives the dark another pair of lids. They watch
    // from the margins, away from the real, touchable pupil and the controls.
    // Positions are relative to the socket, so they survive a quarter turn.
    const periphery=[
      [-.93,1.30,1.08,-.14], [.86,1.47,.84,.21],
      [-.57,1.80,.65,.16], [.44,1.67,1.24,-.09], [-.09,1.92,.88,.08]
    ];
    const portrait=[
      [.12,-1.13,1.02,-.16], [.88,1.03,1.05,.17],
      [.86,-1.24,.79,.25], [.12,.92,.72,-.09], [.5,1.68,1.26,.06]
    ];
    function witnesses(width,height,{age,time,anger,victory,alarm,release,lookX,lookY}){
      const fade=victory?1-smooth((age-1.71)/.58):reduced?1:smooth((age-.6)/1.57);
      if(fade<=0)return;
      const seats=mobile?portrait:periphery;
      const radius=Math.max(4,Math.min(width*brx*.128,height*bry*.16));
      for(let i=0;i<seats.length;i++){
        if(mobile&&i===4&&!victory)continue;
        const [u,v,size,tilt]=seats[i];
        const radiusX=radius*size, r=Math.min(radiusX,height*.037);
        const x=width*(mobile?u:bx+brx*u);
        const y=height*clamp(by+bry*v,mobile?.164:.17,mobile&&i!==4?(H<=680?.365:.414):.896);
        const active=smooth(anger*5+.72-i);
        const life=reduced?.6:.5+.5*Math.sin(time*(.57+i*.052)+i*4.62);
        const attention=Math.max(active,alarm,release*.58);
        const blink=reduced?1:blinkAt(time+i*2.7+.85);
        const lid=(.15+.62*attention+.22*life)*blink*(victory?1-smooth((age-1.42-.085*i)/.39):1);
        const strength=fade*clamp(.17+.37*attention+.12*life+.31*alarm+.26*release);
        if(lid<.03||strength<.02)continue;
        screen.save();screen.translate(x,y);screen.rotate(tilt);
        screen.globalAlpha=strength;
        const shadow=screen.createRadialGradient(0,0,r*.31,0,0,r*2.35);
        shadow.addColorStop(0,'#020104');shadow.addColorStop(.52,'#090106b3');shadow.addColorStop(1,'#13020b00');
        oval(screen,0,0,r*2.36,r*1.52,shadow);
        // Slightly asymmetric folds and a very small window of reflected light.
        screen.beginPath();screen.moveTo(-1.32*r,.08*r);
        screen.bezierCurveTo(-.78*r,-.93*r*lid,.19*r,-.74*r*lid,1.26*r,-.21*r);
        screen.lineWidth=Math.max(.56,r*.041);screen.strokeStyle='#7d172c';screen.stroke();
        livingEyePath(0,0,r,r*.49,lid,.28,screen);
        screen.fillStyle='#be4254';screen.fill();screen.clip();
        const offset=r*(lookX*.27+.06*Math.sin(i*2.5))*(1-alarm);
        oval(screen,offset,lookY*r*.1,r*.48,r*.48,'#300515');
        oval(screen,offset,lookY*r*.1,r*.33,r*.33,'#f52641');
        oval(screen,offset,lookY*r*.1,r*.17,r*.31,'#050109');
        oval(screen,offset-r*.16,-.09*r,Math.max(.7,r*.09),Math.max(.55,r*.08),'#ffe0ce');
        screen.restore();
      }
    }

    function presentEye(anger,victory,age,strike,watch){
      const corruption = Math.floor(clamp(anger) * 4) / 4;
      // Coarsen the complete scene, not only the iris. Quantized steps avoid
      // reallocating the raster for every sub-pixel pointer movement.
      const contact = reduced ? 0 : Math.round(Math.max(mouseNear, strike * .85) * 8) / 8;
      const width = Math.max(mobile ? 64 : 96, Math.round(clamp(W / (mobile ? 1.85 : 3.0), mobile ? 154 : 292, mobile ? 212 : 468) * (1 - corruption * .08) * (1 - contact * .66)));
      const height = Math.max(1, Math.round(width * H / W));
      if (presentation.width !== width || presentation.height !== height) {
        presentation.width = vascularRaster.width = width; presentation.height = vascularRaster.height = height;
      }
      screen.imageSmoothingEnabled = true;
      screen.drawImage(pixel, 0, 0, width, height);
      const frame = screen.getImageData(0, 0, width, height), data = frame.data;
      const ditherAmount=smooth((anger-.18)/.72);
      let vesselPixels=null;
      if(ditherAmount>0){
        vascularScreen.clearRect(0,0,width,height);vascularScreen.imageSmoothingEnabled=true;
        vascularScreen.drawImage(vascularMask,0,0,width,height);
        vesselPixels=vascularScreen.getImageData(0,0,width,height).data;
      }
      // Ordered one-bit luminance, with crimson replacing the light ink in blood
      // and iris regions. The fixed screen-space matrix never flickers over time.
      const threshold=[0,48,12,60,3,51,15,63,32,16,44,28,35,19,47,31,
        8,56,4,52,11,59,7,55,40,24,36,20,43,27,39,23,
        2,50,14,62,1,49,13,61,34,18,46,30,33,17,45,29,
        10,58,6,54,9,57,5,53,42,26,38,22,41,25,37,21];
      const dark=[9,2,5],bone=[236,207,181],crimson=[255,22,40];
      // Keep high contrast dots outside the lettering as the inks separate.
      const clearTo=height*(mobile?.126:.186);
      const fadeLength=Math.max(1,height*(by-bry)-clearTo);
      for (let y = 0, offset = 0; y < height; y++) {
        const density=victory?ditherAmount:ditherAmount*smooth((y-clearTo)/fadeLength);
        for(let x=0;x<width;x++,offset+=4){
          const noise=(Math.imul(x+17,1973)^Math.imul(y+31,9277)^Math.imul(x*y+11,26699))>>>0;
          const oneBit=density>=1||density>((noise^(noise>>>9))&4095)/4096;
          if(oneBit){
            const r=data[offset],g=data[offset+1],b=data[offset+2];
            const coverage=vesselPixels?vesselPixels[offset+3]/255:0;
            const vessel=vesselPixels?vesselPixels[offset]*coverage:0;
            const inIris=vesselPixels&&vesselPixels[offset+2]*coverage>22;
            // The sclera is bone/charcoal even when its source shading is bloodshot.
            // Only the anatomical vessel mask and iris are allowed crimson ink.
            const red=vessel>22||(inIris&&r>58&&r>g*1.58&&r>b*1.30);
            let luminance=red?(r*.66+g*.24+b*.10)/230:(r*.2126+g*.7152+b*.0722)/215;
            luminance=clamp((luminance-.055)*1.42);
            if(vessel>22)luminance=Math.max(.80+.16*clamp(vessel/170),luminance);
            const ink=luminance>(threshold[(y&7)*8+(x&7)]+.5)/64?(red?crimson:bone):dark;
            data[offset]=ink[0];data[offset+1]=ink[1];data[offset+2]=ink[2];
          }else{
            const grain=(((noise^(noise>>>7))&15)-7.5)*.105;
            const r = clamp(data[offset] + grain, 0, 255) >> 3;
            const g = clamp(data[offset + 1] + grain, 0, 255) >> 3;
            const b = clamp(data[offset + 2] + grain, 0, 255) >> 3;
            const key=(r<<10)|(g<<5)|b;
            const ink=horrorPalette[(inkIndex[key]||nearestInk(key))-1];
            data[offset]=ink[0];data[offset+1]=ink[1];data[offset+2]=ink[2];
          }
        }
      }
      screen.putImageData(frame, 0, 0);
      if(watch)witnesses(width,height,watch);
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

    function drawTransitionEye(state) {
      // The first exposed eye pixels use exactly the same renderer and low-res
      // presentation as the opened eye. There is no smooth legacy handoff.
      drawEye(state);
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

    function rebuildCrimsonVeins(){
      const rnd=random(610721),cx=pw*bx,cy=ph*by,rx=pw*brx,ry=ph*bry;
      crimsonVeins=[];
      for(let i=0;i<22;i++){
        const side=i%2?1:-1,row=(i>>1)/10;
        const x=cx+side*rx*(.91+rnd()*.075),y=cy+ry*((row-.5)*1.58+(rnd()-.5)*.10);
        const reach=rx*(.34+rnd()*.28),endX=x-side*reach,endY=y+ry*(rnd()-.5)*.60;
        const ax=x-side*reach*.27,ay=y+ry*(rnd()-.5)*.24,bx2=x-side*reach*.68,by2=endY+ry*(rnd()-.5)*.20;
        const stem=new Path2D(),twigs=new Path2D();stem.moveTo(x,y);stem.bezierCurveTo(ax,ay,bx2,by2,endX,endY);
        const point=t=>{const u=1-t;return{x:u*u*u*x+3*u*u*t*ax+3*u*t*t*bx2+t*t*t*endX,y:u*u*u*y+3*u*u*t*ay+3*u*t*t*by2+t*t*t*endY};};
        for(let j=0;j<3;j++){
          const at=point(.24+j*.20),turn=j%2?1:-1,dx=-side*reach*(.19+rnd()*.14),dy=ry*turn*(.08+rnd()*.16);
          twigs.moveTo(at.x,at.y);twigs.quadraticCurveTo(at.x+dx*.45,at.y+dy*.12,at.x+dx,at.y+dy);
          if(j===1){const midX=at.x+dx*.475,midY=at.y+dy*.31;twigs.moveTo(midX,midY);twigs.quadraticCurveTo(midX+dx*.20,midY-dy*.27,midX+dx*.54,midY-dy*.58);}
        }
        crimsonVeins.push({stem,twigs,weight:.62+rnd()*.45});
      }
    }

    function livingEyePath(cx,cy,rx,ry,open,anger,context=p){
      const height=ry*open,squint=1-anger*.29;
      context.beginPath?.();context.moveTo(cx-rx,cy+ry*.045);
      context.bezierCurveTo(cx-rx*.63,cy-height*(.98*squint+anger*.12),cx+rx*.39,cy-height*(1.17*squint-anger*.04),cx+rx,cy-ry*.035);
      context.bezierCurveTo(cx+rx*.58,cy+height*.81,cx-rx*.38,cy+height*.96,cx-rx,cy+ry*.045);context.closePath();
    }

    // The white of the eye, capillaries and ink mask only change on a
    // gesture. Cache their actual bounds and keep moving the eyelids above.
    function paintMembrane(cx,cy,rx,ry,anger,blood){
      if(cachedAnger===anger)return;
      cachedAnger=anger;
      const p=membrane, vascular=inkMask;
      vascular.clearRect(plateX,plateY,veinPlate.width,veinPlate.height);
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
        vessel(p,x,y,-side,reach,ang,2+(i%3===0),.13+anger*.45,.28+anger*.66,v.phase+i*.23);
        if(i%5===0)vessel(p,x,y,-side,reach*.94,ang,3,.14+anger*.46,.42+anger*.77,v.phase+i*.23);
      }
      if(anger>.24)for(const v of bloodVessels){
        const x=cx+v.side*rx*(.72+v.u*.22),y=cy+v.v*ry;
        vessel(p,x,y,-v.side,rx*v.reach*.79,v.angle,3,smooth((anger-.24)/.76)*.63,.40+anger*.86,v.phase);
      }
      const rage=smooth((anger-.18)/.82);
      if(anger>.18){
        vascular.strokeStyle='#f00';vascular.globalAlpha=rage;
        for(const v of crimsonVeins){
          p.strokeStyle=`rgba(101,3,23,${rage*.76})`;p.lineWidth=1.2+rage*(v.weight+1.1);p.stroke(v.stem);
          p.strokeStyle=`rgba(243,18,43,${rage*.98})`;p.lineWidth=.48+rage*(1.12+v.weight*.66);p.stroke(v.stem);
          vascular.lineWidth=p.lineWidth;vascular.stroke(v.stem);
          p.strokeStyle=`rgba(229,12,39,${rage*.94})`;p.lineWidth=.34+rage*(.61+v.weight*.44);p.stroke(v.twigs);
          vascular.lineWidth=p.lineWidth;vascular.stroke(v.twigs);
        }
      }
    }

    function drawEye({age=2,time=0,pointer,hoverPointer,anger=0,hit=0,strike=0,
                      mistakeAge=10,unlockAge=10,victory=false,interactive=false}){
      anger=clamp(anger);hit=reduced?0:clamp(hit);strike=!reduced&&interactive?clamp(strike):0;
      eyeInteractive=interactive;
      p.setTransform(1,0,0,1,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';p.drawImage(humanBackdrop,0,0);
      const cx=pw*bx,cy=ph*by,rx=pw*brx,ry=ph*bry;
      const live=!reduced&&(interactive||victory);
      // A missed sign holds the gaze. The contraction on an opening lock
      // precedes a slower dilation, in the same rhythm as the latch.
      const alarm=live?smooth(mistakeAge/.24)*(1-smooth((mistakeAge-.49)/1.44)):0;
      const release=live?smooth(unlockAge/.19)*(1-smooth((unlockAge-.22)/.86)):0;
      const breath=live?Math.sin(time*1.61+.62*Math.sin(time*.82))+.23*Math.sin(time*3.71):0;
      const settle=victory?smooth(age/.73):alarm*.85;
      const pointerX=pointer?.active?clamp(pointer.x,-.2,1.2):bx+(live?Math.sin(time*.19)*.065:0);
      const pointerY=pointer?.active?clamp(pointer.y,-.2,1.2):by+(live?Math.sin(time*.27)*.045:0);
      const near=pointer?.active?clamp(1-Math.hypot((pointerX-bx)/brx,(pointerY-by)/(bry*1.8))/1.35):.15;
      const dt=clamp(time-lastTime,0,.08);lastTime=time;
      const follow=!live||(lastPhase!=='eye'&&lastPhase!=='victory')?1:1-Math.exp(-dt*(9+alarm*8));
      const lookX=clamp((pointerX-bx)/brx,-1,1)*(1-settle);
      const lookY=clamp((pointerY-by)/(bry*2),-1,1)*(1-settle);
      gazeX=mix(gazeX,lookX*rx*.19,follow);
      gazeY=mix(gazeY,lookY*ry*.19,follow);
      const opening=reduced||victory?1:smooth(age/1.28)*blinkAt(time)*(1+breath*.033+alarm*.115-release*.12);
      // A direct touch makes one involuntary blink: quick closure, a short hold,
      // then a slower recovery. It is independent of gesture feedback and rage.
      const strikeAge=(1-strike)*.65;
      const impactBlink=strike>0?smooth(strikeAge/.045)*(1-smooth((strikeAge-.10)/.32)):0;
      const eyeOpen=(victory?opening*(1-smooth((age-1.25)/.50)):opening)*(1-impactBlink*.997);
      const ix=cx+gazeX,iy=cy+gazeY,irisR=ry*.90;
      const pupilR=irisR*clamp(.435-near*.205-anger*.035+.029*breath+alarm*.236-release*.11,.17,.69);
      pupilAperture=new Path2D();livingEyePath(cx,cy,rx,ry,eyeOpen,anger,pupilAperture);
      renderedPupil={x:ix/pw,y:iy/ph,rx:pupilR*1.035/pw,ry:pupilR*1.035/ph,open:eyeOpen,visible:interactive&&eyeOpen>.04};
      // Hover is the real pointer even when gaze is driven by camera landmarks.
      // Distances are measured from the moving pupil, in the same square pixels.
      const hover=interactive&&hoverPointer?.active&&Number.isFinite(hoverPointer.x)&&Number.isFinite(hoverPointer.y);
      const targetNear=hover?smooth(clamp(1-(Math.hypot(hoverPointer.x*pw-ix,hoverPointer.y*ph-iy)-pupilR*.80)/(irisR*.95))):0;
      mouseNear=interactive?mix(mouseNear,targetNear,dt>0?1-Math.exp(-dt*15):1):0;
      const upper=ry*eyeOpen*(1-anger*.29),blood=.16+smooth(anger)*.84;
      // Sculpted orbital shadow and warm skin planes sit behind the eyelids.
      const socket=p.createRadialGradient(cx,cy,ry*.6,cx,cy,rx*1.14);socket.addColorStop(0,'#08020800');socket.addColorStop(.60,'#14080e24');socket.addColorStop(1,'#03010500');oval(p,cx,cy,rx*1.15,ry*1.9,socket);
      paintMembrane(cx,cy,rx,ry,anger,blood);
      p.save();p.clip(pupilAperture);p.drawImage(membranePlate,plateX,plateY);
      if(anger>.18){
        vascular.clearRect(0,0,pw,ph);
        vascular.save();vascular.clip(pupilAperture);vascular.drawImage(veinPlate,plateX,plateY);
        // Red marks true vessels; blue marks the iris inside the moving aperture.
        // Keeping both in this mask prevents a red iris ghost under a closed lid.
        vascular.globalAlpha=1;vascular.globalCompositeOperation='destination-out';oval(vascular,ix,iy,irisR*1.035,irisR*1.035,'#000');
        vascular.globalCompositeOperation='source-over';oval(vascular,ix,iy,irisR,irisR,'#00f');vascular.restore();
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
      p.globalAlpha=clamp(.72+anger*.28+alarm*.23);
      p.drawImage(detailedRedIris,ix-irisR,iy-irisR,irisR*2,irisR*2);p.globalAlpha=1;
      const ruby=p.createRadialGradient(ix,iy,pupilR*.8,ix,iy,irisR);
      ruby.addColorStop(0,'#ff14292e');ruby.addColorStop(.70,'#e8072029');ruby.addColorStop(1,'#5e001c00');oval(p,ix,iy,irisR,irisR,ruby);
      // Rounded corneal lighting keeps the circular iris readable through the lid.
      const cornea=p.createRadialGradient(ix-irisR*.24,iy+irisR*.30,irisR*.08,ix,iy,irisR);
      cornea.addColorStop(0,'#ffc4ac15');cornea.addColorStop(.70,'#c63e5300');cornea.addColorStop(.94,'#24071b13');cornea.addColorStop(1,'#22071575');oval(p,ix,iy,irisR,irisR,cornea);
      const pupil=p.createRadialGradient(ix-pupilR*.15,iy+pupilR*.1,0,ix,iy,pupilR*1.035);
      pupil.addColorStop(0,'#010104');pupil.addColorStop(.91,'#030107');pupil.addColorStop(1,'#1c0413');oval(p,ix,iy,pupilR*1.035,pupilR*1.035,pupil);
      p.strokeStyle='#1b0214b0';p.lineWidth=.48;
      p.beginPath();
      for(let k=0;k<110;k++){const a=k*TAU/110,len=irisR*(.015+.025*Math.sin(k*12.73)**2);p.moveTo(ix+Math.cos(a)*pupilR,iy+Math.sin(a)*pupilR);p.lineTo(ix+Math.cos(a+.009)*(pupilR+len),iy+Math.sin(a+.009)*(pupilR+len));}
      p.stroke();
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
      if(strike>0&&!reduced)drawContactStatic(strike,time);
      const watch=interactive||victory?{age,time,anger,victory,alarm,release,lookX,lookY}:null;
      presentEye(anger,victory,age,strike,watch);
    }

    function drawContactStatic(strength,time){
      // Brief bounded signal damage after a deliberate click. There is no
      // full-screen flash or periodic strobe; the interference simply decays.
      const energy=strength*strength,rnd=random((Math.floor(time*24)+1)*19597);
      p.save();p.globalAlpha=1;
      for(let i=0;i<7;i++){
        const y=Math.floor(rnd()*ph),h=1+Math.floor(rnd()*3),shift=(rnd()-.5)*pw*.035*energy;
        p.drawImage(pixel,0,y,pw,h,shift,y,pw,h);
        p.fillStyle=`rgba(244,45,67,${energy*(.10+rnd()*.16)})`;p.fillRect(0,y,pw,h);
      }
      for(let i=0,n=Math.round(pw*ph*.007*energy);i<n;i++){
        const x=Math.floor(rnd()*pw),y=Math.floor(rnd()*ph);
        p.fillStyle=i%3?`rgba(225,162,150,${.18*energy})`:`rgba(244,21,49,${.45*energy})`;
        p.fillRect(x,y,1+rnd()*3,1);
      }
      p.restore();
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
      // Only the very last break frame becomes the torn page. Avoid copying
      // the full-resolution canvas on every tick of the destruction sequence.
      if(phase==='split'&&lastPhase==='destruction'&&!reduced){
        lastDestruction.width=canvas.width;lastDestruction.height=canvas.height;
        fracture.drawImage(canvas,0,0);splitReady=true;
      }
      if(phase==='eye'&&splitReady){
        lastDestruction.width=lastDestruction.height=1;splitReady=false;
      }
      main.setTransform(dpr, 0, 0, dpr, 0, 0); main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
      main.clearRect(0, 0, W, H);
      if(phase!=='eye'){eyeInteractive=false;mouseNear=0;if(phase==='destruction')renderedPupil=null;}
      if (phase === 'destruction') drawDestruction(state);
      else if (phase === 'split') drawSplit(state);
      else drawEye({...state, interactive: phase === 'eye', victory: phase === 'victory', anger: phase === 'victory' ? 1 : state.anger});
      lastPhase = phase;
    }

    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {
      resize, draw,
      eyeBounds: () => ({x: bx, y: by, rx: brx, ry: bry}),
      pupilBounds: () => renderedPupil ? {...renderedPupil} : null,
      proximity: () => reduced ? 0 : mouseNear,
      hitTestPupil(x,y) {
        if(disposed||!eyeInteractive||!renderedPupil?.visible||!pupilAperture||!Number.isFinite(x)||!Number.isFinite(y))return false;
        const v=renderedPupil;
        return ((x-v.x)/v.rx)**2+((y-v.y)/v.ry)**2<=1&&p.isPointInPath(pupilAperture,x*pw,y*ph);
      },
      destroy() {
        disposed=true;pixel.width=presentation.width=membranePlate.width=veinPlate.width=lastDestruction.width=1;
        detailedIris.width=detailedRedIris.width=humanBackdrop.width=vascularMask.width=vascularRaster.width=1;
        shards = []; crimsonVeins = []; renderedPupil=null;pupilAperture=null;eyeInteractive=false;mouseNear=0;
      }
    };
  };
})();
