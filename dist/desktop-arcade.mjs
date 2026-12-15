// A tiny cartridge for the computer in the cabin. All art is local to the game.
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',
 2:'1e01010e10101f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',
 6:'0f10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01011e',
 '/':'01010204081010','_':'0000000000001f','!':'04040404040004',':':'00040400040400'
};
for(const k in glyphs)glyphs[k]=glyphs[k].match(/../g).map(n=>parseInt(n,16));
const palette={
 '#':'#0e0b22',n:'#24213c',b:'#47476c',c:'#78ceee',r:'#d8214b',p:'#ff674b',
 s:'#bd614e',f:'#ffa777',h:'#ffda9f',w:'#fffdf2',v:'#c6c3e9',k:'#09091b'
};
const head=[
 '.....####....###....',
 '..###cbbb####nb#....',
 '..#cbbnnnnnnnn####..',
 '.#cbnnnnnnbbbnnnb#..',
 '.#bnnnnbbnnnnnnn##..',
 '..#nnnnnnnnn####nn#.',
 '.#cnnn####sshhhhbn#.',
 '.#bnn#sshhhhhhhhfn#.',
 '.#nn#ffhhhhhhhhhf##.',
 '.#n###############..',
 '.##kkvwkkk#kkvwkkk#.',
 '#f#kvckkk#f#kvckkk#.',
 '#s#kkkkkk#h#kkkkkk#.',
 '.#f######fhf######..',
 '..#sfhhhhhhhhhhhf#..',
 '..#ssffhhswwwwhff#..',
 '...#ssffffhhhhfs#...',
 '....##sssssssss#....',
 '......#########.....'
];
const suit=[
 '.##########.',
 '#cbvwrrwvbk#',
 '#nbnwprwnbk#',
 '#nbnvrrvnbk#',
 '#nbnnrrnnpk#',
 '#bnknrrnkkk#',
 '#nnknnrnkkk#',
 '#nnnnnbkkkk#',
 '#nnnnkkkkkk#',
 '############'
];
const glove=['.###.','ccbn#','cbnn#','bnnk#','bnnk#','#nvk#','#www#','#wwv#','.###.'];
const shoe=['####','bbn#','bnn#','bnk#','bnk#','#vv##','#www#','#####'];
const skull=['..######..','.########.','##########','##########','#..####..#','#...##...#','###.##.###','.###..###.','..######..','..#.##.#..'];
const heart=['.##..##.','########','########','########','.######.','..####..','...##...'];

