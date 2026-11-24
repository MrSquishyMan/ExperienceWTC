// ---------------------------------------------------------------------------------------------------------------
// ESCALATORS of the Zone III sky lobby (A-B-135 / 137 / 139 core plans, A-AB-235 escalator details): two pairs of 32" step units at
// 30 deg, side by side at 4'-4" centres, running north-south beside the core's end walls; in each pair one runs up, one down.
//   west E-7 (x -73.95, DOWN to 77) / E-8 (x -69.6, UP from 77): upper working points at z 2.7 on 78, lower at z 23.5 on 77;
//                 the well in 78's slab x -77.5..-67.4, z 1.75..23.3
//   east E-9 (x 69.6, UP to 79) / E-10 (x 73.95, DOWN from 79): lower working points at z 3.4 on 78, upper at z 27.65 on 79 (the 14'
//                 storey: a run of 24'-3 5/8"); the well in 79's slab x 67.6..76.8, z 4.0..28.0 (A-B-139: 8'-10 1/2" x 32'-5 1/2" with
//                 the upper landing's pit)
// Each unit: cleated die-cast steps with yellow demarcation on the chain (flat at each landing, the transitions, the incline), comb
// plates and diamond-tread landing plates, stainless skirts with their deflector brushes, the inner decking, a tempered glass
// balustrade (one panel, its ends rounded inside the newel loops) in stainless clamps, the black handrail swept along it and round
// both newels into its inlets; the pair's stainless outer decking, median deck, side cladding and soffit.  Red STOP buttons and the
// key switch on each newel's skirt (use: stop; the key restarts it in its own direction).  You ride the steps.
// ---------------------------------------------------------------------------------------------------------------
const ESC=(()=>{const TAN=Math.tan(PI/6),SD=1.3125,SW=2.67,V=1.55;                         // step depth (horizontal), width (32"), speed 93 FPM
 // units: x centre, lower floor, upper floor, lower working point z, the travel's horizontal direction from it to the upper one (e), dir +1 up -1 down
 const U=[];for(const [xc,dir,lo,hi,zl,e] of DATA_ESC.units){   // (data/esc.json: the plan tools read the wells too)
  const rise=FY(hi)-FY(lo),T=rise/TAN;U.push({xc,dir,lo,hi,rise,T,e,zl,yl:FY(lo),run:true,v:dir*V,s:0})}
 const A=1.3,B=2.2,g=(t,T)=>t<-A?0:t<A?(t+A)*(t+A)/(4*A):t<T-B?t:t<T+B?T-(T+B-t)*(T+B-t)/(4*B):T;
 const H=(u,t)=>u.yl+g(t,u.T)*TAN,h=(u,t)=>g(t,u.T)*TAN,Z=(u,t)=>u.zl+u.e*t;               // nose line (world / over the lower floor); world z
 const C0=-2.6,C1=u=>u.T+2.6,HR=3.21,NW=4.8,NR=.95,GX=1.63,SK=1.39,DK=1.0;                // combs (t); handrail 3'-2 9/16" (A-AB-235); newel tip past the WP; loop R; glass / skirt x; deck height
 const WELL=DATA_ESC.wells,LP=NW+NR-2.2;                                                  // landing plate length (from the comb out)
 const holes=f=>WELL[f]?[WELL[f]]:[];                                                       // the wells (open to the storey below: its ceiling stops round them)
 // the slab is also cut under the steps at each landing (the floor stops at the landing plate's comb end, never over the steps): from the comb
 // to where the steps rise clear of the floor (lower) / from the well to the comb (upper): {f: the floor whose slab, x0, z0, x1, z1, well: the
 // side that opens to the well; the upper ones run to the well's edge: no strip of floor left between}.  Under each a shallow steel pan just deep enough for the steps' bodies (closed but where it meets the well)
 // pairs: the sky lobby's west and east pairs by their side; the main lobby's pair (floors 1 -> 2, A-AB-264) its own
 const GK=q=>q.lo<10?2:Math.sign(q.xc),GRPS=[-1,1,2];
 const PIT_D=.85,PITS=[];for(const xs of GRPS){const us=U.filter(q=>GK(q)==xs);if(!us.length)continue;const u=us[0],x0=Math.min(...us.map(q=>q.xc))-GX-.28,x1=Math.max(...us.map(q=>q.xc))+GX+.28;
  const zr=(ta,tb)=>[Math.min(Z(u,ta),Z(u,tb)),Math.max(Z(u,ta),Z(u,tb))],lo=zr(C0-.04,A+.5),w=WELL[u.hi],up=zr(u.T-B,C1(u)+.04);
  PITS.push({f:u.lo,x0,z0:lo[0],x1,z1:lo[1],g:xs});
  for(const [z0,z1,k] of w?[[up[0],w[1],'s'],[w[3],up[1],'n']]:[[up[0],up[1],'']])if(z1-z0>.05)PITS.push({f:u.hi,x0,z0,x1,z1,well:k,g:xs})}
 const cuts=f=>holes(f).concat(PITS.filter(q=>q.f==f).map(q=>[q.x0,q.z0,q.x1,q.z1]));        // every opening in a floor's slab
 // ---- geometry helpers: a profile swept along a path in the unit's vertical plane (local x across, z = t, y up)
 function sweep(path,prof){const P=[],I=[],UV=[],n=path.length,k=prof.length;let d=0;
  for(let i=0;i<n;i++){const a=path[Math.max(0,i-1)],b=path[Math.min(n-1,i+1)],dt=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dt,dy)||1,nt=-dy/L,ny=dt/L;
   if(i)d+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);for(let j=0;j<k;j++){const [x,o]=prof[j];P.push(x,path[i][1]+ny*o,path[i][0]+nt*o);UV.push(d/4,j/k)}}
  for(let i=0;i+1<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k,c=a+k,d=b+k;I.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));g.computeVertexNormals();g.computeBoundingSphere();return g}
 const rprof=(w,hh,r)=>{const o=[];for(const [cx,cy,a0] of [[w/2-r,hh/2-r,0],[-w/2+r,hh/2-r,PI/2],[-w/2+r,-hh/2+r,PI],[w/2-r,-hh/2+r,3*PI/2]])for(let i=0;i<=6;i++){const a=a0+i/6*PI/2;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
 const line=(u,ta,tb,dy,n)=>{const o=[];n=n||Math.max(2,Math.ceil((tb-ta)/.5));for(let i=0;i<=n;i++){const t=ta+(tb-ta)*i/n;o.push([t,h(u,t)+dy])}return o};
 // the handrail's centre line: the inlet under the lower newel, round it, along the top, round the upper newel, into its inlet
 function railPath(u){const t0=-NW+NR,t1=u.T+NW-NR,y0=HR,lo=[],hi=[];
  for(let i=0;i<=32;i++){const a=PI/2+i/32*PI;lo.push([t0+Math.cos(a)*NR,y0-NR+Math.sin(a)*NR])}
  for(let i=0;i<=32;i++){const a=PI/2-i/32*PI;hi.push([t1+Math.cos(a)*NR,u.rise+y0-NR+Math.sin(a)*NR])}                // (the upper landing's height: u.rise -- h at T is still in the curve)
  const inLo=[[t0+.55,y0-2*NR+.05]],inHi=[[t1-.55,u.rise+y0-2*NR+.05]];
  return inLo.concat(lo.reverse(),line(u,t0+.1,t1-.1,y0).slice(1,-1),hi,inHi)}
 // the glass: one panel from newel to newel, its top under the handrail, its bottom on the deck, the ends rounded inside the loops
 function glassShape(u){const t0=-NW+NR,t1=u.T+NW-NR,r=NR-.14,s=new T.Shape(),top=line(u,t0,t1,HR-.14,40),bot=line(u,t0,t1,DK+.06,40);
  s.moveTo(bot[0][0],bot[0][1]);for(const p of bot)s.lineTo(p[0],p[1]);
  for(let i=0;i<=8;i++){const a=-PI/2+i/8*PI;s.lineTo(t1+Math.cos(a)*r*.8,(u.rise+HR-NR)+Math.sin(a)*r)}
  for(let i=top.length-1;i>=0;i--)s.lineTo(top[i][0],top[i][1]);
  for(let i=0;i<=8;i++){const a=PI/2+i/8*PI;s.lineTo(t0+Math.cos(a)*r*.8,(HR-NR)+Math.sin(a)*r)}
  return s}
 // a panel between two lines of the path (side cladding, skirts): the polygon from ta to tb between h+lo and h+hi
 function band(u,ta,tb,lo,hi,floor){const s=new T.Shape(),a=line(u,ta,tb,0,48);const L=p=>floor!=null?Math.max(floor,p):p;
  s.moveTo(a[0][0],L(a[0][1]+lo));for(const p of a)s.lineTo(p[0],L(p[1]+lo));for(let i=a.length-1;i>=0;i--)s.lineTo(a[i][0],a[i][1]+hi);return s}
 function build(){const M=MAT,S={phys:false};
  for(const u of U){const G=grp(u.xc,u.yl,u.zl);G.rotation.y=u.e>0?0:PI;                    // local z = t
   const tA=-NW,tB=u.T+NW;
   for(const s of [-1,1]){
    // handrail (C-section 3 1/4" x 1 1/8"), its inlet guards at the newel bottoms
    part(G,sweep(railPath(u),rprof(.27,.1,.03)),M.rubber,s*GX,0,0);
    for(const [t,yy,sg] of [[-NW+NR+.55,HR-2*NR,1],[u.T+NW-NR-.55,u.rise+HR-2*NR,-1]]){part(G,sweep([[t-.16,yy],[t+.16,yy]],rprof(.36,.26,.1)),M.rubber,s*GX,0,0);   // the inlet's rubber boot, rounded, its lip
     part(G,sweep([[t-sg*.17,yy],[t-sg*.15,yy]],rprof(.42,.32,.13)),M.rubber,s*GX,0,0)}
    // glass in its stainless clamps (every 4'), the base shoe along the deck
    const gl=part(G,xt(glassShape(u),.04,0),MAT.glass,s*GX,0,0,0,-PI/2,0);
    for(let t=-NW+1.2;t<u.T+NW-1.2;t+=4)part(G,new T.BoxGeometry(.1,.16,.18),M.mirrorSS,s*GX,h(u,t)+DK+.08,t);
    part(G,sweep(line(u,-NW+NR,u.T+NW-NR,DK+.03),rprof(.12,.08,.015)),M.mirrorSS,s*GX,0,0);
    // the skirt (stainless, beside the steps), its brush deflector, the inner decking from the skirt top out to the glass
    part(G,xt(band(u,C0-.4,C1(u)+.4,-.45,DK-.08),.03,0),M.mirrorSS,s*SK,0,0,0,-PI/2,0);
    part(G,sweep(line(u,C0+.2,C1(u)-.2,.32),[[0,.015],[-s*.14,.01],[-s*.14,-.01],[0,-.015]]),M.brush,s*SK,0,0);
    part(G,sweep(line(u,C0-.4,C1(u)+.4,DK-.04),[[0,.05],[s*.26,.05],[s*.26,-.05],[0,-.05]]),M.steel,s*SK,0,0);
    // the newel ends: the stainless newel base under each loop (rounded in plan), inner face carrying the STOP button
    for(const [t0,sg] of [[-NW+NR,-1],[u.T+NW-NR,1]]){const yb=sg<0?0:u.rise,sh=new T.Shape(),ti=t0-sg*1.1,to=t0+sg*(NR-.12),R=.5,top=yb+DK+.04;   // the newel base: floor to deck, its outer end rounded under the loop
     sh.moveTo(ti,yb);sh.lineTo(to,yb);sh.lineTo(to,top-R);for(let i=1;i<=12;i++){const a=i/12*PI/2;sh.lineTo(to-sg*R+sg*Math.cos(a)*R,top-R+Math.sin(a)*R)}sh.lineTo(ti,top);sh.lineTo(ti,yb);
     part(G,xt(sh,.28,.02),M.mirrorSS,s*GX+.14,0,0,0,-PI/2,0)}}
   // comb plates (yellow) with their teeth, diamond-tread landing plates out past the newels, access plate joints
   for(const [t,sg] of [[C0,-1],[C1(u),1]]){const yy=h(u,t);
    part(G,new T.BoxGeometry(SW+.04,.04,.38),M.comb,0,yy+.01,t+sg*.19);
    for(let i=0;i<44;i++)part(G,new T.BoxGeometry(.022,.03,.2),M.comb,-SW/2+.06+i*(SW-.12)/43,yy-.01,t-sg*.1)}
   KIT.take(G);
  }
  // ---- per pair: outer side cladding (stainless, floor to deck), the outer decks, the median deck, the soffit under the incline
  for(const xs of GRPS){const us=U.filter(q=>GK(q)==xs),u=us[0],xa=Math.min(...us.map(q=>q.xc))-GX-.28,xb=Math.max(...us.map(q=>q.xc))+GX+.28,xm=(us[0].xc+us[1].xc)/2,
   G=grp(0,u.yl,u.zl);G.rotation.y=u.e>0?0:PI;const CL=u.lo<10?M.paint:M.steel,lx=x=>u.e>0?x:-x,tA=-NW+.3,tB=u.T+NW-.3;
   for(const x of [xa,xb])part(G,xt(band(u,tA,tB,-3.7,DK+.1,0),.06,0),CL,lx(x),0,0,0,-PI/2,0);
   for(const [x,w] of [[xa+.17,.34],[xb-.17,.34],[xm,(us[1].xc-us[0].xc)-2*GX]])part(G,sweep(line(u,tA,tB,DK+.06),[[-w/2,.04],[w/2,.04],[w/2,-.04],[-w/2,-.04]]),M.steel,lx(x),0,0);
   {let t0=0;while(h(u,t0)<3.7)t0+=.05;part(G,sweep(line(u,t0,u.T,-3.7),[[lx(xa),0],[lx(xb),0],[lx(xb),-.05],[lx(xa),-.05]]),CL,0,0,0)}   // the soffit: from where it clears the lower floor (never through its slab)
   // the landing plates (diamond tread, the access plate's joint): the pair's full width, from the combs out past the newels -- the floor stops at their ends
   for(const [t,sg] of [[C0,-1],[C1(u),1]]){const yy=h(u,t);part(G,new T.BoxGeometry(xb-xa,.05,LP),M.diamond,lx((xa+xb)/2),yy-.005,t+sg*LP/2);
    part(G,new T.BoxGeometry(xb-xa,.006,.03),M.handleBlack,lx((xa+xb)/2),yy+.022,t+sg*LP*.55)}
   KIT.take(G);
   {const S2={phys:false};for(const q of PITS.filter(q=>q.g==xs)){const Y0=FY(q.f),b=Y0-PIT_D;W.box(q.x0-.06,q.z0-.06,q.x1+.06,q.z1+.06,b-.06,b,M.steel,S2);   // the pans
     for(const [k,r] of [['n',[q.x0-.06,q.z0-.06,q.x1+.06,q.z0]],['s',[q.x0-.06,q.z1,q.x1+.06,q.z1+.06]],['w',[q.x0-.06,q.z0,q.x0,q.z1]],['e',[q.x1,q.z0,q.x1+.06,q.z1]]])if(k!=q.well)W.box(r[0],r[1],r[2],r[3],b,Y0-.33,M.steel,S2)}}
   // the median deck as a barrier too (nothing to stand on between the balustrades: the user fell through it)
   for(let t=tA;t<tB;t+=2){const zz=Z(u,t+1),y0=Math.max(0,h(u,t+1)-3.7),mw=(us[1].xc-us[0].xc)/2-GX+.05;W.addPhys(xm,zz,Math.max(.1,mw),1,0,u.yl+y0,u.yl+h(u,t+1)+HR,'guard')}
  // side cladding as a barrier (the steps are reached from the landings only)
   for(const x of [xa,xb])for(let t=tA;t<tB;t+=2){const zz=Z(u,t+1),y0=Math.max(0,h(u,t+1)-3.7);W.addPhys(x,zz,.05,1,0,u.yl+y0,u.yl+h(u,t+1)+HR,'guard')}}
  // ---- 79's well guard: tempered glass in a stainless base shoe under a stainless cap rail at 3'-6" on round posts, round the opening but
  //      where the escalators leave it and along the core wall (78's west well has none)
  for(const [f,edges] of [[79,['n','e']]]){const Y=FY(f),[x0,z0,x1,z1]=WELL[f],us=U.filter(q=>q.hi==f),pa=Math.min(...us.map(q=>q.xc))-GX-.3;
   const run=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az);if(L<.2)return;const ux=(bx-ax)/L,uz=(bz-az)/L,ry=Math.atan2(-uz,ux),cx=(ax+bx)/2,cz=(az+bz)/2;
    W.obox(cx,cz,L,.18,ry,Y,Y+.3,M.steel,{tag:'guard'});W.obox(cx,cz,L,.04,ry,Y+.3,Y+3.3,MAT.glass,{tag:'glass'});W.obox(cx,cz,L,.2,ry,Y+3.3,Y+3.5,M.mirrorSS,{tag:'guard'});
    const n=Math.max(1,Math.round(L/4)),gp=new T.Group();scn.add(gp);for(let i=0;i<=n;i++)part(gp,new T.CylinderGeometry(.06,.06,3.0,12),M.mirrorSS,ax+ux*L*i/n,Y+1.8,az+uz*L*i/n);KIT.take(gp)};
   for(const e of edges){if(e=='w')run(x0,z0,x0,z1);if(e=='s')run(x0,z1,x1,z1);if(e=='n')run(x0,z0,x1,z0);if(e=='e')run(x1,z0,x1,z1);if(e=='nw')run(x0,z0,pa,z0)}}}
 // ---- the steps: one merged mesh each, built round its nose (tread with its cleats and yellow demarcation at the back and sides,
 //      the curved-cleat riser below the nose, side plates); moved round the chain each frame
 function stepGeo(){const parts=[],cs=[];const add=(w,hh,d,x,y,z,m)=>{const b=new T.BoxGeometry(w,hh,d).toNonIndexed();b.translate(x,y,z);parts.push([b,m])};
  add(SW,.05,SD-.02,0,-.025,-SD/2,0);for(let i=0;i<30;i++)add(.03,.035,SD-.2,-SW/2+.12+i*(SW-.24)/29,.0175,-SD/2-.08,0);   // tread + cleats (nose at z 0, tread back to -SD)
  add(SW-.02,.012,.12,0,.042,-SD+.09,1);for(const s of [-1,1])add(.1,.012,SD-.09,s*(SW/2-.07),.042,-SD/2-.015,1);             // yellow demarcation (round 069: its top clear of the cleats' -- they fought)
  add(SW-.01,.715,.04,0,-.3625,-SD+.035,2);for(let i=0;i<30;i++)add(.03,.63,.0125,-SW/2+.12+i*(SW-.24)/29,-.375,-SD+.00875,2);    // riser + cleats: down from the tread's downhill edge to the step below (round 069: off the tread's faces)
  for(const s of [-1,1])add(.04,.72,SD-.1,s*(SW/2-.03),-.38,-SD/2,2);
  const mk=k=>{const P=[],N=[],UV=[];for(const [b,m] of parts){if(m!==k)continue;P.push(...b.attributes.position.array);N.push(...b.attributes.normal.array);UV.push(...b.attributes.uv.array)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(UV),2));g.computeBoundingSphere();return g};
  return [mk(0),mk(1),mk(2)]}
 function init(){build();const [G0,G1,G2]=stepGeo();
  // the steps of a unit: one mesh per material holding every step, its vertices rewritten each frame the unit is in view (3 draw
  // calls a unit instead of 3 a step)
  for(const u of U){const L=C1(u)-C0+2*SD;u.L=Math.ceil(L/SD)*SD;const sg=new T.Group();sg.userData.st='b'+u.hi;scn.add(sg);u.sg=sg;   // (drawn with the band between its floors)
   const n=Math.round(u.L/SD),fl=u.e>0?1:-1;u.n=n;u.bufs=[[G0,MAT.escStep],[G1,MAT.escYellow],[G2,MAT.escRiser]].map(([G,m])=>{const bp=G.attributes.position.array,bn=G.attributes.normal.array,bu=G.attributes.uv.array,k=bp.length;
    const P_=new Float32Array(k*n),N_=new Float32Array(k*n),U_=new Float32Array(bu.length*n);
    for(let i=0;i<n;i++){for(let j=0;j<k;j+=3){N_[i*k+j]=bn[j]*fl;N_[i*k+j+1]=bn[j+1];N_[i*k+j+2]=bn[j+2]*fl}U_.set(bu,i*bu.length)}   // (turned PI for a unit running -z)
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P_,3));g.setAttribute('normal',new T.BufferAttribute(N_,3));g.setAttribute('uv',new T.BufferAttribute(U_,2));
    const me=new T.Mesh(g,m);me.frustumCulled=false;sg.add(me);return{bp,k,P_,g}});
   // STOP buttons and the key switch on the inner face of each newel base (toward the steps)
   for(const [t,sg2] of [[-NW+NR-.5,-1],[u.T+NW-NR+.5,1]]){const z=Z(u,t),y=H(u,t)+.75,x=u.xc-(GX-.13)*(u.e>0?1:-1);
    const b=new T.Mesh(new T.CylinderGeometry(.06,.06,.05,16),MAT.escStop);b.rotation.z=PI/2;b.position.set(x,y,z);scn.add(b);
    const k=new T.Mesh(new T.CylinderGeometry(.04,.04,.03,12),MAT.mirrorSS);k.rotation.z=PI/2;k.position.set(x,y-.25,z);scn.add(k);
    INTER.push({p:new T.Vector3(x,y,z),r:.12,label:()=>u.run?'press the escalator STOP button':'(escalator stopped)',use:()=>{if(u.run){u.run=false;AUD.click(b.position)}},ok:()=>true});
    INTER.push({p:new T.Vector3(x,y-.25,z),r:.1,label:()=>u.run?'escalator key: running '+(u.dir>0?'UP':'DOWN'):'turn the escalator key: start '+(u.dir>0?'UP':'DOWN'),use:()=>{if(!u.run){u.run=true;AUD.click(k.position)}},ok:()=>true})}}
  place(0)}
 function place(dt){const pw=typeof POWER=='undefined'||POWER.mainsOn();for(const u of U){const tv=u.run&&pw?u.dir*V:0;   /* (round 077: none after the mains are cut at 9:59) */u.v+=(tv-u.v)*Math.min(1,dt*1.2);u.s=((u.s+u.v*dt)%u.L+u.L)%u.L;
   if(dt&&!(u.sg.visible&&u.sg.parent&&u.sg.parent.visible!==false))continue;const fl=u.e>0?1:-1;
   for(let i=0;i<u.n;i++){const t=C0-SD+((i*SD+u.s)%u.L),vis=t>C0-.2&&t<C1(u)+.2,ox=u.xc,oy=H(u,t),oz=Z(u,t);
    for(const b of u.bufs){const o=i*b.k,P_=b.P_,bp=b.bp;if(!vis){P_.fill(0,o,o+b.k);continue}                                   // a step off the run: folded to nothing
     for(let j=0;j<b.k;j+=3){P_[o+j]=ox+bp[j]*fl;P_[o+j+1]=oy+bp[j+1];P_[o+j+2]=oz+bp[j+2]*fl}}}
   for(const b of u.bufs)b.g.attributes.position.needsUpdate=true}}
 // the player on a unit: carried along with the steps, held on their nose line
 function ride(dt){if(P.god)return;for(const u of U){if(Math.abs(P.x-u.xc)>1.3)continue;const t=(P.z-u.zl)*u.e;if(t<-NW-.5||t>u.T+NW+.5)continue;
   const y=H(u,Math.max(-NW,Math.min(u.T+NW,t)));if(Math.abs(P.y-y)>1.6)continue;
   if(t>C0&&t<C1(u)){P.z+=u.e*u.v*dt;const t2=(P.z-u.zl)*u.e;P.y=H(u,t2);P.vy=0}else if(P.y<y)P.y=y}}
 // the ground under a point (the steps / landings are a floor where the well has none)
 function ground(x,z){for(const u of U){const dx=Math.abs(x-u.xc);if(dx>GX+.3)continue;const t=(z-u.zl)*u.e;if(t<-NW-.5||t>u.T+NW+.5)continue;return H(u,t)+(dx>1.45&&t>C0&&t<C1(u)?DK:0)}return -Infinity}   // (beside the steps: the decking)
 // the landings' floor area on each floor (for the floor finishes round them): [x0, z0, x1, z1] per pair
 function landings(f){const out=[];for(const xs of GRPS){const us=U.filter(q=>GK(q)==xs&&(q.lo==f||q.hi==f));if(!us.length)continue;const u=us[0],t=u.lo==f?C0-LP:C1(u)+LP,t2=u.lo==f?C0:C1(u),za=Z(u,t),zb=Z(u,t2);   // the plate: from its outer end to the comb
   out.push([Math.min(...us.map(q=>q.xc))-GX-.28,Math.min(za,zb),Math.max(...us.map(q=>q.xc))+GX+.28,Math.max(za,zb)])}return out}
 return{U,holes,cuts,PITS,WELL,landings,wells:Object.values(WELL),init,step:dt=>{place(dt);ride(dt)},ground}})();
const ESCALATOR_HOLES=ESC.holes,ESCALATOR_CUTS=ESC.cuts;   // the wells (a ceiling stops round them) / every slab opening (wells + the landing pits)
