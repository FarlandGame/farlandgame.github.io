// Tooth positions in face space. Each socket has its own tip offset, bend and depth.
// The two rows are offset by half a socket so the long tips pass each other.
const {sin,cos,sqrt,abs,min,max,floor,ceil,PI}=Math
const unit=144, width=7, height=2.2
const sat=v=>min(1,max(0,v))
function seed(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
function sheet(w,h,scale=unit){
 const cv=document.createElement('canvas')
 cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)
 return cv.getContext('2d')
}
const roof=[
 [-3.35,.27,.87,.31,-.02],[-3.06,.31,1.05,.44,-.06],[-2.78,.23,.82,.22,-.06],
 [-2.49,.33,1.39,.33,.02],[-2.16,.41,2.13,.37,-.10],[-1.85,.22,.89,.06,.02],
 [-1.57,.32,1.24,.15,-.06],[-1.19,.4,1.46,.11,-.045],[-.83,.3,.85,.1,-.04],
 [-.53,.29,1.13,.03,.032],[-.16,.4,1.26,.055,-.03],
 [.24,.39,1.1,-.03,.005],[.59,.31,1.35,-.12,.06],[.96,.29,.88,-.03,-.01],
 [1.32,.37,1.44,-.2,.073],[1.68,.22,.97,-.11,.03],[2.01,.44,2.09,-.26,.084],
 [2.4,.31,1.18,-.21,.002],[2.68,.23,1.41,-.16,.06],[2.95,.3,.79,-.3,.04],
 [3.26,.36,1.08,-.42,.09]
]
const floorRow=[
 [-3.32,.32,1.2,.4,-.08],[-2.99,.27,.86,.27,.01],[-2.64,.36,1.59,.28,-.05],
 [-2.28,.27,1.12,.22,.03],[-1.91,.37,1.84,.42,-.084],[-1.54,.35,.87,.11,-.005],
 [-1.23,.25,1.28,.27,-.054],[-.95,.32,1.05,.09,.04],[-.62,.29,.68,.03,-.01],
 [-.31,.29,1.08,-.015,.026],[.033,.32,.88,.12,-.043],[.36,.27,1.14,.02,-.029],
 [.71,.36,1.29,-.06,.047],[1.09,.4,1.01,-.18,.08],[1.48,.39,1.83,-.06,.11],
 [1.85,.27,.83,-.21,.067],[2.15,.34,1.28,-.1,.035],[2.49,.3,1.57,-.16,.084],
 [2.82,.33,.94,-.35,.006],[3.14,.32,1.23,-.49,.083],[3.39,.2,.81,-.32,.045]
]
// Bake curved, fluted enamel. Broad prism facets break up the reflection of
// the key light. Finer striations follow the taper from socket to tip.
function* enamel(c,teeth,lower,rng){
 const W=c.canvas.width,H=c.canvas.height,p=c.createImageData(W,H),pix=p.data
 const flute=new Float32Array(129),scar=new Float32Array(129)
 let count=0
 for(const [x,w,h,lean,bend] of teeth){
  const n=floor(h*unit),arch=x/3.5,edge=abs(arch),phase=rng()*8
  const side=.22*arch+rng()*.16-.08,drop=rng()*.24,fang=h>1.5
  const light=(lower?.87:.99)*(1.02-.4*edge*edge-drop+(fang?.21:0))
  const stain=rng()*.09+.06,brk=rng()*.45+.33,z=rng()>.5?1:-1
  const spec=rng()*.23+.22
  for(let j=0;j<=128;j++){
   flute[j]=6*(rng()-.5)+3*sin(j*.47+phase)+(rng()<.07?-18:0)
   scar[j]=.5*rng()-.22
  }
  for(let j=0;j<n;j++){
   const v=(j+.5)/n,u=1-v,b=4*u*v,tip=sat((v-.7)*3.3)
   const radius=unit*w*.5*(u*.60+sqrt(u)*.4)*min(1,.64+v*3.1)
   const chip=sat(1-abs(v-brk)*31)*(fang?.42:.89)
   const cx=(x+width*.5+lean*v+bend*b)*unit+.34*sin(19*v+phase)+.17*scar[j&127]
   const left=cx-radius*(1+(z<0?-.2*chip:0)+.014*sin(43*v+phase))
   const right=cx+radius*(1+(z>0?-.2*chip:0)+.015*cos(31*v+phase))
   const root=sat((v-stain+.029)*4.65),lit=light*(.049+.945*root*root*(3-2*root))
   const band=1-.27*(v-spec)*(v-spec)-.12*tip
   const glint=sat(1-abs(v-spec)*6),shine=(.24+glint*glint*.76)*root
   const pivot=side+(v-.26)*.08+bend*(v-.5)*1.8
   const row=(lower?H-j-1:j)*W
   for(let i=max(0,floor(left));i<min(W,ceil(right));i++){
    const a=(i+.5-cx)/radius
    const s=min(128,max(0,floor(a*64+64)))
    const f=a+pivot+scar[s]*.028,facet=floor(f*3.2+.63)*.3125
    const normal=.54*facet+.46*f
    const bright=sat(1-abs(normal+.3)*.74)
    const rimL=sat(-a*5.2-4.1),rimR=sat(a*5.35-4.18)
    const highlight=sat(1-abs(f+.405)*10.8)*shine
    const polish=highlight*highlight*223+shine*sat(1-abs(f+.27)*4.3)*55
    const rough=flute[s]*(1.1-v*.85)+(rng()-.5)*11
    const diffuse=(28+bright*207+rough*(1.34-.72*v))*band*lit
    const red=(.15+root*.85)*(.62+.25*arch)*(26+185*rimR+tip*26)
    const lilac=(.15+root*.85)*(.73-.38*arch)*(14+174*rimL)
    const iridescence=sat((v-.69)*3.2)*sat(1-abs(f+.09)*1.8)*34
    const tint=sat((v-.11)*3.5)
    const r=diffuse+polish+red+lilac*.51+iridescence
    const g=diffuse*(.70+.29*tint)+polish+red*.17+lilac*.57+iridescence
    const blue=diffuse*(.62+.31*tint)+polish+red*.16+lilac+iridescence
    const k=4*(row+i)
    pix[k]=r;pix[k+1]=g;pix[k+2]=blue;pix[k+3]=255*sat(min(right-i,i+1-left))
   }
  }
  if(++count%5===0)yield
 }
 c.putImageData(p,0,0)
}

