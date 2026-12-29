import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn,move,portal,region,boundary,cloudLine} from '../dist/field-plan.mjs';
import {destinations,walkTo} from '../dist/field-path.mjs';

function follow(a,b){
  const pos={x:a[0],z:a[1]};
  const path=walkTo(pos,b);
  assert(path.length,'Missing path to '+b);
  for(const [x,z] of path){
    const dx=x-pos.x,dz=z-pos.z;
    move(pos,dx,dz);
    assert(Math.hypot(pos.x-x,pos.z-z)<.001,'Path cuts a corner at '+x+','+z);
  }
  assert.equal(region(pos),b);
  assert.equal(portal(pos),b==='gate');
}
for(const [start,a] of Object.entries({spawn,...destinations})){
  test('Every landmark can be reached from '+start,()=>{
    for(const key in destinations)follow(a,key);
  });
}
test('The gap and opening line up even without looking around',()=>{
  const pos={x:spawn[0],z:spawn[1]};
  move(pos,-Math.sin(.042)*31,Math.cos(.042)*31);
  assert(portal(pos));assert(pos.z<cloudLine(pos.x));
  move(pos,0,-12);assert(!portal(pos));
});
test('The curtain has two usable sides',()=>{
  const p={x:0,z:30};
  move(p,0,-12);
  assert(portal(p));assert(p.z>cloudLine(p.x));
});
test('A long movement stops at the wire',()=>{
  const pos={x:-12,z:-1};
  move(pos,0,9);assert(pos.z<6);
  assert(!portal(pos));
});
test('Sustained diagonal input stays within the perimeter',()=>{
  const pos={x:spawn[0],z:spawn[1]};
  const [x0,z0,x1,z1]=boundary;
  for(let i=0;i<64;i++){
    move(pos,Math.cos(i*1.03)*43,Math.sin(i*1.03)*46);
    assert(pos.x>x0&&pos.x<x1&&pos.z>z0&&pos.z<z1);
    follow([pos.x,pos.z],'gate');
  }
});
