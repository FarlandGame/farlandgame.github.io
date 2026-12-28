// The emerald guardian. Local origin at the midpoint between planted paws.
const paths=new Map()
function shape(c,d,f,s,w=1){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);paths.set(d,p)}
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
}
function coat(c,a,b,d,e,...colors){
 const g=c.createLinearGradient(a,b,d,e)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
 return g
}
const ink='#181222',cream='#ffe3ac',line='#492036'
function paw(c,x,y,front,far,phase,p){
 const reach=Math.sin(phase)*p,lift=Math.max(0,-Math.cos(phase))*p
 c.save();c.translate(x,y)
 const joint=(front?-.22:.39)+.52*reach,angle=(front?.24:-.37)+.35*reach+(front?.65:1.08)*lift
 const upper=far?'#804031':coat(c,-12,0,12,0,'#611f30','#ae502c','#dd7c3b','#ffb768')
 c.rotate(-joint)
 shape(c,front?'M-10 -5Q-15 8 -9 19L-6 29Q2 34 6 26L11 1Q11 -12 -10 -5Z':'M-10 -6Q-19 16 -6 22L-4 28Q7 34 10 18C23 5 14 -9 -10 -6Z',upper,line,1)
 shape(c,front?'M-11 5L1 11L-11 10ZM-9 13L-1 18L-9 17ZM9 9L2 14L8 13Z':'M-13 0Q0 3 5 16Q-5 4 -14 5ZM-13 9L-2 15L-12 13ZM-10 17L1 20L-7 22Z',ink)
 c.translate(0,24);c.rotate(joint-angle);c.scale(1,1-lift*.26+.09*p)
 shape(c,'M-6 -1Q-4 5 -5 12L-5 23L4 24L5 14L6 -2Q2 -6 -6 -1Z',far?'#673138':'#c9592b',line)
 shape(c,'M-5 2L3 6L-5 6ZM5 9L-3 12L5 13Z',ink)
 c.translate(0,21);c.rotate(angle+.38*lift)
 shape(c,'M-5 -6L4 -4L5 -1Q12 1 10 6Q4 8 -6 6L-6 2Z',far?'#a36a59':cream,line)
 shape(c,'M1 6Q1 2 3 2M6 6Q6 3 7 3',null,line,.85)
 c.restore()
}
function tiger(c,t,pace=0,face=1){
 const p=Math.min(1,Math.max(0,pace)),phase=t*11.5
 const y=-49+Math.sin(t*3.7)*.8*(1-p)-Math.sin(phase*2)*1.75*p
 c.save();c.scale(face<0?-1:1,1);c.lineCap='round';c.lineJoin='round'
 c.beginPath()
 const pts=[]
 for(let i=0;i<=22;i++){
  const u=i/22,x=-37-41*u-8*Math.sin(4*u),ay=y-7+u*(29-17*p)+Math.sin(u*4.7-t*4)*u*(8+6*p)-u**5*13
  pts.push([x,ay]);c.lineTo(x,ay)
 }
 c.strokeStyle=ink;c.lineWidth=7;c.stroke();c.lineCap="butt"
 for(let i=1;i<21;i+=3){
  c.beginPath();c.moveTo(...pts[i-1]);c.lineTo(...pts[i]);c.lineTo(...pts[i+1]);c.strokeStyle=i===19?cream:'#ea852f';c.lineWidth=5-i*.077;c.stroke()
 }
 c.lineCap="round";paw(c,-28,y+1,false,true,phase+Math.PI,p)
 paw(c,27,y,true,true,phase,p)
 c.save();c.translate(0,y)
 const body=coat(c,0,-17,0,17,'#ffc977','#c46c30','#853328','#58212e')
 shape(c,'M-48 5Q-55 -14 -36 -15Q-20 -12 2 -16Q22 -24 36 -12L29 4C10 22 -15 6 -31 12Q-41 16 -48 5Z',body,line,1.25)
 shape(c,'M-38 9Q-18 0 -6 6Q4 9 23 1L27 8Q17 16 -3 12L-20 11Z',cream)
 shape(c,'M-43 -13Q-36 -11 -35 -2L-40 -8L-47 -9ZM-34 -14L-30 -13Q-22 -7 -24 4L-27 -4ZM-24 -13L-17 -13Q-12 -10 -12 -2L-19 -8L-15 5Q-23 -2 -24 -13ZM-11 -13L-5 -14Q-1 -9 -3 4L-5 -4ZM1 -15L9 -17L3 -8L1 4L-1 -5ZM14 -18L22 -18Q16 -16 10 -4Z',ink)
 shape(c,'M-22 10L-19 2L-18 10ZM-11 11L-10 5L-7 12ZM0 11L4 5L3 12Z',line)
 c.restore()
 paw(c,-35,y+1,false,false,phase,p)
 paw(c,21,y,true,false,phase+Math.PI,p)
 c.save();c.translate(36,y-12+Math.sin(t*4.1)*1.1);c.rotate(.03+.055*p*Math.cos(phase))
 shape(c,'M-23 -1L-12 -9L5 1L4 17L-2 31L-5 24L-9 28L-13 16L-22 14L-15 10Z',cream,line)
 shape(c,'M-15 -9L-11 -14L2 12L-2 23Q-13 12 -15 -9Z','#12665c',ink,1.75)
 shape(c,'M-12 -10L-12 0L-4 17L-2 18',null,'#fec475',1.4)
 shape(c,'M-2 13L3 19L0 25L-5 20Z','#27f8bd','#fff098',1.3)
 shape(c,'M4 -11Q7 -23 14 -18L13 -9Z',ink,'#d47631')
 shape(c,'M-15 -11Q-4 -21 12 -12L16 -4L22 -1L20 4L15 10L7 10L-3 18L-4 13L-12 14L-8 10L-16 7L-13 4L-21 1Z',coat(c,0,-16,0,13,'#ffd965','#db6826','#a24727'),line,1.3)
 shape(c,'M-10 -10Q-21 -16 -17 -19Q-8 -23 -5 -13Z',ink,'#ffc96b')
 shape(c,'M-13 -17L-9 -17L-8 -14Z',cream)
 shape(c,'M-11 -4L-2 2L-13 0L-7 5L-15 6L-9 8L-11 12L-4 10L-2 15L4 11L15 12L20 7L21 2L13 0L10 2L6 0L-1 -8Z',cream)
 shape(c,'M-7 -13L-1 -14L2 -9ZM1 -15L7 -13L6 -10ZM-13 -6L0 -1L-8 -1ZM-13 1L0 4L-8 5ZM-8 7L2 7L-3 11ZM1 -6L13 -5L10 0L5 -1Z',ink)
 shape(c,'M6 -4L12 -4L9 -1L7 -1Z','#8effdd')
 shape(c,'M16 0L23 -1L20 4L19 5L17 3Z',ink)
 shape(c,'M5 7L12 4L18 5L20 4L17 10L9 9L4 8Z',ink)
 shape(c,'M14 5L17 5L15 10ZM8 6L10 5L10 8Z','#fff4e1')
 shape(c,'M10 4L27 5M11 5L24 9M8 5L18 13',null,'#fff1c9bb',.55)
 c.restore();c.restore()
}

