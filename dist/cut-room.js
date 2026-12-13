(() => {
  'use strict';

  const base = new URL('assets/', document.currentScript?.src || document.baseURI);
  const file = name => new URL(name, base).href;
  const original = 'https://github.com/FarlandGame/Animation-Portfolio/releases/download/main-collection/8.mp4';
  const shots = [
    { name: 'Farland Game', image: 'farland', start: 0, frame: 0.75 },
    { name: 'Alivexor', image: 'alivexor', start: 2.7, frame: 3.30 },
    { name: 'Armiya Fabix', image: 'fabix', start: 5.4, frame: 6.15 },
    { name: 'AT Edits', image: 'atedits', start: 8.0, frame: 8.80 }
  ];
  const texts = {
    zh: {
      title: 'THE APEX', subtitle: '创作者介绍卡', group: '选择镜头',
      guide: '画面解说', original: '下载 4K 原片',
      format: '完整片段 · 13 秒 · 720p', tools: 'Blender 和 After Effects',
      jump: '查看', at: '时间', video: 'THE APEX 创作团队介绍动画',
      error: '此浏览器无法播放影片。你可以通过下方链接下载 4K 原片。',
      lines: [
        '带有字母 F 的黑色角色手持一件青绿色物品。卡片介绍了巴尔迪亚的二维和三维动画作品。',
        '戴着王冠的角色转向镜头。卡片介绍了阿里的创意和他的 Python 编程工作。',
        '蓝色角色张开双臂。阿尔米亚的卡片介绍了他为 YouTube 频道制作的视频。',
        '一位身穿黑衣的角色出现在 AT Edits 的卡片旁，卡片上介绍了如何使用 After Effects 剪辑。',
        '片尾字幕提到，在制作这段短片时，下一集也在制作中。'
      ]
    },
    fa: {
      title: 'THE APEX', subtitle: 'کارت‌های معرفی سازندگان', group: 'انتخاب نما',
      guide: 'شرح تصویرها', original: 'دریافت نسخهٔ اصلی ۴K',
      format: 'نسخهٔ کامل · ۱۳ ثانیه · 720p', tools: 'Blender و After Effects',
      jump: 'نمایش نمای', at: 'در زمان', video: 'انیمیشن معرفی اعضای تیم THE APEX',
      error: 'مرورگر نتوانست ویدیو را پخش کند. نسخهٔ اصلی را از لینک زیر بگیر.',
      lines: [
        'آواتار سیاه با حرف F وسیله‌ای فیروزه‌ای در دست دارد. کارت بردیا دربارهٔ تجربه‌اش در انیمیشن دوبعدی و سه‌بعدی است.',
        'آواتار تاج‌دار رو به دوربین می‌ایستد. متن کارت به ایده‌های علی و برنامه‌نویسی پایتون اشاره می‌کند.',
        'آواتار آبی دست‌هایش را باز می‌کند و کارت ارمیا، ویدیوهای کانال یوتیوب او را معرفی می‌کند.',
        'شخصیت سیاه‌پوش کنار کارت AT Edits ظاهر می‌شود. متن دربارهٔ تدوین در افتر افکتس است.',
        'در پایان، نوشته‌ای روی زمینهٔ تیره می‌گوید هنگام ساخت این ویدیو، قسمت بعدی در دست ساخت بوده است.'
      ]
    },
    en: {
      title: 'THE APEX', subtitle: 'Creator profile cards', group: 'Select a shot',
      guide: 'Visual guide', original: 'Download the 4K original',
      format: 'Full clip · 13 sec · 720p', tools: 'Blender and After Effects',
      jump: 'Show', at: 'at', video: 'Animated introduction to the creators of THE APEX',
      error: 'This browser could not play the film. The 4K original is available below.',
      lines: [
        'The black avatar marked F holds a turquoise object. Bardiya’s card introduces his work in 2D and 3D animation.',
        'A crowned avatar turns to the camera. The card describes Ali’s ideas and his work with Python.',
        'The blue avatar opens his arms. Armiya’s card introduces the videos he makes for his YouTube channel.',
        'A black-clad figure appears beside the AT Edits card, which describes editing with After Effects.',
        'The closing title says that the next part was in production when this clip was made.'
      ]
    },
    ja: {
      title: 'THE APEX', subtitle: '制作メンバーの紹介', group: '場面を選ぶ',
      guide: '映像の内容', original: '4Kオリジナルをダウンロード',
      format: '全編 · 13秒 · 720p', tools: 'Blender、After Effects',
      jump: '場面を表示', at: '再生位置', video: 'THE APEXの制作メンバーを紹介するアニメーション',
      error: 'このブラウザーでは再生できません。下のリンクからオリジナル版をダウンロードできます。',
      lines: [
        '胸にFの字がある黒いアバターが青緑色の道具を持っている。カードにはバルディヤの2D・3Dアニメーション制作歴が記されている。',
        '王冠をかぶったアバターがカメラに向き直る。カードにはアリの発想力とPythonでのプログラミングが紹介される。',
        '青いアバターが両腕を広げる。アルミヤのカードにはYouTubeチャンネル向けの映像制作について書かれている。',
        '黒い服のキャラクターの隣にAT Editsのカードが現れ、After Effectsでの編集を紹介する。',
        '最後の字幕には、この映像が作られた時点で次のパートを制作中だったとある。'
      ]
    },
    ru: {
      title: 'THE APEX', subtitle: 'Знакомство с командой', group: 'Выбрать кадр',
      guide: 'Описание сцен', original: 'Скачать оригинал в 4K',
      format: 'Полная версия · 13 сек · 720p', tools: 'Blender и After Effects',
      jump: 'Показать кадр', at: 'на отметке', video: 'Анимационная визитка команды THE APEX',
      error: 'Браузеру не удалось воспроизвести видео. Ниже можно скачать оригинал в 4K.',
      lines: [
        'Чёрный аватар с буквой F держит бирюзовый предмет. Карточка рассказывает о работе Бардии с 2D- и 3D-анимацией.',
        'Аватар в короне поворачивается к камере. Карточка представляет Али и рассказывает о его идеях и работе с Python.',
        'Синий аватар разводит руки. В карточке Армии речь идёт о видео, которые он создаёт для своего канала на YouTube.',
        'Рядом с персонажем в чёрном появляется карточка AT Edits с рассказом о монтаже в After Effects.',
        'В финале на тёмном фоне появляется надпись о том, что на момент создания ролика следующая часть была в работе.'
      ]
    }
  };

  const views = new WeakMap();
  const make = (tag, className, value) => {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (value !== undefined) result.textContent = value;
    return result;
  };

  function build(host) {
    const root = make('div', 'cutroom');
    const intro = make('div', 'cutroom-intro');
    const identity = make('div', 'cutroom-identity');
    const title = make('strong', 'cutroom-film', 'THE APEX');
    title.lang = 'en';
    title.dir = 'ltr';
    const subtitle = make('span', 'cutroom-subtitle');
    const format = make('span', 'cutroom-format');
    identity.append(title, subtitle);
    intro.append(identity, format);

    const video = make('video', 'cutroom-video');
    video.poster = file('reel-cover.webp');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';
    video.src = file('reel-apex.mp4');
    video.width = 1280;
    video.height = 720;
    const error = make('p', 'cutroom-error');
    error.hidden = true;
    error.setAttribute('role','status');

    const list = make('div', 'cutroom-shots');
    list.setAttribute('role', 'group');
    // A filmstrip follows playback time from left to right in every locale.
    list.dir = 'ltr';
    const each = shots.map((shot, index) => {
      const button = make('button', 'cutroom-shot');
      button.type = 'button';
      const image = make('img', 'cutroom-thumb');
      image.src = file(`reel-${shot.image}.webp`);
      image.alt = '';
      image.width = 300;
      image.height = 168;
      image.loading = 'lazy';
      const label = make('span', 'cutroom-name', shot.name);
      label.lang = 'en';
      const stamp = make('span', 'cutroom-stamp', `0:0${shot.frame.toFixed(2)}`);
      stamp.setAttribute('aria-hidden','true');
      button.append(image,label,stamp);
      list.append(button);
      button.addEventListener('click', () => seek(index));
      return button;
    });
    const footer = make('div', 'cutroom-footer');
    const guide = make('details', 'cutroom-guide');
    const summary = make('summary');
    const notes = make('ol', 'cutroom-notes');
    guide.append(summary, notes);
    const source = make('a', 'cutroom-source');
    source.href = original;
    const tools = make('span', 'cutroom-tools');
    footer.append(guide, tools, source);

    root.append(intro, video, error, list, footer);
    host.replaceChildren(root);
    let current = -2;
    let pending = null;

    function mark(i) {
      if (current === i) return;
      current = i;
      const continuation=host.closest('#screening')?.querySelector('.screening-case');
      if(continuation) {
        const target=new URL(continuation.href);
        target.hash=i<0 ? 'screening' : 'shot-'+String(i+1);
        continuation.href=target.href;
      }
      each.forEach((button, n) => {
        if (n === i) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      });
    }
    function follow() {
      const time = video.currentTime;
      const i = time >= 10.64 ? -1 : shots.findLastIndex(shot => shot.start <= time);
      mark(i);
    }
    function seek(i) {
      pending = i;
      if (!video.readyState) { mark(i); if (video.networkState!==HTMLMediaElement.NETWORK_LOADING) video.load(); return; }
      video.currentTime = shots[i].frame;
      mark(i);
      pending = null;
    }
    video.addEventListener('loadedmetadata', () => { if (pending !== null) seek(pending); });
    video.addEventListener('timeupdate', follow);
    video.addEventListener('ended', follow);
    video.addEventListener('error', () => { error.hidden = false; });
    mark(0);

    function translate(code) {
      const t = texts[code];
      root.lang = code;
      root.dir = code === 'fa' ? 'rtl' : 'ltr';
      subtitle.textContent = t.subtitle;
      format.textContent = t.format;
      video.setAttribute('aria-label', t.video);
      error.textContent = t.error;
      list.setAttribute('aria-label',t.group);
      each.forEach((button,i) => button.setAttribute('aria-label', `${t.jump} ${shots[i].name} · ${t.at} 0:0${shots[i].frame.toFixed(2)}`));
      summary.textContent = t.guide;
      notes.replaceChildren(...t.lines.map(line => make('li', '', line)));
      tools.textContent = t.tools;
      source.textContent = t.original;
    }
    return { translate };
  }

  window.mountCutRoom = (host, locale = 'fa') => {
    if (!host) return;
    let view = views.get(host);
    if (!view || !host.querySelector('.cutroom')) {
      view = build(host);
      views.set(host, view);
    }
    view.translate(Object.hasOwn(texts, locale) ? locale : 'fa');
  };
})();
