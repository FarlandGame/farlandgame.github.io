// Look into a ring of CRTs. The current frame supplies every reflection,
// including the bevel, title and transport bar of the media player.
const {PI,min,max,sin,cos,tan,hypot,ceil,abs}=Math
function ease(a,b,t){const x=max(0,min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
function panel(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
}
function block(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function linear(c,y,b,...cols){
 const g=c.createLinearGradient(0,y,0,b)
 cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
// A projection of a vertical wall has linear top and bottom edges even
// during the camera roll. Walk its columns in screen order and invert
// the perspective transform for the source UV at each edge.
function wall(c,texture,angle,half,f,radius,mirror,depth){
 if(mirror)angle=-angle
 const a=cos(angle),b=sin(angle)
 const x0=max(-radius,f*(b-half*a)/max(.001,a+half*b))
 const x1=min(radius,f*(b+half*a)/max(.001,a-half*b))
 const size=x1-x0
 if(size<1||a+abs(half*b)<.01)return
 const N=abs(b)<.003?1:min(120,ceil(size*(.032+abs(b)*.248)))
 const w=texture.width,h=texture.height
 const scale=half*f*h/w
 let x=x0,inv=a+x*b/f,u=(1+(x*a/f-b)/inv/half)*w*.5
 c.save()
 if(mirror)c.scale(-1,1)
 for(let i=1;i<=N;i++){
  const r=x0+size*i/N,z=a+r*b/f,v=(1+(r*a/f-b)/z/half)*w*.5
  const p=scale*(inv+z)*.5
  // A fractional overlap closes the anti-aliased seams at high roll.
  const extra=(v-u)*.6/(r-x)
  if(v>u&&p>0)c.drawImage(texture,u-extra,0,v-u+2*extra,h,x-.6,-p,r-x+1.2,2*p)
  x=r;inv=z;u=v
 }
 const top=scale*(a+x0*b/f),bottom=scale*(a+x1*b/f)
 c.beginPath()
 c.moveTo(x0,-top);c.lineTo(x1,-bottom);c.lineTo(x1,bottom);c.lineTo(x0,top);c.closePath()
 c.fillStyle='rgba(2,8,24,'+depth+')';c.fill()
 c.lineWidth=1;c.strokeStyle='#c9d6ffad';c.stroke();c.restore()
}
// Ceiling and floor share the same vanishing point; each is drawn as a
// series of horizontal spans. Screen-space grid lines remain continuous.
function decks(c,f,r,level,t){
 const edge=level*.56
 c.fillStyle=linear(c,-r,r,'#090719','#191542','#171537','#030311','#023837','#062b30','#011019')
 c.fillRect(-r,-r,r*2,r*2)
 c.save();c.beginPath();c.rect(-r,edge,r*2,r);c.clip()
 c.beginPath()
 for(let n=-17;n<=17;n++){
  const g=(n+sin(t*3)*.52)*.145*f/level
  c.moveTo(g*edge,edge);c.lineTo(g*r,r)
 }
 for(let n=0;n<21;n++){
  const y=level*1.52/(.35+.109*n)
  c.moveTo(-r,y);c.lineTo(r,y)
 }
 c.strokeStyle='#62ffd945';c.lineWidth=.85;c.stroke()
 c.restore()
 // Project a bank of animated equalizer faders up onto the ceiling.
 c.save();c.scale(1,-1)
 const pulse=.5+.5*sin((t-17.71)*22+1.57)
 for(let n=-18;n<=18;n++){
  const left=(n-.47)*f*.154/level,right=(n+.47)*f*.154/level
  const value=.3+.65*abs(cos(t*10+n*.7))*pulse
  function key(x,y,w,h,color){
   const a=left+(right-left)*x,b=a+(right-left)*w
   const u=level*y,v=level*(y+h)
   c.beginPath();c.moveTo(a*u,u);c.lineTo(b*u,u);c.lineTo(b*v,v);c.lineTo(a*v,v);c.closePath()
   c.fillStyle=color;c.fill()
  }
  key(0,.66,1,1.42,n%2?'#161837':'#242447')
  for(let i=0;i<5;i++)key(.1,.913+.021*i,.8,.008,'#abb8cc')
  key(.3,1.07,.4,.96,'#030519');key(.49,1.07,.14,.95,'#774d30')
  key(.47,1.07,.13,.86*value,'#dcf83f')
  const s=1.05+.85*value
  key(.09,s,.81,.079,'#03041d');key(.14,s+.015,.71,.043,'#a8b7c8')
  key(.17,s+.015,.66,.013,'#e1e9f9')
 }
 c.restore()
}
export function makeMirror(canvas){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height,R=hypot(W,H)*.5+3
 const u=min(W/346,H/714),w=min(W*.925,H*1.04),h=min(H*.653,W*1.34)
 const X=(W-w)*.5,Y=H*.521-h*.5
 const half=tan(PI/8),pitch=PI/4
 const f=min(H*.87,W*.69)
 const tall=min(.373*H,.589*W)
 let tex=null
 return function mirror(t,frame){
  const k=ease(17.45,17.72,t)*(1-ease(18.14,18.48,t))
  if(!k){c.drawImage(frame,0,0,W,H);return}
  const blend=ease(.25,1,k)
  const travel=ease(17.6,18.21,t)
  const yaw=pitch*.56*sin(travel*PI)
  const roll=min(.45,W/H*.46)*sin(2*PI*travel)
  const focus=1+.09*sin(travel*PI)
  c.save()
  if(blend>0){
   const w0=2*half*f*focus
   const worldH=tall*focus
   const H0=min(850,ceil(h+104*u)),W0=ceil(H0*w0/(worldH*2))
   tex??=panel(W0,H0)
   const a=tex.canvas.width,b=tex.canvas.height
   const top=b*43*u/(104*u+h),bot=b*61*u/(104*u+h)
   const crop=(b-top-bot)/h
   block(tex,'#030507',0,0,a,b)
   tex.drawImage(frame,X-5*u,Y-43*u,w+10*u,h+104*u,a*.5-(w*.5+5*u)*crop,0,(w+10*u)*crop,b)
   tex.drawImage(frame,X-5*u,Y-43*u,w+10*u,43*u,0,0,a,top)
   tex.drawImage(frame,X-5*u,Y+h,w+10*u,61*u,0,b-bot,a,bot)
   c.save();c.translate(W*.5,H*.5);c.rotate(roll)
   decks(c,f,R,worldH,t)
   const span=.5*(W*cos(roll)+H*abs(sin(roll)))+3
   for(let i=-2;i<=3;i++){
    const angle=pitch*i-yaw
    if(abs(angle)>PI*.61)continue
    wall(c,tex.canvas,angle,half,f*focus,span,i%2!==0,min(.66,.62*(1-cos(angle))))
   }
   c.restore()
  }
  if(blend<1){
   c.globalAlpha=1-blend
   const d=1+.046*k
   c.translate(W*.5,H*(.5-.021*k));c.rotate(roll);c.scale(d,d)
   c.drawImage(frame,-W*.5,-H*.5,W,H)
  }
  c.restore()
 }
}
