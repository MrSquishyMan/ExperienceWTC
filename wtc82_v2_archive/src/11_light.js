// ---------------------------------------------------------------------------------------------------------------
// LIGHT (round 074 rewrite; the user: "I want it to be a true lighting engine ... if a light is shining then it goes until it
// realistically dissipates or hits an object that either creates a shadow or blocks the whole thing").  No scene lights, nothing
// baked into vertices, no region with a level of its own: one traced field of light over every place that can be walked.
//   layers     boxes of light probes, each over a built floor or area (the tower's built floors and 84 over them; B1 with the rooms beyond
//              its walls; the concourse level with the carport and West Street's sidewalk; the plaza level's lobby to its 7th floor slab and the
//              plaza round it; the MERs' walkways at 41 / 75 / 108 -- their perimeter band only; the crown's 110): a probe every foot in plan, at
//              levels up the storey; a point is lit by the layer whose box holds it
//   occupancy  what light cannot pass: EVERY opaque box and prism the world builds (03_world.js logs them -- walls, partitions,
//              slabs and their openings, hung ceilings, soffits, columns, furniture, frames) and each door leaf while it is shut,
//              rasterised per layer (when it is first needed) into 6" plan cells as height ranges (1/20 ft); a 2-ft coarse grid of the
//              same lets a ray cross empty space in one step.  Glass, water and mesh let light through
//   lights     every fixture (its power, its emission lobe and length, on its circuit), the tower floors' windows (sources just
//              inside the glass) and, on the layers open to the sky, the sky itself (rays from the probes: what reaches the open sky
//              brings its light back, through the glass, the louvers, under the canopies)
//   reach      a light's share falls off with the square of the distance and is followed until it is too faint to see (1% of
//              the display's range, IMIN; the windows' sources to where the bounce takes over) -- no fixed radius, no box.  Its shadow
//              map (an octahedral map of how far light gets in every direction) is traced through the occupancy of every layer it
//              reaches -- through a stair's well, the lobby's mezzanine, an open door -- and a point is lit by it only where it lies
//              nearer than that
//   bounce     light reflected off the surfaces, diffused through the open cells of a 2-ft 3-D grid per layer (walls and shut doors
//              stop it, openings pass it), from where the light lands
//   GPU        each layer's probes (an ambient cube per probe: electric and daylight apart, plus the bounce) live in four atlas
//              textures; the surface shader (02_mats.js) finds the layer, blends the probes round the pixel on its side of a wall
//              and reads the light from the direction its surface faces.  Strobes and the cars' open doors are per pixel
//   threads    (round 074b) the arithmetic (LKERN) is one self-contained kernel: the same code runs here and in worker threads.  The
//              workers trace the tiles, the sky and the bounce of the layers in the background, the layer you start in while the page
//              waits; here only the shadow maps and the bookkeeping.  Where workers cannot run, or when a result is wanted at once
//              (settle()), the kernel runs here
//   changes    a breaker re-traces the tiles its fixtures reach and re-solves the bounce; a door that opens or shuts re-traces the
//              lights that reach it and the tiles round it
// Outside every layer: the outdoors (the sky), the shell floors' daylight from the glass (seen from outside only).
// CPU at() reads the same probes as the shader (the eye adaptation, the QA probes).
// ---------------------------------------------------------------------------------------------------------------
// ---- the kernel: the light's arithmetic for a set of layers and lights, with no globals (its source is handed to the workers).  C: the constants.
//      A layer: {s, x0 z0 x1 z1 pc nx nz nl yLo dy Y H drop dropR inPlan ring sky; occupancy: ox oz onx onz ob0 ob1 R od cnx cnz cny cg; fl, sk}.
//      A light: {x y z P ax az lh b m en w nx nz R2 reach sm}
function LKERN(C){const {OC,HU,NSR,SM,TS,CG,SKYC,NSKY,CORE2,VM,BC,BL,RHO,KB,GT,WH,K,GL,QC,CLAD,SUN}=C,PI=Math.PI,LAY=[];let ENSURE=null,ESC=false,NADD=0;
 const inFoot=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<WH+GL&&Math.abs(x)+Math.abs(z)<WH+QC+CLAD;
 const PX0=(WH+GL-.3),PK=WH+QC+CLAD-.6,inPlan=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<PX0&&Math.abs(x)+Math.abs(z)<PK;
 const dIn=(x,z)=>Math.min(WH-Math.max(Math.abs(x),Math.abs(z)),(K-Math.abs(x)-Math.abs(z))*Math.SQRT1_2);
 const enc=v=>Math.min(255,Math.round(Math.sqrt(Math.max(0,v)/VM)*255));
 // is (x,y,z) solid in layer L (it is inside L's occupancy box)
 const occL=(L,x,y,z)=>{const i=((x-L.ox)/OC)|0,j=((z-L.oz)/OC)|0;if(i<0||j<0||i>=L.onx||j>=L.onz)return true;const k=j*L.onx+i,h=(y-L.ob0)/HU,R=L.R,o=k*NSR*2;
  for(let q=0;q<NSR;q++)if(h>=R[o+2*q]&&h<=R[o+2*q+1])return true;return h>=L.od[k]&&h<=L.od[k+L.onx*L.onz]};
 const inOcc=(L,x,y,z)=>x>=L.ox&&x<L.ox+L.onx*OC&&z>=L.oz&&z<L.oz+L.onz*OC&&y>=L.ob0&&y<L.ob1;
 const occLayer=(x,y,z)=>{for(const L of LAY){if(!inOcc(L,x,y,z))continue;if(!L.R){if(!ENSURE)continue;ENSURE(L)}return L}return null};
 // outside every layer: inside the tower (its shell floors, the MERs) or under the plaza's deck light is stopped; out of doors it goes on
 const outBlocked=(x,y,z)=>inFoot(x,z)||(y<28&&x>-20)||y<-9;
 const occAt=(L,x,y,z)=>{if(L&&L.R&&inOcc(L,x,y,z))return occL(L,x,y,z);const M=occLayer(x,y,z);return M?occL(M,x,y,z):outBlocked(x,y,z)};
 // a ray from (x0,y0,z0) along unit d: how far it gets before a solid (up to R), through every layer it passes; empty 2-ft cubes crossed in a
 // step.  ESC: it left every layer into the open
 function march(x0,y0,z0,dx,dy,dz,d,R,L){ESC=false;let cur=L&&L.R&&inOcc(L,x0+dx*d,y0+dy*d,z0+dz*d)?L:null;
  while(d<R){const x=x0+dx*d,y=y0+dy*d,z=z0+dz*d;
   if(!cur||!inOcc(cur,x,y,z)){cur=occLayer(x,y,z);if(!cur){if(outBlocked(x,y,z))return d;ESC=true;return d}}
   const ci=((x-cur.ox)/CG)|0,cj=((z-cur.oz)/CG)|0,ck=((y-cur.ob0)/CG)|0;
   if(!cur.cg[(ck*cur.cnz+cj)*cur.cnx+ci]){const bx=cur.ox+ci*CG,bz=cur.oz+cj*CG,by=cur.ob0+ck*CG;
    const tx=dx>1e-6?(bx+CG-x)/dx:dx<-1e-6?(bx-x)/dx:1e9,ty=dy>1e-6?(by+CG-y)/dy:dy<-1e-6?(by-y)/dy:1e9,tz=dz>1e-6?(bz+CG-z)/dz:dz<-1e-6?(bz-z)/dz:1e9;
    d+=Math.max(OC*.5,Math.min(tx,ty,tz)+.02);continue}
   if(occL(cur,x,y,z))return d;d+=OC}
  return R}
 const free=(F,x,y,z)=>x>=F.x0&&x<F.x1&&z>=F.z0&&z<F.z1&&(!F.inPlan||inPlan(x,z))&&(!F.ring||dIn(x,z)<F.ring+1.5)&&!occL(F,x,y,z);
 const linkF=(F,x0,z0,x1,z1,y)=>{for(const t of [.25,.5,.75])if(occL(F,x0+(x1-x0)*t,y,z0+(z1-z0)*t))return false;return true};
 const atn=x=>x<=1?x*(.9998-.3302*x*x+.1801*x*x*x*x-.0851*x*x*x*x*x*x):PI/2-atn(1/x);   // (atan, |err| < 1e-4: the long lamps' spread, in the inner loop)
 // every probe of a tile one light reaches: its share (the hot loop of the whole trace: the light's constants in locals, the shadow map's look-up inline)
 function accum(F,L,ti,tj,a){const o0=L.w?6:0,r=L.reach,NL=F.nl,nx=F.nx,nz=F.nz,fl=F.fl,lx0=L.x,ly0=L.y,lz0=L.z,lh=L.lh,lax=L.ax,laz=L.az,aa=lh*lh,R2=L.R2,P=L.P,W_=!!L.w,
   wnx=L.nx||0,wnz=L.nz||0,en=L.en||[0,-1,0],e0=en[0],e1=en[1],e2=en[2],omni=!W_&&!e0&&!e1&&!e2,b=L.b||0,m=L.m||1,sm=L.sm,core=W_?12:CORE2,x0=F.x0,z0=F.z0,pc=F.pc;
  for(let k=0;k<NL;k++){const y=F.yLo+k*F.dy,ey=(y-ly0)*(y-ly0);if(y<r[4]||y>r[5]||ey>=R2)continue;
   for(let jj=0;jj<TS;jj++){const j=tj*TS+jj;if(j>=nz)break;const z=z0+(j+.5)*pc;if(z<r[1]||z>r[3])continue;
    const ez=Math.max(0,Math.abs(z-lz0)-laz),rr=R2-ey-ez*ez;if(rr<=0)continue;const hw=Math.sqrt(rr)+lax,xa=Math.max(r[0],lx0-hw),xb=Math.min(r[2],lx0+hw);
    for(let ii=0;ii<TS;ii++){const i=ti*TS+ii;if(i>=nx)break;if(!(fl[(k*nz+j)*nx+i]&1))continue;const x=x0+(i+.5)*pc;if(x<xa||x>xb)continue;
     let qx=lx0,qz=lz0;if(lh>0){let t=((x-lx0)*lax+(z-lz0)*laz)/aa;t=t<-1?-1:t>1?1:t;qx+=lax*t;qz+=laz*t}
     const dx=qx-x,dy=ly0-y,dz=qz-z,d2=dx*dx+dy*dy+dz*dz;if(d2>=R2)continue;const d=Math.sqrt(d2)||1e-4,ux=dx/d,uy=dy/d,uz=dz/d;
     let ce;if(W_){ce=-(ux*wnx+uz*wnz);if(ce<=0)continue;ce*=.35+.9*(uy>0?uy:0)}else if(omni)ce=1;else{let c=-(ux*e0+uy*e1+uz*e2);if(c<0)c=0;ce=b+(1-b)*(m==1?c:m==2?c*c:Math.pow(c,m));if(ce<=0)continue}
     const g=lh>0?(d/lh)*atn(lh/(d>1e-3?d:1e-3)):1,q=1-(d2/R2)*(d2/R2),I0=P*ce*g*q*q/(d2+core);if(I0<1e-4)continue;   // (the taper: from where it is already too faint to see)
     let I=I0;const vx=x-lx0,vy=y-ly0,vz=z-lz0,rv=Math.sqrt(vx*vx+vy*vy+vz*vz);
     if(rv>.3){const s_=Math.abs(vx)+Math.abs(vy)+Math.abs(vz);let ox=vx/s_,oz=vz/s_;if(vy<0){const t=ox;ox=(1-Math.abs(oz))*(t<0?-1:1);oz=(1-Math.abs(t))*(oz<0?-1:1)}
      const fu=(ox+1)/2*SM-.5,fv=(oz+1)/2*SM-.5,u0=Math.floor(fu),v0=Math.floor(fv),au=fu-u0,av=fv-v0,rd=(rv-.75)*16;let vv=0;
      const ua=u0<0?0:u0>SM-1?SM-1:u0,ub=u0+1>SM-1?SM-1:u0+1<0?0:u0+1,va=v0<0?0:v0>SM-1?SM-1:v0,vb=v0+1>SM-1?SM-1:v0+1<0?0:v0+1;
      if(rd<=sm[va*SM+ua])vv+=(1-au)*(1-av);if(rd<=sm[va*SM+ub])vv+=au*(1-av);if(rd<=sm[vb*SM+ua])vv+=(1-au)*av;if(rd<=sm[vb*SM+ub])vv+=au*av;
      vv*=2;if(vv<=0)continue;if(vv<1)I*=vv}   // (a ray grazing a wall: half its map's texels past the wall is lit -- no banding along walls)
     NADD++;const o=((k*TS+jj)*TS+ii)*12+o0;
     if(ux>0)a[o]+=I*ux;else a[o+1]-=I*ux;if(uy>0)a[o+2]+=I*uy;else a[o+3]-=I*uy;if(uz>0)a[o+4]+=I*uz;else a[o+5]-=I*uz}}}}
 // ---- the sky: rays from a coarse grid of points (3' in plan, every other level); what reaches the open sky, an ambient cube
 const SKD=(()=>{const D=[];for(let i=0;i<NSKY;i++){const y=1-(i+.5)/NSKY*2,r=Math.sqrt(1-y*y),a=i*2.39996323;D.push([Math.cos(a)*r,y,Math.sin(a)*r])}return D})();
 const skyL=(dx,dy,dz)=>dy>0?.62+.38*dy+.22*Math.max(0,dx*SUN[0]+dy*SUN[1]+dz*SUN[2]):.24;   // radiance (relative): the sky brighter overhead and toward the sun; the ground below the horizon
 let SKN=1;{const c=[0,0,0];for(const d of SKD){const v=skyL(...d);if(d[1]>0)c[2]+=v*d[1]}SKN=(.78+.22*SUN[1]+.08)/(c[2]*4*PI/NSKY)}   // (scaled so an open point's cube reads the outdoors' sky)
 function skyAt(F,x,y,z,out,o){const w=4*PI/NSKY*SKN*(inFoot(x,z)?GT:1);for(const d of SKD){march(x,y,z,d[0],d[1],d[2],.3,160,F);if(!ESC)continue;const v=skyL(...d)*w;
   if(d[0]>0)out[o]+=v*d[0];else out[o+1]-=v*d[0];if(d[1]>0)out[o+2]+=v*d[1];else out[o+3]-=v*d[1];if(d[2]>0)out[o+4]+=v*d[2];else out[o+5]-=v*d[2]}}
 const skDims=F=>{const nx=Math.ceil((F.x1-F.x0)/SKYC)+1,nz=Math.ceil((F.z1-F.z0)/SKYC)+1,nk=Math.ceil(F.nl/2)+(F.nl%2?0:1);return{nx,nz,nk}};
 // levels k0 .. k1-1 of F's sky grid (into F.sk); returns those levels' values
 function skyGrid(F,k0,k1){const D=skDims(F),{nx,nz,nk}=D;if(!F.sk)F.sk={nx,nz,nk,v:new Float32Array(nx*nz*nk*6),ok:new Uint8Array(nx*nz*nk)};const S=F.sk;
  for(let k=k0;k<Math.min(k1,nk);k++){const y=F.yLo+Math.min(F.nl-1,2*k)*F.dy;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=F.x0+i*SKYC,z=F.z0+j*SKYC,c=(k*nz+j)*nx+i;
   if((F.ring&&dIn(x,z)>F.ring+4)||occAt(F,x,y,z))continue;S.ok[c]=1;skyAt(F,x,y,z,S.v,c*6)}}
  const a=k0*nz*nx,b=Math.min(k1,nk)*nz*nx;return{v:S.v.slice(a*6,b*6),ok:S.ok.slice(a,b)}}
 // the sky at a probe: the coarse points round it it can see (trilinear, skipping those inside a solid or behind one)
 function skyProbe(F,x,y,z,a,o){const S=F.sk,fi=(x-F.x0)/SKYC,fj=(z-F.z0)/SKYC,lv=Math.max(0,Math.min(F.nl-1,(y-F.yLo)/F.dy))/2,i0=Math.floor(fi),j0=Math.floor(fj),k0=Math.min(S.nk-2,Math.floor(lv)),fx=fi-i0,fz=fj-j0,fk=lv-k0;let ws=0;
  for(let q=0;q<8;q++){const i=Math.min(S.nx-1,i0+(q&1)),j=Math.min(S.nz-1,j0+((q>>1)&1)),k=Math.max(0,k0+(q>>2)),c=(k*S.nz+j)*S.nx+i;if(!S.ok[c])continue;
   const sx=F.x0+i*SKYC,sz=F.z0+j*SKYC,sy=F.yLo+Math.min(F.nl-1,2*k)*F.dy;if(occL(F,(x+sx)/2,(y+sy)/2,(z+sz)/2))continue;
   const w=((q&1)?fx:1-fx)*(((q>>1)&1)?fz:1-fz)*((q>>2)?fk:1-fk)+1e-4;for(let t=0;t<6;t++)a[o+t]+=w*S.v[c*6+t];ws+=w}
  if(ws>0)for(let t=0;t<6;t++)a[o+t]/=ws}
 // ---- a tile (16 x 16 probes, every level) of one layer: validity and links, every light that reaches it, the sky; returns 16 bytes a probe
 //      (the 12 cube values encoded, the flags) and keeps the flags in F.fl
 let ACC=null,FILLED=null;const FREE=new Uint8Array((TS+2)*(TS+2));
 function tile(F,ti,tj,Ls){const NL=F.nl,pc=F.pc,n=TS*TS*NL;if(!ACC||ACC.length<n*12){ACC=new Float32Array(n*12);FILLED=new Uint8Array(n)}const a=ACC;a.fill(0,0,n*12);
  const px=i=>F.x0+(i+.5)*pc,pz=j=>F.z0+(j+.5)*pc,FR=FREE;
  for(let k=0;k<NL;k++){const y=F.yLo+k*F.dy;   /* (each probe's freedom once, a ring round the tile with it: the links read it) */
   for(let jj=-1;jj<=TS;jj++)for(let ii=-1;ii<=TS;ii++)FR[(jj+1)*(TS+2)+ii+1]=free(F,px(ti*TS+ii),y,pz(tj*TS+jj))?1:0;
   for(let jj=0;jj<TS;jj++){const j=tj*TS+jj;if(j>=F.nz)continue;for(let ii=0;ii<TS;ii++){const i=ti*TS+ii;if(i>=F.nx)continue;const x=px(i),z=pz(j),c=(jj+1)*(TS+2)+ii+1;
    let fl=0;if(FR[c]){fl=1;if(FR[c+1]&&linkF(F,x,z,x+pc,z,y))fl|=2;if(FR[c-1]&&linkF(F,x,z,x-pc,z,y))fl|=4;if(FR[c+TS+2]&&linkF(F,x,z,x,z+pc,y))fl|=8;if(FR[c-TS-2]&&linkF(F,x,z,x,z-pc,y))fl|=16}
    F.fl[(k*F.nz+j)*F.nx+i]=fl}}}
  for(const L of Ls)accum(F,L,ti,tj,a);
  if(F.sky&&F.sk)for(let k=0;k<NL;k++){const y=F.yLo+k*F.dy;for(let jj=0;jj<TS;jj++){const j=tj*TS+jj;if(j>=F.nz)continue;for(let ii=0;ii<TS;ii++){const i=ti*TS+ii;if(i>=F.nx||!(F.fl[(k*F.nz+j)*F.nx+i]&1))continue;
    skyProbe(F,px(i),y,pz(j),a,((k*TS+jj)*TS+ii)*12+6)}}}
  // invalid probes (inside a solid) take the light of the open ones nearest them (ring by ring, up to 4 ft in), so a surface whose
  // sample falls inside a thick solid reads the room it faces, never black
  {const fm=FILLED;for(let k=0;k<NL;k++)for(let jj=0;jj<TS;jj++)for(let ii=0;ii<TS;ii++){const i=ti*TS+ii,j=tj*TS+jj;fm[(k*TS+jj)*TS+ii]=i<F.nx&&j<F.nz?F.fl[(k*F.nz+j)*F.nx+i]&1:0}
   for(let pass=0;pass<4;pass++){const nw=[];for(let k=0;k<NL;k++)for(let jj=0;jj<TS;jj++)for(let ii=0;ii<TS;ii++){const m=(k*TS+jj)*TS+ii;if(fm[m])continue;let cnt=0;const b=m*12;
     for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const I2=ii+di,J2=jj+dj;if(I2<0||J2<0||I2>=TS||J2>=TS)continue;const m2=(k*TS+J2)*TS+I2;if(!fm[m2])continue;if(!cnt)for(let q=0;q<12;q++)a[b+q]=0;for(let q=0;q<12;q++)a[b+q]+=a[m2*12+q];cnt++}
     if(cnt){for(let q=0;q<12;q++)a[b+q]/=cnt;nw.push(m)}}if(!nw.length)break;for(const m of nw)fm[m]=1}}
  const out=new Uint8Array(n*16);
  for(let k=0;k<NL;k++)for(let jj=0;jj<TS;jj++)for(let ii=0;ii<TS;ii++){const i=ti*TS+ii,j=tj*TS+jj;if(i>=F.nx||j>=F.nz)continue;const m=(k*TS+jj)*TS+ii,b=m*12,o=m*16;
   for(let q=0;q<12;q++)out[o+q]=enc(a[b+q]);out[o+12]=F.fl[(k*F.nz+j)*F.nx+i]}
  return out}
 // ---- the bounce: a 2-ft 3-D grid per layer (its probe levels in height); light diffusing from where it is let go, absorbed by the surfaces of each
 //      cell (walls, the floor, the ceiling, whatever solid bounds it), stopped by solids (walls, shut doors) -- for the electric light and the daylight apart
 function bounceGrid(F){const bx=Math.ceil((F.x1-F.x0)/BC),bz=Math.ceil((F.z1-F.z0)/BC),by=F.nl,n=bx*bz*by;F.bx=bx;F.bz=bz;F.by=by;
  F.bo=new Uint8Array(n);F.bl=new Uint8Array(n);F.ba=new Float32Array(n);const cx=i=>F.x0+(i+.5)*BC,cz=j=>F.z0+(j+.5)*BC,cy=k=>F.yLo+k*F.dy,dz=F.dy,AH_=BC*dz,AV=BC*BC;
  const op=(x,y,z)=>(!F.inPlan||inPlan(x,z))&&(!F.ring||dIn(x,z)<F.ring+2)&&!occAt(F,x,y,z);
  for(let k=0;k<by;k++)for(let j=0;j<bz;j++)for(let i=0;i<bx;i++)F.bo[(k*bz+j)*bx+i]=op(cx(i),cy(k),cz(j))?1:0;
  const lk=(x0,y0,z0,x1,y1,z1)=>{for(const t of [.25,.5,.75])if(occAt(F,x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t))return false;return true};
  for(let k=0;k<by;k++)for(let j=0;j<bz;j++)for(let i=0;i<bx;i++){const c=(k*bz+j)*bx+i;if(!F.bo[c])continue;const x=cx(i),y=cy(k),z=cz(j);let b=0,a=0;
   if(i+1<bx&&F.bo[c+1]&&lk(x,y,z,x+BC,y,z))b|=1;else a+=AH_;if(i>0&&F.bo[c-1]&&lk(x,y,z,x-BC,y,z))b|=2;else a+=AH_;
   if(j+1<bz&&F.bo[c+bx]&&lk(x,y,z,x,y,z+BC))b|=4;else a+=AH_;if(j>0&&F.bo[c-bx]&&lk(x,y,z,x,y,z-BC))b|=8;else a+=AH_;
   if(k+1<by&&F.bo[c+bx*bz]&&lk(x,y,z,x,y+dz,z))b|=16;else a+=AV;if(k>0&&F.bo[c-bx*bz]&&lk(x,y,z,x,y-dz,z))b|=32;else a+=AV;F.bl[c]=b;F.ba[c]=a}}
 const cellOf=(F,x,y,z)=>{const i=Math.floor((x-F.x0)/BC),j=Math.floor((z-F.z0)/BC),k=Math.round((y-F.yLo)/F.dy);return i<0||j<0||k<0||i>=F.bx||j>=F.bz||k>=F.by?-1:(k*F.bz+j)*F.bx+i};
 function solve(F,its,day,Ls){const n=F.bx*F.bz*F.by,u=day?(F.bD||(F.bD=new Float32Array(n))):(F.bE||(F.bE=new Float32Array(n))),S=new Float32Array(n),bx=F.bx,bxz=F.bx*F.bz;
  const kap=BL*BL*2/Math.max(8,F.H),GH=kap*F.dy,GV=kap*BC*BC/F.dy;                                   // (diffusion over about BL before the surfaces take it)
  const seat=c=>{if(c<0)return -1;if(F.bo[c])return c;for(const o of [1,-1,bx,-bx,bxz,-bxz]){const k=c+o;if(k>=0&&k<n&&F.bo[k])return k}return -1};
  for(const L of Ls){const nn=L.lh>0?Math.max(1,Math.round(L.lh*2/BC)+1):1;
   for(let q=0;q<nn;q++){const t=nn>1?q/(nn-1)*2-1:0,c=seat(cellOf(F,L.x+L.ax*t,Math.max(F.yLo,Math.min(L.y,F.yLo+(F.nl-1)*F.dy)),L.z+L.az*t));if(c<0)continue;S[c]+=L.P*KB/nn*(day?3.5:1)}}
  if(day&&F.sk)for(let c=0;c<n;c++){if(!F.bo[c])continue;const i=c%bx,j=((c/bx)|0)%F.bz,k=(c/bxz)|0,a=[0,0,0,0,0,0];skyProbe(F,F.x0+(i+.5)*BC,F.yLo+k*F.dy,F.z0+(j+.5)*BC,a,0);
   S[c]+=RHO/(1-RHO)*(a[0]+a[1]+a[2]+a[3]+a[4]+a[5])/6*Math.min(F.ba[c],BC*BC*2)}                    // (the sky's light where it lands: on the cell's own surfaces)
  for(let it=0;it<its;it++)for(let c=0;c<n;c++){if(!F.bo[c])continue;const b=F.bl[c];let sum=0,g=0;
   if(b&1){sum+=GH*u[c+1];g+=GH}if(b&2){sum+=GH*u[c-1];g+=GH}if(b&4){sum+=GH*u[c+bx];g+=GH}if(b&8){sum+=GH*u[c-bx];g+=GH}if(b&16){sum+=GV*u[c+bxz];g+=GV}if(b&32){sum+=GV*u[c-bxz];g+=GV}
   const nv=(S[c]+sum)/(F.ba[c]+g);u[c]+=1.8*(nv-u[c]);if(u[c]<0)u[c]=0}}   /* (over-relaxed Gauss-Seidel: settles in a fraction of the sweeps) */
 // the bounce at a point: the cells round it in plan at its level and the next, only those joined to its own
 function bounceAt(F,u,x,y,z){const bx=F.bx,bxz=F.bx*F.bz;let c0=cellOf(F,x,y,z);if(c0<0)return 0;
  if(!F.bo[c0]){let best=-1;for(const o of [1,-1,bx,-bx,bx+1,bx-1,-bx+1,-bx-1,bxz,-bxz]){const c=c0+o;if(c>=0&&c<u.length&&F.bo[c]){best=c;break}}if(best<0)return 0;c0=best}
  const qx=(x-F.x0)/BC-.5,qz=(z-F.z0)/BC-.5,ql=Math.max(0,Math.min(F.by-1,(y-F.yLo)/F.dy)),i0=Math.floor(qx),j0=Math.floor(qz),k0=Math.min(F.by-2,Math.floor(ql)),fx=qx-i0,fz=qz-j0,fk=ql-Math.max(0,k0);
  const ci=c0%bx,cj=((c0/bx)|0)%F.bz,ck=(c0/bxz)|0,b0=F.bl[c0];let acc=0,ws=0;
  if(b0==63&&i0>=0&&j0>=0&&k0>=0&&i0+1<bx&&j0+1<F.bz&&k0+1<F.by){const c=(k0*F.bz+j0)*bx+i0;if(F.bl[c]==63&&F.bl[c+1]==63&&F.bl[c+bx]==63&&F.bl[c+bx+1]==63&&F.bl[c+bxz]==63&&F.bl[c+bxz+1]==63&&F.bl[c+bxz+bx]==63&&F.bl[c+bxz+bx+1]==63)   /* (open all round: plain trilinear) */
   return(((u[c]*(1-fx)+u[c+1]*fx)*(1-fz)+(u[c+bx]*(1-fx)+u[c+bx+1]*fx)*fz)*(1-fk)+((u[c+bxz]*(1-fx)+u[c+bxz+1]*fx)*(1-fz)+(u[c+bxz+bx]*(1-fx)+u[c+bxz+bx+1]*fx)*fz)*fk)}
  for(let q=0;q<8;q++){const i=i0+(q&1),j=j0+((q>>1)&1),k=Math.max(0,k0)+(q>>2);if(i<0||j<0||i>=bx||j>=F.bz||k>=F.by)continue;const c=(k*F.bz+j)*bx+i;if(!F.bo[c])continue;
   if(c!=c0){const di=i-ci,dj=j-cj,dk=k-ck;if(Math.abs(di)+Math.abs(dj)+Math.abs(dk)>1){const via=c0+Math.sign(di)+Math.sign(dj)*bx;if(dk==0&&!(F.bo[via]&&((di&&(b0&(di>0?1:2)))||(dj&&(b0&(dj>0?4:8))))))continue;if(dk!=0&&!(b0&(dk>0?16:32)))continue}
    else if((di==1&&!(b0&1))||(di==-1&&!(b0&2))||(dj==1&&!(b0&4))||(dj==-1&&!(b0&8))||(dk==1&&!(b0&16))||(dk==-1&&!(b0&32)))continue}
   const w=((q&1)?fx:1-fx)*(((q>>1)&1)?fz:1-fz)*((q>>2)?fk:1-fk);acc+=u[c]*w;ws+=w}
  return ws>.001?acc/ws:u[c0]}
 // the whole bounce of a layer: LE the electric lights let go in it, LD its windows' sources (and its sky); returns the two channels a probe, encoded
 function bounce(F,LE,LD){if(!F.bx)bounceGrid(F);const its=F.solved?30:70;solve(F,its,0,LE);solve(F,its,1,LD);F.solved=true;const n=F.nx*F.nz*F.nl,e=new Uint8Array(n),d=new Uint8Array(n);
  for(let k=0;k<F.nl;k++){const y=F.yLo+k*F.dy;for(let j=0;j<F.nz;j++){const z=F.z0+(j+.5)*F.pc;for(let i=0;i<F.nx;i++){const x=F.x0+(i+.5)*F.pc,m=(k*F.nz+j)*F.nx+i;
   e[m]=enc(bounceAt(F,F.bE,x,y,z));d[m]=enc(bounceAt(F,F.bD,x,y,z)+(F.sky?0:.03))}}}   // (the tower's floors: a floor-wide floor of sky light, bounced many times)
  return{e,d}}
 return{LAY,setEnsure:f=>{ENSURE=f},occL,inOcc,occLayer,occAt,march,esc:()=>ESC,free,linkF,skyGrid,skDims,skyProbe,tile,bounce,inFoot,inPlan,dIn,nadd:()=>NADD}}
