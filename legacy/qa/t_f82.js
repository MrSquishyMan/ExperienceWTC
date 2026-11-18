(()=>{const q=__qa,R=[];R.push(JSON.stringify(q.stats()));
 const lo=q.DOORS.filter(d=>!d.lock&&d.max<1.39).map(d=>'door '+d.id+' at '+d.cx.toFixed(2)+','+d.cz.toFixed(2)+' max '+(d.max*180/Math.PI).toFixed(0));
 R.push('doors '+q.DOORS.length+', opening < 80 deg: '+lo.length);R.push(...lo);
 const s=q.state();R.push('spawn '+JSON.stringify(s));return R.join('\n')})()
