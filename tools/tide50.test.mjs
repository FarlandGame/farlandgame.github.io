import test from 'node:test';
import assert from 'node:assert/strict';
import {tideRun,breaks,shore,gapWidth} from '../dist/grove-tide-rules.mjs';
import {mouthPose,eyePlane,blinkAt} from '../dist/quest-reckoning.mjs';
import {makeAvatar} from '../dist/quest-avatar.mjs';
import {words} from '../dist/quest-lines.mjs';
import {planter,gate} from '../dist/quest-meadow.mjs';
import {rockTime,rockCues} from '../dist/grove-rockfall.mjs';

for(const rate of [12,30,60,144]){
 test('The river is crossable using only movement, strike and leap at '+rate+' Hz',()=>{
  const events=[],trial=tideRun({emit:(cue,n)=>events.push([cue,n])}),s=trial.s;
  const leaps=[],alerts=[];
  let airtime=false,react=0;
  for(let i=0;i<rate*80&&!s.result;i++){
   const g=s.enemy;
   if(trial.action){
    if(trial.action==='jump')leaps.push(s.hero.x);
    assert(trial.interact());assert(!trial.interact())
   }
   const danger=g?.phase==='tell'&&g.age>.3||g?.phase==='strike';
   const dy=danger?-Math.sign(g.aim||-1):Math.abs(s.hero.z)>6?-Math.sign(s.hero.z):0;
   trial.step(1/rate,1,dy,true);
   if(s.jump&&s.hero.height>65)airtime=true;
   assert(s.hero.x<=shore&&s.hero.height>=0);
   if(g?.phase==='tell'&&!alerts.includes(g.kind))alerts.push(g.kind);
   if(danger)react++;
   assert.equal(s.revives,9)
  }
  assert.equal(s.result,'leap');assert.equal(s.cleared,3);
  assert.deepEqual(events.filter(e=>e[0]==='alert').map(e=>e[1]),[0,1,2]);
  assert.equal(events.filter(e=>e[0]==='open').length,1);
  assert(react>0&&airtime);assert.equal(leaps.length,breaks.length);
  for(let i=0;i<leaps.length;i++)assert.ok(breaks[i]-leaps[i]<=101&&leaps[i]<=breaks[i]);
 });
 test('An unarmed traveller gets exactly nine new attempts at the water at '+rate+' Hz',()=>{
  const events=[],trial=tideRun({emit:n=>events.push(n)}),s=trial.s;
  const returns=[];let washed=0;
  for(let i=0;i<rate*180&&!s.result;i++){
   const last=s.mode;
   trial.step(1/rate,1,0,false);
   if(last==='sink'&&s.mode==='wake'){
    returns.push(s.revives);assert.equal(s.hero.x,0);assert.equal(s.hero.z,0);
    assert.equal(s.cleared,0);assert.equal(s.hero.life,3);assert(!s.enemy)
   }
   if(last!=='sink'&&s.mode==='sink')washed++;
  }
  assert.deepEqual(returns,[8,7,6,5,4,3,2,1,0]);
  assert.equal(washed,10);
  assert.equal(9,s.revived);assert.equal(s.result,'lost');
  assert.equal(events.filter(n=>n==='last').length,1);
  assert.equal(events.filter(n=>n==='retry').length,9)
 })
}
test('The broken causeway gives time to step away and cannot be walked through',()=>{
 const s=tideRun(),run=s.s;
 for(let i=0;i<900&&run.hero.x<breaks[0];i++)s.step(1/60,1,0,true);
 assert.equal(s.action,'jump');
 s.step(1,1,0);assert.equal(run.mode,'walk');s.step(.55,-1,0);
 assert.equal(run.mode,'walk');assert.equal(run.sink,0);
 s.step(3,1,0);assert.equal(run.mode,'sink');assert.equal(run.cause,'gap');
 assert.equal(run.hero.x,breaks[0]);
 s.step(3);assert.equal(run.revives,8);assert.equal(run.hero.x,0);
 assert.equal(run.cleared,0);assert.ok(run.enemies.every(g=>g.life===g.max))
});
test('All three final dreams have a fixed endpoint and give no inventory',()=>{
 for(const ending of [0,1,2]){
  const trial=tideRun({last:true,ending});
  assert.equal(trial.s.mode,'sink');assert.equal(trial.interact(),false);
  trial.step(2.5);assert.equal(trial.s.mode,'night');
  trial.step(6.6);assert.equal(trial.s.result,'lost');
  assert.equal(trial.s.revives,0)
 }
});
test('The flower is within reach before the central gate. The rebuke and action have seven translations.',()=>{
 assert.equal(planter.x,gate.x);assert(planter.z<gate.z&&gate.z-planter.z>4);
 for(const lang of ['fa','en','ru','ja','es','ko','zh']){
  const t=words(lang);assert.ok(t.plant&&t.castles&&t.rebuke)
 }
 assert.ok(words('fa').rebuke.includes('کلید سبز'));
 assert.ok(rockCues.every(([at],i)=>at>0&&at<rockTime&&(!i||at>rockCues[i-1][0])));
 assert.ok(gapWidth>0&&breaks.at(-1)+gapWidth<shore);
});

