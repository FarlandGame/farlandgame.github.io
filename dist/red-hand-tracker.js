/* Farland / Red chamber — optional, on-device hand input.
 * Loaded with the scene, but requests neither a camera nor model assets until start().
 * MediaPipe Tasks Vision 0.10.21 (Apache-2.0) is fetched lazily from jsDelivr;
 * the versioned hand model is fetched from Google's public model storage.
 * No camera frames, landmarks, or microphone audio are sent to any server.
 *
 * createFarlandHandTracker({ video, onGesture, onStatus, onLandmarks })
 *   start() -> Promise<boolean>; stop(); resetPose(); state()
 * onGesture('open' | 'fist' | 'point' | 'peace' | 'thumb' | 'pinch') fires once
 * for a held pose, not once per frame. Uncertain/intermediate shapes are neutral.
 * onLandmarks(points | null, { pose, progress, handedness }) is optional.
 * onStatus({state, reason}) reports requesting/loading/tracking/no-hand/error/stopped.
 */
(() => {
  'use strict';

  const SDK = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/vision_bundle.mjs';
  const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm';
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
  const FINGERS = [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
  const HOLD_MS = 600;
  let sdkPromise;

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));
  const safeCall = (fn, ...args) => { try { if (typeof fn === 'function') fn(...args); } catch (_) {} };
  const issue = reason => Object.assign(new Error(reason), { reason });
  const stopStream = stream => { if (stream) stream.getTracks().forEach(track => track.stop()); };
  const closeModel = model => { try { if (model) model.close(); } catch (_) {} };

  // Ratios and 3D joint angles, rather than image Y coordinates, permit either hand
  // and a rotated camera. Distinct shapes are checked before the broad palm/fist.
  // "Pinch" is an OK-shaped pinch: thumb/index tips touch, other fingers stay open.
  // This avoids misreading a normal closed fist as a pinch.
  function classifyPose(points) {
    if (!Array.isArray(points) || points.length !== 21 || points.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || (p.z != null && !Number.isFinite(p.z)))) return null;
    const wrist = points[0];
    const palm = distance(wrist, points[9]);
    if (palm < 0.0001) return null;
    const states=[];
    for (const [m, p, d, t] of FINGERS) {
      const mcp = points[m], pip = points[p], dip = points[d], tip = points[t];
      const firstBone = distance(mcp, pip);
      if (firstBone < palm * .025 || firstBone > palm * 1.1) return null;
      const upper = { x: mcp.x - pip.x, y: mcp.y - pip.y, z: (mcp.z || 0) - (pip.z || 0) };
      const lower = { x: tip.x - pip.x, y: tip.y - pip.y, z: (tip.z || 0) - (pip.z || 0) };
      const dot = (upper.x * lower.x + upper.y * lower.y + upper.z * lower.z) /
        Math.max(0.000001, Math.hypot(upper.x, upper.y, upper.z) * Math.hypot(lower.x, lower.y, lower.z));
      const reach = distance(wrist, tip) / Math.max(distance(wrist, pip), 0.0001);
      const length = distance(mcp, tip) / firstBone;
      const segmentLength = distance(mcp, pip) + distance(pip, dip) + distance(dip, tip);
      const straightness = distance(mcp, tip) / Math.max(segmentLength, 0.0001);
      if (dot < -0.64 && reach > 1.10 && length > 1.65 && straightness > 0.80) states.push('extended');
      else if ((dot > -0.20 && length < 1.75) || (reach < 1.02 && straightness < 0.71)) states.push('curled');
      else states.push('neutral');
    }
    const [index,middle,ring,pinky]=states;
    const extended=states.filter(state=>state==='extended').length;
    const curled=states.filter(state=>state==='curled').length;
    const thumbLength=distance(points[1],points[2])+distance(points[2],points[3])+distance(points[3],points[4]);
    const thumbValid=thumbLength>palm*.28 && thumbLength<palm*2.5;
    const thumbStraight=thumbValid?distance(points[1],points[4])/thumbLength:0;
    const thumbIndexGap=distance(points[4],points[8])/palm;
    const thumbReach=distance(wrist,points[4])/palm;
    const thumbAway=distance(points[4],points[5])/palm;
    const palmCenter={x:(points[0].x+points[5].x+points[9].x+points[13].x+points[17].x)/5,
      y:(points[0].y+points[5].y+points[9].y+points[13].y+points[17].y)/5,
      z:((points[0].z||0)+(points[5].z||0)+(points[9].z||0)+(points[13].z||0)+(points[17].z||0))/5};
    const thumbFolded=thumbValid && (thumbStraight<.79 || distance(points[4],palmCenter)/palm<.73);
    const thumbRaised=thumbValid && thumbStraight>.83 && thumbReach>1.16 && thumbAway>.50;

    if (thumbValid && thumbIndexGap<.23 && [middle,ring,pinky].filter(state=>state==='extended').length>=2 && ![middle,ring,pinky].includes('curled')) return 'pinch';
    if (index==='extended' && middle==='curled' && ring==='curled' && pinky==='curled') return 'point';
    if (index==='extended' && middle==='extended' && ring==='curled' && pinky==='curled' && distance(points[8],points[12])/palm>.17) return 'peace';
    if (extended >= 3 && curled === 0) return 'open';
    if (curled >= 3 && extended === 0) {
      if (thumbRaised) return 'thumb';
      if (thumbFolded) return 'fist';
    }
    return null;
  }

  // A stopped/expired permission request can still resolve later. Dispose its result.
  function bounded(promise, milliseconds, reason, signal, disposeLate) {
    return new Promise((resolve, reject) => {
      let done = false;
      const tidy = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); };
      const fail = why => { if (!done) { done = true; tidy(); reject(issue(why)); } };
      const abort = () => fail('cancelled');
      const timer = setTimeout(() => fail(reason), milliseconds);
      signal.addEventListener('abort', abort, { once: true });
      if (signal.aborted) abort();
      Promise.resolve(promise).then(value => {
        if (done) { safeCall(disposeLate, value); return; }
        done = true; tidy(); resolve(value);
      }, error => {
        if (done) return;
        done = true; tidy(); reject(error);
      });
    });
  }

  function reasonFor(error) {
    if (error && error.reason) return error.reason;
    switch (error && error.name) {
      case 'NotAllowedError': case 'PermissionDeniedError': return 'permission-denied';
      case 'NotFoundError': case 'DevicesNotFoundError': return 'no-camera';
      case 'NotReadableError': case 'TrackStartError': return 'camera-busy';
      case 'SecurityError': return 'insecure-context';
      case 'OverconstrainedError': return 'camera-unavailable';
      default: return 'camera-unavailable';
    }
  }

  function createTracker({ video, onGesture, onStatus, onLandmarks } = {}) {
    let session = null;
    let pending = null;
    let status = { state: 'stopped', reason: '' };

    function report(state, reason = '') {
      if (status.state === state && status.reason === reason) return;
      status = { state, reason };
      safeCall(onStatus, { ...status });
    }

    function resetPose() {
      if (!session) return;
      session.pose = null;
      session.poseAt = 0;
      session.poseFrames = 0;
      session.emitted = null;
    }

    function release(current) {
      if (!current) return;
      current.controller.abort();
      cancelAnimationFrame(current.raf);
      document.removeEventListener('visibilitychange', current.onVisibility);
      window.removeEventListener('pagehide', current.onPageHide);
      current.endListeners.forEach(([track, listener]) => track.removeEventListener('ended', listener));
      stopStream(current.stream);
      closeModel(current.model);
      current.model = null;
      if (video && video.srcObject === current.stream) {
        try { video.pause(); } catch (_) {}
        video.srcObject = null;
      }
      current.stream = null;
      current.running = false;
      safeCall(onLandmarks, null, { pose: null, progress: 0, handedness: '' });
    }

    function stop(reason = '') {
      const current = session;
      session = null;
      pending = null;
      release(current);
      report('stopped', reason);
    }

    function fail(current, reason) {
      if (session !== current) return;
      session = null;
      pending = null;
      release(current);
      report('error', reason);
    }

    function processFrame(current, timestamp) {
      if (session !== current || !current.running || current.controller.signal.aborted) return;
      if (document.hidden) { stop('hidden'); return; }
      current.raf = requestAnimationFrame(now => processFrame(current, now));
      if (timestamp - current.lastFrame < current.interval || video.readyState < 2 || video.currentTime === current.lastVideoTime) return;
      current.lastFrame = timestamp;
      current.lastVideoTime = video.currentTime;
      let results;
      const before = performance.now();
      try {
        results = current.model.detectForVideo(video, timestamp);
      } catch (_) {
        fail(current, 'inference-error');
        return;
      }
      // Keep time available for the eye animation on slower phones.
      current.interval = Math.max(84, Math.min(220, (performance.now() - before) * 3.5));
      const landmarks = results.landmarks && results.landmarks[0];
      if (!landmarks || landmarks.length < 21) {
        current.pose = null; current.poseAt = 0; current.poseFrames = 0;
        current.smooth = null;
        report('no-hand');
        safeCall(onLandmarks, null, { pose: null, progress: 0, handedness: '' });
        return;
      }
      report('tracking');
      // World coordinates avoid distortion from camera aspect ratio when available.
      const geometry = results.worldLandmarks && results.worldLandmarks[0];
      const pose = classifyPose(geometry && geometry.length === 21 ? geometry : landmarks.map(p => ({
        x: p.x, y: p.y * (video.videoHeight / Math.max(1, video.videoWidth)), z: p.z || 0
      })));
      if (pose !== current.pose) {
        current.pose = pose; current.poseAt = timestamp; current.poseFrames = 0;
      }
      if (pose) current.poseFrames++;
      else { current.poseAt = timestamp; current.poseFrames = 0; }
      const progress = pose ? Math.min(1, (timestamp - current.poseAt) / HOLD_MS) : 0;
      current.smooth = landmarks.map((point, i) => {
        const old = current.smooth && current.smooth[i];
        return old ? {
          x: old.x + (point.x - old.x) * 0.42,
          y: old.y + (point.y - old.y) * 0.42,
          z: old.z + ((point.z || 0) - old.z) * 0.42
        } : { x: point.x, y: point.y, z: point.z || 0 };
      });
      const hand = (results.handedness || results.handednesses || [])[0];
      safeCall(onLandmarks, current.smooth, { pose, progress, handedness: hand && hand[0] ? hand[0].categoryName : '' });
      if (pose && progress >= 1 && current.poseFrames >= 5 && pose !== current.emitted) {
        current.emitted = pose;
        safeCall(onGesture, pose);
      }
    }

    function start() {
      if (session && session.running) return Promise.resolve(true);
      if (pending) return pending;
      if (!video || typeof video.play !== 'function') { report('error', 'missing-video'); return Promise.resolve(false); }
      if (!window.isSecureContext) { report('error', 'insecure-context'); return Promise.resolve(false); }
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        report('error', 'unsupported'); return Promise.resolve(false);
      }
      if (document.hidden) { report('stopped', 'hidden'); return Promise.resolve(false); }
      const current = {
        controller: new AbortController(), stream: null, model: null, raf: 0, running: false,
        interval: 84, lastFrame: 0, lastVideoTime: -1, pose: null, poseAt: 0, poseFrames: 0,
        emitted: null, smooth: null, endListeners: [],
        onVisibility: () => { if (document.hidden && session === current) stop('hidden'); },
        onPageHide: () => { if (session === current) stop('pagehide'); }
      };
      session = current;
      document.addEventListener('visibilitychange', current.onVisibility);
      window.addEventListener('pagehide', current.onPageHide);
      const signal = current.controller.signal;
      report('requesting');

      // getUserMedia is invoked synchronously in start(), which the scene calls on click.
      let permission;
      try {
        permission = navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 } }
        });
      } catch (error) {
        fail(current, reasonFor(error));
        return Promise.resolve(false);
      }

      const work = (async () => {
        try {
          const stream = await bounded(permission, 20000, 'camera-timeout', signal, stopStream);
          if (session !== current) { stopStream(stream); return false; }
          current.stream = stream;
          stream.getVideoTracks().forEach(track => {
            const listener = () => fail(current, 'camera-ended');
            track.addEventListener('ended', listener, { once: true });
            current.endListeners.push([track, listener]);
          });
          video.muted = true;
          video.playsInline = true;
          video.autoplay = true;
          video.srcObject = stream;
          await bounded(video.play(), 8000, 'video-timeout', signal);
          if (session !== current) return false;
          report('loading');
          let model;
          try {
            // A failed CDN request can be retried on a later explicit camera click.
            if (!sdkPromise) sdkPromise = import(SDK).catch(error => { sdkPromise = null; throw error; });
            const sdk = await bounded(sdkPromise, 20000, 'model-timeout', signal);
            if (session !== current) return false;
            const files = await bounded(sdk.FilesetResolver.forVisionTasks(WASM), 15000, 'model-timeout', signal);
            if (session !== current) return false;
            const options = {
              baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
              runningMode: 'VIDEO', numHands: 1,
              minHandDetectionConfidence: 0.65, minHandPresenceConfidence: 0.65, minTrackingConfidence: 0.55
            };
            try {
              model = await bounded(sdk.HandLandmarker.createFromOptions(files, options), 25000, 'model-timeout', signal, closeModel);
            } catch (error) {
              if (signal.aborted || error.reason === 'model-timeout') throw error;
              // Some browsers have no suitable WebGL context; CPU is still local.
              options.baseOptions.delegate = 'CPU';
              model = await bounded(sdk.HandLandmarker.createFromOptions(files, options), 25000, 'model-timeout', signal, closeModel);
            }
          } catch (error) {
            if (signal.aborted) throw error;
            throw issue(error.reason === 'model-timeout' ? 'model-timeout' : 'model-load');
          }
          if (session !== current) { closeModel(model); return false; }
          current.model = model;
          current.running = true;
          report('no-hand');
          current.raf = requestAnimationFrame(now => processFrame(current, now));
          return true;
        } catch (error) {
          if (session === current) fail(current, reasonFor(error));
          return false;
        } finally {
          if (session === current || !session) pending = null;
        }
      })();
      pending = work;
      return work;
    }

    return {
      start, stop, resetPose,
      state: () => ({ ...status, running: !!(session && session.running), pending: !!pending, pose: session ? session.pose : null })
    };
  }

  window.createFarlandHandTracker = createTracker;
  window.classifyFarlandHandPose = classifyPose;
})();
