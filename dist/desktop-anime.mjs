import {drawDoor} from './desktop-door.mjs?v=31';
import {drawActor} from './desktop-actor.mjs?v=31';
import {performanceAt} from './desktop-motion.mjs?v=30';
export {drawEmerald} from './desktop-emerald.mjs?v=30';

// Both hand-drawn performances use the door and eye movements from the same take.
export function drawCut(c,w,h,t,mode,reduced=false){
 const masked=mode==='shadow'
 if(t<5.1)drawDoor(c,w,h,t,reduced,masked)
 else drawActor(c,w,h,t,performanceAt(t),reduced,masked)
}
