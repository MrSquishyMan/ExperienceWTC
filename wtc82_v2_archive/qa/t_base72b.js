// round 072b: the base's stairs (B lobby -> 2nd and on, C and A from the 2nd floor up), their signs / doors / pull stations; the 2nd floor's fixes
// (FE 50's entrance open, its call station on the paint, FE 48 / CE 5's shared station, the louvered closet / toilet doors, the tel closet's door)
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok ':'FAIL ')+m);try{
 const Y1=8,Y2=30,go=pts=>{for(const [x,z] of pts){if(!q.tm(x,z))return 'stuck near '+x+','+z+' at '+JSON.stringify(q.state())}return 'ok'},y=()=>q.state().y;
 ok(typeof BSTAIRS!='undefined'&&BSTAIRS.S.length==6,'the base\'s stairs are built: B, C, A, cellar stair #3 and K-1 / J-4\'s first flights (round 073)');
 ok(BSTAIRS.doors.length==6,'a door each: cellar #3 and J-4 at B1; B at 1 and 2, C and A at 2 -- K-1 opens off its hall with no door (the user\'s marked-up plan, round 073b) ('+BSTAIRS.doors.map(d=>d.id+d.f).join(' ')+')');
 for(const d of BSTAIRS.doors){let n=0;d.door.body.traverse(o=>{if(o.material===MAT['plaque:'+d.id]||o.material===MAT['sign:RE-ENTRYRE-ENTRY ON THIS FLOORnull'])n++});ok(n==2,'stair '+d.id+' fl '+d.f+': the re-entry sign and the plaque on its leaf')}
 // walk them (the doors shut first: the walk through every doorway leaves them open)
 for(const d of DOORS)if(d.y0<Y2+1){d.tgt=0;d.ang=0;leafPose(d)}
 q.set({x:5.6,y:Y1+.1,z:-11.5,yaw:0,god:false});q.frames(5);
 let r=go([[5.6,-12.8],[5.6,-20.6],[5.6,-22.4],[9.8,-22.4],[9.8,-20.6],[9.8,-13],[9.8,-11.6],[5.6,-11.6],[5.6,-12.8],[5.6,-20.6],[5.6,-22.4],[9.8,-22.4],[9.8,-20.6],[9.8,-13],[9.8,-11.6]]);
 ok(r=='ok'&&Math.abs(y()-Y2)<.2,'stair B: the lobby up four flights to the 2nd floor landing ('+r+', y '+y().toFixed(2)+')');
 r=go([[8,-6.2]]);ok(r=='ok'&&Math.abs(y()-Y2)<.2,'stair B: along the 2nd floor landing to its door ('+r+')');
 r=go([[5.6,-11.6],[5.6,-12.8],[5.6,-20.6],[5.6,-22.4],[9.8,-22.4],[9.8,-20.6],[9.8,-13],[9.8,-11.6]]);ok(r=='ok'&&Math.abs(y()-(Y1+33))<.25,'stair B: on up to its top landing (closed over) ('+r+', y '+y().toFixed(2)+')');
 ok(!q.tm(5.6,-14.5),'stair B: the top landing\'s guard stops you at the next flight');
 q.set({x:-58.6,y:Y2+.1,z:21,yaw:0,god:false});q.frames(5);
 r=go([[-58.6,16.3],[-50.8,16.3],[-49.4,16.3],[-49.4,21],[-51.6,21],[-57.2,21],[-58.8,21],[-58.8,16.3],[-50.8,16.3],[-49.4,16.3]]);
 ok(r=='ok'&&Math.abs(y()-(Y2+14.4))<.25,'stair C: from the 2nd floor up three flights ('+r+', y '+y().toFixed(2)+')');
 q.set({x:62.4,y:Y2+.1,z:17.8,yaw:0,god:false});q.frames(5);
 r=go([[62.4,21.5],[55.2,21.5],[53.6,21.5],[53.6,17.9],[55.2,17.9],[60.2,17.9],[62.4,17.9],[62.4,21.5],[55.2,21.5],[53.6,21.5]]);
 ok(r=='ok'&&Math.abs(y()-(Y2+12.6))<.25,'stair A: from the 2nd floor up three flights ('+r+', y '+y().toFixed(2)+')');
 // the cellar stair's lane closed off at the lobby
 q.set({x:9.8,y:Y1+.1,z:-11.6,yaw:0,god:false});q.frames(5);r=go([[9.8,-13.6],[9.8,-18],[9.8,-21.5]]);ok(r=='ok'&&y()<Y1-3.5,'stair B: the cellar stair\'s lane goes down from the lobby\'s landing (round 073: built; '+r+', y '+y().toFixed(2)+')');
 // signs, exits, pull stations
 const st=FA.stations.filter(s=>s.f<=2);ok(st.length==15,'fifteen pull stations at the base (the stairs\' doors -- three of them at B1 -- the balcony exit doors, and (round 077b) every entrance: the plaza level\'s north / east / south, the west vestibule, 6 WTC\'s, 3 WTC\'s): '+st.map(s=>s.label).join(' / '));
 {const s=st.find(s=>s.label=='STAIR B FL 1'),n0=FA.st.floors.size;let t=false;if(s){s.pulled=true;t=FA.trip(1,'PULL STATION '+s.label)}ok(t&&FA.st.floors.has(1),'a base pull station trips the alarm (PSR-2) -- floor 1 in alarm');
  if(s)s.pulled=false;FA.cmd('reset','MXL-V');ok(!FA.st.floors.has(1),'reset at the fire command station clears it')}
 // the 2nd floor
 const D2=DOORS.filter(d=>Math.abs(d.y0-Y2)<.5&&Math.abs(d.cx)<70&&Math.abs(d.cz)<32);
 ok(D2.filter(d=>d.o.style=='louver').length==8,'the 2nd floor\'s closet doors louvered (8: '+D2.filter(d=>d.o.style=='louver').length+')');
 ok(D2.filter(d=>d.o.style=='restroom').length==2,'the toilets\' vestibule doors louvered (restroom style)');
 {const d=D2.find(d=>Math.abs(d.cx-(-.25))<.1&&d.cz>23);ok(!!d,'the tel closet\'s door at x -0.25, clear of the corridor\'s west wall (x -2)');}
 const H2=HALL.filter(s=>s.f==2);ok(H2.some(s=>Math.abs(s.x+5.75)<.1),'FE 50\'s call station at the 2nd floor on the paint beside its frame');
 {const s=H2.find(s=>Math.abs(s.x-14.2)<.1);ok(!!s&&!!s.virt,'one call station between FE 48 and CE 5 at the 2nd floor, calling either');
  if(s){const r=ELEV.hall(s,1);ok(r===true&&s.rings[1].on,'a call from it lights and is taken by a car')}}
 // FE 50's hoistway open at the 2nd floor's entrance (the lining stood across it)
 {const F=q.W.QLOG.filter(f=>f[0]==2&&f[2]>4.8&&f[2]<6.72&&f[3]<-9&&f[4]>-9&&f[5]<Y2+4&&f[6]>Y2+4);ok(F.length==0,'FE 50 at the 2nd floor: no wall across its entrance behind the doors (the hoistway\'s lining open there: '+F.map(f=>f[7]+'@'+f[2].toFixed(2)).join(' ')+')')}
 {const d=D2.find(d=>Math.abs(d.cx-(-.25))<.1&&d.cz>23);if(d)ok(d.cx-d.col.hx>-2+.2,'the tel closet door\'s jamb clear of the corridor\'s west wall ('+(d.cx-d.col.hx).toFixed(2)+')')}
}catch(e){R.push('FAIL '+e.stack)}return R.join('\n')})()
