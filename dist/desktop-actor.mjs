import {shadowFace} from './desktop-shadow.mjs?v=31';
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
function coat(c,B,t,wind,masked){
 const {p,line,move,end,grad}=B
 // Dress shirt, double lapel and a red lining under the rim light.
 p('M-494 1070L-431 388Q-419 331 -345 300L-173 214L-100 140L126 165L169 216Q399 279 442 330Q505 441 554 1100Z',
 grad(-300,520,448,364,'#070511','#211524','#0a0712','#2c1622','#110c17'),ink,3)
 p('M123 179L168 209Q388 267 444 329L468 414L423 346L430 380Q399 315 123 206Z',grad(175,206,415,350,'#70061c','#ff1c24','#fa6640'))
 p('M-119 182L-70 171L92 157L153 225L24 641L-157 260Z',grad(-95,226,11,490,'#85464e','#ffdfd2','#bc8b89','#593445'),ink,3)
 p('M-97 83Q-81 167 -128 225L-19 330L102 221L108 92Z',masked?'#0c0812':grad(-108,196,95,223,'#742b30','#d17f6b','#45192a'),ink,3)
 p('M-95 110L103 122L99 229L-4 309L-77 192L-103 179Z',masked?'#03040b':'#3c1220')
 p('M-153 198L-102 146L-92 202L-18 310L-89 377Z M-18 310L85 215L99 175L137 211L73 366Z',grad(0,204,0,360,'#915660','#f6cfc3','#fbe4d9'),edge,2)
 p('M-86 351L-25 304L-92 377Z M-5 314L75 369L50 386Z','#9f6b6d')
 p('M-147 185L-250 305L-182 331L-247 347L50 782L-115 301Z M127 174L220 303L176 323L250 360L-37 774L98 302Z',grad(-240,224,220,421,'#51313f','#100e1a','#20182a','#090812','#2d1b25'),ink,3)
 line('M-241 345L-167 329L-243 302M225 306L174 325L244 359L78 593M144 218L111 294L54 490','#714453',2)
 p('M375 335L405 373L343 714L342 509L322 573ZM-399 383L-374 594L-331 450L-358 718L-400 548Z','#08050edb')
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
 move(-12,302,wind*.088+sin(t*3)*.035)
 p('M-28 0L-49 14L-25 83L-4 91L22 77L38 19L22 1Z',grad(-44,10,26,27,'#450323','#da1832','#7f0220','#4a031b'),ink,3)
 p('M-24 79L20 77L59 392L12 449L-51 397Z',grad(-46,90,39,88,'#590620','#a40726','#e61b38','#56031c'),ink,2)
 p('M-23 80L-9 82L-27 228Z M-37 14L-12 5L-22 60Z','#ff4b48')
 p('M-18 108L13 105L15 119L9 112L-7 114L-6 129L9 128L10 138L6 134L-5 135L-3 154L3 157L-16 158L-12 154L-15 113Z','#ffcc7c')
 end()
}
function eye(c,B,side,m,t,stress,reflection){
 const {move,end,p,paint,grad,oval,line,light}=B
 const left=side<0,lid=sat(m.lids),wide=stress*.18+lid
 const gaze=(m.gaze||0)*13
 move(left?-91:93,left?1:-2,side*(-.106-.042*m.smile),side*(left?1:.92),1)
 // Arch and lid fold lift independently of the eye aperture.
 move(0,-54-11*stress+4*sin(3*t),.11*(1-lid)-.03,1)
 p('M-64 25Q-26 -13 14 -11Q46 -9 79 -2Q34 -2 9 2Q-22 6 -58 30Z','#24121c','#190c13',1.8)
 line('M-62 21Q-39 -2 -5 -11M29 -4L67 -3','#31101bd9',1.6);end()
 if(lid<.14){
  p('M-60 12Q18 32 73 -12Q20 42 -60 12','#220c19','#34121e',2.1)
  line('M-50 0Q-5 19 41 2','#b75f56',1.3);end();return
 }
 const a=31*wide,b=25*wide
 c.beginPath();c.moveTo(-60,11);c.bezierCurveTo(-40,11-a*1.52,20,19-a*1.45,64,-5);c.bezierCurveTo(32,22+b*.48,-22,23+b*.4,-60,11);c.closePath()
 paint(grad(0,-27,0,30,'#745461','#dcaaa4','#ffded2'))
 c.save();c.clip()
 const X=side*(gaze-4+1.6*sin(3.1*t))-4,Y=2+2*sin(2.4*t)-stress*3,R=27-5*stress
 oval(X,Y,R,R+3,grad(X,Y-26,X,Y+26,'#1b111c','#372837','#625467','#dbc2ae'),'#291523',3)
 for(let i=0;i<34;i++){
  const h=tau*i/34
  c.beginPath();c.moveTo(X+cos(h)*14,Y+sin(h)*15);c.lineTo(X+cos(h)*23,Y+sin(h)*25);paint(null,i%3?'#1f16244f':'#ebc4b96c',.85)
 }
 oval(X,Y,10-3*stress,12-3*stress,'#100616')
 oval(X,Y+17,10,3.8,'#feb39759')
 c.fillStyle=grad(0,-21,0,20,'#17091adb','#39162500');c.fillRect(-70,-50,140,100)
 oval(X+side*10,Y-8,5.1,4.1,'#fff5ed')
 oval(X+side*17,Y-4,2,1.8,'#ffe9de')
 oval(X-side*12,Y+12,1.9,1.9,'#ffefe9')
 if(reflection>0){
   c.save();c.globalAlpha=reflection
   light(X,Y,48,'#19ffc9a9')
   oval(X,Y,18,19,null,'#86ffeb',1.3)
   c.restore()
 }
 if(stress>.15)light(X,Y,27,'#ff382b50')
 c.restore()
 c.beginPath();c.moveTo(-61,12);c.bezierCurveTo(-34,13-a*1.8,11,17-a*1.64,58,-14);c.lineTo(76,-19);c.lineTo(63,-6);c.lineTo(73,-9);c.lineTo(53,5);c.bezierCurveTo(13,17-a*1.25,-31,10-a*1.3,-61,12)
 paint('#200c18','#270d14',1.8)
 c.beginPath();c.moveTo(-52,-1);c.quadraticCurveTo(-15,-10-a*1.43,40,-14-a*.48);paint(null,'#81393e',1.8)
 c.beginPath();c.moveTo(60,-3);c.quadraticCurveTo(41,25+b*.88,-18,20+b*.32);paint(null,'#712d38',1.9)
 c.beginPath();c.moveTo(39,20+b*.16);c.lineTo(50,22+b*.15);c.moveTo(32,21+b*.27);c.lineTo(38,25+b*.29);paint(null,'#6a2734',1.5)
 c.beginPath();c.moveTo(0,37+b*.36);c.quadraticCurveTo(22,38+b*.38,39,28+b*.38);paint(null,'#bd5e575c',1.6)
 end()
}
function lips(c,B,m,t){
 const {move,end,paint,grad,p,line}=B
 const a=m.open,s=m.smile,H=1+59*a,V=s*16
 move(15,139+2*sin(4*t),-.023-.025*s,.54+.42*s+.12*a,1)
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
  if(a>.28)p('M-56 -4L-43 1L-48 12L-55 3ZM44 2L55 -4L49 11Z','#ffe4d5')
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
 const J=238+21*m.open
 c.beginPath();c.moveTo(-189,-137);c.bezierCurveTo(-184,-284,174,-268,188,-128)
 c.bezierCurveTo(199,-2,173,88,150,127)
 c.bezierCurveTo(123,158,51,J-8,20,J);c.quadraticCurveTo(12,J+1,3,J-4)
 c.bezierCurveTo(-57,J-43,-140,146,-164,101);c.quadraticCurveTo(-194,44,-189,-137);c.closePath()
 paint(grad(-105,-155,31,210,'#903641','#f28b79','#ffc8ae','#ffddbf'),'#400d19',3)
 c.save();c.clip()
 p('M-202 -100Q-164 96 -102 171L-190 100ZM179 -28Q174 136 84 211L189 132Z','#da685a88')
 light(-101,83,98,'#ff58493b');light(124,66,79,'#ee634738')
 for(let j=0;j<7;j++){
  for(const s of [-1,1]){
   move(s*(83+8*j),59+5*sin(j*.7),-.29);line('M0 0L-6 10','#c859524f',1.25);end()
  }
 }
 const sh=sin(t*3)*6
 move(0,sh)
 p('M-242 -244L229 -261L220 86Q132 87 36 42Q-60 53 -193 1Z',grad(0,-153,-14,48,'#430f1ee8','#5f1c2bb0','#9e34447a'))
 p('M-201 -81Q-100 -120 -79 -155Q-121 -49 -143 -26Q-78 -47 -39 -92Q-48 -72 -45 -37L-9 -105Q-9 -7 61 46L37 -74L129 -124L178 -45L137 -211L-180 -245Z','#390d2091')
 end()
 p('M13 -17L40 72L8 99L21 66Z',grad(13,0,20,92,'#af524a33','#a3453f','#c46655'))
 line('M9 96L14 89M-3 87L-9 85','#8e3639',1.8)
 p('M17 53L8 79L17 74Z','#fff3d4b8')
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
function hair(c,B,t,wave,front,masked){
 const {p,line,move,end,grad,paint}=B
 if(!front){
  p('M-216 75Q-222 9 -266 24Q-235 -1 -238 -102L-293 -155L-252 -178Q-287 -261 -187 -292Q-143 -369 -37 -348Q84 -425 154 -311Q291 -319 273 -173Q303 -83 239 -12L219 51L200 27L186 88L143 -135L14 -149L-175 -96L-183 82Z',grad(-193,-273,195,-26,'#30232c','#070612','#200d1b'),red,3)
  p('M-167 29Q-206 128 -162 154L-193 145L-184 221Q-274 118 -216 12L-249 64L-238 -52ZM170 -17L211 42L203 29Q187 104 223 97Q200 134 172 92L166 159L151 134Z','#110916','#67101b',2)
  return
 }
 p('M-196 -51Q-176 -132 -40 -224L35 -180L81 -206L191 -92L223 -196L131 -299L-159 -310L-235 -198Z','#140d18')
 for(let i=0;i<locks.length;i++){
  const [x,y,a,b,d,e,u,v,j,k,l,m,lit]=locks[i]
  move(x,y,(.011+.004*(i%4))*sin(3*t+i*.53)+wave*(.035+i*.0012)+.014*cos(t*5+i*.83));c.translate(-x,-y)
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);c.bezierCurveTo(j,k,l,m,x,y)
  const onRight=u>0
  paint(grad(x,y,u,v,'#100913',masked?(lit?'#151426':'#0a0a17'):(lit?'#241824':'#1c101d'),onRight?'#230c17':'#100c18'),ink,2)
  c.save();c.clip()
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);c.bezierCurveTo((j+d*2)/3,(k+e*2)/3,(l+a*2)/3,(m+b*2)/3,x,y)
  paint(grad(x,y,u,v,'#241421',masked?(lit?'#343658':'#1e1933'):(lit?'#57313a':'#321420'),onRight?'#a42224':'#361c2a'))
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);paint(null,onRight?'#ff3e2e':masked?'#8898f566':'#ac555160',onRight?4.8:2)
  if(lit){
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo((a*3+l)/4,(b*3+m)/4,(d*3+j)/4,(e*3+k)/4,u,v)
    paint(null,grad(x,y,u,v,'#26132300','#a9696caa','#110a1900'),1.8)
    const band=-201+28*sin(t*2.7+.3)+27*wave
    c.fillStyle=grad(0,band-45,0,band+23,'#dcbffd00',masked?'#aabaff38':'#ffb49027','#d88bac00')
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
  const sweep=120+168*sin(t*1.65+.54*s)
  c.translate(sweep,0)
  p('M-65 -68L-38 -68L45 69L18 69ZM-32 -68L-25 -68L57 69L51 69Z',
    grad(-46,-38,30,61,'#ffe4bf03','#ffecc624','#c6def103'))
  c.restore()
  p('M201 -29L219 -22L214 -8L196 -11Z','#ce7e47','#471d24',2)
  line('M201 -28L216 -22','#ffdfa0',3);end()
 }
 p('M-26 -21Q0 -13 31 -21L24 -5Q0 -13 -18 2Z','#211420','#9c6352',1.6)
 end()
}
function glove(c,B,t,m){
 const {p,move,end,grad,line,light,oval}=B
 const dip=m.gripY-445,press=sin(t*3.1)*.5+.5,jolt=ease((t-12.72)*8)-ease((t-13.25)*4)
 move(0,dip/cos(m.angle),-.035-.055*press,.95+jolt*.05)
 // Back of glove passes behind the panel, then four knuckles curl over its lip.
 p('M-20 -112Q41 -120 54 -80Q70 -14 58 55Q50 102 11 109L-4 82L-4 -46Z',
    grad(8,-118,30,106,'#fff1de','#ffceb5','#c77269','#70212a'),'#b43d43',2.5)
 line('M50 -88Q71 -27 52 73','#ffe3cc',3)
 for(let i=3;i>=0;i--){
  const reach=ease((t-6.55-.08*i)*4)*(1-ease((t-7.12-.07*i)*6))
  const flex=sin(4.2*t-i*.7)*.35+.52+1.18*jolt-reach*(i===0?2.45:.83)
    +.55*sin(i*.94+15*t)*ease((t-12.72)*3)*(1-ease((t-14.75)*5))
  move(13+flex*2,-89+57*i+3*flex,(-.27+.115*i)-flex*.064,[1,1.08,.97,.76][i],i===3?.85:1)
  p('M34 22Q29 36 7 37L-30 34L-95 34Q-132 23 -113 -6L-49 -30L9 -28Z','#45101cf0')
  p('M-16 -32Q27 -37 36 -20Q50 3 39 22Q35 33 11 31L-34 21Q-63 25 -99 24C-128 24 -138 -4 -112 -17L-59 -33Q-45 -38 -16 -32Z',
    grad(-85,30,-82,-36,'#a06669','#e6b1a7','#ffe1ce','#fff9ec'),'#69222c',2.4)
  p('M-125 2Q-123 22 -99 23L-41 19L-29 12L9 25L24 25L14 28L-29 22L-95 27Q-120 26 -125 2Z','#904b59')
  p('M-55 -31L-31 -24L-16 7L-29 16L-19 2L-32 -19Z M18 -18L27 -2L23 14L21 0Z','#bf747368')
  p('M-70 -28L-55 -35L-21 -31Q28 -40 35 -21L43 -5L39 18L28 21L21 -10L13 -20L-26 -21L-48 -29Z',snow)
  line('M-32 -30Q28 -44 38 -18Q49 7 37 26','#fff9eb',4)
  line('M-111 -15Q-85 -25 -60 -30','#ffe8ce',2)
  line('M-42 -26Q-26 -24 -22 -12M-48 18L-29 14L-24 9','#ba7371',1.45)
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
 const pulse=.8+.1*sin(t*4.2)+.08*cos(28*t)
 c.globalAlpha=pulse
 // Corridor window bays with transoms, diminishing toward the shoulder.
 for(let i=0;i<9;i++){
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
// The same emerald appears in the eye insert and the last frames of the shot.
function jewel(c,B,x,y,size,angle,power){
 if(size<=0||power<=0)return
 const {move,end,p,light,grad,line,oval}=B
 move(x,y,angle,size)
 c.globalAlpha=power
 light(0,0,85,'#22ffb881')
 p('M0 -31L10 -12L31 0L10 12L0 31L-10 12L-31 0L-10 -12Z',grad(-20,-20,20,20,'#b1783e','#ffffdc','#c5814b','#ffffcc'),'#331727',1.8)
 oval(0,0,17,17,'#08231e','#f7d29a',1)
 p('M-14 -4L-6 -13L5 -13L14 -4L10 10L0 15L-11 9Z','#01a06a')
 p('M-14 -4L-6 -13L0 -5L-9 4ZM10 10L0 15L4 2L14 -4Z','#a0ffdd')
 p('M-11 9L-4 0L0 -5L4 2L0 15Z M0 -5L5 -13L14 -4Z','#04413c')
 line('M-10 -7L-5 -12L3 -12','#ffffff',2.4)
 light(3,-7,17,'#85ffb4bc')
 p('M-52 -9L-10 -10L-7 -26L-5 -10L23 -9L-5 -8L-7 6L-10 -8Z','#ffffea')
 end()
}
// A cut to the eye on the short break before the laugh. Keep the rest of the
// performance at the original audio positions, including on slow devices.
function insert(c,B,W,H,t,m,masked){
 const {move,end,grad,light,p,line}=B
 const u=sat((t-11.80)/.94)
 const shine=ease(u*3.4)*(1-ease((u-.83)*6))
 const wide=sat((W/H-.58)/1.02)
 const z=masked?min(W/349,H/220)*(1+.18*u):min(W/121,H/94)*(1+.23*u)
 c.fillStyle='#070311';c.fillRect(0,0,W,H)
 move(W*.5,H*.5,masked?-.19+.097*u:.014+u*.06,z)
 const center=masked?(wide*9+5)*sin(u*3):95-u*5
 c.translate(-center,masked?2:-3)
 if(masked)shadowFace(c,B,m,t,0,shine)
 else face(c,B,{...m,lids:.38+.57*ease(3*u),gaze:.34-.51*ease(3*u)},t,0,shine)
 hair(c,B,t,-.2,true,masked)
 c.fillStyle=masked?grad(0,-145,8,134,'#02010fa8','#13061739','#09030df9'):
   grad(85,-51,90,60,'#120311f4','#1d08188d','#100a19ef')
 c.fillRect(-540,-530,1120,1150)
 light(90,1,86,'#20ffb92c')
 const caustic=grad(-99,0,174,0,'#2bf7dc00','#cdffe7bd','#34d9bd00')
 c.globalCompositeOperation='screen'
 c.globalAlpha=shine*.78
 line(masked?'M-230 12L270 -12':'M12 9L156 -5',caustic,masked?.83:.31)
 line('M83 -22L89 16',caustic,.25)
 if(masked){
  light(-104,-28,95,'#73ffe742')
  for(let i=0;i<22;i++){
   const k=i%2?1:-1
   const x=(i*93)%263-133-u*k*81,y=(i*137)%109-52+i*.76
   c.fillStyle=i%4?'#adffe6b4':'#fff4c0'
   c.fillRect(x,y,1+i%3,.9)
  }
 }
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 jewel(c,B,90-u*6,1+2*cos(u*3),(masked?.51:.28)+.12*u,.58-.5*u,shine)
 end()
 const side=grad(0,0,W,0,'#05030fcd','#00000000','#00000000','#060416ca')
 c.fillStyle=side;c.fillRect(0,0,W,H)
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
export function drawActor(c,W,H,t,m,reduced,masked=false){
 const B=pen(c),{move,end,grad,p,light,line}=B
 c.save()
 c.lineJoin='round';c.lineCap='round'
 const stress=ease((t-12.69)*8)*(1-ease((t-14.79)*4.7))
 const gust=reduced?0:ease((t-12.74)*4.4)*(1-ease((t-13.06)*1.6))
 const swing=sin(3*t)*.26+sin(7*t)*.16+stress*.52*sin(t*10)-gust*1.48
 const dim=ease((t-11.61)*4.9)*(1-ease((t-12.68)*6.5))
 const wide=sat((W/H-.69)/.87)
 const back=ease((t-5.22)/1.21)*(1-ease((t-9.17)/2.57))
 const pull=ease((t-14.74)/1.37)
 const settle=reduced?0:.103*back+.13*pull-.03*gust
 const scale=min(H/(973-102*wide),W/650)*(1-settle-(masked?.04:0))
 const X=W*(.5+.03*wide)-360*scale
 const Y=H*(.4+.04*wide-.18*settle)-346*scale
 const drift=reduced?0:(m.x-420)*.61
 const reflection=ease((t-11.48)*3.2)*(1-ease((t-12.74)*4))+.59*ease((t-16.94)*2.1)
 if(!reduced&&t>=11.8&&t<12.74){
  insert(c,B,W,H,t,m,masked)
  c.restore();return
 }
 hall(c,B,W,H,t,drift*scale)
 move(X,Y,0,scale)
 const lift=sin(t*4)*3
 const bend=m.tilt*(reduced?.5:1)
 const z=reduced?1:m.scale
 const hX=m.x+sin(t*2.7)*1.3,hY=m.y+lift+(stress*5*sin(16*t))
 const laugh=stress*sin(t*16-.74)
 // Chest movement follows the chin with a small lag.
 const chestX=hX-22-bend*142+8*sin(1.7*t)-gust*16
 const chestY=hY+9+4*sin(2.42*t-.6)-7*laugh
 const turn=.049+bend*.49+.012*sin(t*3)-.03*gust
 move(chestX,chestY,turn,z)
 coat(c,B,t,swing,masked);end()
 move(hX,hY,bend,z)
 hair(c,B,t,swing,false,masked)
 // The facial plane moves slightly against the fringe on the head turn.
 move(6*m.gaze+4*sin(2.36*t),0,0,1-.023*abs(m.gaze),1)
 if(masked)shadowFace(c,B,m,t,stress,reflection)
 else face(c,B,m,t,stress,reflection)
 end()
 hair(c,B,t,swing,true,masked)
 if(!masked)shades(c,B,t,swing)
 c.globalCompositeOperation='screen'
 light(-144,-145,147,masked?'#3859ff20':'#f0895833')
 const streak=sin(t*2.7)*155
 light(streak,-260,65,masked?'#6888e219':'#ed937846')
 light(236,-130,263,'#ed141436');light(-198,6,195,masked?'#c3296626':'#ff854e30')
 if(!masked)light(23,146,224,'#ff8b6520')
 end()
 panel(c,B,t,m,W/scale)
 end()
 if(dim>0){
  c.globalAlpha=.74*dim;c.fillStyle='#08051b';c.fillRect(0,0,W,H);c.globalAlpha=1
 }
 c.globalCompositeOperation='screen'
 light(X+scale*m.door,Y+scale*m.gripY,172*scale,'#ff693534')
 light(W*.61,H*1.14,H*.69,'#d6091462')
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
 if(t>16.62){
  const sparkle=ease((t-16.62)*3.45),go=ease((t-17.26)/.84)
  const X0=X+scale*(chestX+(175*cos(turn)-359*sin(turn))*z)
  const Y0=Y+scale*(chestY+(359*cos(turn)+175*sin(turn))*z)
  const x=X0+(W*.5-X0)*go,y=Y0+(H*.451-Y0)*go
  const arc=reduced?0:sin(PI*go)*min(W,H)*.14
  c.globalAlpha=ease((t-17.36)/.75)
  c.fillStyle='#0c0206';c.fillRect(0,0,W,H);c.globalAlpha=1
  if(!reduced){
   c.globalCompositeOperation='screen'
   light(x+arc,y-arc,scale*(66+190*go),'#00ef9426')
   jewel(c,B,x+arc,y-arc,scale*(.41+.63*go),-.24+go*1.85,sparkle)
  }
 }
 c.restore()
}
