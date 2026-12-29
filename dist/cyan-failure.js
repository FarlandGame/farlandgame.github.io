// The bubble projector and the failure sequence share the same glass optics.
(() => {
  'use strict';
  const {min,max,sin,cos,PI,abs}=Math,tau=2*PI;
  const unit=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(t){t=unit(t);return t*t*(3-2*t);}
  function paint(g,stops){
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  const lines=[
    'ERROR   //   DIVE ABORTED', 'TypeError: sea is undefined', 'ERR 0x09   integrity lost',
    'FATAL   >   checksum mismatch', 'at openGate (reef.js:18)', 'signal lost  ░░░░░░  0%',
    'SyntaxError: unexpected EOF','ERROR   //   BUFFER CORRUPT', 'Uncaught: missing light',
    'ERR   /   RECOVERY FAILED','> restart rejected','ERR: depth out of range'
  ];
  const lost={fa:'باختید',en:'YOU LOST',ja:'ゲームオーバー',zh:'挑战失败',ko:'게임 오버',ru:'ВЫ ПРОИГРАЛИ',es:'PERDISTE'};
  window.createCyanFailure=function({c,screen,fx,cue,reduced,reveal,setStage}){
    let w,h,m,frame,shards,phase,staticErrors;
    const label=lost[screen.lang]||lost.en;
    const notice=screen.querySelector('.cyan-message');
    const rand=i=>{const f=sin(i*14.19+7.61)*3573.18;return f-Math.floor(f);};

    // A pearlescent orb with a foreshortened stack of glass rings.
    function projector(x,y,size,turn,charge,t,alarm=false){
      c.save();c.translate(x,y);c.scale(size,size);
      const side=cos(turn*PI*.5),front=sin(turn*PI*.5);
      const ax=-.12*side,rx=.22+.038*charge;
      const light=alarm?'#ff5157':'#47faff';
      const edge=alarm?'#ff9295':'#b0ffff';
      const shadow=alarm?'#390a21':'#061b42';
      const metal=paint(c.createLinearGradient(0,-.3,0,.3),
        [edge,light,shadow,'#0e2033',light,edge,shadow]);
      function oval(xx,yy,a,b,fill,stroke,line=.01){
        c.beginPath();c.ellipse(xx,yy,a,b,0,0,tau);
        if(fill){c.fillStyle=fill;c.fill();}
        if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke();}
      }
      const core=paint(c.createRadialGradient(ax-.11,-.13,.01,ax,0,.335),
        ['#fff',edge,light,shadow,'#050e22',light]);
      oval(ax,0,.325,.325,core,edge,.015);
      c.save();c.translate(ax,0);c.rotate(-.64+.1*sin(t*4));
      oval(0,0,.382,.193,null,metal,.03);
      oval(.32,-.1,.035,.035,'#ffffff');c.restore();
      const depth=.38*side;
      const aperture=.18+.82*front;
      c.beginPath();c.moveTo(ax,-.15);c.lineTo(depth,-rx);c.lineTo(depth,rx);c.lineTo(ax,.15);
      c.fillStyle=metal;c.fill();
      for(let j=0;j<=4;j++){
        const d=j/4,r=mix(.17,rx,d);
        oval(mix(ax,depth,d),0,r*aperture,r,shadow,metal,.039);
      }
      c.save();c.translate(depth,0);c.scale(aperture,1);
      const halo=paint(c.createRadialGradient(0,0,0,0,0,rx),['#000718',shadow,'#02091d',light,edge]);
      oval(0,0,rx,rx,halo,edge,.014);
      c.rotate(t*1.1);c.lineWidth=.014;c.strokeStyle='#fff4d8';
      for(let j=0;j<10;j++){
        const a=tau*j/10;
        c.beginPath();c.arc(0,0,rx*.83,a,a+.26);c.stroke();
      }
      const p=.037+.15*charge;
      oval(0,0,p,p,paint(c.createRadialGradient(0,0,0,0,0,p),['white',edge,light,shadow]),edge,.005);
      c.restore();c.restore();
      fx.glow(x+size*depth,y,size*(.21+charge*.52),light,.32+.65*charge);
    }

    function errors(t){
      // After the cascade the error text becomes an afterimage.
      if(staticErrors){
        c.save();c.drawImage(staticErrors,0,reduced?0:-1+1.6*sin(t*4),w,reduced?h:h+3);
        if(!reduced){
          const y=h*((t*.58)%1),height=max(2,h*.021);
          c.globalAlpha=.41;c.drawImage(staticErrors,0,y*staticErrors.height/h,
            staticErrors.width,height*staticErrors.height/h,w*.015,y,w,height);
        }
        c.restore();return;
      }
      const drain=smooth(t/1.5),dim=smooth((t-1.6)/.7);
      const bg=paint(c.createRadialGradient(w*.5,h*.47,0,w*.5,h*.47,Math.hypot(w,h)*.54),
        ['#74001e','#480012','#25010d','#0c0008','#040007']);
      c.save();c.globalAlpha=.96*drain;c.fillStyle=bg;c.fillRect(0,0,w,h);
      c.direction='ltr';c.textAlign='left';c.textBaseline='middle';
      // Cascading diagnostics behind the rupture. Only a narrow strip glitches at a time.
      for(let k=0;k<3;k++){
        const size=max(10,m*[.017,.026,.043][k]),pitch=size*1.22;
        const cols=Math.ceil(w/(size*16)),n=Math.ceil(h/pitch)+1;
        c.font='700 '+size+'px Consolas, monospace';
        for(let col=0;col<cols;col++){
          for(let row=0;row<n;row++){
            const id=col*431+row+173*k;
            const elapsed=t-(.04+.48*k+.49*row/n+rand(col+31*k)*.4);
            if(elapsed<0)continue;
            const glitch=reduced?0:Math.pow(max(0,sin(6*t+id)),19);
            const x=size*(-1+col*16+1.9*rand(id)+glitch*1.6);
            const y=pitch*(row+.4+.23*sin(id))-(reduced?0:(t*(1+k*.5)%1)*pitch);
            c.globalAlpha=smooth(elapsed/.09)*(.25+.7*rand(id*2))*(1-.64*dim);
            if(elapsed<.13||glitch>.92){
              c.fillStyle='#fe1540';c.fillRect(x,y-size*.5,14*size,size*1.1);c.fillStyle='#180210';
            }else c.fillStyle=['#a20221','#ff1e3e','#ff8790'][k];
            const line=lines[Math.floor(rand(id+270)*lines.length)];
            c.fillText(line.slice(0,Math.ceil(elapsed*98)),x,y);
          }
        }
      }
      c.fillStyle='#10000a';c.globalAlpha=.22*drain;
      for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);
      c.restore();
      if(t>=2.26){
        staticErrors=document.createElement('canvas');
        staticErrors.width=c.canvas.width;staticErrors.height=c.canvas.height;
        staticErrors.getContext('2d').drawImage(c.canvas,0,0);
      }
    }

    function headline(t){
      const a=smooth((t-1.83)/.25);
      if(!a)return;
      const fs=min(w*(screen.lang==='fa'?.30:.135),h*.179);
      const slide=reduced?0:smooth((t-2.42)/.88);
      const y=h*mix(.48,.233,slide);
      c.save();c.translate(w*.5,y);
      if(!reduced)c.scale(1.16-.16*a,1.16-.16*a);
      const shine=paint(c.createRadialGradient(0,0,0,0,0,fs*2.7),['#0b0004','#16000aec','#21001000']);
      c.globalAlpha=a;c.fillStyle=shine;c.fillRect(-w,-h,2*w,2*h);
      c.font='900 '+fs+'px Vazirmatn,system-ui,sans-serif';
      c.direction=screen.dir;c.textBaseline='middle';c.textAlign='center';
      c.shadowColor='#ff1229';c.shadowBlur=fs*.38;c.fillStyle='#ed002a';
      c.fillText(label,fs*.025,fs*.032,w*.84);
      c.shadowBlur=fs*.089;c.fillStyle='#fff1dc';c.fillText(label,0,0,w*.84);
      c.shadowBlur=0;
      if(!reduced){
        for(let j=0;j<4;j++){
          c.save();
          const dy=sin(j*3.86+t*1.6)*fs*.49;
          c.beginPath();c.rect(-w*.5,dy,w,fs*(.028+.03*j));c.clip();
          c.fillStyle=j%2?'#f32845':'#fff';c.fillText(label,fs*.039*sin(j+t*6),0,w*.84);
          c.restore();
        }
      }
      c.restore();
    }

    // Adjacent panes share fracture vertices, including all four screen corners.
    function fracture(){
      const count=24, rings=[0,.052,.154,.36,.67,1];
      const grid=rings.map((radius,j)=>Array.from({length:count},(_,i)=>{
        const id=j*count+i;
        const a=tau*(i+(j===5&&i%6===3?0:(rand(id)-.5)*.49))/count;
        const r=radius*(j===5?1:.76+.42*rand(id+58))*.5/max(abs(cos(a)),abs(sin(a)));
        return [w*(.5+cos(a)*r),h*(.5+sin(a)*r)];
      }));
      shards=[];
      function chip(points,j){
        const id=shards.length,x=points.reduce((s,p)=>s+p[0],0)/points.length;
        const y=points.reduce((s,p)=>s+p[1],0)/points.length;
        const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
        const l=max(0,min(...xs)-2),u=max(0,min(...ys)-2);
        const box=[l,u,min(w,max(...xs)+2)-l,min(h,max(...ys)+2)-u];
        const poly=new Path2D();
        points.forEach(([px,py])=>poly.lineTo(px,py));poly.closePath();
        shards.push({poly,x,y,j,box,
          dx:(x-w*.5)*.65+(rand(id+3)-.5)*m*.64,dy:m*(rand(id+7)*.53-.48),
          spin:rand(id+67)*7-3.5,delay:(j-1)*.056+rand(id+22)*.16});
      }
      for(let j=1;j<rings.length;j++){
        for(let i=0;i<count;i++){
          const n=(i+1)%count;
          const a=grid[j-1][i],b=grid[j][i],d=grid[j-1][n],e=grid[j][n];
          if(j===1)chip([a,b,e],j);
          else if(rand(i*6+j)>.56){chip([a,b,e],j);chip([a,e,d],j);}
          else chip([a,b,e,d],j);
        }
      }
    }
    // Thin secondary cracks race from the point of impact to the outer panes.
    function stress(t){
      const progress=smooth(t/.19);
      c.save();c.translate(w/2,h/2);
      c.globalAlpha=1-smooth((t-.155)/.195);
      for(let j=0;j<29;j++){
        const a=tau*(j+rand(23*j)*.68)/29,reach=m*(.25+.64*rand(6+j));
        c.save();c.rotate(a);c.beginPath();c.moveTo(0,0);
        const n=Math.floor(14*progress);
        for(let i=1;i<=n;i++){
          const x=reach*i/14,y=(rand(i+j*14)-.5)*m*.052;
          c.lineTo(x,y);
          if(i%4===0){
            c.lineTo(x+.033*m,y-.034*m);c.lineTo(x+.05*m,y-.04*m);c.moveTo(x,y);
          }
        }
        c.strokeStyle='#140011';c.lineWidth=2.1;c.stroke();
        c.translate(0,1.25);c.strokeStyle=j%3?'#ffdfe8':'#84efff';c.lineWidth=.9;c.stroke();
        c.restore();
      }
      const ring=m*(.021+.54*progress);
      c.beginPath();c.arc(0,0,ring,0,tau);
      c.lineWidth=1+.016*m*(1-progress);c.strokeStyle='#ffe2dfaa';c.stroke();
      c.restore();
    }
    function fall(t){
      reveal();
      const sx=frame.width/w,sy=frame.height/h;
      if(reduced){
        c.save();c.globalAlpha=1-smooth(t/.65);c.drawImage(frame,0,0,w,h);c.restore();
        return;
      }
      c.save();
      const jolt=Math.exp(-9*t);
      c.translate(w*.5+m*.019*jolt*sin(93*t),h*.5+m*.016*jolt*cos(116*t));
      c.scale(1+.071*jolt,1+.071*jolt);c.translate(-w*.5,-h*.5);
      for(const s of shards){
        const d=max(0,t-s.delay-.135),fly=1-Math.exp(-4*d);
        const x=s.x+s.dx*fly,y=s.y+s.dy*fly+h*1.52*d*d;
        if(y>h+s.box[3]*1.3)continue;
        c.save();c.translate(x,y);c.rotate(s.spin*d*.78);
        c.scale(cos(d*(1.9+abs(s.spin)))*(1-.2*fly),1-.19*fly);
        c.translate(-s.x,-s.y);
        const [l,u,a,b]=s.box;
        c.save();c.clip(s.poly);
        c.drawImage(frame,l*sx,u*sy,a*sx,b*sy,l,u,a,b);
        if(d>0){
          c.fillStyle='#ffecfe';c.globalAlpha=.42*Math.pow(max(0,sin(d*9+s.spin)),9)*fly;
          c.fillRect(l,u,a,b);
        }
        c.restore();
        if(t>s.j*.022){
          c.lineWidth=1.6;c.strokeStyle='#220016';c.stroke(s.poly);
          c.translate(0,1.3);c.lineWidth=.89;c.strokeStyle='#cafaff';c.stroke(s.poly);
        }
        c.restore();
      }
      if(t<.35)stress(t);
      c.restore();
      if(t<.92){
        c.save();
        for(let i=0;i<130;i++){
          const a=i*2.39996,r=(.17+rand(i)*.78)*m*(1-Math.exp(-4*t));
          const size=m*(.002+.014*rand(i+314))*(1-t);
          c.save();c.translate(w*.5+r*cos(a),h*.5+r*sin(a)+t*t*h*.86);
          c.rotate(a+7*t);c.fillStyle=i%4?'#ffe9fa':'#ff2b56';
          c.beginPath();c.moveTo(-size,0);c.lineTo(size,0);c.lineTo(.4*size,size*1.8);c.fill();c.restore();
        }
        c.restore();
        fx.glow(w/2,h/2,m*.68,'#ffe7ee',.83*Math.exp(-t*11));
      }
    }

    // Rings are reflected in the glass. They contract towards the core as the
    // last bubbles are pulled inward, then expand with the pressure wave.
    function chargeField(x,y,r,turn,t,charge,launch){
      const warmth=smooth((t-2.36)/.72)*(1-launch);
      c.save();c.translate(x,y);c.scale(.34+.66*turn,1);
      c.globalCompositeOperation='lighter';c.lineCap='round';
      for(let band=0;band<3;band++){
        const radius=r*(.45+band*.072-.13*charge+.63*launch);
        c.strokeStyle=band===1?'#ff8b72':'#ff163b';
        c.lineWidth=r*(band===1?.006:.003);c.globalAlpha=.72*warmth;
        const rot=(band===1?-1:1)*(.82*t+1.4*charge);
        for(let j=0;j<6;j++){
          c.beginPath();c.arc(0,0,radius,rot+j*tau/6,rot+(j+.64)*tau/6);c.stroke();
          if(band!==1)continue;
          for(let k=0;k<8;k++){
            const a=rot+(j+k/10)*tau/6,start=radius*(k%4?.962:.9);
            c.beginPath();c.moveTo(start*cos(a),start*sin(a));c.lineTo(radius*cos(a),radius*sin(a));c.stroke();
          }
        }
      }
      if(!reduced){
        for(let i=0;i<75;i++){
          const p=(t*1.35+rand(i+41))%1,a=tau*rand(i*3)+charge+p*.52;
          const d=r*(.32+(1-p)**2*(.22+.81*rand(i+101)));
          const length=(1-p)*r*.14;
          c.lineWidth=max(.7,r*rand(i)*.0053);
          c.globalAlpha=warmth*(.28+charge*.65)*sin(PI*p);
          c.strokeStyle=i%4?'#ff5268':'#ffdde9';
          c.beginPath();c.moveTo(d*cos(a),d*sin(a));c.lineTo((d+length)*cos(a-.045),(d+length)*sin(a-.045));c.stroke();
        }
      }
      c.restore();
    }
    function scene(t){
      // Keep the text, outcome and cue timings without sweeping the cannon
      // or cascading the diagnostics when reduced motion is requested.
      if(reduced){
        if(!staticErrors)errors(2.27);
        else errors(t);
        headline(t);
        return;
      }
      errors(t);headline(t);
      const intro=smooth((t-2.37)/1.07);
      if(!intro)return;
      const turn=smooth((t-2.85)/1.06);
      const charge=smooth((t-3.42)/.71);
      const launch=unit((t-4.01)/.42);
      const x=w*mix(.81,.5,intro),y=h*(mix(1.25,.647,intro)+sin(intro*PI)*.035-.147*charge);
      const size=m*(.18+.34*intro-.05*sin(launch*PI));
      const d=1-charge;
      c.save();
      for(let j=0;j<56;j++){
        const a=j*2.4+t*2,r=size*(.24+.47*rand(j))*d;
        fx.bubble(x+r*cos(a),y+r*sin(a),size*(.006+.026*rand(j+67)),.6*intro*(1-launch));
      }
      c.restore();
      chargeField(x,y,size,turn,t,charge,launch);
      projector(x,y,size,turn,charge*(1-launch),t,true);
      if(charge>0){
        const intensity=charge*(1-launch);
        c.save();c.translate(x,y);
        const width=m*(.14+.24*charge);
        const flare=paint(c.createLinearGradient(-width,0,width,0),['#ff100000','#ff32568a','#fff6da','#ff32568a','#ff100000']);
        c.globalAlpha=intensity;c.globalCompositeOperation='lighter';c.fillStyle=flare;
        c.fillRect(-width,-1.2,width*2,2.4);c.restore();
      }
      if(launch>0){
        const r=size*(.125+.94*launch**2.5);
        c.save();fx.bubble(x,y,r,1);
        c.translate(x,y);c.globalCompositeOperation='lighter';
        for(let j=0;j<48;j++){
          const a=tau*j/48+.055*launch;
          const reach=r*(1.12+.55*rand(j));
          c.globalAlpha=.75*sin(launch*PI);
          c.strokeStyle=j%3?'#ff3866':'#fff3d4';c.lineWidth=.9+.004*r;
          c.beginPath();c.moveTo(.85*r*cos(a),.85*r*sin(a));
          c.lineTo(reach*cos(a),reach*sin(a));c.stroke();
        }
        c.restore();
        fx.glow(x,y,r*1.14,'#ff4962',.25+.41*launch);
      }
    }
    function draw(t){
      if(t<1.88){scene(t);return false;}
      if(phase==='panic'){
        phase='lost';setStage(phase);cue('lost');
        notice.hidden=false;notice.classList.add('cyan-announce');notice.textContent=label;
      }
      if(t<4.43){scene(t);return false;}
      if(phase!=='fracture'){
        phase='fracture';setStage(phase);cue('crack');
      }
      if(!frame){
        scene(4.41);
        frame=document.createElement('canvas');
        frame.width=c.canvas.width;frame.height=c.canvas.height;
        frame.getContext('2d').drawImage(c.canvas,0,0);
        if(!reduced)fracture();
      }
      fall(t-4.43);
      return t>(reduced?5.15:5.92);
    }
    return {
      draw,projector,
      reset(){phase='panic';frame=shards=staticErrors=null;notice.classList.remove('cyan-announce');},
      resize(width,height){w=width;h=height;m=min(w,h);staticErrors=null;if(frame&&!reduced)fracture();}
    };
  };
})();
