// ---------------------------------------------------------------------------------------------------------------
// TOWER FLOOR SHELL + FACADE (1 WTC floors 73-105: typical 12'-0" slab to slab; the MER, sky lobby and escalator levels per the floor table).
// floorShell(Y): everything that belongs to one floor -- slab, the room side of the perimeter (painted inner column covers,
//   glass in its frame, head casing, convector enclosure, corner walls) and the ceiling trim.
// facade(Ylo,Yhi): the outside of a stack of floors -- aluminium column covers and corner panels running continuously
//   from the lowest spandrel to the highest, and one spandrel band per floor plus one capping the top floor.
// Perimeter per face (A-A-138, A-304, corner plan A-312): 57 columns on the 40" grid (u = -28..28 PITCH, 18-3/4" covers)
// plus a corner column at each end (u = +-29 PITCH, 2'-0" cover, square to the face); glass in the 58 bays between them.
// Wall section A-304 / A-202: ceiling 8'-7-1/2"; vision glass 7'-5" from the head (at the ceiling) down; spandrel 4'-7" from that floor's head to the
// next floor's sill, its panel ~1-1/2" proud of the glass with a dark lip (gutter / sill casing) along its top and bottom.
// Corners: no glass -- the room wall steps in from the corner-column cover to the convector face line and runs on the
// diagonal between the two faces; aluminium panels close the pipe space outside.
// Convector enclosure along every face: stool 1'-3" above the floor, face 1'-6.5" in from the glass, grille in the top.
// ---------------------------------------------------------------------------------------------------------------
const CW=1.5625,CEIL=8.625,STOOL=1.25,GL=.6,CLAD=2.3,TRK=.16;   // cover width, ceiling, stool, glass beyond WH, cover outer face beyond WH, washer-track groove
const VIS0=CEIL-89/12,SPAN=55/12,SPD=.13;                  // bottom of the vision glass above the floor (head = ceiling), spandrel height, spandrel proud of the glass
const CSET=1.15,CRET=.4;                                   // outside corner: panel setback beyond WH (between glass and cover face), return beside each corner column
const oct=(a,k)=>{const q=k-a;return[[-q,-a],[q,-a],[a,-q],[a,q],[q,a],[-q,a],[-a,q],[-a,-q]]};   // square of half-width a, corners cut on |x|+|z| = k
// the 4 flat faces, clockwise seen from above: o = centre on the WH line, t = along, n = into the room.  Face i's +u end
// meets face i+1's -u end at a corner.
const FACES=[[0,-WH,1,0,0,1],[WH,0,0,1,-1,0],[0,WH,-1,0,0,-1],[-WH,0,0,-1,1,0]].map(([ox,oz,tx,tz,nx,nz])=>({o:[ox,oz],t:[tx,tz],n:[nx,nz]}));
const FP=(f,u,d)=>[f.o[0]+f.t[0]*u-f.n[0]*d,f.o[1]+f.t[1]*u-f.n[1]*d];   // point on face f: u along, d beyond the WH line (d<0 = in the room)
const FRY=f=>Math.atan2(-f.t[1],f.t[0]);
const COLS_U=[];for(let i=-29;i<=29;i++)COLS_U.push([i*PITCH,Math.abs(i)==29?CWC:CW]);   // [u, cover width] for every column on a face
// rectangle minus rectangular holes -> list of rectangles (x-strip sweep)
function rectMinus(x0,z0,x1,z1,holes){const xs=[x0,x1];for(const h of holes)for(const v of [h[0],h[2]])if(v>x0&&v<x1)xs.push(v);xs.sort((a,b)=>a-b);const out=[];
 for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];if(b-a<1e-4)continue;const m=(a+b)/2;let iv=[[z0,z1]];
  for(const h of holes){if(!(h[0]<m&&m<h[2]))continue;const n=[];for(const [p,q] of iv){if(h[3]<=p||h[1]>=q){n.push([p,q]);continue}if(h[1]>p)n.push([p,h[1]]);if(h[3]<q)n.push([h[3],q])}iv=n}
  for(const [p,q] of iv)if(q-p>1e-4)out.push([a,p,b,q])}return out}
// one piece q of rectMinus(r, holes): its sides that only touch the next piece (not r's edge, not an opening's) -- never built
const innerSides=(q,r,holes)=>{const e=.01,inn=(x,z)=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]&&!holes.some(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]),all=(f)=>[.02,.5,.98].every(f);
 return (all(t=>inn(q[0]+(q[2]-q[0])*t,q[1]-e))?'n':'')+(all(t=>inn(q[0]+(q[2]-q[0])*t,q[3]+e))?'s':'')+(all(t=>inn(q[0]-e,q[1]+(q[3]-q[1])*t))?'w':'')+(all(t=>inn(q[2]+e,q[1]+(q[3]-q[1])*t))?'e':'')};
// a straight trim along p->q at the ceiling: n = into the room; flat leg under the ceiling edge plus a short leg up the wall
function ceilTrim(Y,p,q,n,leg){const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<.01)return;const ry=Math.atan2(-(q[1]-p[1]),q[0]-p[0]),c=[(p[0]+q[0])/2,(p[1]+q[1])/2],lg=leg||.1;
 W.obox(c[0]+n[0]*lg/2,c[1]+n[1]*lg/2,L,lg,ry,Y+CEIL-.012,Y+CEIL,MAT.grid,{phys:false,skip:'t'});W.obox(c[0]+n[0]*.006,c[1]+n[1]*.006,L,.012,ry,Y+CEIL-.012,Y+CEIL+.1,MAT.grid,{phys:false})}
// the corner after face fi: its diagonal from the end of this face's step (r further along the face) to the start of the next face's, at depth d
function cornerLine(fi,d,r){const f=FACES[fi],g=FACES[(fi+1)%4],A=FP(f,QC+(r||0),d),B=FP(g,-QC-(r||0),d),L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L;
 return{A,B,L,dn:[-uz,ux],ry:Math.atan2(-uz,ux),m:[(A[0]+B[0])/2,(A[1]+B[1])/2]}}       // dn = into the room
// a floor slab: top finish, concrete edge and soffit, open where shafts pass through; walkable.  Also used alone to close the
// top of a stack (the slab of the first floor not yet built).
// rectangles that touch or overlap -> the outlines of their unions (one polygon per group, CCW in x-z).  A slab's holes go to the
// triangulator as these: holes that share an edge (an escalator well and its landing pit on 79) make it bridge across them --
// the "stray floor" in 79's east well (the user)
function holeOutlines(rects){const e=.005,G=[];const touch=(a,b)=>a[0]<=b[2]+e&&b[0]<=a[2]+e&&a[1]<=b[3]+e&&b[1]<=a[3]+e;
 for(const r of rects){const hit=G.filter(g=>g.some(q=>touch(q,r)));const m=[r];for(const g of hit){m.push(...g);G.splice(G.indexOf(g),1)}G.push(m)}
 return G.map(g=>{if(g.length==1){const r=g[0];return[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]}
  const X=[...new Set(g.flatMap(r=>[r[0],r[2]]))].sort((a,b)=>a-b),Z=[...new Set(g.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b);
  const inn=(i,j)=>i>=0&&j>=0&&i<X.length-1&&j<Z.length-1&&g.some(r=>r[0]<=X[i]+e&&r[2]>=X[i+1]-e&&r[1]<=Z[j]+e&&r[3]>=Z[j+1]-e);
  const E=new Map();for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){if(!inn(i,j))continue;   // boundary edges, the cell on their left
   if(!inn(i,j-1))E.set(i+','+j,[i+1,j]);if(!inn(i+1,j))E.set((i+1)+','+j,[i+1,j+1]);if(!inn(i,j+1))E.set((i+1)+','+(j+1),[i,j+1]);if(!inn(i-1,j))E.set(i+','+(j+1),[i,j])}
  const [k0]=E.keys();let k=k0,P=[];do{const [i,j]=k.split(',').map(Number);P.push([X[i],Z[j]]);const n=E.get(k);k=n[0]+','+n[1]}while(k!=k0&&P.length<400);
  return P.filter((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return!((a[0]==p[0]&&p[0]==b[0])||(a[1]==p[1]&&p[1]==b[1]))})})}   // (collinear points dropped)
