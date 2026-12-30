import {geometry,cross,heights} from './field-mesh.mjs?v=49.1';
import {ground,seam} from './field-plan.mjs?v=49';

const common=`#version 300 es
precision highp float;
uniform vec3 eye,front,right,up;
uniform vec2 lens;
uniform float time;
const vec3 sun=vec3(.6636,.6380,-.3892);
const vec3 zenith=vec3(.29,.393,.582);
const vec3 horizon=vec3(1.,.947,.903);
uniform sampler2D ink,sod,occlusion,sign,forest,tile;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
}
vec4 project(vec3 v){
 float depth=dot(front,v);
 return vec4(dot(right,v)/lens.x,dot(up,v)/lens.y,depth*1.00054-.141,depth);
}
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);
 vec3 col=mix(horizon,zenith,pow(y,.48));
 float glare=max(dot(sun,d),0.);
 col+=vec3(.26,.205,.135)*(pow(glare,4.)+pow(glare,55.)*1.45+pow(glare,700.)*1.45);
 col+=vec3(.35,.28,.16)*smoothstep(.99983,.99996,glare);
 return col;
}
vec3 haze(vec3 col,vec3 p){
 float range=length(p);
 vec3 d=p/max(.05,range);
 float dusk=.35+.26*pow(max(0.,dot(d,sun)),2.);
 col=mix(col,sky(d),1.-exp(-range*(.004+dusk*.002)));
 return mix(col,sky(d),smoothstep(102.,190.,range));
}
float shadow(vec2 p){return texture(occlusion,(p+vec2(72,52))/144.).r;}
`;
const finish=`
vec3 finish(vec3 value,vec2 coord){
 float vignette=1.-.117*dot(coord,coord);
 vec3 c=mix(value,value*value*(3.-2.*clamp(value,0.,1.)),.24);
 return c*vec3(1.03,1.005,.965)*vignette+vec3(.009,.013,.028)+(hash(gl_FragCoord.xy)-.5)*.021;
}
`;
const skyVert=common+`
out vec2 pos;
void main(){
 pos=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(pos,1.,1.);
}`;
const skyFrag=common+finish+`
in vec2 pos;
out vec4 frag;
void main(){
 vec3 d=normalize(front+right*pos.x*lens.x+up*pos.y*lens.y);
 vec3 value=sky(d);
 vec2 p=d.xz/(max(d.y,.0)+.07)*.07+vec2(.0009*time,3.);
 float clouds=noise(p*3.)*.63+noise(p*6.)*.29+noise(p*15.)*.12;
 float cloud=smoothstep(.43,.75,clouds)*smoothstep(.02,.23,d.y);
 vec3 air=texture(ink,vec2(atan(d.x,d.z)*.4774+.47,.765-d.y*.86)).rgb;
 value=mix(value,vec3(.997,.956,.897),cloud*.48);
 value=mix(value,air,.186*smoothstep(.03,.25,d.y)*(1.-smoothstep(.65,.94,d.y)));
 frag=vec4(finish(value,pos),1.);
}`;
const vert=common+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in vec2 st;
layout(location=4) in float kind;
out vec2 uv;
out vec3 world,n,tint;
flat out float mode;
void main(){
 world=point;n=normal;tint=pigment;uv=st;mode=kind;
 gl_Position=project(point-eye);
}`;
const light=`
float mottling(vec2 p){
 return .70+noise(p*.121)*.33+noise(.37*p)*.24;
}
vec3 grassTint(vec2 p,vec3 c,float shade,float direct){
 float value=mottling(p);
 vec3 col=(c*.74+vec3(.126,.127,.089))*value;
 col*=mix(vec3(.34,.459,.586),vec3(.53,.58,.725)+vec3(.71,.63,.54)*direct,shade);
 float trail=exp(-pow(abs(p.x-.23*sin(p.y*.7))*.84,2.))*smoothstep(-2.,4.,p.y)*(1.-smoothstep(20.,23.,p.y));
 return mix(col,col*vec3(1.24,1.,.89),trail*.45);
}
`;
const frag=common+light+finish+`
in vec2 uv;
in vec3 world,n,tint;
flat in float mode;
out vec4 rgb;
float ridge(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
vec3 fabric(float r){
 // Narrow stitched selvage with fan-like pinches around each grommet.
 vec2 p=uv*vec2(47.,16.);
 float edge=fract((p.x+.54)/4.3);
 float x=(edge-.5)*4.3;
 float splice=x+.019*sin(p.y*1.35)+.013*sin(p.y*3.25+.72);
 float tight=exp(-abs(splice)*3.9);
 float pull=sin(13.*splice+p.y*1.7)*.5+.5;
 float knot=p.y+.17*sin(p.x*3.1)+.09*sin(p.x*6.37);
 float wrinkles=sin((knot+.19*cos(knot*3.8))*16.)*tight;
 float warpBase=3.*noise(p*vec2(.144,2.1));
 float fold=sin(22.*splice+warpBase)*exp(-abs(splice)*2.65)*(.47+.46*sin(knot*1.52))+.43*wrinkles;
 float warp=noise(p*vec2(.3,1.2))+.17*noise(p*vec2(1.5,4.2));
 vec2 tex=vec2(uv.x+.00085*fold,uv.y+.002*fold+.004*warp);
 vec3 paint=texture(ink,tex).rgb;
 paint=mix(paint,vec3(.737,.8,.849),.375);
 paint*=.836+warp*.165+.111*fold+.008*sin(p.x*4.+p.y*.6);
 float width=clamp(fwidth(p.x),.021,.096);
 paint*=1.-.29*ridge(splice,width*1.35)*min(.021/width,1.);
 paint+=.070*ridge(splice-.063,width*2.);
 paint+=.031*pow(pull,6.)*tight;
 paint+=.033*(noise(p*44.)-.5)*max(0.,1.-r*.055);
 paint*=mix(vec3(.41,.5,.56),vec3(1.),smoothstep(-.38,1.4,world.y+.02*world.x));
 paint+=vec3(.07,.061,.049)*pow(max(0.,dot(normalize(eye-world),vec3(.28,.22,-.93))),16.)*(1.+fold);
 if(uv.y<.006)paint*=.71;
 return paint;
}
void main(){
 vec3 toward=world-eye;
 float r=length(toward);
 vec3 norm=normalize(n);
 if(dot(norm,toward)>0.)norm=-norm;
 float light=max(0.,dot(norm,sun));
 vec3 color=tint;
 if(mode<-.5){
   vec3 moss=texture(sod,uv).rgb;
   vec3 mottled=texture(sod,uv*.365*mat2(.8,.6,-.6,.8)).rgb;
   color=grassTint(world.xz,mix(moss,mottled,.35),shadow(world.xz),light);
   float hollow=clamp(.65+norm.z*.95,0.,1.);
   color*=.74+.12*hollow+.17*noise(world.xz*.6);
   color=mix(color,vec3(.58,.68,.46),.065*smoothstep(14.,55.,r));
 }else if(mode==1.){
   color=fabric(r);
 }else if(mode==2.){
   float edge=min(uv.x-.277,.723-uv.x);
   float sway=sin(2.2*time)*.0004;
   color=texture(forest,uv+vec2(sway,0.)).rgb;
   color=color*vec3(1.04,1.02,1.18)+vec3(.025,.051,.056);
   color+=vec3(1.,.86,.48)*.5*exp(-abs(edge)*56.);
 }else if(mode==7.){
   color=tint;
 }else{
   vec2 st=world.xy+world.z*vec2(.56,.75);
   float speckle=noise(st*32.);
   float stain=noise(vec2(st.x*14.,world.y*.9));
   vec3 born=tint;
   if(mode==3.){
     born=texture(sign,uv).rgb;
     born*=vec3(1.18,1.15,1.11);
     born=mix(born,vec3(.31,.22,.11),.47*smoothstep(.75,.96,speckle+stain*.13));
   }
   if(mode==4.||mode==5.){
     born*=.77+.22*speckle+.22*stain;
     born*=mix(.67,1.,smoothstep(.05,1.55,world.y));
     if(mode==5.)born=mix(born,vec3(.35,.21,.115),.57*smoothstep(.74,.97,stain));
   }
   color=born*(vec3(.54,.588,.657)+vec3(.58,.524,.43)*light+.10*norm.y);
   if(mode==6.)color+=vec3(.38,.31,.215)*pow(max(0.,dot(norm,sun)),14.);
 }
 vec4 proj=project(toward);
 rgb=vec4(finish(haze(color,toward),proj.xy/proj.w),1.);
}`;

// A camera-relative lattice keeps the blades rooted when the visitor turns.
// Both the coloured ground and each foot of grass sample the same shadow map.
const blades=common+light+`
out vec3 lit;
out float blade;
uniform int radius;
uniform float wind;
float height(vec2 p){
 vec2 value=textureLod(tile,((p+vec2(72,52))*(511./144.)+.5)/512.,0.).rg;
 return (value.r*255.*256.+value.g*255.)/1024.-32.;
}
void main(){
 int row=radius*2,id=gl_VertexID/3;
 float gap=9.8/float(radius);
 vec2 cell=vec2(ivec2(id%row,id/row)-ivec2(radius))+floor(eye.xz/gap);
 float j=hash(cell),k=hash(cell.yx+vec2(1.7,-.26));
 vec2 p=(cell+vec2(j,k))*gap;
 vec2 v=p-eye.xz;
 float r=length(v);
 if(r>9.77||dot(v,front.xz)<-1.6){
    gl_Position=vec4(3.,3.,1.,1.);
    return;
 }
 float size=.046+.104*hash(cell.yx+9.3)+.054*noise(p*1.41);
 size*=1.-smoothstep(5.1,9.78,r);
 size*=1.-.59*exp(-abs(p.x)*1.7);
 float h=height(p);
 int tip=gl_VertexID%3;
 blade=tip==2?1.:0.;
 float gust=wind*(.022*sin(p.y*.93+p.x*1.82+time*2.7)+.012*cos(p.y*4.12+time*3.1));
 vec2 bend=(vec2(k-.37,j-.5)*size*.87+vec2(gust,gust*.39))*blade;
 vec3 pt=vec3(p.x+bend.x,h-.043+(size+.051)*blade,p.y+bend.y);
 pt+=right*float(tip==0?-1:tip==1?1:0)*gap*(.068+j*.13);
 float shade=textureLod(occlusion,(p+vec2(72,52))/144.,.5).r;
 vec3 sampleColour=textureLod(sod,p*.4,2.).rgb;
 vec3 grass=grassTint(p,sampleColour,shade,.58);
 lit=grass*(.46+.55*k+blade*.408)+vec3(.074,.042,.008)*blade;
 gl_Position=project(pt-eye);
}`;
const bladeFrag=common+finish+`
in vec3 lit;
in float blade;
out vec4 frag;
uniform vec2 size;
void main(){
 frag=vec4(finish(lit,2.*gl_FragCoord.xy/size-1.),1.);
}`;
const motes=common+`
uniform float glow;
out float shine;
void main(){
 float i=float(gl_VertexID);
 vec2 key=vec2(i,i*.38);
 float t=time*(.4+hash(key+8.94));
 vec3 p=vec3(3.9*(hash(key+23.)-.5)+.46*sin(t+i),glow+.2+hash(key+1.)*3.+cos(t+i*.65)*.25,21.+hash(key+7.)*4.-3.3);
 vec3 d=p-eye;
 gl_Position=project(d);
 gl_PointSize=clamp(170./max(1.,length(d)),3.,43.);
 shine=(.39+.32*sin(t*.92+i))*(.5+.45*hash(key+4.4));
}`;
const moteFrag=`#version 300 es
precision highp float;
in float shine;
out vec4 frag;
void main(){
 float r=length(gl_PointCoord-.5);
 frag=vec4(1.,.822,.234,(exp(-11.*r)+.7*exp(-169.*r*r))*shine);
}`;


export function contextFor(canvas){
  return canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'default',preserveDrawingBuffer:false});
}

export function paint(canvas,images,small,reduced,prepared){
  const gl=contextFor(canvas);
  if(!gl)return;
  const free=[];
  function asset(type){
    const value=gl['create'+type]();free.push(()=>gl['delete'+type](value));return value;
  }
  function dispose(){
    for(const release of free.splice(0))release();
  }
  function program(vertex,fragment){
    const p=asset('Program');
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){
        const issue=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(issue);
      }
      gl.attachShader(p,s);gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    const uniforms={};
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const {name}=gl.getActiveUniform(p,i);uniforms[name]=gl.getUniformLocation(p,name);
    }
    ['ink','sod','occlusion','sign','forest','tile'].forEach((name,i)=>{
      if(uniforms[name]!=null)gl.uniform1i(uniforms[name],i);
    });
    if(uniforms.glow)gl.uniform1f(uniforms.glow,ground(0,seam));
    if(uniforms.wind)gl.uniform1f(uniforms.wind,reduced?0:1);
    return {p,u:uniforms};
  }
  function image(source,unit,wrap,mips=true){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,asset('Texture'));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,unit===1?wrap:gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(unit===5)gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,512,512,0,gl.RG,gl.UNSIGNED_BYTE,source);
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    if(mips)gl.generateMipmap(gl.TEXTURE_2D);
    if(unit===1||unit===3){
      const ext=gl.getExtension('EXT_texture_filter_anisotropic');
      if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
  }
  try{
    const atmosphere=program(skyVert,skyFrag),solids=program(vert,frag);
    const grass=program(blades,bladeFrag),lights=program(motes,moteFrag);
    const mesh=prepared||geometry(small);
    const vao=asset('VertexArray');
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,asset('Buffer'));gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
    const itemCount=mesh.indices.length;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,asset('Buffer'));gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
    let at=0;
    [3,3,3,2,1].forEach((dim,i)=>{
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,dim,gl.FLOAT,false,48,at);at+=4*dim;
    });
    gl.bindVertexArray(null);
    image(images.print,0,gl.MIRRORED_REPEAT);
    image(images.meadow,1,gl.REPEAT);
    image(mesh.shadow,2,gl.CLAMP_TO_EDGE);
    image(mesh.signs,3,gl.CLAMP_TO_EDGE);
    image(images.green,4,gl.CLAMP_TO_EDGE);
    image(mesh.heights||heights(),5,gl.CLAMP_TO_EDGE,false);
    let quality=1;
    let samples=0,slow=0;
    function draw(cam,time,moving=false,elapsed=0){
      if(moving&&elapsed>0&&!reduced){
        samples++; if(elapsed>.055)slow++;
        if(samples===22){
          if(slow>=10&&quality>.56)quality=Math.max(.56,quality*.80);
          if(slow===0&&quality<.92)quality=Math.min(.92,quality+.055);
          slow=samples=0;
        }
      }
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h||gl.isContextLost())return;
      const scale=Math.min(devicePixelRatio||1,Math.sqrt((small?980000:2050000)/(w*h)))*quality;
      const width=Math.round(w*scale),height=Math.round(h*scale);
      if(canvas.width!==width||canvas.height!==height){
        canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
      }
      const {yaw,pitch,x,y,z}=cam,cos=Math.cos(pitch);
      const f=[Math.sin(yaw)*cos,Math.sin(pitch),Math.cos(yaw)*cos],r=[Math.cos(yaw),0,-Math.sin(yaw)];
      const u=cross(f,r);
      const aspect=w/h,angle=Math.max(.455,Math.min(.91,.97/Math.pow(aspect,.67)));
      function use({p,u:loc}){
        gl.useProgram(p);
        gl.uniform3f(loc.eye,x,y,z);gl.uniform3fv(loc.front,f);gl.uniform3fv(loc.right,r);gl.uniform3fv(loc.up,u);
        gl.uniform2f(loc.lens,angle*aspect,angle);
        if(loc.time)gl.uniform1f(loc.time,time);
      }
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      use(atmosphere);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
      use(solids);gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES,itemCount,gl.UNSIGNED_INT,0);
      gl.bindVertexArray(null);
      use(grass);
      const count=Math.round((small?76:117)*quality);
      gl.uniform1i(grass.u.radius,count);gl.uniform2f(grass.u.size,width,height);
      gl.drawArrays(gl.TRIANGLES,0,12*count*count);
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.depthMask(false);
      use(lights);gl.drawArrays(gl.POINTS,0,35);
      gl.depthMask(true);gl.disable(gl.BLEND);
    }
    return {draw,dispose};
  }catch(e){dispose();throw e;}
}
