// ---------------------------------------------------------------------------------------------------------------
// WALLS, OPENINGS, DOORS.
// A wall is a centreline a->b with a thickness t, from y0 to y1.  Its local frame: u runs a->b, n = (uz, -ux) is the
// "+" side.  Openings sit on the wall at a distance c (centre) from a, clear width w, head height h.  The wall is cut
// into solid pieces around every opening, a header fills from the head to the top of the wall, and a door gets a
// hollow-metal frame (two jambs + head that wrap the wall) and a leaf hung on its hinge that fills the frame (1/8"
// at the jambs and head, 5/8" undercut at the floor).
// Face finishes: o.mp / o.mm = the +n / -n face: a material, or bands [[top above y0, material], ...] bottom-up.
// ---------------------------------------------------------------------------------------------------------------
const DOORS=[];
const WALLS=[];   // every wall built (for the validator / snapping of fixtures)
const frameT=.17,frameF=.12;   // frame face width (2" stop/face) and how far the frame stands proud of each wall face
const LT=.146,KICK=.83;        // 1-3/4" leaf, 10" kick plate

function makeDoor(o){
 // o: {cx,cz (centre of the opening on the wall centreline), ux,uz (wall direction), t (wall thickness), w (clear width), h (head), y0,
 //     hinge:-1|+1 (end of the opening along u where the hinges are), swing:+1|-1 (side the leaf opens toward: +n / -n),
 //     style:'tenant'|'restroom'|'louver'|'glass', inside (louvered doors: the side the room is on -- the blades hide it), both (double-acting: opens away from whoever opens it),
 //     panic (exit door: a push bar on the face it is pushed from, the lever on the other), tag}
 const {cx,cz,ux,uz,w,h,y0}=o,lw=w-.02,lh=h-.06;
 const g=new T.Group();g.rotation.y=Math.atan2(uz*o.hinge,-ux*o.hinge);      // local +x = -hinge*u (across the opening), local +z = hinge*n
 const body=new T.Group();g.add(body);                                       // the leaf, offset in local z so its swing face is on the pivot line
 const M_=(gm,m,x,y,z)=>{const k=new T.Mesh(gm,m);k.position.set(x,y,z);body.add(k);return k};
 const B=(sx,sy,sz)=>new T.BoxGeometry(sx,sy,sz),y0l=.05,yt=y0l+lh;const levers=[],d_pads=[];
 if(o.style=='restroom'||o.style=='louver'){                                  // leaf with a louvered grille in the lower panel (toilet rooms, closets)
  const lb=1.05,lt2=2.55,st=.35;
  M_(B(lw,lb-y0l,LT),MAT.doorTenant,lw/2,(y0l+lb)/2,0);M_(B(lw,yt-lt2,LT),MAT.doorTenant,lw/2,(lt2+yt)/2,0);
  M_(B(st,lt2-lb,LT),MAT.doorTenant,st/2,(lb+lt2)/2,0);M_(B(st,lt2-lb,LT),MAT.doorTenant,lw-st/2,(lb+lt2)/2,0);
  // blades slope down toward the side away from the restroom (o.inside = the restroom's side, +n / -n), so nobody can see in
  const tilt=.75*(-(o.inside||1)*o.hinge);for(let i=0;i<10;i++){const k=M_(B(lw-2*st,.025,LT*.95),MAT.louver,lw/2,lb+.08+i*.143,0);k.rotation.x=tilt}}
 else if(o.style=='stall'){                                                     // toilet stall door: 1" enamel panel 1'-0" to 5'-10", no frame
  M_(B(lw,4.83,LT*.6),MAT.partition,lw/2,1.0+4.83/2,0);
  for(const f of [-1,1])M_(B(.06,.14,.05),MAT.mirrorSS,lw-.1,3.6,f*(LT*.3+.025));                                // latch keeper / indicator
  M_(B(.035,.2,.12),MAT.mirrorSS,lw/2,5.35,-o.swing*o.hinge*(LT*.3+.06))}                                   // coat hook (inside face)
 else if(o.style=='glass'){                                                     // stainless and glass (F / 233): narrow stiles, a 10" bottom rail, clear glass
  const sw=.29,rb=.83,rt=.29;M_(B(sw,lh,LT),MAT.mirrorSS,sw/2,(y0l+yt)/2,0);M_(B(sw,lh,LT),MAT.mirrorSS,lw-sw/2,(y0l+yt)/2,0);
  M_(B(lw-2*sw,rb,LT),MAT.mirrorSS,lw/2,y0l+rb/2,0);M_(B(lw-2*sw,rt,LT),MAT.mirrorSS,lw/2,yt-rt/2,0);
  M_(B(lw-2*sw+.04,yt-rt-y0l-rb+.04,.03),MAT.glass,lw/2,(y0l+rb+yt-rt)/2,0);
  for(const f of [-1,1]){M_(B(lw-2*sw+.02,.03,.04),MAT.steel,lw/2,y0l+rb+.015,f*.03);M_(B(lw-2*sw+.02,.03,.04),MAT.steel,lw/2,yt-rt-.015,f*.03)}   // the glazing stops
  for(const f of [-1,1]){const k=M_(new T.CylinderGeometry(.045,.045,2.6,12),MAT.mirrorSS,lw-.42,3.4,f*(LT/2+.22));                      // a vertical pull each face
   for(const y of [2.2,4.6])M_(B(.06,.06,.22),MAT.mirrorSS,lw-.42,y,f*(LT/2+.11))}}
 else if(o.style=='lobby'){                                                     // the main lobby's polished stainless and glass door (A-AB-310; the photographs, the user 2026-11-15:
  // "ALL the doors just flat out ignored the panel"): narrow stiles, top rail, a bottom rail, a satin stainless panel band across the leaf (3'-4" .. 4'-9") with the push
  // bar on brackets along its foot, both faces; glass over and under it
  const sw=.2,rb=.55,rt=.24,p0=3.3,p1=4.75,G=MAT.glassLobby||MAT.glass,X=MAT.steel,iw=lw-2*sw;
  M_(B(sw,lh,LT),X,sw/2,(y0l+yt)/2,0);M_(B(sw,lh,LT),X,lw-sw/2,(y0l+yt)/2,0);M_(B(iw,rb,LT),X,lw/2,y0l+rb/2,0);M_(B(iw,rt,LT),X,lw/2,yt-rt/2,0);
  M_(B(iw,p1-p0,LT*.6),MAT.steel,lw/2,(p0+p1)/2,0);for(const y of [p0,p1])M_(B(iw,.07,LT+.02),X,lw/2,y,0);
  M_(B(iw+.04,p0-y0l-rb+.04,.03),G,lw/2,(y0l+rb+p0)/2,0);M_(B(iw+.04,yt-rt-p1+.04,.03),G,lw/2,(p1+yt-rt)/2,0);
  const pfL=o.both?0:-o.swing*o.hinge;   /* (round 070a) a door that swings one way: the push bar on the face it is pushed from, a pull handle on the other */
  for(const f of [-1,1]){if(pfL&&f!=pfL){const x=lw-sw-.16;M_(new T.CylinderGeometry(.045,.045,1.3,10),X,x,(p0+p1)/2,f*(LT/2+.2));for(const y of [p0+.2,p1-.2]){M_(B(.07,.09,.2),X,x,y,f*(LT/2+.1));M_(B(.12,.16,.02),X,x,y,f*(LT/2+.012))}continue}
   M_(new T.CylinderGeometry(.045,.045,iw-.1,10),X,lw/2,p0+.16,f*(LT/2+.2)).rotation.z=PI/2;
   for(const x of [sw+.12,lw-sw-.12]){M_(B(.07,.09,.2),X,x,p0+.16,f*(LT/2+.1));M_(B(.12,.16,.02),X,x,p0+.16,f*(LT/2+.012))}}}
 else M_(B(lw,lh,LT),MAT.doorTenant,lw/2,(y0l+yt)/2,0);
 if(o.style!='stall'&&o.style!='glass'&&o.style!='lobby'){
 for(const f of [-1,1])M_(B(lw-.1,KICK,.01),MAT.steel,lw/2,y0l+KICK/2,f*(LT/2+.005));      // kick plates, both faces
 const lx=lw-.3,pf=o.panic?-o.swing*o.hinge:0;                                              // pf: the push face of an exit door
 if(pf){const f=pf,z=v=>f*(LT/2+v),yc=3.25;                                                                    // rim exit device (push bar)
  M_(B(.66,.3,.2),MAT.steel,lw-.43,yc,z(.1));M_(B(.6,.24,.02),MAT.base,lw-.43,yc,z(.21));                       // the mechanism case at the latch edge, its end plate
  M_(B(lw-1.0,.2,.07),MAT.steel,(lw-.76+.24)/2,yc,z(.035));M_(B(.16,.26,.2),MAT.steel,.32,yc,z(.1));             // the mounting rail, the hinge-end bracket
  const pad=new T.Group();pad.position.set(0,yc,z(0));body.add(pad);d_pads.push({g:pad,f});
  const tp=new T.Mesh(B(lw-1.12,.13,.1),MAT.steel);tp.position.set((lw-.78+.4)/2,0,f*.13);pad.add(tp)}         // the touch bar (pushed in as the door opens)
 for(const f of [-1,1]){if(f==pf)continue;const rose=M_(new T.CylinderGeometry(.11,.11,.04,16),MAT.steel,lx,3.25,f*(LT/2+.02));rose.rotation.x=PI/2;
  const stem=M_(new T.CylinderGeometry(.03,.03,.16,8),MAT.steel,lx,3.25,f*(LT/2+.09));stem.rotation.x=PI/2;
  const pv=new T.Group();pv.position.set(lx,3.25,f*(LT/2+.17));body.add(pv);levers.push(pv);const lv=new T.Mesh(B(.42,.06,.06),MAT.steel);lv.position.x=-.2;pv.add(lv)}}   // lever on its pivot
 for(const y of o.style=='stall'?[1.4,5.4]:[.8,3.4,h-.9]){const k=new T.Mesh(new T.CylinderGeometry(.045,.045,.36,8),MAT.steel);k.position.set(0,y,0);g.add(k)}   // knuckles / hinges on the pivot
 KIT.compact(body);KIT.compact(g);scn.add(g);                                                      // the leaf's fixed pieces: one mesh per material
 const d={g,body,o,levers,pads:d_pads,lev:0,ang:0,tgt:0,max:1.66,cx,cz,y0,swingSign:1,zoff:0,id:DOORS.length,col:{cx:0,cz:0,hx:lw/2,hz:LT/2,c:1,s:0,y0,y1:y0+h},tag:o.tag||''};
 d.base0=g.rotation.y;setSwing(d,o.swing);DOORS.push(d);DYN.push(d.col);return d}
