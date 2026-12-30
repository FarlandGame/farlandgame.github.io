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
// The mask has no chin mark. Move its corners, teeth and opening together
// on the front plane. Three phrases, with time to read the two pauses.
// Each key holds time, aperture, half-width and the raised corner.
const words=[
 [0,0,1.64,.05],[.12,.13,1.79,.07],[.24,.93,1.98,.01],[.37,.1,1.6,-.04],
 [.49,.61,1.88,-.07],[.61,.07,1.72,-.04],[.72,.28,2.06,.07],[.87,0,1.78,.06],
 [1.04,0,1.72,.04],[1.17,.29,2.01,.05],[1.26,.08,1.81,.04],
 [1.39,.57,1.8,.03],[1.53,.06,1.45,.05],[1.67,.56,1.7,.06],
 [1.8,.33,1.72,.04],[1.96,.99,2.08,-.08],[2.12,.09,1.65,-.08],
 [2.24,.52,1.44,-.1],[2.34,0,1.56,-.09],[2.49,.33,1.87,-.03],
 [2.61,.07,1.83,-.02],[2.73,.4,1.48,.04],[2.83,.12,1.46,.01],
 [2.96,.65,1.76,.03],[3.08,.21,2,.05],[3.2,.06,1.92,.08],
 [3.35,.78,2.12,.09],[3.48,0,1.88,.05],[3.6,.21,1.97,.02],
 [3.73,.39,1.38,-.03],[3.89,.12,1.56,-.03],[4.04,.82,1.88,-.11],
 [4.16,.36,1.57,-.07],[4.28,1,2.01,-.1],[4.41,.08,1.81,-.09],
 [4.55,.32,2.12,-.07],[4.72,0,1.74,-.08],[5.04,0,1.58,-.05],
 [5.19,.64,1.47,-.04],[5.29,.09,1.87,.03],[5.43,.75,1.93,.06],
 [5.55,0,1.66,.05],[5.68,.47,1.51,.07],[5.8,.14,1.46,.04],
 [5.94,.51,1.22,0],[6.09,.13,1.42,.05],[6.21,.57,1.39,-.04],
 [6.37,0,1.61,-.05],[6.48,.7,1.8,-.08],[6.6,.19,1.71,-.06],
 [6.78,1,2.12,.06],[6.96,.89,2.06,.09],[7.1,.05,1.93,.06],[7.24,0,1.73,.04]
];
export function mouthPose(time,reach=0,reduced=false){
 let lo=0,hi=words.length-1;
 while(hi-lo>1){
  const mid=(lo+hi)>>1;
  if(time<words[mid][0])hi=mid;else lo=mid
 }
 const a=words[lo],b=words[hi],u=at(a[0],b[0],time);
 const sample=i=>a[i]+(b[i]-a[i])*u;
 // Let the actor take a short breath while the viewer reads. Do not replay the line.
 const rest=max(0,time-7.24),wind=reduced?0:at(0,.62,rest);
 const breath=wind*(.5-.5*cos(rest*2.47+.37*sin(rest*2.03)));
 const bite=at(.06,.72,reach);
 const open=(sample(1)*(reduced?.66:1)+.24*breath)*(1-bite);
 const w=sample(2)+.09*wind*sin(rest*1.81)-.13*breath+.24*bite;
 return {open,w,slant:sample(3)*(1-bite)+.035*wind*sin(rest*1.72)}
}
function drawMouth(ink,time,reach,reduced,lean){
 const {open:o,w,slant}=mouthPose(time,reach,reduced);
 const top=-1.06-.16*lean+.1*o,drop=.31-.15*o,cut=.64-.16*o;
 const upper=.32-.115*o+.055*reach;
 const bottom=top-upper-1.31*o;
 const atX=(x,y)=>[w*x,y+x*slant];
 const crown=(u,y)=>[atX(-1,y-drop),atX(-u,y),atX(u,y),atX(1,y-drop)];
 const base=(u,y,d)=>[atX(.93,y-d),atX(u,y),atX(-u,y),atX(-.93,y-d)];
 // A continuous angular silhouette. The opening stays inside both corners.
 ink([...crown(cut,top),...base(cut,bottom,drop-.57*o)],'#fff1d7',2.52);
 if(o<.06)return;
 const rim=.05+.13*o,corner=bottom+rim-(drop-.57*o)*.71;
 ink([atX(-.918,top-upper-drop*.78),atX(-cut,top-upper),atX(cut,top-upper),
      atX(.918,top-upper-drop*.78),atX(.815,corner),
      atX(cut-.06,bottom+rim),atX(-cut+.06,bottom+rim),atX(-.815,corner)],'#250e14',2.89);
 if(o>.35){
  const heat=at(.35,.85,o);
  ink([atX(-.416,bottom+rim),atX(-.31,bottom+rim+.22*heat),
       atX(.27,bottom+rim+.19*heat),atX(.406,bottom+rim)],'#984345',3.12)
 }
}
export function rebuke(c,time,reach,reduced){
 const w=c.canvas.width,h=c.canvas.height,t=reduced?1.88:time;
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
   // Match the angular white apertures in the original film. Ears, brows
   // and jaw move with the mask, never in screen space.
   const glare=.4+.33*beat+.21*lean+.55*reach;
   const blink=reduced?0:Math.pow(max(0,cos(t*1.89-2.22)),150)*.9;
   for(const d of [-1,1]){
    const hi=1.94+.12*turn;
    const q=pts=>pts.map(([x,y])=>[x*d,hi+(y-hi)*(1-blink)]);
    ink(q([[.97,1.1],[3.03,1.32+glare],[3.03,.71],[.97,.61]]),'#fff4dd',2.36);
    ink(q([[1.13,1.085],[2.92,1.25+glare],[2.92,.82],[1.14,.73]]),'#ffffff',2.39)
   }
   drawMouth(ink,time,reach,reduced,lean);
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
 for(let j of [-1,1]){
  const [x,y]=project(transform(j*2,1,4,headPos,headYaw,headPitch,0));
  glow(c,x,y,scale*3.05,'#f5b55c29');glow(c,x,y,scale*1.42,'#fff9df39')
 }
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
