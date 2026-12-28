// The same collision field is used for direct control and tap-to-walk.
export function makeNavigation(forest){
 const {abs,hypot,round,min,max,ceil}=Math;
 const minX=(forest.minX??-1900)-10,maxX=(forest.maxX??1540)+10;
 const furniture=[[-395,-200,-218,-100],[-202,-200,-82,-134],[0,-200,255,-92],[275,-200,423,-135],[316,-130,424,103],[-425,10,-312,143]];
 const grid=new Map(),chunk=(x,y)=>Math.floor(x/160)+100*Math.floor(y/160);
 for(const o of forest.obstacles){
  const index=chunk(o.x,o.y);
  for(const a of [-101,-100,-99,-1,0,1,99,100,101]){
   if(!grid.has(index+a))grid.set(index+a,[]);
   grid.get(index+a).push(o)
  }
 }
 function pass(x,y,inside){
  if(inside)return abs(x)<395&&y>=-162&&y<186&&!furniture.some(r=>x>r[0]-10&&x<r[2]+10&&y>r[1]&&y<r[3]+7);
  // Depth affects stride, ripples and immersion only. Even the moonlit center
  // must remain traversable both for direct controls and tap-to-walk.
  if(x<minX||x>maxX||y>689||y< -2108||x>185&&x<695&&y< -1784)return false;
  const nearby=grid.get(chunk(x,y));
  if(nearby)for(const o of nearby){
   if((x-o.x)**2+((y-o.y)*1.31)**2<(o.r+10)**2)return false
  }
  return true
 }
 function clear(x,y,a,b,inside){
  const n=ceil(hypot(x-a,y-b)/7);
  for(let i=1;i<=n;i++)if(!pass(x+(a-x)*i/n,y+(b-y)*i/n,inside))return false;
  return true
 }
 // Only run on taps. A* uses a local grid anchored on the player's actual position.
 function walk(x,y,a,b,inside){
  if(clear(x,y,a,b,inside))return [[a,b]];
  const step=inside?16:24,open=[],map=new Map();
  let result,lowest=Infinity;
  const push=n=>{
   let i=open.length;
   while(i&&open[(i-1)>>1].cost>n.cost){open[i]=open[(i-1)>>1];i=(i-1)>>1}
   open[i]=n
  };
  function pop(){
   const n=open[0],end=open.pop();
   if(open.length){
    let i=0;
    while(i*2+1<open.length){
     let j=i*2+1;
     if(j+1<open.length&&open[j].cost>open[j+1].cost)j++;
     if(end.cost<=open[j].cost)break;
     open[i]=open[j];i=j
    }
    open[i]=end
   }
   return n
  }
  function visit(i,j,prev){
   const k=j*1024+i,old=map.get(k);
   if(old?.done)return;
   const px=x+i*step,py=y+j*step;
   const g=prev?prev.g+hypot(px-prev.x,py-prev.y):0;
   if(old&&old.g<=g)return;
   if(prev&&!clear(prev.x,prev.y,px,py,inside))return;
   const d=hypot(px-a,py-b),n={i,j,x:px,y:py,g,cost:g+d*1.09,prev,done:false};
   if(d<lowest){result=n;lowest=d}
   if(old)old.done=true;
   map.set(k,n);push(n)
  }
  visit(0,0);
  const exact=pass(a,b,inside);
  for(let count=0;open.length&&count<3800;count++){
   const p=pop();if(p.done)continue;
   p.done=true;
   if(hypot(p.x-a,p.y-b)<step*1.3&&(!exact||clear(p.x,p.y,a,b,inside))){result=p;break}
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(i||j)visit(p.i+i,p.j+j,p)
  }
  const path=[];
  if(exact&&clear(result.x,result.y,a,b,inside))path.push([a,b]);
  while(result.prev){
   path.push([result.x,result.y]);
   let next=result.prev;
   while(next.prev&&clear(result.x,result.y,next.prev.x,next.prev.y,inside))next=next.prev;
   result=next
  }
  return path.reverse()
 }
 return {walk,pass}
}
