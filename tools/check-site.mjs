// Validate the deployable directory without network access or installed packages.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { posix } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Script, runInNewContext } from 'node:vm';

const root = new URL(process.argv.includes('--packed') ? '../_site/' : '../dist/', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');
const files = new Map();
async function inventory(parent = '') {
  for (const entry of await readdir(new URL(parent, root), { withFileTypes: true })) {
    const name = parent + entry.name;
    assert(!entry.isSymbolicLink(), `Unexpected symbolic link in dist: ${name}`);
    if (entry.isDirectory()) {
      await inventory(`${name}/`);
    } else if (entry.isFile()) {
      files.set(name, (await stat(new URL(name, root))).size);
    }
  }
}
await inventory();

function checkFile(name) {
  assert(files.has(name), `Missing file or letter-case mismatch: ${name}`);
  assert(files.get(name) > 0, `Empty public file: ${name}`);
}
function checkRef(source, raw) {
  if (/^(?:[a-z][\w+.-]*:|\/\/|#|\?)/i.test(raw)) return;
  const decoded = decodeURIComponent(raw.split(/[?#]/, 1)[0]);
  const relative = decoded.startsWith('/') ? decoded.slice(1) : posix.join(posix.dirname(source), decoded);
  checkFile(posix.normalize(decoded.endsWith('/') ? posix.join(relative, 'index.html') : relative));
}
async function exportFrom(file, globalName) {
  const window = {};
  runInNewContext(await read(file), { window }, { filename: file, timeout: 2000 });
  assert(window[globalName], `Missing window.${globalName} in ${file}`);
  return window[globalName];
}
function hasText(s, context) {
  assert(typeof s === 'string' && s.trim(), `Missing text: ${context}`);
}
function webURL(raw) {
  const url = new URL(raw);
  assert(url.protocol === 'https:' && !url.username && !url.password, `Invalid public URL: ${raw}`);
  return url;
}

const html = await read('index.html');
for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) checkRef('index.html', match[1]);
for (const name of files.keys()) {
  if (name.endsWith('.js')) new Script(await read(name), { filename: name });
  if (name.endsWith('.mjs')) execFileSync(process.execPath, ['--check', fileURLToPath(new URL(name, root))]);
  if (name.endsWith('.css')) {
    for (const match of (await read(name)).matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]+))\s*\)/g)) {
      checkRef(name, match[1] ?? match[2] ?? match[3]);
    }
  }
  if (name.endsWith('/index.html')) {
    for (const match of (await read(name)).matchAll(/\b(?:href|src)="([^"]+)"/g)) checkRef(name, match[1]);
  }
}
const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/);
assert(ogImage, 'Missing social preview');
checkFile(webURL(ogImage[1]).pathname.slice(1));

const [projects, repos, labels] = await Promise.all([
  exportFrom('catalog.js', 'PORTFOLIO_PROJECTS'),
  exportFrom('repositories.js', 'PORTFOLIO_REPOSITORIES'),
  exportFrom('language.js', 'STUDIO_LANGUAGE'),
]);
const credits = JSON.parse(await read('assets/image-credits.json'));
const languages = Object.keys(labels);
assert.deepEqual(languages.sort(), ['en','fa','ja','ru'], 'Unexpected language list');
const englishKeys = Object.keys(labels.en).sort().join('|');
for (const locale of languages) {
  assert.equal(Object.keys(labels[locale]).sort().join('|'), englishKeys, `UI key mismatch for ${locale}`);
  const alternate = new RegExp(`hreflang="${locale}"`);
  assert(alternate.test(html), `Missing hreflang for ${locale}`);
}

