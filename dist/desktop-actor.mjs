// Farland at the threshold. Head-local coordinates; the eyes are 184 units apart.
// The actor, grip and door have independent pivots so the hand stays on the edge.
const {sin,cos,min,max,abs,pow,PI}=Math
const ink='#170d19',edge='#501626',red='#ff3b34',snow='#fff8e9',tau=PI*2
const sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x))
const cache=new Map()
function pen(c){
 function path(d){
   if(!cache.has(d))cache.set(d,new Path2D(d))
   return cache.get(d)
 }
 function paint(color,stroke,width=1,shape){
   if(color){c.fillStyle=color;shape?c.fill(shape):c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;shape?c.stroke(shape):c.stroke()}
 }
 const p=(d,a,b,w)=>paint(a,b,w,path(d))
 const line=(d,b,w)=>p(d,null,b,w)
 function oval(x,y,rx,ry,col,st,w=1){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(col,st,w)
 }
 function shade(g,colors){colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 const grad=(x,y,u,v,...a)=>shade(c.createLinearGradient(x,y,u,v),a)
 function light(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function move(x,y,r=0,a=1,b=a){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(a,b)}
 return {p,line,path,paint,oval,grad,light,move,end:()=>c.restore()}
}
function coat(c,B,t,wind){
 const {p,line,move,end,grad}=B
 // Dress shirt, double lapel and a red lining under the rim light.
 p('M-494 1070L-431 388Q-419 331 -345 300L-173 214L-100 140L126 165L169 216Q399 279 442 330Q505 441 554 1100Z',
 grad(-300,520,448,364,'#070511','#211524','#0a0712','#2c1622','#110c17'),ink,3)
 p('M123 179L168 209Q388 267 444 329L468 414L423 346L430 380Q399 315 123 206Z',grad(175,206,415,350,'#70061c','#ff1c24','#fa6640'))
 p('M-119 182L-70 171L92 157L153 225L24 641L-157 260Z',grad(-95,226,11,490,'#85464e','#ffdfd2','#bc8b89','#593445'),ink,3)
 p('M-97 83Q-81 167 -128 225L-19 330L102 221L108 92Z',grad(-108,196,95,223,'#742b30','#d17f6b','#45192a'),ink,3)
 p('M-95 110L103 122L99 229L-4 309L-77 192L-103 179Z','#3c1220')
 p('M-153 198L-102 146L-92 202L-18 310L-89 377Z M-18 310L85 215L99 175L137 211L73 366Z',grad(0,204,0,360,'#915660','#f6cfc3','#fbe4d9'),edge,2)
 p('M-86 351L-25 304L-92 377Z M-5 314L75 369L50 386Z','#9f6b6d')
 p('M-147 185L-250 305L-182 331L-247 347L50 782L-115 301Z M127 174L220 303L176 323L250 360L-37 774L98 302Z',grad(-240,224,220,421,'#51313f','#100e1a','#20182a','#090812','#2d1b25'),ink,3)
 line('M-241 345L-167 329L-243 302M225 306L174 325L244 359L78 593M144 218L111 294L54 490','#714453',2)
 p('M375 335L405 373L343 714L342 509L322 573ZM-399 383L-374 594L-331 450L-358 718L-400 548Z','#08050edb')
 // The seam follows the shoulder. Short parallel stitches and a fold
 // catch the light at different angles when he leans into the doorway.
 p('M266 248Q392 287 440 329L452 365Q414 309 266 248Z',grad(290,264,440,343,'#772132','#fa5147','#ffb180'))
 p('M362 303Q408 332 400 386L383 496L362 546Q390 348 362 303ZM347 354L333 422L329 396Z',
    grad(333,320,410,552,'#a94e4933','#e5645140','#0e0b2110'))
 line('M291 264Q411 309 409 359L372 648','#81393e',1.25)
 c.setLineDash([3.5,4])
 line('M289 266Q406 315 404 358L366 649 M133 207L212 302L167 328L230 362L40 632 M-140 202L-235 300L-168 330L-238 349','#f1947d40',1.3)
 c.setLineDash([])
 p('M183 492L233 452L240 470L299 449L323 476Z','#980a2b')
 p('M207 479L300 449L254 474ZM226 467L232 451L247 468Z','#ff493d')
 p('M178 488L331 471L329 494L185 513Z','#201420','#402533',2)
 // A satin edge and a gold chain that follows the chest, with lag on the tie.
 p('M133 185L209 297L176 319L196 294Z M84 419L217 352L240 366L103 534Z',grad(120,289,228,382,'#8762731c','#af6e6f22','#381c2600'))
 line('M121 205L104 299L7 642M-134 204L-113 303L-9 617','#c9807b52',1.7)
 move(175,359,-.24)
 p('M0 -21L8 -8L21 0L8 8L0 21L-8 8L-21 0L-8 -8Z',grad(-14,-16,10,12,'#d37631','#ffedaf','#a05632','#ffe390'),ink,1.8)
 p('M0 -13L9 0L0 13L-9 0Z','#7f0220')
 p('M0 -12L8 0L0 -2L-6 0Z','#ff6561')
 line('M-2 -10L-7 -1','#fffabb',1.6)
 end()
 const sag=30+wind*3
 c.beginPath();c.moveTo(176,375);c.quadraticCurveTo(227,420+sag,282,360)
 B.paint(null,'#1c1120',5)
 c.setLineDash([3.5,2])
 B.paint(null,grad(176,350,291,367,'#e8c280','#915037','#ffdd8d','#975833'),2.1)
 c.setLineDash([])
 B.oval(282,360,3.8,3.8,'#f8cb78')
 move(-12,302,wind*.066+sin(t*3)*.024)
 p('M-28 0L-49 14L-25 83L-4 91L22 77L38 19L22 1Z',grad(-44,10,26,27,'#450323','#da1832','#7f0220','#4a031b'),ink,3)
 p('M-24 79L20 77L59 392L12 449L-51 397Z',grad(-46,90,39,88,'#590620','#a40726','#e61b38','#56031c'),ink,2)
 p('M-42 21L-33 22L-18 81L-27 74Z M17 7L26 18L14 56L17 21Z M-13 86L10 80L0 99Z','#49122ac7')
 line('M-35 12L-23 5L3 5 M18 80L25 129','#fd8e6e',1.2)
 p('M-23 80L-9 82L-27 228Z M-37 14L-12 5L-22 60Z','#ff4b48')
 p('M-18 108L13 105L15 119L9 112L-7 114L-6 129L9 128L10 138L6 134L-5 135L-3 154L3 157L-16 158L-12 154L-15 113Z','#ffcc7c')
 end()
}
// The upper and lower lids meet along the same arc. Reflections and the
// coloured rim stay clipped to the cornea even at the edges of a blink.
function eye(c,B,side,m,t,stress,reflection){
 const {move,end,p,paint,grad,oval,line,light}=B
 const left=side<0,blink=sat(m.lids),wide=(.93+.12*stress)*blink
 const X=side*(m.gaze*21-1.2+.36*sin(2.7*t))-5
 const Y=1.1+1.2*sin(t*2.4)-stress*2.6
 const R=23.8-stress*2.1
 move(left?-90:94,left?2:-1,side*(-.095-.042*m.smile),side*(left?.94:.9),1)
 const lift=left?m.brow||0:0
 move(0,-43-10*stress-9*lift+1.6*sin(3*t),.118*(1-blink)-.04+.085*lift)
 p('M-63 26Q-28 -10 14 -10Q50 -7 75 -1Q38 -4 9 1Q-24 4 -57 29Z',grad(-60,0,68,0,'#150a16','#291621','#4c2128'),'#210c18',1.35)
 line('M-60 22Q-31 -3 -4 -11M-48 16Q-19 -7 29 -11M17 -5L67 -2','#3a1622ae',1.3);end()
 const top=19-wide*50,bottom=19+wide*14
 c.beginPath();c.moveTo(-58,10)
 c.bezierCurveTo(-34,top-2,20,top+4,61,-5)
 c.bezierCurveTo(20,bottom+4,-34,bottom-2,-58,10)
 c.closePath()
 if(blink>.015){
  paint(grad(0,-18,0,23,'#614051','#d6b2ae','#ffede1'))
  c.save();c.clip()
  oval(X,Y,R,R*1.08,grad(X,Y-25,X,Y+25,'#100d1c','#221827','#42506b','#c6cfe1','#f2bc8a'),'#241322',2.1)
  c.save();c.clip()
  move(X,Y,t*.009)
  // Radial streaks are batched by value, so a detail pass stays cheap.
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let i=j;i<65;i+=3){
    const h=tau*i/65+sin(i*3.79)*.018,u=9+3*sin(i*11.6)+j,v=R-1.2+cos(i*31.7)
    c.moveTo(cos(h)*u,sin(h)*u*1.08);c.lineTo(cos(h)*v,sin(h)*v*1.08)
   }
   paint(null,['#0a0b254e','#708aad61','#eedad13b'][j],.65+.29*j)
  }
  const pupil=9.8-stress*2.1-2.3*reflection
  oval(0,0,pupil,pupil*1.07,'#0b0612','#271421',1.3)
  oval(0,0,R-2,(R-2)*1.08,null,'#8f8ead52',.75)
  if(reflection>.02){
   c.globalAlpha=reflection
   light(2,12,36,'#28ffbfb9')
   oval(0,0,16.5,17.2,null,'#83ffeb',.54)
   oval(0,0,15.8,16.5,null,'#ccfff788',.31)
   for(let i=0;i<10;i++){
    const k=1.45+i*.69
    oval(cos(k)*16.5,sin(k)*17.2,.36,.47,'#c1fff8')
   }
  }
  end()
  if(stress>.06)light(X-4,Y+16,19,'#fe5933a8')
  // The window lights move over each curved iris as his head turns.
  move(X+side*(6.1+8*m.tilt),Y-5,side*(-.21+m.tilt*.63),side,1)
  p('M-4 -5L3 -5L0 0L-8 2Z M5 -5L10 -4L8 -1L2 0Z','#dcefff99')
  p('M-8 3L0 1L-2 5L-9 6Z M1 1L9 0L5 4L-1 5Z','#bfdcff44')
  end()
  c.restore()
  c.fillStyle=grad(0,top*.66,0,22,'#10051ec9','#43182300');c.fillRect(-66,-50,132,104)
  oval(X+side*8,Y-5,3.2,2.3,'#fff9ec')
  oval(X+side*13,Y-2,1.25,.91,'#ffe9de')
  oval(X-side*10,Y+12,1.23,1.13,'#ffefe9')
  line('M-58 10Q-54 13 -47 14','#ffd2cc',1.1)
  c.restore()
 }
 c.beginPath();c.moveTo(-60,11)
 c.bezierCurveTo(-34,top-10,15,top-6,58,-12)
 c.lineTo(72,-15);c.lineTo(63,-7);c.lineTo(74,-10);c.lineTo(52,2)
 c.bezierCurveTo(18,top+4,-34,top-2,-60,11)
 paint('#210e1a','#210a16',1.3)
 c.beginPath();c.moveTo(-46,-1);c.quadraticCurveTo(-13,top-23,40,top*.51-9);paint(null,'#763043',1.5)
 c.beginPath();c.moveTo(59,-5);c.bezierCurveTo(24,bottom+5,-6,bottom+1,-35,bottom-2);paint(null,'#79323d',1.45)
 line('M47 7L54 7M54 1L62 1M48 -11L58 -18','#572534',1.2)
 c.beginPath();c.moveTo(-16,bottom*.84+3);c.quadraticCurveTo(18,bottom*.94+6,41,18);paint(null,'#9d4d4f88',1.4)
 end()
}
function lips(c,B,m,t){
 const {move,end,paint,grad,p,line}=B
 const a=m.open,s=m.smile,H=1+51*a,V=s*14
 move(13+2*m.gaze,141+1.5*sin(4*t),-.018-.051*s,.51+.31*s+.129*a,1)
 if(a<.060){
  c.beginPath();c.moveTo(-73,-V*1.18)
  c.bezierCurveTo(-24,-3+V*.46,7,-2+V*.54,66,-V*.81)
  c.bezierCurveTo(37,1+V*.35,-15,5+V*.52,-73,-V*1.18);paint('#602231')
  line('M-13 9L7 8','#ffead0',1.9)
  end();return
 }
 if(a<.065&&s<.15){
  p('M-72 0Q-9 -6 70 0Q18 1 4 2Q-34 2 -72 0Z','#622434');line('M-9 10L11 9','#ffe0c5',2);end();return
 }
 c.beginPath();c.moveTo(-76,-V-3*s);c.quadraticCurveTo(-11,-1+V*.29,73,-V*.74)
 c.bezierCurveTo(40,1+H*.69,33,H+1,2,H);c.quadraticCurveTo(-34,H,-76,-V-3*s);c.closePath()
 paint(grad(0,-9,0,48,'#270813','#6d202c','#ad3442'),'#5b222c',2.4)
 c.save();c.clip()
 if(s>.18||a>.04){
  c.beginPath();c.moveTo(-75,-32);c.lineTo(67,-32);c.lineTo(59,-V*.52+5)
  c.quadraticCurveTo(5,5+7*a+4*s,-58,-V*.81+5);paint('#fff0dd','#672329',1)
  if(a>.28)p('M-56 -4L-45 1L-48 6L-54 2ZM44 2L54 -3L49 7Z','#ffe4d5')
  c.beginPath();c.moveTo(-44,H);c.bezierCurveTo(-27,H-36*a,12,H-40*a,40,H-4);c.lineTo(26,H+7);c.lineTo(-38,H+3)
  paint('#e66c70','#65172b',1.5)
 }
 c.restore()
 c.beginPath();c.moveTo(-78,-V-3*s);c.quadraticCurveTo(-3,V*.26,75,-V*.74);paint(null,'#461720',2.6)
 move(0,H+11);p('M-19 -3Q-2 2 24 -3Q15 6 6 6Z','#b85b52aa');line('M-7 -6L5 -6','#fff5dc',2.2);end()
 end()
}
function face(c,B,m,t,stress,reflection){
 const {p,move,end,grad,line,light,paint,oval}=B
 // The ear catches the light through the gap. The jaw pivots under the cheeks.
 p('M-191 -15Q-248 -61 -232 7Q-221 65 -176 78L-155 63Z',grad(-235,0,-169,-13,'#ffb595','#a24e50','#ff8b76'),ink,3)
 p('M-219 -10Q-225 5 -202 28L-211 17Q-204 51 -187 46L-189 5Z','#842939')
 line('M-226 5Q-235 -34 -198 -4','#fed1b4',4)
 p('M167 -16Q224 -48 207 10Q197 51 171 64Z','#c96256',ink,3)
 const J=242+19*m.open
 c.beginPath();c.moveTo(-189,-137);c.bezierCurveTo(-184,-284,174,-268,188,-128)
 c.bezierCurveTo(199,-2,173,88,150,127)
 c.bezierCurveTo(125,162,60,J-9,27,J);c.quadraticCurveTo(12,J+2,0,J-3)
 c.bezierCurveTo(-61,J-35,-142,148,-164,101);c.quadraticCurveTo(-194,44,-189,-137);c.closePath()
 paint(grad(-105,-155,31,210,'#903641','#f28b79','#ffc8ae','#ffddbf'),'#400d19',3)
 c.save();c.clip()
 p('M-202 -100Q-164 96 -102 171L-190 100ZM179 -28Q174 136 84 211L189 132Z','#da685a88')
 light(-101,83,98,'#ff58493b');light(124,66,79,'#ee634738')
 for(let j=0;j<7;j++){
  for(const s of [-1,1]){
   move(s*(83+8*j),59+5*sin(j*.7),-.29);line('M0 0L-6 10','#c859524f',1.25);end()
  }
 }
 // The fringe casts a broken shadow on the temples. Soft fill from the
 // corridor and a narrow warm edge carve out the cheeks and the chin.
 const sh=sin(t*3)*3
 move(0,sh)
 p('M-225 -220L227 -261L202 81Q118 28 41 34Q-60 20 -201 50Z',grad(0,-148,-10,20,'#310c23cf','#501325a8','#92304600'))
 p('M-204 -75Q-85 -130 -79 -149Q-112 -47 -158 -20Q-78 -37 -39 -90Q-50 -66 -45 -34L-9 -104Q-12 -5 66 55Q3 -13 39 -85L123 -126L173 -25L139 -211L-180 -245Z','#440c218a')
 p('M-191 -18Q-149 71 -128 82Q-142 76 -160 56L-153 119L-188 95Z M198 -29L146 -106L186 79Z','#8134437d')
 end()
 light(-121,63,117,'#ffb89e52')
 light(115,44,147,'#d55f5664')
 p('M164 -80L196 -68L200 153L10 271L14 231Q51 218 136 132Q178 72 164 -80Z',
    grad(172,0,38,212,'#e04d4792','#e8735179','#d2896c63'))
 p('M19 -7Q21 26 35 68L36 72Q31 82 12 94L21 73Z',
    grad(23,21,39,75,'#b54c4c00','#b96151a1','#ab483e'))
 p('M21 78L37 72Q31 82 11 93L16 87L24 84Z M2 89L9 92L14 90L9 95Z','#c26151a9')
 line('M27 84Q30 78 34 80M2 86L-3 84','#91443e',1.4)
 p('M14 42L9 73L16 68Z M8 77L15 73L9 80Z','#fff3daa6')
 light(15,70,17,'#ffdbaf5b')
 eye(c,B,-1,m,t,stress,reflection);eye(c,B,1,m,t,stress,reflection);lips(c,B,m,t)
 c.restore()
 oval(-170,72,5.5,5,'#ffcb94','#5b3041',1.8)
}
// A collection of tapered locks, each with a separate reflected-light band.
// Axes follow the two cubic contours of a lock from its root to its point.
const locks=[
 [-16,-242,-218,-359,-315,-167,-390,-218,-288,-120,-176,-207,1],
 [-3,-248,-191,-307,-236,-67,-372,-136,-281,-57,-156,-106,1],
 [70,-272,-73,-460,-232,-305,-332,-326,-266,-255,-98,-183,0],
 [122,-260,246,-359,319,-141,359,-186,315,-88,147,-199,0],
 [133,-224,317,-232,220,-62,325,-53,279,-27,126,-73,0],
 [119,-187,257,-160,208,29,280,4,236,63,150,4,0],
 [99,-196,240,-157,192,21,222,72,183,50,157,-61,1],
 [-5,-248,-219,-158,-263,-59,-315,-109,-261,-37,-218,-39,1],
 [-153,-154,-264,-117,-202,28,-278,17,-215,64,-127,-27,0],
 [-57,-204,-212,-151,-179,11,-113,75,-187,43,-237,-83,1],
 [-145,-125,-227,-24,-118,73,-159,115,-93,57,-165,45,0],
 [-170,-240,-294,-204,-277,12,-341,-4,-298,35,-174,-57,0],
 [-18,-235,-166,-203,-188,-40,-321,-72,-226,2,-136,-52,1],
 [31,-211,-79,-190,-113,-40,-262,-27,-145,-1,-50,-67,1],
 [-21,-250,-136,-226,-284,-159,-336,-257,-297,-134,-201,-162,0],
 [73,-225,213,-217,143,-64,242,-17,207,-44,253,-204,0],
 [60,-198,157,-240,180,-117,166,-52,215,-95,182,-262,1],
 [72,-217,-37,-262,-86,-48,-161,-17,-66,-44,-51,-116,1],
 [47,-189,-38,-156,-35,-12,74,55,14,-2,26,-99,1]
]
function hair(c,B,t,wave,front){
 const {p,line,move,end,grad,paint}=B
 if(!front){
  p('M-216 75Q-222 9 -266 24Q-235 -1 -238 -102L-293 -155L-252 -178Q-287 -261 -187 -292Q-143 -369 -37 -348Q84 -425 154 -311Q291 -319 273 -173Q303 -83 239 -12L219 51L200 27L186 88L143 -135L14 -149L-175 -96L-183 82Z',grad(-193,-273,195,-26,'#30232c','#070612','#200d1b'),red,3)
  p('M-167 29Q-206 128 -162 154L-193 145L-184 221Q-274 118 -216 12L-249 64L-238 -52ZM170 -17L211 42L203 29Q187 104 223 97Q200 134 172 92L166 159L151 134Z','#110916','#67101b',2)
  return
 }
 p('M-196 -51Q-176 -132 -40 -224L35 -180L81 -206L191 -92L223 -196L131 -299L-159 -310L-235 -198Z','#140d18')
 for(let i=0;i<locks.length;i++){
  const [x,y,a,b,d,e,u,v,j,k,l,m,lit]=locks[i]
  const recoil=ease((t-12.78-i*.004)*7)*Math.exp(-4*max(0,t-12.99))*sin(max(0,t-12.76)*17-i*.27)
  move(x,y,(.006+.002*(i%4))*sin(3*t+i*.53)+wave*(.028+i*.0012)+.011*cos(t*5+i*.83)+.056*recoil);c.translate(-x,-y)
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);c.bezierCurveTo(j,k,l,m,x,y)
  const onRight=u>0
  paint(grad(x,y,u,v,'#100913',(lit?'#241824':'#1c101d'),onRight?'#230c17':'#100c18'),ink,2)
  c.save();c.clip()
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);c.bezierCurveTo((j+d*2)/3,(k+e*2)/3,(l+a*2)/3,(m+b*2)/3,x,y)
  paint(grad(x,y,u,v,'#241421',(lit?'#57313a':'#321420'),onRight?'#a42224':'#361c2a'))
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);paint(null,onRight?'#ff3e2e':'#ac555160',onRight?4.8:2)
  if(i>7){
    // Fine break-up between clumps follows the wind around each root.
    for(let k0=0;k0<2;k0++){
     c.beginPath()
     for(let r=0;r<4;r++){
      const f=.09+.38*k0+.032*r+.01*sin(r+i)
      c.moveTo(x,y)
      c.bezierCurveTo(a+(l-a)*f,b+(m-b)*f,d+(j-d)*f,e+(k-e)*f,u,v)
     }
     paint(null,k0?'#07071561':onRight?'#ff898349':'#f9bdac38',k0?1.3:.87)
    }
  }
  if(lit){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo((a*3+l)/4,(b*3+m)/4,(d*3+j)/4,(e*3+k)/4,u,v)
    paint(null,grad(x,y,u,v,'#26132300','#a9696caa','#110a1900'),1.8)
    const band=-153+18*sin(t*1.65+.3)+27*wave
    c.fillStyle=grad(0,band-45,0,band+23,'#dcbffd00','#ffdcb232','#d88bac00')
    c.fillRect(-390,band-45,780,68)
    p('M-310 -136Q-182 -79 -69 -147L-109 -107L-94 -108Q-169 -65 -292 -96Z','#ef938814')
  }
  end();end()
 }
 move(0,0,wave*.02)
 line('M70 -218Q-14 -235 0 -49Q21 39 85 57M43 -219Q-47 -215 -53 -66M19 -176Q-106 -2 -270 -5M-176 -133Q-244 37 -112 96','#280f1c',2)
 line('M250 -141Q304 -77 240 -4Q221 26 255 37 M178 -242C292 -309 383 -192 321 -117M-107 -268Q-231 -315 -303 -268','#ff4036',1.7)
 line('M-141 -198Q-278 -179 -344 -283M-84 -169Q-228 -204 -299 -336M-175 -142Q-259 -9 -228 7','#462534',2)
 end()
}
function shades(c,B,t,wave){
 const {p,line,move,end,grad}=B
 move(8,-242,.129+.012*wave,1.04)
 line('M-204 7Q-245 59 -224 103M198 2Q230 16 223 67','#371820',11)
 line('M-215 13Q-252 66 -231 84M201 6L230 35','#bb7349',3)
 for(let s of [-1,1]){
  move(s*10,3,-.13*s,s*(s===1?.93:1.04),1)
  p('M8 -19Q64 -67 185 -43Q213 -40 206 -11L190 32Q180 56 141 56L67 44Q14 40 8 -19Z',grad(11,-31,131,57,'#1f1621','#09050e','#190a11','#09050c'),'#50333a',6)
  line('M10 -20Q71 -65 186 -44Q208 -42 206 -15',grad(7,-50,199,-45,'#44262a','#efa68f',s<0?'#693033':'#fd4126'),2.8)
  p('M132 -43Q158 -26 161 10L192 -25L181 -35Z',grad(170,-48,153,16,'#ffe7c0','#ff9b8499','#f46a6000'))
  p('M38 -21L61 -29L95 43L63 36Z','#ffd4d009')
  c.save()
  c.clip(B.path('M11 -19Q64 -64 185 -41Q210 -38 204 -11L188 32Q180 56 141 54L67 42Q17 40 11 -19Z'))
  const travel=sin(t*.94+.22*s)*38+wave*17
  move(101+travel,-11,.24,1)
  p('M-58 -61L-26 -53L-48 50L-78 33Z M-21 -51L9 -45L-8 53L-42 52Z M15 -43L52 -39L41 45L-2 54Z',
    grad(-16,-48,13,58,'#ffd8ac2c','#bcaeef15','#2150ad00'))
  line('M-80 -8Q0 3 81 32','#0610248a',4)
  end()
  const sweep=120+168*sin(t*1.65+.54*s)
  c.translate(sweep,0)
  p('M-65 -68L-38 -68L45 69L18 69ZM-32 -68L-25 -68L57 69L51 69Z',
    grad(-46,-38,30,61,'#ffe4bf03','#ffecc624','#c6def103'))
  c.restore()
  line('M32 26Q45 36 84 41M163 52Q185 50 189 29','#ed967c75',1.8)
  p('M201 -29L219 -22L214 -8L196 -11Z','#ce7e47','#471d24',2)
  line('M201 -28L216 -22','#ffdfa0',3);end()
 }
 p('M-26 -21Q0 -13 31 -21L24 -5Q0 -13 -18 2Z','#211420','#9c6352',1.6)
 end()
}
function glove(c,B,t,m){
 const {p,move,end,grad,line,light,oval}=B
 const dip=m.gripY-445,press=sin(t*2.45)*.27+.5,jolt=ease((t-12.72)*8)-ease((t-13.25)*4)
 move(0,dip/cos(m.angle),-.035-.055*press,.95+jolt*.05)
 // Back of glove passes behind the panel, then four knuckles curl over its lip.
 p('M-20 -112Q41 -120 54 -80Q70 -14 58 55Q50 102 11 109L-4 82L-4 -46Z',
    grad(8,-118,30,106,'#fff1de','#ffceb5','#c77269','#70212a'),'#b43d43',2.5)
 line('M50 -88Q71 -27 52 73','#ffe3cc',3)
 for(let i=3;i>=0;i--){
  const reach=ease((t-6.55-.08*i)*4)*(1-ease((t-7.12-.07*i)*6))
  const flex=sin(4.2*t-i*.7)*.35+.52+1.18*jolt-reach*(i===0?2.45:.83)
    +.55*sin(i*.94+15*t)*ease((t-12.72)*3)*(1-ease((t-14.75)*5))
  const curl=ease((t-11.13-i*.092)*1.5)*(1-ease((t-12.74-i*.021)*5))
  move(14+flex*1.4+9*curl,-90+56*i+2*flex,(-.25+.111*i)-flex*.077+curl*(i-1.5)*.054,
    [1.01,1,.90,.71][i]-.032*flex-.033*curl,[.89,1,.96,.82][i])
  p('M34 22Q29 36 7 37L-30 34L-95 34Q-132 23 -113 -6L-49 -30L9 -28Z','#45101cf0')
  p('M-16 -32Q27 -37 36 -20Q50 3 39 22Q35 33 11 31L-34 21Q-63 25 -99 24C-128 24 -138 -4 -112 -17L-59 -33Q-45 -38 -16 -32Z',
    grad(-85,30,-82,-36,'#a06669','#e6b1a7','#ffe1ce','#fff9ec'),'#69222c',2.4)
  p('M-125 2Q-123 22 -99 23L-41 19L-29 12L9 25L24 25L14 28L-29 22L-95 27Q-120 26 -125 2Z','#904b59')
  p('M-55 -31L-31 -24L-16 7L-29 16L-19 2L-32 -19Z M18 -18L27 -2L23 14L21 0Z','#bf747368')
  p('M-70 -28L-55 -35L-21 -31Q28 -40 35 -21L43 -5L39 18L28 21L21 -10L13 -20L-26 -21L-48 -29Z',snow)
  line('M-32 -30Q28 -44 38 -18Q49 7 37 26','#fff9eb',4)
  line('M-111 -15Q-85 -25 -60 -30','#ffe8ce',2)
  line('M-42 -26Q-26 -24 -22 -12M-48 18L-29 14L-24 9M-72 -27Q-57 -20 -54 -9','#ba7371',1.4)
  line('M-120 4Q-87 17 -53 6L-40 4L-32 5L-19 0L10 6','#a5636366',1)
  p('M-103 -18Q-76 -28 -60 -25L-69 -19Q-101 -10 -113 -5Z M-43 -19L-34 -15L-26 -3L-35 -9Z','#fff8ddb8')
  line('M-12 -19Q-2 -17 2 -8M-118 -7Q-115 -15 -99 -18','#ffeade',1.7)
  end()
 }
 c.globalCompositeOperation='screen';light(37,-60,110,'#ff553b8a');light(31,43,86,'#fc392665')
 for(let j=0;j<4;j++)oval(37-j*2,-94+j*57,3,6,'#fffada')
 end()
}
function panel(c,B,t,m,span){
 const {move,end,grad}=B
 // The wrist stays behind the door. Only the curling fingers cross its lip.
 move(m.door,445,-m.angle)
 const D=span+2000
 c.fillStyle=grad(-580,-180,0,180,'#06040a','#1d0811','#350b15','#0e0710')
 c.fillRect(-D,-D,D,D*2)
 // Painted inset panels and reflection strip, in the door's own tilted frame.
 for(const x of [-39,-61,-652,-702,-741]){
  c.fillStyle=grad(x-6,0,x+6,0,'#00000000','#00040ca8','#74243377','#1e040966')
  c.fillRect(x-6,-D,12,D*2)
 }
 c.fillStyle=grad(-23,0,2,0,'#4e131900','#5b1522','#250a17','#f44139')
 c.fillRect(-23,-D,26,2*D)
 c.fillStyle='#ff533f';c.fillRect(1,-D,3,2*D)
 c.fillStyle=grad(-65,0,15,0,'#de122000','#db18222b','#ff4c3373')
 c.fillRect(-65,-D,70,2*D)
 c.strokeStyle='#c13b3922';c.lineWidth=1
 c.beginPath()
 for(let i=0;i<100;i++){
  const y=610*sin(31*i),x=-707*(1+sin(i*4.55))*.5
  c.moveTo(x,y);c.lineTo(x+2*sin(39*i),y+90*sin(17*i))
 }
 c.stroke()
 glove(c,B,t,m)
 end()
}
function hall(c,B,W,H,t,x){
 const {p,move,end,grad,line,light}=B
 c.fillStyle=grad(0,0,0,H,'#0d0512','#64000c','#ed1420','#1d0110','#09050e')
 c.fillRect(0,0,W,H)
 move(W*.56+x,H*.45,-.08,H/840)
 const pulse=.75+.065*sin(t*3.2)+.04*cos(8*t)
 c.globalAlpha=pulse
 // Corridor window bays with transoms, diminishing toward the shoulder.
 for(let i=0;i<9&&126*pow(1.47,i)*H/840<W*.62+H*.18;i++){
  const s=pow(1.47,i)
  move(0,0,0,s)
  p('M126 -230L188 -346L188 298L126 199Z',grad(125,13,189,13,'#6c0014','#fd0a1a','#ff4031','#bf0616'))
  p('M126 -230L129 -236L129 207L126 199ZM180 -330L190 -348L190 306L180 292Z','#25000c')
  p('M128 -163L182 -232L182 -221L128 -155ZM126 125L181 178L181 190L126 133Z','#450519')
  p('M140 -260L143 -265L143 -178L140 -176ZM155 -196L160 -201L160 166L155 160Z','#8a081a')
  p('M170 -213L173 -217L148 145L140 137Z','#ff9f661f')
  p('M126 214L188 320L188 350L126 233ZM126 -253L188 -379L188 -370L126 -247Z','#ff2929')
  p('M86 -249L120 -347L119 -301L85 -219Z','#ff3328b9')
  end()
 }
 c.globalCompositeOperation='screen'
 light(390,10,261,'#ff241eaa');light(662,220,329,'#fd1115a9')
 p('M1450 -900L1360 -156L-500 400Z','#ff763616')
 end()
}
function signature(c,B,W,H,t){
 // A small title treatment on the door, in clear space below the grip.
 const {grad,move,end,p,line}=B
 const k=min(W/720,H/905),wide=W/H>1.3
 const f=wide?min(W*.048,H*.089):k*62
 move(wide?W*.036:W*.046,wide?H*.83:H*.895,0,f/60)
 c.font='italic 700 60px Georgia, "Times New Roman", serif'
 c.textAlign='left';c.textBaseline='alphabetic'
 const w=c.measureText('Farland_game').width
 c.shadowColor='#08020a';c.shadowBlur=6
 c.fillStyle=grad(0,-51,0,15,'#ffbeb3','#fffbec','#ffab85');c.fillText('Farland_game',0,0)
 c.shadowBlur=0
 const length=w*ease((t-5.31)*1.8)
 c.fillStyle=grad(0,0,w,0,'#ff332b','#ffca98','#ec343600')
 c.fillRect(1,21,length,1.8)
 move(length,22,0,.83)
 p('M-36 0L-4 -1L0 -9L3 -1L35 0L3 1L0 9L-4 1Z','#ffd4ae')
 end();end()
}
// Same character, from opposite ends of the corridor. All transforms are
// relative to the eye midpoint. The coat follows the head with a slight lag.
function actor(c,B,t,m,hX,hY,bend,z,swing,stress,reflection,gust){
 const {move,end,light}=B
 const laugh=stress*sin(t*16-.74)
 const chestX=hX-22-bend*136+7*sin(1.7*t)-gust*16
 const chestY=hY+9+4*sin(2.42*t-.6)-6*laugh
 const turn=.049+bend*.49+.012*sin(t*3)-.03*gust
 move(chestX,chestY,turn,z)
 coat(c,B,t,swing);end()
 move(hX,hY,bend,z)
 hair(c,B,t,swing,false)
 move(8*m.gaze+3*sin(2.36*t),0,0,1-.021*abs(m.gaze),1)
 face(c,B,m,t,stress,reflection)
 end()
 hair(c,B,t,swing,true)
 shades(c,B,t,swing)
 c.globalCompositeOperation='screen'
 light(-144,-145,147,'#628df429')
 const streak=sin(t*2.7)*155
 light(streak,-260,65,'#ed937831')
 light(236,-130,263,'#ed141436');light(-198,6,195,'#ff854e26')
 light(23,146,224,'#ff8b651b')
 end()
}

