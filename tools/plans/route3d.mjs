// routes through the building (v2.17.1): SITE=<folder with all.tsv, from tools/plans/mep_check.ts> node tools/plans/route3d.mjs jobs.json out.json [laid.json]
// a search on a 3" grid, square to the building, clear of every solid's box; hangers, lights and signs are not in the way (they are placed last).  A job: {name, r, a:[x,El,z], b, guide:[[x,z]..],
// snap: [[a grid height, the true one]..], w (ft off the guide), lo, hi, pref (heights), prefs, pk (v2.19.13: the heights it keeps to, a foot off them is as dear as pk times the way: under a slab, under the beams), min (straight ft between bends), da, db (first and last way: 'x', 'x+', 'y-' ..), bend (a bend's price), stick, pass (regex of what it may go through), solid (through no wall either), anyY}
import fs from 'node:fs';
const S=(process.env.SITE??'.')+'/', [,, jf, of]=process.argv, J=JSON.parse(fs.readFileSync(jf,'utf8'));
const SKIP=/^slurry|^rock|^terrain|^tieback|:paint|^arch:fdn:drain|:hanger|:(rib|shut)$|^arch:(light|sign)|^elec:b6|^fa:/; const WALL=/^arch:(b6w|fdn:wall|b5:(wall|slab))|:mark|^arch:(b6p|paint)/, B=fs.readFileSync(S+'all.tsv','utf8').split('\n').map(l=>{const p=l.split('\t');return {t:p[0],b:[+p[2],+p[3]+302,+p[4],+p[5],+p[6]+302,+p[7]]};});
// (v2.19.7: a pipe across the building's lines counts as a row of small boxes along it, not as the one box that holds it all)
if(fs.existsSync('data/tower_a/b6_pipes.json')) for(const p of JSON.parse(fs.readFileSync('data/tower_a/b6_pipes.json','utf8')).pipes) for(let q=0;q+1<p.pts.length;q++){ const a=p.pts[q],c=p.pts[q+1],s=p.size/24+(p.ins??0)/12; if([0,1,2].filter(k=>Math.abs(a[k]-c[k])>.6).length<2) continue;
  const L=Math.hypot(...a.map((v,k)=>v-c[k])), n=Math.floor(L/.4); for(let i=B.length-1;i>=0;i--){ const {t,b}=B[i]; if(!t.startsWith('mech:pipe')||[0,1,2].filter(k=>b[k+3]-b[k]>2.5).length<2) continue; const M=[0,1,2].map(k=>(b[k]+b[k+3])/2), u=[0,1,2].reduce((s,k)=>s+(M[k]-a[k])*(c[k]-a[k]),0)/L/L;
    if(u<=0||u>=1||Math.hypot(...M.map((v,k)=>v-a[k]-(c[k]-a[k])*u))>.3) continue; B.splice(i,1); for(let m=0;m<=n;m++){ const q=[...a.map((v,k)=>v+(c[k]-v)*m/n-s),...a.map((v,k)=>v+(c[k]-v)*m/n+s)]; if([0,1,2].every(k=>q[k]<b[k+3]+.3&&q[k+3]>b[k]-.3)) B.push({t,b:q}); } } }
B.push({t:'elev:fe50:car:way',b:[-13,240,-2,-4.2,264,6.4]});   // (v2.19.8: the way of F.E. 50's car through its shaft: open to look at, closed to everything laid here)
const D=0.25, X0=-104, Y0=242, Z0=-104, NX=832, NY=92, NZ=832, N=NX*NY*NZ, cache=new Map(), LF=process.argv[4], laid=LF&&fs.existsSync(LF)?JSON.parse(fs.readFileSync(LF,'utf8')):[];
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], ST=[1,-1,NX*NZ,-NX*NZ,NX,-NX], AX={x:[0,1],y:[2,3],z:[4,5],'x+':[0],'x-':[1],'y+':[2],'y-':[3],'z+':[4],'z-':[5]};
const id=(x,y,z)=>x+NX*(z+NZ*y);
// (v2.17.3: a thin plate between two of the grid's lines counts on the nearer one)
function fill(g,b,r,v){ const N3=[NX,NY,NZ], O=[X0,Y0,Z0], R=[0,1,2].map(z=>{ let lo=Math.ceil((b[z]-r-O[z])/D), hi=Math.floor((b[z+3]+r-O[z])/D); if(hi<lo) lo=hi=Math.round(((b[z]+b[z+3])/2-O[z])/D); return [Math.max(0,lo),Math.min(N3[z]-1,hi)]; }), [[i0,i1],[j0,j1],[k0,k1]]=R;
  if(i1<i0) return; for(let j=j0;j<=j1;j++) for(let k=k0;k<=k1;k++){ const o=id(0,j,k); if(v===1) g.fill(1,o+i0,o+i1+1); else for(let i=i0;i<=i1;i++) if(!g[o+i]) g[o+i]=v; } }
