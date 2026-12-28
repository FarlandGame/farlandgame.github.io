// A fictional, tumbling "petal" charge. The ridged enamel, chipped edges and
// turbulent fireball are lit in small slices while the desktop is peeling.
// All later frames use these two small plates, even on a HiDPI screen.
const {abs,max,min,sqrt,atan2,sin,cos,PI,floor,exp,hypot}=Math, TAU=2*PI
const limit=n=>max(0,min(1,n))
const ease=(a,b,t)=>{const q=limit((t-a)/(b-a));return q*q*(3-2*q)}
function seed(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)}
function plate(size){
 const el=document.createElement('canvas');el.width=el.height=size;return el.getContext('2d')
}
function path(c,...p){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
}
function pen(c,col,b){c.strokeStyle=col;c.lineWidth=b;c.stroke()}
function shape(c,col,...p){path(c,...p);c.closePath();c.fillStyle=col;c.fill()}
function ramp(c,x,y,u,v,...inks){
 const l=c.createLinearGradient(x,y,u,v)
 for(let j=0;j<inks.length;j++)l.addColorStop(j/(inks.length-1),inks[j])
 return l
}
function halo(c,x,y,w,h,k){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function* shell(c){
 const size=c.canvas.width,m=size/2,im=c.createImageData(size,size),data=im.data,r=seed(8712)
 for(let j=0;j<size;j++){
  const y=(j+.5)/m-1,rad=sqrt(1-y*y),lat=Math.asin(y)
  for(let i=0;i<size;i++){
   const x=(i+.5)/m-1
   if(abs(x)>=rad)continue
   const z=sqrt(rad*rad-x*x),lon=atan2(x,z)
   const u=lon*14/TAU+.5,v=lat*5/PI+.5
   const a=(u-floor(u))*2-1,b=(v-floor(v))*2-1
   const edgex=1-abs(a),edgey=1-abs(b),d=min(edgex,edgey,edgex+edgey-.18)
   const grit=r(),scratch=r()**56,grain=(grit-.5)*15+scratch*72
   // Cut each tile back along its tangent plane. The cool strip light and
   // the red reflections from the error windows meet on the bevels.
   const chamfer=d<.185&&d>.078?.71:-.104
   const h=lon+(edgex<=edgey||edgex<.16?a*chamfer:0)
   const p=lat+(edgex>=edgey||edgey<.16?b*chamfer:0)
   const nx=sin(h)*cos(p),ny=sin(p),nz=cos(h)*cos(p)
   const sky=max(0,-nx*.42-ny*.77+nz*.46)
   const key=max(0,-nx*.54-ny*.50+nz*.68)**20
   const rim=max(0,nx*.9-ny*.23+nz*.37)**12
   const glint=max(0,-nx*.84+ny*.26+nz*.48)**40
   const gleam=max(0,1-abs(ny+.37*nx+.54*nz)*6.2)
   const bevel=d<.185?1.22:1
   const diffuse=(17+53*sky+grain)*bevel
   const metal=128*key+97*glint+gleam*53+78*(1-z)**4
   const worn=grit+(.4+.6*sin(lon*22+lat*6))*scratch
   const gold=floor(v)===-1&&worn>.085&&(b<-.53||b>.63||abs(a-.31*b)<.37)
   const orange=146*rim+43*max(0,nx)+8
   let R=diffuse*(gold?2.65:.6)+metal*.65+orange
   let G=diffuse*(gold?1.77:.8)+metal*.87+orange*.21
   let B=diffuse*(gold?.47:.92)+metal+orange*.09
   if(d<.078){
    const seam=ease(.08,-.025,d)*(.85+.13*cos(33*lat+31*lon))
    R=11+seam*245;G=2+seam**3*91;B=6+seam**5*38
   }
   const off=(j*size+i)*4
   data[off]=R;data[off+1]=G;data[off+2]=B
   data[off+3]=255*limit((rad-abs(x))*m)
  }
  if(j%5===4)yield
 }
 c.putImageData(im,0,0)
 c.save();c.translate(m,m);c.scale(m/100,m/100)
 c.beginPath();c.arc(0,0,99.9,0,TAU);c.clip()
 c.lineWidth=.4
 for(let i=0;i<470;i++){
  const x=(r()-.5)*200,y=(r()-.5)*200
  path(c,x,y,x+r()**3*7,y+r()*2-1);pen(c,i%3?'#d7eaff49':'#00011088',r()*.65)
 }
 // Inset ceramic faceplate with the same insignia as Farland's suit.
 shape(c,'#010512',-15,-18,-12,-22,12,-22,15,-18,15,18,12,22,-12,22,-15,18)
 pen(c,'#92a4ba',.65)
 shape(c,'#141827',-13,-17,-10,-20,10,-20,13,-17,13,17,10,20,-10,20,-13,17)
 shape(c,'#f3e5c5',-7,-10,8,-10,8,-5,-2,-5,-2,-2,5,-2,5,3,-2,3,-2,10,-7,10)
 for(let i=-1;i<=1;i++)for(const y of [-15,15]){
  c.fillStyle='#ff622c';c.fillRect(i*5-1.5,y-.7,3,1.4)
 }
 c.restore()
}
function* plume(c){
 const size=c.canvas.width,img=c.createImageData(size,size),q=img.data
 const r=seed(1782),map=Float32Array.from({length:16384},()=>r())
 function field(x,y){
  const i=floor(x),j=floor(y),dx=ease(0,1,x-i),dy=ease(0,1,y-j)
  const k=(j&127)*128,l=((j+1)&127)*128,u=i&127,v=(i+1)&127
  return ((1-dx)*map[k+u]+dx*map[k+v])*(1-dy)+((1-dx)*map[l+u]+dx*map[l+v])*dy
 }
 for(let j=0;j<size;j++){
  for(let i=0;i<size;i++){
   const x=(i+.5)/size*2-1,y=(j+.5)/size*2-1
   const rad=sqrt(x*x+y*y)
   if(rad>1)continue
   const a=field(3*x,3*y),b=field(10+x*4.7,7+y*4.7)
   let f=0,g=1.01,u=5.4*x+a,v=5.4*y+b
   for(let n=0;n<6;n++){
    f+=abs(.5-field(u,v))*g
    const m=u*1.84-v*.87;v=u*.87+v*1.84;u=m;g*=.57
   }
   const density=1.15-rad-.48*f+.3*(a-.5)+.46*(b-.5)
   const heat=ease(.056,.87,density)
   const k=(j*size+i)*4
   q[k]=22+285*ease(0,.42,heat);q[k+1]=12+264*heat**1.65;q[k+2]=15+239*heat**3.9
   q[k+3]=255*ease(-.09,.2,density)*ease(1,.72,rad)
  }
  if(j%6===5)yield
 }
 c.putImageData(img,0,0)
}
function metal(c,x,y,u,v){
 return ramp(c,x,y,u,v,'#d8f6ff','#47607a','#192334','#374052','#110912','#b64a21')
}
function prop(c,image,t,charge){
 c.lineJoin='round'
 // Swing the loose loop separately from the shell.
 c.save();c.translate(-26,-139);c.rotate(-.65+.4*sin(t*17))
 c.beginPath();c.ellipse(-25,-21,26,38,-.85,0,TAU)
 pen(c,'#070817',9);pen(c,metal(c,-30,-57,-1,7),6);pen(c,'#e5f8ff88',1)
 c.restore()
 shape(c,metal(c,-57,0,57,0),-53,-96,-47,-117,45,-117,54,-96,54,-83,-51,-83)
 shape(c,metal(c,-31,0,36,0),-35,-112,-29,-151,27,-153,40,-111)
 for(let i=0;i<3;i++){
  c.fillStyle='#0a111b';c.fillRect(-41,-116+i*5,82,3)
 }
 c.drawImage(image,-100,-109,200,218)
 const grip=[-30,-159,51,-159,105,-79,120,29,105,49,90,-73,43,-139,-32,-141]
 shape(c,metal(c,-39,-149,124,-8),...grip);pen(c,'#13111b',2)
 path(c,-31,-158,51,-158,105,-79,120,29);pen(c,'#ffe3c3',1.5)
 path(c,-28,-150,48,-150,98,-77,112,21);pen(c,'#101423',5)
 path(c,54,-139,97,-77,109,3);pen(c,'#ec9342',2)
 c.beginPath();c.arc(-24,-145,10,0,TAU);c.fillStyle=metal(c,-33,-158,-16,-138);c.fill();pen(c,'#001528',1)
 path(c,-29,-141,-20,-149);pen(c,'#0c121f',2.7)
 const s=.43+.57*charge
 c.globalCompositeOperation='lighter'
 halo(c,64,30,68,70,'#b9170e6a')
 halo(c,0,15,25+charge*85,18+charge*59,'#e12c0a93')
 halo(c,0,15,85*s,2+5*charge,'#ff5c07')
 halo(c,0,15,19*s,3*s,'#ffedd4')
}
// Growing lobes of turbulent smoke. The dark outer edge reaches the copper
// reflections in the glass just as the electron beam collapses.
function blast(c,img,d,t,quiet,sparse,fog){
 const span=quiet?.48:.355
 const p=limit(t/span),radius=d*(.12+(quiet?.37:.88)*(1-(1-p)**3))
 const fade=1-ease(.24,.68,t),r=seed(563)
 c.save()
 c.globalAlpha=fade*(quiet?.53:1)
 // Compact the billowing layers into one smoke plate. Blending ten
 // overlapping layers directly over a large canvas stalls software GPUs.
 const m=fog.canvas.width/2
 fog.clearRect(0,0,m*2,m*2)
 fog.save();fog.translate(m,m)
 fog.scale(m/(radius*1.28),m/(radius*1.28))
 for(let i=0;i<(sparse?6:10);i++){
  const a=TAU*i/(sparse?6:10)
  const len=radius*(.34+.19*r()),s=radius*(.44+r()*.29)
  fog.save();fog.translate(cos(a)*len,sin(a)*len);fog.rotate(a+(r()-.5)*p*1.62)
  fog.drawImage(img,-s,-s,s*2,s*2);fog.restore()
 }
 fog.drawImage(img,-radius*.72,-radius*.73,1.44*radius,1.44*radius)
 fog.restore()
 c.drawImage(fog.canvas,-radius*1.28,-radius*1.28,2.56*radius,2.56*radius)
 if(!quiet){
  c.globalCompositeOperation='lighter';c.globalAlpha=fade*(1-.69*p)
  halo(c,0,0,radius*1.26,radius,'#fd5514')
  halo(c,0,0,radius*.8,radius*.72,'#fff3ad')
  halo(c,0,0,d*1.4,d*.045,'#fff7d0')
  for(let i=0;i<(sparse?66:133);i++){
   const a=TAU*r(),x=cos(a),y=sin(a),k=d*(.17+(1-exp(-t*6))*(.39+1.45*r()))
   const size=d*(.01+.27*r()**2)*(1-.7*p)
   path(c,x*(k-size),y*(k-size),x*k,y*k)
   pen(c,i%3?'#ffc452':'#fff3b6',d*(.0007+.003*r()**4))
  }
 }
 c.restore()
}
export function makeCharge(){
 const body=plate(412),fire=plate(228),fog=plate(442)
 function* bake(){yield* shell(body);yield* plume(fire)}
 let job=bake()
 function prepare(t){
  if(!job||t<1.34)return
  const end=performance.now()+(t<4?.85:t<6?1.5:2.5)
  do{if(job.next().done)job=null}while(job&&(t>=7.06||performance.now()<end))
 }
 function draw(c,w,h,t,quiet){
  if(t<7.06)return
  const d=min(w,h),sparse=d<490
  c.save();c.translate(w*.5,h*.5)
  if(t>=8.44){
   blast(c,fire.canvas,d,t-8.44,quiet,sparse,fog)
  }else{
   const f=limit((t-7.06)/1.38),flight=quiet?1:limit((t-7.10)/1.33)
   const z=quiet?1:1/(1+(1-flight)*9.3)
   const charge=ease(8.03,8.44,t)
   const x=.16*d*(1-flight)*cos(flight*2.82),y=d*(.074*(1-flight)-.168*sin(PI*flight))
   const a=quiet?-.22:.34-TAU*(1-flight)*1.17
   const radius=d*(quiet?.174:.272*z)
   c.translate(x,y)
   c.globalAlpha=ease(0,quiet?.5:.24,f)
   halo(c,0,0,radius*3.15,radius*3.12,'#fc1f08ad')
   halo(c,0,0,radius*2.88,radius*.076,'#ff583baa')
   if(!quiet){
    const rand=seed(677)
    for(let i=0;i<(sparse?17:32);i++){
     const angle=TAU*rand(),cycle=(rand()+t*1.91)%1,scale=(.9+rand()*2.6)
     const u=cos(angle),v=sin(angle)
     const k=radius*(1+cycle*scale),l=k-radius*(.11+.25*rand())
     path(c,l*u,l*v,u*k,v*k);pen(c,i%2?'#ff6821bc':'#ffdb87d9',max(.56,radius*rand()*.024))
    }
   }
   c.rotate(a);c.scale(radius/100,radius/100)
   prop(c,body.canvas,quiet?0:t,charge)
  }
  c.restore()
 }
 return {prepare,draw}
}