assert(Array.isArray(projects) && projects.length, 'Empty project catalogue');
const ids = new Set();
for (const project of projects) {
  assert(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id) && !ids.has(project.id), `Invalid or repeated project ID: ${project.id}`);
  ids.add(project.id);
  assert(Array.isArray(project.tech) && project.tech.length > 0, `Missing tools: ${project.id}`);
  for (const lang of languages) {
    hasText(labels[lang][project.category], `${lang} category ${project.category}`);
    for (const field of ['title','summary','role','story','evidence']) hasText(project[field]?.[lang], `${project.id}.${field}.${lang}`);
    webURL(project.url[lang]);
    for (const item of project.gallery || []) hasText(item.caption?.[lang], `${project.id} gallery caption ${lang}`);
  }
  for (const image of [project.image, ...(project.gallery || []).map(item => item.image)]) {
    checkFile(`assets/${image}`);
    assert(credits[image], `Missing image credit: ${image}`);
  }
}
for (const [name, credit] of Object.entries(credits)) {
  checkFile(`assets/${name}`);
  hasText(credit.credit, `assets/${name} credit`);
  assert(Array.isArray(credit.source) && credit.source.length, `Missing original source: ${name}`);
  credit.source.forEach(webURL);
  if (credit.bytes) assert.equal(files.get(`assets/${name}`), credit.bytes, `Update image credit size for ${name}`);
}
for (const file of ['cover.webp', 'farland.webp', 'alivexor.webp', 'fabix.webp', 'atedits.webp', 'apex.mp4']) checkFile(`assets/reel-${file}`);
for (const file of ['desktop.mp4', 'mobile.mp4', 'poster.jpg', 'poster-mobile.jpg']) checkFile(`assets/black-cinematic/${file}`);
for (const file of ['deep.webp','capsule.webp']) checkFile('assets/cyan/' + file);
assert(Array.isArray(repos) && repos.length, 'No public repositories in offline snapshot');
const fullFilms=JSON.parse(await readFile(new URL('../media/shorts/manifest.json',import.meta.url),'utf8'));
const lightFilms=JSON.parse(await readFile(new URL('../media/shorts/compact/manifest.json',import.meta.url),'utf8'));
assert.deepEqual(Object.keys(lightFilms).sort(),Object.keys(fullFilms).sort());
for(const [film,version] of Object.entries(lightFilms)){
  const file='assets/films/compact/'+film+'.mp4';
  checkFile(file);
  assert.equal(files.get(file),version.size);
  assert.equal(createHash('sha256').update(await readFile(new URL(file,root))).digest('hex'),version.sha256,file);
}
// A play link can work in the source tree and still lead to the wrong
// recording when packed. Check each public score and each downloadable CV.
const recordings=JSON.parse(await readFile(new URL('../media/shorts/score/manifest.json',import.meta.url),'utf8'));
const directory=await read('v50/index.html');
assert.equal(Object.keys(recordings).length,8,'One recording per palette');
const sampler='portfolio/Bardiya-Alizadeh-Selected-Work.pdf';
checkFile(sampler);
const handout=await readFile(new URL(sampler,root));
assert(handout.subarray(0,5).equals(Buffer.from('%PDF-')) && handout.length<1_000_000,'Invalid portfolio handout');
assert(!handout.includes(Buffer.from('127.0.0.1')) && !handout.includes(Buffer.from('file:///')),'Private link in handout');
assert(directory.includes('/'+sampler) && (await read('portfolio/index.html')).includes('/'+sampler),'Missing link to selected work');
const songs=new Set();
for (const [theme,recording] of Object.entries(recordings)) {
  const name='assets/score/'+theme+'.mp3';
  checkFile(name);
  const sha=createHash('sha256').update(await readFile(new URL(name,root))).digest('hex');
  assert.equal(sha,recording.sha256,'Unexpected recording for '+theme);
  assert(!songs.has(sha),'Two themes share a recording');
  songs.add(sha);
  assert(directory.includes('/'+name)&&directory.includes('theme='+theme),'Missing score or résumé link for '+theme);
}
for (const tag of ['fa','en','ja','ru']) {
  const pdf='resume/'+tag+'/Bardiya-Alizadeh-'+tag+'.pdf';
  checkFile(pdf);
  assert(directory.includes('/'+pdf),'Missing PDF download for '+tag);
  assert((await read('resume/'+tag+'/index.html')).includes('/'+pdf),'Missing language-specific PDF for '+tag);
  const bytes=await readFile(new URL(pdf,root));
  assert(bytes.subarray(0,5).equals(Buffer.from('%PDF-')),'Bad PDF for '+tag);
  assert(!bytes.includes(Buffer.from('127.0.0.1')),'Local link in public PDF');
}
const repoNames = new Set();
for (const repo of repos) {
  assert(/^[\w.-]+$/.test(repo.name) && !repoNames.has(repo.name.toLowerCase()), `Invalid or repeated repo name: ${repo.name}`);
  repoNames.add(repo.name.toLowerCase());
  assert.equal(webURL(repo.url).href, `https://github.com/FarlandGame/${repo.name}`, `Unexpected repository owner for ${repo.name}`);
}
console.log(`Checked ${files.size} public files, ${projects.length} projects, ${languages.length} languages and ${repos.length} public repository links.`);
