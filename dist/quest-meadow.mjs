// The far side of the well. Distances in the garden are in metres, not screen
// space. Stems and their smaller, distant impostors share the same seed.
const {abs,sin,cos,atan2,sqrt,exp,min,max,round,floor,ceil,PI}=Math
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
function* horizon(){
 const w=1536,h=264,noise=noiseMap(),r=random(909)
 const hills=layer(w,h)
 const blue=hills.createImageData(w,h),rock=hills.createImageData(w,h),wood=hills.createImageData(w,h)
 const rgb=(out,i,a,b,c)=>{out[i]=a;out[i+1]=b;out[i+2]=c;out[i+3]=255}
 const ridge=[[-700,45],[-562,102],[-504,138],[-439,78],[-364,63],[-301,38],[-257,59],[-184,47],[-140,59],[-124,50],[-101,86],[-72,98],[-56,135],[-32,137],[-21,116],[-2,112],[18,128],[45,125],[53,113],[66,141],[87,130],[97,110],[114,124],[130,126],[145,77],[158,84],[171,62],[185,86],[209,72],[226,85],[267,54],[298,37],[342,56],[397,121],[439,138],[507,77],[578,112],[665,68],[842,38]]
 let anchor=0
 const lower=new Float32Array(w)
 for(let i=0;i<w;i++){
  if(i&&!(i%48))yield
  const x=i-w*.5,u=x/512
  for(let j=0;j<h;++j){
   const t=j/h,v=(.66-t*1.35)**2*.65+t*1.48-.68
   const a=noise(x*.009+3,v*10),b=noise(x*.024+a*.56,v*38),d=noise(x*.053+b*.58,v*69)
   const f=a*.54+b*.255+d*.125+noise(x*.123,v*156)*.08
   const white=smooth((f-.436)*4.4)*.58
   const light=exp(-10*(u+.46)**2-12*(v-.32)**2)
   const shine=light*32+5*(r()-.5)
   rgb(blue.data,(j*w+i)*4,
    mix(106+101*t,242+9*v,white)+shine,
    mix(130+88*t,235+13*v,white)+shine*.91,
    mix(195+42*t,250,white)+shine*.53)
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
 hills.putImageData(wood,0,0)
 for(let i=0;i<970;i++){
  const x=floor(r()*w),y=h-(r()**2)*44
  if(y<lower[x]+2)continue
  const size=1+7*r()
  poly(hills,r()<.57?'#334c4973':'#4e66455d',x-size*.31,y,x,y-size,x+size*.37,y)
 }
 const trees=hills.getImageData(0,0,w,h).data
 // Paint mist into the foothills without covering the cliffs behind them.
 for(let y=200;y<h;y++)for(let i=y*w*4,end=i+w*4;i<end;i+=4){
  if(!trees[i+3])continue
  const a=(y-200)*.53/64
  trees[i]=mix(trees[i],255,a);trees[i+1]=mix(trees[i+1],229,a);trees[i+2]=mix(trees[i+2],236,a)
 }
 // Slightly different azimuth and perspective on the reverse side of
 // each range. Crossfade only where both samples carry terrain. The
 // silhouette is continuous across the join even with a steep ridge.
 function* wrap(src,bias,shape){
  const span=1280,pixels=new Uint32Array(span*h*2)
  const source=new Uint32Array(src.buffer)
  for(let x=0;x<span*2;x++){
   if(x&&!(x%384))yield
   const phase=x*PI/span
   const i=x%span+128+round(bias*(.5+.44*cos(phase)+.4*sin(phase)))
   const edge=min(x%span,span-x%span)
   const ref=i+(x%span<span/2?span:-span)
   const blend=.5*smooth((66-edge)/66)
   let ay=0,by=0
   if(blend){
    while(ay<h-1&&!source[ay*w+i])ay++
    while(by<h-1&&!source[by*w+ref])by++
   }
   // A lower, broken ridge faces the way back. Its silhouette differs
   // from the vertical limestone cliff surrounding the citadel.
   const change=!shape||x>=span?0:sin(phase)**2
   const stretch=1+change*(shape===1?.72+.41*sin(phase*11)+.22*cos(phase*5):.05+.29*cos(phase*7))
   const dy=round((by-ay)*blend)
   for(let y=ay+dy;y<h;y++){
    const sy=h-1-round((h-1-y)*stretch)-dy
    if(sy<0)continue
    const a=source[min(sy,h-1)*w+i]
    if(!blend||!a){
     pixels[y*span*2+x]=a
    }else{
     const b=source[min(sy+by-ay,h-1)*w+ref]
     pixels[y*span*2+x]=b?0xff000000|mix(a&255,b&255,blend)|mix(a>>8&255,b>>8&255,blend)<<8|mix(a>>16&255,b>>16&255,blend)<<16:a
    }
   }
  }
  return pixels
 }
 return [yield* wrap(blue.data,-42,0),yield* wrap(rock.data,45,1),yield* wrap(trees,-40,2)]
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

// Three fixed landmarks. Bake the stonework once under the horseback ride.
// Their different depths separate the fortresses as the player moves sideways.
export const gate={x:-8,z:87}
export const planter={x:gate.x,z:gate.z-4.8}
function highCourt(){
 const c=layer(960,480),rand=random(458)
 const wall=(x,y,w,h)=>{
  const stone=c.createLinearGradient(x,y,x+w,y)
  ;['#fff3cd','#eed6ba','#c9b2ad','#98889b'].forEach((col,i)=>stone.addColorStop(i/3,col))
  box(c,stone,x,y,w,h)
  for(let j=0;j<h;j+=5){
   for(let k=rand()*10;k<w-2;k+=10+rand()*5)
    box(c,rand()<.5?'#843a4822':'#fffce333',x+k,y+j,min(w-k,3+rand()*9),3)
  }
  box(c,'#67506a',x-5,y,w+10,5);box(c,'#ffe6b6',x-7,y-6,w+14,7)
  for(let k=-4;k<w;k+=12)box(c,'#fff0cb',x+k,y-13,7,8)
 }
 const lancet=(x,y,w,h)=>{
  poly(c,'#4c3a56',x-w,y+h,x-w,y+w,x,y-w,x+w,y+w,x+w,y+h)
  box(c,'#fcbe71',x-w+1,y+w,w*.8,h-w)
  box(c,'#ffedc1',x-w-2,y+h,2*w+4,2)
 }
 function spire(x,y,w,base){
  const peak=y-w*1.8
  wall(x-w*.5,y,w,base-y)
  for(let row=y+12;row+21<base;row+=42){
   for(let i=-1;i<=1;i++)lancet(x+i*w*.29,row,w*.063,16)
   box(c,'#85637c88',x-w*.52,row+24,w*1.04,2)
  }
  const roof=w*.68
  poly(c,'#522d4d',x-roof,y-8,x-w*.32,y-w*.58,x,peak,x+w*.32,y-w*.58,x+roof,y-8)
  poly(c,'#cc584f',x-roof,y-8,x-w*.32,y-w*.58,x,peak,x+.12*w,y-8)
  poly(c,'#ffbe76',x-roof,y-8,x-w*.32,y-w*.58,x,peak,x-w*.22,y-w*.58,x-w*.4,y-8)
  poly(c,'#922e47',x+.12*w,y-8,x,peak,x+w*.21,y-w*.62,x+.46*w,y-8)
  for(let i=1;i<5;i++)box(c,'#51153855',x-roof*.72*(1-i*.16),y-8-i*w*.24,roof*1.44*(1-i*.16),2)
  box(c,'#56314c',x-1,peak-26,2,30);dot(c,'#fbd983',x,peak-26,3)
  poly(c,'#19524e',x+1,peak-24,x+17,peak-22,x+37,peak-14,x+24,peak-14,x+32,peak-9,x+1,peak-13)
 }
 for(const [x,y,w] of [[262,306,29],[340,216,47],[643,251,57],[689,298,32],[533,165,45],[455,175,73],[394,230,41]])spire(x,y,w,453)
 wall(328,279,300,169)
 for(let i=0;i<12;i++)lancet(341+i*25,301,5,30)
 spire(314,266,62,461);spire(616,288,64,457)
 wall(196,367,562,99)
 for(let i=0;i<23;i++)lancet(211+i*24,389,5,44)
 wall(413,303,134,160)
 for(const x of [224,736,403,557])spire(x,x===224||x===736?345:294,47,472)
 // Recessed ogee arch, brass portcullis, emerald keystone.
 for(let i=0;i<4;i++){
  const r=49-i*4,y=367+i*5
  poly(c,['#82667e','#fff0c9','#983e41','#2c233a'][i],480-r,467,480-r,y+42,480-r*.7,y+18,480,y,480+r*.7,y+18,480+r,y+42,480+r,467)
 }
 for(let k=-3;k<=3;k++)box(c,'#ba8767',479+k*9,391+6*abs(k),2,28-4*abs(k))
 box(c,'#986566',444,415,72,3)
 for(let k=0;k<3;k++)dot(c,['#73415a','#ebb86a','#15474d'][k],480,338,23-k*3)
 for(let k=0;k<8;k++){
  const a=k*PI*.25
  dot(c,'#fed684',480+sin(a)*11,338+cos(a)*11,3)
 }
 poly(c,'#bcffca',480,328,487,338,480,348,473,338)
 for(const x of [392,546]){
  poly(c,'#245754',x,339,x+22,339,x+22,420,x+11,434,x,420)
  poly(c,'#ffd379',x+11,352,x+18,366,x+11,380,x+4,366)
 }
 // Staggered cypresses soften the join into the sea of flowers.
 for(let i=0;i<700;i++){
  const side=i%2?1:-1,d=51+rand()*405,x=480+side*d,y=446+rand()*33
  const r=4+rand()*16,w=r*(1.62+rand()*1.6)*min(1,(465-d)/86)
  const tint=['#2c4651','#486052','#577445','#819355'][i%4]
  dot(c,tint,x,y-r*.52,r*.8,r*.88)
  for(let j=0;j<8;j++){
   const size=r*(1-j*.094),v=y-w*j*.115
   dot(c,tint,x,v,size,size*1.2)
   dot(c,'#e6e99440',x-size*.7,v-size*.6,size*.27,size*.33)
  }
 }
 return c.canvas
}
function courtView(tower,castle){
 return function draw(c,w,h,y,f,x,z,sa,ca,t,portal){
  for(const [X,Z,span,sprite] of [[-49,125,37,castle],[38,117,42,castle],[gate.x,gate.z,36,tower]]){
   const d=(X-x)*sa+(Z-z)*ca
   if(d<2)continue
   const scale=f/d,mid=w*.5+scale*((X-x)*ca-(Z-z)*sa),size=span*scale
   if(mid+size*.5<0||mid-size*.5>w)continue
   const height=size*sprite.height/sprite.width
   const foot=y+scale*eye
   c.save();c.globalAlpha=clipDepth(d)
   if(X>0){c.translate(2*mid,0);c.scale(-1,1)}
   c.drawImage(sprite,mid-size*.5,foot-height,size,height)
   if(sprite===tower){
    portal?.(c,mid,foot,size/960)
    c.fillStyle='#3d3050'
    for(let j=0;j<7;j++){
     const dx=mid+size*(.26*sin(t*.155+j*.09)+.075*cos(j*3))
     const dy=foot-height*(.79+.09*sin(t*.58+2*j)+j*.043)
     const beat=.22+.36*sin(t*4.55+j*7),a=scale*(.21+.09*sin(3*j))
     poly(c,'#403149',dx-a,dy-a*beat,dx,dy,dx+a,dy-a*beat,dx,dy+a*.26)
    }
   }
   c.restore()
  }
 }
}
function clipDepth(d){return .98-.52*sat((d-29)/90)}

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
function* garden(royal){
 const r=random(551),stalk=layer(aw*count,ah)
 const palette=royal?[
  ['#14534a','#2eb277','#79ffd3','#dbfff0'],
  ['#296142','#79ce55','#c8ff8a','#f4ffcd'],
  ['#1f594c','#48bc81','#83eab9','#efffd1'],
  ['#337e48','#64ce60','#a5f06e','#eaffc7'],
  ['#1c4f42','#319b60','#5df299','#cdfebd'],
  ['#286449','#43ba86','#7df3b3','#bbffdf'],
  ['#236244','#6cad40','#a9f969','#dcffbf'],
  ['#47745b','#79c790','#d8ffc1','#f5ffdc']
 ]:[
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
  yield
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
  // Foxgloves,  with a darker throat under each hanging bell.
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
  if(k%4===0)yield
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

// The panoramic environment consists of concentric cylinders. Each eye ray
// intersects a different point on the cloud, limestone and wooded rings.
// Interpolating the intersections over short scanline runs saves doing three
// inverse trigonometric operations for every fragment.
function mountains(pixels,W,H,f,ox,oy,sx,sz,origin,yaw,x,z,pan,motion){
 const [sky,rock,hill]=pan,span=2560,perRad=span/(PI*2)
 const chunk=16,wind=span+(motion*1.56)%span,base=span*2.75+(yaw%(2*PI))*perRad
 let cloud=0,cliff=0,wood=0,alt=0,hc=0,hw=0
 for(let j=0;j<min(H,ceil(origin));j++){
  const dv=(j+.5-oy)/f,d=sz+dv*sx,dy=sx-dv*sz
  for(let i=0;i<W+chunk;i+=chunk){
   const lateral=(i+.5-ox)/f,len=sqrt(lateral*lateral+d*d),u=atan2(lateral,d)
   const angle=yaw+u,sa=sin(angle),ca=cos(angle),bearing=base+perRad*u
   const along=x*sa+z*ca,side=perRad*(x*ca-z*sa),height=496*dy/len
   const a=bearing+wind,b=bearing+side/870,m=bearing+side/380
   const v=263-atan2(dy,len)*166,jc=263-height*(1-along/870),jm=263-height*(1-along/380)
   if(i){
    const da=(a-cloud)/chunk,db=(b-cliff)/chunk,dm=(m-wood)/chunk
    const dv=(v-alt)/chunk,dc=(jc-hc)/chunk,dw=(jm-hw)/chunk
    let index=j*W+i-chunk,end=j*W+min(i,W)
    for(;index<end;index++){
     const pixel=(hw>144&&hill[(hw|0)*span+(wood|0)%span])||
      (hc>98&&rock[(hc|0)*span+(cliff|0)%span])||sky[(alt|0)*span+(cloud|0)%span]
     pixels[index]=pixel
     cloud+=da;alt+=dv;cliff+=db;hc+=dc;wood+=dm;hw+=dw
    }
   }
   cloud=a;cliff=b;wood=m;alt=v;hc=jc;hw=jm
  }
 }
}
// Draw a view-facing tuft with the top and bottom separately projected,
// including their shift to the side as the player looks down or up.
function stem(dest,W,H,card,x0,x1,y0,y1,width,wind,crop){
 const lo=max(0,round(y0)),hi=min(H,round(y1-(y1-y0)*crop))
 if(hi<=lo||width<.75)return
 const {w:sw,h:sh,pixels,left,right}=card
 const size=max(1,round(width)),du=sw/size,dv=sh/(y1-y0),dd=(x1-x0-wind)/(y1-y0)
 const start=x0+wind-size*.5
 for(let j=lo;j<hi;j++){
  const y=j+.5-y0,v=min(sh-1,max(0,y*dv|0))
  const x=round(start+dd*y),a=max(0,x+round(left[v]/du)),b=min(W,x+round(right[v]/du))
  let k=j*W+a,u=(a-x+.5)*du,offset=v*sw
  for(let i=a;i<b;i++,k++,u+=du){
   const p=pixels[offset+(u|0)]
   if(p)dest[k]=p
  }
 }
}
const eye=1.5,step=.055,limit=32
// Quickly order the handful of visible hillsides of flowers. Grouping by
// depth lets the stranger stand between the rear and foreground rows.
function queue(){
 const head=new Int32Array(ceil((limit+3)/step)),next=new Int32Array(9500),cards=[]
 const buffer=new Float32Array(next.length*7)
 let size=0
 function push(depth,card,a,b,y0,y1,w,wind,crop){
  const slot=floor(depth/step)
  if(size>=next.length)return
  const index=size*7
  buffer[index]=a;buffer[index+1]=b;buffer[index+2]=y0;buffer[index+3]=y1
  buffer[index+4]=w;buffer[index+5]=wind;buffer[index+6]=crop;cards[size]=card
  next[size]=head[slot];head[slot]=size++
 }
 function render(pixels,W,H,d,guest){
  const slot=max(-1,floor(d/step))
  for(let i=head.length-1;i>=0;i--){
   if(guest&&slot===i)guest()
   for(let j=head[i];j>=0;j=next[j]){
    const n=j*7
    stem(pixels,W,H,cards[j],buffer[n],buffer[n+1],buffer[n+2],buffer[n+3],buffer[n+4],buffer[n+5],buffer[n+6])
   }
  }
 }
 return {push,render,reset(){size=0;head.fill(-1)}}
}
function* bake(royal){
 const pan=yield* horizon()
 const castle=citadel(),court=royal?courtView(highCourt(),castle):null
 const {flower,clump,groups}=yield* garden(royal)
 const r=random(796)
 // Stable world coordinates for every root. There are no animated rows
 // following the camera as it turns past the starting point.
 const rows=[]
 for(let j=0;j<(royal?433:338);j++){
  if(!(j%72))yield
  const z=-57+(j+r()*.65)*stride,left=-58-r()*tile
  const path=royal?z*gate.x/planter.z+.53*sin(z*.43)*(1-smooth((z-64)/12)):z*.174+1.32*sin(z*.4),cells=[]
  for(let i=0;i<68;i++){
   const x=left+i*tile,u=abs(x-path),v=(x-4)**2+(z-24)**2
   const free=max(1-smooth((u-.25)/.94),royal?0:1-smooth((v-2.1)/4.3))
   const potDistance=royal?(x-planter.x)**2+(z-planter.z)**2:Infinity
   const size=(1-free*(.32+r()*.22))*(royal?(.16+.84*smooth((potDistance-2.3)/10))*(1-.65*free*smooth((z-67)/13)):1)
   cells.push({kind:floor(r()*36),x,size,jitter:(r()-.5)*stride})
  }
  rows.push({z,left,cells})
 }
 const rng=random(230),noise=noiseMap(),grass=new Uint32Array(256*256)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const n=noise(i*.12,j*.26)*.54+noise(i*.37,j*.51)*.32+rng()*.14
  const v=n*n*49|0
  grass[j*256+i]=0xff132910+v*0x010201
 }
 const pollen=Array.from({length:54},()=>[r(),r(),r(),r()])
 const field=new Uint32Array(256)
 const tones=royal?[[0,102,160,114],[.04,131,200,117],[.09,80,170,89],[.17,73,141,62],[.42,39,71,33],[1,20,46,22]]:[[0,177,131,128],[.04,209,140,161],[.09,176,112,137],[.17,105,132,66],[.42,39,71,33],[1,20,46,22]]
 for(let i=0,j=0;i<256;i++){
  if(tones[j+1][0]<i/255)j++
  const a=tones[j],b=tones[j+1],p=(i/255-a[0])/(b[0]-a[0])
  field[i]=0xff000000|mix(a[1],b[1],p)|mix(a[2],b[2],p)<<8|mix(a[3],b[3],p)<<16
 }
 return {pan,castle,court,flower,clump,groups,rows,grass,pollen,field}
}
// Incremental baking can run under the ride, without any off-screen
// animation loops or pending tasks after the user leaves the chapter.
export function prepareMeadow(royal=false){
 const builder=bake(royal)
 let cache
 function step(){
  if(!cache)cache=builder.next().value
  return !!cache
 }
 return {step,finish(){while(!step()){}return cache}}
}
export function makeMeadow(canvas,prepared=prepareMeadow()){
 const c=canvas.getContext('2d'),q=queue()
 const {pan,castle,court,flower,clump,groups,rows,grass,pollen,field}=prepared.finish()
 let cw=0,ch=0,stage,patch,pixels
 return function draw(t,x,z,reduced=false,figure,yaw=0,pitch=0,actorX=4,actorZ=24,portal){
  const w=canvas.width,h=canvas.height,motion=reduced?0:t
  const density=min(1,sqrt(227000/(w*h))),W=max(1,round(w*density)),H=max(1,round(h*density))
  const f=max(W*.39,min(H*.94,W*1.4)),ox=.5*W,oy=.48*H
  const sa=sin(yaw),ca=cos(yaw),si=sin(pitch),co=cos(pitch)
  const origin=oy+f*si/co,border=max(0,min(H,ceil(origin)))
  if(cw!==W||ch!==H){
   cw=W;ch=H
   stage=layer(W,H);patch=stage.createImageData(W,H);pixels=new Uint32Array(patch.data.buffer)
  }
  c.save();c.imageSmoothingEnabled=true
  mountains(pixels,W,H,f,ox,oy,si,co,origin,yaw,x,z,pan,motion)
  // Horizontal ray intersections with the grass. Far blades merge into
  // a band of colour before the first few rows of individually drawn bells.
  for(let j=border;j<H;j++){
   const slope=(j+.5-origin)*co/f,d=eye*(co+(j+.5-oy)*si/f)/slope
   if(slope<.206){pixels.fill(field[min(255,slope*460|0)],j*W,(j+1)*W);continue}
   const k=48*eye/(f*slope),dx=ca*k,dz=-sa*k
   let u=48*(x+d*sa)-dx*ox,v=48*(z+d*ca)-dz*ox
   for(let i=0;i<W;i++,u+=dx,v+=dz)pixels[j*W+i]=grass[((floor(v)&255)<<8)+(floor(u)&255)]
  }
  // Project the towers from their single permanent location.
  const tx=-12.3-x,tz=172-z,depth=tx*sa+tz*ca,side=tx*ca-tz*sa
  function palace(){
   if(court)return court(c,w,h,origin*h/H,f*w/(W*co),x,z,sa,ca,motion,portal)
   if(depth<=1||abs(side)>ox*depth*co/f+25)return
   const width=39*f*w/(depth*co*W),cx=(ox+f*side/(depth*co))*w/W
   const y=origin*h/H
   c.globalAlpha=.9;c.drawImage(castle,cx-width*.5,y-width*.59,width,width*.61);c.globalAlpha=1
  }
  // Position is returned in canvas pixels for the label and dialogue.
  const dx=actorX-x,dz=actorZ-z,d=dx*sa+dz*ca,u=dx*ca-dz*sa
  const depthFit=max(d,f*1.87/(.58*H))
  const k=f/max(.1,d*co),base=max(.1,depthFit*co-eye*si),head=max(.1,depthFit*co+.37*si)
  const px=d<=.08?(u<0?-w:2*w):(ox+k*u)*w/W
  const ph=d>.08?min(.84*H,f*(eye/base+.37/head)/co)*h/H:0
  const feet=(origin+eye*f/(base*co))*h/H
  const mark={x:px,y:feet,h:ph,visible:ph>0&&px>-.22*ph&&px<w+.22*ph&&feet>0&&feet-ph<h}
  q.reset()
  const slope=ox/f,row0=max(0,floor((z+57-limit-1)/stride)),row1=min(rows.length-1,ceil((z+57+limit+1)/stride))
  for(let j=row0;j<=row1;j++){
   const row=rows[j],dz=row.z-z
   const wind=.033*sin(motion*1.46+row.z*.64)+.013*sin(motion*3.2+row.z*.68)
   const from=max(0,ceil((x-limit-1-row.left)/tile)),end=min(row.cells.length-1,floor((x+limit+1-row.left)/tile))
   for(let i=from;i<=end;i++){
    const cell=row.cells[i],dx=cell.x-x,vz=dz+cell.jitter
    const d=dx*sa+vz*ca,u=dx*ca-vz*sa
    if(d<-.8||abs(u)>d*co*slope+2.4)continue
    const distance=dx*dx+vz*vz
    if(distance>limit*limit)continue
    const {kind,size}=cell
    if(court&&row.z+cell.jitter>gate.z-.65&&abs(cell.x-gate.x)<22)continue
    const breeze=wind+.042*sin(motion*2.03+cell.x*.8+row.z*.34)
    if(distance>8.6*8.6){
     if(d<1||abs(u)>d*co*slope+1.7)continue
     const dist=min(7,floor(max(0,sqrt(distance)-7)*.38))
     const broad=tile+.66,high=sh*broad/sw*size
     const a=eye+.074*size,b=a-high
     const p=f/(d*co-b*si),m=f/(d*co-a*si)
     const top=origin+b*p/co
     if(top>=H)continue
     q.push(d,clump[kind][dist],ox+(u+breeze)*p,ox+(u+breeze)*m,top,origin+a*m/co,broad*p,0,.33+dist*.047)
    }else{
     const g=groups[kind]
     for(let n=0;n<g.length;n++){
      const [root,heightShift,height,id]=g[n]
      const off=.13*sin(id*35+root*17)
      const dep=d+root*sa+off*ca,pos=u+root*ca-off*sa
      if(dep<.22||abs(pos)>dep*slope*co+.81)continue
      // Stems along the guardian's stride part instead of masking its head.
     const clearance=court?min(.33+.67*smooth(((cell.x+root-actorX)**2+(row.z-actorZ)**2-1.55)/4),
       1-smooth((row.z-77)/4)*(1-smooth((abs(cell.x+root-planter.x)-1.64)/.92))):1
     if(clearance<.09)continue
     const hh=height*size*clearance*min(1,.56+.36*dep),a=eye+heightShift,b=a-hh
      const p=f/max(.1,dep*co-b*si),top=origin+b*p/co
      if(top>=H)continue
      const m=f/max(.1,dep*co-a*si)
      const span=height*aw/ah*(.42+.58*size),wind=breeze+.019*sin(id+motion*2.1+root*3)
      q.push(dep,flower[id],ox+pos*p,ox+pos*m,top,origin+a*m/co,span*p,wind*p,0)
     }
    }
   }
  }
  function show(y){
   if(y>=H)return
   stage.putImageData(patch,0,0,0,y,W,H-y)
   c.drawImage(stage.canvas,0,y,W,H-y,0,y*h/H,w,(H-y)*h/H)
  }
  function haze(){
   const y=origin*h/H,l=f*.33*h/H
   if(y>h||y+l<0)return
   const start=court?y-.24*l:y
   const drift=c.createLinearGradient(0,start,0,y+l)
   if(court){
    drift.addColorStop(0,'#a6daae00');drift.addColorStop(.22,'#d0e9b339')
    drift.addColorStop(1,'#aaffe200');box(c,drift,0,start,w,l+y-start);return
   }
   drift.addColorStop(court?.19:0,'#ae7e8a65');drift.addColorStop(.22,'#d18cac44')
   drift.addColorStop(.57,'#cf95aa28');drift.addColorStop(1,'#ee9fb500')
   box(c,drift,0,start,w,l+y-start)
  }
  let pending=!!figure&&mark.visible
  if(court){
   show(0);palace();haze();pixels.fill(0,border*W)
   // Trapezoid in the ground plane, running under the planter to the gate.
   // It narrows at the foot of the tower instead of landing on the horizon.
   if(z>57){
    const point=(X,Z,dy=0)=>{
     const depth=(X-x)*sa+(Z-z)*ca;
     if(depth<.05)return null;
     const a=f/(depth*co);
     return [(ox+a*((X-x)*ca-(Z-z)*sa))*w/W,(origin+a*(eye-dy))*h/H]
    }
    c.save();c.globalAlpha=smooth((z-57)/13);
    const a=gate.x;
    for(let j=0;j<19;j++){
     const d=gate.z-.47*j;
     if(d<z-.46)continue;
     const q=[point(a-1.43,d,j<3?.36-j*.12:0),point(a+1.43,d,j<3?.36-j*.12:0),
      point(a+1.43,d-.48,j<3?.36-j*.12:0),point(a-1.43,d-.48,j<3?.36-j*.12:0)];
     if(!q.every(Boolean))continue;
     poly(c,j%2?'#ceb29e':'#c0a697',...q.flat());
     if(j<3){
      const front=(xx,dy)=>point(xx,d-.48,.36-j*.12-dy);
      const l=front(a-1.43,.121),r=front(a+1.43,.121);
      if(l&&r){
       poly(c,'#825f5a',...q[3],...q[2],...r,...l);
       const line=(u,v,tint)=>{
        if(!u||!v)return;
        c.strokeStyle=tint;c.beginPath();c.moveTo(...u);c.lineTo(...v);c.lineWidth=1.2;c.stroke()
       };
       line(front(a-1.43,.022),front(a+1.43,.022),'#543d4d');
       line(front(a-1.43,.045),front(a+1.43,.045),'#d29870');
       for(let i=0;i<3;i++){
        const xx=a-1.08+i*.82+(j%2)*.39;
        line(front(xx,.049),front(xx,.12),'#513842');
        line(point(xx,d,.36-j*.12),front(xx,0),'#9b7e79');
       }
       line(q[0],q[1],'#ffdfae');
      }
     }
     c.beginPath();c.moveTo(...q[2]);c.lineTo(...q[3]);c.strokeStyle='#59405488';c.lineWidth=1;c.stroke();
     for(let i=0;i<3;i++){
      const xx=a-1.14+i*.92+(j%2)*.35;
      const b=point(xx,d-.035),f=point(xx,d-.446);
      if(b&&f&&j>=3){c.beginPath();c.moveTo(...b);c.lineTo(...f);c.strokeStyle='#60445c4a';c.stroke()}
     }
    }
    c.restore()
   }
  }
  function guest(){
   if(court)show(border)
   else{show(0);palace();haze()}
   pixels.fill(0,border*W);pending=false
   dot(c,'#1208274c',px,feet,.159*ph,.027*ph)
   c.save();figure(c,px,feet,ph);c.restore()
  }
  if(pending&&d>limit)guest()
  q.render(pixels,W,H,d,pending?guest:null)
  if(pending)guest()
  if(court||figure&&mark.visible)show(border)
  else{show(0);palace();haze()}
  for(const [u,v,j,m] of pollen){
   const angle=(u-.5)*2*PI-yaw
   const d=cos(angle),up=.11+.52*sin(2*PI*v+sin(motion*.63+41*j)*.1)
   const depth=co*d+si*up
   if(depth<.32)continue
   const sx=(ox+(sin(angle)+.05*sin(motion*.48+17*j))*f/depth)*w/W
   const sy=(oy+(si*d-up*co)*f/depth)*h/H
   c.globalAlpha=.28+.45*(.5+.5*sin(motion*3+j*17))
   box(c,'#fffed6',sx,sy,1.15+m*1.9,1.15+m)
  }
  c.restore()
  return mark
 }
}