const LIGHT=(()=>{const WARM=[1,.955,.89],DAY=[.92,.96,1],SUN=[.48,.84,.25];
 const EXPO=2.6,FLOOR=.035,EYE_MAX=2.6,CORE2=+LIT_DEF.CORE2,MAXC=LIT_DEF.MAXC,VOFF=+LIT_DEF.VOFF,VM=+LIT_DEF.VMAX;
 const IMIN=.01,IMIN_W=.02,OC=.5,HU=.05,NSR=6,SM=32,TS=16,AW=4096,MAXL=16,CG=2,SKYC=3,NSKY=24;
 const PW=30,RHO=.55,KB=RHO*PI/(1-RHO),BC=2,BL=12,GT=.78;                                       // a window's power; bounce: reflectance, cell, length; glass transmission
 const CS=6,CX0=-186,CW=62,TW=1024;                                                           // the strobes' cell lists
 const KC={OC,HU,NSR,SM,TS,CG,SKYC,NSKY,CORE2,VM,BC,BL,RHO,KB,GT,WH,K,GL,QC,CLAD,SUN},K0=LKERN(KC);
 const zfl=[],layers=K0.LAY;
 // ---- zones (run-length rows from the plan tool): rooms as drawn -- for sound (what a wall stops) and the QA rules.  Each also makes a layer of
 //      light unless lo.layer === false; lo.box: its plan box (default the tower's), lo.nl: its probe levels
 function zones(Y,d,drop,holes,dropR,lo){lo=lo||{};const n=d.n,g=new Uint8Array(n*n);d.rows.forEach((r,j)=>{let c=0;for(let i=0;i<r.length;i+=2){g.fill(r[i],j*n+c,j*n+c+r[i+1]);c+=r[i+1]}});
  const area=new Float32Array(d.count+1),per=new Float32Array(d.count+1);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=g[j*n+i];area[v]+=d.res*d.res;
   if(i+1<n&&g[j*n+i+1]!=v){per[v]+=d.res;per[g[j*n+i+1]]+=d.res}if(j+1<n&&g[(j+1)*n+i]!=v){per[v]+=d.res;per[g[(j+1)*n+i]]+=d.res}}
  const g0=g.slice();
  for(let pass=0;pass<2;pass++){const s=g.slice();for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(s[k])continue;const v=s[k-1]||s[k+1]||s[k-n]||s[k+n];if(v)g[k]=v}}
  zfl.push({Y,H:SH(storeyAt(Y+.1)),drop:drop||SLAB_D,dropR:(dropR||[]).slice(0,2),g,g0,n,x0:d.x0,res:d.res,win:new Set(d.windows),area,per});zfl.sort((a,b)=>a.Y-b.Y);
  if(lo.layer!==false)layer({name:'floor '+storeyAt(Y+.1),Y,drop:drop||0,dropR:(dropR||[]).slice(0,2),box:lo.box||[-104,-104,104,104],inPlan:!lo.box,nl:lo.nl||5,win:!lo.box&&!!WIN(storeyAt(Y+.1)),top:lo.top})}
 const SLAB_D=.34,dropAt=(F,x,z)=>F.dropR.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])?F.drop:SLAB_D;
 const zfloorAt=(y,ny,x,z)=>{let b=null;for(const F of zfl)if(ny<-.5?(y+.05>=F.Y&&y+.05<F.Y+F.H):(y>=F.Y-dropAt(F,x,z)&&y<F.Y+F.H))b=F;return b};
 const cell0=(F,x,z)=>{const i=Math.floor((x-F.x0)/F.res),j=Math.floor((z-F.x0)/F.res);return i<0||j<0||i>=F.n||j>=F.n?0:F.g0[j*F.n+i]};
 const near=(F,x,z)=>{let v=cell0(F,x,z);if(v)return v;for(const r of [.3,.6,1])for(let a=0;a<8;a++){v=cell0(F,x+r*Math.cos(a*PI/4),z+r*Math.sin(a*PI/4));if(v)return v}return 0};
 // ---- a layer of light: o = {name, Y (its floor), H (to the next floor; default the storey's), drop / dropR (a machine room's lower slab), box [x0,z0,x1,z1],
 //      pc (probe spacing, 1'), nl (levels), top (the highest level over Y), inPlan (probes only inside the tower's glass), win (window sources), sky (sky rays),
 //      ring (the layer holds only the band within that distance inside the tower's faces -- the MERs' walkways; the unbuilt MER inside stays as it was)}
 function layer(o){layers.push(Object.assign({pc:1,nl:5,H:SH(storeyAt(o.Y+.1)),drop:0,dropR:[],inPlan:false,win:false,sky:false,ring:0},o))}
 const {inFoot,inPlan,dIn}=K0;
 const tm=v=>FLOOR+(1-FLOOR)*(1-Math.exp(-EXPO*v));
 // the layer a surface point belongs to (as the shader: the first match; a face looking down belongs to the storey under it, a floor on the line between
 // two layers to the one over it)
 const inDrop=(L,x,z)=>L.dropR.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]);
 const layerAt=(x,y,z,ny)=>{for(const L of layers){if(x<L.x0||x>=L.x1||z<L.z0||z>=L.z1||(L.ring&&dIn(x,z)>L.ring))continue;if(L.cut&&L.cut(x,y,z))continue;const dm=inDrop(L,x,z)?L.drop:SLAB_D;if(ny<-.5?(y+.05>=L.Y&&y+.05<L.Y+L.H):(y+.03>=L.Y-dm&&y+.03<L.Y+L.H))return L}return null};
 // ---- occupancy (built the first time a layer is needed): per 6" cell up to NSR solid height ranges (1/20 ft over the layer's base, ob0) + the door
 //      leaf's while it is shut; the coarse 2-ft grid
 function ins(R,k,lo,hi){let a=lo,b=hi;const o=k*NSR*2;
  for(let q=0;q<NSR;q++){const x=R[o+2*q],y=R[o+2*q+1];if(x>y)continue;if(a<=y+1&&b>=x-1){a=Math.min(a,x);b=Math.max(b,y);R[o+2*q]=65535;R[o+2*q+1]=0}}   // absorb every range it touches
  for(let q=0;q<NSR;q++)if(R[o+2*q]>R[o+2*q+1]){R[o+2*q]=a;R[o+2*q+1]=b;return}
  let bq=0,bg=1e9;for(let q=0;q<NSR;q++){const g=Math.min(Math.abs(a-R[o+2*q+1]),Math.abs(R[o+2*q]-b));if(g<bg){bg=g;bq=q}}   // full: the nearest range grows (rare)
  R[o+2*bq]=Math.min(R[o+2*bq],a);R[o+2*bq+1]=Math.max(R[o+2*bq+1],b)}
 function rast(L,cx,cz,hx,hz,c,s,ya,yb,out){hx=Math.max(hx,.26);hz=Math.max(hz,.26);const ex=Math.abs(c)*hx+Math.abs(s)*hz,ez=Math.abs(s)*hx+Math.abs(c)*hz;   // (a thin wall at least a cell thick: no light leaks through it)
  const lo=Math.max(0,Math.round((ya-L.ob0)/HU)),hi=Math.min(65534,Math.round((yb-L.ob0)/HU));if(hi<=lo)return;
  const i0=Math.max(0,Math.floor((cx-ex-L.ox)/OC)),i1=Math.min(L.onx-1,Math.floor((cx+ex-L.ox)/OC)),j0=Math.max(0,Math.floor((cz-ez-L.oz)/OC)),j1=Math.min(L.onz-1,Math.floor((cz+ez-L.oz)/OC));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=L.ox+(i+.5)*OC-cx,dz=L.oz+(j+.5)*OC-cz,lx=dx*c-dz*s,lz=dx*s+dz*c;
   if(Math.abs(lx)>hx||Math.abs(lz)>hz)continue;const k=j*L.onx+i;if(out)out.push(k,lo,hi);else ins(L.R,k,lo,hi)}}
 const inPoly=(P_,x,z)=>{let c=false;for(let i=0,j=P_.length-1;i<P_.length;j=i++){const a=P_[i],b=P_[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 function occupancy(L){if(L.R)return;const t_=performance.now(),n=L.onx*L.onz;
  L.R=new Uint16Array(n*NSR*2);for(let i=0;i<L.R.length;i+=2)L.R[i]=65535;L.od=new Uint16Array(n*2);for(let i=0;i<n;i++)L.od[i]=65535;
  const B=W.OCCB,ox1=L.ox+L.onx*OC,oz1=L.oz+L.onz*OC;
  for(let i=0;i<B.length;i+=8){const y0=B[i+6],y1=B[i+7];if(y1<=L.ob0||y0>=L.ob1)continue;if(y1-y0<.3&&y0>=L.Y-.06&&y1<=L.Y+.3&&!inDrop(L,B[i],B[i+1]))continue;   // (the floor's own finishes: carpet, tile, a mat)
   const cx=B[i],cz=B[i+1],r=B[i+2]+B[i+3];if(cx+r<L.ox||cx-r>ox1||cz+r<L.oz||cz-r>oz1)continue;rast(L,cx,cz,B[i+2],B[i+3],B[i+4],B[i+5],y0,y1,null)}
  for(const p of W.OCCP){if(p.y1<=L.ob0||p.y0>=L.ob1)continue;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const q of p.pts){a0=Math.min(a0,q[0]);a1=Math.max(a1,q[0]);b0=Math.min(b0,q[1]);b1=Math.max(b1,q[1])}
   const lo=Math.max(0,Math.round((p.y0-L.ob0)/HU)),hi=Math.min(65534,Math.round((p.y1-L.ob0)/HU));if(hi<=lo)continue;
   const i0=Math.max(0,Math.floor((a0-L.ox)/OC)),i1=Math.min(L.onx-1,Math.floor((a1-L.ox)/OC)),j0=Math.max(0,Math.floor((b0-L.oz)/OC)),j1=Math.min(L.onz-1,Math.floor((b1-L.oz)/OC));
   for(let j=j0;j<=j1;j++){const z=L.oz+(j+.5)*OC;for(let i=i0;i<=i1;i++){const x=L.ox+(i+.5)*OC;if(!inPoly(p.pts,x,z)||p.holes.some(h=>inPoly(h,x,z)))continue;ins(L.R,j*L.onx+i,lo,hi)}}}
  L.doors=[];for(const d of DOORS){if(d.y0<L.Y-1||d.y0>L.Y+L.H-1||d.o.style=='stall'||d.cx<L.ox||d.cx>ox1||d.cz<L.oz||d.cz>oz1)continue;const o=d.o,cells=[];
   rast(L,o.cx,o.cz,o.w/2,o.t/2+.06,o.ux,-o.uz,d.y0,d.y0+o.h-.05,cells);L.doors.push({d,cells,shut:null})}
  // the coarse grid: a 2-ft cube is empty when no range (and no door's cells) reaches into it
  L.cg=new Uint8Array(L.cnx*L.cnz*L.cny);const r=CG/OC,hb=CG/HU;
  const mark=(k,lo,hi)=>{const i=k%L.onx,j=(k/L.onx)|0,ci=(i/r)|0,cj=(j/r)|0;for(let ck=Math.floor(lo/hb);ck<=Math.min(L.cny-1,Math.floor(hi/hb));ck++)L.cg[(ck*L.cnz+cj)*L.cnx+ci]=1};
  for(let k=0;k<n;k++){const o=k*NSR*2;for(let q=0;q<NSR;q++){const a=L.R[o+2*q],b=L.R[o+2*q+1];if(a<=b)mark(k,a,b)}}
  for(const q of L.doors)for(let i=0;i<q.cells.length;i+=3)mark(q.cells[i],q.cells[i+1],q.cells[i+2]);
  doorsOf(L,true);PROF.occ+=performance.now()-t_}
 K0.setEnsure(occupancy);
 const occAt=(L,x,y,z)=>{if(L&&!L.R)occupancy(L);return K0.occAt(L,x,y,z)};
 const free=(F,x,y,z)=>{occupancy(F);return K0.free(F,x,y,z)};
 // ---- shadow maps: octahedral (y up at the centre), SM x SM directions; each the distance (1/16 ft) light gets before it stops
 const OD=new Float32Array(SM*SM*3);for(let v=0;v<SM;v++)for(let u=0;u<SM;u++){let x=(u+.5)/SM*2-1,z=(v+.5)/SM*2-1,y=1-Math.abs(x)-Math.abs(z);
  if(y<0){const ox=x;x=(1-Math.abs(z))*(ox<0?-1:1);z=(1-Math.abs(ox))*(z<0?-1:1)}const l=Math.hypot(x,y,z),k=(v*SM+u)*3;OD[k]=x/l;OD[k+1]=y/l;OD[k+2]=z/l}
 function shadow(F,L){const t_=performance.now(),out=new Uint16Array(SM*SM);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9,c0=1e9,c1=-1e9;occupancy(L.home);
  for(let t=0;t<SM*SM;t++){const dx=OD[3*t],dy=OD[3*t+1],dz=OD[3*t+2],d=K0.march(L.x,L.y,L.z,dx,dy,dz,.25,L.R,L.home);out[t]=Math.min(65535,Math.round(d*16));
   const ex=L.x+dx*d,ey=L.y+dy*d,ez=L.z+dz*d;a0=Math.min(a0,ex);a1=Math.max(a1,ex);b0=Math.min(b0,ez);b1=Math.max(b1,ez);c0=Math.min(c0,ey);c1=Math.max(c1,ey)}
  const h=L.lh+1.5;L.reach=[Math.min(a0,L.x)-h,Math.min(b0,L.z)-h,Math.max(a1,L.x)+h,Math.max(b1,L.z)+h,Math.min(c0,L.y)-1,Math.max(c1,L.y)+1];   // (a long lamp: its ends reach past the centre's map)
  PROF.sh+=performance.now()-t_;PROF.nsh++;return out}
 // how much of a light reaches a point r away in direction (dx,dy,dz) from it: the four map texels round it, each lit or not
 function vis(sm,dx,dy,dz,r){const s=Math.abs(dx)+Math.abs(dy)+Math.abs(dz);let x=dx/s,z=dz/s;if(dy<0){const ox=x;x=(1-Math.abs(z))*(ox<0?-1:1);z=(1-Math.abs(ox))*(z<0?-1:1)}
  const fu=(x+1)/2*SM-.5,fv=(z+1)/2*SM-.5,u0=Math.floor(fu),v0=Math.floor(fv),au=fu-u0,av=fv-v0,rr=(r-.75)*16;let a=0;
  for(let q=0;q<4;q++){const u=Math.min(SM-1,Math.max(0,u0+(q&1))),v=Math.min(SM-1,Math.max(0,v0+(q>>1)));if(rr<=sm[v*SM+u])a+=((q&1)?au:1-au)*((q>>1)?av:1-av)}return Math.min(1,a*2)}
 // ---- probes: per layer nx x nz x nl; four RGBA8 atlases (D0..D2: the ambient cube, electric and daylight; D3: flags, bounce E, bounce D)
 let D0=null,D1=null,D2=null,D3=null,AH=0,TX0=null,TX1=null,TX2=null,TX3=null,TSL=null;const dec=b=>(b/255)**2*VM;
 const aidx=(L,i,j,k)=>{const s=L.sl[k];return((s[1]+j)*AW+s[0]+i)*4};
 // a tile's result (the kernel's 16 bytes a probe) into the atlas
 function apply(F,ti,tj,d){const NL=F.nl;for(let k=0;k<NL;k++)for(let jj=0;jj<TS;jj++){const j=tj*TS+jj;if(j>=F.nz)break;for(let ii=0;ii<TS;ii++){const i=ti*TS+ii;if(i>=F.nx)break;
   const m=((k*TS+jj)*TS+ii)*16,o=aidx(F,i,j,k);D0[o]=d[m];D0[o+1]=d[m+1];D0[o+2]=d[m+2];D0[o+3]=d[m+3];D1[o]=d[m+4];D1[o+1]=d[m+5];D1[o+2]=d[m+6];D1[o+3]=d[m+7];
   D2[o]=d[m+8];D2[o+1]=d[m+9];D2[o+2]=d[m+10];D2[o+3]=d[m+11];D3[o]=d[m+12];D3[o+3]=255;F.fl[(k*F.nz+j)*F.nx+i]=d[m+12]}}dirty.up.push([F,ti,tj])}
 function applyB(F,e,d){for(let k=0;k<F.nl;k++)for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const m=(k*F.nz+j)*F.nx+i,o=aidx(F,i,j,k);D3[o+1]=e[m];D3[o+2]=d[m]}dirty.up.push([F,-1,-1])}
 // ---- the lights
 const PROF={sh:0,nsh:0,occ:0,pair:0,sky:0,bo:0,wk:0};let buildMs=0,built=false,LT=[],FL=[],CID=null,circ=null;const cstat={n:0,sum:0,max:0};
 const live=c=>!c||(c.startsWith('flash:')?!!FLASH.get(c):POWER.live(c)),FLASH=new Map(),liveF=L=>!(L.f&&L.f.dead)&&live(L.cid);   /* (round 077: a fixture broken by the impact -- f.dead -- is out whatever its circuit) */
 function lights(){LT=[];FL=[];
  for(const f of FIX){const c=f.cid||'';if(c.startsWith('flash:')){FL.push(f);continue}const H=layerAt(f.x,f.y-.5,f.z,0);if(!H)continue;
   const h=(f.len||0)/2,R=Math.sqrt(f.P/IMIN)+h,zf=zfloorAt(f.y-.5,0,f.x,f.z);
   LT.push({w:0,f,F:H,home:H,G:null,x:f.x,y:Math.min(f.y,H.Y+H.H-.4),z:f.z,P:f.P,ax:f.o=='x'?h:0,az:f.o=='z'?h:0,lh:h,b:f.omni?0:(f.b||0),m:f.m||1,en:f.omni?[0,0,0]:f.en||[0,-1,0],R,R2:R*R,cid:c,sm:null,on:false,zn:zf?near(zf,f.x,f.z):0,zf})}
  // daylight on the tower's floors: a source in every other bay along each face, one at each corner, just inside the glass two-thirds up the window
  for(const F of layers){if(!F.win)continue;const w=WIN(storeyAt(F.Y+.1));if(!w)continue;const s0=Math.max(STOOL,w.s),y=F.Y+s0+.68*(w.h-s0),d=-(SILLF+.6),R=Math.sqrt(PW*1.4/IMIN_W);
   for(let fi=0;fi<4;fi++){const f=FACES[fi];for(let i=-28;i<28;i+=2){const p=FP(f,(i+.5)*PITCH,d);LT.push({w:1,F,home:F,x:p[0],y,z:p[1],P:PW,ax:0,az:0,lh:0,nx:f.n[0],nz:f.n[1],R,R2:R*R,sm:null,on:true})}}
   for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){const c=(K-2.2)/2;LT.push({w:1,F,home:F,x:sx*c,y,z:sz*c,P:PW*1.4,ax:0,az:0,lh:0,nx:-sx*Math.SQRT1_2,nz:-sz*Math.SQRT1_2,R,R2:R*R,sm:null,on:true})}}
  LT.forEach((L,i)=>L.id=i);for(const F of layers)F.L=[]}
 // a light's share in each layer it reaches (from its shadow map's reach): the tiles there
 const RECQ=new Set();
 function place(L){L.placed=true;if(!L.sm)L.sm=shadow(L.home,L);const r=L.reach;RECQ.add(L);
  for(const F of layers){if(r[2]<F.x0||r[0]>F.x1||r[3]<F.z0||r[1]>F.z1||r[5]<F.Y-F.drop-.5||r[4]>F.Y+F.H||(F.ring&&Math.min(dIn(r[0],r[1]),dIn(r[2],r[3]),dIn(r[0],r[3]),dIn(r[2],r[1]))>F.ring&&dIn((r[0]+r[2])/2,(r[1]+r[3])/2)>F.ring+20))continue;
   const e=F===L.home?L:Object.assign(Object.create(L),{F,G:L.home});if(F!==L.home){(L.sh_||(L.sh_=[])).push(e)}
   e.ti0=Math.max(0,Math.floor((r[0]-F.x0)/(TS*F.pc)));e.ti1=Math.min(F.nti-1,Math.floor((r[2]-F.x0)/(TS*F.pc)));e.tj0=Math.max(0,Math.floor((r[1]-F.z0)/(TS*F.pc)));e.tj1=Math.min(F.ntj-1,Math.floor((r[3]-F.z0)/(TS*F.pc)));
   F.L.push(e)}}
 // the lights that reach a tile and are lit
 const tileLs=(F,ti,tj)=>F.L.filter(e=>(e.w||e.on)&&ti>=e.ti0&&ti<=e.ti1&&tj>=e.tj0&&tj<=e.tj1);
 // (with an end time: false while some are left -- the shadow maps of a layer's lights over several frames)
 const placeFor=(F,tEnd)=>{if(F.lit)return true;for(const L of LT){if(!L.placed&&L.x+L.R>F.x0&&L.x-L.R<F.x1&&L.z+L.R>F.z0&&L.z-L.R<F.z1&&L.y+L.R>F.Y-F.drop-.5&&L.y-L.R<F.Y+F.H)place(L);if(tEnd&&performance.now()>tEnd)return false}F.lit=true;return true};
 // ---- work: tiles to re-light and layers whose sky / bounce to re-solve.  Here (the kernel K0) a few at a time, all of it when asked; with workers, handed
 //      out to them nearest first and taken back as they finish
 const dirty={tiles:new Set(),bounce:new Set(),up:[],full:false};
 const tkey=(F,ti,tj)=>F.s*100000+tj*300+ti;
 function queueLight(L){for(const e of [L].concat(L.sh_||[]))for(let tj=e.tj0;tj<=e.tj1;tj++)for(let ti=e.ti0;ti<=e.ti1;ti++)dirty.tiles.add(tkey(e.F,ti,tj))}
 // the order: the player's own layer first, then the others by how far their floor is from his (a layer finished -- its bounce -- before the next)
 const order=()=>{const py=typeof P!='undefined'?P.y:0,me=typeof P!='undefined'?layerAt(P.x,P.y+2,P.z,0):null;return layers.slice().sort((a,b)=>(a===me?-1e9:Math.abs(a.Y-py))-(b===me?-1e9:Math.abs(b.Y-py)))};
 const pendOf=F=>{const o=[];for(const t of dirty.tiles)if(Math.floor(t/100000)==F.s)o.push(t);return o};
 const STALE=[];
 function restale(ms,t0){while(STALE.length){const L=STALE.shift();L.stale=false;for(const e of [L].concat(L.sh_||[])){const i=e.F.L.indexOf(e);if(i>=0)e.F.L.splice(i,1)}L.sm=null;L.sh_=null;place(L);if(performance.now()-t0>ms)return false}return true}
 // the sky grid / a tile / a layer's bounce, here
 const skyHere=F=>{if(!F.sky||F.skReady)return;const t_=performance.now();occupancy(F);const nk=K0.skDims(F).nk;K0.skyGrid(F,0,nk);F.skReady=true;F.skJob=null;sendSky(F);PROF.sky+=performance.now()-t_};
 const tileHere=(F,ti,tj)=>{const t_=performance.now();occupancy(F);skyHere(F);apply(F,ti,tj,K0.tile(F,ti,tj,tileLs(F,ti,tj)));PROF.pair+=performance.now()-t_};
 const boLs=F=>[F.L.filter(L=>!L.w&&L.on&&!L.G),F.L.filter(L=>L.w&&!L.G)];
 const bounceHere=F=>{const t_=performance.now();occupancy(F);skyHere(F);const [a,b]=boLs(F),r=K0.bounce(F,a,b);applyB(F,r.e,r.d);F.bver=(F.bver||0)+1;PROF.bo+=performance.now()-t_};
 function workHere(ms,t0){
  for(const F of order()){const pend=pendOf(F);if(pend.length)placeFor(F);
   for(const t of pend){if(performance.now()-t0>ms)break;const tj=Math.floor((t%100000)/300),ti=(t%100000)%300;tileHere(F,ti,tj);dirty.tiles.delete(t);TV.set(t,(TV.get(t)||0)+1)}
   if(performance.now()-t0>ms)break;
   if(dirty.bounce.has(F.s)&&!pendOf(F).length){bounceHere(F);dirty.bounce.delete(F.s)}
   if(performance.now()-t0>ms)break}}
 function work(ms){const t0=performance.now();if(!restale(ms,t0))return upload();
  if(POOL&&POOL.length&&ms<1e8)pump(Math.max(1,ms-(performance.now()-t0)));else workHere(ms,t0);upload()}
 // ---- the worker threads: each holds the layers it has been handed (their occupancy, sky) and every light's record; tiles, sky levels and bounces are
 //      jobs, the results come back as bytes for the atlas.  A result older than the latest hand-out of its tile is dropped
 let POOL=null;const ERRS=[];const TV=new Map(),INF=new Set(),HOLD=new Map(),WJOB=2;
 function startPool(){POOL=[];try{if(typeof Worker=='undefined'||typeof Blob=='undefined'||!/[#&]wk\b/.test(location.hash))return;   // (round 074b: OFF unless #wk -- a stall in the hand-out is not found yet; everything runs here, as tested)
   const fx=location.hash.match(/[#&]wk=(\d)/),n=fx?+fx[1]:Math.max(1,Math.min(6,(navigator.hardwareConcurrency||4)-1));   /* (#wk=N: N threads -- QA) */
   const src='const K=('+LKERN.toString()+')('+JSON.stringify(KC)+'),LS={},LR={};\n'+
    'onmessage=e=>{const m=e.data;try{if(m.t=="L"){const F=m.F;K.LAY.push(F);LS[F.s]=F}else if(m.t=="od"){LS[m.s].od=m.od}else if(m.t=="sk"){LS[m.s].sk=m.sk}'+
    'else if(m.t=="lt"){for(const r of m.recs)LR[r.id]=r}'+
    'else if(m.t=="tile"){const t0=performance.now(),d=K.tile(LS[m.s],m.ti,m.tj,m.ids.map(i=>LR[i]));postMessage({t:"tile",s:m.s,ti:m.ti,tj:m.tj,v:m.v,d,ms:performance.now()-t0},[d.buffer])}'+
    'else if(m.t=="sky"){const t0=performance.now(),r=K.skyGrid(LS[m.s],m.k0,m.k1);postMessage({t:"sky",s:m.s,k0:m.k0,k1:m.k1,v:r.v,ok:r.ok,ms:performance.now()-t0},[r.v.buffer,r.ok.buffer])}'+
    'else if(m.t=="bo"){const t0=performance.now(),F=LS[m.s],r=K.bounce(F,m.e.map(i=>LR[i]),m.d.map(i=>LR[i]));postMessage({t:"bo",s:m.s,v:m.v,e:r.e,d:r.d,ms:performance.now()-t0},[r.e.buffer,r.d.buffer])}else if(m.t=="lt"||m.t=="L"){postMessage({t:"ack",ms:0})}}catch(x){postMessage({t:"err",job:m.t,s:m.s,ti:m.ti,tj:m.tj,msg:String(x&&x.stack||x)})}}';
   const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
   for(let i=0;i<n;i++){const w=new Worker(url);w.i=i;w.busy=0;w.has=new Set();w.onmessage=e=>recv(w,e.data);w.onerror=e=>{console.warn('light worker',e.message);stopPool()};POOL.push(w)}}
  catch(e){console.warn('light workers unavailable',e);POOL=[]}}
 function stopPool(){if(!POOL)return;for(const w of POOL)try{w.terminate()}catch(e){}POOL=[];for(const F of layers){F.skJob=null;F.boJob=null}}   // (whatever was out is done here)
 const pack=F=>({s:F.s,x0:F.x0,z0:F.z0,x1:F.x1,z1:F.z1,pc:F.pc,nx:F.nx,nz:F.nz,nl:F.nl,yLo:F.yLo,dy:F.dy,Y:F.Y,H:F.H,drop:F.drop,dropR:F.dropR,inPlan:F.inPlan,ring:F.ring,sky:F.sky,
  ox:F.ox,oz:F.oz,onx:F.onx,onz:F.onz,ob0:F.ob0,ob1:F.ob1,cnx:F.cnx,cnz:F.cnz,cny:F.cny,R:F.R,od:F.od,cg:F.cg,fl:new Uint8Array(F.nx*F.nz*F.nl),sk:F.skReady?F.sk:null});
 function hand(w,F){if(w.has.has(F.s))return;occupancy(F);w.postMessage({t:'L',F:pack(F)});w.has.add(F.s);(HOLD.get(F.s)||HOLD.set(F.s,new Set()).get(F.s)).add(w)}
 const rec=L=>({id:L.id,x:L.x,y:L.y,z:L.z,P:L.P,ax:L.ax,az:L.az,lh:L.lh,b:L.b,m:L.m,en:L.en,w:L.w,nx:L.nx,nz:L.nz,R2:L.R2,reach:L.reach,sm:L.sm});
 function flushRecs(){if(!RECQ.size||!POOL||!POOL.length)return RECQ.clear();const recs=[...RECQ].map(rec);RECQ.clear();for(const w of POOL)w.postMessage({t:'lt',recs})}
 function sendSky(F){const H=HOLD.get(F.s);if(H)for(const w of H)w.postMessage({t:'sk',s:F.s,sk:F.sk})}
 const near_=F=>layers.filter(G=>G!==F&&G.sky&&Math.abs(G.Y-F.Y)<70);   // (a sky layer's rays pass into the sky layers over and under it)
 const freeW=F=>{let best=null;for(const w of POOL){if(w.busy>=WJOB)continue;if(!best||(w.has.has(F.s)&&!best.has.has(F.s))||(w.has.has(F.s)==best.has.has(F.s)&&w.busy<best.busy))best=w}return best};
 function pump(ms){const tEnd=ms?performance.now()+ms:0;flushRecs();
  for(const F of order()){if(ONLY&&F!==ONLY)continue;   /* (at load: only the layer you start in) */const pend=pendOf(F),needB=dirty.bounce.has(F.s);if(!pend.length&&!needB)continue;if(!placeFor(F,tEnd)){flushRecs();kick();break}flushRecs();
   if(F.sky&&!F.skReady){if(!F.skJob){const nk=K0.skDims(F).nk;F.skJob={left:0};F.sk=null;occupancy(F);
     for(let k=0;k<nk;k++){const w=POOL[k%POOL.length];hand(w,F);for(const G of near_(F))hand(w,G);w.busy++;F.skJob.left++;w.postMessage({t:'sky',s:F.s,k0:k,k1:k+1})}}continue}
   for(const t of pend){const w=freeW(F);if(!w)break;hand(w,F);const tj=Math.floor((t%100000)/300),ti=(t%100000)%300,v=(TV.get(t)||0)+1;TV.set(t,v);dirty.tiles.delete(t);
    F.inf=(F.inf||0)+1;INF.add(t);w.busy++;w.postMessage({t:'tile',s:F.s,ti,tj,v,ids:tileLs(F,ti,tj).map(L=>L.id)})}
   if(needB&&!pendOf(F).length&&!F.inf&&!F.boJob){const w=freeW(F);if(w){hand(w,F);const [a,b]=boLs(F);F.bver=(F.bver||0)+1;F.boJob=F.bver;dirty.bounce.delete(F.s);w.busy++;w.postMessage({t:'bo',s:F.s,v:F.bver,e:a.map(L=>L.id),d:b.map(L=>L.id)})}}}}
 // the shadow maps a layer waits for, between frames as well (a timer): the workers are not left idle waiting for the frames
 let KT=null;const kick=()=>{if(KT||!POOL||!POOL.length)return;KT=setTimeout(()=>{KT=null;pump(10);upload()},0)};
 function recv(w,m){w.busy--;const F=layers[m.s],t_=performance.now();
  if(m.t=='tile'){PROF.wt=(PROF.wt||0)+(m.ms||0);PROF.wn=(PROF.wn||0)+1;const t=tkey(F,m.ti,m.tj);if(INF.has(t)&&TV.get(t)===m.v){F.inf--;INF.delete(t);apply(F,m.ti,m.tj,m.d)}}
  else if(m.t=='ack'){w.busy++}
  else if(m.t=='err'){ERRS.push(m);console.warn('light worker: '+m.job+' '+m.msg);if(m.job=='tile'){const t=tkey(F,m.ti,m.tj);if(INF.delete(t)){F.inf--;dirty.tiles.add(t)}}}
  else if(m.t=='sky'){PROF.wsky=(PROF.wsky||0)+(m.ms||0);if(F.skJob){const D=K0.skDims(F);if(!F.sk)F.sk={nx:D.nx,nz:D.nz,nk:D.nk,v:new Float32Array(D.nx*D.nz*D.nk*6),ok:new Uint8Array(D.nx*D.nz*D.nk)};const a=m.k0*D.nz*D.nx;F.sk.v.set(m.v,a*6);F.sk.ok.set(m.ok,a);
   if(--F.skJob.left==0){F.skReady=true;F.skJob=null;sendSky(F)}}}
  else if(m.t=='bo'){PROF.wbo=(PROF.wbo||0)+(m.ms||0);if(F.boJob===m.v){applyB(F,m.e,m.d);F.boJob=null}}
  PROF.wk+=performance.now()-t_;pump(WAIT?0:4);if(WAIT)WAIT()}
 // all of it now, here (QA, at()): whatever is out with the workers is taken back and done again
 const settle=()=>{if(!built)return;const t0=performance.now();restale(1e9,t0);
  for(const F of layers){if(F.skJob){F.skJob=null;F.sk=null;F.skReady=false}if(F.boJob){F.boJob=null;dirty.bounce.add(F.s)}}
  for(const t of INF){dirty.tiles.add(t);TV.set(t,(TV.get(t)||0)+1)}INF.clear();for(const F of layers)F.inf=0;
  workHere(1e9,t0);upload()};
 // ---- the atlas on the GPU: whole once, then only the tiles (and the layers' bounce) that changed -- texSubImage2D per level's slice
 const STG=new Map();
 function upload(){if(!TX0||(!dirty.up.length&&!dirty.full))return;
  const part=!dirty.full&&TX0.version>0&&TX0.__up&&typeof ren!='undefined'&&ren.copyTextureToTexture;
  if(!part){for(const X of [TX0,TX1,TX2,TX3]){X.needsUpdate=true;X.__up=true}dirty.up.length=0;dirty.full=false;return}
  const seen=new Set();
  for(const [F,ti,tj] of dirty.up.splice(0)){const key=F.s+':'+ti+':'+tj;if(seen.has(key))continue;seen.add(key);
   const x0=ti<0?0:ti*TS,z0=tj<0?0:tj*TS,w=ti<0?F.nx:Math.min(TS,F.nx-x0),h=tj<0?F.nz:Math.min(TS,F.nz-z0);
   for(let k=0;k<F.nl;k++){const sx=F.sl[k][0]+x0,sy=F.sl[k][1]+z0;
    for(const [D,X] of [[D0,TX0],[D1,TX1],[D2,TX2],[D3,TX3]]){const sk=w+'x'+h;let st=STG.get(sk);if(!st){st=new T.DataTexture(new Uint8Array(w*h*4),w,h,T.RGBAFormat,T.UnsignedByteType);STG.set(sk,st)}const b=st.image.data;
     for(let r=0;r<h;r++)b.set(D.subarray(((sy+r)*AW+sx)*4,((sy+r)*AW+sx+w)*4),r*w*4);ren.copyTextureToTexture({x:sx,y:sy},st,X)}}}}
 // ---- build at load
 const dtex=(a,w,h,f,lin)=>{const t=new T.DataTexture(a,w,h,T.RGBAFormat,f?T.FloatType:T.UnsignedByteType);t.minFilter=t.magFilter=lin?T.LinearFilter:T.NearestFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;return t};
 const rows=n=>Math.max(1,Math.ceil(n/TW));
 // the lens faces built as boxes that no fixture registered (the base's troffers, light troughs, diffusers): sources of their own on their circuit -- a
 // bottom face shines down, P from its area (a 2' x 4' troffer's lens, 6.6 sq ft: P 14); a long one in pieces of 6' at most
 function autoSources(){const KA=2.1,seen=FIX.filter(f=>f.cid).map(f=>[f.x,f.y,f.z,f.cid]);
  for(const e of W.EMIT){const H=layers.find(F=>F.auto&&e.cx>=F.box[0]&&e.cx<F.box[2]&&e.cz>=F.box[1]&&e.cz<F.box[3]&&e.y0>=F.Y-1&&e.y0<F.Y+F.H);if(!H)continue;
   if(seen.some(q=>q[3]==e.cid&&Math.abs(q[0]-e.cx)<Math.max(1,e.w/2)&&Math.abs(q[2]-e.cz)<Math.max(1,e.d/2)&&Math.abs(q[1]-e.y0)<1.2))continue;
   const lw=Math.max(e.w,e.d),sw=Math.min(e.w,e.d),n=Math.max(1,Math.ceil(lw/6)),seg=lw/n,c=Math.cos(e.ry),s_=Math.sin(e.ry),alongX=e.w>=e.d,ux=alongX?c:s_,uz=alongX?-s_:c;
   const axis=Math.abs(ux)>.999?'x':Math.abs(uz)>.999?'z':null,down=e.f=='b',y=down?e.y0-.05:e.f=='t'?e.y1+.05:(e.y0+e.y1)/2;
   for(let i=0;i<n;i++){const t=-lw/2+(i+.5)*seg;FIX.push({x:e.cx+ux*t,y,z:e.cz+uz*t,P:KA*sw*seg,len:axis?seg:0,o:axis||undefined,omni:!down&&e.f!='t'?true:undefined,en:e.f=='t'?[0,1,0]:undefined,cid:e.cid,auto:1})}}}
 // (round 074b) the places built outside the floors that register their own layers: the walkways of the MERs at 41, 75 and 108 (their perimeter band,
 // lit by the sky through the louvers), the crown's 110 and its roof (lit by the sky through the louvers and the floor's openings), 84 over the top
 // built floor (its stairs' top landings and their lights; its glass)
 function extraLayers(){const has=Y=>layers.some(L=>Math.abs(L.Y-Y)<.1);
  for(const f of [41,75,108]){const Y=FY(f),H=f==108?FY(110)-Y:FY(f+2)-Y;if(!has(Y))layer({name:'MER '+f+' walkway',Y,H,box:[-106,-106,106,106],nl:7,top:H-1.2,sky:true,ring:7})}
  if(!has(FY(110)))layer({name:'crown (110)',Y:FY(110),H:SH(110),box:[-106,-106,106,106],nl:7,top:SH(110)-1,sky:true,cut:(x,y,z)=>y>CROWN.roofY(x,z)-.6});   /* (round 075, cut: on the roof is out of doors -- as the shader's uRoofY) */
  const t=Math.max(...BUILT)+1;if(!has(FY(t)))layer({name:'floor '+t,Y:FY(t),box:[-104,-104,104,104],inPlan:true,nl:5,win:!!WIN(t)})}
 function build(){if(built)return;built=true;const t0=performance.now();extraLayers();autoSources();
  if(layers.length>MAXL)layers.length=MAXL;
  layers.forEach((F,s)=>{F.s=s;F.x1=F.box[2];F.z1=F.box[3];F.x0=F.box[0];F.z0=F.box[1];F.nx=Math.round((F.x1-F.x0)/F.pc);F.nz=Math.round((F.z1-F.z0)/F.pc);F.x1=F.x0+F.nx*F.pc;F.z1=F.z0+F.nz*F.pc;
   const fx=FIX.filter(f=>!(f.cid||'').startsWith('flash:')&&f.y>F.Y&&f.y<F.Y+F.H&&f.x>F.x0&&f.x<F.x1&&f.z>F.z0&&f.z<F.z1);
   F.dm=F.dropR.length?F.drop:0;const hs=fx.map(f=>f.y-F.Y).filter(h=>h<F.H-.6).sort((a,b)=>a-b);
   F.top=F.top||Math.min(F.H-1,Math.max(8,hs.length?hs[Math.floor(hs.length*.8)]:CEIL))-.3;F.yLo=F.Y-F.dm+.3;F.dy=(F.Y+F.top-F.yLo)/(F.nl-1);F.ob0=F.Y-F.dm-.6;F.ob1=F.Y+F.H+.05;   // (light travels up to the slab over it: the walls that reach it stop it, the ceiling's fixtures shine down)
   F.ox=F.x0-3;F.oz=F.z0-3;F.onx=Math.ceil((F.x1-F.x0+6)/OC);F.onz=Math.ceil((F.z1-F.z0+6)/OC);F.cnx=Math.ceil(F.onx*OC/CG);F.cnz=Math.ceil(F.onz*OC/CG);F.cny=Math.ceil((F.ob1-F.ob0)/CG)+1;F.R=null;F.doors=[];
   F.nti=Math.ceil(F.nx/TS);F.ntj=Math.ceil(F.nz/TS);F.fl=new Uint8Array(F.nx*F.nz*F.nl);F.L=[]});
  // the atlas: each layer's levels as slices, packed left to right in rows of AW
  {let x=0,y=0,rh=0;for(const F of layers){F.sl=[];for(let k=0;k<F.nl;k++){if(x+F.nx>AW){x=0;y+=rh;rh=0}F.sl.push([x,y]);x+=F.nx;rh=Math.max(rh,F.nz)}}AH=y+rh;
   D0=new Uint8Array(AW*AH*4);D1=new Uint8Array(AW*AH*4);D2=new Uint8Array(AW*AH*4);D3=new Uint8Array(AW*AH*4)}
  lights();for(const L of LT)if(!L.w)L.on=liveF(L);
  // (a light's shadow map is traced when the first layer it can reach comes up in the work: at load, those that can reach the layer you start in)
  for(const F of layers){dirty.bounce.add(F.s);for(let tj=0;tj<F.ntj;tj++)for(let ti=0;ti<F.nti;ti++)dirty.tiles.add(tkey(F,ti,tj))}
  TX0=dtex(D0,AW,AH);TX1=dtex(D1,AW,AH);TX2=dtex(D2,AW,AH);TX3=dtex(D3,AW,AH);LU.tV0.value=TX0;LU.tV1.value=TX1;LU.tV2.value=TX2;LU.tV3.value=TX3;LU.uVA.value.set(AW,AH);
  {const S=new Float32Array(MAXL*64*4);layers.forEach((F,s)=>F.sl.forEach((q,k)=>{S[(s*64+k)*4]=q[0];S[(s*64+k)*4+1]=q[1]}));TSL=dtex(S,MAXL*64,1,1);LU.tSlc.value=TSL}
  layers.forEach((F,s)=>{LU.uLB.value[s].set(F.x0,F.z0,F.x1,F.z1);LU.uLY.value[s].set(F.Y,F.H,F.drop,F.yLo);LU.uLP.value[s].set(F.pc,F.nx,F.nz,F.nl);LU.uLD.value[s].set(F.dy,F.sky?1:0,F.ring,0);
   for(let k=0;k<2;k++){const r=F.dropR[k]||[0,0,0,0];LU.uFloorDR.value[s*2+k].set(r[0],r[1],r[2],r[3])}});
  LU.uNF.value=layers.length;LU.uExpo.value=EXPO;LU.uFloorL.value=FLOOR;LU.uRoofY.value=FY(110)+9;LU.uLvY.value=[41,75,108].flatMap(f=>[FY(f)-.1,LOUV(f)[1]+.3]);LU.uCrownY.value=FY(107)+13;LU.uR110.value.set(FY(110)-.05,CROWN_TOP()-1.17,CROWN.YLO-.95,CROWN.PIN);
  flashTables();dirty.full=true;startPool();buildMs=performance.now()-t0}
 // at load: the layer the player starts in, before the first frame -- with workers the page waits for them (a promise); without, here
 let WAIT=null,ONLY=null;
 function bakeAll(){build();const t0=performance.now(),me=typeof P!='undefined'?layerAt(P.x,P.y+2,P.z,0):null;
  const doneMe=()=>!me||(!pendOf(me).length&&!me.inf&&!dirty.bounce.has(me.s)&&!me.boJob&&!me.skJob);
  const finish=()=>{WAIT=null;ONLY=null;buildMs+=performance.now()-t0;dirty.full=true;upload()};
  if(POOL.length<2){   /* (no workers, or one: the layer you start in is done here sooner; a single worker takes the rest) */if(me){const keep=[...dirty.tiles].filter(t=>Math.floor(t/100000)!=me.s),kb=[...dirty.bounce].filter(s=>s!=me.s);for(const t of keep)dirty.tiles.delete(t);for(const b of kb)dirty.bounce.delete(b);
    workHere(1e9,t0);for(const t of keep)dirty.tiles.add(t);for(const b of kb)dirty.bounce.add(b)}else workHere(1e9,t0);finish();return Promise.resolve()}
  ONLY=me;return new Promise(res=>{let late=null;const chk=()=>{if(doneMe()){clearTimeout(late);finish();res()}};WAIT=chk;late=setTimeout(()=>{stopPool();settle();finish();res()},20000);pump();chk()})}
 // ---- the strobes / car lights: per pixel, by plan cell (6 ft) lists per layer, unshadowed
 let FE=[];
 function flashTables(){const NS=Math.max(1,layers.length);CID=new Map([['',0]]);FE=[];
  for(const f of FL){const F=layerAt(f.x,f.y-.5,f.z,0);if(!F)continue;const h=(f.len||0)/2,c=f.cid;if(!CID.has(c))CID.set(c,CID.size);const en=f.omni?[0,0,0]:f.en||[0,-1,0];
   FE.push({x:f.x,y:f.y,z:f.z,P:f.P,a:[f.o=='x'?h:0,0,f.o=='z'?h:0],lh:h,b:f.omni?0:(f.b||0),m:f.m||1,en,col:f.col||WARM,ci:CID.get(c),s:F.s})}
  const L=new Float32Array(TW*rows(FE.length*4)*4);FE.forEach((e,i)=>L.set([e.x,e.y,e.z,e.P,e.a[0],e.a[1],e.a[2],e.m+Math.min(.999,e.b),e.col[0],e.col[1],e.col[2],e.ci,e.en[0],e.en[1],e.en[2],0],i*16));
  const lists=[...Array(NS*CW*CW)].map(()=>[]);FE.forEach((e,i)=>{const R=Math.sqrt(e.P*+LIT_DEF.RANGE)+e.lh;for(let cz=0;cz<CW;cz++)for(let cx=0;cx<CW;cx++){const x0=CX0+cx*CS,z0=CX0+cz*CS,dx=Math.max(x0-e.x,0,e.x-x0-CS),dz=Math.max(z0-e.z,0,e.z-z0-CS);if(dx*dx+dz*dz<R*R)lists[(e.s*CW+cz)*CW+cx].push(i)}});
  const cells=new Float32Array(TW*rows(NS*CW*CW)*4),idx=[];lists.forEach((l,k)=>{cells[k*4]=idx.length;cells[k*4+1]=Math.min(MAXC,l.length);if(l.length){cstat.n++;cstat.sum+=Math.min(MAXC,l.length);cstat.max=Math.max(cstat.max,l.length)}for(const i of l.slice(0,MAXC))idx.push(i)});
  const I=new Float32Array(TW*rows(idx.length)*4);idx.forEach((li,i)=>{I[i*4]=li});circ=new Float32Array(TW*rows(CID.size)*4);for(const [c,i] of CID)circ[i*4]=live(c)?1:0;
  LU.tLight.value=dtex(L,TW,rows(FE.length*4),1);LU.tCell.value=dtex(cells,TW,rows(NS*CW*CW),1);LU.tIdx.value=dtex(I,TW,rows(idx.length),1);LU.tCirc.value=dtex(circ,TW,rows(CID.size),1);
  LU.uCell.value.set(CX0,CS,CW,TW);LU.uTex.value.set(TW,rows(FE.length*4),TW,rows(CID.size));LU.uTex2.value.set(TW,rows(idx.length),0,rows(NS*CW*CW))}
 function flash(c,on){if(!!FLASH.get(c)==on)return;FLASH.set(c,on);if(!CID)return;const i=CID.get(c);if(i==null)return;circ[i*4]=on?1:0;LU.tCirc.value.needsUpdate=true}
 // ---- a breaker: the tiles its fixtures reach re-lit, their layers' electric bounce re-solved (over the next frames: a breaker never stalls the frame)
 function circuits(){if(!built)return;let ch=false;
  for(const L of LT){if(L.w)continue;const on=liveF(L);if(on==L.on)continue;L.on=on;if(!L.placed)continue;queueLight(L);dirty.bounce.add(L.F.s);for(const e of L.sh_||[])dirty.bounce.add(e.F.s);ch=true}
  if(ch)work(8)}
 // ---- doors: a leaf that shuts (or opens) changes what the lights round it reach -- the lights that reach it re-traced (a few a frame), the tiles round it
 //      re-lit; the bounce is left as it is
 function doorsOf(F,init){if(!F.R)return false;let ch=false;for(const q of F.doors){const shut=q.d.ang<.12;if(shut===q.shut)continue;q.shut=shut;const c=q.cells,n=F.onx*F.onz;
   for(let i=0;i<c.length;i+=3){if(shut){F.od[c[i]]=Math.min(F.od[c[i]],c[i+1]);F.od[c[i]+n]=Math.max(F.od[c[i]+n],c[i+2])}else{F.od[c[i]]=65535;F.od[c[i]+n]=0}}
   if(!shut)for(const r of F.doors)if(r!==q&&r.shut)for(let i=0;i<r.cells.length;i+=3){const k=r.cells[i];F.od[k]=Math.min(F.od[k],r.cells[i+1]);F.od[k+n]=Math.max(F.od[k+n],r.cells[i+2])}
   if(init)continue;ch=true;const dx=q.d.cx,dz=q.d.cz;
   const dy_=q.d.y0+3.5;for(const L of LT){if(!L.placed||!L.sm)continue;if(dx<L.reach[0]-1||dx>L.reach[2]+1||dz<L.reach[1]-1||dz>L.reach[3]+1||dy_<L.reach[4]-4||dy_>L.reach[5]+4)continue;
    {const vx=dx-L.x,vy=dy_-L.y,vz=dz-L.z,r=Math.hypot(vx,vy,vz);if(r>L.R+2)continue;if(r>2&&vis(L.sm,vx/r,vy/r,vz/r,r-1.6)<=0)continue}   /* (only the lights that reach the door: those behind a wall are not re-traced) */
    if(!L.stale){L.stale=true;STALE.push(L)}}
   for(const G of layers){if(G.Y-G.drop-1>dy_+20||G.Y+G.H<dy_-20)continue;const r=40;for(let tj=Math.max(0,Math.floor((dz-r-G.z0)/(TS*G.pc)));tj<=Math.min(G.ntj-1,Math.floor((dz+r-G.z0)/(TS*G.pc)));tj++)
    for(let ti=Math.max(0,Math.floor((dx-r-G.x0)/(TS*G.pc)));ti<=Math.min(G.nti-1,Math.floor((dx+r-G.x0)/(TS*G.pc)));ti++)dirty.tiles.add(tkey(G,ti,tj))}}
  if(ch){const H=HOLD.get(F.s);if(H)for(const w of H)w.postMessage({t:'od',s:F.s,od:F.od})}return ch}
 function doors(){if(!built)return;for(const F of layers)doorsOf(F,false);if(dirty.tiles.size||dirty.bounce.size||STALE.length)work(8);else if(dirty.up.length)upload()}
 // ---- the light at a point, as the shader reads it (n = null: arriving from every direction -- the eye)
 let DAYK=1,DUSTK=1;const setDay=k=>{DAYK=k;LU.uDay.value=k*DUSTK};   /* (round 077) DUSTK: the daylight dimmed by the collapses' cloud */
 const dust=k=>{if(Math.abs(k-DUSTK)<1e-4)return;DUSTK=k;LU.uDay.value=DAYK*DUSTK};
 const day=(x,z,nx,nz)=>{const ax=WH-Math.abs(x),az=WH-Math.abs(z),ac=(K-Math.abs(x)-Math.abs(z))/Math.SQRT2,dF=Math.max(0,Math.min(ax,az,ac));
  const w=ax<=az&&ax<=ac?[Math.sign(x),0]:az<=ac?[0,Math.sign(z)]:[Math.sign(x)*Math.SQRT1_2,Math.sign(z)*Math.SQRT1_2];
  return(.22*Math.exp(-dF/10)+.07*Math.exp(-dF/35)+.025)*(nx==null?1:.6+.4*Math.max(0,nx*w[0]+nz*w[1]))};
 const sky=(nx,ny,nz)=>{const v=nx==null?.9:.78+.22*Math.max(0,nx*SUN[0]+ny*SUN[1]+nz*SUN[2])+.08*Math.max(0,ny);return[v,v,v]};
 const in110=(x,y,z)=>y>FY(110)-.05&&((y<CROWN_TOP()-.97&&Math.max(Math.abs(x),Math.abs(z))<WH+.62)||(y<CROWN.YLO-.95&&Math.max(Math.abs(x),Math.abs(z))<WH+CROWN.PIN+.1));
 const belowPlaza=(x,y,z)=>y<29.7&&Math.max(Math.abs(x),Math.abs(z))<WH+25&&(x>-20||(x>-52&&z<0&&y<17.3&&-z<WH+15.5));
 const outdoors=(x,y,z)=>!in110(x,y,z)&&!belowPlaza(x,y,z)&&(Math.max(Math.abs(x),Math.abs(z))>WH+.62||Math.abs(x)+Math.abs(z)>K+SILLF+.1||y>FY(110)+9||(y>FY(107)+13&&(Math.max(Math.abs(x),Math.abs(z))>WH-4.6||Math.abs(x)+Math.abs(z)>K-6.2)));
 function probe(F,x,y,z,nx,ny,nz){const om=nx==null,sx=x+(om?0:nx*VOFF),sy=y+(om?0:ny*VOFF),sz=z+(om?0:nz*VOFF),pc=F.pc;
  const cx=(sx-F.x0)/pc-.5,cz=(sz-F.z0)/pc-.5,i0=Math.floor(cx),j0=Math.floor(cz),fx=cx-i0,fz=cz-j0,ax=fx>=.5?1:0,az=fz>=.5?1:0;
  const ly=Math.max(0,Math.min(F.nl-1,(sy-F.yLo)/F.dy)),l0=Math.min(Math.floor(ly),F.nl-2),fl=ly-l0,C=new Float32Array(14);let ws=0;
  const cl=(v,n)=>Math.min(n-1,Math.max(0,v));
  for(let li=0;li<2;li++){const lay=l0+li,wl=li?fl:1-fl,fa=D3[aidx(F,cl(i0+ax,F.nx),cl(j0+az,F.nz),lay)];
   for(let q=0;q<4;q++){const ox=q&1,oz=q>>1,i=cl(i0+ox,F.nx),j=cl(j0+oz,F.nz),o=aidx(F,i,j,lay),fc=D3[o];
    let w=(ox?fx:1-fx)*(oz?fz:1-fz)*wl*(fc&1?1:.001);const dx=ox-ax,dz=oz-az;
    if(fa&1){if(dx>0&&!(fa&2))w*=.001;if(dx<0&&!(fa&4))w*=.001;if(dz>0&&!(fa&8))w*=.001;if(dz<0&&!(fa&16))w*=.001}
    if(w<=0)continue;const v=[D0[o],D0[o+1],D0[o+2],D0[o+3],D1[o],D1[o+1],D1[o+2],D1[o+3],D2[o],D2[o+1],D2[o+2],D2[o+3],D3[o+1],D3[o+2]];for(let t=0;t<14;t++)C[t]+=w*dec(v[t]);ws+=w}}
  if(ws<.01){C.fill(0);ws=0;for(let li=0;li<2;li++){const lay=l0+li,wl=li?fl:1-fl;for(let r=1;r<=3&&ws<.01;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){   // (inside a solid: the nearest probes that are not)
     const o=aidx(F,cl(i0+di,F.nx),cl(j0+dj,F.nz),lay);if(!(D3[o]&1))continue;const v=[D0[o],D0[o+1],D0[o+2],D0[o+3],D1[o],D1[o+1],D1[o+2],D1[o+3],D2[o],D2[o+1],D2[o+2],D2[o+3],D3[o+1],D3[o+2]];
     for(let t=0;t<14;t++)C[t]+=wl*dec(v[t]);ws+=wl}}}
  if(ws>0)for(let t=0;t<14;t++)C[t]/=ws;
  const cube=b=>om?(C[b]+C[b+1]+C[b+2]+C[b+3]+C[b+4]+C[b+5])/6:(nx*nx*(nx>0?C[b]:C[b+1])+ny*ny*(ny>0?C[b+2]:C[b+3])+nz*nz*(nz>0?C[b+4]:C[b+5]));
  const e=cube(0)+C[12],d=(cube(6)+C[13])*DAYK;PARTS=[cube(0),C[12],cube(6),C[13]];let r=[e*WARM[0]+d*DAY[0],e*WARM[1]+d*DAY[1],e*WARM[2]+d*DAY[2]];
  if(F.sky){const eb=Math.min(x-F.x0,F.x1-x,z-F.z0,F.z1-z);if(eb<8&&outdoors(x,y,z)){const k=Math.max(0,eb)/8,s=(om?sky(null):sky(nx,ny,nz)).map(v=>v*DAYK);r=r.map((v,i)=>v*k+s[i]*(1-k))}}   // (at a sky layer's edge outdoors: into the open sky beyond it)
  return r}
 let PARTS=null;
 function lampF(e,x,y,z,n){const aa=e.lh*e.lh;let px_=e.x,pz_=e.z;if(aa>0){const t=Math.max(-1,Math.min(1,((x-e.x)*e.a[0]+(z-e.z)*e.a[2])/aa));px_+=e.a[0]*t;pz_+=e.a[2]*t}
  const dx=px_-x,dy=e.y-y,dz=pz_-z,d2=dx*dx+dy*dy+dz*dz,R2=e.P*+LIT_DEF.RANGE;if(d2>=R2)return 0;const d=Math.sqrt(d2)||1e-4,lx=dx/d,ly=dy/d,lz=dz/d;
  const cr=n?n[0]*lx+n[1]*ly+n[2]*lz:1;if(cr<=0)return 0;const ce=e.en[0]||e.en[1]||e.en[2]?e.b+(1-e.b)*Math.pow(Math.max(0,-(lx*e.en[0]+ly*e.en[1]+lz*e.en[2])),e.m):1;
  const g=e.lh>0?(d/e.lh)*Math.atan(e.lh/Math.max(d,1e-3)):1,q=1-(d2/R2)**2;return e.P*ce*cr*g*q*q/(d2+CORE2)}
 function at0(x,y,z,nx,ny,nz){const om=nx==null,F=layerAt(x,y,z,om?0:ny);
  if(!F){if(outdoors(x,y,z))return(om?sky(null):sky(nx,ny,nz)).map(v=>v*DAYK);if(belowPlaza(x,y,z)){const v=tm(.04);return[v,v,v]}const v=tm(day(x,z,om?null:nx,om?null:nz))*DAYK;return[v,v,v]}
  const v=probe(F,x,y,z,nx,ny,nz);
  for(const e of FE){if(e.s!=F.s||!circ[e.ci*4])continue;const k=lampF(e,x,y,z,om?null:[nx,ny,nz]);v[0]+=k*e.col[0];v[1]+=k*e.col[1];v[2]+=k*e.col[2]}
  return v.map(tm)}
 function at(x,y,z,nx,ny,nz){if(!built)build();settle();return at0(x,y,z,nx,ny,nz)}
 // eye adjustment: follow the light where the player stands
 let tick=0;
 const EH=[0,0,0];   // (round 077) the light where the eye is: the haze and dust are lit by it
 function eye(dt){tick-=dt;if(tick>0||!built)return;tick=.25;const c=at0(P.x,P.y+5,P.z,null);EH[0]=c[0];EH[1]=c[1];EH[2]=c[2];const E=(c[0]+c[1]+c[2])/3,want=Math.max(1,Math.min(EYE_MAX,.35/(E+.02))),g=LU.uEye.value;LU.uEye.value=g+(want-g)*.3}
 // sound: the room a point is in (floor slot * 256 + zone)
 function soundZone(x,y,z){const F=zfloorAt(y,0,x,z);if(!F)return 0;const zn=near(F,x,z);return zn?zfl.indexOf(F)*256+zn:0}
 // QA: every zone of every floor {Y, zn, area, flux (its fixtures' power), win (daylit)}
 const zoneStats=()=>{if(!built)build();const out=[];for(const F of zfl){const fx=new Float32Array(F.area.length);for(const L of LT)if(L.zf===F&&!L.w&&L.P>1)fx[L.zn]+=L.P;
  for(let z=1;z<F.area.length;z++)if(F.area[z]>0)out.push({Y:F.Y,zn:z,area:F.area[z],flux:fx[z],win:F.win.has(z)})}return out};
 const zonePt=(x,y,z,strict)=>{const F=zfloorAt(y,0,x,z);return F?(strict?cell0(F,x,z):near(F,x,z)):0};
 return{_dbg:()=>({full:()=>{dirty.full=true;upload()},LT,floors:layers,layers,occAt,free,shadow:(F,L)=>shadow(F,L),vis,D0,D1,D2,D3,aidx,dec,layerAt,march:K0.march,pool:()=>POOL?POOL.length:-1,pending:()=>dirty.tiles.size,bench:(s,ti,tj)=>new Promise(res=>{const F=layers[s];occupancy(F);skyHere(F);placeFor(F);flushRecs();const Ls=tileLs(F,ti,tj),t0=performance.now();K0.tile(F,ti,tj,Ls);const tm_=performance.now()-t0;
   if(!POOL||!POOL.length)return res({main:tm_});const w=POOL[0];hand(w,F);sendSky(F);const t1=performance.now(),old=w.onmessage;w.onmessage=e=>{if(e.data.t=='tile'&&e.data.v==-7){w.onmessage=old;res({main:tm_,worker:performance.now()-t1,inWorker:e.data.ms,n:Ls.length})}else old(e)};w.postMessage({t:'tile',s,ti,tj,v:-7,ids:Ls.map(L=>L.id)})}),errs:()=>ERRS,sched:()=>({busy:POOL?POOL.map(w=>w.busy+'/'+[...w.has].join('.')):[],inf:INF.size,stale:STALE.length,recq:RECQ.size,L:layers.map(F=>F.name+' p'+pendOf(F).length+' i'+(F.inf||0)+(F.lit?' lit':'')+(F.sky?(F.skReady?' sk':F.skJob?' skJob'+F.skJob.left:' noSk'):'')+(F.boJob?' bo':'')+(dirty.bounce.has(F.s)?' needB':''))})}),parts:(...a)=>{at(...a);return PARTS&&PARTS.map(v=>+v.toFixed(3))},
  floorsInfo:()=>layers.map(F=>({Y:F.Y,name:F.name,dm:F.dm,top:F.top,dy:F.dy,nl:F.nl,doors:F.doors?F.doors.length:0,L:F.L?F.L.length:0})),setDay,dust,zones,layer,at,bakeAll,eye,circuits,dead:(list,on)=>{let ch=false;for(const f of list)if(!!f.dead!=on){f.dead=on;ch=true}if(ch)circuits()},here:()=>EH,flash,soundZone,doors,zoneStats,zonePt,settle,
  stats:()=>({nadd:K0.nadd(),workers:POOL?POOL.length:0,prof:Object.fromEntries(Object.entries(PROF).map(([k,v])=>[k,Math.round(v)])),ms:Math.round(buildMs),layers:layers.length,probes:layers.reduce((a,F)=>a+F.nx*F.nz*F.nl,0),atlas:[AW,AH],fixtures:LT.filter(L=>!L.w).length,windows:LT.filter(L=>L.w).length,strobes:FE.length,circuits:CID?CID.size:0,cells:cstat.n,meanList:+(cstat.sum/Math.max(1,cstat.n)).toFixed(1),maxList:cstat.max})}})();
