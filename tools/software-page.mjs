// The same chapter button plays the right section even before metadata has loaded.
const chapters=[
  [3.07,'GoldBrain','Nine months with my twin brother, Armiya. We built a Flutter interface with 11 colour themes and eight languages for a financial research prototype. It was archived before release.','goldbrain'],
  [12.07,'RokhDesk','An Android booking app for a barbershop in Maragheh. It uses the Jalali calendar and keeps a record of what each client paid.','rokhdesk'],
  [17.07,'Farland Auto Clicker','A Windows utility with separate click rates for the left and right mouse buttons.','autoclicker'],
  [20.07,'Frame Grade','Adjust the exposure and colour of an image, then drag the divider to compare it with the original.','frame-grade',true],
  [23.57,'Motion Timing Desk','Move a point along the same path with three different timing curves. The spacing between frames shows the change in speed.','motion-timing-desk',true]
];
export function softwarePage(room,visible){
  const arrow='<span aria-hidden="true">↗</span>';
  const description='Five projects in thirty seconds, from a nine-month collaboration with Armiya Alizadeh to two browser tools for animation and colour.';
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Software · Bardiya Alizadeh (Kabir)</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://farlandgame.github.io/portfolio/software/">
  <meta name="theme-color" content="#050908">
  <meta property="og:url" content="https://farlandgame.github.io/portfolio/software/">
  <meta property="og:title" content="Software · Bardiya Alizadeh (Kabir)">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="video.other">
  <meta property="og:image" content="https://farlandgame.github.io/assets/films/software-wide.webp">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/mark.svg">
  <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/film-room.css?v=49">
  <link rel="stylesheet" href="/portfolio/index.css?v=49">
  <script defer src="/film-room.js?v=49"></script>
  <script defer src="/portfolio/index.js?v=49"></script>
  <noscript><style>.chapter button{display:none}.chapter{grid-template-columns:1fr!important}</style></noscript>
</head>
<body class="edition">
<header class="wrap top-line">
  <a class="wordmark" href="/portfolio/" aria-label="Farland_game portfolio"><img src="/assets/mark.svg" width="42" height="42" alt="">FARLAND_GAME</a>
  <nav aria-label="Portfolio"><a href="/portfolio/">Portfolio</a><a href="#chapters">Chapters</a><a class="resume" href="/resume/en/">Résumé ${arrow}</a></nav>
</header>
<main class="wrap">
  <div class="edition-heading"><h1>Software</h1><p>00:30</p></div>
  <div class="reel-preview">
    ${room.player(room.reel,'en')}
    <button class="reel-cover" type="button" hidden><span>${room.glyph}<strong>Play reel</strong></span></button>
  </div>
  <div class="edition-actions"><span>Bardiya Alizadeh (Kabir)</span><div><a href="/assets/films/software.mp4">Open video file ${arrow}</a></div></div>
  <section id="chapters" aria-labelledby="chapters-heading">
    <h2 id="chapters-heading">In this reel</h2>
    ${chapters.map(([time,name,details,slug,lab])=>{
      const href=lab?'/lab/'+slug+'/?lang=en':'/work/'+slug+'/en/';
      const caption=String(Math.floor(time)).padStart(2,'0');
      return `<article class="chapter">
        <button data-chapter="${slug}" data-film-seek="${time}" aria-label="Play ${name} at ${Number(caption)} seconds">${room.glyph} 00:${caption}</button>
        <div><h3>${lab||visible.has(slug)?`<a href="${href}">${name} ${arrow}</a>`:name}</h3>
        <p>${details}</p></div>
      </article>`;
    }).join('\n    ')}
  </section>
  <section class="reel-notes"><h2>Production notes</h2>
    <p>The GoldBrain sequence uses the original logo and the colour values from the project. RokhDesk and Farland Auto Clicker appear in screenshots. The last two clips show the browser tools running on this site.</p>
    <p>Frame Grade and Motion Timing Desk were built with Codex. The reel was assembled with Codex in Adobe After Effects, with an original soundtrack generated using OpenAI Sound.</p>
  </section>
</main>
<footer class="wrap"><span>© Bardiya Alizadeh (Kabir)</span><a href="/portfolio/#projects">All selected projects ${arrow}</a></footer>
</body></html>
`;
}
