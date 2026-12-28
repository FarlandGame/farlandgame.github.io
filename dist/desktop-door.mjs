import {drawVisitor,drawGrip} from './desktop-actor.mjs?v=34';
// The door vignette. All measurements are in camera space at the threshold.
const {PI,sin,cos,min,max,exp,abs}=Math
const unit=x=>max(0,min(1,x))
const ramp=(t,a,b)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const cache=new WeakMap()
function paint(c){
 function color(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
 function gradient(x,y,x1,y1,...cols){return color(c.createLinearGradient(x,y,x1,y1),cols)}
 function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function glow(x,y,w,h,k){c.save();c.translate(x,y);c.scale(w,h);box(-1,-1,2,2,color(c.createRadialGradient(0,0,0,0,0,1),[k,k.slice(0,7)+'00']));c.restore()}
 function ink(fill,line,w){
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}
 }
 function poly(coords,fill,line,w=1){
  c.beginPath();c.moveTo(coords[0],coords[1])
  for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  if(fill)c.closePath();ink(fill,line,w)
 }
 function line(coords,k,w){poly(coords,null,k,w)}
 function oval(x,y,rx,ry,fill,edge,w=1){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);ink(fill,edge,w)
 }
 return {gradient,box,glow,poly,line,oval,ink}
}

