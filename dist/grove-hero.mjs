// Every piece of the traveller is a surface of glyphs, posed in local XYZ.
// X is lateral, Y height, Z forward. A small software depth buffer keeps
// cloth, coif and limbs correctly interleaved as the traveller turns.
import {diadem,armPose,goldMotion} from './grove-regalia.mjs';
export function makeHero(crowned=false) {
 const {cos,sin,max,min,sqrt,PI,abs,hypot,round}=Math, tau=2*PI;
 const mix=(a,b,f)=>a+(b-a)*f;
 const ease=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const canvas=(w,h)=>{let v=document.createElement('canvas');v.width=w;v.height=h;return v.getContext('2d',{willReadFrequently:true})};
 const K=3,W=K*178,H=K*156,O=K*89,P=K*113;
 const frame=canvas(306,366),image=frame.createImageData(W,H),pixels=new Uint32Array(image.data.buffer);
 const depth=new Float32Array(W*H),points=new Float32Array(2500*4);
 const alphabet='08$@%#(}{)/\\+1;:.,*|v^=x&:>i-~';
 const gw=9,gh=12,atlas=canvas(gw*alphabet.length,gh);
 atlas.font='bold 11px monospace';atlas.textAlign='center';atlas.textBaseline='middle';atlas.fillStyle='white';
 for(let i=0;i<alphabet.length;i++)atlas.fillText(alphabet[i],gw*(i+.5),gh*.5);
 const alpha=atlas.getImageData(0,0,atlas.canvas.width,gh).data;
 const pack=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r;
 const shades=[
  [0x411887,0x9943ff,0xf3cbff], // violet cloth
  [0x27144f,0xad9bd3,0xfffcff], // chainmail
  [0x190c32,0x533974,0xc597f6], // blackened iron
  [0x591887,0xc971ff,0xfff0ff], // enchanted trim
  [0x382041,0xce806b,0xffeaba], // clasp
  [0x09051c,0x130c25,0x201038], // shadow
  [0x6221cc,0xbb51ff,0xfdc6ff]  // scarf
 ];
 const chars=['10/\\i{}#','88$@%(}{)','+;:\\.x/|','*01@','*%x+','..;:','~1}v/\\{'];
 const colors=new Uint32Array(shades.length*32*256),bases=new Uint32Array(shades.length*32);
 // Store only the lit pixels of the monospace atlas for z-tested stamping.
 const stamps=Array.from(alphabet,(_,i)=>{
  const map=[];
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
   const a=alpha[(y*atlas.canvas.width+gw*i+x)*4+3];
   if(a>12)map.push((y-6)*W+x-4,a);
  }
  return new Int32Array(map);
 });
 const glyphs=chars.map(l=>Array.from(l,c=>alphabet.indexOf(c)));
 for(let s=0;s<shades.length;s++)for(let k=0;k<32;k++){
  const a=shades[s][k<16?0:1],b=shades[s][k<16?1:2],f=(k%16)/15;
  let r=mix(a>>16,b>>16,f),g=mix((a>>8)&255,(b>>8)&255,f),v=mix(a&255,b&255,f);
  const j=s*32+k,bg=s===0 ? .35 : s===6 ? .36 : .14;
  const R=round(3+r*bg),G=round(2+g*bg),B=round(11+v*bg);
  bases[j]=pack(R,G,B);
  for(let q=0;q<256;q++){const u=min(1,q/205);colors[j*256+q]=pack(mix(R,r,u),mix(G,g,u),mix(B,v,u))}
 }
 const pitch=.443,up=sqrt(1-pitch*pitch);
 let count,ca,sa,left,right,top,bottom;
 function proj(x,y,z){const d=z*ca-x*sa;return [x*ca+z*sa,d*pitch-y*up,d*up+y*pitch]}
 function put(x,y,z,s,light,id){
  const d=z*ca-x*sa,u=round((x*ca+z*sa)*K+O),v=round((d*pitch-y*up)*K+P);
  if(u<7||v<7||u>=W-7||v>=H-7)return;
  left=min(left,u-7);right=max(right,u+7);top=min(top,v-7);bottom=max(bottom,v+7);
  const i=count;points[i]=v*W+u;points[i+1]=d*up+y*pitch;
  points[i+2]=s*32+min(31,max(0,round(light*31)));
  points[i+3]=glyphs[s][id%glyphs[s].length];
  count+=4;
 }
 function paint(){
  pixels.fill(0);depth.fill(-500);
  // First paint the dark fabric behind the glyphs.
  for(let i=0;i<count;i+=4){
   const j=points[i],z=points[i+1],b=bases[points[i+2]];
   for(let y=-6;y<=6;y++){
    const dx=abs(y)>4?3:4,k=j+y*W;
    for(let l=k-dx;l<=k+dx;l++)if(z>depth[l]){depth[l]=z;pixels[l]=b}
   }
  }
  // Then print the chain links in front. Avoid drawing back-facing layers.
  for(let i=0;i<count;i+=4){
   const j=points[i],z=points[i+1];if(depth[j]-z>6)continue;
   const offset=points[i+2]*256,stamp=stamps[points[i+3]];
   for(let l=0;l<stamp.length;l+=2){
    const k=j+stamp[l];
    if(z+1.56>=depth[k]){pixels[k]=colors[offset+stamp[l+1]];depth[k]=z+1.56}
   }
  }
  // Keep the sprite surface compact. Leave a clear sampling apron so
  // scaled poses never pick up pixels from the preceding frame.
  const width=right-left+6,height=bottom-top+6;
  if(width>frame.canvas.width)frame.canvas.width=width+18;
  if(height>frame.canvas.height)frame.canvas.height=height+18;
  frame.putImageData(image,3-left,3-top,left-3,top-3,width,height);
 }
 // A ring is positioned along the bone and oriented perpendicular to it.
 function tube(a,b,profile,material,coif=false){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
  const len=hypot(dy,dz)||1,h=hypot(len,dx),xx=len/h,xy=-(dx/h)*(dy/len),xz=-(dx/h)*(dz/len),zy=-dz/len,zz=dy/len;
  for(let i=0;i<profile.length;i++){
   const ring=profile[i],rx=ring[0],rz=ring[1],v=i/(profile.length-1),cx=a[0]+v*dx,cy=a[1]+v*dy,cz=a[2]+v*dz;
   const num=max(4,round((rx+rz)*PI/2.64));
   for(let j=0;j<num;j++){
    const theta=tau*(j+(i%2)*.35)/num,c=cos(theta),s=sin(theta);
    const X=cx+rx*s*xx,Y=cy+rx*s*xy+rz*c*zy,Z=cz+rx*s*xz+rz*c*zz;
    const normalX=s*xx,normalY=s*xy+c*zy,normalZ=s*xz+c*zz;
    const nx=normalX*ca+normalZ*sa,nz=normalZ*ca-normalX*sa;
    const facing=nz*up+normalY*pitch;
    if(facing<-.36&&i>0&&i+1<profile.length)continue;
    const rim=max(0,1-abs(facing));
    let light=.23+.12*v+.47*max(0,-nx*.85+nz*.29+normalY*.46)+.34*rim*rim+.048*sin(i*7+j*9);
    let mat=ring[2]??material;
    if(coif){
     if(i<=5&&c>.59-.024*(5-i)){mat=5;light=.14}
     else if((c>.26&&i<=5)||(i===6&&c>.45)){mat=6;light=.84}
     else if(i>=6)light+=.12;
     if(i>=6&&abs(s)<.18&&c<0){mat=6;light=.78}
    }
    if(mat===1)light+=.18*cos(theta*4+i*.21)+.13;
    if(mat===2)light+=.075*v+.086*rim;
    if(mat===3||mat===4)light+=.18;
    put(X,Y,Z,mat,light,j*17+i*7+1);
   }
  }
 }
 const greave=[[4,4],[4,4,1],[4,4],[4.5,4],[5,4],[5,4,1],[5,4,1],[4.5,4,2]];
 const thigh=[[4,4],[5,5],[5,5],[5.7,5],[6,6],[6,6],[6,6],[6,6],[5,5]];
 const bracer=[[3,3],[3.6,3.2],[3,3,3],[3.7,3.7,1],[4.3,4,1],[4.3,4,1],[4,4],[3,3]];
 const shoulder=[[4,4],[4,4],[4,4],[4,4],[5,5,1],[6.5,6.5,2],[6.5,6.6,1],[5.4,6,1],[3.3,3.5,1]];
 const coat=[[13.5,8,2],[13,8,3],[12,8,2],[11,8],[11,7],[10.5,7],[10.5,7,4],[10.6,7,2],[11,8],[11,8],[12,9],[13,9],[14,9],[14,9],[13,8],[11,8]];
 const collar=[[12,10],[15,11],[15,11],[14,11],[12,10],[10,9]];
 const hood=[[10,9],[11,9],[11,10],[11,10],[11,10],[11,10],[11,10],[10,9],[9,8],[7,6],[4,4],[1.7,1.7]];
 const boot=[[4,3],[5,3.2,1],[4.8,3.6],[4,4],[4,3],[3,2.5,1]];
 const eyes=[];let gaze,blink,regalia;
 function pose(t,angle,stride,speed,wake,royal,swing,fall,brace){
  left=W;right=0;top=H;bottom=0;ca=cos(angle);sa=sin(angle);count=0;eyes.length=0;
  const sit=ease(.07,.53,wake),fold=ease(.36,.73,wake),rise=ease(.69,1,wake);
  const step=sin(stride)*speed;
  const sway=cos(stride)*speed,breath=sin(t*2.6)*.78;
  const hip=[sway*1.2,9+3*sit+12*fold+28*rise-(2.3*step*step),-10-6*sit+12*fold+4*rise];
  const pitchBody=.45*brace-1.53+1.46*sit+.68*fold-.61*rise+.13*speed+.145*(ease(.18,.48,swing)-ease(.48,.92,swing));
  const C=cos(pitchBody),S=sin(pitchBody);
  const spine=(v,f=0,x=0)=>[hip[0]+x,hip[1]+v*C-f*S+breath*rise*v/45,hip[2]+v*S+f*C];
  const neck=spine(36),head=pitchBody-.30*brace+.35*ease(0,.35,wake)-.33*rise+.04*sin(t*2.4);
  const headPt=(v,f=0,x=0)=>[neck[0]+x,neck[1]+v*cos(head)-f*sin(head),neck[2]+v*sin(head)+f*cos(head)];
  if(royal){
   regalia={base:proj(...headPt(17)),axis:proj(0,cos(head),sin(head)),azimuth:Math.atan2(sa*up,ca*up*cos(head)-pitch*sin(head))};
  }
  for(const side of [-1,1]){
   // As the heel plants, switch to a nearly linear backsweep. While
   // the other foot swings through, lift the toe then extend the knee.
   const phase=sway*side,reach=side*step;
   const sweep=phase<0?.8*reach+.2*reach**3:reach;
   const toe=max(0,phase)*max(0,-reach);
   const legLift=brace*(14+5*side)+fall*(8+side*6)+(8-4*reach)*max(0,phase),fz=34-34*fold+brace*5+side*(5*fold-5*rise)+sweep*18;
   const leg=[hip[0]+side*6.1,hip[1],hip[2]-reach*2];
   const foot=[side*(6.6+4*(1-rise)+9*fall),5+legLift,fz];
   const dy=leg[1]-foot[1],dz=leg[2]-foot[2],len=max(.001,hypot(dy,dz));
   const bone=23.8+.85*speed,k=sqrt(max(0,bone*bone-len*len/4));
   const knee=[side*(7+7*(1-rise)),(leg[1]+foot[1])/2-k*dz/len,(leg[2]+foot[2])/2+k*dy/len];
   tube(foot,knee,greave,2);tube(knee,leg,thigh,2);
   tube([foot[0],foot[1],fz-3],[foot[0]+side*1.7,foot[1]-1+(1-sit)*11-toe*9,fz+(10-toe*3)*sit+.01],boot,2);
   const arm=spine(31,-reach*3,side*15.5);
   const upper=-.59*brace-fall*(1.33+side*.3)-.17-.61*reach-.18*speed,lower=1.32*brace-fall*1.87+.23-.52*reach+.54*speed;
   const elbow=[side*(20+7*(1-rise)),mix(6,arm[1]-17*cos(upper),sit),mix(-23,arm[2]+17*sin(upper),sit)];
   const wrist=[side*(18+9*(1-rise)),mix(5,elbow[1]-19*cos(lower),rise),mix(-17+8*sit+12*fold,elbow[2]+19*sin(lower),rise)];
   elbow[0]+=side*10*fall;wrist[0]+=side*19*fall;
   if(royal&&side===-1){
    const sword=regalia.sword=armPose(arm,elbow,wrist,rise,step,swing,proj,t);
    tube(sword.hinge,[arm[0],arm[1]+4,arm[2]],shoulder,2);tube(sword.wrist,sword.hinge,bracer,2);
   }else{
    tube(elbow,[arm[0],arm[1]+4,arm[2]],shoulder,2);tube(wrist,elbow,bracer,2);
   }
  }
  tube(spine(-11),spine(31),coat,0);
  tube(spine(23),spine(37),collar,1);
  // A forked violet tabard hangs over the thighs, lifting with each step.
  for(let i=0;i<12;i++){
   const v=i/11,d=ease(.45,.89,wake),bend=sin(v*PI);
   for(let j=-4;j<=4;j++){
    if(i>=9&&abs(j)<i-8)continue;
    const s=j/4,wave=sin(s*5+t*3+v*2);
    const p=spine(4,8.2+1.2*(1-abs(s)),j*2.1);
    const forward=max(0,s*step),lift=ease(.58,.88,wake);
    put(p[0]+v*(s*2+wave),p[1]-v*(21*d)+bend*(1-d)*5+v*forward*5,
        p[2]+v*(23*(1-lift)+3*lift+forward*7)+2*bend+1.7*v*wave,
        abs(j)===4||i===11?6:0,.48+.16*wave+.11*abs(s),j+4+i*7);
   }
  }
  for(let i=0;i<10;i++)put(...spine(6+i*2.25,8.2+i*.29,-9+i*2),4,.75,i);
  for(let i=0;i<5;i++)put(...spine(20+i*2,12,0),3,1,i);
  for(let i=0;i<9;i++)put(...spine(7+1.86*i,8.8+2.4*i/8,7.5-.7*i),6,.66,i);
  tube(headPt(-1),headPt(25),hood,0,true);
  gaze=cos(head)*ca*up-sin(head)*pitch;
  blink=ease(.06,.16,wake)*(1-.93*ease(.948,.99,cos(1.43*t)));
  for(const side of [-1,1])eyes.push(proj(...headPt(7,9.5,side*4.6)));
  // Pleated travelling cloak. The crest is woven into the centre panel.
  for(let i=0;i<=25;i++){
   const v=i/25,m=round(6+3*v),flow=sin(i*.33-t*4)*(.8+2*speed)*v;
   for(let j=-m;j<=m;j++){
    const u=j/m,wave=cos(3*PI*u+i*.07+t*.8);
    const px=neck[0]+u*(14+6*v)+flow+5*v*v*sin(t*2)+sway*3*v;
    const y=max(1,neck[1]-5-v*(60+5*cos(2*PI*u)-8*speed)+flow+fall*v*(68+8*wave));
    const z=mix(neck[2],hip[2],min(1,v*2))-9-v*(7+17*speed)+wave*(1+v*1.6)+u*u*4
       -max(0,v-.6)*125*(1-fold);
    const crest=abs(abs(j)*1.5+abs(i-10)-5)<.8||(j===0&&i>=7&&i<=19);
    const trim=abs(j)===m||i===24;
    const l=crest ? .99 : trim ? .84 : .485+.195*wave+.13*sin(i*.38-j*.18)+.11*(1-v);
    put(px,y,z,crest?3:trim?6:0,l,i+2*j+60);
   }
  }
  for(let b=0;b<2;b++)for(let i=0;i<18-b*4;i++){
   const q=i/18,V=sin(t*4.2-i*.34+1.6*b),p=spine(30-q*(31+b*18-14*speed),-8,-9);
   for(let j=0;j<2;j++)put(p[0]-q*(18+b*8+V*5)+j*2,max(1,p[1]+6*V*q),p[2]-q*(14+speed*30),6,.7+.195*V,i+b+j);
  }
 }
 let renderedAt=-1,lastWake=-1,lastAngle=-1,lastStride=-1,lastSpeed=-1,lastCrown=false,lastSwing=0,lastFall=0,lastBrace=0;
 return function draw(ctx,t,angle=0,stride=0,speed=0,wake=1,gear){
  const brace=gear?.brace||0,fall=gear?.fall||0,royal=gear?.crowned??crowned,swing=royal?gear?.swing||0:0;
  // Reuse poses across reflection passes, high refresh and still moments.
  if(wake!==lastWake||angle!==lastAngle||speed!==lastSpeed||
     speed>0&&stride!==lastStride||abs(t-renderedAt)>.042||lastCrown!==royal||lastSwing!==swing||lastFall!==fall||lastBrace!==brace){
   pose(t,angle,stride,speed,wake,royal,swing,fall,brace);paint();lastFall=fall;lastBrace=brace;
   lastCrown=royal;lastSwing=swing;
   renderedAt=t;lastWake=wake;lastAngle=angle;lastStride=stride;lastSpeed=speed;
  }
  ctx.save();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
  if(royal){
   if(!gear?.bare)diadem(ctx,regalia.base,regalia.axis,regalia.azimuth,t,false);
   if(!gear?.unarmed)goldMotion(ctx,regalia.sword,t,false)
  }
  const w=right-left,h=bottom-top;
  ctx.drawImage(frame.canvas,3,3,w,h,(left-O)/K,(top-P)/K,w/K,h/K);
  if(blink>.02&&gaze>-.3)for(let i=0;i<2;i++){
   const [x,y]=eyes[i],mask=ease(.14,.55,gaze+(i?-.32:.32)*sa);
   if(mask<=0)continue;
   const previous=ctx.globalAlpha;
   ctx.globalAlpha=previous*blink*mask;
   const glow=ctx.createRadialGradient(x,y,0,x,y,6);
   glow.addColorStop(0,'#f7e5ff');glow.addColorStop(.32,'#b931ffb0');glow.addColorStop(1,'#ad0dff00');
   ctx.fillStyle=glow;ctx.fillRect(x-6,y-6,12,12);
   ctx.fillStyle='#fffaff';
   ctx.beginPath();ctx.ellipse(x,y,1.54,1.13,i?-.3:.3,0,tau);ctx.fill();
   ctx.globalAlpha=previous;
  }
  if(royal){
   if(!gear?.bare)diadem(ctx,regalia.base,regalia.axis,regalia.azimuth,t,true);
   if(!gear?.unarmed)goldMotion(ctx,regalia.sword,t,true)
  }
  ctx.restore();
 };
}
