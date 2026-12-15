import {hearth} from './quest-fire.mjs?v=18';
// Chapter III. The path follows a fixed coordinate in the world. Only the
// camera and its depth planes move, so a rider can stop anywhere on it.
const { PI, sin, cos, floor, abs, min, max, sqrt, hypot, pow } = Math;
const cycle=PI*2;
const sat=x=>min(1,max(0,x)), mix=(a,b,k)=>a+(b-a)*k;
function ease(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function seed(x){return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)}
function surface(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  return a.getContext('2d',{willReadFrequently:true})
}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function poly(c,col,...v){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  c.fillStyle=col;c.fill()
}
function line(c,col,w,x,y,u,v){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function gradient(c,y,dy,...colors){
  const g=c.createLinearGradient(0,y,0,y+dy);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function light(c,col,x,y,w,h=w){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  rect(c,g,-1,-1,2,2);c.restore()
}
function star(c,x,y,s,col){
  rect(c,col,x-s*.5,y-s*.5,s,s);
  if(s>1.8){rect(c,col,x-.35,y-2.4*s,.7,4.8*s);rect(c,col,x-2.4*s,y-.35,4.8*s,.7)}
}
function* fir(n,slim){
  const c=surface(302,610),r=seed(n);
  c.translate(151,608);
  const shade=['#0e0b20','#121027','#191536','#28214c','#392d63','#655496','#af92d8'];
  poly(c,'#0a0717',-23,0,-9,-113,-1,-590,4,-542,10,-94,25,0);
  c.font='9px monospace';
  for(let i=0;i<134;i++){
    const y=-r()*530,x=(r()-.5)*18*(1+y/600)-3;
    c.fillStyle=shade[1+floor(r()*3)];c.fillText('0|1:'[i%4],x,y)
  }
  for(let j=0;j<25;j++){
    if(j%7===0)yield;
    const ratio=j/24,y=-580+ratio*468;
    for(let b=0;b<6;b++){
      const s=cos(2.4*b+j*.76),side=s<0?-1:1;
      const span=(slim?73:132)*(.09+.91*sqrt(ratio))*(.75+.25*r())*s;
      const sag=26+r()*54;
      const x0=4*sin(j*.21);
      const ink=shade[floor(r()*2)];
      poly(c,ink,x0,y-14,x0+span,y+sag,x0+span*.68,y+sag+15,x0,y+35);
      for(let i=0;i<10;i++){
        const p=r(),x=x0+span*p,ny=y+p*sag-10*sin(p*PI);
        const dy=9+r()*29,dx=(5+r()*20)*side;
        const index=floor(sat(.34*r()+.51*(1-p)+.11*(s>0)-.09*ratio)*5);
        line(c,shade[index],2.7,x,ny,x+dx,ny+dy);
        c.fillStyle=shade[index+1];
        c.fillText('/01\\i!:V'[floor(r()*8)],x+dx*.76-3,ny+dy*.83);
        if(i%4===1)c.fillText(s>0?'\\':'/',x+dx-4,ny+dy-8)
      }
    }
  }
  return c.canvas
}
function mist(){
  const c=surface(900,194),r=seed(33);
  for(let i=0;i<86;i++){
    const x=r()*620+140,y=r()*85+47;
    light(c,'#976bfd14',x,y,54+r()*85,19+r()*26)
  }
  return c.canvas
}
function sky(){
  const c=surface(1380,935),r=seed(579);
  for(let i=0;i<1350;i++){
    const x=r()*1380,y=r()*935;
    c.globalAlpha=.19+r()*.81;
    star(c,x,y,.54+pow(r(),7)*1.5,i%5?'#bfccff':'#ffe5c0')
  }
  c.font='10px monospace';c.textAlign='left';
  for(let i=0;i<172;i++){
    c.globalAlpha=.13+r()*.29;c.fillStyle='#d3d7ff';
    c.fillText('.01:+*'[i%6],r()*1370,r()*720)
  }
  return c.canvas
}
function* ridges(layer){
  const c=surface(1460,410),r=seed(4968+layer*73);
  const bg=['#2c2157','#21183e','#15132d'][layer];
  const top=['#513879','#382668','#282049'][layer];
  let drift=0;
  const heights=[];
  for(let i=0;i<365;i++){
    const a=i*cycle/365;
    drift=drift*.84+14*(r()-.5);
    heights[i]=floor(135+44*sin(a*2+layer*2)+24*sin(a*3-layer)+19*sin(a*7)+8*cos(a*19)+drift);
  }
  c.font='8px monospace';
  for(let i=0;i<365;i++){
    if(i%125===0)yield;
    const y=heights[i],x=i*4;
    rect(c,bg,x,y,4,410-y);
    const bright=y>heights[(i+361)%365];
    if(bright)rect(c,top,x,y,4,5+r()*40);
    for(let j=0;j<(layer===0?6:2);j++){
      c.fillStyle=bright?bg:top;
      c.fillText('./1:0'[floor(r()*5)],x,y+5+r()*61)
    }
    if(layer>0){
      const s=7+r()*(layer===2?88:29);
      for(let j=0;j<5;j++){
        const w=s*(.03+j*.024),y0=y-s+j*.18*s;
        poly(c,bg,x,y0,x+w,y0+s*.35,x-w,y0+s*.35)
      }
    }
  }
  return c.canvas
}
// The surface is shared by all four feet, bridge planks and the rider. The
// last few paces on both sides of the well are level for dismounting.
const length=6120,walk=1830,gateX=-1391,spanA=-1190,spanB=-330,span=spanB-spanA;
const brink=length+232;
function slope(u){
  if(u<0){
    if(u<spanA)return (sin((u-spanA)*.012)*9)*(1-ease(-1742,-1575,u));
    if(u<=spanB)return 40*(1-((u-spanA)/span*2-1)**2);
    return 24*ease(spanB,-125,u)
  }
  return (12*sin(u*.007)+24*cos(u*.0029)+9*sin(.0043*u))*ease(length-96,length-466,u)
}
function oval(c,color,x,y,w,h){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,cycle);c.fill()
}
function chain(c,color,width,x0,y0,x1,y1,sag,n){
  c.beginPath();
  for(let j=0;j<=n;j++){
    const k=j/n,x=mix(x0,x1,k),y=mix(y0,y1,k)+4*k*(1-k)*sag;
    if(j===0)c.moveTo(x,y);else c.lineTo(x,y)
  }
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function sconces(c,x,y){
  light(c,'#f769224f',x,y,75);
  rect(c,'#0c0b12',x-11,y-16,22,33);
  rect(c,'#9b723f',x-9,y-15,18,30);
  rect(c,'#ffab50',x-8,y-12,16,24);
  rect(c,'#fff5c3',x-5,y-11,10,21);
  poly(c,'#0d0d1e',x-16,y-14,x,y-30,x+16,y-14);
  poly(c,'#0d0d1e',x-14,y+14,x,y+24,x+14,y+14);
  line(c,'#deb47a',1.5,x,y-30,x+15,y-14);
  line(c,'#542814',1,x,y-14,x,y+13);
  light(c,'#ffb66582',x,y,33);
  light(c,'#ffdc9639',x,y,53,9)
}
function stonePost(c,r,x,y,width,height){
  const l=x-width*.5;
  rect(c,'#0b0918',l,y-height,width,height);
  for(let u=0;u<height;u+=16){
    const v=y-u-16;
    const cut=width*(.27+.42*r());
    for(let i=0;i<2;i++){
      const x0=i?l+cut:l,s=i?width-cut:cut;
      rect(c,['#211d36','#332e48','#151327','#29243d'][floor(r()*4)],x0+1,v+1,s-1,14);
      line(c,'#676082',1,x0+1,v,x0+s-3,v+.5);
      for(let j=0;j<7;j++){
        rect(c,j%2?'#131123':'#655b76',x0+r()*s,v+r()*14,1+r()*5,.6+r()*.9)
      }
    }
  }
  rect(c,'#06051ab3',l,y-height,width*.27,height);
  rect(c,'#b6b1d8b0',l+width-2,y-height,2,height);
  for(const v of [y-26,y-34,y-height+11,y-height]){
    rect(c,'#0d0a1b',l-5,v,width+10,8);rect(c,'#887253',l-5,v+1,width+10,2);
    for(let j=0;j<5;j++)rect(c,'#a9927c',l+j*width*.21,v+4,2,1.5)
  }
  rect(c,'#0b0715',l-6,y-14,width+12,16);
  rect(c,'#443851',l-7,y-16,width+14,5)
}
function gate(){
  const c=surface(514,433),r=seed(641);
  c.translate(257,384);c.lineJoin='round';
  const iron='#090918',bronze='#917455',gold='#fed897';
  // Separate stone piers and a forged crosspiece with two interwoven arcs.
  for(const side of [1,-1]){
    c.save();c.scale(side,1);
    stonePost(c,r,145,0,58,226);
    for(let j=0;j<5;j++){
      const y=-228-j*6;
      rect(c,iron,111+j*5,y,68-j*10,7);
      rect(c,j%2?'#514254':'#a98256',111+j*5,y,68-j*10,1.75)
    }
    poly(c,iron,133,-255,145,-296,157,-255);
    poly(c,bronze,145,-293,151,-259,145,-261);
    for(let j=0;j<=11;j++){
      const x=j*10+3,y=-292+71*(x/118)**1.7;
      line(c,iron,4.5,x,y+2,x,y-31);
      line(c,bronze,1.1,x+1,y+2,x+1,y-31);
      poly(c,iron,x-4,y-30,x,y-41,x+4,y-30)
    }
    for(const j of [0,1]){
      c.beginPath();c.moveTo(-4,-291-18*j);c.bezierCurveTo(56,-285-21*j,96,-232-27*j,132,-211-14*j);
      c.lineWidth=j?7:14;c.strokeStyle=iron;c.stroke();
      c.lineWidth=1.4;c.strokeStyle=bronze;c.stroke()
    }
    for(let j=0;j<4;j++){
      const x=24+j*22,y=-251+50*(j/4)**1.8;
      c.beginPath();c.moveTo(x+14,y-19);c.bezierCurveTo(x-23,y-37,x-11,y+8,x+4,y-3);
      c.quadraticCurveTo(x+12,y-15,x,y-12);c.lineWidth=3;c.strokeStyle=iron;c.stroke()
    }
    for(let j=0;j<5;j++){
      const y=-188+j*38;
      rect(c,iron,112,y,11,22);rect(c,bronze,111,y,14,2);
      oval(c,bronze,118,y+12,3.6,3.6)
    }
    // Cast-iron diamond on each pier, a lit lamp at its centre.
    poly(c,iron,145,-174,163,-121,145,-56,127,-121);
    poly(c,bronze,145,-167,159,-121,145,-63,131,-121);
    poly(c,iron,145,-156,156,-121,145,-74,134,-121);
    sconces(c,145,-116);light(c,'#de924744',145,-90,37,94);
    c.restore()
  }
  // The central emblem is a tiny keyhole in a brass rose.
  poly(c,iron,-6,-321,0,-363,6,-321);
  c.translate(0,-293);
  for(let i=0;i<16;i++){
    c.rotate(PI/8);poly(c,iron,-8,-23,0,-34,8,-23);
    oval(c,bronze,0,-28,1.5,1.5)
  }
  for(const [s,col] of [[26,iron],[24,bronze],[22,iron],[20,bronze],[16,iron]])oval(c,col,0,0,s,s);
  oval(c,gold,0,-5,5,5);poly(c,gold,-5,10,0,-5,5,10);
  light(c,'#f9a44375',0,0,38);
  const a=surface(138,302);a.translate(9,288);
  for(let i=0;i<=8;i++){
    const x=i*14.5,v=-190-53*pow(i/8,1.16);
    const w=i===0||i===8?9:5;
    rect(a,iron,x-.5*w,v,w,-v-4);
    rect(a,i%2?'#51415a':'#ae8251',x+.5*w-2,v,1.6,-v-7);
    poly(a,iron,x-7,v+2,x,v-21,x+7,v+2);
    poly(a,bronze,x,v-18,x+4,v-1,x,v);
    for(const y of [-30,-48,-113,v+17])oval(a,bronze,x,y,3,4);
    if(i===8)continue;
    for(const y of [-45,-145]){
      for(const s of [-1,1]){
        chain(a,iron,2,x,y,x+14.5,y,13*s,10)
      }
    }
    for(const y of [v+18,v+38]){
      line(a,iron,8,x,y,x+14.5,y-7);line(a,bronze,1.3,x,y-2,x+14.5,y-9)
    }
  }
  for(const y of [-14,-31,-114]){
    rect(a,iron,0,y,116,7);rect(a,bronze,0,y,116,1.5);
    for(let i=0;i<9;i++)oval(a,'#e9b672',i*14.5,y+3,1.5,1.5)
  }
  for(let i=0;i<2;i++){
    const x=34+i*52;
    for(const s of [-1,1]){
      a.beginPath();a.moveTo(x,-46);a.bezierCurveTo(x+14*s,-70,x+37*s,-96,x+13*s,-100);
      a.bezierCurveTo(x+3*s,-100,x,-79,x+16*s,-87);a.strokeStyle=iron;a.lineWidth=4;a.stroke();
      a.strokeStyle=bronze;a.lineWidth=1;a.stroke()
    }
  }
  a.beginPath();a.arc(116,-110,21,PI/2,1.5*PI);a.fillStyle=iron;a.fill();
  a.lineWidth=2;a.strokeStyle=bronze;a.stroke();
  return {frame:c.canvas,leaf:a.canvas}
}
function drawGate(c,g,t,x,y,p){
  c.save();c.translate(x,y-7);
  const open=ease(-.905,-.782,p),angle=open*1.51;
  const dx=cos(angle),dy=-sin(angle)*.45;
  light(c,'#ad6eeb7c',0,-138,221,192);
  light(c,'#fac16e3a',0,14,208,18);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.translate(-116,0);
    c.transform(dx,dy,0,1-.14*open,0,0);
    c.drawImage(g.leaf,-9,-288);
    c.restore()
  }
  c.drawImage(g.frame,-257,-384);
  light(c,'#fff3b3b3',0,-293,4+24*open,4+22*open);
  for(const side of [-1,1]){
    light(c,'#ff9d37a6',side*145,-116,62+sin(t*7+side)*4);
    if(open>0&&open<1)for(let j=0;j<14;j++){
      const f=(t*1.3+j*.31)%1;
      star(c,side*(111-28*f),-27-172*(j%4)/4+58*f*f,1+sin(f*3),'#ffd27b')
    }
  }
  c.restore()
}
// Three layers of the crossing. The planks and the rear load-bearing
// chains sit behind the traveller, the near guard rail passes in front.
function* crossing(){
  const r=seed(8201),a=surface(1100,646),b=surface(1100,420);
  const iron='#0b0919',rim='#826e9c';
  a.translate(120,330);b.translate(120,330);
  const rails=(c,y,sag,w=6)=>{
    chain(c,iron,w,0,y,span,y,sag,72);
    chain(c,rim,1.4,0,y-2,span,y-2,sag,72);
    for(let j=0;j<110;j++){
      const k=j/110,x=span*k,v=y+4*k*(1-k)*sag;
      c.save();c.translate(x,v);c.rotate(Math.atan(4*sag*(1-2*k)/span));
      if(j%2===0){
        oval(c,iron,0,0,6,4.5);
        line(c,'#ab8c73',1.5,-4,-3,4,-3)
      }else line(c,'#66546b',1.4,-3,-3,-3,2);
      c.restore()
    }
  };
  for(const side of [1,-1]){
    a.save();if(side<0){a.translate(span,0);a.scale(-1,1)}
    for(let j=0;j<26;j++){
      const x=r()*92-35,y=r()*210+26,s=r()*53+15;
      poly(a,j%2?'#0b081a':'#1b142e',x-s,y,x,y-9,x+5,y+3,x-s*.46,y+95,x-s,y+56);
      line(a,'#554276',1.7,x,y-9,x-s*.46,y+95)
    }
    stonePost(a,r,-7,-18,34,202);
    for(const x of [-9,12]){
      line(a,iron,8,x,-189,-102,-18);
      line(a,'#625577',1.5,x-3,-189,-105,-18)
    }
    for(let j=0;j<6;j++)rect(a,j%2?rim:iron,-26,-224+j*3,48,2);
    sconces(a,-3,-245);
    poly(a,iron,-62,2,80,15,0,101);
    for(let i=0;i<7;i++)line(a,i%2?'#44334d':'#231525',3,-45,18+i*7,42-i*6,20+i*7);
    line(a,'#6d4c61',2,0,84,64,14);
    a.restore()
  }
  yield;
  rails(a,-211,156,9);rails(a,-194,149);
  for(let i=1;i<24;i++){
    const q=i/24,x=span*q,bow=q*(1-q)*4;
    const y=-211+156*bow,v=40*bow;
    line(a,iron,3.6,x,y,x,v);
    line(a,'#9c8daa',1.1,x+1,y,x+1,v);
    for(const u of [y+14,v-21]){
      rect(a,iron,x-5,u,10,6);rect(a,'#9d805e',x-5,u+1,10,1)
    }
    if(i%5===2){
      line(a,iron,1.8,x,y,x,y+23);sconces(a,x,y+42);
      light(a,'#ffc16465',x,v,65,19)
    }
  }
  const count=38;
  for(let i=0;i<count;i++){
    const x=i/count*span,y=slope(spanA+x),s=span/count,dy=slope(spanA+x+s)-y;
    a.save();a.translate(x,y+(r()-.5)*3);a.transform(1,dy/s,.19,1,0,0);
    rect(a,'#120d1d',0,-16,s,48);
    rect(a,['#815967','#825454','#9a6756','#6a4354'][floor(r()*4)],1,-17,s-2,34);
    rect(a,'#352035',1,14,s-3,16);
    rect(a,'#bb8f66',1,14,s-3,1.8);
    rect(a,'#a88688',1,-17,s-2,1.5);
    for(let j=0;j<11;j++){
      const u=1+r()*(s-3),v=-17+r()*25;
      line(a,j%3?'#402137':'#fac59688',1.15,u,v,u+1,v+r()*13)
    }
    for(const y of [-9,7,19]){
      oval(a,iron,s*.5,y,2.6,1.8);
      rect(a,'#ba8660',s*.5-2,y-2,4,1)
    }
    a.restore()
  }
  yield;
  rails(a,29,41,9);rails(a,36,48);
  for(let j=1;j<12;j++){
    const x=j*span/12,v=slope(spanA+x);
    rect(b,iron,x-3,v-24,6,50);
    rect(b,'#805a56',x-2,v-21,1.5,34);
    oval(b,rim,x,v-22,2.4,2.4);
    chain(b,iron,2.8,x,v-18,x+span/12,slope(spanA+x+span/12)-18,17,9)
  }
  for(const x of [0,span]){
    rect(b,iron,x-7,-87,14,116);rect(b,'#815450',x-5,-85,3,75);
    for(const y of [-87,-84,-77,-26,19]){
      rect(b,'#342031',x-9,y,18,5);rect(b,'#ba8660',x-9,y,18,1.4)
    }
  }
  rails(b,-77,92,4);
  return {deck:a.canvas,rail:b.canvas}
}
// Chasms carved in layers. Pale falling streams make the scale readable.
function* gorge(){
  const c=surface(1200,860),r=seed(2273);
  c.translate(170,555);c.font='9px monospace';
  rect(c,gradient(c,-385,694,'#352b6000','#936aad33','#7854a8','#322659','#100f25','#070615'),0,-385,span,694);
  for(let layer=0;layer<3;layer++)for(const dir of [-1,1]){
    yield;
    c.save();if(dir===1){c.translate(span,0);c.scale(-1,1)}
    const w=[395,285,142][layer],shade=['#554683','#322752','#1a1534'][layer];
    for(let ix=w;ix>-158;){
      const y=-185-100*layer+.52*ix+sin(.031*ix)*22+33*r(),s=25+85*r();
      poly(c,shade,ix-s,y-25,ix,y,ix+6,y+63,ix+51,300,ix-s-16,300);
      poly(c,'#0d0b233f',ix-s,y,ix-32,y,ix-19,y+64,ix+16,300,ix-s,300);
      line(c,'#b993dd55',2,ix,y,ix+7,y+68);
      for(let i=0;i<42;i++){
        c.fillStyle=i%3?'#1510275e':'#ad85d748';
        c.fillText('/01!|'[i%5],ix-s*r(),y+310*r())
      }
      if(ix>=w-55&&layer<2){
        for(let j=0;j<26;j++){
          const x=ix+22*r()-19;
          line(c,'#d7d7ff42',.3+r()*2,x,y+4,x+25*r(),211)
        }
        light(c,'#c7cfff73',ix,51,48,156)
      }
      for(let j=0;j<15;j++){
        const x=ix-s*r(),v=y+(x-ix)*.28,h=36+94*r();
        for(let i=0;i<4;i++)poly(c,shade,x,v-h+i*h*.18,x-h*(.04+i*.033),v-h*.57+i*h*.18,x+h*(.04+i*.033),v-h*.57+i*h*.18)
      }
      ix-=s
    }
    c.restore()
  }
  light(c,'#8c78d69e',span*.5,75,550,112);
  rect(c,gradient(c,45,260,'#0c0a1800','#130e29dd','#090615'),0,45,span,260);
  c.globalCompositeOperation='destination-in';
  const fade=c.createLinearGradient(-170,0,1030,0);
  for(const [pos,col] of [[0,'#0000'],[.16,'#000'],[.84,'#000'],[1,'#0000']])fade.addColorStop(pos,col);
  rect(c,fade,-170,-555,1200,860);
  rect(c,gradient(c,-555,119,'#0000','#000'),-170,-555,1200,860);
  return c.canvas
}
// Pre-shade a real opening in the plateau. From this low viewpoint the
// forward lip masks the bottom of the well and only the far wall is lit.
function* stoneMouth(){
  const c=surface(1070,725),r=seed(101),rx=300,ry=151;
  c.translate(536,348);
  c.font='9px monospace';
  const bases=['#322842','#302b3b','#251f31','#4e3541','#292234','#272132'];
  for(let j=0;j<374;j++){
    const q=r()*cycle,k=1+.42*r(),x=rx*k*cos(q),y=ry*k*sin(q),s=1+r()*(j%5?7:26);
    poly(c,bases[j%6],x-s,y+2,x-6,y-s*.28,x+s,y,x+s*.5,y+s*.42);
    line(c,j%4?'#705056':'#b67964',1.5,x-s,y+2,x-6,y-s*.28)
  }
  light(c,'#26204cee',0,-12,478,310);
  oval(c,'#0b0716',0,0,rx+3,ry+2);
  c.save();c.beginPath();c.ellipse(0,0,rx,ry,0,0,cycle);c.clip();
  // Paint from the bottom up. Seams shift and the radius narrows deeper
  // into the shaft, with cold reflected light on the outermost courses.
  for(let layer=8;layer>=0;layer--){
    if(layer%3===0)yield;
    const rr=rx-(layer*layer*1.21+4*layer),dy=ry-7*layer;
    const y0=layer*24,tilt=-5*sin(layer);
    let a=PI-.78;
    while(a<cycle+.9){
      const end=a+.126+r()*.28,x=cos(a)*rr,y=y0+sin(a)*dy;
      const u=cos(end)*rr,v=y0+sin(end)*dy;
      const e=25+17*r(),k=12+9*r();
      poly(c,bases[floor(r()*6)],x-2,y,u+2,v,u-7,v+e*.55,u+tilt,v+e,x-tilt,y+e);
      poly(c,'#0c0a1dba',x+2,y,x+k,y+11,x+k+tilt,y+e*.81,x+tilt,y+e,x+1,y+e*.6);
      line(c,'#9a78af',1.5,x,y,u,v);
      line(c,'#090711',2,x,y,x+k,y+15);
      for(let j=0;j<21;j++){
        const p=r(),q=r(),nx=mix(x,u,p),ny=mix(y,v,p)+e*q;
        c.fillStyle=j%4?'#070616':'#806897';c.fillText('.01!|/'[j%6],nx,ny)
      }
      a=end
    }
    if(layer>1)oval(c,'#02021099',0,y0,rr-4,dy-5)
  }
  rect(c,gradient(c,-ry,ry*1.6,'#21092700','#151127b1','#070311e5','#010005'),-rx,-ry,rx*2,ry*2);
  light(c,'#000009',0,55,283,146);
  for(let i=0;i<35;i++){
    const x=r()*600-300,y=-ry*sqrt(1-x*x/90000),d=24+r()*69;
    chain(c,i%3?'#100d19':'#382434',1+r()*3,x,y,x+22*sin(i),y+d,10,8);
    for(let j=0;j<5;j++){
      const u=x+22*sin(i)*j/6,v=y+d*j/6+7;
      poly(c,'#181525',u,v,u+6,v+4,u+1,v+17)
    }
  }
  c.restore();
  for(let layer=2;layer>=0;layer--){
    yield;
    const s=1+layer*.105;
    let a=-PI;
    while(a<PI){
      const end=min(PI,a+.06+r()*.24),v=sin((a+end)*.5);
      const h=5+20*r()+layer*3+v*7,k=s+.084+r()*.082,sx=s-.03*r();
      const x=rx*cos(a)*sx,y=ry*sin(a)*sx,u=rx*cos(end)*sx,z=ry*sin(end)*sx;
      const X=rx*cos(a)*k,Y=ry*sin(a)*k,U=rx*cos(end)*k,Z=ry*sin(end)*k;
      const py=v>0?Y:y,pz=v>0?Z:z,px=v>0?X:x,pu=v>0?U:u;
      poly(c,v>0?'#0f0e1a':'#201323',px,py-3,pu,pz-3,pu-8,pz+h,px-2,py+h);
      poly(c,'#191420',x,y,u,z,U,Z,X,Y);
      const d=h*(.32+.06*r()),v0=(Y+Z)*.5-d+3;
      poly(c,bases[floor(r()*6)],x+1,y-d,u,z-d,U-4,Z-d,(X+U)*.5,v0,X+2,Y-d);
      poly(c,'#f09f7930',x,y-d,u,z-d,u-.23*(u-U),z-.23*(z-Z)-d,x-.4*(x-X),y-.4*(y-Y)-d);
      poly(c,'#201a27b0',X,Y-d,X,Y,X-13,Y+6,X-5,Y+2-d);
      const color=layer?'#79596b':'#b090c7';
      line(c,color,1.15,x,y-d,u,z-d);
      line(c,'#a57267',1.55,X,Y-d,(X+U)*.5,v0);
      for(let j=0;j<9;j++){
        const p=r(),q=r();
        rect(c,j%2?'#060417':'#a47e78',mix(mix(x,u,p),mix(X,U,p),q),mix(mix(y,z,p),mix(Y,Z,p),q)-d,1.2+r()*3,1.1)
      }
      a=end
    }
  }
  // A length of rusty chain attached to the back rim vanishes down the wall.
  const ax=135,ay=-147;
  poly(c,'#171323',ax-19,ay+9,ax-14,ay-51,ax+18,ay-54,ax+21,ay+13);
  line(c,'#a39082',2,ax-19,ay+9,ax-14,ay-51);line(c,'#ab9085',3,ax-14,ay-51,ax+18,ay-54);
  for(let j=0;j<4;j++)rect(c,j%2?'#996851':'#140f19',ax-21,ay-36+j*3,42,3);
  for(let j=0;j<22;j++){
    const a=j/22,x=ax-35*a,y=ay-28+j*12.3;
    c.globalAlpha=1-a*a;
    oval(c,'#050410',x,y,j%2?3:6,10);
    if(j%2===0)oval(c,'#4a3941',x,y,3,6);
    line(c,j%2?'#473336':'#967465',2,x-3,y-7,x-4,y+3);
    if(j%2===0)line(c,'#d0b29a',1.4,x-3,y-6,x+2,y-8)
  }
  c.globalAlpha=1;
  // The same root clusters and dim lamps can be seen after the camera
  // leans over the edge. Let a few twisted roots cross the old stonework.
  for(const [x,y,s] of [[-138,-53,.34],[98,-3,.19],[-37,26,.13]]){
    c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=.73;
    line(c,'#120c1a',3,0,-28,0,-163);sconces(c,0,0);
    light(c,'#e6934460',0,0,100);c.restore()
  }
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const z=side===1?-89:48;
    c.translate(280,z);
    for(let i=0;i<7;i++){
      const dx=-65-r()*117,dy=-12+r()*65;
      let x=98+r()*42,y=-55+r()*79;
      for(let j=1;j<=12;j++){
        const u=j/12,v=1-u,u1=dx*u+v*93+12*sin(i+u*8);
        const v1=dy+26*cos(i+u*4)-64*v+41*u*u+(r()-.5)*9;
        const width=(14+4*sin(i))*(1-u)+1;
        line(c,'#0d0711',width+1.5,x,y,u1,v1);
        line(c,i%2?'#372132':'#281b2b',width*.72,x,y,u1,v1);
        line(c,'#846274',1,x,y-width*.38,u1,v1-width*.38);
        if(j%4===3)line(c,'#24151a',1.4,u1,v1,u1-r()*49,v1+40*r());
        x=u1;y=v1
      }
    }
    c.restore()
  }
  // Luminescent mineral tufts around the old stone rim.
  for(let i=0;i<125;i++){
    const q=r()*cycle,k=1.2+r()*.23,x=rx*cos(q)*k,y=ry*sin(q)*k;
    if(sin(q)>.25&&i%5)continue;
    for(let j=0;j<8;j++){
      const h=9+r()*20,dx=r()*30-15;
      line(c,j%2?'#120c1b':'#393443',2,x,y,x+dx,y-h)
    }
    if(i%5!==1)continue;
    light(c,'#9188f36b',x,y-26,29);
    const col=i%3?'#8987ec':'#c4a2d3';
    for(const s of [1,-1]){
      line(c,'#4e439a',1.8,x,y,x+9*s,y-31);
      c.fillStyle=col;c.fillText('0',x+9*s-3,y-30)
    }
  }
  return c.canvas
}
function pit(c,art,x,y,dx,dy){
  const k=dx/600,m=dy/151;
  const cx=x+dx*.5;
  c.save();
  c.translate(cx,y);c.scale(k,m);
  c.drawImage(art,-536,-348);
  c.restore();
}
function fallingDust(c,t,x,y,dx,dy){
  const cx=x+dx*.5;
  // A slow rain of dust falling beyond the lip, never hovering above it.
  c.save();c.font='9px monospace';
  for(let i=0;i<54;i++){
    const a=(i*.317+t*(.16+.025*(i%7)))%1,u=sin(i*4.34);
    const x=cx+u*dx*.421*(1-a*.26)+sin(i+3*a)*5;
    const v=sqrt(1-u*u*.717);
    const sy=y+dy*(-v+.02+1.67*v*a*a);
    c.globalAlpha=.83*sin(PI*a)*(1-a*a);
    const color=i%3?'#ad99ff':'#dbc1a4';
    line(c,color,1.14,x,sy,x,sy+1.2+9*a*a);
    if(i%5===0){
      c.fillStyle=color;c.fillText('01'[i%2],x-2,sy-2);
      light(c,'#706af567',x,sy,9)
    }
  }
  c.restore()
}
function terrain(c,t,w,h,base,offset,path,lamp){
  const start=floor(-offset/64)*64,end=min(brink,w-offset+1);
  const fill=(u,v)=>{
    const a=max(start,u),b=min(end,v);
    if(a>b)return;
    rect(c,'#060413',offset+a,base+119,b-a,h);
    for(let x=a;x<b;){
      const sx=(x%1024+1024)%1024,n=min(64,b-x,1024-sx);
      const y=slope(x);
      c.save();c.transform(1,(slope(x+n)-y)/n,0,1,offset+x,base+y);
      c.drawImage(path,sx,0,n,390,0,-83,n+.65,390);
      c.restore();x+=n
    }
  };
  fill(start,spanA);fill(spanB,end);
  for(let n=0;n<8;n++){
    const u=365+n*718,x=offset+u;
    if(x<-100||x>w+100)continue;
    const v=base+slope(u);
    c.drawImage(lamp,x-86,v-193);
    light(c,'#fcb86455',x,v,84,11);
    light(c,'#ffab5d31',x,v-115,82+8*sin(t*6+n))
  }
}
// Perspective paving opens into a broad clearing before the shaft. The
// nearest stones are large enough to show natural cuts and worn runes.
function* plateau(){
  const c=surface(1800,938),r=seed(47711);
  c.translate(980,412);c.font='10px monospace';
  const colors=['#433340','#292438','#392735','#332b43','#453342','#312433','#241e31'];
  for(let j=0;j<155;j++){
    const x=r()*1550-835,v=-199+sin(x*.01)*18+r()*45,h=14+r()*63,w=19+r()*68;
    poly(c,'#17142b',x-w,v+64,x-w,v,x-w*.42,v-h,x+w*.34,v-h*.84,x+w,v+16,x+w,v+64);
    line(c,'#524564',1.5,x-w,v,x-w*.42,v-h);
    line(c,'#655778',1.5,x-w*.42,v-h,x+w*.34,v-h*.84)
  }
  rect(c,gradient(c,-219,672,'#1d1b3100','#554153','#533e47','#3c2539','#1b1626'),-980,-221,1800,740);
  let y=-221;
  for(let j=0;j<36;j++){
    if(j%3===0)yield;
    const s=8+(y+224)*.098;
    for(let x=-991;x<822;){
      const a=x+(1+r()*2)*s,b=y+(r()-.5)*s*.53;
      const d=s*(.92+r()*.27),u=x+.11*s,v=a-.25*s;
      const p=[x,b+s*.53,u,y+s*.07,x+.73*(a-x),y-.1*s,a,y+s*.21,a-.16*s,b+s*.78,v,y+d,x+s*.24,y+s];
      poly(c,'#161323',...p);
      // The slate edge follows the shape of the upper surface.
      c.save();c.translate(0,-s*.11);
      poly(c,colors[floor(r()*colors.length)],...p);
      for(let k=0;k<3;k++)
        line(c,k%2?'#604251':'#745665',1+s*.008,p[k*2],p[k*2+1],p[k*2+2],p[k*2+3]);
      if(r()<.16){
        const v0=x+(a-x)*.6;
        line(c,'#110f23',1.6,u,y,v0,y+s*.58);
        line(c,'#110f23',1,v0,y+s*.58,v,y+d)
      }
      for(let k=0;k<9;k++){
        rect(c,k%3?'#1b1423':'#675265',mix(u,v,r()),y+r()*s,.8+r()*4,s*.028)
      }
      c.restore();x=a
    }
    y+=s;if(y>530)break
  }
  rect(c,gradient(c,-220,685,'#110d204e','#2419290a','#24142512','#0c071ada'),-980,-220,1800,740);
  light(c,'#927df439',36,-88,520,255);
  yield;
  for(const [x,y,h,w] of [[-428,-156,136,43],[-233,-195,193,58],[52,-209,121,38],[290,-166,226,67],[471,-134,85,39]]){
    c.save();c.translate(x,y);c.rotate((r()-.5)*.22);
    light(c,'#060418ea',0,1,w*1.5,w*.4);
    poly(c,'#161425',-w*.55,0,-w*.49,-h*.8,-w*.37,-h,w*.34,-h*.93,w*.55,-h*.4,w*.49,0);
    poly(c,'#463753',-w*.55,0,-w*.49,-h*.8,-w*.37,-h,-w*.27,-h*.89,-w*.19,-h*.24,-w*.24,2);
    poly(c,'#897898',-w*.37,-h,w*.34,-h*.93,w*.21,-h*.86,-w*.27,-h*.89);
    for(let j=0;j<130;j++){
      const a=(r()-.5)*w,b=-r()*h*.86;
      rect(c,j%6?'#060314':'#594659',a,b,2,1+r()*8)
    }
    for(let j=0;j<6;j++){
      c.fillStyle=j===0?'#afa9e4':'#796ea5';
      c.fillText('010101'[j],0,-h*.72+10*j)
    }
    for(let j=0;j<29;j++){
      const x0=(r()-.5)*w*1.7,y0=8-16*r(),s=3+12*r();
      poly(c,'#181123',x0-s,y0,x0-3,y0-s*.75,x0+s,y0-2,x0+s*.6,y0+4);
      line(c,'#574b5d',1.4,x0-s,y0,x0-3,y0-s*.75)
    }
    c.restore()
  }
  yield;
  for(let i=0;i<490;i++){
    const a=r()*cycle,k=1.35+r()*1.67,x=300*k*cos(a),y=159*k*sin(a),s=(sin(i*61)+1.4)*((y+447)/70);
    if(y<-195)continue;
    poly(c,i%3?'#120d1c':'#2e1c28',x-s,y,x-s*.34,y-.6*s,x+.2*s,y-.64*s,x+s,y,x+s*.6,y+.35*s);
    line(c,'#66546a',1.8,x-s,y,x-s*.34,y-.6*s)
  }
  c.globalCompositeOperation='destination-in';
  const g=c.createLinearGradient(-970,0,-390,0);
  g.addColorStop(0,'#0000');g.addColorStop(1,'#000');rect(c,g,-980,-412,1800,938);
  rect(c,gradient(c,289,231,'#000','#0000'),-980,-412,1800,938);
  return c.canvas
}
function* crust(){
  const c=surface(1024,390),r=seed(1308);
  c.font='bold 10px monospace';
  rect(c,'#0a0819',0,70,1024,320);
  for(let i=0;i<1024;){
    if(i%8<2)yield;
    const w=8+r()*51,x=i,top=78+16*r();
    const col=['#151330','#15112b','#201a3f','#211737'][floor(r()*4)];
    const depth=42+r()*161;
    poly(c,col,x,top,x+w,top+7,x+w-14,top+depth*.62,x-4,top+depth,x-10,top+38);
    line(c,'#363052',2,x,top,x-8,top+depth*.68);
    for(let j=0;j<52;j++){
      const q=r(),v=x+r()*w-12*q;
      c.fillStyle=j%4?'#0c0919':'#33254d';c.fillText('|1:.0!/'[j%7],v,top+q*depth)
    }
    i+=w
  }
  rect(c,gradient(c,99,259,'#0d071a00','#080615da','#060413'),0,99,1024,290);
  rect(c,gradient(c,64,46,'#18182f','#33294d','#464365','#211e3d','#130f26'),0,64,1024,45);
  yield;
  for(let i=0;i<480;i++){
    const x=r()*1024,y=67+r()*35,ln=r()*18;
    rect(c,['#121129','#686a8b','#1f1c41','#504269'][i%4],x,y,ln,1+r()*2);
    c.fillStyle=['#8a739c','#150e25','#352b46','#696d94'][i%4];
    c.fillText(':-=;10'[i%6],x,y+6)
  }
  yield;
  for(let i=0;i<570;i++){
    const x=r()*1024,y=i%4?67+r()*9:108+r()*11,dy=6+r()*19;
    const s=sin(x*.037),dx=s*dy*.52+(r()-.5)*11;
    line(c,i%3?'#171234':'#32234a',2,x,y,x+dx,y-dy);
    c.fillStyle=['#6a5189','#3b4a73','#4e4e76'][i%3];
    c.fillText(s>0?'/':'\\',x+dx-3,y-dy+6);
    if(i%9===0){
      light(c,'#6b7eff6b',x+dx,y-dy,8);
      c.fillStyle=i%5?'#bbc9ff':'#ffbc85';c.fillText('01'[i%2],x+dx-3,y-dy+1)
    }
  }
  return c.canvas
}
function lantern(){
  const c=surface(172,177);
  light(c,'#ff9f5130',86,80,83);
  light(c,'#ff7e2c49',86,80,45);
  rect(c,'#14101e',82,95,7,81);
  for(let i=0;i<11;i++)rect(c,'#6a4d43',83,104+i*6,1+sin(i)*2+3,3);
  rect(c,'#14101e',74,63,24,33);
  rect(c,'#fd9945',76,67,20,25);
  rect(c,'#fff5b4',80,70,12,18);
  poly(c,'#150c1f',69,66,86,49,103,66);
  line(c,'#cb8e6a',1.7,86,49,103,66);
  light(c,'#fff695a7',86,79,19);
  light(c,'#ffac429f',86,80,12,70);
  return c.canvas
}
function lay(c,texture,width,shift,y,h){
  const w=texture.width;
  for(let x=-((shift%w+w)%w);x<width;x+=w)c.drawImage(texture,x,y,w,h)
}
// The cabin remains alight after control returns to the player. Reuse the
// heat field from the escape shot and supply a smaller group of emitters.
function ruin(cabin){
  const c=surface(790,658),r=seed(266),flame=hearth();
  c.translate(395,549);cabin?.outside?.(c,0,1);
  const fuel=[[-139,-46,39,182],[137,-49,43,207],[0,-90,51,164]];
  for(let j=0;j<13;j++){
    const x=-213+36*j;
    fuel.push([x,-7,44,56+r()*135],[x,-162,44,70+r()*140]);
    if(j%2)fuel.push([x,-319,83,156+r()*150])
  }
  let frame=-1,fire;
  return function burning(ctx,t,x,y,k){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    light(ctx,'#ff480a8c',-40,-314,625);
    ctx.drawImage(c.canvas,-395,-549);
    if(frame!==floor(t*22)){
      fire=flame(t,fuel);
      frame=floor(t*22)
    }
    ctx.drawImage(fire,-343,-718);
    ctx.globalCompositeOperation='lighter';
    light(ctx,'#ff5d0e78',-50,-166,308);
    light(ctx,'#ff340c66',-120,-213,216+23*sin(t*6));
    ctx.font='bold 10px monospace';
    for(let i=0;i<46;i++){
      const u=(t*(.38+.06*(i%7))+i*.3754)%1;
      const x=sin(i*12.98)*(181+50*u)+u*100+24*sin(i+u*7);
      const y=-111-u*(328+(i%4)*63);
      ctx.globalAlpha=(1-u)*.93;
      ctx.fillStyle=i%2?'#fb6918':'#ffdf56';ctx.fillText(i%3?'1':'0',x,y)
    }
    ctx.restore()
  }
}
function moon(){
  const c=surface(180,180),r=seed(295);
  c.font='bold 8px monospace';
  for(let y=-85;y<=85;y+=5){
    for(let x=-85;x<85;x+=4){
      const d=x*x+y*y,edge=d>6480;
      if(d>7225&&r()>.08)continue;
      const q=sin(.14*x+.2*cos(.8*y))+sin(.16*y-.05*x)+.5*sin(.8*x+.5*y);
      c.fillStyle=edge?'#fff8ee':q>.7?'#cca6e9':q>-.6?'#fff1dd':'#fee1c3';
      c.globalAlpha=(d>7225?.08:1)*(.49+r()*.51);
      c.fillText('.*:1080^='[floor(r()*9)],x+87,y+92);
    }
  }
  return c.canvas
}
function flakes(c,w,h,t,travel,fading){
  c.save();c.globalCompositeOperation='lighter';
  c.font='bold 9px monospace';
  for(let i=1;i<=101;i++){
    const a=(i*.2156+t*(.078+(i%5)*.027))%1;
    const step=w+60;
    const x=((i*101.21+31*sin(i*3.13)+.8*a*a*134+sin(i+a*9)*12-travel*((i*.1573)%1))%step+step)%step-30;
    const y=h*(.78-.61*a)+sin(i)*.17*h;
    c.globalAlpha=sin(a*PI)*(.7+.3*sin(i+a*24));
    const warm=i%5>0&&fading<.6;
    const color=warm?'#ffad48':'#bfdefd';
    if(i%6===3)light(c,warm?'#ff7224a2':'#927bff88',x,y,14);
    if(i%4===1){c.fillStyle=color;c.fillText(i%3?'1':'0',x,y)}
    else line(c,color,1.1,x,y,x+.6,y-2-i%5)
  }
  c.restore()
}

