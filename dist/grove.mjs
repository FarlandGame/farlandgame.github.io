// Violet, Chapter II · The Glasswood
import {makeInventory} from './quest-inventory.mjs?v=49';
import {beginVisit,resetCycle} from './grove-cycle.mjs';
import {entrance} from './grove-pass.mjs';
import {makeCourt} from './grove-court.mjs?v=50';
import {shadeView} from './grove-shade.mjs';
import {warmBridge} from './grove-bridge.mjs?v=50';
import {makeForest,lake,hut,light} from './grove-forest.mjs?v=50';
import {stone} from './grove-stone.mjs';
import {makeHero} from './grove-hero.mjs?v=45';
import {makeCabin} from './grove-cabin.mjs?v=16.0';
import {makeWater} from './grove-water.mjs?v=44';
import {makeSound} from './grove-sound.mjs';
import {makeNavigation} from './grove-path.mjs?v=42';
import {makeMaze,mazeWords,mazeCamera,heart,threshold,west} from './grove-maze.mjs?v=34';
const [bendX,bendY]=entrance,approach=[bendX+342,bendY+38];
const {sin,cos,atan2,min,max,exp,hypot,abs,floor,PI}=Math,TAU=PI*2;
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,u)=>a+(b-a)*u;
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const lines={
 fa:['فانوس‌ها رو تا کلبه دنبال کن','کامپیوتر رو پیدا کن','ورود به کلبه','روشن کردن کامپیوتر','خروج از کلبه','حرکت','دویدن','یا روی زمین بزن','برای حرکت لمس کن یا بکش','دنبال کردن نور','اتصال برقرار شد','ورود به سایت','بازگشت به کلبه','توقف','کامپیوتر رو باز کن'],
 en:['Follow the lanterns to the cabin','Find the computer','Enter the cabin','Power on','Leave the cabin','Move','Run','or click to walk','Tap or drag to move','Follow the light','Connection established','Enter site','Back to cabin','Stop','Use computer'],
 ru:['Иди за огнями к домику','Найди компьютер','Войти в домик','Включить компьютер','Выйти из домика','Идти','Бежать','или щёлкни на земле','Коснись или проведи для движения','Идти за огнями','Связь установлена','На сайт','В домик','Стоп','К компьютеру'],
 ja:['ランタンの光をたどって小屋へ','パソコンを探そう','小屋に入る','電源を入れる','外に出る','移動','走る','クリックで移動','タップまたはドラッグで移動','光をたどる','接続完了','サイトへ','小屋に戻る','止まる','パソコンを使う'],
 es:['Sigue las luces hasta la cabaña','Encuentra el ordenador','Entrar','Encender','Salir','Mover','Correr','o haz clic para andar','Toca o arrastra para andar','Seguir la luz','Conectado','Ir al sitio','Volver','Parar','Usar el ordenador'],
 ko:['등불을 따라 오두막으로 가세요','컴퓨터 찾기','들어가기','전원 켜기','나가기','이동','달리기','또는 클릭','탭하거나 드래그해 이동','빛 따라가기','연결됨','사이트로','돌아가기','정지','컴퓨터 사용'],
 zh:['沿着灯光找到小屋','找到电脑','进入小屋','开机','离开小屋','移动','奔跑','或点击地面','轻触或拖动移动','跟随灯光','连接成功','进入网站','返回小屋','停止','使用电脑']
};
// A trip out of this document also clears the return if the browser restores
// the cube screen from its back-forward cache, with no grove currently mounted.
globalThis.addEventListener?.('pageshow',e=>{if(e.persisted)resetCycle()});
export {violetOffer} from './grove-cycle.mjs';
export {keyChoice,makeReturnFilm} from './grove-return.mjs?v=50';
import {keyIcon} from './key-model.mjs?v=34';
export function* prepare(desktop=false,useViolet=false,previewCrown=false,options={}){
 const memory=beginVisit(useViolet,previewCrown);
 // The direct PC preview does not need any of the lake or forest textures.
 // The cabin photograph and the walk back out both work on demand.
 if(desktop)return {mount:options=>play({...options,desktop:true},{cabin:makeCabin(),memory})};
 const western=memory.crowned&&['crossing','bridge','chest','chest-locked','hunt','bridge-return','homecoming','afterfall'].includes(options.shortcut);
 if(western)warmBridge();
 const hero=makeHero(),cabin=makeCabin();yield;
 const water=makeWater();yield;
 const woods=makeForest(water,memory.crowned),nav=makeNavigation(woods);yield;
 const view={...options,spawn:western?approach:undefined};
 while(!woods.prepare(view))yield;
 if(!memory.crowned){cabin.warmOutside();yield;cabin.warmInside();yield}
 return {mount:options=>play(options,{hero,cabin,water,woods,nav,memory})}
}
function play({screen,lang,reduced,sound,context,onExit,onThemes,shortcut,desktop,announce,requestPaint},{hero,cabin,water,woods,nav,memory}){
 const ui=document.createElement('div'),secret=mazeWords(lang),labels=[...(lines[lang]||lines.en),...secret];
 ui.className='grove-ui';ui.dataset.room='woods';
 ui.innerHTML=`<div class="grove-mission"><button type="button" data-grove-guide>
 <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 33 20 20 37 7 20Z M2 20h6m24 0h6M20 0v6m0 28v6"/><path fill="currentColor" d="m20 11 5 9-5 9-5-9Z"/></svg>
 <span data-grove-goal></span></button></div>
 <span data-grove-key hidden role="img" aria-label="${secret[5]}" title="${secret[5]}">
  ${keyIcon('gold')}</span>
 <div class="grove-relic" role="status" hidden>${secret[6]}</div>
 <div class="grove-help"><span class="grove-keys"><kbd dir="ltr">W A S D</kbd> ${labels[5]} <i>·</i> <kbd dir="ltr">Shift</kbd> ${labels[6]} <i>·</i> ${labels[7]}</span><span class="grove-touch">${labels[8]}</span></div>
 <button type="button" data-grove-action aria-keyshortcuts="E" hidden><kbd>E</kbd><span data-grove-verb></span></button>
 <div class="grove-stick" hidden><i></i></div>
 <div class="grove-startup" hidden><i></i><span>Starting Windows</span>
  <button type="button" data-retry-pc hidden>Retry</button></div>`;
 screen.append(ui);
 const $=s=>ui.querySelector(s),verb=$('[data-grove-verb]'),action=$('[data-grove-action]'),guide=$('[data-grove-guide]'),goal=$('[data-grove-goal]'),startup=$('.grove-startup'),stick=$('.grove-stick'),thumb=$('.grove-stick i'),retry=$('[data-retry-pc]');
 const audio=makeSound(context),scope=new AbortController(),opts={signal:scope.signal};
 const p={x:0,y:0,angle:1.1,stride:0,speed:0,crowned:memory.crowned,swing:0},cam={x:-10,y:-21,k:1},keys=new Set();
 let age=0,t=0,wake=0,inside=false,computer=false,boot=0,used=false,intent='',busy=null,zoom=1;
 let walking=[],pointer=null,follow=false,lastStep=0,verbIndex=-1,moveTime=0,door=0,played=false,ambience=0;
 const navBar=screen.querySelector('.violet-nav');
 let station=null,computerModule=null;
 // The camera settles at the last bend. The exit is a screen edge, not a
 // proximity trigger. The same frame is used walking back into the forest.
 let crossing=null;
 function leftEdge(){return bendX-min(1180,width/(2*cam.k))-50}
 function cross(toBridge){
  reset();p.speed=0;
  crossing={toBridge,age:0,swapped:false};
  ui.inert=true;syncBag()
 }
 function edgeStep(dt){
  t+=dt;
  const q=crossing;
  q.age+=dt;
  const close=reduced?.1:.29,open=reduced?.13:.42;
  if(!q.swapped&&q.age>=close){
   q.swapped=true;
   // Hold the darkest point for exactly the scene change.
   q.age=close;
   if(q.toBridge)court.start('bridge',true);
   else court.leave();
   display()
  }
  q.shade=ease(q.swapped?1-(q.age-close)/open:q.age/close);
  ui.style.opacity=1-q.shade;
  if(q.age>=close+open){
   crossing=null;ui.style.removeProperty('opacity');ui.inert=false;reset();
   if(!q.toBridge)walking=[[bendX+10,bendY]];
   syncBag();display()
  }
 }
 // These scenes borrow a flower for their own visit only.
 if(shortcut==='castle')shortcut='citadel';
 if(shortcut==='verdict')shortcut='reckoning';
 if(['abyss','citadel','green-bloom','red-water','last-light','bridge-return'].includes(shortcut)){
  memory.safeOpened=memory.lilac=true
 }
 if(['chest-locked','homecoming','reckoning'].includes(shortcut)){
  memory.greenKey=false;memory.lockedChest=shortcut!=='chest-locked'
 }
 if(memory.crowned&&!hero)hero=makeHero();
 function endVisit(reason){if(memory.crowned)resetCycle();onThemes(reason)}
 function wakeHere(restart){
  moveTime=lastStep=p.stride=p.speed=0;zoom=1;
  if(restart){age=wake=0;played=false;used=false;door=0;inventory.refresh()}
  if(!restart){
   p.x=bendX;p.y=bendY;p.angle=PI*.5;
   camera(0,width,height,true);
   p.x=leftEdge()+60;moveTime=3
  }
  camera(0,width,height,true);display()
 }
 const court=memory.crowned?makeCourt({ui,p,lang,reduced,reset,audio,opts,hero,memory,announce,onWake:wakeHere,onBack:()=>cross(false),onThemes:endVisit,onGuide:guideWalk,onLeap:leap,onWarm:warmComputer}):null;
 if(court)ui.classList.add('crowned');

 const canFindGold=()=>!memory.crowned&&!memory.goldenKey;
 const crest=$('[data-grove-key]'),message=$('.grove-relic');
 let maze=null,lost=false,atlas=false,picking=0,notice=0;
 // Discard the two legacy saves. Keys now live only in this playthrough.
 try{
  localStorage.removeItem('farland-golden-key-v1');
  localStorage.removeItem('farland-violet-key-v1')
 }catch{}
 const inventory=makeInventory({screen,lang,memory,onChange(open){
   if(scope.signal.aborted)return;
   if(!open)return requestPaint?.();
   reset();p.speed=0;
   if(station)station.pause();
   else if(sound)audio.cue('ready')
 }});
 // History navigation can restore an entire page without mounting a new game.
 window.addEventListener('pageshow',e=>{
   if(!e.persisted)return;
   if(memory.crowned){onThemes();return}
   if(!(memory.goldenKey||memory.violetKey||memory.greenKey))return;
   memory.goldenKey=memory.violetKey=memory.greenKey=false;
   notice=picking=0;message.hidden=true;
   station?.resetKeys();inventory.refresh();display()
 },opts);
 const bagReady=()=>!crossing&&(computer?!!station?.interactive():wake>=1&&!busy&&!picking&&!atlas&&(!court?.scene||court.canInspect));
 let bagVisible=false;
 function syncBag(){
   const value=bagReady();
   if(value!==bagVisible){bagVisible=value;inventory.available(value)}
 }
 // Keep the keyboard in Explorer while the player is spelling a path.
 window.addEventListener('keydown',e=>{
   if(inventory.opened){
     if(e.code==='KeyF'||e.key==='Escape'){
       e.preventDefault();if(!e.repeat)inventory.toggle()
     }
     if(e.key!=='Tab')e.stopImmediatePropagation?.();
     return
   }
   if(e.code!=='KeyF'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
   if(!bagReady()||station?.spelling()||e.target?.closest?.('input,textarea,[contenteditable=true]'))return;
   e.preventDefault();e.stopImmediatePropagation?.();syncBag();inventory.toggle()
 },{...opts,capture:true});
 function changeMaze(inward){
  reset();p.speed=0;atlas=false;
  busy={age:0,to:inward?'maze':'clearing',swapped:false};
  audio.cue(inward?'door':'leave');display()
 }
 function map(toggle){
  reset();atlas=toggle;p.speed=0;
  display()
 }
 function escapeMaze(){
  if(!lost)return false;
  if(!busy&&!picking){if(atlas)map(false);else changeMaze(false)}
  return true
 }
 // Fetch the computer only once we have reached the forest. The walk can
 // start immediately, and a failed fetch leaves the cabin available.
 function warmComputer(){
  if(computerModule)return;
  retry.hidden=true;
  computerModule=import('./desktop.mjs?v=50').catch(err=>{
   if(!scope.signal.aborted){console.error('Cabin computer',err);retry.hidden=false;computerModule=null}
   return null
  })
 }
 function leap(){
  // Cross the threshold without displaying the cabin or a boot screen.
  reset();shortcut='abyss';computer=true;boot=Infinity;
  ui.dataset.room='terminal';court.setActive(false);action.hidden=true;
  warmComputer();connect()
 }
 function connect(){
  warmComputer();boot=Infinity;
  computerModule.then(module=>{
   if(!computer||station||scope.signal.aborted)return;
   if(!module){startup.hidden=false;return}
   station=module.makeDesktop({screen,sound,reduced,context,onExit:()=>{if(memory.crowned)resetCycle();onExit()},onThemes:endVisit,shortcut,back,memory,cabin,lang,inventory,
    mute:()=>screen.querySelector('[data-violet-mute]').click()});
   shortcut=null;startup.hidden=true;used=true;ui.inert=true;navBar.hidden=true;audio.enable(false)
  }).catch(err=>{
   console.error('Cabin computer',err);retry.hidden=false;startup.hidden=false;computerModule=null
  })
 }
 retry.addEventListener('click',connect,opts);
 if(!court||desktop)warmComputer();
 let width=screen.clientWidth,height=screen.clientHeight;
 const distance=(x,y)=>hypot(p.x-x,p.y-y);
 function nearby(){
  if(lost)return distance(...heart)<84?17:distance(...threshold)<71?16:0;
  if(!inside&&canFindGold()&&distance(...west)<214)return 15;
  if(!inside)return abs(p.x-440)<103&&p.y< -1640?2:0;
  if(distance(125,-73)<137)return used?14:3;
  if(abs(p.x)<95&&p.y>135)return 4;
  return 0
 }
 function cancel(){
  walking=[];intent='';follow=false;pointer=null;stick.hidden=true
 }
 function reset(){cancel();keys.clear();court?.stop()}
 function warp(where){
  inside=where==='cabin';lost=where==='maze';atlas=false;zoom=1;
  ui.dataset.room=where==='clearing'?'woods':where;
  if(lost||where==='clearing'){
   if(lost)maze??=makeMaze();
   [p.x,p.y]=lost?threshold:[west[0]+263,0];
   p.speed=door=0;p.angle=PI/2;
   if(lost)maze.remember(p);
   if(memory.goldenKey){notice=4;message.hidden=false;maze=null}
   camera(0,width,height,true);return
  }
  if(!inside&&!woods){
   water=makeWater();woods=makeForest(water,memory.crowned);nav=makeNavigation(woods)
  }
  p.x=inside?0:440;p.y=inside?103:-1622;p.angle=inside?PI:0;p.speed=0;
  door=inside?0:1;camera(1,width,height,true)
 }
 function interact(){
  if(crossing||busy||computer||wake<1||picking)return;
  if(court?.scene){court.interact();syncBag();display();return}
  if(atlas){changeMaze(false);return}
  const n=nearby();if(!n)return;
  reset();p.speed=0;
  if(n===15||n===16){changeMaze(n===15);return}
  if(n===17&&canFindGold()){
   picking=.001;memory.goldenKey=true;p.angle=PI;
   audio.cue('ready');display();return
  }
  if(n===2||n===4){
   busy={age:0,to:n===2?'cabin':'woods',swapped:false};audio.cue(n===2?'door':'leave');
   p.angle=n===2?PI:0
  }else{
   if(memory.lockedChest&&!shortcut)shortcut='fire';
   p.angle=PI;computer=true;boot=0;audio.cue('boot');ui.dataset.room='terminal';
   startup.hidden=false;warmComputer();
  }
  display()
 }
 function back(){
  if(!computer)return;
  if(!hero)hero=makeHero();
  if(!nav)nav=makeNavigation({obstacles:[]});
  reset();station?.destroy();station=null;startup.hidden=true;
  ui.inert=false;navBar.hidden=false;computer=false;audio.enable(sound);ui.dataset.room='cabin';display();action.focus({preventScroll:true})
 }
 function guideRoute(){
  if(court?.west)return woods.westPath;
  if(court&&p.x<320&&p.y< -1030)return woods.home;
  return woods
 }
 function guideWalk(){
  if(crossing||busy||computer||wake<1||court?.scene)return;
  if(lost){if(!picking)map(!atlas);return}
  if(follow){cancel();display();return}
  const n=nearby();
  if(n&&![4,15].includes(n)&&!(n===2&&court?.west)){interact();return}
  reset();follow=true;
  if(inside)walking=nav.walk(p.x,p.y,125,-65,true);
  else{
   const {trail,nearest}=guideRoute();
   const [d,n]=nearest(p.x,p.y),next=min(trail.length-1,Math.ceil(n+(d<60?.24:0)));
   if(!court?.west||p.x>bendX||abs(p.y-bendY)>=96){
    walking=nav.walk(p.x,p.y,...trail[next],false);
    walking.push(...trail.slice(next+1))
   }
   if(court?.west)walking.push([bendX-1290,bendY])
  }
  display()
 }
 function display(){
  court?.setActive(wake>=1&&!inside&&!lost&&!busy&&!computer);
  if(court?.scene){
   const prompt=court.prompt;
   if(verb.textContent!==prompt)verb.textContent=prompt;
   if(action.hidden!==!prompt)action.hidden=!prompt;
   if(ui.dataset.visible!=='yes')ui.dataset.visible='yes';
   verbIndex=-1;return
  }
  const n=busy||computer||wake<1||picking?0:atlas?16:nearby();
  if(verbIndex!==n){
   verbIndex=n;action.hidden=!n;if(n)verb.textContent=labels[n]
  }
  const label=court?.west&&!inside&&!follow?court.guide:labels[lost?(atlas?19:18):follow?13:inside?1:0];
  if(goal.textContent!==label){
   goal.textContent=label;guide.title=labels[lost?(atlas?19:22):follow?13:9];guide.setAttribute('aria-label',lost&&!atlas?label+' · '+secret[7]:label);
   if(lost)guide.setAttribute('aria-expanded',String(atlas));else guide.removeAttribute('aria-expanded')
  }
  const focus=n?'action':moveTime>2||lost||notice?'moving':'help',visible=wake>=1&&!computer&&!busy&&!picking?'yes':'no';
  const reveal=memory.goldenKey&&!lost&&visible==='yes';
  if(crest.hidden!==!reveal)crest.hidden=!reveal;
  if(ui.dataset.focus!==focus)ui.dataset.focus=focus;
  if(ui.dataset.visible!==visible)ui.dataset.visible=visible
 }
 function destination(a,b){
  cancel();
  if(lost){
   if(atlas){map(false);return}
   if(hypot(a-heart[0],b-heart[1]+48)<66){[a,b]=heart;intent='key'}
   walking=maze.walk(p.x,p.y,a,b);
   if(!walking.length)intent='';
   return
  }
  if(!inside&&court&&a<bendX&&abs(b-bendY)<145){
   a=a<leftEdge()+110?bendX-1290:a;b=bendY
  }
  // A tap on the engraving approaches its readable side, even from behind.
  if(!inside&&!court&&stone.hit(a,b))[a,b]=stone.front;
  if(!inside&&canFindGold()&&hypot(a-west[0],b-west[1]+45)<111){[a,b]=west;intent='maze'}
  if(!inside&&abs(a-hut[0])<260&&b>hut[1]-389&&b<hut[1]+36){a=440;b=-1747;intent='enter'}
  if(inside&&a>0&&a<246&&b< -98&&b> -287){a=125;b=-65;intent='pc'}
  if(inside&&abs(a)<103&&b>150){a=0;b=171;intent='exit'}
  if(!inside&&woods.depth(a,b)>=0&&!reduced)water.ripple(a-lake[0],b-lake[1],false);
  walking=nav.walk(p.x,p.y,clamp(a,woods?.minX??-1900,woods?.maxX??1540),clamp(b,-2100,680),inside)
 }
 const moves=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 window.addEventListener('keydown',e=>{
  if(crossing||inventory.opened||computer||court?.cinematic||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(court&&!inside&&wake>=1&&!busy&&(k==='KeyJ'||k==='Space'&&!e.target?.closest?.('button:focus-visible:not(.sun-slash)'))){
   e.preventDefault();if(!e.repeat){if(!court.scene)cancel();court.hold(true)}return
  }
  if(k==='KeyE'||((k==='Enter'||k==='Space')&&!e.target?.closest?.('button'))){
   e.preventDefault();if(!e.repeat)interact();return
  }
  if(busy||picking)return;
  if(lost&&k==='KeyM'){e.preventDefault();if(!e.repeat)map(!atlas);return}
  if(atlas&&moves.includes(k))map(false);
  if(moves.includes(k)||k==='ShiftLeft'||k==='ShiftRight'){
   e.preventDefault();if(moves.includes(k)){
    cancel();
    if(court&&!inside&&e.target?.closest?.('button'))screen.closest('#farland-opening-v4')?.focus({preventScroll:true})
   }
   keys.add(k)
  }
 },opts);
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space'||e.code==='KeyJ')court?.hold(false)},opts);
 window.addEventListener('blur',reset,opts);document.addEventListener('visibilitychange',reset,opts);
 ui.addEventListener('pointerdown',e=>{
  if(crossing||court?.cinematic||court?.scene==='ruin'||e.target.closest?.('button')||e.button>0||busy||picking||computer||wake<1||pointer)return;
  e.preventDefault();if(atlas){map(false);return}cancel();ui.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,drag:false};
  stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px'
 },opts);
 ui.addEventListener('pointermove',e=>{
  if(pointer?.id!==e.pointerId)return;
  const q=pointer,x=e.clientX-q.x,y=e.clientY-q.y,m=hypot(x,y);
  if(!q.drag&&m<9)return;
  q.drag=true;stick.hidden=false;q.dx=x/max(39,m);q.dy=y/max(39,m);
  thumb.style.transform='translate('+q.dx*29+'px,'+q.dy*29+'px)'
 },opts);
 ui.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return;
  const tap=!pointer.drag;stick.hidden=true;pointer=null;
  if(tap&&!court?.scene)destination(cam.x+(e.clientX-width/2)/cam.k,cam.y+(e.clientY-height/2)/cam.k)
 },opts);
 for(const event of ['pointercancel','lostpointercapture'])ui.addEventListener(event,e=>{if(pointer?.id===e.pointerId)cancel()},opts);
 ui.addEventListener('wheel',e=>{
  if(crossing||court?.scene||computer||busy||wake<1||atlas||picking)return;e.preventDefault();
  zoom=clamp(zoom*exp(-clamp(e.deltaY,-220,220)*.001),.77,2.2)
 },{...opts,passive:false});
 action.addEventListener('click',interact,opts);guide.addEventListener('click',guideWalk,opts);

 const down=(a,b)=>Number(keys.has(a)||keys.has(b));
 function move(dt){
  let dx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),dy=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const wet=!inside&&!lost&&woods.depth(p.x,p.y)>=0,navField=lost?maze:nav;
  let run=down('ShiftLeft','ShiftRight')?1.62:1,amount=1,limit=1e5;
  if(pointer?.drag){dx=pointer.dx;dy=pointer.dy;amount=min(1,hypot(dx,dy)*1.65);if(hypot(dx,dy)>.95)run=1.35}
  if(walking.length){
   const [a,b]=walking[0];dx=a-p.x;dy=(b-p.y)/.85;limit=hypot(dx,dy)
  }
  const westEnd=court&&!inside&&!lost&&p.x<bendX&&abs(p.y-bendY)<96;
  const pace=westEnd?min(354,max(218,width/(5*cam.k))):196;
  const len=hypot(dx,dy),s=min(limit,pace*dt*run*amount*(inside?.78:wet?.7:1));
  let moved=0;
  if(len>.025&&s>0){
   p.angle+=atan2(sin(atan2(dx,dy)-p.angle),cos(atan2(dx,dy)-p.angle))*min(1,dt*17);
   const n=Math.ceil(s/5),mx=dx/len*s/n,my=dy/len*s*.85/n;
   for(let j=0;j<n;j++){
    const x=p.x,y=p.y;
    if(navField.pass(x+mx,y+my,inside)){p.x+=mx;p.y+=my}
    else if(navField.pass(x+mx,y,inside))p.x+=mx;
    else if(navField.pass(x,y+my,inside))p.y+=my;
    if(court&&!inside&&p.x<bendX){
     // Do not let a detour behind the tree line carry the player out of shot.
     if(x>=bendX&&abs(p.y-bendY)>87)p.x=bendX;
     else p.y=clamp(p.y,bendY-87,bendY+87)
    }
    moved+=hypot(p.x-x,(p.y-y)/.85)
   }
  }
  if(walking.length){
   if(distance(...walking[0])<2.5)walking.shift();
   else if(moved<.02&&dt>.001)cancel();
   if(!walking.length){
    follow=false;
    if(intent){const target=intent;intent='';if(nearby()&&(target!=='exit'||nearby()===4))interact()}
   }
  }
  if(moved>.01){
   if(lost)maze.remember(p);
   if(court&&!inside&&!busy&&!lost){
    if(p.x<entrance[0]+1100&&p.y< -870)warmBridge();
    if(p.x<=leftEdge()&&abs(p.y-bendY)<96){
     if(memory.lockedChest){p.x=leftEdge()+2;cancel()}
     else{cross(true);return}
    }
    if(p.y< -691&&p.x> -550&&!computerModule)warmComputer()
   }
   if(!lost&&!inside&&!busy&&canFindGold()&&!follow&&distance(...west)<57){changeMaze(true);return}
   p.stride+=moved*.084;moveTime+=dt;
   if(p.stride-lastStep>PI){
    lastStep=p.stride;audio.cue(inside?'wood':wet?'splash':'step');
    if(wet&&!reduced)water.ripple(p.x-lake[0],p.y-lake[1],true)
   }
  }
  p.speed=lerp(p.speed,moved>.01?min(1,.76*run*amount):0,min(1,dt*15));if(p.speed<.001)p.speed=0
 }
 function camera(dt,w,h,snap=false){
  width=w;height=h;const start=ease((age-1.22)/3.35),portrait=w<h;
  // The first wide shot contains the entire moon and the shore, even in portrait.
  const shore=ease(1-distance(0,0)/430),normal=max(w/1800,h/940,min(w/1120,h/750));
  const base=clamp(lerp(normal,h/965,shore),max(w/2200,.42),2.6);
  let k=base*zoom,x=p.x+clamp(295-w/(2*k),0,w/(4*k))*shore,y=p.y-min(215,h/k*.218);
  if(lost){
   k=min(w/630,h/506)*clamp(zoom,.8,1.52);
   k=max(k,min(w/1400,h/950));
   [x,y]=mazeCamera(p,w/k,h/k)
  }else if(inside){
   k=(portrait?min(h/780,w/355):min(h/752,w/943))*clamp(zoom,.9,1.55);
   x=clamp(p.x*.75+(portrait?42:0),-max(0,440-w/(2*k)),max(0,440-w/(2*k)));
   y=-80+clamp((p.y+70)*.43,-max(0,328-h/(2*k)),max(0,328-h/(2*k)))
  }else if(!reduced){
   k=lerp(memory.crowned?min(w/418,h/288):min(w/228,h/165),k,start);x=lerp(-10,x,start);y=lerp(-19-wake*26,p.y-min(215,h/k*.218),start)
  }
  if(!inside&&!lost&&p.y< -1480)y=min(y,p.y-min(135,h/k*.21));
  if(court&&!inside&&!lost){
   const edge=ease((bendX+540-p.x)/540)*ease((300-abs(p.y-bendY))/210);
   // Tighten the field of view progressively through the final tunnel.
   k=lerp(k,clamp(k*1.14,max(w/1520,h/762),max(w/1520,h/762,w/375)),edge);
   x=max(bendX,x);y=lerp(y,bendY-59,edge)
  }
  const follow=snap||reduced?1:1-exp(-dt*7.6);
  cam.k=lerp(cam.k,k,follow);cam.x=lerp(cam.x,x,follow);cam.y=lerp(cam.y,y,follow);
  if(!inside&&!lost)cam.y=max(cam.y,p.y-.316*h/cam.k);
  if(court&&!inside&&!lost&&!court.scene&&!crossing&&p.x<bendX&&p.x<leftEdge()){
   p.x=leftEdge()+min(100,w/(4*cam.k))
  }
 }
 // If the browser emulates accelerated canvas, compositing many textures
 // can be much more expensive than a single software surface. Keep the
 // high-resolution path on fast devices, render the same art at a fixed
 // pixel budget on slower ones. All UI remains at native resolution.
 let fastCanvas,fastContext,slow=0,pixelLimit=770000;
 // Keep the current journey even if the browser discards its drawing surface.
 // Switch at the next paint, so no unpainted overlay covers the previous frame.
 let recover=false;
 // Reuse the previous view for a short dissolve at the trail / ravine cut.
 let previous=null,shown=null,blend=0;
 function switchView(c){
  const room=court?.scene||'forest';
  if(!crossing&&!reduced&&shown&&room!==shown&&room!=='ruin'&&!c.isContextLost?.()){
   const sheet=document.createElement('canvas'),k=min(1,850/c.canvas.width,580/c.canvas.height);
   sheet.width=Math.ceil(c.canvas.width*k);sheet.height=Math.ceil(c.canvas.height*k);
   const copy=sheet.getContext('2d',{willReadFrequently:true});
   if(copy){copy.drawImage(c.canvas,0,0,sheet.width,sheet.height);previous=sheet;blend=.36}
  }
  shown=room
 }
 function dissolve(c,w,h){
  if(crossing){
   c.save();c.globalAlpha=crossing.shade??0;c.fillStyle='#010106';c.fillRect(0,0,w,h);c.restore();return
  }
  if(!previous)return;
  c.save();c.globalAlpha=ease(blend/.36);
  c.drawImage(previous,0,0,w,h);c.restore()
 }
 // A paused inventory keeps the last frame. A lost surface still needs a
 // repaint even when the player doesn't close the bag or resize the window.
 function watchSurface(layer){
  if(!layer)return;
  layer.addEventListener('contextlost',()=>{recover=true;requestPaint?.()},opts);
  layer.addEventListener('contextrestored',()=>requestPaint?.(),opts)
 }
 watchSurface(screen.querySelector('.violet-canvas'));
 function softwareSurface(){
  const layer=document.createElement('canvas');
  const ctx=layer.getContext('2d',{alpha:false,willReadFrequently:true});
  if(!ctx)return;
  layer.className='violet-canvas';layer.setAttribute('aria-hidden','true');
  watchSurface(layer);screen.append(layer);fastCanvas=layer;fastContext=ctx;slow=0
 }
 function step(dt,w,h){
  if(inventory.opened)return;
  if(previous&&(blend-=dt)<=0)previous=null;
  syncBag();
  if(station){station.step(dt,w,h);syncBag();return}
  if(!computer&&dt>0){
   slow=dt>.058?slow+1:max(0,slow-1);
   if(fastContext&&slow>=12)pixelLimit=480000
  }
  // Preserve the elapsed walk and wake time while keeping collision substeps small.
  const count=max(1,Math.ceil(dt/.10001));
  for(let i=0;i<count;i++)advance(dt/count,w,h)
 }
 function advance(dt,w,h){
  if(crossing){edgeStep(dt);return}
  if(court?.scene){
   t+=dt;
   const x=pointer?.drag?pointer.dx:down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
   const y=pointer?.drag?pointer.dy:down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
   court.step(dt,x,y);syncBag();
   if(court.falling)woods.primeHome(w,h);
   audio.update(t,true,0,0);display();return
  }
  age+=dt;t+=dt;maze?.tick(dt);const was=wake;
  wake=reduced?1:ease((age-.76)/2.73);
  if(was<1){p.angle=1.1*(1-ease((wake-.54)/.46));if(wake===1)display()}
  if(!played&&age>.51){played=true;audio.cue('wake')}
  if(notice>0){notice=max(0,notice-dt);if(!notice)message.hidden=true}
  if(picking){
   picking+=dt;
   if(picking>2.2){picking=0;changeMaze(false)}
  }else if(busy){
   busy.age+=dt;
   if(!busy.swapped&&busy.age>.47){busy.swapped=true;warp(busy.to)}
   if(busy.age>.95)busy=null
  }else if(computer){
   const previous=boot;boot+=dt;
   if(previous<1.32&&boot>=1.32&&retry.hidden)connect()
  }else if(wake===1&&!atlas&&!court?.scene){
   move(dt);
   if(!inside&&!busy)court?.update(dt)
  }
  camera(dt,w,h);
  const near=inside?distance(125,-60):distance(440,-1750);
  door=lerp(door,busy&&!inside?1:0,min(1,dt*9));
  audio.update(t,inside||lost,inside||lost?0:clamp(1.28-hypot((p.x-lake[0])/710,(p.y-lake[1])/365)*.93),clamp(1-near/440));
  display()
 }
 function drawPlayer(c,clock){
  const d=inside||lost?-1:woods.depth(p.x,p.y),wet=d>=0;
  // The reflected, submerged and visible silhouettes all meet at y=0.
  const deep=wet?ease((d-.54)/.46):0;
  const sink=wet?6+min(28,d*54)+deep*(reduced?3:3+1.5*sin(clock*2.8)):0;
  c.save();c.translate(p.x,p.y);
  if(wet){
   c.save();c.beginPath();c.rect(-110,0,220,115);c.clip();
   c.scale(1,-.59);c.translate(0,sink);c.globalAlpha=.27;
   hero(c,clock,p.angle,p.stride,p.speed,wake,p);c.restore()
  }else{
   light(c,0,-2,lerp(98,55,wake),'#020316f5',.34);
   c.fillStyle='#07041ace';c.beginPath();c.ellipse(-7*(1-wake),-1,lerp(59,22,wake),8,0,0,TAU);c.fill()
  }
  const glow=93+5*sin(clock*2.7);
  light(c,0,-42*wake,glow,inside?'#ad50fc57':'#9b48ff71');
  c.save();if(wet){c.beginPath();c.rect(-110,-161,220,162);c.clip()}
  c.translate(0,sink);hero(c,clock,p.angle,p.stride,p.speed,wake,p);c.restore();
  if(wet){
   const swell=reduced?0:sin(clock*4);
   c.lineWidth=1.1;c.beginPath();c.ellipse(0,-1,24+swell,6,0,0,PI);
   c.strokeStyle='#d6dcff99';c.stroke();
   if(deep>0){
    c.save();c.globalAlpha=deep;c.lineWidth=1.4;
    for(let i=0;i<2;i++){
     c.strokeStyle=i?'#f8edc578':'#302641a1';
     c.beginPath();c.ellipse(0,i,27+swell+i*4,6+i*2,0,.18,PI-.18);c.stroke()
    }
    c.restore()
   }
  }
  if(!reduced){
   c.font='bold 9px monospace';c.fillStyle='#e7c3ff';
   for(let i=0;i<24;i++){
    const u=(i*.137+clock*.46)%1,r=i*13.42+u,a=24+15*sin(i),x=cos(r)*a,y=sin(r)*8;
    c.globalAlpha=.95*sin(PI*u);
    c.fillText(i%2?'1':'0',x-p.speed*48*sin(p.angle)*u,y-u*55-p.speed*31*cos(p.angle)*u)
   }
  }
  c.restore()
 }
 function target(c,x,y,phase,color){
  c.save();c.translate(x,y+sin(phase*3)*4);light(c,0,0,32,color+'75');
  c.scale(.75,1);c.rotate(PI/4);c.lineWidth=1.65;c.strokeStyle=color;c.strokeRect(-10,-10,20,20);
  c.fillStyle=color;c.fillRect(-5,-5,10,10);c.restore()
 }
 function trace(c,clock){
  if(inside){
   if(!computer){target(c,125,-297,clock,'#bcfff2');if(p.y>40)target(c,0,186,clock,'#dbbdff')}
   return
  }
  const {nearest,point}=guideRoute();
  if(court?.west&&p.x<bendX+245)return;
  const [d,pos]=nearest(p.x,p.y);
  if(!court?.west&&distance(440,-1750)<min(435,height/(2*cam.k))){target(c,440,-1929,clock,'#ffda99');return}
  const end=point(pos+min(1.5,.85+d/230));
  c.save();c.fillStyle='#fff8be';c.font='bold 10px monospace';
  for(let i=0;i<26;i++){
   const u=(i/26+clock*.29)%1,k=u*PI;
   const [x,y]=d>148?[lerp(p.x,end[0],u),lerp(p.y,end[1],u)]:point(pos+1.55*u);
   const xx=x+sin(18*u+clock*2+i)*13,yy=y-24+9*sin(i*23+clock*3)-17*sin(k);
   c.globalAlpha=sin(k)*.88;
   light(c,xx,yy,13,court?.west?'#41ffd6bf':'#ffb551bf');c.fillText(i%3?'·':'*',xx-2.9,yy+3)
  }
  const u=.45+.32*(.5+.5*sin(clock*1.6)),[a,b]=d>148?[lerp(p.x,end[0],u),lerp(p.y,end[1],u)]:point(pos+u);
  c.globalAlpha=.9;const y=b-47+8*cos(clock*3.4);
  light(c,a,y,42,court?.west?'#28ffc388':'#ff9f354e');light(c,a,y,16,court?.west?'#6bffdee8':'#ffcf6ae8');
  c.fillStyle='#fff9c2';c.beginPath();c.arc(a,y,3.25,0,TAU);c.fill();
  c.restore()
 }
 function weather(c,w,h,clock){
  // Layered rain follows the camera at different depths. Tiny rings strike the ground.
  if(!inside&&!lost&&!reduced){
   const drops=min(fastContext?130:340,84+floor(w*h/4800));
   c.save();
   const mod=(n,v)=>(n%v+v)%v;
   for(let j=0;j<3;j++){
    c.strokeStyle=['#a1c6ff33','#b1cfff46','#d4e3fa4b'][j];c.lineWidth=.65+j*.21;c.beginPath();
    const speed=500+225*j;
    for(let i=j;i<drops;i+=3){
     const x=mod(i*997.021-cam.x*cam.k-clock*speed*.21,w+40)-20;
     const y=mod(i*i*10.91-cam.y*cam.k+clock*speed,h+40)-20;
     c.moveTo(x,y);c.lineTo(x-1.7-j*1.5,y+7+j*6)
    }
    c.stroke()
   }
   c.restore()
  }
  shadeView(c,w,h)
 }
 function draw(c,w,h){
  if(computer)return;
  if(width!==w||height!==h)camera(0,w,h,true)
  if(fastContext?.isContextLost?.()){
   fastCanvas.remove();fastCanvas=fastContext=null;recover=true
  }
  if(!fastContext&&(recover||slow>=4||c.isContextLost?.()||
     memory.crowned&&c.getContextAttributes?.().willReadFrequently===false))softwareSurface();
  if(fastContext){
   const scale=min(window.devicePixelRatio||1,Math.sqrt(pixelLimit/(w*h)));
   const cols=Math.ceil(w*scale),rows=Math.ceil(h*scale);
   if(fastCanvas.width!==cols||fastCanvas.height!==rows){
    fastCanvas.width=cols;fastCanvas.height=rows
   }
   c=fastContext
  }
  // A restored 2D context starts at identity, even without a CSS resize.
  // Clear the complete bitmap and derive both axes from its real dimensions.
  const cols=c.canvas.width,rows=c.canvas.height;
  if(!cols||!rows||w<=0||h<=0)return;
  if(court)switchView(c);
  c.setTransform(1,0,0,1,0,0);
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  c.fillStyle='#080911';c.fillRect(0,0,cols,rows);
  c.setTransform(cols/w,0,0,rows/h,0,0);
  const clock=reduced?0:t;
  c.save();c.beginPath();c.direction='ltr';
  if(court?.scene){court.draw(c,w,h);c.restore();dissolve(c,w,h);return}
  c.save();c.translate(w/2,h/2);c.scale(cam.k,cam.k);c.translate(-cam.x,-cam.y);
  const X=w/(2*cam.k),Y=h/(2*cam.k);
  const view={left:cam.x-X,right:cam.x+X,top:cam.y-Y,bottom:cam.y+Y};
  if(lost){
   if(!atlas)maze.draw(c,clock,view,p,()=>drawPlayer(c,clock),reduced?0:ease(picking/1.53))
  }else if(inside){
   light(c,0,-86,730,'#42284191',.76);cabin.inside(c,clock,used||computer);drawPlayer(c,clock)
  }else{
   woods.draw(c,clock,view,p,()=>drawPlayer(c,clock),cabin,door,!canFindGold());
   if(!reduced&&age<4.25){
    const diss=ease((age-1)/3.25);c.save();c.font='bold 8px monospace';c.fillStyle='#edc7ff';
    for(let i=0;i<89;i++){
     const a=i*.933,r=75+36*cos(i*2.43),k=(age*.54+i*.782)%1;
     c.globalAlpha=sin(k*PI)*(.66-diss*.66)*(abs(cos(a+age*.18))<.5?.48:1);
     c.fillText(i%2?'1':'0',cos(a+age*.18)*r,sin(a+age*.18)*r*.47-13-k*47)
    }
    c.restore()
   }
  }
  if(wake===1&&!lost)trace(c,clock);
  if(walking.length&&!follow&&!intent){
   const [x,y]=walking[walking.length-1];
   c.lineWidth=1.35;c.strokeStyle='#f1d8ff';c.beginPath();c.ellipse(x,y,18+3*sin(clock*6),7,0,0,TAU);c.stroke();
   light(c,x,y,25,'#bc8bff9c',.52)
  }
  c.restore();weather(c,w,h,clock);
  if(lost&&atlas)maze.map(c,w,h,p);
  const shade=busy?ease(min(busy.age,.95-busy.age)/.43):reduced?0:memory.crowned?.18*(1-ease(age/.42)):1-ease(age/.84);
  if(shade>0){c.globalAlpha=shade;c.fillStyle='#02020a';c.fillRect(0,0,w,h)}
  c.restore();dissolve(c,w,h)
 }
 audio.enable(sound);
 const unlock=()=>{if(sound){context();if(!station)audio.enable(true)}};
 window.addEventListener('pointerdown',unlock,{...opts,once:true});
 window.addEventListener('pointerup',unlock,{...opts,once:true});
 window.addEventListener('keydown',unlock,{...opts,once:true});
 camera(0,width,height,true);display();
 if(court&&['crossing','bridge','chest','chest-locked','hunt','ruin','homecoming','rockfall','afterfall','bridge-return','red-water','last-light'].includes(shortcut)){
  age=5;wake=1;played=true;[p.x,p.y]=approach;p.angle=-PI/2;
  const beside=['chest','chest-locked','bridge-return'].includes(shortcut);
  if(shortcut==='afterfall')memory.bridgeFalls=2;
  if(shortcut==='homecoming')court.leave();
  else if(shortcut!=='crossing')court.start(beside||shortcut==='hunt'||shortcut==='afterfall'?'bridge':shortcut,false,beside);
  camera(0,width,height,true);display();shortcut=null
 }else if(shortcut==='maze'&&canFindGold()){
  shortcut=null;age=5;wake=1;played=true;warp('maze');display()
 }else if(shortcut==='pond'||shortcut==='stone'){
  [p.x,p.y]=shortcut==='stone'?stone.front:[lake[0],lake[1]+60];
  shortcut=null;age=5;wake=1;played=true;p.angle=PI;
  camera(0,width,height,true);display()
 }else if(desktop){warp('cabin');p.x=125;p.y=-65;age=5;wake=1;played=true;interact()}
 return {draw,step,get paused(){return inventory.opened},
  handleEscape(){if(court?.scene)return true;if(inventory.opened){inventory.toggle();return true}if(!computer)return escapeMaze();if(station)station.escape();else back();return true},
  setSound(value){sound=value;if(station)station.setSound(value);else audio.enable(value)},
  destroy(){scope.abort();inventory.destroy();station?.destroy();audio.destroy();fastCanvas?.remove();ui.remove()}
 }
}
