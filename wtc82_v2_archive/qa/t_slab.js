// slab openings stay open (the user, 2026-11-13: 79's "stray floor" -- the slab's triangulation bridged an escalator well and the
// landing pit that shares its edge): no slab top / soffit triangle anywhere inside a floor's openings (shafts, stairs, wells, pits)
(()=>{const R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),v=new T.Vector3();scn.updateMatrixWorld(true);
 const H={};for(const f of BUILT){const D=FLOOR_DATA[f];if(!D)continue;H[f]=D.typical.shafts.map(shaftHole).concat(stairHoles(f),ESCALATOR_CUTS(f)).map(h=>[h[0]+.15,h[1]+.15,h[2]-.15,h[3]-.15])}
 const bad={};scn.traverse(m=>{if(!(m.isMesh||m.type=='Mesh'))return;const k=m.material&&m.material.userData&&m.material.userData.key;if(!/^(slab|concrete|carpet)$/.test(k||''))return;
  const p=m.geometry.attributes.position,ix=m.geometry.index?m.geometry.index.array:null,n=ix?ix.length:p.count,P=i=>{v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(m.matrixWorld);return[v.x,v.y,v.z]};
  for(let t=0;t<n;t+=3){const a=P(ix?ix[t]:t),b=P(ix?ix[t+1]:t+1),c=P(ix?ix[t+2]:t+2);if(Math.abs(a[1]-b[1])>.01||Math.abs(a[1]-c[1])>.01)continue;
   const f=storeyAt(a[1]+.5),Hf=H[f];if(!Hf||Math.abs(a[1]-FY(f))>.4)continue;const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
   const h=Hf.find(h=>x>h[0]&&x<h[2]&&z>h[1]&&z<h[3]);if(h){const key=f+' '+h.map(q=>(q|0)).join(',');bad[key]=(bad[key]||0)+1}}});
 const L=Object.entries(bad);ok(L.length==0,'no slab inside an opening on '+BUILT.join(' / ')+(L.length?': '+L.map(([k,n])=>k+' x'+n).join(' | '):''));
 return R.join('\n')})()
