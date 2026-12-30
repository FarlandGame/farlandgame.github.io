// Farland_game's own 64×64 "farland_game update.png". These are the six
// unwrapped base blocks. The outer layers are entirely transparent. The
// three palette entries are transparent, #111111 and #ffffff.
import {blinkAt,eyePlane} from './quest-reckoning.mjs'
const head=[0,0,8,8,8],body=[16,16,8,12,4]
const arms=[[40,16,4,12,4],[32,48,4,12,4]]
const legs=[[0,16,4,12,4],[16,48,4,12,4]]
function skin(angry){
 const texels=new Uint8Array(64*64)
 function rect(x,y,w,h,ink){
  for(let i=y;i<y+h;i++)texels.fill(ink,64*i+x,64*i+x+w)
 }
 for(const [x,y,w,h,d] of [head,body,...arms,...legs]){
  rect(x+d,y,w,d,1)
  rect(x+d+w,y,w,d,h===12&&w===4?2:1)
  rect(x,y+d,(w+d)*2,h,1)
 }
 // The same white mark leads into the close-up. Only the eyes differ here.
 if(!angry){rect(9,10,2,1,2);rect(13,10,2,1,2)}
 rect(10,13,4,1,2);rect(11,14,2,1,2)
 rect(21,22,2,9,2);rect(23,22,4,2,2);rect(23,25,4,2,2)
 const back=[0x7e,0xff,0xc3,0x98,0x9e,0xc7,0xff,0x7e]
 for(let j=0;j<back.length;j++)for(let i=0;i<8;i++){
  if(back[j]&(128>>i))texels[(21+j)*64+32+i]=2
 }
 return texels
}
const {sin,cos,abs,PI,min,max,floor,ceil}=Math
const S=8,W=24*S,H=36*S,base=H-S,scale=33,tau=2*PI
const tilt=.082,flat=Math.sqrt(1-tilt*tilt)

