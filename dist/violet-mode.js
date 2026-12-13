/* FARLAND VIOLET / SIGNAL. Original procedural code-art, act 01. */
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,hypot,atan2,exp}=Math,TAU=PI*2;
const clamp=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},bell=x=>exp(-x*x);
function hash(x,y=0,z=0){let n=Math.imul(x+12345,374761393)^Math.imul(y+621,668265263)^Math.imul(z+117,1274126177);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
const ink=['#6d657c','#a29aaf','#e0dce8','#ae7deb','#dabaff'],glyphs='01.:;+-=*#%@$';
const labels={
fa:['بازگشت به تم‌ها','ادامه با تم بنفش','قطع صدا','وصل صدا','پخش دوباره','ورود به سایت','سیگنال آماده است','سیگنال در حال تغییر است','آغاز جهان کدی'],
en:['Back to themes','Continue with purple theme','Mute','Unmute','Replay','Enter site','Signal ready','Signal transforming','Code-art sequence'],
ja:['テーマに戻る','紫のテーマで続ける','消音','音声オン','もう一度見る','サイトへ','信号の準備完了','信号を変換中','コードアート'],
ru:['К темам','Продолжить с фиолетовой темой','Выключить звук','Включить звук','Повторить','На сайт','Сигнал готов','Преобразование сигнала','Мир кода'],
es:['Volver a los temas','Continuar con el tema morado','Silenciar','Activar sonido','Repetir','Entrar al sitio','Señal lista','Transformando la señal','Mundo de código'],
ko:['테마로 돌아가기','보라색 테마로 계속','소리 끄기','소리 켜기','다시 재생','사이트 입장','신호 준비 완료','신호 변환 중','코드 아트'],
zh:['返回主题选择','继续紫色主题','静音','取消静音','重播','进入网站','信号已就绪','信号转换中','代码艺术']
};
function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function glyph(q,x,y,v,r,accent=0){
 v=clamp(v);q.globalAlpha=.18+.82*v;q.fillStyle=accent>.68&&r>.67?ink[4]:v>.68?ink[2]:v>.40?ink[1]:ink[0];q.fillText(glyphs[Math.floor(v*(glyphs.length-1))],x,y);
}
function codeTexture(){
 const a=surface(768,480),q=a.getContext('2d');q.font='600 8px monospace';q.textBaseline='top';
 const chars='01.:;~+-=<>[]/xabcdef#';
 for(let y=0;y<60;y++)for(let x=0;x<128;x++){const r=hash(x,y,1),v=hash(x,y,2),cloud=.38+.27*sin(x*.21+y*.19)+.19*cos(y*.31-x*.11);if(r<.23)continue;q.globalAlpha=clamp(.22+cloud*.65+v*.23);q.fillStyle=v>.94?ink[3]:v>.74?ink[2]:v>.42?ink[1]:'#494451';q.fillText(chars[Math.floor(hash(x,y,3)*chars.length)],x*6,y*8);if(r>.97){q.globalAlpha=.20;q.fillRect(x*6,y*8+3,12,1)}}
 return a;
}
// The hands are original hand-drawn vector silhouettes, rasterized into shaded text cells.
function handTexture(){
 const a=surface(520,250),q=a.getContext('2d');
 const shape=new Path2D('M -12 84 C 45 87 88 73 134 62 C 174 52 198 43 232 48 C 263 51 295 60 319 66 L 372 72 C 406 74 438 72 465 77 C 488 78 501 85 503 94 C 504 102 492 106 478 106 L 417 104 L 352 107 L 304 108 C 293 112 289 118 298 123 L 339 137 C 353 144 362 159 353 166 C 343 173 328 169 316 162 L 288 147 C 278 144 274 148 280 157 L 309 177 C 323 186 320 202 310 203 C 300 206 285 197 277 191 L 250 171 C 241 166 235 172 240 180 L 256 197 C 265 212 253 225 242 218 C 227 209 212 195 195 181 C 167 162 148 149 117 142 C 78 135 33 146 -12 159 Z');
 q.save();q.clip(shape);
 const g=q.createLinearGradient(0,42,0,220);['#e8e8e8','#bdbdbd','#858585','#373737','#777777','#222'].forEach((v,i)=>g.addColorStop([0,.18,.38,.64,.82,1][i],v));q.fillStyle=g;q.fillRect(0,0,520,250);
 function glow(x,y,rx,ry,alpha){q.save();q.translate(x,y);q.scale(rx,ry);const g=q.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,255,255,'+alpha+')');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(-1,-1,2,2);q.restore()}
 [[171,78,125,38,.60],[247,79,56,27,.68],[367,87,116,17,.60],[481,91,26,12,.52],[312,151,45,16,.40],[277,186,37,16,.32],[239,202,22,16,.31]].forEach(p=>glow(...p));
 q.lineCap='round';q.lineJoin='round';
 for(const [p,width,alpha] of [['M 0 111 Q 91 87 155 91 Q 208 88 255 103',3,.45],['M 14 122 Q 105 108 169 116 Q 213 118 246 140',2,.42],['M 152 66 Q 197 59 236 69 Q 278 78 304 82',2,.56],['M 256 104 Q 273 107 283 121 Q 292 139 323 148',3,.50],['M 233 133 Q 250 149 264 159 Q 283 179 302 188',2,.48],['M 201 152 Q 218 169 235 183 Q 248 195 249 207',2,.44],['M 326 80 L 349 84 M 396 84 L 404 87 M 466 82 L 482 87',2,.48]]){q.strokeStyle='rgba(255,255,255,'+alpha+')';q.lineWidth=width;q.stroke(new Path2D(p))}
 for(const p of ['M 202 97 Q 221 102 229 124','M 253 115 Q 246 135 258 151','M 291 129 Q 286 143 297 148','M 310 82 Q 314 92 309 102','M 399 78 Q 393 91 399 102']){q.strokeStyle='#0007';q.lineWidth=3;q.stroke(new Path2D(p))}
 q.restore();q.strokeStyle='#eeeeee88';q.lineWidth=1.3;q.stroke(shape);
 const data=q.getImageData(0,0,520,250).data,out=surface(1040,500),c=out.getContext('2d');c.font='600 8px monospace';c.textBaseline='top';
 for(let y=0;y<250;y+=3.5)for(let x=0;x<520;x+=3){const xx=Math.floor(x),yy=Math.floor(y),k=(yy*520+xx)*4;if(data[k+3]<85)continue;const r=hash(xx,yy,7),v=clamp(data[k]/255*.91+r*.12);glyph(c,x*2,y*2,v,r,r>.90?1:0)}
 return out;
}
// A live ASCII film. Every character is evaluated on the moving scene field.
function cinemaRenderer(){
 const raster=surface(1,1),q=raster.getContext('2d',{alpha:false}),mask=surface(1,1),m=mask.getContext('2d',{willReadFrequently:true});
 const chars=' .:;i+01x#%@',tones=['#393241','#62556d','#8f819e','#b6a9c5','#dcd3e5','#f5efff','#8d5cc7','#ba8cf3','#dfbfff'],atlas=surface(chars.length*8,tones.length*12),ac=atlas.getContext('2d');
 ac.font='700 10px monospace';ac.textBaseline='top';for(let c=0;c<tones.length;c++){ac.fillStyle=tones[c];for(let k=0;k<chars.length;k++)ac.fillText(chars[k],k*8+1,c*12)}
 const shots=[['OCULUS',1.9],['INTERFERENCE',2.2],['CURSOR',1.05],['DOPAMINE',1.65],['WAVE FIELD',1.7],['SILHOUETTE',1.9],['EVENT HORIZON',1.65],['ORBITAL',1.7],['MECHANISM',1.65],['DECODE',1.3],['FOLDED SPACE',1.7],['SIGNAL CORE',1.55],['SPECTRUM',1.9]],total=shots.reduce((n,s)=>n+s[1],0);
 let cols=0,rows=0,last=-1,lastShot=-1,maskData;
 function shotAt(time){let t=((time%total)+total)%total,k=0;while(k<shots.length-1&&t>=shots[k][1])t-=shots[k++][1];return {k,t,life:shots[k][1]}}
 function setup(w,h){const nc=w<620?106:w>1500?216:184,nr=min(148,max(42,Math.round(nc*h/w*.64)));if(nc===cols&&nr===rows)return;cols=nc;rows=nr;raster.width=cols*8;raster.height=rows*12;mask.width=cols;mask.height=rows;last=-1;lastShot=-1}
 function makeMask(k){
  m.clearRect(0,0,cols,rows);m.fillStyle='#fff';m.save();m.scale(cols/200,rows/100);
  if(k===2){m.fill(new Path2D('M 86 19 L 86 77 L 99 64 L 112 84 L 121 79 L 108 59 L 129 59 Z'));m.globalCompositeOperation='destination-out';m.fill(new Path2D('M 90 29 L 90 67 L 99 57 L 115 77 L 103 55 L 119 55 Z'));m.globalCompositeOperation='source-over'}
  else if(k===3||k===9){m.font=k===3?'900 32px monospace':'900 23px monospace';m.textAlign='center';m.textBaseline='middle';if(k===3)m.fillText('DOPAMINE',100,49,188);else{m.fillText('SIGNAL LOST',100,30,188);m.fillText('RECONNECT',100,70,177)}}
  else if(k===5){
   m.fill(new Path2D('M 62 92 L 57 72 C 48 60 48 37 56 25 C 65 10 82 6 99 9 C 119 11 132 22 136 38 C 136 43 140 46 147 53 L 151 57 L 144 61 L 141 63 L 145 67 L 139 71 L 143 74 L 138 79 C 133 84 125 82 121 81 L 117 98 L 62 98 Z'));
   const gr=m.createLinearGradient(53,0,140,0);gr.addColorStop(0,'#252525');gr.addColorStop(.48,'#777');gr.addColorStop(.8,'#eee');gr.addColorStop(1,'#555');m.globalCompositeOperation='source-atop';m.fillStyle=gr;m.fillRect(0,0,200,100);m.globalCompositeOperation='source-over';
   m.strokeStyle='#282828';m.lineWidth=2.4;m.stroke(new Path2D('M 120 38 Q 126 35 135 40 M 126 46 Q 131 48 137 45 M 136 63 L 143 62 M 135 72 L 141 71 M 110 77 Q 121 81 130 79'));
   m.strokeStyle='#ddd';m.lineWidth=1.1;m.stroke(new Path2D('M 65 27 C 73 15 92 13 108 17 M 115 30 Q 130 31 135 39 M 138 46 L 147 54 M 128 83 L 120 97'));
  }
  m.restore();maskData=m.getImageData(0,0,cols,rows).data;
 }
 function frame(w,h,time,reduced){
  setup(w,h);const tick=reduced?0:Math.floor(time*24),S=shotAt(reduced?.5:tick/24),k=S.k,t=S.t,beat=.5+.5*cos(time*TAU*3.19);
  if(tick===last&&k===lastShot)return raster;if(k!==lastShot){makeMask(k);lastShot=k}last=tick;
  q.fillStyle='#08060e';q.fillRect(0,0,raster.width,raster.height);
  const aspect=cols*8/(rows*12),ph=tick/24;
  for(let j=0;j<rows;j++){const y=(j+.5-rows*.5)/(rows*.5),rn=hash(j,Math.floor(tick/3),77),drift=rn>.92?(rn-.5)*.14*sin(ph*15):0;
   for(let i=0;i<cols;i++){
    const x=(i+.5-cols*.5)/(cols*.5)+drift,xx=x*aspect/1.65,r=hash(i,j,8),n=hash(i,j,Math.floor(tick/3)),rad=hypot(xx,y),ang=atan2(y,xx),field=.5+.5*sin(xx*5.7+y*4.5+ph*2+sin(y*7-ph));let v=0,accent=0;
    if(k===0){
     const ey=y+.015,edge=.48*(.88+.12*cos(t*2.1))*max(0,1-(abs(xx)/.93)**1.7)**.65,rx=(xx-.065*sin(t*2.7))*1.04,rr=hypot(rx,ey),a=atan2(ey,rx);
     if(abs(xx)<.96){const outside=abs(ey)>edge;v=outside?(.25+.16*sin(y*75+x*2)+.14*field)*bell(y*.92):.025;v+=bell((abs(ey)-edge)*48)*.59;if(!outside&&rr<.43&&rr>.145){const fiber=.5+.24*sin(a*92+rr*37)+.16*cos(a*139-rr*48)+.1*sin(a*31);v=max(v,(.31+.62*fiber)*smooth((rr-.145)/.035)*(1-smooth((rr-.38)/.05))+.45*bell((rr-.397)*52));accent=.8*r}if(rr<.145)v*=.08;v+=.87*bell((rx+.105)*35)*bell((ey+.14)*45)+.34*bell((rx-.13)*28)*bell((ey-.07)*35)}
    }else if(k===1){const wave=sin(xx*12+y*9+sin(y*6+ph*3)*2.2-ph*2.7),band=abs(sin((xx+y*.8)*17+ph*.8));v=.12+.30*(.5+.5*wave)+.35*bell((band-.7)*6);accent=wave>.55?1:0;if(abs(y)<.10&&abs(x)<.25)v=.045}
    else if(k===2){const ma=maskData[(j*cols+i)*4+3]/255;v=.14+.17*(sin(i*.81+j*.4+ph*3)>.3)+.14*field;accent=hash(i,j,51)>.72?1:0;if(ma>.1){v=.65+ma*.35;accent=0}}
    else if(k===3||k===9){const ma=maskData[(j*cols+i)*4+3]/255;v=.12+.33*field*field+.09*sin(y*45-ph*2);accent=field>.72?1:0;v=max(v,ma*(.88+.12*r));if(ma>.5)accent=0;if(k===9&&rn>.87)v*=.22}
    else if(k===4){const wave=sin(13*xx+8*y+3*sin(y*4+ph*2)+ph*3),cross=sin(8*xx-15*y+2*sin(xx*6-ph));v=.04+.85*bell(wave*3.8)*(.45+.55*bell(cross*1.3));accent=wave>0&&r>.8?1:0}
    else if(k===5){const idx=(j*cols+max(0,min(cols-1,i+Math.round(drift*cols))))*4,ma=maskData[idx+3]/255;v=ma*(maskData[idx]/255)*(.62+.38*field)+.09*bell((y-.04*sin(x*7+ph))*3)*r;accent=ma>.4&&field>.66?1:0}
    else if(k===6){const bend=ang+2.25/(rad+.13)+ph*.65,spiral=.5+.5*cos(bend*5+rad*16),rings=.5+.5*sin(rad*92-bend*2.9);v=(.12+.87*spiral**4)*(.17+.83*rings**1.8)*exp(-rad*.8)+.46*bell((rad-.24)*45)*(1+.25*cos(ang*7));if(rad<.17)v=.025;accent=spiral}
    else if(k===7){const lim=.66;if(rad<lim){const z=Math.sqrt(max(0,lim*lim-rad*rad)),a=atan2(xx,z)+ph*.56,b=atan2(y,hypot(xx,z)),meridian=bell(sin(a*14)*5),parallel=bell(sin(b*13)*5),cloud=.5+.5*sin(a*8+b*5+sin(b*8)*1.6);v=(.14+.48*cloud+.29*max(meridian,parallel))*(.55+.45*z/lim)+.19*bell((xx+.24)*3)*bell((y+.28)*4);accent=cloud>.66?1:0}v+=.37*bell((rad-lim)*42)}
    else if(k===8){const rr=hypot(xx+.18,y*.97),a=atan2(y,xx+.18)+ph*.6,gear=.44+.07*(cos(a*12)>.1);v=rr>.29&&rr<gear?.75+.16*sin(a*12):.04;v+=.37*bell((rr-.31)*45);if(x>.27){v=.13+.74*bell(sin(y*46+ph*5+xx*6)*3);accent=1}else accent=r>.88?1:0}
    else if(k===10){const z=abs(xx),a=y+.48-z*.94,b=y+.48+z*.98;if(z<.68&&y>-.73&&y<.64-z*.44&&y>-.62+z*.16){const u=abs(sin((a*15+z*2+ph*.28)*PI)),v2=abs(sin((b*13-z*3-ph*.25)*PI));v=(.11+.48*(u>.88||v2>.90)+.32*(u>.88&&v2>.90))*(.58+.42*(1-z/.7));accent=r>.78?1:0}v=max(v,bell(xx*65)*.75*(1-smooth((y-.39)/.28)))}
    else if(k===11){const rr=.61+.045*sin(ang*9+ph*2)+.018*sin(ang*17-ph*3);v=.85*bell((rad-rr)*42)+.24*bell((rad-rr+.055)*20);if(rad<rr)v+=.29*bell(sin((xx+y)*38+ph*2)*5)*(.45+.55*field);accent=1}
    else{const h1=.24*sin(xx*8+ph*3)+.11*sin(xx*26-ph*4),h2=.34*sin(xx*3-ph)+.08*cos(xx*29+ph*4);v=.14+.39*bell((y+.30)*6)*(.55+.45*field)+.83*bell((y-h1-.35)*55)+.56*bell((y-h2-.30)*65);accent=y<.2?1:0}
    v=clamp(max(v,.035+.035*sin(i*.35+j*.19+ph*.6))*(.76+.43*r)*(.88+.17*beat));if(n>.985||rn>.985)v*=.25;if(v<.075)continue;
    const tone=accent>.72&&r>.60?6+min(2,Math.floor(v*3)):min(5,Math.floor(v*6)),ch=max(1,min(chars.length-1,Math.floor(v*(chars.length-1)+n*.65)));q.drawImage(atlas,ch*8,tone*12,8,12,i*8,j*12,8,12);
   }
  }
  q.globalAlpha=.20;q.fillStyle='#030207';for(let y=3;y<raster.height;y+=4)q.fillRect(0,y,raster.width,1);q.globalAlpha=1;return raster;
 }
 function draw(c,w,h,time,reduced){
  const S=shotAt(reduced?.5:time),img=frame(w,h,time,reduced),edge=min(w,h)*.025;c.save();c.imageSmoothingEnabled=true;c.drawImage(img,0,0,w,h);
  c.fillStyle='#07060d';c.fillRect(0,0,w,h*.105);c.fillRect(0,h*.895,w,h*.105);
  c.strokeStyle='#b18bdf35';c.lineWidth=1;c.strokeRect(edge,h*.105,w-edge*2,h*.79);c.fillStyle='#b5a0cc';c.font='600 '+max(9,min(13,w*.011))+'px monospace';c.textAlign='left';c.textBaseline='top';c.fillText('FARLAND // SIGNAL_03',edge+9,h*.108+8);c.fillStyle='#9585ad';c.fillText(shots[S.k][0],edge+9,h*.865);c.textAlign='right';c.fillText(String(S.k+1).padStart(2,'0')+' / '+String(shots.length).padStart(2,'0'),w-edge-9,h*.865);
  if(S.k===1){c.strokeStyle='#be8bff88';c.strokeRect(w*.375,h*.445,w*.25,h*.11);c.textAlign='center';c.fillStyle='#e4cfff';c.font='700 '+max(10,min(21,w*.018))+'px monospace';c.fillText('SIGNAL INTERRUPTED',w*.5,h*.478)}
  if(!reduced&&(S.t/S.life<.09||S.t/S.life>.94)){const tick=Math.floor(time*24);for(let i=0;i<5;i++){const y=h*(.17+hash(i,tick,93)*.64),hh=h*(.007+.022*hash(i,tick,81));c.save();c.beginPath();c.rect(0,y,w,hh);c.clip();c.globalAlpha=.57;c.drawImage(img,(hash(i,tick,82)-.5)*w*.04,0,w,h);c.restore()}}
  const v=c.createRadialGradient(w*.5,h*.5,min(w,h)*.20,w*.5,h*.5,max(w,h)*.69);v.addColorStop(0,'#07040b00');v.addColorStop(1,'#07040b80');c.fillStyle=v;c.fillRect(0,0,w,h);c.restore();
 }
 return {draw};
}
function audioEngine(enabled){
 let ac,master,buffer,dead=false;const A=window.AudioContext||window.webkitAudioContext;
 function unlock(){if(!enabled||dead||!A)return;try{if(!ac){ac=new A();master=ac.createGain();master.gain.value=.32;master.connect(ac.destination);buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.42),ac.sampleRate);const d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(hash(i,5,4)*2-1)*(.7+.3*cos(i*.063))}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
 function tone(at,f,to,dur,amp,type='sine'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(max(18,to),at+dur);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.015)}
 function noise(at,f,dur,amp){const o=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();o.buffer=buffer;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=2.7;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(filter);filter.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.01)}
 function cue(type,i=0){if(!enabled||dead||document.hidden)return;unlock();if(!ac||ac.state!=='running')return;const at=ac.currentTime+.015;try{
  if(type==='pulse'){tone(at,62,37,.24,.17);tone(at+.23,51,34,.19,.10)}
  else if(type==='beat'){const notes=[48,48,51,43,48,55,46,43],base=440*2**((notes[Math.floor(i/4)%notes.length]-69)/12);if(i%2===0){tone(at,125,43,.18,.23);tone(at+.014,base,base*.98,.24,.105,'triangle')}else{noise(at,1800,.085,.12);tone(at,base*2,base*1.5,.095,.042,'sine')}noise(at+.075,4800,.035,.055);if(i%8===0){tone(at,base*2,base*2.01,.52,.032,'triangle');tone(at,base*2.996,base*3,.48,.022,'sine')}}
  else if(type==='hover'){const f=[260,405,570,335,720,480,195,910][i];for(let k=0;k<2+i%3;k++){noise(at+k*.025,760+i*390+k*240,.048,.10);tone(at+k*.025,f*(1+k*.33),f*.62,.047,.048,i%2?'triangle':'sawtooth')}}
  else if(type==='ready'){noise(at,1850,.17,.17);noise(at+.12,3900,.12,.09);tone(at,460,660,.18,.07,'triangle')}
  else if(type==='break'){noise(at,1050,.38,.20);noise(at+.16,3150,.26,.10);tone(at,133,32,.46,.20);for(let j=0;j<6;j++)tone(at+j*.044,540+j*72,180+j*36,.065,.028,'square')}
  else if(type==='hands'){tone(at,94,61,.75,.07);tone(at+.06,211,119,.62,.033,'triangle')}
  else if(type==='art'){noise(at,1900,.27,.14);tone(at,182,62,.52,.14)}
  else{noise(at,1320,.21,.12);tone(at,110,43,.38,.12)}
 }catch{}}
 return {cue,setSound(value){enabled=value;if(value){unlock();if(master)master.gain.setTargetAtTime(.32,ac.currentTime,.025)}else if(master)master.gain.setTargetAtTime(.0001,ac.currentTime,.015)},visibility(){if(ac){if(document.hidden)ac.suspend().catch(()=>{});else if(enabled)unlock()}},destroy(){dead=true;ac?.close().catch(()=>{})}};
}
window.createFarlandVioletMode=function({root,lang,reduced,colors,initial,geometry,drawScene,themeIds,names,onSelect,sound,onExit,onBack,onSound}){
 const words=labels[lang]||labels.en,screen=document.createElement('section');screen.className='violet-screen';screen.lang=labels[lang]?lang:'en';screen.dir=lang==='fa'?'rtl':'ltr';
 screen.innerHTML='<canvas class="violet-canvas" aria-hidden="true"></canvas><div class="violet-scan" aria-hidden="true"></div><div class="violet-nav"><button type="button" data-violet-back></button><div class="violet-tools"><button type="button" data-violet-mute></button><button type="button" data-violet-replay></button><button type="button" data-violet-exit></button></div></div><div class="violet-signal" aria-hidden="true"><span>FARLAND_GAME / VIOLET</span><span data-violet-channel>CHANNEL_03</span></div><button type="button" class="violet-continue" data-violet-continue hidden><span aria-hidden="true">[ 01 ]</span><span data-violet-label></span><span aria-hidden="true">↗</span></button><span role="status" aria-live="polite" class="sr" data-violet-status></span>';
 const $=s=>screen.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false});if(!c)return null;
 const layer=surface(1,1),cc=layer.getContext('2d');if(!cc)return null;
 const texture=codeTexture(),hand=handTexture(),cinema=cinemaRenderer(),audio=audioEngine(sound),abort=new AbortController(),opts={signal:abort.signal};
 const dust=surface(1,1),dc=dust.getContext('2d',{willReadFrequently:true});let dustW=1,dustH=1,beatIndex=-1;
 const go=$('[data-violet-continue]'),back=$('[data-violet-back]'),mute=$('[data-violet-mute]'),replay=$('[data-violet-replay]'),exit=$('[data-violet-exit]'),status=$('[data-violet-status]'),channel=$('[data-violet-channel]');
 back.textContent='‹ '+words[0];replay.textContent='↻ '+words[4];exit.textContent=words[5];$('[data-violet-label]').textContent=words[1];go.setAttribute('aria-label',words[1]);
 let w=1,h=1,raf=0,last=0,age=0,clock=0,phase='',dead=false,hover=-1,particles=[],g,centers=[],pulseAt=0,handCue=false;
 const START=3.65,ART=7.1;
 function setStage(next){phase=next;age=0;screen.dataset.stage=next;channel.textContent=next==='art'?'CHANNEL_03 / DECODED':next==='sequence'?'CHANNEL_03 / TRANSFER':'CHANNEL_03 / SIGNAL';status.textContent=next==='ready'?words[6]:next==='sequence'?words[7]:next==='art'?words[8]:''}
 function syncSound(){mute.textContent=sound?'◖))':'◖×';mute.setAttribute('aria-label',words[sound?2:3]);mute.title=words[sound?2:3];mute.setAttribute('aria-pressed',String(sound))}
 const picks=themeIds.map((id,i)=>{const b=document.createElement('button');b.type='button';b.className='violet-pick';b.dataset.violetPick=id;b.setAttribute('aria-label',names[i]);b.setAttribute('aria-pressed',String(i===2));
  const enter=()=>{if(phase==='intro'||phase==='ready'){hover=i;audio.cue('hover',i);if(reduced)draw()}};
  const leave=()=>{if(hover===i){hover=-1;if(reduced)draw()}};
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')enter()},opts);b.addEventListener('pointerleave',leave,opts);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))enter()},opts);b.addEventListener('blur',leave,opts);
  b.addEventListener('click',()=>{if(phase!=='intro'&&phase!=='ready')return;if(i!==2)onSelect(i);else if(!go.hidden)go.focus({preventScroll:true})},opts);screen.insertBefore(b,go);return b});
 function layout(){
  const ow=w,oh=h;w=max(1,screen.clientWidth);h=max(1,screen.clientHeight);const d=min(2,window.devicePixelRatio||1,Math.sqrt(2600000/(w*h)));canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d);layer.width=canvas.width;layer.height=canvas.height;c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);cc.setTransform(layer.width/w,0,0,layer.height/h,0,0);
  g=geometry();centers=colors.map((_,i)=>[(i%g.cols-(g.cols-1)/2)*g.step,((g.rows-1)/2-Math.floor(i/g.cols))*g.s*2.25,0]);draw();
 }
 function background(t,strength,artMode=false){
  const a=c.createRadialGradient(w*.50,h*.48,0,w*.50,h*.48,max(w,h)*.68),pulse=reduced?.5:.5+.5*sin(t*TAU/2.7-.65);a.addColorStop(0,strength>.4?'#29163e':'#1b1426');a.addColorStop(.48,strength>.4?'#160d25':'#110e19');a.addColorStop(1,'#07060c');c.fillStyle=a;c.fillRect(0,0,w,h);
  c.save();c.globalAlpha=artMode?.14:.62+.19*pulse;const tw=768*(w<650?.58:.82),th=480*(w<650?.58:.82),dx=reduced?0:-(t*8%tw),dy=reduced?0:-(t*4%th);for(let y=dy;y<h;y+=th)for(let x=dx;x<w;x+=tw)c.drawImage(texture,x,y,tw,th);
  c.globalAlpha=.17+strength*.15;c.fillStyle='#31194d';c.fillRect(0,0,w,h);const v=c.createRadialGradient(w*.5,h*.46,min(w,h)*.10,w*.5,h*.48,max(w,h)*.63);v.addColorStop(0,'#08071000');v.addColorStop(1,'#030207dd');c.globalAlpha=1;c.fillStyle=v;c.fillRect(0,0,w,h);
  if(!reduced){const sy=(t*47)%(h+120)-60,scan=c.createLinearGradient(0,sy-38,0,sy+38);scan.addColorStop(0,'#b778ff00');scan.addColorStop(.5,'#b778ff12');scan.addColorStop(1,'#b778ff00');c.fillStyle=scan;c.fillRect(0,sy-38,w,76)}c.restore();
 }
 function cubes(t,transition=0,capture=false){
  cc.clearRect(0,0,w,h);const p=reduced?1:smooth(clock/.78),burst=reduced?0:max(0,sin(t*3.2+.2)-.87)*3.3;
  const objects=colors.map((color,i)=>{const a=initial[i]||{pos:centers[i],scale:1,lift:0},b=centers[i],active=hover===i,disrupt=burst*(hash(i,Math.floor(t*12),4)-.5);return {pos:[mix(a.pos[0],b[0],p)+disrupt*g.s*.13,mix(a.pos[1]+a.lift,b[1]+(active?g.s*.13:0),p)+(reduced?0:sin(t*2.8+i*2.2)*g.s*.026),0],a:[.30+.016*sin(t+i),-.39+.025*cos(t*1.2+i),disrupt*.035],s:g.s*mix(a.scale,active?1.15:1,p)*(1-.055*transition),color:i===2?'#a765ee':i===6?'#44404d':color,local:1,priority:active?1:0}});
  const faces=[];drawScene(objects,g.cx,g.cy,cc,(f,mid)=>{
   if(capture)faces.push(f.points.map(p=>p.slice()));
   cc.save();cc.beginPath();cc.moveTo(...f.points[0]);for(let k=1;k<f.points.length;k++)cc.lineTo(...f.points[k]);cc.closePath();cc.clip();
   const xmin=min(...f.points.map(a=>a[0])),xmax=max(...f.points.map(a=>a[0])),ymin=min(...f.points.map(a=>a[1])),ymax=max(...f.points.map(a=>a[1]));
   cc.globalAlpha=.27;cc.fillStyle='#10091b';cc.fillRect(xmin,ymin,xmax-xmin,ymax-ymin);cc.font='600 '+max(6,g.s*.105)+'px monospace';cc.textBaseline='top';cc.fillStyle='#eee3fb';const step=max(5,g.s*.14);
   for(let yy=ymin,k=0;yy<ymax;yy+=step,k++){if(hash(k,Math.floor(mid[0]),8)<.28)continue;let line='';for(let j=0;j<(xmax-xmin)/step*1.5;j++)line+=hash(j,k,Math.floor(mid[0]+t*5))>.49?'1':'0';cc.globalAlpha=.11+.12*hash(k,Math.floor(mid[1]));cc.fillText(line,xmin,yy)}
   cc.restore();
  });if(capture)return faces;
  c.save();c.globalAlpha=1-smooth(transition);c.drawImage(layer,0,0,w,h);
  if(!reduced&&burst>.05){const tick=Math.floor(t*12);for(let k=0;k<5;k++){const yy=g.cy-g.s*1.3+hash(k,tick,33)*g.s*2.6,hh=2+hash(k,tick,34)*g.s*.17;c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.75*(1-transition);c.drawImage(layer,(hash(k,tick,35)-.5)*g.s*.30,0,w,h);c.restore()}}
  c.restore();for(let i=0;i<picks.length;i++){const o=objects[i],b=picks[i],side=max(30,g.s*1.43);b.style.width=side+'px';b.style.height=side+'px';b.style.left=g.cx+o.pos[0]+'px';b.style.top=g.cy-o.pos[1]+'px'}
 }
 function seedParticles(){
  cubes(clock,0,true);dustW=w;dustH=h;dust.width=layer.width;dust.height=layer.height;dc.setTransform(1,0,0,1,0,0);dc.clearRect(0,0,dust.width,dust.height);dc.drawImage(layer,0,0);
  const data=dc.getImageData(0,0,dust.width,dust.height).data,sx=dust.width/w,sy=dust.height/h,step=max(2.6,min(5.2,g.s*.047)),cx=max(2,Math.round(step*sx)),cy=max(2,Math.round(step*sy));
  particles=[];
  for(let yy=0;yy<dust.height;yy+=cy)for(let xx=0;xx<dust.width;xx+=cx){
   const px=min(dust.width-1,xx+Math.floor(cx*.5)),py=min(dust.height-1,yy+Math.floor(cy*.5)),idx=(py*dust.width+px)*4;
   if(data[idx+3]<28&&data[(yy*dust.width+xx)*4+3]<28&&data[(min(dust.height-1,yy+cy-1)*dust.width+min(dust.width-1,xx+cx-1))*4+3]<28)continue;
   const x=px/sx,y=py/sy,r=hash(xx,yy,31),v=hash(xx,yy,33),k=hash(xx,yy,34),bright=(data[idx]+data[idx+1]+data[idx+2])/765;
   let i=0,best=Infinity;centers.forEach((p,j)=>{const d=hypot(g.cx+p[0]-x,g.cy-p[1]-y);if(d<best){best=d;i=j}});
   const p=centers[i],rx=(x-g.cx-p[0])/max(1,g.s),ry=(y-g.cy+p[1])/max(1,g.s),delay=.16+i*.068+clamp(.48+.5*ry)*.70+r*.23;
   particles.push({x,y,xx,yy,cx,cy,delay,removed:false,life:1.45+v*1.5,vx:(rx*1.15+(r-.5)*1.6)*g.s,vy:-g.s*(.45+k*1.62),seed:xx*13+yy*23,size:max(5,min(10,step*(1.2+.40*v))),tint:r>.89?'#d7aeff':bright>.5?'#f1e6ff':'#a39ab3'});
  }
 }
 function binary(t){
  const sx=w/dustW,sy=h/dustH;
  for(const p of particles)if(!p.removed&&t>=p.delay){p.removed=true;dc.clearRect(p.xx,p.yy,p.cx,p.cy)}
  if(t<1.95)c.drawImage(dust,0,0,w,h);
  c.save();c.textAlign='center';c.textBaseline='middle';
  for(const p of particles){const a=t-p.delay;if(a<0)continue;const q=clamp(a/p.life);if(q>=1)continue;
   const curl=sin(p.seed*.017+a*3.3)*min(w,h)*.025*a,px=(p.x+p.vx*a+curl)*sx,py=(p.y+p.vy*a-g.s*a*a*.17)*sy;
   if(px<-30||px>w+30||py<-30||py>h+30)continue;c.globalAlpha=(1-q)**.75;c.fillStyle=p.tint;
   if(q<.42&&p.seed%4===0){c.globalAlpha*=(1-q)*.26;c.fillRect(px,py+2,max(1,p.size*.16),max(2,p.size*.8*q));c.globalAlpha=(1-q)**.75}
   c.font='600 '+p.size+'px monospace';c.fillText(hash(p.seed,Math.floor(a*5))>.5?'1':'0',px,py);
  }c.restore();
 }
 function hands(t,fade=1){
  const q=smooth((t-2.05)/4.55),alpha=smooth((t-1.85)/.9)*fade;if(alpha<=0)return;
  const span=w*.525,hh=min(span*hand.height/hand.width,h*.54),reach=mix(-span*.92,w*.5-span-w*.016,q),cy=h*.48,breathe=sin(t*1.3)*h*.009,approach=sin(q*PI)*h*.04;
  c.save();c.globalAlpha=alpha;c.translate(reach,cy-hh*.40-approach+breathe);c.rotate(.018);c.drawImage(hand,0,0,span,hh);c.restore();
  c.save();c.globalAlpha=alpha;c.translate(w-reach,cy+h*.025-hh*.40+approach-breathe);c.scale(-1,1);c.rotate(-.033);c.drawImage(hand,0,0,span,hh);c.restore();
  if(!reduced){const tick=Math.floor(t*12),power=max(0,sin(t*3.3)-.83)*3.5;if(power>.02)for(let i=0;i<3;i++){const y=cy-hh*.25+hash(i,tick,38)*hh*.58,dy=hash(i,tick,39)*hh*.023+1;c.save();c.beginPath();c.rect(0,y,w,dy);c.clip();c.globalAlpha=alpha*power*.65;c.drawImage(hand,reach+span*.012,cy-hh*.40,span,hh);c.translate(w-reach-span*.008,cy+h*.025-hh*.40);c.scale(-1,1);c.drawImage(hand,0,0,span,hh);c.restore()}}
  const energy=smooth((t-5.1)/1.3)*fade;if(energy>.01){const x=w*.5,y=cy+h*.014,r=min(w,h)*.085;c.save();c.globalAlpha=energy*.55;const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'#e5caff80');v.addColorStop(.15,'#9a5cff33');v.addColorStop(1,'#8751cf00');c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2);c.font='600 '+max(7,min(w,h)*.012)+'px monospace';c.fillStyle='#d8bbff';c.textAlign='center';for(let i=0;i<36;i++){const k=hash(i,3),a=i*2.4+t*.6,rad=r*(.09+.70*k);c.globalAlpha=energy*(.18+.48*k);c.fillText(i%2?'1':'0',x+cos(a)*rad,y+sin(a)*rad*.59)}c.restore()}
 }
 function artScene(t){cinema.draw(c,w,h,t,reduced)}
 function draw(){
  if(dead||!g)return;const t=reduced?0:clock;
  if(phase==='intro'||phase==='ready'){background(t,.18);cubes(t);
   if(!reduced&&sin(t*3.2)>.91){const tick=Math.floor(t*9);c.save();c.globalAlpha=.19;for(let i=0;i<7;i++){const y=hash(i,tick,8)*h;c.fillStyle=i%3?'#9172b7':'#c19cff';c.fillRect(hash(i,tick,9)*w*.7,y,w*(.06+hash(i,tick,10)*.23),1+hash(i,tick,11)*3)}c.restore()}
  }else if(phase==='sequence'){background(t,.78);binary(age);hands(age,1-smooth((age-6.55)/.55));if(age>=6.85){c.save();c.globalAlpha=smooth((age-6.85)/.25);artScene(0);c.restore()}}
  else if(phase==='art'){artScene(reduced?0:age)}
 }
 function showReady(){if(phase!=='intro')return;setStage('ready');go.hidden=false;audio.cue('ready');if(document.activeElement===root||document.activeElement===replay)go.focus({preventScroll:true})}
 function start(){if(phase!=='ready'||go.hidden||dead)return;if(!reduced)seedParticles();go.hidden=true;picks.forEach(b=>b.hidden=true);hover=-1;root.focus({preventScroll:true});audio.cue('break');if(reduced){setStage('art');draw();return}handCue=false;setStage('sequence');draw()}
 function loop(now){raf=0;if(dead||document.hidden)return;const dt=last?min(.10,max(0,(now-last)/1000)):0;last=now;clock+=dt;age+=dt;if((phase==='intro'||phase==='ready')&&clock>=pulseAt){pulseAt=clock+2.7;audio.cue('pulse')}if(phase==='intro'&&age>=START)showReady();if(phase==='sequence'){if(age>=2.05&&!handCue){handCue=true;audio.cue('hands')}if(age>=ART){beatIndex=-1;setStage('art');audio.cue('art')}}if(phase==='art'){const i=Math.floor(age*3.19);if(i!==beatIndex){beatIndex=i;audio.cue('beat',i)}}draw();raf=requestAnimationFrame(loop)}
 function restart(){cancelAnimationFrame(raf);raf=0;last=0;clock=0;pulseAt=.25;hover=-1;particles=[];beatIndex=-1;handCue=false;go.hidden=true;picks.forEach(b=>b.hidden=false);setStage('intro');audio.cue('entry');if(reduced)showReady();draw();if(!reduced&&!document.hidden)raf=requestAnimationFrame(loop)}
 function visibility(){cancelAnimationFrame(raf);raf=0;last=0;audio.visibility();if(!document.hidden&&!reduced&&!dead)raf=requestAnimationFrame(loop)}
 function destroy(){if(dead)return;dead=true;abort.abort();cancelAnimationFrame(raf);audio.destroy();screen.remove();root.classList.remove('violet-active')}
 back.addEventListener('click',onBack,opts);exit.addEventListener('click',onExit,opts);go.addEventListener('click',start,opts);replay.addEventListener('click',restart,opts);mute.addEventListener('click',()=>{sound=!sound;audio.setSound(sound);syncSound();onSound(sound)},opts);window.addEventListener('resize',layout,opts);document.addEventListener('visibilitychange',visibility,opts);
 syncSound();root.classList.add('violet-active');root.append(screen);root.focus({preventScroll:true});layout();restart();
 return {destroy};
};
})();
