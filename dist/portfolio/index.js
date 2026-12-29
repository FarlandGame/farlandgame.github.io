(() => {
  'use strict';
  const controls=document.querySelector('.shot-controls');
  const cover=document.querySelector('.backdrop');
  const action=document.querySelector('.watch');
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
      action.href=room.link(next,'en');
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

  // The cover is a frame from the actual chapter. An unopened reel transfers
  // no video bytes, including when a project links to a chapter by name.
  const movie=document.querySelector('.reel-preview video');
  const coverButton=document.querySelector('.reel-cover');
  if(movie&&coverButton&&room){
    const firstPoster=movie.poster;
    let startAt=0;
    function cueChapter(){
      const link=Array.from(document.querySelectorAll('[data-chapter]')).find(el=>el.dataset.chapter===location.hash.slice(1));
      if(!link&&location.hash&&location.hash!=='#top')return;
      movie.pause();
      startAt=link?Number(link.dataset.filmSeek):0;
      if(movie.readyState){movie.currentTime=startAt;return;}
      movie.controls=false;
      movie.poster=link?room.base+'software-'+link.dataset.chapter+'.webp':firstPoster;
      const name=link?.closest('article').querySelector('h3').textContent.replace('↗','').trim();
      coverButton.setAttribute('aria-label',name?'Play from '+name:'Play software reel');
      coverButton.querySelector('strong').textContent=name?'Play from '+link.textContent.trim():'Play reel';
      coverButton.hidden=false;
    }
    const showPlayer=()=>{coverButton.hidden=true;movie.controls=true;};
    movie.addEventListener('play',showPlayer);
    coverButton.addEventListener('click',()=>{
      showPlayer();
      if(startAt)movie.currentTime=startAt;
      movie.focus({preventScroll:true});movie.play().catch(()=>{});
    });
    cueChapter();
    window.addEventListener('hashchange',cueChapter);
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
    if(mark.dataset.secret)return;
    const src=mark.src;
    mark.dataset.secret='found';
    mark.src='/portfolio/kabir.svg';
    if(!reduce.matches)mark.animate?.([{transform:'rotate(-10deg)'},{transform:'rotate(8deg)'},{transform:'rotate(0)'}],{duration:450});
    setTimeout(()=>{mark.src=src;delete mark.dataset.secret;},6200);
  });
})();
