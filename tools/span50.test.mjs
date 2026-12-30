import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBridge} from '../dist/grove-bridge.mjs';
import {refusalDuration,lockedMessage} from '../dist/grove-snare.mjs';
import {makeTail} from '../dist/quest-tail.mjs';

// Follow the highlighted direction with a quarter-second response time.
// The stick travels diagonally, the keyboard presses two keys at once.
function walk(game,dir,fps,stick){
 let previous=0;
 const input=[];
 for(let frame=0;frame<fps*14;frame++){
  const sway=game.balance;
  const prediction=sway+(sway-previous)*fps*.16;
  if(game.onRope)assert([-1,0,1].includes(game.correction));
  previous=sway;
  input.push(Math.abs(prediction)>.2?-Math.sign(prediction):0);
  const vertical=input[frame-Math.round(fps*.25)]||0;
  const dx=dir*(stick&&vertical?.8:1),dy=vertical*(stick?.6:1);
  game.step(1/fps,dx,dy);
  assert(!game.falling);
  if(dir<0?game.progress===1:game.result)return
 }
 assert.fail('The player did not reach the other bank')
}

for(const fps of [12,30,60,144])test('Crosswind and return journey at '+fps+' Hz',()=>{
 for(const stick of [false,true])for(const greenKey of [false,true]){
  const memory={greenKey,goldenKey:true,violetKey:true};
  const trial=makeBridge({memory});
  walk(trial,-1,fps,stick);
  assert(trial.interact());
  trial.step(8);
  assert(!trial.cinematic&&trial.canInspect);
  assert(!trial.result);
  assert(!trial.interact());
  assert.equal(!!memory.lilac,greenKey);
  assert.equal(!!memory.lockedChest,!greenKey);
  walk(trial,1,fps,stick);
  assert.equal(trial.result,greenKey?'lilac':'no-key');
  assert(memory.goldenKey&&memory.violetKey);
  assert.equal(memory.greenKey,greenKey)
 }
});

test('The lock signals once, then restores movement without leaving the bank',()=>{
 const announced=[],cues=[],memory={greenKey:false};
 const trial=makeBridge({lang:'fa',beside:true,memory,
  cue:name=>cues.push(name),announce:line=>announced.push(line)});
 assert(trial.interact());
 trial.step(refusalDuration-.01,1);
 assert(trial.cinematic&&!trial.canInspect);
 assert.equal(trial.progress,1);
 assert.deepEqual(cues,['locked','ratchet']);
 assert.deepEqual(announced,[lockedMessage('fa')]);
 assert.match(announced[0],/کلید سبز/);
 trial.step(.02);
 assert(!trial.cinematic&&trial.canInspect);
 assert(!trial.result&&!trial.prompt);
 assert(!makeBridge({memory,beside:true}).interact())
});

test('The meter follows the visible countersteer and leaves the bank clear',()=>{
 const game=makeBridge({});
 assert(!game.onRope);
 let corrected=false;
 for(let f=0;f<1050&&game.progress<1;f++){
  const direction=game.correction;
  if(direction){
   assert(game.onRope);
   if(Math.abs(game.balance)>.2)assert.equal(direction,-Math.sign(game.balance));
   corrected=true
  }
  game.step(1/60,-1,direction);
  assert(!game.falling)
 }
 assert(corrected);
 assert.equal(game.progress,1);
 assert(!game.onRope)
});

test('The tail keeps its length, clears the ground and relaxes from dock to tip',()=>{
 const tail=makeTail();
 let prev=0,lo=Infinity,hi=-Infinity;
 for(let frame=0;frame<300;frame++){
  const t=frame/60,beat=17.18*t,roll=.088*Math.sin(beat-.5);
  const spine=tail(t,beat,1,roll);
  for(let j=1;j<spine.length;j++){
   const p=spine[j],a=spine[j-1];
   assert(Math.abs(Math.hypot(p.x-a.x,p.y-a.y)-6)<1e-6)
  }
  const p=spine.at(-1);
  const y=p.y*Math.cos(roll)+p.x*Math.sin(roll);
  assert(p.x*Math.cos(roll)-p.y*Math.sin(roll)>-185);
  if(frame)assert(Math.abs(y-prev)<7);
  prev=y;lo=Math.min(y,lo);hi=Math.max(y,hi)
 }
 assert(hi-lo>13&&lo>40);
 const settling=tail(5,0,0,0);
 assert(settling[1].air<settling.at(-1).air);
 const rest=tail(0,0,0,0);
 assert(rest.at(-1).air===0&&rest.at(-1).y>8)
});
