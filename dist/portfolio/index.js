(() => {
  'use strict';
  const controls=document.querySelector('.shot-controls');
  const cover=document.querySelector('.backdrop');
  const action=document.querySelector('.feature-play');
  const room=window.FarlandFilms;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  if(controls && room && action){
    const sequence=room.list(Array.from(document.querySelectorAll('.film-entry'),entry=>entry.dataset.film));
    let index=0,request=0;
    controls.hidden=false;
    async function move(step){
      const ticket=++request;
      index=(index+step+sequence.length)%sequence.length;
      const next=sequence[index];
      const shot=new Image();
      shot.alt='';
      shot.dataset.shot=next.id;
      shot.src=room.base+next.id+'-frame.webp';
      controls.setAttribute('aria-busy','true');
      try{await shot.decode();}
      catch{
        if(request===ticket){
          controls.removeAttribute('aria-busy');
          index=sequence.findIndex(f=>f.id===action.dataset.film);
        }
        return;
      }
      if(request!==ticket)return;
      cover.replaceChildren(shot);
      action.dataset.film=next.id;
      action.href='/portfolio/films/#'+next.id;
      action.querySelector('strong').textContent='Watch '+next.title;
      action.querySelector('span').textContent=next.time;
      controls.querySelector('b').textContent=String(index+1).padStart(2,'0');
      controls.querySelector('.visually-hidden').textContent=next.title+' ';
      controls.removeAttribute('aria-busy');
      if(!reduce.matches)shot.animate?.([{opacity:.42},{opacity:1}],{duration:420,easing:'ease-out'});
    }
    controls.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(button)move(Number(button.dataset.step));
    });
    controls.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      move(event.key==='ArrowRight'?1:-1);
    });
  }

  // Keep a real link behind every action. A direct URL prepares the requested
  // shot silently. Only the visitor's own Play action starts a video.
  const cinema=document.querySelector('[data-cinema]');
  const software=document.querySelector('[data-software]');
  const plainClick=event=>event.button===0&&!event.defaultPrevented&&
    !event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey;
  const reveal=stage=>{
    const top=stage.getBoundingClientRect().top;
    const bottom=stage.querySelector('.reel-preview').getBoundingClientRect().bottom;
    if(top<0||bottom>window.innerHeight)stage.scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
  };
  const setCurrent=(items,current)=>{
    for(const element of items){
      if(element===current)element.setAttribute('aria-current','true');
      else element.removeAttribute('aria-current');
    }
  };
  const remember=link=>{
    if(location.href!==link.href)history.pushState(null,'',link.href);
  };

  function preview(stage) {
    const video=stage.querySelector('.film-screen');
    room?.preparePlayer?.(video,stage.querySelector('.player-links'));
    const cover=stage.querySelector('.reel-cover');
    const notice=stage.querySelector('.caution');
    const credits=stage.querySelector('[data-credits]');
    let offset=0;
    if(notice){
      cover.setAttribute('aria-describedby',notice.id);
      video.setAttribute('aria-describedby',notice.id);
    }
    const ready=()=>{
      video.controls=true;
      cover.hidden=true;
      if(credits)credits.hidden=false;
    };
    function play(time=offset){
      ready();
      if(time||video.readyState)video.currentTime=time;
      video.focus({preventScroll:true});
      video.play().catch(()=>{}); // Native controls are usable if the browser asks for a second tap.
    }
    function cue(time,label){
      offset=time;
      video.pause();
      if(label){
        cover.querySelector('strong').textContent=label;
        cover.setAttribute('aria-label',label+' · Software reel');
      }
      if(video.readyState){
        video.currentTime=time;
        ready();
      }else{
        video.controls=false;
        cover.hidden=false;
      }
    }
    video.addEventListener('play',ready);
    cover.addEventListener('click',()=>play());
    if(credits){
      credits.hidden=!!notice;
      credits.addEventListener('click',()=>{play(Number(credits.dataset.credits));reveal(stage);});
    }
    cue(0);
    return {video,cover,cue,play,notice};
  }

  if(cinema){
    const showing=cinema.querySelector('[data-showing]');
    const status=cinema.querySelector('[data-screen-status]');
    const choices=[...cinema.querySelectorAll('.playlist [data-pick]')];
    const initial=showing.firstElementChild;
    const first=initial.dataset.selection;
    const versions=new Map([[first,initial.cloneNode(true)]]);
    for(const template of cinema.querySelectorAll('template[data-player]')){
      versions.set(template.dataset.player,template.content.firstElementChild);
    }
    const baseTitle=document.title;
    let view;
    function select(id,fromClick=false) {
      if(!versions.has(id))return;
      if(showing.firstElementChild.dataset.selection!==id){
        const old=showing.querySelector('video');
        old.pause();
        old.removeAttribute('src');
        old.load();
        showing.replaceChildren(versions.get(id).cloneNode(true));
        view=null;
      }
      const stage=showing.firstElementChild;
      if(!view)view=preview(stage);
      const title=stage.dataset.title;
      document.title=id===first?baseTitle:title+' · Bardiya Alizadeh (Kabir)';
      status.textContent=title;
      setCurrent(choices,choices.find(link=>link.dataset.pick===id));
      if(!fromClick)return;
      // The memorial has a separate confirmation before the original's sound and flash.
      if(view.notice&&!view.cover.hidden)view.cover.focus({preventScroll:true});
      else view.play(0);
      reveal(stage);
    }
    cinema.addEventListener('click',event=>{
      const link=event.target.closest('a[data-pick]');
      if(!link||!plainClick(event)||!versions.has(link.dataset.pick))return;
      event.preventDefault();
      remember(link);
      select(link.dataset.pick,true);
    });
    const requested=location.hash.slice(1);
    select(versions.has(requested)?requested:first);
    window.addEventListener('hashchange',()=>select(location.hash.slice(1)||first));
  }

  if(software&&room){
    const stage=software.querySelector('.stage');
    const player=preview(stage);
    const initialPoster=player.video.poster;
    const heading=stage.querySelector('[data-now]');
    const baseTitle=document.title;
    const chapters=[...software.querySelectorAll('[data-chapter]')].map(link=>({
      link, id:link.dataset.chapter, time:Number(link.dataset.filmSeek), name:link.querySelector('strong').textContent
    }));
    const find=id=>chapters.find(chapter=>chapter.id===id);
    const choices=chapters.map(chapter=>chapter.link);
    let active=null;
    function mark(chapter){
      if(active===chapter)return;
      active=chapter;
      heading.textContent=chapter?chapter.name:'Software reel';
      setCurrent(choices,chapter?.link);
    }
    function showPoster(chapter,starting){
      const {video}=player;
      if(video.readyState>=2)return; // The player already has a decoded video frame.
      const file=chapter&&'software-'+chapter.id+'.webp';
      const full=file?new URL(room.base+file,document.baseURI).href:initialPoster;
      if(video.poster===full)return;
      // Clear the previous shot first. The browser can otherwise keep showing
      // GoldBrain under another project's name while a new still downloads.
      video.removeAttribute('poster');
      if(!file){video.poster=full;return;}
      // currentSrc can still be empty when the script beats the thumbnails.
      video.poster=chapter.link.querySelector('img').currentSrc||'/assets/mini/'+file;
      const small=video.poster;
      if(starting||small===full)return;
      const frame=new Image();
      frame.fetchPriority='high';
      frame.onload=()=>{if(video.poster===small)video.poster=full;};
      frame.src=full;
    }
    function select(chapter,fromClick=false){
      const time=chapter?.time||0;
      showPoster(chapter,fromClick);
      const action=chapter?'Play '+chapter.name:'Play reel';
      document.title=chapter?chapter.name+' · '+baseTitle:baseTitle;
      mark(chapter);
      if(fromClick){
        player.play(time);
        reveal(stage);
      }else player.cue(time,action);
    }
    software.addEventListener('click',event=>{
      const link=event.target.closest('a[data-chapter],a[data-restart]');
      if(!link||!plainClick(event))return;
      event.preventDefault();
      remember(link);
      select(find(link.dataset.chapter),true);
    });
    player.video.addEventListener('timeupdate',()=>{
      if(player.video.paused)return;
      const t=player.video.currentTime+.008;
      let current;
      for(const chapter of chapters)if(chapter.time<=t)current=chapter;
      mark(current);
    });
    select(find(location.hash.slice(1)));
    window.addEventListener('hashchange',()=>{
      const chapter=find(location.hash.slice(1));
      if(chapter||!location.hash)select(chapter);
    });
  }

  // A familiar little face from the grove. Seven keys, no storage.
  let progress=0;
  const signature='farland';
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.isComposing||
       document.querySelector('dialog[open]')||event.key.length!==1||
       event.target.closest('input,textarea,select,[contenteditable]'))return;
    const letter=event.key.toLowerCase();
    progress=letter===signature[progress]?progress+1:Number(letter===signature[0]);
    if(progress!==signature.length)return;
    progress=0;
    const mark=document.querySelector('.wordmark img');
    if(!mark||mark.dataset.secret)return;
    const src=mark.src;
    mark.dataset.secret='found';
    mark.src='/portfolio/kabir.svg';
    if(!reduce.matches)mark.animate?.([{transform:'rotate(-10deg)'},{transform:'rotate(8deg)'},{transform:'rotate(0)'}],{duration:450});
    setTimeout(()=>{mark.src=src;delete mark.dataset.secret;},6200);
  });
})();
