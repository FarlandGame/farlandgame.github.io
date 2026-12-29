import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext, runInContext} from 'node:vm';

// Exercise the production renderer's media lifecycle without a browser, network,
// or clock-dependent sleeps. Canvas drawing is stubbed; playback events and time
// are controlled independently, as they are on a buffering connection.
const source = await readFile(new URL('../dist/red-finale.js', import.meta.url), 'utf8');
const flush = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };
class Events {
  listeners = new Map();
  addEventListener(name, fn) {
    if (!this.listeners.has(name)) this.listeners.set(name, new Set());
    this.listeners.get(name).add(fn);
  }
  removeEventListener(name, fn) { this.listeners.get(name)?.delete(fn); }
  emit(type) {
    const event = {type, target: this};
    for (const fn of [...(this.listeners.get(type) || [])]) fn(event);
    this[`on${type}`]?.(event);
  }
}
function drawingContext() {
  const pixels = (width, height) => ({width, height, data: new Uint8ClampedArray(width * height * 4)});
  const context = {
    getImageData: (_x, _y, width, height) => pixels(width, height),
    createImageData: pixels,
    createLinearGradient: () => ({addColorStop() {}}),
    createRadialGradient: () => ({addColorStop() {}})
  };
  for (const method of ['beginPath', 'closePath', 'ellipse', 'arc', 'moveTo', 'lineTo', 'fill', 'stroke',
    'fillRect', 'clearRect', 'strokeRect', 'save', 'restore', 'translate', 'rotate', 'scale', 'clip',
    'drawImage', 'putImageData', 'setTransform', 'fillText']) context[method] = () => {};
  return context;
}
class Canvas {
  width = 1; height = 1; clientWidth = 320; clientHeight = 240; style = {};
  context = drawingContext();
  getContext() { return this.context; }
}
class Picture {
  naturalWidth = 512; naturalHeight = 512; complete = false;
  set src(value) { this.url = value; queueMicrotask(() => { this.complete = true; this.onload?.(); }); }
  get src() { return this.url; }
  removeAttribute() {}
}
class Movie extends Events {
  readyState = 0; networkState = 2; duration = 14.4; videoWidth = 512; videoHeight = 512;
  paused = true; ended = false; seeking = false; error = null; playbackRate = 1;
  time = 0; seeks = []; playCalls = []; blocked = false; loadCalls = 0;
  buffered = {length: 1, start: () => 0, end: () => this.duration};
  get currentTime() { return this.time; }
  set currentTime(value) { this.seeks.push(value); this.time = value; this.ended = false; }
  setAttribute() {}
  removeAttribute(name) { if (name === 'src') this.src = ''; }
  load() { this.loadCalls++; }
  play() {
    this.playCalls.push(this.time);
    if (this.blocked) return Promise.reject(new DOMException('User activation required', 'NotAllowedError'));
    if (this.ended) { this.time = 0; this.ended = false; }
    this.paused = false;
    queueMicrotask(() => this.emit('playing'));
    return Promise.resolve();
  }
  pause() { this.paused = true; this.emit('pause'); }
  ready() { this.readyState = 4; this.emit('loadedmetadata'); this.emit('loadeddata'); this.emit('canplay'); }
  advance(seconds) {
    this.time = seconds;
    this.emit('timeupdate');
  }
  wait() { this.readyState = 2; this.emit('waiting'); }
  continue() { this.readyState = 4; this.seeking = false; this.emit('canplay'); this.emit('playing'); }
  finish() { this.time = this.duration; this.ended = true; this.paused = true; this.emit('ended'); }
  getVideoPlaybackQuality() { return {totalVideoFrames: Math.floor(this.time * 30)}; }
}
async function fixture(t, {ready = true, reduced = false, blocked = false} = {}) {
  const movie = new Movie(), document = new Events(), timers = new Map();
  let clock = 0, timerId = 0;
  const cues = [], media = [];
  document.hidden = false;
  document.currentScript = {src: 'https://portfolio.test/red-finale.js'};
  document.baseURI = 'https://portfolio.test/';
  document.createElement = tag => tag === 'video' ? movie : new Canvas();
  const window = {devicePixelRatio: 1};
  const context = createContext({window, document, Image: Picture, URL, DOMException,
    Uint8ClampedArray, Float32Array, innerWidth: 320, innerHeight: 240,
    performance: {now: () => clock * 1000}, queueMicrotask,
    setTimeout(fn, delay) { const id = ++timerId; timers.set(id, {fn, due: clock + delay / 1000}); return id; },
    clearTimeout: id => timers.delete(id)});
  runInContext(source, context, {filename: 'dist/red-finale.js'});
  const canvas = new Canvas();
  const finale = window.createFarlandRedFinale(canvas, {reduced, onCue: cue => cues.push(cue), onMediaTime: time => media.push(time)});
  const prepared = finale.prepare();
  movie.blocked = blocked;
  if (ready) movie.ready();
  await flush();
  if (ready) await prepared;
  t.after(() => finale.destroy());
  const draw = async age => {
    clock = age;
    for (const [id, timer] of [...timers]) if (timer.due <= clock) { timers.delete(id); timer.fn(); }
    finale.draw({age, time: age});
    await flush();
    return finale.state();
  };
  return {canvas, finale, movie, document, cues, media, draw, prepared};
}
const postPerformance = new Set(['retreat', 'blackout', 'watcher-flash', 'lunge', 'cracked', 'shards', 'dissolve']);

