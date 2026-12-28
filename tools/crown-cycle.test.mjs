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
test('Every locale presents one authored greeting and a final choice',()=>{
 for(const lang of ['fa','en','ja','ru','es','ko','zh']){
  const lines=words(lang).dialogue;
  assert.deepEqual(words(lang).dialogue,lines);
  assert.equal(lines.length,4);
  assert.match(lines.at(-1),/[?؟？]$/u);
 }
 assert.equal(words('fa').dialogue.join(' '),'درود بر تو ای ماجراجو. میبینم که به منطقه من اومدی و منو پیدا کردی. خوبه خوشحالم که اینجا میبینم. دوست دارم بدونم چه حسی داره وقتی داری با خالق این جهان صحبت میکنی. خب بگو ببینم میخوای وارد سایت بشی یا فقط منو نگاه کنی؟')
});
