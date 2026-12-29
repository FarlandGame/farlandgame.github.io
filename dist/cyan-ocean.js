// Light, currents and the reef occupy separate planes behind the playable layer.
(() => {
  'use strict';
  const {min,max,sin,cos,PI}=Math, tau=2*PI;
  const clamp=x=>max(0,min(1,x));
  const gradient=(g,colors)=>{
    for (const [at,color] of colors)g.addColorStop(at,color);
    return g;
  };
  function tile(width,height,paint){
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    paint(canvas.getContext('2d'));
    return canvas;
  }
  // The rock, coral, rays and fish do not depend on the viewport. Keep a
  // single copy when switching between cubes. Only the waterline uses a photo.
  let scenery;
  function makeScenery(){
    let seed=982741;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const drift=Array.from({length:160},()=>({
      x:random(),y:random(),p:tau*random(),scale:random(),rate:random()
    }));

    // A soft-edged beam is projected along different axes each frame. Its
    // transparent foot avoids a visible seam where the light dies away.
    const shaft=tile(64,256,g=>{
      g.fillStyle=gradient(g.createLinearGradient(0,0,64,0),[
        [0,'#83ecff00'],[.32,'#83ecff54'],[.53,'#a4fcffdc'],[.73,'#5eeaff44'],[1,'#5eeaff00']
      ]);
      g.fillRect(0,0,64,256);
      g.globalCompositeOperation='destination-in';
      g.fillStyle=gradient(g.createLinearGradient(0,0,0,256),[
        [0,'#0000'],[.11,'#000'],[.45,'#0008'],[1,'#0000']
      ]);
      g.fillRect(0,0,64,256);
    });
    const halo=tile(200,200,g=>{
      g.fillStyle=gradient(g.createRadialGradient(100,100,0,100,100,100),[
        [0,'#46eeff'],[.42,'#0ebefb78'],[1,'#0071b500']
      ]);
      g.fillRect(0,0,200,200);
    });
    const shade=tile(160,160,g=>{
      g.fillStyle=gradient(g.createLinearGradient(0,0,160,0),[
        [0,'#00112a00'],[.16,'#00102588'],[.65,'#00102474'],[1,'#00102800']
      ]);
      g.fillRect(0,0,160,160);
      g.globalCompositeOperation='destination-in';
      g.fillStyle=gradient(g.createLinearGradient(0,0,0,160),[
        [0,'#0000'],[.20,'#000'],[.72,'#000'],[1,'#0000']
      ]);
      g.fillRect(0,0,160,160);
    });
    const pearl=tile(32,32,g=>{
      g.fillStyle=gradient(g.createRadialGradient(14,13,3,16,16,16),[
        [0,'#1392e100'],[.6,'#29bbff23'],[.91,'#b4ffffbd'],[1,'#03bbf710']
      ]);
      g.beginPath();g.arc(16,16,16,0,tau);g.fill();
      g.beginPath();g.arc(16,16,11,3.8,4.55);g.lineWidth=3;g.strokeStyle='#edffff';g.stroke();
    });

    // Cache the small branching geometry. A separate copy of the reef grows
    // on either side, with a different seed for each colony.
    function reef(){
      return tile(560,510,g=>{
        g.lineCap='round';
        function coral(x,y,angle,length,radius,n){
          const a=angle+(random()-.5)*.51;
          const u=x+sin(a)*length, v=y-cos(a)*length;
          g.beginPath();g.moveTo(x,y);
          g.quadraticCurveTo(x+sin(angle)*length*.68,y-cos(angle)*length*.68,u,v);
          g.lineWidth=radius;g.stroke();
          if(n>0){
            coral(u,v,a*.82-.16-random()*.49,length*(.59+random()*.32),radius*.69,n-1);
            coral(u,v,a*.82+.13+random()*.55,length*(.56+random()*.32),radius*.68,n-1);
          }else if(random()<.36){
            g.beginPath();g.arc(u,v,.6+random()*1.7,0,tau);g.fill();
          }
        }
        for(let band=0;band<3;band++){
          const rock=gradient(g.createLinearGradient(0,120,0,520),[
            [0,['#084968','#063952','#04263d'][band]],[1,'#000818']
          ]);
          for(let j=0;j<20;j++){
            const x=j*27, y=510-(355-band*89)*(1-x/560)**2+random()*32;
            g.fillStyle=rock;
            g.beginPath();g.moveTo(x-40,510);g.lineTo(x-29,y+14);
            g.lineTo(x-2,y);g.lineTo(x+21,y+9);g.lineTo(x+46,510);g.fill();
            if(j%3!==1 || j>16)continue;
            g.strokeStyle=['#116283','#051d36','#0a6880'][band];
            g.fillStyle=['#38c8e8','#107794','#43eced'][band];
            coral(x,y+7,.26,(32+random()*25)*(1-x/780),6.4,6);
          }
        }
      });
    }
    const reefs=[reef(),reef()];
    // The tiny, desaturated schools stay visually separate from game fish.
    // Only the tail changes frame. Preserve the pixel grid when scaling.
    const minnows=[-1,0,1].map(flap=>tile(13,7,g=>{
      const body=['....11....','...23332..','.22111112.','1111111011','..0000000.','....00....'];
      const tail=flap===0?['.21','..1','.00']:['21.','.11','..1','.00','00.'];
      const palette=['#021526','#045577','#1887a1','#60b6c4'];
      function pixels(rows,x,y){
        rows.forEach((row,j)=>{
          for(let i=0;i<row.length;i++){
            if(row[i]==='.')continue;
            g.fillStyle=palette[row[i]];g.fillRect(x+i,y+j,1,1);
          }
        });
      }
      pixels(body,3,0);
      pixels(tail,0,flap===0?2:1+flap);
    }));

    return {drift,shaft,halo,shade,pearl,reefs,minnows};
  }
  window.createCyanOcean=function(c,plate,fx){
    const {drift,shaft,halo,shade,pearl,reefs,minnows}=scenery??=makeScenery();
    let w,h,m,sun,span,cover,surface,reflections,floor;
    const wake=[];
    let serial=0;
    function resize(width,height){
      w=width;h=height;m=min(w,h);
      cover=max(w,1.777*h);
      sun=max(.165*w,.35*w-.05*cover);
      span=min(cover*.39,w*.58);
    }
    // Sample the already loaded plate. Match its cover crop and feather the
    // lower edge so the moving waterline blends into the deeper water.
    function waterline(time,alpha) {
      if(!surface){
        plate??=c.canvas.parentElement?.querySelector('img.cyan-abyss');
        if(!plate?.complete||!plate.naturalWidth)return;
        surface=tile(1240,112,g=>{
          g.drawImage(plate,0,0,1240,1240*plate.naturalHeight/plate.naturalWidth);
          g.globalCompositeOperation='destination-in';
          g.fillStyle=gradient(g.createLinearGradient(0,0,0,112),[
            [0,'#000'],[.42,'#000'],[1,'#0000']
          ]);
          g.fillRect(0,0,1240,112);
        });
      }
      const step=cover/1240;
      c.globalAlpha=alpha*.94;
      for(let j=0;j<112;j+=4){
        const shift=step*(6*sin(time*1.72+j*.067)+2.5*cos(j*.27-time*2.6));
        const offset=j+min(1,j/14)*(1.2*sin(j*.19+time*2.3)+1.2*cos(j*.14-time));
        c.drawImage(surface,0,offset,1240,4.2,
          (w-cover)*.35-9*step+shift,j*step,cover+18*step,4*step+.8);
      }
    }
    // Let a fingertip drag a small pool of refracted daylight. All samples
    // use normalised coordinates, so a phone turn never stretches the trail.
    function touch(x,y,t,pressed){
      const last=wake.at(-1);
      if(last&&!pressed&&(t-last.t<.042||Math.hypot(last.x*w-x,last.y*h-y)<.018*m))return;
      if(wake.length===14)wake.shift();
      wake.push({x:x/w,y:y/h,t,pressed,id:serial++});
    }
    function light(t,opacity,d,spot){
      const x=sun+sin(t*.72)*m*.042+(spot?(spot.x-sun)*spot.power*.086:0), y=h*(.035-.02*d);
      waterline(t,opacity);
      c.globalCompositeOperation='screen';
      c.globalAlpha=opacity*(.33+.13*sin(t*1.25));
      c.drawImage(halo,x-span,y-h*.28,span*2,h*.56);
      for(let j=0;j<13;j++){
        const p=drift[j], u=j/12-.5;
        const offset=u*span*.88+.045*m*sin(t*.82+p.p);
        const width=m*(.047+.135*p.scale);
        const length=h*(.61+.52*p.rate+.19*d);
        c.globalAlpha=opacity*(.15+.04*d+.097*sin(t*(.95+p.rate)+p.p));
        c.save();c.transform(1,0,u*1.22+.11*sin(t*.55+p.p),1,x+offset,y-.06*h);
        c.drawImage(shaft,-width*.5,0,width,length);c.restore();
      }
      // Ripples at the underside of the surface foreshorten toward the horizon.
      for(let j=0;j<3;j++){
        c.beginPath();
        for(let i=j;i<drift.length;i+=3){
          const p=drift[i], a=p.p+t*(.57+p.rate*.54);
          const u=p.x*2-1;
          const px=x+u*span+.028*m*cos(a);
          const py=y+h*(.098*p.y**2-.065*u*u+.013*sin(a*1.6));
          const l=span*(.005+.066*p.scale)*(.7+.3*sin(2*a));
          if(py<0||px+l<0||px-l>w)continue;
          const v=.009*m*cos(a+u*2);
          c.moveTo(px-l,py-v);
          c.bezierCurveTo(px-l*.31,py+v,px,py-v,px+l,py);
          c.quadraticCurveTo(px,py+.012*m*p.y,px-l,py-v);
        }
        c.globalAlpha=opacity*(.11+.088*cos(t*1.7+j*2));
        c.fillStyle=j===1?'#e1ffff':'#60faff';c.fill();
      }
      c.globalCompositeOperation='source-over';
    }
    // A foreshortened patch of the very same light seen on the cube faces.
    // The top vanishes towards the horizon and the near edge opens out.
    function seabed(t,opacity,d,spot){
      if(!fx)return;
      if(!reflections)reflections=tile(340,340,g=>{
        g.drawImage(fx.caustic(),0,0);
        g.globalCompositeOperation='source-in';g.fillStyle='#60fbff';g.fillRect(0,0,340,340);
        g.globalCompositeOperation='destination-in';
        g.fillStyle=gradient(g.createRadialGradient(170,170,0,170,170,168),[
          [0,'#000'],[.47,'#000a'],[1,'#0000']
        ]);
        g.fillRect(0,0,340,340);
      });
      if(!floor)floor=tile(620,256,g=>{
        for(let y=0;y<256;y++){
          const u=y/256,band=470*(.72+u*.58),dx=310+9*sin(6*u);
          g.drawImage(reflections,0,340*u,340,340/256,dx-band*.5,y,band,1);
        }
      });
      c.save();
      c.globalCompositeOperation='lighter';
      const cx=w*(.46+.085*sin(t*.31)),height=m*.35;
      const y=h-.71*height+height*.065*sin(t*.7);
      const width=max(w*1.62,m*2.15);
      c.globalAlpha=opacity*(.17+.045*cos(t*.81))*(1-.38*d);
      c.drawImage(floor,cx-width*.5,y,width,height);
      if(spot){
        const r=m*(.32+.015*cos(t*3));
        c.globalAlpha=opacity*spot.power*.42;
        c.drawImage(halo,spot.x-r,spot.y-r,r*2,r*2);
        c.globalAlpha=opacity*spot.power*.34;
        c.drawImage(reflections,spot.x-r,spot.y-.51*r,r*2,1.02*r);
        const origin=sun+(spot.x-sun)*.23;
        c.transform(1,0,(spot.x-origin)/max(h*.23,spot.y),1,origin,-m*.03);
        c.globalAlpha=opacity*spot.power*.27;
        c.drawImage(shaft,-m*.077,0,m*.154,spot.y+r*1.5);
      }
      c.restore();
    }
    function ripples(t,a){
      c.save();
      for(let i=0;i<wake.length;i++){
        const p=wake[i],dt=t-p.t,strength=a*(1-clamp(dt/1.7))**2;
        const x=p.x*w,y=p.y*h;
        // The nearest bubbles move a little faster than the blue dust.
        for(let j=0;j<(p.pressed?14:3);j++){
          const q=drift[(p.id*3+j*13)%drift.length];
          const size=m*(.003+.011*q.scale)*(p.pressed?1.09:.78);
          const glide=m*(1-Math.exp(-dt*3.1))*(p.pressed?.068:.023);
          const bx=x+glide*cos(q.p)+dt*m*.019*sin(q.p+dt*4);
          const by=y+glide*sin(q.p)-m*dt*(.063+.146*q.rate);
          c.globalAlpha=strength*(.46+.49*q.scale);
          c.drawImage(pearl,bx-size,by-size,size*2,size*2);
        }
        if(!p.pressed||dt>1.27)continue;
        c.save();c.translate(x,y);c.rotate(-.16);
        c.globalCompositeOperation='lighter';c.lineCap='round';
        for(let j=0;j<3;j++){
          const u=clamp((dt-j*.088)/1.07);
          if(!u||u===1)continue;
          const r=m*(.012+.204*(1-(1-u)**2));
          c.strokeStyle=j?'#58e5ff':'#bafffa';
          c.lineWidth=max(.8,.003*m*(1-u));
          c.globalAlpha=a*(.8-j*.17)*(1-u)**1.85;
          for(let k=0;k<4;k++){
            const start=k*.25*tau+u*.28-j*.33;
            c.beginPath();c.ellipse(0,0,r,r*(.36+.07*u),0,start,start+1.31);c.stroke();
          }
        }
        c.restore();
      }
      c.restore();
    }
    // Longer shafts sweep across the playfield. Against the darker ocean a
    // passing band of light catches individual motes and turbulent eddies.
    function currents(t,a){
      c.save();
      const sway=sin(t*.44), glow=.5+.5*cos(t*.62);
      const lift=h*(.73+.051*sway);
      c.globalAlpha=a*(.23+.14*glow);
      c.drawImage(halo,w*(.26+.14*sway),lift-h*.36,w*.93,h*.72);
      for(let j=0;j<7;j++){
        const p=drift[j+50], x=sun+span*(.19+.075*j+.035*sin(t*.71+p.p));
        const width=m*(.055+.24*p.scale);
        const end=w*(.46+j*.09+.095*sin(t*.39+p.p));
        c.save(); c.transform(1,0,(end-x)/h,1,x,-.06*h);
        c.globalAlpha=a*(.105+.078*cos(t*(.54+p.rate)+p.p));
        c.drawImage(shaft,-width*.5,0,width,h*(1.16+.30*p.rate)); c.restore();
      }
      for(let j=0;j<3;j++){
        const dir=j===1?-1:1, phase=t*(.35+.12*j);
        const altitude=h*(.65+j*.105+.037*cos(phase));
        const len=w*(.63+.18*sin(phase*.6));
        const start=w*(.39+.05*sway+.06*j);
        function y(u){
          return altitude+m*(.078*sin(u*5+phase*dir+j*2)+.026*cos(u*12-phase));
        }
        // A broken glint along the current, never a solid line through a target.
        c.beginPath();
        for(let i=0;i<36;i++){
          const u=((i+t*dir*2.7+36)%36+36)%36/36;
          if(sin(u*14+phase)*cos(u*29-phase)<.06)continue;
          const x=start+len*u, z=y(u), l=.023*len;
          c.moveTo(x-l,z);c.quadraticCurveTo(x,z+sin(u*32+phase)*m*.006,x+l,y(u+.021));
        }
        c.lineWidth=max(.7,m*.0014); c.strokeStyle='#50eaff';
        c.globalAlpha=a*.20;c.stroke();
        for(let i=0;i<28;i++){
          const p=drift[j*28+i];
          const u=((p.x+t*dir*(.064+.029*p.rate))%1+1)%1;
          const x=start+len*u;
          if(x>w)continue;
          const z=y(u)+m*(.096*(p.y-.5)+.011*sin(t+p.p));
          const r=m*(.004+.017*p.scale**2);
          c.globalAlpha=a*sin(PI*u)*(.48+.42*sin(t*1.9+p.p));
          c.drawImage(halo,x-r,z-r,r*2,r*2);
          c.fillStyle='#87fff9';c.fillRect(x-1,z-1,r*.48+1,1.5);
        }
      }
      c.restore();
    }
    function shoal(t,a,n,spot){
      const dir=n===1?-1:1;
      const v=(t*(.049-.009*n)+[.095,.69,.32][n])%1;
      const front=(v*1.69-.12)*w;
      const y=h*([.165,.86,.276][n]+.041*sin(5*v+n*3));
      c.save();
      c.imageSmoothingEnabled=false;
      if(dir===-1){c.translate(w,0);c.scale(-1,1);}
      for(let j=0;j<21;j++){
        const p=drift[j+28*n], lag=p.x*.39*w;
        const px=front-lag+.018*m*cos(t*1.25+p.p);
        if(px<-.06*w||px>w)continue;
        const wave=t*.73-p.x*3.1+n;
        let py=y+m*((.043+.119*p.x)*(p.y-.5)+.038*sin(wave)+.004*sin(5*t+p.p));
        let dodge=0;
        if(spot){
          const dx=px-(dir===1?spot.x:w-spot.x),dy=py-spot.y;
          dodge=spot.power*clamp(1-(dx*dx+dy*dy)/(.085*m*m))**2;
          py+=(dy<0?-1:1)*dodge*m*(.06+p.scale*.059);
        }
        const size=max(.75,Math.round(m*(.0011+.0017*p.scale)*(1-.14*n)*2)/2);
        const tail=Math.round(1+sin(t*(6+p.rate*3)+p.p+dodge*3));
        c.globalAlpha=a*(.46+.47*p.rate)*(.86+.14*cos(t*2+p.p));
        c.drawImage(minnows[tail],Math.round(px),Math.round(py),13*size,7*size);
        const glint=max(0,cos(wave*2+p.p))**9;
        if(glint>.05||dodge>.1){
          c.globalAlpha=a*(.55*glint+.42*dodge);c.fillStyle='#89fdf8';
          c.fillRect(Math.round(px+size*5),Math.round(py+size),size*4,size);
        }
      }
      c.restore();
    }
    function garden(t,a,d,side){
      c.save();
      if(side){c.translate(w,0);c.scale(-1,1);}
      const scale=min(m*(.67+.12*d),w*(.49+.15*d)), tide=t*.69+side*2.7;
      const x=scale*(-.07+.037*sin(tide)-.043*d);
      const y=h+(.075+.013*cos(tide)-.019*d)*scale;
      c.globalAlpha=a*(.38+.18*d);
      c.drawImage(halo,x-scale*.7,y-scale*1.18,scale*1.7,scale*1.7);
      c.globalAlpha=a*.68;
      c.drawImage(reefs[side],x+scale*.12,y-scale*.76,scale*1.12,scale*.86);
      c.globalAlpha=a;
      c.drawImage(reefs[1-side],2*x,y-scale*.96,scale,scale);
      for(let i=0;i<17;i++){
        const p=drift[i+side*17];
        const u=p.x*.55;
        const px=x+scale*u, py=y-scale*(.34+.49*p.y)*(1-u)**1.92;
        const r=scale*(.009+.028*p.rate);
        c.globalAlpha=a*(.29+.26*sin(t*1.7+p.p));
        c.drawImage(halo,px-r,py-r,r*2,r*2);
      }
      // Each blade is rooted at the same spot. The angle of the current
      // travels up the leaf, with more flex at the tip than at the holdfast.
      for(let i=0;i<14;i++){
        const p=drift[101+i+side*14], k=p.x*.51;
        const len=scale*(.29+.79*p.rate)*(1-k);
        const root=scale*k+x*.58;
        const stem=y-.034*scale;
        const wave=t*(.84+.23*p.rate+.19*d)+p.p*.45;
        c.beginPath();
        for(let j=0;j<=48;j++){
          const u=j<=24?j/24:(48-j)/24;
          const bend=.10*sin(wave-u*4.8)+.052*cos(u*10-t*1.25+p.p);
          const px=root+len*u*(bend+.13*k);
          const thick=scale*.025*(.26+p.scale)*sin(PI*u)**.65*(.59+.42*sin(u*12+wave));
          c.lineTo(px+(j<=24?1:-1)*thick,stem-len*u);
        }
        c.fillStyle=['#002237','#006072','#001529','#077a80'][i%4];
        c.globalAlpha=a*(.60+.36*p.y);c.fill();
        c.strokeStyle='#33d6cf5a';c.lineWidth=.76;c.stroke();
      }
      c.restore();
    }
    function draw(time,opacity,depth=0){
      if(!w||!h||opacity<=0)return;
      const d=clamp(depth), t=time;
      while(wake.length&&t-wake[0].t>1.7)wake.shift();
      const p=wake.at(-1);
      const spot=p&&{x:p.x*w,y:p.y*h,power:(1-clamp((t-p.t-.19)/1.5))**2};
      c.save();
      light(t,opacity,d,spot);
      seabed(t,opacity,d,spot);
      currents(t,opacity*(.47+.53*d));
      for(let n=0;n<3;n++)shoal(t,opacity*(.85-.44*d),n,spot);
      garden(t,opacity,d,0);garden(t,opacity,d,1);
      if(d>0){
        // Attenuate only the code column. The game applies its own full veil.
        c.globalAlpha=d*opacity;
        c.drawImage(shade,0,0,w*(w<620?.69:.52),h);
        for(let i=0;i<46;i++){
          const p=drift[i], v=(p.x+t*(.052+.094*p.rate))%1;
          const radius=m*(.002+.008*p.scale**3);
          const x=w*(.041+.099*p.y+.031*sin(v*8+t*.8+p.p));
          c.globalAlpha=d*opacity*(.28+.51*p.rate);
          c.drawImage(pearl,(i%2?x:w-x)-radius,h*(1-v)-radius,2*radius,2*radius);
        }
      }
      if(spot)ripples(t,opacity);
      c.restore();
    }
    return {resize,draw,touch,reset:()=>{wake.length=serial=0;}};
  };
})();
