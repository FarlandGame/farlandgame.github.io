// Below the broken well. World units are multiples of the shaft radius.
// A pinhole camera intersects the round wall and the capstones of the lip.
// The masonry is unwrapped once; roots, chains, gravel and the falling rock
// use the same camera in world space rather than a zoom of the background.
const {PI,sin,cos,sqrt,hypot,atan2,min,max,abs,round,floor}=Math
const TAU=2*PI,U=2048,V=1024,S=U/TAU
const mix=(a,b,t)=>a+(b-a)*t
function ease(a,b,t){const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
function seed(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
function layer(w,h,read=false){
 const a=document.createElement('canvas');a.width=w;a.height=h
 return a.getContext('2d',{willReadFrequently:read})
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,q){c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1])}
function poly(c,col,...q){path(c,q);c.fillStyle=col;c.fill()}
function line(c,col,w,...q){path(c,q);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 fill(c,g,x-r,y-r,2*r,2*r)
}
function ramp(c,x,y,w,h,...cols){
 const g=c.createLinearGradient(x,y,x+w,y+h)
 cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function texture(){
 const c=layer(U,V,true),f=layer(U,192,true),r=seed(297),pick=a=>a[floor(r()*a.length)]
 const blocks=['#373452','#50496b','#3d3a59','#49466b','#5b5975','#383954','#302745','#423959']
 function ashlar(g,x,y,w,h){
  const d=3+r()*5
  const q=[x+3+r()*8,y+1,x+w-6-r()*4,y+1+r()*2,x+w-2,y+6+r()*6,x+w-3,y+h-d,
    x+w-5-r()*12,y+h-2,x+5+r()*8,y+h-2,x+1,y+h-4-r()*8,x+1,y+d]
  poly(g,pick(blocks),...q)
  poly(g,'#10112578',...q.slice(4,14),x+5,y+h-12,x+w*.64,y+h-7-r()*7,x+w-8,y+h-13)
  poly(g,'#bee0ff27',...q.slice(0,6),x+w*.61,y+6,x+19,y+d,...q.slice(14))
  line(g,'#0f1022a6',2,...q.slice(4,14))
  line(g,'#d5baf780',1.4,...q.slice(14),...q.slice(0,4))
  if(r()<.34){
   let u=x+w*(.15+r()*.66),v=y+2
   for(let i=0;i<7&&v<y+h-7;i++){
    const a=u+(r()-.53)*17,b=v+r()*7
    line(g,'#1b122999',1.25,u,v,a,b);line(g,'#ffffff38',.8,u+1,v,a+1,b);u=a;v=b
   }
  }
  for(let i=0;i<17;i++){
   const u=x+4+r()*(w-11),v=y+3+r()*(h-7)
   fill(g,r()<.5?'#10092041':'#f7deff22',u,v,r()*9+1,r()*3+.5)
  }
 }
 function frieze(y,h){
  fill(c,'#111227',0,y,U,h)
  for(let i=0;i<32;i++)ashlar(c,i*64,y+3,64,h-6)
  for(const v of [y+2,y+h-6]){
   fill(c,'#0e0d21',0,v,U,5);fill(c,'#8984a4',0,v,U,2)
   fill(c,'#ba916d',0,v+6,U,1)
  }
  const k=y+h*.5
  for(let x=0;x<U;x+=64){
   line(c,'#211c2e',7,x,k+11,x+16,k-8,x+32,k+11,x+48,k-8,x+64,k+11)
   line(c,'#b79d7b',2,x,k+9,x+16,k-10,x+32,k+9,x+48,k-10,x+64,k+9)
   poly(c,x%192?'#534455':'#fac687',x+28,k-4,x+32,k-9,x+36,k-4,x+32,k)
  }
  fill(c,ramp(c,0,y+h,0,34,'#060515db','#0a091900'),0,y+h,U,34)
 }
 fill(c,'#131128',0,0,U,V)
 fill(f,'#0b0919',0,0,U,192)
 for(let y=0;y<V;){
  const h=y===0?76:min(43+r()*28,V-y)
  let x=y===0?0:-r()*124
  while(x<U){
   const w=y?78+r()*90:U/20
   ashlar(c,x,y,w,h);if(!y)ashlar(f,x,0,w,160)
   x+=w
  }
  y+=h
 }
 // Blind arcades, broken pilasters and a bronze frieze.
 for(let x=0;x<U;x+=256){
  const y=364
  c.save();c.translate(x,y)
  c.beginPath();c.moveTo(34,316);c.lineTo(34,0);c.arc(128,0,94,PI,TAU);c.lineTo(222,316)
  c.fillStyle=ramp(c,28,-45,8,312,'#060719','#0c091cda','#231643a4');c.fill()
  for(let j=0;j<13;j++){
   const a=PI+j*PI/13+.009,b=a+PI/13-.019,d=j===6?124:111+r()*5
   if(r()<.044&&j!==6)continue
   const m=j===6?83:94
   poly(c,pick(blocks),128+cos(a)*m,sin(a)*m,128+cos(b)*m,sin(b)*m,128+cos(b)*d,sin(b)*d,128+cos(a)*d,sin(a)*d)
   line(c,'#cdc3ff90',1.8,128+cos(b)*d,sin(b)*d,128+cos(a)*d,sin(a)*d,128+cos(a)*m,sin(a)*m)
  }
  for(const u of [11,220]){
   fill(c,ramp(c,u,0,27,0,'#7e7ba8','#403d63','#574864','#2a2036','#100f20'),u,0,27,311)
   for(let v=15;v<310;v+=42)fill(c,'#0907169a',u,v,28,2)
   for(let v=0;v<3;v++)ashlar(c,u-4-v*2,-14+v*10,36+v*4,16)
  }
  if(x%768===0){
   c.font='13px monospace'
   for(let j=0;j<11;j++){
    c.fillStyle=j===3?'#e7d1fc':'#a678ca7f';c.fillText((j%3===1)?'1':'0',124,j*17-20)
   }
  }
  c.restore()
 }
 frieze(153,54);frieze(656,48)
 for(let i=0;i<600;i++){
  const x=r()*U,y=r()*V,w=r()*12,h=r()*235
  poly(c,'#0504182a',x,y,x+w,y,x+r()*w,y+h)
 }
 // Moss and tiny chips break up the stones at the lip.
 for(let i=0;i<4300;i++){
  const x=r()*U,y=r()*192,d=r()*4
  if(y<95+58*sin(x*.034)+25*sin(x*.12)&&r()<.8)continue
  fill(f,pick(['#0f0b1b','#332945','#1b1428','#302242','#5d597e']),x,y,d+1,d*.7)
  if(i%8===0)line(f,'#76659477',1,x,y,x+7*r(),y+3*r())
 }
 f.font='10px monospace'
 for(let i=0;i<445;i++){
  const x=U*r(),y=r()*138
  f.fillStyle=i%3?'#ceacff66':'#05051670';f.fillText('01:..'[i%5],x,y)
 }
 for(let i=0;i<560;i++){
  const x=r()*U,y=V*r()
  c.fillStyle=i%7?'#130a256f':'#cfccff74';c.fillText('01:.'[i%4],x,y)
 }
 fill(f,ramp(f,0,0,0,168,'#d1c2ff6a','#3422354f','#060414f5'),0,0,U,192)
 // Small-scale stone noise and static pools of reflected torchlight.
 function grain(g){
  const data=g.getImageData(0,0,U,g.canvas.height).data
  let state=64623
  for(let n=0;n<data.length;n+=4){
   state=(Math.imul(state,1664525)+1013904223)|0
   const s=state>>29
   data[n]+=s;data[n+1]+=s;data[n+2]+=s
  }
  return data
 }
 for(const u of [308,728,1676]){
  glow(c,u,175,190,'#ff653939')
  glow(c,u,171,97,'#ff8a4745')
 }
 const mips=[grain(c)]
 for(let i=1;i<5;i++){
  const w=U>>i,h=V>>i,map=mips[i-1],scaled=new Uint8Array(w*h*4)
  let n=0
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const l=8*(2*y*w+x),r=l+w*8
   for(let k=0;k<3;k++)scaled[n++]=(map[l+k]+map[l+k+4]+map[r+k]+map[r+k+4])>>2
   n++
  }
  mips.push(scaled)
 }
 mips.push(grain(f));return mips
}
function camera(w,h,t,p){
 const s=min(w,h),peek=ease(0,1.12,t),drop=ease(.02,.32,p),spin=ease(.05,.96,p)
 const a=mix(.24,.105,peek)*(1-drop)+.041*sin(12*p)*drop
 const roll=-.042*(1-peek)+spin*(.88+.19*sin(8*p))
 const z=-.5-.105*sin(PI*ease(0,.22,p))+13*p*p
 return {x:.045*(1-peek)+.092*sin(p*15)*drop,
  y:mix(mix(.969,.789,peek),.088*cos(12*p),drop),z,
  ox:w*.5,oy:h*mix(.38,.5,drop),f:max(.56*h,.775*s)*(1-.18*ease(.15,.86,p)),
  sa:sin(a),ca:cos(a),sr:sin(roll),cr:cos(roll)}
}
function project(m,x,y,z){
 x-=m.x;y-=m.y;z-=m.z
 const d=m.ca*z-m.sa*y,ky=m.ca*y+m.sa*z
 if(d<=.015)return null
 const k=m.f/d
 return [m.ox+k*(m.cr*x+m.sr*ky),m.oy+k*(m.cr*ky-m.sr*x),k]
}
function raster(frame,cam,tex,p){
 const {width:w,height:h,data:pixels}=frame
 const {x,y,z,ox,oy,f,sa,ca,sr,cr}=cam
 const cone=1-x*x-y*y,deep=ease(.24,.9,p),moon=1-ease(.03,.31,p)
 const s=1/f,drx=cr*s,dry=sr*s*ca,drz=sr*s*sa
 let i=0
 for(let j=0;j<h;j++){
  const a=(j-oy)*s,b=cr*a-ox*sr*s
  let rx=-ox*cr*s-sr*a,ry=b*ca-sa,rz=b*sa+ca
  for(let k=0;k<w;k++,i+=4,rx+=drx,ry+=dry,rz+=drz){
   const u=rx*rx+ry*ry+1e-10,v=rx*x+ry*y
   const d=(sqrt(v*v+u*cone)-v)/u
   const wx=x+rx*d,wy=y+ry*d,depth=rz*d,zHit=z+depth
   // Distance to a ray through the wall. Sample progressively coarser
   // stonework where grazing angles project many texels onto a pixel.
   let red=0,green=0,blue=0
   if(depth<13){
    const cap=zHit<0,theta=cap?atan2(y-ry*z/rz,x-rx*z/rz):atan2(wy,wx)
    const col=(U/2+S*theta)&2047
    const level=cap?5:depth<1.7?0:depth<2.5?1:depth<4.2?2:depth<6?3:4
    const map=tex[level]
    let idx,illumination
    if(cap){
     const a=x-rx*z/rz,b=y-ry*z/rz
     const radial=max(0,min(191,(sqrt(a*a+b*b)-1)*S))
     idx=((radial|0)*U+col)*4;illumination=.91-radial*.003
    }else{
     idx=(((zHit*S&1023)>>level)*(U>>level)+(col>>level))*4
     illumination=(.51+.32*wx-.16*wy+1.19*moon/(1+zHit*zHit*.68)+.49*deep)/(1+.24*depth*depth)
     if(depth>6)illumination*=(13-depth)/7
    }
    red=map[idx]*illumination*(cap?1.16:1);green=map[idx+1]*illumination;blue=map[idx+2]*illumination*(cap ? .94:1)
   }
   const r=1/(1+u*440),mist=depth/(depth+4)
   const shaft=r*(.5+2.7*deep)+mist*mist*.35
   pixels[i]=4+red*.92+shaft*23
   pixels[i+1]=3+green*.91+shaft*34
   pixels[i+2]=12+blue*1.04+shaft*59
   pixels[i+3]=255
  }
 }
}
// Cords of exposed roots clinging to the stonework. Coordinates follow
// the cylinder so the lip, tendrils and lanterns all rush past separately.
function roots(){
 const r=seed(829),branches=[]
 function branch(a,radius,z,len,turn,width,n){
  const b=[],steps=n?18:7,rise=z<0?max(0,radius-.96):0
  for(let i=0;i<=steps;i++){
   const v=i/steps,s=sin(PI*v)
   if(i)a+=turn/steps+(.5-r())*.055
   const rho=radius-rise*ease(0,.27,v)-s*(.06+.02*r())-.11*v
   const h=z+len*max(0,v-(rise ? .18:0))*(1+r()*.025)
   b.push([cos(a)*rho,sin(a)*rho,h,width*(1.05-v)*(.72+r()*.52)])
   if(n&&[6,9,12].includes(i))branch(a,rho,h,len*(.25+r()*.31),(i===6?-1:1)*(.12+r()*.23),width*.34,n-1)
  }
  branches.push(b)
 }
 for(let a of [.65,1.03,1.87,2.69,3.31,4.18,5.52]){
  const turn=(r()-.5)*.43
  branch(a,1.67,-.013,1.1+r()*.7,turn,.034,1)
  branch(a+.038,1.72,-.011,.7+r()*.46,turn-.19,.016,1)
  branch(a-.078,1.69,-.015,.74+r()*.38,turn+.15,.022,1)
 }
 for(let z=2.1;z<14;z+=.9+r())for(let i=0;i<3;i++)
  branch(r()*TAU,.986,z+r()*.24,.91+r(),(r()-.5)*.66,.034,1)
 return branches
}
function vegetation(c,m,branches){
 const r=seed(846),w=c.canvas.width,h=c.canvas.height
 c.save();c.lineCap='round';c.lineJoin='round'
 function bark(points){
  if(points.length<2)return
  if(points[0][2]<1.7){
   c.beginPath()
   for(let i=0;i<points.length;i++)c.lineTo(points[i][0],points[i][1])
   c.strokeStyle='#1a1021';c.lineWidth=1.12;c.stroke()
   return
  }
  const left=[],right=[],ridge=[],vein=[]
  for(let i=0;i<points.length;i++){
   const [u,v,s]=points[i],a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],k=.51*s/max(.0001,hypot(dx,dy))
   const x=-k*dy,y=k*dx,d=.33+.41*sin(i*2.1)
   left.push(u+x,v+y);right.unshift(u-x,v-y)
   ridge.push(u+x*d,v+y*d);vein.unshift(u+x*(d-.53),v+y*(d-.53))
  }
  const size=points[0][2]
  poly(c,'#1b1021',...left,...right);c.closePath()
  c.lineWidth=max(.6,size*.07);c.strokeStyle='#090516';c.stroke()
  if(size<2.2)return
  poly(c,'#38223a',...left,...vein)
  line(c,'#674561',min(1.8,size*.113),...ridge)
  if(size>4)line(c,'#aa7f88',min(1.5,size*.07),...left)
 }
 for(const b of branches){
  if(b[b.length-1][2]<m.z-.1||b[0][2]>m.z+3.12)continue
  c.globalAlpha=1-ease(.29,4,b[0][2]-m.z)
  let points=[]
  for(const [x,y,z,l] of b){
   const q=project(m,x,y,z)
   if(!q||q[0]<-w||q[0]>w*2||q[1]<-h||q[1]>h*2){
    bark(points);points=[];continue
   }
   const [u,v,k]=q
   points.push([u,v,min(70,k*l)])
  }
  if(points.some(([x,y])=>x>-48&&x<w+48&&y>-48&&y<h+48))bark(points)
 }
 if(m.z<-.03){
  c.font='10px monospace'
  c.globalAlpha=1
  for(let n=0;n<230;n++){
   const a=1.57+(r()-.5)*1.27,rad=1.006+r()*.16
   const x=cos(a)*rad,y=sin(a)*rad
   const q=project(m,x,y,0)
   const spread=max(0,abs(a-1.57)-.12),s=(r()+.35)*(.008+spread*.06)
   const col=r()
   if(!q||q[0]<-60||q[0]>w+60||q[1]>h+70||!spread&&n%4)continue
   const [u,v,k]=q,d=s*k
   if(n%3===0){
    poly(c,'#0907188a',u-d*.62,v+d*.1,u,v+d*.26,u+d*.58,v,u,v-d*.1)
    poly(c,col<.5?'#231733':'#393354',u-d*.51,v,u-.2*d,v-d*.38,u+d*.4,v-d*.26,u+d*.44,v+.04*d,u-.2*d,v+.14*d)
    poly(c,'#887da1',u-d*.5,v,u-.21*d,v-d*.38,u+d*.4,v-d*.26,u-.2*d,v-d*.16)
   }else if(spread){
    const dx=sin(91*a)*d*.84+cos(a*106)*d*.53
    poly(c,n%4?'#15132a':'#3f355c',u,v,u+dx,v-1.82*d,u+d*.23,v-.19*d)
    line(c,n%8?'#252039':'#a298cd',.75,u-d*.3,v+.29*d,u+.46*dx,v-1.7*d)
    if(n%13===0){
     glow(c,u+.46*dx,v-d*1.7,16,'#8276fcad')
     c.fillStyle='#dbbaff';c.fillText('01'[n%2],u+.46*dx-3,v-1.7*d)
    }
   }
  }
 }
 c.restore()
}
function relics(c,m){
 const w=c.canvas.width,h=c.canvas.height
 for(let i=13;i>=0;i--){
  const u=i?i===1 ? .95:3.6+i*2.36:3.29
  const base=i<2 ? .06:1.9+(i-2)*.98,end=base+(i?i===1 ? .52:1.26:1.71)
  if(base>m.z+4.8||end<m.z)continue
  const R=i===1 ? .92:.79,x=cos(u)*R,y=sin(u)*R
  c.save();c.globalAlpha=1-ease(2,6,end-m.z)
  let last=null
  const links=i<2?32:22
  for(let j=0;j<=links;j++){
   const a=j/links,offset=.2*(1-ease(0,.21,a))
   const q=project(m,x+offset*cos(u),y+offset*sin(u),mix(base,end,a))
   if(last&&q){
    const [u,v,k]=q,[a,b,d]=last
    if(u>-25&&u<w+25&&v>-25&&v<h+25){
     const width=min(8,(k+d)*.0031)
     c.beginPath();c.ellipse((u+a)*.5,(v+b)*.5,hypot(u-a,v-b)*.59+width,width*(j%2 ? .62:1.7),atan2(v-b,u-a),0,TAU)
     c.strokeStyle='#080511';c.lineWidth=width+.75;c.stroke()
     c.strokeStyle=j%2?'#775965':'#a79bab';c.lineWidth=max(.5,width*.45);c.stroke()
    }
   }
   last=q
  }
  if(last){
   const [u,v,k]=last,r=.071*k
   if(u>-4*r&&u<w+4*r&&v>-4*r&&v<h+4*r){
    c.translate(u,v);c.rotate(-m.sr);c.scale(r,r)
    glow(c,0,.5,9,'#fa612345');glow(c,0,.5,3.6,'#ffa14698')
    poly(c,'#170e20',0,-.51,.63,-.01,.49,1.01,0,1.32,-.5,1.01,-.63,-.01)
    poly(c,'#ffb34c',-.48,.05,.48,.05,.31,.89,-.34,.89)
    line(c,'#9e6034',.085,-.61,0,0,-.45,.61,0)
    fill(c,'#fff2b4',-.14,.11,.32,.7)
    for(let x of [-.29,.29])line(c,'#6d3633',.08,x,0,x*.79,.94)
    glow(c,0,.47,1.74,'#ff8538a8')
    glow(c,0,.47,.77,'#fff8cfda')
   }
  }
  c.restore()
 }
}
function chips(){
 const r=seed(1866),out=[]
 // Irregular triangular faces of the one stone, rotated as it travels.
 const ring=(n,a,z)=>Array.from({length:n},(_,i)=>{
  const q=a+TAU*i/n,R=.69+r()*.34
  return [cos(q)*R,sin(q)*R*.85,z+(r()-.5)*.31]
 })
 const top=ring(7,.42,.4),btm=ring(7,0,-.51),a=[-.3,.12,.91],b=[.3,.2,-.81]
 for(let i=0;i<7;i++){
  const k=(i+1)%7
  out.push([btm[i],btm[k],top[i]],[btm[k],top[k],top[i]],[a,top[i],top[k]],[b,btm[k],btm[i]])
 }
 return out
}
function rock(c,model,x,y,r,u){
 const a=4.34*u,b=6.58*u,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b)
 const faces=[]
 for(const face of model){
  const [A,B,C]=face.map(([i,j,k])=>{
   const dx=i*ca-k*sa,dz=i*sa+k*ca
   return [dx,j*cb-dz*sb,j*sb+dz*cb]
  })
  const ax=B[0]-A[0],ay=B[1]-A[1],az=B[2]-A[2],bx=C[0]-A[0],by=C[1]-A[1],bz=C[2]-A[2]
  const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
  if(nz>0)continue
  const l=max(0,(nx*.54-ny*.75-nz*.28)/hypot(nx,ny,nz))
  faces.push([A[2]+B[2]+C[2],l,A,B,C])
 }
 c.save();c.translate(x,y);c.scale(r,r);c.lineJoin='round'
 for(const [,l,a,b,d] of faces.sort((v,w)=>w[0]-v[0])){
  const col='rgb('+round(25+145*l)+','+round(19+131*l)+','+round(41+163*l)+')'
  poly(c,col,a[0],a[1],b[0],b[1],d[0],d[1]);c.closePath();c.lineWidth=.014;c.strokeStyle=col;c.stroke()
  line(c,l>.5?'#fce8bb8c':'#aaa8d23a',.022,a[0],a[1],b[0],b[1])
 }
 c.restore()
}
function throwStone(c,m,model,t,reduced){
 if(t<.59||t>4.42)return
 const age=t-.59,r=seed(72)
 c.save()
 for(let n=23;n>=0;n--){
  const v=n ? .07+r()*.16:1,lag=n?r()*.3:0,dx=n?(r()-.5)*.46:0,dy=n?(r()-.5)*.36:0
  const a=age-lag
  if(a<0||a>2.91)continue
  const x=.128*min(1,c.canvas.width/m.f)+(-.219+dx)*a,y=1.02+(-.64+dy)*a,z=-.24-.25*a+1.79*a*a
  const pt=project(m,x,y,z)
  if(!pt)continue
  const [u,w,k]=pt,d=k*.063*v
  c.globalAlpha=1-ease(2.6,2.92,a)
  if(n){
   if(d>1.3){
    c.save();c.translate(u,w);c.rotate(a*5+n);c.scale(d,d)
    poly(c,n%3?'#513e4c':'#978193',-.58,.21,-.32,-.74,.31,-.59,.58,.11,.21,.56)
    poly(c,'#cfb29c',-.58,.21,-.32,-.74,.31,-.59,-.23,-.26)
    c.restore()
   }else fill(c,'#ecdbc1',u,w,max(.7,d),max(.85,d*1.4))
  }else{
   glow(c,u,w,max(9,d*2),'#ffb5735b')
   if(d>2)rock(c,model,u,w,d,reduced?0:a)
   else fill(c,'#ffd990',u-1,w-1,2,2)
  }
 }
 if(t>=3.38){
  const v=ease(3.38,4.42,t),[x,y,k]=project(m,-.5,-.85,14)
  c.globalAlpha=sin(PI*sqrt(v))*.61
  glow(c,x,y,k*(.67+v),'#e6b090b0')
  c.strokeStyle='#ffd790';c.lineWidth=1
  c.beginPath();c.ellipse(x,y,k*(.05+.78*v),k*(.04+.74*v),0,0,TAU);c.stroke()
 }
 c.restore()
}
function particles(c,m,t,p){
 const r=seed(1929),w=c.canvas.width,h=c.canvas.height,rate=ease(.1,.74,p)
 const center=project(m,m.x,m.y,100)
 c.save();c.font='10px monospace'
 for(let j=0;j<274;j++){
  const a=TAU*r(),R=.15+r()*.8
  const x=R*cos(a)+.045*sin(t*.67+j),y=R*sin(a)+.05*cos(t*.45+j)
  const z=(17+17*r()-t*(.021+.063*r())%17)%17
  const q=project(m,x,y,z),seed=r()
  if(!q||q[0]<-100||q[0]>w+100||q[1]<-100||q[1]>h+100)continue
  const [u,v,k]=q,s=min(4,max(.58,k*(.002+.004*seed)))
  const color=j%3?'#a6bffe':'#ffd284'
  c.globalAlpha=(.63+.31*sin(t*1.7+j))*min(1,k/m.f*3)
  if(rate>.01){
   const tail=rate*min(.64,.22*k/m.f)
   line(c,color,s*.68,u,v,mix(u,center[0],tail),mix(v,center[1],tail))
  }
  if(j%9===0&&s>1.3){c.fillStyle=color;c.fillText('01'[j%2],u,v)}
  else fill(c,color,u,v,s,s)
  if(s>1.6)glow(c,u,v,s*4,color+'65')
 }
 c.restore()
}
// Light below the well takes on the colours of the meadow before the cut.
function sunrise(c,m,p){
 if(p<.46)return
 const [x,y]=project(m,m.x,m.y,100),f=m.f,k=ease(.46,.986,p)
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=k
 glow(c,x,y,f*(.098+.8*k*k),'#65a2ffe0')
 glow(c,x,y,f*(.04+.6*k*k*k),'#ffe6dea3')
 if(p>.71){
  const r=seed(523),fade=ease(.71,.94,p)
  c.globalAlpha=fade*(1-ease(.95,.99,p))
  for(let i=0;i<66;i++){
   const a=r()*TAU+m.sr,z=.06+r()+1.5*(.84-p)
   if(z<.01)continue
   const h=f*.006/z,R=f*(.08+r()*.27)/z
   c.save();c.translate(x+cos(a)*R,y+sin(a)*R);c.rotate(a+sin(i+p*9)*.75)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(h*.59,-h*1.2,h*2.3,0)
   c.quadraticCurveTo(h,h*1.2,0,0)
   c.fillStyle=i%3?'#fc8accbb':'#fff3d8aa';c.fill();c.restore()
  }
 }
 c.restore()
}
export function makeShaft(canvas){
 const c=canvas.getContext('2d'),tex=texture(),model=chips(),branches=roots()
 let bg,frame,rest=false
 return function draw(t,jump=0,reduced=false){
  const w=canvas.width,h=canvas.height
  if(!w||!h)return
  if(jump>=1){c.save();c.setTransform(1,0,0,1,0,0);fill(c,'#fff',0,0,w,h);c.restore();return}
  const p=reduced?0:jump,tm=reduced?2:t
  const m=camera(w,h,tm,p),s=min(1,sqrt(224000/(w*h)))
  const W=max(1,round(w*s)),H=max(1,round(h*s))
  if(!bg||bg.canvas.width!==W||bg.canvas.height!==H){
   bg=layer(W,H);frame=bg.createImageData(W,H);rest=false
  }
  const paused=tm>=1.12&&!p
  if(!paused||!rest){
   const eye=camera(W,H,tm,p)
   raster(frame,eye,tex,p);bg.putImageData(frame,0,0)
   relics(bg,eye)
   vegetation(bg,eye,branches)
  }
  rest=paused
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(bg.canvas,0,0,w,h)
  particles(c,m,tm,p)
  if(jump===0)throwStone(c,m,model,t,reduced)
  sunrise(c,m,p)
  const white=ease(reduced ? .15:.8,1,jump)
  if(white){c.globalAlpha=white;fill(c,'#fff',0,0,w,h)}
  c.restore()
 }
}
