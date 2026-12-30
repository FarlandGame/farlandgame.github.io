import {ground,spawn,eye,move,region,portal,runs,curtains,boundary,arches} from './field-plan.mjs?v=49';
import {walkTo,destinations} from './field-path.mjs?v=49';
import {paint,contextFor} from './field-gl.mjs?v=49.1';
import {paint as sketch} from './field-flat.mjs?v=49.1';

const texts={
  en:['Field 49','Field map','Move with WASD or the arrows. Drag to look around.','Move with the left pad. Drag to look around.','Step into the forest','Walk to a landmark','The forest door','Water tower','Empty frames','Behind the sky','Close map','Stop walking','Walk','You are here','Choose a spot on open ground.','Drag to look. Use the map to walk to a landmark.'],
  fa:['دشت ۴۹','نقشهٔ دشت','با کلیدهای جهت یا WASD راه برو. برای نگاه کردن، تصویر را بکش.','با دستهٔ چپ راه برو. برای نگاه کردن، تصویر را بکش.','ورود به جنگل','مقصدت را انتخاب کن','درِ جنگل','برج آب','قاب‌های خالی','پشت آسمان','بستن نقشه','توقف','راه رفتن','اینجا هستی','کمی از مانع فاصله بگیر.','برای نگاه کردن تصویر را بکش. از روی نقشه هم می‌توانی به مقصد برسی.'],
  ja:['第49野原','野原の地図','WASDか矢印キーで移動。ドラッグで見回す。','左のパッドで移動。ドラッグで見回す。','森へ入る','行き先を選ぼう','森の扉','給水塔','空の額縁','空の裏側','地図を閉じる','立ち止まる','移動','現在地','障害物から少し離れてください。','ドラッグで視点を変え、地図から目的地へ歩けます。'],
  es:['Campo 49','Mapa del campo','Usa WASD o las flechas para moverte. Arrastra para mirar.','Muévete con el mando izquierdo. Arrastra para mirar.','Entrar en el bosque','Elige un destino','Puerta del bosque','Torre de agua','Marcos vacíos','Detrás del cielo','Cerrar mapa','Detenerse','Caminar','Estás aquí','Aléjate un poco del obstáculo.','Arrastra para mirar. Elige un destino en el mapa para caminar.'],
  ru:['Поле 49','Карта поля','Иди с помощью WASD или стрелок. Потяни, чтобы осмотреться.','Двигайся левым стиком. Потяни, чтобы осмотреться.','Войти в лес','Куда пойдём?','Вход в лес','Водонапорная башня','Пустые рамы','За небом','Закрыть карту','Остановиться','Идти','Вы здесь','Отойди от препятствия.','Потяни, чтобы осмотреться. На карте можно выбрать маршрут.'],
  ko:['49번 들판','들판 지도','WASD 또는 방향키로 이동하고 드래그해서 둘러보세요.','왼쪽 패드로 이동하고 드래그해서 둘러보세요.','숲으로 들어가기','목적지를 고르세요','숲의 문','급수탑','빈 액자','하늘 뒤편','지도 닫기','멈추기','걷기','현재 위치','장애물에서 조금 떨어지세요.','드래그로 둘러보고 지도에서 목적지를 고르세요.'],
  zh:['49 号草地','草地地图','用 WASD 或方向键行走，拖动环顾四周。','用左侧摇杆行走，拖动环顾四周。','走进森林','选择目的地','森林之门','水塔','空画框','天空背后','关闭地图','停止行走','行走','你在这里','请离障碍物远一点。','拖动环顾四周，可在地图上选择目的地。']
};
const mapIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" width="21" height="21" aria-hidden="true"><path d="M2.8 5.2 9 2.8l6 2.4 6.2-2.4v16L15 21.2l-6-2.4-6.2 2.4ZM9 2.8v16M15 5.2v16"/></svg>';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
const bearing=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const ids=Object.keys(destinations);
function mapBody(t){
  const [x0,z0,x1,z1]=boundary;
  const line=list=>list.map(([a,b,c,d])=>'M'+a+' '+(-b)+'L'+c+' '+(-d)).join('');
  return `<button type="button" class="field-close" aria-label="${t[10]}">×</button>
    <h3 id="field-plan-title">${t[5]}</h3>
    <div class="field-drawing">
      <svg viewBox="${x0-6} ${-z1-6} ${x1-x0+12} ${z1-z0+12}" fill="none" role="img" aria-label="${t[1]}">
        <defs>
          <pattern id="field-graticule" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" stroke="#688056" stroke-width=".2" opacity=".66"/></pattern>
        </defs>
        <rect x="${x0}" y="${-z1}" width="${x1-x0}" height="${z1-z0}" fill="url(#field-graticule)"/>
        <g stroke="#758862" stroke-width=".37" opacity=".42">${[10,15,20,25,30,35,40].map(n=>`<ellipse cx="22" cy="-41" rx="${n*.68}" ry="${n*.8}" transform="rotate(36 22 -41)"/>`).join('')}</g>
        <path stroke="#65684c" stroke-dasharray="1.1 .65" stroke-width=".69" d="${line(runs)}"/>
        <path stroke="#4d8190" stroke-width="1.42" d="${line(curtains)}"/>
        <path stroke="#52684a" stroke-width=".8" d="${line(arches.map(([x,z])=>[x,z-1.86,x,z+1.86]))}"/>
        ${ids.map((id,i)=>`<g data-pin="${id}" transform="translate(${destinations[id][0]},${-destinations[id][1]})"><circle r="8" fill="transparent"/><circle r="4.25" fill="#204332"/><text y=".35" fill="#fffbed" font-family="system-ui" text-anchor="middle" dominant-baseline="middle" font-weight="700" font-size="5">${i+1}</text></g>`).join('')}
        <g class="field-here" aria-label="${t[13]}"><path d="M0 -4.4 3.2 3.4 0 2.2 -3.2 3.4Z" fill="#d64c21" stroke="#fff9ed" stroke-width=".65"/></g>
      </svg>
    </div>
    <div class="field-choices">${ids.map((id,i)=>`<button type="button" data-trail="${id}"><b>${i+1}</b>${t[i+6]}</button>`).join('')}</div>
    <p class="field-location"><i></i>${t[13]}</p>`;
}