// hang the leaf for a swing direction: pivot on the swing-side face line at the hinge jamb, leaf body behind it
function setSwing(d,s){const o=d.o,nx=o.uz,nz=-o.ux;o.swing=s;
 const ex=o.cx+o.ux*o.hinge*(o.w/2-.01),ez=o.cz+o.uz*o.hinge*(o.w/2-.01),off=(o.t/2-.02)*s;
 d.g.position.set(ex+nx*off,o.y0,ez+nz*off);d.zoff=-s*o.hinge*LT/2;d.body.position.z=d.zoff;
 const r=d.base0+.3,dir=[Math.cos(r),-Math.sin(r)];d.swingSign=(dir[0]*nx+dir[1]*nz)*s>0?1:-1;leafPose(d)}
function leafPose(d){d.g.rotation.y=d.base0+d.ang*d.swingSign;const r=d.g.rotation.y,c=Math.cos(r),s=Math.sin(r),lw=d.col.hx*2;
 d.col.cx=d.g.position.x+c*lw/2+s*d.zoff;d.col.cz=d.g.position.z-s*lw/2+c*d.zoff;d.col.c=c;d.col.s=s}
// the furthest angle a leaf can open before it would hit a static solid (walls, furniture); set after the static world is built
function doorClearance(d){const lw=d.col.hx*2,save=d.ang;let lim=0;
 for(let a=0;a<=1.66001;a+=PI/72){d.ang=a;leafPose(d);const o=d.col;let hit=false;
  for(let k=1;k<=6&&!hit;k++){const t=k/6,px=d.g.position.x+o.c*lw*t*.98+o.s*d.zoff,pz=d.g.position.z-o.s*lw*t*.98+o.c*d.zoff;
   for(const q of W.near(px,pz,.6)){if(q.y1<=d.y0+.2||q.y0>=d.y0+d.o.h-.2)continue;if(q.tag=='frame')continue;if(circleOBB(px,pz,.09,q)){hit=true;break}}}
  if(hit)break;lim=a}
 d.ang=save;leafPose(d);d.max=lim;return lim}

