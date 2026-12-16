// The face uses the front of Farland's own 8 by 8 texture. Anchor the
// performance at the eye line (row 2.5), 46 stage units per texel.
const {sin,min,max}=Math
const pitch=46
const ink='#070815'
export function shadowFace(c,B,m,t,stress,catchlight){
 const {p,move,end,grad,line,light,paint,oval}=B
 const jaw=m.open*9
 // A dark silhouette under the fringe. The bevel around it turns with the head.
 p('M-174 -11C-247 -42 -235 40 -175 81L-151 50Z M170 -17C242 -50 221 30 180 72Z','#17101f','#b4303c',3)
 p('M-211 -12L-190 42L-185 21L-195 -4Z','#5a2331')
 c.beginPath();c.moveTo(-190,-149);c.bezierCurveTo(-157,-260,136,-241,188,-127)
 c.bezierCurveTo(203,-41,190,75,161,122)
 c.bezierCurveTo(120,184,47,249+jaw,5,251+jaw)
 c.bezierCurveTo(-38,251+jaw,-123,183,-161,121)
 c.bezierCurveTo(-191,72,-197,-24,-190,-149);c.closePath()
 paint(grad(-177,-32,211,37,'#321628','#0b0b17','#05050e','#0b0810','#340c1a'),'#100713',4)
 c.save();c.clip()
 p('M-202 -105L-152 100L-83 186L0 259L-210 251Z',grad(-206,58,-136,145,'#130d1d','#231e32','#130c1b'))
 p('M-169 76L-117 132L-142 93L-109 109L-181 6Z M181 -28L156 102L70 209L172 118Z','#5c29423b')
 p('M-166 -39Q-45 -67 175 -32L191 -138L-153 -201Z','#070511')
 p('M-83 200L-27 228L21 242L92 195L45 239L-14 270Z','#251524')
 p('M174 7L114 79L158 47L140 85L174 63Z','#e8253711')
 line('M-187 -24Q-184 81 -139 136L-99 173','#6a3545',3)
 line('M193 -7L176 87L141 150L101 187','#ed2938',6)
 line('M187 -11L183 44L169 92','#ff9664',2)
 // Thin highlights, like light catching the lacquer at a grazing angle.
 move(50*sin(2.4*t)+34*m.tilt,-40,-.14)
 p('M-205 -80L-138 -74L-79 212L-122 169Z M-135 -80L-123 -80L-75 183Z',grad(-161,-101,-111,150,'#759cff00','#929be412','#47559400'))
 end()
 for(let s of [-1,1]){
  const X=pitch*2*s
  const squeeze=min(1,max(.04,m.lids/.49))
  const wide=1+.032*stress
  move(X,0,0,wide,squeeze)
  light(0,0,83,stress>.25?'#ff7e7e73':'#a2d9ff4f')
  c.save()
  c.shadowBlur=14;c.shadowColor=stress>.25?'#ff788d':'#92d3ff'
  c.fillStyle=grad(-9,-23,7,23,'#dbe5ff','#ffffff','#fffdf0')
  c.fillRect(-pitch,-pitch/2,2*pitch,pitch)
  c.restore()
  c.fillStyle='#fdffff';c.fillRect(-45,-21,90,4)
  c.fillStyle='#dedcf8';c.fillRect(-46,20,92,3)
  if(catchlight>0)catchlightInEye(c,B,catchlight,t,s)
  end()
 }
 // Preserve the skin's four-pixel smile, including its stepped lower lip.
 move(0,115+jaw*.54,0,1,.97+.036*m.smile)
 light(0,29,111,'#9b95fa2e')
 c.shadowBlur=9;c.shadowColor='#84c5ff8c'
 p('M-92 0H92V46H46V92H-46V46H-92Z',grad(0,0,0,92,'#eef5ff','#fffef8','#e3e3ff'))
 c.shadowBlur=0
 p('M-92 43H-46V46H-92ZM46 43H92V46H46ZM-46 88H46V92H-46Z','#afb1cd')
 p('M-92 0H92V3H-92Z','#ffffff')
 end()
 c.restore()
 // Earring and little hanging cut crystal on the back ear.
 move(-184,57,.08*sin(4*t)+m.tilt*.46)
 oval(0,0,7,7,'#e9b470','#351323',2)
 oval(2,-2,3,2,'#fffae5')
 line('M0 6L1 26','#f6c587',2)
 p('M1 22L8 33L1 48L-6 33Z','#6b1128','#ef9151',1.4)
 p('M1 23L6 34L1 33Z','#ffa675')
 end()
}
function catchlightInEye(c,B,intensity,t,s){
 const {move,end,light}=B
 move(0,0)
 c.globalAlpha=intensity*.68
 c.beginPath();c.rect(-46,-23,92,46);c.clip()
 c.fillStyle='#41ffc3';c.fillRect(-46,-23,92,46)
 c.translate(10*s+sin(t*5)*4,0)
 light(0,0,30,'#dcfff2')
 end()
}
