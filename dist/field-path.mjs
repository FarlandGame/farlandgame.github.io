// Optional guided walk. It uses the same gaps and collision limits as manual steps.
// The navigator never teleports, unlocks a puzzle or opens the forest by itself.
import {boundary,blocks} from './field-plan.mjs?v=49';
export const destinations={
  gate:[0,19,0],
  tower:[33,31,-Math.atan2(3,10)],
  frames:[-20,-10,-Math.PI/2],
  back:[-27,42,0]
};
const [x0,z0,x1,z1]=boundary,W=x1-x0+1,H=z1-z0+1;
function distance2(x,z,[a,b,c,d]){
  const i=c-a,j=d-b,t=Math.max(0,Math.min(1,((x-a)*i+(z-b)*j)/(i*i+j*j||1)));
  return (a+t*i-x)**2+(b+t*j-z)**2;
}
function clear(x,z,slack=.13){
  for(const s of blocks){
    if(x<Math.min(s[0],s[2])-1||x>Math.max(s[0],s[2])+1||z<Math.min(s[1],s[3])-1||z>Math.max(s[1],s[3])+1)continue;
    if(distance2(x,z,s)<((s[4]||.32)+slack)**2)return false;
  }
  return true;
}
let graph;
const toPos=k=>[x0+k%W,z0+Math.floor(k/W)];
const key=(x,z)=>Math.round(x)-x0+(Math.round(z)-z0)*W;
function direct([x,z],[a,b],loose=false){
  const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)*5));
  for(let i=1;i<=n;i++)if(!clear(x+(a-x)*i/n,z+(b-z)*i/n,loose?-.002:.044))return false;
  return true;
}
function makePaths(){
  const nodes=Array.from({length:W*H},()=>[]);
  for(let z=z0+1;z<z1;z++)for(let x=x0+1;x<x1;x++){
    if(!clear(x,z))continue;
    const k=key(x,z);
    for(const delta of [1,W,W+1,W-1]){
      const next=k+delta;
      if(!clear(...toPos(next))||!direct([x,z],toPos(next)))continue;
      nodes[k].push(next);nodes[next].push(k);
    }
  }
  return nodes;
}
export function walkTo({x,z},name){
  const end=destinations[name].slice(0,2);
  if(direct([x,z],end))return [end];
  graph||=makePaths();
  const previous=new Int32Array(W*H).fill(-1),q=[key(...end)];
  previous[q[0]]=0;
  let start=-1;
  for(let i=0;i<q.length;i++){
    const current=q[i],p=toPos(current);
    if(Math.hypot(p[0]-x,p[1]-z)<2.5&&direct([x,z],p,true)){start=current;break}
    for(const next of graph[current]){
      if(previous[next]!==-1)continue;
      previous[next]=current;q.push(next);
    }
  }
  if(start<0)return [];
  const trail=[];
  while(start>0){trail.push(toPos(start));start=previous[start]}
  const route=[];
  let current=[x,z];
  for(let k=0;k<trail.length;k++){
    while(k+1<trail.length&&direct(current,trail[k+1]))k++;
    current=trail[k];route.push(current);
  }
  return route;
}
