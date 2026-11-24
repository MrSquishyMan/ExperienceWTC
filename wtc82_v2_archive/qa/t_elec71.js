// round 071: the base's electrical -- the sheets' panels and circuits (E-AB-1 / 3 / 4), the pushbuttons and time switches, the emergency panel's relays
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),C=POWER.C,L=LELEC,
  lit=id=>{const m=MAT['lens:'+id];return m?m.color.r>m.userData.base.r*.6:(id=='lobChand'||LOBBY.fix.ids.includes(id))&&POWER.live(id)},it=s=>INTER.find(i=>{try{return i.label().startsWith(s)}catch(e){return false}}),
  wait=s=>q.frames(Math.ceil(s*60));
 ok(L.BR.lp2mla.length==36&&L.BR.lp2mlb.length==36&&L.BR.lp2mlc.length==42&&L.BR.lp2mld.length==36&&L.BR.lp2mle.length==12&&L.BR.lp2mlf.length==12&&L.BR.lpe2mla.length==24,'the lighting panels have the schedule\'s circuits: 36 / 36 / 42 / 36 / 12 / 12, LPE-2MLA 24 (E-AB-4)');
 ok(C['lp2mla:28'].label=='LOBBY LTG'&&C['lp2mla:29'].label=='SPARE'&&C['lp2mlb:23'].label=='ELEV LOBBY LTG'&&C['lp2mlb:29'].label=='FUTURE'&&C['lp2mle:2'].label=='SPARE'&&C['lpe2mla:22'].label=='ELEV LOBBY LTG'&&C['lpe2mla:23'].label=='SPARE'&&C['lpe2mla:17'].label=='SPARE'&&C['lpe2mla:21'].label=='SPARE','the circuits are named as the schedule names them (LPE-2MLA\'s spares are spares: the stairs and exit signs are on the ERPC panels, round 073)');
 const chain=id=>{const o=[];let c=C[id];while(c){o.push(c.id);c=C[c.parent]}return o.join(' < ')};
 ok(chain('lp2mla:13')=='lp2mla:13 < rc:lp2mla < dp2mla:1 < f2sw400a < f2sw600 < lcal:16 < lcal < spal:L4 < spal < sspa','LP-2MLA is fed as the riser draws it ('+chain('lp2mla:13')+')');
 ok(chain('lp2mlf:1').startsWith('lp2mlf:1 < rc:lp2mlf < dp2mlb:3 < f2sw400b < f2sw600 < lcal:16 < lcal')&&chain('lpe2mla:6')=='lpe2mla:6 < lpe:r2 < lpe2mla < f2sw100 < emr < epcsla:2 < epcsla < atssla'&&chain('lpe2mla:22')=='lpe2mla:22 < lpe:r3 < lpe2mla < f2sw100 < emr < epcsla:2 < epcsla < atssla','LP-2MLF off DP-2MLB ckt 3; the emergency panel off the riser through its relays');
 const N=k=>new Set(Object.keys(MAT).filter(m=>m.startsWith('lens:'+k+':')).map(m=>m.slice(5)).concat(LOBBY.fix.ids.filter(i=>i.startsWith(k+':')))).size;
 ok(N('lp2mla')>=20&&N('lp2mld')>=20&&N('lp2mlb')>=20&&N('lp2mlc')>=20&&N('lp2mle')==6&&N('lp2mlf')==6&&N('lpe2mla')>=12&&N('lpc1a')>=3,'the lobby\'s fixtures hang on them: LP-2MLA '+N('lp2mla')+', LP-2MLD '+N('lp2mld')+', LP-2MLB '+N('lp2mlb')+', LP-2MLC '+N('lp2mlc')+', LP-2MLE '+N('lp2mle')+', LP-2MLF '+N('lp2mlf')+', LPE-2MLA '+N('lpe2mla')+', LP-C1A '+N('lpc1a')+' circuits with fixtures');
 ok(!MAT['lens:lobBal']&&!MAT['lens:lobCor']&&!MAT['lens:lobLoc']&&!MAT['lens:lobSub']&&!C.lobMain,'nothing is left on the made-up LP-1C');
 // a breaker
 POWER.toggle('lp2mla:13');ok(!lit('lp2mla:13')&&lit('lp2mla:15')&&lit('lp2mla:17'),'LP-2MLA breaker 13 off: its fixtures dark, 15 and 17 beside them lit');POWER.toggle('lp2mla:13');
 // the pushbuttons
 for(let n=1;n<=8;n++)ok(!!it('lobby lighting pushbutton '+n+' (')&&INTER.filter(i=>{try{return i.label().startsWith('lobby lighting pushbutton '+n+' (')}catch(e){return false}}).length==2,'pushbutton '+n+': ON and OFF ('+it('lobby lighting pushbutton '+n+' (').label()+')');
 const pb=(n,on)=>INTER.find(i=>{try{const l=i.label();return l.startsWith('lobby lighting pushbutton '+n+' (')&&l.endsWith(on?': ON':': OFF')}catch(e){return false}}).use();
 pb(1,0);ok(!lit('lp2mla:1')&&!lit('lp2mld:2')&&lit('lp2mlb:1')&&lit('lp2mle:1')&&!C['rc:lp2mla'].on&&!C['rc:lp2mld'].on,'pushbutton 1 OFF: LP-2MLA and LP-2MLD (the outer ring) dark, the rest lit');
 pb(1,1);ok(lit('lp2mla:1')&&lit('lp2mld:2'),'pushbutton 1 ON: back');
 pb(2,0);ok(!lit('lp2mlb:1')&&!lit('lp2mlc:24')&&lit('lp2mla:1'),'pushbutton 2 OFF: LP-2MLB / LP-2MLC (the inner ring, the elevator lobbies\' cans)');pb(2,1);
 pb(3,0);ok(!lit('lp2mle:1')&&!lit('lp2mlf:7')&&lit('lp2mlb:1'),'pushbutton 3 OFF: LP-2MLE / LP-2MLF (the main corridor)');pb(3,1);
 pb(4,0);ok(!lit('lpc1a:2')&&!lit('lpc1a:6')&&lit('lpc1a:1'),'pushbutton 4 OFF: LP-C1A\'s circuits 2, 4, 6 only');pb(4,1);
 pb(8,0);ok(!lit('lobChand'),'pushbutton 8 OFF: the chandeliers');pb(8,1);ok(lit('lobChand'),'pushbutton 8 ON');
 // a time switch: its door, its manual lever
 const o3=it('open time switch 3 (LP-2MLE, LP-2MLF)');ok(!!o3,'time switch 3 has a door');o3.use();wait(1.2);const m3=it('time switch 3 (LP-2MLE, LP-2MLF): manual OFF');ok(!!m3&&m3.ok(),'door open: its manual lever');
 m3.use();ok(!lit('lp2mle:1')&&!lit('lp2mlf:1'),'manual OFF at time switch 3: the corridor dark');it('time switch 3 (LP-2MLE, LP-2MLF): manual ON').use();ok(lit('lp2mle:1'),'manual ON');it('close time switch 3').use();wait(1);
 ok(['1','2','3','4','5','6','7','8a','8b','8c'].every(t=>!!it('open time switch '+t+' (')),'ten time switches: 1 - 7, 8a, 8b, 8c (the schedule)');
 // a distribution panel's unit; a 400A switch
 const d1=it('switch off DP-2MLA ckt 1 (F-2MLA-1, LP-2MLA)');ok(!!d1,'DP-2MLA ckt 1 is F-2MLA-1 to LP-2MLA');d1.use();ok(!lit('lp2mla:1')&&lit('lp2mlb:1')&&lit('lp2mle:1'),'its switch off: LP-2MLA alone dark');it('switch on DP-2MLA ckt 1').use();
 const sb=it('switch off DP-2MLB');sb.use();ok(!lit('lp2mlc:1')&&!lit('lp2mld:1')&&!lit('lp2mlf:1')&&lit('lp2mla:1'),'the 400A switch for DP-2MLB off: the east panels dark');it('switch on DP-2MLB').use();
 // the emergency panel: its relays follow the lobby's lighting; the transfer relay closes them when normal power is lost, 2 seconds after it returns they drop back
 wait(.5);ok(lit('lpe2mla:1')&&lit('lpe2mla:6')&&lit('lpe2mla:22'),'the emergency panel\'s fixtures lit with the lobby\'s');
 pb(1,0);pb(2,0);wait(.5);ok(!lit('lpe2mla:1')&&!lit('lpe2mla:6')&&!lit('lpe2mla:22'),'pushbuttons 1 and 2 OFF: its relays open, its fixtures dark');
 const s6=it('switch off F-LCAL-16');ok(!!s6,'the 600A switch');s6.use();wait(.5);ok(lit('lpe2mla:1')&&lit('lpe2mla:6')&&lit('lpe2mla:22')&&!lit('lp2mla:1')&&!lit('lp2mle:1'),'the 600A switch pulled: normal lighting dead, the transfer relay puts the emergency fixtures on');
 it('switch on F-LCAL-16').use();q.frames(12);ok(lit('lpe2mla:1'),'normal power back: still on for the relay\'s 2 seconds');wait(4);ok(!lit('lpe2mla:1'),'... then they drop back to the pushbuttons\' state (off)');
 pb(1,1);pb(2,1);wait(.5);ok(lit('lpe2mla:1')&&lit('lp2mla:1'),'pushbuttons 1 and 2 ON: all back');
 const se=it('switch off LPE-2MLA');se.use();ok(!lit('lpe2mla:1')&&lit('lp2mla:1'),'the emergency 100A switch off: LPE-2MLA dead, the normal panels lit');it('switch on LPE-2MLA').use();
 // (round 072) the carport canopy's marquee and the vestibule's downlights on LP-C1A ckts 3 / 5
 ok(C['lpc1a:3'].label=='CARPORT CANOPY LTG'&&C['lpc1a:5'].label=='ENTRANCE VESTIBULE LTG','LP-C1A 3: the carport canopy, 5: the entrance vestibule');
 POWER.toggle('lpc1a:3');ok(MAT['lens:lpc1a:3'].color.r<.6&&lit('lpc1a:5'),'LP-C1A 3 off: the canopy\'s bulbs dark, the vestibule lit');POWER.toggle('lpc1a:3');ok(MAT['lens:lpc1a:3'].color.r>.6,'... back on');
 POWER.toggle('lpc1a:5');ok(!lit('lpc1a:5'),'LP-C1A 5 off: the vestibule\'s downlights dark');POWER.toggle('lpc1a:5');
 // you cannot walk through any of it
 for(const e of q.DOORS){e.ang=e.tgt=0;e.g.rotation.y=e.base0}
 q.set({x:0,y:30,z:0,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(Math.abs(q.state().y-30)<.05&&q.state().x>-3.7+.9,'2nd floor hall: the 400A switches stop you (x '+q.state().x.toFixed(2)+')');
 q.set({x:0,y:30,z:4.6,yaw:-Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().x<2.8-.5,'... and the relay enclosures opposite (x '+q.state().x.toFixed(2)+')');
 q.set({x:-53,y:30,z:2.5,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(80);keys.KeyW=0;ok(q.state().x>-58+.5,'janitorial storage: LP-2MLB stops you (x '+q.state().x.toFixed(2)+')');
 q.set({x:0,y:8,z:-1,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(Math.abs(q.state().y-8)<.05&&q.state().x>-4.2+.5,'service hall: the time switch board stops you (x '+q.state().x.toFixed(2)+')');
 q.set({x:0,y:8,z:25.5,yaw:Math.PI,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(90);keys.KeyW=0;ok(q.state().z>26&&q.state().z<29.6,'Tel. Closet \'C\': the rack stops you (z '+q.state().z.toFixed(2)+')');
 q.set(S0);q.frames(2);return R.join('\n')})()
