(()=>{const q=__qa,R=[];const tri=o=>{let n=0;o.traverse(m=>{if(m.isMesh&&m.visible!==false){const g=m.geometry;n+=g.index?g.index.count/3:g.attributes.position.count/3}});return n};
 const per={};let top=0;for(const o of q.scn.children){const s=o.userData.storey;const k=s==null?'top':String(s);per[k]=(per[k]||0)+tri(o)}
 R.push(Object.entries(per).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+Math.round(v/1000)+'k').join(' '));
 const meas=(lab,o)=>{q.set(o);q.frames(2,true);const i=q.ren.info.render;R.push(lab+' calls '+i.calls+' tris '+Math.round(i.triangles/1000)+'k shown '+q.VIS.shown().join(','))};
 meas('82 corridor',{x:0,y:1010,z:-15,yaw:0,pit:0,god:false});meas('78 sky',{x:-30,y:960,z:-15,yaw:0,pit:0,god:false});
 meas('god inside 82',{x:0,y:1015,z:-15,yaw:0,pit:0,god:true});meas('god outside',{x:0,y:1000,z:-300,yaw:Math.PI,pit:0,god:true});
 let t0=performance.now();for(let i=0;i<20;i++)q.frames(1,true);R.push('outside ms/frame '+((performance.now()-t0)/20).toFixed(1));
 q.set({x:0,y:1010,z:-15,yaw:0,pit:0,god:false});t0=performance.now();for(let i=0;i<20;i++)q.frames(1,true);R.push('inside ms/frame '+((performance.now()-t0)/20).toFixed(1));
 return R.join('\n')})()
