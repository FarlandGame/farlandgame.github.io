import {readFile,writeFile,mkdir,readdir,unlink,rmdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import {renderShort,shortIDs} from './build-screenings.mjs';
import {decode} from './sync-works.mjs';
import {languages} from './sync-works-adapters.mjs';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const site='https://farlandgame.github.io/';
const wall=createRequire(import.meta.url)('../dist/archive-wall.js');
const dictionaries={window:{}};
runInNewContext(await readFile(join(root,'language.js'),'utf8'),dictionaries);
const vocabulary=dictionaries.window.STUDIO_LANGUAGE;
const pageSize=24;
const names={en:'English',fa:'فارسی',ja:'日本語',ru:'Русский'};
const labels={
 fa:['همهٔ آثار','منبع و اعتبار اثر','نقش ثبت‌شده','همکاران','فایل رسانه در آرشیو','متن منبع به زبان','ادامهٔ مسیر','بایگانی استودیو','انتشار عمومی','ویرایش محتوا','زمان ساخت'],
 en:['All work','Source and credits','Credited role','Collaborators','Media in the archive','Source text in','Explore next','Studio archive','Public release','Content update','Creation date'],
 ja:['作品一覧','出典とクレジット','担当','共同制作者','アーカイブのメディア','原文の言語','関連作品','スタジオアーカイブ','公開日','内容の更新','制作日'],
 ru:['Все работы','Источник и авторство','Роль','Соавторы','Медиа в архиве','Язык оригинала','Связанные работы','Архив студии','Публикация','Обновление содержания','Дата создания']
};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function trans(map,lang){const key=map?.[lang]?lang:map?.en?'en':Object.keys(map||{})[0];return [key,map?.[key]||''];}
function shell(lang,title,description,url,paths,media,content){
 const head=labels[lang];
 const archive=url.startsWith(site+'archive/');
 const extra=archive?'<link rel="stylesheet" href="/archive-wall.css?v=prints-1"><script defer src="/language.js"></script><script defer src="/works-index.js"></script><script defer src="/archive-wall.js?v=prints-1"></script><script defer src="/discovery.js?v=prints-1"></script>':'';
 return '<!doctype html>\n<html lang="'+lang+'" dir="'+(lang==='fa'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' · '+esc(vocabulary[lang].identity)+'</title><meta name="description" content="'+esc(description)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:type" content="article"><meta property="og:url" content="'+esc(url)+'"><meta property="og:image" content="'+esc(media||site+'assets/social-violet.jpg')+'"><link rel="canonical" href="'+esc(url)+'">'+languages.map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+esc(paths(l))+'">').join('')+'<link rel="stylesheet" href="/studio.css?v=violet-2"><link rel="stylesheet" href="/item-pages.css"><link rel="stylesheet" href="/sound.css?v=50"><script defer src="/sound.js?v=50"></script>'+extra+'<link rel="icon" href="/assets/mark.svg"></head><body class="project-page'+(archive?' archive-edition':'')+'"><header><div class="static-bar"><a class="brand" href="/?lang='+lang+'#archive"><img src="/assets/mark.svg" alt=""><span>FARLAND_GAME</span></a><nav class="static-languages">'+languages.map(l=>'<a lang="'+l+'" hreflang="'+l+'" href="'+esc(paths(l))+'"'+(l===lang?' aria-current="page"':'')+'>'+names[l]+'</a>').join('')+'</nav></div></header><main class="static-project">'+content+'</main><footer class="static-footer"><div class="area footer-tail"><a href="/?lang='+lang+'#archive">'+head[0]+'</a><a href="/portfolio/" hreflang="en">'+esc(vocabulary[lang].identity)+'</a><a dir="ltr" href="mailto:farland.game158@gmail.com">farland.game158@gmail.com</a></div></footer></body></html>\n';
}
function render(item,lang,byID){
 if(shortIDs.includes(item.id))return renderShort(item,lang,byID);
 const t=labels[lang],url=l=>site+item.path.replace('{lang}',l),[tl,title]=trans(item.title,lang),[sl,desc]=trans(item.summary,lang),[rl,role]=trans(item.role,lang);
 const untranslated=desc&&sl!==lang?sl:tl!==lang?tl:null;
 const related=item.related.filter(id=>byID.has(id)&&id!==item.id).slice(0,2);
 const dates=[[item.created,t[10]],[item.published,t[8]],[item.updated,t[9]]].filter(([v])=>v);
 const [playLang,playUrl]=trans(item.play,lang);
 const playText={fa:'اجرای نسخهٔ تعاملی',en:'Launch interactive edition',ja:'インタラクティブ版を開く',ru:'Открыть интерактивную версию'}[lang];
 const play=playUrl?'<p><a class="button primary" hreflang="'+playLang+'" href="'+esc(playUrl)+'">'+playText+(lang!==playLang?' · '+names[playLang]:'')+'</a></p>':'';
 const content='<p class="category" dir="auto">'+esc(item.repository)+' · '+esc(item.id)+'</p><h1 lang="'+tl+'" dir="auto">'+esc(title)+'</h1>'+
 (untranslated?'<p class="source-language">'+t[5]+' · '+names[untranslated]+'</p>':'')+
 (desc?'<p class="item-intro" dir="auto" lang="'+sl+'">'+esc(desc)+'</p>':'')+
 play+(item.media?'<figure class="item-preview"><img src="'+esc(item.media)+'" alt="'+esc(trans(item.alt,lang)[1])+'" decoding="async"></figure>':'')+
 (role?'<h2>'+t[2]+'</h2><p dir="auto" lang="'+rl+'">'+esc(role)+'</p>':'')+
 (item.collaborators.length?'<h2>'+t[3]+'</h2><p dir="auto">'+item.collaborators.map(esc).join(' · ')+'</p>':'')+
 (dates.length?'<dl class="item-dates">'+dates.map(([v,l])=>'<div><dt>'+l+'</dt><dd><time datetime="'+esc(v)+'">'+esc(v)+'</time></dd></div>').join('')+'</dl>':'')+
 '<div class="static-actions"><a class="button primary" href="'+esc(item.source)+'">'+t[1]+'</a>'+(item.alsoIn||[]).map(link=>'<a class="archive-go" href="'+esc(link)+'">'+t[1]+' · '+esc(new URL(link).pathname.split('/')[2])+'</a>').join('')+(item.sourceMedia?'<a class="archive-go" href="'+esc(item.sourceMedia)+'">'+t[4]+'</a>':'')+'</div>'+
 (related.length?'<section class="item-related"><h2>'+t[6]+'</h2>'+related.map(id=>{const x=byID.get(id);return '<a href="/'+esc(x.path.replace('{lang}',lang))+'">'+esc(trans(x.title,lang)[1])+'</a>';}).join(' · ')+'</section>':'');
 return shell(lang,title,desc||title,url(lang),url,item.media,content);
}
async function removeWithdrawn(folder,expected){
 // Only this generator owns item/<validated ID>/<locale>/index.html.
 for(const entry of await readdir(folder,{withFileTypes:true})){
   if(!entry.isDirectory()||entry.isSymbolicLink()||!/^[a-z][a-z0-9-]{0,90}$/.test(entry.name)||expected.has(entry.name))continue;
   const parent=join(folder,entry.name);
   for(const l of languages){const dir=join(parent,l);await unlink(join(dir,'index.html')).catch(e=>{if(e.code!=='ENOENT')throw e;});await rmdir(dir).catch(e=>{if(e.code!=='ENOENT')throw e;});}
   await rmdir(parent);
 }
}
function pagePath(lang,no){
 return '/archive/'+lang+'/'+(no>1?'page/'+no+'/':'');
}
async function buildGallery(base,lang,records,urls){
 const sorted=wall.order(records),ui=vocabulary[lang],local=wall.edition[lang];
 const pages=Math.max(1,Math.ceil(sorted.length/pageSize));
 const dir=join(base,'archive',lang),number=new Intl.NumberFormat(lang);
 await mkdir(dir,{recursive:true});
 for(let page=1;page<=pages;page++){
   const start=(page-1)*pageSize;
   const path=pagePath(lang,page),href=l=>site+pagePath(l,page).slice(1);
   const prev=page>1?'<a rel="prev" href="'+pagePath(lang,page-1)+'">'+local.previous+'</a>':'';
   const next=page<pages?'<a rel="next" href="'+pagePath(lang,page+1)+'">'+local.next+'</a>':'';
   const pager=pages>1?'<nav class="wall-pages" aria-label="'+local.pages+'">'+prev+'<span>'+local.page+' <bdi>'+number.format(page)+' / '+number.format(pages)+'</bdi></span>'+next+'</nav>':'';
   const content=wall.heading('h1',lang,ui,sorted)+wall.controls(lang,ui,sorted)+
    '<div class="archive-feedback"><span id="archive-count" aria-live="polite">'+number.format(sorted.length)+' '+esc(ui.results)+'</span><button id="archive-reset" class="text-btn" type="button" hidden>'+esc(ui.clear)+'</button></div>'+
    '<div id="archive-grid" class="archive-grid" data-start="'+start+'">'+sorted.slice(start,start+pageSize).map(r=>wall.card(r,lang,ui)).join('')+'</div>'+
    '<div class="wall-actions"><button class="archive-go" type="button" id="archive-more" hidden>'+esc(ui.showMore)+'</button></div>'+pager;
   const folder=join(base,path.slice(1));
   await mkdir(folder,{recursive:true});
   await writeFile(join(folder,'index.html'),shell(lang,ui.archive+(page>1?' · '+local.page+' '+number.format(page):''),ui.archiveDesc,href(lang),href,null,content));
   urls.push(href(lang));
 }
 const pagination=join(dir,'page');
 const children=await readdir(pagination,{withFileTypes:true}).catch(e=>{if(e.code==='ENOENT')return [];throw e;});
 for(const child of children){
   if(!child.isDirectory()||child.isSymbolicLink()||!/^\d+$/.test(child.name)||Number(child.name)<=pages)continue;
   const folder=join(pagination,child.name);
   await unlink(join(folder,'index.html'));await rmdir(folder);
 }
}
export async function buildItems(base=root){
 const works=decode(await readFile(join(base,'works-index.js'),'utf8')),byID=new Map(works.map(w=>[w.id,w]));
 assert(byID.size===works.length,'Duplicate canonical IDs');
 const visibleCases=works.filter(w=>w.path.startsWith('work/')).map(w=>w.id);
 await writeFile(join(base,'curated-visibility.js'),'window.STUDIO_VISIBLE_CASES = '+JSON.stringify(visibleCases)+';\nwindow.STUDIO_SHORTS = '+JSON.stringify(shortIDs.filter(id=>byID.has(id)))+';\n');
 const own=works.filter(w=>w.path.startsWith('item/')),folder=join(base,'item');
 await mkdir(folder,{recursive:true});
 const urls=[site+'portfolio/',site+'portfolio/software/',site+'portfolio/films/'];
 for(const item of own){
   await Promise.all(languages.map(async lang=>{
     const path=item.path.replace('{lang}',lang);const folder=join(base,path);await mkdir(folder,{recursive:true});
     await writeFile(join(folder,'index.html'),render(item,lang,byID));urls.push(site+path);
   }));
 }
 await removeWithdrawn(folder,new Set(own.map(x=>x.id)));
 for(const lang of languages)await buildGallery(base,lang,works,urls);
 await writeFile(join(base,'sitemap-items.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.sort().map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>\n');
 console.log('Built '+own.length+' independent works in '+languages.length+' interface languages and four static archive indexes.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await buildItems();
