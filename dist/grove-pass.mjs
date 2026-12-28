// The split in the old slate leads under a sunken aqueduct.
export const entrance=[-2420,-1660];
export const westTrail=[[0,0],[-155,-76],[-330,-170],[-455,-355],[-468,-564],[-698,-688],[-819,-895],[-1002,-1048],[-1304,-1085],[-1460,-1240],[-1550,-1470],[-1735,-1566],[-1900,-1615],[-2080,-1598],[-2250,-1680],entrance];
export function passArt({canvas,random,light}){
 const {cos,sin,PI,floor}=Math;
 const img=canvas(620,470),g=img.getContext('2d',{willReadFrequently:true}),rng=random(769);
 g.translate(310,406);g.lineJoin='round';
 function stroke(c,p,col,w=1,fill){
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const cut=(a,b,y,z)=>[a,y,b,z,b-2,z+25,a+1,y+25];
 function block(p,col){
  stroke(g,p,'#080c1a',2,col);
  stroke(g,p.slice(0,4),'#90bcbc6b',2);
  for(let i=0;i<20;i++){
   const u=rng(),v=rng(),a=(1-u)*(1-v),b=u*(1-v),c=v*u,d=v*(1-u);
   g.fillStyle=i%4?'#000b1f52':'#c5efee40';
   g.fillRect(a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7],1+rng()*3,1.3)
  }
 }
 const colors=['#222b3c','#2a364a','#1b2332','#182332','#39404e'];
 const paint=()=>colors[floor(rng()*colors.length)];
 light(g,0,-70,273,'#04071aff',.74);
 g.fillStyle='#030817';g.beginPath();g.arc(0,-144,115,PI,2*PI);g.lineTo(115,7);g.lineTo(-115,7);g.fill();
 for(let i=0;i<4;i++){
  g.strokeStyle=['#314758','#152d40','#14323e','#0a1f2c'][i];g.lineWidth=10;
  const x=114-i*12;
  g.beginPath();g.moveTo(-x,4);g.arc(0,-144+i*9,x,PI,2*PI);g.lineTo(x,2);g.stroke()
 }
 for(let i=0;i<6;i++){
  const x=66+i*14,y=-15+i*9;
  block([-x,y,x,y,x+13,y+9,-x-13,y+9],i%2?'#30434a':'#23323a');
  stroke(g,[-x,y,x,y],'#4e7d77',1.5)
 }
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  for(let j=0;j<10;j++){
   const y=-30*j;
   for(let i=0;i<3;i++){
    const x=140+i*39+(j%2)*14;
    if(j>8-i*3)continue;
    block(cut(x,x+45,y-29,y-28+rng()*3),paint())
   }
  }
  for(let i=0;i<6;i++)block(cut(107,171,-25-i*26,-25-i*26),paint());
  for(let i=0;i<8;i++){
   const a=i*PI/16,b=a+PI/16*.97;
   block([186*cos(a),-150-186*sin(a),186*cos(b),-150-186*sin(b),107*cos(b),-150-107*sin(b),107*cos(a),-150-107*sin(a)],paint());
   stroke(g,[125*cos(a),-150-125*sin(a),125*cos(b),-150-125*sin(b)],'#649f8c',2)
  }
  for(const [y,w,h] of [[-154,44,13],[-142,40,7],[-24,39,11],[-13,45,16]])block([139-w,y,139+w,y,139+w,y+h,139-w,y+h],paint());
  for(const x of [114,123,154,163])stroke(g,[x,-133,x,-26],'#91b3ac4d',2);
  for(let j=0;j<170;j++){
   const a=rng()*1.48,r=164+rng()*28,x=r*cos(a),y=-150-r*sin(a),n=5+rng()**4*63;
   stroke(g,[x,y,x-2,y+n*.45,x+1,y+n],j%3?'#132c2f':'#1a4446',rng()*4+1);
   if(j%3===0)stroke(g,[x-3,y,x+1,y+2],'#79b69d99',2)
  }
  for(let j=0;j<27;j++){
   const x=105+rng()*155,y=rng()*26,w=rng()*14+6;
   block([x-w,y-3,x-w*.7,y-w,x+w*.5,y-w*.72,x+w,y],paint())
  }
  for(let f=0;f<12;f++){
   const x=235-f*6,y=-97-10*f;
   stroke(g,[x,y,x+13,y+9,x+6,y+21],'#111321',3)
  }
  g.restore()
 }
 block([-31,-354,31,-354,22,-249,-22,-249],'#394659');
 stroke(g,[0,-342,23,-304,0,-266,-23,-304],'#d4b473',2,'#051722');
 stroke(g,[0,-322,11,-304,0,-286,-11,-304],'#96ffcd',2,'#1f9379');
 for(let i=0;i<4;i++)stroke(g,[-85-i*12,-248+i*15,-34,-214+i*10,22,-211+i*9,91,-247+i*11],'#060d1c',3);
 return function draw(c,t,done){
  const [x,y]=entrance;c.save();c.translate(x,y-94);
  c.drawImage(img,-310,-406);
  light(c,0,-79,151,done?'#ffc97152':'#00eeac4c',1.3);
  light(c,0,-303,50,'#45f6b8a8');
  light(c,0,5,178,'#3bfeb84d',.34);
  for(const side of [-1,1]){
   const a=side*139;
   stroke(c,[a,-119,a+14,-80,a,-42,a-14,-80],'#ab9667',2,'#0e242a');
   stroke(c,[a,-104,a+7,-80,a,-56,a-7,-80],'#d1ffe7',1,'#56ffd0');
   light(c,a,-80,82+9*cos(t*3+side),'#2fffcaaa');
   light(c,a+side*44,-8,52,'#40edb668')
  }
  for(let i=0;i<54;i++){
   const u=(i*.447+t*.22)%1,a=101*sin(i*7.89)+sin(t+i)*9,b=42-246*u;
   c.globalAlpha=sin(u*PI);c.fillStyle=i%4?'#9debc0':'#fff9a2';c.fillRect(a,b,1.7,i%4?2:4);
   if(i%4===0)light(c,a,b,13,'#79ffab8b')
  }
  c.restore()
 }
}
