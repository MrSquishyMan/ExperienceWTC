// ---------------------------------------------------------------------------------------------------------------
// POWER: circuits, panels with working breakers, light lenses and exit signs that follow their circuit, and the "use"
// targets (anything the crosshair can operate besides doors).
//   POWER.add(id, label, parent)  a circuit fed from parent (a panel main or another breaker); live = on all the way up
//   POWER.lens(id) / POWER.sign(id, arrow)   materials that dim when the circuit is dead
//   POWER.toggle(id)  flips a breaker: lenses, signs and the light all change at once
// panel(o): a surface cabinet on a wall face with a hinged door, a dead-front with the main at the top and the branch breakers
// below, a printed directory on the dead-front.  E on the door opens / closes it; E on a breaker flips it.
// ---------------------------------------------------------------------------------------------------------------
const INTER=[];                                   // {p:Vector3, r, label(), use(), ok(), n (optional: the way it faces; seen from behind or edge-on it is not picked)}
const nOf=g=>{g.updateMatrixWorld(true);const e=g.matrixWorld.elements;return new T.Vector3(e[8],e[9],e[10]).normalize()};   // a group's +z in the world
function pickTarget(){const o=cam.position,cp=Math.cos(P.pit),d=[-Math.sin(P.yaw)*cp,Math.sin(P.pit),-Math.cos(P.yaw)*cp];let best=null,bt=1e9;
 for(const it of INTER){if(it.ok&&!it.ok())continue;const v=[it.p.x-o.x,it.p.y-o.y,it.p.z-o.z],t=v[0]*d[0]+v[1]*d[1]+v[2]*d[2];if(t<.2||t>(it.far||4.5)||t>=bt)continue;
  const q=Math.hypot(v[0]-t*d[0],v[1]-t*d[1],v[2]-t*d[2]);if(q>=it.r)continue;if(it.n&&d[0]*it.n.x+d[1]*it.n.y+d[2]*it.n.z>-.25)continue;bt=t;best=it}return best}
