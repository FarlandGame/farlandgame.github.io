(function enhanceCase(){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lang=document.documentElement.lang;
  const number=new Intl.NumberFormat(lang);
  const films=[...document.querySelectorAll('.app-film')];
  const chooseFilm=(mode)=>{
    for(const film of films){
      film.hidden=film.dataset.mode!==mode;
      if(film.hidden)film.querySelector('video').pause();
    }
    document.querySelectorAll('.study-tabs button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  };
  document.querySelectorAll('.study-tabs button[data-mode]').forEach(b=>b.addEventListener('click',()=>chooseFilm(b.dataset.mode)));
  const demoLink=document.querySelector('a.study-link[href="#demo"]');
  demoLink?.addEventListener('click',()=>{
    const video=films.find(film=>!film.hidden)?.querySelector('video');
    video?.play().catch(()=>{ /* Native controls remain available if the browser declines playback. */ });
  });
  const rate=document.getElementById('rate');
  rate?.addEventListener('change',()=>document.getElementById('bill').value=number.format(Number(rate.value)+70000));

  function preserveAnchor(){
    document.querySelectorAll('.static-languages a').forEach(a=>{
      const target=new URL(a.href);
      target.hash=location.hash;
      a.href=target.href;
    });
  }
  addEventListener('hashchange',preserveAnchor);
  preserveAnchor();

  const screen=document.querySelector('#screening');
  if(screen){
    const film=screen.querySelector('video'),list=screen.querySelector('.shot-list'),shots=[...list.children],nav=screen.querySelector('.shots');
    const stage=document.createElement('div');
    stage.className='frame-stage';
    film.replaceWith(stage);stage.append(film);
    const back=document.createElement('a');
    back.className='back-film study-link';
    back.href='#screening';
    back.textContent={fa:'بازگشت به فیلم',en:'Back to the film',ja:'映像に戻る',ru:'Вернуться к фильму'}[lang];
    stage.after(back);
    let current=null;
    const activate=(hash,focus=false)=>{
      const target=shots.find(s=>'#'+s.id===hash)||null;
      if(target===current)return;
      if(current)list.append(current);
      current=target;
      film.hidden=!!target;
      back.hidden=!target;
      shots.forEach(s=>s.hidden=s!==target);
      if(target){
        film.pause();
        stage.append(target);
        if(focus){target.tabIndex=-1;target.focus({preventScroll:true});}
      }
      [...nav.children].forEach(a=>a.setAttribute('aria-current',String(a.hash===hash)));
    };
    shots.forEach(s=>s.hidden=true);back.hidden=true;
    const change=(a,e)=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      if(location.hash!==a.hash)history.pushState(null,'',a.hash);
      const update=()=>{activate(a.hash,true);preserveAnchor();screen.scrollIntoView({block:'start',behavior:'instant'});if(a===back)film.focus({preventScroll:true});};
      if(!reduced.matches&&document.documentElement.dataset.studioMotion!=='off'&&document.startViewTransition){document.startViewTransition(update);}
      else update();
    };
    [...nav.children,back].forEach(a=>a.addEventListener('click',e=>change(a,e)));
    activate(location.hash);
    if(/^#shot-[1-4]$/.test(location.hash))requestAnimationFrame(()=>screen.scrollIntoView({behavior:'instant'}));
    addEventListener('popstate',()=>{activate(location.hash);preserveAnchor();});
    addEventListener('hashchange',()=>activate(location.hash));
    for(const shot of shots){
      const range=shot.querySelector('input'),frame=shot.querySelector('.compare-frame');
      const set=n=>{range.value=n;frame.style.setProperty('--split',n+'%');};
      range.addEventListener('input',()=>set(range.value));
      shot.querySelectorAll('[data-split]').forEach(b=>b.addEventListener('click',()=>set(b.dataset.split)));
    }
  }

  const pose=document.getElementById('pose-photo');
  if(pose){
    const buttons=[...document.querySelectorAll('[data-pose]')];
    const base=new URL(pose.src);
    let timer=0;
    const set=n=>{
      pose.src=new URL(`pose-${n}.webp`,base).href;
      pose.alt=buttons[n-1].textContent;
      buttons.forEach((el,index)=>el.setAttribute('aria-pressed',String(index===n-1)));
    };
    const stop=()=>{clearInterval(timer);timer=0;};
    buttons.forEach(b=>b.addEventListener('click',()=>{stop();set(Number(b.dataset.pose));}));
    document.querySelector('[data-play]').addEventListener('click',()=>{
      stop();set(1);let step=0;
      timer=setInterval(()=>{set(step%2===0?2:1);if(++step===5)stop();},reduced.matches?850:520);
    });
    addEventListener('pagehide',stop);
  }

  document.querySelectorAll('button[data-cell]').forEach(b=>b.addEventListener('click',()=>{
    const highlight=document.querySelector('#bar-highlight'),col=Number(b.dataset.col);
    const centers=[124,180,320,375,515,570,710,765];
    const value=Number(b.dataset.value);
    highlight.style.left=((centers[col]-24)/852*100)+'%';
    highlight.style.width=(48/852*100)+'%';
    highlight.style.bottom=((450-382)/450*100)+'%';
    highlight.style.height=((value*51.2+4)/450*100)+'%';
    highlight.hidden=false;
    document.querySelectorAll('button[data-cell]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    document.getElementById('cell-address').value=`Quarterly_Revenue!${b.dataset.cell} = ${value.toFixed(1)}`;
  }));
})();
