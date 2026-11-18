(()=>{const q=__qa,R=[];let bad=0;   // every leaf, opened by the engine, ends up on its swing side and its hinge end
 for(const d of q.DOORS){const o=d.o,nx=o.uz,nz=-o.ux;d.tgt=Math.min(d.max,1.4)}q.frames(60);
 for(const d of q.DOORS){if(d.tag=='stall'||d.lock)continue;const o=d.o,nx=o.uz,nz=-o.ux,sn=(d.col.cx-o.cx)*nx+(d.col.cz-o.cz)*nz,su=(d.col.cx-o.cx)*o.ux+(d.col.cz-o.cz)*o.uz;
  if(Math.sign(sn)!=o.swing||Math.sign(su)!=o.hinge){bad++;R.push('door '+d.id+' '+o.cx.toFixed(1)+','+o.cz.toFixed(1)+' n '+sn.toFixed(2)+' u '+su.toFixed(2)+' want '+o.swing+','+o.hinge)}}
 for(const d of q.DOORS)d.tgt=0;q.frames(60);R.unshift('mismatch '+bad+' of '+q.DOORS.length);return R.join('\n')})()
