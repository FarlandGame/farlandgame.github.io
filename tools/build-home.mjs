// Render the same opening markup the browser hydrates, using the repository's static data.
import {readFile, writeFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';
import {buildBlackMedia} from './build-black-media.mjs';
import {buildPortfolio} from './build-portfolio.mjs';
import {buildShorts} from './build-shorts.mjs';

import {buildVioletMedia} from './build-violet-media.mjs';
await buildVioletMedia();
await buildBlackMedia();
await buildShorts();
await buildPortfolio();

const base=new URL('../dist/',import.meta.url);
const pageURL=new URL('https://farlandgame.github.io/');
const context=createContext({
  window:{STUDIO_PRERENDER:true},document:{baseURI:pageURL.href,getElementById:()=>null},
  location:pageURL,URL,URLSearchParams
});
for(const name of ['language.js','curated-visibility.js','catalog.js','portrait-art.js','identity.js','film-room.js','studio.js']){
  runInContext(await readFile(new URL(name,base),'utf8'),context,{filename:name});
}
const home=new URL('index.html',base);
const html=await readFile(home,'utf8');
const start='<!-- studio:opening -->',end='<!-- /studio:opening -->';
const target=html.includes(start)?new RegExp(start+'[\\s\\S]*?'+end):/<div id="studio"><\/div>/;
if(!target.test(html)) throw new Error('The homepage opening slot is missing.');
const shell='<div id="studio" data-prerendered="fa">'+context.window.studioOpening('fa')+'</div>';
// Bundle only the critical path. A slow or failed theme download cannot
// hold up the opening, language picker, or cubes. Keep the two slots
// idempotent so local rebuilds refresh them from their original files.
const readOpening = name => readFile(new URL(name, base), 'utf8');
const [css, language, engine] = await Promise.all([
  readOpening('opening-v4.css'), readOpening('opening-language.js'), readOpening('opening-v4.js')
]);
if (/<\/style/i.test(css) || /<\/script/i.test(language + engine)) {
  throw new Error('An opening asset contains an unescaped HTML closing tag.');
}
let output=html.replace(target,()=>start+'\n'+shell+'\n'+end);
function putOpening(name, content) {
  const first='<!-- opening:'+name+' -->', last='<!-- /opening:'+name+' -->';
  const from=output.indexOf(first), to=output.indexOf(last);
  if (from<0 || to<from) throw new Error('Missing opening slot '+name);
  output=output.slice(0,from+first.length)+'\n'+content+'\n'+output.slice(to);
}
putOpening('styles', '<style>\n'+css+'\n</style>');
putOpening('runtime', '<script>\n'+language+'\n</script>\n<script>\n'+engine+'\n</script>');
await writeFile(home,output);
console.log('Prerendered the Persian homepage introduction, portraits, and primary links.');