// One tiny reusable glyph atlas lays the same broken type and cold shadows
// over the articulated cat and the watchmen that cover the traveller's cloak.
let grain,stamp
export function inkSprite(c,render,small=false){
 if(typeof OffscreenCanvas!=='function'){render(c);return}
 if(!grain){
  grain=new OffscreenCanvas(440,490);stamp=new OffscreenCanvas(440,490)
  const g=grain.getContext('2d')
  let seed=17
  const dice=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  g.font='bold 7.5px monospace'
  const letters='0011#1@;!/'
  for(let j=0;j<490;j+=7)for(let i=0;i<440;i+=5){
   g.fillStyle=dice()<.32?'#2f122a88':'#07031c7f'
   g.fillRect(i,j,5,7)
   g.fillStyle=dice()<.2?'#ffd58575':'#ffefdf42'
   g.fillText(letters[Math.floor(dice()*10)],i,j+6)
   if(dice()<.62){
    g.fillStyle='#0b112069';g.fillRect(i+dice()*5,j,1,7)
   }
  }
 }
 const g=stamp.getContext('2d')
 const y=small?247:0
 g.save();g.clearRect(0,0,440,490)
 g.translate(230,425);g.scale(2,2);g.lineCap='round';g.lineJoin='round';render(g)
 g.restore();g.globalCompositeOperation='source-atop'
 g.globalAlpha=small?.58:.36;g.drawImage(grain,0,y,440,490-y,0,y,440,490-y)
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 c.drawImage(stamp,0,y,440,490-y,-115,(y-425)*.5,220,(490-y)*.5)
}
export function drawTiger(c,t,pace=0,face=1){
 inkSprite(c,g=>tiger(g,t,pace,face),true)
}
