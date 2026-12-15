// Chapter III. The path follows a fixed coordinate in the world. Only the
// camera and its depth planes move, so a rider can stop anywhere on it.
const { PI, sin, cos, exp, floor, abs, min, max, sqrt, hypot, pow } = Math;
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
// A tilted annulus, seen directly on the near side and deflected around
// the event horizon on the far side. Invert the deflection once per texel.
// The emissive filaments share the orbital radius of the moving streaks.
function* singularity(){
  const W=1024,H=566,S=171,c=surface(W,H),frame=c.createImageData(W,H);
  const data=frame.data,random=seed(733);
  const q=.175;
  for(let iy=0,n=0;iy<H;iy++){
    // Cook a handful of rows per frame while the rider crosses the forest.
    if(iy&&iy%11===0)yield;
    const y=(iy-H/2)/S;
    for(let ix=0;ix<W;ix++,n+=4){
      const x=(ix-W/2)/S,r=sqrt(x*x+y*y)+.00001;
      const f=1-.44*x/(r+.09), a=abs(y)/r,shadow=sat((.916-r)*190);
      const edge=abs(r-.914);
      const photon=.045/(.035+edge*3.1)+.83*exp(-edge*116);
      const haze=exp(-edge*7)*.12+exp(-abs(y)*9-abs(x)*.85)*.34;
      let e=(photon+haze*(1-shadow))*f;
      let d=sqrt(x*x+y*y/(q*q))+.0001;
      const near=y>0;
      const u=abs(y)/(d*q);
      if(!near)d*=1-.838*u*u/(r*r);
      if (d>=1.018 && d<3.03){
        const grains=.68+random()*.32;
        const curl=x*.6+y*1.5+sin(x*7-y*2)*.07;
        const phase=31*d+curl+.61*sin(d*14+curl*.8)+.35*cos(69*d+curl);
        const band=.77+.24*sin(phase)+.22*cos(phase*2.57)+.16*sin(phase*5.93+.4*x);
        const emission=1.66*ease(1.02,1.38,d)*exp(-(d-1.37)*1.44)*(1-ease(2.16,3,d));
        e+=emission*band*grains*f*(near?1:.84);
      }
      if(near && r>.907 && r<1.13){
        e+=ease(.907,.925,r)*exp(-12*(r-.925))*(.26+.32*a)*(1+.44*sin(194*r+2*x))*f;
      }
      // The bright horizontal strip is the secondary image of the disk.
      e+=.39*exp(-abs(y)*66)*f*(1-ease(1.1,2.95,abs(x)));
      const alpha=sat(max(shadow,e*3.55))*(1-ease(1.5,1.65,abs(y)))*(1-ease(2.73,2.99,abs(x)));
      if(alpha<.001)continue;
      const lum=e/alpha;
      data[n]=255*lum*1.45;
      data[n+1]=255*lum*(.59+sat(e-.34)*.68);
      data[n+2]=255*lum*(.86+sat(e-.62)*.68+.9*(1-ease(.09,.46,e)));
      data[n+3]=alpha*255
    }
  }
  c.putImageData(frame,0,0);return c.canvas
}
function eclipse(c,map,cx,cy,r,t,jump){
  c.save();c.translate(cx,cy);c.rotate(-.225+.014*sin(t*.38));
  const opacity=c.globalAlpha;
  c.scale(r,r);
  light(c,'#7a3bdfa3',0,0,2.83,2.16);
  light(c,'#fa998276',-.38,0,3.5,.66);
  c.drawImage(map,-512/171,-283/171,1024/171,566/171);
  c.globalCompositeOperation='lighter';c.lineCap='round';
  for(let i=0;i<152;i++){
    const d=1.05+1.68*((i*.61803)%1),a=cycle*(i*.384+t*.19/(d*sqrt(d))+jump*.56);
    const length=.017+.078*(i*.182%1);
    c.globalAlpha=opacity*(.14+.52*(i*.987%1))*(1-ease(1.44,2.66,d));
    c.beginPath();
    for(let j=0;j<=4;j++){
      const b=a+j*.25*length,k=sin(b);
      let x=d*cos(b),y=d*k*.175;
      if(k<0){
        const l=.5*(1+sqrt(1+3.352*k*k/(x*x+y*y)));
        x*=l;y*=l
      }
      if(j===0)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.strokeStyle=i%5?'#ffbbe7':'#80c7ff';c.lineWidth=.0025+.005*(i*.123%1);c.stroke()
  }
  // Stars near the photon ring stretch tangentially and fall inward.
  c.font='bold 13px monospace';c.textAlign='center';
  for(let i=0;i<112;i++){
    const p=1-((i*.17137+t*(.06+.04*(i%5))+jump*.6)%1);
    const d=.95+2.25*p*p,a=i*13.67+.16*t+(1-p)**2*5;
    const x=d*cos(a),y=d*sin(a);
    c.globalAlpha=.76*opacity*min(1,p*9)*(1-ease(.4,1,p));
    const col=i%3===1?'#ffc7a7':'#b992ff';
    c.strokeStyle=col;c.lineWidth=.003+.006*(i%3===0);
    c.beginPath();c.arc(0,0,d,a-.003-.096*(1-p)**6,a);c.stroke();
    if(i%5===0&&p>.25){
      c.save();c.scale(.005,.005);
      c.fillStyle=col;c.fillText(i%2?'0':'1',x*200,y*200);c.restore()
    }
  }
  c.globalAlpha=.8*opacity;
  light(c,'#ffd5ae7f',-1.19,.026,.77,.24);
  light(c,'#ff9f6299',-1.19,.012,1.87,.024);
  light(c,'#d68aff74',1.08,.08,.66,.21);
  c.restore()
}
function fir(n,slim){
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
function ridges(layer){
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
// A ledge, broken into basalt columns, with a luminous seam and a sliver
// of wet cobbled trail. The same field defines the ground under the hooves.
const length=6120, brink=length+146;
function slope(u){return 12*sin(u*.007)+24*cos(u*.0029)+9*sin(.0043*u)}
function crust(){
  const c=surface(1024,390),r=seed(1308);
  c.font='bold 10px monospace';
  rect(c,'#0a0819',0,70,1024,320);
  for(let i=0;i<1024;){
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
  for(let i=0;i<480;i++){
    const x=r()*1024,y=67+r()*35,ln=r()*18;
    rect(c,['#121129','#686a8b','#1f1c41','#504269'][i%4],x,y,ln,1+r()*2);
    c.fillStyle=['#8a739c','#150e25','#352b46','#696d94'][i%4];
    c.fillText(':-=;10'[i%6],x,y+6)
  }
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
  for(let x=-(shift%w);x<width;x+=w)c.drawImage(texture,x,y,w,h)
}
function trail(c,t,w,h,hero,travel,path,lamp){
  const y0=h*.73, offset=hero-travel, end=brink+offset;
  const y=x=>slope(x-offset)+y0;
  const lip=y(end);
  rect(c,'#060413',0,y0+117,min(w,end-65),h);
  if(end<w+220){
    poly(c,'#090619',end-100,lip+213,end-53,lip,end+19,lip+10,end-15,lip+48,
      end-28,lip+47,end-41,lip+127,end-64,lip+235,end-58,h,end-100,h);
    const r=seed(711);
    for(let i=0;i<28;i++){
      const u=r()**1.36,x=end-62*u-5+(r()-.5)*44,y=lip+u*202;
      poly(c,i%2?'#2c2241':'#161026',x-30,y,x+11,y-7,x+9,y+13,x-18,y+68)
    }
    light(c,'#ad75ff6d',end+12,lip,100);
    for(let i=0;i<22;i++){
      const age=(i*.6173+t*(.08+.006*(i%7)))%1;
      const x=end+18+i*4+age*(w-end)*.23,y=lip+15+5*i+age*age*117;
      const s=1+r()*10;
      c.globalAlpha=sin(age*PI);
      poly(c,'#120f24',x,y-s,x+s,y,x+s*.6,y+s,x-s,y+s);
      line(c,'#7d6bca',1.3,x,y-s,x+s,y)
    }
    c.globalAlpha=1
  }
  c.save();
  if(end<w){
    c.beginPath();c.moveTo(0,0);c.lineTo(end,0);c.lineTo(end,lip+17);
    for(let i=1;i<=24;i++)c.lineTo(end-4*i+sin(i*4)*9,lip+17+11*i);
    c.lineTo(end-110,h);c.lineTo(0,h);c.closePath();c.clip()
  }
  const start=floor(-offset/64)*64,finish=min(brink,w-offset);
  for(let u=start;u<finish;u+=64){
    const n=min(64,finish-u),x=offset+u,v=y(x);
    c.save();c.transform(1,(y(x+n)-v)/n,0,1,x,v);
    c.drawImage(path,(u%1024+1024)%1024,0,n,390,0,-83,n+.75,390);
    c.restore()
  }
  c.restore();
  for(let n=0;n<8;n++){
    const x=offset+365+n*718;
    if(x<-100||x>w+100)continue;
    const v=y(x);
    c.drawImage(lamp,x-86,v-193);
    light(c,'#fcb86455',x,v,84,11);
    light(c,'#ffab5d31',x,v-115,82+8*sin(t*6+n))
  }
}
function burning(c,cabin,glow,t,x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  light(c,'#ff480a8c',-40,-314,715);
  cabin?.outside?.(c,t,0);
  c.globalCompositeOperation='lighter';
  light(c,'#ff5d0ea3',-50,-166,308);
  light(c,'#ff340c94',-120,-213,216+23*sin(t*6));
  c.font='bold 12px monospace';
  for(let i=0;i<155;i++){
    const u=(t*(.53+.08*(i%7))+i*.3754)%1,dx=sin(i*12.98);
    const x=dx*(181+50*u)+u*90+24*sin(i+u*7);
    const y=-136-u*(252+abs(dx)*110+(i%4)*45);
    c.globalAlpha=(1-u)*.93;
    const w=25-16*u,h=73-42*u;
    c.drawImage(glow,x-w,y-h,2*w,2*h);
    c.fillStyle=i%2?'#fb6918':'#ffdf56';c.fillText(i%3?'1':'0',x,y)
  }
  c.restore()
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
function flakes(c,w,h,t,travel,fading,holeX,holeY,r){
  c.save();c.globalCompositeOperation='lighter';
  c.font='bold 9px monospace';
  for(let i=1;i<=101;i++){
    const a=(i*.2156+t*(.078+(i%5)*.027))%1;
    const step=w+60;
    const x=((i*101.21+31*sin(i*3.13)+.8*a*a*134+sin(i+a*9)*12-travel*((i*.1573)%1))%step+step)%step-30;
    const y=h*(.78-.61*a)+sin(i)*.17*h;
    if((x-holeX)**2+(y-holeY)**2<r*r)continue;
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
  const c=canvas.getContext('2d'),stars=sky(),cloud=mist(),orb=moon(),lamp=lantern(),path=crust();
  const trees=[fir(108,true),fir(909,false)], hills=[ridges(0),ridges(1),ridges(2)];
  const flame=surface(48,110),warm=singularity();
  light(flame,'#ff5408ae',24,55,24,55);
  const back=document.createElement('canvas').getContext('2d',{alpha:false});
  const vignette=surface(1,1);
  let disk,lastPosition=-1;
  back.canvas.width=1;
  return function draw(time,progress,jump,reduced,actor){
    const W=canvas.width,H=canvas.height,scale=min(H/700,W/600),w=W/scale,h=H/scale;
    const p=sat(progress),j=sat(jump),t=reduced?0:time,travel=length*p;
    const cold=ease(0,.31,p),dusk=ease(.62,.99,p),move=ease(0,.82,j);
    const hero=w*(.48-.19*ease(.58,.965,p));
    const portrait=ease(.98,.53,w/h);
    const xShift=(1-ease(.56,.99,p))*w*.65;
    const holeX=w*(.742-.055*portrait)+xShift,holeY=h*(.437-.066*portrait);
    const radius=min(186,w*.164);
    const arrive=ease(.48,.895,p);
    const zoom=1+(reduced?.13:1.39)*ease(.18,.88,j);
    const shift=min(move,(zoom-1)*.98);
    if(!disk){
      do{disk=warm.next().value}while(!disk&&arrive>0)
    }
    c.save();c.setTransform(scale,0,0,scale,0,0);
    c.translate(holeX*(1-zoom)+(w*.5-holeX)*shift,holeY*(1-zoom)+(h*.5-holeY)*shift);
    c.scale(zoom,zoom);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    // Keep diffuse distant layers on a smaller plane. The foreground, glyphs,
    // rider and event horizon are always drawn at the actual screen resolution.
    const fireX=w*.18-travel*.41;
    const sw=Math.ceil(min(W,w*.64,860)),sh=Math.ceil(min(H,h*.64,840));
    if(sw!==back.canvas.width||sh!==back.canvas.height){
      vignette.canvas.width=sw;vignette.canvas.height=sh;
      const c=vignette;
      c.setTransform(sw/w,0,0,sh/h,0,0);
      const rim=c.createRadialGradient(w*.5,h*.48,min(w,h)*.26,w*.5,h*.48,hypot(w,h)*.57);
      rim.addColorStop(0,'#01031300');rim.addColorStop(1,'#030318c9');
      rect(c,rim,0,0,w,h);
      rect(c,gradient(c,h*.81,h*.19,'#02031400','#020413b0'),0,.81*h,w,.19*h);
      back.canvas.width=sw;back.canvas.height=sh;lastPosition=-1;
    }
    const moonX=w*.73-travel*.101,moonY=.218*h;
    if(lastPosition!==p){
      const c=back;
      c.setTransform(sw/w,0,0,sh/h,0,0);
      rect(c,gradient(c,0,h,'#050718','#1c1747','#724796','#b374a3','#160d27'),0,0,w,h);
      light(c,'#814af188',w*.71-travel*.045,h*.45,w*.62,h*.47);
      lay(c,stars,w,travel*.046,-39,h*1.05);
      c.globalAlpha=1-dusk;
      light(c,'#b785f151',moonX,moonY,217);
      light(c,'#ffaebe4c',moonX,moonY,114);
      c.globalAlpha=1;
      if(cold<1){
        c.globalAlpha=1-cold;
        light(c,'#ee4804bd',.12*w-travel*.057,.41*h,w*.89,h*.63);
        light(c,'#ff9975b8',.23*w-travel*.057,.52*h,.48*w,.37*h);
        c.globalAlpha=1
      }
      for(let i=0;i<3;i++){
        const dh=.48*h,v=(.354+.073*i)*h;
        lay(c,hills[i],w,travel*(.102+.075*i),v,dh);
        c.globalAlpha=.4+.17*i;
        lay(c,cloud,w,travel*(.11+.052*i)+p*13*(4+i),v+.055*h,.23*h);
        c.globalAlpha=1
      }
      if(dusk>0){
        c.globalAlpha=dusk;
        rect(c,gradient(c,0,h,'#07031800','#0b051ea3','#0d0c25e1','#030318'),0,0,w,h);
        lay(c,stars,w,travel*.112,10,h);
        c.globalAlpha=1
      }
      lastPosition=p;
    }
    c.drawImage(back.canvas,0,0,w,h);
    if(dusk<1){
      c.globalAlpha=1-dusk;
      c.drawImage(orb,moonX-56,moonY-56,112,112);
      c.globalAlpha=1
    }
    if(fireX>-w*.34)burning(c,cabin,flame.canvas,t,fireX,h*.637,min(.45,w*.00059));
    if(arrive>0){
      c.globalAlpha=arrive;
      eclipse(c,disk,holeX,holeY,radius*(.57+.43*arrive),t,j);
      c.globalAlpha=1
    }
    for(let depth=0;depth<2;depth++){
      const d=depth?.817:.48,spacing=depth?210:106,offset=travel*d;
      const from=floor((offset-225)/spacing),to=floor((offset+w+235)/spacing);
      for(let i=from;i<=to;i++){
        const u=i*spacing+sin(732*i+depth)*.32*spacing;
        if(u>length*d+14)continue;
        if(u>-.14*w && u<.4*w)continue;
        const x=u-offset;
        const k=depth?.66+.57*(sin(i*72.7)+1)*.5:.21+.41*(sin(i*32.8)+1)*.5;
        const v=h*(depth?.772:.715)+27*sin(i);
        c.globalAlpha=depth?.97:.72;
        c.drawImage(trees[abs(i)%2],x-152*k,v-610*k,304*k,610*k)
      }
      c.globalAlpha=(1-dusk)*.78;
      lay(c,cloud,w,offset+t*(depth?9:3),h*.39,h*.42);
      c.globalAlpha=1
    }
    // The rim lights the rider from behind as the tree line gives way.
    const foot=h*.73+slope(travel);
    light(c,'#905cef79',hero,foot-109,276,167);
    if(cold<1){
      c.globalAlpha=1-cold;
      light(c,'#ff733a90',fireX,h*.63,.43*w,151);
      c.globalAlpha=1
    }
    trail(c,t,w,h,hero,travel,path,lamp);
    const z=1-ease(.22,.82,j),a=sin(move*PI);
    const x=mix(hero,holeX,move);
    const y=mix(foot,holeY,move)-a*min(.15*h,149)+move*z*113;
    const k=z*(1-.135*portrait*ease(.69,.98,p))*(1+.06*a);
    c.save();
    if(!reduced&&move>0){
      c.translate(x,y-80*k);c.rotate(-.39*a+.75*a*move);c.translate(-x,-y+80*k)
    }
    if(k<=0)c.globalAlpha=0;
    actor(c,x,y,max(.0001,k));
    c.restore();
    if(!reduced)flakes(c,w,h,t,travel,cold,holeX,holeY,.91*radius*arrive);
    c.drawImage(vignette.canvas,0,0,w,h);
    c.restore();
    if(j>.71){
      c.save();c.setTransform(1,0,0,1,0,0);
      const rise=ease(.71,.87,j);
      if(!reduced){
        light(c,'#fff4ffe5',W*.5,H*.5,W*.7*rise,H*(.005+.021*rise));
        light(c,'#e2caff',W*.5,H*.5,W*.39*rise,H*.39*rise)
      }
      c.globalAlpha=ease(.814,.992,j);
      rect(c,'#fff',0,0,W,H);c.restore()
    }
  }
}
