// A swarm of pointer glyphs. All windows and cursors are painted props.
const {sin, cos, PI, abs, min, max, round, floor, hypot, atan2} = Math
const tau = PI * 2
const mix = (a,b,k) => a+(b-a)*k
const clamp = (x,a=0,b=1) => min(b,max(a,x))
function ease(a,b,t) {
  const k=clamp((t-a)/(b-a))
  return k*k*(3-2*k)
}
function random(seed) {
  return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
function surface(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a.getContext('2d')
}
function gradient(c,y,h,...colors) {
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  return g
}
function box(c,k,x,y,w,h) {
  c.fillStyle=k;c.fillRect(x,y,w,h)
}
function panel(c,k,x,y,w,h,r,stroke) {
  c.beginPath();c.roundRect(x,y,w,h,r)
  c.fillStyle=k;c.fill()
  if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
}
function halo(c,x,y,w,h,shade) {
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,shade)
  g.addColorStop(1,shade.slice(0,7)+'00')
  box(c,g,-1,-1,2,2)
  c.restore()
}
function stroke(c,k,w,...p){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.lineWidth=w;c.strokeStyle=k;c.stroke()
}

function glyphs(){
  const c=surface(40,84)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 22px monospace'
  for(const [j,tone] of ['#ffffff','#96eeff','#ff4948'].entries()){
    for(let i=0;i<2;i++){
      c.strokeStyle='#09233ede';c.lineWidth=3;c.strokeText(String(i),10+20*i,14+28*j)
      c.fillStyle=tone;c.fillText(String(i),10+20*i,14+28*j)
    }
  }
  return c.canvas
}

const warnings=[
  ['Explorer.exe','The pointer cannot be found.','0x00000001    •    CURSOR_LOST'],
  ['Windows Explorer','Too many active cursors.','0x00000008    •    SWARM'],
  ['Archive','The archive is damaged.','0x0000000F    •    FLOWER'],
  ['Desktop Window Manager','Desktop composition failed.','0x00000010    •    LAYER_0'],
  ['Farland_game','The connection has been lost.','0x00000011    •    NO SIGNAL'],
  ['Violet.exe','A critical error has occurred.','0x000000FF    •    VIOLET'],
  ['Fatal Error','System failure.','0xFFFFFFFF    •    HALT']
]
function dialog(id) {
  const c=surface(585,233),[title,reason,detail]=warnings[id]
  c.scale(1.5,1.5)
  const hot=id===6
  c.shadowColor='#00081788';c.shadowOffsetY=7;c.shadowBlur=10
  panel(c,hot?'#f48676':'#9ec8f2',8,6,374,140,7,'#041b37')
  c.shadowColor='transparent'
  panel(c,gradient(c,7,138,'#ffffff6b','#bcd9ec36','#00062a22'),9,7,372,138,6,'#e5ffffce')
  c.fillStyle='#071829';c.font='13px "Segoe UI",Tahoma,Arial,sans-serif'
  c.fillText(title,19,25,253)
  panel(c,gradient(c,7,19,'#ffb490','#b42d12','#ca4b29'),329,7,44,19,[0,0,4,4],'#85301c')
  stroke(c,'#fff',2.4,346,12,356,21);stroke(c,'#fff',2.4,356,12,346,21)
  box(c,'#516e89',14,33,362,107)
  box(c,'#fff',15,34,360,105)
  box(c,'#cfcfcf',15,98,360,41)
  box(c,'#efefef',15,99,360,40)
  panel(c,gradient(c,48,34,'#ffbbaa','#ff311a','#c00000'),31,49,35,35,18,'#9b0101')
  stroke(c,'white',4,41,59,56,74);stroke(c,'white',4,41,74,56,59)
  c.fillStyle=hot?'#bb1512':'#1a2028';c.font='bold 15px "Segoe UI",Tahoma,Arial,sans-serif';c.fillText(reason,83,63,278)
  c.fillStyle='#555d6a';c.font='11px monospace';c.fillText(detail,83,81)
  panel(c,gradient(c,107,23,'#f8fcff','#adddf5','#def3ff'),283,107,78,23,3,'#1a6594')
  c.fillStyle='#070c12';c.font='13px Arial,sans-serif';c.fillText('OK',312,123)
  return c.canvas
}

