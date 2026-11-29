import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
async function build(){const base=new URL('../dist/',import.meta.url), live='https://farlandgame.github.io/', w={};
for(const f of ['catalog.js','language.js'])runInNewContext(await readFile(new URL(f,base),'utf8'),{window:w});
const langs=['fa','en','ja','ru'], projects=w.PORTFOLIO_PROJECTS, languages={fa:'فارسی',en:'English',ja:'日本語',ru:'Русский'},canonical=(p,l)=>live+`work/${p.id}/${l}/`;
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const map=[live];
for(const p of projects){for(const lang of langs){const ui=w.STUDIO_LANGUAGE[lang],title=p.title[lang],summary=p.summary[lang],prefix='../../../',permalink=canonical(p,lang),directory=new URL(`work/${p.id}/${lang}/`,base);
const pages=langs.map(l=>`<a lang="${l}" hreflang="${l}" ${l===lang?'aria-current="page"':''} href="../${l}/index.html">${languages[l]}</a>`).join('');
const fields=[['role',p.role[lang]],['story',p.story[lang]],['evidence',p.evidence[lang]]];
const doc=`<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#190e28">
<title>${escape(title)} · ${escape(ui.name)} | Farland_game</title><meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${permalink}">${langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${canonical(p,l)}">`).join('')}
<meta property="og:type" content="article"><meta property="og:url" content="${permalink}"><meta property="og:title" content="${escape(title)} · ${escape(ui.name)}"><meta property="og:description" content="${escape(summary)}"><meta property="og:image" content="${live}assets/${p.image}">
<link rel="stylesheet" href="${prefix}studio.css?v=violet-2"><link rel="icon" href="${prefix}assets/mark.svg"></head><body class="project-page">
<header><div class="static-bar"><a class="brand" href="${prefix}index.html?lang=${lang}#work"><img src="${prefix}assets/mark.svg" alt=""><span>FARLAND_GAME</span></a><nav class="static-languages" aria-label="${escape(ui.lang)}">${pages}</nav></div></header>
<main class="static-project"><div class="static-intro"><p class="category">${escape(ui[p.category])}</p><h1>${escape(title)}</h1><p>${escape(summary)}</p></div><img class="static-cover" src="${prefix}assets/${p.image}" alt="${escape(title)}">
<div class="static-fields">${fields.map(([k,v])=>`<section class="case-block"><h2>${escape(ui[k])}</h2><p>${escape(v)}</p></section>`).join('')}</div>
${(p.gallery||[]).map(g=>`<figure class="static-image"><img loading="lazy" src="${prefix}assets/${g.image}" alt="${escape(g.caption[lang])}"><figcaption>${escape(g.caption[lang])}</figcaption></figure>`).join('')}
<div class="tech-list">${p.tech.map(v=>`<span dir="auto">${escape(v)}</span>`).join('')}</div><div class="static-actions"><a class="button primary" href="${escape(p.url[lang])}">${escape(ui.source)}</a><a class="archive-go" href="${prefix}index.html?lang=${lang}#archive">${escape(ui.archiveCTA)}</a></div></main>
<footer class="static-footer"><div class="area footer-tail"><span dir="ltr">© Bardiya Alizadeh · Farland_game</span><a href="mailto:farland.game158@gmail.com" dir="ltr">farland.game158@gmail.com</a></div></footer></body></html>`;
await mkdir(directory,{recursive:true});await writeFile(new URL('index.html',directory),doc+'\n');map.push(permalink);
}}
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map.map(u=>`<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
let entry=await readFile(new URL('index.html',base),'utf8');const links=projects.map(p=>`<li><a href="work/${p.id}/fa/index.html">${escape(p.title.fa)}</a> · <a lang="en" href="work/${p.id}/en/index.html">${escape(p.title.en)}</a></li>`).join('');
entry=entry.replace(/<noscript>[\s\S]*?<\/noscript>/,`<noscript><main class="static-project" dir="rtl"><div class="static-portraits"><img src="assets/identity-github.jpg" width="230" height="230" alt="عکس پروفایل گیت‌هاب بردیا"><img src="assets/identity-childhood.webp" width="110" height="140" alt="بردیا در کودکی با پیراهن پدرش"></div><h1>بردیا علیزاده، ملقب به کبیر</h1><p>با نام هنری فارلند گیم · توسعه‌دهنده، انیماتور و نویسنده.</p><ul>${links}</ul><a href="https://github.com/FarlandGame">رزومه در گیت‌هاب · GitHub portfolio</a></main></noscript>`);await writeFile(new URL('index.html',base),entry);
console.log(`Built ${projects.length*langs.length} project pages and their sitemap.`)}
await build();
