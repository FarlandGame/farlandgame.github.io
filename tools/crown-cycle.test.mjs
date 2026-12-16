import test from 'node:test';
import assert from 'node:assert/strict';
import {beginVisit,resetCycle} from '../dist/grove-cycle.mjs';

test('An ordinary return, an unused gold key and a refusal without gold do not unlock the return',()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=first.greenKey=true;
 const second=beginVisit();
 assert(!second.crowned&&!second.goldenKey&&!second.greenKey);
 second.refuseAfterCoronation();
 assert(!beginVisit().crowned)
});
for(const mask of [0,1,2,3])test('A crowned return transfers exactly the unspent keys, mask '+mask,()=>{
 resetCycle();
 const first=beginVisit();
 first.goldenKey=true;
 first.violetKey=!!(mask&1);first.greenKey=!!(mask&2);
 first.path='FLOWER';first.note='not inventory';
 first.refuseAfterCoronation();
 for(let i=0;i<2;i++){
  const v=beginVisit();
  assert(v.crowned&&!v.goldenKey);
  assert.equal(v.violetKey,!!(mask&1));assert.equal(v.greenKey,!!(mask&2));
  assert.equal(v.path,'');assert.equal(v.note,null);
 }
 resetCycle();
 const next=beginVisit();
 assert(!next.crowned&&!next.goldenKey&&!next.violetKey&&!next.greenKey)
});