function slab(Y,holes,top,plain,inset){const R4=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],ins=inset||0;   // inset: the edge held back from the glass line (76: at the louver wall)   // plain: a floor not built inside (no light varies across it)
 W.prism(oct(WH+GL-.08-ins,WH+QC+CRET+CSET-.15-ins),Y-.33,Y,{s:MAT.slab,t:top||MAT.concrete,b:MAT.slab},{holes:holeOutlines(holes),sub:!plain,holeSides:false});
 // the openings' edges: only where the slab really ends, not between two openings that touch
 for(const h of holes)for(const [ax,c,a,b,sg] of [[0,h[0],h[1],h[3],1],[0,h[2],h[1],h[3],-1],[1,h[1],h[0],h[2],1],[1,h[3],h[0],h[2],-1]]){let iv=[[a,b]];
  for(const g of holes){const p=c-sg*.002;if(g===h||!((ax?g[1]:g[0])<p&&p<(ax?g[3]:g[2])))continue;const ga=ax?g[0]:g[1],gb=ax?g[2]:g[3];
   iv=iv.flatMap(([p0,q0])=>gb<=p0||ga>=q0?[[p0,q0]]:[[p0,Math.max(p0,ga)],[Math.min(q0,gb),q0]]).filter(([s,e])=>e-s>1e-4)}
  for(const [p0,q0] of iv){const fl=ax?sg<0:sg>0,P=v=>ax?[v,c]:[c,v],p=P(fl?q0:p0),q=P(fl?p0:q0);
   W.quad(MAT.slab,[[p[0],Y-.33,p[1]],[q[0],Y-.33,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]]],ax?[0,0,sg]:[sg,0,0],[0,q0-p0,q0-p0,0],[Y-.33,Y-.33,Y,Y],plain)}}
 for(const r of rectMinus(-WH-GL+ins,-WH-GL+ins,WH+GL-ins,WH+GL-ins,holes))W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2,0,Y-.33,Y,'floor')}
// o: {slabHoles: [[x0,z0,x1,z1]...], bare: no finishes (concrete floor, no ceiling trim), cols: (face, u, width) => the room-side cover's material of a
//     column (default the painted cover), shelf: [[face, u0, u1, material]] runs of the convector enclosure in another finish}
function floorShell(Y,o){o=o||{};const top=Y+FT(Y),sh=o.slabHoles||[];
 // ---- slab: finished floor on top (rooms with other finishes lay theirs over it), concrete edge and soffit; the edge stops
 //      just inside the glass line (behind the spandrel); open where shafts pass through
 slab(Y,sh,o.bare?MAT.concrete:MAT.carpet);
 const ci=QC-CWC;                                                  // inner edge of the corner-column cover
 for(let fi=0;fi<4;fi++){const f=FACES[fi],ry=FRY(f),P=(u,d)=>FP(f,u,d);
  // ---- room side of the columns: painted cover from the glass line in
  for(const [u,w] of COLS_U){const c=P(u,GL/2);W.obox(c[0],c[1],w,GL,ry,Y,top,o.cols&&o.cols(fi,u,w)||MAT.sill,{tag:'column',skip:'n'})}   // (face and both sides in the one finish; its back, against the cladding, not built)
  // ---- bays: the glazing (glazing()), aluminium head casing over the window's head (the ceiling; higher on the sky lobby floor)
  glazing(Y,fi);const wh=WIN(storeyAt(Y+.1)).h;
  for(let i=0;i<COLS_U.length-1;i++){const a=COLS_U[i][0]+COLS_U[i][1]/2,b=COLS_U[i+1][0]-COLS_U[i+1][1]/2,hc=P((a+b)/2,(GL+.05)/2);W.obox(hc[0],hc[1],b-a,GL+.05,ry,Y+wh,Y+wh+.3,MAT.alum,{phys:false})}
  // ---- convector enclosure: from the glass to its face; behind the column line it stops at the corner columns, in front of it
  //      it runs to the corner wall's step (u = +-QC) and ends square against it
  //      (ua / ub: one run of it along the face, null = to the face's end; o.shelf gives runs in another finish)
  const poly=(d0,d1,ua,ub)=>{const ue=d=>d>=0?ci:QC,nt=d0>0&&d1<0,pts=[ua==null?P(-ue(d0),d0):P(ua,d0),ub==null?P(ue(d0),d0):P(ub,d0)];if(ub==null&&nt)pts.push(P(ci,0),P(QC,0));
   pts.push(ub==null?P(ue(d1),d1):P(ub,d1),ua==null?P(-ue(d1),d1):P(ua,d1));if(ua==null&&nt)pts.push(P(-QC,0),P(-ci,0));return pts};
  const runs=[];{let a=null;for(const [,u0,u1,m] of (o.shelf||[]).filter(q=>q[0]==fi).sort((p,q)=>p[1]-q[1])){runs.push([a,u0,MAT.sill],[u0,u1,m]);a=u1}runs.push([a,null,MAT.sill])}
  const runM=u=>runs.find(([a,b])=>(a==null||u>=a)&&(b==null||u<b))[2];
  for(const [ua,ub,m] of runs){
   W.prism(poly(GL,-SILLF,ua,ub),Y,Y+STOOL-.05,{s:m,t:MAT.grilleBack,b:m},{bottom:false});
   W.prism(poly(GL,-.62,ua,ub),Y+STOOL-.05,Y+STOOL,m,{bottom:false});                                     // stool
   W.prism(poly(-SILLF+.1,-SILLF,ua,ub),Y+STOOL-.05,Y+STOOL,m,{bottom:false});                            // front nosing
   const ga=ua==null?-(QC-.06):ua,gb=ub==null?QC-.06:ub;
   for(let k=0;k<6;k++){const d=-.67-k*.105,c=P((ga+gb)/2,d);W.obox(c[0],c[1],gb-ga,.04,ry,Y+STOOL-.04,Y+STOOL-.002,m,{phys:false})}}   // grille bars
  // face grille: one louvered panel on the enclosure face in the width of every window bay
  for(let i=0;i<COLS_U.length-1;i++){const a=COLS_U[i][0]+COLS_U[i][1]/2+.12,b=COLS_U[i+1][0]-COLS_U[i+1][1]/2-.12;if(b-a<.3)continue;const m=(a+b)/2,c=P(m,-SILLF-.004);
   W.obox(c[0],c[1],b-a,.008,ry,Y+.32,Y+.98,MAT.grilleBack,{phys:false,sub:false,skip:'n'});
   for(let k=0;k<6;k++){const g=P(m,-SILLF-.015);W.obox(g[0],g[1],b-a,.025,ry,Y+.36+k*.105,Y+.40+k*.105,runM(m),{phys:false,sub:false,skip:'n'})}}
  const pc=P(0,(GL-SILLF)/2);W.addPhys(pc[0],pc[1],QC,(GL+SILLF)/2,ry,Y,Y+STOOL,'sill');
  // ---- the corner after this face: step wall (this face's +u end and the next face's -u end), diagonal wall
  const g=FACES[(fi+1)%4],G=(u,d)=>FP(g,u,d),t=.42,C=cornerLine(fi,-SILLF),fin=!o.bare;
  {const c=P(QC+t/2,-SILLF/2);W.obox(c[0],c[1],t,SILLF,ry,Y,top,MAT.paint,{tag:'cornerwall'})}   // (the convector enclosure stands against it: no base)
  {const c=G(-QC-t/2,-SILLF/2),rg=FRY(g);W.obox(c[0],c[1],t,SILLF,rg,Y,top,MAT.paint,{tag:'cornerwall'})}
  W.obox(C.m[0]-C.dn[0]*t/2,C.m[1]-C.dn[1]*t/2,C.L+.3,t,C.ry,Y,top,MAT.paint,{tag:'cornerwall'});
  if(fin){W.obox(C.m[0]+C.dn[0]*.01,C.m[1]+C.dn[1]*.01,C.L,.02,C.ry,Y,Y+.33,MAT.base,{phys:false});
   ceilTrim(Y,P(-QC,0),P(QC,0),f.n);ceilTrim(Y,P(QC,0),P(QC,-SILLF),[-f.t[0],-f.t[1]]);ceilTrim(Y,C.A,C.B,C.dn);ceilTrim(Y,G(-QC,-SILLF),G(-QC,0),g.t)}}}
