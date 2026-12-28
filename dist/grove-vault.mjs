// The front leaf rotates around its left hinge. Its back becomes visible at 90°.
export function vault(c,t,age,locked,hasKey){
 const {sin,cos,PI,abs,max,min}=Math;
 const phase=(a,b)=>{const x=max(0,min(1,(age-a)/(b-a)));return x*x*(3-2*x)};
 const turn=phase(.54,1.38),open=phase(1.42,2.56),awake=phase(2.26,3.14);
 function color(h,...a){const g=c.createLinearGradient(0,0,0,h);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g}
 function box(x,y,w,h,r,f,edge,weight=1){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();
  if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke()}
 }
 function disc(x,y,r,f){c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=f;c.fill()}
 function light(x,y,r,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,'#00ff9100');disc(x,y,r,g)
 }
 c.save(); c.translate(-179+sin(locked*58)*locked*3,-108);
 const bronze=color(106,'#ffe7a7','#b78950','#684532','#e7b870','#533932'),
 metal=color(106,'#84e1aa','#216a58','#11372f','#0c1f22'),
 leaf=color(106,'#206956','#145343','#103637','#0e1f23'),ink='#08111b';
 const jewel=locked?'#ff9f80':'#85ffc7';
 light(0,45,143,'#1bff9554');
 for(let x of [-53,32])box(x,100,21,10,2,ink,'#53443f');
 box(-61,4,133,100,8,'#102429','#071019',3);
 box(-64,0,126,104,7,metal,ink,3);
 box(-59,4,116,95,5,'#091e20',bronze,2.3);
 box(-54,9,106,85,4,'#020814','#357362');
 if(open){
  light(0,51,60,'#00ffb599');
  c.save();c.translate(0,51);
  c.globalAlpha=.65+.28*sin(t*3);
  for(let i=0;i<24;i++){
   c.rotate(PI/12);
   box(-.7,-36,1.4,i%3?3:6,.7,'#b6ffe7')
  }
  c.globalAlpha=1;
  for(let d of [-1,1]){
   c.save();c.scale(d,1);
   // Amber eyes under three stripes in the seal.
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(3+i*8,-8+i*6);c.lineTo(13+i*8,-23+i*7);c.lineTo(5+i*8,-19+i*7);c.fillStyle='#ffc371';c.fill()
   }
   light(11,2,13,'#ffb755bc');
   c.beginPath();c.moveTo(4,4);c.quadraticCurveTo(13,9,19,-1);c.quadraticCurveTo(12,-2,4,4);c.fillStyle='#ffeb95';c.fill();
   box(10,0,1.4,5,.7,ink);
   c.beginPath();c.moveTo(0,15);c.lineTo(5,10);c.lineTo(0,10);c.fillStyle='#ffbc70';c.fill();
   c.restore()
  }
  c.restore()
 }
 const arc=open*2.73,k=cos(arc);
 c.save(); c.translate(-53,51);c.transform(k,0,0,1+.11*sin(arc),0,0);
 if(abs(k)>.009){
  c.translate(53,-51);
  box(-54,8,106,87,4,leaf,'#6ead80',1.8);
  if(k>0){
   box(-48,14,94,75,2,leaf,bronze,1.6);
   box(-45,17,88,69,2,leaf,'#12332c');
   for(let y of [20,82])for(let x of [-42,40]){disc(x,y,2.6,bronze);disc(x,y,1,'#2c2722')}
   c.save();c.translate(-9,51);
   for(let [r,f] of [[30,ink],[27,bronze],[25,leaf],[20,bronze],[16,ink],[14,metal]])disc(0,0,r,f);
   c.rotate(turn*PI*1.5);
   for(let i=0;i<32;i++){
    c.rotate(PI/16);box(-.65,-24,1.3,i%4?2:4,.4,i?'#bfa97a':jewel)
   }
   for(let i=0;i<3;i++){
    c.rotate(PI*2/3);box(-1.6,-18,3.2,19,1,bronze);disc(0,-17,3.25,bronze)
   }
   disc(0,0,7,ink);disc(0,0,5.5,bronze);disc(0,0,3,'#20403c');
   c.restore();
   box(25,33,14,36,4,ink,bronze);
   disc(32,46,3.6,jewel);box(30,46,4,8,.5,jewel);
   light(32,46,17,jewel+'80');
   for(let i=0;i<3;i++)box(28+3*i,60,2,4,.7,i<=turn*3?jewel:'#31524a');
   if(age>0&&open<.14){
    const ins=phase(.06,.54);
    c.save();c.translate(32-28*(1-ins),46+20*(1-ins));c.rotate(-.43+turn*1.95);
    c.globalAlpha=phase(0,.2)*(1-phase(1.15,1.5));
    light(0,0,34,'#20ff91c4');
    box(-23,-1.8,24,3.6,.85,jewel,ink);
    box(-7,0,4,5,.75,jewel);
    disc(-26,0,8,jewel);disc(-26,0,4,'#14392c');c.restore()
   }
  }else{
   box(-48,13,94,77,3,ink,bronze);disc(0,51,16,metal);
   for(let y of [19,48,77])box(-40,y,80,7,2,bronze,'#453e36');
  }
 }
 c.restore();
 c.fillStyle=bronze;c.fillRect(-54+106*k,7,sin(arc)*7,88);
 for(let y of [18,66]){box(-59,y,10,19,2,bronze,ink);box(-60,y+5,12,8,1,metal,'#9a7c46')}
 if(!age){
  light(0,-17,22,hasKey?'#46ffc744':'#ffc86c33');
  const y=-18+sin(t*3)*2;
  c.strokeStyle=hasKey?'#a8ffcc':'#e2cba2';c.lineWidth=2;c.beginPath();
  c.arc(0,y-2,4,PI,hasKey?.18:0);c.stroke();box(-6,y-2,12,9,2,c.strokeStyle);
  disc(0,y+2,1.45,ink)
 }
 if(awake){
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=awake;
  light(0,48,113,'#42ff9890');
  for(let i=0;i<55;i++){
   const a=2.4*i+awake*.7,q=awake*(28+i*2.12);
   disc(q*cos(a),49+q*sin(a)*.73,.55+i%4*.32,i%3?'#85ffb5':'#ffbe62')
  }
  c.restore()
 }
 c.restore()
}