// Cache the painted hall at the output resolution. Camera drift and the final
// dolly are shared by the corridor, the handle and the animated visitor.
function corridor(c,W,H){
 const {gradient:g,box,glow,poly,line,oval}=paint(c)
 let seed=3814
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const Y=42,base=238
 box(-W,-H,2*W,2*H,'#07040e')
 glow(0,96,610,530,'#c10b22')
 glow(0,98,340,380,'#fb2618')
 for(const d of [1,-1]){
  c.save();c.scale(d,1)
  // End wall, silhouetted conduits and door surrounds.
  for(let i=0;i<5;i++){
   const x=167+i*19
   box(x,-151,12,390,i%2?'#3e0412':'#180310')
   box(x,-151,1.3,390,'#ef172894')
  }
  for(const a of [-300,-280,-170,-159,125,179,187])box(145,a,90,6,'#240411')
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(118,-244+i*9);c.bezierCurveTo(133,-120,198,-78,232,-217+i*26)
   c.strokeStyle='#170713';c.lineWidth=i+1;c.stroke()
  }
  // Bank of tall panes, perspective projected toward the corridor's end.
  const quad=(x,z,a,b,k)=>poly([x,Y+a*x,z,Y+a*z,z,Y+b*z,x,Y+b*x],k)
  const strip=(x,z,a,b,k)=>quad(x,z,a,a+b,k)
  quad(220,W,-1.23,.89,g(220,0,820,0,'#2a0712','#070713','#170817','#0b0512'))
  for(let x=221;x<W;x*=1.53){
   const z=x*1.53
   const bright=(x>305&&x<416)||(x>597&&x<910)
   quad(x,z,-.89,.38,'#080513')
   quad(x*1.03,z*.977,-.839,.335,g(0,Y-.84*z,0,Y+.34*z,'#080212','#41061a',bright?'#fe1737':'#9e0a27','#3f031b','#150315'))
   // Skyline and cloud stains in the glass.
   for(let j=0;j<20;j++){
    const u=x*(1.025+rnd()*.426)
    quad(u,u+.025*x,rnd()*.225-.085,.334,'#1104178f')
    box(u,Y+x*.12,1.2,2,'#ff432942')
   }
   for(const a of [-.84,-.58,.12,.33]){
    strip(x,z,a,.018,'#0c0211')
    strip(x,z,a,.0025,'#ff514856')
   }
   for(const f of [1.01,1.17,1.34,1.49]){
    quad(x*f,x*(f+.014),-.86,.33,'#100311')
    quad(x*f,x*(f+.002),-.78,.333,bright?'#ff3e47':'#940922')
   }
   for(const a of [.45,.53,.77,.84]){
    strip(x,z,a,.01,'#080309')
    strip(x,z,a,.002,'#ff45485c')
   }
   for(let q=x;q<z;q+=x*.074)quad(q,q+.005*x,.54,.75,'#16081c')
   quad(x*1.44,x*1.525,-1.23,.90,g(x*1.44,0,x*1.525,0,'#110313','#320718','#09020b'))
   quad(x*1.44,x*1.446,-1.23,.89,'#ff2b3c70')
   quad(x*1.464,x*1.482,-1.23,.89,'#04020c')
   // Reflected red light on the lintels.
   strip(x,z,-1.21,.06,'#0a0108')
   strip(x,z,-1.14,.005,'#e42032')
   if(bright)glow(x*1.17,Y-x*.19,x*.44,x*.8,'#ff0c251a')
  }
  for(const x of [180,280,432,668]){
   line([x,Y-1.22*x,0,Y-1.22*x],'#2d0814',6)
   line([x,Y-1.22*x+4,0,Y-1.22*x+4],'#ae223235',2)
  }
  for(const a of [.12,.22,.46,.49,.79,.87])line([a*202,-211,a*H,-H],'#471127',1.8)
  for(const x of [237,318,476]){
   poly([x*.33,-x,x*.334,-x*1.01,x*.363,-x*1.01,x*.441,-x*1.28,x*.371,-x*1.28,x*.314,-x],'#350718')
   line([x*.34,-x*1.025,x*.416,-x*1.252],'#ff122a',5)
   line([x*.34,-x*1.026,x*.416,-x*1.253],'#ffdbc4',1.8)
   glow(.39*x,-1.15*x,52,144,'#ff152555')
  }
  c.restore()
 }
 // Dark glazed floor with converging red seams and broken reflections.
 c.save()
 poly([-220,base,220,base,W,Y+.89*W,W,H,-W,H,-W,Y+.89*W]);c.clip()
 box(-W,base,2*W,H,g(0,base,0,H,'#570317','#1e0310','#120715','#0b0714'))
 glow(0,263,576,283,'#cf0818c9')
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  poly([132,245,242,245,H*1.6,H,H*.8,H],g(0,247,0,558,'#ff484c69','#fc021125','#fc021100'))
  for(let i=0;i<410;i++){
   const y=241+rnd()*(H-242),x=(y-Y)*(.48+1.6*rnd())
   box(x,y,3+rnd()*65,.65+rnd()*1.8,i%2?'#0c02122c':'#ff222423')
  }
  for(let x=220;x<W;x*=1.53){
   line([x,Y+.89*x,x*1.53,Y+.89*x*1.53],'#100411',17)
   line([x,Y+.89*x,x*1.53,Y+.89*x*1.53],'#ff4250',2)
  }
  c.restore()
 }
 for(let i=-11;i<=11;i++){
  const x=i*.394
  line([x*(base-Y),base,x*(H-Y),H],'#0c0207',4)
  line([x*(base-Y),base,x*(H-Y),H],'#df132d',1.4)
 }
 for(const y of [239,259,283,318,375,471,632,881]){
  const m=min(W,(y-Y)/.89)
  line([-m,y,m,y],'#140509',4);line([-m,y+1,m,y+1],'#d8253fb5',1.35)
 }
 poly([-139,266,139,266,277,578,-277,578],g(0,265,0,521,'#ffb6ad47','#ad303024','#65202d00'))
 for(let i=0;i<220;i++){
  const y=270+rnd()*145
  box((rnd()-.56)*(y-39),y,6+55*rnd(),rnd()+.22,'#fff0c916')
 }
 oval(0,263,174,7,'#12010cbf')
 glow(0,263,400,39,'#ff1b259e')
 c.restore()
 // Through the dust in the air.
 for(const x of [-592,389,500,700]){
  const dir=x<0?-1:1
  poly([x,-206,x+dir*60,-243,x-dir*360,372,x-dir*554,345],g(x,-226,x-dir*441,336,'#ff6d7210','#ff483a16','#ff3a4800'))
 }
 for(let i=0;i<1200;i++){
  const x=(rnd()-.5)*W*2,y=(rnd()-.5)*H*2
  box(x,y,rnd()*1.5+.35,rnd()*1.2+.22,i%3?'#ffc9a232':'#e720398a')
 }
 // Vignette the nearest panes to concentrate the light at the end.
 box(-W,-H,2*W,H*2,g(-W,0,W,0,'#01000bba','#0b001520','#14001b00','#0a001118','#01000bb0'))
 box(-W,-H,2*W,2*H,g(0,-H,0,H,'#03020def','#03050e34','#00000000','#07020a04','#04000b91'))
}
function hall(c,w,h,scale){
 let layer=cache.get(c.canvas)
 if(!layer||layer.w!==w||layer.h!==h){
  const res=min(scale,1.45),W=w/scale*.51+18,H=h/scale*.54+11
  const x=Math.ceil(2*W*res),y=Math.ceil(2*H*res)
  const img=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(x,y):
    typeof document!=='undefined'?document.createElement('canvas'):new c.canvas.constructor(x,y)
  img.width=x;img.height=y
  const b=img.getContext('2d')
  b.setTransform(res,0,0,res,x/2,y/2)
  corridor(b,W+1,H+1)
  layer={img,w,h,W:x/res,H:y/res}
  cache.set(c.canvas,layer)
 }
 c.drawImage(layer.img,-layer.W/2,-layer.H/2,layer.W,layer.H)
}

