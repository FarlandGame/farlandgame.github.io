const {min,max,hypot,cos,sin,PI,floor,ceil}=Math;
const unit=x=>max(0,min(1,x));
function fade(a,b,t){const u=unit((t-a)/(b-a));return u*u*(3-2*u)}
function wash(c,color,alpha){
  c.save();c.globalAlpha=unit(alpha);c.fillStyle=color;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
}
function surface(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
// Capture the actual last field frame once. Each cell erodes at the same
// instant its digit is released, in a ripple centred on the stranger.
export function makeEnding(canvas,mark,yes,reduced){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const snap=surface(w,h),sc=snap.getContext('2d'),pixels=c.getImageData(0,0,w,h);
  sc.putImageData(pixels,0,0);
  const cx=mark?.x??w*.5,cy=(mark?.y??h*.92)-.78*(mark?.h??h*.58);
  const cell=max(4,ceil(Math.sqrt(w*h/6300))),tiles=[],size=max(9,cell*1.7);
  const glyphs=surface(4*ceil(size),ceil(size*1.4)),g=glyphs.getContext('2d');
  let seed=88371,rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  if(yes&&!reduced){
    g.textBaseline='top';g.font='bold '+floor(size)+'px monospace';
    for(let k=0;k<4;k++){
      g.fillStyle=k<2?'#ffecbf':'#e197ff';g.fillText(k%2?'0':'1',k*ceil(size),0)
    }
    for(let y=0;y<h;y+=cell)for(let x=0;x<w;x+=cell){
      const i=(x+y*w)*4,dx=(x-cx)/w,dy=(y-cy)/h;
      const start=hypot(dx,dy)*1.65+rand()*.36+.08*sin(dx*24-12*dy);
      tiles.push({x,y,start,dx:dx*.28+rand()*.17-.02,dy:dy*.2-rand()*.32-.11,
        life:.58+.72*rand(),n:rand()*10,g:(rand()<.5?0:1)+(pixels.data[i+1]<120?2:0)})
    }
    tiles.sort((a,b)=>a.start-b.start)
  }
  let cursor=0;
  return function draw(t){
    const W=canvas.width,H=canvas.height;
    c.save();c.setTransform(W/w,0,0,H/h,0,0);
    if(reduced){
      c.drawImage(snap,0,0);c.fillStyle='black';c.globalAlpha=fade(.04,yes?2.3:.77,t);c.fillRect(0,0,w,h)
    }else if(yes){
      sc.fillStyle='black';
      while(cursor<tiles.length&&tiles[cursor].start<=t){
        const a=tiles[cursor++];sc.fillRect(a.x,a.y,cell,cell)
      }
      c.drawImage(snap,0,0);
      for(let j=0;j<cursor;j++){
        const a=tiles[j],p=(t-a.start)/a.life;
        if(p>=1)continue;
        const k=p*p,s=size*(1-.68*k),sx=a.x+a.dx*k*w+sin(p*8+a.n)*p*cell*3;
        c.globalAlpha=(1-k)*.95;
        c.drawImage(glyphs,a.g*ceil(size),0,ceil(size),glyphs.height,sx,a.y+a.dy*k*h,s,s*1.4)
      }
      c.globalAlpha=fade(2.26,3,t);c.fillStyle='black';c.fillRect(0,0,w,h)
    }else{
      const rush=fade(.16,.47,t)**2,scale=1+26*rush;
      c.fillStyle='#000';c.fillRect(0,0,w,h);
      const mx=w*.5+sin(t*92)*rush*9,my=h*.46+cos(69*t)*rush*8;
      const top=(mark?.y??h*.92)-.916*(mark?.h??h*.58);
      c.drawImage(snap,(1-1/scale)*cx,(1-1/scale)*top,w/scale,h/scale,0,0,w,h);
      c.globalAlpha=fade(.27,.44,t);c.fillRect(0,0,w,h);
      if(t>.32&&t<1.08){
        c.save();c.globalAlpha=fade(.32,.47,t)*(1-fade(.79,1.08,t));
        c.translate(mx,my);c.rotate(-.115+.08*sin(t*14));
        const k=min(w/345,h/246)*(.13+.96*rush+.23*fade(.57,1,t));
        c.scale(k,k);c.fillStyle='#f9f6ed';
        for(const dir of [-1,1]){
          c.save();c.scale(dir,1);c.translate(68,-42);
          c.beginPath();c.moveTo(-40,8);c.bezierCurveTo(-36,-27,14,-38,47,-8);c.quadraticCurveTo(6,27,-40,8);c.fill();
          c.fillStyle='#000';c.beginPath();c.ellipse(-4,0,11,19,0,0,2*PI);c.fill();
          c.fillStyle='#eee';c.fillRect(-7,-4,3,3);c.restore()
        }
        const open=14+39*fade(.41,.59,t);
        for(let i=-16;i<=16;i++){
          const u=i/16,r=1-u*u;
          c.save();c.translate(i*7,48-53*u*u);c.rotate(-u*.62);
          c.fillStyle=i%4?'#dddacf':'#aaa6ad';c.fillRect(-3,0,6,3+r*(8+6*sin(i*18)));c.fillRect(-3,open*r+4,6,3+r*(7+4*cos(i*21)));c.restore()
        }
        for(let j=0;j<55;j++){
          c.fillStyle=j%6?'#000':'#dedcd2';c.fillRect(300*rand()-180,rand()*240-120,rand()*42,rand()*2)
        }
        c.restore()
      }
      c.globalAlpha=fade(.85,1.13,t);c.fillRect(0,0,w,h)
    }
    c.restore()
  }
}
export function curtain(canvas,color,alpha){if(alpha>0)wash(canvas.getContext('2d'),color,alpha)}
