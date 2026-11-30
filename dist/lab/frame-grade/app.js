(() => {
 const {setup,by,t,save}=window.lab;
 const copy={title:['میز رنگ فریم','Frame Grade','フレーム・カラー','Цветокоррекция кадра'],
 intro:['روی یک فریم استودیو رنگ بساز یا عکس خودت را باز کن. تصویر در مرورگرت پردازش می‌شود. خروجی تا ۲۰۴۸ پیکسل است.','Grade a studio still or open your own photo. Processing stays in your browser. Export up to 2048 pixels on the long edge.','スタジオの作品や自分の写真で色を調整できます。処理はブラウザー内で行い、長辺2048ピクセルまで書き出せます。','Настройте цвет студийного кадра или своей фотографии. Обработка идёт в браузере. Экспорт до 2048 пикселей по длинной стороне.'],
 monitor:['پیش‌نمایش مقایسه','Comparison monitor','比較モニター','Сравнение'],before:['پیش از تنظیم','Original','元画像','Исходник'],after:['پس از تنظیم','Graded','調整後','Результат'],look:['تنظیم آماده','Color look','プリセット','Пресет'],copper:['غروب مسی','Copper dusk','銅色の夕暮れ','Медные сумерки'],violet:['شب بنفش','Violet hour','紫の夜','Фиолетовый час'],silver:['نقره‌ای','Silver print','銀塩プリント','Серебряный отпечаток'],clean:['رنگ اصلی','Original color','元の色','Исходный цвет'],manual:['دستی','Custom','手動','Вручную'],
 exposure:['نوردهی','Exposure','露出','Экспозиция'],warmth:['گرمی رنگ','Temperature','色温度','Температура'],saturation:['اشباع رنگ','Saturation','彩度','Насыщенность'],split:['خط مقایسه','Comparison split','比較位置','Граница сравнения'],upload:['باز کردن عکس','Open photo','写真を開く','Открыть фото'],invalid:['این فایل باز نشد. یک عکس دیگر امتحان کن.','This file could not be opened. Try another image.','画像を開けません。別の画像をお試しください。','Не удалось открыть файл. Попробуйте другое изображение.']};
 setup(copy);
 const src=document.createElement('canvas'), graded=document.createElement('canvas'),sourceCtx=src.getContext('2d',{willReadFrequently:true}),dest=graded.getContext('2d'),screen=by('frame'),view=screen.getContext('2d');
 const profiles={copper:[.15,36,118],violet:[-.1,-44,135],silver:[.2,0,0],clean:[0,0,100]},channels=['exposure','warmth','saturation'];
 let original=null,result=null,revision=0,request=0;
 function preview(){
   if(!original)return;
   const W=screen.width,H=screen.height;
   view.fillStyle='#16121d';view.fillRect(0,0,W,H);
   const scale=Math.min(W/src.width,H/src.height),w=src.width*scale,h=src.height*scale,x=(W-w)/2,y=(H-h)/2;
   const split=Number(by('split').value)/100,splitX=x+w*split;
   view.drawImage(src,x,y,w,h);
   view.save();view.beginPath();view.rect(splitX,y,w*(1-split),h);view.clip();view.drawImage(graded,x,y,w,h);view.restore();
   if(split>0&&split<1){view.fillStyle='#fff2db';view.fillRect(splitX-1,y,2,h);
     view.beginPath();view.arc(splitX,y+h*.5,15,0,Math.PI*2);view.fill();view.fillStyle='#231c2c';view.textAlign='center';view.font='bold 15px sans-serif';view.fillText('↔',splitX,y+h*.5+5)}
   by('split-value').textContent=Math.round(split*100)+'%';
 }
 function grade(){
   cancelAnimationFrame(request);request=0;if(!original)return;
   const gain=2**Number(by('exposure').value), warmth=Number(by('warmth').value)/100, sat=Number(by('saturation').value)/100;
   const a=original.data,b=result.data,rGain=gain*(1+.18*warmth),gGain=gain*(1-.03*Math.abs(warmth)),bGain=gain*(1-.22*warmth);
   for(let i=0;i<a.length;i+=4){
     const r=a[i]*rGain,g=a[i+1]*gGain,bl=a[i+2]*bGain,l=.2126*r+.7152*g+.0722*bl;
     b[i]=l+(r-l)*sat;b[i+1]=l+(g-l)*sat;b[i+2]=l+(bl-l)*sat;b[i+3]=a[i+3];
   }
   dest.putImageData(result,0,0);preview();
 }
 function update(){channels.forEach((id,i)=>{by(id+'-value').textContent=by(id).value+(i===0?' EV':i===2?'%':'')});cancelAnimationFrame(request);request=requestAnimationFrame(grade)}
 function preset(){const data=profiles[by('look').value];if(!data)return;channels.forEach((id,i)=>by(id).value=data[i]);update()}
 channels.forEach(id=>by(id).addEventListener('input',()=>{by('look').value='manual';update()}));
 by('look').onchange=preset;by('split').oninput=preview;
 async function load(url,owned){
   const ticket=++revision,img=new Image();by('status').textContent='';
   try{img.src=url;await img.decode();if(ticket!==revision)return;
     const scale=Math.min(1,2048/Math.max(img.naturalWidth,img.naturalHeight));
     src.width=graded.width=Math.max(1,Math.round(img.naturalWidth*scale));src.height=graded.height=Math.max(1,Math.round(img.naturalHeight*scale));
     sourceCtx.drawImage(img,0,0,src.width,src.height);original=sourceCtx.getImageData(0,0,src.width,src.height);result=dest.createImageData(src.width,src.height);
     by('size').textContent=src.width+' × '+src.height;grade();by('export').disabled=false;
   }catch{if(ticket===revision)by('status').textContent=t(copy.invalid)}
   finally{if(owned)URL.revokeObjectURL(url)}
 }
 by('upload').onchange=e=>{const file=e.target.files[0];if(file)load(URL.createObjectURL(file),true);e.target.value=''};
 by('export').onclick=()=>{if(original){grade();save(graded,'farland-grade-'+by('look').value)}};
 preset();load('/assets/apex-extra.webp',false);
})();
