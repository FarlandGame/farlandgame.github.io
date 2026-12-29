import {resetCycle} from './grove-cycle.mjs';
import {makeChestFilm,bankChest} from './grove-gift.mjs?v=49';
import {cofferWords,sprigName} from './grove-petal.mjs?v=49';
import {trapHero,trapStrike,noKeyTitle} from './grove-snare.mjs';
import {makeTimber} from './grove-timber.mjs';
import {horizon,air,prefetch,haze,shelf} from './grove-ravine.mjs';
import {shadeView} from './grove-shade.mjs';
import {undercroft,tumble,descent,landing,hitTime,slamTime,fallCues,revive,warmShaft} from './grove-drop.mjs';

const {sin,cos,PI,max,min,abs,floor,exp}=Math,span=1420,start=1544,end=-78,chestX=end-109;
const openingCues=[[1.1,'hinge'],[2,'unfurl'],[6.4,'gather']];
const trapCues=[[.34,'ratchet'],[.93,'piston'],[trapStrike,'crush'],[trapStrike+.58,'vent']];
const clamp=(v,a=0,b=1)=>max(a,min(v,b));
const smooth=v=>{const q=clamp(v);return q*q*(3-2*q)};
const captions={
 fa:['به چپ حرکت کن','تعادل','برگشت به جنگل','به سمت راست برگرد'],
 en:['Move left','Balance','Return to the forest','Head back right'],
 es:['Ve a la izquierda','Equilibrio','Volver al bosque','Vuelve a la derecha'],
 ru:['Иди влево','Баланс','Вернуться в лес','Вернись направо'],
 ja:['左へ進む','バランス','森へ戻る','右へ戻る'],
 ko:['왼쪽으로 이동','균형','숲으로 돌아가기','오른쪽으로 돌아가기'],
 zh:['向左移动','平衡','返回森林','向右返回']
};
function rect(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(c,p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function face(c,f,...p){path(c,p);c.fillStyle=f;c.fill()}
function stroke(c,f,w,...p){path(c,p);c.lineWidth=w;c.strokeStyle=f;c.stroke()}

let pending=false;
export function warmBridge(){
 if(pending||typeof document==='undefined')return;
 pending=true;prefetch();warmShaft();
 const {warm}=makeTimber({span,reduced:false});
 if(globalThis.requestIdleCallback)requestIdleCallback(warm,{timeout:320});
 else setTimeout(warm,12)
}
export function makeBridge({lang='en',reduced=false,cue=()=>{},announce=()=>{},hero,arriving=false,beside=false,hasKey=false,memory={greenKey:hasKey}}={}){
 warmBridge();
 const {timber,anchor}=makeTimber({span,reduced});
 const text=captions[lang]||captions.en;
 const touch=globalThis.matchMedia?.("(pointer: coarse)")?.matches;
 const chestText=cofferWords[lang]||cofferWords.en;
 const near=()=>x<=end+31;
 let film=null,thanks=0;
 let x=beside?end:start,t=0,faceDir=-1.34,stride=0,speed=0,wind=0,sway=0,velocity=0;
 let mode='',age=0,result='',foot=0;
 // Bridge coordinates remain fixed for the balance simulation. Only the safe
 // approach on the right bank extends beyond the edge of the shot.
 let bank=arriving?1:0,departing=false;
 function leave(){departing=true;arriving=false}
 const progress=()=>(start-x)/(start-end);
 const onRope=()=>x>0&&x<span;
 function step(dt,dx=0,dy=0){
  if(result)return;
  t+=dt;thanks=max(0,thanks-dt);
  if(mode==='gift'||mode==='trap'){
   const prev=age;age+=dt;
   for(const [at,sound] of mode==='gift'?openingCues:trapCues)if(prev<at&&age>=at)cue(sound);
   if(mode==='trap'){
    if(prev<trapStrike&&age>=trapStrike)announce(chestText[1]);
    if(age>=4.3)result='no-key'
   }else{
    if(prev<6.6&&age>=6.6){memory.lilac=true;announce(chestText[2])}
    if(age>=7.55){film=null;mode='';age=0;thanks=1.64}
   }
   return
  }
  if(mode==='fall'){
   const prev=age;age+=dt;
   for(const [at,sound] of fallCues)if(prev<at&&age>=at)cue(sound);
   if(age>=revive)result='fall';
   return
  }
  if(arriving||departing||dx>.1&&x===start){
   if(dx>.1)leave();
   else if(dx<-.1&&departing){arriving=true;departing=false}
   const dir=departing?1:-1;
   faceDir+= (dir*1.34-faceDir)*min(1,dt*24);
   bank=clamp(bank+dir*dt/(reduced?.42:1.08));
   speed=.91;stride+=dt*(reduced?16:21);
   if(stride-foot>PI){foot=stride;cue('step')}
   if(bank===0)arriving=false;
   if(bank===1&&departing)result='back';
   return
  }
  // Use small substeps so an identical gust is recoverable on slower displays.
  const length=max(1,Math.hypot(dx,dy)),vx=dx/length,vy=dy/length;
  let remain=dt;
  while(remain>0){
   const d=min(remain,1/90),prev=x;remain-=d;
   x=clamp(x+d*177*vx,end,start);
   const dist=abs(x-prev);
   if(dist>.001)faceDir+=(Math.sign(vx)*1.34-faceDir)*min(1,16*d);
   stride+=dist*.084;
   speed+=((dist>.001?.83:0)-speed)*min(1,d*15);
   if(stride-foot>PI){foot=stride;cue(onRope()?'wood':'step')}
   if(!onRope()){sway=velocity=wind=0;continue}
   wind+=d;
   const gust=1.7*sin(wind*1.39+.35)+.6*sin(wind*2.7+.9);
   velocity+=(gust+.58*sway+3.1*vy-2.4*velocity)*d;
   const old=sway;sway+=velocity*d;
   if(abs(old)<.76&&abs(sway)>=.76)cue('wood');
   if(abs(sway)>=1){
    sway=Math.sign(sway);mode='fall';speed=0;cue('drop');return
   }
  }
 }
 function interact(){
  if(mode||result||arriving||departing)return false;
  if(x>span+40){leave();return true}
  if(!near()||memory.lilac)return false;
  speed=age=0;faceDir=-1.34;
  mode=memory.greenKey?'gift':'trap';
  // Invalidate the crown at the instant of the attempt. Leaving the
  // animation early must not let a stale invitation reopen the second map.
  if(!memory.greenKey)resetCycle();
  cue(memory.greenKey?'latch':'locked');
  return true
 }
 function sag(a){
  const n=clamp(a/span);
  // A boot depresses the rope. Release that weight at the slip and let a
  // damped wave travel to the posts while the camera falls below the deck.
  const delta=abs(x-a),bell=sin(PI*n),load=max(0,1-delta/174);
  if(reduced)return 384*n*(1-n)+7*load*bell;
  const slip=max(0,age-delta/535);
  const pressure=slip?cos(slip*18)*exp(-slip*5):1;
  const footfall=mode?0:1.9*speed*abs(sin(stride));
  return 4*n*(1-n)*(96+sin(t*3.84)*2.3+sway*8*pressure)+
   (7+footfall)*load*bell*pressure
 }
 // Rain gathers on the fibres. A hard step scatters it outward.
 function spray(c,left,right,falling){
  c.save();
  const a=max(0,floor(left/51)),b=min(27,floor(right/51));
  for(let j=a;j<=b;j++){
   const u=(t*(.62+.07*(j%6))+j*.707)%1;
   const dx=j*51+13,dy=sag(dx);
   c.globalAlpha=.54*(1-u*u);
   const f=clamp((u-.36)*1.74),y=dy+24+f*f*130;
   stroke(c,j%3?'#cee5ef':'#ffda9c',1.13,dx,y,dx+.6,y+f*8+1.8)
  }
  if(falling&&age<1.2){
   c.translate(x,sag(x)+12);
   for(let j=0;j<37;j++){
    const a=age-j%9*.012;
    if(a<0)continue;
    const b=(j%2?1:-1)*(13+j%11*7);
    const u=b*(.14+a),v=440*a*a-(j%8)*17*a;
    c.globalAlpha=.86*(1-clamp(a/1.05));
    stroke(c,j%3?'#bcdae5':'#ebb672',.72+j%3*.36,u,v,u-b*.035,v-18*a+2)
   }
  }
  c.restore()
 }
 function hud(c,w,h){
  if(mode||departing||arriving||near()&&!memory.lilac)return;
  const amber='#ffe1a3',red='#ff7766',pale='#fff6d7';
  const k=min(1.22,w/360,max(.74,h/680));
  c.save();c.translate(w/2,Math.max(w<510?91:64,h*.112));c.scale(k,k);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 15px Vazirmatn, Tahoma, sans-serif';
  c.shadowBlur=4;c.shadowColor='#000';
  c.fillStyle=pale;c.direction=lang==='fa'?'rtl':'ltr';
  if(thanks>0&&x<0){
   c.fillStyle='#edceff';c.font='bold 18px Vazirmatn,Tahoma,sans-serif';
   c.fillText(sprigName(lang)+'  ✓',0,-12);c.restore();return
  }
  c.fillText(onRope()?text[1]:x<0&&memory.lilac?text[3]:text[0],0,-23);
  c.direction='ltr';
  if(!onRope()){
   c.fillStyle=amber;c.fillText(x<0&&memory.lilac?(touch?'⟶':'D   →'):(touch?'⟵':'←   A'),0,2);c.restore();return
  }
  c.shadowBlur=0;face(c,'#0c0e21cf',-120,0,-110,-9,110,-9,120,0,110,9,-110,9);
  const warn=abs(sway)>.7;
  for(let i=-20;i<=20;i++){
   const z=i%4===0?5:2;
   rect(c,i*5.4-.8,-z,1.6,z*2,abs(i)>=15?red:(abs(i)<6?'#80f9d0':amber))
  }
  c.font='bold 16px monospace';
  for(let d of [-1,1]){
   const selected=d*sway<-.14;
   face(c,'#0b0c229c',d*118,0,d*127,-11,d*160,-11,d*167,0,d*160,11,d*127,11);
   c.fillStyle=selected?(warn?red:pale):'#d5cedf';
   c.fillText(touch?(d<0?'↑':'↓'):(d<0?'W ↑':'↓ S'),d*144,0);
   if(selected)stroke(c,c.fillStyle,1.5,d*131,12,d*157,12)
  }
  c.translate(108*sway,0);
  haze(c,0,0,20,23,warn?'#ff5836ed':'#ded4ffbc');
  face(c,'#101628',-9,0,0,-15,9,0,0,15);face(c,warn?red:pale,-7,0,0,-12,7,0,0,12);
  c.restore()
 }

 function draw(c,w,h){
  if(!(w>0&&h>0))return;
  const gifting=mode==='gift',trapped=mode==='trap',falling=mode==='fall',depth=falling?descent(age):0;
  const impact=falling?max(0,age-hitTime):0,strike=falling?age-slamTime:-slamTime;
  const chasm=sag(x),release=clamp(x,116,span-116);
  const base=min(h/502,w/400);
  // Push in as the ram cocks. A short kick opens the frame at the strike,
  // leaving room for the broken crown and the final plume of characters.
  const follow=smooth((depth-.28)/.72);
  const pressure=trapped&&!reduced?smooth(age/1.12)*(.57-.13*smooth((age-trapStrike)/.16)):0;
  const zoom=pressure+.59*follow+.64*smooth(((falling?age:0)-hitTime+.2)/1.29)-.43*smooth(strike/.15)+.14*smooth((strike-.27)/1.3);
  const focus=smooth((118-x)/175)*(falling?1-follow:1);
  const jolt=trapped&&age>=trapStrike&&!reduced?min(17,h*.021)*exp(-(age-trapStrike)*11):0;
  const k=base*(1+min(1,w/(h*.96))*(reduced?.22*follow:zoom));
  const vw=w/k,vh=h/k,seek=x-min(vw*.095,104)*clamp((x+56)/225);
  const camX=seek+(falling?(release-seek)*smooth(age/1.57):0)-focus*(44-20*pressure);
  const giftStage=gifting?[w*.5+(chestX-camX)*k,h*.603,k,w*.5+(x-camX)*k,h*.603-57*k]:null;
  if(gifting){
   film??=makeChestFilm(reduced);
   // Do not render the terrain underneath the opaque close-up.
   if(age>.72&&age<6.27){film(c,w,h,age,giftStage);return}
  }
  // Feet occupy the lower third of the frame. The lens follows the actual
  // falling arc and eases into a close-up before the pieces lift away.
  const camY=chasm-vh*.103+depth*(landing-chasm+vh*.103)
     -pressure*min(86,vh*.24)-follow*min(49,vh*.167)-smooth((strike-.26)/1.76)*min(56,vh*.195);
  const shake=reduced?0:jolt+(impact>0?exp(-impact*15)*5:0)
     +(strike>=-.45&&strike<0?(1.2+2.6*exp(-(strike+.45)*28))*min(1,h/660):0)
     +(strike>0?exp(-strike*10)*min(22,h*.03):0);
  const clock=reduced?0:t;
  c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.lineJoin='round';
  horizon(c,w,h,progress(),depth,clock,reduced);
  c.save();c.translate(w*.5+shake*sin(age*109),h*.5+shake*cos(age*98));c.scale(k,k);c.translate(-camX,-camY);
  const left=camX-vw/2-26,right=camX+vw/2+26;
  if(depth>0)undercroft(c,release,camY,vw,vh,depth,age,reduced);
  if(left<133){shelf(c,vw,clock,false);anchor(c,0,clock)}
  if(right>span-133){
   c.save();c.translate(span,0);c.scale(-1,1);shelf(c,vw,clock,true);c.restore();anchor(c,span,clock)
  }
  const seeDeck=camY-vh/2<246;
  if(seeDeck){
   timber(c,left,right,false,sag,clock,sway);
   if(!reduced)spray(c,left,right,falling)
  }
  if(!gifting&&left<chestX+70&&seeDeck)bankChest(c,chestX,clock,memory.lilac,trapped?age:0,reduced);
  if(falling){
   if(seeDeck)timber(c,left,right,true,sag,clock,sway);
   tumble(c,{hero,x,ground:chasm,age,depth,sway,t,release,reduced,stride,angle:faceDir,half:vw*.65+84,visible:camY+vh*.5>landing-150})
  }else{
   const footX=x+bank*(camX+vw/2+48-x);
   haze(c,footX,chasm+4,36,7,'#080216ed');
   c.save();c.translate(footX,chasm-1);c.rotate((reduced?.08:.31)*sway);
   haze(c,0,-42,74,79,'#7134d490');
   if(trapped)trapHero(c,hero,age,clock,reduced);
   else hero(c,clock,faceDir,stride,speed,1,{crowned:true,swing:0});
   c.restore();
   timber(c,left,right,true,sag,clock,sway)
  }
  c.restore();
  if(!reduced&&depth<.93){
   c.save();c.globalAlpha=1-smooth((depth-.54)/.39);
   air(c,w,h,t,wind?sin(wind*1.39+.35):0,falling?smooth(age)*smooth((hitTime-age)*3):0,depth);
   c.restore()
  }
  shadeView(c,w,h);
  if(strike>1.35){
   c.save();c.globalAlpha=smooth((strike-1.35)/.76);
   haze(c,w*.5,h*.37,w*.59,h*.64,'#7040ba79');c.restore()
  }
  if(gifting)film(c,w,h,age,giftStage);
  if(trapped)noKeyTitle(c,w,h,age,chestText[1],lang,reduced);
  hud(c,w,h);c.restore()
 }
 return {step,interact,draw,get progress(){return progress()},get balance(){return sway},
  get falling(){return mode==='fall'},get result(){return result},
  get cinematic(){return mode==='gift'||mode==='trap'},
  get canInspect(){return x<0&&!mode&&!result},
  get prompt(){return mode||result||arriving||departing?'':x>span+40?text[2]:near()&&!memory.lilac?chestText[0]:''}}
}
