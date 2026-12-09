/* Original animated language selection stage. */
window.createFarlandLanguageGate=function languageGateFactory(opts){
  'use strict';
  const {root,ctx,metrics,playCue,chooseLanguage,reduced,requestFrame}=opts;
  const languages=[
    {code:'fa',name:'فارسی',heading:'زبان خود را انتخاب کنید',sub:'ورود به رزومهٔ بردیا علیزاده، ملقب به کبیر، با نام هنری Farland_game',rtl:true},
    {code:'en',name:'English',heading:'Choose your language',sub:'Enter the portfolio of Bardiya Alizadeh, known as Kabir — Farland_game'},
    {code:'ja',name:'日本語',heading:'言語を選択してください',sub:'カビールことバルディヤ・アリザデのポートフォリオへ — Farland_game'},
    {code:'ru',name:'Русский',heading:'Выберите свой язык',sub:'Портфолио Бардии Ализаде, известного как Кабир — Farland_game'},
    {code:'es',name:'Español',heading:'Elige tu idioma',sub:'Portafolio de Bardiya Alizadeh, conocido como Kabir — Farland_game'},
    {code:'ko',name:'한국어',heading:'언어를 선택하세요',sub:'카비르로 알려진 바르디야 알리자데의 포트폴리오 — Farland_game'}
  ];
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=x=>1-(1-clamp(x))**3,TAU=Math.PI*2;
  const times={land:.88,enter:1.08,spinEnd:2.02,shots:[3.05,4.46,5.87],break:5.87,menu:7.38,depart:1.0};
  let age=0,transition=0,selected=-1,headlineIndex=-1,visible=false,active=false,done=false,nextBeat=0,beatIndex=0;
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
  const heading=document.createElement('div');heading.className='opening-language-heading';heading.append(title,sub);layer.append(heading,grid);root.append(layer);
  let seed=548723;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const chips=Array.from({length:270},(_,i)=>({angle:rand()*TAU,speed:.28+rand()*.85,size:.7+rand()**2*6,spin:(rand()-.5)*12,rot:rand()*TAU,life:.35+rand()*.65,shot:i%3}));
  const embers=Array.from({length:88},()=>({angle:(rand()-.5)*1.7,speed:.3+rand()*.8,size:.6+rand()**2*2.3,life:.17+rand()*.26}));
  function geo(){
    const {W,H,M}=metrics(),mobile=W<610,cols=mobile?2:3,rows=6/cols;
    const gap=Math.max(9,Math.min(24,W*.018)),width=Math.min(214,(W*.86-(cols-1)*gap)/cols),height=Math.max(64,Math.min(105,H*(mobile?.115:.145)));
    const fullW=width*cols+gap*(cols-1),fullH=height*rows+gap*(rows-1),cx=W*.5,cy=H*(mobile?.59:.57);
    const slabW=Math.min(W*(mobile?.43:.50),370,M*.69),slabH=slabW*.56;
    return {W,H,M,cols,rows,gap,width,height,fullW,fullH,cx,cy,slabW,slabH,left:cx-fullW/2,top:cy-fullH/2};
  }
  function dest(i,g){return {x:g.left+(i%g.cols)*(g.width+g.gap)+g.width/2,y:g.top+Math.floor(i/g.cols)*(g.height+g.gap)+g.height/2};}
  function layout(){
    const g=geo();grid.style.left=g.left+'px';grid.style.top=g.top+'px';grid.style.width=g.fullW+'px';grid.style.height=g.fullH+'px';grid.style.gridTemplateColumns='repeat('+g.cols+', minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+g.rows+', minmax(0,1fr))';grid.style.gap=g.gap+'px';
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
    const flip=-Math.cos(Math.PI*clamp(turn)), width=Math.max(.075,Math.abs(flip))*(flip<0?-1:1);
    ctx.save();ctx.translate(x-recoil*length*.12,y-recoil*length*.016);
    ctx.rotate(Math.sin(turn*Math.PI)*-.18-recoil*.125-charge.open*.105-charge.gesture*.065);ctx.scale(length/260*width,length/260);
    const gradient=(x1,y1,x2,y2,stops)=>{const q=ctx.createLinearGradient(x1,y1,x2,y2);for(const [p,c] of stops)q.addColorStop(p,c);return q};
    function contour(fill,stroke,draw){
      ctx.beginPath();draw();ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.85;ctx.stroke();}
    }
    function line(points,color,w=.7){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
    const steel=gradient(0,-20,0,23,[[0,'#bcc6ce'],[.13,'#616b76'],[.28,'#30373f'],[.56,'#131820'],[.80,'#29313b'],[.94,'#717b86'],[1,'#252b31']]);
    const black=gradient(0,-16,0,23,[[0,'#535b65'],[.19,'#282d34'],[.52,'#101318'],[.88,'#343b43'],[1,'#151a20']]);
    const wood=gradient(-120,-23,-70,35,[[0,'#9b6c46'],[.24,'#583624'],[.52,'#362218'],[.78,'#74503b'],[1,'#291b16']]);
    const stockPath=()=>{ctx.moveTo(-129,-12);ctx.quadraticCurveTo(-121,-23,-105,-21);ctx.bezierCurveTo(-94,-22,-83,-15,-70,-12);ctx.quadraticCurveTo(-59,-11,-47,-5);ctx.lineTo(-47,7);ctx.quadraticCurveTo(-60,10,-68,21);ctx.quadraticCurveTo(-78,36,-86,30);ctx.quadraticCurveTo(-97,21,-112,35);ctx.lineTo(-128,41);ctx.quadraticCurveTo(-134,40,-134,31);ctx.lineTo(-134,-4);ctx.quadraticCurveTo(-134,-10,-129,-12);};
    contour(wood,'#291c16',stockPath);
    ctx.save();ctx.beginPath();stockPath();ctx.clip();for(let i=0;i<31;i++){const yy=-24+i*2.4;ctx.beginPath();ctx.moveTo(-143,yy);ctx.bezierCurveTo(-110,yy+Math.sin(i*.8)*7,-83,yy+Math.cos(i*.6)*10,-43,yy+4);ctx.strokeStyle=i%3?'rgba(30,16,12,.27)':'rgba(231,164,101,.22)';ctx.lineWidth=.5+(i%4)*.18;ctx.stroke();}ctx.restore();
    contour(black,'#16181b',()=>{ctx.moveTo(-135,-11);ctx.quadraticCurveTo(-139,-8,-139,-2);ctx.lineTo(-139,37);ctx.quadraticCurveTo(-136,44,-128,40);ctx.lineTo(-124,38);ctx.lineTo(-126,-12);});
    for(let i=0;i<9;i++)line([[-137,-5+i*5],[-129,-5+i*5]],'#62656a',.7);
    contour(steel,'#1b2127',()=>{ctx.moveTo(-67,-19);ctx.quadraticCurveTo(-50,-24,-30,-22);ctx.lineTo(0,-20);ctx.quadraticCurveTo(14,-17,15,-7);ctx.lineTo(15,10);ctx.quadraticCurveTo(8,20,-4,21);ctx.lineTo(-43,21);ctx.quadraticCurveTo(-61,14,-66,8);ctx.quadraticCurveTo(-72,-2,-67,-19);});
    line([[-64,-17],[-46,-20],[-4,-18],[10,-14]],'#c1c9d0',1.1);
    ctx.save();ctx.globalAlpha=.18;
    for(let j=0;j<23;j++){const yy=-17+j*1.55;line([[-60+Math.sin(j*4.1)*3,yy],[1+Math.cos(j*2.7)*4,yy-.35]],j%3?'#bdcbd5':'#05080b',.28);}
    ctx.restore();
    line([[-49,-17],[-10,-17]],'#e1e7eb',.53);line([[-57,16],[-44,20],[-3,20]],'#818b94',.56);
    contour(black,'#333c45',()=>{ctx.moveTo(-61,-11);ctx.quadraticCurveTo(-55,-15,-43,-14);ctx.lineTo(4,-12);ctx.quadraticCurveTo(9,-9,9,-4);ctx.lineTo(9,11);ctx.lineTo(-44,15);ctx.quadraticCurveTo(-60,10,-61,2);});
    ctx.save();ctx.globalAlpha=.40;for(let i=0;i<8;i++){const ox=-55+i*7;line([[ox,-9],[ox+3,-5],[ox+1,3]],'#b6c1cb',.45);}ctx.restore();
    ctx.beginPath();ctx.arc(-2,6,5.1,0,TAU);ctx.fillStyle='#727e8b';ctx.fill();ctx.beginPath();ctx.arc(-2,6,3.5,0,TAU);ctx.fillStyle='#242a32';ctx.fill();line([[-4,6],[0,6]],'#c3ccd4',.65);
    ctx.fillStyle='#b9c2c9';ctx.font='600 4px monospace';ctx.textAlign='left';ctx.fillText('FARLAND / STUDIO',-54,8);
    ctx.lineWidth=4;ctx.strokeStyle='#252b31';ctx.beginPath();ctx.moveTo(-45,19);ctx.bezierCurveTo(-46,33,-35,38,-18,35);ctx.quadraticCurveTo(-8,34,-6,20);ctx.stroke();
    ctx.strokeStyle='#8a939b';ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(-46,23);ctx.quadraticCurveTo(-40,37,-18,35);ctx.stroke();
    // Animated front half is a stylized hinged silhouette; its seam and insert are purely decorative.
    ctx.save();ctx.translate(6,8);ctx.rotate(charge.open*.54);ctx.translate(-6,-8);
    contour(steel,'#20262b',()=>{ctx.moveTo(8,-21);ctx.lineTo(127,-21);ctx.quadraticCurveTo(137,-21,137,-15);ctx.lineTo(137,-7);ctx.lineTo(15,-7);ctx.quadraticCurveTo(8,-10,8,-21);});
    contour(black,'#1c232a',()=>{ctx.moveTo(13,-6);ctx.lineTo(136,-6);ctx.lineTo(136,5);ctx.lineTo(16,5);ctx.quadraticCurveTo(11,3,13,-6);});
    line([[20,-18],[129,-18]],'#b5c1cb',1.15);line([[22,-10],[132,-10]],'#06090d',.9);line([[24,-3],[132,-3]],'#68717c',.75);
    line([[23,-19.5],[115,-19.5]],'rgba(241,247,252,.72)',.45);
    for(let j=0;j<8;j++)line([[31+j*12,-14.5],[38+j*12,-14.8]],'rgba(157,174,186,.27)',.38);
    line([[102,1.9],[129,1.9]],'rgba(184,198,211,.36)',.44);
    ctx.fillStyle='#161c22';ctx.fillRect(132,-22,7,29);ctx.fillStyle='#9ba7b1';ctx.fillRect(137,-21,1.2,26);
    ctx.beginPath();ctx.ellipse(138,-14,2.6,5.5,0,0,TAU);ctx.fillStyle='#07090c';ctx.fill();ctx.beginPath();ctx.ellipse(138,-.6,2.5,4.2,0,0,TAU);ctx.fillStyle='#0b0e11';ctx.fill();
    contour(wood,'#35251e',()=>{ctx.moveTo(24,-2);ctx.lineTo(79,-2);ctx.quadraticCurveTo(92,1,94,10);ctx.quadraticCurveTo(93,18,81,20);ctx.lineTo(34,22);ctx.quadraticCurveTo(24,20,22,11);ctx.closePath();});
    for(let i=0;i<13;i++){const xx=30+i*4.5;line([[xx,2],[xx-2,17]],'rgba(32,19,13,.62)',1.4);line([[xx+1,2],[xx-1,17]],'rgba(220,155,100,.37)',.6);}
    line([[27,0],[78,0],[88,4]],'#b88b66',.9);
    ctx.fillStyle='#909ba5';ctx.fillRect(14,-22,3,17);ctx.fillStyle='#2a3037';ctx.fillRect(18,-21,3,15);ctx.restore();
    // A theatrical white-gloved performer, not a demonstration of real operation.
    // Independent silhouettes and fabric highlights make the reload gesture read on screen.
    function glove(gx,gy,angle,alpha,pinch,scale=1){
      if(alpha<.01)return;
      ctx.save();ctx.globalAlpha=alpha;ctx.translate(gx,gy);ctx.rotate(angle);ctx.scale(scale,scale);
      const fabric=gradient(-21,-22,21,25,[[0,'#ffffff'],[.29,'#f7f8fa'],[.60,'#d9e0e7'],[.84,'#b2bac3'],[1,'#e4e9ee']]);
      const seam='#a6b0ba',edge='#9ca6b0',finger=gradient(0,-12,0,7,[[0,'#fff'],[.42,'#e9eef3'],[1,'#bfc8d0']]);
      const sleeve=gradient(-18,-28,18,28,[[0,'#444a53'],[.40,'#20252c'],[.76,'#0f141b'],[1,'#39414b']]);
      // Cuff and a softly rounded palm.
      contour(sleeve,'#20252a',()=>{ctx.moveTo(-17,-58);ctx.lineTo(21,-58);ctx.quadraticCurveTo(19,-42,16,-27);ctx.lineTo(-15,-25);ctx.quadraticCurveTo(-20,-40,-17,-58);});
      contour(fabric,edge,()=>{ctx.moveTo(-15,-34);ctx.quadraticCurveTo(0,-37,16,-34);ctx.lineTo(17,-20);ctx.quadraticCurveTo(1,-17,-14,-19);});
      line([[-13,-30],[13,-31]],'#fff',1.2);line([[-12,-21],[14,-22]],seam,.65);
      contour(fabric,edge,()=>{ctx.moveTo(-13,-21);ctx.quadraticCurveTo(-18,-11,-17,1);ctx.quadraticCurveTo(-17,10,-11,14);ctx.bezierCurveTo(-5,19,8,19,15,12);ctx.quadraticCurveTo(22,6,20,-2);ctx.quadraticCurveTo(18,-13,13,-20);});
      // Rounded fingers with an expressive pinch pose.
      for(let j=0;j<4;j++){
        const xx=-10+j*6.4,yy=8+Math.sin(j*1.13)*2,tip=15+(j===1?5:j===2?3:0)-pinch*(j===0?6:3);
        ctx.save();ctx.translate(xx,yy);ctx.rotate((j-1.5)*(.08+.10*pinch));
        contour(finger,edge,()=>{ctx.moveTo(-3.5,-2);ctx.quadraticCurveTo(-4.5,tip*.66,-2.6,tip-1);ctx.quadraticCurveTo(0,tip+4,3.1,tip);ctx.quadraticCurveTo(4.7,tip*.50,3.5,0);});
        line([[-2.0,tip*.34],[2.5,tip*.34+.7]],'#b1bac4',.53);line([[-1.5,2],[-1.0,tip*.63]],'rgba(255,255,255,.82)',.8);ctx.restore();
      }
      contour(fabric,edge,()=>{ctx.moveTo(13,-9);ctx.bezierCurveTo(24,-5,27,1,25,7);ctx.quadraticCurveTo(23,11,19,9);ctx.lineTo(12+3*pinch,3);ctx.quadraticCurveTo(9,-1,13,-9);});
      line([[-10,-13],[-8,-6],[-9,1]],seam,.65);line([[-1,-16],[2,-8],[3,0]],seam,.58);line([[8,-15],[12,-7],[12,-2]],seam,.58);
      ctx.restore();
    }
    if(charge.hand>.01){
      const handX=mix(40,12,charge.insert)+9*Math.sin(charge.insert*Math.PI),handY=mix(-85,-35,charge.insert);
      glove(handX,handY,-.32+charge.insert*.20,charge.hand,.84,.77);
    }
    if(charge.gesture>.01){
      glove(-37,-24,-.57,charge.gesture*.9,.50,.62);
    }
    if(charge.alpha>.01){ctx.save();ctx.globalAlpha=charge.alpha;ctx.translate(mix(23,12,charge.insert),mix(-47,-8,charge.insert));ctx.rotate(mix(-.78,.05,charge.insert));const brass=gradient(0,-4,0,4,[[0,'#ffe7a3'],[.22,'#c78f3e'],[.60,'#8c5728'],[1,'#e4bd65']]);const lacquer=gradient(0,-4,0,4,[[0,'#fba295'],[.24,'#ac372c'],[.70,'#611b19'],[1,'#ad4c3d']]);ctx.fillStyle=lacquer;ctx.fillRect(-9,-3.7,18,7.4);ctx.fillStyle=brass;ctx.fillRect(-10,-4,5.1,8);line([[-10,-3.8],[-10,3.8]],'#ffe3a3',1.05);ctx.restore();}
    ctx.restore();
  }
  function burst(x,y,a,scale){if(a<0||a>.25)return;const q=a/.25,fade=(1-q)**2;ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;
    const rr=scale*(.22+q*.85),g=ctx.createRadialGradient(0,0,0,0,0,rr);g.addColorStop(0,'rgba(255,255,244,1)');g.addColorStop(.24,'rgba(255,237,123,.95)');g.addColorStop(.55,'rgba(255,139,21,.85)');g.addColorStop(1,'rgba(220,59,0,0)');ctx.fillStyle=g;ctx.fillRect(-rr,-rr,rr*2,rr*2);
    for(let i=0;i<8;i++){const b=i*TAU/8+q*.5,len=rr*(.68+.32*Math.sin(i*5.7));poly([[0,0],[Math.cos(b-.16)*rr*.25,Math.sin(b-.16)*rr*.25],[Math.cos(b)*len,Math.sin(b)*len],[Math.cos(b+.16)*rr*.25,Math.sin(b+.16)*rr*.25]],i%2?'#ffb027':'#fff0ae');}ctx.restore();
  }
  function dustAt(x,y,age,idx,scale){if(age<0||age>1.20)return;ctx.save();const force=.75+idx*.32;for(const p of chips){if(p.shot!==idx||age>p.life*1.15)continue;const q=age/(p.life*1.15),dist=scale*(1-Math.exp(-age*4.8))*p.speed*force,xx=x+Math.cos(p.angle)*dist,yy=y+Math.sin(p.angle)*dist+age*age*scale*.61;ctx.save();ctx.translate(xx,yy);ctx.rotate(p.rot+p.spin*age);ctx.globalAlpha=(1-q)**1.1*.91;const s=p.size*force;poly([[-s*.6,-s*.31],[s*.35,-s*.47],[s*.56,s*.22],[-s*.12,s*.61]],p.size>3?'#ccd0d7':'#dfe3e8','#b9c0c8');ctx.restore();}
    const a=(1-clamp(age/.66))*.19;for(let k=0;k<7;k++){const angle=k*2.399+idx*.7,r=scale*(.06+age*.30),xx=x+Math.cos(angle)*scale*age*.23,yy=y+Math.sin(angle)*scale*age*.15;const g=ctx.createRadialGradient(xx,yy,0,xx,yy,Math.max(1,r));g.addColorStop(0,'rgba(145,151,159,'+a+')');g.addColorStop(1,'rgba(145,151,159,0)');ctx.fillStyle=g;ctx.fillRect(xx-r,yy-r,r*2,r*2);}ctx.restore();
  }
  function flashAndTrace(g,x,y,shotAge,idx){if(shotAge<0||shotAge>1.20)return;
    const force=1+idx*.32,targetX=g.cx-g.slabW*.34+idx*g.slabW*.32,targetY=g.cy-g.slabH*.31+idx*g.slabH*.18;
    burst(x,y,shotAge,g.slabW*.37*force);burst(targetX,targetY,shotAge-.035,g.slabW*.24*force);
    dustAt(targetX,targetY,shotAge-.035,idx,g.slabW*.55);
    for(const p of embers){if(shotAge>p.life)continue;const q=shotAge/p.life,d=g.slabW*.32*ease(q)*p.speed*force,ex=x+Math.cos(p.angle)*d,ey=y+Math.sin(p.angle)*d;ctx.save();ctx.globalAlpha=(1-q)**2*.83;ctx.strokeStyle='#ff9b30';ctx.lineWidth=p.size*.85;ctx.beginPath();ctx.moveTo(ex-13*Math.cos(p.angle),ey-13*Math.sin(p.angle));ctx.lineTo(ex,ey);ctx.stroke();ctx.restore();}
    if(shotAge>.035&&shotAge<.44){const q=clamp((shotAge-.035)/.4),r=g.slabW*(.025+.49*ease(q))*force;ctx.save();ctx.beginPath();ctx.ellipse(targetX,targetY,r,r*.75,0,0,TAU);ctx.strokeStyle='rgba(111,116,125,'+(.26*(1-q)**2)+')';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();}
  }
  function label(i,x,y,w,h,alpha){if(alpha<.01)return;const l=languages[i];ctx.save();ctx.globalAlpha=clamp(alpha);ctx.fillStyle='#424852';ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=l.rtl?'rtl':'ltr';ctx.font='700 '+Math.max(13,Math.min(26,w*.17,h*.29))+'px system-ui, Vazirmatn, sans-serif';ctx.fillText(l.name,x,y,Math.max(15,w-16));ctx.restore();}
  function draw(){
    const g=geo();if(selected<0&&age<times.menu&&g.W<700)g.cx+=g.W*.13*smooth((age-times.enter)/.58);const {W,H,cx,cy,slabW:w,slabH:h}=g;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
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
      const shake=times.shots.reduce((n,s)=>n+(age>=s?Math.sin((age-s)*75)*Math.exp(-(age-s)*23)*w*(.035+times.shots.indexOf(s)*.015):0),0);
      softShadow(cx,cy+h*.60,w*.63,h*.16,.20*smooth(p));
      slab(cx+shake,y,w,h,angle,1,Math.max(6,w*.037),damage);
    }else{
      const q=clamp((age-times.break-.035)/(times.menu-times.break-.035));
      for(let i=0;i<6;i++){
        const fromX=cx+(i%3-1)*w/3,fromY=cy+(Math.floor(i/3)-.5)*h/2,d=dest(i,g);
        const local=clamp(q*1.16-(i%3)*.045),e=ease(local),arc=Math.sin(local*Math.PI);
        const x=mix(fromX,d.x,e),y=mix(fromY,d.y,e)-arc*(24+(i%3)*16),ww=mix(w/3-1,g.width,e),hh=mix(h/2-1,g.height,e);
        softShadow(x,y+hh*.57,ww*.59,13,.13*e);slab(x,y,ww,hh,(i-2.5)*arc*.22,1,mix(w*.022,7,e));label(i,x,y,ww,hh,smooth((local-.50)/.36));
      }
    }
    const margin=Math.max(15,Math.min(72,W*.045)),room=Math.max(28,cx-w*.5-margin-10),propLength=Math.min(W*.34,w*1.02,330,room*.94),restX=cx-w*.5-propLength*.54-margin,restY=cy-h*.045;
    if(age>=times.enter&&age<times.break+1.02){
      const inP=clamp((age-times.enter)/.82),outP=smooth((age-times.break-.34)/.68);
      const x=mix(-propLength,restX,ease(inP))-outP*(restX+propLength);
      const turn=smooth((age-(times.enter+.06))/(times.spinEnd-times.enter-.06));
      let recoil=0,charge={open:0,insert:0,alpha:0,hand:0,gesture:0};
      times.shots.forEach((s,i)=>{const d=age-s;if(d>=0)recoil+=(1+i*.30)*Math.exp(-d*9.5)*Math.sin(Math.min(1,d*32)*Math.PI/2);
        const u=(age-(s-.86))/.77;if(u>=0&&u<=1){charge={open:smooth(u/.27)*(1-smooth((u-.70)/.30)),insert:smooth((u-.24)/.46),alpha:smooth((u-.19)/.15)*(1-smooth((u-.64)/.15)),hand:smooth((u-.08)/.18)*(1-smooth((u-.70)/.22)),gesture:smooth((u-.69)/.13)*(1-smooth((u-.86)/.14))};}});
      softShadow(x,restY+propLength*.17,propLength*.58,12,.15*inP*(1-outP));
      shotProp(x,restY,propLength,turn,recoil,charge);
      times.shots.forEach((s,i)=>flashAndTrace(g,x+propLength*.50,restY-propLength*.052,age-s,i));
    }else{times.shots.forEach((s,i)=>dustAt(cx-w*.34+i*w*.32,cy-h*.31+i*h*.18,age-s,i,w*.55));}
    // A restrained single impact tint, not a recurring strobe; hits are more than a second apart.
    const impact=times.shots.reduce((a,s,i)=>{const d=age-s-.015;return d>=0&&d<.095?Math.max(a,(1-smooth(d/.095))*(.31+i*.075)):a;},0);
    if(impact>0){ctx.save();ctx.fillStyle='rgba(220,12,34,'+impact+')';ctx.fillRect(0,0,W,H);ctx.restore();}
  }
  function setHeadline(){
    const i=Math.floor(Math.max(0,age-times.menu)/2.15)%languages.length;if(i===headlineIndex)return;
    headlineIndex=i;const l=languages[i];title.textContent=l.heading;title.lang=l.code;title.dir=l.rtl?'rtl':'ltr';sub.textContent=l.sub;sub.lang=l.code;sub.dir=l.rtl?'rtl':'ltr';
    title.classList.remove('language-title-hit');void title.offsetWidth;title.classList.add('language-title-hit');playCue('title',i);
  }
  function cueAt(id,at,kind,i=0){if(age>=at&&!fired.has(id)){fired.add(id);if(age-at<.15)playCue(kind,i);}}
  function step(dt){
    if(!active||done)return done;
    if(selected>=0){transition=Math.min(times.depart,transition+dt);if(transition>=times.depart){done=true;active=false;}return done;}
    age+=dt;cueAt('land',times.land,'land');cueAt('spin',times.enter,'spin');
    times.shots.forEach((s,i)=>{cueAt('open'+i,s-.86,'open',i);cueAt('insert'+i,s-.58,'reload',i);cueAt('close'+i,s-.20,'close',i);cueAt('shot'+i,s,'shot',i);cueAt('hit'+i,s+.035,i===2?'break':'chip',i);});
    if(age>=times.menu&&!visible){nextBeat=0;beatIndex=0;visible=true;layer.hidden=false;buttons.forEach(b=>b.disabled=false);layout();layer.classList.add('language-arrived');}
    if(visible){setHeadline();if(!reduced){const elapsed=age-times.menu;if(elapsed>=nextBeat){playCue('rhythm',beatIndex++%16);const bpm=mix(124,176,smooth(elapsed/20));nextBeat=elapsed+60/bpm/2;}}}return false;
  }
  function reset(){active=false;done=false;age=0;transition=0;selected=-1;headlineIndex=-1;visible=false;nextBeat=0;beatIndex=0;fired.clear();layer.hidden=true;layer.classList.remove('language-arrived');buttons.forEach(b=>b.disabled=false);}
  function start(){reset();active=true;if(reduced){age=times.menu;visible=true;layer.hidden=false;buttons.forEach(b=>b.disabled=false);layout();setHeadline();}else layout();}
  return {start,step,draw,layout,reset,buttons,visible:()=>visible&&selected<0,hide:reset,state:()=>({age,selected,visible,transition,done})};
};
