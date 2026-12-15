// The far side of the well. Distances in the garden are in metres, not screen
// space. Stems and their smaller, distant impostors share the same seed.
const {abs,sin,exp,min,max,round,floor,ceil,PI}=Math
const sat=x=>min(1,max(0,x)),mix=(x,y,k)=>x+(y-x)*k
const smooth=x=>(x=sat(x),x*x*(3-2*x))
const random=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
function layer(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(c,col,...p){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.fillStyle=col;c.fill()
}
function dot(c,col,x,y,r,s=r){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,0,0,2*PI);c.fill()
}
function noiseMap(){
 const r=random(2391),v=Float32Array.from({length:65536},r)
 return (x,y)=>{
  const i=floor(x),j=floor(y),k=i&255,l=(i+1)&255,m=(j&255)<<8,n=((j+1)&255)<<8
  const a=x-i,b=y-j
  return mix(mix(v[k+m],v[l+m],a),mix(v[k+n],v[l+n],a),b)
 }
}
// The horizon is painted at a fixed texel density. A different parallax
// factor for each plane keeps the distant cliffs stable on a narrow phone.
function horizon(){
 const w=1536,h=264,noise=noiseMap(),r=random(909)
 const sky=layer(w,h),stone=layer(w,h),hills=layer(w,h)
 const blue=sky.createImageData(w,h),rock=stone.createImageData(w,h),wood=hills.createImageData(w,h)
 const rgb=(out,i,a,b,c)=>{out[i]=a;out[i+1]=b;out[i+2]=c;out[i+3]=255}
 const ridge=[[-700,45],[-562,102],[-504,138],[-439,78],[-364,63],[-301,38],[-257,59],[-184,47],[-140,59],[-124,50],[-101,86],[-72,98],[-56,135],[-32,137],[-21,116],[-2,112],[18,128],[45,125],[53,113],[66,141],[87,130],[97,110],[114,124],[130,126],[145,77],[158,84],[171,62],[185,86],[209,72],[226,85],[267,54],[298,37],[342,56],[397,121],[439,138],[507,77],[578,112],[665,68],[842,38]]
 let anchor=0
 const lower=new Float32Array(w)
 for(let i=0;i<w;i++){
  const x=i-w*.5,u=x/512
  for(let j=0;j<h;++j){
   const t=j/h,v=t*(1.52-t*.63)
   const a=noise(x*.009+3,v*10),b=noise(x*.024+a*.56,v*38),d=noise(x*.053+b*.58,v*69)
   const f=a*.54+b*.255+d*.125+noise(x*.123,v*156)*.08
   const white=smooth((f-.436)*4.4)*.59
   const light=exp(-10*(u+.46)**2-12*(v-.32)**2)
   const shine=light*32+5*(r()-.5)
   rgb(blue.data,(j*w+i)*4,
    mix(143+70*t,242+9*v,white)+shine,
    mix(164+58*t,235+13*v,white)+shine*.91,
    mix(218+19*t,250,white)+shine*.53)
  }
  while(anchor<ridge.length-2&&x>ridge[anchor+1][0])anchor++
  const [x0,y0]=ridge[anchor],[x1,y1]=ridge[anchor+1]
  const cap=mix(y0,y1,(x-x0)/(x1-x0))+15*(noise(x*.07,0)-.5)+9*(noise(x*.21,3)-.5)+3*(r()-.5)
  const peak=h-cap
  const rear= h-40-42*noise(x*.015,3)-19*noise(x*.041,32)-r()*3
  const shoulder=noise(x*.016,86)*.6+noise(x*.041,20)*.4
  const breakLine=-12+(1-shoulder)*24

  for(let j=floor(min(rear,peak));j<h;j++){
   const k=(j*w+i)*4,fall=j-peak
   if(fall<0){rgb(rock.data,k,155+25*shoulder,161+20*shoulder,184+26*shoulder);continue}
   const scarp=x+fall*(noise(x*.017,j*.009)-.5)*.31
   const g=noise(scarp*.051,j*.016),a=noise(scarp*.109,j*.02)
   const b=noise(scarp*.251+g*.68,j*.048),d=noise(scarp*.44,j*.089)
   const scree=noise(x*.23+fall*.52,j*.57)
   const edge=noise(scarp*.064-.12,j*.015)-noise(scarp*.064+.12,j*.015)
   const lit=28*(g-.5)+49*(a-.5)+49*(b-.5)+31*(d-.5)+20*(scree-.5)+219*edge+15*(r()-.5)
   const lip=fall<3?10:0
   const depth=smooth((fall+breakLine-15)/65)
   const patina=noise(x*.041,j*.028)*17
   const slope=lit+patina+lip
   const grey=round(slope*.21)*4.5-6
   rgb(rock.data,k,181+grey-depth*41,179+grey-depth*40,172+grey*.92-depth*20+(grey<0?14:0))
  }
  // Soft, greener foothills break into the grey vertical limestone bands.
  const front=57+30*sin(.019*x+2.67)+17*sin(.04*x-1.52)+25*(noise(x*.033,51)-.5)
  const top=h-max(front,23+54*noise(x*.013,8)+13*noise(x*.032,4))
  lower[i]=top
  for(let j=floor(top-r()*5);j<h;j++){
   const k=(j*w+i)*4,fall=j-top
   const a=noise(x*.012,j*.015),b=noise(x*.049+.014*fall,j*.062)
   const green=noise(x*.016+j*.011,12)+.37*b+.14*noise(x*.21,j*.146)
   const near=smooth((j-h+80)/83),soil=green>.93&&fall>(b-.4)*18
   const lum=(a-.45)*69+(b-.46)*22+(r()-.5)*12
   const walk=.18*noise(x*.22,j*.23)
   const mist=near*.54+walk
   const sunny=noise(x*.039+j*.024,14)>.51
   const grey=soil?115+lum:sunny?76+lum:38+lum
   rgb(wood.data,k,mix(grey,199,mist),mix(grey+(soil?-19:58),192,mist),mix(grey+(soil?-23:2),160,mist))
  }
 }
 sky.putImageData(blue,0,0);stone.putImageData(rock,0,0);hills.putImageData(wood,0,0)
 for(let i=0;i<970;i++){
  const x=floor(r()*w),y=h-(r()**2)*44
  if(y<lower[x]+2)continue
  const size=1+7*r()
  poly(hills,r()<.57?'#334c4973':'#4e66455d',x-size*.31,y,x,y-size,x+size*.37,y)
 }
 const veil=hills.createLinearGradient(0,200,0,h)
 veil.addColorStop(0,'#e5e6ff00');veil.addColorStop(1,'#ffe5ec88')
 box(hills,veil,0,185,w,h-185)
 return [sky.canvas,stone.canvas,hills.canvas]
}
function citadel(){
 const c=layer(235,139),r=random(121)
 function tower(x,y,w,h){
  const top=y-h
  box(c,'#e8e2cf',x,top,w,h)
  box(c,'#fff9e7',x+1,top,2,h)
  box(c,'#b6b0ba',x+w*.67,top,w*.33,h)
  box(c,'#a99e95',x-1,top,w+2,3);box(c,'#f7edda',x-1,top-3,w+2,4)
  for(let j=top+7;j<y-6;j+=14){
   box(c,'#9b9991',x+.3*w,j,2,6)
   box(c,'#8c7d86',x+.79*w,j,1.4,6)
  }
  poly(c,'#ca7b5d',x-2,top-3,x+w/2,top-2-w*1.78,x+w+2,top-3)
  poly(c,'#a45c52',x+w*.64,top-3,x+w/2,top-2-w*1.78,x+w+2,top-3)
  poly(c,'#f7ae74',x-2,top-3,x+w/2,top-2-w*1.78,x+w*.21,top-3)
 }
 tower(84,115,16,68);tower(140,116,8,39)
 tower(97,118,11,53)
 box(c,'#e0d5bf',57,96,121,32)
 box(c,'#c2bac0',73,99,99,3)
 box(c,'#fff5e3',57,92,121,6)
 for(let i=0;i<18;i++)box(c,'#f6ebd7',59+6.8*i,88,4,5)
 for(let i=0;i<96;i++)box(c,'#fffbdf73',59+117*r(),102+20*r(),1+r()*3,2)
 box(c,'#9a908c',110,114,11,13);dot(c,'#9a908c',115.5,114,5.5)
 for(const [x,w,h] of [[43,16,47],[130,13,40],[158,12,50],[176,12,38]]) tower(x,128,w,h)
 box(c,'#8c6c62',91.5,6,1,15);poly(c,'#b94875',92,5,109,8,92,12)
 for(let i=0;i<75;i++)dot(c,r()<.65?'#637854':'#566849',11+r()*210,130+r()*7,r()*8+1,2+r()*6)
 return c.canvas
}

