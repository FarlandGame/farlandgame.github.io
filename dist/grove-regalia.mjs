// The traveller's gold. The diadem uses the hood's own local axis; the
// edge and its afterimage both follow the right gauntlet's continuous pose.
const {sin,cos,min,max,hypot,sqrt,PI,atan2,abs}=Math
const mix=(x,y,t)=>x+(y-x)*t
const ease=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
function polygon(c,col,...pts){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
 c.closePath();c.fillStyle=col;c.fill()
}
function thread(c,col,w,...pts){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function glint(c,[x,y],s) {
 polygon(c,'#fffbea',[x-s,y],[x-.16*s,y-.17*s],[x,y-s*1.5],[x+.16*s,y-.17*s],[x+s,y],[x+.16*s,y+.17*s],[x,y+s*1.5],[x-.16*s,y+.17*s])
}
function light(c,x,y,r,tint){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,tint);g.addColorStop(1,'#ffb90000')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function gem(c,[x,y],r){
 polygon(c,'#35183b',[x-r,y],[x,y-r*1.4],[x+r,y],[x,y+r*1.45])
 polygon(c,'#b360ff',[x-r*.8,y],[x,y-r],[x+r*.8,y],[x,y+r])
 polygon(c,'#fff3ff',[x-r*.8,y],[x,y-r],[x+r*.5,y],[x-r*.27,y+.15*r])
}
// Eight hinged facets alternate ivory ridges, amethyst and hammered brass.
// Near and far halves sandwich the hood, even when the traveller is lying down.
export function diadem(c,base,axis,azimuth,t,front){
 const tilt=axis[2],lift=hypot(axis[0],axis[1])
 c.save();c.translate(base[0],base[1]);c.rotate(atan2(axis[0],-axis[1]))
 c.lineJoin='round'
 if(!front)light(c,0,-8,32,'#ffb52e80')
 const pt=(a,h,r)=>[sin(a)*r,cos(a)*r*tilt*.72-h*lift]
 for(let i=0;i<8;i++){
  const a=azimuth+i*PI/4
  if((cos(a)>0)!==front)continue
  const l=a-PI/8,r=a+PI/8,h=i%2?12:i%4?16:21
  const lo=pt(l,0,12.8),ro=pt(r,0,12.8),lb=pt(l,5,13),rb=pt(r,5,13)
  const tip=pt(a,h,16),k=pt(a,5,14),mid=pt(a,0,14)
  const fire=max(0,cos(a+t*1.2))**8
  polygon(c,front?'#713312':'#6e3629',lo,lb,tip,rb,ro)
  polygon(c,front?'#fff39c':'#d3882c',lb,k,tip)
  polygon(c,front?(fire>.5?'#ffeb79':'#e7981e'):'#98501e',rb,k,tip)
  thread(c,front?'#fffdc3':'#ffd369',.86,lb,tip,rb)
  if(front){
   polygon(c,'#eca633',lo,lb,k,mid);polygon(c,'#b05a17',mid,k,rb,ro)
   thread(c,'#56202a',1.8,lo,mid,ro);thread(c,'#ffd43c',1,lo,mid,ro)
   thread(c,'#fff492',1,lb,k,rb)
   if(!(i%2))gem(c,pt(a,6.6,14),2.1)
   else glint(c,pt(a,2.4,14),1.35)
  }
  c.beginPath();c.arc(...tip,1.22,0,PI*2);c.fillStyle=front?'#fff6a1':'#ffc861';c.fill()
  if(front&&fire>.08)glint(c,tip,1.5+3.1*fire)
 }
 c.restore()
}
// Draw in the projected grip frame. The long ridge and the blade edge stay
// distinct when the blade points nearly straight towards the viewer.
export function blade(c,base,tip,t,flash=0){
 const du=tip[0]-base[0],dv=tip[1]-base[1],h=max(13,hypot(du,dv))
 c.save();c.translate(base[0],base[1]);c.rotate(atan2(du,-dv))
 c.lineJoin='round'
 c.save();c.translate(0,-h*.56);c.scale(1,(h*.56+14)/18)
 light(c,0,0,18,'#ffcf248f')
 c.restore()
 const k=min(1,h/37)
 c.scale(1,k)
 const d=h/k
 const tipEnd=[0,-d],bottom=[0,-8],left=[-3.85,-13],right=[3.85,-13]
 polygon(c,'#fff5b0',bottom,[-4.8,-13],[-2.8,-d+8],tipEnd,[2.8,-d+8],[4.8,-13])
 polygon(c,'#ffbd12',bottom,left,[-2,-d+8],tipEnd)
 polygon(c,'#fff771',bottom,right,[2,-d+8],tipEnd)
 thread(c,'#fffde1',1.13,bottom,tipEnd)
 thread(c,'#b35b11',.75,left,[-2.2,-d+9])
 c.font='bold 3.65px monospace';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle='#c77209'
 for(let i=0;i<6&&18+4.4*i<d-8;i++)c.fillText(i%3?'1':'0',-1.6,-18-4.4*i)
 // Moving specular plane over the fuller and twin notched shoulders.
 const shine=(t*.64)%1;
 const facet=-14-shine*(d-20);
 thread(c,'#fff7a5',.9,[2.35,-d+9],[4.5,-13]);
 thread(c,'#a7681c',.85,[.9,-16],[.46,-d+11]);
 thread(c,'#fffef0',1.4,[-3.1,facet+2],[3.25,facet-2]);
 for(const side of [-1,1]){
  polygon(c,'#d37f14',[side*3,-12],[side*6,-19],[side*5.6,-10],[0,-7])
  thread(c,'#fff7bd',1,[side*6,-19],[side*4,-12],[0,-8])
 }
 const pulse=(.5+.5*cos(t*3))**7
 if(flash>0||pulse>.04)glint(c,[2,-d+6],1.6+3*pulse+flash*3)
 light(c,0,-13,13,'#fff25680')
 thread(c,'#311431',5,[0,-7],[0,9]);thread(c,'#ae5721',3,[0,-7],[0,9])
 thread(c,'#ffd978',1.35,[-1,-6],[-1,8])
 for(let i=0;i<4;i++)thread(c,'#e28aff',1,[-1,4*i-5],[1,4*i-6])
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  polygon(c,'#572320',[0,-12],[9,-11],[13,-16],[11,-7],[0,-4])
  polygon(c,'#e59611',[0,-11],[8,-10],[12,-14],[10,-8],[0,-5])
  thread(c,'#fff5b1',1.4,[0,-11],[8,-10],[12,-14])
  thread(c,'#ffc038',1,[0,-5],[10,-8])
  c.restore()
 }
 polygon(c,'#fff6ad',[0,-16],[5,-9],[0,-3],[-5,-9]);gem(c,[0,-9],3.7)
 polygon(c,'#ffdd57',[0,5],[3.3,9],[0,13],[-3.3,9]);gem(c,[0,9],1.8)
 c.restore()
}
// The sword describes a low diagonal cut. Re-sampling this function gives
// a smooth tapered trail even if the display drops frames during a strike.
function swingAt(s,arm,rest,rise,step,across,lift){
 const active=ease(0,.24,s)-ease(.68,1,s),cross=ease(.235,.689,s)
 const yaw=mix(-.83-.64*across+.08*step,-1.59+.60*lift+(2.67-.92*lift)*cross,active)
 const elevation=mix(.07+.78*rise+.06*step,.67-1.27*cross+lift*.52*(1-2*cross),active)
 const wrist=[
  mix(rest[0]-4*rise,arm[0]+25*sin(yaw),active),
  mix(mix(rest[1],arm[1]-29+4*step,rise),arm[1]-7-14*cross+lift*6*(1-2*cross),active),
  mix(mix(rest[2],arm[2]+15+7*step,rise),arm[2]+4+25*cos(yaw),active)
 ]
 const r=59*cos(elevation)
 return [wrist,[wrist[0]+r*sin(yaw),wrist[1]+59*sin(elevation),wrist[2]+r*cos(yaw)]]
}
export function armPose(arm,elbow,rest,rise,step,s,proj,t){
 // When the right arm swings towards the camera, lift the elbow to
 // counter the high viewing angle and keep the cutting arc readable.
 const across=max(0,2*proj(0,0,1)[0]*proj(1,0,0)[0])
 const lift=max(0,proj(0,0,1)[0])
 const [hand,end]=swingAt(s,arm,rest,rise,step,across,lift)
 // Resolve a two-link arm with the elbow pulled out and behind the wrist.
 const x=hand[0]-arm[0],y=hand[1]-arm[1],z=hand[2]-arm[2]
 const d2=x*x+y*y+z*z||1,v=(-x-y*.65-z*.84)/d2
 const dx=-1-v*x,dy=-.65-v*y,dz=-.84-v*z
 const bend=sqrt(max(0,19*19-d2*.25))/max(.01,hypot(dx,dy,dz))
 const wrist=hand,reach=ease(.44,.9,rise)
 const hinge=[mix(elbow[0],arm[0]+x*.5+dx*bend,reach),mix(elbow[1],arm[1]+y*.5+dy*bend,reach),mix(elbow[2],arm[2]+z*.5+dz*bend,reach)]
 const base=proj(...hand),tip=proj(...end)
 const front=(base[2]+tip[2])*.8965+(base[1]+tip[1])*.443>0
 const flash=ease(.2,.48,s)-ease(.56,.78,s)
 const trail=[]
 if(t&&s>.235&&s<.94){
  const first=max(s-.30,.235),last=min(.69,s)
  for(let i=0;i<=14;i++){
   const [u,b]=swingAt(mix(first,last,i/14),arm,rest,rise,step,across,lift)
   const [x,y,z]=proj(...b),p=proj(...u)
   trail.push([x,y,z*.8965+y*.443,(x-p[0]),(y-p[1])])
  }
 }
 return {wrist,hinge,base,tip,front,flash,trail,s}
}
export function goldMotion(c,pose,t,near){
 const {base,tip,front,flash,trail,s}=pose
 if(trail.length){
  c.save();c.globalAlpha*=(1-ease(.68,.94,s))*ease(.23,.36,s)
  const a=c.globalAlpha
  for(let i=1;i<trail.length;i++){
   const p=trail[i-1],q=trail[i],u=i/14,v=(i-1)/14
   if((p[2]+q[2]>0)!==near)continue
   const inner=(x,k)=>[x[0]-x[3]*k,x[1]-x[4]*k]
   c.globalAlpha=a*u
   polygon(c,'#ffab0c66',p,q,inner(q,.67*u),inner(p,.67*v))
   polygon(c,'#ffe1269f',p,q,inner(q,.28*u),inner(p,.28*v))
   thread(c,'#fffdd1',.5+2.7*u,p,q)
   thread(c,'#ffc138',1,inner(p,-.09),inner(q,-.09))
   if(i%2){
    const j=s*.42+i*.53
    glint(c,[q[0]+9*sin(j*6),q[1]-14*cos(j*4)],u*3)
   }
  }
  c.restore()
 }
 if(front===near)blade(c,base,tip,t,flash)
}
