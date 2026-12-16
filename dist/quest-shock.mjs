// The "No" branch. All poses and cuts use the same timeline as the stereo
// shock cue, including the two separate impacts and the CRT relay.
import {makeBite} from './quest-bite.mjs?v=26';
import {surface,random,fill,line,linear,light,grain,makeStone,makeOptics,eye} from './quest-obsidian.mjs?v=26';
export const SHOCK_END=2.42;
const {sin,cos,abs,min,max,exp,PI,floor}=Math;
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t){const p=sat((t-a)/(b-a));return p*p*(3-2*p)}
function ring(x,k){return x<0?0:exp(-k*x)}
const ink='#010005',sides=[-1,1];

// Start after the player reaches the conversation, one map at a time.
// A quick click still has the quiet opening shot to finish any missing maps.
let maps,queued=false;
function build(){
 maps??={tile:grain(random(17821))};
 if(!maps.stone)maps.stone=makeStone(maps.tile);
 else if(!maps.light){
   // Precompute the broad lens lighting at low frequency, leaving the
   // high-resolution render budget for the face rather than the backdrop.
   maps.light=surface(360,288);
   const g=maps.light.getContext('2d');
   light(g,133.2,144,99,135.36,'#503edadd');
   light(g,232.2,144,82.8,113.76,'#ee0827ea')
 }
 else if(!maps.optics)maps.optics=makeOptics(maps.tile);
 else if(!maps.ready){
   maps.bite??=makeBite();
   maps.ready=maps.bite.warm()
 }
 return maps
}
export function prepareShock(){
 if(queued||maps?.ready)return;
 queued=true;
 const job=()=>{queued=false;build();prepareShock()};
 if(globalThis.requestIdleCallback)requestIdleCallback(job,{timeout:90});
 else setTimeout(job,22)
}

function polygon(g,col,p,rim,w=.018){
 g.beginPath();for(const a of p)g.lineTo(...a);g.closePath();
 g.fillStyle=col;g.fill();
 if(rim){g.strokeStyle=rim;g.lineWidth=w;g.stroke()}
}
function turn(a,b,r){
 const u=cos(a),v=sin(a),i=cos(b),j=sin(b),s=cos(r),c=sin(r);
 return [[s*u,c*u,-v],[s*v*j-c*i,c*v*j+s*i,u*j],[s*v*i+c*j,c*v*i-s*j,u*i]]
}
function local(g,[u,v],x=0,y=0){
 g.transform(u[0],u[1],v[0],v[1],x,y)
}
// Each arm pivots at the shoulder. Project the six faces of the same
// 4 x 12 x 4 blocks as the skin, allowing the hands to pass the face.
function arm(g,d,reach,gap,t){
 const [u,v,w]=turn(.22*d*reach,-(1.59+.24*d+.16*sin(t*10))*reach,-d*(.09+.13*reach));
 const pts=[];
 for(let n=0;n<8;n++){
   const x=n&1?2:-2,y=n&2?10:-2,z=n&4?2:-2;
   const f=1/(1+(4.5+x*u[2]+y*v[2]+z*w[2])*.044);
   pts.push([(d*6+x*u[0]+y*v[0]+z*w[0])*f,(5.94+gap*.56+x*u[1]+y*v[1]+z*w[1])*f])
 }
 const far=d>0?'#410718':'#252342',rim=d>0?'#fb2246':'#bcbfff';
 for(const [a,b,c,e,n] of [[4,5,1,0,1],[0,2,6,4,0],[1,5,7,3,0],[4,6,7,5,0],[0,1,3,2,2],[2,3,7,6,3]]){
   const A=pts[a],B=pts[b],C=pts[c],D=pts[e];
   if((B[0]-A[0])*(D[1]-A[1])<(B[1]-A[1])*(D[0]-A[0]))continue;
   const col=linear(g,...A,...C,...(n===3?[rim,'#bcabc1','#51405a','#170816']:[n===1?rim:far,'#101017','#040209']));
   polygon(g,col,[A,B,C,D],far,.035);
   line(g,rim,.033,...A,...B)
 }
}
function shoulders(g,t,rear,reach,gap,twist){
 g.save();g.translate(0,gap*.56);g.scale(.97-rear*.18,1);
 local(g,turn(.11+twist*.41,.03,twist*.2));
 fill(g,linear(g,-4,4,4,14,'#03020b','#18121d','#040211'),-4,3.8,8,12.2);
 const mark=linear(g,-3,6,2,13,'#fffaff','#b5b3c2','#897889');
 fill(g,mark,-3,6,2,9);fill(g,mark,-1.01,6,4.01,2);fill(g,mark,-1.01,9,4.01,2);
 fill(g,linear(g,0,5,0,16,'#02000ae9','#08051013','#02000ae0'),-4,3.8,8,12.2);
 fill(g,'#07040d',-4,16,8,12);
 line(g,'#17111c',.06,0,16,0,27);g.restore();
 for(const d of sides)arm(g,d,sat(reach*(1+.11*d)),gap,t);
 light(g,0,4.55+gap,5,2.1,'#010006fb')
}