// Tight RGBA blitter. Only one small patch of the finished flower field
// is transferred to Canvas, instead of thousands of texture submissions.
function sprites(c){
 const data=new Uint32Array(c.getImageData(0,0,aw*count,ah).data.buffer)
 return Array.from({length:count},(_,i)=>{
  const pixels=new Uint32Array(aw*ah)
  for(let y=0;y<ah;y++)for(let x=0;x<aw;x++){
   const p=data[(y*count+i)*aw+x]
   if((p>>>24)>94&&y<ah-7+7*sin(.43*x+i))pixels[y*aw+x]=p|0xff000000
  }
  return bounds(pixels,aw,ah)
 })
}
// Skip the transparent sides of the plant at each scanline.
function bounds(pixels,w,h){
 const left=new Uint8Array(h),right=new Uint8Array(h)
 for(let j=0;j<h;j++){
  let a=0,b=w
  while(a<w&&!pixels[w*j+a])a++
  while(b>a&&!pixels[w*j+b-1])b--
  left[j]=a;right[j]=b
 }
 return {pixels,w,h,left,right}
}
function haze(source,w,h,amount){
 const pixels=source.slice()
 if(amount)for(let i=0;i<pixels.length;i++){
  const p=pixels[i]
  if(p)pixels[i]=0xff000000|(mix(p&255,194,amount)|0)|((mix(p>>8&255,143,amount)|0)<<8)|((mix(p>>16&255,160,amount)|0)<<16)
 }
 return bounds(pixels,w,h)
}
function stamp(dest,W,H,card,x,y,w,h,wind,crop){
 const x0=round(x),x1=round(x+w),y0=round(y),y1=round(y+h-h*crop)
 if(x1<=x0||y1<=y0||y0>=H||y1<=0)return
 const sw=card.w,sh=card.h,data=card.pixels
 const du=sw/(x1-x0),dv=sh/(round(y+h)-y0)
 for(let j=max(0,y0),b=min(y1,H);j<b;j++){
  const v=((j+.5-y0)*dv)|0,row=sw*v
  const d=round(wind*(1-(j-y0)/h))
  const a=x0+d,end=min(a+round(card.right[v]/du),W),start=max(0,a+round(card.left[v]/du))
  let k=j*W+start,u=(start-a+.5)*du
  for(let i=start;i<end;i++,k++,u+=du){
   const p=data[row+(u|0)]
   if(p)dest[k]=p
  }
 }
}

