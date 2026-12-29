// Bake both stationary weather gradients into one transparent surface per view.
// Only the camera moves. The gradient centres and radii are CSS-space values.
const layers=new WeakMap();

function paint(c,w,h){
 const vignette=c.createRadialGradient(w*.5,h*.54,Math.min(w,h)*.26,w*.5,h*.55,Math.hypot(w,h)*.59);
 vignette.addColorStop(0,'#02021200');vignette.addColorStop(.7,'#04041630');vignette.addColorStop(1,'#020415ba');
 c.fillStyle=vignette;c.fillRect(0,0,w,h);
 const top=c.createLinearGradient(0,0,0,Math.min(h*.26,190));
 top.addColorStop(0,'#070719c5');top.addColorStop(1,'#0a0a2500');
 c.fillStyle=top;c.fillRect(0,0,w,h*.26)
}

export function shadeView(c,w,h){
 const {width,height}=c.canvas;
 if(!width||!height||!(w>0&&h>0))return;
 let layer=layers.get(c);
 if(!layer){
  const img=document.createElement('canvas');
  img.width=width;img.height=height;
  const ctx=img.getContext('2d',{willReadFrequently:true});
  if(!ctx){paint(c,w,h);return}
  layer={img,ctx};
  img.addEventListener('contextlost',()=>layers.delete(c),{once:true});
  layers.set(c,layer)
 }
 const {img,ctx}=layer;
 if(ctx.isContextLost?.()){layers.delete(c);paint(c,w,h);return}
 if(layer.w!==w||layer.h!==h||img.width!==width||img.height!==height){
  if(img.width!==width)img.width=width;
  if(img.height!==height)img.height=height;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,width,height);
  ctx.setTransform(width/w,0,0,height/h,0,0);paint(ctx,w,h);
  layer.w=w;layer.h=h
 }
 // The surface matches the physical pixel grid, even at fractional DPR.
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(img,0,0);c.restore()
}
