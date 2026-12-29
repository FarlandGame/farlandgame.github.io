/*!           .              o
        .     _______   .  °
          ___/ ▀   ▀ \___         Farland_game  /  Bardiya Alizadeh
       ><___|   ▀▀▀   |__>        اینجا تهِ دریاست. امضام خیس شد :)
             \_______/     ·
*/
// One set of optical maps per palette. Nothing here retains a scene or its canvas.
(() => {
  'use strict';
  const {min,max,sin,cos,exp,PI,sqrt}=Math, tau=2*PI;
  const unit=t=>min(1,max(t,0));
  const ease=t=>unit(t)**2*(3-2*unit(t));
  function paint(size,fn) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    fn(c,size);
    return canvas;
  }
  function bubbleMap(hue){
    return paint(224,c=>{
      c.translate(112,112);
      c.scale(103,103);
      const g=c.createRadialGradient(.1,.11,.08,0,0,1);
      for(const [d,color] of [[0,'#000f2c13'],[.47,'#01173640'],[.70,hue+'35'],[.84,'#12345765'],
        [.91,hue+'8a'],[.945,'#001d3e8c'],[.975,hue+'97'],[.994,'#e5ffffce'],[1,'#23beff18']])
        g.addColorStop(d,color);
      c.fillStyle=g;
      c.beginPath();c.arc(0,0,1,0,tau);c.fill();
      function gleam(x,y,rx,ry,r,color,a,b,width){
        c.beginPath();c.ellipse(x,y,rx,ry,r,a,b);
        c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();
      }
      gleam(0,0,.967,.967,0,'#cdffffcc',3.3,4.87,.018);
      gleam(0,0,.94,.94,0,'#fefaff',3.58,4.10,.048);
      gleam(-.07,-.04,.87,.82,0,'#cdffffe8',3.89,4.32,.08);
      gleam(-.22,-.16,.52,.62,0,'#ffffff8a',3.87,4.2,.049);
      gleam(.02,.04,.89,.87,0,hue+'c9',.23,1.76,.04);
      gleam(.06,.03,.87,.89,0,'#ebffffcc',.60,1.16,.036);
      gleam(.07,.08,.82,.78,0,'#ffa8e6ab',.355,.75,.023);
      gleam(.04,0,.88,.90,0,'#f3ffff88',5.50,5.91,.013);
      const flash=c.createRadialGradient(-.62,-.69,0,-.62,-.69,.32);
      flash.addColorStop(0,'#fff');flash.addColorStop(.21,'#ffffffbf');flash.addColorStop(1,hue+'00');
      c.fillStyle=flash;c.fillRect(-1,-1,.76,.76);
      c.fillStyle='#fff';c.beginPath();c.arc(.77,.37,.036,0,tau);c.fill();
    });
  }
  // Focus the moving lattice of reflected light on each projected cube face.
  function net(points){
    // At a tile's centre, any point farther than the second closest plus
    // twice the tile radius cannot be in the closest pair anywhere inside.
    // The extra row on each edge covers the distortion outside [0,1].
    const cells=24,stride=cells+2;
    const neighbours=Array.from({length:stride*stride},(_,i)=>{
      const x=(i%stride-.5)/cells,y=(Math.floor(i/stride)-.5)/cells;
      const distance=p=>(x-p[0])**2+(y-p[1])**2;
      let a=Infinity,b=Infinity;
      for(const p of points){
        const d=distance(p);
        if(d<a){b=a;a=d;}
        else if(d<b)b=d;
      }
      const reach=(sqrt(b)+Math.SQRT2/cells)**2;
      return points.filter(p=>distance(p)<=reach);
    });
    return paint(340,(c,n)=>{
      const pixels=c.createImageData(n,n);
      for(let y=0;y<n;y++) for(let x=0;x<n;x++){
        const u=x/n+.018*sin(y*.054+x*.016),v=y/n+.015*sin(x*.073-y*.024);
        let d1=2,d2=2;
        const nearby=neighbours[(1+Math.floor(v*cells))*stride+1+Math.floor(u*cells)];
        for(let i=0;i<nearby.length;i++){
          const p=nearby[i];
          const d=(u-p[0])**2+(v-p[1])**2;
          if(d<d1){d2=d1;d1=d;}
          else if(d<d2)d2=d;
        }
        const k=(y*n+x)*4;
        const edge=(sqrt(d2)-sqrt(d1))*162;
        pixels.data[k]=220; pixels.data[k+1]=248; pixels.data[k+2]=255;
        pixels.data[k+3]=min(255,230*exp(-edge*2)+85*exp(-edge*.38)+49*exp(-edge*.08));
      }
      c.putImageData(pixels,0,0);
    });
  }
  let atlas;
  function optics(colors){
    const palette=colors.join();
    if(atlas?.palette===palette)return atlas;
    let seed=298571;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const points=Array.from({length:47},()=>[random(),random()]);
    const maps=['#74ddff',...colors].map(bubbleMap);
    const motes=Array.from({length:1460},()=>({x:random(),y:random(),q:random(),z:random(),a:random()*tau,b:random()}));
    let netMap;
    atlas={palette,maps,motes,caustic:()=>netMap??=net(points)};
    return atlas;
  }
  window.createCyanEffects=(c,colors)=>{
    const {caustic,maps,motes}=optics(colors);
    let w,h,m;
    function resize(width,height){
      w=width; h=height; m=min(w,h);
    }
    function bubble(x,y,r,alpha,idx=0,aspect=1){
      if(r<.36||alpha<.004||x<-r||y<-r||y>h+r||x>w+r)return;
      c.globalAlpha=unit(alpha);
      c.drawImage(maps[idx],x-r,y-r*aspect,r*2,r*2*aspect);
    }
    function glow(x,y,r,color,strength){
      if(strength<=0||r<.2)return;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#ffffff');g.addColorStop(.12,color+'df');g.addColorStop(.4,color+'56');g.addColorStop(1,color+'00');
      c.save();c.globalAlpha=unit(strength);c.globalCompositeOperation='lighter';
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
    }
    function ring(x,y,r,t,color){
      if(t<0||t>=1)return;
      c.save();
      c.globalCompositeOperation='lighter';
      for(let i=0;i<3;i++){
        c.globalAlpha=(1-t)**2*(.9-i*.24);
        c.strokeStyle=color;
        c.lineWidth=.4+2.7*(1-t);
        const size=r*(.25+.75*(1-(1-t)**2))*(1-i*.09);
        c.beginPath();
        for(let j=0;j<=110;j++){
          const a=tau*j/110;
          const radius=size*(1+.043*sin(8*a+8*t+i)+.021*cos(15*a-10*t));
          c.lineTo(x+radius*cos(a),y+radius*.86*sin(a));
        }
        c.stroke();
      }
      c.restore();
    }
    function sea(t,opacity,air){
      c.save();
      c.globalCompositeOperation='screen';
      // Suspended dust in separate currents, illuminated close to the surface.
      c.fillStyle='#91eaff';
      for(let i=0;i<255;i++){
        const p=motes[i],z=p.z**2;
        c.globalAlpha=opacity*(.12+.55*p.q)*(.63+.37*sin(p.a+t*1.6));
        const x=p.x*w+m*.028*sin(t*.4+p.a);
        const y=(1-((p.y+t*(.004+z*.022))%1))*h;
        c.beginPath();c.arc(x,y,.4+z*m*.0022,0,tau);c.fill();
      }
      if(air>0){
        c.globalCompositeOperation='source-over';
        for(let i=0;i<98;i++){
          const p=motes[i],v=(p.y+t*(.046+.115*p.q))%1;
          let x=w*(.053+.045*sin(v*4+p.a*.3+t*.52)+p.z*.054);
          if(i%2)x=w-x;
          bubble(x,h*(1-v),m*(.002+p.b**4*.016),opacity*air*(.24+p.q*.72),0,.92+sin(t*3+p.a)*.08);
        }
      }
      c.restore();
    }
    function glass(face,mid,time,amount,size){
      const p=face.points,top=face.n[1]>.6;
      c.save();
      c.beginPath();
      for(const a of p)c.lineTo(...a);
      c.closePath();
      c.clip();
      const f=mid[0]/size;
      const shade=c.createLinearGradient(mid[0],mid[1]-size*.53,mid[0],mid[1]+size*.53);
      shade.addColorStop(0,'#00dcff00');shade.addColorStop(.7,top?'#00142939':'#00062273');shade.addColorStop(1,'#000a2c2d');
      c.fillStyle=face.color;c.globalAlpha=.44*amount;
      c.fill();
      c.fillStyle=shade;c.globalAlpha=amount*.86;
      c.fill();
      const a=p[0],b=p[1],d=p[3];
      c.save();
      c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
      c.globalCompositeOperation='lighter';
      c.globalAlpha=amount*(top?.82:.53);
      c.drawImage(caustic(),-.93+.49*sin(f+time*.36),-.92+.51*cos(f*.6-time*.29),3.12,3.12);
      c.restore();
      c.globalCompositeOperation='screen';
      c.strokeStyle=face.color;
      c.lineWidth=size*.1;c.globalAlpha=amount*.29;c.stroke();
      c.lineWidth=size*.04;c.globalAlpha=amount*.60;c.stroke();
      c.strokeStyle=top?'#e4fdff':'#bcf4ff';c.lineWidth=max(1,size*.019);c.stroke();
      c.restore();
      if(top)glow(d[0],d[1],size*.245,'#b3f4ff',amount*(.39+.32*sin(time*2.7+f)));
    }
    function burst(x,y,r,t,id=0,wide=0){
      if(t<0||t>2.25)return;
      const color=id?colors[id-1]:'#6cefff';
      glow(x,y,r*2.2,color,exp(-8*t)*.86);
      ring(x,y,r*1.9,t/.53,color);
      c.save();
      for(let i=0;i<75;i++){
        const p=motes[i+id*81],age=t-p.z*.068;
        if(age<0)continue;
        const a=p.a;
        const offset=r*(.23+(1-exp(-age*5))*(.21+1.83*p.y));
        const drift=m*age**1.49*(.12+.36*p.b);
        const bx=x+wide*(p.x-.5)+cos(a)*offset+age*7*sin(age*6+p.a);
        const by=y+sin(a)*offset-drift;
        const rad=r*(.027+p.q**3*.23)*(1+.08*sin(age*11+p.a));
        bubble(bx,by,rad,1-ease((age-.19)/(1.09+p.x*.87)),i%4?id:0,.90+.12*cos(age*14+p.a));
      }
      c.restore();
    }
    function sweep(t){
      if(t<0||t>3.1)return;
      c.save();
      const flux=ease(t/.96)*(1-ease((t-1.11)/1.11));
      glow(w*.5,h*(1.55-t*.78),w*.78,'#379fcb',flux*.43);
      for(let i=0;i<motes.length;i++){
        const p=motes[i],z=i/motes.length;
        const v=(t-1.07*p.y-.23*p.x)/(1.07+.55*p.q-.36*z);
        if(v<0||v>1.17)continue;
        const bx=w*p.x+sin(7*v+p.a)*m*.042;
        const by=h*(1.13-1.36*v**1.27)+m*sin(p.a)*.035;
        const r=m*(.003+.031*z**2+.11*z**8)*(.24+.78*p.z);
        bubble(bx,by,r,.52+p.b*.48,0,.89+.12*sin(p.a+v*13));
      }
      c.restore();
    }
    function messenger(t,x,y,size){
      if(t<0||t>1.36)return;
      const u=unit(t/1.23);
      const tx=s=>x+(.54*w+size)*(1-s)**1.68;
      const ty=s=>y+sin(s*tau*1.14)*size*.3*(1-s)+size*.43*(1-s);
      const r=size*(.35+.65*ease(u))*(1+.035*sin(16*u)+.13*ease((u-.92)/.08));
      c.save();
      for(let i=0;i<48;i++){
        const p=motes[i],a=p.x*.48,s=u-a;
        if(s<0)continue;
        bubble(tx(s)+size*p.z,ty(s)-a*size*3*p.q,size*(.012+p.b**3*.067),(.5-a)*1.6);
      }
      glow(tx(u),ty(u),r*1.6,'#32daff',.37);
      bubble(tx(u),ty(u),r,1,0,1+.08*sin(18*u));
      c.restore();
    }
    function effervescence(y,width,t){
      c.save();
      const f=width*.51;
      for(let i=0;i<38;i++){
        const p=motes[i], u=(p.b+t*.57*(p.y+.6))%1;
        const x=w*.5+(i%2?1:-1)*f*(.93+p.x*.18+.036*sin(p.a+u*5));
        bubble(x,y+f*(.18-u*(.36+p.z*.21)),f*(.006+p.q**3*.035),sin(u*PI)*.88);
      }
      c.restore();
    }
    return {resize,glow,burst,messenger,sweep,glass,sea,bubble,effervescence,caustic};
  };
})();
