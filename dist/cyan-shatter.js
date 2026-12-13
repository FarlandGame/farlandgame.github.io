// Glass cells are clipped in object space, then carried by the current.
// All trajectories are evaluated at the supplied time so replays don't drift.
(() => {
  'use strict';
  const {min,max,sin,cos,abs,exp,hypot,PI} = Math, TAU=2*PI;
  const sat=v=>min(1,max(0,v));
  const smooth=v=>sat(v)**2*(3-2*sat(v));
  const mix=(a,b,u)=>a+(b-a)*u;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const unit=a=>a.map(v=>v/(hypot(...a)||1));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const rotate=(m,p)=>[dot(m[0],p),dot(m[1],p),dot(m[2],p)];
  function matrix([x,y,z]){
    const a=cos(x),b=sin(x),d=cos(y),e=sin(y),f=cos(z),g=sin(z);
    return [[d*f,b*e*f-a*g,a*e*f+b*g],[d*g,b*e*g+a*f,a*e*g-b*f],[-e,b*d,a*d]];
  }
  function centroid(verts){
    return [0,1,2].map(k=>verts.reduce((n,p)=>n+p[k],0)/verts.length);
  }
  function clip(polygon,n,d,cut){
    const out=[];
    let a=polygon[polygon.length-1],da=dot(a,n)-d;
    for(const b of polygon){
      const db=dot(b,n)-d;
      if((da<0)!==(db<0)){
        const p=a.map((v,k)=>mix(v,b[k],da/(da-db)));
        out.push(p);
        if(cut&&!cut.some(q=>hypot(...sub(p,q))<1e-6))cut.push(p);
      }
      if(db<0)out.push(b);
      a=b; da=db;
    }
    return out;
  }
  // Bisect the volume between each pair of seeds, including the newly
  // exposed fracture planes. Neighbouring fragments share the same edges.
  function cells(seeds,outer,solid){
    return seeds.map(seed=>{
      let faces=outer;
      for(const other of seeds){
        if(seed===other)continue;
        const normal=sub(other,seed), d=(dot(other,other)-dot(seed,seed))/2;
        const cut=solid?[]:null;
        faces=faces.map(f=>({...f,p:clip(f.p,normal,d,cut)})).filter(f=>f.p.length>2);
        if(cut&&cut.length>2){
          const n=unit(normal),center=centroid(cut),u=unit(sub(cut[0],center)),v=cross(n,u);
          const angle=p=>Math.atan2(dot(sub(p,center),v),dot(sub(p,center),u));
          faces.push({n,p:cut.sort((a,b)=>angle(a)-angle(b))});
        }
      }
      const center=centroid(faces.flatMap(f=>f.p));
      for(const f of faces)f.p=f.p.map(p=>sub(p,center));
      return {center,faces};
    });
  }
  function solidCells(rand){
    const shell=[];
    for(let i=0;i<3;i++)for(const sign of [-1,1]){
      const n=[0,0,0]; n[i]=sign;
      const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
        const v=n.map(x=>x*.5);v[(i+1)%3]=a*.5;v[(i+2)%3]=b*.5;return v;
      });
      shell.push({n,p,outer:true});
    }
    const seeds=Array.from({length:18},(_,i)=>[(i%3-1)*.34,(i%2-.5)*.51,(Math.floor(i/6)-1)*.34]
      .map(x=>x+(rand()-.5)*.27));
    return cells(seeds,shell,true);
  }
  function sheetCells(rand){
    // Trace the waist and rounded shoulders of the button's clear membrane.
    const rim=[[-.507,0],[-.496,-.055],[-.46,-.098],[-.4,-.127],[-.32,-.13],[-.24,-.125],
      [-.1,-.098],[0,-.086],[.1,-.096],[.24,-.125],[.32,-.133],[.4,-.126],[.46,-.1],[.5,-.05],[.513,0]];
    const p=[...rim,...rim.slice(1,-1).reverse().map(([x,y])=>[x,-y])].map(([x,y])=>[x,y,0]);
    return cells(Array.from({length:36},(_,i)=>[(i%12-5.5+rand()*.78-.39)*.08,
      (Math.floor(i/12)-1+rand()*.82-.41)*.074,0]),[{p}],false);
  }
  function palette(hex){
    const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    return Array.from({length:64},(_,i)=>{
      const k=(i-32)/32;
      return 'rgb('+rgb.map((v,j)=>Math.round(mix(v,k>0?[221,254,255][j]:[0,6,27][j],abs(k)))).join(',')+')';
    });
  }
  function path(c,p){
    c.beginPath();for(const a of p)c.lineTo(a[0],a[1]);c.closePath();
  }
  function stops(g,list){
    for(const [offset,color] of list)g.addColorStop(offset,color);
    return g;
  }
  function glint(c,x,y,size,alpha){
    if(alpha<.03||size<1)return;
    c.save();c.translate(x,y);c.rotate(-.27);c.scale(size,size);
    c.globalCompositeOperation='lighter';c.globalAlpha=sat(alpha);
    c.fillStyle=stops(c.createRadialGradient(0,0,0,0,0,1),[
      [0,'#ffffff'],[.11,'#ebffffda'],[.33,'#89e9ff60'],[1,'#58beff00']
    ]);
    for(let i=0;i<2;i++){
      c.save();c.scale(1,size>60?.064:.18);c.fillRect(-1,-1,2,2);c.restore();
      c.rotate(PI/2);
    }
    c.restore();
  }
  // The thicker film at the silhouette splits the white light into colours.
  function lens(c,x,y,r,squash,phase,hero){
    c.save();c.translate(x,y);c.scale(r,r*squash);
    const circle=(r,color,thickness,a=0,b=TAU)=>{
      c.beginPath();c.arc(0,0,r,a,b);
      if(thickness){c.strokeStyle=color;c.lineWidth=thickness;c.stroke()}
      else {c.fillStyle=color;c.fill()}
    };
    const sheen=stops(c.createRadialGradient(.035,.015,.1,0,0,1),[
      [0,'#0060a20b'],[.47,'#011e531a'],[.72,'#3fbffe23'],[.82,'#02205977'],
      [.886,'#24caff65'],[.938,'#000f3c73'],[.96,'#75eaff87'],[.985,'#e1ffffc9'],[1,'#23ddff4a']
    ]);
    circle(1,sheen);
    c.lineCap='round';
    if(hero){
      // Specular highlights stretch towards the silhouette. Animate the
      // internal ridges independently of the shape, like flowing soap film.
      const spectrum=['#7bfff9','#68beff','#a88afb','#ffafe6','#ffe996','#69ffff','#379aff','#a596ff','#ddffff'];
      for(let j=0;j<4;j++){
        const gradient=c.createConicGradient?.(phase*.42+j*.55,0,0);
        spectrum.forEach((v,i)=>gradient?.addColorStop(i/8,v));
        c.save();c.globalAlpha*=j===0?.85:.39;c.globalCompositeOperation='lighter';
        c.lineWidth=.016-j*.003;c.strokeStyle=gradient||'#69ffff';
        c.beginPath();
        for(let i=0;i<=144;i++){
          const a=i/144*TAU;
          const d=.955-j*.036+(.011+j*.006)*sin(phase+a*5+j)+.012*sin(a*8-phase);
          c.lineTo(d*cos(a),d*sin(a));
        }
        c.stroke();c.restore();
      }
      const reflected=stops(c.createLinearGradient(0,-1,0,-.41),[[0,'#ebffff80'],[.3,'#4ab6ff42'],[1,'#187fe800']]);
      c.beginPath();c.ellipse(0,-.6,.64,.31,-.18,0,TAU);c.fillStyle=reflected;c.fill();
      circle(.994,'#cfffff',.004,2.1,4.9);
      circle(.973,'#fff9ccae',.008,1.66,2.44);
      circle(.926,'#98d9ff8a',.023,4.5,5.25);
      circle(.84,'#69ffff83',.015,1.52,2.67);
      circle(.907,'#ffb3ea92',.023,.46,1.26);
      circle(.57,'#d7f4ff76',.016,3.98,4.37);
    }
    circle(.954,'#f1fffff5',hero?.022:.085,3.49,4.36);
    circle(.873,'#ceffffdf',hero?.041:.10,3.73,4.12);
    circle(.94,'#fbfff7f2',hero?.024:.085,.38,.98);
    circle(.868,'#a4faff9e',hero?.022:.065,1.06,1.48);
    c.fillStyle='#fff';c.beginPath();c.ellipse(-.62,-.592,.105,.038,-.85,0,TAU);c.fill();
    c.restore();
  }

  window.createCyanShatter=(c,fx,colors)=>{
    let state=86423;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const solid=solidCells(rand),sheet=sheetCells(rand);
    const tones=colors.map(palette);
    const particles=Array.from({length:420},()=>({
      a:rand()*TAU,r:rand(),q:rand(),v:rand(),z:rand(),phase:rand()*TAU,
      spin:[rand()*12-6,rand()*12-6,rand()*10-5]
    }));
    let w=1,h=1,m=1,texture,sourceLabel;
    const resize=(width,height)=>{w=width;h=height;m=min(w,h)};
    const surface=(width,height)=>{
      if(typeof OffscreenCanvas==='undefined')return null;
      const canvas=new OffscreenCanvas(width,height);
      return canvas.getContext('2d');
    };
    const bead=surface(112,112);
    if(bead)lens(bead,56,56,55,1,0,false);
    function bubble(x,y,r,alpha,aspect=1){
      if(r<.5||x<-r||y<-r||x>w+r||y>h+r||alpha<=.01)return;
      c.globalAlpha=sat(alpha);
      if(bead)c.drawImage(bead.canvas,x-r,y-r*aspect,r*2,r*2*aspect);
      else lens(c,x,y,r,aspect,0,false);
    }
    function trail(x,y,r,t,i,alpha){
      const p=particles[i],a=t*9+p.phase;
      bubble(x,y,r,alpha,1+.11*sin(a));
      for(let j=1;j<5;j++){
        const u=(t*2.7+j*.25+p.z)%1;
        bubble(x+r*sin(a+u*5)*.55,y+r*u*(2.5+p.v*4),r*(.2+.07*sin(j*6+p.a)),alpha*(1-u));
      }
      glint(c,x-r*.62,y-r*.75,r*.92,alpha*max(0,sin(a))**6);
    }
    function facet(points,n,outer,pal,r,opacity,flight){
      const light=n[1]*.81-n[0]*.39+n[2]*.43;
      const flash=max(0,n[2]*.892+n[1]*.4-n[0]*.204)**28;
      const fresnel=(1-n[2])**3;
      const k=32+light*13-(outer?3:9)+flash*14+fresnel*18;
      const shade=q=>pal[min(63,max(0,Math.round(k+q)))];
      const a=points[0],b=points[Math.floor(points.length/2)];
      const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
      stops(g,[[0,shade(11)],[.32,shade(-3)],[.68,shade(-8)],[.7,shade(-3)],[1,shade(7)]]);
      path(c,points);
      c.fillStyle=g;c.globalAlpha=opacity*(.94-.13*flight);c.fill();
      c.strokeStyle=shade(-14);c.lineWidth=max(.65,r*.025);c.globalAlpha=opacity*.64;c.stroke();
      const mid=centroid(points);
      for(let j=0;j<points.length;j++){
        const u=points[j],v=points[(j+1)%points.length];
        const bevel=sat(.3+((mid[1]-(u[1]+v[1])*.5)*2+(mid[0]-(u[0]+v[0])*.5))/max(1,r*.48));
        c.lineWidth=max(.45,r*.016);
        c.strokeStyle=bevel>.58?'#efffff':shade(19);
        c.globalAlpha=opacity*(.22+.72*bevel);
        c.beginPath();c.moveTo(u[0],u[1]);c.lineTo(v[0],v[1]);c.stroke();
      }
    }
    function cube(x,y,size,age,index,angle){
      if(age<0||age>2.25||!size)return;
      c.save();c.lineJoin='round';
      const base=matrix(angle), f=max(550,m*1.3);
      const fragments=solid.map((cell,j)=>{
        const id=index*solid.length+j,p=particles[id];
        const t=max(0,age-.025*p.r), flight=1-exp(-t*4.4);
        const q=rotate(base,cell.center), dir=unit(q);
        const kick=size*flight*(.72+1.06*p.v);
        const drift=m*t**1.55*(.10+.26*p.r);
        const z=q[2]*size+dir[2]*kick;
        const tx=x+size*q[0]+dir[0]*kick+size*.19*t*sin(t*4+p.phase);
        const ty=y-size*q[1]-dir[1]*kick-drift;
        return {tx,ty,z,t,flight,id,cell,p};
      }).sort((a,b)=>a.z-b.z);
      for(const {tx,ty,z,t,flight,id,cell,p} of fragments){
        if(ty<-size||tx<-size||tx>w+size)continue;
        const fade=smooth((t-.36-.39*p.q)/.45);
        const air=smooth((t-.36-.39*p.q)/.33);
        const radius=size*(.047+.135*p.v)*min(1.4,f/(f-z));
        if(fade<1){
          const spin=matrix(p.spin.map(v=>v*(t*.43+flight*.39)));
          const turn=vec=>rotate(spin,rotate(base,vec));
          const side=size*(1-.22*flight)*(1-fade*.93);
          for(const face of cell.faces){
            const n=turn(face.n);
            if(n[2]<.012)continue;
            const points=face.p.map(v=>{
              const a=turn(v),pers=side*f/max(.36*f,f-z-a[2]*side);
              return [tx+a[0]*pers,ty-a[1]*pers,0];
            });
            facet(points,n,face.outer,tones[index],side,1-fade,flight);
            if(n[2]>.84)glint(c,points[0][0],points[0][1],side*.19,(1-fade)*max(0,sin(p.a+t*14))**9);
          }
        }
        if(air>0)trail(tx,ty,radius*air,t,id,air*(1-smooth((t-1.28-p.q*.33)/.6)));
      }
      glint(c,x,y,size*1.25,exp(-8*age));
      c.restore();
    }

    function labelArt(ctx,capsule,label,dir){
      if(capsule?.naturalWidth){
        const ratio=capsule.naturalHeight/capsule.naturalWidth;
        ctx.drawImage(capsule,-.52,-.52*ratio,1.04,1.04*ratio);
      }else{
        ctx.fillStyle='#03385b';ctx.fillRect(-.51,-.14,1.02,.28);
      }
      const fontSize=dir==='rtl'?68:/[а-я]|^Inicia/i.test(label)?47:58;
      ctx.save();ctx.scale(.001,.001);
      ctx.font='750 '+fontSize+'px Vazirmatn,system-ui,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=dir;
      const width=min(746,ctx.measureText(label).width);
      ctx.fillStyle='#fff';ctx.fillText(label,fontSize*.815,0,746);
      ctx.translate(-width*.5-fontSize*.31,0);ctx.scale(fontSize*.83,fontSize*.83);
      path(ctx,[[-.38,-.48],[.45,0],[-.38,.48]]);
      ctx.lineWidth=.105;ctx.lineJoin='round';ctx.strokeStyle='#fff';ctx.stroke();
      ctx.restore();
    }
    function button(x,y,width,age,capsule,label,dir){
      if(age<0||age>2.2)return;
      if(!texture||sourceLabel!==label){
        sourceLabel=label;texture=surface(1248,432);
        if(texture){
          texture.translate(624,216);texture.scale(1200,1200);
          labelArt(texture,capsule,label,dir);
        }
      }
      c.save();c.lineJoin='round';
      for(let j=0;j<sheet.length;j++){
        const {center:[u,v],faces}=sheet[j], id=160+j,p=particles[id];
        const t=max(0,age-.29*abs(u)-.022*p.q);
        const fly=1-exp(-t*4.4),fade=smooth((t-.25-p.q*.33)/.47);
        const a=Math.atan2(v*2,u)+.65*(p.v-.5);
        const d=fly*width*(.12+.25*p.z);
        const bx=x+width*(u+.045*t*sin(t*5+p.phase))+cos(a)*d;
        const by=y+width*v+sin(a)*d-m*t**1.32*(.13+.31*p.r);
        if(fade<1){
          const spin=matrix(p.spin.map(q=>q*(t*.55+fly*.22)));
          const s=width*(1-.1*fly)*(1-.84*fade);
          c.save();c.translate(bx,by);
          c.transform(spin[0][0]*s,spin[1][0]*s,spin[0][1]*s,spin[1][1]*s,0,0);
          path(c,faces[0].p);c.save();c.clip();c.translate(-u,-v);
          c.globalAlpha=1-fade;
          if(texture)c.drawImage(texture.canvas,-.52,-.18,1.04,.36);
          else labelArt(c,capsule,label,dir);
          c.restore();
          c.globalAlpha=fly*(1-fade)*.91;c.lineWidth=.0048;c.strokeStyle='#7ed7ff';c.stroke();
          c.lineWidth=.002;c.strokeStyle='#fff';c.stroke();
          c.globalAlpha=fly*(1-fade)*(.18+.58*(1-abs(spin[2][2]))**3);c.fillStyle='#76faff';c.fill();
          c.restore();
          glint(c,bx,by,width*.05,fly*(1-fade)*max(0,cos(p.phase+11*t))**5);
        }
        if(fade>0)trail(bx,by,width*(.009+.037*p.q)*fade,t,id,fade*(1-smooth((t-1.15-p.r*.31)/.53)));
      }
      glint(c,x,y,width*.46,exp(-age*8));
      c.restore();
    }

    function final(x,y,progress){
      if(progress<=0||progress>=1)return;
      const R=m*.342;
      c.save();
      if(progress<.56){
        const u=progress/.56,grow=smooth(u/.86);
        const r=R*(.02+.98*grow)*(1+.018*sin(u*11)+.09*smooth((u-.87)/.13));
        const cy=y+R*.38*(1-grow);
        const aspect=1+.09*sin(u*14)*(1-grow)+.018*cos(u*21);
        fx.glow(x,cy,r*1.52,'#00bcff',.25*grow);
        lens(c,x,cy,r,aspect,u*2,true);
        for(let i=0;i<49;i++){
          const p=particles[i],a=p.a+.25*u,d=r*(1.025+p.q*.51);
          bubble(x+d*cos(a),cy+d*sin(a),r*(.007+.041*p.z**3),grow*(.3+.6*p.v));
        }
        for(let i=0;i<5;i++){
          const a=[3.78,4.38,.64,1.87,5.56][i]+sin(4*u+i)*.093;
          const dx=x+r*.96*cos(a),dy=cy+r*.96*sin(a)*aspect;
          const strength=(.55+.45*sin(u*7+i*2.41))*grow;
          fx.glow(dx,dy,r*.29,'#80eaff',strength);
          glint(c,dx,dy,r*.31,strength);
        }
        fx.glow(x,cy,r*1.3,'#8deeff',smooth((u-.85)/.15)*.59);
      }else{
        const t=(progress-.56)/.44,dist=hypot(w,h)*.8;
        const impulse=1-exp(-t*7);
        fx.glow(x,y,R*(1.4+impulse),'#b2f6ff',exp(-8*t));
        glint(c,x,y,R*1.35,.72*exp(-16*t));
        // A retracting liquid rim: bridges between neighbouring jets thin,
        // break, and finally disperse into bright, fast-moving beads.
        const count=51;
        for(let i=0;i<count;i++){
          const p=particles[i],a=TAU*(i+p.v*.65)/count;
          const start=a+.09*sin(p.a+t*7)*impulse;
          const base=R*(1.065+p.z*.085)+dist*t*(.21+p.r*.25);
          const tip=base+dist*(.17+.54*p.q)*impulse*(.35+t);
          const length=tip-base;
          const thickness=R*(.013+.044*p.v)*(1-smooth(t/.68));
          const bend=R*.31*sin(p.phase+t*4)*impulse;
          const fade=1-smooth((t-p.v*.2)/.47);
          c.save();c.translate(x,y);c.rotate(start);
          if(fade>.01){
            c.globalAlpha=fade;
            const root=R*(.046+.041*p.r)*(1-smooth(t/.29));
            const g=c.createLinearGradient(base,0,tip,0);
            stops(g,[[0,'#0c80c748'],[.24,'#47dbffbf'],[.7,'#3fbcffa1'],[1,'#e6ffffdf']]);
            c.beginPath();c.moveTo(base,-root);
            c.bezierCurveTo(base+length*.19,-thickness,base+length*.58,bend-thickness*.28,tip,0);
            c.bezierCurveTo(base+length*.62,bend+thickness*.46,base+length*.22,thickness*.6,base,root);
            c.fillStyle=g;c.fill();
            c.lineWidth=max(.5,thickness*.16);c.strokeStyle=i%4?'#bff8ffab':'#ffbcedc7';c.stroke();
            bubble(tip,0,thickness*.77,fade);
          }
          c.restore();
        }
        for(let i=0;i<particles.length;i++){
          const p=particles[i],a=p.a+.14*cos(t*5+p.phase)*impulse;
          const u=sat((t-.043*p.q)*1.055);
          const d=R*(.83+.30*p.r)+dist*(u*.96+.34*impulse)*(.36+p.v);
          const dx=x+d*cos(a),dy=y+d*sin(a)-m*.16*u*u;
          const r=R*(.003+.093*p.z**6)*(.35+.65*impulse);
          const alpha=(1-smooth((u-.52)/.48))*(.4+.6*p.q);
          bubble(dx,dy,r,alpha,.98+.11*sin(p.a+u*19));
          if(i%6===0)glint(c,dx,dy,r*1.8+3,alpha);
        }
      }
      c.restore();
    }
    return {resize,cube,button,final};
  };
})();
