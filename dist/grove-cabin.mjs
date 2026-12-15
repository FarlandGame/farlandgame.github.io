// The keeper's house. Light the timber first, then sample each surface into
// a mosaic of glyphs. Only rain, smoke, lighting and the door move at runtime.
export function makeCabin(){
 let c, view, room, leaf, seed=1
 const {sin,cos,PI,floor}=Math
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[floor(rnd()*a.length)]
 const black='#090712',night='#121020'
 function path(p){
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 }
 function fill(col){c.fillStyle=col;c.fill()}
 function poly(col,...p){path(p);fill(col)}
 function line(col,w,...p){path(p);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function box(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(col,x,y,w,h=w){c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);fill(col)}
 function glow(col,x,y,w,h=w){
  c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(g,-1,-1,2,2);c.restore()
 }
 function fade(y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g
 }
 function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
 function text(col,x,y,s,str){c.font='bold '+s+'px monospace';c.fillStyle=col;c.fillText(str,x,y)}
 function make(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 // Rasterize a small alphabet once. Tint from the local brightness of the
 // artwork in a single buffer, without thousands of font or fillStyle changes.
 let glyphs
 function rasterLetters(){
  const alphabet='. :;o/i!|x-v+#M0V1wH8$A@Q^=~'
  const page=make(alphabet.length*14,18),ctx=page.getContext('2d',{willReadFrequently:true})
  ctx.font='13px monospace';ctx.textAlign='center'
  for(let i=0;i<alphabet.length;i++)ctx.fillText(alphabet[i],i*14+7,14)
  const data=ctx.getImageData(0,0,page.width,18).data
  const index={}
  for(let i=0;i<alphabet.length;i++){
   const pixels=[]
   for(let v=0;v<18;v++)for(let u=0;u<14;u++){
    const a=data[((v*page.width+i*14+u)*4)+3]/255
    if(a>.06)pixels.push((v-10)*8,(u-7)*4,a)
   }
   index[alphabet[i]]=pixels
  }
  return index
 }
 function bake(x,y,w,h,art,finish){
  const src=make(w,h);c=src.getContext('2d',{willReadFrequently:true});c.translate(-x,-y);art()
  const data=c.getImageData(0,0,w,h).data, img=make(2*w,2*h)
  c=img.getContext('2d',{willReadFrequently:true})
  const surface=c.createImageData(w*2,h*2),dst=surface.data
  for(let row=0;row<h;row++){
   let j=row*w*16
   for(let i=row*w*4;i<(row+1)*w*4;i+=4,j+=8){
    dst[j]=dst[j+4]=data[i]*.68+2
    dst[j+1]=dst[j+5]=data[i+1]*.68+1
    dst[j+2]=dst[j+6]=data[i+2]*.68+5
    dst[j+3]=dst[j+7]=data[i+3]
   }
   dst.copyWithin(j,j-8*w,j)
  }
  if(!glyphs)glyphs=rasterLetters()
  for(let b=5;b<h-5;b+=5.6)for(let a=4;a<w-4;a+=4){
   const i=(~~a+~~b*w)*4,alpha=data[i+3]
   if(alpha<100)continue
   const j=i+4,k=i-w*4,l=i+w*4
   const lum=(data[i]+data[i+1]+data[i+2])/3
   if(lum<15&&rnd()<.82)continue
   const f=(1.32+1.18*rnd())/8
   const red=Math.min(255,(data[i]*4+data[k]+data[j]+data[l]+data[i-4])*f)
   const green=Math.min(255,(data[i+1]*4+data[k+1]+data[j+1]+data[l+1]+data[i-3])*f)
   const blue=Math.min(255,(data[i+2]*4+data[k+2]+data[j+2]+data[l+2]+data[i-2])*f)
   const d=Math.abs(data[i]-data[l])>32?'^=~--':lum<25?'. :;o':lum<49?'/:i!|;x-v+':lum<91?'#M0V1/wH8':'$A@8$#Q'
   const parts=glyphs[pick(d)]
   const base=(~~(2*b+rnd()*.6)*2*w+2*a)*4
   for(let n=0;n<parts.length;n+=3){
    const z=base+parts[n]*w+parts[n+1],opacity=parts[n+2]
    dst[z]+=(red-dst[z])*opacity
    dst[z+1]+=(green-dst[z+1])*opacity
    dst[z+2]+=(blue-dst[z+2])*opacity
    dst[z+3]=Math.max(dst[z+3],255*opacity)
   }
  }
  c.putImageData(surface,0,0)
  if(finish){c.save();c.scale(2,2);c.translate(-x,-y);finish();c.restore()}
  src.width=src.height=1
  return ()=>c.drawImage(img,x,y,w,h)
 }
 function beam(x,y,X,Y,w=11,tint='#3a2830',edge='#987064'){
  c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
  const n=Math.hypot(X-x,Y-y)
  box(black,0,-w/2-2,n,w+4);box(tint,0,-w/2,n,w);box(edge,0,-w/2,n,1.7)
  for(let k=0;k<n*w/75;k++){
   let u=n*rnd(),v=w*(rnd()-.5)
   line(rnd()<.62?'#00000b88':edge,1,u,v,Math.min(n,u+4+34*rnd()),v+rnd()-.5)
  }
  for(const u of [5,n-6]){oval(black,u,0,2.5);oval(edge,u,-1,1.35)}
  c.restore()
 }
 function siding(x,y,w,h,d=14,palette=['#3a2a30','#2a212e','#46303a','#34232d']){
  clip(x,y,w,h);box(black,x,y,w,h)
  for(let i=0;i<h;i+=d){
   box(pick(palette),x,y+i,w,d-2);box('#edbea052',x,y+i,w,1)
   for(let k=0;k<w*.094;k++){
    let a=x+w*rnd(),b=y+i+rnd()*(d-3)
    line(rnd()<.65?'#05041288':'#cea7913f',.5+rnd()*1.5,a,b,a+rnd()*52,b+rnd()*1.4)
   }
  }
  c.restore()
 }
 function bricks(x,y,w,h,d,colors){
  clip(x,y,w,h);box(night,x,y,w,h)
  for(let i=0;i<h/d;i++){
   for(let j=-(i%2)*d;j<w;j+=d*2){
    const a=x+j,b=y+i*d;box(pick(colors),a,b,d*2-1,d-1.5);box('#dbcacf55',a,b,2*d,1.5)
    box('#130e1e70',a+d*.3,b+d*.55,d*rnd(),1.3)
   }
  }c.restore()
 }
 const slate=['#484262','#38344b','#504863','#32293c','#534253']
 function vine(x,y,len,purple=false){
  for(let i=0;i<len;i+=2){
   x+=rnd()*5-2.5;y+=2
   line('#222631',1.3,x,y-4,x,y)
   const a=(rnd()>.5?1:-1)*(2+rnd()*7)*(1-i/len*.65)
   const v=purple?pick(['#5b497a','#9676c0','#764fa1','#48345f']):pick(['#426468','#344847','#1a2c34','#5a6b6a'])
   poly(v,x-1,y,x+a,y-3,x+a*.75,y+5,x,y+3)
  }
 }
 function pot(x,y,d=1){
  c.save();c.translate(x,y);c.scale(d,d)
  oval(black,0,0,24,5)
  poly('#602d30',-18,-27,18,-27,12,0,-12,0);line('#ba6744',4,-16,-25,-11,-4)
  box('#9d4932',-20,-30,40,7);box('#ce7e51',-20,-30,40,2)
  for(let i=0;i<17;i++){
   let a=rnd()*64-32,b=-32-50*rnd()
   line('#4a5454',1.2,0,-30,a*.4,b+8,a,b)
   poly(pick(['#416068','#162933','#475658','#2f443d']),a,b,a-8,b-8,a+3,b-5)
   if(i%3===0){oval('#9d72d4',a,b,3,5);oval('#ffd4dd',a,b-2,1.4)}
  }c.restore()
 }
 function windowPane(x,y,w,h,cold=false){
  box(black,x-8,y-8,w+16,h+16)
  box(cold?fade(y,h,'#1a183a','#6b84be','#263353'):fade(y,h,'#9d4022','#ffc56c','#ffdf78','#b05022'),x,y,w,h)
  clip(x,y,w,h)
  if(cold){
   for(let i=0;i<11;i++){
    const a=x+w*rnd(),b=y+rnd()*h*.7
    for(let u=0;u<80;u+=5)poly('#192441bd',a,b+u-18,a-u/3,b+u+5,a+u/3,b+u+5)
   }
  }else{
   for(let i=0;i<18;i++)box('#67281766',x+w*rnd(),y,1,h*rnd()*.28)
   for(let u=-h;u<w;u+=20){line('#5e1a1b77',1,x+u,y,x+u+h,y+h);line('#621b1777',1,x+u,y+h,x+u+h,y)}
  }
  c.restore()
  for(const d of [0,.5,1]){box('#281d27',x+d*w-2.5,y,5,h);box('#281c26',x,y+d*h-2,w,4)}
  beam(x-13,y+h+6,x+w+13,y+h+6,8)
  if(!cold){glow('#ffad422e',x+w/2,y+h/2,w*1.45,h*1.25);box('#ffca79aa',x+2,y+h+1,w-4,2)}
 }
 function shingles(){
  const roof=(u,v)=>[u*(217+v*38)-6+5*v,-327+164*v-16*u*u+Math.sin(7*u+v)*2]
  const beamAt=(v,w,t)=>{
   for(let j=-12;j<12;j++)line(t,w,...roof(j/11.7,v),...roof((j+1)/11.7,v))
  }
  for(const v of [1.1,1.04,1,.96])beamAt(v,12,v===1?'#544158':'#110d1b')
  for(let i=0;i<14;i++){
   const v=i/14
   for(let j=-15;j<15;j++){
    const a=(j+(i%2)*.5)/15,b=a+1/15,s=v+.079+rnd()*.025
    let p=[...roof(a,v),...roof(b,v),...roof(b,s-.02),...roof(b-.012,s),...roof(a+.009,s),...roof(a,s-.01)]
    poly(pick(['#282541','#312d4d','#343251','#25233e','#25203d','#393859']),...p)
    line('#100d21',1.8,...p.slice(2))
    line(pick(['#686689','#39395e','#595378']),1.6,...p.slice(4,10))
    line('#aaaedd50',1,...roof(a+.012,v+.01),...roof(a+.011,s-.005))
    if(rnd()<.13)line('#14132a',2,...roof(a+.04,s-.035),...roof(a+.03,s))
    if(rnd()<.035)vine(...roof(a,v),5+rnd()*9)
   }
  }
  beamAt(0,12,'#171528');beamAt(-.026,3,'#9599c3')
  for(let i=0;i<64;i++){const u=rnd()*2-1;vine(...roof(u,-.04),rnd()*12)}
 }
 function gable(x,y,s,side=false){
  c.save();c.translate(x,y);c.scale(s,s)
  poly('#0b071bbc',-107,8,-5,-146,49,-88,107,2,97,14,-107,14)
  poly('#171123',-98,8,0,-143,92,8)
  c.save();path([-74,0,0,-123,74,0]);c.clip();siding(-77,-124,154,126,11);c.restore()
  for(const k of [-1,1]){
   const a=k*95
   line(black,22,0,-138,a*.68,-26,a,2)
   line('#625675',13,0,-138,a*.68,-26,a,0)
   line('#b7bade',3,0,-146,a*.68,-35,a+3*k,-5)
   beam(k*26,-13,k*41,-52,7)
   for(let j=0;j<10;j++)vine(a*.72+k*rnd()*27,-16+20*rnd(),10+35*rnd(),j%5===1)
  }
  beam(-87,3,87,3,14);beam(0,-125,0,-7,8)
  if(side){
   oval(black,0,-48,24);box(black,-24,-48,48,40)
   oval('#ffa849',0,-48,18);box(fade(-48,33,'#ffa849','#ffed95','#c76b1f'),-18,-48,36,33)
   for(let x of [-7,7])line('#47252d',3,x,-68,x,-12)
   for(let y of [-48,-31])line('#47252d',3,-18,y,18,y)
   line('#844c35',4,-28,-9,28,-9)
   glow('#ffac3b58',0,-43,56)
   c.restore();return
  }
  oval(black,0,-48,29);oval('#845342',0,-48,25);oval(black,0,-48,22)
  oval(fade(-68,40,'#e97731','#ffeca1','#f28826'),0,-48,18.5)
  for(let i=0;i<8;i++){let a=i*PI/4;line('#301926',2,0,-48,cos(a)*21,-48+sin(a)*21)}
  oval('#512738',0,-48,6);oval('#ffc461',0,-48,3)
  glow('#ffac3b58',0,-48,60)
  c.restore()
 }
 function arch(){
  c.beginPath();c.arc(0,-85,37,PI,0);c.lineTo(37,1);c.lineTo(-37,1);c.closePath()
 }
 function panel(){
  c.save();arch();c.clip();box('#2d1a24',-38,-125,76,126)
  for(let x=-36;x<36;x+=12)beam(x+5,-2,x+5,-125,9,'#402533','#98674c')
  for(let y of [-69,-19]){box(black,-37,y,38,5);oval('#78554e',-5,y+2,1.8)}
  oval(black,0,-88,15);oval('#ffa638',0,-88,12);line('#3a1c19',3,-12,-88,12,-88);line('#3a1c19',3,0,-100,0,-76)
  oval(black,24,-47,6);oval('#e8a44f',24,-47,4);c.restore()
 }
 function outsideArt(){
  siding(-228,-178,456,165)
  bricks(-229,-23,458,24,12,slate)
  box(fade(-187,160,'#070314','#110b1a21','#1a0f1808','#07061096'),-228,-187,456,181)
  for(const k of [-1,1]){
   c.save();c.scale(k,1)
   for(let x of [59,213]){
    beam(x,-2,x,-174,16);beam(x,-104,x+(x===59?1:-1)*55,-163,9)
   }
   beam(54,-18,223,-18,10)
   windowPane(102,-124,69,72)
   for(let x of [80,177]){
    siding(x,-125,19,71,6);beam(x,-122,x+16,-59,4)
   }
   for(let j=0;j<8;j++)oval(pick(slate),226,-9-j*18,9,9)
   c.restore()
  }
  shingles()
  c.save();c.translate(146,-264);c.rotate(.085)
  poly('#0f0d2077',-21,-25,27,-12,54,35,-13,24)
  bricks(-24,-117,51,115,10,slate);box('#0e0b1e9a',11,-117,16,115)
  for(let y of [-125,-109,-14]){box('#312e4a',-31,y,64,10);box('#9395b9',-31,y,64,2)}
  for(let j=0;j<6;j++)vine(-18+rnd()*39,-4,rnd()*13)
  c.restore()
  glow('#0a061cca',-127,-220,97,75)
  gable(-138,-183,.74,true)
  glow('#080513b0',-6,-188,133,106)
  for(let i=0;i<69;i++){
   let x=pick([-1,1])*(80+164*rnd())
   vine(x,-171-x*x*.00025+15*rnd(),8+48*rnd()*(.5+.5*cos(x*.085)),i%6===0)
  }
  for(let i=0;i<4;i++){
   let w=66-i*6,y=22-i*9;box('#161222',-w,y-8,w*2,11);box('#665160',-w,y-8,w*2,5);box('#ae8668',-w,y-3,w*2,1)
  }
  for(let x of [-43,43])beam(x,-4,x,-129,11)
  for(let i=0;i<11;i++){
   let a=PI*(i+.5)/11;c.save();c.translate(cos(a)*45,-85-sin(a)*45);c.rotate(-a)
   box(pick(slate),-8,-5.5,16,11);box('#b48159',-8,-5.5,2,10);c.restore()
  }
  arch();fill(fade(-125,128,'#31161a','#a93916','#ffac36','#ffdb82'))
  for(let x of [-65,65]){beam(x,-3,x,-155,12);beam(x,-99,x*.5,-144,8)}
  gable(0,-143,1.04)
  for(let i=0;i<3;i++)for(let j=0;j<7-i;j++){
   let x=102+j*14+i*7,y=-8-i*14
   oval('#130d1a',x,y,9);oval('#84523d',x,y,7);oval('#bf8466',x,y,5);oval('#532e2d',x,y,3)
  }
  for(let k of [-1,1])for(let j=0;j<90;j++){
   let x=k*(85+rnd()*164),y=-22*rnd()
   if(Math.abs(x)<196&&x>0)continue
   line(pick(['#17202c','#32505b','#425958','#293238']),2,x,y+15,x+rnd()*23-11,y-19*rnd())
  }
  pot(-92,-2,.79)
  line(black,4,62,-102,78,-121,93,-121);line('#ad7155',1,63,-105,79,-122,94,-122)
  line(black,2,88,-121,88,-98);box('#130d18',77,-100,22,31)
  box('#ffca60',80,-96,16,22);box('#fffab9',84,-91,8,16)
  poly(black,73,-97,88,-109,103,-97);glow('#ff9f334f',88,-86,55)
 }
 function outside(ctx,t,door=0){
  warmOutside()
  c=ctx;c.save()
  const alpha=c.globalAlpha
  c.direction='ltr';c.textAlign='left';c.textBaseline='alphabetic'
  glow('#050511ed',-36,-7,389,89);glow('#0b0711d8',0,0,321,45)
  glow('#ffab3933',0,12,135,83);glow('#fc932625',-123,8,95,39);glow('#fc932625',151,8,102,43)
  view()
  if(door>0){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=door*alpha
   poly(fade(0,100,'#ffa23d46','#ffa23d00'),-37,0,37,0,87,100,-80,100)
   for(let i=0;i<16;i++)text('#ffcb6d74',sin(17*i)*50,20+42*(i/16),7,'.,+:='[i%5])
   c.restore()
  }
  c.save();c.translate(-37,0);c.transform(1-.99*door,-.1*door,0,1,0,0);c.translate(37,0);leaf();c.restore()
  c.globalCompositeOperation='lighter'
  const b=sin(t*4.3)*.5+sin(t*6.9)*.3+sin(t*2.1)*.2
  for(let x of [-137,137])glow('#ff932553',x,-86,71+b*3,86)
  glow('#ffab4334',0,-192,54);glow('#ffab4335',-138,-222,40)
  glow('#ff9f3657',88,-84,43+b*9);glow('#ffbd4353',88,-85,14+b*2)
  glow('#ff902336',0,-89,37)
  if(door>0){c.globalAlpha=door*alpha;glow('#ffa6275d',0,-39,96);glow('#f8962e5c',0,18,107,55)}
  for(let i=0;i<28;i++){
   const age=(t*.2+i/28)%1
   c.globalAlpha=alpha*(1-age)*.82
   const x=155+sin(10*age)*10+age*age*76+sin(i*13)*(4+age*17),y=-391-age*122
   text('#8a7f9c',x,y,6+floor(age*4)*2,'.o~:%'[i%5]);if(i%4===0)glow('#66587147',x,y,10+age*22)
  }
  c.restore()
 }
 function firePlace(){
  c.save();c.translate(-300,-137)
  glow('#000012da',0,12,135,48)
  const brick=['#634041','#583239','#62423b','#3f2b35','#443037']
  bricks(-45,-256,90,148,12,brick)
  poly('#271723',-80,-107,-44,-164,44,-164,80,-107)
  c.save();path([-75,-106,-43,-160,43,-160,75,-106]);c.clip();bricks(-84,-164,171,58,12,brick);c.restore()
  bricks(-74,-110,148,115,14,brick)
  bricks(-89,3,178,23,12,slate)
  box('#573544',-88,-6,176,14);box('#94604f',-89,6,177,3)
  beam(-86,-110,86,-110,14)
  oval(black,0,-43,46,45);box(black,-46,-45,92,46)
  for(let j=0;j<13;j++){
   const a=-PI+.12+j*.24;c.save();c.translate(53*cos(a),-43+53*sin(a));c.rotate(a)
   box('#724a3c',-7,-5.6,15,11.2);box('#bc764e',-7,-5,2,11)
   c.restore()
  }
  for(let k of [-1,1]){
   box('#301a27',k*51-6,-44,14,45)
   for(let j=0;j<4;j++)box('#86513d',k*51-5,-42+j*11,12,9)
  }
  glow('#d34116af',0,-21,54,58)
  for(let i=0;i<33;i++)oval(pick(['#70241e','#df5523','#ffbe57']),rnd()*80-40,-rnd()*9,2+rnd()*3,1.6)
  line('#421d1e',8,-38,-15,31,-5);line('#4c221e',8,-32,-6,39,-20)
  for(let j=0;j<4;j++){
   const x=-69+j*10,h=9+rnd()*14
   box('#cd8960',x,-117-h,6,h);oval('#ffd46e',x+3,-120-h,1.4,3);glow('#ff832773',x,-120-h,15)
  }
  pot(59,-117,.57)
  glow('#fa41194f',0,-22,133,126)
  c.restore()
 }
 function books(x,y,w){
  for(let i=0;i<w;){
   const h=15+rnd()*18,d=4+rnd()*7
   const a=x+i,b=y-h
   box(pick(['#744457','#425c66','#49636a','#4a3777','#723437','#9e7049','#93694e']),a,b,d,h)
   box('#c2926599',a,b+3,d,2);box('#c9946699',a,y-5,d,1)
   box('#08061069',a+d-2,b,2,h);i+=d+1
  }
 }
 function shelf(x,y,w){
  box(black,x,y,w,161)
  for(let i=0;i<4;i++){
   let b=y+i*40+35
   if(i===1){books(x+5,b,w*.42);pot(x+w-30,b,.42)}
   else books(x+5,b,w-12)
   beam(x,b,x+w,b,6)
  }
  for(let a of [x,x+w])beam(a,y,a,y+162,8)
  beam(x-9,y,x+w+9,y,9)
 }
 function papers(x,y,n=4){
  for(let j=0;j<n;j++){
   c.save();c.translate(x+rnd()*13,y+rnd()*7);c.rotate(rnd()*1.1-.55)
   box('#100913',-12,-10,25,25);box(pick(['#846958','#946e51','#b28b6c']),-13,-12,25,24)
   for(let r=0;r<5;r++)box('#4b3731',-10,-8+r*3,8+rnd()*9,1.2)
   c.restore()
  }
 }
 function desk(){
  glow('#020718dd',121,-100,175,48)
  for(let a of [13,232])beam(a,-161,a,-98,16)
  siding(12,-150,223,21,11)
  for(let a of [34,210]){siding(a-12,-148,33,44,15);for(let j=0;j<3;j++)oval('#c7966f',a+3,-141+j*15,2)}
  poly('#70453e',11,-196,236,-196,256,-145,-8,-145)
  for(let j=0;j<38;j++){
   let x=rnd()*205+8,y=-148-rnd()*48
   line(pick(['#30162066','#dfa77866']),1,x,y,x+29*rnd(),y)
  }
  beam(-7,-145,256,-145,10)
  // Power cord, tower, twin drive bays.
  line('#101120',4,153,-205,167,-253,205,-249,246,-229,271,-269,271,-342)
  line('#627f8d',1.5,153,-206,167,-254,205,-250,246,-230,271,-270,271,-342)
  box('#292c3b',188,-248,44,74);poly('#697483',188,-248,197,-255,231,-255,236,-247)
  box('#80858d',192,-245,43,72)
  for(let y of [-237,-224]){box('#323749',196,y,35,10);box('#091021',198,y+3,31,3)}
  for(let y=-210;y<-179;y+=4)box('#233549',207,y,23,2)
  box('#b8fff4',196,-207,6,4)
  // The optical mouse trails a cable behind the monitor.
  c.beginPath();c.moveTo(190,-157);c.bezierCurveTo(233,-161,169,-162,178,-190)
  c.strokeStyle='#15151e';c.lineWidth=2.5;c.stroke()
  // CRT moulding and base.
  box('#294654',85,-179,78,10)
  box('#7c9b9d',80,-175,89,6)
  poly('#768b96',68,-245,83,-255,166,-255,181,-245)
  box('#213a47',68,-245,113,72)
  box(fade(-245,70,'#bcd4cd','#738596','#4c6473'),68,-245,113,68)
  box('#a5ccc9',69,-245,110,3);box('#152534',74,-240,101,58)
  box('#0b2631',77,-236,95,51)
  for(let y=-233;y<-185;y+=3)box('#264348',78,y,92,1)
  box('#b5fff2',158,-180,11,2)
  // Keyboard.
  poly('#1a2633',80,-165,163,-165,174,-148,71,-148)
  poly('#779591',80,-166,163,-166,171,-151,74,-151)
  for(let j=0;j<4;j++)for(let k=0;k<16;k++)box('#242934',81+k*5.2-j,-164+3.4*j,4,2.6)
  box('#a3c9bf',108,-154,30,2);oval('#94adab',188,-157,6,7)
  papers(23,-172,3);pot(37,-190,.62)
  oval('#241b29',49,-156,11,3);box('#4b2e43',42,-174,14,17)
  oval('#cb8983',49,-174,7,4);oval('#251621',49,-174,5,2)
  glow('#2098a640',125,-199,133,124)
 }
 function carpet(){
  c.save();c.translate(-46,49);c.scale(1,.58)
  const a='#733b50',b='#926454',d='#382334',edge='#af755c'
  for(let i=0;i<114;i++)for(let k of [1,-1])line(b,2,k*176,-121+i*2.1,k*(181+rnd()*8),-125+i*2.1)
  for(let i=0;i<5;i++){
   let w=177-i*6,h=122-i*6;box([a,b,d,a,'#4f2535'][i],-w,-h,w*2,h*2)
  }
  for(let j=-3;j<=3;j++)for(let k of [-1,1]){
   const x=j*42
   line(b,3,x-21,93*k,x,72*k,x+21,93*k);line('#24192f',6,x-14,95*k,x,85*k,x+14,95*k)
   poly(d,x+9,50*k,x,34*k,x-9,50*k,x,68*k)
  }
  for(let k of [-1,1])for(let j=0;j<10;j++){
   let y=-90+j*20;poly(b,159*k,y-9,168*k,y,159*k,y+9,151*k,y)
  }
  for(let i=0;i<6;i++){
   const w=107-i*15,h=88-i*13
   poly([edge,d,b,a,edge,d][i],0,-h,w,0,0,h,-w,0)
  }
  for(let i=0;i<60;i++)line('#160f1c66',2,-177,i*4-120,177,i*4-120)
  c.restore()
 }
 // Chalk on the timber. Draw after the glyph pass, once per room, so the
 // lettering stays readable on a small screen even without a loaded font.
 function wallClue(){
  c.translate(-24,-288);c.rotate(-.047)
  glow('#0b0718df',58,14,113,39)
  glow('#ffba5444',6,13,26,26)
  c.lineJoin=c.lineCap='round'
  const strokes=[
   [[1,29,2,12,2,0],[0,1,15,0],[1,14,14,13]],
   [[23,1,22,16,22,28,34,27]],
   [[49,1,44,2,40,9,40,20,43,27,49,28,54,24,56,13,55,6,52,2,48,1]],
   [[62,0,64,15,66,28,73,10,77,27,85,1]],
   [[105,1,93,2,91,27,104,26],[92,14,102,13]],
   [[111,28,112,0],[111,2,119,1,124,4,124,9,121,13,112,15,124,29]]
  ]
  strokes.forEach((letter,i)=>{
   for(const p of letter)line('#0e0813c4',6,...p)
   for(const p of letter){
    line(i?'#f2d5ff':'#ffda66',3.4,...p)
    line('#fffde9bf',1,...p.map(a=>a+rnd()*2-1))
   }
  })
  line('#ffe9ffce',1.2,-2,34,29,32,76,33,110,32)
  line('#ffdf82',2,-1,36,17,34)
  // A small pressed flower sketched beside the first letter.
  line('#c7eed7',1.6,-23,16,-19,24,-19,36,-22,40)
  line('#c7eed7',1.3,-19,33,-11,28,-9,22,-15,25,-19,33,-23,27,-30,26,-27,31,-19,33)
  c.save();c.translate(-23,6)
  for(let i=0;i<6;i++){
   c.rotate(PI/3)
   line('#ffc6e7',1.6,-1,-3,-4,-9,-3,-11-rnd()*2,1,-12-rnd()*2,4,-11,4,-8,1,-3)
   line('#f9aeddaa',1,0,-3,0,-7-rnd()*2)
  }
  oval('#ffcf73',0,0,3);c.restore()
  for(let i=0;i<240;i++)box('#27132a60',rnd()*157-32,rnd()*35,1+rnd(),.8)
 }
 function insideArt(){
  box('#0d0a16',-448,-402,896,634)
  siding(-423,-205,846,416,17,['#362634','#402b34','#402b31','#503338','#382535'])
  for(let i=0;i<25;i++)for(let a=-410+rnd()*182;a<410;a+=154+rnd()*72){
   let b=-204+i*17
   box(black,a,b,2,16);box('#b18058',a-4,b+5,2,2);box('#bc9066',a+5,b+10,2,2)
  }
  carpet()
  for(let i=0;i<2;i++)papers(-198+379*i,-65+rnd()*92,3)
  // The window's four blue panes make a displaced reflection on the floor.
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const a=-179+54*i+34*j,b=-135+j*55
   poly('#729dff27',a,b,a+46,b,a+77,b+48,a+30,b+48)
  }
  glow('#6c8fee21',-117,-103,102,170)
  glow('#170d1cce',202,-194,400,108)
  glow('#de361932',-287,-97,234,235);glow('#37a7bb30',123,-129,168,133)
  box(fade(-200,408,'#100a17a1','#0d091516','#0d07123a','#050612ac'),-423,-200,846,405)
  siding(-424,-390,848,190,16);beam(-420,-201,420,-201,12)
  for(const x of [-409,-214,-73,256,410])beam(x,-193,x,-391,19)
  for(let k of [-1,1]){
   beam(k*425,-394,k*425,204,24);beam(k*419,-307,k*341,-384,13)
   beam(k*422,206,k*62,206,19)
  }
  windowPane(-193,-347,96,95,true);glow('#809ffe32',-146,-310,103)
  for(let i=0;i<4;i++){
   let x=-181+i*20
   box('#243040',x,-260,8,10);box('#365566',x+3,-264,3,4)
  }
  pot(-193,-194,.66)
  // A cable loop and a constellation chart, above the terminal.
  for(let i=0;i<3;i++){
   c.beginPath();c.moveTo(-75,-371+i*5);c.bezierCurveTo(46,-247+i*28,148,-383+i*26,276,-313-i*5)
   c.strokeStyle='#0b0b16';c.lineWidth=3;c.stroke()
  }
  c.save();c.translate(132,-332);c.rotate(-.035);box('#1c1827',-56,-36,112,72);box('#47384b',-51,-31,102,60)
  for(let j=0;j<23;j++)text('#c09875',rnd()*88-46,rnd()*44-22,6,'+')
  line('#a78bd1',1.4,-39,5,-10,-5,3,15,21,2,27,-18)
  for(const [x,y] of [[-39,5],[-10,-5],[3,15],[21,2],[27,-18]]){
   oval('#ffe6b6',x,y,2);glow('#a780eb79',x,y,8)
  }
  c.restore()
  beam(-431,-384,431,-384,20)
  for(let i=0;i<12;i++)vine(-418+rnd()*828,-376,15+rnd()*57,i%4===0)
  firePlace()
  glow('#05020fdc',335,-173,137,70)
  shelf(288,-339,107);pot(331,-340,.65)
  for(let j=0;j<7;j++)vine(289+rnd()*111,-339,16+rnd()*41)
  desk()
  // Side bench and quilt.
  glow('#0b0611ea',-335,85,107,121)
  glow('#0b0611db',-373,124,115,57)
  beam(-412,7,-412,144,15);beam(-329,7,-329,144,15)
  siding(-413,-14,86,143);box('#534254',-406,-15,73,128)
  box('#8f7775',-401,-10,62,38);box('#331c33',-405,21,71,93)
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)box((i+j)%2?'#4b335b':'#302947',-405+j*14,23+i*14,14,14)
  beam(-419,112,-316,112,11)
  glow('#04050fd9',371,75,84,86)
  for(let x of [332,402])beam(x,15,x,94,15)
  siding(323,-103,94,170);beam(322,65,420,65,10)
  books(331,-90,72);pot(368,-36,.8);papers(356,22,6)
  for(let y of [-20,44]){box('#523042',332,y,22,13);box('#b78a61',334,y+2,17,8)}
  poly('#50548b',-54,194,54,194,63,211,-63,211)
  glow('#695bea54',0,199,80,71)
  for(let i=0;i<4;i++)line('#9482c8',1.2,-51,195+i*4,51,195+i*4)
 }
 function inside(ctx,t,on=false){
  warmInside()
  c=ctx;c.save();room()
  const alpha=c.globalAlpha
  c.direction='ltr';c.textAlign='left';c.textBaseline='alphabetic'
  clip(-191,-344,92,90)
  for(let i=0;i<22;i++){
   const b=(t*(48+i*6)+i*61)%99,a=(i*53-b*.12+14)%95
   line('#b3d8ff89',1,-191+a,-351+b,-192+a,-345+b)
  }
  c.restore()
  const f=sin(t*7)*.6+sin(t*4.27)*.4
  c.globalCompositeOperation='lighter'
  glow('#f3571133',-265,-70,154+f*17,105+f*13)
  glow('#ce451a5c',-300,-140,208+f*20,179+f*14)
  glow('#dd3d167d',-300,-162,75+f*10)
  for(let j=0;j<14;j++){
   const h=(.5+.5*sin(7*t-j))*21+36-2.9*Math.abs(j-7),x=-336+5.3*j
   for(let s=0;s<h;s+=5){
    text(s/h>.5?'#e64813':'#ffa32d',x+sin(j+t*5+s*.07)*2,-144-s,8,'/|:x'[(j+s+floor(t*10))%4])
   }
   const u=(j*.337+t*(.4+j*.031))%1
   c.globalAlpha=alpha*(1-u);text('#ffbd67',x+4*sin(j+u*11),-144-u*85,6,'*');c.globalAlpha=alpha
  }
  glow('#eb591380',-300,-153,52,33)
  glow('#db6e2190',-353,-272,24+f*4)
  glow('#89a0f822',-145,-299,64,83)
  glow('#33e5cd39',124,-203,163+sin(t*2)*9,132)
  glow('#43e2da45',124,-150,88,41)
  glow('#57d2d733',124,-122,105,66)
  glow('#8c90fc2a',0,193,121,66)
  for(let j=0;j<36;j++){
   const x=sin(j*13)*364+9*sin(j+t),y=((j*57+t*7)%451)-313
   c.globalAlpha=alpha*(.18+.16*cos(j+t));text('#dfbd7c',x,y,6,'.')
  }
  c.globalAlpha=alpha
  c.globalCompositeOperation='source-over'
  box(on?'#1d746d':'#0a393e',78,-235,93,49)
  for(let i=0;i<15;i++)box('#06212f80',78,-234+i*3.25,93,1.2)
  box('#b2ffff30',78,-235+(t*18)%45,93,3)
  glow('#00f4db31',125,-210,65,39)
  text('#acfff2',90,-201,23,on?'[OK]':'>')
  if(t%1<.69&&!on)box('#c2fff5',108,-203,11,3)
  glow('#6dfcca95',198,-205,6)
  glow('#00ffc23a',125,-210,78,56)
  c.restore()
 }
 function warmOutside(){if(!view){seed=3819;view=bake(-286,-408,572,452,outsideArt);leaf=bake(-40,-126,80,130,panel);c=null}}
 function warmInside(){if(!room){seed=6106;room=bake(-459,-417,918,656,insideArt,wallClue);c=null}}
 return {outside,inside,warmOutside,warmInside}
}

