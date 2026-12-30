// The house has drowned. No permanent unlocks or second checkpoint on this shore.
const {abs,min,max,hypot,sin,PI}=Math;
export const breaks=[768,1570,1976,2830];
export const gapWidth=111,shore=3310;
const limit=(x,a,b)=>min(b,max(a,x));
export const sealNames=['keeper','hunter','regent'];
export const nightTime=6.2;
function guardian(kind,home,life){
 return {kind,home,x:home,z:0,life,max:life,age:0,phase:'sleep',flash:0,attack:0,aim:0,lock:0,serial:0}
}
export function tideRun({emit=()=>{},last=false,ending=0}={}){
 // The public state is also the renderer's single source of truth.
 const s={time:0,revives:last?0:9,revived:0,cause:'',mode:'wake',age:0,ending,
  particles:[],damage:0,quake:0,freeze:0,pulse:0,jump:null,hero:null,enemy:null,result:''};
 let foot,serial,buffer,edge,wanted,shout;
 function reset(){
  s.hero={x:0,z:0,angle:1.45,stride:0,speed:0,height:0,life:3,immune:0,swing:0,cool:0,chain:0};
  s.enemies=[guardian(0,421,3),guardian(1,1232,4),guardian(2,2425,6)];
  s.particles.length=0;s.mode='wake';s.age=s.damage=s.quake=s.freeze=s.pulse=s.wet=s.sink=0;
  s.jump=s.enemy=null;s.cleared=0;
  foot=serial=buffer=wanted=0;edge=shout=-1;
 }
 function phase(m){s.mode=m;s.age=0}
 function spray(x,z,y,palette,count,speed){
  for(let i=0;i<count;i++){
   const a=i*2.4+s.time,f=.48+.52*sin(182.57*i+22*s.time)**2;
   s.particles.push({x,z,y,vx:Math.cos(a)*speed*f,vz:sin(a)*speed*f*.36,vy:(.27+f)*speed,life:0,
    until:.32+f*.57,turn:i,color:palette[i%palette.length]});
  }
 }
 const gold=['#fff2ab','#ffaf42','#fffbea','#ff7321'],foam=['#ffd0bb','#ee4863','#ff96a4'],shade=['#e6faff','#bdfceb','#509bb4','#967fe3'];
 function event(code,amount=0){emit(code,amount)}
 function defeat(reason){
  if(s.mode!=='walk'&&s.mode!=='wake')return;
  s.cause=reason;phase('sink');s.hero.swing=s.hero.speed=0;
  event('undertow');event('down');
  spray(s.hero.x,s.hero.z,4,foam,23,121);
 }
 function hurt(reason){
  const p=s.hero;
  if(p.immune>0||s.jump||s.mode!=='walk')return;
  s.damage=.42;s.quake=.21;p.immune=1.36;p.life--;
  spray(p.x,p.z,38,gold,16,71);event('bump');
  if(p.life===0)defeat(reason)
 }
 function jump(){
  if(s.mode!=='walk'||s.jump)return false;
  if(s.hero.x>=shore-58&&s.cleared===3){phase('leaving');event('drop');return true}
  const x=breaks.find(b=>b>=s.hero.x&&b-s.hero.x<=101);
  if(x===undefined)return false;
  s.jump={age:0,from:s.hero.x,to:x+gapWidth+29};s.hero.swing=0;
  event('wind');return true
 }
 function swing(g,d){
  const p=s.hero;
  if(p.swing>0){
   p.swing+=d/.476;
   if(p.swing>=1)p.swing=0;
  }
  if(wanted)buffer=.154;else buffer=max(0,buffer-d);
  if(!p.swing&&buffer>0&&p.cool<=0){
   buffer=0;p.swing=.001;serial++;event('slash');
   p.chain=p.chain%3+1;p.cool=p.chain===3?.79:.48
  }
  if(!g||g.life<=0||g.phase==='sleep'||g.phase==='rise'||p.swing<.205||p.swing>.68||g.serial===serial)return;
  if(g.x-p.x>110+5*g.kind||g.x<p.x-4||abs(g.z-p.z)>35)return;
  g.serial=serial;g.flash=.195;s.freeze=.048;s.quake=.115;
  if(g.phase==='guard'){event('ratchet');spray(g.x-34,g.z,48,shade,13,91);return}
  g.life--;event('clash');spray(g.x-13,g.z,38+g.kind*9,gold,16,109);
  if(!g.life){
   g.phase='dissolve';g.age=0;s.cleared++;s.pulse=.64;s.enemy=null;
   spray(g.x,g.z,54,shade,39,139);event('burst');
   if(s.cleared===3)event('open')
  }else if(g.kind===2&&g.life===3){
   g.phase='guard';g.age=0;g.z=0;event('anvil')
  }else if(g.kind===0&&g.phase==='tell'&&g.age<.5){
   g.age=.06
  }
 }
 function updateGuardian(g,d){
  const p=s.hero;g.age+=d;g.flash=max(0,g.flash-d);
  const dx=g.x-p.x;
  if(g.phase==='sleep'){
   if(dx>236)return;
   g.phase='rise';g.age=0;s.enemy=g;event('undertow');event('alert',g.kind);
   spray(g.x,g.z,5,foam,20,108)
  }else if(g.phase==='rise'){
   if(g.age>.78){g.phase='stalk';g.age=0}
  }else if(g.phase==='stalk'){
   if(dx>83+g.kind*5)g.x-=d*(g.kind===1?120:77);
   if(dx<59)g.x=min(g.home+82,g.x+d*51);
   g.z+=limit(p.z-g.z,-51*d,51*d);
   if(dx<139&&g.age>.18){
    g.phase='tell';g.age=0;g.aim=p.z;g.lock=g.x;
    g.warning=[1.14,.91,g.life<=3?.81:1.04][g.kind];event('growl')
   }
  }else if(g.phase==='tell'){
   if(g.age<.19)g.aim=p.z;
   if(g.age>=g.warning){
    g.phase='strike';g.age=0;g.attack++;event('slash');
    if(g.kind===2)s.quake=.16
   }
  }else if(g.phase==='strike'){
   const reach=129+g.kind*17;
   if(g.age<=.23&&dx<reach&&abs(p.z-g.aim)<[25,30,34][g.kind])hurt('shadow');
   if(g.age>.33){g.phase='recover';g.age=0;event('splash');spray(g.x-87,g.aim,2,foam,12,83)}
  }else if(g.phase==='recover'){
   if(g.age>[.99,.81,.71][g.kind]){g.phase='stalk';g.age=0}
  }else if(g.phase==='guard'&&g.age>.95){
   g.phase='tell';g.age=0;g.warning=.88;g.aim=p.z;event('growl')
  }
  // Keep every pursuit inside its own flooded terrace.
  g.x=max(g.home-165,g.x)
 }
 function walk(d,dx,dy){
  const p=s.hero;
  if(s.jump){
   const j=s.jump; j.age+=d;
   const t=min(1,j.age/.78);
   p.x=j.from+(j.to-j.from)*t;p.height=86*4*t*(1-t);
   p.stride+=d*13;p.speed=.55;s.sink=0;
   if(t>=1){s.jump=null;event('splash');spray(p.x,p.z,4,foam,14,78)}
   return
  }
  p.cool-=d;p.immune=max(0,p.immune-d);
  const g=s.enemies[s.cleared];
  const len=max(1,hypot(dx,dy)),from=p.x,old=p.z;
  const reach=g?g.x-46:shore,backs=breaks.filter(x=>x+gapWidth<p.x);
  const floor=backs.length?backs[backs.length-1]+gapWidth+6:-61;
  const ahead=breaks.find(x=>x>=p.x);
  p.x=limit(p.x+dx/len*d*167,floor,min(reach,ahead??shore));
  p.z=limit(p.z+dy/len*d*131,-49,49);
  if(ahead!==undefined&&ahead-p.x<101&&shout!==ahead){event('edge');shout=ahead}
  if(ahead!==undefined&&p.x>=ahead-.1){
   if(edge!==ahead){edge=ahead;event('wood')}
   s.sink+=d;
   if(s.sink>=1.8){defeat('gap');return}
  }else{s.sink=max(0,s.sink-3*d);edge=-1}
  const length=hypot(p.x-from,p.z-old);
  p.speed+=(min(1,length/(d*166))-p.speed)*min(1,d*18);
  p.angle+=((s.enemy||dx>=-.08?1.32:-1.32)-p.angle)*min(1,d*13);
  p.stride+=length*.075;
  if((foot+=length)>43){foot=0;event('splash');spray(p.x,p.z,2,foam,5,45)}
  if(g)updateGuardian(g,d);
  if(s.mode!=='walk')return;
  swing(g,d);
  if(g?.phase==='guard')s.wet=max(0,s.wet-d);
 }
 function tick(d,dx,dy){
  if(s.freeze>0){s.freeze-=d;return}
  s.time+=d;const prev=s.age;s.age+=d;
  s.quake=max(0,s.quake-d);s.damage=max(0,s.damage-d);s.pulse=max(0,s.pulse-d);
  for(let i=s.particles.length-1;i>=0;i--){
   const p=s.particles[i];p.life+=d;
   if(p.life>p.until){s.particles.splice(i,1);continue}
   p.x+=p.vx*d;p.z+=p.vz*d;p.y+=p.vy*d;p.vy-=382*d;
  }
  for(const g of s.enemies)if(g.phase==='dissolve')g.age+=d;
  if(s.mode==='wake'){
   if(s.age>.84){phase('walk');event('start')}
  }else if(s.mode==='sink'){
   if(prev<.45&&s.age>=.45)event('lament');
   if(s.age>2.36){
    if(s.revives>0){s.revives--;s.revived++;reset();event('wake');event('retry')}
    else{phase('night');event('wake');event('last')}
   }
  }else if(s.mode==='night'){
   for(const [a,fx] of [[1.91,'strain'],[2.86,'wind'],[3.67,['burst','undertow','anvil'][ending]],[4.04,'lament']])if(prev<a&&s.age>=a)event(fx);
   if(s.age>nightTime)s.result='lost'
  }else if(s.mode==='leaving'){
   if(prev<.45&&s.age>=.45)event('undertow');
   if(s.age>1.15)s.result='leap'
  }else walk(d,dx,dy)
 }
 reset();if(last)defeat('shadow');
 return {s,interact:jump,
  step(dt,dx=0,dy=0,attack=false){
   wanted=attack;
   if(attack&&s.mode==='walk')buffer=.19;
   while(dt>1e-7&&!s.result){const d=min(dt,1/100);tick(d,dx,dy);dt-=d}
  },
  get action(){
   if(s.mode!=='walk'||s.jump)return '';
   if(s.hero.x>=shore-58&&s.cleared===3)return 'abyss';
   return breaks.some(x=>x>=s.hero.x&&x-s.hero.x<=101)?'jump':''
  }}
}
