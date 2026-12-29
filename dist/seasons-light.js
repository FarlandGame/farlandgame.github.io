/*!
 *             .     '        .
 *       \ /   o       _      |        A tree sent five lights out looking
 *    . --*--      _.-' '-._ -+-       for Kabir. He brought back a sun.
 *       / \     .'   _|_   '.|        Bardiya Alizadeh · Farland_game
 */
(() => {
  'use strict';
  function put(parent, className, tag='span') {
    const node = document.createElement(tag);
    node.className = className;
    parent.append(node);
    return node;
  }

  // Buttons stay put while their painted wings drift. A tap follows a tap
  // target, even on a narrow phone while the letterbox is changing size.
  function controls(host, prefix, count, label, lang, listen) {
    const list = [];
    const number = new Intl.NumberFormat(lang);
    function focusNext(index, direction=1) {
      for (let step=1;step<=list.length;step++) {
        const node=list[(index+step*direction+list.length)%list.length];
        if (!node.disabled) {
          node.focus({preventScroll:true});
          return;
        }
      }
    }
    for (let i=0;i<count;i++) {
      const button=put(host,prefix,'button');
      button.type='button';
      button.setAttribute('aria-label',label+' '+number.format(i+1));
      listen(button,'keydown',event=>{
        if(event.altKey || event.ctrlKey || event.metaKey)return;
        if(event.repeat && (event.key==='Enter'||event.key===' '))event.preventDefault();
        if(['ArrowRight','ArrowDown','ArrowUp','ArrowLeft'].includes(event.key)) {
          event.preventDefault();
          focusNext(i,event.key==='ArrowRight'||event.key==='ArrowDown'?1:-1);
        }
      });
      list.push(button);
    }
    return {list,focusNext};
  }

  function green({stage,lang,reduced,sound,progress,complete,listen,delay,frame,labels}) {
    // All coordinates are fractions of the uncropped viewing area, starting
    // clockwise above the left-hand bough. Endpoints keep the same horizon.
    const spots=[[.29,.306],[.69,.258],[.811,.516],[.604,.726],[.192,.634]];
    const count=spots.length;
    const forest=put(stage,'fl-forest','div');
    if(reduced)forest.classList.add('fl-still');
    const hollow=put(forest,'fl-hollow');
    const pool=put(forest,'fl-pool');
    put(pool,'fl-water');
    const {list,focusNext}=controls(forest,'fl-firefly',count,labels.firefly,lang,listen);
    const flights=[];
    let selected=0,landed=0,lastTime=null;

    function hit(index) {
      const star=put(hollow,'fl-spark');
      star.style.setProperty('--fl-angle',index*72+'deg');
      hollow.style.setProperty('--fl-glow',String(.18+.164*(++landed)));
      const ripple=put(pool,'fl-ripple');
      delay(()=>ripple.remove(),1100);
      if(landed===count) {
        forest.classList.add('fl-bloom');
        complete();
      }
    }

    list.forEach((button,index)=>{
      const [x,y]=spots[index];
      button.style.left=x*100+'%';
      button.style.top=y*100+'%';
      button.style.setProperty('--fl-lag',(-.81*index)+'s');
      button.style.setProperty('--fl-side',x<.5?'1':'-1');
      button.style.setProperty('--fl-tilt',(index%2?-13:12)+'deg');
      const wing=put(button,'fl-wing');
      wing.setAttribute('aria-hidden','true');
      put(put(wing,'fl-lantern'),'fl-shell');
      listen(button,'click',event=>{
        if(button.disabled)return;
        const byKeys=event.detail===0;
        button.disabled=true;
        if(byKeys)focusNext(index);
        progress(++selected,count);
        sound(1);
        if(reduced) {
          button.hidden=true;
          hit(index);
          return;
        }
        // A little lift before the turn. Stagger the waypoints so several
        // insects tapped together don't fly along the same curve.
        const side=x<.5?-1:1;
        const curve=[
          [x,y], [x+.095*side,y-(index%2?.1:.16)],
          [.5+.107*side,.29+.065*index], [.5,.535]
        ];
        const tail=Array.from({length:10},(_,i)=>{
          const dot=put(forest,'fl-tail');
          dot.style.setProperty('--fl-size',(8-i*.66)+'px');
          return dot;
        });
        button.classList.add('fl-sent');
        flights.push({button,curve,index,tail,start:lastTime,duration:.72+index*.024});
      });
    });

    progress(0,count);
    if(!reduced)frame(time=>{
      lastTime=time;
      for(let i=flights.length-1;i>=0;i--){
        const flight=flights[i],{button,curve,index,tail,duration}=flight;
        if(flight.start===null)flight.start=time;
        const t=Math.max(0,(time-flight.start)/duration);
        const point=(el,phase)=>{
          const u=Math.min(1,Math.max(0,phase));
          const v=u*u*(3-2*u),w=1-v;
          const coord=axis=>100*(w*w*w*curve[0][axis]+3*w*w*v*curve[1][axis]+3*w*v*v*curve[2][axis]+v*v*v*curve[3][axis]);
          el.style.left=coord(0)+'%';
          el.style.top=coord(1)+'%';
        };
        point(button,t);
        tail.forEach((dot,j)=>{
          const phase=t-.021*(j+1);
          point(dot,phase);
          dot.style.opacity=String(phase<=0 || phase>=1?0:1-j*.083);
        });
        if(t>=1 && !button.hidden){
          button.hidden=true;
          hit(index);
        }
        if(t>1.23){
          for(const dot of tail)dot.remove();
          flights.splice(i,1);
        }
      }
    });
    return ()=>{flights.length=0;forest.remove()};
  }

  function yellow({stage,lang,reduced,sound,progress,complete,listen,delay,labels}) {
    const sky=put(stage,'fl-sky','div');
    if(reduced)sky.classList.add('fl-still');
    const sun=put(sky,'fl-sun');
    put(sun,'fl-rays');
    put(sun,'fl-limb');
    put(sun,'fl-moon');
    put(sun,'fl-bead');
    const dial=put(sky,'fl-dial','div');
    const turns=[-180,-90,-270];
    const {list,focusNext}=controls(dial,'fl-orbit',turns.length,labels.ring,lang,listen);
    let aligned=0;
    progress(0,list.length);
    list.forEach((button,index)=>{
      const disc=put(button,'fl-disc');
      button.setAttribute('aria-pressed','false');
      button.dataset.ring=String(index+1);
      const target=put(disc,'fl-socket');
      target.setAttribute('aria-hidden','true');
      const wheel=put(disc,'fl-wheel');
      wheel.setAttribute('aria-hidden','true');
      wheel.style.setProperty('--fl-turn',turns[index]+'deg');
      put(wheel,'fl-gem');
      listen(button,'click',event=>{
        if(turns[index]===0)return;
        turns[index]+=90;
        wheel.style.setProperty('--fl-turn',turns[index]+'deg');
        if(turns[index]){
          sound(0);
          return;
        }
        button.disabled=true;
        button.setAttribute('aria-pressed','true');
        if(event.detail===0)focusNext(index);
        progress(++aligned,list.length);
        sound(1);
        if(aligned===list.length) {
          delay(()=>{
            sky.classList.add('fl-eclipse');
            complete();
          },reduced?0:360);
        }
      });
    });
    put(dial,'fl-crown');
    return ()=>sky.remove();
  }
  window.FarlandLightScenes={green,yellow};
})();
