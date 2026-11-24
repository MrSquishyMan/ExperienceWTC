(()=>{const q=__qa,R=[];let bad=0,n=0;const seen=new Set();
 for(const d of q.DOORS){if(seen.has(d))continue;seen.add(d);if(d.pair)seen.add(d.pair);if(d.lock)continue;   /* (round 073: a door kept locked -- t_b1 checks it stays shut) */const o=d.o,nx=o.uz,nz=-o.ux;
  let cx=o.cx,cz=o.cz;if(d.pair){cx=(o.cx+d.pair.o.cx)/2;cz=(o.cz+d.pair.o.cz)/2}
  const s=o.swing,a=[cx-nx*s*1.9,cz-nz*s*1.9],b=[cx+nx*s*2.6,cz+nz*s*2.6];
  for(const e of q.DOORS){e.ang=e.tgt=0;e.g.rotation.y=e.base0;}
  q.set({x:a[0],y:o.y0,z:a[1],yaw:Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))});q.frames(2);
  const st=q.state();if(Math.hypot(st.x-a[0],st.z-a[1])>.2){R.push('start blocked at door '+d.id+' '+cx.toFixed(1)+','+cz.toFixed(1));}
  q.use();if(!(d.tgt>0))R.push('use() did not pick door '+d.id);const ok=q.tm(b[0],b[1]);n++;if(!ok){bad++;R.push('FAIL door '+d.id+' at '+cx.toFixed(1)+','+cz.toFixed(1)+' max '+(d.max*57.3).toFixed(0)+' end '+JSON.stringify(q.state()))}
}
 R.unshift('walked through '+n+' doorways, failed '+bad);return R.join('\n')})()
