// Build the two standard MP4 URLs from the repository's transport-sized media parts.
import {createHash,randomUUID} from 'node:crypto';
import {readFile,writeFile,mkdir,rename,rm} from 'node:fs/promises';

const source = new URL('../media/black-cinematic/',import.meta.url);
const dest = new URL('../dist/assets/black-cinematic/',import.meta.url);

export async function buildBlackMedia() {
  const manifest = JSON.parse(await readFile(new URL('manifest.json',source),'utf8'));
  await mkdir(dest,{recursive:true});
  for (const variant of ['desktop','mobile']) {
    const {parts,size,sha256} = manifest[variant];
    const chunks = [];
    for (let index=1;index<=parts;index++) {
      const part = 'part-' + String(index).padStart(3,'0') + '.bin';
      chunks.push(await readFile(new URL(variant + '/' + part,source)));
    }
    const movie = Buffer.concat(chunks);
    if (movie.length !== size || createHash('sha256').update(movie).digest('hex') !== sha256) {
      throw new Error('Corrupt cinematic media: ' + variant);
    }
    const stage = new URL(variant + '.' + randomUUID() + '.tmp',dest);
    try {
      await writeFile(stage,movie);
      await rename(stage,new URL(variant+'.mp4',dest));
    } finally {
      await rm(stage,{force:true});
    }
  }
}
