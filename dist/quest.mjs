// Violet III. All scenes share the intro's clock, sound preference and exit paths.
import {makeHero} from './grove-hero.mjs?v=42';
import {icon} from './desktop-icons.mjs?v=16';
import {wallpaper} from './desktop-wallpaper.mjs?v=16';
import {makeFire} from './quest-fire.mjs?v=19';
import {makeRoad} from './quest-road.mjs?v=50';
import {makeHorse} from './quest-horse.mjs?v=50';
import {makeBank} from './quest-bank.mjs?v=42';
import {makeShaft} from './quest-shaft.mjs?v=42';
import {makeAvatar} from './quest-avatar.mjs?v=50';
import {makeRelic,crown} from './quest-relic.mjs?v=34';
import {rebuke} from './quest-reckoning.mjs';
import {verdict,verdictEnd} from './quest-verdict.mjs?v=50';
import {urn,vault,crossingGlow,throughTime} from './quest-citadel.mjs';
import {gate,planter,prepareMeadow,makeMeadow} from './quest-meadow.mjs?v=50';
import {makeSpider,SPIDER_END} from './quest-spider.mjs?v=27';
import {makeEnding,curtain,SHOCK_END,prepareShock} from './quest-effects.mjs?v=26';
import {words} from './quest-lines.mjs?v=50';

