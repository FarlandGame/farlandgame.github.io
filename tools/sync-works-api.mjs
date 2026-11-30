import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const owner = 'FarlandGame';
export async function api(endpoint) {
  const options = {headers:{Accept:'application/vnd.github+json','User-Agent':'Farland-studio-catalogue'},signal:AbortSignal.timeout(25000)};
  if (process.env.GH_TOKEN) options.headers.Authorization = 'Bearer ' + process.env.GH_TOKEN;
  let last;
  for(let n=0;n<2;n++) {
    try {
      const response = await fetch('https://api.github.com'+endpoint, options);
      if (!response.ok) throw Error('HTTP '+response.status);
      return await response.json();
    } catch(e){last=e;}
  }
  try {
    return JSON.parse((await run('gh',['api',endpoint],{maxBuffer:15*1024*1024,timeout:45000})).stdout);
  } catch {throw Error(endpoint+' · '+last.message);}
}

export function validImageHeader(bytes,path){
  const ext=path.toLowerCase().split('.').pop();
  if(ext==='png')return bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
  if(ext==='jpg'||ext==='jpeg')return bytes.subarray(0,3).toString('hex')==='ffd8ff';
  if(ext==='webp')return bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
  return ext==='avif'&&bytes.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(bytes.toString('ascii',8,32));
}
export async function openRepository(repo) {
  assert(/^[A-Za-z0-9_.-]+$/.test(repo));
  const prefix='/repos/'+owner+'/'+repo;
  const tree=await api(prefix+'/git/trees/HEAD?recursive=1');
  assert(!tree.truncated && Array.isArray(tree.tree),repo+': incomplete repository tree');
  const files=new Map(tree.tree.filter(x=>x.type==='blob').map(x=>[x.path,x]));
  const cache=new Map();
  const root='https://github.com/'+owner+'/'+repo;
  function exists(path){return files.has(path);}
  function requireFile(path){assert(files.get(path)?.size>0,repo+': missing or empty media/document '+path);return path;}
  async function read(path) {
    if(!cache.has(path))cache.set(path,(async()=>{
      const blob=await api(prefix+'/git/blobs/'+files.get(requireFile(path)).sha);
      assert(blob.encoding==='base64');
      return Buffer.from(blob.content,'base64').toString('utf8').replace(/^\uFEFF/,'');
    })());
    return cache.get(path);
  }
  return {repo,root,exists,paths:[...files.keys()],read,
    json:async p=>JSON.parse(await read(p)),
    verifyPreview:async p=>{const url='https://raw.githubusercontent.com/'+owner+'/'+repo+'/HEAD/'+requireFile(p).split('/').map(encodeURIComponent).join('/');const response=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(20000)});assert(response.ok,repo+' could not load preview '+p); const stream=response.body.getReader();let header=Buffer.alloc(0);try{while(header.length<24){const {value,done}=await stream.read();if(done)break;header=Buffer.concat([header,Buffer.from(value)]);}}finally{await stream.cancel();}assert(validImageHeader(header,p),repo+' invalid preview image '+p);},
    raw:p=>'https://raw.githubusercontent.com/'+owner+'/'+repo+'/HEAD/'+requireFile(p).split('/').map(encodeURIComponent).join('/'),
    blob:p=>root+'/blob/HEAD/'+requireFile(p).split('/').map(encodeURIComponent).join('/'),
    releases:async()=>await api(prefix+'/releases?per_page=100')
  };
}
