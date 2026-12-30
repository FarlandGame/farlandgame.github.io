export function renderStudy(id,lang){
  const t=(fa,en,ja,ru)=>({fa,en,ja,ru})[lang];
  const assets='../../../assets/',media=assets+'cases/';
  const contact='mailto:farland.game158@gmail.com';
  const group=(title,body,anchor)=>`<section class="study-block" id="${anchor}" aria-labelledby="${anchor}-title"><h2 id="${anchor}-title">${title}</h2>${body}</section>`;
  const action=(href,label,primary=false)=>`<a class="study-link${primary?' hot':''}" href="${href}">${label}</a>`;
  const paths={goldbrain:'#palettes',rokhdesk:'#demo',book:'#sample',nova:'#chart',apex:'#screening'};
  const jump={goldbrain:t('مقایسهٔ تم‌ها','Compare themes','テーマを試す','Посмотреть темы'),rokhdesk:t('دموی ۴۴ ثانیه‌ای','Watch the 44-second demo','44秒のデモを見る','Смотреть демо · 44 с'),apex:t('پشت قاب THE APEX','Behind the frame','カットの舞台裏','За кадром THE APEX'),book:t('درس ژست‌دهی شخصیت','Open the posing lesson','ポーズの授業を開く','Открыть урок по позам'),nova:t('از سلول به نمودار','From cell to chart','セルからグラフへ','От ячейки к диаграмме')};
  const resumes=action(`../../../resume/${lang}/index.html`,t('رزومهٔ بردیا','Bardiya’s résumé','バルディヤの経歴','Резюме Бардии'));
  const early=action(`../../phone/${lang}/index.html`,t('اولین فریم‌هایی که با گوشی ساختم','The first frames I made on a phone','スマホで作った初期の作品','Мои первые кадры на телефоне'));
  const email=action(contact,'<bdi>farland.game158@gmail.com</bdi>');
  const langTrack={fa:'فارسی',en:'English',ja:'日本語',ru:'Русский'};
  if (!Object.hasOwn(paths,id)) return null;

  function app(){
    const modes=['horizontal','vertical'];
    const labels=[t('افقی · ۴۴ ثانیه','Landscape · 44 seconds','横型 · 44秒','Горизонтальный · 44 с'),t('عمودی · ۲۶ ثانیه','Portrait · 26 seconds','縦型 · 26秒','Вертикальный · 26 с')];
    const display=t('تصاویر از خود برنامه ضبط شده‌اند. این ویدیو با اطلاعات نمونه، صدای مصنوعی و زیرنویس تهیه شده است.','Real app screens with demonstration data, a synthetic voice and captions.','実際のアプリ画面。デモデータ、合成音声、字幕付き。','Реальный интерфейс с демонстрационными данными, синтезированным голосом и субтитрами.');
    const film=modes.map((mode,i)=>`<figure class="app-film" data-mode="${mode}" ${i?'hidden':''}><video controls preload="none" playsinline width="${i?720:1280}" height="${i?1280:720}" aria-label="${labels[i]}" poster="${media}rokh-${mode}.webp" src="${media}rokh-${mode}.mp4">${Object.entries(langTrack).map(([l,name])=>`<track kind="captions" label="${name}" srclang="${l}" src="${media}rokh-${mode}.${l}.vtt"${l===lang?' default':''}>`).join('')}</video><figcaption>${display}</figcaption></figure>`).join('');
    const selector=`<div class="study-tabs" data-controls="films">${labels.map((x,i)=>`<button type="button" data-mode="${modes[i]}" aria-pressed="${!i}">${x}</button>`).join('')}</div>`;
    const demo=group(jump[id],selector+film,'demo');
    const client=t('رخ‌دسک را برای آرایشگاه «رخ به رخ» در مراغه ساختم. آقای حمید، مدیر آرایشگاه، از این برنامه استفاده می‌کند.','I designed and developed the app for Rokh Be Rokh Barbershop in Maragheh. Mr. Hamid operates the salon.','マラーゲの理容室Rokh Be Rokhの依頼で設計・開発。利用者は店長のハミド氏です。','Я спроектировал и разработал приложение для салона Rokh Be Rokh в Мераге. Им пользуется управляющий салоном господин Хамид.');
    const simTitle=t('اگر قیمت‌ها عوض شوند، هزینهٔ نوبت قبلی چه می‌شود؟','What happens to an old booking when prices change?','料金改定後、過去の予約額はどうなる？','Что происходит с ценой старой записи при смене тарифа?');
    const intro=t('در نمونهٔ زیر، مشتری برای امروز دو خدمت رزرو کرده است. قیمت اصلاح مو را برای فردا تغییر دهید و مبلغ دو نوبت را مقایسه کنید. همهٔ قیمت‌ها فرضی و به تومان‌اند.','Web simulation with fictional prices in tomans. Today’s booking includes two services. Change tomorrow’s haircut tariff.','架空の料金（トマン）を使ったウェブ実演。今日の予約は2つの施術。明日のカット料金を変えてください。','Веб-демонстрация с условными ценами в томанах. Сегодня записаны две услуги. Измените тариф на стрижку для завтра.');
    const currency=n=>Intl.NumberFormat(lang).format(n);
    const sim=`<p>${intro}</p><div class="receipt"><div><span>${t('نوبت ثبت‌شدهٔ امروز','Today’s agreed booking','本日の予約額','Согласовано сегодня')}</span><div class="receipt-line">${t('اصلاح مو','Haircut','カット','Стрижка')}<b>${currency(180000)}</b></div><div class="receipt-line">${t('مرتب‌کردن ریش','Beard trim','ひげの手入れ','Уход за бородой')}<b>${currency(70000)}</b></div><strong>${currency(250000)}</strong></div><div><label for="rate">${t('تعرفهٔ اصلاح موی فردا','Tomorrow’s haircut tariff','明日のカット料金','Завтрашний тариф на стрижку')}</label><select id="rate">${[180000,200000,230000].map(n=>`<option value="${n}">${currency(n)}</option>`).join('')}</select><span>${t('هزینهٔ نوبت جدید با همین دو خدمت','New booking with both services','同じ2施術の新規予約額','Сумма новой записи на две услуги')}</span><output id="bill" for="rate" aria-live="polite">${currency(250000)}</output></div></div>`;
    return {body:`<p class="comm-credit">${client}</p>`+demo+group(simTitle,sim,'agreed-prices'),more:resumes+email,cover:`cases/rokh-${lang}.webp`};
  }

  function apex(){
    const names=['Farland Game','Alivexor','Armiya Fabix','AT Edits'];
    const times=[['0.75','2.10'],['3.30','4.65'],['6.15','7.30'],['8.80','9.80']];
    const notes=[
      t('در آغاز، حرف F وسط قاب است. با ورود کارت معرفی، شخصیت به سمت راست می‌رود و سمت چپ قاب برای نوشته خالی می‌شود.','The F begins at center. When the card arrives, the avatar moves right and the left side opens up for text.','中央のFが目印。カードの登場で人物が右へ移り、左に文字の余白が生まれます。','Сначала F в центре. Затем персонаж смещается вправо, освобождая место для текста слева.'),
      t('در فریم اول، تاج روی پس‌زمینهٔ زرد روشن دیده می‌شود. سپس شخصیت کوچک‌تر می‌شود تا نام Alivexor در سمت چپ قاب جا بگیرد.','The crown stands out against yellow. The avatar becomes smaller in frame as Alivexor’s name appears on the left.','黄色の背景に王冠が浮かびます。人物が小さくなり、左にAlivexorの名前が入ります。','Корона выделяется на жёлтом. Фигура становится меньше, слева появляется имя Alivexor.'),
      t('دست‌های شخصیت آبی ابتدا پایین‌اند. در کارت بعدی باز می‌شوند و خط شانه‌ها نگاه را به متن برمی‌گرداند.','The blue avatar begins with arms down. They open as the card enters, extending a line from the shoulders toward the text.','下がっていた青い人物の腕がカードとともに開き、肩から文字へ視線を導きます。','Сначала руки синего персонажа опущены. С открытием карточки жест направляет взгляд к тексту.'),
      t('شخصیت از پهلو دیده می‌شود. چرخش رو به دوربین، نشان AT را هم‌زمان با ظاهر شدن کارت معرفی خوانا می‌کند.','The figure starts in profile. Turning toward the camera reveals the AT lettering as the editing credit appears.','横向きの人物が正面を向き、編集紹介と同時に胸のATが読めるようになります。','Персонаж поворачивается от профиля к камере. В момент появления карточки на груди читается AT.')];
    const before=t('فریم اول','Earlier frame','前のフレーム','Ранний кадр'),after=t('فریم بعد','Later frame','後のフレーム','Поздний кадр');
    const nav=`<nav class="shots" aria-label="${t('انتخاب نمای پشت‌صحنه','Choose a shot','カットを選択','Выбрать план')}">${names.map((n,i)=>`<a href="#shot-${i+1}"><img src="${assets}reel-${['farland','alivexor','fabix','atedits'][i]}.webp" alt=""><span><bdi>${n}</bdi> <small dir="ltr">${times[i][0]}s</small></span></a>`).join('')}</nav>`;
    const shots=names.map((n,i)=>`<article id="shot-${i+1}" class="shot-study"><header><h3 lang="en">${n}</h3><span dir="ltr">${times[i][0]}s → ${times[i][1]}s</span></header><div class="compare-frame"><img class="late" src="${media}apex-${i+1}-later.webp" width="1040" height="585" loading="lazy" alt="${after} · ${n}"><img class="early" width="1040" height="585" src="${media}apex-${i+1}.webp" loading="lazy" alt="${before} · ${n}"><span class="split-line"></span><input type="range" dir="ltr" min="0" max="100" value="50" aria-label="${before} / ${after} · ${n}"></div><div class="compare-buttons"><button type="button" data-split="100">${before} · <bdi>${times[i][0]}s</bdi></button><button type="button" data-split="0">${after} · <bdi>${times[i][1]}s</bdi></button></div><p>${notes[i]}</p></article>`).join('');
    const explanation=t('این چهار جفت فریم را از کلیپ هشتم انتخاب کردم. خط وسط هر تصویر را جابه‌جا کنید تا تغییر ترکیب‌بندی همان نما را ببینید.','Four pairs of frames sampled from the eighth clip. Slide the divider to follow how each composition changes.','第8作から切り出した4組のフレームです。境界線を動かすと構図の変化を比較できます。','Четыре пары кадров восьмого клипа. Сдвигайте разделитель, чтобы увидеть изменение композиции в каждом плане.');
    const player=`<video class="screen-film" controls playsinline preload="none" width="1280" height="720" poster="${assets}reel-cover.webp" src="${assets}reel-apex.mp4" aria-label="THE APEX · 13 s"></video><div class="asset-links">${action('https://github.com/FarlandGame/Animation-Portfolio/releases/download/main-collection/8.mp4',t('اصل فیلم · 4K · MP4 · 34.8 MB','Original film · 4K · MP4 · 34.8 MB','オリジナル · 4K · MP4 · 34.8 MB','Оригинал · 4K · MP4 · 34,8 МБ'))}</div><p>${explanation}</p>${nav}<div class="shot-list">${shots}</div>`;
    return {body:group(jump[id],player,'screening'),more:action(`https://github.com/FarlandGame/Animation-Portfolio/blob/main/sources/blender/${lang}/B23.md`,t('B23 · فایل بلندر تریلر معرفی شخصیت‌های THE APEX','B23 · Blender file for the THE APEX character trailer','B23 · THE APEXのキャラクター予告編のBlenderファイル','B23 · Blender-файл трейлера персонажей THE APEX'))+action(`../../../index.html?lang=${lang}#journal`,t('بردیا و Alivexor در آلبوم شخصی','Bardiya and Alivexor in the personal album','個人アルバムで見るバルディヤとAlivexor','Бардия и Alivexor в личном альбоме')),cover:'reel-cover.webp'};
  }
  function book(){
    const pub='https://shop.motekhassesan.com/product/آموزش-انیمیشن-سازی-تصویری/';
    const ebook='https://taaghche.com/book/235981/آموزش-انیمیشن-سازی-تصویری';
    const title=t('درس ژست‌دهی · صفحهٔ ۳۲','The posing lesson · page 32','ポーズのレッスン · 32ページ','Урок о позах · страница 32');
    const options=[t('حالت اول','First pose','最初のポーズ','Первая поза'),t('حالت دوم','Second pose','次のポーズ','Вторая поза')],play=t('پخش حرکت','Play movement','動きを再生','Показать движение');
    const guide=t('به جای مچ دست در دو تصویر دقت کنید. با تغییر زاویهٔ ساعد در فریم دوم، شخصیت شروع به دست تکان دادن می‌کند.','Follow the wrist in the two original lesson figures. The new angle of the forearm starts a wave in the second frame.','元の図で手首を見比べてください。2コマ目の前腕の角度が、手を振る動きの始まりです。','Посмотрите на запястье в двух рисунках урока. Поворот предплечья во втором кадре начинает жест приветствия.');
    const open=t('مشاهدهٔ صفحهٔ درس در اندازهٔ اصلی','Read the complete sample page at full size','見本ページを原寸で読む','Открыть страницу урока в полном размере');
    const pose=`<div class="paper-spread"><a href="${media}posing.webp" class="page-proof"><img loading="lazy" src="${media}posing.webp" width="772" height="1089" alt="${title}"><span>${open} ↗</span></a><div class="pose-work"><h3>${t('یک دست، دو فریم','One hand, two frames','片手と2コマ','Одна рука, два кадра')}</h3><p>${guide}</p><div class="pose-detail"><img id="pose-photo" width="132" height="186" src="${media}pose-1.webp" alt="${options[0]}"></div><div class="study-tabs" data-controls="pose">${options.map((o,i)=>`<button type="button" data-pose="${i+1}" aria-pressed="${!i}">${o}</button>`).join('')}<button type="button" data-play>${play} ▷</button></div></div></div>`;
    const editions=t('نشر متخصصان نسخهٔ فارسی این کتاب ۷۷ صفحه‌ای را با ویراستاری سحر قربانی منتشر کرده است. نام بردیا علیزاده روی جلد فارسی آمده است. ارمیا در تهیهٔ کتاب و نسخهٔ انگلیسی آن همکاری کرده است. انتشار نسخهٔ انگلیسی هنوز در برنامه است.','The Persian print edition has 77 pages. Published by Motekhassesan and edited by Sahar Ghorbani, the Persian cover credits Bardiya Alizadeh. Armiya contributed to the book project and the forthcoming English edition.','ペルシャ語版は全77ページ。Motekhassesan刊、編集はSahar Ghorbani。表紙の著者名はバルディヤ・アリザデ。アルミヤは書籍プロジェクトと刊行予定の英語版に参加しています。','Персидское издание содержит 77 страниц. Издательство Motekhassesan, редактор Сахар Горбани, на обложке указан Бардия Ализаде. Армия участвовал в проекте и подготовке будущего английского издания.');
    return {body:group(title,pose,'sample')+group(t('چاپ اول فارسی','First Persian edition','ペルシャ語初版','Первое персидское издание'),`<p>${editions}</p><p dir="ltr">ISBN 978-622-449-026-1</p><div class="asset-links">${action(pub,t('چاپی · نشر متخصصان','Print · Motekhassesan','紙版 · 出版社','Бумажная книга · издательство'))}${action(ebook,t('دیجیتال · طاقچه','Digital · Taaghche','電子書籍 · Taaghche','Электронная книга · Taaghche'))}</div>`,'editions'),more:early+action(`../../../index.html?lang=${lang}#journal`,t('عکس‌های شب رسیدن ۵۰ جلد اول کتاب','The evening the first 50 copies arrived','最初の50冊が届いた夜','Вечер, когда пришли первые 50 книг')),cover:'book.webp'};
  }
  function nova(){
    const units=t('میلیون دلار','USD millions','単位：百万米ドル','млн долл. США');
    const guide=t('شرکت و ارقام این گزارش فرضی‌اند. عددی را از جدول Excel انتخاب کنید تا ستون مربوط به آن در نمودار Word مشخص شود.','The company and all figures are fictional. Select an Excel value to locate its bar on the original Word chart.','架空の企業・数値です。Excelの値を選ぶと、Wordの元のグラフ内で対応する棒が示されます。','Компания и все показатели вымышлены. Выберите значение из Excel, чтобы найти столбец на исходной диаграмме Word.');
    const data=[[3.6,4.8],[4,5.2],[4.3,5.8],[4.9,6.6]];
    const matrix=`<div class="nova-pair"><div class="nova-figure"><img src="${media}nova-quarterly.webp" width="852" height="450" alt="${t('نمودار درآمد فصلی در صفحهٔ سیزدهم گزارش','Quarterly revenue chart on PDF page 13','PDFの13ページの四半期別売上グラフ','Диаграмма квартальной выручки на странице 13 PDF')}"><span id="bar-highlight" hidden></span></div><div><table dir="ltr" class="data-table"><caption>${units} · Excel</caption><thead><tr><th>Q</th><th>2025</th><th>2026</th></tr></thead><tbody>${data.map((a,i)=>`<tr><th scope="row">Q${i+1}</th>${a.map((v,j)=>`<td><button aria-label="Q${i+1}, ${2025+j}, ${v} · ${units}" type="button" data-cell="${String.fromCharCode(66+j)}${i+7}" data-col="${2*i+j}" data-value="${v}" aria-pressed="false">${v.toFixed(1)}</button></td>`).join('')}</tr>`).join('')}</tbody></table><output id="cell-address" dir="ltr" aria-live="polite">Quarterly_Revenue!B7:C10</output></div></div>`;
    const source='https://github.com/FarlandGame/Office-Portfolio/releases/download/nova-tech-2026-v4/';
    const files=[['NOVA_TECH_Annual_Performance_Report_2026_V4.pdf','PDF · 239 KB'],['NOVA_TECH_Annual_Performance_Report_2026_V4.docx','Word · DOCX · 5.37 MB'],['NOVA_TECH_Master_Data_2026.xlsx','Excel · XLSX · 15.2 KB'],['NOVA_TECH_Professional_Report_Template.dotx','Template · DOTX · 177 KB'],['NOVA_TECH_2026_FINAL.zip','ZIP · 6.80 MB']];
    return {body:group(t('درآمد فصل به فصل','Revenue, quarter by quarter','四半期ごとの売上','Выручка по кварталам'),`<p>${guide}</p>${matrix}`,'chart')+group(t('گزارش و فایل‌های ویرایش‌پذیر','Report and editable originals','レポートと編集用ファイル','Отчёт и редактируемые файлы'),`<div class="asset-links">${files.map(([f,s])=>action(source+f,`<bdi>${s}</bdi>`)).join('')}</div>`,'downloads'),more:action(`../../powerpoint/${lang}/index.html`,t('ارائه‌های پاورپوینت بردیا و ارمیا','Presentations by Bardiya and Armiya','バルディヤとアルミヤのプレゼンテーション','Презентации Бардии и Армии'))+resumes,cover:'nova.webp'};
  }
  const result=({rokhdesk:app,apex,book,nova,goldbrain:()=>themeStudy(t,group,action,resumes,lang)})[id]();
  result.cta=action(paths[id],jump[id],id!=='goldbrain'&&id!=='rokhdesk');
  result.moreTitle=t('پیشنهاد بعدی','Explore next','次に見る','Дальше');
  return result;
}

