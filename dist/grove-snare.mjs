// The chest tells a visitor which way to go. It never takes their keys.
import {haze} from './grove-ravine.mjs';
import {thread,facet,ease,strip} from './grove-press.mjs';

export const refusalDuration=2.45;
const missing={
 fa:['کلید سبز لازم داری.','از پل رد شو و به کلبه برگرد.'],
 en:['You need the green key.','Cross the bridge back to the cabin.'],
 es:['Necesitas la llave verde.','Vuelve a la cabaña por el puente.'],
 ru:['Нужен зелёный ключ.','Вернись по мосту к хижине.'],
 ja:['緑の鍵が必要だ。','橋を渡って小屋に戻ろう。'],
 ko:['초록색 열쇠가 필요해요.','다리를 건너 오두막으로 돌아가세요.'],
 zh:['需要绿色钥匙。','过桥回到小屋。']
};
export const lockedMessage=lang=>(missing[lang]||missing.en).join(' ');

export function turnBack(c,hero,age,clock,reduced){
 const turn=ease((age-1.42)/.81);
 const recoil=reduced?0:ease(age/.17)*(1-ease((age-.17)/.54));
 c.save();c.translate(4*recoil,0);c.rotate(.115*recoil);
 hero(c,clock,1.34*(2*turn-1),0,0,1,{crowned:true,swing:0});
 c.restore()
}

export function keyEcho(c,x,age,reduced){
 const reveal=ease((age-.21)/.35),fade=1-ease((age-1.94)/.42);
 c.save();c.globalAlpha=reveal*fade;
 c.translate(x,reduced?-92:-62-32*reveal-6*age);c.rotate(-.8);
 haze(c,0,0,44,31,'#09efad7d');
 const brass=strip(c,0,-12,0,9,'#ffe9a8','#d38f4d','#fff8cd');
 thread(c,'#301e31',6,-8,0,18,0,18,6);
 thread(c,'#301e31',5,11,0,11,5);
 thread(c,brass,3,-8,0,18,0,18,6);
 thread(c,brass,2.4,11,0,11,5);
 facet(c,brass,-23,0,-14,-9,-5,0,-14,9);
 facet(c,'#026049',-20,0,-14,-6,-8,0,-14,6);
 facet(c,'#4ef5b5',-20,0,-14,-6,-8,0,-14,3);
 facet(c,'#e1fff0',-20,0,-14,-6,-14,0);
 c.restore()
}

export function noKeyTitle(c,w,h,age,lang,reduced){
 const opacity=ease((age-.15)/.26)*(1-ease((age-2.14)/.31));
 if(!opacity)return;
 const [title,subtitle]=missing[lang]||missing.en;
 const em=Math.max(15,Math.min(w*.058,h*.055,35));
 c.save();c.globalAlpha=opacity;
 c.fillStyle=strip(c,0,0,0,h*.47,'#0405156e','#05091bcb','#04051800');
 c.fillRect(0,0,w,h*.48);
 c.translate(w*.5,h*.206+(reduced?0:7*(1-opacity)));
 c.direction=lang==='fa'?'rtl':'ltr';c.textAlign='center';c.textBaseline='middle';
 c.shadowColor='#080c22';c.shadowBlur=6;
 c.font='bold '+em+'px Vazirmatn,Tahoma,sans-serif';
 c.fillStyle='#9fffd2';c.fillText(title,0,0,w*.86);
 c.font='bold '+Math.max(14,.72*em)+'px Vazirmatn,Tahoma,sans-serif';
 c.fillStyle='#fff0d6';c.fillText(subtitle,0,1.39*em,w*.88);
 const y=-1.05*em;
 for(const d of [-1,1])thread(c,'#e8c592a4',1,d*.42*em,y,d*2.88*em*opacity,y);
 facet(c,'#63edb8',0,y-.20*em,.16*em,y,0,y+.20*em,-.16*em,y);
 c.restore()
}
