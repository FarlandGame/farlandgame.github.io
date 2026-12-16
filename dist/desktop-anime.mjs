// The same timeline drives the hand-drawn cels and the block rig.
// Local units match the black skin's 8x8 head and 8x12 F shirt.
const {sin,cos,min,max}=Math
function blocks(c,t){
 const wave=(a,b)=>{let x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
 const lean=wave(5.1,6.1)-wave(11.45,12.25)+wave(12.58,13)-wave(17.4,18)
 const laugh=wave(12.68,13)-wave(14.55,15.2)
 const yaw=-.31+.25*lean+.15*sin(t*3),roll=.12*sin(t*2)+laugh*.16, pitch=.12*cos(t*3.1)+.09*laugh*sin(17*t)
 const x=353-63*lean+15*sin(3*t),y=274+14*cos(4*t)+14*laugh*sin(17*t)
 const size=38+9*lean+8*laugh
 const g=c.createLinearGradient(0,0,540,720)
 g.addColorStop(0,'#050006');g.addColorStop(.65,'#900412');g.addColorStop(1,'#ff2113')
 c.fillStyle=g;c.fillRect(0,0,540,720)
 for(let j=0;j<4;j++){c.fillStyle='#280008';c.fillRect(510-j*24,0,14,720);c.fillStyle='#ff3e1b';c.fillRect(508-j*24,0,2,720)}
 function part(cx,cy,s,a,b,r){
  const project=(u,v,w)=>{
   const X=u*cos(a)+w*sin(a),Z=w*cos(a)-u*sin(a),Y=v*cos(b)-Z*sin(b),q=s/(1-(Z*cos(b)+v*sin(b))*.019)
   return [cx+q*(X*cos(r)-Y*sin(r)),cy+q*(Y*cos(r)+X*sin(r))]
  }
  function poly(p,color,stroke){
   c.beginPath();for(const v of p)c.lineTo(...project(...v));c.closePath();c.fillStyle=color;c.fill()
   if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}
  }
  const face=(u,v,w,h,z,col,edge)=>poly([[u,v,z],[u+w,v,z],[u+w,v+h,z],[u,v+h,z]],col,edge)
  function box(u,v,w,h,z,d,col){
   const l=a<0?u+w:u,k=b>0?v+h:v
   poly([[l,v,z],[l,v,z-d],[l,v+h,z-d],[l,v+h,z]],'#4d0d19','#fc4b33')
   poly([[u,k,z],[u+w,k,z],[u+w,k,z-d],[u,k,z-d]],'#23182b','#ef4740')
   face(u,v,w,h,z,col,'#7f2530')
  }
  return {box,face}
 }
 const body=part(x+44,y+size*4,size*.94,-.24,.03,-.09)
 body.box(-4,-1,8,12,2,4,'#101017');body.box(4,-1,4,12,2,4,'#19141e')
 body.face(-3,1,2,9,2,'#ead7dd');body.face(-1,1,4,2,2,'#ead7dd');body.face(-1,4,4,2,2,'#ead7dd')
 const {box,face}=part(x,y,size,yaw,pitch,roll)
 box(-4,-4,8,8,4,8,'#111117')
 for(let j=0;j<64;j++)face(j%8-4,(j>>3)-4,1,1,4,'rgba(165,121,160,'+(.032+.028*sin(78*j))+')')
 for(let j=0;j<8;j++)box(j-4,-4.24,1,[1.1,1.3,1,1.5,1.8,1.15,1,1.2][j],4.22,.55,j%2?'#0c0b11':'#17151f')
 let blink=1
 for(const u of [6.8,8.94,10.82,12.6,16.47])blink=min(blink,max(.045,Math.abs(t-u)*8))
 c.shadowColor='#ffacab';c.shadowBlur=18
 for(const j of [-3,1])face(j,-1.5-blink/2,2,blink,4,'white')
 c.shadowBlur=0
 face(-2,1,4,1,4,'#fff6f5');face(-1,2,2,1,4,'#fff6f5')
 if(laugh>.1)face(-1,1.65,2,laugh*.76*(.55+.45*sin(t*18)),4,'#471420')
 const edge=202-111*lean+15*sin(3*t)
 c.fillStyle='#080308';c.beginPath();c.moveTo(0,0);c.lineTo(edge-60,0);c.lineTo(edge+70,720);c.lineTo(0,720);c.fill()
 c.lineWidth=4;c.strokeStyle='#e32726';c.stroke()
 const hand=part(edge+7,382+10*sin(3*t),32,-.34,.12,-.17)
 hand.box(-1.6,-1.7,3.3,3.5,1.6,3,'#15141c')
 hand.face(-1.6,1.25,3.3,.55,1.6,'#ffe5df')
}
const cuts=[[5.1,0],[5.53,1],[6.36,5],[6.78,4],[6.9,1],[7.25,2],[7.67,3],[8.48,2],[8.84,4],[8.97,5],[9.78,1],[10.23,5],[10.76,4],[10.92,2],[11.28,5],[11.86,8],[12.25,0],[12.57,4],[12.79,7],[13.04,6],[13.75,3],[14.12,6],[14.68,7],[14.9,1],[15.4,2],[15.83,5],[16.4,4],[16.53,1],[17.04,5],[17.67,8]]
export function drawCut(c,sheet,t){
 const W=540,H=720
 const k=cuts.findLastIndex(([u])=>t>=u),[u,n]=cuts[k],s=t-u,beat=Math.exp(-s*10),push=Math.sin(3*t),shock=t>=12.79&&t<13.8
 c.fillStyle='#100006';c.fillRect(0,0,W,H)
 c.save();c.translate(W/2+6*Math.sin(5*t),H/2+7*push);c.rotate(.018*Math.sin(4*t)+beat*.025*(k%2?1:-1))
 let z=1.09+.032*push+beat*(shock?.1:.035)+(shock?.045:0)
 c.scale(z,z);if(!sheet){c.translate(-W/2,-H/2);blocks(c,t)}else c.drawImage(sheet,3+(n%3)*sheet.width/3,3+Math.floor(n/3)*sheet.height/3,sheet.width/3-6,sheet.height/3-6,-W/2,-H/2,W,H)
 c.restore()
 const dim=t>11.87&&t<12.8
 if(dim){c.fillStyle='#04031a88';c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='screen'
 let glow=c.createRadialGradient(55,420,0,55,420,450);glow.addColorStop(0,'rgba(255,60,30,'+(.07+beat*.2)+')');glow.addColorStop(1,'#ff000000')
 c.fillStyle=glow;c.fillRect(0,0,W,H)
 for(let j=0;j<23;j++){c.fillStyle='rgba(255,145,116,'+(.25+.24*Math.sin(t*4+j))+')';c.fillRect((j*97+22*Math.sin(t+j))%540,720-(j*173+t*(20+j*3))%720,1+j%2,2+j%3)}
 c.globalCompositeOperation='source-over'
 let a=Math.max(0,1-(t-5.1)*3,(t-17.69)*2.5)
 if(a>0){c.fillStyle='#100003';c.beginPath();c.moveTo(0,0);c.lineTo(W*a,0);c.lineTo(W*a+115,H);c.lineTo(0,H);c.fill()}
 if(t<5.24||t>=12.79&&t<12.92){c.fillStyle='rgba(255,0,0,'+(t<6?(5.24-t)*6:(12.92-t)*2.8)+')';c.fillRect(0,0,W,H)}
}