function grid(r,pass){ const key=r+'|'+(pass||''); let g=cache.get(key); if(!g){ g=new Uint8Array(N); const P=pass?new RegExp(pass):null; for(const q of B){ if(SKIP.test(q.t)||P&&P.test(q.t)) continue; fill(g,q.b,r,WALL.test(q.t)?2:1); } for(const q of laid) fill(g,q,r,1); cache.set(key,g); } return g; }
// (v2.19.7: a Map holds no more than 2^24 entries: a long way through the whole room needs more: shared out over 32 of them)
// (v2.19.7: `exact`: a way found on the 3" grid is laid out at its true ends and held against every solid as it stands: a wall, a slab, a casing's sheet is gone through squarely; a corner nearer to it than a bend
//  needs (RB) gets a conduit body, a small box with a cover (out['<name>#lb']), and none is nearer than that box (LB); what it touches is closed to it and it is looked for again, up to `exact` times)
const RB=0.4, LB=0.045, OVER=(a,b,e=0.004)=>a[0]<b[3]-e&&a[3]>b[0]+e&&a[1]<b[4]-e&&a[4]>b[1]+e&&a[2]<b[5]-e&&a[5]>b[2]+e;
function touches(P,r,pass,A,E,tight){ const out=[], PR=pass?new RegExp(pass):null, near=(b,p,d)=>[0,1,2].every(z=>b[z]<p[z]+d&&b[z+3]>p[z]-d), last=P.length-2;
  const all=[0,1,2].map(z=>Math.min(...P.map(p=>p[z]))-1).concat([0,1,2].map(z=>Math.max(...P.map(p=>p[z]))+1)), S=B.filter(q=>OVER(all,q.b)&&!SKIP.test(q.t)).map(q=>({b:q.b,thru:WALL.test(q.t)&&!/^arch:(b6p|paint)|:mark/.test(q.t)||PR&&PR.test(q.t),mark:/^arch:(b6p|paint)|:mark/.test(q.t)})).filter(q=>!q.mark).concat(laid.filter(b=>OVER(all,b)&&!near(b,A,.12)&&!near(b,E,.12)).map(b=>({b:[b[0]-.035,b[1]-.035,b[2]-.035,b[3]+.035,b[4]+.035,b[5]+.035]})));   // (what is laid: room for the sleeves of both)
  for(let q=0;q<=last;q++){ const p=P[q],o=P[q+1],z=[0,1,2].find(z=>Math.abs(p[z]-o[z])>1e-6); if(z===undefined) continue; const lo=Math.min(p[z],o[z]),hi=Math.max(p[z],o[z]),up=o[z]>p[z],c0=up?q>0:q<last,c1=up?q<last:q>0, L=[0,1,2].map(k=>k===z?lo+(c0?0:.1):p[k]-r).concat([0,1,2].map(k=>k===z?hi-(c1?0:.1):p[k]+r)); if(L[z]>=L[z+3]) continue;
    for(const s of S){ const b=s.b; if(!OVER(L,b)) { continue; } if(!s.thru){ out.push({leg:q,z,lo:b[z]-r,hi:b[z+3]+r}); continue; }
      if(b[z+3]-b[z]>1.7){ if(!near(b,A,.06)&&!near(b,E,.06)) out.push({leg:q,z,lo:b[z]-r,hi:b[z+3]+r}); continue; }
      const f=up?p:o, e=up?o:p; if(c0&&b[z]<lo+LB||c1&&b[z+3]>hi-LB){ out.push({turn:b,at:c0&&b[z]<lo+LB?f:e}); continue; } if(c0&&b[z]<lo+RB) tight.add(up?q:q+1); if(c1&&b[z+3]>hi-RB) tight.add(up?q+1:q); }
    // (the bend's own room: beside the corner, across the leg)
  } return out; }
