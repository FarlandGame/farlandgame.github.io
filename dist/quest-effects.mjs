const {min,max,hypot,cos,sin,PI,floor,ceil}=Math;
const unit=x=>max(0,min(1,x));
function fade(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
function wash(c,color,alpha){
  c.save();c.globalAlpha=unit(alpha);c.fillStyle=color;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
}
function surface(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
// Capture the actual last field frame once. Each cell erodes at the same
// instant its digit is released, in a ripple centred on the stranger.
export function makeEnding(canvas,mark,yes,reduced){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const snap=surface(w,h),sc=snap.getContext('2d'),pixels=c.getImageData(0,0,w,h);
  sc.putImageData(pixels,0,0);
  const cx=mark?.x??w*.5,cy=(mark?.y??h*.92)-.78*(mark?.h??h*.58);
  const cell=max(4,ceil(Math.sqrt(w*h/6300))),tiles=[],size=max(9,cell*1.7);
  const glyphs=surface(4*ceil(size),ceil(size*1.4)),g=glyphs.getContext('2d');
  let seed=88371,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  if(yes&&!reduced){
    g.textBaseline='top';g.font='bold '+floor(size)+'px monospace';
    for(let k=0;k<4;k++){
      g.fillStyle=k<2?'#ffecbf':'#e197ff';g.fillText(k%2?'0':'1',k*ceil(size),0)
    }
    for(let y=0;y<h;y+=cell)for(let x=0;x<w;x+=cell){
      const i=(x+y*w)*4,dx=(x-cx)/w,dy=(y-cy)/h;
      const start=hypot(dx,dy)*1.65+rand()*.36+.08*sin(dx*24-12*dy);
      tiles.push({x,y,start,dx:dx*.28+rand()*.17-.02,dy:dy*.2-rand()*.32-.11,
        life:.58+.72*rand(),n:rand()*10,g:(rand()<.5?0:1)+(pixels.data[i+1]<120?2:0)})
    }
    tiles.sort((a,b)=>a.start-b.start)
  }
  const attack=!yes&&!reduced?breach(c,snap,mark,w,h,rand):null;
  let cursor=0;
  return function draw(t){
    const W=canvas.width,H=canvas.height;
    c.save();c.setTransform(W/w,0,0,H/h,0,0);
    if(reduced){
      c.drawImage(snap,0,0);c.fillStyle='black';c.globalAlpha=fade(.04,yes?2.3:.77,t);c.fillRect(0,0,w,h)
    }else if(yes){
      sc.fillStyle='black';
      while(cursor<tiles.length&&tiles[cursor].start<=t){
        const a=tiles[cursor++];sc.fillRect(a.x,a.y,cell,cell)
      }
      c.drawImage(snap,0,0);
      for(let j=0;j<cursor;j++){
        const a=tiles[j],p=(t-a.start)/a.life;
        if(p>=1)continue;
        const k=p*p,s=size*(1-.68*k),sx=a.x+a.dx*k*w+sin(p*8+a.n)*p*cell*3;
        c.globalAlpha=(1-k)*.95;
        c.drawImage(glyphs,a.g*ceil(size),0,ceil(size),glyphs.height,sx,a.y+a.dy*k*h,s,s*1.4)
      }
      c.globalAlpha=fade(2.26,3,t);c.fillStyle='black';c.fillRect(0,0,w,h)
    }else{
      attack(t)
    }
    c.restore()
  }
}
export function curtain(canvas,color,alpha){if(alpha>0)wash(canvas.getContext('2d'),color,alpha)}

// The visitor is looking into the front face of the same eight-unit head.
// Rise from the meadow at the original scale, then pull the lens toward
// the mask. Only the surrounding meadow is a captured frame.
function breach(c,snap,mark,w,h,rand){
 const {abs,pow}=Math;
 const start=mark?.h||h*.58;
 const ax=mark?.x??w*.5,ay=(mark?.y??h*.92)-start*28/33;
 const lens=min(w,h),scale0=start/33;
 function poly(g,col,...pts){
  g.beginPath();
  for(const a of pts)g.lineTo(...a);
  g.closePath();g.fillStyle=col;g.fill()
 }
 function paint(g,col,x,y,u,v){g.fillStyle=col;g.fillRect(x,y,u,v)}
 function gradient(g,x,y,u,v,...stops){
  const k=g.createLinearGradient(x,y,u,v);
  stops.forEach((v,i)=>k.addColorStop(i/(stops.length-1),v));return k
 }
 function line(g,col,px,x,y,u,v){
  g.strokeStyle=col;g.lineWidth=px;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 function light(g,x,y,r,s,col){
  g.save();g.translate(x,y);g.scale(r,s);
  const a=g.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');
  paint(g,a,-1,-1,2,2);g.restore()
 }
 // One reusable obsidian plate. Fine roughness and fracture lines stay
 // pinned to the mask instead of swimming over the image during impact.
 const face=surface(560,560),cavity=surface(436,192);
 function engrave(){
  const g=face.getContext('2d');g.scale(70,70);
  paint(g,'#010105',0,0,8,8);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const k=9+floor(rand()*9),v=k+(7-i)*1.6;
   const dark='rgb('+k+','+k+','+(k+3)+')',top='rgb('+v+','+v+','+(v+5)+')';
   paint(g,gradient(g,i,j,i+.8,j+.7,top,dark),i,j,.999,.996);
   line(g,'#aaa5bc25',.013,i,j,i+.95,j);
   line(g,'#a8adc313',.013,i,j,i,j+.95);
   line(g,'#0000006e',.015,i,j+.988,i+1,j+.988)
  }
  light(g,0,.2,6,6,'#7c7da14b');
  light(g,7.99,4,.72,7,'#b0213059');
  light(g,4,0,6,.47,'#dfe2ff49');
  for(let i=0;i<1260;i++){
   const x=rand()*8,y=rand()*8,t=rand()**3*.25;
   line(g,i%3?'#01010a42':'#cbcbec21',.003+rand()*.019,x,y,x+t*.42,y-t)
  }
  function crack(x,y,a,n){
   for(let j=0;j<n;j++){
    const r=rand()*.186+.037;
    a+=rand()*1.5-.75;
    const u=x+cos(a)*r,v=y+sin(a)*r;
    line(g,'#a7a5c144',.014,x,y-.016,u,v-.016);
    line(g,'#000109c8',.008+.017*j/n,x,y,u,v);
    if(n>8&&rand()<.16)crack(x,y,a+1.35,6);
    x=u;y=v
   }
  }
  for(let i=0;i<24;i++)crack(1+rand()*6,i%2?2:5.7,i%2?-1.57:1.55,9+floor(rand()*19));
  for(let i=0;i<8;i++){
   const m=1+rand()*.004;
   line(g,'#d4d7f0a8',.019,i,0,i+m,0);
   line(g,'#9b3c55ae',.023,8,i,8,i+m)
  }
  const b=cavity.getContext('2d');
  paint(b,'#030005',0,0,436,192);
  light(b,218,101,315,95,'#82041665');
  for(let k=0;k<8;k++){
   const f=1-.108*k;
   b.save();b.translate(218,96);b.scale(f,f);
   b.strokeStyle='rgba(167,20,37,'+(.58-.066*k)+')';b.lineWidth=3;
   for(let j=0;j<35;j++){
    const xx=-200+j*11.4,yy=abs(xx)<103?95:-8;
    const a=rand()**3*16+3,d=(1-k/8)**2;
    paint(b,'rgba(250,193,160,'+(.38*d)+')',xx,-94,4,a);
    paint(b,'rgba(250,193,160,'+(.33*d)+')',xx,yy-a,4,a)
   }
   b.beginPath();b.moveTo(-215,-94);for(const y of [[215,-94],[215,-9],[106,-9],[106,95],[-106,95],[-106,-9],[-215,-9]])b.lineTo(...y);
   b.closePath();b.stroke();b.restore()
  }
  light(b,219,94,159,80,'#000108ed')
 }
 const debris=Array.from({length:118},(_,i)=>[rand()*PI*2,rand(),rand(),rand(),i%3]);
 const slivers=Array.from({length:41},()=>[rand(),rand(),rand()]);
 let ready=false;
 function body(s,pitch,sweep){
  // Box construction in head coordinates. Bring each shoulder forward
  // separately so that the hands overtake the original camera plane.
  poly(c,gradient(c,-4,4,4,5,'#4e4356','#06060b','#14121a','#762437'),[-4,3.8],[3.86,3.8],[3.83,16],[-3.9,16]);
  c.save();
  c.beginPath();c.rect(-4,4,8,12);c.clip();c.globalAlpha=.52;
  c.drawImage(face,-4,4,8,12);c.restore();
  const white=gradient(c,-3,6,0,10,'#b7b7c8','#fdfdfa','#bab5bf');
  c.fillStyle=white;c.fillRect(-3,6,2,9);c.fillRect(-1.01,6,4.01,2);c.fillRect(-1.01,9,3.01,1);
  c.save();c.globalAlpha=.51*fade(.16,.42,s);
  paint(c,gradient(c,0,5,0,11,'#3c101fee','#14061866','#08070cff'),-3.86,5,7.64,11);c.restore();
  for(let i of [-1,1]){
   c.save();c.scale(i,1);
   const p=fade(.06,.43,s+i*.024),q=fade(.37,.57,s-i*.065);
   const y=4.16-.48*p,x=4+pitch*.18*i;
   const u=4.9+1.34*p-.83*q,v=15.8-14.2*p-q*.91+1.13*sweep*i;
   const d=4+3.33*p;
   poly(c,gradient(c,x,4,u+d,4,'#05050b','#17131c','#62192b'),[x,y],[x+3.94,y-.17],[u+d,v],[u,v]);
   poly(c,'#060408',[x,y],[u,v],[u-.87*p,v+d*p*.51],[x-.2,y+2]);
   poly(c,i>0?'#ab4550':'#b0a7cb',[x-.06,y-.044],[x+3.92,y-.23],[x+3.9,y-.12],[x,y+.05]);
   if(p>.12){
    const dh=d*p**3*.74;
    poly(c,gradient(c,u,v-dh,u+d,v,'#12101b','#322631','#100c12'),[u,v-dh],[u+d,v-.2-dh],[u+d,v],[u,v+.25]);
    line(c,i>0?'#f2334b':'#b5bad5',.06,u,v-dh,u+d,v-.2-dh);
    poly(c,gradient(c,u,v,u,v+dh*.53,'#bfbdc6','#4b4458','#271727'),[u,v+.25],[u+d,v],[u+d-1,v+dh*.33],[u+.31,v+dh*.55])
   }
   c.restore()
  }
  c.save();
  c.scale(1,1-.16*pitch);c.translate(0,-.52*pitch);
  light(c,0,4.4,6,1.98,'#030006ee');c.restore()
 }
 function eye(t,d,u){
  if(!u){paint(c,'white',d*2-1,-2,2,1);return}
  c.save();c.translate(d*2,-1.5);
  light(c,0,0,1.95,1.42,'#010103e0');
  // Recesses cut to the exact 2×1 texel eye sockets of the skin.
  paint(c,'#000006',-1.09,-.6,2.18,1.25);
  line(c,'#969ab2',.034,-1.05,.59,1.05,.59);
  light(c,0,.1,1.93,1.05,'#e411273b');
  paint(c,gradient(c,0,-.5,0,.5,'#190514','#b99495','#fff7db','#f9f4dc','#2c111b'),-1,-.5,2,1);
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1);
   for(let i=0;i<9;i++){
    let a=1,j=(i-4)*.123;
    for(let n=0;n<6;n++){
     const end=a-.054-.035*sin(i*11+n),p=j+.047*cos(i*71+n*3.1);
     line(c,'#8017286d',.009+(6-n)*.001,a,j,end,p);a=end;j=p
    }
   }
   c.restore()
  }
  c.save();c.beginPath();c.rect(-1,-.5,2,1);c.clip();
  const dart=-d*.24+.07*sin(33*t)+.18*(1-fade(.26,.41,t));
  c.translate(dart,.056*cos(t*19));
  c.globalAlpha*=u;
  const r=.655+.046*sin(t*16);
  const iris=c.createRadialGradient(0,0,0,0,0,r);
  ['#000001','#130307','#891020','#b12626','#460809','#030106'].forEach((col,i)=>iris.addColorStop(i/5,col));
  c.fillStyle=iris;c.beginPath();c.arc(0,0,r,0,2*PI);c.fill();
  for(let i=0;i<90;i++){
   const a=2*PI*i/90,p=sin(i*29),b=r*(.556+.16*p);
   line(c,i%5?'#16011294':'#fff0c251',.005+.019*(1+p),b*cos(a),b*sin(a),.92*r*cos(a),.92*r*sin(a))
  }
  const irisSize=r*(.45+.22*fade(.33,.51,t)-.34*fade(.55,.65,t));
  c.fillStyle='#020107';c.beginPath();c.arc(0,0,irisSize,0,2*PI);c.fill();
  paint(c,'#fffffff2',-.24,-.26,.113,.09);paint(c,'#fffada',-.09,-.26,.04,.09);
  paint(c,'#fc716b',.12,.217,.024,.021);
  c.restore();
  paint(c,gradient(c,0,-.5,0,.5,'#00000ce5','#2609124a','#fffded00','#1400071f','#140006bc'),-1,-.5,2,1);
  paint(c,gradient(c,-1,0,1,0,'#1b000cd8','#16061800','#1d081500','#150111c1'),-1,-.5,2,1);
  light(c,0,-.06,1.45,.27,'#fff5ee1a');
  c.restore()
 }
 function mouth(open){
  if(!open){paint(c,'white',-2,1,4,1);paint(c,'white',-1,2,2,1);return}
  c.save();c.translate(0,1);
  const depth=1.98+1.35*open,wide=2+.135*open;
  light(c,0,.6,3.2,2.4,'#000000ca');
  c.beginPath();c.rect(-wide,0,2*wide,depth*.53);c.rect(-1,depth*.47,2,.53*depth);c.clip();
  c.drawImage(cavity,-wide,0,2*wide,depth);
  const gape=fade(.06,.68,open);
  for(let i=0;i<30;i++){
   const x=(i/30-.5)*4.3,span=4.3/30;
   const height=abs(x+span*.5)<1?depth:depth*.53;
   const a=(.31+.096*sin(i*13.9)+.09*sin(16*i)+.083*sin(1.33*i))*(i%9===1?1.63:1);
   const b=.284+.126*cos(i*17);
   const top=a+(.6-a)*(1-gape),bt=b+(height*.61-b)*(1-gape);
   const q=x+.016*open,r=x+span-.005*open,dx=sin(i*47)*.039;
   const bone=i%5?'#f8eaca':'#b8a790';
   poly(c,gradient(c,0,0,0,top,'#180311','#712333',bone,'#ab9a8b'),[q,-.03],[r,-.03],[r-.025*open+dx,top-.021],[q+.01*open+dx,top]);
   poly(c,gradient(c,0,height,0,height-bt,'#190006','#8c3d41','#afa194',bone),[q,height],[r,height],[r-dx,height-bt+.04],[q+.018-dx,height-bt]);
   line(c,'#fff9e269',.011,q+.024,top*.34,q+dx+.035,top*.95);
   line(c,'#fff9e2b9',.011,q+.04,height-.42*bt,q+.049-dx,height-.95*bt);
  }
  if(open<.4){c.globalAlpha*=1-fade(0,.4,open);paint(c,'white',-2,0,4,depth)}
  c.restore()
 }
 return t=>{
  if(t>1.015){paint(c,'black',0,0,w,h);return}
  if(!ready){engrave();ready=true}
  if(t<=.035){c.drawImage(snap,0,0);return}
  const move=fade(.069,.406,t),rush=move**2.62,sweep=fade(.393,.6,t),bite=fade(.629,.786,t),voiding=fade(.855,1.015,t);
  const grow=.006+1.16*rush-.188*sweep+.267*bite;
  const s=scale0*(1-move)+max(.042*lens,lens*.124*grow)*move+scale0*move*(1-rush);
  const shake=17*pow(max(0,(t-.247)*4),1.2)*Math.exp(-5*abs(t-.39))+.68;
  const x=ax+(w*.5-ax)*move+sin(t*71)*shake*lens*.00093;
  const y=ay+(h*.436-ay)*move+.028*h*sin(t*12.7)*move+cos(t*98)*shake*lens*.00085;
  const yaw=.24*sin(t*10+1.55)*move+.052*sweep,roll=move*(.25*sin(t*13.1)-.059);
  const lean=fade(.035,.18,t),dark=fade(.015,.39,t);
  // All movement is anchored to the last projected eyes. Let the original
  // meadow flash through before the figure eclipses the frame.
  c.drawImage(snap,0,0);
  c.save();c.globalAlpha=dark*.95;paint(c,'#080207',0,0,w,h);c.restore();
  c.save();c.globalAlpha=lean;light(c,x,y,lens*.92,lens*.73,'#e30b32bd');c.restore();
  c.save();c.translate(x,y);c.rotate(roll);
  c.scale(s,s);
  body(t,move,sin(15*t));
  const perspective=1-.082*move,side=8*yaw,dy=.73*move+.28*sin(11*t)*move;
  const xmin=yaw>0?-4:4,rect=[xmin,-4],L=xmin*perspective-side;
  poly(c,gradient(c,L,0,xmin,1,'#da314a','#411123','#0b060d'),rect,[L,-4*perspective+dy],[L,4*perspective+dy],[xmin,4]);
  poly(c,'#0b070f',[-4,4],[4,4],[4*perspective-side,4*perspective+dy],[-4*perspective-side,4*perspective+dy]);
  c.transform(cos(yaw),-.057*yaw,sin(11*t)*.012*move,1,0,0);
  const split=fade(.222,.52,t)-.47*fade(.612,.719,t)+.47*fade(.753,.817,t);
  c.drawImage(face,-4,-4,8,8);
  if(split>0){
   const jaw=1.36*split;
   c.drawImage(face,0,472,560,88,-4,2.74+jaw*.74,8,1.258);
   for(const x0 of [-4,-3,2,3]){
    const z=(sin(x0*128)*.13+.165)*split;
    c.drawImage(face,(x0+4)*70,350,70,210,x0,1+z,.992,3)
   }
  }
  for(const d of [-1,1])eye(t,d,fade(.127,.33,t));
  mouth(split);
  c.restore();
  if(move>0){
   const spread=sin(PI*fade(.14,.66,t));
   for(const [a,d,n,l,kind] of debris){
    const p=(n+1.8*t)%1;
    const r=lens*(.164+.32*d+p**2*.81);
    const u=x+cos(a)*r,v=y+sin(a)*r;
    const f=lens*(.003+.013*p*d)*move;
    if(u<0||u>w||v<0||v>h)continue;
    c.save();c.translate(u,v);c.rotate(a+2.6*t*l);c.globalAlpha=min(1,(1-p)*3)*min(1,p*6)*(.35+spread*.65);
    const color=kind===1?'#db1537':kind===2?'#8f3951':'#13060f';
    paint(c,color,-f,-f*.56,2*f,f);paint(c,'#fff2eb91',-f,-f*.56,2*f,f*.087);c.restore()
   }
  }
  const staticBurst=sin(PI*fade(.28,.387,t))+sin(PI*fade(.774,.906,t));
  if(staticBurst>.12){
   c.save();c.globalAlpha*=.76*staticBurst;
   for(const [a,b,d] of slivers){
    const k=(b+t*.65)%1;
    paint(c,d>.45?'#06080b':'#fa263a',w*a,h*k,(d-.4)*.26*w,h*d*.009);
    paint(c,'#d4f4ff',w*a,h*k,w*.02*b,1)
   }
   c.restore()
  }
  if(voiding){c.globalAlpha=voiding;paint(c,'black',0,0,w,h)}
 }
}
