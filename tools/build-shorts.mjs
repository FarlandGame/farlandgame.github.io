// Keep the supplied interleaving, credits and original audio. The live player
// gets a single seekable file, even when the source has to travel in parts.
import {readFile, mkdir, writeFile, rename, rm} from 'node:fs/promises';
import {createHash, randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';

export async function buildShorts(){
  await buildSet(new URL('../media/shorts/',import.meta.url),new URL('../dist/assets/films/',import.meta.url),'mp4');
  await buildSet(new URL('../media/shorts/compact/',import.meta.url),new URL('../dist/assets/films/compact/',import.meta.url),'mp4');
  await buildSet(new URL('../media/shorts/score/',import.meta.url),new URL('../dist/assets/score/',import.meta.url),'mp3');
}
async function buildSet(source,dest,extension){
  const films=JSON.parse(await readFile(new URL('manifest.json',source),'utf8'));
  await mkdir(dest,{recursive:true});
  for(const [id,{parts,size,sha256}] of Object.entries(films)){
    assert(/^[a-z][a-z-]+$/.test(id) && Number.isInteger(parts) && parts>0);
    const chunks=[];
    for(let i=1;i<=parts;i++){
      chunks.push(await readFile(new URL(id+'-'+String(i).padStart(2,'0')+'.bin',source)));
    }
    const movie=Buffer.concat(chunks);
    assert.equal(movie.length,size,id+' is incomplete');
    assert.equal(createHash('sha256').update(movie).digest('hex'),sha256,id+' differs from the original');
    // A preview may still be playing this file on Windows. Leave identical
    // encodes in place and avoid rewriting the media library on every build.
    const target=new URL(id+'.'+extension,dest);
    try{if((await readFile(target)).equals(movie))continue;}
    catch(error){if(error.code!=='ENOENT')throw error;}
    const temporary=new URL(id+'.'+randomUUID()+'.tmp',dest);
    try {
      await writeFile(temporary,movie);
      await rename(temporary,target);
    } finally {await rm(temporary,{force:true})}
  }
}
