// The bridge lilac. Each floret opens around its own four hinges. Thin stems,
// petals and leaf veins share a depth buffer three samples across each glyph.
const {PI,abs,round,sin,cos,min,max,ceil,floor}=Math;
const ease=(a,b,x)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
const ramps=[
 [0x130a36,0x462188,0x8657f8,0xc5acff,0xffeeff], // blue shadow
 [0x280d3f,0x722694,0xd856ff,0xf7a8ff,0xfffaff], // mauve
 [0x140a44,0x381482,0x8d28ea,0xca82ff,0xffebff], // violet
 [0x320d51,0x932d94,0xeb9189,0xffdf99,0xfffcd8], // pollen
 [0x031b2b,0x0f4a42,0x269677,0x72efad,0xc9ffba], // leaf
 [0x101330,0x35404d,0x699474,0x9cd47e,0xeeffc6]  // stem
];
// x, height, depth, radius, yaw, inclination, shade. The paired panicles
// leave holes between the clusters so the pedicels show through.
const florets=[
 [-30,83,0,10,-1.12,.56,0],[-17,79,5,9,-.64,.28,2],[-11,92,-6,11,-.15,.49,1],
 [-22,105,0,10,-.76,.42,2],[-23,91,6,10,-.52,.39,1],[-36,97,-5,6,-1,.9,1],
 [-15,116,1,7,-.61,.88,0],[-28,114,-6,5,-.83,1.16,2],
 [31,75,-6,8,.67,.23,1],[36,92,-4,10,1.01,.06,0],[28,94,2,10,.42,.37,2],
 [37,105,-6,7,1,.78,2],[26,115,-3,7,.68,.69,0],[39,83,1,6,1.17,.35,1],
 [-3,112,-9,12,-.46,.11,2],[8,90,-13,13,.17,.56,0],[19,103,-4,11,.69,.39,1],
 [-4,124,0,9,-.9,.39,1],[19,128,-4,9,.68,.61,0],[23,139,-3,7,.85,.9,2],
 [0,137,-1,7,-.72,.79,2],[8,145,-4,6,-.2,1.04,1],[16,151,-1,5,.58,1.24,2],
 [6,135,8,9,-.08,.22,0],[16,142,7,7,.46,.71,1],[10,151,4,5,-.33,.83,0],
 [18,119,9,11,.65,.38,2],[-10,114,14,11,-.52,.45,0],[7,122,15,11,-.2,.04,1],
 [-14,96,15,11,-.58,.15,2],[22,91,12,13,.57,.23,0],[20,106,15,11,.51,.49,1],
 [3,104,24,15,-.17,.12,2],[3,84,21,13,.01,-.16,1],[-14,77,15,12,-.4,.02,0],
 [27,75,8,9,.81,-.23,1],[14,73,13,9,.27,-.29,2]
];
const buds=[[-35,105,2],[-30,109,6],[-33,113,2],[-26,121,3],[-21,118,5],
 [-9,131,1],[-3,142,-1],[6,150,-1],[11,156,0],[19,153,-3],[26,147,-4],
 [30,138,2],[32,126,-3],[40,113,1],[42,109,2],[43,98,-3],[30,99,9],[-39,91,-1],
 [-29,76,6],[-21,70,6],[3,68,11],[24,68,0],[35,73,1]];
