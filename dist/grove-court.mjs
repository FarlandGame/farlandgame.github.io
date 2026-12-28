// This controller and its defeat counter live for a single crowned visit.
import {entrance} from './grove-pass.mjs';
import {makeBridge} from './grove-bridge.mjs';
import {makeHunt} from './grove-hunt.mjs';
import {drawTiger} from './grove-tiger.mjs';
import {ruinChance} from './grove-cycle.mjs';
import {drawRuin} from './grove-ruin.mjs';
const {max,min,hypot,exp}=Math;
const words={
 fa:['رد نورهای سبز رو تا گذرگاه غربی بگیر','رفتن به پل','ضربه با شمشیر','کلبه','گذرگاه غربی','با شمشیر راهت رو به شرق باز کن','جان'],
 en:['Follow the green lights west','Crossing','Strike','Cabin','West pass','Fight your way east','Health'],
 es:['Sigue las luces verdes al oeste','Ir al puente','Atacar','Cabaña','Paso oeste','Ábrete paso al este','Salud'],
 ru:['Иди на запад за зелёными огнями','К мосту','Ударить','Домик','Западный проход','Пробейся на восток','Здоровье'],
 ja:['緑の光を追って西へ','橋へ進む','斬る','小屋','西の峠','敵を倒して東へ','体力'],
 ko:['초록빛을 따라 서쪽으로','다리로 이동','공격','오두막','서쪽 고개','적을 쓰러뜨리고 동쪽으로','체력'],
 zh:['跟随绿光向西走','前往吊桥','挥剑','小屋','西侧山口','击败敌人，向东前进','生命']
};
const blade='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 56 24 40" stroke="#f4b24e" stroke-width="6"/><path d="M19 38 49 8 59 5 56 16 26 46Z" fill="#fcb633" stroke="#ffefa6" stroke-width="2"/><path d="M23 41 58 6 49 9 19 38Z" fill="#fffdd5"/><path d="M11 30 16 30 34 48 34 53M7 51 13 57" fill="none" stroke="#ffdc77" stroke-width="4"/><path fill="#c471ff" stroke="#fff4dd" stroke-width="1.5" d="M16 42 22 36 28 42 22 48Z"/></svg>';
export function makeCourt({ui,p,lang,reduced,reset,audio,opts,hero,memory,onWake,onThemes,onGuide}){
 const L=words[lang]||words.en;
 const host=document.createElement('div');
 host.className='sun-road';host.hidden=true;host.dir=lang==='fa'?'rtl':'ltr';
 const heart='<svg viewBox="0 0 22 21" aria-hidden="true"><path fill="#40172a" stroke="#f8cc9b" d="M1 4 5 1h3l3 3 3-3h3l4 3v6L11 20 1 10Z"/><g><path fill="#c72555" d="M2 5 5 2h3l3 4 3-4h3l3 3v4l-9 9-9-9Z"/><path fill="#ff6978" d="M2 5 5 2h3l3 4 3-4h3l3 3-9 7Z"/><path fill="#ffeed9" d="M3 6 6 3h2L5 7z"/><path fill="#95173c" d="M11 12 20 6v3l-9 9Z"/></g></svg>';
 host.innerHTML=`<div class="sun-tally" role="meter" aria-label="${L[6]}" aria-valuemin="0" aria-valuemax="9">${heart.repeat(9)}</div>
 <button type="button" class="sun-slash" aria-label="${L[2]}" title="${L[2]} · Space">${blade}<kbd dir="ltr">Space</kbd></button>
 <button type="button" class="pass-switch"></button>`;
 ui.append(host);
 const meter=host.firstElementChild,slash=host.children[1],swap=host.lastElementChild;
 let arrival=0,game=null,scene='',age=0,deaths=0,hp=-1,held=false,tapped=false,west=true,swipe=0,time=0,finished=false;
 const cue=audio.cue;
 const tiger={x:0,y:0,facing:1,pace:0,draw(c){
  c.translate(this.x,this.y);c.scale(.86,.86);
  c.fillStyle='#0103189e';c.beginPath();c.ellipse(0,1,64,11,0,0,Math.PI*2);c.fill();
  drawTiger(c,reduced?0:time,this.pace,this.facing)
 }};
 const actors=[];
 function health(n){
  if(n===hp)return;
  hp=n;meter.setAttribute('aria-valuenow',n);
  for(let i=0;i<9;i++)meter.children[i].classList.toggle('lost',i>=n)
 }
 health(9);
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
  const text=west?L[3]+'  ↗':'↖  '+L[4];
  if(!noSwap&&swap.textContent!==text){swap.textContent=text;swap.dir='ltr'}
 }
 function start(next){
  reset();age=0;scene=next;ui.dataset.trial=scene;swipe=p.swing=p.speed=0;
  const args={lang,reduced,cue,hero,hasKey:memory.greenKey};
  if(next==='bridge'){game=makeBridge(args);cue('door')}
  if(next==='hunt'){memory.safeOpened=true;game=makeHunt(args)}
  if(next==='ruin'){game=null;health(0);cue('bump')}
 }
 function returnToForest(won,respawn=false){
  reset();game=null;scene='';delete ui.dataset.trial;actors.length=0;
  memory.safeOpened=p.tiger=won;west=respawn;
  p.x=respawn?0:entrance[0]+89;p.y=respawn?0:entrance[1]+12;p.angle=1.1;
  if(won){
   tiger.x=p.x-100;tiger.y=p.y-15;actors.push(tiger);
   arrival=reduced?0:.58;cue('ready')
  }else if(respawn){
   health(9);memory.path='';memory.note=null
  }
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
  game.step(dt,dx,dy,held||tapped);tapped=false;
  if(scene==='hunt')health(game.hp);
  switch(game.result){
   case 'back':returnToForest(false);break;
   case 'opened':start('hunt');break;
   case 'fall':case 'dead':{
    health(0);
    const chance=ruinChance(++deaths);
    if(chance&&Math.random()<chance)start('ruin');
    else returnToForest(false,true);
    break
   }
   case 'won':returnToForest(true);break
  }
 }
 function update(dt){
  time+=dt;arrival=max(0,arrival-dt);
  if(swipe>0){swipe+=dt/.49;if(swipe>=1)swipe=0}
  if(!swipe&&(held||tapped)){swipe=.001;tapped=false;cue('slash')}
  p.swing=swipe;
  if(!memory.safeOpened)return;
  // Maintain a flexible leash, rather than flipping sides whenever the hero turns.
  const x=p.x-tiger.x,y=p.y-17-tiger.y,d=max(1,hypot(x,y));
  const move=max(0,d-94)*(1-exp(-dt*7));
  tiger.x+=x/d*move;tiger.y+=y/d*move;
  if(Math.abs(x)>10)tiger.facing=Math.sign(x);
  tiger.pace=min(1,move/max(.01,dt*160))
 }
 function draw(c,w,h){
  if(scene==='ruin')drawRuin(c,w,h,age,hero,reduced);
  else{
   game.draw(c,w,h);
   if(scene==='hunt'&&age<4.4){
    c.save();c.translate(w/2,h*.16);
    c.globalAlpha=min(1,4.4-age);c.textAlign='center';c.direction=lang==='fa'?'rtl':'ltr';
    c.font='bold '+min(19,max(14,h*.026))+'px Vazirmatn,system-ui,sans-serif';
    c.shadowColor='#000';c.shadowBlur=6;c.fillStyle='#fff0d0';
    c.fillText(L[5],0,0,w*.78);c.direction='ltr';c.fillStyle='#ffc174';c.fillText('→',0,19);
    c.restore()
   }
   if(age<.44&&!reduced){c.fillStyle='rgba(3,6,15,'+(1-age/.44)+')';c.fillRect(0,0,w,h)}
  }
 }
 function overlay(c,w,h){
  if(arrival<=0)return;
  c.save();c.globalAlpha=arrival/.58;c.fillStyle='#b9ffdb';c.fillRect(0,0,w,h);c.restore()
 }
 return {actors,setActive,update,step,draw,start,hold,stop,overlay,
  near:()=>!memory.safeOpened&&hypot(p.x-entrance[0],p.y-entrance[1])<137,
  interact(){if(scene==='bridge')game.interact()},
  get scene(){return scene},get prompt(){return game?.prompt||''},
  get west(){return west&&!memory.safeOpened},guide:L[0],enter:L[1]}
}
