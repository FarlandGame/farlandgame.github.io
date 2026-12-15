/* Farland Violet V6: dimensional hand textures and cinematic ASCII shading. */
(()=>{'use strict';
const {sin,cos,PI,abs,hypot,min,max,exp,atan2,sqrt}=Math,T=2*PI;
const clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x);return x*x*(3-2*x)},bell=x=>exp(-x*x);
function rnd(x,y=0,z=0){let a=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967296}
function canvas(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
const cuts=[[0,'eye'],[.56,'morph'],[.83,'hands'],[1.13,'corruption'],[1.28,'reward'],[1.46,'noise'],[1.72,'black'],[1.98,'type'],[2.24,'molecule'],[2.52,'handScan'],[2.88,'corruption'],[3.12,'core'],[3.48,'figure'],[3.78,'cursor'],[4.06,'type'],[4.34,'windows'],[4.68,'dopamineField'],[5.24,'morph'],[5.54,'singularity'],[5.83,'columns'],[6.04,'black'],[6.21,'formula'],[6.52,'spectrum'],[6.82,'hands'],[7.12,'code'],[7.42,'brain'],[7.72,'wave'],[8.16,'brainSlice'],[8.48,'palm'],[8.77,'profile'],[9.08,'corruption'],[9.39,'ring'],[9.70,'figure'],[10.23,'columns'],[10.52,'singularity'],[10.82,'hands'],[11.12,'eye'],[11.43,'vortex'],[11.74,'morph'],[12.04,'core'],[12.35,'torus'],[12.65,'gears'],[12.95,'handScan'],[13.52,'network'],[13.81,'type'],[14.12,'noise'],[14.43,'hands'],[14.72,'corruption'],[15.03,'type'],[15.32,'brain'],[15.62,'handScan'],[15.93,'palm'],[16.13,'figure'],[16.30,'eyeMolecule'],[16.46,'cursor'],[16.76,'wave'],[17.06,'lattice'],[17.37,'timer'],[17.67,'ring'],[17.97,'eye'],[18.27,'corruption'],[18.58,'spectrum'],[19.15,'figure'],[19.46,'corruption'],[20.10,'core'],[20.40,'singularity'],[20.68,'profile'],[20.98,'morph'],[21.56,'hands'],[21.87,'black'],[22.01,'eye'],[22.47,'end']];
const duration=22.833333;
function shotAt(t){t=((t%duration)+duration)%duration;let i=cuts.length-1;while(i>0&&t<cuts[i][0])i--;let end=cuts[i+1]?.[0]??duration;return {name:cuts[i][1],index:i,t:t-cuts[i][0],life:end-cuts[i][0],time:t}}
// Original 3-D depth-rendered tapered hand meshes, with knuckle and tendon lighting.
const HAND_W=260,HAND_H=125,HAND_DATA=['Dw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8D4ADQ4NTC0Q8H4NrADw8PDw8PDw8PDw8PCuHT7NPDDO7Twg8PDw8PDw8PDw8PDwDo39bA0OAC0ADT5N/Rwg8PDw8PDw8PDw8PCebf3eHS5tTi3MHRwbAPDw8PDw8PDw8PDwPl1ODS4dHg397q18HQx9AA0sAPDw8PDw8PDw8PCeHQ4dXq39ru2cjQ4NDi0MIPDw8PDw8PDw8PBNDi1Ovawt7q3Mnawg8PDw8PDw8PDw7k0u3Xz8HU5NzP1sTRwrAPDw8PDw8PDw8G0ODR4dPr18exz9fPw7TB1MnSwg8PDw8PCdjv5NDi0eHR4tDi0OLQ4tDl0urWx7+yxNHJv7TA08KxyNLCDw8PDw8G39/f3urUxraqucS/vMW1ytHCsA8PDw8PAt/f39nt1MO2r6a5r6q1pLTJ0sIPDw8PD9/f39fs1cOzpp+RpbOokKGSoJKgka6QpbTJ0sIPDw8PDN/f39fn1sWzo5+ZqZ+boJqks8rRwg8PDw8J39/f39HGtKOXj4GUpZiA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QTAgMFAFwNGwkIFyYFBAMFBgDw8PDw8PDw8PDw8PDsOwkIBQMUAGYVNBMkAFwNHAsJBxYVBBMCBADw8PDw8PDw8PDw8PDcSxoIBgQQdxYlRAUASw0cCwoIBgUEEwIjBADw8PDw8PDw8PDw8PC8DQ4cCwoZCAcGBRB4F1YVEDoLHAoJCAcFAwIzFADw8PDw8PDw8PDw8PCsDQ4tCwoYFwYFBgcAdygnJgUQOQopBwYFBAIzFADw8PDw8PDw8PDw8PCqDQ4NHAsJCBcGBRQGAJgHGBcmBRcAKBcmBAMCEyDw8PDw8PDw8PDw8PDaCyoJCAcGFRMCAwUAmGcGBQYARwUUAwITFADw8PDw8PDw8PDw8PD5KAcGFQMyAQMAqlkIBwYQRgUDAhMUAPDw8PDw8PDw8PDw8PAXFgUUAwIzJACdHAsMCxoJCAcQVgQDBAUA8PDw8PDw8PDw8PDw8DcGBAMCIzQFAH0uHQsqGRgHCADw8PDw8PDw8PDw8PDw9gUDBCDNDw49CwoJOAcYAPDw8PDw8PDw8PDw8PDw8BsNPBsKCRgHNgcA8PDw8PDw8PDw8PDw8PDwCQs6GRgnFgUmAPDw8PDw8PDw8PDw8PDw8AgJCDcmNRQCAwUA8PDw8PDw8PDw8PDw8PDwCAcGJSQTQhMA8PDw8PDw8PDw8PDw8PDwJgUEAxKTBADw8PDw8PDw8PDw8PDw8PA1AwIDlAUA8PDw8PDw8PDw8PDw8PDwVQQFAAUA8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8C','Dw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDwDA1eHQAOAPDw8PDw8PDw8PDw8PDwzg1u/S4NTA0A8PDw8PDw8PDw8PDw8K1OXf39DAAtMAwA8PDw8PDw8PDw8PDwnS5d/f2uPXwNLA0QCwDw8PDw8PDw8PDwXgANDg1sHRAOAA0eXR7+fewN/S4dDh1MDRwdHB0MAA0A8PDw8PDw8PDuDQ4dLv4NDi0e/t28Lf39Hh0eDR4dLAsg8PDw8PDw8PAujf2O/n3sXQ4dPB39/R4NPHDw8PDw8PDwjm397l1uPf0MrVzdDB39Dj0cXUxA8PDw8O0ADA39HA3eLV6t/f2M/As8DTwrrPxNDi0cKzxNXEsA8PB9/v0e/v4dLg0O7f2MXQzL+xw7KhsaGwprGgvcHSwbKiscjWw9DgDw8B39/f39Lv4d/XzL+woLGntKuZrLSgkKGSobTL0eLQwLPAALAPCN/f393v4dnPx7uvrJuJkIKRgJuBkIORpLbE0OHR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koFwYFAxUALA0MCwoZCCcFBggA8PDw8PDw8PDw8PDw7A0ODRsJCAcVAxUGAHkKKQgXBQQDBAAtDg0MChkIBwYlBgDw8PDw8PDw8PDw8PDqDA0cCgkHBgUEAwIBBACKCzoIBwUDFQAMDQ4NGwkIFxUEAwQFAPDw8PDw8PDw8PDw8OoLKQgHBQMCMwQAjEoJBwUDBAAMDSwLCQgHBgUUAwEDBQDw8PDw8PDw8PDw8PDpGBcGBAMCIwQAnEsKCQcFBBsMDQwLCgkIBgUEAwI0APDw8PDw8PDw8PDw8PcWBQQDAhMgnSs6CQgHBQQGCgsaCQgHBgUDAiMg8PDw8PDw8PDw8PDw8AcGBAMCAxQArA0OHAsaCQgXBgUQCRgXBgUEAwITIPDw8PDw8PDw8PDw8PA2BQMEBQC9Di0LChkIBwYVFgAHFhUEAwITFADw8PDw8PDw8PDw8PDw8FwOHQwLCggnBgUEAwQHAAYUAxITFADw8PDw8PDw8PDw8PDw8GoMKwoJCAcGBRQDAgEEACYEAwIDBAUA8PDw8PDw8PDw8PDw8PCJChkYBwYFAxIzBQBEEPDw8PDw8PDw8PDw8PDwuBcWFQQCQxQA8PDw8PDw8PDw8PDw8PDwNwYFFAMCIzQA8PDw8PDw8PDw8PDw8PDwZQQCIxQQ8PDw8PDw8PDw8PDw8PDwtQMUEPDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8PDw8I'];
const handCache=new Map();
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
function makeHands(){return [handTexture(false),handTexture(true)]}
function create(left,right){
 const raster=canvas(1,1),q=raster.getContext('2d',{alpha:false}),mask=canvas(1,1),m=mask.getContext('2d',{willReadFrequently:true});
 const chars=' .,:;i+01x#%@',palette=['#3c3449','#70617f','#a99ab9','#d5cadf','#f3edfa','#ffffff','#7946b3','#aa6de5','#d0a4ff','#f1d8ff'];
 const cw=7,ch=10,atlas=canvas(chars.length*cw,palette.length*ch),a=atlas.getContext('2d');a.font='800 10px monospace';a.textBaseline='top';for(let v=0;v<palette.length;v++){a.fillStyle=palette[v];for(let j=1;j<chars.length;j++){a.globalAlpha=.07+.017*j;a.fillRect(j*cw,v*ch+3,cw-1,3);a.globalAlpha=1;a.fillText(chars[j],j*cw+.3,v*ch-.4)}}
 // A separate atlas keeps every visible character on the palm and hand-scan
 // surfaces binary; intensity comes from luminance and alpha, not other symbols.
 const binaryAtlas=canvas(2*cw,palette.length*ch),bc=binaryAtlas.getContext('2d');
 bc.font='700 10px monospace';bc.textBaseline='middle';bc.textAlign='center';
 palette.forEach((color,i)=>{bc.fillStyle=color;bc.fillText('0',cw*.5,i*ch+ch*.5);bc.fillText('1',cw*1.5,i*ch+ch*.5)});
 // Precompose the glyphs against the film black. Painting the film in one
 // upload avoids dispatching thousands of tiny draw calls per frame.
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
  frameData=q.createImageData(raster.width,raster.height);pixels=new Uint32Array(frameData.data.buffer)
 }
 const textShots={reward:'REWARD',dopamineField:'DOPAMINE',formula:'C8H11NO2',code:'CODE',timer:'03:07',end:'CODE / ART'};
 function createMask(name){
  m.clearRect(0,0,cols,rows);m.save();m.translate(0,rows*(1-maskHeight)*.5);m.scale(cols/240,rows*maskHeight/120);m.fillStyle='#fff';m.strokeStyle='#fff';m.lineJoin='round';
  if(textShots[name]){m.textAlign='center';m.textBaseline='middle';m.font='900 '+(name==='code'?69:name==='timer'?60:name==='formula'?48:44)+'px monospace';m.fillText(textShots[name],120,60,220)}
  else if(name==='cursor'){m.translate(38,0);m.fill(new Path2D('M88 13 L88 102 L104 84 L118 111 L132 104 L115 77 L144 77 Z'));m.globalCompositeOperation='destination-out';m.fill(new Path2D('M94 26 L94 88 L105 74 L123 102 L124 100 L108 71 L133 71 Z'));m.globalCompositeOperation='source-over'}
  else if(name==='type'){m.font='900 27px sans-serif';m.textAlign='left';for(let i=0;i<4;i++){m.globalAlpha=i%2?.54:.92;m.fillText(['次元の信号','未知の世界','コードの記憶','次の接続'][i],(i%2?-10:14),26+i*30,244)}m.globalAlpha=1}
  else if(name==='windows'||name==='network'){
   const boxes=name==='windows'?[[9,8,90,42],[122,30,105,42],[42,73,109,40]]:[[12,13,35,18],[76,13,36,18],[138,13,35,18],[40,50,35,18],[107,50,35,18],[16,85,40,18],[96,85,41,18],[185,11,45,92]];m.lineWidth=.85;
   if(name==='network'){m.strokeStyle='#777';for(let i=0;i<7;i++){const [x,y,w,h]=boxes[i];m.beginPath();m.moveTo(x+w/2,y+h/2);m.lineTo(120,58);m.stroke()}}
   const ls=['const field = signal();','kernel.decode(0x03);','await frame.sync();','return wave.sample();','01210110 // READY'];
   boxes.forEach(([x,y,w,h],i)=>{m.strokeStyle='#a5a5a5';m.strokeRect(x,y,w,h);m.fillStyle='#eee';m.font='5px monospace';m.textBaseline='top';for(let j=0;j<Math.floor((h-4)/8);j++)m.fillText(name==='windows'?ls[(i+j)%ls.length]:j===0?'NODE '+(i+1):'0x'+(i*17+j*7).toString(16),x+3,y+3+j*8,w-5)});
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
  m.restore();md=m.getImageData(0,0,cols,rows).data;maskName=name;
 }
 function field(name,x,y,tick,t,r,n,i,j){const rad=hypot(x,y),ang=atan2(y,x),ph=tick/24;let v=0,u=0;
  const wave=sin(x*6.2+y*5.7+sin(y*7-ph)*2+ph*2),cloud=.5+.5*wave;
  if(name==='eye'||name==='eyeMolecule'){
   const yy=y+.015,ex=x-.038*sin(t*4),edge=.49*max(0,1-(abs(x)/.95)**1.57)**.62,rr=hypot(ex*1.72,yy),a=atan2(yy,ex*1.72),outside=abs(yy)>edge;
   const lidDistance=abs(yy)-edge,crease=.09+.025*cos(x*8),skin=.50+.12*sin(y*77+x*5)+.09*cloud+.055*cos(y*43+sin(x*15)*2),contour=.37+.63*bell((yy+.10)*1.3);
   v=outside?skin*contour*(.65+.35*ease(lidDistance/.09))-.11*bell((lidDistance-crease)*28):.035+.035*cloud;
   if(abs(x)<.98){v+=.38*bell(lidDistance*72)+.12*bell((lidDistance-.035)*57);if(!outside&&rr<.44&&rr>.14){const fibers=.55+.19*sin(a*79+rr*51)+.18*cos(a*133-rr*42)+.08*sin(a*31),crypt=.5+.5*sin(a*19+rr*39+sin(a*17)*3),iris=(.18+.65*fibers+.13*crypt)*ease((rr-.14)/.030)*(1-ease((rr-.395)/.045));v=max(v,iris+.24*bell((rr-.39)*63)+.17*bell((rr-.225)*47));v*=.65+.35*sqrt(max(0,1-(rr/.44)**2));u=(rr>.16&&rr<.39&&fibers>.23)?.95:.25}if(rr<.14)v=.018;
    v+=.98*bell((ex+.105)*37)*bell((yy+.115)*45)+.42*bell((ex-.10)*40)*bell((yy-.075)*44);
    if(!outside&&abs(x)>.75)v+=.14*bell((abs(x)-.85)*18)*bell(yy*8);
   }
   if(name==='eyeMolecule'){let p=molecule(x,y,ph);v=max(v*.5,p[0]);u=max(u,p[1])}else if(outside)u=.15;
  }else if(name==='molecule'){return molecule(x,y,ph)}
  else if(name==='core'){
   const xx=x*1.32,rr=hypot(xx,y),a=atan2(y,xx)+ph*.75,lim=.69*(1+.10*cos(a*5)+.04*sin(a*9)),z=sqrt(max(0,1-(rr/lim)**2)),facets=.5+.5*sin(a*7+rr*18+sin(a*3)*2.2),ridges=bell(sin(a*5+rr*11)*4.7);
   if(rr<lim){const shine=.42+.58*clamp(z*.8-xx*.5-y*.4);v=(.11+.42*facets+.29*ridges)*shine+.16*z;v+=.29*bell((xx+.18)*6)*bell((y+.20)*5);u=facets>.52?1:.20}
   v+=.36*bell((rr-lim)*61)+.14*bell((rr-lim*.81)*30);u=max(u,ridges>.7?.85:0);
  }else if(name==='morph'||name==='figure'){
   const s=name==='morph'?1:0,dx=x*(1+.08*sin(ph)),dy=y+.09,body=s?bell(dx/(.12+.64*ease((.55-dy)/1.2)))*ease((.78-dy)/.4)*ease((dy+.77)/.3):bell(dx/(.18+.41*ease((dy+.20)/.8)))*ease((.88-dy)/.4)*ease((dy+.83)/.18),head=s?0:bell(dx*5.7)*bell((dy+.58)*6.7),sym=.5+.5*cos(dx*32+dy*21+sin(dx*10-dy*7));v=(.11+.53*cloud+.29*sym)*max(body,head);v+=.28*bell(dx*42)*body;u=cloud>.50?1:.25;if(rnd(j,tick>>1,81)>.9)v*=.32;
  }else if(name==='brain'||name==='brainSlice'){
   const xx=x*1.42,yy=y+.045,side=xx<0?-1:1,px=abs(xx),a=atan2(yy,(px-.29)),rr=hypot((px-.29)/.42,yy/.64),lobes=1+.075*sin(a*7)+.035*cos(a*13),z=rr/lobes;
   const fold=.5+.5*sin(xx*31+sin(yy*23+xx*10)*2.8+sin(xx*17-yy*21)*2.1),sulci=bell((fold-.18)*5.5),depth=sqrt(max(0,1-z*z));
   if(z<1){v=(.14+.66*depth+.18*bell((z-.82)*13))*(.30+.70*(1-sulci*.83));v*=.87+.13*cos(y*70+ph*3);u=side<0&&fold>.50?.92:.18}
   v+=.45*bell((z-1)*34);v*=1-.76*bell(xx*26);
   if(name==='brainSlice'){const inner=min(hypot((xx+.10)*6.8,(yy+.01)*2.6),hypot((xx-.10)*6.8,(yy+.01)*2.6));v=max(v,.92*bell((inner-.40)*2.5)*bell(yy*2.7));u=.1;v*=.88+.12*sin(yy*72)}else{v+=.21*bell((yy-.42*sin(ph*.5))*70)*(z<1?1:.04);u=side<0?.85:.22}
  }else if(name==='wave'){let z=sin(x*12+y*9+2.7*sin(y*4+ph*2)+ph*2.7);v=.025+.85*bell(z*5.3)*(.57+.43*bell(sin(x*9-y*17)*1.8));u=.60+r*.25}
  else if(name==='vortex'||name==='singularity'){
   const a=ang+2.1/(rad+.11)+ph*.61,arms=.5+.5*cos(a*(name==='vortex'?6:4)),ribs=.52+.48*sin(rad*76-a*1.7);v=(.025+.94*arms**3.0)*(.60+.40*ribs)*exp(-rad*.37);v+=.08*bell((rad-.38)*2)*arms;if(rad<.11)v*=.06;if(name==='singularity'){v=.13*v+.76*bell((y-.19*sin(x*8+ph))*12)*(.24+.76*arms)+.42*bell((rad-.28)*30)*arms;v*=.55+.45*cloud}u=arms>.65?.55:.1;
  }else if(name==='torus'||name==='ring'){
   const rx=x*1.69,ry=y*(name==='torus'?1.10:1.03),rr=hypot(rx,ry),a=atan2(ry,rx),thick=name==='torus'?.205:.043,z=(rr-.51)/thick;
   if(abs(z)<1){const nz=sqrt(1-z*z),ribs=.74+.26*cos(a*77+z*13+ph*2),shade=.36+.64*clamp(nz*.82-.32*cos(a)-.29*sin(a));v=(.11+.81*shade)*ribs+.13*bell((z+.32)*4)*bell(sin(a+.7)*2);u=name==='ring'?.94:.08}else v=.12*bell((rr-.51)*20);
  }else if(name==='gears'){
   for(let k=0;k<3;k++){const a=[[-.34,.10,.34],[.32,-.17,.23],[.17,.51,.12]][k],xx=x-a[0],yy=y-a[1],rr=hypot(xx,yy),an=atan2(yy,xx)+(k%2?1:-1)*ph*.9,edge=a[2]*(1+.17*(cos(an*(k===0?12:9))>.22));if(rr<edge&&rr>a[2]*.60){v=max(v,.55+.40*cos(an*7));u=k===1?.92:0}v=max(v,.6*bell((rr-a[2]*.60)*75));if(rr<a[2]*.22)v=max(v,.45*bell(rr*30));}
  }else if(name==='columns'){
   const line=rnd(i,91),speed=rnd(i,44),tail=((y+ph*speed*.3+line*5)%2+2)%2;v=(line>.72?.38:.045)*(.4+.6*bell((tail-.9)*1.6));if(rnd(i,(j+tick/4)|0)>.94)v+=.25;u=line>.95?.8:0;
  }else if(name==='lattice'){
   let z=abs(x),a=y+.46+z*.94,b=y-.29+z*1.28;if(z<.44&&y>-.38-z*1.22&&y<.39-z*1.55){let u1=bell(sin(a*26+z*13)*6),u2=bell(sin(b*24-z*12)*6);v=(.10+.59*max(u1,u2)+.24*u1*u2)*(.54+.46*(1-z/.45));u=.72;}v=max(v,.82*bell(x*95)*ease((y-.02)/.30)*ease((.98-y)/.25));
  }else if(name==='spectrum'){
   if(y<.08){v=.15+.36*cloud+.20*sin(y*89+ph*2);v*=.53+.47*bell((y+.36)*2);u=.95}else{let bar=rnd(i,Math.floor(ph*8),13),yy=.49+.20*sin(x*13+ph*3);v=.08+.72*bell((y-yy)*56)+.37*(abs(y-.5)<bar*.32);u=.38}
  }else if(name==='corruption'){
   const slash=sin(x*14+y*12+sin(y*7+ph)*2),ribbon=slash>.69&&cloud>.25;v=.18+.24*cloud+.13*abs(sin(y*91));if(ribbon){v+=.28;u=1}if(abs(x)<.18&&abs(y)<.075)v=.06;
  }else if(name==='noise'){v=.17+.75*r;u=n>.87?.95:0;if(rnd(j,tick>>2)>.93)v*=.42}
  else if(name==='black')return [0,0];
  else if(name==='dopamineField'){v=.17+.45*cloud;u=cloud>.35?1:.3}
  else if(name==='code'){v=.13+.33*bell(sin(x*17+y*12+ph)*4);u=.8}
  else if(name==='cursor'){v=.20+.22*((i+j)%3===0)+.10*cloud;u=(i%3===0?.85:0)}
  else if(name==='windows'||name==='network'){v=.025+.18*(rnd(i,22)>.91);u=.4}
  else if(name==='type'){v=.04+.12*cloud;u=.12}
  return [clamp(v),u];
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
    return {x:A[0],y:A[1],dx,dy,k:1/(dx*dx+dy*dy||1)}
   })
  }
  let near=.003,v=0,u=0;
  for(let i=0;i<segments.length;i++){
   const p=segments[i],dx=x-p.x,dy=y-p.y,k=clamp((dx*p.dx+dy*p.dy)*p.k);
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
  return [v,u]
 }
 function render(w,h,time,reduced){
  setup(w,h);let tick=reduced?0:Math.floor(time*24),S=shotAt(reduced?.25:time),name=S.name;if(tick===prev&&name===maskName)return raster;prev=tick;if(name!==maskName)createMask(name);
  pixels.fill(black);
  if(name==='hands'||name==='black')return raster;
  const aspect=w/h,scale=max(.82,aspect/1.76),vertical=scale*1.76/aspect;
  const wall=['type','corruption','wave','noise','code','dopamineField','spectrum','columns','cursor'].includes(name);
  const soft=.93+.07*cos(time*T*3.19);
  for(let j=0;j<rows;j++){let y=(j+.5-rows*.5)/(rows*.5)*(wall?1:vertical),rn=rnd(j,tick>>1,78),tear=rn>.94?(rn-.5)*.045:0;
   for(let i=0;i<cols;i++){let x=((i+.5-cols*.5)/(cols*.5)+tear)*scale,r=rnd(i,j,7),n=rnd(i,j,tick>>1),[v,u]=field(name,x,y,tick,S.t,r,n,i,j),ix=(j*cols+i)*4,ma=md[ix+3]/255;
    if(ma>.02){const value=md[ix]/255;v=max(v,ma*value*(.82+.18*r));if(['reward','formula'].includes(name))u=1;else if(ma>.4&&!['palm','handScan','profile'].includes(name))u=0;else if(ma>.4&&['palm','profile','handScan'].includes(name))u=r>.86?.92:0;}
    if(name==='handScan'&&i<cols*.23){v=max(v,.12+.5*r);u=0}
    if(name==='palm'){
     const scan=bell((y-(.05+.70*sin(S.t*6.5)))*31),band=.66+.34*sin(y*90+x*9),patches=.5+.5*sin(x*17+y*12+sin(x*21-y*16)*2.1);
     if(ma>.02){v=clamp(v*(.53+.25*band+.17*patches)+.12*scan);u=(patches>.70&&r>.22)?1:.12;if(rn>.88){v*=.60+.32*n;u=.95}}
     else{v=max(v,.023*bell(x*2.7)*bell(y*.8)*r);u=.15}
    }else if(name==='morph'||name==='figure'){if(rn>.90&&v>.14){u=1;v*=.75+.25*n}}
    if(!wall&&vertical>1.1){
     const f=ease((abs(y)-.72)/.66),rain=(rnd(i,91)+time*.16+j/rows)%1;
     const trails=(.045+rnd(i,58)**6*.38)*exp(-rain*6)*(.32+.68*r);
     v=v*(1-f)+f*trails;u=max(u,f*.96);
    }
    v=clamp(v*(.88+.22*r)*soft);if(n>.991)v*=.25;if(v<.075)continue;v=clamp((v-.045)/.955)**.66;
    let color=u>.70&&r>.45?6+min(3,Math.floor(v*4)):min(5,Math.floor(v*6));
    let tile;
    if((name==='palm'||name==='handScan')&&ma>.02){
     const bit=rnd(i,j,Math.floor(tick/6)+83)>.5?1:0;
     tile=bitsTable[(Math.round((1-v)*7)*palette.length+color)*2+bit];
    }else{
     const k=min(chars.length-1,max(1,Math.floor(v*(chars.length-1)+n*.7)));
     tile=glyphTable[color*chars.length+k];
    }
    const width=cols*cw;
    for(let k=0,dst=j*ch*width+i*cw;k<70;k+=7,dst+=width){
     pixels[dst]=tile[k];pixels[dst+1]=tile[k+1];pixels[dst+2]=tile[k+2];pixels[dst+3]=tile[k+3];
     pixels[dst+4]=tile[k+4];pixels[dst+5]=tile[k+5];pixels[dst+6]=tile[k+6];
    }
   }
  }
  q.putImageData(frameData,0,0);return raster;
 }
 function draw(c,w,h,time,reduced=false){
  const S=shotAt(reduced?.25:time),name=S.name,portrait=ease((1.36-w/h)/.82);
  c.save();c.fillStyle='#050408';c.fillRect(0,0,w,h);
  if(name==='hands'){
   const span=w*(.585+.26*portrait),hh=span*250/520,shift=w*(.016+.009*cos(S.t*6)),cy=h*.46,x=w*.5-span*.961-shift;
   c.save();c.translate(w*.5,cy);c.rotate(.50*portrait);c.translate(-w*.5,-cy);
   const paint=(offset=0)=>{c.save();c.drawImage(left,x+offset,cy-hh*.56,span,hh);c.translate(w,0);c.scale(-1,1);c.drawImage(right,x+offset,cy-hh*.37,span,hh);c.restore()};
   paint();
   if(!reduced){const row=(S.t*1.8)%1,yy=cy-hh*.62+row*hh*1.12;c.save();c.beginPath();c.rect(0,yy,w,max(2,hh*.031));c.clip();c.globalAlpha=.24;paint(w*.0025);c.restore()}c.restore()
  }
  else if(name!=='black'){let img=render(w,h,time,reduced);c.drawImage(img,0,0,w,h);if(!reduced&&['morph','figure','profile','corruption','handScan','noise','palm'].includes(name)){let tick=Math.floor(time*24);for(let i=0;i<6;i++){let yy=h*(.12+rnd(i,tick,2)*.78),hh=1+h*.027*rnd(i,tick,5);c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.50;c.drawImage(img,(rnd(i,tick,7)-.5)*w*.06,0,w,h);c.restore()}}}
  if(name!=='black'){
   // An illuminated iris, on-axis with the binary image and its moving pupil.
   const s=min(w,h),iris=name==='eye'||name==='eyeMolecule',focus=iris||name==='hands'||name==='core'||name==='ring'||name==='torus';
   if(focus){
    const x=w*.5+(iris?.019*w*sin(S.t*4):0),y=name==='hands'?h*.46:h*.5;
    const r=iris?min(.27*h,.181*w):s*.40;
    const glow=c.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,iris?'#8056e414':'#a75bff54');glow.addColorStop(.52,iris?'#ae75ff66':'#7323d322');glow.addColorStop(1,'#340b8300');
    c.save();c.globalCompositeOperation='lighter';c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
    if(iris){
     const dot=r*.083;
     c.fillStyle='#f9edff';c.beginPath();c.arc(x-.28*r,y-.25*r,dot,0,T);c.fill();
     c.fillStyle='#b692ff';c.beginPath();c.arc(x-.12*r,y-.33*r,dot*.37,0,T);c.fill();
    }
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
  if(name==='palm'){
   const nodes=[[.29,.17,.35,.30,'DIGIT_01'],[.47,.10,.46,.36,'JOINT_02'],[.74,.17,.61,.32,'DIGIT_04'],[.26,.59,.43,.60,'PALM_01'],[.70,.72,.56,.64,'MESH_03'],[.12,.66,.47,.86,'WRIST_01']];
   c.save();c.font='600 '+max(7,min(11,w*.008))+'px monospace';c.textBaseline='bottom';c.textAlign='left';c.lineWidth=.7;
   for(let i=0;i<nodes.length;i++){const [x0,y0,tx,ty,label]=nodes[i],x=x0*w,y=min(y0*h,h-(h<505?98:165)),X=tx*w,Y=h*(.5+(ty-.5)*maskHeight),bw=w*.088,bh=min(w*.04,h*.048);c.strokeStyle='#c9a8f05e';c.setLineDash([2,4]);c.beginPath();c.moveTo(X,Y);c.lineTo(x+bw*.5,y+bh*.5);c.stroke();c.setLineDash([]);c.strokeStyle='#ba9fdb94';c.strokeRect(x,y,bw,bh);c.fillStyle='#100b1899';c.fillRect(x+1,y+1,bw-2,bh-2);c.fillStyle='#b9a2d4';c.fillText(label+' ['+String(7+i*13).padStart(2,'0')+']',x,y-3);c.fillStyle='#ddc0ff';c.fillRect(X-1.6,Y-1.6,3.2,3.2);c.strokeStyle='#eee1ff88';c.beginPath();c.arc(X,Y,4.6,0,T);c.stroke()}
   c.restore()
  }
  if(['figure','corruption','handScan'].includes(name)){c.strokeStyle='#b687e363';c.lineWidth=1;for(let i=0;i<4;i++){const x=w*(.15+.62*rnd(i,S.index)),y=h*(.13+.62*rnd(i,S.index,3));c.strokeRect(x,y,w*(.09+.10*rnd(i,22)),h*(.06+.10*rnd(i,17)));}if(name==='corruption'){c.fillStyle='#0c0814';c.fillRect(w*.415,h*.46,w*.17,h*.076);c.strokeStyle='#be86f4';c.strokeRect(w*.415,h*.46,w*.17,h*.076);c.font='700 '+max(9,w*.012)+'px monospace';c.textAlign='center';c.fillStyle='#e2c8ff';c.fillText('SIGNAL LOST',w*.5,h*.51)}}
  if(name==='black'){c.fillStyle='#9c5ad6';c.globalAlpha=.30;c.fillRect(w*.484,h*.5,w*.032,1);}
  let g=c.createRadialGradient(w*.5,h*.5,min(w,h)*.15,w*.5,h*.5,max(w,h)*.57);g.addColorStop(0,'#05040800');g.addColorStop(1,'#05040844');c.fillStyle=g;c.fillRect(0,0,w,h);c.restore();
 }
 return {draw,shotAt};
}
window.FarlandVioletCinema={makeHands,create,duration,shotAt,cuts:cuts.map(x=>x.slice())};
})();

