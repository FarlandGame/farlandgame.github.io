// A body assembled from scraps of the old desktop. Atlas coordinates below
// are in 24-pixel cells; the articulated skeleton is measured in thousandths
// of the full standing height, with the origin at the centre of the frame.
const {sin,cos,hypot,atan2,PI,min,max,ceil}=Math
function sheet(w,h){
 const v=document.createElement('canvas')
 v.width=w;v.height=h
 return v.getContext('2d')
}
const inks=[
 ['#070919','#3b3f58','#858696','#c4c6cf','#e5e9f1','#ffffff','#1721ca','#55effb','#2dce44','#d10925','#f7e359','#255612'],
 ['#00020b','#242836','#6d798c','#a5b2c4','#d2dded','#eff7ff','#37455d','#b2ccdc','#8f9ea9','#4f5c69','#c6d3e2','#26313c'],
 ['#000c0a','#042d19','#037641','#07ae63','#13de80','#68ff93','#055630','#0acc90','#0a9050','#066d33','#15f47a','#002614']
]
function atlas(palette){
 const c=sheet(24*16,24)
 const b=(i,x,y,w=1,h=1)=>{c.fillStyle=palette[i];c.fillRect(x,y,w,h)}
 function tile(i){c.setTransform(1,0,0,1,24*i,0)}
 function plate(x,y,w,h){
  b(0,x,y,w,h);b(1,x+1,y+1,w-2,h-2);b(5,x+1,y+1,w-3,h-3)
  b(3,x+2,y+2,w-4,h-4)
 }
 function disc(i,x,y,r){
  for(let j=-r;j<=r;j++){
   const k=Math.round(Math.sqrt(r*r-j*j))
   b(i,x-k,y+j,2*k+1)
  }
 }
 // CRT and keyboard
 tile(0);plate(3,2,18,16);b(0,5,4,13,10);b(6,6,5,11,8)
 b(5,7,6,2,1);b(7,7,7);b(8,16,15,2);plate(1,17,22,5)
 for(let i=3;i<21;i+=3)b(1,i,19,2)
 // Printed page with folded corner
 tile(1);b(0,4,2,13,20);b(0,17,6,3,16);b(5,5,3,11,18);b(5,16,7,3,14)
 for(let i=0;i<4;i++){b(0,16+i,2+i,1,5-i);b(3,16+i,3+i,1,3-i)}
 for(let j=7;j<19;j+=2)b(1,7,j,j===17?5:10)
 b(6,7,4,6,2)
 // Dialog, including its little close button
 tile(2);plate(1,3,22,18);b(6,3,5,18,3);b(4,17,5,3,3);b(0,18,6)
 b(5,4,10,5,5);b(0,5,11,3,3);b(10,6,12)
 b(1,11,10,9);b(1,11,12,7);plate(10,14,10,5)
 // Clock
 tile(3);disc(0,12,12,10);disc(9,12,12,9);disc(5,12,12,8)
 for(let k=0;k<12;k++)b(0,12+Math.round(7*cos(k*PI/6)),12+Math.round(7*sin(k*PI/6)))
 b(0,11,6,1,7);b(0,11,12,5);b(2,12,13,3);b(9,11,11,2,2)
 // Globe
 tile(4);disc(0,12,12,10);disc(6,12,12,9);disc(7,10,10,6)
 b(6,5,10,4,5);b(6,8,7,3,8);b(6,8,12,7,5)
 for(const [x,y,w,h] of [[5,7,7,3],[8,5,5,3],[9,9,3,4],[12,11,2,3],[14,12,5,4],[15,15,2,5],[17,7,3,3],[5,14,2,3]]){
  b(11,x,y+1,w,h);b(8,x,y,w,h)
 }
 b(5,7,6,3);b(5,6,7)
 // Disk
 tile(5);b(0,2,2,19,20);b(1,3,3,17,18);b(3,6,3,11,7)
 b(0,13,4,2,5);b(4,5,11,13,10);b(6,5,11,13,2);b(2,6,15,9);b(2,6,17,11)
 // Graph
 tile(6);plate(2,2,20,20);b(6,4,4,16,3);b(5,4,8,16,12)
 for(let j=0;j<4;j++){b(1,5+j*4,15-j*2,3,5+j*2);b(j===3?9:8,5+j*4,15-j*2,2,4+j*2)}
 // Arrow
 tile(7)
 for(let j=0;j<14;j++){b(0,5,j+1,j+1);if(j>2)b(5,6,j+1,j-1)}
 for(let j=0;j<8;j++){const x=9+(j>>1);b(0,x,14+j,5);b(5,x+1,13+j,3);if(j<4)b(0,5,15+j,4-j)}
 // Folder
 tile(8);b(0,1,4,9,5);b(10,2,5,6,2);b(0,1,6,22,14);b(2,2,7,20,12)
 b(10,2,7,19,11);b(5,2,7,19);b(5,2,7,1,10);b(2,2,9,19);b(5,3,10,17)
 // Mail
 tile(9);plate(1,5,22,15);b(4,3,7,18,11)
 for(let j=0;j<8;j++){b(1,3+j,7+j,2);b(1,19-j,7+j,2);b(2,3+j,17-j);b(2,20-j,17-j)}
 b(9,15,8,4,3)
 // Blue network dial
 tile(10);disc(0,12,12,10);disc(6,12,12,9);disc(5,12,12,5)
 b(5,11,11,10,4);b(6,9,10,12,3);b(7,7,5,6);b(0,17,15,5)
 // Mouse
 tile(11);disc(0,11,15,7);disc(4,11,15,6);b(0,4,7,15,8);b(0,6,4,11,4)
 b(4,5,8,13,7);b(4,7,5,9,3);b(1,6,11,11);b(1,11,5,1,6);b(6,10,1,2,4)
 b(5,7,13,2,4);b(2,15,12,2,5)
 // Landscape
 tile(12);plate(2,3,20,18);b(7,4,5,16,14);disc(10,16,8,2)
 for(let j=0;j<9;j++){b(11,4+j,16-j,3,3+j);b(8,10+j,10+j,2,9-j)}
 // Keyboard
 tile(13);plate(1,6,22,12)
 for(let j=8;j<16;j+=3)for(let i=3;i<21;i+=3){b(0,i,j,2,2);b(5,i,j)}
 b(5,7,14,8)
 // Indexing hand
 tile(14);b(0,9,1,5,15);b(5,10,2,3,13);b(0,7,11,14,9);b(0,8,19,10,4)
 for(let j=0;j<3;j++){b(0,13+3*j,8+j,4,8);b(5,14+3*j,9+j,2,6)}
 for(let j=0;j<6;j++){b(0,2+j,11+j,6);b(5,3+j,12+j,4)}
 b(5,8,13,12,6);b(5,9,17,8,5);b(2,18,14,2,4)
 // Small application panel
 tile(15);plate(3,2,18,20);b(1,5,4,14,5);b(7,6,5,12,3)
 for(let j=10;j<20;j+=3)for(let i=5;i<19;i+=3){b(0,i,j,2,2);b(i===17?9:5,i,j)}
 return c.canvas
}
// Bones are baked once so the moving figure only needs one blit per bone,
// while individual file silhouettes still overhang the contour.
function pieces(tint){
 const icons=atlas(inks[tint]),parts=[]
 let state=24193
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 function bone(length,width,count,tail,details){
  const k=.74,pad=width*.5+22,mid=width*.865+16
  const c=sheet(ceil(mid*2*k),ceil((length+2*pad)*k))
  c.translate(mid*k,pad*k);c.scale(k,k);c.imageSmoothingEnabled=false
  function stamp(id,x,y,size,angle){
   c.save();c.translate(x,y);c.rotate(angle)
   c.drawImage(icons,24*id,0,24,24,-size*.5,-size*.5,size,size);c.restore()
  }
  c.lineCap='round';c.lineWidth=width*.46;c.strokeStyle=inks[tint][1]
  c.beginPath();c.moveTo(0,0);c.lineTo(0,length);c.stroke()
  const bag=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,1,1,2,2,5,9,11,13,3,15,1,1,4,0]
  for(let i=0;i<count;i++){
   const f=(i+rand())/count,y=length*f,r=width*(1-f+tail*f)
   const size=min(79,r*.89)*(1.02-rand()*.36)
   stamp(bag[rand()*bag.length|0],(rand()-.5)*r*.62,y,size,(rand()-.55)*2.8)
  }
  for(const [id,x,y,s,a] of details)stamp(id,x,y,s,a)
  // Bevel lives in the same bone texture as the icons so lighting tracks
  // the ridged silhouette, including the little overhanging corners.
  const rim=c.createLinearGradient(-width*.55,0,width*.55,0)
  rim.addColorStop(0,'#000210cd');rim.addColorStop(.15,'#15192165')
  rim.addColorStop(.39,'#fffffd08');rim.addColorStop(.77,'#eaffff1f')
  rim.addColorStop(.94,'#08142854');rim.addColorStop(1,'#000612c2')
  c.globalCompositeOperation='source-atop';c.fillStyle=rim;c.fillRect(-mid,-pad,2*mid,length+2*pad)
  c.globalCompositeOperation='source-over' 
  parts.push({v:c.canvas,pad:pad*k,mid:mid*k,length})
 }
 bone(116,202,39,.63,[[8,-65,4,85,-.22],[6,56,4,81,.16],[4,40,73,65,-.2],[1,-28,90,67,.4],[3,-13,110,58,-.3],[10,24,105,39,.2],[7,-37,83,59,.55]])
 bone(58,126,17,.92,[[9,-18,14,69,.15],[5,33,22,54,-.58],[4,4,41,62,.25]])
 bone(87,106,16,.91,[[4,-11,32,115,.05],[3,5,53,93,-.17],[1,29,25,62,-.15],[13,-6,13,48,.09],[9,7,81,39,-.03],[12,-28,41,38,.22]])
 bone(172,74,14,.77,[[3,-5,50,73,.22],[1,0,101,63,.32],[5,0,151,64,-.19]])
 bone(154,75,13,.63,[[2,-3,27,83,-.2],[10,1,72,61,.05],[7,1,127,59,.08]])
 bone(43,54,4,.85,[[11,0,25,76,.1]])
 bone(43,54,4,.9,[[14,0,26,70,PI]])
 bone(192,97,21,.78,[[4,13,21,79,.73],[1,-15,47,63,.09],[10,0,85,69,.3],[7,8,113,65,.21],[15,3,164,76,-.15]])
 bone(202,77,18,.62,[[0,0,11,79,.12],[13,13,55,72,.72],[12,-7,115,69,-.6],[5,-2,185,61,.22]])
 bone(75,70,9,.78,[[4,4,46,71,.34],[7,-14,41,51,.1]])
 bone(169,78,14,.72,[[4,-4,45,77,-.08],[1,3,94,67,-.28],[15,6,145,73,.32]])
 bone(156,73,13,.68,[[3,4,24,74,.15],[6,5,61,72,-.1],[13,-5,105,66,.23]])
 bone(75,70,9,.78,[[2,1,25,73,.33],[13,0,55,69,.45]])
 bone(205,94,23,.73,[[1,-7,4,78,.31],[4,16,63,72,-.5],[3,-4,115,67,-.38],[13,0,151,72,.25],[7,4,184,63,-.65]])
 bone(202,77,18,.62,[[1,-5,9,58,.12],[10,8,56,70,.34],[5,-5,103,54,.24],[8,-8,156,62,.48],[15,3,179,52,-.72]])
 return {parts,icons}
}
// Pairs are hips, heart, neck, head top. Then each shoulder / elbow /
// wrist / fingertip, then each hip / knee / ankle / toe.
const poses={
 // A weight shift, catch on the clavicle, two-handed struggle and recoil.
 // The cable follows the chest, then attaches to the index fingertip.
 brace:[
  -31,-50,-15,-266,6,-346,47,-452,
  -91,-291,-167,-174,-54,-211,5,-243, 57,-287,158,-180,64,-157,37,-191,
  -78,-37,-94,175,-150,413,-188,471,19,-34,115,184,158,419,206,469],
 clutch:[
  -39,-46,24,-248,32,-330,81,-425,
  -43,-281,30,-151,145,-244,160,-299,85,-267,186,-174,116,-265,155,-317,
  -77,-29,-126,187,-196,409,-237,462,4,-35,129,161,146,416,186,461],
 wrest:[
  -60,-62,0,-262,-12,-345,-62,-433,
  -61,-299,-87,-149,35,-207,60,-252,54,-303,174,-244,111,-353,85,-327,
  -103,-43,-151,189,-224,422,-261,472,-5,-45,72,177,154,410,191,471],
 strain:[
  -23,-48,85,-219,128,-290,137,-398,
  34,-259,192,-230,280,-322,312,-360,155,-243,282,-217,339,-350,368,-396,
  -70,-36,-120,205,-186,438,-218,478,16,-24,160,197,174,443,229,472],
 recoil:[
  16,-52,-2,-255,-39,-338,-89,-421,
  -58,-283,-44,-140,86,-80,124,-38,58,-295,214,-232,309,-352,347,-386,
  -34,-25,-107,187,-129,427,-158,471,75,-40,209,154,162,425,183,476],
 gather:[
  -14,-43,0,-260,0,-344,-15,-457,
  -72,-299,-155,-163,-65,-221,-29,-243, 71,-297,160,-163,68,-222,30,-238,
  -59,-36,-100,177,-92,427,-143,469,38,-55,74,191,91,427,137,470],
 swim:[
  -32,-16,9,-235,-7,-331,-18,-431,
  -86,-289,-214,-238,-363,-234,-394,-268, 85,-277,238,-287,340,-412,373,-433,
  -78,-35,-191,128,-87,311,-97,375, 22,-15,157,175,261,283,318,301],
 idle:[
   0,-51,0,-260,0,-350,0,-465,
   -80,-302,-141,-145,-170,7,-184,54, 80,-300,136,-147,170,1,196,47,
   -53,-35,-67,197,-74,421,-119,473, 53,-35,68,199,77,422,125,472],
 pull:[
   -49,-48,0,-260,-12,-336,-49,-445,
   -66,-300,-158,-176,-56,-214,-16,-248, 59,-297,195,-369,287,-478,335,-519,
   -94,-41,-142,185,-202,403,-221,469, 2,-40,95,162,149,389,208,440],
 fall:[
   2,-50,0,-243,-13,-329,-17,-444,
   -86,-289,-224,-336,-320,-448,-343,-493, 86,-292,220,-329,317,-432,341,-479,
   -55,-25,-133,181,-146,398,-188,450, 59,-24,119,183,187,378,250,415],
 down:[
   -42,51,149,-1,205,-38,271,-96,
   117,8,2,69,117,78,157,72, 179,-9,259,74,346,80,397,85,
   -78,13,-252,33,-379,37,-434,65, -50,60,-240,82,-364,73,-410,44],
 rise:[
   -71,63,74,-105,117,-170,177,-259,
   14,-125,-98,1,-120,151,-86,195, 106,-115,158,51,214,199,269,223,
   -119,48,-111,255,-288,279,-319,320, -41,66,138,88,124,297,187,332],
 reach:[
   -41,-39,0,-260,7,-331,-41,-440,
   -53,-292,-139,-154,-163,-4,-153,45, 54,-293,179,-383,282,-486,320,-534,
   -79,-37,-109,188,-128,403,-173,456, 0,-29,51,188,94,413,159,459]
}
const packs=[]
export function makeFigure(){
 const q=new Float32Array(40)
 return function draw(c,x,y,h,t=0,pose='idle',tint='color'){
  const index=tint==='silver'?1:tint==='green'?2:0
  const {parts,icons}=packs[index]??=pieces(index)
  const [from,to,mix]=Array.isArray(pose)?pose:[pose,pose,0]
  const source=poses[from]||poses.idle,target=poses[to]||source,f=min(1,max(0,mix))
  const weight=p=>(from===p?1-f:0)+(to===p?f:0)
  const scale=h*.001
  for(let i=0;i<q.length;i++)q[i]=source[i]+f*(target[i]-source[i])
  const fall=weight('fall')+weight('swim'),lift=weight('pull')+weight('reach')+weight('clutch')+weight('strain')+weight('wrest'),still=weight('down')
  const breath=sin(t*3.2)*(1-.68*still),sway=sin(2.3*t)*(1-still)
  for(const i of [2,4,6,8,16]){
   q[i]+=sway*6;q[i+1]+=breath*5
  }
  q[6]+=11*sin(t*2.7)*(1-.65*still)
  for(let i=10;i<24;i+=2){
   if(i===16)continue
   const left=i<16?-1:1,beat=t*(fall*2+3.1)+left
   q[i]+=sin(beat)*left*(4+fall*19+lift*6)*(1-still)
   q[i+1]+=cos(beat)*(5+fall*16+lift*7)*(1-still)
  }
  if(fall){
   q[28]+=fall*sin(t*6)*51;q[30]+=fall*sin(t*6)*51
   q[36]+=fall*cos(t*5)*44;q[38]+=fall*cos(t*5)*44
  }
  // When reaching from rest, let the hand sweep outward around its
  // shoulder instead of taking a shortcut through the elbow.
  const wind=weight('idle')*lift
  q[18]+=wind*218;q[20]+=wind*436;q[22]+=wind*500
  // Shoulders always travel along an arc. Accentuate a tug for two frames.
  const brace=weight('brace'),bend=weight('clutch')+weight('wrest')+weight('strain')
  q[10]-=55*brace*weight('idle');q[18]+=57*brace*weight('idle')
  q[19]+=47*bend*weight('recoil')
  const chest=[x+scale*q[2],y+scale*q[3]],hand=[x+scale*q[22],y+scale*q[23]]
  if(h<1)return {chest,hand}
  c.save();c.translate(x,y);c.scale(scale,scale);c.imageSmoothingEnabled=false
  function bone(id,ax,ay,bx,by,width=1){
   const part=parts[id],dx=bx-ax,dy=by-ay,d=hypot(dx,dy)
   if(d<1)return
   c.save();c.translate(ax,ay);c.rotate(atan2(-dx,dy))
   c.scale(width/.74,d/(.74*part.length));c.drawImage(part.v,-part.mid,-part.pad);c.restore()
  }
  function link(id,a,b,width=1){bone(id,q[a],q[a+1],q[b],q[b+1],width)}
  function leg(i,foot){
   link(i===24?13:7,i,i+2);link(i===24?14:8,i+2,i+4);link(foot,i+4,i+6)
  }
  function arm(i,handType){
   link(i===8?3:10,i,i+2);link(i===8?4:11,i+2,i+4);link(handType,i+4,i+6)
  }
  const ax=q[0],ay=q[1],bx=q[2],by=q[3],nx=q[4],ny=q[5]
  leg(24,9);leg(32,12)
  if(lift<.35)arm(8,5)
  const angle=atan2(ax-bx,ay-by)
  const ox=sin(angle),oy=cos(angle)
  bone(1,ax-ox*72,ay-oy*72,ax+ox*18,ay+oy*18)
  bone(0,nx+ox*30,ny+oy*30,bx+ox*146,by+oy*146,1-lift*.10)
  bone(2,q[6],q[7],nx,ny,1.08)
  arm(16,lift>.55?6:5)
  if(lift>=.35)arm(8,5)
  // Keep the heart socket crisp regardless of the scene zoom.
  c.save();c.translate(bx,by);c.rotate(-angle)
  for(const [w,top,height,color] of [[57,-37,36,'#25131e'],[51,-39,32,'#03020a']]){
   c.fillStyle=color;c.fillRect(-w,top+11,w*2,height)
   for(const side of [-1,1])c.fillRect((side<0?-w+10:5),top-2,w-15,17)
   for(let j=0;j<4;j++)c.fillRect(-w+11*(j+1),top+10+height+j*11,2*w-22*(j+1),12)
  }
  c.restore()
  if(fall>.03){
   // Stray files below the feet as the tunnel pulls the machine apart.
   c.globalAlpha*=fall
   for(let i=0;i<12;i++){
    const a=(i*.397+t*.93)%1,b=i%2?28:36,size=42*(1-a)
    c.save();c.translate(q[b]+a*(i%2?-135:135)+23*sin(i*3+t*4),q[b+1]+a*225)
    c.rotate(a*6+i);c.drawImage(icons,(i*7%16)*24,0,24,24,-size*.5,-size*.5,size,size);c.restore()
   }
  }
  c.restore()
  return {chest,hand}
 }
}
