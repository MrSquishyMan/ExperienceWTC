// routes through the building (v2.17.1): SITE=<folder with all.tsv, from tools/plans/mep_check.ts> node tools/plans/route3d.mjs jobs.json out.json [laid.json]
// a search on a 3" grid, square to the building, clear of every solid's box; hangers, lights and signs are not in the way (they are placed last).  A job: {name, r, a:[x,El,z], b, guide:[[x,z]..],
// w (ft off the guide), lo, hi, pref (heights), min (straight ft between bends), da, db (first and last way: 'x', 'x+', 'y-' ..), bend (a bend's price), stick, pass (regex of what it may go through), solid (through no wall either), anyY}
import fs from 'node:fs';
const S=(process.env.SITE??'.')+'/', [,, jf, of]=process.argv, J=JSON.parse(fs.readFileSync(jf,'utf8'));
const SKIP=/^slurry|^rock|^terrain|^tieback|:paint|^arch:fdn:drain|:hanger|:(rib|shut)$|^arch:(light|sign)|^elec:b6|^fa:/; const WALL=/^arch:(b6w|fdn:wall|b5:(wall|slab))|:mark|^arch:(b6p|paint)/, B=fs.readFileSync(S+'all.tsv','utf8').split('\n').map(l=>{const p=l.split('\t');return {t:p[0],b:[+p[2],+p[3]+302,+p[4],+p[5],+p[6]+302,+p[7]]};});
const D=0.25, X0=-104, Y0=242, Z0=-104, NX=832, NY=92, NZ=832, N=NX*NY*NZ, cache=new Map(), LF=process.argv[4], laid=LF&&fs.existsSync(LF)?JSON.parse(fs.readFileSync(LF,'utf8')):[];
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], ST=[1,-1,NX*NZ,-NX*NZ,NX,-NX], AX={x:[0,1],y:[2,3],z:[4,5],'x+':[0],'x-':[1],'y+':[2],'y-':[3],'z+':[4],'z-':[5]};
const id=(x,y,z)=>x+NX*(z+NZ*y);
// (v2.17.3: a thin plate between two of the grid's lines counts on the nearer one)
function fill(g,b,r,v){ const N3=[NX,NY,NZ], O=[X0,Y0,Z0], R=[0,1,2].map(z=>{ let lo=Math.ceil((b[z]-r-O[z])/D), hi=Math.floor((b[z+3]+r-O[z])/D); if(hi<lo) lo=hi=Math.round(((b[z]+b[z+3])/2-O[z])/D); return [Math.max(0,lo),Math.min(N3[z]-1,hi)]; }), [[i0,i1],[j0,j1],[k0,k1]]=R;
  if(i1<i0) return; for(let j=j0;j<=j1;j++) for(let k=k0;k<=k1;k++){ const o=id(0,j,k); if(v===1) g.fill(1,o+i0,o+i1+1); else for(let i=i0;i<=i1;i++) if(!g[o+i]) g[o+i]=v; } }
