import test from 'node:test';
import assert from 'node:assert/strict';
import {tideRun,breaks,shore,gapWidth} from '../dist/grove-tide-rules.mjs';
import {mouthPose} from '../dist/quest-reckoning.mjs';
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

test('The confrontation articulates each phrase even if the camera is still',()=>{
 for(const reduced of [true,false]){
  const sample=t=>mouthPose(t,0,reduced);
  for(const t of [0,1.04,2.34,4.85,5.55,6.37,7.24])assert.equal(sample(t).open,0);
  for(const t of [.24,1.96,4.28,6.78])assert.ok(sample(t).open>.56);
  assert.ok(sample(6.78).w-sample(5.94).w>.65);
  for(let k=0;k<12*60;k++){
   const {open,w,slant}=sample(k/60);
   assert.ok(open>=0&&open<=1&&w>1&&w<2.3&&Math.abs(slant)<.13);
   assert.equal(mouthPose(k/60,1,reduced).open,0)
  }
  assert.ok(sample(8.6).open<.25);
 }
});
