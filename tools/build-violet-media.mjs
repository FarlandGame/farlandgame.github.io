// Reassemble the instrumental mix once at build time. Browsers can request
// a single, seekable file, with an alternate format for non-AAC devices.
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const source=new URL('../media/violet-score/',import.meta.url);
const out=new URL('../dist/assets/violet/',import.meta.url);
export async function buildVioletMedia(){
 const manifest=JSON.parse(await readFile(new URL('manifest.json',source),'utf8'));
 await mkdir(out,{recursive:true});
 for(const type of ['m4a','ogg']){
   const {parts,size,sha256}=manifest[type],chunks=[];
   for(let i=0;i<parts;i++){
     chunks.push(await readFile(new URL(type+'-'+String(i).padStart(3,'0')+'.bin',source)))
   }
   const audio=Buffer.concat(chunks);
   if(audio.length!==size||createHash('sha256').update(audio).digest('hex')!==sha256)throw Error('Incomplete violet track: '+type);
   await writeFile(new URL('keyhole-instrumental.'+type,out),audio)
 }
 // Rebuild each game asset before the static site goes live.
 const base=new URL('../media/violet-visitor/',import.meta.url);
 const assets=JSON.parse(await readFile(new URL('manifest.json',base),'utf8'));
 for(const [name,{slices,sha256}] of Object.entries(assets)){
   const data=Buffer.concat(await Promise.all(slices.map(file=>readFile(new URL(file,base)))));
   if(createHash('sha256').update(data).digest('hex')!==sha256)throw Error('Incomplete asset: '+name);
   await writeFile(new URL(name,out),data)
 }
}
