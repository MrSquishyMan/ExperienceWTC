// ---------------------------------------------------------------------------------------------------------------
// FURNITURE on 82 (tools/furnish82.py -> data/furn_f82.json; the user, 2026-11-13: 82 only, room-specific, never in a doorway or a
// hallway, chairs facing their desks, sit by using a chair and Shift to get up, solid, higher poly -- 82 is the hero floor).
// The 2001 fit-out: the plan's offices (a double-pedestal desk, an executive chair, guest chairs, a credenza, bookcases, lateral
// files), conference rooms (a boat-shaped table, mid-back chairs, a whiteboard, a credenza, a speakerphone), the computer room
// (rack cabinets, the operators' console, a printer), the model shop (benches, a model table, a cabinet saw, a tool chest), files
// rooms, the two receptions, and the open office areas in 8' x 8' panel workstations (62" fabric panels, a corner work surface,
// an overhead bin with its task light, a pedestal, a beige CRT, keyboard, mouse, phone).
// Every item is real geometry merged into the floor (KIT).  Solid: W.addPhys boxes to the shapes furnish82.py checked the floor
// with (a workstation: its panels and work surfaces).  Items: [kind, x, z, ry, params]; the front faces local +z turned by ry.
// Seats: every chair -- use it to sit (the view drops to a seated eye, facing the way the chair faces); Shift (or the touch stick)
// stands you up beside it.
// ---------------------------------------------------------------------------------------------------------------
const FURN=(()=>{const M=MAT,F=(k,c,map,u)=>M[k]||mat(k,c,map||null,u),FB=(k,c)=>M[k]||mat(k,c,null,4,{vertexColors:false});
 const oak=F('deskOak',0xffffff,TX.wood(256,[150,104,66]),3),oakD=F('deskOakDk',0xffffff,TX.wood(256,[112,74,46]),3),edge=F('edgeDark',0x2e2620),
  putty=F('lamPutty',0xffffff,TX.plaster(64,[196,189,172],5),3),puttyD=F('lamPuttyDk',0xa69f8e),steelP=F('steelPutty',0xc4bda9),
  panelF=F('panelFabric',0xffffff,TX.carpet(64,[118,124,134],{fib:12,wv:7}),1.2),panelT=F('panelTrim',0x8d8f90),
  fabC=F('chairFabric',0xffffff,TX.carpet(64,[52,56,70],{fib:16,wv:5}),.9),fabG=F('guestFabric',0xffffff,TX.carpet(64,[58,74,96],{fib:14,wv:5}),.9),
  fabR=F('loungeFabric',0xffffff,TX.carpet(64,[104,82,70],{fib:12,wv:6}),1.1),leather=F('leather',0x2b2522),
  blk=F('plasticBlk',0x232427),blkM=F('plasticMatte',0x18191b),beige=F('pcBeige',0xd6cfbb),beigeD=F('pcBeigeDk',0xb3ab95),
  metal=F('metalGray',0x8c9094),chrome=F('chrome',0xcfd3d6),alu=F('aluSatin',0xb9bdc0),white=F('boardWhite',0xf7f7f3),
  paper=F('paperWhite',0xf1efe8),manila=F('manila',0xdcc58c),box=F('docBox',0xffffff,TX.paint(64,64,(u,v,x,y)=>{const n=(TX.hash(x,y,8)-.5)*10;return v>.78&&v<.86?[70,70,74]:[222+n,214+n,190+n]}),1.2),
  rackB=F('rackBlack',0x26282b),maple=F('maple',0xffffff,TX.wood(128,[214,180,132]),2),red=F('toolRed',0xa8261f),saw=F('sawGreen',0x4c5a52),iron=F('castIron',0x8a8d8f),
  foam=F('modelFoam',0xeee9dc),bass=F('basswood',0xd9c49a),grass=F('modelGrass',0x7c9a62),acr=F('acrylic2',0x9aa4a8);
 const led=FB('ledGreen',0x46ff6a),ledA=FB('ledAmber',0xffb43c);
 const books=[0x7a2a24,0x23395d,0x2f4a32,0x6b5a3a,0x1f1f22,0x8a7a5a,0x5a2f4a,0x9b8a6e].map((c,i)=>F('book'+i,c));
 const scr=(()=>{const k='crtDesk';if(M[k])return M[k];const m=M[k]=new T.MeshBasicMaterial({map:canvasTex(128,96,(c,W_,H_)=>{c.fillStyle='#0c7b7c';c.fillRect(0,0,W_,H_);   // a 1990s desktop: teal, the grey taskbar, icons
   c.fillStyle='#c3c3c3';c.fillRect(0,H_-9,W_,9);c.fillStyle='#f0f0f0';c.fillRect(2,H_-8,22,7);c.fillStyle='#e8e8e8';for(let i=0;i<4;i++){c.fillRect(6,6+i*18,9,9)}
   c.fillStyle='#ffffff';c.fillRect(34,14,70,48);c.fillStyle='#08246b';c.fillRect(34,14,70,6)})});m.userData={u:4,key:k};return m})();   // (unlit: the screens glow)
 const B=(g,w,h,d,m,x,y,z,ry,rx,rz)=>part(g,new T.BoxGeometry(w,h,d),m,x,y,z,rx||0,ry||0,rz||0),
  C=(g,r,h,m,x,y,z,s,r2,rx,rz)=>part(g,new T.CylinderGeometry(r,r2==null?r:r2,h,s||14),m,x,y,z,rx||0,0,rz||0),
  S=(g,r,m,x,y,z,sx,sy,sz,seg)=>{const k=part(g,new T.SphereGeometry(r,seg||14,Math.max(6,(seg||14)*.6|0)),m,x,y,z);k.scale.set(sx||1,sy||1,sz||1);return k};
 // a slab rounded in plan (w along x, d along z, corner radius r), thickness h, its top edge eased (bev)
 const RS=(g,w,h,d,r,m,x,y,z,bev,ry)=>{const geo=xt(rrect(w,d,r),h,bev==null?Math.min(.02,h/4):bev);geo.rotateX(PI/2);return part(g,geo,m,x,y,z,0,ry||0,0)};
 // a panel rounded in elevation (w along x, h up, d thick), its faces front / back
 const RP=(g,w,h,d,r,m,x,y,z,bev,ry,rx)=>part(g,xt(rrect(w,h,r),d,bev==null?Math.min(.015,d/4):bev),m,x,y,z,rx||0,ry||0,0);
 const G_=(g,x,y,z,ry)=>{const k=new T.Group();k.position.set(x,y,z);if(ry)k.rotation.y=ry;g.add(k);return k};
 let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const SEATS=[];
 // ================================================================ pieces
 function caster(g,x,z){const k=G_(g,x,.1,z);C(k,.1,.07,blkM,0,0,0,16,null,PI/2);C(k,.035,.12,metal,0,0,0,8,null,PI/2);B(k,.09,.1,.05,blk,0,.1,-.05)}
 function fiveStar(g,R){C(g,.16,.14,blk,0,.3,0,20,.19);for(let i=0;i<5;i++){const a=i/5*2*PI,L=G_(g,0,0,0,a);
   B(L,.13,.08,R-.05,blk,0,.27,R/2,0,.08);caster(L,0,R)}}
 function column(g,h){C(g,.065,h,chrome,0,.37+h/2,0,16);const pr=[];for(let i=0;i<=10;i++)pr.push([.1+(i%2)*.018,i*.032]);part(g,lathe(pr,18),blkM,0,.4,0)}   // gas column + its bellows
 function seatMech(g,y){B(g,.75,.12,.8,blk,0,y,0);const lv=C(g,.02,.35,metal,.42,y-.02,.1,8,null,0,PI/2);S(g,.04,blk,.6,y-.02,.1)}
 // seat: a deep rounded cushion; back: a curved shell with its cushion; arms: loop arms on posts
 function cushion(g,w,d,h,r,m,x,y,z,rx){const k=RP(g,w,d,h,r,m,0,0,0,.06,0,PI/2);k.position.set(x,y,z);k.rotation.x=PI/2+(rx||0);return k}
 function backRest(g,w,h,m,y,z,tilt,curve){const k=G_(g,0,y,z);k.rotation.x=-tilt;const s=RP(k,w,h,.24,Math.min(.35,w/3),m,0,0,0,.07);
  if(curve){const p=s.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)-x*x*curve)}s.geometry.computeVertexNormals()}
  RP(k,w-.08,h-.08,.06,Math.min(.33,w/3),blk,0,0,-.15,.02);return k}
 function chair(g,t){
  if(t=='stool'){fiveStar(g,.95);C(g,.06,1.6,chrome,0,1.18,0,16);part(g,new T.TorusGeometry(.62,.035,8,32),chrome,0,1.15,0,PI/2);
   for(let i=0;i<3;i++)B(g,.03,.03,.6,chrome,0,1.15,0,i*2*PI/3+.3,0,0).position.set(Math.sin(i*2*PI/3)*.3,1.15,Math.cos(i*2*PI/3)*.3);
   part(g,lathe([[0,0],[.66,0],[.72,.05],[.72,.14],[.66,.2],[0,.2]],32),fabC,0,2.0,0);return 2.2}
  if(t=='guest'){   // sled base: a chrome tube loop each side, an upholstered seat and back
   for(const s of [-1,1]){const x=s*.82;for(const z of [-.75,.75])C(g,.04,1.55,chrome,x,.78,z*.97,10,null,z*.05);
    C(g,.04,1.5,chrome,x,.04,0,10,null,PI/2);part(g,new T.TorusGeometry(.14,.04,8,12,PI/2),chrome,x,.18,.75,0,0,0).rotation.set(0,PI/2,PI);
    C(g,.04,.95,chrome,x,2.25,-.6,10,null,-.12);B(g,.13,.07,1.1,blk,x,2.1,0)}
   cushion(g,1.68,1.6,.32,.3,fabG,0,1.5,0.02);backRest(g,1.62,1.25,fabG,2.45,-.72,.12,.06);return 1.65}
  const exec=t=='exec',conf=t=='conf';
  fiveStar(g,exec?1.1:1.0);column(g,.7);seatMech(g,1.25);
  if(exec){cushion(g,1.85,1.8,.38,.42,leather,0,1.5,.04);const b=backRest(g,1.78,2.5,leather,3.0,-.86,.14,.07);
   for(let i=0;i<3;i++)B(b,1.5,.02,.03,blkM,0,-.55+i*.55,.135);RP(b,1.2,.5,.2,.2,leather,0,1.2,.06,.06)}
  else{cushion(g,1.65,1.6,.32,.35,fabC,0,1.48,.03);backRest(g,1.55,conf?1.55:1.4,fabC,conf?2.62:2.5,-.8,.12,.06)}
  B(g,.28,.12,.85,blk,0,1.32,-.55,0,-.35);                                                                      // the back's spine
  for(const s of [-1,1]){const x=s*(exec?.98:.86);RP(g,.14,.75,.12,.05,blk,x,1.85,-.12,.02,PI/2);RS(g,.24,.09,.95,.1,blk,x,2.25,-.05,.03)}   // arms: post + pad
  return exec?1.7:1.65}
 // desk accessories
 function crt(g,y,big){const s=big?1.1:1;const k=G_(g,0,y,0);k.scale.setScalar(s);
  RS(k,.95,.05,.85,.15,beigeD,0,.03,-.05);C(k,.14,.16,beigeD,0,.13,-.05,16,.2);                                   // the swivel base, its neck
  RP(k,1.38,1.18,.2,.1,beige,0,.82,.12,.04);const bz=part(k,new T.CylinderGeometry(.5,.7,.85,4,1),beige,0,.82,-.38,PI/2,0,0);bz.rotation.set(PI/2,PI/4,0);bz.scale.set(1.3,1,.95);   // bezel, tapered back
  part(k,new T.PlaneGeometry(1.08,.82),scr,0,.84,.236);B(k,1.16,.9,.02,blkM,0,.84,.215);                          // screen (lit), its black surround
  B(k,.22,.06,.02,beigeD,.42,.33,.225);S(k,.022,led,.25,.33,.23,1,1,.5,8)}
 function keyboard(g,x,y,z){const k=G_(g,x,y,z);RS(k,1.55,.08,.55,.06,beige,0,.04,0);for(let r=0;r<5;r++)for(let c=0;c<15;c++)B(k,.085,.045,.085,beigeD,-.68+c*.097,.1+r*.008,.2-r*.097);
  B(k,.5,.045,.085,beigeD,-.15,.1,.29);B(k,.32,.02,.05,blkM,.58,.09,-.22)}
 function mouse(g,x,y,z){B(g,.6,.01,.55,blkM,x,y+.005,z);S(g,.11,beige,x,y+.05,z,.75,.42,1.25,12);C(g,.008,.9,M.handleBlack,x-.2,y+.02,z-.5,6,null,PI/2,.4)}
 function phone(g,x,y,z,ry){const k=G_(g,x,y,z,ry);const b=RS(k,.72,.18,.78,.1,blk,0,.09,0);b.rotation.x=-.12;
  for(let i=0;i<12;i++)B(k,.09,.03,.08,M.handleBlack,-.12+(i%3)*.12,.22,.1+Math.floor(i/3)*.1);B(k,.18,.06,.1,FB('lcdGray',0x9aa48a),.18,.22,-.05);
  const h=G_(k,0,.27,-.25);C(h,.075,.8,blk,0,0,0,10,null,0,PI/2);for(const s of [-1,1])S(h,.11,blk,s*.36,0,0,1,.8,1.1,10);
  for(let i=0;i<6;i++)part(k,new T.TorusGeometry(.04,.01,4,8),blkM,-.42,.08,-.3+i*.035)}
 function tray(g,x,y,z){B(g,1.05,.03,.8,blk,x,y+.015,z);for(const s of [-1,1])B(g,1.05,.18,.03,blk,x,y+.09,z+s*.39);B(g,.9,.08,.7,paper,x,y+.06,z)}
 function papers(g,x,y,z,n){for(let i=0;i<(n||3);i++)B(g,.72,.01,.92,i%2?paper:manila,x+(rnd()-.5)*.1,y+.006+i*.012,z+(rnd()-.5)*.1,(rnd()-.5)*.3)}
 function drawerBank(g,w,x,y0,h,n,z,m,pull){const dh=h/n;for(let i=0;i<n;i++){RP(g,w-.04,dh-.05,.05,.03,m,x,y0+dh*(i+.5),z+.025,.01);
   if(pull=='bar'){B(g,w*.45,.035,.04,metal,x,y0+dh*(i+.5)+dh*.3,z+.07);for(const s of [-1,1])B(g,.03,.035,.05,metal,x+s*w*.22,y0+dh*(i+.5)+dh*.3,z+.055)}
   else{B(g,w*.35,.06,.03,blkM,x,y0+dh*(i+.5)+dh*.25,z+.06);B(g,.25,.12,.01,metal,x,y0+dh*(i+.5)-dh*.15,z+.055)}}}   // a recessed pull, a label holder
 function deskBody(g,w,d,h,m,mD){RS(g,w,.12,d,.06,m,0,h-.06,0,.03);B(g,w-.1,.08,d-.1,edge,0,h-.16,0);         // the top (a bullnose), the apron
  B(g,w-2.7,1.55,.06,mD,0,h-.98,-d/2+.3);                                                                          // modesty panel (the visitor side)
  for(const s of [-1,1]){const px=s*(w/2-.7);B(g,1.32,h-.3,d-.14,mD,px,(h-.3)/2+.12,0);B(g,1.26,.12,d-.24,edge,px,.06,0);     // pedestals on their plinths
   drawerBank(g,1.26,px,.14,h-.42,s<0?3:2,d/2-.08,m,'bar')}}
 // ================================================================ the kinds
 const K={
  desk:(g,p)=>{const w=p.w||6;deskBody(g,w,2.5,2.5,oak,oakD);const y=2.5;
   if(p.pc){const m=G_(g,-w/2+1.3,y,-.5,.35);crt(m,0);keyboard(g,-w/2+1.9,y,.55);mouse(g,-w/2+3.0,y,.5)}
   if(p.phone)phone(g,w/2-.8,y,-.2,-.3);tray(g,w/2-1.9,y,-.65);papers(g,.2,y,.2,3);
   C(g,.12,.4,blk,w/2-.45,y+.2,-.85,14);for(let i=0;i<3;i++)C(g,.012,.55,[blk,FB('penBlue',0x2238a0),M.faRed][i],w/2-.45+(i-1)*.04,y+.45,-.85,6,null,.08*(i-1))},   // the pen cup
  credenza:(g,p)=>{const w=p.w||6,h=2.45;RS(g,w,.1,1.7,.05,oak,0,h-.05,0,.02);B(g,w-.1,h-.22,1.55,oakD,0,(h-.22)/2+.12,-.03);B(g,w-.25,.12,1.4,edge,0,.06,-.03);
   const n=Math.max(2,Math.round(w/1.5));for(let i=0;i<n;i++){const x=-w/2+.05+(w-.1)*(i+.5)/n;RP(g,(w-.1)/n-.04,h-.32,.05,.03,oak,x,(h-.2)/2+.1,.77,.01);C(g,.025,.35,metal,x+(i%2?-1:1)*((w-.1)/n/2-.15),1.6,.82,8)}
   for(let i=0;i<5;i++)B(g,.16,.95,.75,books[(i*3)%8],-w/2+.6+i*.2,h+.47,-.3);B(g,.6,.1,.6,books[1],-w/2+1.6,h+.05,-.3)},   // binders, a stack on top
  bookcase:(g,p)=>{const h=6.0;for(const s of [-1,1])B(g,.06,h,1.1,oak,s*1.47,h/2,0);B(g,3.0,h,.04,oakD,0,h/2,-.53);RS(g,3.0,.08,1.12,.03,oak,0,h-.04,0,.01);
   for(let k=0;k<6;k++)B(g,2.88,.06,1.02,oak,0,.15+k*1.15,0);
   for(let k=0;k<5;k++){let x=-1.38;while(x<1.3){const t=.1+rnd()*.12,hb=.7+rnd()*.28;if(rnd()<.12){x+=.25;continue}
     B(g,t,hb,.62+rnd()*.15,books[Math.floor(rnd()*8)],x+t/2,.18+k*1.15+hb/2,.05,0,0,rnd()<.06?.18:0);x+=t+.005}}},
  lateral:(g,p)=>{const n=p.n||2,h=1.15*n+.1;RS(g,3.0,h-.06,1.6,.04,steelP,0,(h-.06)/2,0,.012);RS(g,3.04,.06,1.64,.03,steelP,0,h-.03,0,.01);
   drawerBank(g,2.9,0,.08,h-.16,n,.8,steelP,'recess');C(g,.04,.05,chrome,1.2,h-.18,.81,10,null,PI/2)},
  ctable:(g,p)=>{const l=p.l,w=p.w,sh=new T.Shape(),r=w/2,a=l/2-r;                                                        // a boat-shaped top: straight sides, round ends
   sh.moveTo(-a,-r);for(let i=0;i<=20;i++){const t=-PI/2+PI*i/20;sh.lineTo(a+Math.cos(t)*r,Math.sin(t)*r)}for(let i=0;i<=20;i++){const t=PI/2+PI*i/20;sh.lineTo(-a+Math.cos(t)*r,Math.sin(t)*r)}
   const tg=xt(sh,.14,.035);tg.rotateX(PI/2);part(g,tg,oak,0,2.43,0);const eg=xt(sh,.06,0);eg.rotateX(PI/2);const ed=part(g,eg,edge,0,2.33,0);ed.scale.set(.97,1,.93);
   const nb=Math.max(2,Math.round(l/7));for(let i=0;i<nb;i++){const u=-l/2+l*(i+.5)/nb;RS(g,1.0,2.2,Math.max(1.2,w-2.4),.2,oakD,u,1.2,0,.02);RS(g,1.6,.1,Math.max(1.8,w-1.6),.25,edge,u,.05,0,.02)}
   const pc=G_(g,0,2.5,0);for(let i=0;i<3;i++){const a=i*2*PI/3;B(pc,.42,.07,.32,blk,Math.sin(a)*.3,.035,Math.cos(a)*.3,a)}C(pc,.18,.12,blk,0,.06,0,20);S(pc,.04,FB('ledRed',0xff3020),0,.13,0,1,.5,1,8)},   // a three-legged conference speakerphone
  rtable:(g,p)=>{const r=p.r||1.75;part(g,lathe([[0,0],[r-.04,0],[r,.03],[r,.09],[r-.04,.12],[0,.12]],48),oak,0,2.36,0);C(g,.12,2.25,oakD,0,1.2,0,16);
   for(let i=0;i<4;i++)B(g,1.9,.1,.22,oakD,0,.05,0,i*PI/4)},
  whiteboard:(g,p)=>{const w=p.w||6;RP(g,w,3.8,.05,.03,white,0,5.0,.06,.005);for(const y of [3.08,6.92])B(g,w+.1,.08,.1,alu,0,y,.07);for(const s of [-1,1])B(g,.08,3.9,.1,alu,s*(w/2+.01),5.0,.07);
   B(g,w*.7,.05,.32,alu,0,3.02,.2);B(g,w*.7,.1,.04,alu,0,3.08,.36);for(let i=0;i<3;i++)C(g,.035,.45,[blkM,M.faRed,FB('penBlue',0x2238a0)][i],-.5+i*.22,3.09,.22,8,null,0,PI/2);
   B(g,.45,.12,.18,FB('eraser',0x2c2c2c),.6,3.11,.22)},
  cube:(g,p)=>{   // an 8' x 8' workstation: back + left panels (the next one's left closes the right; 'end' a right end panel), L work surface, bin, pedestal
   const ph=5.17,pnl=(len,x,z,ry)=>{const k=G_(g,x,0,z,ry);B(k,len-.08,ph-.35,.16,panelF,0,(ph-.35)/2+.25,0);RS(k,len,.1,.18,.05,panelT,0,ph-.05,0,.02);   // fabric tile, top cap
     B(k,len,.2,.17,panelT,0,.12,0);for(const s of [-1,1])B(k,.06,ph,.18,panelT,s*(len/2-.03),ph/2,0)};                                    // base rail, end posts
   if(!p.nb)pnl(8,0,-3.91,0);pnl(8,-3.91,0,PI/2);if(p.end)pnl(8,3.91,0,PI/2);
   RS(g,7.62,.1,2.5,.04,putty,0,2.45,-2.55,.02);RS(g,2.5,.1,5.0,.04,putty,-2.55,2.45,1.2,.02);                       // the L work surface
   for(const [x,z] of [[3.7,-1.4],[-1.4,3.6]])C(g,.05,2.4,puttyD,x,1.2,z,10);                                       // its legs at the free corners
   RS(g,6.2,1.25,1.3,.05,puttyD,.6,4.15,-3.15,.02);RP(g,6.1,1.1,.05,.04,putty,.6,4.1,-2.48,.01,0,-.06);B(g,1.2,.05,.06,metal,.6,3.62,-2.43);   // overhead bin + flipper door + pull
   B(g,6.0,.06,.3,FB('taskLight',0xf4f1e2),.6,3.5,-2.8);                                                                         // its task light (on)
   RS(g,1.3,2.25,2.1,.04,puttyD,2.9,1.13,-2.45,.01);drawerBank(g,1.24,2.9,.08,2.1,3,-1.38,putty,'recess');                       // mobile pedestal under the back surface
   B(g,1.6,1.2,.03,FB('tackCork',0xb38b5a),-1.2,3.35,-3.82);for(let i=0;i<4;i++)B(g,.36,.48,.005,i%2?paper:manila,-1.7+i*.33,3.35+(rnd()-.5)*.3,-3.8,0,0,(rnd()-.5)*.2);
   const m=G_(g,-1.75,2.5,-1.85,PI/4);crt(m,0);keyboard(g,-1.0,2.5,-.85);g.children[g.children.length-1].rotation.y=PI/4;mouse(g,.1,2.5,-1.6);
   phone(g,1.8,2.5,-2.6,-.2);papers(g,-2.55,2.5,1.6,2);
   for(let i=0;i<3;i++)B(g,.12,.95,.75,books[i],-3.3+i*.13,2.98,2.3)},                   // a binder row on the return
  recdesk:(g,p)=>{RP(g,9,3.6,.12,.05,oakD,0,1.8,1.45,.02);RS(g,9.3,.12,1.0,.08,oak,0,3.66,1.32,.03);for(const s of [-1,1])RP(g,.12,3.6,3.0,.05,oakD,s*4.44,1.8,0,.02);
   RS(g,8.8,.1,2.4,.05,oak,0,2.45,-.2,.02);B(g,8.6,.12,.1,edge,0,.06,1.42);const m=G_(g,-2.5,2.5,-.3,PI);crt(m,0);keyboard(g,-2.5,2.5,-1.2);g.children[g.children.length-1].rotation.y=PI;
   phone(g,1.5,2.5,-.6,PI-.3);tray(g,3,2.5,.2);papers(g,0,3.72,1.3,2)},
  sofa:(g,p)=>{RS(g,7,.8,2.6,.25,fabR,0,.9,0,.08);for(let i=0;i<3;i++)RS(g,2.15,.45,2.1,.2,fabR,-2.2+i*2.2,1.53,.18,.1);
   RP(g,6.9,1.7,.6,.25,fabR,0,2.0,-1.0,.1);for(let i=0;i<3;i++)RP(g,2.1,1.2,.4,.25,fabR,-2.2+i*2.2,2.3,-.6,.1,0,-.1);
   for(const s of [-1,1])RP(g,.6,1.8,2.6,.25,fabR,s*3.2,1.4,0,.1);for(const sx of [-1,1])for(const sz of [-1,1])C(g,.06,.5,chrome,sx*3.2,.25,sz*1.1,10)},
  ctab2:(g,p)=>{RS(g,4,.1,2.2,.1,oak,0,1.45,0,.02);B(g,3.7,.08,1.9,oakD,0,.35,0);for(const sx of [-1,1])for(const sz of [-1,1])B(g,.14,1.4,.14,oakD,sx*1.8,.7,sz*.95);
   for(let i=0;i<3;i++)B(g,.75,.02,1.0,[paper,manila,books[1]][i],-.8+i*.9,1.51+i*.004,(rnd()-.5)*.3,(rnd()-.5)*.6)},
  endtable:(g,p)=>{RS(g,2,.1,2,.08,oak,0,1.85,0,.02);B(g,1.85,1.75,1.85,oakD,0,.9,0)},
  rack:(g,p)=>{const h=6.6;RS(g,2,h-.1,3.5,.05,rackB,0,(h-.1)/2+.05,0,.01);B(g,2.04,.08,3.54,rackB,0,h-.04,0);                    // a 42U cabinet, its door glazed
   for(let k=0;k<14;k++){const y=.6+k*.4,c=[beigeD,rackB,metal,blkM][k%4];B(g,1.7,.34,.04,c,0,y,1.72);for(let i=0;i<3;i++)S(g,.018,(k+i)%3?led:ledA,-.65+i*.1,y,1.75,1,1,.5,6)}
   RP(g,1.9,h-.4,.03,.04,F('rackGlass',0x30363a),0,h/2,1.77,.005);B(g,.05,1.0,.06,metal,.85,h/2,1.8);for(let i=0;i<4;i++)C(g,.05,.06,blkM,(i%2-.5)*1.6,.03,(Math.floor(i/2)-.5)*3.2,10)},
  console:(g,p)=>{const w=p.w||8;RS(g,w,.12,2.5,.06,putty,0,2.5,0,.02);B(g,w-.2,2.3,.06,puttyD,0,1.2,-1.15);for(const s of [-1,1])B(g,.12,2.38,2.4,puttyD,s*(w/2-.08),1.19,0);
   for(let i=0;i<3;i++){const x=-w/2+w*(i+.5)/3,m=G_(g,x,2.56,-.55,0);crt(m,0,true);keyboard(g,x,2.56,.45);mouse(g,x+1.1,2.56,.5)}phone(g,w/2-.6,2.56,.6,-.4)},
  printer:(g,p)=>{RS(g,4,2.3,2.6,.08,beige,0,1.15,0,.03);RS(g,3.6,1.0,2.2,.2,beigeD,0,2.8,0,.05);B(g,1.4,.3,.04,blkM,1.0,2.8,1.11);S(g,.03,led,1.5,2.95,1.12,1,1,.5,8);
   B(g,3.0,.04,1.4,paper,0,3.32,-.2);RP(g,3.8,1.6,.05,.05,beigeD,0,.9,1.31,.01);for(let i=0;i<2;i++)B(g,.8,.06,.05,metal,0,.55+i*.7,1.36)},
  shelf:(g,p)=>{const w=p.w||3,d=1.25;for(const sx of [-1,1])for(const sz of [-1,1]){B(g,.12,7,.03,metal,sx*(w/2-.06),3.5,sz*(d/2-.015));B(g,.03,7,.12,metal,sx*(w/2-.015),3.5,sz*(d/2-.06))}
   for(let k=0;k<5;k++){const y=.3+k*1.6;B(g,w,.04,d,metal,0,y,0);B(g,w,.12,.03,metal,0,y-.04,d/2);if(k<4)for(let i=0;i<Math.floor(w/1.05);i++){const bx=-w/2+.55+i*1.0;B(g,.95,.85,1.15,box,bx,y+.45,0);B(g,.3,.1,.01,blkM,bx,y+.7,.58)}}},
  bench:(g,p)=>{const w=p.w||8;RS(g,w,.25,3,.04,maple,0,2.95,0,.02);for(const sx of [-1,1])for(const sz of [-1,1])B(g,.2,2.8,.2,metal,sx*(w/2-.2),1.4,sz*1.3);
   B(g,w-.4,.06,2.6,metal,0,.6,0);for(let i=0;i<4;i++)B(g,.9,.6,1.2,box,-w/2+1+i*1.1,.93,0);
   const v=G_(g,w/2-.6,3.08,1.25);B(v,.6,.25,.35,FB('viseBlue',0x2c4a7a),0,.12,0);C(v,.03,.7,chrome,0,.1,.4,8,null,PI/2);                   // the vise
   for(let i=0;i<5;i++)B(g,.12+rnd()*.3,.04,.5+rnd()*.6,[bass,foam,acr][i%3],-w/2+1.2+i*.9,3.1,(rnd()-.5)*1.4,rnd()*PI);                    // offcuts, sheets
   C(g,.03,.8,metal,-.5,3.12,.5,8,null,PI/2,.4);B(g,.5,.02,.12,metal,.4,3.09,.2)},                                                    // a steel rule, a knife
  modeltable:(g,p)=>{const w=p.w||8,d=p.d||4;RS(g,w,.15,d,.04,oak,0,2.6,0,.02);for(const sx of [-1,1])for(const sz of [-1,1])B(g,.25,2.5,.25,oakD,sx*(w/2-.3),1.25,sz*(d/2-.3));
   const b=G_(g,0,2.68,0);RS(b,w-1,.12,d-.8,.02,acr,0,.06,0,.01);B(b,w-1.2,.01,d-1,grass,0,.13,0);B(b,w-1.2,.012,.6,FB('roadGray',0x5c5e60),0,.135,0);   // a site model: the base, lawn, a road
   for(let i=0;i<9;i++){const bw=.3+rnd()*.6,bd=.3+rnd()*.5,bh=.15+rnd()*1.2,x=-w/2+1+(i%5)*((w-2)/4),z=i<5?-(d/2-1.0):(d/2-1.0);B(b,bw,bh,bd,i%3?foam:bass,x,.14+bh/2,z)}
   for(let i=0;i<10;i++)S(b,.08,FB('treeGreen',0x4c7a3c),-w/2+.9+i*((w-1.8)/9),.24,(i%2?.45:-.45),1,1.2,1,8)},
  toolcab:(g,p)=>{RS(g,2.8,4.4,1.9,.06,red,0,2.35,0,.02);for(let i=0;i<8;i++){const y=.45+i*.5;B(g,2.6,.42,.02,red,0,y+.2,.96);B(g,2.3,.05,.06,chrome,0,y+.36,.99)}
   for(const sx of [-1,1])for(const sz of [-1,1])C(g,.12,.12,blkM,sx*1.2,.08,sz*.8,12,null,PI/2)},
  tablesaw:(g,p)=>{RS(g,1.9,2.6,1.9,.05,saw,0,1.3,0,.02);B(g,3.2,.12,2.8,iron,0,2.95,0);B(g,.05,.38,.6,iron,0,3.15,0);C(g,.28,.03,FB('blade',0xb8bcc0),0,2.95,0,24,null,0,PI/2);
   B(g,3.2,.12,.12,chrome,0,2.9,1.45);B(g,.15,.25,2.6,saw,.9,3.1,0);C(g,.2,.1,chrome,0,1.7,.97,16,null,PI/2);B(g,.4,.3,.15,FB('switchYel',0xe0b020),-.6,2.6,.98)},
 };
 // the solids a player walks into (local rects + height): furnish82.py solids() / fp()
 const SOL={desk:p=>[[-(p.w||6)/2,-1.25,(p.w||6)/2,1.25,2.5]],credenza:p=>[[-(p.w||6)/2,-.85,(p.w||6)/2,.85,2.45]],bookcase:()=>[[-1.5,-.55,1.5,.55,6]],
  lateral:p=>[[-1.5,-.8,1.5,.8,1.15*(p.n||2)+.1]],chair:()=>[[-.72,-.72,.72,.72,2.8]],ctable:p=>[[-p.l/2,-p.w/2,p.l/2,p.w/2,2.5]],rtable:p=>[[-(p.r||1.75),-(p.r||1.75),p.r||1.75,p.r||1.75,2.5]],
  cube:p=>{const s=[[-4,-4,-3.82,4,5.17],[-3.82,-3.82,3.82,-1.3,2.5],[-3.82,-1.3,-1.3,3.7,2.5]];if(!p.nb)s.push([-3.82,-4,4,-3.82,5.17]);if(p.end)s.push([3.82,-4,4,4,5.17]);return s},
  recdesk:()=>[[-4.5,-1.6,4.5,1.6,3.7]],sofa:()=>[[-3.5,-1.4,3.5,1.4,2.7]],ctab2:()=>[[-2,-1.1,2,1.1,1.7]],endtable:()=>[[-1,-1,1,1,1.9]],rack:()=>[[-1,-1.75,1,1.75,6.6]],
  console:p=>[[-(p.w||8)/2,-1.25,(p.w||8)/2,1.25,2.6]],printer:()=>[[-2,-1.3,2,1.3,3.4]],shelf:p=>[[-(p.w||3)/2,-.65,(p.w||3)/2,.65,7]],bench:p=>[[-(p.w||8)/2,-1.5,(p.w||8)/2,1.5,3.1]],
  modeltable:p=>[[-(p.w||8)/2,-(p.d||4)/2,(p.w||8)/2,(p.d||4)/2,3.5]],toolcab:()=>[[-1.4,-.95,1.4,.95,4.6]],tablesaw:()=>[[-1.6,-1.4,1.6,1.4,3.0]],whiteboard:()=>[]};
 const toW=(x,z,ry,lx,lz)=>[x+lx*Math.cos(ry)+lz*Math.sin(ry),z-lx*Math.sin(ry)+lz*Math.cos(ry)];
 function build(f,D){const Y=FY(f)+.015;seed=f*7919;
  for(const [k,x,z,ry,p] of D.items){const fn=K[k];if(!fn&&k!='chair')continue;const g=grp(x,Y,z,[Math.sin(ry),Math.cos(ry)]);
   const h=k=='chair'?chair(g,p.t||'task'):(fn(g,p),0);KIT.take(g);
   for(const [x0,z0,x1,z1,hh] of (SOL[k]||(()=>[]))(p)){const c=toW(x,z,ry,(x0+x1)/2,(z0+z1)/2);W.addPhys(c[0],c[1],(x1-x0)/2,(z1-z0)/2,ry,Y-.015,Y+hh,'furn')}
   if(k=='chair')SEATS.push({x,z,y:Y-.015,ry,yaw:ry+PI,h,t:p.t||'task'})}}
 // ---- sitting: use a chair -> sit (the eye at a seated height over the seat, facing the chair's way); Shift / the stick: stand
 //      up beside it (behind it, else to a side, else where he stood)
 function seats(n0){for(const s of SEATS.slice(n0||0)){const p=new T.Vector3(s.x,s.y+s.h+.2,s.z);INTER.push({p,r:1.0,far:8,local:true,label:()=>'sit down',use:()=>sit(s),ok:()=>!P.seat&&!P.god&&Math.abs(P.y-s.y)<3})}}
 function sit(s){P.seatFrom={x:P.x,z:P.z,y:P.y};P.seat=s;P.yaw=s.yaw;P.pit=-.12;P.vy=0;P.crouchOn=false;P.crouch=0}
 function stand(){const s=P.seat;if(!s)return;P.seat=null;
  for(const [lx,lz] of [[0,-2.1],[2.0,0],[-2.0,0],[1.7,-1.7],[-1.7,-1.7],[2.2,1.2],[-2.2,1.2]]){const [x,z]=toW(s.x,s.z,s.ry,lx,lz);
   if(!blockedAt(x,z,s.y,P.r,5.85)){const g=groundAt(x,z,s.y+.5,P.r);if(g>-1e8&&Math.abs(g-s.y)<.6){P.x=x;P.z=z;P.y=g;return}}}
  const o=P.seatFrom;if(o){P.x=o.x;P.z=o.z;P.y=o.y}}
 return{build,seats,SEATS,stand,K,SOL}})();
if(typeof DATA_FURN_F82!='undefined')FURN.build(82,DATA_FURN_F82);
FURN.seats();
