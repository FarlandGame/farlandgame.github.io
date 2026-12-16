// Neck loom, behind the jaw. Bake the ribs and pitting at rest once,
// then bend the sleeves in short spans between skull and collarbone.
let stock
function sleeve(side,ram=false){
 const W=ram?54:24,H=224
 const canvas=document.createElement('canvas')
 canvas.width=W;canvas.height=H
 const c=canvas.getContext('2d'),im=c.createImageData(W,H),pix=im.data
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const spot=(x,w)=>1/(1+x*x/(w*w))
 for(let i=0;i<W;i++){
  const x=i*2/W-1
  const cool=spot(x+.85,.047),red=spot(x-.88,.048)
  const sheen=spot(x+.42,.14)+.46*spot(x-.52,.075)
  const wear=.86+.28*rnd()
  for(let j=0;j<H;j++){
   const k=(j*W+i)*4
   const y=j*2+(ram?8:4)*x*x
   const band=(y+side*25+132)%132
   const ring=ram?((y-189+480)%80):band
   const ferrule=ram?y>189&&ring<28:band<24
   const r=(y+(ram?0:x*1.1))%10
   const edge=ram||ferrule?ring:r
   const lobe=spot(edge-2,1.15)+.45*spot(edge-5,1.3)+.46*spot(edge-(ram?24:20),1.2)
   const size=ferrule?1:ram?(y>189?.81:.59):.896+.052*Math.sin(r*.628)
   if(Math.abs(x)>size)continue
   const g=(.36+rnd()*.99)*wear*(.69+.38*spot(j*2-258,101))
   const lit=ram||ferrule?1:.64
   const finish=ram&&!ferrule?.34+.9*spot(x+.29,.036)+.7*spot(x-.49,.018):.24
   const f=(lit*finish+.83*lobe)*(ram?1:.74)
   const bevel=spot(Math.abs(x)-size+.04,.018)
   const fleck=rnd()>.967?rnd()*145:0
   const value=(7+f*(14+sheen*80+bevel*51+14*rnd()+fleck))*g
   const rim=(.34+f)*g
   const oxide=spot(1.3*x+Math.sin(y*.076),.16)*rnd()*10
   pix[k]=value*1.04+oxide+rim*red*(side>0?147:49)
   pix[k+1]=value*.87+rim*cool*33
   pix[k+2]=value*.93+rim*(cool*(side<0?89:48)+red*12)
   pix[k+3]=255
  }
 }
 c.putImageData(im,0,0)
 return canvas
}
export function yoke(c,point,P){
 const {k,low,t,charge,lightLevel}=P
 const end=point(1,510,1135)
 if(end[1]-k*640>c.canvas.height||end[1]+k*110<0)return
 if(!stock)stock=[sleeve(-1),sleeve(1),sleeve(0,true)]
 const clock=low?0:t
 const sway=Math.sin(clock*4.8)*4+P.roll*58
 c.save()
 const bright=c.globalAlpha*Math.min(1,.11+.86*lightLevel+.11*charge)
 c.globalAlpha=bright
 function tube(a,b,w,bend,tex){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
  const n=bend?3:1
  const h=tex.height/n
  c.save()
  c.transform(dy/l,-dx/l,dx/l,dy/l,a[0],a[1])
  let prev=0
  for(let i=0;i<n;i++){
   const q=(i+1)/n,shift=4*q*(1-q)*bend*k
   c.save()
   c.transform(w*k/tex.width,0,(shift-prev)/h,l/tex.height,prev-w*k/2,l*i/n)
   c.drawImage(tex,0,i*h,tex.width,h,0,0,tex.width,h+1.5)
   c.restore()
   prev=shift
  }
  c.restore()
 }
 // The thick conduit follows the edge of each socket. Slack, finer leads
 // cross the plane of the rigid centre column as the head tips.
 const crown=point(3,507,696,-50)
 tube(crown,end,114,0,stock[2])
 for(const sign of [-1,1]){
  const hose=stock[sign<0?0:1]
  const top=sign<0?point(3,225,636):point(3,741,751)
  const base=point(1,sign<0?289:721,1090)
  tube(top,base,39,sign*16,hose)
  const neck=(x,z=0)=>point(3,509+x*sign,704,z)
  const chest=(x,z=0)=>point(1,510+x*sign,1135,z)
  tube(neck(91,-68),chest(138),49,0,hose)
  tube(neck(177,-20),chest(181),35,0,hose)
  tube(neck(131),chest(74),54,sign*22+sway,hose)
  tube(neck(206),chest(143),24,sign*25+sway,hose)
  c.lineCap='round'
  function lead(a,b,bend,width,color){
   const mx=(a[0]+b[0])/2+sign*bend*k+sway*k,my=(a[1]+b[1])/2
   c.beginPath();c.moveTo(...a);c.bezierCurveTo(mx,a[1]+65*k,mx,my+65*k,...b)
   function coat(size,col){c.lineWidth=size*k;c.strokeStyle=col;c.stroke()}
   coat(width+4,'#080506')
   coat(width,color)
   c.save();c.translate(-width*k*.24,0)
   coat(1.65,sign<0?'#ab9790':'#b85536')
   c.restore()
  }
  lead(neck(204),chest(167),sign<0?116:99,7,'#342226')
  lead(neck(165),chest(123),79,6,'#532418')
  lead(neck(62),chest(97),-41,9,'#271d20')
  if(charge>.1){
   c.globalAlpha=bright*charge*.38
   c.beginPath();c.moveTo(top[0]-12*k,top[1])
   c.quadraticCurveTo((base[0]+top[0])/2+(sign*31-12)*k,(base[1]+top[1])/2,base[0]-12*k,base[1])
   c.lineWidth=2.8*k;c.strokeStyle='#83b7ff';c.stroke()
   c.globalAlpha=bright
  }
 }
 c.restore()
}
