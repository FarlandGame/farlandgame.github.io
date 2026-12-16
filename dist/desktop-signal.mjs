// FARLAND_GAME. Glass terminals, file shards and the eye in the playback head.
const {PI,min,max,sin,cos,sqrt,hypot,floor,abs,atan2,round}=Math,tau=2*PI
const clip=t=>min(1,max(0,t))
function ease(a,b,x){const f=clip((x-a)/(b-a));return f*f*(3-2*f)}
function random(s){return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
function bake(w,h,paint){
 const e=document.createElement('canvas');e.width=w;e.height=h
 paint(e.getContext('2d'),w,h);return e
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function disc(c,col,x,y,r){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function row(c,col,x,y,a,b,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function radius(c,x,y,r,a,b,d){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,a);g.addColorStop(.4,b);g.addColorStop(1,d);return g
}
// Transients measured on the supplied 105 BPM piano track, in seconds.
const accents=[.55,.98,1.12,1.55,1.98,2.41,2.84,3.12,3.55,3.83,4.27,4.71,5.12,5.55,5.98,6.55,6.99,7.41,7.83,8.26,8.70,9.13,9.41,9.98,10.41,10.84,11.55,11.98,12.42,13.26,13.55,13.98,14.28,14.84,15.13,15.42,15.70,15.99,16.27,16.55,16.86,17.13,17.42,17.71,17.98]
export function pulse(t){
 let i=accents.length-1
 while(i>=0&&accents[i]>t+.036)i--
 if(i<0)return 0
 const dt=t-accents[i]
 return ease(-.036,.016,dt)*(1-ease(.016,.172,dt))
}
function flecks(){
 return bake(168,28,c=>{
   for(let i=0;i<6;i++){
    const x=i*28,k=['#ffffff','#7ceeb3','#fb2e54','#736fff','#adbdc5','#f8c5cb'][i]
    rect(c,'#060515',x+2,3,24,22);rect(c,k,x+3,4,22,18)
    rect(c,'#381e56',x+4,5,20,5);rect(c,'white',x+20,6,3,3)
    rect(c,'#170f28',x+6,13,5,6);rect(c,'#381e56',x+14,13,8,2);rect(c,'#381e56',x+14,17,6,1)
   }
 })
}
const cells=['0011100011100','0111110111110','1111111111111','1111111111111','0111111111110','0011111111100','0001111111000','0000111110000','0000011100000','0000001000000']
const left=(x,y)=>x<=6-(y%4===0||y%4===1?1:0)
function ruby(group,glare){
 return bake(442,350,c=>{
  const rnd=random(6102)
  for(let j=9;j>=0;j--)for(let i=0;i<13;i++){
   const k=rnd()
   if(cells[j][i]==='0'||+!left(i,j)!==group)continue
   const x=i*34,y=j*34,edge=abs(i-6)>4||j>6,lit=.16+.55*k+(edge?0:.18)
   if(glare){
    const l=clip(1-abs(i+j*.55-3)/3)*.74+.23*lit
    rect(c,'rgba(255,215,201,'+l+')',x+2,y+2,30,4)
    rect(c,'rgba(255,61,73,'+l+')',x+1,y+7,31,24);continue
   }
   rect(c,'#350009',x,y+3,34,40)
   const g=c.createLinearGradient(x,y,x+13,y+33)
   g.addColorStop(0,'#ffb3a8');g.addColorStop(.12,'#ff334d')
   g.addColorStop(.18,'rgb('+round(155+99*lit)+',0,32)')
   g.addColorStop(.86,'rgb('+round(77+166*lit)+',0,32)');g.addColorStop(1,'#530011')
   rect(c,g,x+.5,y+.5,33,33);rect(c,'#ff606d',x+1,y+2,2,26)
   const col=lit>.59?'#fff3dc':'#ff9192'
   if(k>.64){
    row(c,col,x+10,y+11,x+23,y+24,3.8);row(c,col,x+23,y+11,x+10,y+24,3.8)
   }else if(k>.32){
    rect(c,col,x+9,y+10,16,15);rect(c,'#ad001c',x+12,y+15,10,7)
   }else if(k>.16)rect(c,col,x+10,y+21,13,3)
   else {rect(c,col,x+10,y+10,13,4);rect(c,col,x+10,y+13,3,13);rect(c,col,x+13,y+16,7,3)}
   if(abs(i-6)<2&&j>0&&j<9)rect(c,'#ff647565',x+(group?1:30),y+3,2,26)
  }
 })
}
export function makeRuby(){
 const halves=[ruby(0,false),ruby(1,false)],shine=[ruby(0,true),ruby(1,true)],bits=flecks()
 const aura=bake(320,320,c=>rect(c,radius(c,160,160,160,'#ef052894','#e900291e','#b0001a00'),0,0,320,320))
 function draw(c,t,reduced,x,y,size,part=-1,rot=0){
  if(size<1.1)return
  const p=reduced?0:pulse(t),a=size*(1+.083*p)
  c.save();c.translate(x,y);c.rotate(rot)
  c.scale(a*(1-.025*p),a*(1+.03*p))
  c.globalAlpha*=part<0?1:.9
  c.drawImage(aura,(part<0?0:part?.19:-.19)-1.21,-1.21,2.42,2.42)
  for(let i=0;i<2;i++){
   if(part!==-1&&i!==part)continue
   c.drawImage(halves[i],-.5,-.385,1,.792)
   if(p>.02){
    const q=c.globalAlpha;c.globalAlpha*=p*.8
    c.drawImage(shine[i],-.5,-.385,1,.792);c.globalAlpha=q
   }
  }
  c.restore()
 }
 // Gravity and tumbling are functions of time, so seeking produces the same event.
 function shards(c,x,y,span,u,red){
  if(u<=0||u>=1)return
  c.save();c.globalAlpha*=ease(0,.04,u)*(1-ease(.32,1,u))
  const rnd=random(red?917:1095)
  for(let i=0;i<74;i++){
   const a=tau*rnd(),r=span*(.16+.86*rnd())*u*(1.55-.65*u)
   const sz=span*(.011+.058*rnd())*(1-.52*u),turn=a*3+u*(8*rnd()-4)
   const xx=x+cos(a)*r,yy=y+.67*sin(a)*r+span*u*u*.39
   c.save();c.translate(xx,yy);c.rotate(turn)
   if(i%4===1)rect(c,red?'#ff4260':'#d4ffef',0,0,sz*.3,sz*.38)
   else c.drawImage(bits,28*(red?i%5?2:5:i%6),0,28,28,-sz*.5,-sz*.5,sz,sz*(.27+.73*abs(sin(turn))))
   c.restore()
  }
  c.restore()
 }
 return {draw,shards}
}
function codeFont(){
 return bake(160,16,c=>{
  c.font='bold 14px monospace';c.textBaseline='top'
  const signs='0110#%@?FA.=%X+.'
  for(let i=0;i<16;i++){c.fillStyle='#f9ffff';c.fillText(signs[i],10*i,0)}
 })
}
// Pack the glyphs once. Rasterise the eye in short rows ahead of the blink,
// avoiding thousands of individual Canvas draw calls on the first beat.
function* paintEye(){
 const font=codeFont().getContext('2d').getImageData(0,0,160,16).data
 const glyphs=new Uint8Array(16*110)
 for(let g=0;g<16;g++)for(let y=0;y<11;y++)for(let x=0;x<10;x++)
  glyphs[g*110+y*10+x]=font[(floor((y+.5)*16/11)*160+g*10+x)*4+3]
 yield
 const tones=[0x080d11,0x142224,0x284145,0x46605d,0x657e79,0x9bac9d,0xc1ccbd,0xfeffe9]
 function* layer(iris){
  const w=iris?660:1580,h=iris?660:638,rnd=random(iris?702:105)
  const canvas=bake(w,h,()=>{}),c=canvas.getContext('2d')
  const pic=c.createImageData(w,h),pixels=pic.data
  for(let j=0;j<h/11;j++){
   for(let i=0;i<w/10;i++){
    let ink,amount=1,glow
    if(iris){
     const x=i*10-325,y=j*11-324,d=hypot(x,y)/330
     if(d>.992||d<.345)continue
     const a=atan2(y,x)
     const v=(.43+.145*cos(a*89+sin(11*d))+.083*sin(45*a+7*d)+.128*cos(a*27-d*4))*(.36+.69*rnd())+.23*sin(d*27)
     const lum=clip(v+.43*ease(.52,.37,d)-.34*ease(.87,.98,d)-.17*ease(.1,-.8,y/330))
     ink=tones[min(7,floor(8*lum))];glow=(.12+.67*lum)/255
    }else{
     const a=abs(i-78.5)/79,b=abs(j-28.5)/29
     if(b>1.16-a*a)continue
     const l=clip(1.13-.83*a*a-.78*b*b+.18*rnd()-.22*b)
     ink=rnd()>.06?0xd4e4dd:0x719490;amount=.92*l;glow=.65*l/255
    }
    const r=ink>>16,g=(ink>>8)&255,b=ink&255
    let pos=floor(rnd()*16)*110
    for(let y=0;y<11;y++){
     let k=((11*j+y)*w+i*10)*4
     const line=amount*(y===10?.52:1)
     for(let x=0;x<10;x++){
      const light=glyphs[pos++]*glow,base=line*(1-light)*(x===9?.42:1)
      pixels[k++]=4+base*r+light*248;pixels[k++]=7+base*g+light*248
      pixels[k++]=8+base*b+light*247;pixels[k++]=255
     }
    }
   }
   if(j%10===9)yield
  }
  c.putImageData(pic,0,0)
  return canvas
 }
 const iris=yield* layer(true)
 const c=iris.getContext('2d')
 for(const [x,y,w,h] of [[189,133,61,35],[255,133,26,35],[189,172,61,20],[255,172,26,20],[410,433,24,13]]){
   rect(c,'#edffffdf',x,y,w,h)
 }
 disc(c,'#ffffff8e',274,223,10)
 const sclera=yield* layer(false)
 return {iris,sclera}
}
export function makeEye(){
 let work=paintEye(),iris,sclera
 function prepare(){
   if(!work)return
   const frame=work.next()
   if(frame.done){({iris,sclera}=frame.value);work=null}
 }
 function eye(c,x,y,w,t,low){
   const open=ease(1.91,3.77,t)*(low?1:1-.73*(ease(2.72,2.82,t)-ease(2.82,2.95,t)))
   if(!open)return
   while(work)prepare()
   const dx=low?0:115*(ease(2.09,2.33,t)-ease(2.83,2.99,t))+74*(ease(3.43,3.6,t)-ease(4.09,4.43,t))
   const dy=low?0:-65*(ease(2.21,3.49,t)-ease(4.06,4.45,t))
   const dilate=ease(4.18,4.83,t)
   c.save();c.globalAlpha*=ease(1.87,3.65,t)
   c.translate(x,y);c.scale(w/1580,w/1580)
   c.beginPath();c.moveTo(-805,0);c.bezierCurveTo(-292,-428*open,267,-428*open,805,0)
   c.bezierCurveTo(295,416*open,-292,416*open,-805,0);c.closePath()
   c.strokeStyle='#9cfdd757';c.lineWidth=7;c.stroke();c.clip()
   c.drawImage(sclera,-790,-320)
   c.translate(dx,dy);disc(c,"#03060a",0,0,330);c.drawImage(iris,-330,-330)
   if(dilate>.001){
     c.globalCompositeOperation='lighter'
     disc(c,'rgba(0,164,92,'+dilate*.71+')',0,0,300)
     c.globalCompositeOperation='source-over'
   }
   disc(c,'#010305',0,0,115+86*dilate+(low?0:7*sin(12*t)))
   c.restore()
 }
 eye.prepare=prepare
 return eye
}
// Dark, scrolling terminal logs. Only the small bright trails are redrawn.
export function makeChamber(w,h){
 const H=min(768,h),W=round(w*H/h),rnd=random(534)
 const back=bake(W,H,c=>{
   rect(c,'#010505',0,0,W,H)
   rect(c,radius(c,W*.5,H*.52,hypot(W,H)*.51,'#0c2e1d','#03130f','#010306'),0,0,W,H)
   c.font='10px monospace'
   const tokens=['0000001','0110 00','NULL','0100101','0010','101010','F_G','1F 00','00F00E']
   for(let y=0;y<H;y+=13)for(let x=0;x<W;x+=60){
     c.globalAlpha=(.026+.091*rnd())*(.5+.5*abs(2*x/W-1));c.fillStyle='#67eea8'
     c.fillText(tokens[floor(rnd()*tokens.length)],x,y)
   }
 })
 const trails=Array.from({length:76},()=>[rnd()*W,rnd(),.5+rnd(),rnd(),rnd()*17])
 const strip=bake(14,230,c=>{
   c.textAlign='center';c.font='11px monospace'
   for(let j=0;j<18;j++){
    c.globalAlpha=(j+1)**2/324;c.fillStyle=j===17?'#d2ffee':'#52f0aa'
    c.fillText(j%5?'01'[j&1]:'F',7,j*13+9)
   }
 })
 return function stage(c,t,low,opacity=1){
  if(opacity<=.001)return
  c.save();c.globalAlpha*=opacity;c.scale(w/W,h/H);c.drawImage(back,0,0)
  const alpha=c.globalAlpha
  for(const [x,z,r,u,k] of trails){
    const y=((k+(low?0:t*.134*r))%1)*(H+270)-70
    c.globalAlpha=alpha*(.06+.23*z)*(.14+.86*abs(2*x/W-1))
    c.drawImage(strip,x,u<.5?H-y:y,10*r,154*r)
  }
  c.restore()
 }
}