function grid(r,pass){ const key=r+'|'+(pass||''); let g=cache.get(key); if(!g){ g=new Uint8Array(N); const P=pass?new RegExp(pass):null; for(const q of B){ if(SKIP.test(q.t)||P&&P.test(q.t)) continue; fill(g,q.b,r,WALL.test(q.t)?2:1); } for(const q of laid) fill(g,q,r,1); cache.set(key,g); } return g; }
const out={};
for(const j of J){
  const r=j.r+(j.gap??0.06), g=grid(r,j.pass), w=j.w??3, lo=Math.round(((j.lo??249)-Y0)/D), hi=Math.round(((j.hi??262.6)-Y0)/D), m=Math.max(1,Math.round((j.min??0.75)/D)), G=[[j.a[0],j.a[2]],...(j.guide??[]),[j.b[0],j.b[2]]];
  const near=new Map(), off=(i,k)=>{ const key=i*NZ+k; let v=near.get(key); if(v===undefined){ const x=X0+i*D,z=Z0+k*D; v=1e9; for(let q=0;q+1<G.length;q++){ const [ax,az]=G[q],[bx,bz]=G[q+1],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz,t=L?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)):0; v=Math.min(v,Math.hypot(x-ax-t*dx,z-az-t*dz)); } near.set(key,v); } return v; };
  const cell=p=>[Math.round((p[0]-X0)/D),Math.round((p[1]-Y0)/D),Math.round((p[2]-Z0)/D)], A=cell(j.a), E=cell(j.b), e=id(...[E[0],E[1],E[2]]), ex=(j.free??1)/D;
  const okc=(i,y,k,c)=>{ if(i<0||k<0||y<0||i>=NX||k>=NZ||y>=NY) return 0; const nA=Math.abs(i-A[0])+Math.abs(y-A[1])+Math.abs(k-A[2])<=ex, nE=Math.abs(i-E[0])+Math.abs(y-E[1])+Math.abs(k-E[2])<=ex; const v=g[c]; if((v===1||v===2&&j.solid)&&!nA&&!nE) return 0; if((y<lo||y>hi)&&!(Math.hypot(i-A[0],k-A[2])<=2/D||Math.hypot(i-E[0],k-E[2])<=2/D)) return 0; const f=off(i,k); if(f>w) return 0; return 1+(v===2?1.5:0)+f*(j.stick??0.25)+(j.pref!==undefined&&y>=lo?Math.abs(Y0+y*D-j.pref)*0.12:0); };
  // state: cell * 6 dirs * (m+1) runs
  const K=6*(m+1), best=new Map(), prev=new Map(), H=[]; const push=(c,s)=>{ H.push([c,s]); let i=H.length-1; while(i){ const p=(i-1)>>1; if(H[p][0]<=H[i][0]) break; [H[p],H[i]]=[H[i],H[p]]; i=p; } }, pop=()=>{ const t=H[0],l=H.pop(); if(H.length){ H[0]=l; let i=0; for(;;){ let a=2*i+1; if(a>=H.length) break; if(a+1<H.length&&H[a+1][0]<H[a][0]) a++; if(H[i][0]<=H[a][0]) break; [H[a],H[i]]=[H[i],H[a]]; i=a; } } return t; };
  const est=(i,y,k)=>(j.hw??1.6)*(Math.abs(i-E[0])+(j.anyY?0:Math.abs(y-E[1]))+Math.abs(k-E[2]));
  const a=id(...A); for(const d of j.da?AX[j.da]:[0,1,2,3,4,5]){ const s=a*K+d*(m+1); best.set(s,0); push(est(...A),s); }
  let fin=-1,n=0,far=1e9,fc=null; const done=new Set();
  while(H.length){ const [,s]=pop(); if(done.has(s)) continue; done.add(s); if(++n>(j.max??9e6)) break; const c=Math.floor(s/K), rr=s%K, d=Math.floor(rr/(m+1)), run=rr%(m+1), y=Math.floor(c/(NX*NZ)), k=Math.floor(c%(NX*NZ)/NX), i=c%NX, cs=best.get(s);
    const h=est(i,y,k); if(h<far&&d>=0){far=h;fc=[X0+i*D,Y0+y*D,Z0+k*D];} if((c===e||j.anyY&&i===E[0]&&k===E[2]&&y>=lo&&y<=hi)&&(!j.db||AX[j.db].includes(d))&&run>=m){ fin=s; break; }
    for(let q=0;q<6;q++){ if((q^1)===d&&run>0) continue; if(q!==d&&run<m&&!(run===0&&c===a&&!j.da)) continue; const v=DIR[q], c2=c+ST[q], k0=okc(i+v[0],y+v[1],k+v[2],c2); if(!k0) continue; const nr=q===d?Math.min(m,run+1):1, s2=c2*K+q*(m+1)+nr, nc=cs+k0+(q!==d?(j.bend??40):0); if(nc<(best.get(s2)??1e18)){ best.set(s2,nc); prev.set(s2,s); push(nc+est(i+v[0],y+v[1],k+v[2]),s2); } } }
  if(fin<0){ const [i,y,k]=fc?[Math.round((fc[0]-X0)/D),Math.round((fc[1]-Y0)/D),Math.round((fc[2]-Z0)/D)]:A; const by=new Set(); for(const q of B){ const b=q.b; if(b[0]-r-D<fc[0]&&b[3]+r+D>fc[0]&&b[1]-r-D<fc[1]&&b[4]+r+D>fc[1]&&b[2]-r-D<fc[2]&&b[5]+r+D>fc[2]) by.add(q.t.split(':').slice(0,4).join(':')); } console.log('NO WAY',j.name,n,'nearest',fc,[...by].slice(0,8).join(' ')); out[j.name]=null; continue; }
  let P=[]; for(let s=fin;s!==undefined;s=prev.get(s)){ const c=Math.floor(s/K); P.push([X0+c%NX*D,Y0+Math.floor(c/(NX*NZ))*D,Z0+Math.floor(c%(NX*NZ)/NX)*D]); } P.reverse(); P=P.filter((p,q)=>!q||p.some((v,z)=>v!==P[q-1][z]));
  P=P.filter((p,q)=>q===0||q===P.length-1||[0,1,2].some(z=>Math.sign(p[z]-P[q-1][z])!==Math.sign(P[q+1][z]-p[z])));
  // the exact ends: the legs beside them take their figures
  const fix=(q,ref,step)=>{ for(let z=0;z<3;z++){ let o=q; const v=P[q][z]; while(o>=0&&o<P.length&&P[o][z]===v){ P[o][z]=ref[z]; o+=step; } } }; fix(0,j.a,1); if(j.anyY) j.b[1]=P[P.length-1][1]; fix(P.length-1,j.b,-1);
  const L=P.slice(1).reduce((s,p,q)=>s+Math.hypot(p[0]-P[q][0],p[1]-P[q][1],p[2]-P[q][2]),0); out[j.name]=P.map(p=>p.map(v=>+v.toFixed(3)));
  if(!j.dry) for(let q=0;q+1<P.length;q++){ const p=P[q],o=P[q+1],b=[0,1,2].map(z=>Math.min(p[z],o[z])-j.r).concat([0,1,2].map(z=>Math.max(p[z],o[z])+j.r)); laid.push(b); for(const [key,gg] of cache) fill(gg,b,+key.split('|')[0],1); }
  console.log(j.name,`${L.toFixed(0)} ft, ${P.length-2} bends`,JSON.stringify(out[j.name].map(p=>p.map(v=>+v.toFixed(2)))));
}
fs.writeFileSync(of,JSON.stringify(out)); if(LF) fs.writeFileSync(LF,JSON.stringify(laid));