// The small cheek plates separate with the lower jaw. A handful of
// tensioned strands show through in the gap between the two bevels.
function cheeks(g,t,gap){
 if(gap<.075)return;
 const half=2.6+.9*Math.sqrt(gap/3.8);
 for(const d of sides){
   g.save();g.scale(d,1);g.translate(0,1);
   const rim=d>0?'#d82c39':'#8082b1',x=half-.06;
   const col=linear(g,x,0,4,.02,'#070108','#260812','#08010b','#130912');
   fill(g,col,x,0,4-x,gap);
   for(let j=0;j<9;j++){
     const px=x+(4-x)*(.122+j*.096),u=px+.088*sin(j*77+t*17),r=sin(j*128);
     line(g,'#040108',.04,px,0,u,gap);
     line(g,j%3?'#ac334396':'#b982989e',.009+r*.006,px-.014,0,u-.014,gap)
   }
   for(const base of [false,true]){
     g.save();if(base){g.translate(0,gap);g.scale(1,-1)}
     for(let i=0;i<6;i++){
       const j=base?i+7:i,dx=(4-x)/6,k=x+dx*i,v=min(.62,(.16+.1*sin(166*j+d*28))*gap);
       polygon(g,linear(g,k,-.09,k+dx,v,'#0a010a','#1a1117','#020004'),[[k,-.03],[k+dx,-.05],[k+dx*.87,v*.61],[k+dx*.35,v],[k,v*.32]]);
       line(g,i%2?rim:'#8a2633',.01,k+dx*.35,v,k+dx*.87,v*.61)
     }
     g.restore()
   }
   g.restore()
 }
}
// The rigid front plate and hinged jaw use a local orthographic basis.
// Rear edges converge with depth. Nothing stretches the skin's white marks.
function mask(g,m,t,pose){
 const {yaw,pitch,roll,gap,heat,snap}=pose;
 const axes=turn(yaw,pitch,roll),[u,v,z]=axes;
 function edge(x,y,q){const k=1/(1+.021*q);return [(x*u[0]+y*v[0]+q*z[0])*k,(x*u[1]+y*v[1]+q*z[1])*k]}
 const corners=[[-4,-4],[4,-4],[4,4+gap],[-4,4+gap]];
 for(let i=0;i<4;i++){
   const A=corners[i],B=corners[(i+1)%4],p=edge(...A,0),q=edge(...B,0),r=edge(...B,8),s=edge(...A,8);
   const cold=i===3||i===0;
   polygon(g,linear(g,...p,...s,cold?'#444570':'#771125',cold?'#19162d':'#280814','#04000b'),[p,q,r,s],cold?'#939dec81':'#ff163c8b');
   for(let j=1;j<8;j++)line(g,'#00000a65',.02,...edge(...A,j),...edge(...B,j))
 }
 g.save();local(g,axes);
 const texture=m.stone,L=texture.width/8;
 fill(g,'#040105',-4,-4,8,8+gap);
 g.drawImage(texture,0,0,8*L,5*L,-4,-4,8,5);
 // Lower plate rolls down and back around a horizontal hinge.
 const tilt=gap*.206,dip=cos(tilt)-sin(tilt)*pitch;
 g.save();g.translate(0,1+gap);g.transform(1,0,sin(tilt)*yaw,dip,0,0);
 g.drawImage(texture,0,5*L,8*L,3*L,-4,0,8,3);
 if(heat)fill(g,linear(g,0,0,0,.33,'#500612','#08031100'),-4,0,8,.35);g.restore();
 if(!heat){
   const val=1-ease(.345,.446,t);
   g.globalAlpha*=val;
   fill(g,'#fdfaff',-2,1,4,1);fill(g,'#fdfaff',-1,2,2,1)
 }else{
   const intensity=heat*(.5+.32*snap+.1*sin(t*36));
   g.save();g.globalAlpha*=intensity;
   light(g,-3.95,-.85,1.34,6,'#838efdac');light(g,3.81,-.43,1.5,6,'#ff0e286c');
   light(g,0,1+gap*.5,4.4,1.27+gap*.5,'#ff02164c');g.restore();
   cheeks(g,t,gap);m.bite(g,t,gap,snap)
 }
 for(const d of sides){
   const focus=heat||1-ease(.379+d*.012,.431+d*.012,t);
   eye(g,m.optics,d,t,focus,heat,snap)
 }
 if(!heat&&t>.419){
   g.globalAlpha=ease(.42,.53,t);fill(g,ink,-4,-4,8,8)
 }
 g.restore()
}
function burst(g,w,h,particles,p,front){
 if(p<=0||p>=1)return;
 const s=min(w,h),amount=(1-p)**.8;
 g.save();g.translate(w*.5,h*.47);
 for(const [a,b,j,l] of particles){
   if((j<.64)===front)continue;
   const u=p-b*.16;if(u<=0)continue;
   const d=(.17+u*(1+j*2.1))*s*(.52+l*.7),x=d*cos(a),y=d*sin(a)+s*.24*u*u;
   if(abs(x)>w*.55||abs(y)>h*.62)continue;
   const z=s*(.0012+l*l*.014)*(.72+u*3);
   g.globalAlpha=amount*(.44+.56*b);
   line(g,j<.45?'#ffa3ea8b':'#fe335b9b',z*.33,x,y,x-.19*x*(1-u),y-.19*y*(1-u));
   g.save();g.translate(x,y);g.rotate(a+u*(5+14*j));
   fill(g,'#160417',-z,-z,2*z,2*z);
   polygon(g,l>.45?'#ff2056':'#b995fa',[[-z,-z],[z,-z],[z*1.6,-z*1.6],[-.44*z,-z*1.6]]);
   polygon(g,'#76102d',[[z,-z],[z*1.6,-z*1.6],[z*1.6,z*.38],[z,z]]);
   g.restore()
 }
 g.restore()
}
function tear(g,w,h,old,noise,t,strength){
 const f=floor(t*30),r=random(f*1257+8);
 g.save();g.drawImage(old,0,0,w,h);
 for(let i=0;i<5+strength*22;i++){
   const j=floor(r()*h),dy=max(1,floor(r()**4*h*.076)),offset=(r()-.5)*w*strength*.29;
   g.drawImage(old,0,j,w,dy,offset,j,w,dy);
   if(i%4===0)fill(g,i%8?'#d0002672':'#acbeef65',0,j,w,1)
 }
 g.globalAlpha=strength*.35;
 const p=f%12;g.drawImage(noise,p,p,163,163,0,0,w,h);
 g.restore()
}
function tube(g,w,h,source,t){
 fill(g,'black',0,0,w,h);
 const beam=1-ease(2.07,2.24,t);
 if(!beam)return;
 const drop=ease(1.935,2.062,t);
 const height=max(1,h*(1-drop)**1.43);
 g.save();g.translate(w*.5,h*.5);
 if(height>1)g.drawImage(source,-w*.5,-height*.5,w,height);
 if(drop>0){
   const width=w*(1-ease(2.038,2.119,t));
   g.globalAlpha=beam*drop;
   light(g,0,0,width*.56+w*.1,h*.072,'#b4bbffda');
   fill(g,'#f8f6ff',-width*.5,-.87,width,1.74);
   light(g,0,0,w*.04,h*.036,'#e1efffff')
 }
 g.restore()
}

