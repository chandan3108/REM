// Playback for the Rem-Expressions INP export. Idle springs sampled at 50 Hz.
// Bindings are evaluated on the original mesh, including the eyelid and face masks.
type Part = { id:number; name:string; parent:number|null; xy:number[]; z:number;
  opacity:number; mask?:number; tex:number; uv:number[]; vertices:number[]; indices:number[] };
type Param = {name:string; min:number; max:number; base:number; axis:number[];
  bindings:{id:number; key:string; frames:number[][]}[]};
type Rig = {parts:Part[]; params:Param[]; tracks:Record<string,number[]>; count:number};
export type Pose = Record<string,number>;
const path="/models/expressions/";
async function asset(name:string, signal:AbortSignal) {
  const r=await fetch(path+name,{signal});
  if(!r.ok) throw Error("Missing model asset "+name);
  return r;
}
export async function createRig(canvas:HTMLCanvasElement,signal:AbortSignal) {
  const raw=await asset("rig.bin",signal);
  const rig:Rig=await new Response(raw.body!.pipeThrough(new DecompressionStream("gzip"))).json();
  const gl=canvas.getContext("webgl2",{alpha:true,stencil:true,antialias:true,premultipliedAlpha:true});
  if(!gl || !gl.getContextAttributes()?.stencil)throw Error("WebGL stencil unavailable");
  const gpu=gl;
  function shader(kind:number,code:string){
    const s=gpu.createShader(kind)!;
    gpu.shaderSource(s,code);gpu.compileShader(s);
    if(!gpu.getShaderParameter(s,gpu.COMPILE_STATUS))throw Error(gpu.getShaderInfoLog(s)||"Shader");
    return s;
  }
  const prog=gl.createProgram()!;
  const shaders=[
    shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec2 point;
    layout(location=1) in vec2 uv;
    uniform vec2 scale;
    out vec2 coords;
    void main(){coords=uv; gl_Position=vec4((point-vec2(500.,-482.))*scale,0.,1.);}`),
    shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec2 coords;
    uniform sampler2D image;
    uniform float strength;
    out vec4 color;
    void main(){vec4 p=texture(image,coords); if(strength<0. && p.a<=0.5)discard; color=p*abs(strength);}`)
  ];
  shaders.forEach(s=>{gpu.attachShader(prog,s);gpu.deleteShader(s)});
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error("Rig shader link failed");
  gl.useProgram(prog);
  const scale=gl.getUniformLocation(prog,"scale"), strength=gl.getUniformLocation(prog,"strength");
  const tex:WebGLTexture[]=[],buffers:WebGLBuffer[]=[],arrays:WebGLVertexArrayObject[]=[];
  function release(){
    tex.forEach(t=>gpu.deleteTexture(t));buffers.forEach(b=>gpu.deleteBuffer(b));
    arrays.forEach(a=>gpu.deleteVertexArray(a));gpu.deleteProgram(prog);
  }
  signal.addEventListener("abort",release,{once:true});
  await Promise.all(Array.from({length:rig.count},async(_,i)=>{
    const file=await (await asset(i+".png",signal)).blob();
    const bmp=await createImageBitmap(file,{premultiplyAlpha:"none",colorSpaceConversion:"none"});
    try{
      signal.throwIfAborted();
      tex[i]=gpu.createTexture()!;gpu.bindTexture(gpu.TEXTURE_2D,tex[i]);
      for(const axis of [gpu.TEXTURE_WRAP_S,gpu.TEXTURE_WRAP_T])gpu.texParameteri(gpu.TEXTURE_2D,axis,gpu.CLAMP_TO_EDGE);
      gpu.texParameteri(gpu.TEXTURE_2D,gpu.TEXTURE_MIN_FILTER,gpu.LINEAR_MIPMAP_LINEAR);
      gpu.texImage2D(gpu.TEXTURE_2D,0,gpu.RGBA,gpu.RGBA,gpu.UNSIGNED_BYTE,bmp);
      gpu.generateMipmap(gpu.TEXTURE_2D);
    }finally{bmp.close()}
  }));
  signal.throwIfAborted();
  function buffer(target:number,data:Float32Array|Uint16Array,slot?:number){
    const b=gpu.createBuffer()!;buffers.push(b);gpu.bindBuffer(target,b);
    gpu.bufferData(target,data,slot===0?gpu.DYNAMIC_DRAW:gpu.STATIC_DRAW);
    if(slot!==undefined){gpu.enableVertexAttribArray(slot);gpu.vertexAttribPointer(slot,2,gpu.FLOAT,false,0,0)}
    return b;
  }
  const nodes=rig.parts.map(p=>{
    const v=new Float32Array(p.vertices||[]);
    let vao=null, position=null;
    if(v.length){
      vao=gpu.createVertexArray()!;arrays.push(vao);gpu.bindVertexArray(vao);
      position=buffer(gpu.ARRAY_BUFFER,v,0);
      buffer(gpu.ARRAY_BUFFER,new Float32Array(p.uv),1);
      buffer(gpu.ELEMENT_ARRAY_BUFFER,new Uint16Array(p.indices));
    }
    return {p,v,vao,position,x:0,y:0,rx:0,ry:0,rz:0,alpha:1,m:[1,0,0,1,0,0]};
  });
  const byId=new Map(nodes.map(n=>[n.p.id,n]));
  const sorted=nodes.filter(n=>n.vao).sort((a,b)=>b.p.z-a.p.z);
  const draw=(n:typeof nodes[number],mask=false)=>{
    gpu.bindVertexArray(n.vao);gpu.bindTexture(gpu.TEXTURE_2D,tex[n.p.tex]);
    gpu.uniform1f(strength,mask?-1:n.alpha);
    gpu.blendFuncSeparate(gpu.ONE,n.p.name==="Eye Glow"?gpu.ONE:gpu.ONE_MINUS_SRC_ALPHA,gpu.ONE,gpu.ONE_MINUS_SRC_ALPHA);
    gpu.drawElements(gpu.TRIANGLES,n.p.indices.length,gpu.UNSIGNED_SHORT,0);
  };
  gl.enable(gl.BLEND);
  return (seconds:number,overrides:Pose,motion:number)=>{
    const idx=seconds*50%600, frame=Math.floor(idx),fraction=idx-frame;
    for(const n of nodes){
      n.x=n.p.xy[0];n.y=n.p.xy[1];n.rx=n.ry=n.rz=0;n.alpha=n.p.opacity;
      if(n.vao)n.v.set(n.p.vertices);
    }
    for(const p of rig.params){
      const track=rig.tracks[p.name],base=track[frame]*(1-fraction)+track[frame+1]*fraction;
      const value=overrides[p.name]??(p.base+(base-p.base)*motion);
      const v=Math.max(0,Math.min(1,(value-p.min)/(p.max-p.min)));
      let j=1;
      while(j<p.axis.length-1&&p.axis[j]<v)j++;
      const u=(v-p.axis[j-1])/(p.axis[j]-p.axis[j-1]);
      for(const b of p.bindings){
        const n=byId.get(b.id)!,a=b.frames[j-1],c=b.frames[j];
        if(b.key==="deform"){
          for(let k=0;k<n.v.length;k++)n.v[k]+=a[k]+u*(c[k]-a[k]);
        }else{
          const q=a[0]+u*(c[0]-a[0]);
          if(b.key==="opacity")n.alpha*=q;
          if(b.key==="transform.t.x")n.x+=q;
          if(b.key==="transform.t.y")n.y+=q;
          if(b.key==="transform.r.x")n.rx+=q;
          if(b.key==="transform.r.y")n.ry+=q;
          if(b.key==="transform.r.z")n.rz+=q;
        }
      }
    }
    for(const n of nodes){
      const [a,b,c,d,x,y]=byId.get(n.p.parent??-1)?.m??[1,0,0,1,0,0];
      const co=Math.cos(n.rz),si=Math.sin(n.rz),sx=Math.cos(n.ry),sy=Math.cos(n.rx);
      const m=n.m;
      m[0]=(a*co+c*si)*sx;m[1]=(b*co+d*si)*sx;
      m[2]=(c*co-a*si)*sy;m[3]=(d*co-b*si)*sy;
      m[4]=x+a*n.x+c*n.y;m[5]=y+b*n.x+d*n.y;
      if(!n.vao)continue;
      for(let i=0;i<n.v.length;i+=2){
        const px=n.v[i],py=n.v[i+1];
        n.v[i]=m[0]*px+m[2]*py+m[4];n.v[i+1]=m[1]*px+m[3]*py+m[5];
      }
      gpu.bindBuffer(gpu.ARRAY_BUFFER,n.position);gpu.bufferSubData(gpu.ARRAY_BUFFER,0,n.v);
    }
    const w=canvas.width,h=canvas.height,factor=2*Math.min(w/580,h/850);
    gpu.viewport(0,0,w,h);gpu.uniform2f(scale,factor/w,-factor/h);
    gpu.clear(gpu.COLOR_BUFFER_BIT);
    let stencil=0;
    for(const n of sorted){
      if(n.alpha<.001)continue;
      if(n.p.mask){
        gpu.enable(gpu.STENCIL_TEST);
        if(stencil!==n.p.mask){
          stencil=n.p.mask;gpu.clear(gpu.STENCIL_BUFFER_BIT);
          gpu.colorMask(false,false,false,false);
          gpu.stencilFunc(gpu.ALWAYS,1,255);gpu.stencilOp(gpu.KEEP,gpu.KEEP,gpu.REPLACE);
          draw(byId.get(stencil)!,true);gpu.colorMask(true,true,true,true);
          gpu.stencilFunc(gpu.EQUAL,1,255);gpu.stencilOp(gpu.KEEP,gpu.KEEP,gpu.KEEP);
        }
      }else gpu.disable(gpu.STENCIL_TEST);
      draw(n);
    }
  };
}