// The swatches use the primary and background fields in the archived Flutter
// picker, in its enum order. The contour print is a color study for the site.
function themeStudy(t,group,action,resumes,lang){
  const source='https://github.com/FarlandGame/GoldBrain/blob/main/frontend/lib/screens/selection_screen.dart';
  const swatches=[
    ['gold','#D4AF37','#030303', t('طلایی','Gold','ゴールド','Золотой')],
    ['blue','#38BDF8','#020B16', t('آبی','Blue','ブルー','Голубой')],
    ['pink','#FF4FB8','#160710', t('صورتی','Pink','ピンク','Розовый')],
    ['purple','#A970FF','#0C0618', t('بنفش','Purple','パープル','Фиолетовый')],
    ['green','#22C55E','#031009', t('سبز','Green','グリーン','Зелёный')],
    ['white','#9A6700','#F3F6FA', t('سفید','White','ホワイト','Белый')],
    ['black','#E5E7EB','#000000', t('مشکی','Black','ブラック','Чёрный')],
    ['red','#EF4444','#140405', t('قرمز','Red','レッド','Красный')],
    ['orange','#F97316','#160A02', t('نارنجی','Orange','オレンジ','Оранжевый')],
    ['deepBlue','#2563EB','#010817', t('آبی تیره','Deep blue','ディープブルー','Тёмно-синий')],
    ['brown','#A16207','#130B07', t('قهوه‌ای','Brown','ブラウン','Коричневый')]
  ];
  const languages=[['en','English'],['fa','فارسی'],['ja','日本語'],['ru','Русский'],['zh-Hans','简体中文'],['ar','العربية'],['tr','Türkçe'],['fr','Français']];
  const title=t('یازده تم برای یک رابط کاربری','One interface, eleven themes','ひとつの画面、11のテーマ','Один интерфейс, одиннадцать тем');
  const help=t('یک تم را انتخاب کنید تا رنگ اصلی و پس‌زمینهٔ آن را کنار هم ببینید. کد رنگ‌ها از نسخهٔ بایگانی‌شدهٔ گلدبرین گرفته شده است.','Select a swatch to compare the primary and background colors from our Flutter code.','色見本を選ぶと、Flutterのコードで定義したメインカラーと背景色を比較できます。','Выберите образец, чтобы сравнить основной цвет и фон из нашего кода на Flutter.');
  const primary=t('رنگ اصلی','Primary','メインカラー','Основной цвет');
  const background=t('پس‌زمینه','Background','背景色','Фон');
  const languageLabel=t('زبان‌های منوی برنامه','Eight languages in the picker','言語メニューの8言語','Восемь языков в меню');
  const sourceLabel=t('کد صفحهٔ انتخاب زبان و تم','Theme and language source','テーマと言語のソースコード','Код выбора темы и языка');
  const contours=Array.from({length:44},(_,i)=>
    `<ellipse rx="186" ry="78" transform="translate(${178+4*i} 130) rotate(${-44+i*3})"/>`
  ).join('');
  const engraving=`<svg width="0" height="0" class="gb-defs" aria-hidden="true"><defs><g id="gb-contours">${contours}</g></defs></svg>`;
  const samples=swatches.map(([key,color,paper,label],i)=>{
    const vars=`--primary:${color};--background:${paper}`;
    return `<input class="gb-choice" type="radio" name="palette" id="gb-${key}" aria-label="${label}" aria-describedby="gb-${key}-values"${i?'':' checked'}>
      <label for="gb-${key}" title="${label}" style="${vars}"><span aria-hidden="true">✓</span></label>
      <div class="gb-print" style="${vars}">
        <div><h3>${label}</h3>
          <dl id="gb-${key}-values">
            <div><dt>${primary}</dt><dd dir="ltr">${color}</dd></div>
            <div><dt>${background}</dt><dd dir="ltr">${paper}</dd></div>
          </dl>
        </div>
        <svg viewBox="0 0 530 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor"><use href="#gb-contours"/></svg>
      </div>`;
  }).join('\n');
  const menu=languages.map(([code,name])=>`<li lang="${code}" dir="auto">${name}</li>`).join('');
  const body=`<p id="gb-help">${help}</p>
    ${engraving}
    <div class="gb-palettes" role="radiogroup" aria-labelledby="palettes-title" aria-describedby="gb-help">${samples}</div>
    <div class="gb-languages"><h3>${languageLabel}</h3><ul>${menu}</ul></div>
    <a class="gb-source" href="${source}">${sourceLabel} <bdi>selection_screen.dart</bdi> <span aria-hidden="true">↗</span></a>`;
  return {
    cover:'goldbrain.webp', style:'goldbrain-study.css',
    body:group(title,body,'palettes'),
    headings:{
      story:t('چرا گلدبرین را بایگانی کردیم','Why we archived GoldBrain','開発を終了した理由','Почему мы отправили GoldBrain в архив'),
      evidence:t('کد و مستندات','Code and documentation','ソースコードと資料','Код и документация')
    },
    more:action(`../../rokhdesk/${lang}/index.html`,t('رخ‌دسک','RokhDesk','RokhDesk','RokhDesk'))+resumes
  };
}