// Attack times align with sound cues in the chapter score.
const hits=[4.76,5.88,6.86,7.65,8.29,8.79]
function plan(w,h,d,quiet){
  const ww=min(w*.61,max(252,d*.50)),hh=ww*31/78
  const routes=[[.23,.26],[.77,.25],[.75,.75],[.24,.72],[.33,.26],[.72,.45]]
  let px=.52*w, py=.50*h, a=0
  const out=[]
  for(let i=0;i<hits.length;i++){
    const [u,v]=routes[i],side=i%2?1:-1
    const tx=clamp(u*w,.49*ww,w-.49*ww),ty=clamp(v*h,.51*hh,h-.51*hh)
    const vx=tx-.50*w,vy=ty-.50*h,r=hypot(vx,vy)||1
    const reach=min(.355*d,r*.93)
    const x=quiet?.5*w:clamp(tx-reach*vx/r,.31*d,w-.31*d)
    const y=quiet?.50*h:clamp(ty-reach*vy/r,.33*d,h-.33*d)
    const endAngle=quiet?0:atan2(tx-x,y-ty)-side*.39
    const turn=atan2(sin(endAngle-a),cos(endAngle-a))
    out.push({x,y,tx,ty,ww,hh,angle:a+turn,px,py,a,side,
      open:hits[i]-[.69,.69,.64,.57,.52,.43][i],
      start:i?hits[i-1]+.17:4.01,hit:hits[i]})
    a+=turn;px=x;py=y
  }
  return out
}
function pose(attacks,t,w,h,d,quiet) {
  let attack=attacks[0]
  for(let i=1;i<attacks.length;i++)if(t>attacks[i].start)attack=attacks[i]
  const {start,hit,x,y,tx,ty,px,py,a,angle,side}=attack
  const k=ease(start,hit-.06,t),after=ease(8.90,9.57,t)
  const turn=mix(a,angle,ease(start,hit-.14,t))
  const strike=quiet?0:ease(hit-.12,hit,t)*(1-ease(hit+.04,hit+.17,t))
  const recoil=quiet?0:.035*d*sin(PI*ease(hit,hit+.17,t))
  const frantic=quiet?0:ease(9.04,10.9,t)
  const facing=turn+frantic*(sin(t*10)*.37+sin(t*3.2)*.34)
  const fx=mix(mix(px,x,k)-recoil*sin(turn),w*.50,after)+frantic*d*.064*sin(t*9)
  const fy=mix(mix(py,y,k)+recoil*cos(turn),h*.50,after)+frantic*d*.047*cos(t*8)
  return {x:fx,y:fy,angle:facing,phase:quiet?0:t,tx,ty,strike,side,frantic,hit}
}

// Each entry describes one leg, from its attachment through the raised
// knee to a pointed toe. Advancing a leg also moves the knee outwards.
const limbs=[
  [.055,-.073,.165,-.205,.225,-.369],
  [.076,-.033,.202,-.161,.390,-.184],
  [.081, .009,.224, .038,.384, .181],
  [.062, .058,.210, .155,.261, .371]
]

