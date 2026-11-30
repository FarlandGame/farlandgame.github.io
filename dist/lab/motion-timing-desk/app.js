(() => {
 const {setup,by,t,save}=window.lab;
 const copy={
 title:['میز زمان‌بندی حرکت','Motion Timing Desk','モーション・タイミング','Студия движения'],
 intro:['یک حرکت، چند ریتم. فاصلهٔ قاب‌ها را روی مسیر ببین، پخشش کن و برگهٔ حرکت را ذخیره کن.','One path, several rhythms. See how the frames bunch up, play the motion and export a spacing sheet.','同じ軌道でもリズムは変わります。コマの間隔を確かめ、再生して軌道図を保存できます。','Один путь, разные ритмы. Сравните расстояния между кадрами, запустите движение и сохраните схему.'],
 profile:['نوع حرکت','Easing','補間','Интерполяция'],ease:['شروع و پایان نرم','Ease in & out','イーズイン・アウト','Плавный старт и финиш'],linear:['سرعت یکنواخت','Linear','等速','Равномерно'],out:['کاهش سرعت','Ease out','減速','Замедление'],step:['مکث پله‌ای','Stepped holds','段階的','Ступенями'],
 frames:['تعداد فریم','Total frames','総フレーム数','Всего кадров'],rate:['نرخ پخش','Playback rate','フレームレート','Частота кадров'],fps12:['۱۲ فریم بر ثانیه','12 fps','12 fps','12 кадр/с'],fps24:['۲۴ فریم بر ثانیه','24 fps','24 fps','24 кадр/с'],fps30:['۳۰ فریم بر ثانیه','30 fps','30 fps','30 кадр/с'],position:['فریم انتخابی','Selected frame','選択中のコマ','Текущий кадр'],
 play:['پخش حرکت','Play motion','再生','Воспроизвести'],pause:['توقف','Pause','一時停止','Пауза'],spacing:['مسیر و فاصلهٔ فریم‌ها','Motion path & spacing','軌道とコマ間隔','Траектория и интервалы'],trail:['هر نقطه یک فریم است','Each dot marks a frame','点は各コマの位置','Каждая точка — кадр'],curve:['نمودار پایین · زمان و پیشروی','Lower graph · time and progress','下段：時間と進行度','График внизу — время и путь']};
 setup(copy);
 const canvas=by('scene'),ctx=canvas.getContext('2d'),frames=by('frames'),frame=by('frame'),fps=by('fps'),profile=by('profile');
 fps.value='24';
 const easing={linear:x=>x,ease:x=>x*x*(3-2*x),out:x=>1-(1-x)**3,step:x=>Math.floor(x*7)/7};
 const position=u=>({x:92+970*u,y:285-150*Math.sin(Math.PI*u)+62*Math.sin(2*Math.PI*u)});
 function line(points,color,width=1){
   ctx.beginPath();points.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
 }
 function disk(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
 function draw(){
   const n=Number(frames.value),i=Number(frame.value)-1,progress=i/(n-1),ease=easing[profile.value];
   by('frames-value').textContent=n;by('frame-value').textContent=i+1;
   by('clock').textContent=String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')+'   ·   '+(i/Number(fps.value)).toFixed(2)+' s';
   const grad=ctx.createLinearGradient(0,0,1100,640); grad.addColorStop(0,'#312642');grad.addColorStop(.55,'#181a29');grad.addColorStop(1,'#153639');ctx.fillStyle=grad;ctx.fillRect(0,0,1152,648);
   for(let x=28;x<1152;x+=34)for(let y=23;y<648;y+=34)disk(x,y,1.2,'#85969844');
   const path=Array.from({length:180},(_,j)=>position(j/179));line(path,'#715e86',3);
   const head=position(ease(progress));
   line(Array.from({length:100},(_,j)=>position(j/99*ease(progress))),'#a8edb9',4);
   for(let j=0;j<n;j++){const p=position(ease(j/(n-1)));disk(p.x,p.y,j%4===0?5:3,j<=i?'#c0f6cb':'#d0a6e5')}
   ctx.save();ctx.translate(head.x,head.y);const tan=position(Math.min(1,ease(progress)+.001)),prev=position(Math.max(0,ease(progress)-.001));ctx.rotate(Math.atan2(tan.y-prev.y,tan.x-prev.x));
   ctx.shadowColor='#98faba';ctx.shadowBlur=17;ctx.fillStyle='#baefc6';ctx.beginPath();ctx.moveTo(33,0);ctx.lineTo(-16,-18);ctx.lineTo(-8,0);ctx.lineTo(-16,18);ctx.closePath();ctx.fill();ctx.restore();
   line([{x:70,y:415},{x:1082,y:415}],'#85809d70');
   const xy=u=>({x:92+970*u,y:562-105*ease(u)});
   line([{x:92,y:562},{x:1062,y:457}],'#767181',1.5);
   line(Array.from({length:290},(_,j)=>xy(j/289)),'#c1a4ed',3.5);
   const at=xy(progress);line([{x:at.x,y:431},{x:at.x,y:580}],'#f4d9fd90',1.5);disk(at.x,at.y,7,'#ffdef1');
   ctx.fillStyle='#b9bbc4';ctx.font='18px monospace';ctx.fillText('0%',92,610);ctx.textAlign='right';ctx.fillText('100%',1062,610);ctx.textAlign='left';
 }
 let raf=0,start=0,offset=0;
 function stop(){cancelAnimationFrame(raf);raf=0;by('toggle').textContent=t(copy.play);by('toggle').setAttribute('aria-pressed','false')}
 function tick(time){const now=offset+Math.floor((time-start)*Number(fps.value)/1000);frame.value=(now%Number(frames.value))+1;draw();raf=requestAnimationFrame(tick)}
 by('toggle').onclick=()=>{if(raf){stop();return}start=performance.now();offset=Number(frame.value)-1;by('toggle').textContent=t(copy.pause);by('toggle').setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick)};
 [frame,fps,frames,profile].forEach(el=>el.addEventListener('input',()=>{stop();frame.max=frames.value;draw()}));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 by('export').onclick=()=>{draw();save(canvas,'farland-motion-'+profile.value+'-'+frames.value+'f')};
 draw();
})();