test('a 40-second late download cannot consume or seek past the clown performance', async t => {
  const h = await fixture(t, {ready: false});
  await h.draw(0);
  const waiting = await h.draw(40);
  assert(!postPerformance.has(waiting.phase), 'loading must not advance into the retreat or glass sequence');
  assert.equal(waiting.completed, false);
  assert.equal(h.media.at(-1), null, 'the soundtrack must wait with the video');
  assert.equal(h.cues.length, 0);
  h.movie.ready(); await h.prepared;
  await h.draw(40.1);
  assert.equal(h.movie.playCalls.at(-1), 0, 'late video must begin at its first frame');
  assert(h.movie.seeks.every(time => time === 0), 'wall time must never seek over unplayed footage');
  h.movie.advance(.2);
  const playing = await h.draw(40.3);
  assert.equal(playing.phase, 'ritual');
  assert(playing.age < 1, 'the scene follows actual media time, not 40 seconds of loading');
  assert(Math.abs(h.media.at(-1) - .2) < .001);
});

test('buffering freezes the scene and soundtrack, then continues from the same media position', async t => {
  const h = await fixture(t);
  await h.draw(0); await h.draw(.6);
  h.movie.advance(3); const before = await h.draw(3.6);
  h.movie.wait();
  const stalled = await h.draw(35);
  assert.equal(stalled.phase, 'ritual');
  assert.equal(stalled.age, before.age);
  assert.equal(stalled.completed, false);
  assert.equal(h.media.at(-1), null);
  assert.equal(h.cues.length, 0);
  h.movie.continue(); h.movie.advance(3.25);
  const resumed = await h.draw(35.25);
  assert.equal(resumed.phase, 'ritual');
  assert(Math.abs(resumed.age - before.age - .25) < .001);
  assert(Math.abs(h.media.at(-1) - 3.25) < .001);
  const frozenDecoder = await h.draw(39);
  assert.equal(frozenDecoder.age, resumed.age, 'readyState alone must not advance a frozen decoder');
  assert.equal(h.media.at(-1), null, 'sound must stop when decoded media time stops advancing');
  assert(h.movie.seeks.every(time => time === 0));
});

test('the retreat and glass cues wait for the genuine end and each run once', async t => {
  const h = await fixture(t);
  await h.draw(0); await h.draw(.6);
  h.movie.advance(7); await h.draw(45);
  assert.equal(h.cues.length, 0, 'even a late wall clock cannot trigger the scare early');
  h.movie.finish(); await h.draw(45.1);
  const playCalls = h.movie.playCalls.length;
  for (let age = 45.2; age < 60; age += .2) await h.draw(age);
  assert.equal(h.finale.state().completed, true);
  assert.equal(h.movie.playCalls.length, playCalls, 'an ended video must not restart');
  for (const cue of ['clownRetreat', 'clownLunge', 'glassImpact', 'evilLaugh', 'glassFall']) {
    assert.equal(h.cues.filter(name => name === cue).length, 1, `${cue} must fire exactly once`);
  }
  assert.equal(h.media.at(-1), null);
});

