// FARLAND_GAME • Light a pair of articulated hands in character cells.
// Each visible cell samples the front of a tapered capsule. The depth
// and projected normal give the code a curved surface around the joints.
const {sin,cos,min,max,round,abs,sqrt,floor}=Math
const clip=x=>max(0,min(1,x))
function ramp(a,b,t){const p=clip((t-a)/(b-a));return p*p*(3-2*p)}
function plate(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 const image=c.createImageData(w,h)
 return {c,canvas,image,px:new Uint32Array(image.data.buffer)}
}
const CW=7,CH=9,nx=144,ny=81,ox=128,oy=21,H=ny*CH
const chars='00110F_1R70AN<YH#XTM%9L+4|>GE?=@:/8'
let stamps
function alphabet(){
 if(stamps)return stamps
 // One tiny mask shared by both hands. The green hand faces downwards.
 const canvas=document.createElement('canvas')
 canvas.width=chars.length*CW;canvas.height=CH
 const p=canvas.getContext('2d',{willReadFrequently:true})
 p.fillStyle='white';p.font='bold 10px monospace';p.textAlign='center';p.textBaseline='alphabetic'
 for(let i=0;i<chars.length;i++)p.fillText(chars[i],i*CW+3.5,8,6)
 const data=p.getImageData(0,0,canvas.width,canvas.height).data
 stamps=new Uint8Array(chars.length*CW*CH)
 for(let i=0;i<chars.length;i++)for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){
   const j=4*(y*canvas.width+i*CW+x)
   stamps[(i*CH+y)*CW+x]=round(7*data[j+3]/255)
 }
 return stamps
}
function ink(green){
 const buf=new Uint32Array(32*16*8),rgba=new Uint8ClampedArray(buf.buffer)
 for(let l=0;l<32;l++)for(let h=0;h<16;h++)for(let a=0;a<8;a++){
   const u=l/31,v=h/15,k=a/7
   const j=((l*16+h)*8+a)*4
   const y=(.16+k*1.09)*u
   rgba[j]=(green?max(0,u-.45)*368*y:214*y)+v*(37+222*k)
   rgba[j+1]=(green?275:248)*y*(1-.46*v)+v*16
   rgba[j+2]=(green?176:268)*y*(1-.39*v)+v*(12+35*k)
   rgba[j+3]=185+70*k
 }
 return buf
}
export function makePalm(tint){
 const mask=alphabet(),palette=ink(tint)
 const sx=ox-38,sy=oy-18,bw=(nx-sx)*CW,bh=38*CH
 const shaft=plate(sx*CW,H),back=plate(bw,bh),fx=ox-18,fy=oy-17,fw=(nx-fx)*CW,fh=(ny-fy-25)*CH
 const front=plate(fw,fh)
 const depth=new Float32Array(nx*ny),light=new Float32Array(nx*ny)
 const face=new Uint8Array(nx*ny),seed=new Uint16Array(nx*ny)
 let z=1493+tint*53|0
 for(let i=0;i<seed.length;i++)seed[i]=(z=(Math.imul(z,1664525)+1013904223)>>>0)>>>16
 function bone(a,b,layer=0){
  const [x,y,z,r]=a,[X,Y,Z,R]=b,dx=X-x,dy=Y-y,dz=Z-z
  const d=1/max(.01,dx*dx+dy*dy),dr=R-r
  const left=max(0,floor(min(x-r,X-R)/CW)+ox),right=min(nx-1,round(max(x+r,X+R)/CW)+ox)
  const top=max(0,floor(min(y-r,Y-R)/CH)+oy),end=min(ny-1,round(max(y+r,Y+R)/CH)+oy)
  for(let j=top;j<=end;j++){
   const v=(j-oy)*CH-y
   for(let i=left;i<=right;i++){
    const u=(i-ox)*CW-x,p=clip((u*dx+v*dy)*d)
    const U=u-dx*p,V=v-dy*p,rad=r+dr*p,inside=rad*rad-U*U-V*V
    if(inside<=0)continue
    const f=sqrt(inside),idx=j*nx+i,h=z+p*dz+f
    if(h<depth[idx])continue
    depth[idx]=h
    const n=(.46*U-.68*V+.57*f)/rad
    light[idx]=.33+max(-.24,n)*.51+.27*(1-f/rad)**3
    face[idx]=layer
   }
  }
 }
 function chain(...nodes){
   for(let i=1;i<nodes.length;i++)bone(nodes[i-1],nodes[i])
 }
 // Taper and stagger the forearm, then add the two wrist tendons.
 depth.fill(-999)
 chain([-975,527,-54,122],[-726,357,-28,113],[-489,201,-14,86],[-329,111,-6,57],[-236,62,1,52])
 chain([-519,147,-5,25],[-359,89,13,16],[-200,31,20,13])
 chain([-515,231,20,33],[-324,120,23,21],[-213,60,31,18])
 const staticZ=depth.slice(),staticL=light.slice()
 const fingers=[
  // knuckle, lengths, radius, splay, gripping angle, joint curls
  [-128,-36,8,74,53,35,17,-.78,-1.08,1.19,.67],
  [-105,-16,3,72,48,33,18,-.38,-.74,.61,.41],
  [-95,13,0,65,41,31,17,-.02,-.40,.26,.23],
  [-102,40,-5,51,36,23,15,.29,.26,-.77,-.32]
 ]
 let visible=false
 function pose(g,p,t){
  depth.set(staticZ);light.set(staticL);face.fill(0)
  const flick=sin(t*8)*2,brace=sin(p*3.14159)
  const hand=[-170,23,0,67]
  chain([-256,70,2,47],[-196,38,-2,61],hand,[-119,6,-6,58])
  for(let i=3;i>=0;i--){
   let [x,y,z,a,b,d,r,spread,hold,curl,tip]=fingers[i]
   const k=ramp(i*.079,.83+i*.055,g+(tint?.095:-.055)*sin(g*3.14159))
   y+=flick*.4+brace*(i-1)*3
   const base=[x,y,z,r*1.14]
   bone([-196+i*4,28+i*8,6,36],base)
   // The knuckles rise as the fingertips bend over the broken edge.
   bone([-202,36+i*5,41,12],[x-13,y+8,z+16,12])
   let q=base,theta=spread+(hold-spread)*k+.044*sin(t*7+i+(tint?1.57:0))*(1-k)-.08*brace
   for(let j=0;j<3;j++){
    const l=j===0?a:j===1?b:d
    const reach=1-k*(i===0?0:.14)*j
    x+=l*reach*cos(theta);y+=l*reach*sin(theta)
    z+=k*(i===0?11:-12)
    const v=[x,y,z,r-j*1.6]
    bone(q,v,i===0&&j>=1&&k>.35?1:0)
    q=v;theta+=.08+k*(j===0?curl:tip)
   }
  }
  const flex=ramp(tint?.07:.15,1,g)
  const joint=[-135+6*flex,98-20*flex,34,25]
  const pad=[-89+13*flex,115-62*flex,44,21]
  const tip=[-58+44*flex,92-93*flex+3*brace,46,16]
  chain([-214,70,17,39],[-166,86-18*flex,28,34],joint)
  bone(joint,pad,1);bone(pad,tip,1)
  bone([-158,36,37,33],[-138,59,39,26])
 }
 function raster(t,low,fixed=false){
  back.px.fill(0);front.px.fill(0)
  const pulse=low?0:cos(t*9)**10,lit=ramp(13.13,13.89,t)*(1+.18*pulse)
  const clock=low?0:t
  const scan=low?-500:(clock*392)%1000-180
  visible=false
  for(let j=fixed?0:sy;j<(fixed?ny:sy+bh/CH);j++)for(let i=fixed?0:sx;i<(fixed?sx:nx);i++){
   const m=j*nx+i,z=depth[m]
   if(z<-500)continue
   const x=(i-ox)*CW,y=(j-oy)*CH,r=seed[m]
   const wave=abs((x*.7-y*.61)+scan)
   const energy=clip(1-((x-17)**2+(y+15)**2)/38300)*lit
   const rim=depth[m-1]<-500||depth[m+1]<-500||depth[m+nx]<-500||depth[m-nx]<-500
   let luminance=light[m]*(.54+.71*((r&255)/255))+.045+max(0,1-wave*.019)*.26
   if(rim)luminance+=.16
   if(face[m])luminance+=.14
   if(!low)luminance*=.944+.106*sin(clock*7.5+r)
   luminance*=.55+.45*clip((x+745)/632)
   const bright=round(31*clip(luminance)),heat=round(15*clip(energy*((face[m]?.09:.14)+.46*((r>>8)/255))))
   const tintOffset=(bright*16+heat)*8
   const symbol=((r+floor(clock*(.44+(r%5)*.49)+j*.17))%chars.length)*CW*CH
   const over=face[m]&&i>=fx&&j>=fy&&j<fy+fh/CH
   if(over)visible=true
   const dst=fixed?shaft.px:over?front.px:back.px,w=fixed?sx*CW:over?fw:bw
   let offset=fixed?j*CH*w+i*CW:over?(j-fy)*CH*w+(i-fx)*CW:(j-sy)*CH*w+(i-sx)*CW,src=symbol+(tint?CW*CH-1:0)
   const direction=tint?-1:1
   for(let q=0;q<CH;q++){
    for(let b=0;b<CW;b++,src+=direction)dst[offset+b]=palette[tintOffset+mask[src]]
    offset+=w
   }
  }
  if(fixed){shaft.c.putImageData(shaft.image,0,0);return}
  back.c.putImageData(back.image,0,0)
  if(visible)front.c.putImageData(front.image,0,0)
 }
 raster(0,true,true)
 return function palm(c,grip,pull,t,low,over=false){
  if(!over){
   pose(grip,pull,low?0:t)
   raster(t,low)
   // The stationary forearm is rasterized once, separate from the moving digits.
   c.drawImage(shaft.canvas,0,oy*CH,sx*CW,H-oy*CH,-ox*CW-CW*.5,-CH*.5,sx*CW,H-oy*CH)
   c.drawImage(back.canvas,(sx-ox)*CW-CW*.5,(sy-oy)*CH-CH*.5)
  }
  if(visible&&over)c.drawImage(front.canvas,(fx-ox)*CW-CW*.5,(fy-oy)*CH-CH*.5)
 }
}
