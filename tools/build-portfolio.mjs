// The admissions pages share their catalogue and cue points with the studio.
// They remain ordinary documents, with no dependency on the opening sequence.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {softwarePage,editionPage,esc,next,playerCover} from './software-page.mjs';
import {decode} from './sync-works.mjs';

const room=createRequire(import.meta.url)('../dist/film-room.js');
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const projects=[
  ['goldbrain','GoldBrain','Flutter · FastAPI · Python','My twin brother Armiya and I spent nine months building this financial app prototype. We designed eleven colour themes and archived the project before release.'],
  ['rokhdesk','RokhDesk','Flutter · Dart · SQLite','I built an Android booking app for a barbershop in Maragheh. When prices change, earlier appointments keep their original rates.'],
  ['book','Visual Animation Tutorial','Stick Nodes · Print','I wrote a 77-page guide to animating on a phone. Armiya helped turn our exercises into a book.'],
  ['nova','NOVA TECH','Word · Excel · PowerShell','I designed a 24-page report for a fictional company and built an Excel model to update ten editable charts.']
];
const arrow='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const filmURL=id=>'/portfolio/films/#'+id;
const trailerFor=film=>room.cuts.find(cut=>cut.original===film);
const label=item=>room.title(item,'en');

// A reel contains all four originals. Withdrawing one also removes the reel.
function programme(works) {
  const shorts=room.list(works.map(item=>item.id));
  const reel=shorts.length===room.films.length ? room.highlights : null;
  const entries=shorts.flatMap(f=>[trailerFor(f),f]);
  if(reel)entries.unshift(reel);
  return {shorts,reel,entries};
}

function filmSelection(item,byID) {
  const film=item.original || item;
  const work=byID.get(film.id);
  const isReel=item===room.highlights;
  const title=label(item);
  const note=isReel
    ? 'A tunnel race, a mountain village, two versions of the same character and a child’s drawing. I made these four films with my friends at Quadrant Studio.'
    : work.summary.en;
  const partner=item.original || trailerFor(film);
  const links=isReel ? `<a href="/portfolio/software/">Software reel ${next}</a>` :
    `<a href="${filmURL(partner.id)}" data-pick="${partner.id}">${room.glyph} ${item.original?'Full film':'Trailer'} ${partner.time}</a>
      ${item.original?'':`<button type="button" data-credits="${item.credits}" hidden>Play end credits</button>`}
      <a href="${room.link(film,'en')}">Film credits &amp; posters ${next}</a>`;
  return `<article class="screening" data-selection="${item.id}" data-title="${esc(title)}" aria-label="${esc(title)}">
    ${item.notice?`<p class="caution" id="minab-notice">${esc(room.labels('en')[7])}</p>`:''}
    ${playerCover(room,item,isReel?'Play reel':item.original?'Play trailer':'Play full film')}
    <div class="now-showing"><h2>${esc(title)}</h2><span>${item.time}</span></div>
    <div class="player-links">${links}</div>
    <p class="film-line">${esc(note)}</p>
    ${work?`<p class="film-credit">${esc(work.role.en)}</p>`:''}
    <p class="player-caption">English and Persian captions</p>
  </article>`;
}

function filmChooser(film) {
  const trailer=trailerFor(film);
  const option=(item,text)=>`<a href="${filmURL(item.id)}" data-pick="${item.id}" aria-label="${text} · ${esc(film.title)} · ${item.time}">${room.glyph} ${text} <span>${item.time}</span></a>`;
  return `<div class="film-choice">
    ${room.thumbnail(film,true)}
    <div><h3>${esc(film.title)}</h3>
      <div class="editions">${option(trailer,'Trailer')}${option(film,'Full film')}</div>
    </div>
  </div>`;
}

