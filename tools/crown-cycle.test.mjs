import test from 'node:test';
import assert from 'node:assert/strict';
import {beginVisit,resetCycle,violetOffer,ruinChance} from '../dist/grove-cycle.mjs';
import {words} from '../dist/quest-lines.mjs';

test('Nothing is inherited by walking away, even with all three keys',()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=first.greenKey=first.violetKey=true;
 assert.equal(violetOffer(),null);
 const second=beginVisit(true);
 assert(!second.crowned&&!second.goldenKey&&!second.greenKey&&!second.violetKey)
});
for(const mask of Array.from({length:16},(_,i)=>i))test('Check gold, coronation, violet and green on refusal, mask '+mask,()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=!!(mask&1); first.violetKey=!!(mask&4); first.greenKey=!!(mask&8);
 first.path='FLOWER';first.note='not inventory';
 first.refuse(!!(mask&2));
 const unlocked=(mask&7)===7;
 assert.equal(violetOffer().available,unlocked);
 assert.equal(beginVisit().crowned,false);
 const second=beginVisit(true);
 assert.equal(second.crowned,unlocked);
 assert.equal(second.violetKey,!unlocked&&first.violetKey);
 assert.equal(second.greenKey,first.greenKey);
 assert(!second.goldenKey);
 assert.equal(second.path,'');assert.equal(second.note,null);
 second.refuse(false);
 assert.equal(beginVisit(true).crowned,unlocked);
 resetCycle();
 const next=beginVisit(true);
 assert(!next.crowned&&!next.goldenKey&&!next.violetKey&&!next.greenKey)
});
test('Can seek the missing key in a second ordinary playthrough',()=>{
 resetCycle();
 const first=beginVisit();first.goldenKey=true;first.refuse(true);
 assert(!violetOffer().available);
 const next=beginVisit();next.violetKey=true;
 assert(!violetOffer().available);
 next.refuse(false);
 assert(beginVisit(true).crowned);
 resetCycle()
});
test('A direct key film ends in a playable crown preview without unlocking the normal gate',()=>{
 resetCycle();
 const preview=beginVisit(true,true);
 assert(preview.crowned&&!preview.violetKey);
 assert(!preview.goldenKey&&preview.greenKey);
 preview.goldenKey=preview.greenKey=true;
 preview.refuse(true);
 assert.equal(violetOffer(),null);
 const next=beginVisit(true);
 assert(!next.crowned&&!next.violetKey&&!next.greenKey&&!next.goldenKey)
});
test('A preview cannot read or overwrite a real inventory or coronation',()=>{
 resetCycle();
 const visit=beginVisit();
 visit.goldenKey=visit.greenKey=true;
 visit.refuse(true);
 const preview=beginVisit(true,true);
 assert(preview.crowned&&!preview.violetKey&&preview.greenKey);
 preview.refuse(false);
 assert.deepEqual(violetOffer(),{coronation:true,violetKey:false,available:false});
 const next=beginVisit(true);
 assert(!next.crowned&&!next.violetKey&&next.greenKey);
 resetCycle()
});
test('Every locale presents one authored greeting and a final choice',()=>{
 for(const lang of ['fa','en','ja','ru','es','ko','zh']){
  const lines=words(lang).dialogue;
  assert.deepEqual(words(lang).dialogue,lines);
  assert.equal(lines.length,4);
  if(lang!=='fa')assert.match(lines.at(-1),/[?؟？]$/u);
 }
 assert.equal(words('fa').dialogue.join(' '),'درود بر تو ای ماجراجو. میبینم که به منطقه من اومدی و منو پیدا کردی. خوبه خوشحالم که اینجا میبینم. دوست دارم بدونم چه حسی داره وقتی داری با خالق این جهان صحبت میکنی. خب میخوای وارد سایت بشی یا فقط منو نگاه کنی')
});

import {makeNavigation} from '../dist/grove-path.mjs';
test('The moonlit center can be waded through or targeted from either bank',()=>{
 const lake=[315,-416],nav=makeNavigation({
  depth:(x,y)=>1-Math.hypot((x-315)/700,(y+416)/360),
  obstacles:[{x:315,y:-950,r:25}]
 });
 for(let n=-360;n<=360;n+=4)assert.ok(nav.pass(315,-416+n,false));
 for(const edge of [[315,-800],[315,0],[-410,-416],[1040,-416]]){
  assert.deepEqual(nav.walk(...edge,...lake,false),[lake]);
  assert.deepEqual(nav.walk(...lake,...edge,false),[edge])
 }
 assert.ok(!nav.pass(315,-950,false));
 assert.ok(!nav.pass(440,-1900,false))
});

