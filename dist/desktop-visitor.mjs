// Project a lit cranial surface, eye sockets and a hinged mandible onto the
// existing 2D stage. The texture atlas contains calm and attack expressions.
// A small software rasterizer keeps the chapter available without WebGL.
const {abs,min,max,sin,cos,exp,ceil,sqrt}=Math;
const clamp=t=>max(0,min(1,t));
function ramp(a,b,t){const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
function plate(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d',{willReadFrequently:true})
}
let assets;
export function warmVisitor(){
 if(!assets&&typeof Image!=='undefined'){
  assets={};
  for(const name of ['visitor','grip']){
   const image=new Image();
   image.decoding='async';image.onload=()=>assets[name]=image;
   image.onerror=()=>{assets[name]=null};
   image.src=new URL('assets/violet/'+name+'.webp?v=20',import.meta.url).href
  }
 }
 return assets||{}
}
const cols=36,rows=52;
function vertex(u,v,rage){
 const x=u-(rage?1160:362),y=v-(rage?296:376);
 const dx=abs(x),bone=ramp(490,740,v)*ramp(270,140,dx);
 const dome=sqrt(max(0,1-x*x/(rage?79000:61000)-y*y/(rage?285000:138000)));
 const nose=exp(-x*x/2780-(y-123)**2/7340)*69;
 const orbit=exp(-1*(dx-(rage?106:84))**2/2050-y*y/1510);
 const cheek=exp(-1*(dx-115)**2/4096-(y-66)**2/3910);
 const z=174*dome+nose-24*orbit+28*cheek;
 return {x,y,z,u,v,bone:rage?bone:0,hair:ramp(144,230,dx),eye:orbit,
  tilt:ramp(rage?630:315,rage?730:205,y),X:0,Y:0,L:1}
}
function model(rage){
 const nodes=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  nodes.push(vertex((rage?768:0)+767*i/cols,1023*j/rows,rage))
 }
 return nodes
}
// Walk a triangle in horizontal spans, interpolating the UV and incident
// light from its vertices. This avoids hairline seams between patches.
function raster(a,b,c,src,dst,w,h,red){
 if(a.Y>b.Y){const q=a;a=b;b=q}
 if(b.Y>c.Y){const q=b;b=c;c=q}
 if(a.Y>b.Y){const q=a;a=b;b=q}
 let y=max(0,ceil(a.Y)),end=min(h,ceil(c.Y));
 if(y>=end)return;
 const dy=1/(c.Y-a.Y);
 for(;y<end;y++){
  const r=y<b.Y?a:b,s=y<b.Y?b:c;
  const f=(y-a.Y)*dy,g=(y-r.Y)/(s.Y-r.Y);
  const x1=a.X+(c.X-a.X)*f,x2=r.X+(s.X-r.X)*g;
  const l=max(0,ceil(min(x1,x2))),right=min(w,ceil(max(x1,x2)));
  if(l>=right)continue;
  const u1=a.u+(c.u-a.u)*f,v1=a.v+(c.v-a.v)*f,L1=a.L+(c.L-a.L)*f;
  const du=(r.u+(s.u-r.u)*g-u1)/(x2-x1),dv=(r.v+(s.v-r.v)*g-v1)/(x2-x1);
  const dl=(r.L+(s.L-r.L)*g-L1)/(x2-x1);
  let u=u1+du*(l-x1),v=v1+dv*(l-x1),L=L1+dl*(l-x1),o=(y*w+l)*4;
  for(let x=l;x<right;x++,o+=4,u+=du,v+=dv,L+=dl){
   const n=4*((u+.5|0)+(v+.5|0)*1536),alpha=src[n+3];
   if(!alpha)continue;
   dst[o]=src[n]*(L+red);dst[o+1]=src[n+1]*L;dst[o+2]=src[n+2]*(L+.036);
   dst[o+3]=alpha
  }
 }
}
export function makeVisitor(image){
 const input=plate(1536,1024);input.drawImage(image,0,0,1536,1024);
 const data=input.getImageData(0,0,1536,1024).data;
 input.canvas.width=input.canvas.height=1;
 // Blend the edges of the collar into the shoulders of the articulated body.
 for(let y=612;y<1024;y++)for(let x=0;x<768;x++){
  data[(y*1536+x)*4+3]*=1-ramp(724,1017,y)*.99;
  if(x<99||x>646)data[(y*1536+x)*4+3]*=ramp(12,99,min(x,753-x))
 }
 const meshes=[model(false),model(true)],targets=new Map();
 return function visitor(c,t,reduced,x,y,k,travel,attack,tilt){
  const fierce=attack>.18,i=Number(fierce),verts=meshes[i];
  const clock=reduced?0:t,sc=k*(fierce?.43:.462);
  const w=sc<.31?276:sc<.54?468:660,h=w*4/3|0;
  let target=targets.get(w);
  if(!target){const ctx=plate(w,h);targets.set(w,target={ctx,image:ctx.createImageData(w,h)})}
  const out=target.image.data;out.fill(0);
  const flinch=ramp(6.41,6.51,clock)-ramp(6.81,7.36,clock);
  const yaw=.22*(1-travel)+.066*sin(clock*1.6)-flinch*.18+attack*.087*cos(clock*37);
  const pitch=.079*cos(clock*1.17)-flinch*.111+attack*.15*sin(32*clock);
  const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const zoom=w/922,focus=fierce?1820:2400;
  const close=(ramp(8.028,8.184,t)-ramp(8.195,8.42,t))*.67;
  const jaw=fierce?.096+close+.08*cos(clock*29):0,ca=cos(jaw),sa=sin(jaw);
  const blink=reduced?0:1-ramp(3.21,3.54,t)+.95*(ramp(6.38,6.43,t)-ramp(6.46,6.50,t));
  const spec=.95+.043*sin(clock*8.6)+.06*cos(clock*5.7)+attack*.21;
  const shade=.64*(1-ramp(3.12,3.67,t));
  const focalY=fierce?350:423;
  for(const p of verts){
   const a=p.y-156,b=p.z+106;
   const xx=p.x+sin(11*clock+p.v*.009)*p.hair*attack*9;
   const yy=p.y+p.bone*(a*ca-b*sa-a);
   const zz=p.z-99+p.bone*(b*ca+a*sa-b);
   const dx=cy*xx+sy*zz*p.tilt,dz=cy*zz-sy*xx*p.tilt;
   const dy=cp*yy-sp*dz*p.tilt;
   const z=cp*dz+sp*yy*p.tilt;
   const f=zoom*focus/(focus-z);
   p.X=w*.5+dx*f;p.Y=focalY*zoom+dy*f;
   p.L=max(.04,spec-shade-.87*blink*p.eye+(.08*sy-.03)*p.x*.006+p.eye*(fierce?.25:.12))
  }
  const red=.065+.03*sin(clock*10.88)+.055*attack;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const k=j*(cols+1)+i,a=verts[k],b=verts[k+1],d=verts[k+cols+1],e=verts[k+cols+2];
   raster(a,b,d,data,out,w,h,red);raster(d,b,e,data,out,w,h,red)
  }
  target.ctx.putImageData(target.image,0,0);
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(sc,sc);
  c.drawImage(target.ctx.canvas,-461,-focalY,922,h/zoom);
  c.restore()
 }
}
