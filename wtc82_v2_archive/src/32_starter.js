// ---------------------------------------------------------------------------------------------------------------
// THE 78th FLOOR STARTER'S PANEL (Manual No. 20 sec. 2, "the starter's panel"; A-AB-227 / 229 "elevator control panels": the
// main corridor's south wall west of the south cross corridor).  For the four local banks (A-D) of zone III:
//   the board (top): per bank, a column per car -- its position (a lamp at the floor it is at, the lamps of the floors it serves
//   dim), its travel arrow, the NONSTOP X while it runs express, the right white dot steady (inspection / independent, full
//   load), the left white dot blinking (trouble: STOP pushed, generator off, delayed); beside each bank the waiting hall calls
//   (up / down lamps by floor); a DELAYED CAR buzzer
//   behind the stainless doors (bottom, they open): a START-STOP GENERATOR key switch for each car (OFF: the car parks where it is
//   and takes no calls), and the sky lobby's firemen's recall reset key (DR OPEN / RESET): turned to RESET it clears a smoke-
//   detector recall of the banks that home here once the alarm itself is reset
// The board is a lamp field behind a smoked lens, drawn on a texture from ELEV.status() four times a second.
// ---------------------------------------------------------------------------------------------------------------
const STARTER=(()=>{const f=78,Y=FY(f),X=-12.3,Z=-7.27,BK=['A','B','C','D'],M=MAT;
 const g=grp(X,Y,Z,[0,-1]),gs=grp(X,Y,Z,[0,-1]);                                               // local +z out of the wall (north), x along it; gs: the fixed parts
 // the cabinet: a stainless frame set into the marble, the board's lens over the top, two flush doors under it
 const B=(w,h,d,x,y,z,m)=>part(gs,new T.BoxGeometry(w,h,d),m,x,y,z);
 B(3.9,6.2,.03,0,4.3,.015,M.steel);for(const s of [-1,1])B(.08,6.2,.2,s*1.91,4.3,.1,M.mirrorSS);B(3.9,.08,.2,0,7.36,.1,M.mirrorSS);B(3.9,.08,.2,0,1.24,.1,M.mirrorSS);   // the cabinet's back, its polished frame
 B(3.6,2.3,.02,0,6.0,.17,M.handleBlack);B(3.6,.06,.17,0,4.83,.09,M.steel);
 const cv=document.createElement('canvas');cv.width=1024;cv.height=640;const tex=new T.CanvasTexture(cv),ctx=cv.getContext('2d');
 const lens=new T.Mesh(new T.PlaneGeometry(3.5,2.2),new T.MeshBasicMaterial({map:tex}));lens.position.set(0,6.0,.181);g.add(lens);
 B(3.62,.05,.05,0,4.83,.19,M.mirrorSS);B(3.62,.05,.05,0,7.17,.19,M.mirrorSS);for(const s of [-1,1])B(.05,2.39,.05,s*1.79,6.0,.19,M.mirrorSS);
 // the key field behind the doors: 24 START-STOP GENERATOR switches (A-D x 6), their labels, the recall reset key
 B(3.5,3.4,.02,0,3.0,.01,M.panelGray||M.steel);
 const cars=()=>BK.flatMap(k=>(ELEV.G[k].list||[]).map(c=>({k,c})));
 const keys=[];let reset=null;
 cars().forEach(({k,c},i)=>{const col=i%6,row=BK.indexOf(k),x=1.25-col*.5,y=4.15-row*.62;
  const kg=new T.Group();kg.position.set(x,y,.03);g.add(kg);part(kg,new T.CylinderGeometry(.06,.07,.04,16),M.mirrorSS,0,0,.02,PI/2);part(kg,new T.BoxGeometry(.02,.07,.06),M.brass,0,0,.06);
  const lt=canvasTex(128,32,(t,w,h)=>{t.fillStyle='#d8dadc';t.fillRect(0,0,w,h);t.fillStyle='#111';t.font='bold 18px Arial';t.textAlign='center';t.fillText(c.id+' GEN',w/2,22)});
  const lab=new T.Mesh(new T.PlaneGeometry(.42,.1),new T.MeshBasicMaterial({map:lt}));lab.position.set(x,y-.15,.025);g.add(lab);
  const p=new T.Vector3(x,y,.1);keys.push({c,kg,p})});
 {const x=-1.35,y=1.6,kg=new T.Group();kg.position.set(x,y,.03);g.add(kg);part(kg,new T.CylinderGeometry(.07,.08,.04,16),M.mirrorSS,0,0,.02,PI/2);part(kg,new T.BoxGeometry(.02,.08,.06),M.brass,0,0,.06);
  const lt=canvasTex(256,64,(t,w,h)=>{t.fillStyle='#b3261d';t.fillRect(0,0,w,h);t.fillStyle='#fff';t.font='bold 20px Arial';t.textAlign='center';t.fillText("FIREMEN'S RECALL",w/2,24);t.fillText('DR OPEN    RESET',w/2,52)});
  const lab=new T.Mesh(new T.PlaneGeometry(.7,.18),new T.MeshBasicMaterial({map:lt}));lab.position.set(x,y-.24,.025);g.add(lab);reset={kg,a:0,t:0}}
 // the doors: two stainless leaves hinged at the frame's sides, a key lock in the right one
 const doors=[];for(const s of [-1,1]){const h=new T.Group();h.position.set(s*1.75,3.0,.175);g.add(h);const leaf=part(h,new T.BoxGeometry(1.74,3.5,.05),M.steel,-s*.87,0,0);
  part(h,new T.CylinderGeometry(.03,.03,.02,12),M.mirrorSS,-s*1.62,.2,.03,PI/2);doors.push({h,s,a:0,t:0})}
 g.updateMatrixWorld(true);const W_=v=>v.clone().applyMatrix4(g.matrixWorld),N=new T.Vector3(0,0,-1);
 let open=false;
 // the doors: shut, the whole pair is the target; open, each leaf (where it stands, swung out) -- never across the keys behind them
 const swing=o=>{open=o;for(const d of doors)d.t=o?1:0;AUD.click(W_(new T.Vector3(0,3,0)))};
 INTER.push({p:W_(new T.Vector3(0,3.0,.25)),r:.9,n:N,label:()=>"open the starter's panel doors",use:()=>swing(true),ok:()=>!open});
 for(const d of doors){d.p=new T.Vector3();INTER.push({p:d.p,r:.5,label:()=>"close the starter's panel doors",use:()=>swing(false),ok:()=>open&&d.a>.9})}
 for(const k of keys){const p=W_(k.p);INTER.push({p,r:.12,n:N,label:()=>k.c.id+' generator: '+(k.c.gen?'RUN -- turn to STOP':'STOP -- turn to START'),use:()=>{k.c.gen=!k.c.gen;AUD.click(p)},ok:()=>open})}
 {const p=W_(new T.Vector3(-1.35,1.6,.1));INTER.push({p,r:.12,n:N,label:()=>'turn the recall key to RESET',use:()=>{reset.t=.6;AUD.click(p);for(const k of BK){const grp=ELEV.G[k];if(grp.recall&&![...grp.src].some(s=>typeof s=='number'&&FA.st.floors.has(s)))ELEV.recallClear([...grp.src].find(s=>typeof s=='number'))}},ok:()=>open})}
 // ---- the board
 let acc=0,buzz=0;const AM='#ffb347',DIMC='#3b2a14',WH_='#f2f2f0';
 function draw(){const S=ELEV.status();ctx.fillStyle='#0b0b0c';ctx.fillRect(0,0,1024,640);ctx.font='bold 18px Arial';ctx.textAlign='center';
  const NR=Math.max(...BK.map(k=>ELEV.G[k].floors.length)),rh=Math.min(56,520/NR);   // (one row height for every bank: the sections alike)
  BK.forEach((k,b)=>{const s=S[k];if(!s)return;const x0=12+b*253,fl=ELEV.G[k].floors.slice().sort((p,q)=>q-p);
   ctx.fillStyle='#8c8f93';ctx.font='bold 18px Arial';ctx.fillText('BANK '+k,x0+120,26);
   fl.forEach((F,r)=>{const y=62+r*rh;ctx.fillStyle='#6f7276';ctx.font='14px Arial';ctx.fillText(String(F),x0+16,y+5);
    ctx.fillStyle=s.up.includes(F)?AM:DIMC;ctx.beginPath();ctx.moveTo(x0+34,y+5);ctx.lineTo(x0+44,y-6);ctx.lineTo(x0+54,y+5);ctx.fill();
    ctx.fillStyle=s.down.includes(F)?AM:DIMC;ctx.beginPath();ctx.moveTo(x0+34,y-4);ctx.lineTo(x0+44,y+7);ctx.lineTo(x0+54,y-4);ctx.fill()});
   s.cars.forEach((c,i)=>{const cx=x0+76+i*29;ctx.fillStyle='#8c8f93';ctx.font='12px Arial';ctx.fillText(c.id.replace('PE ',''),cx,46);
    fl.forEach((F,r)=>{const y=62+r*rh,here=c.floor===F;ctx.fillStyle=here?AM:'#241a0c';ctx.beginPath();ctx.arc(cx,y,here?8:5,0,7);ctx.fill()});
    const yb=62+fl.length*rh;ctx.fillStyle=c.dir>0?AM:'#241a0c';ctx.fillText('▲',cx,yb+4);ctx.fillStyle=c.dir<0?AM:'#241a0c';ctx.fillText('▼',cx,yb+20);
    ctx.fillStyle=c.express?'#ff5a3c':'#24120c';ctx.fillText('X',cx,yb+38);
    ctx.fillStyle=c.trouble&&(Math.floor(performance.now()/500)%2)?WH_:'#222';ctx.beginPath();ctx.arc(cx-6,yb+50,4,0,7);ctx.fill();
    ctx.fillStyle=c.insp?WH_:'#222';ctx.beginPath();ctx.arc(cx+6,yb+50,4,0,7);ctx.fill();
    if(c.out||c.stuck){ctx.fillStyle='#ff5a3c';ctx.font='bold 10px Arial';ctx.fillText(c.out?'OUT':'STP',cx,yb+66)}})});   /* (round 076b: out of service after the impact) */
  tex.needsUpdate=true;return Object.values(S).some(s=>s.cars.some(c=>c.trouble))}
 function step(dt){for(const d of doors){d.a+=(d.t-d.a)*Math.min(1,dt*5);const th=d.s*d.a*1.9;d.h.rotation.y=th;d.p.copy(W_(new T.Vector3(d.s*1.75-d.s*.87*Math.cos(th),3.0,.175+d.s*.87*Math.sin(th))))}   // (the leaf's centre)
  if(reset){reset.a+=(reset.t-reset.a)*Math.min(1,dt*10);reset.kg.rotation.z=-reset.a*1.2;if(reset.t>0)reset.t=Math.max(0,reset.t-dt)}
  acc+=dt;if(acc>.25){acc=0;const tr=draw();if(tr&&open)buzz+=.25;else buzz=0}}
 draw();KIT.take(gs);return{step,draw}})();
