// ---------------------------------------------------------------------------------------------------------------
// WORLD.  Everything solid is a box (axis-aligned or turned about y) or a vertical prism.  Each call does two things:
//   1. adds the faces to a merged mesh per material + spatial chunk + storey (fast to draw, frustum-culled by chunk, hidden with
//      its storey by VIS), and
//   2. registers the same volume with the physics (unless phys:false).
// The player stands on the top of any registered solid within a step of his feet and is blocked by any solid that
// overlaps his body -- so floors, stair treads, walls, door headers and furniture all behave the way they look.
// ---------------------------------------------------------------------------------------------------------------
let ONLY1=0;   // (round 075) set while something only 1 WTC has is built -- its mast, what stands on its roof (29_zcrown.js): W and KIT keep it apart, 33_tower2.js leaves it
const W=(()=>{
 const CH=48,CX=110,CS=96,bins=new Map(),PH=[],grid=new Map(),G=8;
 // (round 074) what light cannot pass, for 11_light.js: every opaque box [cx,cz,hw,hd,cos,sin,y0,y1] and prism {pts,holes,y0,y1} built -- the physics' and the
 // purely visual ones alike (ceilings, slabs, soffits); glass, water, the cages' mesh and other see-through materials are left out
 const OCCB=[],OCCP=[],EMIT=[],SEE=/glass|water|spray|puddle|faGlass|faCover|crystal|cageMesh|birdScreen|skyGlass/i,opq=m=>!m.transparent&&!SEE.test(m.userData&&m.userData.key||'');
 const binOf=(m,x,y0,y1,z)=>{const st=storeyOf(x,y0,y1,z),k=m.userData.key+'|'+(st?Math.floor(x/CS)+','+Math.floor(z/CS)+'|'+st:Math.floor(x/CX)+','+Math.floor(z/CX)+'|'+Math.floor(y0/CH)+'a')+(ONLY1?'|o1':'');let b=bins.get(k);if(!b){b={m,P:[],N:[],U:[],I:[],st,o1:ONLY1};bins.set(k,b)}return b};   // (round 075: ONLY1 -- what is 1 WTC's alone, kept in meshes of its own: 2 WTC's copy leaves them)
 // one quad (4 points, CCW seen from the normal side), UVs in feet / material tile size.  Faces stay whole: the light is per pixel
 // (11_light.js), nothing is baked into the vertices any more
 const QLOG=/[#&]qa\b/.test(location.hash)?[]:null;    // (QA: every axis-aligned face, for the overlap audit)
 function quad(m,p,n,ua,va,whole){if(QLOG){const ax=Math.abs(n[0])>.999?0:Math.abs(n[1])>.999?1:Math.abs(n[2])>.999?2:-1;
   if(ax>=0){const a=(ax+1)%3,b=(ax+2)%3,A=p.map(q=>q[a]),B=p.map(q=>q[b]),a0=Math.min(...A),a1=Math.max(...A),b0=Math.min(...B),b1=Math.max(...B);
   if(p.every(q=>(q[a]-a0<1e-6||a1-q[a]<1e-6)&&(q[b]-b0<1e-6||b1-q[b]<1e-6)))QLOG.push([ax,Math.sign(n[ax]),p[0][ax],Math.min(...A),Math.max(...A),Math.min(...B),Math.max(...B),m.userData.key,QSRC])}}const ys=p.map(q=>q[1]),b=binOf(m,(p[0][0]+p[2][0])/2,Math.min(...ys),Math.max(...ys),(p[0][2]+p[2][2])/2),u=m.userData.u||4;
  const L1=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]),L2=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1],p[3][2]-p[0][2]);
  const na=1,nb=1,i0=b.P.length/3;
  for(let j=0;j<=nb;j++)for(let i=0;i<=na;i++){const s=i/na,t=j/nb,w=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t];
   for(let c=0;c<3;c++)b.P.push(w[0]*p[0][c]+w[1]*p[1][c]+w[2]*p[2][c]+w[3]*p[3][c]);b.N.push(n[0],n[1],n[2]);
   b.U.push((w[0]*ua[0]+w[1]*ua[1]+w[2]*ua[2]+w[3]*ua[3])/u,(w[0]*va[0]+w[1]*va[1]+w[2]*va[2]+w[3]*va[3])/u)}
  for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const a=i0+j*(na+1)+i,c=a+na+2;b.I.push(a,a+1,c,a,c,c-1)}}
 // one triangle
 function tri(m,p,n,uv,whole){let l=0,k=0;for(let e=0;e<3;e++){const q=p[e],r=p[(e+1)%3],d=Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2]);if(d>l){l=d;k=e}}
  const ys=p.map(q=>q[1]),b=binOf(m,(p[0][0]+p[1][0]+p[2][0])/3,Math.min(...ys),Math.max(...ys),(p[0][2]+p[1][2]+p[2][2])/3),u=m.userData.u||4,i0=b.P.length/3;for(let q=0;q<3;q++){b.P.push(p[q][0],p[q][1],p[q][2]);b.N.push(n[0],n[1],n[2]);b.U.push(uv[q][0]/u,uv[q][1]/u)}b.I.push(i0,i0+1,i0+2)}
 // ---- physics registry (oriented boxes in plan, a y range) with an 8-ft spatial hash
 function addPhys(cx,cz,hx,hz,ry,y0,y1,tag){const c=Math.cos(ry),s=Math.sin(ry),o={cx,cz,hx,hz,c,s,y0,y1,tag:tag||''};PH.push(o);
  const ex=Math.abs(c)*hx+Math.abs(s)*hz,ez=Math.abs(s)*hx+Math.abs(c)*hz;
  for(let i=Math.floor((cx-ex)/G);i<=Math.floor((cx+ex)/G);i++)for(let j=Math.floor((cz-ez)/G);j<=Math.floor((cz+ez)/G);j++){const k=i+','+j;let a=grid.get(k);if(!a){a=[];grid.set(k,a)}a.push(o)}return o}
 const near=(x,z,r)=>{const out=new Set();for(let i=Math.floor((x-r)/G);i<=Math.floor((x+r)/G);i++)for(let j=Math.floor((z-r)/G);j<=Math.floor((z+r)/G);j++){const a=grid.get(i+','+j);if(a)for(const o of a)out.add(o)}return out};
 // ---- a box: centre (cx,cz), size w (along local x) x d (along local z), turned ry about y; y0..y1.  mats: one material or {s:side,t:top,b:bottom}
 //      o.sub:false = faces stay whole (outdoor surfaces: the baked light there does not vary across a face)
 const SOFFITS=[],soffit=(rects,y)=>{for(const r of rects)SOFFITS.push({r,y})};   // undersides lower than the slab's (the pits of the machine rooms over a storey)
 const LOD=new Map(),LODT=new Map();   // material -> the big boxes (walls, slabs, columns) of every storey: VIS's low-detail view from outside
 const SEEN=new Map(),r3=v=>Math.round(v*1000);   // a box exactly repeating one already built (bridging drawn by both of its bays ...) is dropped
 let QSRC='';const qsrc=()=>{if(!QLOG)return;const L=new Error().stack.split('\n').slice(3,7);QSRC=L.map(l=>(l.match(/at (\S+) /)||['',''])[1]+'@'+(l.match(/:(\d+):\d+\)?$/)||['',''])[1]).join('<')};   // (QA: where a face was built: the callers, function@line of the built page)
 function obox(cx,cz,w,d,ry,y0,y1,mats,o){o=o||{};qsrc();const ms=mats.isMaterial?{s:mats,t:mats,b:mats}:{s:mats.s,t:mats.t||mats.s,b:mats.b||mats.s};
  const dk=[r3(cx),r3(cz),r3(w),r3(d),r3(ry),r3(y0),r3(y1),ms.s.userData.key,ms.t.userData.key,ms.b.userData.key,o.skip||'',o.phys===false?0:1].join();
  if(SEEN.has(dk))return SEEN.get(dk);
  const c=Math.cos(ry),s=Math.sin(ry),hw=w/2,hd=d/2,P=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c];
  // faces nobody can see are not built: a bottom lying on a slab top, a top against the underside of the slab above (or of a sunken floor
  // hanging into the storey: SOFFITS)
  const sb=Math.abs(y0-FY(storeyAt(y0+.001)))<.002,st_=Math.abs(y1-(FY(nextF(storeyAt(y1-.001)))-.33))<.002||SOFFITS.some(q=>Math.abs(y1-q.y)<.002&&cx>q.r[0]-.3&&cx<q.r[2]+.3&&cz>q.r[1]-.3&&cz<q.r[3]+.3);
  const A=P(-hw,-hd),B=P(hw,-hd),C=P(hw,hd),D=P(-hw,hd),skip=(o.skip||'')+(sb&&!o.keep?'b':'')+(st_&&!o.keep?'t':'');
  // sides: (A->B is the -z side in local frame)
  const side=(p,q,nx,nz,L,key)=>{if(skip.includes(key))return;quad(ms.s,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[nx,0,nz],[o.u0||0,(o.u0||0)+L,(o.u0||0)+L,o.u0||0],[y0,y0,y1,y1],o.sub===false)};
  side(B,A,-s,-c,w,'n');side(D,C,s,c,w,'s');side(A,D,-c,s,d,'w');side(C,B,c,-s,d,'e');
  if(!skip.includes('t'))quad(ms.t,[[D[0],y1,D[1]],[C[0],y1,C[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],[0,1,0],[D[0],C[0],B[0],A[0]],[-D[1],-C[1],-B[1],-A[1]],o.sub===false);
  if(!skip.includes('b'))quad(ms.b,[[A[0],y0,A[1]],[B[0],y0,B[1]],[C[0],y0,C[1]],[D[0],y0,D[1]]],[0,-1,0],[A[0],B[0],C[0],D[0]],[A[1],B[1],C[1],D[1]],o.sub===false);
  if(storeyOf(cx,y0,y1,cz)&&(Math.max(w,d)>=3&&y1-y0>=5||w*d>=150)){const L=LOD.get(ms.s)||[];LOD.set(ms.s,L);L.push([A,B,C,D,y0,y1])}   // big pieces: the outside view's low detail
  if(o.light!==false&&opq(ms.s)&&y1-y0>.004)OCCB.push(cx,cz,hw,hd,c,s,y0,y1);
  for(const [f,m] of [['b',ms.b],['t',ms.t],['s',ms.s]])if(m&&m.userData&&m.userData.cid&&!skip.includes(f)){EMIT.push({cx,cz,w,d,ry,y0,y1,f,cid:m.userData.cid});break}   // (a lens face: where a fixture's light comes out -- 11_light.js makes sources of those not registered as fixtures)
  const ph=o.phys!==false?addPhys(cx,cz,hw,hd,ry,y0,y1,o.tag):undefined;SEEN.set(dk,ph);return ph}
 // ---- a box along any 3-D segment a->b, cross-section w (sideways, horizontal) x h; faces kept whole; visual only.  For truss
 //      webs, braces and anything not square to the axes.
 function seg(a,b,w,h,m){const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(L<1e-4)return;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L,(b[2]-a[2])/L];
  let up=Math.abs(u[1])>.99?[1,0,0]:[0,1,0];const cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],nm=v=>{const l=Math.hypot(...v);return v.map(c=>c/l)};
  const s=nm(cr(u,up)),t=cr(s,u),P=(o,i,j)=>[o[0]+s[0]*i*w/2+t[0]*j*h/2,o[1]+s[1]*i*w/2+t[1]*j*h/2,o[2]+s[2]*i*w/2+t[2]*j*h/2],neg=v=>v.map(c=>-c);
  const F=(p,n,L1,L2)=>quad(m,p,n,[0,L1,L1,0],[0,0,L2,L2],true);
  F([P(a,1,-1),P(b,1,-1),P(b,1,1),P(a,1,1)],s,L,h);F([P(a,-1,-1),P(a,-1,1),P(b,-1,1),P(b,-1,-1)],neg(s),h,L);
  F([P(a,-1,1),P(a,1,1),P(b,1,1),P(b,-1,1)],t,w,L);F([P(a,-1,-1),P(b,-1,-1),P(b,1,-1),P(a,1,-1)],neg(t),L,w);
  F([P(a,-1,-1),P(a,1,-1),P(a,1,1),P(a,-1,1)],neg(u),w,h);F([P(b,-1,-1),P(b,-1,1),P(b,1,1),P(b,1,-1)],u,h,w)}
 const box=(x0,z0,x1,z1,y0,y1,mats,o)=>obox((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(z1-z0),0,Math.min(y0,y1),Math.max(y0,y1),mats,o);
 // ---- a vertical prism over a simple polygon (CCW or CW), optional holes; caps triangulated.  Physics: registered as a set of its own convex parts is not
 // general, so prisms are visual-only unless o.physBoxes gives the boxes to register (slabs register their walkable area separately).
 function prism(pts,y0,y1,mats,o){o=o||{};qsrc();const ms=mats.isMaterial?{s:mats,t:mats,b:mats}:{s:mats.s,t:mats.t||mats.s,b:mats.b||mats.s};
  if(o.light!==false&&(opq(ms.t)||opq(ms.s)))OCCP.push({pts,holes:o.holes||[],y0,y1});
  const area=pts.reduce((a,p,i)=>{const q=pts[(i+1)%pts.length];return a+p[0]*q[1]-q[0]*p[1]},0),cw=area>0;   // in x-z with z south, area>0 = clockwise seen from above
  const ring=(P,inner)=>{let u=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);if(L<1e-6)continue;
    let nx=dz/L,nz=-dx/L;const flip=(cw!==inner);if(!flip){nx=-nx;nz=-nz}
    if(o.sides!==false){const a=flip?q:p,b=flip?p:q;quad(ms.s,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[nx,0,nz],[u,u+L,u+L,u],[y0,y0,y1,y1])}u+=L}};
  ring(pts,false);if(o.holeSides!==false)for(const h of o.holes||[])ring(h,true);
  const sh=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));for(const h of o.holes||[])sh.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],p[1]))));
  const BIGP=Math.abs(area)/2>=150&&storeyOf(pts[0][0],y0,y1,pts[0][1]);                        // a slab: in the low-detail model
  const g=new T.ShapeGeometry(sh),pa=g.attributes.position,ix=g.index;const n=ix?ix.count:pa.count,V=i=>[pa.getX(i),pa.getY(i)];
  for(let k=0;k<n;k+=3){const a=V(ix?ix.getX(k):k),b=V(ix?ix.getX(k+1):k+1),c=V(ix?ix.getX(k+2):k+2),cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   const up=cr<0?[a,b,c]:[a,c,b],dn=cr<0?[a,c,b]:[a,b,c];   // seen from +y with z south, CCW in (x,z) shows as clockwise -> flip as needed
   if(o.top!==false)tri(ms.t,up.map(p=>[p[0],y1,p[1]]),[0,1,0],up.map(p=>[p[0],-p[1]]),o.sub===false);
   if(o.top!==false&&BIGP){const L=LODT.get(ms.t)||[];LODT.set(ms.t,L);L.push(up.map(p=>[p[0],y1,p[1]]),dn.map(p=>[p[0],y0,p[1]]))}
   if(o.bottom!==false)tri(ms.b,dn.map(p=>[p[0],y0,p[1]]),[0,-1,0],dn.map(p=>[p[0],p[1]]),o.sub===false)}
  g.dispose()}
 // ---- build the merged meshes (call once after a build pass; later passes add new bins only)
 const done=new Set(),root=new T.Group();scn.add(root);
 function flush(){for(const [k,b] of bins){if(done.has(k)||!b.I.length)continue;done.add(k);const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(b.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(b.U),2));
   g.setIndex(new T.BufferAttribute(b.P.length/3>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));g.computeBoundingSphere&&g.computeBoundingSphere();
   const m=new T.Mesh(g,b.m);m.userData.st=b.st;if(b.o1)m.userData.only1=true;root.add(m);b.mesh=m}}
 // the low-detail model: every big box of every storey, faces whole, one mesh per material
 function lod(){const g0=new T.Group();g0.visible=false;g0.userData.storey="lod";scn.add(g0);   // (storey set: VIS leaves it out of its bands)
 for(const [m,L] of LOD){const P=[],I=[];
   for(const [A,B,C,D,y0,y1] of L){const q=(p)=>{const i=P.length/3;for(const v of p)P.push(...v);I.push(i,i+1,i+2,i,i+2,i+3)};
    q([[B[0],y0,B[1]],[A[0],y0,A[1]],[A[0],y1,A[1]],[B[0],y1,B[1]]]);q([[D[0],y0,D[1]],[C[0],y0,C[1]],[C[0],y1,C[1]],[D[0],y1,D[1]]]);
    q([[A[0],y0,A[1]],[D[0],y0,D[1]],[D[0],y1,D[1]],[A[0],y1,A[1]]]);q([[C[0],y0,C[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[C[0],y1,C[1]]]);
    q([[D[0],y1,D[1]],[C[0],y1,C[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]])}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));g.computeVertexNormals();
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));
   const k=new T.Mesh(g,m.userData.lit?m:new T.MeshBasicMaterial({color:m.color||0x888888}));k.material.side=k.material.side;g0.add(k)}
  for(const [m,L] of LODT){const P=[];for(const t of L)for(const v of t)P.push(...v);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));
   g.computeVertexNormals();g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g0.add(new T.Mesh(g,m))}
  LOD.clear();LODT.clear();return g0}
 const meshes=()=>[...bins.values()].map(b=>b.mesh).filter(Boolean);   // every merged mesh (QA: the winding check)
 const stats=()=>({bins:bins.size,boxes:PH.length,tris:[...bins.values()].reduce((a,b)=>a+b.I.length/3,0)});
 return{obox,box,seg,prism,quad,flush,lod,addPhys,near,PH,stats,root,meshes,QLOG,soffit,OCCB,OCCP,EMIT}})();

