(()=>{const q=__qa,R=[];
 // 1. face winding: every merged quad's geometric normal must agree with its stored normal
 let bad=0,tot=0;q.W.root.children.forEach(m=>{const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,ix=m.geometry.index;for(let k=0;k<ix.count;k+=3){const a=ix.getX(k),b=ix.getX(k+1),c=ix.getX(k+2);
  const ux=p.getX(b)-p.getX(a),uy=p.getY(b)-p.getY(a),uz=p.getZ(b)-p.getZ(a),vx=p.getX(c)-p.getX(a),vy=p.getY(c)-p.getY(a),vz=p.getZ(c)-p.getZ(a);
  const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx,d=cx*n.getX(a)+cy*n.getY(a)+cz*n.getZ(a);tot++;if(d<=0)bad++}});
 R.push('winding: '+bad+' bad of '+tot+' triangles');
 // 2. door: closed blocks, open passes
 q.set({x:-5,y:0,z:-5,yaw:0});let ok=q.tm(5,-5);R.push('through closed door (should be false): '+ok);
 q.use();ok=q.tm(5,-5);R.push('after E, through door (should be true): '+ok+' at '+JSON.stringify(q.state()));
 R.push('door max angles: '+q.DOORS.map(d=>(d.max*180/PI).toFixed(0)).join(','));
 // 3. pair door in the south wall
q.set({x:0,y:0,z:10,yaw:Math.PI});ok=q.tm(0,20);R.push('through closed pair (false): '+ok);q.set({x:0,y:0,z:10.6,yaw:Math.PI});q.use();ok=q.tm(0,20);R.push('after E, through pair (true): '+ok);
 // 4. stairs: walk up onto the platform
 q.set({x:11,y:0,z:-8,yaw:0});ok=q.tm(11,5);R.push('climb stairs: '+ok+' y='+q.state().y.toFixed(2));
 // 5. walls: can't walk through the T junction wall
 q.set({x:-5,y:0,z:-10});ok=q.tm(5,-10);R.push('through partition (false): '+ok);
 R.push(JSON.stringify(q.stats()));return R.join('\n')})()