// a floor's window (A-AB-303): sill / head above its slab.  Typical: head at the ceiling, 7'-5" of glass; 78 (sky lobby): 1'-3" sill,
// 8'-5" of glass; 75 / 76 (MER): no glass -- the open louver band from 3'-6" over 75 to 6'-6" over 76 (17'-0")
// The crown (A-AB-303 / 318 section A): 106 typical; 107 (the restaurant) 1'-5" sill casing, 11'-7" of glass; 108 / 109 the louver band
// from the 1'-6" coping over 108 for 20'-7" (A-AB-318: like 75 / 76's, its louvers the same -- the user); 110 behind the closed spandrel
// and fascia up to the sloped roof panels (29_zcrown.js)
const LOUV_F=[41,75,108],LOUV_ALL=[7,8,41,42,75,76,108,109];   /* (7 / 8: the base's MER band -- built by 29_ybase.js, its louver wall by louvers(fi,7)) */                                        // (41 / 42: the lower MER band, as 75 / 76 -- the user, A-AB-303)
const WIN=f=>LOUV_ALL.includes(f)||f>=110||f<1?null:f==78||f==44?{s:1.25,h:1.25+8+5/12}:f==107?{s:17/12,h:13.0}:f==67?{s:VIS0,h:VIS0+10.25}:f==9?{s:20/12,h:CEIL}:{s:VIS0,h:CEIL},   /* (9: top of stool 1'-8" -- A-AB-313 E) */   // (44 the lower sky lobby as 78; 67 the 16' floor: 10'-3" of glass -- A-AB-303)
 LOUV=f0=>(f0||75)==108?[FY(108)+1.5,FY(108)+1.5+20+7/12]:f0==7?[FY(7)+16/12,FY(7)+16/12+17]:[FY(f0||75)+3.5,FY(f0||75)+20.5];   /* (7: the 1'-4" coping, 17'-0" open -- A-AB-313 E) */
const CROWN_TOP=()=>FY(110)+5.75;
// 110's floor openings at the perimeter, down to the 108 / 109 louver walkway (A-A-173 "openings available for intake only": 4'-11 1/2"
// clear between the piers, from 10" inside the perimeter wall 3'-6" in) -- by face (FACES order: N, E, S, W), the column (i: u = i x 3'-4")
// each is centred on; the piers between them stand on the odd columns
const OPEN110=[[-22,-20,-14,-10,-8,-6,-4,2,4,12,14,18,22],[-16,-14,-12,-10,0,2,4,6,8,10,20,22,24,26],[-22,-20,-18,-16,2,4,6,8,10,12,14,16,18,20,22,24],
 [-26,-24,-22,-10,-8,-6,-2,0,2,4,6,10,12,14,16,18,24,26]],O110={w:4.96,d0:-.68,d1:-4.18};
const open110=()=>OPEN110.flatMap((L,fi)=>L.map(i=>{const f=FACES[fi],a=FP(f,i*PITCH-O110.w/2,O110.d0),b=FP(f,i*PITCH+O110.w/2,O110.d1);
 return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}));                                                                // the fascia's top: the sloped roof panels from here
// the glass of one face of one floor in a thin frame (jambs, head, sill) -- part of the shell, also on floors not built inside
function glazing(Y,fi,plain){const f=FACES[fi],ry=FRY(f),P=(u,d)=>FP(f,u,d),st=storeyAt(Y+.1),w=WIN(st),gb=Math.max(STOOL,w.s+.04),gh=w.h;
 if(plain){const c=P(0,GL),L=st==107?2*CROWN_HW:2*(QC-CWC);W.obox(c[0],c[1],L-.02,.04,ry,Y+gb+.01,Y+gh+.28,MAT.glass,{tag:'glass',sub:false});   // a floor not built inside: one pane and one
  W.obox(c[0],c[1],L,.09,ry,Y+gh-.06,Y+gh,MAT.seam,{phys:false,sub:false});W.obox(c[0],c[1],L,.09,ry,Y+gb,Y+gb+.06,MAT.seam,{phys:false,sub:false});return}   // head / sill run (joints behind the covers)
 for(let i=0;i<COLS_U.length-1;i++){const a=COLS_U[i][0]+COLS_U[i][1]/2,b=COLS_U[i+1][0]-COLS_U[i+1][1]/2,m=(a+b)/2,c=P(m,GL);
  W.obox(c[0],c[1],b-a-.02,.04,ry,Y+gb+.01,Y+gh+.28,MAT.glass,{tag:'glass'});   // (seated inside the frame)
  for(const u of [a+.03,b-.03]){const j=P(u,GL);W.obox(j[0],j[1],.06,.09,ry,Y+gb,Y+gh,MAT.seam,{phys:false})}
  W.obox(c[0],c[1],b-a,.09,ry,Y+gh-.06,Y+gh,MAT.seam,{phys:false});W.obox(c[0],c[1],b-a,.09,ry,Y+gb,Y+gb+.06,MAT.seam,{phys:false})}}
