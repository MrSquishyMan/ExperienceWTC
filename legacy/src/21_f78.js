// ---------------------------------------------------------------------------------------------------------------
// 1 WTC FLOOR 78: THE ZONE III SKY LOBBY (tools/f78_plan.py; A-B-137, A-AB-227 plan, A-AB-229 elevations, A-AB-231 reflected
// ceiling, A-AB-232 / 233 / 234 corridor details, F-1-78 (1998) for the ends, the 2001 photos).
//   main corridor   verde antique marble walls to 9'-7 3/4", the shuttles' entrances set back in it (J / 233), the local lobbies
//                   open off the south side; along each wall top a lens band, from it a plaster curve (R 1'-9") up to the flat crown
//                   (11'-5"), thin seams at the plaster rib lines, a plaster end wall closing the vault over each end, a glass-rod
//                   chandelier in a round pocket in each bay; floor: dark speckled carpet in a verde border, verde bands across at the
//                   seams; at the cross corridors the alcove's side borders run across to the north cross corridor (no band across a
//                   mouth), a band at each pair of doors.  No carpet diamonds in the corridor or the lobbies
//   local lobbies   as the typical floors' (localLobby: winglets to the lens bands, travertine with no base, white marble at the cars), carpet in
//                   the sky lobby's gray, the back wall three full-height panels of bead-studded mirror stainless in stainless trim (its only base);
//                   a black triangular bank sign flag-mounted on the winglet at each end of the marble pier between each pair of lobbies
//   south alcove    6'-6" x 8'-5 1/2" in marble off the corridor, the stainless and glass pair at its far end (F / 233), square tile at the
//                   lens line over it, the exit sign flush on the marble over the doors, a verde border round a carpet runner
//   ends (1998)     the end corridors out to the windows: light green paint on the two walls that carry the main corridor's sides out to the
//                   glass (and the shaft faces in them) and on the convector enclosure between them; every wall running north or south off
//                   that strip (the corridor's end stubs, the escalator halls, the stair corridors) in the typical cream; the perimeter
//                   columns in the corridor's width in verde, face and sides; in each window bay two carpet diamonds on the axis, a backless
//                   wooden bench at the window and two plants each side of it; suspended acoustic tile at 9'-8" (2' grid, recessed downlights
//                   centred in each area); round 79's escalator well the ceiling stops at plaster fascias up to the slab; no guard round the
//                   west well in 78's floor
//   building directory (zone III): a glossy black panel set into the marble, its listing in yellow, centred between the alcove and
//                   lobby D; the starter's panel (32_starter.js) on the other side
// Circuits (E-A-115): the sky lobby hall, its ends and chandeliers on ERP-C 78A MAIN CORRIDOR LTG; the local lobbies on its ELEV LOBBY LTG.
// ---------------------------------------------------------------------------------------------------------------
// the bank signs' black numerals (21_f78.js): a plain stroke font, unit height, each glyph a list of polylines and its width
const BANK_GLYPH=(()=>{const ring=(cx,cy,rx,ry)=>{const p=[];for(let i=0;i<=20;i++){const a=i/20*2*PI;p.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return p};
 const G={'0':{w:.56,p:[ring(.28,.5,.23,.47)]},'1':{w:.34,p:[[[.05,.8],[.24,1],[.24,0]]]},
  '2':{w:.56,p:[[[.05,.78],[.1,.92],[.22,1],[.36,.99],[.47,.9],[.51,.76],[.47,.6],[.04,0],[.53,0]]]},
  '3':{w:.56,p:[[[.05,.88],[.16,.98],[.3,1],[.44,.96],[.5,.85],[.5,.68],[.42,.57],[.24,.53],[.42,.5],[.5,.4],[.52,.22],[.45,.07],[.3,0],[.16,.01],[.04,.1]]]},
  '4':{w:.56,p:[[[.4,0],[.4,1],[.03,.32],[.55,.32]]]},
  '5':{w:.56,p:[[[.48,1],[.11,1],[.07,.56],[.2,.62],[.34,.63],[.46,.56],[.52,.42],[.52,.2],[.45,.07],[.31,0],[.16,.01],[.04,.1]]]},
  '6':{w:.56,p:[[[.47,.9],[.38,.99],[.25,1],[.13,.93],[.06,.76],[.04,.5],[.05,.25],[.12,.07],[.27,0],[.42,.05],[.51,.2],[.51,.38],[.43,.52],[.28,.58],[.13,.52],[.05,.38]]]},
  '7':{w:.56,p:[[[.04,1],[.53,1],[.2,0]]]},'8':{w:.56,p:[ring(.28,.76,.19,.24),ring(.28,.27,.23,.27)]},'-':{w:.44,p:[[[.07,.42],[.37,.42]]]}};
 G['9']={w:.56,p:G['6'].p.map(l=>l.map(([x,y])=>[.56-x,1-y]))};return G})();
{const D=DATA_F78,f=78,Y=FY(f),cid='skylob78',SPR_=9.646,M=MAT,S={phys:false},SF=-24.07,SB=-7.185,X0=-67.4,X1=67.3,VT=.06;
 // the perimeter at the two end corridors: every column that stands in the corridor's width (wholly or partly) has its room-side cover in verde, face
 // and sides; the convector enclosure between the corridor's walls is painted the walls' light green
 const BAY=D.green_z.map(([zn,zs],i)=>({fi:i?1:3,u0:i?zn+.2:-(zs-.2),u1:i?zs-.2:-(zn+.2),zn,zs}));     // (west face: u = -z; east: u = z; the run ends just inside the walls)
 const shell={cols:(fi,u,w)=>BAY.some(b=>b.fi==fi&&u+w/2>b.u0-.25&&u-w/2<b.u1+.25)?M.verde:null,shelf:BAY.map(b=>[b.fi,b.u0,b.u1,M.paintSky])};
 // the shuttles' entrances set back in the verde (the veneer over the wall's corridor face), their recesses floored in it
 const {Yc,lay}=coreFloor(f,D,{holes:ESCALATOR_CUTS(f),circ:(x,z,k)=>LTG(f,x,z,k,true),ownFloor:D.own,noBase:['panel'],shell,entRet:(x,z)=>z<-23.5&&z>-25&&Math.abs(x)<67.5?{m:M.verde,ext:VT,fl:M.verde,ft:.02,top:SPR_}:null});   // (D.own: the floors laid below)
 const SPR=9.646,R=1.75,LW=1.0,YC=SPR+R,YT=D.tile_h;                                                                   // wall top (lens line), the curve's radius, the lens width; crown 11'-5"; tile
 const RIBS=[-40.4,-13.5,13.5,40.4],CH=[-53.9,-27,0,27,53.9],BD=.6,CZ=(SF+SB)/2;
 // ---- the main corridor floor: carpet in a verde border, verde bands across at the seams.  At the cross corridors no band closes either alcove's
 //      mouth: the south alcove's two side borders run straight across the main corridor into the north cross corridor, the carpet between them
 //      runs through from one pair of doors to the other, a verde band at each pair's threshold.  No diamonds here (only in the end bays)
 const AX0=-3.62+.125,AX1=2.79-.125,AZ=1.25-.175,DX0=-2.83,DX1=2.0,DH=8.302,CN=D.cross_n,NX0=CN[0]+.125,NX1=CN[2]-.125,NZ=CN[1]+.175,TB=.5;   // alcove faces, its doors; the north cross corridor's faces, its door wall; threshold band
 W.box(X0,SF,X1,SB,Y,Y+.02,M.verde,S);W.box(AX0,SB,AX1,AZ,Y,Y+.02,M.verde,S);W.box(NX0,NZ,NX1,SF,Y,Y+.02,M.verde,S);
 {const xs=[X0+BD].concat(...RIBS.map(x=>[x-BD/2,x+BD/2]),[AX0,DX0,DX1,AX1],[X1-BD]).sort((a,b)=>a-b);
  for(let i=0;i<xs.length;i+=2){const mid=xs[i]==DX0;W.box(xs[i],mid?NZ+TB:SF+BD,xs[i+1],mid?AZ-VT-TB:SB-BD,Y+.02,Y+.03,M.skyCarpet,S)}}
 // the ends: carpet up to the escalators' landing plates and pits; in each window bay two carpet diamonds on the axis
 const ENDS=D.ends,ALC=D.alcove;                                    // the areas under tile (the plan lists them; tools/fire.py lays the devices out on them)
 const OUT=ESCALATOR_CUTS(f).concat(ESC.landings(f));
 for(const r of ENDS){for(const q of rectMinus(r[0],r[1],r[2],r[3],OUT))W.box(q[0],q[1],q[2],q[3],Y,Y+.025,M.skyCarpet,{phys:false,skip:innerSides(q,r,OUT)})}
 for(const b of D.end_bays)for(const x of b.diamonds)inlayDiamond(x,b.z,Y+.025);
 // ---- marble: a 3/4" verde veneer on the corridor's wall faces up to the lens line, cut round the entrances and the directory; dark honed base
 const DIR={x:12.84,w:6.5,y0:1.67,y1:8.0};
 const clad=(ax,az,bx,bz,nx,nz,y1,cuts)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,ry=Math.atan2(-uz,ux),bk=nz*ux-nx*uz>0?'n':'s',SV={phys:false,skip:bk},SW={tag:'wall',skip:bk};let u=0;   // (bk: the back, against the wall -- not built)
  for(const [a,b,h,lo] of (cuts||[]).concat([[L,L,0,0]]).sort((p,q)=>p[0]-q[0])){if(a-u>.05){const c=[ax+ux*(u+a)/2+nx*VT/2,az+uz*(u+a)/2+nz*VT/2];W.obox(c[0],c[1],a-u,VT,ry,Y,Y+y1,M.verde,SW);W.obox(c[0]+nx*.015,c[1]+nz*.015,a-u,VT,ry,Y,Y+.33,M.verdeDark,SV)}
   if(b>a){const c=[ax+ux*(a+b)/2+nx*VT/2,az+uz*(a+b)/2+nz*VT/2];if(h<y1)W.obox(c[0],c[1],b-a,VT,ry,Y+h,Y+y1,M.verde,SV);if(lo>0){W.obox(c[0],c[1],b-a,VT,ry,Y,Y+lo,M.verde,SV);W.obox(c[0]+nx*.015,c[1]+nz*.015,b-a,VT,ry,Y,Y+.33,M.verdeDark,SV)}}u=Math.max(u,b)}};
 for(const w of D.walls){const [ax,az]=w.a,[bx,bz]=w.b,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L;
  for(const sd of [1,-1]){const nx=uz*sd,nz=-ux*sd,o=w.t/2,px=(ax+bx)/2+nx*(o+.5),pz=(az+bz)/2+nz*(o+.5);
   if(!(px>X0-.6&&px<X1+.6&&pz>SF-.1&&pz<SB+.1))continue;
   const cuts=w.ops.map(q=>[q.c-q.w/2,q.c+q.w/2,q.type=='elev'?SPR:q.h,0]);                     // (the shuttles' recess runs up to the lens band)
   if(nz<-.5&&az>-7.5&&az<-6.5){const d0=Math.max(Math.min(ax,bx),DIR.x-DIR.w/2),d1=Math.min(Math.max(ax,bx),DIR.x+DIR.w/2);if(d1-d0>.01)cuts.push(ux>0?[d0-ax,d1-ax,DIR.y1,DIR.y0]:[ax-d1,ax-d0,DIR.y1,DIR.y0])}   // (on each wall it spans, its own part)
   if(Math.abs(uz)<.01){const lo=Math.min(ax,bx),hi=Math.max(ax,bx);if(lo<X0)cuts.push(ux>0?[-1,X0-ax,SPR,0]:[ax-X0,L+1,SPR,0]);if(hi>X1)cuts.push(ux>0?[X1-ax,L+1,SPR,0]:[-1,ax-X1,SPR,0])}   // (the veneer stops at the corridor's ends)
   clad(ax+nx*o,az+nz*o,bx+nx*o,bz+nz*o,nx,nz,SPR,cuts)}}
 // the two alcoves (south: A-AB-229 / F, L / 233; north, the north cross corridor: the same, the user): verde on the side walls up to the tile at
 // the lens line, each side's veneer run out to the face of the corridor's veneer (a strip closes the corner from the corridor wall's end -- no
 // piece laps another); the end wall verde round the stainless frame (jambs to the ceiling, the head between them over the 8'-3 5/8" doors);
 // the dark honed base along both sides and the end wall, wrapped round the mouth's corners into the corridor's; the floor a verde border
 // round a carpet runner the doors' width (laid with the corridor's floor above; 04_walls.js hangs the doors and frame)
 const alcove=(x0,x1,zd,s,zl,dc)=>{   // x0 / x1: the side walls' faces; zd: the door wall's face; s: +1 runs south from the corridor, -1 north; zl: the corridor wall's line; dc: the doors' centre
  const HW=D.walls.filter(w=>Math.abs(w.a[1]-w.b[1])<.01&&Math.abs(w.a[1]-zl)<.15),dx0=dc-2.415,dx1=dc+2.415,bk=s>0?'s':'n',zt=zd-s*VT,BS=.015,VD={tag:'wall'},sb=(a,b,c,d,y0,y1,m,o)=>W.box(Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d),y0,y1,m,o);
  for(const e of [-1,1]){const c=HW.filter(w=>e<0?Math.max(w.a[0],w.b[0])<x0+.01:Math.min(w.a[0],w.b[0])>x1-.01).sort((p,q)=>e<0?Math.max(q.a[0],q.b[0])-Math.max(p.a[0],p.b[0]):Math.min(p.a[0],p.b[0])-Math.min(q.a[0],q.b[0]))[0],
    xw=e<0?Math.max(c.a[0],c.b[0]):Math.min(c.a[0],c.b[0]),zm=c.a[1]-s*(c.t/2+VT),xs=e<0?x0:x1,xi=xs-e*VT;   // the corridor wall's end; its veneer's face; the side face; the veneer's face
   sb(xs,zm,xi,zd,Y,Y+SPR,M.verde,{tag:'wall',skip:e<0?'w':'e'});                                                              // the side
   if(Math.abs(xs-xw)>.001)sb(xw,zm,xs,zm+s*VT,Y,Y+SPR,M.verde,VD);                                                               // the corner strip
   sb(xw,zm-s*BS,xi-e*BS,zm,Y,Y+.33,M.verdeDark,S);sb(xi,zm,xi-e*BS,zt-s*BS,Y,Y+.33,M.verdeDark,S)}                              // base: round the corner, along the side
  for(const [a,b,y0] of [[x0+VT,dx0,0],[dx1,x1-VT,0],[dx0+.25,dx1-.25,DH+.25]]){sb(a,zt,b,zd,Y+y0,Y+SPR,M.verde,{tag:'wall',skip:bk});if(!y0)sb(a,zt-s*BS,b,zt,Y,Y+.33,M.verdeDark,S)}};
 alcove(AX0,AX1,AZ,1,-6.93,-0.415);alcove(NX0,NX1,NZ,-1,-24.22,-0.395);
 // ---- the ceiling (A-AB-232): along each wall top the lens band (a white frame, joints every 4'), from its inner edge the plaster curve up
 //      to the flat crown; a thin seam across at each rib line; a round plaster pocket (2'-7 1/4") over each chandelier; plaster end walls
 const W_=SB-SF,N=12,half=[[LW,SPR]];for(let i=1;i<=N;i++){const a=i/N*PI/2;half.push([LW+R*(1-Math.cos(a)),SPR+R*Math.sin(a)])}
 const full=half.concat(half.slice().reverse().map(([z,y])=>[W_-z,y]));
 const vault=(a,b)=>{const P=[],I=[],UV=[];full.forEach(([z,y],i)=>{for(const x of [a,b]){P.push(x,Y+y,SF+z);UV.push(x/4,i/4)}});
  for(let i=0;i+1<full.length;i++){const k=2*i;I.push(k,k+1,k+2,k+1,k+3,k+2)}   // (wound to face down into the corridor)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));g.computeVertexNormals();
  const gg=new T.Group();gg.add(new T.Mesh(g,M.vaultPlaster));scn.add(gg);KIT.take(gg)};
 const bays=[X0].concat(RIBS,[X1]);for(let i=0;i+1<bays.length;i++)vault(bays[i]+(i?.02:0),bays[i+1]-(i+2<bays.length?.02:0));
 for(const x of RIBS){const g=new T.Group();scn.add(g);for(let i=0;i+1<full.length;i++){const [z0,y0]=full[i],[z1,y1]=full[i+1],L=Math.hypot(z1-z0,y1-y0);
   part(g,new T.BoxGeometry(.04,.03,L),M.grid,x,Y+(y0+y1)/2+.012,SF+(z0+z1)/2,-Math.atan2(y1-y0,z1-z0),0,0)}KIT.take(g)}   // the rib seam (a shadow reveal)
 // the vault's end walls: plaster across the corridor from the tile line up to the curve, over the opening into each end corridor
 for(const [x,s] of [[X0,-1],[X1,1]]){const sh=new T.Shape();sh.moveTo(0,YT-.02);sh.lineTo(0,SPR+.4);for(const [z,y] of full)sh.lineTo(z,y);sh.lineTo(W_,SPR+.4);sh.lineTo(W_,YT-.02);sh.lineTo(0,YT-.02);
  const g=grp(x+s*.15,Y,SF);part(g,xt(sh,.3,0),M.vaultPlaster,0,0,0,0,-PI/2,0);KIT.take(g)}
 for(const [z0,s] of [[SF,1],[SB,-1]]){const za=z0+s*.06,zb=z0+s*LW,zc=(za+zb)/2;
  W.box(X0,Math.min(za,zb),X1,Math.max(za,zb),Y+SPR-.02,Y+SPR,POWER.lens(cid),{phys:false,skip:'t'});
  W.box(X0,Math.min(z0,za+s*.008),X1,Math.max(z0,za+s*.008),Y+SPR-.06,Y+SPR+.4,M.paintW,{phys:false,skip:s>0?'n':'s'});                                                // the frame against the marble
  for(let x=X0;x<=X1;x+=4)W.box(x-.03,Math.min(za,zb),x+.03,Math.max(za,zb),Y+SPR-.04,Y+SPR,M.paintW,{phys:false,skip:'t'});
  W.box(X0,Math.min(zb,zb-s*.04),X1,Math.max(zb,zb-s*.04),Y+SPR-.04,Y+SPR,M.paintW,{phys:false,skip:'t'});
  for(let x=X0+2;x<X1-1;x+=4)FIX.push({x,y:Y+SPR-.03,z:zc,P:5,len:4,o:'x',cid})}
 const PR=2.6/2;for(const cx of CH){
  const ring=new T.Mesh(new T.CylinderGeometry(PR,PR,.42,40,1,true),M.vaultPlaster);ring.material.side=T.DoubleSide;ring.position.set(cx,Y+YC+.21,CZ);scn.add(ring);
  const top=new T.Mesh(new T.CircleGeometry(PR,40),M.vaultPlaster);top.rotation.x=PI/2;top.position.set(cx,Y+YC+.42,CZ);scn.add(top);
  const stop=new T.Mesh(new T.TorusGeometry(PR+.03,.03,6,48),M.vaultPlaster);stop.rotation.x=PI/2;stop.position.set(cx,Y+YC,CZ);scn.add(stop)}
 // ---- chandeliers (photo): a round brass canopy up in the pocket, tiers of clear glass rods hanging close round it, each smaller and lower
 const ROD=new T.CylinderGeometry(.028,.022,1,6);
 for(const cx of CH){const g=grp(cx,Y+YC+.4,CZ),lit=new T.Group();lit.position.copy(g.position);scn.add(lit);
  part(g,new T.CylinderGeometry(1.18,1.18,.05,40),M.brass,0,-.03,0);
  for(const [r,top,len,n] of [[1.08,-.08,.75,58],[.86,-.42,.78,46],[.6,-.78,.7,32],[.32,-1.08,.55,16]]){part(g,new T.TorusGeometry(r,.015,5,48),M.brass,0,top,0,PI/2);
   for(let i=0;i<n;i++){const a=(i+(n%2?.5:0))/n*2*PI,l=len*(.82+.36*rand());const k=part(g,ROD,M.crystal,Math.cos(a)*r,top-l/2,Math.sin(a)*r);k.scale.y=l;
    if(i%2==0)part(g,new T.BoxGeometry(.07,.02,.03),M.brass,Math.cos(a)*r,top-.02,Math.sin(a)*r,0,-a,0)}}
  for(const [r,y] of [[.7,-.45],[.35,-.9]])for(let i=0;i<6;i++){const a=i/6*2*PI,b=new T.Mesh(new T.SphereGeometry(.07,10,8),POWER.lens(cid));b.position.set(Math.cos(a)*r,y,Math.sin(a)*r);lit.add(b)}
  KIT.take(g);KIT.take(lit);FIX.push({x:cx,y:Y+YC-.5,z:CZ,P:16,omni:true,cid,col:[1,.93,.82]})}
 // ---- local lobbies: the typical floors', the sky lobby's carpet, the back wall in three panels of bead-studded mirror in stainless trim
 for(const r of D.rooms.filter(q=>q.kind=='lobby'))localLobby(f,D,Yc,lay,'elob78',{rect:r.rects[0],back:M.dotMirror,backN:3,trim:true,carpet:M.skyCarpet,noInlay:true});
 // ---- the ends and cross corridors: suspended acoustic tile at 9'-8" on a 2' grid with recessed downlights, stopping round the wells
 const CUT=D.end_cut;                                                                                                 // (79's escalator well over the east hall)
 for(const r of ENDS.concat([ALC,CN])){const ya=r==ALC||r==CN?D.alcove_h:YT,cut=CUT.filter(q=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1]);
  for(const q of rectMinus(r[0],r[1],r[2],r[3],cut))W.box(q[0],q[1],q[2],q[3],Y+ya,Y+ya+.05,M.ceilTile,{phys:false,skip:'tnswe'});
  for(let x=Math.ceil(r[0]/2)*2;x<r[2];x+=2)for(const q of rectMinus(x-.02,r[1],x+.02,r[3],cut))W.box(q[0],q[1],q[2],q[3],Y+ya-.012,Y+ya,M.grid,{phys:false,skip:'t'});
  for(let z=Math.ceil(r[1]/2)*2;z<r[3];z+=2)for(const q of rectMinus(r[0],z-.02,r[2],z+.02,cut))W.box(q[0],q[1],q[2],q[3],Y+ya-.012,Y+ya,M.grid,{phys:false,skip:'t'});
  for(const [x,z] of D.end_cans)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])downlight(Y,x,z,cid,ya,7)}
 // the fascias round 79's well: plaster from the tile up to 79's slab, the hall's south wall under the escalators' truss
 {const top=FY(79)-.33,[x0,z0,x1,z1]=CUT[0];W.box(x0,z0-.05,x1,z0+.05,Y+YT-.02,top,M.vaultPlaster,S);W.box(x1-.05,z0,x1+.05,z1,Y+YT-.02,top,M.vaultPlaster,S);W.box(x0-.05,z0,x0+.05,z1,Y+YT-.02,top,M.vaultPlaster,S)}
 {const u=ESC.U.find(q=>q.lo==78),zz=23.6,yt=Math.min(YT,(zz-u.zl)*Math.tan(PI/6)-3.8);W.box(67.3,zz-.225,76.9,zz+.225,Y,Y+yt,M.paint,{tag:'wall'});W.box(67.3,zz-.225,76.9,zz+.225,Y+yt,Y+yt+.05,M.vaultPlaster,S)}
 // ---- the ends' shaft and mass faces (the AC shafts, the chases along the end corridors and stair corridors): painted as the walls they stand in --
 //      light green along the end corridor's two sides (D.green_z), the typical cream on every face running north or south off it
 const green=(k,x,z)=>(k=='n'||k=='s')&&Math.abs(x)>67.5&&D.green_z[x<0?0:1].some(g=>Math.abs(z-g)<.5);
 const WR=D.walls.map(w=>{const h=w.t/2,v=w.a[0]==w.b[0];return[Math.min(w.a[0],w.b[0])-(v?h:0),Math.min(w.a[1],w.b[1])-(v?0:h),Math.max(w.a[0],w.b[0])+(v?h:0),Math.max(w.a[1],w.b[1])+(v?0:h)]});
 const PAINTED=new Map();                                                                                         // per face plane: the stretches already painted (two masses sharing a face are painted once)
 for(const q of D.masses.concat(D.typical.shafts))for(const [k,r,o] of [['n',[q.x0,q.z0-.012,q.x1,q.z0-.002],[0,-.5]],['s',[q.x0,q.z1+.002,q.x1,q.z1+.012],[0,.5]],['w',[q.x0-.012,q.z0,q.x0-.002,q.z1],[-.5,0]],['e',[q.x1+.002,q.z0,q.x1+.012,q.z1],[.5,0]]]){
  const cx=(r[0]+r[2])/2+o[0],cz=(r[1]+r[3])/2+o[1],ns=k=='n'||k=='s';if(!ENDS.some(e=>cx>e[0]&&cx<e[2]&&cz>e[1]&&cz<e[3]))continue;
  if(WR.some(w=>cx-o[0]*.9>w[0]&&cx-o[0]*.9<w[2]&&cz-o[1]*.9>w[1]&&cz-o[1]*.9<w[3]))continue;                                  // (a wall stands over the face)
  const key=k+(ns?r[1]:r[0]).toFixed(2),did=PAINTED.get(key)||[];PAINTED.set(key,did);
  for(const e of ENDS){let iv=[[Math.max(ns?r[0]:r[1],ns?e[0]:e[1]),Math.min(ns?r[2]:r[3],ns?e[2]:e[3])]];if(!(ns?cz>e[1]&&cz<e[3]:cx>e[0]&&cx<e[2]))continue;
   for(const [p,q2] of did)iv=iv.flatMap(([a,b])=>q2<=a||p>=b?[[a,b]]:[[a,Math.max(a,p)],[Math.min(b,q2),b]]);
   for(const [a,b] of iv){if(b-a<.05)continue;did.push([a,b]);const x=ns?(a+b)/2:cx-o[0],z=ns?cz-o[1]:(a+b)/2;
    W.box(ns?a:r[0],ns?r[1]:a,ns?b:r[2],ns?r[3]:b,Y+.33,Y+YT,green(k,x,z)?M.paintSky:M.paint,S)}}}
 // ---- the end bays' furniture (photos): a backless wooden bench at the window (a 5' seat on four square legs), two plants each side of it in
 //      round planters
 const LEAF=(()=>{const P=[],I=[],n=5,L=2.3;for(let i=0;i<=n;i++){const s=i/n,w=.2*Math.sin(Math.min(1,s*1.25+.08)*PI)**.7,a=.25+1.15*s*s,r=L*s;P.push(-w,r*Math.cos(a)*.95,r*Math.sin(a)+.12*s,w,r*Math.cos(a)*.95,r*Math.sin(a)+.12*s)}
   for(let i=0;i<n;i++){const k=2*i;I.push(k,k+1,k+2,k+1,k+3,k+2,k,k+2,k+1,k+1,k+2,k+3)}   // (both faces)
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));g.computeVertexNormals();return g})();
 for(const b of D.end_bays){const bx=b.bench,sw=.7,sl=2.5;W.box(bx-sw,b.z-sl,bx+sw,b.z+sl,Y+1.3,Y+1.46,M.benchWood,{tag:'bench'});
  for(const dx of [-1,1])for(const dz of [-1,1])W.box(bx+dx*(sw-.2)-.09,b.z+dz*(sl-.3)-.09,bx+dx*(sw-.2)+.09,b.z+dz*(sl-.3)+.09,Y+.025,Y+1.3,M.benchWood,{tag:'bench',skip:'tb'});
  for(const [px,pz] of b.plants){const g=grp(px,Y+.025,pz);part(g,new T.CylinderGeometry(.78,.62,1.5,20),M.planter,0,.75,0);part(g,new T.CylinderGeometry(.7,.7,.04,20),M.soil,0,1.46,0);
   for(let i=0;i<22;i++){const k=part(g,LEAF,M.leaf,0,1.45,0,0,i*2.4+rand()*.5,0),sc=.7+.5*rand()+(i<8?.25:0);k.scale.set(sc,sc*(i<8?1.25:1),sc*(i<8?.55:1))}
   KIT.take(g);W.addPhys(px,pz,.7,.7,0,Y,Y+1.5,'planter')}}
 // ---- bank signs (photo): on the corridor's verde at each end of the marble pier between a pair of lobbies, just under the lens band, a polished
 //      stainless triangular prism standing on the wall (its axis vertical, its nose chamfered), the bank's floors in glowing white on both its faces;
 //      under it the floors again in black numerals mounted on the marble
 {const SW=1.3,SD=.55,SN=.075,SHt=1.0,tri=new T.Shape();tri.moveTo(-SW/2,0);tri.lineTo(SW/2,0);tri.lineTo(SN,SD);tri.lineTo(-SN,SD);tri.lineTo(-SW/2,0);
  const fl=Math.hypot(SW/2-SN,SD),fa=Math.atan2(SD,SW/2-SN),NH=.62,NS=.085;
  for(const [x,t] of [[-48.95,'87-93'],[-32.6,'94-100'],[32.4,'101-107'],[48.4,'79-86']]){const zf=(x<0?-6.96:-6.9)-.225-VT,g=grp(x,Y,zf,[0,-1]),yt=8.0;                     // (its top at 8'-0": the user)
   part(g,xt(tri,SHt,0),M.chromeV,0,yt-SHt/2,0,PI/2,0,0);                                                                       // the prism, yt-SHt .. yt (xt is centred on its depth)
   const tx=canvasTex(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffffff';c.shadowColor='rgba(255,255,255,.95)';c.shadowBlur=18;c.textAlign='center';fitFont(c,t,150,'bold',w*.86);c.textBaseline='middle';c.fillText(t,w/2,h*.5);c.shadowBlur=6;c.fillText(t,w/2,h*.5)});
   const fm=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false});
   for(const e of [-1,1]){const k=part(g,new T.PlaneGeometry(fl-.1,(fl-.1)/2),fm,e*(SW/2+SN)/2+e*Math.sin(fa)*.004,yt-SHt/2,SD/2+Math.cos(fa)*.004,0,e*fa,0)}
   // the numerals: strokes of black bar 3/4" deep, 7 1/2" high, centred under the sign -- condensed (narrower, never shorter) where the
   // whole number would not fit on the pier: it stays 2" clear of the pier's end
   const pier=(()=>{const z0=x<0?-6.96:-6.9;let lo=-1e9,hi=1e9;for(const w of D.walls){if(Math.abs(w.a[1]-z0)>.01||Math.abs(w.b[1]-z0)>.01)continue;const a=Math.min(w.a[0],w.b[0]),s=w.b[0]>w.a[0]?1:-1;
     for(const q of w.ops){const o0=w.a[0]+s*(q.c-q.w/2),o1=w.a[0]+s*(q.c+q.w/2),p0=Math.min(o0,o1),p1=Math.max(o0,o1);if(p1<=x)lo=Math.max(lo,p1);if(p0>=x)hi=Math.min(hi,p0)}}return[lo,hi]})();
   const glyphs=[...t].map(ch=>BANK_GLYPH[ch]),gap=.14,tw=glyphs.reduce((a,q)=>a+q.w,0)+gap*(glyphs.length-1),half=Math.min(x-pier[0],pier[1]-x)-.17,
    sx=Math.min(1,2*half/(tw*NH));let cx=-tw/2*NH*sx;const y0=yt-SHt-.04-NH;                                                     // (just under the prism)
   for(const q of glyphs){for(const pl of q.p)for(let i=0;i+1<pl.length;i++){const [ax,ay]=pl[i],[bx,by]=pl[i+1],dx=(bx-ax)*sx,dy=by-ay,L=Math.hypot(dx,dy)*NH;
     part(g,new T.BoxGeometry(L+NS*NH,NS*NH,.06),M.handleBlack,cx+(ax+bx)/2*NH*sx,y0+(ay+by)/2*NH,.032,0,0,Math.atan2(dy,dx))}cx+=(q.w+gap)*NH*sx}
   KIT.take(g)}}
 // ---- building directory (zone III): a glossy black panel set into the marble (its joints kept), the 2001 listing in yellow
 {const LIST=[[107,'WINDOWS ON THE WORLD  GREATEST BAR ON EARTH  WILD BLUE'],[106,'WINDOWS ON THE WORLD  WINE SCHOOL  BANQUET ROOMS'],[105,'CANTOR FITZGERALD  ESPEED'],[104,'CANTOR FITZGERALD  ESPEED'],
   [103,'CANTOR FITZGERALD  ESPEED'],[102,'CANTOR FITZGERALD  ALLIANCE CONSULTING GROUP'],[101,'CANTOR FITZGERALD  ESPEED'],[100,'MARSH & McLENNAN COMPANIES'],[99,'MARSH & McLENNAN COMPANIES'],
   [98,'MARSH & McLENNAN COMPANIES'],[97,'MARSH & McLENNAN COMPANIES'],[96,'MARSH & McLENNAN  SUMITOMO MITSUI BANKING'],[95,'MARSH & McLENNAN COMPANIES'],[94,'MARSH & McLENNAN  GUY CARPENTER'],
   [93,'MARSH & McLENNAN  FRED ALGER MANAGEMENT'],[92,'CARR FUTURES  LOWER MANHATTAN CULTURAL COUNCIL'],[91,'AMERICAN BUREAU OF SHIPPING  SHIGA BANK'],[90,'DUN & BRADSTREET  CHUGOKU BANK'],
   [89,'DRINKER BIDDLE & REATH  METLIFE'],[88,'JULIEN J. STUDLEY  VIKING SEA FREIGHT'],[87,'MAY DAVIS GROUP  BANK OF KINKI  OKASAN SECURITIES'],[86,'JULIEN J. STUDLEY  ASIATIC CHEMICAL'],
   [85,'THERMO ELECTRON  HYAKUGO BANK'],[84,'LG SECURITIES AMERICA  SAN-IN GODO BANK'],[83,'LAVA TRADING  TAIPEI BANK  TOHO BANK'],[82,'NY METROPOLITAN TRANSPORTATION COUNCIL  DMJM HARRIS'],
   [81,'BANK OF AMERICA  NETWORK PLUS'],[80,'SHIZUOKA BANK  BANK OF YOKOHAMA  RLI INSURANCE'],[79,'NIKKO SECURITIES  IYO BANK  SECURANT TECHNOLOGIES'],[78,'SKY LOBBY  PARTNER REINSURANCE  THAI FARMERS BANK']];
  const tx=canvasTex(1024,1000,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w*.3,h);gr.addColorStop(0,'#1d1f22');gr.addColorStop(.45,'#0b0b0c');gr.addColorStop(1,'#121315');c.fillStyle=gr;c.fillRect(0,0,w,h);
   c.fillStyle='#e8c23a';c.textAlign='center';c.font='bold 46px Arial';c.fillText('BUILDING DIRECTORY',w/2,70);c.font='bold 30px Arial';c.fillText('ZONE III',w/2,112);
   c.fillRect(80,132,w-160,3);c.textAlign='left';c.font='bold 22px Arial';
   LIST.forEach(([fl,t],i)=>{const y=172+i*27;c.fillText(String(fl),90,y);c.fillText(t,170,y)});
   c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(0,0);c.lineTo(w*.55,0);c.lineTo(w*.25,h);c.lineTo(0,h);c.fill()});   // a soft sheen across the glass-black face
  const g=grp(DIR.x,Y,SB,[0,-1]),k=part(g,new T.BoxGeometry(DIR.w,DIR.y1-DIR.y0,VT),new T.MeshBasicMaterial({map:tx}),0,(DIR.y0+DIR.y1)/2,VT/2-.005);
  for(const [w2,h2,x,y] of [[DIR.w+.04,.02,0,DIR.y1],[DIR.w+.04,.02,0,DIR.y0],[.02,DIR.y1-DIR.y0,-DIR.w/2,(DIR.y0+DIR.y1)/2],[.02,DIR.y1-DIR.y0,DIR.w/2,(DIR.y0+DIR.y1)/2]])part(g,new T.BoxGeometry(w2,h2,VT+.004),M.verdeDark,x,y,VT/2-.002);   // the joint round it
  KIT.take(g)}}
