import {drawDoor} from './desktop-door.mjs?v=34';
import {drawActor} from './desktop-actor.mjs?v=34';
import {performanceAt} from './desktop-motion.mjs?v=34';
export {drawEmerald} from './desktop-emerald.mjs?v=34';

// One continuous performance, always sampled against the original audio clock.
export function drawCut(c,w,h,t,_mode,reduced=false){
 if(t<5.1)drawDoor(c,w,h,t,reduced)
 else drawActor(c,w,h,t,performanceAt(t),reduced)
}