test('Farland speaks by scaling the exact same connected 4 × 2 mark and rests between phrases',()=>{
 const reference=[[-2,-1],[2,-1],[2,-2],[1,-2],[1,-3],[-1,-3],[-1,-2],[-2,-2]];
 for(const reduced of [true,false]){
  const sample=t=>mouthPose(t,0,reduced);
  for(const t of [0,1.04,2.34,4.85,5.55,6.37,7.24,8.6,45])assert.deepEqual(sample(t),reference);
  for(const t of [.24,1.96,4.28,6.78])assert.ok(sample(t)[1][0]>2.28);
  for(let k=0;k<9*60;k++){
   const pose=sample(k/60),scale=pose[1][0]/2;
   assert.ok(scale>=1&&scale<=1.26);
   assert.deepEqual(pose,reference.map(([x,y])=>[x*scale,(y+2)*scale-2]));
   assert.deepEqual(mouthPose(k/60,1,reduced),reference)
  }
 }
});
test('Both upper lids descend to fixed lower edges and reopen between words',()=>{
 for(const side of [-1,1])for(const inner of [false,true]){
  const pose=t=>eyePlane(side,.55,blinkAt(t),inner);
  const wide=pose(0),closed=pose(.96);
  assert.deepEqual(wide,pose(1.12));
  assert.deepEqual(closed[0],closed[3]);assert.deepEqual(closed[1],closed[2]);
  for(const i of [0,1]){
   assert.ok(wide[i][1]>pose(.88)[i][1]&&pose(.88)[i][1]>closed[i][1]);
   assert.ok(closed[i][1]<pose(1.06)[i][1]&&pose(1.06)[i][1]<wide[i][1])
  }
  for(let k=0;k<17*60;k++){
   const eye=pose(k/60);
   assert.deepEqual(eye.slice(2),wide.slice(2));
   assert.ok(eye[0][1]>=eye[3][1]-1e-9&&eye[1][1]>=eye[2][1]-1e-9)
  }
 }
 for(const t of [.96,4.84,7.73,12.02,14.79]){
  assert.equal(blinkAt(t),1);assert.equal(blinkAt(t,1),0);assert.equal(blinkAt(t+16.84),1)
 }
});

test('A still camera in the meadow keeps the same mouth through a full blink',()=>{
 let frame;
 const layer={
  createImageData:(width,height)=>({width,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:image=>{frame=image}
 };
 const ctx={canvas:{height:400},save(){},restore(){},translate(){},scale(){},beginPath(){},ellipse(){},fill(){},drawImage(){}};
 const previous=globalThis.document;
 let actor;
 try{
  globalThis.document={createElement:()=>({getContext:()=>layer})};
  actor=makeAvatar(true)
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous
 }
 // Sample the projected face at a fixed head angle. Only the lid clock advances.
 function at(t){
  actor(ctx,200,333,360,0,0,false,0,t);
  const widths=new Map();
  for(let y=30;y<86;y++)for(let x=60;x<132;x++){
   if(frame.data[(y*frame.width+x)*4]>159)widths.set(y,(widths.get(y)||0)+1)
  }
  return {eye:[...widths.keys()].filter(y=>y<56),mouth:[...widths].filter(([y])=>y>=56)}
 }
 const open=at(0),half=at(.88),shut=at(.96);
 assert.ok(open.eye.length>half.eye.length&&half.eye.length>0);
 assert.equal(open.eye.at(-1),half.eye.at(-1));
 assert.ok(open.eye[0]<half.eye[0]);assert.deepEqual(shut.eye,[]);
 const rows=open.mouth.map(([,width])=>width);
 assert.equal(rows.length,16);assert.equal(rows[3],32);assert.equal(rows[11],16);
 assert.deepEqual(half.mouth,open.mouth);assert.deepEqual(shut.mouth,open.mouth);
 assert.deepEqual(at(1.12),open)
});
