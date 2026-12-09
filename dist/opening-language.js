/* Original animated language selection stage. */
window.createFarlandLanguageGate=function languageGateFactory(opts){
  'use strict';
  const {root,ctx,metrics,playCue,chooseLanguage,reduced,requestFrame}=opts;
  const languages=[
    {code:'fa',name:'فارسی',heading:'زبان خود را انتخاب کنید',sub:'ورود به استودیو',rtl:true},
    {code:'en',name:'English',heading:'Choose your language',sub:'Enter the studio'},
    {code:'ja',name:'日本語',heading:'言語を選択してください',sub:'スタジオへ'},
    {code:'ru',name:'Русский',heading:'Выберите свой язык',sub:'Войти в студию'},
    {code:'es',name:'Español',heading:'Elige tu idioma',sub:'Entrar al estudio'},
    {code:'ko',name:'한국어',heading:'언어를 선택하세요',sub:'스튜디오 입장'}
  ];
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=x=>1-(1-clamp(x))**3,TAU=Math.PI*2;
  const times={land:.83,enter:.99,spinEnd:1.77,shots:[2.40,3.33,4.26],break:4.26,menu:5.48,depart:1.0};
  let age=0,transition=0,selected=-1,headlineIndex=-1,visible=false,active=false,done=false;
  const fired=new Set();
  const layer=document.createElement('div');layer.className='opening-language-layer';layer.hidden=true;
  const title=document.createElement('h2');title.className='opening-language-title';title.setAttribute('aria-hidden','true');
  const sub=document.createElement('div');sub.className='opening-language-sub';sub.setAttribute('aria-hidden','true');
  const grid=document.createElement('div');grid.className='opening-language-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Choose your language / زبان خود را انتخاب کنید');
  const buttons=languages.map((l,i)=>{
    const b=document.createElement('button');b.type='button';b.className='opening-language-tile';b.dataset.language=l.code;b.lang=l.code;b.dir=l.rtl?'rtl':'ltr';
    const code=document.createElement('span');code.className='opening-language-code';code.textContent=String(i+1).padStart(2,'0')+' / '+l.code.toUpperCase();
    const name=document.createElement('strong');name.textContent=l.name;
    const arrow=document.createElement('span');arrow.className='opening-language-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    b.append(code,name,arrow);
    b.addEventListener('pointerenter',e=>{if(visible&&selected<0&&e.pointerType!=='touch')playCue('hover',i);});
    b.addEventListener('click',()=>{if(!active||!visible||selected>=0)return;selected=i;transition=0;chooseLanguage(l.code);playCue('select',i);layer.hidden=true;visible=false;buttons.forEach(x=>x.disabled=true);if(reduced){transition=times.depart;done=true;}requestFrame();});
    grid.append(b);return b;
  });
  layer.append(title,sub,grid);root.append(layer);
  let seed=548723;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const chips=Array.from({length:135},(_,i)=>({angle:rand()*TAU,speed:.28+rand()*.85,size:.7+rand()**2*6,spin:(rand()-.5)*12,rot:rand()*TAU,life:.35+rand()*.65,shot:i%3}));
  const embers=Array.from({length:44},()=>({angle:(rand()-.5)*1.7,speed:.3+rand()*.8,size:.6+rand()**2*2.3,life:.17+rand()*.26}));
  function geo(){
    const {W,H,M}=metrics(),mobile=W<610,cols=mobile?2:3,rows=6/cols;
    const gap=Math.max(9,Math.min(24,W*.018)),width=Math.min(214,(W*.86-(cols-1)*gap)/cols),height=Math.max(64,Math.min(105,H*(mobile?.115:.145)));
    const fullW=width*cols+gap*(cols-1),fullH=height*rows+gap*(rows-1),cx=W*.5,cy=H*.52;
    const slabW=Math.min(W*.50,370,M*.69),slabH=slabW*.56;
    return {W,H,M,cols,rows,gap,width,height,fullW,fullH,cx,cy,slabW,slabH,left:cx-fullW/2,top:cy-fullH/2};
  }
  function dest(i,g){return {x:g.left+(i%g.cols)*(g.width+g.gap)+g.width/2,y:g.top+Math.floor(i/g.cols)*(g.height+g.gap)+g.height/2};}
  function layout(){
    const g=geo();grid.style.left=g.left+'px';grid.style.top=g.top+'px';grid.style.width=g.fullW+'px';grid.style.height=g.fullH+'px';grid.style.gridTemplateColumns='repeat('+g.cols+', minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+g.rows+', minmax(0,1fr))';grid.style.gap=g.gap+'px';
    title.style.top=Math.max(g.H*.065,g.top-Math.max(70,g.H*.155))+'px';
    sub.style.top=Math.max(g.H*.065,g.top-Math.max(70,g.H*.155))+Math.min(60,Math.max(40,g.H*.075))+'px';
  }
  function poly(points,fill,stroke){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke();}}
  function softShadow(x,y,w,h,a){ctx.save();ctx.translate(x,y);ctx.scale(Math.max(1,w),Math.max(1,h));const r=ctx.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,'rgba(22,26,32,'+a+')');r.addColorStop(1,'rgba(22,26,32,0)');ctx.fillStyle=r;ctx.fillRect(-1,-1,2,2);ctx.restore();}
  function slab(x,y,w,h,angle=0,alpha=1,depth=9,damage=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=clamp(alpha);
    const l=-w/2,r=w/2,t=-h/2,b=h/2,d=depth;
    poly([[l,t],[l+d,t-d*.72],[r+d,t-d*.72],[r,t]],'#f6f7f8','#dfe2e5');
    poly([[r,t],[r+d,t-d*.72],[r+d,b-d*.72],[r,b]],'#c2c7ce','#bcc3cb');
    const fill=ctx.createLinearGradient(l,t,r,b);fill.addColorStop(0,'#fff');fill.addColorStop(.64,'#f5f6f8');fill.addColorStop(1,'#e7eaee');
    const chip1=damage>=1?Math.min(w*.16,32):0,chip2=damage>=2?Math.min(w*.14,29):0;
    poly([[l,t],[l+w*.29,t],[l+w*.31,t+chip1*.50],[l+w*.39,t+chip1*.75],[l+w*.43,t],[r,t],[r,t+h*.27],[r-chip2*.72,t+h*.36],[r-chip2*.53,t+h*.47],[r,t+h*.55],[r,b],[l,b]],fill,'#d7dbe1');
    ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(l+2,b-2);ctx.lineTo(l+2,t+2);ctx.lineTo(l+w*.26,t+2);ctx.stroke();
    if(damage>0){ctx.strokeStyle='#a8afb8';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(l+w*.35,t+chip1*.60);ctx.lineTo(l+w*.39,t+h*.34);ctx.lineTo(l+w*.30,t+h*.49);ctx.lineTo(l+w*.37,t+h*.60);if(damage>1){ctx.moveTo(r-chip2*.50,t+h*.40);ctx.lineTo(l+w*.62,t+h*.43);ctx.lineTo(l+w*.51,t+h*.68);ctx.lineTo(l+w*.56,b);}ctx.stroke();}
    ctx.restore();
  }
  function shotProp(x,y,length,angle,recoil,charge){
    // A fictional, stylized cinematic prop silhouette. No functional firearm simulation.
    ctx.save();ctx.translate(x-recoil*length*.055,y);ctx.rotate(angle);ctx.scale(length/260,length/260);
    const metal=ctx.createLinearGradient(0,-22,0,18);metal.addColorStop(0,'#62666d');metal.addColorStop(.21,'#33383f');metal.addColorStop(.53,'#181c23');metal.addColorStop(1,'#454951');
    const body=ctx.createLinearGradient(0,-20,0,29);body.addColorStop(0,'#555962');body.addColorStop(.45,'#202329');body.addColorStop(1,'#111319');
    const grip=ctx.createLinearGradient(-130,0,-55,30);grip.addColorStop(0,'#2a2320');grip.addColorStop(.55,'#51413a');grip.addColorStop(1,'#2a2524');
    poly([[-130,-11],[-94,-17],[-69,-11],[-57,2],[-77,13],[-105,28],[-130,23]],grip,'#231f1e');
    poly([[-72,-18],[2,-18],[16,-11],[16,9],[-3,20],[-61,16],[-76,4]],body,'#16181b');
    poly([[10,-16],[126,-16],[132,-12],[132,-5],[10,-5]],metal,'#292b32');
    poly([[12,-3],[115,-3],[118,5],[12,5]],'#262b30','#181b20');
    const gripShift=-charge*13;
    ctx.save();ctx.translate(gripShift,0);
    poly([[21,-2],[75,-2],[82,2],[82,13],[27,17],[19,10]],'#36383c','#232529');
    ctx.strokeStyle='#52545a';ctx.lineWidth=1;for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(28+j*9,1);ctx.lineTo(28+j*9,12);ctx.stroke();}ctx.restore();
    poly([[-40,14],[-15,13],[-9,24],[-16,31],[-38,28],[-46,21]],'#292c31','#15181b');
    ctx.strokeStyle='#a4a7ab';ctx.globalAlpha=.65;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-64,-14);ctx.lineTo(119,-14);ctx.stroke();ctx.globalAlpha=1;
    ctx.restore();
  }
  function burst(x,y,a,scale){if(a<0||a>.25)return;const q=a/.25,fade=(1-q)**2;ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;
    const rr=scale*(.22+q*.85),g=ctx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'rgba(255,255,244,1)');g.addColorStop(.24,'rgba(255,237,123,.95)');g.addColorStop(.55,'rgba(255,139,21,.85)');g.addColorStop(1,'rgba(220,59,0,0)');ctx.fillStyle=g;ctx.fillRect(-rr,-rr,rr*2,rr*2);
    for(let i=0;i<8;i++){const b=i*TAU/8+q*.5,len=rr*(.68+.32*Math.sin(i*5.7));poly([[0,0],[Math.cos(b-.16)*rr*.25,Math.sin(b-.16)*rr*.25],[Math.cos(b)*len,Math.sin(b)*len],[Math.cos(b+.16)*rr*.25,Math.sin(b+.16)*rr*.25]],i%2?'#ffb027':'#fff0ae');}ctx.restore();
  }
  function dustAt(x,y,age,idx,scale){if(age<0||age>1.05)return;ctx.save();for(const p of chips){if(p.shot!==idx||age>p.life)continue;const q=age/p.life,dist=scale*(1-Math.exp(-age*4.8))*p.speed,xx=x+Math.cos(p.angle)*dist,yy=y+Math.sin(p.angle)*dist+age*age*scale*.49;ctx.save();ctx.translate(xx,yy);ctx.rotate(p.rot+p.spin*age);ctx.globalAlpha=(1-q)**1.2*.87;ctx.fillStyle=p.size>3?'#c5cad2':'#dfe2e7';ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*.74);ctx.restore();}ctx.restore();}
  function flashAndTrace(g,x,y,shotAge,idx){if(shotAge<0||shotAge>.50)return;
    const targetX=g.cx-g.slabW*.34+idx*g.slabW*.32,targetY=g.cy-g.slabH*.31+idx*g.slabH*.18;
    if(shotAge<.075){const a=1-shotAge/.075;ctx.save();ctx.globalAlpha=a*.88;ctx.strokeStyle='#ffb742';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(targetX,targetY);ctx.stroke();ctx.restore();}
    burst(x,y,shotAge,g.slabW*.28);burst(targetX,targetY,shotAge-.035,g.slabW*.15);
    dustAt(targetX,targetY,shotAge-.035,idx,g.slabW*.48);
    for(const p of embers){if(shotAge>p.life)continue;const q=shotAge/p.life,d=g.slabW*.29*ease(q)*p.speed,ex=x+Math.cos(p.angle)*d,ey=y+Math.sin(p.angle)*d;ctx.save();ctx.globalAlpha=(1-q)**2*.75;ctx.strokeStyle='#ff982b';ctx.lineWidth=p.size*.7;ctx.beginPath();ctx.moveTo(ex-8*Math.cos(p.angle),ey-8*Math.sin(p.angle));ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();}
  }
  function label(i,x,y,w,h,alpha){if(alpha<.01)return;const l=languages[i];ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle='#424852';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=l.rtl?'rtl':'ltr';ctx.font='700 '+Math.max(13,Math.min(26,w*.17,h*.29))+'px system-ui, Vazirmatn, sans-serif';ctx.fillText(l.name,x,y,Math.max(15,w-16));ctx.restore();}
  function draw(){
    const g=geo(),{W,H,cx,cy,slabW:w,slabH:h}=g;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
    if(selected>=0){
      const p=clamp(transition/times.depart),e=smooth(p);
      for(let i=0;i<6;i++){
        if(i===selected)continue;const d=dest(i,g),q=ease(p),a=(1-p)**1.6;
        const x=mix(d.x,cx,q),y=mix(d.y,cy,q);slab(x,y,g.width*(1-q*.88),g.height*(1-q*.88),(i-2.5)*q*.45,a,8*(1-q));label(i,x,y,g.width*(1-q*.88),g.height*(1-q*.88),a*(1-q));
      }
      const d=dest(selected,g),x=mix(d.x,cx,e),y=mix(d.y,cy,e),s=1+.45*Math.sin(p*Math.PI);
      softShadow(x,y+g.height*.6,g.width*.72*s,22,.15*(1-p));
      slab(x,y,g.width*s,g.height*s,-.045*Math.sin(p*Math.PI),(1-smooth((p-.64)/.36)),8);
      label(selected,x,y,g.width*s,g.height*s,1-smooth((p-.45)/.33));
      if(p>.35){const q=clamp((p-.35)/.65);ctx.save();ctx.strokeStyle='rgba(148,159,174,'+(.28*(1-q))+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,Math.max(1,g.width*(.25+q*2.5)),0,TAU);ctx.stroke();ctx.restore();}
      return;
    }
    if(age>=times.menu)return;
    const p=clamp(age/times.land),bounce=age>times.land?Math.sin(clamp((age-times.land)/.29)*Math.PI)*h*.06:0;
    let y=mix(-h*.9,cy,p**2.15)-bounce;
    const angle=-.13*(1-p)+.027*Math.sin(clamp((age-times.land)/.29)*TAU)*(1-clamp((age-times.land)/.29));
    let damage=times.shots.filter(x=>age>=x+.025).length;
    if(age<times.break+.035){
      const shake=times.shots.reduce((n,s)=>n+(age>=s?Math.sin((age-s)*75)*Math.exp(-(age-s)*23)*w*.013:0),0);
      softShadow(cx,cy+h*.60,w*.63,h*.16,.20*smooth(p));
      slab(cx+shake,y,w,h,angle,1,Math.max(6,w*.037),damage);
    }else{
      const q=clamp((age-times.break-.035)/(times.menu-times.break-.035));
      for(let i=0;i<6;i++){
        const fromX=cx+(i%3-1)*w/3,fromY=cy+(Math.floor(i/3)-.5)*h/2,d=dest(i,g);
        const local=clamp(q*1.12-(i%3)*.045),e=smooth(local),arc=Math.sin(local*Math.PI);
        const x=mix(fromX,d.x,e),y=mix(fromY,d.y,e)-arc*(18+(i%3)*11),ww=mix(w/3-1,g.width,e),hh=mix(h/2-1,g.height,e);
        softShadow(x,y+hh*.57,ww*.59,13,.13*e);slab(x,y,ww,hh,(i-2.5)*arc*.105,1,mix(w*.022,7,e));label(i,x,y,ww,hh,smooth((local-.50)/.36));
      }
    }
    const margin=Math.max(5,W*.011),propLength=Math.min(W*.31,w*.92,270,Math.max(32,(cx-w*.5-margin)*.94)),restX=cx-w*.5-propLength*.46-margin,restY=cy-h*.05;
    if(age>=times.enter&&age<times.break+.73){
      const inP=clamp((age-times.enter)/.55),outP=smooth((age-times.break-.16)/.55);
      const x=mix(-propLength,restX,ease(inP))-outP*(restX+propLength),spin=smooth((age-(times.enter+.04))/(times.spinEnd-times.enter-.04))*TAU;
      let recoil=0,charge=0;
      times.shots.forEach(s=>{const d=age-s;if(d>=0)recoil+=Math.exp(-d*15)*Math.sin(Math.min(1,d*20)*Math.PI/2);const reload=(age-(s-.37))/.26;if(reload>=0&&reload<=1)charge=Math.max(charge,Math.sin(reload*Math.PI));});
      softShadow(x,restY+propLength*.15,propLength*.55,10,.10*inP*(1-outP));
      shotProp(x,restY,propLength,spin,recoil,charge);
      times.shots.forEach((s,i)=>flashAndTrace(g,x+propLength*.50,restY-propLength*.043,age-s,i));
    }else{times.shots.forEach((s,i)=>dustAt(cx-w*.34+i*w*.32,cy-h*.31+i*h*.18,age-s,i,w*.48));}
  }
  function setHeadline(){
    const i=Math.floor(Math.max(0,age-times.menu)/2.15)%languages.length;if(i===headlineIndex)return;
    headlineIndex=i;const l=languages[i];title.textContent=l.heading;title.lang=l.code;title.dir=l.rtl?'rtl':'ltr';sub.textContent=l.sub;sub.lang=l.code;
    title.classList.remove('language-title-hit');void title.offsetWidth;title.classList.add('language-title-hit');playCue('title',i);
  }
  function cueAt(id,at,kind,i=0){if(age>=at&&!fired.has(id)){fired.add(id);if(age-at<.15)playCue(kind,i);}}
  function step(dt){
    if(!active||done)return done;
    if(selected>=0){transition=Math.min(times.depart,transition+dt);if(transition>=times.depart){done=true;active=false;}return done;}
    age+=dt;cueAt('land',times.land,'land');cueAt('spin',times.enter,'spin');
    times.shots.forEach((s,i)=>{cueAt('reload'+i,s-.37,'reload',i);cueAt('shot'+i,s,'shot',i);cueAt('hit'+i,s+.035,i===2?'break':'chip',i);});
    if(age>=times.menu&&!visible){visible=true;layer.hidden=false;buttons.forEach(b=>b.disabled=false);layout();layer.classList.add('language-arrived');}
    if(visible)setHeadline();return false;
  }
  function reset(){active=false;done=false;age=0;transition=0;selected=-1;headlineIndex=-1;visible=false;fired.clear();layer.hidden=true;layer.classList.remove('language-arrived');buttons.forEach(b=>b.disabled=false);}
  function start(){reset();active=true;if(reduced){age=times.menu;visible=true;layer.hidden=false;buttons.forEach(b=>b.disabled=false);layout();setHeadline();}else layout();}
  return {start,step,draw,layout,reset,buttons,visible:()=>visible&&selected<0,hide:reset,state:()=>({age,selected,visible,transition,done})};
};
