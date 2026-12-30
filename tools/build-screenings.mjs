// Static screening pages share the same film names, captions and timecodes as the studio.
import {createRequire} from 'node:module';
import {languages} from './sync-works-adapters.mjs';

const room=createRequire(import.meta.url)('../dist/film-room.js');
export const shortIDs=room.films.map(f=>f.id);
const site='https://farlandgame.github.io';
const names={en:'English',fa:'فارسی',ja:'日本語',ru:'Русский'};
const copy={
  en:['My role','With','Landscape poster','Portrait poster','Film still','Film notes','More animation','Captions in English and Persian','Studio'],
  fa:['ساخت اثر','با همکاری','پوستر افقی','پوستر عمودی','قاب فیلم','دربارهٔ فیلم','انیمیشن‌های دیگر','زیرنویس توصیفی فارسی و انگلیسی','استودیو'],
  ja:['担当','共同制作者','横型ポスター','縦型ポスター','映画の一場面','作品について','ほかの短編','英語・ペルシア語の字幕付き','スタジオ'],
  ru:['Моя роль','Вместе со мной','Горизонтальный постер','Вертикальный постер','Кадр из фильма','О фильме','Другие короткометражки','Субтитры на английском и персидском','Студия']
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function renderShort(item,lang,byID){
  const film=room.films.find(f=>f.id===item.id), t=room.labels(lang), words=copy[lang];
  const artist={fa:'بردیا علیزاده، ملقب به کبیر',en:'Bardiya Alizadeh (Kabir)',ja:'バルディヤ・アリザデ、愛称はカビール',ru:'Бардия Ализаде, известный как Кабир'}[lang];
  const title=esc(item.title[lang]||item.title.en),summary=esc(item.summary[lang]||item.summary.en);
  const url=l=>site+room.link(film,l), art=room.base+film.id, other=room.films.filter(f=>byID.has(f.id)&&f!==film);
  const collaborators=item.collaborators.map(c=>`<bdi>${esc(c)}</bdi>`).join(' · ');
  return `<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · ${artist}</title>
  <meta name="description" content="${summary}">
  <link rel="canonical" href="${url(lang)}">
  ${languages.map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n  ')}
  <meta property="og:url" content="${url(lang)}">
  <meta property="og:type" content="video.movie">
  <meta property="og:title" content="${title} · ${artist}">
  <meta property="og:description" content="${summary}">
  <meta property="og:image" content="${site+art}-wide.webp">
  <meta property="og:image:alt" content="${esc(item.alt[lang])}">
  <meta name="theme-color" content="#050908">
  <link rel="icon" href="/assets/mark.svg">
  <link rel="stylesheet" href="/film-room.css?v=50">
  <link rel="stylesheet" href="/portfolio/index.css?v=50">
  <script defer src="/film-room.js?v=50"></script>
</head>
<body class="edition">
<header class="wrap top-line">
  <a class="wordmark" href="/?lang=${lang}#films"><img src="/assets/mark.svg" width="38" height="38" alt="">FARLAND_GAME</a>
  <nav>${languages.map(l=>`<a lang="${l}" hreflang="${l}" href="${room.link(film,l)}"${l===lang?' aria-current="page"':''}>${names[l]}</a>`).join('')}</nav>
</header>
<main class="wrap">
  <div class="edition-heading"><h1 dir="auto">${title}</h1><p dir="ltr">${film.time}</p></div>
  ${film.notice?`<p class="caution" role="note">${t[7]}</p>`:''}
  ${room.player(film,lang)}
  <div class="edition-actions"><span>${words[7]}</span>
    <div><a href="/portfolio/films/#${film.id}-cut" hreflang="en">${room.action(lang)[0]} ↗</a><button data-film-seek="0">${t[11]}</button><button data-film-seek="${film.credits}">${t[10]}</button><a href="${art}.mp4">${t[9]} ↗</a></div>
  </div>
  <noscript><style>.edition-actions button{display:none}</style></noscript>
  <div class="edition-notes">
    <article><h2>${words[5]}</h2><p>${summary}</p>
      <div class="poster-links"><a href="${art}-wide.webp">${words[film.id==='minab'?4:2]} ↗</a>
        ${film.id==='minab' ? `<a href="${art}-poster.pdf" type="application/pdf">${words[3]} · PDF ↗</a>` : `<a href="${art}-tall.webp">${words[3]} ↗</a>`}</div>
    </article>
    <article><h2>${words[0]}</h2><p class="edition-author">${artist}</p><p>${esc(item.role[lang]||item.role.en)}</p>
      <h2>${words[1]}</h2><p class="crew">${collaborators}</p>
    </article>
  </div>
  ${other.length?`<section class="next-films"><h2>${words[6]}</h2><div>${other.map(f=>`<a href="${room.link(f,lang)}"><img src="${room.base+f.id}-thumb.webp" width="800" height="450" alt="" loading="lazy"><bdi>${room.title(f,lang)}</bdi> ↗</a>`).join('')}</div></section>`:''}
</main>
<footer class="wrap"><a href="/portfolio/" hreflang="en">© ${artist} · ${t[6]} ↗</a><a href="/archive/${lang}/">${t[12]} ↗</a></footer>
</body></html>
`;
}