function pen(c,color,size){
 c.lineWidth=size;c.strokeStyle=color;c.stroke()
}
function fissures(c,teeth,lower,rng){
 c.setTransform(unit,0,0,lower?-unit:unit,3.5*unit,lower?c.canvas.height:0)
 c.globalCompositeOperation='source-atop'
 for(const [x,w,h,lean,bend] of teeth){
  for(let n=0;n<(h>1.5?5:3);n++){
   let f=rng()>.5?1:-1,v=.18+rng()*.49
   const slope=(rng()-.48)*.054,reach=.08+rng()*.14
   c.beginPath()
   for(let j=0;j<7;j++){
    const u=1-v,a=x+lean*v+bend*4*v*u+f*w*.5*(u*.60+sqrt(u)*.4)
    if(!j)c.moveTo(a,h*v)
    else c.lineTo(a,h*v)
    f-=Math.sign(f)*reach*rng()*1.7
    v+=slope*.78+(rng()-.45)*.037
   }
   c.save();c.translate(.002,.006);pen(c,'#fffada8a',.009);c.restore()
   pen(c,n?'#260d1d82':'#130914c0',n?.006:.009)
  }
 }
 c.globalCompositeOperation='source-over'
 // Recessed sockets and tiny reflected glints along the upper bevel.
 for(const [x,w,h,lean,bend] of teeth){
  const v=.074+rng()*.073,X=x+lean*v+bend*4*v*(1-v)
  const d=h*v,r=w*.52
  c.beginPath();c.moveTo(X-r-.02,0);c.lineTo(X+r+.02,0)
  c.lineTo(X+r,d*1.14);c.bezierCurveTo(X+r*.46,d*.53,X-r*.11,d*.21,X-r,d*1.12);c.closePath()
  c.fillStyle='#080509';c.fill()
  c.beginPath();c.moveTo(X-r,d*1.12)
  c.quadraticCurveTo(X-r*.31,d*.36,X+r*.2,d*.62)
  pen(c,'#6f517758',.013)
  c.beginPath();c.moveTo(X+r,d*1.14)
  c.quadraticCurveTo(X+r*.9,d,X+r*.54,d*.78)
  pen(c,'#ff424372',.011)
 }
 const shade=c.createLinearGradient(0,0,0,.2)
 shade.addColorStop(0,'#000105');shade.addColorStop(1,'#00010500')
 c.fillStyle=shade;c.fillRect(-3.5,0,7,.2)
}
function* row(lower){
 const c=sheet(width,height),teeth=lower?floorRow:roof,rng=seed(902+lower*116)
 yield* enamel(c,teeth,lower,rng)
 fissures(c,teeth,lower,rng)
 return c.canvas
}
// Lower resolution gives the next two rows of translucent needles a softer
// focus. Red light returns along their far edges, leaving the throat black.
function needles(c,rng,back){
 const count=back?37:30,r=6.4/count
 c.save()
 c.globalAlpha=back?.42:.87
 for(let i=0;i<count;i++){
  const x=(i-(count-1)*.5)*r+r*(rng()-.5)*.49
  const w=r*(.32+rng()*.23),h=(back?1.19:1.04)+rng()*.52+abs(x)*.159
  const sx=(rng()-.5)*.43-x*(back?.27:.16),bend=(rng()-.5)*.12
  const y=back?.08:.04,t=h+y
  c.save();c.transform(1,0,sx/h,1,x,0)
  c.beginPath();c.moveTo(-w,y)
  c.bezierCurveTo(-w*.86,y+h*.37,-w*.42+bend,h*.79,0,t)
  c.quadraticCurveTo(w*.81+bend,h*.62,w,y)
  const g=c.createLinearGradient(-w,0,w,0)
  g.addColorStop(0,'#2d1024');g.addColorStop(.24,x<-.5?'#99667a':'#ab544b')
  g.addColorStop(.55,'#542132');g.addColorStop(.74,'#270d1b');g.addColorStop(1,'#e42b24')
  c.fillStyle=g;c.fill()
  c.beginPath();c.moveTo(w,y);c.quadraticCurveTo(w*.81+bend,h*.62,0,t)
  pen(c,x<-.5?'#ff3e3a9a':'#ff412db0',.016)
  c.beginPath();c.moveTo(-w*.67,y)
  c.bezierCurveTo(-w*.57,y+h*.37,-w*.24+bend,h*.79,0,t)
  pen(c,x<-.5?'#eda7ab94':'#ff756b82',.012)
  c.restore()
 }
 c.restore()
}
function* hollow(){
 const scale=88,c=sheet(width,3.8,scale),rng=seed(399)
 c.translate(c.canvas.width/2,c.canvas.height/2);c.scale(scale,scale*.57)
 const g=c.createRadialGradient(0,0,.2,0,0,3.9)
 ;['#010005','#040207','#11030b','#3e0613','#170617','#020205'].forEach((col,i)=>g.addColorStop(i*.2,col))
 c.fillStyle=g;c.fillRect(-3.6,-3.6,7.2,7.2)
 // Concentric folds deepen toward the vanishing point behind the inner row.
 for(let ring=0;ring<2;ring++){
  for(let i=0;i<42;i++){
   const a=i/42*2*PI+ring*.067,r=1.28+ring*.67+rng()*.39+.16*cos(a*7)
   const k=rng()*.32,b=.09+rng()*.19
   c.save();c.rotate(a)
   c.beginPath();c.moveTo(r,k);c.quadraticCurveTo(r+.27,.04,r+1.6,-b)
   c.lineTo(r+1.64,b*.89);c.quadraticCurveTo(r+.38,k+.29,r,k)
   c.fillStyle='#07020cba';c.fill()
   c.beginPath();c.moveTo(r,k);c.quadraticCurveTo(r+.27,.04,r+1.6,-b)
   pen(c,cos(a)>0?'#c0182b28':'#81416328',.012+rng()*.042)
   c.restore()
  }
 }
 yield
 for(let back=1;back>=0;back--){
  c.setTransform(scale,0,0,scale,c.canvas.width/2,0);needles(c,rng,back)
  c.setTransform(scale,0,0,-scale,c.canvas.width/2,c.canvas.height);needles(c,rng,back)
  yield
 }
 c.setTransform(1,0,0,1,0,0)
 const shade=c.createLinearGradient(0,0,c.canvas.width,0)
 for(const [u,col] of [[0,'#010204'],[.075,'#06031099'],[.22,'#10041b11'],[.39,'#03010885'],[.61,'#03010877'],[.79,'#ee0d180c'],[.96,'#11040be0'],[1,'#010204']]) shade.addColorStop(u,col)
 c.fillStyle=shade;c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.setTransform(scale,0,0,scale,c.canvas.width/2,0)
 strands(c,1.3,3.8,0,true)
 const bevel=c.createLinearGradient(0,0,0,3.8)
 bevel.addColorStop(0,'#000105');bevel.addColorStop(.094,'#00010500')
 bevel.addColorStop(.906,'#00010500');bevel.addColorStop(1,'#000105')
 c.fillStyle=bevel;c.fillRect(-3.5,0,7,3.8)
 return c.canvas
}
// Lateral filaments remain attached to both moving sockets. Their slack
// straightens as the jaw opens. Pull the finer strands toward nearby tips.
const threads=[
 [-3.49,-3.36,.27,.12],[-3.4,-3.25,.25,.081],[-3.29,-3.18,.21,.046],
 [-3.24,-3.01,.26,.015],[-3.14,-3.07,.07,.009],[-3.06,-2.61,.12,.014],
 [-2.84,-2.91,.12,.024],[-2.65,-2.44,-.095,.008],[-2.52,-2.28,.13,.013],
 [-1.97,-1.69,.06,.008],[-1.42,-1.36,-.09,.005],
 [1.73,1.53,.14,.006],[2.24,2.38,-.04,.011],[2.21,2.62,-.13,.006],
 [2.67,2.91,-.16,.009],[2.66,2.56,.02,.012],[2.89,3.07,-.19,.017],
 [3.05,3.18,-.21,.018],[3.22,3.18,-.18,.033],[3.31,3.42,-.33,.059],
 [3.43,3.5,-.35,.107]
]
function strands(c,t,gap,snarl,fixed){
 const slack=1-gap/5.4
 for(let i=0;i<threads.length;i++){
  const [x,y,b,d]=threads[i],s=x>0?1:-1
  if((abs(x)>2.79)!==fixed)continue
  const w=d*(.87+.34*slack),k=b*(.68+slack)+(.029+.035*snarl)*slack*sin(i*8+t*26)
  const a=x*.69+y*.31+k,e=x*.35+y*.65+k*.73
  const h=gap*.25,j=gap*.75
  c.beginPath();c.moveTo(x,0);c.bezierCurveTo(a,h,e,j,y,gap)
  if(d>.03)pen(c,'#07040d',w*1.3)
  pen(c,s>0?'#7513237c':'#51355099',w)
  c.beginPath();c.moveTo(x-s*w*.31,0)
  c.bezierCurveTo(a-s*w*.31,h,e-s*w*.31,j,y-s*w*.31,gap)
  pen(c,s>0?'#ff3d4291':'#bca3dc97',min(.011,w*.16+.003))
  if(i%3!==0&&d<=.03){
   const f=.32+.29*(sin(i*31+t*3.1)*.5+.5),u=1-f
   const p=x*u*u*u+3*a*u*u*f+3*e*f*f*u+y*f*f*f-s*w*.31
   const q=3*h*u*u*f+3*j*f*f*u+gap*f*f*f
   const r=.006+min(.007,w*.32)
   c.fillStyle=i%2?'#ffb496e6':'#f4efffb8'
   c.beginPath();c.ellipse(p,q,r,r*2.33,-(y-x)/gap,0,2*PI);c.fill()
  }
 }
}
export function makeBite(){
 let maw,up,low
 function* build(){
  maw=yield* hollow()
  yield
  up=yield* row(0)
  yield
  low=yield* row(1)
 }
 const bake=build()
 // One optional warm-up step per frame keeps the material work away from
 // the reveal. An immediate draw after a seek still produces the full image.
 function warm(){
  return !!low||bake.next().done
 }
 function bite(c,t,gap,snarl=0){
  if(gap<.04)return
  while(!low)warm()
  const f=gap/3.8,w=(5.2+1.8*sqrt(f))/7,depth=height*gap/(2.2+.421*gap)
  c.save()
  c.translate(0,1);c.scale(w,1)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
  c.drawImage(maw,-3.5,0,7,gap)
  if(gap>.14)strands(c,t,gap,snarl,false)
  c.drawImage(low,-3.5,gap-depth,7,depth)
  c.drawImage(up,-3.5,0,7,depth)
  c.restore()
 }
 bite.warm=warm
 return bite
}