// the MER band (75 / 76; A-AB-315 / 316, plan at 41st & 75th): the facade is open from 3'-6" over 75 to 20'-6" (the 17'-0" band);
// behind the columns a balcony: the concrete parapet at the column line (3'-6", aluminium coping, a 3/4" square aluminium rail
// over it), built-up roofing and gravel on 75's slab, and 4'-0" in from the columns' back the louver wall -- extruded aluminium
// blades at 45 deg, 4" on centre, between aluminium mullions at 3'-4" (A-AB-316), on the aluminium louver sill over a 1'-9" concrete
// curb, up to the insulated soffit panel back to the columns at the top.  The drawn insulated panels over parts of the louvers were
// moved inside in a revision (the user, photo 6): from outside the whole wall is louvers.  On the inner face of every 6th column a
// vapour-tight light (E-A-44: V.T. on the column line every 20').  76's slab stops at the louver wall.  The corners: insulated
// panels on the diagonal.
const VT_GLOBE=new T.MeshBasicMaterial({color:0xfff4dc});                                         // the lit globe of a vapour-tight light (outdoors: drawn bright)
const LOUVER_BLADE=(()=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(.29,-.29);s.lineTo(.29,-.24);s.lineTo(.27,-.235);s.lineTo(.015,.02);s.lineTo(0,.02);s.lineTo(0,0);return s})();
const LV_D=-4.0,LV_CURB=1.75,LV_MUL=10/3;                                                        // louver line (from the columns' back), curb, mullion spacing
function louvers(fi,f0){f0=f0||75;const f=FACES[fi],ry=FRY(f),P=(u,d)=>FP(f,u,d),[lb,lt]=LOUV(f0),Y=FY(f0),O={phys:false,sub:false},M=MAT;
 const UE=f0==108?29*PITCH-CCI+.05:QC-CWC-.1,   // (the crown's: out to its narrowed corner cover)
  L=2*UE,c=P(0,LV_D-.15);
 // the louver blades, extruded along the face between the corner panels
 const g=grp(c[0],0,c[1]);g.rotation.y=ry;
 const y0=Y+LV_CURB+.06,y1=lt;                                                                                                   // the louvers: from the sill to the soffit
 for(let y=y0+.3;y<y1-.1;y+=1/3){const k=new T.Mesh(xt(LOUVER_BLADE,L,0),M.alum);k.rotation.y=PI/2;k.position.set(0,y+.145,.145);g.add(k)}
 // the mullions: one centred behind each column (3'-4"), through the wall -- standing out of the blades on both faces, so the wall reads as
 // panels between them, not one continuous louver (the user, 2026-11-14); and one at each end
 for(let i=-29;i<=29;i++){const u=i*PITCH;if(Math.abs(u)>L/2-.1)continue;part(g,new T.BoxGeometry(.25,y1-y0,.75),M.alum,u,(y0+y1)/2,.145)}
 for(const e of [-1,1])part(g,new T.BoxGeometry(.25,y1-y0,.75),M.alum,e*(L/2-.125),(y0+y1)/2,.145);
 KIT.take(g);
 const k0=P(0,LV_D-.12);W.obox(k0[0],k0[1],L,.04,ry,y0,y1,M.grilleBack,O);                                                    // the bird screen behind them
 const cb=P(0,LV_D+.25);W.obox(cb[0],cb[1],L,.9,ry,Y,Y+LV_CURB,M.concrete,{sub:false});                                        // the curb
 const sl=P(0,LV_D+.25);W.obox(sl[0],sl[1],L,.95,ry,Y+LV_CURB,y0,M.alum,O);                                                    // the louver sill
 if(f0!=108){const sf=P(0,(LV_D-.1)/2+.0);W.obox(sf[0],sf[1],L,-LV_D+.1,ry,lt,lt+.12,M.alum,{sub:false})}
 else{// (the crown: under each of 110's floor openings the soffit is the aluminium birdscreen -- the walkway breathes up through 110)
  const BS=MAT.birdScreen||mat('birdScreen',0x2a2c2e,null,4,{vertexColors:false,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide}),cut=[-L/2];
  for(const i of OPEN110[fi])cut.push(i*PITCH-O110.w/2,i*PITCH+O110.w/2);cut.push(L/2);
  for(let k=0;k+1<cut.length;k+=2){const a=cut[k],b=cut[k+1];if(b-a<.02)continue;const c=P((a+b)/2,(LV_D-.1)/2);W.obox(c[0],c[1],b-a,-LV_D+.1,ry,lt,lt+.12,M.alum,{sub:false})}
  for(const i of OPEN110[fi]){const u=i*PITCH,c=P(u,(LV_D-.1)/2);W.obox(c[0],c[1],O110.w,-LV_D+.1,ry,lt+.04,lt+.08,BS,{phys:false,sub:false});
   for(const e of [-1,1]){const q=P(u+e*O110.w/2,(LV_D-.1)/2);W.obox(q[0],q[1],.12,-LV_D+.1,ry,lt,lt+.12,M.alum,{sub:false})}}}                                   // soffit to the columns
 // vapour-tight lights on the columns' inner faces, every 6th column (20'), 7'-6" over the balcony: a cast box, the glass globe, its guard
 for(let u=-90;u<=90.1;u+=20){const p=P(u,-.6),yv=Y+.12+7.5,n=[f.n[0],f.n[1]],gg=grp(p[0],yv,p[1],n);
  part(gg,new T.BoxGeometry(.38,.38,.12),M.steel,0,0,.06);part(gg,new T.CylinderGeometry(.13,.13,.06,16),M.steel,0,-.05,.15);
  const gl=part(gg,new T.SphereGeometry(.15,14,10),VT_GLOBE,0,-.2,.15);gl.scale.set(1,1.25,1);
  for(let a=0;a<4;a++)part(gg,new T.TorusGeometry(.155,.008,4,16,PI),M.steel,0,-.2,.15,0,a*PI/4,0);KIT.take(gg)}
 // the balcony: roofing and gravel between the parapet and the curb, the parapet with its coping and rail
 const rf=P(0,LV_D/2+.3);W.obox(rf[0],rf[1],L,-LV_D-.8,ry,Y,Y+.12,M.gravel||M.concrete,{tag:'floor',sub:false});
 if(f0!=108){const pp=P(0,GL/2);W.obox(pp[0],pp[1],L,GL+.2,ry,Y,lb,M.concrete,{tag:'wall',sub:false});W.obox(pp[0],pp[1],L,GL+.3,ry,lb,lb+.06,M.alum,O);
  const rh=f0==7?Y+3.5-lb:.5,rl=P(0,GL/2-.1);W.obox(rl[0],rl[1],L,.07,ry,lb+rh,lb+rh+.06,M.alum,O);for(let u=-UE+2;u<UE;u+=4){const q=P(u,GL/2-.1);W.obox(q[0],q[1],.07,.07,ry,lb+.06,lb+rh,M.alum,O)}}
 else{// the crown (A-AB-321 D "plan at 108th mech. floor corner", A-AB-318 F -- read off the plans, the user 2026-11-14):
  //   the parapet behind the spandrel, 1'-0" from the spandrel's face back to the railing line; on it the aluminium coping (to match the
  //   spandrel panel), one strip from the spandrel's face to the railing, running between the wide columns' enclosures only -- the 7"
  //   tubes stand in front of it; the aluminium guard rail on the railing line, fixed to the wide columns' backs; the only thing that
  //   crosses the coping to a 7" tube is the rail's mount
  const SF=GL+.17,RL=SF-1.0,pp=P(0,(SF-.15+RL)/2);W.obox(pp[0],pp[1],L,SF-.15-RL,ry,Y,lb,M.concrete,{tag:'wall',sub:false});
  const cut=[-UE];for(let i=-27;i<=27;i+=2)cut.push(i*PITCH-.5,i*PITCH+.5);cut.push(UE);
  for(let k=0;k+1<cut.length;k+=2){const a=cut[k],b=cut[k+1];if(b-a<.05)continue;const c=P((a+b)/2,(SF+RL)/2-.01);W.obox(c[0],c[1],b-a,SF-RL+.02,ry,lb,lb+.08,M.alum,O)}
  const yr=Y+3.5,rl=P(0,RL-.04);W.obox(rl[0],rl[1],L,.08,ry,yr-.08,yr,M.alum,O);                                              // the rail, 3'-6" over the walkway
  for(let i=-28;i<=28;i+=2){const q=P(i*PITCH,(SF+RL)/2);W.obox(q[0],q[1],.06,SF-RL,ry,yr-.07,yr-.01,M.alum,O)}}             // its mount to each 7" tube
 // the corner after this face: insulated panels on the diagonal at the louver line, from the curb to the soffit
 const C=cornerLine(fi,LV_D,-(CWC+.1)-(QC-UE-CWC));W.obox(C.m[0],C.m[1],C.L+.3,.25,C.ry,Y,lt+.12,M.alum,{sub:false});
 if(f0==108){const D_=cornerLine(fi,GL-.2,UE-QC);W.obox(D_.m[0],D_.m[1],D_.L+.2,.12,D_.ry,crownY().Yb,crownY().Yt,M.alum,{sub:false})}}   // (the crown: its corner bays look into no open corner -- a panel across behind the corner column)
