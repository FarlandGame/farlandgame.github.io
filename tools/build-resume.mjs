// Reuse the approved case-study text and the studio identity for each printable edition.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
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
const origin = 'https://farlandgame.github.io/';
const email = 'farland.game158@gmail.com';
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const lastEdit = '2026-11-30';
let updated = lastEdit;
try {
  const root = fileURLToPath(new URL('..', import.meta.url));
  // Use the retained history when available; a fresh build date is not an editorial change.
  const line = execFileSync('git', ['log','-1','--format=%cs','--','tools/build-resume.mjs','dist/catalog.js','dist/language.js'], {cwd:root,encoding:'utf8'}).trim();
  if (line > updated) updated = line;
} catch { /* An exported copy can still be printed without Git. */ }
for (const [lang, copy] of Object.entries(edition)) {
  const ui = window.STUDIO_LANGUAGE[lang];
  const samples = ['rokhdesk','apex','book'].filter(id => window.STUDIO_VISIBLE_CASES.includes(id)).map(id => window.PORTFOLIO_PROJECTS.find(p => p.id === id));
  const project = p => {
    const path = 'work/'+p.id+'/'+lang+'/';
    return '<article><h3><a href="../../'+path+'index.html">'+escape(p.title[lang])+'</a></h3><p>'+escape(p.summary[lang])+'</p><p><strong>'+escape(ui.role)+'</strong> · '+escape(p.role[lang])+'</p><div class="proof">'+p.tech.map(t=>'<a href="../../'+path+'index.html" dir="auto">'+escape(t)+'</a>').join(' ')+'</div><small class="print-url" dir="ltr">'+origin.slice(8)+path+'</small></article>';
  };
  const directory = new URL('resume/'+lang+'/',site);
  await mkdir(directory,{recursive:true});
  const links = Object.keys(edition).map(l=>'<a lang="'+l+'" hreflang="'+l+'" '+(l===lang?'aria-current="page"':'')+' href="../'+l+'/index.html">'+names[l]+'</a>').join(' ');
  const canonical = origin+'resume/'+lang+'/';
  const html = `<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${copy[0]} · ${escape(ui.name)} | Farland_game</title><meta name="description" content="${escape(ui.intro)}"><link rel="canonical" href="${canonical}">
${Object.keys(edition).map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+origin+'resume/'+l+'/">').join('')}
<meta property="og:image" content="${origin}assets/identity-github.jpg"><meta property="og:title" content="${escape(ui.name)} · ${copy[0]}"><meta property="og:url" content="${canonical}"><link rel="icon" href="../../assets/mark.svg"><link rel="stylesheet" href="../../resume.css"><link rel="stylesheet" href="/sound.css"><script defer src="/sound.js?v=studio-17"></script></head>
<body><nav class="screen-nav"><a href="../../?lang=${lang}">Farland_game</a><div>${links}</div></nav>
<main><header><div><span class="folio">Farland_game</span><h1>${escape(ui.identity)}</h1><p class="deck">${copy[0]}</p></div><img src="../../assets/identity-github.jpg" width="86" height="86" alt="${escape(ui.name)}"></header>
<p class="intro">${escape(ui.intro)}</p><h2>${copy[2]}</h2>${samples.map(project).join('')}
<footer><h2>${copy[3]}</h2><a dir="ltr" href="mailto:${email}">${email}</a><div class="sign"><a href="${origin}" dir="ltr">farlandgame.github.io</a><span>${copy[4]} · <time dir="ltr" datetime="${updated}">${updated}</time></span></div></footer></main>
<button type="button" onclick="window.print()">${copy[1]}</button></body></html>`;
  await writeFile(new URL('index.html',directory),html+'\n');
}
console.log('Built four printable portfolio résumés.');
