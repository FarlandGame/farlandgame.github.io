// Reuse the approved case-study text and the studio identity for each printable edition.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import filmRoom from '../dist/film-room.js';
const site = new URL('../dist/', import.meta.url);
const window = {};
for (const file of ['catalog.js', 'language.js', 'curated-visibility.js']) {
  runInNewContext(await readFile(new URL(file, site), 'utf8'), {window});
}
const edition = {
  fa: ['رزومه در یک دقیقه', 'چاپ یا ذخیرهٔ PDF', 'نمونه‌های کار', 'تماس کاری', 'آخرین ویرایش'],
  en: ['One-minute résumé', 'Print or save PDF', 'Selected work', 'Work enquiries', 'Last edited'],
  ru: ['Резюме за минуту', 'Печать или PDF', 'Избранные работы', 'Связаться', 'Дата редакции'],
  ja: ['1分で読めるプロフィール', '印刷・PDF保存', '主な制作実績', '仕事のご連絡', '最終更新日']
};
const names = {fa:'فارسی', en:'English', ru:'Русский', ja:'日本語'};
const archived = {fa:'نمونهٔ اولیهٔ بایگانی‌شده', en:'Archived prototype', ru:'Прототип в архиве', ja:'試作・アーカイブ'};
// The same masters, durations and credits are also shown in the film room.
const films = filmRoom.list(['redline','alpine-bloom'])
  .filter(f=>!window.STUDIO_SHORTS || window.STUDIO_SHORTS.includes(f.id));