// the largest font size (down from px) at which txt fits in maxW
function fitFont(c,txt,px,weight,maxW){let s=px;c.font=weight+' '+s+'px Arial';while(s>8&&c.measureText(txt).width>maxW){s--;c.font=weight+' '+s+'px Arial'}}
const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t};
const POWER=(()=>{const C={},mats=[];
 const add=(id,label,parent,y)=>{C[id]={id,label,parent,on:true,y:y!=null?y:(parent&&C[parent]?C[parent].y:null)};return id};   // y = the slab of the floor it serves
 let MAINS=true;   /* (round 077) the supply into the tower: cut at 9:59 (2 WTC's fall took out the PDC) -- every circuit dead, battery units on their batteries */
 const fed=id=>{if(!MAINS)return false;let c=C[id];while(c){if(!c.on)return false;c=C[c.parent]}return !!id};
 // a circuit with a battery (the exit signs' own units): lit off the battery while the supply is off, until it runs flat (2 h);
 // recharged slowly (24 h to full) once the supply is back.  Every battery runs on the game clock (dt = the clock's own step, a
 // drag of the clock included -- the user: scroll the clock to run them out); dragged back, it runs the other way
 const live=id=>fed(id)||!!(C[id]&&C[id].batt&&C[id].batt.left>0);
 const battery=(id,s)=>{C[id].batt={left:s,full:s}};
 function step(dt){if(!dt)return;for(const id in C){const b=C[id].batt;if(!b)continue;const was=b.left>0;
  const ch=fed(id)?dt*b.full/86400:-dt;b.left=Math.max(0,Math.min(b.full,b.left+ch));
  if(was!=(b.left>0)){refresh();LIGHT.circuits()}}}
 const hooks=[];   /* (round 071) called on every refresh: fixtures drawn in one vertex-coloured mesh follow their circuits there */
 let FLK=1;   /* (round 076) the supply's flicker when the aircraft hit: 0..1 on everything fed from the mains (a circuit on its battery alone is not touched) -- 34_day.js */
 const refresh=()=>{for(const m of mats){const id=m.userData.cid,on=live(id);m.color.copy(m.userData.base).multiplyScalar(on?(fed(id)?m.userData.dim+(1-m.userData.dim)*FLK:1):m.userData.dim)}for(const h of hooks)h()};
 const flicker=k=>{if(k===FLK)return;FLK=k;LU.uPow.value=k;refresh()};
 const lens=(id,col,v)=>{const k='lens:'+id+(v?':'+v:'');if(!MAT[k]){mat(k,col!=null?col:0xfffaf0,null,4,{vertexColors:false});MAT[k].userData.cid=id;MAT[k].userData.dim=.32;mats.push(MAT[k])}return MAT[k]};   /* (round 074: col / v -- a second tint of the same circuit's lens: the chandeliers' warmer prisms) */
 // exit sign legend: red EXIT (+ chevron: -1 left, +1 right, 0 none) on a clear layer laid over the matte white face; it is the
 // part that glows, dimming when its circuit is dead
 const signTex={};const sign=(id,arrow)=>{const k='exit:'+id+':'+arrow;if(MAT[k])return MAT[k];
  if(!signTex[arrow])signTex[arrow]=canvasTex(256,150,(g,w,h)=>{g.fillStyle='#ff2a22';g.font='bold 74px Helvetica,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('EXIT',w/2,h/2+4);
   if(arrow){g.beginPath();const x=arrow>0?w-18:18,s=arrow>0?1:-1;g.moveTo(x,h/2);g.lineTo(x-s*26,h/2-30);g.lineTo(x-s*26,h/2-16);g.lineTo(x-s*12,h/2);g.lineTo(x-s*26,h/2+16);g.lineTo(x-s*26,h/2+30);g.closePath();g.fill()}});
  MAT[k]=Object.assign(new T.MeshBasicMaterial({map:signTex[arrow],transparent:true,alphaTest:.35}),{userData:{u:4,key:k,base:new T.Color(0xffffff),cid:id,dim:.25}});mats.push(MAT[k]);return MAT[k]};
 const toggle=id=>{C[id].on=!C[id].on;refresh();LIGHT.circuits()};
 return{C,add,live,fed,battery,step,lens,sign,toggle,refresh,hooks,flicker,mains:on=>{if(on===MAINS)return;MAINS=on;refresh()},mainsOn:()=>MAINS}})();

// which circuit feeds a light (E-A-113 panel schedules 77-92, E-A-115, E-A-96, E-A-118; 24_electric.js): the core's fluorescents on the
// south closet's lighting panel L82S (CORE LTG, through its relay); the tenant lighting on its half's lighting panel (L82N / L82S);
// the elevator lobby's incandescent downlights on R82S (ELEV LOBBY LTG, through the 30A relay in closet C); the FE / FB-E fixtures
// and the closets' bare bulbs on the emergency panel of the floor's group (ERP-C CORE LTG & RECEPTS).  kind: the fixture kind
// (FE, FC, R ...); blank: no tenant fit-out
const ERPC_OF=f=>f<=80?78:82;                                                    // the floor carrying a floor's ERP-C (the user: on 78 and 82): 78A 77-80, 82A 81-84
const SVC_RM=[-14.2,7.0,-4.03,23.5];                                             // the service room (freight lobby)
const LTG=(f,x,z,k,blank)=>{const h=z<0?'N':'S';
 if(k=='FE'||k=='R')return 'emltg'+f;
 if(k=='FC'||(x>=SVC_RM[0]&&x<=SVC_RM[2]&&z>=SVC_RM[1]&&z<=SVC_RM[3]))return 'svc'+f;
 return blank||(Math.abs(x)<=XC&&Math.abs(z)<=43.65)?'core'+f:'ten'+h+f};