// The crown band, 107-110 (A-AB-318 elevation / plan sections C and F, A-AB-323 J, the user's photos).  The covers do not widen as at 75:
//   107       every cover narrows to 1'-0" (plan C), tapering over the 106 / 107 spandrel
//   the band  the columns alternate (plan F, 6'-8"): the odd ones ("wide") a 1'-0" cover with a curved aluminium rib 2 1/4" each side
//             (1'-4 1/2") and the washer-track projection on its face (polished stainless); the even ones a 7" mullion; 2'-4 1/4" open
//             between them onto the louvers
//   the split wings  at the 107 head each even column's 1'-0" cover splits: its outer 2 1/2" peel off as ribs that curve up and out
//             across the 108 spandrel and parapet (the "lower curve", 8'-2") to lie against the odd columns through the band; at the
//             top they curve back (the "upper curve", 8'-8", over the 110 spandrel) to rejoin the even column at the fascia.  The face
//             between a rib and its odd column -- the splay spandrel panels -- is flush with the covers; the open bays come to a point
//             top and bottom at the even column, the 7" mullion up the middle of each pair (the pointed arches in the photos)
// One extruded aluminium face per side, from the 107 head to the fascia's top, the bays cut through it; the ribs stand 3/4" proud of it
const CR={W:.5,N:7/24,R:2.25/12,LO:8+2/12,UP:8+8/12,PJ:4/12};                                          // (the curves 8'-2" / 8'-8" tall -- A-AB-318 / the corner elevation; the user: taller)
// the crown's corner column cover (A-AB-324 C / 321 D): 1'-0 1/4" wide, its outer edge 8 1/4" short of the diagonal corner panel -- off the
// column's centre line toward the corner: CCO (outer side) / CCI (inner side) from the centre line
const CCO=(QC+CRET)-29*PITCH-8.25/12,CCI=12.25/12-CCO;                                            // (A-AB-323 J: the lower curve 6'-7" from the 107 glass head, the upper 3'-7" + 3'-8" to the fascia)                                                     // wide group half-width, mullion half-width, rib, curve heights
const crownY=()=>{const Yb=FY(107)+13.0,Yt=FY(110)+3.67,[Lb,Lt]=LOUV(108);return{Yb,Yl:Yb+CR.LO,Yt,Yu:Yt-CR.UP,Lb,Lt,S107:FY(107)+17/12,H106:FY(106)+CEIL}};   // (Yl / Yu: the curves' ends on the band's side; Lb / Lt the band's bottom / top)
// the crown's glass and spandrels run out to the narrowed corner cover's inner edge (the user: wide enough at the ends)
const CROWN_HW=29*PITCH-CCI+.12;
// a bay: from the even column (its 1'-0" cover at the 107 head: the 7" mullion + a 3" rib each side, the rib's outer edge on the cover's
// edge) to the odd column's 1'-0" cover (the rib lying against its edge through the band) -- no gap at either end (the user)
function crownBays(){const B=[];for(let i=-28;i<=28;i+=2){const un=i*PITCH;for(const s of [-1,1]){const j=i+s,uj=j*PITCH;
  const ui=un+s*(.5-CR.R),uo=uj-s*(Math.abs(j)==29?CCI:CR.W);B.push({un,s,ui,D:Math.abs(uo-ui)})}}return B}
// one rib's centre line in a bay: from beside the mullion at the 107 head, an S out to lie against the odd column (the lower curve),
// straight up the band, an S back to the mullion at the fascia (the upper curve)
// the rib's sweep, read off A-AB-323 J's 2" grid: leaving the odd column it runs out almost straight and eases into the mullion
// (upper); the lower curve the same turned over -- it rises nearly plumb off the mullion and eases onto the odd column
const RIBF=t=>{const S=t*t*(3-2*t);return .5*S+.5*(1-(1-t)*(1-t))};
// both ends of each curve run in tangent: plumb along the mullion at the 107 head / the fascia, plumb against the odd column at the band's
// edge -- each curve finishes at the spandrel's edge (the user, 2026-11-14)
function ribLine(b,Y){const N=28,a=b.ui+b.s*CR.R/2,z=b.ui+b.s*(b.D-CR.R/2),P_=[],S=t=>t*t*(3-2*t);
 for(let k=0;k<=N;k++){const t=k/N;P_.push([a+(z-a)*S(t),Y.Yb+(Y.Yl-Y.Yb)*t])}
 for(let k=0;k<=N;k++){const t=k/N;P_.push([z+(a-z)*S(t),Y.Yu+(Y.Yt-Y.Yu)*t])}return P_}
// the crown face: thin pieces in front of the spandrels, the parapet and the louvers -- the photos: everything between them open
function bandSheet(fi){const f=FACES[fi],ry=FRY(f),Y=crownY(),dc=CLAD-GL,bays=crownBays();
 const c=FP(f,0,GL+dc/2),g=grp(c[0],0,c[1]);g.rotation.y=ry;const A=MAT.alum;
 for(let i=-29;i<=29;i++){const u=i*PITCH,odd=Math.abs(i)%2==1;
  if(odd){for(const s of [-1,1]){const h=(Math.abs(i)==29?(u*s>0?CCO:CCI):.5)-TRK/2;part(g,new T.BoxGeometry(h,Y.Yt-Y.Yb,dc),A,u+s*(TRK/2+h/2),(Y.Yb+Y.Yt)/2,0)}          // the odd column's 1'-0" cover (the corner columns too), split by the track
   part(g,new T.BoxGeometry(TRK,Y.Yt-Y.Yb,dc-.12),A,u,(Y.Yb+Y.Yt)/2,-.06)}
  else part(g,new T.BoxGeometry(2*CR.N,Y.Yt-Y.Yb,dc-.17),A,u,(Y.Yb+Y.Yt)/2,-.085)}   /* (the 7" tube: in front of the spandrel's face, not through the coping) */                                                 // the even column's 7" mullion
 // the curved ribs: 3" aluminium bars, as deep as the covers, swept along each bay
 for(const b of bays){const L=ribLine(b,Y),h=CR.R/2,sh=new T.Shape(L.map(p=>new T.Vector2(p[0]-h,p[1])).concat(L.slice().reverse().map(p=>new T.Vector2(p[0]+h,p[1]))));
  {const rb=new T.Mesh(xt(sh,dc,.012),A);rb.position.z=-.0625;g.add(rb)}   // (3/4" proud of the covers: the group's +z points into the building)
  // the spandrel behind the gaps only: where a curve runs past the band's edge, the gap between the rib and its odd column is filled
  // with the spandrel panel, in the spandrel's own plane (the user, 2026-11-14) -- the arches between the ribs stay open
  const uo=b.ui+b.s*b.D,zs=dc/2-.02-SPD/2,N_=L.length/2;
  for(const [y0,y1,P2] of [[Y.Lb,Y.Yl,L.slice(0,N_)],[Y.Yu,Y.Lt,L.slice(N_)]]){if(y1<y0+.02)continue;
   const xr=y=>{for(let k=0;k+1<P2.length;k++){const p=P2[k],q=P2[k+1];if((p[1]-y)*(q[1]-y)<=0&&q[1]!=p[1])return p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}return uo};
   const pts=[[xr(y0),y0]].concat(P2.filter(p=>p[1]>y0+1e-4&&p[1]<y1-1e-4)).concat([[xr(y1),y1]]).map(p=>[p[0]+b.s*h,p[1]]).sort((a,c)=>a[1]-c[1]),poly=pts.concat([[uo,y1],[uo,y0]]);
   const sp=new T.Shape(poly.map(p=>new T.Vector2(p[0],p[1]))),mk=new T.Mesh(xt(sp,SPD,0),MAT.spandrel);mk.position.z=zs;g.add(mk)}
  }
 KIT.take(g);
 // the window washer track's projections -- on the odd (wide) columns only (A-AB-323 A: aluminium returns, polished stainless faces,
 // 4" proud -- less than 75's 7"): out over the lower curve, full through the band, back over the upper curve (as 75's over its spandrels)
 for(let i=-29;i<=29;i++){if(Math.abs(i)%2==0)continue;const u=i*PITCH;
  for(const s of [-1,1]){taperProj(f,u,s,Y.Yb,Y.Yl,0,CR.PJ);taperProj(f,u,s,Y.Yl,Y.Yu,CR.PJ,CR.PJ);taperProj(f,u,s,Y.Yu,Y.Yt,CR.PJ,0)}}}
