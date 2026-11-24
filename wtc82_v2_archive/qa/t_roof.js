// the roof (A-A-176): walkable -- standing on the hip, the falls and the ring at their own levels; the parapet holds you in;
// the stair pit's floor is down in it; the mast stands on the hip's apex
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),Y10=FY(110),C=CROWN;
 const stand=(x,z)=>{q.set({x,y:C.roofY(x,z)+1.5,z,yaw:0,pit:0,god:false});q.frames(40);return P.y};
 let y=stand(0,30);ok(Math.abs(y-C.roofY(0,30))<.3,'on the hip at (0,30): '+(y-Y10).toFixed(2)+' over 110 (plan '+(C.roofY(0,30)-Y10).toFixed(2)+')');
 y=stand(65,30);ok(Math.abs(y-(Y10+14.6))<.4,'on the fall to the drains: '+(y-Y10).toFixed(2)+' (1672\'-0" ~ 14.5)');
 y=stand(0,94);ok(Math.abs(y-C.YLO)<.3,'in the track ring: '+(y-Y10).toFixed(2)+' (1669\'-4" = 11.83)');
 q.set({x:0,y:C.YLO+.1,z:94,yaw:PI,pit:0,god:false});q.frames(5);for(let i=0;i<90;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;ok(P.z<WH-4.2+.05,'the parapet holds him in (z '+P.z.toFixed(2)+')');
 y=stand(-62,2);ok(y<C.roofY(-62,-10)-6,'down on the stair pit\'s landing: '+(y-Y10).toFixed(2));
 ok(C.YAP-Y10>19&&C.YAP-Y10<19.3,'the hip\'s apex 1676\'-8" under the mast');
 // 110 is closed at the facade: walking out from inside stops at its perimeter wall (A-AB-319 A: the gypsum wall inside the spandrel)
 for(const [x,z,yaw] of [[10,-90,0],[-90,10,PI/2],[80,80,-PI*3/4]]){q.set({x,y:FY(110)+.05,z,yaw,pit:0,god:false});q.frames(5);for(let i=0;i<150;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;
  ok(Math.max(Math.abs(P.x),Math.abs(P.z))<WH-1.4&&Math.abs(P.x)+Math.abs(P.z)<K-1.8&&Math.abs(P.y-FY(110))<.2,'110: the perimeter wall stops him ('+P.x.toFixed(1)+', '+P.z.toFixed(1)+')')}
 return R.join('\n')})()
