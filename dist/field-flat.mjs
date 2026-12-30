// A CPU view for devices without WebGL. It shares the field's mesh, roads,
// lighting map and collision plan. Only the fine grass and wind are omitted.
import {geometry} from './field-mesh.mjs?v=49.1';
export function paint(canvas,images,prepared){
  const ctx=canvas.getContext('2d',{alpha:false});
  const {vertices:v,indices,signs,shadow}=prepared||geometry(true,true);
  const clamp=x=>Math.max(0,Math.min(1,x)),pixel=(r,g,b)=>255<<24|b<<16|g<<8|r;
  function sample(image,w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const t=c.getContext('2d');t.drawImage(image,0,0,w,h);
    return t.getImageData(0,0,w,h).data;
  }
  const shade=sample(shadow,900,900),grass=sample(images.meadow,512,512);
  const textures=[grass,sample(images.print,1024,512),sample(images.green,768,512),sample(signs,1024,1024)];
  const count=v.length/12,points=new Float32Array(count*6);
  let frame,pixels,depth,w=0,h=0,focal;
  function resize(){
    const a=canvas.clientWidth,b=canvas.clientHeight;
    if(!a||!b)return;
    const s=Math.min(devicePixelRatio||1,Math.sqrt(339000/(a*b)));
    const width=Math.round(a*s),height=Math.round(b*s);
    if(w===width&&h===height)return;
    w=canvas.width=width;h=canvas.height=height;
    frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);
    depth=new Float32Array(w*h);
    focal=h/2/Math.max(.455,Math.min(.91,.97/Math.pow(w/h,.67)));
  }
  let mode=-1,R=0,G=0,B=0,light=1;
  function triangle(x0,y0,z0,u0,v0,x1,y1,z1,u1,v1,x2,y2,z2,u2,v2){
    const l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)));
    if(l>r)return;
    const a=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),b=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)));
    if(a>b)return;
    const x10=x1-x0,y10=y1-y0,x20=x2-x0,y20=y2-y0,det=x10*y20-y10*x20;
    if(Math.abs(det)<.01)return;
    const step1=y20/det,step2=-y10/det,step3=-x20/det,step4=x10/det;
    const tex=textures[mode<0?0:mode];
    for(let y=a;y<=b;y++){
      let m=(l-x0)*step1+(y-y0)*step3,n=(l-x0)*step2+(y-y0)*step4;
      for(let x=l;x<=r;x++,m+=step1,n+=step2){
        if(m<-.00001||n<-.00001||m+n>1.00001)continue;
        const k=y*w+x,o=1-m-n,iz=z0*o+z1*m+z2*n;
        if(iz<=depth[k])continue;
        depth[k]=iz;
        const d=1/iz,u=(o*u0+m*u1+n*u2)*d,v=(o*v0+m*v1+n*v2)*d;
        let red=R,green=G,blue=B;
        if(mode===-1){
          const j=(((u*512)&511)+((v*512)&511)*512)*4;
          const sx=Math.max(0,Math.min(899,(u*15.625+450)|0));
          const sy=Math.max(0,Math.min(899,(v*15.625+325)|0));
          const shadow=shade[(sy*900+sx)*4]/255,level=(.545+shadow*.49)*light;
          red=(tex[j]*.66+36)*level;green=(tex[j+1]*.73+36)*level;blue=(tex[j+2]*.74+29)*level;
        }else if(mode===1){
          const f=1-Math.abs(1-Math.abs(u)%2),j=4*(Math.floor(f*1023)+Math.floor(clamp(v)*511)*1024);
          const seam=Math.abs((u*47+.54)/4.3%1-.5),brightness=.96-.15*Math.exp(-seam*35);
          red=(tex[j]*.76+44)*brightness;green=(tex[j+1]*.76+49)*brightness;blue=(tex[j+2]*.76+50)*brightness;
        }else if(mode===2||mode===3){
          const size=mode===2?768:1024,k=mode===2?512:1024;
          const j=4*(Math.floor(clamp(u)*(size-1))+Math.floor(clamp(v)*(k-1))*size);
          red=tex[j];green=tex[j+1];blue=tex[j+2];
        }
        const mist=clamp(.0043*d);
        pixels[k]=pixel(red+(239-red)*mist,green+(236-green)*mist,blue+(224-blue)*mist);
      }
    }
  }
  function draw(cam){
    resize();if(!w||!h)return;
    const cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw),cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch);
    for(let y=0;y<h;y++){
      const high=Math.sqrt(clamp((h*.5-y)/focal*cp+sp));
      pixels.fill(pixel(246-138*high,241-104*high,227-51*high),w*y,w*(y+1));
    }
    depth.fill(0);
    for(let i=0;i<count;i++){
      const a=i*12,k=i*6;
      const x=v[a]-cam.x,y=v[a+1]-cam.y,z=v[a+2]-cam.z;
      const front=sy*x+cy*z,d=front*cp+sp*y;
      const inv=1/Math.max(.08,d);
      points[k]=(cy*x-sy*z)*focal*inv+w*.5;points[k+1]=h*.5-(cp*y-sp*front)*focal*inv;points[k+2]=inv;
      points[k+3]=v[a+9]*inv;points[k+4]=v[a+10]*inv;points[k+5]=d;
    }
    for(let i=0;i<indices.length;i+=3){
      const o=indices[i]*12,j=indices[i]*6,k=indices[i+1]*6,l=indices[i+2]*6;
      const a=points[j+5],b=points[k+5],c=points[l+5];
      if(a<=.08&&b<=.08&&c<=.08)continue;
      if((points[j]<0&&points[k]<0&&points[l]<0)||(points[j]>w&&points[k]>w&&points[l]>w))continue;
      mode=v[o+11];
      light=.67+.46*Math.abs(.663*v[o+3]+.638*v[o+4]-.389*v[o+5]);
      R=Math.min(255,255*v[o+6]*light);G=Math.min(255,255*v[o+7]*light);B=Math.min(255,255*v[o+8]*light);
      if(a>.08&&b>.08&&c>.08){
        triangle(points[j],points[j+1],points[j+2],points[j+3],points[j+4],points[k],points[k+1],points[k+2],points[k+3],points[k+4],points[l],points[l+1],points[l+2],points[l+3],points[l+4]);
        continue;
      }
      // Clip straddling triangles against the near plane in camera space.
      const clipped=[];
      for(const [s,t] of [[j,k],[k,l],[l,j]]){
        const dz=points[s+5],dt=points[t+5];
        if(dz>.08)clipped.push(points.subarray(s,s+5));
        if((dz>.08)===(dt>.08))continue;
        const f=(.08-dz)/(dt-dz);
        const mid=(q,off=0)=>off+((points[s+q]-off)*(1-f)/points[s+2]+(points[t+q]-off)*f/points[t+2])/.08;
        clipped.push([mid(0,w*.5),mid(1,h*.5),12.5,mid(3),mid(4)]);
      }
      for(let q=1;q<clipped.length-1;q++)triangle(...clipped[0],...clipped[q],...clipped[q+1]);
    }
    ctx.putImageData(frame,0,0);
  }
  return {draw,dispose(){frame=null;pixels=null;depth=null}};
}
