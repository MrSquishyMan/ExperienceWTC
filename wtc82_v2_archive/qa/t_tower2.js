// 2 WTC (round 075): a copy of 1 WTC's skin at its surveyed place -- the site grid (A-E-5 / A-E-6), a quarter turn, 43 and 67 at 12'-0",
// no mast and a bare roof; nobody walks into it; the plain plaza out to it, Liberty Street's level south of the line 20' south of its centre
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),T2=q.TOWER2,S=q.SITE,st=T2.stats(),B=BASE;
 ok(Math.abs(T2.CX-217)<1e-6&&Math.abs(T2.CZ-337)<1e-6,'Tower B\'s centre 217\'-0" east, 337\'-0" south of Tower A\'s ('+T2.CX.toFixed(3)+', '+T2.CZ.toFixed(3)+')');
 ok(Math.abs(S.x(9961.91)-103.585)<1e-6&&Math.abs(S.z(4698.91)-103.585)<1e-6&&Math.abs(S.z(4906.08)+103.585)<1e-6,'the site grid: Tower A\'s faces 207\'-2" about the origin');
 ok(Math.abs(S.x(9952.08)-(T2.CX-103.585))<1e-6&&Math.abs(S.x(9744.91)-(T2.CX+103.585))<1e-6&&Math.abs(S.z(4569.08)-(T2.CZ-103.585))<1e-6,'the site grid: Tower B\'s faces W 9952.08 / 9744.91, N 4569.08');
 ok(st.meshes>20&&st.meshes<200&&st.tris>9e5,'the copy: '+st.tris+' triangles in '+st.meshes+' meshes ('+st.ms+' ms), '+st.solids+' solids at its base');
 ok(T2.FY(43)==FY(43)&&T2.FY(44)==FY(44)-2&&T2.FY(67)==FY(67)-2&&T2.FY(68)==FY(68)-6&&T2.FY(111)==FY(111)-6,'its floors: 43 and 67 are 12\'-0" ('+(T2.FY(44)-T2.FY(43))+', '+(T2.FY(68)-T2.FY(67))+') -- the roof 6\'-0" under 1 WTC\'s');
 // where the copy stands, how high it goes, what it leaves out
 const v=new T.Vector3(),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];T2.group.updateMatrixWorld(true);let keys_='';
 T2.group.traverse(m=>{if(!m.isMesh&&m.type!='Mesh')return;const p=m.geometry.attributes.position;keys_+=(m.material.userData&&m.material.userData.key||'')+' ';for(let i=0;i<p.count;i+=7){v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(m.matrixWorld);if(v.y<B.Y2+5)continue;   /* (round 078: above its plaza stairs, copied with the skin) */
  if(v.x<b[0])b[0]=v.x;if(v.y<b[1])b[1]=v.y;if(v.z<b[2])b[2]=v.z;if(v.x>b[3])b[3]=v.x;if(v.y>b[4])b[4]=v.y;if(v.z>b[5])b[5]=v.z}});
 const hw=[(b[3]-b[0])/2,(b[5]-b[2])/2],c=[(b[0]+b[3])/2,(b[2]+b[5])/2];
 ok(Math.abs(c[0]-T2.CX)<.6&&Math.abs(c[1]-T2.CZ)<.6&&hw[0]>WH+2&&hw[0]<WH+4.8&&hw[1]>WH+2&&hw[1]<WH+4.8,'it stands about its centre ('+c.map(n=>n.toFixed(1))+'), half-widths '+hw.map(n=>n.toFixed(1)));
 ok(b[4]<T2.FY(111)+6&&b[4]>T2.FY(111)-9,'no mast: its top '+(b[4]-T2.FY(111)).toFixed(1)+' from its roof\'s flat (1 WTC\'s mast: 360\' over)');
 ok(!/mast|radome|dish/.test(keys_),'none of the mast\'s materials in it');ok(/~t2/.test(keys_),'its materials are the T2 variants (lit as the piece is on 1 WTC)');
 ok(Math.abs(T2.ymap(FY(43)+CEIL)-(FY(43)+CEIL))<1e-9&&Math.abs(T2.ymap(FY(44)+1.25)-(FY(44)-2+1.25))<1e-9,'the spandrel over 43 squeezed 2\'-0": 44\'s sill at 2 WTC\'s 44 + 1\'-3"');
 ok(Math.abs(T2.ymap(FY(67)+VIS0)-(FY(67)-2+VIS0))<1e-9&&Math.abs(T2.ymap(FY(67)+VIS0+10.25)-(FY(67)-2+CEIL))<1e-9&&Math.abs(T2.ymap(FY(68)+VIS0)-(FY(68)-6+VIS0))<1e-9,'67\'s glass squeezed to the typical 7\'-5" (its head at 8\'-7 1/2"), the spandrel over it to 4\'-7": 68\'s sill at 2 WTC\'s 68');
 ok(Math.abs(T2.ymap(CROWN.YT)-(CROWN.YT-6))<1e-9,'the crown 6\'-0" lower');
 // on the ground
 const gnd=(x,z,y)=>groundAt(x,z,y,.9),blk=(x,z,y)=>!!blockedAt(x,z,y,.9,5.8);
 ok(Math.abs(gnd(T2.CX,T2.CZ-WH-12,B.Y2+.5)-q.PLAZA.level(T2.CX,T2.CZ-WH-12))<.01&&Math.abs(gnd(150,170,B.Y2+.5)-q.PLAZA.level(150,170))<.01&&Math.abs(gnd(T2.CX+WH+40,T2.CZ-30,B.Y2+.5)-B.Y2)<.01,'the plaza runs out to 2 WTC and round it (El 332; the square pitched to the fountain -- round 078)');
 ok(Math.abs(gnd(T2.CX,T2.CZ+WH+20,B.Y1+.5)-B.Y1)<.01&&Math.abs(gnd(T2.CX-WH-30,T2.CZ+150,B.Y1+.5)-q.PLAZA.hL(T2.CX-WH-30))<.01,'Liberty Street\'s walk south of it (El 310 at West Street, rising east -- round 078)');
 ok(blk(T2.CX,T2.CZ,B.Y2)&&blk(T2.CX+60,T2.CZ-70,B.Y2)&&blk(T2.CX-90,T2.CZ+90,B.Y1),'nobody walks into it');
 ok(!blk(T2.CX+5,T2.CZ-WH-6,B.Y2)&&!blk(T2.CX-WH-8,T2.CZ-40,B.Y2),'the plaza beside it is clear');
 {q.set({x:94,y:B.Y2,z:T2.CZ+63,   /* (between the hotel's extension and 2 WTC's west stair) */yaw:PI,pit:0,god:false});q.frames(5);for(let i=0;i<600;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;ok(P.z<473&&P.z>466&&Math.abs(P.y-B.Y2)<.2,'the railing at the plaza\'s south edge over Liberty Street holds him (z '+P.z.toFixed(2)+', the edge 473 -- round 078)')}
 {q.set({x:T2.CX+15,y:B.Y2,z:T2.CZ-WH-30,yaw:PI,pit:0,god:false});q.frames(5);for(let i=0;i<260;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;ok(P.z<T2.CZ-WH+.2&&P.z>T2.CZ-WH-4,'walking at its revolving door he stops at the glass line (z '+(P.z-T2.CZ).toFixed(2)+' from its centre)');
  q.frames(2);ok($('loc').textContent=='Outside, South Tower','the location line there: '+$('loc').textContent)}
 q.set({x:120,y:B.Y2,z:0,yaw:0,pit:0,god:false});q.frames(3);ok($('loc').textContent=='The Plaza','and by 1 WTC, on the square: '+$('loc').textContent+' (round 078)');
 // drawn only where it can be seen
 {const see=(x,y,z,god)=>{q.set({x,y,z,yaw:0,pit:0,god:!!god});q.frames(2);return T2.group.visible};
  ok(!see(0,FY(82),-20)&&!see(-80,FY(82),-60)&&!see(-20,FY(-1),-20),'not drawn from the core, the north-west offices, the service level');
  ok(see(20,FY(82),80)&&see(90,FY(82),0)&&see(40,B.Y2,60)&&see(200,B.Y2,150)&&see(300,900,0,1),'drawn from south and east of the core, the lobby, the plaza, the air')}
 // the roofs are out of doors again (round 074b's crown layer had taken their tops: near black)
 {const L=q.LIGHT,a=L.at(30,CROWN.roofY(30,60)+.2,60,0,1,0),m=(a[0]+a[1]+a[2])/3;ok(m>.8,'1 WTC\'s roof under the open sky: '+m.toFixed(2)+' (was 0.09)')}
 return R.join('\n')})()
