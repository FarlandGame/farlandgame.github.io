/* The field is built once. Normals and baked occlusion stay on the GPU. */
import {ground,runs,curtains,cloudLine,seam,arches,tower,towerFeet,pinPositions,archive} from './field-plan.mjs?v=49';
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const mul=(a,n)=>a.map(v=>v*n);
export const unit=a=>mul(a,1/(Math.hypot(...a)||1));
export const cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i];
const up=[0,1,0];
const tau=Math.PI*2;
const foot=(x,z,h=0)=>[x,ground(x,z)+h,z];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rust=[.33,.24,.18],chalk=[.71,.69,.61],metal=[.25,.25,.24],iron=[.16,.144,.13];
function canvas(w,h){
  if(typeof document==='undefined')return new OffscreenCanvas(w,h).getContext('2d');
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d');
}
function printSigns(){
  const c=canvas(1024,1024);c.textAlign='center';c.textBaseline='middle';
  const face=(x,y,n)=>{
    for(const [u,v,w,h] of [[1,1,1,2],[5,1,1,2],[1,4,1,1],[5,4,1,1],[2,5,3,1]])c.fillRect(x+u*n,y+v*n,w*n,h*n);
  };
  const rect=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.stroke()};
  const text=(s,y,size,font='Arial')=>{c.font='bold '+size+'px '+font;c.fillText(s,256,y,466)};
  for(let i=0;i<4;i++){
    c.save();c.translate(i%2*512,Math.floor(i/2)*512);
    c.fillStyle=['#f8cb42','#295649','#95432d','#eedfc3'][i];c.fillRect(0,0,512,512);
    c.lineWidth=9;c.strokeStyle=c.fillStyle=i===0?'#251d15':i===3?'#3f5032':'#f1e7c7';rect(17,17,478,478,22);
    if(i===0){
      c.lineJoin='round';c.lineWidth=18;c.beginPath();c.moveTo(256,61);c.lineTo(420,321);c.lineTo(92,321);c.closePath();c.stroke();
      face(175.5,145,23);
      text('FIELD   49',406,74);
    }else if(i===1){
      text('04',163,238);text('STAGE DOOR',330,58);
      c.lineWidth=15;c.beginPath();c.moveTo(384,416);c.lineTo(130,416);c.moveTo(192,370);c.lineTo(128,416);c.lineTo(192,464);c.stroke();
    }else if(i===2){
      text('KABIR',118,126);text('WATER WORKS',218,52);text('49',359,215);
    }else{
      face(123,44,38);text('FARLAND',355,82);text('BARDIYA  +  ARMIYA',426,35,'monospace');
    }
    for(const x of [44,468])for(const y of [44,468]){
      c.fillStyle='#322826';c.beginPath();c.arc(x,y,10,0,tau);c.fill();
      c.fillStyle='#afa8a1';c.beginPath();c.arc(x-2,y-2,7,0,tau);c.fill();
    }
    c.restore();
  }
  return c.canvas;
}
export function geometry(small,sketch=false){
  const vertices=[],indices=[];
  let seed=49;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const aoc=canvas(1536,1536);
  const scale=1536/144;
  aoc.scale(scale,scale);aoc.translate(72,52);
  aoc.lineCap='round';aoc.fillStyle='#fff';aoc.fillRect(-72,-52,144,144);
  function cast([x,y,z]){
    let t=y-ground(x,z);
    for(let i=0;i<3;i++)t=y-ground(x-t*1.04,z+t*.61);
    return [x-t*1.04,z+t*.61];
  }
  function shade(a,b,w,strength=.68){
    const p=cast(a),q=cast(b);
    aoc.strokeStyle='rgba(10,10,10,'+strength+')';aoc.lineWidth=w;
    aoc.beginPath();aoc.moveTo(...p);aoc.lineTo(...q);aoc.stroke();
  }
  function shadeFace(a,b,c,d,opacity=.68){
    aoc.fillStyle='rgba(16,16,16,'+opacity+')';
    aoc.beginPath();aoc.moveTo(...cast(a));for(const p of [b,c,d])aoc.lineTo(...cast(p));
    aoc.closePath();aoc.fill();
  }
  function vertex(pos,n,col,u=0,v=0,m=0){vertices.push(...pos,...n,...col,u,v,m)}
  function link(i,j,k,l){indices.push(i,j,k,i,k,l)}
  function quad(a,b,c,d,color,m=0,uv=[0,0,1,1]){
    const i=vertices.length/12,n=unit(cross(sub(b,a),sub(d,a)));
    const [u,v,s,t]=uv;
    vertex(a,n,color,u,v,m);vertex(b,n,color,s,v,m);vertex(c,n,color,s,t,m);vertex(d,n,color,u,t,m);
    link(i,i+1,i+2,i+3);
  }
  function beam(a,b,w,color,m=0,d=w){
    let axis=unit(sub(b,a));
    const u=mul(unit(cross(axis,Math.abs(axis[1])>.98?[0,0,1]:up)),w*.5),v=mul(unit(cross(axis,u)),d*.5);
    const q=[add(u,v),sub(u,v),mul(add(u,v),-1),sub(v,u)];
    for(let i=0;i<4;i++){
      const s=q[i],t=q[(i+1)%4];
      quad(add(a,s),add(b,s),add(b,t),add(a,t),color,m);
    }
    quad(...q.map(r=>add(a,r)),color,m);quad(...q.map(r=>add(b,r)),color,m);
  }
  function cable(a,b,w,col,m=0){
    // Two perpendicular ribbons keep even very thin wires legible edge-on.
    const d=unit(sub(b,a));
    const side=unit(cross(d,Math.abs(d[1])<.9?up:[1,0,0]));
    for(const o of [side,cross(d,side)]){
      const offset=mul(o,w*.5);
      quad(add(a,offset),add(b,offset),sub(b,offset),sub(a,offset),col,m);
    }
  }
  function drum(x,z,y0,y1,r0,r1,color,m=0,n=28){
    const p=(a,y,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r];
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      quad(p(a,y0,r0),p(a,y1,r1),p(b,y1,r1),p(b,y0,r0),color,m);
    }
  }
  function sign([x,z,i]){
    const y=ground(x,z)+(i===4?1.985:i===2?1.73:1.28),half=[.435,.48,.619,.39,.578][i],spin=[-.26,.22,.135,-.86,0][i],tilt=[.047,0,-.013,.16,-.069][i];
    const right=[Math.cos(spin)*half,-tilt*half,Math.sin(spin)*half],top=[Math.cos(spin)*half*tilt,half,Math.sin(spin)*half*tilt];
    const f=[x+.14*Math.sin(spin),y,z-.14*Math.cos(spin)];
    if(i>0){
      const base=foot(x,z,-.26),tip=[x,y+half*.7,z];
      beam(base,tip,.086,metal,4);shade(base,tip,.12);
      for(const h of [-.54,.54]){
        const mid=[x,y+h*half,z];
        beam(mid,add(mid,[.13*Math.sin(spin),0,-.13*Math.cos(spin)]),.053,metal,4);
      }
    }
    const corners=[sub(add(f,top),right),add(add(f,top),right),add(sub(f,top),right),sub(sub(f,top),right)];
    const j=Math.min(3,i),u=j%2*.5,v=Math.floor(j/2)*.5;
    quad(...corners,[1,1,1],3,[u+.001,v+.001,u+.499,v+.499]);shadeFace(...corners);
    // A metal back keeps the lettering on the painted side when walking past.
    const inset=mul(unit(cross(right,top)),.012);
    const rear=corners.map(p=>add(p,inset));
    quad(...rear,[.39,.40,.37],4);
    if(i>0)for(const h of [-.54,.54]){
      const mid=add(add(f,mul(inset,2)),mul(top,h));
      const span=mul(right,.73);
      beam(sub(mid,span),add(mid,span),.034,metal,4);
    }
    for(let k=0;k<4;k++)cable(corners[k],corners[(k+1)%4],.018,iron);
  }
  const span=sketch?62:small?80:111;
  const spanAt=k=>{const t=k/span;return t*86+t**7*157};
  for(let iz=-span;iz<=span;iz++)for(let ix=-span;ix<=span;ix++){
    const x=spanAt(ix),z=spanAt(iz)+20;
    const h=ground(x,z),dx=ground(x-.28,z)-ground(x+.28,z),dz=ground(x,z-.28)-ground(x,z+.28);
    const i=vertices.length/12;
    vertex([x,h,z],unit([dx,.56,dz]),[1,1,1],x*.4,z*.4,-1);
    if(ix<span&&iz<span)link(i,i+1,i+2*span+2,i+2*span+1);
  }
  const drawGround=indices.length;

  // Weathered precast posts, rusted stays and small hand-tied barbs.
  for(const [x0,z0,x1,z1] of runs){
    const len=Math.hypot(x1-x0,z1-z0),steps=Math.ceil(len/3.95),dx=(x1-x0)/len,dz=(z1-z0)/len;
    const pos=i=>foot(x0+i*(x1-x0)/steps,z0+i*(z1-z0)/steps);
    for(let i=0;i<=steps;i++){
      const p=pos(i),far=sketch||Math.abs(p[0])>40||p[2]>53||p[2]<-22;
      const tip=add(p,[rand()*.062-.03,1.82+rand()*.06,rand()*.048-.024]);
      const kink=add(tip,[.21*dz,.32,-.21*dx]);
      const color=mul(chalk,.76+.18*rand());
      beam(add(p,[0,-.17,0]),tip,.134,color,4);beam(tip,kink,.145,color,4);
      beam(add(p,[0,-.08,0]),add(p,[0,.23,0]),.21,metal,4);
      shade(p,tip,.171);shade(tip,kink,.146);shade(add(p,[-.12,.01,0]),add(p,[.16,.01,0]),.43,.5);
      if(!far){
        for(let y=.26;y<1.78;y+=.23){
          cable(add(p,[-dz*.074-dx*.069,y,dz*-.069+dx*.074]),add(p,[-dz*.074+dx*.069,y+.08,dz*.069+dx*.074]),.021,rust);
        }
      }
      const levels=far?[.33,.81,1.33,1.77,2.1]:[.27,.55,.84,1.13,1.43,1.73,2.09];
      for(const y of levels){
        const off=y>1.79?.27:.074,fast=[dz*off,y,-dx*off];
        const from=add(p,fast);
        if(!far)cable(add(from,[-dx*.12,.028,-dz*.12]),add(from,[dx*.12,-.028,dz*.12]),.027,rust);
        if(i===steps)continue;
        const to=add(pos(i+1),fast),sag=.023+rand()*.08;
        function loc(t){const a=mix(from,to,t);a[1]-=Math.sin(t*Math.PI)*sag;return a}
        shade(from,to,.054,.33);
        const pieces=far?1:4;
        for(let k=0;k<pieces;k++)cable(loc(k/pieces),loc((k+1)/pieces),sketch?.048:far?.032:small?.028:.016,metal,6);
        if(!far&&y>.8)for(let k=.05+rand()*.12;k<1;k+=.124+rand()*.038){
          const q=loc(k);
          cable(add(q,[-dx*.035,-.054,-dz*.035]),add(q,[dx*.035,.054,dz*.035]),.014,rust);
          cable(add(q,[-dx*.034,.04,-dz*.034]),add(q,[dx*.034,-.04,dz*.034]),.014,iron);
        }
      }
    }
  }
  // The folds have geometry as well as a fine woven coating. A printed cloud
  // continues across the doorway even though the lower three metres open.
  const cloth=[1,1,1];
  function sheet(a,b,c,d,top,part,bottom=-2){
    const len=Math.hypot(c-a,d-b),across=Math.ceil(len*(sketch?1:small?3.5:6.5)),down=sketch?6:small?17:31;
    const rail=(x,z)=>[x,top,z];
    const left=rail(a,b),right=rail(c,d),start=foot(a,b),end=foot(c,d);
    const point=(u,v)=>{
      const x=a+u*(c-a),z=b+u*(d-b),s=part<3?x+46:len*u;
      const sag=.079*Math.sin(s*.81)*Math.sin(Math.PI*v)+.033*Math.cos(s*3.1+v*1.1);
      const billow=Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.12;
      return [x,top+(bottom-top)*v-.072*(1-Math.cos(s*1.31))*(1-v),z+sag+billow];
    };
    for(let y=0;y<=down;y++)for(let x=0;x<=across;x++){
      const u=x/across,v=y/down;
      const p=point(u,v),n=unit(cross(sub(point(u+.0002,v),point(u-.0002,v)),sub(point(u,v+.0002),point(u,v-.0002))));
      const collage=part<3?(p[0]+39)/47:len*u/38;
      const i=vertices.length/12;
      vertex(p,n,cloth,collage,(top-p[1])/(top+.45),1);
      if(x<across&&y<down)link(i,i+1,i+across+2,i+across+1);
    }
    beam(add(left,[0,-.105,.31]),add(right,[0,-.105,.31]),.093,metal);
    if(bottom>0)return;
    for(let k=0;k<=Math.ceil(len/6.1);k++){
      const t=k/Math.ceil(len/6.1),p=mix(left,right,t);
      const q=foot(p[0],p[2]+.41,-.26);
      beam(q,add(p,[0,-.08,.41]),.133,metal,4);
    }
    shadeFace(start,end,right,left,.73);shade(start,end,.44,.72);
  }
  curtains.forEach((v,i)=>sheet(...v,i));
  const lintel=ground(0,seam)+3.42;
  sheet(-1.11,cloudLine(-1.11),1.11,cloudLine(1.11),15.8,1,lintel);
  const a=[-1.11,lintel,cloudLine(-1.11)],b=[1.11,lintel,cloudLine(1.11)],c=[1.11,lintel-3.9,b[2]],d=[-1.11,lintel-3.9,a[2]];
  quad(a,b,c,d,cloth,2,[.277,0,.723,1]);
  for(const [l,r] of [[a,b],[a,d],[b,c]]){
    beam(l,r,.111,metal,4);
    beam(add(l,[0,0,-.068]),add(r,[0,0,-.068]),.027,[1,.91,.53],7);
  }
  for(const [x,z] of arches){
    const h=ground(x,z)+3.93;
    for(const dir of [-1,1]){
      const low=foot(x,z+dir*1.86,-.6),high=[x,h,z+dir*1.86];
      beam(low,high,.42,chalk,4);shade(low,high,.46);
    }
    const p=[x,h,z-2.065],q=[x,h,z+2.065];
    beam(p,q,.42,chalk,4);shade(p,q,.46);
  }

  const [tx,tz]=tower,ty=ground(tx,tz);
  for(const [x,z] of towerFeet){
    const lo=foot(x,z,-.19),hi=[x,ty+10.2,z];
    beam(lo,hi,.26,rust,4);shade(lo,hi,.34);
    beam(lo,add(lo,[0,.81,0]),.67,chalk,4);
    for(const delta of [[tx*2-x,z],[x,tz*2-z]]){
      const crossbeam=[delta[0],ty+9.47,delta[1]];
      cable(add(lo,[0,.21,0]),crossbeam,.085,metal);shade(lo,crossbeam,.088,.63);
    }
  }
  const muted=[.76,.75,.68];
  drum(tx,tz,ty+9.06,ty+10.28,.001,3.54,metal,4);
  drum(tx,tz,ty+10.28,ty+15.2,3.54,3.54,muted,5,44);
  drum(tx,tz,ty+15.2,ty+16.58,3.68,.016,rust,4);
  for(const y of [10.26,10.6,14.61,15.17])drum(tx,tz,ty+y,ty+y+.138,3.59,3.59,rust,4);
  for(let i=0;i<20;i++){
    const ang=tau*i/20,ang2=tau*(i+1)/20;
    const post=(k,h)=>[tx+Math.cos(k)*3.81,ty+10+h,tz+Math.sin(k)*3.81];
    cable(post(ang,0),post(ang,1.15),.041,metal);
    for(const h of [0,.62,1.15])cable(post(ang,h),post(ang2,h),.066,metal);
    const p=post(ang,2.5),q=post(ang2,2.5);
    shadeFace([tx,ty+12,tz],p,q,[tx,ty+12,tz]);
    shade(p,q,.23);
  }
  const ladder=(x,y)=>[tx+x,ty+y,tz-3.72];
  for(const x of [-.32,.32])beam(ladder(x,-.95),ladder(x,11.43),.062,metal,4);
  for(let y=-.67;y<11.36;y+=.32)cable(ladder(-.32,y),ladder(.32,y),.049,metal);
  const [ax,az]=archive;
  // Four worn slats over a cast iron frame at the last stop.
  const seat=foot(ax,az,.54);
  function slat(y,z,depth,height,color){
    const l=add(seat,[-1.45,y,z]),r=add(seat,[1.45,y,z]);
    beam(l,r,depth,color,4,height);shade(l,r,depth+.045);
  }
  for(let i=0;i<4;i++)slat(0,-.225+i*.15,.134,.069,mul(rust,1.08+i*.08));
  for(let i=0;i<3;i++)slat(.318+.186*i,.286+i*.016,.066,.148,mul(rust,1.45-i*.12));
  for(const x of [-1.17,1.17]){
    const leg=(y,z)=>add(seat,[x,y,z]);
    beam(leg(-.079,-.29),leg(-.079,.32),.077,iron,4);
    beam(leg(-.01,.34),leg(.782,.39),.072,iron,4);
    beam(leg(-.05,-.2),leg(.235,-.18),.052,iron,4);
    beam(leg(.235,-.24),leg(.235,.36),.086,iron,4);
    for(const z of [-.213,.236]){
      const base=leg(-.84,z);
      beam(base,leg(-.094,z),.075,iron,4);shade(base,leg(-.094,z),.117);
    }
  }
  for(const pin of pinPositions)sign(pin);
  return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices),shadow:aoc.canvas,signs:printSigns(),drawGround};
}

export function heights(){
  const data=new Uint8Array(512*512*2);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const h=Math.round((ground(x/511*144-72,y/511*144-52)+32)*1024),i=(x+y*512)*2;
    data[i]=h>>8;data[i+1]=h&255;
  }
  return data;
}
