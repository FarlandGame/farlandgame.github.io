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

// Absolute ink curves, kept in joint-local coordinates.
const outlines=new Map()
function pen(c){
 return (s,fill,stroke,width=1)=>{
  let p=outlines.get(s)
  if(!p){
   p=s.match(/[MLQCZ]|-?[.0-9]+/g).map(x=>isNaN(x)?x:+x)
   outlines.set(s,p)
  }
  c.beginPath()
  let i=0
  while(i<p.length) {
   switch(p[i++]){
    case 'M':c.moveTo(p[i++],p[i++]);break
    case 'L':c.lineTo(p[i++],p[i++]);break
    case 'Q':c.quadraticCurveTo(p[i++],p[i++],p[i++],p[i++]);break
    case 'C':c.bezierCurveTo(p[i++],p[i++],p[i++],p[i++],p[i++],p[i++]);break
    case 'Z':c.closePath()
   }
  }
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
}
function shadowFace(c,t,motion,draw,pale){
 const {gradient:g,glow,poly,line,box}=paint(c)
 const settle=ramp(t,3.2,3.52)
 const glint=motion*(ramp(t,3.52,3.73)-ramp(t,3.75,4.23))
 draw('M-65 -19Q-54 -67 14 -62Q61 -60 65 -9L60 23Q54 51 9 59Q-27 56 -54 34Z',
   g(-58,5,60,21,'#2c2340','#070814','#0a0813','#34101e'),pale,4.5)
 draw('M-50 29Q-17 53 8 56Q38 51 55 31L49 41Q29 57 9 57Q-25 55 -50 29','#942b3a')
 draw('M41 25L58 0Q59 34 27 47L44 31L42 34Z','#ff414134')
 draw('M-39 9L-43 21L-22 12M-48 6L-38 -28L50 -21L-2 2Z','#010312b0')
 // Map the two 2x1 eyes and the 4+2 stepped smile from the Farland skin.
 const blink=motion*(ramp(t,2.81,2.91)-ramp(t,2.93,3.03))
 const eyeH=12-10*blink
 for(const d of [-1,1]){
  const x=d*24
  glow(x,1,31,20-14*blink,'#82c4ff7a')
  glow(x,1,24,14-11*blink,'#f3ffff99')
  box(x-12,1-eyeH/2,24,eyeH,'#f5feff')
 }
 c.save();c.translate(0,28);c.scale(1,.86+.14*settle)
 glow(0,5,39,23,'#afd5ff70')
 poly([-24,-6,24,-6,24,6,12,6,12,18,-12,18,-12,6,-24,6],'#f4fcff')
 c.restore()
 if(glint>0){
  c.save();c.globalAlpha=glint
  glow(27,1,91,5,'#b1e6ff')
  line([-14,1,68,1],'#efffff',1.2)
  c.restore()
 }
}
function visitor(c,t,motion,masked){
 const {gradient:g,glow,poly,line,oval}=paint(c),draw=pen(c)
 const ink='#491129',pale='#fff5eb',suit='#201324',rust='#de2440'
 const cue=ramp(t,3.3,3.47)-ramp(t,3.47,3.75)
 const float=motion*(sin(t*7)*(1-.68*ramp(t,3.44,4.04))+1.35*cue)
 const lean=.26+.17*ramp(t,2.4,3.8)+.065*float-.16*ramp(t,4.46,5.04)
 c.save()
 c.translate(0,-11+float*3)
 glow(-4,0,133,159,'#ff314ade')
 // Jacket, white collar and crimson tie.
 c.save();c.translate(-21,62);c.rotate(.66+float*.035);c.scale(1,.80)
 draw('M-65 0Q-42 -19 -16 -18L14 -19Q58 -13 62 8Q57 48 -34 93L-59 92Z',suit,pale,4)
 poly([-34,-19,20,-21,6,56,-23,14],pale)
 poly([-34,-19,-44,-1,-30,4,-39,18,4,62,-8,40],'#3e2131','#b06164',1.8)
 poly([20,-21,41,-2,31,5,39,14,4,62],'#472637','#b06164',1.8)
 draw('M42 -9Q55 -4 60 8L53 24L54 9L46 4Z','#b43640')
 draw('M35 32L40 25L43 28L48 25L47 29Z','#ec2d38')
 c.save();c.rotate(.06*motion*sin(8*t))
 poly([-18,0,1,-2,1,6,-5,13,9,38,5,54,-8,39,-11,14],rust,ink,1.3)
 line([-4,36,-7,26,0,24],'#ffebc1',2);line([-5,30,-1,29],'#ffebc1',1.7)
 c.restore();c.restore()
 c.save();c.rotate(lean)
 if(masked)shadowFace(c,t,motion,draw,pale)
 else{
  // Oversized cheek silhouette and cropped fringe.
  const face='M-63 -15C-48 -79 49 -88 63 -18Q70 8 58 26C49 48 22 58 -3 56C-37 55 -64 41 -65 13Z'
  draw(face,g(0,-10,0,55,'#ffdbd2','#fff6eb','#ffded9'),pale,5)
  oval(58,9,13,14,'#ffd7c6',pale,3.6)
  draw('M58 10Q66 1 66 11L61 16',null,'#ad4851',2)
  oval(39,23,11,4,'#ff848887');oval(-40,23,11,4,'#ff848887')
  for(const d of [1,-1]){
    c.save();c.scale(d,1)
    for(let j=0;j<3;j++)line([30+j*5,25,33+j*5,20],'#e86b79',1.6)
    // Snap from a sideways look to the reference's squinting smile.
    const shut=max(ramp(t,3.4,3.62),ramp(t,2.82,2.91)-ramp(t,2.93,3.02))
    draw('M12 -7Q25 -17 40 -10Q23 -11 12 -5',ink)
    if(shut<.84){
     oval(24,7,9,13*(1-shut),ink)
     oval(24,10,6,(1-shut)*6,'#a0223f')
     oval(21,3,3.3,3.3*(1-shut),pale)
     oval(28,9,1.3,1.3*(1-shut),pale)
     line([13,5,16,-2,26,-5,32,-3,38,-6],ink,2.4)
    }else{
     draw('M12 14Q23 -2 39 8L42 6Q42 12 35 10Q24 6 12 16Z',ink,ink,1.5)
    }
    c.restore()
  }
  // Hinged jaw and a little tongue.
  c.save();c.translate(-1,23)
  const laugh=ramp(t,2.91,3.66)
  c.scale(.83+.18*laugh,.16+(.81+.1*float)*laugh)
  draw('M-17 0Q-1 6 14 0C11 24 -13 30 -17 0Z','#7e1933',ink,2.5)
  draw('M-11 13Q-2 7 9 13Q-1 25 -11 13Z','#ff6577')
  draw('M-17 0Q-8 3 -5 3L-10 9Z',pale)
  c.restore()
 }
 c.save();c.rotate(motion*(.021*sin(7*t-1.6)+.041*cue))
 const crown='M-60 22Q-71 14 -75 -7L-84 0Q-86 -27 -79 -35L-100 -30Q-82 -49 -79 -64Q-88 -64 -94 -69Q-55 -70 -45 -96L-43 -79Q-21 -106 13 -98L1 -90Q34 -92 59 -73L54 -84Q76 -78 85 -46L78 -49Q97 -28 88 -8L82 -14Q82 13 61 24'
 const hair=crown+(masked?'L64 10L52 16Q57 -14 39 -27Q23 -14 11 -16L20 -26Q-5 -14 3 12Q-11 0 -7 -21L-22 -15L-15 -28Q-55 -18 -54 19L-60 8Z':
  'L64 10L50 17Q58 -4 42 -26Q23 -14 10 -16L20 -26Q10 -23 3 -12Q-7 -1 4 14Q-23 4 -14 -18L-29 -6L-25 -18Q-57 -2 -54 19L-60 8Z')
 draw(hair,masked?g(-53,-67,82,-23,'#080918','#223150','#040512','#16091a','#b42535'):
  g(-20,-102,28,21,'#221322','#44172a','#0d0b16','#281223'),masked?'#611526':pale,masked?1.8:4.7)
 draw('M-74 -50Q-41 -55 -24 -81Q-26 -63 -42 -55L-31 -57Q-52 -39 -72 -39L-59 -48Z',masked?'#43516f':'#aa3c50')
 draw('M3 -81Q44 -81 63 -58L47 -64Q56 -52 63 -49Q23 -64 3 -81Z','#792d43')
 draw('M-7 3Q-23 -17 8 -34Q0 -24 -4 -21Q-12 -9 -7 3Z','#90324a')
 draw('M-67 -18Q-43 -39 -18 -34M36 -40Q59 -39 70 -15M11 -91Q23 -109 43 -100',null,'#fb8583',1.55)
 if(masked){
  draw(crown,null,pale,4.4)
  draw('M-48 -20Q-39 -44 -5 -60L-18 -47Q17 -66 43 -47Q7 -58 -1 -26L-8 -44Q-33 -34 -48 -20Z','#060817')
  draw('M15 -79Q55 -71 75 -36L63 -46Q84 -31 84 -13L53 -38L58 -35Q49 -56 15 -79Z','#d9383e')
  draw('M-33 -44Q-19 -70 17 -69M-27 -43Q-11 -64 22 -61M7 -73L20 -74',null,'#5e709b',1.6)
 }else{
  // Sunglasses pushed into his hair.
  c.save();c.translate(2,-48);c.rotate(-.07)
  draw('M-66 -10L-54 -3M-5 0Q0 -5 8 1M63 -4L74 -8',null,'#ffc586',3.2)
  for(let sign of [1,-1]){
    c.save();c.scale(sign,1)
    draw('M6 -3Q20 -17 58 -15Q67 -14 60 8Q55 21 24 19Q9 17 6 -3Z',g(7,-8,60,8,'#180b18','#070916','#4c1a28'),'#f7b383',1.8)
    if(motion){
     c.clip()
     const shift=68*ramp(t,3.14+.24*sign,3.78+.24*sign)
     poly([shift-12,-15,shift-1,-15,shift-21,16,shift-34,16],'#ffd29a60')
    }
    poly([19,-7,35,-11,23,6,15,2],'#ffadec88')
    line([38,-10,27,6],'#ffeff5',1.6)
    line([53,-14,59,-14],'#fff4d5',3)
    c.restore()
  }
  c.restore()
 }
 c.restore()
 c.restore();c.restore()
}
function hand(c,t,motion){
 const {oval,line}=paint(c),draw=pen(c)
 const grab=ramp(t,2.72,3.09)-ramp(t,4.72,5.02)
 if(grab<=0)return
 c.save()
 c.translate(138,22+5*motion*sin(8*t))
 c.scale(grab,grab);c.rotate(-.08+.07*motion*sin(5*t))
 oval(6,0,16,19,'#ffdad4','#fff4e6',2.4)
 for(let j=0;j<4;j++){
  const pull=motion*max(0,sin(7*t-j*.72))
  c.save();c.translate(2,-13+j*8)
  c.rotate(-.12-.13*j+.22*pull)
  c.scale([.93,1,.91,.72][j]-.07*pull,1)
  draw('M10 3Q4 -6 -11 -3Q-25 0 -18 7Q-16 9 -9 6Q3 4 6 9Z','#ffe4de','#b6445a',1.3)
  draw('M6 0Q-3 -5 -16 1L-14 3L-6 2Z','#fff')
  c.restore()
 }
 line([17,-2,18,-8,15,-14],'#fff7dd',2.1)
 c.restore()
}
function signature(c,t,width,reduced){
 const {line,glow,poly}=paint(c)
 const show=ramp(t,1.08,1.68)
 if(show<=0)return
 c.save()
 c.translate(151,153)
 c.globalAlpha=unit(show*5)*(reduced?1:1-ramp(t,4.76,4.92))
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

export function drawDoor(c,w,h,t,reduced=false,masked=false){
 const scale=min(h/890,w/603)
 const motion=reduced?0:1,peek=ramp(t,1.05,4.05),press=ramp(t,.9,1.9)-ramp(t,2.24,2.46)
 // The room falls quiet from 3.45 to 4.95; isolate the visitor in the slit
 // of light, then follow his gaze through the opening on the first bass note.
 const quiet=motion*ramp(t,3.44,4.75)
 const push=motion*ramp(t,4.92,5.095)
 const zoom=1+motion*(.094*ramp(t,0,1.5)+.077*peek+.113*quiet+2.92*push)
 const width=w/scale,pan=min(91,max(0,440-width*.43))
 const drift=(pan*ramp(t,.2,1.55)+motion*(sin(1.7*t)*3+peek*32)+quiet*23)*(1-push)+push*173
 const offsetY=motion*(sin(t*2.6)*2-3*press+quiet*11+19*push)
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
 const glowPulse=motion*(.07*sin(31*t)+.06*cos(24*t))
 c.save();c.globalAlpha=.6+glowPulse
 glow(0,-230,350,195,'#ff1d2b69')
 glow(135,194,365,236,'#ff040b6d')
 c.restore()
 const crack=press*3.1+11*peek+24*push
 // A perspective reflection on the tiles grows with the gap under the door.
 if(crack>0){
  const seam=140-crack
  c.save();c.globalAlpha=unit(crack*.21)
  const spill=g(0,261,0,608,'#fff6bdd8','#fd3c2a53','#d7332000')
  for(const [a,b] of [[261,282],[285,317],[319,374],[378,470],[473,610]]){
   const near=(a-42)/219,far=(b-42)/219
   poly([seam*near,a,140*near,a,140*far,b,seam*far,b],spill)
   glow((140+seam)*.5*near,a,(21+crack)*near,3*near,'#ff845f48')
  }
  glow(seam,262,54+5*crack,6+crack,'#ffb87599')
  c.restore()
 }
 c.save();c.translate(-crack,0)
 glow(146,32,12+crack,279,'#ff3524')
 box(140,-253,1+crack,514,g(140,0,143+crack,0,'#ff845b','#e51c1e','#95061a00'))
 if(t>.94){
  c.save()
  c.beginPath();c.rect(138,-238,325,377);c.clip()
  const bob=motion*(sin(t*5.7)*3+sin(t*12.3)*2)*(1-quiet)
  const lean=ramp(t,2.32,3.75)
  c.translate(48+72*ramp(t,.95,2.36)+84*lean+bob,-22-7*lean)
  const size=.87+.13*lean+.035*quiet
  c.scale(size,size)
  visitor(c,t,motion,masked)
  c.restore()
 }
 leaf(c,t,peek>.15,reduced)
 if(motion){
  c.save()
  c.globalAlpha=.35*(1-ramp(t,0,.58))+.3*quiet
  box(-142,-255,280,513,g(0,-255,0,254,'#090321','#10061c','#0c0810'))
  c.globalAlpha=.35*press+.48*quiet
  glow(140,-2,92,357,'#ff3e3a9d')
  glow(140,-2,9,318,'#fff4cb')
  c.restore()
 }
 hand(c,t,motion)
 signature(c,t,min(245,width*.413+pan-151),reduced)
 c.restore()
 // Small, slow embers at several depths of field.
 for(let i=0;i<84;i++){
  const depth=1+(i%7)*.34,tt=motion*t*depth
  const x=sin(72.87*i)*width*.59+9*sin(i+tt*.66),y=((i*187.56+1890-tt*29)%1240)-620
  if(abs(x)<142&&i%3)continue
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
