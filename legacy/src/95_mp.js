// ---------------------------------------------------------------------------------------------------------------
// MULTIPLAYER (simple, two or a few players; the user and his brother on the next computer).  Press M: a name, then HOST (shows a
// 4-digit code) or JOIN (type the code).  PeerJS (loaded only then, from unpkg) makes a direct browser-to-browser link through its
// free public broker; the host relays between guests.
//   players   each sends where he is ten times a second (x, y, z, yaw, crouch, god mode); the others draw him -- a plain figure with
//             his name over it -- on the storeys being drawn, smoothed between updates
//   actions   every use (a button, a breaker, a pull station, a panel door: an index into INTER, the same in every copy of the file)
//             and every door opened or shut (an index into DOORS) is sent and done in the other copies too
//   elevators the host's cars are the true ones: their state goes out every half second and the guests' copies take it.  A player in
//             a car's doorway holds its doors in every copy.  Joining: the guest takes the host's clock, doors and cars
// ---------------------------------------------------------------------------------------------------------------
var MP=(()=>{const PEERJS='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js',PFX='wtc82-mp-';
 let peer=null,role=null,conns=[],myId=null,name='',sendT=0,elT=0,ui=null,stat=null,applying=false;
 const others=new Map();                                                    // id -> {name, tgt:{...}, cur:{...}, g, tag}
 // ---- the figure: about 5'-10", jointed -- pelvis, spine (the chest turns against the hips), neck, head; hips, knees, ankles;
 //      shoulders, elbows, wrists, and four fingers + a thumb on each hand (the index straightens to press a button).  Smooth turned
 //      limbs (a calf, a knee, a forearm), a collared shirt with its placket, buttons and cuffs, a belt and buckle, trousers to
 //      the shoe, shoes with soles and heels; a face (eyes that blink, brows, nose, lips, ears, jaw).  Shaded and lit from within a
 //      little (emissive) so he reads in a dim room.  Shirt colour by join order; a name tag over the head, turned to the viewer.
 //      Faces -z (as the camera)
 const COL=[0x2f6fb5,0xb5452f,0x3f8f4a,0x8a4fb5],L_=(c,e)=>{const m=new T.MeshLambertMaterial({color:c});if(m.emissive)m.emissive.setHex(new T.Color(c).multiplyScalar(e==null?.32:e).getHex());return m};
 const SKIN=L_(0xd9a882),SKIN2=L_(0xc99472),PANTS=L_(0x2b3140),SHOE=L_(0x1a1a1c,.2),SOLE=L_(0x0c0c0c,.1),HAIR=L_(0x3a2a1c,.2),BELT=L_(0x1e1e20,.2),
  EYE=L_(0x15110e,.1),WHITE=L_(0xf2efe8,.4),LIP=L_(0xb0705e),BUCK=L_(0xb8a46a,.3),BTN=L_(0xe8e4da,.4);
 const prof=(pts,n)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(Math.max(1e-4,r),y)),n||20);
 const cap=(r0,r1,L,n,mid)=>{const p=[];for(let i=0;i<=6;i++){const a=PI/2*i/6;p.push([r1*Math.sin(a),-L+r1-r1*Math.cos(a)])}   // a limb hanging from its pivot: top r0, bottom r1, bulging to mid at 35% down
  if(mid)p.push([mid,-L*.62],[mid*.97,-L*.38]);for(let i=6;i>=0;i--){const a=PI/2*i/6;p.push([r0*Math.sin(a),-r0+r0*Math.cos(a)])}return prof(p.reverse(),n||18)};
 const shoeGeo=(()=>{const g=new T.SphereGeometry(.17,22,12),p=g.attributes.position;                                        // the upper: round toe, high heel counter
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);x*=.86;z*=z<0?2.05:1.15;y*=.62;if(y<0)y*=.25;if(z>.05)y+=.03;p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g})();
 const soleGeo=(()=>{const s=new T.Shape(),P_=[[-.13,.2],[-.14,.02],[-.15,-.2],[-.12,-.36],[0,-.4],[.12,-.36],[.15,-.2],[.14,.02],[.13,.2],[.08,.25],[-.08,.25]];
  s.moveTo(...P_[0]);for(const q of P_.slice(1))s.lineTo(...q);const g=xt(s,.05,.012);g.rotateX(PI/2);return g})();
 function figure(nm,k){const g=new T.Group(),c0=COL[k%COL.length],SH=L_(c0),SL=L_(new T.Color(c0).multiplyScalar(.86).getHex()),SD=L_(new T.Color(c0).multiplyScalar(.7).getHex());
  const J=(par,x,y,z)=>{const j=new T.Group();j.position.set(x,y,z);par.add(j);return j},add=(par,geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);par.add(o);return o};
  const hips=J(g,0,3.05,0);
  // pelvis + trousers seat, belt, buckle, belt loops
  const pelvis=add(hips,new T.SphereGeometry(.5,24,12,0,PI*2,PI/2,PI/2),PANTS,0,.02,0);pelvis.scale.set(1.04,.72,.66);
  add(hips,prof([[.5,0],[.52,.14]],28),BELT,0,-.02,0).scale.z=.64;add(hips,new T.BoxGeometry(.13,.1,.03),BUCK,0,.05,-.335);
  add(hips,new T.BoxGeometry(.03,.08,.03),BUCK,0,.05,-.352);
  for(const a of [-1.1,-.45,.45,1.1,PI])add(hips,new T.BoxGeometry(.04,.16,.02),PANTS,Math.sin(a)*.5,.05,-Math.cos(a)*.335).rotation.y=-a;
  // spine: the chest turns against the hips (walk counter-rotation) and breathes
  const spine=J(hips,0,.12,0);
  const tp=[[.001,0],[.5,0],[.53,.18],[.52,.5],[.56,.9],[.63,1.25],[.68,1.5],[.7,1.66],[.62,1.8],[.42,1.9],[.2,1.93],[.001,1.94]];
  const chest=J(spine,0,0,0);const torso=add(chest,prof(tp,32),SH,0,-.05,0);torso.scale.z=.62;
  add(chest,new T.BoxGeometry(.11,1.55,.012),SL,0,.92,-.322);                                                                  // the placket
  for(let i=0;i<6;i++)add(chest,new T.CylinderGeometry(.022,.022,.012,10),BTN,0,.32+i*.26,-.33,PI/2);                       // buttons
  add(chest,new T.BoxGeometry(.32,.26,.01),SL,-.27,1.3,-.355);                                                                // the breast pocket
  // collar: a turned-down band round the neck, its points
  add(chest,new T.TorusGeometry(.2,.055,10,24),SH,0,1.88,-.01,PI/2).scale.y=.78;
  for(const s of [-1,1]){const c=add(chest,new T.ConeGeometry(.08,.2,3),SH,s*.09,1.8,-.2,PI*.62,0,s*.35);c.scale.z=.3}
  const neck=J(chest,0,1.88,0);add(neck,cap(.17,.19,.38,16),SKIN,0,.3,0);
  const head=J(neck,0,.26,0);
  const hdG=(()=>{const g=new T.SphereGeometry(.4,32,24),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(y<0){const k=1-Math.min(1,-y/.4)*.38;x*=k;if(z<0)z*=1-(-y/.4)*.12}else if(z>0)z*=1.06;if(z<0&&y>-.05&&y<.15)z*=1.03;p.setXYZ(i,x*.92,y*1.1,z)}g.computeVertexNormals();return g})();   // jaw narrowing, back of the skull
  add(head,hdG,SKIN,0,.4,0);
  const hair=add(head,new T.SphereGeometry(.425,32,14,0,PI*2,0,PI*.56),HAIR,0,.47,.05,.55);hair.scale.set(.95,1.04,1.02);   // a cap tipped back: the hairline over the brow, down to the nape
  for(const s of [-1,1])add(head,new T.BoxGeometry(.06,.26,.24),HAIR,s*.37,.48,.1);                                            // sideburns / over the ears
  const lids=[];
  for(const s of [-1,1]){add(head,new T.SphereGeometry(.062,14,10),WHITE,s*.135,.45,-.33).scale.z=.5;add(head,new T.SphereGeometry(.03,10,8),EYE,s*.135,.45,-.362);
   const lid=add(head,new T.SphereGeometry(.068,14,10),SKIN2,s*.135,.45,-.33);lid.scale.z=.6;lid.visible=false;lids.push(lid);   // (shut on a blink)
   add(head,new T.BoxGeometry(.14,.025,.03),HAIR,s*.14,.535,-.355).rotation.z=-s*.12;                                            // brows
   const e=add(head,new T.SphereGeometry(.085,14,10),SKIN,s*.36,.42,.02);e.scale.set(.45,1,.75);add(head,new T.TorusGeometry(.05,.012,6,12),SKIN2,s*.38,.42,.02,0,PI/2)}   // ears
  const nose=add(head,new T.ConeGeometry(.058,.17,12),SKIN,0,.36,-.4);nose.rotation.x=-PI/2-.25;add(head,new T.SphereGeometry(.045,10,8),SKIN,0,.31,-.43);
  add(head,new T.BoxGeometry(.15,.022,.03),LIP,0,.22,-.355);add(head,new T.BoxGeometry(.12,.018,.025),LIP,0,.2,-.35);
  // legs: thigh (hip), shin (knee: calf), foot (ankle: the shoe pitches heel-strike / toe-off); trouser hems
  const legs=[],arms=[];
  for(const s of [-1,1]){const hip=J(hips,s*.27,-.05,0);add(hip,cap(.25,.18,1.45,20,.24),PANTS,0,0,0);
   const knee=J(hip,0,-1.38,0);add(knee,cap(.185,.14,1.26,20,.2),PANTS,0,0,0);add(knee,prof([[.15,0],[.155,.06]],20),PANTS,0,-1.24,0);
   const ank=J(knee,0,-1.3,0);add(ank,shoeGeo,SHOE,0,-.06,-.13);add(ank,soleGeo,SOLE,0,-.115,-.1);add(ank,new T.BoxGeometry(.24,.07,.16),SOLE,0,-.12,.08);   // upper, sole, heel
   add(ank,new T.BoxGeometry(.12,.012,.2),SOLE,0,.02,-.2).rotation.x=-.35;                                                           // the laces
   legs.push({hip,knee,ank});
   // arms: shoulder ball, sleeve to the cuff, the hand (palm, four fingers in two joints, thumb)
   const sh=J(chest,s*.66,1.6,0);add(sh,new T.SphereGeometry(.18,18,12),SH,0,0,0);add(sh,cap(.18,.135,1.12,18,.165),SL,0,0,0);
   const el=J(sh,0,-1.07,0);add(el,cap(.14,.11,.88,18,.135),SL,0,0,0);add(el,prof([[.112,0],[.115,.1]],18),SD,0,-.9,0);           // forearm sleeve, the cuff
   const wr=J(el,0,-.96,0);add(wr,cap(.075,.07,.1,12),SKIN,0,.04,0);const palm=add(wr,new T.SphereGeometry(.1,14,10),SKIN,0,-.11,0);palm.scale.set(.42,1,.95);   // wrist, palm
   const fing=[];for(let i=0;i<4;i++){const f1=J(wr,s*0,-.2,-.075+i*.05);const L=[.12,.135,.125,.1][i];add(f1,cap(.022,.019,L*.55,8),SKIN,0,0,0);
    const f2=J(f1,0,-L*.55,0);add(f2,cap(.019,.016,L*.5,8),SKIN,0,0,0);fing.push({f1,f2})}
   const th=J(wr,-s*.02,-.08,-.1);th.rotation.set(-.6,0,s*.5);add(th,cap(.026,.02,.13,8),SKIN,0,0,0);
   sh.rotation.z=s*.07;arms.push({sh,el,wr,fing,th})}
  const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,256,64);
  c.fillStyle='#fff';c.font='bold 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(nm.slice(0,14),128,33);
  const tag=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthTest:false}));tag.renderOrder=10;tag.position.y=6.9;g.add(tag);
  g.userData.lift=true;scn.add(g);return{g,tag,head,neck,hips,spine,chest,legs,arms,lids,ph:0,use:0,t:Math.random()*10,blink:2+Math.random()*3,w:0}}
 // walk (speed in ft/s; turning on the spot shuffles the feet), stand (breathing, weight shift, a look round, blinks),
 // press (use: 1 -> 0 over 0.9 s: the arm out, the index straight, a push at the end), crouch
 function pose(F,speed,dt,crouch,seated){F.t+=dt;F.use=Math.max(0,F.use-dt/.9);
  const w=F.w+=(Math.min(1,speed/4.4)-F.w)*Math.min(1,dt*6);F.ph+=dt*(2.2+speed*1.25)*(w>.02?1:0);const s=Math.sin(F.ph),c=Math.cos(F.ph),idle=1-Math.min(1,w*4);
  F.legs.forEach((L,i)=>{const ph=F.ph+(i?PI:0),q=Math.sin(ph),sw=Math.max(0,-Math.sin(ph+.4));          // q>0: the leg forward
   const hx=q*.5*w+crouch*.95,kx=-(sw*1.05+Math.max(0,q)*.08)*w-crouch*1.75;L.hip.rotation.x=hx;L.knee.rotation.x=kx;
   L.ank.rotation.x=-(hx+kx)*(1-sw*.6)+(q>.55?(q-.55)*.8:0)*w-(sw>.05&&q<0?Math.min(.45,-q*.55):0)*w;              // the sole kept level; heel strike (toe up), toe-off (heel up)
   L.hip.rotation.z=(i?-1:1)*.03*idle*Math.sin(F.t*.35)});
  F.spine.rotation.y=s*.16*w;F.hips.rotation.y=-s*.1*w;F.hips.rotation.z=c*.035*w+.02*idle*Math.sin(F.t*.35);    // counter-rotation, the hips' drop over the swing leg; idle weight shift
  const br=Math.sin(F.t*1.7);F.chest.scale.set(1+.012*br,1+.008*br,1+.02*br);
  F.arms.forEach((A,i)=>{const q=i?s:-s;const sd=i?1:-1;A.sh.rotation.x=q*.42*w+.03;A.el.rotation.x=(.18+Math.max(0,q)*.35)*w+.12+.04*br;A.wr.rotation.x=.08;
   A.sh.rotation.z=sd*(.07+.015*br);for(const f of A.fing){f.f1.rotation.z=-sd*.35;f.f2.rotation.z=-sd*.5}});
  F.neck.rotation.y=(Math.sin(F.t*.23)*.25+Math.sin(F.t*.61)*.08)*idle-F.spine.rotation.y*.8;F.head.rotation.x=-crouch*.15+.03*Math.sin(F.t*.4)*idle;
  if(F.use>0){const u=1-F.use,k=Math.sin(Math.min(1,u*2.2)*PI/2)*Math.min(1,F.use*3),R=F.arms[1],push=u>.35&&u<.6?Math.sin((u-.35)/.25*PI)*.12:0;   // out, press, back
   R.sh.rotation.x=R.sh.rotation.x*(1-k)+(1.3+push)*k;R.sh.rotation.z=.07+.05*k;R.el.rotation.x=R.el.rotation.x*(1-k)+(.4-push*2)*k;R.wr.rotation.x=.08-.2*k;
   R.fing.forEach((f,j)=>{if(j==0){f.f1.rotation.z=-.35*(1-k);f.f2.rotation.z=-.5*(1-k)}else{f.f1.rotation.z=-.35-1.0*k;f.f2.rotation.z=-.5-1.1*k}});
   R.th.rotation.z=.5+.4*k;F.neck.rotation.x=-.12*k;F.spine.rotation.y+=-.15*k}
  F.hips.position.y=3.05-Math.abs(c)*.07*w+.012*br*idle-crouch*1.0;F.hips.rotation.x=crouch*.25;F.spine.rotation.x=-.05*w;
  if(seated){F.hips.position.y=1.78;F.hips.rotation.x=0;F.spine.rotation.x=.08;F.spine.rotation.y=0;                     // in a chair: thighs forward, shins down, hands on the lap
   F.legs.forEach((L,i)=>{L.hip.rotation.x=PI/2-.05;L.hip.rotation.z=(i?-1:1)*.06;L.knee.rotation.x=-PI/2+.1;L.ank.rotation.x=0});
   if(!(F.use>0))F.arms.forEach(A=>{A.sh.rotation.x=.45;A.el.rotation.x=1.05;A.wr.rotation.x=.2})}
  F.blink-=dt;const bl=F.blink<.13;if(F.blink<0)F.blink=2.5+Math.random()*4;for(const l of F.lids)l.visible=bl}
 // ---- the link
 function send(m,except){const s=JSON.stringify(m);for(const c of conns)if(c!==except&&c.open)try{c.send(s)}catch(e){}}
 function hello(c){c.send(JSON.stringify({t:'hi',id:myId,name}))}
 function onMsg(c,raw){let m;try{m=JSON.parse(raw)}catch(e){return}
  if(role=='host'&&m.t!='el'&&m.t!='sync')send(m,c);                                                                         // the host relays to the other guests
  if(m.t=='hi'){if(!others.has(m.id)){const col={cx:0,cz:0,hx:.8,hz:.8,c:1,s:0,y0:-1e9,y1:-1e9,tag:'player'};DYN.push(col);others.set(m.id,{name:m.name,cur:null,tgt:null,col,fig:figure(m.name,others.size+1)});status()}   // (col: he stops you, as a wall does -- the user, 2026-11-15)
   if(role=='host')c.send(JSON.stringify({t:'sync',clk,day:clkDay,doors:DOORS.map(d=>d.tgt>0?1:0),el:ELEV.snapshot()}))}
  else if(m.t=='p'){const o=others.get(m.id);if(o){o.tgt=m;if(!o.cur)o.cur=Object.assign({},m)}}
  if((m.t=='use'||m.t=='door')&&others.get(m.id))others.get(m.id).fig.use=1;
  if(m.t=='use'){const it=INTER[m.i];if(it&&!it.local){applying=true;try{it.use()}catch(e){}applying=false}}
  else if(m.t=='door'){const d=DOORS[m.i];if(d)doorAct(d,m.yaw)}
  else if(m.t=='el'&&role=='guest')ELEV.apply(m.s);
  else if(m.t=='sync'&&role=='guest'){clk=m.clk;if(m.day!=null)clkDay=m.day;m.doors.forEach((o,i)=>{const d=DOORS[i];if(d&&(d.tgt>0?1:0)!=o)doorAct(d,P.yaw)});ELEV.apply(m.el)}
  else if(m.t=='bye'){const o=others.get(m.id);if(o){drop(o);others.delete(m.id);status()}}}
 function drop(o){scn.remove(o.fig.g);const i=DYN.indexOf(o.col);if(i>=0)DYN.splice(i,1)}
 function wire(c){c.on('open',()=>{conns.push(c);hello(c);status()});c.on('data',d=>onMsg(c,d));
  c.on('close',()=>{conns=conns.filter(q=>q!==c);for(const [id,o] of others)if(id==c.peer){drop(o);others.delete(id)}if(role=='host')send({t:'bye',id:c.peer});status()});c.on('error',()=>{})}
 function load(cb){if(window.Peer)return cb();say('loading…');const s=document.createElement('script');s.src=PEERJS;s.onload=cb;s.onerror=()=>say('could not load PeerJS (no internet?)');document.head.appendChild(s)}
 function host(){load(()=>{const code=String(1000+Math.floor(Math.random()*9000));role='host';peer=new Peer(PFX+code);
  peer.on('open',id=>{myId=id;say('HOSTING — code <b style="font-size:22px">'+code+'</b><br>on the other computer: M, JOIN, '+code)});
  peer.on('connection',wire);peer.on('error',e=>{say('error: '+e.type);if(e.type=='unavailable-id'){peer.destroy();host()}})})}
 function join(code){load(()=>{role='guest';peer=new Peer();peer.on('open',id=>{myId=id;say('joining '+code+'…');wire(peer.connect(PFX+code,{reliable:true}))});
  peer.on('error',e=>say(e.type=='peer-unavailable'?'no game with code '+code:'error: '+e.type))})}
 function leave(){send({t:'bye',id:myId});for(const c of conns)try{c.close()}catch(e){}conns=[];if(peer)peer.destroy();peer=null;role=null;for(const o of others.values())drop(o);others.clear();status();say('left')}
 // ---- the panel (M)
 const css='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(16,18,22,.94);color:#e8e8e8;font:15px Arial;padding:18px 22px;border-radius:8px;z-index:50;min-width:300px;box-shadow:0 6px 30px #0008';
 function panel(){if(ui){ui.remove();ui=null;return}try{document.exitPointerLock()}catch(e){}
  ui=document.createElement('div');ui.style.cssText=css;let nm='';try{nm=localStorage.getItem('wtc-mp-name')||''}catch(e){}
  ui.innerHTML='<div style="font-weight:bold;font-size:17px;margin-bottom:10px">Multiplayer</div>'+
   'Name <input id="mpN" maxlength="14" style="width:150px;margin:0 0 10px 6px" value="'+(name||nm).replace(/"/g,'')+'"><br>'+
   (role?'<button id="mpL">Leave</button>':'<button id="mpH">Host</button> &nbsp; or code <input id="mpC" maxlength="4" size="5" inputmode="numeric"> <button id="mpJ">Join</button>')+
   '<div id="mpS" style="margin-top:12px;min-height:20px;color:#bcd">'+(stat||'')+'</div><div style="margin-top:10px;color:#889;font-size:12px">M to close · both computers need the internet</div>';
  document.body.appendChild(ui);const N=()=>{name=($('mpN').value||'Player').trim();try{localStorage.setItem('wtc-mp-name',name)}catch(e){}};
  if(role)$('mpL').onclick=leave;else{$('mpH').onclick=()=>{N();host()};$('mpJ').onclick=()=>{N();const c=$('mpC').value.trim();if(/^\d{4}$/.test(c))join(c);else say('the code is 4 digits')}}
  for(const i of ui.querySelectorAll('input'))i.addEventListener('keydown',e=>e.stopPropagation())}
 function say(h){stat=h;const s=$('mpS');if(s)s.innerHTML=h}
 function status(){const n=others.size;if(role)say((role=='host'?(stat&&stat.startsWith('HOSTING')?stat.split('<br>')[0]+'<br>':''):'')+(n?'with '+[...others.values()].map(o=>o.name).join(', '):'waiting for a player…'));
  let b=$('mpBadge');if(!b){b=document.createElement('div');b.id='mpBadge';b.style.cssText='position:fixed;right:12px;top:12px;color:#fff;font:13px Arial;background:rgba(0,0,0,.45);padding:4px 8px;border-radius:4px;z-index:5';document.body.appendChild(b)}
  b.textContent=role?(n?'● '+[...others.values()].map(o=>o.name).join(', '):'○ '+(role=='host'?'hosting':'joining')):'';b.style.display=role?'block':'none'}
 addEventListener('keydown',e=>{if(e.code=='KeyM'&&!e.repeat&&!(e.target&&e.target.tagName=='INPUT'))panel()});
 // ---- every frame
 function step(dt){if(!role)return;sendT-=dt;elT-=dt;
  if(sendT<=0&&conns.length){sendT=.1;send({t:'p',id:myId,x:+P.x.toFixed(3),y:+P.y.toFixed(3),z:+P.z.toFixed(3),yaw:+P.yaw.toFixed(3),c:+(P.crouch||0).toFixed(2),g:P.god?1:0,s:P.seat?1:0})}
  if(role=='host'&&elT<=0&&conns.length){elT=.5;send({t:'el',s:ELEV.snapshot()})}
  const shown=new Set(VIS.shown()),solo=ELEV.shutIn(),k=Math.min(1,dt*12);
  for(const o of others.values()){if(!o.tgt)continue;const a=o.cur,b=o.tgt;for(const q of ['x','y','z','c'])a[q]+=(b[q]-a[q])*k;let dy=b.yaw-a.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));a.yaw+=dy*k;
   const g=o.fig.g,sp=o.px==null?0:Math.hypot(a.x-o.px,a.z-o.pz)/Math.max(dt,1e-3);o.px=a.x;o.pz=a.z;const yr=o.pyaw==null?0:Math.abs(Math.atan2(Math.sin(a.yaw-o.pyaw),Math.cos(a.yaw-o.pyaw)))/Math.max(dt,1e-3);o.pyaw=a.yaw;o.sp=(o.sp||0)+(Math.min(Math.max(sp,yr>1?1.4:0),12)-(o.sp||0))*Math.min(1,dt*8);
   g.position.set(a.x,a.y,a.z);g.rotation.y=a.yaw;pose(o.fig,b.s?0:o.sp,dt,a.c,b.s);
   // drawn everywhere (the user, 2026-11-15: "make sure player models are visible everywhere no matter what"): the walls and slabs hide him where they stand between; his
   // name tag (drawn over everything) only where his storey is drawn in full, below the tower's storeys, or outside
   const out=Math.max(Math.abs(P.x),Math.abs(P.z))>WH+.3;let vis=true;
   if(solo){const p=solo.position;vis=Math.abs(a.y-p.y)<4&&Math.hypot(a.x-p.x,a.z-p.z)<14}                       // shut in a car: only someone in it with him
   g.visible=vis;o.fig.tag.visible=vis&&(out||a.y<FY(VIS_LO)||shown.has(storeyAt(a.y+2.5)));o.fig.tag.rotation.y=P.yaw-a.yaw;
   const cl=o.col;cl.cx=a.x;cl.cz=a.z;cl.y0=b.g?-1e9:a.y;cl.y1=b.g?-1e9:a.y+(b.s?4.2:5.8)}}
 const bodies=()=>[...others.values()].filter(o=>o.cur&&!o.tgt.g).map(o=>o.cur);
 return{step,bodies,sent:(t,i,yaw)=>{if(role&&!applying&&i>=0)send({t,i,yaw,id:myId})},panel,get role(){return role},_t:{msg:m=>onMsg({send(){}},JSON.stringify(m)),as:r=>{role=r;myId='me'},others,figure,pose}}})();   // (_t: QA)