// wall: {a:[x,z], b:[x,z], t, y0, y1, mp, mm (face finishes), base:true | {p,m} (per face), angle:{p,m} (ceiling wall angle per face), angleAt (its height, default y1), capa/capb (the a/b ends are real ends: base wraps them),
//        ops:[{c,w,h,type:'door'|'pair'|'open'|'elev', hinge, swing, swing2, both, style, face (elev: lobby side), tag}], tag,
//        entRet (a floor's hook for its hoistway entrances' stone returns, see below)}
function wall(o){const [ax,az]=o.a,[bx,bz]=o.b,L=Math.hypot(bx-ax,bz-az);if(L<.01)return;const ux=(bx-ax)/L,uz=(bz-az)/L,nx=uz,nz=-ux,t=o.t,ry=Math.atan2(-uz,ux);
 const y0=o.y0,y1=o.y1,bands=f=>f.isMaterial?[[y1-y0,f]]:f,same=o.mp===o.mm&&o.mp.isMaterial;
 const piece=(s0,s1,ya,yb)=>{if(s1-s0<.005||yb-ya<.005)return;const cs=(s0+s1)/2,cxx=ax+ux*cs,czz=az+uz*cs,ek=(s0<.001&&o.butta?'w':'')+(s1>L-.001&&o.buttb?'e':'');   // ek: an end against another wall or a shaft -- not built
  if(same){W.obox(cxx,czz,s1-s0,t,ry,ya,yb,o.mp,{tag:o.tag,u0:s0,skip:ek});return}
  // the faces differ: two half-thickness boxes, each cut into its finish bands
  for(const [f,sg,sk] of [[o.mp,1,'s'],[o.mm,-1,'n']]){let lo=y0;for(const [top,m] of bands(f)){const a=Math.max(ya,lo),b=Math.min(yb,y0+top);lo=y0+top;if(b-a<.005)continue;
    W.obox(cxx+sg*nx*t/4,czz+sg*nz*t/4,s1-s0,t/2,ry,a,b,m,{tag:o.tag,u0:s0,skip:sk+ek})}}};
 const mid=(c)=>[ax+ux*c,az+uz*c];
 const ops=(o.ops||[]).slice().sort((p,q)=>p.c-q.c);let s=0;const solid=[];
 for(const p of ops){const fr=(p.type=='open'||p.type=='elev')?0:frameT,a0=p.c-p.w/2-fr,a1=p.c+p.w/2+fr;piece(s,a0,y0,y1);solid.push([s,a0]);
  const fc=p.face||1,f=[nx*fc,nz*fc],hk=p.type=='elev'&&o.entRet?o.entRet(mid(p.c)[0],mid(p.c)[1],f):null,top=hk&&hk.top||p.h;   // hk.top: the recess runs up to here (else the opening's head)
  if(hk&&hk.over){const q=mid((a0+a1)/2),ov=hk.over;W.obox(q[0]-f[0]*ov/2,q[1]-f[1]*ov/2,a1-a0,t-ov,ry,y0+p.h,y1,hk.m,{tag:'wall',sub:false})}   // hk.over: the wall over the entrance set back this much from the wall's face (the main lobby: 2")
  else piece(a0,a1,y0+(p.type=='elev'?top:p.h)+(p.type=='open'?.012:fr),y1);       // (an open head: just over the ceiling that runs through under it)                                                  // header over the opening up to the top of the wall
  if(p.type=='elev'){const q0=mid(p.c),st=p.blk?MAT.elevBlack:MAT.steel,hd=p.bare?0:1.0;   /* (p.blk: the service level's entrances -- matte black doors, jambs and head; white stickers for the floor and the car, round 073b) */   // (p.bare: the doors alone -- no frame, head, lantern or plates: the main lobby's express doors, A-AB-266 C)
   // set back in the lobby's stone (J / 233): the door line 11 3/4" behind the finished face, the stone returning 6" into the opening and
   // the stainless-clad frame (5 3/4" deep) behind it up to the doors; elsewhere (service lobbies, painted walls) the doors hang at the
   // hoistway face behind the frame.  o.entRet(x, z, n) (a floor's own finish over the wall) -> {m: the return's stone, ext: its thickness
   // in front of the wall, fl: the floor of the recess, ft: its thickness, top: the recess runs up to here, the stone over the frame's head
   // flush with the head's face (the sky lobby's shuttles)} or null; by default a travertine face sets back in travertine, its recess
   // floored in the lobby's white marble.  The sill (the door tread) lies between the frame's jambs under the doors; in front of it the recess's
   // floor is the lobby border's stone, out to the stone's face
   const lf=fc>0?o.mp:o.mm,rm=hk?hk.m:lf===MAT.travertine?MAT.travertine:null,ext=hk?hk.ext||0:0;
   // (round 068a: a car that also stops above -- its doors there fix where its face is, so its doors here hang on that same line; the user: "a gap
   //  between the cab doors and the lobby doors")
   let sbC=null;if(hk&&p.car){const e0=HWD.filter(e=>e.car==p.car&&e.f>=9&&e.n[0]*f[0]+e.n[1]*f[1]>.5).sort((a,b)=>a.f-b.f)[0];if(e0){const s0=[-e0.n[0],-e0.n[1]],dl=[e0.x+s0[0]*(e0.dd-e0.t/2),e0.z+s0[1]*(e0.dd-e0.t/2)],qm=mid(p.c);sbC=-(dl[0]-qm[0])*f[0]-(dl[1]-qm[1])*f[1]+t/2}}
   const ov=hk&&hk.over||0,dd=rm?(sbC!=null?sbC+ext:hk&&hk.sb!=null?hk.sb+ext:Math.max(ENT_SB+ext,t-.07)):t-.07,FR=ov?Math.max(.15,dd-ov+.04):Math.min(.48,dd),rd=rm?dd-FR+.04:0,face=t/2+ext;   // hk.over: the frame's face that far back, the stone over it set back the same (one recess, floor to ceiling)   /* (hk.sb: this entrance's door line this far behind the face -- a running car's lobby doors stand on its hoistway's line) */            // dd: the lobby face (with the overlay) to the door line
   const sd=rm?deepMat(st,f):st,rmd=rm?deepMat(rm,f):rm;                                                          // (lit from the lobby, not the wall they are set in)
   const sl=(a,b)=>[q0[0]+f[0]*(face-(a+b)/2),q0[1]+f[1]*(face-(a+b)/2)];                                      // the centre of a slice a..b behind the face
   const fd=dd+.08-rd,fq=sl(rd,dd+.08);                                                                           // the frame: from the stone's back to past the doors
   if(!p.bare)for(const e of [a0+.15,a1-.15]){const r=mid(e),c=[r[0]+fq[0]-q0[0],r[1]+fq[1]-q0[1]];W.obox(c[0],c[1],.3,fd,ry,y0,y0+p.h-hd,sd,{tag:'frame'})}
   if(rd>0){const c=sl(0,rd);for(const sg of [-1,1]){const r=mid(p.c+sg*(p.w/2-.04));W.obox(r[0]+c[0]-q0[0],r[1]+c[1]-q0[1],.08,rd,ry,y0,ov?y1:y0+top,rmd,{tag:'frame'})}   /* (with hk.over the returns run up to the ceiling: the recess's sides) */
    if(!ov)W.obox(c[0],c[1],p.w,rd,ry,y0+top-.08,y0+top,rmd,{tag:'frame'});                                             // stone returns at the jambs and the soffit
    if(top>p.h)W.obox(fq[0],fq[1],p.w-.16,fd,ry,y0+p.h-.08,y0+top-.08,rmd,{tag:'frame'})}                          // the stone over the head, flush with its face
   const hq=sl(rd,rd),hx=hq[0],hz=hq[1],rt=[f[1],-f[0]],ent={car:p.car,f:storeyAt(y0+.5),y0,x:q0[0],z:q0[1],n:f,u:[ux,uz],panels:[],open:0,dd,t};
   if(!p.bare)ent.lens=headLantern(hx,y0+p.h-hd/2-(rm?.04:0),hz,f);                                                        // the lantern centred on the head,
   if(p.car&&!p.bare){const a=[hx+rt[0]*(p.w/2-.45-(rm?.08:0)),y0+p.h-hd/2-(rm?.04:0),hz+rt[1]*(p.w/2-.45-(rm?.08:0))];if(p.blk)sticker(a[0],a[1],a[2],f,String(p.car).replace(/^[A-Z]+ /,''),.3,.2);else carPlate(a[0],a[1],a[2],f,p.car)}   // the car's ID at its right end
   if(!p.bare)W.obox(fq[0],fq[1],p.w,fd,ry,y0+p.h-hd-(rm?.08:0),y0+p.h-(rm?.08:0),sd,{tag:'frame'});
   {const yb=y0+Math.max(p.h,top);if(rm&&dd+.02-t>.05&&y1-yb>.1){const f0=Math.max(t+ext,rd)+.01,c2=sl(f0,dd+.02+ext);W.obox(c2[0],c2[1],p.w+.6,dd+.02+ext-f0,ry,yb,y1,sd,{phys:false,sub:false})}}   /* (round 068: above the head -- or the stone over it -- only, and 1/8" behind the stone's face: it fought both) */   // (a thin wall with its entrance set back behind it -- the main lobby: closed over the frame's head, or you look up the hoistway)
   // the hoistway doors: center-opening, one panel a side (two-speed: two, staggered) sliding into the wall; driven by ELEV.  They hang on
   // the door line, the frame's jambs and head returning in front of them (the floor plates on the jambs); two-speed: the slow (outer)
   // panels nearer the lobby, the fast (middle) ones behind them
   const off=fc*(t/2-dd),hw=(p.w-(p.bare?0:.6))/2,k=p.w>5?2:1,pw=hw/k+(k>1?.05:0),ph=(p.dh||p.h)-hd-.02-(rm?.08:0);
   for(const sg of [-1,1])for(let j=0;j<k;j++){const a=p.c+sg*(hw-(j+.5)*hw/k),r=mid(a),o=off+fc*(k-1-j)*.11,m=new T.Mesh(new T.BoxGeometry(pw,ph,.1),sd);
    m.position.set(r[0]+nx*o,y0+.02+ph/2,r[1]+nz*o);m.rotation.y=ry;scn.add(m);if(j==k-1){const sm=new T.Mesh(new T.BoxGeometry(.016,ph-.006,.104),MAT.handleBlack);sm.position.x=-sg*(pw/2-.005);m.add(sm)}   // the meeting edge (the seam: 1/32" proud of the panel's edge and faces)
    const col={cx:m.position.x,cz:m.position.z,hx:pw/2,hz:.05,c:Math.cos(ry),s:Math.sin(ry),y0:y0+.02,y1:y0+.02+ph,tag:'elevdoor'};DYN.push(col);
    ent.panels.push({m,col,x0:m.position.x,z0:m.position.z,dx:ux*sg*hw*(j+1)/k,dz:uz*sg*hw*(j+1)/k})}                 // fully open: slid this far
   ent.dh=ph;ent.dw=2*hw;HWD.push(ent);
   {const sq=sl(rd,dd+.1);hoistSill(sq[0],y0,sq[1],f,p.w-(p.bare?0:.58),dd+.1-rd,-(dd-rd-.1)/2,rm?f:null)}
   if(rd>0){const c=sl(0,rd),fm=hk&&hk.fl||MAT.marble;W.obox(c[0],c[1],p.w-.16,rd,ry,y0,y0+(hk&&hk.ft||.018),deepMat(fm,f),{phys:false,skip:'b'})}   // the recess's floor
   if(!p.bare)for(const sg of [-1,1]){const r=mid(p.c+sg*(p.w/2-.302)),c=sl(rd+.09,rd+.31);if(p.blk)sticker(r[0]+c[0]-q0[0],y0+5.0,r[1]+c[1]-q0[1],[-sg*ux,-sg*uz],ent.f<1?'B'+(-ent.f):String(ent.f),.2,.15);else jambPlate(r[0]+c[0]-q0[0],y0+5.0,r[1]+c[1]-q0[1],[-sg*ux,-sg*uz],ent.f,rm?f:null)}}   // (wholly on the jamb's reveal)
  else if(p.type!='open'){const gl=p.style=='glass',fm=gl?MAT.mirrorSS:p.style=='ss'?MAT.steel:MAT.frame,ft=t+2*frameF,fw=gl?.25:frameT,jh=gl&&p.jh?p.jh:p.h+fw;
   for(const e of [a0+fw/2-.004,a1-fw/2+.004]){const q=mid(e);W.obox(q[0],q[1],fw+.008,ft,ry,y0,y0+jh,fm,{tag:'frame'})}                            // jambs (wrap both faces; stainless and glass: up to the ceiling)
   {const q=mid(p.c);W.obox(q[0],q[1],gl?p.w:p.w+2*fw,ft,ry,y0+p.h,y0+p.h+fw,fm,{tag:'frame'})}                                       // head (stainless and glass: between the jambs)
   const q=mid(p.c),common={cx:q[0],cz:q[1],ux,uz,t,h:p.h,y0,swing:p.swing,style:p.style,inside:p.inside,both:p.both,panic:p.panic,tag:p.tag};
   if(p.type=='door')makeDoor(Object.assign({w:p.w,hinge:p.hinge},common));
   else{const hw=p.w/2,qa=mid(p.c-hw/2),qb=mid(p.c+hw/2);const d1=makeDoor(Object.assign({},common,{cx:qa[0],cz:qa[1],w:hw,hinge:-1})),d2=makeDoor(Object.assign({},common,{cx:qb[0],cz:qb[1],w:hw,hinge:1,swing:p.swing2||p.swing}));d1.pair=d2;d2.pair=d1}}
  s=a1}
 piece(s,L,y0,y1);solid.push([s,L]);
 // vinyl cove base (4" tall, 1/8" proud) on both faces of every solid piece, and around the wall's real ends
 if(o.base!==false){for(const [s0,s1] of solid){if(s1-s0<.05)continue;const e0=s0==0&&o.capa?.02:0,e1=s1==L&&o.capb?.02:0,cs=(s0-e0+s1+e1)/2;
   for(const f of [1,-1])if(o.base===true||o.base[f>0?'p':'m'])W.obox(ax+ux*cs+nx*f*(t/2+.01),az+uz*cs+nz*f*(t/2+.01),s1-s0+e0+e1,.02,ry,y0,y0+.33,MAT.base,{phys:false})}
  if(o.base===true||o.base.p||o.base.m)for(const [e,sg] of [[o.capa?0:null,-1],[o.capb?L:null,1]]){if(e===null)continue;const q=mid(e+sg*.01);W.obox(q[0],q[1],.02,t+.04,ry,y0,y0+.33,MAT.base,{phys:false})}}
 // wall angle where the ceiling meets each face (o.angle: which faces get one; none where the ceiling is drywall), skipping full-height openings
 if(o.angle){const gaps=ops.filter(p=>p.h>=(o.angleAt||y1)-y0-.01).map(p=>[p.c-p.w/2,p.c+p.w/2]);let iv=[[0,L]];for(const [p,q] of gaps){const n=[];for(const [a,b] of iv){if(q<=a||p>=b){n.push([a,b]);continue}if(p>a)n.push([a,p]);if(q<b)n.push([q,b])}iv=n}
  for(const [f,on] of [[1,o.angle.p],[-1,o.angle.m]])if(on)for(const [a,b] of iv){const m=mid((a+b)/2);const ya=o.angleAt||y1;W.obox(m[0]+nx*f*(t/2+.05),m[1]+nz*f*(t/2+.05),b-a,.1,ry,ya-.012,ya,MAT.grid,{phys:false,skip:'t'})}}
 WALLS.push({a:o.a,b:o.b,t,y0,y1,ops,tag:o.tag||''})}
