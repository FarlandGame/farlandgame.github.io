// Four printable editions. Render the studio's byline and watch links once at
// build time so a shared URL and a PDF stay useful without a running app.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import art from '../dist/portrait-art.js';
const {background,composeName,lens,mark,rule,sheet}=art;
import filmRoom from '../dist/film-room.js';

const site = new URL('../dist/', import.meta.url);
const origin = 'https://farlandgame.github.io/';
const email = 'farland.game158@gmail.com';
const window = {STUDIO_PRERENDER:true, FarlandFilms:filmRoom};
const context = {window,location:new URL(origin),URL,URLSearchParams,document:{getElementById:()=>null}};
for (const file of ['catalog.js', 'language.js', 'curated-visibility.js', 'studio.js']) {
  runInNewContext(await readFile(new URL(file,site),'utf8'),context,{filename:file});
}
const {edition, brand, arrow, themeLink, reels, watchGold} = window.studioEdition;
const escape = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const names = {fa:'فارسی', en:'English', ru:'Русский', ja:'日本語'};
const copy = {
  fa: {
    print:'چاپ',pdf:'دانلود رزومهٔ فارسی',work:'پروژه‌های منتخب',contact:'تماس',updated:'آخرین ویرایش',rokh:'ویدیوی رخ‌دسک',apex:'تماشای THE APEX',book:'معرفی کتاب',
    intro:'انیمیشن را با گوشی شروع کردم. بعد با برادر دوقلویم ارمیا، تجربه‌مان را در یک کتاب مصور نوشتیم. امروز هم انیمیشن سه‌بعدی می‌سازم و هم نرم‌افزار طراحی می‌کنم.',
    projects:{
      goldbrain:'من و ارمیا نُه ماه روی گلدبرین، برنامه‌مان برای بررسی داده‌های بازار، کار کردیم. در این مسیر از آموزش‌های آنلاین و هوش مصنوعی کمک گرفتم. این نمونهٔ اولیه اکنون بایگانی شده است.',
      rokhdesk:'رخ‌دسک را برای آرایشگاه «رخ به رخ» طراحی کردم و نوشتم. مدیر آرایشگاه با این برنامهٔ اندرویدی نوبت‌ها و حساب مشتری‌ها را مدیریت می‌کند.',
      apex:'صحنه‌های سه‌بعدی معرفی شخصیت‌های سرور داستانی ماینکرفت‌مان را در بلندر ساختم. در قسمت هشتمِ این مجموعه، من، علی و ارمیا معرفی می‌شویم.',
      book:'این راهنمای مصور را برای آموزش انیمیشن‌سازی با گوشی نوشتم. ارمیا هم در آماده‌سازی کتاب و نسخهٔ انگلیسی آن با من همکاری کرد.'
    }
  },
  en: {
    print:'Print',pdf:'Download résumé',work:'Selected projects',contact:'Contact',updated:'Last edited',rokh:'Watch RokhDesk',apex:'Watch THE APEX',book:'View book',
    intro:'I started animating on my phone. My twin brother Armiya and I turned what we learned into an illustrated book. Today I make 3D films and build software.',
    projects:{
      goldbrain:'Armiya and I spent nine months building a financial prototype, now archived. I learned much of the programming through online tutorials and AI assistance.',
      rokhdesk:'I designed and developed this Android app for Rokh Be Rokh Barbershop. The owner uses it to manage bookings and client accounts.',
      apex:'I built the 3D scenes for a series introducing characters from our story-driven Minecraft server. Episode eight features Ali, Armiya and me.',
      book:'I wrote the Persian guide to animating on a phone. Armiya contributed to the book and worked with me on the English edition.'
    }
  },
  ru: {
    print:'Печать',pdf:'Скачать резюме',work:'Избранные проекты',contact:'Связаться',updated:'Обновлено',rokh:'Смотреть RokhDesk',apex:'Смотреть THE APEX',book:'О книге',
    intro:'Первые анимации я делал на телефоне. Вместе с братом-близнецом Армией мы собрали свой опыт в иллюстрированной книге. Сейчас я создаю 3D-анимацию и разрабатываю приложения.',
    projects:{
      goldbrain:'Мы с Армией девять месяцев разрабатывали прототип финансового приложения. Я учился программировать по онлайн-урокам и с помощью ИИ. Сейчас проект в архиве.',
      rokhdesk:'Я спроектировал и разработал приложение для Android. В нём владелец парикмахерской Rokh Be Rokh ведёт запись клиентов и учитывает платежи.',
      apex:'Я создал 3D-сцены для серии роликов о персонажах нашего сюжетного сервера Minecraft. В восьмом ролике мы знакомим зрителей с Али, Армией и мной.',
      book:'Я написал иллюстрированное руководство по анимации на телефоне на персидском языке. Армия помогал с подготовкой книги и её английского издания.'
    }
  },
  ja: {
    print:'印刷',pdf:'履歴書をダウンロード',work:'主なプロジェクト',contact:'連絡先',updated:'最終更新日',rokh:'RokhDesk の映像',apex:'THE APEX を見る',book:'本の紹介',
    intro:'スマートフォンでアニメーション制作を始め、双子の兄弟アルミヤと一緒に学んだことを図解本にまとめました。現在は3Dアニメーションの制作とソフトウェア開発に取り組んでいます。',
    projects:{
      goldbrain:'アルミヤと9か月かけて金融アプリを試作しました。プログラミングはオンライン教材やAIを活用して学びました。現在は開発を終え、試作版を保存しています。',
      rokhdesk:'理髪店「Rokh Be Rokh」のためにAndroidアプリを設計・開発しました。店主が予約や顧客ごとの支払いを管理するために使っています。',
      apex:'仲間と運営するMinecraftの物語サーバーで、キャラクター紹介映像の3Dシーンを制作しました。第8話には私とアリ、アルミヤが登場します。',
      book:'スマートフォンでアニメーションを作る方法をペルシア語で解説した図解本を執筆しました。アルミヤは本の制作と英語版の編集に協力しました。'
    }
  }
};
const samples = ['goldbrain','rokhdesk','apex','book']
  .filter(id=>window.STUDIO_VISIBLE_CASES.includes(id))
  .map(id=>window.PORTFOLIO_PROJECTS.find(p=>p.id===id));
const printIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H3V9h18v9h-3M6 14h12v7H6zM17 12h2"/></svg>';
let updated = '2027-01-01';
try {
  const cwd = fileURLToPath(new URL('..', import.meta.url));
  const line = execFileSync('git', ['log','-1','--format=%cs','--','tools/build-resume.mjs','dist/catalog.js','dist/language.js','dist/studio.js','dist/film-room.js'],{cwd,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
  if (line > updated) updated = line;
} catch { /* Exported source copies also build without a Git checkout. */ }

const applyTheme = `(()=>{
  const themes=['red','cyan','violet','green','yellow','orange','black','pink'];
  const selection=new URLSearchParams(location.search).get('theme');
  const valid=themes.includes(selection);
  let theme=valid?selection:null;
  try{
    if(valid)localStorage.setItem('farland-theme-v1',theme);
    else theme=localStorage.getItem('farland-theme-v1');
  }catch{}
  if(!themes.includes(theme))return;
  document.documentElement.dataset.farlandTheme=theme;
  document.addEventListener('DOMContentLoaded',()=>{
    for(const link of document.querySelectorAll('.screen-nav a:not(.edition-theme)')){
      const url=new URL(link.href);
      url.searchParams.set('theme',theme);
      link.href=url.href;
    }
  });
})();`;

for (const [lang, text] of Object.entries(copy)) {
  const ui = window.STUDIO_LANGUAGE[lang], byline = edition(lang);
  const directory = new URL('resume/'+lang+'/',site);
  await mkdir(directory,{recursive:true});
  const languages=Object.keys(names);
  const languagesNav=languages.map(l=>`<a lang="${l}" hreflang="${l}" ${l===lang?'aria-current="page" ':''}href="/resume/${l}/">${names[l]}</a>`).join('');
  const canonical = origin+'resume/'+lang+'/';
  const study = p => {
    const path = 'work/'+p.id+'/'+lang+'/';
    const href = '/'+path;
    const title=escape(p.title[lang]);
    const tools=p.tech.map(tool=>`<a href="${href}" dir="auto">${escape(tool)}</a>`).join(' ');
    const actions={
      goldbrain:watchGold(lang),
      rokhdesk:`<a class="edition-link" data-film="software" href="/portfolio/software/#rokhdesk">${filmRoom.glyph}${text.rokh}</a>`,
      apex:`<a class="edition-link" href="${href}#screening">${filmRoom.glyph}<bdi>${text.apex}</bdi></a>`,
      book:`<a class="edition-link" href="${href}">${text.book}${arrow}</a>`
    };
    return `<article>
      <a class="cv-thumbnail" href="${href}" tabindex="-1" aria-hidden="true"><img src="/assets/${p.image}" srcset="/assets/mini/${p.image} 400w, /assets/${p.image} ${p.id==='apex'?1440:1200}w" sizes="(max-width:880px) 30vw, min(22vw, 300px)" decoding="async" width="400" height="225" alt=""></a>
      <div class="cv-copy">
        <h3><a href="${href}">${title}${arrow}</a></h3>
        <p>${escape(text.projects[p.id])}</p>
        <div class="proof" dir="ltr">${tools}</div>
        <a class="print-url" href="${href}" dir="ltr">${origin.slice(8)+path}</a>
      </div>
      <div class="cv-watch">${actions[p.id]}</div>
    </article>`;
  };
  const html = `<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}" data-resume>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(ui.identity)} · ${byline.resume} | Farland_game</title>
<meta name="description" content="${escape(text.intro)}">
<link rel="canonical" href="${canonical}">
${languages.map(l=>`<link rel="alternate" hreflang="${l}" href="${origin}resume/${l}/">`).join('\n')}
<meta property="og:image" content="${origin}assets/bardiya-kabir.webp">
<meta property="og:title" content="${escape(ui.identity)} · ${byline.resume}">
<meta property="og:url" content="${canonical}">
<link rel="icon" href="/assets/mark.svg">
<link rel="preload" href="/assets/fonts/${lang==='fa'?'vazirmatn':'inter-latin'}.woff2" as="font" type="font/woff2" crossorigin>
<script>${applyTheme}</script>
<link rel="stylesheet" href="/sound.css?v=50">
<link rel="stylesheet" href="/film-room.css?v=50">
<link rel="stylesheet" href="/edition.css?v=50">
<link rel="stylesheet" href="/portrait.css?v=50-lens2">
<link rel="stylesheet" href="/resume.css?v=50-lens2">
<script defer src="/film-room.js?v=50"></script>
<script defer src="/sound.js?v=50" onload="window.mountStudioSound?.(document.getElementById('studio-sound'),document.documentElement.lang)"></script>
</head>
<body>
<nav class="screen-nav" aria-label="${escape(ui.menu)}">
  ${brand(lang,'/?lang='+lang+'&amp;intro=off')}
  <div class="cv-languages">${languagesNav}</div>
  <div class="nav-tools">${themeLink(lang,'resume')}<span id="studio-sound"></span><button class="cv-print" type="button" onclick="window.print()">${printIcon}${text.print}</button></div>
</nav>
<main>
  <header class="cv-header">
    ${background}
    <div class="cv-heading">
      <h1 class="edition-name">${composeName(escape(ui.name),lang)}</h1>
      <p class="edition-alias">${byline.alias}</p>
      <p class="edition-profession">${byline.profession.replace(/\.$/,'')}</p>
    </div>
    <div class="cv-details">
      <p class="edition-intro">${escape(text.intro)}</p>
      ${reels(lang)}
      <div class="cv-files">
       <a class="edition-link cv-portfolio" href="/portfolio/" hreflang="en">${byline.portfolio}${arrow}<span class="print-url" dir="ltr">${origin.slice(8)}portfolio/</span></a>
       <a class="edition-link cv-download" href="/resume/${lang}/Bardiya-Alizadeh-${lang}.pdf" download>${sheet}${text.pdf} <bdi dir="ltr">PDF ↓</bdi></a>
      </div>
    </div>
    <div class="cv-aperture portrait-plate">
      ${lens}
      <div class="cv-photo portrait-crop"><img class="cv-portrait" src="/assets/bardiya-kabir.webp" srcset="/assets/mini/bardiya-kabir.webp 400w, /assets/bardiya-kabir.webp 1600w" sizes="print 460px, (max-width:760px) 38vw, min(54vw, 540px)" width="1600" height="1200" alt="${escape(ui.aboutCaption)}" fetchpriority="high"></div>
      ${mark}
    </div>
  </header>
  ${rule}
  <section class="cv-projects" aria-labelledby="cv-projects-title">
    <h2 id="cv-projects-title">${text.work}</h2>
    ${samples.map(study).join('\n    ')}
  </section>
  ${filmRoom.shelf(lang,false,window.STUDIO_SHORTS).replaceAll('loading="lazy"','loading="eager"')}
  <footer>
    <div class="contact"><h2>${text.contact}</h2><a dir="ltr" href="mailto:${email}">${email}</a></div>
    <div class="sign"><span>${text.updated} · <time dir="ltr" datetime="${updated}">${updated}</time></span><a href="${origin}" dir="ltr">farlandgame.github.io</a></div>
  </footer>
</main>
</body></html>`;
  await writeFile(new URL('index.html',directory),html+'\n');
}
console.log('Built four printable portfolio résumés.');
