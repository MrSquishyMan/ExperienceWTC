// the traced light (2026-11-14, the user: "it should just be real ... shadows, throws"; "random areas that are suddenly dark even
// with lights over them"): no dark floor under a live fixture; walls stop light; an open door lets it through, a shut one stops it;
// daylight by day and not at night; the tower's shell floors closed (every slab whole)
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),L=q.LIGHT,D=L._dbg(),f2=v=>(+v).toFixed(2),avg=c=>(c[0]+c[1]+c[2])/3;L.at(0,FY(82),0,0,1,0);
 // 1. the floor under every live fixture is lit (unless a solid stands there)
 {const bad=[];let n=0;for(const e of D.LT){if(e.w||!e.on||e.G||e.P<4||/^stair/.test(e.cid))continue;const F=e.F;   // (a stair's landing lights: the floor under them is the flight below)
   if(!D.free(F,e.x,F.Y+1,e.z)||!D.free(F,e.x,F.Y+.3,e.z))continue;n++;
   const v=avg(L.at(e.x,F.Y+.01,e.z,0,1,0));if(v<.22)bad.push(e.cid+' ('+f2(e.x)+','+f2(e.z)+') '+f2(v))}
  ok(!bad.length,'the floor under every live fixture lit: '+n+' fixtures'+(bad.length?' -- '+bad.length+' dark: '+bad.slice(0,6).join(', '):''))}
 // 2. a wall stops light: each fixture's own shadow map -- a point just in front of a wall beside it sees the lamp, one just behind it does not
 {let n=0,bad=[];const V=(e,p)=>{if(!e.sm)e.sm=D.shadow(e.F,e);const vx=p[0]-e.x,vy=p[1]-e.y,vz=p[2]-e.z,r=Math.hypot(vx,vy,vz);return D.vis(e.sm,vx/r,vy/r,vz/r,r)};
  for(const e of D.LT){if(e.w||e.G||e.P<8||n>=60)continue;const F=e.F,y=F.Y+4;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let wall=-1;for(let d=1.5;d<9;d+=.5)if(D.occAt(F,e.x+dx*d,y,e.z+dz*d)&&D.occAt(F,e.x+dx*d,F.Y+7,e.z+dz*d)){wall=d;break}
    if(wall<0)continue;let back=-1;for(let d=wall+.5;d<wall+2.5;d+=.25)if(!D.occAt(F,e.x+dx*d,y,e.z+dz*d)){back=d+.6;break}if(back<0||!D.free(F,e.x+dx*back,y,e.z+dz*back))continue;
    const fr=V(e,[e.x+dx*(wall-1),y,e.z+dz*(wall-1)]),bk=V(e,[e.x+dx*back,y,e.z+dz*back]);n++;if(!(fr>.5&&bk<.01))bad.push(f2(e.x)+','+f2(e.z)+' front '+f2(fr)+' behind '+f2(bk));break}}
  ok(n>20&&bad.length<=n*.05,'walls stop light: '+n+' fixtures beside a wall, the lamp seen in front of it and not behind'+(bad.length?' -- '+bad.length+': '+bad.slice(0,5).join('; '):''))}
 // 3. a door: shut, the light on its far side drops; open, it comes back (doors of 82 between a lit and a darker side)
 {const F=D.floors.find(F=>F.Y==FY(82));let n=0,thr=0;const bad=[];
  for(const dd of F.doors){if(n>=12)break;const d=dd.d,o=d.o,nx=o.uz,nz=-o.ux,y=F.Y+4,P_=s=>[d.cx+nx*s*3,y,d.cz+nz*s*3];
   const a=P_(1),b=P_(-1);if(!D.free(F,...a)||!D.free(F,...b))continue;const ang=d.ang;
   d.ang=0;L.doors();L.settle();const sa=avg(L.at(...a,-nx,0,-nz)),sb=avg(L.at(...b,nx,0,nz));d.ang=1.2;L.doors();L.settle();const oa=avg(L.at(...a,-nx,0,-nz)),ob=avg(L.at(...b,nx,0,nz));d.ang=ang;L.doors();L.settle();
   n++;const dk=sa<sb?[sa,oa]:[sb,ob];if(dk[1]<dk[0]-.01)bad.push(d.id+' '+f2(dk[0])+'->'+f2(dk[1]));if(dk[1]>dk[0]+.01)thr++}
  ok(n>=6&&!bad.length&&thr>=n/3,'doors: opened, light reaches the darker side ('+thr+' of '+n+' brighter, none darker)'+(bad.length?' -- '+bad.join(', '):''))}
 // 4. daylight by day, none at night: 81's bare floor 6' in from the south glass
 {const p=[-30,FY(81)+.01,-(WH-6),0,1,0];L.setDay(1);const dy=avg(L.at(...p));L.setDay(.05);const nt=avg(L.at(...p));L.setDay(1);
  ok(dy>.35&&nt<dy*.5,'daylight: 81 near the glass '+f2(dy)+' by day, '+f2(nt)+' at night')}
 // 5. every shell floor's slab whole (no core opening) except the one over the top built floor
 {const top=Math.max(...BUILT),miss=[];for(let f=STACK[0];f<=STACK[1];f++){if(BUILT.includes(f)||f==top+1||f==42||f==76||f==109)continue;const y=FY(f)+.05;let hit=false;
   for(const o of W.PH)if(o.tag=='floor'&&Math.abs(o.y1-FY(f))<.05&&Math.abs(o.cx)<5+o.hx&&Math.abs(o.cz)<5+o.hz){hit=true;break}if(!hit)miss.push(f)}
  ok(!miss.length,'shell slabs whole over the core'+(miss.length?' -- open: '+miss.slice(0,10).join(' '):''))}
 return R.join('\n')})()