import {returnTimeline} from '../dist/grove-return.mjs';
test('All violet return lengths keep the fault, recovery, keypress and final cut in sync',t=>{
 for(let i=0;i<15;i++){
  t.mock.method(Math,'random',()=>(i+.5)/15);
  const reel=returnTimeline();
  t.mock.restoreAll();
  assert.equal(reel.seconds,16+i);
  assert.deepEqual(reel.cues.map(([,name])=>name),['scan','bolt','fault','recover','gate','press']);
  const stamps=reel.cues.map(([time])=>time);
  assert.ok(stamps.every((time,index)=>time<reel.seconds&&time>(stamps[index-1]??0)));
  const interrupted=reel.at((stamps[2]+stamps[3])/2);
  assert.equal(interrupted.stage,2);assert.equal(interrupted.fault,1);
  const restored=reel.at(stamps[4]);
  assert.equal(restored.stage,4);assert.equal(restored.fault,0);
  assert.ok(Math.abs(reel.at(stamps[5]).end)<1e-9);
  assert.equal(reel.at(stamps[5]).progress,1);
  assert.equal(reel.at(reel.seconds).stage,5)
 }
});

test('The curse is rolled only after two full defeats and is capped',()=>{
 assert.deepEqual(Array.from({length:16},(_,i)=>ruinChance(i)),[0,0,0,.09,.18,.27,.36,.45,.54,.63,.72,.81,.9,.99,1,1])
});
test('Opening the safe does not leak into a new visit or create a key',()=>{
 resetCycle();
 const first=beginVisit();first.goldenKey=first.violetKey=true;first.refuse(true);
 const next=beginVisit(true);assert(next.crowned&&!next.greenKey&&!next.safeOpened);
 next.safeOpened=true;assert.equal(beginVisit(true).safeOpened,false);
 resetCycle();assert.equal(violetOffer(),null);
});

import {makeBridge} from '../dist/grove-bridge.mjs';
import {lockedMessage} from '../dist/grove-snare.mjs';
import {makeHunt} from '../dist/grove-hunt.mjs';
import {cofferWords,sprigName} from '../dist/grove-petal.mjs';
import {inventoryTotal} from '../dist/quest-inventory.mjs';

for(const lang of ['fa','en','ja','ko','es','ru','zh']){
 test('The chest announces its outcome once and keeps the flower separate from keys in '+lang,()=>{
  const [prompt,,acquired]=cofferWords[lang],missing=lockedMessage(lang);
  const key=inventoryTotal(lang,1,false),flower=sprigName(lang);
  assert.equal(inventoryTotal(lang,0,true),flower);
  assert.equal(inventoryTotal(lang,1,true),key+' + '+flower);
  assert.ok(acquired.toLowerCase().includes(flower.toLowerCase()));
  for(const reduced of [false,true])for(const greenKey of [true,false]){
   const messages=[],memory={greenKey,lilac:false};
   const trial=makeBridge({lang,memory,reduced,beside:true,announce:text=>messages.push(text)});
   assert.equal(trial.prompt,prompt);
   trial.step(10);assert.ok(trial.interact());assert.ok(!trial.interact());
   trial.step(1);assert.deepEqual(messages,greenKey?[]:[missing]);
   trial.step(.7);assert.deepEqual(messages,greenKey?[]:[missing]);
   trial.step(4.79);assert.ok(!memory.lilac);
   trial.step(1.1);trial.step(10);
   assert.deepEqual(messages,[greenKey?acquired:missing]);
   assert.equal(memory.lilac,greenKey);
   assert.equal(trial.canInspect,true);
   assert.equal(!!memory.lockedChest,!greenKey)
  }
 })
}

