// Kabir / THE APEX · two temperatures, a hard cut, a single accusation.
// Original perspective rig, expressed in the units of the creator's voxel skin.
const {sin,cos,PI,min,max,hypot}=Math;
const clip=x=>min(1,max(0,x));
const at=(a,b,x)=>{x=clip((x-a)/(b-a));return x*x*(3-2*x)};
function glow(c,x,y,r,tint){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function surface(c,pts,color,edge,line){
 c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
 c.closePath();c.fillStyle=color;c.fill();
 if(edge){c.lineWidth=line;c.strokeStyle=edge;c.stroke()}
}
function volume(c,w,h,t,offset,reduced){
 const g=c.createLinearGradient(0,0,w,0);
 g.addColorStop(0,'#020713');g.addColorStop(.21,'#0c1722');g.addColorStop(.48,'#100c0d');g.addColorStop(.81,'#20110e');g.addColorStop(1,'#070507');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 const key=w*.51+offset;
 c.save();c.globalCompositeOperation='lighter';
 glow(c,key,h*.078,h*.97,'#e093493f');
 glow(c,key-h*.66,h*.44,h*.55,'#5db3f132');
 for(let i=0;i<10;i++){
  const d=sin(i*36)*.39,wide=.145+.025*i;
  const x=key+h*d*.238,jitter=reduced?0:sin(t*.47+i)*.017;
  const a=c.createLinearGradient(x,0,x,h);
  a.addColorStop(0,'#ffdfa20b');a.addColorStop(.85,'#edaf7b00');
  surface(c,[[x-h*.04,-10],[x+h*.04,-10],[x+(wide+d+jitter)*h,h*.9],[x+h*(d-wide+jitter),h*.9]],a)
 }
 for(let i=0;i<157;i++){
  const f=(1+sin(i*417.2))*.5,r=sin(i*21.6+t*.51);
  const x=w*(.5+.5*sin(4.73*i+1.2))+r*10,y=h*((t*(.014+f*.012)+i*.3567)%1);
  c.globalAlpha=.14+.48*f;
  c.fillStyle=x>key?'#fed8b9':'#b2dffd';c.fillRect(x,y,.75+f,.72+f)
 }
 c.restore()
}
function transform(x,y,z,p,yaw,tilt,roll){
 const rx=x*cos(roll)-y*sin(roll),ry=x*sin(roll)+y*cos(roll);
 const rz=ry*sin(tilt)+z*cos(tilt),v=ry*cos(tilt)-z*sin(tilt);
 return [p[0]+rx*cos(yaw)+rz*sin(yaw),p[1]+v,p[2]+rz*cos(yaw)-rx*sin(yaw)]
}
function gradient(c,p1,p2,palette){
 const g=c.createLinearGradient(...p1.slice(0,2),...p2.slice(0,2));
 palette.forEach((col,i)=>g.addColorStop(i/(palette.length-1),col));return g
}
const hulls={
 front:['#191c25','#090b10','#0c0c0d','#161111'],
 blue:['#54718c','#192630','#0a1019','#0b0e13'],
 gold:['#201414','#352018','#5d3925','#d5834e'],
 crown:['#b6c1bd','#816148','#eeb078'],shade:['#06060c','#09070a']
};
// THE APEX / Ending One, 00:12.3. One white 4 × 2 mark on the 8 × 8 face.
// Keep the shape intact. Only its size changes as the three phrases land.
const mark=[[-2,1],[2,1],[2,0],[1,0],[1,-1],[-1,-1],[-1,0],[-2,0]];
const words=[
 [0,0],[.12,.13],[.24,.93],[.37,.1],[.49,.61],[.61,.07],[.72,.28],[.87,0],
 [1.04,0],[1.17,.29],[1.26,.08],[1.39,.57],[1.53,.06],[1.67,.56],
 [1.8,.33],[1.96,.99],[2.12,.09],[2.24,.52],[2.34,0],[2.49,.33],
 [2.61,.07],[2.73,.4],[2.83,.12],[2.96,.65],[3.08,.21],[3.2,.06],
 [3.35,.78],[3.48,0],[3.6,.21],[3.73,.39],[3.89,.12],[4.04,.82],
 [4.16,.36],[4.28,1],[4.41,.08],[4.55,.32],[4.72,0],[5.04,0],
 [5.19,.64],[5.29,.09],[5.43,.75],[5.55,0],[5.68,.47],[5.8,.14],
 [5.94,.51],[6.09,.13],[6.21,.57],[6.37,0],[6.48,.7],[6.6,.19],
 [6.78,1],[6.96,.89],[7.1,.05],[7.24,0]
];
export function mouthPose(time,reach=0,reduced=false){
 let lo=0,hi=words.length-1;
 while(hi-lo>1){
  const mid=(lo+hi)>>1;
  if(time<words[mid][0])hi=mid;else lo=mid
 }
 const a=words[lo],b=words[hi],u=at(a[0],b[0],time);
 const emphasis=(a[1]+(b[1]-a[1])*u)*(1-at(0,.34,reach));
 const size=1+(reduced?.17:.26)*emphasis;
 return mark.map(([x,y])=>[x*size,-2+y*size])
}
// The eyelid closes down onto the slanted lower edge. Pause in the dark,
// then release slightly more slowly. The eyes keep blinking after the line.
export function blinkAt(time,reach=0){
 const t=time%16.84;
 for(const start of [.84,4.72,7.61,11.9,14.67]){
  const age=t-start;
  if(age>=0&&age<.265){
   return at(0,.092,age)*(1-at(.145,.265,age))*(1-at(0,.22,reach))
  }
 }
 return 0
}
export function eyePlane(side,glare,blink,inner=false){
 const [a,b,outer,inside]=inner
  ?[[1.13,1.085],[2.92,1.25+glare],[2.92,.82],[1.14,.73]]
  :[[.97,1.1],[3.03,1.32+glare],[3.03,.71],[.97,.61]];
 // Local Y grows up. Keep the bright inset inside the descending lid.
 const shut=inner?min(1,blink*1.38):blink;
 const slide=([x,y],[bx,by])=>[side*(x+(bx-x)*shut),y+(by-y)*shut];
 return [slide(a,inside),slide(b,outer),[side*outer[0],outer[1]],[side*inside[0],inside[1]]]
}
export function rebuke(c,time,reach,reduced){
 const w=c.canvas.width,h=c.canvas.height,t=reduced?1.88:time;
 const blink=blinkAt(time,reach);
 const beat=at(.46,.85,t)-at(1.07,1.54,t),turn=at(1.77,2.14,t)-at(2.56,3.19,t);
 const lean=at(2.83,3.27,t)-at(3.72,4.43,t),shake=sin(37*t)*.022*(beat+turn);
 const talking=at(.08,.34,t)-at(3.75,4.18,t),aim=at(0,.98,reach);
 const close=at(.03,1.31,t)*.22+lean*.11+aim*.38;
 const scale=min(w/15.2,h/28.5)*(1+close),eye=h*(w<h?.344:.302);
 const center=w*.5+(reduced?0:h*(-.09+.09*at(.1,1.31,t)+.038*sin(t*.72)))*(1-aim);
 volume(c,w,h,t,center-w*.5,reduced);
 const project=([x,y,z])=>{
  const k=scale*48/(48-z);
  return [center+x*k,eye+(27.45-y)*k,z]
 };
 // A local basis for every bone. The silhouette and face share the very
 // same pose so foreshortening still works during the last fast push.
 const faces=[];
 function add(p,texture,edge=null,bias=0){
  const pts=p.map(project);
  // Cull the hull in screen space. A tilt can reveal the upper bevel while
  // the head is still above the lens. The painted face uses both windings.
  if(Array.isArray(texture)){
   const [a,b,d]=pts;
   if((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<=0)return
  }
  faces.push({pts,texture,edge,depth:pts.reduce((sum,q)=>sum+q[2],0)/pts.length+bias})
 }
 function cuboid(pos,rotation,b,h,d,kind){
  const [yaw,tilt,roll]=rotation;
  const v=(x,y,z)=>transform(x,y,z,pos,yaw,tilt,roll);
  const l=-b/2,r=b/2,top=h*.5,f=d*.5,bt=-top;
  function quad(points,texture,edge,bias=0){
   add(points.map(q=>v(...q)),texture,edge,bias)
  }
  quad([[l,top,-f],[l,top,f],[l,bt,f],[l,bt,-f]],hulls.blue,'#b5dcfc54');
  quad([[r,top,f],[r,top,-f],[r,bt,-f],[r,bt,f]],hulls.gold,'#e2a6718c');
  quad([[l,top,-f],[r,top,-f],[r,top,f],[l,top,f]],hulls.crown,'#edbc7a89');
  quad([[l,bt,f],[r,bt,f],[r,bt,-f],[l,bt,-f]],hulls.shade);
  quad([[l,top,f],[r,top,f],[r,bt,f],[l,bt,f]],hulls.front,'#ffcf9952',.02);
  const ink=(points,key,bias=.025)=>quad(points.map(([x,y])=>[x,y,f+.05]),key,null,bias);
  ink([[l,top],[r,top],[r,top-.066],[l,top-.066]],'#ffe9b85a',2);
  ink([[l,bt],[l+.069,bt],[l+.069,top],[l,top]],'#acd8f86b',2);
  if(kind==='body'){
   ink([[-2.9,4.4],[2.84,4.4],[2.84,2.62],[-.84,2.62],[-.84,.88],[2.74,.88],[2.74,-1.11],[-.84,-1.11],[-.84,-4.73],[-2.9,-4.73]],'#ebdfcb',.43)
  }
  if(kind==='head'){
   const glare=.4+.33*beat+.21*lean+.55*reach;
   if(blink<1)for(const side of [-1,1]){
    ink(eyePlane(side,glare,blink),'#fff4dd',2.36);
    ink(eyePlane(side,glare,blink,true),'#ffffff',2.39)
   }
   ink(mouthPose(time,reach,reduced),'#fff4dd',2.52);
   ink([[l+.03,bt],[l+.12,bt+.22],[r,bt+.18],[r,bt]],'#00000075',2)
  }
 }
 const bodyYaw=.16-.29*turn+.05*sin(t),forward=.083*lean+.046*beat+.19*aim;
 const shoulder=22+.24*sin(t*2.7)+.48*lean;
 cuboid([0,18,0],[bodyYaw,forward,.012*turn],8,12,4,'body');
 for(const side of [-1,1]){
  const lift=side<0?.15+turn*.28:.15+beat*.29+aim*1.03;
  const roll=side*(.064+.08*turn+.18*aim);
  const anchor=transform(side*6,shoulder-18,0,[0,18,0],bodyYaw,forward,0);
  const center=transform(0,-4.25,0,anchor,bodyYaw,-lift,roll);
  cuboid(center,[bodyYaw,-lift,roll],4,12,4,'arm')
 }
 const headYaw=.245*(1-at(.11,.93,t))-.094*turn-.058+.054*sin(t*1.78)+shake;
 const headPitch=.036+.18*beat+.11*turn+.083*lean+.11*aim+.023*sin(12*t)*talking;
 const headPos=[.16*turn,27.99-.13*beat-.2*aim,1.4+2.33*lean+1.9*aim];
 cuboid(headPos,[headYaw,headPitch,-.017-.062*turn+.025*beat],8,8,8,'head');
 faces.sort((a,b)=>a.depth-b.depth);
 for(const f of faces){
  const p=f.pts;
  surface(c,p,Array.isArray(f.texture)?gradient(c,p[0],p[1],f.texture):f.texture,f.edge,max(.36,scale*.02))
 }
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha=1-blink;
 for(let j of [-1,1]){
  const [x,y]=project(transform(j*2,1,4,headPos,headYaw,headPitch,0));
  glow(c,x,y,scale*3.05,'#f5b55c29');glow(c,x,y,scale*1.42,'#fff9df39')
 }
 c.globalAlpha=1;
 glow(c,center,eye+scale*2.54,scale*3.74,'#ea97392f');
 if(!reduced){
  const q=at(.1,.65,t)*.32;
  c.globalAlpha=q;glow(c,center-w*.21,eye,w*.27,'#4887a84e')
 }
 c.restore();
 const far=hypot(w,h)*.58;
 const edge=c.createRadialGradient(w*.5,eye,h*.21,w*.5,eye,far);
 edge.addColorStop(0,'#07050a00');edge.addColorStop(1,'#020204ce');
 c.fillStyle=edge;c.fillRect(0,0,w,h);
 const crop=at(0,.67,t)*h*(w<h?.054:.073);
 c.fillStyle='#030306';c.fillRect(0,0,w,crop);c.fillRect(0,h-crop,w,crop)
}