export function makeShock(canvas,mark,reduced){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 const field=surface(W,H);
 field.getContext('2d').drawImage(canvas,0,0);
 const ax=(mark?.x??W*.5)/W,ay=((mark?.y??H*.9)-(mark?.h??H*.58)*28/33)/H;
 const start=(mark?.h??H*.58)/H/33;
 if(reduced)return t=>{
   const w=canvas.width,h=canvas.height;
   c.save();c.drawImage(field,0,0,w,h);c.globalAlpha=ease(.03,.77,t);
   fill(c,'black',0,0,w,h);c.restore()
 };
 const r=random(173728);
 const particles=Array.from({length:222},()=>[r()*2*PI,r(),r(),r()]);
 const layer=surface(W,H),g=layer.getContext('2d'),shade=surface(192);
 let aspect=0;
 function vignette(w,h){
   if(aspect!==w/h){
     aspect=w/h;
     const v=shade.getContext('2d');
     v.setTransform(192/w,0,0,192/h,0,0);
     v.clearRect(0,0,w,h);
     const fall=v.createRadialGradient(w/2,h*.45,min(w,h)*.2,w/2,h*.45,max(w,h)*.62);
     fall.addColorStop(0,'#00000700');fall.addColorStop(.64,'#01000754');fall.addColorStop(1,'#000005eb');
     fill(v,fall,0,0,w,h)
   }
   g.drawImage(shade,0,0,w,h)
 }
 function view(t,w,h){
   const end=t>=1.8;
   if(end)t=1.661+floor(t*30)%3*.011;
   const enter=ease(.615,.861,t),strike=enter**2.62,recoil=ease(.872,1.15,t);
   const still=ease(1.12,1.405,t),bite=ease(1.4,1.558,t),chop=ease(1.691,1.779,t);
   const pounce=ease(1.542,1.752,t)**2;
   const flash=ring(t-.849,12),second=ring(t-1.523,8);
   const shake=.041*flash+.026*second+.014*chop;
   const heat=ease(.625,.738,t),snap=max(flash,bite,1-ease(.78,1.1,t));
   const darkness=ease(.035,.41,t),black=ease(.411,.515,t);
   const lean=ease(.12,.21,t)*.16+ease(.227,.259,t)*.26+ease(.299,.365,t)*.58;
   const size=min(w/7.55,h/6.06),close=min(w/6.65,h/6.43);
   const far=start*h*(1+.33*lean+enter*1.1);
   const scale=mix(mix(far,size,strike)*(1-.348*recoil+.023*still),close*(1+1.79*pounce),bite);
   const x=mix(ax,.5,lean)*w+size*(.32*sin(enter*PI)+.17*recoil-.32*bite)+shake*min(h*1.6,w)*sin(146*t);
   const fy=mix(ay,.408,lean);
   const target=.422*h+(.08*recoil-.72*bite)*close;
   const jaw=h*.5-scale*(2.49-chop*1.23);
   const y=mix(fy*h,mix(target,jaw,pounce),strike)+shake*min(h,w)*cos(t*163);
   const roll=-.31*lean+.383*enter+.091*recoil-.092*still-.204*bite+.11*chop+shake*1.5*sin(78*t);
   const yaw=.31*lean-.49*enter+.454*recoil-.29*still+.141*bite+.08*chop;
   const pitch=.079+.089*lean-.27*enter+.23*recoil-.111*still-.12*bite+.26*chop;
   const gap=max(0,min(3.8,heat*(.07+strike*1.86-.75*recoil+.07*sin(46*t)*flash+2.61*bite-3.18*chop)));
   const reach=ease(.653,.862,t)-.35*recoil+.34*bite;
   const m=maps?.ready?maps:build();
   if(heat)while(!m.bite)build();
   g.save();
   if(black<1){
     g.drawImage(field,0,0,w,h);
     g.globalAlpha=.89*darkness;
     fill(g,'#09051c',0,0,w,h);g.globalAlpha=1;
     const shade=g.createRadialGradient(x,y,0,x,y,max(w,h)*.69);
     shade.addColorStop(0,'#01000b00');shade.addColorStop(.4,'#0e001c99');shade.addColorStop(1,'#010007');
     g.globalAlpha=ease(.03,.28,t);fill(g,shade,0,0,w,h);g.globalAlpha=1;
   }else fill(g,ink,0,0,w,h);
   if(heat){
     g.globalAlpha=heat;
     g.drawImage(m.light,x-w,y-h,w*2,h*2);
     g.globalAlpha=1;
     burst(g,w,h,particles,(t-.771)*1.95,false);
     burst(g,w,h,particles,(t-1.434)*2.1,false)
   }
   if(t>.047&&(black<1||heat>0)){
     // blend only the first matching pose, before the head tilts
     g.save();g.translate(x,y);g.scale(scale,scale);
     g.globalAlpha=ease(.047,.108,t);
     if(black===1)g.globalAlpha=heat;
     shoulders(g,t,heat,reach,gap,yaw);
     mask(g,m,t,{yaw,pitch,roll,gap,heat,snap});
     g.restore()
   }
   if(black&&!heat){
     g.globalAlpha=black;fill(g,ink,0,0,w,h);g.globalAlpha=1
   }
   if(heat){
     burst(g,w,h,particles,(t-.799)*1.95,true);
     burst(g,w,h,particles,(t-1.507)*2.1,true);
     // Lens falloff and a short, directional flare at the two hard stops.
     const impact=flash+second;
     if(impact>.02){
       g.globalAlpha=min(1,impact);
       light(g,x+size*2,y-size*1.2,w*.61,h*.078,'#ff314c5b');
       fill(g,'#ff4e3f21',0,0,w,h);g.globalAlpha=1
     }
     vignette(w,h);
     g.globalAlpha=.026*heat;const o=floor(t*482)%19;g.drawImage(m.tile,o,0,160,174,0,0,w,h)
   }
   g.restore();
   return end?.91:.24*flash+.17*second
 }
 return function draw(t){
   const w=canvas.width,h=canvas.height;
   if(w!==layer.width||h!==layer.height){layer.width=w;layer.height=h}
   c.save();
   if(t>=2.062)tube(c,w,h,layer,t);
   else{
     const strength=view(t,w,h);
     if(t>=1.935)tube(c,w,h,layer,t);
     else if(strength>.055)tear(c,w,h,layer,maps.tile,t,strength);
     else c.drawImage(layer,0,0)
   }
   c.restore()
 }
}
