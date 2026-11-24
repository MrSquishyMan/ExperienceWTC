(()=>{const q=__qa,R=[];for(const [x,z] of [[-52.37,-21.2],[-53.6,-21.2],[-57.24,-0.9],[-57.24,0.3]]){const g=q.groundAt(x,z,1010.025,.75);const b=q.blockedAt(x-0.3,z,1010.025,.75,5.85);
 R.push(x+','+z+' ground '+g+' blocked '+(b?JSON.stringify({cx:b.cx,cz:b.cz,hx:b.hx,hz:b.hz,tag:b.tag,y0:b.y0,y1:b.y1}):'none'))}
 const near=[...q.W.PH].filter(o=>Math.abs(o.cx+53.06)<1.5&&Math.abs(o.cz+21.2)<2.5).map(o=>JSON.stringify({cx:o.cx.toFixed(2),cz:o.cz.toFixed(2),hx:o.hx.toFixed(2),hz:o.hz.toFixed(2),tag:o.tag,y0:o.y0.toFixed(1),y1:o.y1.toFixed(1)}));R.push(...near);return R.join('\n')})()
