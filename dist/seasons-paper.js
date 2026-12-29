/*! 03 / 04  ·  Farland_game  ·  Bardiya Alizadeh, also known as Kabir
 *  The last fold lands where the four films are waiting. Try the portfolio source.
 *                   /\
 *             _    /||\    _       کاغذ را تا زدم
 *            / \  / || \  / \      یک بار بال شد، یک بار خاطره.
 *           /___\/__||__\/___\
 *                 \_||_/
 */
(() => {
  'use strict';
  const picture=name=>`<img draggable="false" alt="" src="assets/seasons/${name}.webp">`;
  const smooth=x=>x*x*(3-2*x);
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=x=>Math.min(1,Math.max(0,x));

  function orange({stage,lang,reduced,sound,progress,complete,listen,frame,labels}){
    const winds=['left','center','right'];
    const stops=[0,2,1,0];
    const heights=[.385,.31,.395,.32];
    const number=new Intl.NumberFormat(lang);
    const field=document.createElement('div');
    field.className='wind-field';
    field.innerHTML=`<svg class="wind-course" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="100" vector-effect="non-scaling-stroke" />
      </svg>
      <button type="button" class="wind-ring" data-wind-gate>
        ${picture('gate')}<span aria-hidden="true"></span>
      </button>
      <div class="wind-plane" aria-hidden="true">
        <i></i><i></i>${picture('glider')}
      </div>`;
    stage.append(field);
    const ring=field.querySelector('.wind-ring'),plane=field.querySelector('.wind-plane');
    const trace=field.querySelector('path');
    let index=0, lane=1, x=.5, bank=0, journey=null, clock=0, finished=false;
    let portrait=stage.clientWidth<stage.clientHeight;
    const [wu,hu]=CSS.supports('width','1cqw')?['cqw','cqh']:['vw','vh'];
    // Keep both outer lanes clear of the temples in wide view, and leave
    // a thumb's width of room around the paper tip on narrow screens.
    const laneX=i=>.5+(i-1)*(portrait?.29:.238);
    const at=(u,v,scale=1,rotation=0)=>`translate3d(${(u*100).toFixed(3)}${wu},${(v*100).toFixed(3)}${hu},0) translate(-50%,-50%) rotate(${rotation.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
    const home=.659;
    function guide(){
      const dest=laneX(stops[index]);
      trace.setAttribute('d',`M${x*1000} ${(home-.04)*1000} Q${x*1000} ${(home+heights[index])*500} ${dest*1000} ${heights[index]*1000}`);
    }
    function positionGate(){
      const target=stops[index];
      ring.style.transform=at(laneX(target),heights[index]);
      ring.dataset.windGate=winds[target];
      ring.setAttribute('aria-label',`${labels.gate} ${number.format(index+1)} · ${labels[winds[target]]}`);
      guide();
    }
    function ready(){
      positionGate();
      field.classList.remove('wind-sailing');
      ring.removeAttribute('aria-disabled');
      ring.style.opacity='';
      plane.style.transform=at(x,home);
      if(!reduced)ring.querySelector('span').animate?.([{opacity:0},{opacity:1}],{duration:280});
    }
    function finishFlight(){
      x=laneX(lane);bank=0;journey=null;
      progress(++index,stops.length);
      finished=index===stops.length;
      if(finished){
        field.classList.add('wind-home');
        if(reduced)plane.style.transform=at(x,heights[index-1],.72);
        complete();
      }else{
        sound(1);
        ready();
      }
    }
    function steer(to){
      if(finished||journey||to<0||to>2)return;
      lane=to;
      if(lane===stops[index]){
        ring.setAttribute('aria-disabled','true');
        field.classList.add('wind-sailing');
        if(reduced){finishFlight();return;}
        journey={from:x,start:clock};
        sound(0);
      }else{
        if(reduced){x=laneX(lane);plane.style.transform=at(x,home);}
        guide();sound(0);
      }
    }
    // A gate waits for its pilot. Once aligned, a quadratic banking turn
    // carries the glider through it before the brass hoop slips past camera.
    function fly(now,dt){
      clock=now;
      if(finished||reduced)return;
      if(!journey){
        const target=laneX(lane), dx=target-x;
        if(Math.abs(dx)>.0005){x+=dx*(1-Math.exp(-dt*11));guide();}
        bank=mix(bank,Math.sign(dx)*Math.min(22,Math.abs(dx)*130),1-Math.exp(-dt*8));
        plane.style.transform=at(x,home+Math.sin(now*2.7)*.006,1,bank+1.6*Math.sin(now*1.7));
        return;
      }
      const target=laneX(lane),y=heights[index],last=index===stops.length-1;
      const t=now-journey.start, approach=smooth(clamp(t/.565)),near=smooth(clamp((t-.5)/.4));
      const curve=Math.sin(Math.PI*approach);
      x=mix(journey.from,target,approach);
      const h=mix(home,y,approach)-curve*.06;
      const lean=Math.sign(target-journey.from)*curve*36;
      const elevation=last?mix(h,.277,near):mix(h,home,near);
      plane.style.transform=at(x,elevation,1-approach*.43+near*(last?-.24:.43),lean);
      ring.style.transform=at(target,y+near*.43,1+approach*.28+near*2.3);
      ring.style.opacity=String(1-near);
      if(t>=.90)finishFlight();
    }
    function resize(){
      portrait=stage.clientWidth<stage.clientHeight;
      if(!journey&&!finished){x=laneX(lane);positionGate();plane.style.transform=at(x,home);}
    }
    progress(0,stops.length);ready();
    listen(window,'resize',resize,{passive:true});
    listen(field,'click',event=>{
      if(finished||journey)return;
      if(ring.contains(event.target)){steer(stops[index]);return;}
      const bounds=field.getBoundingClientRect();
      const u=(event.clientX-bounds.left)/bounds.width;
      const halfLane=(laneX(2)-.5)*.5;
      steer(u<.5-halfLane?0:u>.5+halfLane?2:1);
    });
    listen(document,'keydown',event=>{
      if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||finished)return;
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      if(!event.repeat)steer(lane+(event.key==='ArrowRight'?1:-1));
    });
    if(!reduced)frame(fly);
  }

  function pink({stage,lang,reduced,sound,progress,complete,listen,delay,labels}){
    const faces=['koi','crane','peony'];
    const pack=faces.concat(faces);
    for(let i=pack.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pack[i],pack[j]]=[pack[j],pack[i]];
    }
    const number=new Intl.NumberFormat(lang);
    const cardName=i=>`${labels.tile} ${number.format(i+1)}`;
    const deck=document.createElement('div');
    deck.className='fold-deck';
    deck.innerHTML=pack.map((face,i)=>`<button type="button" class="fold-tile" data-paper-tile="${i}" aria-pressed="false">
        <span class="fold-leaf" aria-hidden="true">
          <span class="fold-back">${picture('seal')}</span>
          <span class="fold-front">${picture(face)}</span>
        </span>
        <span class="fold-mark" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M4 10l4 4 8-9"/></svg></span>
      </button>`).join('');
    stage.append(deck);
    const cards=Array.from(deck.querySelectorAll('button'));
    const solved=new Set();
    let first=-1,blocked=false;
    progress(0,faces.length);
    function flip(i,open){
      const card=cards[i];
      card.setAttribute('aria-pressed',String(open));
      card.setAttribute('aria-label',open?`${cardName(i)} · ${labels[pack[i]]}`:cardName(i));
    }
    function turn(i,keyboard){
      if(blocked||solved.has(i)||first===i)return;
      flip(i,true);
      if(first===-1){
        first=i;sound(0);return;
      }
      const j=first;
      first=-1;
      if(pack[i]!==pack[j]){
        blocked=true;sound(0);
        delay(()=>{flip(j,false);flip(i,false);blocked=false;},reduced?730:950);
        return;
      }
      for(const k of [i,j]){
        solved.add(k);
        cards[k].setAttribute('aria-disabled','true');
        cards[k].tabIndex=-1;
      }
      progress(solved.size/2,faces.length);
      if(solved.size===pack.length){
        blocked=true;
        // Let the last face come into view before the lanterns bloom.
        delay(()=>{deck.classList.add('fold-bloom');complete();},reduced?0:280);
      }else{
        sound(1);
        if(keyboard)cards.find((_,k)=>!solved.has(k)).focus({preventScroll:true});
      }
    }
    cards.forEach((card,i)=>{
      flip(i,false);
      listen(card,'click',e=>turn(i,e.detail===0));
    });
    listen(deck,'keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
      const i=cards.indexOf(e.target);
      if(i<0)return;
      e.preventDefault();
      const columns=cards[0].offsetTop===cards[2].offsetTop?3:2;
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
      // The row may already be finished. Wrap to the next face-down tile.
      let k=i;
      for(let count=0;count<pack.length;count++){
        k=(k+step+pack.length)%pack.length;
        if(!solved.has(k)&&k!==i){cards[k].focus({preventScroll:true});return;}
        if(k===i)break;
      }
      cards.find((_,n)=>n!==i&&!solved.has(n))?.focus({preventScroll:true});
    });
  }
  window.FarlandPaperScenes={orange,pink};
})();
