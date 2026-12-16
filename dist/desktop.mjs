// The computer in the cabin lives inside the violet scene. Its file system
// and programs are props and stay in memory for the duration of this visit.
import {wallpaper} from './desktop-wallpaper.mjs?v=16';
import {icon} from './desktop-icons.mjs?v=16';
import {makeGame} from './desktop-arcade.mjs?v=16';
import {royalNames,royalIcon,makeRoyalGame} from './desktop-royal.mjs?v=33';
import {makeBloom} from './desktop-bloom.mjs?v=16';
import {makePeel,warmVisitor} from './desktop-peel.mjs?v=25.1';
import {makeScore} from './desktop-sound.mjs?v=19';
import {makeHeartFilm,warmHeart} from './desktop-heart.mjs?v=22';

import {makeMusic,flowerDuration} from './quest-media.mjs?v=20';
import {makeQuest} from './quest.mjs?v=27';
import {makeAudio} from './quest-audio.mjs?v=27';

import {drawCut,drawEmerald} from './desktop-anime.mjs?v=31';
import {greenLabel} from './quest-inventory.mjs?v=30';
const ANIME='ANIME';
const WORD = 'FLOWER', SECRET = 'FARLAND_GAME', ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const keyNames={
  fa:['کلید طلایی','کلید بنفش','کلید بنفش رو گرفتی'],en:['Golden key','Violet key','Violet key acquired'],
  ru:['Золотой ключ','Фиолетовый ключ','Получен фиолетовый ключ'],es:['Llave de oro','Llave violeta','Has conseguido la llave violeta'],
  ko:['황금 열쇠','보라색 열쇠','보라색 열쇠를 얻었습니다'],ja:['金の鍵','紫の鍵','紫の鍵を手に入れた'],zh:['金钥匙','紫色钥匙','已获得紫色钥匙']
};
// Simplified silhouettes stay distinct at tray size: trefoil, diamond, emerald.
function smallKey(metal,rim,edge,head){
  return `<svg viewBox="0 0 42 42" aria-hidden="true" stroke-linejoin="round">
    <path d="M15 20 20 15 40 35 35 40 31 36 28 39 24 35 27 32 25 30 22 33 18 29 21 26Z" fill="${metal}" stroke="${edge}" stroke-width="2"/>
    <path d="M19 18 38 37M23 27l-3 3m9 3-3 3" fill="none" stroke="${rim}" stroke-width="2"/>
    <path d="M18 24 24 18M31 37 37 31" fill="none" stroke="${metal}" stroke-width="3"/>
    ${head}
    <path d="M4 1 5 6 10 7 5 8 4 13 3 8 0 7 3 6ZM28 6 29 10 33 11 29 12 28 16 27 12 23 11 27 10Z" fill="#ffffec"/>
  </svg>`;
}
const goldIcon=smallKey('#ffb224','#fff9ac','#633006',`
  <path d="M6 13C0 2 15-2 17 6 28 1 30 18 22 18Q21 23 16 23C11 31 1 24 6 17Z" fill="#ffb41f" stroke="#6b340b" stroke-width="2"/>
  <circle cx="14" cy="14" r="7" stroke="#fff9a6" stroke-width="2" fill="#9c5009"/>
  <path d="M14 7 16 12 21 14 16 16 14 21 12 16 7 14 12 12Z" fill="#fff696"/>`);
const violetIcon=smallKey('#a34eff','#f1dcff','#320965',`
  <circle cx="13" cy="13" r="11" fill="#8622ef" stroke="#320965" stroke-width="2"/>
  <path d="M13 3 22 13 13 23 4 13Z" fill="#c98aff" stroke="#f8eeff" stroke-width="1.5"/>
  <path d="M13 6 19 13 13 20 7 13Z" fill="#5721bd"/><path d="M13 6 19 13 13 11 7 13Z" fill="white"/>`);
const greenIcon=smallKey('#18e8a4','#d4ffde','#013d2f',`
  <path d="M13 1 17 6 24 5 21 12 26 17 19 19 17 26 12 21 5 24 6 17 1 13 6 9 5 5 9 6Z" fill="#20df9c" stroke="#004432" stroke-width="2"/>
  <path d="M9 6H17L21 11V16L16 21H11L6 17V10Z" fill="#006057" stroke="#fff2a1" stroke-width="1.7"/>
  <path d="M9 9 16 8 19 12 14 19 8 14Z" fill="#20efa8"/><path d="M8 14 9 9 16 8 12 11Z" fill="white"/>`);
const baseApps = {
  computer:'Computer',bin:'Recycle Bin',notes:'Read me.txt',photo:'Cabin.jpg',game:'Cube Rush',folder:'Archive'
};
const symbol = name => '<span class="pc-symbol">'+(royalIcon(name)||icon(name))+'</span>';
const button = (action,label,content,cls='') =>
  `<button type="button" class="${cls}" data-do="${action}" aria-label="${label}" title="${label}">${content}</button>`;
