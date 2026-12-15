// Farland_game, cut from dark blocks. Orthographic rig, with a depth buffer
// local to the figure so the same coat, hair and limbs work at every angle.
const {sin,cos,abs,PI,min,max,floor,ceil}=Math
const W=160,H=224,S=2,scale=106
function tone(col,k,light=0){
 const r=min(255,(col>>16)*k+light)
 const g=min(255,(col>>8&255)*k+light)
 const b=min(255,(col&255)*k+light*1.18)
 return (r<<16)|(g<<8)|b
}
const black=0x07070b,ink=0x10111a,steel=0x252635,shadow=0x06050a
const silk=0xfcf8ef,white=0xe5e6eb,ash=0xb3b3c6
const scarlet=0xae1432,wine=0x64142c,ruby=0xf53643,gold=0xffca76
const tau=2*PI

export function makeAvatar(){
 const sprite=document.createElement('canvas');sprite.width=W;sprite.height=H
 const layer=sprite.getContext('2d'),image=layer.createImageData(W,H)
 const pixels=new Uint32Array(image.data.buffer),zbuf=new Float32Array(W*H)
 const colors=new Uint32Array(W*H)
 // The rig uses Z towards the viewer, Y up and +yaw towards screen right.
 let ax,ay,az,bx,by,bz,cx,cy,cz,ox,oy,oz
 function pose(yaw,x=0,y=0,z=0,roll=0,pitch=0,turn=0){
  const l=cos(yaw),r=sin(yaw),u=cos(yaw+turn),v=sin(yaw+turn)
  const a=sin(roll),b=cos(roll),d=sin(pitch),e=cos(pitch)
  const X=b*u,Y=a,Z=-b*v
  const P=-a*e*u+d*v,Q=b*e,R=a*e*v+d*u
  const I=a*d*u+e*v,J=-b*d,K=e*u-a*d*v
  const tilt=.093,flat=.99566
  ax=X*S;ay=(-Y*flat+Z*tilt)*S;az=Z*flat+Y*tilt
  bx=P*S;by=(-Q*flat+R*tilt)*S;bz=R*flat+Q*tilt
  cx=I*S;cy=(-J*flat+K*tilt)*S;cz=K*flat+J*tilt
  ox=W*.5+(l*x+r*z)*S
  const depth=l*z-r*x
  oy=H-7-(y*flat-depth*tilt)*S
  oz=depth*flat+y*tilt
 }
 // Rasterise only the three faces pointed towards the eye. Each texel
 // stores the actual depth on its plane, including the rotating sleeves.
 function quad(x,y,z,ux,uy,uz,vx,vy,vz,color){
  const det=ux*vy-uy*vx
  if(abs(det)<.01)return
  const left=max(0,floor(x+min(ux,0)+min(vx,0))),right=min(W,ceil(x+max(ux,0)+max(vx,0)))
  const low=max(0,floor(y+min(uy,0)+min(vy,0))),high=min(H,ceil(y+max(uy,0)+max(vy,0)))
  const du=vy/det,dv=-uy/det
  for(let j=low;j<high;j++){
   const dy=j+.5-y
   let u=(left+.5-x)*du-dy*vx/det,v=(left+.5-x)*dv+dy*ux/det,k=j*W+left
   for(let i=left;i<right;i++,u+=du,v+=dv,k++){
    if(u<-.00001||v<-.00001||u>1.00001||v>1.00001)continue
    const depth=z+u*uz+v*vz
    if(depth>=zbuf[k]){zbuf[k]=depth;colors[k]=color}
   }
  }
 }
 // Position is the bottom centre of the prism, dimensions in rig units.
 function block(x,y,z,w,h,d,col){
  x-=w*.5;z-=d*.5
  const i=ox+ax*x+bx*y+cx*z,j=oy+ay*x+by*y+cy*z,k=oz+az*x+bz*y+cz*z
  const f=cz>0?d:0,s=az>0?w:0,t=bz>0?h:0
  quad(i+cx*f,j+cy*f,k+cz*f,ax*w,ay*w,az*w,bx*h,by*h,bz*h,tone(col,.75+.23*abs(cz)+(f?-cx:cx)*.087))
  quad(i+ax*s,j+ay*s,k+az*s,cx*d,cy*d,cz*d,bx*h,by*h,bz*h,tone(col,.55+.19*abs(az)+(s?-ax:ax)*.09))
  if(bz>0)quad(i+bx*t,j+by*t,k+bz*t,ax*w,ay*w,az*w,cx*d,cy*d,cz*d,tone(col,1.19,5))
 }
 function glyph(rows,x,y,z,size,reverse,col){
  for(let row=0;row<rows.length;row++){
   for(let i=0;i<rows[row].length;i++){
    if(rows[row][i]==='1')block(x+(i-(rows[row].length-1)*.5)*size*(reverse?-1:1),y-row*size,z,size+.02,size+.02,.27,col)
   }
  }
 }
 function leg(sign,yaw){
  pose(yaw,sign*6.28,0,-sign*.7,sign*.015,0,sign*.058)
  block(0,4,0,11.1,32,11.3,ink)
  block(0,21,0,11.25,17,11.7,0x141520)
  block(0,20,5.76,10.6,1.1,.58,0x292936)
  block(-sign*1.45,18.7,5.7,6.8,1.5,.39,black)
  block(sign*5.54,7,0,.28,28,1.3,0x2c2c3a)
  block(sign*2,9,5.71,.9,9,.4,0x21222d)
  block(0,5,0,11.55,4,11.8,black)
  // White spats, black piping and three rows of shadowed laces.
  block(0,0,1,11.65,1.2,15.8,0x1b1621)
  block(0,1,1,11.7,1.25,15.85,ash)
  block(0,2,1.2,11.6,2.3,15.55,white)
  block(0,4,.1,11.5,2.1,13.55,silk)
  for(let i=0;i<3;i++)block(0,4.2+i*.57,7.7-i*.66,6,.55,.68,i===2?ash:silk)
  block(sign*5.77,2.25,2.6,.27,1.36,5.55,silk)
 }
 function torso(yaw,sway,lift,key){
  pose(yaw,sway,lift,0)
  block(0,34,0,24.8,34,13.2,0x101018)
  block(0,55,0,25.8,15,13.78,0x181923)
  block(0,68,0,26.75,3,14,0x252532)
  block(0,33,0,25.15,3,13.3,0x1b1b23)
  block(0,69,0,14,5,11,0x131018)
  block(0,70,0,15,2,12,silk)
  // Stitched waist and rear vent.
  block(0,33,-6.7,1.26,23,.56,black)
  block(0,48,-6.76,24,1.48,.47,0x21232c)
  for(const s of [-1,1]){
   block(9*s,37,-6.66,1.2,10,.44,0x252633)
   block(10.5*s,54,-6.86,1.1,15,.54,0x212332)
   block(s*7.3,42,6.78,8.1,2.36,.58,0x07080d)
   block(s*7.3,43.55,7,8.15,.96,.58,0x2e2f39)
   block(s*10.6,35,6.5,.8,6,.5,0x212332)
  }
  // G on back of velvet collar.
  block(0,65,-7.1,14,6.7,.85,black)
  block(0,70.5,-7.54,13.8,.55,.53,wine)
  glyph(['01111','10000','10111','10001','01111'],0,69.5,-7.69,1,true,key?gold:white)
  // White shirt, silk knot, lapels and handkerchief.
  for(let i=0;i<7;i++)block(0,68-i*2.8,7.03,16-i*1.93,3,.6,i<2?white:0xd7d6e1)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)block(s*(4.8-j*.36),69-j*1.05,7.75,5-j,1.42,.81,silk)
   for(let j=0;j<9;j++){
    const center=10.05-j*1.01
    const width=j<2?4.6:j<3?2.1:5.28
    block(center*s,67.25-j*2.76,7.31,width,2.83,.74,s===1?0x272937:0x333440)
    block((center-width*.5+.35)*s,67.25-j*2.76,7.8,.69,2.83,.45,s===1?0x434253:0x555361)
   }
   block(9.1*s,65.32,7.62,5.6,1.3,.5,0x17151d)
  }
  block(0,66.5,8.16,5.07,3.54,1,wine)
  block(0,67.32,8.51,5.24,2.76,.7,scarlet)
  block(-1.48,68.88,8.93,2.32,1,.4,ruby)
  block(0,50.7,7.72,4.84,16.08,1.83,scarlet)
  block(-1.94,52.7,8.54,1.02,12.8,.52,0xd92940)
  block(1.98,52,8.53,.98,13.45,.5,wine)
  block(0,49.68,8.23,3.21,1.14,.6,wine)
  block(0,48.59,8.21,1.54,1.21,.6,wine)
  glyph(['1111','1000','1110','1000','1000'],0,61.64,8.9,.93,false,key?gold:silk)
  block(9.74,58.47,7.24,4.5,1.75,.68,wine)
  block(8.97,59.82,7.33,2.45,1.14,.74,ruby)
  block(11.14,59.43,7.46,1.35,1.03,.68,scarlet)
  block(9.65,57.79,7.52,5.41,1.18,.85,0x34333e)
  for(let i=0;i<2;i++)block(.59,46-i*5.22,7.1,1.24,1.26,.89,key?gold:0x696572)
 }
 function arm(s,yaw,sway,lift,t,key){
  const breath=sin(t*1.52+s*.94)
  pose(yaw,17.52*s+sway,70.74+lift,0,s*(.041+.012*breath),.015+.048*breath)
  block(0,-27.81,0,9.46,26.9,11.1,ink)
  block(0,-11.92,0,9.9,11.92,11.7,0x191924)
  block(0,-2.51,.07,9.58,2.82,11.81,0x232331)
  block(4.82*s,-11,2,1,9,4.24,0x272837)
  block(-3.81*s,-11,5.72,1.26,8,.67,black)
  block(0,-18,0,9.6,3,11.48,0x1d1f2c)
  block(1.4*s,-16,5.79,6.01,1.15,.53,black)
  block(0,-27.43,0,9.85,4.92,11.5,0x171720)
  block(0,-27.41,.03,9.84,.83,11.54,0x373643)
  for(let j=0;j<3;j++)block(s*4.9,-26+j*1.56,-1.3,.38,1,1,0x585666)
  block(0,-29.84,0,9.44,2.47,11.22,white)
  block(3*s,-29.44,5.62,1.7,1.7,.57,key?gold:0x8b4965)
  // Segmented glove profile and a tucked thumb.
  block(0,-36.21,.07,8.84,6.53,10.55,ash)
  block(0,-34.94,1.1,9.07,4.81,8.8,white)
  block(-3.18*s,-35.01,5.43,2.82,4.36,2.47,silk)
  for(let i=0;i<3;i++){
   block(s*3.22,-37.27-i*.32,-3.33+3.02*i,2.69,4.19,2.86,i?white:ash)
   block((i-1)*2.55,-37.52,3.89,2.23,2.34,2.72,i===1?silk:white)
  }
 }
 function head(yaw,sway,lift,t){
  const blink=(t+1.08)%4.81
  pose(yaw,sway,73+lift,-.17,.018*sin(t*1.04),-.017+.021*sin(t*.85),.047*sin(t*.88))
  // The face stays in almost complete shadow under the swept fringe.
  block(0,.36,0,23.83,21.14,20.72,0x0c0a11)
  block(0,0,6.1,20.14,3.7,8.94,black)
  block(0,.72,9.89,13.26,1.13,1.69,0x1d1923)
  for(const s of [-1,1]){
   block(11.9*s,5.8,.26,1.68,5.27,4.48,0x1b131f)
   block(s*9.46,1.74,10.34,2.87,5.26,.49,0x16131c)
   block(s*6.03,7.64,10.39,7.81,4.48,.78,0x17121f)
   block(s*5.21,8.7,10.76,5.7,.83,.28,0x655f73)
   if(blink>.14){
    block(s*5.84,8.88,10.82,6.41,1.67,.39,0x9998a9)
    block(s*5.72,8.85,11.12,2.69,2.02,.39,0x393749)
    block(s*5.72-.39,9.73,11.41,1.42,1.38,.39,0xecefff)
    block(s*8.32,9.77,10.88,1.47,1.35,.42,0xb8bac8)
   }
   block(s*6.2,11.13,10.82,8.4,2.59,.95,shadow)
   block(s*3.58,10.51,10.98,4.83,1.31,.78,black)
   block(s*9.8,13.6,10.44,3.22,4.83,1.46,black)
  }
  block(0,5.63,10.45,2.33,2.01,.85,0x18151e)
  block(0,3.69,10.66,4.41,.66,.68,0x332730)
  block(2.78,4.24,10.68,1.34,.68,.67,0x302632)
  block(-7.69,2.17,10.69,1.1,1.09,.4,0x2c2630)
  // Dark tapered sides, a sculpted quiff and pixel-length highlights.
  block(0,13.7,-1.5,25.17,9.38,21.7,black)
  block(0,4.11,-8.21,24.4,12.67,6.54,black)
  for(let j=0;j<6;j++){
   const top=18.23+j*.69
   for(const s of [-1,1]){
    const w=1.51+.4*cos(j*1.33),z=7.39-j*3.6
    block(s*11.96,11.52+j*.38,z,w,top-11-j*.3,4.26,j%2?0x171820:0x11111b)
    block(s*12.31,13+j*.37,z,.71,.85,3.91,0x292638)
    block(s*12.32,16.2+j*.38,z,1.08,.81,3.82,0x262838)
   }
   block(-10+j*4.04,8.33+(j%3)*.64,-11.2,3.81,11.67,1.14,j%2?ink:0x191823)
  }
  for(let i=0;i<8;i++){
   const h=[21,23,25,26,27,26,24,22][i],x=i*3.15-11.1
   block(x,16.9,0,3.86,h-16.4,19.66,0x0e0e18)
   block(x+.88,h-1.1,-1.94,3.96,2.34,18.98,0x151522)
   block(x,15.34-(i===1?2.2:0),9.92,3.37,5.63,3.36,0x11111a)
   block(x-.26,18.82,10.26,3.83,h-17.92,3.12,i%2?0x21202b:0x161620)
   block(x+.94,h-.93,9.14,3.58,2.41,4.12,0x21212d)
   block(x+1.1,h-2.87,12.04,1.36,.91,.6,0x343447)
   block(x+1.61,h+.69,6.45,3.46,1.48,5.96,i%2?0x252432:0x181923)
   block(x+.63,h-1.93,11.97,1.54,.83,.68,0x4f4d61)
   if(i%3!==2)block(x+1.36,h-1.19,11.52,1.73,.74,.88,0x302f41)
   if(i%3===1)block(x+.86,h-.3,-6.44,1.45,1.74,8.16,0x282831)
  }
  block(-7.49,13.04,11.74,3.5,5.97,1.29,black)
  block(-5.52,15.23,11.77,3.47,3.92,1.48,0x15151f)
 }
 function bake(yaw,t,light,key){
  const sway=sin(t*.73)*.37,lift=sin(1.8*t)*.33
  zbuf.fill(-100)
  for(const s of [-1,1])leg(s,yaw)
  torso(yaw,sway,lift,key)
  for(const s of [-1,1])arm(s,yaw,sway,lift,t,key)
  head(yaw,sway,lift,t)
  // Silhouette at a distance. Close to the camera, rim light traces the
  // ridges in the hair, lapels and gloves while the back stays in shadow.
  for(let k=0;k<pixels.length;k++){
   const z=zbuf[k]
   if(z===-100){pixels[k]=0;continue}
   const col=colors[k]
   const edge=z-zbuf[k-W]>2.3||z-zbuf[k-1]>3.9
   const inner=z-zbuf[k+W]>2.3||z-zbuf[k+1]>3.9
   const rim=edge?(zbuf[k-W]===-100?33:16):0
   const p=tone(col,(inner?.65:1)*light,rim*light)
   pixels[k]=0xff000000|p>>16|(p&0xff00)|((p&255)<<16)
  }
  layer.putImageData(image,0,0)
 }
 let last=NaN,heading=0,amber,glow
 return function draw(c,x,y,h,t=0,angle=0,goldenKey=false){
  if(h<1)return
  const brightness=min(1,max(0,(h/c.canvas.height-.087)*4.86))
  const instant=roundTime(t),headingNow=Math.round((angle%tau)*190)/190
  if(last!==instant||heading!==headingNow||amber!==goldenKey||glow!==brightness){
   bake(headingNow,instant,brightness,goldenKey)
   last=instant;heading=headingNow;amber=goldenKey;glow=brightness
  }
  c.save();c.translate(x,y);c.scale(h/scale,h/scale)
  c.globalAlpha=.36;c.fillStyle='#0b091b'
  c.beginPath();c.ellipse(0,0,21,2.9,0,0,tau);c.fill()
  c.globalAlpha=1
  if(goldenKey){
   const r=23.4+sin(t*1.73)*.46
   c.save();c.translate(0,-86)
   c.rotate(t*.061)
   c.lineWidth=.48;c.strokeStyle='#87521e'
   c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
   c.strokeStyle='#ffefaf';c.lineWidth=.59;c.beginPath();c.arc(0,0,r-.48,0,tau);c.stroke()
   c.fillStyle='#fff1ab'
   for(let i=0;i<24;i++){
    c.fillRect(-.41,-r-2,.82,i%6===0?5:1.9)
    c.rotate(PI/12)
   }
   c.restore()
  }
  c.imageSmoothingEnabled=false
  c.drawImage(sprite,-W*.5/S,-(H-7)/S,W/S,H/S);c.restore()
 }
}
function roundTime(t){return floor(t*20)/20}
