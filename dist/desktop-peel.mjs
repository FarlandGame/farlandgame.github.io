// The underside of the cabin display. Everything lives on an isolated,
// transparent canvas. No screen capture or OS windows are involved.
const { sin, cos, exp, abs, PI, floor, min, max } = Math
const sat = x => min(1,max(0,x))
const mix = (a,b,t) => a+(b-a)*t
function ease(a,b,t) {
  const x=sat((t-a)/(b-a))
  return x*x*(3-2*x)
}
function seed(n) {
  return () => (n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296
}
function surface(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a.getContext('2d')
}
function box(c,k,x,y,w,h) {
  c.fillStyle=k;c.fillRect(x,y,w,h)
}
function shade(c,x,y,u,v,...cols) {
  const g=c.createLinearGradient(x,y,u,v)
  for(let j=0;j<cols.length;j++)g.addColorStop(j/(cols.length-1),cols[j])
  return g
}
function glow(c,x,y,w,h,color) {
  c.save(); c.translate(x,y); c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00')
  box(c,g,-1,-1,2,2); c.restore()
}
function ink(c,k){c.fillStyle=k;c.fill()}

// Two cached textures. A displaced code field behind the wallpaper and
// a single sculpted glyph mask that can move independently of the fold.
function field() {
  const c=surface(1180,1140), r=seed(731)
  const rows=['LAYER_0  ::  SURFACE DETACHED', '0x0000DEAD', 'YOU LEFT IT OPEN', 'VOID_ENTITY_FAILURE', 'ROOT / R', 'DO_NOT_LOOK_BEHIND', 'SYS_LAYER_1', 'F L O W E R', 'ERROR  //  UNKNOWN DEVICE', 'EYES=OPEN', 'FARLAND.EXE', 'WATCHING_YOU', '01000001 01010111 01000001 01001011 01000101', 'WALLPAPER_SEAL', 'PATH NOT FOUND', 'CLOSE_IT_NOW']
  box(c,'#0b0007',0,0,1180,1140)
  glow(c,764,194,586,525,'#510407a0')
  for(const f of [15,20,24]){
    c.font='bold '+f+'px monospace'
    for(let x=-132;x<1180;x+=f*15){
      for(let y=0;y<1150;y+=f*1.27){
        if(r()<.17)continue
        c.globalAlpha=r()**2*f*.021+.075
        c.fillStyle=r()<.15?'#ff8b70':'#ff3639'
        const str=r()<.6?rows[floor(r()*rows.length)]:'0x'+floor(r()*4294967296).toString(16).toUpperCase()
        c.fillText(str,x,y,15*f-7)
      }
    }
  }
  c.globalAlpha=1
  for(let j=0;j<450;j++)box(c,r()<.5?'#0000008c':'#c4000a29',r()*1180,r()*1140,r()*380,1+3*r())
  for(let j=0;j<1140;j+=4)box(c,'#0000006b',0,j,1180,1)
  return c.canvas
}
function* mask() {
  const c=surface(1170,1280),r=seed(677)
  c.translate(585,580);c.scale(500,500)
  glow(c,0,-.05,1.17,1.29,'#000000')
  c.beginPath(); c.ellipse(0,-.04,.895,1.076,0,0,2*PI); ink(c,'#050004')
  glow(c,-.19,-.63,.8,.64,'#762522')
  glow(c,.52,-.26,.37,.81,'#73131c')
  // The face is sampled in curved rows. Deep sockets and a crescent void
  // separate the eye reflections and teeth from the bright glyphs.
  const top=x=>.392-.31*abs(x/.735)**2.24+.011*sin(12*x)
  const base=x=>1-.915*(x/.735)**2+.025*sin(6*x)
  const chars='.,:-=*+!i|/01X8H$#@'
  c.save(); c.scale(.002,.002)
  c.font='bold 12px monospace'
  c.textAlign='center'
  const tone=(v)=>'rgb('+floor(255*sat(v*1.75))+','+floor(209*sat(v*v))+','+floor(172*sat(v*.9))+')'
  const colors=Array.from({length:32},(_,i)=>tone(i/29))
  const rise=(x,y,w,h)=>exp(-(x*x/(w*w)+y*y/(h*h)))
  for(let j=-45;j<48;j++)for(let i=-50;i<=50;i++){
    if(i===-50 && j%7===0)yield
    const u=i*.019,v=j*.024
    const y=v+.026*sin(u*6+v*3)+.012*cos(u*4-v*9), x=u+.018*sin(v*5)
    const a=abs(x+.025*y),edge=(x/.91)**2+((y+.06)/1.08)**2
    if(edge>1.01+r()*.024||y>top(x)&&y<base(x)&&a<.74)continue
    const bore=((a-.383)/.294)**2+((y+.186+.27*(a-.383))/.228)**2
    if(bore<.86+.10*sin(x*28)+.08*sin(29*y))continue
    let light=.33+.31*rise(x+.18,y+.77,.65,.25)+.29*rise(a-.47,y+.46,.27,.14)
    light+=.6*rise(a-.60,y-.028,.234,.128)+.54*rise(x+.04,y+.04,.094,.29)
    light-=.34*rise(a-.35,y-.04,.21,.22)+.34*rise(a-.1,y-.162,.062,.072)
    light+=.11*sin(19*x+7*y)+.1*cos(29*y+8*x)+.11*sin(x*7-y*5)
    light+=.14*rise(a-.53,y+.66,.1,.6)+.49*rise(edge-1,0,.045,1)
    light*=sat((bore-.92)*1.7)*sat(1.8-2.9*y)+.045
    light*=.42+1.16*r()
    if(r()<.065||light<.034)continue
    c.fillStyle=colors[min(31,floor(light*29))]
    c.fillText(chars[floor(sat(light*.61+.32*r())*(chars.length-1))],x*500,y*500)
  }
  c.restore()
  // Occlude the underpainting at the sockets. Keep the inner edges ragged.
  for(const side of [-1,1]){
    c.save(); c.translate(side*.383,-.184); c.rotate(-side*.25)
    c.beginPath(); c.ellipse(0,0,.287,.207,0,0,PI*2); ink(c,'#040002')
    glow(c,0,.018,.317,.227,'#0b0002')
    c.restore()
  }
  c.beginPath()
  for(let i=0;i<=120;i++){const u=i*.01225-.735;c.lineTo(u,top(u))}
  for(let i=120;i>=0;i--){const u=i*.01225-.735;c.lineTo(u,base(u))}
  c.closePath(); ink(c,'#020002')
  yield
  // Crooked teeth, with a dim second row ending deep inside the silhouette.
  c.save();c.clip()
  for(const side of [1,-1])for(let row=1;row>=0;row--){
    const line=side>0?top:base
    let x=-.736
    while(x<.736){
      const w=.018+r()*.033
      const a=x+w*.48, gap=max(0,base(a)-top(a)), y=line(a)+side*row*.026
      const len=min(gap*(.18+.20*r()),.053+.15*r())*(1+.1*row)
      const tipX=mix(a,a*.78,len*2)+.017*(r()-.5)
      const tipY=y+side*len
      const ivory=r()>.7?'#ffedce':'#ffac8d'
      c.globalAlpha=(row ? .27 : .98)*(.48+r()*.52)
      c.beginPath();c.moveTo(x,line(x)-side*.01)
      c.lineTo(x+w*.94,line(x+w*.94)-side*.01)
      c.quadraticCurveTo(a+w*.47,y+side*len*.4,tipX,tipY)
      c.quadraticCurveTo(a-w*.5,y+side*len*.52,x,line(x))
      ink(c,shade(c,a,y,a,tipY,'#450007','#bc483a',ivory))
      c.strokeStyle='#140005';c.lineWidth=.0018; c.stroke()
      x+=w
    }
  }
  c.restore()
  for(let y=-1.12;y<1.08;y+=.01)box(c,'#00000985',-.922,y,1.844,.003)
  return c.canvas
}

function penumbra() {
  // The fold has a soft contact shadow. Rasterise a small, smoothly
  // feathered silhouette once and scale it with the sheet at runtime.
  const c=surface(256,256), surfaceData=c.createImageData(256,256)
  const data=surfaceData.data
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
    const x=i*5-280, y=j*5
    const edgeX=x-145+132*sat(y/800), edgeY=967-y-100*sat(x/900)
    const a=ease(-108,89,edgeX)*ease(-122,32,edgeY)*ease(0,140,y)*ease(0,148,1000-x)
    const p=(j*256+i)*4
    data[p+1]=7;data[p+2]=29;data[p+3]=floor(a*223)
  }
  c.putImageData(surfaceData,0,0)
  return c.canvas
}

