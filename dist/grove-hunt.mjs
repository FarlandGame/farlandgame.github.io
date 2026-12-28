// The drowned viaduct. All combat, animation and effects use the same game clock.
import {drawTiger,inkSprite} from './grove-tiger.mjs'

const {sin,cos,PI,abs,max,min,floor}=Math, tau=2*PI
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
function rng(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function linear(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a))
 return g
}
function box(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(c,x,y,a,b,f){
 c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()
}
function glow(c,x,y,r,f){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00')
 box(c,x-r,y-r,r*2,r*2,g)
}
function draw(c,p,f,s,w){
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.lineWidth=w||1;c.strokeStyle=s;c.stroke(p)}
}
const paths=new Map()
function mark(c,d,f,s,w){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);paths.set(d,p)}
 draw(c,p,f,s,w)
}
function stroke(c,s,w,...points){
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.lineWidth=w;c.strokeStyle=s;c.stroke()
}
function layer(w,h,paint){
 if(typeof OffscreenCanvas!=='function')return
 const cv=new OffscreenCanvas(Math.ceil(w),Math.ceil(h))
 paint(cv.getContext('2d'))
 return cv
}
function sky(c,w,h){
 const r=rng(3118),x=w*.66,y=h*.265,radius=min(w*.09,h*.092)
 box(c,0,0,w,h,linear(c,0,0,0,h*.79,'#090f20','#432539','#e5684e','#903841','#23132c'))
 glow(c,x,y,radius*3.6,'#ff924daa')
 for(let i=0;i<400;i++)box(c,r()*w,r()*h*.5,r()*1.4,.9,'#ffd4a677')
 for(let i=0;i<200;i++){
  const a=r()*tau,rad=radius*(1+r()**2*.78)
  stroke(c,'#ffb27630',r()*1.6,x+cos(a)*radius,y+sin(a)*radius,x+cos(a)*rad,y+sin(a)*rad)
 }
 oval(c,x,y,radius,radius,'#ffdb98')
 oval(c,x-radius*.021,y-radius*.038,radius*.968,radius*.972,linear(c,x,y-radius,x,y+radius,'#301828','#692430'))
 glow(c,x+.51*radius,y+.83*radius,radius*.6,'#fff8b7ba')
 for(let i=0;i<64;i++){
  const X=w*r(),Y=h*(.07+r()*.37)
  oval(c,X,Y,20+r()*130,r()**3*8,'#240e291c')
  stroke(c,'#ffbea62c',.6,X-60,Y+r()*6,X+70,Y+r()*5)
 }
 for(let j=0;j<3;j++){
  const f=['#803342','#5e263c','#3f2337'][j]
  const p=new Path2D()
  p.moveTo(-3,h)
  for(let u=0;u<=w+14;u+=7){
   let b=h*(.46+j*.072+.045*sin(u*.009+j*5)-r()*.046)
   p.lineTo(u,b)
   if(j>0&&r()<.8){
    p.lineTo(u+3,b-r()*30);p.lineTo(u+6,b)
   }
  }
  p.lineTo(w,h);draw(c,p,f)
  for(let i=0;i<7;i++){
   const a=(i-3)*18+w*(.33+j*.36),b=h*(.31+.049*j+r()*.1)+abs(i-3)*9,d=r()*11+9
   box(c,a,b,d,h-b,f)
   stroke(c,f,d*.18,a+d*.5,b,a+d*.5,b-72*r())
   const roof=new Path2D();roof.moveTo(a-2,b);roof.lineTo(a+d*.5,b-d*(1.2+r()*2));roof.lineTo(a+d+3,b);draw(c,roof,f)
   for(let n=0;n<5;n++)if(r()<.62)box(c,a+d*.4,b+6+n*11,1.6,5,'#ff986d87')
  }
 }
}
function deadTree(c,x,y,scale,r){
 c.save();c.translate(x,y);c.scale(scale,scale)
 function branch(x,y,size,angle,d){
  let ax=x+size*sin(angle),ay=y-size*cos(angle)
  stroke(c,'#1c1626',size*.14,x,y,ax,ay)
  stroke(c,'#bc6c5b4c',size*.018,x+size*.064,y,ax+size*.064,ay)
  if(d>0){
   branch(ax,ay,size*.77,angle-.28+r()*.52,d-1)
   branch(ax,ay,size*(.57+r()*.25),angle+(r()<.5?-1:1)*(.47+r()*.53),d-1)
  }
 }
 branch(0,0,76,-.35+r()*.76,7);c.restore()
}
function chain(c,x,y,d,r){
 for(let j=0;j<d;j+=9){
  c.strokeStyle='#161423';c.lineWidth=2;c.beginPath();c.ellipse(x,y+j,j%2?1:3,6,0,0,tau);c.stroke()
  if(r()<.7)box(c,x+2,y+j-3,1,3,'#f6937344')
 }
}
function arch(c,x,r){
 c.save();c.translate(x,0)
 const stone=linear(c,-30,0,30,0,'#201927','#322132','#181625','#3c2230')
 const top=-350-floor(r()*6)*18
 for(let y=top;y<-36;y+=18){
  const w=46+r()*5
  if(y===top)stroke(c,'#533040',2,-26,y,-5,y-6,24,y)
  box(c,-w/2,y,w,17.5,stone);box(c,-w/2,y,w,.6,'#df745549')
  for(let j=0;j<14;j++)box(c,-w/2+w*r(),y+r()*17,r()*6,r()*2,'#0b0c1b65')
  box(c,-25,y,1,16,'#c366577c')
 }
 mark(c,'M-24 -248L-23 -308L-16 -299L-8 -306L-16 -271L-12 -275L-18 -249Z','#372335')
 mark(c,'M-22 -236L-16 -259L-20 -275L-10 -297L-2 -285L3 -291M6 -324L3 -317L14 -310L11 -296L18 -281M-17 -144L-9 -135L-14 -120L-6 -121L-12 -98',null,'#160f21',1.6)
 for(let sign of [-1,1]){
  c.save();c.scale(sign,1)
  mark(c,'M26 -325L43 -364L39 -326L32 -315L40 -317L24 -278Z','#1c1122','#58303d')
  mark(c,'M8 -342L20 -376L26 -362L19 -333Z','#2e1929')
  c.restore()
 }
 for(let j=0;j<3;j++){
  box(c,-33-j*3,-205-j*4,66+j*6,4,stone);box(c,-33-j*3,-206-j*4,66+j*6,1,'#874f55')
 }
 for(let sign of [-1,1]){
  c.save();c.scale(sign,1)
  mark(c,'M15 -207Q20 -329 184 -396Q41 -297 29 -207Z','#1b1728','#723e49',2)
  mark(c,'M22 -211Q35 -318 170 -388M33 -211Q46 -312 134 -356',null,'#2e1e2d',4)
  chain(c,57,-295,r()*145+18,r)
  chain(c,75,-316,r()*75+25,r)
  c.restore()
 }
 for(let j=0;j<17;j++){
  let x=r()*66-33,d=25+r()*86
  stroke(c,'#160f20',1.3,x,-210,x-3,-203,x+2,-203+d*.45,x-6,-203+d)
  for(let k=0;k<d;k+=9)stroke(c,'#241426',2,x,-210+k,x-6+r()*12,-205+k)
 }
 c.restore()
}
const tile=1440
function ruins(c){
 const r=rng(984032)
 c.translate(0,530)
 for(let i=0;i<55;i++){
  const x=r()*tile,h=45+r()*65
  box(c,x,-h,25,h,'#281a2c')
  if(i%4===0)stroke(c,'#271a2a',5,x-10,-h+10,x+35,-h+10)
 }
 for(let i=0;i<9;i++)deadTree(c,100+i*152,-40,.5+r()*.87,r)
 for(let i=0;i<4;i++)arch(c,180+i*360,r)
 box(c,0,-292,tile,292,linear(c,0,-292,0,0,'#3f163800','#28112555','#17112b97','#a1383b5a','#24132399'))
 for(let i=0;i<163;i++){
  let x=i*9,y=-68-r()**4*60
  stroke(c,'#211426',2,x,-36,x-2,y,x-5,y+8,x-2,y,x+1,y+9)
 }
 box(c,0,-60,tile,5,'#211322');box(c,0,-60,tile,1,'#744348')
}
function pavement(c){
 const r=rng(20625)
 c.translate(0,96)
 box(c,0,-59,tile,290,linear(c,0,-59,0,90,'#181320','#3f2330','#221a2b','#0b0c19'))
 for(let j=0;j<8;j++){
  const y=-56+j*13
  for(let x=-35;x<tile;){
   let w=22+r()*44
   const f=['#453040','#352435','#271f32','#302537'][floor(r()*4)]
   box(c,x+1,y,w-2,12,f);box(c,x+2,y,w-5,.84,'#e3958255')
   for(let i=0;i<8;i++)box(c,x+r()*w,y+r()*10,3+r()*6,.9,'#14142766')
   if(r()<.32)stroke(c,'#180f22',1,x+6,y,x+10,y+4,x+6,y+6,x+w/2,y+12)
   x+=w
  }
 }
 for(let i=0;i<146;i++){
  let x=tile*r(),y=-40+r()*75
  box(c,x,y,r()*24,1,'#ca716438');box(c,x+5,y+3,r()*13,.7,'#c7696034')
 }
 for(let i=0;i<20;i++){
  const x=i*72
  box(c,x,46,71,38,linear(c,x,46,x,84,'#593542','#291c2f','#0e101e'))
  box(c,x+1,46,70,2,'#946054');box(c,x+4,51,64,2,'#1c1021')
  for(let q=0;q<8;q++)box(c,x+72*r(),49+r()*15,r()*6,1+r()*4,'#14102177')
  for(let q=0;q<12;q++){
   const b=x+r()*72
   const angle=r()*36-18,h=55-r()**4*30
   stroke(c,'#0c0d1b',r()*3,b,88,b+angle*.4,65,b+angle,h)
   if(r()<.4)stroke(c,'#241426',1.5,b+angle,h,b+angle*.46,h-4,b+angle*.7,h-8)
  }
 }
 box(c,0,55,tile,82,linear(c,0,55,0,137,'#09091600','#080914','#080914'))
}
function beacon(c,x,t,exit){
 c.save();c.translate(x,-53)
 box(c,-5,-53,10,61,'#181322')
 for(let j=0;j<3;j++){
  box(c,-11+j*2,3-j*5,22-j*4,5,'#251829');box(c,-11+j*2,3-j*5,22-j*4,1,'#70525c')
 }
 mark(c,'M-14 -55L-8 -43L0 -40L8 -43L14 -55Z','#271425','#a56555',1.4)
 const col=exit?'#63f8bf':'#ff6428'
 glow(c,0,-60,65+5*cos(t*7),col+'59')
 for(let i=0;i<4;i++){
  c.save();c.translate((i-1.5)*4,-54);c.rotate(.2*sin(t*9+i));c.scale(1,.65+.31*sin(t*6.8+i))
  mark(c,'M0 1Q-8 -5 -2 -15L-1 -9L5 -24Q3 -15 5 -10Q9 -2 0 1Z',i===1?'#fffbc3':col);c.restore()
 }
 glow(c,0,-58,22,'#ffea9380');c.restore()
}

