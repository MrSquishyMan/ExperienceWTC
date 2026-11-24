// ---------------------------------------------------------------------------------------------------------------
// THE SITE (round 078): the plaza and what stands on it, its edges and the streets' walks.  3 - 6 WTC are 38_pb.js / 39_hotel.js.
//
// SOURCES (plans/site/r078; the readings are kept in plans/site/r078/ANSWERS.md)
//   where        the site grid (01_core.js SITE): the fountain's centre N 4792.00 W 9746.00 (A-WP-6 SCULPTURE PLATFORM; the 1998 sheets' STARTING POINT).  The
//                buildings' lines from the user's marked concourse plan (concModified.dxf: the overhangs' dashed outlines, the 30' column grids), registered
//                on both towers' column rings (1 in = 139.28').  West Street's two wall lines and the hotel from the same plan's linework
//   the square   WTC-903.073 A-1 / A-2 / A-3 (1998, INSTALLATION OF THE GRANITE PAVERS; the user: build this one): a 2'-10 7/8" Type B border; rays of Type B
//                2'-0" wide every 10 degrees from the fountain's centre, the first 2 degrees east of north; between them Type A in 3'-0" courses square to
//                each sector's middle line, an expansion joint every 15'-1"; the whole pitched to the trough drain round the fountain (El 331'-10 3/4" at
//                the border, 329'-7" at the drain).  ASSUMED from the photographs: the fields' two tones, band by band
//   the fountain A-WP-6: the platform 41'-2" in radius, polished Emerald Pearl granite; the ring of nine planters with seating between radii 62 and 67 (1998
//                A-2: gaps at bearings 17 + 40 k, the nine light poles behind their middles at 37 + 40 k, 89' out; steps DN at the gaps).  The water (the
//                user): "running before the first impact and trickled out for a while in a reduced capacity and then stopped after about 10 mins"
//   the court    A-WP-6 CHURCH STREET ENTRANCE PLAZA: El 329'-9", five risers down from the plaza on the west, five more to Church Street (El 327'-0") on
//                the east; four planters; a ramp along each building; the stone base for the sculpture 16'-4 3/4" x 32'-8 3/4"
//   the rest     A-WP-1 (the master plan): exposed-aggregate paving outside the square, the planters, the stairs.  The walls' stone and what stands on the
//                plaza on the day from the user's photographs (photos/p01 ... p123) and his marked layout
// THE WORKS OF ART ARE NOT REPRODUCED (RULES, C: "where an artist's piece hung ... the model carries a plain stand-in of its own at the same size and place,
//   said to be one"): the bronze in the fountain, the stainless piece in the square's south-west, the black granite piece on the court's base and the 1993
//   memorial are plain forms of the model's own -- a ball on a drum, a slab, a block, a round pool -- where each stood
// GENERALIZED, said to be: the streets' walks (plain sloping walks -- "some roads later"), the stairs at Vesey Street, the stage, the kiosk and the cart
// ---------------------------------------------------------------------------------------------------------------
// SB: the site's mesh builder.  Faces are written straight into one buffer per material (no light occluders, no storey bins: nothing out here is traced or
// hidden by storey); flush(group) makes the meshes.  A face's points go counter-clockwise seen from its front
const SB=(()=>{let bins=new Map();
 const bin=m=>{let b=bins.get(m);if(!b){b={m,P:[],N:[],U:[],I:[]};bins.set(m,b)}return b};
 function face(m,P,uv){const b=bin(m),u=m.userData&&m.userData.u||4,a=P[0],c=P[1],d=P[P.length-1];
  let nx=(c[1]-a[1])*(d[2]-a[2])-(c[2]-a[2])*(d[1]-a[1]),ny=(c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2]),nz=(c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]);const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const h=Math.hypot(nx,nz),tx=h>1e-6?-nz/h:1,tz=h>1e-6?nx/h:0,i0=b.P.length/3;
  for(let k=0;k<P.length;k++){const p=P[k];b.P.push(p[0],p[1],p[2]);b.N.push(nx,ny,nz);
   if(uv)b.U.push(uv[k][0]/u,uv[k][1]/u);else if(Math.abs(ny)>.7)b.U.push(p[0]/u,-p[2]/u);else b.U.push((p[0]*tx+p[2]*tz)/u,p[1]/u)}
  for(let k=1;k+1<P.length;k++)b.I.push(i0,i0+k,i0+k+1)}
 const down=(m,P,uv)=>{const a=P[0],c=P[1],d=P[P.length-1];if((c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2])>0){P=P.slice().reverse();if(uv)uv=uv.slice().reverse()}face(m,P,uv)};   // whichever way it was given: facing down
 const up=(m,P,uv)=>{const a=P[0],c=P[1],d=P[P.length-1];if((c[2]-a[2])*(d[0]-a[0])-(c[0]-a[0])*(d[2]-a[2])<0){P=P.slice().reverse();if(uv)uv=uv.slice().reverse()}face(m,P,uv)};
 const three=m=>m.isMaterial?{s:m,t:m,b:m}:{s:m.s,t:m.t||m.s,b:m.b||m.s};
 // a box turned ry about y: w along its own x, d along its own z.  skip: any of n s e w t b
 function obox(m,cx,cz,w,d,ry,y0,y1,skip){const ms=three(m),c=Math.cos(ry),s=Math.sin(ry),hw=w/2,hd=d/2,Q=(u,v)=>[cx+u*c+v*s,cz-u*s+v*c],A=Q(-hw,-hd),B=Q(hw,-hd),C=Q(hw,hd),D=Q(-hw,hd);skip=skip||'';
  const side=(p,q,k)=>{if(!skip.includes(k))face(ms.s,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]])};side(B,A,'n');side(D,C,'s');side(A,D,'w');side(C,B,'e');
  if(!skip.includes('t'))face(ms.t,[[D[0],y1,D[1]],[C[0],y1,C[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]]);if(!skip.includes('b'))face(ms.b,[[A[0],y0,A[1]],[B[0],y0,B[1]],[C[0],y0,C[1]],[D[0],y0,D[1]]])}
 const box=(m,x0,z0,x1,z1,y0,y1,skip)=>obox(m,(x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0),Math.abs(z1-z0),0,Math.min(y0,y1),Math.max(y0,y1),skip);
 // a box along the plan segment a -> b: t thick, centred on it
 const run=(m,a,b,t,y0,y1,skip)=>obox(m,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1]),t,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),y0,y1,skip);
 const area=p=>p.reduce((a,q,i)=>{const r=p[(i+1)%p.length];return a+q[0]*r[1]-r[0]*q[1]},0);
 // a simple polygon [[x,z] ...] cut into triangles (ears)
 function ears(p){const idx=[...p.keys()],T_=[];if(area(p)<0)idx.reverse();const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),inT=(q,a,b,c)=>cr(a,b,q)>-1e-9&&cr(b,c,q)>-1e-9&&cr(c,a,q)>-1e-9;
  let g_=0;while(idx.length>3&&g_++<9000){let ok=false;for(let i=0;i<idx.length;i++){const n=idx.length,ia=idx[(i+n-1)%n],ib=idx[i],ic=idx[(i+1)%n],a=p[ia],b=p[ib],c=p[ic];if(cr(a,b,c)<=1e-9)continue;
    if(idx.some(j=>j!=ia&&j!=ib&&j!=ic&&inT(p[j],a,b,c)))continue;T_.push([ia,ib,ic]);idx.splice(i,1);ok=true;break}if(!ok)break}
  if(idx.length==3)T_.push(idx.slice());return T_}
 // a level (or yf-shaped) polygon facing up / down
 function flat(m,pts,y,upw,yf){for(const t of ears(pts)){const q=t.map(i=>[pts[i][0],yf?yf(pts[i][0],pts[i][1]):y,pts[i][1]]);(upw===false?down:up)(m,q)}}
 // a prism over a polygon: its sides outward, its top (o.top:false none), o.bottom its underside
 function prism(m,pts,y0,y1,o){o=o||{};const ms=three(m),n=pts.length,A=area(pts);
  if(o.sides!==false)for(let i=0;i<n;i++){let p=pts[i],q=pts[(i+1)%n];if(A>0){const t=p;p=q;q=t}face(ms.s,[[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]])}
  if(o.top!==false)flat(ms.t,pts,y1,true);if(o.bottom)flat(ms.b,pts,y0,false)}
 // any three.js geometry, placed
 function geo(m,g_,x,y,z,ry,sx,sy,sz,rx,rz){const o=new T.Mesh(g_,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.scale.set(sx||1,sy||sx||1,sz||sx||1);o.updateMatrix();
  const gg=(g_.index?g_.toNonIndexed():g_.clone()).applyMatrix4(o.matrix),p=gg.attributes.position.array,nn=gg.attributes.normal.array,uu=gg.attributes.uv,b=bin(m),i0=b.P.length/3,n=p.length/3;
  for(let i=0;i<p.length;i++){b.P.push(p[i]);b.N.push(nn[i])}for(let i=0;i<n;i++){b.U.push(uu?uu.getX(i):0,uu?uu.getY(i):0);b.I.push(i0+i)}gg.dispose()}
 function flush(parent,tag){const out=[];let tris=0;for(const b of bins.values()){if(!b.I.length)continue;const G=new T.BufferGeometry(),nv=b.P.length/3;
   G.setAttribute('position',new T.BufferAttribute(new Float32Array(b.P),3));G.setAttribute('normal',new T.BufferAttribute(new Float32Array(b.N),3));G.setAttribute('uv',new T.BufferAttribute(new Float32Array(b.U),2));
   G.setIndex(new T.BufferAttribute(nv>65535?new Uint32Array(b.I):new Uint16Array(b.I),1));G.computeBoundingSphere();const k=new T.Mesh(G,b.m);if(b.m.transparent)k.renderOrder=2;k.userData.site=tag;parent.add(k);out.push(k);tris+=b.I.length/3}
  bins=new Map();out.tris=tris;return out}
 // cut a polygon to the rectangle (Sutherland - Hodgman)
 function clip(p,x0,z0,x1,z1){for(const [ax,k,lim] of [[0,1,x0],[0,-1,x1],[1,1,z0],[1,-1,z1]]){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=k*(a[ax]-lim),db=k*(b[ax]-lim);
    if(da>=0)o.push(a);if((da>=0)!=(db>=0)){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}p=o;if(p.length<3)return[]}return p}
 // ... or to one side of a line: keep where f(x, z) >= 0 (f linear)
 function clipF(p,f){const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],da=f(a[0],a[1]),db=f(b[0],b[1]);if(da>=0)o.push(a);if((da>=0)!=(db>=0)){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o.length<3?[]:o}
 return{face,up,down,obox,box,run,flat,prism,geo,flush,clip,clipF,ears,area}})();

