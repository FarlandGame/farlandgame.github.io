// Physical layers are drawn separately. The distant light field supplies ink
// for the mountains. Louder, wider glyphs belong to the rock in front.
const {sin,cos,PI,max,min,abs,floor}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x));
const noise=i=>{const n=sin(i*127.113+552)*43758.5;return n-floor(n)};
export function haze(c,x,y,rx,ry,color){
 c.save();c.translate(x,y);c.scale(rx,ry);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function buffer(w,h){
 const v=document.createElement('canvas');v.width=w;v.height=h;
 v.addEventListener('contextlost',()=>{v.discarded=true},{once:true});
 return v
}
const quiet=fn=>globalThis.requestIdleCallback?requestIdleCallback(fn,{timeout:500}):setTimeout(fn,1);
// A small grid of inked 0/1 sorts. In the foreground they are picked up
// by moonlit edges and disappear into solid shadow in the crevices.
function ink(image,bank){
 const w=image.naturalWidth,h=image.naturalHeight;
 const layer=buffer(w,h),c=layer.getContext('2d',{willReadFrequently:true});
 const size=bank?10:7,s=bank?7:5;
 const sheet=buffer(s*29,size*23),d=sheet.getContext('2d',{willReadFrequently:true});
 d.fillStyle=bank?'#171433':'#111432';d.fillRect(0,0,sheet.width,sheet.height);
 d.font='bold '+size+'px monospace';d.textBaseline='top';
 for(let j=0;j<23;j++)for(let i=0;i<29;i++){
  const k=j*29+i;
  d.fillStyle=noise(k+733)<.14?'#847ba2':noise(k)<.22?'#abbbe6':'#f4fcff';
  d.fillText(noise(k*2+5)>.5?'1':'0',i*s,j*size+.3)
 }
 c.drawImage(image,0,0);
 c.globalCompositeOperation='multiply';c.globalAlpha=bank?.57:.35;
 c.fillStyle=c.createPattern(sheet,'repeat');c.fillRect(0,0,w,h);
 // The paper in the pattern must not fill the negative space between the branches.
 if(bank){c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.drawImage(image,0,0)}
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 return layer
}
let peaks,rock;
function plane(name,bank){
 const img=new Image(),entry={img,paint:null,waiting:false};
 img.decoding='async';
 function prep(){
  if(entry.waiting||!img.naturalWidth)return;
  entry.waiting=true;
  quiet(()=>{try{entry.paint=ink(img,bank)}finally{entry.waiting=false}})
 }
 entry.source=()=>{
  if(entry.paint&&!entry.paint.discarded)return entry.paint;
  if(!img.complete||!img.naturalWidth)return null;
  prep();return img
 };
 img.onload=prep;
 img.src=new URL('./assets/violet/'+name+'44.webp',import.meta.url).href;
 return entry
}
export function prefetch(){
 if(!globalThis.Image||peaks)return;
 peaks=plane('ravine',false);rock=plane('ledge',true)
}
function terrainFallback(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#101633');g.addColorStop(.45,'#596497');g.addColorStop(1,'#131632');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let z=0;z<4;z++){
  c.beginPath();c.moveTo(0,h);
  for(let i=0;i<=120;i++)c.lineTo(w*i/120,h*(.21+.15*z+.24*sin(PI*i/120)+.07*noise(i+z*7)+.05*cos(i*.22+z)));
  c.lineTo(w,h);c.fillStyle=['#394273','#252e58','#182046','#131733'][z];c.fill()
 }
}
export function horizon(c,w,h,progress,dive,t,reduced){
 const sky=peaks?.source();
 if(sky){
  // Crop without anamorphic stretch. Keep the moon visible on phones.
  const scale=max(w*1.08/sky.width,h*1.055/sky.height);
  const W=scale*sky.width,H=scale*sky.height;
  const x=(w-W)*(.39+(reduced?0:(.5-progress)*min(.82,.24*w/max(1,W-w))));
  const y=-min(H-h,H*.04)-dive*H*.51;
  c.drawImage(sky,x,y,W,H);
  const fog=c.createLinearGradient(0,y+H*.72,0,y+H*.999);
  fog.addColorStop(0,'#08132a00');fog.addColorStop(1,'#101934');
  c.fillStyle=fog;c.fillRect(0,max(0,y+H*.72),w,h)
 }else terrainFallback(c,w,h);
 c.fillStyle='#11133233';c.fillRect(0,0,w,h);
 if(!reduced){
  for(let i=0;i<5;i++){
   const x=w*(noise(i)+.12*sin(.2*t+i)-.15*progress),y=h*(.43+.1*i-.28*dive);
   haze(c,x,y,w*.36,h*.046,'#c8c7ff23')
  }
 }
 if(dive>.001){
  c.save();c.globalAlpha=clamp(dive*1.32);
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,'#0c142f');g.addColorStop(.56,'#363263');g.addColorStop(1,'#171024');
  c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
 }
}
// Use the exposed face below the lip for the strata lower in the chasm.
export function strata(){return rock?.source()}
export function shelf(c,w,t,right){
 const ledge=rock?.source(),W=max(582,w*.60+186);
 const k=W/1214;
 if(ledge){
  c.drawImage(ledge,-W,-778*k,1254*k,1254*k);
  // Disrupt the mirrored outline on the far bank with a broken pier
  // and a low bank of leaves in the same contact plane as the boots.
  c.save();
  c.fillStyle='#070c1f';c.fillRect(-W,473*k,W*.76,1380);
  const g=c.createLinearGradient(0,143*k,0,475*k);
  g.addColorStop(0,'#0a0c1900');g.addColorStop(1,'#070c1f');
  c.fillStyle=g;c.fillRect(-W,143*k,W*.76,337*k);
  c.restore()
 }else{
  c.fillStyle='#131929';c.fillRect(-W,-2,W,1550);c.fillStyle='#498177';c.fillRect(-W,-4,W,6);
 }
 // The flame falls across the last few yards of the footpath.
 haze(c,-8,-3,125,33,'#ffac4752');
 c.save();c.font='bold 6px monospace';c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<142;i++){
  const a=-noise(i+179)*361-13,b=noise(i+811)**1.58*117+3;
  c.fillStyle=i%4?'#b2f3ec':'#bb84ff';c.globalAlpha=.24+.15*sin(t*1.13+i*31);
  c.fillText(i%3?'1':'0',a,b)
 }
 for(let i=0;i<24;i++){
  const a=-20-333*noise(i+45)+10*sin(t+i),b=-4-(41+66*noise(i))*abs(sin(t*.21+i));
  const p=sin(t*.78+4*i)**4;
  if(p<.15)continue;
  c.globalAlpha=p;haze(c,a,b,8,8,right?'#83ffdc76':'#ffc27386');
  c.fillStyle=right?'#baffea':'#ffe196';c.fillText(i%2?'1':'0',a,b)
 }
 c.restore()
}
export function air(c,w,h,t,wind,fall,depth){
 const n=min(140,55+floor(w*h/21300));
 c.save();c.textAlign='center';
 for(let layer=0;layer<2;layer++){
  c.beginPath();
  for(let i=layer;i<n;i+=2){
   const x=((noise(i)*w+t*(18+14*layer)+wind*17)%(w+24)+w+24)%(w+24);
   const y=((h*noise(i+440)+t*(210+layer*125)-depth*(330+250*layer))%(h+24)+h+24)%(h+24);
   c.moveTo(x,y);c.lineTo(x+wind*(2+layer)-2,y+(4+layer*5)*(1-fall*3.8))
  }
  c.strokeStyle=layer?'#c0dcff46':'#d9dffd24';c.lineWidth=layer?1:.72;c.stroke()
 }
 c.font='bold '+min(12,max(8,h/85))+'px monospace';
 for(let i=1;i<31;i++){
  const u=(i*.547+t*.091)%1;
  const x=w*noise(i*8)+u*(42+wind*25),y=h*(1-u)*.64+h*.33;
  c.globalAlpha=(.26+noise(i)*.5)*sin(PI*u);
  c.fillStyle=i%4?'#dec7ff':'#ffcb78';c.fillText(i%2?'1':'0',x,y+cos(t+i)*9)
 }
 c.restore()
}