export function filmPage(works) {
  const {shorts,entries,reel}=programme(works);
  const byID=new Map(works.map(work=>[work.id,work]));
  const [first,...others]=entries;
  const poster=first?room.base+first.id+'-wide.webp':'/assets/social-violet.jpg';
  // Templates keep all inactive videos, subtitles and posters out of the network.
  // A no-script visitor can still watch every version with the native controls.
  const content=first?`<div class="programme" data-cinema>
    <div class="stage">
      <noscript><span id="${first.id}"></span></noscript><div data-showing>${filmSelection(first,byID)}</div>
      <p class="visually-hidden" role="status" data-screen-status></p>
    </div>
    <nav class="playlist" id="lineup" aria-labelledby="lineup-heading">
      <h2 id="lineup-heading">Watch</h2>
      ${reel?`<a href="${filmURL(reel.id)}" class="reel-choice" data-pick="${reel.id}">${room.glyph} Animation reel <span>${reel.time}</span></a>`:''}
      ${shorts.map(filmChooser).join('\n      ')}
    </nav>
    ${others.map(item=>`<template data-player="${item.id}">${filmSelection(item,byID)}</template>`).join('\n    ')}
  </div>
  <section class="reel-notes"><h2>Production notes</h2>
    <div><p>${reel?'The animation reel and trailers use excerpts from the original films.':'The trailers use excerpts from the original films.'} These edits were made with Codex and FFmpeg.${reel?' The reel and the trailer for THE APEX feature new AI-generated scores.':byID.has('ending-one')?' The trailer for THE APEX features a new AI-generated score.':''}</p></div>
  </section>
  <noscript><section class="native-films" aria-label="Films and trailers">
    ${others.map(item=>`<section id="${item.id}"><h2>${esc(label(item))} · ${item.time}</h2>
      ${item.notice?`<p class="caution">${esc(room.labels('en')[7])}</p>`:''}
      ${room.player(item,'en')}
      ${item===reel?'':`<a href="${room.link(item.original||item,'en')}">Film credits &amp; posters ${next}</a>`}
    </section>`).join('\n    ')}
  </section></noscript>`:`<p><a href="/portfolio/">Back to the portfolio ${next}</a></p>`;
  return editionPage({
    slug:'films',title:'Animation',
    description:'Watch Bardiya Alizadeh’s animation reel, trailers and full films with Quadrant Studio. English and Persian captions are available.',
    poster, localNav:`${first?'<a href="#lineup">Films</a>':''}<a href="/portfolio/software/">Software</a>`,
    content, footer:`<a href="/archive/en/">Full archive ${next}</a>`
  });
}

function shelf(shorts) {
  if(!shorts.length)return '';
  return `<section class="film-shelf" id="films" aria-labelledby="film-shelf-title">
    <div class="film-head"><h2 id="film-shelf-title">Animation</h2><a href="/portfolio/films/">All films ${next}</a></div>
    <div class="film-grid">${shorts.map(film=>{
      const cut=trailerFor(film);
      return `<article class="film-item">
        <a href="${filmURL(film.id)}" data-film="${film.id}" class="film-entry" aria-label="Watch ${esc(film.title)} · Full film · ${film.time}">
          <span class="film-print">${room.thumbnail(film)}<span class="film-play">${room.glyph}</span></span>
          <span class="film-info"><strong>${esc(film.title)}</strong><span>${film.time}</span></span>
          <span class="film-role">${esc(room.labels('en')[film.role+1])}</span>
        </a>
        <a class="film-cut" href="${filmURL(cut.id)}" data-film="${cut.id}" aria-label="Watch trailer for ${esc(film.title)}">${room.glyph} Watch trailer <bdi>${cut.time}</bdi></a>
      </article>`;
    }).join('\n      ')}</div>
  </section>`;
}

function studyRow([id,title,tech,copy]) {
  const chapter=Object.hasOwn(room.cues,id);
  return `<article class="work-row">
    <img src="/assets/${id}.webp" srcset="/assets/mini/${id}.webp 400w, /assets/${id}.webp 1200w" sizes="(max-width:600px) 28vw, (max-width:800px) 33vw, min(22vw, 320px)" width="1200" height="750" loading="lazy" decoding="async" alt="">
    <div><h3><a href="/work/${id}/en/">${esc(title)}</a></h3><span>${esc(tech)}</span>
      ${chapter?`<a class="project-watch" data-film="software" href="/portfolio/software/#${id}">${room.glyph} Watch ${esc(title)} video</a>`:''}
    </div>
    <p>${esc(copy)}</p>${next}
  </article>`;
}

function reels(reel) {
  return `<div class="hero-reels">
      ${reel?`<a class="watch" aria-label="Play animation reel · ${reel.time}" data-film="highlights" href="${filmURL(reel.id)}">${room.glyph}<strong>Animation reel</strong><span>${reel.time}</span></a>`:''}
      <a class="watch${reel?' alternate':''}" aria-label="Play software reel · ${room.reel.time}" data-film="software" href="/portfolio/software/">${room.glyph}<strong>Software reel</strong><span>${room.reel.time}</span></a>
    </div>`;
}

function shots(shorts) {
  if (!shorts.length) return '';
  const [first]=shorts;
  return `<div class="hero-shots">
    <a class="feature-play" data-film="${first.id}" href="${filmURL(first.id)}">${room.glyph}<strong>Watch ${esc(first.title)}</strong><span>${first.time}</span></a>
    ${shorts.length>1?`<div class="shot-controls" role="group" aria-label="Featured films" hidden>
      <span class="shot-count" aria-live="polite" aria-atomic="true"><span class="visually-hidden">${esc(first.title)} </span><b>01</b> / ${String(shorts.length).padStart(2,'0')}</span>
      <button type="button" aria-label="Previous film" data-step="-1">${arrow}</button><button type="button" aria-label="Next film" data-step="1">${arrow}</button>
    </div>`:''}
  </div>`;
}