// v runs down the page, u across it. The spine u=v stays on the screen,
// while the other two edges roll back at the ends of the crease.
function paper(c,t,pull,zoom) {
  const wave=sin(t*3.6)+pull*sin(t*19)
  const x=(u,v)=>112+888*u+(v-u)*(970*exp(-9*v)-54*v+26*sin(4*v+t*3)+11*wave)
  const y=(u,v)=>888*v+(v-u)*(-970*exp(-9*(1-u))+54*(1-u)+22*sin(3*u-t*3)+9*wave)
  const tipX=x(0,1),tipY=y(0,1)
  function sheet() {
    c.beginPath(); c.moveTo(112,0)
    for(let j=1;j<=40;j++)c.lineTo(x(0,j/40),y(0,j/40))
    for(let j=1;j<=40;j++)c.lineTo(x(j/40,1),y(j/40,1))
    c.closePath()
  }
  c.save()
  c.beginPath(); c.moveTo(0,0);c.lineTo(112,0);c.lineTo(1000,888);c.lineTo(1000,1000);c.closePath()
  ink(c,shade(c,471,529,557,443,'#0046a8','#1366d9','#0d3e91','#031e55'))
  sheet()
  const g=c.createLinearGradient(556,444,tipX,tipY)
  for(const [s,k] of [[0,'#763944'],[.025,'#957984'],[.074,'#c7b9c3'],[.15,'#e3edf4'],[.24,'#b8ccd9'],[.42,'#eef6ff'],[.62,'#c0d3e1'],[.8,'#edf6fa'],[1,'#d0cddd']])g.addColorStop(s,k)
  ink(c,g)
  c.beginPath()
  for(let j=1;j<13;j++){
    const d=j/13
    for(let m=0;m<=18;m++){
      const u=m/18*d
      if(m)c.lineTo(x(u,d),y(u,d))
      else c.moveTo(x(u,d),y(u,d))
    }
    for(let m=0;m<=18;m++){
      const v=d+m/18*(1-d)
      if(m)c.lineTo(x(d,v),y(d,v))
      else c.moveTo(x(d,v),y(d,v))
    }
  }
  c.lineWidth=1.65; c.strokeStyle='#243b5b5a'; c.stroke()
  // The stamp shares the paper's local tangent, so the print bends with it.
  function stamp(text,u,v,font) {
    const w=font*.6/888
    c.strokeStyle='#8a1c385e'; c.lineWidth=3.4; c.beginPath()
    for(let j=0;j<2;j++){
      const b=v+(j ? .5 : -1.27)*font/888
      for(let i=-1;i<=text.length+1;i++){
        const a=u+w*(j?text.length-i:i)
        c.lineTo(x(a,b),y(a,b))
      }
    }
    c.closePath(); c.stroke()
    c.fillStyle='#8122389c'; c.font='bold '+font+'px monospace'
    for(let j=0;j<text.length;j++){
      const a=u+w*j,b=x(a,v),d=y(a,v)
      c.save();c.translate(b,d);c.rotate(Math.atan2(y(a+w,v)-d,x(a+w,v)-b))
      c.fillText(text[j],0,0); c.restore()
    }
  }
  stamp('LAYER_0 // DO NOT PEEL',.128,.84,35)
  stamp('SEALED  0x07',.225,.56,23)
  c.save(); c.translate(x(.028,.21),y(.028,.21)); c.rotate(PI/2+.11)
  c.font='bold 14px monospace'; c.fillStyle='#731d3339'
  c.fillText('0x46 0x4C 0x4F 0x57 0x45 0x52  /  PROPERTY OF FARLAND  /  SEAL 01',0,0,490)
  c.restore()
  c.restore()
  // A last little independent twitch of the trapped pointer.
  c.save(); c.translate(tipX+3+pull*4*cos(32*t),tipY+4+pull*7*sin(29*t))
  c.scale(1/zoom,1/zoom)
  c.beginPath();c.moveTo(0,0);c.lineTo(0,27);c.lineTo(7,20);c.lineTo(11,30)
  c.lineTo(16,28);c.lineTo(12,18);c.lineTo(21,18);c.closePath()
  c.lineWidth=3.4;c.strokeStyle='#100e20';c.stroke();ink(c,'white');c.restore()
}