// ---------------------------------------------------------------------------------------------------------------
// PHYSICS QUERIES for the player: a vertical capsule (radius r, feet at fy, body to fy+BODY); steps up to STEP.
// ---------------------------------------------------------------------------------------------------------------
const STEP=1.6;
const DYN=[];   // dynamic colliders (door leaves, hoistway doors, car walls), same shape as W.PH entries, refreshed every frame
const DYNF=[];  // moving floors (elevator car platforms), same shape: stood on like any solid's top
let SITEG=null;  // (round 078) ground that is not a box's top: the plaza's dish toward the fountain, ramps, the streets' sloping walks -- (x, z) -> y or -Infinity (37_site.js)
function circleOBB(px,pz,r,o){const dx=px-o.cx,dz=pz-o.cz,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c,qx=Math.max(-o.hx,Math.min(o.hx,lx)),qz=Math.max(-o.hz,Math.min(o.hz,lz)),ex=lx-qx,ez=lz-qz,d2=ex*ex+ez*ez;
 if(d2>=r*r)return null;
 if(d2>1e-9){const d=Math.sqrt(d2),k=(r-d)/d;const wx=ex*k,wz=ez*k;return[wx*o.c+wz*o.s,-wx*o.s+wz*o.c]}
 // centre inside the box: push out along the shallowest axis
 const ox=o.hx-Math.abs(lx),oz=o.hz-Math.abs(lz);const wx=ox<oz?Math.sign(lx||1)*(ox+r):0,wz=ox<oz?0:Math.sign(lz||1)*(oz+r);return[wx*o.c+wz*o.s,-wx*o.s+wz*o.c]}
