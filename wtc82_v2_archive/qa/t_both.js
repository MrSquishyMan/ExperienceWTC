(()=>{const q=__qa,R=[];const L=q.DOORS.filter(d=>d.o.both);R.push('double-acting leaves '+L.length+' at x '+L.map(d=>d.cx.toFixed(2)).join(','));
 const side=()=>L.map(d=>Math.sign(d.col.cx-d.cx)).join(',');
 q.set({x:30.5,y:1010.025,z:-11,yaw:-Math.PI/2});q.use();R.push('from west facing east -> leaf centres x side '+side()+' max '+L.map(d=>(d.max*180/Math.PI).toFixed(0)));
 let ok=q.tm(36,-11);R.push('walk through east: '+ok);q.set({yaw:Math.PI/2});q.use();q.frames(30);R.push('closed? '+L.map(d=>d.ang.toFixed(2)));
 q.set({x:35,z:-11,yaw:Math.PI/2});q.use();R.push('from east facing west -> side '+side());ok=q.tm(29,-11);R.push('walk through west: '+ok);
 // every door: open fully, walk through the doorway centre line from 3 ft on the far side
 return R.join('\n')})()
