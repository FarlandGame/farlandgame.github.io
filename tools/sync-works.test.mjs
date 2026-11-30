import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,stat,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {reconcile,encode,descriptors} from './sync-works.mjs';
import {buildItems} from './build-work-index.mjs';
import {validImageHeader} from './sync-works-api.mjs';

test('existing subject repository gains one item, repeat, rename, invalid media, offline and explicit withdrawal',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'farland-sync-fixture-'));
 const sample={id:'studio-fixture',type:'artwork',title:{fa:'اثر آزمایشی'},summary:{fa:'نمونهٔ آزمون'},role:{fa:'طراح'},alt:{fa:'قاب آزمایشی'},collaborators:[],status:'study',display:true,page:'README.md',preview:'sample.png',published:'2026-10-29'};
 let online=true,valid=true,entries=[];
 const png=Buffer.from('89504e470d0a1a0a00000000','hex');
 const repo={repo:'Music-Portfolio',root:'https://github.com/FarlandGame/Music-Portfolio',
   exists:p=>['catalogue.json','README.md','sample.png'].includes(p),
   json:async()=>{if(!online)throw Error('simulated network failure');return {tracks:[],portfolioWorks:entries};},
   raw:p=>'https://raw.githubusercontent.com/FarlandGame/Music-Portfolio/HEAD/'+p,
   verifyPreview:async p=>assert(validImageHeader(valid?png:Buffer.from('HTML error page'),p),'Invalid image signature'),
   blob:p=>'https://github.com/FarlandGame/Music-Portfolio/blob/HEAD/'+p};
 let prior=[];
 async function publish(){
   const {works}=await reconcile([repo],[],prior,'2026-11-30');
   await writeFile(join(dir,'works-index.js'),encode(works));
   await buildItems(dir);
   prior=works;return works;
 }
 try{
   assert.equal((await publish()).length,0);
   sample.play={fa:'https://farlandgame.github.io/lab/demo/?lang=fa'};
   entries=[sample];const first=await publish();assert.equal(first.length,1);
   const path=join(dir,'item/studio-fixture/fa/index.html'),index=join(dir,'archive/fa/index.html');
   assert.match(await readFile(path,'utf8'),/hreflang="fa" href="https:\/\/farlandgame\.github\.io\/lab\/demo\/\?lang=fa"/);
   assert.match(await readFile(path,'utf8'),/اثر آزمایشی/);
   assert.equal((await readFile(index,'utf8')).split('href="/item/studio-fixture/fa/"').length-1,1);
   const second=await publish();assert.deepEqual(second,first);
   sample.title={fa:'عنوان تازه'};await publish();assert.match(await readFile(path,'utf8'),/عنوان تازه/);
   const healthy=await readFile(join(dir,'works-index.js'),'utf8');
   valid=false;await assert.rejects(publish,/Music-Portfolio.*studio-fixture.*Invalid image/);
   valid=true;online=false;await assert.rejects(publish,/Music-Portfolio.*simulated network failure/);
   assert.equal(await readFile(join(dir,'works-index.js'),'utf8'),healthy);
   assert.match(await readFile(path,'utf8'),/عنوان تازه/);
   online=true;entries=[{id:sample.id,display:false}];assert.deepEqual(await publish(),[]);
   await assert.rejects(stat(path),{code:'ENOENT'});
   assert(!(await readFile(index,'utf8')).includes('studio-fixture'));
   assert(!(await readFile(join(dir,'sitemap-items.xml'),'utf8')).includes('studio-fixture'));
 }finally{await rm(dir,{recursive:true,force:true});}
});

const specimen={id:'light-study',display:true,type:'artwork',status:'study',title:{en:'Light & shadow'},summary:{fa:'بررسی شدت روشنایی'},alt:{en:'Two lit surfaces'},role:{en:'Lighting'},collaborators:[],preview:'art/plate.webp',page:'notes/light.md'};
function repository(name,records){
 return {repo:name,root:'https://github.com/FarlandGame/'+name,exists:p=>p==='portfolio-works.json',
   json:async()=>({version:1,works:records}),raw:p=>'https://raw.githubusercontent.com/FarlandGame/'+name+'/HEAD/'+p,
   blob:p=>'https://github.com/FarlandGame/'+name+'/blob/HEAD/'+p,verifyPreview:async()=>{}};
}

test('an existing ID can only be updated or withdrawn by its own subject repository',async()=>{
 const owner=repository('Studio-Drawings',[specimen]);
 const {works}=await reconcile([owner],[]);
 const other=records=>repository('Studio-Clips',records);
 await assert.rejects(reconcile([owner,other([specimen])],[],works),/light-study is owned by Studio-Drawings/);
 await assert.rejects(reconcile([other([{id:specimen.id,display:false}]),owner],[],works),/light-study is owned by Studio-Drawings/);
 await assert.rejects(reconcile([other([specimen])],[],works),/light-study is owned by Studio-Drawings/);
 await assert.rejects(reconcile([other([{id:'book',display:false}])],[{id:'book'}]),/book is owned by Visual-Animation-Tutorial/);
 const ownWithdrawal=await reconcile([repository('Studio-Drawings',[{id:specimen.id,display:false}])],[],works);
 assert.deepEqual(ownWithdrawal.works,[]);
});
test('editorial metadata is escaped as text, with local document paths and stable portable IDs',async()=>{
 const repo=repository('Studio-Drawings',[]);
 for(const field of [{preview:'/cover.png'},{page:'../other.md'},{page:'https://github.com/other/doc.md'},{page:'source.zip'},{play:{en:'https://example.org/offsite/'}},{id:'nul'},{id:null},{title:{fa:{}}},{created:'2026-02-30'}]){
   assert.throws(()=>descriptors(repo,{version:1,works:[{...specimen,...field}]},new Set()));
 }
 const temp=await mkdtemp(join(tmpdir(),'farland-text-fixture-'));
 try{
  const {works}=await reconcile([repository('Studio-Drawings',[{...specimen,title:{en:'Lights <3 & shadows'},play:{en:'https://farlandgame.github.io/lab/demo/'}}])],[]);
  await writeFile(join(temp,'works-index.js'),encode(works));
  await buildItems(temp);
  const html=await readFile(join(temp,'item/light-study/en/index.html'),'utf8');
  assert(html.includes('Lights &lt;3 &amp; shadows'));
  const fallback=await readFile(join(temp,'item/light-study/ja/index.html'),'utf8');
  assert(fallback.includes('原文の言語'));
 }finally{await rm(temp,{recursive:true,force:true});}
});
