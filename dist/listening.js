(function listeningRoom(){
 const tracks=[
  {name:'雨よ来い',original:'ja',english:'Come, Rain',file:'rain',slug:'come-rain',duration:115},
  {name:'چرخ زمان بازمی‌گردد',original:'fa',english:'Time’s Wheel Turns Back',file:'time',slug:'times-wheel-turns-back',duration:94}
 ];
 const captions={
  es:['Sala de música','Creé dos canciones en japonés y persa. Desarrollé las ideas con Claude, escribí las letras con ChatGPT, produje la música con Suno y trabajé las portadas en Photoshop.','Japonés','Persa','Reproducir','Pausar','Posición de reproducción','Notas de la canción','No se pudo reproducir el archivo.','Escuchar en el archivo'],
  ko:['음악 감상실','일본어와 페르시아어로 한 곡씩 만들었습니다. Claude로 아이디어를 다듬고 ChatGPT로 가사를 썼습니다. Suno로 음악을 만들고 Photoshop으로 표지를 작업했습니다.','일본어','페르시아어','재생','일시 정지','재생 위치','곡 제작 이야기','오디오를 재생할 수 없습니다.','아카이브에서 듣기'],
  zh:['音乐室','这两首歌分别用日语和波斯语演唱。我用 Claude 构思，和 ChatGPT 一起写歌词，用 Suno 制作音乐，再用 Photoshop 设计封面。','日语','波斯语','播放','暂停','播放进度','创作手记','无法播放音频。','前往作品库收听'],
  fa:['میز موسیقی','دو قطعهٔ ژاپنی و فارسی که با کمک هوش مصنوعی ساختم. ایده را با Claude پروراندم، متن را با ChatGPT نوشتم، موسیقی را با Suno ساختم و روی جلدها در فتوشاپ کار کردم.','ژاپنی','فارسی','پخش','مکث','زمان پخش','داستان ساخت آهنگ','پخش فایل ممکن نشد.','پخش در آرشیو'],
  en:['Listening room','Two songs I made with AI tools, in Japanese and Persian. I developed the ideas with Claude, wrote lyrics with ChatGPT, produced the music with Suno, and worked on the covers in Photoshop.','Japanese','Persian','Play','Pause','Playback position','Track notes','The audio could not be played.','Listen in the archive'],
  ja:['リスニングルーム','日本語とペルシャ語で作った2曲です。Claudeで構想を練り、ChatGPTと歌詞を書き、Sunoで音楽を制作しました。ジャケットの仕上げにはPhotoshopを使いました。','日本語','ペルシャ語','再生','一時停止','再生位置','制作ノート','音声を再生できませんでした。','アーカイブで聴く'],
  ru:['Музыкальная гостиная','Две мои песни на японском и персидском. Я развивал идеи с Claude, писал тексты с ChatGPT, создавал музыку в Suno и оформлял обложки в Photoshop.','Японский','Персидский','Слушать','Пауза','Позиция воспроизведения','Как создавалась песня','Не удалось воспроизвести запись.','Открыть архив']
 };
 function stamp(seconds){const n=Math.floor(seconds||0);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`}
 let previous;
 window.mountListening=(host,lang,restore)=>{
   previous?.abort();const lifecycle=new AbortController();previous=lifecycle;
   const c=captions[lang]||captions.en, edition=window.FarlandWall.pageLocale(lang);let active=0;
   host.innerHTML=`<div class="record-copy"><h2>${c[0]}</h2><p>${c[1]}</p><div class="track-list">${tracks.map((track,i)=>`<button type="button" data-track="${i}" aria-pressed="${!i}"><img src="assets/listen-${track.file}.webp" alt="" loading="lazy"><span><b lang="${track.original}" dir="auto">${track.name}</b><small>${c[i+2]} <i>·</i> ${stamp(track.duration)}</small></span><span class="track-indicator" aria-hidden="true">♪</span></button>`).join('')}</div></div>
   <div class="deck"><div class="record-display" aria-hidden="true"><div class="vinyl"><img class="disc-label" src="assets/listen-rain.webp" alt="" loading="lazy"></div><img class="record-sleeve" src="assets/listen-rain.webp" alt="" loading="lazy"></div>
   <div class="deck-info"><h3 lang="en" dir="ltr"></h3><a class="track-source"></a></div>
   <div class="deck-controls"><button class="deck-play" type="button"><span aria-hidden="true"></span></button><time class="track-position" dir="ltr">0:00</time><input class="track-progress" type="range" min="0" max="115" step="0.1" value="0" dir="ltr" aria-label="${c[6]}"><time class="track-total" dir="ltr">1:55</time></div><audio preload="none"></audio><p class="music-error" role="status" hidden>${c[8]} <a href="https://farlandgame.github.io/Music-Portfolio/?lang=${edition}">${c[9]}</a></p></div>`;
   const q=selector=>host.querySelector(selector), audio=q('audio'), play=q('.deck-play'), progress=q('.track-progress');
   function updateClock(){const track=tracks[active];const duration=Number.isFinite(audio.duration)?audio.duration:track.duration;progress.max=duration;progress.value=audio.currentTime;progress.style.setProperty('--played',(100*audio.currentTime/duration)+'%');q('.track-total').textContent=stamp(duration);q('.track-position').textContent=stamp(audio.currentTime);progress.setAttribute('aria-valuetext',`${stamp(audio.currentTime)} / ${stamp(duration)}`)}
   function updatePlay(){const playing=!audio.paused&&!audio.ended;host.classList.toggle('on-air',playing);play.setAttribute('aria-label',`${playing?c[5]:c[4]} · ${tracks[active].english}`);play.title=playing?c[5]:c[4]}
   function start(){audio.play().catch(err=>{if(err.name!=='AbortError')q('.music-error').hidden=false;updatePlay()})}
   function pick(i,resume=false){const track=tracks[i];active=i;audio.dataset.track=String(i);audio.src=`assets/listen-${track.file}.mp3`;q('.record-sleeve').src=q('.disc-label').src=`assets/listen-${track.file}.webp`;q('.deck-info h3').textContent=track.english;q('.track-source').href=`https://github.com/FarlandGame/Music-Portfolio/blob/main/tracks/${track.slug}.${edition}.md`;q('.track-source').textContent=c[7];q('.music-error').hidden=true;
    host.querySelectorAll('[data-track]').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)));updateClock();updatePlay();if(resume)start()}
   play.addEventListener('click',()=>audio.paused?start():audio.pause());
   host.querySelectorAll('[data-track]').forEach((button,i)=>button.addEventListener('click',()=>{if(i!==active)pick(i,true);else if(audio.paused)start();else audio.pause()}));
   progress.addEventListener('input',()=>{const requested=Number(progress.value);if(audio.readyState){audio.currentTime=requested;updateClock()}else{audio.addEventListener('loadedmetadata',()=>{audio.currentTime=Math.min(audio.duration,requested);updateClock()},{once:true});audio.load()}});
   for(const ev of ['play','pause','ended'])audio.addEventListener(ev,updatePlay);
   audio.addEventListener('timeupdate',updateClock);audio.addEventListener('loadedmetadata',updateClock);
   // A visitor can move between the screening room, the album, and the journal without mixing their audio.
   document.addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement)document.querySelectorAll('audio,video').forEach(other=>{if(other!==e.target&&!other.paused)other.pause()})},{capture:true,signal:lifecycle.signal});
   pick(restore?.index===1?1:0);
   if(restore?.time>0 || restore?.playing){
    audio.addEventListener('loadedmetadata',()=>{audio.currentTime=Math.min(restore.time||0,audio.duration);updateClock();if(restore.playing)start()},{once:true});audio.load();
   }
 };
})();
