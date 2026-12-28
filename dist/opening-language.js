/* Original animated language selection stage. */
// Keep direct links and saved regional language tags in sync with the picker.
window.FarlandLocale=value=>String(value||'').trim().toLowerCase().split(/[-_]/,1)[0];
window.createFarlandLanguageGate=function languageGateFactory(opts){
  'use strict';
  const {root,ctx,metrics,playCue,chooseLanguage,reduced,requestFrame}=opts;
  const languages=[
    {code:'fa',name:'فارسی',heading:'زبان خود را انتخاب کنید',sub:'ورود به رزومهٔ بردیا علیزاده، ملقب به کبیر، با نام هنری Farland_game',rtl:true},
    {code:'en',name:'English',heading:'Choose your language',sub:'Enter the portfolio of Bardiya Alizadeh, known as Kabir — Farland_game'},
    {code:'ja',name:'日本語',heading:'言語を選択してください',sub:'カビールことバルディヤ・アリザデのポートフォリオへ — Farland_game'},
    {code:'ru',name:'Русский',heading:'Выберите свой язык',sub:'Портфолио Бардии Ализаде, известного как Кабир — Farland_game'},
    {code:'es',name:'Español',heading:'Elige tu idioma',sub:'Portafolio de Bardiya Alizadeh, conocido como Kabir — Farland_game'},
    {code:'ko',name:'한국어',heading:'언어를 선택하세요',sub:'카비르로 알려진 바르디야 알리자데의 포트폴리오 — Farland_game'},
    {code:'zh',name:'简体中文',heading:'请选择语言',sub:'走进巴尔迪亚·阿里扎德（别名卡比尔）的作品集 — Farland_game'}
  ];
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=x=>1-(1-clamp(x))**3,TAU=Math.PI*2;
  const times={land:.88,enter:1.08,spinEnd:2.50,shots:[4.18,6.12,8.06],break:8.06,menu:9.72,depart:1.0};
  let age=0,transition=0,selected=-1,headlineIndex=-1,visible=false,active=false,done=false,nextBeat=0,beatIndex=0;
  const fired=new Set();
  const layer=document.createElement('div');layer.className='opening-language-layer';layer.hidden=true;
  const title=document.createElement('h2');title.className='opening-language-title';title.setAttribute('aria-hidden','true');
  const sub=document.createElement('div');sub.className='opening-language-sub';sub.setAttribute('aria-hidden','true');
  const grid=document.createElement('div');grid.className='opening-language-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label','Choose your language / زبان خود را انتخاب کنید');
  const buttons=languages.map((l,i)=>{
    const b=document.createElement('button');b.type='button';b.className='opening-language-tile';b.dataset.language=l.code;b.translate=false;b.lang=l.code;b.dir=l.rtl?'rtl':'ltr';
    const code=document.createElement('span');code.className='opening-language-code';code.textContent=String(i+1).padStart(2,'0')+' / '+l.code.toUpperCase();
    const name=document.createElement('strong');name.textContent=l.name;
    const arrow=document.createElement('span');arrow.className='opening-language-arrow';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    b.append(code,name,arrow);
    b.addEventListener('pointerenter',e=>{if(visible&&selected<0&&e.pointerType!=='touch')playCue('hover',i);});
    b.addEventListener('click',()=>{
      if(!active||!visible||selected>=0)return;
      selected=i;transition=0;visible=false;layer.hidden=true;
      buttons.forEach(x=>x.disabled=true);
      if(reduced){transition=times.depart;done=true;}
      requestFrame();
      chooseLanguage(l.code);
      playCue('select',i);
    });
    grid.append(b);return b;
  });
  const heading=document.createElement('div');heading.className='opening-language-heading';heading.append(title,sub);layer.append(heading,grid);root.append(layer);
  let seed=548723;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const chips=Array.from({length:270},(_,i)=>({angle:rand()*TAU,speed:.28+rand()*.85,size:.7+rand()**2*6,spin:(rand()-.5)*12,rot:rand()*TAU,life:.35+rand()*.65,shot:i%3}));
  const embers=Array.from({length:88},()=>({angle:(rand()-.5)*1.7,speed:.3+rand()*.8,size:.6+rand()**2*2.3,life:.17+rand()*.26}));
  function geo(){
    const {W,H,M}=metrics(),mobile=W<610&&W<=H*1.25,cols=mobile?2:4,rows=Math.ceil(languages.length/cols);
    const gap=Math.max(9,Math.min(24,W*.018,H*.028)),width=Math.min(214,(W*.90-(cols-1)*gap)/cols);
    const height=Math.min(105,H*(mobile?.106:.152),Math.max(40,(H-142-(rows-1)*gap)/rows));
    const fullW=width*cols+gap*(cols-1),fullH=height*rows+gap*(rows-1),cx=W*.5,cy=H*(H<460?.49:mobile?.544:.55);
    const slabW=Math.min(W*(mobile?.43:.50),370,M*.69),slabH=slabW*.56;
    return {W,H,M,cols,rows,gap,width,height,fullW,fullH,cx,cy,slabW,slabH,left:cx-fullW/2,top:cy-fullH/2};
  }
  // Pair grid tracks so a short last row has the same centre on canvas and in the DOM.
  function slot(i,g){
    const row=Math.floor(i/g.cols),count=Math.min(g.cols,languages.length-row*g.cols);
    return {row,col:i%g.cols+(g.cols-count)/2};
  }
  function dest(i,g){
    const {col,row}=slot(i,g);
    return {x:g.left+col*(g.width+g.gap)+g.width/2,y:g.top+row*(g.height+g.gap)+g.height/2};
  }
  function layout(){
    const g=geo();grid.style.left=g.left+'px';grid.style.top=g.top+'px';grid.style.width=g.fullW+'px';grid.style.height=g.fullH+'px';grid.style.gridTemplateColumns='repeat('+(g.cols*2)+', minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+g.rows+', minmax(0,1fr))';grid.style.gap=g.gap+'px';
    buttons.forEach((b,i)=>{
      const {col,row}=slot(i,g);
      b.style.gridColumn=(col*2+1)+' / span 2';
      b.style.gridRow=String(row+1);
    });
    heading.style.bottom=(g.H-g.top+Math.min(54,Math.max(20,g.H*.06)))+'px';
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
  // Entirely original fictional cinema prop art: curved contours, layered material shading,
  // brushed reflections and animated silhouette. No functional internal mechanism.
  function shotProp(x,y,length,turn,recoil,charge){
    // Original cinematic prop illustration; one coherent silhouette, no hands.
    const TAU=Math.PI*2,unit=v=>Math.max(0,Math.min(1,Number(v)||0));
    const q=charge||{},open=unit(q.open),insert=unit(q.insert),alpha=unit(q.alpha);
    const eject=unit(q.eject),ejectAlpha=unit(q.ejectAlpha),cycle=Number(q.cycle)||0;
    const scale=length/260,rotation=turn*TAU-recoil*.18-open*.10;
    const baseX=x-recoil*length*.155,baseY=y-recoil*length*.018,hingeAngle=open*.72;
    const gradient=(x1,y1,x2,y2,stops)=>{const g=ctx.createLinearGradient(x1,y1,x2,y2);for(const [p,c]of stops)g.addColorStop(p,c);return g;};
    function shape(path,fill,stroke,width=.75){ctx.beginPath();path();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
    function stroke(path,color,width=.7){shape(path,null,color,width);}
    function circle(cx,cy,r,fill,edge,width=.6){shape(()=>{ctx.arc(cx,cy,r,0,TAU);},fill,edge,width);}
    function ellipse(cx,cy,rx,ry,fill,edge,width=.6){shape(()=>{ctx.ellipse(cx,cy,rx,ry,0,0,TAU);},fill,edge,width);}
    function clipped(path,draw){ctx.save();try{ctx.beginPath();path();ctx.clip();draw();}finally{ctx.restore();}}
    function screw(cx,cy,r=1.5){circle(cx,cy,r,'#505a62','#b0bac1',.5);stroke(()=>{ctx.moveTo(cx-r*.62,cy+r*.23);ctx.lineTo(cx+r*.62,cy-r*.23);},'#10171c',.7);}
    function shell(tailX,cy,angle,spent=false){
      ctx.save();try{
        ctx.translate(tailX,cy);ctx.rotate(angle);
        const red=gradient(0,-3.6,0,3.6,spent?[[0,'#a2644b'],[.25,'#70362b'],[.75,'#351b1c'],[1,'#86503a']]:[[0,'#f49375'],[.17,'#ce4539'],[.5,'#9b2025'],[.82,'#741b22'],[1,'#d8664b']]);
        const brass=gradient(0,-4,0,4,[[0,'#ffecb3'],[.2,'#d5a74e'],[.45,'#a06b2c'],[.78,'#8e5c27'],[1,'#e3bf71']]);
        shape(()=>{ctx.moveTo(4,-3.5);ctx.lineTo(20,-3.5);ctx.quadraticCurveTo(22,-3.5,22,0);ctx.quadraticCurveTo(22,3.5,20,3.5);ctx.lineTo(4,3.5);ctx.closePath();},red,'#571f21',.45);
        ctx.fillStyle=brass;ctx.fillRect(0,-3.8,5.6,7.6);ctx.fillRect(-.9,-4.2,1.6,8.4);
        stroke(()=>{ctx.moveTo(-.5,-3.6);ctx.lineTo(-.5,3.6);ctx.moveTo(5.5,-3.5);ctx.lineTo(5.5,3.5);},'#ffe2a0',.65);
        stroke(()=>{ctx.moveTo(7,-2.2);ctx.lineTo(18,-2.2);},spent?'#bb8162':'#ffaf84',.55);
        ellipse(21,0,1.1,3.2,spent?'#351b18':'#8c2023',spent?'#9c6443':'#d95342',.45);
        if(!spent){stroke(()=>{ctx.moveTo(21,-2.2);ctx.lineTo(20.3,1.8);ctx.moveTo(20.2,-1);ctx.lineTo(21.7,1);},'#4a171c',.35);}
        else{ellipse(0,0,.8,2.4,'#795326','#e3c28b',.4);}
      }finally{ctx.restore();}
    }
    ctx.save();
    try{
      ctx.translate(baseX,baseY);ctx.rotate(rotation);ctx.scale(scale,scale);
      ctx.lineCap='round';ctx.lineJoin='round';
      const wood=gradient(-126,-24,-74,38,[[0,'#a9784c'],[.22,'#73462d'],[.47,'#46291d'],[.74,'#805237'],[1,'#2d1d18']]);
      const foreWood=gradient(30,0,55,24,[[0,'#aa7850'],[.22,'#784a30'],[.52,'#43281c'],[.82,'#805239'],[1,'#33221b']]);
      const steel=gradient(0,-25,0,22,[[0,'#dce4e7'],[.12,'#8d9ba4'],[.28,'#46525d'],[.45,'#27313b'],[.68,'#151e27'],[.85,'#64727e'],[1,'#b4bfc5']]);
      const darkSteel=gradient(0,-23,0,23,[[0,'#73818b'],[.18,'#35424d'],[.46,'#121b24'],[.72,'#1d2732'],[.9,'#51616d'],[1,'#17202a']]);
      const stock=()=>{ctx.moveTo(-131,-17);ctx.bezierCurveTo(-115,-24,-103,-21,-88,-16);ctx.quadraticCurveTo(-74,-11,-57,-10);ctx.lineTo(-47,-3);ctx.lineTo(-48,11);ctx.bezierCurveTo(-53,16,-53,31,-60,38);ctx.quadraticCurveTo(-65,42,-70,36);ctx.lineTo(-73,22);ctx.quadraticCurveTo(-77,16,-87,19);ctx.bezierCurveTo(-103,23,-115,35,-132,41);ctx.quadraticCurveTo(-137,41,-136,34);ctx.lineTo(-135,-9);ctx.quadraticCurveTo(-135,-14,-131,-17);ctx.closePath();};
      shape(stock,wood,'#261c18',1);
      clipped(stock,()=>{
        for(let i=0;i<24;i++){
          const yy=-25+i*2.9;
          stroke(()=>{ctx.moveTo(-145,yy);ctx.bezierCurveTo(-116,yy-7+Math.sin(i*.72)*5,-99,yy+8,-83,yy+6);ctx.bezierCurveTo(-70,yy+4,-62,yy-4,-44,yy+5);},i%3?'rgba(26,12,8,.35)':'rgba(224,159,94,.25)',i%4===0?.85:.45);
        }
        stroke(()=>{ctx.moveTo(-128,-10);ctx.bezierCurveTo(-110,-15,-104,7,-90,8);ctx.bezierCurveTo(-81,9,-78,-1,-64,2);},'rgba(234,177,111,.26)',1.4);
        stroke(()=>{ctx.moveTo(-130,27);ctx.bezierCurveTo(-112,24,-109,6,-96,6);ctx.bezierCurveTo(-89,6,-88,15,-79,14);},'rgba(30,13,9,.46)',1.05);
      });
      stroke(()=>{ctx.moveTo(-128,-15);ctx.bezierCurveTo(-113,-21,-102,-18,-88,-13);ctx.quadraticCurveTo(-72,-8,-57,-8);},'#c08b5d',.9);
      stroke(()=>{ctx.moveTo(-130,37);ctx.quadraticCurveTo(-109,30,-93,20);ctx.quadraticCurveTo(-79,13,-73,20);},'rgba(211,150,94,.46)',.7);
      // Cut checkering follows the grip rather than crossing the whole stock.
      const grip=()=>{ctx.moveTo(-73,-4);ctx.quadraticCurveTo(-63,-5,-54,0);ctx.lineTo(-53,10);ctx.quadraticCurveTo(-58,17,-61,30);ctx.quadraticCurveTo(-65,35,-67,29);ctx.lineTo(-70,16);ctx.quadraticCurveTo(-76,10,-73,-4);ctx.closePath();};
      shape(grip,'rgba(39,22,15,.36)','#9b6b46',.55);
      clipped(grip,()=>{for(let a=-100;a<-20;a+=3.1){stroke(()=>{ctx.moveTo(a,-12);ctx.lineTo(a+31,40);},'#21150f',.7);stroke(()=>{ctx.moveTo(a,-12);ctx.lineTo(a-31,40);},'rgba(187,128,76,.58)',.45);}});
      shape(()=>{ctx.moveTo(-66,35);ctx.quadraticCurveTo(-62,38,-58,33);ctx.lineTo(-59,38);ctx.quadraticCurveTo(-64,42,-69,36);ctx.closePath();},'#273039','#89949a',.6);
      // A shaped rubber recoil pad and two recessed fittings anchor the butt.
      shape(()=>{ctx.moveTo(-135,-17);ctx.quadraticCurveTo(-139,-15,-139,-9);ctx.lineTo(-139,36);ctx.quadraticCurveTo(-138,44,-132,42);ctx.lineTo(-128,39);ctx.lineTo(-130,-18);ctx.closePath();},gradient(-140,0,-128,0,[[0,'#10151a'],[.45,'#343c43'],[.7,'#171c22'],[1,'#555b5e']]),'#14191d',.9);
      for(let i=0;i<10;i++)stroke(()=>{ctx.moveTo(-137,-9+i*4.8);ctx.lineTo(-133,-10+i*4.8);},'#626568',.55);
      stroke(()=>{ctx.moveTo(-129,-16);ctx.lineTo(-127,37);},'#bb9370',.85);screw(-134,-7,1.15);screw(-134,32,1.15);
      // The guard is genuinely open, with a separate visible curved trigger.
      stroke(()=>{ctx.moveTo(-44,11);ctx.bezierCurveTo(-48,24,-42,33,-29,34);ctx.bezierCurveTo(-16,35,-8,29,-8,15);},'#17212a',4.3);
      stroke(()=>{ctx.moveTo(-44,14);ctx.bezierCurveTo(-46,26,-39,31,-29,32);ctx.quadraticCurveTo(-13,33,-10,21);},'#82919b',.85);
      stroke(()=>{ctx.moveTo(-27,13);ctx.bezierCurveTo(-25,20,-28,25,-33,25);},'#12191e',3.2);
      stroke(()=>{ctx.moveTo(-27.6,14);ctx.quadraticCurveTo(-26,22,-31,24);},'#cfaf70',1.0);
      // Sculpted receiver with a darker inset and restrained scroll engraving.
      const receiver=()=>{ctx.moveTo(-56,-13);ctx.bezierCurveTo(-41,-20,-22,-21,-4,-19);ctx.lineTo(11,-16);ctx.quadraticCurveTo(17,-13,17,-7);ctx.lineTo(16,10);ctx.quadraticCurveTo(9,18,-6,19);ctx.lineTo(-30,16);ctx.quadraticCurveTo(-46,13,-56,6);ctx.quadraticCurveTo(-61,-1,-56,-13);ctx.closePath();};
      shape(receiver,steel,'#19242d',.9);
      clipped(receiver,()=>{for(let i=0;i<27;i++)stroke(()=>{ctx.moveTo(-62,-20+i*1.55);ctx.lineTo(20,-20.4+i*1.55);},i%3?'rgba(216,231,236,.08)':'rgba(4,12,18,.16)',.3);});
      stroke(()=>{ctx.moveTo(-54,-12);ctx.bezierCurveTo(-34,-20,-10,-20,11,-14);},'#d2dce0',1.0);
      stroke(()=>{ctx.moveTo(-47,10);ctx.quadraticCurveTo(-27,17,-6,17);ctx.quadraticCurveTo(8,16,13,10);},'#adbcc4',.7);
      shape(()=>{ctx.moveTo(-49,-9);ctx.quadraticCurveTo(-25,-15,-4,-11);ctx.quadraticCurveTo(5,-9,6,-3);ctx.lineTo(5,8);ctx.quadraticCurveTo(-18,13,-42,6);ctx.quadraticCurveTo(-51,4,-49,-9);ctx.closePath();},gradient(0,-13,0,13,[[0,'#4e5e67'],[.22,'#303e48'],[.7,'#1b2731'],[1,'#566874']]),'#7c8e98',.6);
      const scrollColor='rgba(190,195,173,.76)';
      stroke(()=>{ctx.moveTo(-43,1);ctx.bezierCurveTo(-49,-7,-37,-11,-34,-4);ctx.bezierCurveTo(-31,3,-42,7,-42,1);ctx.bezierCurveTo(-42,-3,-35,-4,-30,0);ctx.bezierCurveTo(-24,5,-18,-5,-25,-7);ctx.bezierCurveTo(-31,-8,-28,1,-20,1);ctx.bezierCurveTo(-10,1,-15,-10,-8,-7);ctx.bezierCurveTo(-2,-4,-12,6,-17,4);},scrollColor,.6);
      stroke(()=>{ctx.moveTo(-37,-6);ctx.quadraticCurveTo(-37,-10,-41,-9);ctx.moveTo(-25,2);ctx.quadraticCurveTo(-21,7,-17,5);ctx.moveTo(-12,-4);ctx.quadraticCurveTo(-6,-8,-4,-3);},'rgba(208,212,190,.48)',.45);
      screw(-47,-5,1.4);screw(1,6,1.45);
      ctx.fillStyle='#bdc9ce';ctx.font='600 3.2px Georgia, serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText('F A R L A N D',-40,11.3);
      // Top lever and the exposed stationary face are readable as one assembly.
      shape(()=>{ctx.moveTo(-17,-18);ctx.lineTo(-14,-23);ctx.quadraticCurveTo(-6,-25,1,-23);ctx.lineTo(7,-20);ctx.lineTo(-1,-18);ctx.closePath();},darkSteel,'#9ba9b1',.55);
      stroke(()=>{ctx.moveTo(-12,-22);ctx.quadraticCurveTo(-6,-24,0,-22);},'#d2dde0',.6);
      if(open>.02){
        shape(()=>{ctx.moveTo(7,-18);ctx.lineTo(14,-17);ctx.lineTo(14,6);ctx.lineTo(8,9);ctx.closePath();},'#6c7b84','#b7c5ca',.65);
        ellipse(11,-11,1.1,2.2,'#1a242c');ellipse(11,0,1.1,2.2,'#1a242c');
      }
      // Entire front half pivots about this exact hinge; shells share its axis.
      ctx.save();
      try{
        ctx.translate(6,8);ctx.rotate(hingeAngle);ctx.translate(-6,-8);
        const upper=gradient(0,-22,0,-8,[[0,'#cad4d8'],[.1,'#74858f'],[.28,'#34434f'],[.55,'#14202b'],[.76,'#253642'],[.9,'#71818e'],[1,'#1c2933']]);
        const lower=gradient(0,-8,0,7,[[0,'#768791'],[.15,'#2f424e'],[.48,'#111d28'],[.76,'#334854'],[.92,'#8c9ca5'],[1,'#263640']]);
        shape(()=>{ctx.moveTo(13,-21);ctx.quadraticCurveTo(69,-22,135,-20);ctx.quadraticCurveTo(139,-19,139,-14);ctx.quadraticCurveTo(139,-9,135,-8.5);ctx.lineTo(15,-8.5);ctx.quadraticCurveTo(12,-10,13,-21);ctx.closePath();},upper,'#1d2b35',.7);
        shape(()=>{ctx.moveTo(14,-8);ctx.lineTo(135,-7);ctx.quadraticCurveTo(139,-6,139,-.5);ctx.quadraticCurveTo(139,5.5,135,6);ctx.lineTo(20,6);ctx.quadraticCurveTo(13,5,14,-8);ctx.closePath();},lower,'#1c2a34',.75);
        // Raised rib, tapered specular lines and two distinct muzzle bores.
        shape(()=>{ctx.moveTo(17,-24);ctx.lineTo(133,-23);ctx.lineTo(135,-21.5);ctx.lineTo(17,-22);ctx.closePath();},'#2b3942','#8a9ba5',.45);
        for(let xx=27;xx<129;xx+=15)ctx.fillRect(xx,-22.3,1.2,1.2);
        stroke(()=>{ctx.moveTo(20,-19.1);ctx.quadraticCurveTo(80,-20,133,-18.6);},'#b8cbd3',1.0);
        stroke(()=>{ctx.moveTo(21,-17.5);ctx.lineTo(130,-17.2);},'rgba(229,240,244,.42)',.42);
        stroke(()=>{ctx.moveTo(22,-9);ctx.lineTo(133,-8.6);},'#09131c',1.05);
        stroke(()=>{ctx.moveTo(28,-5.2);ctx.lineTo(134,-4.6);},'#6f8998',.8);
        stroke(()=>{ctx.moveTo(85,3.7);ctx.lineTo(133,3.8);},'#b1c1c9',.65);
        for(let i=0;i<5;i++)stroke(()=>{const xx=42+i*17;ctx.moveTo(xx,-13.7);ctx.lineTo(xx+8,-13.8);},'rgba(121,149,164,.23)',.35);
        shape(()=>{ctx.moveTo(134,-20.3);ctx.lineTo(138,-20);ctx.quadraticCurveTo(141,-13,138,-8);ctx.quadraticCurveTo(141,0,138,6);ctx.lineTo(134,6);ctx.closePath();},'#536975','#15232d',.6);
        ellipse(138,-14.5,2.25,5.2,'#050d14','#9baeb8',.75);
        ellipse(138,-.7,2.25,5.2,'#050d14','#8da4b1',.75);
        ellipse(138.5,-14.5,.9,3.6,'#01050a');ellipse(138.5,-.7,.9,3.6,'#01050a');
        circle(129,-23.9,1.15,'#c7af77','#ecdfb0',.4);
        // Matching carved fore-end, with grain and a clipped diamond-cut grip.
        const fore=()=>{ctx.moveTo(24,2);ctx.quadraticCurveTo(48,4,79,2);ctx.quadraticCurveTo(89,2,91,9);ctx.quadraticCurveTo(89,17,79,19);ctx.lineTo(37,23);ctx.quadraticCurveTo(25,23,22,15);ctx.quadraticCurveTo(20,8,24,2);ctx.closePath();};
        shape(fore,foreWood,'#30231c',.95);
        clipped(fore,()=>{
          for(let i=0;i<7;i++)stroke(()=>{const yy=4+i*3;ctx.moveTo(16,yy);ctx.bezierCurveTo(41,yy+3,63,yy-3,95,yy-1);},i%2?'rgba(28,14,9,.5)':'rgba(221,156,98,.32)',.6);
          const check=()=>{ctx.moveTo(31,7);ctx.quadraticCurveTo(56,10,81,6);ctx.lineTo(82,12);ctx.quadraticCurveTo(58,18,33,18);ctx.closePath();};
          shape(check,'rgba(34,20,14,.2)','#ae7950',.45);
          clipped(check,()=>{for(let a=15;a<105;a+=3){stroke(()=>{ctx.moveTo(a,1);ctx.lineTo(a+13,24);},'#241710',.65);stroke(()=>{ctx.moveTo(a,1);ctx.lineTo(a-13,24);},'rgba(190,131,80,.6)',.4);}});
        });
        stroke(()=>{ctx.moveTo(25,3);ctx.quadraticCurveTo(49,6,79,3);ctx.quadraticCurveTo(86,3,88,7);},'#c18c61',.8);
        shape(()=>{ctx.moveTo(47,20);ctx.lineTo(59,19);ctx.lineTo(60,21);ctx.lineTo(48,22);ctx.closePath();},'#66747a','#bac4c6',.4);screw(27,13,1.25);
        // Dark chamber openings and polished rims are exposed during the break.
        if(open>.015){
          shape(()=>{ctx.moveTo(10,-21);ctx.lineTo(15,-21);ctx.lineTo(16,6);ctx.lineTo(11,8);ctx.closePath();},'#788b96','#bac9cf',.65);
          ellipse(11.9,-14.5,2.75,5.25,'#071018','#c4bc99',.7);
          ellipse(12.1,-.7,2.75,5.15,'#071018','#b5b79e',.7);
          stroke(()=>{ctx.moveTo(14.5,-8.4);ctx.lineTo(18,-7.7);},'#d0dadd',.7);
        }
        // Casings leave the open breech; the first cycle starts empty.
        if(cycle>0&&ejectAlpha>.001){
          ctx.save();try{
            ctx.globalAlpha*=ejectAlpha;
            clipped(()=>ctx.rect(-100,-100,112,180),()=>{
              for(let i=0;i<2;i++){
                const e=unit(eject*(1.08+i*.1)-i*.06);
                shell(12-e*(57+i*6),-14.5+i*13.8-Math.sin(e*Math.PI)*9-e*(8+i*4),-e*(1.3+i*.55),true);
              }
            });
          }finally{ctx.restore();}
        }
        // Two fresh red/brass shells visibly travel into the chamber mouths.
        if(alpha>.001){
          ctx.save();try{
            ctx.globalAlpha*=alpha;
            clipped(()=>ctx.rect(-100,-100,112,180),()=>{
              for(let i=0;i<2;i++){
                const p=unit(insert*1.12-i*.12);
                shell(-40+55*p,-14.5+i*13.8-Math.sin((1-p)*Math.PI)*3.2,0,false);
              }
            });
          }finally{ctx.restore();}
        }
      }finally{ctx.restore();}
      // The foreground hinge cap conceals the joint without concealing the gap.
      circle(6,8,4.7,steel,'#17252e',.8);circle(6,8,3.0,'#30424d','#9baab0',.55);
      stroke(()=>{ctx.moveTo(4.4,8.6);ctx.lineTo(7.6,7.4);},'#d2d9d9',.8);
      circle(5.1,6.7,.6,'#e5e8dc');
    }finally{ctx.restore();}
    // Match the visible center between the two bores, including the hinge turn.
    const mx=6+132*Math.cos(hingeAngle)+15.6*Math.sin(hingeAngle);
    const my=8+132*Math.sin(hingeAngle)-15.6*Math.cos(hingeAngle);
    return {x:baseX+scale*(mx*Math.cos(rotation)-my*Math.sin(rotation)),y:baseY+scale*(mx*Math.sin(rotation)+my*Math.cos(rotation)),angle:rotation+hingeAngle};
  }

  function burst(x,y,a,scale){if(a<0||a>.25)return;const q=a/.25,fade=(1-q)**2;ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;
    const rr=scale*(.22+q*.85),g=ctx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'rgba(255,255,244,1)');g.addColorStop(.24,'rgba(255,237,123,.95)');g.addColorStop(.55,'rgba(255,139,21,.85)');g.addColorStop(1,'rgba(220,59,0,0)');ctx.fillStyle=g;ctx.fillRect(-rr,-rr,rr*2,rr*2);
    for(let i=0;i<8;i++){const b=i*TAU/8+q*.5,len=rr*(.68+.32*Math.sin(i*5.7));poly([[0,0],[Math.cos(b-.16)*rr*.25,Math.sin(b-.16)*rr*.25],[Math.cos(b)*len,Math.sin(b)*len],[Math.cos(b+.16)*rr*.25,Math.sin(b+.16)*rr*.25]],i%2?'#ffb027':'#fff0ae');}ctx.restore();
  }
  function dustAt(x,y,age,idx,scale){if(age<0||age>1.20)return;ctx.save();const force=.75+idx*.32;for(const p of chips){if(p.shot!==idx||age>p.life*1.15)continue;const q=age/(p.life*1.15),dist=scale*(1-Math.exp(-age*4.8))*p.speed*force,xx=x+Math.cos(p.angle)*dist,yy=y+Math.sin(p.angle)*dist+age*age*scale*.61;ctx.save();ctx.translate(xx,yy);ctx.rotate(p.rot+p.spin*age);ctx.globalAlpha=(1-q)**1.1*.91;const s=p.size*force;poly([[-s*.6,-s*.31],[s*.35,-s*.47],[s*.56,s*.22],[-s*.12,s*.61]],p.size>3?'#ccd0d7':'#dfe3e8','#b9c0c8');ctx.restore();}
    const a=(1-clamp(age/.66))*.19;for(let k=0;k<7;k++){const angle=k*2.399+idx*.7,r=scale*(.06+age*.30),xx=x+Math.cos(angle)*scale*age*.23,yy=y+Math.sin(angle)*scale*age*.15;const g=ctx.createRadialGradient(xx,yy,0,xx,yy,Math.max(1,r));g.addColorStop(0,'rgba(145,151,159,'+a+')');g.addColorStop(1,'rgba(145,151,159,0)');ctx.fillStyle=g;ctx.fillRect(xx-r,yy-r,r*2,r*2);}ctx.restore();
  }
  function flashAndTrace(g,x,y,shotAge,idx,angle=0){if(shotAge<0||shotAge>1.20)return;
    const force=1+idx*.32,targetX=g.cx-g.slabW*.34+idx*g.slabW*.32,targetY=g.cy-g.slabH*.31+idx*g.slabH*.18;
    burst(x,y,shotAge,g.slabW*.37*force);burst(targetX,targetY,shotAge-.035,g.slabW*.24*force);
    dustAt(targetX,targetY,shotAge-.035,idx,g.slabW*.55);
    for(const p of embers){if(shotAge>p.life)continue;const q=shotAge/p.life,d=g.slabW*.32*ease(q)*p.speed*force,a=p.angle+angle,ex=x+Math.cos(a)*d,ey=y+Math.sin(a)*d;ctx.save();ctx.globalAlpha=(1-q)**2*.83;ctx.strokeStyle='#ff9b30';ctx.lineWidth=p.size*.85;ctx.beginPath();ctx.moveTo(ex-13*Math.cos(a),ey-13*Math.sin(a));ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();}
    if(shotAge<.22){const q=shotAge/.22,r=g.slabW*(.025+q*.17);ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle='rgba(164,171,182,'+(.34*(1-q)**2)+')';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(r*.65,0,r*.23,r,-Math.PI*.02,-Math.PI*.67,Math.PI*.67);ctx.stroke();ctx.restore();}
    if(shotAge>.035&&shotAge<.44){const q=clamp((shotAge-.035)/.4),r=g.slabW*(.025+.49*ease(q))*force;ctx.save();ctx.beginPath();ctx.ellipse(targetX,targetY,r,r*.75,0,0,TAU);ctx.strokeStyle='rgba(111,116,125,'+(.26*(1-q)**2)+')';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();}
  }
  function label(i,x,y,w,h,alpha){if(alpha<.01)return;const l=languages[i];ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle='#424852';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=l.rtl?'rtl':'ltr';ctx.font='700 '+Math.max(13,Math.min(26,w*.17,h*.29))+'px system-ui, Vazirmatn, sans-serif';ctx.fillText(l.name,x,y,Math.max(15,w-16));ctx.restore();}
  function draw(){
    const g=geo();if(selected<0&&age<times.menu&&g.W<700)g.cx+=g.W*.13*smooth((age-times.enter)/.58);const {W,H,cx,cy,slabW:w,slabH:h}=g;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
    if(selected>=0){
      const p=clamp(transition/times.depart),e=smooth(p);
      for(let i=0;i<languages.length;i++){
        if(i===selected)continue;const d=dest(i,g),q=ease(p),a=(1-p)**1.6;
        const x=mix(d.x,cx,q),y=mix(d.y,cy,q);slab(x,y,g.width*(1-q*.88),g.height*(1-q*.88),(i-(languages.length-1)/2)*q*.45,a,8*(1-q));label(i,x,y,g.width*(1-q*.88),g.height*(1-q*.88),a*(1-q));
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
      const shake=times.shots.reduce((n,s)=>n+(age>=s?Math.sin((age-s)*75)*Math.exp(-(age-s)*23)*w*(.035+times.shots.indexOf(s)*.015):0),0);
      softShadow(cx,cy+h*.60,w*.63,h*.16,.20*smooth(p));
      slab(cx+shake,y,w,h,angle,1,Math.max(6,w*.037),damage);
    }else{
      const q=clamp((age-times.break-.035)/(times.menu-times.break-.035));
      for(let i=0;i<languages.length;i++){
        const {col,row}=slot(i,g),d=dest(i,g);
        const fromX=cx+((col+.5)/g.cols-.5)*w,fromY=cy+((row+.5)/g.rows-.5)*h;
        const local=clamp(q*1.16-col*.045),e=ease(local),arc=Math.sin(local*Math.PI);
        const x=mix(fromX,d.x,e),y=mix(fromY,d.y,e)-arc*(24+col*16),ww=mix(w/g.cols-1,g.width,e),hh=mix(h/g.rows-1,g.height,e);
        softShadow(x,y+hh*.57,ww*.59,13,.13*e);slab(x,y,ww,hh,(i-(languages.length-1)/2)*arc*.22,1,mix(w*.022,7,e));label(i,x,y,ww,hh,smooth((local-.50)/.36));
      }
    }
    // Reserve room for the entire rotating silhouette AND the backward kick.
    const margin=Math.max(15,Math.min(72,W*.045)),room=Math.max(28,cx-w*.5-margin-10),propLength=Math.min(W*.34,w*1.02,350,room*.77),restX=cx-w*.5-propLength*.54-margin,restY=cy-h*.045;
    if(age>=times.enter&&age<times.break+1.02){
      const inP=clamp((age-times.enter)/1.20),outP=smooth((age-times.break-.34)/.68);
      const x=mix(-propLength,restX,ease(inP))-outP*(restX+propLength);
      const turn=smooth((age-(times.enter+.06))/(times.spinEnd-times.enter-.06));
      let recoil=0,charge={open:0,insert:0,alpha:0,eject:0,ejectAlpha:0,cycle:0};
      times.shots.forEach((s,i)=>{const d=age-s;if(d>=0&&d<.72){const kick=d<.035?Math.sin(d/.035*Math.PI/2):Math.exp(-(d-.035)*10)*(1+.08*Math.sin((d-.035)*35));recoil+=(1+i*.12)*kick;}
        const u=(age-(s-1.42))/1.30;if(u>=0&&u<=1){charge={open:smooth(u/.22)*(1-smooth((u-.78)/.22)),insert:smooth((u-.35)/.42),alpha:smooth((u-.23)/.12)*(1-smooth((u-.79)/.10)),eject:smooth((u-.12)/.22),ejectAlpha:i?smooth(u/.13)*(1-smooth((u-.34)/.18)):0,cycle:i};}});
      softShadow(x,restY+propLength*.17,propLength*.58,12,.15*inP*(1-outP));
      const muzzle=shotProp(x,restY,propLength,turn,recoil,charge)||{x:x+propLength*.50,y:restY-propLength*.052,angle:0};
      times.shots.forEach((s,i)=>flashAndTrace(g,muzzle.x,muzzle.y,age-s,i,muzzle.angle));
    }else{times.shots.forEach((s,i)=>dustAt(cx-w*.34+i*w*.32,cy-h*.31+i*h*.18,age-s,i,w*.55));}
    // A restrained single impact tint, not a recurring strobe; hits are more than a second apart.
    const impact=times.shots.reduce((a,s,i)=>{const d=age-s-.015;return d>=0&&d<.095?Math.max(a,(1-smooth(d/.095))*(.31+i*.075)):a;},0);
    if(impact>0){ctx.save();ctx.fillStyle='rgba(220,12,34,'+impact+')';ctx.fillRect(0,0,W,H);ctx.restore();}
  }
  function setHeadline(){
    const first=Math.max(0,languages.findIndex(l=>l.code===root.lang));
    const i=(first+Math.floor(Math.max(0,age-times.menu)/2.15))%languages.length;if(i===headlineIndex)return;
    headlineIndex=i;const l=languages[i];grid.setAttribute('aria-label',l.heading);grid.lang=l.code;title.textContent=l.heading;title.lang=l.code;title.dir=l.rtl?'rtl':'ltr';sub.textContent=l.sub;sub.lang=l.code;sub.dir=l.rtl?'rtl':'ltr';
    title.classList.remove('language-title-hit');void title.offsetWidth;title.classList.add('language-title-hit');playCue('title',i);
  }
  function cueAt(id,at,kind,i=0){if(age>=at&&!fired.has(id)){fired.add(id);if(age-at<.15)playCue(kind,i);}}
  function step(dt){
    if(!active||done)return done;
    if(selected>=0){transition=Math.min(times.depart,transition+dt);if(transition>=times.depart){done=true;active=false;}return done;}
    age+=dt;cueAt('land',times.land,'land');cueAt('spin',times.enter,'spin');
    times.shots.forEach((s,i)=>{cueAt('open'+i,s-1.42,'open',i);if(i)cueAt('eject'+i,s-1.14,'eject',i);cueAt('insert'+i,s-.48,'reload',i);cueAt('close'+i,s-.18,'close',i);cueAt('shot'+i,s,'shot',i);cueAt('hit'+i,s+.035,i===2?'break':'chip',i);});
    if(age>=times.menu&&!visible){nextBeat=0;beatIndex=0;visible=true;layer.hidden=false;buttons.forEach(b=>b.disabled=false);layout();layer.classList.add('language-arrived');}
    if(visible){setHeadline();if(!reduced){const elapsed=age-times.menu;if(elapsed>=nextBeat){playCue('rhythm',beatIndex++%16);const bpm=mix(124,176,smooth(elapsed/20));nextBeat=elapsed+60/bpm/2;}}}return false;
  }
  function reset(){active=false;done=false;age=0;transition=0;selected=-1;headlineIndex=-1;visible=false;nextBeat=0;beatIndex=0;fired.clear();layer.hidden=true;layer.classList.remove('language-arrived');buttons.forEach(b=>b.disabled=false);}
  function showMenu(){
    if(!active||visible||done||selected>=0)return;
    age=times.menu;
    step(0);
  }
  function start(){reset();active=true;if(reduced)showMenu();else layout();}
  return {start,showMenu,step,draw,layout,reset,buttons,visible:()=>visible&&selected<0,hide:reset,state:()=>({age,selected,visible,transition,done})};
};