const frameButtons = button('min','Minimize','<i></i>')+button('max','Maximize','<i></i>')+button('close','Close','×');
const folderButton = ch => button('dir-'+ch,ch,symbol('folder')+'<span>'+ch+'</span>','pc-file');
const focus = el => el?.focus({preventScroll:true});

export function makeDesktop({screen,sound,reduced,context,back,onExit,onThemes,shortcut,mute,memory,cabin,lang,inventory}) {
  const bonus=memory.crowned?royalNames(lang):{},cartridges=Object.keys(bonus);
  const apps={...baseApps,...bonus};
  const titles={...apps,notes:'Read me.txt - Notepad',photo:'Cabin.jpg - Windows Photo Viewer',game:'Cube Rush  •  Farland_game'};
  const desktopIcon=(name,cls='')=>button('open-'+name,apps[name],symbol(name)+'<span dir="auto">'+apps[name]+'</span>',cls);
  const pin=name=>button('pin-'+name,apps[name],symbol(name),'pc-pin');
  const root=document.createElement('div'),scope=new AbortController(),opts={signal:scope.signal};
  const score=makeScore(context,sound,reduced),music=makeMusic(context,sound),fx=makeAudio(context,sound,reduced);
  let quest=null;
  const preview=({fire:'fire',escape:'escape',ride:'mount',pit:'dismount',meadow:'meadow',choice:'choice',flash:'bin'})[shortcut];
  const [goldName,violetName,keyWon]=keyNames[lang]||keyNames.en;
  const keys={
    goldenKey:{label:goldName,icon:goldIcon},
    violetKey:{label:violetName,icon:violetIcon},
    greenKey:{label:greenLabel(lang),icon:greenIcon}
  };
  if(!preview){music.warm('flower');warmVisitor()}
  const themesLabel=lang==='fa'?'تم‌ها':'Themes',goBack=lang==='fa'?'بازگشت به کلبه':'Back to cabin';
  root.className='pc7';root.lang='en';root.dir='ltr';root.tabIndex=-1;
  root.setAttribute('role','region');root.setAttribute('aria-label','Farland_game • Windows 7');
  root.innerHTML=`
    <div class="pc-desk">
      <canvas class="pc-sky" aria-hidden="true"></canvas>
      <div class="pc-icons">${['computer','bin','notes','photo','game',...cartridges].map(n=>desktopIcon(n,'pc-icon')).join('')}</div>
      ${desktopIcon('folder','pc-icon pc-archive')}
      <div class="pc-work">
        <div class="pc-window pc-glass" hidden role="dialog" aria-labelledby="pc-caption">
          <div class="pc-title"><span id="pc-caption"></span><div class="pc-controls">${frameButtons}</div></div>
          <div class="pc-page"></div>
        </div>
      </div>
      <div class="pc-menu pc-glass" hidden>
       <div>${['folder','notes','photo','game',...cartridges,'computer','bin'].map(n=>desktopIcon(n)).join('')}</div>
       <div>${symbol('game')}<strong>Farland_game</strong>
        ${button('cabin',goBack,goBack)}
       </div>
      </div>
      <div class="pc-task">
        ${button('start','Start',symbol('flag'),'pc-orb')}
        ${['folder','notes','game'].map(pin).join('')}
        <div class="pc-running"></div>
        <div class="pc-tray">
          <div class="pc-keyring" lang="${lang}"></div>
          ${button('cabin',goBack,'<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M1 11 11 2l10 9m-3-2v10h-5v-6H9v6H4V9" fill="none" stroke="white" stroke-width="1.8"/></svg>','pc-home')}
          ${button('mute','Mute','','pc-volume')}
          <time></time>
          ${button('show','Show desktop','','pc-show')}
        </div>
      </div>
    </div>
    <div class="pc-reward" hidden role="status" dir="auto" lang="${lang}"></div>
    <div class="pc-error pc-glass" role="alertdialog" aria-labelledby="pc-alert" hidden>
      <div class="pc-title"><span>Critical Error</span><div class="pc-controls">${button('ok','Close error','×')}</div></div>
      <div class="pc-message">${symbol('error')}<div><strong id="pc-alert"></strong><small></small></div></div>
      <div class="pc-confirm">${button('ok','OK','OK')}</div>
    </div>
    <canvas class="pc-film" role="img" hidden></canvas>
    <div class="pc-escape" hidden>${button('mute','Mute','')}${button('exit',themesLabel,themesLabel)}</div>
    <span role="status" class="sr"></span>`;
  const $=q=>root.querySelector(q),cmd=s=>$('[data-do="'+s+'"]');
  if(memory.crowned){
    // Reserve the Archive column even when seven icons wrap on short screens.
    Object.assign($('.pc-icons').style,{right:'100px',overflowX:'auto',touchAction:'pan-x'});
    for(const name of cartridges){
      for(const item of root.querySelectorAll('[data-do="open-'+name+'"]'))item.lang=lang;
    }
  }
  const desk=$('.pc-desk'),sky=$('.pc-sky'),win=$('.pc-window'),title=$('#pc-caption'),page=$('.pc-page'),
    film=$('.pc-film'),menu=$('.pc-menu'),running=$('.pc-running'),alert=$('.pc-error'),escapeBar=$('.pc-escape');
  let width=0,height=0,age=0,app='',phase='desktop',dead=false,drag=null,game=null,frame=null,prevFrame=-1;
  let forward='',wrong='',minutes=-1,nextTime=0,errors=0,lastInput=0,alertTime=-1;
  let maximized=false,rewardUntil=0;
  const keyring=$('.pc-keyring'),reward=$('.pc-reward');
  let reel=null,cutMode='',versions=false;
  // Rebuild only on mount, award or a history reset. Replaying a film cannot
  // duplicate a key and the order always matches the F inventory.
  function refreshKeys(){
    keyring.innerHTML=Object.entries(keys).filter(([id])=>memory[id])
      .map(([id,{label,icon}])=>button('jewel',label,icon,'pc-jewel '+id)).join('');
  }
  refreshKeys();
  function aimReward(){
    const target=keyring.querySelector('.'+reward.dataset.key)||$('.pc-home');
    const box=target.getBoundingClientRect();
    reward.style.setProperty('--pc-tip',root.getBoundingClientRect().right-box.left-box.width/2+'px');
  }
  function showKey(label,id=''){
    reward.dataset.key=id||'error';
    reward.innerHTML=(keys[id]?.icon||'')+'<span></span>';
    reward.querySelector('span').textContent=label;
    reward.classList.toggle('emerald',id==='greenKey');
    reward.hidden=false;rewardUntil=age+3.6;
    aimReward();
  }
  const change=name=>{phase=name;root.dataset.scene=name;age=0;prevFrame=-1};
  function volume(on) {
    if(reel)reel.muted=!on;
    sound=on;score.setSound(on);music.setSound(on);fx.setSound(on);quest?.setSound(on);
    for(const item of root.querySelectorAll('[data-do="mute"]')) {
      item.title=on?'Mute':'Unmute';item.setAttribute('aria-label',item.title);
      item.innerHTML=symbol(on?'sound':'mute');
    }
  }
  function clock() {
    const now=new Date(),minute=Math.floor(now.getTime()/60000);
    if (minutes===minute)return;
    minutes=minute;
    const hr=now.getHours();
    $('time').innerHTML=(hr%12||12)+':'+String(now.getMinutes()).padStart(2,'0')+(hr<12?' AM':' PM')+
      '<span class="pc-date"><br>'+ (now.getMonth()+1)+'/'+now.getDate()+'/'+now.getFullYear()+'</span>';
  }
  function center() {
    drag=null;win.style.left='';win.style.top='';win.style.transform='';
  }
  function zoom(on) {
    maximized=on;win.classList.toggle('pc-max',on);center();
    const b=cmd('max');b.title=on?'Restore down':'Maximize';b.setAttribute('aria-label',b.title);
  }
  function resize(w,h) {
    width=w;height=h;center();
    if(!reward.hidden)aimReward();
    const d=Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(1800000/(w*h)));
    sky.width=Math.max(1,Math.round(w*d));sky.height=Math.max(1,Math.round(h*d));
    wallpaper(sky);
    if(reel)sizeCut();else if(frame) setupFilm();
  }
  function launcher(open) {
    menu.hidden=!open;cmd('start').setAttribute('aria-expanded',String(open));
    if(open)focus(menu.querySelector('button'));
  }
  function task() {
    for(const item of root.querySelectorAll('.pc-pin')){
      item.classList.toggle('pc-lit',item.dataset.do==='pin-'+app&&!win.hidden);
    }
  }
  function minimize() {
    launcher(false);
    if(!app)return;
    win.hidden=true;drag=null;task();focus(cmd('pin-'+app));
  }
  function close() {
    launcher(false);game?.destroy();game=null;
    const prior=app;
    win.hidden=true;app='';page.innerHTML='';running.innerHTML='';zoom(false);task();
    if(prior)focus(cmd('open-'+prior));
    wrong='';forward='';
  }
  function caption(s) {
    title.innerHTML=symbol(app)+'<span>'+s+'</span>';win.setAttribute('aria-label',s);
  }
  function explorer(){
    page.innerHTML=`
     <div class="pc-location">
      ${button('back','Back','←')}${button('forward','Forward','→')}
      <div class="pc-address"></div>
      <div class="pc-search"><input type="search" autocomplete="off" maxlength="20" placeholder="Search Archive" aria-label="Search current folder">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5"/><path d="m12 12 6 6"/></svg></div>
     </div>
     <div class="pc-tools">
      ${button('root','Archive','Archive')}${button('up','Up one level','↑ Up')}
      ${button('view','Change view','<i></i> View')}${button('help','Help','?')}
     </div>
     <div class="pc-body">
       <div class="pc-tree"><strong><i>★</i> Favorites</strong>
        ${button('show','Desktop',symbol('computer')+'Desktop')}${desktopIcon('folder')}${desktopIcon('photo')}
        <strong>${symbol('computer')} Computer</strong>${desktopIcon('bin')}
       </div>
       <div class="pc-files">
         <div class="pc-grid">${[...ABC+'_'].map(folderButton).join('')}</div>
         <div class="pc-lost" hidden>This folder is empty.${button('back','Go back','Go back')}</div>
         ${button('run','Run it',symbol('run')+'<span>Run it</span>','pc-file pc-run')}
         ${button('anime','Anime',symbol('folder')+'<span>Anime</span>','pc-file pc-run pc-anime')}
         <div class="pc-cuts" hidden>
          ${button('cel','Farland_game • Anime','<img alt="" src="assets/violet/anime31.webp"><span>Farland_game<br>Anime.mp4</span>','pc-file')}
          ${button('shadow','Farland_game • Anime Skin','<img alt="" src="assets/violet/shadow31.webp"><span>Farland_game<br>Anime Skin.mp4</span>','pc-file')}
         </div>
         ${button('secret','FARLAND_GAME.exe',symbol('run')+'<span>FARLAND_GAME.exe</span>','pc-file pc-run pc-unlisted')}
         <div class="pc-empty" hidden>No items match your search.</div>
       </div>
     </div>
     <div class="pc-status">${symbol('folder')}<span class="pc-count"></span></div>`;
    const search=$('.pc-search input');
    search.addEventListener('input',filterFiles);
    search.addEventListener('keydown',e=>{
      if(e.key==='Enter' && search.value.trim().length){
        const match=$('.pc-grid').querySelectorAll('button');
        const choices=Array.from(match).filter(n=>!n.hidden);
        if(choices.length===1)choices[0].click();
      }
    });
    showDir();
  }
  function filterFiles(){
    const search=$('.pc-search input'),v=search.value.trim().toUpperCase();
    let count=0;
    for(const btn of $('.pc-grid').querySelectorAll('button')){
      const name=btn.dataset.do.slice(4);
      btn.hidden=(memory.path==='FARLAND')!==(name==='_') || (!!v&&v!==name);
      if(!btn.hidden)count++;
    }
    $('.pc-empty').hidden=count!==0;
    $('.pc-count').textContent=count+(count===1?' item':' items');
  }
  function showDir() {
    const path=memory.path,done=path===WORD||path===SECRET||path===ANIME,here=path+wrong;
    if(path.startsWith('FA')){music.warm('heart');fx.warm('cipher')}
    const search=$('.pc-search input'),grid=$('.pc-grid');
    const folder=here.at(-1)||'Archive';
    if(path!==ANIME)versions=false;
    caption(versions?'Anime':folder);
    $('.pc-address').innerHTML=symbol('folder')+button('root','Archive','Archive')+
      [...here].map((x,i)=>'<b>›</b>'+button('crumb-'+(i+1),'Folder '+x,x)).join('');
    cmd('back').disabled=cmd('up').disabled=!here;
    const address=$('.pc-address');
    address.scrollLeft=address.scrollWidth;
    cmd('forward').disabled=!forward;
    search.placeholder='Search '+folder;search.value='';search.disabled=done||!!wrong;
    grid.hidden=done||!!wrong;
    $('.pc-lost').hidden=!wrong;cmd('run').hidden=path!==WORD;
    cmd('anime').hidden=path!==ANIME||versions;
    $('.pc-cuts').hidden=!versions;
    if(versions)$('.pc-address').innerHTML+='<b>›</b>Anime';
    cmd('secret').hidden=path!==SECRET;
    cmd('dir-F').classList.toggle('pc-first',!here);
    $('.pc-files').scrollTop=0;
    filterFiles();
    const info=versions?'2 items':wrong?'0 items':done||path==='FARLAND'?'1 item':'26 items';
    $('.pc-count').textContent=info;
    $('.sr').textContent='Archive '+[...here].join(' ')+', '+info;
    focus(wrong?$('.pc-lost button'):done?cmd(path===ANIME?(versions?'cel':'anime'):path===WORD?'run':'secret'):cmd(path==='FARLAND'?'dir-_':here?'dir-A':'dir-F'));
    if(reduced)return;
    const secret=path.startsWith('FA')&&!wrong;
    if(secret){
      // Animate the artwork, leaving the buttons still for rapid clicks.
      const current=address.lastElementChild;
      current?.animate?.([{backgroundColor:'#dbbfff',color:'#341259'}, {backgroundColor:'transparent'}],{duration:480,easing:'ease-out'});
      const target=done?cmd('secret'):path==='FARLAND'?cmd('dir-_'):null;
      if(target){
        target.querySelector('.pc-symbol')?.animate?.([
          {opacity:.15,transform:'scale(.64) translateY(6px)'},
          {opacity:1,transform:'scale(1.09)',filter:'drop-shadow(0 0 7px #b15dff)',offset:.64},
          {opacity:1,transform:'none',filter:'drop-shadow(0 0 0 transparent)'}
        ],{duration:410,easing:'ease-out'});
      }else{
        grid.querySelectorAll('.pc-symbol').forEach((el,i)=>el.animate?.([
          {opacity:.58,transform:'translateY(3px)'},{opacity:1,transform:'none'}
        ],{duration:135,delay:i*3,easing:'ease-out',fill:'backwards'}));
      }
    }else $('.pc-files').animate?.([{opacity:.58,transform:'translateX(3px)'},{opacity:1,transform:'none'}],{duration:140});
  }
  function choose(ch,again=false) {
    if (wrong||memory.path===WORD||memory.path===SECRET||memory.path===ANIME||ch.length!==1)return;
    if (memory.path==='FARLAND'?ch!=='_':!ABC.includes(ch))return;
    if (!again)forward='';
    if (WORD.startsWith(memory.path+ch)||SECRET.startsWith(memory.path+ch)||ANIME.startsWith(memory.path+ch)){
      memory.path+=ch;score.play('letter',memory.path.length);
    }else{
      wrong=ch;score.play('wrong');
    }
    showDir();
  }
  function up(to=memory.path.length+(wrong?0:-1)){
    if(versions){versions=false;if(!arguments.length||to===ANIME.length){showDir();return}}
    const full=memory.path+wrong;
    if (to<0||to>=full.length)return;
    forward=full.slice(to)+forward;wrong='';memory.path=full.slice(0,to);showDir();
  }
  function photo() {
    page.innerHTML='<canvas class="pc-photo" role="img" aria-label="The word FLOWER chalked above the computer in the cabin"></canvas>';
    const picture=$('.pc-photo');picture.width=940;picture.height=590;
    const c=picture.getContext('2d');
    c.fillStyle='#100b1c';c.fillRect(0,0,940,590);
    c.setTransform(2,0,0,2,370,790);cabin.inside(c,2.3,false);
  }
  function open(name,pinned=false) {
    if(!Object.hasOwn(apps,name))return;
    launcher(false);
    if (app===name) {
      if(pinned&&!win.hidden){minimize();return}
      win.hidden=false;task();focus(game?$('.pc-arcade'):win);return;
    }
    const royal=cartridges.includes(name);
    close();app=name;win.dataset.app=royal?'game':name;win.hidden=false;win.tabIndex=-1;caption(titles[name]);focus(win);
    if(!cmd('pin-'+app)) running.innerHTML=pin(app);
    task();
    if (name==='folder')explorer();
    else if(name==='game'||royal){
      page.innerHTML='<canvas class="pc-arcade" tabindex="0"></canvas>';
      const tone=(f,len)=>score.play('beep',[f,f,len,.095,0,'triangle']);
      game=royal?makeRoyalGame($('.pc-arcade'),name,lang,tone,reduced):makeGame($('.pc-arcade'),tone);
    } else if (name==='notes'){
      page.innerHTML='<textarea spellcheck="false" aria-label="Read me" dir="auto"></textarea>';
      const note=$('textarea');
      note.value=memory.note??(lang==='fa'?'کلمه روی دیوار کلبه بود.\nهر حرف، یه پوشه.\n\nهر چی شد، پشتِ تصویر زمینه رو نگاه نکن.':'The word was on the cabin wall.\nOne folder per letter.\n\nWhatever happens, do not look behind the wallpaper.');
      note.addEventListener('input',()=>memory.note=note.value);
    } else if(name==='photo')photo();
    else if(name==='bin') page.innerHTML='<div class="pc-other">'+symbol('bin')+'<span>The Recycle Bin is empty.</span></div>';
    else page.innerHTML=`<div class="pc-system">${symbol('computer')}<div><strong>Farland_game-PC</strong><br>Windows 7 Ultimate<br>Service Pack 1</div>
     ${button('open-folder','Local Disk (C:)',symbol('folder')+'<span>Local Disk (C:)<i></i><small>7.12 GB free of 64 GB</small></span>')}</div>`;
  }
  function setupFilm(){
    const d=Math.min(window.devicePixelRatio||1,2,Math.sqrt((phase==='peel'?740000:phase==='secret'?728000:1240000)/(width*height)));
    film.width=Math.max(1,Math.round(width*d));film.height=Math.max(1,Math.round(height*d));
    frame=phase==='bloom'?makeBloom(film):phase==='secret'?makeHeartFilm(film):makePeel(film);
    prevFrame=-1;
  }
  function sizeCut(){
    const limit=phase==='emerald'?1080000:1800000;
    const d=Math.min(window.devicePixelRatio||1,2,Math.sqrt(limit/Math.max(1,width*height)));
    film.width=Math.max(1,Math.round(width*d));film.height=Math.max(1,Math.round(height*d));prevFrame=-1;
  }
  function playCut(mode){
    const clip=new Audio('assets/violet/threshold30.m4a');
    reel=clip;cutMode=mode;clip.muted=!sound;
    const failed=()=>{if(reel===clip){stopCut();showKey('Playback error · Retry')}};
    width=width||screen.clientWidth;height=height||screen.clientHeight;
    close();change('anime');desk.inert=true;desk.hidden=true;reward.hidden=true;
    sizeCut();film.hidden=false;film.setAttribute('aria-label','Farland_game • '+(mode==='cel'?'Anime':'Anime Skin'));
    const leave=escapeBar.querySelector('[data-do=exit]');
    leave.title=leave.textContent='Desktop';leave.setAttribute('aria-label',leave.title);
    escapeBar.hidden=false;lastInput=-3;focus(root);
    clip.onended=()=>{
      if(reel!==clip)return;
      if(memory.crowned){stopCut();return}
      change('emerald');sizeCut();lastInput=-3;escapeBar.hidden=true;
      film.setAttribute('aria-label',greenLabel(lang));
      // Playback completed. One award per visit, even if the player skips the flourish.
      memory.greenKey=true;refreshKeys();
    };
    clip.onerror=failed;clip.play().catch(failed);
    fx.warm('cipher');
  }
  function releaseCut(){
    const clip=reel;reel=null;
    if(clip){clip.onended=clip.onerror=null;clip.pause();clip.removeAttribute('src');clip.load()}
  }
  function stopCut(){
    const won=phase==='emerald';
    releaseCut();film.hidden=true;film.width=film.height=1;
    escapeBar.hidden=true;escapeBar.classList.remove('pc-visible');
    desk.hidden=false;desk.inert=false;change('desktop');open('folder');
    if(won&&memory.greenKey)showKey(keys.greenKey.label+' ✓','greenKey');
  }
  function cutFrame(last){
    const award=phase==='emerald', t=award?age:reel.currentTime;
    if(award){
      if(last<1.05&&t>=1.05)fx.play('prism');
      if(last<3.66&&t>=3.66)fx.play('keys');
      if(t>=4.1){stopCut();return}
    }
    const n=Math.floor(t*30);
    if(n===prevFrame)return;
    const c=film.getContext('2d'),w=film.width,h=film.height;
    if(award)drawEmerald(c,w,h,t,greenLabel(lang),reduced);
    else drawCut(c,w,h,t,cutMode,reduced);
    prevFrame=n;
  }
  document.addEventListener('visibilitychange',()=>{
    const active=reel;
    if(!active||phase!=='anime')return;
    if(document.hidden)active.pause();
    else active.play().catch(()=>{if(reel===active)stopCut()});
  },opts);
  function project(which){
    close();alert.hidden=true;reward.hidden=true;change(which);desk.inert=true;
    film.setAttribute('aria-label',which==='bloom'?'A bouquet blooms out of code':which==='secret'?'A stolen heart falls through a tunnel of code':'A one-armed automaton reaches out from behind the wallpaper');
    film.hidden=false;escapeBar.hidden=false;lastInput=-3;
    const leave=escapeBar.querySelector('[data-do=exit]');
    leave.title=leave.textContent=which==='secret'?'Desktop':themesLabel;leave.setAttribute('aria-label',leave.title);
    focus(root);setupFilm();
    if(which==='bloom'){root.style.background='#000';desk.hidden=true;music.play('flower');music.warm('peel');music.warm('meadow')}
    else if(which==='secret')music.play('heart');
    else music.play('peel');
  }
  function endSecret(){
    const complete=!memory.crowned&&age>=21.2&&memory.violetKey;
    music.play('');
    for(const cue of ['cipher','prism'])fx.stop(cue);
    film.hidden=true;film.style.opacity='';film.width=film.height=1;frame=null;
    escapeBar.hidden=true;escapeBar.classList.remove('pc-visible');
    desk.inert=false;change('desktop');clock();nextTime=1;
    if(!complete){open('folder');return}
    memory.path='';focus(cmd('open-folder'));
    showKey(keyWon,'violetKey');
  }
  function fault(warning=false){
    if(age-alertTime<.23&&!warning)return;
    alertTime=age;errors++;
    $('#pc-alert').textContent=warning?'DO NOT LOOK BEHIND THE WALLPAPER.':errors%2?'Windows cannot open this item.':'The desktop is not responding.';
    $('.pc-message small').textContent=warning?'It can see you.':'Error 0x0000000'+Math.min(errors,9)+'  •  explorer.exe';
    alert.hidden=false;score.play('error');focus($('.pc-confirm button'));
    if(!reduced) alert.animate?.([{transform:'translate(-48%,-52%)'},{transform:'translate(-51%,-49%)'},{transform:'translate(-50%,-50%)'}],{duration:156});
  }
  function enterQuest(initial='fire'){
    change('quest');$('.sr').textContent='';root.setAttribute('aria-label','Farland_game');frame=null;film.hidden=true;film.width=film.height=1;
    desk.inert=true;desk.hidden=true;escapeBar.hidden=true;alert.hidden=true;
    quest=makeQuest({root,sky,cabin,lang,sound,mute,music,fx,reduced,initial,onExit,onThemes,memory});
  }
  function escape(){
    if(quest){quest.escape();return}
    if(reel)return stopCut();
    if(phase==='secret')return endSecret();
    if(!alert.hidden){alert.hidden=true;focus(root)}
    else if(phase!=='desktop')onThemes();
    else if(!menu.hidden){launcher(false);focus(cmd('start'))}
    else if(!win.hidden)close();
    else back();
  }
  function command(action) {
    if(action==='mute'){mute();return}
    if(action==='exit'){if(reel)return stopCut();if(phase==='secret')endSecret();else if(phase!=='desktop')onThemes();return}
    if(action==='ok'){alert.hidden=true;focus(root);return}
    if(phase==='fault'){fault(age>2.55);return}
    if(phase!=='desktop')return;
    if(action==='start'){launcher(menu.hidden);return}
    launcher(false);
    if(action==='jewel'){reward.hidden=true;inventory.toggle();return}
    reward.hidden=true;
    if(action==='cabin'){back();return}
    if(action==='close'){close();return}
    if(action==='min'||action==='show'){minimize();return}
    if(action==='max'){zoom(!maximized);return}
    const [op,arg]=action.split('-');
    if(op==='pin'||op==='open'){score.play('click');open(arg,op==='pin');return}
    if(app!=='folder'||win.hidden)return;
    if(op==='dir'){choose(arg);return}
    if(op==='crumb')up(+arg);
    if(op==='back'||op==='up')up();
    if(op==='forward'&&forward){const ch=forward[0];forward=forward.slice(1);choose(ch,true)}
    if(op==='root')up(0);
    if(op==='help')open('notes');
    if(op==='view')$('.pc-grid').classList.toggle('pc-small');
    if(memory.path===ANIME){
      if(op==='anime'){versions=true;showDir();return}
      if(versions&&(op==='shadow'||op==='cel')){playCut(op);return}
    }
    if(op==='run'&&memory.path===WORD)project('bloom');
    if(op==='secret'&&memory.path===SECRET)project('secret');
  }
  root.addEventListener('click',e=>{
    const control=e.target.closest?.('[data-do]');
    // A Windows double-click must enter only one level.
    if(control && e.detail>1 && control.dataset.do.startsWith('dir-'))return;
    if(control)command(control.dataset.do);
    else if(!e.target.closest?.('.pc-menu'))launcher(false);
  },opts);
  root.addEventListener('dblclick',e=>{
    if(e.target.closest?.('.pc-window .pc-title')&&!e.target.closest?.('button'))zoom(!maximized);
  },opts);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
    if(phase==='fault'){
      if(e.key==='Enter'&&alert.hidden&&!e.target.closest?.('button')){e.preventDefault();fault(age>2.55)}
      return;
    }
    if(phase!=='desktop'||!menu.hidden||win.hidden||app!=='folder'||e.target.closest?.('input'))return;
    if(e.key==='Backspace'){e.preventDefault();up();return}
    if(e.key==='Enter'&&(memory.path===WORD||memory.path===SECRET)&&!e.target.closest?.('button')){e.preventDefault();project(memory.path===WORD?'bloom':'secret');return}
    if(e.key==='_'||(e.shiftKey&&e.code==='Minus')){e.preventDefault();choose('_');return}
    if(/^Key[A-Z]$/.test(e.code)){e.preventDefault();choose(e.code.slice(-1))}
  },opts);
  const bar=$('.pc-window .pc-title');
  bar.addEventListener('pointerdown',e=>{
    if(e.button||maximized||e.target.closest?.('button'))return;
    const r=win.getBoundingClientRect();
    bar.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};
  },opts);
  bar.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    win.style.transform='none';
    win.style.left=Math.max(0,Math.min(width-drag.w,e.clientX-drag.x))+'px';
    win.style.top=Math.max(0,Math.min($('.pc-work').clientHeight-drag.h,e.clientY-drag.y))+'px';
  },opts);
  bar.addEventListener('lostpointercapture',()=>drag=null,opts);
  const reveal=()=>{if(frame||reel){lastInput=age;escapeBar.classList.add('pc-visible')}};
  root.addEventListener('pointermove',reveal,opts);
  root.addEventListener('pointerdown',reveal,opts);

  function step(dt,w,h){
    if(dead)return;
    if(quest){quest.step(dt,w,h);return}
    if(width!==w||height!==h)resize(w,h);
    const last=age;age=phase==='bloom'||phase==='peel'||(phase==='secret'&&age<19)?music.tick(dt):age+dt;
    if(phase==='desktop'){
      if(app==='folder'&&!win.hidden&&memory.path.startsWith('FA'))warmHeart();
      if(!reward.hidden&&age>=rewardUntil)reward.hidden=true;
      if(age>=nextTime){nextTime=age+1;clock()}
      if(game&&!win.hidden&&menu.hidden)game.step(dt);
      return;
    }
    if(phase==='fault'){
      if(last<.76&&age>=.76&&errors===0)fault();
      if(last<2.75&&age>=2.75)fault(true);
      if(age>=4.65)project('peel');
      return;
    }
    if(age-lastInput>1.3)escapeBar.classList.remove('pc-visible');
    if(reel){cutFrame(last);return}
    // The film ends at 19s. The separate key animation must never render
    // or issue a reward in the crowned world, including after a long frame.
    if(phase==='secret'&&memory.crowned){
      if(age>=19){endSecret();return}
      if(age>18.6)film.style.opacity=String((19-age)/.4);
    }
    const n=Math.floor(age*30);
    if(n!==prevFrame){
      if(phase==='bloom'){
        frame(Math.min(8.49,age*8.5/flowerDuration),reduced);
        if(age>flowerDuration-.72)film.style.opacity=String(Math.max(0,(flowerDuration-age)/.72));
      }else{
        frame(age,reduced);

      }
      prevFrame=n;
    }
    if(phase==='bloom'){
      if(age>=flowerDuration){
        music.play('');film.style.opacity='';desk.hidden=false;
        change('fault');film.hidden=true;escapeBar.hidden=true;frame=null;
        desk.inert=false;focus(root);clock();score.play('fault');
        if (!reduced) desk.animate?.([{filter:'brightness(.3)',transform:'scaleY(.01)'},{transform:'scaleY(1.02)',filter:'brightness(1.3)'},{transform:'none',filter:'none'}],{duration:240});
      }
    }else if(phase==='secret'&&!memory.crowned){
      if(last<19&&age>=19){music.play('');fx.play('cipher')}
      if(last<21.2&&age>=21.2){
        fx.play('prism');memory.violetKey=true;refreshKeys();
      }
      if(age>=24)film.style.opacity=String(Math.max(0,(24.4-age)/.4));
      if(age>=24.4)endSecret();
    }else if(phase==='peel'){
      // The motor and damaged contacts follow their own cues. Keep the
      // original rip and impact track intact, including its tail in the cabin.
      if(last<3.10&&age>=3.10)fx.play('servo');
      if(!music.playing()){
        if(last<1.6&&age>=1.6)fx.play('infect');
        if(last<3.5&&age>=3.5)score.play('eyes');
        if(last<5.34&&age>=5.34)fx.play('tear');
        if(last<7.72&&age>=7.72)fx.play('lunge');
      }
      if(age>=9.5)enterQuest();
    }
  }
  change('desktop');resize(screen.clientWidth,screen.clientHeight);
  screen.append(root);volume(sound);clock();focus(root);
  if(preview)enterQuest(preview);
  else if(shortcut==='breach')project('peel');
  else{
    score.play('start');
    if(shortcut==='anime'){memory.path=ANIME;open('folder')}
    else if(shortcut==='flower'){memory.path=WORD;open('folder')}
  }
  return {step,escape,setSound:volume,
    resetKeys(){reward.hidden=true;refreshKeys()},
    interactive:()=>phase==='desktop'||!!quest?.interactive(),
    spelling:()=>phase==='desktop'&&!versions&&app==='folder'&&!win.hidden&&menu.hidden,
    pause(){drag=null;quest?.pause();fx.play('keys')},
    destroy(){
    dead=true;releaseCut();scope.abort();game?.destroy();quest?.destroy();music.destroy();fx.destroy();score.destroy();frame=null;root.remove();
  }};
}
