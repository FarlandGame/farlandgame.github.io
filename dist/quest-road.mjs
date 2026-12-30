import {makeBurningCabin,exit} from './quest-fire.mjs?v=19';
// Chapter III. The path follows a fixed coordinate in the world. Only the
// camera and its depth planes move, so a rider can stop anywhere on it.
const { PI, sin, cos, floor, abs, min, max, sqrt, hypot, pow } = Math;
const cycle=PI*2;
const sat=x=>min(1,max(0,x)), mix=(a,b,k)=>a+(b-a)*k;
function ease(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function seed(x){return ()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)}
function surface(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;
  return a.getContext('2d')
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
  c.lineJoin='round';c.lineCap='round';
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
      c.beginPath();c.moveTo(x0,y-6);
      c.bezierCurveTo(x0+span*.39,y-6,x0+span*.62,y+sag,x0+span,y+sag-5);
      for(let i=11;i>=0;i--){
        const u=i/12,h=y+u*sag-8*sin(u*PI);
        c.lineTo(x0+span*u+side*(4+r()*9),h+15+13*r());
        c.lineTo(x0+span*u,h+7)
      }
      c.fillStyle=ink;c.fill();
      for(let i=0;i<10;i++){
        const p=r(),x=x0+span*p,ny=y+p*sag-10*sin(p*PI);
        const dy=8+r()*18,dx=(3+r()*14)*side;
        const index=floor(sat(.34*r()+.51*(1-p)+.11*(s>0)-.09*ratio)*5);
        line(c,shade[index],2.1,x,ny,x+dx,ny+dy);
        for(let j=1;j<5;j++){
          const f=j/5,h=ny+dy*f;
          line(c,shade[index],1.2,x+dx*f,h,x+dx*f+side*(2+r()*7),h+2+r()*6)
        }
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
// Paint small wind-shaped cedars once per depth plane. Each bough has
// a drooping fan underneath and a line of moonlit needles on its crown.
function cedar(r,ink,rim){
  const c=surface(84,168),lean=(r()-.5)*12;
  c.lineCap=c.lineJoin='round';
  line(c,ink,3.8,42,167,42+lean*.67,41);
  line(c,ink,1.8,42+lean*.67,41,42+lean,4);
  for(let i=0;i<31;i++){
    const u=i/31,y=7+u*137,x=42+lean*(1-y/168)+sin(i*.33);
    for(const dir of [-1,1]){
      if(r()<.11)continue;
      const n=(5+31*u**.69)*(.54+r()*.49),drop=(.35+.24*r())*n;
      const b=y+4*r(),curl=(.13+.16*r())*n;
      const h=t=>b+drop*t+curl*sin(t*PI);
      c.beginPath();c.moveTo(x,y);
      for(let j=0;j<=8;j++){
        const s=j/8,v=h(s);
        c.lineTo(x+n*s*dir,v);
        c.lineTo(x+(n*s+1)*dir,v-1-2*r())
      }
      for(let j=8;j>=0;j--){
        const s=j/8,v=h(s),a=x+n*s*dir;
        c.lineTo(a+dir*3,v+4+r()*(3+n*.19));c.lineTo(a,v+1)
      }
      c.lineTo(x,b+6);c.fillStyle=ink;c.fill();
      if(dir>0||r()>.63){
        c.globalAlpha=.37+.5*r();
        const s=.68+.25*r();
        line(c,rim,1.3,x+dir*n*s,h(s),x+dir*(n+1),h(1)-1);
        c.globalAlpha=1
      }
    }
  }
  return c.canvas
}
function* ridges(layer){
  const W=1460,c=surface(W,410),r=seed(4968+layer*73);
  const bg=['#4b3777','#2a2152','#161530'][layer];
  const rim=['#9f74c6','#67529a','#453573'][layer];
  const pines=layer?[cedar(r,bg,rim),cedar(r,bg,rim)]:[];
  // A periodic profile keeps the parallax strip continuous at both ends.
  const contour=x=>{
    const a=cycle*x/W;
    return 125+37*sin(a*2+layer*2)+28*sin(a*3-layer)+16*sin(a*7)
     +5*cos(a*14)+3*cos(a*31)+2*sin(a*53)
  };
  c.beginPath();c.moveTo(0,410);
  for(let x=0;x<=W;x+=2)c.lineTo(x,contour(x));
  c.lineTo(W,410);c.fillStyle=gradient(c,40,245,bg,bg,['#73589c','#4f387d','#302654'][layer]);c.fill();
  c.font='7px monospace';
  for(let x=0;x<W;x+=4){
    if(x%500===0)yield;
    const y=contour(x);
    if(!layer){
      const slope=(contour(x+11)-contour(x-11))/22,v=r()*21+6;
      if(slope<.08){
        poly(c,'#b88ecc32',x,y,x+4,contour(x+4),x-7,y+v*.85,x-22,y+v);
        line(c,'#d7a5e95e',1,x,y,x+4,contour(x+4))
      }
      c.fillStyle=slope<0?'#8c66a64a':'#36275b6d';
      c.fillText('01.:'[x%7%4],x,y+3+r()*39);
      continue
    }
    const size=(layer===1?22:47)*(.43+r())*(1+.33*sin(x*.023));
    const tree=pines[+(r()>.5)],width=size*(.35+.21*r());
    for(const u of [x,x-W,x+W]){
      if(u<-width||u>W+width)continue;
      c.drawImage(tree,u-width*.5,y-size+4,width,size)
    }
  }
  return c.canvas
}
// The surface is shared by all four feet, bridge planks and the rider. The
// last few paces on both sides of the well are level for dismounting.
const length=6120,walk=1830,spanA=-1190,spanB=-330,span=spanB-spanA;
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
  c.save();c.translate(x,y);
  light(c,'#f689444e',0,0,66);
  c.lineCap='round';
  const brass=gradient(c,-25,45,'#fabe75','#604433','#271a2b','#987044','#24162a');
  c.beginPath();c.arc(0,-24,5,0,cycle);c.strokeStyle='#100c1e';c.lineWidth=2.9;c.stroke();
  c.beginPath();c.arc(0,-24,5,PI,cycle);c.strokeStyle='#dfb577';c.lineWidth=1;c.stroke();
  poly(c,'#100d1c',-15,-13,15,-13,10,14,0,22,-10,14);
  poly(c,brass,-13,-13,13,-13,8,13,0,19,-8,13);
  poly(c,gradient(c,-13,26,'#d77828','#ffefa0','#ffb04e'),-11,-12,11,-12,7,10,-7,10);
  poly(c,'#fff6ca',-5,10,0,-12,5,10);
  for(const d of [-1,1]){
    line(c,'#37202a',1.8,d*6,-12,d*4,11);
    line(c,'#e89451',.7,d*7,-12,d*5,10);
    line(c,'#cb8437',1.6,d*11,-11,d*7,10)
  }
  poly(c,'#120d1b',-16,-12,-12,-15,-4,-23,4,-23,12,-15,16,-12);
  poly(c,brass,-11,-15,-4,-22,4,-22,10,-15);
  poly(c,'#392431',-9,-15,-2,-22,1,-22,-3,-15);
  for(const j of [-14,11,14]){
    const v=j<0?14:10;
    line(c,'#211421',3,-v,j,v,j);line(c,'#ecc480',.85,-v,j-1,v,j-1)
  }
  star(c,0,19,1.4,'#ffc075');
  light(c,'#ffb66568',0,0,34);
  light(c,'#ffdc9639',0,1,44,6);
  c.restore()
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
    // Tapered abutments with hanging ivy. Each course projects a little
    // farther towards the span, catching the light from the post above.
    const stone=seed(side>0?649:889);
    for(let j=0;j<15;j++){
      const y=17+19*j,right=25+40*Math.exp(-j*.23)+stone()*4;
      for(let x=right;x>-75;){
        const w=22+18*stone(),ink=['#211c35','#19162b','#121027'][floor(3*stone())];
        poly(a,ink,x-w+2,y,x-4,y,x,y+3,x-1,y+16,x-w+1,y+18);
        line(a,'#4f4262',1,x-w+3,y+1,x-5,y+1);
        line(a,'#6b5981',1,x,y+4,x-1,y+14);
        x-=w
      }
    }
    for(let j=0;j<9;j++){
      const x=18+stone()*51,len=29+stone()*85;
      for(let v=0;v<len;v+=4){
        const u=x+sin(v*.095+j)*3-4*v/len;
        line(a,'#261c38',2,u,42+v,u+1,48+v);
        oval(a,v%8?'#353451':'#484065',u+(v%8?1.6:-1.6),46+v,2.5,3.1)
      }
    }
    rect(a,gradient(a,47,245,'#09062330','#0e0d25b5','#070615'),-78,47,112,246);
    stonePost(a,r,-7,-18,34,202);
    for(const x of [-9,12]){
      line(a,iron,8,x,-158,-48,-12);
      line(a,'#625577',1.5,x-3,-158,-51,-12)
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
// The two cataracts feed a common pool. Keep their source positions in
// bridge coordinates so the moving glints and the painted water line up.
const springs=[[275,-128,36],[600,-151,30],[394,-53,18],[489,-76,25]];
function cataract(c,r,x,y,w){
  const k=x<span*.5?1:-1;
  c.save();c.translate(x,y);
  light(c,'#9099f450',0,114,w*2,198);
  poly(c,gradient(c,0,290,'#a0b7ff7c','#6d83d578','#c8bcff22','#adbfff00'),
    -w*.5,0,w*.5,0,w*.76+k*18,313,-w*.76+k*18,313);
  for(let i=0;i<38;i++){
    const u=(r()-.5)*w,v=r()*188+93;
    const g=gradient(c,0,v,'#e1e6ffb1','#c4c6ff4b','#b0c1ff00');
    line(c,g,.4+r()*2,u,r()*4,u*1.35+k*(8+9*r()),v);
    line(c,'#ecf0ff89',.75,u,-.8,u+k*r()*4,-.8)
  }
  // Let water spill over a shallow lip, not out of empty sky.
  poly(c,'#483e71',-w*k,-2,-w*.36*k,-5,w*.54*k,-1,w*.35*k,2,-w*k,4);
  line(c,'#b6b5fd',1.3,-w*k,-2,-w*.36*k,-3);
  line(c,'#ede6ff',1.4,-w*.43*k,-3,w*.44*k,-1);
  light(c,'#deeaff8b',0,0,w,5);
  light(c,'#d4d7ff70',k*10,107,w*1.8,161);
  c.restore()
}
function* gorge(){
  const c=surface(1200,860),r=seed(2273);
  c.translate(170,555);c.font='7px monospace';
  rect(c,gradient(c,-210,483,'#44286300','#8c60b3aa','#503a80','#181533','#080617'),-170,-210,1200,515);
  light(c,'#f3aadc55',423,-156,335,106);
  // Alternating shelves of slate. Their ledges rise into the trees, while
  // the exposed seams are picked out in colder reflected light.
  for(let layer=0;layer<3;layer++){
    const stone=['#51427b','#292752','#161630'][layer];
    const rim=['#9389ca','#6a67a5','#514483'][layer];
    const pine=['#483b73','#28244e','#14152e'][layer];
    const trees=[cedar(r,pine,rim),cedar(r,pine,rim),cedar(r,pine,rim)];
    for(const dir of [-1,1]){
      yield;
      const right=dir===1;
      c.save();if(right){c.translate(span,0);c.scale(-1,1)}
      const [source,y0]=springs[layer===0?(right?3:2):right?1:0];
      const edge=layer===2?(right?133:125):right?span-source:source;
      const start=layer===2?(right?-166:-224):y0;
      const ledge=x=>start-(edge-x)*(.22+layer*.075)+
        14*sin((x-edge)*.022)+11*sin((x-edge)*.043)+4*sin((x-edge)*.12);
      c.beginPath();c.moveTo(-168,310);
      for(let x=-168;x<edge;x+=4)c.lineTo(x,ledge(x));
      c.lineTo(edge,start);c.lineTo(edge+19,312);c.closePath();
      c.fillStyle=gradient(c,start-148,452,stone,stone,'#141224');c.fill();
      c.save();c.clip();
      for(let x=edge+19;x>-170;){
        const y=ledge(x)-14,w=12+r()*51,h=32+r()*42;
        const tilt=9+r()*12;
        poly(c,'#0c0a253f',x-w,y,x-5,y-8,x-13,y+h,x-3+tilt,y+201,x+8,y+361,x-w+tilt,y+300);
        poly(c,rim+'58',x-w,y,x-w*.62,y,x-w*.64,y+h,x-w+tilt*.46,y+h*1.5);
        for(let i=0;i<18;i++){
          const u=x-w*r(),v=y+r()*281;
          c.fillStyle=i%3?'#1e193367':'#b0a7e250';
          c.fillText('01.:'[i%4],u,v)
        }
        line(c,rim+'95',1,x-w+1,y,x-w+2+tilt*.5,y+h*2);
        x-=w
      }
      c.restore();
      for(let x=-140;x<edge-8;){
        const y=ledge(x),w=9+r()*22;
        line(c,rim,1,x,y,x+w,ledge(x+w));
        line(c,rim+'74',2,x,y+4,x+w*.82,ledge(x+w*.82)+5);
        x+=w
      }
      // The grove grows in groups, leaving gaps where the moon reaches
      // the rock. Scale and lean vary independently on the two banks.
      for(let i=0;i<2;i++){
        c.globalAlpha=i?.98:.64;
        for(let x=-119;x<edge-22;){
          const y=ledge(x),mass=.72+.23*cos(x*.047+layer)+.12*sin(x*.172);
          const h=(33+layer*31)*(i?.51+r()*.86:.7+r()*.65)*mass;
          const width=h*(.35+.19*r());
          const tree=trees[floor(r()*trees.length)];
          c.drawImage(tree,x-.5*width,y-h+5,width,h);
          x+=4+layer*3+r()*8
        }
      }
      c.globalAlpha=1;
      light(c,'#a495f944',edge*.44,start-38,edge*.76+28,28);
      c.restore();
      if(layer<2)cataract(c,r,...springs[layer===0?(right?3:2):right?1:0])
    }
    const mistY=[-48,-86,34][layer];
    for(let i=0;i<20;i++)light(c,'#ad9ffc21',r()*span,mistY-23+46*r(),80+133*r(),7+16*r())
  }
  light(c,'#8c78d69e',span*.5,95,550,112);
  rect(c,gradient(c,65,240,'#0c0a1800','#130e29cb','#090615'),-170,65,1200,240);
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
      const sx=(x%1024+1024)%1024,y=slope(x);
      // Longer stretches need just one terrain draw. Subdivide curves
      // if a hoof would visibly separate from the road at the midpoint.
      let n=min(128,b-x,1024-sx);
      if(n>64&&abs(slope(x+n*.5)-(y+slope(x+n))*.5)>.95)n=64;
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
    poly(c,col,x,top,x+w,top+7,x+w-7,top+depth*.62,x+w*.65,top+depth*.69,
      x+w*.57,top+depth*.87,x+2,top+depth*.86,x-6,top+depth*.67,x-10,top+38);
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
  // Clusters of moss grow between the paving stones. Leave stretches
  // of bare ground along the walking line for the glowing hoof prints.
  for(let i=0;i<185;i++){
    const x=r()*1024,y=i%4?67+r()*9:106+r()*8;
    const h=4+(1+cos(x*.04))*4*r()+r()*2;
    oval(c,'#1e1f39',x,y,5+r()*7,h*.43);
    for(let j=0;j<5;j++){
      const k=j/2-1,dy=h*(.58+.41*r()),dx=k*h*.71;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.14,y-dy,x+dx,y-dy);
      c.quadraticCurveTo(x+dx,y-.16*dy,x,y);
      c.fillStyle=['#282945','#373659','#4a4d6a','#232746'][j%4];c.fill()
    }
    if(i%7===0){
      light(c,'#8c8cff5e',x,y-h,9);
      c.fillStyle=i%5?'#bbc9ff':'#ffd496';c.fillText('01'[i%2],x-3,y-h+3)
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
  let lastPosition=null,lastMotion,parkedAt=null,bridge,abyss,mouth,clearing;
  back.canvas.width=1;
  // The fire shot can call prepare() once per frame to spread out the
  // painting cost. Direct links also work without preparing anything.
  function* prepareRoute(){
    stars=sky();cloud=mist();yield;
    orb=moon();lamp=lantern();yield;
    path=yield* crust();
    trees.push(yield* fir(108,true));trees.push(yield* fir(909,false));
    for(let i=0;i<3;i++)hills.push(yield* ridges(i));
    bridge=yield* crossing();abyss=yield* gorge();yield;house=makeBurningCabin(cabin)
  }
  function* prepareWell(){
    mouth=yield* stoneMouth();clearing=yield* plateau()
  }
  let route=prepareRoute(),well=prepareWell();
  function prepare(warm=true){
    if(route&&route.next().done){
      route=null;
      // Prime the static valley behind the cabin before we cut to it.
      if(warm)draw(0,-1,0,false,null)
    }
    return !route
  }
  function draw(time,progress,_jump,reduced,actor,waiting,age=8.5){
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
    while(route)prepare(false);
    if(well&&p>=0){
      do{if(well.next().done)well=null}while(well&&seePit)
    }
    const foot=base+slope(travel+x-hero);
    const fireX=offset-walk-exit.landingX*exit.size;
    const fireY=base+slope(-walk)+4-exit.landingY*exit.size;
    c.save();c.setTransform(scale,0,0,scale,0,0);
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.direction='ltr';c.textAlign='left';c.textBaseline='alphabetic';
    if(age<6.05){
      // Pull back from the window and track the landing on the actual
      // trail. Crop inside the world buffer, including on portrait phones.
      const follow=ease(3.38,4.59,age),wide=ease(4.36,6.05,age);
      const zoom=mix(mix(min(w/242,h/235),1.63,follow),1,wide);
      const cx=mix(mix(fireX+137*exit.size,x-35,follow),.5*w,wide);
      const cy=mix(mix(fireY-92*exit.size,foot-86,follow),.5*h,wide);
      const tremor=reduced?0:3*Math.exp(-8*(age-3.1))+5*Math.exp(-16*abs(age-4.48));
      const dx=min(0,max(w*(1-zoom),w*.5-zoom*cx+tremor*sin(age*71)));
      const dy=min(0,max(h*(1-zoom),h*.5-zoom*cy+tremor*cos(age*64)));
      c.translate(dx,dy);c.scale(zoom,zoom)
    }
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
    const moonX=w*.727-travel*.081-min(110,w*.12)*ease(0,-.6,p),moonY=.215*h;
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
    if(actor&&!stationary){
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
      if(!actor){c.restore();return}
      c.drawImage(parked.canvas,0,0,w,h)
    }
    if(seeBridge&&!reduced){
      // A paused traveller can still watch the water and the lamps.
      for(const [sx,sy,sw] of springs){
        for(let i=0;i<18;i++){
          const k=(i*.6337+t*(.43+i%7*.062))%1,f=k*k;
          const y=sy+f*330;
          if(y>-29&&y<93)continue;
          const xx=bridgeX+sx+sin(i*7.36)*sw*(.47+.13*f)+(sx<span*.5?1:-1)*15*f;
          c.globalAlpha=.43*sin(k*PI);
          line(c,'#ced2ff',1.25,xx,base+y,xx,base+y+4+14*k)
        }
      }
      c.globalAlpha=1;
      for(const u of [bridgeX-3,bridgeX+span+3])
        light(c,'#ffd48765',u,base-245,39+sin(7*t+u-bridgeX)*3);
      for(let i=2;i<24;i+=5){
        const u=i/24,p=.75+sin(6*t+i)*.15+.09*sin(t*16+i*7);
        light(c,'#ffc46072',bridgeX+span*u,base-169+624*u*(1-u),34*p,30*p)
      }
    }
    if(seePit&&!reduced)fallingDust(c,t,lip,base,diameter,ry);
    if(fireX>-500){
      house(c,t,fireX,fireY,age,reduced);
      light(c,'#ff733a73',fireX,base-55,min(.4*w,370),159)
    }
    if(p<0&&waiting&&offset<w+185){
      c.save();waiting(c,offset,base+slope(0),1);c.restore()
    }
    c.save();actor(c,x,foot,1);c.restore();
    if(seeBridge)c.drawImage(bridge.rail,bridgeX-120,base-330);
    if(!reduced)flakes(c,w,h,t,travel,cold);
    c.setTransform(scale,0,0,scale,0,0);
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
          if(u-shift+152*k<0||u-shift-152*k>w)continue;
          const v=base+(depth?.062:.039)*h+15+8*sin(i);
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
      }
      terrain(c,t,w,h,base,offset,path,lamp);
      if(seeBridge){
        c.drawImage(bridge.deck,bridgeX-120,base-330);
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
      if(p>-.1){
        c.globalAlpha=ease(-.1,0,p);light(c,'#905cef61',x,foot-109,212,142);c.globalAlpha=1
      }
    }
  }
  draw.prepare=prepare;
  return draw
}
