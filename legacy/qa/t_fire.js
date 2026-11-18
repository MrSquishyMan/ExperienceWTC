// fire alarm: every interaction, end to end.  Each floor's alarm is its own: a pull alarms that floor and alerts the floor above
// and below; the keys are at the regional panel (the 75 MER lineup standing in on 78), acting on every alarm in its reach.  The
// network: a PSR cut off (degrade mode), a PSR down, the head end down.  Then the latched station, valve tamper,
// inspector's test -> waterflow after the retard, warden phone, FD phone, and the exit signs' 2 h batteries.
(()=>{const q=__qa,R=[],S=FA.st,ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m);
 const it=(lab,x,y,z)=>INTER.filter(i=>(!i.ok||i.ok())&&i.label()==lab).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y,a.p.z-z)-Math.hypot(b.p.x-x,b.p.y-y,b.p.z-z))[0];
 const use=(lab,x,y,z)=>{const i=it(lab,x,y,z);if(!i){R.push('FAIL no "'+lab+'" near '+[x,y,z]);return false}
  if(Math.hypot(i.p.x-x,i.p.y-y,i.p.z-z)>2){R.push('FAIL nearest "'+lab+'" is '+[i.p.x,i.p.y,i.p.z].map(v=>v.toFixed(1))+', not near '+[x,y,z]);return false}i.use();return true};
 const act=()=>[...S.active].sort().join(),snd=()=>[...S.sounding].sort().join(),o=f=>S.floors.get(f);
 const PV=[-13.1,FY(78)+3.6,17.95];                                                     // the MXL-VR's door (XNET CAB.1, 78 freight lobby)
 ok(S.active.size==0&&S.floors.size==0,'quiet at load');
 use('pull the fire alarm',2.95,1013.9,19.6);q.frames(5);
 ok(act()=='81,82,83'&&snd()=='81,82,83'&&o(82)&&!o(82).acked&&S.floors.size==1,'82 stair B pulled: 82 in alarm, 81 + 83 alerted, unacknowledged');
 ok(use('open the fire alarm panel',...PV),'the regional panel opens');q.frames(40);
 use('ALARM ACK',...PV);q.frames(2);ok(o(82).acked,'ACK');
 use('SIGNAL SILENCE',...PV);q.frames(2);ok(o(82).silenced&&S.active.size==3&&S.sounding.size==0,'SILENCE: speakers off, strobes still on');
 use('SYSTEM RESET',...PV);q.frames(2);ok(S.active.size==3&&!o(82).silenced,'RESET with the station still pulled: straight back into alarm');
 use('push the handle back (reset the station)',2.95,1013.9,19.6);q.frames(10);
 use('SYSTEM RESET',...PV);q.frames(2);ok(S.active.size==0&&S.floors.size==0,'station pushed back + RESET: normal');
 use('close the floor control valve',-9.6,1014.5,-37.9);q.frames(2);ok(S.sup.length==1&&S.sup[0].f==82,'control valve closed: supervisory on 82 ('+S.sup.map(s=>s.text)+')');
 use('open the floor control valve',-9.6,1014.5,-37.9);q.frames(2);ok(S.sup.length==0,'control valve reopened');
 use("open the inspector's test valve",-7.0,1013.3,-37.6);q.frames(300);ok(S.active.size==0,'test valve open 10 s: no alarm yet (retard)');
 q.frames(360);ok(o(82)&&o(82).causes.includes('WATERFLOW'),'after 22 s: waterflow alarm on 82');
 use("close the inspector's test valve",-7.0,1013.3,-37.6);use('SYSTEM RESET',...PV);q.frames(2);ok(S.active.size==0,'test valve closed + RESET: normal');
 use('open the fire warden station',-6.5,1014.6,-14.6);q.frames(40);ok(use('lift the handset',-6.5,1014.6,-14.6),'warden station: door opens, handset lifts');
 q.frames(20);ok(use('hang up',-6.5,1014.6,-14.6)&&use('close the fire warden station',-7.3,1014.6,-14.0),'warden station: hang up, close');
 use('open the fire department phone',8.69,1015,24.0);q.frames(40);ok(use('lift the handset',8.69,1015,24.0),'FD phone in stair B');
 // floors are independent
 use('pull the fire alarm',-16.6,1025.9,-14.85);q.frames(5);ok(act()=='82,83'&&S.floors.size==1&&o(83),'83 stair C pulled: 83 in alarm, 82 alerted (84 not built)');
 use('pull the fire alarm',2.95,1001.9,19.6);q.frames(5);ok(act()=='80,81,82,83'&&S.floors.size==2,'81 pulled too: 81 + 83 in alarm (80 alerted)');
 use('SIGNAL SILENCE',...PV);q.frames(2);
 ok(o(83).silenced&&o(81).silenced&&snd()==''&&act()=='80,81,82,83','SILENCE at the regional panel: every floor\'s speakers off, strobes still on');
 use('push the handle back (reset the station)',-16.6,1025.9,-14.85);use('SYSTEM RESET',...PV);q.frames(2);ok(act()=='80,81,82'&&!o(83)&&o(81),'83\'s station pushed back + RESET: 81 (still pulled) straight back, 80 - 82');
 use('push the handle back (reset the station)',2.95,1001.9,19.6);use('SYSTEM RESET',...PV);q.frames(2);
 ok(S.active.size==0&&S.floors.size==0,'81 pushed back + RESET: normal');
 // corridor pulls on 82
 for(const [x,z] of [[-66.2,-14.6],[66.2,-14.5]]){use('pull the fire alarm',x,1013.9,z);q.frames(3);const a=act();use('push the handle back (reset the station)',x,1013.9,z);use('SYSTEM RESET',...PV);q.frames(2);
  ok(a=='81,82,83'&&S.active.size==0,'82 corridor pull at x '+x+': alarm, then reset')}
 // the network: PSR-79 cut off from its regional panel -> degrade mode; PSR-83 down; the head end down (no voice)
 const N=FA.net,st80=[2.95,989.9,19.6],st81=[2.95,1001.9,19.6],st83=[-16.6,1025.9,-14.85];
 N.set('PSR-79','link',false);use('pull the fire alarm',...st80);q.frames(3);
 ok(act()=='79,80,81'&&S.mode[79]=='tone'&&S.mode[81]=='tone','PSR-79 cut off, 80 pulled: degrade mode -- its floors 79-81, tone only');
 N.set('PSR-79','link',true);q.frames(2);ok(act()=='79,80,81'&&S.mode[80]=='voice','PSR-79 back: the regional sequence (80 +- 1), voice');
 use('push the handle back (reset the station)',...st80);use('SYSTEM RESET',...PV);q.frames(2);ok(S.active.size==0,'80 reset');
 N.set('PSR-83','ok',false);use('pull the fire alarm',...st83);q.frames(3);ok(S.floors.size==0&&S.lost.length==1,'PSR-83 down: an 83 pull goes unheard');
 use('pull the fire alarm',...st81);q.frames(3);ok(act()=='80,81','  81 pulled: 80 + 81 in alarm, 82 dark (its PSR down)');
 N.set('PSR-83','ok',true);N.set('MXL-V','ok',false);q.frames(2);ok(act()=='80,81,82'&&S.mode[81]=='tone','PSR-83 back, head end down: 80-82, the PSRs\' back-up tone');
 N.set('MXL-V','ok',true);use('push the handle back (reset the station)',...st83);use('push the handle back (reset the station)',...st81);use('SYSTEM RESET',...PV);q.frames(2);S.lost.length=0;
 ok(S.active.size==0&&S.floors.size==0,'network whole again, 81 reset: normal');
 ok(N.get('VR-75').scope.has(83)&&N.get('VR-75').scope.has(73)&&N.psrOf(78).id=='PSR-77'&&N.psrOf(79).id=='PSR-79','reach: VR-75 over 73-84; 78 on 77\'s PSR, 79 on its own');
 // stair horns: their own zone (the FCS switch); a floor alarm does not sound them
 use('pull the fire alarm',2.95,1013.9,19.6);q.frames(3);ok(AUD.alarmInfo().spk==FA.st.speakers[81].length+FA.st.speakers[82].length+FA.st.speakers[83].length,'floor alarm: stair horns silent');
 use('push the handle back (reset the station)',2.95,1013.9,19.6);use('SYSTEM RESET',...PV);q.frames(2);
 FA.stairZone(true);q.frames(2);ok(FA.st.speakers.stair.length==3&&AUD.alarmInfo().spk==3,'stairway zone on: 3 horns (82: A, B, C)');FA.stairZone(false);q.frames(2);ok(AUD.alarmInfo().spk==0,'stairway zone off');
 // floor-landing stair lights: 90 min on their unit batteries, the mid-landing lights go out with the circuit
 POWER.toggle('stair82');ok(POWER.live('stairL82')&&!POWER.live('stairM82')&&POWER.live('stairM83')&&POWER.fed('stairL83')&&POWER.fed('stairL81'),'82 STAIR LTG off: 82 landing on battery, the mid landing under it dark; 81 / 83 untouched');
 POWER.step(5410);ok(!POWER.live('stairL82'),'after 90 min: the landing dark');POWER.toggle('stair82');POWER.step(1);ok(POWER.live('stairL82'),'circuit back: lit');POWER.C.stairL82.batt.left=5400;
 ok(POWER.C.stair81.parent=='erpc82'&&POWER.C.stair83.parent=='erpc82'&&POWER.C.stairM81.parent=='stair81'&&POWER.C.stair78.parent=='erpc78'&&POWER.C.stair77.parent=='erpc78','each floor\'s STAIR LTG on its group\'s ERP-C (81-84: 82A, 77-80: 78A)');
 // the fire alarm's power: ERPC-82A FIRE ALARM 83 -> FC-83 in 83's closet C -> PSR-83 + AMP, on their batteries without it
 const FC=[7.55,FY(83)+4.7,4.35];
 ok(use('open the fused cut-out',...FC),'FC-83 opens');q.frames(40);ok(use('pull the fuses (fire alarm)',...FC),'  its fuses pulled');
 q.frames(2);ok(!POWER.fed('psr83')&&N.up(N.get('PSR-83')),'  PSR-83 on its batteries: still up');
 POWER.step(4*3600+15*60+5);q.frames(2);use('pull the fire alarm',...st83);q.frames(3);
 ok(!N.up(N.get('PSR-83'))&&S.floors.size==0&&S.lost.length==1,'  4 h 15 m later its batteries are flat: PSR-83 down, an 83 pull unheard');
 use('put the fuses back (fire alarm)',...FC);q.frames(3);ok(N.up(N.get('PSR-83')),'  fuses back: PSR-83 up');
 use('push the handle back (reset the station)',...st83);use('SYSTEM RESET',...PV);q.frames(2);S.lost.length=0;POWER.C.psr83.batt.left=POWER.C.psr83.batt.full;
 use('close the fused cut-out',...FC);ok(S.floors.size==0,'  normal');
 // the emergency disconnect off the riser: ERPC-82A dead -> 81-83's emergency lights out, exits + PSR-83 on batteries
 ok(use('switch off ERP-C 82A DISC',9.9,FY(82)+5.5,4.0),'ERP-C 82A disconnect off');q.frames(2);
 ok(!POWER.live('emltg81')&&!POWER.live('emltg83')&&POWER.live('exit82')&&!POWER.fed('exit82')&&POWER.live('psr83')&&!POWER.fed('psr83')&&POWER.live('emltg79'),'  81-83 emergency lights out, exit signs + PSR-83 on batteries, 78A\'s floors untouched');
 use('switch on ERP-C 82A DISC',9.9,FY(82)+5.5,4.0);q.frames(2);ok(POWER.fed('emltg82')&&POWER.fed('psr83'),'  back on');
 // exit signs: 2 h on their batteries once the ERPC's EXIT SIGNS breaker is off, then dark; on again with the supply
 const L=()=>LIGHT.at(-2.0,1017.1,-14.6,0,0,1).reduce((a,b)=>a+b,0),C=POWER.C.exit82,l0=L();
 POWER.toggle('exit82');ok(!POWER.fed('exit82')&&POWER.live('exit82'),'EXIT SIGNS breaker off: on the batteries');
 POWER.step(7190);ok(POWER.live('exit82'),'after 1 h 59 m 50 s: still lit');
 POWER.step(20);ok(!POWER.live('exit82')&&C.batt.left==0,'after 2 h: dark');
 POWER.toggle('exit82');POWER.step(1);ok(POWER.live('exit82')&&C.batt.left>0,'supply back: lit, recharging');C.batt.left=C.batt.full;
 // the regional panel's keyboard: LAMP TEST; a PSR on its batteries is a trouble there -- beeps until TRBL ACK
 const VP=FA.panels.find(p=>p.node=='VR-75');use('LAMP TEST',...PV);q.frames(2);ok(VP.lamp>4,'LAMP TEST: the display and every LED in the lineup lit for 5 s');q.frames(170);ok(VP.lamp==0,'  and back');
 POWER.toggle('fc83');q.frames(4);ok(FA.troubles('VR-75').includes('PSR-83 AC POWER FAIL')&&VP.beep>0&&!VP.trAck,'FC-83 fuses out: PSR-83 AC POWER FAIL at the regional panel, beeping');
 use('TRBL ACK',...PV);q.frames(70);ok(VP.trAck&&VP.beep==0,'  TRBL ACK: quiet');
 POWER.toggle('fc83');q.frames(4);ok(FA.troubles('VR-75').length==0&&!VP.trAck,'  fuses back: trouble clears');
 N.set('PSR-79','link',false);q.frames(4);ok(FA.troubles('VR-75').includes('PSR-79 COMM FAULT'),'PSR-79 link cut: COMM FAULT');N.set('PSR-79','link',true);
 // every cabinet door opens and closes
 {let n=0,bad=[];for(const it of INTER.filter(i=>/^open the (PSR|amplifier cabinet|battery cabinet|network terminal cabinet|terminal cabinet|ALD terminal cabinet|XL3|XNET|interface)/.test(i.label())&&i.ok())){it.use();n++}q.frames(60);
  const cl=INTER.filter(i=>/^close the (PSR|amplifier cabinet|battery cabinet|network terminal cabinet|terminal cabinet|ALD terminal cabinet|XL3|XNET|interface)/.test(i.label())&&i.ok());
  for(const it of cl)it.use();q.frames(60);ok(n>30&&cl.length==n&&INTER.filter(i=>/^open the (PSR|amplifier|battery|network|terminal|ALD|XL3|XNET|interface)/.test(i.label())&&i.ok()).length==n,'cabinet doors: '+n+' open, '+cl.length+' close')}
 R.push('stations '+FA.stations.length+', strobe floors '+Object.keys(FA.flashMat).join(',')+', light near a sign '+l0.toFixed(3));return R.join('\n')})()
