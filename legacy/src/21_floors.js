// ---------------------------------------------------------------------------------------------------------------
// THE TYPICAL CORE FLOORS (tools/fN_plan.py -> data/fN.json): every built floor but the sky lobby (21_f78.js) goes through
// typicalFloor -- the shared floor build (18_floor.js), its passenger lobby, the carpet inlays, the plenum lamps, the machine
// rooms; what a floor needs from its neighbours comes from their data:
//   holes     the escalator wells in its slab, the machine rooms' sunken floors (they open its slab)
//   ceilCut   its hung ceilings stop at the well in the slab over it, a plaster fascia up to that slab (none along a wall)
//   cap       the sunken machine floors of the floor above hang into it: what stands under them stops at their bottom
// Circuits: the core and service room from its TSC, the tenant halves from LP-N / LP-S (a floor with tenant ceilings), the
// emergency fixtures (FE) from the ERPC of a floor that carries one (24_electric.js).
// 82: tenant floor (its fit-out from E-082); 77 / 79 / 80 / 83 blank floors; 81 blank with the shuttle machine rooms (19_mr.js).
// ---------------------------------------------------------------------------------------------------------------
function typicalFloor(f){const D=FLOOR_DATA[f],Y=FY(f),fu=nextF(f),DU=FLOOR_DATA[fu],cz=z=>LTG(f,0,z,'',true);   // cz: the core lighting circuit
 const mr=(D.mr||[]).flatMap(mrHoles);
 // a well edge with a plan wall along it gets no fascia (the wall is there)
 const along=(x0,z0,x1,z1)=>D.walls.some(w=>{const [ax,az]=w.a,[bx,bz]=w.b;return x0==x1?Math.abs(ax-x0)<.4&&Math.abs(bx-x0)<.4&&Math.min(az,bz)<z1-.5&&Math.max(az,bz)>z0+.5
  :Math.abs(az-z0)<.4&&Math.abs(bz-z0)<.4&&Math.min(ax,bx)<x1-.5&&Math.max(ax,bx)>x0+.5});
 const ceilCut=ESCALATOR_HOLES(fu).map(q=>q.concat([[['n',q[0],q[1],q[2],q[1]],['s',q[0],q[3],q[2],q[3]],['w',q[0],q[1],q[0],q[3]],['e',q[2],q[1],q[2],q[3]]].filter(([,a,b,c,d])=>!along(a,b,c,d)).map(e=>e[0]).join('')]));
 const circ=(x,z,k)=>LTG(f,x,z,k,D.blank);
 const {Yc,lay}=coreFloor(f,D,{holes:ESCALATOR_CUTS(f).concat(mr),ceilCut,circ,drop:mr.length?{rects:mr,y:Y-MR_DROP}:null,
  cap:DU&&DU.mr?{rects:DU.mr.flatMap(mrHoles),y:FY(fu)-MR_DROP-.33}:null});
 localLobby(f,D,Yc,lay,'elob'+f);                                                                  // the lobby's downlights: ELEV LOBBY LTG
 for(const [x,z] of D.inlays||[])inlayDiamond(x,z,Y);
 for(const [x,z,nx,nz] of D.lamps||[])lampholder(x,Y+8,z,[nx,nz],LTG(f,x,z,'R'));                     // plenum lamps (VT): porcelain lampholder on the wall, 8'-0" up
 for(const o of D.mr||[])machineRoom(f,o,cz((o.room[1]+o.room[3])/2))}
for(const f of Object.keys(FLOOR_DATA).map(Number))if(f!=78)typicalFloor(f);