const {min,max,hypot,round,PI,exp,floor,sin,cos,atan2,abs}=Math;
const clip=(x,a=0,b=1)=>min(b,max(a,x));
const wrap=a=>atan2(sin(a),cos(a));
const ROAD=['escape','mount','saddle','ride','dismount','alight','stone','toss'];
const FIELD=['meadow','relic','talk','plant'];
const PLAY=['escape','mount','ride','dismount','stone','jump','meadow'];
const forward=['KeyD','KeyW','ArrowUp','ArrowRight'],moves=[...forward,'KeyA','KeyS','ArrowDown','ArrowLeft'];
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path class="q-on" d="M16 9q3 3 0 6m2-9q6 6 0 12"/><path class="q-off" d="m16 10 5 5m0-5-5 5"/></svg>';
export function makeQuest({root,sky,cabin,lang,sound,mute,music,fx,reduced,initial,onExit,onThemes,memory}){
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
  <div class="q-sight" hidden></div>
  <div class="q-stick"  hidden><i></i></div>`;
 const $=s=>stage.querySelector(s),b=k=>$('[data-q='+k+']'),canvas=$('.q-view'),controls=$('.q-controls'),dialog=$('.q-dialog'),
  action=b('action'),caption=action.querySelector('span'),mark=b('mark'),tools=$('.q-tools'),tip=$('.q-tip'),stick=$('.q-stick');
 const keys=new Set(),held=(...k)=>Number(k.some(v=>keys.has(v))),sight=$('.q-sight');
 let scene='',age=0,time=0,skip=0,dirty=true,closed=false,drag=null,look=null,auto=false;
 let frame,horse,hero,bank,ending,position,avatar,relic,shaft,garden,road;
 let coronationComplete=false,line=0,progress=0,stride=0,speed=0,face=1,x=0,z=0,near=false;
 let shaftStart=0,yaw=0,pitch=0,avatarTurn=0,cap=0,cameFromRoad=false;
 // The route is fixed on leaving the computer. Neither ending turns into
 // a second first-visit dialogue if the inventory is opened during the ride.
 const royal=!!memory.crowned,castles=royal&&!!memory.safeOpened&&!!memory.lilac,angry=royal&&!castles;
 const target=castles?planter:{x:4,z:24};
 const potRange=4.65;
 let planting=null,angerClock=0;
 if(castles)stage.classList.add('q-court');
 const bearing=()=>atan2(target.x-x,target.z-z);
 const range=()=>hypot(target.x-x,target.z-z);
 const flowers=()=>prepareMeadow(castles);
 if(angry)stage.classList.add('q-rebuke');
 const prepareShaft=()=>{if(!shaft)shaft=makeShaft(canvas,royal)};
 stage.insertBefore(sky,canvas);root.append(stage);
 function setSound(on){
   const a=b('sound');a.setAttribute('aria-label',a.title=on?L.quiet:L.sound);a.setAttribute('aria-pressed',String(on))
 }
 function focus(){stage.focus({preventScroll:true})}
 function resetInput(){keys.clear();drag=look=null;stick.hidden=true}
 function label(){
   const value=auto?L.stop:scene==='meadow'?(castles?(near?L.plant:L.castles):near?L.speak:L.seek):L[scene];
   if(angry&&scene==='meadow')sight.hidden=near;
   if(castles&&scene==='meadow'){
     tip.hidden=near;action.hidden=false;stage.dataset.planter=near?'near':'far';
     action.setAttribute('aria-keyshortcuts','E')
   }
   if(value&&caption.textContent!==value)caption.textContent=value;
   stage.dataset.auto=auto?'1':'0'
 }
 function say(){
   const last=!angry&&line===L.dialogue.length-1;
   $('.q-who').textContent='Farland_game';
   const phrase=$('.q-line');phrase.textContent=angry?L.rebuke:L.dialogue[line];
   b('next').hidden=last;$('.q-choices').hidden=!last;
   if(last)focus();
   if(!reduced)phrase.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
   fx.play('talk')
 }
 function enter(name){
   scene=stage.dataset.stage=name;age=skip=0;dirty=true;auto=false;resetInput();focus();
   const field=FIELD.includes(name),windows=name==='bin'||name==='spider';
   cap=ROAD.includes(name)||name==='fire'?820000:field||name==='dissolve'||name==='shock'?510000:windows?1070000:600000;
   if((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4)cap=Math.round(cap*.73);
   sky.hidden=!windows;tools.hidden=windows||['white','dissolve','shock','verdict','plant'].includes(name);
   controls.hidden=!PLAY.includes(name);
   tip.hidden=!['meadow','ride','escape'].includes(name);mark.hidden=true;
   sight.hidden=name!=='meadow';tip.textContent=name==='meadow'?L.look:L.move;
   dialog.hidden=name!=='talk';b('bin').hidden=name!=='bin';
   if(!controls.hidden)label();
   if(ROAD.includes(name)&&!horse){
     frame=road||makeRoad(canvas,cabin);road=null;
     horse=makeHorse(memory.crowned);hero=makeHero(memory.crowned);bank=makeBank(horse,hero,royal)
   }
   switch(name){
     case 'fire':road=makeRoad(canvas,cabin);frame=makeFire(canvas,cabin,road,memory.crowned);fx.play('fire');break;
     case 'escape':progress=-.69;face=1;speed=stride=0;break;
     case 'mount':progress=speed=stride=0;face=1;break;
     case 'saddle':fx.play('mount');break;
     case 'ride':garden=flowers();music.warm('meadow');break;
     case 'dismount':speed=0;progress=1;garden??=flowers();music.warm('meadow');break;
     case 'alight':fx.play('dismount');break;
     case 'toss':fx.play('throw');break;
     case 'depth':shaftStart=time;prepareShaft();frame=shaft;bank=horse=hero=shaft=null;fx.play('depth');break;
     case 'plant':
       planting={x,z,yaw,pitch};
       memory.lilac=false;
       fx.play('key');break;
     case 'leap':
       if(royal){garden??=flowers();music.warm('meadow');
         shaftStart=time;prepareShaft();frame=shaft;bank=horse=hero=shaft=null
       }
       music.prime();fx.play('jump');break;
     case 'meadow':
       cameFromRoad=!!garden;frame=null;avatar=castles?null:makeAvatar(angry);
       frame=makeMeadow(canvas,garden||flowers());garden=null;music.play('meadow');break;
     case 'relic':relic=makeRelic();break;
     case 'talk':
       relic=null;angerClock=0;say();
       if(!reduced&&!angry)prepareShock();
       fx.warm('shock');break;
     case 'verdict':
       music.play('');fx.play('shock');ending=verdict(canvas,reduced);break;
     case 'shock':case 'dissolve':
       music.play('');ending=makeEnding(canvas,position,name==='dissolve',reduced);
       frame=avatar=null;fx.play(name);break;
     case 'bin':
       ending=null;fx.warm('spider');
       b('bin').focus({preventScroll:true});break;
     case 'spider':frame=makeSpider(canvas);fx.play('spider');break;
     case 'white':frame=null;break
   }
 }
 function trigger(id){
   if(closed)return;
   if(id==='sound')return mute();
   if(id==='home')return onThemes();
   if(id==='bin'&&scene==='bin')return enter('spider');
   if(scene==='talk'){
     if(angry){
       if(id==='next'||id==='action')enter('verdict');
       return
     }
     if(line<L.dialogue.length-1){if(id==='next'||id==='action'){line++;say()}}
     else if(id==='yes'||id==='no'){
       if(id==='no')memory.refuse(coronationComplete);
       enter(id==='yes'?'dissolve':'shock')
     }
     return
   }
   if(id!=='action'&&id!=='mark')return;
   if(scene==='mount')enter('saddle');
   else if(scene==='dismount')enter('alight');
   else if(scene==='stone')enter('toss');
   else if(scene==='jump')enter('leap');
   else if(scene==='meadow'&&near){
     if(castles&&memory.lilac)enter('plant');
     else if(!castles)enter(!royal&&memory.goldenKey?'relic':'talk')
   }
   else if(['escape','ride','meadow'].includes(scene)){resetInput();focus();auto=id==='mark'||!auto;label()}
 }
 stage.addEventListener('click',e=>{
   const control=e.target.closest?.('[data-q]');
   if(control&&!control.hidden)trigger(control.dataset.q)
 },opts);
 window.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
   const k=e.code;
   if((moves.includes(k)||k==='ShiftLeft'||k==='ShiftRight')&&['escape','ride','meadow'].includes(scene)){
     if(moves.includes(k))e.preventDefault();
     if(!e.repeat){auto=false;keys.add(k);label()}return
   }
   if(k==='KeyE'||((k==='Enter'||k==='Space')&&!e.target?.closest?.('button'))){
     e.preventDefault();if(!e.repeat)trigger(scene==='bin'?'bin':'action')
   }
 },opts);
 window.addEventListener('keyup',e=>keys.delete(e.code),opts);
 window.addEventListener('blur',resetInput,opts);
 document.addEventListener('visibilitychange',resetInput,opts);
 // Left thumb controls movement, the other thumb or mouse drags the camera.
 // Mouse aiming is relative, so multiple sweeps can turn past a full circle.
 canvas.addEventListener('pointerdown',e=>{
   if(e.button||!PLAY.includes(scene))return;
   const r=canvas.getBoundingClientRect();
   const turn=scene==='meadow'&&(e.pointerType!=='touch'||e.clientX-r.left>r.width*.4);
   if(turn?look:drag)return;
   canvas.setPointerCapture(e.pointerId);
   const p={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0,moved:false,w:r.width,h:r.height};
   if(turn)look=p;else drag=p;
   if(auto){auto=false;label()}
 },opts);
 canvas.addEventListener('pointermove',e=>{
   if(look&&look.id===e.pointerId){
     const u=e.clientX-look.x,v=e.clientY-look.y;
     if(!look.moved&&hypot(u,v)<3)return;
     look.moved=true;
     yaw=wrap(yaw+u*4.8/max(360,look.w));pitch=clip(pitch-v*1.68/max(350,look.h),-.42,.42);
     look.x=e.clientX;look.y=e.clientY;return
   }
   if(!drag||drag.id!==e.pointerId||!['escape','ride','meadow'].includes(scene))return;
   const dx=e.clientX-drag.x,dz=drag.y-e.clientY,r=hypot(dx,dz);
   if(!drag.moved&&r<8)return;
   drag.moved=true;drag.dx=dx/max(44,r);drag.dz=dz/max(44,r);
   stick.hidden=false;stick.style.left=drag.x+'px';stick.style.top=drag.y+'px';
   stick.querySelector('i').style.transform='translate('+drag.dx*29+'px,'+(-drag.dz*29)+'px)'
 },opts);
 function release(e){
   const p=drag?.id===e.pointerId?drag:look?.id===e.pointerId?look:null;
   if(!p)return;
   if(p===drag){drag=null;stick.hidden=true}else look=null;
   if(e.type==='pointerup'&&!p.moved&&(scene!=='meadow'||near))trigger('action')
 }
 for(const k of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(k,release,opts);
 function shadow(c,u,v,k,r){
   c.save();c.globalAlpha*=.68;c.fillStyle='#080014';c.beginPath();c.ellipse(u,v+4*k,r*k,(r>50?11:6)*k,0,0,2*PI);c.fill();c.restore()
 }
 function waiting(c,u,v,k){shadow(c,u,v,k,126);horse(c,u,v,k,time,0,0,0,reduced)}
 function walker(c,u,v,k){
   shadow(c,u,v,k,31);c.save();c.translate(u,v+4*k);c.scale(1.3*k,1.3*k);
   hero(c,reduced?0:time,face*1.34,reduced?0:stride,reduced?0:abs(speed),1);c.restore()
 }
 function actor(c,u,v,k){
   if(scene==='escape')return walker(c,u,v,k);
   if(['dismount','alight','stone','toss'].includes(scene))return bank(c,u,v,k,time,scene,age,reduced);
   const m=scene==='mount'?0:scene==='saddle'?max(.001,clip(age/1.4)):1;
   shadow(c,u,v,k,126);horse(c,u,v,k,time,stride,speed,m,reduced);
   if(!m)walker(c,u-35*k,v,k)
 }
 function travel(dt){
   const foot=scene==='escape',back=held('KeyA','KeyS','ArrowDown','ArrowLeft');
   const stickAxis=drag?(abs(drag.dx)>abs(drag.dz)?drag.dx:drag.dz):0;
   const wish=auto?1:clip(held(...forward)-back+stickAxis,foot?-1:0,1);
   speed+=(wish-speed)*(1-exp(-dt*(foot?16:7)));
   if(abs(speed)<.01)speed=0;
   if(speed)face=Math.sign(speed);
   const sprint=held('ShiftLeft','ShiftRight')?1.52:1;
   const last=floor(stride/PI);
   progress=clip(progress+dt*speed*sprint/(foot?10:12.6),foot?-1:0,foot?0:1);
   if(foot&&progress<=-1&&speed<0)speed=0;
   stride+=dt*abs(speed)*sprint*(foot?9.8:11.3);
   if(floor(stride/PI)!==last)fx.play(!foot?'hoof':progress>=-.65&&progress<-.18?'board':'step');
   if(foot&&progress>=0)enter('mount');
   else if(!foot&&progress>=1)enter('dismount')
 }
 function walk(dt){
   let u=held('KeyD')-held('KeyA')+(drag?.dx||0);
   let v=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+(drag?.dz||0);
   const duration=min(dt,.14),turn=held('ArrowRight')-held('ArrowLeft');
   yaw=wrap(yaw+turn*duration*2.15);
   const length=range();
   if(auto){
     yaw=wrap(yaw+wrap(bearing()-yaw)*(1-exp(-5*dt)));pitch+=((castles?.145*clip(1-(length-16)/41)-.233*clip(1-(length-potRange)/13):0)-pitch)*(1-exp(-5*dt));
     u=0;v=abs(wrap(bearing()-yaw))<.32?1:0
   }
   const speed=castles?(auto?5.9:held('ShiftLeft','ShiftRight')?8:4.93):auto?3.5:held('ShiftLeft','ShiftRight')?5.4:3.35;
   const step=speed*min(dt,.28)/max(1,hypot(u,v));
   const angle=auto?bearing():yaw;
   x=clip(x+(u*cos(angle)+v*sin(angle))*step,-18,18);
   z=clip(z+(v*cos(angle)-u*sin(angle))*step,-14,castles?planter.z-3.16:34);
   const d=range(),a=bearing();
   if(!castles&&d<2.5){x=4-2.5*sin(a);z=24-2.5*cos(a)}
   if(abs(d-length)>.005&&floor(time*2.45)!==floor((time-dt)*2.45))fx.play('step');
   const close=d<(castles?potRange:3.86);
   if(near!==close){near=close;auto=false;label()}
 }
 function center(dt){
   const s=reduced?1:1-exp(-6*dt),a=bearing();
   yaw=wrap(yaw+wrap(a-yaw)*s);pitch+=(-.045-pitch)*s;
   x+=(4-2.6*sin(a)-x)*s;z+=(24-2.6*cos(a)-z)*s;
   avatarTurn+=wrap(a-avatarTurn)*s
 }
 function drawField(W,H,w,reach=0){
   const t=reduced?0:time;
   if(angry&&(scene==='talk'||scene==='verdict')){
     rebuke(canvas.getContext('2d'),angerClock,reach,reduced);return
   }
   if(castles){
     const stageTime=scene==='plant'?age:-1;
     const atDoor=scene==='plant'&&age>5.68;
     const loc=frame(time,x,z,reduced,
       atDoor?null:(c,u,v,r)=>urn(c,u,v,r,t,stageTime,reduced),
       yaw,pitch,planter.x,planter.z,(c,u,v,k)=>vault(c,u,v,k,stageTime,t,reduced));
     if(scene==='plant')crossingGlow(canvas.getContext('2d'),W,H,age,reduced);
     else{
       if(cameFromRoad)curtain(canvas,'#fff',1-age*1.32);
       const off=!loc.visible;
       mark.hidden=near||!off;
       if(off&&!near){
        const left=wrap(bearing()-yaw)<0;
        mark.style.left=(left?Math.min(38,8300/w):Math.max(62,100-8300/w))+'%';
        mark.style.top='41%';mark.textContent=(left?'‹  ':'')+L.castles+(left?'':'  ›')
       }
     }
     return
   }
   position=frame(time,x,z,reduced,(c,u,v,r)=>{
     if(reach){c.translate(u,v-r*.62);c.scale(1+reach*.64,1+reach*.64);c.translate(-u,-v+r*.62)}
     avatar(c,u,v,r,t,wrap(bearing()-avatarTurn),!royal&&memory.goldenKey,reach,time)
   },yaw,pitch);
   const a=position;
   if(scene==='meadow'){
     mark.hidden=!near&&a.visible&&a.h<H*.21;
     if(!mark.hidden){
       const nx=a.x/W,away=wrap(bearing()-yaw),off=nx<0||nx>1||!a.visible;
       const pos=off?(away<0?0:1):nx;
       mark.style.left=clip(pos,min(.42,84/w),max(.58,1-84/w))*100+'%';
       mark.style.top=(off?.5:clip((a.y-a.h)/H,.19,.6))*100+'%';
       const text=(off&&away<0?'‹  ':'')+'Farland_game'+(off&&away>=0?'  ›':'');
       if(mark.textContent!==text)mark.textContent=text
     }
     if(cameFromRoad)curtain(canvas,'#fff',1-age*1.32)
   }else if(!royal&&memory.goldenKey){
     const c=canvas.getContext('2d'),anchor={x:a.x,y:a.y-.915*a.h,width:.33*a.h};
     if(scene==='relic')relic(c,age,reduced,anchor);
     else crown(c,anchor.x,anchor.y,anchor.width,t,reduced)
   }
 }
 function render(w,h){
   const density=min(window.devicePixelRatio||1,1.45,Math.sqrt(cap/(w*h)));
   const W=max(1,round(w*density)),H=max(1,round(h*density));
   const resize=canvas.width!==W||canvas.height!==H;
   if(resize){canvas.width=W;canvas.height=H}
   if(garden)garden.step();
   if(ROAD.includes(scene)){
     frame(time,progress,0,reduced,actor,waiting);
     if(royal&&scene==='alight')curtain(canvas,'#03000a',(age-2.68)/.22);
     if(scene==='toss')curtain(canvas,'#03000a',(age-1.22)/.33);
     if((scene==='dismount'||scene==='alight')&&age>.28)prepareShaft();
     return
   }
   if(FIELD.includes(scene))return drawField(W,H,w);
   switch(scene){
     case 'fire':frame(age,reduced,time);road.prepare();break;
     case 'depth':case 'jump':case 'leap':
       frame(time-shaftStart,scene==='leap'?clip(age/3.1):0,reduced);
       if(royal&&scene==='leap')curtain(canvas,'#03000a',1-age/.21);
       if(scene==='depth')curtain(canvas,'#03000a',1-age/.46);break;
     case 'verdict':ending(age,reach=>drawField(W,H,w,reach));break;
     case 'dissolve':case 'shock':ending(age);break;
     case 'bin':
       if(resize||dirty){
         canvas.getContext('2d').clearRect(0,0,W,H);sky.width=W;sky.height=H;wallpaper(sky)
       }
       break;
     case 'spider':
       if(resize){sky.width=W;sky.height=H;wallpaper(sky)}
       frame(age,reduced);
       break;
     case 'white':if(resize||dirty)curtain(canvas,'#fff',1);break
   }
 }
 function step(dt,w,h){
   if(closed||w<=0||h<=0)return;
   time+=dt;age+=dt;skip+=dt;
   if(FIELD.includes(scene))music.tick(dt);
   switch(scene){
     case 'fire':
       // The tail of the desktop sound continues across the cut.
       if(age<2.6)music.tick(dt);
       else if(age-dt<2.6)music.play('');
       if(age>=8.5)enter('escape');break;
     case 'escape':case 'ride':travel(dt);break;
     case 'saddle':if(age>=1.4)enter('ride');break;
     case 'alight':if(age>=2.9)enter(royal?'leap':'stone');break;
     case 'toss':if(age>=1.55)enter('depth');break;
     case 'depth':if(age>=4)enter('jump');break;
     case 'leap':if(age>=3.1)enter('meadow');break;
     case 'meadow':walk(dt);break;
     case 'plant':{
       // Real movement through the flower field. The camera skirts the urn
       // and follows the two hinged leaves until the doors fill the frame.
       const motion=(start,end)=>{const p=clip((age-start)/(end-start));return p*p*(3-2*p)};
       const settle=motion(0,1.21),go=motion(3.55,7.05);
       x=planting.x*(1-settle)+planter.x*settle+(reduced?0:1.24*sin(go*PI));
       z=planting.z*(1-settle)+(planter.z-4.21)*settle+(gate.z-2.48-(planter.z-4.21))*go;
       yaw=wrap(planting.yaw)*(1-settle)-(reduced?0:.151*sin(go*PI));
       pitch=planting.pitch*(1-settle)-.127*settle+.18*motion(1.32,3.62);
       if(age-dt<2.25&&age>=2.25)fx.play('key');
       if(age-dt<4.42&&age>=4.42){music.play('');fx.play('dissolve')}
       if(age>=throughTime){
         closed=true;
         document.documentElement.classList.add('through-citadel');
         return onExit()
       }
       break
     }
     case 'relic':
       center(dt);
       if(age>=1.26&&age-dt<1.26)fx.play('key');
       if(age>=3.76&&age-dt<3.76)fx.play('key');
       if(age>=5.75){coronationComplete=true;enter('talk')}break;
     case 'talk':if(angry)angerClock+=dt;center(dt);break;
     case 'verdict':
       angerClock+=dt;
       if(age>=verdictEnd){closed=true;return onThemes('flash')}
       center(dt);break;
     case 'shock':if(age>=SHOCK_END)enter('bin');break;
     case 'dissolve':if(age>=3.15)return onExit();break;
     case 'spider':if(age>=SPIDER_END)enter('white');break;
     case 'white':if(age>=2.55)return onThemes('flash');break
   }
   const interval=1/(scene==='talk'&&(!angry||angerClock>7.24||reduced)?20:30);
   if(!dirty&&dt&&skip<interval-.001)return;
   skip=skip>=interval?skip%interval:0;render(w,h);dirty=false
 }
 setSound(sound);
 // The review link uses the actual dialogue, choice controls and sound settings.
 if(initial==='pot'&&castles){
   x=planter.x;z=planter.z-4.4;pitch=-.105;near=true;enter('meadow')
 }else if(initial==='choice'&&castles)enter('meadow');
 else if(initial==='choice'){
   x=4;z=21.4;near=true;pitch=-.045;line=L.dialogue.length-1;
   enter('meadow');enter('talk');step(0,stage.clientWidth,stage.clientHeight)
 }else enter(initial);
 return {step,setSound,
   interactive:()=>PLAY.includes(scene)||scene==='talk',
   pause(){resetInput();auto=false;speed=0;label()},
   escape(){if(!closed)onThemes()},destroy(){
   closed=true;scope.abort();stage.remove();frame=road=garden=shaft=horse=hero=bank=avatar=ending=relic=null
 }}
}
