/* A transparent, particle-lit profile over the section's own deep wine background. */
(() => {
  'use strict';
  window.renderAura = function renderAura(canvas, opening=false) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const W = 540, H = 340, TAU = Math.PI * 2;
    const clamp = n => Math.max(0, Math.min(1, n));
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let seed = 784781;
    const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
    const bell = () => (rand() + rand() + rand() + rand() - 2) * 1.68;
    const palette = ['#ffb05f','#ffe798','#fff5d5','#ffbd9d','#ff8aad','#ff708a'];
    const core = document.createElement('canvas'), c = core.getContext('2d');
    const twinkles = [], drifters = [], orbit = [];
    let visible = !window.IntersectionObserver, stopped = false, frame = 0, last = 0, clock = 0;
    let pointerX = 330, pointerY = 150, pull = 0, target = 0, touched = 0;

    // Each guide is a continuous series of cubic segments in a 540 × 340 artboard.
    const face = [3,172,
      146,210,171,5,311,15, 365,19,388,52,394,84,
      397,94,388,97,400,109, 409,118,424,128,430,138,
      436,147,428,154,418,157, 411,159,412,166,416,171,
      424,178,415,182,414,184, 413,187,425,193,417,199,
      412,202,410,207,415,214, 432,240,394,243,367,241,
      339,239,331,244,319,265, 300,301,318,317,348,339];
    const neck = [175,144,177,223,227,233,206,270,190,299,111,290,83,343];
    const jaw = [247,165,251,196,273,213,303,223,328,232,348,238,376,241];
    const brow = [326,89,335,81,352,71,365,74,375,75,382,82,387,89];
    const eye = [326,110,345,110,354,122,384,114];
    const mouth = [383,185,399,184,402,180,414,184];
    const nose = [390,143,389,162,405,155,411,152,417,149,422,151,423,152];
    function path(g, arr) {
      g.moveTo(arr[0],arr[1]);
      for(let i=2;i<arr.length;i+=6) g.bezierCurveTo(...arr.slice(i,i+6));
    }
    function line(arr, color, width, opacity, blur = 0) {
      c.beginPath(); path(c,arr);
      c.lineCap = 'round'; c.lineWidth = width; c.strokeStyle = color;
      c.globalAlpha = opacity; c.shadowColor = color; c.shadowBlur = blur;
      c.stroke(); c.shadowBlur = 0;
    }
    function glimmer(g,x,y,r,color,opacity) {
      const grad = g.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,color);
      grad.addColorStop(1,color + '00');
      g.globalAlpha = opacity;
      g.fillStyle = grad;
      g.fillRect(x-r,y-r,r*2,r*2);
    }
    function dot(g,x,y,r,color,opacity) {
      if(opacity <= 0) return;
      g.globalAlpha = clamp(opacity); g.fillStyle = color;
      if(r < .6) g.fillRect(x-r,y-r,r*2,r*2);
      else {
        g.beginPath(); g.arc(x,y,r,0,TAU); g.fill();
      }
    }
    function fleck(x,y,r,color,opacity,animated) {
      if(opening && r > .43 && orbit.length<6200)orbit.push([x,y,r,color,opacity]);
      dot(c,x,y,r,color,opacity);
      if (animated && rand()<.13) twinkles.push([x,y,r,color,rand()*TAU,rand()*2.9+1.4]);
    }
    // Scatter by arc length so tightly-curved details retain their shape.
    function scatter(arr,density,width,size,alpha,offset=0,rose=false) {
      let x=arr[0], y=arr[1];
      for(let i=2;i<arr.length;i+=6) {
        const [u,v,l,m,z,w]=arr.slice(i,i+6), X=x, Y=y;
        for(let k=1;k<=32;k++) {
          const t=k/32,s=1-t;
          const nx=s**3*X+3*s*s*t*u+3*t*t*s*l+t**3*z;
          const ny=s**3*Y+3*s*s*t*v+3*t*t*s*m+t**3*w;
          const dx=nx-x,dy=ny-y,len=Math.hypot(dx,dy)||.0001;
          const n=Math.floor(len*density+rand());
          for(let e=0;e<n;e++) {
            const a=rand(),distance=bell()*width+offset;
            const px=x+a*dx+dy/len*distance,py=y+a*dy-dx/len*distance;
            const color=palette[rose?3+Math.floor(rand()*3):Math.floor(rand()*4)];
            const r=size*(.18+rand()**3*.9), lum=alpha*(.22+.78*rand());
            fleck(px,py,r,color,lum,r>.5);
          }
          x=nx;y=ny;
        }
      }
    }

    function portrait() {
      c.clearRect(0,0,W,H);
      // The centre is porous and dark. Fine pools of light suggest the cheek and temples.
      c.save();
      c.beginPath();path(c,face);c.lineTo(72,H);c.bezierCurveTo(127,284,264,314,187,176);c.closePath();c.clip();
      const zones=[
        [351,57,79,523,0], [355,146,62,1070,3], [403,144,25,320,0],
        [382,211,45,502,3],[311,250,67,698,3],[268,124,89,1520,0],
        [288,182,77,970,3],[235,279,87,720,3]
      ];
      for (const [x,y,r,n,col] of zones) {
        glimmer(c,x,y,r*1.35,palette[col],col===0?.092:.069);
        for(let j=0;j<n;j++){
          const px=x+bell()*r*.56,py=y+bell()*r*.52;
          dot(c,px,py,.19+.67*rand()**3,palette[col+Math.floor(rand()*3)],.11+rand()*.48);
        }
      }
      for(let j=0;j<3200;j++) {
        const x=150+rand()*284, y=rand()*340;
        dot(c,x,y,.25+rand()**4*.68,palette[Math.floor(rand()*6)],.2+rand()*.53);
      }
      c.restore();
      line(face,'#ffb26a',2,.50,11);
      line(face,'#fff0be',.67,.68);
      scatter(face,3.8,1.3,1.08,.97);
      scatter(face,6.1,4,1.03,.82,-4.1);
      scatter(face,6.2,8.5,.87,.64,-10);
      scatter(face,.72,7.5,.9,.68,5.4);
      scatter(neck,4.1,5,1.1,.60,0,true);
      for (let j=0;j<5;j++){
        const w=j*6;
        const arc=[1,176+w,119,38+w*2.7,140,261-w*2.4,245,145-w*.45,283,103,309,83,336,75];
        scatter(arc,1.65,4.7,.95,.73,0,j>1);
        line(arc,j>1?'#ffa77c':'#ffce94',.58,.42);
      }
      scatter(jaw,3.8,4,1,.60,0,true);
      scatter([343,242,306,255,262,303,284,339],2.7,4.3,.82,.47,0,true);
      scatter([224,203,247,286,186,306,166,329],2.5,4.8,1,.54);
      // Slender, curved rows of light follow facial planes.
      scatter([383,130,364,130,341,127,313,152],5.1,3.2,.92,.78,0,true);
      scatter([373,136,343,133,321,180,275,177],3.7,5.1,.81,.56);
      scatter([399,108,398,127,425,131,428,145],3.9,1.5,.96,.85);
      scatter(nose,4.9,1.25,.84,.83,-1.7);
      line([400,154,408,149,417,148,420,151],'#501328',1.8,.74);
      scatter([387,150,382,160,397,173,399,179],1.7,2.1,.89,.49,0,true);
      scatter([402,158,405,167,408,168,416,172],3.2,1.6,.89,.74);
      scatter([383,185,397,182,411,164,419,177],6,1.4,1.03,.96,0,true);
      scatter([387,187,396,190,413,202,418,195],5,2,.99,.87,0,true);
      scatter([397,188,403,188,410,192,417,192],4.7,1,.91,.84);
      line(mouth,'#461329',1.5,.94);
      line([383,185,396,185,402,181,415,185],'#fdb697',.52,.83);
      scatter(mouth,2.37,.64,.65,.68,-1.6);
      scatter([405,210,418,217,415,234,403,237],3.4,1.6,.93,.69);
      scatter(brow,6.2,2.2,.92,.83);
      scatter([345,83,358,77,374,83,382,91],3.3,2.4,.9,.58,0,true);
      scatter([335,106,354,109,361,98,379,111],3.6,1.7,.91,.72,0,true);
      scatter(eye,6.2,1.53,.93,.88,2.1);
      line(eye,'#45132a',1.86,.94);
      line(eye,'#ffdfb4',.56,.85);
      for(let j=0;j<14;j++){
        const x=351+j*2.35, y=115.8+1.8*Math.sin(j/4);
        line([x,y,x+2,y-.5,x+6,y-3,x+7,y-7+j*.17],'#ffd599',.64,.66);
      }
      for(let j=0;j<7;j++){
        const k=j*2.3;
        const path=[383-k*.29,55+k,325-k*1.6,-7+k,334,94+k,220,117+k];
        scatter(path,1.63,2.4,.90,.63,0,j%2===0);
        line(path,'#ffa77c',.4,.14);
      }
      for(let j=0;j<230;j++){
        const x=290+rand()*212, y=rand()*340;
        if(x>420||y<30||x<332)fleck(x,y,.23+rand()*.72,palette[~~(rand()*5)],.15+rand()*.6,true);
      }
    }

    const ribbons = [
      {y:125,end:341,a:55,to:42,f:6.3,p:.1,rose:false,count:14},
      {y:175,end:306,a:45,to:92,f:8.25,p:2.55,rose:true,count:11},
      {y:158,end:302,a:43,to:133,f:8.93,p:2.9,rose:false,count:13},
      {y:177,end:264,a:42,to:188,f:9.72,p:.5,rose:true,count:9},
      {y:182,end:235,a:23,to:226,f:9.35,p:2.3,rose:false,count:7}
    ];
    function waveY(b,x,n,t){
      const u=x/b.end,curve=u*u*(3-2*u);
      const shift=(.47+.30*Math.sin(t*.64+b.p))*(1-u);
      return b.y+(b.to-b.y)*curve + Math.sin(u*b.f + b.p + shift + n*.87)*b.a*
        Math.sin(Math.PI*u)**.82 + n*(9+11*Math.sin(u*4)) +
        6*Math.sin(t*.55 + u*5 + b.p)*u + pull*(pointerY-160)*.09*Math.exp(-((x-pointerX)**2)/5600);
    }
    function ribbonsFrame(t) {
      for(const b of ribbons){
        const color=ctx.createLinearGradient(0,0,b.end,0);
        color.addColorStop(0,'#ffbb9100');
        color.addColorStop(.33,b.rose?'#ff8fac':'#ffb05f');
        color.addColorStop(.66,b.rose?'#ffd1c2':'#fff3be');
        color.addColorStop(1,'#ffad7400');
        ctx.strokeStyle=color;
        for(let j=0;j<b.count;j++){
          const n=j/(b.count-1)*2-1;
          ctx.beginPath();
          for(let x=0;x<=b.end;x+=4)ctx.lineTo(x,waveY(b,x,n,t));
          ctx.lineWidth=j%5===0?1.13:.66;
          ctx.globalAlpha=j%5===0?.78:.51;
          ctx.stroke();
        }
      }
      for (const [b,start,n,v,dy,r,color,p] of drifters){
        const u=(start + 1-t*v%1)%1;
        const x=u*b.end,y=waveY(b,x,n,t)+dy+Math.sin(t*1.1+p)*2;
        let a=Math.sin(u*Math.PI)**.5*(.56+.42*Math.cos(t*1.5+p));
        if(pull > 0) {
          const dist=(pointerX-x)**2+(pointerY-y)**2;
          a+=pull*Math.exp(-dist/3900)*.62;
        }
        dot(ctx,x,y,r,color,a);
      }
    }

    // Sample at equal distances so the moving light keeps a natural speed as
    // it passes from the long crown arc to the short curves around the lips.
    function sampleGuide(guide) {
      const points=[[guide[0],guide[1],0]];
      let length=0;
      for(let i=2;i<guide.length;i+=6) {
        const [x,y,a,b,d,e,f,g]=guide.slice(i-2,i+6);
        for(let j=1;j<=64;j++){
          const t=j/64,h=1-t, u=h*h*h, v=3*h*h*t, w=3*h*t*t, z=t*t*t;
          const px=x*u+a*v+d*w+f*z,py=y*u+b*v+e*w+g*z;
          const last=points[points.length-1];
          length+=Math.hypot(px-last[0],py-last[1]);
          points.push([px,py,length]);
        }
      }
      let j=1;
      const n=Math.ceil(length);
      return Array.from({length:n+1},(_,i)=>{
        const dist=i*length/n;
        while(j<points.length-1 && points[j][2]<dist) j++;
        const [x,y,l]=points[j-1], [xx,yy,ll]=points[j];
        const f=(dist-l)/(ll-l||1);
        return [x+(xx-x)*f, y+(yy-y)*f];
      });
    }
    const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
    const tracks=opening?[
      [face,-.27,3.54,1.05,'#ffdf95'],
      [[3,184,134,15,134,251,242,141,288,93,333,64,380,88],.06,1.8,.66,'#ffb099'],
      [[13,156,111,301,230,18,320,74],.37,1.55,.59,'#ffc29a'],
      [jaw,1.42,1.46,.56,'#ff9997'],
      [eye,1.39,.86,.54,'#ffe8ac'],
      [brow,1.06,.9,.42,'#fff2bf'],
      [nose,1.94,.85,.39,'#ffd7bc'],
      [mouth,2.24,.7,.33,'#ff9b94'],
      [[139,304,193,288,270,274,309,246,325,234,342,239,372,241],1.55,1.5,.59,'#ffc599']
    ].map(([g,start,duration,power,hue])=>({points:sampleGuide(g),start,duration,power,hue})):[];
    function traceLight(track,t,primary) {
      const {points,start,duration,power,hue}=track;
      const u=(t-start)/duration;
      if(u<=0 || u>1.3)return;
      const index=(points.length-1)*(.57*ease(u)+.43*clamp(u));
      const size=power*ease(u*6)*(1-ease((u-.92)*2.67));
      const end=Math.min(points.length-1,Math.floor(index));
      const [x,y]=points[end];
      const tail=Math.min(110,Math.floor(points.length*.62));
      const a=Math.max(0,end-tail);
      const [x0,y0]=points[a];
      if(end>a+1){
        const trail=ctx.createLinearGradient(x0,y0,x,y);
        trail.addColorStop(0,hue+'00');
        trail.addColorStop(.62,hue+'8c');
        trail.addColorStop(1,'#fff9e0');
        ctx.lineCap='round';
        ctx.strokeStyle=trail;
        const count=primary?5:3;
        for(let k=0;k<count;k++){
          const n=k===0?0:((k%2?1:-1)*k);
          ctx.beginPath();
          for(let j=a;j<=end;j+=2){
            const [px,py]=points[j],s=(end-j)/tail;
            const r=n*(.47+Math.sin(s*3.1))*(.62+Math.sin(s*5+t*4+k*.21));
            ctx.lineTo(px+Math.sin(j*.041+t)*r,py+Math.cos(j*.035-t)*r);
          }
          ctx.lineWidth=k===0?1.34:.62;
          ctx.globalAlpha=clamp(size*(k===0?.97:.58));ctx.stroke();
        }
      }
      // Fine sparks fall behind the pencil rather than flashing the whole portrait.
      for(let i=0;i<(primary?56:17);i++){
        const q=(i*.618+t*1.52)%1, off=end-q*tail*.84;
        if(off<0)continue;
        const [px,py]=points[Math.floor(off)], d=1.5+q*17;
        dot(ctx,px+Math.sin(i*21.81)*d,py+Math.cos(i*13.4)*d+d*q*.27,
          .36+(i%6)*.17,i%3?hue:'#fffae5',size*(1-q));
      }
      glimmer(ctx,x,y,21*power,hue,clamp(.39*size));
      glimmer(ctx,x,y,7*power,'#fff1c8',clamp(.69*size));
      dot(ctx,x,y,1.88*power,'#fffde8',size);
    }
    function gather(t){
      if(t>=2.96)return;
      const stretch=canvas.width<900?5:3;
      for(let i=0;i<orbit.length;i+=stretch){
        const [x,y,r,color,lum]=orbit[i];
        const u=(i*.754877666)%1,v=(i*.569840296)%1;
        const q=clamp((t-.05-.84*u-.00125*x)/(1.11+.36*v));
        if(q>=1)continue;
        const spread=(1-q)*(1-q);
        const angle=(v+u*.44)*TAU+t*1.6;
        const sx=x-spread*(70+182*v)+Math.cos(angle)*spread*51;
        const sy=y+spread*(Math.sin(angle)*63+43*Math.cos(x*.015+t*2)+(u-.5)*99);
        const opacity=(.35+.63*lum)*(.34+.66*ease(q*3))*(1-ease((q-.7)/.30));
        dot(ctx,sx,sy,r*(1+.47*spread),color,opacity);
        if(i%71===0)glimmer(ctx,sx,sy,7,color,opacity*.49);
      }
    }
    function glidingLight(t){
      // A soft, angled sweep follows the outline, preserving the transparent plate.
      const u=clamp((t-2.82)/1.13);
      if(u<=0||u>=1)return;
      const x=75+u*472, strength=Math.sin(u*Math.PI)**.72;
      const shine=ctx.createLinearGradient(x-58,121,x+54,161);
      shine.addColorStop(0,'#ffbd7800');
      shine.addColorStop(.29,'#ffe2a55a');
      shine.addColorStop(.50,'#fff8dfda');
      shine.addColorStop(.71,'#ffd4aa60');
      shine.addColorStop(1,'#ffbb7200');
      ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=strength*.9;
      ctx.fillStyle=shine;ctx.fillRect(0,0,W,H);
      ctx.globalCompositeOperation='source-over';
      glimmer(ctx,x,147,105,'#ffd393',strength*.115);
      for(const [px,py,r] of twinkles){
        const delta=Math.abs(px+(py-141)*.357-x);
        if(delta>31)continue;
        const energy=(1-delta/31)**2*strength;
        dot(ctx,px,py,r*1.78,'#fff7cd',energy);
        if(r>.88)glimmer(ctx,px,py,10,'#ffd899',energy*.52);
      }
    }
    function draw(t) {
      ctx.clearRect(0,0,W,H);
      const intro=opening&&!motion?.matches;
      const lock=intro ? .29+.71*ease((t-.16)/1.95) : 1;
      ctx.globalAlpha=lock;
      ctx.drawImage(core,0,0,W,H);
      ribbonsFrame(intro?t*1.85:t);
      if(intro){
        gather(t);
        for(let i=0;i<tracks.length;i++)traceLight(tracks[i],t,i===0);
        glidingLight(t);
      }
      if(pull>.005)glimmer(ctx,pointerX,pointerY,78,'#ffc980',.23*pull);
      for(const [x,y,r,color,p,k] of twinkles){
        const proximity=pull*Math.exp(-((pointerX-x)**2+(pointerY-y)**2)/3600);
        const lum=(.5+.5*Math.sin(t*k+p))**3*(.24+.76*lock);
        const size=r*(1+lum*.6+proximity*1.3);
        dot(ctx,x,y,size,color,lum+proximity);
        if(lum>.59 && r>.75){
          glimmer(ctx,x,y,6+size*2,color,lum*.32);
          if(p<1.6){
            const s=size*3.4;
            ctx.globalAlpha=lum*.82;ctx.fillStyle='#ffecbd';
            ctx.beginPath();ctx.moveTo(x,y-s);ctx.lineTo(x+.58,y-.52);
            ctx.lineTo(x+s*.78,y);ctx.lineTo(x+.58,y+.52);ctx.lineTo(x,y+s);
            ctx.lineTo(x-.58,y+.52);ctx.lineTo(x-s*.78,y);ctx.lineTo(x-.58,y-.52);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=fadeX;ctx.fillRect(0,0,W,H);
      ctx.fillStyle=fadeY;ctx.fillRect(0,0,W,H);
      ctx.globalCompositeOperation='source-over';
    }
    let fadeX,fadeY,begin=0;
    function resize(){
      const box=canvas.getBoundingClientRect();
      if(stopped||!visible||document.hidden||box.width<1||box.height<1)return;
      const dpr=Math.min(window.devicePixelRatio || 1,2.5);
      const w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
      if(fadeX && canvas.width===w && canvas.height===h)return;
      canvas.width=core.width=w;canvas.height=core.height=h;
      ctx.setTransform(w/W,0,0,h/H,0,0);c.setTransform(w/W,0,0,h/H,0,0);
      seed=784781;twinkles.length=0;drifters.length=0;orbit.length=0;
      portrait();
      for (const b of ribbons){
        for(let j=0;j<220;j++)drifters.push([b,rand(),bell()*.66,.011+rand()*.03,bell()*(j%3===0?18:4),.26+rand()**3*.95,palette[~~(rand()*3)+(b.rose?3:0)],rand()*TAU]);
      }
      fadeX=ctx.createLinearGradient(0,0,W,0);
      fadeY=ctx.createLinearGradient(0,0,0,H);
      for(const [offset,a] of [[0,0],[.15,1],[.81,1],[.986,0]])fadeX.addColorStop(offset,'rgba(0,0,0,'+a+')');
      for(const [offset,a] of [[0,0],[.055,1],[.81,1],[.993,0]])fadeY.addColorStop(offset,'rgba(0,0,0,'+a+')');
      draw(clock);
    }
    function tick(now){
      if(stopped||!visible||document.hidden||motion?.matches)return;
      frame=requestAnimationFrame(tick);
      if(!fadeX||now-last<(opening?22:38))return;
      if(touched&&now-touched>850){target=0;touched=0;}
      pull+=(target-pull)*.15;
      if(!begin)begin=now;
      if(opening)clock=(now-begin)/1000;else clock+=Math.min(.065,(now-last)/1000);
      last=now;draw(clock);
    }
    function schedule(){
      cancelAnimationFrame(frame);
      if(stopped||!visible||document.hidden)return;
      resize();
      if(!motion?.matches)frame=requestAnimationFrame(tick);
      else if(fadeX){pull=0;draw(clock);}
    }
    function point(e){
      if(motion?.matches)return;
      const box=canvas.getBoundingClientRect();
      pointerX=(e.clientX-box.left)*W/box.width;
      pointerY=(e.clientY-box.top)*H/box.height;
      target=1; touched=e.pointerType==='touch'?performance.now():0;
    }
    function leave(e){if(e.pointerType!=='touch'||e.type==='pointercancel')target=0;}
    const sizeObserver=window.ResizeObserver?new ResizeObserver(resize):null;
    const viewportObserver=window.IntersectionObserver?new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      schedule();
    }):null;
    viewportObserver?.observe(canvas);sizeObserver?.observe(canvas);
    canvas.addEventListener('pointermove',point,{passive:true});
    canvas.addEventListener('pointerdown',point,{passive:true});
    canvas.addEventListener('pointerleave',leave,{passive:true});
    canvas.addEventListener('pointercancel',leave,{passive:true});
    window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',schedule);
    motion?.addEventListener?.('change',schedule);
    schedule();
    return function dispose(){
      stopped=true;cancelAnimationFrame(frame);
      viewportObserver?.disconnect();sizeObserver?.disconnect();
      canvas.removeEventListener('pointermove',point);
      canvas.removeEventListener('pointerdown',point);
      canvas.removeEventListener('pointerleave',leave);
      canvas.removeEventListener('pointercancel',leave);
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',schedule);
      motion?.removeEventListener?.('change',schedule);
      core.width=core.height=0;
    };
  };
})();