const aw=88,ah=240,count=16,tile=1.8,stride=.365,sw=168,sh=114
function garden(){
 const r=random(551),stalk=layer(aw*count,ah)
 const palette=[
  ['#932860','#d34893','#ff8aca','#ffd6ec'],
  ['#b62d64','#e75c8a','#ffaac6','#fff6ee'],
  ['#ae4489','#d45ba1','#ffadc8','#ffeeff'],
  ['#8b3870','#cc599f','#ff9ed5','#ffd1ea'],
  ['#92356c','#df69ac','#f1a4d7','#fff3ea'],
  ['#9d3976','#d15c86','#f999bb','#ffd1db'],
  ['#aa4695','#cd77bf','#ffaee4','#ffe4ed'],
  ['#a47889','#e5c6d7','#fff4ec','#fff']
 ]
 const grass=['#14331f','#1e4722','#366622','#5e8c2d','#95bf4a','#c8dd66']
 for(let i=0;i<count;i++){
  const c=stalk,p=palette[i===7?4:i%8]
  const lean=r()*24-12,arc=r()*6
  const axis=y=>aw*(i+.5)+lean*(1-y/ah)+sin(y*.027+arc)*2
  for(let j=0;j<24;j++){
   const x=aw*(i+.5)+r()*45-22,y=113+r()*104
   poly(c,grass[floor(r()*3)],x-7,ah,x+(r()-.5)*26,y,x+2,ah)
  }
  for(let j=6;j<ah;j+=4){
   const x=axis(j)
   box(c,'#355227',x-1.8,j,3.7,5);box(c,'#9aaf51',x-1.8,j,1.3,5)
  }
  // Overlapping two-tone leaf blades with a single light-catching vein.
  for(let j=228;j>85;j-=3+r()*4){
   const d=(j-84)/144,x=axis(j),s=(j%7<3.5?-1:1)
   const l=(11+min(1,d*3)*21)*(.5+.5*r())
   const a=(8+23*r())*(d>.67?.7:1)
   const v=(3.6+r()*3.7)*min(d*4+.42,1),bright=floor((1-d)*2.8+r()*1.88)
   poly(c,grass[bright+1],x,j,x+s*l*.47,j-.66*a-v,x+s*l,j-a,x+s*l*.58,j-.56*a)
   poly(c,grass[bright],x,j,x+s*l*.58,j-.56*a,x+s*l,j-a,x+s*l*.56,j-.44*a+v*.48)
   poly(c,grass[min(5,bright+2)],x,j,x+s*l*.49,j-.56*a-1,x+s*l,j-a,x+s*l*.54,j-.53*a)
  }
  // Pink foxgloves, with a darker throat under each hanging bell.
  const len=79+r()*26
  for(let j=0;j<34;j++){
   const v=j/34,y=3+len*v,x=axis(y),s=sin(j*2.4+arc)
   const a=(1.1+2.32*v)*(1+r()*.29),xx=x+s*a*1.63
   poly(c,'#76933d',x,y+2,xx,y+a*1.4,xx-s*a*.3,y-a*.3,x,y)
   dot(c,p[0],xx+1,y+a*.38,a*.97,a*1.17)
   dot(c,p[1],xx,y,a*.83,a*1.23)
   dot(c,p[2],xx-a*.34,y-a*.38,a*.68,a*.74)
   dot(c,p[2],xx+a*.14,y+a*.84,a*1.1,a*.58)
   dot(c,p[0],xx+a*.12,y+a*.95,a*.73,a*.36)
   dot(c,p[3],xx-a*.56,y+a*.61,a*.49,a*.38)
   if(j%3===1)box(c,p[3],xx-a*.5,y-1.15*a,1+a*.5,1.2)
  }
 }
 const groups=[],flower=sprites(stalk),clump=[]
 for(let k=0;k<36;k++){
  const specs=[],a=new Uint32Array(sw*sh)
  for(let i=0;i<6;i++){
   const x=tile*((i+r()*.87+.06)/6-.5)
   const y=(r()-.5)*.072
   const h=.91+r()*.4,kind=floor(r()*count)
   specs.push([x,y,h,kind])
  }
  specs.sort((a,b)=>a[1]-b[1]);groups.push(specs)
  for(const [x,y,h,kind] of specs){
   const u=sw/(tile+.66),w=h*aw/ah
   stamp(a,sw,sh,flower[kind],sw*.5+u*(x-w*.5),sh-5+u*(y-h),u*w,u*h,0,0)
  }
  clump.push([0,.17,.27,.40,.53,.63,.73,.79].map(amount=>haze(a,sw,sh,amount)))
 }
 return {flower,clump,groups}
}

