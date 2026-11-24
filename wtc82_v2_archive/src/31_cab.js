// ---------------------------------------------------------------------------------------------------------------
// ELEVATOR CABS AND THEIR FIXTURES (built for ELEV).  A-AB-222 / 223 / 224 (cab plans, sections, ceilings), A-AB-225 (indicators),
// O&M Manual 20 figs 2.16-2.20, 2.43-2.44, 4.14 (panels, service cabinets, firemen's panel), photos of the 1990s modernized panels.
// Car frame: x across the entrance (+x = the right as you face the doors from inside), y up from the platform, z into the car from
// the hoistway face of the entrance wall.  In order from the hoistway: the running clearance, the car sill (grooved aluminum, the
// door guide groove), the car doors, the front wall (its returns stand in front of the doors), the cab.
//   local    PE 75-80: wood veneer side / back panels on a stainless base, stainless front, luminous ceiling (lamps 9" o.c. over a
//            white translucent sheet, a metal mesh ceiling in two panels under it framed by a sloped stainless cove), round
//            handrails; one car operating panel right of the door (firemen's service at the top, the speaker and push-to-talk,
//            the buttons with their braille plates); the service cabinet under it
//   freight  FE 50: stainless panels, diamond plate floor (raised lugs), stainless light coves with their tubes along both sides,
//            flat handrail and bumper rail; the attendant car operating panel on the right side wall (fig 2.44: touch buttons,
//            the car travel direction indicators over each, the floor indicator), the firemen's emergency panel, the service
//            cabinet and the car telephone on the return beside the door (fig 2.43)
//   combo    CE 6: the shuttle plan (angled corners at both entrances), pink panels between polished stainless trims, six
//            coffers each with a mesh panel in a polished square frame; at each entrance the attendant panel (fig 4.14) on the
//            left side wall and the floor selector (front / rear for 1 and 107) on the right, the service cabinet under it
// ---------------------------------------------------------------------------------------------------------------
const CAB=(()=>{
 // (the shuttles' depth: inside their hoistway at 78 -- Elec Cl N's wall closes PE 18 / 19's at z -37.27; at 11.2 the far doors stood in it)
 const DIM={local:{w:7.79,d:4.8,h:8.0},combo:{w:6.9,d:12.6,h:9.0},shuttle:{w:7.6,d:10.8,h:9.0},freight:{w:7.6,d:7.9,h:9.0}},FZ=.62,SH=.14;   // FZ: the cab's front face; SH: shell outside the walls
 const P_=TX.paint,fbm=TX.fbm,hash=TX.hash;
 // ---- textures (one repeat = 2 ft unless noted)
 const brushT=(S,base,k,seed)=>{const row=new Float32Array(S);for(let y=0;y<S;y++)row[y]=(fbm(0,y/S*48,48,4,seed)-.5)*k*1.4+(hash(1,y,seed+1)-.5)*k*.8;
  return P_(S,S,(u,v,x,y)=>{const n=row[y]+(fbm(u*3,v*S/2,3,3,seed+2)-.5)*k*.9+(hash(x>>4,y,seed+3)-.5)*k*.3;return[base+n,base+n+1.5,base+n+4]})};
 const woodT=P_(512,1024,(u,v,x,y)=>{const w=fbm(u*4,v*1,4,3,41),q=u*38+w*2.2,g=Math.pow(Math.abs(Math.sin(q*3.1416)),6),   // quartered cherry: straight grain, a soft figure
  pore=hash(x,y>>3,42)<.05?-10:0,f=(fbm(u*24,v*2,24,2,43)-.5)*14,fig=(fbm(u*2,v*8,2,3,44)-.5)*18;return[150-g*34+f+fig+pore,92-g*24+f*.7+fig*.6+pore*.7,58-g*14+f*.4+fig*.3+pore*.5]});
 const pinkT=P_(256,256,(u,v,x,y)=>{const n=(fbm(u*6,v*6,6,4,51)-.5)*18+(hash(x,y,52)-.5)*5;return[218+n,164+n*.8,168+n*.8]});
 const matteT=P_(256,256,(u,v,x,y)=>{const n=(fbm(u*5,v*5,5,4,81)-.5)*9+(hash(x,y,82)-.5)*4;return[206+n,208+n,205+n]});
 const carpetT=P_(256,256,(u,v,x,y)=>{const t=(hash(x,y,61)-.5)*26,w=(fbm(u*24,v*24,24,2,62)-.5)*12,s=hash(x,y,63)<.025?18:0;return[54+t+w+s,58+t+w+s,72+t*1.1+w+s]});
 const plateT=P_(256,256,(u,v,x,y)=>{const n=(hash(x,y,71)-.5)*14+(fbm(u*8,v*8,8,3,72)-.5)*16;let c=128+n;   // 1 ft: 8 x 8 lugs, alternating diagonals
  const cu=u*8,cv=v*8,iu=Math.floor(cu),iv=Math.floor(cv),fu=cu-iu-.5,fv=cv-iv-.5,s=(iu+iv)%2?1:-1,a=(fu+s*fv)/1.414,b=(fu-s*fv)/1.414,e=a*a/.13+b*b/.012;
  if(e<1)c+=28*(1-e)+(b*s>0?14:-10);else if(e<1.35)c-=22;return[c,c+2,c+5]});
 const meshT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.clearRect(0,0,128,128);
  for(let i=0;i<=128;i+=16)for(const [col,wd] of [['#6d7174',5],['#e4e6e8',3]]){g.strokeStyle=col;g.lineWidth=wd;g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.moveTo(0,i);g.lineTo(128,i);g.stroke()}return c})();
 const lampT=P_(64,256,(u,v)=>{const k=Math.cos(v*6.2832*2.67);return[236+16*k,232+16*k,222+16*k]});   // 1 ft across: the tubes behind the sheet, 9" o.c.
 const tx=(c,r)=>{const t=TX.tex(c);t.repeat.set(r,r);return t};
 const L_=o=>new T.MeshLambertMaterial(o),B_=o=>new T.MeshBasicMaterial(o);
 const M={matte:L_({map:tx(matteT,.5)}),ss:L_({map:tx(brushT(512,206,20,11),.5)}),ss7:L_({map:tx(brushT(256,224,7,21),.5)}),wood:L_({map:tx(woodT,.5)}),pink:L_({map:tx(pinkT,.5)}),green:L_({map:tx(TX.verde(256,98),.5)}),
  carpet:L_({map:tx(carpetT,1)}),plate:L_({map:tx(plateT,1)}),lug:L_({color:0xa4a8ad}),al:L_({color:0xc4c7ca}),dark:L_({color:0x1d1e20}),black:L_({color:0x121314}),
  enamel:L_({color:0xeeeeea}),brass:L_({color:0xb89548}),red:L_({color:0xa3201a}),ivory:L_({color:0xe8e2cf}),
  mesh:L_({map:tx(meshT,1),transparent:true,alphaTest:.3,side:T.DoubleSide}),triOff:L_({color:0x3a1810}),
  tri:B_({color:0xffa030}),litRing:B_({color:0xff3420}),jewelOff:L_({color:0x4a1510}),jewel:B_({color:0xff4026})};
 // ---- printed faces: a label atlas (ADA plates, 128 px cells) and a touch-button atlas (black glass with the number; lit), 64 px cells
 function atlas(W,H,cell,lit){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),t=new T.CanvasTexture(c);t.anisotropy=8;
  const map=new Map(),cols=W/cell;let n=0;const mat=lit?B_({map:t}):L_({map:t});
  return{mat,cell(key,draw){if(map.has(key))return map.get(key);const i=n++,x=(i%cols)*cell,y=Math.floor(i/cols)*cell;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,cell,cell);g.clip();draw(g,cell);g.restore();
   t.needsUpdate=true;const r=[x/W,1-(y+cell)/H,cell/W,cell/H];map.set(key,r);return r}}}
 scn.add(new T.AmbientLight(0xffffff,.42));   // (the cabs' Lambert materials only: the building's own shader ignores it)
 const LBL=atlas(2048,1024,128),TCH=atlas(1024,1024,64),TCL=atlas(1024,1024,64,true);
 const face=(geo,r)=>{const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,r[0]+uv.getX(i)*r[2]);uv.setY(i,r[1]+uv.getY(i)*r[3])}return geo};
 const ICON={open:(g,s)=>{g.beginPath();g.moveTo(s*.47,s*.32);g.lineTo(s*.25,s*.5);g.lineTo(s*.47,s*.68);g.moveTo(s*.53,s*.32);g.lineTo(s*.75,s*.5);g.lineTo(s*.53,s*.68);g.fill();g.fillRect(s*.485,s*.26,s*.03,s*.48)},
  close:(g,s)=>{g.beginPath();g.moveTo(s*.25,s*.32);g.lineTo(s*.47,s*.5);g.lineTo(s*.25,s*.68);g.moveTo(s*.75,s*.32);g.lineTo(s*.53,s*.5);g.lineTo(s*.75,s*.68);g.fill();g.fillRect(s*.485,s*.26,s*.03,s*.48)},
  bell:(g,s)=>{g.beginPath();g.moveTo(s*.3,s*.62);g.quadraticCurveTo(s*.34,s*.26,s*.5,s*.25);g.quadraticCurveTo(s*.66,s*.26,s*.7,s*.62);g.closePath();g.fill();g.fillRect(s*.26,s*.62,s*.48,s*.05);g.beginPath();g.arc(s*.5,s*.71,s*.05,0,6.3);g.fill()},
  stop:(g,s)=>{g.lineWidth=s*.04;g.beginPath();for(let i=0;i<8;i++){const a=PI/8+i*PI/4;g.lineTo(s*.5+Math.cos(a)*s*.22,s*.47+Math.sin(a)*s*.22)}g.closePath();g.stroke();
   g.beginPath();g.moveTo(s*.4,s*.37);g.lineTo(s*.6,s*.57);g.moveTo(s*.6,s*.37);g.lineTo(s*.4,s*.57);g.stroke()},
  phone:(g,s)=>{g.lineWidth=s*.07;g.lineCap='round';g.beginPath();g.arc(s*.5,s*.62,s*.22,PI*1.15,PI*1.85);g.stroke();g.fillRect(s*.28,s*.32,s*.12,s*.1);g.fillRect(s*.6,s*.32,s*.12,s*.1)}};
 const brl=(g,s,txt,y)=>{g.fillStyle='#cfcfc8';const cells=/^\d+$/.test(txt)?['#',...txt]:[...txt.slice(0,3)];cells.forEach((ch,i)=>{const dots=BRL[ch]||[1,3,4];for(const d of dots){
  const x=s*.5+(i-(cells.length-1)/2)*s*.18+(d>3?s*.03:-s*.03),yy=y+((d-1)%3)*s*.055;g.beginPath();g.arc(x,yy,s*.018,0,6.3);g.fill()}})};
 // an ADA plate: black, the floor (or the symbol) in white, the braille under it
 const lblCell=key=>LBL.cell('l:'+key,(g,s)=>{g.fillStyle='#121212';g.fillRect(0,0,s,s);g.fillStyle='#f4f4ef';g.textAlign='center';g.textBaseline='middle';
  if(ICON[key])ICON[key](g,s);else if(key=='blank'){g.fillStyle='#262626';g.beginPath();g.arc(s*.5,s*.42,s*.08,0,6.3);g.fill()}
  else{fitFont(g,key,s*.52,'bold',s*.86);g.fillText(key,s*.5,s*.4)}brl(g,s,key=='blank'?'':String(key).replace(/[FR]$/,''),s*.74)});
 const textCell=(key,txt,bg,fg,px)=>LBL.cell('t:'+key,(g,s)=>{g.fillStyle=bg;g.fillRect(0,0,s,s);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=txt.split('\n');
  L.forEach((t,i)=>{fitFont(g,t,px||s*.22,'bold',s*.94);g.fillText(t,s*.5,s*(.5+(i-(L.length-1)/2)*.26))})});
 // a touch button's glass: dark, the number etched; lit: glowing amber
 const tchCell=(key,lit)=>(lit?TCL:TCH).cell(key,(g,s)=>{const gr=g.createRadialGradient(s*.45,s*.4,2,s*.5,s*.5,s*.5);gr.addColorStop(0,lit?'#ffcf80':'#2a2c2f');gr.addColorStop(1,lit?'#e06a10':'#08090a');
  g.fillStyle=gr;g.fillRect(0,0,s,s);g.fillStyle=lit?'#fff8e8':'#c8cacc';g.textAlign='center';g.textBaseline='middle';const L=key.split('\n');
  L.forEach((t,i)=>{fitFont(g,t,s*(L.length>1?.26:.42),'bold',s*.82);g.fillText(t,s*.5,s*(.52+(i-(L.length-1)/2)*.28))})});
 // ---- the position indicator: red seven-segment digits (the unlit segments faintly visible) and the travel arrow, alarm-clock style
 const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcfgd',B:'fedcg','-':'g',' ':''};
 function drawPI(c,txt){const t=c.pi,g=t.image.getContext('2d'),W=t.image.width,H=t.image.height;g.fillStyle='#0d0202';g.fillRect(0,0,W,H);
  const seg=(x,y,w,h,on)=>{const sk=.12,P=(px,py)=>[x+px+(h-py)*sk,y+py],k=w*.13,polys={a:[[k,0],[w-k,0],[w-2*k,k],[2*k,k]],d:[[2*k,h-k],[w-2*k,h-k],[w-k,h],[k,h]],
    g:[[k*1.2,h/2],[2*k,h/2-k/2],[w-2*k,h/2-k/2],[w-k*1.2,h/2],[w-2*k,h/2+k/2],[2*k,h/2+k/2]],f:[[0,k],[k,2*k],[k,h/2-k*.7],[0,h/2-k*.2]],b:[[w,k],[w,h/2-k*.2],[w-k,h/2-k*.7],[w-k,2*k]],
    e:[[0,h/2+k*.2],[k,h/2+k*.7],[k,h-2*k],[0,h-k]],c:[[w,h/2+k*.2],[w,h-k],[w-k,h-2*k],[w-k,h/2+k*.7]]};
   for(const sname in polys){const lit=on.includes(sname);g.fillStyle=lit?'#ff2a12':'#2c0604';g.shadowColor='#ff3010';g.shadowBlur=lit?9:0;g.beginPath();for(const [px,py] of polys[sname])g.lineTo(...P(px,py));g.closePath();g.fill()}g.shadowBlur=0};
  const dw=W*.17,dh=H*.7,y=H*.15,s=txt.slice(1).padStart(3,' ');
  for(let i=0;i<3;i++)seg(W*.34+i*(dw+W*.05),y,dw,dh,SEG[s[i]]||'');
  for(const [d,on] of [[1,txt[0]=='↑'],[-1,txt[0]=='↓']]){g.fillStyle=on?'#ff2a12':'#2c0604';g.shadowColor='#ff3010';g.shadowBlur=on?9:0;const cx=W*.15,cy=H*.5+(d>0?-H*.2:H*.2);
   g.beginPath();g.moveTo(cx,cy-d*H*.17);g.lineTo(cx+W*.075,cy+d*H*.05);g.lineTo(cx-W*.075,cy+d*H*.05);g.closePath();g.fill()}g.shadowBlur=0;t.needsUpdate=true}
 // ---- geometry helpers
 const B=(sx,sy,sz)=>{const g=new T.BoxGeometry(sx,sy,sz),n=g.attributes.normal,uv=g.attributes.uv;   // UVs in feet on every face
  for(let i=0;i<n.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),[a,b]=ax>.5?[sz,sy]:ay>.5?[sx,sz]:[sx,sy];uv.setX(i,uv.getX(i)*a);uv.setY(i,uv.getY(i)*b)}return g};
 const box=(par,sx,sy,sz,m,x,y,z,ry)=>{const k=part(par,B(sx,sy,sz),m,x,y,z);if(ry)k.rotation.y=ry;return k};
 // a flat polygon (3D points, convex), both faces
 function poly(par,pts,m){const g=new T.BufferGeometry(),P=[],N=[],U=[],a=pts[0],e1=pts[1].map((v,i)=>v-a[i]),e2=pts[2].map((v,i)=>v-a[i]);
  const n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]],l=Math.hypot(...n);for(let k=0;k<3;k++)n[k]/=l;
  for(const s of [1,-1])for(let i=1;i+1<pts.length;i++){const tri=s>0?[a,pts[i],pts[i+1]]:[a,pts[i+1],pts[i]];for(const p of tri){P.push(...p);N.push(n[0]*s,n[1]*s,n[2]*s);U.push(p[0]+p[2],p[1])}}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));
  return part(par,g,m,0,0,0)}
 const LG=par=>par.userData.L||(par.userData.L=G_(par,0,0,0));   // a panel's lit overlays (not merged)
 const G_=(par,x,y,z,ry)=>{const g=new T.Group();g.position.set(x,y,z);if(ry)g.rotation.y=ry;par.add(g);return g};
 const DISC=new T.CylinderGeometry(.064,.064,.025,28),BEZ=new T.TorusGeometry(.07,.012,8,28),RING=new T.TorusGeometry(.074,.011,6,28),
  TDISC=new T.CylinderGeometry(.052,.052,.02,22),TRING=new T.TorusGeometry(.058,.009,6,22),SCREW=new T.SphereGeometry(.018,10,6,0,6.3,0,1.6),HOLE=new T.CylinderGeometry(.011,.011,.006,8);
 const TRI=(()=>{const s=new T.Shape();s.moveTo(-.025,-.018);s.lineTo(.025,-.018);s.lineTo(0,.024);s.lineTo(-.025,-.018);return xt(s,.012,0)})();
 // a stainless faceplate (its four screws); the panel's front is at z = .03
 const PHX=4.13/2+.68,PHY=3.05,d3=c=>c.C.d/3;   // FE 50: the telephone recess's centre on the return; the car operating panel's bay
 function plate(par,w,h,m){box(par,w,h,.03,m||M.ss,0,0,.015);for(const sx of [-1,1])for(const sy of [-1,1])part(par,SCREW,M.ss7,sx*(w/2-.06),sy*(h/2-.06),.03,PI/2)}
 // ---- one car
 function build(c,api){const t=c.grp.type,ang=t=='combo'||t=='shuttle',combo=ang,D=c.lenWant?Object.assign({},DIM[t],{d:c.lenWant-(combo?2*FZ:FZ+.12)}):DIM[t],{w,d,h}=D,g=c.g,dw=c.dw,dh=c.dh,L=combo?2*FZ+d:FZ+d+.12;   /* (c.lenWant: front door line to rear door line) */   // combo: a walk-through car, an entrance at each end (CE 6; the shuttles: in at the ground lobby's side, out at the sky lobby's)
  Object.assign(c,{C:D,fz:FZ,len:L,btns:[],flit:{},klit:{},tris:{},keys:[],stops:[],cabs:[],phones:[],jewels:[],cols:[],dcols:[],panels:[],light:true});
  const S=G_(g,0,0,0);                                                                   // the fixed parts (merged at the end)
  c.glow=B_({color:0xfff8ea});c.glowT=B_({map:tx(lampT,1),color:0xffffff});c.tube=B_({color:0xfffcf4});
  const col=(x,z,hx,hz,y0,y1,lr)=>{const q={lx:x,lz:z,hx,hz,lr:lr||0,c:1,s:0,cx:0,cz:0,y0,y1,dy0:y0,dy1:y1};c.cols.push(q);return q};
  // platform, floor, shell (dark, closed all round: the cab is sealed from the hoistway)
  const X=w/2+SH;box(S,2*X,.28,L-.06,M.dark,0,-.16,(L+.06)/2);
  if(t=='freight')lugs(S,w,d);
  box(S,w,.02,L-(combo?.72:.36+.12),t=='freight'?M.plate:M.carpet,0,-.01,combo?L/2:(.36+FZ+d)/2);
  for(const sx of [-1,1])box(S,.04,h+1.05,L-.06,M.dark,sx*(X+.02),(h+1.05)/2-.3,(L+.06)/2);box(S,2*X+.08,.04,L-.06,M.dark,0,h+.77,(L+.06)/2);
  if(!combo)box(S,2*X+.08,h+1.05,.04,M.dark,0,(h+1.05)/2-.3,L+.02);
  col(-w/2-.04,L/2,.06,L/2,0,h+.7);col(w/2+.04,L/2,.06,L/2,0,h+.7);if(!combo)col(0,FZ+d+.06,X,.06,0,h+.7);
  // the entrances: the near one (in use) and, on a walk-through car, the far one (CE 6's front doors, served at 1 and 107; the shuttles' ground lobby side; shut here)
  entrance(c,G_(g,0,0,0),true,api,S);if(combo)entrance(c,G_(g,0,0,L,PI),false,api,S);
  // walls between them
  const cl=ang?w/2-(dw/2+.15):0,z0=FZ+cl,z1=FZ+d-(combo?cl:0),wallM=t=='local'?M.wood:t=='combo'?M.pink:t=='shuttle'?M.green:M.matte,nP=t=='combo'?6:t=='shuttle'?5:t=='freight'?3:2;
  const panels=(x,za,zb,n,face)=>{const sgn=Math.sign(x);box(S,.05,.33,zb-za,M.ss,x-sgn*.025,.165,(za+zb)/2);                  // stainless base
   const tr=ang?.06:.03;for(let i=0;i<n;i++){const a=za+i*(zb-za)/n+tr/2,b=za+(i+1)*(zb-za)/n-tr/2;box(S,.05,h-.36,b-a,t=='freight'&&sgn>0&&i==0?M.ss:wallM,x-sgn*.025,.33+(h-.33)/2+.005,(a+b)/2)}
   for(let i=1;i<n;i++){const z=za+i*(zb-za)/n;box(S,.03,h-.33,tr,ang?M.ss7:M.dark,x-sgn*.015,.33+(h-.33)/2,z)}};
  for(const sx of [-1,1])panels(sx*w/2,z0,z1,nP);
  if(!combo){const z=FZ+d,n=t=='freight'?3:4;box(S,w,.33,.05,M.ss,0,.165,z+.025);for(let i=0;i<n;i++){const a=-w/2+i*w/n+.015,b=-w/2+(i+1)*w/n-.015;box(S,b-a,h-.36,.05,wallM,(a+b)/2,.33+(h-.33)/2+.005,z+.025)}
   for(let i=1;i<n;i++)box(S,ang?.06:.03,h-.33,.03,ang?M.ss7:M.dark,-w/2+i*w/n,.33+(h-.33)/2,z+.015)}
  // rails: round stainless handrails on standoffs (passenger), a flat handrail and a bumper rail (freight)
  const rail=(x0,z0_,x1,z1_,y,r)=>{const len=Math.hypot(x1-x0,z1_-z0_),k=part(S,new T.CylinderGeometry(r,r,len,14),M.ss7,(x0+x1)/2,y,(z0_+z1_)/2);k.rotation.order='YXZ';k.rotation.set(PI/2,Math.atan2(x1-x0,z1_-z0_),0);
   for(const q of [.08,.92]){const bx=x0+(x1-x0)*q,bz=z0_+(z1_-z0_)*q,ox=Math.abs(x1-x0)<.01?Math.sign(x0)*.09:0,oz=Math.abs(x1-x0)<.01?0:.09;box(S,.03+Math.abs(ox),.03,.03+oz,M.ss7,bx+ox/2,y,bz+oz/2)}};
  if(t=='local'){for(const sx of [-1,1])rail(sx*(w/2-.17),FZ+.4,sx*(w/2-.17),FZ+d-.4,3.0,.0625);rail(-w/2+.4,FZ+d-.17,w/2-.4,FZ+d-.17,3.0,.0625)}
  if(ang)for(const sx of [-1,1])rail(sx*(w/2-.17),z0+.45,sx*(w/2-.17),z1-.45,3.0,.0625);   // (no rail across either entrance)
  if(t=='freight'){const fr=(x,z,nx,nz,L)=>{for(const [y,hand] of [[3.25,true],[1.0,false]]){const R=G_(S,x,y,z,Math.atan2(nx,nz)),hh=hand?.3:.5,o=.13;   // local x along it, +z off the wall
     if(hand){box(R,L,hh-.04,.04,M.ss7,0,0,0);for(const sy of [-1,1]){const k=part(R,new T.CylinderGeometry(.02,.02,L,12),M.ss7,0,sy*(hh/2-.02),0);k.rotation.z=PI/2}
      for(const sx of [-1,1]){box(R,.04,hh-.04,o,M.ss7,sx*(L/2-.02),0,-o/2);for(const sy of [-1,1]){const k=part(R,new T.CylinderGeometry(.02,.02,o,10),M.ss7,sx*(L/2-.02),sy*(hh/2-.02),-o/2);k.rotation.x=PI/2}}}   // the face, its rounded edges, the returns
     else{box(R,L,hh,.03,M.ss7,0,0,0);for(const sy of [-1,1])box(R,L,.025,o,M.ss7,0,sy*(hh/2-.0125),-o/2);for(const sx of [-1,1])box(R,.025,hh,o,M.ss7,sx*(L/2-.0125),0,-o/2)}   // the channel, its flanges, end caps
     const n=Math.max(2,Math.round(L/2.4));for(let i=0;i<n;i++){const bx=-L/2+.35+i*(L-.7)/(n-1);box(R,.07,.09,o-.03,M.ss,bx,0,-o/2-.01);box(R,.16,.2,.015,M.ss,bx,0,-o+.0075);   // standoffs on wall plates
      for(const sy of [-1,1])part(R,SCREW,M.ss7,bx,sy*.07,-o+.015,PI/2)}}};
   for(const sx of [-1,1]){const za=sx>0?FZ+d/3+.08:FZ+.5,zb=FZ+d-.2;fr(sx*(w/2-.05-.13),(za+zb)/2,-sx,0,zb-za)}fr(0,FZ+d-.13,0,-1,w-.6)}
  // ceiling
  if(t=='local')ceilLocal(c,S,w,d,h);else if(t=='freight')ceilFreight(c,S,w,d,h);else ceilCombo(c,S,w,d,h,cl);   // (the shuttles: CE 6's coffers)
  c.lamp={intensity:ang?1.7:1.5,dist:ang?20:14,p:new T.Vector3(0,h-.5,FZ+d/2)};                                           // (lit by a pooled light: see lights)
  // merge the fixed parts per material
  KIT.compact(S);for(const q of c.cols.concat(c.dcols))DYN.push(q);
  c.floor={lx:0,lz:(L+.06)/2,hx:w/2+.2,hz:(L-.06)/2,lr:0,c:1,s:0,cx:0,cz:0,y0:-.3,y1:0,dy0:-.3,dy1:0};DYNF.push(c.floor);
  c.drawPI=txt=>drawPI(c,txt);drawPI(c,' '+c.at)}
 // ---- an entrance in its own frame (eg: z from the hoistway into the car; the far one is turned round)
 function entrance(c,eg,near,api,S0){const {w,h}=c.C,dw=c.dw,dh=c.dh,t=c.grp.type,combo=t=='combo'||t=='shuttle',F=G_(eg,0,0,0),X=w/2;
  const toCar=(x,z)=>near?[x,z]:[-x,c.len-z],cl=combo?w/2-(dw/2+.15):0;
  const col=(x,z,hx,hz,y0,y1,lr,to)=>{const [cx,cz]=toCar(x,z);const q={lx:cx,lz:cz,hx,hz,lr:lr||0,c:1,s:0,cx:0,cz:0,y0,y1,dy0:y0,dy1:y1};(to||c.cols).push(q);return q};   // to: the list it goes in (the door panels' own)
  // car sill: grooved aluminum, the door guide grooves; the toe guard under its edge
  box(F,dw+.3,.03,.3,M.al,0,-.015,.21);for(let z=.08;z<.36;z+=.026){if(Math.abs(z-.2)<.035)continue;box(F,dw+.26,.006,.01,M.ss7,0,.003,z)}box(F,dw+.26,.004,.05,M.black,0,.0,.2);
  box(F,dw+.3,1.8,.03,M.dark,0,-1.17,.075);
  // the car doors: center-opening, one panel a side (CE 6: two-speed, two panels a side, staggered).  The panels lap each other at
  // the center, the returns at the sides and the transom at the top, so closed there is no seam to see through
  const k=combo?2:1,dh2=dh+.06;
  for(const sg of [-1,1])for(let j=0;j<k;j++){const pw=dw/2/k+(j==k-1?.12:.03),x0=j*dw/2/k-.015+pw/2,z=k>1?(j?.265:.17):.225,m=new T.Mesh(B(pw,dh2,.07),M.ss);m.position.set(sg*x0,dh2/2,z+(sg>0?.004:0));if(j==0){const sm=new T.Mesh(new T.BoxGeometry(.014,dh2-.006,.074),M.black);sm.position.x=-sg*(pw/2-.004);m.add(sm)}   // the meeting edge (the seam: proud of the panel's edge)
   if(near){eg.add(m);const q=col(0,z,pw/2,.035,0,dh2,0,c.dcols);c.panels.push({m,sg,j,k,q,x0:m.position.x})}else{eg.add(m);const q=col(m.position.x,z,pw/2,.035,0,dh2,0,c.dcols);(c.panelsR=c.panelsR||[]).push({m,sg,j,k,q,x0:m.position.x})}}   /* (phase 3: the far doors work the rear entrances) */   // (the far doors: in the far entrance's own frame, as the near ones, shut)   // (the far doors stay shut: one collider across them)
  // the front wall: returns from the opening to the side walls, the transom over the doors (the position indicator in it), the
  // head over the door pockets up to the car top; on CE 6 the angled corners from the returns to the side walls
  const rz0=.32,rz=FZ-rz0;for(const sg of [-1,1]){const xa=dw/2,xb=X+SH;
   if(t=='freight'&&near&&sg>0){const [h0,h1,v0,v1,dp]=[PHX-.34,PHX+.34,PHY-.55,PHY+.55,.2];        // the car telephone's recess (no door)
    box(F,h0-xa,h+.75,rz,M.ss,(xa+h0)/2,(h+.75)/2,rz0+rz/2);box(F,xb-h1,h+.75,rz,M.ss,(h1+xb)/2,(h+.75)/2,rz0+rz/2);
    box(F,h1-h0,v0,rz,M.ss,(h0+h1)/2,v0/2,rz0+rz/2);box(F,h1-h0,h+.75-v1,rz,M.ss,(h0+h1)/2,(v1+h+.75)/2,rz0+rz/2);box(F,h1-h0,v1-v0,rz-dp,M.ss,(h0+h1)/2,(v0+v1)/2,rz0+(rz-dp)/2);
    box(F,h1-h0,v1-v0,.01,M.black,(h0+h1)/2,(v0+v1)/2,FZ-dp+.005);for(const [a,b] of [[h0,h0+.01],[h1-.01,h1]])box(F,.01,v1-v0,dp,M.ss7,(a+b)/2,(v0+v1)/2,FZ-dp/2);
    for(const yy of [v0+.005,v1-.005])box(F,h1-h0,.01,dp,M.ss7,(h0+h1)/2,yy,FZ-dp/2)}
   else box(F,xb-xa,h+.75,rz,M.ss,sg*(xa+xb)/2,(h+.75)/2,rz0+rz/2);col(sg*(xa+xb)/2,rz0+rz/2,(xb-xa)/2,rz/2,0,h)
   box(F,.012,dh,rz,M.ss7,sg*(xa+.006),dh/2,rz0+rz/2)}                                                       // (the return's jamb, polished)
  box(F,dw,h+.75-dh,rz,M.ss,0,dh+(h+.75-dh)/2,rz0+rz/2);col(0,rz0+rz/2,dw/2,rz/2,dh,h);box(F,dw,.012,rz,M.ss7,0,dh-.006,rz0+rz/2);
  box(F,2*X+2*SH,h+.75-dh-.065,.26,M.dark,0,dh+.065+(h+.75-dh-.065)/2,.19);                                   // over the door pockets
  for(const sg of [-1,1])box(F,X+SH-dw/2,dh+.07,.02,M.dark,sg*(dw/2+X+SH)/2,(dh+.07)/2,.1);                   // the pockets closed off from the hoistway
  if(combo)for(const sg of [-1,1]){const xa=dw/2+.15,len=cl*1.414;box(F,.05,h,len,M.ss,sg*(xa+cl/2)+sg*.02,h/2,FZ+cl/2,sg*PI/4);col(sg*(xa+cl/2+.05),FZ+cl/2+.05,.05,len/2,0,h,sg*PI/4)
   box(F,.15,h,.05,M.ss,sg*(dw/2+.075),h/2,FZ-.02)}
  // the position indicator in the transom
  if(!c.pi){const cv=document.createElement('canvas');cv.width=256;cv.height=96;c.pi=new T.CanvasTexture(cv);c.piMat=B_({map:c.pi})}
  const yi=dh+Math.min(.42,(h-dh)/2);box(F,.86,.34,.02,M.black,0,yi,FZ+.01);const pm=new T.Mesh(new T.PlaneGeometry(.74,.27),c.piMat);pm.position.set(0,yi,FZ+.022);eg.add(pm);
  // the panels
  if(t=='local')(c.grp.sub?copSub:copLocal)(c,G_(F,dw/2+.3+.65,0,FZ),api,near);
  else if(t=='freight'){copFreight(c,G_(F,X-.05,0,FZ+d3(c)/2,-PI/2),api);firemenFreight(c,G_(F,PHX,0,FZ),api)}
  else for(const sg of [-1,1]){const xa=dw/2+.15,g2=G_(F,sg*(xa+cl/2)-sg*.004,0,FZ+cl/2+.004,-sg*PI/4);   // CE 6: in the angled panels beside the doors
   if(sg<0)copAttendant(c,g2,api);else copSelector(c,g2,api)}
  KIT.compact(F)}
 // ---- buttons
 // ADA (after the modernization): a raised stainless bezel round a concave stainless button, the black braille plate to its left;
 // registered: a red ring.  o: {k, f, lbl}
 function adaBtn(c,par,x,y,o,api){const s=o.s||1,lit=o.k!='dead'&&(o.f==null||c.func.includes(o.f))&&o.k!='stop';part(par,BEZ,M.ss7,x,y,.04).scale.setScalar(s);part(par,DISC,M.ss,x,y,.042,PI/2).scale.set(s,1,s);
  if(o.lbl)lblPlate(par,x-.2*s,y,o.lbl,o.ps||s);
  let lm=null;if(lit){lm=new T.Mesh(RING,M.litRing);lm.scale.setScalar(s);lm.position.set(x,y,.046);lm.visible=false;LG(par).add(lm)}
  return reg(c,par,x,y,o,lm,.075*s,api)}
 // original touch button (fig 2.44 / 4.14): black glass in a stainless ring, the number in it; registered: it glows
 function touchBtn(c,par,x,y,o,api){part(par,TRING,M.ss7,x,y,.036);part(par,TDISC,M.black,x,y,.04,PI/2);const key=o.txt||String(o.lbl);
  const f=new T.Mesh(face(new T.CircleGeometry(.05,20),tchCell(key)),TCH.mat);f.position.set(x,y,.0505);par.add(f);let lm=null;
  if(o.f!=null&&c.func.includes(o.f)||o.k=='open'||o.k=='close'||o.k=='go'){lm=new T.Mesh(face(new T.CircleGeometry(.05,20),tchCell(key,true)),TCL.mat);lm.position.set(x,y,.051);lm.visible=false;LG(par).add(lm)}
  return reg(c,par,x,y,o,lm,.065,api)}
 function reg(c,par,x,y,o,lm,r,api){const b={k:o.k,f:o.f,x,y,z:.05,pg:par,lit:lm};if(lm){if(o.f!=null)(c.flit[o.f]=c.flit[o.f]||[]).push(lm);else(c.klit[o.k]=c.klit[o.k]||[]).push(lm)}
  b.inter={p:new T.Vector3(),n:new T.Vector3(),r,b,c,label:()=>api.label(c,b),use:()=>api.press(c,b),ok:()=>c.inside&&(!b.cab||b.cab.a>1.2)};INTER.push(b.inter);c.btns.push(b);return b}
 // the car travel direction indicators over a button: up and down triangles, lit for a waiting hall call
 function tris(c,par,x,y,f){if(f==null)return;const t=c.tris[f]=c.tris[f]||{1:[],'-1':[]};
  for(const d of [1,-1]){const tx_=x+d*-.032,m=part(par,TRI,M.triOff,tx_,y,.03);if(d<0)m.rotation.z=PI;const l=new T.Mesh(TRI,M.tri);l.position.set(tx_,y,.032);if(d<0)l.rotation.z=PI;l.visible=false;LG(par).add(l);t[d].push(l)}}
 // the STOP switch: a red mushroom, pushed in = stopped, pulled out = run ("PUSH TO STOP / PULL TO RUN" on its cap)
 function stopSw(c,par,x,y,s,api){const gq=G_(par,x,y,0);part(gq,new T.CylinderGeometry(.075*s,.075*s,.03,24),M.ss7,0,0,.045,PI/2);const m=G_(gq,0,0,.1);
  part(m,new T.CylinderGeometry(.028*s,.028*s,.1,12),M.red,0,0,-.04,PI/2);part(m,new T.CylinderGeometry(.07*s,.074*s,.045,28),M.red,0,0,.02,PI/2);
  const f=new T.Mesh(face(new T.CircleGeometry(.066*s,24),textCell('stopcap','PUSH TO\nSTOP\nPULL TO RUN','#a3201a','#f2e8e0',26)),LBL.mat);f.position.z=.043;m.add(f);c.stops.push(m);
  const b=reg(c,par,x,y,{k:'stop'},null,.08,api);b.sm=m;return b}
 // the firemen's key switch (OFF / ON): the cylinder and its key, which turns
 function keySw(c,par,x,y,api,k){part(par,new T.CylinderGeometry(.045,.045,.03,20),M.ss7,x,y,.045,PI/2);part(par,new T.CylinderGeometry(.03,.03,.012,16),M.brass,x,y,.062,PI/2);
  const kg=G_(par,x,y,.065);part(kg,new T.BoxGeometry(.012,.05,.04),M.brass,0,0,.02);part(kg,xt(rrect(.08,.06,.025),.012,.002),M.brass,0,0,.05).rotation.y=PI/2;c.keys.push(kg);
  const b=reg(c,par,x,y,{k:k||'key'},null,.07,api);b.kg=kg;return b}
 function jewel(c,par,x,y){part(par,new T.CylinderGeometry(.045,.045,.02,18),M.ss7,x,y,.04,PI/2);const j=part(par,new T.SphereGeometry(.035,16,8,0,6.3,0,1.6),M.jewelOff,x,y,.05,PI/2);c.jewels.push(j)}
 function grille(par,x,y){part(par,new T.CylinderGeometry(.17,.17,.012,32),M.ss7,x,y,.036,PI/2);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const hx=x+(i+(j%2?.5:0))*.042,hy=y+j*.037;
  if(Math.hypot(hx-x,hy-y)<.145)part(par,HOLE,M.black,hx,hy,.042,PI/2)}}
 // printed text on a plate: its own texture at the plate's proportions (letters never stretched), fitted to the plate
 const TXM=new Map();
 function txtMat(txt,bg,fg,wd,ht){const k=txt+'|'+bg+'|'+fg+'|'+(wd/ht).toFixed(2);if(TXM.has(k))return TXM.get(k);const W=512,H=Math.max(24,Math.round(W*ht/wd));   // (lit by the cab's own light, as the cab is)
  const m=L_({map:canvasTex(W,H,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const L=txt.split('\n');
   L.forEach((t,i)=>{fitFont(g,t,Math.min(h*.78/L.length,140),'bold',w*.92);g.fillText(t,w/2,h*(i+.5)/L.length+1)})})});TXM.set(k,m);return m}
 const flatTxt=(par,x,y,wd,ht,key,txt,bg,fg)=>{const f=new T.Mesh(new T.PlaneGeometry(wd,ht),txtMat(txt,bg,fg,wd,ht));f.position.set(x,y,.031);par.add(f);return f};
 const lblPlate=(par,x,y,key,s)=>{s=s||1;box(par,.16*s,.16*s,.014,M.black,x,y,.037);const f=new T.Mesh(face(new T.PlaneGeometry(.15*s,.15*s),lblCell(key)),LBL.mat);f.position.set(x,y,.045);par.add(f)};
 // ---- the local cars' panel (one, right of the door): firemen's service, the speaker and push-to-talk, the buttons; the service
 //      cabinet under it
 function fireSub(c,P,x,fy,api){box(P,.82,.44,.012,M.ss,x,fy,.036);flatTxt(P,x,fy+.155,.6,.075,'',"FIREMEN'S SERVICE",'#d6d8da','#9a1c14').position.z=.043;
  keySw(c,P,x-.22,fy-.04,api);flatTxt(P,x-.22,fy-.16,.26,.05,'','OFF      ON','#d6d8da','#151515').position.z=.043;jewel(c,P,x,fy-.04);
  adaBtn(c,P,x+.24,fy-.04,{k:'cancel'},api);flatTxt(P,x+.24,fy-.16,.28,.05,'','CALL CANCEL','#d6d8da','#151515').position.z=.043}
 // ---- the local cars' panel (one, right of the door): firemen's service, the speaker and push-to-talk, the buttons; the service
 //      cabinet under it
 function copLocal(c,pg,api,near){const fl=c.grp.floors,pw=1.06,top=6.85,bot=3.05,yc=(top+bot)/2,P=G_(pg,0,yc,0);plate(P,pw,top-bot);
  fireSub(c,P,0,6.48-yc,api);
  grille(P,-.29,5.88-yc);adaBtn(c,P,.36,5.88-yc,{k:'ptt',lbl:'phone'},api);                                         // speaker + push-to-talk
  // floor buttons: odd floors on the left, even on the right; 78 (LOBBY) with the blank plate beside it (77 on the two cars serving it)
  const up=fl.filter(f=>f>78),pairs=[];for(let i=0;i<up.length;i+=2)pairs.push([up[i],up[i+1]]);pairs.reverse();
  let y=5.42-yc;const X1=-.04,X2=.38;
  const fb=f=>(f==77||f==79)&&!c.func.includes(f)?{k:'dead',lbl:'blank'}:{k:'f'+f,f,lbl:String(f)};   // 77 / 79: only PE 78 / 79 open there -- a blank plate on the rest
  for(const [a,b] of pairs){if(a!=null)adaBtn(c,P,X1,y,fb(a),api);if(b!=null)adaBtn(c,P,X2,y,fb(b),api);y-=.28}
  adaBtn(c,P,X1,y,{k:'f78',f:78,lbl:'78'},api);flatTxt(P,X1-.38,y,.13,.045,'','LOBBY','#c4c7ca','#202020');adaBtn(c,P,X2,y,fb(77),api);y-=.31;   // (PE 78 / 79, which also serve 77: 77 in the blank's place)
  adaBtn(c,P,X1,y,{k:'open',lbl:'open'},api);adaBtn(c,P,X2,y,{k:'close',lbl:'close'},api);y-=.29;
  adaBtn(c,P,X1,y,{k:'bell',lbl:'bell'},api);lblPlate(P,X2-.2,y,'stop');stopSw(c,P,X2,y,.85,api);
  KIT.compact(P);if(near)serviceCab(c,G_(pg,0,1.9,0),1.0,1.5,'local',api)}
 // ---- the below-grade cars' panel (J-1 - J-3; Manual 20 figs 2.46 / 2.47): the service cabinet's place at the top, the speaker, the car call buttons in one
 //      column (the concourse, B1 - B4), B5 / B6 by keyswitch, OPEN / CLOSE, EMERG CALL / STOP.  ASSUMED: the buttons' marking ('C', 'B1' ..)
 function copSub(c,pg,api,near){const pw=.9,top=6.85,bot=3.05,yc=(top+bot)/2,P=G_(pg,0,yc,0);plate(P,pw,top-bot);
  fireSub(c,P,0,6.48-yc,api);grille(P,-.22,5.88-yc);adaBtn(c,P,.26,5.88-yc,{k:'ptt',lbl:'phone'},api);
  let y=5.44-yc;for(const f of [1,-1,-2,-3,-4]){adaBtn(c,P,.12,y,{k:'f'+f,f,lbl:f==1?'C':'B'+(-f)},api);y-=.27}
  for(const [x,l] of [[-.2,'B5'],[.2,'B6']]){lblPlate(P,x,y+.02,l.toLowerCase());flatTxt(P,x,y-.1,.2,.045,'',l+' KEY','#c4c7ca','#202020')}y-=.3;
  adaBtn(c,P,-.2,y,{k:'open',lbl:'open'},api);adaBtn(c,P,.2,y,{k:'close',lbl:'close'},api);y-=.29;
  adaBtn(c,P,-.2,y,{k:'bell',lbl:'bell'},api);lblPlate(P,0,y,'stop');stopSw(c,P,.2,y,.85,api);
  KIT.compact(P);if(near)serviceCab(c,G_(pg,0,1.9,0),1.0,1.5,'local',api)}
 // ---- FE 50's attendant panel (fig 2.44) on the right side wall: the floor indicator, touch buttons ten across (B6, B4-B1 at the
 //      bottom; 8 is not served), the car travel direction triangles over each; OPEN, CLOSE, EMERG CALL, STOP under them
 function copFreight(c,pg,api){const top=7.25,bot=2.25,yc=(top+bot)/2,pw=2.62,P=G_(pg,0,yc,-.02),px=.24,py=.31;   // (the bay's stainless panel is its face)
  box(P,.6,.28,.015,M.black,0,top-yc-.3,.037);const pm=new T.Mesh(new T.PlaneGeometry(.52,.2),c.piMat);pm.position.set(0,top-yc-.3,.046);P.add(pm);
  const rows=[[101,102,103,104,105,106,107,108]];for(let r=91;r>=11;r-=10)rows.push([r,r+1,r+2,r+3,r+4,r+5,r+6,r+7,r+8,r+9]);rows.push([1,2,3,4,5,6,7,null,9,10]);rows.push([-6,null,null,-4,-3,-2,-1]);
  rows.forEach((row,i)=>{const y=top-yc-.66-i*py;row.forEach((f,j)=>{if(f==null)return;const x=-pw/2+.23+j*px;tris(c,P,x,y+.12,f);touchBtn(c,P,x,y-.03,{k:'f'+f,f,lbl:f<0?'B'+(-f):f},api)})});
  box(P,.7,.008,.01,M.ss7,0,top-yc-.12,.035);for(const sx of [-1,1])part(P,SCREW,M.ss7,sx*.42,top-yc-.3,.03,PI/2);   // the indicator's trim
  const yb=bot-yc+.32;[['open','OPEN'],['close','CLOSE'],['bell','EMERG\nCALL']].forEach(([k,txt],i)=>touchBtn(c,P,-.45+i*.3,yb,{k,txt},api));stopSw(c,P,.45,yb,.75,api);KIT.compact(P)}
 // FE 50 / CE 6: the firemen's emergency panel (key: Phase II), the service cabinet and the car telephone on the return
 function firemenFreight(c,pg,api){const P=G_(pg,0,6.3,0);box(P,.78,.92,.03,M.enamel,0,0,.015);P.userData.k=1;flatTxt(P,0,.37,.7,.08,'',"FIREMEN'S EMERGENCY",'#eeeeea','#9a1c14');
  grille(P,-.17,.12);adaBtn(c,P,.24,.12,{k:'ptt',s:.8},api);flatTxt(P,.24,.0,.3,.05,'','PUSH TO TALK','#eeeeea','#151515');                         // the microphone / speaker
  keySw(c,P,-.17,-.22,api);flatTxt(P,-.17,-.36,.26,.05,'','OFF      ON','#eeeeea','#151515');keySw(c,P,.2,-.22,api,'limit');flatTxt(P,.2,-.36,.3,.05,'','FLOOR LIMIT','#eeeeea','#151515');
  serviceCab(c,G_(pg,0,4.92,0),.62,1.4,'freight',api);
  // the car telephone in its recess (no door): the phone on the recess's back, its handset on the hook, the coiled cord
  const T_=G_(pg,0,PHY,-.2);box(T_,.24,.48,.07,M.ivory,0,.08,.045);
  for(let i=0;i<12;i++)part(T_,new T.CylinderGeometry(.012,.012,.01,8),M.dark,-.05+(i%3)*.05,.0+Math.floor(i/3)*.05,.085,PI/2);
  const hs=G_(T_,.0,.08,.1);box(hs,.07,.44,.05,M.ivory,0,0,0);box(hs,.1,.09,.07,M.ivory,0,.2,.02);box(hs,.1,.09,.07,M.ivory,0,-.2,.02);
  for(let i=0;i<9;i++)part(T_,new T.TorusGeometry(.03,.008,5,10),M.ivory,.0,-.25-i*.03,.07);
  const ph={hs,up:false,stop:null,a:0};c.phones.push(ph);const b={k:'phone',x:0,y:PHY+.08,z:.0,pg:pg,lit:null,ph};b.inter={p:new T.Vector3(),n:new T.Vector3(),r:.2,b,c,label:()=>ph.up?'hang up':'lift the car telephone',use:()=>api.press(c,b),ok:()=>c.inside};
  INTER.push(b.inter);c.btns.push(b)}
 // ---- CE 6 (figs 4.14 / 4.15, the modernized selector): each panel set into an angled panel beside the doors, from just under
 //      waist height to just over head height.  Left: the speaker / microphone and push-to-talk, the attendant's controls (1 and
 //      107 touch buttons with their travel direction triangles, the car operating touch buttons), the service cabinet under them.
 //      Right: the position indicator, firemen's service, the alarm, the floor buttons two across (1 front / rear; 106R / 107R),
 //      DOOR OPEN / CLOSE and STOP
 function copAttendant(c,pg,api){const top=6.42,bot=2.72,yc=(top+bot)/2,P=G_(pg,0,yc,0);plate(P,1.08,top-bot,M.ss7);
  grille(P,-.12,6.1-yc);adaBtn(c,P,.3,6.1-yc,{k:'ptt',s:.8},api);
  box(P,.9,1.5,.008,M.ss,0,4.98-yc,.034);                                                                          // the attendant's plate
  touchBtn(c,P,0,5.55-yc,{k:'go',txt:'START'},api);
  for(const [x,y,f] of [[-.2,5.18,null],[.2,5.18,Math.max(...c.grp.floors)],[-.2,4.82,1],[.2,4.82,null]]){if(f!=null)tris(c,P,x,y-yc+.1,f);touchBtn(c,P,x,y-yc-.02,f!=null?{k:'a'+f,f,lbl:f}:{k:'dead',txt:' '},api)}
  touchBtn(c,P,0,4.42-yc,{k:'go',txt:'START'},api);KIT.compact(P);
  serviceCab(c,G_(pg,0,3.42,0),.92,1.22,'combo',api)}
 function copSelector(c,pg,api){const top=6.45,bot=2.72,yc=(top+bot)/2,P=G_(pg,0,yc,0),s=.62,pit=.118;plate(P,1.08,top-bot,M.ss7);
  box(P,.66,.27,.015,M.black,0,6.24-yc,.037);const pm=new T.Mesh(new T.PlaneGeometry(.58,.21),c.piMat);pm.position.set(0,6.24-yc,.046);P.add(pm);
  fireSub(c,P,0,5.84-yc,api);
  const items=[],FR=c.grp.type=='combo';for(const f of c.grp.floors.slice().reverse()){if(f==1&&FR){items.push({f,lbl:'1F',k:'f1F'},{f,lbl:'1R',k:'f1R'});continue}if(FR&&(f==106||f==107)){items.push({f,lbl:f+'R',k:'f'+f+'R',ps:.76});continue}items.push({f,lbl:f<0?'B'+(-f):String(f),k:'f'+f})}
  const X=[-.106,.234];adaBtn(c,P,X[0],5.47-yc,{k:'bell',lbl:'bell',s},api);
  items.forEach((o,i)=>{o.s=s;adaBtn(c,P,X[i%2],5.33-yc-Math.floor(i/2)*pit,o,api)});
  const yb=5.33-yc-Math.ceil(items.length/2)*pit-.04;adaBtn(c,P,-.25,yb,{k:'open',lbl:'open',s},api);adaBtn(c,P,.06,yb,{k:'close',lbl:'close',s},api);stopSw(c,P,.33,yb,.62,api);KIT.compact(P)}
 // ---- the service cabinet: a flush stainless door (key lock) on hinges; inside (figs 2.18 / 2.43) the inspection U / D buttons,
 //      INSP, STOP-START GENERATOR, IND / GROUP SERVICE, CAR LIGHT, and (cosmetic) FAN, SPEED, PHONE, AUTO-ATT
 function serviceCab(c,pg,cw,ch,kind,api){box(pg,cw,ch,.01,M.dark,0,0,.005);for(const [sx,sy,px,py] of [[cw+.04,.02,0,ch/2+.01],[cw+.04,.02,0,-ch/2-.01],[.02,ch,-cw/2-.01,0],[.02,ch,cw/2+.01,0]])box(pg,sx,sy,.065,M.ss7,px,py,.0325);
  const lbl=(kind=='freight'?[['speed','SPEED',0,.85],['insp','INSP',-.17,.6],['fan','FAN',0,.6],['light','LIGHT',.17,.6],['up','U',-.17,.3],['down','D',.17,.3],['ind','IND SERV',0,.05],
    ['ann','ANN',-.17,-.3],['gen','START GEN',.17,-.3],['recall','RECALL',-.17,-.6],['att','AUTO ATT',.17,-.6]].map(([k,t,x,y])=>[k,t,x,y*ch/2.1]):
   kind=='combo'?[['up','U',-.28,.42],['down','D',.28,.42],['ind','IND-GROUP\nSERVICE',-.28,.12],['gen','STOP-START\nGENERATOR',0,.12],['insp','INSP',.28,.12],['light','LIGHT',-.28,-.16],
    ['frl','F LITE RAY',-.3,-.42],['rrl','R LITE RAY',-.1,-.42],['ann','ANNUN',.1,-.42],['ctop','CAR TOP',.3,-.42]].map(([k,t,x,y])=>[k,t,x,y*ch/1.3]):
   [['up','U',-.3,.42],['down','D',.3,.42],['gen','STOP START\nGENERATOR',-.33,.08],['fan','FAN',0,.08],['ind','IND GROUP\nSERVICE',.33,.08],['speed','SPEED',-.12,-.22],
    ['insp','INSP',.33,-.22],['light','LIGHT\nON OFF',-.33,-.5],['phone','PHONE',.33,-.5]]);
  const sc={a:0,t:0,state:{}};c.cabs.push(sc);const back=G_(pg,0,0,0);box(back,cw-.06,ch-.06,.01,M.ss7,0,0,.015);
  for(const [k,txt,x,y] of lbl){const push=k=='up'||k=='down';flatTxt(back,x,y+(push?-.1:-.085),kind=='combo'?.19:.24,txt.includes('\n')?.085:.05,'',txt,'#c8cbce','#141414').position.z=.021;
   if(push){part(back,new T.CylinderGeometry(.06,.06,.03,20),M.black,x,y,.035,PI/2);const f=new T.Mesh(face(new T.CircleGeometry(.055,18),tchCell(txt.length<2?txt:txt[0])),TCH.mat);f.position.set(x,y,.0505);back.add(f);
    const b=reg(c,back,x,y,{k},null,.07,api);b.cab=sc;continue}
   part(back,new T.CylinderGeometry(.04,.04,.025,16),M.black,x,y,.0325,PI/2);const kn=G_(back,x,y,.05);box(kn,.016,.07,.015,M.ss7,0,0,0);sc.state[k]={kn,on:k=='light'||k=='gen'||k=='att'||k=='frl'||k=='rrl'};
   const b=reg(c,back,x,y,{k:'sw:'+k},null,.06,api);b.cab=sc}
  const door=G_(pg,-cw/2,0,.065);box(door,cw,ch,.025,M.ss,cw/2,0,.0125);part(door,new T.CylinderGeometry(.022,.022,.02,12),M.brass,cw-.12,ch/2-.12,.03,PI/2);
  for(const y of [ch/2-.15,-ch/2+.15])part(door,new T.CylinderGeometry(.015,.015,.12,8),M.ss7,0,y,0);sc.door=door;
  const b={k:'cab',x:0,y:0,z:.06,pg,lit:null,cab:sc};b.inter={p:new T.Vector3(),n:new T.Vector3(),r:Math.min(cw,ch)*.42,b,c,label:()=>sc.t?'close the service cabinet':'open the service cabinet',use:()=>api.press(c,b),ok:()=>c.inside};
  INTER.push(b.inter);c.btns.push(b);sc.pg=pg;sc.cw=cw}
 // ---- ceilings
 function ceilLocal(c,S,w,d,h){const z0=FZ,z1=FZ+d,ins=.32,rise=.24,y1=h+rise,[a,b,e,f]=[-w/2+ins,w/2-ins,z0+ins,z1-ins];
  // the sloped stainless cove from the wall tops up to the mesh field, mitred at the corners
  const O=[[-w/2,h,z0],[w/2,h,z0],[w/2,h,z1],[-w/2,h,z1]],I=[[a,y1,e],[b,y1,e],[b,y1,f],[a,y1,f]];for(let i=0;i<4;i++)poly(S,[O[i],O[(i+1)%4],I[(i+1)%4],I[i]],M.ss7);
  // the mesh field in two panels (a stainless tee down the middle), the lamps behind the white sheet above
  const mw=b-a,md=f-e;for(const sx of [-1,1]){const g=new T.PlaneGeometry(mw/2-.03,md),uv=g.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,uv.getX(i)*(mw/2-.03));uv.setY(i,uv.getY(i)*md)}
   const m=new T.Mesh(g,M.mesh);m.rotation.x=PI/2;m.position.set(sx*(mw/4+.0075),y1,(e+f)/2);S.add(m)}
  box(S,.06,.04,md,M.ss7,0,y1-.01,(e+f)/2);for(const [x0,x1,zz] of [[a,b,e],[a,b,f]])box(S,x1-x0,.04,.04,M.ss7,(x0+x1)/2,y1-.01,zz);for(const xx of [a,b])box(S,.04,.04,md,M.ss7,xx,y1-.01,(e+f)/2);
  const sh=new T.Mesh(new T.PlaneGeometry(mw,md),c.glowT);sh.rotation.x=PI/2;sh.position.set(0,y1+.1,(e+f)/2);c.g.add(sh);c.glowMs=[sh]}
 function ceilFreight(c,S,w,d,h){const z0=FZ,z1=FZ+d;box(S,w,.03,d,M.ss,0,h+.015,FZ+d/2);
  for(let i=1;i<3;i++)box(S,w,.02,.025,M.dark,0,h+.005,z0+i*d/3);for(let i=1;i<4;i++)box(S,.025,.02,d,M.dark,-w/2+i*w/4,h+.005,FZ+d/2);
  // the hinged emergency exit (the back third, the middle two panels): its frame, hinges, latch
  const ha=z0+2*d/3+.06,hb=z1-.06,hx=w/4-.06;for(const [x0,x1,za,zb] of [[-hx,hx,ha,ha+.025],[-hx,hx,hb-.025,hb],[-hx,-hx+.025,ha,hb],[hx-.025,hx,ha,hb]])box(S,x1-x0,.025,zb-za,M.black,(x0+x1)/2,h-.008,(za+zb)/2);
  for(const zz of [ha+.4,hb-.4])part(S,new T.CylinderGeometry(.025,.025,.22,10),M.ss7,-hx-.03,h-.03,zz,PI/2);box(S,.18,.05,.06,M.ss7,hx-.15,h-.03,(ha+hb)/2);
  // the exhaust fan grille in the middle: a square frame, slots across it
  const fz=FZ+d/2;box(S,1.3,.04,1.3,M.ss7,0,h-.02,fz);for(let i=-5;i<=5;i++)box(S,1.1,.02,.04,M.black,0,h-.041,fz+i*.1);
  // the light coves: a stainless trough along each side, a white reflector, two fluorescent tubes, a white lens under them, open
  // to the ceiling over them
  const tubes=[];for(const sx of [-1,1]){const x=sx*(w/2-.33);box(S,.04,.42,d-.2,M.ss,x+sx*-.16,h-.33,FZ+d/2);for(const e of [-.17,.2])box(S,.035,.05,d-.2,M.ss,x+sx*e,h-.54,FZ+d/2);{const ln=new T.Mesh(new T.BoxGeometry(.34,.015,d-.22),c.tube);ln.position.set(x+sx*.015,h-.55,FZ+d/2);c.g.add(ln);tubes.push(ln)}   // the trough's lens
   box(S,.02,.4,d-.2,M.enamel,sx*(w/2-.02),h-.3,FZ+d/2);for(const [dx,dy] of [[-.04,-.36],[.1,-.28]]){const tb=new T.Mesh(new T.CylinderGeometry(.06,.06,d-.4,14),c.tube);tb.rotation.x=PI/2;tb.position.set(x+sx*dx,h+dy,FZ+d/2);c.g.add(tb);tubes.push(tb)}
   for(const zz of [FZ+.2,FZ+d-.2])box(S,.32,.4,.03,M.ss,x,h-.33,zz)}c.glowMs=tubes}
 function ceilCombo(c,S,w,d,h,cl){const z0=FZ,z1=FZ+d,cw=w/2,cd=d/3,bar=.1,sh=[];
  for(let i=0;i<=2;i++)box(S,.2,.06,d,M.enamel,-w/2+i*cw,h+.03,(z0+z1)/2);for(let j=0;j<=3;j++)box(S,w,.06,.2,M.enamel,0,h+.03,z0+j*cd);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){const x=-w/2+(i+.5)*cw,z=z0+(j+.5)*cd,ix=cw/2-bar,iz=cd/2-bar,r=.4,y1=h+.5;
   // the coffer: sloped white enamel sides up to the lamp sheet
   const O=[[x-ix,h+.06,z-iz],[x+ix,h+.06,z-iz],[x+ix,h+.06,z+iz],[x-ix,h+.06,z+iz]],I=[[x-ix+r,y1,z-iz+r],[x+ix-r,y1,z-iz+r],[x+ix-r,y1,z+iz-r],[x-ix+r,y1,z+iz-r]];
   for(let k=0;k<4;k++)poly(S,[O[k],O[(k+1)%4],I[(k+1)%4],I[k]],M.enamel);const s=new T.Mesh(new T.PlaneGeometry(2*(ix-r),2*(iz-r)),c.glowT);s.rotation.x=PI/2;s.position.set(x,y1,z);c.g.add(s);sh.push(s);
   // the mesh panel in its polished square frame, hung just under the coffer
   const mx=ix-.08,mz=iz-.08,g=new T.PlaneGeometry(2*mx,2*mz),uv=g.attributes.uv;for(let q=0;q<uv.count;q++){uv.setX(q,uv.getX(q)*2*mx);uv.setY(q,uv.getY(q)*2*mz)}
   const m=new T.Mesh(g,M.mesh);m.rotation.x=PI/2;m.position.set(x,h+.01,z);S.add(m);
   for(const [sx,sz,px,pz] of [[2*ix,.09,x,z-iz+.045],[2*ix,.09,x,z+iz-.045],[.09,2*iz,x-ix+.045,z],[.09,2*iz,x+ix-.045,z]])box(S,sx,.05,sz,M.ss7,px,h+.005,pz)}
  c.glowMs=sh}
 // ---- FE 50's diamond plate: raised lugs on the plate, alternating diagonals, 1-1/2" apart (merged into one mesh)
 function lugs(S,w,d){const P=[],N=[],I=[],base=new T.BoxGeometry(.1,.012,.022),bp=base.attributes.position,bn=base.attributes.normal,bi=base.index?Array.from(base.index.array):[...Array(bp.count).keys()];
  for(let iz=0;iz<Math.floor(d/.125);iz++)for(let ix=0;ix<Math.floor(w/.125);ix++){const x=-w/2+.0625+ix*.125,z=FZ+.0625+iz*.125,a=((ix+iz)%2?1:-1)*PI/4,ca=Math.cos(a),sa=Math.sin(a),o=P.length/3;
   for(let v=0;v<bp.count;v++){const px=bp.getX(v),pz=bp.getZ(v),nx=bn.getX(v),nz=bn.getZ(v);P.push(x+px*ca+pz*sa,bp.getY(v)+.006,z-px*sa+pz*ca);N.push(nx*ca+nz*sa,bn.getY(v),-nx*sa+nz*ca)}
   for(const k of bi)I.push(o+k)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(new T.BufferAttribute(new Uint32Array(I),1));g.computeBoundingSphere();part(S,g,M.lug,0,0,0)}
 // the cab lights: every car drawn (its doors open on a shown storey, or the player in it / its doorway) with its lights on is lit, seen or
 // not (the user: an open car is never dark).  A fixed pool (a constant light count: no shader rebuild as cars come and go) large enough
 // for every car drawn at once in practice; past 16 the nearest win
 const POOL=[...Array(16)].map(()=>{const l=new T.PointLight(0xfff4e4,0,14,1.4);scn.add(l);return l}),_v=new T.Vector3();
 function lights(cars){const shown=cars.filter(c=>c.g.visible&&c.lamp.intensity>0).map(c=>{c.g.updateMatrixWorld();_v.copy(c.lamp.p).applyMatrix4(c.g.matrixWorld);return{c,p:_v.clone(),d:(_v.x-cam.position.x)**2+(_v.y-cam.position.y)**2+(_v.z-cam.position.z)**2}}).sort((a,b)=>a.d-b.d);
  POOL.forEach((l,i)=>{const s=shown[i];if(s){l.position.copy(s.p);l.intensity=s.c.lamp.intensity;l.distance=s.c.lamp.dist}else l.intensity=0})}
 return{build,M,FZ,DIM,drawPI,lights}})();
