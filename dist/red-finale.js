/* Farland / the last curtain.
   The performance is taken from the owner's supplied reference video. It is muted,
   edited locally, and deliberately rendered to a small, nearest-neighbour surface.
   The matching original soundtrack is clocked through onMediaTime. Navigation and
   sound remain owned by red-mode; this renderer never requests a camera. */
(() => {
  'use strict';

  const SCRIPT_URL = document.currentScript?.src || new URL('red-finale.js', document.baseURI).href;
  const asset=name=>new URL(`assets/${name}?v=11.0`,SCRIPT_URL).href;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, q) => a + (b - a) * q;
  const ease = q => { q = clamp(q); return q * q * (3 - 2 * q); };
  const out = q => 1 - (1 - clamp(q)) ** 3;
  const NORMAL = Object.freeze({black:.52, ritual:8.02, retreat:9.20, lunge:9.78,
    impact:10.08, fall:14.15, dissolve:17.20, end:18.35});
  const QUIET = Object.freeze({black:.30, ritual:7.80, impact:8.60, fall:14.90, end:16.90});
  const CUES = Object.freeze([
    [NORMAL.ritual,'clownRetreat'], [NORMAL.lunge,'clownLunge'],
    [NORMAL.impact,'glassImpact'], [NORMAL.impact,'evilLaugh'], [NORMAL.fall,'glassFall']
  ]);
  const REDUCED_CUES = Object.freeze([[QUIET.ritual,'clownRetreat'],[QUIET.impact+.08,'quietLaugh']]);

  // Interior rotoscope guides for this exact 18 fps supplied performance. These
  // follow the observed head lean/approach and join the neck to the costume; they
  // are not a brightness key or a stationary ellipse. Source RGB stays intact.
  const CORE_CONTOURS = [[0,[[83,64],[91,41],[110,27],[127,26],[146,36],[156,54],[157,83],[154,113],[148,136],[143,151],[126,165],[110,164],[94,149],[85,129],[80,102]],[[97,147],[145,147],[150,157],[170,164],[180,183],[178,207],[161,220],[155,256],[145,279],[115,285],[95,276],[85,248],[79,221],[63,212],[61,186],[69,162],[89,155]]],[63,[[90,47],[101,37],[124,31],[143,38],[155,54],[163,77],[163,109],[155,132],[151,158],[136,174],[113,175],[97,159],[89,133],[81,109],[81,77]],[[97,147],[145,147],[150,157],[170,164],[180,183],[178,207],[161,220],[155,256],[145,279],[115,285],[95,276],[85,248],[79,221],[63,212],[61,186],[69,162],[89,155]]],[75,[[87,44],[105,32],[130,31],[146,40],[157,59],[163,87],[159,118],[151,147],[146,165],[129,176],[110,174],[95,159],[87,133],[79,104],[80,73]],[[97,151],[143,151],[151,164],[171,171],[177,194],[170,213],[159,231],[151,265],[135,283],[113,280],[95,263],[84,234],[65,214],[63,187],[70,164],[89,156]]],[88,[[85,51],[100,39],[123,35],[143,44],[156,63],[162,86],[158,112],[151,139],[147,160],[131,174],[112,174],[96,160],[88,139],[81,115],[80,84]],[[95,149],[144,151],[153,164],[172,177],[179,204],[163,222],[156,252],[149,275],[133,286],[111,281],[94,266],[84,236],[69,216],[65,192],[73,169],[91,157]]],[94,[[85,51],[100,43],[124,39],[143,46],[156,62],[163,86],[162,116],[157,142],[149,169],[133,183],[112,180],[97,168],[88,145],[81,119],[81,87]],[[98,164],[145,165],[153,179],[176,188],[190,204],[181,221],[161,232],[155,257],[144,277],[120,284],[99,272],[87,250],[72,234],[61,222],[65,196],[79,181],[94,178]]],[100,[[81,66],[94,54],[114,56],[131,69],[141,86],[144,111],[138,135],[134,157],[120,170],[104,165],[86,145],[77,125],[73,98]],[[92,145],[137,146],[147,159],[166,173],[177,196],[171,224],[166,249],[153,271],[132,282],[110,278],[91,267],[79,248],[71,220],[74,188],[83,166]]],[107,[[109,77],[119,58],[139,49],[159,46],[180,52],[192,67],[198,87],[196,111],[186,135],[177,154],[162,170],[144,174],[128,161],[115,141],[107,121],[104,98]],[[121,152],[170,155],[177,172],[185,196],[181,223],[171,246],[166,267],[150,286],[128,291],[104,283],[86,268],[79,242],[81,212],[88,188],[103,167]]],[113,[[84,70],[91,51],[108,39],[127,35],[145,43],[160,56],[172,77],[174,102],[165,127],[156,149],[147,166],[128,177],[111,173],[96,160],[87,140],[81,115]],[[100,156],[150,159],[160,174],[181,185],[191,208],[183,231],[171,248],[160,267],[140,279],[117,278],[96,264],[82,245],[72,221],[72,199],[83,178],[95,166]]],[119,[[86,65],[96,45],[116,36],[136,39],[152,49],[164,66],[173,90],[173,113],[162,138],[153,159],[139,175],[121,178],[104,167],[93,149],[83,123],[80,96]],[[100,160],[148,159],[157,175],[175,186],[187,207],[182,229],[166,247],[156,265],[139,278],[117,278],[96,266],[82,250],[71,227],[75,204],[85,182],[96,168]]],[126,[[69,73],[80,51],[96,34],[117,27],[139,32],[160,42],[175,61],[182,86],[180,112],[173,137],[160,160],[150,181],[133,191],[113,187],[96,173],[83,150],[73,127],[66,104]],[[96,174],[149,174],[157,188],[174,202],[181,227],[173,252],[165,276],[147,293],[125,298],[105,289],[88,274],[77,250],[70,225],[77,202],[89,185]]],[133,[[66,65],[77,46],[94,31],[116,26],[140,29],[158,40],[173,57],[181,80],[184,106],[178,133],[168,158],[155,181],[140,197],[120,199],[101,187],[86,168],[74,145],[67,118],[62,90]],[[91,184],[150,184],[158,201],[176,214],[186,240],[182,269],[174,295],[162,315],[99,315],[85,293],[76,267],[72,241],[75,215],[83,198]]]];
  const REVEAL_CONTOURS = [[[52,60],[64,31],[90,14],[121,7],[150,15],[174,34],[188,61],[194,91],[193,119],[183,147],[175,172],[163,196],[145,213],[122,218],[99,209],[79,194],[63,173],[51,147],[45,118],[45,89]],[[84,196],[163,198],[173,213],[191,231],[194,258],[183,287],[169,315],[82,315],[65,288],[57,260],[59,235],[71,215]]];
  const ARM_CLOSED = [
    [[84,121],[108,132],[98,157],[85,184],[66,216],[46,247],[29,258],[12,248],[2,230],[2,211],[14,191],[40,171],[65,148]],
    [[125,129],[148,123],[163,153],[190,174],[217,197],[232,226],[229,248],[218,264],[201,266],[179,245],[159,216],[142,181],[130,153]]
  ];
  const ARM_OPEN = [
    [[24,109],[55,117],[48,147],[35,176],[31,202],[21,223],[4,225],[0,205],[0,180],[7,155],[15,132]],
    [[202,112],[226,116],[239,147],[240,180],[240,216],[235,241],[222,239],[210,211],[198,175],[191,144]]
  ];
  const ARM_RECOIL = [[[[28,119],[55,128],[52,149],[47,176],[47,193],[54,200],[69,189],[80,176],[92,181],[91,197],[77,215],[56,230],[40,231],[25,222],[19,205],[18,183],[21,155]],[[185,127],[209,119],[220,155],[226,181],[225,204],[218,223],[204,232],[185,230],[165,215],[151,197],[150,181],[162,176],[173,189],[187,201],[194,193],[193,174],[189,149]]],[[[20,108],[39,111],[34,145],[32,180],[29,207],[38,217],[53,205],[65,186],[78,184],[83,199],[71,219],[50,239],[28,245],[9,233],[7,210],[10,177],[12,142]],[[201,111],[220,108],[228,142],[230,177],[233,210],[231,233],[212,245],[190,239],[169,219],[157,199],[162,184],[175,186],[187,205],[202,217],[211,207],[208,180],[206,145]]]];
  const ARM_NEAR = [
    [[32,161],[68,168],[68,202],[79,225],[67,257],[42,281],[20,262],[12,229],[17,197]],
    [[170,165],[209,162],[216,196],[231,230],[228,268],[210,289],[183,275],[171,248],[169,210]]
  ];
  const ARM_LAST = [
    [[70,163],[105,174],[103,208],[88,245],[66,285],[54,315],[13,315],[14,291],[31,267],[43,234],[55,193]],
    [[120,174],[151,163],[161,192],[174,237],[195,268],[203,295],[202,315],[167,315],[153,287],[139,254],[128,217]]
  ];
  const ARM_POSES = [[62,0],[63,1],[67,1],[68,0],[72,0],[73,.15],[74,.6],[75,1],[80,1],[81,0],[86,0],[87,.1],[88,.8],[89,1],[94,1],[95,.35],[96,0],[112,0],[113,.1],[114,.3],[115,.6],[116,.75],[118,.75],[119,.1]];
  function contourSamples(points,count=40){
    const edges=points.map((a,i)=>Math.hypot(a[0]-points[(i+1)%points.length][0],a[1]-points[(i+1)%points.length][1]));
    const length=edges.reduce((a,b)=>a+b,0),result=[];let edge=0,start=0;
    for(let i=0;i<count;i++){
      const at=i*length/count;while(edge<edges.length-1&&start+edges[edge]<at)start+=edges[edge++];
      const a=points[edge],b=points[(edge+1)%points.length],q=(at-start)/Math.max(.001,edges[edge]);
      result.push([lerp(a[0],b[0],q),lerp(a[1],b[1],q)]);
    }
    return result;
  }
  const coreGuides=CORE_CONTOURS.map(([frame,...parts])=>({frame,parts:parts.map(p=>contourSamples(p))}));
  const armGuides=[ARM_CLOSED,ARM_OPEN,ARM_NEAR,ARM_LAST].map(parts=>parts.map(p=>contourSamples(p)));
  const recoilGuides=ARM_RECOIL.map(parts=>parts.map(p=>contourSamples(p)));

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
    const heldFrame = surface(240,316), hold = heldFrame.getContext('2d',{alpha:false});
    const glassFrame=surface(), glass=glassFrame.getContext('2d',{alpha:false});
    const pressureFrame=surface(), pressure=pressureFrame.getContext('2d',{alpha:false});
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
    let held = false, lastSeek = -10, phase = 'idle', currentAge = 0, fallbackUsed = false;
    let pixelReadable=true,liveFrame=false,mediaTime=null;
    let watcherBackground='#fe0000',watcherStart=-1,watcherFrames=0,watcherDone=false,watcherActive=false;
    const fired = new Set(), cleanups = new Set();
    const sourceDetails=new Map();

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
        movie, loadImage(covered, asset('red-clown-covered.webp')), loadImage(reveal, asset('red-clown-reveal.webp')),
        reduced?Promise.resolve(false):loadImage(watcher,asset('red-watcher-flash.webp'))
      ]).then(results => {
        prepared=!disposed;
        if(!disposed){
          if(covered.naturalWidth)detailedSource(covered);if(reveal.naturalWidth)detailedSource(reveal);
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
      if (hidden) { video.pause(); try { onMediaTime(null); } catch (_) {} }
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
      // A video that reaches its end a few milliseconds before the phase clock
      // must hold that decoded face. Calling play() on an ended clip rewinds it.
      if (video.ended || (Number.isFinite(video.duration) && video.currentTime >= video.duration - .035)) {
        video.pause(); return;
      }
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
      // Deliberately larger square pixels: the face remains readable while the
      // silhouette, sleeves and broken pane all share an unmistakable game raster.
      pw = Math.max(112, Math.min(W < 700 ? 178 : 296, Math.round(W / (W < 700 ? 2.7 : 5.2))));
      ph = Math.max(80, Math.round(pw * H / W)); pixel.width = pw; pixel.height = ph;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      main.imageSmoothingEnabled=false;p.imageSmoothingEnabled=true;
      glassFrame.width=brokenFrame.width=pressureFrame.width=pw;glassFrame.height=brokenFrame.height=pressureFrame.height=ph;
      glassCaptured=brokenCaptured=false;glassPixels=null;pressurePixels=null;
      radialField=new Float32Array(pw*ph*2);
      const s=Math.min(pw,ph),cx=pw*.5,cy=ph*.46;
      for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
        const n=(y*pw+x)*2,r=Math.hypot((x-cx)/s,(y-cy)/s);
        radialField[n]=r;radialField[n+1]=Math.exp(-r*r*5.2);
      }
      buildShards();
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
    function contourSupport(cache,source,width,height){
      const frame=source===video?clamp(Math.round(video.currentTime*18),0,134):source===heldFrame?clamp(Math.round(video.currentTime*18),0,134):134;
      const g=cache.guideContext;g.clearRect(0,0,width,height);g.fillStyle='#fff';cache.core.fill(0);
      const saveCore=()=>{const d=g.getImageData(0,0,width,height).data;for(let n=0;n<width*height;n++)cache.core[n]=d[n*4+3]>160?1:0;};
      const draw=(a,b=a,q=0,transform=null)=>{
        g.beginPath();a.forEach((v,i)=>{let x=lerp(v[0],b[i][0],q),y=lerp(v[1],b[i][1],q);
          if(transform){x=120+(x-120)*transform[0];y=184+(y-184)*transform[1]+transform[2];}
          g[i?'lineTo':'moveTo'](x*width/240,y*height/316);});g.closePath();g.fill();
      };
      if(source===reveal){REVEAL_CONTOURS.forEach(p=>draw(p));saveCore();}
      else{
        let hi=coreGuides.findIndex(k=>k.frame>=frame);if(hi<0)hi=coreGuides.length-1;
        const lo=Math.max(0,hi-1),a=coreGuides[lo],b=coreGuides[hi],q=clamp((frame-a.frame)/Math.max(1,b.frame-a.frame));
        a.parts.forEach((p,i)=>draw(p,b.parts[i],q));saveCore();
        // Black sleeve stripes run to the exterior. Flood-fill cannot distinguish
        // them from the studio, so the observed forearm volumes support those runs.
        if(frame>=88&&frame<=94){
          const q=(frame-88)/6;recoilGuides[0].forEach((p,i)=>draw(p,recoilGuides[1][i],q));
        }else if(frame>=62&&frame<=96||frame>=113&&frame<=119){
          let j=ARM_POSES.findIndex(k=>k[0]>=frame);if(j<0)j=ARM_POSES.length-1;
          const a=ARM_POSES[Math.max(0,j-1)],b=ARM_POSES[j],q=lerp(a[1],b[1],clamp((frame-a[0])/Math.max(1,b[0]-a[0])));
          armGuides[0].forEach((p,i)=>draw(p,armGuides[1][i],q,frame>=113?[.80,.90,23]:null));
        }else if(frame>=126){
          const q=frame<=131?0:clamp((frame-131)/2);
          armGuides[2].forEach((p,i)=>draw(p,armGuides[3][i],q));
        }
      }
      const data=g.getImageData(0,0,width,height).data;
      for(let n=0;n<width*height;n++)cache.support[n]=cache.core[n]?1:data[n*4+3]>160?(frame>=88&&frame<=94?3:2):0;
    }
    function matteDistance(input,output,width,height,target){
      const n=width*height,diag=1.414214;for(let i=0;i<n;i++)output[i]=input[i]===target?0:1e6;
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const i=y*width+x;let d=output[i];if(x)d=Math.min(d,output[i-1]+1);
        if(y){d=Math.min(d,output[i-width]+1);if(x)d=Math.min(d,output[i-width-1]+diag);if(x+1<width)d=Math.min(d,output[i-width+1]+diag);}output[i]=d;
      }
      for(let y=height-1;y>=0;y--)for(let x=width-1;x>=0;x--){
        const i=y*width+x;let d=output[i];if(x+1<width)d=Math.min(d,output[i+1]+1);
        if(y+1<height){d=Math.min(d,output[i+width]+1);if(x)d=Math.min(d,output[i+width-1]+diag);if(x+1<width)d=Math.min(d,output[i+width+1]+diag);}output[i]=d;
      }
    }
    function detailedSource(source){
      let cache=sourceDetails.get(source);
      if(!cache){
        const image=surface(),guide=surface(),sprite=surface();cache={image,context:image.getContext('2d',{alpha:true,willReadFrequently:true}),
          sprite,spriteContext:sprite.getContext('2d',{alpha:true}),spriteKey:null,
          guide,guideContext:guide.getContext('2d',{alpha:true,willReadFrequently:true}),key:null,raw:null,mask:null,temp:null,closed:null,
          support:null,core:null,distance:null,outside:null,queue:null,failed:false,transparent:0};sourceDetails.set(source,cache);
      }
      if(cache.failed)return source;
      const quality=source===video&&video.getVideoPlaybackQuality?video.getVideoPlaybackQuality():null;
      const key=source===video?`${Math.floor(video.currentTime*18)}:${quality?.totalVideoFrames||0}`:'still';
      if(cache.key===key)return cache.image;
      const nativeW=source.videoWidth||source.naturalWidth||source.width,nativeH=source.videoHeight||source.naturalHeight||source.height;
      if(!nativeW||!nativeH)return source;
      const width=Math.min(360,nativeW),height=Math.round(width*nativeH/nativeW),count=width*height,c=cache.context;
      if(cache.image.width!==width||cache.image.height!==height){
        cache.image.width=cache.guide.width=width;cache.image.height=cache.guide.height=height;
        cache.raw=new Uint8ClampedArray(count*4);cache.mask=new Uint8Array(count);cache.temp=new Uint8Array(count);cache.closed=new Uint8Array(count);
        cache.support=new Uint8Array(count);cache.core=new Uint8Array(count);cache.distance=new Float32Array(count);cache.outside=new Uint8Array(count);cache.queue=new Int32Array(count);
      }
      try{
        c.clearRect(0,0,width,height);c.drawImage(source,0,0,width,height);
        const frame=c.getImageData(0,0,width,height),d=frame.data,raw=cache.raw;
        const mask=cache.mask,temp=cache.temp,closed=cache.closed,outside=cache.outside,queue=cache.queue,distance=cache.distance,support=cache.support;
        raw.set(d);outside.fill(0);contourSupport(cache,source,width,height);
        // The red-lit cut has a far lower black level than the neutral performance.
        // Sample only the empty upper corners; a fixed22 threshold erased clothing.
        const histogram=new Uint16Array(256);let samples=0;
        for(let y=0;y<Math.round(height*.038);y++)for(let x=0;x<Math.round(width*.125);x++)for(const xx of [x,width-1-x]){
          const i=(y*width+xx)*4;histogram[Math.max(raw[i],raw[i+1],raw[i+2])]++;samples++;
        }
        let sum=0,black=0;while(black<255&&(sum+=histogram[black])<samples*.95)black++;
        const threshold=clamp(black+2,3,18);
        for(let n=0,i=0;n<count;n++,i+=4)mask[n]=Math.max(raw[i],raw[i+1],raw[i+2])>threshold?1:0;
        // Close local stripe gaps with a round metric, not rectangular scan bridges.
        // Afterwards the traced interior stays fully opaque, including true black.
        const radius=width*9/240;
        matteDistance(mask,distance,width,height,1);
        // Forearm guides only bridge texture-supported bands. This prevents a
        // guide from adding a black wing after a fast hand movement or hard cut.
        for(let n=0;n<count;n++){if(support[n]===2&&distance[n]>width*10/240)support[n]=0;temp[n]=distance[n]<=radius?1:0;}
        matteDistance(temp,distance,width,height,0);
        for(let n=0;n<count;n++)closed[n]=distance[n]>radius||mask[n]||support[n]?1:0;
        let head=0,tail=0;
        const seed=n=>{if(!closed[n]&&!outside[n]){outside[n]=1;queue[tail++]=n;}};
        for(let x=0;x<width;x++){seed(x);seed((height-1)*width+x);}
        for(let y=1;y<height-1;y++){seed(y*width);seed(y*width+width-1);}
        while(head<tail){const n=queue[head++],x=n%width;if(x)seed(n-1);if(x+1<width)seed(n+1);if(n>=width)seed(n-width);if(n<count-width)seed(n+width);}
        // In the two underexposed recoil poses the hands touch the head. Their
        // narrow U-shaped sleeves enclose genuine background gaps: the traced
        // interiors are authoritative here; a generic hole-fill would seal them.
        if(source===video||source===heldFrame){const f=Math.round(video.currentTime*18);if(f>=88&&f<=94)for(let n=0;n<count;n++)outside[n]=closed[n]?0:1;}
        // Keep only islands connected to the observed performer; compression specks
        // in empty corners/bottom must not recreate bits of the original video card.
        temp.fill(0);head=tail=0;
        const keep=n=>{if(!outside[n]&&!temp[n]){temp[n]=1;queue[tail++]=n;}};
        for(let n=0;n<count;n++)if(support[n])keep(n);
        while(head<tail){const n=queue[head++],x=n%width;if(x)keep(n-1);if(x+1<width)keep(n+1);if(n>=width)keep(n-width);if(n<count-width)keep(n+width);}
        let transparent=0;
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){
          const n=y*width+x,i=n*4;
          const nearInside=(x>0&&temp[n-1])||(x<width-1&&temp[n+1])||(y>0&&temp[n-width])||(y<height-1&&temp[n+width]);
          let alpha=temp[n]?1:nearInside?.25:0;
          // The supplied bust already fades into darkness at its lower edge. Carry
          // that exit into the stage rather than exposing a flat rectangular cutoff.
          alpha*=1-ease((y/height-.86)/.14);
          d[i+3]=Math.round(alpha*255);if(alpha===0){d[i]=d[i+1]=d[i+2]=0;transparent++;continue;}
          // Keep the supplied movie's RGB unchanged. Only its background is keyed;
          // pixelation below supplies the requested low-quality treatment.
        }
        c.putImageData(frame,0,0);cache.key=key;cache.transparent=transparent;return cache.image;
      }catch(_){cache.failed=true;return source;}
    }
    function pixelatedSource(source){
      const image=detailedSource(source),cache=sourceDetails.get(source);
      if(!cache||cache.failed||image===source)return image;
      if(cache.spriteKey===cache.key)return cache.sprite;
      // Remove the background before reducing resolution, so dark costume details
      // are not mistaken for background and the original motion stays intact.
      const width=96,height=Math.round(width*image.height/image.width),c=cache.spriteContext;
      if(cache.sprite.width!==width||cache.sprite.height!==height){cache.sprite.width=width;cache.sprite.height=height;}
      c.clearRect(0,0,width,height);c.imageSmoothingEnabled=false;
      c.drawImage(image,0,0,width,height);cache.spriteKey=cache.key;
      return cache.sprite;
    }
    function imageClown(source, box, alpha = 1) {
      p.save(); p.globalAlpha = clamp(alpha);
      try {
        if (source && (source === heldFrame || source.readyState >= 2 || source.naturalWidth > 0)) {
          // This is a true alpha cutout. Source-over keeps the clown's internal
          // blacks solid and leaves the surrounding stage entirely untouched.
          p.globalCompositeOperation = 'source-over';
          p.imageSmoothingEnabled=false;
          p.drawImage(pixelatedSource(source), Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h));
        } else { fallbackUsed = true; emergencyClown(box, source === reveal); }
      } catch (_) { fallbackUsed = true; emergencyClown(box, source === reveal); }
      p.restore();
    }
    function film(time, opacity = 1) {
      // Sparse fixed pixels and a very gentle rolling scanline. No flashing overlay.
      p.globalAlpha = .085 * opacity; p.fillStyle = '#030106';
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
      const q = clamp((age - NORMAL.lunge) / (NORMAL.impact - NORMAL.lunge));
      // Accelerate through the last third instead of easing to a gentle stop.
      // Contact continues directly into the bulging, compressed glass below.
      const zoom=lerp(.18,W<700?2.45:3.15,q**2.05);
      const box=characterBox(zoom,.5+Math.sin(q*Math.PI)*.012,lerp(.49,.62,ease(q)));
      imageClown(reveal,box,out(q*7));
      p.fillStyle=`rgba(103,6,24,${.10*q*q})`;p.fillRect(0,0,pw,ph);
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
      shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#130006bd');
      p.fillStyle=shade;p.fillRect(0,0,pw,ph);film(0,.65);
      glass.drawImage(pixel,0,0);glassPixels=glass.getImageData(0,0,pw,ph);
      pressurePixels=pressure.createImageData(pw,ph);glassCaptured=true;
    }
    function pressureGlass(elapsed,quiet){
      if(quiet||!glassPixels||!pressurePixels)return glassFrame;
      const source=glassPixels.data,dest=pressurePixels.data,s=Math.min(pw,ph),cx=pw*.5,cy=ph*.46;
      const kick=.17*Math.exp(-elapsed*7.5)*Math.cos(elapsed*13.5);
      const breathing=.011*Math.sin(elapsed*2.7)*(1-Math.exp(-elapsed*3));
      const pressureAmount=kick+breathing,ringRadius=elapsed*1.45,ringStrength=.035*Math.exp(-elapsed*5.5);
      for(let y=0;y<ph;y++)for(let x=0;x<pw;x++){
        const n=y*pw+x,field=n*2,r=radialField[field],falloff=radialField[field+1];
        const distance=(r-ringRadius)*12,wave=Math.exp(-distance*distance)*ringStrength;
        const scale=1+pressureAmount*falloff+wave;
        const sx=clamp(Math.round(cx+(x-cx)/scale),0,pw-1);
        const sy=clamp(Math.round(cy+(y-cy)/(1+pressureAmount*falloff*1.33+wave)+kick*s*.12*falloff),0,ph-1);
        const from=(sy*pw+sx)*4,to=n*4;
        dest[to]=source[from];dest[to+1]=source[from+1];dest[to+2]=source[from+2];dest[to+3]=255;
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
      // Deep wine reflections pulse slowly under the broken surface; they never
      // replace the image with a full-screen flash.
      if(!quiet){
        const glow=p.createRadialGradient(cx,cy,s*.18,cx,cy,Math.max(pw,ph)*.74);
        glow.addColorStop(0,'#00000000');glow.addColorStop(1,`rgba(97,3,23,${.06+.055*(.5+.5*Math.sin(elapsed*2.7))})`);
        p.fillStyle=glow;p.fillRect(0,0,pw,ph);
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
      p.fillStyle='#030004';p.fillRect(0,0,pw,ph);
      const haze=p.createRadialGradient(pw*.5,ph*.88,0,pw*.5,ph*.88,Math.max(pw,ph)*.8);
      haze.addColorStop(0,`rgba(79,2,17,${.35*Math.max(0,1-elapsed/3.3)})`);haze.addColorStop(1,'#00000000');
      p.fillStyle=haze;p.fillRect(0,0,pw,ph);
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
    function reducedScene(age,time){
      background(time*.10,.42);
      if(age<QUIET.black)return;
      if(age<QUIET.ritual){
        const source=age<6.45?covered:reveal;
        imageClown(source,characterBox(.92),ease((age-QUIET.black)/.6));
      }else if(age<QUIET.impact){
        imageClown(reveal,characterBox(.92),1-ease((age-QUIET.ritual)/.8));
      }else{
        crackedGlass(NORMAL.impact+(age-QUIET.impact)*1.3,time,true);
        const fade=ease((age-QUIET.fall)/(QUIET.end-QUIET.fall));
        p.fillStyle=`rgba(0,0,0,${fade})`;p.fillRect(0,0,pw,ph);
      }
    }
    function palette() {
      if (!pixelReadable) return;
      try {
        const image = p.getImageData(0, 0, pw, ph), data = image.data;
        for (let i = 0; i < data.length; i += 4) {
          // Keep warm bone, deep wine and charcoal distinct while reducing the
          // photographic footage's smooth gradients to visible pixel-art tones.
          data[i] = Math.round(data[i] / 12) * 12;
          data[i + 1] = Math.round(data[i + 1] / 14) * 14;
          data[i + 2] = Math.round(data[i + 2] / 16) * 16;
        }
        p.putImageData(image, 0, 0);
      } catch (_) { pixelReadable = false; /* Nearest-neighbour rasterisation still works. */ }
    }
    function drawWatcherFlash(age){
      watcherActive=false;
      if(reduced||hidden||suspended||watcherDone)return;
      if(age>=NORMAL.lunge){watcherDone=true;return;}
      if(age<NORMAL.retreat+.20||!watcher.complete||!watcher.naturalWidth)return;
      // A missed exact timestamp still gets one visible draw inside the black pause.
      // Cap both elapsed time and draw count: one frame at30Hz, two at60Hz, no repeat.
      if(watcherStart<0)watcherStart=age;
      if(age-watcherStart>=1/30-.00001||watcherFrames>=2){watcherDone=true;return;}
      watcherFrames++;watcherActive=true;phase='watcher-flash';
      main.fillStyle=watcherBackground;main.fillRect(0,0,canvas.width,canvas.height);
      const scale=Math.min(canvas.width/watcher.naturalWidth,canvas.height/watcher.naturalHeight);
      const width=watcher.naturalWidth*scale,height=watcher.naturalHeight*scale;
      main.imageSmoothingEnabled=true;
      main.drawImage(watcher,(canvas.width-width)/2,(canvas.height-height)/2,width,height);
      main.imageSmoothingEnabled=false;
    }
    function draw({age=0,time=age}={}){
      if(disposed||!main||!p)return;
      if(!preparePromise)prepare();
      currentAge=Math.max(0,age);cue(currentAge);syncVideo(currentAge);
      const interval=reduced?QUIET:NORMAL;
      mediaTime=!suspended&&!hidden&&currentAge>=interval.black&&currentAge<interval.ritual?currentAge-interval.black:null;
      try{onMediaTime(mediaTime);}catch(_){/* Optional audio cannot block the visual journey. */}
      p.setTransform(1,0,0,1,0,0);p.globalAlpha=1;p.globalCompositeOperation='source-over';
      if(reduced){
        phase=currentAge<QUIET.black?'black':currentAge<QUIET.ritual?'ritual':currentAge<QUIET.impact?'retreat':currentAge<QUIET.fall?'cracked':'dissolve';
        reducedScene(currentAge,time);
      }else{
        background(time,currentAge>NORMAL.retreat&&currentAge<NORMAL.lunge?.10:1);
        if(currentAge<NORMAL.black)phase='black';
        else if(currentAge<NORMAL.ritual){phase='ritual';ritual(currentAge,time);}
        else if(currentAge<NORMAL.retreat){phase='retreat';retreat(currentAge,time);}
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
      drawWatcherFlash(currentAge);
    }
    function destroy() {
      if(disposed)return;disposed=true;video.pause();try{onMediaTime(null);}catch(_){}
      document.removeEventListener('visibilitychange', visibility);
      for (const cancel of [...cleanups]) cancel(); cleanups.clear();
      video.removeAttribute('src'); video.load(); covered.removeAttribute('src'); reveal.removeAttribute('src');watcher.removeAttribute('src');watcherDone=true;watcherActive=false;
      pixel.width=pixel.height=heldFrame.width=heldFrame.height=glassFrame.width=glassFrame.height=brokenFrame.width=brokenFrame.height=pressureFrame.width=pressureFrame.height=1;shards=[];fractureRays=[];glassPixels=pressurePixels=radialField=null;
      for(const cache of sourceDetails.values()){cache.image.width=cache.image.height=cache.guide.width=cache.guide.height=cache.sprite.width=cache.sprite.height=1;cache.raw=cache.mask=cache.temp=cache.closed=cache.core=cache.support=cache.distance=cache.outside=cache.queue=null;}sourceDetails.clear();
    }
    resize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight);
    return {
      prepare, resize, draw, destroy,
      suspend:()=>{suspended=true;video.pause();try{onMediaTime(null);}catch(_){}},
      resume: () => { suspended = false; },
      duration:reduced?QUIET.end:NORMAL.end,
      state: () => ({phase, age: currentAge, prepared, disposed, videoReady: video.readyState >= 2,
        videoFailed,videoPlaying:!video.paused,videoTime:video.currentTime,liveFrame,suspended,mediaTime,shards:shards.length,
        fallbackUsed, width: W, height: H, pixelWidth: pw, pixelHeight: ph, cues: [...fired],
        cutout:{method:'contour-supported-alpha',sources:sourceDetails.size,transparentPixels:[...sourceDetails.values()].reduce((n,c)=>n+c.transparent,0)},
        sourceTreatment:{mode:'original-video-pixelated',spriteWidth:96,backgroundRemoved:true},
        watcherFlash:{ready:watcher.complete&&watcher.naturalWidth>0,shown:watcherFrames>0,frames:watcherFrames,active:watcherActive}})
    };
  };
})();
