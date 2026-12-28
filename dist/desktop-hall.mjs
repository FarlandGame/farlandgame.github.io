// Keep the back doorway fixed at the same floor coordinate for every crop.
// The reflective floor, charge, light spill and airborne grit share that space.
let plate
export function warmHall(){
 if(plate || typeof Image==='undefined')return
 plate=new Image()
 plate.decoding='async'
 plate.src=new URL('./assets/violet/corridor35.webp',import.meta.url).href
 plate.decode?.().catch(()=>{})
}
function pool(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function darkHall(c,w,h,d){
 c.fillStyle='#080c12';c.fillRect(0,0,w,h)
 c.save();c.translate(w/2,h*.55)
 const g=c.createLinearGradient(0,0,0,h*.45)
 g.addColorStop(0,'#3a525d');g.addColorStop(1,'#05070b')
 c.fillStyle=g;c.fillRect(-w/2,0,w,h*.5)
 for(let i=-8;i<=8;i++){
  c.beginPath();c.moveTo(0,-d*.02);c.lineTo(i*w*.18,h*.53)
  c.strokeStyle='#030507ad';c.lineWidth=1;c.stroke()
 }
 for(let a=d*.075;a<w*1.3;a*=1.65){
  c.strokeStyle='#34424c';c.lineWidth=a*.04;c.strokeRect(-a,-a*1.15,2*a,a*1.23)
  for(const k of [-1,1]){
   pool(c,k*a,-.62*a,a*.34,a*.34,'#ff2020bb')
   pool(c,k*a,a*.37,a*.14,a*.41,'#dc00006f')
  }
 }
 c.fillStyle='#030509';c.fillRect(-d*.035,-d*.08,d*.07,d*.08)
 c.restore()
}
export function makeHall(){
 warmHall()
 let ready=false,frame
 return function hall(c,w,h,t,quiet){
  const d=Math.min(w,h),fw=Math.max(w,h*1672/941),fh=fw*941/1672
  const loaded=!!plate?.naturalWidth
  if(!frame||frame.width!==w||frame.height!==h||ready!==loaded){
   ready=loaded;frame=document.createElement('canvas');frame.width=w;frame.height=h
   const ctx=frame.getContext('2d')
   if(loaded)ctx.drawImage(plate,(w-fw)/2,(h-fh)*.55,fw,fh)
   else darkHall(ctx,w,h,d)
   const shade=ctx.createLinearGradient(0,0,0,h)
   shade.addColorStop(0,'#01050e40');shade.addColorStop(.54,'#04071525');shade.addColorStop(1,'#01031282')
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
  }
  if(t<0)return
  c.drawImage(frame,0,0)
  c.save()
  const pulse=quiet?.28:.48+.45*Math.sin(4*t-1.2)
  c.globalCompositeOperation='lighter'
  for(const k of [-1,1]){
   for(const [x,y,r] of [[.31,.12,.14],[.162,.33,.085],[.107,.404,.055],[.031,.475,.037]]){
    const px=w*.5+k*x*fw
    if(px+fh*r<0||px-fh*r>w)continue
    c.globalAlpha=pulse
    pool(c,px,h*.55+fh*(y-.55),fh*r,fh*r*1.15,'#fa1010a6')
    pool(c,px,h*.55+fh*r*1.9,fh*r*.48,fh*r*2.4,'#ff161656')
   }
  }
  if(!quiet){
   for(let i=0;i<5;i++){
    c.globalAlpha=.25+.12*Math.sin(i*16+t*1.7)
    pool(c,w*.5+fh*(.28*Math.sin(i*28+t*.54)),h*.55-fh*.015*(1+i%3),fh*.21,fh*.028,'#adc8e256')
   }
   for(let i=0;i<66;i++){
    const y=(i*.618+t*.046)%1,x=.5+Math.sin(i*8.27+t*.38)*.44,b=.45+1.12*(i%4)/3
    c.globalAlpha=.075+.22*(1+Math.sin(i*13.1+t*2))
    c.fillStyle=i%6?'#dcf6ff':'#ff7941'
    c.fillRect(w*x,h*y,b,b*.78)
   }
  }
  const fuse=Math.min(1,Math.max(0,(t-8.11)*3.3))
  if(fuse){
   c.globalAlpha=fuse*fuse*(quiet?.33:.76)
   pool(c,w*.5,h*.57+d*.24,w*.42,d*.18,'#ff7d196b')
   for(const k of [-1,1])pool(c,w*.5+k*fw*.27,h*.53,fh*.36,fh*.41,'#ff6a254f')
  }
  c.restore()
 }
}
