/*!
          ✤ ✤
        ✤  ◇  ✤══════╦══╗    Farland_game
          ✤ ✤        ╩  ╝    Bardiya Alizadeh
     یه کلید کاشتم، یاس داد :)
*/
// Re-project the engraved panels as a small coloured matrix. Sample the
// actual silhouette of the animated lid, including the moving padlock.
import {drawCoffer} from './grove-coffer.mjs';
const {min,max,floor,sin}=Math;
function raster(w,h){
 const v=document.createElement('canvas');v.width=w;v.height=h;
 return v.getContext('2d',{willReadFrequently:true})
}
const columns=114,rows=75,gx=6,gy=9,width=gx*columns,height=gy*rows;
export function makeType(){
 const chars='.:~+01ixvYJ7f%W#',font=raster(gx*chars.length,gy);
 font.font='bold 9px monospace';font.textAlign='center';font.textBaseline='middle';font.fillStyle='#fff';
 for(let i=0;i<chars.length;i++)font.fillText(chars[i],(i+.5)*gx,gy*.55);
 const scan=font.getImageData(0,0,font.canvas.width,gy).data;
 const atlas=new Uint8Array(gx*gy*chars.length);
 for(let i=0;i<chars.length;i++)for(let y=0;y<gy;y++)for(let x=0;x<gx;x++)
  atlas[(i*gy+y)*gx+x]=min(255,scan[((y*chars.length+i)*gx+x)*4+3]*1.43);
 const cells=raster(columns,rows),ink=raster(width,height);
 const image=ink.createImageData(width,height),out=image.data;
 // This buffer only covers the box. Never sample the full display.
 let previous=-1;
 function stamp(tick,open,unlock,t,reduced){
  if(tick===previous)return;
  previous=tick;
  cells.clearRect(0,0,columns,rows);cells.save();
  cells.scale(columns/144,rows/135);cells.translate(72,122);
  drawCoffer(cells,open,unlock,t,reduced);
  cells.restore();
  const d=cells.getImageData(0,0,columns,rows).data;
  out.fill(0);
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
   const p=(y*columns+x)*4,a=d[p+3];
   if(a<18)continue;
   const r=d[p],g=d[p+1],b=d[p+2],v=max(r,g,b);
   const band=sin(x*.11+y*.27-t*5);
   const n=(x*7+y*971+(reduced?0:tick>>2))%17;
   const glyph=n<4?4+(n&1):min(15,floor(1+v*.052+band));
   const gain=1.48+.19*band;
   const red=min(255,r*gain+7),green=min(255,g*gain+8),blue=min(255,b*gain+14);
   for(let j=0;j<gy;j++){
    let dst=((y*gy+j)*width+x*gx)*4,src=(glyph*gy+j)*gx;
    for(let i=0;i<gx;i++,dst+=4,src++){
     const f=atlas[src];
     if(!f)continue;
     out[dst]=red;out[dst+1]=green;out[dst+2]=blue;out[dst+3]=f*a/255
    }
   }
  }
  ink.putImageData(image,0,0)
 }
 return function draw(c,age,open,unlock,t,reduced){
  // After the hinge settles the reduced-motion inscription is a still.
  const tick=age<2.12?floor(age*28):4096+(reduced?0:floor(age*10));
  stamp(tick,open,unlock,t,reduced);
  c.drawImage(ink.canvas,-72,-122,144,135)
 }
}