export function makeMeadow(canvas){
 const c=canvas.getContext('2d'),[clouds,cliffs,hills]=horizon(),castle=citadel()
 const {flower,clump,groups}=garden(),r=random(796)
 const rows=[]
 // Thin stalks on the deer trail. The path bends toward the castle,
 // around a small clearing, and down the other side.
 for(let j=0;j<224;j++){
  const z=(j+r()*.65)*stride,left=-8*tile-r()*tile
  const path=z*.174+1.32*sin(z*.4),cells=[]
  for(let i=-34;i<52;i++){
   const x=left+(i+8)*tile,u=abs(x-path),v=(x-4)**2+(z-24)**2
   const free=max(1-smooth((u-.25)/.94),1-smooth((v-2.1)/4.3))
   const size=1-free*(.32+r()*.22)
   cells.push({kind:floor(r()*36),x,size})
  }
  rows.push({z,left:left-26*tile,cells})
 }
 // A seamless ground plane fills negative space between the stems.
 const rng=random(230),noise=noiseMap(),grass=new Uint32Array(256*256)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const n=noise(i*.12,j*.26)*.54+noise(i*.37,j*.51)*.32+rng()*.14
  const v=n*n*49|0
  grass[j*256+i]=0xff132910+v*0x010201
 }
 const pollen=Array.from({length:50},()=>[r(),r(),r(),r()])
 let field,drift,cw=0,ch=0,stage,patch,buffer
 return function draw(t,x,z,reduced=false,figure){
  const w=canvas.width,h=canvas.height,f=min(h*.94,w*1.4),cx=w*.5,top=.48*h
  // Bound fill cost independently from the resolution of the man and sky.
  const qx=min(1,Math.sqrt(257000/(w*h))),W=max(1,round(w*qx)),H=max(1,round((h-floor(top))*qx))
  const motion=reduced?0:t
  if(cw!==w||ch!==h){
   cw=w;ch=h
   stage=layer(W,H);patch=stage.createImageData(W,H);buffer=new Uint32Array(patch.data.buffer)
   drift=c.createLinearGradient(0,top,0,.78*h)
   drift.addColorStop(0,'#ae7e8a65');drift.addColorStop(.22,'#d18cac44')
   drift.addColorStop(.57,'#cf95aa28');drift.addColorStop(1,'#ee9fb500')
   field=c.createLinearGradient(0,top,0,h)
   for(const [a,b] of [[0,'#aa8a7c'],[.03,'#cc8ba0'],[.10,'#b6718c'],[.17,'#698442'],[.42,'#274721'],[1,'#142e16']])field.addColorStop(a,b)
  }
  c.save();c.imageSmoothingEnabled=true
  const width=max(w/2.43,h),skyX=cx-1.5*width
  c.drawImage(clouds,skyX-(x*.0004+sin(motion*.061)*.018)*width,0,3*width,top+2)
  c.imageSmoothingEnabled=false
  function backdrop(img,range){
   const scale=range/(range-z)
   c.drawImage(img,cx-width*1.5*scale-x*f/(range-z),top*(1-scale),3*width*scale,top*scale+2)
  }
  backdrop(cliffs,870);backdrop(hills,380)
  const scale=172/(172-z)
  const cs=h*.214*scale
  c.globalAlpha=.88
  c.drawImage(castle,cx-(12.3+x)*f/(172-z)-cs*.5,top-cs*.59,cs,cs*.61)
  c.globalAlpha=1;box(c,field,0,top,w,h-floor(top))
  // Real depth ordering. The visitor is drawn into the field, not pasted
  // over the flowers. Depth shortens gently on the last steps of the walk.
  const d=24-z,s=min(f/max(.01,d),h*.58/1.87),px=cx+(4-x)*s,ph=d>0?1.87*s:0
  const mark={x:px,y:top+1.5*s,h:ph,visible:d>0&&px>-.16*ph&&px<w+.16*ph}
  const focus=f*qx,center=W*.5
  buffer.fill(0)
  for(let j=ceil(H*.39);j<H;j++){
   const dz=focus*1.5/j,du=48*dz/focus,v=(floor(48*(z+dz))&255)*256
   let u=48*x-du*center
   for(let i=0;i<W;i++,u+=du)buffer[j*W+i]=grass[v+(floor(u)&255)]
  }
  function show(){
   stage.putImageData(patch,0,0)
   c.drawImage(stage.canvas,0,floor(top),w,h-floor(top))
  }
  let pending=figure&&mark.visible
  function guest(){
   show();buffer.fill(0)
   box(c,drift,0,top,w,.30*h)
   dot(c,'#1208274c',px,mark.y,.159*ph,.027*ph)
   pending=false;c.save();figure(c,px,mark.y,ph);c.restore()
  }
  const tan=cx/f
  let j=min(rows.length-1,ceil((z+32)/stride))
  const cut=floor((z+.22)/stride)
  for(;j>=cut;j--){
   const row=rows[j],depth=row.z-z
   if(pending&&depth<d)guest()
   if(depth<=.23)break
   const k=focus/depth,y=1.5*k
   const wind=.033*sin(motion*1.46+row.z*.64)+.013*sin(motion*3.2+row.z*.68)
   const side=depth*tan+1.24
   const dist=min(7,floor(max(0,depth-7)*.38))
   const from=max(0,ceil((x-side-row.left)/tile))
   const end=min(row.cells.length-1,floor((x+side-row.left)/tile))
   for(let q=from;q<=end;q++){
    const {x:base,kind,size}=row.cells[q],u=base-x
    const breeze=wind+.042*sin(motion*2.03+base*.8+row.z*.34)
    if(depth>8.6){
     const a=tile+.66,shh=sh*a/sw
     stamp(buffer,W,H,clump[kind][dist],
      center+(u-.5*a+breeze)*k,y-(shh-.074)*k*size,a*k,shh*k*size,0,.33+dist*.047)
    }else{
     for(const [dx,dy,height,id] of groups[kind]){
      const wx=u+dx,hh=height*size*min(1,.56+.36*depth)
      const span=height*aw/ah*(.42+.58*size)
      if(abs(wx)>depth*tan+span*.5+.18||y-hh*k>H+18)continue
      const a=(breeze+.019*sin(id+motion*2.1+dx*3))*k
      const sx=center+wx*k,sy=y+dy*k,high=hh*k
      stamp(buffer,W,H,flower[id],sx-span*k*.5,sy-high,span*k,high,a,0)
     }
    }
   }
  }
  if(pending)guest()
  show()
  c.globalAlpha=1
  if(!figure||!mark.visible)box(c,drift,0,top,w,.30*h)
  for(const [u,v,j,m] of pollen){
   const fx=((1+u-x*.035*j+motion*.012*j)%1)*w,fy=(.23+.76*((1+v+sin(motion*.62+j*41)*.034-z*.011*m)%1))*h
   c.globalAlpha=.28+.45*(.5+.5*sin(motion*3+j*17))
   box(c,'#fffed6',fx,fy,1.15+m*1.9,1.15+m)
  }
  c.restore()
  return mark
 }
}
