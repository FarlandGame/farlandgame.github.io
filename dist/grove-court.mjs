// The return to Glasswood. World positions use the forest's projected ground plane.
import {drawSlime} from './grove-slime.mjs';
import {drawFolk,folk,folkCount} from './grove-folk.mjs';
const {sin,cos,hypot,PI,max,min,atan2}=Math;
const text={
 fa:['راهِ تاج','گفت‌وگو','ضربه','خداحافظ','اسلایم‌های شکست‌خورده','فانوس‌های طلایی رو تا کلبه دنبال کن','بازگشت'],
 en:['The Crown Road','Talk','Strike','Farewell','Slimes defeated','Follow the golden lights to the cabin','Back'],
 ja:['王冠の道','話す','斬る','さようなら','倒したスライム','金の灯りを追って小屋へ','戻る'],
 ru:['Тропа короны','Поговорить','Удар','До встречи','Побеждено слаймов','Иди к домику за золотыми огнями','Назад'],
 ko:['왕관의 길','대화','공격','잘 가','처치한 슬라임','황금빛 등불을 따라 오두막으로','뒤로'],
 es:['La senda de la corona','Hablar','Atacar','Adiós','Limos derrotados','Sigue las luces doradas hasta la cabaña','Atrás'],
 zh:['王冠之路','交谈','挥剑','再见','已击败的史莱姆','沿着金色灯火前往小屋','返回']
};
const homes=[[205,43],[1320,-198],[2420,-565],[1480,-1302],[355,-1570],[3200,-905]];
const dens=[[612,92],[958,30],[1730,-260],[2020,-342],[2540,-638],[2710,-928],[2240,-1320],[1080,-1165],[692,-1260],[-387,-490]];
const distance=(a,b)=>hypot(a.x-b.x,(a.y-b.y)/.85);
const nearest=(a,all,limit)=>{let selected;for(const o of all){if(o.dead)continue;const d=distance(a,o);if(d<limit){limit=d;selected=o}}return selected};
function shuffle(items){
 const arr=items.slice();
 for(let i=arr.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
const sigil='<svg viewBox="0 0 64 58" aria-hidden="true"><path d="M5 42 Q15 10 32 14 Q49 10 59 42 Q62 56 32 53 Q2 56 5 42Z" fill="#4886aa" stroke="#99f4f4" stroke-width="2.6"/><path d="M12 32 Q25 16 32 19 Q43 17 51 31 Q18 28 12 32Z" fill="#7de4ef"/><path fill="#161036" d="M14 31 30 37 25 43 18 42Z M50 31 34 37 39 43 46 42Z"/><path stroke="#fff9cd" stroke-width="3" d="M21 36 22 40 M43 36 42 40"/><path fill="#e1a344" stroke="#ffe8ac" stroke-width="2" d="M15 5 26 12 32 2 38 12 49 5 44 20 20 20Z"/><path fill="#fff1bc" d="M32 9 35 14 32 19 29 14Z"/></svg>';
const blade='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 56 24 40" stroke="#f4b24e" stroke-width="6"/><path d="M19 38 49 8 59 5 56 16 26 46Z" fill="#fcb633" stroke="#ffefa6" stroke-width="2"/><path d="M23 41 58 6 49 9 19 38Z" fill="#fffdd5"/><path d="M11 30 16 30 34 48 34 53M7 51 13 57" fill="none" stroke="#ffdc77" stroke-width="4"/><path fill="#c471ff" stroke="#fff4dd" stroke-width="1.5" d="M16 42 22 36 28 42 22 48Z"/></svg>';
export function makeCourt({ui,p,lang,reduced,reset,audio,opts,getNav}){
 const L=text[lang]||text.en;
 const host=document.createElement('div');
 host.className='sun-road';host.hidden=true;host.dir=lang==='fa'?'rtl':'ltr';
 host.innerHTML=`
 <div class="sun-tally" title="${L[4]}">${sigil}<span dir="ltr" role="status"></span></div>
 <button type="button" class="sun-slash" aria-label="${L[2]}" title="${L[2]} · Space">${blade}<kbd dir="ltr">Space</kbd></button>
 <div class="sun-speech" role="dialog" aria-labelledby="sun-name" hidden>
  <div class="sun-bust"><canvas width="170" height="196" aria-hidden="true"></canvas></div>
  <div class="sun-lines">
   <strong id="sun-name"></strong>
   <div aria-live="polite"></div>
   <div class="sun-replies"><button type="button"></button><button type="button"></button><button type="button">${L[3]}</button></div>
  </div>
 </div>`;
 ui.append(host);
 const slash=host.querySelector('.sun-slash'),score=host.querySelector('[role=status]'),panel=host.querySelector('.sun-speech');
 const replies=panel.querySelectorAll('button'),line=panel.querySelector('[aria-live]'),portrait=panel.querySelector('canvas').getContext('2d');
 let now=0,talk=null,swipe=0,aim=0,hurt=0,kills=0,queued=false,holding=false,active=false;
 function count(){
  score.textContent=kills+' / '+dens.length;
  score.setAttribute('aria-label',L[4]+' · '+score.textContent)
 }
 count();
 const mob=dens.map(([x,y],i)=>{
  const kind=(i+1)%3,maxHP=kind===2?3:2;
  return {x,y,home:{x,y},kind,hp:maxHP,maxHP,phase:0,dx:0,dy:0,wait:.35+(i%3)*.14,jump:0,hit:0,dead:0,aggressive:false,
   draw(c){
    if(this.dead>=1)return;
    const {x,y,hit,dead,jump,aggressive}=this;
    c.translate(x,y);
    const height=reduced?0:jump;
    drawSlime(c,kind,reduced?0:now+i*2,height,hit,dead,p.x>x,aggressive);
    if(!dead&&(aggressive||this.hp<maxHP)){
     const y=-71-34*height;
     c.fillStyle='#14091f';c.fillRect(-21,y,42,6);
     c.fillStyle=hit?'#fffccd':'#f999ab';
     for(let j=0;j<this.hp;j++)c.fillRect(-20+j*40/maxHP,y+1,40/maxHP-1,4)
    }
   }}
 });
 // All three travelers are met on every visit; their locations and order vary.
 const people=shuffle(Array.from({length:folkCount},(_,i)=>i)).map((id,i)=>{
  const [x,y]=homes[i===0?0:i===1?1+Math.floor(Math.random()*2):3+Math.floor(Math.random()*3)];
  return {id,x,y,draw(c){
   c.translate(x,y);drawFolk(c,id,reduced?0:now,distance(p,this)<132,p.x>x)
  }}
 });
 const actors=[...people,...mob];
 const near=()=>nearest(p,people,132);
 function showDialogue(o){
  reset();p.speed=p.swing=swipe=0;p.angle=atan2(o.x-p.x,o.y-p.y);
  talk=folk(o.id,lang);panel.hidden=false;ui.dataset.talking='yes';
  panel.querySelector('strong').textContent=talk.name;
  portrait.save();portrait.clearRect(0,0,170,196);portrait.translate(85,204);portrait.scale(1.86,1.86);
  drawFolk(portrait,o.id,1.5,false,lang!=='fa');portrait.restore();
  question(-1);audio.cue('greet')
 }
 function question(index){
  if(!talk)return;
  line.textContent=index<0?talk.hello:talk.choices[index][1];
  replies[0].textContent=index<0?talk.choices[0][0]:L[6];
  replies[1].textContent=talk.choices[1][0];replies[1].hidden=index>=0;
  replies[0].focus({preventScroll:true})
 }
 function goodbye(){
  if(!talk)return;
  panel.hidden=true;talk=null;delete ui.dataset.talking;
  ui.closest('#farland-opening-v4')?.focus({preventScroll:true});reset()
 }
 replies[0].onclick=()=>question(replies[1].hidden?-1:0);
 replies[1].onclick=()=>question(1);replies[2].onclick=goodbye;
 function setActive(value){
  if(active===value)return;
  active=value;host.hidden=!value;
  if(!value){stop();p.swing=swipe=0;goodbye()}
 }
 function stop(){holding=queued=false}
 function attack(){
  if(!active||talk)return;
  if(swipe>0){if(swipe>.5)queued=true;return}
  const target=nearest(p,mob,168);
  aim=target?atan2(target.x-p.x,target.y-p.y):p.angle;
  p.angle=aim;swipe=.001;audio.cue('slash');
  if(!reduced)slash.animate?.([{transform:'scale(.89)'},{transform:'scale(1)'}],{duration:280})
 }
 // A second thumb can keep striking while the movement stick stays down.
 slash.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  slash.setPointerCapture(e.pointerId);hold(true)
 },opts);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])slash.addEventListener(name,()=>hold(false),opts);
 slash.addEventListener('click',e=>{if(!e.detail)attack()},opts);
 function hold(value){holding=value;if(value)attack()}
 function displace(m,x,y){
  const nav=getNav();
  if(nav.pass(m.x+x,m.y,false))m.x+=x;
  if(nav.pass(m.x,m.y+y,false))m.y+=y
 }
 function strike(){
  for(const m of mob){
   const d=distance(m,p);if(m.dead||d>126)continue;
   const a=atan2(m.x-p.x,m.y-p.y);
   if(d>52&&cos(a-aim)<.12)continue;
   m.hit=1;m.hp--;m.wait=.5;m.phase=m.jump=0;
   if(!m.hp){m.dead=.001;kills++;count();audio.cue('burst')}
   else{audio.cue('gel');for(let j=0;j<4;j++)displace(m,6*sin(a),5*cos(a))}
  }
 }
 function update(dt){
  if(!active||talk)return;
  now+=dt;hurt=max(0,hurt-dt);
  if(swipe){
   const prev=swipe;
   swipe+=dt/.48;
   if(swipe<.71)p.angle=aim;
   if(prev<.46&&swipe>=.46)strike();
   if(swipe>=1){swipe=0;if(holding||queued){queued=false;attack()}}
   p.swing=swipe
  }
  for(const m of mob){
   if(m.dead){m.dead=min(1,m.dead+dt/.74);continue}
   m.hit=max(0,m.hit-dt*4);
   const d=distance(p,m),range=distance(m.home,m);
   m.aggressive=d<255&&distance(m.home,p)<335;
   if(m.phase>0){
    const duration=.46,progress=min(1,m.phase+dt/duration),step=progress-m.phase;
    displace(m,m.dx*step,m.dy*step);
    m.phase=progress;m.jump=sin(PI*progress);
    if(progress>=1){
     m.phase=m.jump=0;m.wait=.42+.095*m.kind;
     if(!hurt&&distance(p,m)<51){
      hurt=1.07;audio.cue('bump');
      if(!reduced)host.querySelector('.sun-tally').animate?.([{filter:'brightness(3)'},{filter:'none'}],{duration:330})
     }
    }
   }else if(m.wait>0)m.wait-=dt;
   else if(m.aggressive||range>20){
    const target=m.aggressive?p:m.home;
    const factor=min(1,88/max(1,distance(target,m)));
    m.dx=(target.x-m.x)*factor;m.dy=(target.y-m.y)*factor;m.phase=.001
   }
  }
 }
 // Tapping a distant creature walks into range. Tapping again repeats a hit.
 function target(x,y){
  const place={x,y};
  const person=nearest(place,people.map(o=>({x:o.x,y:o.y-52,source:o})),61);
  if(person)return {o:person.source,reach:92,talk:true};
  const slime=nearest({x,y:y+30},mob,69);
  if(slime)return {o:slime,reach:94,talk:false}
 }
 return {actors,near,showDialogue,goodbye,update,setActive,hold,attack,stop,target,
  get talking(){return !!talk},get slowing(){return hurt>.71},get title(){return L[0]},get guide(){return L[5]},get speak(){return L[1]}}
}
