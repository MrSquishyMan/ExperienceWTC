// the main lobby's doors (the user, 2026-11-15: "doors dont work. only elevator doors should be disabled rn"; "exterior swinging doors auto close";
// "auto sliding doors obviously auto open and close"; "ALL geometry ... needs to have proper collisions")
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),Y1=8,Y2=30;
 const L=q.DOORS.filter(d=>d.tag=='lobby');ok(L.length==26&&L.every(d=>d.pair),'the lobby\'s swinging doors: '+L.length+' leaves, all in pairs');
 // 1. a pair on the east plaza wall: use opens both leaves, they shut themselves
 {const d=L.find(d=>Math.abs(d.y0-Y2)<1&&d.cx>95);q.set({x:d.cx-3.5,y:Y2,z:d.cz,yaw:-Math.PI/2,god:false});q.frames(5);q.use();
  ok(d.ang>.6&&d.pair.ang>.6,'east plaza pair: opens on use ('+d.ang.toFixed(2)+', '+d.pair.ang.toFixed(2)+')');q.frames(200);ok(d.ang==0&&d.pair.ang==0,'... and shuts itself')}
 // 2. a revolving door turns while you stand in it, and comes to rest
 {const r=BASE.REVS.find(r=>Math.abs(r.y-Y1)<1&&r.x>95),a0=r.a;q.set({x:r.x-1.2,y:Y1,z:r.z,god:false});q.frames(40);const a1=r.a;q.set({x:r.x-30,y:Y1,z:r.z});q.frames(120);
  ok(a1>a0+.8,'a mall revolving door turns with somebody in it ('+(a1-a0).toFixed(2)+' rad in 1.3 s)');ok(r.w==0&&Math.abs((r.a/(Math.PI/2))%1)<1e-6,'... and comes to rest across the way')}
 // 3. an automatic sliding door opens as you come near and shuts behind you
 {const s=BASE.SLIDES.find(s=>s.z<-100&&s.x>0&&s.x<10);q.set({x:s.x,y:Y1,z:s.z+5,god:false});q.frames(60);const p1=s.pos;q.set({x:s.x,y:Y1,z:s.z+40});q.frames(80);
  ok(p1==1&&s.pos==0,'the subgrade lobby\'s sliding door opens when near ('+p1+') and shuts ('+s.pos+')');ok(BASE.SLIDES.length==7,'sliding doors: '+BASE.SLIDES.length)}
 // 4. collisions: the perimeter wall, a casing, the cladding outside, the folding gate, the visitor desk stop him
 {const hit=(x,z,y,m)=>ok(!!q.blockedAt(x,z,y,1,5.8),'solid: '+m);
  hit(60,-102.4,Y1,'the north concourse wall');hit(-50,-102.4,Y1,'a casing at the 6 WTC openings');hit(103.6,60,Y2,'a tree at the plaza level');hit(60,-93.5,Y1,'the visitor desk');
  hit(-67.9,-42,Y1,'the core\'s corner');hit(0,-58.2,Y1,'the concierge desk\'s barrier');hit(99.8,-70,Y1,'the mall vestibule\'s glass side');hit(-96,-19.65,Y1,'the west vestibule\'s partition')}
 // 5. he can walk through every kind of door, and there is floor beyond each
 {const walk=(x,y,z,yaw,n,use)=>{q.set({x,y,z,yaw,pit:0,god:false});q.frames(3);if(use)q.use();keys.KeyW=1;q.frames(n);keys.KeyW=0;return P};
  let p=walk(96,Y1,-15,-Math.PI/2,90);ok(p.x>106&&Math.abs(p.y-Y1)<.1,'walks through a mall revolving door ('+p.x.toFixed(1)+')');
  p=walk(94,Y1,-73.35,-Math.PI/2,150);ok(p.x>110&&Math.abs(p.y-Y1)<.1,'... through the mall\'s ADA vestibule, both sliding doors ('+p.x.toFixed(1)+')');
  {const sn=BASE.SLIDES.find(s=>s.x<-80&&s.z<-30),sf=BASE.SLIDES.find(s=>s.x<-102);ok(BASE.SLIDES.every(s=>s.leaves.length==1),'every sliding door is one leaf beside one fixed light (the user, 18:31)');
   p=walk(sn.leaves[0].x0,Y1,-37,Math.PI,90);ok(p.z>-30.5&&p.z<-20,'... through the ADA door in the west vestibule\'s north end face ('+p.z.toFixed(1)+')');p=walk(-96,Y1,sf.leaves[0].z0,Math.PI/2,160)}ok(p.x<-106&&Math.abs(p.y-Y1)<.1,'... and out through the street ADA sliding door ('+p.x.toFixed(1)+')');
  p=walk(-85.5,Y1,0,Math.PI/2,200,1);ok(p.x<-90&&p.x>-102,'... through an inner pair into the vestibule, stopped at the street wall ('+p.x.toFixed(1)+')');
  p=walk(-5,Y2,-99.5,0,90,1);ok(p.z<-106&&Math.abs(p.y-Y2)<.1,'... through the north plaza pair ('+p.z.toFixed(1)+')');
  p=walk(85,Y1,96,Math.PI,150);ok(Math.abs(p.y-Y1)<.1&&p.z<111,'... through Chase\'s revolving door onto floor ('+p.z.toFixed(1)+', y '+p.y.toFixed(1)+')');
  p=walk(15,Y1,-96,0,150);ok(Math.abs(p.y-Y1)<.1&&p.z<-106,'... through a revolving door into the subgrade elevators\' lobby ('+p.z.toFixed(1)+')')}
 q.set(S0);q.frames(2);return R.join('\n')})()
