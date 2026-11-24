// ---------------------------------------------------------------------------------------------------------------
// FLOOR FRAMING (A-202 typical sections, A-219 truss sections, floor framing plans): the structure under a slab, everything
// spray-fireproofed.  Visual only (it is above the ceilings, or overhead in rooms open to the structure).
//   deck:   1-1/2" fluted metal deck under the 4" slab; the low flutes as ribs 6" on centre, run across the members below
//   truss:  a long- or short-span floor truss -- two web planes 7-1/2" apart (double-angle chords, round-bar diagonals),
//           29" deep under the deck; top chord to the seats at both ends, bottom chord stopping short of each end with a
//           tapered end diagonal; verticals at the bridging lines (13'-4"); viscoelastic damper at the perimeter seat
//   ibeam:  a rolled beam, flanges + web
// Directions: a truss / beam runs along 'x' or 'z' at a fixed cross coordinate c, from s0 to s1.
// ---------------------------------------------------------------------------------------------------------------
const DECK_D=1.5/12,SLAB_T=.33,TRUSS_D=29/12;
const AX=(ax,s,y,c)=>ax=='z'?[c,y,s]:[s,y,c];
function deckRibs(Y,ax,c0,c1,s0,s1,holes){const yb=Y-SLAB_T-DECK_D,KO=WH+QC+CRET+CSET-.4;   // ribs run along ax, spaced across c0..c1; cut at the corner line inside the spandrel
 for(let c=Math.ceil(c0*2)/2+.25;c<c1;c+=.5){const lim=KO-Math.abs(c),a0=Math.max(s0,-lim),b0=Math.min(s1,lim);if(b0-a0<.1)continue;
  for(const [a,b] of clipRun(ax,c,a0,b0,holes,0,.1)){if(ax=='x')W.box(a,c-.125,b,c+.125,yb,Y-SLAB_T,MAT.deck,{phys:false,sub:false});else W.box(c-.125,a,c+.125,b,yb,Y-SLAB_T,MAT.deck,{phys:false,sub:false})}}}
// s0 = the perimeter seat, s1 = the core seat
function truss(Y,ax,c,s0,s1){const top=Y-SLAB_T-DECK_D,bot=top-TRUSS_D,dir=Math.sign(s1-s0),M=MAT.fireproof,yc=top-.11,yb=bot+.1;
 const b0=s0+dir*3.5,b1=s1-dir*4,L=Math.abs(b1-b0),n=Math.max(2,Math.round(L/2.2)),pit=L/n;
 for(const off of [-.31,.31]){const C=c+off,P=(s,y)=>AX(ax,s,y,C);
  W.seg(P(s0,yc),P(s1,yc),.2,.22,M);W.seg(P(b0,yb),P(b1,yb),.2,.2,M);                                   // chords
  W.seg(P(s0+dir*.8,yc),P(b0,yb),.12,.12,M);W.seg(P(s1-dir*1,yc),P(b1,yb),.12,.12,M);                    // tapered end diagonals
  for(let k=0;k<n;k++){const sa=b0+dir*k*pit,sb=sa+dir*pit;W.seg(k%2?P(sa,yc):P(sa,yb),k%2?P(sb,yb):P(sb,yc),.1,.1,M)}   // round-bar web
  for(let s=s0+dir*13.33;dir*(b1-s)>.5;s+=dir*13.33)W.seg(P(s,yc),P(s,yb),.15,.15,M)}                    // verticals at the bridging lines
 W.seg(AX(ax,s0+dir*1.4,yb-.05,c),AX(ax,s0+dir*3,yb-.05,c),.45,.35,MAT.steel)}                         // damper at the seat
// bridging truss across the main trusses: line at s, from c0 to c1 (crossing the main trusses' axis), chords + one X per bay
function bridging(Y,ax,s,c0,c1,bay){const top=Y-SLAB_T-DECK_D,yc=top-.11,yb=top-TRUSS_D+.1,M=MAT.fireproof,o=ax=='z'?'x':'z',P=(c,y)=>AX(o,c,y,s);
 W.seg(P(c0,yc-.05),P(c1,yc-.05),.12,.12,M);W.seg(P(c0,yb+.05),P(c1,yb+.05),.12,.12,M);
 for(let c=c0;c+bay<=c1+.01;c+=bay){W.seg(P(c+.4,yb+.05),P(c+bay-.4,yc-.05),.08,.08,M);W.seg(P(c+.4,yc-.05),P(c+bay-.4,yb+.05),.08,.08,M)}}
// rolled beam: top of steel under the deck, depth dp, flange width fw
function ibeam(Y,ax,c,s0,s1,dp,fw){const top=Y-SLAB_T-DECK_D,M=MAT.fireproof,tf=.1,P=(s,y,o)=>AX(ax,s,y,c+(o||0));
 W.seg(P(s0,top-tf/2),P(s1,top-tf/2),fw,tf,M);W.seg(P(s0,top-dp+tf/2),P(s1,top-dp+tf/2),fw,tf,M);W.seg(P(s0,top-dp/2),P(s1,top-dp/2),.12,dp-2*tf,M)}
