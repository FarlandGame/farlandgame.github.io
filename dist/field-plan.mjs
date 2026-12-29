/*!
 *         _______                   ________
 *   _____/       \______     ______/        \___
 *          | |          |   |         | |
 *          \_/          |   |         \_/     لبهٔ آسمون رو پیدا کردی؟
 *                       |   |                  Farland_game · Kabir
 */
// Distances are in metres. The printed horizon runs just above the ground.
export const seam=21;
export const slope=.21;
export const eye=1.56;
export const gate=[0,seam];
export const tower=[30,41];
export const frames=[-25,-10];
export const archive=[-27,45];
export const boundary=[-51,-33,54,76];
export const spawn=[1.05,-4.75];
export const cloudLine=x=>seam+x*slope;
export const ground=(x,z)=>
  .65*Math.sin(x*.107+z*.027)+.62*Math.sin(z*.117-x*.037)
  +1.25*Math.sin(x*.048+z*.062)*Math.sin(z*.084)
  +.13*Math.sin(.28*x+.25*z)+.045*Math.sin(.7*x-.18*z)
  +hill(x-30,z-43,420)*5.1+hill(x+24,z+11,205)*2.65
  +hill(x+32,z-45,235)*3.2+hill(x-41,z+20,293)*4.3
  +Math.min(1,Math.max(0,(Math.abs(x)+Math.abs(z-17)-42)/53))*
    (3+2.7*Math.sin(x*.09)+3.6*Math.sin(.053*z-x*.034));
function hill(x,z,width){return Math.exp(-(x*x+z*z)/width)}
export const runs=[
 // Two paths across the wire, and a secluded clearing on the other side.
 [-51,-3,-35,2],[-31,3,-2.05,7],[2.25,8,18,11],[18,11,30,7],[34,6,54,1],
 [-51,40,-32,37],[-32,37,-12,43],[-8,44,10,48],[10,48,20,42],
 [36,-33,35,-14],[35,-14,49,-4],
 [-51,-33,-51,76],[-51,76,54,76],[54,76,54,-33],[54,-33,-51,-33]
];
// Each cloth has its own rail height. The front curtain has a real opening.
export const curtains=[
 [-46,cloudLine(-46),-1.11,cloudLine(-1.11),15.8],
 [1.11,cloudLine(1.11),9,cloudLine(9),15.8],
 [9,cloudLine(9),17,34,15.8],
 [-51,62,-8,67,13.2],[-8,67,10,56,13.2],
 [-48,-30,-44,-10,11.4],[54,47,37,69,11.8]
];
export const arches=Array.from({length:6},(_,i)=>[-36+i*4.4,-10]);
export const towerFeet=[-1,1].flatMap(a=>[-1,1].map(b=>[tower[0]+2*a,tower[1]+2*b]));
export const pinPositions=[
 [-2.05,7,0], [3.8,cloudLine(3.8)-.25,1],
 [tower[0]+1.11,tower[1]-3.46,2],[-25,-8.17,3],[archive[0],archive[1]+.62,4]
];
export const blocks=[
 ...runs,...curtains.map(([a,b,c,d])=>[a,b,c,d,.47]),[-1.11,cloudLine(-1.11),1.11,cloudLine(1.11)],
 ...arches.flatMap(([x,z])=>[-1,1].map(i=>[x-.04,z+i*1.86,x+.04,z+i*1.86,.42])),
 ...towerFeet.map(([x,z])=>[x,z,x,z,.49]),
 [tower[0]-2,tower[1]-2,tower[0]+2,tower[1]-2,.36],
 [tower[0]-.32,tower[1]-3.72,tower[0]+.32,tower[1]-3.72,.38],
 [archive[0]-1.1,archive[1],archive[0]+1.1,archive[1],.43],
 ...pinPositions.map(([x,z])=>[x,z,x,z,.44])
];
export const region=({x,z})=>Math.hypot(x-tower[0],z-tower[1])<11?'tower':
  Math.hypot(x-frames[0],z-frames[1])<13?'frames':
  Math.hypot(x-archive[0],z-archive[1])<6?'back':Math.hypot(x,z-seam)<3.15?'gate':'field';
export const portal=({x,z})=>Math.abs(x)<2.05&&Math.abs(z-cloudLine(x))<3.2;
export function move(p,dx,dz){
  // Sweep in small slices so a slow frame can't tunnel through a single wire.
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
  for(let i=0;i<steps;i++){
    p.x+=dx/steps;p.z+=dz/steps;
    for(let pass=0;pass<2;pass++){
      for(const [a,b,c,d,thickness] of blocks){
        const radius=thickness||.32;
        if(p.x<Math.min(a,c)-radius||p.x>Math.max(a,c)+radius||p.z<Math.min(b,d)-radius||p.z>Math.max(b,d)+radius)continue;
        const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((p.x-a)*u+(p.z-b)*v)/(u*u+v*v||1)));
        const rx=p.x-a-u*t,rz=p.z-b-v*t,dist=Math.hypot(rx,rz);
        if(dist>=radius)continue;
        p.x+=rx*(radius/(dist||1)-1);p.z+=rz*(radius/(dist||1)-1);
      }
    }
  }
}
