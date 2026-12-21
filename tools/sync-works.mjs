// The build fetches each public repository once. Visitors read static assets only.
import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir, rename, rm} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {randomUUID} from 'node:crypto';
import {openRepository} from './sync-works-api.mjs';
import {adapters,denied,languages,newRecord} from './sync-works-adapters.mjs';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const prefix='window.STUDIO_WORKS = ';
const aliases=new Map([['main-08','apex']]);
const canonicalID=id=>aliases.get(id)||id;
const caseOwners={apex:'Animation-Portfolio',phone:'Animation-Portfolio',goldbrain:'Apps-Portfolio',rokhdesk:'Apps-Portfolio',book:'Visual-Animation-Tutorial',nova:'Office-Portfolio',powerpoint:'Office-Portfolio',personal:'Personal-Portfolio',music:'Music-Portfolio',manhunt:'Vexland_Manhunt',autoclicker:'Farland_autcliker'};
const caseType={apex:'animation',goldbrain:'app',rokhdesk:'app',manhunt:'game',autoclicker:'tool',phone:'collection',music:'collection',personal:'collection',powerpoint:'collection',book:'book',nova:'office'};
const caseStatus={goldbrain:'archived',nova:'study',rokhdesk:'published',book:'published',manhunt:'published',autoclicker:'published'};
const optionalManifest='portfolio-works.json';
const allowedTypes=new Set(['animation','artwork','photo','video','source','music','app','book','office','game','tool','credential','collection']);
const datePattern=/^\d{4}-\d\d-\d\d$/;
const identifier=/^[a-z][a-z0-9-]{0,90}$/;
function validID(id){
  return typeof id==='string' && identifier.test(id) && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id);
}
function sourcePath(value){
  return typeof value==='string' && !/[\\:#?%\u0000-\u001f]/u.test(value) && value.split('/').every(s=>s && s!=='.' && s!=='..');
}
function localized(obj,field){
  assert(obj && typeof obj==='object' && !Array.isArray(obj) && Object.keys(obj).length,field+' needs localized text');
  for(const [l,v] of Object.entries(obj))assert(languages.includes(l) && typeof v==='string' && v.trim(),field+' invalid translation '+l);
}
function approvedURL(raw){
  const u=new URL(raw);
  assert(u.protocol==='https:'&&!u.username&&!u.password,'Expected public HTTPS URL');
  return raw;
}
function date(s){assert(!s || datePattern.test(s)&&!isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s),'Invalid ISO date '+s);return s||null;}
export function descriptors(repo,data,withdrawals){
  assert(data.version===1&&Array.isArray(data.works),'Expected version 1 and works array');
  const results=[],seen=new Set();
  for(const r of data.works){
    try {
      assert(validID(r.id)&&!seen.has(r.id),'Invalid or repeated ID');seen.add(r.id);
      if(r.display===false){withdrawals.add(r.id);continue;}
      assert(r.display===true,'Explicit display permission missing');
      const type=r.type;assert(allowedTypes.has(type),'Unknown work type');
      localized(r.title,'title');localized(r.summary,'summary');localized(r.alt,'alt');localized(r.role,'role');
      assert(['published','wip','study','archived'].includes(r.status),'Missing status');
      assert(Array.isArray(r.collaborators)&&r.collaborators.every(v=>typeof v==='string'&&v.trim()),'Invalid collaborators');
      assert(sourcePath(r.page)&&/\.(md|html?)$/i.test(r.page),'Page must be a repository-relative public document');
      assert(sourcePath(r.preview)&&/\.(png|jpe?g|webp|avif)$/i.test(r.preview),'Preview must be a public image');
      assert(!r.related||Array.isArray(r.related)&&r.related.every(validID),'Invalid related ID');
      if (r.play) {
        localized(r.play,'play');
        for (const url of Object.values(r.play)) {
          approvedURL(url);
          assert(new URL(url).origin==='https://farlandgame.github.io','Play links must belong to the studio Pages host');
        }
      }
      results.push(newRecord(r.id,type,repo,{...(r.play?{play:r.play}:{}),status:r.status,title:r.title,summary:r.summary,role:r.role,collaborators:r.collaborators,alt:r.alt,media:repo.raw(r.preview),source:repo.blob(r.page),created:date(r.created),published:date(r.published),updated:date(r.updated),related:r.related||[]}));
    }catch(e){throw Error(repo.repo+' / '+r.id+': '+e.message);}
  }
  return results;
}
function signature(x){const copy={...x};delete copy.updated;return JSON.stringify(copy);}
export async function reconcile(repos,cases,previous=[],today=new Date().toISOString().slice(0,10)){
  const rows=new Map(), withdrawn=new Set(denied), explicit=new Set(), losses=[],found=new Set();
  const reports=await Promise.all(repos.map(async repo=>{
    try{
      let native=[],custom=[],suppressed=new Set();
      if(Object.hasOwn(adapters,repo.repo))native=await adapters[repo.repo](repo);
      if(repo.exists(optionalManifest))custom=descriptors(repo,await repo.json(optionalManifest),suppressed);
      // A source can use its existing catalogue.json instead of a separate manifest.
      if(repo.exists('catalogue.json')){
        const d=await repo.json('catalogue.json');
        if(d.portfolioWorks)custom.push(...descriptors(repo,{version:1,works:d.portfolioWorks},suppressed));
        for(const arr of Object.values(d).filter(Array.isArray))for(const r of arr)if(r?.display===false&&typeof r.id==='string')suppressed.add(r.id);
      }
      const previews = [...custom,...native.filter(r=>r.checkPreview&&r.media)].map(row=>[row.id,decodeURIComponent(new URL(row.media).pathname.split('/').slice(4).join('/'))]);
      for(const [id,path] of previews){try{await repo.verifyPreview(path);}catch(e){throw Error(id+' · '+e.message);}}
      for (const row of native)delete row.checkPreview;
      return {repo:repo.repo,native,custom,suppressed};
    }catch(e){throw Error(repo.repo+': '+e.message);}
  }));
  const owners=new Map(previous.map(x=>[x.id,x.repository]));
  for(const p of cases)if(Object.hasOwn(caseOwners,p.id))owners.set(p.id,caseOwners[p.id]);
  function claim(id,repo){
    assert(validID(id),repo+' / invalid work ID '+id);
    if(owners.has(id)&&owners.get(id)!==repo)throw Error(repo+' / '+id+' is owned by '+owners.get(id));
    owners.set(id,repo);
  }
  for(const r of reports){
    const unique=new Set(),nativeIDs=new Set();
    for(const row of [...r.native,...r.custom]){
      const id=canonicalID(row.id);claim(id,r.repo);
      if(r.native.includes(row)){assert(!nativeIDs.has(id),r.repo+' duplicate native ID '+id);nativeIDs.add(id);}
      if(r.custom.includes(row)){assert(!unique.has(id),r.repo+' duplicate manifest ID '+id);unique.add(id);}
      if(rows.has(id)&&rows.get(id).repository!==r.repo)throw Error('ID '+id+' belongs to multiple repositories. Reference its canonical ID in related instead.');
      rows.set(id,{...row,id,path:'item/'+id+'/{lang}/'});found.add(id);
    }
  }
  for(const r of reports)for(const raw of r.suppressed){
    const id=canonicalID(raw);claim(id,r.repo);
    withdrawn.add(id);explicit.add(id);
  }
  const digests=new Map(),duplicates=new Map();
  // A print, still or video may have been supplied to two themed archives.
  // Exact original binary identity is stronger evidence than matching titles.
  const priorCanonicals=new Set(previous.filter(w=>w.originalDigest).map(w=>w.id));
  const ordered=[...rows.values()].sort((a,b)=>Number(priorCanonicals.has(b.id))-Number(priorCanonicals.has(a.id)));
  for(const row of ordered){
    if(!row.originalDigest)continue;
    const first=digests.get(row.originalDigest);
    if(first&&first.repository!==row.repository){
      if(!withdrawn.has(row.id)){
        first.alsoIn=[...(first.alsoIn||[]),row.source];
        first.related=[...new Set([...first.related,...row.related])];
        if(Object.keys(row.summary).length>1)first.summary=row.summary;
      }
      duplicates.set(row.id,first.id);rows.delete(row.id);
      losses.push(row.id+' shares its original with '+first.id);
    }else if(!first)digests.set(row.originalDigest,row);
  }
  // A secondary archive withdrawing its copy cannot revoke the primary owner's page.
  // Withdrawing the primary also removes mirrors of its previously verified binary.
  const withdrawnDigests=new Set(previous.filter(w=>withdrawn.has(w.id)&&w.originalDigest).map(w=>w.originalDigest));
  for(const row of rows.values())if(withdrawnDigests.has(row.originalDigest))withdrawn.add(row.id);
  for(const row of rows.values())row.related=row.related.map(id=>duplicates.get(id)||canonicalID(id));
  for(const p of cases){
    const native=rows.get(p.id);
    if(['apex','rokhdesk','goldbrain','book','nova'].includes(p.id)&&!native&&!explicit.has(p.id))throw Error(p.id+' missing from native catalogue: restore the record or explicitly set display:false');
    const repo=native?.repository||(p.id==='personal' && caseOwners.personal)||new URL(p.url.en).pathname.split('/').filter(Boolean)[new URL(p.url.en).host==='github.com'?1:0];
    rows.set(p.id,{...(native||newRecord(p.id,caseType[p.id]||'collection',{root:p.url.en,repo})),type:caseType[p.id]||'collection',title:p.title,summary:p.summary,alt:p.title,role:p.role,collaborators:native?.collaborators?.length?native.collaborators:({manhunt:['Ali Dehghannejad / Alivexor'],book:['Armiya Alizadeh'],goldbrain:['Armiya Alizadeh']}[p.id]||[]),status:caseStatus[p.id]||native?.status||null,source:p.url.en,media:'https://farlandgame.github.io/assets/'+p.image,path:'work/'+p.id+'/{lang}/'});
  }
  const known=new Map(previous.map(x=>[x.id,x]));
  for(const id of withdrawn)rows.delete(id);
  for(const row of rows.values()){
    localized(row.title,row.id+' title');approvedURL(row.source);
    for(const field of ['summary','role','alt']){
      const values=row[field];
      assert(values && typeof values==='object' && !Array.isArray(values),row.id+' invalid '+field);
      if(Object.keys(values).length)localized(values,row.id+' '+field);
    }
    assert(Array.isArray(row.collaborators)&&row.collaborators.every(s=>typeof s==='string'&&s.trim()),row.id+' invalid collaborator');
    assert(Array.isArray(row.related)&&row.related.every(validID),row.id+' invalid related work');
    for(const u of [row.media,row.sourceMedia].filter(Boolean))approvedURL(u);
    for(const k of ['created','published','updated'])row[k]=date(row[k]);
    if(!Object.keys(row.alt).length)row.alt=row.title;
    const old=known.get(row.id);
    if(!row.updated && previous.length)row.updated=old&&signature(old)===signature(row)?old.updated:today;
    if(!found.has(row.id))losses.push(row.id+' maintained in hand-curated studio catalogue');
  }
  for(const id of known.keys())if(!rows.has(id))losses.push(id+' removed after a successful source read');
  return {works:[...rows.values()].sort((a,b)=>a.id.localeCompare(b.id,'en')),reports:reports.map(x=>({repo:x.repo,native:x.native.length,manifest:x.custom.length})),notes:losses,withdrawn:[...withdrawn].sort(),withdrawnCases:cases.filter(p=>explicit.has(p.id)).map(p=>p.id).sort()};
}
export const encode=works=>prefix+JSON.stringify(works)+';\n';
export const decode=s=>{
  // Pages minifies the assignment around the JSON in the deployed baseline.
  const text=s.trimEnd();
  const header=text.startsWith(prefix)?prefix:'window.STUDIO_WORKS=';
  assert(text.startsWith(header)&&text.endsWith(';'),'Unexpected index format');
  return JSON.parse(text.slice(header.length,-1));
};
export async function sync(){
  const ctx={window:{}};
  for(const f of ['catalog.js','repositories.js'])runInNewContext(await readFile(join(root,f),'utf8'),ctx);
  const names=ctx.window.PORTFOLIO_REPOSITORIES.map(x=>x.name);
  for(const n of Object.keys(adapters))assert(names.includes(n),'Required upstream missing: '+n);
  const destination=join(root,'works-index.js');
  let previous=[];
  try{previous=decode(await readFile(destination,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
  // Every fresh Actions checkout first uses the last *deployed* healthy index
  // to retain content-edit dates for discoveries made between website commits.
  if(process.env.GITHUB_ACTIONS==='true'){
    const u='https://farlandgame.github.io/works-index.js?baseline='+randomUUID();
    const response=await fetch(u,{signal:AbortSignal.timeout(25000)});
    if(response.ok)previous=decode(await response.text());
    else assert(response.status===404,'Cannot establish deployed baseline: HTTP '+response.status);
  }
  const repos=await Promise.all(names.map(openRepository));
  const result=await reconcile(repos,ctx.window.PORTFOLIO_PROJECTS,previous);
  const temp=destination+'.'+randomUUID()+'.tmp';
  try{await writeFile(temp,encode(result.works));await rename(temp,destination);}finally{await rm(temp,{force:true});}
  await writeFile(join(root,'curation-withdrawn.json'),JSON.stringify(result.withdrawnCases)+'\n');
  await mkdir(resolve(root,'../reports'),{recursive:true});
  await writeFile(resolve(root,'../reports/source-reconciliation.json'),JSON.stringify({records:result.works.length,repositories:result.reports,notes:result.notes,excluded:result.withdrawn},null,2)+'\n');
  console.log('Synchronized '+result.works.length+' unique works across '+repos.length+' public repositories.');
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await sync();