function leaf(c,t,light,reduced){
 const {gradient:g,box,glow,poly,line,oval}=paint(c)
 const press=ramp(t,.82,1.91)-ramp(t,2.24,2.42)
 const angle=-press*.402+(reduced?0:.051*exp(-9*max(0,t-2.41))*sin(max(0,t-2.41)*31))
 // Rolled metal skins and the enamel panel.
 glow(-138,10,71,349,'#fc2b3277')
 glow(0,-256,225,62,'#fa363a88')
 box(-145,-258,285,520,'#18070e')
 box(-142,-255,282,515,g(-128,-258,83,271,'#8e757c','#cfbfc4','#94828c','#efe0d7','#9e675f'))
 box(-137,-253,201,507,g(-138,-190,61,267,'#603d51','#a899a6','#c9bbc1','#a69ca9','#514555'))
 box(-136,-252,199,505,g(-116,-252,-116,252,'#30051556','#f5cdbe11','#ffe4d611','#ed838337','#6c131935'))
 box(63,-255,74,515,g(50,-262,100,261,'#1c1020','#653c49','#874958','#412334','#260f20'))
 box(70,-255,55,515,g(71,-238,119,255,'#3c2532','#9f7478','#755965','#3b2937','#160e20'))
 for(const [x,w,k] of [[-142,3,'#ff5152'],[-138,1,'#ffcac7'],[-132,2,'#3b1a2744'],[58,1,'#c4b5c5'],[61,3,'#503447'],[65,5,'#f8e6e1'],[71,2,'#573848'],[121,1,'#5f4753'],[124,2,'#261323'],[128,5,'#edc3b9'],[136,3,'#ff4449']])
  box(x,-255,w,515,k)
 // The window reflections shift on the rolled metal as the handle turns.
 const slide=reduced?0:press*6+19*ramp(t,0,3.54)-22*ramp(t,4.32,5.08)
 for(let i=0;i<3;i++){
  const y=-101+i*48+slide
  poly([-137,y,129,y-147,129,y-117,-137,y+30],'#fff4e838')
  line([-137,y+1,129,y-146],'#ffe8d9a1',.8)
 }
 if(!reduced&&t>.56&&t<1.79){
  const x=-498+1040*ramp(t,.56,1.79)
  c.save();c.beginPath();c.rect(-136,-252,266,503);c.clip()
  box(-136,-252,266,503,g(x-76,-36,x+22,97,'#ffeeeb00','#ffebe922','#fff6ec67','#ffe2d914','#fff2ef00'))
  c.restore()
 }
 poly([-136,-253,61,-253,61,-233,-136,-110],'#56122245')
 box(-137,-255,274,2.8,'#ffaaa2')
 box(-143,255,283,3,'#24090f')
 box(-142,259,283,2,'#ff7679')
 box(-142,257,280,2,'#ffdddd')
 for(const y of [-181,179]){
  box(-150,y,10,38,g(-150,0,-140,0,'#ffaba3','#4f2230','#16081a','#cea3a0','#47252d'))
  box(-150,y+14,10,3,'#260618')
 }
 for(let i=0;i<65;i++){
  const y=sin(i*453.4)*246
  line([-130,y,-122+148*abs(sin(i*47)),y+.8],i%3?'#fffbd71a':'#30042619',.54)
 }
 // Reflective horizontal trim and plate.
 for(let i=0;i<9;i++)box(-118,185+i*5,64-i*.35,2.1,'#401a28a0')
 for(let i=0;i<9;i++)box(-118,187+i*5,64-i*.35,.7,'#fff0e65f')
 const chrome=g(78,-24,119,64,'#ffddce','#aa9a9f','#e9d8da','#8d8193','#e5b3b0','#58344d')
 box(78,-21,42,90,'#3b1020b7')
 box(83,-26,39,89,'#220914')
 box(85,-24,35,85,chrome)
 line([86,60,86,-23,119,-23],'#fff6f1',1.4)
 for(const y of [-17,54]){
  oval(102,y,2,2,'#362335','#faf3ed',.9);line([101,y+.4,103,y-.4],'#d3b5a7',.65)
 }
 oval(102,34,5,5,'#211624','#ecd4ca',1)
 box(100,35,4,8,'#2b1321')
 glow(128,0,41,306,'#f0231a37')
 c.save();c.translate(103,0)
 oval(0,0,13,13,'#53404f','#ffeae1',1)
 oval(0,0,9,10,'#b3a5ab','#221123',2)
 c.rotate(angle)
 poly([0,-3,3,11,-66,15,-74,10,-74,1],'#1b082373')
 poly([1,-7,-67,-7,-73,-10,-73,5,-69,8,2,7,5,3,5,-3],g(0,-8,0,9,'#ffcfca','#fff6f4','#c9c3cf','#584a60','#ff9089'),'#271522',1.9)
 line([-70,-6,-64,-4,1,-5],'#ffffff',1.2)
 box(-68,-4,2,8,'#737280')
 if(!reduced&&t>.86&&t<1.82){
  const sheen=ramp(t,.86,1.82)
  c.globalAlpha=sin(PI*sheen)
  glow(-70+sheen*68,-4,57,9,'#ffb1a6')
  glow(-70+sheen*68,-4,9,13,'#fffbe8')
 }
 c.restore()
 glow(140,32,14,290,'#ff565997')
 glow(140,7,5,280,'#ffd9bce2')
 line([140,-255,140,259],light?'#fff0d6':'#ff8e88',1.55)
}

