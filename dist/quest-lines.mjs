// Game dialogue. One exchange is picked per encounter, in the chosen language.
const bank={
 fa:[
 ['سوار اسب شو','تا لبهٔ چاله برو','توقف','بپر توی چاله','دنبال Farland_game بگرد','صحبت با Farland_game','ادامه','آره','نه','شوالیه','برای حرکت بکش یا از WASD استفاده کن','بازگشت به تم‌ها','قطع صدا','پخش صدا','سطل بازیافت'],
 ['از پل رد شو','از اسب پیاده شو','سنگ بنداز','حرکت با WASD یا سمت چپ صفحه · برای چرخش بکش','می‌خوای وارد سایت بشی، ای شوالیه؟'],
 [['چرا برای معرفی خودت یه جنگل ساختی؟','می‌تونستم اسمم رو بالای یه صفحه بنویسم. ولی دلم می‌خواست وقتی اسمم یادت میاد، صدای قدم‌هات روی اون پل رو هم بشنوی.'],
  ['تا کجای این راه رو از قبل نوشته بودی؟','تا همین‌جا. بین همهٔ چیزهایی که ساختم، این چند ثانیه رو از همه بیشتر دوست دارم. اینجا نوبت توئه که تصمیم بگیری.'],
  ['اولین چیزی که توی این دنیا ساختی چی بود؟','یه نقطهٔ نور، وسط تاریکی. بعضی شب‌ها هنوز برمی‌گردم اول راه، فقط واسه اینکه ببینم از اون یه نقطه تا کجا اومدم.']]
 ],
 en:[
 ['Mount the horse','Ride to the pit','Stop','Jump in','Find Farland_game','Speak to Farland_game','Continue','Yes','No','Knight','Drag or use WASD to move','Back to themes','Mute','Unmute','Recycle Bin'],
 ['Cross the bridge','Dismount','Drop a stone','WASD or left side to move · Drag to look around','Will you enter the site, knight?'],
 [['Why build a forest just to introduce yourself?','I could’ve put my name at the top of a page. But I wanted you to hear your footsteps on that bridge whenever you remember my name.'],
  ['How much of this journey did you write in advance?','Up to here. Of all the things I’ve made, these few seconds are my favorite. Now it’s your turn to choose.'],
  ['What was the first thing you made in this world?','A dot of light in the dark. Some nights I still go back to the start, just to see how far I’ve come from that one dot.']]
 ],
 ru:[
 ['Сесть на коня','Ехать к провалу','Стоп','Прыгнуть вниз','Найти Farland_game','Поговорить с Farland_game','Дальше','Да','Нет','Рыцарь','Веди пальцем или двигайся клавишами WASD','К выбору тем','Выключить звук','Включить звук','Корзина'],
 ['Перейти мост','Спешиться','Бросить камень','Движение — WASD или слева на экране. Веди мышью, чтобы осмотреться.','Хочешь войти на сайт, рыцарь?'],
 [['Зачем тебе целый лес, чтобы представиться?','Я мог бы написать своё имя вверху страницы. Но мне хотелось, чтобы, вспоминая моё имя, ты слышал и стук своих шагов по тому мосту.'],
  ['До какого места ты всё прописал заранее?','До этого самого. Из всего, что я создал, эти несколько секунд я люблю больше всего. Теперь выбирать тебе.'],
  ['Что ты создал в этом мире первым?','Точку света в темноте. Иногда по ночам я возвращаюсь к самому началу, просто чтобы увидеть, как далеко я ушёл от той точки.']]
 ],
 es:[
 ['Montar a caballo','Cabalgar hasta la sima','Parar','Saltar al vacío','Busca a Farland_game','Hablar con Farland_game','Seguir','Sí','No','Caballero','Arrastra o usa WASD para moverte','Volver a los temas','Silenciar','Activar sonido','Papelera de reciclaje'],
 ['Cruzar el puente','Bajar del caballo','Tirar una piedra','Usa WASD o la zona izquierda para moverte. Arrastra para mirar.','¿Quieres entrar en la web, caballero?'],
 [['¿Para qué crear un bosque entero solo para presentarte?','Podía haber escrito mi nombre en lo alto de una página. Pero quería que al recordar mi nombre también oyeras tus pasos sobre aquel puente.'],
  ['¿Hasta dónde habías escrito este viaje?','Hasta aquí. De todo lo que he creado, estos segundos son mis favoritos. Ahora te toca elegir.'],
  ['¿Qué fue lo primero que creaste en este mundo?','Un punto de luz en la oscuridad. Hay noches en que aún vuelvo al principio solo para ver lo lejos que he llegado desde aquel punto.']]
 ],
 ja:[
 ['馬に乗る','大穴まで進む','止まる','飛び込む','Farland_game を探す','Farland_game と話す','次へ','はい','いいえ','騎士','ドラッグまたは WASD で移動','テーマに戻る','消音','音を出す','ごみ箱'],
 ['橋を渡る','馬から降りる','石を落とす','WASD か画面左側で移動・ドラッグで視点を回す','騎士よ、このサイトに入るかい？'],
 [['自己紹介のために、どうして森まで作ったの？','ページの上に名前を書くだけでもよかった。でも僕の名前を思い出すとき、あの橋を渡った君の足音も聞こえてほしかったんだ。'],
  ['この旅、どこまで筋書きがあったの？','ここまでだよ。僕が作ったものの中で、いちばん好きなのがこの数秒なんだ。ここからは君が選ぶ番だよ。'],
  ['この世界で最初に作ったものは？','暗闇に光る小さな一点。今でも夜になると、あの点からどこまで来たのか見たくて、始まりの場所に戻ることがあるよ。']]
 ],
 ko:[
 ['말 타기','구덩이까지 달리기','멈추기','뛰어들기','Farland_game 찾기','Farland_game과 대화하기','계속','예','아니요','기사','드래그하거나 WASD로 이동하세요','테마 선택으로','소리 끄기','소리 켜기','휴지통'],
 ['다리 건너기','말에서 내리기','돌 던지기','WASD 또는 화면 왼쪽으로 이동하고 드래그해서 둘러보세요.','기사여, 이 사이트에 들어가겠나?'],
 [['자기소개를 하려고 숲까지 만들었나요?','페이지 맨 위에 내 이름만 써도 됐지. 하지만 내 이름을 떠올릴 때 그 다리를 건너던 네 발소리까지 들렸으면 했어.'],
  ['이 여정은 어디까지 미리 써 놓았나요?','바로 여기까지야. 내가 만든 모든 것 중에 이 몇 초가 제일 좋아. 이제 네가 선택할 차례거든.'],
  ['이 세상에서 가장 먼저 만든 건 뭐였나요?','어둠 속 작은 빛 한 점. 그 한 점에서 얼마나 멀리 왔는지 보고 싶어 가끔 밤이면 아직도 처음으로 돌아가곤 해.']]
 ],
 zh:[
 ['上马','骑到深坑边','停下','跳下去','寻找 Farland_game','与 Farland_game 交谈','继续','是','否','骑士','拖动或用 WASD 移动','返回主题选择','静音','开启声音','回收站'],
 ['过桥','下马','扔一颗石子','用 WASD 或屏幕左侧移动，拖动转动视角','骑士，你愿意进入这个网站吗？'],
 [['只是为了介绍自己，为什么要造一片森林？','我本可以把名字写在页面最上面。可我希望，你想起我名字的时候，还能听见自己走过那座桥的脚步声。'],
  ['这段旅程，你事先写到了哪里？','就写到了这里。在我创造的一切当中，我最喜欢这短短几秒。因为现在轮到你来选择了。'],
  ['你在这个世界里最先创造了什么？','黑暗里的一点光。有些夜晚，我还是会回到起点，只为看看自己从那一点光出发，究竟走了多远。']]
 ]
};
let previous=-1;
export function words(lang){
 const [names,extras,stories]=bank[lang]||bank.en;
 const [mount,ride,stop,jump,seek,speak,next,yes,no,knight,move,leave,quiet,sound,bin]=names;
 const [escape,dismount,stone,look,question]=extras;
 const index=previous<0?Math.floor(Math.random()*stories.length):(previous+1+Math.floor(Math.random()*(stories.length-1)))%stories.length;
 previous=index;
 return {mount,ride,stop,jump,seek,speak,next,yes,no,knight,move,leave,quiet,sound,bin,escape,dismount,stone,look,dialogue:[...stories[index],question]};
}