// a box mesh in a group's local frame (+x = the viewer's right, +y up, +z out of the wall)
const lbox=(g,w,h,d,x,y,z,m)=>{const k=new T.Mesh(new T.BoxGeometry(w,h,d),m);k.position.set(x,y,z);g.add(k);return k};
// a printed face laid on a plate: a plane (no edges of its own standing on the plate -- round 072b: a 1/20" box's edges read as one surface with the plate on the screen audit)
const ldecal=(g,w,h,x,y,z,m)=>{const k=new T.Mesh(new T.PlaneGeometry(w,h),m);k.position.set(x,y,z);g.add(k);return k};
// o: {x, z (wall face), n:[nx,nz] (out of the wall), y (bottom), w, h, name, main:{id,label}, br:[{id,label}]}
// The cabinet is a tub with a trim ring; the dead-front sits back in it (handles inside the ring) and the door closes flush
// with the cabinet's front edge.
function panel(o){const ry=Math.atan2(o.n[0],o.n[1]),D=.5,TR=.18,DT=.04,W_=o.w,H_=o.h,F=MAT.panelGray,ze=D-TR;   // ze = dead-front plane
 const g=new T.Group();g.position.set(o.x,o.y,o.z);g.rotation.y=ry;scn.add(g);
 W.addPhys(o.x+o.n[0]*D/2,o.z+o.n[1]*D/2,W_/2,D/2,ry,o.y,o.y+H_,'panel');
 const sg=new T.Group();g.add(sg);                                                                      // the fixed parts (merged per material)
 lbox(sg,W_,H_,ze,0,H_/2,ze/2,F);                                                                       // tub
 const rg=.07,rd=TR-DT;for(const [w,h,x,y] of [[W_,rg,0,H_-rg/2],[W_,rg,0,rg/2],[rg,H_-2*rg,-W_/2+rg/2,H_/2],[rg,H_-2*rg,W_/2-rg/2,H_/2]])lbox(sg,w,h,rd,x,y,ze+rd/2,F);   // trim ring
 // the interior as a Square D panelboard (the user's reference): the main on top, then the branch breakers two across, packed one
 // space (1") apart -- odd numbers on the left, even on the right, handles toward the middle (ON) -- the unused spaces closed with
 // knock-out filler plates; the circuit numbers stamped beside each space.  The directory (number + circuit) on the inside of the door
 const P=.085,NS=Math.max(12,Math.ceil(o.br.length/2)*2+4),rows=NS/2,BW=.36,GX=.215,yTop=Math.min(H_-.75,H_/2+(.45+rows*P)/2-.2),yM=yTop+.2,y0=yTop-.22,ys=i=>y0-Math.floor(i/2)*P,xs=i=>i%2?GX:-GX;
 const wy0=y0-rows*P+P/2-.06,wy1=yM+.18;                                                                // the dead front's opening
 const tex=canvasTex(256,Math.round(256*H_/W_),(c,w,h)=>{const X=v=>(v/W_+.5)*w,Y=v=>(1-v/H_)*h;c.fillStyle='#8f9397';c.fillRect(0,0,w,h);
  c.fillStyle='#3a3c3f';c.fillRect(X(-.5),Y(wy1),X(.5)-X(-.5),Y(wy0)-Y(wy1));                           // the opening (dark: the bus behind)
  c.fillStyle='#e8e6df';c.fillRect(w*.12,Y(H_-.12),w*.76,Y(H_-.3)-Y(H_-.12));c.fillStyle='#111';fitFont(c,o.name,Math.round((Y(H_-.3)-Y(H_-.12))*.75),'bold',w*.7);c.textAlign='center';c.textBaseline='middle';c.fillText(o.name,w/2,(Y(H_-.12)+Y(H_-.3))/2);
  c.font='bold '+Math.round(Y(0)-Y(P*.6))+'px Arial';c.fillStyle='#1d1d1d';
  for(let i=0;i<NS;i++){const y=Y(ys(i));c.textAlign=i%2?'left':'right';c.textBaseline='middle';c.fillText(String(i+1),i%2?X(GX+BW/2+.03):X(-GX-BW/2-.03),y)}
  for(let i=o.br.length;i<NS;i++){const y=Y(ys(i)+P/2-.006),x=X(xs(i)-BW/2);c.fillStyle='#9a9ea2';c.fillRect(x,y,X(BW)-X(0),Y(0)-Y(P-.012));c.fillStyle='#6d7174';c.fillRect(x,y+(Y(0)-Y(P-.012))*.45,X(BW)-X(0),1)}});   // knock-out fillers
 lbox(sg,W_-2*rg,H_-2*rg,.01,0,H_/2,ze+.005,texMat('df:'+o.name,tex));
 for(let i=0;i<NS;i++)if(i<o.br.length){const x=xs(i);lbox(sg,BW,P-.01,.07,x,ys(i),ze+.035,MAT.handleBlack);lbox(sg,BW*.5,P*.35,.012,x-(i%2?-1:1)*BW*.12,ys(i)-P*.18,ze+.072,MAT.signWhite)}   // breaker bodies, their rating labels
 if(!o.nomain){lbox(sg,BW*1.4,.3,.09,0,yM,ze+.045,MAT.handleBlack);                                                    // the main
 lbox(sg,BW*.5,.07,.006,-BW*.45,yM-.1,ze+.092,MAT.signWhite)}                                             // its rating label   (round 071: o.nomain -- main lugs only, as the schedule gives it)
 const rows_=(o.nomain?[]:[o.main]).concat(o.br),k0=o.nomain?1:0;
 const HB=dynBoxes(Math.max(1,o.br.length),.07,.045,.06,MAT.handleBlack);g.add(HB.me);
 const hd=rows_.map((r,j)=>{const i=j+k0,main=i==0,x=main?0:xs(i-1),y=main?yM:ys(i-1),toC=main?0:(i%2?1:-1);   // toC: toward the middle (odd: left column -> +x)
  const h=main?lbox(g,.3,.08,.08,x,y,ze+.12,MAT.handleBlack):null;
  const set=()=>{const on=POWER.C[r.id].on;if(main){h.position.y=y+(on?.05:-.05)}else HB.set(i-1,x+toC*(on?.07:-.07)*(BW/.36)*.6,y,ze+.1,true)};set();return{r,y,x,set}});   /* (round 071: the branch handles in ONE mesh -- a 42-circuit panel was 42 draw calls) */
 KIT.compact(sg);
 // door: the cabinet's front, hinged on its left edge; on its inside the directory
 const dg=new T.Group();dg.position.set(-W_/2,0,D-DT);g.add(dg);lbox(dg,W_,H_,DT,W_/2,H_/2,DT/2,F);
 const plate=canvasTex(128,40,(c,w,h)=>{c.fillStyle='#ece8dc';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='bold 22px Arial';c.textAlign='center';c.fillText(o.name,w/2,28)});
 lbox(dg,W_*.5,W_*.16,.012,W_/2,H_-.35,DT+.006,texMat('np:'+o.name,plate));
 lbox(dg,.05,.22,.04,W_-.12,H_/2,DT+.02,MAT.steel);                                                     // latch
 {const dw=W_*.78,dh=Math.min(H_*.62,.18+NS/2*.105),cv=canvasTex(256,Math.round(256*dh/dw),(c,w,h)=>{c.fillStyle='#f4f1e6';c.fillRect(0,0,w,h);c.strokeStyle='#8a8a8a';c.lineWidth=1;
   const n=NS/2,th=h*.1,rh=(h-th-6)/n;c.fillStyle='#111';c.textAlign='center';c.textBaseline='middle';fitFont(c,'PANEL '+o.name+'   '+(o.main.label||'MAIN'),Math.round(th*.62),'bold',w*.92);c.fillText('PANEL '+o.name+'   '+(o.main.label||'MAIN'),w/2,th/2+2);
   for(let k=0;k<n;k++){const y=th+3+k*rh;c.strokeRect(3,y,w-6,rh);c.beginPath();c.moveTo(w/2,y);c.lineTo(w/2,y+rh);c.stroke();
    for(const side of [0,1]){const i=2*k+side,xa=side?w/2:3,b=o.br[i];c.font='bold '+Math.round(rh*.55)+'px Arial';c.textAlign='left';c.fillStyle='#b3261f';c.fillText(String(i+1),xa+3,y+rh/2+1);
     if(b){c.fillStyle='#1a1a1a';fitFont(c,b.label,Math.round(rh*.55),'',w/2-28);c.fillText(b.label,xa+22,y+rh/2+1)}}}});
  const dir=new T.Mesh(new T.PlaneGeometry(dw,dh),texMat('dir:'+o.name,cv));dir.rotation.y=PI;dir.position.set(W_/2,H_*.55,-.004);dg.add(dir)}
 const st={ang:0,tgt:0};PANELS.push({dg,st});
 g.updateMatrixWorld(true);const wp=(lx,ly,lz)=>new T.Vector3(lx,ly,lz).applyMatrix4(g.matrixWorld);
 INTER.push({p:wp(0,H_/2,D+.1),r:Math.min(.5,Math.max(W_,H_)/2),n:nOf(g),label:()=>'open '+o.name,use:()=>{st.tgt=1.9;AUD.click(wp(0,H_/2,D))},ok:()=>st.ang<.2});
 INTER.push({p:wp(-W_/2-.4,H_/2,D+.6),r:.35,n:nOf(g),label:()=>'close '+o.name,use:()=>{st.tgt=0;AUD.click(wp(0,H_/2,D))},ok:()=>st.ang>1.5});
 for(const b of hd)INTER.push({p:wp(b.x,b.y,ze+.12),r:b.r===o.main?.12:.042,n:nOf(g),label:()=>'switch '+(POWER.C[b.r.id].on?'off ':'on ')+b.r.label,use:()=>{POWER.toggle(b.r.id);b.set();AUD.breaker(b.r===o.main,wp(b.x,b.y,ze))},ok:()=>st.ang>1.5});
 return{g,sync:()=>{for(const b of hd)b.set()}}}   /* (round 071: sync -- a breaker / switch thrown from elsewhere, e.g. a remote control switch by its pushbutton, shows on its handle) */
