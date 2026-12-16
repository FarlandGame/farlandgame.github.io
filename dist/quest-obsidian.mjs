// Surface maps for the visitor. The bevels, inclusions and scratches stay
// in the same eight-unit skin coordinates as the meadow avatar.
const {sin,cos,PI,max,min}=Math;
export function surface(w,h=w){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
export function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
export function fill(g,ink,x,y,w,h){g.fillStyle=ink;g.fillRect(x,y,w,h)}
export function line(g,ink,r,x,y,u,v){
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=r;g.strokeStyle=ink;g.stroke()
}
export function stops(gradient,...colors){
 colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));return gradient
}
export function linear(g,x,y,u,v,...colors){return stops(g.createLinearGradient(x,y,u,v),...colors)}
export function light(g,x,y,w,h,color){
 g.save();g.translate(x,y);g.scale(w,h);
 const q=g.createRadialGradient(0,0,0,0,0,1);
 const tail=Math.round(parseInt(color.slice(7,9),16)*.24).toString(16).padStart(2,'0');
 q.addColorStop(0,color);q.addColorStop(.42,color.slice(0,7)+tail);q.addColorStop(1,color.slice(0,7)+'00');
 fill(g,q,-1,-1,2,2);g.restore()
}
function disk(g,col,x,y,r){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=col;g.fill()
}
// Layer different frequencies of one tile. No full-size pixel readback.
export function grain(r){
 const a=surface(180),g=a.getContext('2d'),noise=g.createImageData(180,180);
 for(let i=0;i<noise.data.length;i+=4){
   const v=r()**2*254;noise.data[i]=v;noise.data[i+1]=v;noise.data[i+2]=v;noise.data[i+3]=255
 }
 g.putImageData(noise,0,0);return a
}
function rough(g,tile,x,y,w,h){
 g.save();g.globalCompositeOperation='overlay';
 for(const [d,a] of [[15,.39],[53,.37],[176,.44]]){
   g.globalAlpha=a;g.drawImage(tile,0,0,d,d,x,y,w,h)
 }
 g.globalAlpha=.48;
 for(let j=0;j<4;j++)for(let i=0;i<4;i++)g.drawImage(tile,x+w*i/4,y+h*j/4,w/4,h/4);
 g.restore()
}
export function makeStone(tile){
 const a=surface(832),g=a.getContext('2d'),r=random(125683);
 g.setTransform(104,0,0,104,416,416);
 fill(g,linear(g,-3,-4,2,3,'#484960','#171728','#0c0b10','#120b11'),-4,-4,8,8);
 // Scattered specular patches on a fractured oxide surface.
 for(let j=-4;j<4;j++)for(let i=-4;i<4;i++){
   const ix=i+.008,iy=j+.008;
   fill(g,r()>.52?'#ffffff08':'#00000026',i,j,1,1);
   line(g,'#aeaec92f',.009,ix,iy,ix+.99,iy);
   line(g,'#00000574',.009,i,j,i,j+.99);
   line(g,'#03020a9f',.014,i,j+.996,i+1,j+.996)
 }
 light(g,-4,-1,1,7,'#767ffb9c');light(g,4,-.3,1.35,6,'#ef0c2585');
 fill(g,linear(g,-4,-4,-3.93,-3.66,'#c8d4ff95','#7988ce34','#19162600'),-4,-4,8,.35);
 for(let k=0;k<1550;k++){
   const x=r()*8-4,y=r()*8-4,s=r()**3*.38+.01;
   line(g,k%4?'#04020b40':'#f0e2f431',.003+.013*r(),x,y,x+.38*s,y-s)
 }
 rough(g,tile,-4,-4,8,8);
 function split(x,y,angle,n,strength){
   let u=angle;
   for(let j=0;j<n;j++){
     u=.77*u+.23*angle+.99*(r()-.5);
     const d=.025+r()*.19,X=x+cos(u)*d,Y=y+sin(u)*d,sz=strength*(1-j/n)*(.55+r());
     line(g,'#000009a0',sz*2.7,x,y,X,Y);
     line(g,'#000002e6',sz*1.6,x,y,X,Y);
     line(g,x>0?'#f9857abb':'#bacbf6ad',sz*.48,x,y-sz,X,Y-sz);
     if(r()<.27)line(g,'#de142bac',sz*.5,x,y,X,Y);
     if(n>11&&r()<.21)split(x,y,u+(r()<.5?1:-1)*1.12,8,strength*.52);
     x=X;y=Y
   }
 }
 for(const s of [-1,1]){
   for(let j=0;j<20;j++){
     const a=2*PI*j/20;split(s*2+.87*cos(a),-1.5+.43*sin(a),a,7+Math.floor(24*r()),.012+r()*.042)
   }
   for(let i=0;i<9;i++)split(s*(.55+2.9*r()),1,i%2?1.35:4.78,10+11*r(),r()*.045);
   line(g,s>0?'#ff5362':'#c3d6ff',.047,3.98*s,-4,3.98*s,4);
   for(let j=0;j<72;j++){
     const y=r()*8-4,t=.008+.064*r();
     line(g,r()>.3?'#08040b':'#f1e4ff',t,4*s,y,(4-r()*.11)*s,y+.04)
   }
 }
 line(g,'#abaef4',.03,-4,-3.98,4,-3.98);
 return a
}
export function makeOptics(tile){
 const white=surface(392,196),iris=surface(300),rand=random(930432);
 let g=white.getContext('2d');
 g.setTransform(196,0,0,196,196,98);
 fill(g,stops(g.createRadialGradient(0,.15,.12,0,.1,1.24),
   '#dcb6a2','#f6e8cd','#ffe6ce','#9d4848','#34101c'),-1,-.5,2,1);
 for(const side of [-1,1]){
   for(let i=0;i<32;i++){
     let x=side,y=rand()- .5,d=.001+rand()**3*.018;
     for(let j=0;j<11;j++){
       const u=x-side*(.018+rand()*.064),v=y+(rand()-.5)*.084-.053*y;
       line(g,'#7d0f1cb2',d,x,y,u,v);
       if(rand()>.74)line(g,'#89222f77',d*.55,x,y,u-side*rand()*.1,v+(rand()-.5)*.12);
       d*=.83;x=u;y=v
     }
   }
 }
 rough(g,tile,-1,-.5,2,1);
 g=iris.getContext('2d');g.setTransform(149,0,0,149,150,150);
 disk(g,stops(g.createRadialGradient(0,0,0,0,0,1),'#170009','#000004','#690515','#fd441b','#3e030a','#080005','#030005'),0,0,1);
 // Interleaving fibres and pigment rings, viewed behind a wet cornea.
 for(let j=0;j<920;j++){
   const a=rand()*2*PI,d=.32+.3*rand(),l=d+(.94-d)*rand(),f=.018*sin(19*a);
   line(g,['#ff846b6f','#10000ac7','#25000bb0','#ffc8877f','#ff24179b'][j%5],
     .002+.017*rand(),d*cos(a),d*sin(a),l*cos(a+f),l*sin(a+f))
 }
 rough(g,tile,-1,-1,2,2);
 for(let i=0;i<24;i++){
   const a=i/24*PI*2;
   g.strokeStyle=i%4?'#ff9b745e':'#ffb886be';g.lineWidth=i%4?.009:.016;
   g.beginPath();g.arc(0,0,.77+rand()*.02,a,a+rand()*.16);g.stroke()
 }
 return {white,iris}
}
export function eye(g,optics,side,t,focus,heat,snap){
 g.save();g.translate(2*side,-1.5);
 light(g,0,.05,1.86,1.26,'#000004f8');
 const h=.5+heat*.184+side*.056*heat;
 fill(g,linear(g,0,-h,0,h,'#030108','#0f0c12','#1c0814',side===1?'#e0433e':'#b4b0d1'),-1.1,-h-.073,2.2,2*h+.175);
 fill(g,'#020006',-1.074,-h-.054,2.148,2*h+.109);
 if(!focus){g.restore();return}
 g.save();g.globalAlpha*=focus;
 g.beginPath();g.rect(-1,-h,2,h*2);g.clip();
 if(heat===0)fill(g,'#fffdfd',-1,-h,2,h*2);
 else{
   g.drawImage(optics.white,-1,-h,2,2*h);
   const shift=-.16*side+.24*(1-heat)*side+.046*sin(8*t)+.07*snap*sin(t*49);
   const r=.68+.12*heat+.048*side;
   const contraction=.56-.265*snap+.076*sin(12*t+.06*side);
   g.save();g.translate(shift,.021*cos(5*t)+.08*(1-heat));
   g.drawImage(optics.iris,-r,-r,r*2,r*2);
   disk(g,'#330008',0,0,contraction*r+.021);
   disk(g,'#030107',0,0,contraction*r);
   light(g,0,0,.22,.21,'#fd0922c4');
   light(g,0,0,.64,.012,'#ff362eb0');
   // The catchlight is stationary in lens space while the iris contracts.
   fill(g,linear(g,0,-.46,0,.29,'#080311ab','#0c0d1560','#2a1c3800','#38000b1c'),-1.5,-1,3,2);
   g.translate(-shift*.71,-.04);g.rotate(-.29);
   light(g,-.29,-.29,.31,.16,'#dcd7ff4a');
   fill(g,'#fff7eaf0',-.346,-.327,.105,.068);fill(g,'#ebf3ffda',-.21,-.327,.035,.068);
   disk(g,'#ffffff',-.36,-.21,.021);disk(g,'#ffffe4ac',.26,.267,.015);
   g.restore();
   fill(g,linear(g,0,-h,0,h,'#03010afc','#14021240','#5a030400','#41060914','#120008cf'),-1,-h,2,2*h);
   fill(g,linear(g,-1,0,1,0,'#1c0108c1','#13030a00','#28000000','#25020aca'),-1,-h,2,2*h);
   for(let k=0;k<16;k++){
     const x=.126*k-.97;
     line(g,'#1c000ac3',.024,x,-h,x+.024,-h+.024+.095*(.5+.5*cos(k*46)))
   }
   const glint=.043+.014*side+.009*cos(t*29);
   g.save();g.translate(shift,.021*cos(5*t)+.08*(1-heat));
   disk(g,'#ff2821',0,0,glint*1.6);disk(g,'#ffffe8',0,0,glint);
   light(g,0,0,.27,.25,'#fe6a3d8b');g.restore()
 }
 g.restore();
 if(heat){
   light(g,0,0,2.14,.91,'#fe0e2136');
   light(g,0,.022,2.49,.03,'#ff372d3e');
   // The edge of the socket catches the opposing light as the brow
   // snaps down. Break up the otherwise perfectly straight cutout.
   g.save();g.scale(side,1);
   const low=-h+(.11+.12*snap)*heat;
   g.beginPath();g.moveTo(-1.105,low);
   g.lineTo(-1.18,-h-.27);g.lineTo(.38,-h-.46);g.lineTo(1.11,-h-.37);
   g.lineTo(1.095,-h+.006);g.lineTo(.56,-h+.018);
   g.lineTo(-.45,low-.054);g.lineTo(-.57,low-.09);g.lineTo(-.62,low-.04);
   g.closePath();g.fillStyle=linear(g,0,-h-.32,0,low,'#09061000','#060407fa','#010006');g.fill();
   line(g,side>0?'#a8272b':'#564566',.013,-1.11,low,-.62,low-.04);
   line(g,'#f87261a3',.014,-.83,h+.04,.6,h+.04);
   g.restore()
 }
 g.restore()
}
