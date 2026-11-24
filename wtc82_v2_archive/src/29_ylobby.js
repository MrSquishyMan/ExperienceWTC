// ---------------------------------------------------------------------------------------------------------------
// THE MAIN LOBBY, the 1st (concourse, El 310) and 2nd (plaza, El 332) floors inside (phase 2 of the base -- the user, 2026-11-14 / 15:
// "main lobby (1st and 2nd floor core), walls + windows, openings and doors ... the ceiling, skygate artwork, plants, security turnstyles
// & barriers, main fire command center").  Finishes (the user): walls Carrara white marble, floors Sardinian gray granite.
// Read off A-AB-251 (concourse core plan, 75 px / ft: every position below is from its dimension strings or its pixels), A-AB-252 (plaza
// floor plan + balcony railing: the two wells traced from it), A-A-253 / A-AB-255 / 256 (elevations), 259 (plaza ceiling), 262 (main
// corridor), 265 (core walls), the JP Morgan lobby plan (the 2001 layout: barriers, turnstiles, the fire safety / elevator starter
// station) and the photographs.  What each sheet says: docs/base_1-9_notes.md
//   the core     136'-8" x 86'-9" at its marble faces; on the north and south faces six pairs of 5'-2" stainless elevator doors in
//                alcoves 4'-7 1/2" deep between 2'-8" marble major columns (a 1'-1" minor column between the two doors of a pair), a
//                stainless soffit and a 5'-3" marble spandrel over each alcove on the line 1'-11 1/2" behind the major columns' faces (ceiling El 326'-9"); the alcove's
//                back and its sides up to that line stainless, the columns marble in front of it (the user's mark-up of A-AB-266 C); above the plaza level the shaft
//                fronts are #8 stainless panels between the marble columns up to the ceiling; the main corridor (15'-5 1/2" wide,
//                16'-9" high, luminous strips along both walls) runs east-west through it; four local elevator lobbies open off the
//                corridor's north side (3 cars a side)
//   the balcony  the plaza level's floor round two wells (north and south of the core; traced from A-AB-252), its 5'-3" plaster
//                fascia, a flat plaster ceiling under it (El 326'-9") with downlights, a polished stainless and glass railing; every floor Sardinian gray granite inside the marble borders
//   the ceiling  curved plaster panels (A-AB-259: 14'-11 3/4" x 27'-6 1/4" / 28'-8 1/2", 13 x 7 less the core), each rising to a 4'-6" x
//                3'-6" chandelier pocket, 1" plaster ribs on its diagonals, 7 1/2" troughs between; a raised slot along the glass
//   also         the escalators east of the core (concourse -> plaza; they do not run yet: you walk them); the concourse level's
//                perimeter walls (marble; fifteen 9'-0" revolving doors to the mall on the east); the west entrance's vestibule;
//                a black relief of this model's own on the core's east wall (where Nevelson's piece hung; not reproduced); ficus trees in stainless planters;
//                the 2001 security line (glass barriers, turnstiles, desks) and the fire safety / elevator starter station
//   LIGHT        interim: the lobby is not traced yet (02_mats.js: daylight by depth from the glass + a constant for its fixtures)
// ---------------------------------------------------------------------------------------------------------------
// the fire command centre's datum lines (WTC-861.089 P1), shared with 30_fire.js: XA -- where the corner's diagonal meets the north wall (6'-5" from the west
// wall's face); zF -- the fire alarm cabinets' face (8 3/4" off the north wall); the ten boxes' centres (TOWER 1 x 3 | CONCOURSE x 2 | SUBGRADE x 2 | TOWER 2 x 3)
const FCCG=(()=>{const XA=-95.46,zF=-101.15,e=[9.155,11.575,13.995,16.775,19.195,21.855,24.275,26.815,29.235,31.655],G=['T1','T1','T1','CC','CC','SG','SG','T2','T2','T2'];return{XA,zF,Y:8,boxes:e.map((v,i)=>({x:XA+v,g:G[i],i}))}})();
let LOBBY_J=null;
const LOBBY=(()=>{const M=MAT,E=el=>el-302,{Y1,Y2,YH,DG,MB,GRAN,GLS,doorUnit,HD,cyl,bx,mk,geo}=BASE,NP={phys:false,sub:false},SS=M.steel,MS=M.mirrorSS,PL=M.paint,LIP=M.lip;
 const Q=(B,p,h)=>BASE.quad(B,p.map(q=>[q[0],q[1],-q[2]]),[h[0],h[1],-h[2]]);                 // a quad in world [x,y,z]
 const SSD=mat('ssPanel',0x8a9199),BLK=mat('skyBlack',0x1d1d20),BL2=mat('skyBlack2',0x303034),LAMP=mat('lobbyLamp',0xfff1d2,null,4,{vertexColors:false}),
  TEAL=mat('carpetTeal',0xffffff,TX.carpet(256,[58,116,110]),6),CGR=mat('carpetLobby',0xffffff,TX.carpet(256,[96,98,102]),6),DSK=mat('deskGray',0x55585d),RIB=mat('plasterRib',0xd3cfc3);   // (the ribs a tone under the ceiling's plaster: stands in for their shadow line until the lobby's light is traced)
 const YC1=E(326.75),Y7=FY(7)-.34,CX=68.33,ZF=43.4,ZB=38.7,ZM=42.23,ZP=41.44,ZD=41.44,CZ0=7.9,CZ1=23.3,e=WH+DG-.15;
 const wall=(x0,z0,x1,z1,y0,y1,m)=>W.box(x0,z0,x1,z1,y0,y1,m||MB,{tag:'wall',sub:false}),skin=(x0,z0,x1,z1,y0,y1,m)=>W.box(x0,z0,x1,z1,y0,y1,m,NP);
 const hash=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+(k||0)*74.7)*43758.5453;return v-Math.floor(v)};
 // an elevator's doors on a wall facing +-z (n) or +-x: two stainless leaves, the seam, the frame
 const eldZ=(x0,x1,z,n,y,H,bank)=>{const xm=(x0+x1)/2;HOIST.push({bank:bank||'',ax:'z',a:x0,b:x1,c:z,n,y,h:H});
   skin(x0-.33,z,x0,z+n*.11,y,y+H+.33,SS);skin(x1,z,x1+.33,z+n*.11,y,y+H+.33,SS);skin(x0,z,x1,z+n*.11,y+H,y+H+.33,SS);                         // the frame
   for(const [p,q] of [[x0,x0+.07],[x1-.07,x1]])skin(p,z+n*.03,q,z+n*.075,y,y+H,MS);skin(x0+.07,z+n*.03,x1-.07,z+n*.075,y+H-.07,y+H,MS);        // its stops
   for(const [p,q] of [[x0+.07,xm-.005],[xm+.005,x1-.07]])skin(p,z,q,z+n*.03,y+.024,y+H-.07,MS);skin(xm-.005,z,xm+.005,z+n*.01,y,y+H-.07,LIP);   // the two leaves
   skin(x0,z,x1,z+n*.42,y,y+.022,M.alum);for(const d of [.14,.26])skin(x0+.02,z+n*d,x1-.02,z+n*(d+.03),y+.022,y+.024,LIP)},                       // the threshold
  eldX=(z0,z1,x,n,y,H,bank)=>{const zm=(z0+z1)/2;HOIST.push({bank:bank||'',ax:'x',a:z0,b:z1,c:x,n,y,h:H});
   skin(x,z0-.33,x+n*.11,z0,y,y+H+.33,SS);skin(x,z1,x+n*.11,z1+.33,y,y+H+.33,SS);skin(x,z0,x+n*.11,z1,y+H,y+H+.33,SS);
   for(const [p,q] of [[z0,z0+.07],[z1-.07,z1]])skin(x+n*.03,p,x+n*.075,q,y,y+H,MS);skin(x+n*.03,z0+.07,x+n*.075,z1-.07,y+H-.07,y+H,MS);
   for(const [p,q] of [[z0+.07,zm-.005],[zm+.005,z1-.07]])skin(x,p,x+n*.03,q,y+.024,y+H-.07,MS);skin(x,zm-.005,x+n*.01,zm+.005,y,y+H-.07,LIP);
   skin(x,z0,x+n*.42,z1,y,y+.022,M.alum);for(const d of [.14,.26])skin(x+n*d,z0+.02,x+n*(d+.03),z1-.02,y+.022,y+.024,LIP)};
 const GWALL=window.wall,HOIST=[],CONC=M.concrete;const FCC={};
 // an elevator entrance / a typical door as upstairs (04_walls.js wall(): 'elev' -- the stainless frame, head, lantern, car plate, jamb plates, sill, sliding panels;
 // 'door' -- frame, leaf, hardware, it opens).  Until phase 3 gives the cars their lobby stop each entrance is kept from the elevator module under 'lobby:<car>'
 const gw=o=>{const n0=HWD.length,d0=DOORS.length;GWALL(Object.assign({t:.5,y0:Y1,base:false},o));
  for(let i=d0;i<DOORS.length;i++)if(DOORS[i].o.style=='ss')DOORS[i].g.traverse(m=>{if(m.material===M.doorTenant)m.material=M.steel});   /* 'ss': the leaf stainless-clad as the elevator doors */
  for(let i=n0;i<HWD.length;i++){const e=HWD[i];HOIST.push({car:e.car,ent:e});if(!LIFTS[e.car])e.car='lobby:'+e.car}};   /* (phase 3: a car the model runs -- the shuttles, CE 17, CE 6, FE 50 -- takes its lobby entrance; the others' wait for their floors) */   // every hoistway door built here (phase 3: the cars) -- {bank, ax: the wall's axis, a..b along it, c: its plane, n: the side it faces, y, h}
 /* phase 3: the lobby's lights on circuits: each fixture's lens follows its breaker.
    ROUND 071 -- the circuits are the sheets' (E-AB-1 balcony lighting plan, E-AB-3 riser + control diagram, E-AB-4 panel schedules; 29_ylobbyelec.js builds the
    panels): the OUTER ring under the balcony on LP-2MLA (west half) / LP-2MLD (east), the INNER ring on LP-2MLB / LP-2MLC ckts 1 - 22, the local elevator lobbies'
    cans on LP-2MLB / LP-2MLC ckts 23 - 28, the main corridor's troughs on LP-2MLE / LP-2MLF (1, 3 - 7); one fixture in seven of the rings and one can in four of
    the elevator lobbies on the EMERGENCY panel LPE-2MLA (lobby ltg 1 - 16, 18, 20; elev lobby ltg 22, 24).  As E-AB-1 numbers its runs (north-west: outer
    LP-2MLA #13,15,17 | #19,21,23 | #25,27; inner LP-2MLB #11,13,15 | #17,19,21): a run's fixtures alternate over three circuits, the numbers rise from the core's
    end (where the panels are) toward the north / south centre lines, odd numbers north, even south.  ASSUMED: which fixtures are the emergency ones */
 const LCN={i:0,e:0,l:0,s:0,c:0},EMC=[1,2,3,4,5,7,9,10,11,12,14,16,18,20,6,8,13,15];
 const ringC=(x,z)=>{const i=LCN.i++,out=Math.abs(x)>90||Math.abs(z)>90,w=x<0;if(i%7==3)return 'lpe2mla:'+EMC[LCN.e++%EMC.length];
  const sq=Math.atan2(Math.abs(z),Math.abs(x))/(PI/2),ev=z>0?1:0;
  if(out){const gi=Math.min(4,Math.floor(sq*5));return (w?'lp2mla:':'lp2mld:')+(6*gi+1+ev+2*(gi==4?i%2:i%3))}
  const gi=Math.min(3,Math.floor(sq*4));return (w?'lp2mlb:':'lp2mlc:')+((gi?6*gi-1:1)+ev+2*(gi?i%3:i%2))};
 let LC='lobCor';const LZ_=id=>{const L=POWER.lens(id);if(!L.userData.w){L.color.set(0xfff1d2);L.userData.base=new T.Color(0xfff1d2);L.userData.w=1}return L};
 // (round 071) every can of the lobby is its own circuit's fixture now (about 140 circuits): they are drawn in ONE mesh per storey band, each can coloured by
 // its circuit (a lens material per circuit cost some 500 more draw calls from the lobby's floor)
 const FIXD=[],disc=(g,x,y,z,r)=>{const cid=typeof LC=='function'?LC(x,z):LC,h=y-(y>Y2?Y2:Y1);FIXD.push([cid,x,y,z,r]);FIX.push({x,y:y-.03,z,P:Math.max(6,Math.min(12,8*(h/9)**2)),m:2,cid})};   /* (round 074: every can a source of light on its circuit -- the higher the ceiling, the stronger the lamp) */
 // ================= THE CORE =================
 const SR=[-14.2,-23.9,2.8,-14.7],SH=[-4.2,-14.7,2.8,CZ0-.5];   // the service room (south of C.E. #17's hoistway, which ends at z -24.2) and the service hall (A-A-20)
 const LL=[[-58,-48.58],[-31.5,-21.75],[22.67,32.08],[48.92,58.33]],LM=[[-57.33,-49.25],[-31.08,-22.42],[23.33,31.42],[49.58,57.67]],LZ=-23,HL=12,RC=[-3.497,2.962];
 const STB=[3.3,-23.9,12.6,-9.5],STB2=[3.3,-23.9,12.6,-4.8],STC=[-60.5,14.1,-48.2,23.25],STA=[52.1,16,64,23.25];   /* (round 072b) the base's stairs: #3 / B (lobby -> 2nd, A-A-20 / A-A-22), #2 / C and #1 / A (from the 2nd floor up) */
 const RM={elec:[5,2.8,10.5,CZ0-.5],un:[3.3,-4.6,12.6,.7],stair:[3.3,-23.9,12.6,-9.5],jan:[-3.6,-28.5,2.8,-24.4],tel:[-3.7,CZ1+.5,3.2,30]};
 const CS=[[-54.455,-49.288,'PE 10'],[-42.872,-37.705,'PE 9'],[-21.29,-16.12,'PE 7'],[-11.87,-6.7,'CE 6'],[7.92,12.09,'FE 48'],[16.12,21.29,'CE 5']];   // the cars on the corridor's south wall (A-AB-251's dimension string, A-A-20)
  // (round 068a) each express alcove's back -- the stainless wall the rear doors hang in -- where its cars' backs are: a car with doors at both ends
 //  reaches from its doors above to its doors here, and its hoistway above (the upper floors' walls) holds it 0.6' - 1.5' short of the core's face;
 //  the alcove runs back to it (A-AB-251 draws the door line ~38'-0" out; the upper floors' hoistways, 37.2' - 38.1')
 const NCL=['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23'],SCL=['PE 11','PE 10','PE 9','PE 8','PE 7','CE 6','','CE 5','PE 4','PE 3','PE 2','PE 1'],
  BAYS=[[-64,-47.413],[-44.747,-26.413],[-23.747,-6.33],null,[5.795,23],[25.667,43.92],[46.587,64]],
  ZBA={'-1':[],'1':[]};for(const sg of [-1,1])BAYS.forEach((bx,k)=>{const i=k<3?2*k:2*(k-1),ids=bx?[i,i+1].map(j=>(sg<0?NCL:SCL)[j]).filter(id=>LIFTS[id]):[];
   ZBA[sg][k]=ids.length?Math.min(ZB,sg<0?-(Math.max(...ids.map(id=>LIFTS[id].shaft[1]))+.05):Math.min(...ids.map(id=>LIFTS[id].shaft[3]))-.05):ZB});
 const zbOf=x=>sg=>{const k=BAYS.findIndex(b=>b&&x>b[0]&&x<b[1]);return k<0?ZB:ZBA[sg][k]};
 const EXT=[];for(const sg of [-1,1])BAYS.forEach((bx,k)=>{if(bx&&ZBA[sg][k]<ZB-.01)EXT.push(sg<0?[bx[0],-ZB,bx[1],-ZBA[sg][k]]:[bx[0],ZBA[sg][k],bx[1],ZB])});
 {const holes=LL.map(l=>[l[0]-1.4,LZ,l[1]+1.4,CZ0]).concat([SR,SH,[-4.2,CZ0-.5,2.8,CZ0],[-11.6,CZ0-1.4,-5.2,CZ0],[-11.6,SR[3],-6.4,SR[3]+.5],[-13,SR[1]-.5,-6.4,SR[1]],
    [5,2.8,10.5,CZ0],[2.8,-4.6,12.6,.7],[2.8,-23.9,12.6,-9.5],[-3.6,-28.5,2.8,-23.9]]);
  // (phase 3) the hoistways of the cars the model runs, open through the core's blocks: the shuttles and CE 17 (out to the alcoves' back walls), FE 50, CE 6
  const SHF=['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23','FE 50','CE 6'].filter(id=>LIFTS[id]).map(id=>{const q=LIFTS[id].shaft;return[q[0],q[1]<-30?-ZB:q[1],q[2],q[3]>30?ZB:q[3]]});
  for(const r of rectMinus(-CX,-ZB,CX,CZ0,holes.concat(SHF.filter(q=>q[1]<CZ0),EXT.filter(q=>q[1]<0))))wall(r[0],r[1],r[2],r[3],Y1,YC1);                 // north of the corridor
  for(const r of rectMinus(-CX,CZ1,CX,ZB,CS.map(c=>{const xc=LIFTS[c[2]]?LIFTS[c[2]].x:(c[0]+c[1])/2;return[xc-3.1,CZ1,xc+3.1,CZ1+1.4]}).concat([[-3.7,CZ1,3.2,30]],SHF.filter(q=>q[3]>CZ1),EXT.filter(q=>q[1]>0))))wall(r[0],r[1],r[2],r[3],Y1,YC1);   // south of it
  const TR=[CZ0+.75,CZ1-.75].map(z=>[-CX+.5,z-.55,CX-.5,z+.55]);
  // ================= THE 2ND FLOOR (phase 3; A-A-22 2ND FLOOR CORE PLAN, el 332'-0" plaza level, 22.76 px / ft on the scan, placed from the core's end walls and the
  // corridor's north wall; A-A-21; TA-AB-MD-1): the core's E-W corridor between the local banks' shafts and the south express shafts -- its west arm 6'-4" wide along
  // the north wall, the full 16' in the middle, its east arm 8'-3"; SOUTH of the west arm (west to east): the stair vestibule + STAIR 3, an A.C. shaft, WOMEN (its
  // vestibule / powder room first), MEN; south of the east arm: JANITORIAL STORAGE, an A.C. shaft, STAIR 1 with its vestibule across the corridor's east end and round the stair's north-east corner; NORTH of
  // the corridor, over the local elevator lobbies: janitorial storage x 2 (west), building storage x 2 (east), the centre hall, Elec. Cl. 'C'; Tel. Closet 'C' south.
  // An exit door in each end wall onto the balcony (the corridor's west end; the east stair vestibule -- TA-AB-MD-1: marble-clad hollow metal, 3'-0").
  // Finishes as 82 (the user: "not marble -- same finishes as 82"): painted walls, vinyl cove base, vinyl tile, 2 x 4 lay-in ceilings at 9'-0" with troffers; the
  // toilets ceramic tile, 8'-8" ceilings.  NOT here yet: the stairs' flights (the two stair rooms are empty), elevator stops at 2 (none of the running cars opens here)
  const HV=10,F2T=Y2+HV,PC=M.paintCore||PL,T2=.02,RR=(n,r,k)=>({n,r,k});
  const ROOMS=[RR('corW',[-67.3,7.25,-2,13.6],'cor'),RR('corA',[-67.3,13.6,-61,18.2],'cor'),RR('corC',[-2,7.25,25.05,23.25],'cor'),RR('corE',[25.05,7.25,61.45,15.5],'cor'),
   RR('vE',[61.95,7.25,67.3,15.5],'vest'),RR('vW',[-67.3,18.7,-61,23.25],'vest'),RR('st3',[-60.5,14.1,-48.2,23.25],'stair'),RR('st1',[52.1,16,64,23.25],'stair'),RR('vE2',[64.5,15.5,67.3,19.5],'vest'),
   // the toilets (round 069: measured off A-A-22 at full resolution, 23.75 px / ft, x from the core columns either side of PE 7 / CE 6, z from the corridor's
   // north wall): WOMEN -- the vestibule along the corridor (its door at the east end, a ramp up to the rooms' raised floor), the powder room off its west end (the
   // 5'-0" mirror shelf), the lavatory room (two lavatories, the towel cabinet), the water closet room (three compartments on the east wall, the end one with
   // the grab bar; the napkin vendor); a 1'-6" soundproofing chase; MEN -- the vestibule (its door at the west end, the ramp), round its end into the toilet
   // room: two compartments on the west wall, two urinals in the alcove on the north wall, two lavatories and the towel cabinet on the south wall
   RR('wv',[-42.85,13.85,-29.9,16.8],'tvest'),RR('wl',[-42.85,16.8,-36.85,22.75],'powder'),RR('wg1',[-36.85,16.95,-36.6,19.7],'tgap'),RR('wlav',[-36.6,16.95,-29.9,22.16],'toilet'),
   RR('wg2',[-29.9,16.95,-29.65,19.8],'tgap'),RR('wst',[-29.65,14.3,-21.13,22.95],'toilet'),
   RR('mv',[-19.65,13.85,-9.5,16.8],'tvest'),RR('mg',[-12.7,16.8,-9.5,17],'tgap'),RR('mr',[-19.65,17,-3.85,22.95],'toilet'),RR('ma',[-9.2,14.3,-3.85,17],'toilet'),
   RR('js3',[25.55,16,45.9,23.25],'stor'),RR('js1',[-58,-14,-48.58,6.75],'stor'),RR('js2',[-31.5,-17,-21.75,6.75],'stor'),RR('hall',[-3.7,-9.5,2.8,6.75],'stor'),
   RR('elec',[5,2.8,10.5,6.75],'stor'),RR('bs1',[22.67,-17,32.08,6.75],'stor'),RR('bs2',[48.92,-14,58.33,6.75],'stor'),RR('tel',[-3.7,23.75,3.2,30],'stor')];
  // the door walls: a strip of the block taken out and a partition built in it -- {r: the strip, ax: 'x' | 'z' its length, c: the door's centre along it, sw: swing, hg: hinge, tp / tm: tile on that face, ext: an exit door}
  const SX=(z0,z1,x,o)=>Object.assign({r:[x-2.5,z0,x+2.5,z1],ax:'x',c:x},o),SZ=(x0,x1,z,o)=>Object.assign({r:[x0,z-2.5,x1,z+2.5],ax:'z',c:z},o);
  const STR=[SX(6.75,7.25,-53.3,{sw:1}),SX(6.75,7.25,-26.6,{sw:1}),SX(6.75,7.25,-.45,{sw:1}),SX(6.75,7.25,8.45,{sw:1}),SX(6.75,7.25,29.5,{sw:1}),SX(6.75,7.25,51.5,{sw:1}),
   SX(13.6,14.1,-31.6,{sw:-1,tm:1,w:2.67}),SX(13.6,14.1,-17.75,{sw:-1,tm:1,hg:-1,w:2.67}),   /* (2'-8" doors, A-A-22) */SX(15.5,16,28.8,{sw:-1}),SZ(64,64.5,17.75,{sw:-1}),SX(18.2,18.7,-64.15,{sw:-1,hg:-1}),SX(23.25,23.75,-.575,{sw:-1}),
   SZ(-61,-60.5,20.95,{sw:1}),SZ(61.45,61.95,11.4,{sw:1}),SZ(67.3,CX,15.25,{sw:1,ext:1}),SZ(-CX,-67.3,15.25,{sw:-1,ext:-1})];   /* (the exit doors on A-AB-256 G's line, z 15.25: the west one in the corridor's alcove, the east one where the vestibule turns south past the stair) */
  STR[11]=Object.assign(SX(23.25,23.75,-.25,{sw:-1}),{r:[-2,23.25,3.2,23.75]});   /* (round 072b, the user: "2nd floor tel closet has a wall beyond the inner face of the door jamb" -- the corridor's west wall (x -2) stood inside the door's opening: the door moved 4" east, clear of it (A-A-22: the closet's corner jogs past it)) */
  STR.push(SZ(2.8,3.3,-7.0,{sw:1}));   /* stair B's door from the centre hall (A-A-22) */
  for(const k of [0,1,2,3,4,5,8,11])Object.assign(STR[k],{st:'louver',ins:-STR[k].sw});for(const k of [6,7])Object.assign(STR[k],{st:'restroom',ins:STR[k].sw});for(const k of [9,10,12,13,STR.length-1])STR[k].panic=true;   /* (round 072b, the user: "2nd floor closet and bathroom doors missing louvers") */
  STR[9].r=[64,16,64.5,19.5];STR[10].r=[-66.8,18.2,-61.5,18.7];STR[13].r=[61.45,7.25,61.95,15.5];STR[12].r=[-61,18.9,-60.5,23.05];STR[6].r=[-34.3,13.6,-29.9,13.85];STR[7].r=[-19.65,13.6,-15.35,13.85];   /* (the corridor's wall 3" thick along the vestibules, as drawn) */   /* (round 069: the toilets' doors at the vestibules' ends, A-A-22) */
  // (round 071a, the user 22:28: "FE50, CE5 and FE48 went to 2nd floor. none have doors built. FE50 should stop there") A-A-22 draws their masonry openings in the
  // corridor's walls ("4'-6" OPN'G M.O." at FE 48 and FE 50, "6'-?" at CE 5): FE 50's on the north wall, on the upper floors' line (77's wall, z 7.0, its op copied),
  // the car stops here; FE 48's and CE 5's on the south wall as their lobby entrances (the model does not run those two: their doors stay shut)
  const EL2=[[-14.196,6.75,-4.28,7.25]].concat(CS.filter(c=>c[2]=='FE 48'||c[2]=='CE 5').map(c=>{const xc=(c[0]+c[1])/2;return[xc-3.1,23.25,xc+3.1,23.75,c]}));
  const H2=ROOMS.map(q=>q.r).concat(STR.map(q=>q.r),EL2.map(r=>r.slice(0,4)));
  for(const r of rectMinus(-CX,-ZB+.02,CX,ZB-.02,TR.concat(SHF,[STB])))W.box(r[0],r[1],r[2],r[3],YC1,Y2,{s:MB,t:M.concrete,b:PL},{tag:'wall',sub:false});   /* over the lobby's rooms, open for the corridor's light troughs */
  for(const r of rectMinus(-CX,-ZB+.02,CX,ZB-.02,SHF.concat(H2,[STB2],EL2.slice(1).map(r=>[r[0],r[1],r[2],r[3]+.9]))))W.box(r[0],r[1],r[2],r[3],Y2,F2T,{s:MB,t:M.concrete,b:PL},{tag:'wall',sub:false});         /* the 2nd floor's storey: its rooms cut out */
  for(const r of rectMinus(-CX,-ZB+.02,CX,ZB-.02,SHF.concat([STB2,STC,STA])))W.box(r[0],r[1],r[2],r[3],F2T,Y7,{s:MB,t:M.concrete,b:M.concrete},{tag:'wall',sub:false});
  for(const [ti,r] of TR.entries()){for(let k=0;k<6;k++){const xa=r[0]+(r[2]-r[0])*k/6,xb=r[0]+(r[2]-r[0])*(k+1)/6;W.box(xa,r[1],xb,r[3],YC1+.46,Y2,{s:PL,t:M.concrete,b:LZ_((k<3?'lp2mle:':'lp2mlf:')+[1,3,4,5,6,7][(k<3?k:5-k)+ti*3])},{tag:'wall',sub:false})}   /* (round 071: each trough in six lengths -- LP-2MLE's six circuits west of the centre line, LP-2MLF's east) */for(const [a,b] of [[r[1]+.001,r[1]+.05],[r[3]-.05,r[3]-.001]])skin(r[0],a,r[2],b,YC1,YC1+.46,PL)}   /* (round 071: the trough's painted liners 5/8" thick -- they were 1/16" skins 1/100' off the marble behind them: the screen audit's pair from 40' away) */
  {const g2=grp(0,0,0),HT={cor:9,vest:8.67,powder:8.67,toilet:8.67,tvest:8.67,tgap:8.67,stor:HV,stair:HV},FRM=M.frame||M.seam,G=M.grid||M.seam,CID={cor:'f2cor',vest:'f2cor',powder:'f2toil',toilet:'f2toil',tvest:'f2toil',tgap:'f2toil',stor:'f2stor',stair:'f2stor'};
   // (round 069) the toilets' floor (A-A-22: "FIN. FL. EL. (+0'-3")", read as 3"; membrane waterproofing on the slab) -- the vestibules ramp up to it from their doors
   const FR=.25,RAISED={toilet:1,powder:1,tgap:1},RAMP={wv:[-32.95,-36.95],mv:[-16.2,-12.7]};
   const mainId=POWER.add('f2main','MAIN',null,Y2);for(const [k,l] of [['f2cor','CORRIDOR LTG'],['f2toil','TOILET RMS LTG'],['f2stor','STORAGE RMS LTG']])POWER.add(k,l,mainId,Y2);   /* (072c: the exit signs and the stairs on the emergency panel, LPE-2MLA) */
   const free=(r,k)=>{const ax=k=='n'||k=='s',c=k=='n'?r[1]:k=='s'?r[3]:k=='w'?r[0]:r[2];let iv=[[ax?r[0]:r[1],ax?r[2]:r[3]]];
    for(const h of H2){if(h===r)continue;const hc=k=='n'?h[3]:k=='s'?h[1]:k=='w'?h[2]:h[0];if(Math.abs(hc-c)>.002)continue;const ha=ax?h[0]:h[1],hb=ax?h[2]:h[3];
     iv=iv.flatMap(([p,q])=>hb<=p||ha>=q?[[p,q]]:[[p,Math.max(p,ha)],[Math.min(q,hb),q]].filter(v=>v[1]-v[0]>.01))}return iv};
   const SPR=new T.CircleGeometry(.146,16).rotateX(PI/2),SPR2=new T.CircleGeometry(.1,12).rotateX(PI/2),head=(x,y,z)=>{part(g2,SPR,M.faWhite,x,y-.004,z);part(g2,SPR2,M.faBand,x,y-.008,z)};
   const lens2=(x0,z0,x1,z1,yc,cid)=>{skin(x0+.04,z0+.04,x1-.04,z1-.04,yc-.014,yc+.002,FRM);skin(x0+.12,z0+.12,x1-.12,z1-.12,yc-.03,yc-.014,POWER.lens(cid))};
   for(const q of ROOMS){const r=q.r,h=HT[q.k],yc=Y2+h,wet=q.k=='toilet'||q.k=='tvest'||q.k=='tgap'||q.k=='powder',   /* (round 072b: the powder room tiled too -- the user) */wm=wet?M.tileW:PC,cid=CID[q.k],lx=r[2]-r[0],lz=r[3]-r[1],yf=Y2+(RAISED[q.k]?FR:0);
    if(RAMP[q.n]){const [xa,xb]=RAMP[q.n],x0=Math.min(xa,xb),x1=Math.max(xa,xb),lo=xa<xb?[r[0],x0]:[x1,r[2]],hi=xa<xb?[x1,r[2]]:[r[0],x0],B=mk();   /* the ramp: level at the door, up FR over its run, level beyond */
     skin(lo[0],r[1],lo[1],r[3],Y2,Y2+.012,M.floorTile);W.addPhys((lo[0]+lo[1])/2,(r[1]+r[3])/2,(lo[1]-lo[0])/2,lz/2,0,Y2-.33,Y2,'floor');
     if(hi[1]-hi[0]>.01){skin(hi[0],r[1],hi[1],r[3],Y2+FR-.012,Y2+FR,M.floorTile);W.addPhys((hi[0]+hi[1])/2,(r[1]+r[3])/2,(hi[1]-hi[0])/2,lz/2,0,Y2-.33,Y2+FR,'floor')}
     Q(B,[[xa,Y2+.012,r[1]],[xb,Y2+FR,r[1]],[xb,Y2+FR,r[3]],[xa,Y2+.012,r[3]]],[0,1,0]);g2.add(new T.Mesh(geo(B,M.floorTile.userData.u),M.floorTile));
     for(let i=0;i<8;i++){const u0=xa+(xb-xa)*i/8,u1=xa+(xb-xa)*(i+1)/8;W.addPhys((u0+u1)/2,(r[1]+r[3])/2,Math.abs(u1-u0)/2,lz/2,0,Y2-.33,Y2+FR*(i+.5)/8,'floor')}}
    else{skin(r[0],r[1],r[2],r[3],yf,yf+.012,wet||q.k=='powder'?M.floorTile:q.k=='stair'?M.stairFloor:M.vct);W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,lx/2,lz/2,0,Y2-.33,yf,'floor')}
    if(h<HV)W.box(r[0],r[1],r[2],r[3],yc,F2T,{s:PC,t:PC,b:q.k=='cor'?M.ceilTile:M.paintW},NP);
    for(const k of 'nswe')for(const [a,b] of free(r,k)){const B=k=='n'?[a,r[1],b,r[1]+T2]:k=='s'?[a,r[3]-T2,b,r[3]]:k=='w'?[r[0],a,r[0]+T2,b]:[r[2]-T2,a,r[2],b];skin(B[0],B[1],B[2],B[3],Y2,q.k=='cor'?yc-.012:yc,wm);   /* (under the grid's wall angle: not up into it) */
     if(!wet){const C=k=='n'?[a,r[1]+T2,b,r[1]+T2+.03]:k=='s'?[a,r[3]-T2-.03,b,r[3]-T2]:k=='w'?[r[0]+T2,a,r[0]+T2+.03,b]:[r[2]-T2-.03,a,r[2]-T2,b];skin(C[0],C[1],C[2],C[3],yf,yf+.33,M.base)}}
    if(q.k=='cor'){   /* the lay-in ceiling: main tees every 2' along the corridor, cross tees every 4', a wall angle; a 2 x 4 troffer in every other cell of a row */
     const rows=q.n=='corC'?[2,5]:[1];for(let z=r[1]+2;z<r[3]-.2;z+=2)skin(r[0],z-.04,r[2],z+.04,yc-.012,yc+.004,G);for(let x=r[0]+4;x<r[2]-.2;x+=4)skin(x-.04,r[1],x+.04,r[3],yc-.012,yc+.004,G);
     for(const [x0,z0,x1,z1] of [[r[0],r[1],r[2],r[1]+.08],[r[0],r[3]-.08,r[2],r[3]],[r[0],r[1],r[0]+.08,r[3]],[r[2]-.08,r[1],r[2],r[3]]])skin(x0,z0,x1,z1,yc-.012,yc+.004,G);
     if(q.n=='corA')lens2(r[0]+.1,r[1]+2,r[0]+4,r[1]+4,yc,cid);else for(const j of rows)for(let i=1;r[0]+4*i+4<=r[2]+.01;i+=2)lens2(r[0]+4*i,r[1]+2*j,r[0]+4*i+4,r[1]+2*j+2,yc,cid);   /* (the alcove: one 2 x 4 across its grid) */
     for(let x=r[0]+6;x<r[2]-2;x+=12)for(const j of rows)head(x,yc,r[1]+2*j-1)}
    else if(q.k=='tgap'||q.k=='stair'){}   /* (a stair: its fixtures are 29_ystairs.js's) */   /* (an opening between two rooms: no fitting of its own) */
    else if(h<HV){const n=Math.max(1,Math.round(Math.max(lx,lz)/9));for(let i=0;i<n;i++){const u=(i+.5)/n;if(lx>=lz)lens2(r[0]+lx*u-2,(r[1]+r[3])/2-1,r[0]+lx*u+2,(r[1]+r[3])/2+1,yc,cid);else lens2((r[0]+r[2])/2-1,r[1]+lz*u-2,(r[0]+r[2])/2+1,r[1]+lz*u+2,yc,cid)}
     head(r[0]+lx*.28,yc,r[1]+lz*.3);if(Math.max(lx,lz)>9)head(r[0]+lx*.72,yc,r[1]+lz*.7)}
    else{const n=Math.max(1,Math.round(Math.max(lx,lz)/10));for(let i=0;i<n;i++){const u=(i+.5)/n;surfaceStrip(lx>=lz?r[0]+lx*u:(r[0]+r[2])/2,F2T,lx>=lz?(r[1]+r[3])/2:r[1]+lz*u,lx>=lz?'x':'z',cid,null)}
     for(let i=0;i<n;i++){const u=(i+.5)/n;head(lx>=lz?r[0]+lx*u:r[0]+lx*.25,F2T-.35,lx>=lz?r[1]+lz*.25:r[1]+lz*u)}}}
   // the partitions with their doors (the corridor's and the rooms' faces 1/4" proud of the block, flush with the rooms' finish)
   for(const q of STR){const r=q.r,d0=DOORS.length,x=q.ax=='x',t=(x?r[3]-r[1]:r[2]-r[0])+2*T2,m=(x?r[1]+r[3]:r[0]+r[2])/2,a=x?[r[0],m]:[m,r[1]],b=x?[r[2],m]:[m,r[3]];
    skin(r[0],r[1],r[2],r[3],Y2,Y2+.012,M.vct);W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2,0,Y2-.33,Y2,'floor');
    if(q.ext){const mx=q.ext>0?(r[0]-T2+r[2])/2:(r[0]+r[2]+T2)/2;gw({a:[mx,r[1]],b:[mx,r[3]],t:r[2]-r[0]+T2,y0:Y2,y1:F2T,mp:q.ext>0?MB:PC,mm:q.ext>0?PC:MB,ops:[{type:'door',c:q.c-r[1],w:3,h:7,hinge:1,swing:q.sw}]});
     for(let i=d0;i<DOORS.length;i++)DOORS[i].g.traverse(o=>{if(o.material===M.doorTenant)o.material=MB});   /* (TA-AB-MD-1: the leaf marble-clad) */
     exitSign({x:q.ext>0?r[0]-T2:r[2]+T2,z:q.c,n:[-q.ext,0],y:Y2+7.75,over:true,cid:'erpc4a:7'})}
    else gw({a,b,t,y0:Y2,y1:F2T,mp:q.tp?M.tileW:PC,mm:q.tm?M.tileW:PC,base:{p:!q.tp,m:!q.tm},ops:[{type:'door',c:q.c-(x?r[0]:r[1]),w:q.w||3,h:7,hinge:q.hg||1,swing:q.sw,style:q.st,inside:q.ins,panic:q.panic}]})}
   gw({a:[-14.196,7.0],b:[-4.28,7.0],t:.54,y0:Y2,y1:F2T,mp:CONC,mm:PC,base:{p:false,m:true},ops:[{type:'elev',c:5.251,w:4.73,h:8.625,car:'FE 50',face:-1}]});hallButton(Y2,{x:-5.75,z:7.25+T2,nx:0,nz:1,dirs:[1,-1],key:false},2);   /* (round 072b: on the paint, beside the frame -- "fe50 call button embedded in wall") */
   hallButton(Y2,{x:14.2,z:23.25-T2,nx:0,nz:-1,dirs:[1,-1],key:false},2);   /* (round 072b, the user: CE 5 and FE 48 -- "since both are Zone 1 freight elevators, they should be able to share call buttons") one station between them */
   for(const r of EL2.slice(1)){const c=r[4];gw({a:[r[0],23.5],b:[r[2],23.5],t:.54,   /* (round 072b: its corridor face flush with the corridor's paint -- a 1/4" return at each end flickered on the screen audit) */y0:Y2,y1:F2T,mp:PC,mm:CONC,base:{p:true,m:false},ops:[{type:'elev',c:3.1,w:c[1]-c[0]>5?5.17:4.6,h:8.5,car:c[2],face:1}]})}
   // the toilets' fixtures (the upper floors' fixtures), where A-A-22 draws them (round 069)
   toiletRoom(Y2+FR,{stalls:[{x:-19.65+T2,z:19.975,n:[1,0],L:5.95,D:5.05,k:2,hr:-1}],urinals:[{x:-5.25,z:14.3+T2,n:[0,1],k:2,s:2.6}],lavs:[{x:-6.53,z:22.95-T2,n:[0,-1],L:4.4,k:2}],towel:[[-10.6,22.95-T2,0,-1]]});
   toiletRoom(Y2+FR,{stalls:[{x:-21.13-T2,z:18.625,n:[-1,0],L:8.65,D:5.13,k:3,snd:true,hr:1}],lavs:[{x:-34.15,z:22.16-T2,n:[0,-1],L:4.2,k:2}],vanity:[{x:-39.8,z:22.75-T2,n:[0,-1],L:5}],
    towel:[[-31.1,22.16-T2,0,-1]],napkin:[[-28.9,14.3+T2,0,1]]});
   // its lighting panel in Elec. Cl. 'C' (working breakers: the lenses and the exit signs follow them)
   panel({x:7.75,z:2.8+T2,n:[0,1],y:Y2+3,w:2,h:3,name:'LPC-2A',main:{id:mainId,label:'MAIN SW 100A'},br:['f2cor','f2toil','f2stor'].map(id=>({id,label:POWER.C[id].label}))});
   KIT.take(g2)}}
 // the north and south faces
 const MAJ=[[-CX,-64],[-47.413,-44.747],[-26.413,-23.747],[-6.33,RC[0]],[RC[1],5.795],[23,25.667],[43.92,46.587],[64,CX]],
  MIN=[[-56.663,-55.58],[-36.122,-35.038],[-15.58,-14.497],[13.837,14.92],[34.253,35.337],[54.753,55.837]],
  DR=[[-63.872,-58.705],[-54.455,-49.288],[-42.872,-37.705],[-33.455,-28.288],[-21.872,-16.705],[-12.455,-7.288],[6.462,11.628],[15.878,21.045],[27.462,32.628],[36.878,42.045],[48.462,53.628],[57.878,63.045]];
 const lg=grp(0,0,0);
 /* phase 3: sprinkler heads in the low ceilings (flush pendent heads as the upper floors'; static here -- the lobby's valves and zones come with the fire alarm pass) */
 const SPRA=new T.CircleGeometry(.146,16).rotateX(PI/2),SPRB=new T.CircleGeometry(.1,12).rotateX(PI/2),sprk=(x,y,z)=>{part(lg,SPRA,M.faWhite,x,y-.004,z);part(lg,SPRB,M.faBand,x,y-.008,z)};
 let RSTm=null;const RSTG=new T.PlaneGeometry(2.3,.5),RSTM=()=>RSTm||(RSTm=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(512,112,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#161616';c.textAlign='center';c.font='bold 84px Helvetica,Arial,sans-serif';c.fillText('Restaurant',w/2,84,w-8)})}));
 for(const sg of [-1,1]){const Z=(a,b)=>sg<0?[-b,-a]:[a,b],zf=Z(ZB,ZF),zm=Z(ZB,ZM),zfa=Z(ZB,ZP),zce=Z(ZB,ZF-.5),zp=Z(ZB,ZP);
  // the corners (A-AB-266 A, the user's red line; 2026-11-15: "totally didn't read the plan"): the core's END face runs flush to 4'-10" from the corner; there it
  // steps back 6 3/8" through a concave arc of R 1'-0" (its centre in the lobby), and the recessed face runs on to a SQUARE corner; the corner column's N / S face 4'-4"
  // (measured off the detail against its own 6" and 4'-4" dimensions: the arc leaves the end face 4'-5 1/2" from the corner and lands on the recessed face 3'-7" from it)
  for(const [j,[a,b]] of MAJ.entries()){if(j!=0&&j!=7){wall(a,zf[0],b,zf[1],Y1,YH+.4);continue}
   const sx=j?1:-1,xr=CX-.531,zc0=3.58,pts=[[sx*64,sg*ZB],[sx*64,sg*ZF],[sx*xr,sg*ZF],[sx*xr,sg*(ZF-zc0)]];
   for(let i=1;i<=8;i++){const t=i/8*1.0826;pts.push([sx*(xr+1-Math.cos(t)),sg*(ZF-zc0-Math.sin(t))])}pts.push([sx*CX,sg*ZB]);
   W.prism(pts,Y1,YH+.4,MB,{sub:false});W.addPhys(sx*(64+xr)/2,sg*(ZB+ZF)/2,(xr-64)/2,(ZF-ZB)/2,0,Y1,YH+.4,'wall')}
  for(const [a,b] of MIN){const zb=zbOf((a+b)/2)(sg),zz=Z(zb,ZM);wall(a,zz[0],b,zz[1],Y1,YC1);if(zb<ZB)wall(a,zm[0],b,zm[1],YC1,YH+.4);else wall(a,zm[0],b,zm[1],YC1,YH+.4)}   /* (from its alcove's back) */
  for(let k=0;k+1<MAJ.length;k++){const a=MAJ[k][1],b=MAJ[k+1][0];
   if(k==3){wall(a,zce[0],b,zce[1],Y1,YH+.4);continue}                                              // the centre bay: closed, marble (the user, 2026-11-15)
   W.box(a,zfa[0],b,zfa[1],YC1,Y2,{s:MB,t:MB,b:SS},{tag:'wall',sub:false,skip:sg<0?'s':'n'});   /* (its back: the hoistway's side -- not built) */                       // the marble fascia, the stainless soffit under it
   W.box(a,zp[0],b,zp[1],Y2,YH+.39,SSD,{tag:'wall',sub:false,skip:sg<0?'s':'n'});                                      // the shaft front over it: #8 stainless panels
   for(let y=Y2+8;y<YH;y+=8)skin(a,sg*(ZP+.004),b,sg*(ZP+.012),y-.012,y+.012,LIP);                  // (their 8'-0" courses)
   // the alcove's back: the hoistway's front wall, 4'-7 1/2" behind the major column's face (A-AB-266 C) -- the model's own shuttle hoistways (PE 12 - 17 / 18 - 23,
   // fronts at z 38.4 / 38.0 on 77 / 78) stand there, so the doors are on that line (the user found them "too far recessed": told him the sheet's and the shafts'
   // number).  Each door an entrance as on the upper floors (the user, 2026-11-15: "elevator doors do need to match the above floors ... both local and express") in a
   // stainless wall; supply-air slots in the stainless soffit; the lanterns on the columns' sides (A-AB-266 C: "conduit for hall lantern")
   {const mn=MIN.find(m=>m[0]>a&&m[1]<b),dr=DR.filter(d=>d[0]>=a&&d[1]<=b),NC=['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23'],
     SC=['PE 11','PE 10','PE 9','PE 8','PE 7','CE 6','','CE 5','PE 4','PE 3','PE 2','PE 1'];   // (the user's car plan; the 7th: FE 48's dummy entrance -- "it should still appear as though it does")
    const zbA=zbOf((a+b)/2)(sg);if(zbA<ZB-.01)skin(a,sg*zbA,b,sg*ZB,YC1-.012,YC1-.008,SS);   /* (round 068a: this alcove's back; the stainless soffit over its deeper part) */
    [[a,mn[0],dr[0]],[mn[1],b,dr[1]]].forEach(([p,q,d0])=>{const car=(sg<0?NC:SC)[DR.indexOf(d0)],dd=LIFTS[car]?LIFTS[car].x-(d0[0]+d0[1])/2:0,d=[d0[0]+dd,d0[1]+dd],xc=(d[0]+d[1])/2,   /* (round 068: a running car's door on its car's line -- CE 6 0.14') */zc=sg*(zbA+.15),op={type:'elev',w:5.17,h:YC1-Y1,dh:7.5,car,face:1,bare:true},zl=x=>sg*(x==a||x==b?ZF-1.33:ZM-.33);
     if(sg<0)gw({t:.3,a:[p,zc],b:[q,zc],y1:YC1,mp:SS,mm:SS,ops:[Object.assign({c:xc-p},op)]});else gw({t:.3,a:[q,zc],b:[p,zc],y1:YC1,mp:SS,mm:SS,ops:[Object.assign({c:q-xc},op)]});
     const zf=sg*(zbA+.3);for(const [u,v] of [[p,d[0]],[d[1],q]])skin(u,zf,v,zf+sg*.004,Y1+7.49,Y1+7.51,LIP);{const w4=(d[1]-d[0])/4;for(const [u,v,zc2] of [[d[0],d[0]+w4+.05,zbA+.18],[d[1]-w4-.05,d[1],zbA+.18],[d[0]+w4,d[1]-w4,zbA+.07]]){W.box(u,sg*(zc2-.05),v,sg*(zc2+.05),Y1+7.5,YC1,SS,NP);skin(u,sg*(zc2+.05),v,sg*(zc2+.054),Y1+7.5,Y1+7.52,LIP)}}   /* the transom over the doors: stepped back as the panels under it (the user, 2026-11-15) */   // the panels' joints
     const L1=headLantern(p,Y1+7.5,zl(p),[1,0]);headLantern(q,Y1+7.5,zl(q),[-1,0]);HOIST[HOIST.length-1].ent.lens=L1;
     if(car=='PE 7'||car=='CE 6'){const mj=p==a?[a,1]:[b,-1];part(lg,RSTG,RSTM(),mj[0]+mj[1]*.012,Y1+6.82,zl(mj[0]),0,mj[1]*PI/2,0)}})}   /* (the user, 18:58: black "Restaurant" under the lanterns of CE 6 and PE 7, lettered as the floor numbers) */   // the lanterns: the upper floors', on the columns' sides
   for(const dz of [1.1,1.45])skin(a+.25,sg*(ZB+dz),b-.25,sg*(ZB+dz+.07),YC1-.008,YC1+.01,LIP);
   {const mn=MIN.find(m=>m[0]>a&&m[1]<b);for(const [x,n] of [[a,1],[mn[0],-1],[mn[1],1],[b,-1]])skin(x,sg*(zbOf((a+b)/2)(sg)+.3),x+n*.02,sg*ZP,Y1,YC1,SS);for(const [x,n] of [[a,1],[b,-1]])hallButton(Y1,{x,z:sg*(ZF-1.33),nx:n,nz:0,dirs:[1],key:false},1);   /* the calls: on the major columns under the lanterns, no keys -- the FCC has them (the user, 2026-11-15) */
   skin(a,sg*(ZP+.006),b,sg*(ZP+.014),Y2+.02,Y2+.4,M.handleBlack);skin(a,sg*(ZP+.006),b,sg*(ZP+.016),Y2,Y2+.02,SS)}}}   // the flat black air grille along the spandrel's top (A-AB-265 D: "stainless steel trim & grille")   // the alcove's stainless sides (the user's mark-up of A-AB-266 C)
 {const JT=M.marbleJoint||mat('marbleJoint',0xc2c4c8),YJ=[Y1+8.375,YC1,Y2,Y2+9.125,E(350.25),E(358.75),E(367.25),E(375.75)];
  for(const s of [-1,1]){for(const y of YJ)if(y>YC1-.1||true)for(const [za,zb] of [[-ZB,CZ0],[CZ1,ZB]].concat(y>YC1-.1?[[CZ0,CZ1]]:[]))skin(s*CX,za,s*(CX+.006),zb,y-.012,y+.012,JT);
   for(let z=-ZF+4.82;z<ZF-1;z+=4.82){if(Math.abs(z)>ZB-.3)continue;if(z>CZ0-.3&&z<CZ1+.3){skin(s*CX,z-.012,s*(CX+.006),z+.012,YC1,YH,JT);continue}skin(s*CX,z-.012,s*(CX+.006),z+.012,Y1,YH,JT)}
   for(const [a,b] of MAJ)for(const y of YJ)skin(Math.max(a,.531-CX),s*ZF,Math.min(b,CX-.531),s*(ZF+.006),y-.012,y+.012,JT);
   for(const [a,b] of MIN)for(const y of YJ)skin(a,s*ZM,b,s*(ZM+.006),y-.012,y+.012,JT)}}
 // the dedication inscription (the user's photograph, 2026-11-15 18:58: "add the yellow text to the wall based on the picture. it all fits in that one panel"): gold
 // letters on the plaza level's lower panel of the core's east wall next to its south corner column (z 33.72 .. 38.7, 9'-1 1/2" high) -- the title, the purpose in five
 // justified lines, the builders and officers in two columns, the architects, the dedication, the date; laid out as the photograph
 {const tx=canvasTex(1024,1340,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#b98a2a';const F=(wt,px)=>c.font=wt+' '+px+'px Helvetica,Arial,sans-serif',LX=96,RX=628,
    fit=(t,y,x0,x1)=>{const m=c.measureText(t).width;c.save();c.translate(x0,y);c.scale((x1-x0)/m,1);c.textAlign='left';c.fillText(t,0,0);c.restore()},
    T_=(t,x,y,al)=>{c.textAlign=al||'left';c.fillText(t,x,y)},two=(n,x,y,sm)=>{F('bold',24);T_(n,x,y);const m=c.measureText(n+' ').width;F('bold',16);T_(sm,x+m,y)};
   F('500',78);fit('THE WORLD TRADE CENTER',96,10,1014);F('bold',26);
   ['DESIGNED TO INCREASE WORLD TRADE BY PROVIDING AT A SINGLE LOCATION A','HOME FOR INTERNATIONAL COMMERCE WITH THE NECESSARY FUNCTIONS AND','SERVICES, AN EXCHANGE FOR THE SHARING AND PROCESSING OF INFORMATION,','AND A FORUM FOR THE ADVANCEMENT OF WORLD TRADE EDUCATION AND THE EN-','COURAGEMENT AND STIMULATION OF INTERNATIONAL BUSINESS COOPERATION.'].forEach((t,i)=>fit(t,172+38*i,10,1014));
   F('bold',24);T_('CONSTRUCTED BY',w/2,402,'center');T_('THE PORT AUTHORITY OF NEW YORK AND NEW JERSEY',w/2,436,'center');
   T_('WILLIAM T. CAHILL',LX,494);T_('NELSON A. ROCKEFELLER',RX,494);F('bold',16);T_('Governor of the State of New Jersey',LX,518);T_('Governor of the State of New York',RX,518);
   F('bold',24);T_('COMMISSIONERS',w/2,590,'center');
   two('JAMES C. KELLOGG, III,',LX,640,'Chairman');two('WILLIAM J. RONAN,',LX,676,'Vice Chairman');F('bold',24);['ANDREW C. AXTELL','ROBERT R. DOUGLASS','JERRY FINKELSTEIN','JAMES G. HELLMUTH'].forEach((t,i)=>T_(t,LX,712+36*i));
   ['PHILIP B. HOFMANN','WALTER HENRY JONES','BERNARD J. LASKER','GUSTAVE L. LEVY','W. PAUL STILLMAN','VICTOR R. YANITELLI, S.J.'].forEach((t,i)=>T_(t,RX,640+36*i));
   T_('AUSTIN J. TOBIN',LX,884);T_('MATTHIAS E. LUKENS',RX,884);F('bold',16);T_('Executive Director 1942-1972',LX,908);T_('Acting Executive Director',RX,908);
   two('GUY F. TOZZOLI,',LX,966,'Director of World Trade');F('bold',24);T_('MALCOLM P. LEVY,',LX,1002);F('bold',16);T_('Chief of Planning and Construction',LX,1026);two('RAY M. MONTI,',LX,1062,'Construction Manager');
   F('bold',24);T_('JOHN M. KYLE, JR.',RX,966);T_('MARTIN S. KAPP,',RX,1026);F('bold',16);T_('Chief Engineer 1947-1970',RX,990);T_('Chief Engineer 1970-1972',RX,1050);
   F('bold',24);['MINORU YAMASAKI AND ASSOCIATES','EMERY ROTH AND SONS','ARCHITECTS'].forEach((t,i)=>T_(t,w/2,1122+34*i,'center'));
   T_('DEDICATED BY',LX,1240);T_('PETER J. BRENNAN',LX,1272);T_('JOHN V. LINDSAY',RX,1248);F('bold',16);T_('The Secretary of Labor',LX,1296);T_('Mayor',RX,1272);T_('City of New York',RX,1294);
   F('bold',24);T_('APRIL 4, 1973',w/2,1332,'center')});
  part(lg,new T.PlaneGeometry(4.6,6.02),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tx}),CX+.012,Y2+5.3,36.21,0,PI/2,0)}
 // the main corridor: luminous strips along both walls (A-AB-262 H: flat crystal glass, stainless trim), downlights; the doors on its walls
 for(const z of [CZ0+.75,CZ1-.75])for(const d of [-.6,.6])skin(-CX+.5,z+d-.04,CX-.5,z+d+.04,YC1-.03,YC1,SS);   // the troughs' stainless trim (A-AB-262 H; the user, 2026-11-15: "raised a little higher")
 LC=(x,z)=>{const k=LCN.c++;return k%5==2?'lpe2mla:'+(k%10<5?7:9):(x<0?'lp2mle:':'lp2mlf:')+[1,3,4,5,6,7][k%6]};   /* (round 071: the corridor's cans on its panels, LP-2MLE west / LP-2MLF east; one in five on LPE-2MLA 7, 9 as E-AB-1 marks them) */
 for(const z of [11.5,20])for(let i=-10;i<10;i++)disc(lg,6.8*(i+.5),YC1-.012,z,.3);   // (the user, 2026-11-15: "two rows of can lights plus diffusers not one")
 for(const x of [-41.32,-13.98,13.44,40.77])skin(x-.09,CZ0+1.4,x+.09,CZ1-1.4,YC1-.1,YC1+.01,RIB);
 for(const [a,b,car] of CS){const xc=LIFTS[car]?LIFTS[car].x:(a+b)/2;   /* (a running car's entrance on its hoistway's line: CE 6, 0.72' west of A-AB-251's string) */gw({a:[xc-3.1,CZ1+.25],b:[xc+3.1,CZ1+.25],y1:YC1,mp:MB,mm:CONC,entRet:()=>({m:MB,ext:0,fl:M.marble,ft:.018,over:.167}),ops:[{type:'elev',c:3.1,w:b-a>5?5.17:4.6,h:8.5,car,face:1}]})}
 gw({a:[-11.6,CZ0-.25],b:[-5.2,CZ0-.25],y1:YC1,mp:CONC,mm:MB,entRet:()=>({m:MB,ext:0,fl:M.marble,ft:.018,over:.167}),ops:[{type:'elev',c:(LIFTS['FE 50']?LIFTS['FE 50'].x:-8.25)+11.6,w:4.73,h:8.5,car:'FE 50',face:-1}]});hallButton(Y1,{x:-4.7,z:CZ0,nx:0,nz:1,dirs:[1,-1],key:false},1);   /* (round 073b, the user: "elevators at concourse that go down and up (in 1s core) need the down button too") */
 for(const x of [-46.08,-14.5,6.6,14.1])hallButton(Y1,{x,z:CZ1,nx:0,nz:-1,dirs:x<-40?[1]:[1,-1],key:false},1);   /* (round 073b: CE 6, FE 48 and CE 5 run below the concourse -- UP and DOWN; PE 10 / 9's UP only) */   // the corridor's calls (the user's plan: between PE 10 / 9, by PE 7, by FE 48, by CE 5)   // P.E. #50 (the model's FE 50): on its south face
 gw({a:[-4.2,CZ0-.25],b:[2.8,CZ0-.25],y1:YC1,mp:PL,mm:MB,ops:[{type:'door',style:'ss',c:4.495,w:3,h:7,hinge:-1,swing:1}]});            // the service hall's door
 gw({a:[5,CZ0-.25],b:[10.5,CZ0-.25],y1:YC1,mp:PL,mm:MB,ops:[{type:'door',style:'ss',c:3.455,w:3,h:7,hinge:1,swing:1}]});                // Elec. Cl. 'C'
 gw({a:[-3.7,CZ1+.25],b:[3.2,CZ1+.25],y1:YC1,mp:MB,mm:PL,ops:[{type:'door',style:'ss',c:3.125,w:3,h:7,hinge:1,swing:-1}]});             // Tel. Closet 'C'
 // (its floor: the granite.  The plan's marble borders are NOT built here or in the local lobbies -- the user, 2026-11-15: "not all marble borders stayed, and ...
 //  most are different from the plans"; only the borders the 2001 photographs show are built; the local lobbies' floors are 78's)
 // the centre of the core (A-A-20; the user's crops, 2026-11-15): the service hall (7'-0" wide, vinyl asbestos tile) from its corridor door north to the service
 // room; P.E. #49's entrance on its NORTH face, in the service room's south wall (P.E. #50's on its south face, on the corridor) -- "you've got elevator doors on the
 // sides of the shafts instead of the faces"; off the hall's east side the unassigned space and the stair; the janitor's closet off the service room; Elec. Cl. 'C' and
 // Tel. Closet 'C' off the corridor.  Painted walls, 8' ceilings; the rooms are empty (phase 3: the stair, the closets' equipment)
 {const H8=Y1+8,T=.02,line=(r,sides,h,cm)=>{h=h||H8;W.box(r[0],r[1],r[2],r[3],h,YC1,{s:PL,b:cm||PL},{tag:'wall',sub:false});skin(r[0],r[1],r[2],r[3],Y1,Y1+.012,M.vct);
    for(const [k,q] of [['n',[r[0],r[1],r[2],r[1]+T]],['s',[r[0],r[3]-T,r[2],r[3]]],['w',[r[0],r[1],r[0]+T,r[3]]],['e',[r[2]-T,r[1],r[2],r[3]]]])if(sides.includes(k))skin(q[0],q[1],q[2],q[3],Y1,h,PL)};
  // the service hall and the service room (the user, 2026-11-15 19:32: "service corridor needs polished ... the drop ceiling in that corridor also needs polishing, and
  // it abruptly ends?"): ONE suspended lay-in ceiling at 9'-0" over both, wall to wall -- 2' x 4' tiles in an exposed grid (main tees every 2', cross tees every 4', a
  // wall angle all round), 2' x 4' troffers in its cells; painted walls with a 4" vinyl cove base; vinyl tile floor
  {const yc=Y1+9,G=M.grid||M.seam,FRM=M.frame||M.seam;line(SR,'w',yc,M.ceilTile);line(SH,'w',yc,M.ceilTile);
   for(const [r,xs] of [[SH,[-2.7,-.7,1.3]],[SR,[-12.7,-10.7,-8.7,-6.7,-4.7,-2.7,-.7,1.3]]]){for(const x of xs)skin(x-.04,r[1],x+.04,r[3],yc-.012,yc+.004,G);
    for(let z=SH[1]+(r===SH?4:-4);r===SH?z<r[3]-.3:z>r[1]+.3;z+=r===SH?4:-4)skin(r[0],z-.04,r[2],z+.04,yc-.012,yc+.004,G);
    for(const [a,b,c,d] of [[r[0],r[1],r[2],r[1]+.08],[r[0],r[3]-.08,r[2],r[3]],[r[0],r[1],r[0]+.08,r[3]],[r[2]-.08,r[1],r[2],r[3]]])if(!(r===SH&&b<r[1]+.01&&d<r[1]+.2)&&!(r===SR&&b>r[3]-.2&&false))skin(a,b,c,d,yc-.012,yc+.004,G)}
   skin(SH[0],SH[1]-.04,SH[2],SH[1]+.04,yc-.012,yc+.004,G);
   for(const [x0,z0] of [[-2.7,-14.7],[-2.7,-6.7],[-2.7,1.3],[-10.7,-22.7],[-2.7,-22.7]]){skin(x0+.04,z0+.04,x0+1.96,z0+3.96,yc-.014,yc+.002,FRM);skin(x0+.12,z0+.12,x0+1.88,z0+3.88,yc-.03,yc-.014,LZ_('lpc1a:1'))}
   // the cove base: along every wall of the two, broken at the doors and the entrances
   const BS=M.base,bz=(x,z0,z1,n)=>skin(Math.min(x,x+n*.03),z0,Math.max(x,x+n*.03),z1,Y1,Y1+.33,BS),bx_=(z,x0,x1,n)=>skin(x0,Math.min(z,z+n*.03),x1,Math.max(z,z+n*.03),Y1,Y1+.33,BS);
   bz(SH[0],SH[1],SH[3],1);for(const [a,b] of [[SH[1],-13.2],[-10.2,-2.7],[.3,SH[3]]])bz(SH[2],a,b,-1);for(const [a,b] of [[SH[0],-1.2],[1.8,SH[2]]])bx_(SH[3],a,b,-1);
   bz(SR[0],SR[1],SR[3],1);bz(SR[2],SR[1],SR[3],-1);for(const [a,b] of [[SR[0],-12.8],[-6.6,-3.25],[-.65,SR[2]]])bx_(SR[1],a,b,1);for(const [a,b] of [[SR[0],-11.4],[-6.6,SH[0]]])bx_(SR[3],a,b,-1)}
  {/* (round 071: the made-up 'LP-1C' is gone -- the closet's panel is the sheets' LP-C1A, built with the rest in 29_ylobbyelec.js) */
   for(const [x,z] of [[-.7,-12],[-.7,-4],[-.7,4],[-9.5,-19.5],[-1.5,-19.5]])sprk(x,Y1+9,z);for(let x=-60;x<=60;x+=12)sprk(x,YC1,15.75)}
  line(RM.elec,'nwe');line(RM.un,'nse');/* (round 072b: the stair's room is 29_ystairs.js's) */line(RM.jan,'nwe');line(RM.tel,'swe');
  for(const [x0,z0,x1,z1] of [[SR[0],SR[1],-13,SR[1]+T],[-6.4,SR[1],-3.6,SR[1]+T],[SR[0],SR[3]-T,-11.6,SR[3]],[-6.4,SR[3]-T,SH[0],SR[3]],[SR[2]-T,-9.5,SR[2],-4.6],[SR[2]-T,.7,SR[2],SH[3]]])skin(x0,z0,x1,z1,Y1,Y1+9,PL);
  gw({a:[-11.6,SR[3]+.25],b:[-6.4,SR[3]+.25],y1:Y1+9,mp:PL,mm:CONC,ops:[{type:'elev',c:2.6,w:4.73,h:8,car:'FE 49',face:1}]});hallButton(Y1,{x:-5.4,z:SR[3]-T,nx:0,nz:-1,dirs:[1,-1],key:false},1);hallButton(Y1,{x:-5.4,z:SR[1]+T,nx:0,nz:1,dirs:[1,-1],key:false},1);      // P.E. #49 (FE 49)
  gw({entRet:()=>({m:PL,ext:0,fl:M.vct||PL,ft:.012}),a:[-6.4,SR[1]-.25],b:[-13,SR[1]-.25],   /* (its doors on its car's line, the painted wall returning to them) */   /* (round 068: CE 17 on its car's line at -9.87 -- the wall runs on to -13) */y1:Y1+9,mp:PL,mm:CONC,ops:[{type:'elev',c:-6.4-(LIFTS['CE 17']?LIFTS['CE 17'].x:-9),w:4.73,h:8,car:'CE 17',face:1}]});      // C.E. #17's rear doors, across from it (the user, 2026-11-15)
  gw({a:[3.05,-4.6],b:[3.05,.7],y1:Y1+9,mp:PL,mm:PL,ops:[{type:'door',c:3.4,w:3,h:7,hinge:1,swing:1}]});                           // the unassigned space
  gw({a:[3.05,-23.9],b:[3.05,-9.5],y1:Y1+9,mp:PL,mm:PL,ops:[{type:'door',c:12.2,w:3,h:7,hinge:1,swing:1}]});                        // the stair
  gw({a:[-3.6,-24.15],b:[2.8,-24.15],y1:Y1+9,mp:PL,mm:PL,ops:[{type:'door',c:1.65,w:2.5,h:7,hinge:-1,swing:1}]});                   // the janitor's closet
  for(const [x,z] of [[8,-2],[8,-16.5],[7.75,5],[-.4,-26.4],[-.25,27]])skin(x-2,z-.5,x+2,z+.5,H8-.03,H8+.01,LZ_('lpc1a:1'));   /* (round 074: on LP-C1A ckt 1, SERVICE HALL / SERVICE RM LTG -- they were lit on no circuit) */
  }
 // the local elevator lobbies: three cars a side, carpet in a marble border, a plaster ceiling with downlights
 // their cars (ASSUMED numbering, from A-A-20's P.E. #45 - 47 east of bank D and #33 - 35 west of bank B, north to south: A 24 - 29, B 30 - 35, C 36 - 41, D 42 - 47)
 LL.forEach((l,k)=>{const m=LM[k],WC=[[36,37,38],[42,43,44],[35,34,33],[29,28,27]][k],EC=[[41,40,39],[47,46,45],[30,31,32],[24,25,26]][k],CC=[4.5,14.42,24.96];   // (cars south to north: the user's plan)
  for(const [x0,x1,z1] of [[l[0]-1.4,m[0],CZ0],[m[1],l[1]+1.4,CZ0],[m[0],m[1],CZ0-.167]])W.box(x0,LZ,x1,z1,Y1+HL,YC1,{s:MB,b:PL},{tag:'wall',sub:false});   // the marble over the mouth 2" back (the user)
  wall(l[0]-1.4,CZ0-.5,m[0],CZ0,Y1,Y1+HL);wall(m[1],CZ0-.5,l[1]+1.4,CZ0,Y1,Y1+HL);
  skin(l[0],LZ,l[0]+.5,CZ0,Y1,Y1+.018,M.marble);skin(l[1]-.5,LZ,l[1],CZ0,Y1,Y1+.018,M.marble);skin(l[0]+.5,LZ,l[1]-.5,CZ0,Y1,Y1+.018,M.skyCarpet);   // (as 78's local lobbies -- the user, 2026-11-15)
  gw({a:[l[0]-.25,LZ],b:[l[0]-.25,CZ0-.5],y1:Y1+HL,mp:MB,mm:CONC,entRet:()=>({m:MB,ext:0,fl:M.marble,ft:.018,over:.167}),ops:CC.map((c,i)=>({type:'elev',c:CZ0-c-LZ,w:4.6,h:8,car:'PE '+WC[i],face:1}))});
  gw({a:[l[1]+.25,CZ0-.5],b:[l[1]+.25,LZ],y1:Y1+HL,mp:MB,mm:CONC,entRet:()=>({m:MB,ext:0,fl:M.marble,ft:.018,over:.167}),ops:CC.map((c,i)=>({type:'elev',c:c-.5,w:4.6,h:8,car:'PE '+EC[i],face:1}))});
  {const xm=(l[0]+l[1])/2,yc=Y1+HL;LC=()=>{const k=LCN.l++;return k%4==1?'lpe2mla:'+(k%8<4?22:24):(xm<0?'lp2mlb:':'lp2mlc:')+(23+k%6)};for(let z=LZ+4.3;z<CZ0-2;z+=9.6)sprk(xm,yc,z);for(const x of [xm-2.15,xm+2.15])for(let z=LZ+2.7;z<CZ0-1.5;z+=3.2)disc(lg,x,yc-.012,z,.27);          // two rows of cans (A-AB-257's dots)
   for(const [x0,z0,x1,z1] of [[l[0]+.35,LZ+.35,l[1]-.35,LZ+.56],[l[0]+.35,CZ0-1.06,l[1]-.35,CZ0-.85],[l[0]+.35,LZ+.56,l[0]+.56,CZ0-1.06],[l[1]-.56,LZ+.56,l[1]-.35,CZ0-1.06]])skin(x0,z0,x1,z1,yc-.1,yc+.01,RIB);   // the plaster rib round the ceiling
   for(const x of [l[0]+.12,l[1]-.2])skin(x,LZ+.4,x+.08,CZ0-.9,yc-.006,yc+.01,LIP);                                                       // the wall washer air slots
   skin(l[0],LZ,l[1],LZ+.08,Y1+.33,yc,M.woodPanel);skin(l[0],LZ,l[1],LZ+.1,Y1,Y1+.33,M.benchWood);for(let i=1;i<4;i++){const x=l[0]+(l[1]-l[0])*i/4;skin(x-.01,LZ+.08,x+.01,LZ+.086,Y1+.33,yc,LIP)}   // the back: hardwood veneer panels, hardwood base (A-AB-261 D)
   hallButton(Y1,{x:l[1],z:CZ0-9.46,nx:-1,nz:0,dirs:[1]},1)}});   // one call station, on the east wall (the user: "just like on 78")   // the call station between the cars, 3'-0" .. 4'-10" up (A-AB-261 F): a plate until phase 3 wires it
 // ---- PE 20 / PE 21 out of service (the user, 16:33: "should be PE20 & 21") (the user, 2026-11-15, the Minecraft views): a painted plywood partition 9' high in front of their bay, a plain door in it
 {const zf=-(ZF+4.5),xa=25.92,xb=43.67;gw({t:.25,a:[xa,zf],b:[xb,zf],y1:Y1+9,mp:PL,mm:PL,ops:[{type:'door',c:(xb-xa)/2,w:3,h:7,hinge:1,swing:1}]});
  for(const x of [xa-.125,xb+.125])wall(x-.125,zf,x+.125,-ZF,Y1,Y1+9,PL);}
 // ---- the corridor's mouths (the user, 2026-11-15, item 19; the photographs): the sign unit hung in each mouth (below); the floor numbers on the core's end faces: 40 ^ 9 either side of each mouth, 110 ^ 77
 //      toward the north (the shuttles' side), 74 ^ 43 toward the south (the express side)
 {const NM={},num=(a,b)=>NM[a+b]||(NM[a+b]=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(128,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#161616';c.textAlign='center';
    c.font='bold 74px Helvetica,Arial,sans-serif';c.fillText(a,w/2,74);c.fillText(b,w/2,236);c.fillRect(w/2-5,108,10,62);c.beginPath();c.moveTo(w/2-22,118);c.lineTo(w/2,88);c.lineTo(w/2+22,118);c.fill()})})),
   zc=(CZ0+CZ1)/2,PG=new T.PlaneGeometry(1.25,2.5);
  for(const s of [-1,1]){const x=s*CX,ry=s>0?PI/2:-PI/2;
   // ONE unit in the mouth (the user's photograph and mark-up, 2026-11-15): a polished stainless header across the mouth at the ceiling; under it, on two black rods,
   // the unit spanning the mouth -- the black directory board (no text yet), 3'-8" high, standing proud of the polished stainless wings either side of it; its foot
   // about 12' above the floor (measured off the photograph against the 16'-9" ceiling)
   const xu=s*(CX-.45),UH=3.7,yb=YC1-1.15-UH;W.box(xu-.45,CZ0,xu+.45,CZ1,YC1-.35,YC1,MS,NP);
   W.box(xu-.3,zc-3.9,xu+.3,zc+3.9,yb,yb+UH,M.handleBlack,NP);for(const e of [-1,1]){const z0=zc+e*3.9,z1=zc+e*7.5;W.box(xu-.16,Math.min(z0,z1),xu+.16,Math.max(z0,z1),yb,yb+UH,MS,NP)}
   for(const e of [-1,1]){part(lg,cyl(.05,.8,8),M.handleBlack,xu,YC1-.75,zc+e*2.9);part(lg,bx(.34,.05,.34),M.handleBlack,xu,YC1-.375,zc+e*2.9);part(lg,bx(.3,.05,.3),M.handleBlack,xu,yb+UH+.025,zc+e*2.9)}
   // (round 071, the user 22:06 with a photograph: "the express elevator floor number signs should be at the edge -- currently they sit before the little curve but
   // they should actually be on the end after it"): 110 / 77 and 74 / 43 stand on the corner's RECESSED face beyond the concave arc (A-AB-266 A: 6 3/8" back, 3'-7"
   // wide to the square corner), toward its outer edge as the photograph has them (centred 1'-2" from the corner)
   for(const [z,a,b,dx] of [[CZ0-2.1,'40','9',0],[CZ1+2.1,'40','9',0],[-(ZF-1.15),'110','77',-.531],[ZF-1.15,'74','43',-.531]])part(lg,PG,num(a,b),s*(CX+dx+.012),Y1+11,z,0,ry,0)}}
 // the core's ends at the plaza level: a stainless-clad door on the corridor's line (A-AB-256 G)
 /* (phase 3: the stand-in is gone -- the 2nd floor's own exit doors stand there, marble-clad per TA-AB-MD-1) */
 // ================= THE BALCONY (the plaza level) =================
 // the north well's west half, traced from A-AB-252 (12 px / ft): from the core's face round to the centre line
 const WQ=[[-67.5,-43.4],[-67.46,-46.1],[-67.4,-49.4],[-67.1,-52.75],[-66.7,-56.1],[-66.1,-59.4],[-65.5,-62.75],[-64.3,-66.1],[-62.4,-69.4],[-59.5,-72.75],[-56,-75.7],[-52,-77.3],[-47.9,-78.1],
  [-39.5,-79.2],[-31.2,-80],[-22.9,-80.7],[-14.5,-81.1],[-6.2,-81.3],[0,-81.4]];
 const WN=WQ.concat(WQ.slice(0,-1).reverse().map(p=>[-p[0],p[1]])),WS=WN.map(p=>[p[0],-p[1]]).reverse(),HOLE=WN.concat(WS).map(p=>Math.abs(Math.abs(p[0])-CX)<.01?[Math.sign(p[0])*(CX-.02),p[1]]:p);   /* (round 068: the balcony's edge along the core's ends 1/4" inside the core -- its side and the core's marble were one plane) */   // clockwise: the north well, the core's east side, the south well, its west side
 const EX0=73,EX1=84.4,EZ0=-40,EZ1=-12.07,PX0=74.62,PX1=82.78,PZ0=-42.64,ESC=[[EX0,EZ0],[PX0-.02,EZ0],[PX0-.02,PZ0],[PX1+.02,PZ0],[PX1+.02,EZ0],[EX1,EZ0],[EX1,EZ1],[EX0,EZ1]];           // the escalators' opening (A-AB-252)
 const zEdge=x=>{const a=Math.min(67.5,Math.abs(x));for(let k=WQ.length-1;k>0;k--){const p=WQ[k],q=WQ[k-1];if(a<=-q[0]+1e-9){const t=(-a-p[0])/((q[0]-p[0])||1);return -(p[1]+(q[1]-p[1])*t)}}return 43.4};   // the well's edge at x: |z|
 const TRE=[];for(const sx of [-1,1])for(const [z0,z1] of [[-ZB,CZ0-.3],[CZ1+.3,ZB]]){const x0=Math.min(sx*(CX-.02),sx*(CX+1.2)),x1=Math.max(sx*(CX-.02),sx*(CX+1.2));   /* (its inner edge 1/4" inside the core: its side and the core's marble were one plane) */TRE.push([x0,z0,x1,z1,sx])}
 W.prism(oct(e,K),YC1,Y2,{s:PL,t:TEAL,b:PL},{holes:[HOLE,ESC].concat(TRE.map(r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]])),sub:false});
 for(const r of TRE)W.box(r[0],r[1],r[2],r[3],YC1+.46,Y2,{s:PL,t:r[4]>0?GRAN:TEAL,b:LZ_((r[4]<0?'lp2mlb:':'lp2mlc:')+(r[1]<0?1:2))},{tag:'floor',sub:false});   // the diffusers in their trough (the user, 2026-11-15)
 // the plaza level's floor (the user, 2026-11-15 08:16: "plaza level is the real carpet"; the granite is "around the plaza doors seen in that one photo"): carpet
 // (teal in the 2001 photographs) inside the marble border along the wells; Sardinian gray granite round the east doors and the escalators, a marble border
 // where it meets the carpet.  ASSUMED: the granite's extent -- the core's east end to the glass, 74' north and south of centre
 {const arc=sg=>{const o=[];for(let i=0;i<=10;i++){const t=i/10*PI/2;o.push([CX+11-11*Math.cos(t),sg*(43.4+35*Math.sin(t))])}return o},A=arc(-1),B=arc(1),ZE=78.4;
  const GP=A.concat([[e,-ZE],[e,ZE]],B.slice().reverse());W.prism(GP,Y2,Y2+.012,GRAN,{holes:[ESC],sub:false,sides:false,bottom:false});   // (the user, 2026-11-15: "the arc of the granite")
  for(const P of [A.concat([[e-.3,-ZE]]),B.concat([[e-.3,ZE]])]){const sg=Math.sign(P[1][1]);for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l*sg,nz=dx/l*sg;
    W.prism([a,b,[b[0]-nx*1.1,b[1]-nz*1.1],[a[0]-nx*1.1,a[1]-nz*1.1]],Y2+.012,Y2+.016,MB,{sub:false,sides:false,bottom:false})}}                 // the marble border along its edge
  skin(CX+.15,-ZB,CX+.95,ZB,Y2+.012,Y2+.018,SS);for(let z=-ZB+.2;z<ZB-.2;z+=.5)skin(CX+.2,z,CX+.9,z+.06,Y2+.018,Y2+.02,M.handleBlack);           // the stainless floor diffuser along the core
  skin(88.2,-30.9,91.97,30.4,Y2+.012,Y2+.03,M.carpetDk);skin(91.97,-21.5,95.35,21,Y2+.012,Y2+.03,M.carpetDk)}   // two mats, staggered (the user's mark-up)                                                                                                   // the walk-off mat in front of the east doors
 // the concourse level's carpet (the user, 2026-11-15, from the 2001 photographs): the width of the core, north and south of it, from the security line out
 // to just under the balcony's front edge (the well's edge is 81.4' out at mid-span)
 {const zbC=x=>57.7-3.4*(x/48)*(x/48);for(const sg of [-1,1]){const I=[];for(let i=0;i<=136;i++){const x=-CX+2*CX*i/136;I.push([x,sg*(zbC(x)+3+(sg<0&&x>-8&&x<8.8?7.8:0))])}
   W.prism([[-CX,sg*83.6],[CX,sg*83.6]].concat(I.reverse()),Y1,Y1+.02,CGR,{sub:false,sides:false,bottom:false})}}   // (the user, 2026-11-15: the arc only toward the core, "the outer two corners should be just 90deg"; the cut-out for the concierge desk)
 for(const r of rectMinus(CX,-e,e,e,[[EX0,EZ0,EX1,EZ1],[PX0,PZ0,PX1,EZ0]]))W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2,0,YC1,Y2,'floor');
 W.addPhys(-(CX+e)/2,0,(e-CX)/2,e,0,YC1,Y2,'floor');
 for(let x=-CX;x<CX-1e-6;x+=2){const z=Math.max(zEdge(x),zEdge(Math.min(CX,x+2)));for(const s of [-1,1])W.addPhys(x+1,s*(z+e)/2,1,(e-z)/2,0,YC1,Y2,'floor')}
 // its railing (A-AB-252 A / B): 1/2" tempered plate glass between polished stainless posts, a stainless handrail 3'-6" up; a marble border
 {const g=grp(0,0,0),bd=mk(),seg=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    part(g,bx(L-.1,2.95,.04),GLS,mx,Y2+1.75,mz,0,ry,0);part(g,bx(L,.1,.19),SS,mx,Y2+3.45,mz,0,ry,0);part(g,bx(L,.25,.12),SS,mx,Y2+.138,mz,0,ry,0);part(g,bx(.17,3.4,.05),SS,a[0],Y2+1.713,a[1],0,ry,0);   /* (standing on the marble border, not through it) */
    W.addPhys(mx,mz,L/2,.1,ry,Y2,Y2+3.5,'guard')};
  for(const P of [WN,WS]){for(let k=0;k+1<P.length;k++){seg(P[k],P[k+1]);const o=p=>{const dx=p[0],dz=p[1]-Math.sign(p[1])*52,l=Math.hypot(dx,dz);return[p[0]+dx/l*.95,p[1]+dz/l*.95]},a=P[k],b=P[k+1];
    const oa=o(a),ob=o(b);Q(bd,[[a[0],Y2+.006,a[1]],[b[0],Y2+.006,b[1]],[ob[0],Y2+.006,ob[1]],[oa[0],Y2+.006,oa[1]]],[0,1,0])}}
  seg([PX0,EZ0],[EX0,EZ0]);seg([EX0,EZ0],[EX0,EZ1]);seg([EX0,EZ1],[EX1,EZ1]);seg([EX1,EZ1],[EX1,EZ0]);seg([EX1,EZ0],[PX1,EZ0]);
  g.add(new T.Mesh(geo(bd,MB.userData.u),MB));
  // the downlights in the flat plaster ceiling under it
  // the lights in the flat plaster ceiling under it (A-AB-257: the dots): TWO rings only (the user, 2026-11-15) -- one 3'-2" inside the perimeter wall, one 3'-0"
  // outside the wells' edge and the core's ends, the fixtures about 3'-4" apart; the plaster ribs (the plan's lines) from the wells' edge / the core's ends out to
  // the wall (their positions read off the sheet at 12.5 px / ft)
  /* (round 068a: the wall's face 1'-0" further out -- the outer ring of lights and the rib along the wall with it) */
  {LC=ringC;const walk=(P,sp)=>{let acc=sp/2;for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length],Ls=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc<Ls){disc(g,a[0]+(b[0]-a[0])*acc/Ls,YC1-.012,a[1]+(b[1]-a[1])*acc/Ls,.3);acc+=sp}acc-=Ls}},
    off=(p,d)=>{const dx=p[0],dz=p[1]-Math.sign(p[1])*52,l=Math.hypot(dx,dz);return[p[0]+dx/l*d,p[1]+dz/l*d]},WO=101.6,
    rib=(a,b)=>{const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);if(Ls>.5)part(g,bx(Ls,.12,.21),RIB,(a[0]+b[0])/2,YC1-.06,(a[1]+b[1])/2,0,ry,0)};
   // THE LIGHTS, as the sheet's dots stand (the user, 2026-11-15: "the spacing, where they fit and how many between rib lines"): in every bay between two ribs the
   // fixtures stand in equal spaces (half a space off each rib).  Outer ring, 3'-2" inside the wall -- north / south, from the centre bay out: 5 | 5 | 5 | 6 | 7, three
   // more to the corner; west: 5 | 5 | 5 | 6 | 7; east (its ribs stand differently): 6 | 5 | 5 | 6 | 7.  Inner ring, 3'-0" outside the wells' edge and the core's ends
   // -- north / south: 5 | 4 | 4 | 4, then about 3'-4" apart round the wells' corners; along the core's ends: 5 | 4 | 4 | 4 | 5
   LC=ringC;const D=(x,z)=>disc(g,x,YC1-.012,z,.3),bay=(a,b,n,f)=>{for(let i=0;i<n;i++)f(a+(b-a)*(i+.5)/n)},run=(B,C,f)=>{for(let i=0;i<C.length;i++)bay(B[i],B[i+1],C[i],f)};
   const BN=[-79.4,-56.85,-38,-23.6,-8.05,8.05,23.6,38,56.85,79.4],CN=[7,6,5,5,5,5,5,6,7];
   for(const sz of [-1,1]){run(BN,CN,x=>D(x,sz*98));for(const q of [-1,1]){for(const t of [82.3,85.8,89.4])D(q*t,sz*98);D(q*96,sz*96)}}
   run([-83.1,-58.8,-39.5,-22.4,-7.4,8.4,22.8,39.8,58.8,83.1],CN,z=>D(-98,z));run([-83.1,-59.5,-38,-23.6,-9.1,8.5,23,40,59.5,83.1],[7,6,5,5,6,5,5,6,7],z=>D(98,z));
   for(const t of [86.9,90.1])for(const q of [-1,1]){D(-98,q*t);D(98,q*t)}
   const zi=x=>zEdge(x)+3.05,xr=(x94,sl)=>{let x=x94;for(let k=0;k<6;k++)x=x94+sl*(zi(x)-94);return x},XI=[xr(7.9,.05),xr(23.2,.125),xr(37.3,.24),xr(55.2,.55)];
   for(const sz of [-1,1]){bay(-XI[0],XI[0],5,x=>D(x,sz*zi(x)));for(const q of [-1,1])for(let k=0;k<3;k++)bay(XI[k],XI[k+1],4,x=>D(q*x,sz*zi(x)))}
   {const C=[[-71.3,-43.4]].concat(WQ.map(p=>off(p,3.05)).filter(p=>p[0]<-XI[3]-.5),[[-XI[3],-zi(XI[3])]]),Ls=[];let T_=0;for(let k=0;k+1<C.length;k++){Ls.push(Math.hypot(C[k+1][0]-C[k][0],C[k+1][1]-C[k][1]));T_+=Ls[k]}
    const n=Math.round(T_/3.35);for(let i=0;i<n;i++){let d=T_*(i+.5)/n,k=0;while(d>Ls[k]){d-=Ls[k];k++}const x=C[k][0]+(C[k+1][0]-C[k][0])*d/Ls[k],z=C[k][1]+(C[k+1][1]-C[k][1])*d/Ls[k];for(const sx of [-1,1])for(const sz of [-1,1])D(sx*x,sz*z)}}
   run([-39.5,-22.4,-7.4,8.4,22.8,39.8],[5,4,4,4,5],z=>D(-71.3,z));run([-38,-23.6,-9.1,8.5,23,40],[5,4,4,4,5],z=>D(71.3,z));
   for(const sz of [-1,1])for(const sx of [-1,1]){
    for(const [x94,s] of [[7.9,.05],[23.2,.125],[37.3,.24],[55.2,.55],[76.4,1]]){let za=101.9-(s>.9?.6:0),x=x94+s*(za-94);const a=[sx*x,sz*za];while(za>zEdge(x)+1.4&&za>43.5){za-=.1;x=x94+s*(za-94)}rib(a,[sx*x,sz*za])}
    for(const [z94,sl] of [[58.2,.2],[81.4,.58]]){let xa=101.9-(sl>.5?.6:0),z=z94-sl*(94-xa);const a=[sx*xa,sz*z];while(xa>50&&!(xa<CX+1.4&&z<zEdge(xa)+1.4)){xa-=.1;z=z94-sl*(94-xa)}rib(a,[sx*xa,sz*z])}}
   {const R1=WN.map(p=>off(p,1.4));for(const R of [R1,R1.map(p=>[p[0],-p[1]])])for(let k=0;k+1<R.length;k++)rib(R[k],R[k+1]);for(const sx of [-1,1])rib([sx*(CX+1.4),-43],[sx*(CX+1.4),43]);
    const R2=oct(101.9,K-2.7);for(let k=0;k<8;k++)rib(R2[k],R2[(k+1)%8])}   // the ring ribs (the user, 2026-11-15: "the rings around the mezz")
   for(const z of [-39.5,-22.4,-7.4,8.4,22.8,39.8])rib([-101.9,z],[-(CX+1.4),z]);
   for(const z of [-38,-23.6,-9.1,8.5,23,40]){if(z>EZ0&&z<EZ1){rib([CX+1.4,z],[EX0,z]);rib([EX1,z],[101.9,z])}else rib([CX+1.4,z],[101.9,z])}}
  KIT.take(g)}
 // ================= THE CEILING (A-AB-259) =================
 {const YR=E(379.46),CM=15.605,HA=7.49,RZ=[[-99.97,-72.45],[-71.83,-44.31],[-43.69,-14.98],[-14.355,14.355],[14.98,43.69],[44.31,71.83],[72.45,99.97]],cells=[];
  for(let i=-6;i<=6;i++)RZ.forEach((r,j)=>{if(Math.abs(i)<=4&&j>=2&&j<=4)return;cells.push([i*CM-HA,r[0],i*CM+HA,r[1]])});
  W.prism(oct(e,K),YH,YH+.2,PL,{sub:false,top:false,sides:false});                                  // the raised slot along the glass (the windows' heads: El 383'-3")
  {const OC=oct(101.12,K-2.7),clip=poly=>{let P=poly;for(let k=0;k<8;k++){const a=OC[k],b=OC[(k+1)%8],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),Q2=[];
      for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],sp=side(p),sq=side(q);if(sp>=0)Q2.push(p);if(sp*sq<0){const t=sp/(sp-sq);Q2.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}P=Q2;if(!P.length)break}return P};
    const ccw=(OC[1][0]-OC[0][0])*(OC[2][1]-OC[0][1])-(OC[1][1]-OC[0][1])*(OC[2][0]-OC[0][0]);if(ccw<0)OC.reverse();
    for(const r of rectMinus(-101.2,-101.2,101.2,101.2,cells)){const P=clip([[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]);if(P.length>2)W.prism(P,YR-.08,YR-.06,PL,{sub:false,sides:false,top:false})}
    const tb=mk();for(const c of cells)for(const [p0,p1] of [[[c[0],c[1]],[c[2],c[1]]],[[c[2],c[1]],[c[2],c[3]]],[[c[2],c[3]],[c[0],c[3]]],[[c[0],c[3]],[c[0],c[1]]]]){if(Math.abs(p0[0])>101.1&&Math.abs(p1[0])>101.1||Math.abs(p0[1])>101.1&&Math.abs(p1[1])>101.1)continue;   /* (round 068: a cell side on the ring's face -- the ring builds it) */const mx=(p0[0]+p1[0])/2-(c[0]+c[2])/2,mz=(p0[1]+p1[1])/2-(c[1]+c[3])/2;
     Q(tb,[[p0[0],YR-.06,p0[1]],[p1[0],YR-.06,p1[1]],[p1[0],YR+.5,p1[1]],[p0[0],YR+.5,p0[1]]],[-mx,0,-mz])}
    for(let k=0;k<8;k++){const a=OC[k],b=OC[(k+1)%8];Q(tb,[[a[0],YR-.06,a[1]],[b[0],YR-.06,b[1]],[b[0],YH+.1,b[1]],[a[0],YH+.1,a[1]]],[-(a[0]+b[0]),0,-(a[1]+b[1])])}
    lg.add(new T.Mesh(geo(tb),PL))}
  // one panel: four curved facets from its edges up to the chandelier's pocket, the ribs on its diagonals, the chandelier
  const pg=grp(0,0,0),PX=1.75,PZ=2.25,h=t=>.5+1.3*(1-(1-t)*(1-t)),NS=6,mkPanel=b=>{const B=mk(),a=HA,C=[[-a,-b],[a,-b],[a,b],[-a,b]],I=[[-PX,-PZ],[PX,-PZ],[PX,PZ],[-PX,PZ]],L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    for(let f=0;f<4;f++){const o0=C[f],o1=C[(f+1)%4],i0=I[f],i1=I[(f+1)%4];
     for(let k=0;k<NS;k++){const t0=k/NS,t1=(k+1)/NS,P=(s,t)=>{const p=L(L(o0,o1,s),L(i0,i1,s),t);return[p[0],h(t),p[1]]};
      for(let s=0;s<4;s++)Q(B,[P(s/4,t0),P((s+1)/4,t0),P((s+1)/4,t1),P(s/4,t1)],[0,-1,0]);
      const r0=L(o0,i0,t0),r1=L(o0,i0,t1),nx=-(r1[1]-r0[1]),nz=r1[0]-r0[0];                        // the rib: a fin down to the ribs' level
      const ln=Math.hypot(nx,nz)||1,px=nx/ln*.085,pz=nz/ln*.085,ha=h(t0),hb=h(t1);
      Q(B,[[r0[0]-px,ha-.09,r0[1]-pz],[r0[0]+px,ha-.09,r0[1]+pz],[r1[0]+px,hb-.09,r1[1]+pz],[r1[0]-px,hb-.09,r1[1]-pz]],[0,-1,0]);
      for(const sn of [-1,1])Q(B,[[r0[0]+sn*px,ha-.09,r0[1]+sn*pz],[r1[0]+sn*px,hb-.09,r1[1]+sn*pz],[r1[0]+sn*px,hb+.02,r1[1]+sn*pz],[r0[0]+sn*px,ha+.02,r0[1]+sn*pz]],[sn*nx,0,sn*nz])}}
    return geo(B)},GA=mkPanel(13.76),GB=mkPanel(14.355),CPR=(()=>{const B=mk(),r=.115,V=[0,1,2].map(i=>[r*Math.cos(i*2.0944+.5),r*Math.sin(i*2.0944+.5)]);   /* a crystal: a three-sided bar, its foot closed */
     for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3];BASE.QL(B,[[a[0],-.5,a[1]],[b[0],-.5,b[1]],[b[0],.5,b[1]],[a[0],.5,a[1]]],[a[0]+b[0],0,a[1]+b[1]])}
     BASE.QL(B,[[V[0][0],-.5,V[0][1]],[V[1][0],-.5,V[1][1]],[V[2][0],-.5,V[2][1]],[V[2][0],-.5,V[2][1]]],[0,-1,0]);return geo(B)})(),PKX=bx(2*PX+.1,.8,.05),PKZ=bx(.05,.8,2*PZ+.1),LAMP2=POWER.lens('lobChand',0xf2dcae,'w'),CF=bx(2*PX+.02,.1,2*PZ+.02);
  for(const c of cells){const x=(c[0]+c[2])/2,z=(c[1]+c[3])/2;part(pg,c[3]-c[1]>28?GB:GA,PL,x,YR,z);
   // the pocket over the panel's opening (3'-6" x 4'-6"): its plaster returns, its lid
   part(pg,CF,PL,x,YR+2.6,z);for(const e of [-1,1]){part(pg,PKX,PL,x,YR+2.2,z+e*PZ);part(pg,PKZ,PL,x+e*PX,YR+2.2,z)}
   // the chandelier (the model the user sent, the photographs): a rectangular stainless frame with two cross bars hung at the pocket's mouth on four short chains;
   // from it crystal prisms (three-sided bars about 1'-6" long) hang in six rings one inside another, the outer three stepping down 6" each, the inner three
   // nearly level -- a block 3'-1" x 4'-2" and about 3'-4" deep with a stepped rim, alight; its long side along the panel's long side
   const yt=YR+1.62;for(const [w,d,px,pz] of [[3.2,.07,0,2.1],[3.2,.07,0,-2.1],[.07,4.27,1.55,0],[.07,4.27,-1.55,0],[3.1,.05,0,.7],[3.1,.05,0,-.7]])part(pg,bx(w,.07,d),MS,x+px,yt+.04,z+pz);
   for(const [ex,ez] of [[-1.3,-1.8],[1.3,-1.8],[1.3,1.8],[-1.3,1.8]]){part(pg,cyl(.03,YR+2.55-yt,5),MS,x+ex,(YR+2.55+yt)/2,z+ez);part(pg,cyl(.09,.04,8),MS,x+ex,YR+2.53,z+ez)}
   FIX.push({x,y:yt-1.2,z,P:90,omni:true,col:[1,.93,.82],cid:'lobChand'});   /* (round 074: the chandelier a source of light: P for a lamp 47' up over the plaza level's floor -- ASSUMED) */
   let i=0;const bar=(bx_,bz_,y1)=>{const len=1.5*(1+.1*((i*5)%3-1)),b=part(pg,CPR,i%3==1?LAMP2:LZ_('lobChand')/* (round 074, the user: "half stay on and half go out on each fixture" -- the warmer third were on a material of their own, on no circuit: now the same circuit's lens) */,x+bx_,y1-.05*((i*7)%4)-len/2,z+bz_,0,(i*1.3)%2.09,0);b.scale.y=len;i++};
   for(let k=0;k<6;k++){const hx=1.55-.27*k,hz=2.1-.27*k,y1=yt-[0,.5,1,1.45,1.65,1.75][k],nx=Math.max(2,Math.round(2*hx/.27)),nz=Math.max(2,Math.round(2*hz/.27));
    for(let t=0;t<nx;t++){const u=-hx+2*hx*(t+.5)/nx;bar(u,hz,y1);bar(u,-hz,y1)}for(let t=0;t<nz;t++){const u=-hz+2*hz*(t+.5)/nz;bar(hx,u,y1);bar(-hx,u,y1)}}}
  KIT.take(pg)}
 // ================= THE CONCOURSE LEVEL'S PERIMETER (north, east, south: under the plaza) -- round 064 (the user's 17:04 list) =================
 //   the wall     FLAT: its lobby face one line (A-AB-257, the user's red line), 2'-11" thick on the column line; a column shows only where it stands beside an opening --
 //                there cased as A-AB-310's plan: a flat face each side, the corners chamfered (4 3/8" x 2"), the side toward the opening concave (R 3'-3 3/8", its
 //                centre 1'-7" from the column's centre); the openings 6'-10" clear
 //   east (mall)  14 revolving doors, glass over each; at each end an ADA vestibule mapped from the JP Morgan plan: 8'-4" through the wall, from column centre to
 //                column centre, its corners chamfered, a 6'-7" sliding door (one fixed light, one sliding leaf) in each long face, a stainless roof; 16' of floor outside
 //   north        x -50 .. 0: the openings to 6 WTC, 8'-6" high, the wall over them 2" back; x 0 .. 30: the subgrade elevators' lobby behind an ADA sliding door and two
 //                revolving doors
 //   south        x -20 .. 10: the 3 WTC (Marriott) entrance, floor to ceiling, a black wall beyond, the hotel's glass sign; x 85: Chase's revolving door
 const gwall=(a,b,yb,yt,o)=>{o=o||{};const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.15)return;const r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],n=Math.max(1,Math.ceil(L/3.4));
   W.obox(m[0],m[1],L,.04,r,yb+.3,yt-.1,GLS,{tag:'glass',sub:false});W.obox(m[0],m[1],L,.14,r,yb,yb+.3,SS,NP);W.obox(m[0],m[1],L,.12,r,yt-.12,yt,SS,NP);if(!o.norail)W.obox(m[0],m[1],L,.07,r,yb+3.37,yb+3.47,SS,NP);
   for(let i=0;i<=n;i++){const q=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];W.obox(q[0],q[1],.12,.15,r,yb,yt,SS,NP)}};   // glass in stainless mullions, a base, the guard rail's line, a head
 {const dL=DG-.17,HW=1.583,DCI=.95,   /* (round 068a, the user: "the perimeter wall on concourse doesn't line up with the perimeter wall edge above on plaza level": its lobby face on the plaza casings' face, DG-1.12 -- 1'-0" further out; its back where it was) */
  RC_=3+3.375/12,SAG=RC_-Math.sqrt(RC_*RC_-(DCI-.167)**2),FH=HW+SAG-.365,cg=grp(0,0,0),cm=mk();
  const casing=(f,u,oL,oR)=>{const pts=[],hid=[],side=sx=>{const o=[];for(let i=0;i<=8;i++){const dd=-(DCI-.167)+2*(DCI-.167)*i/8;o.push([u+sx*(HW+RC_-Math.sqrt(RC_*RC_-dd*dd)),dL+dd])}return o};
    pts.push([u-FH,dL-DCI],[u+FH,dL-DCI]);if(oR)pts.push(...side(1));else hid.push(pts.length-1,pts.length);pts.push([u+FH,dL+DCI],[u-FH,dL+DCI]);
    if(oL)pts.push(...side(-1).reverse());else hid.push(pts.length-1);
    const c=FP(f,u,dL);for(let k=0;k<pts.length;k++){const a=pts[k],b=pts[(k+1)%pts.length];if(!oR&&k==1||!oL&&k==pts.length-1)continue;const p0=FP(f,a[0],a[1]),p1=FP(f,b[0],b[1]);
     Q(cm,[[p0[0],Y1,p0[1]],[p1[0],Y1,p1[1]],[p1[0],YC1,p1[1]],[p0[0],YC1,p0[1]]],[(p0[0]+p1[0])/2-c[0],0,(p0[1]+p1[1])/2-c[1]])}
    W.addPhys(c[0],c[1],HW,DCI,FRY(f),Y1,YC1,'wall')};
  const inf=(f,u0,u1,y0,y1)=>{const c=FP(f,(u0+u1)/2,dL+.0835);W.obox(c[0],c[1],u1-u0,2*DCI-.167,FRY(f),y0,y1,MB,{tag:'wall',sub:false})};   // the wall over an opening: 2" back
  // beyond an opening (the user, 2026-11-15 18:58: "3 and 6wtc entrances have walls extending into their respective areas from the tower columns"): the floor and a
  // ceiling running on, and from each column a marble wall as wide as the column (lo / hi: held back where the next room's own wall stands) running in with them
  const BW=new Set(),beyond=(f,u0,u1,dd,yt,ca,cb,lo,hi)=>{const c=FP(f,(u0+u1)/2,dL+DCI+dd/2),ry=FRY(f);W.obox(c[0],c[1],u1-u0+.2,dd,ry,Y1-.5,Y1,{s:M.concrete,t:GRAN,b:M.concrete},{tag:'floor',sub:false});
   W.obox(c[0],c[1],u1-u0+.2,dd,ry,yt,yt+.3,{s:PL,t:PL,b:PL},{tag:'wall',sub:false});
   for(const e of ca==null?[]:[ca,cb]){const k=FACES.indexOf(f)+':'+e;if(BW.has(k))continue;BW.add(k);const a=Math.max(e-HW,lo==null?-1e9:lo),b=Math.min(e+HW,hi==null?1e9:hi),q=FP(f,(a+b)/2,dL+DCI+dd/2);W.obox(q[0],q[1],b-a,dd,ry,Y1,yt,MB,{tag:'wall',sub:false})}
   if(ca==null)for(const e of [u0-.15,u1+.15]){const q=FP(f,e,dL+DCI+dd/2);W.obox(q[0],q[1],.3,dd,ry,Y1,yt,MB,{tag:'wall',sub:false})}};
  const dark=(f,u0,u1,dd,y1)=>{const c=FP(f,(u0+u1)/2,dd);W.obox(c[0],c[1],u1-u0,.3,FRY(f),Y1,y1||YC1,LIP,{tag:'wall',sub:false})};
  for(const fi of [0,1,2]){const f=FACES[fi],ry=FRY(f),wx=u=>FP(f,u,0)[0],cols=[];for(let j=-10;j<=10;j++)cols.push(10*j);
   {const d0=GL-.08,d1=dL+DCI,[ua,ub]=fi==0?[-51.6,98.2]:fi==1?[-98.2,98.2]:[-98.2,21.6],c=FP(f,(ua+ub)/2,(d0+d1)/2);W.obox(c[0],c[1],ub-ua,d1-d0,ry,Y1-.33,Y1,{s:M.concrete,t:GRAN,b:M.concrete},{tag:'floor',sub:false})}   /* the floor from the slab's edge out under the wall (in every opening) */
   const kinds=[];for(let k=0;k+1<cols.length;k++){const uc=(cols[k]+cols[k+1])/2,xc=wx(uc);
    kinds.push(Math.abs(uc)>90?'':fi==1?(Math.abs(Math.abs(uc)-75)<1?'vest':Math.abs(uc)<=65?'rev':''):fi==0?(xc>-50&&xc<0?'open':xc>0&&xc<10?'ada':xc>10&&xc<30?'rev':''):(xc>-20&&xc<10?'full':Math.abs(xc-85)<1?'chase':''))}
   const iv=[];cols.forEach((u,k)=>{const oL=!!kinds[k-1],oR=!!kinds[k];if(oL||oR)casing(f,u,oL,oR);else iv.push([u-FH,u+FH]);if(k<kinds.length&&!kinds[k])iv.push([u+FH,cols[k+1]-FH])});
   {let run=null;for(const [a,b] of iv.concat([[1e9,1e9]])){if(run&&a<=run[1]+1e-6){run[1]=b;continue}if(run){const a0=Math.max(-98.2,run[0]),b0=Math.min(98.2,run[1]);if(b0>a0){const c=FP(f,(a0+b0)/2,dL);W.obox(c[0],c[1],b0-a0,2*DCI,ry,Y1,YC1,MB,{tag:'wall',sub:false});for(const e of [a0,b0])if(fi!=1&&Math.abs(e)>98.1){const q=FP(f,e-Math.sign(e)*.9,dL+DCI+.012);W.obox(q[0],q[1],1.8,.024,ry,Y1,YC1,M.alum,NP)}}   /* (round 072b: its outside face at the tower's corners is seen through the slot by the corner panel -- the user: "get that marble wall out of the corner": aluminium there, as the bays' panels) */}run=[a,b]}}
   if(fi==1){const c=FP(f,0,dL+DCI+8);W.obox(c[0],c[1],196,16,ry,Y1-.5,Y1,{s:M.concrete,t:GRAN,b:M.concrete},{tag:'floor',sub:false});W.obox(c[0],c[1],196,16,ry,YC1,YC1+.4,{s:PL,t:M.concrete,b:PL},{tag:'wall',sub:false});
    dark(f,-98,98,dL+DCI+16.15);for(const e of [-1,1]){const q=FP(f,e*98.15,dL+DCI+8);W.obox(q[0],q[1],.3,16,ry,Y1,YC1,LIP,{tag:'wall',sub:false})}}   /* (its ends closed) */
   // 3 WTC / 6 WTC (the user, 2026-11-15 19:32: "you didn't fix the columns at 3 and 6s entrance" -- no walls run in from the columns): behind each group of openings
   // ONE open area 12' deep -- its floor, a ceiling, an end wall at each end, the black wall at its back; the columns stand free in front of it in their casings
   for(let k=0;k<kinds.length;k++){const kd=kinds[k];if(kd!='open'&&kd!='full'||kinds[k-1]==kd)continue;let k1=k;while(kinds[k1+1]==kd)k1++;
    const dd=12,yt=kd=='open'?Y1+8.5:YC1,uA=cols[k]-HW,uB=fi==0?Math.min(cols[k1+1]+HW,-1):cols[k1+1]+HW,c=FP(f,(uA+uB)/2,dL+DCI+dd/2);
    W.obox(c[0],c[1],uB-uA,dd,ry,Y1-.5,Y1,{s:M.concrete,t:GRAN,b:M.concrete},{tag:'floor',sub:false});W.obox(c[0],c[1],uB-uA,dd,ry,yt,yt+.3,{s:PL,t:PL,b:PL},{tag:'wall',sub:false});
    for(const e of [uA+.15,uB-.15]){const q=FP(f,e,dL+DCI+dd/2);W.obox(q[0],q[1],.3,dd,ry,Y1,yt,MB,{tag:'wall',sub:false})}   /* (inside the area's own ends: not on the next bay's infill) */
    {const q=FP(f,(uA+uB)/2,dL+DCI+dd+.15);W.obox(q[0],q[1],uB-uA+.6,.3,ry,Y1,yt+.3,LIP,{tag:'wall',sub:false})}
    // (west of x -20 the tower's wall is an outside wall at this level: the columns' aluminium covers stand behind the casings -- cased in marble too, 2'-1" further back)
    for(let j=k;j<=k1+1;j++)if(wx(cols[j])<-19.9){const q=FP(f,cols[j],dL+DCI+1.05);W.obox(q[0],q[1],2*HW+.04,2.1,ry,Y1,yt,MB,{tag:'wall',sub:false})}}
   kinds.forEach((kind,k)=>{if(!kind)return;const ca=cols[k],cb=cols[k+1],u0=ca+HW,u1=cb-HW,uc=(ca+cb)/2,c=FP(f,uc,dL);
    if(kind=='rev'||kind=='chase'){doorUnit('rev',c[0],c[1],ry,Y1);
     if(fi==1){W.obox(c[0],c[1],u1-u0,.04,ry,Y1+HD+.62,YC1,GLS,{tag:'glass',sub:false});W.obox(c[0],c[1],u1-u0,.2,ry,Y1+HD+.5,Y1+HD+.62,MS,NP)}                 // glass over the mall's doors
     else if(kind=='chase'){W.obox(c[0],c[1],u1-u0,.1,ry,Y1+HD+.62,YC1,SS,{tag:'wall',sub:false});dark(f,u0,u1,dL+DCI+6);beyond(f,u0,u1,6,YC1)}                                           // Chase: a stainless panel over it
     else inf(f,u0,u1,Y1+HD+.62,YC1)}                                                                                                                             // the subgrade lobby's: marble, 2" back
    else if(kind=='ada'){BASE.autoSlide(c[0],c[1],ry,Y1,u1-u0-.5);inf(f,u0,u1,Y1+HD+.55,YC1)}
    else if(kind=='open')inf(f,u0,u1,Y1+8.5,YC1);                                                               // 6 WTC: 8'-6"
    else if(kind=='full'){}                                                                                           // 3 WTC: floor to ceiling
    else if(kind=='vest'){const dO=DCI+2.72,P=(uu,dd)=>FP(f,uu,dd),top=Y1+HD+.55,poly=[];
     for(const sd of [-1,1]){const fd=dL+sd*dO,cd=dL+sd*DCI,ends=sd<0?[ca,cb]:[cb,ca],dir=sd<0?1:-1;
      // from the first column's face out along its centre line, the chamfer, the return, the sliding door, the return, the chamfer, back to the other column
      const A0=[ends[0],cd],A1=[ends[0],fd-sd*.6],A2=[ends[0]+dir*.55,fd],A3=[uc-dir*3.38,fd],B3=[uc+dir*3.38,fd],B2=[ends[1]-dir*.55,fd],B1=[ends[1],fd-sd*.6],B0=[ends[1],cd];
      for(const [p,q] of [[A0,A1],[A1,A2],[A2,A3],[B3,B2],[B2,B1],[B1,B0]])gwall(P(...p),P(...q),Y1,top);
      const sc=P(uc,fd);BASE.autoSlide(sc[0],sc[1],ry,Y1,6.6,'single');poly.push(P(...A0),P(...A1),P(...A2),P(...B2),P(...B1),P(...B0))}
     W.prism(poly,top,top+.55,{s:SS,t:SS,b:SS},{sub:false});                                                                                                      // its stainless roof
     W.obox(c[0],c[1],u1-u0,.04,ry,top+.55,YC1,GLS,{tag:'glass',sub:false})}});                                                                                  // glass over it on the wall's line
  }
  cg.add(new T.Mesh(geo(cm,MB.userData.u),MB));KIT.take(cg);
  // 3 WTC: the hotel's sign (the user's photographs; 2026-11-15: "isnt mounted right"): a clear glass panel standing just in front of the piers over the middle
  // opening, its head at the ceiling in a slim stainless channel, clipped to the piers at its four corners; the name in gold (the name only: no logo mark)
  {const f=FACES[2],ry=FRY(f),c=FP(f,5,dL-DCI-.3),sg=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(1024,400,(cx,w,h)=>{cx.clearRect(0,0,w,h);cx.fillStyle='#d2ad55';cx.textAlign='center';
     cx.font='600 190px Georgia,serif';cx.fillText('Marriott',w/2,205);cx.font='78px Helvetica,Arial,sans-serif';cx.fillText('WORLD TRADE CENTER',w/2,335)})});
   W.obox(c[0],c[1],9.6,.05,ry,YC1-4.3,YC1-.1,GLS,NP);W.obox(c[0],c[1],9.7,.14,ry,YC1-.1,YC1,MS,NP);const g2=grp(c[0],0,c[1]);g2.rotation.y=ry;
   part(g2,new T.PlaneGeometry(8.2,3.2),sg,0,YC1-1.95,.04);part(g2,new T.PlaneGeometry(8.2,3.2),sg,0,YC1-1.95,-.04,0,PI,0);
   for(const e of [-1,1])for(const y of [YC1-.55,YC1-4.05]){part(g2,bx(.22,.3,.08),MS,e*4.62,y,0);part(g2,bx(.1,.1,.34),MS,e*4.62,y,-.15)}KIT.take(g2)}
  // the subgrade elevators' lobby, J1 - J3 (A-AB-269; the JP Morgan plan at 21.2 px / ft; the user's mark-up for its doors): x -0.5 .. 30.8, 9'-8" deep north of the
  // wall; carpet in a marble border, a plaster ceiling at 9'-2 1/2" with two rows of three downlights, the three cars on its north wall (4'-6" / 4'-0" / 4'-0"), one
  // call station, the stainless door in its east wall, the fire hose cabinet
  {const zS=-(WH+dL+DCI),zN=zS-9.7,x0=-.5,x1=30.8,yc=Y1+9.21,ER2=()=>({m:MB,ext:0,fl:M.marble,ft:.018,over:.167});
   W.box(x0,zN,x1,zS,yc,YC1,{s:MB,b:PL},{tag:'wall',sub:false});W.box(x0,zN,x1,zS,Y1-.5,Y1,{s:M.concrete,t:MB,b:M.concrete},{tag:'floor',sub:false});skin(x0+1,zN+1,x1-1,zS-1,Y1,Y1+.02,CGR);
   /* (round 073) J1 - J3 are cars the model runs now (L-J-2: J1 6,000 lb, J2 / J3 4,000 lb, 250 FPM; the concourse and the sub-grade levels): their hoistways
      behind this wall, the same line at the service level (29_yservice.js) */
   for(const [id,c,w] of [['J1',x1-4.62,4.5],['J2',x1-16.4,4],['J3',x1-26.1,4]]){const hw=id=='J1'?4.45:4.05;LIFTS[id]={car:id,x:x1-c,z:zN-.25,n:[0,1],u:[-1,0],w,t:.5,shaft:[x1-c-hw,zN-.5-8.6,x1-c+hw,zN-.5]}}
   LOBBY_J={x0,x1,zN,zS};
   gw({a:[x1,zN-.25],b:[x0,zN-.25],y1:yc,mp:MB,mm:CONC,entRet:ER2,ops:[{type:'elev',c:x1-4.62,w:4.5,h:8,car:'J1',face:1},{type:'elev',c:x1-16.4,w:4,h:8,car:'J2',face:1},{type:'elev',c:x1-26.1,w:4,h:8,car:'J3',face:1}]});
   gw({a:[x0-.25,zS],b:[x0-.25,zN],y1:yc,mp:MB,mm:CONC,ops:[]});gw({a:[x1+.25,zN],b:[x1+.25,zS],y1:yc,mp:CONC,mm:MB,ops:[{type:'door',style:'ss',c:4.7,w:2.8,h:7,hinge:1,swing:-1}]});
   hallButton(Y1,{x:10.5,z:zN,nx:0,nz:1,dirs:[-1],key:false},1);   /* (round 073, the user: "down only instead of up only"; Manual 20 fig 2.48) */LC=()=>'lpc1a:'+(2+2*(LCN.s++%3));for(const x of [x0+5.2,x0+15.6,x0+26.1])for(const z of [zN+3.2,zS-3.2])disc(lg,x,yc-.012,z,.27);
   for(const [a2,b2,c2,d2] of [[x0+.3,zN+.3,x1-.3,zN+.5],[x0+.3,zS-.5,x1-.3,zS-.3],[x0+.3,zN+.5,x0+.5,zS-.5],[x1-.5,zN+.5,x1-.3,zS-.5]])skin(a2,b2,c2,d2,yc-.1,yc+.01,RIB);
   W.box(x1-.3,zS-3.4,x1-.05,zS-.8,Y1+2.5,Y1+5.3,M.steel,NP);skin(x1-.31,zS-3.3,x1-.3,zS-.9,Y1+2.6,Y1+5.2,M.breakerRed||M.brass)}}   // (the fire hose cabinet)
 // ================= THE WEST ENTRANCE'S VESTIBULE, mapped from the JP Morgan plan (14 px / ft; the user, 2026-11-15: "walls of the entry vest are glass with mullions.
 // the ROOF is stainless steel inside and out"): z -31.1 .. +30.9, 14'-1" deep, its ends chamfered; the facade's bays north to south: the ADA sliding door, a revolving
 // door, two pairs, a revolving door, a pair (29_ybase.js); a glass partition from the inner wall to the first drum makes the ADA bay its own compartment, an automatic
 // sliding door in its inner wall; in the inner wall three pairs at the centre and one toward the south
 {const xg=-(WH+DG),xv=xg+14.1,ryW=FRY(FACES[3]),top=Y1+HD+.55;
  const P=[[xg+1.15,-28.8],[xg+4.1,-31.1],[xg+12.7,-31.1],[xv,-28.8],[xv,27.6],[xg+12.7,30.9],[xg+3.1,30.9],[xg+1.15,28.7]];
  gwall(P[0],P[1],Y1,top);gwall(P[1],[xg+8.4-2.72,-31.1],Y1,top);BASE.autoSlide(xg+8.4,-31.1,FRY(FACES[0]),Y1,5.1);gwall([xg+8.4+2.72,-31.1],P[2],Y1,top);gwall(P[2],P[3],Y1,top);   /* (the user, 18:58: "move the ADA door on the north end of the vest to the true end face") */
  gwall(P[4],P[5],Y1,top);gwall(P[5],P[6],Y1,top);gwall(P[6],P[7],Y1,top);
  {let z=-28.8;const run=z1=>{gwall([xv,z],[xv,z1],Y1,top)};
   for(const zc of [-6.84,0,6.84,23.2]){if(zc-3.42>z+.05)run(zc-3.42);doorUnit('swing',xv,zc,ryW,Y1,{out:[-1,0]});z=zc+3.42}run(27.6)}
  gwall([xv,-19.65],[xg+8.07,-19.65],Y1,top);gwall([xg+8.07,-19.65],[xg+5.75,-17.3],Y1,top);                                  // the partition to the first drum
  W.prism([[xg+.1,-28.8]].concat(P,[[xg+.1,28.7]]),top,top+.6,{s:SS,t:SS,b:SS},{sub:false});   // the roof: stainless inside and out
  // (round 072, the user's mark-up 22:38: "also need the carpet inside the entrance vest") the runner from the north drum to the south one, between the drums' inner
  // side and the inner doors: charcoal entrance matting in a darker bound border, 3/4" thick.  ASSUMED: its width (4'-9") and its ends
  {const x0=-96.15,x1=-91.4,z0=-16.6,z1=16.6,CP=mat('vestRunner',0xffffff,TX.carpet(256,[66,68,72]),3),CB=mat('vestRunnerBorder',0x2a2b2e);
   LC='lpc1a:5';for(const z of [-24.5,-12,0,12,24.5])disc(lg,xg+7.1,top-.016,z,.3);   /* the vestibule's downlights under its stainless roof: LP-C1A ckt 5 (round 072, the user) */
   W.box(x0,z0,x1,z1,Y1,Y1+.04,{s:CB,t:CB,b:CB},NP);W.box(x0+.25,z0+.25,x1-.25,z1-.25,Y1+.04,Y1+.062,CP,NP);for(let z=z0+.6;z<z1-.4;z+=.12)W.box(x0+.3,z-.012,x1-.3,z+.012,Y1+.05,Y1+.075,CB,NP)}}
 // ================= THE ESCALATORS (A-AB-264): the pair east of the core, concourse -> plaza, is built and run by the escalator module (19_esc.js: data/esc.json
 // units [76.53 up, 80.87 down], 32" units at 4'-4" centres as the sky lobby's, 22'-0" rise at 30 deg, the well 11'-2" x 27'-11 1/8") -- the user, 2026-11-15: "escalators
 // are still lacking in terms of quality level"; ASSUMED: which of the two runs up
 {const xa=74.62+1,xb=82.78-1,zA=-8.3,zT=-40,zE=zA-11,soff=z=>Y1+(zA-z)/(zA-zT)*18.3-.15,mw=mk(),zL=zA-2;   /* zL: its low end -- upright, 1'-0" high (the user's mark-up, 18:58: the wall traced down the soffit to a short upright end) */   // (the user, 16:33: "about a foot on both sides ... extend back about 5-10ft under it")
  for(const [x,n] of [[xa,-1],[xb,1]])Q(mw,[[x,Y1,zL],[x,Y1,zE],[x,soff(zE),zE],[x,soff(zL),zL]],[n,0,0]);Q(mw,[[xa,Y1,zE],[xb,Y1,zE],[xb,soff(zE),zE],[xa,soff(zE),zE]],[0,0,-1]);Q(mw,[[xa,Y1,zL],[xb,Y1,zL],[xb,soff(zL),zL],[xa,soff(zL),zL]],[0,0,1]);
  Q(mw,[[xa,soff(zL),zL],[xb,soff(zL),zL],[xb,soff(zE),zE],[xa,soff(zE),zE]],[0,1,0]);lg.add(new T.Mesh(geo(mw,MB.userData.u),MB));
  for(let z=zL;z>zE+.01;z-=2)W.addPhys((xa+xb)/2,z-1,(xb-xa)/2,1,0,Y1,Math.max(Y1+.3,soff(z)),'wall');                   // (the user: "missing the walls under it")
  // the mail collection desk (the photographs; the user, 2026-11-15: "very redo the mail desk"; 18:58, his mark-up: moved to the rectangle he drew -- about 14' further
  // north on the same line, standing free under the escalators' high end): polished stainless -- a cabinet
  // 5'-2" long on a dark toe space, 3'-8" high at the wall and 2'-8" at the front, its whole top one face sloped toward you; in that face three letter slots, each a
  // dark throat under a flap with a pull, a white label card below each; the fan-shaped card rack between two of them; a slotted dark grille at the south end; an
  // upstand along the wall; a tall thin sign blade standing at its north end
  {const MDX=81.2,MDZ=-29.9,md=grp(MDX,Y1,MDZ),B=mk(),QL=BASE.QL,d0=-.9,d1=.9,hb=3.67,hf=2.67,L=2.6,th=Math.atan2(hb-hf,d1-d0),cs=Math.cos(th),sn=Math.sin(th),ys=x=>hb-(x-d0)/(d1-d0)*(hb-hf),HB=M.handleBlack;
   QL(B,[[d1,.3,-L],[d1,.3,L],[d1,hf,L],[d1,hf,-L]],[1,0,0]);QL(B,[[d0,.3,-L],[d0,.3,L],[d0,hb,L],[d0,hb,-L]],[-1,0,0]);QL(B,[[d0,hb,-L],[d0,hb,L],[d1,hf,L],[d1,hf,-L]],[sn,cs,0]);
   for(const e of [-1,1])QL(B,[[d0,.3,e*L],[d1,.3,e*L],[d1,hf,e*L],[d0,hb,e*L]],[0,0,e]);md.add(new T.Mesh(geo(B),MS));part(md,bx(1.6,.3,2*L-.2),HB,0,.15,0);
   const on=(g_,m,x,z,lift)=>{const k=part(md,g_,m,x+lift*sn,ys(x)+lift*cs,z);k.rotation.z=-th;return k};
   for(const z of [-1.75,-.2,1.35]){on(bx(.5,.02,1.15),HB,-.38,z,.011);on(bx(.3,.035,1.05),MS,-.47,z,.035);on(bx(.05,.07,.5),MS,-.3,z,.075);for(const e of [-1,1])on(bx(.09,.07,.04),MS,-.34,z+e*.25,.05);
    on(bx(.34,.012,.6),PL,.3,z,.008)}
   {const f=on(new T.CylinderGeometry(.42,.42,.05,14,1,false,0,PI),MS,.25,.58,.03);for(let t=0;t<6;t++){const a=-1.3+2.6*t/5,k=on(bx(.4,.035,.025),MS,.25+.2*Math.cos(a),.58+.2*Math.sin(a),.07);k.rotation.set(0,-a,-th,'ZYX')}}
   on(bx(.34,.02,.9),HB,.52,2.05,.011);for(let t=0;t<5;t++)on(bx(.3,.03,.03),MS,.52,1.69+.18*t,.03);
   part(md,bx(.07,.45,2*L),MS,d0+.035,hb+.225,0);part(md,bx(.05,1.5,.95),MS,d0+.1,hb+.75,-L+.6);part(md,bx(.012,1.15,.75),PL,d0+.132,hb+.8,-L+.6);
   KIT.take(md);W.addPhys(MDX,MDZ,.95,L,0,Y1,Y1+3.9,'desk')}}   // the mail collection desk
 // ================= THE BLACK RELIEF ON THE CORE'S EAST WALL =================
 // Louise Nevelson's "Sky Gate, New York" hung here.  It is her artwork and is NOT reproduced: in its place a plain rectangular field of black boxed reliefs of this
 // model's own invention, the same overall size (32' x 16') and place, standing for it
 {const g=grp(CX+.02,Y2+9,8);g.rotation.y=PI/2;
  for(let i=0;i<16;i++){const u=-16+2*i+1;let v=0,j=0;while(v<16-.2){const hh=Math.min(16-v,1.1+1.5*hash(i,j,1));j++;const dp=.3+.8*hash(i,j,2);part(g,bx(1.92,hh-.07,dp),hash(i,j,7)<.5?BLK:BL2,u,v+hh/2,dp/2);
    const kd=Math.floor(hash(i,j,3)*5),d2=dp+.12+.25*hash(i,j,4);
    if(kd==0)for(let q=0;q<4;q++)part(g,bx(.22,hh-.35,.14),BL2,u-.7+q*.47,v+hh/2,d2);
    else if(kd==1)part(g,cyl(Math.min(.8,hh/2-.15),.16,14),BLK,u,v+hh/2,d2,PI/2,0,0);
    else if(kd==2)for(let q=0;q<3;q++)part(g,bx(1.6,.16,.14),BL2,u,v+hh*(q+1)/4,d2);
    else if(kd==3){part(g,bx(1.5,hh-.4,.1),BLK,u,v+hh/2,d2-.05);part(g,bx(.8,Math.max(.2,hh-.9),.12),BLK,u+.2,v+hh/2,d2+.06)}
    else part(g,bx(.5,hh-.25,.3),BLK,u-.5+hash(i,j,5),v+hh/2,d2+.05);
    v+=hh}}
  KIT.take(g)}
 // ================= PLANTS (the photographs): ficus trees in polished stainless drums along the east glass and by the escalators =================
 {const FOL=new T.SphereGeometry(1,9,7),LF2=mat('leafDk',0x2f5a2c),FLW=mat('plantPurple',0x6a3d86),SPK=new T.ConeGeometry(.16,2.3,5),
   // a ficus: braided stems, a broad crown of foliage in two greens, purple underplanting round the drum's rim (the photographs)
   // an open drum (round 068: its soil was one plane with a closed lid -- they fought): the stainless shell, its inner face, a rolled rim, the soil 3" down
   MSI=MS.isShaderMaterial?Object.assign(new T.ShaderMaterial({uniforms:MS.uniforms,defines:Object.assign({},MS.defines),vertexShader:MS.vertexShader,fragmentShader:MS.fragmentShader,side:T.BackSide}),{userData:Object.assign({},MS.userData,{key:MS.userData.key+'@in'})}):Object.assign(MS.clone(),{side:T.BackSide}),   /* (its uniforms shared, as deepMat) */
   openDrum=(g,r,h,n)=>{part(g,new T.CylinderGeometry(r,r,h,n,1,true),MS,0,h/2,0);part(g,new T.CylinderGeometry(r-.04,r-.04,h-.02,n,1,true),MSI,0,h/2+.01,0);
    part(g,new T.TorusGeometry(r-.02,.025,6,n).rotateX(PI/2),MS,0,h,0);part(g,cyl(r-.04,.04,n),M.soil,0,h-.27,0)},
   tree=(x,y,z,s)=>{const g=grp(x,y,z);openDrum(g,2.1*s,2.3,28);
    for(let t=0;t<4;t++){const a=t*1.6+hash(x,z,t)*2,r=.28*s;part(g,cyl(.075,5.6,6),M.soil,r*Math.cos(a),5.05,r*Math.sin(a),.07*Math.cos(a),0,.07*Math.sin(a))}
    for(let t=0;t<16;t++){const a=t*2.4+hash(x,z,t+9)*3,lv=t%3,r=(lv==2?.9:2.1)*s*(.5+.5*hash(z,t,x)),k=part(g,FOL,t%2?M.leaf:LF2,r*Math.cos(a),8.3+lv*1.5+.8*hash(z,x,t),r*Math.sin(a)),q=(1.25+.55*hash(x,t,z))*s;k.scale.set(q,q*.72,q)}
    for(let t=0;t<12;t++){const a=t*PI/6,k=part(g,FOL,t%3?FLW:M.leaf,1.55*s*Math.cos(a),2.42,1.55*s*Math.sin(a));k.scale.set(.42,.26,.42)}
    KIT.take(g);W.addPhys(x,z,2.1*s,2.1*s,0,y,y+2.3,'planter')},
   // a low stainless drum of spiky plants (the photographs: in front of the core's columns)
   drum=(x,y,z)=>{const g=grp(x,y,z);openDrum(g,1.45,1.9,24);
    for(let t=0;t<11;t++){const a=t*2.3,r=t?.35+.55*hash(x,z,t):0,k=part(g,SPK,t%2?M.leaf:LF2,r*Math.cos(a),2.9,r*Math.sin(a),.28*Math.sin(a)*(t?1:0),0,-.28*Math.cos(a)*(t?1:0));k.scale.y=.75+.5*hash(z,x,t)}
    KIT.take(g);W.addPhys(x,z,1.45,1.45,0,y,y+1.9,'planter')};
  for(const z of [-68,-60,-52,-44,-36,36,44,52,60,68])tree(97.2,Y2,z,1);
  for(const sg of [-1,1])for(const x of [-62.5,-58.8,-28.8,-25.1,24.3,28,58.8,62.5])drum(x,Y1,sg*(ZF+2.1));
  for(const x of [-9,-3,3,9])drum(x,Y1,-(ZF+2.1))}   // (the user, 2026-11-15; 18:13: "no plants above the mall revolving doors")
 // ================= THE SECURITY LINE (the JP Morgan plan, 2001): glass barriers round the core, turnstiles, desks; the fire safety / =================
 // elevator starter station at the north-west.  (The turnstiles' arms do not turn: you walk through)
 {const g=grp(0,0,0),bar=(a,b)=>{const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(Ls<.3)return;
    part(g,bx(Ls-.14,2.95,.04),GLS,mx,Y1+1.8,mz,0,ry,0);part(g,bx(Ls,.3,.14),MS,mx,Y1+.15,mz,0,ry,0);part(g,cyl(.075,Ls+.08,10),MS,mx,Y1+3.42,mz,0,ry,PI/2);for(const p of [a,b])part(g,cyl(.06,3.4,10),MS,p[0],Y1+1.7,p[1]);W.addPhys(mx,mz,Ls/2,.08,ry,Y1,Y1+3.5,'guard')},
   // a row of tripod turnstiles (the photographs): stainless cabinets with a black top, a hub and three arms on each one's lane side
   turn=(a,b)=>{const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(Ls/2.9)+1),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
    for(let i=0;i<n;i++){const x=a[0]+(b[0]-a[0])*i/(n-1),z=a[1]+(b[1]-a[1])*i/(n-1),h=new T.Group();h.position.set(x,Y1,z);h.rotation.y=ry;g.add(h);
     part(h,bx(.8,3.1,3.6),SS,0,1.55,0);part(h,bx(.84,.1,3.64),M.handleBlack,0,3.15,0);part(h,bx(.5,.03,.9),MS,0,3.215,-1.1);W.addPhys(x,z,.4,1.8,ry,Y1,Y1+3.2,'guard');
     if(i<n-1){part(h,cyl(.17,.26,12),MS,.53,2.7,0,0,0,PI/2);part(h,cyl(.045,1.45,6),MS,1.3,2.7,0,0,0,PI/2);part(h,cyl(.045,1.25,6),MS,.75,2.25,.42,.75,0,0);part(h,cyl(.045,1.25,6),MS,.75,2.25,-.42,-.75,0,0)}}},
   // a cart gate: a glass leaf in a stainless frame hung on its post (it swings open for carts -- phase 3)
   gate=(a,b)=>{const Ls=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;part(g,bx(Ls-.3,2.7,.035),GLS,mx,Y1+1.85,mz,0,ry,0);
    for(const [y,h] of [[Y1+.42,.08],[Y1+3.3,.1]])part(g,bx(Ls-.2,h,.07),MS,mx,y,mz,0,ry,0);for(const p of [a,b])part(g,cyl(.06,3.45,10),MS,p[0],Y1+1.72,p[1]);W.addPhys(mx,mz,Ls/2,.08,ry,Y1,Y1+3.5,'guard')},
   path=P=>{for(let k=0;k+1<P.length;k++)bar(P[k],P[k+1])},zb=x=>57.7-3.4*(x/48)*(x/48),
   EC=(x0,sz)=>{const z0=zb(x0),P=[];for(let i=0;i<=6;i++){const t=i/6*PI/2;P.push([x0+(68.9-x0)*Math.sin(t),sz*(ZF+(z0-ZF)*Math.cos(t))])}path(P)},
   WC=(x1,sz)=>{const z0=zb(x1),P=[];for(let i=0;i<=6;i++){const t=i/6*PI/2;P.push([x1+(-73-x1)*Math.sin(t),sz*(40+(z0-40)*Math.cos(t))])}path(P)},   // the line's corners: quarter ellipses
   NL=(x0,x1,sz)=>{const n=Math.max(1,Math.round(Math.abs(x1-x0)/4)),P=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;P.push([x,sz*zb(x)])}path(P)},TL=(x0,x1,sz)=>turn([x0,sz*zb(x0)],[x1,sz*zb(x1)]);
  // the line bows out from the core as the balcony's edge does (57'-8" from the centre line at mid-span, 50' at the core's corners).  North: turnstiles at x -47.8 .. -27.5
  // and 27.7 .. 48.6, a pair each side of the concierge's bay (x -5.9 .. 6.7, back to 7'-2" off the core); its east end comes in to the core's north-east corner
  WC(-47.8,-1);TL(-47.8,-27.5,-1);NL(-27.5,-11.2,-1);TL(-11.2,-7.5,-1);NL(-7.5,-5.9,-1);path([[-5.9,-zb(5.9)],[-5.9,-50.6],[6.7,-50.6],[6.7,-zb(6.7)]]);NL(6.7,8.1,-1);TL(8.1,11.6,-1);NL(11.6,27.7,-1);TL(27.7,48.6,-1);
  EC(48.6,-1);
  // south: turnstiles at x -53.4 .. -32 and 31.7 .. 53.9; the centre (x -23.6 .. 24.1: the Windows on the World cars, their desk) is outside the line -- it returns to the core's face
  // south (the user's mark-up): each express group enclosed -- round the core's corner, the turnstile row, on to the group's inner pier and in to the core's face (a cart
  // gate in that leg); the Windows on the World cars between them outside the line, a short U of barrier in front of them; a 7' sign post in each turnstile row
  WC(-53.4,1);TL(-53.4,-32,1);NL(-32,-25.1,1);EC(53.9,1);TL(31.7,53.9,1);NL(24.3,31.7,1);
  for(const x of [-25.1,24.3]){const zt=zb(Math.abs(x));path([[x,zt],[x,ZF+8.6]]);gate([x,ZF+8.6],[x,ZF+4.6]);path([[x,ZF+4.6],[x,ZF]])}
  path([[-13.2,57.3],[-13.2,60.6],[11.5,60.6],[11.5,57.3]]);
  for(const [x,z] of [[-46.1,zb(46.1)-1.4],[46.8,zb(46.8)-1.4]]){part(g,cyl(.08,7,10),MS,x,Y1+3.5,z);part(g,bx(1.6,1.2,.08),M.handleBlack,x,Y1+6.2,z+.06);part(g,cyl(.35,.08,16),MS,x,Y1+.04,z);W.addPhys(x,z,.3,.3,0,Y1,Y1+7,'guard')}
  // west: 4'-8" off the core's end, turnstiles across the corridor's mouth; east: the core's end is the line, turnstiles in the corridor's mouth
  path([[-73,-40],[-73,-28.4],[-73,-16.7],[-73,-5],[-73,6.8]]);turn([-73,6.8],[-73,23.9]);path([[-73,23.9],[-73,32],[-73,40]]);turn([69.6,8.9],[69.6,22.3]);
  path([[.6,-101.8],[.6,-95.4],[.6,-90.1],[5.6,-90.1]]);turn([6.9,-90.1],[22.8,-90.1]);path([[24.1,-90.1],[29.3,-90.1],[29.3,-95.4],[29.3,-101.8]]);   // (the user: "missing subgrade turnstyles")
  // desks: the concierge (north, centre), the Windows on the World desk (south), the visitor desk along the north wall, the fire safety / elevator starter station (north-west)
  const desk=(x0,z0,x1,z1,hh)=>{W.box(x0,z0,x1,z1,Y1,Y1+hh,{s:DSK,t:MS,b:DSK},{tag:'desk',sub:false})};
  // the concierge desk (the user's photograph): a white marble block, its cap, the work counter behind, two black task lamps, a monitor, two black chairs
  W.box(-3.4,-61.6,3.4,-59,Y1,Y1+3.4,MB,{tag:'desk',sub:false});W.box(-3.55,-61.75,3.55,-58.85,Y1+3.4,Y1+3.55,MB,{tag:'desk',sub:false});W.box(-3.2,-59,3.2,-57.95,Y1+2.35,Y1+2.45,DSK,{tag:'desk',sub:false});
  for(const x of [-2.6,2.6]){part(g,cyl(.025,1.1,6),M.handleBlack,x,Y1+4.1,-60.6);part(g,new T.ConeGeometry(.42,.45,16,1,true),M.handleBlack,x,Y1+4.75,-60.6);part(g,cyl(.22,.05,12),M.handleBlack,x,Y1+3.58,-60.6)}
  part(g,bx(1.5,.95,.08),M.handleBlack,0,Y1+3.05,-58.5);
  for(const x of [-1.6,1.6]){part(g,bx(1.6,.18,1.5),M.handleBlack,x,Y1+1.6,-56.6);part(g,bx(1.6,1.5,.15),M.handleBlack,x,Y1+2.4,-55.9);part(g,cyl(.06,1.5,8),MS,x,Y1+.75,-56.6)}
  // the visitor desk (the user: "taller with the actual sides. then on each end theres a shorter wing ... a slight step up into the area behind"; the photographs): the marble
  // counter 4'-6" high, a 3'-0" wing at each end 5' long, the work counter behind, a 6" step up to the floor behind it; the glass sign on the wall over it, lit
  {const z0=-95.3,z1=-92.8,zw=-101.85,MBt={tag:'desk',sub:false};
   W.box(37.6,z0,89,z1,Y1,Y1+4.5,MB,MBt);W.box(37.45,z0-.1,89.15,z1+.15,Y1+4.5,Y1+4.65,MB,MBt);
   for(const [x0,x1] of [[32.6,37.6],[89,94]]){W.box(x0,z0,x1,z1,Y1,Y1+3,MB,MBt);W.box(x0-.1,z0-.1,x1+.1,z1+.15,Y1+3,Y1+3.15,MB,MBt)}
   W.box(37.6,z0-1.2,89,z0,Y1+.5,Y1+3.1,{s:DSK,t:MS,b:DSK},MBt);W.box(32.6,zw-.05,94,z0,Y1,Y1+.5,{s:MB,t:GRAN,b:GRAN},{tag:'floor',sub:false});   /* (round 068a: tucked into the wall, its face now -101.88) */
   const tx=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(2048,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#9fe8cc';c.font='600 84px Helvetica,Arial,sans-serif';
     c.textAlign='left';c.fillText('1 World Trade Center',120,96);c.textAlign='right';c.fillText('Visitors Desk',w-120,96)})});
   W.box(45,zw+.02,81,zw+.08,Y1+8.4,Y1+11.2,GLS,NP);skin(45.3,zw+.08,80.7,zw+.1,Y1+10.35,Y1+10.42,LZ_('lp2mlb:1'));   /* (round 074: the sign's lamp on a lobby lighting circuit -- ASSUMED: LP-2MLB 1) */part(g,new T.PlaneGeometry(34,2.1),tx,63,Y1+9.35,zw+.12);
   for(const z of [-89.2,-86.4]){const xs=[];for(let x=40;x<=86;x+=4.6)xs.push(x);
    for(const x of xs){part(g,cyl(.07,3.05,10),MS,x,Y1+1.55,z);part(g,cyl(.3,.06,16),MS,x,Y1+.03,z);part(g,new T.SphereGeometry(.1,8,6),MS,x,Y1+3.12,z)}
    for(let i=0;i+1<xs.length;i++){part(g,bx(4.5,.09,.09),M.handleBlack,(xs[i]+xs[i+1])/2,Y1+2.75,z);W.addPhys((xs[i]+xs[i+1])/2,z,2.3,.1,0,Y1,Y1+3,'guard')}}}   // the stanchions and their ropes
  // THE FIRE COMMAND CENTER (WTC-861.089, fire command center plan + elevation at the F.C. panels, 1996; 25.7 px / ft, placed from the north wall's face and the west
  // wall): against the north wall the fire control panels in a marble-clad enclosure -- eleven bays (Tower 1, Concourse, Subgrade, Tower 2), fixed #7 stainless panels
  // below, hinged stainless panels with two glazed windows above, 6'-10" high under a 1'-0" marble cap; 4'-0" south of it the fire command console (18'-5" x 3'-8": the
  // desk, its vertical console of monitors along the south edge facing the operators); the public side: a marble-clad partition 5'-0" high, 37'-7" long, a 2'-0"
  // counter inside it (printers, fax), a closet at its west end; at its east end it turns north round the elevator starter's console (45 deg corners)
  // (round 064 had stood it 1'-0" south with the wall's face; round 068a: the face is back on the sheet's line, El -101.88, and the station with it)
  // PHASE 3 (the user, 2026-11-15 20:49: "include the FCC in the current round"; his references pts 1 - 4, read in docs/phase3_plan.md): detailed from the sheets
  // (P1 plan, E2 / E5 / E6 / E7 elevations, S1 - S3 sections: SIZES) and the 2001 photographs (what is SEEN: colours, the as-built console face, the cabinets):
  //  - the TEN fire alarm cabinets in the marble casing (E2: Tower 1 x 3, Concourse x 2, Subgrade x 2, Tower 2 x 3; 25.31" doors 40.56" high over 2'-1" covers, a 4"
  //    marble base, a 1'-0" marble head): as built BLACK Cerberus Pyrotronics cabinets behind smoked glass (the photographs) -- the first: annunciator display, red
  //    telephone, paging microphone, voice evacuation switches; the others: rows of speaker / warden telephone / fireman telephone switches
  //  - the fire command console (S1 / S3: 3'-8" deep and high, desk at 2'-4 1/2" with rubber nosing, the upright's hood sloping 9", cream painted metal): five display
  //    windows at its west end with the two rows of keys under them (the photographs), then the intercom, the phone sets, the open module for manuals, the hot lines
  //  - the enclosure wall's inside (E7 / S1): cream "Corian" above a 3'-0" counter with rubber nosing over sliding doors; printers, the fax, six portable phones; the
  //    sheets pinned to it, the clock and the red FIRE COMMAND sign (the photographs; the sheets are plain stand-ins); the closet at the west end, 5'-0" high
  //  - the elevator starter console (S1 / S2, E7; brushed #4 stainless): L-shaped in the south-east corner -- a 2'-0 1/4" upright over a sloped band, a desk at 2'-4 1/2",
  //    perforated panels below; its black windows read the model's cars LIVE (floor, NML / INS / FS1 / FS2, the direction)
  // ASSUMED: which cabinet door holds which switch rows beyond the first three; the console's modules east of the five windows; the red sign's exact place
  {const zN=-101.88,zF=FCCG.zF,XA=FCCG.XA,DK={tag:'desk',sub:false},WL={tag:'wall',sub:false},FB=(...a)=>W.box(...a),FS=skin,V3=(x,y,z)=>new T.Vector3(x,y,z);
   const CRM=mat('fccCream',0xd9d3c2),PLM=mat('fccLam',0xc9c4b5),RUB=mat('fccRubber',0x19191a),PRF=mat('fccPerf',0x7d8388),FBK=mat('fccBlack',0x0d0e10),RED=mat('fccRed',0xa82020),PAP=mat('fccPaper',0xf1efe8),BGE=mat('fccBeige',0xcfc9b8),SMK=mat('fccSmoke',0x15171a);
   const fg=grp(0,0,0),bas=(k,w,h,fn)=>{const m=new T.MeshBasicMaterial({map:canvasTex(w,h,fn)});m.userData={u:4,key:k};return m},lit=(k,w,h,fn)=>texMat(k,canvasTex(w,h,fn));
   const live=(k,w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new T.CanvasTexture(cv);t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t});m.userData={u:4,key:k};(FCC.screens=FCC.screens||[]).push(m);return{c:cv.getContext('2d'),t,m,w,h}};   /* (round 076: FCC.screens -- every live screen in the room: they blink with the supply's flicker, 34_day.js) */
   const pl=(m,w,h,x,y,z,ry,rx)=>{const q=new T.PlaneGeometry(w,h);if(ry)q.rotateY(ry);if(rx)q.rotateX(rx);return part(fg,q,m,x,y,z)},led=(c,t,x,y,px,al)=>{c.fillStyle='#ff3528';c.font='bold '+px+'px monospace';c.textAlign=al||'left';c.fillText(t,x,y)};
   // ---- the fire alarm panels' casing on the north wall (E2 / S1): marble 6'-10" high -- a 4" base, a pier between the boxes (a wider one between the groups),
   //      a 1'-0" head; each box a black cabinet: the door (40.56") over the lower cover (2'-1").  Their faces, switches, telephones and what they do: 30_fire.js
   FB(XA+7.7,zN,XA+33.11,zF-.03,Y1,Y1+6.83,MB,WL);
   for(const b of FCCG.boxes){FS(b.x-1.055,zF-.03,b.x+1.055,zF,Y1+.33,Y1+5.8,FBK);FS(b.x-.98,zF,b.x+.98,zF+.01,Y1+.42,Y1+2.34,SMK);for(const [sx,sy] of [[-1,0],[1,0],[-1,1],[1,1]])part(fg,cyl(.02,.012,8),MS,b.x+sx*.93,Y1+.5+sy*1.76,zF+.012,PI/2);}                                                                   /* the cover's spanner screws (the doors: 30_fire.js) */
   // ---- THE FIRE COMMAND CONSOLE (P1, E6, S1 / S3): 18'-5" x 3'-8", 4'-0" clear of the panels; the operators sit on its NORTH side, their backs to the fire
   //      alarm panels, facing the vertical console along its south edge.  Thirteen modules, west to east (P1's numbers): 1'-8" (13) CCTV monitor | 1'-8" (12)
   //      NCC-Tower 1 | 7" (8) phone set | 1'-8" the open module for manuals | 1'-8" (11) stationary intercom | 1'-8" (10) NCC-Conc | 7" (8) | 1'-8" | 1'-8" |
   //      1'-8" (9) NCC-Sub-G | 7" (8) | 1'-8" (7) NCC-Tower 2 | 1'-8" (6) five hot line phones, (5) the base radio with its microphone.  Under the desk: (2) a
   //      keyboard slide at each NCC, (3) pencil drawers, (1) the CCTV rack and (4) the battery charger in the cabinets, a C.P.U. under each NCC
   {const x0=XA+5.68,x1=x0+18.42,zn=-97.15,zu=-95.61,zs=-93.48,YD=2.375,YT=3.875,MW=[1.667,1.667,.583,1.667,1.667,1.667,.583,1.667,1.667,1.667,.583,1.667,1.667],MX=[];{let x=x0;for(const w of MW){MX.push([x,x+w,(2*x+w)/2]);x+=w}}
    FB(x0,zu,x1,zs,Y1+.33,Y1+YT,CRM,DK);FB(x0+.08,zu+.08,x1-.08,zs-.08,Y1,Y1+.33,RUB,NP);                                    /* the painted metal enclosure on its toe space */
    FB(x0,zn,x1,zu,Y1+YD-.075,Y1+YD,PLM,DK);FB(x0,zn-.045,x1,zn,Y1+YD-.12,Y1+YD+.03,RUB,NP);for(const x of [x0,x1-.08])FB(x,zn+.1,x+.08,zu,Y1,Y1+YD-.075,CRM,DK);   /* the desk (P.LAM, 1'-6 1/2", rubber nosing), its end panels */
    for(const m of MX)FS(m[1]-.006,zu-.006,m[1]+.006,zu,Y1+.4,Y1+YT-.05,PLM);                                                /* the lift-off panels' joints */
    part(fg,new T.BoxGeometry(x1-x0+.04,.05,.8),CRM,(x0+x1)/2,Y1+YT-.07,zu-.3,-.2,0,0);FS(x0+.3,zu-.62,x1-.3,zu-.52,Y1+YT-.19,Y1+YT-.15,RUB);   /* the hood over the displays; the task light under its edge */
    pl(lit('fccGrille',512,16,(c,w,h)=>{c.fillStyle='#19191a';c.fillRect(0,0,w,h);c.fillStyle='#050506';for(let x=2;x<w;x+=6)c.fillRect(x,1,3,h-2)}),x1-x0-1,.5,(x0+x1)/2,Y1+YT+.004,-94.5,0,-PI/2);   /* the ventilation grille along its top (the photograph's dark ribbed strip) */
    const zf=zu-.012,yc=Y1+YD+.75,NC={1:'TOWER 1',5:'CONCOURSE',9:'SUB-GRADE',11:'TOWER 2'},SCR={};
    const bez=(m,w,h)=>{FS(m[2]-w/2-.07,zf-.012,m[2]+w/2+.07,zf+.002,yc-h/2-.07,yc+h/2+.07,FBK)};
    for(const i of [0,1,5,9,11]){const m=MX[i],S=live('fccScr'+i,256,192);S.m.userData.ncc=i;SCR[i]=S;bez(m,1.16,.87);pl(S.m,1.16,.87,m[2],yc,zf-.014,PI);
     if(i){FS(m[0]+.15,zn+.12,m[1]-.15,zu-.3,Y1+YD-.2,Y1+YD-.085,CRM);FS(m[2]-.2,zn+.105,m[2]+.2,zn+.12,Y1+YD-.16,Y1+YD-.13,PRF)}}   /* the keyboard on its slide under the desk, its pull */
    for(const i of [2,6,10]){const x=MX[i][2];part(fg,bx(.44,.62,.1),BGE,x,yc,zf-.05);part(fg,bx(.13,.56,.1),CRM,x-.1,yc,zf-.15);part(fg,bx(.17,.2,.02),mat('fccKeypad',0x3a3c40),x+.1,yc-.08,zf-.11);
     for(const k of [-1,1])part(fg,bx(.07,.05,.02),FBK,x+k*.1,yc-.42,zf-.02)}                                                /* (8) the mounted phone set, its two jacks */
    {const m=MX[3];FS(m[0]+.08,zf-.004,m[1]-.08,zf,Y1+YD+.02,Y1+YT-.25,FBK);FB(m[0]+.08,zu,m[1]-.08,zu+1.2,Y1+YD,Y1+YD+.02,PLM,NP);
     for(let k=0;k<7;k++)part(fg,bx(.16,.86,.6),mat('fccBook'+k%3,[0x7a2a26,0x26426e,0x2d5a3a][k%3]),m[0]+.24+k*.19,Y1+YD+.47,zu+.22)}   /* the open module: manuals and files on the extended countertop (S3) */
    const ICM=lit('fccIcm',128,128,(c,w,h)=>{c.fillStyle='#cfc9b8';c.fillRect(0,0,w,h);c.fillStyle='#3a3b3d';for(let r=0;r<7;r++)for(let k=0;k<9;k++){c.beginPath();c.arc(22+k*10.5,16+r*7,2,0,7);c.fill()}for(let r=0;r<3;r++)for(let k=0;k<6;k++){c.fillStyle=r==0&&k==1?'#c0392b':'#5b5d60';c.fillRect(16+k*17,74+r*16,11,9)}}),
     HOT=lit('fccHot',128,160,(c,w,h)=>{c.fillStyle='#d6d0bf';c.fillRect(0,0,w,h);for(let k=0;k<5;k++){c.fillStyle='#e7a6b6';c.fillRect(18,14+k*29,58,16);c.fillStyle='#151516';c.beginPath();c.arc(98,22+k*29,8,0,7);c.fill()}});
    pl(ICM,1.2,.78,MX[4][2],yc+.12,zf,PI);FS(MX[4][2]-.5,zf-.004,MX[4][2]+.5,zf,yc-.52,yc-.4,FBK);                           /* (11) the stationary intercom, the slot under it */
    {const m=MX[12];pl(HOT,.86,1.06,m[2]+.3,yc,zf,PI);part(fg,bx(.2,.68,.2),RED,m[2]-.45,yc,zf-.1);for(const s of [-1,1])part(fg,bx(.28,.16,.26),RED,m[2]-.45,yc+s*.28,zf-.13);
     part(fg,bx(.9,.22,.7),FBK,m[2],Y1+YD+.11,zn+.75);part(fg,cyl(.035,.5,8),FBK,m[2]-.25,Y1+YD+.45,zn+.5);part(fg,bx(.12,.16,.1),FBK,m[2]-.25,Y1+YD+.72,zn+.5)}   /* (6) the hot line phones; (5) the base radio and its microphone */
    for(const i of [3,7,8,12]){const m=MX[i];FS(m[0]+.2,zn+.105,m[1]-.2,zn+.12,Y1+YD-.2,Y1+YD-.085,CRM);FS(m[2]-.2,zn+.095,m[2]+.2,zn+.105,Y1+YD-.16,Y1+YD-.13,PRF)}   /* (3) the pencil drawers */
    for(const x of [MX[2][2]-1,MX[10][2]-1.4]){part(fg,bx(.72,.2,.62),BGE,x,Y1+YD+.1,zn+.7);part(fg,bx(.2,.1,.6),CRM,x+.2,Y1+YD+.245,zn+.7)}   /* the desk telephones (the photographs) */
    // THE NETWORK COMMAND CENTERS (round 070a, the user: "get the NCCs as functional and interactable as you can"): each a screen and its keyboard on a slide
    // under the desk -- pull it out to use it.  Pages: the EVENT QUEUE, the HISTORY log (F2 turns between them), the FLOOR MAP of the selected event (F3); the
    // arrows select; F1 ALARM ACK, F5 SIGNAL SILENCE, F6 SYSTEM RESET act on the network; F4 PRINT.  NCC-Tower 1 is the model's own system through its head end
    // (the same alarms, in the same state, as the primary cabinet behind it and the regional panels upstairs); the three back-up NCCs watch the concourse's,
    // the sub-grades' and 2 WTC's networks, which have no devices in the model.  The CCTV monitor has no cameras to show.
    // ASSUMED: the screens' layout and the keys -- no picture of an NCC's screen is among the references
    const NS={},KBT=lit('fccKb',256,96,(c,w,h)=>{c.fillStyle='#cfc9b8';c.fillRect(0,0,w,h);for(let r=0;r<5;r++)for(let k=0;k<14;k++){c.fillStyle=r==0&&k<6?'#8d5a3a':'#f1eee4';c.fillRect(8+k*17.2,8+r*17,14,13)}c.fillStyle='#fff';c.font='bold 8px Arial';c.textAlign='center';for(let k=0;k<6;k++)c.fillText('F'+(k+1),15+k*17.2,18);c.fillStyle='#333';c.fillText('▲',15+12*17.2,69);c.fillText('▼',15+12*17.2,86)});
    let nk='';for(const i of [1,5,9,11]){const m=MX[i],n=NS[i]={pg:0,sel:0,out:false,msg:'',mt:0,prim:i==1,name:{1:'WTC 1',5:'CONCOURSE',9:'SUB-GRADE',11:'WTC 2'}[i]},kb=new T.Group();kb.position.set(m[2],Y1+YD-.2,zn+.5);scn.add(kb);   /* (its own piece: it slides) */
     part(kb,bx(1.3,.03,.62),PLM,0,-.03,0);part(kb,bx(1.2,.07,.48),BGE,0,.02,0);part(kb,new T.PlaneGeometry(1.14,.43).rotateX(-PI/2).rotateY(PI),KBT,0,.057,0);
     const kp=V3(m[2],Y1+YD-.12,zn+.06);INTER.push({p:kp,r:.3,label:()=>n.out?'push the NCC-'+n.name+' keyboard back':'pull out the NCC-'+n.name+' keyboard',use:()=>{n.out=!n.out;kb.position.z=n.out?zn-.42:zn+.5;kp.z=n.out?zn-.78:zn+.06;AUD.click(kp);nk=''},ok:()=>true});
     const key=(lbl,k,kz,fn)=>{const q=V3(m[2]+.503-k*.0766,Y1+YD-.13,zn-.42+kz);INTER.push({p:q,r:.042,label:()=>'NCC-'+n.name+': '+lbl,use:()=>{AUD.click(q);fn();nk=''},ok:()=>n.out})};
     const act=(k,t)=>()=>{if(i==11){if(FA.EXT.T2.f.size||k=='reset'){FA.extCmd('T2',k);n.msg=t+' SENT TO THE NETWORK'}else n.msg='NO EVENTS ON THIS NETWORK'}else if(!n.prim)n.msg='NO EVENTS ON THIS NETWORK';else if(FA.st.floors.size||k=='reset'){FA.cmd(k,'MXL-V');n.msg=t+' SENT TO THE NETWORK'}else n.msg='NO ALARM TO '+t;n.mt=performance.now()+4000};
     key('F1  ALARM ACK',0,.152,act('ack','ACK'));key('F2  EVENT QUEUE / HISTORY',1,.152,()=>{n.pg=n.pg==0?1:0;n.sel=0});key('F3  FLOOR MAP',2,.152,()=>{n.pg=n.pg==2?0:2});
     key('F4  PRINT',3,.152,()=>{n.msg='SENT TO THE PRINTER';n.mt=performance.now()+4000});key('F5  SIGNAL SILENCE',4,.152,act('silence','SILENCE'));key('F6  SYSTEM RESET',5,.152,act('reset','RESET'));
     key('▲  previous event',12,-.094,()=>{n.sel=Math.max(0,n.sel-1)});key('▼  next event',12,-.17,()=>{n.sel++})}
    const hm=t=>String(Math.floor(t/3600)%24).padStart(2,'0')+':'+String(Math.floor(t/60)%60).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0');
    FCC.NS=NS;FCC.ncc=()=>{const st=FA.st,al=[...st.floors.entries()],tr=FA.troubles('MXL-V'),now=performance.now();
      const k=[al.map(([f,o])=>f+o.causes.join()+o.acked+o.silenced).join(),st.sup.length,tr.join(),Math.floor(clk/60),[...st.manual].join(),st.stairZone,st.log.length,FA.phones.map(q=>q.ph.off?(q.ph.conn?2:1):0).join(''),FA.extKey(),Object.values(NS).map(n=>[n.pg,n.sel,n.out,n.mt>now].join()).join('|')].join('|');if(k==nk)return;nk=k;
      for(const i of [1,5,9,11]){const n=NS[i],S=SCR[i],c=S.c,Q=[];
       if(n.prim){for(const [f,o] of al)Q.push({t:'ALARM   FL '+f+'  '+o.causes[o.causes.length-1]+(o.silenced?'  [SIL]':o.acked?'  [ACK]':'  *UNACK*'),c:'#ff5a48',f});for(const q of st.sup)Q.push({t:'SUPV    '+q.text,c:'#f0c040',f:q.f});for(const t of tr)Q.push({t:'TRBL    '+t,c:'#f0c040'});
        if(st.manual.size)Q.push({t:'MANUAL '+(FA.fcs.evac?'EVAC':'ALERT')+'  FL '+[...st.manual].sort((a,b)=>a-b).join(' '),c:'#ff5a48',f:[...st.manual][0]});if(st.stairZone)Q.push({t:'STAIRWAY SPEAKERS ON',c:'#f0c040'});
        for(const q of FA.phones)if(q.ph.off)Q.push({t:(q.kind=='ward'?'WARDEN':'FIREMAN')+' PHONE  FL '+q.f+(q.ph.conn?'  CONNECTED':'  CALLING'),c:'#7fd0ff',f:q.f})}
       // (round 076b) the floors and calls the day adds: 1 WTC's to its primary, 2 WTC's to its own NCC
       const xk=n.prim?'T1':i==11?'T2':null;if(xk){const E=FA.EXT[xk],cs=FA.fcs.S&&FA.fcs.S[xk];for(const [f,o] of [...E.f].sort((a,b)=>a[0]-b[0]))if(!(n.prim&&st.floors.has(f)))Q.splice(Q.findIndex(e=>!e.t.startsWith('ALARM'))<0?Q.length:Q.findIndex(e=>!e.t.startsWith('ALARM')),0,{t:'ALARM   FL '+f+'  '+o.causes[o.causes.length-1]+(o.silenced?'  [SIL]':o.acked?'  [ACK]':'  *UNACK*'),c:'#ff5a48',f});
        for(const q of E.calls)Q.push({t:(q.kind=='ward'?'WARDEN':'FIREMAN')+' PHONE  FL '+q.f+(cs&&cs[q.kind].has(q.f)&&cs.hand?'  CONNECTED':'  CALLING'),c:'#7fd0ff',f:q.f})}
       const xal=n.prim?al.length+[...FA.EXT.T1.f.keys()].filter(f=>!st.floors.has(f)).length:i==11?FA.EXT.T2.f.size:0;
       const H=n.prim||i==11?st.log.filter(e=>n.prim?!e.x.startsWith('WTC 2'):e.x.startsWith('WTC 2')).slice(-8).map(e=>({t:hm(e.t)+'  '+e.x,c:'#9fd6ae'})):[],L=n.pg==1?H:Q;n.sel=Math.max(0,Math.min(n.sel,L.length-1));const alm=xal>0;
       c.fillStyle='#06100a';c.fillRect(0,0,S.w,S.h);c.fillStyle=alm?'#c8281e':'#1e5a34';c.fillRect(0,0,S.w,20);c.fillStyle='#e9f3e6';c.font='bold 11px monospace';c.textAlign='left';c.fillText('NCC '+n.name+(n.prim?' PRIMARY':' BACK-UP'),5,14);c.textAlign='right';c.fillText(hm(clk).slice(0,5),S.w-5,14);c.textAlign='left';
       c.font='10px monospace';c.fillStyle='#e9f3e6';c.fillText('ALM '+xal+'  SUPV '+(n.prim?st.sup.length:0)+'  TRBL '+(n.prim?tr.length:0)+'    '+['EVENT QUEUE','HISTORY','FLOOR MAP'][n.pg],5,33);
       if(n.pg==2){const e=Q[n.sel],f=e&&e.f;c.strokeStyle='#55e07a';c.lineWidth=1.5;c.strokeRect(78,44,100,100);c.strokeRect(107,66,42,56);c.fillStyle='#55e07a';c.fillText(f?'FLOOR '+f:'NO EVENT SELECTED',5,48);c.fillText('N',125,42);
        if(f){const sp=FA.stations.find(s=>s.f==f&&s.pulled&&s.x!=null);c.fillStyle='#ff5a48';c.beginPath();c.arc(sp?128+sp.x*.48:128,sp?94+sp.z*.48:94,5,0,7);c.fill();c.fillText(e.t.slice(0,38),5,158)}}
       else{if(!L.length){c.fillStyle='#55e07a';c.fillText(n.pg==1?'NO HISTORY':'SYSTEM NORMAL',5,52);c.fillText(n.pg==1?'':n.prim||i==11?'NO EVENTS IN QUEUE':'PRIMARY CONTROL AT ITS OWN F.C.S.',5,66)}
        L.slice(0,8).forEach((e,j)=>{if(j==n.sel){c.fillStyle='#143a22';c.fillRect(0,42+j*14,S.w,14)}c.fillStyle=e.c;c.fillText(e.t.slice(0,40),5,52+j*14)})}
       if(n.mt>now){c.fillStyle='#f0c040';c.fillText(n.msg,5,S.h-24)}c.fillStyle='#143a22';c.fillRect(0,S.h-16,S.w,16);c.fillStyle='#9fd6ae';c.font='9px monospace';c.fillText('F1 ACK F2 QUE/HIST F3 MAP F4 PRT F5 SIL F6 RST',4,S.h-5);S.t.needsUpdate=true}
      {const S=SCR[0],c=S.c;c.fillStyle='#1b1e20';c.fillRect(0,0,S.w,S.h);c.fillStyle='#5d6266';c.font='bold 12px monospace';c.textAlign='left';c.fillText('CCTV  NO VIDEO',8,18);S.t.needsUpdate=true}}}
   // ---- the enclosure wall (the public side: marble 5'-0", 5" thick, 37'-7" long from the line where the corner's diagonal meets the north wall; its south
   //      face 13'-8 1/2" from the north wall), its return up the east side to the 3'-0" way in, the closet at its west end, the counter along its inside
   const zw=-88.59,zc=-90.59,xE=XA+37.58,xC=XA+3.5,xS0=XA+24.55,xS1=xS0+9.198;
   FB(XA,zw,xE,zw+.42,Y1,Y1+5,MB,WL);FB(xE-.42,-98.15,xE,zw,Y1,Y1+5,MB,WL);FB(xE-3.34,-98.15,xE-.42,-97.73,Y1,Y1+5,MB,WL);
   {const xa=xC,xb=xS0-.33;FS(xa,zw-.04,xb,zw,Y1+3,Y1+4.92,CRM);for(let x=xa+3.03;x<xb-.3;x+=3.03)FS(x-.006,zw-.045,x+.006,zw-.04,Y1+3,Y1+4.92,PLM);                    /* the Corian panels over the counter */
    FB(xa,zc,xb,zw-.04,Y1+2.92,Y1+3,PLM,NP);FB(xa,zc-.045,xb,zc,Y1+2.88,Y1+3.03,RUB,NP);FB(xa,zc+.1,xb,zw-.04,Y1+.33,Y1+2.92,CRM,DK);FB(xa+.05,zc+.2,xb-.05,zw-.1,Y1,Y1+.33,RUB,NP);
    for(let k=0;k<8;k++){const x=xa+.3+k*2.5;FS(x-.006,zc+.092,x+.006,zc+.1,Y1+.4,Y1+2.86,PLM);FS(x+.25,zc+.092,x+.31,zc+.1,Y1+1.5,Y1+1.9,PRF)}                           /* the eight sliding doors' joints and recessed pulls */
    for(let k=0;k<6;k++){part(fg,bx(.3,.16,.34),FBK,XA+3.95+k*.42,Y1+3.08,zw-.5);part(fg,bx(.17,.5,.1),mat('fccHandset',0x2b2d31),XA+3.95+k*.42,Y1+3.36,zw-.52,-.25,0,0)}  /* (21) six portable phones in their chargers */
    for(const e of [7.37,9.92,12.44,14.86]){const x=XA+e;part(fg,bx(1.4,.42,1.15),BGE,x,Y1+3.21,zw-.85);part(fg,bx(1.1,.02,.9),PAP,x,Y1+3.44,zw-.62,-.5,0,0);part(fg,bx(1.2,.1,.5),CRM,x,Y1+3.44,zw-1.1)}   /* (22) the dot matrix printers */
    part(fg,bx(1.35,.9,1.35),BGE,XA+17.45,Y1+3.45,zw-.9);part(fg,bx(1.1,.04,.5),CRM,XA+17.45,Y1+3.62,zw-1.72);part(fg,bx(1.15,.34,1.0),BGE,XA+19.9,Y1+3.17,zw-.8);part(fg,bx(.2,.1,.8),CRM,XA+19.55,Y1+3.38,zw-.8);   /* (23) the laser printer; (24) the fax */
    // (the sheets pinned to the wall: plain stand-ins -- two plans, lists, a block chart; the clock and the red sign as the photographs have them, toward the starter's end)
    const SHT=lit('fccSheet',256,180,(c,w,h)=>{c.fillStyle='#f4f3ee';c.fillRect(0,0,w,h);c.strokeStyle='#8f9296';c.lineWidth=1;for(const [a,b,d,e] of [[30,30,90,70],[60,60,120,60],[40,110,170,50],[150,24,70,60],[190,100,40,60]])c.strokeRect(a,b,d,e);for(let k=0;k<9;k++){c.beginPath();c.moveTo(34+k*22,34);c.lineTo(34+k*22,150);c.stroke()}}),
     LST=lit('fccList',96,220,(c,w,h)=>{c.fillStyle='#f4f3ee';c.fillRect(0,0,w,h);c.fillStyle='#9a9da2';for(let k=0;k<22;k++)c.fillRect(12,14+k*9,40+(k*37%32),3)}),
     CHT=lit('fccChart',160,160,(c,w,h)=>{c.fillStyle='#f4f3ee';c.fillRect(0,0,w,h);const col=['#7b2a86','#d9508a','#e8c93a','#3a7fc4','#57b56a','#e0762c','#b3263a','#5a2a6e','#8fd0c0'];let k=0;for(let r=0;r<4;r++)for(let q=0;q<4;q++){if((r+q*3)%5==0)continue;c.fillStyle=col[k++%9];c.fillRect(16+q*33,14+r*34,31,32)}}),
     SGN=lit('fccSign',256,96,(c,w,h)=>{c.fillStyle='#b01f24';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='bold 22px Arial';c.fillText('WORLD TRADE CENTER',w/2,36);c.font='bold 34px Arial';c.fillText('FIRE COMMAND',w/2,76)});
    const zp=zw-.047,xq=xb-1.6;pl(SHT,2.3,1.6,xq,Y1+4.0,zp,PI);pl(SHT,2.3,1.6,xq-2.6,Y1+4.0,zp,PI);pl(LST,.62,1.4,xq-4.35,Y1+4.05,zp,PI);pl(LST,.62,1.4,xq-5.1,Y1+4.05,zp,PI);pl(CHT,1.5,1.5,xq-6.45,Y1+4.0,zp,PI);pl(LST,.62,1.4,xq-7.75,Y1+4.05,zp,PI);
    pl(SGN,1.7,.64,xq-11.6,Y1+4.5,zp,PI);
    const CK=live('fccClock',128,128);CK.m.transparent=true;CK.m.alphaTest=.5;part(fg,new T.CircleGeometry(.47,28).rotateY(PI),CK.m,xq-9.8,Y1+4.3,zp-.02);                  /* the clock (it tells the model's time) */
    FCC.clock=()=>{const c=CK.c;c.clearRect(0,0,128,128);c.fillStyle='#111';c.beginPath();c.arc(64,64,63,0,7);c.fill();c.fillStyle='#f6f5f0';c.beginPath();c.arc(64,64,55,0,7);c.fill();c.fillStyle='#111';
      for(let k=0;k<12;k++){const a=k*PI/6;c.fillRect(64+Math.sin(a)*47-1.5,64-Math.cos(a)*47-1.5,3,3)}const hd=(a,L,wd)=>{c.strokeStyle='#111';c.lineWidth=wd;c.beginPath();c.moveTo(64,64);c.lineTo(64+Math.sin(a)*L,64-Math.cos(a)*L);c.stroke()};
      hd(clk/43200*2*PI,28,5);hd(clk/3600*2*PI,42,3);CK.t.needsUpdate=true};
    // the closet (E7 / P2): 2'-9" inside, 5'-0" high, Corian faces, a brushed stainless top, its plastic laminate door on the north side with a 4" stainless pull
    FB(XA,zc-.045,XA+.42,zw,Y1,Y1+5,MB,WL);FB(XA+.42,zc,xC,zw,Y1,Y1+4.97,{s:CRM,t:SS,b:CRM},WL);   /* (round 070a, the user: "wrap the marble around the closet" -- the enclosure's marble returns round its west end: E7's MARBLE RETURN, the 08:52:25 frame) */FS(XA+.4,zc-.02,xC-.33,zc,Y1+.1,Y1+4.8,PLM);FS(xC-.75,zc-.05,xC-.42,zc-.02,Y1+2.6,Y1+2.72,SS)
    /* (round 071, the user: "missing the wall between the starter console and desk") P1 / P4's 4" marble-clad wall standing out from the enclosure wall between the counter's east end and the starter console, 5'-0" high, out to the counter's edge (round 070a's mark-up; the 09:46:43 frame: the white marble pier in front of the starter's windows) -- it was built in round 070 and LOST in 070a's rewrite of the starter's cabinets */
    FB(xS0-.33,zc-.045,xS0,zw,Y1,Y1+5,MB,WL)}
   // ---- THE ELEVATOR STARTER CONSOLE (P1, E7, S1 / S2; the 2001 photographs): L-shaped in the south-east corner, brushed #4 stainless -- along the south wall
   //      9'-2 3/8" of panel modules (west to east 17 1/8" x 4, 11 7/8", 10" x 3), a plain panel on the 45 deg corner, 5'-8 1/2" (17 1/8" x 4) up the east
   //      return; each run an upright 2'-0 1/4" high and 1'-0" deep over a sloped band (8" out, 6" up: 37 deg) over a P.LAM desk 1'-3" deep at 2'-4 1/2".
   //      THE SOUTH RUN is the one the starter works (the user: "only zone 1 bank elevators and the shuttles are shown in it"), from its east end as the
   //      photographs show it: the cream flush plate (speaker, lens, readout, keypad), a plain panel, six small blank windows, a pair of windows with one
   //      column of three cars each (the service cars), then four pairs of windows of 2 x 3 cars -- LOW RISE SHUTTLE (both), HIGH RISE SHUTTLE (both), BANK A /
   //      BANK B ZONE I, BANK C / BANK D ZONE I: a white label over each window, a small car number over each red readout, arrows beside it.  THE KEYS (the
   //      user, round 070: "you did misplace some of the equipment like the starter keys" -- they were on the fire command console) are on the sloped band
   //      under each module: a key for each car in two rows, as the windows stand; a row of dark buttons at the upright's foot.
   //      LIVE: a readout shows its car's floor and its state in turn (NML, INS, FS1, FS2), the floor alone while it runs; the cars the model runs read the
   //      model, the others stand at 1.  A car's key takes it out of service (INS: it parks and takes no calls); the first button of a module is its
   //      firemen's recall key.  ASSUMED: which six cars the single column holds, the shuttles' order, what the other dark buttons were; the east return's
   //      eight windows are built dark with blank labels (the photographs show some alight, their labels unread -- asked)
   {const TH=.925,xw=xE-.42,zR0=-97.73,zR1=-92.02,yU=Y1+2.875,HU=2.02,PX=222.6;
    // (round 070a, the user's mark-up: "adjust the frame and countertop"; "angle in the counter on the elevator starter side") the sloped band and the desk
    // run ROUND the 45 deg corner at their own depths, mitred to both runs (P1 draws the corner at 45 deg on the upright and on the desk's front); the desk's
    // west end is cut back 30 deg from the jamb (P1); the stainless top jointed where the corner piece begins and ends
    const Sm=t=>[xS1-.4142*t,zw-1-t],Em=t=>[xw-1-t,zR1-.4142*t],T1=.667,T2=1.917,mq=mk(),QY=(a,b,c,d)=>Q(mq,[[a[0],yU,a[1]],[b[0],yU,b[1]],[c[0],Y1+2.375,c[1]],[d[0],Y1+2.375,d[1]]],[0,1,0]);
    FB(xS0,zw-1.667,xS1-.276,zw,Y1,Y1+2.3,CRM,DK);FB(xw-1.667,zR0-.02,xw,zR1-.276,Y1,Y1+2.3,CRM,DK);W.prism([[xS1-.276,zw],[xw,zw],[xw,zR1-.276],Em(T1),Sm(T1)],Y1,Y1+2.3,CRM,{sub:false});
    FB(xS0,zw-1,xS1,zw,Y1+2.3,Y1+4.9,SS,NP);FB(xS0,zw-1.03,xS1,zw,Y1+4.9,Y1+5.004,SS,NP);FB(xw-1,zR0-.02,xw,zR1,Y1+2.3,Y1+4.9,SS,NP);FB(xw-1.03,zR0-.02,xw,zR1,Y1+4.9,Y1+5.004,SS,NP);
    W.prism([[xS1,zw],[xw,zw],[xw,zR1],[xw-1,zR1],[xS1,zw-1]],Y1+2.3,Y1+5,SS,{sub:false});FS(xS1-.01,zw-1.03,xS1+.01,zw,Y1+5.004,Y1+5.01,FBK);FS(xw-1.03,zR1-.01,xw,zR1+.01,Y1+5.004,Y1+5.01,FBK);
    W.prism([[xS0,zw-1.667],Sm(T1),Em(T1),[xw-1.667,zR0-.02],[xw-2.917,zR0-.02],Em(T2),Sm(T2),[xS0+1.588,zw-2.917],[xS0,zw-2.0]],Y1+2.3,Y1+2.375,PLM,{sub:false});
    FB(xS0+1.588,zw-2.962,Sm(T2)[0],zw-2.917,Y1+2.25,Y1+2.4,RUB,NP);FB(xw-2.962,zR0-.02,xw-2.917,Em(T2)[1],Y1+2.25,Y1+2.4,RUB,NP);
    {const a=Sm(T2+.0225),b=Em(T2+.0225);W.obox((a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])+.03,.045,PI/4,Y1+2.25,Y1+2.4,RUB,NP);W.obox(xS0+.794,zw-2.47,1.84,.045,.5236,Y1+2.25,Y1+2.4,RUB,NP)}
    QY([xS0,zw-1],[xS1,zw-1],Sm(T1),[xS0,zw-1.667]);QY([xS1,zw-1],[xw-1,zR1],Em(T1),Sm(T1));QY([xw-1,zR1],[xw-1,zR0],[xw-1.667,zR0],Em(T1));lg.add(new T.Mesh(geo(mq),SS));
    for(const [a,b,c,d,y1] of [[xS0+1.6,zw-2.917,xS1-.8,zw-1.667,2.375],[xw-2.917,zR0,xw-1.667,zR1-.8,2.375],[xS1,zw-1,xw,zw,5],[xw-1,zR1,xw,zw,5]])W.addPhys((a+c)/2,(b+d)/2,(c-a)/2,(d-b)/2,0,y1>3?Y1:Y1+2.3,Y1+y1,'desk');
    {const a=Sm(1.3),b=Em(1.3),c=Sm(.33),d=Em(.33);W.addPhys((a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])/2,.62,PI/4,Y1+2.3,Y1+2.375,'desk');W.addPhys((c[0]+d[0])/2,(c[1]+d[1])/2,Math.hypot(d[0]-c[0],d[1]-c[1])/2,.36,PI/4,Y1,Y1+5,'desk')}
    // the modules, east to west (left to right as the starter sees them): [width, kind, ...]
    // (round 070a, the user: "should have J1 thru J3, All the zone 1 local banks, and the mid-zone and high-zone shuttles, and freight elevators"; "make sure
    //  the starter keys work"): the six small windows hold J1 - J3 (the lower three blank), the single column the freight / service cars.  EVERY car reads and
    //  answers its key: the cars the model runs read the model; the others (zone I's banks, the mid-zone shuttles, the J cars, FE 48 / 49, CE 5 -- their floors
    //  are not built) run as readouts only: they travel between their own floors, park out of service on their key (INS) and come down on recall (FS1)
    const N=n=>'PE '+n,R=(a,b)=>{const o=[1];for(let f=a;f<=b;f++)o.push(f);return o},MOD=[[.833,'plate'],[.833,'blank'],[.833,'six',['J1','J2','J3'],['J']],[.99,'one',[['FE 48','FE 49','FE 50'],['CE 5','CE 6','CE 17']],['CE17','CE6','FE50','F']],
      [1.427,'two',['MID ZONE SHUTTLE',[1,2,3,4,7,8].map(N)],['MID ZONE SHUTTLE',[9,10,11].map(N)],['M']],[1.427,'two',['HIGH ZONE SHUTTLE',[12,13,14,15,16].map(N)],['HIGH ZONE SHUTTLE',[18,19,20,21,22,23].map(N)],['SHW','SHE']],
      [1.427,'two',['BANK A  ZONE I',[24,25,26,27,28,29].map(N)],['BANK B  ZONE I',[30,31,32,33,34,35].map(N)],['A1','B1']],[1.427,'two',['BANK C  ZONE I',[36,37,38,39,40,41].map(N)],['BANK D  ZONE I',[42,43,44,45,46,47].map(N)],['C1','D1']]];
    {let u=0;for(const m of MOD){m.u=u;u+=m[0]}}
    const SC=live('fccStarter',2048,448),carOf=id=>ELEV.cars.find(q=>q.id==id);pl(SC.m,xS1-xS0,HU,(xS0+xS1)/2,yU+HU/2,zw-1.014,PI);
    // the readout-only cars: {fl: the floors it serves, g: its recall group, f: where it is, tg: where it is going, w: seconds to its next trip}
    const VC=FCC.VC={},vc=(id,fl,g)=>{VC[id]={id,fl,g,f:1,tg:null,w:5+hash(id.length*7,+id.split(' ').pop().replace(/\D/g,'')||3,9)*70,ins:false,fs:false,k:Object.keys(VC).length}};
    for(const n of [24,25,26,27,28,29])vc(N(n),R(9,16),'A1');for(const n of [30,31,32,33,34,35])vc(N(n),R(17,24),'B1');for(const n of [36,37,38,39,40,41])vc(N(n),R(25,31),'C1');for(const n of [42,43,44,45,46,47])vc(N(n),R(32,40),'D1');
    for(const n of [1,2,3,4,7,8,9,10,11])vc(N(n),[1,44],'M');/* (round 073: J1 - J3 run now -- 31_elev.js) */vc('FE 48',[-1].concat(R(2,43)),'F');vc('FE 49',[-1].concat(R(2,7)),'F');vc('CE 5',[-1,1,2,44],'F');   /* (round 071a: A-A-22's opening at 2) */
    const vstep=dt=>{for(const id in VC){const v=VC[id];if(v.fs&&v.f!=1)v.tg=1;
      if(v.tg!=null){v.q=(v.q||0)+dt;const j=Math.sign(v.fl.indexOf(v.tg)-v.fl.indexOf(v.f)),per=()=>Math.abs(v.fl[v.fl.indexOf(v.f)+j]-v.f)>3?10:.5;   /* an express run (more than 3 floors between stops): 10 s; floor to floor: half a second */
       while(v.q>=per()&&v.f!=v.tg){v.q-=per();v.f=v.fl[v.fl.indexOf(v.f)+j]}if(v.f==v.tg){if(v.call&&v.call.st.f==v.f){v.call.st.rings[v.call.d].on=false;v.call=null}v.tg=null;v.q=0;v.w=8+hash(v.k,Math.floor(tt),3)*(v.f==1?80:25)}continue}
      if(v.ins||v.fs||v.out||v.stuck)continue;v.w-=dt;if(v.w<=0){const t=v.f!=1&&hash(v.k,Math.floor(tt),5)<.6?1:v.fl[(v.fl.indexOf(v.f)+1+Math.floor(hash(v.k,Math.floor(tt),7)*(v.fl.length-1)))%v.fl.length];if(t==v.f)v.w=10;else v.tg=t}}};   /* (round 073: never its own floor -- one start in nine went nowhere) */
    const stOf=(c,v)=>c?(c.out||c.drop?'OUT':c.stuck?'STP':!c.gen||c.insp||c.ind?'INS':c.mode=='recall'?'FS1':c.mode=='fire2'?'FS2':'NML'):v?(v.out?'OUT':v.stuck?'STP':v.ins?'INS':v.fs?'FS1':'NML'):'NML',   /* (round 076b: OUT -- its shaft damaged or it fell; STP -- stopped, its brakes set) */fl=f=>f==null?'--':f<0?'B'+(-f):String(f);
    let tt=0,kk=0,tl=0;const rdo=(c,id,x,y)=>{const car=carOf(id),v=VC[id],k=kk++,n=id.split(' ').pop();c.fillStyle='#d9d7cf';c.font='9px Arial';c.textAlign='center';c.fillText(n,x,y-13);const mv=car?car.v>0:v&&v.tg!=null,st=stOf(car,v),sh=mv||((tt*.3+k*.37)%1)<.62;
      led(c,sh?fl(car?(car.at!=null?car.at:car.lastF):v?v.f:1):st,x,y+6,sh?19:15,'center');if(mv){c.fillStyle='#ff3528';c.beginPath();const s=(car?car.dir:v.fl.indexOf(v.tg)-v.fl.indexOf(v.f))>0?-1:1;c.moveTo(x-30,y+s*6);c.lineTo(x-35,y-s*4);c.lineTo(x-25,y-s*4);c.fill()}};
    const win=(c,x,y,w,h)=>{c.fillStyle='#050607';c.fillRect(x,y,w,h);c.strokeStyle='#2c2e31';c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,h-2)},tag=(c,t,x,y)=>{c.font='bold 9px Arial';const w=c.measureText(t).width+10;c.fillStyle='#e9e7df';c.fillRect(x-w/2,y-8,w,11);c.fillStyle='#111';c.textAlign='center';c.fillText(t,x,y+1)};
    FCC.starter=()=>{const c=SC.c,t1=performance.now()/1000;vstep(Math.min(2,tl?t1-tl:.5));tl=t1;tt=t1;c.fillStyle='#9a9fa4';c.fillRect(0,0,2048,448);kk=0;
      for(const m of MOD){const x0=m.u*PX,w=m[0]*PX,k=m[1];c.fillStyle='#7f8489';c.fillRect(x0,0,2,448);for(const yy of [10,438])for(const xx of [x0+12,x0+w-12]){c.fillStyle='#6d7277';c.beginPath();c.arc(xx,yy,3,0,7);c.fill()}
       if(k=='plate'){const px=x0+w/2-74;c.fillStyle='#d9d3c2';c.fillRect(px,36,148,372);c.fillStyle='#5a5c5f';for(let r=0;r<12;r++)for(let q=0;q<10;q++){c.beginPath();c.arc(px+29+q*10,60+r*9,2,0,7);c.fill()}c.fillStyle='#8d9196';c.fillRect(px+24,184,16,16);
        c.fillStyle='#0b0c0e';c.fillRect(px+22,214,104,56);led(c,'- -',px+60,250,16);c.fillStyle='#0b0c0e';c.fillRect(px+22,282,104,104);for(let r=0;r<4;r++)for(let q=0;q<4;q++){c.fillStyle=r==0&&q==3?'#ff3528':'#55585d';c.fillRect(px+31+q*23,290+r*23,15,15)}}
       else if(k=='six'){for(let r=0;r<6;r++){win(c,x0+26,34+r*62,w-52,54);if(m[2][r])rdo(c,m[2][r],x0+w/2+14,34+r*62+30)}}
       else if(k=='one'){for(let b=0;b<2;b++){win(c,x0+24,30+b*192,w-48,184);m[2][b].forEach((id,r)=>rdo(c,id,x0+w/2+16,30+b*192+50+r*56))}}
       else if(k=='two'){for(let b=0;b<2;b++){const [nm,ids]=m[2+b],y0=30+b*192;win(c,x0+26,y0,w-52,184);tag(c,nm,x0+w/2,y0+34);ids.forEach((id,q)=>rdo(c,id,x0+w/2+(q%3-1)*82,y0+84+(q/3|0)*62))}}
       if(k!='plate'&&k!='blank'){const on=m.rk;for(let q=0;q<8;q++){c.fillStyle=q==0?(on?'#ff3528':'#5a1512'):'#17181a';c.beginPath();c.arc(x0+w/2+(q-3.5)*(k=='two'?30:22),428,7,0,7);c.fill()}}}
      SC.t.needsUpdate=true};
    // THE KEYS on the sloped band: a cream plate under each module, a key switch for each car (its escutcheon, the key in it -- turned when the car is out of
    // service), the car's number printed under it; the first button at the upright's foot is the module's firemen's recall key
    const UX=[-1,0,0],UY=[0,.6,.8],UZ=[0,.8,-.6],O=[xS1,Y1+2.375,zw-1.667],sp=(a,b,c)=>new T.Vector3(O[0]-a,O[1]+.6*b+.8*c,O[2]+.8*b-.6*c),KEYS=[];
    for(const m of MOD){const k=m[1];if(k!='one'&&k!='two'&&k!='six')continue;const rows=k=='two'?[m[2][1],m[3][1]]:k=='one'?m[2]:[m[2]],n=k=='two'?6:3,pt=k=='two'?.207:.162;
     rows.forEach((ids,r)=>ids.forEach((id,q)=>KEYS.push({id,a:m.u+m[0]/2+(q-(n-1)/2)*pt,b:rows.length==1?.42:r?.27:.6})))}
    const KY=lit('fccKeys3',2048,128,(c,w,h)=>{c.fillStyle='#9a9fa4';c.fillRect(0,0,w,h);for(const m of MOD){const k=m[1];if(k!='two'&&k!='one'&&k!='six')continue;c.fillStyle='#d6d0bf';c.fillRect(m.u*PX+18,6,m[0]*PX-36,116)}
      c.textAlign='center';c.font='bold 11px Arial';for(const q of KEYS){c.fillStyle='#f0ecdf';c.beginPath();c.arc(q.a*PX,128-(q.b-.1565)/.52*128,13,0,7);c.fill();c.fillStyle='#222';c.fillText(q.id.replace('PE ',''),q.a*PX,128-(q.b-.1565)/.52*128+25)}});
    pl(KY,xS1-xS0,.52,(xS0+xS1)/2,Y1+2.625+.004,zw-1.333-.003,PI,TH);
    const KB=dynBoxes(KEYS.length,.02,.075,.05,MS,[UX,UY,UZ]),ESC_=new T.CylinderGeometry(.04,.045,.02,14);scn.add(KB.me);
    const kset=(q,i)=>{const c=carOf(q.id),v=VC[q.id],off=c?!c.gen:v&&v.ins;KB.set(i,q.a,q.b,.045,true,off?PI/2:0)};
    KB.me.position.set(O[0],O[1],O[2]);
    KEYS.forEach((q,i)=>{const e=part(fg,ESC_,MS,0,0,0);e.position.copy(sp(q.a,q.b,.012));e.rotation.x=-.6435;KB.set(i,q.a,q.b,.045,true,0);const p=sp(q.a,q.b,.06);
     INTER.push({p,r:.07,label:()=>{const c=carOf(q.id),v=VC[q.id],off=c?!c.gen:v.ins;return q.id+' key: '+(off?'OUT OF SERVICE -- turn to return it':'IN SERVICE -- turn to take it out of service')},use:()=>{const c=carOf(q.id),v=VC[q.id];if(c)c.gen=!c.gen;else{v.ins=!v.ins;if(!v.ins&&v.stuck&&Math.random()<.15)v.stuck=false}kset(q,i);AUD.click(p)},ok:()=>true})});   /* (round 076b: a stuck car's power cycled -- a small chance it starts) */
    for(const m of MOD){const k=m[1];if(k!='one'&&k!='two'&&k!='six')continue;const G_=k=='two'?m[4]:m[3],xm=xS1-(m.u+m[0]/2),p=V3(xm+3.5*(k=='two'?30:22)/PX,yU+.09,zw-1.03),nm=k=='two'?(m[2][0]==m[3][0]?m[2][0]:m[2][0]+' / '+m[3][0]):k=='one'?'FREIGHT CARS':'J CARS';m.rk=false;
     INTER.push({p,r:.08,label:()=>nm+" firemen's recall: "+(m.rk?'ON -- turn to OFF':'OFF -- turn to ON'),use:()=>{m.rk=!m.rk;AUD.click(p);for(const g of G_){ELEV.recallGroup(g,m.rk);for(const id in VC)if(VC[id].g==g)VC[id].fs=m.rk}},ok:()=>true})}
    // (round 072b) FE 48 / CE 5's hall stations (the lobby's two, the 2nd floor's shared one): a call sends the nearer of the two readout cars there; its lamp
    // stays lit until that car stands at the floor (their doors are not built to open: the cars are readout-only)
    FCC.virt=(st0,IDS)=>{st0.virt=(st,d)=>{const ids=IDS.filter(id=>VC[id]&&VC[id].fl.includes(st.f)&&!VC[id].ins&&!VC[id].fs);if(!ids.length)return false;
      ids.sort((a,b)=>Math.abs(VC[a].fl.indexOf(VC[a].f)-VC[a].fl.indexOf(st.f))-Math.abs(VC[b].fl.indexOf(VC[b].f)-VC[b].fl.indexOf(st.f)));const v=VC[ids[0]];
      if(v.f==st.f&&v.tg==null){v.w=Math.max(v.w,20);return true}st.rings[d].on=true;v.tg=st.f;v.call={st,d};return true}};
    for(const st of HALL)if((st.f==1&&Math.abs(st.z-CZ1)<.2&&(Math.abs(st.x-6.6)<.1||Math.abs(st.x-14.1)<.1))||(st.f==2&&Math.abs(st.x-14.2)<.1))FCC.virt(st,['FE 48','CE 5']);
    FCC.VC=VC;FCC.vstep=vstep;
    // the east return: four more pairs of windows (dark, their labels blank), its keys' plates
    const EC=bas('fccStarterE',1024,360,(c,w,h)=>{c.fillStyle='#9a9fa4';c.fillRect(0,0,w,h);for(let m=0;m<4;m++){const x0=m*256;c.fillStyle='#7f8489';c.fillRect(x0,0,2,h);for(let b=0;b<2;b++){c.fillStyle='#050607';c.fillRect(x0+26,24+b*154,204,148);c.fillStyle='#55575a';c.fillRect(x0+98,38+b*154,60,9);
       for(let q=0;q<6;q++){c.fillStyle='#3a3c3f';c.fillRect(x0+60+(q%3)*68,74+b*154+(q/3|0)*48,8,4)}}for(let q=0;q<8;q++){c.fillStyle='#17181a';c.beginPath();c.arc(x0+128+(q-3.5)*24,344,6,0,7);c.fill()}}});
    pl(EC,zR1-zR0,HU,xw-1.014,yU+HU/2,(zR0+zR1)/2,-PI/2);
    part(fg,bx(.62,.2,.72),BGE,xw-2.3,Y1+2.475,-94.4);part(fg,bx(.6,.1,.2),CRM,xw-2.3,Y1+2.62,-94.62);part(fg,bx(.72,.2,.62),BGE,xS1-1.4,Y1+2.475,zw-2.3);part(fg,bx(.2,.1,.6),CRM,xS1-1.6,Y1+2.62,zw-2.3);part(fg,bx(.72,.2,.62),BGE,xS0+2.2,Y1+2.475,zw-2.3);part(fg,bx(.2,.1,.6),CRM,xS0+2.0,Y1+2.62,zw-2.3)}   /* its telephones (the photographs) */
   // (round 070a, the user: "missing chairs; just have one at elevator starter, then a couple behind the ntc, and one at the regular desk section") swivel chairs:
   // you can sit in them (Shift to stand)
   {const n0=FURN.SEATS.length;FURN.build(1,{items:[['chair',xS0+4.6,zw-4.1,0,{t:'task'}],['chair',XA+8.2,-98.35,0,{t:'task'}],['chair',XA+14.9,-98.35,0,{t:'task'}],['chair',XA+4.7,zc-1.25,0,{t:'task'}]]});FURN.seats(n0)}
   KIT.take(fg)}
  // (round 070a, the user: "add the little desk with the plants by the entrance"; round 071: "you put the desk with plants in the wrong spot and it isn't wide
  // enough" -- his view: the security line's glass barrier in front of the core's west end, between the '110 / 77' and '40 / 9' signs, aimed at the bay between its
  // posts at z -16.7 and -5).  Re-read on the 08:52:03 / 08:52:04 / 08:52:37 frames: a long low white marble box standing against the barrier's WEST side (the
  // barrier's rail runs behind its plants), its south end some 9' short of the '40 / 9' sign; a dark reveal under its top; planted -- three low shrubs toward each
  // end, a blue urn with a round bushy plant in the middle.  MEASURED off the frames against the barrier's 3'-5" rail: 2'-0" high, about 16' long; its depth (2'-5")
  // ASSUMED.  Centred on the bay the user aimed at
  {const x1=-73.15,x0=x1-2.4,zm=-10.85,z0=zm-8,z1=zm+8,xm=(x0+x1)/2,LF=MAT.leafDk||mat('leafDk',0x2f5a2c),LG=mat('leafShrub',0x4a6a3a),URN=mat('urnBlue',0x3d5f9c),SOIL=mat('soil',0x3a2f26),FO=new T.SphereGeometry(1,9,7);
   W.box(x0,z0,x1,z1,Y1,Y1+1.8,MB,{tag:'desk',sub:false});W.box(x0+.04,z0+.04,x1-.04,z1-.04,Y1+1.8,Y1+1.86,M.handleBlack,NP);W.box(x0-.05,z0-.05,x1+.05,z1+.05,Y1+1.86,Y1+2,MB,{tag:'desk',sub:false});skin(x0+.22,z0+.22,x1-.22,z1-.22,Y1+2,Y1+2.02,SOIL);
   for(const e of [-1,1])for(let k=0;k<3;k++){const q=part(g,FO,LG,xm+(hash(k,e+2,1)-.5)*.3,Y1+2.42,zm+e*(3.6+k*1.45));q.scale.set(.72,.46+hash(k,2,e+4)*.1,.74)}
   part(g,lathe([[0,0],[.34,0],[.36,.05],[.2,.16],[.24,.3],[.52,.95],[.6,1.35],[.56,1.6],[.5,1.68],[.46,1.68],[0,1.66]],18),URN,xm,Y1+2.02,zm);
   for(let k=0;k<11;k++){const a=k*2.4,r=k%3?.62:.2,q=part(g,FO,LF,xm+Math.cos(a)*r,Y1+4.35+(k%3)*.55,zm+Math.sin(a)*r);q.scale.setScalar(.62+hash(k,5,1)*.22)}}
  KIT.take(g)}
 // (round 068) the hoistways cut through the core's blocks are lined in concrete, 0.05' inside the cut -- no marble inside a hoistway; open at
 // each lobby entrance of the car (its width + 0.6' a side, up to 1' over its head)
 for(const id of ['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23','FE 50','CE 6'].filter(id=>LIFTS[id])){const s0=LIFTS[id].shaft,q0=[s0[0],s0[1]<-30?-zbOf(LIFTS[id].x)(-1):s0[1],s0[2],s0[3]>30?zbOf(LIFTS[id].x)(1):s0[3]],q=[q0[0]+.06,q0[1]+.06,q0[2]-.06,q0[3]-.06],D=.05,CN=M.concrete;   /* (inset 0.06': clear of the walls the cut meets) */
  const EN=HWD.filter(e=>e.car==id&&e.f<9);
  for(const [x0,z0,x1,z1,ax] of [[q[0],q[1],q[2],q[1]+D,'x'],[q[0],q[3]-D,q[2],q[3],'x'],[q[0],q[1]+D,q[0]+D,q[3]-D,'z'],[q[2]-D,q[1]+D,q[2],q[3]-D,'z']]){
   const ds=EN.filter(e=>ax=='x'?Math.abs(e.n[1])>.5&&Math.abs(e.z-(z0+z1)/2)<2:Math.abs(e.n[0])>.5&&Math.abs(e.x-(x0+x1)/2)<2).sort((a,b)=>a.f-b.f);   /* (round 072b: every entrance on the face -- the user: "FE50 has a wall in it on the 2nd floor": the lining was open at the lobby's only) */
   const a0=ax=='x'?x0:z0,a1=ax=='x'?x1:z1,B=(p0,p1,y0,y1)=>{if(p1-p0>.01&&y1-y0>.01)ax=='x'?W.box(p0,z0,p1,z1,y0,y1,CN,{phys:false,sub:false}):W.box(x0,p0,x1,p1,y0,y1,CN,{phys:false,sub:false})};
   let yc=Y1;for(const door of ds){const u=ax=='x'?door.x:door.z,hw=door.dw/2+.6,yb=FY(door.f),yh=yb+door.dh+1;B(a0,a1,yc,yb);B(a0,u-hw,yb,yh);B(u+hw,a1,yb,yh);yc=yh}B(a0,a1,yc,Y7)}}
 KIT.take(lg);
 // (round 074) the base's two layers of light: the concourse level (its rooms beyond the tower's walls, the carport and West Street's sidewalk) and the plaza
 // level's lobby up to the 7th floor's slab (and the plaza round it); both lit by the sky as well as their fixtures
 LIGHT.layer({name:'concourse level',Y:Y1,H:Y2-Y1,box:[-182,-126,126,126],nl:10,top:21.5,sky:true,auto:true});
 LIGHT.layer({name:'plaza level',Y:Y2,H:FY(7)-Y2,box:[-114,-114,114,114],nl:17,top:FY(7)-Y2-1.2,sky:true,auto:true});
 // phase 3 hooks: every hoistway door built here; the escalators in data/esc.json's form [x centre, dir, lower floor, upper floor, lower working point z, travel]
 let fT=0;const step=dt=>{fT-=dt;if(fT>0)return;fT=.5;if(P.y<FY(7)){FCC.starter&&FCC.starter();FCC.clock&&FCC.clock();FCC.ncc&&FCC.ncc()}};   /* the FCC's live faces (only while you are in the base) */
 // the cans' mesh: a disc's bottom and rim, coloured by its circuit (POWER.hooks)
 const FIXC={ids:[],lit:id=>POWER.live(id)};   /* (round 074: not FIX -- that is the light sources' list, 10_floor.js) */
 {const by=new Map(),NS=12,B=[1,.945,.824];for(const d of FIXD){const k=storeyOf(d[1],d[2]-.03,d[2],d[3]);if(!by.has(k))by.set(k,[]);by.get(k).push(d)}
  for(const [st,L] of by){const P_=new Float32Array(L.length*NS*9*3),C_=new Float32Array(P_.length),rng=[];let o=0;
   for(const [cid,x,y,z,r] of L){const o0=o,y0=y-.015,y1=y+.015;for(let k=0;k<NS;k++){const a=k/NS*2*PI,b=(k+1)/NS*2*PI,ax=x+Math.cos(a)*r,az=z+Math.sin(a)*r,bx_=x+Math.cos(b)*r,bz_=z+Math.sin(b)*r;
      for(const v of [[x,y0,z],[ax,y0,az],[bx_,y0,bz_],[ax,y0,az],[ax,y1,az],[bx_,y1,bz_],[ax,y0,az],[bx_,y1,bz_],[bx_,y0,bz_]]){P_[o++]=v[0];P_[o++]=v[1];P_[o++]=v[2]}}
     rng.push([cid,o0,o]);if(!FIXC.ids.includes(cid))FIXC.ids.push(cid)}
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P_,3));ge.setAttribute('color',new T.BufferAttribute(C_,3));
   const m=MAT.lobFix||(MAT.lobFix=Object.assign(new T.MeshBasicMaterial({vertexColors:true}),{userData:{u:4,key:'lobFix',base:new T.Color(0xffffff)}})),me=new T.Mesh(ge,m);me.userData.st=st;scn.add(me);
   const paint=()=>{for(const [cid,a,b] of rng){const f=POWER.live(cid)?1:.32;for(let i=a;i<b;i+=3){C_[i]=B[0]*f;C_[i+1]=B[1]*f;C_[i+2]=B[2]*f}}ge.attributes.color.needsUpdate=true};paint();POWER.hooks.push(paint)}}
 return{YC1,HOLE,ESC,zEdge,doors:HOIST,rooms:RM,escWell:[EX0,EZ0,EX1,EZ1],step,fcc:FCC,fix:FIXC}})();
