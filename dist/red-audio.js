/* Farland / THE WATCHER — an original score, foley, and recorded voices.
 * Foley is synthesized locally. The owner's clown soundtrack and a downloaded
 * CC0 evil laugh are served locally. See assets/red-audio-credits.txt.
 * Camera audio is never requested.
 * Music and effects have separate buses: a stopped score cannot leak into a cut.
 */
(() => {
  'use strict';
  const Engine = window.AudioContext || window.webkitAudioContext;
  const SCRIPT_URL=document.currentScript?.src||new URL('red-audio.js',document.baseURI).href;
  const CLOWN_SOURCE=new URL('assets/red-clown-voice.m4a',SCRIPT_URL).href;
  const LAUGH_SOURCE=new URL('assets/red-evil-laugh.mp3',SCRIPT_URL).href;
  const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n));
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  window.createFarlandRedAudio = function createFarlandRedAudio() {
    let context, master, musicBus, effectBus, reverb, effectReverb, dry, wet, effectWet, limiter, noiseBuffer;
    let enabled = false, disposed = false, paused = false, mood = 'off', volume = .7;
    let timer = 0, beat = 0, nextBeat = 0, generation = 0, stopTimer = 0;
    let scorePlaying = false, randomSeed = 929319;
    let clownData=null,clownBuffer=null,clownLoad=null,clownDecode=null,clownVoice=null,clownPosition=null,clownFailed=false;
    let laughData=null,laughBuffer=null,laughLoad=null,laughDecode=null,laughFailed=false;
    let laughVoice=null,laughPlayback=null,laughCues=0;
    const clownAbort=new AbortController();
    const voices = new Set();
    const random = () => ((randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0) / 4294967296);
    function create() {
      if (context || !Engine || disposed) return Boolean(context);
      try {
        context = new Engine({latencyHint:'interactive'});
        master = context.createGain(); master.gain.value = 0;
        musicBus = context.createGain(); musicBus.gain.value = .7;
        effectBus = context.createGain(); effectBus.gain.value = .8;
        dry = context.createGain(); dry.gain.value = .88;
        wet = context.createGain(); wet.gain.value = .20;
        reverb = context.createConvolver(); effectReverb = context.createConvolver();
        effectWet = context.createGain(); effectWet.gain.value = .17;
        const impulse = context.createBuffer(2, Math.floor(context.sampleRate * 2.4), context.sampleRate);
        for (let channel = 0; channel < 2; channel++) {
          const data = impulse.getChannelData(channel);
          let smoothed = 0;
          for (let i = 0; i < data.length; i++) {
            const p = i / data.length;
            smoothed += .33 * (random() * 2 - 1 - smoothed);
            data[i] = smoothed * (1 - p) ** 3.8 * (i < context.sampleRate * .024 ? 0 : .72);
          }
        }
        reverb.buffer = impulse; effectReverb.buffer = impulse;
        musicBus.connect(dry); effectBus.connect(dry);
        musicBus.connect(reverb); effectBus.connect(effectReverb);
        dry.connect(master); reverb.connect(wet).connect(master); effectReverb.connect(effectWet).connect(master);
        limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -16; limiter.knee.value = 14; limiter.ratio.value = 8;
        limiter.attack.value = .003; limiter.release.value = .25;
        master.connect(limiter).connect(context.destination);
        noiseBuffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
        return true;
      } catch {
        context?.close().catch(() => {}); context = null;
        return false;
      }
    }
    function voice(source, envelope, nodes, at, duration, isMusic, pan = 0) {
      const panner = context.createStereoPanner?.();
      if (panner) { panner.pan.value = clamp(pan, -1, 1); envelope.connect(panner).connect(isMusic ? musicBus : effectBus); }
      else envelope.connect(isMusic ? musicBus : effectBus);
      const record = {source, envelope, nodes:[...nodes, envelope, ...(panner ? [panner] : [])], isMusic};
      voices.add(record);
      source.onended = () => {
        voices.delete(record);
        for (const node of record.nodes) { try { node.disconnect(); } catch {} }
        try { source.disconnect(); } catch {}
      };
      source.start(at);
      source.stop(at + duration + .035);
    }
    function envelope(at, duration, gain, attack = .015, release = .2) {
      const result = context.createGain(), param = result.gain;
      const a = Math.min(attack, duration * .44), r = Math.min(release, duration * .5);
      param.setValueAtTime(.00001, at);
      param.exponentialRampToValueAtTime(Math.max(.00002, gain), at + a);
      param.setValueAtTime(Math.max(.00002, gain), at + Math.max(a, duration - r));
      param.exponentialRampToValueAtTime(.00001, at + duration);
      return result;
    }
    function oscillator(at, frequency, duration, gain, options = {}) {
      if (!context || disposed) return;
      const {type = 'sine', end = frequency, attack = .015, release = duration * .78, music = false, pan = 0, detune = 0, filter = 0} = options;
      const source = context.createOscillator(), env = envelope(at, duration, gain, attack, release), nodes = [];
      source.type = type; source.detune.value = detune;
      source.frequency.setValueAtTime(Math.max(19, frequency), at);
      source.frequency.exponentialRampToValueAtTime(Math.max(19, end), at + duration);
      if (filter) {
        const low = context.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = filter; low.Q.value = .45;
        source.connect(low).connect(env); nodes.push(low);
      } else source.connect(env);
      voice(source, env, nodes, at, duration, music, pan);
    }
    function air(at, duration, gain, from, to = from, options = {}) {
      if (!context || disposed) return;
      const {type = 'bandpass', q = .8, attack = .02, release = duration * .7, music = false, pan = 0} = options;
      const source = context.createBufferSource(), filter = context.createBiquadFilter(), env = envelope(at, duration, gain, attack, release);
      source.buffer = noiseBuffer; source.loop = true;
      filter.type = type; filter.Q.value = q;
      filter.frequency.setValueAtTime(clamp(from, 25, 16000), at);
      filter.frequency.exponentialRampToValueAtTime(clamp(to, 25, 16000), at + duration);
      source.connect(filter).connect(env);
      voice(source, env, [filter], at, duration, music, pan);
    }
    function piano(at, note, gain, pan = 0, duration = 2.8, music = true) {
      const frequency = midi(note);
      oscillator(at, frequency, duration, gain, {music, pan, attack:.004, release:duration - .025, type:'sine'});
      oscillator(at + .003, frequency * 2.006, duration * .59, gain * .22, {music, pan:-pan * .4, attack:.002, release:duration, type:'sine'});
      oscillator(at + .004, frequency * 3.985, duration * .30, gain * .055, {music, pan, attack:.002, release:duration, type:'sine'});
      air(at, .055, gain * .11, 900, 420, {music, pan, attack:.002, type:'lowpass'});
    }
    function heartbeat(at, gain = .14, music = true) {
      oscillator(at, 73, .26, gain, {end:34, attack:.006, music});
      oscillator(at + .22, 61, .22, gain * .64, {end:30, attack:.004, music});
      air(at + .005, .17, gain * .55, 180, 65, {music, type:'lowpass', attack:.008});
      air(at + .225, .13, gain * .34, 150, 55, {music, type:'lowpass', attack:.004});
    }
    function bow(at, note, duration, gain, pan) {
      const f = midi(note);
      oscillator(at, f, duration, gain, {music:true, type:'sawtooth', filter:640, detune:-4, attack:.8, release:1.9, pan});
      oscillator(at + .04, f, duration - .04, gain * .7, {music:true, type:'triangle', detune:6.5, attack:1.1, release:1.8, pan:-pan});
      air(at + .08, duration - .08, gain * .24, 710, 960, {music:true, q:2.4, attack:1.2, release:1.2, pan});
    }
    function characterVoice(at, duration, gain, options = {}) {
      // A voiced glottal pulse through three moving vowel formants. All branches
      // share one tracked source/envelope, so cuts and mute dispose of the voice.
      const {frequency = 145, end = 78, music = false, pan = 0, vowel = 'ah', rasp = .1, attack = .035} = options;
      const source = context.createBufferSource(), length = Math.ceil(context.sampleRate * duration);
      const buffer = context.createBuffer(1, length, context.sampleRate), data = buffer.getChannelData(0);
      let phase = 0, breath = 0;
      for (let i = 0; i < length; i++) {
        const t = i / context.sampleRate, progress = t / duration;
        const hz = frequency * (end / frequency) ** progress * (1 + .014 * Math.sin(t * 37) + .008 * Math.sin(t * 91));
        phase = (phase + hz / context.sampleRate) % 1;
        const pulse = phase < .62 ? Math.sin(Math.PI * phase / .62) ** 2 : 0;
        breath += .23 * (random() * 2 - 1 - breath);
        data[i] = (pulse - .31) * (1 + .12 * Math.sin(t * 56)) + breath * rasp;
      }
      source.buffer = buffer;
      const env = envelope(at, duration, gain, attack, duration * .46), nodes = [];
      const bands = vowel === 'uh' ? [[530,440,5,.9],[1040,920,7,.47],[2380,2070,9,.16]]
        : vowel === 'ee' ? [[390,320,5,.8],[1770,1620,8,.50],[2580,2410,10,.16]]
        : [[760,630,5,1],[1210,1080,7,.50],[2470,2210,9,.18]];
      for (const [from,to,q,weight] of bands) {
        const filter = context.createBiquadFilter(), level = context.createGain();
        filter.type = 'bandpass'; filter.Q.value = q;
        filter.frequency.setValueAtTime(from, at); filter.frequency.exponentialRampToValueAtTime(to, at + duration);
        level.gain.value = weight;
        source.connect(filter).connect(level).connect(env); nodes.push(filter,level);
      }
      const body = context.createBiquadFilter(), bodyLevel = context.createGain();
      body.type = 'lowpass'; body.frequency.value = 290; body.Q.value = .4; bodyLevel.gain.value = .24;
      source.connect(body).connect(bodyLevel).connect(env); nodes.push(body,bodyLevel);
      voice(source, env, nodes, at, duration, music, pan);
    }
    function laughter(at, gain = .34, music = false, pan = -.22) {
      const syllables = [[0,.22,181,137],[.27,.20,207,151],[.52,.25,173,113],[.85,.40,142,76]];
      syllables.forEach(([delay,duration,from,to], i) => {
        characterVoice(at + delay, duration, gain * (i === 3 ? .78 : 1), {frequency:from, end:to, music, pan:pan + i * .06, vowel:i === 1 ? 'ee' : 'ah', rasp:.17, attack:.012});
        air(at + delay, .075, gain * .10, 1400, 730, {music, pan, attack:.004, q:.6});
      });
    }
    function compose(at, index, seconds) {
      const bar = Math.floor(index / 4), position = index % 4, clown = mood === 'clown', haunted = mood === 'haunted';
      const intense = mood === 'eye' || clown, isVictory = mood === 'victory';
      const bass = [26,26,25,29][bar % 4]; // D / C-sharp / F: a restrained, unsettled pedal.
      if (position === 0) {
        bow(at, bass + 24, seconds * 7.8, intense ? .018 : .015, -.34);
        if (bar % 2 === 0) bow(at + .19, bass + (isVictory ? 31 : 37), seconds * 7.1, .007, .42);
        oscillator(at, midi(bass), seconds * 3.8, intense ? .068 : .055, {music:true, attack:.3, release:.9});
        air(at, seconds * 3.75, .014, intense ? 610 : 380, 240, {music:true, attack:.8, release:1.3, type:'lowpass', pan:bar % 2 ? .4 : -.4});
      }
      if (!isVictory && (position === 0 || (intense && position === 2))) heartbeat(at + .025, intense ? .12 : .095, true);
      const motif = isVictory ? [62,null,69,65,74,null,69,null] : [62,null,null,63,57,null,60,null,62,null,null,53,61,null,57,null];
      const note = motif[index % motif.length];
      if (note !== null && note !== undefined) piano(at + .08, note, intense ? .038 : .033, index % 3 === 0 ? -.38 : .32, seconds * 3.1);
      if (!isVictory && index % 16 === 11) piano(at + seconds * .71, 86, .007, -.56, 3.3);
      // The same piano motif continues; only its shadows change after the ritual.
      if (clown && position === 3) air(at + .12, seconds * 1.65, .025, 210, 1700, {music:true, attack:.48, q:1.7, pan:bar % 2 ? -.52 : .52});
      if (haunted && index % 32 === 12) laughter(at + .29, .065, true, bar % 2 ? .48 : -.48);
      if (haunted && position === 2 && bar % 3 === 1) air(at + .1, seconds * 2, .009, 830, 230, {music:true, attack:.45, q:2, pan:-.38});
    }
    function canPlay() { return !disposed && enabled && !paused && !document.hidden && context?.state === 'running'; }
    async function decodeClownTrack(){
      if(disposed||clownFailed||!clownData)return false;
      if(clownBuffer||!context)return true;
      if(clownDecode)return clownDecode;
      const current=context;
      clownDecode=current.decodeAudioData(clownData.slice(0)).then(buffer=>{
        if(disposed||current!==context)return false;
        clownBuffer=buffer;return true;
      }).catch(()=>{clownFailed=true;return false;}).finally(()=>{clownDecode=null;});
      return clownDecode;
    }
    async function prepareClownTrack(){
      // The controller already preloads this soundtrack at theme selection.
      // Fetching the short laugh at the same time does not create/play audio.
      if(!disposed)prepareRecordedLaugh();
      if(disposed||clownFailed)return false;
      if(clownBuffer)return true;
      if(clownData)return decodeClownTrack();
      if(clownLoad)return clownLoad;
      clownLoad=fetch(CLOWN_SOURCE,{signal:clownAbort.signal,credentials:'same-origin'}).then(response=>{
        if(!response.ok)throw new Error('Clown soundtrack unavailable');
        return response.arrayBuffer();
      }).then(data=>{
        if(disposed)return false;clownData=data;return decodeClownTrack();
      }).catch(()=>{if(!disposed)clownFailed=true;return false;}).finally(()=>{clownLoad=null;});
      return clownLoad;
    }
    function stopClownTrack(){
      const last=clownVoice;clownVoice=null;if(!last)return;
      try{last.source.stop();last.source.disconnect();last.level.disconnect();}catch(_){}
    }
    function syncClownTrack(seconds){
      clownPosition=Number.isFinite(seconds)?Math.max(0,seconds):null;
      if(clownPosition===null||!canPlay()){stopClownTrack();return;}
      if(!clownBuffer){prepareClownTrack();return;}
      if(clownPosition>=clownBuffer.duration-.025){stopClownTrack();return;}
      const elapsed=clownVoice?clownVoice.offset+context.currentTime-clownVoice.started:0;
      if(clownVoice&&Math.abs(elapsed-clownPosition)<.16)return;
      stopClownTrack();
      const source=context.createBufferSource(),level=context.createGain(),now=context.currentTime;
      source.buffer=clownBuffer;level.gain.setValueAtTime(0,now);level.gain.linearRampToValueAtTime(.90,now+.018);
      // The original soundtrack stays dry; invented reverb must not obscure it.
      source.connect(level).connect(master);
      const record={source,level,started:now,offset:clownPosition};clownVoice=record;
      source.onended=()=>{if(clownVoice===record)clownVoice=null;try{source.disconnect();level.disconnect();}catch(_){}};
      try{source.start(now,clownPosition);}catch(_){stopClownTrack();}
    }
    async function decodeRecordedLaugh(){
      if(disposed||laughFailed||!laughData)return false;
      if(laughBuffer||!context)return true;
      if(laughDecode)return laughDecode;
      const current=context;
      laughDecode=current.decodeAudioData(laughData.slice(0)).then(buffer=>{
        if(disposed||current!==context)return false;
        laughBuffer=buffer;return true;
      }).catch(()=>{laughFailed=true;return false;}).finally(()=>{laughDecode=null;});
      return laughDecode;
    }
    async function prepareRecordedLaugh(){
      if(disposed||laughFailed)return false;
      if(laughBuffer)return true;
      if(laughData)return decodeRecordedLaugh();
      if(laughLoad)return laughLoad;
      laughLoad=fetch(LAUGH_SOURCE,{signal:clownAbort.signal,credentials:'same-origin'}).then(response=>{
        if(!response.ok)throw new Error('Recorded laugh unavailable');
        return response.arrayBuffer();
      }).then(data=>{
        if(disposed)return false;laughData=data;return decodeRecordedLaugh();
      }).catch(()=>{if(!disposed)laughFailed=true;return false;}).finally(()=>{laughLoad=null;});
      return laughLoad;
    }
    function laughPosition(){
      if(!laughPlayback)return 0;
      return laughPlayback.frozen?laughPlayback.offset:Math.max(0,(performance.now()-laughPlayback.started)/1000);
    }
    function stopRecordedLaugh(){
      const last=laughVoice;laughVoice=null;if(!last)return;
      try{last.source.stop();last.source.disconnect();last.level.disconnect();}catch(_){}
    }
    function freezeRecordedLaugh(){
      if(laughPlayback&&!laughPlayback.frozen){laughPlayback.offset=laughPosition();laughPlayback.frozen=true;}
      stopRecordedLaugh();
    }
    function thawRecordedLaugh(){
      if(laughPlayback?.frozen){laughPlayback.started=performance.now()-laughPlayback.offset*1000;laughPlayback.frozen=false;}
    }
    function playRecordedLaugh(){
      const request=laughPlayback;
      if(!request||request.frozen||laughVoice||!laughBuffer||!canPlay())return;
      const offset=laughPosition(),duration=Math.min(request.duration,laughBuffer.duration),remaining=duration-offset;
      if(remaining<=.025){laughPlayback=null;return;}
      const at=context.currentTime+Math.max(0,(request.started-performance.now())/1000);
      const source=context.createBufferSource(),level=context.createGain();
      const gain=request.quiet?.25:.76,attack=Math.min(request.quiet?.06:.009,remaining*.3);
      const release=Math.min(request.quiet?.42:.13,remaining*.5);
      source.buffer=laughBuffer;
      level.gain.setValueAtTime(0,at);level.gain.linearRampToValueAtTime(gain,at+attack);
      level.gain.setValueAtTime(gain,at+Math.max(attack,remaining-release));
      level.gain.linearRampToValueAtTime(0,at+remaining);
      // This is the recorded human performance itself; no synthesized laughing
      // voices, oscillator doubles, or artificial syllables are layered over it.
      source.connect(level).connect(master);
      const record={source,level};laughVoice=record;
      source.onended=()=>{
        if(laughVoice===record){laughVoice=null;if(laughPlayback===request)laughPlayback=null;}
        try{source.disconnect();level.disconnect();}catch(_){}
      };
      try{source.start(at,offset,remaining);}catch(_){stopRecordedLaugh();}
    }
    function recordedLaugh(at,quiet=false){
      stopRecordedLaugh();laughCues++;
      const request={started:performance.now()+Math.max(0,at-context.currentTime)*1000,offset:0,frozen:false,quiet,duration:quiet?2.7:3.6};
      laughPlayback=request;
      if(laughBuffer)playRecordedLaugh();
      else prepareRecordedLaugh().then(ok=>{
        if(laughPlayback!==request)return;
        if(ok)playRecordedLaugh();else laughPlayback=null;
      });
      // If the local file cannot load, impact/foley still complete the passage.
      // Do not substitute the rejected synthetic laugh or play a late catch-up.
    }
    function mediaVisibility(){
      if(document.hidden){freezeRecordedLaugh();stopClownTrack();}
      else if(!paused){thawRecordedLaugh();playRecordedLaugh();}
    }
    function clock() {
      if (!canPlay() || mood === 'off') { stopClock(); return; }
      const seconds = 60 / (mood === 'eye' ? 78 : mood === 'clown' ? 72 : mood === 'victory' ? 61 : 64);
      while (nextBeat < context.currentTime + .45) {
        if (nextBeat < context.currentTime) nextBeat = context.currentTime + .025;
        compose(nextBeat, beat++, seconds); nextBeat += seconds;
      }
      timer = window.setTimeout(clock, 170);
    }
    function stopClock() { if (timer) { clearTimeout(timer); timer = 0; } scorePlaying = false; }
    function stopVoices(musicOnly = false) {
      if (!context) return;
      const at = context.currentTime;
      for (const record of [...voices]) {
        if (musicOnly && !record.isMusic) continue;
        try {
          record.envelope.gain.cancelScheduledValues(at);
          record.envelope.gain.setTargetAtTime(.00001, at, .009);
          record.source.stop(at + .045);
        } catch {}
      }
    }
    function startMusic() {
      if (!canPlay() || mood === 'off' || timer || scorePlaying) return;
      musicBus.gain.cancelScheduledValues(context.currentTime);
      musicBus.gain.setTargetAtTime(.7, context.currentTime, .14);
      wet.gain.setTargetAtTime(.20, context.currentTime, .14);
      scorePlaying = true; beat = 0; nextBeat = context.currentTime + .045; clock();
    }
    function setMood(value) {
      if (disposed) return;
      const next = ['selection','eye','clown','haunted','victory','off'].includes(value) ? value : 'off';
      if (mood === next) { startMusic(); return; }
      mood = next;
      stopClock(); stopVoices(true);
      // Disconnecting the music send immediately also cuts its reverberant tail.
      if (musicBus && next === 'off') {
        musicBus.gain.cancelScheduledValues(context.currentTime);
        musicBus.gain.setTargetAtTime(0, context.currentTime, .008);
        wet.gain.setTargetAtTime(0, context.currentTime, .008);
      }
      startMusic();
    }
    async function setEnabled(value) {
      if (disposed) return false;
      enabled = Boolean(value);
      const ticket = ++generation;
      clearTimeout(stopTimer);
      if (!enabled) {
        stopClock();stopVoices();stopClownTrack();stopRecordedLaugh();
        if (context) {
          master.gain.setTargetAtTime(0, context.currentTime, .018);
          stopTimer = window.setTimeout(() => { if (!enabled && !disposed) context?.suspend().catch(() => {}); }, 90);
        }
        return false;
      }
      if (disposed || paused || document.hidden || !create()) return false;
      try {
        await context.resume();
        if (disposed || ticket !== generation || !enabled || paused || document.hidden) return false;
        master.gain.setTargetAtTime(volume * .67, context.currentTime, .08);
        startMusic();if(clownData&&!clownBuffer)decodeClownTrack();
        prepareRecordedLaugh().then(ok=>{if(ok)playRecordedLaugh();});
        return context.state === 'running';
      } catch { return false; }
    }
    function setVolume(value) {
      volume = clamp(Number.isFinite(value) ? value : .7);
      if (context && !disposed) master.gain.setTargetAtTime(enabled && !paused ? volume * .67 : 0, context.currentTime, .035);
    }
    function cue(kind) {
      if (!canPlay()) return;
      const at = context.currentTime + .012;
      if (kind === 'select') {
        oscillator(at, 111, .77, .23, {end:37, attack:.006});
        piano(at + .045, 50, .09, -.15, 2.1, false);
        air(at, .54, .12, 1600, 130, {attack:.02, type:'lowpass'});
      } else if (kind === 'peel') {
        // A tacky stretch with irregular small releases, rather than a blade swipe.
        air(at, .78, .13, 460, 1470, {attack:.11, release:.32, q:2.2, pan:-.23});
        oscillator(at + .035, 156, .66, .037, {end:311, type:'sawtooth', filter:970, attack:.12, pan:.18});
        for (let i = 0; i < 7; i++) {
          const delay = .09 + i * .091 + (i % 2) * .018;
          air(at + delay, .07 + (i % 3) * .017, .045 + i * .0035, 800 + i * 210, 420, {attack:.003, q:2.8, pan:-.32 + i * .10});
        }
        air(at + .69, .16, .12, 1950, 580, {attack:.004, q:1.4, pan:.32});
      } else if (kind === 'groan') {
        characterVoice(at, .86, .40, {frequency:126, end:61, vowel:'uh', rasp:.24, attack:.10, pan:-.12});
        characterVoice(at + .12, .62, .095, {frequency:66, end:46, vowel:'ah', rasp:.1, attack:.12, pan:.15});
        air(at + .05, .72, .035, 640, 200, {attack:.08, q:1.3});
      } else if (kind === 'clownLaugh') {
        laughter(at, .40, false, -.22);
        characterVoice(at + 1.2, .56, .12, {frequency:108, end:64, vowel:'uh', rasp:.16, pan:.18});
      } else if (kind === 'clownRetreat') {
        characterVoice(at, .72, .15, {frequency:99, end:42, vowel:'uh', rasp:.19, pan:-.44, attack:.05});
        air(at, .92, .075, 1510, 130, {attack:.05, q:.7, pan:.44});
        oscillator(at, 52, .94, .08, {end:24, attack:.09});
      } else if (kind === 'clownLunge') {
        air(at,.29,.26,350,2900,{attack:.018,release:.12,q:1.0});
        oscillator(at,168,.30,.19,{end:45,attack:.006});
      } else if(kind==='evilLaugh'||kind==='quietLaugh'){
        recordedLaugh(at,kind==='quietLaugh');
      } else if(kind==='glassImpact'){
        oscillator(at,137,.38,.32,{end:33,attack:.002});
        air(at,.12,.27,4900,1100,{attack:.001,type:'highpass'});
        air(at+.012,.39,.19,2200,240,{attack:.003,type:'lowpass'});
        [1567,2369,3187,4231].forEach((hz,i)=>oscillator(at+i*.006,hz,.35+i*.035,.024,{end:hz*.67,type:'triangle',attack:.001,pan:(i%2?.28:-.28)}));
        for(let i=0;i<8;i++)air(at+.03+i*.034,.045,.045,4600-i*230,900,{attack:.001,q:3.1,pan:Math.sin(i*2.7)*.7});
      } else if(kind==='glassFall'){
        air(at,.92,.13,1150,125,{attack:.025,type:'lowpass'});
        for(let i=0;i<31;i++){
          const delay=.035+i*.055+(i%3)*.016,pan=Math.sin(i*2.38)*.86;
          air(at+delay,.07+(i%4)*.025,.075*Math.exp(-i*.023),5100-i*81,980,{attack:.001,q:2.9,pan});
          oscillator(at+delay+.006,1300+(i*383)%3100,.18+(i%3)*.06,.010+(i%4)*.002,{end:640+(i*97)%1500,type:'triangle',attack:.001,pan});
          if(i%7===0)air(at+delay,.16,.065,320,78,{attack:.003,type:'lowpass',pan});
        }
      } else if (kind === 'slash') {
        air(at, .27, .20, 320, 4200, {attack:.10, q:.6, pan:-.66});
        air(at + .12, .23, .16, 6200, 1400, {attack:.003, q:.9, pan:.66});
        oscillator(at + .16, 1250, .30, .024, {end:630, attack:.002, type:'triangle', pan:.3});
      } else if (kind === 'confirm') {
        heartbeat(at, .21, false);
        oscillator(at, 123, .66, .05, {end:48, attack:.006, type:'triangle'});
        air(at, .42, .15, 520, 80, {attack:.004, type:'lowpass'});
      } else if (kind === 'shatter') {
        oscillator(at, 117, .67, .30, {end:28, attack:.003});
        air(at, .28, .34, 6500, 590, {attack:.002, type:'highpass'});
        air(at + .018, .77, .21, 1900, 120, {attack:.006, type:'lowpass'});
        for (let i = 0; i < 13; i++) {
          const delay = .04 + i * .038, pan = Math.sin(i * 2.4) * .8;
          air(at + delay, .075 + i % 3 * .024, .065 * Math.exp(-i * .06), 4800 - i * 120, 640, {attack:.002, q:2, pan});
          oscillator(at + delay, 1800 + i * 197, .13, .008, {end:820 + i * 41, attack:.002, type:'triangle', pan});
        }
      } else if (kind === 'split') {
        air(at, .82, .22, 2400, 80, {attack:.025, type:'lowpass'});
        oscillator(at, 84, 1.15, .22, {end:26, attack:.007});
        air(at + .12, .45, .11, 4800, 280, {attack:.005, q:1.2, pan:.65});
      } else if (kind === 'correct') {
        piano(at, 62, .065, -.12, .7, false);
        piano(at + .08, 69, .045, .12, .8, false);
        air(at, .09, .11, 1600, 250, {attack:.002, q:2.1});
      } else if (kind === 'wrong') {
        oscillator(at, 104, .32, .13, {end:49, type:'triangle', filter:570, attack:.004});
        oscillator(at + .014, 110, .29, .065, {end:51, type:'sine', attack:.006});
        air(at, .19, .10, 760, 150, {attack:.003, type:'lowpass'});
      } else if (kind === 'unlock') {
        air(at, .11, .13, 4200, 800, {attack:.002, q:2.4});
        oscillator(at + .02, 240, .34, .075, {end:79, type:'triangle', attack:.002});
        [50,57,62,69].forEach((note, i) => piano(at + .09 + i * .13, note, .062, (i - 1.5) * .2, 1.9, false));
      } else if (kind === 'blink') {
        air(at, .18, .018, 250, 80, {attack:.03, type:'lowpass'});
      }
    }
    function suspend() {
      if (disposed) return;
      freezeRecordedLaugh();paused=true;generation++;stopClock();stopVoices();stopClownTrack();
      if (context) { master.gain.setValueAtTime(0, context.currentTime); context.suspend().catch(() => {}); }
    }
    async function resume() {
      if (disposed) return false;
      paused = false;thawRecordedLaugh();
      if (!enabled || !context || document.hidden) return false;
      const ticket = ++generation;
      try {
        await context.resume();
        if (disposed || ticket !== generation || !enabled || paused || document.hidden) return false;
        master.gain.setTargetAtTime(volume * .67, context.currentTime, .08); startMusic();playRecordedLaugh();return true;
      } catch { return false; }
    }
    function destroy() {
      if (disposed) return;
      disposed=true;enabled=false;paused=true;mood='off';generation++;clearTimeout(stopTimer);stopClock();stopVoices();stopClownTrack();stopRecordedLaugh();clownAbort.abort();clownData=clownBuffer=laughData=laughBuffer=laughPlayback=null;
      for (const record of [...voices]) {
        try { record.source.stop(); record.source.disconnect(); } catch {}
        for (const node of record.nodes) { try { node.disconnect(); } catch {} }
      }
      voices.clear();
      window.removeEventListener('pagehide', suspend);
      document.removeEventListener('visibilitychange',mediaVisibility);
      context?.close().catch(() => {});
    }
    window.addEventListener('pagehide', suspend);
    document.addEventListener('visibilitychange',mediaVisibility);
    return {setEnabled,setMood,setVolume,cue,suspend,resume,destroy,prepareClownTrack,syncClownTrack,prepareRecordedLaugh,
      state:()=>({enabled,mood,paused,disposed,playing:(scorePlaying||!!clownVoice||!!laughVoice)&&canPlay(),contextState:context?.state||'uninitialized',voices:voices.size+(clownVoice?1:0)+(laughVoice?1:0),volume,
        laughReady:!!laughBuffer,laughFailed,laughPlaying:!!laughVoice&&canPlay(),laughPosition:laughPlayback?Math.min(laughPlayback.duration,laughPosition()):null,laughDuration:laughBuffer?.duration||0,laughCues,
        originalReady:!!clownBuffer,originalFailed:clownFailed,originalPlaying:!!clownVoice&&canPlay(),originalPosition:clownVoice?clownVoice.offset+context.currentTime-clownVoice.started:clownPosition,
        originalDuration:clownBuffer?.duration||0})};
  };
})();
