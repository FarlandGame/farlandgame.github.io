export const flowerDuration=17.553991;
export function makeMusic(context,enabled){
  const cache=new Map(),abort=new AbortController(),opts={signal:abort.signal};
  let wanted='',source=null,volume=null,player=null,dead=false,elapsed=0,started=0,wait=0,epoch=0;
  const lengths={heart:18.942708,peel:11.924042,flower:flowerDuration};
  const url=(key,ext)=>new URL('assets/violet/'+key+'.'+ext+(key==='heart'||key==='peel'?'?v=20':'?v=19'),document.baseURI).href;
  // Stream three minutes of stereo without decoding the entire track to RAM.
  let garden=null,generation=0;
  function warmSong(){
    if(garden||!enabled||dead)return;
    const a=garden=new Audio();
    a.preload='auto';a.loop=true;a.volume=.52;
    const preferAAC=!!a.canPlayType?.('audio/mp4; codecs="mp4a.40.2"');
    const formats=preferAAC?['m4a','ogg']:['ogg','m4a'];
    a.addEventListener('error',()=>{
      if(dead||garden!==a||!formats.length)return;
      a.src=url('keyhole-instrumental',formats.shift());playSong();
    },opts);
    a.src=url('keyhole-instrumental',formats.shift());
  }
  function playSong(){
    if(dead||wanted!=='meadow'||!enabled||document.hidden)return;
    warmSong();
    if(garden.paused)garden.play().catch(()=>{});
  }
  function prime(){
    if(dead||wanted==='meadow'||!enabled||document.hidden)return;
    warmSong();const a=garden,token=++generation;
    a.muted=true;
    a.play().then(()=>{
      if(dead||generation!==token||garden!==a)return;
      a.pause();a.currentTime=0;a.muted=false
    }).catch(()=>{if(generation===token)a.muted=false})
  }
  const loop=()=>wanted==='meadow';
  const amount=()=>.57;
  function warm(key){
    if(key==='meadow')return warmSong();
    if(dead||!enabled||cache.has(key))return;
    const ac=context?.();
    const entry={pending:true,buffer:null};cache.set(key,entry);
    async function decode(){
      if(ac?.decodeAudioData&&typeof fetch==='function'){
        for(const ext of ['m4a','mp3']){
          try{
            const response=await fetch(url(key,ext),opts);
            if(!response.ok)continue;
            const buffer=await ac.decodeAudioData(await response.arrayBuffer());
            if(buffer?.duration>0){entry.buffer=buffer;break}
          }catch{if(dead)return}
        }
      }
      entry.pending=false;
      if(wanted===key)start();
    }
    decode();
  }
  function fallback(){
    if(player||!wanted||!enabled||dead)return;
    const token=epoch,media=player=new Audio();
    let ext=media.canPlayType?.('audio/mp4; codecs="mp4a.40.2"')?'m4a':'mp3';
    const valid=()=>!dead&&token===epoch&&player===media;
    media.loop=false;media.preload='auto';media.volume=amount();
    media.addEventListener('loadedmetadata',()=>{
      if(valid()&&media.duration>0)media.currentTime=Math.min(media.duration,elapsed);
    },opts);
    media.addEventListener('error',()=>{
      if(!valid()||ext==='mp3')return;
      ext='mp3';media.src=url(wanted,ext);
      if(!document.hidden)media.play().catch(()=>{});
    },opts);
    media.src=url(wanted,ext);
    if(!document.hidden)media.play().catch(()=>{});
  }
  function start(){
    if(loop())return playSong();
    if(!wanted||!enabled||source||player||dead||document.hidden)return;
    if(elapsed>=lengths[wanted])return;
    const entry=cache.get(wanted);
    if(entry?.pending&&wait<1.2)return;
    const a=context?.(),buffer=entry?.buffer;
    if(!buffer||!a||a.state==='closed'){fallback();return}
    const src=a.createBufferSource(),g=a.createGain();
    src.buffer=buffer;src.loop=false;g.gain.value=amount();src.connect(g);g.connect(a.destination);
    started=a.currentTime-elapsed;volume=g;source=src;
    src.onended=()=>{src.disconnect();g.disconnect()};
    src.start(a.currentTime,Math.min(elapsed,buffer.duration));
  }
  function stopOutput(){
    epoch++;generation++;
    if(garden){garden.pause();garden.muted=false}
    if(player){const el=player;player=null;el.pause();el.removeAttribute('src');el.load()}
    if(source){
      const at=source.context.currentTime;
      volume.gain.setTargetAtTime(0,at,.018);
      try{source.stop(at+.085)}catch{}
      source=volume=null;
    }
  }
  function resume(){
    if(!wanted||document.hidden||!enabled||dead)return;
    context?.();
    if(player&&player.paused&&!player.ended)player.play().catch(()=>{});
    else start();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){player?.pause();garden?.pause()}else resume()},opts);
  for(const k of ['pointerdown','keydown'])window.addEventListener(k,resume,opts);
  function play(name){
    stopOutput();elapsed=wait=0;wanted=name;
    if(loop()&&garden)garden.currentTime=0;
    if(name&&enabled){warm(name);start()}
  }
  return {
    warm,play,prime,
    playing:()=>!!(source&&source.context.state==='running'||player&&!player.paused&&player.readyState>=2),
    tick(dt){
      if(!wanted||dead)return elapsed;
      if(loop())return garden?.currentTime||0;
      wait+=dt;
      if(enabled&&!source&&!player)start();
      // Give a cold connection a short head start. Never block a silent playthrough.
      if(enabled&&!source&&!player&&wait<1.2)return elapsed;
      let next=elapsed+dt;
      if(enabled){
        const pos=source&&source.context.state==='running'?source.context.currentTime-started:
          player&&!player.paused&&player.readyState>=2?player.currentTime:null;
        if(pos!==null&&pos>elapsed+.00005)next=Math.min(next+.4,pos);
        if(player?.ended)next=Math.max(next,lengths[wanted]);
      }
      elapsed=Math.max(elapsed,next);
      return elapsed;
    },
    setSound(on){
      enabled=on;
      if(!on)stopOutput();
      else if(wanted){warm(wanted);resume()}
    },
    destroy(){dead=true;abort.abort();stopOutput();cache.clear();
      if(garden){garden.removeAttribute('src');garden.load();garden=null}}
  };
}