function stare(c,face,x,y,size,angle,t,fury) {
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
  const r=seed(floor(t*32))
  const pulse=.62+.22*sin(t*21)+.11*cos(33*t)
  const volts=fury*max(0,sin(32*t))
  const rip=sat((t-5.77)*4)
  // The lower jaw opens as its head crosses the fold.
  const h=.76+.41*rip+fury*.072*sin(26*t)
  const seam=.353
  const py=580+seam*500
  c.drawImage(face,0,0,1170,py,-1.17,-1.16,2.34,1.16+seam)
  c.drawImage(face,0,py,1170,1280-py,-1.17,seam-.002,2.34,(1.4-seam)*h)
  if(fury>.01){
    c.globalAlpha*=fury*.86
    for(let i=0;i<1+3*volts;i++){
      const sy=floor(180+r()*845), sh=3+floor(r()*22)
      const offset=(r()-.5)*(.08+.24*volts)
      c.drawImage(face,0,sy,1170,sh,-1.17+offset,sy/500-1.16,2.34,sh/500)
    }
  }
  c.restore()
  for(const side of [-1,1]){
    const a=side*.383,b=-.177
    c.save()
    c.translate(x+size*(a*cos(angle)-b*sin(angle)),y+size*(b*cos(angle)+a*sin(angle)))
    c.scale(size,size);c.globalCompositeOperation='lighter'
    glow(c,0,0,.33,.29,'#ac0012a0')
    glow(c,0,0,.125,.114,'#fa0700')
    glow(c,0,0,.049,.052,'#fff9b9')
    glow(c,0,0,.48*(pulse+fury),.016,'#ff1708c0')
    glow(c,0,0,.22,.005,'#ffcfaa')
    glow(c,0,0,.01,.111,'#ff48166a')
    c.beginPath();c.arc(0,0,.018+fury*.01,0,PI*2);ink(c,'#ffffee')
    c.restore()
  }
}
function under(c,img,t,fury,scale) {
  c.save()
  c.beginPath(); c.moveTo(1000-890*scale,0);c.lineTo(1000,0)
  c.lineTo(1000,890*scale);c.closePath();c.clip()
  c.drawImage(img,-90,-75+7*sin(t),1180,1140)
  const r=seed(floor(t*17)+370)
  for(let j=0;j<2+fury;j++){
    const y=r()*830*scale,h=3+18*r()
    c.drawImage(img,90,y+68,1000,h,-15+r()*(30+fury*72),y,1000,h)
  }
  c.restore()
  for(let j=0;j<14;j++){
    const x=434+((j*137)%536),y=36+(j*181)%413
    const opacity=sat((t-1.34-j*.065)*1.6)*sat(.76+.29*sin(t*3.66+j*84)+.1*cos(j+t*37))
    if(opacity<.02||x-y<1020-890*scale)continue
    c.save();c.globalAlpha*=opacity
    for(const eye of [-9,9]){
      glow(c,x+eye,y,35,20,'#ff0000fa')
      c.beginPath(); c.ellipse(x+eye,y,7,3.7,0,0,2*PI);ink(c,'#ff443e')
      box(c,'#620007',x+eye-1,y-3,2,6)
    }
    c.restore()
  }
}

