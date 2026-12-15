// FLOWER • a clock-driven still life rendered into a monospace depth buffer.
// Work in y-up coordinates with the origin at the mouth of the vase.
export function makeBloom(canvas){
 const ctx=canvas.getContext('2d'),{PI,cos,sin,min,max,sqrt,abs,floor,round}=Math;
 const tau=PI*2,clamp=x=>max(0,min(x,1)),mix=(a,b,k)=>a+(b-a)*k;
 const ease=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
 const layer=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d',{willReadFrequently:true});
 };
 // Ordered ramps for glazed highlights, shadow, leaf veins and petal tips.
 const ramps=[
  [0x12144e,0x582be0,0xc076ff,0xfff8ff], // glass
  [0x692244,0xe56a36,0xffcb58,0xffffd4], // brass
  [0x022835,0x0d7353,0x4cc786,0xcfff9a], // leaf
  [0x38031f,0xe92564,0xff648a,0xffd9f0], // rose
  [0x512961,0xc9a5c6,0xfff3d4,0xffffff], // ivory
  [0x5c1a3c,0xe54339,0xff9665,0xffe7af], // peach
  [0x152067,0x304dce,0x60c9ff,0xedfcff], // blue
  [0x412072,0xbf37c2,0xff89de,0xffe0ff], // orchid
  [0x4a1142,0xff6b29,0xffd846,0xfffbe2], // pollen
  [0x10105b,0x426cb0,0x75ddff,0xc5faff], // rain
  [0x161459,0x128ec2,0x9efdfb,0xe0fafe]  // enamel
 ];
 const glyphs='..:=-+i1|/xtvYJ0LZpdb%8@#MW$';
 const cw=7,ch=11,mask=layer(cw*glyphs.length,ch);
 mask.font='bold 11px monospace';mask.textAlign='center';mask.textBaseline='middle';mask.fillStyle='#fff';
 for(let i=0;i<glyphs.length;i++)mask.fillText(glyphs[i],(i+.5)*cw,ch*.5);
 const data=mask.getImageData(0,0,mask.canvas.width,ch).data;
 const atlas=new Uint8Array(cw*ch*glyphs.length);
 for(let g=0;g<glyphs.length;g++)for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
  const coverage=data[4*((g+glyphs.length*y)*cw+x)+3];
  atlas[(g*ch+y)*cw+x]=min(31,round(31*coverage/205));
 }
 const rgb=new Uint32Array(ramps.length*64*32);
 for(let i=0;i<ramps.length;i++)for(let j=0;j<64;j++){
  const h=j/21.01,k=floor(h),a=ramps[i][k],b=ramps[i][k+1];
  const value=shift=>mix(a>>shift&255,b>>shift&255,h-k)*min(1,.26+j*.11);
  const r=value(16),g=value(8),v=value(0);
  for(let m=0;m<32;m++){
   const alpha=.088+.912*m/31;
   rgb[(i*64+j)*32+m]=0xff000000|(v*alpha<<16)|(g*alpha<<8)|floor(r*alpha);
  }
 }
 let sheet,frame,pixels,zbuf,ink,cols,rows,W,H,scale,origin,pan,cp,sp,time,drift;
 let glow,ember,energy,sw,sh;
 let previous=-1,width,height,reduced;
 function size(){
  width=canvas.width;height=canvas.height;
  cols=min(width,height)<540 ? 112 : 154;
  rows=round(cols*cw/ch);W=cols*2;H=rows*2;
  zbuf=new Float32Array(W*H);ink=new Uint16Array(W*H);
  sheet=layer(cols*cw,rows*ch);frame=sheet.createImageData(cols*cw,rows*ch);
  pixels=new Uint32Array(frame.data.buffer);
  sw=Math.ceil(cols/3);sh=Math.ceil(rows/3);
  glow=layer(sw,sh);ember=glow.createImageData(sw,sh);
  energy=new Uint16Array(4*sw*sh);
 }
 // Two samples per character axis keep slim stems and curved rims coherent.
 function tri(a,b,c,material){
  const x=a[0],y=a[1],bx=b[0]-x,by=b[1]-y,cx=c[0]-x,cy=c[1]-y;
  const det=bx*cy-cx*by;
  if(abs(det)<.002)return;
  const i0=max(0,Math.ceil(min(x,b[0],c[0]))),i1=min(W-1,max(x,b[0],c[0]));
  const j0=max(0,Math.ceil(min(y,b[1],c[1]))),j1=min(H-1,max(y,b[1],c[1]));
  const u=cy/det,v=-cx/det,p=-by/det,q=bx/det;
  for(let j=j0;j<=j1;j++){
   let l=u*(i0-x)+v*(j-y),m=p*(i0-x)+q*(j-y),n=j*W+i0;
   for(let i=i0;i<=i1;i++,n++,l+=u,m+=p){
    if(l<-.0001||m<-.0001||l+m>1.0001)continue;
    const z=a[2]+l*(b[2]-a[2])+m*(c[2]-a[2]);
    if(z<zbuf[n])continue;
    zbuf[n]=z;
    ink[n]=material*64+max(1,round(63*clamp(a[3]+l*(b[3]-a[3])+m*(c[3]-a[3]))));
   }
  }
 }
 // Only two successive strips are live (at most 2 × 53 vertices).
 const pool=Array.from({length:128},()=>[.1,.1,.1,.1]);
 let cursor=0;
 function point(x,y,z,light){
  const depth=z*cp-x*sp,p=pool[(cursor++)&127];
  p[0]=W*.5+(x*cp+z*sp+pan)*scale;
  p[1]=origin-(y-.099*depth)*scale*cw/ch;
  p[2]=depth+.099*y;p[3]=light;
  return p;
 }
 function strip(a,b,color){
  for(let j=1;j<a.length;j++){
   tri(a[j-1],a[j],b[j],color);
   tri(a[j-1],b[j-1],b[j],color);
  }
 }
 function speck(x,y,z,color,light){
  const p=point(x,y,z,0),i=round(p[0]),j=round(p[1]);
  if(i<0||i>=W||j<0||j>=H)return;
  const n=j*W+i;
  if(zbuf[n]>p[2])return;
  zbuf[n]=p[2];ink[n]=color*64+round(63*clamp(light));
 }
 function stem(x,y,z,bend,width,color=2){
  let last;
  for(let i=0;i<=9;i++){
   const f=i/9,s=sin(f*PI);
   const xx=x*f+s*bend,yy=y*f+s*abs(x)*.25,zz=z*f;
   const row=[point(xx-width,yy,zz,.61),point(xx+width,yy,zz,.23)];
   if(last)strip(last,row,color);
   last=row;
  }
 }
 // A folded blade with a twisting midrib, curled in the wind.
 function leaf(x,y,z,w,curve,start){
  const s=ease(start,start+1.7,time);
  if(!s)return;
  x=(x+sin(drift*2+start)*2)*s;y=(y+cos(drift*2+start)*2)*s;
  const xx=sin(start*4)*6,yy=2,zz=z>0?13:0;
  let last;
  for(let i=0;i<=10;i++){
   const f=i*.1,k=sin(f*PI),width=w*k**.77*s;
   const tilt=curve*.6*(f-.5),dx=x,dy=y+curve*(.5-f)*8;
   const norm=1/(sqrt(dx*dx+dy*dy)||1);
   const row=[];
   for(let j=-2;j<=2;j++){
    const h=width*j*.5;
    row.push(point(xx+x*f+h*dy*norm,yy+y*f+k*curve-h*dx*norm,
     zz+(z-zz)*f+h*tilt*.07-abs(h)*.47,
     .12+f*.21+(j===0 ? .41 : 0)+j*.09+.12*sin(2*start+f*3)));
   }
   if(last)strip(last,row,2);
   last=row;
  }
 }
 function vase(){
  const g=ease(1.08,3.34,time);
  if(!g)return;
  const sx=.12+.88*ease(.12,1,g),sy=sqrt(g),phase=drift*.7;
  const profile=[[0,10],[-1,15],[-4,15],[-5,12],[-10,13],[-13,17],[-16,20],[-20,22],[-26,23],[-32,22],[-39,20],[-47,15],[-51,12],[-54,11],[-55,14],[-57,14],[-58,13]];
  let last;
  for(let i=0;i<profile.length;i++){
   const [y,r]=profile[i],row=[],trim=i===2||i===6||i===13||i===15;
   for(let j=0;j<=52;j++){
    const ang=tau*j/52,a=ang+pan*.003,u=sin(a),v=cos(a),nx=u*cp+v*sp;
    const shine=max(0,cos(a+.58+.16*sin(y*.15)+sp));
    const gloss=shine**54*.54+max(0,cos(a-1.15+sp))**140*.46;
    let light=.29+.16*v-.15*nx+.085*sin(ang*10+phase)+gloss;
    if(i===6||i===12||i===14)light+=.14;
    if(i===3||i===4||i===1)light-=.18;
    if(i>6&&i<12)light+=.16*cos(5*a+phase+y*.13);
    row.push(point(u*r*sx,y*sy,v*r*sx,light));
   }
   if(last)strip(last,row,trim?1:i===12||i===8?10:0);
   last=row;
  }
  for(const d of [-1,1]){
   last=null;
   const e=ease(1.94,3.62,time);
   for(let k=0;k<=18;k++){
    const a=k*PI/18;
    const x=12+6*k/18+16*sin(a)*e,y=-9+4*sin(a*2)-26*k/18;
    const row=[];
    for(let j=-1;j<=1;j++){
     const w=j*1.9;
     row.push(point((x+w*sin(a))*sx*d,(y+w*cos(a))*sy,0,.45+.24*cos(a*3)+.31*(j===0)));
    }
    if(last)strip(last,row,1);
    last=row;
   }
  }
 }
 // Build a corolla in its own tilted tangent frame. Each petal unrolls
 // outwards from the receptacle with a separate hinge, fold and delay.
 function bloom(x,y,z,r,yaw,pitch,color,start,count,tier){
  const age=time-start,g=ease(0,1.5,age);
  if(!g)return;
  const main=start===0;
  const wave=sin(1.82*drift+x*.1);
  const xx=x*g+wave*1.55*g,yy=main?34+g*4:(y+wave*.75)*g,zz=z*g;
  stem(xx,yy,zz,-.14*xx,r*.052*(main?ease(.1,.6,time):1));
  yaw+=wave*.046;pitch+=.05*cos(2*drift+y*.4)+.93*(1-ease(.2,2,age));
  const ca=cos(yaw),sa=sin(yaw),cb=cos(pitch),sb=sin(pitch);
  const radius=r*ease(.12,1.28,age);
  if(radius<.1)return;
  const project=(u,v,d,l)=>point(xx+u*ca+sa*(d*cb-v*sb),yy+v*cb+d*sb,zz-u*sa+ca*(d*cb-v*sb),l);
  const curl=drift*.035+y*.24;
  for(let ring=0;ring<tier;ring++){
   const size=radius*(1-.265*ring);
   for(let k=0;k<count;k++){
    const angle=tau*(k+.46*ring+.04*sin(k*7))/count+curl;
    const a=cos(angle),b=sin(angle),seed=sin(k*8.2+ring*2+x);
    const open=ease(.44+.19*ring+.09*seed,2.38+.19*ring+.2*seed,age);
    const tip=(1.56-.29*ring+.095*seed)*open+.07*wave*open;
    const span=(tier>1?3.13:2.8)*size/count*(.50+.5*open);
    const petal=size*(1+.1*seed),spread=sin(tip),elevation=cos(tip);
    const base=.06+seed*.08+.066*(b-a)+.06*ring-.09*(1-open);
    let last;
    for(let i=0;i<=7;i++){
     const f=i/7,s=sin(f*PI),e=f*f;
     const reach=petal*(.085+f*spread+s*.11*(1-open)+s*.045);
     const lift=petal*(f*elevation+s*.24-e*open*.13)+ring*.04*r;
     const width=span*s**.66*(.40+.85*f);
     const band=base+f*.85+(main ? .05+.13*ease(.6,.96,f) : .07)+.04*sin(angle+drift*2.7+f*1.5);
     const row=[];
     for(let j=-2;j<=2;j++){
      const v=j*.5,h=width*v;
      const u=reach+h*.05*seed;
      const d=lift+abs(h)*.43-h*.22+.019*r*cos(9*v+seed)*s;
      const light=band-.50*v*v+.03*v+.055*sin(9*v+angle)*s;
      row.push(project(a*u-b*h,b*u+a*h,d,light));
     }
     if(last)strip(last,row,color);
     last=row;
    }
   }
  }
  // An amber cluster of stamens, gradually revealed by the opening petals.
  const core=ease(1.34,2.33,age);
  if(core){
   const size=radius*(tier>1 ? .235 : .25)*core;
   const centre=project(0,0,radius*.41,.41);
   let prev;
   for(let i=0;i<=14;i++){
    const t=tau*i/14,next=project(cos(t)*size,sin(t)*size,radius*.32,.7+sin(t)*.25);
    if(prev)tri(centre,prev,next,8);
    prev=next;
   }
   for(let i=0;i<22;i++){
    const t=2.4*i,f=sqrt(i/22),a=size*cos(t)*f,b=size*sin(t)*f;
    const d=radius*(.46-.09*f);
    speck(xx+a*ca+sa*(d*cb-b*sb),yy+b*cb+d*sb,zz-a*sa+ca*(d*cb-b*sb),1,.64+.32*sin(t*7));
   }
  }
 }
 function garden(){
  vase();
  leaf(-27,32,14,8,8,0);leaf(21,22,24,7,5,.14);
  leaf(-65,52,2,9,12,1.28);leaf(42,78,-8,7,9,1.66);
  leaf(64,0,27,9,9,2.1);leaf(79,34,1,10,14,2.25);
  leaf(-73,8,24,8,17,2.42);leaf(-36,87,2,9,11,2.56);
  leaf(-24,-15,26,5,16,2.72);leaf(13,92,-20,8,8,2.81);
  leaf(28,-20,27,5,19,3.04);leaf(-79,60,-5,8,14,3.25);
  leaf(67,75,-12,7,17,3.52);leaf(-54,-5,22,7,13,3.73);
  leaf(53,-1,16,6,12,4.1);leaf(-9,93,-15,6,7,4.34);
  bloom(-3,38,38,26,-.07,.14,3,0,6,2);
  bloom(33,58,19,22,.35,.35,4,1.48,7,2);
  bloom(-44,55,5,21,-.45,.42,5,1.83,6,2);
  bloom(-48,22,18,17,-.42,.09,7,2.43,7,1);
  bloom(41,20,28,17,.28,-.19,6,2.64,6,1);
  bloom(-7,77,-9,17,.17,.42,7,2.82,7,2);

  bloom(-25,9,32,10,-.33,-.14,4,3.19,7,1);
  bloom(64,41,8,15,.55,.33,3,3.28,7,2);

  bloom(17,7,29,10,.21,.13,5,3.74,7,1);
  bloom(11,72,-4,9,-.16,.62,6,3.93,6,1);
  bloom(-32,78,-9,9,.52,.36,8,4.18,7,1);
  bloom(-65,35,24,9,-.21,-.29,4,4.31,6,1);
 }
 function rain(){
  const top=origin/scale*ch/cw;
  for(let k=0;k<7;k++){
   const seed=sin(k*7+2),rate=142+25*seed,length=26-15*seed;
   const stop=1-ease(1.3,3.8,time);
   if(!stop||reduced)break;
   for(let j=0;j<length;j++){
    const f=(time*rate+k*20)%(top+54),y=top-f+2*j;
    if(y<30||y>top)continue;
    const x=(k-3)*(.6+.05*y)+sin(.086*y+k+drift*1.8)*1.6;
    speck(x-pan,y,-9,9,stop*(1-j/length)*(.98+.24*seed));
   }
  }
  for(let k=0;k<149;k++){
   const t=(drift*.235+k*.618)%1,seed=sin(k*379);
   const x=seed*(48+42*ease(1.6,5,time)+15*t)+3*sin(t*6+k*3);
   const y=-55+t*156+20*seed;
   const power=sin(t*PI)*ease(.25,2.69,time)*(.53+.27*cos(34*t+k));
   if(power<.15)continue;
   const mat=k%3?9:1,z=k%9?-40:56;
   speck(x,y,z,mat,power);
   if(power>.74){
    for(const n of [-1,1]){
     speck(x+n*1.8,y,z,mat,power*.61);speck(x,y+n*2.7,z,mat,power*.61);
    }
   }
  }
 }
 function print(){
  pixels.fill(0);energy.fill(0);
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const p=2*x+2*y*W,a=ink[p],b=ink[p+1],c=ink[p+W],d=ink[p+W+1];
   if(!(a|b|c|d))continue;
   const v1=a&63,v2=b&63,v3=c&63,v4=d&63;
   const peak=max(v1,v2,v3,v4);
   const mat=(peak===v1?a:peak===v2?b:peak===v3?c:d)&~63;
   const lum=round(.30*peak+.175*(v1+v2+v3+v4));
   const offset=(mat+lum)*32;
   const char=round((glyphs.length-1)*lum/63);
   const spot=4*(floor(y/3)*sw+floor(x/3)),tone=rgb[offset+31];
   energy[spot]+=tone&255;energy[spot+1]+=tone>>8&255;energy[spot+2]+=tone>>16&255;
   let i=char*ch*cw,k=(y*ch*cols+x)*cw;
   for(let j=0;j<ch;j++,k+=cw*cols-cw){
    for(let u=0;u<cw;u++)pixels[k++]=rgb[offset+atlas[i++]];
   }
  }
  sheet.putImageData(frame,0,0);
  // A diffuse phosphor halo around the lit characters, in a tiny light map.
  const data=ember.data,step=4*sw;
  for(let i=step;i<data.length-step;i+=4){
   if(i%step===0||(i+4)%step===0)continue;
   for(let ch=i;ch<i+3;ch++){
    data[ch]=.015*energy[ch]+.0025*(energy[ch-4]+energy[ch+4]+energy[ch-step]+energy[ch+step]);
   }
   data[i+3]=255;
  }
  glow.putImageData(ember,0,0);
 }
 return function draw(elapsedSeconds,reducedMotion=false){
  if(width!==canvas.width||height!==canvas.height){size();previous=-1}
  const tick=floor(elapsedSeconds*30);
  if(tick===previous&&reduced===reducedMotion)return;
  previous=tick;reduced=reducedMotion;
  time=elapsedSeconds;drift=reduced?0:time;
  const zoom=reduced?1:2.2-1.08*ease(.76,2.72,time)-.12*ease(3.75,6.8,time);
  scale=W/195*zoom;
  const focus=reduced?17:mix(28,13,ease(.81,2.23,time))+4*ease(3.1,4.77,time);
  origin=H*.5+focus*scale*cw/ch;
  const turn=reduced?0:.19*sin(drift*1.09-.64);
  cp=cos(turn);sp=sin(turn);pan=reduced?0:(3-38*sp)*ease(.1,.95,time)*(1-ease(1,3,time));
  zbuf.fill(-200);ink.fill(0);garden();rain();print();
  const span=min(width*(height>width?1.055:1),height);
  const left=(width-span)/2,top=(height-span)/2;
  ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
  if(top>0&&!reduced&&time<3.8){
   // Continue the data stream to the viewport edge on a tall phone.
   const font=min(12,max(6,span/76)),taper=1-ease(1.3,3.8,time);
   ctx.fillStyle='#81cdff';ctx.font='bold '+font+'px monospace';ctx.textAlign='center';
   for(let i=0;i<4;i++){
    let y=((time*span*1.35+top*i*.7)%(top+span*.3));
    const x=width*.5+sin(i*3.47)*span*.104;
    for(let j=0;j<17;j++,y-=font){
     if(y<0||y>top)continue;
     ctx.globalAlpha=(1-j/17)*.47*taper;
     ctx.fillText(glyphs[(i*81+j*41)%glyphs.length],x,y);
    }
   }
   ctx.globalAlpha=1;
  }
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
  ctx.drawImage(sheet.canvas,left,top,span,span);
  ctx.globalCompositeOperation='lighter';
  ctx.drawImage(glow.canvas,left,top,span,span);ctx.restore();
 };
}
