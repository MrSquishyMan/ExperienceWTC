// ---------------------------------------------------------------------------------------------------------------
// THE DAY (round 076; docs/day_plan.md -- the user, 2026-11-20): the two aircraft and their impacts, on the game clock.
//   8:46:40  American 11, a Boeing 767-223ER, into 1 WTC's north face      9:03:11  United 175, a Boeing 767-222, into 2 WTC's south face
// Everything here is a function of the clock (drag it back and the towers stand whole again); only the alarm and the sounds happen as the
// clock passes a time.
//   the aircraft  one 767-200 to scale -- 159'-2" long, 156'-1" span, 52'-0" to the fin's tip, a 16'-6" fuselage, engines 26'-0" off the centre
//                 line (the type's published dimensions; the surfaces' chords, sweeps and stations from its three-view, by eye) -- in two
//                 paint schemes (colours and stripes only: no airline's name or emblem is drawn).  Each flies a straight line at its
//                 NIST speed, heading and descent (NCSTAR 1-2: 443 mph, 10.6 deg down, normal to the north wall; 542 mph, 6 deg down, 13 deg
//                 east of the tower's north); its place and ROLL are solved from the wing tips on the NIST damage drawing (25 / 38 deg by
//                 NIST: checked in qa/t_day.js), so the model's wings pass through the holes as drawn
//   the holes     data/impact.json (tools/day/holes.py: read off the two NIST drawings the user sent): a mask on the struck face -- gone
//                 where the drawing is gone, the cladding scarred out to the wing tips; the storeys behind burnt dark; 1 WTC's south face:
//                 the panel knocked out between floors 94 and 96 (NIST; columns 329 - 331 ASSUMED: the drawing sent does not show that face)
//   fire, smoke   the fireballs out of the faces the record gives (1 WTC: north, south, east, west; 2 WTC: south and -- the user: "visible
//                 all across the east face" -- east and north), flames behind the windows of the fire floors spreading from where the
//                 fireballs left (generalized), a smoke plume leaning south-east, facade fragments and paper
//   in 1 WTC      the crash and the boom (round 076b: through the steel in 1 WTC -- at once), the tower's sway (the eye shaken), the supply's flicker -- the user: "a quick power
//                 flicker (couple sec max) and the FA system monitors all blink a little too"; and "the alarm DID sound on floors below impact
//                 but no FCC announcements were made just the automated alarm": the automatic alarm 30 s after each impact (round 076b), at both towers' cabinets
//   killed        on 1 WTC's impact floors at 8:46:40: the screen fades to black, a Reset button -- back to 8:00
//   NOT YET       the damage inside 1 WTC (78, the lobby, the shafts), the elevators after the impact; the collapses (round 078)
// ---------------------------------------------------------------------------------------------------------------
const DAY=(()=>{const rad=PI/180,TA=8*3600+46*60+40,TB=9*3600+3*60+11,ALARM='AUTOMATIC ALARM',I=typeof DATA_IMPACT!='undefined'?DATA_IMPACT:null;
 const root=new T.Group();root.userData.storey='day';scn.add(root);                           // (storey set: VIS leaves it alone)
 const V3=(a)=>new T.Vector3(a[0],a[1],a[2]),rnd=(()=>{let s=911;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296})();
 // ---- the struck faces, in the world: a point u along the face (the drawing's columns: 3'-4" each, from the middle one), y up (1 WTC's floor table), d out
 //      from the WH line.  2 WTC's copy is 1 WTC's frame turned (its south face = that frame's west face), 6'-0" lower above its 67th floor
 const FA_=[{P:(u,y,d)=>[u,y,-WH-d],n:[0,0,-1],t:[1,0,0]},{P:(u,y,d)=>[T2_AT.x-u,y-6,T2_AT.z+WH+d],n:[0,0,1],t:[-1,0,0]}];
 // any face of either tower: fi = 1 WTC's face index (0 north, 1 east, 2 south, 3 west) in the tower's own frame
 const PT=(k,fi,u,y,d)=>{const q=FP(FACES[fi],u,d);return k?[T2_AT.x+q[1],y-6,T2_AT.z-q[0]]:[q[0],y,q[1]]},NT=(k,fi)=>{const n=FACES[fi].n;return k?[-n[1],0,n[0]]:[-n[0],0,-n[1]]};
 const mark=(M,q)=>[(q[0]-M.c0-30)*PITCH,q[1]-302];
 // ---- the holes' masks
 function mask(M,tex,hm,hs){const d=new Uint8Array(M.w*M.h*4);for(const [rows,ch] of [[M.hole,0],[M.scar,1]])rows.forEach((r,y)=>{for(let i=0;i+1<r.length;i+=2)for(let x=r[i];x<r[i+1];x++)d[(y*M.w+x)*4+ch]=255});
  for(let i=3;i<d.length;i+=4)d[i]=255;const t=new T.DataTexture(d,M.w,M.h,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;tex.value=t;
  hm.value.set(M.x57+27*M.pxcol-M.x0,-M.pxcol/PITCH,M.yref-M.y0+(M.elref-302)*M.pxft,-M.pxft);hs.value.set(M.w,M.h,0)}
 // ---- the aircraft.  Its own frame: x forward (the nose at 0), y up, z to the right; feet
 const AIRV=`varying vec3 vW;varying vec3 vN;varying vec2 vUv;void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;gl_Position=projectionMatrix*viewMatrix*wp;}`;
 const AIRF=`uniform vec3 diffuse;uniform sampler2D tMap;uniform float uSpec;uniform vec4 uClip;uniform vec3 uSky;uniform vec3 uHz;uniform vec3 uGnd;uniform float uEye;uniform float uDay;varying vec3 vW;varying vec3 vN;varying vec2 vUv;
void main(){if(dot(vW,uClip.xyz)<uClip.w)discard;vec3 V=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,V)>0.0)N=-N;vec4 b=vec4(diffuse,1.0);
#ifdef HAS_MAP
 b*=texture2D(tMap,vUv);
#endif
 float L=(.6+.4*max(0.0,dot(N,vec3(.48,.84,.25)))+.1*max(0.0,N.y))*uDay;vec3 R=reflect(V,N);vec3 env=R.y>0.0?mix(uHz,uSky,clamp(R.y*1.6,0.0,1.0)):mix(uHz,uGnd,clamp(-R.y*4.0,0.0,1.0));
 float F=uSpec*(.3+.7*pow(1.0-clamp(-dot(N,V),0.0,1.0),3.0));gl_FragColor=vec4((b.rgb*L*(1.0-F)+env*F)*uEye,1.0);}`;
 const airMat=(col,spec,map,clip)=>new T.ShaderMaterial({uniforms:{diffuse:{value:new T.Color(col)},tMap:{value:map||null},uSpec:{value:spec},uClip:clip,uSky:GLASSU.uSky,uHz:GLASSU.uHz,uGnd:GLASSU.uGnd,uEye:LU.uEye,uDay:LU.uDay},
  defines:map?{HAS_MAP:''}:{},vertexShader:AIRV,fragmentShader:AIRF,side:T.DoubleSide});
 // a skin lofted through rings of points (each ring the same count, closed by repeating its first point): uv = (ring / rings, point / points)
 function loft(R){const m=R.length,n=R[0].length,P=[],U=[],Ix=[];for(let i=0;i<m;i++)for(let j=0;j<n;j++){P.push(...R[i][j]);U.push(R[i].u!=null?R[i].u:i/(m-1),j/(n-1))}
  for(let i=0;i+1<m;i++)for(let j=0;j+1<n;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;Ix.push(a,c,b,b,c,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setIndex(Ix);g.computeVertexNormals();return g}
 // a lifting surface: stations [span, xLE (aft of the nose), chord, lift (the station's height), t/c]; ax: 'z' a wing (span to the side, sd = +-1), 'y' the fin
 const FOIL=[0,.012,.05,.12,.25,.42,.6,.8,1],TH=s=>5*(.2969*Math.sqrt(s)-.126*s-.3516*s*s+.2843*s*s*s-.1036*s*s*s*s);
 function surface(S,ax,sd){const R=S.map(([sp,xl,c,h,tc])=>{const ring=[],pt=(s,k)=>{const x=-(xl+s*c),o=k*TH(s)*tc*c;return ax=='z'?[x,h+o,sd*sp]:[x,h+sp,o]};
   for(let i=FOIL.length-1;i>=0;i--)ring.push(pt(FOIL[i],1));for(let i=1;i<FOIL.length;i++)ring.push(pt(FOIL[i],-1));return ring});
  {const L=S[S.length-1],e=R[R.length-1].map(p=>p.slice()),mx=-(L[1]+.5*L[2]);for(const p of e){if(ax=='z'){p[1]=L[3];p[2]+=sd*.02}else{p[2]=0;p[1]+=.02}p[0]=mx+(p[0]-mx)*.7}R.push(e)}   // the tip closed to an edge
  return loft(R)}
 // the 767-200's stations.  Fuselage: [aft of the nose, half-width, the centre's height]; 5.03 m wide, 5.41 m deep
 const FUS=[[0,.25,-1.15],[1.2,1.35,-1.1],[3,2.6,-1.0],[6,4.2,-.8],[10,5.75,-.5],[15,7.05,-.25],[20,7.85,-.08],[26,8.25,0],[40,8.25,0],[70,8.25,0],[100,8.25,0],[108,8.25,0],[116,7.85,.45],[124,6.95,1.25],[132,5.6,2.3],[140,4.0,3.3],[147,2.6,3.95],[152,1.5,4.3],[155,.35,4.5]],DEEP=5.41/5.03;
 const WING=[[0,50.5,34.5,-4.9,.14],[8.25,56.1,29.0,-4.6,.14],[26,68.1,19.4,-2.73,.125],[50,84.3,13.6,-.21,.11],[78.04,103.3,7.6,2.74,.10]];   // span 156'-1"; 31.5 deg at the quarter chord; 6 deg dihedral
 const STAB=[[0,127.5,21,2.6,.10],[3.2,129.6,19.2,2.9,.10],[30.54,152.7,6.5,6.3,.09]];                                                  // 61'-1" span; its tips the aircraft's last point (159'-2")
 const FIN=[[0,113,31,8.4,.10],[6,122,24.5,8.4,.10],[29.2,147.4,9.2,8.4,.09]];                                                          // to 52'-0" over the ground (the crown 8.4 over the centre line, the wheels 14.3 under it)
 const TIP=[-(103.3+3.8),2.74,78.04],ENG=[-61,-8.1,26],FINTIP=[-(147.4+4.6),8.4+29.2,0];
 // the fuselage's paint: u = along it (the nose at the left), v = round it from the crown down the right side, the belly, up the left side
 function paint(L){return canvasTex(2048,512,(c,w,h)=>{const X=x=>x/155*w,rowOf=y=>Math.acos(Math.max(-1,Math.min(1,y/(8.25*DEEP))))/(2*PI)*h,
   band=(y0,y1,x0,x1,col)=>{c.fillStyle=col;const a=rowOf(y1),b=rowOf(y0);for(const q of [[a,b],[h-b,h-a]])c.fillRect(X(x0),q[0],X(x1)-X(x0),q[1]-q[0])};   // a band between two heights, both sides
   c.fillStyle=L.body;c.fillRect(0,0,w,h);
   if(L.belly)band(-10,L.belly,0,155,L.bellyCol);
   for(let x=10;x<150;x+=4.9){c.fillStyle='rgba(0,0,0,.07)';c.fillRect(X(x),0,1.5,h)}for(const y of [5.5,-3.2,-6.4])band(y-.03,y+.03,6,150,'rgba(0,0,0,.08)');   // skin panel joints
   for(const [y0,y1,col] of L.stripes)band(y0,y1,L.sx0||5,150,col);
   // where the stripes run to a point on the nose
   if(L.point){c.fillStyle=L.body;for(const s of [1,-1]){const a=rowOf(L.stripes[0][1]),b=rowOf(L.stripes[L.stripes.length-1][0]);const Y=v=>s>0?v:h-v;c.beginPath();c.moveTo(X(4),Y(a)-s*2);c.lineTo(X(15),Y(a)-s*2);c.lineTo(X(4.2),Y((a+b)/2+ (b-a)*.2));c.closePath();c.fill();
     c.beginPath();c.moveTo(X(4),Y(b)+s*2);c.lineTo(X(11),Y(b)+s*2);c.lineTo(X(4.2),Y((a+b)/2+(b-a)*.3));c.closePath();c.fill()}}
   c.fillStyle=L.nose;c.fillRect(0,0,X(4.3),h);                                                // the radome
   // the cabin windows (20" apart), the doors, the flight deck's glass
   const doors=[19.5,60.5,124.5];for(let x=25;x<131;x+=1.667){if(doors.some(d=>Math.abs(x-d)<2.6)||(x>76&&x<79.4)||(x>81.2&&x<84.6))continue;band(.85,2.05,x-.36,x+.36,'#20262d')}
   for(const d of doors){c.strokeStyle='rgba(20,24,28,.75)';c.lineWidth=1.6;for(const s of [1,-1]){const a=rowOf(4.2),b=rowOf(-2.4);c.strokeRect(X(d-1.75),s>0?a:h-b,X(3.5),b-a)}band(1.0,1.9,d-.3,d+.3,'#20262d')}
   for(const x of [77.7,82.9]){c.strokeStyle='rgba(20,24,28,.7)';c.lineWidth=1.3;for(const s of [1,-1]){const a=rowOf(2.9),b=rowOf(.1);c.strokeRect(X(x-.85),s>0?a:h-b,X(1.7),b-a)}}                  // the overwing exits
   c.fillStyle='#161b21';for(const s of [1,-1]){const Y=v=>s>0?v:h-v;for(const [x0,x1,v0,v1,v2,v3] of [[6.6,8.6,.012,.07,.016,.085],[8.9,10.7,.085,.145,.09,.16],[11,12.6,.16,.205,.165,.212]]){
     c.beginPath();c.moveTo(X(x0),Y(v0*h));c.lineTo(X(x1),Y(v2*h));c.lineTo(X(x1),Y(v3*h));c.lineTo(X(x0),Y(v1*h));c.closePath();c.fill()}}
   if(L.tail)band(-10,10,L.tail[0],155,L.tail[1])})}
 // the two schemes (colours and stripes: no name, no emblem)
 const LIV={aa:{body:'#c3c7cb',nose:'#a9adb1',stripes:[[2.25,2.85,'#b3202c'],[.65,2.25,'#f2f2ee'],[.05,.65,'#1d3f8f']],point:1,spec:.55,wing:0xa7abaf,fin:0xc3c7cb,stab:0xb4b8bc,nac:0xbdc1c5,nspec:.5,core:[11,17.5],
   key:'polished aluminium, a red / white / blue line through the windows'},
  ua:{body:'#6c747d',nose:'#5d646c',belly:-1.35,bellyCol:'#182747',stripes:[[-.75,-.45,'#2c5fb4'],[-1.05,-.75,'#c7262d'],[-1.35,-1.05,'#e67a2a']],sx0:4.3,spec:.16,wing:0xa3a7ab,fin:0x182747,stab:0x6c747d,nac:0x182747,nspec:.2,core:[8.8,19],
   tail:[143,'#182747'],key:'grey over midnight blue, a blue / red / orange line between them'}};
 function build767(L,clip){const g=new T.Group(),tex=paint(L);tex.flipY=false;tex.needsUpdate=true;
  const add=(geo,m)=>{const k=new T.Mesh(geo,m);g.add(k);return k},skin=airMat(0xffffff,L.spec,tex,clip),NS=40;
  add(loft(FUS.map(([x,r,yc])=>{const ring=[];for(let j=0;j<=NS;j++){const a=2*PI*j/NS;ring.push([-x,yc+r*DEEP*Math.cos(a),r*Math.sin(a)])}ring.u=x/155;return ring})),skin);
  const wm=airMat(L.wing,.22,null,clip),fm=airMat(L.fin,L.spec*.8,null,clip),sm=airMat(L.stab,.2,null,clip),nm=airMat(L.nac,L.nspec,null,clip),dk=airMat(0x15181b,.05,null,clip),lip=airMat(0xd5d8db,.6,null,clip);
  for(const s of [1,-1]){add(surface(WING,'z',s),wm);add(surface(STAB,'z',s),sm);
   // the engine: the fan cowl, the core's cowl and plug behind it, the fan's face dark in the inlet; hung ahead of and under the wing on its pylon
   const e=new T.Group();e.position.set(ENG[0],ENG[1],s*ENG[2]);g.add(e);const lat=(pr,m)=>{const R=pr.map(([x,r])=>{const ring=[];for(let j=0;j<=24;j++){const a=2*PI*j/24;ring.push([-x,r*Math.cos(a),r*Math.sin(a)])}return ring}),k=new T.Mesh(loft(R),m);e.add(k);return k};
   lat([[.9,3.55],[0,3.95],[1.2,4.3],[4,4.42],[L.core[0]-2,4.2],[L.core[0],3.55]],nm);lat([[0,3.95],[.35,3.72],[.9,3.55]],lip);lat([[.9,3.55],[2.4,3.5],[2.5,.9],[2.0,0]],dk);
   lat([[L.core[0]-.3,3.4],[L.core[0]+1,2.75],[L.core[1]-2,2.0],[L.core[1],1.55]],nm);lat([[L.core[1],1.5],[L.core[1]+2.2,.25],[L.core[1]+2.6,0]],dk);
   {const p=new T.Mesh(new T.BoxGeometry(17,3.6,.9),nm);p.position.set(-9.5,4.6,0);p.rotation.z=-.1;e.add(p)}                                    // the pylon
   // the flap track fairings under the wing's trailing edge
   for(const [z,xl,len] of [[18,82.5,13],[36,88.5,11],[54,96.5,9]]){const f=new T.Mesh(new T.SphereGeometry(1,12,8),wm);f.scale.set(len/2,.95,.75);f.position.set(-xl,-4.6+(z-8.25)*Math.tan(6*rad)-1.1,s*z);g.add(f)}}
  add(surface(FIN,'y',1),fm);
  {const b=new T.Mesh(new T.SphereGeometry(1,16,10),wm);b.scale.set(22,2.6,9.6);b.position.set(-70,-6.3,0);g.add(b)}                                // the wing-to-body fairing
  g.traverse(o=>{if(o.isMesh||o.type=='Mesh')o.frustumCulled=false});return g}
 // ---- an impact: the aircraft's line and roll.  Heading clockwise from north (the model's -z), the descent below level, the speed; the wing tips on the drawing
 function flight(k,M,T0,mph,head,down,liv){const F=FA_[k],v=mph*5280/3600,h=head*rad,p=down*rad,f=V3([Math.cos(p)*Math.sin(h),-Math.sin(p),-Math.cos(p)*Math.cos(h)]),n=V3(F.n),up0=new T.Vector3(0,1,0);
  const r0=new T.Vector3().crossVectors(f,up0).normalize(),u0=new T.Vector3().crossVectors(r0,f).normalize(),fn=f.dot(n);
  const tp=M.marks.tips.map(q=>{const m=mark(M,q);return V3(F.P(m[0],m[1],CLAD))}),dT=tp[1].clone().sub(tp[0]);
  const axes=phi=>{const r=r0.clone().multiplyScalar(Math.cos(phi)).addScaledVector(u0,Math.sin(phi)),u=u0.clone().multiplyScalar(Math.cos(phi)).addScaledVector(r0,-Math.sin(phi));return{r,u}};
  const onFace=w=>w.clone().addScaledVector(f,-w.dot(n)/fn);                                    // an offset in the aircraft carried along its line onto the face
  let roll=0,best=1e9;for(let a=0;a<70;a+=.02){const d=onFace(axes(a*rad).r),e=d.clone().normalize().sub(dT.clone().normalize()).length();if(e<best){best=e;roll=a}}
  const A=axes(roll*rad),mid=tp[0].clone().add(tp[1]).multiplyScalar(.5),hit=mid.clone().sub(onFace(A.u.clone().multiplyScalar(TIP[1])));   // where the nose meets the cladding's face
  const at=q=>hit.clone().add(onFace(f.clone().multiplyScalar(q[0]).addScaledVector(A.u,q[1]).addScaledVector(A.r,q[2])));            // where a point of the aircraft crosses the face
  const clip={value:new T.Vector4(n.x,n.y,n.z,hit.dot(n)-.02)},g=build767(LIV[liv],clip),box=new T.Group();box.add(g);root.add(box);g.matrixAutoUpdate=false;
  const basis=new T.Matrix4().makeBasis(f,A.u,A.r);
  return{k,T0,v,f,n,hit,roll,liv,g,box,at,span:tp[1].distanceTo(tp[0]),tips:tp,M,place(s){const p=hit.clone().addScaledVector(f,v*s);{const e=g.matrix.copy(basis).elements;e[12]=p.x;e[13]=p.y;e[14]=p.z}g.matrixWorldNeedsUpdate=true;return p}}}
 // ---- puffs: quads facing the eye, each a function of the time since the event (nothing kept from frame to frame)
 //   position = where it starts, normal = its first velocity, color = (when it starts, how long it lives, a random number), uv = the quad's corner
 const PV=`uniform float uT;uniform vec3 uWind;uniform vec4 uK;uniform vec4 uS;uniform float uGy;varying vec2 vC;varying vec3 vQ;
void main(){float a=uT-color.x;
#ifdef LOOP
 if(a>0.0)a=mod(a,color.y);
#endif
 vC=uv;vQ=vec3(a/color.y,color.z,a);if(a<0.0||a>color.y){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
 float e=(1.0-exp(-uK.x*a))/uK.x,r=a-(1.0-exp(-a/uK.z))*uK.z;vec3 p=position+normal*e+(uWind*uK.w+vec3(0.0,uK.y,0.0))*r;p.y=max(p.y,uGy);
 float sz=(uS.x+uS.y*pow(a,uS.z))*(.6+.8*color.z),an=color.z*6.283+a*(color.z-.5)*uS.w,c=cos(an),s=sin(an);vec4 mv=viewMatrix*vec4(p,1.0);
#ifdef BITS
 sz=max(sz,-mv.z*.0016);
#endif
 mv.xy+=vec2(uv.x*c-uv.y*s,uv.x*s+uv.y*c)*sz;gl_Position=projectionMatrix*mv;}`;
 const PF=`uniform float uA;uniform float uHot;uniform float uDay;uniform float uEye;varying vec2 vC;varying vec3 vQ;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){float r=length(vC);
#ifdef BITS
 if(max(abs(vC.x),abs(vC.y))>.8)discard;vec3 col=vQ.y>.3?vec3(.93,.93,.9):vec3(.6,.62,.64);gl_FragColor=vec4(col*(.55+.45*h(vec2(vQ.y,floor(vQ.z*5.0))))*(.25+.75*uDay)*uEye,1.0);
#else
 if(r>1.0)discard;float n=nz(vC*2.3+vQ.y*37.0)*.6+nz(vC*5.3+vQ.y*91.0)*.4,al=smoothstep(1.0,.2,r+(n-.5)*.75)*smoothstep(1.0,.72,r)*uA*smoothstep(0.0,.06,vQ.x)*(1.0-smoothstep(.55,1.0,vQ.x));
 vec3 sm=mix(vec3(.07,.065,.06),vec3(.3,.29,.28),vQ.x)*(.6+.7*n)*(.3+.7*uDay);float hot=clamp((1.0-vQ.z/uHot)*(.45+1.1*n)-r*.35,0.0,1.0);
 vec3 fl=mix(vec3(.95,.24,.03),vec3(1.0,.84,.38),hot);gl_FragColor=vec4(mix(sm,fl,clamp(hot*1.8,0.0,1.0))*uEye,al*(uHot>0.0?mix(1.0,1.6,hot):1.0));
#endif
}`;
 function puffs(list,o){const n=list.length,P=new Float32Array(n*12),N=new Float32Array(n*12),C=new Float32Array(n*12),U=new Float32Array(n*8),Ix=new Uint32Array(n*6);
  list.forEach((q,i)=>{for(let c=0;c<4;c++){const j=(i*4+c)*3;P.set(q.p,j);N.set(q.v,j);C[j]=q.t;C[j+1]=q.life;C[j+2]=q.s;U[(i*4+c)*2]=c%2?1:-1;U[(i*4+c)*2+1]=c<2?-1:1}Ix.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(Ix,1));
  const m=new T.ShaderMaterial({uniforms:{uT:{value:-1},uWind:{value:new T.Vector3(15,0,12)},uK:{value:new T.Vector4(...o.k)},uS:{value:new T.Vector4(...o.s)},uGy:{value:o.gy!=null?o.gy:-1e9},uA:{value:o.a||1},uHot:{value:o.hot||0},uDay:LU.uDay,uEye:LU.uEye},
   defines:Object.assign({},o.loop?{LOOP:''}:{},o.bits?{BITS:''}:{}),vertexColors:true,vertexShader:PV,fragmentShader:PF,transparent:!o.bits,depthWrite:!!o.bits,side:T.DoubleSide});
  const k=new T.Mesh(g,m);k.frustumCulled=false;k.renderOrder=o.bits?0:3;return k}
 // ---- the flames behind the glass: a quad per 20' of each fire floor's face (normal = when it starts after the impact, how strong, a random number)
 const FV=`attribute float aE;varying float vE;varying vec2 vUv;varying vec3 vQ;void main(){vUv=uv;vQ=normal;vE=aE;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}`;
 const FF=`uniform float uT;uniform float uClk;uniform float uEye;varying vec2 vUv;varying vec3 vQ;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
varying float vE;
void main(){float g=clamp((uT-vQ.x)/45.0,0.0,1.0)*vQ.y*(1.0-.78*smoothstep(vE,vE+240.0,uT));if(g<=0.0)discard;vec2 p=vec2(vUv.x*6.0+vQ.z*31.0,vUv.y*2.2-uClk*1.9+vQ.z*7.0);
 float f=nz(p)*.6+nz(p*2.3+3.1)*.4,a=smoothstep(1.0-g*.95,1.05-g*.5,f+(1.0-vUv.y)*.5-.18)*smoothstep(0.0,.08,vUv.x)*smoothstep(1.0,.92,vUv.x);if(a<.02)discard;
 gl_FragColor=vec4(mix(vec3(.9,.2,.02),vec3(1.0,.8,.3),a*f)*1.1*uEye,a);}`;
 // (round 077b) the fire's smoke: a puff's life looping from when its bay caught; hugging the face (rising, a little out), then away with the wind and
 // spreading; light grey at first, darker as the fires burn (uDk, per tower: 0 at the impact, 1 25 minutes on)
 const SMV=`attribute vec4 aB;attribute vec4 aK;uniform float uT;uniform vec3 uWind;varying vec2 vC;varying vec3 vQ;
void main(){float tt=uT-aB.x;vC=uv;vQ=vec3(0.0);if(tt<0.0){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}float a=mod(tt+aB.z*aB.y,aB.y);if(a>tt){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
 float hug=aK.x,th=10.0+aK.w*5.0,w=max(0.0,a-(hug>.5?th:0.0));
 vec3 p=position+normal*(hug>.5?1.0+a*.12:4.0+a*.6)+vec3(0.0,hug>.5?(9.0+aK.w*4.0)*a:3.0*a/(1.0+a*.01),0.0)+uWind*(w*w/(w+8.0));
 float sz=aK.y*(hug>.5?(.6+a*.07):(1.0+a*.018));vQ=vec3(a/aB.y,aB.w,hug);vec4 mv=viewMatrix*vec4(p,1.0);float an=aB.w*6.283+a*.05,c=cos(an),s=sin(an);mv.xy+=mat2(c,s,-s,c)*uv*sz;gl_Position=projectionMatrix*mv;}`;
 const SMF=`uniform float uDay;uniform float uEye;uniform float uA;uniform float uDk;varying vec2 vC;varying vec3 vQ;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){float r=length(vC);if(r>1.0||vQ.x<=0.0)discard;float n=nz(vC*1.6+vQ.y*41.0)*.65+nz(vC*3.4+vQ.y*77.0)*.35;
 float al=smoothstep(1.0,.2,r+(n-.5)*.75)*uA*smoothstep(0.0,.06,vQ.x)*(1.0-smoothstep(vQ.z>.5?.55:.7,1.0,vQ.x));if(al<.01)discard;
 float dk=clamp(uDk*(.75+.5*vQ.y),0.0,1.0);vec3 lo=mix(vec3(.62,.6,.57),vec3(.1,.095,.09),dk),c=lo*(.75+.4*n)*(.7+.3*clamp(vC.y*.5+.5,0.0,1.0));
 gl_FragColor=vec4(c*(.3+.7*uDay)*uEye,al);}`;
 function smokeFX(L){const n=L.length,P=new Float32Array(n*12),N=new Float32Array(n*12),B=new Float32Array(n*16),K_=new Float32Array(n*16),U=new Float32Array(n*8),I=new Uint32Array(n*6);
  L.forEach((q,i)=>{for(let c=0;c<4;c++){const j=i*4+c;P.set(q.p,j*3);N.set(q.v,j*3);B.set([q.t,q.life,q.ph,q.s],j*4);K_.set([q.hug,q.sz,0,q.s],j*4);U.set([c%2?1:-1,c<2?-1:1],j*2)}I.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('aB',new T.BufferAttribute(B,4));g.setAttribute('aK',new T.BufferAttribute(K_,4));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));
  const m=new T.ShaderMaterial({uniforms:{uT:{value:-1},uWind:{value:new T.Vector3(15,1.5,9)},uA:{value:.62},uDk:{value:0},uDay:LU.uDay,uEye:LU.uEye},vertexShader:SMV,fragmentShader:SMF,transparent:true,depthWrite:false,side:T.DoubleSide});
  const k=new T.Mesh(g,m);k.frustumCulled=false;k.renderOrder=3;return k}
 function flames(list){const n=list.length,P=[],N=[],U=[],Ix=[],AE=[];list.forEach((q,i)=>{for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const c=q.c[a+2*b];P.push(c[0],c[1],c[2]);N.push(q.t,q.g,q.s);U.push(a,b);AE.push(q.e!=null?q.e:1e9)}Ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2));g.setAttribute('aE',new T.BufferAttribute(new Float32Array(AE),1));g.setIndex(Ix);
  const m=new T.ShaderMaterial({uniforms:{uT:{value:-1},uClk:{value:0},uEye:LU.uEye},vertexShader:FV,fragmentShader:FF,transparent:true,depthWrite:false,side:T.DoubleSide}),k=new T.Mesh(g,m);k.frustumCulled=false;k.renderOrder=2;return k}
 // ---- one impact's fire: where the fireballs leave (the tower's faces: fi in 1 WTC's frame), the fire floors
 //   balls: [face, u0, u1, floor, how many, speed (ft/s), when (s)]      hot: [face, u] the places the fire spreads from; fl: the fire floors
 const fi_=B=>B.fi;
 function fire(k,E,balls,hot,fl,plumeN){const g=new T.Group();root.add(g);const out=[],bits=[],smoke=[],fq=[];
  for(const [fi,u0,u1,f,n,sp,t0] of balls){const nn=NT(k,fi);for(let i=0;i<n;i++){const u=u0+(u1-u0)*rnd(),y=FY(f)+rnd()*44-14,p=PT(k,fi,u,y,3+rnd()*6),a=rnd()*6.283,b=rnd(),w=sp*(.35+.9*rnd());
    out.push({p,v:[nn[0]*w+Math.cos(a)*b*sp*.4+E.f.x*sp*.25,(rnd()-.3)*sp*.75,nn[2]*w+Math.sin(a)*b*sp*.4+E.f.z*sp*.25],t:t0+rnd()*.9,life:14+rnd()*16,s:rnd()})}
   for(let i=0;i<n*3;i++){const u=u0+(u1-u0)*rnd(),p=PT(k,fi,u,FY(f)+rnd()*26-6,4),w=sp*(.2+rnd()),a=rnd()*6.283,pa=rnd()>.28;
    bits.push({p,v:[nn[0]*w+Math.cos(a)*sp*.35,(rnd()-.3)*sp*.6,nn[2]*w+Math.sin(a)*sp*.35],t:t0+rnd()*.6,life:pa?200+rnd()*200:14+rnd()*8,s:pa?.31+rnd()*.69:rnd()*.29})}}
  // (round 077b) THE FIRE BY BAYS (the user, 11-23: "they aren't missing any cladding, no broken windows, no expanding fire" / "Both buildings need their
  // smoke to roll up the side of the building before being able to break with the wind into the larger plume cloud billowing east. Smoke was coming from the
  // impact sides initially, but as fire spread it was coming from all sides. it also started lighter and darker as they burned"): every 20' bay of every
  // fire floor's four faces (and the floor over and under, later) gets the time it catches -- from where the fire starts, ~10' a minute -- and the time it
  // burns out (15 - 45 min on: embers, the window black); in patches.  One map drives the flames, the windows breaking, the soot up the face and the smoke
  const BAYS=[],fl0=fl[0]-1,fl1=fl[1]+1;
  for(let f=fl0;f<=fl1;f++)for(let fi=0;fi<4;fi++)for(let b=0;b<10;b++){const u=-100+b*20,dist=Math.min(...hot.map(q=>q[0]==fi?Math.abs(q[1]-(u+10)):((q[0]+2)%4==fi?400:110+Math.abs(q[1])+Math.abs(u+10))*.9)),edge=f<fl[0]||f>fl[1];
   if(dist>30&&rnd()<.3)continue;if(edge&&rnd()<.45)continue;
   let ign=dist<30?rnd()*20:(dist-30)*6+60+rnd()*600;if(edge)ign+=900+rnd()*1800;const mid=1-Math.abs(f-(fl[0]+fl[1])/2)/((fl[1]-fl[0])/2+1.2);
   BAYS.push({f,fi,b,u,ign,burn:ign+900+rnd()*1800,g:Math.min(1,(dist<30?.75:.2+.45*rnd())+.25*Math.max(0,mid)),s:rnd()})}
  for(const B of BAYS){const y0=FY(B.f)+VIS0,y1=FY(B.f)+CEIL,u=B.u;fq.push({c:[PT(k,fi_(B),u,y0,.15),PT(k,fi_(B),u+20,y0,.15),PT(k,fi_(B),u,y1,.15),PT(k,fi_(B),u+20,y1,.15)],t:B.ign,g:B.g,s:B.s,e:B.burn})}
  // the map, for the shaders (02_mats.js fireAt): 40 bays across (4 faces x 10), a row a floor
  {const D=new Float32Array(40*12*4).fill(-1);for(const B of BAYS){const r=B.f-fl0;if(r<0||r>=12)continue;D.set([B.ign,B.burn,B.s,1],(r*40+B.fi*10+B.b)*4)}
   const tx=new T.DataTexture(D,40,12,T.RGBAFormat,T.FloatType);tx.minFilter=tx.magFilter=T.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true;
   (k?LU.tFireB:LU.tFireA).value=tx;const Y=LU.uFireY.value;if(k)Y.y=FY(fl0);else{Y.x=FY(fl0);Y.z=(FY(fl1)-FY(fl0))/(fl1-fl0);Y.w=12}}
  // the smoke: out of every burning bay's windows, up the face (it hugs the tower ~10 - 15 s, ~120'), then the wind takes it east into the plume
  for(const B of BAYS){const nn=NT(k,B.fi);
   for(let i=0;i<5;i++)smoke.push({p:PT(k,B.fi,B.u+2+rnd()*16,FY(B.f)+VIS0+2+rnd()*4,1.2),v:nn,t:B.ign+2,life:16+rnd()*8,ph:rnd(),s:rnd(),hug:1,sz:9+rnd()*7});
   for(let i=0;i<2;i++)smoke.push({p:PT(k,B.fi,B.u+rnd()*20,FY(B.f)+90+rnd()*50,6),v:nn,t:B.ign+12,life:190+rnd()*90,ph:rnd(),s:rnd(),hug:0,sz:28+rnd()*20})}
  // and in the hole itself
  {const M=E.M,m0=mark(M,[M.c0+57-(M.x0-M.x57)/M.pxcol,M.elref+(M.yref-M.y0-M.h)/M.pxft]),m1=mark(M,[M.c0+57-(M.x0+M.w-M.x57)/M.pxcol,M.elref+(M.yref-M.y0)/M.pxft]);
   const gone=(u,y)=>{const x=Math.round(M.x57+27*M.pxcol-M.x0-u*M.pxcol/PITCH),r=M.hole[Math.round(M.yref-M.y0+(M.elref-302)*M.pxft-y*M.pxft)];if(!r)return false;for(let i=0;i+1<r.length;i+=2)if(x>=r[i]&&x<r[i+1])return true;return false};
   for(let u=m1[0];u<m0[0];u+=7)for(let y=m0[1];y<m1[1];y+=6){if(!gone(u+3.5,y+3))continue;const P_=(a,b)=>FA_[k].P(a,b,-4);fq.push({c:[P_(u-1,y-1),P_(u+8,y-1),P_(u-1,y+8),P_(u+8,y+8)],t:1+rnd()*4,g:.8+rnd()*.2,s:rnd()})}}   // (only where the face is gone: seen in the hole, not through the glass round it)
  const ball=puffs(out,{k:[.55,16,2.5,.55],s:[16,34,.62,.12],hot:3.4,a:.92}),sm=smokeFX(smoke),bt=puffs(bits,{k:[.5,-9,.45,.6],s:[.9,0,1,3],bits:1,gy:k?BASE.Y1:BASE.Y2}),fm=flames(fq);
  g.add(ball,sm,bt,fm);return{g,set(s){g.visible=s>=0;if(s<0)return;ball.material.uniforms.uT.value=s;sm.material.uniforms.uT.value=s;sm.material.uniforms.uDk.value=Math.min(1,Math.max(0,s/1500));bt.material.uniforms.uT.value=s;fm.material.uniforms.uT.value=s;fm.material.uniforms.uClk.value=performance.now()/1000%1000},n:{ball:out.length,smoke:smoke.length,bits:bits.length,flames:fq.length}}}
 // ---- built once, after the towers
 let EV=[],FX=[],core=null,tp=null,dead=false,ui=null,hooks={},shake={t0:-1e9,amp:0,sway:0},flk=1,blk=false,mcut=false,jetOn=false;
 function build(){if(!I||EV.length)return;mask(I.t1,LU.tHoleA,LU.uHoleA,LU.uHoleSA);mask(I.t2,LU.tHoleB,LU.uHoleB,LU.uHoleSB);
  EV=[flight(0,I.t1,TA,443,180.3,10.6,'aa'),flight(1,I.t2,TB,542,13,6,'ua')];
  const hc=E=>{const M=E.M,m=mark(M,[(M.marks.tips[0][0]+M.marks.tips[1][0])/2,0]);return m[0]};
  // 1 WTC: north (the entry), south (through the tower), east and west; fires 92 - 98.  2 WTC: its south (that frame's west: 3), and -- the user: "visible all across
  // the east face" -- its east (that frame's south: 2) and north (that frame's east: 1) towards the north-east corner; fires 78 - 83
  FX=[fire(0,EV[0],[[0,hc(EV[0])-35,hc(EV[0])+35,95,60,95,.05],[2,-45,45,95,110,200,.4],[1,-10,70,95,55,150,.5],[3,-60,20,95,35,120,.55]],[[0,hc(EV[0])],[2,0],[1,35]],[92,98],650),
      fire(1,EV[1],[[3,hc(EV[1])-30,hc(EV[1])+30,80,55,95,.05],[2,-95,5,80,150,185,.3],[1,5,95,80,110,180,.36]],[[3,hc(EV[1])],[2,10],[1,60]],[78,83],650)];
  core=new T.Mesh(new T.BoxGeometry(135,FY(100)-FY(92)-.7,87),new T.MeshBasicMaterial({color:0x0b0a09}));core.position.set(0,(FY(92)+FY(100))/2,0);core.visible=false;root.add(core);   // 1 WTC's core on the fire floors: smoke-black (its shell floors have no core block)
  ui=document.createElement('div');ui.id='dead';ui.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#000;opacity:0;transition:opacity 2.6s;pointer-events:none;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;font:16px system-ui,sans-serif;color:#9a9a9a';
  ui.innerHTML='<div id="deadT" style="letter-spacing:.12em;margin-bottom:26px"></div><button id="deadB" style="font:15px system-ui,sans-serif;padding:10px 34px;background:#161616;color:#ddd;border:1px solid #555;border-radius:3px;cursor:pointer">Reset</button>';
  document.body.appendChild(ui);ui.querySelector('#deadB').addEventListener('click',e=>{e.stopPropagation();reset()})}
 // the supply's flicker: out, a stutter, back -- 2.2 s
 const FLK=[[0,.02],[.16,.02],[.22,.7],[.3,.05],[.62,.05],[.7,.85],[.78,.12],[1.25,.12],[1.34,.6],[1.5,.25],[1.72,.9],[1.86,.55],[2.05,1]];
 const flick=s=>{if(s<0||s>=2.2)return 1;let i=0;while(i+1<FLK.length&&FLK[i+1][0]<=s)i++;return FLK[i][1]};
 const inT1=()=>Math.max(Math.abs(P.x),Math.abs(P.z))<WH+.5&&Math.abs(P.x)+Math.abs(P.z)<K+2&&P.y>BASE.Y1-12;
 function kill(t){if(dead)return;dead=true;P.started=false;try{document.exitPointerLock()}catch(e){}ui.querySelector('#deadT').textContent=hooks.hms?hooks.hms(t):'';ui.style.pointerEvents='auto';ui.style.opacity=1}
 function reset(){dead=false;ui.style.transition='opacity .5s';ui.style.opacity=0;ui.style.pointerEvents='none';setTimeout(()=>{ui.style.transition='opacity 2.6s'},600);if(hooks.reset)hooks.reset();try{const pr=$('c').requestPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
 // ---- every frame: t = the clock in seconds from midnight of the 11th (jump: it was dragged)
 function step(dt,t){LU.uFireT.value.set(t-TA,t-TB);   // (round 077b: the fires' clocks, for the shaders)
if(!EV.length)return;const first=tp==null;if(first)tp=t;const live=!first&&t>tp&&t-tp<1.5;let fk=1,fk2=1,jet=0,jin=false;
  for(const E of EV){const s=t-E.T0,vis=s>-55&&s<.42;E.box.visible=vis;if(vis){const p=E.place(s),d=Math.hypot(p.x-P.x,p.y-P.y,p.z-P.z);jet=Math.max(jet,Math.min(1,1400/(d+500)));jin=inT1()}
   (E.k?LU.uHoleSB:LU.uHoleSA).value.z=s>=.03?1:0;(E.k?LU.uBurnB:LU.uBurnA).value.set(s>=.03?FY(E.k?78:92):1e9,s>=.03?FY(E.k?84:100):1e9);FX[E.k].set(s);if(E.k)fk2=flick(s);else fk=flick(s);
   if(tp<E.T0&&t>=E.T0)impact(E,live,t);
   const ta=E.T0+(E.k?AL_D2:AL_D);if(tp<ta&&t>=ta)alarm(E.k,true);else if(tp>=ta&&t<ta)alarm(E.k,false);
   FA.extCalls(E.k?'T2':'T1',CALLS[E.k].filter(c=>t>=c.t0&&t<c.t1))}
  if(!first&&t<TA&&tp>=TA)shake.t0=-1e9;
  LU.uHoleP.value.set(-5,5,FY(94)-6,FY(96)+6);core.visible=t>=TA+.03;
  // the flicker: 8:46:40 -- 1 WTC's supply (its lights, every fire alarm face, the fire command centre's screens); 9:03:11 -- only 2 WTC's back-up cabinet and its
  // NCC in 1 WTC's fire command centre (the user: "only tower 2s backup panels in tower 1 flicker in the south tower impact. building 1s lights and own systems
  // weren't affected")
  // (round 077) 9:59:03: 2 WTC's fall -- the flicker as its debris reaches the plaza, then the mains cut for good (36_collapse.js); the fire alarm's
  // cabinets on their batteries stay lit, the fire command centre's screens go dark
  const cd=typeof COL!='undefined'&&COL.cutDone(t);if(typeof COL!='undefined')fk=Math.min(fk,COL.supply(t));if(cd!==mcut){mcut=cd;POWER.mains(!cd)}
  if(fk!==flk){flk=fk;POWER.flicker(fk)}
  {const b1=fk<.5&&!cd,b2=fk2<.5,k=(b1?1:0)+(b2?2:0)+(cd?4:0);if(k!==blk){blk=k;FA.blink(b1,'T1');FA.blink(b1||b2,'T2');for(const m of LOBBY.fcc.screens||[])m.color.setScalar(cd||b1||(b2&&m.userData.ncc==11)?.04:1)}}
  // the elevators' fate, and PE 8's fall heard in the lobby (the user: "I know PE8 was one of those. it crashes at the 24th/23rd floor")
  if(tp<TA&&t>=TA)lifts(true,live);else if(tp>=TA&&t<TA)lifts(false,live);
  if(live&&tp<TA+4.5&&t>=TA+4.5&&inT1()&&P.y<FY(9))AUD.liftCrash(new T.Vector3(-31,FY(1)+40,39));
  if(jet>0||jetOn){jetOn=jet>0;AUD.jet(live||jet==0?jet:0,jin)}
  tp=t}
 function impact(E,live,t){const d=Math.hypot(E.hit.x-P.x,E.hit.y-P.y,E.hit.z-P.z),inside=inT1();
  if(!E.k&&!P.god&&inside&&P.y>FY(93)-1&&P.y<FY(100)){kill(t);return}
  // (round 076b, the user: "there is a slightly too long pause between impact and the sound. it should feel more jarring and abrupt ... impact sound then bigger boom
  // explosion") -- in the tower that is hit the blow comes through its steel (16,000 ft/s: a few hundredths of a second anywhere in it); out of doors and from the
  // other tower through the air (1,125 ft/s).  AUD.impact: the crash of the aircraft into the face, then the fireball's boom
  if(!live)return;const thru=!E.k&&inside,dl=thru?d/16000:d/1125;AUD.impact(dl,Math.max(.15,Math.min(1,thru?1:800/d)),inside);
  if(inside){shake={t0:performance.now()/1000+dl,amp:E.k?.03:.45,sway:E.k?.02:.3};if(!E.k)AUD.groan(1)}else shake={t0:performance.now()/1000+dl,amp:Math.min(.12,60/d),sway:0}}
 // (round 076b, the user: "the alarm shouldn't start until after everything quits flickering. maybe at like 8:47:10 so it can have time to 'catch up'") -- 30 s
 // after each impact.  1 WTC: the floors with the model's devices trip for real (they sound, strobe, show on their panels); 1 - 84 light at the fire command
 // station (the user: "the FCC panels showed floors 1-84 had lights on").  2 WTC: its floors below the impact zone, 1 - 76 (ASSUMED), at its own cabinets
 // (round 077) 1 WTC's alarm 30 s on (8:47:10, the user 15:21); 2 WTC's back-up cabinet shows its alarm as it comes back from its blink (18:29: "2s panel now
 // flickers, but shows no alarm or anything after it comes back") -- 9:03:13.4
 const AL_D=30,AL_D2=2.4,EXT1=FLOORS_A.filter(f=>f>=1&&f<=84),EXT2=FLOORS_A.filter(f=>f>=1&&f<=76);
 // (round 076b) the cars at 8:46:40, the user: "when 1 gets hit, random elevators should get stuck. So if the player is in one, theres an X percent chance it stops.
 // They all flicker and freeze or briefly fall but some will stop after breaks engage and then not restart ... Some elevators won't have working breaks and also
 // fall"; "obviously the elevators with shafts damaged by the impact zone will not be usable".  Every car freezes through the flicker (ELEV_OUT, 2.2 s); then:
 //   its shaft through the impact zone (banks B - D, CE 6, FE 50) -- out ('DMG'); one other car, and the one he rides 1 time in 20, loses its brakes -- falls to
 //   its pit ('FELL'; riding it: killed); about half drop a few feet before the brakes catch; of the rest about a third (he rides it: 2 in 5) stay stopped --
 //   switched off and on again (the fire command centre's key, the 78th floor starter's generator key, the cab's switch) one try in seven starts it.  The cars
 //   the model does not run (the starter's readouts) the same: PE 8 fell; a third stopped
 const DMGCAR=/^(PE (8[1-9]|9[0-8])|CE 6|FE 50)$/;
 function lifts(on,live){let sd=4242;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;const VC=LOBBY.fcc.VC||{};
  if(!on){for(const c of ELEV.cars){if(c.out=='FELL'){c.at=c.func[0];c.y=ELEV.LAND?ELEV.LAND(c.at):c.y}c.out=null;c.stuck=false;c.drop=null;c.holdT=null}for(const v of Object.values(VC)){v.out=false;v.stuck=false}return}
  const rid=ELEV.cars.find(c=>c.inside),pool=ELEV.cars.filter(c=>!DMGCAR.test(c.id)&&c!==rid),failer=pool[Math.floor(r()*pool.length)];
  for(const c of ELEV.cars){const me=c===rid,rnd_=me?Math.random:r;
   if(DMGCAR.test(c.id)){c.out='DMG';if(rnd_()<.5)c.drop={d:2+rnd_()*8,v:0};continue}
   if(c===failer||(me&&rnd_()<.05)){c.drop={d:1e9,v:0,fail:true};continue}
   if(c.v>0||rnd_()<.5)c.drop={d:2+rnd_()*10,v:0};if(rnd_()<(me?.4:.33))c.stuck=true;
   // (round 077b, the user: "all elevators stop moving when the impact occurs ... if the elevator was unaffected, it may resume moving OR theres a chance it fails")
   // -- the rest stand a while (5 s - 1 1/2 min) before they move again
   else c.holdT=TA+2.2+5+rnd_()*85}
  for(const v of Object.values(VC)){if(/^PE 8$/.test(v.id)){v.out=true;continue}v.tg=null;if(r()<.33)v.stuck=true}}
 function alarm(k,on){if(!k){if(!on){FA.untrip(ALARM);FA.extUntrip('T1',ALARM);return}const real=[-1,1,2].concat(BUILT).filter(f=>FA.net.psrOf(f));for(const f of real)FA.trip(f,ALARM);FA.extTrip('T1',EXT1.filter(f=>!real.includes(f)),ALARM)}
  else if(on)FA.extTrip('T2',EXT2,ALARM);else FA.extUntrip('T2',ALARM)}
 // the calls from the warden / fireman telephones of floors that are not built (the user: "can be a few randomized except for floors that are built"): wardens
 // calling in from a minute after the alarm, firemen from the floors they reached (1 WTC's from 9:00 on, below the 40th); each 1 1/2 - 7 min on the line
 const CALLS=[[TA,3,84,26,9*3600],[TB,3,76,20,TB+420]]   /* (round 077b: more of them, longer -- the user: "could have a few more of the random lights on in the FCC panels") */.map(([t0,lo,hi,n,tf],k)=>{let sd=k?41:17;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,fl=FLOORS_A.filter(f=>f>=lo&&f<=hi&&!BUILT.includes(f)),out=[];
  for(let i=0;i<n;i++){const st_=t0+(k?AL_D2+20+r()*900:AL_D+30+r()*1500),fm=st_>tf&&r()<.5,f=fm?fl.filter(q=>q<40)[Math.floor(r()*fl.filter(q=>q<40).length)]:fl[Math.floor(r()*fl.length)];out.push({kind:fm?'fman':'ward',f,t0:st_,t1:st_+180+r()*720})}return out});
 // the eye shaken: the jolt (2.7 Hz, gone in 2 s), then the tower's sway (0.1 Hz first mode -- shortened here to a slow 0.3 Hz roll, 12 s)
 function eye(){const s=performance.now()/1000-shake.t0,du=shake.dur||0;if(s<0||s>14+du)return;const a=shake.amp*(s<du?.7+.3*Math.sin(s*3.1):Math.exp(-(s-du)/.7)),w=shake.sway*Math.exp(-Math.max(0,s-du)/4.5);
  cam.position.x+=a*Math.sin(s*17)+w*Math.sin(s*1.9);cam.position.y+=a*.6*Math.sin(s*23+1);cam.position.z+=a*.8*Math.sin(s*19+2)+w*.6*Math.sin(s*1.9+.7);cam.rotation.z=w*.012*Math.sin(s*1.9)}
 // (round 077) the ground shaking as a tower falls (36_collapse.js): for dur s, then dying away
 function quake(amp,sway,delay,dur){shake={t0:performance.now()/1000+delay,amp,sway,dur}}
 return{build,step,eye,quake,puffs,TA,TB,AL_D,AL_D2,CALLS,reset,kill,isDead:()=>dead,hooks,ev:()=>EV,fx:()=>FX,LIV,flick,root,
  // (QA) the aircraft's dimensions as built, each impact's solved roll and where its engines and fin cross the face against the drawing's marks
  info(){return EV.map(E=>{const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],v=new T.Vector3(),g0=E.g.matrix.clone();E.g.matrix.identity();E.g.updateMatrixWorld(true);
    E.g.traverse(m=>{if(!m.isMesh&&m.type!='Mesh')return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(m.matrixWorld);b[0]=Math.min(b[0],v.x);b[1]=Math.min(b[1],v.y);b[2]=Math.min(b[2],v.z);b[3]=Math.max(b[3],v.x);b[4]=Math.max(b[4],v.y);b[5]=Math.max(b[5],v.z)}});
    E.g.matrix.copy(g0);E.g.updateMatrixWorld(true);
    const M=E.M,F=FA_[E.k],mk=q=>{const m=mark(M,q);return V3(F.P(m[0],m[1],CLAD))},eng=[E.at([ENG[0],ENG[1],-ENG[2]]),E.at([ENG[0],ENG[1],ENG[2]])];
    return{liv:E.liv,len:b[3]-b[0],span:b[5]-b[2],high:b[4]-b[1],top:b[4],roll:E.roll,tipSpan:E.span,hit:E.hit.toArray(),v:E.v,
     engErr:M.marks.engines.map((q,i)=>eng[i].distanceTo(mk(q))),finErr:E.at(FINTIP).distanceTo(mk(M.marks.fin[0])),tipErr:[E.at([TIP[0],TIP[1],-TIP[2]]).distanceTo(E.tips[0]),E.at(TIP).distanceTo(E.tips[1])]}})}}})();