// Fingers cast their own shadow on the paper, outside its clipped geometry.
function feelers(c,t,pull) {
  if(pull<=.01)return
  const r=seed(floor(t*23))
  c.save()
  for(let j=0;j<4;j++){
    const nodes=[]
    for(let i=0;i<=36;i++){
      const u=pull*i/36
      const x=1040-u*(880-93*j)+18*u*sin(u*12+t*7+j)
      const y=365+66*j+u*(442-117*j)+u*66*sin(u*7+t*6+j)+22*sin(12*u+t*7)
      const w=(18+6*sin(u*18+t*4+j))*(1-u)**.44
      nodes.push([x,y,w])
    }
    for(const [offset,fill,stroke,width] of [[23,'#04001282','#03000746',22],[0,'#1f0008','#e4102080',11],[0,'#0e0007','#ff3439',2.8]]){
      c.beginPath()
      for(const [x,y,w] of nodes)c.lineTo(x,y-w+offset)
      for(let i=36;i>=0;i--){const [x,y,w]=nodes[i];c.lineTo(x,y+w+offset)}
      c.closePath();c.lineWidth=width;c.lineJoin='round';c.strokeStyle=stroke;c.stroke();ink(c,fill)
    }
    c.font='bold 13px monospace'
    for(const [x,y,w] of nodes){
      if(r()<.20)c.fillText(r()>.5?'1':'0',x,y+4)
      box(c,'#fe2a44',x+r()*5,y+(r()-.5)*w*1.65,2.5,2.7)
    }
  }
  c.restore()
}