// Some older browsers support workers but cannot use canvas text in them.
// In that case the same mesh can still be assembled on the main thread.
function buildField(small,flat,signal){
  if(signal.aborted||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return null;
  return new Promise(resolve=>{
    let worker,timer;
    const cancel=()=>finish(null);
    function finish(mesh){
      clearTimeout(timer);
      signal.removeEventListener('abort',cancel);
      worker?.terminate();
      resolve(mesh);
    }
    try{
      worker=new Worker(new URL('./field-worker.mjs?v=49.1',import.meta.url),{type:'module'});
      worker.onmessage=e=>finish(e.data);
      worker.onerror=e=>{e.preventDefault();cancel()};
      worker.onmessageerror=cancel;
      signal.addEventListener('abort',cancel,{once:true});
      timer=setTimeout(cancel,9000);
      worker.postMessage({small,flat});
    }catch{cancel()}
  });
}

export async function explore({stage,scene,lang,reduced,sound,listen,enter,signal,textures}){
  const small=Math.min(innerWidth,innerHeight)<650;
  let canvas=document.createElement('canvas'),artist=null;
  let webgl=false;
  try{webgl=!!contextFor(canvas)}catch{}
  const [prepared,images]=await Promise.all([buildField(small,!webgl,signal),textures]);
  const closeMaps=()=>{prepared?.shadow.close();prepared?.signs.close()};
  if(signal.aborted){closeMaps();return}
  if(!images){closeMaps();throw Error('The sky or the meadow could not be decoded.')}
  const t=texts[lang]||texts.en,rtl=lang==='fa',touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
  const hint=scene.querySelector('#season-hint'),heading=scene.querySelector('#season-title');
  heading.textContent=t[0];hint.textContent=touch?t[3]:t[2];
  const fold=document.createElement('button');
  fold.className='field-fold';fold.type='button';fold.innerHTML=mapIcon;
  fold.title=t[1]+' (M)';fold.setAttribute('aria-label',t[1]);fold.setAttribute('aria-haspopup','dialog');
  scene.querySelector('.season-tools>div').prepend(fold);
  stage.innerHTML=`<div class="field-pad" role="img" aria-label="${t[12]}"><i></i></div>
    <div class="field-call" dir="${rtl?'rtl':'ltr'}">
      <button class="field-door" hidden><kbd>E</kbd>${t[4]}</button>
      <button class="field-stop" hidden><span aria-hidden="true">Ⅱ</span>${t[11]}</button>
    </div>
    <dialog class="field-plan" aria-labelledby="field-plan-title" dir="${rtl?'rtl':'ltr'}">${mapBody(t)}</dialog>`;
  const plan=stage.querySelector('.field-plan'),here=plan.querySelector('.field-here');
  const pad=stage.querySelector('.field-pad'),thumb=pad.firstElementChild,door=stage.querySelector('.field-door'),hold=stage.querySelector('.field-stop');
  const cam={x:spawn[0],z:spawn[1],y:ground(...spawn)+eye,yaw:-.042,pitch:.073};
  const keys=new Set(),stick={x:0,z:0};
  canvas.className='field-pov';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',t[15]);
  stage.prepend(canvas);
  let raf=0,stopped=false,pointer,padId,origin,previous=0,clock=0,wind=0,gesture=0,stride=0,rest=0;
  let path=[],aim='',changed=true,moving=false,nearby=false,lastArea='field',quiet=false,sinceDraw=0;
  const mapPoint=()=>here.setAttribute('transform','translate('+cam.x+','+(-cam.z)+') rotate('+(cam.yaw*180/Math.PI)+')');
  function wake(){
    if(!raf&&!document.hidden&&!stopped&&!plan.open&&!signal.aborted)raf=requestAnimationFrame(loop);
  }
  function stopWalk(){
    path=[];aim='';hold.hidden=true;
    if(!nearby)scene.classList.remove('has-call');
  }
  function release(){
    keys.clear();pointer=padId=null;stick.x=stick.z=0;
    thumb.style.transform='';stage.classList.remove('field-dragging');previous=0;
  }
  function hideMap(){
    if(!plan.open)return;
    plan.close();scene.classList.remove('at-map');changed=true;previous=0;
    scene.focus({preventScroll:true});wake();
  }
  function openMap(){
    if(plan.open){hideMap();return;}
    release();mapPoint();plan.showModal();scene.classList.add('at-map');
    const visited=region(cam);
    plan.querySelectorAll('[data-trail]').forEach(button=>{
      if(button.dataset.trail===visited)button.setAttribute('aria-current','location');
      else button.removeAttribute('aria-current');
    });
    sound(0);
  }
  function guided(name){
    stopWalk();hideMap();
    path=walkTo(cam,name);
    if(!path.length){
      hint.textContent=t[14];scene.classList.remove('field-quiet');quiet=false;
      return;
    }
    aim=name;gesture=clock;hold.hidden=false;door.hidden=true;
    scene.classList.add('has-call');
  }
  function updateGuide(){
    const area=region(cam);
    if(area!==lastArea){
      lastArea=area;heading.textContent=area==='field'?t[0]:t[6+ids.indexOf(area)];
      scene.classList.remove('field-travel');rest=clock;
    }
    const hereNow=portal(cam)&&!aim;
    if(hereNow!==nearby){nearby=hereNow;if(hereNow)sound(1);}
    door.hidden=!nearby;
    scene.classList.toggle('has-call',nearby||!!aim);
    if(!quiet&&gesture&&clock-gesture>1.3){quiet=true;scene.classList.add('field-quiet');}
    if(quiet&&clock-rest>3.75)scene.classList.add('field-travel');
  }
  function through(){
    if(!nearby||stopped||plan.open)return;
    stopped=true;release();stopWalk();cancelAnimationFrame(raf);raf=0;sound(2);
    if(reduced||!stage.animate){enter();return;}
    scene.classList.add('field-leaving');
    const out=stage.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.09)'}],{duration:540,easing:'ease-in',fill:'forwards'});
    out.onfinish=enter;
  }
  function moveAlong(dt){
    if(!aim)return false;
    const [x,z]=path[0],dx=x-cam.x,dz=z-cam.z,dist=Math.hypot(dx,dz);
    const facing=dist>.038?Math.atan2(dx,dz):destinations[aim][2];
    const turn=bearing(cam.yaw,facing);
    cam.yaw+=clamp(turn,-dt*2.9,dt*2.9);
    let tilt=.072;
    if(path.length===1){
      if(aim==='tower'&&dist<6)tilt=.618;
      if(aim==='back'&&dist<4)tilt=-.106;
    }
    cam.pitch+=clamp(tilt-cam.pitch,-dt,dt);
    if(dist<=.038){
      if(path.length>1)path.shift();
      else if(Math.abs(turn)<.055&&Math.abs(tilt-cam.pitch)<.09){
        stopWalk();sound(0);
      }
    }else if(Math.abs(turn)<1.07){
      const step=Math.min(dist,4.6*dt);
      move(cam,dx*step/dist,dz*step/dist);
    }
    return true;
  }
  const pressed=(...codes)=>Number(codes.some(c=>keys.has(c)));
  function walk(dt){
    const dx=pressed('KeyD')-pressed('KeyA')+stick.x;
    const dz=pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown')+stick.z;
    const turn=pressed('ArrowRight','KeyL')-pressed('ArrowLeft','KeyJ');
    const tilt=pressed('KeyI','PageUp')-pressed('KeyK','PageDown');
    const x=cam.x,z=cam.z;

    let active=moveAlong(dt);
    if(dt>0&&(dx||dz||turn||tilt)){
      const factor=(pressed('ShiftLeft','ShiftRight')?6.75:3.85)*dt/Math.max(1,Math.hypot(dx,dz));
      cam.yaw+=turn*dt*1.72;cam.pitch=clamp(cam.pitch+tilt*dt*1.02,-1.23,1.31);
      const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw);
      move(cam,(dx*c+dz*s)*factor,(dz*c-dx*s)*factor);
      active=true;
    }
    const walked=Math.hypot(cam.x-x,cam.z-z);
    if(walked>.001){
      const half=Math.floor(stride/.87);stride+=walked;
      if(Math.floor(stride/.87)!==half)sound('step');
    }
    cam.y=ground(cam.x,cam.z)+eye+(reduced?0:Math.sin(stride*7.222)*.016);
    return active;
  }
  function loop(now){
    raf=0;
    if(plan.open||document.hidden||stopped||signal.aborted)return;
    const elapsed=previous?(now-previous)/1000:1/60;
    const dt=Math.max(.001,Math.min(.18,elapsed));
    previous=now;clock+=dt;
    moving=walk(dt);
    if(clock>=wind){wind=clock+2.9;sound('breeze');}
    updateGuide();
    if(changed||moving||(!reduced&&scene.dataset.field==='webgl'&&now-sinceDraw>82)){
      artist.draw(cam,reduced?1:clock,moving,elapsed);sinceDraw=now;changed=false;
    }
    if(!reduced||moving||pointer||keys.size||padId!=null)wake();
    else previous=0;
  }
  function respond(){stopWalk();if(!gesture)gesture=clock||.001;changed=true;wake()}
  function attach(){
    listen(canvas,'pointerdown',e=>{
      if(pointer||e.button!==0||stopped)return;
      e.preventDefault();scene.focus({preventScroll:true});respond();
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:cam.yaw,pitch:cam.pitch};
      canvas.setPointerCapture(e.pointerId);stage.classList.add('field-dragging');
    });
    listen(canvas,'pointermove',e=>{
      if(e.pointerId!==pointer?.id)return;
      const scale=clamp(2.94/canvas.clientWidth,.00265,.00638);
      cam.yaw=pointer.yaw+(pointer.x-e.clientX)*scale;
      cam.pitch=clamp(pointer.pitch+(e.clientY-pointer.y)*scale,-1.23,1.31);
      changed=true;wake();
    });
    function end(e){
      if(e.pointerId!==pointer?.id)return;
      if(e.type==='pointerup'&&Math.hypot(pointer.x-e.clientX,pointer.y-e.clientY)<9&&nearby)through();
      pointer=null;stage.classList.remove('field-dragging');
    }
    for(const action of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,action,end);
    listen(canvas,'contextmenu',e=>e.preventDefault());
  }
  function flat(mesh){
    const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement;
    artist=sketch(canvas,images,mesh);
    scene.dataset.field='canvas';changed=true;attach();wake();
  }
  try{
    artist=webgl&&paint(canvas,images,small,reduced,prepared);
    if(artist){
      scene.dataset.field='webgl';
      attach();
      listen(canvas,'webglcontextlost',e=>{
        if(e.target!==canvas||signal.aborted||stopped)return;
        release();artist.dispose();flat();
      },{once:true});
    }else flat(webgl?null:prepared);
  }catch(e){console.warn('Switching to the painted view',e);flat();}
  finally{closeMaps()}
  listen(fold,'click',openMap);
  listen(plan.querySelector('.field-close'),'click',hideMap);
  listen(plan,'click',e=>{
    const target=e.target.closest('[data-trail],[data-pin]');
    if(target)guided(target.dataset.trail||target.dataset.pin);
    else if(e.target===plan){
      const r=plan.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideMap();
    }
  });
  listen(plan,'cancel',e=>{e.preventDefault();hideMap()});
  listen(door,'click',through);
  listen(hold,'click',()=>{stopWalk();scene.focus({preventScroll:true});wake()});
  const actions=new Set(['KeyW','KeyS','KeyA','KeyD','KeyI','KeyJ','KeyK','KeyL','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','ShiftLeft','ShiftRight']);
  listen(document,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.defaultPrevented||stopped)return;
    if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)openMap();return;}
    if(plan.open)return;
    if((e.code==='KeyE'||(e.key==='Enter'&&e.target===scene))&&nearby){e.preventDefault();if(!e.repeat)through();return;}
    if(!actions.has(e.code))return;
    if(!e.code.startsWith('Shift'))e.preventDefault();
    if(e.repeat)return;
    keys.add(e.code);respond();
  });
  listen(document,'keyup',e=>{
    if(!keys.has(e.code))return;
    // Keep a very short press meaningful even on slow integrated graphics.
    if(!moving&&previous)walk(1/45);
    keys.delete(e.code);changed=true;wake();
  });
  function joystick(e){
    if(e.pointerId!==padId)return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    const r=origin.r,dist=Math.hypot(dx,dy),scale=1/Math.max(r,dist);
    stick.x=dist<4?0:dx*scale;stick.z=dist<4?0:-dy*scale;
    thumb.style.transform='translate('+stick.x*r+'px,'+(-stick.z*r)+'px)';
    wake();
  }
  listen(pad,'pointerdown',e=>{
    if(padId!=null||stopped)return;
    e.preventDefault();respond();padId=e.pointerId;
    const rect=pad.getBoundingClientRect();
    origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2,r:rect.width*.31};
    pad.setPointerCapture(padId);joystick(e);
  });
  listen(pad,'pointermove',joystick);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(pad,name,e=>{
    if(padId===e.pointerId){
      padId=null;stick.x=stick.z=0;thumb.style.transform='';changed=true;wake();
    }
  });
  listen(window,'blur',release);
  listen(document,'visibilitychange',()=>{
    release();if(document.hidden){cancelAnimationFrame(raf);raf=0;}
    else{changed=true;wake();}
  });
  listen(window,'resize',()=>{release();changed=true;wake()},{passive:true});
  listen(scene.querySelector('[data-season-btn=audio]'),'click',()=>{wind=0;wake()});
  wake();
  return {
    escape(){
      if(plan.open){hideMap();return true}
      return false;
    },
    destroy(){
      stopped=true;cancelAnimationFrame(raf);if(plan.open)plan.close();
      artist?.dispose();fold.remove();
      scene.classList.remove('field-quiet','field-travel','has-call','field-leaving');
      stage.classList.remove('field-dragging');delete scene.dataset.field;
    }
  };
}
