// ---------------------------------------------------------------------------------------------------------------
// THE BASE'S ELECTRICAL -- round 071 (the plan: "071 electrical: Elec. Cl. 'C', Tel. Closet 'C', the panels from the riser / wiring diagrams,
// detailed as 82's closets").  READ FROM (the user's sheets, all re-opened at full resolution this round; docs/phase3_plan.md has the readings):
//   E-AB-1  balcony lighting plan + symbol list (the 1st floor's ceiling: the circuits of the rings under the balcony, the main corridor, the local
//           elevator lobbies; in the service hall the TIME SWITCH MOUNTING BOARD & WIREWAY and the M.C. PUSH BUTTON PANEL on its west wall; in the
//           Elec. closet LP-C1A (N.I.C.) and the existing communication pull box; note 7: LP-C1A's circuits on a remote control switch)
//   E-AB-3  part plan of the 2nd floor, the LIGHTING & POWER RISER DIAGRAM, the LOBBY LIGHTING CONTROL WIRING DIAGRAM, the PUSHBUTTON & TIME SWITCH
//           SCHEDULE
//   E-AB-4  the lighting / distribution panelboard schedules
//   Tower A electrical p. 1 (service level, El 294): "2-3" cond's up to south tel. cl. on elev 310 -- bush & cap 6" inside cl."
// THE SYSTEM (the riser): the existing load center "LCAL" on the service level -> feeder F-LCAL-16 (2 sets 4-350 MCM in 2-3 1/2"C) -> the existing 600A
// 3P 250V unfused disconnect switch on the 2nd floor -> a wiring trough with two 400A 3P 250V switches fused at 300A over it -> (4-350 MCM, 3 1/2"C
// each) DP-2MLA (west) and DP-2MLB (east), fusible distribution panelboards: ckt 1 / 2 200A sw, 125A fuses -> LP-2MLA, LP-2MLB | LP-2MLC, LP-2MLD;
// ckt 3 60A sw, 40A fuses -> LP-2MLE | LP-2MLF; ckt 4 spare.  Each lighting panel (120/208V 3 ph 4 W, surface mounted, main lugs: 225A x 4, 100A x 2)
// is switched whole by a REMOTE CONTROL SWITCH in it (3P-200A / 3P-60A, mechanically held), worked by a momentary ON / OFF pushbutton on the 1st
// floor's panel or by its time switch on the board beside it:  1  LP-2MLA + LP-2MLD   2  LP-2MLB + LP-2MLC   3  LP-2MLE + LP-2MLF   4  LP-C1A (its
// circuits 2, 4, 6: elevator lobby lighting)   5  LP-6MLA + LP-6MLH (H.I.D. lamps)   6  LP-6MLC + LP-6MLF   7  LP-6MLD + LP-6MLG (1000 W quartz)
// 8  LP-6MLB + LP-6MLE (the chandeliers; time switches 8a, 8b and the astronomic 8c).  EMERGENCY: the existing emergency feeder riser -> its cable
// tap box -> the existing 100A 3P 250V switch (70A fuses) -> LPE-2MLA (100A): lobby ltg 1 - 16, 18, 20 through two 8-pole and one 6-pole 25A
// mechanically held relays, elevator lobby ltg 22, 24 through a 2-pole one (mounted below the panel); a 6-pole magnetically held relay (3 N.O. + 3
// N.C.) closes them all when normal power is lost and drops back 2 seconds after it returns.
// WHERE (E-AB-3's part plan, E-AB-1): 2nd floor -- the switches, the trough and LPE-2MLA in a row on the centre hall's west wall at its corridor end
// (north to south: 600A, the two 400A over the trough, a 400A 3P 600V unfused switch N.I.C., LPE-2MLA); the emergency riser, its tap box and the 100A
// switch at column 805 in Elec. Cl. 'C'; LP-2MLE / LP-2MLB / LP-2MLA on the west wall of the west janitorial storage room with DP-2MLA on its south
// wall, LP-2MLF / LP-2MLD / LP-2MLC and DP-2MLB the same in the east building storage room.  1st floor -- the time switch board (painted 3/4"
// plywood, 7'-0" x 3'-0": ten time clocks in two staggered rows, room for two more, a 4" x 4" wireway under them) and the pushbutton panel on the
// service hall's west wall; LP-C1A and the communication pull box in the Elec. closet.
// LIVE: every breaker, switch and fused unit feeds what is drawn after it; a pushbutton (or a time switch's manual lever) throws its panels' remote
// control switches (the handle in the panel moves with it); pull the 600A switch and the lobby goes to its emergency fixtures.
// NOT BUILT (the model has no 6th / 7th floor or service level inside): the 6th floor's panels, transformers and substation feeders (their four
// pushbuttons work the circuits; only the chandeliers are fixtures the lobby has), LCAL itself.
// ASSUMED (the 200 dpi scan does not settle them; said to the user): which wall of the hall the three relay enclosures and the terminal strip cabinet
// hang on (built opposite the panel); every cabinet's size and mounting height; which pushbutton the emergency panel's relays follow (1 or 2 for the
// lobby, 2 for the elevator lobbies); which lobby LP-C1A's "elevator lobby lighting" is (the subgrade elevators' lobby); the time switches' hours
// (none set: the clocks run and their manual levers work -- asked)
// ---------------------------------------------------------------------------------------------------------------
const LELEC=(()=>{const M=MAT,Y1=8,Y2=30,F=M.panelGray,{run,plate}=ELEC,add=POWER.add,PAN=[],LEV=[],C=POWER.C;
 // the cabinets' own meshes (doors, handles, plates -- some 200 draw calls in all) are drawn only from near by on their own floor: Z[k] = a room's pieces
 const Z={h2:[[-.5,Y2,2]],e2:[[7.5,Y2,5]],jw:[[-53,Y2,2]],be:[[53.5,Y2,2]],s1:[[-1,Y1,0]],e1:[[7.75,Y1,5]]};let ZK='h2';
 const zadd=o=>{Z[ZK].push(o.g||o);return o},fusedSwitch=o=>zadd(ELEC.fusedSwitch(o)),tscCab=o=>zadd(ELEC.tscCab(o));
 const NAME=k=>(k[2]=='e'?'LPE-':'LP-')+k.slice(k[2]=='e'?3:2).toUpperCase();
 // ---- the circuits (E-AB-3 riser, E-AB-4 schedules)
 add('lcal','LOAD CENTER "LCAL" (SERVICE LEVEL)',null,Y1);add('f2sw600','EXIST. 600A 3P 250V UNF. DISC. SW (F-LCAL-16)','lcal',Y1);
 add('f2sw400a','400A 3P 250V DISC. SW, 300A FUSES (DP-2MLA)','f2sw600',Y1);add('f2sw400b','400A 3P 250V DISC. SW, 300A FUSES (DP-2MLB)','f2sw600',Y1);
 add('f2sw400n','EXIST. 400A 3P 600V UNF. DISC. SW (N.I.C.)',null,Y1);
 const SVC={lp2mla:[36,225,200,'a',1,1,[[1,28,'LOBBY LTG']]],lp2mlb:[36,225,200,'a',2,2,[[1,22,'LOBBY LTG'],[23,28,'ELEV LOBBY LTG'],[29,30,'FUTURE']]],lp2mle:[12,100,60,'a',3,3,[[1,1,'LOBBY LTG'],[3,7,'LOBBY LTG']]],
  lp2mlc:[42,225,200,'b',1,2,[[1,22,'LOBBY LTG'],[23,28,'ELEV LOBBY LTG'],[29,30,'FUTURE'],[33,35,'LOBBY LTG']]],lp2mld:[36,225,200,'b',2,1,[[1,29,'LOBBY LTG']]],lp2mlf:[12,100,60,'b',3,3,[[1,1,'LOBBY LTG'],[3,7,'LOBBY LTG']]]};
 const lbl=(sv,i)=>{const q=sv.find(v=>i>=v[0]&&i<=v[1]);return q?q[2]:'SPARE'},BR={};
 for(const k in SVC){const [n,amp,rc,dp,ck,pb,sv]=SVC[k],did='dp2ml'+dp+':'+ck;add(did,'F-2ML'+dp.toUpperCase()+'-'+ck+'  '+NAME(k),'f2sw400'+dp,Y1);
  add('rc:'+k,'R.C. SW 3P-'+rc+'A (PUSHBUTTON '+pb+')',did,Y1);BR[k]=[];for(let i=1;i<=n;i++)BR[k].push({id:add(k+':'+i,lbl(sv,i),'rc:'+k,Y1),label:lbl(sv,i)})}
 add('dp2mla:4','SPARE','f2sw400a',Y1);add('dp2mlb:4','SPARE','f2sw400b',Y1);
 add('emr','EXIST. EMERGENCY FEEDER RISER',null,Y1);add('f2sw100','EXIST. 100A 3P 250V DISC. SW, 70A FUSES','emr',Y1);add('lpe2mla','LPE-2MLA','f2sw100',Y1);
 for(const [k,l] of [['r1','2 - 8P 25A MECH. HELD RELAYS'],['r2','6P 25A MECH. HELD RELAY'],['r3','2P 25A MECH. HELD RELAY']])add('lpe:'+k,l,'lpe2mla',Y1);
 /* (round 072c, the user: "aren't stairs and exit signs on emergency panels") the base's stair lights and exit signs on the sheet's spares, unswitched: ASSUMED */
 const ESP={};   /* (round 073: the base's stairs and exit signs are on the sheets' emergency panels -- ERPC-4A / ERPC-SL5A, E-A-94; 17 - 23 are spares again) */
 BR.lpe2mla=[];for(let i=1;i<=24;i++){const sp=[17,19,21,23].includes(i),el=i==22||i==24,l=ESP[i]||(sp?'SPARE':el?'ELEV LOBBY LTG':'LOBBY LTG');
  BR.lpe2mla.push({id:add('lpe2mla:'+i,l,sp?'lpe2mla':el?'lpe:r3':[6,8,13,15].includes(i)?'lpe:r2':'lpe:r1',Y1),label:l})}
 add('lpc1a','LP-C1A 277/480V (EXIST.)',null,Y1);add('rc:lpc1a','R.C. SW 3P 30A 600V (PUSHBUTTON 4)','lpc1a',Y1);
 BR.lpc1a=[1,2,3,4,5,6].map(i=>{const l=i==1?'SERVICE HALL / SERVICE RM LTG':i==3?'CARPORT CANOPY LTG':i==5?'ENTRANCE VESTIBULE LTG':'ELEV LOBBY LTG';   /* (round 072, the user: the canopy's and the vestibule's lights -- both later than the sheets -- on the 1st floor's panel: the two spares) */return{id:add('lpc1a:'+i,l,i%2?'lpc1a':'rc:lpc1a',Y1),label:l}});
 add('ss7l','SUBSTATION SWBDS "SN-7L" / "SS-7L" (7TH FL)',null,Y1);
 for(const [k,l] of [['hid','LP-6MLA / LP-6MLH  LOBBY LTG H.I.D. LAMPS'],['qa','LP-6MLC / LP-6MLF  LOBBY LTG 1000W QTZ'],['qb','LP-6MLD / LP-6MLG  LOBBY LTG 1000W QTZ'],['ch','LP-6MLB / LP-6MLE  LOBBY LTG CHANDELIERS']])add('rc6:'+k,l,'ss7l',Y1);
 add('lobChand','LOBBY LTG CHANDELIERS','rc6:ch',Y1);
 // the pushbutton / time switch schedule (E-AB-3): what each one throws
 const PBS=[null,['rc:lp2mla','rc:lp2mld'],['rc:lp2mlb','rc:lp2mlc'],['rc:lp2mle','rc:lp2mlf'],['rc:lpc1a'],['rc6:hid'],['rc6:qa'],['rc6:qb'],['rc6:ch']],
  PBL=['','LP-2MLA\nLP-2MLD','LP-2MLB\nLP-2MLC','LP-2MLE\nLP-2MLF','LP-C1A','LP-6MLA\nLP-6MLH','LP-6MLC\nLP-6MLF','LP-6MLD\nLP-6MLG','LP-6MLB\nLP-6MLE'];
 const sync=()=>{for(const p of PAN)p.sync();for(const l of LEV)l()},isOn=n=>C[PBS[n][0]].on;
 const press=(n,on,p)=>{for(const id of PBS[n])C[id].on=on;sync();POWER.refresh();LIGHT.circuits();if(p)AUD.breaker(true,p)};
 // ---- a plain steel enclosure with a screwed cover and a nameplate (relays, pull boxes, the tap box)
 function encl(o){const g=grp(o.x,o.y,o.z,o.n),w=o.w,h=o.h,d=o.d||.5;W.addPhys(o.x+o.n[0]*d/2,o.z+o.n[1]*d/2,w/2,d/2,Math.atan2(o.n[0],o.n[1]),o.y,o.y+h,'panel');
  part(g,xt(rrect(w,h,.03),d-.03,.01),F,0,h/2,(d-.03)/2);lbox(g,w-.05,h-.05,.02,0,h/2,d-.02,F);
  for(const sx of [-1,1])for(const sy of [-1,1])part(g,new T.CylinderGeometry(.02,.02,.014,8),M.steel,sx*(w/2-.07),h/2+sy*(h/2-.07),d-.006,PI/2);
  if(o.name){const ph=Math.min(h*.42,.11*o.name.split('\n').length+.04);lbox(g,w*.82,ph,.006,0,h*.62,d-.007,plate('np:'+o.name,o.name,'#16171a','#f1efe6',w*.82,ph))}
  KIT.take(g)}
 // ---- a fusible distribution panelboard (E-AB-4's schedule): the units two across, each a door with its circuit's plate and an operating handle
 function dpanel(o){const g=grp(o.x,o.y,o.z,o.n),w=o.w,h=o.h,d=o.d,s=new T.Group();g.add(s);
  W.addPhys(o.x+o.n[0]*d/2,o.z+o.n[1]*d/2,w/2,d/2,Math.atan2(o.n[0],o.n[1]),o.y,o.y+h,'panel');
  part(s,xt(rrect(w,h,.04),d-.04,.012),F,0,h/2,(d-.04)/2);lbox(s,w-.1,h-.1,.02,0,h/2,d-.03,F);
  lbox(s,w*.7,.26,.006,0,h-.28,d-.017,plate('np:'+o.name,o.name+'\n120/208V - 3PH, 4W','#ece8dc','#111',w*.7,.26));
  const uw=w/2-.13;g.updateMatrixWorld(true);const N=nOf(g),wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(g.matrixWorld);
  o.units.forEach((u,i)=>{const big=u.sw>=200,uh=big?1.3:.9,x=(i%2?1:-1)*(uw/2+.035),y=h-.55-(i>1?1.4:0)-uh/2,nm=o.name+' ckt '+(i+1)+(u.f?' ('+u.f+', '+u.to+')':' (spare)');
   lbox(s,uw,uh,.03,x,y,d-.005,F);lbox(s,uw-.02,.012,.004,x,y-uh/2+.006,d+.012,M.handleBlack);
   const ph=uh*.36;lbox(s,uw*.9,ph,.006,x,y+uh*.26,d+.013,plate('dpu:'+o.name+i,(i+1)+'   '+(u.f||'SPARE')+'\n'+(u.to||'-')+'\n'+u.sw+'A 3P   '+u.fz+'A FUSES','#ece8dc','#111',uw*.9,ph));
   lbox(s,.09,uh*.42,.008,x,y-uh*.2,d+.014,M.handleBlack);                                                              // the handle's slot
   const hd=lbox(g,.065,.16,.09,x,y-uh*.2,d+.055,M.handleRed||M.faRed),set=()=>{hd.position.y=y-uh*.2+(C[u.id].on?1:-1)*uh*.1};set();LEV.push(set);
   const at=wp(x,y-uh*.2,d+.06);INTER.push({p:at,r:.15,n:N,label:()=>'switch '+(C[u.id].on?'off ':'on ')+nm,use:()=>{POWER.toggle(u.id);set();AUD.throwSw(C[u.id].on,at)},ok:()=>true})});
  KIT.compact(s);return zadd(g)}
 const lp=(k,x,z,n,y,w,h)=>PAN.push(zadd(panel({x,z,n,y,w,h,name:NAME(k),main:{id:'rc:'+k,label:C['rc:'+k].label},br:BR[k]})));

 // ================= THE 2ND FLOOR =================
 // ---- the centre hall's west wall (x -3.7), north to south (E-AB-3's part plan: the row measures 10'-8" back from the corridor wall)
 {const xw=-3.7,n=[1,0];
  fusedSwitch({x:xw,z:-2.85,n,y:Y2+1.7,w:2.0,h:3.8,d:.95,id:'f2sw600',name:'F-LCAL-16\n600A 3P 250V',warn:'UNFUSED'});
  for(const dz of [-.3,.3])run([[xw+.48,Y2,-2.85+dz],[xw+.48,Y2+1.7,-2.85+dz]],.167);                                    // F-LCAL-16: 2 - 3 1/2"C up from the service level
  {const g=grp(xw,Y2,.675,n);lbox(g,4.45,.67,.67,0,2.435,.335,F);lbox(g,4.41,.63,.012,0,2.435,.676,F);for(let k=0;k<6;k++)for(const sy of [-1,1])part(g,new T.CylinderGeometry(.018,.018,.012,8),M.steel,-2.0+k*.8,2.435+sy*.27,.684,PI/2);
   lbox(g,1.1,.14,.006,0,2.435,.686,plate('np:WIRING TROUGH','WIRING TROUGH','#16171a','#f1efe6',1.1,.14));KIT.take(g);W.addPhys(xw+.335,.675,2.225,.335,PI/2,Y2+2.1,Y2+2.77,'panel')}   // the wiring trough (note 2)
  for(const dy of [2.27,2.6])run([[xw+.34,Y2+dy,-1.86],[xw+.34,Y2+dy,-1.55]],.16);                                       // 2 sets, 2 - 3 1/2"C: the 600A switch -> the trough
  for(const [k,z,dx,yc] of [['a',-.45,.55,9.2],['b',1.75,.55,8.75]]){fusedSwitch({x:xw,z,n,y:Y2+3.0,w:1.7,h:3.2,d:.9,id:'f2sw400'+k,name:'DP-2ML'+k.toUpperCase()+'\n400A 3P 250V',warn:'300A FUSES'});
   run([[xw+.45,Y2+2.77,z],[xw+.45,Y2+3.0,z]],.15);run([[xw+dx,Y2+6.2,z],[xw+dx,Y2+yc,z],[xw+dx,Y2+yc,6.75]],.167)}     // each: a nipple from the trough; 4-350 MCM in 3 1/2"C up and out along the corridor to its DP
  fusedSwitch({x:xw,z:3.8,n,y:Y2+2.4,w:1.7,h:3.2,d:.85,id:'f2sw400n',name:'EXISTING\n400A 3P 600V',warn:'UNFUSED'});
  run([[xw+.4,Y2,3.8],[xw+.4,Y2+2.4,3.8]],.146);run([[xw+.4,Y2+5.6,3.8],[xw+.4,Y2+8.3,3.8],[xw,Y2+8.3,3.8]],.146);
  PAN.push(zadd(panel({x:xw,z:5.75,n,y:Y2+3.35,w:1.67,h:2.9,name:'LPE-2MLA',nomain:true,main:{label:'MAIN LUGS 100A  120/208V 3PH 4W'},br:BR.lpe2mla})));
  encl({x:xw,z:5.75,n,y:Y2+2.05,w:.85,h:1.05,d:.45,name:'2P 25A RELAY\nCKTS 22, 24'});run([[xw+.25,Y2+3.1,5.75],[xw+.25,Y2+3.35,5.75]],.05);   // "mounted below emerg. panel LPE-2MLA"
  // the emergency feed: 4#4 + 1#10 GRD in 1 1/2"C from the 100A switch in Elec. Cl. 'C', across at the ceiling and down into the panel
  run([[5.3,Y2+5.2,5.25],[5.3,Y2+9.7,5.25],[5.3,Y2+9.7,5.75],[xw+.25,Y2+9.7,5.75],[xw+.25,Y2+6.25,5.75]],.08)}
 // ---- the hall's east wall (x 2.8), opposite the panel: the relays "mounted adjacent to emerg. panel LPE-2MLA" and the terminal strip cabinet
 {const xe=2.8,n=[-1,0],yb=Y2+3.5;
  encl({x:xe,z:2.75,n,y:yb,w:.95,h:1.3,d:.5,name:'6P 25A MAG. HELD\nTRANSFER RELAY\n2 SEC. OFF TIME'});encl({x:xe,z:3.85,n,y:yb,w:.95,h:1.3,d:.5,name:'6P 25A RELAY\nCKTS 6, 8, 13, 15'});
  encl({x:xe,z:5.05,n,y:yb,w:1.25,h:1.6,d:.5,name:'2 - 8P 25A RELAYS\nCKTS 1-5, 7, 9-12,\n14, 16, 18, 20'});tscCab({x:xe,z:6.18,n,y:Y2+3.4,w:.85,h:1.7});
  for(const [z,y0] of [[2.75,yb+1.3],[3.85,yb+1.3],[5.05,yb+1.6],[6.18,Y2+5.1]])run([[xe-.25,y0,z],[xe-.25,Y2+5.75,z]],.05);
  run([[xe-.25,Y2+5.75,2.75],[xe-.25,Y2+5.75,6.18]],.055);run([[xe-.25,Y2+5.75,5.55],[xe-.25,Y2+9.45,5.55],[-3.7+.25,Y2+9.45,5.55],[-3.7+.25,Y2+6.25,5.55]],.055)}   // 18#12 in 1 1/4"C to the panel
 // ---- Elec. Cl. 'C' (x 5 .. 10.5): the existing emergency feeder riser at column 805, its cable tap box, the 100A switch
 {const xw=5,n=[1,0];ZK='e2';run([[5.33,Y2,3.35],[5.33,Y2+10,3.35]],.19);W.addPhys(5.33,3.35,.2,.2,0,Y2,Y2+10,'riser');
  encl({x:xw,z:3.52,n,y:Y2+6.0,w:1.3,h:1.3,d:.62,name:'EXIST. CABLE TAP BOX\nEMERG. FEEDER RISER'});
  fusedSwitch({x:xw,z:5.0,n,y:Y2+3.3,w:1.1,h:1.9,d:.55,id:'f2sw100',name:'LPE-2MLA\n100A 3P 250V',warn:'70A FUSES'});
  run([[5.3,Y2+6.6,4.17],[5.3,Y2+6.6,4.8],[5.3,Y2+5.2,4.8]],.08)}
 // ---- the west janitorial storage room (x -58 .. -48.58): LP-2MLE / LP-2MLB / LP-2MLA on its west wall, DP-2MLA on the south wall; the east
 //      building storage room (x 48.92 .. 58.33) the same, opposite hand: LP-2MLF / LP-2MLD / LP-2MLC, DP-2MLB
 for(const [sd,xw,ks,dp] of [[1,-58,['lp2mle','lp2mlb','lp2mla'],'a'],[-1,58.33,['lp2mlf','lp2mld','lp2mlc'],'b']]){ZK=sd>0?'jw':'be';const n=[sd,0],xd=xw+sd*1.8,U=k=>({id:'dp2ml'+dp+':'+SVC[k][4],f:'F-2ML'+dp.toUpperCase()+'-'+SVC[k][4],to:NAME(k),sw:SVC[k][2]==200?200:60,fz:SVC[k][2]==200?125:40});
  const top=[];ks.forEach((k,i)=>{const nb=SVC[k][0],w=nb>12?2:1.67,h=nb>40?4.9:nb>12?4.4:2.7,y=Y2+(nb>40?1.9:nb>12?2.2:3.4),z=[-.2,1.95,4.15][i];   /* (LP-2MLA's door opens clear of the DP) */lp(k,xw,z,n,y,w,h);top.push([z,y+h,nb>12?.1:.065])});
  const un=dp=='a'?[U('lp2mla'),U('lp2mlb'),U('lp2mle')]:[U('lp2mlc'),U('lp2mld'),U('lp2mlf')];un.push({id:'dp2ml'+dp+':4',sw:60,fz:40});
  dpanel({x:xd,z:6.75,n:[0,-1],y:Y2+1.6,w:2.2,h:4.4,d:.85,name:'DP-2ML'+dp.toUpperCase(),units:un});
  // the feeders (E-AB-4: 4#1 + 1#8 GRD in 2"C; 4#8 + 1#12 GRD in 1 1/4"C): up from each panel, along the wall and over into the DP's top; the DP's own
  // 3 1/2"C down from the corridor's ceiling
  top.forEach(([z,yt,r],i)=>{const yk=Y2+8.3-i*.42,xk=xd+sd*(.7-i*.7);run([[xw+sd*.25,yt,z],[xw+sd*.25,yk,z],[xw+sd*.25,yk,6.2],[xk,yk,6.2],[xk,Y2+6.0,6.2]],r)});
  run([[xd,Y2+6.0,6.52],[xd,Y2+10,6.52]],.167)}

 // ================= THE 1ST FLOOR =================
 // ---- the service hall's west wall (x -4.2): the time switch mounting board and the pushbutton panel
 {ZK='s1';const xw=-4.2,n=[1,0],zc=-.9,S=grp(xw,Y1,zc,n),G=zadd(grp(xw,Y1,zc,n)),BD=mat('tsBoard',0x8e958c),bz=.0625;G.updateMatrixWorld(true);
  const N=nOf(G),wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(G.matrixWorld);
  lbox(S,7,3,bz,0,5,bz/2,BD);const BF=[];lbox(S,7,.33,.33,0,3.25,.165,F);lbox(S,6.96,.29,.012,0,3.25,.336,F);for(let k=0;k<8;k++)part(S,new T.CylinderGeometry(.018,.018,.012,8),M.steel,-3.2+k*.914,3.25,.344,PI/2);   // the board; the 4" x 4" wireway
  W.addPhys(xw+.17,zc,3.5,.17,PI/2,Y1+3.05,Y1+6.5,'panel');
  // the dials: a 7-day calendar dial (it turns once a week) and the astronomic one's 24-hour dial
  const dial=(key,seg,txt)=>texMat(key,canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#e9d98a';c.beginPath();c.arc(64,64,62,0,7);c.fill();c.strokeStyle='#3a3320';c.lineWidth=1.5;c.fillStyle='#2a2516';c.font='bold 9px Arial';c.textAlign='center';c.textBaseline='middle';
    for(let k=0;k<seg;k++){const a=k/seg*2*PI;c.beginPath();c.moveTo(64+Math.sin(a)*36,64-Math.cos(a)*36);c.lineTo(64+Math.sin(a)*62,64-Math.cos(a)*62);c.stroke();const b=(k+.5)/seg*2*PI;c.fillText(txt[k],64+Math.sin(b)*49,64-Math.cos(b)*49)}
    for(let k=0;k<seg*(seg>7?1:8);k++){const a=k/(seg*(seg>7?1:8))*2*PI;c.beginPath();c.moveTo(64+Math.sin(a)*57,64-Math.cos(a)*57);c.lineTo(64+Math.sin(a)*62,64-Math.cos(a)*62);c.stroke()}
    c.fillStyle='#8f8a78';c.beginPath();c.arc(64,64,34,0,7);c.fill();c.fillStyle='#2a2516';c.beginPath();c.arc(64,64,5,0,7);c.fill()})),
   D7=dial('tsDial7',7,['SUN','MON','TUE','WED','THU','FRI','SAT']),DA=dial('tsDialA',12,['12','2','4','6','8','10','12','2','4','6','8','10']),DIALS=[];
  const LVB=dynBoxes(10,.04,.08,.03,M.handleBlack);G.add(LVB.me);
  const CW=.44,CH=.64,CD=.27,TS=[[1,1],[2,2],[3,3],[4,4],[5,5],[6,6],[7,7],[8,'8a'],[8,'8b'],[8,'8c']];
  TS.forEach(([pb,tag],i)=>{const up=i%2==1,x=up?-2.45+((i-1)/2)*1.1:-3.0+(i/2)*1.1,y=up?5.72:4.45,astro=tag=='8c',zf=bz+CD-.08;   /* (the diagram: 1, 3, 5, 7, 8b below; 2, 4, 6, 8a, 8c above; #1 at the left) */
   lbox(S,CW,CH,CD-.08,x,y,bz+(CD-.08)/2,F);lbox(S,CW-.06,CH-.06,.008,x,y,zf+.004,M.faInside||M.handleBlack);                      // the case; its inside
   for(const [w_,h_,dx,dy] of [[CW,.014,0,CH/2-.007],[CW,.014,0,-CH/2+.007],[.014,CH-.028,-CW/2+.007,0],[.014,CH-.028,CW/2-.007,0]])lbox(S,w_,h_,.068,x+dx,y+dy,zf+.034,F);   // its rim
   lbox(S,.02,.07,.006,x-.03,y+.245,zf+.013,M.handleRed||M.faRed);lbox(S,.09,.2,.006,x+.13,y-.2,zf+.011,plate('tsOnOff','ON\n\nOFF','#141414','#f4f4f4',.09,.2));
   BF.push([x,y,String(tag),(astro?'ASTRONOMIC  ':'T.S. ')+tag,PBL[pb].replace('\n','  ')]);                                        // its number (the schedule's hexagon) and its nameplate (note 6: the panels it controls) -- printed on the board's face below
   part(S,new T.CylinderGeometry(.035,.035,y-CH/2-3.415,8),M.conduit,x,(y-CH/2+3.415)/2,bz+.13);                                 // its nipple down to the wireway
   const dm=new T.Mesh(new T.CircleGeometry(.15,28),astro?DA:D7);dm.position.set(x-.03,y+.05,zf+.012);G.add(dm);DIALS.push({m:dm,astro});
   const set=()=>LVB.set(i,x+.13,y-.2+(isOn(pb)?.05:-.05),zf+.03,true);set();LEV.push(set);
   const dg=new T.Group();dg.position.set(x-CW/2,y,bz+CD-.012);G.add(dg);lbox(dg,CW,CH,.012,CW/2,0,.006,F);lbox(dg,.04,.12,.02,CW-.07,0,.022,F);
   lbox(dg,.24,.08,.006,CW/2,CH/2-.1,.015,plate('tsDoor'+(astro?'A':'7'),astro?'ASTRONOMIC DIAL':'7 DAY CALENDAR','#ece8dc','#111',.24,.08));
   KIT.compact(dg);
   const st={a:0,t:0},nm='time switch '+tag+' ('+PBL[pb].replace('\n',', ')+')';ELEC.anims.push({step:dt=>{if(st.a!=st.t){st.a=st.a<st.t?Math.min(st.t,st.a+dt*3):Math.max(st.t,st.a-dt*3);dg.rotation.y=-st.a}}});
   INTER.push({p:wp(x,y,bz+CD+.03),r:.26,n:N,label:()=>'open '+nm,use:()=>{st.t=1.9;AUD.click(wp(x,y,bz+CD))},ok:()=>st.a<.2});
   INTER.push({p:wp(x-CW/2-.22,y,bz+CD+.3),r:.2,n:N,label:()=>'close '+nm,use:()=>{st.t=0;AUD.click(wp(x,y,bz+CD))},ok:()=>st.a>1.5});
   INTER.push({p:wp(x+.13,y-.2,zf+.04),r:.07,n:N,label:()=>nm+': manual '+(isOn(pb)?'OFF':'ON'),use:()=>press(pb,!isOn(pb),wp(x,y,bz+CD)),ok:()=>st.a>1.5})});
  lbox(S,7,3,.004,0,5,bz+.002,texMat('tsBoardFace',canvasTex(1792,768,(c,w,h)=>{c.fillStyle='#8e958c';c.fillRect(0,0,w,h);const X=v=>(v+3.5)*256,Y=v=>(6.5-v)*256;c.textAlign='center';c.textBaseline='middle';
    for(const [x,y,tag,l1,l2] of BF){c.fillStyle='#f1efe6';c.beginPath();for(let k=0;k<6;k++){const a=k*PI/3;c.lineTo(X(x-.33)+Math.cos(a)*24,Y(y+.2)+Math.sin(a)*24)}c.fill();c.fillStyle='#111';c.font='bold 22px Arial';c.fillText(tag,X(x-.33),Y(y+.2)+1);
     c.fillStyle='#16171a';c.fillRect(X(x-.27),Y(y+CH/2+.23),X(.54)-X(0),Y(0)-Y(.2));c.fillStyle='#f1efe6';c.font='bold 17px Arial';c.fillText(l1,X(x),Y(y+CH/2+.18));c.font='bold 15px Arial';c.fillText(l2,X(x),Y(y+CH/2+.08))}})));
  // the pushbutton panel (the control diagram: eight momentary ON / OFF stations; note 6: nameplates with the panels each controls), its splice box, the conduits
  const px=-6.1,PW=1.7,PH=1.0,PD=.3,py=4.55;lbox(S,PW,PH,PD-.02,px,py,(PD-.02)/2,F);W.addPhys(xw+.15,zc-px,PW/2,.15,PI/2,Y1+py-PH/2,Y1+py+PH/2,'panel');
  lbox(S,PW-.04,PH-.04,.02,px,py,PD-.01,texMat('pbFace',canvasTex(1024,600,(c,w,h)=>{c.fillStyle='#b9bcbe';c.fillRect(0,0,w,h);c.strokeStyle='#6d7174';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#16171a';c.fillRect(250,26,524,60);
    c.fillStyle='#f1efe6';c.textAlign='center';c.textBaseline='middle';c.font='bold 38px Arial';c.fillText('LOBBY LIGHTING CONTROL',w/2,58);
    for(let k=0;k<8;k++){const x=w/2+(k-3.5)*120;c.fillStyle='#16171a';c.font='bold 30px Arial';c.fillText('ON',x,150);c.fillText('OFF',x,418);
     c.fillStyle='#16171a';c.fillRect(x-54,452,108,120);c.fillStyle='#f1efe6';c.font='bold 30px Arial';c.fillText(String(k+1),x,474);c.font='bold 19px Arial';PBL[k+1].split('\n').forEach((t,i)=>c.fillText(t,x,510+i*26))}})));
  for(let k=0;k<8;k++)for(const on of [1,0]){const x=px+(k-3.5)*(PW-.04)/1024*120,y=py+(on?.105:-.105),at=wp(x,y,PD+.03);part(S,new T.CylinderGeometry(.036,.036,.04,14),on?M.handleBlack:(M.handleRed||M.faRed),x,y,PD+.012,PI/2);
   INTER.push({p:at,r:.05,n:N,label:()=>'lobby lighting pushbutton '+(k+1)+' ('+PBL[k+1].replace('\n',', ')+'): '+(on?'ON':'OFF'),use:()=>press(k+1,!!on,at),ok:()=>true})}
  lbox(S,1.0,1.0,.4,-4.25,3.6,.2,F);lbox(S,.96,.96,.012,-4.25,3.6,.406,F);lbox(S,.6,.12,.006,-4.25,3.6,.415,plate('np:SPLICE BOX','SPLICE BOX','#16171a','#f1efe6',.6,.12));W.addPhys(xw+.2,zc+4.25,.5,.2,PI/2,Y1+3.1,Y1+4.1,'panel');
  KIT.take(S);
  const Wz=x=>zc-x;run([[xw+.15,Y1+py,Wz(px+PW/2)],[xw+.15,Y1+py,Wz(-4.25)],[xw+.15,Y1+4.1,Wz(-4.25)]],.065);              // 17#14 in 1 1/4"C: the pushbuttons -> the splice box
  run([[xw+.2,Y1+3.4,Wz(-3.75)],[xw+.2,Y1+3.4,Wz(-3.5)]],.07);run([[xw+.3,Y1+4.1,Wz(-4.55)],[xw+.3,Y1+9,Wz(-4.55)]],.08);   // -> the wireway; 26#14 in 1 1/2"C up to the 2nd floor's terminal strip cabinet
  ELEC.anims.push({step:dt=>{
   if(P.y<Y1+14&&Math.abs(P.x)<12&&P.z>-16&&P.z<9)for(const d of DIALS)d.m.rotation.z=-(d.astro?clk/86400:(clk/86400+2)/7)*2*PI}})}   // (the 11th was a Tuesday)
 // ---- the Elec. closet (x 5 .. 10.5, z 2.8 .. 7.4): LP-C1A on its north wall (E-AB-1: existing, N.I.C.; note 7: circuits 2, 4, 6 on a 3P 30A 600V
 //      remote control switch added in the panel), the existing communication pull box, the emergency riser passing up at column 805
 ZK='e1';PAN.push(zadd(panel({x:7.75,z:2.82,n:[0,1],y:Y1+3,w:2,h:3.4,name:'LP-C1A',main:{id:'lpc1a',label:'MAIN 277/480V 3PH 4W'},br:BR.lpc1a})));
 encl({x:10.5,z:3.55,n:[-1,0],y:Y1+5.2,w:1.2,h:1.2,d:.5,name:'FIRE COMMUNICATION\nSYSTEM PULL BOX'});
 run([[5.33,Y1,3.35],[5.33,Y1+9,3.35]],.19);W.addPhys(5.33,3.35,.2,.2,0,Y1,Y1+9,'riser');
 run([[8.3,Y1+6.4,2.82+.25],[8.3,Y1+9,2.82+.25]],.075);                                                                    // 4#8 in 1 1/4"C: LP-C1A-2, 4, 6 out to the elevator lobby
 // ================= TEL. CLOSET 'C' (both floors; the south closet) =================
 // as the upper floors' telephone closets (14_toilets.js telCloset: the plywood backboard with its 66 blocks, the swing rack, the riser sleeves and
 // cables, the ladder rack); on the 1st floor also the two 3" conduits from the service level, bushed and capped 6" above the floor (service level
 // sheet).  ASSUMED: where in the closet the two stubs stand
 telCloset(Y1,[-3.95,23.55,3.45,30.25]);telCloset(Y2,[-3.95,23.5,3.45,30.25]);
 {const g=grp(0,Y1,0);for(const x of [-3.15,-2.6]){part(g,new T.CylinderGeometry(.146,.146,.5,14),M.conduit,x,.25,29.45);part(g,new T.CylinderGeometry(.175,.175,.07,14),M.conduit,x,.5,29.45);part(g,new T.CylinderGeometry(.19,.19,.05,14),M.steel,x,.44,29.45)}KIT.take(g);W.addPhys(-2.875,29.45,.47,.2,0,Y1,Y1+.55,'riser')}
 // ---- the emergency panel's relays (the control diagram): closed with the lobby's lighting; closed by the transfer relay while normal power is off
 //      and for 2 seconds after it returns
 let tN=10,acc=0;
 ELEC.anims.push({step:dt=>{acc+=dt;if(acc<.2)return;for(const k in Z){const L=Z[k],c=L[0],v=Math.abs(P.y-c[1])<14&&Math.hypot(P.x-c[0],P.z-c[2])<42;for(let i=1;i<L.length;i++)if(L[i].visible!==v)L[i].visible=v}
  const norm=POWER.fed('f2sw600');tN=norm?tN+acc:0;acc=0;
  const lob=['lp2mla','lp2mld','lp2mlb','lp2mlc'].some(k=>C['rc:'+k].on),el=C['rc:lp2mlb'].on||C['rc:lp2mlc'].on,xf=!norm||tN<2,want=[xf||lob,xf||lob,xf||el];let ch=false;
  ['r1','r2','r3'].forEach((k,i)=>{if(C['lpe:'+k].on!=want[i]){C['lpe:'+k].on=want[i];ch=true}});if(ch){POWER.refresh();LIGHT.circuits()}}});
 POWER.refresh();
 return{press,isOn,sync,PBS,BR,SVC}})();
