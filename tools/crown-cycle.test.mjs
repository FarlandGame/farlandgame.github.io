import test from 'node:test';
import assert from 'node:assert/strict';
import {beginVisit,resetCycle,violetOffer} from '../dist/grove-cycle.mjs';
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
 assert.equal(second.violetKey,first.violetKey);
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
 assert(preview.crowned&&preview.violetKey);
 assert(!preview.goldenKey&&!preview.greenKey);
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
 assert(preview.crowned&&preview.violetKey&&!preview.greenKey);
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
