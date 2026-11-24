// ---------------------------------------------------------------------------------------------------------------
// KIT: fixtures and equipment modelled as ordinary three.js groups (lathe / extrude / cylinder parts, medium detail), then
// merged into one mesh per material per 48-ft chunk and storey so hundreds of them cost a few draw calls (and VIS can hide a
// storey's).  The baked light treats the merged meshes like any other surface.
//   KIT.take(group)   merge every mesh in the group (world transforms applied); the group is dropped
//   KIT.flush()       build the merged meshes (with W.flush, before the light bake)
//   KIT.compact(g)    merge a group's own mesh children per material in place (an animated part: a door leaf -> a few draw calls)
// shape helpers:  rrect(w,h,r) rounded rectangle (centred);  xt(shape,depth,bev) extrusion centred on z;
//                 lathe(pts,seg) revolve [r,y] points about y;  part(group,geo,mat,x,y,z,rx,ry,rz) place a mesh in a group
// ---------------------------------------------------------------------------------------------------------------
// weld: triangles as built (3 vertices each) -> shared vertices + an index; a vertex is shared where position, normal and uv all
// match (a smooth cylinder's sides; a box's faces keep their own) -- the merged meshes carry several times fewer vertices
function weld(P,N,U){const n=P.length/3,cap=1<<Math.ceil(Math.log2(n*2+2)),tab=new Int32Array(cap).fill(-1),oP=new Float32Array(P.length),oN=new Float32Array(N.length),oU=new Float32Array(U.length),I=new Uint32Array(n);let m=0;
 const q=v=>Math.round(v*4096)|0;
 for(let i=0;i<n;i++){const a=q(P[3*i]),b=q(P[3*i+1]),c=q(P[3*i+2]),d=q(N[3*i]*64),e=q(N[3*i+1]*64),f=q(N[3*i+2]*64),g=q(U[2*i]),h=q(U[2*i+1]);
  let k=(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791)^Math.imul(d,-1640531535)^Math.imul(e,40503)^Math.imul(f,-2048144777)^Math.imul(g,-1028477379)^Math.imul(h,668265263))&(cap-1);
  for(;;){const j=tab[k];if(j<0){tab[k]=m;oP[3*m]=P[3*i];oP[3*m+1]=P[3*i+1];oP[3*m+2]=P[3*i+2];oN[3*m]=N[3*i];oN[3*m+1]=N[3*i+1];oN[3*m+2]=N[3*i+2];oU[2*m]=U[2*i];oU[2*m+1]=U[2*i+1];I[i]=m++;break}
   if(q(oP[3*j])==a&&q(oP[3*j+1])==b&&q(oP[3*j+2])==c&&q(oN[3*j]*64)==d&&q(oN[3*j+1]*64)==e&&q(oN[3*j+2]*64)==f&&q(oU[2*j])==g&&q(oU[2*j+1])==h){I[i]=j;break}k=(k+1)&(cap-1)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(oP.slice(0,3*m),3));G.setAttribute('normal',new T.BufferAttribute(oN.slice(0,3*m),3));G.setAttribute('uv',new T.BufferAttribute(oU.slice(0,2*m),2));
 G.setIndex(new T.BufferAttribute(m>65535?I:new Uint16Array(I),1));G.computeBoundingSphere();return G}