export function makeGame(canvas,play=()=>{}){
 const W=480,H=320,end=30,goal=10,ground=278,ink='#150e34';
 canvas.width=W;canvas.height=H;
 canvas.tabIndex=0;canvas.style.touchAction='none';
 canvas.setAttribute('aria-label','Cube Rush. Tap or press Enter to play. Collect ten cubes and dodge skulls. Use arrows, A and D, or drag to move.');
 const ctx=canvas.getContext('2d',{alpha:false}),listeners=new AbortController(),opts={signal:listeners.signal};
 const {sin,floor,round,abs,min,max,random}=Math;
 const clamp=(v,lo,hi)=>min(hi,max(lo,v)),pad=v=>String(v).padStart(2,'0');
 const keys=new Set(),items=[],bits=[],music=[];
 let mode='title',time=0,clock=0,score=0,lives=3,wave=0,next=0,prevX=240,player=240;
 let target=null,walking=0,invincible=0,collected=0,stepTime=0,pointer=null,ended=0;
 let c=ctx;
 function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),w,h)}
 function sprite(rows,x,y,s,solid){
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;){
   const k=rows[j][i],a=i++;
   while(rows[j][i]===k)i++;
   if(palette[k])fill(x+a*s,y+j*s,(i-a)*s,s,solid||palette[k]);
  }
 }
 function label(str,x,y,s,color,italic=0){
  const left=x-(str.length*6-1)*s/2;
  for(let i=0;i<str.length;i++){
   const rows=glyphs[str[i]];if(!rows)continue;
   for(let j=0;j<7;j++)for(let b=0;b<5;b++){
    if(!(rows[j]&(16>>b)))continue;
    const a=b;
    while(rows[j]&(8>>b))b++;
    fill(left+(i*6+a)*s+italic*(3-j),y+j*s,s*(b-a+1),s,color);
   }
  }
 }
 function grad(y,h,...stops){
  const g=c.createLinearGradient(0,y,0,y+h);
  stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
  return g;
 }
 const title=document.createElement('canvas');title.width=W;title.height=108;
 let headline='';
 function banner(str,y){
  if(str===headline)return;
  headline=str;c=title.getContext('2d');c.clearRect(0,0,W,title.height);
  label('FARLAND_GAME',240,16,2,'#ffe88d');
  for(let i of [-1,1]){
   fill(220+i*114,22,40,2,'#fec481');sparkle(240+i*145,23,4,'#fff8c0');
  }
  const colors=mode==='lost'?['#fffed4','#ffcc84','#ff8b66','#ff4267']:['#ffffff','#c4fcff','#62dcff','#23aae3'];
  for(let i=7;i>=-3;i-=2){
   label(str,237,y+i,7,ink,2);label(str,243,y+i,7,ink,2);
  }
  label(str,240,y+4,7,'#7642ca',2);
  label(str,240,y,7,grad(y,49,...colors),2);
  c=ctx;
 }
 function sparkle(x,y,r,color){
  fill(x-1,y-r,2,r*2,color);fill(x-r,y-1,r*2,2,color);fill(x-2,y-2,4,4,color);
 }
 // Paint the city once. The sun, windows and roof are snapped to a 2px grid.
 const bg=document.createElement('canvas');bg.width=W;bg.height=H;
 c=bg.getContext('2d');
 fill(0,0,W,H,grad(0,256,'#160e45','#41258d','#a545a9','#ff8a80','#ffc579'));
 let seed=37;
 const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 const stars=Array.from({length:63},()=>[floor(rand()*240)*2,36+floor(rand()*60)*2,rand()*6.3]);
 const sun=grad(76,144,'#fff2a1','#ffb86b','#ff5186','#ff3586');
 for(let y=-78;y<78;y+=2){
  if(y>-36&&(y+44)%12<2+(y+36)/19)continue;
  const r=floor(Math.sqrt(78*78-y*y)/2)*2;
  fill(240-r,167+y,r*2,2,sun);
 }
 for(let i=0;i<22;i++){
  const x=floor(rand()*240)*2,y=106+floor(rand()*39)*2;
  fill(x,y,10+floor(rand()*46)*2,2,'#ffc9a457');
  if(i%3===0)fill(x-20,y+4,40,2,'#ffa3bc4a');
 }
 for(let j=0;j<3;j++){
  const face=['#64378d','#392665','#201745'][j],side=['#764198','#4e2977','#34235d'][j];
  for(let x=-12;x<W;){
   const w=(8+floor(rand()*10))*2;
   const y=170+j*24-2*floor((rand()*.68+.32)*abs(240-x)*.17)-2*floor(rand()*10);
   fill(x,y,w,270-y,face);fill(x,y,w,2,'#c75fac');fill(x+w-6,y+2,6,270-y,side);
   if(rand()>.46){
    fill(x+4,y-8,8,8,face);fill(x+8,y-22,2,20,face);fill(x+8,y-24,2,2,'#ff986b');
   }
   for(let k=x+4;k<x+w-8;k+=6)for(let h=y+6;h<263;h+=8)
    if(rand()>.52)fill(k,h,2,4,rand()>.7?'#ffb16b':'#a56bc3');
   x+=w+2;
  }
 }
 for(let x=0;x<W;x+=42){fill(x,236,4,24,'#251638');fill(x,236,2,22,'#d877ae')}
 fill(0,236,W,4,ink);fill(0,236,W,2,'#a453a5');fill(0,248,W,2,ink);
 fill(0,258,W,20,'#332465');fill(0,258,W,2,'#8056ae');fill(0,266,W,2,'#57398e');
 for(let i=-10;i<=10;i++)fill(240+i*26,260,2,16,'#251750');
 fill(0,ground,W,42,'#110f30');fill(0,ground,W,2,'#65e6f9');fill(0,ground+2,W,2,'#504ea5');
 c=ctx;
 function hero(x,y,s){
  const bounce=walking?round(abs(sin(walking))*2):round(sin(time*4)*.65);
  const start=y-(35+bounce)*s;
  fill(x-12*s,y-2*s,24*s,2*s,'#0d092d8a');
  for(let j of [-1,1]){
   const raise=walking?max(0,round(sin(walking)*3*j)):0;
   c.save();c.translate(round(x),round(y-(8+raise)*s));c.scale(j,1);
   fill(s,-2*s,4*s,3*s,'#292842');sprite(shoe,s+raise,0,s);c.restore();
   const hand=round(sin(time*4)*j*.65)+(collected>0?3:raise);
   c.save();c.translate(round(x),round(start+(19-hand)*s));c.scale(-j,1);
   sprite(glove,-10*s,0,s);c.restore();
  }
  sprite(suit,x-6*s,start+17*s,s);
  sprite(head,x-10*s,start,s);
  const shine=floor(time*12)%45;
  if(shine<5)for(let i of [0,9])fill(x+(-6+shine+i)*s,start+11*s,s,s,'#ffffff');
 }
 const cubes=[
  ['#c6ffff','#2eeaf9','#007be8'],['#fffbb1','#ffbb40','#ed531b'],
  ['#fff4ff','#ed9efc','#a539df'],['#e3ffe4','#61fbbc','#008ba7']
 ];
 function token(x,y,k,s=2){
  const bad=k===-1;
  ctx.save();ctx.translate(round(x),round(y));ctx.scale(s,s);
  if(bad){
   sprite(skull,-5,-4,1,'#49092e');sprite(skull,-5,-5,1,'#ff2149');
   fill(-3,-4,5,1,'#ffa488');fill(-4,-3,2,1,'#ff867e');
   fill(-4,-1,2,2,ink);fill(2,-1,2,2,ink);
  }else{
   const [hi,mid,low]=cubes[k];
   for(let i=0;i<6;i++){
    fill(-6+i,-4-i/2,1,9+i,ink);fill(5-i,-4-i/2,1,9+i,ink);
    fill(-6+i,-4+floor(i/2),1,7,mid);fill(5-i,-4+floor(i/2),1,7,low);
    fill(-6+i,-4-floor(i/2),1,1+2*floor(i/2),hi);
    fill(5-i,-4-floor(i/2),1,1+2*floor(i/2),hi);
   }
   fill(-5,-2,1,4,hi);fill(-1,-1,1,6,hi);
   if(s>2)sparkle(-5,-4,2,'#fff');
  }
  ctx.restore();
 }
 function draw(){
  ctx.drawImage(bg,0,0);
  for(const [x,y,d] of stars){
   ctx.globalAlpha=.55+.42*sin(time*2+d);
   if(d<.42)sparkle(x,y,4,'#fff6f4');else fill(x,y,2,2,'#fff6f4');
  }
  ctx.globalAlpha=1;
  if(mode==='play'){
   fill(0,0,W,38,'#110f30');fill(0,36,W,2,'#694ca0');
   token(28,18,0);label(pad(score)+'/'+goal,82,11,2,collected>0?'#ffcf76':'#f0feff');
   const left=Math.ceil(end-clock);
   label('00:'+pad(left),240,11,2,left<6?'#ff617e':'#92f1ff');
   for(let i=0;i<3;i++){
    const x=384+i*28;sprite(heart,x,12,2,i<lives?'#ff3762':'#403068');
    if(i<lives)fill(x+2,14,4,2,'#ffd4d9');
   }
   ctx.globalAlpha=invincible ? .58+.25*sin(time*15) : 1;
   hero(player,ground,2);ctx.globalAlpha=1;
   for(const it of items){
    if(it.y>ground)continue;
    const tail=it.k<0?'#ff284c':cubes[it.k][1];
    for(let j=1;j<4;j++){
     ctx.globalAlpha=.28/j;
     fill(it.x-10+3*j,it.y-11*j,20-6*j,9,tail);
    }
    ctx.globalAlpha=1;token(it.x,it.y,it.k);
   }
   label('ARROWS / A D  OR  DRAG TO MOVE',240,296,2,'#bdeafe');
  }else{
   const intro=mode==='title';
   banner(intro?'CUBE RUSH':mode==='won'?'YOU WIN!':lives?'TIME UP!':'GAME OVER',46);
   ctx.drawImage(title,0,0);
   if(!intro){
    fill(140,116,200,24,ink);
    label(pad(score)+'/'+goal+' CUBES',240,121,2,'#ffe795');
   }
   hero(240,254,3);
   for(let i of [-1,1]){
    const x=240+i*109,y=166+round(sin(time*2.6+i)*5);
    token(x,y,i===1?1:0,3);
    sparkle(x+23,y-14,3+round(sin(time*5)), '#fff');
    sparkle(x-19,y+15,3,'#ffe281');
   }
   fill(0,252,W,68,'#110f30');fill(0,252,W,2,'#74eafc');
   label('CATCH 10',119,265,2,'#ecf4ff');token(51,272,0);
   label('DODGE SKULLS',348,265,2,'#ecf4ff');token(255,272,-1);
   const tip=intro?'ENTER OR TAP TO PLAY':'ENTER OR TAP TO RETRY';
   label(tip,240,294,2,'#ffe18d');
   const arrow=94+round(sin(time*6)*3);
   for(let i=0;i<4;i++)fill(arrow+i*3,294+i*2,3,14-i*4,'#ff9f54');
  }
  for(const p of bits)fill(p.x,p.y,p.s,p.s,p.color);
 }
 function burst(x,y,k,n){
  const colors=k<0?['#ff5077','#ffbe48','#f61f59']:cubes[k];
  for(let i=0;i<n;i++)bits.push({x,y,dx:random()*180-90,dy:-random()*160-20,
   s:2+floor(random()*4),age:0,color:colors[i%3]});
 }
 function jingle(notes){
  music.length=0;notes.forEach((n,i)=>music.push([time+i*.105,n]));
 }
 function start(){
  if(mode==='play'||(mode!=='title'&&time-ended<.4))return;
  canvas.setAttribute('aria-label','Cube Rush. Catch ten cubes within thirty seconds and dodge red skulls. Use arrows, A and D, or drag to move.');
  mode='play';clock=score=wave=next=invincible=collected=walking=0;
  items.length=bits.length=0;player=prevX=240;target=null;lives=3;
  jingle([392,523,784]);
 }
 function finish(won){
  canvas.setAttribute('aria-label',(won?'You win!':lives?'Time up.':'Game over.')+' '+score+' cubes. Tap or press Enter to play again.');
  mode=won?'won':'lost';ended=time;walking=0;keys.clear();pointer=null;
  jingle(won?[523,659,784,1047,1319]:[294,247,196,147]);
  if(won)for(let i=0;i<10;i++)burst(36+i*46,146,i%4,15);
 }
 function spawn(){
  // Keep each drop within running distance from the previous pickup.
  let x=240;
  if(wave){
   const jump=round(56+random()*106);
   const dir=prevX+jump>450?-1:prevX-jump<30?1:random()<.5?-1:1;
   x=prevX+dir*jump;
  }
  const vy=116+min(68,wave*4);
  items.push({x,y:49,k:wave%4,vy});
  if(wave>0){
   let h=240;
   if(wave!==1||abs(x-h)<65)h=x+(x<240?1:-1)*(80+random()*118);
   items.push({x:h,y:49,k:-1,vy});
  }
  prevX=x;wave++;next+=max(.77,1.23-wave*.026);
 }
 function update(dt){
  clock+=dt;next-=dt;
  if(next<=0)spawn();
  collected=max(0,collected-dt);invincible=max(0,invincible-dt);
  const dir=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const move=target===null?dir*335*dt:clamp(target-player,-395*dt,395*dt);
  player=clamp(player+move,22,W-22);
  walking=abs(move)>.01?walking+dt*19:0;
  for(let i=items.length-1;i>=0;i--){
   const it=items[i];it.y+=dt*it.vy;
   if(it.y>ground+10){items.splice(i,1);continue}
   const bad=it.k<0;
   if(it.y<ground-77||it.y>ground-4||abs(it.x-player)>(bad?23:30)||bad&&invincible)continue;
   items.splice(i,1);burst(it.x,it.y,it.k,14);
   if(bad){
    invincible=1.15;lives--;jingle([166,116]);
    if(lives===0){finish(false);return}
   }else{
    collected=.2;score++;play([523,587,659,784,880][(score-1)%5],.08);
    if(score===goal){finish(true);return}
   }
  }
  if(clock>=end)finish(false);
 }
 function step(dt){
  if(listeners.signal.aborted)return;
  dt=clamp(dt,0,.1);time+=dt;
  if(mode==='play')update(dt);
  for(let i=bits.length-1;i>=0;i--){
   const p=bits[i];p.age+=dt;p.x+=dt*p.dx;p.y+=dt*p.dy;p.dy+=dt*400;
   if(p.age>.72)bits.splice(i,1);
  }
  while(music.length&&time>=music[0][0])play(music.shift()[1],.085);
  // Retro frame cadence for the attract screen, full-rate input during play.
  stepTime-=dt;if(stepTime>0&&mode!=='play'&&!bits.length)return;
  draw();stepTime=.04;
 }
 function aim(e){
  const box=canvas.getBoundingClientRect();
  if(box.width>0)target=clamp((e.clientX-box.left)*W/box.width,22,W-22);
 }
 function reset(){pointer=null;keys.clear();target=null}
 canvas.addEventListener('pointerdown',e=>{
  if(e.button>0||pointer!==null)return;
  e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  pointer=e.pointerId;
  if(mode==='play')aim(e);else start();
 },opts);
 canvas.addEventListener('pointermove',e=>{
  if(mode==='play'&&(pointer===e.pointerId||e.pointerType==='mouse'&&document.activeElement===canvas))aim(e);
 },opts);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
  if(pointer===e.pointerId)pointer=null;
 },opts);
 window.addEventListener('keydown',e=>{
  if(document.activeElement!==canvas||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='Enter'||e.code==='Space'){
   e.preventDefault();if(!e.repeat)start();
  }else if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
   e.preventDefault();target=null;keys.add(e.code);
  }
 },opts);
 window.addEventListener('keyup',e=>keys.delete(e.code),opts);
 window.addEventListener('blur',reset,opts);canvas.addEventListener('blur',reset,opts);
 canvas.focus({preventScroll:true});draw();
 return {step,destroy(){reset();listeners.abort()}};
}