class Many { constructor(){ this.m=Array.from({length:32},()=>new Map()); } get(k){ return this.m[k&31].get(k); } set(k,v){ this.m[k&31].set(k,v); } has(k){ return this.m[k&31].has(k); } }
const out={}, FAILED=[];
for(const j of J){ let own=null, noTurn=[]; const goal=[...j.a,...j.b]; let done1=false;
 for(let round=0;round<=(j.exact??0)&&!done1;round++){ j.a=goal.slice(0,3); j.b=goal.slice(3); done1=true;
  const r=j.r+(j.gap??0.06), g=own??grid(r,j.pass), w=j.w??3, lo=Math.round(((j.lo??249)-Y0)/D), hi=Math.round(((j.hi??262.6)-Y0)/D), m=Math.max(1,Math.round((j.min??0.75)/D)), G=[[j.a[0],j.a[2]],...(j.guide??[]),[j.b[0],j.b[2]]];
  const near=new Map(), off=(i,k)=>{ const key=i*NZ+k; let v=near.get(key); if(v===undefined){ const x=X0+i*D,z=Z0+k*D; v=1e9; for(let q=0;q+1<G.length;q++){ const [ax,az]=G[q],[bx,bz]=G[q+1],dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz,t=L?Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L)):0; v=Math.min(v,Math.hypot(x-ax-t*dx,z-az-t*dz)); } near.set(key,v); } return v; };
  const cell=p=>[Math.round((p[0]-X0)/D),Math.round((p[1]-Y0)/D),Math.round((p[2]-Z0)/D)], A=cell(j.a), E=cell(j.b), e=id(...[E[0],E[1],E[2]]), ex=(j.free??1)/D;
  const okc=(i,y,k,c)=>{ if(i<0||k<0||y<0||i>=NX||k>=NZ||y>=NY) return 0; const nA=Math.abs(i-A[0])+Math.abs(y-A[1])+Math.abs(k-A[2])<=ex, nE=Math.abs(i-E[0])+Math.abs(y-E[1])+Math.abs(k-E[2])<=ex; const v=g[c]; if(v===4) return 0; if((v===1||v===2&&j.solid)&&!nA&&!nE) return 0; if((y<lo||y>hi)&&!(Math.hypot(i-A[0],k-A[2])<=2/D||Math.hypot(i-E[0],k-E[2])<=2/D)) return 0; const f=off(i,k); if(f>w) return 0; return 1+(v===2?1.5:0)+f*(j.stick??0.25)+(j.prefs?Math.min(...j.prefs.map(p=>Math.abs(Y0+y*D-p)))*(j.pk??1.5):j.pref!==undefined&&y>=lo?Math.abs(Y0+y*D-j.pref)*0.12:0); };
  // state: cell * 6 dirs * (m+1) runs
  const K=6*(m+1), best=new Many(), prev=new Many(), H=[]; const push=(c,s)=>{ H.push([c,s]); let i=H.length-1; while(i){ const p=(i-1)>>1; if(H[p][0]<=H[i][0]) break; [H[p],H[i]]=[H[i],H[p]]; i=p; } }, pop=()=>{ const t=H[0],l=H.pop(); if(H.length){ H[0]=l; let i=0; for(;;){ let a=2*i+1; if(a>=H.length) break; if(a+1<H.length&&H[a+1][0]<H[a][0]) a++; if(H[i][0]<=H[a][0]) break; [H[a],H[i]]=[H[i],H[a]]; i=a; } } return t; };
  const est=(i,y,k)=>(j.hw??1.6)*(Math.abs(i-E[0])+(j.anyY?0:Math.abs(y-E[1]))+Math.abs(k-E[2]));
  const a=id(...A); for(const d of j.da?AX[j.da]:[0,1,2,3,4,5]){ const s=a*K+d*(m+1); best.set(s,0); push(est(...A),s); }
  let fin=-1,n=0,far=1e9,fc=null; const done=new Many();
  while(H.length){ const [,s]=pop(); if(done.has(s)) continue; done.set(s,1); if(++n>(j.max??9e6)) break; const c=Math.floor(s/K), rr=s%K, d=Math.floor(rr/(m+1)), run=rr%(m+1), y=Math.floor(c/(NX*NZ)), k=Math.floor(c%(NX*NZ)/NX), i=c%NX, cs=best.get(s);
    const h=est(i,y,k); if(h<far&&d>=0){far=h;fc=[X0+i*D,Y0+y*D,Z0+k*D];} if((c===e||j.anyY&&i===E[0]&&k===E[2]&&y>=lo&&y<=hi)&&(!j.db||AX[j.db].includes(d))&&run>=m){ fin=s; break; }
    const held=run>0&&noTurn.length&&noTurn.some(b=>{ const x=X0+i*D,h=Y0+y*D,u=Z0+k*D; return x>b[0]&&x<b[3]&&h>b[1]&&h<b[4]&&u>b[2]&&u<b[5]; }), inw=j.exact&&run>0&&(g[c]===2||g[c-ST[d]]===2);
    for(let q=0;q<6;q++){ if((q^1)===d&&run>0) continue; if(q!==d&&held) continue; if(q!==d&&run<m&&!(run===0&&c===a&&!j.da)) continue; const v=DIR[q], c2=c+ST[q], k0=okc(i+v[0],y+v[1],k+v[2],c2); if(!k0) continue; const nr=q===d?Math.min(m,run+1):1, s2=c2*K+q*(m+1)+nr, nc=cs+k0+(q!==d?(j.bend??40)+(inw?25:0):0); if(nc<(best.get(s2)??1e18)){ best.set(s2,nc); prev.set(s2,s); push(nc+est(i+v[0],y+v[1],k+v[2]),s2); } } }
  if(fin<0){ const [i,y,k]=fc?[Math.round((fc[0]-X0)/D),Math.round((fc[1]-Y0)/D),Math.round((fc[2]-Z0)/D)]:A; const by=new Set(); for(const q of B){ const b=q.b; if(b[0]-r-D<fc[0]&&b[3]+r+D>fc[0]&&b[1]-r-D<fc[1]&&b[4]+r+D>fc[1]&&b[2]-r-D<fc[2]&&b[5]+r+D>fc[2]) by.add(q.t.split(':').slice(0,4).join(':')); } console.log('NO WAY',j.name,round?`after ${round} more tries`:'',n,'nearest',fc,[...by].slice(0,8).join(' ')); out[j.name]=null; continue; }
  let P=[]; for(let s=fin;s!==undefined;s=prev.get(s)){ const c=Math.floor(s/K); P.push([X0+c%NX*D,Y0+Math.floor(c/(NX*NZ))*D,Z0+Math.floor(c%(NX*NZ)/NX)*D]); } P.reverse(); P=P.filter((p,q)=>!q||p.some((v,z)=>v!==P[q-1][z]));
  P=P.filter((p,q)=>q===0||q===P.length-1||[0,1,2].some(z=>Math.sign(p[z]-P[q-1][z])!==Math.sign(P[q+1][z]-p[z])));
  const raw=P.map(p=>[...p]);
  // the exact ends: the legs beside them take their figures
  const fix=(q,ref,step)=>{ for(let z=0;z<3;z++){ let o=q; const v=P[q][z]; while(o>=0&&o<P.length&&P[o][z]===v){ P[o][z]=ref[z]; o+=step; } } }; fix(0,j.a,1); if(j.anyY) j.b[1]=P[P.length-1][1]; fix(P.length-1,j.b,-1); for(const [v,to] of j.snap??[]) for(const p of P) if(p[1]===v) p[1]=to;   // (snap: a line of the grid stands for a true height)
 
  if(j.exact){ const tight=new Set(), T=touches(P,j.r,j.pass,j.a,j.b,tight); if(!T.length) out[j.name+'#lb']=[...tight].map(q=>P[q].map(v=>+v.toFixed(3))); if(T.length){ if(round===j.exact){ console.log('NO WAY',j.name,'touches',JSON.stringify(T.slice(0,3))); out[j.name]=null; continue; }
    own??=Uint8Array.from(g); for(const t of T){ if(t.turn){ const b=t.turn, c=t.at; noTurn.push([0,1,2].map(z=>Math.max(b[z]-.06,c[z]-1.6)).concat([0,1,2].map(z=>Math.min(b[z+3]+.06,c[z]+1.6)))); continue; }
      const p=raw[t.leg],o=raw[t.leg+1],z=t.z; for(let v=Math.min(p[z],o[z]);v<=Math.max(p[z],o[z])+1e-6;v+=D) if(v>t.lo-.13&&v<t.hi+.13){ const e=[...p]; e[z]=v; own[id(...cell(e))]=4; } }
    done1=false; continue; } }
  const L=P.slice(1).reduce((s,p,q)=>s+Math.hypot(p[0]-P[q][0],p[1]-P[q][1],p[2]-P[q][2]),0); out[j.name]=P.map(p=>p.map(v=>+v.toFixed(3)));
  if(!j.dry) for(let q=0;q+1<P.length;q++){ const p=P[q],o=P[q+1],b=[0,1,2].map(z=>Math.min(p[z],o[z])-j.r).concat([0,1,2].map(z=>Math.max(p[z],o[z])+j.r)); laid.push(b); for(const [key,gg] of cache) fill(gg,b,+key.split('|')[0],1); }
  console.log(j.name,`${L.toFixed(0)} ft, ${P.length-2} bends`,JSON.stringify(out[j.name].map(p=>p.map(v=>+v.toFixed(2)))),j.exact?`tries ${round+1}`:'');
 }
}
fs.writeFileSync(of,JSON.stringify(out)); if(LF) fs.writeFileSync(LF,JSON.stringify(laid));