// clip a run s0..s1 along ax at c by rectangular holes: the pieces that remain
function clipRun(ax,c,s0,s1,holes,m,min){let iv=[[Math.min(s0,s1),Math.max(s0,s1)]];m=m||0;
 for(const h of holes){const [p0,p1,q0,q1]=ax=='x'?[h[1],h[3],h[0],h[2]]:[h[0],h[2],h[1],h[3]];if(c<p0-m||c>p1+m)continue;const n=[];for(const [a,b] of iv){if(q1<=a||q0>=b){n.push([a,b]);continue}if(q0>a)n.push([a,q0]);if(q1<b)n.push([q1,b])}iv=n}
 return iv.filter(([a,b])=>b-a>(min==null?.3:min))}
// the typical tenant-floor framing outside the core (every floor 79-105 unless a floor's own plan says otherwise):
//   north + south long-span trusses from the perimeter to the core face (z = +-ZC), one on every second column (6'-8"),
//   bridging every 13'-4"; east + west short-span trusses to the core face (x = +-XC) across the core-width band; deck
//   everywhere, flutes across the members, open at the slab holes
const ZC=43.3,XC=67.4;
// cover: the hung ceilings of the floor below (its tenant fit-out) -- nothing above them is built (no one sees it)
function typicalFraming(Y,holes,cover){cover=cover||[];const A=WH+GL-.1,K=stairKeepout(Y).concat(ESCALATOR_CUTS(storeyAt(Y+.5)).map(q=>[q[0]-.3,q[1]-.3,q[2]+.3,q[3]+.3]),cover),SH=stairHoles(storeyAt(Y+.5)).concat(ESCALATOR_CUTS(storeyAt(Y+.5)),cover);   // nothing passes through a stairwell
 const tr=(ax,c,s0,s1)=>{for(const [a,b] of clipRun(ax,c,s0,s1,K,.4))if(b-a>8){if(s1>s0)truss(Y,ax,c,a,b);else truss(Y,ax,c,b,a)}};
 const br=(ax,s,c0,c1,bay)=>{for(const [a,b] of clipRun(ax=='z'?'x':'z',s,c0,c1,K,.2))bridging(Y,ax,s,a,b,bay)};
 for(const sg of [-1,1]){const s0=sg*(WH-.1),s1=sg*ZC;
  for(let i=-28;i<=28;i+=2)tr('z',i*PITCH,s0,s1);
  for(let s=s0-sg*13.33;sg*(s-s1)>4;s-=sg*13.33)br('z',s,-28*PITCH,28*PITCH,2*PITCH);
  deckRibs(Y,'x',Math.min(s0,s1),Math.max(s0,s1),-A,A,SH)}
 for(const sg of [-1,1]){const s0=sg*(WH-.1),s1=sg*XC;
  for(let k=-6;k<=6;k++)tr('x',k*2*PITCH,s0,s1);
  for(let s=s0-sg*13.33;sg*(s-s1)>4;s-=sg*13.33)br('x',s,-12*PITCH,12*PITCH,2*PITCH);
  deckRibs(Y,'z',Math.min(s0,s1),Math.max(s0,s1),-ZC,ZC,SH)}
 deckRibs(Y,'x',-ZC,ZC,-XC,XC,holes.concat(SH))}
// core members from a floor's framing plan: [ax, c, s0, s1, depth, flange] runs; diagonals [x0,z0,x1,z1,depth].  Slab openings cut
// only the slab and deck: steel runs over shafts.  A stairwell is framed round: members stop at it and land on the headers along
// its edges.
function coreFraming(Y,members,diags,open){const K=stairKeepout(Y),KL=K.concat(LIFT_KEEP,ESCALATOR_CUTS(storeyAt(Y+.5)),open||[]);   // open: shafts left clear of steelfor(const [ax,c,s0,s1,dp,fw] of members)for(const [a,b] of clipRun(ax,c,s0,s1,KL,.2))ibeam(Y,ax,c,a,b,dp,fw);   // (no member through a car's hoistway)
 for(const [x0,z0,x1,z1] of K){ibeam(Y,'x',z0,x0,x1,1,.5);ibeam(Y,'x',z1,x0,x1,1,.5);ibeam(Y,'z',x0,z0,z1,1,.5);ibeam(Y,'z',x1,z0,z1,1,.5)}
 const top=Y-SLAB_T-DECK_D;for(const [x0,z0,x1,z1,dp] of diags||[])W.seg([x0,top-dp/2,z0],[x1,top-dp/2,z1],.75,dp,MAT.fireproof)}