export function makeRoad(canvas,cabin){
  const c=canvas.getContext('2d'),trees=[],hills=[];
  let stars,cloud,orb,lamp,path,house;
  const back=document.createElement('canvas').getContext('2d',{alpha:false});
  const vignette=surface(1,1);
  const parked=document.createElement('canvas').getContext('2d',{alpha:false});
  let lastPosition=null,lastMotion,parkedAt=null,doors,bridge,abyss,mouth,clearing;
  back.canvas.width=1;
  // The fire shot can call prepare() once per frame to spread out the
  // painting cost. Direct links also work without preparing anything.
  function* prepareRoute(){
    stars=sky();cloud=mist();yield;
    orb=moon();lamp=lantern();yield;
    path=yield* crust();
    trees.push(yield* fir(108,true));trees.push(yield* fir(909,false));
    for(let i=0;i<3;i++)hills.push(yield* ridges(i));
    doors=gate();yield;bridge=yield* crossing();abyss=yield* gorge();yield;house=ruin(cabin)
  }
  function* prepareWell(){
    mouth=yield* stoneMouth();clearing=yield* plateau()
  }
  let route=prepareRoute(),well=prepareWell();
  function prepare(){
    if(route&&route.next().done)route=null;
    return !route
  }
  function draw(time,progress,_jump,reduced,actor,waiting){
    const W=canvas.width,H=canvas.height,scale=min(H/700,W/(600+249*ease(.831,.961,progress))),w=W/scale,h=H/scale;
    const p=max(-1,min(1,progress)),t=reduced?0:time,travel=(p<0?walk:length)*p;
    const cold=ease(-1,-.675,p),dusk=ease(.75,.995,p);
    const end=ease(.858,.993,p);
    const hero=mix(w*(.43+.05*ease(-.24,0,p)),max(152,min(555,w*.224)),end);
    const x=hero-(p<0?35*ease(-.205,-.025,p):0);
    const base=h*(.716-.131*end-.053*ease(-.83,-.6,p)*ease(-.03,-.17,p));
    const offset=hero-travel,lip=offset+brink;
    const diameter=min(624,(w-min(555,w*.224)-232)*.896),ry=diameter*.216;
    const seePit=lip<w+555&&p>0;
    while(route)prepare();
    if(well&&p>=0){
      do{if(well.next().done)well=null}while(well&&seePit)
    }
    const foot=base+slope(travel+x-hero);
    const fireX=w*.43-min(w*.222,209)-(travel+walk)*.76;
    c.save();c.setTransform(scale,0,0,scale,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // Keep diffuse distant layers on a smaller plane. The foreground,
    // masonry and character stay at the scene buffer's native resolution.
    const sw=Math.ceil(min(W,w*.64,860)),sh=Math.ceil(min(H,h*.64,840));
    if(sw!==back.canvas.width||sh!==back.canvas.height){
      vignette.canvas.width=sw;vignette.canvas.height=sh;
      const c=vignette;
      c.setTransform(sw/w,0,0,sh/h,0,0);
      const rim=c.createRadialGradient(w*.5,h*.48,min(w,h)*.26,w*.5,h*.48,hypot(w,h)*.57);
      rim.addColorStop(0,'#01031300');rim.addColorStop(1,'#030318bf');
      rect(c,rim,0,0,w,h);
      rect(c,gradient(c,h*.84,h*.16,'#02031400','#020413b0'),0,.84*h,w,.16*h);
      back.canvas.width=sw;back.canvas.height=sh;lastPosition=null
    }
    const moonX=w*.727-travel*.081,moonY=.215*h;
    const stationary=lastPosition===p&&lastMotion===reduced;
    if(!stationary){
      const c=back;
      c.setTransform(sw/w,0,0,sh/h,0,0);
      rect(c,gradient(c,0,h,'#050718','#1c1747','#724796','#b374a3','#160d27'),0,0,w,h);
      light(c,'#814af188',w*.71-travel*.045,h*.45,w*.62,h*.47);
      lay(c,stars,w,travel*.046,-39,h*1.05);
      light(c,'#b785f151',moonX,moonY,217);
      light(c,'#ffaebe4c',moonX,moonY,114);
      if(cold<1){
        c.globalAlpha=1-cold;
        light(c,'#ee4804bd',fireX,.41*h,w*.89,h*.63);
        light(c,'#ff9975b8',fireX,.52*h,.48*w,.37*h);
        c.globalAlpha=1
      }
      for(let i=0;i<3;i++){
        const dh=.48*h,v=(.354+.073*i-.19*end)*h;
        lay(c,hills[i],w,travel*(.102+.075*i),v,dh);
        c.globalAlpha=.4+.17*i;
        lay(c,cloud,w,travel*(.11+.052*i)+p*13*(4+i),v+.055*h,.23*h);
        c.globalAlpha=1
      }
      if(dusk>0){
        c.globalAlpha=dusk;
        rect(c,gradient(c,0,h,'#07031800','#24133667','#0e0a2366','#030318'),0,0,w,h);
        c.globalAlpha=1
      }
      lastPosition=p;lastMotion=reduced
    }
    const bridgeX=offset+spanA,seeBridge=bridgeX<w+135&&bridgeX+span>-135;
    // Cache the static scenery only when standing still. Flames, rider,
    // falling particles and the animated character stay on their own layer.
    if(!stationary){
      parkedAt=null;
      paint(c)
    }else{
      if(parkedAt!==p||parked.canvas.width!==W||parked.canvas.height!==H){
        if(parked.canvas.width!==W||parked.canvas.height!==H){
          parked.canvas.width=W;parked.canvas.height=H
        }
        parked.setTransform(scale,0,0,scale,0,0);
        paint(parked);parkedAt=p
      }
      c.drawImage(parked.canvas,0,0,w,h)
    }
    if(seePit&&!reduced)fallingDust(c,t,lip,base,diameter,ry);
    if(fireX>-410){
      house(c,t,fireX,base-34,min(.74,w*.00096));
      light(c,'#ff733a73',fireX,base-55,min(.4*w,370),159)
    }
    if(p<0&&waiting&&offset<w+185){
      c.save();waiting(c,offset,base+slope(0),1);c.restore()
    }
    c.save();actor(c,x,foot,1);c.restore();
    if(seeBridge)c.drawImage(bridge.rail,bridgeX-120,base-330);
    if(!reduced)flakes(c,w,h,t,travel,cold);
    c.drawImage(vignette.canvas,0,0,w,h);
    c.restore();
    function paint(c){
      c.drawImage(back.canvas,0,0,w,h);
      c.drawImage(orb,moonX-56,moonY-56,112,112);
      for(let depth=0;depth<2;depth++){
        const d=depth?.817:.48,spacing=depth?210:106,shift=travel*d-hero;
        const from=floor((shift-225)/spacing),to=floor((shift+w+235)/spacing);
        for(let i=from;i<=to;i++){
          const u=i*spacing+sin(732*i+depth)*.32*spacing;
          if(u>length*d-112)continue;
          if(u>(-walk-460)*d&&u<(-walk+125)*d)continue;
          if(u>spanA*d-123&&u<spanB*d+74)continue;
          const k=depth?.66+.57*(sin(i*72.7)+1)*.5:.21+.41*(sin(i*32.8)+1)*.5;
          const v=base+(depth?.056:-.01)*h+27*sin(i);
          c.globalAlpha=depth?.97:.72;
          c.drawImage(trees[abs(i)%2],u-shift-152*k,v-610*k,304*k,610*k)
        }
        c.globalAlpha=.68-.3*dusk;
        lay(c,cloud,w,travel*d+t*(depth?9:3),base-.327*h,h*.42);
        c.globalAlpha=1
      }
      if(seeBridge){
        rect(c,'#080616',bridgeX,base+263,span,h);
        c.drawImage(abyss,bridgeX-170,base-555);
        if(!reduced){
          for(let i=0;i<73;i++){
            const k=(i*.6337+t*(.25+i%7*.051))%1;
            const xx=bridgeX+span*(i%2?.537:.462)+sin(i*7.36)*9+sin(i+2.7*k)*14;
            c.globalAlpha=.47*sin(k*PI);line(c,'#ced2ff',1.25,xx,base-60+282*k,xx,base-49+285*k)
          }
          c.globalAlpha=1
        }
      }
      if(offset+gateX>-257&&offset+gateX<w+257)
        drawGate(c,doors,t,offset+gateX,base,p);
      terrain(c,t,w,h,base,offset,path,lamp);
      if(seeBridge){
        c.drawImage(bridge.deck,bridgeX-120,base-330);
        for(const u of [bridgeX-4,bridgeX+span+4])
          light(c,'#ffd48773',u,base-245,48+sin(7*t)*2)
      }
      if(seePit){
        const cx=lip+diameter*.5;
        const left=cx-980*diameter/600,depth=ry/151,right=left+3*diameter;
        rect(c,gradient(c,base-156,413,'#17142c00','#302539','#110d19','#080517'),lip-1,base-156,w+2,h);
        c.drawImage(clearing,left,base-412*depth,1800*diameter/600,938*depth);
        if(right<w){
          // Continue the ledge on ultrawide screens.
          c.save();c.translate(right,0);c.scale(-1,1);
          c.drawImage(clearing,1170,0,630,938,-max(630,w-right),base-412*depth,max(630,w-right)+1,938*depth);
          c.restore()
        }
        pit(c,mouth,lip,base,diameter,ry);
        c.drawImage(lamp,lip-162,base-248);
        light(c,'#fcb86466',lip-76,base-55,93,12);
        light(c,'#ffab5d38',lip-76,base-168,102+8*sin(t*6))
      }
      light(c,'#905cef61',x,foot-109,212,142);
    }
  }
  draw.prepare=prepare;
  return draw
}
