// ---------------------------------------------------------------------------------------------------------------
// CORE.  One world frame for everything:
//   units = feet; x = east, z = south, y = up; origin = centre of 1 WTC at El. 302'-0" (y = elevation - 302').
//   Floor N of 1 WTC sits at FY(N) (floor 82 = 1010.0; the concourse, floor 1, = 8.0).
// ---------------------------------------------------------------------------------------------------------------
const T=THREE,PI=Math.PI,$=id=>document.getElementById(id);
const ren=new T.WebGLRenderer({antialias:true,canvas:$('c')});ren.setPixelRatio(Math.min(devicePixelRatio,2));
const scn=new T.Scene();scn.background=new T.Color(0x8fb4d8);
const cam=new T.PerspectiveCamera(72,1,.2,30000);cam.rotation.order='YXZ';
const resize=()=>{ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const err=m=>{const e=$('err');if(e)e.textContent+=m+'\n'};
addEventListener('error',e=>err('ERR '+e.message));

// seeded random: every load is identical
let _seed=20010911;const rand=()=>(_seed=(_seed*1664525+1013904223)>>>0)/4294967296,rr=(a,b)=>a+(b-a)*rand();

// vertical datum: every slab top from the Tower A floor table (wtc_floors.xlsx: A-AB-201 / A-AB-303, LERA book 9) less 302'
// (floor 82, El. 1312'-0" = 1010.0).  Office floors 12'-0"; the MER, sky lobby and escalator levels, 1, 40, 67, 74, 106-110 differ.
// B levels are negative floor numbers (B1 = -1); 111 = the roof.
const TYP_H=12,ENT_SB=11.75/12;                // ENT_SB: a lobby's hoistway doors behind its finished stone face (J / 233)                                  // the typical office floor-to-floor (A-304)
const EL_A=(()=>{const e={'-6':242,'-5':253,'-4':264,'-3':274,'-2':284,'-1':294,1:310,2:332,3:344,4:355.5,5:367,6:378.5,7:390,8:404,
  40:786,41:800,42:814,43:828,44:842,45:856,67:1120,74:1208,75:1222,76:1236,77:1250,78:1262,79:1276,106:1600,107:1614+4/12,108:1631+10/12,109:1645+10/12,110:1657.5,111:1678+2/12};
 for(let f=9;f<=39;f++)e[f]=414+12*(f-9);for(let f=46;f<=66;f++)e[f]=868+12*(f-46);for(let f=68;f<=73;f++)e[f]=1136+12*(f-68);for(let f=80;f<=105;f++)e[f]=1288+12*(f-80);return e})();
const FY=f=>EL_A[f]-302;
const FLOORS_A=Object.keys(EL_A).map(Number).sort((a,b)=>a-b);
const nextF=f=>FLOORS_A[FLOORS_A.indexOf(f)+1],SH=f=>FY(nextF(f))-FY(f);   // the floor above f (B1 -> 1), its slab-to-slab height
// the storey whose slab top is at or under y (the highest such)
const storeyAt=y=>{let lo=0,hi=FLOORS_A.length-1;if(y<FY(FLOORS_A[0]))return FLOORS_A[0];while(lo<hi){const m=(lo+hi+1)>>1;if(FY(FLOORS_A[m])<=y)lo=m;else hi=m-1}return FLOORS_A[lo]};
const FT=Y=>SH(storeyAt(Y+.1))-.33;              // from a slab top: up to the underside of the slab above

// tower geometry shared by every floor (A-A-138 / A-304): interior face of the column covers at +-WH, chamfer line |x|+|z| = K
// corner columns (one at each end of every face, the 58th/59th) sit on the 40" grid at u=+-29 PITCH with a 2'-0" cover; QC = the
// outer edge of that cover.  Each corner's room wall steps in from the cover edge to the convector face line (SILLF inside WH)
// and runs on the diagonal |x|+|z| = K between those points.
const WH=102.03,PITCH=40/12,CWC=2.0,QC=29*PITCH+CWC/2,SILLF=1.37,K=WH+QC-SILLF;
// (round 075) the site grid of the Port Authority's plans (N / W in feet -- A-E-5 / A-E-6 / A-C-9): Tower A's centre N 4802.495 W 10065.495 (its faces N 4698.91 /
// 4906.08, its east face W 9961.91: 207'-2") is the model's origin; SITE.x / SITE.z turn a grid point into model x / z.  Tower B's centre N 4465.495 W 9848.495
// (north face N 4569.08, faces W 9952.08 / 9744.91): 217'-0" east, 337'-0" south
const SITE={W0:10065.495,N0:4802.495,x:w=>10065.495-w,z:n=>4802.495-n},T2_AT={x:SITE.x(9848.495),z:SITE.z(4465.495)};
// the storey a piece of the building belongs to, so only the floors near the player are drawn (VIS).  A piece lying wholly in the
// band round slab k (from 2'-6" under its top to 3" over it: the slab and deck, floor finishes, sunken machine-room floors, what
// hangs just under it) is 'b'+k, drawn from storey k (its floor) and k-1 (its underside).  Otherwise the storey s whose floor its
// bottom stands on (within 2'-6": a sunken floor's machines belong to the room above it) and which it does not rise out of.
// 0 = always drawn: outside the glass line (the facade, seen from every floor), off the typical floors, or spanning storeys.
// (x, z) = the piece's centre, y0..y1 its height
const VIS_LO=10,VIS_HI=106;                     // the storeys drawn floor by floor (the shell runs 10-110)
const storeyOf=(x,y0,y1,z)=>{if(Math.max(Math.abs(x),Math.abs(z))>WH+.5||Math.abs(x)+Math.abs(z)>K+.5)return 0;
 const a=storeyAt(y1),k=Math.abs(FY(a)-y1)<=Math.abs(FY(nextF(a))-y1)?a:nextF(a),Fk=FY(k);if(k>VIS_LO&&k<=VIS_HI&&y1<=Fk+.25&&y0>=Fk-2.5)return 'b'+k;
 const s=storeyAt(y0+2.5);return s<VIS_LO||s>VIS_HI||y1>FY(nextF(s))+.25?0:s};

// there are no scene lights: every surface carries baked light (10_floor.js), the outdoors a sky value
