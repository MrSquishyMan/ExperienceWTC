// RULES 22: no z-fighting.  Every axis-aligned face the world builder made (W.QLOG), grouped by plane: two faces on the same plane
// (within 0.004'), facing the same way and overlapping, where someone can see them (in front of them a room, or the outdoors) -- of
// different materials, or of one TEXTURED material inside the building (two layers of one stone or plaster fight as visibly as two
// materials: their patterns do not line up).  Overlaps of one flat-coloured material cannot show and are only counted.
(()=>{const q=__qa,L=q.W.QLOG,R=[],T=.004,by=new Map();
 for(const f of L){const k=f[0]+'|'+f[1];if(!by.has(k))by.set(k,[]);by.get(k).push(f)}
 const out=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>WH+.3||Math.abs(x)+Math.abs(z)>K+.3;
 const inPh=p=>{for(const o of q.W.near(p[0],p[2],.2))if(o.y0<p[1]&&o.y1>p[1]&&circleOBB(p[0],p[2],.01,o))return true;return false};
 const seen=(ax,sg,pt)=>{const p=pt.slice();p[ax]+=sg*.2;if(out(p[0],p[2]))return true;const f=storeyAt(p[1]);if(!FLOOR_DATA[f])return p[1]<FY(9)&&!inPh(p);   /* (round 068: the base's storeys -- seen unless the point in front is inside something solid) */
  if(ax==1){return !!q.LIGHT.zonePt(p[0],sg>0?p[1]:p[1]-.5,p[2],true)}return !!q.LIGHT.zonePt(p[0],p[1],p[2],true)};
 const C=new Map();let same=0;
 for(const [k,A] of by){A.sort((a,b)=>a[2]-b[2]);for(let i=0;i<A.length;i++){const f=A[i];for(let j=i+1;j<A.length&&A[j][2]-f[2]<T;j++){const g=A[j];
    const oa=Math.min(f[4],g[4])-Math.max(f[3],g[3]),ob=Math.min(f[6],g[6])-Math.max(f[5],g[5]);if(oa<.02||ob<.02||oa*ob<.05)continue;
    const k0=f[7].split('@')[0],tex=k0==g[7].split('@')[0]&&MAT[k0]&&MAT[k0].uniforms&&MAT[k0].uniforms.tMap&&MAT[k0].uniforms.tMap.value&&k0!='fireproof'&&k0!='deck';   // (sprayed fireproofing / deck at framing joints: fine noise, no pattern to misalign)
    if(k0==g[7].split('@')[0]&&!tex){same++;continue}
    const ax=f[0],pt=[0,0,0];pt[ax]=f[2];pt[(ax+1)%3]=(Math.max(f[3],g[3])+Math.min(f[4],g[4]))/2;pt[(ax+2)%3]=(Math.max(f[5],g[5])+Math.min(f[6],g[6]))/2;
    if(!seen(ax,f[1],pt))continue;if(tex){const p=pt.slice();p[ax]+=f[1]*.2;if(out(p[0],p[2])){same++;continue}}const mk=[f[7],g[7]].sort().join('~'),c=C.get(mk)||{n:0,a:0,ex:[]};c.n++;c.a+=oa*ob;
    if(c.ex.length<5)c.ex.push('xyz'[ax]+(f[1]>0?'+':'-')+' '+pt.map(v=>v.toFixed(2)).join(',')+' d'+(g[2]-f[2]).toFixed(3)+' ['+(oa*ob).toFixed(1)+']'+(window.__SRC?' {'+f[8]+' | '+g[8]+'}':''));C.set(mk,c)}}}
 const bad=[...C].sort((a,b)=>b[1].a-a[1].a);
 R.push((bad.length?'FAIL':'ok  ')+' 22 no two surfaces (different, or of one textured material) on one plane in view'+(bad.length?': '+bad.reduce((a,b)=>a+b[1].n,0)+' overlaps in '+bad.length+' material pairs':'')+' (flat-colour same-material overlaps, which cannot show: '+same+')');
 for(const [mk,c] of bad.slice(0,window.__ALL?99:12))R.push('   '+mk+' n'+c.n+' a'+c.a.toFixed(0)+' :: '+c.ex.join(' ; '));
 return R.join('\n')})()