export function makeAvatar(angry=false){
 const atlas=skin(angry)
 let lid,closed
 // On the approach, sample the same upper and lower edges in face coordinates.
 function eyeInk(u,v){
  if(closed===1)return 0
  const x=abs(u-4),y=4-v
  const [a,b,c,d]=lid
  const f=(x-a[0])/(b[0]-a[0])
  const upper=a[1]+(b[1]-a[1])*f,lower=d[1]+(c[1]-d[1])*f
  return max(0,min(1,.5+S*min(x-a[0],b[0]-x,upper-y,y-lower),S*(upper-lower)))
 }
 const sprite=document.createElement('canvas');sprite.width=W;sprite.height=H
 const layer=sprite.getContext('2d'),image=layer.createImageData(W,H)
 const pixels=new Uint32Array(image.data.buffer),zbuf=new Float32Array(W*H)
 const shades=new Float32Array(W*H)
 // Texture-space quadrilaterals, with the depth interpolated on each plane.
 // Every face gets an equal texel scale as the rig turns around the player.
 function plane(x,y,z,ux,uy,uz,vx,vy,vz,tx,ty,w,h,light,ao){
  const det=ux*vy-uy*vx
  if(abs(det)<.01)return
  const left=max(0,floor(x+min(ux,0)+min(vx,0))),right=min(W,ceil(x+max(ux,0)+max(vx,0)))
  const low=max(0,floor(y+min(uy,0)+min(vy,0))),high=min(H,ceil(y+max(uy,0)+max(vy,0)))
  const du=vy/det,dv=-uy/det,idx=ty*64+tx
  const eyes=angry&&tx===8&&ty===8
  for(let j=low;j<high;j++){
   const dy=j+.5-y
   let u=(left+.5-x)*du-dy*vx/det,v=(left+.5-x)*dv+dy*ux/det,k=j*W+left
   for(let i=left;i<right;i++,u+=du,v+=dv,k++){
    if(u<-.00001||v<-.00001||u>1.00001||v>1.00001)continue
    const depth=z+u*uz+v*vz
    if(depth<zbuf[k])continue
    const u0=u*w,v0=v*h,ix=min(w-1,u0|0),iy=min(h-1,v0|0)
    const p=idx+ix+64*iy,ink=atlas[p]
    if(!ink)continue
    zbuf[k]=depth
    // Keep individual pixels square at a distance. In close-up a texel
    // touching a white mark is integrated across its subpixel footprint,
    // so a slight tilt no longer punches notches in the eyes and mouth.
    let white=ink-1
    if(eyes&&v0<4)white=eyeInk(u0,v0)
    else if(light>.45&&tx===8&&ty===8){
     const x0=u0-ix,y0=v0-iy
     if(x0<.08||x0>.92||y0<.08||y0>.92){
      const U=x0<.5?-1:1,V=y0<.5?-64:64
      const m=max(0,.5-6.25*min(x0,1-x0)),n=max(0,.5-6.25*min(y0,1-y0))
      if(ix+U>=0&&ix+U<8&&iy+V/64>=0&&iy+V/64<8)
       white=(ink*(1-m)+atlas[p+U]*m)*(1-n)+(atlas[p+V]*(1-m)+atlas[p+U+V]*m)*n-1
     }
    }
    const reflected=light*(1-ao*max(0,1-v*4.5))
    const sky=max(0,1-v*5),edge=max(0,1-u*14),ground=max(0,v*3-2)
    const side=max(0,u*10-9)
    const black=15+sky*sky*13+edge*11+ground*3+side*4
    shades[k]=reflected*(black+white*(255-black))
   }
  }
 }
 // The local axes are X right, Y up, Z toward the viewer. Positive yaw
 // points the character's nose to screen right. Pivots sit at joints.
 function block(part,yaw,x,y,z,pivot,roll,pitch,turn,ao){
  const [tx,ty,w,h,d]=part
  const l=cos(yaw),r=sin(yaw),u=cos(yaw+turn),v=sin(yaw+turn)
  const a=sin(roll),b=cos(roll),p=sin(pitch),q=cos(pitch)
  const X=b*u,Y=a,Z=-b*v
  const P=-a*q*u+p*v,Q=b*q,R=a*q*v+p*u
  const I=a*p*u+q*v,J=-b*p,K=q*u-a*p*v
  const ax=X*S,ay=(-Y*flat+Z*tilt)*S,az=Z*flat+Y*tilt
  const bx=P*S,by=(-Q*flat+R*tilt)*S,bz=R*flat+Q*tilt
  const cx=I*S,cy=(-J*flat+K*tilt)*S,cz=K*flat+J*tilt
  const depth=l*z-r*x
  const i=W*.5+(l*x+r*z)*S+bx*pivot
  const j=base-(y*flat-depth*tilt)*S+by*pivot
  const k=depth*flat+y*tilt+bz*pivot
  const fx=cz>0?1:-1,sx=az>0?1:-1,top=bz>0
  // Only the three visible planes are needed. Reversing U on the back
  // keeps the G upright when the camera moves behind him.
  const f=fx*d*.5,g=-fx*w*.5
  plane(i+cx*f+ax*g,j+cy*f+ay*g,k+cz*f+az*g,
   fx*ax*w,fx*ay*w,fx*az*w,-bx*h,-by*h,-bz*h,
   tx+d+(fx>0?0:w+d),ty+d,w,h,.69+.31*abs(cz)-I*fx*.48,ao)
  const m=sx*w*.5,n=sx*d*.5
  plane(i+ax*m+cx*n,j+ay*m+cy*n,k+az*m+cz*n,
   -sx*cx*d,-sx*cy*d,-sx*cz*d,-bx*h,-by*h,-bz*h,
   tx+(sx<0?0:d+w),ty+d,d,h,1.05-.07*abs(az)-X*sx*.87,ao*.55)
  const t=top?0:-h
  plane(i+bx*t-(ax*w+cx*d)*.5,j+by*t-(ay*w+cy*d)*.5,k+bz*t-(az*w+cz*d)*.5,
   ax*w,ay*w,az*w,cx*d,cy*d,cz*d,tx+d+(top?0:w),ty,w,d,top?2.36:.75,0)
 }
 function bake(yaw,t,light,key,reach){
  const sway=sin(t*.73)*.055,lift=sin(1.8*t)*.067
  const drift=.115+.046*sin(t*.71)
  zbuf.fill(-100)
  for(let i=0;i<2;i++){
   const s=i*2-1
   block(legs[i],yaw+.1,s*2.03,12,-s*.095,0,s*.029,s*.018,s*.023,.32)
   block(arms[i],yaw+drift,s*6+sway,22+lift,0,2,s*(.092+.015*sin(t*1.52+s*.94)),
    -.023+s*.069+.038*sin(t*1.03+s)-(i?reach*1.71:0),0,.07)
  }
  block(body,yaw+drift,sway,24+lift,0,0,0,0,0,.54)
  block(head,yaw,sway,24+lift,0,8,.014*sin(t*1.06),-.012+.025*sin(t*.86)-(angry?.095:0),(key?.038:.088)*sin(t*.81)-.044,0)
  // Narrow, cool skylight at the outer edges, with contact shadows where
  // a nearer block overhangs its neighbour. Distant figures recede into ink.
  for(let k=0;k<pixels.length;k++){
   const z=zbuf[k]
   if(z===-100){pixels[k]=0;continue}
   const above=zbuf[k-W],left=zbuf[k-1],right=zbuf[k+1],below=zbuf[k+W]
   const rim=z-above>.85?(above===-100?62:42):z-left>.88?(left===-100?42:25):right===-100?18:0
   const occlusion=above-z>.65?.54:left-z>1.1||right-z>1.1?.76:1
   const tone=shades[k]*occlusion*(z-below>.85?.68:1)
   const bounce=key?1.12:1
   const r=min(255,(tone+rim*bounce)*light)
   const g=min(255,(tone+rim)*light)
   const b=min(255,(tone+min(6,tone*.31)+rim*(key?.65:1.26))*light)
   pixels[k]=0xff000000|(b<<16)|(g<<8)|r
  }
  layer.putImageData(image,0,0)
 }
 let last=NaN,heading=0,amber,glow,lastReach
 return function draw(c,x,y,h,t=0,angle=0,goldenKey=false,reach=0,clock=t){
  if(h<1)return
  const brightness=min(1,max(0,(h/c.canvas.height-.075)*5.3))
  const instant=floor(t*24)/24,headingNow=Math.round((angle%tau)*256)/256
  const blink=angry?blinkAt(clock):0
  if(last!==instant||heading!==headingNow||amber!==goldenKey||glow!==brightness||reach!==lastReach||blink!==closed){
   if(angry&&blink!==closed)lid=eyePlane(1,.4,blink)
   closed=blink
   bake(headingNow,instant,brightness,goldenKey,reach);lastReach=reach
   last=instant;heading=headingNow;amber=goldenKey;glow=brightness
  }
  c.save();c.translate(x,y);c.scale(h/scale,h/scale)
  c.fillStyle='#0b091b60'
  c.beginPath();c.ellipse(0,0,6.65,.91,0,0,tau);c.fill()
  if(goldenKey){
   const r=7.1+sin(t*1.73)*.14
   c.save();c.translate(0,-27)
   c.rotate(t*.061)
   c.lineWidth=.15;c.strokeStyle='#87521e'
   c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   c.strokeStyle='#ffefaf';c.lineWidth=.19;c.beginPath();c.arc(0,0,r-.15,0,tau);c.stroke()
   c.fillStyle='#fff1ab'
   for(let i=0;i<24;i++){
    c.fillRect(-.13,-r-.6,.26,i%6===0?1.6:.6)
    c.rotate(PI/12)
   }
   c.restore()
  }
  c.imageSmoothingEnabled=h<235
  c.drawImage(sprite,-W*.5/S,-base/S,W/S,H/S);c.restore()
 }
}