// a closed solid of six quads (V: 8 points [along u from the column's axis on side s, y, d beyond the WH line]; 0-3 the bottom ring, 4-7
// the top ring, in the same order), each face wound outward
function hexa(f,u,s,V,m){const P_=[],UV=[],pt=v=>{const q=FP(f,u+s*v[0],v[2]);return[q[0],v[1],q[1]]},W8=V.map(pt),c=[0,1,2].map(k=>W8.reduce((a,p)=>a+p[k],0)/8);
 for(const q of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[3,2,1,0],[4,5,6,7]]){const [a,b,d]=[W8[q[0]],W8[q[1]],W8[q[2]]],n=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])],
   fc=[0,1,2].map(k=>q.reduce((t,i)=>t+W8[i][k],0)/4),out=n[0]*(fc[0]-c[0])+n[1]*(fc[1]-c[1])+n[2]*(fc[2]-c[2])>0;
  for(const i of out?[0,1,2,0,2,3]:[0,2,1,0,3,2]){const v=V[q[i]];P_.push(...W8[q[i]]);UV.push(v[0]+v[2],v[1]/4)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P_),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.computeVertexNormals();
 const gg=new T.Group();gg.add(new T.Mesh(g,m));scn.add(gg);KIT.take(gg)}
// the washer track's projection over a taper zone (side s): its outer face sloping from da beyond the cover's face (y0) to db (y1), its
// stainless face on the slope
const PJ=.58;
function taperProj(f,u,s,y0,y1,da,db){const a0=TRK/2,a1=TRK/2+.167,di=CLAD-.12,ring=(y,d)=>[[a0,y,di],[a1,y,di],[a1,y,CLAD+d],[a0,y,CLAD+d]];
 hexa(f,u,s,ring(y0,da).concat(ring(y1,db)),MAT.alum);
 const b0=TRK/2-.003,b1=TRK/2+.183,face=(y,d)=>[[b0,y,CLAD+d+.004],[b1,y,CLAD+d+.004],[b1,y,CLAD+d+.028],[b0,y,CLAD+d+.028]];
 hexa(f,u,s,face(y0,da).concat(face(y1,db)),MAT.steel)}
