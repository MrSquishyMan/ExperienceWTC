(()=>{const q=__qa,R=[];q.set({x:0,y:0,z:10,yaw:0});const nd=q.DOORS.map(d=>[d.cx.toFixed(1),d.cz.toFixed(1),d.ang.toFixed(2),d.tgt.toFixed(2)]);R.push('before '+JSON.stringify(nd));
 q.use();R.push('after use '+JSON.stringify(q.DOORS.map(d=>[d.ang.toFixed(2),d.col.cx.toFixed(2),d.col.cz.toFixed(2),d.col.c.toFixed(2),d.col.s.toFixed(2)])));
 const ok=q.tm(0,20);R.push('tm '+ok+' '+JSON.stringify(q.state()));
 const b=q.blockedAt(q.state().x,q.state().z+.3,0,.75,5.85);R.push('blocker '+(b?JSON.stringify(b):'none'));return R.join('\n')})()
