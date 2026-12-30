// Side view, +Y up, the dock is fixed in the horse's pelvis. Integrating
// angles along equal-length links avoids stretching the hair as it unfurls.
const {sin,cos,exp,min,max}=Math;
const links=18,step=6;
export function makeTail(){
 const spine=Array.from({length:links+1},(_,i)=>({u:i/links,x:-66,y:114,nx:0,ny:1,air:0}));
 let previous;
 return function trace(t,beat,speed,roll){
  const dt=t-previous;
  const reset=previous===undefined||dt<0||dt>.36;
  previous=t;
  const pulse=beat-.5,slow=sin(1.7*t);
  // A sparse, two-beat swish at rest, arriving at the loose ends last.
  const flick=(.5+.5*sin(t*1.52))**8;
  const breeze=3.1*t;
  for(let i=1;i<=links;i++){
   const p=spine[i],a=spine[i-1],u=(i-.5)/links;
   // Airflow subsides at the dock before it subsides at the tip. Use
   // elapsed seconds so take-off and settling match on 30 and 120 Hz.
   const lag=1-exp(-max(0,dt)/(.022+.175*u));
   p.air=reset?speed:p.air+(speed-p.air)*lag;
   const carry=min(1,p.air*(1.16-.16*p.air));
   const rest=-1.52+1.66*exp(-7.3*u)+.056*sin(t*1.79-u*4.3)
      +u*u*(.13*slow+.56*flick*sin(4.4*t-u*3.1));
   // The pelvic roll drives a long wave. A smaller one tracks the two
   // weight transfers in each stride. Both propagate towards the tip.
   const run=-.49+.78*exp(-u*5)+.115*cos(5.5*u)
      +.29*sin(pulse+.87-u*4.58)+.11*sin(2*pulse-u*7.7)
      +.17*sin(breeze-6.3*u)+roll*min(1,1.8*u);
   const angle=rest+(run-rest)*carry;
   p.nx=sin(angle);p.ny=cos(angle);
   p.x=a.x-p.ny*step;p.y=a.y+p.nx*step
  }
  spine[0].nx=spine[1].nx;spine[0].ny=spine[1].ny;
  return spine
 }
}