// half a column cover (side s of the track) tapering from half-width ha (y0) to hb (y1): its inner edge stays on the track
function taperCoverHalf(f,u,s,ti,ha,hb,dc,y0,y1){const g=new T.BufferGeometry(),z0=GL,z1=GL+dc,e0=ti,P_=[],UV=[];
 const V=[[e0,y0,z0],[e0+ha,y0,z0],[e0+ha,y0,z1],[e0,y0,z1],[e0,y1,z0],[e0+hb,y1,z0],[e0+hb,y1,z1],[e0,y1,z1]],F=[[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
 const pt=v=>{const q=FP(f,u+s*v[0],v[2]);return[q[0],v[1],q[1]]};
 for(const q of F){const fl=s<0;for(const i of fl?[0,2,1,0,3,2]:[0,1,2,0,2,3]){const v=V[q[i]],w=pt(v);P_.push(...w);UV.push(v[0]+v[2],v[1]/4)}}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(P_),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.computeVertexNormals();
 const gg=new T.Group();gg.add(new T.Mesh(g,MAT.alum));scn.add(gg);KIT.take(gg)}
// the outside of floors fLo..fHi: columns and corner panels continuous, between every two openings (window rows, the MER louver
// band) a spandrel band -- from the head of the one below to the sill of the one above -- one under the lowest and one capping the top
function facade(fLo,fHi,stopAtHead){const O={phys:false,sub:false},dc=CLAD-GL,open=[],BL=[];   // stopAtHead: the run above starts at fHi's window head (no overlap)
 for(let f=fLo;f<=fHi;f++){const w=WIN(f);if(LOUV_F.includes(f)){const b=LOUV(f);b.f0=f;open.push(b);BL.push(b)}else if(w)open.push([FY(f)+w.s,FY(f)+w.h])}
 const lv=BL.length>0,top=fHi>=110?CROWN_TOP():stopAtHead?FY(fHi)+WIN(fHi).h:FY(nextF(fHi))+WIN(nextF(fHi)).s,y0=fLo==9?FY(9)-5.25:open[0][0]-SPAN,y1=top,heads=open.map(o=>o[1]).concat(BL.map(b=>b[0]));
 const bands=[[y0,open[0][0]]];for(let i=0;i+1<open.length;i++)bands.push([open[i][1],open[i+1][0]]);if(open[open.length-1][1]<top-.01)bands.push([open[open.length-1][1],top]);
 // the cover zones: plain, tapering out over the spandrel under a louver band, wide in it, tapering back over the spandrel over it (at
 // the crown: over the closed spandrel up to the fascia)
 const zones=[];{let cur=fLo==9?open[0][0]:y0;   /* (from 9: the covers under its stool are the base's -- 29_ybase.js) */for(const LB of BL){const i=open.indexOf(LB),a=open[i-1][1],b=open[i+1]?open[i+1][0]:y1;
  if(LB.f0!=108){zones.push([cur,a,0,0],[a,LB[0],0,1],[LB[0],LB[1],1,1]);if(b>LB[1]+.01)zones.push([LB[1],b,1,0]);cur=b}   // 75 / 76: as built (unchanged -- the user)
  else{const C=crownY();zones.push([cur,C.H106,0,0],[C.H106,C.S107,0,'c'],[C.S107,C.Yb,'c','c'],[C.Yb,y1,'s','s']);cur=y1}}if(cur<y1-.01)zones.push([cur,y1,0,0])}   // 108: the crown (bandSheet)
 for(let fi=0;fi<4;fi++){const f=FACES[fi],ry=FRY(f),P=(u,d)=>FP(f,u,d);
  // aluminium column covers, split by the washer-track groove (stainless liners)
  // in a louver band the covers widen (2'-0 1/2" between the corner columns), tapering out over the spandrels under and over it,
  // and the washer track's aluminium projections stand 7" proud with polished stainless faces (5" apart); over the same spandrels the
  // projections slope back to the cover's face (A-AB-315: from the bottom of 75's spandrel and the top of 77's, flush, to 7" at the band)
  for(const [u,w] of COLS_U){const W2=Math.abs(u)<QC-CWC?2.04:w,inner=Math.abs(u)<QC-CWC;
   const wd=k=>k===1?W2:k==='c'?1.0:w;                                                           // (the crown: every cover, the corner columns too, narrows to 1'-0" -- the user)
   for(const [za,zb,ka,kb] of zones){if(zb-za<.005)continue;const wa=wd(ka),wb=wd(kb);
    for(const s of [-1,1]){const cc=Math.abs(u)>=QC-CWC&&u*s>0?CCO:CCI,hf=(w_,k)=>k==='c'&&Math.abs(u)>=QC-CWC?cc-TRK/2:(w_-TRK)/2,ha=hf(wa,ka),hb=hf(wb,kb);   // (the crown's corner cover: 1'-0 1/4" off centre -- A-AB-324 C)
     if(ka=='s'){}                                                                                   // (the crown above the 107 head: bandSheet())
     else if(ka==kb){const e=P(u+s*(TRK+ha)/2,GL+dc/2);W.obox(e[0],e[1],ha,dc,ry,za,zb,MAT.alum,{tag:'column',sub:false})}
     else taperCoverHalf(f,u,s,TRK/2,ha,hb,dc,za,zb)
     if(ka===1&&kb===1){const l=P(u+s*(TRK/2+.0835),CLAD-.06+PJ/2),sf=P(u+s*(TRK/2+.09),CLAD+PJ+.004);W.obox(l[0],l[1],.167,.12+PJ,ry,za,zb,MAT.alum,O);W.obox(sf[0],sf[1],.186,.024,ry,za,zb,MAT.steel,O)}
     else{const l=P(u+s*(TRK/2-.008),CLAD-.06);W.obox(l[0],l[1],.016,.12,ry,za,zb,MAT.steel,O);if(ka!=kb&&(ka===1||kb===1))taperProj(f,u,s,za,zb,(ka===1)*PJ,(kb===1)*PJ)}}}
   const g=P(u,GL+(dc-.12)/2);W.obox(g[0],g[1],TRK,dc-.12,ry,y0,y1,MAT.alum,O);
   for(const LB of BL)if(Math.abs(u)<QC-CWC){if(LB.f0!=108){const bk=P(u,GL/2-.3);W.obox(bk[0],bk[1],W2-.1,GL+.6,ry,LB[0],LB[1],MAT.alum,{tag:'column',sub:false})}
    else if(Math.round(Math.abs(u)/PITCH)%2==1){const bk=P(u,(GL-.83+GL)/2);W.obox(bk[0],bk[1],1.0,.85,ry,LB[0],LB[1],MAT.alum,{tag:'column',sub:false})}}}   /* (the crown, A-AB-318 F: the wide column's steel in its aluminium, 1'-0"; the 7" tube) */
  // spandrels: one panel per band between the corner columns, a dark lip along its top and bottom
  const sw0=2*(QC-CWC),CY_=fHi>=110?crownY():null,c=P(0,GL+.02+SPD/2),cl=P(0,GL+.02+(SPD+.05)/2);
  for(const [b,t] of bands){const sw=CY_&&b>CY_.H106-.05?2*CROWN_HW:sw0;W.obox(c[0],c[1],sw,SPD,ry,b+.07,t-.07,MAT.spandrel,O);   // (the crown's: out to the narrowed corner cover)
   W.obox(cl[0],cl[1],sw,SPD+.05,ry,b+.005,b+.07,MAT.lip,O);W.obox(cl[0],cl[1],sw,SPD+.05,ry,t-.07,t-.005,MAT.lip,O)}
  for(const LB of BL){louvers(fi,LB.f0);if(LB.f0==108)bandSheet(fi)}
  // horizontal panel joints: a thin darker seam around every column cover at each window-head line (and at the louver band's edges)
  //      and (photos, the user) three more above the MER band, at the sill lines of the three window rows over it
  const seams=heads.concat(...BL.map(LB=>{const iL=open.indexOf(LB);return open.slice(iL+1,iL+4).map(o=>o[0])}));
  const CY=fHi>=110?crownY():null;
  for(const [u,w] of COLS_U){const c=P(u,(GL+CLAD)/2+.003),inn=Math.abs(u)<QC-CWC;for(const h of seams){if(CY&&h>CY.Yb-.05)continue;const ww=CY&&inn&&h>CY.S107-.05?1.0:w;W.obox(c[0],c[1],ww+.012,CLAD-GL+.006,ry,h-.02,h+.02,MAT.cladSeam,O)}}
  // corner (A-312 / photo): the panel is set back from the corner columns' faces -- a short return parallel to each face at the
  // setback depth, then the diagonal between the returns; three vertical panels with a seam between each, joints at the head line
  const g=FACES[(fi+1)%4],G=(u,d)=>FP(g,u,d),C=cornerLine(fi,CSET,CRET),off=[-C.dn[0]*.05,-C.dn[1]*.05];
  W.obox(C.m[0]+off[0],C.m[1]+off[1],C.L,.1,C.ry,y0,y1,MAT.alum,O);
  if(CY)for(const [F_,Q_,s_] of [[P,ry,1],[G,FRY(g),-1]]){const u0=29*PITCH+CCO,c=F_(s_*(u0+QC)/2,CSET+.05);W.obox(c[0],c[1],QC-u0+.02,.1,Q_,CY.H106,y1,MAT.alum,O)}   // (the crown: across the narrowed corner column's outer side)
  for(const [F_,Q_,s_] of [[P,ry,1],[G,FRY(g),-1]]){const c=F_(s_*(QC+CRET/2),CSET+.05);W.obox(c[0],c[1],CRET,.1,Q_,y0,y1,MAT.alum,O);
   for(const h of heads)W.obox(c[0],c[1],CRET,.1+.012,Q_,h-.02,h+.02,MAT.cladSeam,O)}
  for(const h of heads)W.obox(C.m[0]+off[0],C.m[1]+off[1],C.L,.1+.012,C.ry,h-.02,h+.02,MAT.cladSeam,O);
  const ya=CY?CY.H106:y1;for(const k of [-1,1]){const t=k/6*C.L,ux=-C.dn[1],uz=C.dn[0],q=[C.m[0]+ux*t-C.dn[0]*.103,C.m[1]+uz*t-C.dn[1]*.103];W.obox(q[0],q[1],.04,.006,C.ry,y0,ya,MAT.cladSeam,O)}
  // the crown's corner panels (A-AB-321 D / 324 C / 323 A): 1'-11 1/8" + 3'-4" + 1'-11 1/8" on the diagonal, from 106's head to the fascia
  if(CY)for(const k of [-1,1]){const t=k*20/12/7.1875*C.L,ux=-C.dn[1],uz=C.dn[0],q=[C.m[0]+ux*t-C.dn[0]*.103,C.m[1]+uz*t-C.dn[1]*.103];W.obox(q[0],q[1],.04,.006,C.ry,ya,y1,MAT.cladSeam,O)}}}
// ---- light fixtures.  Every lens / bulb is registered in FIX for the GPU light (11_light.js): position, power P, emitter length
//      + direction (len, o) for the long fixtures, cid = the circuit that feeds it, col; the emission lobe: omni (bare bulbs, sign
//      faces) or b + (1-b) cos^m about en (default: straight down, b 0, m 1 = Lambertian).
const FIX=[];
// lay-in troffer in one tile cell (2' x 4', 4' side along o; o = 's': a 2' x 2' cell): flush frame + lens.  kind N = a 1' x 4'
// fixture in the cell, Q = a 2' x 2' in its middle
function troffer(Y,x,z,o,cid,k){const nw=k=='N'?.45:.95,hx=o=='x'&&k!='Q'?1.95:o=='x'?.95:nw,hz=o=='z'&&k!='Q'?1.95:o=='z'?.95:nw;W.box(x-hx,z-hz,x+hx,z+hz,Y+CEIL-.012,Y+CEIL+.01,{s:MAT.frame,t:MAT.frame,b:POWER.lens(cid)},{phys:false});
 FIX.push({x,y:Y+CEIL-.02,z,P:o=='s'||k=='Q'?8:k=='N'?9:14,len:o=='s'||k=='Q'?0:4,o,cid})}
// porcelain lampholder + bare bulb on a ceiling or a wall: (x,y,z) on the surface, out = [dx,dz] for a wall (null: the ceiling)
const LH_A=new T.CylinderGeometry(.21,.22,.13,14),LH_B=new T.CylinderGeometry(.09,.12,.12,10),LH_C=new T.SphereGeometry(.13,12,8);
function lampholder(x,y,z,out,cid){const g=new T.Group();g.position.set(x,y,z);g.rotation.order='YXZ';
 if(out){g.rotation.y=Math.atan2(out[0],out[1]);g.rotation.x=PI/2}else g.rotation.x=PI;      // local +y = out of the surface
 for(const [geo,m,y] of [[LH_A,MAT.porcelain,.065],[LH_B,MAT.porcelain,.19],[LH_C,POWER.lens(cid),.37]]){
  const k=new T.Mesh(geo,m);k.position.y=y;g.add(k)}KIT.take(g);
 FIX.push({x:x+(out?out[0]*.37:0),y:y-(out?0:.37),z:z+(out?out[1]*.37:0),P:7,omni:true,cid})}
// surface-mounted 4' wrap-around fluorescent: a white enamel channel on the mounting surface, the prismatic acrylic wrap lens
// around it, white end caps.  (x,y,z) = the centre of the fixture's back on the surface; n = null on a ceiling (it hangs under
// it), or [nx,nz] = out of the wall it is on (lying along the wall); o = its length direction ('x' | 'z')
const STRIP_LENS=(()=>{const s=new T.Shape();s.moveTo(-.25,-.04);s.lineTo(-.25,-.19);s.quadraticCurveTo(-.25,-.3,-.14,-.3);s.lineTo(.14,-.3);s.quadraticCurveTo(.25,-.3,.25,-.19);s.lineTo(.25,-.04);s.lineTo(-.25,-.04);return s})();
function surfaceStrip(x,y,z,o,cid,n){const L=4,g=grp(x,y,z),Z=new T.Vector3(o=='x'?1:0,0,o=='x'?0:1),Y=n?new T.Vector3(-n[0],0,-n[1]):new T.Vector3(0,1,0),X=new T.Vector3().crossVectors(Y,Z);
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,Z));
 part(g,new T.BoxGeometry(.4,.05,L+.06),MAT.signWhite,0,-.025,0);                                   // channel
 part(g,xt(STRIP_LENS,L-.1,0),POWER.lens(cid));                                                   // wrap lens
 for(const s of [-1,1])part(g,xt(STRIP_LENS,.05,.008),MAT.signWhite,0,0,s*(L/2-.02));              // end caps
 KIT.take(g);
 if(n)FIX.push({x:x+n[0]*.3,y,z:z+n[1]*.3,P:12,len:4,o,en:[n[0],0,n[1]],b:.15,cid});else FIX.push({x,y:y-.32,z,P:13,len:4,o,b:.3,cid})}   // the wrap lens sends some light sideways