export function drawVisitor(c,t,edge,animation){
 const B=pen(c),peek=ease((t-1.12)/2.38),turn=ease((t-2.37)/1.28)
 const t0=animation?t:3.2
 const lean=.105+.18*turn-.044*ease((t-4.38)/.56)
 const lids=(.69+.16*turn)*(1-.964*(ease((t-2.79)*11)-ease((t-2.92)*8)))
 const m={open:.06+.27*turn,smile:.09+.55*turn,lids,gaze:-.63+.59*peek,brow:turn}
 actor(c,B,t0,m,edge-42+98*peek,-82+9*turn+sin(t0*4),lean,.31,.18*sin(t0*3),0,0,0)
}
export function drawGrip(c,t,edge,animation){
 const grip=ease((t-2.48)/.32)
 if(!grip)return
 c.save()
 c.translate(edge,-29+48*(1-grip))
 c.scale(.287*grip,.287*grip)
 glove(c,pen(c),animation?t:3.2,{angle:0,gripY:445})
 c.restore()
}
function embers(c,B,W,H,t,scale,wind,reduced){
 const {light,move,end,p}=B
 const flow=reduced?0:t
 for(let j=0;j<52;j++){
  const depth=1+(j%8)*.21
  const u=(W+(j*319.31+sin(2*flow+j)*24*scale)+(wind*(j%3-1))*depth*42*scale)%W
  const v=H-((j*471.45+flow*scale*depth*24)%H)
  c.fillStyle=j%4?'#ff8b614e':'#ffecd3a1'
  if(j%5===1)light(u,v,scale*(4+j%13),'#ff3e314f')
  c.fillRect(u,v,scale*depth*.82,scale*depth*1.21)
 }
 // Painted flecks pass close to the camera. They spread out with the door.
 for(let i=0;i<13;i++){
  const u=(1.15*W+(i*W*.372+flow*13*scale+(i%2?.54:-.42)*wind*W)%(1.15*W))%(1.15*W)-.08*W
  const v=H*1.1-((i*H*.27+flow*scale*(48+i*4))%(H*1.24))
  if(u>W*.29&&u<W*.77&&v>H*.12&&v<H*.71)continue
  move(u,v,i*1.6+flow*1.88+wind*3,scale*(.52+i*.11))
  light(0,0,22+i,'#ff401e49')
  c.scale(.8+.55*cos(i+flow*4),1)
  p('M-6 3Q-2 -3 9 -3Q3 0 -6 3Z',i%3?'#ff8d6083':'#ffdad095')
  end()
 }
}
export function drawActor(c,W,H,t,m,reduced){
 const B=pen(c),{move,end,grad,p,light,line}=B
 c.save()
 c.lineJoin='round';c.lineCap='round'
 const stress=ease((t-12.69)*8)*(1-ease((t-14.79)*4.7))
 const gust=reduced?0:ease((t-12.74)*4.4)*(1-ease((t-13.06)*1.6))
 const swing=reduced?0:sin(3*t)*.18+sin(7*t)*.08+stress*.34*sin(t*10)-gust*1.36
  +.46*ease((t-5.1)*5)*(1-ease((t-5.3)*2))
  -.73*ease((t-14.72)*5)*(1-ease((t-15.05)*1.2))
 const dim=ease((t-11.72)*5.8)*(1-ease((t-12.68)*9.7))
 const wide=sat((W/H-.69)/.87)
 const back=ease((t-5.22)/1.21)*(1-ease((t-9.17)/2.57))
 const pull=ease((t-14.74)/1.37)
 const settle=reduced?0:.04*back+.036*pull-.034*gust
 const scale=min(H/(962-134*wide),W/692)*(1-settle)
 const X=W*(.5+.016*wide)-360*scale
 const Y=H*(.4+.04*wide-.18*settle)-346*scale
 const drift=reduced?0:(m.x-420)*.61
 const reflection=.62*ease((t-17.33)*2.2)
 hall(c,B,W,H,t,drift*scale)
 move(X,Y,0,scale)
 const lift=sin(t*4)*3
 const bend=m.tilt*(reduced?.5:1)
 const z=reduced?1:m.scale
 const hX=m.x+sin(t*2.7)*1.3,hY=m.y+lift+(reduced?0:stress*3*sin(16*t))
 actor(c,B,t,m,hX,hY,bend,z,swing,stress,reflection,gust)
 panel(c,B,t,m,W/scale)
 end()
 if(dim>0){
  // Light dies in the passage but the white glove stays on the door.
  // No cutaway here: the grin starts in darkness in the reference.
  c.globalCompositeOperation='saturation'
  c.globalAlpha=.88*dim;c.fillStyle='#737373';c.fillRect(0,0,W,H)
  c.globalCompositeOperation='source-over'
  c.globalAlpha=.68*dim
  const shade=c.createRadialGradient(X+m.door*scale,Y+m.gripY*scale,0,
    X+m.door*scale,Y+m.gripY*scale,490*scale)
  shade.addColorStop(0,'#2c112805');shade.addColorStop(.22,'#210f2183');shade.addColorStop(1,'#070511fc')
  c.fillStyle=shade;c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 c.globalCompositeOperation='screen'
 light(X+scale*m.door,Y+scale*m.gripY,172*scale,'#ff693534')
 if(dim<1)light(W*.61,H*1.14,H*.69,'#b1091430')
 embers(c,B,W,H,t,scale,gust,reduced)
 if(gust>.01){
  c.globalAlpha=gust
  light(W*.84,H*.30,H*.58,'#ff492448')
  c.fillStyle=grad(0,0,W,0,'#ff735100','#ff735122','#ffeed995','#ff735100')
  c.fillRect(0,.29*H,W,1.3*scale)
  c.globalAlpha=1
 }
 c.globalCompositeOperation='source-over'
 c.fillStyle=grad(0,H*.68,0,H,'#0d000400','#13000930','#0c0209ae')
 c.fillRect(0,H*.68,W,H*.32)
 if(t<11.94||t>15.04){
  c.globalAlpha=ease((t-5.39)*2.6)*(1-ease((t-11.45)*2.1))+ease((t-15.04)*2.3)
  signature(c,B,W,H,t);c.globalAlpha=1
 }
 if(t<5.29){
  c.globalAlpha=reduced?1-ease((t-5.1)*5.3):1-ease((t-5.13)*6.25)
  c.fillStyle=reduced?'#220614':'#ea020d';c.fillRect(0,0,W,H)
 }
 if(t>17.32){
  // Hold eye contact until the last beat, then match the emerald reward.
  const shade=ease((t-17.954)/.159)
  c.globalAlpha=shade;c.fillStyle='#020907';c.fillRect(0,0,W,H);c.globalAlpha=1
  if(!reduced){
   c.globalCompositeOperation='screen'
   light(X+scale*(hX+112),Y+scale*(hY+332),scale*142,'#1bff9f25')
   if(shade>0)light(W*.5,H*.451,scale*134*shade,'#33fac82b')
  }
 }
 c.restore()
}