// hall lantern on an elevator head ("typical head lantern"): a mirror stainless face plate standing proud of the head, two white
// plexiglas lenses one over the other split by a mirror stainless divider.  (x,y,z) = centre on the head face, n = out of it.
// The lenses are its own (ELEV lights them: the upper white for a car going up, the lower red for one going down); returned {1, -1}
const HWD=[];   // hoistway entrances: {car, f, y0, x, z, n, u, panels:[{m, col, x0, z0, dx, dz}], lens:{1, -1}, open}
const LANT={off:new T.MeshBasicMaterial({color:0x8e8c86}),[1]:new T.MeshBasicMaterial({color:0xfffcf2}),[-1]:new T.MeshBasicMaterial({color:0xff3424})};   // the lenses' three states (shared)
function headLantern(x,y,z,n){const g=grp(x,y,z,n),pw=.62,ph=.42,lens={};
 part(g,new T.BoxGeometry(pw-.06,ph-.06,.1),MAT.steel,0,0,.05);part(g,xt(rrect(pw,ph,.02),.025,.004),MAT.mirrorSS,0,0,.11);
 part(g,new T.BoxGeometry(.27,.03,.03),MAT.mirrorSS,0,0,.135);KIT.take(g);
 const lg=grp(x,y,z,n);for(const s of [1,-1])lens[s]=part(lg,LANT.geo||(LANT.geo=xt(rrect(.26,.14,.015),.03,.004)),LANT.off,0,s*.085,.13);
 lens.p=new T.Vector3(x,y,z);return lens}
