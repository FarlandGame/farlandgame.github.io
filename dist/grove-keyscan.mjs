// The violet key as a set of surfaces, sampled in object space. Coordinates
// follow the in-game artefact, including its four rounded corners and two wards.
const {PI,cos,sin,abs,min,max,hypot,sqrt}=Math,TAU=2*PI
const unit=t=>max(0,min(1,t))
function ease(lo,hi,t){let k=unit((t-lo)/(hi-lo));return k*k*(3-2*k)}
function canvas(n){
 const el=document.createElement('canvas');el.width=el.height=n
 return el.getContext('2d')
}
function drawPlate(c,img,r){
 c.drawImage(img,-r,-r,2*r,2*r)
}
function ring(c,r,color,width=1,from=0,to=TAU){
 c.beginPath();c.arc(0,0,r,from,to);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function beam(c,x,y,r,h,ink){
 c.save();c.translate(x,y);c.scale(r,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,ink);g.addColorStop(.26,ink.slice(0,7)+'68')
 g.addColorStop(1,ink.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function polygon(c,coords,col){
 c.beginPath()
 for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.closePath();c.fillStyle=col;c.fill()
}
function bevel(c,radius,inks){
 const g=c.createLinearGradient(-radius,-.22*radius,radius,.49*radius)
 inks.forEach((k,i)=>g.addColorStop(i/(inks.length-1),k))
 return g
}
// Independent cursors orbit across the fixed bearings. The machining, engraved
// scales and subtle specular chamfers are rasterised only once.
function bearing(n,outer){
 const c=canvas(n)
 c.translate(n/2,n/2);c.scale(n/1000,n/1000)
 const metal=bevel(c,410,['#9065c0','#282443','#734eab','#332553','#6b6eab','#17122c','#765ac7'])
 const shine=bevel(c,410,['#5b48a0','#efd9ff','#9c74da','#47306d','#82adcf','#7044a0','#d4a6ff'])
 if(outer){
  ring(c,465,'#352452',1.4)
  ring(c,442,'#25183d',1)
  ring(c,410,'#100b1e',45)
  ring(c,429,metal,2.6)
  ring(c,396,metal,1.5)
  for(let i=0;i<12;i++){
   const a=i*TAU/12,b=a+TAU/12
   ring(c,443,metal,3,a+.041,b-.041)
   ring(c,448,shine,1.8,a+.048,a+.129)
   ring(c,417,metal,5,a+.024,b-.024)
   ring(c,420,shine,1.5,a+.024,b-.024)
   ring(c,399,'#412965',3,a+.032,a+.19)
  }
  for(let i=0;i<240;i++){
   const major=i%20===0,mid=i%5===0
   c.fillStyle=major?'#f5eaff':mid?'#a595d3':'#594479'
   c.fillRect(-.9,major?447:453,major?2.8:1.8,major?28:mid?12:6)
   if(!major){
    c.fillStyle=i%3?'#62517b':'#967acb'
    c.fillRect(-1,405,4,5)
   }else{
    polygon(c,[0,398,7,410,0,424,-7,410],'#c5a1fd')
    polygon(c,[0,402,4,410,0,419,-4,410],'#322044')
    c.fillStyle='#dffaff';c.fillRect(-1.6,408,3.2,4)
   }
   c.rotate(TAU/240)
  }
 }else{
  ring(c,365,'#120b22',43)
  ring(c,342,metal,2)
  ring(c,332,'#302451',1.5)
  ring(c,284,'#392953',1.5)
  ring(c,277,'#271841',1)
  for(let i=0;i<8;i++){
   const a=TAU*i/8,b=a+TAU/8
   ring(c,368,metal,23,a+.024,b-.024)
   ring(c,368,'#181129',20,a+.023,b-.023)
   ring(c,369,shine,1.5,a+.24,b-.055)
   ring(c,364,'#7041ad',4,a+.24,b-.055)
   ring(c,387,shine,2.5,a+.029,b-.029)
   ring(c,351,'#7041ad',3,a+.13,b-.13)
   ring(c,313,metal,1.7,a+.05,a+.412)
  }
  for(let i=0;i<144;i++){
   const k=i%18
   if(k===0){
    polygon(c,[-14,346,-6,316,0,308,6,316,14,346],'#51357e')
    polygon(c,[-10,344,-5,318,0,311,0,344],'#855abb')
    polygon(c,[-7,344,0,319,7,344],'#151126')
    c.fillStyle='#c7a2fa';c.fillRect(-1.5,342,3,34)
   }else{
    if(k<=4){
     c.fillStyle='#7753b6';c.fillRect(-3,363,5,10)
     c.fillStyle='#b9aff1';c.fillRect(-3,364,4,2)
    }
    c.fillStyle=k%3===0?'#8054a5':'#3b295b'
    c.fillRect(-1,286,k%3===0?2.8:1.7,k%3===0?19:10)
   }
   c.rotate(TAU/144)
  }
 }
 return c.canvas
}

function specimen(thin){
 const points=[],outlines=[]
 let salt=9645
 const rnd=()=>((salt=(Math.imul(salt,1664525)+1013904223)>>>0)/4294967296)
 function point(x,y,z,nx,ny,nz,edge=0){
  const g=1/hypot(nx,ny,nz)
  points.push(x,y,z,nx*g,ny*g,nz*g,edge,.71+rnd()*.47)
 }
 function stroke(line,k=0){outlines.push({line,k})}
 // Round the four corners, then join their tangents with flats.
 const bow=[]
 const arc=thin?8:13,flat=thin?11:19
 for(let i=0;i<4;i++){
  const a=i*PI/2
  for(let k=0;k<arc;k++){
   const u=a+((k/arc)-.5)*PI/2
   bow.push([.72*cos(a)+.37*cos(u),.72*sin(a)+.37*sin(u)])
  }
  for(let k=0;k<flat;k++){
   const b=k/flat,u=a+PI/4
   bow.push([.72*((1-b)*cos(a)-b*sin(a))+.37*cos(u),.72*((1-b)*sin(a)+b*cos(a))+.37*sin(u)])
  }
 }
 function loop(s,z,edge){
  stroke(bow.map(([x,y])=>[x*s,y*s-136,z]),edge)
 }
 for(const f of [-1,1]){
  for(const [s,z] of [[83,12],[76,18],[54,18],[47,12]])loop(s,z,f)
  for(const [x,y] of bow){
   for(let s=47;s<=83;s+=thin?4.5:3){
    const m=s<54?-1:s>76?1:0
    point(s*x,s*y-136,f*(18-max(54-s,s-76,0)),m*x,m*y,f,m?.38:s===65?.22:.04)
   }
  }
 }
 for(const [s,h] of [[47,-1],[83,1]])for(const [x,y] of bow){
  for(let z=-9;z<=9;z+=thin?6:3)point(s*x,s*y-136,z,h*x,h*y,0,.1)
 }
 // Axially symmetric shaft and raised collars.
 const slices=[[-76,-58,17],[-58,-43,25],[-43,-34,20],[-34,97,17],[97,108,22],[108,212,17],[212,217,14]]
 for(const [a,b,r] of slices){
  const count=thin?23:36
  for(let j=0;j<count;j++){
   const x=cos(j*TAU/count),z=sin(j*TAU/count)
   for(let y=a;y<b;y+=thin?4:3)point(r*x,y,r*z,x,0,z,j%5===0?.24:.02)
  }
  for(const y of [a,b])stroke(Array.from({length:22},(_,i)=>[cos(TAU*i/22)*r,y,sin(TAU*i/22)*r]))
 }
 const bit=[[13,119],[84,119],[84,145],[52,145],[52,165],[72,165],[72,191],[46,191],[46,203],[13,203]]
 for(const z of [-11,11]){
  stroke(bit.map(([x,y])=>[x,y,z]),Math.sign(z))
  for(let y=119;y<=203;y+=thin?4:3){
   const width=y<=145?84:y<165?52:y<=191?72:46
   for(let x=14;x<=width;x+=thin?4:3)point(x,y,z,0,0,z,x>width-4?.38:.06)
  }
 }
 for(let i=1;i<bit.length;i++){
  const [x,y]=bit[i],[ax,ay]=bit[i-1],dx=x-ax,dy=y-ay
  const l=hypot(dx,dy)
  stroke([[x,y,11],[x,y,-11]])
  for(let v=0;v<l;v+=3)for(let z=-11;z<=11;z+=4)point(ax+dx*v/l,ay+dy*v/l,z,dy,-dx,0,.22)
 }
 return {points:Float32Array.from(points),outlines}
}
// The raster is deliberately independent of display DPI. A small buffer for
// the light spill avoids a full screen blur and does not read the main canvas.
function field(n,thin){
 const {points:v,outlines}=specimen(thin),layer=canvas(n),spill=canvas(48)
 const glow=new Float32Array(48*48),bloom=spill.createImageData(48,48)
 const frame=layer.createImageData(n,n),rgba=frame.data
 const lamp=new Uint8ClampedArray(256*4)
 for(let k=0;k<256;k++){
  lamp[4*k]=.95*k+max(0,k-169)*1.3
  lamp[4*k+1]=.38*k+max(0,k-110)*1.26
  lamp[4*k+2]=96+1.36*k
  lamp[4*k+3]=k*2.7
 }
 function light(i,l){
  l=min(255,l)
  if(l<7||rgba[i]>=lamp[4*l])return
  const j=l*4
  rgba[i]=lamp[j];rgba[i+1]=lamp[j+1];rgba[i+2]=lamp[j+2];rgba[i+3]=lamp[j+3]
 }
 return function(c,a,b,g,scale,scan,flare){
  const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cg=cos(g),sg=sin(g)
  const xx=cg*ca-sg*sb*sa,xy=-sg*cb,xz=cg*sa+sg*sb*ca
  const yx=sg*ca+cg*sb*sa,yy=cg*cb,yz=sg*sa-cg*sb*ca
  const zx=-cb*sa,zy=sb,zz=cb*ca
  rgba.fill(0);glow.fill(0)
  const res=n*.001,base=n*.5
  for(let i=0;i<v.length;i+=8){
   const x=v[i],y=v[i+1],z=v[i+2]
   const d=scale/(1-(x*zx+y*zy+z*zz)/1050)
   const px=d*(xx*x+xy*y+xz*z),py=d*(yx*x+yy*y+yz*z)
   const nx=xx*v[i+3]+xy*v[i+4]+xz*v[i+5]
   const ny=yx*v[i+3]+yy*v[i+4]+yz*v[i+5]
   const nz=zx*v[i+3]+zy*v[i+4]+zz*v[i+5]
   const flash=max(0,1-abs(py-scan)*.014)
   const sheen=max(0,1-abs(nx*.8+ny*.47+.3*nz)*2.25)
   const l=min(255,(46+v[i+6]*224+max(0,nz)*55+sheen*114+flash*190+flare*100)*v[i+7]*(nz<-.1?.28:1)*(d/scale))
   const u=base+px*res,vv=base+py*res,m=u|0,h=vv|0
   if(m<1||h<1||m>=n-2||h>=n-2)continue
   glow[((py+500)*.048|0)*48+((px+500)*.048|0)]+=l
   const k=(m+h*n)*4,fx=u-m,fy=vv-h
   light(k,l*(1.06-.52*(fx+fy))|0)
   light(k+4,l*(.54+.52*(fx-fy))|0)
   light(k+n*4,l*(.54+.52*(fy-fx))|0)
   light(k+n*4+4,l*(.02+.52*(fx+fy))|0)
  }
  layer.putImageData(frame,0,0)
  layer.save();layer.translate(base,base);layer.scale(res,res)
  layer.lineJoin='round'
  for(let mode=-1;mode<=1;mode++){
   layer.beginPath()
   for(const {line,k} of outlines){
    if(Math.sign(k*zz)!==mode)continue
    for(let j=0;j<line.length;j++){
     const [x,y,z]=line[j],d=scale/(1-(x*zx+y*zy+z*zz)/1050)
     const u=d*(xx*x+xy*y+xz*z),w=d*(yx*x+yy*y+yz*z)
     if(j)layer.lineTo(u,w)
     else layer.moveTo(u,w)
    }
    if(line.length>2)layer.closePath()
   }
   layer.strokeStyle=mode<0?'#7548a073':mode===0?'#d492ffb0':'#f2dfff'
   layer.lineWidth=mode>0?2.3:1.55;layer.stroke()
  }
  layer.restore()
  // Accumulate irradiance in a second, much coarser grid. Averaging the
  // neighbours keeps it steady even when a fine scan line crosses a texel.
  for(let i=49;i<glow.length-49;i++){
   const q=(glow[i]*2+glow[i-1]+glow[i+1]+glow[i-48]+glow[i+48])*(thin?.028:.016)
   const k=i*4
   bloom.data[k]=124+q*.29;bloom.data[k+1]=50+q*.15;bloom.data[k+2]=255;bloom.data[k+3]=q
  }
  spill.putImageData(bloom,0,0)
  c.save();c.globalCompositeOperation='lighter'
  const alpha=c.globalAlpha
  c.globalAlpha*=.40;drawPlate(c,spill.canvas,500)
  c.globalAlpha=alpha
  drawPlate(c,layer.canvas,500)
  c.restore()
 }
}
function socket(c,open,twist){
 c.save();c.rotate(twist)
 ring(c,221,'#0b0514d9',84)
 ring(c,258,'#4b2e715e',2)
 ring(c,175,'#70469d8b',1.7)
 c.save();c.beginPath();c.arc(0,0,252,0,TAU);c.clip()
 for(let i=0;i<8;i++){
  c.save();c.translate(0,open*115)
  polygon(c,[-91,115,-9,68,120,177,92,280,-115,275],'#130922')
  polygon(c,[-97,115,-9,68,120,177,-9,73],'#7a50b589')
  polygon(c,[-79,120,-13,84,79,163,-10,92],'#473460a6')
  c.restore();c.rotate(PI/4)
 }
 c.restore();ring(c,78+open*107,'#8150ba66',3)
 c.restore()
}
export function makeKeyScan(modest=false,reduced=false){
 const n=modest?320:452
 const outer=bearing(n,true),render=field(n,modest)
 const etching=outer.getContext('2d')
 etching.resetTransform()
 etching.drawImage(bearing(n,false),0,0)
 return function(c,cx,cy,size,t,p){
  if(size<=0||c.globalAlpha<=0)return
  const engage=ease(.66,.776,p),turn=ease(.755,.862,p),open=ease(.844,.987,p)
  const flash=ease(.79,.852,p)*(1-ease(.86,.976,p))
  const step=reduced?.47:p,run=reduced?0:t
  const dolly=.987-.05*cos(step*PI*.95)-.11*engage+.055*open
  const scan=-455+910*ease(.012,.73,p)
  const keyTurn=reduced?0:turn
  const roll=-.71-.12*cos(step*PI*2)+.57*engage+keyTurn*1.11
  const yaw=.38+TAU*ease(-.06,.528,step)-.61*ease(.42,.72,step)+keyTurn*.72
  const tilt=-.19+.26*sin(step*PI*2)-.14*engage
  const alpha=c.globalAlpha
  c.save();c.translate(cx,cy);c.scale(size*.001,size*.001)
  c.save();c.scale(.97,.97)
  socket(c,open,.12*run+keyTurn*.39)
  drawPlate(c,outer,500)

  c.globalCompositeOperation='lighter'
  for(let i=0;i<4;i++){
   const a=i*PI/2+.16+run*.073-keyTurn*.34,b=i*PI/2-.32*run+keyTurn*1.5
   ring(c,333,'#945fea',2,b+.13,b+.31)
   ring(c,333,'#bdade9',4,b+.13,b+.18)
   ring(c,328,'#644092',1.6,b+.18,b+.84)
   ring(c,434,'#945aea',2.7,a,a+min(1.27,1.8*p))
   ring(c,434,'#cfeaff',3.6,a+min(1.27,1.8*p),a+.04+min(1.27,1.8*p))
   c.save();c.rotate(a+min(1.27,1.8*p))
   beam(c,434,0,29,53,'#a056ffb3');c.restore()
  }
  if(p<.73){
   const w=sqrt(max(0,402*402-scan*scan))
   if(w>4){
    c.globalAlpha=alpha*ease(0,134,w)
    beam(c,0,scan,w,28,'#7121ed52')
    c.fillStyle='#c2beff9c';c.fillRect(-w,scan-.7,2*w,1.4)
    for(const x of [-w,w]){
     beam(c,x,scan,44,26,'#983aff')
     c.fillStyle='#dfedff';c.fillRect(x-7,scan-2,14,4)
    }
   }
  }
  c.restore()
  render(c,yaw,tilt,roll,dolly*1.71,scan,flash)
  if(flash>0){
   c.globalCompositeOperation='lighter'
   c.globalAlpha=alpha*flash*(reduced?.28:1)
   ring(c,374,'#bd8dfa',3.4)
   beam(c,0,0,435,279,'#7c29dc70')
   beam(c,0,0,554,10,'#c3a0ff')
   beam(c,0,0,85,107,'#c6bcff')
  }
  c.restore()
 }
}
