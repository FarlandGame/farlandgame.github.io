// Keep seconds in film-room.js so a chapter in any part of the site lands on the same frame.
const projects = [
  ['goldbrain', 'GoldBrain', 'My twin brother Armiya and I spent nine months building GoldBrain, a financial app prototype. We designed eleven colour themes in Flutter and added eight language options. We archived the project before release.'],
  ['rokhdesk', 'RokhDesk', 'I built this Android app for a barbershop in Maragheh. It records appointments in the Jalali calendar and keeps the original price of a booking when service rates change.'],
  ['autoclicker', 'Farland Auto Clicker', 'I built a Windows utility with separate click rates for the left and right mouse buttons. The interface is in Persian.'],
  ['frame-grade', 'Frame Grade', 'A browser tool for comparing an image with a colour grade. Adjust the exposure and colour, then slide the divider across the original.', true],
  ['motion-timing-desk', 'Motion Timing Desk', 'The same point follows one path with three different timing curves. The spacing between frames shows how the speed changes.', true]
];

export const next = '<span aria-hidden="true">↗</span>';
export const esc = text => String(text).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const author = 'Bardiya Alizadeh (Kabir)';

export function playerCover(room, item, label) {
  return `<div class="reel-preview">
    ${room.player(item,'en')}
    <button class="reel-cover" type="button" aria-label="${esc(label)} · ${esc(room.title(item,'en'))}" hidden><span>${room.glyph}<strong>${esc(label)}</strong></span></button>
  </div>`;
}

// These pages share the archive's typography and native caption controls.
// They have no opening sequence, catalogue fetch or background soundtrack.
export function editionPage({slug,title,description,poster,localNav,content,footer}) {
  const canonical = 'https://farlandgame.github.io/portfolio/'+slug+'/';
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · ${author}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#050908">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${title} · ${author}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="video.other">
  <meta property="og:image" content="https://farlandgame.github.io${poster}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/mark.svg">
  <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/film-room.css?v=50">
  <link rel="stylesheet" href="/portfolio/index.css?v=50">
  <script defer src="/film-room.js?v=50"></script>
  <script defer src="/portfolio/index.js?v=50"></script>
</head>
<body class="edition programme-page" data-edition="${slug}">
<a class="skip" href="#main">Skip to player</a>
<header class="wrap top-line">
  <a class="wordmark" href="/portfolio/" aria-label="Farland_game portfolio"><img src="/assets/mark.svg" width="42" height="42" alt="">FARLAND_GAME</a>
  <nav aria-label="Portfolio"><a href="/portfolio/">Portfolio</a>${localNav}<a class="resume" href="/resume/en/">Résumé ${next}</a></nav>
</header>
<main class="wrap" id="main">
  <div class="edition-heading"><h1>${title}</h1><p>${author}</p></div>
  ${content}
</main>
<footer class="wrap"><span>© ${author}</span>${footer}</footer>
</body></html>
`;
}

export function softwarePage(room,visible) {
  const chapters = projects.map(([id,name,details,lab]) => {
    const seconds = room.cues[id];
    if (!Number.isFinite(seconds)) throw Error('Missing software cue for '+id);
    const time = '00:'+(seconds<10?'0':'')+seconds;
    const href = lab ? '/lab/'+id+'/?lang=en' : '/work/'+id+'/en/';
    return {id,name,details,seconds,time,href:visible.has(id) ? href : null};
  });
  const links = chapters.map(({id,name,seconds,time}) => `<a class="chapter" data-chapter="${id}" data-film-seek="${seconds}" href="/portfolio/software/#${id}" aria-label="Play ${name} from ${seconds} seconds">
        <img src="${room.base}software-${id}.webp" srcset="/assets/mini/software-${id}.webp 400w, ${room.base}software-${id}.webp 1440w" sizes="114px" fetchpriority="low" width="160" height="90" decoding="async" alt="">
        <strong>${name}</strong><span>${room.glyph} ${time}</span>
      </a>`).join('\n      ');
  const notes = chapters.map(({id,name,details,href,seconds,time}) => `<article class="project-note">
        <h3>${href?`<a href="${href}">${name} ${next}</a>`:name}</h3>
        <p>${esc(details)}</p>
        <noscript><a id="${id}" href="${room.base}software.mp4#t=${seconds}">Play from ${time} ${next}</a></noscript>
      </article>`).join('\n      ');

  const content = `<div class="programme" data-software>
    <section class="stage" aria-label="Software video">
      ${playerCover(room,room.reel,'Play reel')}
      <div class="now-showing"><h2 data-now aria-live="polite">Software reel</h2><span>${room.reel.time}</span></div>
      <div class="player-links">
        <a href="/portfolio/software/" data-restart>${room.glyph} Play from start</a>
        <a href="${room.base}software.mp4">Open video file ${next}</a>
      </div>
      <p class="player-caption">English and Persian captions</p>
    </section>
    <nav class="playlist" id="chapters" aria-labelledby="chapters-heading">
      <h2 id="chapters-heading">Chapters</h2>
      ${links}
    </nav>
  </div>
  <section class="study-notes" aria-labelledby="projects-heading">
    <h2 id="projects-heading">In this reel</h2>
    <div>${notes}</div>
  </section>
  <section class="reel-notes"><h2>Production notes</h2>
    <div>
      <p>The reel pairs 3D phone models with app screenshots. GoldBrain’s original logo and colour palette appear alongside the interface studies. The last two clips are screen recordings of the tools on this site.</p>
      <p>The phones were animated and rendered in Blender, then composited in Adobe After Effects. Codex assisted with the edit and the two browser tools. The reel uses an AI-generated score.</p>
    </div>
  </section>`;
  return editionPage({
    slug:'software', title:'Software',
    description:'Five projects in thirty seconds, from a nine-month collaboration with Armiya Alizadeh to two browser tools for animation and colour.',
    poster:room.base+'software-wide.webp',
    localNav:'<a href="#chapters">Chapters</a><a href="/portfolio/films/">Animation</a>',
    content, footer:`<a href="/portfolio/#projects">All selected projects ${next}</a>`
  });
}
