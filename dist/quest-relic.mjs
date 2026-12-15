// Keyhole Moon. A miniature brass movement suspended over the meadow.
// Each panel, the turntable and the hinged lid share one orthographic camera.
const {min,max,sin,cos,hypot,PI,abs}=Math,turn=PI*2
const mix=(a,b,t)=>a+(b-a)*t
const unit=v=>max(0,min(1,v))
function ease(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
const seed=x=>()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)
function color(c,x,y,u,v,...stops){
 const g=c.createLinearGradient(x,y,u,v)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
 return g
}
function tint(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function gleam(c,x,y,r,col,k=1){
 c.save();c.translate(x,y);c.scale(1,k)
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 tint(c,-r,-r,2*r,2*r,g);c.restore()
}
function oval(c,x,y,r,h,col,w=0){
 c.beginPath();c.ellipse(x,y,r,h,0,0,turn)
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
function ray(c,x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function shape(c,col,...p){
 c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath();c.fillStyle=col;c.fill()
}
function flash(c,x,y,r,col='#fff9df'){
 shape(c,col,x-r,y,x-r*.17,y-r*.16,x,y-r*1.52,x+r*.17,y-r*.16,x+r,y,x+r*.14,y+r*.18,x,y+r*1.52,x-r*.14,y+r*.18)
}
function brass(c,left,right){
 return color(c,left,0,right,0,'#724125','#efc466','#fff4ae','#ac702b','#e9a54b','#ffe296','#98511e','#ffe29e','#bd772d')
}
function jewel(c,x,y,w,h){
 shape(c,'#44235a',x-w,y,x,y-h,x+w,y,x,y+h)
 shape(c,'#bd69fc',x-w,y,x,y-h,x+w,y,x,y+h*.15)
 shape(c,'#7340a8',x,y,x+w,y,x,y+h)
 shape(c,'#ffe3fd',x-w,y,x,y-h,x-w*.26,y)
 oval(c,x-w*.25,y-h*.43,.15*w,.13*h,'#fff')
}
export function crown(c,x,y,width,t,reduced){
 if(!(width>0))return
 c.save();c.translate(x,y);c.scale(width/120,width/120);c.lineJoin='round'
 const gold=brass(c,-48,54)
 gleam(c,0,-23,94,'#ffb94c63',.66)
 shape(c,'#462334',-60,-48,-32,-34,-26,-55,-2,-41,26,-55,32,-34,60,-48,46,-4,0,1,-46,-4)
 shape(c,gold,-60,-48,-32,-26,-24,-53,-12,-33,0,-72,12,-33,24,-53,32,-26,60,-48,46,-9,0,-2,-46,-9)
 for(const d of [-1,1]){
  c.save();c.scale(d,1)
  shape(c,'#9c5222',16,-14,24,-47,29,-16)
  shape(c,'#fce18b',24,-47,29,-16,37,-18)
  shape(c,'#863715',36,-15,58,-45,47,-12)
  shape(c,'#fff5b0',58,-45,47,-12,51,-21)
  ray(c,33,-22,57,-45,'#fff8cd',1.5)
  jewel(c,24,-25,3.6,6)
  c.restore()
 }
 shape(c,'#bc722d',0,-68,13,-25,0,-9,-13,-25)
 shape(c,'#fff0a3',0,-68,-13,-25,0,-14)
 shape(c,'#ffdf72',0,-50,12,-24,0,-9,-12,-24)
 jewel(c,0,-27,8,13)
 for(const [u,v] of [[-58,-48],[-24,-53],[0,-71],[24,-53],[58,-48]]){
  oval(c,u,v,3.6,3.6,'#97512c');oval(c,u-.7,v-.7,2.9,2.9,'#fff2a1');oval(c,u-1.8,v-1.8,1,1,'white')
 }
 for(const [v,h,col] of [[-14,16,'#46203b'],[-13,13,gold],[-10,7,'#854025'],[-8,4,gold]]){
  c.beginPath();c.moveTo(-47,v);c.quadraticCurveTo(0,v-8,47,v);c.lineTo(46,v+h);c.quadraticCurveTo(0,v+h-7,-46,v+h);c.fillStyle=col;c.fill()
 }
 for(let i=-4;i<=4;i++)oval(c,9.6*i,-10+2*(i/4)**2,1.6,1.6,'#fff6b5')
 if(!reduced){
  const p=(.5+.5*cos(3.1*t))**5
  flash(c,-24,-53,2+9*p);gleam(c,0,-71,14+7*p,'#ffe094aa')
 }
 c.restore()
}
function velvet(){
 const canvas=document.createElement('canvas'),w=488,h=354
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d',{willReadFrequently:true}),image=c.createImageData(w,h),pixels=image.data,r=seed(523)
 let n=0
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w-.5,y=j/h-.5,f=hypot(x,y*.74),u=x*(6+1.2*y)+sin(5*x+3*y)*.16
  const a=.5+.5*cos(15*u+sin(6*y+u*3))
  const shade=unit(1-f*1.6),grain=r()*4+(((i+j)&1)?2:0)
  const wave=(.2+.8*a*a)*(.66+.34*sin(u*9+y*.92))
  pixels[n++]=5+grain+shade*(11+20*wave)
  pixels[n++]=2+grain+shade*(2+8*wave)
  pixels[n++]=9+grain+shade*(19+33*wave)
  pixels[n++]=254
 }
 c.putImageData(image,0,0)
 return canvas
}
function emblem(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round'
 const gold=brass(c,-39,39)
 // Interlocked F and G cut by hand into the blue enamel.
 for(const [col,w] of [['#2b101e',8],[gold,5.3]]){
  c.beginPath();c.moveTo(-34,26);c.lineTo(-19,26);c.moveTo(-27,26);c.lineTo(-27,-26)
  c.moveTo(-34,-26);c.lineTo(1,-26);c.lineTo(2,-17);c.moveTo(-27,-4);c.lineTo(-9,-4);c.lineTo(-9,-10)
  c.moveTo(30,-13);c.bezierCurveTo(29,-35,-5,-28,-4,0);c.bezierCurveTo(-4,23,14,33,30,20)
  c.lineTo(30,3);c.lineTo(14,3);c.lineTo(14,9);c.moveTo(32,3);c.lineTo(36,3);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 c.restore()
}
// The same trefoil bow, garnet point and two teeth as the labyrinth key.
function key(c,x,y,scale,a,t){
 c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);c.translate(0,-39)
 const g=color(c,-12,-36,9,38,'#d7882c','#fff7a1','#ce7727','#ffdd74','#d1762e','#fffca4')
 c.scale(1-.92*sin(t*PI)**2,1)
 for(const [w,col] of [[6,'#50223d'],[4,g]]){
  oval(c,0,-20,13,13,col,w)
  for(let j=0;j<3;j++)oval(c,cos(j*PI*.5)*13,-20-sin(j*PI*.5)*13,5,5,col,w*.68)
  ray(c,0,-7,0,39,col,w+1);ray(c,0,22,12,22,col,w);ray(c,0,32,12,32,col,w)
  ray(c,12,20,12,26,col,w*.82);ray(c,12,30,12,36,col,w*.82)
 }
 for(const h of [-6,-2,14,17])tint(c,-6,h,12,2,'#fffab8')
 ray(c,-1,-1,-1,37,'#fffddd',1.2);flash(c,0,-20,5)
 c.restore()
}
function gear(c,x,y,r,n,t){
 c.save();c.translate(x,y);c.rotate(t);const g=brass(c,-r,r)
 oval(c,0,0,r*.9,r*.9,'#321b1a',r*.22)
 for(let j=0;j<n;j++){
  c.rotate(turn/n);tint(c,-r/n*1.6,-r,r/n*3.2,.19*r,g)
  if(j%3===0)ray(c,0,0,0,-.87*r,g,r*.097)
 }
 oval(c,0,0,r*.77,r*.77,g,r*.17);oval(c,0,0,r*.27,r*.27,'#c78640');oval(c,0,0,r*.19,r*.19,g)
 oval(c,0,0,r*.1,r*.1,'#291526');c.restore()
}
function trim(c,w,h){
 c.strokeStyle=brass(c,-w,w);c.lineWidth=2.2;c.strokeRect(-w,-h,w*2,h*2)
 c.lineWidth=.8;c.strokeRect(4-w,4-h,w*2-8,h*2-8)
}
function medallion(c,x,y,r,t){
 c.save();c.translate(x,y)
 const g=brass(c,-r,r)
 oval(c,0,0,r,r,'#09081d');oval(c,0,0,r,r,g,2)
 for(const k of [.74,.79,.95])oval(c,0,0,r*k,r*k,'#b6763d',1)
 c.rotate(t)
 for(let j=0;j<36;j++){
  c.rotate(turn/36);ray(c,0,r*.81,0,r*(j%3?.88:.94),g,j%3?.8:2)
 }
 c.restore()
}
function lid(c,etched){
 tint(c,-161,-98,322,196,color(c,0,-96,0,96,'#130f23','#37132f','#1c193d','#120b1d'))
 trim(c,155,93)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  for(let j=0;j<12;j++){
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(92,18,144,13*j-74)
   c.strokeStyle='#c492564c';c.lineWidth=1.1;c.stroke()
  }
  for(let j=0;j<2;j++){
   c.scale(1,-1)
   shape(c,'#a9783e',147,86,98,86,116,81,134,66,147,38)
   shape(c,'#f0c977',147,86,134,66,147,38)
   jewel(c,139,74,4,8)
   ray(c,73,48,126,81,'#d8aa67',1.4)
  }
  c.restore()
 }
 medallion(c,0,0,75,0);c.globalAlpha*=etched;emblem(c,0,0,1.15)
}
function panel(c,side){
 const w=(side?98:161)
 tint(c,-w,-44,w*2,88,color(c,0,-44,0,44,'#070815','#28203b','#10162b','#130d22'))
 trim(c,w-4,39)
 if(side){gear(c,0,0,31,18,0);return}
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  for(const [x,y,r] of [[58,-3,23],[94,11,14],[127,-4,24]]){
   c.strokeStyle=brass(c,x-r,x+r);c.lineWidth=1.4;c.beginPath()
   c.moveTo(x+r,y)
   for(let j=0;j<36;j++){
    const a=turn*j/24,m=r*(1-j/36)
    c.lineTo(x+m*cos(a),y+m*sin(a))
   }
   c.stroke()
  }
  for(const d of [-1,1]){
   c.save();c.scale(1,d)
   shape(c,'#b58443',148,32,105,32,138,25,148,6)
   for(let j=0;j<7;j++)oval(c,43+9*j,28,1.5,1.5,'#ffd688')
   c.restore()
  }
  flash(c,82,-13,6,'#ffd788')
  c.restore()
 }
 medallion(c,0,0,33,0)
 oval(c,0,-4,8,8,'#b77836')
 shape(c,'#b77836',-3,-5,-7,16,7,16,3,-5)
 oval(c,0,-4,6,6,'#030512');shape(c,'#030512',-2,-4,-5,14,5,14,2,-4)
}
// Material coordinates on the box project to two basis vectors. The same
// hinge angle is used for the rim, the interior engraving and the lid.
function movement(c,t,quiet){
 const a=quiet?.15:mix(-.5,.58,ease(-.4,1.22,t))-.81*ease(1.21,4.55,t)
 const ca=cos(a),sa=sin(a),e=.46+.13*ease(1.43,3.5,t),ce=cos(e),se=sin(e)
 const project=(x,y,z)=>[ca*x+sa*z,(ca*z-sa*x)*se-y*ce]
 function plane(f,draw){
  const [x,y]=f(0,0),[u,v]=f(1,0),[p,q]=f(0,1)
  const d=(u-x)*(q-y)-(v-y)*(p-x)
  if(abs(d)<.003)return
  c.save();c.transform(u-x,v-y,p-x,q-y,x,y);draw(d);c.restore()
 }
 function edge(h,w,z,alt,col){
  const dx=sa>0?-w:w
  shape(c,col,...project(-w,h,z),...project(w,h,z),...project(w,h-alt,z),...project(-w,h-alt,z))
  shape(c,col,...project(dx,h,z),...project(dx,h,-z),...project(dx,h-alt,-z),...project(dx,h-alt,z))
 }
 const gold=brass(c,-176,176),soft=brass(c,-157,157)
 const open=ease(1.64,2.49,t)
 for(const i of [-1,1])for(const j of [-1,1]){
  const [x,y]=project(i*141,-113,j*79)
  oval(c,x,y,16,14,color(c,x-15,y,x+15,y,'#865231','#ffdc83','#b47829','#3d182a'))
  oval(c,x,y+8,17,6,'#9f6b39',2)
 }
 edge(-93,167,102,15,gold);edge(-97,167,102,3,'#442734')
 plane((x,y)=>project(x,-47-y,98),()=>panel(c,false))
 plane((x,y)=>project(sa>0?-161:161,-47-y,x),()=>panel(c,true))
 for(const side of [-1,1]){
  const [x,y]=project(157*side,-3,98)
  const g=brass(c,x-9,x+8)
  tint(c,x-8,y,16,91,g)
  for(let j=0;j<4;j++)tint(c,x-10,y+2+(j>1?78:0)+j%2*5,20,3,g)
 }
 edge(0,166,102,10,gold)
 const d=open*1.95,cd=cos(d),sd=sin(d)
 const hinge=(x,z,y)=>project(x,(98+z)*sd+y*cd,-98+(98+z)*cd-y*sd)
 const cover=()=>{
  // The near panel switches from the engraved outside to the velvet inside
  // when its normal turns away from the camera.
  const isUp=se*cd-ce*sd>0
  if(!isUp)shape(c,gold,...hinge(-162,98,0),...hinge(162,98,0),...hinge(162,98,15),...hinge(-162,98,15))
  const side=sa>0?-162:162
  shape(c,gold,...hinge(side,-98,0),...hinge(side,-98,15),...hinge(side,98,15),...hinge(side,98,0))
  plane((x,y)=>hinge(x,y*(isUp?1:-1),isUp?15:0),()=>lid(c,1-.94*ease(2.42,2.96,t)))
  if(isUp)shape(c,gold,...hinge(-162,98,0),...hinge(162,98,0),...hinge(162,98,15),...hinge(-162,98,15))
  ray(c,...hinge(-162,98,15),...hinge(162,98,15),'#fff7bb',2)
 }
 if(d>e)cover()
 plane((u,v)=>project(u,.3,v),()=>{
  tint(c,-166,-102,332,204,gold)
  tint(c,-157,-92,314,184,'#170f20')
  trim(c,150,86)
  const spin=quiet?0:t*1.8
  for(const dir of [-1,1]){
   gear(c,dir*113,36,37,24,-spin)
   gear(c,dir*118,-26,27,15,spin*1.6)
   gear(c,dir*77,-50,20,12,-spin*2)
  }
  medallion(c,0,0,83,spin*.26)
  oval(c,0,0,56,56,'#ca9a54',1.5)
  for(let i=0;i<8;i++){
   const a=turn*i/8+spin*.15
   jewel(c,59*cos(a),59*sin(a),4,6)
  }
  gleam(c,0,0,94,'#ffd372bb')
 })
 if(d<=e)cover()
 const [hx,hy]=project(0,-43,98)
 const u=ease(.45,1.24,t),wind=ease(1.23,1.67,t),dissolve=ease(1.72,2.25,t)
 c.save();c.globalAlpha*=ease(.29,.55,t)*(1-dissolve)
 const x=hx+(1-u)*49,y=hy-(1-u)*113
 gleam(c,x,y,54,'#ffb4397a')
 key(c,x,y,1.17+.55*(1-u),quiet?2:mix(1.01,2.44,u),quiet?0:wind)
 c.restore()
 if(t>1.15&&t<2.6){
  const v=sin(unit((t-1.15)/1.45)*PI)
  gleam(c,hx,hy,56,'#ffb927c4');flash(c,hx,hy,13*v)
 }
 return project
}
// A trunk and tapered, staggered forks. Each seed remembers its position in
// three dimensions, so the blossom cluster turns with the little turntable.
function sapling(){
 const r=seed(9305),branches=[],buds=[]
 function fork(x,y,z,direction,angle,length,level,at){
  const side=length*sin(angle),yy=y+length*cos(angle)
  const xx=x+side*cos(direction),zz=z+side*sin(direction)
  branches.push({x,y,z,xx,yy,zz,level,at})
  if(level>0){
   const count=level===4?5:level===3?3:2
   for(let i=0;i<count;i++){
    const dir=direction+(level===4?i*2.4:(i-1)*.94)+.3*r()
    const a=level===4?.15+i*.26:angle*.47+.18+r()*.87
    fork(xx,yy,zz,dir,a,length*(.68+r()*.19),level-1,at+.152+.035*r())
   }
  }else buds.push({x:xx,y:yy,z:zz,at:at+.117+.182*r(),r:3.7+r()*6,a:r()*turn})
 }
 fork(0,3,0,.59,.13,65,4,0)
 return (c,project,t,quiet)=>{
  if(t<2.08)return
  const [bx,by]=project(0,0,0),a=quiet?.6:t*.64,sa=sin(a),ca=cos(a)
  const pos=(x,y,z)=>project(x*ca+z*sa,y,z*ca-x*sa)
  const age=(t-2.08)/1.34
  gleam(c,bx,by,136,'#ffb23996',.6)
  for(const b of branches){
   if(age<=b.at)continue
   const v=ease(b.at,b.at+.188,age)
   const [x,y]=pos(b.x,b.y,b.z),[u,w]=pos(mix(b.x,b.xx,v),mix(b.y,b.yy,v),mix(b.z,b.zz,v))
   const d=b.level*.93+.5
   const lean=sin(7*b.at+b.xx)*d*v*1.9
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+lean,mix(y,w,.38),u-lean,mix(y,w,.72),u,w)
   c.strokeStyle='#ffa3316a';c.lineWidth=d*2.5;c.stroke()
   c.strokeStyle='#ffdf7a';c.lineWidth=d;c.stroke()
   if(b.level>1){c.strokeStyle='#fffce0';c.lineWidth=d*.38;c.stroke()}
  }
  for(const b of buds){
   if(age<=b.at)continue
   const [x,y]=pos(b.x,b.y,b.z),k=b.r*ease(b.at,b.at+.18,age)
   if(k<.2)continue
   c.save();c.translate(x,y);c.rotate(b.a)
   c.scale(1,.68+sin(b.a)*.24)
   for(let j=0;j<5;j++){
    c.rotate(turn/5)
    oval(c,0,-.6*k,k*.38,k*.62,j%2?'#fff7c4e9':'#ffc870da')
   }
   c.restore()
   oval(c,x,y,k*.35,k*.35,'#fffef7')
   if(k>6)gleam(c,x,y,2.76*k,'#ffb83479')
  }
 }
}
export function makeRelic(){
 const drape=velvet(),tree=sapling(),r=seed(182)
 const stars=Array.from({length:102},()=>[r(),r(),r(),r()*turn])
 return function draw(c,t,reduced=false,anchor){
  const W=c.canvas.width,H=c.canvas.height,k=min(W/490,H/670),x=W*.5
  const y=H*.5+k*(reduced?79:mix(-8,97,ease(1.1,2.48,t)))
  const light=ease(0,.49,t)*(1-ease(4.48,5.49,t)),clock=reduced?0:t
  if(light>0){
   c.save();c.globalAlpha*=light
   c.drawImage(drape,0,0,W,H)
   c.translate(x,y);c.scale(k,k)
   gleam(c,0,-63,354,'#84494b6e')
   gleam(c,0,135,225,'#e1843562',.19)
   gleam(c,0,126,218,'#060511e5',.18)
   for(const [u,v,w,a] of stars){
    const dx=(u-.5)*W/k,dy=(((v-clock*.021*(.5+w)+1)%1)-.5)*H/k+(H*.5-y)/k
    flash(c,dx,dy,1+2.4*w*(.5+.5*sin(clock*1.6+a)),'#eec18094')
   }
   if(t>1.86){
    c.save();c.globalAlpha*=.7*ease(1.86,3.17,t)
    c.translate(0,-90);c.rotate(clock*.17)
    for(const radius of [210,214,232])oval(c,0,0,radius,radius,'#fdc97970',.9)
    for(let i=0;i<72;i++){
     c.rotate(turn/72)
     if(i%9)ray(c,0,213,0,(i%3?219:225),'#ffc9859e',1.3)
     else flash(c,0,224,9,'#f9dda0')
    }
    c.restore()
   }
   const project=movement(c,t,reduced)
   tree(c,project,t,reduced)
   if(t>2.19){
    c.save();c.globalAlpha*=ease(2.19,3.38,t)
    for(let i=0;i<56;i++){
     const phase=(i*.732+clock*.38)%1,a=clock*.67+phase*2.7+i*.89
     const u=cos(a)*(.83+sin(38*i)*.27)*(154-56*phase),v=-234*phase+sin(a)*23
     flash(c,u,v,3.7*sin(phase*PI)+.12,'#fff5b6')
    }
    c.restore()
   }
   c.restore()
  }
  if(t<=3.64)return
  const rise=ease(3.64,4.32,t),u=ease(4.33,5.41,t),land=ease(5.32,5.7,t)
  const tx=anchor?.x??x,ty=anchor?.y??H*.28,tw=anchor?.width??H*.114
  const centerX=mix(x,tx,u),centerY=mix(y-105*k,ty,u)-(reduced?0:54*k*sin(u*PI))
  const w=mix(k*(95+rise*37),tw,u)
  c.save()
  c.globalAlpha*=rise
  if(land<1){
   c.save();c.globalAlpha*=1-land
   gleam(c,centerX,centerY-w*.32,w*1.22,'#ffc247a7')
   for(let i=0;i<15;i++){
    const a=clock+turn*i/15
    flash(c,centerX+cos(a)*w*.73,centerY-w*.3+sin(a)*w*.58,w*.038,'#fff9cb')
   }
   c.restore()
  }
  crown(c,centerX,centerY,w,clock,reduced)
  c.restore()
 }
}
