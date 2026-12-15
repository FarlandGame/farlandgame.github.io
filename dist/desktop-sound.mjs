// This score shares the intro's clock and AudioContext. No media downloads.
export function makeScore(context, enabled, reduced) {
  let audio, bus, noise, lastError = -1;
  const playing = new Set();
  function connect() {
    if (!enabled || document.hidden) return false;
    const a = context?.();
    if (!a?.createBiquadFilter || a.state === 'closed') return false;
    if (bus) return true;
    audio = a;
    bus = a.createGain();
    bus.gain.value = .30;
    bus.connect(a.destination);
    if (!noise) {
      noise = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0; i<samples.length; ++i) samples[i] = Math.random()*2-1;
    }
    return true;
  }
  // One-shot envelopes. The pitch ramp also controls the noise filter.
  function voice(start, end, len, amp, offset=0, type='sine', attack=.006, pan=0) {
    const fromNoise = type === 'noise';
    const source = fromNoise ? audio.createBufferSource() : audio.createOscillator();
    const track = audio.createGain(), at = audio.currentTime + .008 + offset;
    let filter;
    if (fromNoise) {
      source.buffer = noise;
      source.loop = true;
      filter = audio.createBiquadFilter();
      filter.type = 'bandpass'; filter.Q.value = 1.3;
      source.connect(filter);
    } else source.type = type;
    const pitch = (filter || source).frequency;
    pitch.setValueAtTime(start, at);
    pitch.exponentialRampToValueAtTime(end, at + len);
    track.gain.setValueAtTime(.00001, at);
    track.gain.linearRampToValueAtTime(amp, at + attack);
    track.gain.exponentialRampToValueAtTime(.00001, at + len);
    (filter || source).connect(track);
    const channel = pan && audio.createStereoPanner?.();
    if (channel) {
      channel.pan.value = pan;
      track.connect(channel); channel.connect(bus);
    } else track.connect(bus);
    source.onended = () => {
      playing.delete(source); source.disconnect(); filter?.disconnect(); track.disconnect();
      if (channel) channel.disconnect();
    };
    playing.add(source); source.start(at); source.stop(at+len+.01);
  }
  function bell(f, delay, amp, pan=0) {
    voice(f, f*.998, 2.15, amp, delay, 'sine', .016, pan);
    voice(f*2.008, f*2, .83, amp*.33, delay, 'sine', .01, pan);
    voice(f*.998, f*1.002, 2.64, amp*.32, delay+.15, 'sine', .18, -pan);
  }
  function play(name, value) {
    if (!connect()) return;
    switch (name) {
      case 'start':
        [392,587.33,739.99,880].forEach((n,i)=>bell(n,i*.125,.108,i*.23-.4));
        break;
      case 'click':
        voice(1550,730,.055,.15,0,'noise');
        voice(520,310,.055,.048,.023,'triangle');
        break;
      case 'beep': voice(...value); break;
      case 'letter':
        bell([392,440,493.88,587.33,659.26,783.99][value-1],0,.089,.14*(value-3));
        break;
      case 'wrong': voice(274,192,.28,.101,0,'triangle'); break;
      case 'bloom':
        voice(890,211,.58,.12,0,'noise',.26);
        voice(46,73,5.5,.12,.3,'sine',.9);
        [293.66,440,554.37,659.26,587.33,440,880,1108.73,987.77,659.26,880,1174.66,1318.51,1760]
          .forEach((n,i)=>bell(n,.35+[0,.43,1.1,1.36,1.98,2.48,2.98,3.45,4.2,4.75,5.18,5.65,6.08,6.63][i],.105-i*.003,.48*Math.sin(i*3.92)));
        [146.83,220,293.66].forEach((n,i)=>voice(n,n,4.4,.065,3+i*.31,'triangle',.95));
        break;
      case 'fault':
        voice(4200,220,.29,.24,0,'noise');
        voice(131,26,.82,.27);
        voice(48,40,5.4,.124,0,'triangle',.79);
        break;
      case 'error':
        if (audio.currentTime - lastError < .32) break;
        lastError = audio.currentTime;
        voice(698,698,.33,.14,0,'triangle');
        voice(523,511,.42,.136,.143,'triangle');
        voice(261,239,.5,.09,.143);
        break;
      case 'peel':
        voice(41,87,5.99,.2,0,'triangle',4.59);
        voice(81,36,6.11,.155,0,'sine',3.8);
        voice(500,2250,5.73,.1,.01,'noise',4.15,.55);
        for (let i=0;i<61;i++) {
          const t = i*.087+Math.sin(i*52)*.031;
          voice(340+i*25,182,.1+.07*Math.sin(i),.11+.048*Math.cos(i*23),t,'noise',.005,.92-i*.016);
        }
        break;
      case 'eyes':
        voice(146,40,.92,.28);
        voice(480,150,1.4,.19,0,'noise',.12);
        voice(778,1213,2.39,.024,0,'sine',1.9);
        break;
      case 'break':
        voice(165,32,1.47,.41);
        voice(1900,220,.79,reduced?.08:.37,0,'noise');
        if (reduced) break;
        // Three detuned, falling voices, coupled to the hand hitting the glass.
        for (let i=0; i<3; ++i) {
          voice(250+i*11,40+i*9,1.42,.101,i*.045,'sawtooth',.035,.37*(i-1));
          voice(1620+i*235,350,.83,.22,i*.068,'noise',.074,.56*(1-i));
          voice(655+i*19,118,1.06,.052,i*.16,'triangle',.018,.2*(1-i));
        }
        voice(108,31,.91,.28,.42);
    }
  }
  function setSound(on) {
    enabled = on;
    if (!on && bus) {
      const t = audio.currentTime;
      bus.gain.setTargetAtTime(0,t,.005);
      for (const src of playing) src.stop(t+.035);
      playing.clear(); bus = null;
    }
  }
  return {play, setSound, destroy(){setSound(false); noise=null}};
}