test('The lock sends the traveller home with their current visit until the real ending',()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=first.violetKey=true;first.refuse(true);
 const memory=beginVisit(true);
 assert(memory.crowned&&!memory.greenKey&&violetOffer().available);
 const trial=makeBridge({memory,beside:true});
 trial.step(.1);assert.ok(violetOffer().available);
 trial.interact();trial.step(3);
 assert.equal(memory.lockedChest,true);assert.equal(trial.result,'');
 assert.equal(trial.interact(),false);
 assert.ok(violetOffer().available);resetCycle();
 assert.equal(violetOffer(),null);
 const fresh=beginVisit(true);
 assert(!fresh.crowned&&!fresh.goldenKey&&!fresh.greenKey&&!fresh.violetKey&&!fresh.lilac)
});
test('Unlocking the new chest does not start a later quest',()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=first.violetKey=first.greenKey=true;first.refuse(true);
 const memory=beginVisit(true);
 const trial=makeBridge({memory,beside:true});
 trial.interact();trial.step(8);
 assert.ok(memory.lilac&&memory.greenKey&&!memory.safeOpened);
 assert.equal(makeBridge({memory,beside:true}).prompt,'');
 resetCycle();
 assert.equal(beginVisit().lilac,false)
});

for(const fps of [12,30,60,144]){
 function cross(bridge,dx){
  for(let i=0;i<12*fps;i++){
   const correct=Math.abs(bridge.balance)>.22?-Math.sign(bridge.balance):0;
   bridge.step(1/fps,dx,correct)
  }
 }
 test('The locked chest can be passed without interacting at '+fps+'fps',()=>{
  for(const hasKey of [true,false]){
   const trial=makeBridge({hasKey});
   cross(trial,-1);
   assert.equal(trial.progress,1);
   assert.equal(trial.prompt,'Open chest');
   cross(trial,1);
   trial.interact();trial.step(1.12);assert.equal(trial.result,'back')
  }
 });
 test('A single lilac is given on E only at the left cliff at '+fps+'fps',()=>{
  const cues=[],memory=beginVisit(false,true);
  const trial=makeBridge({lang:'fa',memory,cue:n=>cues.push(n)});
  for(let i=0;i<fps*2;i++)trial.step(1/fps,-1,0);
  assert.equal(trial.interact(),false);
  cross(trial,-1);
  assert.equal(trial.prompt,'باز کردن صندوق');
  cues.length=0;
  assert.ok(trial.interact());assert.equal(trial.canInspect,false);
  for(let i=0;i<fps*6;i++){
   trial.step(1/fps,1,1);trial.interact()
  }
  assert(!memory.lilac&&trial.cinematic);
  assert.equal(trial.progress,1);
  for(let i=0;i<fps*2;i++)trial.step(1/fps);
  assert.equal(trial.prompt,'');
  assert.ok(memory.greenKey&&memory.lilac&&trial.canInspect&&!trial.cinematic);
  assert.equal(trial.interact(),false);
  assert.deepEqual(cues,['latch','hinge','unfurl','gather']);
  assert.equal(makeBridge({memory,beside:true}).interact(),false);
  cross(trial,1);
  trial.interact();trial.step(1.12);assert.equal(trial.result,'lilac');
  assert(!beginVisit().lilac)
 });
 test('An unkeyed attempt requires a return crossing before the cabin quest at '+fps+'fps',()=>{
  const cues=[],memory=beginVisit(true);
  const trial=makeBridge({memory,beside:true,cue:n=>cues.push(n)});
  trial.step(8);assert.equal(trial.result,'');assert.equal(cues.length,0);
  trial.interact();
  for(let i=0;i<fps*3;i++){trial.step(1/fps);trial.interact()}
  assert(memory.lockedChest&&!memory.greenKey);assert.equal(trial.result,'');
  assert.deepEqual(cues,['locked','ratchet']);
  cross(trial,1);trial.interact();trial.step(1.12)
  assert.equal(trial.result,'no-key');assert(!memory.lilac);
  assert.ok(!cues.includes('crush'))
 });
 test('Uncorrected wind defeats the traveller at '+fps+'fps',()=>{
  const trial=makeBridge({hasKey:true});
  for(let i=0;i<12*fps;i++)trial.step(1/fps,-1,0);
  assert.equal(trial.result,'fall')
 });
 test('Hunt requires fighting, and a new run restores nine hearts at '+fps+'fps',()=>{
  for(const attack of [false,true]){
   const trial=makeHunt({});
   assert.equal(trial.hp,9);
   for(let i=0;i<36*fps;i++)trial.step(1/fps,1,0,attack);
   assert.equal(trial.result,attack?'won':'dead');
   assert.equal(trial.hp>0,attack)
  }
 })
}

