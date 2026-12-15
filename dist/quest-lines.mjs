// Each conversation is original. The imagery changes with the visitor's language.
const scenes = {
  fa: [
    ['سوار اسب شو','به‌سوی سیاه‌چاله','توقف','بپر','دنبال Farland_game بگرد','صحبت با Farland_game','ادامه','آره','نه','شوالیه','برای حرکت بکش یا از WASD استفاده کن','بازگشت به تم‌ها','قطع صدا','پخش صدا','سطل بازیافت'],
    ['شوالیه، از اون خونه چی با خودت آوردی؟',
     'فقط یه کلمه. خودِ گل که توی آتیش سوخت.',
     'مادرم هر اسفند یه مشت گندمِ پارسال رو برای هفت‌سین سبز می‌کرد. می‌گفت گاهی تمام چیزی که از یه سال می‌مونه، برای شروع یه بهار کافیه.',
     'پس شاید اون کلمه رو هم بشه یه جایی کاشت.',
     'می‌خوای وارد سایت بشی، ای شوالیه؟']
  ],
  en: [
    ['Mount the horse','Ride to the black hole','Stop','Jump','Find Farland_game','Speak to Farland_game','Continue','Yes','No','Knight','Drag to move or use WASD','Back to themes','Mute','Unmute','Recycle Bin'],
    ['What did you save from the fire, knight?',
     'A word. I couldn’t save the flower.',
     'In Scotland we link hands at midnight and sing Auld Lang Syne. The year still ends. But for a moment, everyone we miss is in the room.',
     'Maybe that’s why I kept saying its name.',
     'Will you enter the site, knight?']
  ],
  ja: [
    ['馬に乗る','ブラックホールへ進む','止まる','飛び込む','Farland_game を探す','Farland_game と話す','次へ','はい','いいえ','騎士','ドラッグまたは WASD で移動','テーマに戻る','消音','音を出す','ごみ箱'],
    ['騎士よ、炎の中から何を持ち出した？',
     '言葉をひとつ。花は灰になってしまった。',
     '金継ぎをした祖母の茶碗には、細い金の川が流れていた。祖母が指でなぞるたびに、割れた日の話が始まった。',
     '傷が残ったから、物語も残ったんだね。',
     '騎士よ、このサイトに入るかい？']
  ],
  ru: [
    ['Сесть на коня','К чёрной дыре','Остановиться','Прыгнуть','Найти Farland_game','Поговорить с Farland_game','Дальше','Да','Нет','Рыцарь','Веди пальцем или двигайся клавишами WASD','К выбору тем','Выключить звук','Включить звук','Корзина'],
    ['Что ты вынес из огня, рыцарь?',
     'Одно слово. Сам цветок сгорел.',
     'У нас перед дальней дорогой присаживались на дорожку. Я думал, чтобы проверить вещи. А теперь сам сажусь, чтобы запомнить голоса на кухне.',
     'Значит, часть дома всё-таки уехала со мной.',
     'Хочешь войти на сайт, рыцарь?']
  ],
  es: [
    ['Montar a caballo','Cabalgar hacia el agujero negro','Parar','Saltar','Busca a Farland_game','Hablar con Farland_game','Seguir','Sí','No','Caballero','Arrastra o usa WASD para moverte','Volver a los temas','Silenciar','Activar sonido','Papelera de reciclaje'],
    ['¿Qué salvaste del incendio, caballero?',
     'Una palabra. La flor se quemó.',
     'En el Camino de Santiago perdí una concha que me había dado mi padre. Cada vez que veía una tallada en la piedra, volvía a oír sus pasos junto a los míos.',
     'Tal vez vuelva a encontrar mi flor en el camino de otra persona.',
     '¿Quieres entrar en la web, caballero?']
  ],
  ko: [
    ['말 타기','블랙홀로 달리기','멈추기','뛰어들기','Farland_game 찾기','Farland_game과 대화하기','계속','예','아니요','기사','드래그하거나 WASD로 이동하세요','테마 선택으로','음소거','소리 켜기','휴지통'],
    ['기사여, 불길 속에서 무엇을 가져왔나?',
     '단어 하나요. 꽃은 타 버렸어요.',
     '추석이면 할머니와 송편을 빚었지. 할머니가 떠나신 뒤에도 반죽을 쥐면 내 손이 저절로 할머니 손 모양을 기억하더군.',
     '그럼 제 손도 아직 꽃을 심는 법을 기억하겠네요.',
     '기사여, 이 사이트에 들어가겠나?']
  ],
  zh: [
    ['上马','骑向黑洞','停下','跃入黑洞','寻找 Farland_game','与 Farland_game 交谈','继续','是','否','骑士','拖动或用 WASD 移动','返回主题选择','静音','开启声音','回收站'],
    ['骑士，你从火里带出了什么？',
     '一个词。花已经烧成了灰。',
     '小时候过中秋，父亲总把月饼切成四份。我离家那年，桌边只坐了三个人，他却还是切了四份。',
     '原来留一个位置，也能让远方的人回家。',
     '骑士，你愿意进入这个网站吗？']
  ]
};
export function words(lang){
  const [names,dialogue]=scenes[lang]||scenes.en;
  const [mount,ride,stop,jump,seek,speak,next,yes,no,knight,move,leave,quiet,sound,bin]=names;
  return {mount,ride,stop,jump,seek,speak,next,yes,no,knight,move,leave,quiet,sound,bin,dialogue};
}