// recessed downlight: trim ring + lens (merged with the rest by KIT); yc = the ceiling's height over the slab (default CEIL)
const DL_RING=new T.CylinderGeometry(.42,.42,.03,24),DL_LENS=new T.CylinderGeometry(.33,.33,.02,24);
function downlight(Y,x,z,cid,yc,P){const c=Y+(yc||CEIL),g=grp(x,c,z);part(g,DL_RING,MAT.steel,0,-.01,0);part(g,DL_LENS,POWER.lens(cid),0,-.02,0);KIT.take(g);FIX.push({x,y:c-.03,z,P:P||8,m:2,cid})}
// room-by-room lay-in ceilings from the planner: tiles over each area (pushed 0.2' under the walls), tees, troffers, seams at breaks
function ceilings(Y,list,breaks,circ,cut){   // circ(x,z,kind) -> circuit id; a light of kind R is a lampholder in the middle of its tile; cut: openings (a well over)
 cut=cut||[];const inC=(x,z,m)=>cut.some(q=>x>q[0]-m&&x<q[2]+m&&z>q[1]-m&&z<q[3]+m);
 const B=(x0,z0,x1,z1,y0,y1,ms,sk)=>{for(const r of rectMinus(x0,z0,x1,z1,cut))W.box(r[0],r[1],r[2],r[3],y0,y1,ms,{phys:false,skip:sk})};   // sk: faces not built (a ceiling's top and edges: above it / under the walls)
 // each area pushed 0.2' under the walls on its free edges; toward a neighbouring area only half the way to it (no overlaps)
 const ALL=list.flatMap(c=>c.kind=='drywall'||c.kind=='layin'?c.rects:[]),gap=(r,k)=>{let g=1;for(const q of ALL){if(q===r||!(k%2==0?q[1]<r[3]-.05&&q[3]>r[1]+.05:q[0]<r[2]-.05&&q[2]>r[0]+.05))continue;
   const d=k==0?r[0]-q[2]:k==1?r[1]-q[3]:k==2?q[0]-r[2]:q[1]-r[3];if(d>-.06&&d<g)g=d}return Math.max(0,g)},
  X=r=>[0,1,2,3].map(k=>r[k]+(k<2?-1:1)*Math.min(.2,gap(r,k)/2));   // (two areas a wall's thickness apart meet in its middle)
 for(const c of list){
  if(c.kind=='drywall'){for(const r0 of c.rects){const r=X(r0);B(r[0],r[1],r[2],r[3],Y+CEIL,Y+CEIL+.05,MAT.paintW,'tnswe')}   // painted gypsum ceiling + downlights
   for(const [x,z] of c.cans||[])if(!inC(x,z,.6))downlight(Y,x,z,circ(x,z));continue}
  if(c.kind!='layin')continue;
  for(const r0 of c.rects){const r=X(r0);B(r[0],r[1],r[2],r[3],Y+CEIL,Y+CEIL+.05,MAT.ceilTile,'tnswe')}
  for(const [o,k,a,b] of c.tees){if(o=='z')B(k-.04,a,k+.04,b,Y+CEIL-.012,Y+CEIL+.05,MAT.grid,'t');else B(a,k-.04,b,k+.04,Y+CEIL-.012,Y+CEIL+.05,MAT.grid,'t')}
  for(const [x,z,o,k] of c.lights){if(inC(x,z,1.2))continue;if(k=='R')lampholder(x,Y+CEIL,z,null,circ(x,z,k));else troffer(Y,x,z,o,circ(x,z,k),k)}}
 for(const [o,k,a,b] of breaks||[]){if(o=='H')B(a,k-.07,b,k+.07,Y+CEIL-.015,Y+CEIL+.05,MAT.grid,'t');else B(k-.07,a,k+.07,b,Y+CEIL-.015,Y+CEIL+.05,MAT.grid,'t')}
 // round each opening: a painted fascia from the ceiling up to the slab over it
 for(const q of cut){const top=Y+FT(Y),e=.05,ed=q[4]||'nswe';for(const [k,r] of [['n',[q[0]-e,q[1]-e,q[2]+e,q[1]]],['s',[q[0]-e,q[3],q[2]+e,q[3]+e]],['w',[q[0]-e,q[1],q[0],q[3]]],['e',[q[2],q[1],q[2]+e,q[3]]]])
  if(ed.includes(k))W.box(r[0],r[1],r[2],r[3],Y+CEIL-.01,top,MAT.paintW,{phys:false})}}   // (q[4]: the edges that get one -- none along a wall)
