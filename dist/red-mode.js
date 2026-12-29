/* The crimson door: optional, local-camera puzzle and a complete pointer/keyboard route. */
(() => {
  'use strict';
  const copy = {
    fa: {
      door:'دروازهٔ سرخ', selected:'تم رنگی قرمز انتخاب شد', whisper:'چیزی آن‌طرفِ صفحه بیدار شده است.',
      enter:'باز کردن دروازه', sure:'مطمئنی؟', yes:'آره، مطمئنم', back:'برگشت', warning:'اگر ادامه بدهی، او هم تو را می‌بیند.',
      watcher:'نگهبان بیدار است', eyeHint:'نزدیک‌تر بیا. او نگاهت را دنبال می‌کند.', signal:'سیگنال دست',
      challenge:'سه قفل. یک نگهبان.', choose:'الگو را با دستت اجرا کن، یا با دکمه‌ها قفل را باز کن.',
      camera:'فعال‌کردن دوربین', manual:'بدون دوربین بازی کن', privacy:'تصویر دوربین فقط روی دستگاه تو پردازش می‌شود؛ هیچ تصویری ارسال یا ذخیره نمی‌شود.',
      requesting:'اجازهٔ دوربین را در مرورگر انتخاب کن…', loading:'در حال آماده‌کردن تشخیص دست…',
      tracking:'دستت را داخل قاب بگیر. هر حالت را کمی نگه دار.', noHand:'یک دست را داخل قاب بیاور.',
      unavailable:'دوربین در دسترس نیست. با دکمه‌ها ادامه بده.', denied:'دوربین فعال نشد. همان چالش با دکمه‌ها آماده است.',
      modelError:'تشخیص دست بارگیری نشد. با دکمه‌ها ادامه بده.', paused:'دوربین متوقف شد. با دکمه‌ها ادامه بده یا دوباره فعالش کن.',
      retry:'تلاش دوباره با دوربین', switch:'ادامه با دکمه‌ها', round:'قفل {n} از ۳', pattern:'الگو را از چپ به راست دنبال کن.',
      open:'کف دست باز', fist:'مشت', next:'حرکت بعدی: {pose}', manualHint:'روی حرکت درست بزن؛ کلید O برای دست باز و F برای مشت هم کار می‌کند.',
      correct:'درست است. او عصبانی‌تر شد.', unlocked:'قفل باز شد. آمادهٔ الگوی بعدی باش.',
      wrong:'حرکت اشتباه. یک قفل به عقب برگشتی.', firstWrong:'حرکت اشتباه. این قفل دوباره بسته شد.',
      victory:'قفل آخر شکست.', welcome:'به جهان فارلند خوش آمدی.',
      error:'تصویر نمایش داده نشد. با دکمه‌ها ادامه بده.', lockLabel:'قفل‌های بازشده'
    },
    en: {
      door:'THE CRIMSON DOOR', selected:'Red color theme selected', whisper:'Something on the other side has awakened.',
      enter:'Open the gate', sure:'Are you sure?', yes:'Yes, I’m sure', back:'Go back', warning:'If you go further, it sees you too.',
      watcher:'THE WATCHER IS AWAKE', eyeHint:'Come closer. It follows your gaze.', signal:'HAND SIGNAL',
      challenge:'Three locks. One watcher.', choose:'Perform the pattern with your hand, or use the buttons to unlock the door.',
      camera:'Enable camera', manual:'Play without camera', privacy:'Camera images are processed only on your device. Nothing is sent or saved.',
      requesting:'Choose camera permission in your browser…', loading:'Preparing hand tracking…',
      tracking:'Keep one hand in frame. Hold each pose briefly.', noHand:'Bring one hand into the frame.',
      unavailable:'Camera unavailable. Continue with the buttons.', denied:'Camera was not enabled. The same challenge is ready with buttons.',
      modelError:'Hand tracking could not load. Continue with the buttons.', paused:'Camera stopped. Use the buttons or enable it again.',
      retry:'Try camera again', switch:'Use buttons instead', round:'LOCK {n} OF 3', pattern:'Follow the pattern from left to right.',
      open:'Open palm', fist:'Fist', next:'Next: {pose}', manualHint:'Choose the correct pose. Keyboard: O for open palm, F for fist.',
      correct:'Correct. Its anger is growing.', unlocked:'Lock opened. Get ready for the next pattern.',
      wrong:'Wrong gesture. You went back one lock.', firstWrong:'Wrong gesture. This lock has reset.',
      victory:'The final lock is broken.', welcome:'Welcome to Farland’s world.',
      error:'Visuals unavailable. Continue with the buttons.', lockLabel:'Locks opened'
    },
    zh: {
      door:'猩红之门', selected:'已选择红色主题', whisper:'屏幕那头，有什么东西醒了。',
      enter:'打开大门', sure:'确定要继续吗？', yes:'确定，继续', back:'返回', warning:'再往前走，它也会看见你。',
      watcher:'守望者醒了', eyeHint:'再靠近一点。它的目光正追随着你。', signal:'手势信号',
      challenge:'三把锁，一名守望者。', choose:'按顺序做出手势，或点击按钮开锁。',
      camera:'开启摄像头', manual:'不用摄像头，改用按钮', privacy:'摄像头画面仅在你的设备上处理，不会上传或保存。',
      requesting:'请在浏览器中选择是否允许访问摄像头…', loading:'正在准备手势识别…',
      tracking:'把一只手放在画面内，每个手势保持片刻。', noHand:'请把一只手放在画面内。',
      unavailable:'摄像头不可用。请用按钮继续。', denied:'摄像头未开启。你仍然可以用按钮完成挑战。',
      modelError:'手势识别加载失败。请用按钮继续。', paused:'摄像头已暂停。请用按钮继续，或重新开启摄像头。',
      retry:'重试摄像头', switch:'改用按钮', round:'第 {n} 把锁，共 {total} 把', pattern:'从左到右依次做出手势。',
      open:'张开手掌', fist:'握拳', next:'下一个手势：{pose}', manualHint:'点击对应的手势，或按 O 键张开手掌，按 F 键握拳。',
      correct:'对了。它更愤怒了。', unlocked:'锁开了。准备好下一组手势。',
      wrong:'手势错误。你退回了上一把锁。', firstWrong:'手势错误。这把锁又锁上了。',
      victory:'最后一把锁碎了。', welcome:'欢迎来到 Farland 的世界。',
      error:'画面无法显示。请使用按钮继续。', lockLabel:'已打开的锁'
    },
    ja: {
      door:'深紅の扉', selected:'赤のカラーテーマを選択しました', whisper:'画面の向こうで、何かが目を覚ました。',
      enter:'扉を開ける', sure:'本当に進みますか？', yes:'はい、進みます', back:'戻る', warning:'先へ進めば、向こうからも見られる。',
      watcher:'監視者が目覚めた', eyeHint:'近づいて。視線があなたを追っている。', signal:'ハンドシグナル',
      challenge:'三つの鍵。一人の監視者。', choose:'手でパターンを再現するか、ボタンで鍵を開けてください。',
      camera:'カメラを有効にする', manual:'カメラなしで遊ぶ', privacy:'カメラ画像はこの端末内だけで処理され、送信も保存もされません。',
      requesting:'ブラウザーでカメラの許可を選んでください…', loading:'手の認識を準備しています…',
      tracking:'片手を枠内に入れ、各ポーズを少し保ってください。', noHand:'片手を枠の中に入れてください。',
      unavailable:'カメラを利用できません。ボタンで続けてください。', denied:'カメラは有効になりませんでした。ボタンで同じチャレンジを遊べます。',
      modelError:'手の認識を読み込めませんでした。ボタンで続けてください。', paused:'カメラを停止しました。ボタンで続けるか、再度有効にしてください。',
      retry:'カメラを再試行', switch:'ボタン操作に切り替える', round:'鍵 {n} / 3', pattern:'左から右へパターンを再現してください。',
      open:'パー', fist:'グー', next:'次：{pose}', manualHint:'正しいポーズを押してください。キーボードでは O がパー、F がグーです。',
      correct:'正解。怒りが増している。', unlocked:'鍵が開いた。次のパターンに備えて。',
      wrong:'違うポーズです。一つ前の鍵に戻りました。', firstWrong:'違うポーズです。この鍵がリセットされました。',
      victory:'最後の鍵が壊れた。', welcome:'ファーランドの世界へようこそ。',
      error:'映像を表示できません。ボタンで進めてください。', lockLabel:'開いた鍵'
    },
    ru: {
      door:'БАГРОВАЯ ДВЕРЬ', selected:'Выбрана красная цветовая тема', whisper:'По ту сторону экрана что-то проснулось.',
      enter:'Открыть врата', sure:'Ты уверен?', yes:'Да, я уверен', back:'Назад', warning:'Если пойдёшь дальше, оно тоже тебя увидит.',
      watcher:'СТРАЖ ПРОСНУЛСЯ', eyeHint:'Подойди ближе. Его взгляд следит за тобой.', signal:'СИГНАЛ РУКИ',
      challenge:'Три замка. Один страж.', choose:'Повтори последовательность рукой или открой замки кнопками.',
      camera:'Включить камеру', manual:'Играть без камеры', privacy:'Изображение обрабатывается только на твоём устройстве. Ничего не отправляется и не сохраняется.',
      requesting:'Выбери разрешение камеры в браузере…', loading:'Подготовка распознавания руки…',
      tracking:'Держи одну руку в кадре. Ненадолго задерживай каждый жест.', noHand:'Покажи одну руку в рамке.',
      unavailable:'Камера недоступна. Продолжи с кнопками.', denied:'Камера не включена. Та же задача доступна с кнопками.',
      modelError:'Не удалось загрузить распознавание руки. Используй кнопки.', paused:'Камера остановлена. Используй кнопки или включи её снова.',
      retry:'Попробовать камеру снова', switch:'Перейти к кнопкам', round:'ЗАМОК {n} ИЗ 3', pattern:'Повторяй последовательность слева направо.',
      open:'Ладонь', fist:'Кулак', next:'Дальше: {pose}', manualHint:'Выбери правильный жест. На клавиатуре: O — ладонь, F — кулак.',
      correct:'Верно. Его гнев растёт.', unlocked:'Замок открыт. Приготовься к следующей последовательности.',
      wrong:'Неверный жест. Ты вернулся на один замок назад.', firstWrong:'Неверный жест. Этот замок снова закрыт.',
      victory:'Последний замок сломан.', welcome:'Добро пожаловать в мир Farland.',
      error:'Изображение недоступно. Продолжай с помощью кнопок.', lockLabel:'Открытые замки'
    },
    es: {
      door:'LA PUERTA CARMESÍ', selected:'Tema de color rojo seleccionado', whisper:'Algo al otro lado de la pantalla ha despertado.',
      enter:'Abrir la puerta', sure:'¿Estás seguro?', yes:'Sí, estoy seguro', back:'Volver', warning:'Si sigues adelante, también podrá verte.',
      watcher:'EL VIGILANTE HA DESPERTADO', eyeHint:'Acércate. Su mirada te sigue.', signal:'SEÑAL DE LA MANO',
      challenge:'Tres cerraduras. Un vigilante.', choose:'Repite el patrón con tu mano o usa los botones para abrir la puerta.',
      camera:'Activar cámara', manual:'Jugar sin cámara', privacy:'Las imágenes se procesan solo en tu dispositivo. No se envían ni se guardan.',
      requesting:'Elige el permiso de cámara en tu navegador…', loading:'Preparando el reconocimiento de la mano…',
      tracking:'Mantén una mano en el encuadre y cada gesto durante un momento.', noHand:'Pon una mano dentro del encuadre.',
      unavailable:'Cámara no disponible. Continúa con los botones.', denied:'La cámara no se activó. El mismo reto está listo con botones.',
      modelError:'No se pudo cargar el reconocimiento. Continúa con los botones.', paused:'Cámara detenida. Usa los botones o actívala de nuevo.',
      retry:'Reintentar cámara', switch:'Usar botones', round:'CERRADURA {n} DE 3', pattern:'Sigue el patrón de izquierda a derecha.',
      open:'Palma abierta', fist:'Puño', next:'Siguiente: {pose}', manualHint:'Elige el gesto correcto. Teclado: O para palma abierta y F para puño.',
      correct:'Correcto. Su ira crece.', unlocked:'Cerradura abierta. Prepárate para el siguiente patrón.',
      wrong:'Gesto incorrecto. Has retrocedido una cerradura.', firstWrong:'Gesto incorrecto. Esta cerradura se ha reiniciado.',
      victory:'La última cerradura se ha roto.', welcome:'Bienvenido al mundo de Farland.',
      error:'No se puede mostrar la imagen. Continúa con los botones.', lockLabel:'Cerraduras abiertas'
    },
    ko: {
      door:'진홍빛 문', selected:'빨간색 테마가 선택되었습니다', whisper:'화면 너머에서 무언가 깨어났습니다.',
      enter:'문 열기', sure:'정말 들어가시겠습니까?', yes:'네, 들어가겠습니다', back:'돌아가기', warning:'더 다가가면, 그것도 당신을 보게 됩니다.',
      watcher:'감시자가 깨어났습니다', eyeHint:'가까이 오세요. 시선이 당신을 따라갑니다.', signal:'손 신호',
      challenge:'세 개의 자물쇠. 한 명의 감시자.', choose:'손으로 순서를 따라 하거나 버튼으로 자물쇠를 여세요.',
      camera:'카메라 켜기', manual:'카메라 없이 플레이', privacy:'카메라 영상은 기기 안에서만 처리되며 전송하거나 저장하지 않습니다.',
      requesting:'브라우저에서 카메라 권한을 선택하세요…', loading:'손 인식을 준비하는 중…',
      tracking:'한 손을 화면 안에 두고 각 동작을 잠시 유지하세요.', noHand:'한 손을 화면 안에 보여 주세요.',
      unavailable:'카메라를 사용할 수 없습니다. 버튼으로 계속하세요.', denied:'카메라가 켜지지 않았습니다. 같은 도전을 버튼으로 진행할 수 있습니다.',
      modelError:'손 인식을 불러오지 못했습니다. 버튼으로 계속하세요.', paused:'카메라가 꺼졌습니다. 버튼을 사용하거나 다시 켜세요.',
      retry:'카메라 다시 시도', switch:'버튼으로 전환', round:'자물쇠 {n} / 3', pattern:'왼쪽에서 오른쪽 순서로 따라 하세요.',
      open:'손바닥 펴기', fist:'주먹', next:'다음: {pose}', manualHint:'맞는 동작을 누르세요. 키보드 O는 손바닥, F는 주먹입니다.',
      correct:'정답. 분노가 커지고 있습니다.', unlocked:'자물쇠가 열렸습니다. 다음 순서를 준비하세요.',
      wrong:'틀린 동작입니다. 이전 자물쇠로 돌아갔습니다.', firstWrong:'틀린 동작입니다. 이 자물쇠가 초기화되었습니다.',
      victory:'마지막 자물쇠가 부서졌습니다.', welcome:'Farland의 세계에 오신 것을 환영합니다.',
      error:'화면을 표시할 수 없습니다. 버튼으로 계속하세요.', lockLabel:'열린 자물쇠'
    }
  };
  const handHints={
    fa:'دستت را حرکت بده. نگاهش دست تو را دنبال می‌کند.',
    en:'Move your hand. Its gaze follows your hand.',
    zh:'动一动手。它的目光会跟着你的手移动。',
    ja:'手を動かして。視線があなたの手を追っている。',
    ru:'Двигай рукой. Его взгляд следит за твоей рукой.',
    es:'Mueve la mano. Su mirada sigue tu mano.',
    ko:'손을 움직여 보세요. 시선이 손을 따라갑니다.'
  };
  const strikeCopy={
    fa:{eyeStrike:'به چشمش ضربه زدی. یک قفل به عقب برگشتی.',eyeFirstStrike:'به چشمش ضربه زدی. این الگو از اول شروع می‌شود.'},
    en:{eyeStrike:'You struck its eye. One lock back.',eyeFirstStrike:'You struck its eye. Start this pattern again.'},
    zh:{eyeStrike:'你碰到了它的眼睛。退回上一把锁。',eyeFirstStrike:'你碰到了它的眼睛。这组手势要从头再来。'},
    ja:{eyeStrike:'目を叩いた。一つ前の鍵に戻された。',eyeFirstStrike:'目を叩いた。このパターンを最初から。'},
    ru:{eyeStrike:'Ты ударил его по глазу. На один замок назад.',eyeFirstStrike:'Ты ударил его по глазу. Начни этот узор заново.'},
    es:{eyeStrike:'Le golpeaste el ojo. Retrocedes una cerradura.',eyeFirstStrike:'Le golpeaste el ojo. Repite este patrón desde el principio.'},
    ko:{eyeStrike:'눈을 때렸어요. 자물쇠 하나만큼 되돌아갑니다.',eyeFirstStrike:'눈을 때렸어요. 이 패턴을 처음부터 다시 하세요.'}
  };
  const finaleCopy={
    fa:{clownLoading:'ویدیوی دلقک در حال آماده‌شدن است…',clownBuffering:'در حال دریافت ادامهٔ ویدیو…',clownBlocked:'برای پخش دلقک یک بار بزن.',clownFailed:'ویدیو پخش نشد. دوباره تلاش کن.',clownPlay:'پخش دلقک',clownRetry:'تلاش دوباره'},
    en:{clownLoading:'Preparing the clown video…',clownBuffering:'Loading the rest of the video…',clownBlocked:'Tap once to play the clown.',clownFailed:'The video could not play. Try again.',clownPlay:'Play clown video',clownRetry:'Try again'},
    zh:{clownLoading:'正在准备小丑的影片…',clownBuffering:'正在缓冲影片…',clownBlocked:'点击播放小丑的影片。',clownFailed:'影片播放失败，请重试。',clownPlay:'播放小丑影片',clownRetry:'重试'},
    ja:{clownLoading:'ピエロの動画を準備しています…',clownBuffering:'動画の続きを読み込んでいます…',clownBlocked:'タップしてピエロを再生してください。',clownFailed:'動画を再生できませんでした。再試行してください。',clownPlay:'動画を再生',clownRetry:'再試行'},
    ru:{clownLoading:'Подготовка видео с клоуном…',clownBuffering:'Загрузка продолжения видео…',clownBlocked:'Нажми, чтобы запустить видео.',clownFailed:'Не удалось воспроизвести видео. Попробуй снова.',clownPlay:'Включить видео',clownRetry:'Попробовать снова'},
    es:{clownLoading:'Preparando el vídeo del payaso…',clownBuffering:'Cargando el resto del vídeo…',clownBlocked:'Pulsa para reproducir el payaso.',clownFailed:'No se pudo reproducir el vídeo. Inténtalo de nuevo.',clownPlay:'Reproducir vídeo',clownRetry:'Reintentar'},
    ko:{clownLoading:'광대 영상을 준비하고 있어요…',clownBuffering:'나머지 영상을 불러오고 있어요…',clownBlocked:'눌러서 광대 영상을 재생하세요.',clownFailed:'영상을 재생하지 못했어요. 다시 시도하세요.',clownPlay:'영상 재생',clownRetry:'다시 시도'}
  };
  const guide=window.FarlandRedGestures;
  const patterns=guide?.patterns || [['open','fist','open'], ['fist','open','fist','open'], ['fist','open','fist','open','fist']];
  const palm = '<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M9 31c-2-3-5-7-6-10-1-3 2-4 4-1l2 3V9c0-3 4-3 4 0v9V5c0-3 4-3 4 0v13V7c0-3 4-3 4 0v12V11c0-3 4-3 4 0v12c0 4-2 7-4 9Z"/></svg>';
  const fist = '<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M9 31C5 26 5 23 5 18V11c0-3 5-3 5 0V9c0-3 5-3 5 0V8c0-3 5-3 5 0v2c0-3 5-3 5 0v12c0 4-2 7-4 10Z"/><path d="M10 15h12v7H12c-4 0-5-5-2-7Zm0-4v4m5-6v6m5-5v5"/></svg>';
  const poses=guide?.ids || ['open','fist'],icons=guide?.icons || {open:palm,fist};
  const keys=guide?.keys || {KeyO:'open',KeyF:'fist'};
  const thresholdCopy={
    fa:{horrorTitle:'این تم ترسناکه‌ها!',horrorSure:'مطمئنییی؟',finalYes:'آره، ادامه بده'},
    en:{horrorTitle:'This theme is terrifying.',horrorSure:'Still absolutely sure?',finalYes:'Yes, take me in'},
    zh:{horrorTitle:'这个主题很吓人！',horrorSure:'真的确定要继续吗？',finalYes:'确定，带我进去'},
    ja:{horrorTitle:'このテーマは怖いですよ。',horrorSure:'本当に、本当に進みますか？',finalYes:'はい、進みます'},
    ru:{horrorTitle:'Эта тема пугающая!',horrorSure:'Точно-точно продолжить?',finalYes:'Да, продолжить'},
    es:{horrorTitle:'¡Este tema da miedo!',horrorSure:'¿De verdad estás seguro?',finalYes:'Sí, quiero seguir'},
    ko:{horrorTitle:'이 테마는 무서워요!',horrorSure:'정말, 정말 들어가시겠어요?',finalYes:'네, 계속할게요'}
  };
  const door='<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M7 32V5l18-3v30M4 32h24M11 8l10-2v23l-10 1Z"/><path d="M17 18h1"/></svg>';
  const lock = '<svg viewBox="0 0 40 48" aria-hidden="true"><path class="red-lock-shackle" d="M10 21V13a10 10 0 0 1 20 0v8"/><rect x="5" y="21" width="30" height="23" rx="2"/><path d="M20 29v8"/></svg>';
  const clamp = (n,a=0,b=1) => Math.min(b,Math.max(a,n));
  const backLabel={
    fa:'برگشت به تم‌ها',en:'Go back to themes',ja:'テーマに戻る',zh:'返回主题选择',
    ru:'Назад к темам',es:'Volver a los temas',ko:'테마로 돌아가기'
  };
  const keyFor=Object.fromEntries(Object.entries(keys).map(([code,pose])=>[pose,code.slice(3)]));

  window.createFarlandRedMode = function ({root,canvas,lang='fa',reduced=false,sound=true,onExit,onBack,onPhase}) {
    const c={...(copy[lang] || copy.en),...(thresholdCopy[lang]||thresholdCopy.en),...(guide?.locales[lang] || guide?.locales.en || {}),...(strikeCopy[lang]||strikeCopy.en),...(finaleCopy[lang]||finaleCopy.en)};
    let phase='idle', born=performance.now(), phaseAt=born, hiddenAt=0, raf=0, lastDraw=0;
    let dead=false, ready=false, stage=0, step=0, mode='choice', accepting=false, feedbackUntil=0, hitAt=-1e6;
    let tracker, snapshot, cameraRequest=0, cutSound=0, peelSound=0, eyeShown=false, cameraGuard=null;
    let eyeStrikeAt=-1e6,eyeHits=0,inputBlockedUntil=0,inputResume=0,inputGeneration=0,guardAfterPause=null,handPose=null;
    let mistakeAt=-1e6,unlockAt=-1e6,pausedButton=null;
    const pointer={x:.4,y:.5,active:false}, hoverPointer={x:.4,y:.5,active:false}, handGaze={x:.5,y:.5,seenAt:-1e9}, timers=new Set(), listeners=[];
    const layer=document.createElement('div');layer.className='red-experience';layer.lang=lang;layer.dir=lang==='fa'?'rtl':'ltr';
    layer.innerHTML=`
      <canvas class="red-stage" aria-hidden="true" hidden></canvas>
      <div class="red-eye-interference" aria-hidden="true"></div>
      <button type="button" class="red-return" data-red-return aria-keyshortcuts="Escape" aria-label="${backLabel[lang]||backLabel.en}" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>${c.back}
      </button>
      <section class="red-selection">
        <div class="red-choice-heading" aria-live="polite"><p class="red-eyebrow">${c.door}</p><h2 class="red-title" tabindex="-1">${c.selected}</h2><p class="red-whisper">${c.whisper}</p></div>
        <div class="red-door-action"><p class="red-confirm-question" hidden>${c.sure}</p><div class="red-entry-wrap">
          <button type="button" class="red-enter" data-red-enter disabled><span>${c.enter}</span>${door}</button>
          <canvas class="red-peel-canvas" aria-hidden="true"></canvas>
        </div><button type="button" class="red-back" data-red-back hidden>${c.back}</button></div>
      </section>
      <section class="red-eye-interface" hidden>
        <header class="red-eye-heading"><p class="red-eyebrow">FARLAND / 01</p><h2 tabindex="-1">${c.watcher}</h2><p>${c.eyeHint}</p></header>
        <aside class="red-console" aria-label="${c.signal}">
          <div class="red-console-top"><span class="red-signal-dot" aria-hidden="true"></span><span>${c.signal}</span><span class="red-console-number" aria-hidden="true">01—${String(patterns.length).padStart(2,'0')}</span></div>
          <div class="red-locks" role="img" aria-label="${c.lockLabel}: 0 / ${patterns.length}">${lock.repeat(patterns.length)}</div>
          <div class="red-camera-choice"><h3>${c.challenge}</h3><p>${c.choose}</p><button type="button" class="red-primary" data-red-camera>${c.camera}</button><button type="button" class="red-secondary" data-red-manual>${c.manual}</button><p class="red-privacy">${c.privacy}</p></div>
          <div class="red-puzzle" hidden>
            <div class="red-video-frame" hidden><video muted playsinline autoplay aria-label="${c.signal}"></video><canvas class="red-hand-points" width="256" height="192" aria-hidden="true"></canvas><span class="red-video-corners" aria-hidden="true"></span><span class="red-pose-label" aria-hidden="true"></span><span class="red-hold-meter" aria-hidden="true"><i></i></span></div>
            <p class="red-round"></p><p class="red-pattern-instruction">${c.pattern}</p><ol class="red-pattern" dir="ltr"></ol><div class="red-next-move"><span class="red-next-icon" aria-hidden="true"></span><div><p class="red-next" role="status" aria-atomic="true"></p><p class="red-gesture-help"></p></div></div>
            <div class="red-manual-controls">${poses.map(pose=>`<button type="button" data-pose="${pose}" aria-keyshortcuts="${keyFor[pose]}">${icons[pose]}<span>${c[pose]}</span></button>`).join('')}</div>
            <p class="red-input-hint"></p><button type="button" class="red-mode-switch" data-red-mode></button>
          </div>
          <p class="red-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
        </aside>
      </section>
      <div class="red-victory" hidden><h2 tabindex="-1">${c.victory}</h2></div>
      <aside class="red-console red-finale-loading" data-red-finale-status hidden style="left:50%;right:auto;top:auto;bottom:15%;transform:translateX(-50%);width:min(84%,420px);box-sizing:border-box;text-align:center;z-index:8">
        <p role="status" aria-live="polite" style="font-size:16px;line-height:1.7;margin:0 0 12px" data-red-finale-message></p>
        <button type="button" class="red-primary" data-red-finale-retry style="font-size:16px;margin:0" hidden>${c.clownRetry}</button>
        <button type="button" class="red-back" data-red-finale-back hidden>${c.back}</button>
      </aside>`;
    root.append(layer);
    const $=selector=>layer.querySelector(selector);
    const stageCanvas=$('.red-stage'),selection=$('.red-selection'),entry=$('[data-red-enter]'),back=$('[data-red-back]');
    const returnButton=$('[data-red-return]'),poseButtons=[...layer.querySelectorAll('[data-pose]')];
    const eyeUI=$('.red-eye-interface'),cameraChoice=$('.red-camera-choice'),puzzle=$('.red-puzzle'),feedback=$('.red-feedback');
    const finaleStatus=$('[data-red-finale-status]'),finaleMessage=$('[data-red-finale-message]'),finaleRetry=$('[data-red-finale-retry]'),finaleBack=$('[data-red-finale-back]');
    const video=$('video'),videoFrame=$('.red-video-frame'),handCanvas=$('.red-hand-points'),handCtx=handCanvas.getContext('2d');
    const audio=window.createFarlandRedAudio?.();
    let visual,seal,finale;
    if(!reduced){
      try {seal=window.createFarlandRedSeal?.($('.red-peel-canvas'),{label:c.door});} catch { /* Leave the door usable. */ }
    }
    function prepareEye(){
      if(visual||dead)return;
      try{visual=window.createFarlandRedVisuals?.(stageCanvas,{reduced});}
      catch{layer.classList.add('red-render-fallback');}
    }
    function prepareFinale(){
      try {
        finale=window.createFarlandRedFinale?.(stageCanvas,{reduced,onMediaTime:seconds=>audio?.syncClownTrack?.(seconds),onCue(name){
          if(dead||phase!=='finale')return;
          if(name==='clownRetreat')audio?.setMood('off');
          audio?.cue(name);
        }});
      } catch (_) { /* The portfolio remains reachable if video or canvas is unavailable. */ }
      finale?.prepare().catch(()=>{});
    }
    function wake(){
      if(!dead&&!hiddenAt&&!raf)raf=requestAnimationFrame(frame);
    }
    function releaseSnapshot(){
      if(snapshot){snapshot.width=snapshot.height=1;snapshot=null;}
    }
    function leave(){
      if(dead||!onBack)return;
      onBack();
      root.querySelector('[data-theme="red"]')?.focus({preventScroll:true});
    }
    function listen(target,name,fn,opts){target.addEventListener(name,fn,opts);listeners.push(()=>target.removeEventListener(name,fn,opts));}
    function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(!dead)fn();},ms);timers.add(id);return id;}
    function say(text,hold=0){
      if(feedback.textContent!==text)feedback.textContent=text;
      feedbackUntil=performance.now()+hold;
    }
    function setAccepting(value){
      accepting=!!value&&!dead&&phase==='eye'&&!document.hidden&&['camera','manual'].includes(mode)&&performance.now()>=inputBlockedUntil;
      if(!accepting&&poseButtons.includes(document.activeElement))pausedButton=document.activeElement;
      for(const button of poseButtons)button.disabled=!accepting;
      if(accepting&&pausedButton){
        if(mode==='manual'&&document.activeElement===document.body)pausedButton.focus({preventScroll:true});
        pausedButton=null;
      }
    }
    function cancelInputResume(){
      inputGeneration++;
      if(inputResume){clearTimeout(inputResume);timers.delete(inputResume);inputResume=0;}
    }
    function refreshInput(){
      cancelInputResume();setAccepting(false);
      if(dead||phase!=='eye'||document.hidden||!['camera','manual'].includes(mode))return;
      const version=inputGeneration;
      const resume=()=>{
        inputResume=0;
        if(dead||version!==inputGeneration||phase!=='eye'||stage>=patterns.length||document.hidden||!['camera','manual'].includes(mode))return;
        // A held hand must not become an instant second mistake after the hit.
        cameraGuard=guardAfterPause&&patterns[stage][step]!==guardAfterPause?guardAfterPause:null;
        guardAfterPause=null;tracker?.resetPose?.();setAccepting(true);
      };
      const delay=inputBlockedUntil-performance.now();
      if(delay>0)inputResume=later(resume,Math.ceil(delay)+1);else resume();
    }
    function pauseInput(ms,pose=null){
      inputBlockedUntil=performance.now()+ms;guardAfterPause=pose;refreshInput();
    }
    function resize(){
      const w=root.clientWidth,h=root.clientHeight;
      if(phase==='finale')finale?.resize(w,h);
      else visual?.resize(w,h);
      if(seal&&!ready){
        const entryY=entry.getBoundingClientRect().top-root.getBoundingClientRect().top;
        seal.resize(entry.clientWidth,entry.clientHeight,h-entryY+60);
      }
      wake();
    }
    function setPhase(next){
      phase=next;phaseAt=performance.now();root.dataset.redPhase=next;layer.dataset.phase=next;
      if(next!=='eye'){
        cancelInputResume();inputBlockedUntil=0;guardAfterPause=null;setAccepting(false);
        root.classList.remove('red-eye-struck');layer.style.removeProperty('--red-eye-proximity');
      }
      const choosing=['selected','confirm','warning'].includes(next);selection.hidden=!choosing;stageCanvas.hidden=choosing;
      eyeUI.hidden=next!=='eye'||!eyeShown;$('.red-victory').hidden=next!=='victory';
      finaleStatus.hidden=true;
      returnButton.hidden=!onBack||next==='confirm'||next==='warning';
      onPhase?.();wake();
    }
    function updateFinaleStatus(){
      const state=finale?.state();
      const status=state?.playbackStatus;
      const failed=status==='error'||status==='blocked';
      const waiting=status==='loading'||status==='buffering';
      finaleStatus.hidden=phase!=='finale'||(!failed&&!(waiting&&state.waitingSeconds>=1));
      returnButton.hidden=!onBack||failed||state.canRetry;
      if(finaleStatus.hidden)return;
      const message=status==='error'?c.clownFailed:status==='blocked'?c.clownBlocked:status==='buffering'?c.clownBuffering:c.clownLoading;
      if(finaleMessage.textContent!==message)finaleMessage.textContent=message;
      finaleRetry.hidden=!state.canRetry;
      finaleBack.hidden=!onBack||!(failed||state.canRetry);
      const label=status==='blocked'?c.clownPlay:c.clownRetry;
      if(finaleRetry.textContent!==label)finaleRetry.textContent=label;
    }
    function shake(stronger=false){if(reduced)return;root.classList.remove('red-impact','red-deep-impact');void root.offsetWidth;root.classList.add('red-impact');if(stronger)root.classList.add('red-deep-impact');later(()=>root.classList.remove('red-impact','red-deep-impact'),450);}
    function capture(){
      const result=document.createElement('canvas');result.width=stageCanvas.width;result.height=stageCanvas.height;
      const context=result.getContext('2d');context.drawImage(canvas,0,0,result.width,result.height);
      const bounds=root.getBoundingClientRect(),scale=result.width/bounds.width;context.scale(scale,scale);
      const title=$('.red-title'),r=title.getBoundingClientRect(),font=getComputedStyle(title);
      context.font=font.font;context.textAlign='center';context.textBaseline='middle';context.fillStyle='#f0ddd2';context.direction=layer.dir;
      context.fillText(title.textContent,r.x-bounds.x+r.width/2,r.y-bounds.y+r.height/2,r.width);
      const b=entry.getBoundingClientRect();context.fillStyle='#25101a';context.fillRect(b.x-bounds.x,b.y-bounds.y,b.width,b.height);
      context.strokeStyle='#9a5c60';context.lineWidth=1;context.strokeRect(b.x-bounds.x+.5,b.y-bounds.y+.5,b.width-1,b.height-1);
      context.fillStyle='#f0d3bd';context.font='600 17px system-ui, Vazirmatn, sans-serif';context.fillText(entry.querySelector('span').textContent,b.x-bounds.x+b.width/2,b.y-bounds.y+b.height/2,b.width-30);
      return result;
    }
    function pauseGate(){
      const restore=entry.matches(':focus-visible'),expectedPhase=phase;
      entry.disabled=true;
      later(()=>{
        if(phase!==expectedPhase)return;
        entry.disabled=false;
        if(restore&&document.activeElement===document.body)entry.focus({preventScroll:true});
      },440);
    }
    function enter(){
      if(dead||!ready||entry.disabled)return;
      if(phase==='selected'){
        setPhase('confirm');$('.red-confirm-question').textContent=c.sure;$('.red-confirm-question').hidden=false;back.hidden=false;entry.querySelector('span').textContent=c.yes;
        $('.red-whisper').textContent=c.warning;audio?.cue('confirm');shake();pauseGate();
        // The seal and the eight cubes are lightweight. Wait for a real
        // request to open the door before preparing the watcher.
        later(prepareEye,90);return;
      }
      if(phase==='confirm'){
        setPhase('warning');$('.red-title').textContent=c.horrorTitle;$('.red-confirm-question').textContent=c.horrorSure;entry.querySelector('span').textContent=c.finalYes;
        audio?.cue('confirm');shake(true);pauseGate();return;
      }
      if(phase!=='warning')return;
      // Load the performance only once the visitor confirms the red experience.
      prepareEye();prepareFinale();
      if(sound)audio?.prepareClownTrack?.();
      snapshot=capture();audio?.setMood('off');cameraRequest++;setAccepting(false);cutSound=0;
      setPhase('destruction');audio?.cue('slash');$('.red-title').blur();root.focus({preventScroll:true});
    }
    function goBack(){
      if(phase!=='confirm'&&phase!=='warning')return;
      if(onBack){leave();return;}
      setPhase('selected');$('.red-confirm-question').hidden=true;back.hidden=true;entry.querySelector('span').textContent=c.enter;
      $('.red-title').textContent=c.selected;$('.red-whisper').textContent=c.whisper;entry.disabled=false;entry.focus({preventScroll:true});
    }
    function paintPattern(){
      if(stage>=patterns.length)return;
      $('.red-round').textContent=c.round.replace('{n}',(stage+1).toLocaleString(lang)).replace('{total}',patterns.length.toLocaleString(lang));
      const sequence=$('.red-pattern');sequence.replaceChildren();
      patterns[stage].forEach((pose,i)=>{
        const li=document.createElement('li');li.dataset.state=i<step?'done':i===step?'current':'waiting';
        if(i===step)li.setAttribute('aria-current','step');
        li.innerHTML=`<span class="red-step-number">${i+1}</span>${icons[pose]}<span>${c[pose]}</span>`;sequence.append(li);
      });
      $('.red-next').textContent=c.next.replace('{pose}',c[patterns[stage][step]]);
      $('.red-next-icon').innerHTML=icons[patterns[stage][step]];
      $('.red-gesture-help').textContent=c.gestureHelp?.[patterns[stage][step]]||'';
      const locks=$('.red-locks');locks.setAttribute('aria-label',`${c.lockLabel}: ${stage} / ${patterns.length}`);
      [...locks.children].forEach((el,i)=>el.classList.toggle('is-open',i<stage));
      root.dataset.redLock=String(stage+1);root.dataset.redStep=String(step+1);
    }
    function updateInput(){
      // A setback should be visible under the controls, even on a short screen.
      const panel=$('.red-eye-interface .red-console');
      if(!puzzle.contains(feedback))puzzle.insertBefore(feedback,$('.red-input-hint'));
      panel.scrollTop=0;
      cameraChoice.hidden=mode!=='choice';puzzle.hidden=mode==='choice';
      videoFrame.hidden=mode!=='camera';$('.red-manual-controls').hidden=mode==='camera'||mode==='loading';
      $('.red-input-hint').textContent=mode==='camera'?c.tracking:mode==='loading'?c.requesting:c.manualHint;
      const switcher=$('[data-red-mode]');switcher.textContent=mode==='camera'||mode==='loading'?c.switch:c.retry;
      $('.red-eye-heading>p:last-child').textContent=mode==='camera'||mode==='loading'?(handHints[lang]||handHints.en):c.eyeHint;
      layer.dataset.input=mode;root.dataset.redInput=mode;
    }
    function stopCamera(){cameraRequest++;handGaze.seenAt=-1e9;handPose=null;tracker?.stop();video.srcObject?.getTracks?.().forEach(track=>track.stop());video.srcObject=null;handCtx?.clearRect(0,0,256,192);}
    function gazeTarget(now){
      if(mode!=='camera'&&mode!=='loading')return pointer;
      const bounds=visual?.eyeBounds?.()||{x:.39,y:.49,rx:.30,ry:.18};
      // The preview is mirrored. Track its palm rather than a fingertip, so
      // changing poses does not send the pupil jumping between fingers.
      const tracked=mode==='camera'&&now-handGaze.seenAt<420;
      const x=tracked?handGaze.x:.5,y=tracked?handGaze.y:.5;
      return {x:bounds.x+(x-.5)*bounds.rx*2,y:bounds.y+(y-.5)*bounds.ry*4,active:true};
    }
    function startManual(message){
      if(dead||phase!=='eye')return;
      mode='manual';stopCamera();cameraGuard=null;guardAfterPause=null;refreshInput();updateInput();paintPattern();say(message||'',1700);
      $('[data-pose="'+patterns[stage][step]+'"]').focus({preventScroll:true});
    }
    function cameraStatus(info){
      if(dead||phase!=='eye'||(mode!=='camera'&&mode!=='loading'))return;
      const state=info.state;
      if(state==='error'){
        // A camera may fail after start() has already resolved (unplugged device or inference error).
        if(mode==='camera')startManual(/model|network|load|inference/.test(info.reason||'')?c.modelError:c.unavailable);
        return;
      }
      if(state==='stopped'&&mode==='camera'){startManual(c.paused);return;}
      if(state==='tracking'){
        if(mode==='loading'){mode='camera';refreshInput();updateInput();paintPattern();}
        $('.red-input-hint').textContent=c.tracking;
        if(performance.now()>feedbackUntil)say(c.tracking);
      }else if(performance.now()>feedbackUntil){
        if(state==='loading')say(c.loading);
        if(state==='requesting')say(c.requesting);
        if(state==='no-hand')say(c.noHand);
      }
      if(state==='no-hand')$('.red-input-hint').textContent=c.noHand;
    }
    function drawHand(points,details={}){
      if(dead||phase!=='eye'||(mode!=='camera'&&mode!=='loading'))return;
      handPose=points?(details.pose||null):null;
      $('.red-hold-meter i').style.transform='scaleX('+clamp(details.progress||0)+')';
      $('.red-pose-label').textContent=details.pose?c[details.pose]||'':'';
      handCtx?.clearRect(0,0,256,192);if(!points)return;
      const hand=Array.isArray(points[0])?points[0]:points;
      const palm=[0,5,9,13,17].map(id=>hand[id]);
      if(palm.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return;
      handGaze.x=1-clamp(palm.reduce((sum,p)=>sum+p.x,0)/palm.length);
      handGaze.y=clamp(palm.reduce((sum,p)=>sum+p.y,0)/palm.length);
      handGaze.seenAt=performance.now();
      if(!handCtx||mode!=='camera')return;
      handCtx.strokeStyle='#e6d2b9';handCtx.fillStyle='#e54458';handCtx.lineWidth=1.5;
      if(reduced)wake();
      for(const path of [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]]){
        handCtx.beginPath();path.forEach((id,i)=>{const p=hand[id];if(p)handCtx[i?'lineTo':'moveTo'](p.x*256,p.y*192);});handCtx.stroke();
      }
      for(const p of hand){handCtx.beginPath();handCtx.arc(p.x*256,p.y*192,2,0,Math.PI*2);handCtx.fill();}
    }
    async function startCamera(){
      if(dead||phase!=='eye'||stage>=patterns.length)return;
      stopCamera();mode='loading';cameraGuard=null;refreshInput();updateInput();paintPattern();say(c.requesting);
      const request=++cameraRequest;let reason='unavailable';
      if(!window.createFarlandHandTracker){startManual(c.unavailable);return;}
      const currentRequest=()=>!dead&&request===cameraRequest&&phase==='eye';
      tracker=window.createFarlandHandTracker({video,
        onGesture:pose=>{if(!currentRequest()||pose===cameraGuard)return;cameraGuard=null;gesture(pose);},
        onLandmarks:(points,details)=>{if(currentRequest())drawHand(points,details);},
        onStatus:info=>{if(!currentRequest())return;if(info.state==='error')reason=info.reason||'unavailable';cameraStatus(info);}
      });
      try {
        const ok=await tracker.start();
        if(dead||request!==cameraRequest||phase!=='eye')return;
        if(!ok){startManual(/denied|permission/.test(reason)?c.denied:/model|network|load/.test(reason)?c.modelError:c.unavailable);return;}
        mode='camera';refreshInput();updateInput();paintPattern();say(c.tracking);
      } catch (_) {if(!dead&&request===cameraRequest)startManual(c.unavailable);}
    }
    function gesture(pose){
      if(dead||phase!=='eye'||document.hidden||!accepting||!['camera','manual'].includes(mode)||!poses.includes(pose))return;
      const expected=patterns[stage][step];hitAt=performance.now();wake();
      if(pose!==expected){
        mistakeAt=hitAt;
        const previous=stage;stage=Math.max(0,stage-1);step=0;pauseInput(850,pose);audio?.cue('wrong');shake();
        say(previous?c.wrong:c.firstWrong,1900);paintPattern();
        return;
      }
      step++;audio?.cue('correct');
      if(step===patterns[stage].length){
        unlockAt=hitAt;
        stage++;step=0;setAccepting(false);audio?.cue('unlock');
        const locks=$('.red-locks');[...locks.children].forEach((el,i)=>el.classList.toggle('is-open',i<stage));locks.setAttribute('aria-label',`${c.lockLabel}: ${stage} / ${patterns.length}`);
        if(stage===patterns.length){
          mode='won';stopCamera();setPhase('victory');audio?.setMood('off');$('.red-victory h2').focus({preventScroll:true});return;
        }
        say(c.unlocked,1600);paintPattern();pauseInput(1000,pose);
      }else{paintPattern();say(c.correct,1000);}
    }
    function overControl(event){
      return !!event.target?.closest?.('button,a,input,select,textarea,[role="button"],.red-console,.opening-controls');
    }
    function strikeEye(event){
      const now=performance.now();
      if(dead||phase!=='eye'||!eyeShown||document.hidden||stage>=patterns.length||event.button!==0||event.isPrimary===false||overControl(event)||now-eyeStrikeAt<900)return;
      const b=root.getBoundingClientRect();
      if(!b.width||!b.height)return;
      const x=(event.clientX-b.left)/b.width,y=(event.clientY-b.top)/b.height;
      if(!visual?.hitTestPupil?.(x,y))return;
      event.preventDefault();
      const previous=stage,heldPose=mode==='camera'?(handPose||tracker?.state?.().pose||null):null;
      mistakeAt=eyeStrikeAt=hitAt=now;eyeHits++;stage=Math.max(0,stage-1);step=0;wake();
      pauseInput(900,heldPose);paintPattern();say(previous?c.eyeStrike:c.eyeFirstStrike,1900);
      audio?.cue(reduced?'eyeHitQuiet':'eyeHit');
      if(!reduced){
        root.classList.remove('red-eye-struck');void root.offsetWidth;root.classList.add('red-eye-struck');
        later(()=>root.classList.remove('red-eye-struck'),650);
      }
    }
    function revealEye(){
      releaseSnapshot();
      setPhase('eye');eyeShown=false;eyeUI.hidden=true;audio?.setMood('eye');
      later(()=>{if(phase!=='eye')return;eyeShown=true;eyeUI.hidden=false;eyeUI.classList.add('is-visible');$('.red-eye-heading h2').focus({preventScroll:true});},reduced?30:1200);
    }
    function frame(now){
      raf=0;if(dead||hiddenAt)return;
      const age=(now-phaseAt)/1000;
      if(phase==='selected'&&!ready){
        seal?.draw(age);
        if(!reduced){
          const events=[[.35,'peel'],[1.35,'peel'],[1.60,'groan'],[2.35,'peel']];
          while(peelSound<events.length&&age>=events[peelSound][0]){const event=events[peelSound++];audio?.cue(event[1]);}
        }
        if(age>(seal?.duration||.08)){
          ready=true;entry.disabled=false;$('.red-entry-wrap').classList.add('is-revealed');
          if(document.activeElement?.matches('[data-theme="red"]:focus-visible'))entry.focus({preventScroll:true});
          seal?.destroy();seal=null;
          const paper=$('.red-peel-canvas');paper.width=paper.height=1;
        }
      }
      if(phase==='destruction'){
        const number=Math.min(13,Math.max(0,Math.floor((age-.08)/.112)+1));
        if(number>cutSound){cutSound=number;audio?.cue(number===7||number===13?'shatter':'slash');}
        if(age>(reduced?.3:2.25)){setPhase('split');audio?.cue('split');}
      }else if(phase==='split'&&age>(reduced?.3:1.2)){revealEye();}
      else if(phase==='victory'&&age>(reduced?1.0:2.65)){
        if(!finale){onExit?.();return;}
        visual?.destroy();visual=null;
        finale.resize(root.clientWidth,root.clientHeight);
        setPhase('finale');audio?.setMood('off');root.focus({preventScroll:true});
      }else if(phase==='finale'&&finale?.state().completed){onExit?.();return;}
      if(!stageCanvas.hidden&&(now-lastDraw>=30||(reduced&&phase==='eye'))){
        lastDraw=now;
        const anger=stage>=patterns.length?1:(stage+(step/(patterns[stage]?.length||1))*.72)/patterns.length;
        try {
          if(phase==='finale'){
            finale?.draw({age:(now-phaseAt)/1000,time:(now-born)/1000});
            updateFinaleStatus();
          }
          else{
            visual?.draw({
              phase,age:Math.max(0,(now-phaseAt)/1000)*(reduced&&phase==='victory'?2.65:1),
              time:(now-born)/1000,pointer:gazeTarget(now),hoverPointer,anger,
              hit:clamp(1-(now-hitAt)/600),strike:phase==='eye'?clamp(1-(now-eyeStrikeAt)/650):0,
              mistakeAge:(now-mistakeAt)/1000,unlockAge:(now-unlockAt)/1000,
              snapshot,cuts:cutSound
            });
            if(phase==='eye'&&!reduced){
              const value=(visual?.proximity?.()||0).toFixed(2);
              if(value!==layer.style.getPropertyValue('--red-eye-proximity'))layer.style.setProperty('--red-eye-proximity',value);
            }
          }
        }
        catch (_) {
          if(phase==='finale'){finale?.destroy();finale=null;onExit?.();return;}
          visual?.destroy();visual=null;stageCanvas.hidden=true;layer.classList.add('red-render-fallback');if(phase==='eye')say(c.error);
        }
      }
      // Static holds sleep until an input, resize, visibility or phase event.
      if((phase==='selected'&&!ready)||(phase==='eye'&&!reduced&&visual)||
         phase==='destruction'||phase==='split'||phase==='victory'||phase==='finale')wake();
    }
    function visibility(){
      if(document.hidden){hiddenAt=performance.now();hoverPointer.active=false;cancelAnimationFrame(raf);raf=0;audio?.suspend();finale?.suspend();if(mode==='camera'||mode==='loading')startManual(c.paused);else refreshInput();}
      else if(hiddenAt){
        const gap=performance.now()-hiddenAt;
        born+=gap;phaseAt+=gap;mistakeAt+=gap;unlockAt+=gap;hitAt+=gap;eyeStrikeAt+=gap;
        hiddenAt=0;lastDraw=0;refreshInput();audio?.resume();finale?.resume();wake();
      }
    }
    listen(entry,'click',enter);listen(back,'click',goBack);
    listen(returnButton,'click',leave);
    listen($('[data-red-camera]'),'click',startCamera);listen($('[data-red-manual]'),'click',()=>startManual());
    listen($('[data-red-mode]'),'click',()=>mode==='manual'?startCamera():startManual());
    listen(finaleBack,'click',()=>{if(phase==='finale'&&!finaleStatus.hidden&&!finaleBack.hidden)leave();});
    listen(finaleRetry,'click',()=>{if(phase==='finale'){finale?.retry();audio?.resume();updateFinaleStatus();}});
    poseButtons.forEach(button=>listen(button,'click',()=>gesture(button.dataset.pose)));
    listen(root,'pointermove',event=>{
      if(phase!=='eye')return;
      const b=root.getBoundingClientRect();if(!b.width||!b.height)return;
      pointer.x=hoverPointer.x=clamp((event.clientX-b.left)/b.width);pointer.y=hoverPointer.y=clamp((event.clientY-b.top)/b.height);pointer.active=true;
      hoverPointer.active=event.pointerType!=='touch'&&!overControl(event);
      if(reduced)wake();
    },{passive:true});
    listen(root,'pointerleave',()=>{pointer.active=false;hoverPointer.active=false;if(reduced&&phase==='eye')wake();});
    listen(root,'pointerdown',strikeEye);
    listen(document,'keydown',event=>{
      if(phase!=='eye'||mode!=='manual'||event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
      if(keys[event.code]){event.preventDefault();gesture(keys[event.code]);}
    });
    listen(window,'resize',resize,{passive:true});listen(document,'visibilitychange',visibility);
    listen(window,'pagehide',event=>{
      if(event.persisted){if(mode==='camera'||mode==='loading')startManual(c.paused);}
      else destroy();
    });
    function destroy(){
      if(dead)return;dead=true;phase='closed';mode='closed';cancelInputResume();inputBlockedUntil=0;stopCamera();cancelAnimationFrame(raf);timers.forEach(clearTimeout);timers.clear();
      releaseSnapshot();
      audio?.destroy();visual?.destroy();seal?.destroy();finale?.destroy();listeners.forEach(remove=>remove());layer.remove();root.classList.remove('red-impact','red-deep-impact','red-eye-struck');
      ['redPhase','redInput','redLock','redStep'].forEach(key=>delete root.dataset[key]);
    }
    return {
      start(){if(dead||phase!=='idle')return;resize();setPhase('selected');audio?.setMood('selection');audio?.setEnabled(sound).then(ok=>{if(ok&&!dead&&phase==='selected')audio.cue('select');});},
      setSound(value){sound=value;audio?.setEnabled(value);if(value&&['destruction','split','eye','victory','finale'].includes(phase))audio?.prepareClownTrack?.();},
      handleEscape(){
        if(mode==='loading'){startManual();return true;}
        if(onBack){leave();return true;}
        if(phase==='confirm'||phase==='warning'){goBack();return true;}
        return false;
      },
      blocksScene(){return !['selected','confirm','warning','idle','closed'].includes(phase);},
      active(){return phase!=='idle'&&phase!=='closed';},destroy,
      state(){return {phase,stage,step,mode,accepting,ready,eyeHits,inputBlocked:performance.now()<inputBlockedUntil,proximity:visual?.proximity?.()||0,audio:audio?.state(),tracker:tracker?.state(),finale:finale?.state()};}
    };
  };
})();