const PLAZA=(()=>{const M=MAT,Y1=BASE.Y1,Y2=BASE.Y2,E=el=>el-302,g=new T.Group();g.userData.storey='site';scn.add(g);
 const c1=WH+BASE.DG-.18,cs=WH+BASE.DC+.05,SW=cs+12.5,CF=WH+3.83,TX_=T2_AT.x,TZ_=T2_AT.z,rad=PI/180,TA=8*3600+46*60+40;
 // ---- the lie of the land
 const SQ={x0:CF+1,x1:485.4,z0:-135,z1:TZ_-CF-1,cx:SITE.x(9746),cz:SITE.z(4792)},R0=68.7,EL0=E(329.6),BW=2.9,RC=63.2;       // the square; the drain's ring and level; the border; the inner court's edge
 const xWn=z=>-209.3+(z+105.9)*.3329,xWs=z=>-67.3+(z-280.6)*.3194;                 // West Street's wall lines, north and south of 1 WTC (the plan's linework: 18.4 / 17.7 degrees off the grid)
 const HE=[280.6,398];                                                                // the hotel's West Street entrance: this stretch of the wall is its glass front (39_hotel.js)
 const cl=v=>Math.min(1,Math.max(0,v)),VP=[[-260,310],[68,307.4],[200,309],[265,310],[352,312],[410,313.2],[740,327]],hV=x=>{let i=0;while(i<VP.length-2&&x>VP[i+1][0])i++;const a=VP[i],b=VP[i+1],t=cl((x-a[0])/(b[0]-a[0]));return a[1]+(b[1]-a[1])*t-302},   /* (Vesey Street: the curb's levels on A-WP-1 / the Vesey sheets as far as 5 WTC; GENERALIZED on to Church Street) */
 hL=x=>8+17.2*cl((x-340)/325),YCH=E(327.2);   // GENERALIZED: Vesey and Liberty Streets' walks rise evenly from West Street (El 310) to Church Street (El 327, A-WP-6)
 const dish=(x,z)=>{const dx=x-SQ.cx,dz=z-SQ.cz,r=Math.hypot(dx,dz);if(r<=R0)return EL0;const tx=dx>0?(SQ.x1-SQ.cx)/dx:dx<0?(SQ.x0-SQ.cx)/dx:1e9,tz=dz>0?(SQ.z1-SQ.cz)/dz:dz<0?(SQ.z0-SQ.cz)/dz:1e9;
  return EL0+(Y2-EL0)*Math.min(1,(r-R0)/(r*Math.min(tx,tz)-R0))};                    // from the border's level down to the drain's, evenly along each ray
 const CT={x0:SQ.x1,x1:607.3,z0:-15,z1:157,xa:491.5,xb:501.2,xc:598.9,za:26.1,zb:117,y:E(329.75),px:[540,557.5],pz:[54.6,88.5]};   // the Church Street court (A-WP-6)
 const court=(x,z)=>{if(x<CT.x0||x>CT.x1||z<CT.z0||z>CT.z1)return null;if(z<CT.za||z>CT.zb)return Y2+(YCH-Y2)*(x-CT.x0)/(CT.x1-CT.x0);   // the ramps along the buildings
  if(x<CT.xa)return Y2;if(x<CT.xb)return Y2-(Y2-CT.y)*Math.ceil((x-CT.xa)/((CT.xb-CT.xa)/5))/5;if(x<CT.xc)return CT.y;return CT.y-(CT.y-YCH)*Math.ceil((x-CT.xc)/((CT.x1-CT.xc)/5))/5};
 // the deck at El 332 outside the square: rectangles [x0, z0, x1, z1, cut] -- cut 'n' / 's': by West Street's wall line.  Left open: 1 WTC's and 2 WTC's stair
 // trenches, the towers, the square, the court; the street sides of 4 and 5 WTC's arcades stand on the walks
 // the north edge by 5 WTC (A-WP sheets, the user: "the northern section of plaza/wall ... continuing to 5wtc and adding the vesey escalator"): the wall turns
 // off Vesey Street on the diagonal (N 5179.50 W 9865.00) to the head of stair PL-7 under 5 WTC's north arcade; the stair and the escalators (added later) go
 // down east along the building to the walk
 const VA=[200.5,-378],VB=[300.6,-330.2],VX1=366,VZ0=-330.2,VZ1=-315,VE=-321.2,diag=(x,z)=>(VB[0]-VA[0])*(z-VA[1])-(VB[1]-VA[1])*(x-VA[0]),CUT={n:(x,z)=>x-xWn(z),s:(x,z)=>x-xWs(z),v:diag};
 const RD=[[-300,-378,230.5,-135,'nv'],[230.5,-378,VB[0],-315,'v'],[-225,-135,SQ.x0,-SW,'n'],[-20,-SW,SQ.x0,-c1],[c1,-c1,SQ.x0,c1],[-20,c1,SQ.x0,SW],[-125,SW,SQ.x0,SQ.z1,'s'],[-125,SQ.z1,TX_-c1,357,'s'],[-125,357,TX_-SW,473,'s'],
  [TX_-c1,SQ.z1,TX_+c1,TZ_-c1],[230.5,-315,425.4,-135],[425.4,-285,635.4,-165],[395.4,-165,SQ.x1,-135],[SQ.x1,-165,605.4,-15],                     // (5 WTC: its floor at the plaza's level, its arcades on the plaza's sides)
  [SQ.x1,157,605.4,SQ.z1],[TX_+c1,SQ.z1,605.4,306.9],[TX_+c1,306.9,665.4,357],[TX_+SW,357,665.4,426.9],[TX_+SW,426.9,515.4,445],[350.5,445,515.4,456.9]];   // (4 WTC likewise)
 const inSq=(x,z)=>x>SQ.x0&&x<SQ.x1&&z>SQ.z0&&z<SQ.z1,inDeck=(x,z)=>RD.some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]&&[...(r[4]||'')].every(k=>CUT[k](x,z)>=0));
 const zN=x=>x<VA[0]?-378:x<VB[0]?VA[1]+(x-VA[0])*(VB[1]-VA[1])/(VB[0]-VA[0]):x<425.4?-315:-285,xE=z=>z<-165?635.4:z<-15?605.4:z<157?CT.x1:z<306.9?605.4:665.4,zS=x=>x<350.5?(x<TX_-SW?473:445):x<515.4?456.9:426.9;
 function street(x,z){if(x<-345||x>740||z<-425||z>520)return -Infinity;if(z<-SW&&x<xWn(Math.max(z,-378)))return z<-378?hV(x):8;if(z>SW&&x<xWs(Math.min(z,473)))return 8;
  if(z<zN(x))return hV(x);if(z>zS(x)&&x>xWs(473))return hL(x);if(x>xE(z)&&z>=-285&&z<=426.9)return YCH;return -Infinity}
 const sq=(x,z)=>{const r=Math.hypot(x-SQ.cx,z-SQ.cz);return r<RC?EL0-1:r<RC+1?EL0-.5:dish(x,z)};                             // two risers down into the fountain's court
 // stair PL-7 (four flights of ten 6" risers on 1'-0" treads, 6' landings) on the building's side; the two escalators (30 degrees, landings at each end) beside it
 const YBV=hV(358.6),YBE=hV(342),ER=(Y2-YBE)/Math.tan(PI/6),EX0=VB[0]+4.4,EX1=EX0+ER;
 const stairY=x=>{let t=x-VB[0],y=Y2;const h=(Y2-YBV)/40;for(let f=0;f<4;f++){if(t<10)return y-Math.min(10,Math.ceil(t))*h;t-=10;y-=10*h;if(f<3){if(t<6)return y;t-=6}}return YBV};
 const escY=x=>x<EX0?Y2:x<EX1?Y2-(x-EX0)*Math.tan(PI/6):YBE;
 const vesey=(x,z)=>x>=VB[0]&&x<=VX1&&z>=VZ0&&z<VZ1-.4?(z<VE?(x<EX1+4.6?escY(x):hV(x)):(x<VB[0]+58?stairY(x):hV(x))):null;
 const ground=(x,z)=>{if(inSq(x,z))return sq(x,z);const c=court(x,z);if(c!=null)return c;const v=vesey(x,z);return v!=null?v:street(x,z)};
 const level=(x,z)=>inSq(x,z)?sq(x,z):(c=>c!=null?c:inDeck(x,z)?Y2:(v=>v!=null?v:street(x,z))(vesey(x,z)))(court(x,z));                                   // what a thing standing at (x, z) stands on
 SITEG=ground;
 // ---- materials
 const pav=(b,s)=>TX.paint(256,256,(u,v,x,y)=>{const row=Math.floor(v*2),uu=u*3+(row&1)*.5,fu=uu%1,fv=(v*2)%1,j=fu<.014||fv<.02?-24:0,t=(TX.hash(Math.floor(uu),row,s)-.5)*13,n=(TX.fbm(u*36,v*36,36,2,s)-.5)*16+(TX.hash(x,y,s+1)-.5)*10;return[b[0]+t+n+j,b[1]+t+n+j,b[2]+t*.9+n+j]});
 const GA=mat('siteGranA',0xffffff,pav([178,168,162],3),6),GA2=mat('siteGranA2',0xffffff,pav([158,146,141],5),6),GB=mat('siteGranB',0xffffff,pav([124,104,99],7),6),
  AGG=mat('siteAggregate',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const j=u<.012||v<.012?-30:0,n=(TX.fbm(u*9,v*9,9,3,31)-.5)*14+(TX.hash(x,y,32)-.5)*26+(TX.hash(x>>1,y>>1,33)<.1?-22:0);return[166+n+j,158+n+j,144+n+j]}),9),
  STL=mat('siteStoneLight',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const j=u<.008||(v*2)%1<.016?-34:0,b=(TX.fbm(u*3,v*14,3,4,41)-.5)*12+(TX.hash(x,y,42)-.5)*5+(TX.hash(Math.floor(v*2),0,43)-.5)*8;return[216+b+j,208+b+j,190+b*.8+j]}),5),
  BG=mat('siteBlackGranite',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const n=(TX.hash(x,y,51)-.5)*18+(TX.hash(x>>1,y>>1,52)<.12?16:0);return[30+n,32+n,34+n]}),3),
  EMP=M.emperador,WALK=BASE.WALK,STONE=BASE.STONE,DK=mat('siteBronze',0x2b2723),AL=M.alum,WH_=mat('siteWhite',0xe9e8e2),SOIL=M.soil,
  GRN=[mat('siteHedge',0x36562e),M.shrubB||mat('shrubB',0x46693a),M.shrubA||mat('shrubA',0x34552c)],FLW=[mat('siteFlowerR',0xb8323a),mat('siteFlowerY',0xd9b63a),M.azalea||mat('azalea',0xc8607e)],TRK=M.trunk||mat('trunk',0x5a4634),LEAF=M.treeLeaf||mat('treeLeaf',0x4f7a3a),
  WOOD=mat('siteBench',0xffffff,TX.wood(128,[122,62,44]),3),BRZ=mat('siteBronzeBall',0xa8823f),SS=mat('siteStainless',0xffffff,TX.milled(128,[196,198,200],false),4),GRATE=mat('siteGrate',0x4a4a46),
  TUB=mat('siteTub',0xffffff,TX.paint(64,64,(u,v,x,y)=>{const n=(TX.hash(x,y,61)-.5)*34;return[190+n,184+n,170+n]}),2),CHAIR=mat('siteChair',0x5a2f25),BLK=M.handleBlack,SCRIM=mat('siteScrim',0x8f969c),BLUE=mat('siteScrimBlue',0x2c5fa8),
  KGRN=mat('siteKiosk',0x3f7f86),WATER=M.water,FOAM=mat('siteFoam',0xf4fbff,null,4,{vertexColors:false,transparent:true,opacity:.7,depthWrite:false}),RED=mat('siteRedGranite',0x8a3f32),BRN=mat('sitePylonBrown',0x5b3a26);
 const PP={poles:[],planters:[],pylons:{},art:{},benches:0,chairs:0,trees:0};   /* (what was placed, for the QA; P is the player) */
 const ph=(x0,z0,x1,z1,y0,y1,tag)=>W.addPhys((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2,Math.abs(z1-z0)/2,0,y0,y1,tag||'wall');
 const dir=b=>[Math.sin(b*rad),-Math.cos(b*rad)],at=(b,r)=>{const d=dir(b);return[SQ.cx+d[0]*r,SQ.cz+d[1]*r]};                 // a bearing from north, clockwise
 // an annular sector about the fountain's centre, facing up; a vertical band on a radius
 const ann=(m,r0,r1,y,b0,b1,n)=>{for(let i=0;i<n;i++){const a=b0+(b1-b0)*i/n,b=b0+(b1-b0)*(i+1)/n,p=at(a,r0),q=at(b,r0),r_=at(b,r1),s=at(a,r1),ua=a*rad*(r0+r1)/2,ub=b*rad*(r0+r1)/2;
   SB.up(m,[[p[0],y,p[1]],[q[0],y,q[1]],[r_[0],y,r_[1]],[s[0],y,s[1]]],[[ua,r0],[ub,r0],[ub,r1],[ua,r1]])}};
 const band=(m,r,y0,y1,b0,b1,n,inw)=>{for(let i=0;i<n;i++){const a=b0+(b1-b0)*i/n,b=b0+(b1-b0)*(i+1)/n,p=at(inw?b:a,r),q=at(inw?a:b,r);SB.face(m,[[q[0],y0,q[1]],[p[0],y0,p[1]],[p[0],y1,p[1]],[q[0],y1,q[1]]])}};
 // a planting: a tree (trunk, three crowns), a shrub, a round tub of flowers
 const ICO=new T.IcosahedronGeometry(1,1),CYL=(r,h,n)=>new T.CylinderGeometry(r,r,h,n||10);
 const tree=(x,z,y,h,k)=>{h=h||16;SB.geo(TRK,CYL(.3,h*.55,7),x,y+h*.275,z);const r=h*.24;SB.geo(LEAF,ICO,x,y+h*.72,z,k,r*1.25,r,r*1.25);SB.geo(GRN[1],ICO,x+r*.5,y+h*.6,z+r*.3,k+1,r*.8,r*.7,r*.8);SB.geo(LEAF,ICO,x-r*.45,y+h*.62,z-r*.4,k+2,r*.85,r*.7,r*.85);PP.trees++;ph(x-.4,z-.4,x+.4,z+.4,y,y+h*.5,'tree')};
 const TUBG=new T.CylinderGeometry(2.6,1.9,2.2,20),tub=(x,z,y,k,tr)=>{SB.geo(TUB,TUBG,x,y+1.1,z);SB.geo(SOIL,CYL(2.35,.06,16),x,y+2.14,z);if(tr)tree(x,z,y+2,11,k);else{SB.geo(GRN[k%3],ICO,x,y+2.6,z,k,1.7,.9,1.7);for(let j=0;j<8;j++){const a=j*.785+k;SB.geo(FLW[(j+k)%3],ICO,x+Math.cos(a)*1.75,y+2.3,z+Math.sin(a)*1.75,j,.42,.3,.42)}}
   W.addPhys(x,z,2.3,2.3,0,y,y+2.3,'planter')};
 // a raised planter (A-WP-7 C: a stone curb 1'-6" high), hedged, with trees
 const planter=(x0,z0,x1,z1,y,nt)=>{y=y==null?Y2:y;SB.box({s:STONE,t:STONE},x0,z0,x1,z1,y,y+1.5,'b');SB.box(SOIL,x0+1,z0+1,x1-1,z1-1,y+1.5,y+1.52,'bnsew');SB.box(GRN[0],x0+1.6,z0+1.6,x1-1.6,z1-1.6,y+1.5,y+3.1,'b');ph(x0,z0,x1,z1,y,y+3,'planter');PP.planters.push([x0,z0,x1,z1]);
   const L=Math.max(x1-x0,z1-z0),n=nt==null?Math.max(1,Math.round(L/26)):nt;for(let i=0;i<n;i++){const t=(i+.5)/n;tree(x1-x0>z1-z0?x0+(x1-x0)*t:(x0+x1)/2,x1-x0>z1-z0?(z0+z1)/2:z0+(z1-z0)*t,y+1.5,17+(i%3)*2,i)}};
 // ---- the deck, the square, the court
 function deck(){for(const r of RD){let p=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]];for(const k of r[4]||'')p=p.length?SB.clipF(p,CUT[k]):p;if(p.length)SB.flat(AGG,p,Y2,true);
   if(!r[4])ph(r[0],r[1],r[2],r[3],Y2-2,Y2,'floor');else{const nx=Math.ceil((r[2]-r[0])/6),nz=Math.ceil((r[3]-r[1])/6);   // (cut by a wall's line: stood on only inside it -- in 6' cells)
    for(let j=0;j<nz;j++){let i0=-1;for(let i=0;i<=nx;i++){const x=r[0]+(r[2]-r[0])*(i+.5)/nx,z=r[1]+(r[3]-r[1])*(j+.5)/nz,ok=i<nx&&[...r[4]].every(k=>CUT[k](x,z)>=0);
     if(ok&&i0<0)i0=i;if(!ok&&i0>=0){ph(r[0]+(r[2]-r[0])*i0/nx,r[1]+(r[3]-r[1])*j/nz,r[0]+(r[2]-r[0])*i/nx,r[1]+(r[3]-r[1])*(j+1)/nz,Y2-2,Y2,'floor');i0=-1}}}}}}
 function square(){const x0=SQ.x0+BW,x1=SQ.x1-BW,z0=SQ.z0+BW,z1=SQ.z1-BW,T5=Math.tan(5*rad),C5=Math.cos(5*rad),DS=15+1/12,A=[GA,GA2];let nf=0;
  const put=(m,pl,uv0)=>{const q=SB.clip(pl,x0,z0,x1,z1);if(q.length<3)return;SB.up(m,q.map(p=>[p[0],dish(p[0],p[1]),p[1]]),q.map(p=>uv0(p[0],p[1])));nf++};
  for(let k=0;k<36;k++){const bc=7+10*k,d=dir(bc),e=[-d[1],d[0]],uv=(x,z)=>[(x-SQ.cx)*e[0]+(z-SQ.cz)*e[1],(x-SQ.cx)*d[0]+(z-SQ.cz)*d[1]],pt=(s,t)=>[SQ.cx+d[0]*s+e[0]*t,SQ.cz+d[1]*s+e[1]*t];
   for(let i=0;R0+i*DS<330;i++){const s0=R0+i*DS,s1=s0+DS,h0=s0*T5-1/C5,h1=s1*T5-1/C5,m=A[(i+k)&1];for(const sd of [-1,1])put(m,[pt(s0,0),pt(s1,0),pt(s1,sd*h1),pt(s0,sd*h0)],uv)}   // the field, in two halves about the sector's middle joint
   const br=2+10*k,dr=dir(br),er=[-dr[1],dr[0]],uvr=(x,z)=>[(x-SQ.cx)*er[0]+(z-SQ.cz)*er[1],(x-SQ.cx)*dr[0]+(z-SQ.cz)*dr[1]],pr=(s,t)=>[SQ.cx+dr[0]*s+er[0]*t,SQ.cz+dr[1]*s+er[1]*t];
   for(let i=0;R0+i*DS<330;i++){const s0=R0+i*DS,s1=s0+DS;put(GB,[pr(s0,-1),pr(s1,-1),pr(s1,1),pr(s0,1)],uvr)}}                                                           // the ray
  for(const r of [[SQ.x0,SQ.z0,SQ.x0+BW,SQ.z1],[SQ.x1-BW,SQ.z0,SQ.x1,SQ.z1],[x0,SQ.z0,x1,z0],[x0,z1,x1,SQ.z1]])SB.flat(GB,[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],Y2,true);      // the border
  // round the fountain: the paving to the planters, two risers down into the court, the court, the gutter, the platform
  ann(GB,RC+1,R0,EL0,0,360,72);band(STONE,RC+1,EL0-.5,EL0,0,360,72,true);ann(GA2,RC,RC+1,EL0-.5,0,360,72);band(STONE,RC,EL0-1,EL0-.5,0,360,72,true);ann(GA,43.2,RC,EL0-1,0,360,72);ann(GRATE,41.1,43.2,EL0-1.02,0,360,72);
  const yc=EL0-1,yp=yc+2;SB.geo(BG,new T.LatheGeometry([[41.2,yc-.2],[41.2,yp-.75],[40.9,yp-.22],[40.1,yp],[8,yp+.05],[6.6,yp+.05]].map(q=>new T.Vector2(q[0],q[1])),72),SQ.cx,0,SQ.cz);
  for(let i=0;i<8;i++)W.addPhys(SQ.cx,SQ.cz,41.2,17.07,i*PI/8,yc-1,yp,'fountain');                                                                                            // (sixteen sides: nobody walks onto the platform)
  // the work that stood here is not reproduced: a plain bronze ball on a black drum, as high as it stood (25' over the platform)
  SB.geo(BG,new T.CylinderGeometry(3.4,5.6,6.4,28),SQ.cx,yp+3.2,SQ.cz);SB.geo(BRZ,new T.SphereGeometry(9.4,40,26),SQ.cx,yp+6.2+9.2,SQ.cz);PP.art.fountain={x:SQ.cx,z:SQ.cz,top:yp+6.2+18.6,standIn:true};
  // the nine planters with seating, a pole behind each; movable benches inside the ring, tubs of flowers outside it (the photographs)
  for(let k=0;k<9;k++){const bc=37+40*k,a0=bc-15.3,a1=bc+15.3,yt=EL0+1.5;band(BG,67.1,EL0,yt,a0,a1,8);band(BG,62.2,EL0-1,yt,a0,a1,8,true);ann(BG,65.6,67.1,yt,a0,a1,8);ann(BG,62.2,62.9,yt,a0,a1,8);ann(SOIL,62.9,65.6,yt-.2,a0,a1,8);
   band(GRN[0],65.2,yt-.2,yt+1.3,a0+.4,a1-.4,8);band(GRN[0],63.3,yt-.2,yt+1.3,a0+.4,a1-.4,8,true);ann(GRN[0],63.3,65.2,yt+1.3,a0+.4,a1-.4,8);
   for(const a of [a0,a1]){const p=at(a,62.2),q=at(a,67.1),en=a==a0;SB.face(BG,en?[[p[0],EL0-1,p[1]],[q[0],EL0-1,q[1]],[q[0],yt,q[1]],[p[0],yt,p[1]]]:[[q[0],EL0-1,q[1]],[p[0],EL0-1,p[1]],[p[0],yt,p[1]],[q[0],yt,q[1]]])}
   for(let j=0;j<5;j++){const c=at(a0+(j+.5)*6.12,64.65);W.addPhys(c[0],c[1],3.5,2.5,-(a0+(j+.5)*6.12)*rad,EL0-1,yt+1.3,'planter')}
   for(let j=0;j<7;j++){const f=at(a0+2.6+j*4.2,64.25);SB.geo(FLW[(j+k)%3],ICO,f[0],yt+1.35,f[1],j,.55,.3,.55)}
   const pp=at(bc,89.5),yp_=dish(pp[0],pp[1]);pole(pp[0],pp[1],yp_,k);
   for(const o of [-9,9]){const b=at(bc+o,52);bench(b[0],b[1],EL0-1,-(bc+o)*rad)}for(const o of [-12,12]){const t=at(bc+o,78);tub(t[0],t[1],dish(t[0],t[1]),k+(o>0?1:0))}}
  return nf}
 // a plaza light pole (1998 A-1 / A-2: EXIST. LIGHT POLE #1 ... #9 on manhole covers): GENERALIZED from the photographs -- a slim dark pole, a square lamp head
 function pole(x,z,y,k){SB.geo(DK,new T.CylinderGeometry(.22,.38,32,10),x,y+16,z);SB.geo(DK,CYL(.7,.5,10),x,y+.25,z);SB.box(DK,x-1.3,z-1.3,x+1.3,z+1.3,y+32,y+33.2);SB.box(WH_,x-1.1,z-1.1,x+1.1,z+1.1,y+31.9,y+32,'tnsew');SB.box(GRATE,x-1,z-1,x+1,z+1,y,y+.04,'b');
  W.addPhys(x,z,.45,.45,0,y,y+12,'pole');PP.poles.push([x,z])}
 // a movable bench (the user: there on the day): red-brown slats on two dark legs
 function bench(x,z,y,ry){const c=Math.cos(ry),s=Math.sin(ry);for(const o of [-.55,0,.55])SB.obox(WOOD,x+o*s,z+o*c,6,.42,ry,y+1.3,y+1.46);for(const e of [-2.3,2.3])SB.obox(BLK,x+e*c,z-e*s,.25,1.5,ry,y,y+1.3,'tb');W.addPhys(x,z,3,.8,ry,y,y+1.46,'bench');PP.benches++}
 function courtyard(){const y=CT.y,q=(x0,z0,x1,z1,yy,m)=>SB.flat(m||AGG,[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],yy,true);
  q(CT.x0,CT.za,CT.xa,CT.zb,Y2);q(CT.xb,CT.za,CT.xc,CT.zb,y);q(CT.xb+18,CT.za+34,CT.xc-18,CT.zb-8,y+.012,GA);                         // the head of the west steps; the court; its field of stone pavers (A-WP-6)
  for(let i=0;i<5;i++){const w=(CT.xb-CT.xa)/5,h=(Y2-y)/5,x=CT.xa+i*w;SB.box(STONE,x,CT.za,x+w,CT.zb,y-.5,Y2-(i+1)*h,'bns');const w2=(CT.x1-CT.xc)/5,h2=(y-YCH)/5,x2=CT.xc+i*w2;SB.box(STONE,x2,CT.za,x2+w2,CT.zb,YCH-.5,y-(i+1)*h2,'bns')}
  for(const [za,zb] of [[CT.z0,CT.za],[CT.zb,CT.z1]])SB.flat(AGG,[[CT.x0,za],[CT.x1,za],[CT.x1,zb],[CT.x0,zb]],0,true,(x,z)=>Y2+(YCH-Y2)*(x-CT.x0)/(CT.x1-CT.x0));         // the ramps along 5 and 4 WTC
  for(const [x0,x1] of [[488.5,539.3],[558.4,609.2]])for(const [z0,z1] of [[13.7,26.1],[117,129.9]]){const yb=Math.min(ground(x0,(z0+z1)/2-14*Math.sign(71-z0)),ground(x1,(z0+z1)/2-14*Math.sign(71-z0)));
    SB.box({s:STONE,t:STONE},x0,z0,x1,z1,yb-.3,Y2+1.5,'b');SB.box(GRN[0],x0+1.6,z0+1.6,x1-1.6,z1-1.6,Y2+1.5,Y2+3,'b');ph(x0,z0,x1,z1,yb-1,Y2+3,'planter');PP.planters.push([x0,z0,x1,z1]);for(const t of [.25,.75])tree(x0+(x1-x0)*t,(z0+z1)/2,Y2+1.5,18,x0+t)}
  for(const z of [CT.za+16,CT.zb-16])for(const [xa,xb,ya,yb] of [[CT.xa,CT.xb,Y2,y],[CT.xc,CT.x1,y,YCH]]){SB.run(SS,[xa-.6,z],[xb+.6,z],.12,(ya+yb)/2+2.75,(ya+yb)/2+2.9);for(const x of [xa,xb])SB.box(SS,x-.06,z-.06,x+.06,z+.06,x==xa?ya:yb,(ya+yb)/2+2.75);W.addPhys((xa+xb)/2,z,(xb-xa)/2,.1,0,yb,ya+3,'guard')}   // a stainless handrail on each flight
  // the stone base (A-WP-6: STONE BASE FOR ... SCULPTURE, 16'-4 3/4" x 32'-8 3/4"); the work is not reproduced: a plain black granite block of its bulk
  SB.box(BG,CT.px[0],CT.pz[0],CT.px[1],CT.pz[1],y,y+2.2,'b');SB.box(BG,CT.px[0]+2.6,CT.pz[0]+3.5,CT.px[1]-2.6,CT.pz[1]-3.5,y+2.2,y+11.5,'b');ph(CT.px[0],CT.pz[0],CT.px[1],CT.pz[1],y,y+11.5,'art');PP.art.court={x:(CT.px[0]+CT.px[1])/2,z:(CT.pz[0]+CT.pz[1])/2,top:y+11.5,standIn:true};
  // the flag poles at the entrance (the photographs of Church Street): three
  for(const z of [44,71.5,99]){const x=CT.x1+5;SB.geo(AL,new T.CylinderGeometry(.16,.34,52,10),x,YCH+26,z);SB.geo(AL,new T.SphereGeometry(.4,10,8),x,YCH+52.3,z);SB.face(FLAG[z==71.5?0:1],[[x+.2,YCH+42.5,z],[x+9.2,YCH+42.5,z+.3],[x+9.2,YCH+48.5,z+.3],[x+.2,YCH+48.5,z]],[[0,0],[4,0],[4,4],[0,4]]);
   SB.face(FLAG[z==71.5?0:1],[[x+9.2,YCH+42.5,z+.3],[x+.2,YCH+42.5,z],[x+.2,YCH+48.5,z],[x+9.2,YCH+48.5,z+.3]],[[4,0],[0,0],[0,4],[4,4]]);W.addPhys(x,z,.4,.4,0,YCH,YCH+10,'pole')}}
 const FLAG=[texMat('siteFlagUS',canvasTex(256,128,(c,w,h)=>{for(let i=0;i<13;i++){c.fillStyle=i&1?'#f4f2ee':'#b22234';c.fillRect(0,i*h/13,w,h/13+1)}c.fillStyle='#2b3a73';c.fillRect(0,0,w*.42,h*7/13);c.fillStyle='#f4f2ee';for(let r=0;r<5;r++)for(let k=0;k<6;k++)c.fillRect(w*.035+k*w*.066,h*.035+r*h*.1,3,3)})),mat('siteFlagBlue',0x1f3f8a)];
 // ---- the edges: the walls that hold the plaza up over the streets, their railings; the walks
 function wall(a,b,m,yb,rl){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L,o=.5;   // the wall's face on a -> b, its body to the left of it (the deck's side)
   const p=[a[0]-nx*o,a[1]-nz*o],q=[b[0]-nx*o,b[1]-nz*o];SB.run({s:m,t:STONE},p,q,1,yb-1,Y2,'b');W.addPhys((p[0]+q[0])/2,(p[1]+q[1])/2,L/2,.5,Math.atan2(-(q[1]-p[1]),q[0]-p[0]),yb-1,Y2,'wall');if(rl!==false)BASE.rail(p[0],p[1],q[0],q[1])}
 function edges(){const zb0=-175,zb1=-141;                                                                                                            // (the North Bridge crosses the wall between these: 39_hotel.js)
  wall([xWn(zb0),zb0],[xWn(-378),-378],STL,8);wall([xWn(-SW+1),-SW+1],[xWn(zb1),zb1],STL,8);wall([xWn(zb1),zb1],[xWn(zb0),zb0],STL,8,false);           // West Street north of 1 WTC: 6 WTC's wall in the light stone (the photographs)
  wall([xWn(-378),-378],VA,STL,hV(68)-1);wall(VA,VB,STL,hV(VA[0]));                                                                                                          // Vesey Street
  wall([-108,-SW+1],[xWn(-SW),-SW+1],EMP,8);wall([xWs(SW),SW-1],[-108,SW-1],EMP,8);                                                         // each side of 1 WTC's forecourt: the stairs' walls carried on to West Street
  wall([xWs(HE[0]),HE[0]],[xWs(SW),SW],EMP,8);wall([xWs(473),473],[xWs(HE[1]),HE[1]],EMP,8,false);wall([TX_-SW,473],[xWs(473),473],EMP,8);wall([TX_-SW,445],[TX_-SW,473],EMP,8);                         // West Street south of 1 WTC (the hotel's base: its planter is the hotel's); Liberty Street; beside 2 WTC's stair
  wall([350.5,445],[TX_+SW,445],EMP,8);                                                                                                               // the head of Liberty Street between 2 WTC's stair and 4 WTC
  vesey_();
  // the walks: West Street's two, Vesey, Church, Liberty -- plain (the streets come later)
  const fl=(p,yf)=>SB.flat(WALK,p,0,true,yf),R=(x0,z0,x1,z1,yf)=>fl([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],yf);
  fl([[xWn(-378)-26,-378],[xWn(-378),-378],[xWn(-SW),-SW],[xWn(-SW)-26,-SW]],()=>8);fl([[xWs(SW)-26,SW],[xWs(SW),SW],[xWs(473),473],[xWs(473)-26,473]],()=>8);
  for(const [a,b] of [[-326,-240],[-240,VA[0]]])R(a,-404,b,-378,x=>hV(x));fl([[VA[0],-404],[VB[0],-404],VB,VA],x=>hV(x));for(const [a,b,z] of [[VB[0],425.4,VZ0],[425.4,650,-285],[650,722,-285]])R(a,-404,b,z,x=>hV(x));R(VX1,VZ0,425.4,VZ1,x=>hV(x));
  for(const [z0,z1,x] of [[-285,-165,635.4],[-165,-15,605.4],[-15,157,CT.x1],[157,306.9,605.4],[306.9,426.9,665.4]])R(x,z0,722,z1,()=>YCH);
  for(const [a,b,z] of [[xWs(473)-26,TX_-SW,473],[TX_-SW,340,445],[340,350.5,445],[350.5,515.4,456.9],[515.4,665,426.9],[665,722,426.9]])R(a,z,b,500,x=>hL(x));
  // trees along the walks (A-WP-1's circles; A-WP-7 B: sidewalk planters) -- GENERALIZED: every 30'
  for(let z=-270;z<=420;z+=30)if(z<-20||z>160)tree(700,z,YCH,20,z);for(let x=270;x<=640;x+=30)tree(x,-394,hV(x),20,x);for(let x=370;x<=660;x+=30)tree(x,490,hL(x),20,x)}
 // ---- stair PL-7 and the escalators down to Vesey Street (A-WP sheets; the concourse plan; the photograph: the stair against the building, two escalators beside it,
 // solid painted balustrades with black handrails).  STATIC, said to be: the escalators are not yet on ESC (19_esc.js builds the lobby's and sky lobby's units along z
 // between floors; these run along x between the plaza and the street) -- drawn standing, walked as a slope
 function vesey_(){const x0=VB[0],zS0=VE+.3,zS1=VZ1-.4,h=(Y2-YBV)/40;let x=x0,y=Y2;
  for(let f=0;f<4;f++){for(let i=0;i<10;i++){y-=h;SB.box(STONE,x,zS0,x+1,zS1,YBV-1,y,'bns');ph(x,zS0,x+1,zS1,YBV-1,y,'floor');x+=1}if(f<3){SB.box(STONE,x,zS0,x+6,zS1,YBV-1,y,'bns');ph(x,zS0,x+6,zS1,YBV-1,y,'floor');x+=6}}
  SB.box(STONE,x,zS0,VX1,zS1,YBV-1,hV(VX1),'bns');
  // the escalators: two units, a balustrade each side and between, the steps, the landings' plates
  const BAL=mat('siteEscBal',0x8f948c),HR=M.handleBlack,EW=4.3,steps=(za,zb)=>{for(let xx=EX0;xx<EX1;xx+=1.15){const yy=escY(xx);SB.box(GRATE,xx,za,xx+1.15,zb,yy-.66,yy,'b')}};
  for(let u=0;u<2;u++){const za=VZ0+.5+u*(EW+.3),zb=za+EW;steps(za+.55,zb-.55);SB.box(SS,VB[0],za+.4,EX0,zb-.4,Y2-.2,Y2+.02,'b');SB.box(SS,EX1,za+.4,EX1+4.6,zb-.4,YBE-.2,YBE+.02,'b')}
  for(let k=0;k<3;k++){const zc=VZ0+.5+k*(EW+.15);const pts=[[VB[0]-1.2,Y2],[EX0,Y2],[EX1,YBE],[EX1+5.8,YBE]];   // each balustrade: a solid panel 3'-4" over the steps' line, its ends rounded down
   for(let i=0;i+1<pts.length;i++){const [xa,ya]=pts[i],[xb,yb]=pts[i+1];for(const sd of [-1,1])SB.face(BAL,sd>0?[[xa,ya-.8,zc+.2],[xb,yb-.8,zc+.2],[xb,yb+3.3,zc+.2],[xa,ya+3.3,zc+.2]]:[[xb,yb-.8,zc-.2],[xa,ya-.8,zc-.2],[xa,ya+3.3,zc-.2],[xb,yb+3.3,zc-.2]]);
    SB.face(HR,[[xa,ya+3.3,zc+.22],[xb,yb+3.3,zc+.22],[xb,yb+3.3,zc-.22],[xa,ya+3.3,zc-.22]]);SB.face(HR,[[xa,ya+3.3,zc+.22],[xa,ya+3.55,zc+.22],[xb,yb+3.55,zc+.22],[xb,yb+3.3,zc+.22]].reverse());SB.face(HR,[[xa,ya+3.55,zc+.22],[xb,yb+3.55,zc+.22],[xb,yb+3.55,zc-.22],[xa,ya+3.55,zc-.22]].reverse().reverse());
    const n_=Math.max(1,Math.ceil(Math.abs(xb-xa)/5));for(let s_=0;s_<n_;s_++){const xm=xa+(xb-xa)*(s_+.5)/n_,ym=ya+(yb-ya)*(s_+.5)/n_;ph(xm-(xb-xa)/n_/2,zc-.25,xm+(xb-xa)/n_/2,zc+.25,ym-1,ym+3.5,'guard')}}
   for(const [xe,ye] of [[VB[0]-1.2,Y2],[EX1+5.8,YBE]])SB.box(BAL,xe-.7,zc-.2,xe+.7,zc+.2,ye-.8,ye+3.55)}   /* (the newels) */
  // the cheek on the street's side, its top 3'-6" over the walk's line as it falls; stone
  {const yy=x_=>x_<EX0?Y2:x_<EX1?escY(x_):YBE;const xs=[VB[0],EX0,EX1,VX1];for(let i=0;i+1<xs.length;i++){const a=xs[i],b=xs[i+1];SB.face(STL,[[b,hV(b)-1,VZ0-.6],[a,hV(a)-1,VZ0-.6],[a,yy(a)+3.5,VZ0-.6],[b,yy(b)+3.5,VZ0-.6]]);SB.face(STONE,[[a,yy(a)+3.5,VZ0-.6],[b,yy(b)+3.5,VZ0-.6],[b,yy(b)+3.5,VZ0],[a,yy(a)+3.5,VZ0]]);ph(a,VZ0-.6,b,VZ0,hV(a)-1,Math.max(yy(a),yy(b))+3.5,'wall')}}
  // the sidewalk planters (A-WP: PLANTER #13 - #15), a tree in each
  for(const xx of [350.1,380.5,410.5])tub(xx,-341,hV(xx),xx|0,true)}
 // ---- what stands on the plaza
 function furniture(){
  // the planters (the 1998 sheets' EXIST. PLANTER outlines; the user's layout for the two between 5 and 6 WTC; the hotel's two were "Planters Removed")
  planter(75,-182,180,-147);planter(75,-147,120,-142,0);planter(199,-301,230,-242);planter(199,-233,230,-148);planter(327,239,441,262);
  // the 1993 memorial stood here (the user: "south of 1, east of 3s northern section"); it is not reproduced: a plain round pool in black granite of its size, tubs of trees round it (the photographs)
  {const x=73,z=138,y=Y2;SB.geo(BG,new T.LatheGeometry([[15,y],[15,y+2.7],[14.7,y+2.9],[12.2,y+2.9],[12,y+2.6],[12,y+2.2]].map(q=>new T.Vector2(q[0],q[1])),48),x,0,z);SB.geo(BG,CYL(16.4,.5,48),x,y+.25,z);SB.geo(WATER,CYL(12,.04,40),x,y+2.4,z);
   for(let i=0;i<8;i++)W.addPhys(x,z,15,6.2,i*PI/8,y,y+2.9,'fountain');for(let i=0;i<8;i++){const a=i*PI/4+.4;tub(x+Math.cos(a)*27,z+Math.sin(a)*27,y,i,i%2==0)}PP.art.memorial={x,z,top:y+2.9,standIn:true}}
  // the stainless piece in the square's south-west (1998 A-2: EXIST. ... SCULPTURE TO REMAIN, its outline 10' x 28' turned 27 degrees) is not reproduced: a plain slab
  {const x=135.5,z=151,y=dish(x,z),ry=-63*rad;SB.obox(SS,x,z,26,3.2,ry,y,y+17);W.addPhys(x,z,13,1.6,ry,y,y+17,'art');PP.art.sw={x,z,top:y+17,standIn:true}}
  // the summer stage against 1 WTC's east face, its chairs (the user: "its against 1s east face"; the photographs: scaffold wings in grey scrim, a white roof) -- GENERALIZED
  {const x0=SQ.x0+4.5,x1=x0+36,z0=20,z1=80,y=Y2-.2,r=x1+4;   /* (south of the face's middle: 1 WTC's pylon stands clear beside its north wing, as the photograph p33 has them) */SB.box(BLK,x0,z0,x1,z1,y,y+5,'b');ph(x0,z0,x1,z1,y,y+5,'stage');
   for(const [x,z] of [[x0+1,z0-1],[x0+1,z1+1],[x1+1,z0-1],[x1+1,z1+1]]){SB.box(AL,x-1,z-1,x+1,z+1,y,y+33);ph(x-1,z-1,x+1,z+1,y,y+33,'stage')}
   for(const z of [z0-1,z1+1])SB.box(AL,x0,z-.6,x1+2,z+.6,y+31,y+33);for(const x of [x0+1,x1+1])SB.box(AL,x-.6,z0-1,x+.6,z1+1,y+31,y+33);
   const zm=(z0+z1)/2;for(const s of [-1,1]){const za=zm,zb=s<0?z0-4:z1+4;SB.up(WH_,[[x0-2,y+40,za],[r,y+40,za],[r,y+33.5,zb],[x0-2,y+33.5,zb]]);SB.down(WH_,[[x0-2,y+39.9,za],[r,y+39.9,za],[r,y+33.4,zb],[x0-2,y+33.4,zb]])}
   SB.box(BLUE,x0,z0+2,x0+.3,z1-2,y+5,y+30);for(const [za,zb] of [[z0-14,z0-2],[z1+2,z1+14]]){SB.box(SCRIM,x0+2,za,x1-6,zb,y,y+30);ph(x0+2,za,x1-6,zb,y,y+30,'stage')}
   const cy=(x,z)=>dish(x,z);for(let r_=0;r_<20;r_++)for(let k=0;k<32;k++){const x=x1+18+r_*3.3,z=zm-51+k*3.2+(k>15?6:0),yy=cy(x,z);if(Math.hypot(x-SQ.cx,z-SQ.cz)<96)continue;SB.box(CHAIR,x-.7,z-.7,x+.7,z+.7,yy+1.35,yy+1.47);SB.box(CHAIR,x+.62,z-.7,x+.7,z+.7,yy+1.47,yy+2.7,'b');SB.box(BLK,x-.66,z-.66,x+.66,z+.66,yy,yy+1.35,'tb');PP.chairs++}
   PP.stage=[x0,z0,x1,z1]}
  // the kiosk and the food cart by 5 WTC (the user: there) -- GENERALIZED from the photographs: a blue-green kiosk with a hipped roof; a cart under a striped awning
  {const x=432,z=-98,y=dish(x,z);SB.box(KGRN,x-5,z-5,x+5,z+5,y,y+3.4,'b');SB.box(M.glass,x-4.7,z-4.7,x+4.7,z+4.7,y+3.4,y+8.2,'tb');for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])SB.box(KGRN,x+a*4.9-.3,z+b*4.9-.3,x+a*4.9+.3,z+b*4.9+.3,y+3.4,y+8.2,'tb');
   SB.box(KGRN,x-6.2,z-6.2,x+6.2,z+6.2,y+8.2,y+9.4);SB.geo(KGRN,new T.ConeGeometry(6.6,3.6,4),x,y+11.2,z,PI/4);SB.geo(WH_,new T.SphereGeometry(1,12,10),x,y+13.6,z);ph(x-5,z-5,x+5,z+5,y,y+9,'kiosk');
   const cx_=378,cz_=-117,cyy=dish(cx_,cz_);SB.box(WH_,cx_-4,cz_-2,cx_+4,cz_+2,cyy+.6,cyy+3.6);for(const e of [-3,3])SB.geo(BLK,CYL(.8,.2,12),cx_+e,cyy+.8,cz_+2.1,0,1,1,1,PI/2);for(let i=0;i<8;i++)SB.box(i&1?WH_:FLW[0],cx_-4.8+i*1.2,cz_-3,cx_-3.6+i*1.2,cz_+3,cyy+7,cyy+7.15);
   for(const [a,b] of [[-4.4,-2.6],[4.4,-2.6],[4.4,2.6],[-4.4,2.6]])SB.box(AL,cx_+a-.06,cz_+b-.06,cx_+a+.06,cz_+b+.06,cyy+3.6,cyy+7,'tb');ph(cx_-4,cz_-2,cx_+4,cz_+2,cyy,cyy+3.6,'cart');PP.kiosk=[x,z];PP.cart=[cx_,cz_]}
  // the pylons (the user: "only 1, 2, and 6wtc get signage pylons in the plaza ... 1 and 2s match the style of 1s west street one. 6s is the USCH emblem"; "centered
  // to the face of the building and sit about 10-15ft away"): 29_ycarport.js's builder.  (The 1998 sheets draw the earlier signs 22' - 23' out and 8' - 10' off the
  // faces' middles; the 2001 ones stand where he says.)  6 WTC's emblem is NOT reproduced: a plain gilt roundel with the house's name
  {const L6=(c,w,h,bg)=>{if(bg){c.fillStyle='#6c1d22';c.fillRect(0,0,w,h)}else c.clearRect(0,0,w,h);const k=w/385;c.strokeStyle='#e2b93a';c.fillStyle='#e2b93a';c.lineWidth=7*k;c.beginPath();c.arc(192*k,150*k,92*k,0,7);c.stroke();c.lineWidth=2.5*k;c.beginPath();c.arc(192*k,150*k,70*k,0,7);c.stroke();
    c.textAlign='center';c.font='bold '+(30*k)+'px Arial';c.fillText('U.S.',192*k,146*k);c.font='bold '+(17*k)+'px Arial';c.fillText('CUSTOMHOUSE',192*k,172*k);c.fillStyle='#f6f4ee';c.font='bold '+(58*k)+'px Arial';c.fillText('6',192*k,340*k);c.font='bold '+(34*k)+'px Arial';for(const [t,y] of [['World Trade',392],['Center',432]])c.fillText(t,192*k,y*k);
    c.font='bold '+(19*k)+'px Arial';c.fillText('THE PORT AUTHORITY OF NY & NJ',192*k,522*k)};
   const X1=SQ.x0-1+12.5,Z2=SQ.z1+1-12.5;PP.pylons={1:[X1,0],2:[TX_,Z2],6:[86,-127]};
   CARPORT.pylon(X1,0,[1,0],dish(X1,0),CARPORT.LET1('1','Windows On The World','107th Floor Restaurant',''),'signFaceP1',['east','west'],'1 WTC\'s pylon');
   CARPORT.pylon(TX_,Z2,[0,1],dish(TX_,Z2),CARPORT.LET1('2','Top of the World','Observation Decks',''),'signFaceP2',['south','north'],'2 WTC\'s pylon');
   CARPORT.pylon(86,-127,[1,0],Y2,L6,'signFaceP6',['east','west'],'6 WTC\'s pylon')}
  // the information pylon between 5 and 6 WTC (his mark: at the south end of the planters there; the photograph: brown, a poster case in each face) -- the posters plain
  {const x=214,z=-141,y=Y2;SB.box(BLK,x-2.3,z-.7,x+2.3,z+.7,y,y+.5,'b');SB.box(BRN,x-2,z-.5,x+2,z+.5,y+.5,y+12.5);for(const s of [-1,1])SB.box(mat('sitePoster',0x3f6f9a),x-1.6,z+s*.5,x+1.6,z+s*.56,y+4,y+10.5,s>0?'n':'s');ph(x-2.3,z-.7,x+2.3,z+.7,y,y+12.5,'pylon');PP.pylons.info=[x,z]}
  // loose tubs of flowers and benches on the square (the photographs)
  for(const [x,z,k] of [[150,-90,1],[168,-104,2],[420,150,3],[436,170,4],[236,190,5],[254,202,6],[150,196,7]])tub(x,z,dish(x,z),k,k%3==0);for(const [x,z,r] of [[160,-98,.6],[428,160,.9],[246,196,.4]])bench(x,z,dish(x,z),r)}
 // ---- the fountain's water, by the clock (RULES 53): full until 8:46:40, a trickle for ten minutes, then none
 let WT=null;
 function water(){const yp=EL0+1,gw=new T.Group();g.add(gw);const film=new T.Mesh(new T.CylinderGeometry(40.6,40.6,.05,64),WATER);film.position.set(SQ.cx,yp+.06,SQ.cz);gw.add(film);
  const fall=new T.Mesh(new T.CylinderGeometry(41.32,41.32,2,64,1,true),WATER);fall.position.set(SQ.cx,yp-1,SQ.cz);gw.add(fall);
  const ring=new T.Mesh(new T.TorusGeometry(9.5,1.5,8,40),FOAM);ring.rotation.x=PI/2;ring.position.set(SQ.cx,yp+.9,SQ.cz);gw.add(ring);const pool=new T.Mesh(new T.CylinderGeometry(43.1,43.1,.04,64),WATER);pool.position.set(SQ.cx,EL0-.96,SQ.cz);gw.add(pool);
  WT={film,fall,ring,pool,k:-1}}
 const flow=t=>t<TA?1:t<TA+600?.25*(1-(t-TA)/600)+.03:0;
 function step(t){if(!WT)return;const k=flow(t);if(k!=WT.k){WT.k=k;WT.film.visible=k>0;WT.fall.visible=k>.5;WT.ring.visible=k>0;WT.ring.scale.set(1,1,k>.5?1:.3);WT.pool.visible=k>0}
  // drawn wherever the open air can be seen: out of doors, from the base's glass, from a built floor's windows; never shut in a car or under the ground
  const v=!ELEV.shutIn()&&P.y>=Y1-2&&!(P.y>FY(9)-2&&Math.abs(P.x)<67.6&&Math.abs(P.z)<43.6);if(g.visible!==v)g.visible=v}
 // where he is, for the location line: the square, the court, the bridge, a walk; else null (the towers' own names)
 function name(x,y,z){if(inSq(x,z))return Math.hypot(x-SQ.cx,z-SQ.cz)<RC?'The Fountain, the Plaza':'The Plaza';if(court(x,z)!=null)return 'Church Street Entrance, the Plaza';
  if(typeof HOTEL!='undefined'&&y>Y2-3){const b=HOTEL.BR,s=(x-b.e[0])*b.b[0]+(z-b.e[1])*b.b[1],t=Math.abs(-(x-b.e[0])*b.b[1]+(z-b.e[1])*b.b[0]);if(s>0&&s<b.L&&t<b.w)return 'North Bridge'}
  if(inDeck(x,z)&&y>Y2-1)return x<SQ.x0&&z<-SW?'The Plaza, 6 WTC':x<TX_-SW&&z>SW?'The Plaza, 3 WTC':x>SQ.x1&&z<0?'The Plaza, 5 WTC':x>TX_+SW&&z>SQ.z1?'The Plaza, 4 WTC':null;
  const s=street(x,z);if(s>-1e8&&y<s+3)return z<-378?'Vesey Street':x>600&&z>-285&&z<427?'Church Street':z>440&&x>xWs(473)?'Liberty Street':'West Street';return null}
 let built=null;
 function build(){if(built)return built;const t0=performance.now();deck();const nf=square();courtyard();edges();furniture();const ms=SB.flush(g,'plaza');water();return built={meshes:ms.length,tris:ms.tris,fields:nf,ms:Math.round(performance.now()-t0)}}
 return{build,step,name,group:g,SQ,CT,RD,P:PP,HE,c1,SW,dish,court,ground,level,inDeck,inSq,street,xWn,xWs,hV,hL,YCH,flow,EL0,stats:()=>built,water:()=>WT,M:{GA,GA2,GB,AGG,STL,BG,DK,WH_,SS,GRN,TRK,LEAF,BLK,STONE,EMP,WALK,SOIL,GRATE,FLW,TUB},tree,tub,planter,wall,ph}})();
