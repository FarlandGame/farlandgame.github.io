// The infected partition. Everything here is scenery on the game's canvas.
const {min,max,sin,cos,floor,round,PI,abs}=Math
const clip=p=>max(0,min(1,p))
function ease(a,b,t){const p=clip((t-a)/(b-a));return p*p*(3-2*p)}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function plate(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=round(w);canvas.height=round(h)
 return canvas.getContext('2d')
}
function box(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function rect(c,col,x,y,w,h,l=1){c.strokeStyle=col;c.lineWidth=l;c.strokeRect(x,y,w,h)}
function gloss(c,x,y,u,v,...inks){
 const g=c.createLinearGradient(x,y,u,v)
 inks.forEach((s,i)=>g.addColorStop(i/(inks.length-1),s))
 return g
}
function line(c,col,w,x,y,u,v){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function halo(c,x,y,w,h,col){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 box(c,g,-1,-1,2,2);c.restore()
}
function text(c,s,x,y,px,color,face='Tahoma, sans-serif',weight='normal'){
 c.fillStyle=color;c.font=weight+' '+px+'px '+face;c.fillText(s,x,y)
}
function xmark(c,x,y,w,col,l){
 line(c,col,l,x-w,y-w,x+w,y+w);line(c,col,l,x+w,y-w,x-w,y+w)
}
function disk(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
// Hard-edged, low-resolution icon built into old dialog boxes.
function skull(c,x,y,s,col){
 const bits=[0x07c0,0x1ff0,0x3ff8,0x7ffc,0x7ffc,0x7ffc,0x4784,0x4784,0x6fac,0x3b78,0x3b78,0x1ff0,0x1550]
 c.save();c.translate(x,y);c.scale(s,s)
 for(let row=0;row<bits.length;row++)for(let k=2;k<15;k++){
  if(bits[row]&(1<<k))box(c,col,k-8.5,row-6.5,1.05,1.05)
 }
 c.restore()
}
function alertIcon(c,i){
 if(i===1||i===4){
  halo(c,0,0,64,61,'#fe170061')
  c.lineJoin='round';c.beginPath();c.moveTo(0,-29);c.lineTo(31,23);c.lineTo(-31,23);c.closePath()
  c.strokeStyle='#ffae95';c.lineWidth=7;c.stroke();c.strokeStyle='#fd3515';c.lineWidth=5;c.stroke()
  box(c,'#fff5e3',-3,-10,6,16);box(c,'white',-3,10,6,5)
 }else if(i===2||i===5){
  halo(c,0,0,66,61,'#fb180077')
  skull(c,0,0,4.7,'#ffb3a5')
 }else{
  halo(c,0,0,76,68,'#ff141283')
  disk(c,0,0,35,'#13030b');disk(c,0,0,33,gloss(c,0,-31,0,33,'#fff5ee','#ff392a','#fd8662'))
  disk(c,0,0,30,gloss(c,0,-30,0,31,'#ff9783','#f2260a','#a6000d','#f1331e'))
  xmark(c,0,2,13,'#5e0007',9);xmark(c,0,0,13,'#ffebe6',9)
 }
}
const alerts=[
 ['Windows Security','VIRUS DETECTED','Worm: Petal.66','QUARANTINE'],
 ['Application Error','SYSTEM FAILURE','0xC0000005','CLOSE'],
 ['Critical Error','YOU LET IT IN','C:\\Archive\\FLOWER','END TASK'],
 ['Windows Explorer','ACCESS DENIED','explorer.exe','RETRY'],
 ['Security breach','INFECTION SPREADING','System files corrupted','CANCEL'],
 ['Unknown process','VIRUS ALERT','flower.exe','REMOVE']
]
function windowArt(i){
 const p=plate(398,202),[name,message,file,action]=alerts[i]
 // Two borders and an inset glass lip catch the light of nearby windows.
 p.translate(3,3)
 box(p,'#060107',0,0,392,196)
 rect(p,'#71000c',-.5,-.5,393,197,4)
 rect(p,'#ff3e37',1.5,1.5,389,193,2)
 rect(p,'#6d0f18',3.5,3.5,385,189)
 box(p,gloss(p,0,4,0,39,'#fa5846','#c3221e','#920911','#6a040d'),4,4,384,35)
 box(p,'#ef584355',4,4,384,13)
 box(p,'#ffa688',4,4,384,1)
 disk(p,22,22,10,'#7f0808');disk(p,22,22,9,'#fe1724');xmark(p,22,22,4,'#ffe9e3',3)
 text(p,name,40,29,18,'#fff5e9','Tahoma, sans-serif','bold')
 box(p,gloss(p,0,5,0,29,'#eca096','#d42113','#880303'),331,5,48,25)
 rect(p,'#450000',331,4,48,26)
 xmark(p,355,18,6,'#510a0b',5);xmark(p,355,17,6,'#ffebe7',4)
 box(p,gloss(p,0,41,0,144,'#31030a','#11050a','#260006'),8,41,376,105)
 box(p,'#ff5e43ad',8,41,376,1);rect(p,'#030209',7,40,378,107)
 p.save();p.translate(58,94);alertIcon(p,i);p.restore()
 text(p,message,109,91,i===4?21:25,'#ffe6d9','Tahoma, sans-serif','bold')
 text(p,file,110,120,18,'#ff8675','monospace')
 box(p,gloss(p,0,147,0,189,'#51131b','#27010b'),8,147,376,41)
 box(p,gloss(p,0,151,0,184,'#d2493c','#55080e','#7d060d'),244,152,125,30)
 rect(p,'#f07963',244.5,152.5,124,29)
 p.textAlign='center';text(p,action,307,173,15,'#fff4ee','Tahoma, sans-serif','bold')
 rect(p,'#db1a16',23,160,197,14);box(p,'#170309',25,162,193,10)
 for(let j=0;j<20;j++)box(p,j%3===0?'#41090c':'#2e0608',26+9.6*j,163,8,8)
 return p.canvas
}
function progress(c,percent){
 for(let j=0;j<20*percent;j++)box(c,j%4===0?'#ff8b67':'#fa251d',29+9.6*j,166,8,8)
}
// A physical rack seen side-on. The vanishing point lies behind the intruder.
function* side(c,w,h,panels,rand){
 const d=min(w,h),cx=w*.5,cy=h*.425
 c.save();c.translate(cx,cy)
 function beam(s,y,col,l){line(c,col,l,s*.18*d,y*.18*d,s*.66*w,y*.66*w)}
 for(let i=0;i<19;i++)beam(1,(i-9)*.26,i%3?'#3c0913':'#610512',.79)
 for(let x=.128*d;x<.55*w;x*=1.35){
  const next=x*1.35,span=next-x
  for(let j=-13;j<=13;j++){
   const k=j*.31
   const y=k*x
   if(y>h*.64||y<-.51*h)continue
   c.save();c.translate(x,y);c.transform(1,k,0,1,0,0)
   const hh=.285*x
   const hot=rand()<.48
   box(c,'#020006',0,0,span,hh)
   box(c,gloss(c,0,0,span,0,'#1d0106','#431015','#15030a'),.03*span,.02*x,.94*span,hh-.03*x)
   box(c,'#0e0105',.07*span,.042*x,.86*span,hh-.068*x)
   if(hot){
    // Recessed monitor.
    const icons=panels[floor(rand()*panels.length)]
    c.globalAlpha=rand()*.36+.19
    c.drawImage(icons,.09*span,.063*x,.82*span,.169*x)
   }else{
    for(let i=0;i<5;i++){
     const v=(.057+.038*i)*x
     box(c,'#2e050b',.09*span,v,.79*span,.022*x)
     box(c,'#8e0a12',.12*span,v,.048*span,.017*x)
     if(rand()<.38)box(c,'#ff675d',.12*span,v,.029*span,.01*x)
     for(let j=0;j<9;j++)if(rand()<.53)box(c,'#100107',(.22+.07*j)*span,v,.042*span,.021*x)
    }
   }
   c.restore()
  }
  box(c,gloss(c,x-.023*x,0,x+.04*x,0,'#170107','#52060d','#050005','#24020b'),x-.02*x,-cy,.055*x,h)
  box(c,'#7c0612',x-.015*x,-cy,.006*x,h)
  yield
 }
 for(let x=.16*d;x<.54*w;x*=1.75){
  const hh=x*1.34
  halo(c,x,-.16*x,.21*x,x*1.4,'#f30014a5')
  box(c,'#49010a',x,-.87*x,.095*x,hh)
  box(c,'#ff3821',x+.033*x,-.855*x,.025*x,hh*.98)
  box(c,'#ffc59c',x+.04*x,-.855*x,.012*x,hh*.98)
  for(let j=0;j<=5;j++)box(c,'#150309',x,-.87*x+hh*j/5,.095*x,hh*.027)
  halo(c,x+.04*x,-.16*x,.095*x,x,'#ff1615cc')
 }
 // Loose data lines hanging from the ceiling.
 for(let i=0;i<39;i++){
  const x=d*(.04+rand()*.2),length=rand()*.8*w
  c.beginPath();c.moveTo(x,-cy)
  c.bezierCurveTo(x+.11*d,-cy+d*rand()*.66,x+length,-cy+rand()*.33*h,x+length,-cy)
  c.strokeStyle=i%6===0?'#c41820aa':'#030005c7';c.lineWidth=rand()**3*5+.42;c.stroke()
 }
 c.restore()
}
function* paint(a,w,h){
 const rand=rng(4041),tiny=[]
 a.panels=[]
 for(let i=0;i<alerts.length;i++){
  const card=windowArt(i),small=plate(96,49)
  a.panels.push(card)
  small.drawImage(card,0,0,96,49)
  tiny.push(small.canvas)
  yield
 }
 const c=plate(w,h),d=min(w,h)
 box(c,gloss(c,0,0,0,h,'#030106','#27020b','#590711','#240007','#040005'),0,0,w,h)
 yield* side(c,w,h,tiny,rand);yield
 c.save();c.translate(w,0);c.scale(-1,1);yield* side(c,w,h,tiny,rand);c.restore();yield
 halo(c,w*.5,h*.35,d*.35,d*.63,'#160007ee')
 halo(c,w*.5,h*.28,d*.62,d*.21,'#e9080a5e')
 for(let j=0;j<7;j++){
  const p=w*.5+(rand()-.5)*d*.21
  box(c,'#e9070b32',p,0,rand()*d*.015,d*.21)
 }
 for(let i=0;i<68;i++){
  const x=w*rand(),y=h*rand(),s=.093*d*(rand()+.48)
  if(abs(x-w*.5)<d*.136&&y>h*.1&&y<h*.8)continue
  c.globalAlpha=.22+rand()*.32
  c.drawImage(tiny[i%6],x-s*.5,y-s*.25,s,s*.505)
  if(i%11===10)yield
 }
 for(let i=0;i<18;i++){
  const m=i%2?1:-1,r=rand()*.28+.164
  const p={x:w*(.5+m*r),y:h*rand(),width:d*(.102+.168*rand()),index:i%6,n:1+floor(3*rand()),dir:m,alpha:.31+.2*rand(),slope:m*(rand()-.5)*.37}
  c.save();c.translate(p.x,p.y);c.transform(1,p.slope,0,1,0,0)
  cascades(c,tiny,p);c.restore()
  if(i%4===3)yield
 }
 c.globalAlpha=1
 yield
 for(let i=0;i<1150;i++){
  const x=rand()*w,y=rand()*h
  box(c,i%12?'#0700057b':'#fe141638',x,y,rand()**5*91+1,rand()*1.7)
 }
 for(let j=0;j<h;j+=3)box(c,'#07000131',0,j,w,1.3)
 const g=c.createRadialGradient(w/2,h*.46,d*.28,w/2,h*.46,max(w,h)*.6)
 g.addColorStop(0,'#02010500');g.addColorStop(.63,'#03010651');g.addColorStop(1,'#040004d4')
 box(c,g,0,0,w,h)
 a.wall=c.canvas
 yield
 for(const p of a.swarm){
  const u=p.width,rr=(p.n-1)*.044
  const back=plate(u*(1+rr)+4,u*(.508+rr)+5)
  back.translate(p.width*(.5+(p.dir<0?rr:0)),p.width*(.254+rr))
  cascades(back,a.panels,p)
  p.image=back.canvas
  yield
 }
}
function cascades(c,panels,p){
 const {width:w,dir,index,n,alpha}=p,h=w*202/398
 for(let j=n-1;j>=0;j--){
  const off=j*.044*w
  c.globalAlpha=alpha*(j===0?1:.6-.41*off/w)
  c.drawImage(panels[index],-w*.5+off*dir,-h*.5-off,w,h)
 }
}
function swarm(W,H){
 const d=min(W,H),clusters=[],rand=rng(317)
 // The first alarm is just inside the peeled triangle. The others stand
 // at different depths, revealed in a wave behind the moving fold.
 function packet(x,y,width,index,time,n,dir,depth,alpha){
  clusters.push({x,y,width,index,time,n,dir,depth,alpha,phase:rand()*PI*2})
 }
 packet(W-d*.081,d*.173,.223*d,1,.08,4,-1,.49,.79)
 packet(W-d*.24,d*.079,.287*d,0,.52,3,-1,.74,1)
 packet(W-d*.09,d*.349,.229*d,5,1.77,3,1,.65,.89)
 packet(W-d*.447,d*.21,.208*d,3,2.38,4,1,.72,.72)
 packet(W-d*.158,d*.48,.25*d,4,3.54,4,1,.61,.8)
 const tall=W<H*.83
 packet(W*.236,H*.156,d*.33,3,4.35,6,-1,.59,.79)
 packet(W*.696,H*.813,d*.345,1,4.54,4,1,.55,.72)
 packet(W*.255,H*.67,d*.39,4,4.86,8,-1,.68,.85)
 packet(W*.836,H*.437,d*.395,2,5.25,8,1,.85,.92)
 packet(W*.635,H*.093,d*.266,0,5.71,4,-1,.77,.94)
 packet(W*(tall?.12:.153),H*.358,d*.485,0,5.86,6,-1,.94,1)
 packet(W*(tall?.873:.872),H*.766,.47*d,5,6.11,6,1,1,1)
 packet(W*.064,H*.868,.38*d,1,6.47,6,-1,.93,.84)
 packet(W*.82,H*.194,.343*d,3,6.62,4,1,1,.98)
 packet(W*.26,H*.529,.301*d,2,6.83,4,-1,.85,.89)
 return clusters
}
function pane(c,art,p,t,quiet,travel,attack){
 const {x,y,width:w,index,time,n,dir,depth,alpha,phase,image}=p
 const f=quiet?0:t,r=quiet?1:clip((t-time)*4.78)
 if(r<=0||!art.panels[index])return
 const fly=(.07*(travel-1)+.222*attack)*depth
 const sx=round(x+(x-art.w*.5)*fly+w*.025*sin(f*.79+phase))
 const sy=round(y+(y-art.h*.4)*fly+w*.03*sin(f*.63+phase)-w*.063*travel)
 const jump=sin(phase+f*97)>.965&&t>3.5&&!quiet
 const off=(n-1)*w*.044,shift=(n-Math.ceil(r*n))*w*.044
 const lx=round(-w*.5),ly=round(-w*101/398),s=w/398
 if(sx+off-lx<0||sy-ly<0||sx-off+lx>art.w||sy+ly-off>art.h)return
 c.save();c.translate(sx,sy)
 if(image){
  // Each cascade has been flattened into one sprite. Reveal from back
  // to front, leaving a broken trail of red title bars.
  if(r<1){
   c.beginPath()
   c.rect(round(lx+min(dir*off,dir*shift)),round(ly-off),w+off-shift,-ly*2+off-shift)
   c.clip()
  }
  c.drawImage(image,round(lx+(dir<0?-off:0)),round(ly-off))
 }else{
  c.globalAlpha=alpha
  c.drawImage(art.panels[index],lx,ly,w,-2*ly)
 }
 if(w>115&&r===1){
  c.save();c.translate(lx,ly);c.scale(s,s)
  progress(c,.21+.79*ease(0,2.73,f-time))
  c.restore()
  if(jump){
   c.globalAlpha=.72
   c.drawImage(art.panels[index],0,81,398,21,lx-w*.08,ly+81*s,w,21*s)
   box(c,'#fa1309',lx-w*.066,ly+99*s,w*.56,1.55)
  }
 }
 c.restore()
}
export function makeVirus(canvas){
 const c=canvas.getContext('2d')
 let art={},bake
 return function draw(t,reduced,x,y,k,travel,attack){
  const w=canvas.width,h=canvas.height,d=min(w,h)
  if(!d)return
  if(w!==art.w||h!==art.h){
   art={w,h,swarm:swarm(w,h)};bake=paint(art,w,h)
  }
  if(bake){
   const budget=t<0?2:t<.24?1:t<1.17?2:4
   for(let j=0;bake&&(j<budget||(!art.wall&&t>1.91));j++){
    if(bake.next().done)bake=null
   }
  }
  if(t<0)return
  const clock=reduced?0:t
  c.save()
  const transition=reduced?1:ease(.86,1.56,t)
  if(transition<1||!art.wall){
   box(c,'#1b000a',0,0,w,h)
   halo(c,w-d*.16,d*.11,d*.38,d*.5,'#c7040e99')
  }
  if(art.wall){c.globalAlpha=transition;c.drawImage(art.wall,0,0);c.globalAlpha=1}
  for(const p of art.swarm)pane(c,art,p,t,reduced,travel,attack)
  // Narrow practical lights reflected from the outer edges of the racks.
  c.globalAlpha=1-.33*attack
  const r=d*.163
  for(const dir of [-1,1]){
   const xx=x+dir*min(.25*d,199*k),yy=y+61*k
   halo(c,xx,yy,r*.83,r*1.52,'#ff0a0a56')
  }
  halo(c,x,y+71*k,r*.93,r*1.9,'#0c0004cf')
  const roll=(clock*.309)%1*h
  box(c,'#ff080a1f',0,roll,w,1.4)
  const rand=rng(813)
  for(let i=0;i<93;i++){
   const j=rand(),v=rand()
   const xx=j*w+sin(clock*.9+i)*d*.02,yy=((v+1-clock*(j+.41)*.034)%1)*h
   const size=d*(.00067+.0031*rand()**3)
   box(c,i%5?'#ff3e257d':'#ffb286bb',xx,yy,size,size*1.32)
  }
  c.restore()
 }
}