test('a rejected play request remains recoverable without skipping the first frame', async t => {
  const h = await fixture(t, {blocked: true});
  await h.draw(0); await h.draw(.6);
  const blocked = await h.draw(30);
  assert.equal(blocked.playbackStatus, 'blocked');
  assert.equal(blocked.canRetry, true);
  assert.equal(blocked.completed, false);
  assert.equal(h.cues.length, 0);
  assert.equal(h.media.at(-1), null);
  h.movie.blocked = false;
  await h.finale.retry(); await flush();
  await h.draw(30.1);
  assert.equal(h.movie.playCalls.at(-1), 0);
  h.movie.advance(.15); const playing = await h.draw(30.25);
  assert.equal(playing.phase, 'ritual');
  assert(Math.abs(h.media.at(-1) - .15) < .001);
});

test('hidden and suspended intervals stop sound and do not fast-forward media or the tail', async t => {
  const h = await fixture(t);
  await h.draw(0); await h.draw(.6); h.movie.advance(2); const before = await h.draw(2.6);
  h.document.hidden = true; h.document.emit('visibilitychange');
  const hidden = await h.draw(25);
  assert.equal(hidden.age, before.age);
  assert.equal(h.movie.paused, true);
  assert.equal(h.media.at(-1), null);
  h.document.hidden = false; h.document.emit('visibilitychange');
  await h.draw(25.1); h.movie.advance(2.2); await h.draw(25.3);
  assert(Math.abs(h.media.at(-1) - 2.2) < .001);
  h.movie.finish(); await h.draw(25.4); await h.draw(25.6); const tail = await h.draw(25.8);
  h.finale.suspend(); const paused = await h.draw(80);
  assert.equal(paused.age, tail.age);
  assert.equal(paused.completed, false);
  assert.equal(h.media.at(-1), null);
  h.finale.resume(); const first = await h.draw(80.1); const next = await h.draw(80.2);
  assert(first.age - tail.age < .15, 'resuming must discard the hidden wall-clock gap');
  assert(next.age - first.age < .15);
});

test('the watcher emerges gradually in the gap between retreat and lunge', async t => {
  const h = await fixture(t);
  await h.draw(0); await h.draw(.6);
  h.movie.advance(2); await h.draw(3);
  h.movie.finish(); await h.draw(4);
  const samples = [];
  for (const age of [5.26, 5.34, 5.43, 5.57, 5.71, 5.80, 5.88]) {
    const {watcherFlash} = await h.draw(age);
    samples.push(watcherFlash.opacity);
    assert(watcherFlash.opacity >= 0 && watcherFlash.opacity <= .24);
  }
  assert.equal(samples[0], 0);
  assert.equal(samples[6], 0);
  assert(samples[1] < samples[2] && samples[2] < samples[3]);
  assert(samples[3] > samples[4] && samples[4] > samples[5]);
  assert.equal(h.finale.state().watcherFlash.frames, 5);
});

test('the output raster keeps a bounded size at high resolutions and follows rotation', async t => {
  const {finale, canvas} = await fixture(t);
  finale.resize(3840, 2160);
  assert(canvas.width * canvas.height < 2355000);
  assert(Math.abs(canvas.width / canvas.height - 16 / 9) < .002);
  finale.resize(390, 844);
  assert.equal(canvas.width, 390);
  assert.equal(canvas.height, 844);
});

test('reduced motion keeps its still-image path and can finish without a playable video', async t => {
  const h = await fixture(t, {ready: false, reduced: true});
  let paints = 0;
  h.canvas.context.drawImage = () => { paints++; };
  await h.draw(0); await h.draw(1);
  const held = paints;
  await h.draw(4);
  assert.equal(paints, held, 'still frames should sleep while media time continues');
  assert.equal(h.media.at(-1), 3.7);
  h.finale.resize(240, 320);
  await h.draw(5);
  assert.equal(paints, held + 1, 'rotation must repaint the still');
  const done = await h.draw(h.finale.duration + .1);
  assert.equal(done.completed, true);
  assert.equal(h.movie.playCalls.length, 0);
  assert.equal(h.movie.loadCalls, 0, 'the still-image route must not fetch the movie');
  assert.equal(done.watcherFlash.shown, false);
  assert.equal(done.watcherFlash.opacity, 0);
});
