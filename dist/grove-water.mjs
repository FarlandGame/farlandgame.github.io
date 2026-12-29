// Moonwater: the shore, walkable shallows and reflected sky share one contour.
const {sin,cos,PI,hypot,abs,min,max,floor,sqrt,exp}=Math, TAU=2*PI;
const clamp=n=>max(0,min(n,1));
const shore=a=>.973+.059*sin(3*a+1)+.049*cos(5*a-.5)+.031*sin(8*a+.5)
  +.023*cos(13*a-.6)+.012*sin(19*a)+.006*cos(37*a)-.059*cos(a);
function depth(x,y){
  x/=700; y/=360;
  if(abs(x)>1.16||abs(y)>1.16)return -1;
  const d=1-hypot(x,y)/shore(Math.atan2(y,x));
  return d<0?-1:d;
}
function sheet(w,h){
  const c=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');
  if(c.width!==w)c.width=w;
  if(c.height!==h)c.height=h;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.translate(w/2,h/2);
  g.textAlign='center';g.textBaseline='middle';g.direction='ltr';
  return g;
}
function halo(g,x,y,r,col){
  const l=g.createRadialGradient(x,y,0,x,y,r);
  l.addColorStop(0,col);l.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);
}

// The lunar seas are dark hollows in the glyph field. Short rays around Tycho
// and a bright south rim keep the reflection legible in the broken water.
function* moonMap(random){
  const g=sheet(240,216), R=92;
  const sea=[[-.53,-.18,.37,.44],[-.24,-.32,.32,.31],[.16,-.37,.19,.20],
    [.29,-.10,.21,.15],[.54,.06,.19,.17],[.68,-.31,.13,.13],[.32,.25,.085,.08],[-.20,.16,.20,.10]];
  const crater=[[-.14,.61,.073],[-.39,.14,.068],[-.65,.28,.04],[.69,.36,.08],
    [.06,.43,.04],[.41,-.58,.095],[-.36,-.54,.038],[-.24,.38,.028]];
  const moons=' .::;~+xzt8Q%&@#';
  g.fillStyle='#655c5324';g.beginPath();g.arc(0,0,R-2,0,TAU);g.fill();
  g.font='bold 6px monospace';
  for(let y=-R;y<=R;y+=5){
    if((y+R)%40===0)yield;
    const offset=sin(y*.34)*1.5+random()*2;
    for(let x=-R;x<=R;x+=3.8){
      const u=x/R,v=y/R,r=hypot(u,v);
      if(r>1.009)continue;
      const a=u+.042*cos(v*24-u*6)+.021*sin(u*37+v*48);
      const b=v+.059*sin((u+v*.25)*12)+.03*cos(v*53+u*42);
      let h=.77+.14*sin(19*a+cos(7*b)*5)*cos(16*b)+.15*v;
      for(const [cx,cy,w,t] of sea)
        h=min(h,.18+clamp((hypot((a-cx)/w,(b-cy)/t)-.62)*1.5)*.75);
      for(const [cx,cy,w] of crater){
        const d=hypot(u-cx,v-cy)/w;
        h+=d<.8?-.37:d<1.28?.35:0;
      }
      const ray=Math.atan2(v-.61,u+.14);
      h+=.31*Math.pow(abs(cos(11*ray)),14)*exp(-hypot(v-.61,u+.14)*3);
      h=clamp(h+.37*(random()-.5)+clamp((r-.84)*7)*.67);
      const px=x+offset;
      g.fillStyle='#fffacd';g.globalAlpha=.18*h;
      g.fillRect(px-1.94,y-2.5,3.92,4.85);
      g.fillStyle=h<.42?'#cfc4ba':'#fffad6';g.globalAlpha=.4+.6*h;
      g.fillText(moons[floor(h*13+random()*2)],px,y);
    }
  }
  return g.canvas.transferToImageBitmap?.()||g.canvas;
}