const origin = 'https://farlandgame.github.io/';
const email = 'farland.game158@gmail.com';
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lastEdit = '2026-12-29';
let updated = lastEdit;
try {
  const root = fileURLToPath(new URL('..', import.meta.url));
  // Use the retained history when available; a fresh build date is not an editorial change.
  const line = execFileSync('git', ['log','-1','--format=%cs','--','tools/build-resume.mjs','dist/catalog.js','dist/language.js','dist/film-room.js'], {cwd:root,encoding:'utf8'}).trim();
  if (line > updated) updated = line;
} catch { /* An exported copy can still be printed without Git. */ }
// Keep the study links legible on a physical page as well as clickable in the PDF.
const styles = `
.deck,.portfolio,.work-head,.contact,.film-title{display:flex;align-items:baseline;flex-wrap:wrap;gap:.22em 1em}
.portfolio{gap:.15em .5em;color:#763266;font-weight:650;overflow-wrap:anywhere}
.deck{margin:.5em 0 0}.intro{max-width:none}h1{text-wrap:balance}
.intro,article p{text-wrap:pretty}
.films{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1em;border-top:1px solid #d8cbd3;padding:.9em 0 .25em}
.film{display:grid;grid-template-columns:30% 1fr;gap:.3em .8em;align-items:center;text-decoration:none}
.film img{width:100%;height:auto;display:block}
.film-title{gap:.05em .55em;line-height:1.3}
.film-title b{text-decoration:underline;font-size:1.08em}
.film-title time{font-size:.84em;font-variant-numeric:tabular-nums;color:#5d505c}
.credit{display:block;font-size:.94em;line-height:1.5;margin-top:.18em}
.work-head{justify-content:space-between}
.work-head .proof{margin:0}
.archived{font-size:.8em;color:#6c5368;font-weight:500;display:inline-block}
.contact{margin:.9em 0 .25em}.contact h2{margin:0}
@media screen{
  main{background:var(--paper,#fffaf6);color:var(--ink,#251c2b);border-color:var(--pink,#ce83c7)}
  main :is(h2,.folio,.portfolio){color:var(--pink,#763266)}
  main :is(.sign,.deck,.archived,.film-title time){color:var(--muted,#5d505c)}
  html[data-farland-theme] main header .deck{background:none}
  main a:hover{color:var(--lime,#8e2267)}
  .proof a{padding:.32em .6em;background:var(--forest,#f2e8f1)}
  .film:focus-visible{outline-offset:6px}
  .screen-nav .studio-sound{margin:0}
  .screen-nav .studio-mix-panel:not([hidden]){display:block}
}
@media screen and (max-width:46rem){
  .films{grid-template-columns:minmax(0,1fr)}
  .film{grid-template-columns:min(30%,8rem) 1fr}
  .sign{gap:.2em 1em}
  .screen-nav>div{gap:0 1em}.screen-nav div a{padding:.4em 0}
  .screen-nav{gap:.1rem 1rem}
}
@media screen and (max-width:34rem){
  .screen-nav>div{order:1;width:100%}
  header{display:grid;grid-template-columns:minmax(0,1fr) auto;row-gap:0}
  header>div{display:contents}header img{grid-row:1/3;grid-column:2}
  .deck{grid-column:1/-1;display:grid;gap:.2em}
  .portfolio{font-size:.94em}
}
@media print{
  body{font-size:11pt;line-height:1.45}
  html:not([lang=fa]) body{font-family:"Segoe UI","Yu Gothic",Arial,sans-serif}
  html[lang=en] body{font-size:11.25pt;line-height:1.5}
  html[lang=fa] body{font-size:11.5pt;line-height:1.55}
  h1{font-size:21pt;line-height:1.25;margin:.12em 0}
  .deck{margin:.1em 0}.portfolio{font-weight:600}
  .intro{margin:.55em 0}
  h2{font-size:12.5pt;margin:7pt 0 3pt}
  .films{padding:6pt 0 0;gap:12pt;break-inside:avoid}
  .film{grid-template-columns:27% 1fr;gap:2pt 7pt}
  .film-title b{text-decoration:none}
  .film .print-url{grid-column:1/-1}
  article{padding:7pt 0}article p{margin:1pt 0}
  h3{font-size:12.5pt}.proof{gap:6pt}
  .proof a{margin:0;font-size:9pt}
  .print-url{font:9.5pt/1.25 "Segoe UI",Arial,sans-serif;margin:2pt 0 0}
  [dir=rtl] .print-url{text-align:right}
  footer{margin-top:5pt}.contact{margin:5pt 0 1pt}
}
`;
for (const [lang, copy] of Object.entries(edition)) {
  const ui = window.STUDIO_LANGUAGE[lang];
  const labels = filmRoom.labels(lang);
  const samples = ['rokhdesk','apex','book','goldbrain'].filter(id => window.STUDIO_VISIBLE_CASES.includes(id)).map(id => window.PORTFOLIO_PROJECTS.find(p => p.id === id));
  const printLink = path => '<small class="print-url" dir="ltr">'+origin.slice(8)+path+'</small>';
  const film = f => {
    const url = filmRoom.link(f,lang);
    const [minutes,seconds] = f.time.split(':').map(Number);
    return `<a class="film" href="${url}">
      <img src="${filmRoom.base+f.id}-thumb.webp" width="800" height="450" alt="">
      <span><span class="film-title"><b dir="ltr">${escape(f.title)}</b><time dir="ltr" datetime="PT${minutes}M${seconds}S">${f.time}</time></span>
      <span class="credit">${escape(labels[f.role+1])}</span></span>
      ${printLink(url.slice(1))}
    </a>`;
  };
  const project = p => {
    const path = 'work/'+p.id+'/'+lang+'/';
    const status = p.id === 'goldbrain' ? ' <span class="archived">· '+archived[lang]+'</span>' : '';
    const technologies = p.tech.map(t=>'<a href="../../'+path+'index.html" dir="auto">'+escape(t)+'</a>').join(' ');
    return `<article>
      <div class="work-head"><h3><a href="../../${path}index.html">${escape(p.title[lang])}</a>${status}</h3>
      <div class="proof">${technologies}</div></div>
      <p>${escape(p.summary[lang])}</p>
      <p><strong>${escape(ui.role)}</strong> · ${escape(p.role[lang])}</p>
      ${printLink(path)}
    </article>`;
  };
  const directory = new URL('resume/'+lang+'/',site);
  await mkdir(directory,{recursive:true});
  const links = Object.keys(edition).map(l=>'<a lang="'+l+'" hreflang="'+l+'" '+(l===lang?'aria-current="page"':'')+' href="../'+l+'/index.html">'+names[l]+'</a>').join(' ');
  const canonical = origin+'resume/'+lang+'/';
  const html = `<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${copy[0]} · ${escape(ui.identity)} | Farland_game</title><meta name="description" content="${escape(ui.intro)}"><link rel="canonical" href="${canonical}">
${Object.keys(edition).map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+'resume/'+l+'/">').join('')}
<meta property="og:image" content="${origin}assets/identity-github.jpg"><meta property="og:title" content="${escape(ui.identity)} · ${copy[0]}"><meta property="og:url" content="${canonical}"><link rel="icon" href="../../assets/mark.svg"><link rel="stylesheet" href="../../resume.css"><link rel="stylesheet" href="/sound.css?v=49">
<script defer src="/sound.js?v=49" onload="window.mountStudioSound?.(document.getElementById('studio-sound'),document.documentElement.lang)"></script>
<style>${styles}</style></head>
<body><nav class="screen-nav"><a href="../../?lang=${lang}">Farland_game</a><div>${links}</div><span id="studio-sound"></span></nav>
<main><header><div><span class="folio" dir="ltr">Farland_game</span><h1>${escape(ui.identity)}</h1>
<p class="deck"><span>${copy[0]}</span><a class="portfolio" href="/portfolio/" hreflang="en"><span>${escape(labels[6])}${lang==='en'?'':' · EN'}</span><bdi dir="ltr">${origin.slice(8)}portfolio/</bdi></a></p></div><img src="../../assets/identity-github.jpg" width="86" height="86" alt="${escape(ui.identity)}"></header>
<p class="intro">${escape(ui.intro)}</p>
${films.length? `<h2>${escape(labels[0])}</h2><div class="films">${films.map(film).join('\n')}</div>` : ''}
<h2>${copy[2]}</h2>${samples.map(project).join('\n')}
<footer><div class="contact"><h2>${copy[3]}</h2><a dir="ltr" href="mailto:${email}">${email}</a></div>
<div class="sign"><a href="${origin}" dir="ltr">farlandgame.github.io</a><span>${copy[4]} · <time dir="ltr" datetime="${updated}">${updated}</time></span></div></footer></main>
<button type="button" onclick="window.print()">${copy[1]}</button></body></html>`;
  await writeFile(new URL('index.html',directory),html+'\n');
}
console.log('Built four printable portfolio résumés.');
