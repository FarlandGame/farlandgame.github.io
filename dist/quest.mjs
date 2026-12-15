// Violet III. All scenes share the intro's clock, sound preference and exit paths.
import {makeHero} from './grove-hero.mjs?v=15.1';
import {icon} from './desktop-icons.mjs?v=16';
import {wallpaper} from './desktop-wallpaper.mjs?v=16';
import {makeFire} from './quest-fire.mjs?v=17';
import {makeRoad} from './quest-road.mjs?v=17';
import {makeHorse} from './quest-horse.mjs?v=17';
import {makeMeadow} from './quest-meadow.mjs?v=17';
import {makeSpider} from './quest-spider.mjs?v=17';
import {stranger,makeEnding,curtain} from './quest-effects.mjs?v=17';
import {words} from './quest-lines.mjs?v=17';

const {min,max,hypot,round,PI,exp,floor}=Math;
const clip=(x,a=0,b=1)=>min(b,max(a,x));
const forward=['KeyD','KeyW','ArrowUp','ArrowRight'],moves=[...forward,'KeyA','KeyS','ArrowDown','ArrowLeft'];
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path class="q-on" d="M16 9q3 3 0 6m2-9q6 6 0 12"/><path class="q-off" d="m16 10 5 5m0-5-5 5"/></svg>';
export function makeQuest({root,sky,cabin,lang,sound,mute,music,fx,reduced,initial,onExit,onThemes}){
 const L=words(lang),stage=document.createElement('div'),scope=new AbortController(),opts={signal:scope.signal};
 stage.lang=lang;stage.dir=lang==='fa'?'rtl':'ltr';stage.className='crossing';stage.tabIndex=-1;
 stage.innerHTML=`
  <canvas class="q-view" aria-hidden="true"></canvas>
  <div class="q-tools">
   <button type="button" data-q="home" aria-label="${L.leave}" title="${L.leave}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10"/></svg></button>
   <button type="button" data-q="sound">${speaker}</button>
  </div>
  <button type="button" data-q="mark" dir="ltr" hidden>Farland_game</button>
  <div class="q-controls" hidden><div class="q-tip">${L.move}</div><button type="button" data-q="action" class="q-command"><i></i><span></span></button></div>
  <div class="q-dialog" hidden>
    <div aria-live="polite" aria-atomic="true"><strong class="q-who" dir="auto"></strong><p class="q-line"></p></div>
    <button type="button" data-q="next">${L.next}</button>
    <div class="q-choices" hidden><button type="button" data-q="yes">${L.yes}</button><button type="button" data-q="no">${L.no}</button></div>
  </div>
  <button type="button" data-q="bin" hidden>${icon('bin')}<span>${L.bin}</span></button>
  <div class="q-stick" hidden><i></i></div>`;
 const $=s=>stage.querySelector(s),b=k=>$('[data-q='+k+']'),canvas=$('.q-view'),controls=$('.q-controls'),dialog=$('.q-dialog'),
  action=b('action'),caption=action.querySelector('span'),mark=b('mark'),tools=$('.q-tools'),tip=$('.q-tip'),stick=$('.q-stick');
 const keys=new Set(),held=(...k)=>Number(k.some(v=>keys.has(v)));
 let scene='',age=0,time=0,skip=0,dirty=true,closed=false,drag=null,auto=false;
 let frame,horse,hero,ending,position,line=0,progress=0,jump=0,stride=0,speed=0,x=0,z=0,near=false;
 let cap=0,cameFromRoad=false;
 stage.insertBefore(sky,canvas);root.append(stage);
 function setSound(on){
   const a=b('sound');a.setAttribute('aria-label',a.title=on?L.quiet:L.sound);a.setAttribute('aria-pressed',String(on));
 }
 function focus(){stage.focus({preventScroll:true})}
 function release(){drag=null;stick.hidden=true}
 function resetInput(){keys.clear();release()}
 function label(){
   const value=auto?L.stop:scene==='meadow'?(near?L.speak:L.seek):L[scene];
   if(value&&caption.textContent!==value)caption.textContent=value;
   stage.dataset.auto=auto?'1':'0';
 }
 function say(){
   const last=line===L.dialogue.length-1;
   $('.q-who').textContent=line%2?L.knight:'Farland_game';
   const phrase=$('.q-line');phrase.textContent=L.dialogue[line];
   b('next').hidden=last;$('.q-choices').hidden=!last;
   if(last)focus();
   if(!reduced)phrase.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
   fx.play('talk');
 }
 function enter(name){
   scene=stage.dataset.stage=name;age=skip=0;dirty=true;auto=false;resetInput();focus();
   const road=['mount','saddle','ride','jump','leap'].includes(name),field=['meadow','talk'].includes(name),windows=name==='bin'||name==='spider';
   cap=road?840000:field||name==='dissolve'||name==='shock'?510000:windows?1120000:600000;
   sky.hidden=!windows;tools.hidden=!(road||field||name==='fire');
   controls.hidden=!['mount','ride','jump','meadow'].includes(name);
   tip.hidden=name!=='meadow'&&name!=='ride';mark.hidden=true;
   dialog.hidden=name!=='talk';b('bin').hidden=name!=='bin';
   if(!controls.hidden)label();
   switch(name){
     case 'fire':frame=makeFire(canvas,cabin);fx.play('fire');break;
     case 'mount':frame=makeRoad(canvas,cabin);horse=makeHorse();hero=makeHero();break;
     case 'saddle':fx.play('mount');break;
     case 'jump':speed=0;break;
     case 'leap':fx.play('jump');break;
     case 'meadow':
       cameFromRoad=!!horse;frame=horse=hero=null;
       frame=makeMeadow(canvas);music.play('meadow');break;
     case 'talk':say();break;
     case 'shock':case 'dissolve':
       music.play('');ending=makeEnding(canvas,position,name==='dissolve',reduced);
       frame=null;fx.play(name);break;
     case 'bin':ending=null;b('bin').focus({preventScroll:true});break;
     case 'spider':frame=makeSpider(canvas);fx.play('spider');break;
     case 'white':frame=null;fx.play('white');break;
   }
 }
 function trigger(id){
   if(closed)return;
   if(id==='sound')return mute();
   if(id==='home')return onThemes();
   if(id==='bin'&&scene==='bin')return enter('spider');
   if(scene==='talk'){
     if(line<L.dialogue.length-1){if(id==='next'||id==='action'){line++;say()}}
     else if(id==='yes'||id==='no')enter(id==='yes'?'dissolve':'shock');
     return
   }
   if(id==='mark'&&scene==='meadow'&&!near){auto=true;resetInput();focus();label();return}
   if(id!=='action'&&id!=='mark')return;
   if(scene==='mount')enter('saddle');
   else if(scene==='jump')enter('leap');
   else if(scene==='meadow'&&near)enter('talk');
   else if(scene==='ride'||scene==='meadow'){resetInput();focus();auto=!auto;label()}
 }
 stage.addEventListener('click',e=>{
   const control=e.target.closest?.('[data-q]');
   if(control&&!control.hidden)trigger(control.dataset.q)
 },opts);
 window.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
   const k=e.code;
   if(moves.includes(k)&&(scene==='ride'||scene==='meadow')){
     e.preventDefault();if(!e.repeat){auto=false;keys.add(k);label()}return
   }
   if(k==='KeyE'||((k==='Enter'||k==='Space')&&!e.target?.closest?.('button'))){
     e.preventDefault();if(!e.repeat)trigger(scene==='bin'?'bin':'action');
   }
 },opts);
 window.addEventListener('keyup',e=>keys.delete(e.code),opts);
 window.addEventListener('blur',resetInput,opts);
 document.addEventListener('visibilitychange',resetInput,opts);
 canvas.addEventListener('pointerdown',e=>{
   if(e.button||drag||!['ride','meadow','mount','jump'].includes(scene))return;
   canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0,moved:false};
   if(scene==='meadow'||scene==='ride'){auto=false;label()}
 },opts);
 canvas.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||!['ride','meadow'].includes(scene))return;
   const dx=e.clientX-drag.x,dz=drag.y-e.clientY,r=hypot(dx,dz);
   if(!drag.moved&&r<8)return;
   drag.moved=true;drag.dx=dx/max(44,r);drag.dz=dz/max(44,r);
   stick.hidden=false;stick.style.left=drag.x+'px';stick.style.top=drag.y+'px';
   stick.querySelector('i').style.transform='translate('+drag.dx*29+'px,'+(-drag.dz*29)+'px)';
 },opts);
 canvas.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const tap=!drag.moved;release();
   if(tap)trigger('action')
 },opts);
 for(const k of ['lostpointercapture','pointercancel'])canvas.addEventListener(k,release,opts);
 function actor(c,px,py,k){
   const m=scene==='mount'?0:scene==='saddle'?max(.001,clip(age/1.4)):1;
   if(jump<.14){
     c.save();c.globalAlpha*=.68*(1-jump/.14);c.fillStyle='#080014';c.beginPath();c.ellipse(px,py+4*k,126*k,11*k,0,0,2*PI);c.fill();c.restore()
   }
   horse(c,px,py,k,time,stride,speed,m,reduced);
   if(!m){c.save();c.translate(px-35*k,py+4*k);c.scale(1.3*k,1.3*k);hero(c,time,1.16,0,0,1);c.restore()}
 }
 function ride(dt){
   const run=auto?1:max(held(...forward),drag?.dx||0,drag?.dz||0);
   speed+=(run-speed)*(1-exp(-dt*7));
   if(speed<.01)speed=0;
   const last=floor(stride/PI);
   stride+=dt*speed*11.3;
   if(floor(stride/PI)!==last)fx.play('hoof');
   progress=clip(progress+dt*speed/12.6);
   if(progress>=1)enter('jump')
 }
 function walk(dt){
   let vx=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+(drag?.dx||0);
   let vz=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+(drag?.dz||0);
   if(auto){vx=4-x;vz=21.5-z}
   const dist=hypot(vx,vz),rate=min(1,dt*3.45/max(1,dist));
   x=clip(x+vx*rate,-9,9);z=clip(z+vz*rate,0,21.5);
   const close=hypot(4-x,21.5-z)<1.2;
   if(close!==near){near=close;auto=false;label()}
   if(near&&!dist){const k=1-exp(-dt*5);x+=(4-x)*k;z+=(21.5-z)*k}
 }
 function render(w,h){
   const density=min(window.devicePixelRatio||1,1.45,Math.sqrt(cap/(w*h)));
   const W=max(1,round(w*density)),H=max(1,round(h*density));
   const resize=canvas.width!==W||canvas.height!==H;
   if(resize){canvas.width=W;canvas.height=H}
   switch(scene){
     case 'fire':frame(age,reduced);break;
     case 'mount':case 'saddle':case 'ride':case 'jump':case 'leap':
       frame(time,progress,jump,reduced,actor);
       if(scene==='mount')curtain(canvas,'#03000a',1-age*1.45);
       break;
     case 'meadow':case 'talk':{
       position=frame(time,x,z,reduced,(c,u,v,r)=>stranger(c,u,v,r,reduced?0:time));
       if(scene==='meadow'){
         const a=position;
         mark.hidden=!near&&a.visible&&a.h<H*.21;
         if(!mark.hidden){
           const nx=a.x/W;
           mark.style.left=clip(nx,Math.min(.42,80/w),Math.max(.58,1-80/w))*100+'%';
           mark.style.top=clip((a.y-a.h)/H,.19,.6)*100+'%';
           const text=(nx<0?'‹  ':'')+'Farland_game'+(nx>1?'  ›':'');
           if(mark.textContent!==text)mark.textContent=text
         }
         if(cameFromRoad)curtain(canvas,'#fff',1-age*1.32)
       }
       break
     }
     case 'dissolve':case 'shock':ending(age);break;
     case 'bin':
       if(resize||dirty){
         canvas.getContext('2d').clearRect(0,0,W,H);sky.width=W;sky.height=H;wallpaper(sky)
       }
       break;
     case 'spider':
       if(resize){sky.width=W;sky.height=H;wallpaper(sky)}
       frame(age,reduced);
       curtain(canvas,'#fff',reduced?(age-11.58)/1.05:(age-12.46)/.15);
       break;
     case 'white':
       if(resize||dirty)curtain(canvas,'#fff',1);break
   }
 }
 function step(dt,w,h){
   if(closed||w<=0||h<=0)return;
   time+=dt;age+=dt;skip+=dt;
   if(scene==='meadow'||scene==='talk')music.tick(dt);
   switch(scene){
     case 'fire':if(age>=8.5)enter('mount');break;
     case 'saddle':if(age>=1.4)enter('ride');break;
     case 'ride':ride(dt);break;
     case 'leap':jump=clip(age/2.5);if(jump===1)enter('meadow');break;
     case 'meadow':walk(dt);break;
     case 'talk':{const k=1-exp(-dt*6);x+=(4-x)*k;z+=(21.5-z)*k;break}
     case 'shock':if(age>=1.24)enter('bin');break;
     case 'dissolve':if(age>=3.15)return onExit();break;
     case 'spider':if(age>=12.63)enter('white');break;
     case 'white':if(age>=2.55)return onThemes();break
   }
   const interval=1/(scene==='talk'?20:30);
   if(!dirty&&dt&&skip<interval-.001)return;
   skip%=interval;render(w,h);dirty=false;
 }
 if(initial!=='meadow')music.warm('meadow');
 setSound(sound);enter(initial);
 return {step,setSound,escape(){if(!closed)onThemes()},destroy(){closed=true;scope.abort();stage.remove();frame=horse=hero=ending=null}}
}