function signature(c,t,width,reduced){
 const {line,glow,poly}=paint(c)
 const show=ramp(t,1.08,1.68)
 if(show<=0)return
 c.save()
 c.translate(151,153)
 c.globalAlpha=unit(show*5)*(1-ramp(t,4.76,4.92))
 c.scale(width/230,width/230)
 glow(107,-8,191,80,'#160218f5')
 c.save();c.beginPath();c.rect(-5,-52,245*show,78);c.clip()
 c.textBaseline='alphabetic';c.textAlign='left';c.direction='ltr'
 c.font='italic bold 40px Georgia, "Times New Roman", serif'
 c.scale(226/c.measureText('Farland_game').width,1)
 for(const [x,y,col] of [[-2,-1,'#ff3159'],[1.9,1.2,'#57d4da77'],[0,0,'#ffefe9']]){
  c.fillStyle=col;c.fillText('Farland_game',x,y)
 }
 c.restore()
 const q=ramp(t,1.4,1.97)
 if(q>0){
  line([-.5,20,225*q,14],'#ff7b82',1.45)
  line([5,23,145*q,19],'#ff4157',.85)
  c.translate(q*225,20-q*6);c.scale(q,q)
  glow(0,0,29,25,'#ff3248d2')
  const s=reduced?10:11+sin(7*t)*3
  poly([-s,0,-1.7,-1.6,0,-s,1.7,-1.6,s,0,1.7,1.6,0,s,-1.7,1.6],'#fff4d8')
 }
 c.restore()
}