export function makeWater(){
  let seed=713974;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const moonX=-145,waves=[],lights=[],drops=[];
  let moon,sky;
  const shape=new Path2D();
  for(let i=0;i<384;i++){
    const a=i/384*TAU,d=shore(a);
    shape.lineTo(cos(a)*d*700,sin(a)*d*360);
  }
  shape.closePath();
  function* paint(g){
    g.save();
    g.clip(shape);
    g.scale(1,.52);
    const skyLight=g.createRadialGradient(20,-60,0,0,0,760);
    skyLight.addColorStop(0,'#131429');skyLight.addColorStop(.51,'#090a18');
    skyLight.addColorStop(.82,'#10152b');skyLight.addColorStop(1,'#192434');
    g.fillStyle=skyLight;g.fillRect(-818,-820,1636,1640);
    g.scale(1,1/.52);
    halo(g,moonX,-70,241,'#c2b3cd24');
    halo(g,moonX,-70,145,'#ffde8633');
    halo(g,-288,-165,230,'#7b61c12a');
    halo(g,410,-235,240,'#898bff35');
    halo(g,265,140,210,'#4349ae2d');
    g.font='8px monospace';
    // Upside-down fir silhouettes. Each horizontal tier drifts by a few cells.
    for(let i=0;i<29;i++){
      if(i%8===0)yield;
      const x=-680+i*49+rand()*19;
      let y0=-415;
      while(y0<0&&depth(x,y0)<0)y0+=3;
      if(y0>=0&&depth(x,y0)<0)continue;
      const h=90+rand()*173, width=h*(.20+rand()*.15), drift=(rand()-.5)*.10;
      for(let v=0;v<h;v+=4){
        const f=v/h, offset=sin((v+x)*.17)*2.2+rand()*5+drift*v;
        const w=2+width*(1-f)*(.36+.74*(1-(v/21)%1))*(1-.14*rand());
        g.fillStyle=i%2?'#060719be':'#060914b5';
        g.fillRect(x+offset-w,y0+v,w*2,4.25);
        if(v%8===0){
          g.fillStyle='#8886bf66';
          g.fillText('\\/|:;~'[floor(rand()*6)],x+offset-w,y0+v);
          g.fillStyle='#9990c348';
          g.fillText('|)!Y|.'[floor(rand()*6)],x+offset+w,y0+v);
          if(rand()<.78)g.fillText('||x\\/:'[floor(rand()*6)],x+offset,y0+v);
        }
      }
    }
    // Bake the different grades of text once; the lake uses thousands of marks.
    const colors=['#ffe6b2','#95c1dd','#b9b1df','#92a7d5'];
    const letters='.,-~~==++', ink=sheet(72,48);
    ink.setTransform(1,0,0,1,0,0);ink.font='9px monospace';
    colors.forEach((c,i)=>{
      ink.fillStyle=c;
      for(let n=0;n<letters.length;n++)ink.fillText(letters[n],4+n*8,6+i*12);
    });
    const stamp=ink.getImageData(0,0,72,48).data;
    const img=g.getImageData(0,0,1520,768), pixels=img.data;
    // Composite the atlas into the existing surface once. This keeps the
    // placement of the ripples independent from camera zoom and frame rate.
    function mark(s,shade,px,py,a){
      if(px<0||px>1511||py<0||py>755)return;
      let src=(s*8+shade*12*72)*4,dst=(px+py*1520)*4;
      for(let v=0;v<12;v++,src+=288,dst+=6080){
        for(let k=0;k<32;k+=4){
          const f=stamp[src+k+3]*a;
          if(!f||!pixels[dst+k+3])continue;
          for(let n=0;n<3;n++){
            const p=dst+k+n;
            pixels[p]+=(stamp[src+k+n]-pixels[p])*f;
          }
        }
      }
    }
    for(let y=-397;y<400;y+=7){
      if((y+397)%112===0)yield;
      const phase=sin(.096*y)+.37*cos(.051*y), offset=floor(rand()*5);
      for(let x=-780;x<780;x+=5.5){
        const d=depth(x,y);
        if(d<0)continue;
        const glow=exp(-abs(x-moonX)/92)*clamp((y+66)/115)*clamp((364-y)/195);
        const bend=sin(.033*x-.021*y+phase)+.54*sin(.063*x+.03*y-.45*phase)+.17*cos(.014*y+.04*x);
        const crest=clamp(abs(bend)*.76+rand()*.18-.22);
        const edge=clamp(1-d*9);
        const h=clamp(.1+.59*crest*crest+edge*.25+glow*(.23+rand()*.44));
        const s=floor(h*7.9);
        const opacity=(.10+.58*h)*(.6+rand()*.45);
        const shade=glow>.17&&rand()<.82?0:edge>.55?1:y<0?2:3;
        mark(s,shade,floor(x)+offset+756,y+378,opacity/255);
      }
    }
    yield;
    g.putImageData(img,0,0);
    g.globalAlpha=1;
    g.strokeStyle='#82cade45';g.lineWidth=2;g.stroke(shape);
    for(let k=0;k<500;k++){
      const a=rand()*TAU,r=shore(a)*(1-rand()*.05),x=r*cos(a)*700,y=r*sin(a)*360;
      g.fillStyle=rand()<.68?'#9fd0d854':'#d2dafa66';
      g.fillText('..,~:()/'[floor(rand()*8)],x,y);
    }
    g.restore();
    // Reeds and tiny blue blossoms straddle the bank to break the tide line.
    for(let k=0;k<315;k++){
      if(k%100===0)yield;
      const a=rand()*TAU,r=shore(a)*(1-rand()*.032);
      const x=700*cos(a)*r,y=360*sin(a)*r;
      if(x>723||sin(12*a)+cos(23*a)<-.82)continue;
      g.fillStyle='#050917ad';g.beginPath();g.ellipse(x,y+1,12,3.8,0,0,TAU);g.fill();
      if(rand()<.21){
        g.fillStyle='#223545';
        g.beginPath();g.ellipse(x-3,y-1,6,3.3,-.22,0,TAU);g.fill();
        g.fillStyle='#7895a6';g.fillText('~',x-4,y-3);
        continue;
      }
      const scale=12+rand()*16, lean=sin(a*37)*3;
      for(let n=-2;n<=2;n++){
        const u=x+n*3.5,v=y+rand()*5;
        const h=min(v+378,scale*(.54+rand()*.44-abs(n)*.07));
        const tx=u+n*(2+rand()*2)+lean,ty=v-h;
        g.strokeStyle=['#183039','#285052','#4d807a','#41567a'][floor(rand()*4)];
        g.lineWidth=1.28;
        g.beginPath();g.moveTo(u,v);g.lineTo(tx,ty);g.stroke();
        if(n===0&&rand()<.38){
          halo(g,tx,ty,11,'#529dff8c');g.fillStyle='#dbf7ff';
          g.fillText(rand()<.46?'*':'o',tx,ty);
        }else if(n===2||n===-2){
          g.fillStyle='#90b6c28b';g.fillText(n<0?'\\':'/',tx,ty+3);
        }
      }
    }
  }
  // Painting the reflection, reeds and ripple field in a single task used
  // to pause the film on weak devices. Only expose complete textures.
  function* build(){
    moon=yield* moonMap(rand);yield;
    const buf=sheet(1520,768);
    yield* paint(buf);
    sky=buf.canvas.transferToImageBitmap?.()||buf.canvas;
    for(let i=0;i<155;i++){
      const gold=i<59,x=gold?moonX+(rand()-.5)*(80+170*rand()):1450*rand()-725;
      const y=gold?rand()*284+16:rand()*688-344;
      if(depth(x,y)>.074)lights.push({x,y,gold,rate:rand()*2.25+1.35,phase:rand()*TAU,
        mark:rand()<.36?'+':rand()<.23?'~=':'---',size:rand()});
    }
    for(let i=0;i<40;i++){
      const x=1460*rand()-730,y=rand()*720-360;
      if(depth(x,y)>.10)drops.push({x,y,phase:rand(),rate:rand()*.61+.54,r:11+rand()*14});
    }
  }
  let jobs=build();
  function prepare(){
    if(jobs&&jobs.next().done)jobs=null;
    return !jobs
  }
  let last=0;
  function ripple(x,y,big=false){
    if(waves.length>11)waves.shift();
    waves.push({x,y,big,start:last});
  }
  function draw(ctx,t){
    last=t;
    let left=-760,right=760,top=-384,bottom=384;
    const m=ctx.getTransform?.();
    if(m&&m.a>0&&m.d>0&&!m.b&&!m.c){
      left=max(left,floor(-m.e/m.a)-2);right=min(right,2+Math.ceil((ctx.canvas.width-m.e)/m.a));
      top=max(top,floor(-m.f/m.d)-2);bottom=min(bottom,2+Math.ceil((ctx.canvas.height-m.f)/m.d));
      if(left>=right||top>=bottom)return;
    }
    // A direct cabin shortcut can enter the field without forest preloading.
    while(jobs)prepare();
    ctx.save();
    // Keep the shoreline fixed while the lunar reflection breaks into strips.
    ctx.drawImage(sky,left+760,top+384,right-left,bottom-top,left,top,right-left,bottom-top);
    const alpha=ctx.globalAlpha;

    if(left<moonX+112&&right>moonX-112&&top<27&&bottom>-176)for(let j=11;j<206;j+=5){
      if(j<top+171||j>bottom+180)continue;
      const bend=sin(t*1.68+j*.073)*2+sin(t*2.6-j*.32)*1.35+sin(t*.85+j*.812)*1.5;
      const stretch=1+.018*cos(j*.5+t*2);
      let refraction=(j/215)**3*(2.8*sin(j*.43-2.45*t)+2.4*cos(.79*j+t*1.6));
      // Run a second distortion through the moon as footsteps reach it.
      for(const w of waves){
        const f=(t-w.start)/(w.big?1.57:1.02);
        if(f<0||f>=1||abs(w.x-moonX)>242)continue;
        const distance=hypot(max(0,abs(w.x-moonX)-70),(w.y+178-j)*1.96);
        const delta=distance-6-(w.big?131:75)*(1-(1-f)**1.45);
        if(abs(delta)<31)refraction+=9*(1-f)*sin(delta*.23)*(1-abs(delta)/31);
      }
      ctx.globalAlpha=alpha*(.89+.1*sin(t*2.4+j*.17));
      ctx.drawImage(moon,0,j,240,5.4,moonX-120*stretch+bend+refraction,j-178,240*stretch,5.4);
    }
    ctx.font='bold 10px monospace';ctx.textBaseline='middle';ctx.textAlign='center';ctx.direction='ltr';
    for(const s of lights){
      if(s.x<left-18||s.x>right+18||s.y<top-8||s.y>bottom+8)continue;
      const p=t*s.rate+s.phase,b=sin(p);
      if(b<=0)continue;
      ctx.globalAlpha=alpha*b*b*(.25+s.size*.6);
      ctx.fillStyle=s.gold?'#fff5be':'#bcdcff';
      const px=s.x+cos(p)*6,py=s.y+sin(p*.84)*2;
      ctx.fillText(s.mark,px,py);
      if(s.size>.84&&b>.67){
        const k=(b-.67)*13;
        ctx.globalAlpha*=.65;
        ctx.fillRect(px-k*2,py-.5,k*4,1);
        ctx.fillRect(px-.5,py-k,1,k*2);
      }
    }
    ctx.strokeStyle='#b6d5ff';ctx.lineWidth=.9;ctx.fillStyle='#c6efff';
    for(const s of drops){
      if(s.x<left-26||s.x>right+26||s.y<top-13||s.y>bottom+13)continue;
      const p=(t*s.rate+s.phase)%1;
      if(p>.78)continue;
      const r=1+s.r*sqrt(p);
      ctx.globalAlpha=alpha*(1-p/.78)*.41;
      ctx.beginPath();ctx.ellipse(s.x,s.y,r,r*.45,0,p,p+TAU-.7);ctx.stroke();
      if(p<.11)ctx.fillRect(s.x-1,s.y-sin(p*26)*5,1.8,2.3);
    }
    if(waves.length)ctx.clip(shape);
    for(let i=waves.length-1;i>=0;i--){
      const {x,y,big,start}=waves[i],p=(t-start)/(big?1.57:1.02);
      if(p>=1||p<0){waves.splice(i,1);continue}
      const r=6+(big?131:75)*(1-(1-p)**1.45);
      ctx.lineWidth=1.28;
      for(let j=0;j<3;j++){
        const rr=r-j*(6+5*p);
        if(rr<1)break;
        ctx.strokeStyle=j===1?'#040a24':'#c0baff';
        ctx.globalAlpha=alpha*(1-p)**1.75*(j===2?.33:.78);
        ctx.beginPath();ctx.ellipse(x,y,rr,rr*.51,0,0,TAU);ctx.stroke();
      }
      if(p<.34){
        ctx.globalAlpha=alpha*(1-p/.34);
        for(let n=0;n<14;n++){
          const a=n*2.4, k=sin(n)*.4+.6;
          ctx.fillRect(x+cos(a)*r*.89,y+sin(a)*r*.54-(big?36:19)*k*sin(p*10),1.8,2.9);
        }
      }
    }
    ctx.restore();
  }
  return {draw,ripple,depth,prepare};
}
