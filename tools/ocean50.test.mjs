import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {setMaxListeners} from 'node:events';

// Exercise the exact production instrument without requiring a device, speakers,
// a browser or a public diagnostics API. Only the Web Audio plumbing is mocked.
const source = await readFile(new URL('../dist/opening-v4.js', import.meta.url), 'utf8');
const keyboardCode = source.slice(source.indexOf('const cubeMidi ='), source.indexOf('function uiSound('));
const keyboard = globals => runInNewContext(keyboardCode + '\ncubeKeyboard;', globals);

function instrument() {
  const sources = [];
  const ctx = {
    createBuffer(channels, count, sampleRate) {
      assert.equal(channels, 1);
      const samples = new Float32Array(count);
      return {sampleRate, getChannelData: () => samples};
    },
    createGain: () => ({gain: {setTargetAtTime() {}}, connect() {}, disconnect() {}}),
    createBufferSource() {
      return {
        connect() {}, disconnect() {},
        start(t) { this.startTime = t; sources.push(this); },
        stop(t) { this.stopTime = t; }
      };
    }
  };
  return {piano: keyboard({}).create(ctx, {}), sources};
}

// Measure the sound, not its labels or MIDI constants. Inspect the middle
// of the sustain with a Hann window to exclude the felt attack and fade.
function pitchOf(buffer, expected) {
  const rate = buffer.sampleRate, samples = buffer.getChannelData(0);
  const window = samples.slice(Math.round(rate * .06), Math.round(rate * .76));
  for (let i=0; i<window.length; i++) window[i] *= .5 - .5*Math.cos(2*Math.PI*i/window.length);
  let pitch, max = -1;
  for (let k=-60; k<=60; k++) {
    const frequency = expected + k * .01;
    const factor = 2 * Math.cos(2*Math.PI*frequency/rate);
    let a=0, b=0;
    for (let i=0; i<window.length; i++) {
      const y = window[i] + factor*a - b;
      b = a; a = y;
    }
    const power = a*a + b*b - a*b*factor;
    if (power > max) { max = power; pitch = frequency; }
  }
  return pitch;
}

test('eight clean piano fundamentals run from middle C to high C at A440', t => {
  const {piano, sources} = instrument();
  const scale = [261.626,293.665,329.628,349.228,391.995,440,493.883,523.251];
  const measured = scale.map((hz, i) => {
    piano.play(i*3, i);
    const source = sources[i], data = source.buffer.getChannelData(0);
    const pitch = pitchOf(source.buffer, hz);
    assert.ok(Math.abs(pitch - hz) < .07, 'key '+i+' measured '+pitch+' Hz');
    const peak = data.reduce((p,x) => Math.max(p,Math.abs(x)), 0);
    assert.ok(peak > .08 && peak < .72);
    assert.equal(Math.abs(data[0]), 0);
    assert.equal(Math.abs(data.at(-1)), 0);
    assert.ok(data.length/source.buffer.sampleRate < 3.5);
    source.onended();
    return pitch.toFixed(2);
  });
  t.diagnostic('Measured Hz: '+measured.join(' / '));
});

test('chords survive same-frame strikes, repeated keys reuse one voice, mute damps every active voice', () => {
  const {piano, sources} = instrument();
  for (const i of [0,2,4,0]) piano.play(0,i);
  assert.equal(sources.length, 3);
  piano.play(.10,0);
  assert.equal(sources[3].buffer, sources[0].buffer);
  assert.ok(sources[0].stopTime < .30);
  sources[0].onended();
  piano.release(.40);
  assert.ok(sources.every(s => s.stopTime < .60));
});

test('touch sweeps play intermediate keys without navigation, taps select again, keyboard works in RTL', () => {
  class Button extends EventTarget {
    dataset = {};
    setAttribute(name, value) { this[name] = value; }
    setPointerCapture() {}
  }
  const buttons = Array.from({length:8}, () => new Button());
  const document = new EventTarget(), window = new EventTarget(), notes = [];
  document.elementFromPoint = x => buttons[x];
  const controller = new AbortController();
  setMaxListeners(0, controller.signal);
  const piano = keyboard({document, window, geometry:()=>({cols:8}), setTimeout, clearTimeout});
  let playing = false;
  piano.bind(buttons, {
    signal:controller.signal, ready:()=>true, play:i=>notes.push(i),
    redraw:()=>{}, playing:()=>playing
  });
  const fire = (el, type, extra={}) => el.dispatchEvent(Object.assign(
    new Event(type,{cancelable:true}),
    {button:0,pointerId:2,pointerType:'touch',clientX:0,clientY:0,detail:1}, extra
  ));
  fire(buttons[0],'pointerdown');
  fire(document,'pointermove',{clientX:7});
  fire(document,'pointerup',{clientX:7});
  assert.equal(fire(buttons[0],'click'),false);
  assert.deepEqual(notes,[0,1,2,3,4,5,6,7]);
  fire(buttons[0],'pointerdown');
  fire(document,'pointerup');
  assert.equal(fire(buttons[0],'click'),true);
  playing=true;
  assert.equal(fire(buttons[0],'click',{detail:0}),false);
  for (const c of 'ASDFGHJK') fire(document,'keydown',{key:'س',code:'Key'+c});
  assert.deepEqual(notes.slice(-8),[0,1,2,3,4,5,6,7]);
  const count=notes.length;
  fire(document,'keydown',{key:'a',code:'KeyA',repeat:true});
  fire(document,'keydown',{key:'s',code:'KeyS',ctrlKey:true});
  controller.abort();
  fire(document,'keydown',{key:'a',code:'KeyA'});
  assert.equal(notes.length,count);
});

test('only a missing native click on a short primary tap can be recovered, once', () => {
  class Key extends EventTarget {
    dataset = {};
    setAttribute() {}
    click() { this.dispatchEvent(new Event('click')); }
  }
  const buttons = Array.from({length:8}, () => new Key());
  const document = new EventTarget(), window = new EventTarget();
  document.elementFromPoint = x => buttons[x];
  const controller = new AbortController(), jobs = new Set();
  setMaxListeners(0, controller.signal);
  const piano = keyboard({document, window, geometry:()=>({cols:8}),
    setTimeout(fn) { jobs.add(fn); return fn; }, clearTimeout(fn) { jobs.delete(fn); }
  });
  const flush = () => { for (const fn of [...jobs]) if (jobs.delete(fn)) fn(); };
  const key = buttons[1];
  let choices = 0, playing = false;
  piano.bind(buttons, {signal:controller.signal, ready:()=>true, play:()=>{}, playing:()=>playing});
  key.addEventListener('click', () => choices++);
  const emit = (el, type, extra={}) => el.dispatchEvent(Object.assign(
    new Event(type,{cancelable:true}),
    {button:0,pointerId:9,pointerType:'touch',isPrimary:true,clientX:1,clientY:0,detail:1},extra
  ));
  const tap = (type='pointerup', extra={}) => {
    emit(key,'pointerdown');
    emit(document,type,extra);
  };
  tap();
  flush();
  assert.equal(choices,1);
  assert.equal(emit(key,'click'),false); // A belated native event cannot select twice.
  tap();
  assert.equal(emit(key,'click'),true);
  flush();
  assert.equal(choices,2);
  tap('pointercancel');
  flush();
  tap('pointerup',{clientX:3});
  flush();
  tap('pointerup',{isPrimary:false});
  flush();
  playing = true;
  tap();
  flush();
  playing = false;
  tap();
  controller.abort();
  flush();
  assert.equal(choices,2);
});
