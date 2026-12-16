// The archive collector. Cache the painted metalwork, animate the linkage
// between its rolling body, planted feet and two cable sockets independently.
const {sin,cos,hypot,atan2,PI,min,max}=Math
function ease(a,b,x){const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function stamp(w,h,paint){
 const e=document.createElement('canvas'),s=3
 e.width=w*s;e.height=h*s
 const c=e.getContext('2d')
 c.scale(s,s);c.translate(w/2,h/2)
 c.lineJoin='round';c.lineCap='round'
 paint(c)
 return e
}
function band(c,x,y,u,v,...ink){
 const g=c.createLinearGradient(x,y,u,v)
 ink.forEach((s,i)=>g.addColorStop(i/(ink.length-1),s))
 return g
}
function chrome(c,a,b){
 return band(c,0,a,0,b,'#677389','#ffffff','#b0c1ce','#333645','#0b0c1f','#424a62','#91a3ba')
}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function finish(c,col,line=1,edge='#080a15'){
 c.fillStyle=col;c.fill()
 if(line){c.lineWidth=line;c.strokeStyle=edge;c.stroke()}
}
function poly(c,p,col,line,edge){
 c.beginPath()
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();finish(c,col,line,edge)
}
function lens(c,x,y,a,b,col,line,edge){
 c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);finish(c,col,line,edge)
}
function wire(c,p,col,width){
 c.beginPath();c.moveTo(...p.slice(0,2));c.bezierCurveTo(...p.slice(2))
 c.lineWidth=width;c.strokeStyle=col;c.stroke()
}
function screw(c,x,y,r){
 lens(c,x,y,r,r,chrome(c,y-r,y+r),r*.31)
 lens(c,x,y,r*.54,r*.52,'#03081b',r*.18,'#dbedf0')
 fill(c,'#e1e3df',x-r*.36,y-r*.33,r*.61,r*.29)
}
// Dialogs, turned paper corners and the shutter of an old disk.
function file(c,x,y,r,style){
 c.save();c.translate(x,y);c.rotate(r)
 fill(c,'#101129',-4,-4,9,9)
 fill(c,'#f8fdff',-3.5,-3.5,7.6,7.7)
 fill(c,'#bfc4d1',-3,-3,6.6,6.6)
 if(style===0){
   fill(c,'#092686',-3,-3,6.6,2.1)
   fill(c,'#fff9e2',1.8,-2.8,1.3,1.6)
   fill(c,'#3b4879',-2,.1,4.7,.65)
   fill(c,'#616581',-1.6,1.5,3.8,.65)
 }else if(style===1){
   fill(c,'#2d3962',-3,-3,6.8,6.8)
   fill(c,'#dbdec7',-2.2,-3,4.5,2.7)
   fill(c,'#121826',.6,-2.6,.8,1.9)
   fill(c,'#e6f4ff',-2.2,.3,5,3.3)
   fill(c,'#b4273c',-1.8,.7,4.1,.8)
 }else{
   poly(c,[-3,-3,1,-3,3,0,3,3,-3,3],'#fefffa',.55)
   fill(c,'#565369',.5,-2,2,2)
   fill(c,'#3f7b3b',-2,.5,4,1)
 }
 c.restore()
}
function segment(n){
 return stamp(60,22,c=>{
  c.translate(-25,0)
  const red=band(c,2,0,45,0,'#2a0815','#c13446','#46062a')
  wire(c,[1,0,20,10,39,7,48,.3],'#0e0613',2.2)
  wire(c,[1,0,20,10,39,7,48,.3],red,1.2)
  poly(c,[0,-3,35,-2.8,50,-1.8,50,2,33,3,0,3.4],chrome(c,-3,3),1.2)
  fill(c,'#040922',29,0,17,.8);fill(c,'#e5f1ff',31,-1.5,14,.62)
  poly(c,[0,-3.2,6,-5.7,25,-5,31,-3,32,1,29,4,9,5,0,4],chrome(c,-6,5),1.1)
  fill(c,'#131929',10,-3,14,4.5)
  for(let i=0;i<5;i++){
   const x=11+i*2.7
   poly(c,[x,-2.8,x+1,-2.8,x+.2,.8,x-.8,.8],n===1?'#e7b647':'#94adca',0)
  }
  file(c,6.8,-.25,-.16,n)
  file(c,26,-1,.12,(n+1)%3)
  for(const x of [34,37,44])fill(c,'#181725',x,-2.5,1.7,5)
  fill(c,'#ffb96a',37,-2.25,1.7,2.4)
  screw(c,1,0,4.1);screw(c,49,0,3.5)
 })
}
function talon(c){
 poly(c,[0,-3,8,-2,13,3,16,8,7,2,0,2],chrome(c,-3,3),1.1)
 poly(c,[4,-1,12,-2,17,1,10,1,5,1],'#d9e3f0',.7)
 screw(c,1,0,3.7)
}
function torso(c){
 const g=c.createRadialGradient(-7,-26,1,1,-14,22)
 g.addColorStop(0,'#a4a8ba');g.addColorStop(.35,'#454e75');g.addColorStop(.6,'#14182a');g.addColorStop(.86,'#090718');g.addColorStop(1,'#686d7e')
 lens(c,0,-13,22,22,g,1.6)
 for(let i=0;i<26;i++){
  const a=i*2.4,r=17*Math.sqrt(1-i/26)
  file(c,cos(a)*r,-14+sin(a)*r,cos(i)*.45,i%3)
 }
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  for(let i=0;i<3;i++){
   const y=-28+7*i,x=16+i*2.8
   poly(c,[3,y,x-5,y-2,x,y,x+2,y+7,9,y+8,3,y+6],chrome(c,y-2,y+7))
   fill(c,'#ff4751',5,y+4,3.7,1)
   screw(c,x-1,y+2,1.8)
  }
  c.restore()
 }
 // Floppy drive in the split case.
 poly(c,[-8,-30,8,-30,9,-10,0,-5,-9,-10],band(c,-9,0,9,0,'#354054','#eafaff','#a3acbb','#4b4d69','#9ea6b9'))
 fill(c,'#141320',-6,-26,12,10)
 fill(c,'#445069',-5,-25,10,8)
 fill(c,'#feffe6',-4,-24,8,5)
 fill(c,'#ff0e3c',-3,-23,6,1.2)
 fill(c,'#121325',-6,-14,12,2)
 fill(c,'#e80d2e',2,-14,3,1)
 lens(c,0,3,27,19,'#10182d',1.7)
 for(let d of [-1,1]){
  c.save();c.scale(d,1)
  poly(c,[3,-10,17,-17,27,-11,28,-1,24,7,18,8,14,0,3,-3],chrome(c,-16,7))
  poly(c,[8,-7,16,-14,25,-10,26,-6,21,-4,18,-7,13,-4],chrome(c,-13,-4),.6)
  file(c,22,-7,.42,0)
  screw(c,24,1,2.4)
  wire(c,[19,7,26,10,25,21,16,24],'#120718',4)
  wire(c,[19,7,26,10,25,21,16,24],'#ac1634',1.8)
  poly(c,[7,15,20,7,22,13,19,21,7,24],chrome(c,9,24))
  screw(c,17,16,3)
  c.restore()
 }
 poly(c,[0,-15,10,-10,14,-4,18,-2,20,7,12,14,7,18,0,22,-7,18,-12,14,-20,7,-18,-2,-14,-4,-10,-10],band(c,0,-14,0,21,'#606b87','#131425','#04040e','#210615','#101323'))
 for(let i=-2;i<=2;i++)fill(c,'#a2b1c8',i*2.8-.6,14-Math.abs(i),1.2,4.5)
 for(let d of [-1,1]){
   c.save();c.scale(d,1)
   poly(c,[.4,-12,10,-14,16,-7,12,-5,2,-3],chrome(c,-14,-3))
   poly(c,[1,-4,12,-7,18,-4,12,-2,2,.5],'#97a6be',.7)
   for(let [x,y,r] of [[6.2,6,5.7],[15,2,3.3],[11.3,-4.8,2.25],[5,-7.2,1.8]]){
    lens(c,x,y,r+1.1,r+1.1,chrome(c,y-r,y+r),.8)
    const p=c.createRadialGradient(x-.16*r,y-.26*r,.06*r,x,y,r)
    p.addColorStop(0,'#ffefbb');p.addColorStop(.18,'#ff764f')
    p.addColorStop(.43,'#ff0029');p.addColorStop(.75,'#830221');p.addColorStop(.93,'#150517');p.addColorStop(1,'#ff3035')
    lens(c,x,y,r,r,p,.64)
    lens(c,x-r*.44,y-r*.51,r*.22,r*.15,'#fff',0)
    fill(c,'#fff9de',x-r*.06,y-r*.77,r*.48,r*.09)
   }
   c.restore()
 }
}
function jaw(c){
 poly(c,[-4,-3,3,-4,6,3,6,13,2,18,-4,21,1,16,1,6,-4,5],chrome(c,-3,17),1.2)
 poly(c,[0,3,4,7,1,13,-2,16,-6,16,-3,13,-2,7],chrome(c,4,15))
 poly(c,[5,6,5,13,2,16,3,10],'#ff4a49',.35)
 screw(c,0,1,4.6)
}
function socket(c){
 poly(c,[-3,-7,3,-7,3,-2,1.5,2,-1.5,2,-3,-2],band(c,-3,0,3,0,'#2b1d30','#f4e3e3','#61627b','#1b1924'),.72)
 fill(c,'#301732',-2,-2.4,4,1.7)
 fill(c,'#ff314c',-1.6,-2.1,3.2,.7)
 screw(c,0,-6,3.25)
}
function bloom(c){
 const g=c.createRadialGradient(0,0,0,0,0,18)
 g.addColorStop(0,'#ffc397');g.addColorStop(.17,'#ff2445');g.addColorStop(.55,'#ee00232c');g.addColorStop(1,'#f9082700')
 fill(c,g,-18,-18,36,36)
}
function link(c,p,x,y,u,v,width){
 const len=hypot(u-x,v-y)
 c.save();c.translate(x,y);c.rotate(atan2(v-y,u-x))
 c.scale(len/50,width);c.drawImage(p,-5,-11,60,22);c.restore()
}
// Four alternating pairs. Two phased banks carry the weight at all times.
// Each set is hip, raised knee, ankle and toe in the open stance.
const rigs=[
 [14,-12,33,-34,53,-28,61,8],
 [20,-10,51,-25,78,-16,93,15],
 [20,-2,54,-8,74,7,80,31],
 [20,7,42,6,52,21,48,44]
]
export function cacheSpider(){
 const body=stamp(72,88,torso),mandible=stamp(22,48,jaw)
 const grip=stamp(10,22,socket)
 const toe=stamp(38,20,c=>{c.translate(-8,0);talon(c)})
 const links=[0,1,2].map(segment),flare=stamp(36,36,bloom)
 return function crawler(c,x,y,s,t,low=false){
  if(!(s>0))return
  const sec=low?1.8:t
  const seize=ease(.97,1.16,sec)-ease(1.16,1.46,sec)
  const yank=ease(3.21,3.52,sec)-ease(3.59,3.85,sec)
  const travel=1-ease(1.07,1.54,sec)+ease(3.99,4.35,sec)
  const tension=.5+.5*cos(sec*11)
  const beat=seize+yank
  const bob=sin(9*sec)*1.25+travel*sin(36*sec)*.7+seize*4-yank*4
  const rock=sin(6*sec)*.05-.095*yank+.03*travel
  c.save();c.translate(x,y);c.scale(s,s)
  for(let j=0;j<4;j++)for(let d of [-1,1]){
   const [a,b,k,l,m,n,u,v]=rigs[j]
   const phase=sec*15+j*PI+(d>0?0:PI)+j*.17
   const walk=.31+travel*.69+.17*beat
   const stride=cos(phase)*walk,lift=max(0,sin(phase))*walk
   const hx=a,hy=b+bob+rock*a*d
   const knee=k+3*stride+beat*2,ky=l-4*lift+bob*.33+beat*3
   const foot=u+stride*4-j*beat*1.6,fy=v-lift*10
   const ankle=m+stride*3-j*beat,ay=n-5*lift+2*beat
   c.save();c.scale(d,1)
   link(c,links[1],hx,hy,knee,ky,1-j*.07)
   link(c,links[0],knee,ky,ankle,ay,.89-j*.06)
   link(c,links[2],ankle,ay,foot,fy,.69-j*.05)
   c.translate(foot,fy);c.rotate(1.07+.10*j+.19*stride);c.scale(.66,.65)
   c.drawImage(toe,-11,-10,38,20)
   c.restore()
  }
  c.save();c.translate(0,bob);c.rotate(rock);c.drawImage(body,-36,-44,72,88)
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.28+.13*tension+.45*beat
  for(const d of [-1,1])c.drawImage(flare,6*d-18,-12,36,36)
  c.restore()
  c.restore()
  for(let d of [-1,1]){
   c.save();c.scale(d,1)
   const a=11.5-rock*d*18,b=17+bob+rock*11*d
   const locked=ease(.85,1.03,sec)*(1-ease(4.21,4.42,sec))
   if(locked>0){
    c.save();c.globalAlpha*=locked
    wire(c,[a,b,a-2,b+3,10,26,10,31],'#170c1a',3.4)
    wire(c,[a,b,a-2,b+3,10,26,10,31],'#d10f44',1.45)
    c.drawImage(grip,5,23,10,22);c.restore()
   }
   c.translate(a,b)
   c.rotate(atan2(a-10,34-b)-.05*(1-tension)-.085*beat-.31*travel)
   c.scale(1,hypot(a-10,34-b)/17)
   c.drawImage(mandible,-11,-24,22,48);c.restore()
  }
  c.restore()
 }
}
