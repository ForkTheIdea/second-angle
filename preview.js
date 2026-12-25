'use strict';
// Live rendering uses a single video frame for both halves of the preview.
// All coordinates are in output pixels with the origin at top left.
function createRenderer(canvas) {
  const buffer=document.createElement('canvas');
  const gl=buffer.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:!gl});
  let gpu;
  if(gl) {
    try {gpu=makeShader(gl)} catch(e) {console.warn('Using CPU preview.',e.message)}
  }
  return (source,s,t,split)=>{
    const w=canvas.width,h=canvas.height;
    const iw=source.videoWidth||source.naturalWidth,ih=source.videoHeight||source.naturalHeight;
    const ratio=Math.min(iw/w,ih/h),cw=w*ratio/s.zoom,ch=h*ratio/s.zoom;
    const x=(iw-cw)*s.x/100,y=(ih-ch)*s.y/100;
    const margin=Camera.margin(w,h,s.shake),angle=Camera.motion(t,s.shake);
    if(split<1) {
      if(gpu) {
        if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h}
        gpu(source,s,t,angle,margin,x/iw,y/ih,cw/iw,ch/ih);
        ctx.drawImage(buffer,0,0);
      } else {
        ctx.save();ctx.translate(w/2,h/2);ctx.rotate(angle);ctx.scale(margin,margin);
        ctx.drawImage(source,x,y,cw,ch,-w/2,-h/2,w,h);ctx.restore();
        gradeCPU(ctx,w,h,s,t);
      }
    }
    if(split>0) {
      ctx.save();ctx.beginPath();ctx.rect(0,0,split*w,h);ctx.clip();
      ctx.drawImage(source,(iw-w*ratio)/2,(ih-h*ratio)/2,w*ratio,h*ratio,0,0,w,h);
      ctx.restore();
    }
  };
}
function makeShader(g) {
  const program=g.createProgram();
  function compile(kind,src) {
    const shader=g.createShader(kind);
    g.shaderSource(shader,src);g.compileShader(shader);
    if(!g.getShaderParameter(shader,g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(shader));
    g.attachShader(program,shader);
  }
  compile(g.VERTEX_SHADER,`attribute vec2 pos;
    void main(){gl_Position=vec4(pos,0.,1.);}`);
  compile(g.FRAGMENT_SHADER,`precision highp float;
    uniform sampler2D frame;
    uniform vec4 rect, tone, finish;
    uniform vec2 size;
    uniform float angle, extra;
    void main(){
      vec2 p=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-size*.5;
      float c=cos(angle),s=sin(angle);
      vec2 uv=rect.xy+rect.zw*(.5+(mat2(c,-s,s,c)*p)/(size*extra));
      vec2 px=rect.zw/size;
      vec3 color=texture2D(frame,uv).rgb;
      if(finish.z>0.){
        vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
        vec3 blur=.25*(texture2D(frame,uv+x).rgb+texture2D(frame,uv-x).rgb+
                        texture2D(frame,uv+y).rgb+texture2D(frame,uv-y).rgb);
        color+=finish.z*(color-blur);
      }
      float l=dot(color,vec3(.2126,.7152,.0722));
      color=mix(vec3(l),color,tone.z);
      color=(color-.5)*tone.y+.5+tone.x+vec3(tone.w,0.,-tone.w);
      vec2 d=p*2./size;
      color*=1.-finish.y*dot(d,d)*.43;
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+finish.w*.013));
      gl_FragColor=vec4(color+finish.x*(noise-.5),1.);
    }`);
  g.linkProgram(program);
  if(!g.getProgramParameter(program,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(program));
  g.useProgram(program);
  const pos=g.getAttribLocation(program,'pos');
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  g.enableVertexAttribArray(pos);g.vertexAttribPointer(pos,2,g.FLOAT,false,0,0);
  const u=Object.fromEntries(['rect','tone','finish','size','angle','extra'].map(k=>[k,g.getUniformLocation(program,k)]));
  const tex=g.TEXTURE_2D;
  g.bindTexture(tex,g.createTexture());
  for(const key of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T]) g.texParameteri(tex,key,g.CLAMP_TO_EDGE);
  for(const key of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER]) g.texParameteri(tex,key,g.LINEAR);
  return (source,s,t,angle,margin,x,y,w,h)=>{
    if(g.isContextLost()) throw Error('Graphics interrupted. Reload the editor.');
    g.viewport(0,0,g.canvas.width,g.canvas.height);
    g.texImage2D(tex,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,source);
    g.uniform2f(u.size,g.canvas.width,g.canvas.height);
    g.uniform4f(u.rect,x,y,w,h);
    g.uniform4f(u.tone,s.brightness/100,s.contrast/100,s.saturation/100,s.warmth*.00145);
    g.uniform4f(u.finish,s.noise*.0025,s.vignette/100,s.sharpness*.015,Math.floor(t*s.fps));
    g.uniform1f(u.angle,angle);g.uniform1f(u.extra,margin);
    g.drawArrays(g.TRIANGLES,0,3);
  };
}
function gradeCPU(ctx,w,h,s,t) {
  const image=ctx.getImageData(0,0,w,h),v=image.data,src=s.sharpness?v.slice():v;
  const stride=4*w;
  let seed=(Math.floor(t*s.fps)+53)|0;
  for(let y=0,i=0;y<h;y++) {
    const dy=(2*y/h-1)**2;
    for(let x=0;x<w;x++,i+=4) {
      const l=.2126*src[i]+.7152*src[i+1]+.0722*src[i+2];
      const edge=1-s.vignette*.0043*(dy+(2*x/w-1)**2);
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const grain=(seed/4294967296-.5)*s.noise*.6375;
      for(let k=0;k<3;k++) {
        const j=i+k;
        let c=l+(src[j]-l)*s.saturation*.01;
        if(s.sharpness&&x>0&&x<w-1&&y>0&&y<h-1)
          c+=s.sharpness*.015*(src[j]-.25*(src[j-4]+src[j+4]+src[j-stride]+src[j+stride]));
        v[j]=((c-127.5)*s.contrast*.01+127.5+s.brightness*2.55+(1-k)*s.warmth*.37)*edge+grain;
      }
    }
  }
  ctx.putImageData(image,0,0);
}
