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
  [0x12164e,0x4630c8,0xb86dff,0xfff8ff], // glass
  [0x692244,0xcb5933,0xffbc58,0xfffbd4], // brass
  [0x022835,0x09855f,0x47d590,0xcfff9a], // leaf
  [0x430329,0xe50845,0xff5774,0xffdeea], // rose
  [0x562d69,0xca9bbe,0xffefd9,0xffffff], // ivory
  [0x5c153c,0xe5442a,0xff9c55,0xffecb2], // peach
  [0x221056,0x304dce,0x54cdff,0xedfcff], // blue
  [0x3e0b6b,0xa825c6,0xff78dc,0xffe0ff], // orchid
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
 // The glyph is fixed by luminance. Cache the fully coloured glyph tile
 // instead of resolving its colour and coverage afresh for every pixel.
 const tiles=new Uint32Array(ramps.length*64*cw*ch);
 const rgb=new Uint32Array(ramps.length*64);
 for(let i=0;i<ramps.length;i++)for(let j=0;j<64;j++){
  const h=j/21.01,k=floor(h),a=ramps[i][k],b=ramps[i][k+1];
  const value=shift=>mix(a>>shift&255,b>>shift&255,h-k)*min(1,.26+j*.11);
  const r=value(16),g=value(8),v=value(0);
  const char=round((glyphs.length-1)*j/63);
  rgb[i*64+j]=(v<<16)|(g<<8)|floor(r);
  for(let m=0;m<cw*ch;m++){
   const alpha=.088+.912*atlas[char*cw*ch+m]/31;
   tiles[(i*64+j)*cw*ch+m]=0xff000000|(v*alpha<<16)|(g*alpha<<8)|floor(r*alpha);
  }
 }
 const lowPower=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
 let sheet,frame,pixels,zbuf,ink,cols,rows,W,H,scale,origin,pan,cp,sp,time,drift;
 let glow,ember,energy,sw,sh;
 let previous=-1,width,height,reduced;
 function size(){
  width=canvas.width;height=canvas.height;
  cols=min(width,height)<540 ? 106 : lowPower ? 126 : 154;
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
 function dot(p,color,light){
  const i=round(p[0]),j=round(p[1]);
  if(i<0||i>=W||j<0||j>=H)return;
  const n=j*W+i;
  if(zbuf[n]>p[2])return;
  zbuf[n]=p[2];ink[n]=color*64+round(63*clamp(light));
 }
 function speck(x,y,z,color,light){dot(point(x,y,z,0),color,light)}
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
     .09+f*.26+(j===0 ? .48 : .085*cos(i*3-j))+.15*j+.1*sin(2*start+f*3)));
   }
   if(last)strip(last,row,2);
   last=row;
  }
 }
 // Slender branching sprays. Buds are staggered along the stem so the
 // outer contour grows past the silhouette after the large blooms open.
 function sprig(x,y,z,arc,start){
  const g=ease(start,start+1.46,time);
  if(!g)return;
  const side=x<0?-1:1;
  x+=sin(drift*1.93+start)*1.8;
  y+=cos(drift*1.7+start)*2;
  let last;
  for(let k=0;k<=20;k++){
   const s=k*.05*g,b=sin(s*PI),u=s*x+b*arc*side,v=s*y+b*14;
   const row=[point(u-.95,v+.61*side,s*z,.84),point(u+.95,v-.61*side,s*z,.42)];
   if(last)strip(last,row,2);
   last=row;
   if(k<12||k%2)continue;
   const t=ease(.5,.93,s),d=k%4?1:-1;
   for(let j=1;j<=9;j++){
    const f=t*j/9;
    const xx=u+side*f*(5.8-d*2),yy=v+f*(2+d*8-4*f);
    speck(xx,yy,z*s,2,.89);
    if(j===9&&t>.1){
     for(let m=0;m<5;m++){
      const a=tau*m/5+start;
      const h=(k===20?2.55:1.94)*t;
      const p=point(xx+h*cos(a),yy+h*sin(a),z*s+.25,.84+.14*sin(a));
      const q=point(xx+h*cos(a+.97),yy+h*sin(a+.97),z*s+.25,.77);
      tri(p,q,point(xx,yy,z*s+.64,.86),k===16?8:4);
     }
     speck(xx,yy,z*s+1,8,.95);
    }
   }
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
    if(i>6&&i<12)light+=.19*cos(5*a+phase+y*.13);
    row.push(point(u*r*sx,y*sy,v*r*sx,light));
   }
   if(last)strip(last,row,trim?1:i===12||i===8?10:0);
   last=row;
  }
  // Gilt festoons follow the glazed body, with a jewel at each cusp.
  for(let k=-3;k<=3;k++){
   const a=k*tau/9,shine=.74+.22*cos(a+phase);
   for(let i=-8;i<=8;i++){
    const f=i/8,b=a+f*PI/9,r=23.4-.9*(1-abs(f));
    speck(sin(b)*r*sx,(-32+6*sin(abs(f)*1.57))*sy,cos(b)*r*sx,1,shine);
   }
   const x=sin(a)*22.5*sx,z=cos(a)*22.5*sx;
   tri(point(x-1.6*sx,-34*sy,z,.99),point(x+1.6*sx,-34*sy,z,.75),point(x,-38*sy,z,.55),10);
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
  const lily=color===4||color===6,rose=color===3||color===5;
  const length=main?11:lowPower?5:7;
  for(let ring=0;ring<tier;ring++){
   const size=radius*(1-(lily ? .24 : .31)*ring);
   for(let k=0;k<count;k++){
    const angle=tau*(k+.46*ring+.056*sin(k*7))/count+curl;
    const a=cos(angle),b=sin(angle),seed=sin(k*8.2+ring*2+x);
    const open=ease(.34+.24*ring+.13*seed,2.22+.33*ring+.32*seed,age);
    const tip=(1.54-.27*ring+.15*seed+.09*wave+.045*sin(drift*2.55+k))*open;
    const span=(lily?2.52:rose?3.38:3.03)*size/count*(.5+.5*open);
    const petal=size*(1+.095*seed),spread=sin(tip),elevation=cos(tip);
    const base=.035+seed*.081+.09*(b-a)+.084*ring-.10*(1-open);
    let last;
    for(let i=0;i<=length;i++){
     const f=i/length,s=sin(f*PI),e=f*f;
     const reach=petal*(.084+f*spread+s*.13*(1-open)+s*.065);
     const lift=petal*(f*elevation+s*.19-e*open*.14+.035*sin(f*tau+seed)*s)+ring*.04*r;
     const edge=ease(.6,1,f);
     const width=span*s**(lily ? .76 : rose ? .46 : .61)*(.42+.95*f);
     const band=base+f*.75+.09+.17*edge+.045*sin(angle+drift*2.7+f*1.5);
     const row=[];
     const n=main?4:2;
     for(let j=-n;j<=n;j++){
      const v=j/n,h=width*v,groove=cos(v*9+seed);
      const u=reach+h*.094*seed+(rose ? .071 : .024)*size*edge*s*groove;
      const w=h+petal*(.11*seed*s+.064*e*open);
      const d=lift+abs(h)*.48-h*(.21+.21*seed)+.041*size*groove*s+edge*h*.32;
      const light=band-.51*v*v+.047*v+.063*groove*s+(abs(j)===n ? .27*edge : 0);
      row.push(project(a*u-b*w,b*u+a*w,d,light));
     }
     if(last)strip(last,row,color);
     last=row;
    }
   }
  }
  // An amber cluster of stamens, gradually revealed by the opening petals.
  const core=ease(1.34,2.33,age);
  if(core){
   const size=radius*(tier>1 ? .193 : .205)*core;
   const centre=project(0,0,radius*.41,.29);
   let prev;
   for(let i=0;i<=14;i++){
    const t=tau*i/14,next=project(cos(t)*size,sin(t)*size,radius*.32,.54+sin(t)*.28);
    if(prev)tri(centre,prev,next,8);
    prev=next;
   }
   // Spiral seeds and a halo of individual filaments, tilted with the bloom.
   for(let i=0;i<(main?38:17);i++){
    const t=2.4*i,f=sqrt(i/(main?38:17));
    dot(project(size*cos(t)*f,size*sin(t)*f,radius*(.46-.09*f),0),8,.53+.33*sin(t*7));
   }
   if(r>12)for(let i=0;i<(main?17:9);i++){
    const angle=i*tau/(main?17:9)+curl;
    const h=size*(1.42+.36*sin(i*2.57)+.066*cos(3*drift+i));
    const a=h*cos(angle),b=h*sin(angle);
    for(let j=0;j<=6;j++){
     const f=.45+j*.094;
     dot(project(a*f,b*f,radius*(.43+.081*f),0),j===6?4:8,j===6?1:.57);
    }
   }
  }
 }
 // Loose petals tumble about two axes on the last phrase.
 function falling(x,y,z,side,color,start){
  const t=(time-start)/2.57;
  if(reduced||t<=0||t>=1)return;
  const sway=sin(t*12),p=t*9+x,q=t*13+y;
  const u=x+side*(26*t+9*sway),v=y-97*t+7*sin(t*PI*3);
  const size=5.5*ease(0,.14,t)*(1-ease(.81,1,t)),depth=z+20*sway;
  let last;
  for(let j=0;j<=6;j++){
   const h=j/6,k=sin(PI*h),length=size*(h*2-1),row=[];
   for(let i=-1;i<=1;i++){
    const w=i*size*k*.68,d=cos(q)*w;
    row.push(point(u+length*cos(p)-d*sin(p),v+length*sin(p)+d*cos(p),
     depth+sin(q)*w+size*.45*k,.62-.26*i+.1*sin(q)+.12*k));
   }
   if(last)strip(last,row,color);
   last=row;
  }
 }
 function garden(){
  vase();
  sprig(74,56,-9,5,3.04);sprig(-81,25,3,-4,3.32);
  sprig(66,2,13,7,4.18);sprig(-55,77,-15,-4,4.35);
  leaf(-27,32,14,8,8,0);leaf(21,22,24,7,5,.14);
  leaf(-65,52,2,9,12,1.28);leaf(42,78,-8,7,9,1.66);
  leaf(64,0,27,9,9,2.1);leaf(79,34,1,10,14,2.25);
  leaf(-73,8,24,8,17,2.42);leaf(-36,87,2,9,11,2.56);
  leaf(-24,-15,26,5,16,2.72);leaf(13,92,-20,8,8,2.81);
  leaf(28,-20,27,5,19,3.04);leaf(-79,60,-5,8,14,3.25);
  leaf(67,75,-12,7,17,3.52);leaf(-54,-5,22,7,13,3.73);
  leaf(53,-1,16,6,12,4.1);leaf(-9,93,-15,6,7,4.34);
  bloom(-3,38,38,27,-.07,.14,3,0,7,2);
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
  falling(-60,51,36,-1,5,4.64);falling(62,35,31,1,3,5.06);
  falling(48,58,52,1,4,5.62);falling(-47,24,42,-1,7,6.02);
  falling(36,20,42,1,6,6.35);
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
   const offset=mat+lum;
   const spot=4*(floor(y/3)*sw+floor(x/3)),tone=rgb[offset];
   energy[spot]+=tone&255;energy[spot+1]+=tone>>8&255;energy[spot+2]+=tone>>16&255;
   let i=offset*ch*cw,k=(y*ch*cols+x)*cw;
   for(let j=0;j<ch;j++,k+=cw*cols-cw){
    for(let u=0;u<cw;u++)pixels[k++]=tiles[i++];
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
 // Reusable light stamps avoid per-frame canvas filters or shadow blur.
 function flare(warm){
  const g=layer(96,96),light=g.createRadialGradient(48,48,0,48,48,48);
  light.addColorStop(0,warm?'#fffdd9':'#e4ffff');
  light.addColorStop(.08,warm?'#ffc55b':'#81e2ff');
  light.addColorStop(.22,warm?'#f771287a':'#5279ff80');
  light.addColorStop(.52,warm?'#fb3e2221':'#7b34d42c');
  light.addColorStop(1,'#0000');
  g.fillStyle=light;g.fillRect(0,0,96,96);
  return g.canvas;
 }
 const warm=flare(true),cool=flare(false);
 function lights(span,top){
  const stamp=(source,x,y,a,b,alpha)=>{
   ctx.globalAlpha=clamp(alpha);
   ctx.drawImage(source,x-a,y-b,a*2,b*2);
  };
  const unit=span/H*scale*cw/ch;
  const cx=width/2,stage=ease(2.76,3.46,time);
  if(stage){
   // A faint coloured reflection directly under the foot of the vase.
   const floorY=top+span*origin/H+59*unit;
   stamp(cool,cx,floorY,span*.35,unit*8,.31*stage);
   stamp(warm,cx,floorY,span*.18,unit*1.1,.72*stage);
   if(!reduced)for(let k=0;k<3;k++){
    const t=(drift*.61+k/3)%1;
    ctx.globalAlpha=.14*sin(PI*t)*stage;
    ctx.lineWidth=max(1,.27*unit);
    ctx.strokeStyle=k===1?'#ffd998':'#aa9cff';
    ctx.beginPath();ctx.ellipse(cx,floorY,(15+47*t)*unit,(1.1+4*t)*unit,0,0,tau);ctx.stroke();
   }
  }
  const fade=ease(.07,1,time);
  for(let k=0;k<(lowPower?36:64);k++){
   const t=(drift*.129+k*.618)%1,seed=sin(k*379+4);
   const x=cx+width*.45*seed+span*.049*sin(t*tau+3*k),y=height*(1.04-1.12*t);
   const pulse=.6+.4*cos(t*23+k);
   const r=span*(k%5 ? .008 : .021)*(.5+pulse);
   const a=sin(t*PI)*fade*pulse*(k%5 ? .8 : .41);
   if(a>.03)stamp(k%3?warm:cool,x,y,r,r,a);
  }
  // The first bud catches the light. Each opening releases a tiny spray
  // of pollen. Sample the actual projection so the stars follow the stems.
  function glint(x,y,z,start,strong){
   const age=time-start;
   if(age<0||age>2.1)return;
   const p=point(x,y,z,0);
   const u=cx+(p[0]/W-.5)*span,v=top+p[1]/H*span;
   const peak=sin(PI*min(1,age/.88)),a=(strong ? .72 : .43)*peak;
   if(a>.01){
    const r=unit*(strong?14:9);
    stamp(warm,u,v,r,r,a);stamp(warm,u,v,r*1.6,r*.058,a);
    stamp(warm,u,v,r*.06,r*.66,a*.66);
   }
   if(reduced)return;
   for(let i=0;i<(strong?24:12);i++){
    const t=(age-(i%7)*.063)*.61;
    if(t<0||t>1)continue;
    const b=2.4*i,g=(11+8*sin(i*3+start))*unit*sqrt(t);
    const h=u+g*cos(b)+sin(t*6+i)*unit*2,m=v+g*sin(b)-t*t*unit*19;
    const r=unit*(1.06+.66*cos(b*4+t*9));
    stamp(warm,h,m,r,r,sin(t*PI));
   }
  }
  const bud=ease(0,1.5,time);
  glint((-3+1.55*sin(drift*1.82-.3))*bud,34+bud*4,38*bud,0,true);
  glint(-3,39,51,1.71,true);
  glint(35,61,30,3.17);glint(-47,58,14,3.51);glint(-51,23,25,4.19);
  glint(44,19,33,4.44);glint(-6,79,-2,4.73);glint(67,43,13,5.12);
  glint(-32,78,-9,6.11);glint(-13,-20,18,7.08);
 }
 return function draw(elapsedSeconds,reducedMotion=false){
  if(width!==canvas.width||height!==canvas.height){size();previous=-1}
  // The host caps the film at 30 fps before mapping its 17.55 s soundtrack
  // to this 8.5 s animation clock. Quantizing again would halve the rate.
  const tick=lowPower||reducedMotion?floor(elapsedSeconds*30):elapsedSeconds;
  if(tick===previous&&reduced===reducedMotion)return;
  previous=tick;reduced=reducedMotion;
  time=elapsedSeconds;drift=reduced?0:time;
  const zoom=reduced?1:2.2-1.116*ease(.76,2.72,time)-.084*ease(3.75,6.8,time);
  scale=W/195*zoom;
  const focus=reduced?17:mix(28,13,ease(.81,2.23,time))+4*ease(3.1,4.77,time);
  origin=H*.5+focus*scale*cw/ch;
  const turn=reduced?0:.19*sin(drift*1.09-.64);
  cp=cos(turn);sp=sin(turn);pan=reduced?0:(3-38*sp)*ease(.1,.95,time)*(1-ease(1,3,time));
  zbuf.fill(-200);ink.fill(0);garden();rain();print();
  const span=min(width,height);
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
  ctx.drawImage(glow.canvas,left,top,span,span);
  lights(span,top);ctx.restore();
 };
}
