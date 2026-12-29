/* Farland / the last curtain.
   The performance is taken from the owner's corrected, expanded square video.
   Its complete framing is deliberately rendered to a nearest-neighbour surface.
   The matching original soundtrack is clocked through onMediaTime. Navigation and
   sound remain owned by red-mode; this renderer never requests a camera. */
(() => {
  'use strict';

  const SCRIPT_URL = document.currentScript?.src || new URL('red-finale.js', document.baseURI).href;
  const asset=name=>new URL(`assets/${name}?v=19.0`,SCRIPT_URL).href;
  const TAU = Math.PI * 2;
  const SPRITE_WIDTH = 320;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const ease = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const out = q => 1 - (1 - clamp(q)) ** 3;
  // Keep all 14.4 seconds of the new video and its complete source soundtrack.
  // Briefly hold the final decoded frame before the existing retreat begins.
  const PERFORMANCE_DURATION = 14.50;
  const NORMAL = Object.freeze({black:.52, ritual:.52+PERFORMANCE_DURATION,
    retreat:1.70+PERFORMANCE_DURATION, lunge:2.28+PERFORMANCE_DURATION,
    impact:2.58+PERFORMANCE_DURATION, fall:6.65+PERFORMANCE_DURATION,
    dissolve:9.70+PERFORMANCE_DURATION, end:10.85+PERFORMANCE_DURATION});
  const QUIET = Object.freeze({black:.30, ritual:.30+PERFORMANCE_DURATION,
    impact:1.10+PERFORMANCE_DURATION, fall:7.40+PERFORMANCE_DURATION,
    end:9.40+PERFORMANCE_DURATION});
  const CUES = Object.freeze([
    [NORMAL.ritual,'clownRetreat'], [NORMAL.lunge,'clownLunge'],
    [NORMAL.impact,'glassImpact'], [NORMAL.impact,'evilLaugh'], [NORMAL.fall,'glassFall']
  ]);
  const REDUCED_CUES = Object.freeze([[QUIET.ritual,'clownRetreat'],[QUIET.impact+.08,'quietLaugh']]);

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

  window.createFarlandRedFinale = (canvas, {reduced = false, onCue = () => {}, onMediaTime = () => {}} = {}) => {
    const main = canvas.getContext('2d');
    const pixel = surface(), p = pixel.getContext('2d', {alpha: false, willReadFrequently: true});
    const heldFrame = surface(512,512), hold = heldFrame.getContext('2d',{alpha:false});
    const glassFrame=surface(), glass=glassFrame.getContext('2d',{alpha:false,willReadFrequently:true});
    const pressureFrame=surface(), pressure=pressureFrame.getContext('2d',{alpha:false,willReadFrequently:true});
    const brokenFrame=surface(), broken=brokenFrame.getContext('2d',{alpha:false});
    const video = document.createElement('video');
    video.muted = true; video.defaultMuted = true; video.volume = 0;
    video.playsInline = true; video.preload = 'auto'; video.disablePictureInPicture = true;
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1;
    const covered = new Image(), reveal = new Image(), watcher = new Image();
    covered.decoding = 'async'; reveal.decoding = 'async'; watcher.decoding='async';
    const rng = random(8041987);
    const dust = Array.from({length: 110}, () => ({x: rng(), y: rng(), speed: .1 + rng(), light: rng()}));
    const blood = Array.from({length:58},(_,i)=>({x:rng(),y:rng(),r:.006+rng()*.028,
      length:.04+rng()*.18,shade:rng(),start:.08+rng()*.70,seed:842+i*29}));
    const droplets=Array.from({length:75},()=>({x:rng(),y:rng(),vx:(rng()-.5)*.11,
      vy:-.10+rng()*.13,r:.5+rng()*1.7,delay:rng()*.65,shade:rng()}));
    let shards=[],fractureRays=[],glassCaptured=false,brokenCaptured=false,glassPixels=null,pressurePixels=null,radialField=null;
    let W = 1, H = 1, pw = 1, ph = 1, dpr = 1, disposed = false, prepared = false;
    let preparePromise, videoFailed = false, playPending = false, started = false, hidden = document.hidden, suspended = false;
    let held = false, phase = 'idle', currentAge = 0, fallbackUsed = false;
    let quietPlate=null;
    let completed=false,playbackStatus='idle',playbackError=null,playBlocked=false,playGeneration=0;
    let lastWallAge=null,wallAge=0,performanceActive=false,performanceEnded=false,tailElapsed=0;
    let lastVideoTime=0,lastProgressAt=0,waitingSeconds=0;
    let pixelReadable=true,liveFrame=false,mediaTime=null;
    let watcherBackground='#fe0000',watcherOpacity=0,watcherFrames=0,watcherDone=false,watcherActive=false;
    const fired = new Set(), cleanups = new Set();
    const sourceFrames=new Map();

    function mediaFailure() {
      if(disposed)return;
      videoFailed=true;playPending=false;playbackStatus='error';
      playbackError=`media-${video.error?.code||'unavailable'}`;
      video.pause();try{onMediaTime(null);}catch(_){}
    }
    // Keep observing errors after preloading has timed out. A slow connection may
    // fail much later, while the owner is already inside the eye challenge.
    video.addEventListener('error',mediaFailure);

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
      const movie = reduced ? Promise.resolve(false) : new Promise(resolve => {
        let settled = false;
        const finish = ok => {
          if (settled) return; settled = true; clearTimeout(timer);
          video.removeEventListener('loadeddata', ready); video.removeEventListener('error', fail);
          cleanups.delete(cancel); resolve(ok);
        };
        const ready = () => finish(video.readyState >= 2);
        const fail = () => finish(false);
        const cancel = () => finish(false);
        const timer = setTimeout(() => finish(video.readyState >= 2), 6500);
        cleanups.add(cancel); video.addEventListener('loadeddata', ready); video.addEventListener('error', fail);
        video.src = asset('red-clown-ritual.mp4'); video.load();
      });
      preparePromise = Promise.all([
        movie, loadImage(covered, asset('red-clown-covered.webp')), loadImage(reveal, asset('red-clown-reveal.webp')),
        reduced?Promise.resolve(false):loadImage(watcher,asset('red-watcher-flash.webp'))
      ]).then(results => {
        prepared=!disposed;
        if(!disposed){
          if(covered.naturalWidth)pixelatedSource(covered);if(reveal.naturalWidth)pixelatedSource(reveal);
          if(watcher.naturalWidth){
            // Sample the empty red corner once, so containment has no black bars.
            const swatch=surface(1,1),c=swatch.getContext('2d',{willReadFrequently:true});
            try{c.drawImage(watcher,0,0,watcher.naturalWidth*.06,watcher.naturalHeight*.06,0,0,1,1);
              const color=c.getImageData(0,0,1,1).data;watcherBackground=`rgb(${color[0]},${color[1]},${color[2]})`;
            }catch(_){/* The supplied image's red remains the safe fallback. */}
          }
        }
        return !disposed&&results.some(Boolean);
      });
      return preparePromise;
    }
    function visibility() {
      hidden = document.hidden;
      lastWallAge=null;
      if (hidden) { video.pause(); try { onMediaTime(null); } catch (_) {} }
    }
    document.addEventListener('visibilitychange', visibility);

    function requestPlay() {
      if(disposed||hidden||suspended||reduced||videoFailed||playBlocked||performanceEnded||playPending||video.ended)return;
      const generation=playGeneration;
      playPending=true;lastProgressAt=wallAge;
      let attempt;
      try{attempt=video.play();}catch(error){attempt=Promise.reject(error);}
      Promise.resolve(attempt).then(()=>{
        if(disposed||generation!==playGeneration)return;
        playPending=false;started=true;
        if(hidden||suspended||performanceEnded)video.pause();
      }).catch(error=>{
        if(disposed||generation!==playGeneration)return;
        playPending=false;
        if(hidden||suspended)return;
        playbackError=error?.name||'playback-failed';
        playBlocked=playbackError==='NotAllowedError';
        videoFailed=!playBlocked;playbackStatus=playBlocked?'blocked':'error';
        try{onMediaTime(null);}catch(_){}
      });
    }
    function holdLastFrame() {
      if(video.readyState<2)return;
      try{
        hold.drawImage(video,0,0,heldFrame.width,heldFrame.height);held=true;
        const cached=sourceFrames.get(heldFrame);if(cached)cached.key=null;
      }catch(_){/* The latest decoded video frame remains available. */}
    }
    function advanceClock(age) {
      wallAge=Math.max(0,age);
      const delta=lastWallAge===null?0:Math.max(0,wallAge-lastWallAge);lastWallAge=wallAge;
      mediaTime=null;
      if(hidden||suspended){playbackStatus='paused';return;}
      if(reduced){
        currentAge=wallAge;completed=currentAge>=QUIET.end;playbackStatus=completed?'complete':'reduced';
        if(currentAge>=QUIET.black&&currentAge<QUIET.ritual)mediaTime=currentAge-QUIET.black;
        return;
      }
      if(!performanceActive&&wallAge<NORMAL.black){currentAge=wallAge;playbackStatus='idle';return;}
      performanceActive=true;
      if(performanceEnded){
        tailElapsed+=delta;
        currentAge=NORMAL.ritual-.10+tailElapsed;
        completed=currentAge>=NORMAL.end;
        playbackStatus=completed?'complete':tailElapsed<.10?'holding':'tail';
        return;
      }
      // Only an actual ended video can release the retreat and glass sequence.
      // Wall time spent loading, stalled or waiting for a click never consumes it.
      if(video.ended&&started&&video.currentTime>0){
        performanceEnded=true;tailElapsed=0;holdLastFrame();video.pause();
        currentAge=NORMAL.ritual-.10;playbackStatus='holding';waitingSeconds=0;return;
      }
      const position=Number.isFinite(video.currentTime)?Math.max(0,video.currentTime):0;
      if(position>lastVideoTime+.001){lastProgressAt=wallAge;started=true;}
      lastVideoTime=position;
      currentAge=NORMAL.black+Math.min(position,PERFORMANCE_DURATION-.10);
      if(videoFailed||video.error){playbackStatus='error';waitingSeconds+=delta;return;}
      if(playBlocked){playbackStatus='blocked';waitingSeconds+=delta;return;}
      if(video.readyState>=2&&video.paused&&!playPending)requestPlay();
      const advancing=!video.paused&&!video.seeking&&video.readyState>=3&&wallAge-lastProgressAt<.40;
      if(advancing){
        playbackStatus='playing';waitingSeconds=0;mediaTime=position;
      }else{
        playbackStatus=started?'buffering':'loading';waitingSeconds+=delta;
      }
    }
    function retry() {
      if(disposed||reduced||performanceEnded||completed||hidden||suspended)return false;
      const reload=videoFailed||!!video.error||(!playBlocked&&waitingSeconds>=8);
      playGeneration++;playPending=false;playBlocked=false;playbackError=null;videoFailed=false;
      if(reload){
        video.pause();started=false;held=false;lastVideoTime=0;currentAge=NORMAL.black;
        sourceFrames.delete(video);
        try{video.currentTime=0;}catch(_){}
        video.load();
      }
      waitingSeconds=0;lastProgressAt=wallAge;playbackStatus='loading';
      // Invoke play synchronously inside the retry click to retain user activation.
      requestPlay();return true;
    }
    function resize(width, height) {
      if (disposed) return;
      const w=Math.max(1,width),h=Math.max(1,height);
      const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2350000/(w*h)));
      const outputW=Math.round(w*ratio),outputH=Math.round(h*ratio);
      if(w===W&&h===H&&dpr===ratio&&canvas.width===outputW&&canvas.height===outputH&&shards.length)return;
      W=w; H=h; dpr=ratio;
      // A finer raster keeps the face and hand movements readable while retaining
      // a light pixel texture. Both the source and stage need enough resolution.
      pw = Math.max(192, Math.min(W < 700 ? 360 : 640, Math.round(W / (W < 700 ? 1.2 : 2.2))));
      ph = Math.max(80, Math.round(pw * H / W)); pixel.width = pw; pixel.height = ph;
      if(canvas.width!==outputW)canvas.width=outputW;
      if(canvas.height!==outputH)canvas.height=outputH;
      main.imageSmoothingEnabled=false;p.imageSmoothingEnabled=true;
      glassFrame.width=pw;glassFrame.height=ph;
      if(!reduced){brokenFrame.width=pressureFrame.width=pw;brokenFrame.height=pressureFrame.height=ph;}
      glassCaptured=brokenCaptured=false;glassPixels=pressurePixels=radialField=null;
      quietPlate=null;
      buildShards();
    }
    function preparePressure(){
      if(reduced||radialField)return;
      radialField=new Float32Array(pw*ph*2);
      const s=Math.min(pw,ph),cx=pw*.5,cy=ph*.46;
      for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
        const n=(y*pw+x)*2,r=Math.hypot((x-cx)/s,(y-cy)/s);
        radialField[n]=r;radialField[n+1]=Math.exp(-r*r*5.2);
      }
    }

    function cue(age) {
      for (const [at, name] of (reduced ? REDUCED_CUES : CUES)) {
        if (age >= at && !fired.has(name)) {
          fired.add(name); try { onCue(name); } catch (_) { /* Sound is optional. */ }
        }
      }
    }
    function characterBox(scale = 1, cx = .5, cy = .52) {
      // The expanded upload is square: preserve all four edges without stretching.
      const h = Math.min(ph * .96, pw * .96) * scale, w = h;
      return {x: pw * cx - w / 2, y: ph * cy - h / 2, w, h};
    }
    function performanceBox(scale = 1, cx = .5, cy = .52) {
      // Enlarge the dance inside the original square composition. The face and
      // raised hands remain in view; the impact retains its own existing zoom.
      const size = Math.min(ph * 1.24, pw * 1.06) * scale;
      return {x:pw * cx - size / 2, y:ph * cy - size / 2, w:size, h:size};
    }
    function background() {
      // The full viewport joins the video's own black background without a frame.
      p.fillStyle = '#000'; p.fillRect(0, 0, pw, ph);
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
    function pixelatedSource(source){
      const nativeW=source.videoWidth||source.naturalWidth||source.width;
      const nativeH=source.videoHeight||source.naturalHeight||source.height;
      if(!nativeW||!nativeH)return source;
      let cache=sourceFrames.get(source);
      if(!cache){
        const sprite=surface(SPRITE_WIDTH,Math.round(SPRITE_WIDTH*nativeH/nativeW));
        cache={sprite,context:sprite.getContext('2d',{alpha:false}),key:null};
        sourceFrames.set(source,cache);
      }
      const quality=source===video&&video.getVideoPlaybackQuality?video.getVideoPlaybackQuality():null;
      const key=source===video?`${Math.floor(video.currentTime*18)}:${quality?.totalVideoFrames||0}`:'still';
      if(cache.key===key)return cache.sprite;
      try{
        // Sample the complete original frame, including its original background.
        // No keying, mask, silhouette clipping or colour treatment is applied here.
        const c=cache.context;c.imageSmoothingEnabled=false;
        c.drawImage(source,0,0,cache.sprite.width,cache.sprite.height);
        cache.key=key;return cache.sprite;
      }catch(_){return source;}
    }
    function imageClown(source, box, alpha = 1) {
      p.save(); p.globalAlpha = clamp(alpha);
      try {
        if (source && (source === heldFrame || source.readyState >= 2 || source.naturalWidth > 0)) {
          // Sample the entire supplied video frame with a restrained pixel texture.
          p.globalCompositeOperation = 'source-over';
          p.imageSmoothingEnabled=false;
          p.drawImage(pixelatedSource(source), Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h));
        } else { fallbackUsed = true; emergencyClown(box, source === reveal); }
      } catch (_) { fallbackUsed = true; emergencyClown(box, source === reveal); }
      p.restore();
    }
    function film(time, opacity = 1) {
      // Fine dark scanlines on the impact image leave the empty black stage black.
      p.globalAlpha = .025 * opacity; p.fillStyle = '#000';
      for (let y = 0; y < ph; y += 4) p.fillRect(0, y, pw, 1);
      p.globalAlpha = 1;
    }
    function ritual(age, time) {
      const q = clamp((age - NORMAL.black) / .55), box = performanceBox();
      let source = covered;
      if (video.readyState >= 2 && !videoFailed) {
        source = video; liveFrame = true;
        if (age > NORMAL.ritual - .20) {
          try { hold.drawImage(video, 0, 0, heldFrame.width, heldFrame.height); held = true; } catch (_) { /* Still fallback. */ }
        }
      } else {
        fallbackUsed = true;
        box.y += Math.sin(time * 2.1) * ph * .012; box.x += Math.sin(time * .81) * pw * .008;
      }
      imageClown(source, box, ease(q));
    }
    function retreat(age, time) {
      const q = clamp((age - NORMAL.ritual) / (NORMAL.retreat - NORMAL.ritual));
      const box = performanceBox(lerp(1, .17, ease(q)), .5, lerp(.52, .47, q));
      imageClown(held ? heldFrame : covered, box, (1 - q) ** 1.18);
    }
    function lunge(age, time) {
      const q = clamp((age - NORMAL.lunge) / (NORMAL.impact - NORMAL.lunge));
      // Accelerate through the last third instead of easing to a gentle stop.
      // Contact continues directly into the bulging, compressed glass below.
      const zoom=lerp(.18,W<700?2.45:3.15,q**2.05);
      const box=characterBox(zoom,.5+Math.sin(q*Math.PI)*.012,lerp(.49,.62,ease(q)));
      imageClown(reveal,box,out(q*7));
      film(time, .7);
    }

    function buildShards(){
      const rand=random(627194),cx=pw*.5,cy=ph*.46;
      const angles=Array.from({length:22},(_,i)=>i*TAU/22+(rand()-.5)*.14);
      [[0,0],[pw,0],[pw,ph],[0,ph]].forEach(([x,y])=>angles.push((Math.atan2(y-cy,x-cx)+TAU)%TAU));
      angles.sort((a,b)=>a-b);
      const rays=angles.map(a=>{
        const dx=Math.cos(a),dy=Math.sin(a);
        const r=Math.min(dx>0?(pw-cx)/dx:-cx/dx,dy>0?(ph-cy)/dy:-cy/dy);
        return {a,dx,dy,r};
      });
      const rings=[.065,.20,.43,.70,1].map((fraction,level)=>rays.map(ray=>{
        const q=level===4?1:fraction*(.83+rand()*.32);
        return {x:cx+ray.dx*ray.r*q,y:cy+ray.dy*ray.r*q};
      }));
      fractureRays=rays.map((ray,i)=>({points:[{x:cx,y:cy},...rings.map(r=>r[i])],delay:rand()*.045,
        branch:rand(),shade:rand()}));
      shards=[];
      function add(points,level){
        const x=points.reduce((n,v)=>n+v.x,0)/points.length,y=points.reduce((n,v)=>n+v.y,0)/points.length;
        shards.push({points,x,y,level,spin:(rand()-.5)*2.35,tilt:(rand()-.5)*1.65,
          vx:(x-cx)*.14+(rand()-.5)*pw*.13,vy:-ph*(.025+rand()*.075),
          delay:level*.070+rand()*.20,refraction:(rand()-.5)*5.5,tint:rand(),phase:rand()*TAU,
          radius:Math.min(...points.map(v=>Math.hypot((v.x-cx)/pw,(v.y-cy)/ph)))});
      }
      for(let i=0;i<rays.length;i++){
        const j=(i+1)%rays.length;add([{x:cx,y:cy},rings[0][i],rings[0][j]],0);
        for(let level=1;level<rings.length;level++){
          const q=[rings[level-1][i],rings[level][i],rings[level][j],rings[level-1][j]];
          if(level===2&&i%3===0){add([q[0],q[1],q[2]],level);add([q[0],q[2],q[3]],level);}
          else add(q,level);
        }
      }
    }
    function shardPath(piece,ox=0,oy=0){
      p.beginPath();piece.points.forEach((v,i)=>p[i?'lineTo':'moveTo'](v.x+ox,v.y+oy));p.closePath();
    }
    function captureGlass(){
      if(glassCaptured)return;
      background(0,.35);
      imageClown(reveal,characterBox(W<700?2.45:3.15,.5,.62));
      const shade=p.createRadialGradient(pw*.5,ph*.43,pw*.08,pw*.5,ph*.45,Math.max(pw,ph)*.72);
      shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#000000bd');
      p.fillStyle=shade;p.fillRect(0,0,pw,ph);film(0,.65);
      glass.drawImage(pixel,0,0);glassCaptured=true;
      if(reduced)return;
      preparePressure();
      // The glass is opaque. Each sample can copy an entire pixel in one operation.
      glassPixels=new Uint32Array(glass.getImageData(0,0,pw,ph).data.buffer);
      pressurePixels=pressure.createImageData(pw,ph);
    }
    function pressureGlass(elapsed,quiet){
      if(quiet||!glassPixels||!pressurePixels)return glassFrame;
      const source=glassPixels,dest=new Uint32Array(pressurePixels.data.buffer),s=Math.min(pw,ph),cx=pw*.5,cy=ph*.46;
      const kick=.17*Math.exp(-elapsed*7.5)*Math.cos(elapsed*13.5);
      const breathing=.011*Math.sin(elapsed*2.7)*(1-Math.exp(-elapsed*3));
      const pressureAmount=kick+breathing,ringRadius=elapsed*1.45,ringStrength=.035*Math.exp(-elapsed*5.5);
      for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
        const n=y*pw+x,field=n*2,r=radialField[field],falloff=radialField[field+1];
        const distance=(r-ringRadius)*12,wave=Math.abs(distance)>4?0:Math.exp(-distance*distance)*ringStrength;
        const scale=1+pressureAmount*falloff+wave;
        const sx=clamp(Math.round(cx+(x-cx)/scale),0,pw-1);
        const sy=clamp(Math.round(cy+(y-cy)/(1+pressureAmount*falloff*1.33+wave)+kick*s*.12*falloff),0,ph-1);
        dest[n]=source[sy*pw+sx];
      }
      pressure.putImageData(pressurePixels,0,0);return pressureFrame;
    }
    function stain(x,y,r,shade,seed){
      const rand=random(seed);p.fillStyle=shade>.66?'#a80d2b':shade>.33?'#760a20':'#420716';
      for(let i=0;i<13;i++){
        const a=rand()*TAU,d=rand()*r*.8,sz=Math.max(.6,r*(.25+rand()*.5));
        p.fillRect(Math.round(x+Math.cos(a)*d-sz*.5),Math.round(y+Math.sin(a)*d-sz*.5),Math.ceil(sz),Math.ceil(sz*.80));
      }
      p.fillStyle='#bd1b351f';p.fillRect(Math.round(x-r*.5),Math.round(y-r*.35),Math.max(1,r*.7),1);
      for(let i=0;i<5;i++){
        const a=rand()*TAU,d=r*(1.1+rand()*1.5);p.fillStyle=shade>.5?'#b51230':'#740c25';
        p.fillRect(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d),1+(rand()*2|0),1);
      }
    }
    function crackedGlass(age,time,quiet=false){
      captureGlass();
      const elapsed=Math.max(0,age-NORMAL.impact),s=Math.min(pw,ph),cx=pw*.5,cy=ph*.46;
      const growth=quiet?ease(elapsed/1.1):.075+.925*ease(elapsed/.80);
      const face=pressureGlass(elapsed,quiet),hold=NORMAL.fall-NORMAL.impact;
      const release=quiet?0:ease((elapsed-(hold-.50))/.50);
      const shake=quiet?0:Math.exp(-elapsed*7.7)*s*.052;
      p.save();
      p.translate(Math.round(Math.sin(elapsed*42+1.1)*shake),Math.round(Math.cos(elapsed*37+.4)*shake*.82));
      p.drawImage(face,0,0);
      const radius=Math.hypot(Math.max(cx,pw-cx),Math.max(cy,ph-cy))*growth;
      p.save();p.beginPath();p.arc(cx,cy,Math.max(1,radius),0,TAU);p.clip();
      // Large primary ruptures start at the contact point. Their refracted faces,
      // dark gaps and bright irregular lips spread outward in a visible wave.
      for(const piece of shards){
        if(piece.radius>growth*.74)continue;
        const local=ease((elapsed-piece.radius*.80)/.20);
        const tension=quiet?0:Math.sin(elapsed*13+piece.phase)*release*.85;
        const offset=piece.refraction*local+tension;
        p.save();shardPath(piece);p.clip();
        p.drawImage(face,Math.round(offset),Math.round(offset*.43));
        p.fillStyle=piece.tint>.72?'#990d2320':'#d7c8c20b';p.fillRect(0,0,pw,ph);p.restore();
        shardPath(piece);p.strokeStyle='#010005';p.lineWidth=1.7+release*.55;p.stroke();
        shardPath(piece);p.strokeStyle=piece.tint>.55?'#d0a4a8cc':'#ead3cc91';p.lineWidth=.55;p.stroke();
      }
      p.restore();
      // A second network of needle cracks grows after the initial blow, so the
      // pane continues to fail while the exact source laugh plays through.
      const branches=ease((elapsed-.34)/1.65);
      for(const piece of shards){
        if(piece.level<1||piece.level>3||branches<=0)continue;
        const v=piece.points[1],w=piece.points[2],q=clamp(branches*1.35-piece.level*.10);
        if(q<=0)continue;
        const mid={x:lerp(v.x,w.x,.41),y:lerp(v.y,w.y,.41)};
        const ex=lerp(mid.x,piece.x+piece.refraction*1.9,q),ey=lerp(mid.y,piece.y-2-piece.refraction,q);
        line(p,mid.x,mid.y,ex,ey,'#020006',1.25);
        line(p,mid.x,mid.y,ex,ey,'#d7b6c09c',.42);
        if(q>.65)line(p,ex,ey,ex+Math.sin(piece.phase)*s*.025*(q-.65)*3,ey-s*.028*(q-.65)*3,'#b796a578',.35);
      }
      // Several long, staggered star cracks read clearly even on a narrow phone.
      for(const ray of fractureRays){
        const q=quiet?growth:clamp((elapsed-ray.delay)/.62),progress=ease(q)*(ray.points.length-1);
        if(progress<=0)continue;
        p.beginPath();p.moveTo(cx,cy);
        for(let i=1;i<ray.points.length;i++){
          const part=clamp(progress-(i-1));if(!part)break;
          const prev=ray.points[i-1],next=ray.points[i];
          p.lineTo(lerp(prev.x,next.x,part),lerp(prev.y,next.y,part));if(part<1)break;
        }
        p.strokeStyle='#08010a';p.lineWidth=1.1+release*.4;p.stroke();
        p.strokeStyle=ray.shade>.6?'#ead6d3d4':'#c498a2a3';p.lineWidth=.48;p.stroke();
      }
      if(elapsed<.40&&!quiet){
        const r=s*(.008+out(elapsed/.4)*.16),alpha=(1-elapsed/.4)*.7;
        p.strokeStyle=`rgba(214,157,154,${alpha})`;p.lineWidth=1.2*(1-elapsed/.6);
        p.beginPath();
        for(let i=0;i<=18;i++){const a=i*TAU/18,rr=r*(i%2?.83:1.04);i?p.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.74):p.moveTo(cx+rr,cy);}
        p.stroke();
      }
      blood.forEach(v=>{
        const grow=clamp((elapsed-v.start)/2.55);if(grow<=0)return;
        const x=v.x*pw,y=v.y*ph,r=s*v.r*ease(grow);
        stain(x,y,r,v.shade,v.seed);
        if(grow>.26){
          const len=ph*v.length*ease((grow-.26)/.74),width=Math.max(1,r*.16);
          p.fillStyle=v.shade>.5?'#8b0b27':'#510819';p.fillRect(Math.round(x),Math.round(y),Math.ceil(width),Math.round(len));
          p.fillStyle='#bd183d66';p.fillRect(Math.round(x),Math.round(y),1,Math.round(len*.8));
          ellipse(p,Math.round(x+width/2),Math.round(y+len),Math.max(.7,width*.8),Math.max(1,width*1.3),'#a30c2c');
        }
      });
      p.restore();
    }
    function captureBroken(){
      if(brokenCaptured)return;
      crackedGlass(NORMAL.fall,0,true);broken.drawImage(pixel,0,0);brokenCaptured=true;
    }
    function fallingGlass(age,time){
      captureBroken();const elapsed=Math.max(0,age-NORMAL.fall);
      p.fillStyle='#000';p.fillRect(0,0,pw,ph);
      // The pane keeps cracking under pressure, then its actual face-bearing
      // polygons detach and fall under gravity, with blood carried on each facet.
      for(const piece of shards){
        const t=Math.max(0,elapsed-piece.delay),x=piece.x+piece.vx*t,y=piece.y+piece.vy*t+ph*.30*t*t;
        if(y>ph*1.7)continue;
        const spin=piece.spin*t,scale=Math.max(.16,Math.abs(Math.cos(piece.tilt*t)));
        p.save();p.translate(Math.round(x),Math.round(y));p.rotate(spin);p.scale(scale,1);
        shardPath(piece,-piece.x,-piece.y);p.save();p.clip();p.drawImage(brokenFrame,-piece.x,-piece.y);
        p.fillStyle=`rgba(119,7,30,${Math.min(.26,t*.11)})`;p.fillRect(-pw,-ph,pw*2,ph*2);p.restore();
        shardPath(piece,-piece.x,-piece.y);p.strokeStyle=piece.tint>.5?'#d69a9fa8':'#5f142ba8';p.lineWidth=.65;p.stroke();
        p.restore();
      }
      for(const d of droplets){
        const t=Math.max(0,elapsed-d.delay);if(!t)continue;
        const x=(d.x+d.vx*t)*pw,y=(d.y+d.vy*t+.62*t*t)*ph;
        if(y>ph+20)continue;p.fillStyle=d.shade>.55?'#b71137':'#740b25';
        p.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.ceil(d.r)),Math.ceil(d.r*2.5+t*4));
        p.fillStyle='#dd31563c';p.fillRect(Math.round(x),Math.round(y),1,Math.ceil(d.r));
      }
      film(time,.25*Math.max(0,1-elapsed/2.3));
    }
    function quietStill(age){
      if(age>=QUIET.black+.6&&age<QUIET.ritual){
        const source=age<QUIET.ritual-1.35?covered:reveal;
        return source.complete&&source.naturalWidth?source:null;
      }
      return age>=QUIET.impact+2.65&&age<QUIET.fall?glassFrame:null;
    }
    function reducedScene(age,time){
      background(time*.10,.42);
      if(age<QUIET.black)return;
      if(age<QUIET.ritual){
        const source=age<QUIET.ritual-1.35?covered:reveal;
        imageClown(source,performanceBox(),ease((age-QUIET.black)/.6));
      }else if(age<QUIET.impact){
        imageClown(reveal,performanceBox(),1-ease((age-QUIET.ritual)/.8));
      }else{
        crackedGlass(NORMAL.impact+(age-QUIET.impact)*1.3,time,true);
        const fade=ease((age-QUIET.fall)/(QUIET.end-QUIET.fall));
        p.fillStyle=`rgba(0,0,0,${fade})`;p.fillRect(0,0,pw,ph);
      }
    }
    const [redInk,greenInk,blueInk]=[6,7,8].map(step=>
      Uint8ClampedArray.from({length:256},(_,value)=>Math.round(value/step)*step));
    function palette() {
      if (!pixelReadable) return;
      try {
        const image = p.getImageData(0, 0, pw, ph), data = image.data;
        for (let i = 0; i < data.length; i += 4) {
          // Keep faint codec noise at the black point, so the opaque source
          // background joins the stage without a coloured rectangular edge.
          if(data[i]<=10&&data[i+1]<=10&&data[i+2]<=10){
            data[i]=data[i+1]=data[i+2]=0;continue;
          }
          // Keep warm bone, deep wine and charcoal distinct while reducing the
          // photographic footage's smooth gradients to visible pixel-art tones.
          data[i]=redInk[data[i]];
          data[i+1]=greenInk[data[i+1]];
          data[i+2]=blueInk[data[i+2]];
        }
        p.putImageData(image, 0, 0);
      } catch (_) { pixelReadable = false; /* Nearest-neighbour rasterisation still works. */ }
    }
    function drawWatcher(age){
      watcherActive=false;watcherOpacity=0;
      if(reduced||hidden||suspended||watcherDone)return;
      if(age>=NORMAL.lunge){watcherDone=true;return;}
      if(age<=NORMAL.retreat||!watcher.complete||!watcher.naturalWidth)return;
      // The original still now develops in the dark across the full pause.
      // Ease back to black on both sides, including on slow or skipped frames.
      const progress=(age-NORMAL.retreat)/(NORMAL.lunge-NORMAL.retreat);
      watcherOpacity=.24*Math.sin(progress*Math.PI)**2;
      watcherFrames++;watcherActive=true;phase='watcher-flash';
      main.save();
      main.fillStyle=watcherBackground;main.fillRect(0,0,canvas.width,canvas.height);
      const scale=Math.min(canvas.width/watcher.naturalWidth,canvas.height/watcher.naturalHeight);
      const width=watcher.naturalWidth*scale,height=watcher.naturalHeight*scale;
      main.imageSmoothingEnabled=true;
      main.drawImage(watcher,(canvas.width-width)/2,(canvas.height-height)/2,width,height);
      main.globalAlpha=1-watcherOpacity;
      main.fillStyle='#000';main.fillRect(0,0,canvas.width,canvas.height);
      main.restore();
    }
    function draw({age=0,time=age}={}){
      if(disposed||!main||!p)return;
      if(!preparePromise)prepare();
      advanceClock(age);cue(currentAge);
      try{onMediaTime(mediaTime);}catch(_){/* Optional audio cannot block the visual journey. */}
      if(!reduced)time=currentAge;
      else{
        // Keep the audio clock moving while the reduced-motion image is still.
        const plate=quietStill(currentAge);
        if(plate&&plate===quietPlate)return;
        quietPlate=plate;
      }
      p.setTransform(1,0,0,1,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';
      if(reduced){
        phase=currentAge<QUIET.black?'black':currentAge<QUIET.ritual?'ritual':currentAge<QUIET.impact?'retreat':currentAge<QUIET.fall?'cracked':'dissolve';
        reducedScene(currentAge,time);
      }else{
        background(time,currentAge>NORMAL.retreat&&currentAge<NORMAL.lunge?.10:1);
        if(currentAge<NORMAL.black)phase='black';
        else if(currentAge<NORMAL.ritual){phase='ritual';ritual(currentAge,time);}
        else if(currentAge<NORMAL.retreat){phase='retreat';preparePressure();retreat(currentAge,time);}
        else if(currentAge<NORMAL.lunge){phase='blackout';p.fillStyle='#000';p.fillRect(0,0,pw,ph);}
        else if(currentAge<NORMAL.impact){phase='lunge';lunge(currentAge,time);}
        else if(currentAge<NORMAL.fall){phase='cracked';crackedGlass(currentAge,time);}
        else{
          phase=currentAge<NORMAL.dissolve?'shards':'dissolve';fallingGlass(currentAge,time);
          if(currentAge>=NORMAL.dissolve){p.fillStyle=`rgba(0,0,0,${ease((currentAge-NORMAL.dissolve)/(NORMAL.end-NORMAL.dissolve))})`;p.fillRect(0,0,pw,ph);}
        }
      }
      palette();
      main.setTransform(1,0,0,1,0,0);main.globalAlpha=1;main.globalCompositeOperation='source-over';
      main.imageSmoothingEnabled=false;main.clearRect(0,0,canvas.width,canvas.height);main.drawImage(pixel,0,0,canvas.width,canvas.height);
      drawWatcher(currentAge);
    }
    function destroy() {
      if(disposed)return;disposed=true;video.pause();try{onMediaTime(null);}catch(_){}
      playGeneration++;video.removeEventListener('error',mediaFailure);
      document.removeEventListener('visibilitychange', visibility);
      for (const cancel of [...cleanups]) cancel(); cleanups.clear();
      if(!reduced){video.removeAttribute('src');video.load();} covered.removeAttribute('src'); reveal.removeAttribute('src');watcher.removeAttribute('src');watcherDone=true;watcherActive=false;
      pixel.width=pixel.height=heldFrame.width=heldFrame.height=glassFrame.width=glassFrame.height=brokenFrame.width=brokenFrame.height=pressureFrame.width=pressureFrame.height=1;shards=[];fractureRays=[];glassPixels=pressurePixels=radialField=null;
      for(const cache of sourceFrames.values()){cache.sprite.width=cache.sprite.height=1;}sourceFrames.clear();
    }
    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {
      prepare, resize, draw, destroy, retry,
      suspend:()=>{suspended=true;lastWallAge=null;video.pause();try{onMediaTime(null);}catch(_){}},
      resume: () => { suspended=false;lastWallAge=null;lastProgressAt=wallAge; },
      duration:reduced?QUIET.end:NORMAL.end,
      state: () => ({phase, age: currentAge, prepared, disposed, videoReady: video.readyState >= 2,
        videoFailed,videoPlaying:!video.paused,videoTime:video.currentTime,liveFrame,suspended,mediaTime,shards:shards.length,
        completed,playbackStatus,playbackError,waitingSeconds,canRetry:!reduced&&!performanceEnded&&(videoFailed||!!video.error||playBlocked||waitingSeconds>=8),
        fallbackUsed, width: W, height: H, pixelWidth: pw, pixelHeight: ph, cues: [...fired],
        sourceTreatment:{mode:'original-video-pixelated',spriteWidth:SPRITE_WIDTH,backgroundRemoved:false,cachedSources:sourceFrames.size},
        watcherFlash:{ready:watcher.complete&&watcher.naturalWidth>0,shown:watcherFrames>0,frames:watcherFrames,active:watcherActive,opacity:watcherOpacity}})
    };
  };
})();
