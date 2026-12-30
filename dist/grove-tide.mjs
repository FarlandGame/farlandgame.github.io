// One crossing, nine returns.
//      /\       *     /\       K A B I R
//  ___/  \_____/ \___/  \___   0 1 0 0 1 0 1 1
//  ~  ~     ~     ~    ~   ~
import {tideRun} from './grove-tide-rules.mjs';
import {renderTide,loadTide} from './grove-tide-art.mjs';
export {loadTide};
const phrases={
 fa:['آب سرخ','فرصت بازگشت','به راست برو','حمله با شمشیر','از نوار سرخ بیرون برو','از شکاف بپر','داخل چاله بپر','نگهبان آب','شکارچی','فرمانروای غرق‌شده','صبر کن تا سپرش بیفتد','راه باز شد. به سمت نور سبز برو.','بازگشت به ساحل','آخرین بیداری','بکش و حرکت کن','دکمهٔ شمشیر را بزن','عقب برو یا بپر','برای جاخالی، بالا یا پایین برو','آخرین فرصت'],
 en:['The Scarlet Mere','Revives','Move right','Strike','Dodge the red band','Jump the gap','Leap into the rift','Tidekeeper','Hunter','The Drowned Regent','Wait for the shield to break','Follow the green light','Back on shore','The final awakening','Drag to move','Tap the sword','Step back or jump','Move up or down to dodge','Last chance'],
 es:['El lago escarlata','Vidas extra','Ve a la derecha','Ataca','Esquiva la franja roja','Saltar la grieta','Saltar al abismo','Guardián','Cazador','El regente hundido','Espera a que caiga el escudo','Sigue la luz verde','De nuevo en la orilla','El último despertar','Arrastra para moverte','Toca la espada','Retrocede o salta','Esquiva hacia arriba o abajo','Última oportunidad'],
 ru:['Багровое озеро','Возрождения','Иди вправо','Удар','Выйди из красной полосы','Перепрыгнуть','Прыгнуть в бездну','Страж','Охотник','Утонувший регент','Жди, пока спадёт щит','Иди на зелёный свет','Снова на берегу','Последнее пробуждение','Веди пальцем','Коснись меча','Отступи или прыгни','Уклоняйся вверх или вниз','Последний шанс'],
 ja:['紅の湖','復活','右へ進む','剣で攻撃','赤い帯を避けよう','亀裂を飛び越える','深淵へ飛び込む','湖の番人','狩人','水底の王','盾が消えるまで待とう','緑の光を追いかけよう','再び岸へ','最後の目覚め','ドラッグで移動','剣をタップ','下がるか跳ぼう','上下に移動して避けよう','最後のチャンス'],
 ko:['붉은 호수','부활','오른쪽으로 이동','공격','붉은 띠를 피하세요','틈 뛰어넘기','심연으로 뛰어들기','호수의 파수꾼','사냥꾼','가라앉은 섭정','방패가 사라질 때까지 기다리세요','초록빛을 따라가세요','다시 호숫가로','마지막 깨어남','드래그로 이동','검을 누르세요','물러나거나 뛰세요','위아래로 피하세요','마지막 기회'],
 zh:['赤湖','复活次数','向右走','挥剑','避开红色区域','跳过裂缝','跃入深渊','守湖者','猎人','沉没的摄政王','等护盾消失','跟随绿光','重回岸边','最后的苏醒','拖动移动','轻触剑','后退或跳跃','上下移动躲避','最后一次机会']
};
const {min,max}=Math;
function hud(c,w,h,s,text,lang,touch,action){
 const tight=h<=480,thin=w<540;
 const top=tight?24:thin?85:42,size=tight?12:thin?14:16;
 const words=(str,y,px,col='#fff3df',mw=w-32)=>{
  c.fillStyle=col;c.font='700 '+px+'px Vazirmatn, system-ui, sans-serif';
  c.fillText(str,w*.5,y,mw)
 };
 c.save();c.direction=lang==='fa'?'rtl':'ltr';c.textAlign='center';c.textBaseline='middle';
 c.shadowColor='#100714';c.shadowBlur=6;c.shadowOffsetY=2;
 if(s.mode==='night'){
  if(s.age>1.4&&s.age<5.35){
   c.globalAlpha=min(1,(s.age-1.4)*2,(5.35-s.age)*2);
   words(text[13],h*.83,size*1.25,'#fff1ca')
  }
  c.restore();return
 }
 if(s.mode==='sink'){
  c.globalAlpha=min(1,max(0,s.age-.5)*2);
  words(s.revives?text[12]:text[13],h*.48,size*1.36,'#ffd5c1');
  c.restore();return
 }
 if(s.mode==='leaving'){c.restore();return}
 const label=s.revives?text[1]+'  '+s.revives.toLocaleString(lang):text[18];
 words(label,top,size,'#fff2d6',tight?w*.34:w-48);
 c.shadowBlur=1;
 for(let i=0;i<9;i++){
  const x=w*.5+(i-4)*12,lit=i<s.revives,y=top+size*1.07;
  c.save();c.translate(x,y);c.rotate(.7854);
  c.fillStyle=lit?'#f7c179':'#29182c';c.strokeStyle=lit?'#ffe5b6':'#b58784';
  c.lineWidth=.86;c.fillRect(-3,-3,6,6);c.strokeRect(-3,-3,6,6);c.restore()
 }
 for(let side of [-1,1]){c.fillStyle='#e2b899';c.fillRect(w*.5+side*60,top+size,side*21,.72)}
 const y=top+size*2.2;
 for(let i=0;i<3;i++){
  const x=w*.5+(i-1)*25;
  c.fillStyle=i<s.hero.life?'#8af6df':'#49384e';c.fillRect(x-10,y,20,3)
 }
 c.shadowBlur=7;
 const enemy=s.enemy;
 const title=enemy?text[7+enemy.kind]:s.sink>.15?text[16]:s.hero.x<130?text[0]:s.cleared===3?text[11]:'';
 if(title)words(title,y+size*1.75,size*(tight?1:1.27),s.sink>.1?'#ffb489':'#ffe3b9');
 if(!action&&!s.jump){
  const walk=touch?text[14]+'   ·   '+text[15]:'D  →   '+text[2]+'    ·    Space   '+text[3];
  const dodge=touch?text[17]:'W / S   '+text[17];
  const hint=enemy?.phase==='guard'?text[10]:enemy?enemy.phase==='tell'?text[4]:dodge:walk;
  if(!s.cleared||enemy||s.hero.x<shoreline){
   words(hint,h-(tight?21:thin?120:49),size,enemy?.phase==='tell'?'#ffc790':'#fff1e5',w-(thin?37:220))
  }
 }
 c.restore()
}
const shoreline=2515;
export function makeTide({ui,lang,reduced,hero,last,cue,announce,reset,onWarm}){
 loadTide();
 const words=phrases[lang]||phrases.en;
 const touch=!!globalThis.matchMedia?.('(pointer:coarse)').matches;
 // Previews allow reviewing the three final shots without recording a loss.
 const explicit=last?new URLSearchParams(location.search).get('ending'):null;
 const ending=explicit&&/^[123]$/.test(explicit)?Number(explicit)-1:Math.floor(Math.random()*3);
 const trial=tideRun({last,ending,emit(name,index){
  if(name==='retry'||name==='down'||name==='last'){
   reset();return announce?.(words[name==='last'?13:12])
  }
  if(name==='start')return announce?.(words[0]+'. '+(touch?words[14]:words[2])+'. '+(touch?words[15]:words[3]));
  if(name==='open'){onWarm?.();return announce?.(words[11])}
  if(name==='edge')return announce?.(words[5]);
  if(name==='alert')return announce?.(words[7+index]+'. '+words[17]);
  cue(name)
 }});
 const s=trial.s;
 function update(){
  for(const [key,value] of [['tide',s.mode],['revives',s.revives],['seals',s.cleared],['hearts',s.hero.life],['encounter',s.enemy?.phase||'']]){
   if(ui.dataset[key]!==String(value))ui.dataset[key]=value
  }
 }
 update();
 return {
  step(dt,x,y,attack){trial.step(dt,x,y,attack);update()},
  interact:trial.interact,
  draw(c,w,h){renderTide(c,w,h,s,hero,reduced);hud(c,w,h,s,words,lang,touch,trial.action)},
  get cinematic(){return s.mode!=='walk'},
  get canInspect(){return s.mode==='walk'&&!s.jump},
  get prompt(){return trial.action?words[trial.action==='abyss'?6:5]:''},
  get result(){return s.result}
 }
}
