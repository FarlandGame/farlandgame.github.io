// Each story links back to the creator's previously published, localized original.
(() => {
  const text = (fa, en, ja, ru) => ({fa, en, ja, ru});
  const album = 'https://farlandgame.github.io/Personal-Portfolio/';
  const stories = 'https://github.com/FarlandGame/Personal-Portfolio/blob/main/stories/personal-';
  const words = {
    heading: text('چند قاب از زندگی من', 'From my photo journal', '僕のフォトジャーナル', 'Из моего фотодневника'),
    gallery: text('همهٔ عکس‌ها و ویدیوها', 'Full photo & video archive', '写真と映像のアーカイブ', 'Все фото и видео'),
    story: text('خاطرهٔ کامل', 'Read the memory', '思い出の全文', 'Прочитать историю'),
    pictures: text('انتخاب عکس یا فیلم', 'Choose a photo or film', '写真または映像を選ぶ', 'Выбрать фото или видео'),
    photo: text('عکس', 'Photo', '写真', 'Фото'),
    film: text('فیلم کامل', 'Full film', '全編', 'Видео целиком'),
  };
  const items = [
    {
      asset: 'workbench', id: '089',
      tab: text('کارگاه', 'At the bench', '作業台', 'Мастерская'),
      title: text('پشت میز انگشترسازی', 'At the silversmith’s bench', '銀の指輪を作る', 'За верстаком ювелира'),
      copy: text('من و ارمیا مدتی به کلاس انگشترسازی با نقره رفتیم. اینجا خودم پشت میز کارم. در فیلم همین کارگاه، من دوربین به دست گرفته‌ام و ارمیا دارد انگشتر را سنباده می‌زند.', 'Armiya and I took a silver ring-making class together. Here I’m the one at the bench. In the workshop film I’m behind the camera instead, filming him sanding a ring.', 'アルミヤと一緒に銀の指輪を作る教室に通いました。この写真では僕が作業台にいます。同じ教室の動画では撮影する側に回り、指輪をやすりがけする彼を撮りました。', 'Мы с Армией ходили на занятия по изготовлению серебряных колец. Здесь за верстаком я. А в видео из этой мастерской я уже за камерой и снимаю, как брат шлифует кольцо.'),
    },
    {
      asset: 'ring-film', id: 'video-07', duration: '0:17',
      tab: text('فیلم کارگاه', 'Workshop film', '工房の映像', 'Видео из мастерской'),
      title: text('این بار ارمیا پشت میز است', 'This time, it’s Armiya at work', '今度はアルミヤの番', 'Теперь за работой Армия'),
      copy: text('از ارمیا فیلم گرفتم که داشت حلقه را در همان کلاس نقره‌سازی سنباده می‌زد. از آن دوره همین لحظه‌های کوچک کار کردن با دست‌هایمان یادم مانده.', 'I filmed my twin brother sanding a ring during our silverwork class. It’s a small record of the time we spent learning this craft with our hands.', '同じ教室で、双子のアルミヤが指輪をやすりで磨いているところを撮りました。二人で手を動かして覚えていた頃の記録です。', 'Я снял брата-близнеца за шлифовкой кольца в нашей серебряной мастерской. Это короткая память о времени, когда мы учились этому ремеслу вдвоём.'),
    },
    {
      asset: 'park', id: '010',
      tab: text('تهران', 'Tehran', 'テヘラン', 'Тегеран'),
      title: text('یک نیمکت در تهران', 'A park bench in Tehran', 'テヘランのベンチで', 'На скамейке в Тегеране'),
      copy: text('برای قرارداد همکاری THE APEX به تهران رفتم. بعد با دوستم علی، همان Alivexor، در پارک نشستیم و شیرموز خوردیم. وقتی این عکس را می‌بینم، بیشتر از قرارداد یاد آن نیمکت می‌افتم.', 'I went to Tehran for our THE APEX collaboration agreement. My friend Ali, known as Alivexor, and I sat on this bench and had banana milk. This photo takes me straight back to that afternoon in the park.', 'THE APEXの共同制作の契約でテヘランへ行きました。友人のアリ（Alivexor）とベンチに座ってバナナミルクを飲んだことが、この写真を見るたびに浮かびます。', 'Я приехал в Тегеран ради соглашения о совместной работе над THE APEX. Мы с другом Али (Alivexor) сидели на этой скамейке и пили банановое молоко. Фото возвращает меня в тот день в парке.'),
    },
    {
      asset: 'brand-shirt', id: '085',
      tab: text('پیراهن من', 'My T-shirt', '自作のシャツ', 'Моя футболка'),
      title: text('وقتی طرح کانالم را پوشیدم', 'The day I wore my own logo', '自分のロゴを着た日', 'Мой логотип на футболке'),
      copy: text('لوگوی کانالم را روی پیراهنی که خودم طراحی کرده بودم چاپ کردم و با همان پیراهن به آتلیه رفتم. بعدها همین عکس در نسخهٔ فارسی کتابم هم جا گرفت.', 'I printed my channel logo on a shirt I had designed, then wore it for this studio portrait. The same photograph later appeared in the Persian edition of my book.', '自分でデザインしたシャツにチャンネルのロゴをプリントし、写真館で撮ってもらいました。後に、この一枚は自分の本のペルシャ語版にも載りました。', 'Я напечатал логотип канала на футболке своего дизайна и пришёл в ней на съёмку в студию. Позже та же фотография попала в персидское издание моей книги.'),
    },
    {
      asset: 'book-cake', id: '057',
      tab: text('جشن کتاب', 'First printing', '初版の夜', 'Первый тираж'),
      title: text('پنجاه جلد و یک کیک', 'Fifty copies and a cake', '50冊とケーキ', 'Пятьдесят книг и торт'),
      copy: text('اولین ۵۰ جلد که به دستم رسید، مادرم این کیک را خرید. آن شب من و ارمیا و مامان عکس گرفتیم، استوری گذاشتیم و آخرش هم کیک را خوردیم.', 'When my first 50 copies arrived, my mother bought this cake. That night Armiya, Mum and I took photos, shared a story and finally ate it together.', '最初の50冊が届いた夜、母がこのケーキを買ってくれました。母とアルミヤと写真を撮って、ストーリーに載せて、最後は3人で食べました。', 'Когда приехали первые 50 экземпляров книги, мама купила этот торт. В тот вечер мы с ней и Армией сделали фотографии, выложили их в историю и наконец съели торт.'),
    },
    {
      asset: 'book-film', id: 'video-09', duration: '0:31',
      tab: text('فیلم تقدیر', 'Ceremony film', '表彰の映像', 'Видео с церемонии'),
      title: text('وقتی اسمم را خواندند', 'When they called my name', '名前が呼ばれたとき', 'Когда прозвучало моё имя'),
      copy: text('ارمیا لحظه‌ای را ضبط کرد که برای کتابم لوح گرفتم. از آن روز هم خوشحالی به یاد دارم، هم دلخوری. این فیلم برایم یادگارِ همان قدم‌های کوتاه تا جلوی سالن است.', 'Armiya filmed the moment I was called up to receive a certificate for my book. I have mixed feelings about that day. This is how I remember the short walk to the front of the room.', '本の表彰で名前を呼ばれた瞬間をアルミヤが撮ってくれました。あの日は嬉しさも複雑な気持ちもありました。この映像には会場の前まで歩いた短い時間が残っています。', 'Армия снял момент, когда меня позвали получить грамоту за книгу. В тот день я испытывал и радость, и огорчение. Эти кадры сохранили мой короткий путь к передней части зала.'),
    },
  ];
  let selected = 0;

  window.mountJournal = function mountJournal(container, requestedLanguage) {
    if (!(container instanceof Element)) return;
    const lang = Object.hasOwn(words.heading, requestedLanguage) ? requestedLanguage : 'fa';
    const digits = new Intl.NumberFormat(lang, {useGrouping:false});
    const durationText = duration => duration.split(':').map(part => part.replace(/\d/g, d => digits.format(Number(d)))).join(':');
    const fullArchive = album + '?lang=' + lang;
    const mediaPath = asset => 'assets/journal-' + asset;
    container.innerHTML = `<section class="photo-journal" aria-labelledby="journal-heading"><div class="area journal-inner">
      <header class="journal-heading"><h2 id="journal-heading">${words.heading[lang]}</h2><a href="${fullArchive}">${words.gallery[lang]}</a></header>
      <div class="journal-panel" role="tabpanel" id="journal-panel" tabindex="0"></div>
      <div class="journal-tabs" role="tablist" aria-label="${words.pictures[lang]}"></div>
    </div></section>`;
    const panel = container.querySelector('.journal-panel');
    const tabs = container.querySelector('.journal-tabs');
    const buttons = items.map((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.id = 'journal-tab-' + index;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', 'journal-panel');
      button.innerHTML = `<span class="journal-thumb"><img src="${mediaPath(entry.asset)}.webp" loading="lazy" alt="">${entry.duration ? '<i aria-hidden="true">▶</i>' : ''}</span><span>${entry.tab[lang]}</span>`;
      button.addEventListener('click', () => show(index));
      button.addEventListener('keydown', event => {
        const right = lang === 'fa' ? -1 : 1;
        const offset = {'ArrowRight':right, 'ArrowLeft':-right};
        let next;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = items.length - 1;
        else if (Object.hasOwn(offset, event.key)) next = (index + offset[event.key] + items.length) % items.length;
        else return;
        event.preventDefault();
        show(next);
        buttons[next].focus();
      });
      tabs.append(button);
      return button;
    });

    function show(index) {
      selected = index;
      const entry = items[index];
      const path = mediaPath(entry.asset);
      const medium = entry.duration ? words.film[lang] + ' · <bdi>' + durationText(entry.duration) + '</bdi>' : words.photo[lang];
      const storyHref = stories + entry.id + '.' + lang + '.md';
      const oldVideo = panel.querySelector('video');
      if (oldVideo) oldVideo.pause();
      const media = entry.duration
        ? `<video controls playsinline preload="none" aria-label="${entry.title[lang]}" poster="${path}.webp"><source src="${path}.mp4" type="video/mp4"><a href="${path}.mp4">${entry.title[lang]}</a></video>`
        : `<img src="${path}.webp" width="750" height="850" loading="lazy" decoding="async" alt="${entry.title[lang]}">`;
      panel.innerHTML = `<div class="journal-screen">${media}</div><div class="journal-note"><span class="journal-medium">${medium}</span><h3>${entry.title[lang]}</h3><p>${entry.copy[lang]}</p><a href="${storyHref}">${words.story[lang]}</a></div>`;
      panel.setAttribute('aria-labelledby', buttons[index].id);
      buttons.forEach((button, i) => {
        button.tabIndex = i === index ? 0 : -1;
        button.setAttribute('aria-selected', String(i === index));
      });
    }
    show(selected);
  };
})();
