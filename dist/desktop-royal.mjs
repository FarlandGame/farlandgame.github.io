// The crowned desktop's cartridges have no inventory or persistent state.
// Both run on the Windows scene's clock so minimizing or opening F pauses play.
const words={
 fa:['طنین تاج','پرش ژله‌ای','ترتیب نورها را با لمس یا کلیدهای ۱ تا ۴ تکرار کن','از روی ۱۲ بلور بپر','لمس یا Enter برای شروع','لمس یا Enter برای تکرار','گوش کن و ببین','نوبت توست','مرحله','لمس یا Space برای پرش','پیروز شدی!','دوباره امتحان کن'],
 en:['Crown Echo','Slime Hop','Repeat the lights by tapping or pressing 1–4','Jump over 12 crystal clusters','Tap or Enter to start','Tap or Enter to retry','Watch and listen','Your turn','Round','Tap or Space to jump','You win!','Try again'],
 ru:['Эхо короны','Прыжок','Повторяй огни касанием или клавишами 1–4','Перепрыгни 12 групп кристаллов','Коснись или нажми Enter','Ещё раз • касание или Enter','Смотри и слушай','Твой ход','Раунд','Прыжок • касание или пробел','Победа!','Попробуй ещё'],
 es:['Eco real','Salto gel','Repite las luces con un toque o las teclas 1–4','Salta sobre 12 grupos de cristales','Toca o pulsa Enter para jugar','Toca o pulsa Enter para repetir','Mira y escucha','Tu turno','Ronda','Toca o pulsa Espacio para saltar','¡Ganaste!','Inténtalo de nuevo'],
 ja:['王冠の響き','スライム跳び','光った順にタップ、または 1～4 キー','結晶を12組飛び越えよう','タップか Enter でスタート','タップか Enter で再挑戦','光と音を覚えよう','きみの番','ラウンド','タップかスペースでジャンプ','クリア！','もう一度'],
 ko:['왕관의 울림','슬라임 점프','불빛 순서대로 터치하거나 1~4 키를 누르세요','수정 12개를 뛰어넘으세요','터치 또는 Enter로 시작','터치 또는 Enter로 다시 시작','보고 기억하세요','내 차례','라운드','터치 또는 스페이스로 점프','성공!','다시 도전하세요'],
 zh:['王冠回声','史莱姆跳跃','按亮起的顺序轻触或按数字键 1–4','跳过 12 组水晶','轻触或按 Enter 开始','轻触或按 Enter 重试','看光听音','轮到你了','回合','轻触或按空格跳跃','胜利！','再试一次']
};
export function royalNames(lang){
 const [echo,hop]=words[lang]||words.en;
 return {echo,hop};
}
const gems=['#46f6f1','#ff85b4','#ffc95a','#c7a2ff'];
export function royalIcon(app){
 if(app!=='echo'&&app!=='hop')return '';
 const shape=app==='echo'?`
 <path d="M4 13 20 24 32 6 44 24 60 13 53 51 11 51Z" fill="#ffb629" stroke="#632600" stroke-width="3"/>
 <path d="M4 13 20 24 32 6 44 24 60 13 48 36 32 18 16 36Z" fill="#fff9b4"/>
 <path d="M11 45H53V53H11Z" fill="#ffe17b" stroke="#773108" stroke-width="2.5"/>
 <path d="M32 20 41 32 32 44 23 32Z" fill="#b82b76" stroke="#fff4b9" stroke-width="2"/>
 <path d="M32 22 32 32 25 32Z" fill="#ffa4de"/>
 <path d="M12 48H51" stroke="white" stroke-width="2"/>
 <g stroke="#784018" stroke-width="2" fill="#fff9af"><circle cx="5" cy="13" r="4"/><circle cx="32" cy="6" r="4"/><circle cx="59" cy="13" r="4"/></g>
 `:`
 <path d="M4 42Q8 9 32 10T60 42Q63 56 32 56T4 42Z" fill="#00b498" stroke="#0c244e" stroke-width="3"/>
 <path d="M7 38Q13 11 32 12T57 38Q51 46 32 43T7 38Z" fill="#55f7ab"/>
 <path d="M16 24Q22 13 36 16" stroke="#efffc4" stroke-linecap="round" stroke-width="5" fill="none"/>
 <path d="M21 31V36M43 31V36M28 37Q32 43 36 37" stroke="#0c244e" stroke-linecap="round" stroke-width="4" fill="none"/>
 <path d="M49 10 54 8 55 2 57 8 63 10 57 12 55 18 54 12Z" fill="#fff7a4"/>
 `;
 return '<svg viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round"><ellipse cx="32" cy="56" rx="29" ry="5" fill="#04214466"/>'+shape+'</svg>';
}

