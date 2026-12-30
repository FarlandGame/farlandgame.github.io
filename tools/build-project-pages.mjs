import { readFile,writeFile,mkdir,unlink } from 'node:fs/promises';
import { renderStudy } from './case-studies.mjs';
import { runInNewContext } from 'node:vm';
const portfolioLabel={en:'Film & software portfolio',fa:'نمونه‌کارها به انگلیسی',ja:'英語版ポートフォリオ',ru:'Портфолио на английском'};
const softwareChapters=new Set(['goldbrain','rokhdesk','autoclicker']);
const playIcon='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 16 16"><path fill="currentColor" d="M3 1.6v12.8L14 8z"/></svg>';
async function build(){const base=new URL('../dist/',import.meta.url), live='https://farlandgame.github.io/', w={};
for(const f of ['catalog.js','language.js'])runInNewContext(await readFile(new URL(f,base),'utf8'),{window:w});
const langs=['fa','en','ja','ru'], projects=w.PORTFOLIO_PROJECTS, languages={fa:'فارسی',en:'English',ja:'日本語',ru:'Русский'},canonical=(p,l)=>live+`work/${p.id}/${l}/`;
const escape=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let withdrawn=[];
try { withdrawn=JSON.parse(await readFile(new URL('curation-withdrawn.json',base),'utf8')); }
catch(e) { if(e.code!=='ENOENT')throw e; }
if(!Array.isArray(withdrawn)||withdrawn.some(x=>typeof x!=='string'))throw Error('Invalid confirmed withdrawal file');
const published=projects.filter(p=>!withdrawn.includes(p.id));
for(const project of projects.filter(p=>withdrawn.includes(p.id))){
  if(!/^[a-z0-9-]+$/.test(project.id))throw Error('Invalid project identifier');
  for(const l of langs){
    try { await unlink(new URL(`work/${project.id}/${l}/index.html`,base)); }
    catch(e){ if(e.code!=='ENOENT')throw e; }
  }
}
const map=[live,...langs.map(l=>live+'resume/'+l+'/')];
for(const p of published){for(const lang of langs){const ui=w.STUDIO_LANGUAGE[lang],title=p.title[lang],summary=p.summary[lang],prefix='../../../',permalink=canonical(p,lang),directory=new URL(`work/${p.id}/${lang}/`,base);
const study=renderStudy(p.id,lang);
// Deep links remain useful without JavaScript. The film player reads the
// chapter from each link and loads media only after a deliberate click.
const hasVideo=softwareChapters.has(p.id);
const player=hasVideo?'<link rel="stylesheet" href="/film-room.css?v=50"><script defer src="/film-room.js?v=50"></script>':'';
const watch=hasVideo?`<a class="study-link hot case-watch${p.id==='goldbrain'?' gb-reel':''}" data-film="software" hreflang="en" href="/portfolio/software/#${p.id}">${playIcon}<span>${escape(ui.watchSoftware.replace('{title}',title))}</span></a>`:'';
const actions=hasVideo?`<div class="case-actions">${watch}${study?.cta||''}</div>`:study?.cta||'';
if(study && withdrawn.length) {
  study.more=study.more.replace(/<a\b[^>]*href="\.\.\/\.\.\/([a-z0-9-]+)\/[^"]*"[^>]*>[\s\S]*?<\/a>/g,(link,id)=>withdrawn.includes(id)?'':link);
}
const pages=langs.map(l=>`<a lang="${l}" hreflang="${l}" ${l===lang?'aria-current="page"':''} href="../${l}/index.html">${languages[l]}</a>`).join('');
const headings={role:p.category==='software'?ui.softwareRole:ui.role,...study?.headings};
const fields=[['role',p.role[lang]],['story',p.story[lang]],['evidence',p.evidence[lang]]];
const doc=`<!doctype html>
<html lang="${lang}" dir="${lang==='fa'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#190e28">
<title>${escape(title)} · ${escape(ui.identity)} | Farland_game</title><meta name="description" content="${escape(summary)}">
<link rel="canonical" href="${permalink}">${langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${canonical(p,l)}">`).join('')}
<meta property="og:type" content="article"><meta property="og:url" content="${permalink}"><meta property="og:title" content="${escape(title)} · ${escape(ui.identity)}"><meta property="og:description" content="${escape(summary)}"><meta property="og:image" content="${live}assets/${study?.cover || p.image}">
<link rel="stylesheet" href="${prefix}studio.css?v=50"><link rel="stylesheet" href="${prefix}case-studies.css?v=50">${player}<link rel="stylesheet" href="/sound.css?v=50">${study?.style?`<link rel="stylesheet" href="${prefix}${study.style}?v=50">`:''}<script defer src="/sound.js?v=50"></script><script defer src="${prefix}case-studies.js"></script><link rel="icon" href="${prefix}assets/mark.svg"></head><body class="project-page" data-case="${p.id}">
<header><div class="static-bar"><a class="brand" href="${prefix}index.html?lang=${lang}#work"><img src="${prefix}assets/mark.svg" alt=""><span>FARLAND_GAME</span></a><nav class="static-languages" aria-label="${escape(ui.lang)}">${pages}</nav></div></header>
<main class="${study?'featured-case':'static-project'}"><div class="${study?'case-mast':''}"><div class="static-intro"><p class="category">${escape(ui[p.category])}${p.id==='goldbrain'?' · '+escape(ui.statuses.archived):''}</p><h1>${escape(title)}</h1><p>${escape(summary)}</p>${actions}</div>${study?`<figure class="case-art"><img src="${prefix}assets/${study.cover}" alt="${escape(title)}" fetchpriority="high"></figure>`:`<img class="static-cover" src="${prefix}assets/${p.image}" alt="${escape(title)}">`}</div>
${study?.body||''}
<div class="static-fields">${fields.map(([k,v])=>`<section class="case-block" id="${k}"><h2>${escape(headings[k]||ui[k])}</h2><p>${escape(v)}</p></section>`).join('')}</div>
${(p.gallery||[]).map(g=>`<figure class="static-image"><img loading="lazy" src="${prefix}assets/${g.image}" alt="${escape(g.caption[lang])}"><figcaption>${escape(g.caption[lang])}</figcaption></figure>`).join('')}
<div class="tech-list">${p.tech.map(v=>`<span dir="auto">${escape(v)}</span>`).join('')}</div><div class="static-actions"><a class="button primary" href="${escape(p.url[lang])}">${escape(ui.source)}</a><a class="archive-go" href="${prefix}index.html?lang=${lang}#archive">${escape(ui.archiveCTA)}</a></div>${study?`<aside class="case-onward"><h2>${study.moreTitle}</h2><div>${study.more}</div></aside>`:''}</main>
<footer class="static-footer"><div class="area footer-tail"><span>© ${escape(ui.identity)} · <bdi>Farland_game</bdi></span><a href="/portfolio/" hreflang="en">${escape(portfolioLabel[lang])} <span aria-hidden="true">↗</span></a><a href="mailto:farland.game158@gmail.com" dir="ltr">farland.game158@gmail.com</a></div></footer></body></html>`;
await mkdir(directory,{recursive:true});await writeFile(new URL('index.html',directory),doc+'\n');map.push(permalink);
}}
await writeFile(new URL('sitemap.xml',base),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${map.map(u=>`<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
let entry=await readFile(new URL('index.html',base),'utf8');const links=published.map(p=>`<li><a href="work/${p.id}/fa/index.html">${escape(p.title.fa)}</a> · <a lang="en" href="work/${p.id}/en/index.html">${escape(p.title.en)}</a></li>`).join('');
entry=entry.replace(/<noscript><section class="static-project"[\s\S]*?<\/noscript>/,`<noscript><section class="static-project" dir="rtl"><h2>صفحه‌های مستقل نمونه‌کارها</h2><p><a href="portfolio/" lang="en">Film &amp; software portfolio</a> · <a href="resume/fa/index.html">رزومهٔ فارسی</a> · <a href="resume/en/index.html" lang="en">Résumé in English</a> · <a href="archive/fa/index.html">همهٔ آثار</a></p><ul>${links}</ul></section></noscript>`);await writeFile(new URL('index.html',base),entry);
console.log(`Built ${published.length*langs.length} project pages and their sitemap.`)}
await build();
