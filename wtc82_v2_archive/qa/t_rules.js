// RULES.md checks that can be tested on the built world (every built floor).  One line per rule: ok / FAIL + the first findings.
(()=>{const q=__qa,R=[],FL=Object.keys(FLOOR_DATA).map(Number).sort((a,b)=>a-b),PH=q.W.PH;
 const rep=(rule,name,bad,fmt)=>R.push((bad.length?'FAIL ':'ok   ')+rule+' '+name+(bad.length?': '+bad.length+' -- '+bad.slice(0,window.__ALL?999:10).map(fmt||String).join(' | '):''));
 const f2=v=>(+v).toFixed(2),P3=(x,y,z)=>f2(x)+','+f2(y)+','+f2(z);
 const inB=(o,x,z,m)=>{const dx=x-o.cx,dz=z-o.cz,lx=dx*o.c-dz*o.s,lz=dx*o.s+dz*o.c;return Math.abs(lx)<=o.hx+(m||0)&&Math.abs(lz)<=o.hz+(m||0)};
 const solid=(x,y,z,skip)=>{for(const o of q.W.near(x,z,.3)){if(o.y0>y||o.y1<y||(skip&&skip.includes(o.tag)))continue;if(inB(o,x,z))return o}return null};
 // ---- 34: every wall device on a real face (not a frame, not an opening), not buried, across its whole width
 {const bad=[];const dev=(f,kind,x,z,nx,nz,y,hw,front)=>{const ux=nz,uz=-nx;
   for(const t of [-hw*.9,0,hw*.9]){const bx=x+ux*t-nx*.03,bz=z+uz*t-nz*.03,b=solid(bx,y,bz,['floor','panel','pullbox']);
    if(!b||b.tag=='frame'||b.tag=='elevdoor'){bad.push([f,kind,x,y,z,b?'on a '+b.tag:'no wall behind']);return}}
   if(front!==false){const b=solid(x+nx*.4,y,z+nz*.4,['floor','panel','pullbox','sill']);if(b){bad.push([f,kind,x,y,z,'buried in '+b.tag]);return}}
   // (a leaf or a car on the device's side of the wall only: one behind the wall -- 78's freight car behind Elec Cl N's back wall -- is not in its way)
   for(const d of q.DYN){if(d.y0>y||d.y1<y)continue;if((d.cx-x)*nx+(d.cz-z)*nz<0)continue;if(inB(d,x,z,hw*.5)){bad.push([f,kind,x,y,z,'in a door']);return}}};
  for(const f of FL){const D=FLOOR_DATA[f],Y=FY(f),A=DATA_FIRE[f]||{};
   for(const s of A.strobes||[])dev(f,'strobe',s[0],s[1],s[2],s[3],Y+7,.2);
   for(const s of A.pulls||[])dev(f,'pull',s[0],s[1],s[2],s[3],Y+4,.21);
   for(const s of A.warden||[])dev(f,'warden',s[0],s[1],s[2],s[3],Y+4.6,.45);
   for(const s of A.panels||[])dev(f,'FA cabinet '+s[4],s[0],s[1],s[2],s[3],Y+5,.4,false);
   for(const c of D.calls||[]){dev(f,'hall station',c.x,c.z,c.nx,c.nz,Y+4.05,.1);if(c.sign)dev(f,'hall station sign',c.x,c.z,c.nx,c.nz,Y+5.6,.75)}
   for(const [x,z,nx,nz,,,on] of D.signs||[])if(on!='leaf')dev(f,'door sign',x,z,nx,nz,Y+5,.4);   // (a plate on a door leaf moves with it: not a wall device)
   for(const p of D.panels||[])dev(f,'panel '+p.id,p.x,p.z,p.nx,p.nz,Y+5,p.w/2*.9,false);
   for(const e of D.exits||[]){const y=Y+(e.y!=null?e.y:e.over?7.6:e.mount=='side'?7.85:7.5);
    if(e.mount=='side')dev(f,'exit sign (side)',e.x,e.z,e.n[0],e.n[1],y,.1,false);else{dev(f,'exit sign',e.x,e.z,e.n[0],e.n[1],y-.27,.5,false);dev(f,'exit sign',e.x,e.z,e.n[0],e.n[1],y+.27,.5,false)}}}
  rep('34','wall devices on a real face, clear of openings',bad,b=>b[0]+' '+b[1]+' '+P3(b[2],b[3],b[4])+' '+b[5])}
 // ---- 35: ceiling devices on a ceiling, clear of every fixture and of each other
 {const bad=[],QL=q.W.QLOG.filter(f=>f[0]==1&&f[1]<0);const under=(x,y,z,tol)=>QL.some(f=>Math.abs(f[2]-y)<tol&&z>=f[3]-.01&&z<=f[4]+.01&&x>=f[5]-.01&&x<=f[6]+.01);   // (axis 1: a = z, b = x)
  for(const f of FL){const A=DATA_FIRE[f]||{},Y=FY(f),devs=[];
   for(const s of A.speakers||[])devs.push(['speaker',s[0],s[2],s[1],.31,s[3]]);for(const s of A.detectors||[])devs.push(['detector',s[0],s[2],s[1],.25,s[3]]);for(const s of A.sprinklers||[])devs.push(['sprinkler',s[0],s[2],s[1],.14,'']);
   const fx=FIX.filter(e=>e.y>Y+6&&e.y<Y+SH(f)&&!(e.cid||'').startsWith('flash')&&!e.en&&e.P>=1);
   for(const d of devs){const [k,x,y,z,r,surf]=d;
    if(Math.abs(y-(Y+11.396))>.01&&surf!='slab'&&!under(x,y,z,.09)){bad.push([f,k,x,y,z,'no ceiling there']);continue}
    for(const e of fx){if(Math.abs(e.y-y)>1.2)continue;const h=(e.len||0)/2,hx=e.o=='x'?h:h?(.5):.45,hz=e.o=='z'?h:h?(.5):.45,dx=Math.max(0,Math.abs(x-e.x)-(h?hx:0)),dz=Math.max(0,Math.abs(z-e.z)-(h?hz:0));
     if(Math.hypot(dx,dz)<r+(h?0:.45)){bad.push([f,k,x,y,z,'on a light']);break}}
    for(const o of devs)if(o!==d&&Math.abs(o[2]-y)<.5&&Math.hypot(o[1]-x,o[3]-z)<r+o[4]+.05){bad.push([f,k,x,y,z,'touching a '+o[0]]);break}}}
  rep('35','ceiling devices on a ceiling, clear of fixtures and each other',bad,b=>b[0]+' '+b[1]+' '+P3(b[2],b[3],b[4])+' '+b[5])}
 // ---- 24 / 23: walls sharing space; cracks (a thin open slit between two solids with nothing closing it)
 {const ST=PH.filter(o=>['wall','mass','shaft','column','cornerwall','frame','partition',''].includes(o.tag)&&Math.abs(o.s*o.c)<1e-6&&o.y1-o.y0>2).map(o=>{const ax=Math.abs(o.c)>.5;return{x0:o.cx-(ax?o.hx:o.hz),x1:o.cx+(ax?o.hx:o.hz),z0:o.cz-(ax?o.hz:o.hx),z1:o.cz+(ax?o.hz:o.hx),y0:o.y0,y1:o.y1,tag:o.tag}});
  const G=new Map(),key=(i,j)=>i+','+j;for(const b of ST)for(let i=Math.floor(b.x0/8);i<=Math.floor(b.x1/8);i++)for(let j=Math.floor(b.z0/8);j<=Math.floor(b.z1/8);j++){const k=key(i,j);if(!G.has(k))G.set(k,[]);G.get(k).push(b)}
  const over=[],crack=[],seen=new Set();
  const covered=(x,y,z)=>!!solid(x,y,z,['floor']);
  for(const L of G.values())for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const p=L[a],r=L[b],yo=Math.min(p.y1,r.y1)-Math.max(p.y0,r.y0);if(yo<1.5)continue;
    const ox=Math.min(p.x1,r.x1)-Math.max(p.x0,r.x0),oz=Math.min(p.z1,r.z1)-Math.max(p.z0,r.z0),ym=(Math.max(p.y0,r.y0)+Math.min(p.y1,r.y1))/2;
    if(p.tag=='wall'&&r.tag=='wall'&&ox>.02&&oz>.02){const tp=Math.min(p.x1-p.x0,p.z1-p.z0),tr=Math.min(r.x1-r.x0,r.z1-r.z0);
     if(ox*oz>1.6*Math.max(tp,tr)*Math.max(tp,tr)){const k=[f2((Math.max(p.x0,r.x0)+Math.min(p.x1,r.x1))/2),f2(ym),f2((Math.max(p.z0,r.z0)+Math.min(p.z1,r.z1))/2)].join();if(!seen.has(k)){seen.add(k);over.push(k+' area '+f2(ox*oz))}}}
    for(const [gap,ov,ax] of [[-ox,oz,'x'],[-oz,ox,'z']]){if(gap<.004||gap>.11||ov<.25)continue;
     const cx=ax=='x'?(Math.min(p.x1,r.x1)+Math.max(p.x0,r.x0))/2:(Math.max(p.x0,r.x0)+Math.min(p.x1,r.x1))/2,cz=ax=='z'?(Math.min(p.z1,r.z1)+Math.max(p.z0,r.z0))/2:(Math.max(p.z0,r.z0)+Math.min(p.z1,r.z1))/2;
     if(covered(cx,ym,cz)||storeyAt(ym)<FL[0]||storeyAt(ym)>FL[FL.length-1])continue;
     // a slit only matters where it can be looked through: both ends of it open (a room each side)
     const E=d=>ax=='x'?[[cx,cz-ov/2-d],[cx,cz+ov/2+d]]:[[cx-ov/2-d,cz],[cx+ov/2+d,cz]],[a0,a1]=E(.02),[b0,b1]=E(.3);
     if(covered(a0[0],ym,a0[1])||covered(a1[0],ym,a1[1])||!q.LIGHT.zonePt(b0[0],ym,b0[1],true)||!q.LIGHT.zonePt(b1[0],ym,b1[1],true))continue;
     const k=[f2(cx),Math.round(ym),f2(cz)].join();if(!seen.has(k)){seen.add(k);crack.push(storeyAt(ym)+' '+k+' gap '+gap.toFixed(3)+' '+p.tag+'|'+r.tag)}}}
  rep('24','no two walls in the same space',over);rep('23','no see-through slits between solids',crack)}
 // ---- 30: entrances in stone (travertine lobbies, 78's verde corridor) set back 11 3/4"; 28: door leaves fill their frames
 {const bad=[];for(const e of HWD){const D=FLOOR_DATA[e.f];if(!D)continue;const p=[e.x+e.n[0]*1.5,e.z+e.n[1]*1.5],rm=D.rooms.find(r=>r.rects.some(k=>p[0]>k[0]&&p[0]<k[2]&&p[1]>k[1]&&p[1]<k[3]));
   const stone=rm&&(rm.kind=='lobby'||(e.f==78&&rm.name=='main corridor'));if(stone&&e.dd<ENT_SB-.005)bad.push(e.f+' '+e.car+' dd '+f2(e.dd))}
  rep('30','lobby entrances set back per J / 233',bad);
  const b2=[];for(const d of q.DOORS){if(d.o.style=='stall')continue;if(d.col.hx*2<d.o.w-.03)b2.push('door '+d.id+' '+f2(d.o.cx)+','+f2(d.o.cz)+' leaf '+f2(d.col.hx*2)+' in '+f2(d.o.w))}
  rep('28','door leaves fill their frames',b2)}
 // ---- 29: every door into a stair swings into it with a push bar on the push side
 {const bad=[];for(const f of FL){const D=FLOOR_DATA[f],room=(x,z)=>D.rooms.find(r=>r.rects.some(k=>x>k[0]&&x<k[2]&&z>k[1]&&z<k[3]));
   for(const d of q.DOORS){if(Math.abs(d.y0-FY(f))>.5||d.o.style=='stall')continue;const nx=d.o.uz,nz=-d.o.ux,a=room(d.o.cx+nx*1.2,d.o.cz+nz*1.2),b=room(d.o.cx-nx*1.2,d.o.cz-nz*1.2);
    const sa=!!(a&&a.kind=='stair'),sb=!!(b&&b.kind=='stair');if(sa==sb)continue;const want=sa?1:-1;
    if(d.o.swing!=want||!d.o.panic)bad.push(f+' door '+f2(d.o.cx)+','+f2(d.o.cz)+(d.o.swing!=want?' swings out of the stair':'')+(d.o.panic?'':' no push bar'))}}
  rep('29','stair doors swing into the stair, push bar',bad)}
 // ---- 31: every local lobby: its mouth 1'-3" in from each wall line (the winglets out to the light band's edge)
 {const bad=[];for(const f of FL){const D=FLOOR_DATA[f];for(const rm of D.rooms.filter(r=>r.kind=='lobby')){const lb=rm.rects[0];
    const m=D.walls.flatMap(w=>w.a[1]==w.b[1]&&Math.abs(w.a[1]-lb[1])<.5?w.ops.filter(o=>o.type=='open').map(o=>[w.a[0]+o.c-o.w/2,w.a[0]+o.c+o.w/2]):[]).find(m=>m[0]>=lb[0]-.5&&m[1]<=lb[2]+.5);
    if(!m)bad.push(f+' '+rm.name+' no mouth');else if(Math.abs(m[0]-lb[0]-1.25)>.02||Math.abs(lb[2]-m[1]-1.25)>.02)bad.push(f+' '+rm.name+' winglets '+f2(m[0]-lb[0])+' / '+f2(lb[2]-m[1]))}}
  rep('31','lobby mouths with winglets',bad)}
 // ---- 36 / 37: a station at the bottom of its cars' run calls UP only, at the top DOWN only; recall keys only at 1 / 44 / 78
 {const bad=[];for(const st of HALL){if(st.f<10)continue;   /* the main lobby's stations (floor 1): the running cars' are checked in t_lobbyelev.js; the rest belong to cars whose floors are not built (zone I locals, the 44 shuttles) */
  const cs=ELEV.cars.filter(c=>c.ents[st.f]&&Math.hypot(c.ents[st.f].x-st.x,c.ents[st.f].z-st.z)<14);if(!cs.length){bad.push(st.f+' station '+f2(st.x)+','+f2(st.z)+' serves no car');continue}
   const grp=cs.sort((a,b)=>Math.hypot(a.ents[st.f].x-st.x,a.ents[st.f].z-st.z)-Math.hypot(b.ents[st.f].x-st.x,b.ents[st.f].z-st.z))[0].grp,fl=grp.floors,here=grp.list.filter(c=>c.ents[st.f]);
   // the floors those cars really serve (the bank's, for the cars with an entrance here: 77 / 79 are PE 78 / 79's alone)
   const lo=Math.min(...fl.filter(f=>f!=77&&f!=79||grp!==ELEV.G.A||here.some(c=>['PE 78','PE 79'].includes(c.id)))),hi=Math.max(...fl);
   const want=st.f<=lo?'1':st.f>=hi?'-1':'-1,1',has=Object.keys(st.rings).map(Number).sort((a,b)=>a-b).join();
   if(want!=has)bad.push(st.f+' '+grp.name+' '+f2(st.x)+','+f2(st.z)+' has '+has+' wants '+want);
   if(st.key&&![1,44,78].includes(st.f))bad.push(st.f+' recall key off a designated level')}
  rep('36/37','hall stations: directions, recall keys',bad)}
 // ---- 44: a car's button for a built floor it has no entrance on is a blank plate
 {const bad=[];for(const c of ELEV.cars)for(const b of c.btns){if(b.f==null||!FL.includes(b.f))continue;if(!c.func.includes(b.f)&&b.k!='dead'&&c.grp.type=='local')bad.push(c.id+' button '+b.f)}
  for(const c of ELEV.cars)for(const f of c.func)if(!c.ents[f]&&!c.entsR[f])bad.push(c.id+' serves '+f+' with no entrance');
  rep('44','car buttons only for floors with an entrance',bad)}
 // ---- 26: every room of 15 sq ft or more has light (a live fixture, or windows)
 {const bad=[];for(const z of q.LIGHT.zoneStats()){if(z.area<15||z.flux>0||z.win)continue;const f=storeyAt(z.Y+.5),D=FLOOR_DATA[f];
   let nm='zone '+z.zn;bad.push(f+' '+nm+' '+Math.round(z.area)+' sf')}
  rep('26','no room without light',bad)}
 // ---- 26: every stair landing is lit by its own fixtures (a fixture counted to the wrong storey leaves its landing dark): the light on the
 //      landing's floor, each built floor of each stair but the top of the stack (the storey above it is not built)
 {const bad=[],top=Math.max(...FL);for(const s of STAIRS)for(const f of s.floors){if(!FLOOR_DATA[f]||f==top||f==s.floors[s.floors.length-1])continue;const G=stairGeo(s,f),L=Math.max(...[-1.6,0,1.6].map(o=>{const p=G.P(G.vm+o,(G.land[1]+G.land[3])/2);return q.LIGHT.at(p[0],FY(f)+3,p[1])[1]}));   // (either side of the centre line: a scissor stair's centre wall stands on it)
   if(L<.3)bad.push(s.id+' '+f+' landing '+f2(L))}
  rep('26','stair landings lit',bad)}
 // ---- 41: stair flights meet their landings: each storey's arriving flight ends on the landing edge of the floor above
 {const bad=[];for(const s of STAIRS)for(const f of s.floors){const G=stairGeo(s,f),nf=nextF(f);if(!s.floors.includes(nf)&&!s.up)continue;const Gn=stairGeo(s,nf);
   if(Math.abs(Gn.uaP-G.ua)>.01)bad.push(s.id+' '+f+'->'+nf+' flight head '+f2(G.ua)+' landing edge '+f2(Gn.uaP));
   const hs=stairHoles(nf).filter(h=>h[0]>=s.box[0]-.2&&h[2]<=s.box[2]+.2&&h[1]>=s.box[1]-.2&&h[3]<=s.box[3]+.2);if(hs.length<3)bad.push(s.id+' '+nf+' openings '+hs.length)}
  rep('41','stair flights meet their landings',bad)}
 // ---- 48: three storeys drawn inside (the player's and the ones under and over it), every built storey at low detail from outside
 {const bad=[],st=q.state(),ns=a=>new Set(a.map(s=>typeof s=='string'?null:s).filter(s=>s!=null)).size;
  for(const [lab,o,n0,n1] of [['82 corridor',{x:0,y:FY(82),z:-15,god:false},3,3],['82 stair B',{x:8,y:FY(82),z:20,god:false},3,3],['god in 80',{x:0,y:FY(80)+5,z:-15,god:true},3,3],['far outside',{x:0,y:1000,z:-400,god:true},0,7]]){
   q.set(o);q.frames(2);const a=ns(q.VIS.shown()),b=ns(q.VIS.low());if(a!=n0||b<n1)bad.push(lab+': '+a+' in full, '+b+' drawn (want '+n0+', >= '+n1+')')}
  q.set(st);q.frames(1);rep('48','three storeys drawn inside; all built storeys at low detail from outside',bad)}
 return R.join('\n')})()
