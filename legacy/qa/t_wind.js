(()=>{const q=__qa,R=[];
 // 1. face winding: every merged quad's geometric normal must agree with its stored normal
 let bad=0,tot=0;q.W.meshes().forEach(m=>{const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,ix=m.geometry.index;for(let k=0;k<ix.count;k+=3){const a=ix.getX(k),b=ix.getX(k+1),c=ix.getX(k+2);
  const ux=p.getX(b)-p.getX(a),uy=p.getY(b)-p.getY(a),uz=p.getZ(b)-p.getZ(a),vx=p.getX(c)-p.getX(a),vy=p.getY(c)-p.getY(a),vz=p.getZ(c)-p.getZ(a);
  const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx,d=cx*n.getX(a)+cy*n.getY(a)+cz*n.getZ(a);tot++;if(d<=0)bad++}});
 R.push('winding: '+bad+' bad of '+tot+' triangles');return R.join('')})()