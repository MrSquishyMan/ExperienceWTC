(()=>{const q=__qa,R=[];const d=q.DOORS.find(d=>!isFinite(d.col.cx));const o=Object.assign({},d.o);delete o.mat;R.push(JSON.stringify(o));R.push(JSON.stringify([d.g.position.x,d.g.position.z,d.base0,d.ang,d.tgt,d.max,d.swingSign]));
const g=q.DOORS.filter(d=>isFinite(d.col.cx)).length;R.push('good '+g);return R.join('\n')})()
