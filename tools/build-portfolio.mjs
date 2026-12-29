// An English deep link for admissions readers, with no opening sequence, soundtrack
// or client-side catalogue dependency. Keep the four-language archive canonical.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';
import {softwarePage} from './software-page.mjs';
import {decode} from './sync-works.mjs';
const room=createRequire(import.meta.url)('../dist/film-room.js');
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const projects=[
  ['goldbrain','GoldBrain','Flutter · FastAPI · Python','My twin brother Armiya and I spent nine months on this archived financial research prototype. Explore its 11 colour themes and eight language options.'],
  ['rokhdesk','RokhDesk','Flutter · Dart · SQLite','I built an Android booking app for a barbershop in Maragheh. When prices change, earlier appointments keep their original rates.'],
  ['book','Visual Animation Tutorial','Stick Nodes · Print','I wrote a 77-page guide to animating on a phone. Armiya helped turn our exercises into a book.'],
  ['nova','NOVA TECH','Word · Excel · PowerShell','I designed a 24-page report for a fictional company and built an Excel model to update ten editable charts.']
];
const next='<span aria-hidden="true">↗</span>';
const arrow='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function buildPortfolio(base=root){
  const works=decode(await readFile(join(base,'works-index.js'),'utf8'));
  const visible=new Set(works.map(w=>w.id));
  const shorts=room.list([...visible]),first=shorts[0],cases=projects.filter(([id])=>visible.has(id));
  const image=first?'/assets/films/'+first.id+'-frame.webp':'/assets/social-violet.jpg';
  const description='Short films, software and a book by Bardiya Alizadeh (Kabir), also known as Farland_game. Watch the films with English or Persian captions and explore the projects.';
  const html=`<!doctype html>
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
  <link rel="stylesheet" href="/film-room.css?v=49">
  <link rel="stylesheet" href="/portfolio/index.css?v=49">
  <script defer src="/film-room.js?v=49"></script>
  <script defer src="/portfolio/index.js?v=49"></script>
</head>
<body>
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
      ${first?`<a class="watch" data-film="${first.id}" href="${room.link(first,'en')}">${room.glyph}<strong>Watch ${first.title}</strong><span>${first.time}</span></a>`:''}
      ${shorts.length>1?`<div class="shot-controls" role="group" aria-label="Featured films" hidden>
        <span class="shot-count" aria-live="polite" aria-atomic="true"><span class="visually-hidden">${first.title}</span><b>01</b> / ${String(shorts.length).padStart(2,'0')}</span>
        <button aria-label="Previous film" data-step="-1">${arrow}</button><button aria-label="Next film" data-step="1">${arrow}</button>
      </div>`:''}
    </div>
  </section>
  <div class="wrap">
    ${room.shelf('en',true,[...visible])}
    <section id="projects">
      <div class="film-head"><h2>Projects</h2>${room.reelLink('en')}</div>
      ${cases.map(([id,title,tech,copy])=>`<a class="work-row" href="/work/${id}/en/">
        <img src="/assets/${id}.webp" width="1200" height="750" loading="${id==='goldbrain'?'eager':'lazy'}" decoding="async" alt="">
        <div><h3>${esc(title)}</h3><span>${tech}</span></div>
        <p>${esc(copy)}</p>${next}
      </a>`).join('\n      ')}
    </section>
    <section id="about">
      <h2>About me</h2>
      <div><p>I’m Bardiya Alizadeh, also known as Kabir. I share my work as Farland_game. I started animating on my phone and voicing the characters myself. Today I build software and direct short films with friends at Quadrant Studio.</p>
        <div class="about-links">
          <a href="/?lang=en&amp;intro=themes">Interactive studio ${next}</a>
          ${visible.has('phone')?`<a href="/work/phone/en/">First animations ${next}</a>`:''}
          <a href="https://github.com/FarlandGame">GitHub ${next}</a><a href="/resume/en/">Résumé ${next}</a>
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
  await mkdir(join(base,'portfolio','software'),{recursive:true});
  await writeFile(join(base,'portfolio','software','index.html'),softwarePage(room,visible));
  await writeFile(join(base,'portfolio','index.html'),html);
  console.log(`Portfolio has ${shorts.length} short films and ${cases.length} project studies.`);
}
export {buildPortfolio};
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await buildPortfolio();