// the hoistway sill: extruded aluminum between the frame's jambs, from the frame's front to past the doors, its tread grooved (ribs along the
// opening) and the door guide groove under the doors; flush with the floor.  (x,z) = its centre, n = to the lobby, w / t = its width / depth,
// dz = where the doors hang (from its centre, + toward the lobby), deep = the entrance's normal where it is set back in stone (lit from the lobby)
function hoistSill(x,y,z,n,w,t,dz,deep){const g=grp(x,y,z,n),A=deep?deepMat(MAT.steel,deep):MAT.steel,R=deep?deepMat(MAT.mirrorSS,deep):MAT.mirrorSS;part(g,new T.BoxGeometry(w,.02,t),A,0,.01,0);
 for(let zz=-t/2+.02;zz<t/2-.01;zz+=.028){if(Math.abs(zz-dz)<.04)continue;part(g,new T.BoxGeometry(w-.04,.006,.011),R,0,.023,zz)}
 part(g,new T.BoxGeometry(w-.04,.004,.05),MAT.handleBlack,0,.021,dz);KIT.take(g)}
// the floor designation on each jamb of a hoistway entrance (5'-0" up, on the jamb returns facing each other, seen from the car): a black plate, the floor in white and,
// under it, the number in raised braille.  (x,y,z) = the plate's centre on the jamb face, n = out of it
const BRL={B:[1,2],C:[1,4],'#':[3,4,5,6],1:[1],2:[1,2],3:[1,4],4:[1,4,5],5:[1,5],6:[1,2,4],7:[1,2,4,5],8:[1,2,5],9:[2,4],0:[2,4,5]};
function jambPlate(x,y,z,n,f,deep){if(typeof f=='number'&&f<1)f='B'+(-f);   /* (round 073: the sub-grade levels) */const k='jamb:'+f;if(!MAT[k])texMat(k,canvasTex(64,96,(c,W_,H_)=>{c.fillStyle='#121212';c.fillRect(0,0,W_,H_);c.fillStyle='#f2f2ee';c.textAlign='center';fitFont(c,String(f),46,'bold',W_*.9);c.fillText(String(f),W_/2,50)}));
 const g=grp(x,y,z,n);part(g,xt(rrect(.21,.3,.015),.012,.002),MAT.handleBlack,0,0,.006);lbox(g,.19,.28,.002,0,0,.0125,deep?deepMat(MAT[k],deep):MAT[k]);
 const cells=(/^\d/.test(String(f))?['#']:[]).concat([...String(f)]),dot=new T.SphereGeometry(.0045,6,4);cells.forEach((ch,i)=>{for(const d of BRL[ch]){const cx=(i-(cells.length-1)/2)*.026+(d>3?.0042:-.0042),cy=-.075-((d-1)%3)*.0084;part(g,dot,MAT.mirrorSS,cx,cy,.0135)}});
 KIT.take(g)}
