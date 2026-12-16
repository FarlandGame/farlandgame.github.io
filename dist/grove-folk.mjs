// The same three people can meet the traveller anywhere in the second forest.
const voices={
 fa:[
  ['مهر، فانوس‌بان','برق تاجت رو از دور دیدم. یه لحظه فکر کردم صبح شده.',
   ['صبح اینجا چه شکلیه؟','آخرین بار که آفتاب زد، همهٔ فانوس‌ها با هم خاموش شدن. از اون روز دارم یکی‌یکی روشنشون می‌کنم.'],
   ['این فانوس مال کیه؟','مال آخرین نفری که هنوز توی راهه. اگه برسه، می‌تونم برم خونه.']],
  ['رود، نگهبان برکه','هر بار که بارون میاد، یه ماه دیگه ته برکه پیدا می‌شه.',
   ['حالا چند تا شدن؟','هفت تا. امشب فکر کردم شدن هشت تا. بعد تو سرت رو چرخوندی و نور تاجت از روی آب رفت.'],
   ['به چی گوش می‌دی؟','صداها اینجا دیر می‌رسن. همین الان صدای قدم‌هات رو شنیدم. مال دفعهٔ پیش که از اینجا رد شدی.']],
  ['نوا، زنگ‌ساز','این زنگ رو زیر آوار پیدا کردم. گوش کن… هنوز داره یه نفر رو به اسم صدا می‌زنه.',
   ['اسم کی رو؟','تا حالا از هر کی پرسیدم، اسم خودش رو گفته. تو چی شنیدی؟'],
   ['اونجا قبلاً چی بود؟','یه مدرسه. زنگ آخر رو که می‌زدم، از دویدن بچه‌ها پل می‌لرزید.']]
 ],
 en:[
  ['Mehr, the lamplighter','I saw your crown glint in the distance. For a moment I thought it was dawn.',
   ['What’s dawn like here?','Last sunrise, all the lanterns went out at once. I’ve been lighting them one by one ever since.'],
   ['Who’s that lantern for?','The last traveller still out on the road. Once they get here, I can go home.']],
  ['Rud, the pond keeper','Each time it rains, another moon appears at the bottom of the pond.',
   ['How many now?','Seven. Tonight I counted eight. Then you turned your head and the light of your crown left the water.'],
   ['What are you listening to?','Sounds get here late. I just heard your footsteps from the last time you passed this way.']],
  ['Nava, the bell maker','I found this bell in the ruins. Listen… it’s still calling someone by name.',
   ['Whose name?','Everyone I’ve asked has heard their own. What did you hear?'],
   ['What used to stand there?','A school. When I rang the last bell, the bridge would shake under all those running feet.']]
 ],
 ru:[
  ['Мехр, фонарщик','Издали я заметил блеск твоей короны. На миг мне показалось, что светает.',
   ['Какие здесь рассветы?','С последним восходом все фонари разом погасли. С тех пор я зажигаю их один за другим.'],
   ['Чей это фонарь?','Того, кто остался в пути последним. Как только он дойдёт, я смогу вернуться домой.']],
  ['Руд, хранитель пруда','После каждого дождя на дне пруда появляется ещё одна луна.',
   ['Сколько их теперь?','Семь. Сегодня я насчитал восемь. Но стоило тебе повернуть голову, как отблеск короны исчез с воды.'],
   ['К чему ты прислушиваешься?','Звуки сюда приходят с опозданием. Только что я услышал твои шаги. С прошлого твоего визита.']],
  ['Нава, литейщица колоколов','Я нашла этот колокол под обломками. Слышишь? Он до сих пор зовёт кого-то по имени.',
   ['По какому имени?','Все, кого я спрашивала, слышали своё имя. А ты?'],
   ['Что здесь было раньше?','Школа. Когда я звонила после последнего урока, дети бежали так, что мост дрожал.']]
 ],
 es:[
  ['Mehr, el farolero','Vi brillar tu corona a lo lejos. Por un momento creí que amanecía.',
   ['¿Cómo amanece aquí?','La última vez que salió el sol, todos los faroles se apagaron de golpe. Desde entonces los enciendo uno a uno.'],
   ['¿Para quién es ese farol?','Para la última persona que sigue en camino. Cuando llegue, podré volver a casa.']],
  ['Rud, el guardián del estanque','Cada vez que llueve aparece otra luna en el fondo del estanque.',
   ['¿Cuántas hay ya?','Siete. Esta noche conté ocho. Entonces giraste la cabeza y el reflejo de tu corona se esfumó.'],
   ['¿Qué escuchas?','Aquí los sonidos llegan tarde. Acabo de oír tus pasos de la última vez que pasaste por aquí.']],
  ['Nava, la campanera','Encontré esta campana entre los escombros. Escucha… sigue llamando a alguien por su nombre.',
   ['¿Qué nombre dice?','Cada persona a la que le pregunto oye su propio nombre. ¿Tú qué oyes?'],
   ['¿Qué había allí antes?','Una escuela. Al tocar la campana de salida, el puente temblaba con la carrera de los niños.']]
 ],
 ja:[
  ['灯守のメフル','遠くで君の冠がきらりと光ったんだ。一瞬、夜が明けたのかと思ったよ。',
   ['ここの夜明けはどんな感じ？','最後に朝日が昇ったとき、灯りが一斉に消えた。それからずっと、一つずつつけ直してるんだ。'],
   ['その灯りは誰のため？','まだ帰ってこない最後の旅人のためさ。その人が着いたら、私も家に帰れる。']],
  ['池守のルード','雨が降るたびに、池の底に月が一つ増えるんだ。',
   ['今はいくつ？','七つ。今夜は八つ数えたけど、君が横を向いたら冠の光が水面から消えてね。'],
   ['何を聴いてるの？','ここでは音が遅れて届く。たった今、君の足音が聞こえたよ。前にここを通ったときのね。']],
  ['鐘職人のナヴァ','この鐘は瓦礫の下で見つけたの。耳を澄まして。まだ誰かの名前を呼んでる。',
   ['誰の名前？','誰に聞いても、自分の名前だって言うの。あなたにはどう聞こえた？'],
   ['前は何があったの？','学校よ。最後の授業が終わって鐘を鳴らすと、子どもたちが駆けていって、橋が揺れたものよ。']]
 ],
 ko:[
  ['등불지기 메흐르','멀리서 네 왕관이 반짝였어. 잠깐이나마 동이 트는 줄 알았지.',
   ['여기 새벽은 어때?','마지막으로 해가 떴을 때 등불이 한꺼번에 꺼졌어. 그날부터 하나씩 다시 불을 붙이고 있지.'],
   ['그 등불은 누구 거야?','아직 길 위에 있는 마지막 나그네 거야. 그 사람이 도착하면 나도 집에 갈 수 있어.']],
  ['연못지기 루드','비가 올 때마다 연못 바닥에 달이 하나씩 늘어.',
   ['이젠 몇 개야?','일곱 개. 오늘 밤엔 여덟 개로 보였어. 네가 고개를 돌리자 물에 비친 왕관 빛이 사라지더라.'],
   ['뭘 듣고 있어?','여기선 소리가 늦게 도착해. 방금 네 발소리를 들었어. 지난번에 여길 지나갈 때 낸 소리 말이야.']],
  ['종을 만드는 나바','이 종을 잔해 속에서 찾았어. 들어 봐… 아직도 누군가의 이름을 부르고 있어.',
   ['누구 이름인데?','누구한테 물어봐도 자기 이름이 들린대. 넌 뭐가 들려?'],
   ['거기엔 원래 뭐가 있었어?','학교가 있었어. 마지막 수업을 마치고 종을 치면 아이들이 우르르 뛰어나와 다리가 흔들리곤 했지.']]
 ],
 zh:[
  ['点灯人梅赫尔','远远看见你的王冠闪了一下。那一瞬间，我还以为天亮了。',
   ['这里的黎明是什么样的？','上次太阳升起时，所有的灯一下子全灭了。从那天起，我就一直在一盏盏地把灯重新点亮。'],
   ['这盏灯是给谁的？','给最后一个还在路上的旅人。等那个人到了，我就能回家了。']],
  ['守池人鲁德','每下一场雨，池底就会多出一轮月亮。',
   ['现在有几轮了？','七轮。今晚我数到了八轮，可你一转头，水面上那道王冠的光就消失了。'],
   ['你在听什么？','这里的声音总是来得很迟。我刚听见你的脚步声，是你上次经过这里时留下的。']],
  ['铸钟师娜瓦','这口钟是我从废墟里捡回来的。听……它还在喊着谁的名字呢。',
   ['谁的名字？','我问过的人都说，听见的是自己的名字。你听见了什么？'],
   ['那里从前是什么地方？','一所学校。每次我敲响放学的钟，孩子们就跑过那座桥，整座桥都跟着颤动。']]
 ]
};
export const folkCount=voices.en.length;
export function folk(id,lang){
 const [name,hello,...choices]=(voices[lang]||voices.en)[id];
 return {name,hello,choices}
}

