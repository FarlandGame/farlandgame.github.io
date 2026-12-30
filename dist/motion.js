(() => {
  'use strict';
  const labels = {
    es: ['Pausar animaciones','Activar animaciones','El dispositivo limita las animaciones','Planos del tráiler','Ver plano'],
    ko: ['모션 효과 일시 정지','모션 효과 켜기','기기에서 동작 줄이기가 켜져 있습니다','예고편 장면','장면 보기'],
    zh: ['暂停动态效果','开启动效','设备已开启减少动态效果','预告片镜头','查看镜头'],
    fa: ['توقف جلوه‌های حرکتی','روشن‌کردن جلوه‌های حرکتی','کاهش حرکتِ دستگاه فعال است','نماهای تریلر','دیدن نمای'],
    en: ['Pause motion effects','Enable motion effects','Device reduced motion is active','Trailer frames','View frame'],
    ja: ['動きを止める','動きを有効にする','端末の設定で動きを抑えています','予告編のカット','カットを表示'],
    ru: ['Приостановить анимацию','Включить анимацию','Включено системное уменьшение движения','Кадры трейлера','Открыть кадр']
  };
  const shots = [
    ['Farland Game','0.75','farland'], ['Alivexor','3.30','alivexor'],
    ['Armiya Fabix','6.15','fabix'], ['AT Edits','8.80','atedits']
  ];
  let dispose = () => {};
  function reel(hero,lang,copy) {
    const room=document.querySelector('#screening .area > #cut-room');
    if (hero.classList.contains('edition-hero') ? !room : !hero.querySelector('[href*="work/apex/"]')) return null;
    const strip = document.createElement('nav');
    strip.className = 'frame-contact';
    strip.setAttribute('aria-label', 'THE APEX · '+copy[3]);
    strip.innerHTML = '<div class="frame-contact-inner"><a class="frame-title" href="work/apex/'+lang+'/#screening"><span>'+copy[3]+'</span><b dir="ltr">THE APEX</b></a><div class="frame-track">'+shots.map(([name,time,file],i) =>
      '<a class="frame-cut" href="work/apex/'+lang+'/#shot-'+(i+1)+'" aria-label="'+copy[4]+' '+name+' · '+time+' s" style="--frame:'+i+'"><div><img loading="lazy" decoding="async" width="160" height="90" alt="" src="assets/reel-'+file+'.webp"></div><span dir="ltr"><b>'+name+'</b><small>00:'+time+'</small></span></a>'
    ).join('')+'</div></div>';
    if(room)room.after(strip);else hero.append(strip);
    return strip;
  }
  // The tracing follows the same F on the site icon. It stays behind the portrait and the text.
  function monogram(hero) {
    const layer = document.createElement('div');
    layer.className = 'projection-layers';
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML = '<svg class="opening-glyph" viewBox="0 0 64 64" fill="none" focusable="false"><path pathLength="1" d="M14 14h39l-6 9H25v7h20l-6 9H25v12H14z M35 45h16v6H35z"/></svg><i class="light-splice"></i><i class="projection-edge"></i>';
    hero.prepend(layer);
    return layer;
  }
  window.mountStudioMotion = () => {
    dispose();
    const html=document.documentElement, hero=document.querySelector('.hero');
    const canvas=hero?.querySelector('canvas.light-ribbons'), slot=document.getElementById('studio-motion');
    if (!canvas || !slot) return;
    const edition=hero.classList.contains('edition-hero');
    const ctx=edition?null:canvas.getContext('2d'), lang=html.lang in labels ? html.lang : 'en', words=labels[lang];
    const reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
    const scope=new AbortController(), events={signal:scope.signal};
    const decorations=edition?null:monogram(hero), strip=reel(hero,window.FarlandWall.pageLocale(lang),words);
    const control=document.createElement('button');
    control.type='button'; control.className='motion-switch'; slot.replaceChildren(control);
    const visibleAnimations=new Set();
    let stored;
    try { stored=localStorage.getItem('farland-motion'); } catch {}
    let enabled=false, visible=true, frame=0, last=0, phase=0, width=0, height=0;
    let targetX=0, targetY=0, x=0, y=0, colors=[];
    function draw() {
      if (!ctx || !width || !height) return;
      const w=width,h=height, compact=w<768;
      const drift=Math.sin(phase*.3), tilt=Math.cos(phase*.22);
      x+=(targetX-x)*.12; y+=(targetY-y)*.12;
      ctx.clearRect(0,0,w,h);
      for (let side=0;side<2;side++) {
        const count=compact ? (side?10:18) : (side?18:35);
        ctx.strokeStyle=colors[side];
        for (let k=0;k<count;k++) {
          const u=k/(count-1), fullness=Math.sin(u*Math.PI);
          ctx.globalAlpha=(side?.16:.26)+fullness*(side?.11:.18);
          ctx.lineWidth=k%6===0?1.5:.8;
          ctx.beginPath();
          if (!side) {
            ctx.moveTo(-w*.13,h*(.86+u*.12));
            ctx.bezierCurveTo(w*.16,h*(.35+u*.26+drift*.045)+y*.15,w*(.34+u*.11)+x*.20,h*(1.35-u*.30),w*.62,h*(.76-u*.07));
            ctx.bezierCurveTo(w*(.80-u*.055),h*(.3-u*.14)+y*.20,w*(.89+u*.12+drift*.045),h*(.6+tilt*.12),1.1*w,h*(.09+.39*u));
          } else {
            ctx.moveTo(-w*.08,h*(.12+u*.15));
            ctx.bezierCurveTo(w*.16,h*(.05+u*.18),w*(.39+.06*u)+x*.16,h*(.58-drift*.06),w*.62,h*(.25+u*.036));
            ctx.bezierCurveTo(w*.77,h*(.01+u*.21)+y*.25,w*.92,h*(.12+tilt*.03),w*1.05,h*(-.05+.08*u));
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha=1;
    }
    function tick(now) {
      if (!enabled || !visible || document.hidden) { frame=0;return; }
      if(now-last>=(width<768?50:33)) {
        phase+=Math.min(.07,(now-last)/1000);last=now;draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function loop() {
      if(!ctx)return;
      cancelAnimationFrame(frame);frame=0;last=performance.now();draw();
      if (ctx && visible && enabled && !document.hidden) frame=requestAnimationFrame(tick);
    }
    function resize() {
      if(!ctx)return;
      const bounds=canvas.getBoundingClientRect();
      width=bounds.width;height=bounds.height;
      const ratio=Math.min(devicePixelRatio||1,width<768?1:1.35);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      if (!ctx) return;
      ctx.setTransform(ratio,0,0,ratio,0,0);
      const paper=getComputedStyle(hero),tone=name=>paper.getPropertyValue(name).trim();
      const hues=['green','yellow','orange','pink'].includes(document.documentElement.dataset.farlandTheme);
      const tones=hues?[
        ['--violet','--pink','--lime','--pink','--violet'].map(tone),
        ['--lime','--violet','--pink','--lime','--violet'].map(tone)
      ]:[['#928aff','#9458ff','#ff5dac','#f66f9c','#c487ff'],['#b9e899','#af81ff','#ffa8d8','#bd8bd8','#a99ae4']];
      colors=tones.map(group=>{const gradient=ctx.createLinearGradient(0,0,width,height*.46);group.forEach((c,i)=>gradient.addColorStop(i/4,c));return gradient;});
      draw();
    }
    function reflect() {
      enabled=!reduced.matches && stored!=='off' && (stored==='on' || !navigator.connection?.saveData);
      html.dataset.studioMotion=enabled?'on':'off';
      control.disabled=reduced.matches;
      control.title=reduced.matches?words[2]:enabled?words[0]:words[1];
      control.setAttribute('aria-label',control.title);
      control.setAttribute('aria-pressed',String(enabled));
      control.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(enabled?'M8.5 5.5v13m7-13v13':'m8 5 10.5 7L8 19Z')+'"/></svg>';
      if (!enabled) visibleAnimations.forEach(a=>a.cancel());
      loop();
    }
    control.addEventListener('click',()=>{stored=enabled?'off':'on';try{localStorage.setItem('farland-motion',stored);}catch{}reflect();},events);
    reduced.addEventListener('change',reflect,events);
    document.addEventListener('visibilitychange',loop,events);
    hero.addEventListener('pointermove',e=>{
      if(edition||!enabled || !fine.matches)return;
      const bounds=hero.getBoundingClientRect();targetX=(e.clientX-bounds.left-width/2)*.21;targetY=(e.clientY-bounds.top-height/2)*.30;
    },events);
    hero.addEventListener('pointerleave',()=>{targetX=targetY=0;},events);
    const sizeObserver=new ResizeObserver(resize);if(!edition){sizeObserver.observe(canvas);resize();}
    const heroObserver=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;hero.classList.toggle('projection-visible',visible);loop();});if(!edition)heroObserver.observe(hero);
    const reveals=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      reveals.unobserve(entry.target);
      if(!enabled || !entry.target.animate)return;
      const picture=entry.target.matches('.about-layout figure');
      const anim=entry.target.animate(
        [{opacity:.52,transform:picture?'translateY(16px) rotate(-2deg)':'translateY(19px)'},{opacity:1,transform:'none'}],
        {duration:650,easing:'cubic-bezier(.17,.88,.21,1)'}
      );
      visibleAnimations.add(anim);anim.onfinish=anim.oncancel=()=>visibleAnimations.delete(anim);
    }),{threshold:.12});
    document.querySelectorAll('.section-head,.journal-heading,#screening h2,#listening h2,.about-layout figure,footer h2,#work-wall h2').forEach(node=>reveals.observe(node));
    const links=[...document.querySelectorAll('#site-nav a')],sections=links.map(link=>link.hash?document.getElementById(link.hash.slice(1)):null);
    let navFrame=0;
    function navState() {
      navFrame=0;const edge=Math.min(innerHeight*.42,280);
      const i=sections.findIndex(node=>{if(!node)return false;const bounds=node.getBoundingClientRect();return bounds.top<=edge && bounds.bottom>edge;});
      links.forEach((link,k)=>{if(k===i)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});
      const total=html.scrollHeight-innerHeight;
      document.querySelector('.site-header')?.style.setProperty('--read',total?Math.max(0,Math.min(scrollY/total,1)):0);
    }
    window.addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(navState);},{passive:true,...events});
    navState();reflect();
    dispose=()=>{
      scope.abort();sizeObserver.disconnect();heroObserver.disconnect();reveals.disconnect();
      visibleAnimations.forEach(a=>a.cancel());cancelAnimationFrame(frame);cancelAnimationFrame(navFrame);
      decorations?.remove();strip?.remove();
    };
  };
})();