const shadow='#0d0d19',rim='#995666',ash='#5c3954'
function talon(c,x,y,a,far){
 c.save();c.translate(x,y);c.rotate(a)
 mark(c,'M-9 -5L-24 20L-20 24L-30 36L-18 33L-21 48L-8 32L8 8Z',shadow,far?'#40233b':rim)
 mark(c,'M-21 21L-27 30L-14 25L-9 9Z',ash)
 c.translate(-19,29);c.rotate(-.4+sin(a)*.85)
 mark(c,'M-5 -3L-2 5L-13 30L-9 27L-13 39L-4 45L7 27L5 -2Z',shadow,rim,1.1)
 mark(c,'M-11 34L-6 21L-4 8L-1 32Z','#7b4950')
 for(let i=0;i<4;i++){
  c.save();c.translate(-12+i*4,35+2*sin(i));c.rotate(.47-.27*i)
  mark(c,'M-1 0Q-7 12 1 25Q-3 12 3 0Z',i===3?'#96655a':'#e8ae84',shadow,.9)
  c.restore()
 }
 c.restore()
}
function mask(c,e,t,anger){
 const shade=linear(c,-28,-9,14,21,'#f2cda2','#b79583','#7b5d63','#362439')
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  if(e.kind===1){
   mark(c,'M9 -5L12 -32L11 -55L18 -44L20 -68L28 -43L23 -18L37 -28L25 -10Z',shadow,'#55858a',1.4)
   mark(c,'M16 -12L23 -45L19 -24Z',e.tint)
  }else if(!e.boss&&e.kind===2){
   mark(c,'M5 -4Q36 -22 48 -7L57 -4L41 -1L52 9L26 1L39 12L12 3Z',shadow,rim,1.3)
   mark(c,'M12 -7L36 -9L17 -3Z',e.tint)
  }else mark(c,'M5 -9L17 -24L14 -39L22 -30L31 -53L30 -34L42 -40L27 -24L21 -11L30 -16L12 0Z',shadow,rim,1.25)
  if(e.kind===0||e.boss)mark(c,'M9 -9L22 -23L29 -31L20 -16Z','#523344')
  if(e.boss){
   mark(c,'M8 -5L35 -21L46 -34L42 -21L64 -36L54 -22L60 -20L43 -13L38 -6L10 4Z',shadow,'#d9775a',1.5)
   mark(c,'M21 -8L45 -17L31 -9Z','#ce6654')
  }
  c.restore()
 }
 mark(c,'M-24 -4L-14 -18L-5 -16L-1 -13L6 -18L18 -11L21 2L14 9L18 12L9 21L1 18L-9 28L-16 21L-20 10L-25 9L-21 4Z',shade,'#281625',1.6)
 mark(c,'M-22 -8L-12 -14L-5 -13L-9 -8L-13 -11ZM-19 10L-12 14L-9 27L-15 19Z','#ffe5ba')
 mark(c,'M-20 -6L-9 0L-13 8L-20 4ZM-4 1L10 -7L9 4L-1 8ZM-10 8L-7 11L-11 14L-14 12Z',shadow)
 mark(c,'M8 -15L5 -10L8 -11L1 -4M11 5L4 13L6 14L2 18M-6 -14L-9 -8L-5 -5L-9 -1',null,'#4d3441',1.2)
 const open=1+anger*7+sin(t*5)
 c.save();c.translate(-5,14);c.scale(1,1+open*.062)
 mark(c,'M-12 -2L-1 1L15 -5L5 6L-4 12Z',shadow)
 for(let i=0;i<6;i++)stroke(c,'#f9cf96',1.4,-9+i*3.3,-1+sin(i)*1.4,-7+i*3.2,2+sin(i)*1.8)
 c.restore()
 for(let eye of [-15,2]){
  const y=2+(eye<0?-1:0)
  glow(c,eye,y,13+anger*11,e.tint+'ea')
  oval(c,eye,y,2,1.35,'#fff4cf')
  if(anger>.3)stroke(c,e.tint+'cc',1.2,eye-34*anger,y,eye+13,y)
 }
 if(e.boss){
  mark(c,'M-6 -17L-2 -10L-6 -4L-10 -10Z',e.tint,'#201520')
  glow(c,-6,-10,8,'#ffdd93aa')
 }
}
function body(c,e,t,step,warning,slash,flinch,gone){
 const {tint}=e
 c.save();c.transform(1,0,-.1*flinch,1-gone,0,0)
 for(let sign of [-1,1]){
  c.save();c.translate(11*sign,-62);c.rotate(sign*(.19+step*.38))
  mark(c,'M-9 -5L-11 12L-6 8L-13 30L-8 36L-2 33L3 20L6 26L9 -5Z',shadow,rim,1.3)
  mark(c,'M-8 24L1 13L-4 27L-11 32Z',ash)
  c.translate(-8,30);c.rotate(sign*(-.17-step*.53))
  mark(c,'M-5 -2L7 -2L13 26L17 32L-8 32L3 26L-4 8Z',shadow,rim,1.1)
  mark(c,'M-4 30L-12 33L-6 29L3 27L-1 32L0 29Z','#daae86')
  c.restore()
 }
 const bob=sin(t*4.1+e.x*.02)*2.4+abs(step)*5
 c.translate(0,-58+bob);c.rotate(.35*warning-.47*slash+.27*flinch)
 talon(c,-19,-33,.1+cos(t*3)*.13-warning*.3+slash*.42,true)
 mark(c,'M-14 4L-25 -22L-24 -44L-12 -56L4 -69L0 -59L21 -71L14 -55L37 -66L27 -48L43 -53L29 -39L46 -35L28 -25L45 -9L26 -11L40 14L15 1L27 33L10 21L17 44L-1 20L-16 38L-8 12L-19 16Z',linear(c,-20,-42,25,0,'#24192c','#0d0d18','#0a0a14'),rim,1.4)
 for(let i=0;i<6;i++){
  c.save();c.translate(-10+i*5,-47+i*5);c.rotate(.13*i)
  mark(c,'M0 0L15 -6L9 1L24 -1L7 7Z',i%2?'#3a2236':'#26172a','#5a3444',.8)
  c.restore()
 }
 glow(c,-12,-22,19,tint+'9c')
 for(let i=0;i<4;i++){
  c.save();c.translate(-12+i*.7,-33+i*6)
  mark(c,'M-10 -3L-2 3L9 -3L1 5L-4 5Z','#95665c')
  c.restore()
 }
 for(let i=0;i<8;i++){
  c.save();c.translate(-12+i*5,-4);c.rotate(.33*sin(t*3+i)-.15)
  c.scale(1,.63+.29*sin(i*62))
  mark(c,'M-5 -9L5 -7L1 31L-1 25L-4 55L-8 17Z',shadow,'#352435',.7)
  c.restore()
 }
 talon(c,11,-36,-.33-sin(t*3)*.23-1.01*warning+1.43*slash,false)
 c.translate(-21,-42+sin(t*4)*2);c.rotate(-.15+warning*.24+sin(t*1.8)*.09)
 mask(c,e,t,warning+slash)
 c.restore()
}
function enemy(c,e,t){
 const {x,y,boss,tint,z}=e
 const gone=e.dissolve
 if(gone>=.64)return
 const step=sin(e.travel*.046)*e.moving
 const warning=e.state==='wind'?smooth(e.timer/e.wind):0
 const slash=e.state==='cut'?sin(PI*e.timer/.32):0
 const flinch=sin(clamp(e.hit/.2)*PI)
 c.save();c.translate(x,y);c.scale(z,z);c.globalAlpha*=1-smooth(gone/.6)
 oval(c,0,-1,43,8,'#080914be')
 inkSprite(c,g=>body(g,e,t,step,warning,slash,flinch,gone))
 const opacity=c.globalAlpha
 if(e.hit>.01){
  c.globalAlpha*=e.hit/.2
  glow(c,-9,-72,63,'#ffc66aba')
  stroke(c,'#fffbd3',2.5,-53,-50,26,-97)
 }
 if(warning>0){
  c.globalAlpha=opacity*warning
  glow(c,-12,-104,42,e.tint+'83')
  c.beginPath();c.ellipse(-35,1,75,11,0,0,tau);c.strokeStyle=e.tint;c.lineWidth=1.6;c.stroke()
  stroke(c,e.tint,1,-109,0,-28,0)
 }
 if(slash>.02){
  c.globalAlpha=opacity*slash
  for(let j=0;j<3;j++){
   c.beginPath();c.arc(-55+j*7,-47,58,-PI*.77,-PI*1.42,true)
   c.strokeStyle=e.tint;c.lineWidth=2.8;c.stroke()
  }
 }
 if(e.state!=='sleep'&&!gone){
  c.globalAlpha=opacity
  const half=e.max*4.5
  for(let i=0;i<e.max;i++){
   const x=-half+9*i
   stroke(c,'#090915ed',7,x-1,-171,x+9,-171)
   stroke(c,i<e.hp?e.tint:'#47364e',3,x+1,-171,x+7,-171)
   if(i<e.hp)stroke(c,'#fae8c8',.8,x+1,-172,x+7,-172)
  }
 }
 c.restore()
}