export function makePeel(canvas) {
  const c=canvas.getContext('2d')
  const prepareMask=mask()
  let code,face,shadow
  return (seconds,reducedMotion=false)=>{
    const w=canvas.width,h=canvas.height, d=min(h*1.07,w*1.14)
    const t=max(0,seconds), tear=reducedMotion?0:ease(5.34,7.13,t)
    const pull=reducedMotion?0:ease(4.52,5.36,t)
    const fury=reducedMotion?0:.47*pull+.13*tear
    const fade=ease(reducedMotion?5.8:6.76,7.38,t)
    const clock=reducedMotion?min(3.6,t*.55):t
    c.clearRect(0,0,w,h)
    if(t>=7.38){ box(c,'black',0,0,w,h); return }
    if(!code){code=field(); shadow=penumbra()}
    // Build the letters a few rows per frame during the quiet part.
    // Catch up immediately after a resize or a seek.
    if(!face && t>=1.08){
      do {face=prepareMask.next().value} while(!face && t>=3.08)
    }
    const amount=reducedMotion ? .88*ease(0,4.9,t) :
      .062*ease(0,.28,t)+.388*ease(.19,1.84,t)+.378*ease(1.66,3.86,t)
      +.102*ease(3.46,4.82,t)-.105*ease(5.1,5.57,t)+.16*tear
    const head=ease(3.08,3.92,t)
    const wobble=fury*(sin(t*18)+cos(t*27))
    const scale=amount+.011*pull*sin(t*15)
    const near=reducedMotion?0:ease(4.1,5.58,t)
    // The trapped figure stays behind the desktop. Its fingers hook the
    // corner and pull the entire folded sheet back towards the aperture.
    const cx=w-d*(.165+.054*near-.075*tear)+d*.008*wobble
    const cy=d*(.164+.056*near-.055*tear)+d*.009*wobble
    const radius=d*(.113+.058*head+.039*near-.046*tear)
    const angle=-.31+.09*sin(clock*3)+tear*.17
    if(amount>.001) {
      c.save()
      c.globalAlpha=sat((t-2.84)*.31)*.45
      box(c,'#120013',0,0,w,h)
      if(tear>0){
        c.globalAlpha=tear
        box(c,'#040009',0,0,w,h)
        c.globalAlpha*=.82
        c.drawImage(code,w*.04*(tear-1),0,w,h)
        c.globalAlpha=1
        const r=seed(4)
        for(let i=0;i<180;i++){
          const u=(r()+tear)%1
          const x=mix(r()*w,w*.94,u),y=mix(r()*h,h*.08,u)
          c.fillStyle=i%5?'#ff7758a6':'#ffd9b8'
          c.font='bold '+floor(6+r()*9)+'px monospace'
          c.fillText(i%2?'1':'0',x,y)
        }
      }
      c.restore()
      c.save()
      c.translate(w-d,0); c.scale(d/1000,d/1000)
      if(!tear)c.drawImage(shadow,1000-1280*scale,0,1280*scale,1280*scale)
      under(c,code,clock,fury,scale)
      c.save()
      if(head>0) {
        c.globalAlpha=head
        stare(c,face,1000+(cx-w)*1000/d,cy*1000/d,radius*1000/d,angle,clock,fury)
      }
      c.restore()
      const size=scale*(1-.975*tear)
      c.translate(1000-1000*size-94*tear,78*tear)
      c.rotate(.16*tear)
      c.scale(size,size)
      if(tear)c.globalAlpha=1-tear**6
      paper(c,clock,pull,scale)
      feelers(c,clock,pull)
      c.restore()
    }
    if(fade>0) {
      c.save();c.globalAlpha=fade;box(c,'black',0,0,w,h);c.restore()
    }
  }
}
