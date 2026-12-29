// The last frame of the game is also the first frame of the live portfolio.
// Punch an animated aperture out of the water instead of hiding it with a fade.
(() => {
  'use strict';
  const {min,max,sin,cos,hypot,PI,exp}=Math,tau=PI*2;
  const unit=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
  function smooth(t){t=unit(t);return t*t*(3-2*t);}
  const rand=i=>{const n=sin(17.129*i+.33)*4753.37;return n-Math.floor(n);};
  const tone=['#8af5ff','#09cdff','#0277d2','#00aeef','#0feaff'];
  window.createCyanVictory=function({c,fx,screen,cue,source,drawScene,rotate,shatter,reduced}){
    const html=document.documentElement;
    const plate=screen.querySelector('.cyan-abyss');
    const glyphs=[];
    source.forEach((s,i)=>[...s].forEach((ch,j)=>{
      if(ch!==' ')glyphs.push({i,j,ch,n:rand(i*32+j),angle:rand(531+i*32+j)*tau});
    }));
    const cells=Array.from({length:27},(_,i)=>({
      v:[i%3-1,Math.floor(i/3)%3-1,Math.floor(i/9)-1],
      id:i,p:rand(i+16),a:rand(i*6)*tau
    }));
    const spray=Array.from({length:210},(_,i)=>({
      a:i*2.39996,p:rand(i+17),f:rand(i+442),scale:rand(i+74)**4
    }));
    let w,h,m,x,y,popped,angle,size;
    function resize(width,height){
      w=width;h=height;m=min(w,h);x=w*.5;y=h*.5;
    }
    function reset(){
      popped=false;html.classList.remove('cyan-breach');
    }
    function gather(t,{left,top,step,rowH,font}){
      c.save();c.textBaseline='middle';c.direction='ltr';
      c.font='600 '+font+'px Consolas, monospace';
      for(const {i,j,ch,n,angle:a} of glyphs){
        const p=smooth((t-.026*i-.16*n)/.96);
        if(p>=1)continue;
        const startX=left+(j+.29)*step-x,startY=top+rowH*i-y;
        const d=hypot(startX,startY)*(1-p)+m*.105*sin(p*PI);
        const turn=Math.atan2(startY,startX)+p*(3.52+.71*n);
        const cx=x+d*cos(turn),cy=y+d*sin(turn);
        c.globalAlpha=1-p*p;
        c.fillStyle=p<.13?'#6affb0':n>.53?'#defffe':'#41e8ff';
        c.save();c.translate(cx,cy);c.rotate(p*(a-PI));c.scale(1-p*.71,1-p*.71);
        c.fillText(ch,-step*.29,0);c.restore();
      }
      c.restore();
    }
    function assemble(t){
      const lock=smooth((t-.86)/.73),surge=smooth((t-1.62)/.79);
      const pulse=smooth((t-2.28)/.25),snap=smooth((t-2.53)/.12);
      const grow=smooth((t-.29)/1.12);
      const scale=1+.1*surge-.31*pulse+.37*snap;
      const r=m*.34*scale*grow;
      angle=[.32+.16*sin(t*3),-.49-2.69*(1-lock)+surge*1.52,-.12+.16*cos(t*4)];
      size=.234*m*scale;
      const pieces=[];
      if(t<1.6){
        for(const cell of cells){
          const p=smooth((t-.17-cell.p*.56)/.86);
          if(p<=0)continue;
          const orbit=cell.a+t*3.1;
          const d=m*(1-p)*(.135+.245*cell.p);
          const pos=rotate(cell.v.map(v=>v*size/3*(1+.73*(1-lock))),angle);
          pos[0]+=cos(orbit)*d;pos[1]+=sin(orbit)*d;
          pos[2]+=sin(orbit*2)*d*.36;
          pieces.push({pos,s:size/3*p,a:angle.map((v,k)=>v+(1-p)*sin(orbit+k)*3),
            color:tone[cell.id%tone.length]});
        }
      }else pieces.push({pos:[0,0,0],s:size,a:angle,color:'#00baff'});
      if(r>.5){
        fx.glow(x,y,r*1.82,'#00bcff',.26+.2*surge);
        shatter.orb(x,y,r,t);
      }
      drawScene(pieces,x,y,c,t<1.6?null:(face,mid)=>fx.glass(face,mid,t*1.6,smooth((t-1.60)/.19),size));
      if(lock>.35){
        // All nine lights return on the inside of the pearl. Keep them on
        // its perimeter, clear of the moving glass and the gold spark.
        const reveal=smooth((t-1.24)/.54)*(1-snap);
        for(let i=0;i<9;i++){
          const a=t*.49+tau*i/9;
          const px=x+r*.79*cos(a),py=y+r*.79*sin(a);
          const side=r*.034;
          fx.glow(px,py,r*.122,'#4dffcf',.44*reveal);
          c.save();c.translate(px,py);c.rotate(PI*.25);
          c.globalAlpha=reveal*.86;c.fillStyle='#91ffe7';
          c.fillRect(-side*.5,-side*.5,side,side);
          c.lineWidth=max(1,m*.0014);c.strokeStyle='#e2ffff';c.strokeRect(-side*.5,-side*.5,side,side);
          c.restore();
        }
        c.save();c.globalCompositeOperation='lighter';
        for(let i=0;i<3;i++){
          const a=t*3.8+i*2.09;
          c.save();c.translate(x,y);c.rotate(.52*sin(t*3+i*1.2));
          c.beginPath();c.ellipse(0,0,r*(1.12+.08*i),r*.39,0,a,a+3.1);
          c.lineWidth=.9+surge*1.35;c.globalAlpha=lock*.63;
          c.strokeStyle=['#86f9ff','#ffe986','#89a6ff'][i];c.stroke();
          c.restore();
        }
        c.restore();
        fx.glow(x,y,m*.49,'#75fdff',.23*surge+.62*snap);
        const a=t*7,b=r*1.13;
        fx.glow(x+cos(a)*b,y+sin(a)*b*.39,r*.27,'#ffb800',.88);
      }
    }
    function waterBack(){
      // Reconstruct the CSS cover crop on the canvas so the hole is transparent
      // all the way through to the real, still inert, page.
      c.save();c.globalCompositeOperation='destination-over';
      if(plate.naturalWidth){
        const scale=max(w/plate.naturalWidth,h/plate.naturalHeight);
        const cw=plate.naturalWidth*scale,ch=plate.naturalHeight*scale;
        c.drawImage(plate,(w-cw)*.35,0,cw,ch);
      }else{c.fillStyle='#001525';c.fillRect(0,0,w,h);}
      c.restore();
      if(!html.classList.contains('cyan-breach'))html.classList.add('cyan-breach');
    }
    function burst(t){
      const p=unit(t/1.44),fade=1-smooth((t-.79)/.84);
      const ray=hypot(w,h)*.61;
      const radius=m*.207+ray*(1-(1-p)**1.56);
      if(reduced){
        c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.globalAlpha=smooth(t/.65);
        c.fillRect(0,0,w,h);c.restore();return;
      }
      const radii=a=>radius*(1+(.043*sin(9*a+t*7)+.018*cos(22*a-t*10)+.013*sin(a*51+4*t)
          +.005*sin(a*87-t*16))*(1-p));
      const ring=new Path2D();
      for(let i=0;i<=420;i++){
        const a=tau*i/420,r=radii(a);
        ring.lineTo(x+r*cos(a),y+r*sin(a));
      }
      ring.closePath();
      // The gameplay veil is translucent. The stencil itself must be opaque.
      c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.globalAlpha=1;c.fill(ring);c.restore();
      c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=fade;
      const band=c.createConicGradient?.(t*.8,x,y)||c.createLinearGradient(0,0,w,h);
      ['#b2f6ff','#2179ca','#00eaff','#f8efff','#2665ed','#01eef7','#b2f6ff']
        .forEach((col,i)=>band.addColorStop(i/6,col));
      c.strokeStyle=band;
      for(const width of [.049,.032,.021,.011]){
        c.lineWidth=m*width;c.globalAlpha=fade*(width>.012?.145:.94);c.stroke(ring);
      }
      // Curling fingers of foam break off the moving edge.
      for(let j=0;j<175&&radius<ray*.96;j++){
        const s=spray[j],a=s.a+t*.032,rr=radii(a);
        const dx=x+rr*cos(a),dy=y+rr*sin(a);
        const width=m*(.002+.016*s.scale);
        const length=width*(1+s.p*5);
        c.save();c.translate(dx,dy);c.rotate(a);
        c.globalAlpha=fade*(.22+.78*s.f);
        c.beginPath();c.moveTo(-width*.8,0);
        c.quadraticCurveTo(-width,length*.41,width*.42,length);
        c.quadraticCurveTo(width*1.9,length*.32,-width*.8,0);
        c.fillStyle=j%4?'#aaf4ff':'#168eff';c.fill();
        c.lineWidth=max(.5,m*.001);c.strokeStyle='#e7ffff';c.stroke();
        c.restore();
        fx.bubble(dx,dy,width*(.5+s.p),fade*(.44+.56*s.f));
        if(j%13===0)fx.glow(dx,dy,width*6,'#80eaff',fade*.6);
      }
      c.restore();
      const push=1-exp(-t*5);
      if(t<.94&&angle)shatter.cube(x,y,size,t*2.4,1,angle);
      c.save();
      for(const s of spray){
        const a=s.a+.085*cos(s.f*7+t*2.2)*push;
        const speed=s.p<.6?radius*(.89+.31*s.f):m*.32+ray*(.14+.92*s.f)*push;
        const dx=x+cos(a)*speed,dy=y+sin(a)*speed-t*t*m*.096;
        const r=m*(.002+.042*s.scale)*(.5+push);
        if(s.p<.34&&t<.84){
          c.strokeStyle=s.p<.2?'#bbfbff':'#55bfff';
          c.globalAlpha=.72*(1-smooth(t/.79));
          c.lineWidth=max(1,r*.14);
          c.beginPath();c.moveTo(dx,dy);
          c.quadraticCurveTo(dx+sin(a)*r*3,dy-cos(a)*r*3,
            dx-r*7*cos(a),dy-r*7*sin(a));c.stroke();
        }
        fx.bubble(dx,dy,r,fade*(.37+.62*s.f),0,1+.15*sin(t*19+a));
      }
      c.restore();
      fx.glow(x,y,m*(.83+t),'#66e8ff',.81*exp(-7*t));
    }
    function draw(t,layout){
      // Paint the inert page below the water early, before the peak of the burst.
      if(t>.42)waterBack();
      if(t<2.65){
        if(!reduced&&t<1.68)gather(t,layout);
        assemble(reduced?1.86:t);
      }else{
        if(!popped){popped=true;cue('final');}
        burst(t-2.65);
      }
      return t>=4.31;
    }
    return {draw,resize,reset};
  };
})();
