(()=>{const q=__qa,R=[];const d=q.DOORS[0];let n=0,c=0,info=[];d.g.traverse(o=>{if(o.isMesh){n++;if(o.geometry.attributes.color)c++;else info.push(o.material.userData.key+' vc='+o.material.vertexColors+' attrs='+Object.keys(o.geometry.attributes))}});
R.push('door meshes '+n+' with color '+c);R.push(info.slice(0,3).join(' | '));return R.join('\n')})()
