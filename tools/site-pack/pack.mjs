// Build the public copy in a new directory. Never minify the editable source tree.
import {build,transform} from 'esbuild';
import {parse} from 'parse5';
import {readFile,writeFile,mkdir,copyFile,readdir,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const src=fileURLToPath(new URL('../../dist/',import.meta.url));
const dest=fileURLToPath(new URL('../../_site/',import.meta.url));
const options={charset:'utf8',legalComments:'inline',sourcemap:false};
const hash=text=>createHash('sha256').update(text).digest('hex').slice(0,12);
const stats={scripts:0,styles:0,inline:0,bytesIn:0,bytesOut:0};
const consumed=new Set(),versions=new Map();

// Produce two independent ESM entries. Keep the desktop asynchronous and in
// the same directory for media URLs resolved from import.meta.url.
async function bundle(name){
 const result=await build({
  ...options,absWorkingDir:src,entryPoints:[name],write:false,bundle:true,
  format:'esm',minify:true,metafile:true,
  plugins:[{name:'desktop-boundary',setup(b){
   b.onResolve({filter:/^\.\/desktop\.mjs(\?.*)?$/},args=>{
    if(args.kind==='dynamic-import')return {path:'./desktop.mjs?v='+versions.get('desktop.mjs'),external:true};
   });
  }}]
 });
 for(const path in result.metafile.inputs)consumed.add(path.split('?')[0]);
 assert.equal(result.outputFiles.length,1);
 const code=result.outputFiles[0].text;
 versions.set(name,hash(code));
 return code;
}
const entries=new Map();
for(const name of ['desktop.mjs','grove.mjs'])entries.set(name,await bundle(name));

async function compact(code,ext,file){
 // Separate classic scripts share globals (notably the clinic) and can also
 // boot as workers. Do not wrap them or rename globals or object properties.
 const css=ext==='css',esm=ext==='mjs';
 const {code:output}=await transform(code,{
  ...options,loader:css?'css':'js',sourcefile:file,
  minifyIdentifiers:!css,minifyWhitespace:true,minifySyntax:css||esm,
  treeShaking:false,...(esm?{format:'esm'}:{})
 });
 assert(!/[/][/*][#@]\s*sourceMappingURL\s*=/.test(output),'Unexpected source map in '+file);
 return output.trimEnd();
}

async function inline(html,file){
 // Only replace the contents of executable scripts and styles. Leave template
 // markup, async/defer order, data scripts, JSON-LD and Persian text intact.
 const edits=[];
 function walk(node){
  const tag=node.tagName,loc=node.sourceCodeLocation;
  if((tag==='script'||tag==='style')&&loc?.endTag){
   const attrs=Object.fromEntries(node.attrs.map(a=>[a.name,a.value]));
   const type=(attrs.type||'').trim().toLowerCase();
   if('src' in attrs||('integrity' in attrs))return;
   if(tag==='script'&&type&&!/^(module|(application|text)\/(java|ecma)script)$/.test(type))return;
   if(tag==='style'&&type&&type!=='text/css')return;
   const start=loc.startTag.endOffset,end=loc.endTag.startOffset;
   if(start<end)edits.push({start,end,ext:tag==='style'?'css':type==='module'?'mjs':'js'});
  }
  for(const child of node.childNodes||[])walk(child);
  if(node.content)walk(node.content);
 }
 walk(parse(html,{sourceCodeLocationInfo:true}));
 for(const {start,end,ext} of edits.sort((a,b)=>b.start-a.start)){
  const output=await compact(html.slice(start,end),ext,file);
  assert(!/<\/(?:style|script)\b/i.test(output),'Inline closing tag in '+file);
  html=html.slice(0,start)+output+html.slice(end);
  stats.inline++;
 }
 return html;
}

async function stage(dir=''){
 await mkdir(join(dest,dir)); // fail closed on stale files from a previous build
 for(const entry of await readdir(join(src,dir),{withFileTypes:true})){
  const path=join(dir,entry.name),from=join(src,path),to=join(dest,path);
  if(entry.isDirectory()){await stage(path);continue}
  assert(entry.isFile(),'Unexpected link in '+path);
  if(/\.map$/i.test(path))continue;
  const ext=path.split('.').at(-1);
  if(!['js','mjs','css','html'].includes(ext)){await copyFile(from,to);continue}
  stats.bytesIn+=(await stat(from)).size;
  if(consumed.has(path)&&!entries.has(path))continue;
  let code=entries.get(path)??await readFile(from,'utf8');
  if(path==='violet-mode.js'){
   for(const [name,id] of versions){
    const ref='./'+name+'?v=';
    assert(code.includes(ref),'Missing import for '+name);
    code=code.replaceAll(/\.\/(?:desktop|grove)\.mjs\?v=[\w.-]+/g,url=>url.startsWith(ref)?ref+id:url);
   }
  }
  if(ext==='html')code=await inline(code,path);
  else{
   if(!entries.has(path))code=await compact(code,ext,path);
   stats[ext==='css'?'styles':'scripts']++;
  }
  assert(code.trim(),'Empty public file: '+path);
  await writeFile(to,code);
  stats.bytesOut+=Buffer.byteLength(code);
 }
}
await stage();
console.log('Public build:',stats,'Game modules:',consumed.size,'→',entries.size);
