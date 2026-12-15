/* Farland Violet V6: dimensional hand textures and cinematic ASCII shading. */
(()=>{'use strict';
const {sin,cos,PI,abs,hypot,min,max,exp,atan2,sqrt}=Math,T=2*PI;
const clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)},bell=x=>exp(-x*x);
function rnd(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const cuts=[[0,'eye'],[.56,'morph'],[.83,'hands'],[1.13,'corruption'],[1.28,'reward'],[1.46,'noise'],[1.72,'black'],[1.98,'type'],[2.24,'molecule'],[2.52,'handScan'],[2.88,'corruption'],[3.12,'core'],[3.48,'figure'],[3.78,'cursor'],[4.06,'type'],[4.34,'windows'],[4.68,'dopamineField'],[5.24,'morph'],[5.54,'singularity'],[5.83,'columns'],[6.04,'black'],[6.21,'formula'],[6.52,'spectrum'],[6.82,'hands'],[7.12,'code'],[7.42,'brain'],[7.72,'wave'],[8.16,'brainSlice'],[8.48,'palm'],[8.77,'profile'],[9.08,'corruption'],[9.39,'ring'],[9.70,'figure'],[10.23,'columns'],[10.52,'singularity'],[10.82,'hands'],[11.12,'eye'],[11.43,'vortex'],[11.74,'morph'],[12.04,'core'],[12.35,'torus'],[12.65,'gears'],[12.95,'handScan'],[13.52,'network'],[13.81,'type'],[14.12,'noise'],[14.43,'hands'],[14.72,'corruption'],[15.03,'type'],[15.32,'brain'],[15.62,'handScan'],[15.93,'palm'],[16.13,'figure'],[16.30,'eyeMolecule'],[16.46,'cursor'],[16.76,'wave'],[17.06,'lattice'],[17.37,'timer'],[17.67,'ring'],[17.97,'eye'],[18.27,'corruption'],[18.58,'spectrum'],[19.15,'figure'],[19.46,'corruption'],[20.10,'core'],[20.40,'singularity'],[20.68,'profile'],[20.98,'morph'],[21.56,'hands'],[21.87,'black'],[22.01,'eye'],[22.47,'end']];
const duration=22.833333;
// Distances are measured to the tip anchors, in screen space, so a rotated
// wrist or a different shot duration cannot reset the gap between fingers.
// The relay enters at p=0 and the final strike is enabled only after p=1.
const reaches=cuts.flatMap(([at,name],i)=>name==='hands'?[[at,cuts[i+1][0]-at]]:[]);
function handPose(w,h,p,entry=1,strike=0){
 const portrait=ease((1.29-w/h)/.77),s=min(w,h);
 const unit=min(w,2.16*h)*(1+.26*portrait);
 const gap=lerp(.55*w,unit*lerp(.109,.043,p),entry)*(1-strike);
 const rise=min(gap*(.18+.57*portrait)+.024*s*sin(entry*PI),h*(.048+.34*portrait));
 const span=min(w*(.626+.214*portrait),h*1.31)*(.936+.046*p+.018*strike);
 const angle=.024+.45*portrait+.031*(1-p)+.035*(1-entry);
 const cy=h*(.46-.042*ease((615-h)/200)*p);
 return {gap,rise,span,angle,cy,tips:tipAnchors}
}
// Advance even between cuts, concentrating part of the movement on the
// five shots in which the hands are visible. No per-shot return to zero.
function reachProgress(time){
 let advance=0;
 for(const [at,len] of reaches)advance+=ease((time-at)/len);
 return .52*clamp(time/duration)+.48*advance/reaches.length
}
function shotAt(t){t=((t%duration)+duration)%duration;let i=cuts.length-1;while(i>0&&t<cuts[i][0])i--;let end=cuts[i+1]?.[0]??duration;return {name:cuts[i][1],index:i,t:t-cuts[i][0],life:end-cuts[i][0],time:t}}
// Original 3-D depth-rendered tapered hand meshes, with knuckle and tendon lighting.
const HAND_W=260,HAND_H=125,HAND_DATA=['Dw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8D4ADQ4NTC0Q8H4NrADw8PDw8PDw8PDw8PCuHT7NPDDO7Twg8PDw8PDw8PDw8PDwDo39bA0OAC0ADT5N/Rwg8PDw8PDw8PDw8PCebf3eHS5tTi3MHRwbAPDw8PDw8PDw8PDwPl1ODS4dHg397q18HQx9AA0sAPDw8PDw8PDw8PCeHQ4dXq39ru2cjQ4NDi0MIPDw8PDw8PDw8PBNDi1Ovawt7q3Mnawg8PDw8PDw8PDw7k0u3Xz8HU5NzP1sTRwrAPDw8PDw8PDw8G0ODR4dPr18exz9fPw7TB1MnSwg8PDw8PCdjv5NDi0eHR4tDi0OLQ4tDl0urWx7+yxNHJv7TA08KxyNLCDw8PDw8G39/f3urUxraqucS/vMW1ytHCsA8PDw8PAt/f39nt1MO2r6a5r6q1pLTJ0sIPDw8PD9/f39fs1cOzpp+RpbOokKGSoJKgka6QpbTJ0sIPDw8PDN/f39fn1sWzo5+ZqZ+boJqks8rRwg8PDw8J39/f39HGtKOXj4GUpZiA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QTAgMFAFwNGwkIFyYFBAMFBgDw8PDw8PDw8PDw8PDsOwkIBQMUAGYVNBMkAFwNHAsJBxYVBBMCBADw8PDw8PDw8PDw8PDcSxoIBgQQdxYlRAUASw0cCwoIBgUEEwIjBADw8PDw8PDw8PDw8PC8DQ4cCwoZCAcGBRB4F1YVEDoLHAoJCAcFAwIzFADw8PDw8PDw8PDw8PCsDQ4tCwoYFwYFBgcAdygnJgUQOQopBwYFBAIzFADw8PDw8PDw8PDw8PCqDQ4NHAsJCBcGBRQGAJgHGBcmBRcAKBcmBAMCEyDw8PDw8PDw8PDw8PDaCyoJCAcGFRMCAwUAmGcGBQYARwUUAwITFADw8PDw8PDw8PDw8PD5KAcGFQMyAQMAqlkIBwYQRgUDAhMUAPDw8PDw8PDw8PDw8PAXFgUUAwIzJACdHAsMCxoJCAcQVgQDBAUA8PDw8PDw8PDw8PDw8DcGBAMCIzQFAH0uHQsqGRgHCADw8PDw8PDw8PDw8PDw9gUDBCDNDw49CwoJOAcYAPDw8PDw8PDw8PDw8PDw8BsNPBsKCRgHNgcA8PDw8PDw8PDw8PDw8PDwCQs6GRgnFgUmAPDw8PDw8PDw8PDw8PDw8AgJCDcmNRQCAwUA8PDw8PDw8PDw8PDw8PDwCAcGJSQTQhMA8PDw8PDw8PDw8PDw8PDwJgUEAxKTBADw8PDw8PDw8PDw8PDw8PA1AwIDlAUA8PDw8PDw8PDw8PDw8PDwVQQFAAUA8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8C','Dw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDwDA1eHQAOAPDw8PDw8PDw8PDw8PDwzg1u/S4NTA0A8PDw8PDw8PDw8PDw8K1OXf39DAAtMAwA8PDw8PDw8PDw8PDwnS5d/f2uPXwNLA0QCwDw8PDw8PDw8PDwXgANDg1sHRAOAA0eXR7+fewN/S4dDh1MDRwdHB0MAA0A8PDw8PDw8PDuDQ4dLv4NDi0e/t28Lf39Hh0eDR4dLAsg8PDw8PDw8PAujf2O/n3sXQ4dPB39/R4NPHDw8PDw8PDwjm397l1uPf0MrVzdDB39Dj0cXUxA8PDw8O0ADA39HA3eLV6t/f2M/As8DTwrrPxNDi0cKzxNXEsA8PB9/v0e/v4dLg0O7f2MXQzL+xw7KhsaGwprGgvcHSwbKiscjWw9DgDw8B39/f39Lv4d/XzL+woLGntKuZrLSgkKGSobTL0eLQwLPAALAPCN/f393v4dnPx7uvrJuJkIKRgJuBkIORpLbE0OHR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koFwYFAxUALA0MCwoZCCcFBggA8PDw8PDw8PDw8PDw7A0ODRsJCAcVAxUGAHkKKQgXBQQDBAAtDg0MChkIBwYlBgDw8PDw8PDw8PDw8PDqDA0cCgkHBgUEAwIBBACKCzoIBwUDFQAMDQ4NGwkIFxUEAwQFAPDw8PDw8PDw8PDw8OoLKQgHBQMCMwQAjEoJBwUDBAAMDSwLCQgHBgUUAwEDBQDw8PDw8PDw8PDw8PDpGBcGBAMCIwQAnEsKCQcFBBsMDQwLCgkIBgUEAwI0APDw8PDw8PDw8PDw8PcWBQQDAhMgnSs6CQgHBQQGCgsaCQgHBgUDAiMg8PDw8PDw8PDw8PDw8AcGBAMCAxQArA0OHAsaCQgXBgUQCRgXBgUEAwITIPDw8PDw8PDw8PDw8PA2BQMEBQC9Di0LChkIBwYVFgAHFhUEAwITFADw8PDw8PDw8PDw8PDw8FwOHQwLCggnBgUEAwQHAAYUAxITFADw8PDw8PDw8PDw8PDw8GoMKwoJCAcGBRQDAgEEACYEAwIDBAUA8PDw8PDw8PDw8PDw8PCJChkYBwYFAxIzBQBEEPDw8PDw8PDw8PDw8PDwuBcWFQQCQxQA8PDw8PDw8PDw8PDw8PDwNwYFFAMCIzQA8PDw8PDw8PDw8PDw8PDwZQQCIxQQ8PDw8PDw8PDw8PDw8PDwtQMUEPDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8I'];
const handCache=new Map();
// Share the exact boundary of the rounded masks with the contact stage.
const tipAnchors=[73,48.5].map(y=>({x:250/HAND_W,y:y/HAND_H}));
function handValues(right){const i=right?1:0;if(handCache.has(i))return handCache.get(i);const bytes=atob(HAND_DATA[i]),out=new Uint8Array(HAND_W*HAND_H);let k=0;for(let j=0;j<bytes.length;j++){let v=bytes.charCodeAt(j);out.fill(v>>4,k,k+(v&15)+1);k+=(v&15)+1}if(k!==out.length)throw Error('Hand mesh texture data is invalid');handCache.set(i,out);return out}
function handMask(right){const v=handValues(right),a=canvas(HAND_W,HAND_H),c=a.getContext('2d'),im=c.createImageData(HAND_W,HAND_H);for(let i=0;i<v.length;i++){if(!v[i])continue;let lum=Math.round((v[i]-1)/14*255);im.data.set([lum,lum,lum,255],i*4)}c.putImageData(im,0,0);return a}
// The emissive field, edge light and two scales of type are baked once.
// Both hands share a mask-space layout. Mirror only the right-hand glyphs
// here so they read left-to-right after the wrist is flipped in the scene.
function handTexture(right){
 const data=handValues(right),scale=5,w=HAND_W*scale,h=HAND_H*scale;
 const a=canvas(w,h),c=a.getContext('2d',{willReadFrequently:true}),light=canvas(HAND_W,HAND_H),lc=light.getContext('2d');
 const im=lc.createImageData(HAND_W,HAND_H),pixels=im.data;
 const tones=['#5e3ba1','#8552dc','#a16af8','#b38bff','#c6acff','#dbcbff','#eee4ff','#fffaff','#ffffff','#c36cff','#f7baff'];
 // The two fixed-size binary stencils avoid platform font substitution.
 // Their contours are sampled once, so thousands of glyphs can be painted
 // in a single image buffer without thousands of canvas draw calls.
 const palette=tones.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
 function stencil(s){
  const ac=canvas(2*s,s).getContext('2d',{willReadFrequently:true});
  ac.lineJoin='round';ac.lineCap='round';ac.lineWidth=2.65;
  const scale=s/16;
  ac.translate(s*.5,s*.5);ac.scale(right?-scale:scale,scale);
  ac.beginPath();ac.moveTo(-3.7,2);ac.lineTo(-3.7,-2);ac.arc(0,-2,3.7,PI,T);
  ac.lineTo(3.7,2);ac.arc(0,2,3.7,0,PI);ac.stroke();
  ac.translate(right?-16:16,0);
  ac.beginPath();ac.moveTo(-3.1,-3.3);ac.lineTo(.45,-5.7);ac.lineTo(.45,5.7);
  ac.moveTo(-3.3,5.7);ac.lineTo(3.65,5.7);ac.stroke();
  return ac.getImageData(0,0,2*s,s).data;
 }
 const fine=stencil(6),large=stencil(14);
 const energy=new Float32Array(data.length),edge=new Uint8Array(data.length);
 const tipY=right?48.5:73;
 // Relight the joints toward the point of contact. The secondary indigo
 // rim reveals the underside of curled fingers even on a black field.
 for(let y=1;y<HAND_H-1;y++)for(let x=0;x<HAND_W;x++){
  const k=y*HAND_W+x,z=data[k];if(!z)continue;
  const u=data[k-HAND_W],d=data[k+HAND_W],l=x?data[k-1]:z,r=data[k+1];
  const edgeLight=!u||!d||!l||!r,falloff=bell((x-250)/29)*bell((y-tipY)/16);
  const key=(z-1)/14,shine=clamp(key*1.16-.17),rim=edgeLight?(u?.30:.58):0;
  const detail=clamp(.65+(4*z-(u||z)-(d||z)-(l||z)-(r||z))*.065);
  // Tangential highlights run along the raised tendons and turn toward the knuckles.
  const wrist=bell((x-86)/67),bend=right?1.8:5.8;
  const line=y-47+bend*bell((x-108)/39)-.025*(x-90);
  const sinew=wrist*(.28*bell((line+3)/1.9)+.25*bell((line-5)/2.6)-.21*bell(line/2.5));
  const glint=bell((x-138)/21)*bell((y-(right?38:36))/4.5);
  const v=clamp(.075+shine*(.84+.24*detail)+rim+.43*falloff+sinew+.24*glint);
  energy[k]=v;edge[k]=+edgeLight;
  const band=1-.12*sin(.22*x+.85*y);
  pixels[4*k]=62+133*v;pixels[4*k+1]=16+130*v*v;pixels[4*k+2]=252;
  pixels[4*k+3]=(8+120*v*v+(edgeLight?22:0))*band;
 }
 lc.putImageData(im,0,0);c.drawImage(light,0,0,w,h);
 // Follow the curvature of the metacarpals into the extended index finger.
 function arc(x,y){
  const wrist=bell((x-11)/68)*7,knuckle=bell((x-126)/34)*-3.1;
  const axis=right?wrist+knuckle+max(0,x-165)*.083:wrist+knuckle+max(0,x-145)*.306;
  return y+axis*(1-ease((y-47)/39)*(1-ease((x-162)/30)))+.65*sin(x*.085+y*.14)+.26*sin(x*.21+y*.13)
 }
 const frame=c.getImageData(0,0,w,h),rgba=frame.data;
 function stamp(bit,x,y,s,tone,alpha){
  const mask=s===6?fine:large,color=palette[tone],opacity=clamp(alpha)/255;
  const X=Math.round(x)-s/2,Y=Math.round(y)-s/2;
  const xmin=max(0,-X),xmax=min(s,w-X);
  for(let row=0;row<s;row++)for(let col=xmin;col<xmax;col++){
   const ink=opacity*mask[4*((row*2+bit)*s+col)+3];if(!ink)continue;
   const i=4*((row+Y)*w+col+X),a=ink+(1-ink)*rgba[i+3]/255;
   const q=ink/a;
   rgba[i]+=q*(color[0]-rgba[i]);rgba[i+1]+=q*(color[1]-rgba[i+1]);
   rgba[i+2]+=q*(color[2]-rgba[i+2]);rgba[i+3]=255*a;
  }
 }
 // Fine code glints in shadow and traces the rim of the silhouette.
 for(let y=1;y<HAND_H-1;y++)for(let x=0;x<HAND_W;x++){
  const k=y*HAND_W+x;if(!data[k])continue;
  const r=rnd(x,y,12);if(!edge[k]&&r>.21)continue;
  const v=energy[k],q=edge[k]?.44+.38*v:.06+.21*v;
  stamp(rnd(x,y,19)>.5?1:0,(x+.5)*scale,(y+.5)*scale,6,v>.92?7:v>.55?3:9,q);
 }
 // Larger, luminous streams of binary type carry the sculptural shading.
 for(let j=7;j<36;j++){
  const y=j*2.98,phase=rnd(j,4,43)*2,band=.86+.14*cos(j*2.23);
  for(let i=0;i<HAND_W/2;i++){
   const x=i*2+phase,py=arc(x,y),xx=Math.floor(x),yy=Math.floor(py),k=yy*HAND_W+xx;
   if(!data[k])continue;
   const n=rnd(i,j,right?25:39),v=energy[k],glint=rnd(i>>2,j,22);
   const accent=glint>.85||(edge[k]&&v<.78),tone=accent?(v>.68?10:9):min(8,Math.floor(v*8+n));
   const alpha=(.21+.90*v)*(.81+.19*n)*band+(glint>.90?.38:0);
   stamp(rnd(i,j,right?21:8)>.5?1:0,x*scale,py*scale,14,tone,alpha);
  }
 }
 // The last glyphs follow a rounded cap so their strokes cannot move
 // the x=250 contact boundary used by the fingertip detector.
 for(let x=243*scale;x<w;x++){
  const radius=4.5*scale*sqrt(max(0,1-(((x+.5)/scale-243)/7)**2));
  for(let y=0;y<h;y++)rgba[(y*w+x)*4+3]*=clamp(radius+.5-abs(y+.5-tipY*scale));
 }
 c.putImageData(frame,0,0);
 return a
}
// Both textures are immutable. Warm one wrist per idle slice and reuse
// them on re-entry. Direct opens still bake any missing hand synchronously.
const handSurfaces=[];
let warming=false,irisMap;
function warmHands(){
 if(warming||handSurfaces[1]||!window.requestIdleCallback)return;
 warming=true;
 let budget=8;
 function step(deadline){
  if(handSurfaces[1])return;
  if(deadline.timeRemaining()>12){
   const i=handSurfaces.length;
   handSurfaces[i]=handTexture(i===1);
  }
  if(!handSurfaces[1]&&--budget)window.requestIdleCallback(step);else warming=false;
 }
 window.requestIdleCallback(step)
}
function makeHands(){
 if(!handSurfaces[0])handSurfaces[0]=handTexture(false);
 if(!handSurfaces[1])handSurfaces[1]=handTexture(true);
 return handSurfaces.slice()
}
function create(left,right){
 const raster=canvas(1,1),q=raster.getContext('2d',{alpha:false}),mask=canvas(1,1),m=mask.getContext('2d',{willReadFrequently:true});
 const chars=' .,:;i+01x#%@',palette=['#33284e','#6c5095','#b190d1','#ded2fd','#f3edff','#ffffff','#4e22a8','#8844ee','#c28bff','#f1d8ff'];
 const cw=7,ch=10,atlas=canvas(chars.length*cw,palette.length*ch),a=atlas.getContext('2d');a.font='800 10px monospace';a.textBaseline='top';for(let v=0;v<palette.length;v++){a.fillStyle=palette[v];for(let j=1;j<chars.length;j++){a.globalAlpha=.07+.017*j;a.fillRect(j*cw,v*ch+3,cw-1,3);a.globalAlpha=1;a.fillText(chars[j],j*cw+.3,v*ch-.4)}}
 // A separate atlas keeps every visible character on the palm and hand-scan
 // surfaces binary; intensity comes from luminance and alpha, not other symbols.
 const binaryAtlas=canvas(2*cw,palette.length*ch),bc=binaryAtlas.getContext('2d');
 bc.font='700 10px monospace';bc.textBaseline='middle';bc.textAlign='center';
 palette.forEach((color,i)=>{bc.fillStyle=color;bc.fillText('0',cw*.5,i*ch+ch*.5);bc.fillText('1',cw*1.5,i*ch+ch*.5)});
 // Precompose the glyphs against the film black. Painting the film in one
 // upload avoids dispatching thousands of tiny draw calls per frame.
 // The grid size stays constant for a viewport. Reuse the projected x
 // coordinates, fixed grain and column speeds across all 72 cuts.
 let grain,axis,rainSeed,rainStrength,eyeShape,eyeDisplace,tileState;
 let cols=0,rows=0,prev=-1,maskName='',md=null,frameData,pixels,maskHeight=1;
 const black=new Uint32Array(new Uint8ClampedArray([8,6,13,255]).buffer)[0];
 function tiles(brush,count,grades){
  const pitch=count*cw,d=brush.getImageData(0,0,pitch,ch*palette.length).data;
  return Array.from({length:grades*palette.length*count},(_,index)=>{
   const bytes=new Uint8ClampedArray(cw*ch*4),k=index%count;
   const tone=Math.floor(index/count)%palette.length,opacity=1-.77*Math.floor(index/(count*palette.length))/max(1,grades-1);
   for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
    const src=((j+tone*ch)*pitch+k*cw+i)*4,dst=(j*cw+i)*4,weight=d[src+3]/255*opacity;
    bytes[dst]=lerp(8,d[src],weight);bytes[dst+1]=lerp(6,d[src+1],weight);
    bytes[dst+2]=lerp(13,d[src+2],weight);bytes[dst+3]=255;
   }
   return new Uint32Array(bytes.buffer)
  })
 }
 const glyphTable=tiles(a,chars.length,1),bitsTable=tiles(bc,2,8);
 function setup(w,h){
  const n=w<600?94:w<950?150:w>1600?226:196,r=max(38,min(146,Math.round(n*h/w*.69)));
  const hh=min(1,w/h/1.38);
  if(n===cols&&r===rows&&hh===maskHeight)return;
  cols=n;rows=r;maskHeight=hh;raster.width=cols*cw;raster.height=rows*ch;
  mask.width=cols;mask.height=rows;prev=-1;maskName='';
  grain=new Float64Array(cols*rows);
  axis=new Float64Array(cols);rainSeed=new Float64Array(cols);rainStrength=new Float64Array(cols);
  eyeShape=new Float64Array(cols*3);
  for(let i=0;i<cols;i++){
   axis[i]=(i+.5-cols*.5)/(cols*.5);rainSeed[i]=rnd(i,91);rainStrength[i]=.075+rnd(i,58)**6*.45;
   for(let j=0;j<rows;j++)grain[j*cols+i]=rnd(i,j,7);
  }
  eyeDisplace=0;
  frameData=q.createImageData(raster.width,raster.height);pixels=new Uint32Array(frameData.data.buffer);
  pixels.fill(black);tileState=new Array(cols*rows).fill(undefined)
 }
 const textShots={reward:'REWARD',dopamineField:'DOPAMINE',formula:'C8H11NO2',code:'CODE',timer:'03:07',end:'CODE / ART'};
 function createMask(name){
  maskName=name;
  if(!(textShots[name]||name==='cursor'||name==='type'||name==='windows'||name==='profile'||name==='palm'||name==='handScan')){
   md=null;return
  }
  m.clearRect(0,0,cols,rows);m.save();m.translate(0,rows*(1-maskHeight)*.5);m.scale(cols/240,rows*maskHeight/120);m.fillStyle='#fff';m.strokeStyle='#fff';m.lineJoin='round';
  if(textShots[name]){m.textAlign='center';m.textBaseline='middle';m.font='900 '+(name==='code'?66:name==='timer'?55:name==='formula'?42:39)+'px Arial, sans-serif';m.fillText(textShots[name],120,56,204)}
  else if(name==='cursor'){m.translate(6,-6);m.fill(new Path2D('M88 13 L88 102 L104 84 L118 111 L132 104 L115 77 L144 77 Z'));m.globalCompositeOperation='destination-out';m.fill(new Path2D('M94 26 L94 88 L105 74 L123 102 L124 100 L108 71 L133 71 Z'));m.globalCompositeOperation='source-over'}
  else if(name==='type'){
   // A short binary echo appears above and below the title.
   m.font='900 35px sans-serif';m.textAlign='center';m.textBaseline='middle';
   for(let i=0;i<3;i++){m.globalAlpha=i===1?1:.39;m.fillText(['01010110','VIOLET','01010110'][i],120,20+i*35,i===1?202:175)}
   m.globalAlpha=1
  }
  else if(name==='windows'){
   m.font='800 22px monospace';m.textBaseline='middle';m.textAlign='center';
   m.fillText('> DECODE( )',120,49,210);
   m.font='700 10px monospace';m.fillStyle='#c8c8c8';m.fillText('11001010   01101001',120,75);
  }else if(name==='profile'){
   const p=new Path2D('M48 120 L47 86 C31 65 33 37 47 21 C64 3 98 0 124 12 C146 23 153 38 151 52 Q157 65 173 74 L167 80 L157 81 L161 87 L154 91 L158 95 Q151 106 133 103 L129 120 Z');m.translate(28,0);m.fill(p);m.globalCompositeOperation='source-atop';let g=m.createLinearGradient(40,0,170,0);g.addColorStop(0,'#222');g.addColorStop(.28,'#888');g.addColorStop(.63,'#e1e1e1');g.addColorStop(.85,'#aaa');g.addColorStop(1,'#454545');m.fillStyle=g;m.fillRect(0,0,240,120);m.globalCompositeOperation='source-over';m.strokeStyle='#333';m.lineWidth=2;for(let p of ['M132 45 Q145 40 153 49','M140 56 Q146 60 154 55','M151 79 L160 80','M148 91 L156 91','M81 61 Q70 74 87 84'])m.stroke(new Path2D(p));
  }else if(name==='palm'){
   m.save();m.translate(124,67);m.rotate(-.08);m.translate(-124,-67);
   const p=new Path2D('M103 126 C104 116 101 106 97 99 C92 91 88 85 81 79 C74 72 69 66 66 57 L51 30 C48 22 51 18 56 18 C61 18 65 23 70 30 L88 53 C92 58 96 55 95 50 L82 1 C80 -7 84 -12 90 -11 C96 -11 99 -5 102 5 L113 40 C115 47 118 46 118 40 L114 -11 C113 -20 119 -24 125 -21 C131 -19 132 -12 133 -4 L139 37 C140 44 143 44 145 38 L152 -3 C154 -11 159 -15 165 -11 C170 -8 170 -2 168 7 L160 43 C159 49 161 51 165 47 L180 22 C184 16 188 14 192 17 C197 21 196 26 192 35 L174 66 C170 76 164 83 158 89 C151 96 147 106 146 126 Z');
   m.fill(p);m.clip(p);
   const g=m.createLinearGradient(64,0,180,118);['#383838','#aaa','#777','#a5a5a5','#191919'].forEach((v,i)=>g.addColorStop([0,.24,.47,.70,1][i],v));m.fillStyle=g;m.fillRect(0,-24,240,154);
   function light(x,y,rx,ry,value,alpha){m.save();m.translate(x,y);m.scale(rx,ry);let g=m.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+value+','+value+','+value+','+alpha+')');g.addColorStop(1,'rgba('+value+','+value+','+value+',0)');m.fillStyle=g;m.fillRect(-1,-1,2,2);m.restore()}
   [[104,76,26,34,220,.72],[139,76,22,32,214,.70],[118,55,18,16,233,.57],[156,57,14,23,200,.55],[96,53,12,16,216,.45],[119,113,18,32,192,.65],[92,15,7,37,220,.65],[125,12,6,40,222,.67],[159,13,6,36,212,.61],[182,35,6,22,200,.55],[62,29,6,22,215,.54],[122,83,17,26,12,.73],[110,50,5,16,20,.62],[139,44,5,15,10,.64],[156,49,5,13,18,.58],[102,103,7,25,5,.65],[143,101,8,27,6,.60],[76,52,10,14,20,.48]].forEach(v=>light(...v));
   m.lineCap='round';m.lineJoin='round';
   for(const [path,width,alpha] of [['M88 64 C99 55 120 53 140 61 C151 65 157 68 166 62',1.8,.72],['M92 70 C109 65 129 75 153 72',1.45,.64],['M111 57 C103 71 104 86 119 101',1.7,.73],['M151 79 C137 83 130 92 128 106',1.2,.53],['M107 110 Q122 106 143 111',1.1,.60],['M106 116 Q124 112 144 116',.8,.52],['M90 14 L101 12 M93 24 L103 22 M115 10 L132 9 M117 27 L135 25 M148 12 L165 15 M147 27 L162 30 M174 36 L188 41 M57 33 L65 29',1.1,.61],['M103 64 Q114 61 125 65 M131 58 Q144 54 153 57 M116 90 Q121 96 123 99',.65,.50]]){m.strokeStyle='rgba(12,12,12,'+alpha+')';m.lineWidth=width;m.stroke(new Path2D(path));m.save();m.translate(0,.65);m.strokeStyle='rgba(232,232,232,'+(alpha*.31)+')';m.lineWidth=width*.43;m.stroke(new Path2D(path));m.restore()}
   m.globalAlpha=.16;for(let i=0;i<64;i++){const y=25+i*1.35;m.strokeStyle=i%3?'#353535':'#dedede';m.lineWidth=.25;m.beginPath();m.moveTo(72,y);m.bezierCurveTo(102,y-7*sin(i*.13),145,y+4*cos(i*.17),178,y+2);m.stroke()}m.globalAlpha=1;m.restore();
  }else if(name==='handScan'){let hm=handMask(false);m.translate(64,7);m.rotate(-.16);m.drawImage(hm,0,0,181,94);m.translate(-30,20);m.rotate(.42);m.drawImage(handMask(true),0,0,195,94)}
  m.restore();md=m.getImageData(0,0,cols,rows).data;
 }
 const gears=[[-.30,.032,.455,14],[.378,-.32,.2925,9],[.238,.47,.2275,7]];
 // Keep the second colour component in a scratch register to avoid
 // allocating a two-element array for every character in every frame.
 let accent=0,cloudOffset=0,eyeContour=0,blendRain=false,cloudRow=false;
 function field(name,x,y,tick,r,n,i,j,tear){
  const ph=tick/24;let v=0,u=0;
  const cloud=cloudRow ? .5+.5*sin(x*6.2+y*5.7+cloudOffset+ph*2):0;
  if(name==='eye'||name==='eyeMolecule'){
   const yy=y+.015,ex=x-eyeDisplace,edge=tear ? .49*max(0,1-(abs(x)/.95)**1.57)**.62:eyeShape[i*3],rr=sqrt(ex*ex*2.9584+yy*yy),outside=abs(yy)>edge;
   const lidDistance=abs(yy)-edge,crease=tear ? .09+.025*cos(x*8):eyeShape[i*3+1],skin=outside ? .50+.12*sin(y*77+x*5)+.09*cloud+.055*cos(y*43+(tear?sin(x*15)*2:eyeShape[i*3+2])):0,contour=eyeContour;
   v=outside?skin*contour*(.65+.35*ease(lidDistance/.09))-.11*bell((lidDistance-crease)*28):.035+.035*cloud;
   if(abs(x)<.98){v+=.38*bell(lidDistance*72)+.12*bell((lidDistance-.035)*57);if(!outside&&rr<.44&&rr>.14){const a=atan2(yy,ex*1.72),fibers=.55+.19*sin(a*79+rr*51)+.18*cos(a*133-rr*42)+.08*sin(a*31),crypt=.5+.5*sin(a*19+rr*39+sin(a*17)*3),iris=(.18+.65*fibers+.13*crypt)*ease((rr-.14)/.030)*(1-ease((rr-.395)/.045));v=max(v,iris+.24*bell((rr-.39)*63)+.17*bell((rr-.225)*47));v*=.65+.35*sqrt(max(0,1-(rr/.44)**2));u=(rr>.16&&rr<.39&&fibers>.23)?.95:.25}if(rr<.14)v=.018;
    if(abs(ex)<.33&&abs(yy)<.29)v+=.98*bell((ex+.105)*37)*bell((yy+.115)*45)+.42*bell((ex-.10)*40)*bell((yy-.075)*44);
    if(!outside&&abs(x)>.75)v+=.14*bell((abs(x)-.85)*18)*bell(yy*8);
   }
   if(name==='eyeMolecule'){v=max(v*.5,molecule(x,y,ph));u=max(u,accent)}else if(outside)u=.15;
  }else if(name==='molecule'){return molecule(x,y,ph)}
  else if(name==='core'){
   const xx=x*1.32,rr=sqrt(xx*xx+y*y);if(rr>.88&&!blendRain){accent=0;return 0}
   const a=atan2(y,xx)+ph*.75,lim=.69*(1+.10*cos(a*5)+.04*sin(a*9)),z=sqrt(max(0,1-(rr/lim)**2)),facets=.5+.5*sin(a*7+rr*18+sin(a*3)*2.2),ridges=bell(sin(a*5+rr*11)*4.7);
   if(rr<lim){const shine=.42+.58*clamp(z*.8-xx*.5-y*.4);v=(.11+.42*facets+.29*ridges)*shine+.16*z;v+=.29*bell((xx+.18)*6)*bell((y+.20)*5);u=facets>.52?1:.20}
   v+=.36*bell((rr-lim)*61)+.14*bell((rr-lim*.81)*30);u=max(u,ridges>.7?.85:0);
  }else if(name==='figure'){
   // Swept head, neck and shoulders, sampled as a luminous contour volume.
   const py=y+.07,px=x*1.76+.018*sin(y*5+ph*2),d=py+.31;
   const head=.306*sqrt(max(0,1-(d/.41)**2))*(1-.18*ease((d-.09)/.19));
   const neck=.16*ease((py+.18)/.16)+.53*ease((py-.12)/.33);
   const radius=max(head,neck),q=abs(px)/(radius+.001);
   if(q<1&&radius>.001){
    const z=sqrt(1-q*q),rim=bell((q-.916)*9),light=.46+.38*cos(px*6+1.46)+.2*cos(py*8);
    v=(.19+.48*light*z+.6*rim+.13*bell((px-.065)*19))*(.76+.23*sin(py*76+z*6+ph*1.3));
    if(abs(d-.025)<.076)v+=.31*bell((abs(px)-.121)*29)*bell((d-.025)*38);
    v*=ease((.9-py)/.31);u=.97
   }
  }else if(name==='morph'){
   const z=x+.16*cos(y*5+ph*1.6),bend=y+.09;
   const body=bell(z/(.12+.39*ease((.55-bend)/1.2)))*ease((.78-bend)/.4)*ease((bend+.77)/.3);
   const sym=.5+.5*cos(z*32+bend*21+sin(z*10-bend*7));v=(.11+.53*cloud+.29*sym)*body;v+=.28*bell(z*42)*body;u=cloud>.50?1:.25;
  }else if(name==='brain'||name==='brainSlice'){
   const xx=x*1.42,yy=y+.045;
   if(!blendRain&&(abs(xx)>.89||abs(yy)>.86)){accent=0;return 0}
   const side=xx<0?-1:1,px=abs(xx),a=atan2(yy,(px-.29)),rr=sqrt(((px-.29)/.42)**2+(yy/.64)**2),lobes=1+.075*sin(a*7)+.035*cos(a*13),z=rr/lobes;
   if(z<1){const fold=.5+.5*sin(xx*31+sin(yy*23+xx*10)*2.8+sin(xx*17-yy*21)*2.1),sulci=bell((fold-.18)*5.5),depth=sqrt(1-z*z);v=(.14+.66*depth+.18*bell((z-.82)*13))*(.30+.70*(1-sulci*.83));v*=.87+.13*cos(y*70+ph*3);u=side<0&&fold>.50?.92:.18}
   v+=.45*bell((z-1)*34);v*=1-.76*bell(xx*26);
   if(name==='brainSlice'){const inner=sqrt(((px-.10)*6.8)**2+((yy+.01)*2.6)**2);v=max(v,.92*bell((inner-.40)*2.5)*bell(yy*2.7));u=.1;v*=.88+.12*sin(yy*72)}else{v+=.21*bell((yy-.42*sin(ph*.5))*70)*(z<1?1:.04);u=side<0?.85:.22}
  }else if(name==='wave'){let z=sin(x*12+y*9+2.7*sin(y*4+ph*2)+ph*2.7);v=.025+.85*bell(z*5.3)*(.57+.43*bell(sin(x*9-y*17)*1.8));u=.60+r*.25}
  else if(name==='vortex'||name==='singularity'){
   const xx=x*1.76,rad=sqrt(xx*xx+y*y),ang=atan2(y,xx);
   const a=ang+2.1/(rad+.11)+ph*.61,arms=.5+.5*cos(a*(name==='vortex'?6:4)),ribs=.52+.48*sin(rad*76-a*1.7);
   v=(.025+.94*arms**3)*(.6+.4*ribs)*exp(-rad*.37);u=.88;
   if(name==='singularity')v=.27*v+.46*bell((y+.085+x*.39)*17)*(.24+.76*arms)
  }else if(name==='torus'||name==='ring'||name==='network'){
   v=r>.985?.16+n*.35:.01;u=1
  }else if(name==='gears'){
   for(let k=0;k<3;k++){
    const a=gears[k],xx=(x*1.76-a[0])/a[2],yy=(y-a[1])/a[2],rr=sqrt(xx*xx+yy*yy);
    if(rr>1.14)continue;
    const an=atan2(yy,xx)+(k?1:-1)*ph*14/a[3],edge=.93+.17*(cos(an*a[3])>.15);
    const spoke=bell(sin(an*3)*5),rim=bell((rr-.73)*25),hub=bell((rr-.25)*21);
    if(rr<edge&&rr>.69)v=max(v,.32+.39*clamp(1-.61*xx-.73*yy));
    v=max(v,.96*rim+.90*hub+.68*spoke*ease((rr-.21)*10)*ease((.9-rr)*5));u=1
   }
  }else if(name==='columns'){
   const line=rnd(i,91),speed=rnd(i,44),tail=((y+ph*speed*.3+line*5)%2+2)%2;v=(line>.72?.38:.045)*(.4+.6*bell((tail-.9)*1.6));if(rnd(i,(j+tick/4)|0)>.94)v+=.25;u=line>.95?.8:0;
  }else if(name==='lattice'){
   v=r>.978?.19+n*.31:.012;u=1
  }else if(name==='spectrum'){
   if(y<.08){v=.15+.36*cloud+.20*sin(y*89+ph*2);v*=.53+.47*bell((y+.36)*2);u=.95}else{let bar=rnd(i,Math.floor(ph*8),13),yy=.49+.20*sin(x*13+ph*3);v=.08+.72*bell((y-yy)*56)+.37*(abs(y-.5)<bar*.32);u=.38}
  }else if(name==='corruption'){
   const slash=sin(x*14+y*12+sin(y*7+ph)*2),ribbon=slash>.69&&cloud>.25;v=.04+.20*cloud+.105*abs(sin(y*91));if(ribbon){v+=.40;u=1}
  }else if(name==='noise'){v=.17+.75*r;u=n>.87?.95:0;if(rnd(j,tick>>2)>.93)v*=.42}
  else if(name==='black'){accent=0;return 0}
  else if(name==='dopamineField'){v=.04+.23*cloud;u=.93}
  else if(name==='code'){v=.13+.33*bell(sin(x*17+y*12+ph)*4);u=.8}
  else if(name==='cursor'){v=.10+.12*((i+j)%3===0)+.09*cloud;u=.91}
  else if(name==='windows'){v=.025+.18*(rnd(i,22)>.91);u=.4}
  else if(name==='type'){v=.04+.12*cloud;u=.12}
  accent=u;return clamp(v);
 }
 const atoms=[[-.51,.1],[-.32,-.18],[0,-.17],[.17,.1],[-.01,.36],[-.32,.37],[.32,-.36],[.54,-.48],[.68,-.22],[-.66,-.3],[-.48,.65],[.14,.66]];
 const bonds=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[2,6],[6,7],[6,8],[1,9],[5,10],[4,11]];
 let molFrame=-1,molPoints,segments;
 function molecule(x,y,ph){
  if(ph!==molFrame){
   molFrame=ph;
   const a=ph*.44;
   molPoints=atoms.map(([u,v],i)=>[u*cos(a*.7)-v*sin(a)*.38,v+u*sin(a)*.24,i===7||i===9?.105:i%3===0?.089:.065]);
   segments=bonds.map(([i,j])=>{
    const A=molPoints[i],B=molPoints[j],dx=B[0]-A[0],dy=B[1]-A[1];
    return {x:A[0],y:A[1],lo:min(A[1],B[1])-.055,hi:max(A[1],B[1])+.055,dx,dy,k:1/(dx*dx+dy*dy||1)}
   })
  }
  if(abs(x)>.88||abs(y)>.87){accent=0;return 0}
  let near=.003,v=0,u=0;
  for(let i=0;i<segments.length;i++){
   const p=segments[i];if(y<p.lo||y>p.hi)continue;
   const dx=x-p.x,dy=y-p.y,k=clamp((dx*p.dx+dy*p.dy)*p.k);
   const ex=dx-k*p.dx,ey=dy-k*p.dy;
   near=min(near,ex*ex+ey*ey)
  }
  if(near<.003)v=.5*exp(-7225*near);
  for(let i=0;i<molPoints.length;i++){
   const point=molPoints[i],dx=x-point[0],dy=y-point[1],r=point[2],d2=dx*dx+dy*dy;
   if(d2>=r*r)continue;
   const z=sqrt(1-d2/(r*r)),lit=clamp(.65*z-.31*dx/r-.35*dy/r);
   v=max(v,.095+.78*lit+.35*bell((dx+r*.30)/r*5)*bell((dy+r*.33)/r*5));if(i===7||i===9)u=1
  }
  accent=u;return v
 }
 function render(w,h,time,reduced){
  setup(w,h);let tick=reduced?0:Math.floor(time*24),S=shotAt(reduced?.25:time),name=S.name;if(tick===prev&&name===maskName)return raster;prev=tick;if(name!==maskName)createMask(name);
  // Keep unmodified tiles in place. Sparse shots now update only the
  // changed rectangle, with no blank pass over the 1–2 MP buffer.
  let dirtyTop=rows,dirtyBottom=-1,dirtyLeft=cols,dirtyRight=-1;
  const aspect=w/h,scale=max(.82,aspect/1.76),vertical=scale*1.76/aspect;
  const wall=['type','corruption','wave','noise','code','dopamineField','spectrum','columns','cursor'].includes(name);
  const amethyst=name==='reward'||name==='formula',organic=name==='palm'||name==='handScan'||name==='profile';
  const soft=.93+.07*cos(time*T*3.19);
  const eye=name==='eye'||name==='eyeMolecule',palm=name==='palm',scanHand=name==='handScan';
  const maskedOnly=organic||amethyst||name==='timer'||name==='end';
  cloudRow=eye||name==='morph'||name==='spectrum'||name==='corruption'||name==='dopamineField'||name==='cursor'||name==='type';
  if(eye){
   eyeDisplace=.038*sin(S.t*4);
   for(let i=0;i<cols;i++){
    const x=axis[i]*scale;
    eyeShape[i*3]=.49*max(0,1-(abs(x)/.95)**1.57)**.62;
    eyeShape[i*3+1]=.09+.025*cos(x*8);eyeShape[i*3+2]=sin(x*15)*2;
   }
  }
  for(let j=0;j<rows;j++){let y=(j+.5-rows*.5)/(rows*.5)*(wall?1:vertical),rn=rnd(j,tick>>1,78),tear=rn>.94?(rn-.5)*.045:0;
   const trailMix=!wall&&vertical>1.1?ease((abs(y)-.72)/.66):0;
   const hasField=trailMix<1&&!maskedOnly,base=j*cols;
   blendRain=trailMix>0;
   if(cloudRow)cloudOffset=sin(y*7-tick/24)*2;
   if(eye)eyeContour=.37+.63*bell((y+.015+.10)*1.3);
   const scan=palm?bell((y-(.05+.70*sin(S.t*6.5)))*31):0;
   for(let i=0;i<cols;i++){
    const ix=(base+i)*4,ma=md?md[ix+3]/255:0;
    if(maskedOnly&&ma<=.02&&trailMix===0&&(!scanHand||i>=cols*.23)&&tileState[base+i]===null)continue;
    const x=(axis[i]+tear)*scale,r=grain[base+i],n=rnd(i,j,tick>>1);
    let v=0,u=0;
    if(hasField){v=field(name,x,y,tick,r,n,i,j,tear);u=accent}
    if(ma>.02){const value=md[ix]/255;v=max(v,ma*value*(.82+.18*r));if(amethyst)u=1;else if(ma>.4)u=organic&&r>.86?.92:0;}
    if(scanHand&&i<cols*.23){v=max(v,.02+.32*r*ease((.23-i/cols)/.13));u=.92}
    if(palm){
     const band=.66+.34*sin(y*90+x*9),patches=.5+.5*sin(x*17+y*12+sin(x*21-y*16)*2.1);
     if(ma>.02){v=clamp(v*(.53+.25*band+.17*patches)+.12*scan);u=(patches>.70&&r>.22)?1:.12;if(rn>.88){v*=.60+.32*n;u=.95}}
     else{v=max(v,.023*bell(x*2.7)*bell(y*.8)*r);u=.15}
    }else if(name==='morph'||name==='figure'){if(rn>.90&&v>.14){u=1;v*=.75+.25*n}}
    if(trailMix>0){
     const f=trailMix,rain=(rainSeed[i]+time*.16+j/rows)%1;
     const trails=rainStrength[i]*exp(-rain*5)*(.33+.67*r);
     v=v*(1-f)+f*trails;u=max(u,f*.96);
    }
    v=clamp(v*(.88+.22*r)*soft);if(n>.991)v*=.25;let tile=null;
    if(v>=.075){
     v=clamp((v-.045)/.955)**.66;
     let color=u>.70&&r>.45?6+min(3,Math.floor(v*4)):min(5,Math.floor(v*6));
     if((palm||scanHand)&&ma>.02){
      const bit=rnd(i,j,Math.floor(tick/6)+83)>.5?1:0;
      tile=bitsTable[(Math.round((1-v)*7)*palette.length+color)*2+bit];
     }else{
      const k=min(chars.length-1,max(1,Math.floor(v*(chars.length-1)+n*.7)));
      tile=glyphTable[color*chars.length+k];
     }
    }
    if(tileState[base+i]===tile)continue;
    tileState[base+i]=tile;
    if(tile===null)tile=glyphTable[0];
    dirtyTop=min(dirtyTop,j);dirtyBottom=j;
    dirtyLeft=min(dirtyLeft,i);dirtyRight=max(dirtyRight,i);
    const width=cols*cw;
    for(let k=0,dst=j*ch*width+i*cw;k<70;k+=7,dst+=width){
     pixels[dst]=tile[k];pixels[dst+1]=tile[k+1];pixels[dst+2]=tile[k+2];pixels[dst+3]=tile[k+3];
     pixels[dst+4]=tile[k+4];pixels[dst+5]=tile[k+5];pixels[dst+6]=tile[k+6];
    }
   }
  }
  if(dirtyBottom>=0)q.putImageData(frameData,0,0,dirtyLeft*cw,dirtyTop*ch,(dirtyRight+1-dirtyLeft)*cw,(dirtyBottom+1-dirtyTop)*ch);
  return raster;
 }
 // The light falloff is shared by glints, synapses and ion trails. These
 // layers remain continuous between the 24 Hz character-grid updates.
 let lamp;
 function gleam(c,x,y,rx,ry,alpha){
  if(!lamp){
   lamp=canvas(96,96);
   const l=lamp.getContext('2d'),r=l.createRadialGradient(48,48,0,48,48,48);
   for(const [k,col] of [[0,'#ffffff'],[.05,'#efdeff'],[.14,'#bb83f7c0'],[.34,'#873dfb60'],[.65,'#6319fc1e'],[1,'#4a0fde00']])r.addColorStop(k,col);
   l.fillStyle=r;l.fillRect(0,0,96,96)
  }
  c.globalAlpha=clamp(alpha);c.drawImage(lamp,x-rx,y-ry,rx*2,ry*2)
 }
 // A fixed set of radial fibers damps temporal noise under the live code.
 function irisTexture(){
  if(irisMap)return irisMap;
  const size=640,r=size/2;
  irisMap=canvas(size,size);
  const b=irisMap.getContext('2d');
  b.translate(r,r);
  for(let k=0;k<660;k++){
   const a=k*T/660,f=rnd(k,11),a1=cos(a),a2=sin(a),u=.66+.11*cos(12*a)+.14*cos(5*a),bend=(rnd(k,13)-.5)*.13;
   const start=.314+rnd(k,17)*.15,end=.81+f*.178;
   b.beginPath();
   for(let i=0;i<=11;i++){
    const v=i/11,rad=r*lerp(start,end,v),delta=.015*sin(k*.16+i*1.1)+.006*cos(i*1.8+a*35)+bend*sin(v*PI);
    b.lineTo((a1-delta*a2)*rad,(a2+delta*a1)*rad)
   }
   b.lineWidth=.45+f*f*1.6;
   b.strokeStyle=k%9===1?'#83d6ff':k%4?'#8941fa':'#f9c8ff';
   b.globalAlpha=u*(.16+.74*f);b.stroke();
   b.globalAlpha=f*f*.97;b.fillStyle='#fff';
   b.fillRect(a1*(.42+.043*cos(a*9)+.065*f)*r,a2*(.42+.043*cos(a*9)+.065*f)*r,1+f,1+f)
  }
  for(let i=0;i<52;i++){
   const a=rnd(i,31)*T,l=.97-i%4*.019;
   b.globalAlpha=.27+.42*rnd(i,91);b.strokeStyle=i%4===3?'#e9daff':'#a759ff';
   b.lineWidth=.6+1.45*rnd(i,41);b.beginPath();b.arc(0,0,l*r,a,a+.19*rnd(i,52));b.stroke()
  }
  return irisMap
 }
 function pupil(c,w,h,time,S){
  // Match the aspect-aware sample coordinates in field().
  const scale=max(.82,w/h/1.76),r=.44*w/(3.52*scale);
  const y=h*.5-r*.034,x=w*.5+w*.019*sin(S.t*4)/scale;
  c.save();c.translate(x,y);
  const g=c.createRadialGradient(0,0,0,0,0,r*1.20);
  for(const [v,k] of [[0,'#03020a'],[.239,'#05020bf5'],[.266,'#7940dfce'],[.29,'#ba81ff63'],[.37,'#7027bd65'],[.49,'#8e27fc43'],[.74,'#6445eb52'],[.83,'#33166440'],[1,'#28104a00']])g.addColorStop(v,k);
  c.fillStyle=g;c.fillRect(-1.21*r,-1.21*r,r*2.42,r*2.42);
  c.globalCompositeOperation='lighter';c.rotate(.12*sin(2*time));c.globalAlpha=.83;
  c.drawImage(irisTexture(),-r,-r,r*2,r*2);c.rotate(-.12*sin(2*time));
  const a=time*2.2,spot=r*.67;
  gleam(c,cos(a)*spot,sin(a)*spot,.58*r,.58*r,.44);
  gleam(c,-r*.34,-r*.29,r*.6,r*.6,.75);
  gleam(c,-r*.34,-r*.29,r*.49,max(2,r*.017),.91);
  c.globalAlpha=.98;c.fillStyle='#fff';c.beginPath();c.ellipse(-r*.34,-r*.29,r*.077,r*.052,-.62,0,T);c.fill();
  c.beginPath();c.arc(-r*.17,-r*.38,r*.029,0,T);c.fill();
  c.globalAlpha=.69;c.fillStyle='#ccbeff';c.beginPath();c.ellipse(r*.36,r*.37,.12*r,.019*r,-.8,0,T);c.fill();
  c.restore()
 }
 // Perspective projection of a twisting toroidal surface. Front turns
 // carry bits while the back of the coil falls away into violet shadow.
 function coil(c,w,h,time,S){
  const thick=S.name==='torus',k=min(h,w/1.31),turn=time*(thick?2.3:1.3);
  const lean=thick?.87+.23*sin(turn*1.3):.37+.26*sin(time*3.8);
  const ct=cos(lean),st=sin(lean),count=w<600?76:112;
  c.save();c.translate(w*.5,h*.454);c.rotate((thick?.29:-.42)+.28*sin(turn));
  c.globalCompositeOperation='lighter';
  const band=thick?.117:.043,rad=thick?.307:.335;
  for(let j=0;j<17;j++){
   c.beginPath();
   for(let i=0;i<=count;i++){
    const a=T*i/count,phase=a*4+turn*1.7+j*T/17;
    const R=rad+band*cos(phase),x=R*cos(a),y=R*sin(a),z=band*sin(phase);
    const depth=1/(1-(z*ct+y*st)*.91);
    c.lineTo(k*x*depth,k*(y*ct-z*st)*depth)
   }
   c.globalAlpha=j%6?.36:.79;c.lineWidth=max(.62,k*(j%6?.0012:.0020));c.strokeStyle=j%6?'#9546ef':j%2?'#8cd7ff':'#ebceff';c.stroke()
  }
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+max(7,min(13,k*.014))+'px monospace';
  for(let i=0;i<count;i++){
   const a=i*T/count+turn*.32,ca=cos(a),sa=sin(a),lit=.5+.5*sa;
   c.beginPath();
   for(let j=0;j<=14;j++){
    const b=j*T/14,R=rad+band*cos(b),y=R*sa,z=band*sin(b),d=1/(1-(z*ct+y*st)*.91);
    const px=k*d*R*ca,py=k*d*(y*ct-z*st);
    c.lineTo(px,py);
    if(j===3||j===9||j===1){
     const f=rnd(i,j,38);
     c.fillStyle=f>.86?'#afddff':'#e0cfff';c.globalAlpha=(.29+.71*lit)*f;
     if(f>.63)c.fillText((i+j)%2?'1':'0',px,py);
     else c.fillRect(px,py,1+d,1+d)
    }
   }
   c.strokeStyle=i%10?'#b381ff':'#efe5ff';c.lineWidth=i%10?.62:1.16;c.globalAlpha=.13+.54*lit;c.stroke();
   if(!(i%13)){
    const d=k*rad/(1-rad*sa*st*.91);
    gleam(c,d*ca,d*sa*ct,k*.098,k*.098,.21+.63*lit)
   }
  }
  c.restore()
 }
 // Branched dendrites extending from adjacent synapses. Pulses move
 // along the underlying curves, never on an unrelated screen axis.
 function synapses(c,w,h,time,name){
  const mesh=name==='network',profile=name==='profile',s=mesh?min(w*.71,h*.82):profile?min(w*.31,h*.37):min(w*.53,h*.63);
  const count=mesh?45:30;
  c.save();c.translate(w*(profile?.527:.5),h*(mesh?.448:profile?.5-.15*maskHeight:.5-.025*maskHeight));
  c.globalCompositeOperation='lighter';
  const nodes=[];
  for(let i=0;i<count;i++){
   const a=i*2.39996+time*.085,r=.52*sqrt(i/count);
   const x=1.12*r*cos(a),y=r*sin(a),z=rnd(i,176)-.5;
   nodes.push({x:s*(x+.046*z*sin(time*2.7)),y:s*(y+.07*z*cos(time*1.9)),z})
  }
  for(let i=1;i<count;i++){
   const a=nodes[i];
   for(let j=0;j<i;j++){
    const b=nodes[j],dx=b.x-a.x,dy=b.y-a.y;
    if(dx*dx+dy*dy>(mesh?.048:.069)*s*s)continue;
    const seed=rnd(i,j),pulse=(time*(1.35+seed)+rnd(i,j,28))%1;
    const fx=(a.x+b.x)*.5+dy*(seed-.5),fy=(a.y+b.y)*.5-dx*(seed-.5);
    c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(fx,fy,b.x,b.y);
    c.strokeStyle=seed>.8?'#92c3ff':seed>.34?'#d9b1ff':'#8739fb';
    c.lineWidth=max(.65,s*.0019*(1+seed));c.globalAlpha=(mesh?.79:.39)*(.68+.52*a.z);c.stroke();
    if(seed>.49){
     const f=1-pulse;
     const px=a.x*f*f+2*fx*f*pulse+b.x*pulse*pulse;
     const py=a.y*f*f+2*fy*f*pulse+b.y*pulse*pulse;
     gleam(c,px,py,s*.042,s*.042,.77*sin(pulse*PI))
    }
   }
  }
  for(let i=0;i<count;i++){
   const {x,y,z}=nodes[i],r=s*(.057+.032*z),spark=.57+.38*cos(time*7+i*3.6);
   gleam(c,x,y,r,r,spark);
   if(i%5===1)gleam(c,x,y,r*1.72,1.8,spark);
   c.fillStyle='#fff';c.globalAlpha=.6+.34*z;c.beginPath();c.arc(x,y,max(.75,s*(.004+.002*z)),0,T);c.fill()
  }
  c.restore()
 }
 // The accretion disc is tilted around the optical axis. An elliptical
 // stream passes behind the dark core, then crosses the near hemisphere.
 function disk(c,w,h,t,S){
  const tunnel=S.name==='vortex',s=min(w*.80,h);
  c.save();c.translate(w*.5,h*.47);c.rotate(-.25+.08*cos(t*2.5));c.globalCompositeOperation='lighter';
  const pinch=tunnel?.8:.145;
  for(let j=0;j<58;j++){
   const seed=rnd(j,226),r=s*(tunnel?.045+.49*seed:.142+.46*seed*seed),a=t*3.3/(.70+seed)+j*2.4;
   c.beginPath();
   for(let i=0;i<42;i++){
    const angle=a+i*.036;
    const radius=r*(tunnel?1-i*.0087:1+.014*sin(angle*6+j*.012)),x=cos(angle)*radius;
    const y=sin(angle)*radius*pinch-(tunnel?0:s*.116*bell(x/(s*.136))*(1-seed));
    if(y<0&&x*x+y*y<s*s*.119*.119)c.moveTo(x,y);else c.lineTo(x,y)
   }
   c.lineWidth=max(.56,(1.3-seed)*s*.0023);c.globalAlpha=(1-seed*.83)*(.32+.30*cos(a));
   c.strokeStyle=j%9?j%3?'#a657fa':'#dd9dff':'#a1ddff';c.stroke()
  }
  const rad=s*(tunnel?.078:.137);
  gleam(c,0,0,rad*2.92,rad*2.58,.61);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const core=c.createRadialGradient(0,0,0,0,0,rad*1.42);
  core.addColorStop(0,'#01000a');core.addColorStop(.53,'#030109');core.addColorStop(.63,'#0c031c');core.addColorStop(.705,'#e5c5ff');core.addColorStop(.735,'#9e4dffb0');core.addColorStop(1,'#45119700');
  c.fillStyle=core;c.fillRect(-rad*1.45,-rad*1.45,rad*2.9,rad*2.9);
  c.globalCompositeOperation='lighter';
  const a=t*4.4;
  gleam(c,rad*cos(a),rad*sin(a),rad*.96,rad*.96,.90);
  gleam(c,-rad*cos(a),-rad*sin(a),rad*.72,rad*.72,.62);
  if(!tunnel){
   gleam(c,0,0,s*.56,s*.023,1);
   gleam(c,-s*.142,0,s*.20,s*.19,.66);
   gleam(c,s*.142,0,s*.20,s*.19,.66)
  }
  c.restore()
 }
 function scanner(c,w,h,time,name,S){
  const palm=name==='palm',t=clamp(S.t/S.life);
  const s=min(w,h),depth=maskHeight*h,cy=h*.5;
  const y=cy+(t-.5)*depth*.72,dir=palm?1:-1;
  const x=palm?w*.505:w*.50-dir*w*.08;
  c.save();c.globalCompositeOperation='lighter';
  gleam(c,x,y,w*.57,1.8,.89);gleam(c,x,y,w*.34,s*.15,.35);
  // A faint caustic sweeps over the measured contour.
  for(let j=0;j<41;j++){
   const px=x+(rnd(j,13)-.5)*w*.48,py=y+rnd(j,8)*s*.038;
   const idx=(Math.floor(py/h*rows)*cols+Math.floor(px/w*cols))*4;
   if(md[idx+3]>40&&md[idx]>90)gleam(c,px,py,s*.021,s*.021,rnd(j,815))
  }
  c.restore()
 }
 function spectre(c,w,h,t,S){
  const s=min(h,w*.85);
  c.save();c.translate(w*.5,h*.45);c.globalCompositeOperation='lighter';c.rotate(.11*sin(1.8*t));
  for(let j=0;j<46;j++){
   const n=rnd(j,30),b=sin(t*2+j*.034);
   c.beginPath();
   for(let k=0;k<=49;k++){
    const y=k/49-.5,rad=s*(.04+.14*(.5+.5*sin(y*8+b*1.67))+.18*(y+.5)**2);
    const angle=j*T/46+y*4.4+t*3.1;
    const x=rad*(sin(angle)+.36*sin(angle*2.1+y*4.1));
    c.lineTo(x,s*(y*.81+.08*cos(angle)))
   }
   c.strokeStyle=j%5?'#b273fd':'#dfc0ff';c.lineWidth=.67+n*.53;c.globalAlpha=.12+.26*n;c.stroke()
  }
  const y=-s*.16*sin(t*3.1);
  gleam(c,0,y,s*.143,s*.143,.86);gleam(c,0,y,s*.33,2,.90);
  c.restore()
 }
 function lost(c,w,h,time){
  const y=h*.462,x=w*.5,fs=max(12,min(w*.039,h*.062,51));
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 '+fs+'px monospace';
  const msg='SIGNAL LOST',r=c.measureText(msg).width*.82;
  const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,'#05020bf9');a.addColorStop(.61,'#06040fcf');a.addColorStop(1,'#07020a00');
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r);
  const slip=fs*(.042+.06*cos(time*43));c.globalAlpha=.62;c.fillStyle='#8978ff';c.fillText(msg,x-slip,y+1);
  c.fillStyle='#e56aff';c.fillText(msg,x+slip,y-1);
  c.globalAlpha=.97;c.fillStyle='#efe3ff';c.fillText(msg,x,y);
  c.globalCompositeOperation='lighter';gleam(c,x+sin(time*10)*.8*r,y+fs*.38,fs*3.42,2,.95);
  c.restore()
 }
 function aura(c,w,h,t,S){
  const n=S.name,r=min(h,w/1.443),a=t*3.1;
  c.save();c.globalCompositeOperation='lighter';
  if(n==='figure'){
   c.translate(w*.5,h*.5);
   const y=-.1775*r,x=-.01584*r*sin(-1.775+Math.floor(t*24)/24*2);
   for(const d of [-1,1]){
    const ex=x+r*.0605*d;
    gleam(c,ex,y,.074*r,.066*r,.68);
    gleam(c,ex,y,.106*r,max(1.5,.006*r),.94);
    gleam(c,ex,y,.021*r,.013*r,1)
   }
   // Swept light at the edge of the skull, with a few nearby dust motes.
   for(let j=0;j<2;j++){
    const angle=a*.54+j*PI;
    const px=.143*r*cos(angle),py=-r*.19+.20*r*sin(angle);
    gleam(c,px,py,.125*r,.122*r,.31)
   }
   for(let j=0;j<51;j++){
    const d=rnd(j,63),x=(j%2?1:-1)*r*(.21+d*.27),y=((rnd(j,83)+t*.18)%1-.5)*r*.84;
    c.globalAlpha=.32*(1-d);c.fillStyle='#c89bff';c.fillRect(x,y,1+rnd(j,53)*2,2+7*d)
   }
  }else if(n==='gears'){
   for(const [u,v,radius] of gears){
    const x=w*.5+r*u*.5,y=h*.5+v*r*.5,R=radius*r*.5;
    gleam(c,x,y,R*.53,R*.53,.81);
    gleam(c,x-R*.55,y-R*.54,R*.65,R*.61,.53)
   }
  }else if(n==='molecule'&&molPoints){
   for(let i=0;i<molPoints.length;i++){
    const [u,v,z]=molPoints[i],k=z*.72*r,x=w*.5+.88*r*u,y=h*.5+.5*r*v;
    gleam(c,x-k*.16,y-k*.16,k*1.15,k,.66);
    if(i%3===0)gleam(c,x,y,k*2.75,2.1,.78)
   }
  }else if(n==='core'){
   c.translate(w*.5,h*.5);
   for(let j=0;j<4;j++){
    c.save();c.rotate(j*1.13+t*.51-.9);
    const size=r*(.432+.026*sin(j+a)),lean=.27+.18*sin(t*4+j);
    for(let i=0;i<3;i++){
     c.beginPath();
     c.ellipse(0,0,size+i*2,size*lean+i*4,0,0,PI);
     c.strokeStyle=i%2?'#b7afff':'#ac72ff';c.globalAlpha=i?.18:.42;c.lineWidth=i?.7:1.04;c.stroke()
    }
    for(let i=0;i<3;i++){
     const q=(t*(2+j*.56)+j*3.2+i*1.5)%PI,x=cos(q)*size,y=sin(q)*size*lean;
     const strength=sin(q)*(.4+.53*rnd(i,j));
     gleam(c,x,y,r*.06,r*.06,strength);
     gleam(c,x,y,r*.16,1.5,strength)
    }
    c.restore()
   }
   gleam(c,-r*.08,-r*.09,.36*r,.37*r,.33)
  }else if(n==='lattice'){
   c.translate(w*.5,h*.447);
   // Perspective-projected three-dimensional lattice pivoting at the core.
   const ry=t*.96,rx=.78+.24*cos(a),ct=cos(ry),st=sin(ry),cx=cos(rx),sx=sin(rx),points=[];
   for(let i=0;i<216;i++){
    const x=((i%6)-2.5)*.092,y=((Math.floor(i/6)%6)-2.5)*.092,z=(Math.floor(i/36)-2.5)*.092;
    const u=ct*x+st*z,v=ct*z-st*x,d=1/(1-(cx*v+sx*y)*.925);
    points.push([r*d*u,r*d*(cx*y-sx*v),d])
   }
   for(let i=0;i<216;i++){
    const [x,y,d]=points[i],u=i%6,v=Math.floor(i/6)%6,k=Math.floor(i/36);
    c.beginPath();
    if(u){c.moveTo(x,y);c.lineTo(points[i-1][0],points[i-1][1])}
    if(v){c.moveTo(x,y);c.lineTo(points[i-6][0],points[i-6][1])}
    if(k){c.moveTo(x,y);c.lineTo(points[i-36][0],points[i-36][1])}
    c.strokeStyle='#ac83ff';c.lineWidth=d*.84;c.globalAlpha=.28*d*d;c.stroke();
    const b=bell((u+v+k-15*S.t/S.life)*.79);
    gleam(c,x,y,r*d*.034,r*d*.034,.20+b*.79);
    c.fillStyle='#f3ecff';c.globalAlpha=.49*d;c.fillRect(x-d,y-d,d*2,d*2)
   }
  }else if(n==='wave'||n==='spectrum'){
   c.translate(0,h*(n==='wave'?.43:.48));
   for(let j=0;j<26;j++){
    const v=(j-13)*.0044,ph=t*4.7+v*19;
    c.beginPath();
    for(let i=0;i<=106;i++){
     const x=i/106-.5,amp=bell(x*3.6),y=sin(x*22+ph+.7*sin(8*x+ph))*.14*amp+v*(cos(x*7+ph*.33)*1.6);
     c.lineTo(i*w/106,y*r)
    }
    c.globalAlpha=.51-.31*abs(v*17);c.strokeStyle=j%6?'#9961fa':'#c5bbff';c.lineWidth=j%6?.78:1.25;c.stroke()
   }
  }else{
   const p=clamp(S.t/S.life),cx=w*(.13+.74*ease(p)),y=h*(.5-.036*maskHeight);
   const brightness=.78*sin(p*PI);
   gleam(c,cx,y,r*.29,r*.17,brightness*.63);
   gleam(c,cx,y,r*.42,1.8,brightness);
   for(let i=0;i<19;i++){
    const x=cx-r*.068*rnd(i,17),y1=y+(rnd(i,20)-.5)*.18*r;
    c.fillStyle='#dcd2ff';c.globalAlpha=brightness*rnd(i,20);
    c.fillRect(x,y1,.7+6*rnd(i,23),1)
   }
  }
  c.restore()
 }
 function draw(c,w,h,time,reduced=false){
  if(reduced)time=.25;

  const S=shotAt(reduced?.25:time),name=S.name,portrait=ease((1.36-w/h)/.82);
  c.save();
  if(name==='hands'||name==='black'||c.globalAlpha<1){c.fillStyle='#050408';c.fillRect(0,0,w,h)}
  if(name==='hands'){
   const p=reachProgress(S.time),{gap,rise,span,angle,cy,tips}=handPose(w,h,p),hh=span*HAND_H/HAND_W;
   const s=min(w,h),light=.42+.35*p;
   for(let side=0;side<2;side++){
    const k=side?1:-1,tex=side?right:left,x=-span*tips[side].x,y=-hh*tips[side].y;
    c.save();c.translate(w*.5+k*gap,cy+k*rise);c.rotate(angle);if(side)c.scale(-1,1);
    c.drawImage(tex,x,y,span,hh);
    if(-x<w*.52-gap){
     const extra=w*.54-gap+x,piece=max(span*.09,extra/12);
     for(let i=0;i<Math.ceil(extra/piece);i++){
      c.save();c.translate(x-i*piece,y);
      if(i%2===0)c.scale(-1,1);else c.translate(-piece,0);
      c.drawImage(tex,0,0,tex.width*.09,tex.height,0,0,piece+.5,hh);c.restore()
     }
    }
    c.globalCompositeOperation='lighter';
    const scan=ease(S.t/S.life),u=scan*.90,sweep=.06;
    c.globalAlpha=.42*sin(scan*PI);
    c.drawImage(tex,tex.width*u,0,tex.width*sweep,tex.height,x+u*span,y,span*sweep,hh);
    gleam(c,0,0,s*.10,s*.084,light);
    gleam(c,0,0,s*.043,s*.004,light);
    c.restore()
   }
  }
  else if(name!=='black'){let img=render(w,h,time,reduced);c.drawImage(img,0,0,w,h);if(!reduced&&['morph','figure','profile','corruption','handScan','noise','palm'].includes(name)){let tick=Math.floor(time*24);for(let i=0;i<6;i++){let yy=h*(.12+rnd(i,tick,2)*.78),hh=1+h*.027*rnd(i,tick,5);c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.50;c.drawImage(img,(rnd(i,tick,7)-.5)*w*.06,0,w,h);c.restore()}}}
  if(name!=='black'){
   // An illuminated iris, on-axis with the binary image and its moving pupil.
   const s=min(w,h),iris=name==='eye'||name==='eyeMolecule',focus=iris||name==='hands'||name==='core'||name==='ring'||name==='torus';
   if(iris)pupil(c,w,h,time,S);
   else if(focus){
    const x=w*.5,y=name==='hands'?h*.46:h*.5;
    const r=s*.40;
    const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'#a75bff54');glow.addColorStop(.52,'#7323d322');glow.addColorStop(1,'#340b8300');
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
    c.restore()
   }
   if(portrait>0||focus){
    c.fillStyle='#e2baff';
    for(let i=0;i<96;i++){
     const a=rnd(i,77),b=rnd(i,31),d=rnd(i,58),y=((a+(reduced?0:time)*(.009+d*.023))%1)*h;
     c.globalAlpha=(.18+.32*d)*(.58+.42*cos(3*(reduced?0:time)+i*2.7));c.fillRect(b*w,y,.6+d,1+d*1.7)
    }
    c.globalAlpha=1;
   }
  }
  switch(name){
   case 'palm':case 'handScan':scanner(c,w,h,time,name,S);break;
   case 'corruption':lost(c,w,h,time);break;
   case 'brain':case 'brainSlice':case 'network':case 'profile':synapses(c,w,h,time,name);break;
   case 'torus':case 'ring':coil(c,w,h,time,S);break;
   case 'vortex':case 'singularity':disk(c,w,h,time,S);break;
   case 'morph':spectre(c,w,h,time,S);break;
   case 'figure':case 'gears':case 'molecule':case 'core':case 'lattice':case 'wave':case 'spectrum':case 'timer':
   case 'reward':case 'end':case 'dopamineField':case 'type':case 'formula':case 'code':
    aura(c,w,h,time,S);break;
  }
  if(name==='black'){c.fillStyle='#9c5ad6';c.globalAlpha=.30;c.fillRect(w*.484,h*.5,w*.032,1);}
  let g=c.createRadialGradient(w*.5,h*.5,min(w,h)*.15,w*.5,h*.5,max(w,h)*.57);g.addColorStop(0,'#05040800');g.addColorStop(1,'#05040844');c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
 }
 return {draw,shotAt};
}
window.FarlandVioletCinema={handPose,warmHands,makeHands,create,duration,shotAt,cuts:cuts.map(x=>x.slice())};
warmHands();
})();