const PANELS=[];
function stepPanels(dt){for(const p of PANELS){const s=p.st;if(s.ang!=s.tgt){s.ang=s.ang<s.tgt?Math.min(s.tgt,s.ang+dt*3):Math.max(s.tgt,s.ang-dt*3);p.dg.rotation.y=-s.ang}}}
// exit sign: thermoplastic housing with eased edges, a recessed face ring on each face with the legend panel set in it (the part
// that glows, dimming when its circuit is dead), a mounting canopy; a faint red glow on what is around it (a light-bake emitter
// on the sign's circuit).  o: {x, z, n, mount ('side' = end-mounted off the wall, double-faced, arrows at the wall -- none when over a
// door (the stair doors) | 'flat' = back to the wall), d, y, cid, over}
function exitSign(o){const n=o.n,w=1.12,h=.6,d=.17,H=MAT.signWhite,g=grp(o.x,o.y,o.z,n);
 const sign=(par,f,a)=>{part(par,xt(rrect(w-.08,h-.08,.035),.02,.004),MAT.signTrim,0,0,f*(d/2+.006));                          // face ring
  lbox(par,w-.2,h-.18,.006,0,0,f*(d/2+.017),POWER.sign(o.cid,a)).rotation.y=f>0?0:PI};
 let c;
 if(o.mount=='side'){part(g,xt(rrect(.2,.5,.05),.04,.01),H,0,0,.02);                                                             // canopy on the wall
  const s=new T.Group();s.position.z=.04+w/2;s.rotation.y=PI/2;g.add(s);part(s,xt(rrect(w,h,.06),d,.015),H);
  for(const f of [1,-1])sign(s,f,o.over?0:f);                                                                                    // the wall is right of the +face; over a door: no arrows
  c=[o.x+n[0]*(.04+w/2),o.z+n[1]*(.04+w/2)]}
 else{const b=new T.Group();b.position.z=d/2;g.add(b);part(b,xt(rrect(w,h,.06),d,.015),H);const rt=[n[1],-n[0]],a=o.d?Math.sign(rt[0]*o.d[0]+rt[1]*o.d[1]):0;sign(b,1,a);
  c=[o.x+n[0]*.35,o.z+n[1]*.35]}
 KIT.take(g);FIX.push({x:c[0],y:o.y,z:c[1],P:.22,omni:true,col:[1,.15,.12],cid:o.cid})}
