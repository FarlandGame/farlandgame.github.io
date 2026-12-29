// Keep the forest and the rope crossing in the same crowned visit.
import {makeBridge} from './grove-bridge.mjs?v=49';
import {drawRuin} from './grove-ruin.mjs';
const words={
 fa:['مسیر چپ جنگل رو تا پل دنبال کن','ضربه با شمشیر','کلبه','مسیر پل'],
 en:['Take the left trail to the bridge','Strike','Cabin','Forest trail'],
 es:['Sigue el sendero de la izquierda hasta el puente','Atacar','Cabaña','Camino al puente'],
 ru:['Иди по левой тропе к мосту','Ударить','Домик','Тропа к мосту'],
 ja:['左の森の小道を橋まで進もう','斬る','小屋','橋への道'],
 ko:['왼쪽 숲길을 따라 다리까지 가세요','공격','오두막','다리로 가는 길'],
 zh:['沿左侧林间小路走到吊桥','挥剑','小屋','通往吊桥的小路']
};
const blade='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 56 24 40" stroke="#f4b24e" stroke-width="6"/><path d="M19 38 49 8 59 5 56 16 26 46Z" fill="#fcb633" stroke="#ffefa6" stroke-width="2"/><path d="M23 41 58 6 49 9 19 38Z" fill="#fffdd5"/><path d="M11 30 16 30 34 48 34 53M7 51 13 57" fill="none" stroke="#ffdc77" stroke-width="4"/><path fill="#c471ff" stroke="#fff4dd" stroke-width="1.5" d="M16 42 22 36 28 42 22 48Z"/></svg>';
export function makeCourt({ui,p,lang,reduced,reset,audio,opts,hero,memory,onWake,onBack,onThemes,onGuide,announce}){
 const [guide,attack,cabin,trail]=words[lang]||words.en;
 const host=document.createElement('div');
 host.className='sun-road';host.hidden=true;host.dir=lang==='fa'?'rtl':'ltr';
 host.innerHTML=` <button type="button" class="sun-slash" aria-label="${attack}" title="${attack} · Space">${blade}<kbd dir="ltr">Space</kbd></button>
 <button type="button" class="pass-switch"></button>`;
 ui.append(host);
 const slash=host.firstElementChild,swap=host.lastElementChild;
 let game=null,scene='',age=0,held=false,tapped=false,west=true,swipe=0,finished=false;
 const cue=audio.cue;
 function hold(value){held=value;if(value)tapped=true}
 function stop(){held=tapped=false}
 slash.addEventListener('pointerdown',e=>{
  e.preventDefault();slash.setPointerCapture(e.pointerId);hold(true)
 },opts);
 for(const event of ['pointercancel','lostpointercapture','pointerup'])slash.addEventListener(event,()=>hold(false),opts);
 slash.addEventListener('click',e=>{if(!e.detail)tapped=true},opts);
 swap.addEventListener('click',()=>{reset();west=!west;onGuide()},opts);
 function setActive(value){
  const hide=!value||scene==='ruin';
  if(host.hidden!==hide)host.hidden=hide;
  if(hide)return;
  const notSword=scene==='bridge',noSwap=!!scene||memory.safeOpened;
  if(slash.hidden!==notSword)slash.hidden=notSword;
  if(swap.hidden!==noSwap)swap.hidden=noSwap;
  const text=west?cabin+'  ↗':'↖  '+trail;
  if(!noSwap&&swap.textContent!==text){swap.textContent=text;swap.dir='ltr'}
 }
 function start(next,arriving=false,beside=false){
  reset();age=0;scene=next;ui.dataset.trial=scene;swipe=p.swing=p.speed=0;
  if(next==='bridge'){game=makeBridge({lang,reduced,cue,announce,hero,arriving,beside,memory});cue('wind')}
  if(next==='ruin'){game=null;cue('bump')}
 }
 function returnToForest(respawn){
  reset();game=null;scene='';delete ui.dataset.trial;announce?.('');
  west=respawn;
  if(respawn){p.x=p.y=0;p.angle=1.1;memory.path='';memory.note=null}
  onWake(respawn)
 }
 function step(dt,dx,dy){
  if(finished)return;
  const prev=age;age+=dt;
  if(scene==='ruin'){
   for(const [at,sfx] of [[.78,'slash'],[1.63,'wood'],[2.24,'slash'],[2.53,'burst'],[3.01,'bump'],[4.2,'ready']])if(prev<at&&age>=at)cue(sfx);
   if(age>=5.2){finished=true;onThemes('flash')}
   return
  }
  game.step(dt,dx,dy);
  if(game.result==='back')onBack();
  else if(game.result==='fall')returnToForest(true);
  else if(game.result==='no-key'){finished=true;reset();onThemes('flash')}
 }
 function update(dt){
  if(swipe>0){swipe+=dt/.49;if(swipe>=1)swipe=0}
  if(!swipe&&(held||tapped)){swipe=.001;tapped=false;cue('slash')}
  p.swing=swipe;
 }
 function draw(c,w,h){
  if(scene==='ruin')drawRuin(c,w,h,age,hero,reduced);
  else game.draw(c,w,h)
 }
 return {setActive,update,step,draw,start,hold,stop,leave(){returnToForest(false)},
  interact(){if(scene==='bridge'&&game.interact())reset()},
  get cinematic(){return game?.cinematic},get canInspect(){return game?.canInspect},
  get falling(){return game?.falling},get scene(){return scene},get prompt(){return game?.prompt||''},
  get west(){return west},guide}
}