export function makeRoyalGame(canvas,app,lang,play,reduced){
 const echo=app==='echo',w=words[lang]||words.en,name=w[echo?0:1],hint=w[echo?2:3];
 const {min,max,sin,cos,PI,random,floor}=Math;
 const W=600,H=400,ground=318,heroX=116,goal=echo?5:12;
 const scope=new AbortController(),opts={signal:scope.signal};
 canvas.width=W*2;canvas.height=H*2;canvas.lang=lang;
 canvas.style.imageRendering='auto';
 canvas.setAttribute('role','application');
 const status=document.createElement('span');status.className='sr';status.lang=lang;status.setAttribute('role','status');
 canvas.after(status);
 const c=canvas.getContext('2d',{alpha:false});c.scale(2,2);
 const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;
 const sky=bg.getContext('2d');sky.scale(2,2);
 const stars=[],bits=[],tune=[];
 let mode='title',age=0,time=0,nextDraw=0,score=0,dirty=true;
 let sequence=[],index=0,lit=-1,blink=0,focus=-1,delay=0;
 let altitude=0,velocity=0,queued=0,landed=0,distance=0,rocks=[];
 const padX=i=>102+132*i;
 const label=text=>{
  const msg=name+' • '+text;
  canvas.setAttribute('aria-label',msg);
  status.textContent=msg;
 };
 function change(to){
  mode=to;age=0;dirty=true;
  const message=to==='title'?hint+' • '+w[4]:to==='watch'?w[6]:to==='repeat'?w[7]+' • '+hint:
    to==='jump'?w[9]:(to==='won'?w[10]:w[11])+' • '+score+'/'+goal+' • '+w[5];
  label(message);
 }
 function gradient(ctx,y,h,...colors){
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function fill(ctx,x,y,width,height,color){ctx.fillStyle=color;ctx.fillRect(x,y,width,height)}
 function panel(x,y,width,height,r,color,outline){
  c.beginPath();c.roundRect(x,y,width,height,r);c.fillStyle=color;c.fill();
  if(outline){c.strokeStyle=outline;c.lineWidth=1.6;c.stroke()}
 }
 function poly(ctx,color,...points){
  ctx.fillStyle=color;ctx.beginPath();
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
  ctx.closePath();ctx.fill();
 }
 function ellipse(ctx,x,y,rx,ry,color){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI*2);ctx.fillStyle=color;ctx.fill();
 }
 function glow(ctx,x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  fill(ctx,x-r,y-r,2*r,2*r,g);
 }
 function star(x,y,r,color){
  poly(c,color,x-r,y,x-1,y-1,x,y-r*1.35,x+1,y-1,x+r,y,x+1,y+1,x,y+r*1.35,x-1,y+1);
 }
 function text(s,x,y,size,color='#fff9e6',maxWidth=554){
  c.font='bold '+size+'px Vazirmatn,"Segoe UI",sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.direction=lang==='fa'?'rtl':'ltr';
  c.fillStyle='#100b28';c.fillText(s,x,y+2,maxWidth);c.fillStyle=color;c.fillText(s,x,y,maxWidth);
 }
 // Cache the sky and mountains once. No per-frame image decoding or CSS filters.
 fill(sky,0,0,W,H,echo?gradient(sky,0,H,'#0e0828','#523479','#1e1049','#0d0a23'):
   gradient(sky,0,335,'#171036','#473e98','#fe8f9c','#ffcd8b'));
 const moonX=echo?300:454,moonY=echo?169:132;
 glow(sky,moonX,moonY,180,echo?'#ae85ff80':'#ffb17a9d');
 ellipse(sky,moonX,moonY,51,51,echo?'#f7d5ff':'#ffefb0');
 if(echo){
  ellipse(sky,319,151,46,46,'#653e8d');
  for(const rad of [78,146,153,222,226,268]){
   sky.beginPath();sky.arc(300,196,rad,0,PI*2);sky.strokeStyle='#ffcb7755';sky.stroke();
  }
 }
 for(let i=0;i<95;i++){
  const x=(i*371+24)%W,y=(i*271+sin(i*13)*81+104)%(echo?360:185);
  if((x-moonX)**2+(y-moonY)**2>2950)stars.push([x,y,.9+i%3*.45,i%7]);
 }
 for(let k=0;k<2;k++){
  const col=(echo?['#261645','#140e33']:['#684082','#372560'])[k];
  for(let i=0;i<11;i++){
   const x=i*68-50,y=(echo?260:200)+48*k+41*sin(i*8+k*14);
   poly(sky,col,x-114,H,x-114,y+116,x-34,y+33,x-22,y+29,x,y,x+44,y+30,x+92,y+89,x+92,H);
  }
 }
 if(!echo){
  for(let i=0;i<35;i++){
   const x=i*18,y=238+28*cos(i*.43)+14*sin(i*4);
   fill(sky,x-2,y+5,4,125,'#211943');
   for(let j=0;j<4;j++){
    const a=6+j*5;
    poly(sky,'#211943',x,y+j*13,x+a,y+30+j*13,x-a,y+30+j*13);
   }
  }
  fill(sky,0,290,W,110,gradient(sky,290,44,'#14153300','#141332'));
 }
 function background(){
  c.drawImage(bg,0,0,W,H);
  for(const [x,y,r,p] of stars){
   c.globalAlpha=reduced?.7:.56+.39*sin(time*1.7+p);
   if(p===1)star(x,y,r*2.7,'#fffae5');else fill(c,x,y,r,r,'#fff0ce');
  }
  c.globalAlpha=1;
 }
 function jingle(...notes){
  tune.length=0;notes.forEach((f,i)=>tune.push([time+.107*i,f]));
 }
 function burst(x,y,color,n=12){
  if(reduced)return;
  for(let i=0;i<n;i++)bits.push({x,y,vx:random()*160-80,vy:-40-random()*130,color:i%3?color:'#fff4ab',age:0});
 }
 function finish(win){
  change(win?'won':'lost');focus=-1;
  if(win){
   jingle(523,659,784,1047,1318);
   for(let i=0;i<6;i++)burst(44+i*102,115,gems[i%4],10);
  }else jingle(294,196,147);
 }
 // Each round replays the sequence and adds one note. Pitch, position,
 // shape and number identify a pad independently of its color.
 function startRound(){
  const last=sequence.at(-1),pick=floor(random()*4);
  sequence.push(last===pick?(pick+1+floor(random()*3))%4:pick);
  lit=focus=-1;blink=index=0;delay=.57;change('watch');
 }
 function light(i){
  lit=i;blink=.37;dirty=true;play([392,493.88,587.33,783.99][i],.29);
 }
 function echoStep(dt){
  blink=max(0,blink-dt);
  if(mode==='watch'){
   delay-=dt;if(delay>0)return;
   if(index===sequence.length){
    index=0;lit=-1;change('repeat');return;
   }
   const i=sequence[index++];
   light(i);delay=.69-score*.031;
   status.textContent=w[6]+' • '+(i+1);
  }else if(mode==='round'&&age>=.84)startRound();
 }
 function answer(i){
  if(mode!=='repeat')return;
  light(i);
  if(sequence[index]!==i){finish(false);return}
  burst(padX(i),156,gems[i],8);
  if(++index===sequence.length){
   score++;
   if(score===goal)finish(true);
   else{change('round');jingle(659,880)}
  }
 }
 function crown(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  poly(c,'#7e4126',-46,-21,-19,-6,0,-34,19,-6,46,-21,35,22,-35,22);
  poly(c,gradient(c,-28,43,'#fff4a8','#ffcb50','#d2732b'),-46,-25,-19,-10,0,-38,19,-10,46,-25,35,18,-35,18);
  poly(c,'#b9682e',-31,9,-33,-8,-19,0,0,-26,19,0,33,-8,31,9);
  panel(-37,10,74,10,4,'#ffc953','#fff4ba');
  poly(c,'#ff9983',0,-17,10,-3,0,11,-10,-3);
  poly(c,'#dc356e',0,-15,8,-3,0,8,-8,-3);
  poly(c,'#ffdae0',0,-14,0,-3,-7,-3);
  for(const i of [-1,0,1])ellipse(c,i*46,i?-25:-38,4,4,'#fff9ae');
  c.restore();
 }
 function drawEcho(){
  const title=mode==='title'||mode==='lost'||mode==='won';
  if(title){
   glow(c,300,196,125,'#ffd0757a');crown(300,198+(reduced?0:sin(time*2)*4),1.85);
   for(const j of [-1,1])for(let i=0;i<3;i++)star(300+j*(125+28*i),201-(i%2)*30,8-i*1.6,'#ffe7a7');
   return;
  }
  text(w[8]+'  '+(mode==='round'?score:score+1)+' / 5',300,38,23,'#ffe7ae');
  for(let i=0;i<sequence.length;i++){
   const x=300+(i-(sequence.length-1)*.5)*34;
   const color=i<index?gems[sequence[i]]:'#211433';
   panel(x-10,74,20,10,5,color,'#fff5b480');
  }
  for(let i=0;i<4;i++){
   const x=padX(i),color=gems[i],illum=lit===i&&blink>0;
   const y=206+(illum&&!reduced?3:0);
   if(illum)glow(c,x,y,140,color+'94');
   panel(x-59,y-85,118,184,22,'#150d31',focus===i?'#fff':color+'91');
   panel(x-53,y-79,106,166,18,gradient(c,y-79,166,color+(illum?'ff':'5c'),color+'13','#241842'),color);
   for(const j of [-1,1])star(x+39*j,y-61,4,'#fff7bf');
   const r=illum?39:31,points=[],sides=i+3;
   for(let j=0;j<sides;j++){
    const angle=j*PI*2/sides-PI/2;points.push(x+cos(angle)*r,y-17+sin(angle)*r);
   }
   poly(c,color,...points);
   for(let j=0;j<points.length;j+=2){
    poly(c,illum?'#fffcee':j%4?'#0c09393a':'#ffffff65',x,y-17,points[j],points[j+1],points[(j+2)%points.length],points[(j+3)%points.length]);
   }
   if(illum)star(x,y-17,25,color);
   text(String(i+1),x,y+51,31,illum?'#fff':color);
  }
  text(mode==='round'?'✓':w[mode==='repeat'?7:6],300,353,29,mode==='watch'?'#ffde9e':'#87ffe4');
 }
 // One-tap runner with a short input buffer before landing. Obstacles are
 // spaced farther apart than a full jump, including at the fastest speed.
 function jump(){
  if(altitude>0||velocity>0){queued=.12;return}
  velocity=650;queued=0;landed=0;play(554,.12);burst(heroX,ground,'#5bfbbc',5);
 }
 function hopStep(dt){
  const speed=268+score*11;
  distance+=dt*speed;
  queued=max(0,queued-dt);landed=max(0,landed-dt);
  if(altitude>0||velocity>0){
   altitude+=velocity*dt-920*dt*dt;velocity-=1840*dt;
   if(altitude<=0){
    velocity=altitude=0;landed=.12;
    if(queued>0)jump();
   }
  }
  for(const rock of rocks){
   const dx=rock.x-distance-heroX;
   if(!rock.clear&&Math.abs(dx)<rock.r+12&&altitude<rock.h-7){finish(false);return}
   if(!rock.clear&&dx<-(rock.r+12)){
    rock.clear=true;score++;burst(heroX,ground-altitude-45,'#ffdb5b',7);
    play(score%2?784:988,.105);
    if(score===goal){finish(true);return}
   }
  }
 }
 function slime(x,y,size){
  const bob=reduced?0:sin(time*8)*.04;
  const stretch=reduced?1:1+min(.19,altitude/120)-landed*1.34+bob;
  c.save();c.translate(x,y);c.scale(size/stretch,size*stretch);
  ellipse(c,0,-2,31,5,'#00d6a559');
  c.beginPath();c.moveTo(-29,-8);c.bezierCurveTo(-27,-58,27,-58,29,-8);
  c.bezierCurveTo(29,3,-29,3,-29,-8);c.fillStyle=gradient(c,-42,42,'#ceffb4','#57fbb2','#019f9c');c.fill();
  c.strokeStyle='#1c5453';c.lineWidth=2;c.stroke();
  ellipse(c,-11,-32,7,3,'#ffffffc0');ellipse(c,-20,-26,2,2,'#fff');
  for(const j of [-1,1]){
   ellipse(c,j*11+3,-21,2.7,time%3<.12?1:5,'#062b43');
   ellipse(c,j*17+2,-14,4,2,'#ffb3a5');
  }
  c.beginPath();c.arc(3,-16,4,0,PI);c.strokeStyle='#0c3544';c.stroke();
  crown(0,-44,.35);c.restore();
 }
 function crystal(x,r,h){
  const y=ground;
  glow(c,x,y-h*.51,h,'#ff538e58');
  for(const j of [-1,1,0]){
   const u=x+j*r*.53,top=y-h*(j?.61:1),tip=u+j*r*.29,rw=r*.51;
   poly(c,'#ff487e',u-rw,y,u-rw,top+12,tip,top,u+rw,top+12,u+rw,y);
   poly(c,'#ffd6c9',u-rw,top+12,tip,top,u,top+15);
   poly(c,'#ff8daa',u-rw,y,u-rw,top+12,u,top+15);
   poly(c,'#a72f81',u,y,u+rw,top+12,u+rw,y);
  }
 }
 function drawHop(){
  const playing=mode==='jump',d=playing?distance:0;
  if(!reduced)for(let i=0;i<9;i++){
   const x=628-((i*179+d*.29)%670),y=254+sin(i*17)*41;
   star(x,y+3*cos(time*2+i),2.7,'#ffce87');
  }
  fill(c,0,ground,W,H-ground,'#111131');fill(c,0,ground,W,6,'#50dfbe');fill(c,0,ground+6,W,8,'#177c84');
  for(let j=-1;j<16;j++){
   const x=j*44-d%44;
   fill(c,x,ground+7,2,9,'#12253a');fill(c,x+3,ground+2,9,2,'#bdffd5');
   poly(c,'#177c84',x,ground+14,x+12,ground+21,x+18,ground+14);
  }
  if(!playing){slime(300,252,1.97);crystal(108,20,42);crystal(490,26,70);return}
  for(const rock of rocks){
   const x=rock.x-distance;
   if(x>-60&&x<660)crystal(x,rock.r,rock.h);
  }
  ellipse(c,heroX,ground+1,31-altitude*.09,4,'#0d042696');
  slime(heroX,ground-altitude,1);
  panel(17,17,165,44,21,'#120d32d9','#ad93d4');
  text(score+' / '+goal,97,41,23,'#ffe790');
  for(let j=0;j<goal;j++){
   const x=213+j*31;poly(c,j<score?'#82ffca':'#746599',x,26,x+8,39,x,52,x-8,39);
  }
  text(w[9],300,370,23,'#c8fffa');
 }
 function draw(){
  background();if(echo)drawEcho();else drawHop();
  const intro=mode==='title';
  if(intro||mode==='lost'||mode==='won'){
   panel(58,28,484,91,22,'#110e2de6','#e4bc836e');
   text(intro?name:w[mode==='won'?10:11],300,75,43,mode==='lost'?'#ff95ac':'#ffdb88',450);
   panel(11,264,578,61,17,'#171232e8');
   text(intro?hint:name+'   '+score+' / '+goal,300,296,23);
   panel(86,335,428,49,22,'#221b40','#ffe3aa');
   text(w[intro?4:5],300,361,23,'#ffe3aa',386);
  }
  for(const p of bits){c.globalAlpha=max(0,1-p.age/.64);star(p.x,p.y,5,p.color)}
  c.globalAlpha=1;
 }
 function start(){
  if(mode!=='title'&&age<.4)return;
  score=0;bits.length=tune.length=0;
  if(echo){
   sequence=[floor(random()*4)];
   sequence.push((sequence[0]+1+floor(random()*3))%4);
   startRound();
  }else{
   distance=altitude=velocity=landed=queued=0;rocks=[];
   let x=600;
   for(let i=0;i<goal;i++){
    rocks.push({x,h:38+floor(random()*24),r:19+floor(random()*10),clear:false});
    x+=348+i*12+random()*108;
   }
   change('jump');
  }
  play(392,.1);
 }
 function input(i){
  if(mode==='title'||mode==='won'||mode==='lost')start();
  else if(mode==='jump')jump();
  else if(i>=0)answer(i);
 }
 canvas.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
  const digit=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);
  if(digit&&echo&&mode==='repeat'){if(!e.repeat)answer(+digit[1]-1)}
  else if(echo&&mode==='repeat'&&['ArrowLeft','ArrowRight'].includes(e.code)){
   focus=focus<0?(e.code==='ArrowRight'?0:3):(focus+(e.code==='ArrowRight'?1:3))%4;dirty=true;
  }
  else if(['Enter','Space','NumpadEnter'].includes(e.code)||(!echo&&['KeyW','ArrowUp'].includes(e.code))){
   if(!e.repeat)input(focus);
  }else return;
  e.preventDefault();
 },opts);
 canvas.addEventListener('pointerdown',e=>{
  if(e.button>0||!e.isPrimary)return;
  e.preventDefault();canvas.focus({preventScroll:true});
  const box=canvas.getBoundingClientRect();
  const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
  const i=floor((x-36)/132);focus=-1;
  input(y>=110&&y<=314&&i>=0&&i<4?i:-1);
 },opts);
 change('title');canvas.focus({preventScroll:true});draw();
 return {
  step(dt){
   if(scope.signal.aborted)return;
   dt=min(.08,max(0,dt));time+=dt;age+=dt;
   if(echo)echoStep(dt);
   else if(mode==='jump')hopStep(dt);
   while(tune.length&&time>=tune[0][0])play(tune.shift()[1],.16);
   for(let i=bits.length-1;i>=0;i--){
    const p=bits[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;
    if(p.age>.64)bits.splice(i,1);
   }
   nextDraw-=dt;
   if(!dirty&&mode!=='jump'&&nextDraw>0)return;
   nextDraw=reduced?.08:.033;dirty=false;draw();
  },
  destroy(){scope.abort();status.remove()}
 };
}
