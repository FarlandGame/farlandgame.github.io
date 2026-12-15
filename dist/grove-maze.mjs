// A buried observatory west of the lake. Floor cells, walls and the map use
// one layout so a path drawn on the map is always physically passable.
const plan=[
 '###################',
 '#...#...#.#.....#.#',
 '###.#.###.#.###.#.#',
 '#.............#.#.#',
 '#.#####.###.#.###.#',
 '#.#.....#...#.....#',
 '###.#.#######.###.#',
 '#...#...#.......#.#',
 '###.###########.###',
 '#.#.......#.......#',
 '#.###.#############',
 '#...#.............#',
 '###.#.#.###.#.#.###',
 '#.....#.#...#...#.#',
 '###################'
];
const {PI,sin,cos,min,max,abs,round,floor,ceil,hypot}=Math,tau=PI*2;
const tw=132,th=112,cols=plan[0].length,rows=plan.length;
const bound=(v,a=0,b=1)=>max(a,min(v,b)),free=(i,j)=>plan[j]?.[i]==='.';
export const west=[-1570,0],threshold=[tw,13*th],heart=[9*tw,7*th];
const messages={
 fa:['ورود به هزارتو','بازگشت به جنگل','برداشتن کلید طلایی','کلید طلایی رو پیدا کن','بستن نقشه','کلید طلایی','کلید رو تا دشت گل همراهت ببر','نقشهٔ هزارتو'],
 en:['Enter the maze','Return to the forest','Take the golden key','Find the golden key','Close map','Golden key','Carry the key to the meadow','Map of the maze'],
 ru:['Войти в лабиринт','Вернуться в лес','Взять золотой ключ','Найди золотой ключ','Закрыть карту','Золотой ключ','Отнеси ключ на цветущий луг','Карта лабиринта'],
 ja:['迷宮に入る','森に戻る','金の鍵を拾う','金の鍵を探そう','地図を閉じる','金の鍵','花畑まで鍵を持っていこう','迷宮の地図'],
 es:['Entrar en el laberinto','Volver al bosque','Recoger la llave de oro','Busca la llave de oro','Cerrar mapa','Llave de oro','Lleva la llave al prado de flores','Mapa del laberinto'],
 ko:['미궁에 들어가기','숲으로 돌아가기','황금 열쇠 줍기','황금 열쇠를 찾으세요','지도 닫기','황금 열쇠','열쇠를 꽃밭까지 가져가세요','미궁 지도'],
 zh:['进入迷宫','返回森林','拾取金钥匙','寻找金钥匙','关闭地图','金钥匙','把钥匙带到花海','迷宫地图']
};
export const mazeWords=lang=>messages[lang]||messages.en;
// Keep the closest turn in view rather than pointing into the void when
// the traveller reaches a corner, including on very wide or tall screens.
export function mazeCamera(p,X,Y){
 const edgeX=min(X*.37,cols*tw*.5),edgeY=min(Y*.34,rows*th*.5);
 const x=bound(p.x,edgeX-tw*.5,(cols-.5)*tw-edgeX);
 const y=bound(p.y-min(Y*.11,74),edgeY-th*.5,(rows-.5)*th-edgeY);
 return [bound(x,p.x-X*.16,p.x+X*.16),bound(y,p.y-Y*.21,p.y+Y*.13)]
}
const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function paint(w,h,draw){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 const c=a.getContext('2d',{willReadFrequently:true});
 draw(c);return a
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(c,x,y,u,v,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function poly(c,col,...points){
 c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function circle(c,x,y,r,k,col,w=0){
 c.beginPath();c.ellipse(x,y,r,k,0,0,tau);
 if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function glaze(c,y,h,...stops){
 const g=c.createLinearGradient(0,y,0,y+h);stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),a));return g
}
function flare(c,x,y,r,col,s=1){
 c.save();c.translate(x,y);c.scale(1,s);
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 rect(c,-r,-r,r*2,r*2,g);c.restore()
}
function star(c,x,y,r,col){
 poly(c,col,x,y-r*1.6,x+r*.14,y-r*.18,x+r,y,x+r*.14,y+r*.18,x,y+r*1.6,x-r*.14,y+r*.18,x-r,y,x-r*.14,y-r*.18)
}
function key(c,x,y,k,a){
 c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);c.lineJoin='round';
 const g=glaze(c,-50,100,'#d7882c','#fff7a1','#ce7727','#ffdd74','#d1762e','#fffca4');
 for(const [w,col] of [[6,'#532242'],[4,g]]){
  circle(c,0,-20,13,13,col,w);
  for(let j=0;j<3;j++){
   circle(c,cos(j*PI*.5)*13,-20-sin(j*PI*.5)*13,5,5,col,w*.68)
  }
  line(c,0,-7,0,39,col,w+1);line(c,0,22,12,22,col,w);line(c,0,32,12,32,col,w);
  line(c,12,20,12,26,col,w*.82);line(c,12,30,12,36,col,w*.82)
 }
 for(const h of [-6,-2,14,17])rect(c,-6,h,12,2,'#fffab8');
 line(c,-1,-1,-1,37,'#fffddd',1.2);star(c,0,-20,5,'#fffde1');c.restore()
}
function seal(c,x,y,r,t,col='#eccd80'){
 c.save();c.translate(x,y);c.scale(r/100,r/172);
 circle(c,0,0,90,90,col,1);circle(c,0,0,95,95,col,1.6);
 circle(c,0,0,68,68,col,1);c.rotate(t*.18);
 for(let i=0;i<48;i++){
  c.rotate(tau/48);
  if(i%6)line(c,0,85,0,90,col,1.5);
  else poly(c,col,0,64,5,79,0,98,-5,79)
 }
 c.restore()
}
// Etched stone and copper, painted in local tile coordinates once.
function stone(id,wall){
 const r=random(id*71+(wall?211:107));
 return paint(tw+4,th+(wall?63:3),c=>{
  c.translate(1,1);
  const colors=wall?['#666990','#424668','#353957','#25294a']:['#1d2334','#172031','#25243a','#18232e'];
  rect(c,0,0,tw+1,th+1,wall?'#0d1026':'#090b17');
  const sy=wall?th/4:th/3;
  for(let j=0;j<(wall?4:3);j++){
   const y=j*sy;let x=0;
   while(x<tw-2){
    let w=min(tw-x,(x===0&&j%2?26:49)+r()*29);
    if(tw-x-w<15)w=tw-x;
    const d=1+r()*2,u=y+sy-1,v=x+w-1;
    const b=colors[floor(r()*4)];
    poly(c,b,x+1,y+4,x+d+1,y+1,v-3,y+1,v,y+4,v-1,u-d,v-4,u,x+3,u,x+1,u-4);
    line(c,x+3,y+2,v-3,y+2,wall?'#909ebb84':'#727d8e55',1.4);
    line(c,x+1,y+4,x+2,u-1,'#7988b229',1.4);
    line(c,x+4,u-1,v-4,u-2,'#03051182',2.4);
    if(r()<.4){
     const q=x+w*r();
     line(c,q,y+1,q-6,y+7,'#080d2077',1.3);line(c,q-6,y+7,q-3,y+11,'#0f1225a3');
     line(c,q-3,y+11,q-11,y+14,'#0f14256e');
    }
    x+=w
   }
  }
  c.font='bold 8px monospace';
  for(let i=0;i<320;i++){
   const x=r()*tw,y=r()*th;
   rect(c,x,y,1+r()*4,1+r()*2,r()>.5?'#08091556':'#bac8d117');
   if(!(i%4)){c.fillStyle=wall?'#c2dbff40':'#c4caf52e';c.fillText('10:/$+.'[i%7],x,y)}
  }
  if(!wall){
   for(let i=0;i<8;i++){
    const x=r()*tw,y=r()*th;
    poly(c,i%3?'#405241':'#786140',x-5,y,x,y-3,x+3,y-3,x+1,y)
   }
   return
  }
  const y=th;
  rect(c,0,y,tw+1,53,glaze(c,y,53,'#161931','#28243d','#0e0f26','#0b101d'));
  rect(c,1,y+4,tw-2,2,'#79809e');rect(c,1,y+6,tw-2,2,'#46405c');
  rect(c,0,y+41,tw,5,'#18192c');rect(c,0,y+44,tw,1,'#47445b');
  for(let i=0;i<8;i++){
   const l=i*16;rect(c,l,y+9,2,31,'#070a1c');rect(c,l+2,y+9,1,30,'#5253738d');
   c.fillStyle='#83739688';c.fillText('01010111'[i],l+8,y+25)
  }
  const px=tw/2;
  for(const w of [2,11]){
   line(c,px-w,y+1,px-w,y+36,'#968573',1.4);
   line(c,px+w,y+1,px+w,y+36,'#968573',1.4)
  }
  poly(c,'#806855',px,y+12,px+10,y+24,px,y+36,px-10,y+24);
  poly(c,'#28223e',px,y+15,px+7,y+24,px,y+33,px-7,y+24);
  star(c,px,y+24,4,'#c0ddff');
  // Tufts, thin vines and luminous fungi on the weathered stone.
  for(let j=0;j<7;j++){
   const x=6+r()*(tw-13),v=r()>.6?y-4:r()*y;
   for(let i=0;i<26;i++){
    const a=bound(x+16*(r()-.5),1,tw-1),b=v+r()*8;
    line(c,a,b,a-5+r()*10,b-3-r()*10,['#102937','#264951','#26625c','#478375'][i%4],1+r()*2);
    if(i%9===0)rect(c,a,b-6,2,1.8,'#94e8ac')
   }
   if(v>y-5){
    const len=13+35*r();
    for(let i=0;i<len;i+=2){
     const l=x+3*sin(i*.27);rect(c,l,y+i,2,3,'#143844');
     if(i%4===0)line(c,l,y+i,l+((i%8)?5:-4),y+i+3,i%12?'#225b5e':'#459171',2.7)
    }
   }
  }
 })
}
// The maze floats over a clockwork well. Only paint the parts of the rim
// that can be seen beyond the playable floor.
function precipice(c,view,t){
 const w=(cols-.5)*tw,h=(rows-.5)*th;
 if(view.left> -tw/2&&view.right<w&&view.top> -th&&view.bottom<h)return;
 for(let i=0;i<4;i++){
  const x=i%2?w:-tw/2,y=i>1?h:-th;
  if(abs(x-(view.right+view.left)*.5)>580+(view.right-view.left)*.5||
     abs(y-(view.top+view.bottom)*.5)>640+(view.bottom-view.top)*.5)continue;
  flare(c,x,y,637,'#353663d1',.89);
  seal(c,x,y,364,t*.14,'#68959857');seal(c,x,y,505,-t*.23,'#b48b5146')
 }
 if(view.bottom>h-52){
  const x0=max(0,round(view.left/tw)-1),x1=min(cols-1,round(view.right/tw)+1);
  for(let i=x0;i<=x1;i++){
   const x=i*tw,d=146+114*sin(i*1.402)**2;
   poly(c,glaze(c,h,d,'#221e3e','#101432','#08091a23'),x-65,h-10,x+65,h-10,x+65,h+56,x+25,h+d*.65,x,h+d,x-41,h+d*.39,x-64,h+36);
   for(const u of [-42,0,42]){
    const len=d*(u?.54:1.04);
    line(c,x+u,h+2,x+u*.48,h+len,'#87758d62',1.7);
    const y=h+len+19;
    star(c,x+u*.48,y,u?6:10,'#9eeff17c');
    flare(c,x+u*.48,y,25,'#54e4ff4e')
   }
  }
 }
}
function lamp(){
 return paint(98,154,c=>{
  c.translate(49,127);circle(c,0,1,32,10,'#030613bc');
  rect(c,-16,-62,32,60,'#0b1022');rect(c,-14,-62,7,60,'#373652');
  rect(c,-6,-62,3,60,'#6a6b82');
  for(const y of [-2,-12,-52,-60,-66]){
   rect(c,-20,y,40,5,'#221d36');rect(c,-20,y,40,1.6,'#8d7462')
  }
  poly(c,'#6cdedb',-12,-66,-17,-90,-4,-105,0,-116,9,-100,17,-90,12,-66);
  poly(c,'#f2ffff',-3,-66,-8,-87,3,-104,9,-88,6,-66);
  for(let i=-1;i<=1;i++)line(c,i*10,-64,i*17,-88,'#23274b',3);
  line(c,-16,-91,16,-91,'#343a55',3);
  flare(c,0,-83,46,'#7ffcedac');star(c,0,-87,10,'#c1ffff')
 })
}
// Compass Rose. Traversal never consults a solver. Taps are limited to
// clear runs and a single corner in sight. Dragging uses normal collision.
export function makeMaze(){
 const floors=[],blocks=[],lit=lamp(),seen=new Set(),trail=[];
 const isTorch=(i,j)=>free(i,j+1)&&((i*13+j*5)%8===2||i===1&&j===12||i===9&&j===6);
 function pass(x,y){
  for(const a of [-19,19])for(const b of [-13,13]){
   if(!free(round((x+a)/tw),round((y+b)/th)))return false
  }
  return true
 }
 function clear(x,y,u,v){
  const n=ceil(hypot(u-x,v-y)/8);
  for(let j=0;j<=n;j++)if(!pass(x+(u-x)*j/n,y+(v-y)*j/n))return false;
  return true
 }
 function walk(x,y,u,v){
  const i=round(u/tw),j=round(v/th);
  if(!pass(u,v)&&free(i,j)){u=i*tw;v=j*th}
  if(!pass(u,v))return [];
  for(const [a,b] of [[u,v],[u,y],[x,v]]){
   if(clear(x,y,a,b)&&clear(a,b,u,v))return a===u&&b===v?[[u,v]]:[[a,b],[u,v]]
  }
  return []
 }
 function remember(p){
  const i=round(p.x/tw),j=round(p.y/th);
  seen.add(i+cols*j);
  const prev=trail[trail.length-1];
  if(!prev||hypot(prev.x-p.x,prev.y-p.y)>26){
   trail.push({x:p.x,y:p.y,a:p.angle});if(trail.length>180)trail.shift()
  }
 }
 function draw(c,t,view,p,actor,picked){
  const x0=max(0,round(view.left/tw)-1),x1=min(cols-1,round(view.right/tw)+1);
  const y0=max(0,round(view.top/th)-1),y1=min(rows-1,round(view.bottom/th)+2);
  rect(c,view.left,view.top,view.right-view.left,view.bottom-view.top,'#080919');
  precipice(c,view,t);
  const debris=80;
  for(let n=0;n<debris;n++){
   const x=view.left+((n*13.3146+.21)%1)*(view.right-view.left),y=view.top+((n*5.17432+.11)%1)*(view.bottom-view.top);
   star(c,x,y,1.3+.5*sin(n+t),'#74629f')
  }
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
   const x=i*tw-tw/2,y=j*th-th/2,k=(i*7+j*5+floor(i*j*.71))%6;
   if(!free(i,j)){rect(c,x,y,tw+1,th+1,'#0f1226');continue}
   c.drawImage(floors[k]??=stone(k,false),x-1,y-1);
   if(!free(i,j-1))rect(c,x,y,tw,42,glaze(c,y,42,'#050412e8','#03061300'));
   if(!free(i-1,j))rect(c,x,y,9,th,'#07091987');
   if(!free(i+1,j))rect(c,x+tw-8,y,8,th,'#0a0b1a8f');
   if(seen.has(i+j*cols))rect(c,x+2,y+2,tw-4,th-4,'#9955f913')
  }
  const [hx,hy]=heart;
  for(let i=0;i<trail.length;i++){
   const m=trail[i];
   if(m.x<view.left-6||m.x>view.right+6||m.y<view.top-7||m.y>view.bottom+7)continue;
   c.save();c.translate(m.x,m.y);c.rotate(-m.a);c.globalAlpha=.25+i/trail.length*.56;
   rect(c,i%2?6:-10,-6,5,8,'#ce89ff');rect(c,i%2?6:-10,-10,5,3,'#9366ed');c.restore()
  }
  const [ex,ey]=threshold;
  if(x0<=1&&y1>=13){
   seal(c,ex,ey,58,t,'#96e2dfbb');
   flare(c,ex,ey,100,'#6ddaff54',.58);
   for(let k=0;k<3;k++){
    const y=ey+11*k+5;
    line(c,ex-11,y,ex,y+5,'#8fe6eb',2);line(c,ex,y+5,ex+11,y,'#8fe6eb',2)
   }
  }
  const inChamber=x0<=9&&x1>=9&&y0<=7&&y1>=7;
  if(inChamber){
   flare(c,hx,hy,113,'#df6e2777',.54);seal(c,hx,hy,63,t,'#e5ab697d')
  }
  flare(c,p.x,p.y-8,269,'#8154fe4d',.81);
  const torches=[];
  for(let j=y0;j<=y1;j++){
   const y=j*th-th/2;
   for(let i=x0;i<=x1;i++){
    if(free(i,j))continue;
    const k=(i*3+j*5+floor(i*j*.37))%11,x=i*tw-tw/2;
    const block=blocks[k]??=stone(k,true);
    c.drawImage(block,0,0,tw+4,th+1,x-1,y-31,tw+4,th+1);
    c.drawImage(block,0,th+1,tw+4,53,x-1,y+th-30,tw+4,32);
    if(free(i-1,j))line(c,x+1,y-29,x+1,y+th-31,'#acadc5c5',1.7);
    if(free(i+1,j))rect(c,x+tw-4,y-30,4,th,'#090d204e');
    if(free(i,j-1))line(c,x+2,y-29,x+tw-2,y-29,'#af9975',2);
    if((j===0||j===rows-1)&&i%2===0){
     seal(c,x+tw/2,y+th/2-31,45,t*.27,'#d5ba8c99')
    }
    if(i===1&&j===rows-1){
     const mx=x+tw/2,my=y+th/2-32;
     for(let r=0;r<5;r++){
      const rad=43-r*7;
      circle(c,mx,my,rad,rad*.8,'#080c1c');
      circle(c,mx,my,rad,rad*.8,r%2?'#617085':'#999069',1.2)
     }
     flare(c,mx,my,72,'#5ce8f591');
     poly(c,'#a3fff8',mx,my-21,mx+10,my,mx,my+21,mx-10,my);
     poly(c,'#16567d',mx,my-11,mx+5,my,mx,my+11,mx-5,my)
    }
    if(isTorch(i,j)){
     c.drawImage(lit,x+tw/2-49,y+th-196);
     torches.push([x+tw/2,y+th-151])
    }
   }
  }
  actor();
  for(const [x,y] of torches){
   flare(c,x,y,129+8*sin(t*3+x),'#58dce454');
   for(let j=0;j<6;j++){
    const u=(t*.44+j*.33)%1;
    circle(c,x+sin(t*2+y+j)*21,y-u*70,1.8*(1-u),2.4*(1-u),'#bdfff9')
   }
  }
  if(!inChamber)return;
  const k=bound(picked),x=hx+(p.x-hx)*k,y=hy-62+5*sin(t*2)-(72+hy-p.y)*k;
  if(k>0){
   const l=.5+.5*sin(PI*k);
   c.save();c.globalAlpha=k;
   rect(c,view.left,view.top,view.right-view.left,view.bottom-view.top,'#05041b8a');
   flare(c,p.x,p.y,220,'#ffa43f5d',.52);seal(c,p.x,p.y,80+84*k,.8*t,'#eeaf62a8');
   c.translate(x,y);c.rotate(k*2);
   for(let n=0;n<16;n++){
    const len=l*(136+138*(.5+.5*sin(3.76*n+t*2)));
    c.rotate(tau/16);
    poly(c,glaze(c,-len,len,'#ffa95300','#ffc4404d'),-27,-len,27,-len,0,0)
   }
   c.restore()
  }
  flare(c,x,y,149,'#ff991e95');flare(c,x,y,76,'#ffd66371');
  key(c,x,y,1.1+k,-.72+.14*sin(t*1.9)+k*6.3);
  for(let i=0;i<28;i++){
   const a=i*2.4+t*.52,u=(i*.639+.32*t)%1,r=39+19*sin(i)+15*u;
   star(c,x+cos(a)*r*(1+2*k),y+sin(a)*r*.61-u*28,1.3+(1+sin(t*4+i))*1.8,'#ffe795')
  }
 }
 function map(c,w,h,p){
  const top=w<=795?120:78,bottom=h<=500?60:98;
  const d=max(1,min((w-34)/cols,max(h*.39,h-top-bottom)/rows)),x=(w-cols*d)/2,y=(h+top-bottom-rows*d)/2;
  c.save();rect(c,0,0,w,h,'#040414eb');c.translate(x,y);c.scale(d,d);
  rect(c,-.26,-.26,cols+.52,rows+.52,'#b8926777');
  rect(c,-.2,-.2,cols+.4,rows+.4,'#15172b');
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(free(i,j)){
   rect(c,i,j,1.02,1.02,seen.has(j*cols+i)?'#6a4a8d':'#3a525e');
   if(seen.has(j*cols+i))circle(c,i+.5,j+.5,.07,.07,'#dcbeff')
  }
  flare(c,9.5,7.5,1.2,'#f8ac3fcc');key(c,9.5,7.5,.016,.72);
  poly(c,'#86e9e4',1.1,13.33,1.5,13.73,1.9,13.33);
  for(const [u,v] of [[0,0],[0,rows],[cols,0],[cols,rows]]){
   star(c,u,v,.39,'#ffe9ad');star(c,u,v,.21,'#745434')
  }
  const px=p.x/tw+.5,py=p.y/th+.5;
  circle(c,px,py,.3,.3,'#e2bdff');circle(c,px,py,.18,.18,'#9136ff');
  c.restore()
 }
 return {pass,walk,draw,map,remember}
}
