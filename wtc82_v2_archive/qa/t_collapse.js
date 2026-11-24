// round 077: the collapses (36_collapse.js), the power cut, the dust in 1 WTC; the dead fixtures and sparks (35_damage.js)
(()=>{const R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),q=__qa,C=q.COL,D=q.DAY,LU_=q.LU,PW=q.POWER,[T1,T2]=C.TC,K1=C.S[0],K2=C.S[1],f1=x=>x.toFixed(1);
 const at=(t,o)=>{q.set(Object.assign({clk:t,god:true,x:-300,y:40,z:-300},o||{}));q.frames(3)};
 const st=C.stats;ok(st&&st.split>0&&st.meshes>0,'the towers\' long pieces split at the splits\' heights once ('+st.split+' triangles in '+st.meshes+' meshes, '+st.ms+' ms)');
 ok(st.debris.every(d=>d.pan>1500&&d.dust>500&&d.trail>2000&&d.cloud>=300),'debris: '+st.debris.map(d=>d.pan+' panels, '+d.dust+' dust, '+d.trail+' trailing, '+d.cloud+' cloud').join(' / '));
 ok(Math.abs(T2-(9*3600+59*60+3))<.01&&Math.abs(T1-(10*3600+28*60+22))<.01,'the times: 9:59:03 and 10:28:22');
 ok(K2.D>=9&&K2.D<=11&&K1.D>=9&&K1.D<=11.5,'each falls in 9 - 11 s (2 WTC '+K2.D+', 1 WTC '+K1.D+')');
 at(T2-1);ok(LU_.uCA.value[1].x==0&&LU_.uCA.value[0].x==0&&LU_.uPow.value==1,'9:59:02: both standing, the power on');
 // 2 WTC's top: tilts east and south (NIST), then down
 {const top=[K2.c.x,K2.yTop,K2.c.z],p1=C.pose(K2,1.4,top),p4=C.pose(K2,4,top),dg=K2.th(1.4)*180/PI;
  ok(dg>7&&dg<9.5&&p1[0]>top[0]+5&&p1[2]>top[2],'2 WTC: at 1.4 s the top tilted '+f1(dg)+' deg -- '+f1(p1[0]-top[0])+'\' east, '+f1(p1[2]-top[2])+'\' south (NIST: east 7 - 8, south 3 - 4)');
  ok(K2.th(4)*180/PI>18&&K2.th(4)*180/PI<26&&p4[1]<p1[1]-50,'... turning to '+f1(K2.th(4)*180/PI)+' deg as it comes down ('+f1(p1[1]-p4[1])+'\' lower at 4 s)')}
 at(T2+1.2);ok(LU_.uCA.value[1].x==1&&LU_.uCA.value[1].y==K2.yS&&LU_.uCR.value[1].w>0,'9:59:04: the upper block of 2 WTC parting at '+f1(K2.yS)+' (floor 82) and turning');
 at(T2+K2.D+.1);ok(Math.abs(LU_.uCA.value[1].w-(q.BASE?q.BASE.Y1+.3:LU_.uCA.value[1].w))<1||LU_.uCA.value[1].w<40,'9:59:13: the crush front at the foot ('+f1(LU_.uCA.value[1].w)+')');
 // the power: the flicker as the debris reaches the plaza, then cut -- battery units on
 {const c0=C.cutAt();at(c0-.2);ok(LU_.uPow.value==1&&PW.mainsOn(),'9:59:08.8: the power still on');
  let lo=1;for(let x=0;x<1.6;x+=.1){at(c0+x);lo=Math.min(lo,LU_.uPow.value)}ok(lo<.2,'9:59:09: the lights flicker ('+lo+')');
  at(c0+3);const scr=(LOBBY.fcc.screens||[]);ok(LU_.uPow.value==0&&!PW.mainsOn()&&ELEV_OUT,'9:59:12: all power cut (the mains off, every car stopped)');
  ok(FA.faces.every(F=>F.mesh.material.color.r==1)&&scr.length&&scr.every(m=>m.color.r<.1),'... the fire alarm\'s cabinets on their batteries lit; the command centre\'s screens dark');
  const bat=Object.values(PW.C).filter(c=>c.batt&&c.batt.left>0);ok(bat.length>0&&bat.every(c=>PW.live(c.id)),'... the battery units ('+bat.length+') on their batteries')}
 // 1 WTC's lobby after it: dust in, on the floors
 at(T2+60,{god:false,x:-20,y:BASE.Y1,z:58});ok(LU_.uFogD.value>.02&&C.lobby().g.visible,'10:00:03 in 1 WTC\'s lobby: thick dust ('+LU_.uFogD.value.toFixed(3)+'/ft), the floors covered, debris blown in');
 ok(!D.isDead(),'... and he lives (1 WTC\'s lobby)');
 // the fire and smoke gone with 2 WTC, 1 WTC's still burning
 {const fx=D.fx();ok(fx[1].g.children.filter(c=>!c.visible).length>=2&&fx[0].g.children.every(c=>c.visible),'2 WTC\'s fire gone with it; 1 WTC\'s burning on')}
 // killed near 2 WTC as it falls
 at(T2-2,{god:false,x:K2.c.x+180,y:BASE.Y2,z:K2.c.z-160});for(let i=0;i<4;i++)at(T2+2+i*2,{god:false,x:K2.c.x+180,y:BASE.Y2,z:K2.c.z-160});ok(D.isDead(),'on the plaza beside 2 WTC as it falls: killed');
 document.getElementById('deadB').click();q.frames(3);ok(!D.isDead()&&LU_.uCA.value[1].x==0&&PW.mainsOn(),'Reset: 8:00, 2 WTC whole, the power on');
 // 1 WTC: the top tilts south, the mast sinks first; the core remnant
 {const top=[0,K1.yTop,0],p1=C.pose(K1,1.2,top),dg=K1.th(1.2)*180/PI;ok(dg>=7.5&&dg<11&&p1[2]>top[2]+8&&Math.abs(p1[0])<1,'1 WTC: the top turned '+f1(dg)+' deg south ('+f1(p1[2])+'\' south at 1.2 s; NIST: at least 8)');
  ok(K1.mast(1)>4&&K1.drop(.3)==0,'... the mast sinking first ('+f1(K1.mast(1))+'\' at 1 s, the roof not yet dropping)')}
 at(T1+K1.D+.5);{const g=C.spire().g;let hi=0;g.traverse(o=>{if(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.height>100)hi=Math.max(hi,o.position.y+o.geometry.parameters.height/2)});
  ok(g.visible&&hi>FY(73)&&hi<FY(78),'10:28:34: the core left standing -- its tallest column to '+f1(hi)+' (FY 75 '+f1(FY(75))+')')}
 at(T1+K1.D+4);ok(C.spire().g.position.y<-50,'... falling a second after the rest ('+f1(-C.spire().g.position.y)+'\' down 3 s after)');
 at(T1+40);ok(!C.spire().g.visible&&LU_.uCA.value[0].x==1&&LU_.uCA.value[0].w<40,'10:29: 1 WTC down');
 {const ph=W.PH.filter(o=>Math.abs(o.cx)<WH-5&&Math.abs(o.cz)<WH-5&&o.y1>BASE.Y2+5);ok(ph.every(o=>o.y1<-9000),'... nothing solid left where it stood ('+ph.length+')')}
 at(T1-5,{god:false,x:-20,y:BASE.Y1,z:58});for(let i=0;i<8;i++)at(T1+1+i*1.5,{god:false,x:-20,y:BASE.Y1,z:58});ok(D.isDead(),'in 1 WTC\'s lobby as it falls: killed');
 document.getElementById('deadB').click();q.frames(3);
 // dragged back: all of it undone
 at(9*3600);ok(LU_.uCA.value[0].x==0&&LU_.uCA.value[1].x==0&&LU_.uPow.value==1&&PW.mainsOn()&&!C.lobby().g.visible&&W.PH.filter(o=>Math.abs(o.cx)<WH-5&&Math.abs(o.cz)<WH-5&&o.y1>BASE.Y2+5).every(o=>o.y1>-9000),'the clock dragged back to 9:00: both towers whole, the power on, the solids back');
 // 77: 78's and the lobby's broken fixtures; sparks
 {const LT=LIGHT._dbg().LT,dead=LT.filter(L=>L.f&&L.f.dead);at(D.TA+30);const d2=LT.filter(L=>L.f&&L.f.dead);
  ok(d2.length>40&&d2.every(L=>!L.on)&&d2.some(L=>L.cid=='skylob78')&&d2.some(L=>L.y<BASE.Y1+20),'8:47:10: '+d2.length+' fixtures broken -- out (78\'s hall and the lobby\'s main elevator hall)');
  at(D.TA-30);ok(LT.filter(L=>L.f&&L.f.dead).length==0,'... all back before the impact')}
 return R.join('\n')})()