const KIT=(()=>{const bins=new Map(),CH=48,CX=110,CS=96,ids=new Map(),mid=m=>{if(!ids.has(m))ids.set(m,ids.size);return ids.get(m)};
 function take(g){g.updateMatrixWorld(true);const ms=[];g.traverse(o=>{if(o.isMesh||o.type=='Mesh')ms.push(o)});
  for(const o of ms){const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld),p=geo.attributes.position.array;
   let cx=0,cy=0,cz=0,y0=1e9,y1=-1e9;const n=p.length/3;for(let i=0;i<p.length;i+=3){cx+=p[i];cy+=p[i+1];cz+=p[i+2];if(p[i+1]<y0)y0=p[i+1];if(p[i+1]>y1)y1=p[i+1]}
   const st=storeyOf(cx/n,y0,y1,cz/n),k=mid(o.material)+'|'+(st?Math.floor(cx/n/CS)+','+Math.floor(cz/n/CS)+'|'+st:Math.floor(cx/n/CX)+','+Math.floor(cz/n/CX)+'|'+Math.floor(cy/n/CH)+'a')+(ONLY1?'|o1':'');let b=bins.get(k);if(!b){b={m:o.material,P:[],N:[],U:[],st,o1:ONLY1};bins.set(k,b)}
   const N=geo.attributes.normal.array,U=geo.attributes.uv;for(let i=0;i<p.length;i++){b.P.push(p[i]);b.N.push(N[i])}
   for(let i=0;i<n;i++)b.U.push(U?U.getX(i):0,U?U.getY(i):0);geo.dispose()}
  if(g.parent)g.parent.remove(g)}
 function flush(){for(const [k,b] of [...bins]){bins.delete(k);if(!b.P.length)continue;const g=weld(b.P,b.N,b.U);const m=new T.Mesh(g,b.m);m.userData.st=b.st;if(b.o1)m.userData.only1=true;scn.add(m)}}
 function compact(g){const by=new Map();
  for(const o of [...g.children]){if(!(o.isMesh||o.type=='Mesh'))continue;o.updateMatrix();const geo=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);
   if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(geo);g.remove(o)}
  for(const [m,L] of by){const P=[],N=[],U=[];
   for(const geo of L){const p=geo.attributes.position.array,nn=geo.attributes.normal.array,u=geo.attributes.uv;for(let i=0;i<p.length;i++){P.push(p[i]);N.push(nn[i])}
    for(let i=0;i<p.length/3;i++)U.push(u?u.getX(i):0,u?u.getY(i):0);geo.dispose()}
   g.add(new T.Mesh(weld(P,N,U),m))}}
 return{take,flush,compact}})();
const rrect=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);
 s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);return s};
const xt=(shape,depth,bev)=>{const g=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,depth-2*(bev||0)),bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelSegments:2,curveSegments:6});g.translate(0,0,-depth/2+(bev||0));return g};
const lathe=(pts,seg)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),seg||24);
// n small boxes in ONE mesh, each shown, hidden or turned on its own (LED lenses, key bits): set(i, x, y, z, on, rz) -- its centre in the basis' frame (B: the
// world directions of the boxes' x / y / z; default the world's), collapsed to nothing when off, turned rz about its own z
function dynBoxes(n,w,h,d,m,B){const tb=new T.BoxGeometry(w,h,d).toNonIndexed(),tp=tb.attributes.position.array,tn=tb.attributes.normal.array,k=tp.length,P_=new Float32Array(k*n),N_=new Float32Array(k*n),X=B?B[0]:[1,0,0],Y=B?B[1]:[0,1,0],Z=B?B[2]:[0,0,1];
 for(let i=0;i<n;i++)for(let j=0;j<k;j+=3)for(let q=0;q<3;q++)N_[i*k+j+q]=tn[j]*X[q]+tn[j+1]*Y[q]+tn[j+2]*Z[q];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P_,3));g.setAttribute('normal',new T.BufferAttribute(N_,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(k/3*2*n),2));const me=new T.Mesh(g,m);me.frustumCulled=false;
 return{me,set(i,x,y,z,on,rz){const o=i*k;if(!on)P_.fill(0,o,o+k);else{const c=Math.cos(rz||0),s=Math.sin(rz||0);for(let j=0;j<k;j+=3){const a=x+tp[j]*c-tp[j+1]*s,b=y+tp[j]*s+tp[j+1]*c,e=z+tp[j+2];for(let q=0;q<3;q++)P_[o+j+q]=a*X[q]+b*Y[q]+e*Z[q]}}g.attributes.position.needsUpdate=true}}}
function part(g,geo,m,x,y,z,rx,ry,rz){const k=new T.Mesh(geo,m);k.position.set(x||0,y||0,z||0);k.rotation.set(rx||0,ry||0,rz||0);g.add(k);return k}
// a group placed at (x,y,z) turned so its local +z faces [nx,nz]
function grp(x,y,z,n){const g=new T.Group();g.position.set(x,y,z);if(n)g.rotation.y=Math.atan2(n[0],n[1]);scn.add(g);return g}