let painter;
export function warmLilac(){
 if(!painter&&typeof document!=='undefined')painter=build()
}
export function drawLilac(c,progress,t,reduced=false){
 if(!(progress>0))return;
 warmLilac();
 painter(c,min(1,progress),t,reduced)
}
function build(){
 const low=globalThis.navigator?.hardwareConcurrency<=4||globalThis.navigator?.deviceMemory<=4;
 const cols=low?60:72,rows=low?60:72,W=cols*3,H=rows*4,size=H/170;
 const layer=(w,h)=>{
  const v=document.createElement('canvas');v.width=w;v.height=h;
  return v.getContext('2d',{willReadFrequently:true})
 };
 const chars='.:+i1xtvYZ01bd08WM#%';
 const atlas=layer(chars.length*6,8);
 atlas.fillStyle='white';atlas.font='bold 8px monospace';
 for(let j=0;j<chars.length;j++)atlas.fillText(chars[j],j*6+.5,7);
 const mask=atlas.getImageData(0,0,chars.length*6,8).data;
 // Stamped twice up, with sub-glyph silhouette detail at the edges.
 const tiles=new Uint32Array(ramps.length*64*48);
 for(let m=0;m<ramps.length;m++)for(let i=0;i<64;i++){
  const h=i/15.751,j=floor(h),a=ramps[m][j],b=ramps[m][j+1];
  const channel=s=>(a>>s&255)*(1+j-h)+(b>>s&255)*(h-j);
  const r=channel(16),g=channel(8),v=channel(0),glyph=round((chars.length-1)*i/63);
  for(let y=0;y<8;y++)for(let x=0;x<6;x++){
   const k=mask[((y*chars.length+glyph)*6+x)*4+3]/255;
   const power=.53+.77*k;
   tiles[(m*64+i)*48+y*6+x]=0xff000000|floor(min(255,r*power))|floor(min(255,g*power))<<8|floor(min(255,v*power))<<16;
  }
 }
 const depth=new Float32Array(W*H),inks=new Uint16Array(W*H);
 const sheet=layer(2*W,2*H),image=sheet.createImageData(W*2,H*2);
 const color=new Uint32Array(image.data.buffer);
 const aura=layer(cols/3,rows/3);
 aura.imageSmoothingQuality='high';
 const offsets=Uint8Array.from(inks,(_,i)=>i%3*2+(floor(i/W)%4)*12);
 const pool=Array.from({length:128},()=>[.1,.1,.1,.1]);
 let ac,as,clock,growth,height,sway,cursor=0;
 function point(x,y,z,l){
  const p=pool[cursor++&127],d=ac*z-as*x;
  p[0]=W*.5+(x*ac+z*as+y*sway)*size;
  p[1]=H-3-(y-.09*d)*size;
  p[2]=d+y*.09;p[3]=l;
  return p
 }
 function tri(a,b,c,m){
  const x=a[0],y=a[1],u=b[0]-x,v=b[1]-y,r=c[0]-x,s=c[1]-y,det=u*s-v*r;
  if(abs(det)<.001)return;
  const xl=max(0,ceil(min(x,b[0],c[0]))),xr=min(W-1,max(x,b[0],c[0]));
  const yt=max(0,ceil(min(y,b[1],c[1]))),yb=min(H-1,max(y,b[1],c[1]));
  const dx=s/det,ex=-v/det,dy=-r/det,ey=u/det;
  for(let j=yt;j<=yb;j++){
   let f=(xl-x)*dx+(j-y)*dy,g=(xl-x)*ex+(j-y)*ey,idx=j*W+xl;
   for(let i=xl;i<=xr;i++,idx++,f+=dx,g+=ex){
    if(f<-.0001||g<-.0001||f+g>1.0001)continue;
    const d=a[2]+(b[2]-a[2])*f+(c[2]-a[2])*g;
    if(d<depth[idx])continue;
    depth[idx]=d;
    inks[idx]=64*m+max(1,min(63,round(63*(a[3]+(b[3]-a[3])*f+(c[3]-a[3])*g))))
   }
  }
 }
 const rowsA=new Array(11),rowsB=new Array(11);
 function join(last,row,n,m){
  for(let j=1;j<n;j++){
   tri(last[j-1],last[j],row[j],m);tri(last[j-1],row[j],row[j-1],m)
  }
 }
 const branchX=y=>.22*y-16*min(1,y/65)-5*sin(y*.047);
 function stem(x,y,z,X,Y,Z,w,bow,m){
  const sections=bow===null?5:3;
  let last=rowsA,row=rowsB;
  for(let i=0;i<=sections;i++){
   const u=i/sections,h=sin(PI*u),b=y+(Y-y)*u,a=bow===null?branchX(b):x+(X-x)*u+h*bow,d=z+(Z-z)*u;
   const width=w*(1-u*(bow===null?.1:.48));
   row[0]=point(a-width,b,d,.92);row[1]=point(a+width,b,d,.19);
   if(i)join(last,row,2,m);
   const swap=row;row=last;last=swap
  }
 }
 function leaf(y,side,length,height,reach,width,curve,start){
  const unfold=ease(start,start+.31,growth);
  if(unfold<=0)return;
  const x=branchX(y),a=unfold*length*side,b=height+2.6*cos(clock*1.65+start*32);
  let last=rowsA,row=rowsB;
  for(let i=0;i<=24;i++){
   const f=i/24,k=sin(PI*f),w=width*unfold*ease(.02,.8,unfold)*k**.7*(1.44-1.09*f);
   const torsion=.42*sin(f*4+side*.94)-.22;
   for(let j=-4;j<=4;j++){
    const h=j*.25,r=h*w,fold=abs(h);
    const v=y+unfold*(b*f+curve*k)+r*(.89-.32*side*cos(PI*f));
    const u=x+a*(f-.19*fold*k)+r*(-side*.28);
    const d=reach*unfold*f+torsion*r-abs(r)*.56+f*3;
    const vein=j===0?.54:abs(j)===4?.25:(i-abs(j)+1)%5===0?.19:-.045;
    const reflect=side>0?.28*cos(f*3+h):.22*sin(f*PI+h);
    row[j+4]=point(u,v,d,.18+.22*f+.115*h+vein+.68*reflect+.044*sin(3*f+clock*.95))
   }
   if(i)join(last,row,9,4);
   const swap=row;row=last;last=swap
  }
 }
 // Three levels of detail share petal cross-sections across the entire spray.
 const petalProfiles={};
 for(const n of [3,5,7])petalProfiles[n]=Array.from({length:n+1},(_,i)=>{
  const f=i/n,b=sin(PI*f);
  return {f,b,rim:ease(.72,1,f),span:b**.57*(.13+.405*f)}
 });
 function cluster(x,y,z,r,yaw,pitch,m,idx,bud=false){
  const seed=sin(idx*31.4+idx*idx*1.39),start=.056+y*.00348+.027*seed;
  const age=growth-start,e=ease(0,.16,age);
  if(e<=0)return;
  const root=min(height,y-13-abs(x-branchX(y))*.49),rootX=branchX(root);
  const breeze=sin(clock*1.8+y*.054);
  x=rootX+(x-rootX+1.15*breeze)*e;y=root+(y-root+.57*seed*breeze)*e;z*=e;
  stem(rootX,root,0,x,y,z,.79,-(x-rootX)*.14,5);
  const radius=r*ease(.024,.202,age);
  if(radius<.15)return;
  const open=bud?.02:ease(.121,.394,age);
  yaw+=breeze*.075;pitch+=(1-open)*.51;
  const ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const project=(u,v,d,l)=>point(x+ca*u+sa*(cp*d-sp*v),y+cp*v+sp*d,z-sa*u+ca*(cp*d-sp*v),l);
  const petals=bud?3:4,sections=bud?3:low||z<4?5:7,segments=bud||low||z<4?1:2;
  const profile=petalProfiles[sections];
  const depthLight=.138*(z/17)-.142+.045*seed;
  for(let k=0;k<petals;k++){
   const ang=k*PI*2/petals+idx*1.18+.2*seed,p=cos(ang),q=sin(ang);
   const tilt=.15+open*(1.34+.2*seed+.13*sin(idx+k*9)+.061*breeze);
   const spread=sin(tilt),rise=cos(tilt),light=.072*(q-p)+depthLight;
   let last=rowsA,row=rowsB;
   for(let i=0;i<=sections;i++){
    const {f,b,rim,span}=profile[i];
    const width=radius*span*(.75+.25*open);
    const reach=radius*(.065+spread*f+b*(.27-.22*open));
    for(let j=-segments;j<=segments;j++){
     const h=j/segments,v=h*width,u=reach+v*seed*.08;
     const d=radius*(rise*f+b*(.19-.092*abs(h))-.09*open*rim);
     const gloss=.114*h+.025*(j===0)+.05*rim+.085*(1-open)+(abs(h)===1?.15:abs(h)*.009375);
     row[j+segments]=project(u*p-v*q,u*q+v*p,d,.09+f*.755+light+gloss)
    }
    if(i)join(last,row,1+2*segments,m);
    const swap=row;row=last;last=swap
   }
  }
  if(open>.45){
   const size=radius*.173*open,d=.26*radius;
   const centre=project(0,0,d+size,1);
   let a=project(size,0,d,.66);
   for(let j=1;j<=8;j++){
    const v=j*PI*.25,b=project(cos(v)*size,sin(v)*size,d,.78+.15*sin(v));
    tri(centre,a,b,3);a=b
   }
  }
 }
 function render(){
  depth.fill(-999);inks.fill(0);color.fill(0);
  height=min(151,255*min(growth,.18)+205*max(0,growth-.18));
  for(let i=0;i<7;i++){
   const y=i*height/7,next=y+height/7;
   stem(branchX(y),y,0,branchX(next),next,0,1.87-i*.19,null,5)
  }
  leaf(12,1,33,12,14,9,7,.06);
  leaf(24,-1,49,31,6,15,8,.094);
  leaf(30,1,53,21,-3,16,16,.127);
  leaf(38,-1,26,39,-9,10,-2,.16);
  leaf(49,1,31,10,18,8,5,.2);
  for(let j=0;j<buds.length;j++){
   const [x,y,z]=buds[j];
   cluster(x,y,z,4.5+cos(j),x*.028,1.04,1+j%2,j+51,true)
  }
  for(let j=0;j<florets.length;j++)cluster(...florets[j],j);
  for(let y=0;y<H;y++){
   for(let i=y*W,n=4*i;i<(y+1)*W;i++,n+=2){
    if(!inks[i])continue;
    const j=inks[i]*48+offsets[i];
    color[n]=tiles[j];color[n+1]=tiles[j+1];
    color[n+2*W]=tiles[j+6];color[n+2*W+1]=tiles[j+7]
   }
  }
  sheet.putImageData(image,0,0);
  aura.clearRect(0,0,cols/3,rows/3);
  aura.drawImage(sheet.canvas,0,0,cols/3,rows/3)
 }
 let stamp=-99,previous=-1;
 return (c,p,t,reduced)=>{
  // Reuse the last raster between ticks, including on static reduced-motion holds.
  const frame=reduced?0:1+floor(t*(low?20:30));
  if(frame!==stamp||abs(previous-p)>(low?.015:.011)||p===1&&previous!==1){
   stamp=frame;previous=p;clock=reduced?0:t;growth=p;
   const turn=reduced?0:-1.1*(1-ease(.07,.89,p))+.125*sin(t*.85);
   ac=cos(turn);as=sin(turn);sway=.011*sin(clock*1.57);
   render()
  }
  c.save();c.imageSmoothingEnabled=true;
  c.drawImage(sheet.canvas,-W/(2*size),-(H-3)/size,W/size,H/size);
  c.globalAlpha*=.31;c.globalCompositeOperation='lighter';
  c.drawImage(aura.canvas,-W/(2*size),-(H-3)/size,W/size,H/size);
  c.restore()
 }
}
