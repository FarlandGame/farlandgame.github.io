// Previously published photographs and complete film viewing copies. Full frames and original credits are available in the viewer.
(function gallery() {
  'use strict';
  const l=(fa,en,ja,ru)=>({fa,en,ja,ru});
  const strings={
    title:l('آلبوم بردیا','Bardiya’s album','バルディヤのアルバム','Альбом Бардии'),
    intro:l('از عینک آفتابی دوران کودکی‌ام تا فیلمی که دو هفته برایش وقت گذاشتم. هر قاب را باز کن تا خاطره‌اش را بخوانی.','From the sunglasses I wore as a toddler to a film I spent two weeks making. Open a frame for the story behind it.','幼い頃のサングラスから、2週間かけた短編まで。写真を開くと、そのときの思い出が読めます。','От тёмных очков из детства до фильма, на который ушли две недели. Откройте кадр, чтобы прочитать его историю.'),
    all:l('همهٔ قاب‌ها','All frames','すべて','Все кадры'), childhood:l('کودکی','Childhood','子どもの頃','Детство'), portraits:l('پرتره‌ها','Portraits','ポートレート','Портреты'), milestones:l('خاطره‌ها','Memories','思い出','Воспоминания'), films:l('فیلم‌ها','Films','映像','Фильмы'),
    archive:l('آلبوم کامل','Full archive','全アーカイブ','Весь архив'), story:l('خاطره در آرشیو','Original memory','元の記録','Запись в архиве'),
    choose:l('فیلتر آلبوم','Filter album','アルバムを絞り込む','Фильтр альбома'), prev:l('قاب قبلی','Previous frame','前の作品','Предыдущий кадр'), next:l('قاب بعدی','Next frame','次の作品','Следующий кадр'),close:l('بستن نمایشگر','Close viewer','閉じる','Закрыть'), photo:l('عکس','Photo','写真','Фото'),film:l('فیلم کامل','Complete film','短編全編','Фильм целиком'),
    view:l('دیدن عکس','Open photo','写真を見る','Открыть фото'),play:l('تماشای فیلم','Watch film','映像を見る','Смотреть видео'),frameCount:l('قاب','frames','点','кадров'),
    compare:l('مقایسه با ترمیم هوش مصنوعی','Compare AI restoration','AI修復版と比較','Сравнить с ИИ-реставрацией'),
    original:l('عکس اصلی آلبوم','Original album photo','アルバムの原本','Фото из альбома'),
    restored:l('ترمیم با هوش مصنوعی','AI restoration','AI修復版','ИИ-реставрация'),
    divide:l('میزان نمایش ترمیم','Amount of restoration shown','AI修復版の表示範囲','Видимая доля ИИ-реставрации'),
    sides:l('سمت چپ، ترمیم هوش مصنوعی است. سمت راست، عکس اصلی آلبوم است.','The AI restoration is on the left. The original album photo is on the right.','左がAI修復版、右がアルバムの原本です。','Слева — ИИ-реставрация, справа — оригинал из альбома.'),
  };
  const entries=[
    {
      id:'061', asset:'child-sunglasses', type:'childhood', visual:'shades', compareRatio:1046/1280,
      title:l('عینک آفتابی، از همان اول','Sunglasses from the start','サングラスは小さい頃から','Очки с самого детства'),
      body:l('حدود یک یا دو سال داشتم. سال‌ها بعد، گوشی را برداشتم و از همین عکسِ آلبوم عکس گرفتم. بازتاب نور روی این نسخه از همان موقع مانده.','I was about one or two. Years later I took this picture of the album print with my phone. The reflection is from that second photograph.','1歳から2歳くらいの僕です。ずっと後になって、アルバムの写真をスマートフォンで撮り直しました。光の反射もそのときのものです。','Мне здесь год или два. Много лет спустя я переснял альбомную фотографию на телефон. От этого снимка и остался блик.'),
    },
    {
      id:'video-12', asset:'cinema', type:'films', visual:'cinema', duration:'0:26',
      title:l('برداشت من از بتر کال سال','My take on Better Call Saul','僕なりの『ベター・コール・ソウル』','Моя версия «Лучше звоните Солу»'),
      body:l('یک صحنه از «بتر کال سال» الهام‌بخش این خودنگارهٔ سینمایی شد. دوربین و بودجه‌ای که در ذهنم بود نداشتم. با فتوشاپ و چند ابزار ویدیویی هوش مصنوعی، حدود دو هفته روی این ۲۶ ثانیه کار کردم.','A scene from Better Call Saul inspired this cinematic self-portrait. I didn’t have the camera or budget I had imagined, so I spent about two weeks making these 26 seconds with Photoshop and several AI video tools.','『ベター・コール・ソウル』のワンシーンに触発されて作った、自分を主人公にした映像です。思い描いた撮影をする機材も予算もなく、Photoshopと複数のAI動画ツールを使い、この26秒に約2週間をかけました。','Сцена из сериала «Лучше звоните Солу» вдохновила меня на этот киноавтопортрет. Камеры и бюджета для задуманной съёмки не было. На эти 26 секунд в Photoshop и нескольких ИИ-инструментах для видео ушло около двух недель.'),
    },
    {
      id:'025', asset:'dad-shirt', type:'childhood', visual:'stripe', compareRatio:1027/2048,
      title:l('پیراهن بابا','In my dad’s shirt','父のシャツを着て','В папиной рубашке'),
      body:l('نزدیک دو سالگی‌ام بود. آن پیراهن راه‌راهِ بزرگ مال پدرم بود و من از پوشیدنش خوشم می‌آمد. این قاب را بعدها خودم با گوشی از آلبوم خانوادگی برداشتم.','I was nearly two. The oversized striped shirt was my dad’s, and I loved putting it on. Later I used my phone to photograph this print in the family album.','もうすぐ2歳になる頃。ぶかぶかのストライプのシャツは父のもので、着るのが好きでした。あとで家族のアルバムを開いて、自分のスマートフォンで撮った一枚です。','Мне почти два. Большая полосатая рубашка принадлежала папе, а я обожал её примерять. Позже я сам переснял эту фотографию из семейного альбома на телефон.'),
    },
    {
      id:'110', asset:'comic', type:'portraits', visual:'comic',
      title:l('من در چند قاب کمیک','My comic-book panels','僕がコミックになったら','Я на страницах комикса'),
      body:l('برای یک ادیت ویدیویی از خودم، چند تصویر با فتوشاپ و هوش مصنوعی برای اشکان محمدعلی‌پور ساختم. از بینشان این یکی را بیشتر دوست دارم؛ حس کمیک دارد.','I made a set of images with Photoshop and AI for my friend Ashkan Mohammad Alipour to use in a video edit of me. This is my favourite from that set because it feels like a page from a comic.','友人のアシュカン・モハンマド・アリプールが僕の映像を編集するために、PhotoshopとAIで何枚か画像を作りました。中でもコミックのページのようなこの一枚が気に入っています。','Я сделал несколько изображений в Photoshop и с помощью ИИ для видеомонтажа моего друга Ашкана Мохаммада Алипура. Из этой серии мне больше всего нравится кадр, похожий на страницу комикса.'),
    },
    {
      id:'008', asset:'atelier', type:'portraits', visual:'brand',
      title:l('کت‌وشلوار آتلیه','The studio suit','写真館のスーツ','Костюм из фотостудии'),
      body:l('این عکس سیاه‌وسفید را در آتلیه گرفتم. همیشه دلم یک کت‌وشلوار می‌خواست. برای این عکس، کت‌وشلوار آتلیه را پوشیدم و عینک آفتابی زدم.','I always wanted a suit. For this black-and-white studio portrait, I borrowed one at the studio and wore sunglasses.','ずっとスーツに憧れていました。この白黒のポートレートでは、写真館で借りたスーツにサングラスを合わせました。','Я всегда хотел костюм. Для этого чёрно-белого портрета я надел костюм из фотостудии и тёмные очки.'),
    },
    {
      id:'057', asset:'book-cake', type:'milestones', visual:'cake',
      title:l('پنجاه جلد و یک کیک','Fifty copies and a cake','50冊とケーキ','Пятьдесят книг и торт'),
      body:l('اولین ۵۰ جلد کتابم که رسید، مادرم این کیک را خرید. آن شب من و ارمیا و مامان عکس گرفتیم، استوری گذاشتیم و کیک را با هم خوردیم.','When the first 50 copies of my book arrived, Mum bought this cake. That night Armiya, Mum and I took photos, shared a story and ate it together.','本が最初の50冊届いた夜、母がこのケーキを買ってくれました。母とアルミヤと写真を撮って、ストーリーに載せて、最後は3人で食べました。','Когда приехали первые 50 экземпляров моей книги, мама купила этот торт. В тот вечер мы с ней и Армией сделали фотографии, выложили их в историю и вместе съели торт.'),
    },
    {
      id:'010', asset:'park', type:'milestones', visual:'park',
      title:l('یک نیمکت با Alivexor','A bench with Alivexor','Alivexorとベンチで','На скамейке с Alivexor'),
      body:l('برای قرارداد همکاری THE APEX به دیدن علی دهقان‌نژاد، همان Alivexor، رفتم. با هم وسط پارک نشستیم و شیرموز خوردیم. حالا او بهترین دوست و همکار من است.','I met Ali Dehghan-Nejad, known as Alivexor, for our THE APEX collaboration agreement. We sat on a park bench and drank banana milk. Today he’s my best friend and collaborator.','THE APEXの共同制作の契約で、Alivexorことアリ・デフガンネジャドに会いに行きました。公園のベンチで一緒にバナナミルクを飲んだ日の記念です。今では親友であり制作仲間です。','Я встретился с Али Дехган-Нежадом, известным как Alivexor, чтобы оформить наше сотрудничество по THE APEX. Мы сидели на скамейке в парке и пили банановое молоко. Сегодня он мой лучший друг и соавтор.'),
    },
    {
      id:'video-01', asset:'self-edit', type:'films', visual:'award', duration:'0:26',
      title:l('جلوی دوربین، پشت تدوین','On camera and in the edit','カメラの前でも、編集でも','В кадре и за монтажом'),
      body:l('یکی از اولین ادیت‌هایی است که از خودم ساختم. هم جلوی دوربین بودم و هم پشت تدوین. وسط ویدیو، تصویر روزمره جایش را به کت‌وشلوار، نوشته‌های قرمز و کات‌های سریع می‌دهد.','One of my early self-portrait edits. I was both the subject and the editor. Halfway through, the everyday footage cuts to suits, red lettering and quick cuts.','初期のセルフポートレート映像です。出演も編集も自分で担当しました。途中から日常の映像がスーツ姿、赤い文字、素早いカットへと変わります。','Один из моих ранних автопортретов. Я сам снялся и смонтировал ролик. В середине повседневные кадры сменяются костюмами, красными надписями и быстрыми склейками.'),
    },
  ];
  const zh={
    title:'巴尔迪亚的相册',intro:'从小时候戴的太阳镜，到我花两周拍的短片。点开任意画面，读读背后的故事。',
    all:'全部',childhood:'童年',portraits:'肖像',milestones:'回忆',films:'短片',
    archive:'完整相册',story:'查看原始记录',choose:'筛选相册',prev:'上一张',next:'下一张',close:'关闭',
    photo:'照片',film:'完整短片',view:'查看照片',play:'播放短片',frameCount:'件作品',
    compare:'对比 AI 修复效果',original:'相册原照',restored:'AI 修复版',divide:'修复版显示比例',
    sides:'左侧为 AI 修复版，右侧为相册原照。'
  };
  for(const [key,value] of Object.entries(zh))strings[key].zh=value;
  const memories={
    '061':['从小就爱戴太阳镜','当时我大约一两岁。多年以后，我用手机翻拍了相册里的这张照片，上面的反光就是那时留下的。'],
    'video-12':['我眼中的《风骚律师》','《风骚律师》中的一幕给了我灵感。没有理想的摄影机和预算，我用 Photoshop 和几款 AI 视频工具，花了大约两周时间做出了这段 26 秒的影像自画像。'],
    '025':['穿着爸爸的衬衫','那时我快两岁了，很喜欢穿爸爸这件宽大的条纹衬衫。后来我用手机翻拍了这张家庭相册里的照片。'],
    '110':['漫画里的我','为了制作一段关于自己的视频，我用 Photoshop 和 AI 给朋友阿什坎做了几张图片。我最喜欢这张，因为它很有漫画感。'],
    '008':['影楼里的西装','我一直想要一套西装。拍这张黑白肖像时，我借了影楼的西装，还戴上了太阳镜。'],
    '057':['五十本书和一个蛋糕','第一批 50 本书送到时，妈妈买来了这个蛋糕。那天晚上，我和阿尔米亚、妈妈一起拍照、发动态、吃蛋糕。'],
    '010':['和 Alivexor 同坐一张长椅','我和阿里·德赫甘内贾德，也就是 Alivexor，见面商量 THE APEX 的合作协议。我们坐在公园里喝香蕉牛奶。如今他是我最好的朋友和搭档。'],
    'video-01':['镜头前，剪辑台后','这是我早期的一部自拍短片。我既出镜，也负责剪辑。短片中段，日常画面切换成西装造型、红色文字和快速剪辑。']
  };
  for(const entry of entries){
    [entry.title.zh,entry.body.zh]=memories[entry.id]||[entry.title.en,entry.body.en];
  }
  const icons={
    play:'<path fill="currentColor" stroke="none" d="m8 5 12 7-12 7z"/>',
    expand:'<path d="M13 4h7v7M20 4l-8 8M11 20H4v-7m0 7 8-8"/>',
    prev:'<path d="m14 5-7 7 7 7"/>',next:'<path d="m10 5 7 7-7 7"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  };
  const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[k]}</svg>`;
  let previousMount;
  window.mountJournal=function mountJournal(container,language){
    if(!container)return;
    previousMount?.();
    const lang=Object.hasOwn(strings.title,language)?language:'fa';
    const words=k=>strings[k][lang];
    const bundle='assets/journal-';
    const numbers=new Intl.NumberFormat(lang,{useGrouping:false});
    const formatDuration=s=>s.replace(/\d/g,d=>numbers.format(Number(d)));
    const edition=window.FarlandWall.pageLocale(lang);
    const allHref='https://farlandgame.github.io/Personal-Portfolio/?lang='+edition;
    const evidence=id=>`https://github.com/FarlandGame/Personal-Portfolio/blob/main/stories/personal-${id}.${edition}.md`;
    const options=['all','childhood','portraits','milestones','films'];
    let visible=entries, active=0, focusOrigin=null, beforeSwipe=null, filter='all';
    container.innerHTML=`<section class="photo-journal" aria-labelledby="journal-heading"><div class="area journal-inner">
      <div class="journal-heading"><div><h2 id="journal-heading">${words('title')}</h2><p>${words('intro')}</p></div><a class="journal-archive-link" href="${allHref}">${words('archive')}${icon('expand')}</a></div>
      <div class="journal-filter" role="group" aria-label="${words('choose')}">${options.map(k=>`<button type="button" data-album-kind="${k}" aria-pressed="${k==='all'}">${words(k)}</button>`).join('')}</div>
      <div class="journal-grid"></div><span class="journal-sr" role="status" aria-live="polite"></span>
      <dialog class="journal-viewer" aria-labelledby="journal-view-title"><div class="journal-view-shell"><div class="journal-view-bar"><b class="journal-position"></b><button class="journal-icon journal-close" type="button" aria-label="${words('close')}" autofocus>${icon('close')}</button></div>
      <div class="journal-stage" id="journal-stage"></div><div class="journal-compare-bar" hidden></div><div class="journal-view-details"><div class="journal-note"></div><div class="journal-stepper"><button type="button" class="journal-icon journal-prev" aria-label="${words('prev')}">${icon(lang==='fa'?'next':'prev')}</button><button type="button" class="journal-icon journal-next" aria-label="${words('next')}">${icon(lang==='fa'?'prev':'next')}</button></div></div>
      </div></dialog></div></section>`;
    const grid=container.querySelector('.journal-grid'),status=container.querySelector('.journal-sr');
    const dlg=container.querySelector('.journal-viewer'),stage=dlg.querySelector('.journal-stage'),note=dlg.querySelector('.journal-note'),position=dlg.querySelector('.journal-position');
    const compareBar=dlg.querySelector('.journal-compare-bar');
    function prepareComparison(entry,asset) {
      compareBar.replaceChildren();
      compareBar.hidden=!entry.compareRatio;
      if(!entry.compareRatio) return;
      const originalPhoto=stage.querySelector('img');
      const percent=new Intl.NumberFormat(lang,{style:'percent'});
      compareBar.innerHTML=`<button type="button" class="journal-compare-button" aria-pressed="false" aria-controls="journal-stage">${words('compare')}</button><div class="journal-wipe-controls" hidden><input class="journal-wipe-range" type="range" dir="ltr" min="0" max="100" value="50" aria-label="${words('divide')}" aria-describedby="journal-wipe-explanation"><span id="journal-wipe-explanation" dir="auto">${words('sides')}</span></div>`;
      const button=compareBar.querySelector('button'),controls=compareBar.querySelector('.journal-wipe-controls'),range=compareBar.querySelector('input');
      controls.dir='ltr';
      let wipe=null;
      function update(value) {
        range.value=String(Math.max(0,Math.min(100,Math.round(value))));
        wipe.style.setProperty('--wipe',range.value+'%');
        range.setAttribute('aria-valuetext',percent.format(Number(range.value)/100)+' '+words('restored'));
      }
      range.addEventListener('input',()=>update(Number(range.value)));
      button.addEventListener('click',()=>{
        const activeNow=button.getAttribute('aria-pressed')!=='true';
        button.setAttribute('aria-pressed',String(activeNow));
        controls.hidden=!activeNow;
        if(!activeNow){stage.replaceChildren(originalPhoto);wipe=null;return}
        stage.innerHTML=`<div class="journal-wipe" style="--jr-ratio:${entry.compareRatio}" dir="ltr"><img alt="${words('original')} · ${entry.title[lang]}" src="${asset}.webp"><img class="journal-restored-layer" alt="${words('restored')} · ${entry.title[lang]}" src="${asset}-restored.webp"><i class="journal-wipe-line" aria-hidden="true"><b>↔</b></i></div>`;
        wipe=stage.firstElementChild;
        const move=e=>{const box=wipe.getBoundingClientRect();update(100*(e.clientX-box.left)/box.width)};
        wipe.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;wipe.setPointerCapture(e.pointerId);move(e)});
        wipe.addEventListener('pointermove',e=>{if(wipe.hasPointerCapture(e.pointerId))move(e)});
        update(50);
      });
    }
    function stopFilm(){stage.querySelector('video')?.pause()}
    function reset(){stopFilm();if(dlg.open)dlg.close();document.body.classList.remove('journal-open')}
    previousMount=reset;
    function tile(entry,index){
      const img=`<img alt="" decoding="async" loading="lazy" src="${bundle}${entry.asset}.webp">`;
      const small=entry.duration?`${words('film')} · <bdi>${formatDuration(entry.duration)}</bdi>`:words(entry.type);
      return `<button type="button" class="journal-tile tile-${entry.visual}" data-frame="${index}" aria-label="${entry.title[lang]} — ${entry.duration?words('play'):words('view')}" aria-haspopup="dialog">
      <span class="journal-tile-photo">${img}</span><span class="journal-tile-arrow">${icon(entry.duration?'play':'expand')}</span>
      <span class="journal-tile-meta"><small>${small}</small><strong>${entry.title[lang]}</strong></span></button>`;
    }
    function renderGrid(){
      visible=filter==='all'?entries:entries.filter(it=>it.type===filter);
      grid.classList.toggle('journal-curated',filter==='all');
      grid.innerHTML=visible.map(tile).join('');
      container.querySelectorAll('[data-album-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.albumKind===filter)));
      status.textContent=`${numbers.format(visible.length)} ${words('frameCount')}`;
    }
    function show(index,playOnOpen=false){
      active=(index+visible.length)%visible.length;
      const entry=visible[active],asset=bundle+entry.asset;
      stopFilm();
      stage.innerHTML=entry.duration?`<video controls playsinline preload="metadata" poster="${asset}.webp" aria-label="${entry.title[lang]}"><source src="${asset}.mp4" type="video/mp4"><a href="${asset}.mp4">${words('play')}</a></video>`:`<img alt="${entry.title[lang]}" src="${asset}.webp">`;
      prepareComparison(entry,asset);
      position.textContent=`${words(entry.duration?'film':'photo')} · ${numbers.format(active+1)} / ${numbers.format(visible.length)}`;
      note.innerHTML=`<h3 id="journal-view-title">${entry.title[lang]}</h3><p>${entry.body[lang]}</p><a href="${evidence(entry.id)}">${words('story')}</a>${entry.id==='057' && (!window.STUDIO_VISIBLE_CASES || window.STUDIO_VISIBLE_CASES.includes('book')) ? `<a class="journal-related" href="work/book/${edition}/#sample">${window.STUDIO_LANGUAGE[lang].caseBook}</a>` : ''}`;
      if(!dlg.open){dlg.showModal();document.body.classList.add('journal-open')}
      dlg.scrollTop=0;
      if(entry.duration&&playOnOpen)stage.querySelector('video').play().catch(()=>{});
    }
    grid.addEventListener('click',e=>{const button=e.target.closest('[data-frame]');if(!button)return;focusOrigin=button;show(Number(button.dataset.frame),true)});
    container.querySelector('.journal-filter').addEventListener('click',e=>{const b=e.target.closest('[data-album-kind]');if(!b)return;filter=b.dataset.albumKind;renderGrid()});
    dlg.querySelector('.journal-close').onclick=()=>dlg.close();
    dlg.querySelector('.journal-prev').onclick=()=>show(active-1);
    dlg.querySelector('.journal-next').onclick=()=>show(active+1);
    dlg.addEventListener('close',()=>{stopFilm();stage.replaceChildren();document.body.classList.remove('journal-open');if(focusOrigin?.isConnected)focusOrigin.focus({preventScroll:true})});
    dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()});
    dlg.addEventListener('keydown',e=>{if(e.target.closest('video,input[type=range]')||e.altKey||e.ctrlKey||e.metaKey)return;const dir=lang==='fa'?-1:1;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(active+(e.key==='ArrowRight'?dir:-dir))}});
    stage.addEventListener('touchstart',e=>{beforeSwipe=e.touches.length===1&&!e.target.closest('video,.journal-wipe')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
    stage.addEventListener('touchend',e=>{if(!beforeSwipe||!e.changedTouches.length)return;const p=e.changedTouches[0],dx=p.clientX-beforeSwipe[0],dy=p.clientY-beforeSwipe[1];beforeSwipe=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)show(active+(dx<0?1:-1)*(lang==='fa'?-1:1))},{passive:true});
    renderGrid();
  };
})();