export function makeSpider(canvas){
  const c=canvas.getContext('2d'),bits=glyphs()
  const rnd=random(64293),dialogs=[]
  const swarm=Array.from({length:240},(_,i)=>{
    const p=i*2.399963,dist=Math.sqrt((i+.58)/240)
    const delay=.132+1.26*(i/240)**.49
    return {x:.106*dist*cos(p),y:.131*dist*sin(p),phase:rnd()*tau,
      size:.81+rnd()*.37,dx:rnd()-.5,dy:rnd()-.5,delay,span:1.02+rnd()*.25}
  })
  const dust=Array.from({length:164},(_,i)=>{
    const x=rnd()-.5,y=rnd()-.5
    return {x,y,dx:x*1.8+rnd()-.5,dy:y*1.2-rnd(),size:.73+rnd()*.56,
      delay:abs(x+y*.11)*.19,life:.39+rnd()*.49,id:i%2,tint:i%8===0?2:i%4===0?1:0}
  })
  let w,h,d,s,attacks,quiet,storm,cache,written
  function arrow(x,y,angle,size) {
    // Expand the rotated pointer polygon directly in canvas coordinates.
    // The one-pixel minimum outline also holds up on tiny screens.
    const u=cos(angle)*size/48,v=sin(angle)*size/48
    c.beginPath()
    c.moveTo(x+20*v,y-20*u)
    c.lineTo(x+12*u-9*v,y+12*v+9*u)
    c.lineTo(x+4*u-6*v,y+4*v+6*u)
    c.lineTo(x+4*u-18*v,y+4*v+18*u)
    c.lineTo(x-4*u-18*v,y-4*v+18*u)
    c.lineTo(x-4*u-6*v,y-4*v+6*u)
    c.lineTo(x-12*u-9*v,y-12*v+9*u)
    c.closePath()
    c.lineWidth=max(1.42,size*.084); c.stroke()
    c.fill()
  }
  function windowArt(id){return dialogs[id]??=dialog(id)}
  function build(){
    w=canvas.width;h=canvas.height;d=min(w,h);s=clamp(d*.038,15,44)
    attacks=plan(w,h,d,quiet)
    cache=surface(w,h);written=0
    const r=random(3571)
    storm=[]
    // A few staggered diagonal runs spill in from the edges, followed
    // by a rolling curtain of overlapping windows and a final fatal one.
    function add(at,x,y,ww,id) {
      storm.push({at,x,y,ww,hh:ww*31/78,id})
    }
    for(let i=0;i<6;i++){
      const originX=(.13+.74*r())*w,originY=(.12+.76*r())*h
      const dx=(i%2?1:-1)*d*.026
      for(let j=0;j<6;j++)add(8.95+i*.174+j*.085,originX+j*dx,originY+j*d*.021,d*.41,i)
    }
    const across=max(3,Math.ceil(w/(d*.405))),fw=w/(across-1)*1.32,fh=fw*31/78
    const down=Math.ceil(h/(fh*.74))+1
    for(let j=0;j<down;j++)for(let i=0;i<across;i++){
      const u=i/(across-1),v=j/(down-1)
      add(9.68+.46*v+.42*r()+.38*(1-abs(u-.5)*2),
        u*w+fw*(r()-.5)*.11,v*h+fh*(r()-.5)*.12,fw,floor(r()*6))
    }
    for(let i=0;i<23;i++){
      add(10.55+i*.024,w*(.2+.6*r()),h*(.14+.72*r()),d*(.39+.17*r()),floor(r()*6))
    }
    for(let i=0;i<5;i++){
      add(11.04+i*.082,w*.5+(i-4)*d*.026,h*.5+(i-4)*d*.024,min(d*.676,w*.86),6)
    }
    storm.sort((a,b)=>a.at-b.at)
  }
  function arrival(t,p) {
    const {x,y,phase}=p
    const jolt=quiet?0:sin(t*9)*.021
    const breathe=quiet?1:1+.021*sin(t*4.7)+p.frantic*.07*sin(t*16)
    const rad=d*breathe
    const spin=(1-ease(1.5,2.86,t))*phase*3.2
    const rot=p.angle+spin
    const lean=cos(rot),roll=sin(rot)
    const fly=ease(.16,1.24,t)
    c.strokeStyle='#080c1b';c.fillStyle='#fafcff'
    if(t<.35){
      c.globalAlpha=1-ease(.22,.35,t)
      arrow(w*.12,h*.17,-.52,s*.93)
      c.globalAlpha=1
    }
    for(let i=0;i<swarm.length;i++){
      const a=swarm[i]
      if(t<a.delay)continue
      const u=ease(a.delay,a.delay+a.span,t),scatter=4*u*(1-u)*(quiet?.27:1)
      const wiggle=quiet?0:.0045
      const ax=a.x+wiggle*sin(phase*5+a.phase+8*a.y)
      const ay=a.y+wiggle*cos(phase*4+a.phase+6*a.x)
      const xx=x+rad*(ax*lean-ay*roll),yy=y+rad*(ay*lean+ax*roll)
      const fx=mix(.12*w,xx,u)+scatter*d*(a.dx*.27+.014)
      const fy=mix(.17*h,yy,u)+scatter*d*(a.dy*.30+.009)
      const bearing=rot+.32*a.dx+ax*.84+ay*.37
      const heading=mix(-.52,bearing,.76*u+.24*fly)+scatter*(a.dx+2.1)+jolt
      const size=s*a.size*(1.25-.395*u+ay*.74)
      arrow(fx,fy,heading,size)
    }
  }
  function legs(t,p){
    const clock=p.phase
    const ca=cos(p.angle),sa=sin(p.angle)
    const strands=[]
    for(let i=0;i<4;i++)for(const side of [-1,1]){
      const open=ease(2.21+i*.262+(side<0?.06:0),2.93+i*.265+(side<0?.06:0),t)
      if(open<=0)continue
      const [a,b,u,v,m,n]=limbs[i]
      const walk=clock*9.1+i*2.92+side*1.57
      const wave=quiet?0:sin(walk)*(.78+.63*p.frantic)
      const lift=quiet?0:max(0,cos(walk))
      const strain=side===p.side&&i===0?p.strike:0
      const loose=i<2?-1:1
      const x0=side*a,y0=b
      const windup=side===p.side&&i===0&&!quiet
        ?ease(p.hit-.38,p.hit-.20,t)*(1-ease(p.hit-.12,p.hit,t)):0
      let x1=side*(u+.026*lift-.031*wave+.076*windup),y1=v+wave*.028+.017*loose*lift+.069*windup
      let x2=side*(m-.048*lift-.027*wave),y2=n+.051*wave-.009*lift
      if(windup>0){x2=mix(x2,side*.087,windup);y2=mix(y2,-.193,windup)}
      if(strain>0){
        const sx=(p.tx-p.x)/d,sy=(p.ty-p.y)/d
        x2=mix(x2,ca*sx+sa*sy,strain);y2=mix(y2,ca*sy-sa*sx,strain)
      }
      if(p.turn){
        // The spider rotates its front towards the lens. Its back legs
        // push off the crack as the opposed front claws reach forwards.
        const q=p.turn
        const z=p.fly
        const a=quiet?0:sin(t*22+side+i)*.013
        const xx=[.137,.274,.304,.185],yy=[-.147,-.161,.056,.171]
        const xx2=[.153-.058*z,.359,.358,.241],yy2=[.09+.069*z,-.067,.217,.331]
        x1=mix(x1,side*(xx[i]+a+.053*z),q);y1=mix(y1,yy[i]+a,q)
        x2=mix(x2,side*(xx2[i]+a),q);y2=mix(y2,yy2[i]+a,q)
      }
      const bend=side*(.041*loose+wave*.011)
      const count=max(21,round(d*.066/s*23)),end=round(count*open)
      const points=[]
      for(let j=0;j<=end;j++){
        const q=j/count
        let x,y
        if(q<=.43){
          const r=q/.43
          x=mix(x0,x1,r);y=mix(y0,y1,r)
        }else{
          const r=(q-.43)/.57,k=r*(1-r)
          const shift=bend*(1-strain)+side*.019*wave
          x=mix(x1,x2,r)+shift*k*2.8
          y=mix(y1,y2,r)-shift*k*side*2.1
        }
        const size=s*(.852-.406*q+.128*lift)*(1+(i===0?(p.turn||0)*q*1.24:0))
        points.push([p.x+(ca*x-sa*y)*d,p.y+(sa*x+ca*y)*d,size])
      }
      if(points.length<2)continue
      c.beginPath()
      for(const [x,y] of points)c.lineTo(x+d*.005,y+d*.014)
      c.lineCap='round'
      for(const weight of [.035,.021,.012]){
        c.strokeStyle='#01062121';c.lineWidth=d*weight;c.stroke()
      }
      strands.push({points,side,fang:i===0&&open===1})
    }
    c.strokeStyle='#070d1a'; c.fillStyle='#fcfdff'
    for(const {points,side,fang} of strands){
      // The front legs terminate in two small, opposed cursor talons.
      if(fang){
        const [x,y,r]=points[points.length-1],[a,b]=points[points.length-2]
        const axis=atan2(x-a,b-y)
        const pinch=side===p.side?p.strike:0
        for(const n of [-1,1])for(let j=1;j<=6;j++){
          const u=j/6
          const w=(1-.79*pinch)*n*d*(.013*sin(PI*u)+.008*u)
          const v=d*.042*u
          arrow(x+sin(axis)*v+cos(axis)*w,y-cos(axis)*v+sin(axis)*w,axis+n*(1-2*u)*.85,r*(1.2-.47*u))
        }
      }
      // Shoulder scales overlap the previous segment like tiny arrowheads.
      for(let j=0;j<points.length;j++){
        const [x,y,r]=points[j],[a,b]=points[max(j-1,0)],[u,v]=points[min(j+1,points.length-1)]
        const head=atan2(u-a,b-v)
        arrow(x,y,head,r)
      }
    }
  }
  function loose(t,p) {
    if(quiet)return
    c.strokeStyle='#08101d';c.fillStyle='#fbfdff'
    for(let i=0;i<17;i++){
      const a=swarm[(i*7)%240]
      const u=(a.phase/tau+t*.86)%1
      const x=p.x+(.23*a.dx-.087*sin(p.angle))*d
      const y=p.y+(.15*a.dy+.13*cos(p.angle))*d
      const r=(1-u)*.15*d
      c.globalAlpha=sin(PI*u)*.87
      arrow(x+r*a.dx*1.4,y+r,atan2(-a.dx,1),s*(.37+a.size*.22))
    }
    c.globalAlpha=1
  }
  function impact(t,attack,i){
    const {tx,ty,ww,hh,open,hit,angle,side}=attack
    if(t<open||t>hit+1.01)return
    const card=windowArt(i)
    const age=t-hit,fade=ease(open,open+.116,t)
    const scale=quiet?1:.83+.17*fade
    const width=ww*scale,height=hh*scale
    const left=tx-width*.5,top=ty-height*.5
    if(age<0||quiet){
      c.globalAlpha=fade*(1-ease(0,.44,age))
      c.drawImage(card,left,top,width,height)
      c.globalAlpha=1
      return
    }
    if(age<.37){
      // Peel away opposing strips, with the initial fracture at the claw.
      for(let j=0;j<23;j++){
        const q=j/23-.50
        const v=ease(abs(q)*.14,.287+abs(q)*.1,age)
        if(v>=1)continue
        const k=(.77+.22*sin(j*9.14))*v
        c.globalAlpha=1-v
        c.drawImage(card,j*card.width/23,0,card.width/23,card.height,
          tx+width*q*(1+.46*k),top+(q*side+sin(j*31)*.28)*k*height,
          width*(1-v)/23+1,height*(1-.24*v))
      }
      c.globalAlpha=1
      halo(c,tx,ty,width*.57,height*1.13,'#91d4ff70')
      const edge=ease(.01,.27,age)
      c.globalAlpha=1-edge
      for(let j=0;j<3;j++){
        const x=tx+(j-1)*width*.067
        const y=ty-(j-1)*height*.15
        const u=side*width*(edge*.4+.14)
        const v=height*(edge*.38+.42)
        stroke(c,'#2f8de589',height*.04,x-u,y+v,x,y,x+u*.86,y-v)
        stroke(c,'#ffffff',height*.014,x-u,y+v,x,y,x+u*.86,y-v)
      }
      c.globalAlpha=1
    }
    const f=sin(angle),g=-cos(angle)
    for(let j=0;j<dust.length;j++){
      const a=dust[j],u=(age-a.delay)/a.life
      if(u<=0||u>=1)continue
      const k=u*(2-u)
      const x=tx+ww*a.x+d*(a.dx*.206+f*.054)*k
      const y=ty+hh*a.y+d*((a.dy*.217+g*.087)*k+u*u*.186)
      const r=clamp(d*.027,12,21)*a.size*(1-.24*u)
      c.globalAlpha=1-ease(.40,1,u)
      c.drawImage(bits,a.id*20,a.tint*28,20,28,x,y,r*.71,r)
    }
    c.globalAlpha=1
  }
  function avalanche(t) {
    if(t<8.95)return
    if(written&&storm[written-1].at>t-.084){
      written=0;cache.clearRect(0,0,w,h)
    }
    while(written<storm.length&&storm[written].at<=t-.084){
      const {id,x,y,ww,hh}=storm[written++]
      cache.drawImage(windowArt(id),x-ww/2,y-hh/2,ww,hh)
    }
    c.drawImage(cache.canvas,0,0)
    for(let i=written;i<storm.length&&storm[i].at<=t;i++){
      const {at,id,x,y,ww,hh}=storm[i],k=ease(at,at+.084,t)
      const z=quiet?1:.79+.21*k
      c.globalAlpha=k
      c.drawImage(windowArt(id),x-ww*z*.5,y-hh*z*.5,ww*z,hh*z)
    }
    c.globalAlpha=1
  }
  // The centre dialog splits under the spider's weight. Radial cracks
  // precede the broken shards, with the folded backs casting a dark rim.
  function rupture(t,open,fly) {
    const r=random(852)
    const x=w/2,y=h/2
    const radius=d*(.012+.26*open+.72*fly)
    const edges=[]
    for(let i=0;i<52;i++){
      const angle=i*tau/52
      const len=radius*(.74+.32*r()+(i%4===0?.22:0))
      edges.push([cos(angle)*len,sin(angle)*len])
    }
    c.save()
    c.translate(x,y)
    c.globalAlpha=ease(11.36,11.49,t)
    for(let i=0;i<52;i+=4){
      const [u,v]=edges[i],k=1+.64*r()
      stroke(c,'#090714',d*.0028,0,0,u*.75,v*.8,u*.81,v*.79,u,v,u*k,v*k)
      stroke(c,'#fcffff',d*.001,u*.82,v*.79,u+1,v+1,u*k,v*k)
    }
    c.beginPath()
    for(const e of edges)c.lineTo(...e)
    c.closePath()
    c.fillStyle='#030514';c.fill()
    c.strokeStyle='#000515a8';c.lineWidth=7;c.stroke()
    c.strokeStyle='#bbddff';c.lineWidth=1.1;c.stroke()
    halo(c,0,0,radius*.9,radius*.86,'#432159de')
    if(!quiet){
      for(let i=0;i<52;i+=2){
        const [u,v]=edges[i],[a,b]=edges[(i+1)%52]
        const k=.86+r()*.51
        c.beginPath();c.moveTo(u,v);c.lineTo(a,b);c.lineTo((u+a)*k*.55,(v+b)*k*.55);c.closePath()
        c.fillStyle=gradient(c,v,(v-b)*.6||1,'#faffff','#8eb3d5','#15294e')
        c.fill()
      }
      // Broken alert fragments carry their own rotation and tumble away.
      for(let i=0;i<34;i++){
        const f=i*tau/34, speed=.45+r()*.73,rot=(r()-.5)*13
        const u=clamp((t-11.40-r()*.28)*1.72)
        const size=(.020+.037*r())*d
        const dist=(.08+.91*u*speed)*d
        const chunk=windowArt(i%7)
        const sx=r()*(chunk.width-64),sy=r()*(chunk.height-49)
        if(u<=0||u>=1)continue
        c.save()
        c.globalAlpha=1-ease(.42,1,u)
        c.translate(cos(f)*dist,sin(f)*dist+d*.16*u*u)
        c.rotate(f+rot*u)
        c.scale(1,cos(7.06*u+f))
        c.beginPath();c.moveTo(-size,-.55*size);c.lineTo(size,-.03*size);c.lineTo(-.21*size,.76*size);c.closePath()
        c.clip()
        c.drawImage(chunk,sx,sy,64,49,-size,-.65*size,2*size,1.5*size)
        c.restore()
      }
    }
    c.restore()
  }
  function stare(t,turn,fly) {
    c.save()
    c.globalAlpha=turn
    halo(c,0,-d*.012,d*.118,d*.117,'#010314fa')
    for(const side of [-1,1]){
      // Eight polished eyes emerge between the same moving arrows.
      for(const [xx,yy,rr] of [[.076,-.028,.010],[.055,-.058,.011],[.021,-.073,.009],[.031,-.012,.0235]]){
        const x=side*xx*d,y=yy*d,r=rr*d*(.72+.28*turn)
        const g=c.createRadialGradient(x-r*.17,y-r*.38,.05*r,x,y,r)
        g.addColorStop(0,'#901737');g.addColorStop(.54,'#20091c');g.addColorStop(.95,'#030415')
        c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
        c.strokeStyle='#170b22';c.lineWidth=.18*r;c.stroke()
        halo(c,x,y,r*1.36,r*1.36,'#ff051295')
        c.fillStyle='#ff082b';c.beginPath();c.arc(x,y,r*(.32+.15*fly),0,tau);c.fill()
        c.fillStyle='#fffcf5';c.beginPath();c.arc(x-.08*r,y-.11*r,r*.17,0,tau);c.fill()
        c.beginPath();c.arc(x+.39*r,y-.55*r,r*.094,0,tau);c.fill()
      }
      const bend=quiet?0:.006*sin(t*29)
      // Short inward hooked chelicerae are chains of enlarged cursors.
      for(let j=0;j<=11;j++){
        const u=j/11
        const k=side*(.049+.016*sin(u*PI)-(.037+bend)*u*u)
        const x=k*d,y=d*(.036+(.047+fly*.023)*u)
        c.fillStyle=u<.4?'#c0c8e4':'#fafcff'
        c.strokeStyle='#040516'
        arrow(x,y,PI+side*(u*1.74-.41),d*(.039-.018*u))
      }
    }
    c.restore()
  }
  function leap(t){
    const reveal=ease(11.41,quiet?12.32:11.76,t)
    const turn=ease(11.60,quiet?12.46:12.08,t)
    const jump=quiet?0:ease(11.94,12.41,t)
    // Perspective projection accelerates the last portion of the flight.
    const fly=.28*jump/(1-.72*jump)
    const impact=quiet?0:ease(12.28,12.42,t)
    const shake=quiet?0:impact*d*.012
    const zoom=quiet?1.03:.72+.32*reveal+3.29*fly-.10*ease(12.44,12.62,t)
    c.save()
    box(c,'#08051c'+(round(158*reveal)).toString(16).padStart(2,'0'),0,0,w,h)
    rupture(t,reveal,fly)
    if(reveal>0){
      c.translate(.5*w+shake*sin(88*t),.5*h+shake*cos(112*t)+(quiet?0:d*(.064*sin(PI*reveal)-.061*sin(PI*jump))))
      c.rotate(quiet?0:(1-turn)*.59+sin(91*t)*impact*.028)
      c.scale(zoom,zoom)
      const p={x:0,y:0,angle:0,phase:quiet?0:t,strike:0,frantic:0,hit:0,side:0,turn,fly}
      c.globalAlpha=reveal
      halo(c,0,0,d*.20,d*.215,'#010011fe')
      legs(t,p)
      arrival(t,p)
      stare(t,turn,fly)
    }
    c.restore()
  }
  return function draw(t,reduced=false) {
    if(canvas.width<1||canvas.height<1)return
    if(w!==canvas.width||h!==canvas.height||quiet!==reduced){
      quiet=reduced;build()
    }
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.lineJoin='round'
    c.globalAlpha=.24*ease(1.34,3.6,t)+.11*ease(7.73,9.14,t)+.65*ease(10.36,11.30,t)
    box(c,'#020d27',0,0,w,h);c.globalAlpha=1
    if(t<11.36){
      const p=pose(attacks,t,w,h,d,quiet)
      for(let i=0;i<attacks.length;i++)impact(t,attacks[i],i)
      const strength=ease(1.28,2.46,t)
      c.globalAlpha=strength
      halo(c,p.x+d*.018,p.y+d*.038,.205*d,.213*d,'#00102bd9')
      halo(c,p.x+d*.012,p.y+d*.028,.157*d,.176*d,'#00051bed')
      c.globalAlpha=1
      legs(t,p)
      arrival(t,p)
      if(t>2.17)loose(t,p)
    }
    avalanche(t)
    if(t>11.36)leap(t)
    c.restore()
  }
}
