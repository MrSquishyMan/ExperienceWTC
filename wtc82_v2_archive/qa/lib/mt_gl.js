// mini-THREE WebGL renderer (QA only). Forward renderer, per-pixel Lambert/Phong, the project's own fog chunks.
(function(G){'use strict';const T=G.THREE,FOGV=()=>T.ShaderChunk.fog_pars_vertex||'',FOGVV=()=>T.ShaderChunk.fog_vertex||'',FOGPF=()=>T.ShaderChunk.fog_pars_fragment||'',FOGF=()=>T.ShaderChunk.fog_fragment||'';
const VS=d=>`${d}
precision highp float;
attribute vec3 position;attribute vec3 normal;attribute vec2 uv;attribute vec3 color;
#ifdef INSTANCED
attribute vec4 iM0;attribute vec4 iM1;attribute vec4 iM2;attribute vec4 iM3;attribute vec3 iCol;
#endif
uniform mat4 modelMatrix;uniform mat4 viewMatrix;uniform mat4 projectionMatrix;uniform mat3 normalMatrix;uniform vec3 cameraPosition;
uniform float uSize;uniform float uScale;uniform vec2 uSpr;
varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vCol;
${FOGV()}
void main(){
 vec4 mvPosition;vec4 wp;
 #ifdef SPRITE
  wp=modelMatrix*vec4(0.0,0.0,0.0,1.0);mvPosition=viewMatrix*wp;mvPosition.xy+=position.xy*uSpr;vN=vec3(0.0,1.0,0.0);
 #else
  mat4 m=modelMatrix;
  #ifdef INSTANCED
   m=modelMatrix*mat4(iM0,iM1,iM2,iM3);
  #endif
  wp=m*vec4(position,1.0);mvPosition=viewMatrix*wp;
  #ifdef INSTANCED
   vN=normalize(mat3(m[0].xyz,m[1].xyz,m[2].xyz)*normal);
  #else
   vN=normalize(normalMatrix*normal);
  #endif
 #endif
 vUv=uv;vW=wp.xyz;vCol=vec3(1.0);
 #ifdef VCOL
  vCol=color;
 #endif
 #ifdef INSTANCED
  vCol*=iCol;
 #endif
 #ifdef POINTS
  gl_PointSize=uSize;
  #ifdef SIZEATT
   gl_PointSize*=uScale/-mvPosition.z;
  #endif
 #endif
 ${FOGVV()}
 gl_Position=projectionMatrix*mvPosition;
}`;
const FS=d=>`${d}
precision highp float;
uniform vec3 cameraPosition;uniform vec3 diffuse;uniform float opacity;uniform sampler2D map;uniform vec4 uMapT;uniform vec3 emissive;uniform vec3 uSpec;uniform float uShine;
uniform vec3 uAmb;uniform vec3 uHemiS;uniform vec3 uHemiG;uniform vec3 uHemiD;uniform vec3 uDirD[2];uniform vec3 uDirC[2];uniform vec3 uPtP[4];uniform vec3 uPtC[4];uniform vec2 uPtR[4];uniform float uAlphaTest;
varying vec2 vUv;varying vec3 vN;varying vec3 vW;varying vec3 vCol;
${FOGPF()}
void main(){
 vec4 base=vec4(diffuse,opacity);
 #ifdef USE_MAP
  #ifdef POINTS
   vec2 muv=vec2(gl_PointCoord.x,1.0-gl_PointCoord.y);
  #else
   vec2 muv=vUv*uMapT.xy+uMapT.zw;
  #endif
  base*=texture2D(map,muv);
 #endif
 base.rgb*=vCol;
 #ifdef ALPHATEST
  if(base.a<uAlphaTest)discard;
 #endif
 vec3 col=base.rgb;
 #ifdef LIT
  vec3 N=normalize(vN);
  #ifdef DOUBLE
   if(!gl_FrontFacing)N=-N;
  #endif
  #ifdef BACK
   N=-N;
  #endif
  vec3 irr=uAmb+mix(uHemiG,uHemiS,0.5*dot(N,uHemiD)+0.5);
  vec3 V=normalize(cameraPosition-vW);vec3 spec=vec3(0.0);
  for(int i=0;i<2;i++){float d=max(dot(N,uDirD[i]),0.0);irr+=uDirC[i]*d;
   #ifdef PHONG
    spec+=uDirC[i]*pow(max(dot(N,normalize(uDirD[i]+V)),0.0),uShine)*step(0.001,d);
   #endif
  }
  for(int i=0;i<4;i++){vec3 L=uPtP[i]-vW;float dist=length(L);L/=max(dist,0.0001);float att=1.0;if(uPtR[i].x>0.0)att=pow(clamp(1.0-dist/uPtR[i].x,0.0,1.0),uPtR[i].y);float d=max(dot(N,L),0.0);irr+=uPtC[i]*att*d;
   #ifdef PHONG
    spec+=uPtC[i]*att*pow(max(dot(N,normalize(L+V)),0.0),uShine)*step(0.001,d);
   #endif
  }
  col=base.rgb*irr+emissive;
  #ifdef PHONG
   col+=spec*uSpec;
  #endif
 #endif
 gl_FragColor=vec4(col,base.a);
 ${FOGF()}
}`;
class WebGLRenderer{constructor(p){this.domElement=p.canvas;const gl=this.gl=this.domElement.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw new Error('no webgl2');
 this.info={render:{calls:0,triangles:0},memory:{geometries:0,textures:0}};this.progs={};this.W=1;this.H=1;this.dpr=1;this.stats={};this.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 this.white=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]))}
 setPixelRatio(r){this.dpr=1}setSize(w,h){this.W=w;this.H=h;this.domElement.width=w;this.domElement.height=h}
 prog(defs){let P=this.progs[defs];if(P)return P;const gl=this.gl,mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(o)+'\n'+s.split('\n').map((l,i)=>(i+1)+': '+l).join('\n').slice(0,6000));return o};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS(defs)));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS(defs)));['position','normal','uv','color','iM0','iM1','iM2','iM3','iCol'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));P=this.progs[defs]={p,loc:{}};return P}
 U(P,n){let l=P.loc[n];if(l===undefined)l=P.loc[n]=this.gl.getUniformLocation(P.p,n);return l}
 upBuf(a,target){const gl=this.gl;if(!(a.array instanceof Float32Array||a.array instanceof Uint16Array||a.array instanceof Uint32Array||a.array instanceof Uint8Array)){a.array=target===gl.ELEMENT_ARRAY_BUFFER?new Uint32Array(a.array):new Float32Array(a.array)}let b=a._buf;if(!b){b=a._buf=gl.createBuffer();a._ver=-1}gl.bindBuffer(target,b);if(a._ver!==a.version){gl.bufferData(target,a.array,gl.DYNAMIC_DRAW);a._ver=a.version}return b}
 geo(g){const gl=this.gl;let r=g._gl;if(!r){r=g._gl={vao:gl.createVertexArray()};this.info.memory.geometries++}gl.bindVertexArray(r.vao);
  [['position',0],['normal',1],['uv',2],['color',3]].forEach(([n,l])=>{const a=g.attributes[n];if(a){this.upBuf(a,gl.ARRAY_BUFFER);gl.vertexAttribPointer(l,a.itemSize,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(l)}else{gl.disableVertexAttribArray(l);if(l===1)gl.vertexAttrib3f(1,0,1,0);if(l===2)gl.vertexAttrib2f(2,0,0);if(l===3)gl.vertexAttrib3f(3,1,1,1)}});
  if(g.index)this.upBuf(g.index,gl.ELEMENT_ARRAY_BUFFER);return r}
 tex(t){const gl=this.gl;let r=t._gl;if(!r){r=t._gl={tex:gl.createTexture(),ver:-1};this.info.memory.textures++}gl.bindTexture(gl.TEXTURE_2D,r.tex);
  if(t.isDataTexture){if(r.ver!==t.version){const im=t.image,f=t.type===1015;gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,f?gl.RGBA32F:gl.RGBA,im.width,im.height,0,gl.RGBA,f?gl.FLOAT:gl.UNSIGNED_BYTE,im.data);r.ver=t.version}
   for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_2D,k,v);return}
  if(r.ver!==t.version){const im=t.image;if(!im||!im.width){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));r.ok=0}else{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,t.flipY);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);r.ok=1}r.ver=t.version}
  const W=w=>w===1000?gl.REPEAT:w===1002?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,W(t.wrapS));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,W(t.wrapT));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,r.ok?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(this.aniso&&r.ok)gl.texParameterf(gl.TEXTURE_2D,this.aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,Math.max(1,t.anisotropy||1)))}

 // ShaderMaterial: the material's own GLSL with three's built-in prefix (matrices, attributes, USE_COLOR, defines)
 sprog(m){const df=Object.entries(m.defines||{}).map(([k,v])=>'#define '+k+' '+v).join('\n')+(m.vertexColors?'\n#define USE_COLOR':''),key='SM|'+df+'|'+m.vertexShader+'|'+m.fragmentShader;let P=this.progs[key];if(P)return P;const gl=this.gl;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(o)+'\n'+s.split('\n').map((l,i)=>(i+1)+': '+l).join('\n').slice(0,8000));return o};
  const vs='precision highp float;\n'+df+'\nuniform mat4 modelMatrix;uniform mat4 viewMatrix;uniform mat4 projectionMatrix;uniform mat3 normalMatrix;uniform vec3 cameraPosition;attribute vec3 position;attribute vec3 normal;attribute vec2 uv;\n#ifdef USE_COLOR\nattribute vec3 color;\n#endif\n'+m.vertexShader;
  const fs='precision highp float;\n'+df+'\nuniform mat4 viewMatrix;uniform vec3 cameraPosition;\n'+m.fragmentShader;
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));['position','normal','uv','color'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));return this.progs[key]={p,loc:{}}}
 sunis(P,m){const gl=this.gl;let unit=1;for(const [n,o] of Object.entries(m.uniforms)){const v=o.value,l=this.U(P,n);if(l===null||v===null&&false)continue;
  if(typeof v==='number')gl.uniform1f(l,v);else if(Array.isArray(v)){if(v.length&&v[0]&&v[0].w!==undefined)gl.uniform4fv(l,new Float32Array(v.flatMap(q=>[q.x,q.y,q.z,q.w])));else gl.uniform1fv(l,new Float32Array(v))}   /* (round 074: arrays of vec4 -- the light layers' boxes) */else if(v&&v.isColor)gl.uniform3f(l,v.r,v.g,v.b);
  else if(v&&v.w!==undefined)gl.uniform4f(l,v.x,v.y,v.z,v.w);else if(v&&v.z!==undefined)gl.uniform3f(l,v.x,v.y,v.z);else if(v&&v.y!==undefined&&!v.isTexture)gl.uniform2f(l,v.x,v.y);
  else{gl.activeTexture(gl.TEXTURE0+unit);if(v&&v.isTexture)this.tex(v);else gl.bindTexture(gl.TEXTURE_2D,this.white);gl.uniform1i(l,unit);unit++}}gl.activeTexture(gl.TEXTURE0)}
 render(scene,camera){if(G.__noRender)return;const gl=this.gl,t0=performance.now();scene.updateMatrixWorld();if(!camera.parent)camera.updateMatrixWorld();const view=camera.matrixWorldInverse.getInverse(camera.matrixWorld),proj=camera.projectionMatrix,cp=camera.matrixWorld.elements;
  const pv=new T.Matrix4().multiplyMatrices(proj,view).elements,pl=[];for(const[s,i]of[[1,0],[-1,0],[1,1],[-1,1],[1,2],[-1,2]]){const a=[pv[3]+s*pv[i],pv[7]+s*pv[4+i],pv[11]+s*pv[8+i],pv[15]+s*pv[12+i]],l=Math.hypot(a[0],a[1],a[2])||1;pl.push(a.map(v=>v/l))}
  const L={amb:[0,0,0],hs:[0,0,0],hg:[0,0,0],hd:[0,1,0],dd:[],dc:[],pp:[],pc:[],pr:[]};let nd=0;
  const objs=[];const walk=(o,vis)=>{vis=vis&&o.visible;if(!vis)return;if(o.isLight){const c=o.color,k=o.intensity;if(o.type==='AmbientLight'){L.amb[0]+=c.r*k;L.amb[1]+=c.g*k;L.amb[2]+=c.b*k}
    else if(o.type==='HemisphereLight'){L.hs=[c.r*k,c.g*k,c.b*k];L.hg=[o.groundColor.r*k,o.groundColor.g*k,o.groundColor.b*k];const p=o.position,l=Math.hypot(p.x,p.y,p.z)||1;L.hd=[p.x/l,p.y/l,p.z/l]}
    else if(o.type==='DirectionalLight'&&k>0&&nd<2){const p=o.position,q=o.target.position,d=[p.x-q.x,p.y-q.y,p.z-q.z],l=Math.hypot(...d)||1;L.dd.push(d[0]/l,d[1]/l,d[2]/l);L.dc.push(c.r*k,c.g*k,c.b*k);nd++}
    else if(o.type==='PointLight'&&k>0&&L.pr.length<8){const e=o.matrixWorld.elements;L.pp.push(e[12],e[13],e[14]);L.pc.push(c.r*k,c.g*k,c.b*k);L.pr.push(o.distance,o.decay)}}
   else if(o.material&&(o.type==='Mesh'||o.type==='InstancedMesh'||o.type==='Points'||o.type==='Sprite')&&o.material.visible!==false)objs.push(o);for(const c of o.children)walk(c,vis)};walk(scene,true);
  while(L.dd.length<6)L.dd.push(0,1,0),L.dc.push(0,0,0);while(L.pp.length<12)L.pp.push(0,0,0),L.pc.push(0,0,0),L.pr.push(0,1);
  const op=[],tr=[];for(const o of objs){const m=(Array.isArray(o.material)?(o.material[4]||o.material[0]):o.material),e=o.matrixWorld.elements;
   if(o.type==='Mesh'&&o.frustumCulled!==false){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere,c=b.c,x=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12],y=e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13],z=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14],s=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10])),r=b.r*s;let out=0;for(const q of pl)if(q[0]*x+q[1]*y+q[2]*z+q[3]<-r){out=1;break}if(out)continue}
   o._z=-(view.elements[2]*e[12]+view.elements[6]*e[13]+view.elements[10]*e[14]+view.elements[14]);(m.transparent||m.blending===2?tr:op).push(o)}
  op.sort((a,b)=>a.renderOrder-b.renderOrder||a._z-b._z);tr.sort((a,b)=>a.renderOrder-b.renderOrder||b._z-a._z);
  gl.viewport(0,0,this.W,this.H);gl.disable(gl.SCISSOR_TEST);gl.depthMask(true);const bg=scene.background&&scene.background.isColor?scene.background:{r:0,g:0,b:0};gl.clearColor(bg.r,bg.g,bg.b,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  const fog=scene.fog;let calls=0,tris=0,lastP=null;
  const nm=new T.Matrix3();
  for(const o of op.concat(tr)){const m=(Array.isArray(o.material)?(o.material[4]||o.material[0]):o.material),ty=o.type,inst=ty==='InstancedMesh';let d='';
   const mt=m.type;if(mt==='MeshLambertMaterial'||mt==='MeshPhongMaterial'){d+='#define LIT\n';if(mt==='MeshPhongMaterial')d+='#define PHONG\n'}if(ty==='Points'){d+='#define POINTS\n';if(m.sizeAttenuation)d+='#define SIZEATT\n'}if(ty==='Sprite')d+='#define SPRITE\n';
   if(m.map)d+='#define USE_MAP\n';if(m.vertexColors)d+='#define VCOL\n';if(fog&&m.fog)d+='#define USE_FOG\n';if(m.alphaTest>0)d+='#define ALPHATEST\n';if(m.side===2)d+='#define DOUBLE\n';if(m.side===1)d+='#define BACK\n';if(inst)d+='#define INSTANCED\n';
   const P=m.isShaderMaterial?this.sprog(m):this.prog(d),p=P.p;gl.useProgram(p);const u=(n)=>this.U(P,n);
   // state
   if(m.side===2||ty==='Sprite'||ty==='Points')gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(m.side===1?gl.FRONT:gl.BACK)}
   if(m.blending===2){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE)}else if(m.transparent){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);
   if(m.depthTest===false)gl.disable(gl.DEPTH_TEST);else gl.enable(gl.DEPTH_TEST);gl.depthMask(m.depthWrite!==false);
   if(m.polygonOffset){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(m.polygonOffsetFactor,m.polygonOffsetUnits)}else gl.disable(gl.POLYGON_OFFSET_FILL);
   // uniforms
   gl.uniformMatrix4fv(u('viewMatrix'),false,view.elements);gl.uniformMatrix4fv(u('projectionMatrix'),false,proj.elements);gl.uniformMatrix4fv(u('modelMatrix'),false,o.matrixWorld.elements);gl.uniform3f(u('cameraPosition'),cp[12],cp[13],cp[14]);
   nm.getNormalMatrix(o.matrixWorld);gl.uniformMatrix3fv(u('normalMatrix'),false,nm.elements);
   const c=m.color;gl.uniform3f(u('diffuse'),c.r,c.g,c.b);gl.uniform1f(u('opacity'),m.opacity);gl.uniform1f(u('uAlphaTest'),m.alphaTest||0);
   if(m.emissive){const k=m.emissiveIntensity===undefined?1:m.emissiveIntensity;gl.uniform3f(u('emissive'),m.emissive.r*k,m.emissive.g*k,m.emissive.b*k)}else gl.uniform3f(u('emissive'),0,0,0);
   if(m.specular){gl.uniform3f(u('uSpec'),m.specular.r,m.specular.g,m.specular.b);gl.uniform1f(u('uShine'),Math.max(1,m.shininess||30))}
   if(m.isShaderMaterial)this.sunis(P,m);
   if(m.map){gl.activeTexture(gl.TEXTURE0);this.tex(m.map);gl.uniform1i(u('map'),0);gl.uniform4f(u('uMapT'),m.map.repeat.x,m.map.repeat.y,m.map.offset.x,m.map.offset.y)}
   if(d.includes('LIT')){gl.uniform3fv(u('uAmb'),L.amb);gl.uniform3fv(u('uHemiS'),L.hs);gl.uniform3fv(u('uHemiG'),L.hg);gl.uniform3fv(u('uHemiD'),L.hd);gl.uniform3fv(u('uDirD'),L.dd);gl.uniform3fv(u('uDirC'),L.dc);gl.uniform3fv(u('uPtP'),L.pp);gl.uniform3fv(u('uPtC'),L.pc);gl.uniform2fv(u('uPtR'),L.pr)}
   if(d.includes('USE_FOG')){gl.uniform3f(u('fogColor'),fog.color.r,fog.color.g,fog.color.b);gl.uniform1f(u('fogNear'),fog.near);gl.uniform1f(u('fogFar'),fog.far)}
   if(ty==='Sprite'){if(!this.quad){const q=this.quad=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0]),3));q.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));q.setIndex([0,1,2,0,2,3])}
    const e=o.matrixWorld.elements;gl.uniform2f(u('uSpr'),Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]));this.geo(this.quad);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,0);calls++;tris+=2;continue}
   const g=o.geometry;this.geo(g);
   if(ty==='Points'){gl.uniform1f(u('uSize'),m.size);gl.uniform1f(u('uScale'),this.H/2);const pa=g.attributes.position,n=Math.min(pa.count-g.drawRange.start,g.drawRange.count);gl.drawArrays(gl.POINTS,g.drawRange.start,n);calls++;continue}
   if(inst){const im=o.instanceMatrix;this.upBuf(im,gl.ARRAY_BUFFER);for(let k=0;k<4;k++){gl.enableVertexAttribArray(4+k);gl.vertexAttribPointer(4+k,4,gl.FLOAT,false,64,16*k);gl.vertexAttribDivisor(4+k,1)}
    if(o.instanceColor){this.upBuf(o.instanceColor,gl.ARRAY_BUFFER);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,3,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(8,1)}else{gl.disableVertexAttribArray(8);gl.vertexAttrib3f(8,1,1,1)}}
   const ix=g.index,n=inst?o.count:0;
   if(ix){const ty2=ix.array instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,bs=ty2===gl.UNSIGNED_SHORT?2:4,cnt=Math.min(ix.count-g.drawRange.start,g.drawRange.count);if(inst){if(n>0)gl.drawElementsInstanced(gl.TRIANGLES,cnt,ty2,g.drawRange.start*bs,n)}else gl.drawElements(gl.TRIANGLES,cnt,ty2,g.drawRange.start*bs);tris+=cnt/3*(inst?n:1)}
   else{const pa=g.attributes.position,cnt=Math.min(pa.count-g.drawRange.start,g.drawRange.count);if(inst){if(n>0)gl.drawArraysInstanced(gl.TRIANGLES,g.drawRange.start,cnt,n)}else gl.drawArrays(gl.TRIANGLES,g.drawRange.start,cnt);tris+=cnt/3*(inst?n:1)}
   if(inst){for(let k=0;k<4;k++){gl.vertexAttribDivisor(4+k,0);gl.disableVertexAttribArray(4+k)}gl.vertexAttribDivisor(8,0);gl.disableVertexAttribArray(8)}
   calls++}
  gl.bindVertexArray(null);this.info.render.calls=calls;this.info.render.triangles=tris;const er=gl.getError();this.stats={ms:Math.round(performance.now()-t0),calls,tris,err:er,op:op.length,tr:tr.length}}
}
// QA (round 068): the id / view-depth passes for the screen-space z-fighting audit.  idRender(scene, camera, w, h, peel) draws every visible
// opaque mesh with its index in ids (returned) and its view depth into a float target; peel = the previous pass's pixels: a pixel's
// previous winner is left out, so the second pass gives the nearest OTHER surface.  Returns {buf: Float32Array(w*h*4), ids}
WebGLRenderer.prototype.idRender=function(scene,camera,w,h,peel){const gl=this.gl;if(!this._idx){gl.getExtension('EXT_color_buffer_float');
  const mk=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('id shader: '+gl.getShaderInfoLog(o));return o};
  const VSI=d=>d+'precision highp float;attribute vec3 position;attribute vec4 iM0;attribute vec4 iM1;attribute vec4 iM2;attribute vec4 iM3;uniform mat4 modelMatrix;uniform mat4 viewMatrix;uniform mat4 projectionMatrix;varying float vz;\nvoid main(){mat4 m=modelMatrix;\n#ifdef INSTANCED\nm=modelMatrix*mat4(iM0,iM1,iM2,iM3);\n#endif\nvec4 mv=viewMatrix*m*vec4(position,1.0);vz=-mv.z;gl_Position=projectionMatrix*mv;}';
  const FSI='precision highp float;uniform float id;uniform float peel;uniform sampler2D prev;uniform vec2 res;varying float vz;void main(){if(peel>0.5){vec4 p=texture2D(prev,gl_FragCoord.xy/res);if(p.b>0.5&&abs(p.r-id)<0.5)discard;}gl_FragColor=vec4(id,vz,1.0,1.0);}';
  this._idx={};for(const [k,d] of [['n',''],['i','#define INSTANCED\n']]){const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VSI(d)));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FSI));['position','normal','uv','color','iM0','iM1','iM2','iM3'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);this._idx[k]={p,loc:{}}}}
 if(!this._fb||this._fbw!==w||this._fbh!==h){this._fbw=w;this._fbh=h;this._fb=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT,null);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);return {t,f}})}
 const tgt=this._fb[peel?1:0],src=this._fb[0];scene.updateMatrixWorld();camera.updateMatrixWorld();const view=camera.matrixWorldInverse.getInverse(camera.matrixWorld),proj=camera.projectionMatrix;
 const ids=[null],objs=[];const walk=(o,vis)=>{vis=vis&&o.visible;if(!vis)return;if(o.material&&(o.type==='Mesh'||o.type==='InstancedMesh')){const m=Array.isArray(o.material)?(o.material[4]||o.material[0]):o.material;
   if(m.visible!==false&&m.depthWrite!==false&&m.depthTest!==false&&m.colorWrite!==false&&!(m.transparent&&m.opacity<.5))objs.push(o)}for(const c of o.children)walk(c,vis)};walk(scene,true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,tgt.f);gl.viewport(0,0,w,h);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 if(peel){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,src.t)}
 for(const o of objs){const m=Array.isArray(o.material)?(o.material[4]||o.material[0]):o.material,inst=o.type==='InstancedMesh',P=this._idx[inst?'i':'n'];gl.useProgram(P.p);const u=n=>this.U(P,n);
  if(m.side===2)gl.disable(gl.CULL_FACE);else{gl.enable(gl.CULL_FACE);gl.cullFace(m.side===1?gl.FRONT:gl.BACK)}
  const i=ids.length;ids.push(o);gl.uniform1f(u('id'),i);gl.uniform1f(u('peel'),peel?1:0);gl.uniform1i(u('prev'),0);gl.uniform2f(u('res'),w,h);
  gl.uniformMatrix4fv(u('viewMatrix'),false,view.elements);gl.uniformMatrix4fv(u('projectionMatrix'),false,proj.elements);gl.uniformMatrix4fv(u('modelMatrix'),false,o.matrixWorld.elements);
  const g=o.geometry;this.geo(g);
  if(inst){const im=o.instanceMatrix;this.upBuf(im,gl.ARRAY_BUFFER);for(let k=0;k<4;k++){gl.enableVertexAttribArray(4+k);gl.vertexAttribPointer(4+k,4,gl.FLOAT,false,64,16*k);gl.vertexAttribDivisor(4+k,1)}}
  const ix=g.index,n=inst?o.count:0;
  if(ix){const ty2=ix.array instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,bs=ty2===gl.UNSIGNED_SHORT?2:4,cnt=Math.min(ix.count-g.drawRange.start,g.drawRange.count);if(inst){if(n>0)gl.drawElementsInstanced(gl.TRIANGLES,cnt,ty2,g.drawRange.start*bs,n)}else gl.drawElements(gl.TRIANGLES,cnt,ty2,g.drawRange.start*bs)}
  else{const pa=g.attributes.position;if(pa){const cnt=Math.min(pa.count-g.drawRange.start,g.drawRange.count);if(inst){if(n>0)gl.drawArraysInstanced(gl.TRIANGLES,g.drawRange.start,cnt,n)}else gl.drawArrays(gl.TRIANGLES,g.drawRange.start,cnt)}}
  if(inst){for(let k=0;k<4;k++){gl.vertexAttribDivisor(4+k,0);gl.disableVertexAttribArray(4+k)}}}
 gl.bindVertexArray(null);const buf=new Float32Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,buf);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.W,this.H);return {buf,ids}};
T.WebGLRenderer=WebGLRenderer;})(window);
