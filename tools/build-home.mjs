// Render the same opening markup the browser hydrates, using the repository's static data.
import {readFile, writeFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {buildBlackMedia} from './build-black-media.mjs';

await buildBlackMedia();

const base=new URL('../dist/',import.meta.url);
const pageURL=new URL('https://farlandgame.github.io/');
const context=createContext({
  window:{STUDIO_PRERENDER:true},document:{baseURI:pageURL.href,getElementById:()=>null},
  location:pageURL,URL,URLSearchParams
});
for(const name of ['language.js','curated-visibility.js','catalog.js','identity.js','studio.js']){
  runInContext(await readFile(new URL(name,base),'utf8'),context,{filename:name});
}
const home=new URL('index.html',base);
const html=await readFile(home,'utf8');
const start='<!-- studio:opening -->',end='<!-- /studio:opening -->';
const target=html.includes(start)?new RegExp(start+'[\\s\\S]*?'+end):/<div id="studio"><\/div>/;
if(!target.test(html)) throw new Error('The homepage opening slot is missing.');
const shell='<div id="studio" data-prerendered="fa">'+context.window.studioOpening('fa')+'</div>';
await writeFile(home,html.replace(target,()=>start+'\n'+shell+'\n'+end));
console.log('Prerendered the Persian homepage introduction, portraits, and primary links.');
