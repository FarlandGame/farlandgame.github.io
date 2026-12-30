import {diadem,blade} from './grove-regalia.mjs'
import {makeTail} from './quest-tail.mjs?v=50'
// A side-on gallop, drawn in the same alphabet as the Glasswood.
// One sample per letter. Separate glyph and cloth colours keep the joints
// connected even when the display is narrower than the source raster.
const {PI,sin,cos,min,max,abs,floor,hypot,atan2}=Math,turn=2*PI
const mix=(a,b,t)=>a+t*(b-a),sat=x=>max(0,min(x,1))
function ease(a,b,t){const u=sat((t-a)/(b-a));return u*u*(3-2*u)}
const W=123,H=65,CW=8,CH=11,S=CW/2.75,OX=70,OY=60
const canvas=(w,h)=>{
 const v=document.createElement('canvas')
 v.width=w;v.height=h
 return v.getContext('2d',{willReadFrequently:true})
}
const glyphs='.:+x/%o#@8$01{7><*&='.split('')
// Normalized swing data. Every row gives the horizontal and vertical
// offsets of the toe, fetlock, knee or hock, elbow or stifle, in that
// order. The first quarter of a stride is the planted backsweep.
const fore=[
 [35,0, 26,10,19,41, -1,71],
 [0,0, -4,11,1,40, -12,69],
 [-35,0, -34,11,-22,41, -20,71],
 [-48,14, -39,19,-13,39, -15,69],
 [-30,33, -21,35,8,50, -15,70],
 [-3,46, 9,46,31,61, -3,72],
 [33,38, 45,38,43,56, 9,71],
 [50,16, 47,27,35,46, 9,74]
]
const hind=[
 [32,0, 24,11,6,37, 32,60],
 [-4,0, -9,10,-15,40, 17,66],
 [-39,1, -42,12,-32,43, 3,69],
 [-62,14, -60,26,-42,50, -6,70],
 [-59,20, -49,30,-39,57, -5,68],
 [-21,25, -13,33,-23,53, 10,65],
 [19,24, 20,35,-4,50, 29,65],
 [45,15, 39,25,13,45, 37,63]
]
function at(keys,idx,t) {
 const u=t*8,i=floor(u),f=u-i
 const a=keys[(i+7)%8][idx],b=keys[i%8][idx],c=keys[(i+1)%8][idx],d=keys[(i+2)%8][idx]
 if(i<2&&idx===1)return 0
 return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*b-3*c+d-a)))
}
export function makeHorse(crowned=false){
 const a=canvas(W,H),frame=canvas(W*CW,H*CH),out=frame.createImageData(W*CW,H*CH)
 const atlas=canvas(CW*glyphs.length,CH)
 atlas.font='bold 10px monospace';atlas.fillStyle='#fff';atlas.textAlign='center';atlas.textBaseline='middle'
 glyphs.forEach((v,i)=>atlas.fillText(v,(i+.5)*CW,CH*.5))
 const pixels=atlas.getImageData(0,0,CW*glyphs.length,CH).data
 const stamps=glyphs.map((_,i)=>{
  const glyph=new Uint8Array(CW*CH)
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)
   glyph[y*CW+x]=min(255,pixels[4*((y*glyphs.length+i)*CW+x)+3]*1.6)
  return glyph
 })
 const target=new Uint32Array(out.data.buffer)
 function press(){
  const src=a.getImageData(0,0,W,H).data
  target.fill(0)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const index=y*W+x,j=index*4,alpha=src[j+3]
   if(alpha<31)continue
   const r=src[j],g=src[j+1],b=src[j+2],m=max(r,g,b)
   const gx=x-7,id=abs(gx*7+y*17+gx*y*43+floor(gx*.3))%13
   const isDark=m<85,hot=(r>155&&r>1.25*b),cloth=b>1.45*g
   const base=stamps[hot?11+id%2:isDark?1+id%7:cloth?6+id%12:id<6?11+id%2:4+id%7]
   const weight=isDark?118:cloth?98:78
   const op=min(255,alpha*2)<<24
   let k=(y*CH*W+x)*CW,p=0
   for(let sy=0;sy<CH;sy++){
    for(let sx=0;sx<CW;sx++){
     const light=weight+base[p++]
     const R=4+((r*light)>>8),G=3+((g*light)>>8),B=7+((b*light)>>8)
     target[k++]=op|(min(255,B)<<16)|(min(255,G)<<8)|min(255,R)
    }
    k+=CW*(W-1)
   }
  }
  frame.putImageData(out,0,0)
 }
 // Artwork is expressed with the rider's forward direction on +X and
 // height on +Y. Curves are sampled at the letter centres before shading.
 function grad(x,y,u,v,...colors){
  const g=a.createLinearGradient(x,y,u,v)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 const shapes=new Map()
 function paint(d,col,stroke,width=1.7){
  let p=shapes.get(d)
  if(!p){p=new Path2D(d);shapes.set(d,p)}
  if(col){a.fillStyle=col;a.fill(p)}
  if(stroke){a.strokeStyle=stroke;a.lineWidth=width;a.stroke(p)}
 }
 function dot(x,y,rx,ry,col,angle=0){
  a.fillStyle=col;a.beginPath();a.ellipse(x,y,rx,ry,angle,0,turn);a.fill()
 }
 function line(col,w,...p){
  a.strokeStyle=col;a.lineWidth=w;a.beginPath();a.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)a.lineTo(p[i],p[i+1])
  a.stroke()
 }
 function curve(col,w,x,y,...p){
  a.strokeStyle=col;a.lineWidth=w;a.beginPath();a.moveTo(x,y)
  a.bezierCurveTo(...p);a.stroke()
 }
 function bone(x,y,u,v,rx,rv,col){
  const len=hypot(u-x,v-y)||1,l=(y-v)/len,h=(u-x)/len
  a.fillStyle=col;a.beginPath();a.moveTo(x+l*rx,y+h*rx);a.lineTo(u+l*rv,v+h*rv)
  a.lineTo(u-l*rv,v-h*rv);a.lineTo(x-l*rx,y-h*rx);a.closePath();a.fill()
  dot(x,y,rx,rx,col);dot(u,v,rv,rv,col)
 }
 const feet=Array.from({length:4},()=>[0,0])
 let flow,time,speed,rise,roll,phase,wave,mount,glint,eye,blink,regalia
 function leg(front,near) {
  const X=front?43:-50
  const offset=front?(near?.61:.455):(near?.16:0)
  const t=(phase-offset+2)%1
  const keys=front?fore:hind
  const b=front?(near?[1,0,-3,11,-2,41,-14,67]:[19,0,14,11,10,40,-4,68])
               :(near?[-5,0,-10,11,-13,40,15,66]:[11,0,6,11,1,40,23,66])
  const point=i=>mix(b[i],at(keys,i,t),speed)
  const dx=(near?-4:5)*speed
  const dy=rise+X*roll
  let tx=X+point(0)+dx,ty=max(0,point(1))+(near?0:2)
  const fx=X+point(2)+dx,fy=point(3)+(near?0:2)
  const kx=X+point(4),ky=point(5)+dy*.28
  const ex=X+point(6),ey=point(7)+dy*.79
  const hx=X+(front?3:-1),hy=(front?93:95)+dy
  const ink=near?'#24203d':'#100d23',rim=near?'#b5b9eb':'#464d78',mid=near?'#605b89':'#302950'
  const coat=grad(hx,hy,ex,ey-13,rim,mid,ink,mid,ink)
  bone(hx,hy,ex,ey,front?16:19,front?9:10,coat)
  bone(ex,ey,kx,ky,front?9:10,5.6,ink)
  bone(kx,ky,fx,fy,4.6,3.1,mid)
  bone(fx,fy,tx,ty+5,4.4,4.5,ink)
  line(ink,5,kx-1,ky,fx-1,fy)
  line(rim,3,ex+6,ey+2,kx+4,ky+1,fx+3,fy+3)
  line(mid,3.4,ex+1,ey-5,kx,ky+1)
  dot(kx,ky,5.2,5.7,mid)
  dot(kx+2,ky+1.5,3,2,rim)
  line(near?'#d6c9fe':'#4b5487',2.6,kx+1,ky+3,kx+3,ky+1)
  line('#261842',8.8,fx,fy,kx*.16+fx*.84,ky*.16+fy*.84)
  const metal=near?'#ffc987':'#ac664f'
  line(metal,3,fx-4,fy+2,fx+4,fy+1)
  line(near?'#af7cff':'#4a4580',2.4,fx-3,fy+7,fx+4,fy+5)
  // Hoof rolls over its toe during takeoff.
  const angle=atan2(tx-fx,fy-ty)-.24
  a.save();a.translate(tx,ty+1);a.rotate(angle)
  paint('M-7 0L-5 7 Q-1 10 4 8 L9 1 7 -1 -7 -1',grad(0,0,0,8,'#ffad50','#e67121','#4b3448'))
  line(near?'#fff4ad':'#f29844',3.2,-6,0,7,0)
  a.restore()
  const foot=feet[(near?0:2)+(front?0:1)]
  foot[0]=tx;foot[1]=ty+2
 }
 function trunk(){
  paint('M-70 84 Q-79 103 -68 113 C-58 124 -45 124 -26 119 Q-7 113 18 119 L40 125 Q61 124 65 101 C72 77 61 66 38 65 C12 65 -6 51 -34 69 Q-67 62 -70 84',
   grad(0,58,0,125,'#151329','#19172a','#49496d','#242138','#69638e','#d2e4f4'))
  // Rounded rump and deep flank.
  paint('M-41 62 Q-55 74 -64 75 Q-81 90 -71 111 Q-57 129 -34 116 C-15 106 -32 88 -41 62',
   grad(-69,111,-35,71,'#d5e6ff','#70759a','#383561','#241c3d','#494767'))
  paint('M-58 74 C-49 77 -33 82 -32 102 Q-29 86 -42 76 L-38 69',
   grad(-51,74,-37,103,'#2c2643','#524868','#777fa1'))
  paint('M-69 87 Q-59 89 -52 105 Q-58 86 -65 84Z','#26233b')
  paint('M40 118 C15 106 20 80 38 67 C25 79 27 103 41 105 L58 90 Q62 115 40 118',
   grad(25,100,60,91,'#8c88bc','#555381','#332e53'))
  // Damask saddlecloth, gilt borders, diamond embroidery.
  paint('M-43 115 Q-10 108 24 117 L23 80 Q2 68 -23 70 L-42 75Z',
   grad(-42,85,22,91,'#462893','#8e60d1','#32125e','#7a44de','#412782'),'#262043',3)
  paint('M-39 109L-38 79Q-12 70 21 82',null,'#ffc981',2.4)
  paint('M-33 98 L-26 105 -20 98 -26 88Z','#e6b572')
  paint('M-30 98 L-26 102 -23 98 -26 92Z','#ab54fa')
  paint('M10 115L15 65 23 66 20 115Z','#28162c')
  line('#bf8559',2,13,103,18,65)
  paint('M-36 123 Q-13 115 16 124 Q27 122 19 112 L10 100 -11 101 -20 112 -32 111 Z',
   grad(0,100,0,125,'#381a2c','#5d3247','#311c34','#ad805d'),'#251127',2)
  line('#ffd586',3,-31,120,-15,116,6,118,19,122)
  line('#483052',6,-30,122,-26,112)
  dot(-28,121,5,3.5,'#ffcf8c')
 }
 const locks=['#866e71','#b49780','#c7b390','#ffe9b6','#b2a0a0','#e5dcca','#faf6e7']
 const trace=makeTail()
 function tail(){
  const points=trace(time,phase*turn,speed,roll),beat=phase*turn
  // Lay each lock across the chain's local normal. The darker undercoat
  // links them through the bend, the lit outer locks separate at the tips.
  function strand(q,tip,width,color,split=0){
   a.beginPath()
   for(let j=0;j<=tip;j++){
    const p=points[j],u=p.u
    const fan=3.12+5.6*sin(2.72*u)+u*u*(2+1.5*p.air)
    const free=sin(beat-5.4*u+q*2)*p.air+sin(time*4-4*u+q*4)*.69
    const d=q*fan+u*u*(free*4.3+u*split)+u*2*sin(q*3-u*7+time*2)
    const x=p.x+p.nx*d,y=p.y+p.ny*d
    if(!j)a.moveTo(x,y)
    else a.lineTo(x,y)
   }
   a.lineWidth=width;a.strokeStyle=color;a.stroke()
  }
  strand(0,15,12,'#483549')
  strand(-.64,14,7,'#6f5462')
  strand(.55,14,7,'#927584')
  for(let i=0;i<14;i++){
   const q=i/6.5-1
   const color=q<-.5?locks[i%2]:q<.36?locks[1+i%4]:locks[3+i%4]
   strand(q,13+(i*5%6),i%3?3.2:2.5,color,3*sin(i*7))
  }
  strand(.57,13,2.7,'#ffecbc')
  strand(.97,17,2.3,'#ebd4b8',8)
  strand(-.64,18,2.9,'#b59790',-8)
  strand(-.79,15,2,'#705472',-15)
  // The brass clasp turns with the third link instead of floating above it.
  const p=points[3]
  const band=(col,w)=>line(col,w,p.x-7*p.nx,p.y-7*p.ny,p.x+7*p.nx,p.y+7*p.ny)
  band('#362139',6);band('#e7aa65',3)
  dot(p.x+3*p.nx,p.y+3*p.ny,1.8,1.8,'#fff6ca')
 }
 function neck(){
  // Pivot the head and crest together while the mane trails behind.
  const dip=-speed*(.19+.115*wave)+.016*sin(time*1.9)
  const nod=speed*(.07*sin(phase*turn+.3)-.04)+.018*cos(time*2.9)
  a.save();a.translate(41,99);a.rotate(dip);a.translate(-41,-99)
  paint('M22 118 C46 129 43 157 73 156 Q93 154 82 133 C67 116 70 76 52 70 L30 83 Q51 107 22 118',
   grad(37,131,72,107,'#b6b6df','#4b4e77','#292745','#564d6d','#141327'))
  paint('M41 127 Q53 126 66 144 Q61 124 41 106 Q54 123 41 127',
   grad(43,121,73,136,'#282848','#b6bedd'))
  paint('M37 122 Q54 91 66 94',null,'#211328',8)
  paint('M38 124 Q56 94 67 96',null,'#b49171',3)
  dot(59,98,5,6,'#fad676');dot(59,98,2.7,3.5,'#a152c8')
  for(let i=0;i<20;i++){
   const p=i/19,x=69-33*p,y=157-27*p*p
   const u=sin(time*3-i*.6),w=sin(time*4-i*.3)
   curve(i<4?'#8d7383':locks[(i+2)%7],i<6?5:3,
     x,y,x-16,y+3,x-13-16*speed+6*w,y-16+7*speed,x-18-26*speed+4*u,y-23+18*speed-7*w)
  }
  a.translate(76,145);a.rotate(nod);a.translate(-76,-145)
  // Ears swivel independently.
  const turnEar=sin(time*3.2)*4
  line('#726984',6,79,153,82+turnEar*.4,166)
  line('#e4c7bb',2.6,80,155,84+turnEar*.4,169)
  line('#423e58',7,71,155,66+turnEar,169)
  line('#caa27f',2.6,72,156,65+turnEar,172)
  paint('M65 147 Q66 159 77 157 L92 150 Q93 145 108 129 Q121 121 116 114 Q111 105 105 107 L89 122 Q78 121 70 128 Q63 133 65 147',
   grad(72,126,90,151,'#2a2034','#574a71','#76789a','#b0b8d0'),'#211d33',2)
  dot(77,135,10,11,'#332640')
  paint('M87 128Q87 142 94 139Q89 138 87 128','#222139')
  paint('M85 150 Q93 146 108 129 L112 125 L107 122 91 141Z','#f4dfc1')
  dot(109,117,8.7,7.8,'#574354',.3)
  dot(111,121,3.5,2.7,'#140d1f')
  line('#120b1e',2.2,113,111,105,113)
  dot(87,145,5.6,4.7,'#14071e')
  blink=1-.9*ease(.978,.996,cos(time*2.01))
  dot(87,145,3,2.7*blink,'#ffdcb5')
  for(const [x,y,u,v] of [[72,156,82,127],[103,132,94,117],[79,131,101,115]]){
   line('#230f22',6,x,y,u,v)
   line('#c39f64',2.1,x,y,u,v)
  }
  for(const [x,y] of [[79,131],[101,115],[96,119],[75,145]])dot(x,y,3.5,3.5,'#ffdf90')
  dot(101,115,1.8,1.8,'#583461')
  for(let i=0;i<7;i++){
   const x=74+i
   curve(locks[(i+4)%7],3,x,156,x+7,163,x+14,157,x+17+sin(time*4+i)*3,144+i)
  }
  function anchor(x,y) {
   const u=35+(x-76)*cos(nod)-(y-145)*sin(nod)
   const v=46+(x-76)*sin(nod)+(y-145)*cos(nod)
   return [41+u*cos(dip)-v*sin(dip),99+u*sin(dip)+v*cos(dip)]
  }
  eye=anchor(87,145)
  a.restore()
  return anchor(101,115)
 }
 function mantle(hx,hy){
  for(let j=0;j<13;j++){
   const u=j/12,len=57+17*abs(u-.5)+6*sin(j*2),v=sin(time*5+j*.27)
   const drag=.11+.38*mount+speed*.45
   const x=hx-7-4*u,y=hy+u*6
   const flutter=sin(time*6-1.9+u)*speed
   curve(j===12?'#e4beff':j===11?'#822cd6':j%5===0?'#ac50f1':j%3===0?'#c587ff':'#4e1693',
    j<10?8:3,x,y,x-21,y-16+8*speed+5*v,
    x-8-len*drag*.57,y-38*(1-drag)+10*v-10*flutter,
    x-8-len*drag+4*v-10*u,y-len*(1-drag*.86)+v*8+9*u+9*flutter)
  }
  for(let i=0;i<2;i++){
   const u=sin(time*5+i)
   curve(i?'#852ad7':'#bc73ff',3,hx-6,hy+2,hx-30,hy-1,
    hx-34,hy+u*11,hx-40-speed*45+i*9,hy-16-14*i+18*speed+u*9)
  }
 }
 function rider(bit){
  // Step up with the near boot braced in a stirrup, swing the far leg
  // clear and settle weight into the saddle. Lean with the horse.
  const up=ease(.16,.78,mount),climb=sin(PI*ease(.04,.88,mount)),step=ease(0,.25,mount)
  const hipX=mix(-35,-7,up),hipY=mix(57,122,up)+17*climb+speed*(2+3*wave)
  const lean=.07+climb*.44+.35*speed+.034*wave
  const sx=hipX+37*sin(lean),sy=hipY+37*cos(lean)
  const handX=mix(hipX+14,sx+26+2*wave,step),handY=mix(hipY-3,sy-24-9*climb,step)
  const ex=(handX+sx)*.5-11*step,ey=(handY+sy)*.5-9*step
  // Boot crossing behind the rider.
  if(mount<.65){
   const across=ease(.18,.75,mount),x=mix(-40,-73,across),y=mix(3,112,across)
   bone(hipX,hipY,x+6,(hipY+y)/2,6,5,'#271437')
   bone(x+6,(hipY+y)/2,x,y,5,6,'#433452')
   dot(x+4,y,10,5,'#715682')
  }
  mantle(sx,sy)
  // Front stirrup and greave.
  const kneeX=mix(hipX+5,14,step),kneeY=mix(hipY-25,93+6*up,step)-4*climb
  const footX=mix(hipX+5,0,step),footY=mix(2,74,step)
  bone(hipX,hipY,kneeX,kneeY,9,7,'#261638')
  bone(kneeX,kneeY,footX,footY,6.4,4.8,'#262036')
  line('#927baa',3,kneeX+5,kneeY,footX+4,footY+5)
  dot(kneeX,kneeY,6.7,7.6,'#6f5681');dot(kneeX+2,kneeY+2,4,4,'#ddd7fd')
  dot(footX+3,footY,11,5,'#432d56')
  dot(footX+9,footY,5,4,'#c1b3d7')
  if(up>.13) {
   line('#674b5c',3.8,9,111,4,78)
   line('#d4b274',2.4,3,90,-1,70,11,70,9,85)
  }
  bone(hipX,hipY,sx,sy,12,14,grad(hipX-8,hipY,sx+8,sy,'#461087','#8539dc','#6227b9','#351368'))
  line('#ce9f67',4,hipX-11,hipY+10,sx+11,sy)
  line('#c97ffe',3.5,hipX-11,hipY-3,hipX+14,hipY)
  // Braided reins loop under the jaw.
  const rx=step>0?mix(12,handX,step):12,ry=mix(119,handY,step)
  for(const [col,w] of [['#1b0c27',4.4],['#dbb477',1.7]]){
   curve(col,w,bit[0],bit[1],bit[0]-8,bit[1]-15,rx+26,ry-18,rx,ry)
   curve(col,w,bit[0],bit[1],bit[0]-8,bit[1]-9,rx+22,ry-7,rx,ry)
  }
  bone(sx,sy,ex,ey,7,5,'#402859')
  bone(ex,ey,handX,handY,6,5,'#887ca1')
  for(let j=0;j<=2;j++){
   const f=j*.34
   dot(mix(ex,handX,f),mix(ey,handY,f)+2,4.4,3.2,'#c9b9e8')
  }
  dot(handX,handY,5.5,5.8,'#382444')
  dot(handX,handY+2,4.4,3.5,'#d6b985')
  dot(sx,sy+3,16,9,'#a69ab5')
  dot(sx-5,sy-1,11,10,'#534267')
  line('#e2d7ee',4,sx-14,sy+4,sx-3,sy+7,sx+9,sy+4)
  line('#9884bf',3,sx-14,sy,sx-2,sy+2,sx+7,sy-1)
  // Coif and a narrow dark visor framed by the embroidered hood.
  const hx=sx+6*sin(lean),hy=sy+20
  a.save();a.translate(hx,hy);a.rotate(-lean*.42+.035*wave)
  paint('M-15 -8 C-16 5 -7 17 1 19 Q14 15 15 3 L12 -10 Q0 -18 -15 -8',
   grad(-13,5,13,-4,'#d28eff','#9131ed','#5d1bc0','#361567'),'#a261f1',2)
  paint('M-4 -8 Q-3 7 11 7 Q18 0 13 -10 L3 -12Z','#130924','#bd83ff',3)
  line('#e2b3ff',2.5,-12,8,0,16,10,10)
  dot(4,-2,3,2.9,'#f7dfff')
  dot(13,-2,2,2.4,'#f7dfff')
  line('#a438e3',3.2,-9,-10,4,-13,15,-11)
  a.restore()
  glint=[hx+5,hy-2]
  if(crowned){
   const tilt=lean*.42-.035*wave
   regalia={head:[hx+8*sin(tilt),-hy-8*cos(tilt)],axis:[sin(tilt),-cos(tilt),.23],
     grip:[hipX+4,-hipY-6],tip:[hipX-57,-hipY+17+3*wave]}
  }
 }
 function pose(t,stride,motion,m){
  time=t;speed=motion;mount=m
  flow=sin(1.52*t)
  phase=(stride/turn%1+1)%1
  wave=sin(phase*turn-.5)
  rise=flow*(1-speed)*.9+speed*(-4*cos(phase*turn*2-3.5)+1.1*wave)
  roll=.007*flow+.088*wave*speed
  a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W,H)
  a.setTransform(S/CW,0,0,-S/CH,OX,OY)
  a.lineCap='round';a.lineJoin='round'
  leg(false,false);leg(true,false)
  a.save();a.translate(0,rise);a.rotate(roll);tail();trunk();a.restore()
  leg(false,true);leg(true,true)
  a.save();a.translate(0,rise);a.rotate(roll)
  const bit=neck()
  if(mount>0)rider(bit)
  else{
   curve('#200d29',5,bit[0],bit[1],76,80,41,107,14,119)
   curve('#f2be79',2.5,bit[0],bit[1],76,80,41,107,14,119)
  }
  a.restore()
  press()
 }
 let last=-1,lastMount=-1,lastSpeed=-1,lastStride=-1
 function halo(c,x,y,r,color){
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,'#fffcdf');grad.addColorStop(.22,color+'d0');grad.addColorStop(1,color+'00')
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
 }
 return function draw(c,x,y,scale,t,stride,motion,m,reduced){
  if(reduced){t=0;stride=0;motion=0}
  if(last<0||abs(t-last)>(motion>.06?.016:.029)||lastMount!==m||abs(motion-lastSpeed)>.2||motion>0&&abs(stride-lastStride)>.45){
   pose(t,stride,motion,m)
   last=t;lastSpeed=motion;lastMount=m;lastStride=stride
  }
  c.save();c.translate(x,y);c.scale(scale,-scale)
  function royal(front){
   c.save();c.translate(0,rise);c.rotate(roll);c.scale(1,-1)
   if(front)blade(c,regalia.grip,regalia.tip,t)
   c.translate(...regalia.head);c.scale(1.25,1.25)
   diadem(c,[0,0],regalia.axis,Math.PI/2,t,front);c.restore()
  }
  if(crowned&&mount>0)royal(false)
  c.save();c.scale(1,-1)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
  c.drawImage(frame.canvas,-OX*CW/S,-OY*CH/S,W*CW/S,H*CH/S)
  c.restore()
  if(crowned&&mount>0)royal(true)
  c.globalCompositeOperation='lighter'
  c.save();c.translate(0,rise);c.rotate(roll)
  if(blink>.2)halo(c,eye[0],eye[1],5,'#ffe091')
  if(mount>0)halo(c,glint[0],glint[1],7,'#c438ff')
  c.restore()
  c.font='bold 5px monospace'
  c.scale(1,-1)
  for(let j=0;j<4;j++){
   const [u,v]=feet[j]
   const strength=(j<2?1:.55)*(1-.42*ease(1,29,v))
   const r=10+speed*6+cos(time*17+j)
   const alpha=c.globalAlpha;c.globalAlpha*=strength
   halo(c,u,-v,r,'#ff7d19')
   if(!reduced)for(let i=0;i<7;i++){
    const p=(i*.29+time*2+j*.25)%1
    c.fillStyle=i%2?'#ffc375':'#ff7d31';c.globalAlpha=alpha*strength*(1-p)
    c.fillText(i%2?'0':'1',u-2+8*sin(i*39+j)-p*speed*17,-v-p*(10+13*speed))
   }
   c.globalAlpha=alpha
  }
  c.restore()
 }
}
