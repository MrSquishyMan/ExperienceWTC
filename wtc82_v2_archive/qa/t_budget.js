(()=>{const q=__qa,R=[];const by={},calls={};let tot=0,tc=0;
 const g=[...q.scn.children].filter(o=>o.userData.storey==(window.__S||82)||o.userData.storey=='b'+(window.__S||82));
 for(const o of g)o.traverse(m=>{if(!(m.isMesh||m.type=='Mesh'))return;const geo=m.geometry,n=(geo.index?geo.index.count:geo.attributes.position.count)/3,k=(m.material.userData&&m.material.userData.key)||m.material.type;by[k]=(by[k]||0)+n;calls[k]=(calls[k]||0)+1;tot+=n;tc++});
 R.push('storey '+(window.__S||82)+': meshes '+tc+' tris '+Math.round(tot/1000)+'k');R.push(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>k+' '+Math.round(v/1000)+'k/'+calls[k]).join('  '));
 const c2={};for(const o of g)o.traverse(m=>{if(m.isMesh||m.type=='Mesh'){const k=(m.material.userData&&m.material.userData.key)||m.material.type;c2[k]=(c2[k]||0)+1}});
 R.push('most meshes: '+Object.entries(c2).sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>k+':'+v).join(' '));
 return R.join('\n')})()