export function drawDoor(c,w,h,t,reduced=false){
 const scale=min(h/890,w/603)
 const motion=reduced?0:1,peek=ramp(t,1.05,4.05),press=ramp(t,.9,1.9)-ramp(t,2.24,2.46)
 // The room falls quiet from 3.45 to 4.95; isolate the visitor in the slit
 // of light, then follow his gaze through the opening on the first bass note.
 const quiet=motion*ramp(t,3.44,4.75)
 const push=motion*ramp(t,4.92,5.095)
 const zoom=1+motion*(.094*ramp(t,0,1.5)+.077*peek+.067*quiet+2.92*push)
 const width=w/scale,pan=min(91,max(0,440-width*.43))
 const drift=(pan*ramp(t,.2,1.55)+motion*(sin(1.7*t)*3+peek*32)+quiet*23)*(1-push)+push*48
 const offsetY=motion*(sin(t*2.6)*2-3*press+quiet*11+71*push)
 c.save()
 c.setTransform(1,0,0,1,0,0)
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 c.lineJoin='round';c.lineCap='round'
 const {box,glow,line,poly,gradient:g}=paint(c)
 box(0,0,w,h,'#07040e')
 c.translate(w*.5,h*.483);c.scale(scale*zoom,scale*zoom);c.translate(-drift,offsetY)
 // The back wall moves less than the door in the dolly.
 c.save();c.translate(drift*.81,0);hall(c,w,h,scale)
 if(quiet||t<.39){
  c.globalAlpha=.66*quiet+.74*motion*(1-ramp(t,0,.39))
  box(-width,-h/scale,width*2,h*2/scale,'#040412')
  c.globalAlpha=1
 }
 c.restore()
 const glowPulse=motion*(.044*sin(7*t)+.025*cos(11*t))
 c.save();c.globalAlpha=.6+glowPulse
 glow(0,-230,350,195,'#ff1d2b69')
 glow(135,194,365,236,'#ff040b6d')
 c.restore()
 const crack=press*3.1+44*ramp(t,1.11,2.22)+106*ramp(t,2.21,3.62)+18*push
 // A perspective reflection on the tiles grows with the gap under the door.
 if(crack>0){
  const seam=140-crack
  c.save();c.globalAlpha=unit(crack*.21)
  const spill=g(0,261,0,608,'#ff7b6459','#fd3c2a42','#d7332000')
  for(const [a,b] of [[261,282],[285,317],[319,374],[378,470],[473,610]]){
   const near=(a-42)/219,far=(b-42)/219
   poly([seam*near,a,140*near,a,140*far,b,seam*far,b],spill)
   glow((140+seam)*.5*near,a,(21+crack)*near,3*near,'#ff845f48')
  }
  glow(seam+crack*.5,262,54+.5*crack,6+crack*.075,'#ffb87599')
  c.restore()
 }
 // Slide the door aside. The opening masks one continuous human silhouette
 // rather than clipping a second, unrelated face onto the frame.
 const seam=140-crack
 if(crack>0){
  c.save()
  c.beginPath();c.rect(-140,-255,280,514);c.clip()
  box(-140,-255,280,514,g(-120,0,157,0,'#140817','#570914','#a71222','#49081b'))
  for(const x of [-78,-19,63,95,109,131]){
   box(x,-255,4,514,'#150817b5');box(x+4,-255,.9,514,'#ff635ed1')
  }
  glow(109,-70,115,198,'#ff351dad')
  if(t>1.05)drawVisitor(c,t,seam,motion)
  box(-138,-255,277,515,g(0,45,0,258,'#16011200','#29001a75','#110112f8'))
  box(seam,-255,27,514,g(seam,0,seam+27,0,'#17000faa','#12020400'))
  c.restore()
  box(137,-256,4,515,'#180611')
  box(140,-255,1,515,'#ffada5')
  glow(139,-104,12,180,'#ef151845')
 }
 c.save()
 c.beginPath();c.rect(-147,-261,299,529);c.clip()
 c.translate(-crack,0)
 leaf(c,t,peek>.15,reduced)
 if(motion){
  c.globalAlpha=.35*(1-ramp(t,0,.58))+.3*quiet
  box(-142,-255,280,513,g(0,-255,0,254,'#090321','#10061c','#0c0810'))
  c.globalAlpha=.35*press+.48*quiet
  glow(140,-2,92,357,'#ff3e3a9d')
  glow(140,-2,9,318,'#fff4cb')
 }
 c.restore()
 box(-149,-258,8,520,g(-150,0,-141,0,'#662332','#eba98c','#390513','#451324'))
 box(-140,-256,280,3,'#ed9e8e')
 drawGrip(c,t,seam,motion)
 signature(c,t,min(245,width*.413+pan-151),reduced)
 // Small, slow embers at several depths of field.
 for(let i=0;i<84;i++){
  const depth=1+(i%7)*.34,tt=motion*t*depth
  const x=sin(72.87*i)*width*.59+9*sin(i+tt*.66),y=((i*187.56+1890-tt*29)%1240)-620
  if((abs(x)<142&&i%3)||reduced)continue
  c.save();c.globalAlpha=.42+.31*sin(i*7+tt*1.1)
  if(i%4===0)glow(x,y,depth*4,depth*4,'#ff32228f')
  line([x,y,x+1,y-depth],i%4?'#ff643c':'#ffe6b4',depth*.55)
  c.restore()
 }
 c.restore()
 if(t>4.951){
  c.save();c.setTransform(1,0,0,1,0,0)
  c.globalAlpha=ramp(t,4.951,5.086)
  box(0,0,w,h,reduced?'#220614':'#ea020d')
  c.restore()
 }
}
