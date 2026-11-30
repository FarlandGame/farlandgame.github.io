(function motionApp(){
 const names={
  fa:['توقف جلوه‌های حرکتی','روشن‌کردن جلوه‌های حرکتی','کاهش حرکتِ دستگاه فعال است'],
  en:['Pause motion effects','Enable motion effects','Device reduced motion is active'],
  ja:['動きを止める','動きを有効にする','端末の設定で動きを抑えています'],
  ru:['Приостановить анимацию','Включить анимацию','Включено системное уменьшение движения']
 };
 let dispose=()=>{};
 window.mountStudioMotion=()=>{
  dispose();const html=document.documentElement,hero=document.querySelector('.hero'),canvas=hero?.querySelector('canvas.light-ribbons'),slot=document.getElementById('studio-motion');
  if(!hero||!canvas||!slot)return;
  const ctx=canvas.getContext('2d'),lt=names[html.lang]||names.en, reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),scope=new AbortController(),events={signal:scope.signal};
  let stored=null;try{stored=localStorage.getItem('farland-motion')}catch{}
  let running=false,visible=true,frame=0,last=0,elapsed=0,w=0,h=0,tx=0,ty=0,x=0,y=0;
  const btn=document.createElement('button');btn.type='button';btn.className='motion-switch';slot.replaceChildren(btn);
  const paths={pause:'M8.5 5.5v13m7-13v13',play:'m8 5 10.5 7L8 19Z'};
  function draw(phase){
   if(!ctx||!w||!h)return;
   ctx.clearRect(0,0,w,h);
   x+=(tx-x)*.13;y+=(ty-y)*.13;const sway=Math.sin(phase*.35);
   const compact=w<768;
   // Bundles of Bézier curves share a spine. Their folding control points make a continuous animated ribbon.
   for(let band=0;band<2;band++){
    const total=compact?(band?9:18):(band?26:44),gradient=ctx.createLinearGradient(0,0,w,h*.4);
    if(!band){gradient.addColorStop(0,'#ab79ff');gradient.addColorStop(.30,'#834af3');gradient.addColorStop(.52,'#ff58b7');gradient.addColorStop(.78,'#f5688f');gradient.addColorStop(1,'#cf7aff')}
    else{gradient.addColorStop(0,'#caec93');gradient.addColorStop(.27,'#b88eff');gradient.addColorStop(.62,'#fa8ccf');gradient.addColorStop(1,'#a797ea')}
    ctx.strokeStyle=gradient;
    for(let i=0;i<total;i++){
     const u=i/(total-1), arch=Math.sin(u*Math.PI),twist=Math.cos(phase*.28+u*.91);
     ctx.globalAlpha=(band?.16:.22)+arch*(band?.13:.22);ctx.lineWidth=band?.7:(i%5===0?1.45:.86);
     ctx.beginPath();
     if(!band){
      ctx.moveTo(-w*.12,h*(.81+u*.18));
      ctx.bezierCurveTo(w*(.17+.02*sway),h*(.40+u*.38)+y*.1,w*(.37+u*.08)+x*.24,h*(1.30-u*.38),w*(.57+.10*u),h*(.80-u*.06));
      ctx.bezierCurveTo(w*(.79-u*.045),h*(.47-u*.25)+y*.32,w*(.82+u*.16+sway*.03),h*(.57+.24*twist),w*1.12,h*(.11+.39*u));
     }else{
      ctx.moveTo(-w*.08,h*(.10+.14*u));
      ctx.bezierCurveTo(w*.15,h*(.07+u*.18),w*(.39+.06*u)+x*.18,h*(.60-sway*.045),w*.62,h*(.25+u*.03));
      ctx.bezierCurveTo(w*.75,h*(.03+u*.20)+y*.2,w*.92,h*(.12+.05*twist),1.05*w,h*(-.02+u*.07));
     }
     ctx.stroke();
    }
   }
   ctx.globalAlpha=1;
  }
  function tick(now){if(!running||!visible||document.hidden){frame=0;return}if(now-last>=(w<768?50:33)){elapsed+=Math.min((now-last)/1000,.05);last=now;draw(elapsed)}frame=requestAnimationFrame(tick)}
  function refresh(){cancelAnimationFrame(frame);frame=0;last=performance.now();draw(elapsed);if(ctx&&running&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  function resize(){const r=hero.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,w<768?1:1.35);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx?.setTransform(d,0,0,d,0,0);draw(elapsed)}
  function reflect(){running=!reduced.matches&&stored!=='off'&&(stored==='on'||!navigator.connection?.saveData);html.dataset.studioMotion=running?'on':'off';btn.disabled=reduced.matches;btn.setAttribute('aria-pressed',String(running));btn.title=reduced.matches?lt[2]:running?lt[0]:lt[1];btn.setAttribute('aria-label',btn.title);btn.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${running?paths.pause:paths.play}"/></svg>`;refresh()}
  btn.addEventListener('click',()=>{stored=running?'off':'on';try{localStorage.setItem('farland-motion',stored)}catch{}reflect()},events);
  reduced.addEventListener('change',reflect,events);document.addEventListener('visibilitychange',refresh,events);
  hero.addEventListener('pointermove',e=>{if(!running||!fine.matches)return;const r=hero.getBoundingClientRect();tx=(e.clientX-r.left-w/2)*.21;ty=(e.clientY-r.top-h/2)*.33},events);
  hero.addEventListener('pointerleave',()=>{tx=0;ty=0},events);
  const ro=new ResizeObserver(resize);ro.observe(hero);resize();
  const offscreen=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh()});offscreen.observe(hero);
  const links=[...document.querySelectorAll('#site-nav a')],sections=links.map(link=>document.querySelector(link.hash));
  let navFrame=0;
  function navState(){navFrame=0;const edge=Math.min(innerHeight*.42,280);
   const index=sections.findIndex(node=>{if(!node)return false;const r=node.getBoundingClientRect();return r.top<=edge&&r.bottom>edge});
   links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   const total=document.documentElement.scrollHeight-innerHeight;document.querySelector('.site-header')?.style.setProperty('--read',total?Math.max(0,Math.min(scrollY/total,1)):0);
  }
  window.addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(navState)},{passive:true,...events});navState();reflect();
  dispose=()=>{scope.abort();ro.disconnect();offscreen.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(navFrame)};
 };
})();
