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
let etchedCode;
function codeTexture(){
 if(etchedCode)return etchedCode;
 const chars='01.:;~+-=<>[]/xabcdef#',sheet=surface(8*chars.length,40),p=sheet.getContext('2d',{willReadFrequently:true});
 p.font='600 8px monospace';p.textBaseline='top';
 ['#494451',ink[1],ink[2],ink[3]].forEach((v,j)=>{
  p.fillStyle=v;for(let i=0;i<chars.length;i++)p.fillText(chars[i],i*8,j*10)
 });
 const a=surface(576,360),q=a.getContext('2d');
 const source=p.getImageData(0,0,sheet.width,sheet.height),target=q.createImageData(576,360);
 const glyphs=new Uint32Array(source.data.buffer),out=new Uint32Array(target.data.buffer),pixels=target.data;
 for(let y=0;y<45;y++)for(let x=0;x<96;x++){
  const r=hash(x,y,1);if(r<.23)continue;
  const v=hash(x,y,2),cloud=.38+.27*sin(x*.21+y*.19)+.19*cos(y*.31-x*.11);
  const alpha=clamp(.22+cloud*.65+v*.23);
  const sx=8*Math.floor(hash(x,y,3)*chars.length),sy=10*(v>.94?3:v>.74?2:v>.42?1:0);
  for(let j=0,idx=y*8*a.width+x*6,k=sy*sheet.width+sx;j<8;j++,idx+=a.width,k+=sheet.width){
   for(let i=0;i<6;i++){
    out[idx+i]=glyphs[k+i];
    pixels[(idx+i)*4+3]*=alpha;
   }
  }
 }
 q.putImageData(target,0,0);
 return etchedCode=a;
}