// A cloak, mask and working hand move about separate pivots. Rasterise the
// woven lettering once per piece, never read pixels back from the game canvas.
const {sin,cos,PI,max,min}=Math,T=2*PI;
const ink='#090818',gold='#eabc71',pale='#fff4c4';
const dyes=[
 ['#3b1022','#942c32','#fc7741','#ffbc66','#ffe8aa'],
 ['#10233a','#11616b','#2ae2c1','#69ffea','#d8ffff'],
 ['#221747','#563396','#ba75ff','#e5acff','#fff2ff']
];
function line(c,a,b,x,y,color,width=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function oval(c,x,y,w,h,fill,edge,width=.9){
 c.beginPath();c.ellipse(x,y,w,h,0,0,T);
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function poly(c,p,fill,edge,width=1){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.closePath();c.fillStyle=fill;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function light(c,x,y,r,hue,a){
 const mask=c.createRadialGradient(x,y,0,x,y,r);mask.addColorStop(0,hue);mask.addColorStop(1,hue+'00');
 c.save();c.globalAlpha*=a;c.fillStyle=mask;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function star(c,x,y,r,color){
 poly(c,[x-r*.72,y,x-r*.17,y-r*.16,x,y-r,x+r*.16,y-r*.16,x+r*.72,y,x+r*.16,y+r*.16,x,y+r,x-r*.17,y+r*.16],color)
}
function woven(c,x,y,w,rows,d,offset=0){
 // The calling shape is still the current path. Clip the microtype to its silhouette.
 c.save();c.clip();c.textAlign='center';c.textBaseline='middle';c.font='bold 5px monospace';
 const signs='0110#0>+}{|1/0%1',cols=Math.ceil(w/3.2);
 for(let i=0;i<rows;i++){
  const h=i*4;
  for(let j=0;j<cols;j++){
   const k=j/cols,v=k*10+offset+h*.014,light=sin(v)+.23*sin(i*13+j*23);
   c.fillStyle=d[light<-.2?1:light>.79||j<3?3:2];c.globalAlpha=.6+.2*cos(i*27+j*7);
   c.fillText(signs[(i*19+j*5+i*j)&15],x+j*3.2+(i%2),y+h+1.9*sin(v))
  }
 }
 c.restore()
}
function tunic(c,id,d){
 const rear=id===1?29:23;
 for(const side of [-1,1]){
  const x=side*7;
  line(c,x,-32,x,-4,ink,10);line(c,x+2,-29,x+2,-5,'#50465e',4);
  for(let j=0;j<4;j++)line(c,x-4,-10-j*3,x+4,-11-j*3,j===2?gold:'#9893ab');
  oval(c,x+1,-1.7,6,3.8,ink,'#77658a');line(c,x-3,-3,x+4,-3.6,'#a49ab3',1)
 }
 poly(c,[-12,-68,12,-64,21,-40,24,-15,14,-8,2,-14,-13,-7,-rear,-11,-19,-34,-19,-56],d[0],d[2]);
 woven(c,-rear,-60,rear*2,15,d,.7);
 poly(c,[-14,-66,12,-67,16,-56,12,-43,18,-23,14,-19,7,-24,-2,-18,-16,-21,-14,-41,-21,-54],d[0],ink,1.9);
 woven(c,-21,-66,41,13,d,1.4);
 // Ribbon edging, a brooch, and the cross-body strap.
 poly(c,[-1,-46,7,-46,10,-16,4,-12,0,-18],d[1],d[3]);
 for(let i=0;i<4;i++)star(c,3+i*.7,-21-i*5,1.8,pale);
 line(c,-13,-65,9,-41,ink,5);line(c,-13,-65,9,-41,'#8e4f43',3.3);
 for(let i=0;i<7;i++)oval(c,-12+i*3,-64+i*3.3,.55,.65,gold);
 line(c,-14,-42,13,-44,ink,5);line(c,-14,-43,13,-45,gold,1);
 poly(c,[-10,-44,-1,-43,-2,-33,-10,-32,-12,-39],'#512739',gold,.7);
 line(c,-10,-41,-3,-40,'#dc9c65');oval(c,-7,-39,1,1,gold);
 // The near arm bends across the chest. The lantern arm pivots freely.
 line(c,-15,-58,-19,-44,ink,13);line(c,-15,-58,-19,-44,d[1],9);
 line(c,-19,-44,-6,-51,ink,11);line(c,-19,-44,-6,-51,d[0],8);
 for(let i=0;i<3;i++)line(c,-17+i*3,-50-i*1.6,-14+i*3,-42-i*1.6,i===2?gold:d[2],1.2);
 oval(c,-5,-51,4,3.5,'#31203b','#f4be8a');
 if(id===1){
  // Tide keeper's strands of pearls.
  for(let i=0;i<13;i++)oval(c,-11+2*i,-60+6*sin(PI*i/13),1,1,i%3?d[3]:pale)
 }else if(id===2){
  // A set of little cast bells hanging on the artisan's belt.
  for(let i=0;i<3;i++){
   const x=-14+i*4.2,y=-28+3*sin(i*1.45);
   line(c,x,-37,x,y,gold,.8);oval(c,x,y,2,2.4,'#c27b58',pale,.62);line(c,x-2,y+1,x+2,y+1,ink,1)
  }
 }
 const scarf=id===0?'#ede2c2':d[2];
 poly(c,[-21,-62,-14,-72,8,-74,19,-64,8,-54,-6,-56],d[0],d[2],1.4);
 woven(c,-21,-70,43,5,d,.3);
 line(c,-17,-66,-3,-61,scarf,2.5);line(c,-3,-61,14,-64,scarf,2.5);line(c,-14,-63,-4,-59,gold,.7);
 oval(c,2,-60,3.7,3.7,ink,gold);star(c,2,-60,3,d[4])
}
function mask(c,id,d){
 // The head is centred at (0,0). Hoods throw an asymmetric shadow.
 if(id===0){
  poly(c,[-12,6,-18,-3,-20,-12,-26,-14,-14,-19,0,-19,11,-11,15,2,11,10,-7,11],d[0],d[3]);
  woven(c,-22,-19,40,9,d,1.2);
  line(c,-17,-17,-22,-22,gold);oval(c,-23,-22,2,2,d[2],pale)
 }else{
  oval(c,0,-2,14,15,d[0],d[2]);woven(c,-13,-16,27,9,d)
 }
 oval(c,3,2,10.6,10.1,ink,d[2],1.6);
 poly(c,[-8,4,0,6,13,4,10,10,4,13,-5,9],d[0],d[2],.73);
 line(c,-4,7,5,10,d[3],.65);line(c,5,10,10,7,d[3],.65);
 if(id===0){
  line(c,-9,-8,6,-13,gold,1.7);line(c,6,-13,13,-6,gold,1.5);
  poly(c,[6,-15,9,-11,6,-7,3,-11],'#b93c1b',pale);
  star(c,6,-11,2,pale)
 }else if(id===1){
  oval(c,0,-6,25,5,ink,d[3]);
  poly(c,[-25,-6,-2,-21,23,-7,3,-4],'#15404a',d[3]);
  woven(c,-24,-19,48,5,d);
  for(let i=-3;i<=3;i++)line(c,-2,-21,7*i,-5-i*i*.15,i%2?d[2]:gold,.8);
  line(c,-25,-6,3,-4,pale,1.1);line(c,3,-4,23,-7,pale,1.1);
  oval(c,-2,-21,2.3,1.5,gold);
  for(const x of [-18,-14,19]){
   line(c,x,-6,x,7,d[3],.8);oval(c,x,8,1.3,1.9,pale)
  }
 }else{
  // Nava's fluted cap, winding wheel and pinned feather.
  poly(c,[-13,-7,-12,-13,-17,-19,-2,-20,9,-17,12,-6],d[0],d[3]);
  woven(c,-18,-19,32,5,d);
  line(c,-13,-8,12,-6,gold,3.4);line(c,-13,-9,12,-7,ink,.76);
  poly(c,[-9,-5,-24,-15,-19,-16,-25,-24,-13,-20,-10,-15],d[2],d[4]);
  line(c,-22,-21,-9,-6,ink,.8);
  oval(c,-10,-4,6,6,'#522438',gold);
  for(let j=0;j<8;j++)line(c,-10+2*sin(j*T/8),-4+2*cos(j*T/8),-10+5*sin(j*T/8),-4+5*cos(j*T/8),gold,.74);
  oval(c,-10,-4,2,2,d[4])
 }
}
function arm(c,id,d){
 line(c,0,0,6,14,ink,12);line(c,0,0,6,14,d[1],8);
 for(let j=0;j<4;j++)line(c,-4+j*1.15,j*3+1,4+j*1.15,j*3-2,d[j===2?3:2],1.3);
 line(c,6,14,16,10,ink,9);line(c,6,14,16,10,d[0],6);
 for(let j=0;j<3;j++)line(c,5+j*3,10-j,7+j*3,18-j,j===2?gold:d[2],1.3);
 oval(c,16,10,3.5,4,'#39243e',pale,1.1)
}
const atlas=[],panels=[[tunic,-36,-80,70,88],[mask,-32,-30,62,47],[arm,-8,-10,34,32]];
function piece(c,id,k,d){
 const [paint,x,y,w,h]=panels[k];
 if(typeof OffscreenCanvas==='undefined'){paint(c,id,d);return}
 let img=atlas[id*3+k];
 if(!img){
  img=new OffscreenCanvas(w*3,h*3);
  const a=img.getContext('2d');
  if(!a){paint(c,id,d);return}
  a.scale(3,3);a.translate(-x,-y);a.lineCap=a.lineJoin='round';
  paint(a,id,d);atlas[id*3+k]=img
 }
 c.drawImage(img,x,y,w,h)
}
function keepsake(c,id,d,t){
 const wave=sin(t*3);
 // The hand is the pivot. Pendulums are independent of sleeve rotation.
 if(id===0){
  c.rotate(.15*sin(t*2-.5));line(c,0,0,0,9,gold);oval(c,0,7,3,3,null,gold);
  light(c,0,18,40,'#ff8141',.62+.13*wave);
  poly(c,[-8,13,0,8,8,13,6,25,0,28,-6,25],'#592330',gold);
  poly(c,[-6,14,6,14,4,24,-4,24],'#ff8b21',pale);
  light(c,0,19,15,'#fff075',.83);star(c,0,19,5+wave,pale);
  line(c,-7,13,7,13,ink,1.8);line(c,-5,25,5,25,gold,1.6);line(c,0,28,0,32,gold);
  for(let i=0;i<5;i++){
   const u=(t*.42+i*.2)%1;
   oval(c,10*sin(i*7+u*4),9-22*u,.81*sin(PI*u),1.3*sin(PI*u),pale)
  }
 }else if(id===1){
  const y=-14+3*wave;
  light(c,2,y,25,d[2],.54);oval(c,1,y+1,9,9,d[0],d[4]);
  oval(c,4,y-1,8,8,d[3]);oval(c,6,y-3,7,7,d[0]);star(c,9,y-4,4,pale);
  for(let i=0;i<3;i++)oval(c,1,6+i*5+wave,1,1.5,d[3])
 }else{
  c.rotate(.25*sin(t*2));oval(c,0,5,3,4,null,gold);
  light(c,0,21,24,d[2],.45);
  poly(c,[-8,23,-6,19,-5,12,0,8,5,12,6,19,8,23],'#ab653d',pale);
  line(c,-3,13,-4,20,gold,2);line(c,-6,19,6,19,gold);
  oval(c,0,23,8,2,ink,gold);oval(c,2*wave,24,2.1,2.3,d[4]);
  for(let k=0;k<2;k++){
   const u=(t*.65+k/2)%1,x=9+u*6,y=16-16*u;
   c.save();c.globalAlpha*=sin(PI*u);
   oval(c,x,y,1.5,1.1,d[4]);line(c,x+1,y,x+1,y-6,d[4]);line(c,x+1,y-6,x+4,y-5,d[4]);c.restore()
  }
 }
}
function speech(c,d,t,near){
 c.save();c.translate(0,-122+sin(t*2)*2.1);
 if(near)c.scale(1.18,1.18);
 light(c,0,0,19,d[2],near?.56:.24);
 poly(c,[-13,-5,-9,-9,9,-9,13,-5,13,4,9,8,3,8,-2,13,-2,8,-9,8,-13,4],near?d[4]:ink,near?gold:d[3],1.3);
 for(let i=0;i<3;i++)oval(c,(i-1)*5,-.4-2*max(0,sin(5*t-i*1.35)),1.43,1.46,near?ink:d[4]);
 c.restore()
}
export function drawFolk(c,id,t,near=false,faceRight=true){
 const d=dyes[id],clock=t+id*2.35,breathe=sin(clock*2.2);
 c.save();c.lineJoin=c.lineCap='round';
 if(!faceRight)c.scale(-1,1);
 light(c,0,-38,76,d[2],near?.24:.12);
 oval(c,0,0,24,7,'#03031ca1');
 c.save();c.scale(1,1+breathe*.009);
 piece(c,id,0,d);
 c.save();c.translate(0,-78+breathe*.72);c.rotate(.027*cos(clock*2.2)+(near?.07:0));
 piece(c,id,1,d);
 const blink=1-.94*max(0,1-105*(1-cos(clock*1.72+1.36)));
 for(const x of [0,8]){
  if(x===8&&id===2){oval(c,x,.7,4.4,4.4,'#67337d',gold);line(c,12,1,13,9,gold,.75)}
  light(c,x,1,6,d[2],blink*.94);oval(c,x+.2,.6,1.35,1.93*blink,d[4])
 }
 c.restore();
 const a=.1*sin(clock*1.97)-(near?.22:0);
 c.translate(13,-58);c.rotate(a);piece(c,id,2,d);c.translate(16,10);c.rotate(-a);
 keepsake(c,id,d,clock);c.restore();
 speech(c,d,clock,near);c.restore()
}
