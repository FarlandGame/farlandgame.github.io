import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, readdir} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import room from '../dist/film-room.js';
import {renderShort} from './build-screenings.mjs';
import {portfolioPage, filmPage} from './build-portfolio.mjs';
import {softwarePage} from './software-page.mjs';
import {languages} from './sync-works-adapters.mjs';

const source = new URL('../media/shorts/', import.meta.url);
const assets = new URL('../dist/assets/films/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('manifest.json', source)));
const compactSource=new URL('compact/',source);
const compactManifest=JSON.parse(await readFile(new URL('manifest.json',compactSource),'utf8'));
const {works} = JSON.parse(await readFile(new URL('../portfolio-works.json', import.meta.url)));
const byID = new Map(works.map(item => [item.id, item]));
const files = await readdir(source);

// CI runs these checks before the build. Read the committed parts in memory,
// never a developer's assembled copy in dist. For these short, fast-start MP4s
// the first child of moov is the ISO movie header (mvhd).
function durationInMs(bytes) {
  assert.equal(bytes.toString('ascii', 4, 8), 'ftyp');
  let duration;
  for (let offset = 0; offset < bytes.length;) {
    const size = bytes.readUInt32BE(offset);
    const type = bytes.toString('ascii', offset + 4, offset + 8);
    assert(size >= 8 && offset + size <= bytes.length, 'Incomplete box ' + type);
    if (type === 'moov') {
      assert.equal(bytes.toString('ascii', offset + 12, offset + 16), 'mvhd');
      const version = bytes[offset + 16];
      assert([0, 1].includes(version));
      const pos = offset + (version ? 36 : 28);
      const scale = bytes.readUInt32BE(pos);
      const ticks = version ? Number(bytes.readBigUInt64BE(pos + 4)) : bytes.readUInt32BE(pos + 4);
      assert(scale && ticks);
      duration = Math.round(ticks * 1000 / scale);
    }
    if (type === 'mdat') {
      assert(duration > 0, 'Metadata must precede media for progressive playback');
      return duration;
    }
    offset += size;
  }
  assert.fail('Missing media data');
}

function milliseconds(time) {
  assert.match(time, /^(?:\d{2,}:)?[0-5]\d:[0-5]\d\.\d{3}$/);
  const [ms, seconds, minutes, hours = 0] = time.split(/[:.]/).reverse().map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + ms;
}

async function captions(id, lang, duration) {
  const vtt = await readFile(new URL(id + '.' + lang + '.vtt', assets), 'utf8');
  const [header, ...blocks] = vtt.trim().replace(/\r\n/g, '\n').split(/\n{2,}/);
  assert.equal(header, 'WEBVTT');
  assert(blocks.length > 0);
  let previous = 0;
  let text = '';
  const cues = blocks.map(block => {
    const lines = block.split('\n');
    if (!lines[0].includes('-->')) lines.shift(); // Optional cue identifier
    const timing = lines.shift();
    const match = /^(\S+) --> (\S+)(?: .*)?$/.exec(timing);
    assert(match && lines.join('').trim() && !lines.join('').includes('-->'), lang + ': ' + block);
    text += lines.join(' ');
    const start = milliseconds(match[1]), end = milliseconds(match[2]);
    assert(previous <= start && start < end && end <= duration, lang + ': ' + timing);
    previous = end;
    return [start, end];
  });
  assert.match(text, lang === 'fa' ? /\p{Script=Arabic}/u : /\p{Script=Latin}/u);
  return cues;
}

for (const [id, {size, parts, sha256}] of Object.entries(manifest)) {
  test(id + ' assembles in sequence and has synchronized, in-bounds captions', async () => {
    const names = Array.from({length: parts}, (_, i) => id + '-' + String(i + 1).padStart(2, '0') + '.bin');
    assert.deepEqual(files.filter(name => name.replace(/-\d+\.bin$/, '') === id).sort(), [...names].sort());
    const movie = Buffer.concat(await Promise.all(names.map(name => readFile(new URL(name, source)))));
    assert.equal(movie.length, size);
    assert.equal(createHash('sha256').update(movie).digest('hex'), sha256);
    const duration = durationInMs(movie);
    const compact=compactManifest[id];
    const compactFiles=Array.from({length:compact.parts},(_,n)=>new URL(id+'-'+String(n+1).padStart(2,'0')+'.bin',compactSource));
    const smaller=Buffer.concat(await Promise.all(compactFiles.map(file=>readFile(file))));
    assert.equal(smaller.length,compact.size,id);
    assert(smaller.length<size*0.7,id+' should save data');
    assert.equal(createHash('sha256').update(smaller).digest('hex'),compact.sha256,id);
    assert(Math.abs(durationInMs(smaller)-duration)<=34,id+' timeline changed');
    if (id === 'software') assert.equal(duration, 30_000);
    if (id === 'highlights') assert.equal(duration, 35_000);
    const trailer = room.cuts.find(cut => cut.id === id);
    if (trailer) {
      const [m,s] = trailer.time.split(':').map(Number);
      assert.equal(m*60+s, Math.round(duration/1000), 'Check trailer duration');
    }
    const en = await captions(id, 'en', duration);
    assert.deepEqual(await captions(id, 'fa', duration), en);
    const film = room.films.find(f => f.id === id);
    if (film) {
      const [m, s] = film.time.split(':').map(Number);
      assert.equal(m * 60 + s, Math.round(duration / 1000));
      assert(en.some(([start]) => Math.abs(start - film.credits * 1000) <= 100), 'Check the credits cue');
      assert(en.at(-1)[1] >= duration - 1000, 'Missing the closing credit or dedication');
    }
  });
}

const cuts = {
  'redline': [54.65, 'Animation & rigging', 4],
  'alpine-bloom': [23.30, 'Direction & animation', 4],
  'ending-one': [30.05, 'Direction & animation', 4],
  'minab': [73.25, 'Co-creator', 2]
};
for (const [id, [credits, role, teamSize]] of Object.entries(cuts)) {
  test(id + ' preserves its individual credit, collaborators and localized player', () => {
    const film = room.films.find(f => f.id === id);
    const item = byID.get(id);
    assert(film && item && manifest[id]);
    assert.equal(film.title, item.title.en);
    assert.equal(film.credits, credits);
    assert.equal(room.labels('en')[film.role + 1], role);
    assert.equal(new Set(item.collaborators).size, teamSize);
    for (const lang of languages) {
      const html = renderShort(item, lang, byID);
      assert(html.includes('href="/item/' + id + '/' + lang + '/"'));
      assert(html.includes('<h1 dir="auto">' + item.title[lang] + '</h1>'));
      assert(html.includes(item.role[lang]));
      assert(html.includes('data-film-seek="' + credits + '"'));
      for (const name of item.collaborators) assert(html.includes('<bdi>' + name + '</bdi>'));
      const [player] = html.match(/<video\b[\s\S]*?<\/video>/g);
      assert.match(player, /\bcontrols\b/);
      assert.match(player, /\bpreload="none"/);
      assert.doesNotMatch(player, /\bautoplay\b/);
      assert(player.includes('src="/assets/films/' + id + '.mp4"'));
      assert(player.includes('poster="/assets/films/' + id + '-wide.webp"'));
      const tracks = player.match(/<track\b[^>]*>/g);
      for (const l of ['en', 'fa']) {
        const track = tracks.find(tag => tag.includes('srclang="' + l + '"'));
        assert(track?.includes('kind="captions"') && track.includes('src="/assets/films/' + id + '.' + l + '.vtt"'));
      }
      if (id === 'minab') {
        const notice = html.indexOf(room.labels(lang)[7]);
        assert(notice >= 0 && notice < html.indexOf(player));
      }
    }
  });
}

test('every screening pairs its wide image with a real, printable portrait', async () => {
  for (const id of Object.keys(cuts)) {
    const poster = id + (id === 'minab' ? '-poster.pdf' : '-tall.webp');
    const data = await readFile(new URL(poster, assets));
    assert(data.length > 10_000);
    assert.equal(data.toString('ascii', 0, 4), id === 'minab' ? '%PDF' : 'RIFF');
    for (const lang of languages) {
      const html = renderShort(byID.get(id), lang, byID);
      assert(html.includes('href="/assets/films/' + id + '-wide.webp"'));
      assert(html.includes('href="/assets/films/' + poster + '"'));
      if (id === 'minab') {
        assert.match(html, /type="application\/pdf">[^<]*PDF/);
        assert.doesNotMatch(html, /minab-tall\.webp/);
      }
    }
  }
});

test('the studio and portfolio load thumbnails only and respect withdrawn films', () => {
  for (const lang of ['fa', 'en', 'ja', 'ru', 'es', 'ko', 'zh']) {
    for (const portfolio of [true, false]) {
      assert.equal(room.shelf(lang, portfolio, []), '');
      const html = room.shelf(lang, portfolio, ['redline']);
      assert.doesNotMatch(html, /<video\b|\.mp4\b|\.vtt\b|alpine-bloom|ending-one|minab/);
      assert(html.includes('href="/item/redline/' + (languages.includes(lang) ? lang : 'en') + '/"'));
      assert.match(html, /<img [^>]+redline-thumb\.webp"[^>]+loading="lazy"/);
    }
  }
});

test('Minab waits for explicit playback and releases the video on close', async () => {
  const script = await readFile(new URL('../dist/film-room.js', import.meta.url), 'utf8');
  const window = new EventTarget(), document = new EventTarget(), dialog = new EventTarget();
  const start = {focus() {}}, close = {}, trigger = {dataset: {film: 'minab'}};
  const video = {
    paused: true, plays: 0, released: false, focus() {},
    async play() { this.paused = false; this.plays++; },
    pause() { this.paused = true; },
    removeAttribute(key) { if (key === 'src') this.released = true; },
    load() {}
  };
  window.HTMLDialogElement = {prototype: {showModal() {}}};
  document.documentElement = {lang: 'en', classList: {add() {}, remove() {}}};
  document.body = {append() {}};
  document.createElement = () => dialog;
  document.querySelectorAll = () => [video];
  Object.assign(dialog, {
    remove() {}, setAttribute() {}, showModal() { this.open = true; },
    close() { this.open = false; this.dispatchEvent(new Event('close')); },
    querySelector(selector) {
      if (selector === 'video') return video;
      if (selector === '.film-close') return close;
      if (selector === '.film-continue' && this.innerHTML.includes('class="film-continue"')) return start;
    }
  });
  runInNewContext(script, {window, document, Event});
  document.closest = selector => selector === 'a[data-film]' ? trigger : null;
  document.dispatchEvent(Object.assign(new Event('click', {cancelable: true}), {button: 0}));
  assert(dialog.open && dialog.innerHTML.includes(room.labels('en')[7]));
  assert.equal(video.plays, 0);
  start.onclick();
  assert.equal(video.plays, 1);
  close.onclick();
  assert(!dialog.open && video.paused && video.released);
});

test('admissions media includes every required master and its poster', async () => {
  const items=[room.highlights,room.reel,...room.films,...room.cuts];
  for (const {id} of items) {
    assert(manifest[id]?.parts>0, id+' absent from media manifest');
    const poster=await readFile(new URL(id+'-wide.webp',assets));
    assert.equal(poster.toString('ascii',8,12),'WEBP',id+' needs a wide poster');
  }
  for (const chapter of Object.keys(room.cues)) {
    const still=await readFile(new URL('software-'+chapter+'.webp',assets));
    assert.equal(still.toString('ascii',8,12),'WEBP',chapter+' needs a chapter frame');
  }
});

test('admissions links open every trailer, original film and reel without autoplay', () => {
  const home = portfolioPage(works);
  const theatre = filmPage(works);
  assert.doesNotMatch(home, /<video\b|\.mp4\b|\.vtt\b/);
  assert.doesNotMatch(theatre, /\bautoplay\b/);
  assert(theatre.includes('data-showing><article class="screening" data-selection="highlights"'));
  assert.equal(room.highlights.time, '00:35');
  assert.deepEqual(room.cuts.map(item => item.time), ['00:20','00:18','00:17','00:21']);
  for (const item of [room.highlights, ...room.films, ...room.cuts]) {
    const url = 'href="/portfolio/films/#'+item.id+'"';
    assert(home.includes(url) && theatre.includes(url), url);
    assert(home.includes('data-film="'+item.id+'"'), item.id);
    assert(theatre.includes('data-selection="'+item.id+'"'));
    assert(theatre.includes(room.player(item,'en')));
    assert(theatre.includes('id="'+item.id+'"'), 'Native fragment fallback for '+item.id);
    if (item.original) {
      assert.equal(item.id, item.original.id+'-cut');
      assert(room.films.includes(item.original));
      assert(theatre.includes('href="'+room.link(item.original,'en')+'"'));
    }
  }
  for (const film of room.films) {
    assert(theatre.includes('data-credits="'+film.credits+'" hidden'));
    assert(theatre.includes(byID.get(film.id).role.en.replace(/&/g,'&amp;').replace(/"/g,'&quot;')));
  }
  const advisory=theatre.indexOf(room.labels('en')[7]);
  assert(advisory>=0&&advisory<theatre.indexOf('src="/assets/films/minab.mp4"'));
  assert(theatre.includes('AI-generated scores'));
});

test('removing a film also removes its trailer and the shared highlights', () => {
  const selected = works.filter(work => work.id !== 'minab');
  for (const html of [portfolioPage(selected),filmPage(selected)]) {
    assert.doesNotMatch(html,/minab|#highlights|highlights\.mp4|data-film="highlights"/);
    assert(html.includes('/portfolio/films/#redline-cut'));
  }
  for (const html of [portfolioPage([]),filmPage([])]) assert.doesNotMatch(html, /-cut|highlights|\/item\//);
});

test('five software chapters have one source of truth and work as deep links', () => {
  const html=softwarePage(room,new Set(Object.keys(room.cues)));
  assert.equal(room.reel.time,'00:30');
  assert.deepEqual(room.cues,{goldbrain:2,rokhdesk:12,autoclicker:17,'frame-grade':20,'motion-timing-desk':23.5});
  assert.equal((html.match(/<video\b/g)||[]).length,1);
  assert(html.includes(room.player(room.reel,'en')));
  assert.doesNotMatch(html,/\bautoplay\b/);
  for (const [id,seconds] of Object.entries(room.cues)) {
    assert(html.includes('data-chapter="'+id+'" data-film-seek="'+seconds+'" href="/portfolio/software/#'+id+'"'));
    assert(html.includes('src="/assets/films/software-'+id+'.webp"'));
    assert(html.includes('id="'+id+'" href="/assets/films/software.mp4#t='+seconds+'"'));
    const href=['frame-grade','motion-timing-desk'].includes(id)?'/lab/'+id+'/?lang=en':'/work/'+id+'/en/';
    assert(html.includes('href="'+href+'"'));
  }
  assert.match(html,/Armiya.{0,48}nine months/);
  assert.match(html,/archived the project before release/);
  for (const credit of ['Blender','After Effects','Codex','AI-generated score']) assert(html.includes(credit));
});

test('every film and reel has a compact encoding',()=>{
  assert.deepEqual(Object.keys(compactManifest).sort(),Object.keys(manifest).sort());
});

test('automatic playback keeps the cue and preferences, respects a manual override and cancels on pause',async()=>{
  const video=Object.assign(new EventTarget(),{
    src:room.base+'software.mp4',getAttribute(){return this.src;}, paused:true,isConnected:true,
    currentTime:23.5, playbackRate:1.25,readyState:0, textTracks:[{mode:'disabled'},{mode:'showing'}],
    async play(){this.plays=(this.plays||0)+1;}
  });
  const picker=Object.assign(new EventTarget(),{value:'auto',setAttribute(){},append(...entries){this.options=entries;}});
  const menu={querySelector(){},append(control){assert.equal(control,picker);}};
  const pending=new Set();
  const run=()=>{for(const action of pending){pending.delete(action);action();}};
  const window={STUDIO_PRERENDER:true};
  const script=await readFile(new URL('../dist/film-room.js',import.meta.url),'utf8');
  runInNewContext(script,{window,
    document:{createElement:()=>picker}, navigator:{connection:{effectiveType:'4g'}},
    Option:class{constructor(text,value){Object.assign(this,{textContent:text,value});}},
    sessionStorage:{getItem(){},setItem(){}},
    setTimeout:action=>{pending.add(action);return action;},clearTimeout:action=>pending.delete(action)
  });
  window.FarlandFilms.preparePlayer(video,menu);
  assert.equal(video.plays,undefined);
  assert.deepEqual(video.textTracks.map(t=>t.mode),['hidden','showing']);
  video.paused=false;
  video.dispatchEvent(new Event('play'));
  video.dispatchEvent(new Event('playing'));
  run();
  assert.equal(video.src,room.base+'software.mp4');
  video.dispatchEvent(new Event('waiting'));
  video.paused=true;
  video.dispatchEvent(new Event('pause'));
  run();
  assert.equal(video.src,room.base+'software.mp4');
  video.paused=false;
  video.dispatchEvent(new Event('play'));
  run();
  assert.equal(video.src,room.base+'compact/software.mp4');
  assert.equal(video.currentTime,23.5);
  assert.equal(video.defaultPlaybackRate,1.25);
  assert.equal(video.plays,1);
  picker.value='full';
  picker.dispatchEvent(new Event('change'));
  video.dispatchEvent(new Event('waiting'));
  run();
  assert.equal(video.src,room.base+'software.mp4');
  assert.equal(video.plays,2);
});

test('a late software still cannot overwrite the current chapter or the reel', async()=>{
  const script=await readFile(new URL('../dist/portfolio/index.js',import.meta.url),'utf8');
  const site='https://farlandgame.github.io', intro=site+room.base+'software-wide.webp';
  const window=new EventTarget(), document=new EventTarget(), location={hash:'#rokhdesk'};
  const pending=[];
  class Image { constructor(){pending.push(this);} }
  window.FarlandFilms=room;
  const video=Object.assign(new EventTarget(),{
    poster:intro, readyState:0, pause(){}, removeAttribute(){this.poster='';}
  });
  const label={}, heading={};
  const cover=Object.assign(new EventTarget(),{querySelector:()=>label,setAttribute(){}});
  const stage={querySelector:s=>({'.film-screen':video,'.reel-cover':cover,'[data-now]':heading})[s]};
  const chapters=Object.entries(room.cues).map(([id,time])=>({
    dataset:{chapter:id,filmSeek:time}, setAttribute(){},removeAttribute(){},
    querySelector:s=>s==='strong'?{textContent:id}:{currentSrc:''}
  }));
  const software=Object.assign(new EventTarget(),{querySelector:()=>stage,querySelectorAll:()=>chapters});
  document.baseURI=site+'/portfolio/software/';
  document.querySelector=s=>s==='[data-software]'?software:null;
  const navigate=hash=>{location.hash=hash;window.dispatchEvent(new Event('hashchange'));};
  runInNewContext(script,{window,document,location,Image,URL,matchMedia:()=>({matches:true})});
  assert.equal(video.poster,'/assets/mini/software-rokhdesk.webp');
  navigate('#motion-timing-desk');
  assert.equal(video.poster,'/assets/mini/software-motion-timing-desk.webp');
  assert.equal(label.textContent,'Play motion-timing-desk');
  pending[1].onload();
  pending[0].onload();
  assert.equal(video.poster,site+room.base+'software-motion-timing-desk.webp');
  navigate('#frame-grade');
  navigate('');
  pending[2].onload();
  assert.equal(video.poster,intro);
  assert.equal(heading.textContent,'Software reel');
  assert.equal(cover.hidden,false);
});

test('admissions and résumé thumbnails declare the actual dimensions of both WebP candidates', async()=>{
  const projects=['goldbrain','rokhdesk','book','nova'].map(id=>({id}));
  const home=portfolioPage([...works,...projects]),screen=filmPage(works),software=softwarePage(room,new Set(Object.keys(room.cues)));
  const compact=new Set();
  async function measure(url){
    const bytes=await readFile(new URL('../dist'+url,import.meta.url));
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',url);
    return {width:bytes.readUInt16LE(26)&0x3fff,height:bytes.readUInt16LE(28)&0x3fff,size:bytes.length};
  }
  const pages=[[home,8],[screen,4],[software,5]];
  for(const lang of ['fa','en','ru','ja']){
    const html=await readFile(new URL('../dist/resume/'+lang+'/index.html',import.meta.url),'utf8');
    assert(html.includes('href="/assets/fonts/'+(lang==='fa'?'vazirmatn':'inter-latin')+'.woff2" as="font"'));
    pages.push([html,9]);
  }
  for(const [html,count] of pages){
    const images=Array.from(html.matchAll(/<img\b[^>]*\bsrcset="([^"]+)"[^>]*>/g));
    assert.equal(images.length,count);
    for(const [tag,candidates] of images){
      assert.match(tag,/ sizes="[^"]+"/);
      const [small,large]=candidates.split(', ').map(part=>part.split(' '));
      assert(tag.includes('src="'+large[0]+'"'));
      assert(small[0].startsWith('/assets/mini/'));
      compact.add(small[0]);
      const [preview,original]=await Promise.all([measure(small[0]),measure(large[0])]);
      assert.equal(small[1],preview.width+'w');
      assert.equal(large[1],original.width+'w');
      assert.equal(preview.width,400);
      assert.equal(preview.width*original.height,original.width*preview.height);
      assert(preview.size<original.size,'Thumbnail exceeds source size for '+small[0]);
    }
  }
  assert.equal(compact.size,15);
});
