// Editorial copy for the portfolio. The language order in each entry is Persian, English, Japanese, Russian.
(() => {
  const words = (fa, en, ja, ru) => ({ fa, en, ja, ru });
  const github = 'https://github.com/FarlandGame';
  const languages = ['fa', 'en', 'ja', 'ru'];
  const urls = make => Object.fromEntries(languages.map(lang => [lang, make(lang)]));
  const doc = (repo, path) => urls(lang => github + '/' + repo + '/blob/main/' + path(lang));
  const intro = repo => doc(repo, lang => lang === 'en' ? 'README.md' : 'docs/README.' + lang + '.md');
  const office = slug => doc('Office-Portfolio', lang => 'projects/' + slug + '/' + lang + '.md');
  const player = repo => urls(lang => 'https://farlandgame.github.io/' + repo + '/?lang=' + lang);

  window.PORTFOLIO_PROJECTS = [
    {
      id: 'rokhdesk', category: 'software', image: 'rokhdesk.webp', tech: ['Flutter', 'Dart', 'SQLite'],
      title: words('رخ‌دسک', 'RokhDesk', 'RokhDesk', 'RokhDesk'),
      summary: words('رخ‌دسک برنامهٔ اندرویدی آرایشگاه «رخ به رخ» است. نوبت‌ها، خدمات و حساب هر مشتری را می‌توان در همین برنامه مدیریت کرد.', 'A Persian Android app that follows a visit from the first booking to the final payment at Rokh Be Rokh Barbershop.', '理髪店「Rokh Be Rokh」で、予約から支払いまでを管理するペルシャ語のAndroidアプリ。', 'Android-приложение на персидском для барбершопа Rokh Be Rokh. В нём ведут запись, историю визитов и расчёты с клиентами.'),
      role: words('رخ‌دسک را برای آقای حمید، مدیر آرایشگاه «رخ به رخ»، طراحی و برنامه‌نویسی کردم.', 'I designed and built RokhDesk for Mr. Hamid, who runs Rokh Be Rokh Barbershop.', '設計と開発を担当しました。依頼主は理髪店「Rokh Be Rokh」で、店を営むハミドさんが使います。', 'Я спроектировал и разработал приложение для барбершопа Rokh Be Rokh. Им пользуется управляющий салоном, господин Хамид.'),
      story: words('ممکن است مشتری در یک نوبت چند خدمت بگیرد. زمان و قیمت هر خدمت را جداگانه ذخیره کردم تا اگر تعرفه‌ها تغییر کرد، مبلغی که از قبل با مشتری توافق شده بود ثابت بماند.', 'One booking can include a haircut and several other services. Each keeps its own duration and agreed price. Tomorrow’s price change leaves today’s customer ledger accurate.', '一度の来店で複数の施術を受ける場合があります。施術ごとに所要時間と合意した料金を記録するため、後で料金表を変えても過去の会計が保たれます。', 'В одну запись можно включить несколько услуг. Для каждой сохраняются длительность и согласованная цена, поэтому новый тариф не меняет сумму уже состоявшегося визита.'),
      evidence: words('در دموی ۴۴ ثانیه‌ای می‌توانید ثبت نوبت در تقویم شمسی و مدیریت حساب مشتری را ببینید. تصویرها از خود برنامه‌اند و اطلاعات مشتریان نمونه‌اند.', 'The 44-second walkthrough shows Jalali scheduling and customer balances in the actual app, with demonstration records.', '44秒の紹介映像では、実際の画面とデモ用の記録で、イラン暦の予約と顧客ごとの残高を確認できます。', 'В 44-секундном ролике показаны настоящий интерфейс, запись по иранскому календарю и счета клиентов с демонстрационными данными.'),
      url: doc('Apps-Portfolio', lang => 'projects/rokhdesk/' + lang + '.md'),
      gallery: [{
        image: 'rokhdesk-screen.webp',
        caption: words('داشبورد روزانهٔ رخ‌دسک با اطلاعات نمایشی، از نسخهٔ پنجم برنامهٔ بردیا علیزاده.', 'The daily dashboard in build 5 of Bardiya Alizadeh’s RokhDesk app, showing demonstration data.', 'バルディヤ・アリザデが開発したRokhDeskのビルド5。デモ用データを表示した実際のダッシュボード。', 'Дневная сводка в пятой сборке приложения Бардии Ализаде. На экране демонстрационные данные.'),
      }],
    },
    {
      id: 'nova', category: 'office', image: 'nova.webp', tech: ['Word', 'Excel', 'PowerShell'],
      title: words('گزارش سالانهٔ NOVA TECH', 'NOVA TECH Annual Report', 'NOVA TECH 年次報告書', 'Годовой отчёт NOVA TECH'),
      summary: words('یک گزارش ۲۴ صفحه‌ای با ده نمودار قابل‌ویرایش و قالبی که برای گزارش بعدی هم آماده است.', 'A 24-page annual report with ten editable charts and a Word template ready for the next edition.', '編集できるグラフ10点と、次号にも使えるWordテンプレートを備えた全24ページの年次報告書。', 'Годовой отчёт на 24 страницы с десятью редактируемыми диаграммами и шаблоном Word для следующего выпуска.'),
      role: words('طراحی گزارش، ساخت قالب Word و آماده‌سازی مدل دادهٔ Excel را در سه هفته انجام دادم.', 'Over three weeks I designed the report and built its Word template and Excel data model.', '3週間かけて誌面を設計し、WordのテンプレートとExcelのデータモデルを作りました。', 'За три недели я оформил отчёт, собрал шаблон Word и модель данных в Excel.'),
      story: words('برای شرکت خیالی NOVA TECH گزارشی ساختم که بعد از عوض شدن داده‌ها هم بتوان آن را ویرایش کرد. سبک‌ها، فهرست و ارجاع‌ها در Word تعریف شده‌اند. به‌روزرسانی نمودارها از فایل Excel یک نسخهٔ جدا برای بازبینی می‌سازد.', 'I invented a company to design a report that could survive its next round of edits. Word styles, captions and cross-references hold the pages together. Refreshing the charts from Excel produces a separate review copy.', '架空の会社を題材に、数字を差し替えて使い続けられる報告書を作りました。Wordのスタイルや図表番号、相互参照を設定し、Excelからグラフを更新すると確認用の別ファイルができます。', 'Для вымышленной компании я сделал отчёт, который удобно обновлять. Стили, подписи и перекрёстные ссылки заданы в Word. Обновление диаграмм из Excel создаёт отдельную копию для проверки.'),
      evidence: words('گالری هر ۲۴ صفحه، PDF اصلی، گزارش قابل‌ویرایش، قالب و فایل Excel در دسترس‌اند.', 'Browse all 24 pages or inspect the PDF, editable report, template and workbook.', '全24ページのプレビューに加え、PDF、編集用文書、テンプレート、Excelファイルを公開しています。', 'Можно пролистать все 24 страницы, открыть PDF и скачать редактируемый отчёт, шаблон и книгу Excel.'),
      url: office('nova-tech'),
      gallery: [{
        image: 'nova-page.webp',
        caption: words('صفحهٔ ۱۱ گزارش بردیا علیزاده، نمای کلی عملکرد شرکت خیالی NOVA TECH.', 'Performance Overview, page 11 of Bardiya Alizadeh’s report for the fictional NOVA TECH.', '架空のNOVA TECH社の業績をまとめた11ページ。報告書制作はバルディヤ・アリザデ。', 'Обзор показателей на странице 11 отчёта Бардии Ализаде о вымышленной компании NOVA TECH.'),
      }],
    },
    {
      id: 'book', category: 'publishing', image: 'book.webp', tech: ['Stick Nodes'],
      title: words('آموزش انیمیشن‌سازی تصویری', 'Visual Animation Tutorial', '図解アニメーション入門', 'Иллюстрированное руководство по анимации'),
      summary: words('کتاب مصور فارسی برای کسی که می‌خواهد با گوشی، از اولین ژست شخصیت به یک صحنهٔ متحرک برسد.', 'An illustrated Persian guide to making a scene on a phone, starting with a character’s first pose.', 'キャラクターに最初のポーズをつけるところから、スマートフォンで一つのシーンを作るまでを図解したペルシャ語の本。', 'Иллюстрированная книга на персидском о том, как на телефоне превратить первую позу персонажа в анимированную сцену.'),
      role: words('نام من روی جلد چاپ فارسی است. برادر دوقلویم ارمیا علیزاده هم در پروژهٔ کتاب و نسخهٔ انگلیسی آن همراه من بوده است.', 'The published Persian cover lists me as author. My twin brother Armiya Alizadeh contributed to the book project and our English edition.', '刊行されたペルシャ語版の表紙には私の名前があります。双子の兄弟アルミヤ・アリザデも書籍プロジェクトと英語版に参加しました。', 'На обложке персидского издания указано моё имя. Мой брат-близнец Армия Ализаде участвовал в работе над книгой и нашей английской версией.'),
      story: words('در ۷۷ صفحه، تمرین‌های کوتاه را کنار تصویر محیط Stick Nodes گذاشتیم. خواننده با جابه‌جایی یک شخصیت شروع می‌کند، زمان‌بندی حرکت را می‌آموزد و بعد دوربین و اجزای صحنه را می‌چیند.', 'Across 77 pages, short exercises sit beside screenshots of Stick Nodes. Readers start by posing a figure, experiment with timing, then frame a scene with their own camera moves.', '全77ページに短い練習とStick Nodesの画面例を並べました。ポーズを作り、動きの間隔を試し、カメラを動かして自分のシーンを組み立てます。', 'На 77 страницах упражнения соседствуют со снимками экрана Stick Nodes. Читатель задаёт позу, пробует разные интервалы движения, а затем выстраивает сцену и движение камеры.'),
      evidence: words('جلد چاپ فارسی نشر متخصصان، فهرست کتاب، یک درس نمونه و پیوند نسخه‌های چاپی و دیجیتال در دسترس‌اند.', 'See the original Motekhassesan cover, contents and a sample lesson, alongside the Persian print and digital editions.', '出版社Motekhassesanによる表紙、目次、レッスンの見本、ペルシャ語の紙版と電子版へのリンクがあります。', 'В подборке есть обложка издательства Motekhassesan, оглавление, пример урока и ссылки на печатное и электронное издания на персидском.'),
      url: intro('Visual-Animation-Tutorial'),
      gallery: [{
        image: 'book-page.webp',
        caption: words('نمونهٔ مجاز از درس ژست‌دهی شخصیت، چاپ فارسی کتاب بردیا علیزاده، نشر متخصصان.', 'An authorized preview from the character-posing lesson in Bardiya Alizadeh’s Persian edition, published by Motekhassesan.', 'ペルシャ語版から、キャラクターのポーズを教えるページの公開見本。著者はバルディヤ・アリザデ、出版はMotekhassesan。', 'Разрешённый фрагмент урока о позах персонажа из персидского издания книги Бардии Ализаде. Издательство Motekhassesan.'),
      }],
    },
    {
      id: 'apex', category: 'animation', image: 'apex.webp', tech: ['Blender', 'After Effects'],
      title: words('جهان THE APEX', 'The world of THE APEX', 'THE APEX の世界', 'Мир THE APEX'),
      summary: words('آواتارهای یک سرور داستانی ماینکرفت، از معرفی‌های سادهٔ شخصیت تا کارت‌های متحرک سازندگان در 4K.', 'Character studies from our story-driven Minecraft server, ending in a set of animated 4K creator cards.', '物語を軸にしたMinecraftサーバーのキャラクターたち。人物紹介の試作から、制作者を紹介する4Kのアニメーションカードへ。', 'Персонажи нашего сюжетного сервера Minecraft — от первых сцен-знакомств до анимированных карточек создателей в 4K.'),
      role: words('صحنه‌های سه‌بعدی را در Blender ساختم. در کلیپ هشتم، من و دو همکارم، علی با نام Alivexor و ارمیا با نام Armiya Fabix، معرفی می‌شویم.', 'I built the 3D scenes in Blender. THE APEX is a collaboration. Clip 08 introduces me, Ali (Alivexor) and Armiya (Armiya Fabix).', 'Blenderで3Dシーンを制作しました。THE APEXは共同プロジェクトで、8本目の映像には私、アリ（Alivexor）、アルミヤ（Armiya Fabix）が登場します。', 'Я создавал трёхмерные сцены в Blender. THE APEX — совместный проект. В восьмом ролике представлены я, Али (Alivexor) и Армия (Armiya Fabix).'),
      story: words('در مجموعهٔ هشت‌کلیپی، می‌شود دید که نور، قاب و حرکت یک آواتار چقدر برداشت بیننده را عوض می‌کنند. در کلیپ‌های هفتم و هشتم، تدوین After Effects هم به کار Blender اضافه شد.', 'Across eight clips, lighting, framing and movement change how the same avatars read on screen. Clips 07 and 08 pair the Blender work with an After Effects edit.', '8本の映像を通して、光や構図、動きによって同じアバターの印象がどう変わるかを試しました。7本目と8本目ではAfter Effectsでの編集も加えています。', 'В восьми роликах я пробовал менять впечатление от одних и тех же героев с помощью света, кадра и движения. В седьмом и восьмом к работе в Blender добавился монтаж в After Effects.'),
      evidence: words('کلیپ هشتم ۱۳ ثانیه است و نسخهٔ ۳۸۴۰×۲۱۶۰ آن همراه با هفت کلیپ دیگر در آرشیو قرار دارد.', 'Clip 08 runs for 13 seconds. The 3840 × 2160 original is available alongside the other seven clips.', '8本目は13秒。3840×2160のオリジナル映像と、ほかの7本をアーカイブで見られます。', 'Восьмой ролик длится 13 секунд. В архиве есть оригинал в 3840 × 2160 и семь других видео.'),
      url: doc('Animation-Portfolio', lang => 'collections/' + lang + '/main.md'),
      gallery: [{
        image: 'apex-extra.webp',
        caption: words('کارت معرفی Farland Game در کلیپ هشتمِ پروژهٔ مشترک THE APEX.', 'The Farland Game creator card from clip 08 of the collaborative THE APEX project.', '共同制作プロジェクトTHE APEXの8本目の映像から、Farland Gameの紹介カード。', 'Карточка Farland Game из восьмого ролика совместного проекта THE APEX.'),
      }],
    },
    {
      id: 'powerpoint', category: 'office', image: 'powerpoint.webp', tech: ['PowerPoint'],
      title: words('درس روی پرده', 'Classroom slide decks', '教室で使ったスライド', 'Презентации для уроков'),
      summary: words('دو درس تصویری دربارهٔ زبان انگلیسی و فناوری اطلاعات، در کنار یک ارائهٔ کوتاه از کارهای اولیه‌ام.', 'Two visual lessons on English and information technology, alongside a short early presentation.', '英語と情報技術を扱う2つの教材と、初期に作った短いプレゼンテーション。', 'Два урока с иллюстрациями — по английскому и информационным технологиям — и одна из моих ранних презентаций.'),
      role: words('ارمیا و من دو درس ۱۸ اسلایدی را آماده کردیم. ارائهٔ قدیمی‌ترِ شش اسلایدی کار من است.', 'Armiya and I made the two 18-slide lessons. I put together the earlier six-slide presentation.', '18枚構成の2つの教材をアルミヤと制作しました。それより前の6枚構成の発表は私が作りました。', 'Два урока по 18 слайдов мы сделали с Армией. Более раннюю презентацию из шести слайдов я собрал сам.'),
      story: words('در «ارزش دانش» با مثال‌هایی از اختراع و دانشمندان، زبان انگلیسی را تمرین می‌کنیم. درس دوم مفاهیم فناوری اطلاعات را با سؤال و تصویر پیش می‌برد. یادداشت‌های ارائه به کسی که درس را اجرا می‌کند کمک می‌کنند.', 'The Value of Knowledge uses inventions and scientists to practice English. The second deck teaches information technology with pictures and questions. Presenter notes support both classroom lessons.', '「知識の価値」では発明や科学者を題材に英語を練習します。もう一つの教材は画像と問いで情報技術を扱います。どちらにも授業用の発表者ノートがあります。', 'В «Ценности знаний» примеры из истории изобретений помогают практиковать английский. Во втором уроке вопросы и иллюстрации знакомят с информационными технологиями. К обоим есть заметки докладчика.'),
      evidence: words('هر ۴۲ اسلاید را می‌توانید ورق بزنید. فایل PDF و نسخهٔ قابل‌ویرایش PowerPoint هر سه ارائه هم در دسترس‌اند.', 'Browse all 42 slide previews or open the PDF and editable PowerPoint for each deck.', '全42枚を閲覧でき、各作品のPDFと編集可能なPowerPointも開けます。', 'Можно пролистать все 42 слайда или открыть каждую презентацию в PDF и редактируемом PowerPoint.'),
      url: office('powerpoint'),
    },
    {
      id: 'music', category: 'music', image: 'music.webp', tech: ['Suno', 'Photoshop', 'InShot'],
      title: words('باران و چرخ زمان', 'Rain and the wheel of time', '雨と時の輪', 'Дождь и колесо времени'),
      summary: words('دو قطعه به دو زبان با دو جلد تصویری؛ «雨よ来い» به ژاپنی و «چرخ زمان بازمی‌گردد» به فارسی.', 'Two tracks and two illustrated covers. Come, Rain is in Japanese and Time’s Wheel Turns Back is in Persian.', '日本語の「雨よ来い」とペルシャ語の「時の輪が逆に回る」。2曲それぞれにイラストのジャケットを作りました。', 'Две композиции с отдельными обложками: «Приди, дождь» на японском и «Колесо времени поворачивает вспять» на персидском.'),
      role: words('ایده، انتخاب نتیجه و هدایت خلاق هر دو اثر با من بود. از ابزارهای هوش مصنوعی برای پرورش ایده، متن، موسیقی و کار روی جلدها کمک گرفتم.', 'I directed both tracks and selected the final versions, working with AI tools on the concepts, lyrics, music and cover art.', '企画から最終版の選定までを担当しました。アイデア、歌詞、音楽、ジャケットの制作にはAIツールも使っています。', 'Я отвечал за творческое направление и отбор финальных версий. Для идей, текстов, музыки и обложек использовал ИИ-инструменты.'),
      story: words('ایده‌ها را با Claude پرورش دادم، روی متن‌ها با ChatGPT کار کردم و قطعه‌ها را با Suno ساختم. بعد صدا را با InShot استخراج کردم و کاورها را با Photoshop و ابزارهای تصویری ساختم.', 'I developed ideas with Claude, wrote lyrics with ChatGPT and generated the tracks in Suno. I extracted the audio in InShot and made the cover art with Photoshop and AI imagery tools.', 'Claudeで構想を練り、ChatGPTと歌詞を書き、Sunoで曲を生成しました。InShotで音声を取り出し、Photoshopと画像AIでジャケットを仕上げました。', 'Идеи я развивал с Claude, тексты писал с ChatGPT, а музыку создавал в Suno. Аудио извлёк в InShot, обложки оформил в Photoshop с помощью генеративной графики.'),
      evidence: words('هر دو قطعهٔ کامل و جلدهای اصلی را می‌توانی در پخش‌کنندهٔ موسیقی باز کنی.', 'The music player has both complete tracks and their original cover art.', 'プレイヤーで2曲のフル音源とオリジナルのジャケットを楽しめます。', 'В плеере доступны обе композиции целиком и их оригинальные обложки.'),
      url: player('Music-Portfolio'),
    },
    {
      id: 'manhunt', category: 'software', image: 'manhunt.webp', tech: ['Java', 'Paper', 'Minecraft'],
      title: words('وِکسلند من‌هانت', 'Vexland Manhunt', 'Vexland Manhunt', 'Vexland Manhunt'),
      summary: words('پلاگین سرور ماینکرفت برای تعقیب‌وگریز گروهی، از تعیین نقش بازیکنان تا ردیابی و نتیجهٔ مسابقه.', 'A Minecraft server plugin for a team chase, from assigning roles to tracking runners and announcing the result.', '役割の割り当てから追跡、勝敗の判定までを扱う、チーム対抗のMinecraftサーバープラグイン。', 'Плагин для командной погони в Minecraft: выбор ролей, слежение за беглецами и определение исхода матча.'),
      role: words('این افزونه را با همکاری دوستم علی دهقان‌نژاد، با نام هنری Alivexor، ساختم.', 'I co-created the plugin with my friend Ali Dehghan Nejad, known as Alivexor.', '友人のアリ・デガンネジャド（Alivexor）と共同開発しました。', 'Я разработал плагин вместе с другом Али Деганнеджадом (Alivexor).'),
      story: words('فراری‌ها باید اژدهای اِند را شکست بدهند و شکارچی‌ها در پی آن‌ها هستند. قطب‌نما برای هر شکارچی امکان انتخاب هدف می‌دهد و منوی مدیریت، شروع و پایان هر دور را در اختیار میزبان می‌گذارد.', 'Runners try to defeat the Ender Dragon while Hunters pursue them. A tracking compass lets each Hunter pick a target, and an admin menu gives the host control of a round.', 'ランナーはエンダードラゴンの討伐を目指し、ハンターはその後を追います。コンパスで追跡相手を選び、管理メニューから試合の進行を操作できます。', 'Беглецы пытаются победить дракона Края, а охотники их преследуют. Компас позволяет выбрать цель, а меню администратора помогает ведущему управлять раундом.'),
      evidence: words('راهنمای نسخه‌ها، فایل‌های منتشرشده، نام سازندگان و مشخصات اجزای جانبی در مخزن پروژه آمده است.', 'The repository includes version guides, released builds and credits for the creators and third-party components.', 'バージョン別のガイド、配布ファイル、開発者と外部コンポーネントのクレジットを掲載しています。', 'В репозитории есть инструкции по версиям, сборки и сведения о разработчиках и сторонних компонентах.'),
      url: intro('Vexland_Manhunt'),
    },
    {
      id: 'goldbrain', category: 'software', image: 'goldbrain.webp', tech: ['Flutter', 'FastAPI', 'Python'],
      title: words('گلدبرین', 'GoldBrain', 'GoldBrain', 'GoldBrain'),
      summary: words('گلدبرین را با ارمیا، برادر دوقلویم، ساختم. ۹ ماه روی نسخهٔ اولیهٔ این برنامهٔ مالی کار کردیم و برای رابط آن ۱۱ تم رنگی طراحی کردیم.', 'My twin brother Armiya and I spent nine months building GoldBrain, a prototype financial app. We designed eleven color themes for its interface.', '双子の兄弟アルミヤと9か月かけて、金融アプリ「GoldBrain」を試作しました。画面の配色は11種類用意しました。', 'Мы с моим братом-близнецом Армией девять месяцев работали над прототипом финансового приложения GoldBrain. Для интерфейса мы разработали 11 цветовых тем.'),
      role: words('برای ساخت برنامه از Flutter، Python و FastAPI استفاده کردیم. حین ساخت گلدبرین، با کمک آموزش‌های آنلاین و ابزارهای هوش مصنوعی برنامه‌نویسی یاد می‌گرفتم.', 'We used Flutter, Python and FastAPI. I learned to program as we built GoldBrain, with help from online tutorials and AI tools.', '開発にはFlutter、Python、FastAPIを使いました。私はオンライン教材やAIツールを活用し、この開発を通じてプログラミングの多くを学びました。', 'В работе мы использовали Flutter, Python и FastAPI. Многому в программировании я научился именно на этом проекте, пользуясь онлайн-уроками и инструментами ИИ.'),
      story: words('هزینهٔ زیرساخت و ریسک مالی باعث شد پیش از انتشار برنامه، توسعه را متوقف کنیم. قابلیت پیش‌بینی بازار و امکان معامله با پول واقعی به مرحلهٔ انتشار نرسیدند.', 'Infrastructure costs and financial risk led us to archive the prototype before release. Market forecasting and live trading remained unfinished.', 'インフラ費用と金融リスクを考慮して、公開前に開発を終了しました。市場予測と実際の取引機能は未完成のままです。', 'Из-за расходов на инфраструктуру и финансовых рисков мы остановили разработку до выпуска приложения. Функции прогнозирования рынка и реальных сделок остались незавершёнными.'),
      evidence: words('کد و یادداشت‌های پروژه را بایگانی کردیم. رنگ‌های این صفحه و فهرست هشت زبان برنامه از کد رابط کاربری گلدبرین گرفته شده‌اند.', 'The archive contains our source code and development notes. The colors and eight language options shown here come from the original interface code.', 'ソースコードと開発記録を保存しています。このページの配色と8言語の選択肢は、当時の画面のコードに基づいています。', 'В архиве сохранились код и записи о разработке. Цвета и список из восьми языков на этой странице взяты из исходного кода интерфейса.'),
      url: intro('GoldBrain'),
      gallery: [{
        image: 'films/software-goldbrain.webp',
        caption: words('قابی از معرفی گلدبرین در ویدیوی برنامه‌ها', 'A frame from the GoldBrain chapter of the software video', 'ソフトウェア紹介動画のGoldBrainのシーン', 'Кадр из видеопрезентации GoldBrain')
      }],
    },
    {
      id: 'phone', category: 'animation', image: 'phone.webp', tech: ['Stick Nodes', 'Minecraft'],
      title: words('اولین فریم‌ها با گوشی', 'First frames on a phone', 'スマホで作った最初のコマ', 'Первые кадры на телефоне'),
      summary: words('از صداپیشگی چند شخصیت در یک داستان مدرسه‌ای تا تدریس مختصات ریاضی با انیمیشن.', 'A school story with a cast I voiced myself, a lesson on coordinates and other surviving phone-era shorts.', '一人で何役も演じた学校の物語、座標を教える作品など、学生時代にスマートフォンで作った短編。', 'Школьная история, где я озвучил сразу несколько персонажей, урок о координатах и другие ранние работы на телефоне.'),
      role: words('در دوران مدرسه انیمیشن‌های دوبعدی‌ام را با Stick Nodes می‌ساختم و بعضی از آن‌ها را خودم دوبله می‌کردم. برادرم هم در ویدیوهای ماینکرفت حضور داشت.', 'I made the 2D animations in Stick Nodes at school age and voiced several roles. My brother also appeared in the Minecraft videos.', '学生時代にStick Nodesで2Dアニメを作り、複数の声も自分で演じました。Minecraftの映像には兄弟も出演しています。', 'В школьные годы я делал 2D-анимацию в Stick Nodes и сам озвучивал нескольких героев. В видео по Minecraft участвовал и мой брат.'),
      story: words('«عاقبت فرار از مدرسه» اولین کارم بود که بین هم‌کلاسی‌ها دست‌به‌دست شد. بعد برای جشنوارهٔ خوارزمی یک درس مختصات ساختم؛ فیلم کامل شد، ولی به مهلت ارسال نرسید.', 'The Consequences of Running Away from School was the first short that caught on with my classmates. Later I finished a coordinate-geometry lesson for the Khwarizmi competition, but missed the submission window.', '学校を抜け出す少年の短編は、初めてクラスで話題になった作品です。その後、ハーラズミー大会に向けて座標の教材を完成させましたが、応募期限には間に合いませんでした。', 'История о побеге из школы стала первой моей работой, которую обсуждали одноклассники. Позже я закончил урок о координатах для конкурса Хорезми, но отправить его в срок не удалось.'),
      evidence: words('۱۳ ویدیوی باقی‌مانده، یادداشت هر فیلم و عکس‌های مرجع مدرسه در آرشیو گرد آمده‌اند.', 'The archive brings together 13 surviving videos, film notes and school location references.', '残っている映像13本を、各作品の解説と学校を撮った資料写真とともに収録しています。', 'В архиве собраны 13 сохранившихся видео, заметки о съёмках и фотографии школьных локаций.'),
      url: doc('Animation-Portfolio', lang => 'history/phone-era/' + lang + '/index.md'),
    },
    {
      id: 'personal', category: 'personal', image: 'portrait.webp', tech: ['Photoshop'],
      title: words('پشت نام Farland_game', 'Behind Farland_game', 'Farland_game の素顔', 'За именем Farland_game'),
      summary: words('خاطره‌های تصویری من از خانواده و دوستان، آزمایش‌های تصویری و شبی که اولین کتابم به دستم رسید.', 'A photo journal of family, friends, visual experiments and the evening my first book arrived.', '家族や友人、ビジュアル実験、初めての著書が届いた夜を記録した写真日記。', 'Фотодневник о семье, друзьях, визуальных экспериментах и вечере, когда я получил свою первую книгу.'),
      role: words('خاطرهٔ هر عکس را خودم نوشته‌ام. در گالری توضیح داده‌ام کدام عکس را در آتلیه گرفته‌ام، کدام را خودم ویرایش کرده‌ام و کدام اثر یکی از همکارانم است.', 'I wrote the memories behind the pictures and identified studio portraits, personal edits and contributions from collaborators.', '写真ごとの思い出を書き、写真館でのポートレート、自分で編集した作品、仲間の作品を紹介しています。', 'Я записал воспоминания о снимках и указал, где студийный портрет, моя обработка или работа друзей и соавторов.'),
      story: words('اولین ۵۰ جلد کتابم که رسید، مادرم کیک خرید. شب با او و ارمیا عکس گرفتیم و همان‌جا کیک را خوردیم. آن عکس در کنار عکس‌های دوران مدرسه و شروع THE APEX، بخشی از قصهٔ این آرشیو است.', 'When the first 50 copies of my book arrived, my mother bought a cake. That evening Armiya, my mother and I took photos and shared it. That memory sits here alongside school days and the beginnings of THE APEX.', '最初の50冊が届いた日、母がケーキを買ってきてくれました。その夜は母とアルミヤと写真を撮り、3人で食べました。学校生活やTHE APEXの始まりとともに、その記憶も収めています。', 'Когда приехали первые 50 экземпляров книги, мама купила торт. Вечером мы с ней и Армией сфотографировались и съели его вместе. Эта история хранится рядом со школьными снимками и первыми кадрами THE APEX.'),
      evidence: words('گالری عمومی شامل عکس، ویدیو و خاطره‌هایی است که خودم برای هر مورد تعریف کرده‌ام.', 'The public gallery pairs photographs and videos with my own memories of making them.', '公開ギャラリーでは写真と映像を、それぞれにまつわる私の思い出とともに見られます。', 'В открытой галерее фотографии и видео сопровождаются моими воспоминаниями.'),
      url: urls(lang => 'https://farlandgame.github.io/archive/' + lang + '/?q=personal-video-'),
    },
    {
      id: 'autoclicker', category: 'software', image: 'autoclicker.webp', tech: ['Python', 'Tkinter', 'Windows API'],
      title: words('اتوکلیکر فارلند', 'Farland Auto Clicker', 'Farland Auto Clicker', 'Farland Auto Clicker'),
      summary: words('اتوکلیکر فارلند را برای ویندوز ساختم. با هر بار فشردن دکمهٔ ماوس، برنامه به مدت یک ثانیه کلیک را تکرار می‌کند.', 'A Windows utility with a Persian interface. Each physical click starts its own one-second burst of additional clicks.', '1回のクリックをきっかけに1秒間の連続クリックを行う、ペルシャ語UIのWindowsツール。', 'Утилита Windows с персидским интерфейсом: каждое физическое нажатие запускает собственную секундную серию дополнительных кликов.'),
      role: words('رابط فارسی برنامه را با Python و Tkinter طراحی و پیاده‌سازی کردم.', 'I built the Windows app and its Persian interface with Python and Tkinter.', 'PythonとTkinterを使い、Windowsアプリとペルシャ語の操作画面を作りました。', 'Я разработал приложение для Windows и его персидский интерфейс на Python и Tkinter.'),
      story: words('برای دکمه‌های چپ و راست ماوس تنظیمات جداگانه‌ای گذاشتم. برنامه کلیک کاربر را از کلیک‌هایی که خودش می‌سازد تشخیص می‌دهد تا ناخواسته وارد یک چرخهٔ تکراری نشود.', 'Left and right buttons have independent rates and switches. The program distinguishes physical input from the clicks it generates so a burst cannot trigger itself.', '左右のボタンに別々の速度とスイッチを用意しました。物理入力と合成クリックを区別するので、自動生成したクリックが次の連打を誤って始めることを防げます。', 'Для левой и правой кнопок задаются свои частота и переключатель. Программа различает физическое нажатие и сгенерированный клик, поэтому серия не запускает саму себя.'),
      evidence: words('تصویر رابط کاربری، کد برنامه، نسخهٔ ویندوز و آزمون‌های زمان‌بندی در مخزن پروژه قرار دارند.', 'The repository contains an interface preview, Windows build, source and simulated scheduling tests.', '画面プレビュー、Windows版、ソースコード、スケジューリングのシミュレーションテストを公開しています。', 'В репозитории доступны снимок интерфейса, сборка для Windows, исходники и тесты планировщика с имитацией ввода.'),
      url: intro('Farland_autcliker'),
    },
  ];
})();