import {opening} from '../dist/grove-press.mjs';
import {descent,hitTime,slamTime,revive} from '../dist/grove-drop.mjs';

test('The traveller descends continuously and lands before dispersing',()=>{
 assert.equal(descent(0),0);
 let last=0;
 for(let n=1;n<=10000;n++){
  const y=descent(n*hitTime/10000);
  assert.ok(y>=last && y<=1 && y-last<.001);
  last=y
 }
 assert.equal(last,1);
 const cues=[],trial=makeBridge({cue:name=>cues.push(name)});
 for(let i=0;i<600 && !trial.falling;i++)trial.step(1/60,-1,0);
 assert.ok(trial.falling);
 trial.interact();
 trial.step(hitTime-.01);
 assert.deepEqual(cues.slice(-2),['drop','ratchet']);
 trial.step(.02);
 assert.equal(cues.at(-1),'anvil');
 trial.step(revive-hitTime-.02);
 assert.deepEqual(cues.slice(-5),['piston','strain','crush','vent','lament']);
 assert.equal(trial.result,'');
 trial.step(.02);
 assert.equal(trial.result,'fall')
});

test('The load is visible before impact even if the first catch misses a frame',()=>{
 assert.equal(opening(-.76),104);
 assert.equal(opening(-.45),46);
 assert.equal(opening(-.14),29);
 for(let i=0;i<100;i++){
  let frames=0;
  for(let d=-.45+i/1200;d<0;d+=1/12){
   if(opening(d)<46&&opening(d)>12)frames++
  }
  assert.ok(frames>=4)
 }
});

test('The ram closes once on the strike, recoils, then retracts',()=>{
 assert.equal(opening(-1.16),100);
 assert.ok(slamTime>hitTime && revive>slamTime+1.36);
 let gap=opening(-.34);
 for(let n=-339;n<0;n++){
  const next=opening(n/1000);
  assert.ok(next>0 && next<gap);
  gap=next
 }
 assert.equal(opening(0),0);
 assert.ok(opening(.04)>0 && opening(.04)<6);
 assert.equal(opening(.54),0);
 assert.equal(opening(revive-slamTime),100)
});

for(const fps of [12,30,60,144])test('Forge cues follow the simulation once per fall at '+fps+'fps',()=>{
 for(const direction of [-1,1]){
  const events=[];
  let now=0;
  const trial=makeBridge({cue:name=>events.push([name,now])});
  for(let i=0;i<fps*5&&!trial.falling;i++)trial.step(1/fps,-1,direction);
  assert.ok(trial.falling);
  assert.equal(trial.prompt,'');
  for(let i=1;i<=6*fps;i++){
   now=i/fps;
   trial.interact();
   trial.step(1/fps,1,-direction)
  }
  assert.equal(trial.result,'fall');
  const cues=events.slice(events.findIndex(([name])=>name==='drop'));
  assert.deepEqual(cues.map(([name])=>name),['drop','ratchet','anvil','piston','strain','crush','vent','lament']);
  const times=[0,hitTime-.55,hitTime,hitTime+.4,hitTime+.71,slamTime,slamTime+.55,slamTime+.95];
  cues.forEach(([,at],i)=>assert.ok(at>=times[i]-1e-8 && at<=times[i]+1/fps+1e-8))
 }
});

test('A traveller walks in from the bank, can turn around, and can leave with E or by walking right',()=>{
 for(const reduced of [false,true]){
  for(const key of ['walk','interact']){
   const trial=makeBridge({lang:'fa',arriving:true,reduced});
   assert.equal(trial.prompt,'');
   for(let i=0;i<75;i++)trial.step(1/60);
   assert.equal(trial.prompt,'برگشت به جنگل');
   assert.equal(trial.progress,0);
   trial.step(.1,1);
   assert.equal(trial.prompt,'');
   assert.equal(trial.result,'');
   for(let j=0;j<9;j++)trial.step(1/60,-1);
   assert.equal(trial.result,'');
   assert.ok(trial.prompt);
   if(key==='walk')for(let j=0;j<12;j++)trial.step(.1,1);
   else {trial.interact();for(let j=0;j<12;j++)trial.step(.1)}
   assert.equal(trial.result,'back')
  }
 }
});
