/* A fibrous paper seal that lifts, resists, curls back and finally tears free. */
(() => {
  'use strict';
  const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
  const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
  window.createFarlandRedSeal=function(canvas,{label='',reduced=false}={}){
    const ctx=canvas.getContext('2d');
    const paper=document.createElement('canvas'),p=paper.getContext('2d');
    let w=350,h=64,d=1,fallSpace=420,fallDuration=1,dead=false,seed=1367;
    const releaseAt=3.4,gravity=1350;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function resize(width,height,spaceBelow=420){
      w=Math.max(100,width);h=Math.max(42,height);d=Math.min(2,devicePixelRatio||1);
      fallSpace=Math.max(180,spaceBelow)+h*2;
      fallDuration=(Math.sqrt(70*70+2*gravity*(fallSpace+h))-70)/gravity+.08;
      canvas.width=Math.round((w+160)*d);canvas.height=Math.round((h+fallSpace+120)*d);
      canvas.style.width=(w+160)+'px';canvas.style.height=(h+fallSpace+120)+'px';
      paper.width=Math.ceil(w*d);paper.height=Math.ceil(h*d);p.setTransform(d,0,0,d,0,0);seed=1367;
      const shade=p.createLinearGradient(0,0,w,h);shade.addColorStop(0,'#805949');shade.addColorStop(.38,'#a17a5b');shade.addColorStop(.75,'#714735');shade.addColorStop(1,'#563125');
      p.fillStyle=shade;p.fillRect(0,0,w,h);
      for(let i=0;i<1900;i++){
        const x=random()*w,y=random()*h;p.strokeStyle=random()>.5?'#e1ba7a13':'#1a0a092d';p.lineWidth=.2+random()*.6;
        p.beginPath();p.moveTo(x,y);p.lineTo(x+2+random()*11,y+(random()-.5)*2);p.stroke();
      }
      p.strokeStyle='#25120f99';p.lineWidth=1;p.strokeRect(5,5,w-10,h-10);
      p.strokeStyle='#d5ad7255';p.strokeRect(8,8,w-16,h-16);
      p.font='500 10px Vazirmatn,system-ui,sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillStyle='#2e1315';
      p.fillText(label,w/2,h-13,w-60);
      const cx=w/2,cy=h*.39,r=h*.25;
      p.save();p.shadowColor='#210609b0';p.shadowBlur=6;p.shadowOffsetY=3;
      p.beginPath();for(let i=0;i<32;i++){const a=i*Math.PI/16,rr=r*(.91+random()*.14);p[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}p.closePath();
      const wax=p.createRadialGradient(cx-5,cy-7,1,cx,cy,r);wax.addColorStop(0,'#a04947');wax.addColorStop(.6,'#6f222c');wax.addColorStop(1,'#3f1520');p.fillStyle=wax;p.fill();p.restore();
      p.beginPath();p.arc(cx,cy,r*.68,0,Math.PI*2);p.strokeStyle='#cd8b674d';p.stroke();
      p.font='700 '+Math.round(r*.96)+'px Georgia,serif';p.fillStyle='#d092735c';p.fillText('F',cx,cy+1);
      p.beginPath();p.moveTo(cx+r*.7,cy-r*.8);p.lineTo(cx+r*.05,cy-r*.08);p.lineTo(cx+r*.24,cy+r*.2);p.lineTo(cx-r*.6,cy+r*.9);p.strokeStyle='#220811';p.lineWidth=1.1;p.stroke();
    }
    function progress(t){
      if(reduced)return 1;
      if(t<.35)return 0;
      if(t<1.10)return .17*ease((t-.35)/.75);
      if(t<1.35)return .17-.018*Math.sin((t-1.10)/.25*Math.PI);
      if(t<2.10)return .17+.35*ease((t-1.35)/.75);
      if(t<2.35)return .52-.016*Math.sin((t-2.10)/.25*Math.PI);
      return .52+.48*ease((t-2.35)/1.05);
    }
    function draw(age){
      if(dead||!ctx)return;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w+160,h+fallSpace+120);
      if(reduced||age>=releaseAt+fallDuration)return;
      const q=clamp(progress(age)),fall=Math.max(0,age-releaseAt);
      ctx.save();ctx.translate(40,25);
      // The released roll remains the same object. Gravity carries it beyond the
      // viewport; it is never hidden while it is still crossing the button.
      if(fall>0){
        const anchorX=w-21,anchorY=h*.5;
        ctx.translate(anchorX-42*fall,anchorY+70*fall+.5*gravity*fall*fall);
        ctx.rotate(-.16*fall+Math.sin(fall*7)*.10);
        ctx.scale(1+Math.sin(fall*8)*.09,1);
        ctx.translate(-anchorX,-anchorY);
      }
      const edge=w*q,angle=10*Math.sin(q*Math.PI),curl=Math.max(0,Math.sin(Math.min(1,q*5)*Math.PI/2))*(24+q*18)+Math.sin(Math.min(1,fall/.5)*Math.PI/2)*24,drop=q*q*27;
      // The unpeeled portion stays attached to the plate while a jagged edge advances.
      ctx.save();ctx.beginPath();ctx.moveTo(edge+angle,-1);
      for(let j=0;j<=12;j++){const y=j*h/12;ctx.lineTo(edge+angle*(1-j/12)+Math.sin(j*3.1)*q*1.5,y);}
      ctx.lineTo(w+1,h+1);ctx.lineTo(w+1,-1);ctx.closePath();ctx.clip();if(q<1)ctx.drawImage(paper,0,0,w,h);ctx.restore();
      if(q>0){
        ctx.save();ctx.shadowColor='#050105d0';ctx.shadowBlur=9+q*9;ctx.shadowOffsetX=-4;ctx.shadowOffsetY=6;
        ctx.beginPath();ctx.moveTo(edge+angle,0);ctx.bezierCurveTo(edge-curl*1.1,-13-q*12,edge-curl*1.5,h*.65,edge-curl*.35,h+drop);ctx.lineTo(edge,h);ctx.closePath();ctx.fillStyle='#33201d';ctx.fill();ctx.restore();
        // Back of the curled paper, drawn in curved strips instead of sliding a flat rectangle.
        const strips=24;
        for(let i=0;i<strips;i++){
          const a=i/strips,b=(i+1)/strips,xa=edge-Math.sin(a*Math.PI*.72)*curl,xb=edge-Math.sin(b*Math.PI*.72)*curl;
          const ya=-Math.sin(a*Math.PI)*14-q*a*9,yb=-Math.sin(b*Math.PI)*14-q*b*9;
          const shade=Math.round(85+Math.sin(a*Math.PI)*87);
          ctx.fillStyle=`rgb(${shade+13} ${Math.round(shade*.75)} ${Math.round(shade*.51)})`;
          ctx.beginPath();ctx.moveTo(xa+angle*(1-a),ya);ctx.lineTo(xb+angle*(1-b),yb);ctx.lineTo(xb,h+drop*b);ctx.lineTo(xa,h+drop*a);ctx.closePath();ctx.fill();
          if(i%3===0){ctx.strokeStyle='#3d281b2b';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(xa+angle*(1-a),ya+3);ctx.lineTo(xa,h+drop*a-2);ctx.stroke();}
        }
        ctx.strokeStyle='#e2bc8377';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(edge+angle,0);ctx.lineTo(edge,h);ctx.stroke();
        // Adhesive fibers stretch between the folded edge and the still-attached sheet.
        for(let j=0;j<12&&fall===0;j++){
          const y=(j+.5)*h/12,stretch=(3+Math.sin(j*2.7+age*7)*2)*Math.sin(q*Math.PI);
          ctx.strokeStyle='#d6aa6833';ctx.lineWidth=.5;ctx.beginPath();ctx.moveTo(edge-4,y);ctx.quadraticCurveTo(edge-9-stretch,y+4,edge-12-stretch,y+2);ctx.stroke();
        }
      }
      ctx.restore();
    }
    return{resize,draw,get duration(){return reduced?.08:releaseAt+fallDuration;},destroy(){dead=true;paper.width=paper.height=1;}};
  };
})();