function pointIn(o,px,pz,m){const dx=px-o.cx,dz=pz-o.cz,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;return Math.abs(lx)<=o.hx+(m||0)&&Math.abs(lz)<=o.hz+(m||0)}
// push the circle out of every solid that overlaps the body; returns the corrected position
function resolve(px,pz,fy,r,body,dyn){for(let it=0;it<4;it++){let moved=false;const cand=dyn?DYN:[...W.near(px,pz,r+1),...DYN];   // dyn: only the moving things (a rider in a moving car: the slabs and walls its hoistway passes are not in his way)
  for(const o of cand){if(o.y1<=fy+STEP||o.y0>=fy+body)continue;const p=circleOBB(px,pz,r,o);if(p){px+=p[0];pz+=p[1];moved=true}}if(!moved)break}return[px,pz]}
// highest walkable surface under the feet (within a step above them); -Infinity if none
function groundAt(px,pz,fy,r){let best=-Infinity;for(const o of [...W.near(px,pz,r+1),...DYNF]){if(o.y1>fy+STEP||o.y1<best)continue;if(pointIn(o,px,pz,r*.45))best=o.y1}
 const e=ESC.ground(px,pz);if(e<=fy+STEP&&e>best)best=e;if(SITEG){const q=SITEG(px,pz);if(q<=fy+STEP&&q>best)best=q}return best}   // (the escalators' steps; the site's sloping ground)
function blockedAt(px,pz,fy,r,body){for(const o of [...W.near(px,pz,r+1),...DYN]){if(o.y1<=fy+STEP||o.y0>=fy+body)continue;if(circleOBB(px,pz,r,o))return o}return null}