// (round 073b, the user: at B1 "instead of the nicer signage, just use white stickers for the floor number and car number") a white sticker, black figures
function sticker(x,y,z,n,txt,w,h){const k='stk:'+txt+':'+w;if(!MAT[k])texMat(k,canvasTex(128,Math.round(128*h/w),(c,W_,H_)=>{c.fillStyle='#f3f3ee';c.fillRect(0,0,W_,H_);c.fillStyle='#131313';c.textAlign='center';fitFont(c,txt,Math.round(H_*.74),'bold',W_*.86);c.fillText(txt,W_/2,H_*.76)}));
 const g=grp(x,y,z,n);ldecal(g,w,h,0,0,.002,MAT[k]);KIT.take(g)}
// the car's ID plate on the head: black, the car's letters and number in white
function carPlate(x,y,z,n,id){const k='car:'+id;if(!MAT[k])texMat(k,canvasTex(128,80,(c,W_,H_)=>{c.fillStyle='#161616';c.fillRect(0,0,W_,H_);c.fillStyle='#f2f2ee';c.textAlign='center';fitFont(c,id,44,'bold',W_*.84);c.fillText(id,W_/2,H_*.66)}));
 const g=grp(x,y,z,n);part(g,xt(rrect(.36,.22,.02),.02,.003),MAT.handleBlack,0,0,.01);lbox(g,.33,.19,.004,0,0,.022,MAT[k]);KIT.take(g)}