// The hands are original hand-drawn vector silhouettes, rasterized into shaded text cells.
function handTexture(right=false){
 const a=surface(520,250),q=a.getContext('2d');
 const shape=new Path2D(right?'M -12 81 C 50 86 98 80 148 73 C 201 65 234 66 274 70 C 330 74 365 81 413 82 L 480 85 Q 509 87 509 96 Q 509 105 481 107 L 413 108 L 345 111 Q 325 112 315 122 Q 302 133 297 150 L 291 184 Q 287 199 275 197 Q 262 196 264 179 L 267 153 Q 258 147 251 158 L 241 189 Q 236 207 223 202 Q 212 198 217 179 L 221 151 Q 206 141 199 157 L 190 178 Q 184 190 173 185 Q 164 180 170 164 L 176 143 Q 152 133 115 136 C 65 140 28 150 -12 153 Z':'M -12 88 C 43 90 87 69 137 57 C 176 48 212 50 244 58 C 282 68 303 76 341 84 L 389 94 C 431 102 456 114 489 123 Q 507 129 503 140 Q 498 150 478 146 L 415 133 L 350 122 Q 327 120 305 116 Q 289 114 286 123 L 303 145 Q 317 160 310 170 Q 303 179 289 168 L 263 145 Q 252 139 249 149 L 262 175 Q 269 190 257 194 Q 246 198 239 183 L 224 159 Q 211 150 207 158 L 212 179 Q 216 193 205 197 Q 193 198 188 184 L 177 161 C 161 145 137 142 111 143 C 71 144 30 156 -12 164 Z');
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
function cinemaRenderer(leftHand,rightHand){
 const raster=surface(1,1),q=raster.getContext('2d',{alpha:false}),mask=surface(1,1),m=mask.getContext('2d',{willReadFrequently:true});
 const chars=' .:;i+01x#%@',tones=['#393241','#62556d','#8f819e','#b6a9c5','#dcd3e5','#f5efff','#8d5cc7','#ba8cf3','#dfbfff'],atlas=surface(chars.length*8,tones.length*12),ac=atlas.getContext('2d');
 ac.font='700 10px monospace';ac.textBaseline='top';for(let c=0;c<tones.length;c++){ac.fillStyle=tones[c];for(let k=0;k<chars.length;k++)ac.fillText(chars[k],k*8+1,c*12)}
 const timeline=[[0,0],[0.79,13],[1.4,19],[1.79,17],[2.29,15],[2.79,17],[3.3,16],[3.8,2],[4.3,9],[4.8,3],[5.31,21],[5.86,20],[6.28,12],[6.8,13],[7.3,16],[7.8,4],[8.3,24],[8.8,5],[9.3,11],[9.8,16],[10.3,21],[10.8,13],[11.3,6],[11.8,7],[12.3,22],[12.8,8],[13.3,14],[13.8,23],[14.3,0],[14.8,17],[15.3,16],[15.8,24],[16.3,2],[16.8,11],[17.3,18],[17.8,0],[18.3,17],[18.8,12],[19.3,16],[19.8,7],[20.3,21],[20.8,5],[21.3,0],[21.8,20],[22.25,0]],total=22.833333;
 const names=['OCULUS','INTERFERENCE','CURSOR','DOPAMINE','WAVE FIELD','PROFILE','VORTEX','ORBITAL','MECHANISM','CODE WINDOWS','FOLDED SPACE','RING','SPECTRUM','CONTACT','NETWORK','MOLECULE','NEURAL SCAN','CORRUPTION','TIMER','STATIC','BLACK','SINGULARITY','TORUS','TYPE SIGNAL','PALM SCAN'];
 let cols=0,rows=0,last=-1,lastShot=-1,maskData;
 function shotAt(time){const t=((time%total)+total)%total;let index=timeline.length-1;while(index>0&&t<timeline[index][0])index--;const start=timeline[index][0],end=timeline[index+1]?.[0]??total;return {k:timeline[index][1],index,t:t-start,life:end-start}}
 function setup(w,h){const nc=w<620?132:w>1500?244:210,nr=min(148,max(42,Math.round(nc*h/w*.68)));if(nc===cols&&nr===rows)return;cols=nc;rows=nr;raster.width=cols*8;raster.height=rows*12;mask.width=cols;mask.height=rows;last=-1;lastShot=-1}
 function makeMask(k){
  m.clearRect(0,0,cols,rows);m.fillStyle='#fff';m.save();m.scale(cols/200,rows/100);
  if(k===2){m.fill(new Path2D('M 86 19 L 86 77 L 99 64 L 112 84 L 121 79 L 108 59 L 129 59 Z'));m.globalCompositeOperation='destination-out';m.fill(new Path2D('M 90 29 L 90 67 L 99 57 L 115 77 L 103 55 L 119 55 Z'));m.globalCompositeOperation='source-over'}
  else if(k===3||k===18||k===23){
   m.font=k===3?'900 32px monospace':k===18?'900 46px monospace':'900 22px monospace';m.textAlign='center';m.textBaseline='middle';
   if(k===3)m.fillText('DOPAMINE',100,49,188);
   else if(k===18)m.fillText('03:07',100,51,180);
   else{m.fillText('SIGNAL // SPACE',100,23,197);m.fillText('DECODE / 0110',100,50,180);m.fillText('UNKNOWN SYSTEM',100,77,197)}
  }else if(k===9||k===14){
   m.lineWidth=.6;m.strokeStyle='#a0a0a0';m.font='5px monospace';m.textBaseline='top';
   const boxes=k===9?[[9,10,82,36],[102,30,85,42],[32,59,81,34]]:[[8,12,25,15],[49,12,28,15],[91,12,28,15],[43,40,28,15],[85,40,28,15],[9,69,27,14],[68,69,30,14],[142,12,49,72]];
   const lines=['const signal = decode();','return packet.read();','kernel: 0x03','await sync(frame);','channel: violet','01011010 / OK'];
   if(k===14){m.beginPath();for(const [x,y,w,h] of boxes.slice(0,-1)){m.moveTo(x+w/2,y+h);m.lineTo(100,49)}m.stroke()}
   boxes.forEach(([x,y,w,h],i)=>{m.strokeRect(x,y,w,h);m.fillStyle='#d7d7d7';for(let j=0;j<Math.floor((h-5)/7);j++)m.fillText(k===9?lines[(j+i)%lines.length]:j===0?'NODE_'+String(i+1).padStart(2,'0'):'0x'+(i*37+j*13).toString(16),x+3,y+3+j*7,w-5)});
  }else if(k===24){
   m.fill(new Path2D('M 81 96 L 77 77 C 70 71 60 64 54 55 L 38 32 Q 34 25 40 22 Q 46 19 50 26 L 70 46 L 68 13 Q 68 5 74 5 Q 81 5 83 14 L 88 43 L 93 5 Q 95 0 101 2 Q 107 3 106 12 L 107 42 L 117 8 Q 120 2 126 6 Q 131 9 129 17 L 122 47 L 139 24 Q 144 19 149 24 Q 154 28 150 35 L 137 62 Q 131 74 118 79 L 116 96 Z'));
   const gr=m.createLinearGradient(60,10,135,92);gr.addColorStop(0,'#dedede');gr.addColorStop(.45,'#777');gr.addColorStop(.8,'#bbb');gr.addColorStop(1,'#333');m.globalCompositeOperation='source-atop';m.fillStyle=gr;m.fillRect(0,0,200,100);m.globalCompositeOperation='source-over';
   m.strokeStyle='#343434';m.lineWidth=1.1;for(const p of ['M 66 56 Q 91 43 125 56','M 78 68 Q 99 52 121 59','M 88 74 Q 100 65 113 67','M 74 19 L 78 31 M 99 15 L 99 32 M 122 21 L 118 35'])m.stroke(new Path2D(p));
  }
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
    else if(k===3||k===9||k===14||k===18||k===23){const ma=maskData[(j*cols+i)*4+3]/255;v=k===3?.15+.34*field*field+.09*sin(y*45-ph*2):k===23?.07+.2*field:.025+.07*field;accent=field>.74?1:0;v=max(v,ma*(.84+.16*r));if(ma>.5)accent=0;if((k===9||k===14)&&ma<.1){v+=.10*bell(sin(xx*53)*5)*r;accent=1}}
    else if(k===24){const idx=(j*cols+i)*4,ma=maskData[idx+3]/255;v=ma*(maskData[idx]/255)*(.55+.45*field)+.1*bell(y*3)*r;accent=ma>.3&&field>.6?1:0;if(ma>.2&&rn>.91)v*=.42}
    else if(k===15){
     const angle=ph*.72,nodes=[[0,-.69,.09],[-.26,-.43,.13],[.18,-.25,.12],[-.02,-.02,.11],[.34,.07,.10],[-.28,.22,.14],[.04,.4,.11],[.29,.55,.10],[-.10,.71,.08],[-.42,-.04,.07],[.48,-.35,.065]],p=nodes.map(([x,y,r])=>[x*cos(angle)-y*sin(angle)*.32,y+x*sin(angle)*.35,r]);
     for(let j=1;j<p.length;j++){const A=p[j],B=p[Math.max(0,j-1)],dx=B[0]-A[0],dy=B[1]-A[1],den=dx*dx+dy*dy||1,u=clamp(((xx-A[0])*dx+(y-A[1])*dy)/den);v=max(v,.26*bell(hypot(xx-A[0]-u*dx,y-A[1]-u*dy)*70))}
     for(let j=0;j<p.length;j++){const [x0,y0,rr]=p[j],dd=hypot(xx-x0,y-y0);if(dd<rr){const zz=Math.sqrt(max(0,1-(dd/rr)**2));const shade=.17+.6*zz+.2*bell((xx-x0+rr*.33)/rr*4)*bell((y-y0+rr*.33)/rr*4);v=max(v,shade);accent=j%3===0?1:0}}
    }else if(k===16){
     const x0=xx*1.06,yy=y*.99,hemL=((x0+.24)/.40)**2+((yy+.18)/.46)**2,hemR=((x0-.24)/.40)**2+((yy+.18)/.46)**2,stem=(x0/.17)**2+((yy-.49)/.29)**2;
     const tissue=min(hemL,hemR,stem),fold=.5+.5*sin(xx*25+sin(y*19+xx*9)*2.4+sin(xx*14-y*19)*1.7);
     if(tissue<1){v=.14+.57*fold*fold+.19*bell((tissue-.82)*12);v*=.8+.2*sin(y*78+ph*7);accent=abs(x0)>.19&&fold>.56?1:0}
     const sweep=-.75+(ph*.7%1.5);v+=.36*bell((y-sweep)*70)*(tissue<1?1:.13);
    }else if(k===17){
     const g=sin((xx+y*.76)*10+ph*.7),p=sin((y-xx*.59)*16+ph*.8),hatch=abs(sin((xx+y)*95));
     v=.10+.24*(.5+.5*g)+.10*hatch;if(g>.52&&p>.22){v=.48+.34*field;accent=1}else if(abs(y)<.09&&abs(x)<.23){v=.08;accent=0}
    }else if(k===19){v=.12+.78*r;accent=(n>.82||x<-.7)&&r>.35?1:0;if(rn>.72)v*=.52}
    else if(k===20){v=0;accent=0}
    else if(k===21){
     const rr=hypot(xx*.82,y*1.32),bend=ang+1.9/(rr+.13)+ph*.7,jet=.5+.5*cos(4*bend+rr*14);
     v=.07+.62*jet**6*exp(-rr*.5)+.51*bell((y-.18*sin(xx*5+ph))*17)*(.45+.55*field);
     if(rr<.18)v=.015;accent=jet>.72?1:0;
    }else if(k===22){
     const rx=xx*1.05,ry=y*1.1,rr=hypot(rx,ry),a=atan2(ry,rx),tube=(rr-.43)/.17;
     if(abs(tube)<1){const z=Math.sqrt(1-tube*tube),rib=.65+.35*cos(a*74+z*12+ph*1.2);v=(.22+.76*z)*rib;accent=r>.91?1:0}
    }else if(k===13){v=0;accent=0}
    else if(k===4){const wave=sin(13*xx+8*y+3*sin(y*4+ph*2)+ph*3),cross=sin(8*xx-15*y+2*sin(xx*6-ph));v=.04+.85*bell(wave*3.8)*(.45+.55*bell(cross*1.3));accent=wave>0&&r>.8?1:0}
    else if(k===5){const idx=(j*cols+max(0,min(cols-1,i+Math.round(drift*cols))))*4,ma=maskData[idx+3]/255;v=ma*(maskData[idx]/255)*(.62+.38*field)+.09*bell((y-.04*sin(x*7+ph))*3)*r;accent=ma>.4&&field>.66?1:0}
    else if(k===6){const bend=ang+2.25/(rad+.13)+ph*.65,spiral=.5+.5*cos(bend*5+rad*16),rings=.5+.5*sin(rad*92-bend*2.9);v=(.12+.87*spiral**4)*(.17+.83*rings**1.8)*exp(-rad*.8)+.46*bell((rad-.24)*45)*(1+.25*cos(ang*7));if(rad<.17)v=.025;accent=spiral}
    else if(k===7){const lim=.66;if(rad<lim){const z=Math.sqrt(max(0,lim*lim-rad*rad)),a=atan2(xx,z)+ph*.56,b=atan2(y,hypot(xx,z)),meridian=bell(sin(a*14)*5),parallel=bell(sin(b*13)*5),cloud=.5+.5*sin(a*8+b*5+sin(b*8)*1.6);v=(.14+.48*cloud+.29*max(meridian,parallel))*(.55+.45*z/lim)+.19*bell((xx+.24)*3)*bell((y+.28)*4);accent=cloud>.66?1:0}v+=.37*bell((rad-lim)*42)}
    else if(k===8){const rr=hypot(xx+.18,y*.97),a=atan2(y,xx+.18)+ph*.6,gear=.44+.07*(cos(a*12)>.1);v=rr>.29&&rr<gear?.75+.16*sin(a*12):.04;v+=.37*bell((rr-.31)*45);if(x>.27){v=.13+.74*bell(sin(y*46+ph*5+xx*6)*3);accent=1}else accent=r>.88?1:0}
    else if(k===10){const z=abs(xx),a=y+.48-z*.94,b=y+.48+z*.98;if(z<.68&&y>-.73&&y<.64-z*.44&&y>-.62+z*.16){const u=abs(sin((a*15+z*2+ph*.28)*PI)),v2=abs(sin((b*13-z*3-ph*.25)*PI));v=(.11+.48*(u>.88||v2>.90)+.32*(u>.88&&v2>.90))*(.58+.42*(1-z/.7));accent=r>.78?1:0}v=max(v,bell(xx*65)*.75*(1-smooth((y-.39)/.28)))}
    else if(k===11){const rr=.61+.045*sin(ang*9+ph*2)+.018*sin(ang*17-ph*3);v=.85*bell((rad-rr)*42)+.24*bell((rad-rr+.055)*20);if(rad<rr)v+=.29*bell(sin((xx+y)*38+ph*2)*5)*(.45+.55*field);accent=1}
    else{const upper=y<.08,h1=.20*sin(xx*13+ph*3)+.11*sin(xx*29-ph*4)+.08*cos(xx*39),h2=.17*sin(xx*19-ph*2)+.08*cos(xx*55+ph*4),bar=hash(i,Math.floor(ph*6),44);v=upper?(.16+.44*field+.22*sin(y*80+xx*6))*(.6+.4*r):(.08+.62*bell((y-.47-h1)*85)+.32*bell((y-.47-h2)*65)+.22*(abs(y-.47)<bar*.31));accent=upper?1:0}
    v=k===20||k===13?0:clamp(max(v,.032+.035*sin(i*.35+j*.19+ph*.6))*(.80+.38*r)*(.93+.07*beat));if(n>.985||rn>.985)v*=.25;if(v<.075)continue;
    const tone=accent>.72&&r>.60?6+min(2,Math.floor(v*3)):min(5,Math.floor(v*6)),ch=max(1,min(chars.length-1,Math.floor(v*(chars.length-1)+n*.65)));q.drawImage(atlas,ch*8,tone*12,8,12,i*8,j*12,8,12);
   }
  }
  q.globalAlpha=.20;q.fillStyle='#030207';for(let y=3;y<raster.height;y+=4)q.fillRect(0,y,raster.width,1);q.globalAlpha=1;return raster;
 }
 function draw(c,w,h,time,reduced){
  const S=shotAt(reduced?.5:time),aw=min(w,h*1.86),ah=min(h,w*.64),x=(w-aw)/2,y=(h-ah)/2;
  c.save();c.fillStyle='#050408';c.fillRect(0,0,w,h);c.translate(x,y);w=aw;h=ah;
  const edge=min(w,h)*.027;
  if(S.k===13){
   const hh=w*.23,span=w*.55,shift=w*mix(.109,.043,clamp(time/total));
   c.save();c.globalAlpha=.95;c.drawImage(leftHand,-span+w*.5-shift,h*.46-hh*.46,span,hh);c.translate(w,0);c.scale(-1,1);c.drawImage(rightHand,-span+w*.5-shift,h*.48-hh*.46,span,hh);c.restore();
   const g=c.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,w*.07);g.addColorStop(0,'#b58cf328');g.addColorStop(1,'#b58cf300');c.fillStyle=g;c.fillRect(w*.43,h*.31,w*.14,h*.30);
  }else if(S.k!==20){
   const img=frame(w,h,time,reduced);c.drawImage(img,0,0,w,h);
   if(!reduced&&(S.t/S.life<.10||S.t/S.life>.92)){const tick=Math.floor(time*24);for(let i=0;i<4;i++){const yy=h*(.16+hash(i,tick,93)*.68),hh=h*(.008+.018*hash(i,tick,81));c.save();c.beginPath();c.rect(0,yy,w,hh);c.clip();c.globalAlpha=.43;c.drawImage(img,(hash(i,tick,82)-.5)*w*.026,0,w,h);c.restore()}}
  }
  if(S.k===17){c.strokeStyle='#b87ce981';c.strokeRect(w*.39,h*.46,w*.22,h*.075);c.font='600 '+max(8,min(14,w*.010))+'px monospace';c.fillStyle='#d1b5f4';c.textAlign='center';c.fillText('SIGNAL ERROR',w*.5,h*.508)}
  if([16,24,21].includes(S.k)){c.strokeStyle='#a68bc04f';c.lineWidth=1;for(let i=0;i<4;i++){const bx=w*(.16+hash(i,S.index)*.58),by=h*(.14+hash(i,S.index,3)*.63);c.strokeRect(bx,by,w*.085,h*.055)}}
  if(S.k!==20){c.fillStyle='#b8a2d4';c.globalAlpha=.68;c.font='600 '+max(8,min(12,w*.009))+'px monospace';c.textAlign='left';c.textBaseline='top';c.fillText('FARLAND // '+names[S.k],edge,edge);c.textAlign='right';c.fillText('SIGNAL_03  /  '+String(S.index+1).padStart(2,'0'),w-edge,h-edge-10);c.globalAlpha=1}
  const v=c.createRadialGradient(w*.5,h*.5,min(w,h)*.21,w*.5,h*.5,max(w,h)*.66);v.addColorStop(0,'#05040800');v.addColorStop(1,'#0504088c');c.fillStyle=v;c.fillRect(0,0,w,h);c.restore();
 }
 return {draw};
}
function audioEngine(enabled){
 let ac,master,buffer,dead=false;const A=window.AudioContext||window.webkitAudioContext;
 function unlock(){if(!enabled||dead||!A)return;try{if(!ac){ac=new A();master=ac.createGain();master.gain.value=.32;master.connect(ac.destination);buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*.42),ac.sampleRate);const d=buffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(hash(i,5,4)*2-1)*(.7+.3*cos(i*.063))}if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});return ac}catch{}}
 function tone(at,f,to,dur,amp,type='sine'){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(max(18,to),at+dur);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.015)}
 function noise(at,f,dur,amp){const o=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();o.buffer=buffer;filter.type='bandpass';filter.frequency.value=f;filter.Q.value=2.7;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amp,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(filter);filter.connect(g);g.connect(master);o.start(at);o.stop(at+dur+.01)}
 function cue(type,i=0){if(!enabled||dead||document.hidden)return;unlock();if(!ac||ac.state!=='running')return;const at=ac.currentTime+.015;try{
  if(type==='type'){noise(at,950+164*i,.026,.039);tone(at,185+i*19,71,.023,.031,'triangle')}
  else if(type==='scan'||type==='bolt'||type==='fault'||type==='recover'||type==='gate'||type==='press'){
   // A moving band of air under the short contacts. Everything follows the
   // Web Audio clock, including the final cut, even if a frame drops.
   function sweep(delay,from,to,length,peak,level){
    const t=at+delay,o=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain();
    o.buffer=buffer;o.loop=true;band.type='bandpass';band.Q.value=1.12;
    band.frequency.setValueAtTime(from,t);band.frequency.exponentialRampToValueAtTime(to,t+length);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+peak);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(band);band.connect(g);g.connect(master);o.start(t);o.stop(t+length);
   }
   if(type==='scan'){
    noise(at,1780,.058,.16);tone(at,384,108,.076,.072,'triangle');
    sweep(.025,132,3140,.88,.598,.155);sweep(.214,4020,810,.84,.473,.074);
    tone(at+.053,75,143,.94,.098);
    for(const [j,t] of [.166,.326,.447,.53,.581].entries())tone(at+t,720+j*134,325+j*108,.052,.021,'triangle');
    tone(at+.638,1126,1114,.455,.043);tone(at+.643,1722,1730,.312,.016);
   }else if(type==='bolt'){
    // Pins give way in sequence, then the heavy bolt strikes its stop.
    noise(at,796,.147,.21);tone(at,258,74,.157,.119,'triangle');
    sweep(.028,2150,362,.314,.149,.192);
    for(const [j,t] of [.048,.139,.203,.243].entries()){
     tone(at+t,767-j*49,205,.058,.052,'triangle');noise(at+t,2910-j*218,.052,.177);
    }
    noise(at+.302,1017,.172,.39);tone(at+.302,168,44,.394,.236);
    tone(at+.308,533,501,.196,.052);noise(at+.35,2543,.062,.146);tone(at+.357,274,75,.093,.081,'triangle');
   }else if(type==='fault'){
    // The same packet sticks, breaks into shorter pieces, then cuts out.
    tone(at,319,67,.271,.098,'triangle');noise(at,1810,.147,.166);
    sweep(.127,154,1619,.641,.585,.236);
    for(const [j,t] of [.083,.248,.383,.49,.576,.64,.687,.722].entries()){
     const d=.092-.008*j;
     tone(at+t,391+j*11,323,d,.041+.011*j,'triangle');noise(at+t,2450,d*.75,.07+.018*j);
    }
    tone(at+.746,227,48,.036,.221);noise(at+.746,990,.03,.32);
   }else if(type==='recover'){
    // Two streams converge into one stable carrier.
    sweep(0,2600,616,.31,.12,.128);
    tone(at,413,957,.179,.056);tone(at+.009,1542,918,.17,.027);
    noise(at+.14,1592,.066,.145);tone(at+.142,942,941,.427,.056);
    tone(at+.159,177,84,.368,.107);tone(at+.21,1891,1884,.283,.017);
   }else if(type==='gate'){
    noise(at,932,.12,.157);tone(at,198,64,.24,.124);
    sweep(.028,336,1850,.48,.22,.088);
    noise(at+.144,2162,.074,.094);tone(at+.155,611,595,.508,.036);tone(at+.157,91,78,.547,.068);
   }else{
    // ENTER bottoms out, rebounds and disappears beneath the portal.
    noise(at,1463,.069,.296);tone(at,349,106,.077,.143,'triangle');tone(at+.013,125,53,.226,.153);
    noise(at+.081,2529,.046,.172);tone(at+.085,490,226,.062,.066,'triangle');
    sweep(.106,148,3040,.732,.572,.31);sweep(.331,1730,131,.527,.411,.38);
    tone(at+.593,95,32,.264,.199);noise(at+.72,708,.128,.27);tone(at+.728,224,76,.123,.103);
   }
  }
  else if(type==='lock'){noise(at,2310,.071,.12);tone(at,i?360:240,i?120:80,.096,.11,'triangle')}
  else if(type==='execute'){noise(at,1100,.13,.23);tone(at,138,32,.6,.28);noise(at+.085,3620,.26,.125)}
  else if(type==='pulse'){tone(at,62,37,.24,.17);tone(at+.23,51,34,.19,.10)}
  else if(type==='beat'){const notes=[48,48,51,43,48,55,46,43],base=440*2**((notes[Math.floor(i/4)%notes.length]-69)/12);if(i%2===0){tone(at,125,43,.18,.23);tone(at+.014,base,base*.98,.24,.105,'triangle')}else{noise(at,1800,.085,.12);tone(at,base*2,base*1.5,.095,.042,'sine')}noise(at+.075,4800,.035,.055);if(i%8===0){tone(at,base*2,base*2.01,.52,.032,'triangle');tone(at,base*2.996,base*3,.48,.022,'sine')}}
  else if(type==='hover'){const f=[260,405,570,335,720,480,195,910][i];for(let k=0;k<2+i%3;k++){noise(at+k*.025,760+i*390+k*240,.048,.10);tone(at+k*.025,f*(1+k*.33),f*.62,.047,.048,i%2?'triangle':'sawtooth')}}
  else if(type==='ready'){noise(at,1850,.17,.17);noise(at+.12,3900,.12,.09);tone(at,460,660,.18,.07,'triangle')}
  else if(type==='break'){noise(at,1050,.38,.20);noise(at+.16,3150,.26,.10);tone(at,133,32,.46,.20);for(let j=0;j<6;j++)tone(at+j*.044,540+j*72,180+j*36,.065,.028,'square')}
  else if(type==='hands'){tone(at,94,61,.75,.07);tone(at+.06,211,119,.62,.033,'triangle')}
  else if(type==='crystal'){
   for(const [i,f] of [659.255,987.77,1318.51].entries())tone(at+i*.3125,f*.999,f,.59,.078-i*.012);
   tone(at,164.81,329.62,.81,.055);tone(at+1.51,493.88,659.25,.34,.038)
  }
  else if(type==='art'){noise(at,1900,.27,.14);tone(at,182,62,.52,.14)}
  else if(type==='contact'){tone(at,115,31,.46,.24);tone(at,760,220,.19,.09,'triangle');noise(at,2700,.24,.14)}
  else if(type==='vortex'){tone(at,98,25,.62,.18);noise(at,460,.39,.13);noise(at+.24,1300,.34,.08)}
  else{noise(at,1320,.21,.12);tone(at,110,43,.38,.12)}
 }catch{}}
 return {cue,unlock,setSound(value){enabled=value;if(value){unlock();if(master)master.gain.setTargetAtTime(.32,ac.currentTime,.025)}else if(master)master.gain.setTargetAtTime(.0001,ac.currentTime,.015)},visibility(){if(ac){if(document.hidden)ac.suspend().catch(()=>{});else if(enabled)unlock()}},destroy(){dead=true;ac?.close().catch(()=>{})}};
}
let visitedWorld=null;
window.createFarlandVioletMode=function({root,lang,reduced,shortcut,colors,initial,geometry,drawScene,themeIds,names,onSelect,sound,onExit,onBack,onSound}){
 const words=labels[lang]||labels.en,screen=document.createElement('section');screen.className='violet-screen';screen.lang=labels[lang]?lang:'en';screen.dir=lang==='fa'?'rtl':'ltr';
 screen.innerHTML='<canvas class="violet-canvas" aria-hidden="true"></canvas><div class="violet-scan" aria-hidden="true"></div><div class="violet-nav"><button type="button" data-violet-back></button><div class="violet-tools"><button type="button" data-violet-mute></button><button type="button" data-violet-replay></button></div></div><div class="violet-signal" aria-hidden="true"><span>FARLAND_GAME / VIOLET</span><span data-violet-channel>CHANNEL_03</span></div><button type="button" class="violet-continue" data-violet-continue hidden><svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="none"><path d="M2.5 6.75 12 1.5l9.5 5.25v10.5L12 22.5l-9.5-5.25ZM2.5 6.75 12 12l9.5-5.25M12 12v10.5"/><path d="M7 9.3v5.3l5 2.8 5-2.8V9.3"/></svg><span data-violet-label></span><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="none"><path d="m12 4 8 8-8 8M20 12H2"/></svg></button><span role="status" aria-live="polite" class="sr" data-violet-status></span>';
 const directMap=['crown','crossing','bridge','chest','chest-locked','hunt','red-water','last-light','rockfall','bridge-return','afterfall','homecoming'].includes(shortcut);
 const $=s=>screen.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false,willReadFrequently:directMap});if(!c)return null;
 const refParams=new URLSearchParams(location.search);
 const reference=refParams.get('violetAudio')==='local'||refParams.get('violetReference')==='local'?
  window.FarlandVioletV7?.createReference(screen,lang,()=>sound):null;
 // Decode during the lead-in. Unlock the Web Audio context on the user's
 // gesture, not when the film starts several seconds later.
 const filmDuration=window.FarlandVioletCinema?.duration||22.833333;
 const sources=['mp3','m4a'].map(ext=>new URL('assets/violet/reference-soundtrack.'+ext+'?v=2',document.baseURI).href);
 const track=new Audio();track.preload='auto';track.loop=false;track.muted=!sound;track.volume=.74;
 let musicContext,decoded,decoding=false,source,gain,startedAt=0,bufferStalled=false;
 let meter=null,meterData=null;
 let driver='',trackRequest=0,mediaIndex=0,playhead=0,stalledAt=0;
 const retryTrack=document.createElement('button');retryTrack.type='button';retryTrack.hidden=true;retryTrack.className='violet-retry';
 retryTrack.textContent=lang==='fa'?'پخش موسیقی':'Play soundtrack';
 retryTrack.setAttribute('aria-label',retryTrack.textContent);$('.violet-tools').append(retryTrack);
 function inFilm(){return !dead&&!document.hidden&&phase==='art'&&!reference?.ready()}
 async function preloadTrack(){
  if(!sound||dead||reference?.ready())return;
  musicContext=audio.unlock()||musicContext;
  if(decoded||decoding)return;
  if(!musicContext?.decodeAudioData||typeof fetch!=='function'){
   if(!track.src)track.src=sources[0];
   return;
  }
  decoding=true;
  for(const url of sources){
   try{
    const response=await fetch(url,{signal:abort.signal});
    if(!response.ok)continue;
    const data=await musicContext.decodeAudioData(await response.arrayBuffer());
    if(dead)return;
    if(!data?.duration)continue;
    decoded=data;break;
   }catch{if(dead)return}
  }
  decoding=false;
  // A late download can still recover in sync without restarting the film.
  if(decoded&&sound&&inFilm()&&(!driver||(driver==='media'&&(track.paused||track.readyState<2))))playTrack()
 }
 function stopTrack(reset=true){
  trackRequest++;driver='';track.pause();
  if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}
  if(meter){meter.disconnect();meter=null;meterData=null}
  if(gain){gain.disconnect();gain=null}
  if(reset)try{track.currentTime=0}catch{}
  retryTrack.hidden=true;
 }
 function offerRetry(){
  if(!inFilm())return;
  stopTrack(false);
  if(sound){retryTrack.hidden=false;status.textContent=lang==='fa'?'برای پخش موسیقی دکمه را بزنید.':'Select Play soundtrack.'}
 }
 function seekTrack(){
  if(driver!=='media')return;
  try{track.currentTime=Number.isFinite(track.duration)?playhead*track.duration/filmDuration:playhead}catch{}
 }
 function mediaFailure(error){
  if(!inFilm()||driver!=='media')return;
  if(error?.name!=='NotAllowedError'&&mediaIndex+1<sources.length)playMedia(mediaIndex+1);
  else offerRetry()
 }
 function playMedia(index=0){
  stopTrack(false);driver='media';mediaIndex=index;stalledAt=age;
  const token=trackRequest;
  try{
   if(track.src!==sources[index]||track.error){track.src=sources[index];track.load()}
   track.muted=!sound;seekTrack();
   track.play()?.catch(error=>{if(token===trackRequest)mediaFailure(error)})
  }catch(error){mediaFailure(error)}
 }
 function playTrack(reset=false){
  if(!inFilm())return;
  if(reset){playhead=0;bufferStalled=false}
  if(!decoded||!sound||bufferStalled||musicContext?.state==='closed'){playMedia();return}
  stopTrack(false);stalledAt=age;
  try{
   source=musicContext.createBufferSource();source.buffer=decoded;
   gain=musicContext.createGain();gain.gain.value=.74;source.connect(gain);gain.connect(musicContext.destination);
   // The speaker's small level light measures the live output after mute/gain.
   if(musicContext.createAnalyser){
    try{
     meter=musicContext.createAnalyser();meter.fftSize=512;
     meterData=new Uint8Array(meter.fftSize);gain.connect(meter)
    }catch{meter=null;meterData=null}
   }
   const offset=playhead*decoded.duration/filmDuration,now=musicContext.currentTime,token=trackRequest;
   startedAt=now-offset;driver='buffer';
   source.onended=()=>{if(token===trackRequest&&inFilm())finishArt()};
   source.start(now,offset)
  }catch{bufferStalled=true;playMedia()}
 }
 function musicProgress(){
  if(!sound)return 0;
  const playing=driver==='buffer'?musicContext.state==='running':driver==='media'&&!track.paused&&!track.muted;
  return playing?clamp(playhead/filmDuration):0
 }
 let nextLevel=-1;
 function showLevel(active){
  if(active&&playhead<nextLevel&&playhead>=nextLevel-.09)return;
  nextLevel=playhead+.065;
  if(!active||!meter){mute.style.setProperty('--level','0');return}
  meter.getByteTimeDomainData(meterData);
  let sum=0;
  for(let i=0;i<meterData.length;i++){const n=meterData[i]-128;sum+=n*n}
  const volume=clamp(Math.sqrt(sum/meterData.length)/52);
  mute.style.setProperty('--level',volume.toFixed(2))
 }
 function enterArt(){
  setStage('art');playhead=0;stalledAt=0;progressStatus.hidden=false;tension?.stop();reference?.play();
  if(!reference?.ready())playTrack(true)
 }
 function advanceTrack(dt){
  if(reference?.ready()&&driver)stopTrack();
  if(driver){
   const buffered=driver==='buffer';
   if(!buffered&&track.ended){finishArt();return}
   const position=buffered?(musicContext.currentTime-startedAt)*filmDuration/decoded.duration:
    Number.isFinite(track.duration)&&track.duration>0?track.currentTime*filmDuration/track.duration:track.currentTime;
   if(position>playhead){playhead=min(position,filmDuration);stalledAt=age}
   else if(age-stalledAt>(buffered?1:2.5)){
    if(buffered){bufferStalled=true;playMedia()}
    else if(!bufferStalled&&sound&&decoded&&musicContext.state==='running')playTrack();
    else mediaFailure();
   }
  }else playhead=min(filmDuration,playhead+dt);
  if(playhead>=filmDuration)finishArt()
 }
 const layer=surface(1,1),cc=layer.getContext('2d');if(!cc)return null;
 const texture=codeTexture(),audio=audioEngine(sound),abort=new AbortController(),opts={signal:abort.signal};
 const finaleAPI=window.FarlandVioletFinale;
 let hand,rightHand,cinema,finale,finalSound,finalStarted=false,hitPlayed=false;
 // Shortcuts and the second passage never allocate the hand rasters or dust.
 function prepareHands(){
  if(cinema)return;
  const art=window.FarlandVioletCinema,hands=art?.makeHands();
  hand=hands?.[0]||handTexture(false);rightHand=hands?.[1]||handTexture(true);
  cinema=art?art.create(hand,rightHand):cinemaRenderer(hand,rightHand);
  finale=finaleAPI?.create({left:hand,right:rightHand});
  finalSound=finaleAPI?.createSound(sound)
 }
 const progressStatus=document.createElement('div');progressStatus.className='sr';progressStatus.setAttribute('role','progressbar');progressStatus.setAttribute('aria-label',lang==='fa'?'آماده‌سازی نمای بعدی':'Preparing next scene');progressStatus.setAttribute('aria-valuemin','0');progressStatus.setAttribute('aria-valuemax','100');progressStatus.hidden=true;screen.append(progressStatus);
 const fxSound=window.FarlandVioletFX?.createSound(sound),tension=window.FarlandVioletV7?.createTension(sound);
 const go=$('[data-violet-continue]'),back=$('[data-violet-back]'),mute=$('[data-violet-mute]'),replay=$('[data-violet-replay]'),status=$('[data-violet-status]'),channel=$('[data-violet-channel]');
 back.textContent=words[0];replay.textContent=words[4];
 replay.title=words[4];replay.setAttribute('aria-label',words[4]);
 back.setAttribute('aria-label',words[0]);$('[data-violet-label]').textContent=words[1];go.setAttribute('aria-label',words[1]);
 let w=1,h=1,raf=0,last=0,age=0,clock=0,phase='',dead=false,hover=-1,g,centers=[],handCue=false;
 const START=.78,ART=7.1;
 // Download the world only on a Violet playthrough. Generate its textures
 // during the black Loading sequence, keeping the music clock independent.
 let choice=null,transmission=null;
 // The soundtrack runs on the same 16–30 second timeline as the key.
 // Media playback preserves pitch as the tempo follows the length of the cut.
 let keyScore=null;
 function scoreKeyFilm(seconds){
  const music=new Audio(),rate=22/seconds;
  let disposed=false,blocked=false,prompt=null,request=0,nextCheck=.55;
  music.preload='auto';music.volume=.56;music.preservesPitch=true;
  music.defaultPlaybackRate=rate;music.playbackRate=rate;
  function dismiss(){
   if(blocked)last=0;
   blocked=false;
   prompt?.remove();prompt=null;
  }
  function askForSound(){
   if(disposed||prompt||!sound)return;
   blocked=age<.75;
   prompt=document.createElement('button');
   prompt.type='button';prompt.className='violet-play-score';
   prompt.setAttribute('aria-label',retryTrack.textContent);
   prompt.innerHTML='<svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true"><circle cx="48" cy="48" r="43" stroke="#d4a6ff" stroke-opacity=".44"/><circle cx="48" cy="48" r="37" fill="#120b25" fill-opacity=".94" stroke="#e1c9ff"/><path d="M34 35L54 48 34 61Z" fill="#f2e4ff"/><path d="M56 41q6 7 0 14M61 36q10 12 0 24" stroke="#ce9cff" stroke-width="2.4" stroke-linecap="round"/></svg>';
   prompt.classList.toggle('compact',!blocked);
   prompt.onclick=()=>{audio.unlock();dismiss();resume(true);root.focus({preventScroll:true})};
   screen.append(prompt);
   if(blocked)prompt.focus({preventScroll:true});
  }
  function align(){
   if(!music.readyState||disposed||blocked||document.hidden||!sound)return;
   const at=age*rate,seekable=music.seekable;
   // On servers without byte ranges an out-of-range seek can restart the
   // track. Let the local media clock run until the position is available.
   if(music.seeking||at>=21.9||abs(music.currentTime-at)<.32)return;
   for(let i=0;i<seekable.length;i++){
    if(at>=seekable.start(i)&&at<seekable.end(i)){music.currentTime=at;break}
   }
  }
  function resume(gesture=false){
   if(disposed||!sound||document.hidden||age>=seconds||blocked)return;
   const ticket=++request;
   music.playbackRate=rate;
   align();
   music.play().catch(err=>{
    if(ticket!==request||disposed||!sound||document.hidden)return;
    if(err.name==='NotAllowedError'&&!gesture)askForSound();
   });
  }
  music.onplaying=()=>{if(!disposed){mute.dataset.music='playing';align()}};
  music.onerror=()=>{dismiss();delete mute.dataset.music};
  music.src='assets/violet/key-ascent39.mp3';
  if(sound)resume();
  return {
   get waiting(){return blocked},
   tick(){
    if(blocked||!sound||music.paused||age<nextCheck)return;
    nextCheck=age+.85;align()
   },
   sync(){
    if(!sound||document.hidden){
     if(!sound)dismiss();
     request++;music.pause();delete mute.dataset.music
    }else resume()
   },
   destroy(){
    disposed=true;request++;dismiss();delete mute.dataset.music;
    music.onplaying=music.onerror=null;music.pause();music.removeAttribute('src');music.load()
   }
  }
 }
 function startKeyFilm(module){
  transmission=module.makeReturnFilm(screen,canvas,lang,reduced,modest,audio.cue);
  age=0;last=0;
  keyScore=scoreKeyFilm(transmission.seconds);
  audio.cue('vortex')
 }

 let grove=null,worldModule=null,worldJobs=null,attempt=0,worldReady=false;
 function fetchWorld(){
  if(!worldModule)worldModule=import('./grove.mjs?v=50').then(module=>visitedWorld=module).catch(error=>{
   console.warn('Violet forest unavailable',error);worldModule=null;return null
  });
  return worldModule
 }
 function clearChoice(){choice?.remove();choice=null}
 function clearTransmission(){keyScore?.destroy();keyScore=null;transmission?.destroy();transmission=null}
 function unloadWorld(){
  clearChoice();clearTransmission();
  attempt++;grove?.destroy();grove=null;worldJobs=null;worldReady=false;
  screen.querySelector('.grove-error')?.remove()
 }
 function unavailable(){
  unloadWorld();setStage('hold');
  const retry=document.createElement('button');retry.type='button';retry.className='violet-continue grove-error';
  retry.textContent=lang==='fa'?'بارگذاری دوبارهٔ جنگل':'Reload forest';
  retry.addEventListener('click',()=>{const url=new URL(location.href);url.searchParams.set('intro',directMap||shortcut==='keyfilm'?shortcut:'grove');location.replace(url.href)},opts);screen.append(retry)
 }
 const crownedPreview=directMap||['castle','verdict','ruin','abyss','green-bloom','citadel','reckoning'].includes(shortcut);
 let pcPreview=false;
 function loadWorld(directPC=false){
  pcPreview=directPC;
  if(directPC) import('./desktop.mjs?v=50').catch(()=>{});
  setStage('loading');const ticket=++attempt;
  fetchWorld().then(module=>{
   if(dead||ticket!==attempt)return;
   if(!module){unavailable();return}
   // Both routes mount the same world. Only the shortcut borrows the crown.
   const previewCrown=shortcut==='keyfilm'&&!transmission;
   if(previewCrown)startKeyFilm(module);
   worldJobs=module.prepare(pcPreview,!!transmission,previewCrown||crownedPreview||shortcut==='key-warning'&&!!transmission,{w,h,shortcut})
  }).catch(unavailable)
 }
 // Keep the frame already on the canvas behind the inventory. Resize and
 // context recovery can still repaint it. Resume with no elapsed game time.
 function requestPaint(){
  if(dead||phase!=='grove'||document.hidden)return;
  last=0;
  if(!raf)raf=requestAnimationFrame(loop)
 }
 function updateWorld(dt){
  keyScore?.tick();
  if(phase==='loading'&&worldJobs&&!worldReady&&(!transmission||age>1.8)){
   const start=performance.now();
   do{const job=worldJobs.next();if(job.done){worldReady=job.value;worldJobs=null;break}}while(performance.now()-start<(transmission||modest?3:6))
  }
  if(phase==='loading'&&worldReady&&(transmission?transmission.done(age):pcPreview||directMap||age>=finaleAPI.LOADING)){
   clearTransmission();
   setStage('grove');document.documentElement.classList.remove('grove-landing');root.focus({preventScroll:true});
   grove=worldReady.mount({screen,lang,reduced,sound,context:audio.unlock,onExit,onThemes:onBack,requestPaint,
    announce(text){status.textContent=text},
    shortcut:crownedPreview||pcPreview||shortcut==='maze'||shortcut==='pond'||shortcut==='stone'?shortcut:null});worldReady=false;
   last=0;return
  }
  if(phase==='grove')grove.step(dt,w,h)
 }
 function setStage(next){
  if(next==='art'){clearBackdrop();relay=null}
  if(next==='sequence'){dropPlate();photoFrame=-1}
  phase=next;age=0;screen.classList.remove('violet-tools-visible');screen.dataset.stage=next;if(next!=='art')delete mute.dataset.music;channel.textContent=next==='art'?'CHANNEL_03 / DECODED':next==='sequence'?'CHANNEL_03 / TRANSFER':'CHANNEL_03 / SIGNAL';status.textContent=next==='ready'?words[6]:next==='sequence'?words[7]:next==='art'?words[8]:''}
 function syncSound(){
  const speaker='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>';
  mute.innerHTML=speaker+(sound?'<path d="M15 9q3 3 0 6M18 5.7q6 6.3 0 12.6"/>':'<path d="M16 9l6 6m0-6-6 6"/>')+'</svg>';
  mute.setAttribute('aria-label',words[sound?2:3]);mute.title=words[sound?2:3];mute.setAttribute('aria-pressed',String(sound))}
 const picks=themeIds.map((id,i)=>{const b=document.createElement('button');b.type='button';b.className='violet-pick';b.dataset.violetPick=id;b.setAttribute('aria-label',names[i]);b.setAttribute('aria-pressed',String(i===2));
  const enter=()=>{if(phase==='intro'||phase==='ready'){hover=i;audio.cue('hover',i);if(reduced)draw()}};
  const leave=()=>{if(hover===i){hover=-1;if(reduced)draw()}};
  b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')enter()},opts);b.addEventListener('pointerleave',leave,opts);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))enter()},opts);b.addEventListener('blur',leave,opts);
  b.addEventListener('click',()=>{if(phase!=='intro'&&phase!=='ready')return;if(i!==2)onSelect(i);else if(!go.hidden)go.focus({preventScroll:true})},opts);screen.insertBefore(b,go);return b});
 // Cap physical pixels, never the element's size or its coordinate space.
 // Only back off on sustained slow frames. Do not resize a captured finale.
 const modest=(window.navigator?.deviceMemory||8)<=4||(window.navigator?.hardwareConcurrency||8)<=4;
 let tier=modest?1:0,lag=0,lastTier=0;
 function sizeBuffers(){
  const budget=directMap?[1250000,850000,680000]:[1520000,1010000,680000];
  const d=min(2,window.devicePixelRatio||1,Math.sqrt(budget[tier]/(w*h)));
  const cw=Math.ceil(w*d),ch=Math.ceil(h*d);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;clearBackdrop()}
  c.setTransform(cw/w,0,0,ch/h,0,0);
  if(!phase||phase==='intro'||phase==='ready'){
   if(layer.width!==cw||layer.height!==ch){layer.width=cw;layer.height=ch}
   cc.setTransform(cw/w,0,0,ch/h,0,0)
  }
 }
 function budget(now){
  if(tier>=2||!last||reduced||!['ready','sequence','art'].includes(phase))return;
  const gap=now-last;
  if(gap>295||gap<1)return;
  lag=gap>29?lag+1:max(0,lag-2);
  if(lag>=8&&now-lastTier>900){lastTier=now;lag=0;tier++;sizeBuffers()}
 }
 function layout(){
  w=max(1,screen.clientWidth);h=max(1,screen.clientHeight);
  sizeBuffers();clearBackdrop();
  g=geometry();centers=colors.map((_,i)=>[(i%g.cols-(g.cols-1)/2)*g.step,((g.rows-1)/2-Math.floor(i/g.cols))*g.s*2.25,0]);
  const side=max(30,g.s*1.43);
  for(let i=0;i<picks.length;i++){
   // The hit area stays anchored as the cube lifts under the pointer.
   const style=picks[i].style;style.width=style.height=side+'px';
   style.left=g.cx+centers[i][0]+'px';style.top=g.cy-centers[i][1]+'px'
  }
  if(phase)draw()
 }

 // A moving field of backlit points connects all eight cubes. The closest
 // bands respond to the hovered cube and decay as the digits take flight.
 function tidalField(t,factor){
  if(factor<=0)return;
  const span=min(w,h),rows=w<600?12:19,cols=min(150,Math.ceil(w/8));
  const focal=hover>=0?(g.cx+centers[hover][0])/w:.5,cycle=t*2.7;
  const drift=reduced?.28:(t*.38)%1.36-.18;
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<rows;j++){
   const depth=j/(rows-1),near=1-abs(depth*2-1);
   c.beginPath();
   for(let i=0;i<cols;i++){
    const u=i/cols,x=w*(u-.5)*(1+.44*depth)+w*.5,r=x/w;
    if(x<-2||x>w+2)continue;
    const pulse=bell((r-drift)*18)*cos((r-drift)*93);
    const q=sin(r*9.8+cycle*.39+depth*.98)+.62*cos(r*14.1+depth*4.5-cycle*.58);
    const lift=hover>=0?.10*bell((r-focal)*10):0;
    const y=h*.48+span*(.54*(depth-.5)+(.062+.053*near)*q+.056*pulse-lift);
    const size=.6+1.23*near*(.25+.75*hash(j,i,28))+.38*pulse;
    c.rect(x,y,size,size);
   }
   c.globalAlpha=factor*(.09+.49*near*near);
   c.fillStyle=j%4===0?'#d7baff':j%4===1?'#616dff':'#a264fd';c.fill()
  }
  c.restore()
 }
 // Unsplash License (unsplash.com/license), original stills packed for offline display.
 // Ish Consul     https://unsplash.com/photos/r4TgUbVlGqQ
 // Danique Dohmen https://unsplash.com/photos/vkNAZDh50cc
 // Mathias Reding https://unsplash.com/photos/xkBB-yRXwZg
 // Palak Trivedi  https://unsplash.com/photos/hAgwFwSRr1w
 // The first three crops are landscape. The fourth is a portrait in a padded tile.
 const shots=[
  {x:0,y:0,w:1200,h:800,fx:.610,fy:.579,zoom:1.72,strength:.83},
  {x:1200,y:0,w:1200,h:800,fx:.526,fy:.472,zoom:1.10,strength:.68},
  {x:0,y:800,w:1200,h:800,fx:.516,fy:.685,zoom:1.08,strength:.78},
  {x:1516,y:800,w:568,h:800,fx:.50,fy:.562,zoom:.67,strength:.53}
 ];
 const cuts=[0,1,3,2],pause=3.65;
 let stills=null,ground=null,plate=null,preparing=0;
 let nextCut=1.06,slot=0,photoFrame=-1;
 function loadStills(){
  if(stills||reduced||typeof Image!=='function')return;
  const img=new Image();img.decoding='async';
  img.onload=()=>{
   if(dead)return;
   stills=img;
   nextCut=max(nextCut,clock+.18)
  };
  img.src='assets/violet/echoes.webp?v=2'
 }
 function dropPlate(){
  if(preparing)window.cancelIdleCallback?.(preparing);
  preparing=0;plate=null
 }
 function clearBackdrop(){dropPlate();ground=null}
 function preparePhoto(){
  preparing=0;
  if(dead||!stills||document.hidden||phase!=='ready'&&phase!=='intro')return;
  const idx=cuts[slot],s=shots[idx],W=canvas.width,H=canvas.height;
  const surfacePhoto=surface(W,H),q=surfacePhoto.getContext('2d',{alpha:false});
  const portrait=W/H<.94,focusY=portrait&&g.rows>1?.29:.337;
  const width=idx===3?min(H*.74,max(W*s.zoom,H*.54)):max(W*s.zoom,H*(idx===0?1.54:1.07));
  const height=width*s.h/s.w;
  const x=W*.50-width*s.fx,y=H*focusY-height*s.fy;
  q.fillStyle='#000';q.fillRect(0,0,W,H);
  q.drawImage(stills,s.x+3,s.y+3,s.w-6,s.h-6,x,y,width,height);
  // A cold two-tone print. Keep the original texture and the point of focus
  // above the cubes. Do the blend and feather only once before the cut.
  q.globalCompositeOperation='saturation';q.fillRect(0,0,W,H);
  q.globalCompositeOperation='multiply';q.fillStyle='#bfa0ff';q.fillRect(0,0,W,H);
  function feather(gradient,edge){
   gradient.addColorStop(0,'#000');gradient.addColorStop(edge,'#fff');
   gradient.addColorStop(1-edge,'#fff');gradient.addColorStop(1,'#000');
   q.fillStyle=gradient;q.fillRect(0,0,W,H)
  }
  feather(q.createLinearGradient(x,0,x+width,0),idx===3?.21:.13);
  feather(q.createLinearGradient(0,y,0,y+height),idx===2?.063:.12);
  const shade=q.createRadialGradient(W*.5,H*focusY,0,W*.5,H*focusY,max(W,H)*.60);
  shade.addColorStop(0,'white');shade.addColorStop(.36,'#e3e3e3');shade.addColorStop(1,'black');
  q.fillStyle=shade;q.fillRect(0,0,W,H);
  const grad=q.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'#333');grad.addColorStop(focusY,'#fff');
  grad.addColorStop(.52,'#888');grad.addColorStop(.75,'#111');
  q.fillStyle=grad;q.fillRect(0,0,W,H);
  plate={sheet:surfacePhoto,strength:s.strength}
 }
 function makeGround(){
  const W=canvas.width,H=canvas.height,res=W/w;
  const sheet=surface(W,H),q=sheet.getContext('2d',{alpha:false});
  const base=q.createRadialGradient(W*.5,H*.45,0,W*.5,H*.46,max(W,H)*.67);
  base.addColorStop(0,'#25123d');base.addColorStop(.52,'#10071d');base.addColorStop(1,'#030209');
  q.fillStyle=base;q.fillRect(0,0,W,H);
  q.globalAlpha=.20;
  const tw=texture.width*(w<650?.55:.82)*res,th=texture.height*(w<650?.55:.82)*res;
  for(let y=0;y<H;y+=th)for(let x=0;x<W;x+=tw)q.drawImage(texture,x,y,tw,th);
  q.globalAlpha=1;
  const vignette=q.createRadialGradient(W*.5,H*.375,min(W,H)*.14,W*.5,H*.405,max(W,H)*.63);
  vignette.addColorStop(0,'#09021900');vignette.addColorStop(.6,'#0b071739');vignette.addColorStop(1,'#020207ef');
  q.fillStyle=vignette;q.fillRect(0,0,W,H);
  return sheet
 }
 // Only the RAF loop advances the exposure. Repaints on resize or focus do
 // not count as animation frames. No queued timer can fire over the film.
 function advancePhoto(){
  if(!stills||reduced||phase!=='ready'&&phase!=='intro')return;
  if(photoFrame===2){
   dropPlate();photoFrame=-1;slot=(slot+1)%cuts.length;return
  }
  if(photoFrame<0&&clock<nextCut-.88)return;
  if(!plate&&!preparing){
   if(window.requestIdleCallback)preparing=window.requestIdleCallback(preparePhoto,{timeout:480});
   else preparePhoto()
  }
  if(phase!=='ready'||!plate)return;
  if(photoFrame>=0)photoFrame++;
  else if(clock>=nextCut){photoFrame=0;nextCut=clock+pause}
 }
 function paintPhoto(frame){
  // Three frames: a broken scan, one clean exposure, and a displaced tail.
  const map=plate.sheet,alpha=plate.strength*[.76,1,.52][frame];
  const key=slot*5+frame,tear=[1,.15,1.18][frame];
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;
  c.drawImage(map,0,0,w,h);
  c.globalCompositeOperation='source-over';
  for(let i=0;i<12;i++){
   const r=hash(i,key,8),v=hash(i,key,15);
   const y=h*(.065+.54*r),hh=max(1,h*(.002+.04*v*v*tear));
   const slip=w*tear*.19*(hash(key,i,7)-.5);
   const l=max(0,slip),width=w-abs(slip);
   c.globalAlpha=alpha*(.32+.47*tear);
   c.drawImage(map,(l-slip)*map.width/w,y*map.height/h,width*map.width/w,hh*map.height/h,l,y,width,hh);
   c.globalAlpha=alpha*.22*tear;
   c.fillStyle=i%2?'#c27aff':'#74bcff';c.fillRect(w*r*.51,y,w*(.06+.41*v),i%2?1:hh*.31)
  }
  c.restore()
 }
 function background(t){
  if(!ground)ground=makeGround();
  c.drawImage(ground,0,0,w,h);
  if(phase==='ready'&&photoFrame>=0&&plate)paintPhoto(photoFrame);
  if(!reduced){
   const sy=(t*47)%(h+120)-60,scan=c.createLinearGradient(0,sy-38,0,sy+38);
   scan.addColorStop(0,'#b778ff00');scan.addColorStop(.5,'#b778ff12');scan.addColorStop(1,'#b778ff00');c.fillStyle=scan;c.fillRect(0,sy-38,w,76)
  }
 }
 const glass=['#ff365a','#53d9ff','#b45bff','#4cf4a0','#ffdf44','#ff8630','#958fa9','#ff65be'];
 const emit=surface(128,128),ec=emit.getContext('2d'),spread=ec.createRadialGradient(64,64,0,64,64,64);
 [[0,'#fafaff'],[.11,'#cca4ffda'],[.25,'#914ef686'],[.6,'#883dff2e'],[1,'#6d24f000']].forEach(([p,col])=>spread.addColorStop(p,col));
 ec.fillStyle=spread;ec.fillRect(0,0,128,128);
 function gleam(x,y,u,v,alpha){
  c.globalAlpha=clamp(alpha);c.drawImage(emit,x-u,y-v,u*2,v*2)
 }
 // Paths for the violet wordmark. Each stem locks into place across a travelling scan.
 const stems=[
  [[[0,0],[17,26],[34,0]]],[[[2,0],[2,26]]],
  [[[8,0],[25,0],[32,7],[32,19],[25,26],[8,26],[1,19],[1,7],[8,0]]],
  [[[0,0],[0,26],[28,26]]],
  [[[29,0],[0,0],[0,26],[29,26]],[[0,13],[21,13]]],
  [[[0,0],[32,0]],[[16,0],[16,26]]]
 ];
 function inscribe(t){
  const scale=min(2.64,w*.67/240,h*.073/26);
  const cy=max(h<450?72:90,(g.cy-(g.rows===2?1.94:.81)*g.s)*.53);
  if(cy+16*scale>g.cy-g.s*(g.rows===2?1.88:.76))return;
  const left=w/2-120*scale,Y=cy-13*scale;
  c.save();c.globalCompositeOperation='lighter';
  const power=reduced?1:smooth(t/.72);
  gleam(w*.5,cy,scale*174,scale*49,power*.20);
  gleam(w*.5,cy+scale*17,scale*117,scale*1.4,power*.86);
  const glow=reduced?.5:(t*.24)%1.80-.4;
  const dx=left+glow*240*scale;
  gleam(dx,cy+scale*17,scale*18,scale*3,power*.87*bell((glow-.5)*2.3));
  c.translate(left,Y);c.scale(scale,scale);c.lineJoin='bevel';c.lineCap='butt';
  const aa=c.createLinearGradient(0,-1,0,27);
  aa.addColorStop(0,'#cab2ff');aa.addColorStop(.24,'#fffbff');aa.addColorStop(.63,'#eadfff');aa.addColorStop(1,'#a373ff');
  for(let j=0;j<stems.length;j++){
   const phase=reduced?1:smooth((t-j*.058)/.5);
   c.save();c.translate([0,52,76,129,177,224][j]-8,(1-phase)*8);
   c.globalAlpha=phase;
   c.beginPath();
   for(const path of stems[j])for(let n=0;n<path.length;n++)n?c.lineTo(...path[n]):c.moveTo(...path[n]);
   c.lineWidth=2.25;c.strokeStyle=aa;c.stroke();
   c.lineWidth=5.5;c.strokeStyle='#7b42f428';c.stroke();
   c.restore()
  }
  c.restore()
 }
 // One pulse leaves a luminous wake, then splits into the depth field.
 function heartbeat(t,factor){
  const time=reduced?.48:(t/2.52)%1, x0=time*1.5-.24;
  c.save();c.globalCompositeOperation='lighter';
  const y=g.cy+g.s*(g.rows===2?2.00:.96),s=min(h*.046,g.s*.36);
  const amp=u=>.14*bell((u+.081)*62)-.32*bell((u+.028)*112)+1.15*bell(u*165)-.52*bell((u-.02)*158)+.32*bell((u-.072)*62);
  const span=min(768,Math.ceil(w/1.7));
  for(let k=0;k<3;k++){
   c.beginPath();
   for(let i=0;i<=span;i++){
    const z=i/span,u=z-x0,Y=y-s*amp(u)*(1-k*.09)+sin(z*31-t*2.3+k*.8)*s*.054;
    if(i)c.lineTo(w*z,Y);else c.moveTo(w*z,Y)
   }
   c.globalAlpha=factor*(k?.12:.54);c.lineWidth=k?3.5*k:1;c.strokeStyle=k?'#8439ff':'#d4a3ff';c.stroke()
  }
  gleam(x0*w,y-s,16,16,factor*.95);gleam(x0*w,y-s,78,2.2,factor*.8);
  c.restore()
 }
 const diffuse=glass.map(color=>{
  const spot=surface(112,112),q=spot.getContext('2d');
  const ray=q.createRadialGradient(56,56,0,56,56,55.55);
  ray.addColorStop(0,color);ray.addColorStop(.51,color+'68');ray.addColorStop(1,color+'00');
  q.fillStyle=ray;q.fillRect(0,0,112,112);
  return spot
 });
 function projections(t,objects,p){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<objects.length;i++){
   const obj=objects[i],x=g.cx+obj.pos[0],y=g.cy-obj.pos[1],d=obj.s;
   const selected=i===2||i===hover;
   c.globalAlpha=p*(selected?.79:.38);c.drawImage(diffuse[i],x-d*1.25,y-d*1.25,d*2.5,d*2.5);
   const floorY=g.cy-centers[i][1]+g.s*.76;
   c.save();c.translate(x,floorY);c.scale(1,.117);
   c.globalAlpha=p*(selected?.88:.46);c.strokeStyle=glass[i];
   for(let k=0;k<2;k++){
    c.beginPath();c.arc(0,0,(.59-.11*k)*d,0,TAU);c.lineWidth=k?1:2.4;c.stroke();
   }
   c.restore();gleam(x,floorY,d*.82,d*.11,p*(selected?.9:.32));
   if(!selected)continue;
   for(let k=0;k<19;k++){
    const progress=(hash(k,4)+t*(.21+.26*hash(k,2)))%1;
    c.fillStyle='#ddd5ff';c.globalAlpha=p*sin(progress*PI)*.79;
    c.fillRect(x+d*(hash(k,9)-.5)*1.21,floorY-progress*d*2.11,1,1+hash(k,7)*2)
   }
  }
  c.restore()
 }
 // Engrave a cached moving bit texture in each face's own coordinate frame.
 const foil=surface(180,360),pen=foil.getContext('2d');
 pen.font='600 12px monospace';pen.fillStyle='#fff';pen.textAlign='left';
 for(let j=0;j<13;j++)for(let i=0;i<24;i++){
  pen.globalAlpha=.27+.72*hash(i,j,10);
  const v=hash(i,j,9)<.5?'1':'0';
  pen.fillText(v,i*7.5,j*13.85+11);pen.fillText(v,i*7.5,j*13.85+191)
 }
 function facet(f,mid,t,p){
  skinned.push(f);
  const pts=f.points,idx=glass.indexOf(f.color),hue=f.color;
  const selected=idx===2||hover===idx,front=f.n[2]>.72;
  const [A,B,C,D]=pts,boost=selected?.24:0;
  const face=(inset=0)=>{
   cc.beginPath();
   for(let i=0;i<4;i++){
    let x=mix(pts[i][0],mid[0],inset),y=mix(pts[i][1],mid[1],inset);
    if(i)cc.lineTo(x,y);else cc.moveTo(x,y)
   }
   cc.closePath()
  };
  cc.save();face();cc.clip();
  const grad=cc.createLinearGradient(A[0],A[1],C[0],C[1]);
  grad.addColorStop(0,hue);grad.addColorStop(.08,hue+'65');grad.addColorStop(.35,'#0b0920');
  grad.addColorStop(.69,'#16102a');grad.addColorStop(.91,hue+'55');grad.addColorStop(1,hue);
  cc.fillStyle='#05040b';cc.globalAlpha=p*(front?.87:.68);cc.fill();
  cc.globalAlpha=p*.73;cc.fillStyle=grad;cc.fill();
  cc.save();
  cc.transform((C[0]-D[0])/180,(C[1]-D[1])/180,(A[0]-D[0])/180,(A[1]-D[1])/180,D[0],D[1]);
  cc.globalAlpha=p*(front?.35+boost:.32);cc.drawImage(foil,0,(t*23+idx*35)%180,180,180,0,0,180,180);
  const band=cc.createLinearGradient(0,0,90,180),q=.48+.22*sin(t*1.61+idx);
  band.addColorStop(0,'#fff0');band.addColorStop(q-.18,'#fff0');band.addColorStop(q,'#fff6');band.addColorStop(q+.014,'#fff1');band.addColorStop(1,'#fff0');
  cc.fillStyle=band;cc.globalAlpha=p*.69;cc.fillRect(-15,-15,218,218);cc.restore();
  cc.globalCompositeOperation='lighter';cc.globalAlpha=.85*p;cc.strokeStyle=hue;cc.lineWidth=max(2,g.s*.056);face();cc.stroke();
  cc.lineWidth=.75;cc.strokeStyle='#ede7ff';cc.globalAlpha=p*(.37+boost);face(.08);cc.stroke();
  if(front){
   cc.globalAlpha=p*(.62+boost);cc.strokeStyle=hue;face(.22);cc.stroke();
   for(let i=0;i<4;i++){
    cc.beginPath();cc.moveTo(...pts[i]);cc.lineTo(mix(pts[i][0],mid[0],.22),mix(pts[i][1],mid[1],.22));cc.stroke()
   }
  }
  cc.restore();
  cc.save();cc.globalAlpha=p*(.58+boost);cc.strokeStyle='#f9f5ff';cc.lineWidth=selected?1.12:.7;
  face();cc.stroke();cc.restore()
 }
 function cubes(t){
  skinned.length=0;
  const p=reduced?1:smooth(clock/.78),burst=reduced?0:max(0,sin(t*3.2+.2)-.87)*3.3;
  const y0=max(0,Math.floor(g.cy-g.s*(g.rows===2?2.78:1.67))),y1=min(h,Math.ceil(g.cy+g.s*(g.rows===2?2.78:1.67)));
  cc.clearRect(0,y0,w,y1-y0);
  const objects=colors.map((color,i)=>{const a=initial[i]||{pos:centers[i],scale:1,lift:0},b=centers[i],active=hover===i,disrupt=burst*(hash(i,Math.floor(t*12),4)-.5);return {pos:[mix(a.pos[0],b[0],p)+disrupt*g.s*.13,mix(a.pos[1]+a.lift,b[1]+(active?g.s*.13:0),p)+(reduced?0:sin(t*1.9+i*2.2)*g.s*.055),0],a:[.30+p*.09*sin(t+i),-.39+p*.155*cos(t*1.2+i),disrupt*.035],s:g.s*mix(a.scale,active?1.15:1,p),color:glass[i],local:1,priority:active?1:0}});
  projections(t,objects,p);heartbeat(t,p);inscribe(t);
  drawScene(objects,g.cx,g.cy,cc,(f,mid)=>facet(f,mid,t,p),p===1);
  const sy=layer.height/h,sh=(y1-y0)*sy;
  c.drawImage(layer,0,y0*sy,layer.width,sh,0,y0,w,y1-y0);
  if(!reduced&&burst>.05){
   const tick=Math.floor(t*12);c.save();c.globalAlpha=.75;
   for(let k=0;k<5;k++){
    const yy=g.cy-g.s*1.3+hash(k,tick,33)*g.s*2.6,hh=2+hash(k,tick,34)*g.s*.17;
    c.drawImage(layer,0,yy*sy,layer.width,hh*sy,(hash(k,tick,35)-.5)*g.s*.30,yy,w,hh)
   }
   c.restore()
  }
 }

 // Keep the last projected quads. Transfer begins from those exact facets,
 // with no screen-sized getImageData or redraw on the click.
 const skinned=[];
 let relay=null;
 // The first scan etches the same geometry later cut into outgoing code.
 function etchGlass(t){
  c.save();c.globalCompositeOperation='lighter';
  for(const f of skinned){
   const i=glass.indexOf(f.color),p=(t-.034*abs(i-2))/.56;
   if(p<=0||p>=1||f.n[2]<.72)continue;
   const [A,B,C,D]=f.points;
   const x0=mix(D[0],A[0],p),y0=mix(D[1],A[1],p);
   const x1=mix(C[0],B[0],p),y1=mix(C[1],B[1],p),a=sin(p*PI);
   gleam((x0+x1)*.5,(y0+y1)*.5,g.s*.76,g.s*.27,a*.64);
   c.globalAlpha=a;c.strokeStyle='#fff4ff';c.lineWidth=1.45;
   c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
   c.globalAlpha=.82*a;c.fillStyle=glass[i];
   for(let k=0;k<13;k++){
    const u=(k+.5)/13,len=hash(i,k)*g.s*.25;
    c.fillRect(mix(x0,x1,u),mix(y0,y1,u)-len,1,len)
   }
  }
  c.restore()
 }
 function seedParticles(){
  relay=null;
  const s=g.s,count=s<67?6:9;
  if(!(s>0))return;
  const inks=['#ff7f94','#83edff','#d9aaff','#8affc6','#ffea79','#ffb272','#c0bfd6','#ff99e3','#f5f0ff','#b789ff','#966bea'];
  // The small beveled numerals match the angles in VIOLET. Rasterize once.
  const type=inks.map(color=>{
   const sheet=surface(40,24),q=sheet.getContext('2d');
   q.beginPath();q.strokeStyle=color;q.lineJoin='round';q.lineWidth=2.5;
   q.moveTo(6,8);q.lineTo(8,5);q.lineTo(12,5);q.lineTo(14,8);
   q.lineTo(14,16);q.lineTo(12,19);q.lineTo(8,19);q.lineTo(6,16);q.closePath();
   q.moveTo(26,8);q.lineTo(30,5);q.lineTo(30,19);q.moveTo(26,19);q.lineTo(34,19);q.stroke();
   return sheet
  });
  const lanes=[];
  for(let i=0;i<8;i++){
   const faces=skinned.filter(f=>f.color===glass[i]);
   if(!faces.length)continue;
   const pts=faces.flatMap(f=>f.points),xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);
   const l=Math.floor(min(...xx))-2,b=Math.floor(min(...yy))-2;
   const width=Math.ceil(max(...xx))-l+2,height=Math.ceil(max(...yy))-b+2;
   const x=l+width*.5,y=b+height*.5;
   const sx=layer.width/w,sy=layer.height/h,plate=surface(Math.ceil(width*sx),Math.ceil(height*sy)),brush=plate.getContext('2d');
   brush.drawImage(layer,l*sx,b*sy,width*sx,height*sy,0,0,plate.width,plate.height);
   const dir=(g.rows>1?i<4:x<w*.5)?-1:1,start=.18+i*.076;
   const bits=[],wire=new Path2D();
   for(const f of faces){
    const [A,B,C,D]=f.points;
    wire.moveTo(...A);wire.lineTo(...B);wire.lineTo(...C);wire.lineTo(...D);wire.closePath();
    // Use a sparser grid for foreshortened top and side faces.
    const nx=max(2,Math.round(count*hypot(B[0]-A[0],B[1]-A[1])/s));
    const ny=max(2,Math.round(count*.75*hypot(D[0]-A[0],D[1]-A[1])/s));
    for(let j=0;j<ny;j++)for(let k=0;k<nx;k++){
     const u=(k+.5)/nx,v=(j+.5)/ny;
     const px=mix(mix(A[0],B[0],u),mix(D[0],C[0],u),v);
     const py=mix(mix(A[1],B[1],u),mix(D[1],C[1],u),v);
     const a=hash(i,bits.length,3),r=hash(i,bits.length,8),d=hash(i,bits.length,12);
     const scan=.5-dir*(py-y)/height,open=start+.46*scan;
     const edge=!j||!k||j===ny-1||k===nx-1;
     const lift=open+.165+.23*scan+.16*a,land=2.57+scan*.86+.72*r+.058*i;
     bits.push({px,py,open,lift,land,rate:1/(land-lift),
      weight:(edge?.98:.55)*(.63+.37*a),size:max(7,s/count)*(edge?1.32:1.09),
      a,d,seed:bits.length,theta:TAU*r,bright:d>.86})
    }
   }
   lanes.push({i,start,plate,wire,dir,x,y,l,b,width,height,bits})
  }
  relay={w,h,s,type,lanes,rows:g.rows}
 }
 function binary(t){
  if(!relay)return;
  if(t>4.6){relay=null;return}
  const {w:W,h:H,s,lanes,type}=relay,S=min(W,H),X=W*.5,Y=H*.46;
  // Land the data on the moving fingertips. The turn through the centre
  // shares a tangent between both halves of each cubic.
  const q=smooth((t-1.85)/4.59);
  const pose=window.FarlandVioletCinema?.handPose?.(W,H,0,q);
  const gap=pose?.gap??mix(.55*W,.109*W,q),rise=pose?.rise??gap*.18;
  c.save();c.scale(w/W,h/H);c.globalCompositeOperation='lighter';
  for(const lane of lanes){
   const {i,start,plate,wire,dir,x,y,l,b,width,height,bits}=lane;
   const elapsed=t-start,phase=elapsed/.46;
   // A traveling light cut replaces glass with a brief wire silhouette.
   if(phase<1){
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    const keep=1-max(0,phase),src=dir===-1?1-keep:0;
    c.drawImage(plate,0,src*plate.height,plate.width,keep*plate.height,l,b+src*height,width,height*keep);
    c.globalCompositeOperation='lighter'
   }
   if(phase<0)continue;
   if(elapsed<1){
    const a=clamp(1.5-elapsed*1.7);
    c.globalAlpha=.67*a;c.lineWidth=1;c.strokeStyle=glass[i];c.stroke(wire);
    if(phase<1){
     const cut=y-dir*(phase-.5)*height,k=sin(phase*PI);
     gleam(x,cut,width*.91,s*.20,k*.82);
     c.fillStyle=glass[i];c.globalAlpha=.75*k;c.fillRect(l,cut-1,width,2);
     c.fillStyle='#f9efff';c.fillRect(l,cut-.5,width,1);
     const head=x+width*.42*sin(phase*PI*2);
     gleam(head,cut,s*.19,s*.19,k);gleam(head,cut,s*.7,2,k)
    }
   }
   const f=relay.rows===2?(i%4)/3:abs(i-3.5)/3.5;
   const endX=X-dir*gap,endY=Y-dir*rise;
   const reach=W*(.084+.17*f),heightArc=min(H,W*1.31),lift=heightArc*(.12+.24*f),arc=heightArc*(.27+.23*(1-f));
   const curl=dir*(.33+.38*f)*s;
   const A=x+curl,B=y+dir*lift,C=X+dir*reach,D=Y+dir*arc;
   const E=2*X-C,F=2*Y-D,G=endX+dir*gap*.27,J=endY-dir*heightArc*(.09+.24*f);
   // Thin filaments keep the direction of travel legible at low frame rates.
   const from=clamp((t-start-.97)/2.6),to=clamp((t-start-.32)/1.92);
   if(from<to){
    c.beginPath();
    for(let k=0;k<=26;k++){
     const p=mix(from,to,k/26),half=p<.5,v=half?p*2:p*2-1,u=1-v;
     const u3=u*u*u,u2=3*u*u*v,v2=3*u*v*v,v3=v*v*v;
     const px=half?u3*x+u2*A+v2*C+v3*X:u3*X+u2*E+v2*G+v3*endX;
     const py=half?u3*y+u2*B+v2*D+v3*Y:u3*Y+u2*F+v2*J+v3*endY;
     if(k)c.lineTo(px,py);else c.moveTo(px,py)
    }
    c.lineWidth=1;c.globalAlpha=min(.24,(to-from)*.8);c.strokeStyle=t<2?glass[i]:'#b783ff';c.stroke()
   }
   for(const bit of bits){
    if(t<bit.open||t>=bit.land)continue;
    const p=max(0,(t-bit.lift)*bit.rate),half=p<.5;
    const v=half?p*2:p*2-1,u=1-v;
    const u3=u*u*u,u2=3*u*u*v,v2=3*u*v*v,v3=v*v*v;
    const bend=sin(p*TAU),z=bit.theta+p*TAU*1.7;
    const spread=bend*s*(.13+.43*bit.d);
    const px=(half?u3*bit.px+u2*A+v2*C+v3*X:u3*X+u2*E+v2*G+v3*endX)+spread*cos(z);
    const py=(half?u3*bit.py+u2*B+v2*D+v3*Y:u3*Y+u2*F+v2*J+v3*endY)+spread*sin(z);
    const fil=bit.bright,depth=cos(z)*bend,size=bit.size*(1+depth*.27+(fil?.59:.08)*abs(bend));
    const pal=p<.34+.12*bit.a?i:fil?8:bit.a<.4?10:9;
    const alpha=clamp((bit.weight+.13*depth)*(1-smooth((p-.91)/.09))*(1-.57*bell((p-.5)*13)));
    const code=hash(i,bit.seed,Math.floor(p*6))>.5?1:0;
    c.globalAlpha=alpha;c.drawImage(type[pal],code*20,0,20,24,px-size*.42,py-size*.5,size*.84,size);
    if(fil&&bit.a>.78&&p>.05)gleam(px,py,size*1.55,size*1.55,alpha*.52)
   }
  }
  const flare=smooth((t-1.38)/.69)*(1-smooth((t-2.42)/.53));
  if(flare>.001){
   c.strokeStyle='#bd91fc';c.lineWidth=.8;
   for(let j=0;j<3;j++){
    const r=S*(.041+.012*j),tilt=-.82+.16*sin(5*t+.8*j),a=t*5.5+2.09*j;
    c.globalAlpha=flare*(.42-.10*j);
    c.beginPath();c.ellipse(X,Y,r,r*.42,tilt,a,a+PI*1.48);c.stroke()
   }
   gleam(X,Y,S*.195,S*.135,flare*.55);
   gleam(X,Y,S*.32,S*.006,flare*.96);
   gleam(X,Y,S*.033,S*.033,flare)
  }
  c.restore()
 }

 function hands(t,fade=1){
  if(finale?.approach){finale.approach(c,w,h,t,fade);return}
  const q=smooth((t-2.05)/4.55),alpha=smooth((t-1.85)/.9)*fade;if(alpha<=0)return;
  const span=w*.525,hh=min(span*250/520,h*.54),reach=mix(-span*.92,w*.5-span*.961-w*.109,q),cy=h*.48,breathe=sin(t*1.3)*h*.005,approach=sin(q*PI)*h*.04;
  c.save();c.globalAlpha=alpha;c.translate(reach,cy-hh*.56-approach+breathe);c.rotate(.018);c.drawImage(hand,0,0,span,hh);c.restore();
  c.save();c.globalAlpha=alpha;c.translate(w-reach,cy-hh*.37+approach-breathe);c.scale(-1,1);c.rotate(-.033);c.drawImage(rightHand,0,0,span,hh);c.restore();
  if(!reduced){const tick=Math.floor(t*12),power=max(0,sin(t*3.3)-.83)*3.5;if(power>.02)for(let i=0;i<3;i++){const y=cy-hh*.25+hash(i,tick,38)*hh*.58,dy=hash(i,tick,39)*hh*.023+1;c.save();c.beginPath();c.rect(0,y,w,dy);c.clip();c.globalAlpha=alpha*power*.65;c.drawImage(hand,reach+span*.012,cy-hh*.40,span,hh);c.translate(w-reach-span*.008,cy+h*.025-hh*.40);c.scale(-1,1);c.drawImage(rightHand,0,0,span,hh);c.restore()}}
  if(!reduced){const scan=(t*.36)%1,yy=cy-hh*.56+hh*scan;c.save();c.beginPath();c.rect(0,yy,w,max(2,hh*.025));c.clip();c.globalAlpha=alpha*.22;c.drawImage(hand,reach+w*.0018,cy-hh*.56-approach+breathe,span,hh);c.translate(w,0);c.scale(-1,1);c.drawImage(rightHand,reach+w*.0018,cy-hh*.37+approach-breathe,span,hh);c.restore()}
  const energy=smooth((t-5.1)/1.3)*fade;if(energy>.01){const x=w*.5,y=cy+h*.014,r=min(w,h)*.085;c.save();c.globalAlpha=energy*.55;const v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,'#e5caff80');v.addColorStop(.15,'#9a5cff33');v.addColorStop(1,'#8751cf00');c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2);c.font='600 '+max(7,min(w,h)*.012)+'px monospace';c.fillStyle='#d8bbff';c.textAlign='center';for(let i=0;i<52;i++){const k=hash(i,3),a=i*2.4+t*.6,rad=r*(.09+.70*k);c.globalAlpha=energy*(.18+.48*k);c.fillText(i%2?'1':'0',x+cos(a)*rad,y+sin(a)*rad*.59)}c.restore()}
 }
 function artScene(t){if(!reference?.draw(c,w,h))cinema.draw(c,w,h,t,reduced)}
 function finishArt(){if(phase!=='art'||finalStarted||!finale)return;finalStarted=true;playhead=filmDuration;progressStatus.setAttribute('aria-valuenow','100');progressStatus.hidden=true;finale.captureContact(canvas,w,h);stopTrack(false);reference?.stop();reduced?loadWorld():setStage('contact');hitPlayed=false;if(!reduced)finalSound?.play('approach');if(reduced&&!raf)raf=requestAnimationFrame(loop)}
 function draw(){
  if(dead||!g)return;const t=reduced?0:clock;
  if(phase==='intro'||phase==='ready'){background(t);tidalField(t,.66);cubes(t);if(!reduced&&t<START)etchGlass(t);
   if(!reduced&&sin(t*3.2)>.91){const tick=Math.floor(t*9);c.save();c.globalAlpha=.09;for(let i=0;i<7;i++){const y=hash(i,tick,8)*h;c.fillStyle=i%3?'#9172b7':'#c19cff';c.fillRect(hash(i,tick,9)*w*.7,y,w*(.06+hash(i,tick,10)*.23),1+hash(i,tick,11)*3)}c.restore()}
  }else if(phase==='sequence'){background(t);tidalField(t,1-smooth(age/3.5));binary(age);hands(age,1-smooth((age-6.55)/.55));if(age>=6.85){c.save();c.globalAlpha=smooth((age-6.85)/.25);artScene(0);c.restore()}}
  else if(phase==='art'){const t=playhead,p=clamp(t/filmDuration);if(finale){if(!reference?.draw(c,w,h))cinema.draw(c,w,h,reduced?0:min(t,filmDuration-.000001),reduced);const music=musicProgress();
    const playing=music>0?'playing':sound?'waiting':'muted';
    showLevel(music>0);
    if(mute.dataset.music!==playing)mute.dataset.music=playing;
    finale.progress(c,w,h,p,t,reduced,1,music);const value=String(Math.floor(p*100));if(progressStatus.getAttribute('aria-valuenow')!==value)progressStatus.setAttribute('aria-valuenow',value)}else artScene(reduced?0:t)}
  else if(phase==='contact')finale?.contact(c,w,h,Math.min(age,finaleAPI.CONTACT));
  else if(phase==='dust')finale?.dust(c,w,h,age);
  else if(phase==='loading'&&transmission)transmission.draw(c,w,h,age,keyScore?.waiting);
  else if(phase==='loading'&&directMap&&document.documentElement.classList.contains('grove-landing'))return;
  else if(phase==='loading')finale?.loading(c,w,h,age%finaleAPI.LOADING,reduced);
  else if(phase==='grove')grove?.draw(c,w,h);
  else if(phase==='hold')finale?.black(c,w,h);
 }
 function showReady(){if(phase!=='intro')return;setStage('ready');go.hidden=false;choice=visitedWorld?.keyChoice(screen,lang,go,audio.cue,shortcut==='key-warning');audio.cue('ready');if(document.activeElement===root||document.activeElement===replay)go.focus({preventScroll:true})}
 function start(){
  if(phase!=='ready'||go.hidden||dead)return;
  const special=choice?.selected();clearChoice();
  if(special){
   startKeyFilm(visitedWorld);
   stopTrack();tension?.stop();stills=null;clearBackdrop();photoFrame=-1;
   layer.width=layer.height=1;go.hidden=true;picks.forEach(b=>b.hidden=true);hover=-1;
   root.focus({preventScroll:true});last=0;
   loadWorld();draw();if(!raf&&!document.hidden)raf=requestAnimationFrame(loop);return
  }
  fetchWorld();preloadTrack();prepareHands();if(!reduced){finalSound?.prime();seedParticles()}layer.width=layer.height=1;go.hidden=true;picks.forEach(b=>b.hidden=true);hover=-1;root.focus({preventScroll:true});audio.cue('break');fxSound?.start();tension?.sequence();reference?.prime();if(reduced){enterArt();draw();if(!raf)raf=requestAnimationFrame(loop);return}handCue=false;setStage('sequence');draw()}
 function loop(now){raf=0;if(dead||document.hidden)return;budget(now);const dt=last?min(phase==='grove'?.56:.25,max(0,(now-last)/1000)):0;last=now;clock+=dt;if(!keyScore?.waiting)age+=dt;if(phase==='intro'||phase==='ready'){tension?.pulse(clock)}if(phase==='intro'&&age>=START)showReady();advancePhoto();if(phase==='sequence'){fxSound?.advance(age);if(age>=2.05&&!handCue){handCue=true;audio.cue('hands')}if(age>=ART){enterArt()}}else if(phase==='art')advanceTrack(dt);
 if(phase==='contact'){if(age>=finaleAPI.HIT&&!hitPlayed){hitPlayed=true;finalSound?.play('hit')}if(age>=finaleAPI.CONTACT){finale.contact(c,w,h,finaleAPI.CONTACT);finale.captureDust(canvas,w,h);setStage('dust');finalSound?.play('dust')}}
 else if(phase==='dust'&&age>=finaleAPI.DISSOLVE){finale.reset();loadWorld();audio.cue('crystal')}
 if(phase==='loading'||phase==='grove'){
  try { updateWorld(dt);draw() } catch(err){console.error('Violet forest',err);unavailable()}
 }else draw();
 if(phase!=='hold'&&!dead&&!raf&&!grove?.paused)raf=requestAnimationFrame(loop)}
 function restart(){if(shortcut==='keyfilm')shortcut=null;unloadWorld();loadStills();finalSound?.reset();finale?.reset();finalStarted=false;hitPlayed=false;progressStatus.hidden=true;fxSound?.reset();tension?.stop();reference?.stop();stopTrack();playhead=0;cancelAnimationFrame(raf);raf=0;last=0;clock=0;hover=-1;relay=null;handCue=false;go.hidden=true;picks.forEach(b=>b.hidden=false);setStage('intro');sizeBuffers();dropPlate();slot=0;photoFrame=-1;nextCut=1.06;audio.cue('entry');tension?.begin();if(reduced)showReady();draw();if(!reduced&&!document.hidden)raf=requestAnimationFrame(loop)}
 function visibility(){cancelAnimationFrame(raf);raf=0;last=0;audio.visibility();keyScore?.sync();fxSound?.visibility();tension?.visibility();finalSound?.visibility();if(document.hidden){photoFrame=-1;nextCut=max(clock+.6,nextCut);reference?.pause();stopTrack(false)}else{reference?.resume();if(inFilm())playTrack()}if(!document.hidden&&!dead&&phase!=='hold'&&(!reduced||['art','loading','contact','dust','grove'].includes(phase)))raf=requestAnimationFrame(loop)}
 function destroy(){if(dead)return;dead=true;unloadWorld();stills=null;relay=null;clearBackdrop();abort.abort();cancelAnimationFrame(raf);audio.destroy();fxSound?.destroy();finalSound?.destroy();finale?.reset();tension?.destroy();reference?.destroy();stopTrack();track.removeAttribute('src');track.load();screen.remove();root.classList.remove('violet-active')}
 back.addEventListener('click',onBack,opts);go.addEventListener('click',start,opts);replay.addEventListener('click',restart,opts);mute.addEventListener('click',()=>{sound=!sound;audio.setSound(sound);fxSound?.setSound(sound);finalSound?.setSound(sound);tension?.setSound(sound);if(sound&&(phase==='intro'||phase==='ready'))tension?.begin();reference?.setSound(sound);track.muted=!sound;
  if(gain)gain.gain.setTargetAtTime(sound ? .74 : 0,musicContext.currentTime,.012);
  if(!sound)retryTrack.hidden=true;
  else{if(!transmission&&phase!=='grove')preloadTrack();if(inFilm()&&(!driver||driver==='media'&&track.paused))playTrack()}
  keyScore?.sync();grove?.setSound(sound);syncSound();onSound(sound)},opts);retryTrack.addEventListener('click',()=>{if(!sound){sound=true;audio.setSound(true);fxSound?.setSound(true);finalSound?.setSound(true);tension?.setSound(true);reference?.setSound(true);syncSound();onSound(true)}bufferStalled=false;preloadTrack();playTrack()},opts);
 track.addEventListener('error',()=>{if(track.error)mediaFailure(track.error)},opts);
 track.addEventListener('loadedmetadata',seekTrack,opts);
 track.addEventListener('ended',()=>{if(driver==='media'&&track.ended)finishArt()},opts);
 screen.addEventListener('pointerdown',e=>{
  if(phase==='hold'&&e.target===screen)screen.classList.toggle('violet-tools-visible')
 },opts);window.addEventListener('resize',layout,opts);document.addEventListener('visibilitychange',visibility,opts);
 syncSound();root.classList.add('violet-active');root.append(screen);root.focus({preventScroll:true});layout();
 if(shortcut==='key-warning'){
  // A local preview of the offer. Never write an earned key to the live cycle.
  restart();
  fetchWorld().then(module=>{
   if(dead||shortcut!=='key-warning')return;
   if(!module){unavailable();return}
   if(phase==='ready'){clearChoice();choice=module.keyChoice(screen,lang,go,audio.cue,true)}
   else showReady();
  });
 }else if(shortcut){
  go.hidden=true;picks.forEach(b=>b.hidden=true);loadWorld(!directMap&&!['grove','maze','pond','stone','keyfilm','ruin'].includes(shortcut));draw();
  if(!document.hidden)raf=requestAnimationFrame(loop)
 }else{
  restart();
  if(!visitedWorld?.violetOffer()){preloadTrack();prepareHands()}
 }
 window.addEventListener('pageshow',e=>{
  if(!e.persisted||dead)return;
  clearChoice();if(phase==='loading')onBack()
 },opts);
 return {destroy,handleEscape:()=>grove?.handleEscape()};
};
})();
