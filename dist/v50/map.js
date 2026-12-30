// Two lamps, nine chances. The console light is always violet.
//   ____  __
//  |  __|  /   Kabir • F_
//  | |_   /
//  |___|  ‾‾
(()=>{
 'use strict';
 const deck=new Audio(),status=document.querySelector('#audio-status');
 let current,button,bar,clock,turn=0;
 deck.preload='none';
 deck.loop=true;
 const time=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0');
 const setState=playing=>{
  if(!current)return;
  current.classList.toggle('live',playing);
  button.setAttribute('aria-label',(playing?'توقف موسیقی ':'پخش موسیقی ')+button.dataset.name)
 };
 function update(){
  if(!current||!Number.isFinite(deck.duration)||!deck.duration)return;
  const t=deck.currentTime;
  bar.max=deck.duration;bar.value=t;
  bar.setAttribute('aria-valuetext',time(t)+' / '+time(deck.duration));
  bar.parentElement.style.setProperty('--progress',(100*t/deck.duration)+'%');
  clock.textContent=time(t)
 }
 async function select(row,seek=null){
  const ticket=++turn;status.textContent='';
  if(current!==row){
   if(current){
    deck.pause();setState(false);bar.value=0;bar.removeAttribute('aria-valuetext');
    bar.parentElement.style.removeProperty('--progress');
    clock.textContent=clock.dataset.duration
   }
   current=row;button=row.querySelector('.play');bar=row.querySelector('input');clock=row.querySelector('time');
   clock.dataset.duration=clock.textContent;deck.src=button.href
  }else if(seek===null&&!deck.paused){deck.pause();return}
  if(seek!==null)deck.currentTime=seek;
  try{await deck.play()}
  catch(e){
   if(ticket===turn&&e.name!=='AbortError'){
    setState(false);
    status.textContent='پخش شروع نشد. دوباره امتحان کن یا فایل MP3 را باز کن.'
   }
  }
 }
 for(const row of document.querySelectorAll('.track')){
  const link=row.querySelector('.play'),range=row.querySelector('input');
  range.hidden=false;
  link.setAttribute('role','button');
  link.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();link.click()}});
  link.addEventListener('click',e=>{
   if(e.metaKey||e.shiftKey||e.ctrlKey||e.altKey)return;
   e.preventDefault();select(row)
  });
  range.addEventListener('input',()=>{
   if(row===current)deck.currentTime=Number(range.value);
   else select(row,Number(range.value))
  })
 }
 deck.addEventListener('playing',()=>setState(true));
 deck.addEventListener('pause',()=>setState(false));
 deck.addEventListener('timeupdate',update);
 deck.addEventListener('loadedmetadata',update);
 window.addEventListener('pagehide',()=>deck.pause())
})();