export function portfolioPage(works) {
  const visible=new Set(works.map(w=>w.id));
  const {shorts,reel}=programme(works);
  const first=shorts[0],cases=projects.filter(([id])=>visible.has(id));
  const image=first?room.base+first.id+'-frame.webp':'/assets/social-violet.jpg';
  const description='Animation, software and a book by Bardiya Alizadeh (Kabir), also known as Farland_game. Watch the reels, see the original films and explore the projects.';
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Bardiya Alizadeh (Kabir) · Animation and software</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="https://farlandgame.github.io/portfolio/">
  <meta name="theme-color" content="#050908">
  <meta property="og:url" content="https://farlandgame.github.io/portfolio/">
  <meta property="og:title" content="Bardiya Alizadeh (Kabir) · Animation and software">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://farlandgame.github.io${image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/mark.svg">
  <link rel="preload" href="${image}" as="image" fetchpriority="high">
  <link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/film-room.css?v=50">
  <link rel="stylesheet" href="/portfolio/index.css?v=50-photo1">
  <script defer src="/film-room.js?v=50"></script>
  <script defer src="/portfolio/index.js?v=50"></script>
</head>
<body class="admissions">
<a class="skip" href="#${first?'films':'projects'}">Skip to selected work</a>
<header class="wrap top-line">
  <a class="wordmark" href="/?lang=en#identity" aria-label="Farland_game studio"><img src="/assets/mark.svg" width="42" height="42" alt="">FARLAND_GAME</a>
  <nav aria-label="Portfolio">${first?'<a href="#films">Films</a>':''}<a href="/portfolio/software/">Software</a><a href="#projects">Projects</a><a href="#about">About</a><a class="resume" href="/resume/en/">Résumé ${next}</a></nav>
</header>
<main>
  <section class="feature" aria-labelledby="name">
    <div class="backdrop" aria-hidden="true"><img src="${image}" data-shot="${first?.id??''}" fetchpriority="high" alt=""></div>
    <div class="wrap feature-body">
      <h1 id="name">Bardiya<br>Alizadeh</h1>
      <p><span class="byname">Also known as Kabir</span><span class="craft">Animator and software developer.</span></p>
      ${reels(reel)}
      ${shots(shorts)}
    </div>
  </section>
  <div class="wrap">
    ${shelf(shorts)}
    <section id="projects">
      <div class="film-head"><h2>Projects</h2>${room.reelLink('en')}</div>
      ${cases.map(studyRow).join('\n      ')}
    </section>
    <section id="about">
      <div class="author"><h2>About me</h2>
        <img src="/assets/mini/bardiya-kabir.webp" width="400" height="300" alt="Bardiya Alizadeh (Kabir)" loading="lazy" decoding="async">
      </div>
      <div><p>I’m Bardiya Alizadeh, also known as Kabir. I share my work as Farland_game. I started animating on my phone and voicing the characters myself. Today I build software and direct animated films with friends at Quadrant Studio.</p>
        <div class="about-links">
          <a href="/?lang=en&amp;intro=themes">Interactive studio ${next}</a>
          ${visible.has('phone')?`<a href="/work/phone/en/">First animations ${next}</a>`:''}
          <a href="/archive/en/">Full archive ${next}</a>
          <a href="https://github.com/FarlandGame">GitHub ${next}</a><a href="/resume/en/">Résumé ${next}</a>
          <a href="/portfolio/Bardiya-Alizadeh-Selected-Work.pdf" type="application/pdf">Selected work (PDF) ${next}</a>
        </div>
      </div>
    </section>
  </div>
</main>
<footer class="wrap"><span>© Bardiya Alizadeh (Kabir)</span><a href="mailto:farland.game158@gmail.com">farland.game158@gmail.com ${next}</a></footer>
<!--
                  ____
      ___________/___ \\      04 / 04   a name in the dark
     /  [ ]   F_   [ ] \\     Try typing FARLAND.
    |___________________|    Bardiya · Armiya · Quadrant
      (o)           (o)
-->
</body></html>
`;
}

export async function buildPortfolio(base=root) {
  const works=decode(await readFile(join(base,'works-index.js'),'utf8'));
  const visible=new Set(works.map(w=>w.id));
  const pages=new Map([
    ['',portfolioPage(works)],
    ['software',softwarePage(room,visible)],
    ['films',filmPage(works)]
  ]);
  for (const [slug,page] of pages) {
    const directory=join(base,'portfolio',slug);
    await mkdir(directory,{recursive:true});
    await writeFile(join(directory,'index.html'),page.replace(/[ \t]+$/gm,''));
  }
  console.log(`Portfolio includes ${programme(works).shorts.length} films and ${projects.filter(([id])=>visible.has(id)).length} project studies.`);
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await buildPortfolio();
