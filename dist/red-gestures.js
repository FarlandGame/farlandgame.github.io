/* Five seals, six deliberate hand shapes. Shared by camera and accessible buttons. */
(() => {
  'use strict';
  // Palm-facing illustrations, with a continuous palm, wrist and sleeve. The
  // raised index is beside the thumb; folded fingers remain visibly distinct.
  // Paths own their colors so the small pattern and large camera guide agree.
  const svg=(outline,creases,thumb='',shadow='')=>`<svg viewBox="0 0 64 80" aria-hidden="true" focusable="false">
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="${outline}" fill="#e6c6ab" stroke="#67404a" stroke-width="2.1" fill-rule="evenodd"/>
      ${shadow?`<path d="${shadow}" fill="#a16c64" opacity=".28" stroke="none"/>`:''}
      ${thumb?`<path d="${thumb}" fill="#eacdb2" stroke="#98675f" stroke-width="1.7"/>`:''}
      <path d="${creases}" fill="none" stroke="#976960" stroke-width="1.5"/>
      <path d="M21 71q13 3 28 0v10H21Z" fill="#492431" stroke="#aa7770" stroke-width="1.5"/>
      <path d="M23 74q12 2 24 0" fill="none" stroke="#e4c4a4" stroke-width="1.1" opacity=".75"/>
    </g></svg>`;
  const icons={
    open:svg('M24 75V66c-5-3-7-8-10-13L6 40c-2-3-2-6 0-8s4-1 6 1l7 8-1-24c0-7 8-7 8 0l1 16V8c0-6 8-6 8 0l1 24 1-20c0-6 7-6 7 0l1 22 2-14c1-5 7-4 7 1v25c0 9-3 14-7 19v10Z',
      'M20 24h4m-4 6h4m5-11h4m-4 9h4m6-5h4m-4 8h4m6-2h3M21 44c6-5 17-5 25-2M23 50c2 7 0 10 2 13M29 55c6 0 10-2 14-6',
      '', 'M49 24v24c-1 8-4 12-8 16v8l6 1v-8c5-6 7-12 7-19V23Z'),
    fist:svg('M23 75V65c-7-5-11-12-11-21V31c0-6 9-7 12-2v-4c0-6 10-6 11 0 2-5 10-4 11 2 3-3 11 0 11 6v14c0 8-5 15-10 19v9Z',
      'M24 29v11m11-14v14m11-12v13M25 43h8m3 0h8m3 1h6M29 58c7 2 12 1 17-3',
      'M14 38c-1-6 5-9 10-6l14 10c4 3 3 9-1 11-3 1-6-1-9-3l-7-5',
      'M51 31v17c-1 8-6 12-10 16v8l6 1v-7c6-5 10-11 10-19V34Z'),
    point:svg('M24 75V65c-7-4-10-10-12-17l-4-9c-2-4-1-8 3-9 3-1 5 2 8 6V10c0-7 9-7 9 0v26-4c0-6 9-6 9 0v4c0-7 9-7 9 0v3c0-6 9-5 9 1v9c0 8-4 13-8 17v9Z',
      'M22 18h3m-3 9h3M28 34v9m9-8v10m9-6v9M30 58c6 1 10-1 14-4',
      'M11 35c4 0 7 4 11 6l10 5c5 3 3 9-1 9-4 0-7-4-11-7',
      'M50 41v9c-1 6-4 10-9 14v8l6 1v-7c5-5 8-10 8-17v-8Z'),
    peace:svg('M24 75V66c-6-4-10-11-12-18l-3-8c-3-6 2-11 6-8l4 4-7-24c-2-6 6-9 8-3l9 22 5-23c2-7 10-4 9 3l-6 25c2-6 10-5 10 1v3c2-5 9-4 9 3v7c-1 8-5 13-9 16v9Z',
      'M17 18l4-1m-2 9 4-1m12-5 5 1m-7 8 5 1M38 37v8m9-4v8M29 59c7 0 12-2 16-6',
      'M12 36c4-1 7 3 11 6l9 5c5 3 3 8-1 8-4-1-7-4-11-6',
      'M50 42v8c-1 7-5 11-9 14v8l6 1v-7c5-4 9-10 9-16v-7Z'),
    thumb:`<svg viewBox="0 0 64 80" aria-hidden="true" focusable="false">
      <g stroke-linecap="round" stroke-linejoin="round">
        <path d="M24 75V67c-5-2-8-5-9-8-4-1-6-5-3-8-4-2-3-7-1-9-3-4-1-9 3-11 2-5 8-5 13-4l11 2c4-5 4-11 6-20 1-7 8-7 9 0 1 5-2 12-1 18l3 12c2 11-2 21-8 28v8Z" fill="#e6c6ab" stroke="#67404a" stroke-width="2.1"/>
        <path d="M14 31c6-4 15-3 25-1 6 1 8 6 4 9-2 2-6 2-9 1l-18-1c-6 0-6-5-2-8Z" fill="#d5ad91" stroke="#98675f" stroke-width="1.5"/>
        <path d="M13 40c7-2 17-1 26 1 6 1 6 6 1 9l-24-1c-6 0-7-6-3-9Z" fill="#dcb699" stroke="#98675f" stroke-width="1.5"/>
        <path d="M14 49c8-1 17 0 25 2 6 1 3 7 0 7H18c-6 0-8-6-4-9Z" fill="#dfb99d" stroke="#98675f" stroke-width="1.5"/>
        <path d="M18 58c7-1 14-1 20 1 5 1 3 6-1 7H24c-5 0-8-3-6-8Z" fill="#e2bea2" stroke="#98675f" stroke-width="1.5"/>
        <path d="M40 30c-2 6-2 11-1 18 1 8-2 14-7 18 7 3 13 0 17-7 4-9 3-21-2-29Z" fill="#a16c64" opacity=".28" stroke="none"/>
        <path d="M35 64c6-3 9-9 9-16l-1-14c-1-4-1-7 0-11l2-15c1-5 6-5 7 0 2 6-1 12 0 19l3 12c2 10-2 20-8 27-4 3-8 3-12 1" fill="#edceb0" stroke="#98675f" stroke-width="1.7"/>
        <path d="M46 20l5 1M48 9v5M25 67c4 2 9 2 13 2" fill="none" stroke="#976960" stroke-width="1.5"/>
        <path d="M49 32c3 9 4 20-2 29l-4 5c5-1 8-6 10-12 3-9 1-15-1-21Z" fill="#a16c64" opacity=".22" stroke="none"/>
        <path d="M21 71q13 3 28 0v10H21Z" fill="#492431" stroke="#aa7770" stroke-width="1.5"/>
        <path d="M23 74q12 2 24 0" fill="none" stroke="#e4c4a4" stroke-width="1.1" opacity=".75"/>
      </g></svg>`,
    pinch:svg('M24 75V66c-6-4-11-8-14-14-4-5-4-13-1-18 3-5 10-6 15-4l3 3V11c0-6 8-6 8 0l1 23 2-20c1-6 8-4 8 2l-1 21 4-12c2-7 9-4 8 2l-2 22c0 8-4 14-8 17v9ZM14 39c-2 3-1 9 3 10s8-3 7-7-7-6-10-3Z',
      'M30 20h3m-3 9h3m7-5 4 1m-4 7 4 1m7 0 3 1M24 37l4 3m-15 15c7 5 11-1 14-7M30 57c5 2 11 0 15-5',
      '',
      'M51 32l-2 19c-1 7-5 10-8 13v8l6 1v-7c5-5 8-10 8-17l2-22Z')
  };
  const patterns=[
    ['open','fist','point'],
    ['peace','open','thumb','fist'],
    ['pinch','point','peace','fist','open'],
    ['thumb','pinch','peace','point','fist','thumb'],
    ['point','open','pinch','thumb','peace','fist']
  ];
  const locales={
    fa:{
      open:'کف دست باز',fist:'مشت',point:'اشاره',peace:'علامت V',thumb:'شست بالا',pinch:'حلقهٔ انگشت',
      challenge:'پنج قفل. شش حرکت. یک نگهبان.',round:'قفل {n} از {total}',
      tracking:'یک دست را داخل قاب بگیر؛ هر حرکت را حدود یک ثانیه ثابت نگه دار.',
      manualHint:'با دکمه‌ها یا کلیدهای O، F، I، V، T و P الگو را اجرا کن.',
      gestureHelp:{open:'کف دستت را رو به دوربین بگیر و همهٔ انگشت‌ها را باز کن.',fist:'انگشت‌ها و شست را جمع کن؛ مشتت را رو به دوربین نگه دار.',point:'فقط انگشت اشاره، کنار شست، را رو به بالا باز کن؛ سه انگشت دیگر جمع باشند.',peace:'اشاره و انگشت میانی را به شکل V باز کن؛ دو انگشت دیگر جمع باشند.',thumb:'چهار انگشت را مشت کن؛ شست را صاف رو به بالا بگیر.',pinch:'با شست و اشاره یک حلقه بساز؛ سه انگشت دیگر رو به بالا باز باشند.'}
    },
    en:{
      open:'Open palm',fist:'Fist',point:'Point',peace:'V sign',thumb:'Thumbs up',pinch:'OK pinch',
      challenge:'Five locks. Six gestures. One watcher.',round:'LOCK {n} OF {total}',
      tracking:'Keep one hand in frame. Hold each gesture for about a second.',
      manualHint:'Use the buttons or keys O, F, I, V, T and P to follow the pattern.',
      gestureHelp:{open:'Face your palm toward the camera and spread your fingers.',fist:'Close your fingers and thumb into a fist facing the camera.',point:'Raise only your index finger, next to your thumb; curl the other three.',peace:'Raise your index and middle fingers in a V; curl the other two.',thumb:'Curl all four fingers into a fist and point your thumb upward.',pinch:'Make a ring with your thumb and index finger; keep the other three raised.'}
    },
    zh:{
      open:'张开手掌',fist:'握拳',point:'竖起食指',peace:'比 V',thumb:'竖起拇指',pinch:'比 OK',
      challenge:'五把锁，六个手势，一名守望者。',round:'第 {n} 把锁，共 {total} 把',
      tracking:'把一只手放在画面内，每个手势保持约一秒。',
      manualHint:'按顺序点击手势按钮，或按 O、F、I、V、T、P 键。',
      gestureHelp:{open:'掌心朝向摄像头，五指张开。',fist:'五指收拢握拳，拳头朝向摄像头。',point:'只伸出食指，指尖朝上，其余手指弯曲。',peace:'伸出食指和中指，比出 V 字，其余手指弯曲。',thumb:'四指握紧，拇指竖直朝上。',pinch:'拇指和食指的指尖相触成环，其余三指向上伸直。'}
    },
    ja:{
      open:'パー',fist:'グー',point:'指さし',peace:'Vサイン',thumb:'親指を立てる',pinch:'OKサイン',
      challenge:'五つの鍵。六つのポーズ。一人の監視者。',round:'鍵 {n} / {total}',
      tracking:'片手を枠内に入れ、各ポーズを約1秒保ってください。',
      manualHint:'ボタンまたはキー O・F・I・V・T・P で順番を再現してください。',
      gestureHelp:{open:'手のひらをカメラに向け、指を開いてください。',fist:'親指も含めて指を握り、こぶしをカメラに向けてください。',point:'親指の隣の人さし指だけを上に伸ばし、他の3本は曲げてください。',peace:'人さし指と中指をV字に伸ばし、残りの2本は曲げてください。',thumb:'4本の指を握り、親指を上に立ててください。',pinch:'親指と人さし指で輪を作り、残りの3本は上に伸ばしてください。'}
    },
    ru:{
      open:'Ладонь',fist:'Кулак',point:'Указательный',peace:'Знак V',thumb:'Большой вверх',pinch:'Знак ОК',
      challenge:'Пять замков. Шесть жестов. Один страж.',round:'ЗАМОК {n} ИЗ {total}',
      tracking:'Держи одну руку в кадре. Задерживай каждый жест примерно на секунду.',
      manualHint:'Повторяй порядок кнопками или клавишами O, F, I, V, T и P.',
      gestureHelp:{open:'Поверни ладонь к камере и раскрой пальцы.',fist:'Сожми пальцы и большой палец в кулак и поверни его к камере.',point:'Подними только указательный палец рядом с большим; остальные три согни.',peace:'Подними указательный и средний пальцы буквой V; остальные два согни.',thumb:'Сожми четыре пальца в кулак, а большой направь вверх.',pinch:'Сделай кольцо большим и указательным пальцами; остальные три подними.'}
    },
    es:{
      open:'Palma abierta',fist:'Puño',point:'Señalar',peace:'Señal V',thumb:'Pulgar arriba',pinch:'Señal OK',
      challenge:'Cinco cerraduras. Seis gestos. Un vigilante.',round:'CERRADURA {n} DE {total}',
      tracking:'Mantén una mano en el encuadre y cada gesto durante un segundo.',
      manualHint:'Sigue el patrón con los botones o las teclas O, F, I, V, T y P.',
      gestureHelp:{open:'Muestra la palma a la cámara y abre los dedos.',fist:'Cierra los dedos y el pulgar en un puño hacia la cámara.',point:'Levanta solo el índice, junto al pulgar; dobla los otros tres.',peace:'Levanta el índice y el dedo medio en V; dobla los otros dos.',thumb:'Cierra los cuatro dedos en un puño y apunta el pulgar hacia arriba.',pinch:'Forma un círculo con el pulgar y el índice; deja los otros tres levantados.'}
    },
    ko:{
      open:'손바닥 펴기',fist:'주먹',point:'검지 펴기',peace:'V 표시',thumb:'엄지 척',pinch:'OK 표시',
      challenge:'다섯 개의 자물쇠. 여섯 동작. 한 명의 감시자.',round:'자물쇠 {n} / {total}',
      tracking:'한 손을 화면 안에 두고 각 동작을 약 1초 유지하세요.',
      manualHint:'버튼 또는 키 O, F, I, V, T, P로 순서를 따라 하세요.',
      gestureHelp:{open:'손바닥을 카메라로 향하고 손가락을 펴세요.',fist:'엄지까지 접어 주먹을 쥐고 카메라로 향하세요.',point:'엄지 옆의 검지만 위로 펴고 나머지 세 손가락은 접으세요.',peace:'검지와 중지를 V 모양으로 펴고 나머지 두 손가락은 접으세요.',thumb:'네 손가락을 접어 주먹을 쥐고 엄지를 위로 세우세요.',pinch:'엄지와 검지로 고리를 만들고 나머지 세 손가락을 위로 펴세요.'}
    }
  };
  window.FarlandRedGestures=Object.freeze({
    ids:Object.freeze(['open','fist','point','peace','thumb','pinch']),
    keys:Object.freeze({KeyO:'open',KeyF:'fist',KeyI:'point',KeyV:'peace',KeyT:'thumb',KeyP:'pinch'}),
    icons:Object.freeze(icons),patterns:Object.freeze(patterns.map(Object.freeze)),locales:Object.freeze(locales)
  });
})();
