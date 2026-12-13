// Behind the cubes. Everything is a function of elapsed time so a dropped
// frame or an orientation change cannot desynchronise the jets and the pool.
(() => {
  'use strict';
  const {min, max, sin, cos, PI, hypot, exp, sqrt} = Math;
  const clamp = x => min(1, max(0, x));
  const ramp = (a, b, x) => {
    const u = clamp((x-a)/(b-a));
    return u*u*(3-2*u);
  };
  const stops = (g, colors) => {
    colors.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  };

  const makeCanvas=()=>typeof document==='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
  function renderer(canvas) {
    // This layer draws thousands of small paths. Use a bounded CPU surface
    // to leave the GPU available for the translucent cubes and final composite.
    const c = canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    let w, h, m, time, level;
    let seed = 6293;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const drops = Array.from({length:185}, () => ({
      a:rand(), b:rand(), v:rand(), size:rand()**3, phase:rand()*2*PI
    }));
    const impacts=[];
    const corners = [0,3,1,2].map((id,i) => ({
      right:id%2, bottom:id>=2, start:(i<2?.045:.295)+(i%2)*.018, phase:rand()*10,
      damage:null
    }));
    const bead = makeCanvas();
    bead.width = bead.height = 48;
    const b = bead.getContext('2d',{willReadFrequently:true});
    b.fillStyle = stops(b.createRadialGradient(24,22,3,24,24,23), [
      [0,'#52d3ff0a'], [.56,'#24488325'], [.76,'#30c6ff55'], [.91,'#b7ffffab'], [1,'#0a6eaa33']
    ]);
    b.beginPath(); b.arc(24,24,23,0,PI*2); b.fill();
    b.strokeStyle='#ffffffed'; b.lineWidth=4; b.lineCap='round';
    b.beginPath(); b.arc(24,24,16,3.8,4.7); b.stroke();
    b.strokeStyle='#daffffc4'; b.lineWidth=2;
    b.beginPath(); b.arc(24,24,19,.7,1.8); b.stroke();

    // Reuse a cluster of micro-bubbles in the spray, at the waterline and
    // under each impact. Its silhouette breaks up as adjacent clusters drift.
    const foam=makeCanvas();
    foam.width=144; foam.height=96;
    const air=foam.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<330;i++){
      const a=i*2.39996, d=sqrt(rand());
      const x=72+64*cos(a)*d,y=48+41*sin(a)*d;
      const r=(.55+rand()**3*6.5)*(1.33-d*.83);
      air.fillStyle=i%3?'#e1ffffc9':'#7be1f8a6';
      air.beginPath(); air.arc(x,y,r,0,PI*2); air.fill();
      if(r>2.8)air.drawImage(bead,x-r,y-r,2*r,2*r);
    }

    // Reuse a single low-frequency light field instead of blending a dozen
    // full-screen gradients through the dynamic surface mask on every frame.
    const light=makeCanvas();
    light.width=480;light.height=300;
    const l=light.getContext('2d',{alpha:false,willReadFrequently:true});
    l.fillStyle=stops(l.createLinearGradient(0,0,0,300),[
      [0,'#a5feff'],[.084,'#59e8f4'],[.14,'#10aed3'],[.247,'#04769d'],[.63,'#01436a'],[1,'#001c37']
    ]);
    l.fillRect(0,0,480,300);
    for(let i=0;i<14;i++){
      const p=drops[i], x=p.a*480, span=8+p.v*38;
      l.save(); l.translate(x,0); l.transform(1,0,-.28+.17*p.a,1,0,0);
      l.fillStyle=stops(l.createLinearGradient(-span,0,span,0),[
        [0,'#81fcff00'], [.5,'#90faff18'],[1,'#9efeff00']
      ]);
      l.fillRect(-span,0,span*2,300); l.restore();
    }
    l.fillStyle=stops(l.createLinearGradient(0,0,0,300),[
      [0,'#00113200'],[.48,'#00244318'],[1,'#001733a0']
    ]);
    l.fillRect(0,0,480,300);
    l.save();l.scale(1.6,1);
    l.fillStyle=stops(l.createRadialGradient(136,31,0,136,31,150),[[0,'#52f8ff66'],[1,'#54dfff00']]);
    l.fillRect(0,0,300,300);l.restore();

    function resize(width,height,dpr=1) {
      w=max(width,1); h=max(height,1); m=min(w,h);
      const ratio=min(dpr,2,sqrt(620000/(w*h)));
      canvas.width=Math.ceil(w*ratio); canvas.height=Math.ceil(h*ratio);
      c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    }

    function path(points) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
    }
    function shine(x,y,rx,ry,inner,outer) {
      c.save();
      c.translate(x,y); c.scale(rx,ry);
      c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,1),[[0,inner],[1,outer]]);
      c.fillRect(-1,-1,2,2);
      c.restore();
    }
    // Bake the fracture plate on first impact. The glass breaks along a radial
    // crack network, then sheds small chips and a few much larger rotating facets.
    const facets=[
      [[18,3],[82,41],[63,62],[21,137],[27,65],[8,43]],
      [[5,17],[30,4],[55,52],[86,107],[42,138],[15,114]],
      [[69,2],[63,107],[41,138],[3,88]],
      [[27,14],[91,4],[74,47],[41,138],[8,82]]
    ].map((outline,i)=>{
      const tile=makeCanvas(); tile.width=94; tile.height=140;
      const g=tile.getContext('2d',{willReadFrequently:true});
      const [x,y]=outline[0];
      g.beginPath();for(const [u,v] of outline)g.lineTo(u,v);
      g.closePath();
      g.fillStyle=stops(g.createLinearGradient(0,20,85,105),[
        [0,'#07233c'],[.16,'#407ca6ce'],[.34,'#b8e4f4aa'],[.41,'#ffffff'],[.47,'#7dcbe548'],
        [.58,'#275e856b'],[.76,'#b1e6f481'],[1,'#0e334c']
      ]);
      g.fill();g.strokeStyle='#123d58';g.lineWidth=3;g.stroke();
      g.save();g.clip();
      g.fillStyle='#ffffff99';g.transform(1,-.38,0,1,0,0);
      g.fillRect(0,63,94,5);g.fillRect(0,71,94,2);g.fillRect(0,82,94,15);g.restore();
      for(let j=0;j<outline.length;j++){
        const [u,v]=outline[j], [a,b]=outline[(j+1)%outline.length];
        g.beginPath();g.moveTo(u,v);g.lineTo(a,b);g.lineTo(42+13*sin(i),83);
        g.fillStyle=['#11345c55','#87faff2f','#07698f2d','#ffffff24'][j%4];g.fill();
        g.beginPath();g.moveTo(u,v);g.lineTo(a,b);
        g.lineTo(a*.95+2.35,b*.95+3.5);g.lineTo(u*.84+7.5,v*.84+11);
        g.fillStyle=['#ecffff','#285774','#a4eaff','#092e55'][j%4];g.fill();
      }
      g.beginPath();g.moveTo(x,y);g.lineTo(42+13*sin(i),83);g.lineTo(...outline[2]);
      g.strokeStyle='#ebffff';g.lineWidth=1.6;g.stroke();
      return tile;
    });
    const fractureSpan=8.6;
    function glassPlate() {
      const plate=makeCanvas();
      plate.width=plate.height=500;
      const p=plate.getContext('2d',{willReadFrequently:true}), s=250/fractureSpan;
      p.setTransform(s,0,0,s,250,250);
      p.lineJoin='bevel';
      function polygon(vertices,color) {
        p.beginPath();
        for(const [x,y] of vertices)p.lineTo(x,y);
        p.closePath(); p.fillStyle=color; p.fill();
      }
      const n=32, spokes=[], rim=[];
      const point=(a,d)=>[d*cos(a),d*sin(a)];
      for(let j=0;j<n;j++){
        const a=(j+.52*rand())*PI*2/n;
        const d=.71+rand()*.46;
        const row=[point(a,d),point(a+.12*rand(),d+.13+.31*rand()),
          point(a-.09*rand(),1.44+.42*rand())];
        const length=j%4===0 ? 6+2.35*rand() : 2.45+2.32*rand()**1.5;
        for(let k=1;k<=10;k++)row.push(point(a+(rand()-.5)*.092,1.88+(length-1.88)*k/10));
        spokes.push(row); rim.push(row[0]);
      }
      const frost=['#c2e1ec','#f8fcff','#85afc3','#e5f4fa','#b6dcea'];
      for(let j=0;j<n;j++){
        const a=spokes[j],b=spokes[(j+1)%n];
        polygon([a[0],a[1],b[1],b[0]],frost[j%5]);
        polygon([a[1],b[1],a[2]],frost[(j*2+1)%5]);
        if(j%2===0)polygon([a[2],b[2],a[5]],'#e3f3f9');
        polygon([a[0],a[1],b[0]],['#4e768a','#89afc3','#faffff'][j%3]);
        if(j%4===0){
          const [x,y]=a[3], [u,v]=a[7];
          polygon([[x,y],[u,v],[x+.11,y+.08]],'#73b2c65c');
        }
      }
      for(let j=0;j<n;j++){
        const a=spokes[j],b=spokes[(j+1)%n];
        const width=j%4===0?.051:.021+.03*rand();
        p.beginPath();
        for (const [x,y] of a)p.lineTo(x,y);
        p.strokeStyle='#315565cc'; p.lineWidth=width; p.stroke();
        if(j%4===0){
          p.beginPath();
          for(let k=2;k<10;k+=2){
            const [x,y]=a[k], [u,v]=a[k+2];
            const q=k%4===0?1:-1;
            p.moveTo(x,y);
            p.lineTo(x+(u-x)*.31+q*.17,y+(v-y)*.31-q*.23);
            p.lineTo(u+q*.46,v-q*.19);
            p.lineTo(u+q*.57,v-q*.35);
          }
          p.strokeStyle='#48809993';p.lineWidth=.024;p.stroke();
        }
        p.beginPath();
        for(let k=1;k<7;k++){
          const [x,y]=a[k], [u,v]=b[k];
          p.moveTo(x,y);
          if(k<3 || (k===3&&j%3===0)) p.lineTo(u,v);
          else if(j%2===0&&k%2===1){
            p.lineTo(x+(u-x)*.31,y+(v-y)*.31);
            p.lineTo(a[k+1][0]+(u-x)*.38,a[k+1][1]+(v-y)*.38);
          }
        }
        p.strokeStyle='#497289a8'; p.lineWidth=.026; p.stroke();
      }
      polygon(rim,stops(p.createRadialGradient(.2,.08,.23,.08,0,1.13),[
        [0,'#010510'],[.54,'#03172b'],[.78,'#0e4767'],[1,'#65c4d2']
      ]));
      p.strokeStyle='#062135'; p.lineWidth=.046; p.stroke();
      for(let j=0;j<n;j++){
        const [x,y]=rim[j], [u,v]=rim[(j+1)%n];
        polygon([[x,y],[u,v],[u*.76,v*.75],[x*.81,y*.77]],
          ['#213e55','#146085','#051426','#95dce5'][j%4]);
        polygon([[x,y],[u,v],[x*1.12,y*1.12]],j%3===0?'#61c4d7':'#ffffff');
        p.beginPath();p.moveTo(x,y);p.lineTo(u*.76,v*.75);
        p.strokeStyle=j%3===0?'#9aefff':'#153958';p.lineWidth=.045;p.stroke();
      }
      return plate;
    }
    function breach(hole,x,y,age,r) {
      if(!hole.damage)hole.damage=glassPlate();
      c.save(); c.translate(x,y);
      const extent=r*fractureSpan;
      if(age<.36) {
        // A fast star fracture, then a second, slower run of hairline cracks.
        const split=.17+3.45*ramp(0,.115,age)**.46+5.1*ramp(.092,.36,age);
        c.save();c.beginPath();c.arc(0,0,r*split,0,2*PI);c.clip();
      }
      c.drawImage(hole.damage,-extent,-extent,2*extent,2*extent);
      if(age<.36)c.restore();
      if(age<.27){
        const pressure=1-ramp(.022,.27,age);
        c.globalAlpha=pressure;
        // A brief bulge of water held in the chipped opening.
        const size=r*(.18+.95*ramp(.02,.15,age));
        c.drawImage(bead,-size,-size,2*size,2*size);
        shine(0,0,size*1.6,size*1.5,'#57dfffbb','#11699700');
        for(let i=0;i<2;i++){
          const wave=(age-.035*i)/.24;
          if(wave<=0||wave>=1)continue;
          c.globalAlpha=(1-wave)**2;
          c.beginPath();c.arc(0,0,r*(.5+11*wave),0,2*PI);
          c.lineWidth=r*(.48-.31*wave);c.strokeStyle='#4ac7ed40';c.stroke();
          c.lineWidth=r*.028;c.strokeStyle='#1685b183';c.stroke();
        }
      }
      c.restore();
    }

    // Perspective is relative to each impact point. Fast fragments come
    // towards the lens and leave its field of view; the rest fall back under
    // gravity. Angular momentum controls both spin and edge-on foreshortening.
    function splinters(hole,x,y,age,r) {
      if(age<.014||age>1.31)return;
      c.save(); c.translate(x,y);
      const bottom=hole.bottom;
      const offset=Math.floor(hole.phase*8);
      for(let j=0;j<57;j++){
        const p=drops[j+offset], close=j>=51, chip=j<24;
        const t=age-.014-.095*p.size;
        if(t<=0)continue;
        const z=t*(close?1.18+.46*p.v:.15+.69*p.v);
        if(z>.87||t>1.16)continue;
        const projection=1/(1-z);
        const angle=p.phase+hole.phase;
        const direction=p.a*1.58-.075;
        const speed=(.38+.58*p.b)*(close?.74:1);
        const vx=cos(direction)*speed;
        const vy=sin(direction)*speed*(bottom?-1.4:.88)-(bottom?.29:.12);
        const dx=(r*cos(angle)+w*vx*t)*projection;
        const dy=(r*sin(angle)+h*t*(vy+t*(bottom?1.04:.75)))*projection;
        const size=r*(close?.56+.38*p.b:chip?.064+.12*p.b:.15+.31*p.size)*projection;
        if(x+dx<-size||x+dx>w+size||y+dy<-size||y+dy>min(h,level)+size)continue;
        const spin=angle+(j%2?1:-1)*t*(6+12*p.v);
        const face=cos(angle+t*(7+11*p.b));
        const width=size*(.1+.77*Math.abs(face));
        const alpha=(1-ramp(.68,.87,z))*(1-ramp(.68,1.16,t));
        c.globalAlpha=alpha;
        if(chip){
          c.fillStyle=j%2?'#20698c':'#82c4d2';
          c.beginPath();c.moveTo(dx,dy);
          c.lineTo(dx+.8*size*cos(spin),dy+.8*size*sin(spin));
          c.lineTo(dx-width*sin(spin),dy+width*cos(spin));c.fill();
          continue;
        }
        // Short motion trails only at ejection and on the fast near pass.
        if(close||t<.22){
          c.beginPath();c.moveTo(dx-size*.09,dy+size*.09);
          c.lineTo(dx-w*vx*.022*projection,dy-h*(vy+t*1.82)*.022*projection);
          c.lineTo(dx+size*.09,dy-size*.09);
          c.fillStyle='#3cabc92f';c.fill();
        }
        c.save();c.translate(dx,dy);c.rotate(spin);
        c.drawImage(facets[j%4],-width*.5,-size*.5,width,size);
        if(close){
          const v=.31*size*sin(spin);
          c.globalAlpha=alpha*(.53+.47*sin(spin*2));
          c.beginPath(); c.moveTo(-width*.16,v);
          c.lineTo(width*.16,v-width*.18);
          c.lineTo(-width*.15,v+size*.13);c.fillStyle='#fff';c.fill();
        }
        if(close&&Math.abs(face)<.42){
          c.strokeStyle='#48d2fabf';c.lineWidth=max(.74,size*.033);
          c.beginPath();c.moveTo(-width*.21,-size*.46);c.lineTo(width*.16,size*.46);c.stroke();
        }
        c.restore();
      }
      c.restore();
    }

    // A repeating refractive cross-section, advected with the jet. Precompute
    // highlights and internal reflections once; only the mapping moves.
    const flowMap=makeCanvas();
    flowMap.width=72; flowMap.height=768;
    const texture=flowMap.getContext('2d',{willReadFrequently:true});
    const pixels=texture.createImageData(72,384);
    for(let j=0;j<384;j++){
      const t=2*PI*j/384;
      const n=.037*sin(4*t)+.028*cos(13*t)+.024*sin(26*t);
      for(let i=0;i<72;i++){
        const x=(i-35.5)/35.5;
        const warp=x+n+.052*sin(6*x+8*t)+.029*cos(19*x-4*t)+.014*sin(21*x+27*t);
        const u=Math.abs(warp);
        const flow=warp+.045*sin(22*warp+7*t)+.018*sin(45*x+3*t)+.009*cos(34*x-17*t);
        const glint=sin(21*flow+3*t)+.48*cos(47*flow-5*t);
        const light=clamp(.24+.27*glint+.16*cos(7*warp-2*t)+.13*sin(38*x+22*t)+.94*u**5);
        const spec=clamp(3.2*(glint-.95)+.18)+.93*exp(-((u-.77)**2)*490);
        const at=(j*72+i)*4;
        pixels.data[at]=2+143*light+179*spec;
        pixels.data[at+1]=105+141*light+74*spec;
        pixels.data[at+2]=148+113*light+65*spec;
        pixels.data[at+3]=255*(1-ramp(.78,.97,u));
      }
    }
    texture.putImageData(pixels,0,0); texture.putImageData(pixels,0,384);
    // Sample a ballistic jet in flight-time coordinates. The normal of the
    // trajectory determines the cross-section, which thins as speed rises.
    function stream(hole,x,y,age,r) {
      if (age<=0 || y>=level+.10*m) return;
      const {bottom,phase,right}=hole;
      const pressure=ramp(-.10,.026,(level-y)/m);
      const kick=1+.22*exp(-age*3.3)*sin(12*age)+.033*sin(6*age+phase);
      const vx=min(.4*w,.61*h)*(1+.064*sin(phase))*kick;
      const vy=h*(bottom?-.98*pressure:.23)*kick;
      const g=3.14*h;
      const root=dy=>(sqrt(max(0,vy*vy+2*g*dy))-vy)/g;
      const first=root(level-y);
      const x0=x+vx*first;
      const hit=root(level-y+swell(right?w-x0:x0));
      if (hit<=0) return;
      const end=min(age,hit+.06), radius=r*ramp(0,.064,age)*pressure*kick;
      const points=[];
      const count=max(5,Math.ceil(end*(bottom?55:48)));
      for (let j=-4;j<=count;j++) {
        const u=j<0?j*radius*.16/hypot(vx,vy):j*end/count;
        const flow=age-u, v=vy+g*u, speed=hypot(vx,v);
        const wobble=.053*sin(flow*45+phase)+.034*sin(flow*143)+.068*sin(flow*19);
        const rad=radius*min(1.13,sqrt(hypot(vx,vy)/speed))*(.8+wobble)
          *sqrt(ramp(0,.026,flow))*sqrt(1-(min(0,j)*.25)**2);
        points.push({
          x:x+vx*u, y:y+(vy+.5*g*u)*u+r*(.04+u)*sin(flow*21+phase)*.34,
          nx:-v/speed*rad, ny:vx/speed*rad, flow,rad
        });
      }
      function ribbon(a,b,color,k,texture=0) {
        c.beginPath();
        for (let i=0;i<points.length*2;i++) {
          const back=i>=points.length;
          const p=points[back?points.length*2-1-i:i];
          const d=(back?b:a)+.11*sin(p.flow*(24+k)+k)+.075*cos(p.flow*94+k*9)
            +texture*(.2*sin(p.flow*65+k)+.16*cos(p.flow*193+k*9));
          c.lineTo(p.x+p.nx*d,p.y+p.ny*d);
        }
        c.fillStyle=color; c.fill();
      }
      ribbon(-1,1,'#70d6f1db',1,.4);
      for(let i=1;i<points.length;i++){
        const a=points[i-1], b=points[i], dx=b.x-a.x,dy=b.y-a.y;
        const length=hypot(dx,dy), width=1.12*(a.rad+b.rad);
        if(width<.2 || length<.1)continue;
        const y0=((phase-a.flow*617)%384+384)%384;
        c.save(); c.transform(dy/length,-dx/length,dx/length,dy/length,a.x,a.y);
        c.drawImage(flowMap,0,y0,72,617*(a.flow-b.flow)+2,-width*.5,-1,width,length+2);
        c.restore();
      }
      ribbon(-.78,-.67,'#ffffffaa',8,.17);
      ribbon(.72,.83,'#d7ffffcc',9,.28);
      ribbon(-1.09,-1.03,'#45caedaa',6,.8);
      ribbon(.93,1.01,'#8eeaffaa',15,.9);
      shine(x,y,r*.79,r*.76,'#001028a9','#00183800');
      if(age<hit) {
        const tip=points[points.length-1];
        c.drawImage(foam,tip.x-radius*1.3,tip.y-radius,2.6*radius,2*radius);
        for(let i=0;i<20;i++) {
          const p=drops[i], side=(p.b-.5)*radius*2.7;
          const size=radius*(.07+.22*p.size);
          c.drawImage(bead,tip.x+side-size,tip.y-radius*(p.v-.4)*1.5-size,2*size,2*size);
        }
      }
      // Separated spray inherits the launch velocity and falls under gravity.
      c.fillStyle='#56c9ebbc'; c.beginPath(); c.globalAlpha=pressure;
      for (let i=0;i<64;i++) {
        const p=drops[i], u=(age+p.a+phase)%1;
        if (u>age || u>hit+.13) continue;
        const dx=x+(vx+(p.b-.5)*m*.32)*u;
        const dy=y+(vy+(.56*p.v-.28)*m+.5*g*u)*u;
        const scale=(.65+2.7*p.size)*m/720;
        if (p.size>.56) c.drawImage(bead,dx-2*scale,dy-2*scale,4*scale,4*scale);
        c.moveTo(dx+scale,dy); c.arc(dx,dy,scale,0,2*PI);
      }
      c.fill();
      const sx=x+hit*vx;
      if (age>hit) {
        const worldX=right?w-sx:sx, sy=level+swell(worldX);
        splash(sx,sy,phase,age-hit);
        impacts.push({x:worldX,y:sy,phase,power:pressure*ramp(0,.22,age-hit),dir:right?-1:1});
      }
    }
    function swell(x) {
      const a=x/m, t=time;
      return m*ramp(.81,1.35,t)*(
        .022*sin(a*8+t*4.4)+.013*sin(a*14.5-t*6)+.009*cos(a*25+t*7.5)
        +.004*sin(a*42-t*9.5)+.002*cos(a*82+t*13));
    }
    function splash(x,y,phase,elapsed) {
      const size=ramp(0,.09,elapsed);
      c.save(); c.translate(x,y); c.scale(size*m,size*m);
      shine(0,0,.135,.064,'#11bdeaf5','#52dfff00');
      // Short-lived crowns of liquid ejected from the impact.
      for(let j=0;j<8;j++){
        const p=drops[j+8], v=(time*2.53+p.v+phase)%1;
        const dx=(j%2?1:-1)*(.034+.11*p.b)*(.25+.75*v);
        const dy=-(.06+.05*p.a)*4*v*(1-v);
        c.beginPath(); c.moveTo(dx*.27,.006);
        c.quadraticCurveTo(dx*.55,dy*.94,dx,dy);
        c.quadraticCurveTo(dx*.65,dy*.97,dx*.72,0);
        c.fillStyle=j%2?'#40bee6b4':'#81ecffc1'; c.fill();
        c.drawImage(bead,dx-.006,dy-.006,.012,.012);
      }
      for (let j=0;j<2;j++) {
        c.beginPath();
        for (let i=j;i<86;i+=2) {
          const p=drops[i], t=(time*2.35+p.a+phase)%1;
          const dx=(p.b-.5)*.35*t, dy=-4*(.02+.1*p.v*p.v)*t*(1-t);
          const r=.0013+.006*p.size*(1-t);
          c.moveTo(dx+r,dy); c.arc(dx,dy,r,0,2*PI);
        }
        c.fillStyle=j?'#acefffee':'#34b9e9aa'; c.fill();
      }
      c.restore();
    }
    // Air dragged below the surface travels down with the stream, slows,
    // then fans out and rises. Surface clipping hides the tops of the plumes.
    function entrainedAir({x,y,phase,power,dir}) {
      c.save(); c.globalAlpha=power;
      shine(x,y,.085*m,.17*m,'#d7ffffc8','#5aefff00');
      for(let j=0;j<5;j++){
        const age=(time*1.52+j/5+phase)%1;
        const radius=m*(.056+.045*age);
        c.globalAlpha=power*(1-age)*.79;
        const px=x+m*dir*(age*.084+.013*sin(time*14+phase+age*7));
        c.drawImage(foam,px-radius*.5,y+age*m*.17-radius*.46,radius,radius*1.14);
      }
      c.globalAlpha=power;
      c.beginPath();
      for (let i=0;i<53;i++) {
        const p=drops[i], age=(time*1.36+p.a+phase)%1;
        const px=x+m*(dir*.09*age+(p.b-.5)*(.057+.16*age));
        const py=y+m*(.27+.38*p.v)*age*(1-age);
        const r=m*(.0007+p.size*.004);
        if(p.size>.6) c.drawImage(bead,px-2*r,py-2*r,4*r,4*r);
        c.moveTo(px+r,py); c.arc(px,py,r,0,PI*2);
      }
      c.fillStyle='#edffff99'; c.fill();
      c.restore();
    }
    function froth({x,phase,power}) {
      // Froth separates from the breaking plume and follows the current.
      for(let i=0;i<14;i++){
        const p=drops[i+2], a=(phase+time*(.94+.23*p.v)+p.b)%1;
        const px=x+(i%2?1:-1)*m*(.015+.21*a)*(.58+p.v*.52);
        const py=level+swell(px)-m*(.009+.027*(1-a)*p.size);
        const radius=m*(.036+.06*p.v);
        const height=radius*(.21+.53*(1-a));
        c.globalAlpha=power*(1-a*a)*.97;
        c.drawImage(foam,px-radius*.5,py-height*.57,radius,height);
      }
      c.globalAlpha=1;
    }

    // An angled view through the moving waterline: a rear swell and a
    // foreground lip reflect different parts of the sky.
    function pool() {
      const t=time, y=level;
      const extent=ramp(.81,1.11,t), fade=ramp(3.35,4.48,t);
      const surf=[], back=[], lip=[], glints=[], reflection=[];
      for(let i=0;i<=220;i++){
        const x=i*w/220, a=x/m;
        let z=y+swell(x);
        for(const impact of impacts){
          const d=Math.abs(impact.x-x)/m;
          if(d>.34)continue;
          z+=m*impact.power*exp(-d*11)*(.012*cos(d*96-t*16)+.009*sin(d*60-t*13));
        }
        const ripple=sin(a*23-t*5.7)+.42*cos(a*57+t*7.7);
        surf.push([x,z]);
        const span=extent*m*(.025+.015*sin(a*9-t*3)+.008*cos(a*19+t*6)+.003*ripple);
        back.push([x,z-span]);
        glints.push([x,z-span*(.61+.28*ripple)]);
        lip.push([x,z+extent*m*(.008+.005*cos(a*30+t*7)+.003*sin(a*87-t*9))]);
        reflection.push([x,z+extent*m*(.018+.016*sin(a*21-t*4.8)+.004*cos(a*59+t*7))]);
      }
      function band(a,b,fill){
        path(a);
        for(let i=b.length-1;i>=0;i--)c.lineTo(...b[i]);
        c.fillStyle=fill; c.fill();
      }
      // Only paint the thin band visible behind the front crest.
      band(back,lip,stops(c.createLinearGradient(0,y-.06*m,0,y+.045*m),[
        [0,'#dcfcff'],[.32,'#56e3fa'],[.54,'#0878ac'],[.67,'#b7ffff'],[.86,'#0ba2d2'],[1,'#d7ffff']
      ]));
      band(glints,back,'#b8ffff81');
      path(glints); c.strokeStyle='#e2ffffbd'; c.lineWidth=.0022*m; c.stroke();
      path(back); c.lineWidth=max(1,m*.002); c.strokeStyle='#279dcac7'; c.stroke();
      c.save();
      path(surf); c.lineTo(w,h); c.lineTo(0,h); c.closePath();
      c.clip();
      const top=y-.10*h, drift=w*.05*sin(t*1.27);
      c.drawImage(light,drift-.08*w,top,w*1.16,h*1.21);
      band(surf,reflection,'#00659a77');
      band(surf,lip,'#a4ffffa3');
      impacts.forEach(entrainedAir);
      if (y>-.12*m) {
        // Quivering caustic streaks just beneath the surface.
        c.beginPath();
        for(let i=0;i<120;i++) {
          const p=drops[i], x=p.a*w+.017*m*sin(3*t+p.phase);
          const z=y+swell(x)+m*(.007+.085*p.size);
          const extent=m*(.003+.026*p.v), k=sin(p.phase+7*t);
          c.moveTo(x-extent,z);
          c.quadraticCurveTo(x,z+m*.012*k,x+extent,z);
          c.quadraticCurveTo(x,z+m*(.012*k+.005*p.b),x-extent,z);
        }
        c.fillStyle='#b5ffff78'; c.fill();
      }
      for(const p of drops) {
        const z=1-((p.b+t*(.065+.18*p.v))%1);
        const x=p.a*w+sin(t*3+p.phase)*.015*m;
        const rad=m*(.0013+.0075*p.size);
        if (h*z<y-.055*m) continue;
        c.globalAlpha=.35+p.v*.58;
        c.drawImage(bead,x-rad,h*z-rad,2*rad,2*rad);
      }
      c.globalAlpha=1;
      if(fade>0) {
        c.globalAlpha=fade*.78;
        c.fillStyle=stops(c.createLinearGradient(0,0,0,h),[[0,'#04769d'],[1,'#001c37']]);
        c.fillRect(0,0,w,h);
      }
      c.restore();
      path(lip); c.strokeStyle='#037fab90'; c.lineWidth=.003*m; c.stroke();
      path(surf); c.strokeStyle='#d9ffff'; c.lineWidth=.0037*m; c.stroke();
      // Tiny catches of white light on the steep side of moving waves.
      for(let j=1;j<surf.length-1;j++){
        const [x,z]=surf[j], slope=surf[j-1][1]-z;
        if(slope<.0026*m || (j%3===0))continue;
        const k=sin(j*3.1+t*5);
        c.fillStyle=k>0?'#ffffffea':'#b4ffff99';
        c.fillRect(x,z-.003*m,m*(.002+.012*k),.0025*m);
      }
      impacts.forEach(froth);
    }
    function draw(t) {
      time=t;
      const volume=clamp((t-.81)/3.36);
      level=h*(1-1.10*volume*(.59+.41*volume));
      impacts.length=0;
      c.fillStyle='#fff'; c.fillRect(0,0,w,min(h,max(0,level+.095*m)));
      for(const hole of corners){
        const age=t-hole.start;
        if(age<=0) continue;
        const x=m*.079, y=hole.bottom?h-.081*m:.081*m, r=.053*m;
        if(level<y-.29*m) continue;
        c.save();
        if(hole.right){ c.translate(w,0); c.scale(-1,1); }
        c.globalAlpha=ramp(-.29,-.06,(level-y)/m);
        breach(hole,x,y,age,r);
        c.globalAlpha=1;
        stream(hole,x,y,age-.12,r);
        splinters(hole,x,y,age,r);
        c.restore();
      }
      if(volume>0) pool();
    }
    return {canvas,resize,draw,destroy() {
      for(const img of [bead,light,...facets,foam,flowMap,...corners.map(h=>h.damage)]) if(img) img.width=img.height=0;
    }};
  }

  // Keep the high cost of the jets off the interaction thread. There is only
  // one in-flight frame. If rendering falls behind, skip to the latest time.
  if(typeof document==='undefined'){
    let water;
    self.onmessage=({data})=>{
      if(data.canvas)water=renderer(data.canvas);
      if(data.size)water.resize(...data.size);
      if(data.t!==undefined){
        water.draw(data.t);
        self.postMessage('painted');
      }
    };
    return;
  }
  const url=document.currentScript.src;
  window.createCyanWater=canvas=>{
    if(!canvas.transferControlToOffscreen || !window.Worker || location.protocol==='file:')return renderer(canvas);
    let worker,local,size,last=0,pending=false,queued=false,disposed=false;
    function fallback(){
      if(disposed||local)return;
      worker?.terminate();
      // A canvas cannot switch back to a main-thread context after a transfer.
      const copy=canvas.cloneNode();
      canvas.replaceWith(copy);
      local=renderer(copy);
      if(size){local.resize(...size);local.draw(last);}
    }
    function draw(t){
      last=t;
      if(local)return local.draw(t);
      if(pending){queued=true;return;}
      pending=true;
      worker.postMessage({t});
    }
    try{
      worker=new Worker(url);
      worker.onerror=fallback;
      worker.onmessage=()=>{
        pending=false;
        if(!disposed&&queued){queued=false;draw(last);}
      };
      const target=canvas.transferControlToOffscreen();
      worker.postMessage({canvas:target},[target]);
    }catch{fallback();}
    return {
      get canvas(){return local?local.canvas:canvas;},
      resize(...dimensions){
        size=dimensions;
        if(local)local.resize(...size);
        else worker.postMessage({size});
      },
      draw,
      destroy(){disposed=true;worker?.terminate();local?.destroy();}
    };
  };
})();
