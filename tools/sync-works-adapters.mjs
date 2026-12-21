import assert from 'node:assert/strict';

export const languages=['fa','en','ja','ru'];
export const denied=new Set(['personal-001','personal-046','personal-073','personal-089','personal-095','personal-128','personal-131','personal-video-06','personal-video-07']);
const oldRanges={main:8,early:3,roblox:11,image:162,phone:13,school:46,personal:140,'personal-video':12};
function previouslyApproved(id){
  const ranged=/^([a-z-]+)-(\d+)$/.exec(id);
  if (ranged) return Number(ranged[2])>=1 && Number(ranged[2])<=oldRanges[ranged[1]];
  return /^B(0[1-9]|1\d|2[0-8])$/.test(id) || ['rokhdesk','goldbrain','come-rain','times-wheel-turns-back'].includes(id);
}
function eligible(r){return !denied.has(r.id)&&r.display!==false&&(previouslyApproved(r.id)||r.display===true);}
const localText=(text,lang='en')=>typeof text==='string'&&text.trim()?{[lang]:text.trim()}:text??{};
const first=s=>(s||'').split(/\n\s*\n/)[0].trim();
const compact=fields=>Object.fromEntries(Object.entries(fields||{}).filter(([l,v])=>languages.includes(l)&&typeof v==='string').map(([l,v])=>[l,first(v)]));
function headingFiles(md){return Object.fromEntries([...md.matchAll(/^##\s+(\d+)\s*[.·—-]\s*(.+)$/gm)].map(m=>[Number(m[1]),m[2].trim()]));}
const translated=async fn=>Object.fromEntries(await Promise.all(languages.map(async l=>[l,await fn(l)])));
const labels={photo:['عکس','Photograph','写真','Фото'],video:['ویدئو','Video','映像','Видео'],school:['عکس مرجع مدرسه','School reference photograph','学校の参考写真','Фотография школы'],artwork:['تصویر','Artwork','画像','Изображение']};
const numbered=(kind,id)=>Object.fromEntries(languages.map((l,i)=>[l,labels[kind][i]+' · '+id]));
export function newRecord(id,type,repo,values) {
  assert(/^[a-z][a-z0-9-]{0,90}$/.test(id),'Invalid ID '+id);
  return {id,type,status:null,title:{},summary:{},role:{},collaborators:[],source:repo.root,media:null,alt:{},created:null,published:null,updated:null,related:[],path:'item/'+id+'/{lang}/',repository:repo.repo,display:'portfolio-view',...values};
}
function releaseDates(releases){return new Map(releases.filter(x=>!x.draft).map(x=>[x.tag_name,x.published_at?.slice(0,10)||null]));}
function record(repo,row,type,data){return newRecord(row.id.toLowerCase(),type,repo,{...data,...(row.sha256?{originalDigest:row.sha256}:{}),...(row.display===true?{checkPreview:true}:{}),alt:data.alt??data.title,created:row.created??null,published:row.published??data.published??null,updated:row.updated??null});}
async function animation(repo) {
  const [catalogue,history,blender,releases]=await Promise.all([repo.json('catalogue.json'),repo.json('history/phone-era/catalogue.json'),repo.json('sources/blender/catalogue.json'),repo.releases()]);
  const dates=releaseDates(releases),rows=[];
  const groups={};
  await Promise.all([...new Set(catalogue.videos.map(x=>x.group))].map(async group=>{
    groups[group]=await translated(async lang=>{const f='collections/'+lang+'/'+group+'.md';return repo.exists(f)?headingFiles(await repo.read(f)):{};});
  }));
  for(const r of catalogue.videos.filter(eligible)){
    const title={...Object.fromEntries(languages.map(l=>[l,groups[r.group][l][r.order]]).filter(([,v])=>v)),...localText(r.title)};
    rows.push(record(repo,r,'animation',{title,summary:localText(r.description),role:r.group==='roblox'?{en:'Creator-supplied Roblox Studio work, including scenes made in games.'}:{},status:r.status_label==='work-in-progress'?'wip':r.group==='early'?'study':'published',media:repo.raw(r.still),source:repo.blob('collections/en/'+r.group+'.md'),sourceMedia:r.download_url,published:dates.get(r.tag),related:[r.group==='main'?'apex':'phone']}));
  }
  for(const r of catalogue.images.filter(eligible)){
    rows.push(record(repo,r,'artwork',{title:numbered('artwork',r.id),summary:localText(r.caption),alt:localText(r.caption),media:repo.raw(r.preview),source:repo.blob(r.original),related:['apex']}));
  }
  for(const r of history.videos.filter(eligible)){
    rows.push(record(repo,r,'animation',{title:localText(r.title),summary:localText(r.creator_notes),media:repo.raw(r.still),source:repo.blob('history/phone-era/en/index.md'),sourceMedia:r.download_url,published:dates.get('phone-era-archive'),related:['phone']}));
  }
  for(const r of history.school_photographs.filter(eligible)){
    const title=numbered('school',r.id);
    rows.push(record(repo,r,'photo',{title,summary:localText(r.category),media:repo.raw(r.preview),source:repo.blob('history/phone-era/school/catalogue.json'),related:['phone']}));
  }
  for(const r of blender.entries.filter(eligible)){
    rows.push(record(repo,r,'source',{title:r.titles,summary:r.stories,media:repo.raw('sources/blender/previews/en/'+r.id+'.png'),source:repo.blob('sources/blender/en/'+r.id+'.md'),published:dates.get('blender-source-archive-2026-11'),related:['apex']}));
  }
  return rows;
}
// Keep the photo collection unpublished on scheduled builds. Restore individual IDs only on request.
const publishedAlbumPhotos = new Set();
async function personal(repo){
  const [catalogue,photos,videos]=await Promise.all(['catalogue.json','stories/stories.json','stories/video-stories.json'].map(f=>repo.json(f)));
  const excluded=new Set(catalogue.excluded_images.map(x=>x.id));
  return catalogue.media.filter(r=>eligible(r)&&!excluded.has(r.id)&&(r.type==='video'||publishedAlbumPhotos.has(r.id))).map(r=>{
    const isPhoto=r.type==='image',type=isPhoto?'photo':'video', title=numbered(type,r.id);
    const summary=compact((isPhoto?photos:videos)[r.id]);const path=r.poster||r.published_path;
    const sourceMedia=!isPhoto?repo.raw(r.published_path):null;
    return record(repo,r,type,{title,summary,alt:Object.keys(summary).length?summary:title,media:repo.raw(path),source:repo.blob(r.published_path),sourceMedia,role:localText(r.created_by),related:r.id==='personal-057'?['book']:['personal']});
  });
}
async function music(repo) {
  const d=await repo.json('catalogue.json');
  return d.tracks.filter(eligible).map(r=>record(repo,r,'music',{title:{[r.language]:r.title,en:r.english_title},summary:{},role:localText(r.creator),media:repo.raw(r.cover),sourceMedia:repo.raw(r.audio),source:repo.blob('tracks/'+r.id+'.en.md'),status:'published',published:r.publication_date,related:['music']}));
}
async function apps(repo){
  const [d,releases]=await Promise.all([repo.json('catalogue.json'),repo.releases()]);
  return d.applications.filter(eligible).map(r=>record(repo,r,'app',{title:localText(r.name),summary:localText(r.type??r.status),source:r.case_studies?.en??r.repository??repo.root,role:localText(r.developer),collaborators:(r.creators||[]).slice(1),status:r.id==='goldbrain'?'archived':r.id==='rokhdesk'?'published':null,published:r.id==='rokhdesk'?releaseDates(releases).get('rokhdesk-promotion-build5'):null}));
}
async function book(repo){
  const d=await repo.json('book.json');assert(typeof d.title==='string'&&Array.isArray(d.project_creators));
  return [newRecord('book','book',repo,{title:{en:d.title,fa:d.original_title},collaborators:d.project_creators.slice(1).map(x=>x.name),source:repo.blob('README.md'),status:'published'})];
}
async function office(repo){
  const releases=releaseDates(await repo.releases()), rows=[];
  for(const path of repo.paths.filter(x=>/^projects\/powerpoint\/(knowledge-english-2|modern-technologies-module-2|benefits-of-being-a-cow)\/en\.md$/.test(x))){
    const slug=path.split('/')[2],texts=await translated(l=>repo.read(path.replace('/en.md','/'+l+'.md')));
    const part=fn=>Object.fromEntries(languages.map(l=>[l,fn(texts[l])]));
    rows.push(newRecord(slug,'office',repo,{title:part(m=>m.split('\n')[0].replace(/^#\s*/,'')),summary:part(m=>m.split(/\r?\n\r?\n/)[2]),role:part(m=>m.split(/\r?\n\r?\n/)[3].replace(/\*\*/g,'')),collaborators:slug==='benefits-of-being-a-cow'?[]:['Armiya Alizadeh'],source:repo.blob(path),media:repo.raw('assets/powerpoint/'+slug+'/slide-01.jpg'),related:['powerpoint'],status:'published',published:releases.get('powerpoint-classroom-v1')}));
  }
  rows.push(newRecord('nova','office',repo,{source:repo.blob('projects/nova-tech/en.md'),published:releases.get('nova-tech-2026-v4')}));
  return rows;
}
async function credentials(repo){
  const result=[];
  for(const [id,preview] of [['public-speaking','source-public-redacted.png'],['swimming','festival-preview.jpg']]){
    const title=await translated(async l=>(await repo.read('docs/credentials/'+id+'.'+l+'.md')).split('\n')[0].replace(/^#\s*/,'').trim());
    result.push(newRecord(id,'credential',repo,{title,alt:title,source:repo.blob('docs/credentials/'+id+'.en.md'),media:repo.raw('assets/credentials/'+id+'/'+preview)}));
  }
  return result;
}
export const adapters={'Animation-Portfolio':animation,'Personal-Portfolio':personal,'Apps-Portfolio':apps,'Music-Portfolio':music,'Visual-Animation-Tutorial':book,'Office-Portfolio':office,'FarlandGame':credentials};