const finish=3720,period=.48
export function makeHunt({lang,reduced=false,cue=()=>{},hero}){
 const enemies=[3,4,4,3,5,8].map((hp,i)=>({
  kind:i%3,x:[526,1076,1576,2080,2620,3350][i],y:[-5,8,-14,9,-3,-9][i],
  tint:['#ff522b','#66ecdc','#fb7d3d','#ed5a85','#71eae6','#ff3e31'][i],
  z:[.88,1,.91,.84,1.05,1.29][i],boss:i===5,wind:[.94,1.04,.85,.82,1,.84][i],
  hp,max:hp,timer:0,hit:0,state:'sleep',travel:0,moving:0,dissolve:0
 }))
 const sparks=[],noise=rng(115401)
 let fallen=0,x=70,y=0,hp=9,t=0,result='',face=1,motion=0,stride=0,run=0,cam=x
 let swing=0,swinging=false,buffer=0,swiped=false,invulnerable=0,shake=0,foot=0,tigerX=-16,tigerY=-10,leap=0
 let backdrop,pillars,floorArt,texture,prevW=0,prevH=0
 function spray(x,y,tint,n=13){
  for(let i=0;i<(reduced?n/3:n);i++){
   const a=noise()*tau,v=60+noise()*180
   sparks.push({x,y,vx:cos(a)*v,vy:sin(a)*v-65,life:.22+noise()*.36,tint:i%3?tint:'#fff4b0'})
  }
 }
 function state(e,name){e.state=name;e.timer=0}
 function tick(dt,dx,dy,attack){
  t+=dt
  shake=max(0,shake-dt*32)
  invulnerable=max(0,invulnerable-dt)
  leap=max(0,leap-dt)
  for(let i=sparks.length-1;i>=0;i--){
   const a=sparks[i];a.life-=dt
   if(a.life<=0){sparks.splice(i,1);continue}
   a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=390*dt
  }
  if(!hp){
   fallen+=dt
   if(fallen>=1.15)result='dead'
   return
  }
  const e=enemies.find(o=>o.hp>0)
  const old=x,oy=y
  if(invulnerable<.72){
   x=clamp(x+dx*dt*181,42,e?e.x-62*e.z:finish)
   y=clamp(y+dy*dt*115,-31,30)
  }
  const dist=Math.hypot(x-old,y-oy)
  stride+=dist*.079
  motion+=(clamp(dist/(dt*150))-motion)*min(1,dt*16)
  run+=dist
  if(run>42){run-=42;if(!(foot++%2))cue('step')}
  if(dx&& !swinging)face=dx>0?1:-1
  if(attack)buffer=.13
  else buffer=max(0,buffer-dt)
  if(!swinging&&buffer>0){
   swinging=true;swiped=false;buffer=0
   if(e&&e.x-x<166)face=1
  }
  if(swinging){
   swing+=dt/period
   if(swing>=.38&&!swiped){
    swiped=true;cue('slash')
    if(e&&face===1&&e.x-x<106+e.z*24&&abs(e.y-y)<47){
     e.hp--;e.hit=.2;e.x+=e.boss?5:12
     shake=2.7;cue('clash')
     spray(e.x-19,e.y-60,'#ffb338',16)
     if(e.hp===0){
      cue('burst');shake=4.2
      spray(e.x,e.y-76*e.z,e.tint,44)
      spray(e.x,e.y-113*e.z,e.tint,23)
     }else if((e.max-e.hp)%3===0){
      leap=.5
      state(e,'stun');e.x+=13
     }
    }
   }
   if(swing>=1){swing=0;swinging=false}
  }
  for(const o of enemies){
   if(o.hp===0)o.dissolve+=dt
   o.hit=max(0,o.hit-dt)
  }
  if(e&&e.hp){
   const gap=e.x-x
   e.timer+=dt;e.moving=0
   if(e.state==='sleep'&&gap<300){state(e,'hunt');cue('door')}
   if(e.state==='hunt'){
    const move=dt*(e.boss?97:85)
    if(gap>98*e.z){e.x-=move;e.travel+=move;e.moving=1}
    e.y+=clamp(y-e.y,-dt*62,dt*62)
    if(gap<123*e.z&&abs(e.y-y)<19){state(e,'wind');e.aim=y}
   }else if(e.state==='wind'&&e.timer>=e.wind){
    state(e,'cut');cue('slash')
   }else if(e.state==='cut'){
    if(e.timer<.15&&gap>64*e.z)e.x-=dt*113
    if(e.timer>=.115&&!e.cut){
     e.cut=true
     if(gap<130*e.z&&abs(y-e.aim)<(e.boss?32:24)&&!invulnerable){
      hp--;invulnerable=.88;shake=5.3;x=max(42,x-42)
      cue('bump');spray(x+16,y-60,'#e05349',12)
      if(!hp){cue('burst');spray(x,y-50,'#cf97ff',42);motion=0;swing=0}
     }
    }
    if(e.timer>.32){e.cut=false;state(e,'rest')}
   }else if((e.state==='rest'&&e.timer>.47)||(e.state==='stun'&&e.timer>.36)){
    e.cut=false;state(e,'hunt')
   }
  }
  const bound=e?e.x-62*e.z:finish
  x=min(x,bound)
  const hop=sin(PI*leap/.5)
  tigerX+=((x-91)+hop*171-tigerX)*min(1,dt*16)
  tigerY+=((y-11)-tigerY)*min(1,dt*8)
  cam+=(x-cam)*min(1,dt*7)
  if(x>=finish&&!e)result='won'
 }
 function step(dt,dx=0,dy=0,attacking=false){
  // Split long frames so that the blade and claw contact windows cannot be skipped.
  while(dt>.000001&&!result){
   const f=min(dt,1/60);tick(f,dx,dy,attacking);dt-=f
  }
 }
 function paint(c,W,H){
  if(!(W>0&&H>0))return
  const k=min(W/412,H/435),w=W/k,h=H/k,ground=h*.715,left=cam-w*.382
  if(prevW!==W||prevH!==H){
   prevW=W;prevH=H
   backdrop=layer(w+20,h+20,ctx=>sky(ctx,w+20,h+20))
   pillars=layer(tile,540,ruins)
   floorArt=layer(tile,238,pavement)
   texture=layer(224,224,g=>{
    const r=rng(53235)
    for(let i=0;i<7000;i++)box(g,r()*224,r()*224,r()**2*3+1,1,r()<.32?'#ffd5b715':'#0b031d32')
    for(let i=0;i<170;i++)box(g,r()*224,r()*224,3+r()*23,.67,'#e8b2a311')
   })
  }
  c.save();c.scale(k,k)
  if(!reduced&&shake>0)c.translate(sin(t*141)*shake,cos(t*113)*shake*.69)
  if(backdrop)c.drawImage(backdrop,-10,-10)
  else sky(c,w,h)
  c.translate(0,ground)
  function loop(offset,image,y,paint){
   const start=-((offset%tile)+tile)%tile
   for(let x=start-10;x<w+12;x+=tile){
    if(image)c.drawImage(image,x,y,tile+.4,image.height)
    else {c.save();c.translate(x,y);paint(c);c.restore()}
   }
  }
  loop(left*.52,pillars,-530,ruins)
  box(c,-12,-152,w+24,174,linear(c,0,-152,0,14,'#ba442900','#e66d5637','#210e2400'))
  if(!reduced){
   c.save();c.scale(4.5,.39)
   for(let i=0;i<6;i++)glow(c,(i*53+t*2+53)%((w+290)/4.5)-30,-175-28*sin(t*.56+i),53,'#e0917138')
   c.restore()
  }
  box(c,-12,54,w+24,h,'#080914')
  loop(left,floorArt,-96,pavement)
  if(texture){
   c.save();c.globalAlpha*=.48
   for(let j=-10;j<h+12;j+=224)for(let i=-10;i<w+12;i+=224)c.drawImage(texture,i,j-ground)
   c.restore()
  }
  c.translate(-left,0)
  const first=max(0,floor(left/362))
  for(let i=first;i*362<left+w+20;i++)beacon(c,362*i,t+i*30,i>=10)
  if(left+w>finish-330){
   c.save();c.translate(finish+34,0)
   glow(c,0,-75,191,'#4efead66')
   mark(c,'M-64 9L-64 -114Q-62 -156 0 -187Q63 -156 64 -114L64 9Z',linear(c,0,0,0,-195,'#d9ffe0','#48d5ad','#174a56','#0d121b'),'#171322',16)
   mark(c,'M-56 9L-56 -112Q-53 -154 0 -176Q55 -153 56 -112L56 9',null,'#81ffce',2)
   for(let i=0;i<23;i++)box(c,-46+i*4,-(t*35+i*i*43)%129,1.2,3,'#e7ffe9')
   for(let sign of [-1,1]){
    c.save();c.scale(sign,1)
    mark(c,'M65 15L65 -123L81 -153L85 -124L78 -112L81 0L90 14Z',linear(c,65,0,84,0,'#785a65','#181427','#2c2235'),'#b97761',1.1)
    mark(c,'M67 -75L73 -97L78 -75L73 -56Z','#13a381','#a4ffd0')
    for(let i=0;i<8;i++)stroke(c,'#946151',1,64,-8-i*15,80,-8-i*15)
    c.restore()
   }
   mark(c,'M0 -221L14 -180L0 -147L-14 -180Z','#12684e','#ffd089',2)
   glow(c,0,-180,29,'#6affbdcc')
   mark(c,'M0 -203L6 -181L0 -164L-6 -181Z','#cdffe1')
   c.restore()
  }
  for(const e of enemies)if(e.x-left<w+96&&e.x-left>-100)enemy(c,e,t)
  const jump=sin(PI*leap/.5)
  c.save();c.translate(tigerX,tigerY)
  oval(c,-2,0,54,8,'#080815bb')
  c.translate(0,-jump*31);c.rotate(-jump*.12)
  drawTiger(c,t,min(1,motion+jump),tigerX>x+30?-1:1);c.restore()
  c.save();c.translate(x,y)
  oval(c,0,0,31,7,'#080914cc')
  glow(c,0,-54,82,'#843bff52')
  if(!hp){
   c.globalAlpha*=1-smooth((fallen-.13)/.57)
   if(!reduced){c.rotate(-.34*smooth(fallen/.49));c.scale(1,1-smooth(fallen/.83)*.4)}
  }else if(invulnerable>.58)c.rotate(-.23*sin((invulnerable-.58)*10))
  if(hp&&invulnerable>0&&sin(t*37)>0&&!reduced)c.globalAlpha=.64
  hero(c,t,face*1.34,stride,motion,1,{crowned:true,swing})
  c.restore()
  if(!hp&&!reduced){
   c.save();c.translate(x,y-54);c.globalAlpha=1-smooth(fallen/.98)
   glow(c,0,0,84,'#a04cff65')
   for(let i=0;i<73;i++){
    const a=i*1.618*tau,d=(30+i%11*12)*smooth(fallen/.91)
    box(c,cos(a)*d,sin(a)*d-i%47+21-fallen*56,1.8,3.4,i%4?'#e1b7ff':'#ffcc73')
   }
   c.restore()
  }
  for(const a of sparks){
   c.globalAlpha=clamp(a.life*6)
   stroke(c,a.tint,1.85,a.x,a.y,a.x-a.vx*.038,a.y-a.vy*.038)
  }
  c.globalAlpha=1
  for(let i=0;i<(reduced?25:75);i++){
   const u=(t*13+i*187.79)%w,b=(i*97.65+t*(7+i%12))%(h*.78)
   box(c,left+u+sin(t+i)*6,30-b,i%3?1:2,1.2,i%4?'#ffc1859b':'#e45945')
  }
  c.translate(left,-ground)
  box(c,-10,-10,w+20,h*.2,linear(c,0,0,0,h*.18,'#050411b0','#05041100'))
  const edge=invulnerable>.55?'#bc11285a':'#07071875'
  for(let i of [-1,1]){
   const a=i===-1?w:0
   box(c,a-10*i,-10,w*.16*i,h+20,linear(c,a,0,a+w*.16*i,0,edge,'#18091200'))
  }
  if(!hp){
   c.globalAlpha=smooth((fallen-.42)/.66)
   box(c,-12,-12,w+24,h+24,'#080611')
  }else if(x>finish-55){
   c.globalAlpha=.88*smooth((x-finish+55)/55)
   box(c,-12,-12,w+24,h+24,'#b9ffdb')
  }
  c.restore()
 }
 return {step,draw:paint,get result(){return result},get hp(){return hp}}
}
