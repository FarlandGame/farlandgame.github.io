/* Five seals, six deliberate hand shapes. Shared by camera and accessible buttons. */
(() => {
  'use strict';
  const svg=path=>'<svg viewBox="0 0 32 36" aria-hidden="true">'+path+'</svg>';
  const icons={
    open:svg('<path d="M9 31c-2-3-5-7-6-10-1-3 2-4 4-1l2 3V9c0-3 4-3 4 0v9V5c0-3 4-3 4 0v13V7c0-3 4-3 4 0v12V11c0-3 4-3 4 0v12c0 4-2 7-4 9Z"/>'),
    fist:svg('<path d="M9 31C5 26 5 23 5 18V11c0-3 5-3 5 0V9c0-3 5-3 5 0V8c0-3 5-3 5 0v2c0-3 5-3 5 0v12c0 4-2 7-4 10Z"/><path d="M10 15h12v7H12c-4 0-5-5-2-7Zm0-4v4m5-6v6m5-5v5"/>'),
    point:svg('<path d="M9 32C5 27 5 24 5 20v-4c0-3 5-3 5 0V5c0-4 5-4 5 0v13-3c0-3 5-3 5 0v2c0-3 5-3 5 0v7c0 4-2 6-4 8Z"/><path d="M10 18h10v6H10c-3 0-4-4 0-6Zm5-3v3m5-1v1"/>'),
    peace:svg('<path d="M9 32C5 28 5 24 5 21v-4c0-3 4-3 5 0L6 5c-1-4 4-5 5-1l4 12 4-12c1-4 6-3 5 1l-4 13c1-3 6-2 5 1v6c0 3-2 5-4 7Z"/><path d="M11 18h9v6h-8c-4 0-4-5-1-6Z"/>'),
    thumb:svg('<path d="M10 32C7 29 5 26 5 23v-7c0-3 5-3 5 0V5c0-4 5-4 5 0v12h9c3 0 4 3 3 5l-3 8c0 2-2 3-4 3Z"/><path d="M15 17v11m1-8h10m-10 5h9"/>'),
    pinch:svg('<path d="M12 32c-5-3-7-7-6-11l1-5c1-4 7-5 9-2l3 5c2 4-4 7-6 3l-2-4c-1-2-4-1-4 1m9-5V5c0-4 4-4 4 0v11l2-10c1-4 5-3 4 1l-2 13 3-7c1-3 5-1 3 2l-5 13c-1 3-3 5-6 5Z"/><path d="m14 19 3 4"/>')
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
      gestureHelp:{open:'چهار انگشت را کاملاً باز کن.',fist:'همهٔ انگشت‌ها را جمع کن و مشت بساز.',point:'فقط انگشت اشاره را باز کن؛ سه انگشت دیگر جمع باشند.',peace:'اشاره و انگشت میانی را به شکل V باز کن.',thumb:'چهار انگشت را جمع کن و شست را بیرون نگه دار.',pinch:'نوک شست و اشاره را به هم بچسبان؛ سه انگشت دیگر باز باشند.'}
    },
    en:{
      open:'Open palm',fist:'Fist',point:'Point',peace:'V sign',thumb:'Thumbs up',pinch:'OK pinch',
      challenge:'Five locks. Six gestures. One watcher.',round:'LOCK {n} OF {total}',
      tracking:'Keep one hand in frame. Hold each gesture for about a second.',
      manualHint:'Use the buttons or keys O, F, I, V, T and P to follow the pattern.',
      gestureHelp:{open:'Extend all four fingers.',fist:'Curl your fingers into a closed fist.',point:'Extend only your index finger; curl the other three.',peace:'Extend your index and middle fingers in a V.',thumb:'Curl all four fingers and keep your thumb extended.',pinch:'Touch your thumb and index fingertips; keep the other three fingers open.'}
    },
    ja:{
      open:'パー',fist:'グー',point:'指さし',peace:'Vサイン',thumb:'親指を立てる',pinch:'OKサイン',
      challenge:'五つの鍵。六つのポーズ。一人の監視者。',round:'鍵 {n} / {total}',
      tracking:'片手を枠内に入れ、各ポーズを約1秒保ってください。',
      manualHint:'ボタンまたはキー O・F・I・V・T・P で順番を再現してください。',
      gestureHelp:{open:'4本の指をすべて伸ばしてください。',fist:'指を曲げて、握りこぶしを作ってください。',point:'人さし指だけを伸ばし、他の3本は曲げてください。',peace:'人さし指と中指をV字に伸ばしてください。',thumb:'4本の指を曲げ、親指を伸ばしてください。',pinch:'親指と人さし指の先を合わせ、残りの3本は伸ばしてください。'}
    },
    ru:{
      open:'Ладонь',fist:'Кулак',point:'Указательный',peace:'Знак V',thumb:'Большой вверх',pinch:'Знак ОК',
      challenge:'Пять замков. Шесть жестов. Один страж.',round:'ЗАМОК {n} ИЗ {total}',
      tracking:'Держи одну руку в кадре. Задерживай каждый жест примерно на секунду.',
      manualHint:'Повторяй порядок кнопками или клавишами O, F, I, V, T и P.',
      gestureHelp:{open:'Выпрями все четыре пальца.',fist:'Согни пальцы в закрытый кулак.',point:'Выпрями только указательный палец, остальные три согни.',peace:'Выпрями указательный и средний пальцы буквой V.',thumb:'Согни четыре пальца, а большой оставь выпрямленным.',pinch:'Соедини кончики большого и указательного пальцев; остальные три выпрями.'}
    },
    es:{
      open:'Palma abierta',fist:'Puño',point:'Señalar',peace:'Señal V',thumb:'Pulgar arriba',pinch:'Señal OK',
      challenge:'Cinco cerraduras. Seis gestos. Un vigilante.',round:'CERRADURA {n} DE {total}',
      tracking:'Mantén una mano en el encuadre y cada gesto durante un segundo.',
      manualHint:'Sigue el patrón con los botones o las teclas O, F, I, V, T y P.',
      gestureHelp:{open:'Estira los cuatro dedos.',fist:'Dobla los dedos para cerrar el puño.',point:'Estira solo el índice y dobla los otros tres dedos.',peace:'Estira el índice y el dedo medio formando una V.',thumb:'Dobla los cuatro dedos y mantén el pulgar extendido.',pinch:'Junta las puntas del pulgar y el índice; mantén los otros tres dedos abiertos.'}
    },
    ko:{
      open:'손바닥 펴기',fist:'주먹',point:'검지 펴기',peace:'V 표시',thumb:'엄지 척',pinch:'OK 표시',
      challenge:'다섯 개의 자물쇠. 여섯 동작. 한 명의 감시자.',round:'자물쇠 {n} / {total}',
      tracking:'한 손을 화면 안에 두고 각 동작을 약 1초 유지하세요.',
      manualHint:'버튼 또는 키 O, F, I, V, T, P로 순서를 따라 하세요.',
      gestureHelp:{open:'네 손가락을 모두 펴세요.',fist:'손가락을 접어 주먹을 쥐세요.',point:'검지만 펴고 나머지 세 손가락은 접으세요.',peace:'검지와 중지를 V 모양으로 펴세요.',thumb:'네 손가락을 접고 엄지는 펴세요.',pinch:'엄지와 검지 끝을 맞대고 나머지 세 손가락은 펴세요.'}
    }
  };
  window.FarlandRedGestures=Object.freeze({
    ids:Object.freeze(['open','fist','point','peace','thumb','pinch']),
    keys:Object.freeze({KeyO:'open',KeyF:'fist',KeyI:'point',KeyV:'peace',KeyT:'thumb',KeyP:'pinch'}),
    icons:Object.freeze(icons),patterns:Object.freeze(patterns.map(Object.freeze)),locales:Object.freeze(locales)
  });
})();