// room sign beside a core door (brushed black plaque, white letters; a second smaller line under)
function signMat(t1,t2){const k='dsign:'+t1+'|'+t2,h=t2?.55:.42;
 if(!MAT[k])texMat(k,canvasTex(320,Math.round(320*h/.8),(c,W_,H_)=>{c.fillStyle='#151515';c.fillRect(0,0,W_,H_);c.fillStyle='rgba(255,255,255,.05)';for(let y=0;y<H_;y+=3)c.fillRect(0,y,W_,1);
  c.fillStyle='#eeeeea';c.textAlign='center';fitFont(c,t1,64,'bold',W_*.86);c.fillText(t1,W_/2,t2?H_*.47:H_*.66);if(t2){fitFont(c,t2,34,'bold',W_*.8);c.fillText(t2,W_/2,H_*.8)}}));return[MAT[k],h]}
// the same plate on a door leaf (a closet door filling its wall: no clear wall beside it), on the face toward n, moving with the door
function leafSign(x,Y,z,n,t1,t2){const d=DOORS.filter(d=>Math.abs(d.y0-Y)<1).sort((a,b)=>Math.hypot(a.cx-x,a.cz-z)-Math.hypot(b.cx-x,b.cz-z))[0];if(!d||Math.hypot(d.cx-x,d.cz-z)>3)return;
 const [m,h]=signMat(t1,t2);d.g.updateMatrixWorld(true);const e=d.body.matrixWorld.elements,f=e[8]*n[0]+e[10]*n[1]>0?1:-1,g=new T.Group();
 g.position.set(d.col.hx,5.0,f*(d.col.hz+.003));g.rotation.y=f>0?0:PI;d.body.add(g);part(g,xt(rrect(.8,h,.04),.02,.004),MAT.handleBlack,0,0,.01);lbox(g,.77,h-.03,.004,0,0,.022,m)}
function doorSign(x,y,z,n,t1,t2){const k='dsign:'+t1+'|'+t2,h=t2?.55:.42;
 if(!MAT[k])texMat(k,canvasTex(320,Math.round(320*h/.8),(c,W_,H_)=>{c.fillStyle='#151515';c.fillRect(0,0,W_,H_);c.fillStyle='rgba(255,255,255,.05)';for(let y=0;y<H_;y+=3)c.fillRect(0,y,W_,1);
  c.fillStyle='#eeeeea';c.textAlign='center';fitFont(c,t1,64,'bold',W_*.86);c.fillText(t1,W_/2,t2?H_*.47:H_*.66);if(t2){fitFont(c,t2,34,'bold',W_*.8);c.fillText(t2,W_/2,H_*.8)}}));
 const g=grp(x,y,z,n);part(g,xt(rrect(.8,h,.04),.02,.004),MAT.handleBlack,0,0,.01);lbox(g,.77,h-.03,.004,0,0,.022,MAT[k]);KIT.take(g)}
