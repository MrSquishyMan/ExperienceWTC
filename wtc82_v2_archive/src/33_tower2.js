// ---------------------------------------------------------------------------------------------------------------
// 2 WTC (round 075, the user: "2 can be a copy of tower 1s shell, (just note that 43 and 67 are normal 12ft floors in 2 unlike 1wtc).
// Also no antenna on 2. bare roof is fine.").  OUTSIDE ONLY.
//   where       the site grid on A-E-5 / A-E-6 (Northeast Plaza Building drainage & planter plans): Tower A's faces N 4698.91 / 4906.08,
//               its east face W 9961.91; Tower B's north face N 4569.08, its faces W 9952.08 / 9744.91 (each 207'-2") -- Tower B's
//               centre 217'-0" east and 337'-0" south of Tower A's.  (The circa-2000 concourse CAD plan agrees to 0.2%.)
//   turned      a quarter turn: 1 WTC's east face (the plaza entrance: revolving doors at +-15') is 2 WTC's north face -- A-E-6 draws
//               Tower B's revolving doors there at +-15'; its core then runs north-south, as built
//   the copy    every triangle of 1 WTC's skin as built -- the column covers, spandrels, glass, the louver bands, the base's trees and
//               bays, the crown and the roof -- less the mast and what stands on the roof; kept in 1 WTC's frame with 2 WTC's heights
//               (ymap) and turned / moved by the group.  Its light: the T2 variant of each material (02_mats.js)
//   heights     1 WTC's 43rd floor is 14'-0" (its spandrel 2'-0" taller) and its 67th 16'-0" (4'-0" more glass); 2 WTC's are 12'-0": the
//               copy's spandrel over 43 and its glass on 67 are squeezed to the typical floor's, everything above comes down 2' / 6'
//   inside      NOT built: a slab at every floor and the core as a plain block, so the glass has rooms behind it; at the base the
//               plaza level's floor and the core in the lobby's marble (the lobby itself comes when 2 WTC is built inside)
//   the doors   the plaza level's doors of 1 WTC (their leaves as they stand shut) -- fixed: nothing of 2 WTC opens
// ---------------------------------------------------------------------------------------------------------------
const TOWER2=(()=>{const CX=T2_AT.x,CZ=T2_AT.z,RY=PI/2;   // (217.0, 337.0: the site grid -- 01_core.js)
 const FYB=f=>FY(f)-(f>=68?6:f>=44?2:0);                                   // 2 WTC's floor table: 1 WTC's less 2'-0" from 44 up, 6'-0" from 68 up
 // the bands squeezed, in 1 WTC's heights [from, to, by]: the spandrel over 43's head (2'-0"); 67's glass (10'-3" -> the typical 7'-5") and the spandrel over it
 // (5'-9" -> 4'-7"); each 6" clear of the lips, sill and head at its ends
 const GT=CEIL-VIS0,SQ=[[FY(43)+CEIL+.5,FY(44)+1.25-.5,2],[FY(67)+VIS0+.5,FY(67)+VIS0+10.25-.5,10.25-GT],[FY(67)+VIS0+10.25+.5,FY(68)+VIS0-.5,4-(10.25-GT)]];
 const ymap=y=>{let off=0;for(const [a,b,c] of SQ){if(y<=a)return y-off;if(y<b)return a-off+(y-a)*(b-a-c)/(b-a);off+=c}return y-off};
 // and back, for the shader: 2 WTC's height y -> the height on 1 WTC
 const T2Y=(()=>{const f=v=>(+v).toFixed(4);let off=0,e='';for(const [a,b,c] of SQ){const s=a-off,lc=b-a-c;e+='y<='+f(s)+'?y+'+f(off)+':y<'+f(s+lc)+'?'+f(a)+'+(y-'+f(s)+')*'+f((b-a)/lc)+':';off+=c}return'('+e+'y+'+f(off)+')'})();
 const g=new T.Group();g.position.set(CX,0,CZ);g.rotation.y=RY;g.userData.storey='t2';scn.add(g);   // (storey set: VIS leaves it alone -- always drawn)
 const toWorld=(x,z)=>[CX+z,CZ-x],toLocal=(x,z)=>[-(z-CZ),x-CX];           // the quarter turn: local +x (1 WTC's east) is north here
 const M2=new Map();
 const t2=m=>{if(!(m.userData&&m.userData.lit))return m;let v=M2.get(m);if(v)return v;
  v=new T.ShaderMaterial({uniforms:m.uniforms,defines:Object.assign({},m.defines,{T2:'',SUN:'vec3(-.25,.84,.48)',T2Y,HD:'(-vW.x-WHP)',HU:'(-vW.z)',HT:'tHoleB',HM:'uHoleB',HS:'uHoleSB',HB:'uBurnB'}),
   vertexShader:m.vertexShader,fragmentShader:m.fragmentShader,side:m.side,transparent:m.transparent,depthWrite:m.depthWrite});
  v.userData=Object.assign({},m.userData,{key:m.userData.key+'~t2'});M2.set(m,v);return v};
 // ---- the bins: one mesh per material and height zone (the base | 9-40 | 41-74 | 75-106 | the crown)
 const ZY=[FY(9)-6,FY(41)-4,FY(75)-4,FY(107)-2],zone=y=>y<ZY[0]?0:y<ZY[1]?1:y<ZY[2]?2:y<ZY[3]?3:4,bins=new Map();
 class Buf{constructor(){this.P=new Float32Array(3072);this.N=new Float32Array(3072);this.U=new Float32Array(2048);this.I=new Uint32Array(4096);this.nv=0;this.ni=0}
  v(x,y,z,nx,ny,nz,u,w){if(3*this.nv+3>this.P.length){const g2=a=>{const b=new a.constructor(a.length*2);b.set(a);return b};this.P=g2(this.P);this.N=g2(this.N);this.U=g2(this.U)}
   const i=this.nv++;this.P[3*i]=x;this.P[3*i+1]=y;this.P[3*i+2]=z;this.N[3*i]=nx;this.N[3*i+1]=ny;this.N[3*i+2]=nz;this.U[2*i]=u;this.U[2*i+1]=w;return i}
  t(a,b,c){if(this.ni+3>this.I.length){const b2=new Uint32Array(this.I.length*2);b2.set(this.I);this.I=b2}this.I[this.ni++]=a;this.I[this.ni++]=b;this.I[this.ni++]=c}}
 const MID=new Map(),bin=(m,z)=>{if(!MID.has(m))MID.set(m,MID.size);const k=MID.get(m)+'|'+z;let b=bins.get(k);if(!b){b=new Buf();b.m=m;b.z=z;bins.set(k,b)}return b};
 // ---- what of 1 WTC is its skin (a triangle's centre, 1 WTC's frame)
 const NOT=/^canopy|^sidewalk|^plazaStone/,YR=FY(111)-9.3,BAND=[[FY(7)+.01,FY(9)-.4],[FY(41)+.01,FY(43)-.4],[FY(75)+.01,FY(77)-.4],[FY(108)+.01,FY(110)-.4]];   // (between the band's floor and the slab over it: the slabs themselves are the rooms' -- inside())
 // (round 078) 2 WTC's plaza stairs are 1 WTC's (PL-1 / PL-2 with their walls, railings and gates, 29_ybase.js), copied with the skin: on 2 WTC they run down its
 // west and east faces' south ends to Liberty Street (A-WP-1).  The trenches, in 1 WTC's frame:
 const SZ0=WH+BASE.DG-.3,SZ1=WH+BASE.DC+12.9,stair=(x,y,z)=>x<BASE.XLOW+.6&&x>-(WH+6.3)&&Math.abs(z)>SZ0&&Math.abs(z)<SZ1&&y>BASE.Y1-1.6&&y<BASE.Y2+4.2;
 const skin=(x,y,z)=>{if(stair(x,y,z))return true;const ax=Math.abs(x),az=Math.abs(z),d=Math.max(ax,az),q=ax+az;
  if(y<(x<BASE.XLOW+1?BASE.Y1-1.2:BASE.Y2-2.2)||d>WH+4.6||q>K+6.5)return false;   // under the plaza (the street's side -- 1 WTC's west, here the south: under the street); beyond the covers (the paving, the stairs, the carport)
  if(d>=WH+.02||q>=K-.3||y>=YR)return true;                                 // outside the glass line / the cut corners; the roof
  return d>=WH-6.5&&BAND.some(b=>y>b[0]&&y<b[1])};                         // a louver band: its balcony and louver wall behind the columns
 let nT=0,nP=0;
 function copySkin(){const src=[...W.root.children];for(const o of scn.children)if((o.isMesh||o.type=='Mesh')&&o.userData.st!==undefined)src.push(o);
  for(const m of src){if(m.userData.st||m.userData.only1)continue;const key=m.material.userData&&m.material.userData.key||'',not=NOT.test(key);   /* (round 078: the paving's materials only where they are the stairs') */
   const geo=m.geometry;if(!geo.attributes.normal||!geo.attributes.uv)continue;const p=geo.attributes.position.array,n=geo.attributes.normal.array,u=geo.attributes.uv.array,ix=geo.index?geo.index.array:null,nt=(ix?ix.length:p.length/3)/3,mm=t2(m.material);
   const map=new Int32Array(p.length/3).fill(-1);let mz=-1;
   for(let t=0;t<nt;t++){const a=ix?ix[3*t]:3*t,b=ix?ix[3*t+1]:3*t+1,c=ix?ix[3*t+2]:3*t+2,cy=(p[3*a+1]+p[3*b+1]+p[3*c+1])/3;
    {const cx_=(p[3*a]+p[3*b]+p[3*c])/3,cz_=(p[3*a+2]+p[3*b+2]+p[3*c+2])/3;if(not?!stair(cx_,cy,cz_):!skin(cx_,cy,cz_))continue}
    const z=zone(cy);if(z!=mz){map.fill(-1);mz=z}const B=bin(mm,z),id=[a,b,c].map(i=>{let j=map[i];if(j<0)j=map[i]=B.v(p[3*i],ymap(p[3*i+1]),p[3*i+2],n[3*i],n[3*i+1],n[3*i+2],u[2*i],u[2*i+1]);return j});
    B.t(id[0],id[1],id[2]);nT++}}}
 // ---- the plaza level's doors of 1 WTC, as they stand (leaves, revolving doors): pieces of the scene not merged, at the glass line
 function copyDoors(){const v=new T.Vector3(),nn=new T.Vector3(),nm=new T.Matrix3();
  for(const o of scn.children){if(o===W.root||o===g||o.userData.storey!=null||o.userData.lift||((o.isMesh||o.type=='Mesh')&&o.userData.st!==undefined))continue;o.updateMatrixWorld(true);
   const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let k=0;o.traverse(m=>{if(!(m.isMesh||m.type=='Mesh'))return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);k++;
    if(v.x<b[0])b[0]=v.x;if(v.y<b[1])b[1]=v.y;if(v.z<b[2])b[2]=v.z;if(v.x>b[3])b[3]=v.x;if(v.y>b[4])b[4]=v.y;if(v.z>b[5])b[5]=v.z}});
   if(!k)continue;const d=Math.max(Math.abs(b[0]+b[3]),Math.abs(b[2]+b[5]))/2;const lowF=(b[0]+b[3])/2<-(WH-1.5),yb=lowF?BASE.Y1:BASE.Y2;if(!(d>WH-1.5&&d<WH+3.5&&b[1]>yb-.5&&b[1]<yb+1&&b[4]<yb+12)&&!stair((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2))continue;   /* (round 078: the stairs' gates too) */   // (the street side's doors -- 1 WTC's west entrance -- at the street's level)
   o.traverse(m=>{if(!(m.isMesh||m.type=='Mesh')||!m.visible)return;const geo=m.geometry,p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv,ix=geo.index,B=bin(t2(m.material),0),cnt=ix?ix.count:p.count;nm.getNormalMatrix(m.matrixWorld);
    const id=[];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);if(n)nn.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();else nn.set(0,1,0);id.push(B.v(v.x,v.y,v.z,nn.x,nn.y,nn.z,u?u.getX(i):0,u?u.getY(i):0))}
    for(let i=0;i<cnt;i+=3)B.t(id[ix?ix.getX(i):i],id[ix?ix.getX(i+1):i+1],id[ix?ix.getX(i+2):i+2])})}}
 // ---- the rooms behind the glass, not built: a slab per floor, the core a plain block
 function inside(){const quad=(B,P4,nrm,uv)=>{const i=P4.map((q,k)=>B.v(q[0],q[1],q[2],nrm[0],nrm[1],nrm[2],uv[k][0],uv[k][1]));B.t(i[0],i[1],i[2]);B.t(i[0],i[2],i[3])};
  const box=(m,x0,z0,x1,z1,y0,y1,z_)=>{const B=bin(t2(m),z_),u=m.userData.u||4;
   quad(B,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],[[0,y0/u],[(x1-x0)/u,y0/u],[(x1-x0)/u,y1/u],[0,y1/u]]);quad(B,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],[[0,y0/u],[(x1-x0)/u,y0/u],[(x1-x0)/u,y1/u],[0,y1/u]]);
   quad(B,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],[[0,y0/u],[(z1-z0)/u,y0/u],[(z1-z0)/u,y1/u],[0,y1/u]]);quad(B,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],[[0,y0/u],[(z1-z0)/u,y0/u],[(z1-z0)/u,y1/u],[0,y1/u]])};
  const plate=(mt,mb,pts,y0,y1,z_)=>{for(const [m,y,ny] of [[mt,y1,1],[mb,y0,-1]]){const B=bin(t2(m),z_),u=m.userData.u||4,id=pts.map(q=>B.v(q[0],y,q[1],0,ny,0,q[0]/u,-q[1]/u));for(let k=1;k+1<id.length;k++)ny>0?B.t(id[0],id[k+1],id[k]):B.t(id[0],id[k],id[k+1])}};
  const O8=oct(WH+GL-.08,WH+QC+CRET+CSET-.15),CR=[-67.6,-43.6,67.6,43.6],WALL=MAT.paintW||MAT.concrete;
  for(let f=9;f<=110;f++){const Y=FYB(f),top=f==110?FYB(110)+10.8:FYB(nextF(f))-.33;if(f!=42&&f!=76&&f!=109)plate(MAT.concrete,MAT.slab,O8,Y-.33,Y,zone(FY(f)+3));
   box(LOUV_ALL.includes(f)?MAT.concrete:WALL,CR[0],CR[1],CR[2],CR[3],Y,top,zone(FY(f)+3))}
  // the base: the street level's floor, the plaza level's as a balcony 25' deep round the glass, the 7th floor's slab, the core in the lobby's marble
  const OB=oct(WH+BASE.DG-.2,WH+QC+CRET+CSET-.15),ix=WH-25,GR=BASE.GRAN||MAT.concrete;plate(GR,MAT.slab,OB,BASE.Y1-.5,BASE.Y1,0);
  for(const R of [[OB[0],OB[1],[ix,-ix],[-ix,-ix]],[OB[1],OB[2],[ix,-ix]],[OB[2],OB[3],[ix,ix],[ix,-ix]],[OB[3],OB[4],[ix,ix]],[OB[4],OB[5],[-ix,ix],[ix,ix]],[OB[5],OB[6],[-ix,ix]],[OB[6],OB[7],[-ix,-ix],[-ix,ix]],[OB[7],OB[0],[-ix,-ix]]])plate(GR,MAT.paintW||MAT.slab,R,BASE.Y2-.5,BASE.Y2,0);
  // under the plaza the lobby is closed: a marble wall just inside the glass line round the plaza's sides (1 WTC's north, east and south), from the street level's
  // floor to the balcony -- nobody looks under the plaza through 2 WTC
  {const cI=WH+BASE.DG-.7,MBL=BASE.MB||WALL,y0=BASE.Y1,y1=BASE.Y2-.5;box(MBL,cI-.4,-cI,cI,cI,y0,y1,0);box(MBL,BASE.XLOW,-cI,cI-.4,-cI+.4,y0,y1,0);box(MBL,BASE.XLOW,cI-.4,cI-.4,cI,y0,y1,0)}
  plate(MAT.concrete,MAT.paintW||MAT.slab,O8,FY(7)-.33,FY(7),0);box(BASE.MB||WALL,CR[0],CR[1],CR[2],CR[3],BASE.Y1,FY(7)-.33,0);box(MAT.concrete,CR[0],CR[1],CR[2],CR[3],FY(7),FY(9)-.33,0)}
 let built=null;
 function build(){if(built)return built;const t0=performance.now();copySkin();copyDoors();inside();let nm=0;
  for(const B of bins.values()){if(!B.ni)continue;const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(B.P.slice(0,3*B.nv),3));G.setAttribute('normal',new T.BufferAttribute(B.N.slice(0,3*B.nv),3));G.setAttribute('uv',new T.BufferAttribute(B.U.slice(0,2*B.nv),2));
   G.setIndex(new T.BufferAttribute(B.nv>65535?B.I.slice(0,B.ni):new Uint16Array(B.I.subarray(0,B.ni)),1));G.computeBoundingSphere();const m=new T.Mesh(G,B.m);m.userData.zone=B.z;g.add(m);nm++}
  bins.clear();
  // nobody walks into it: the whole footprint is solid (the cut corners with it), from under the plaza to the roof
  // and the base's solids at the skin (the trees' trunks, the bays' frames) stand as 1 WTC's do: he walks up to the glass between them
  {const h=WH+BASE.DG-.2;W.addPhys(CX,CZ,h,h,0,BASE.Y1-1,FYB(111)+2,'wall');let np=0;
   for(const o of [...W.PH]){const d=Math.max(Math.abs(o.cx),Math.abs(o.cz)),st=o.y1>BASE.Y1-1.2&&stair(o.cx,Math.min(o.y1,BASE.Y2+4),o.cz);   /* (round 078: the stairs' treads, walls and rails) */if(!st&&(d<WH-1.5||d>WH+4.6||o.y1<BASE.Y1-1||o.y0>FY(9)||o.tag=='floor'||Math.max(o.hx,o.hz)>8))continue;
    const q=toWorld(o.cx,o.cz);W.addPhys(q[0],q[1],o.hx,o.hz,Math.atan2(o.s,o.c)+RY,o.y0,o.y1,o.tag);np++}nP=np}
  return built={meshes:nm,tris:nT,solids:nP,ms:Math.round(performance.now()-t0)}}
 // drawn only where it can be seen: out of doors, from the lobby's glass, and on a floor from south or east of the core (2 WTC stands to the south-east: the
 // core and the north and west sides have no window onto it); never from under the ground, nor shut in a car (VIS has hidden everything then)
 function step(){if(ELEV.shutIn())return;const ax=Math.abs(P.x),az=Math.abs(P.z),out=Math.max(ax,az)>WH+.3||ax+az>K+.3,v=P.y>=BASE.Y1-2&&(out||P.y<FY(9)-2||P.z>43.6||P.x>67.6);if(g.visible!==v)g.visible=v}
 return{build,step,CX,CZ,RY,FY:FYB,ymap,group:g,toWorld,toLocal,stats:()=>built}})();
