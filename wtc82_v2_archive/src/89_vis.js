// ---------------------------------------------------------------------------------------------------------------
// VIS: draw only the storeys near the player.  Every merged mesh knows its storey (W / KIT bins, storeyOf); every other piece at
// the top of the scene gets the storey of its bounding box (0 = always drawn: outside the glass, off the typical floors, or
// spanning storeys).  A storey's pieces sit in one group, shown or hidden as a whole -- their own visible flags (call button
// rings, running water, strobes) are left alone.
//   shown (the user, 2026-11-13): inside, always three storeys -- the player's and the ones under and over it (with the bands
//   between: storeyOf); four on a double-height MER storey (the two over it).  Outside the tower (god mode): every built storey,
//   at low detail -- one model of every storey's big pieces (walls, slabs, columns: W.lod), faces whole, flat-lit -- so the
//   tower never reads as hollow; within 80' of the glass the three storeys at the eye in full.  The pieces with no storey (the
//   facade, shafts, anything outside the glass line) in 48' height bands: inside, only the bands round the storeys shown.  The cars: only on a storey shown with their doors open or
//   the player in them / in their doorway (the one ridden always);
//   shut in a car (its doors closed): the car alone -- nothing else is drawn until its doors open at the next floor
// ---------------------------------------------------------------------------------------------------------------
const VIS=(()=>{const G=new Map(),GD=new Map(),FREE=[];let key='',solo=null;
 const group=(s,detail)=>{const M_=detail?GD:G;let g=M_.get(s);if(!g){g=new T.Group();g.userData.storey=s;scn.add(g);M_.set(s,g)}return g};   // G: the low-detail part (W), GD: the rest
 const prevF=f=>FLOORS_A[Math.max(0,FLOORS_A.indexOf(f)-1)];
 function bounds(o){o.updateMatrixWorld(true);const v=new T.Vector3(),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let n=0;
  o.traverse(m=>{if(!(m.isMesh||m.type=='Mesh'))return;const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(m.matrixWorld);n++;
    if(v.x<b[0])b[0]=v.x;if(v.y<b[1])b[1]=v.y;if(v.z<b[2])b[2]=v.z;if(v.x>b[3])b[3]=v.x;if(v.y>b[4])b[4]=v.y;if(v.z>b[5])b[5]=v.z}});return n?b:null}
 let LODG=null;
 function init(){LODG=W.lod();for(const o of [...W.root.children])if(o.userData.st)group(o.userData.st).add(o);
  for(const o of [...scn.children]){if(o===W.root||o.userData.storey!=null||o.userData.lift||!(o.type=='Group'||o.isMesh||o.type=='Mesh'))continue;
   let s=o.userData.st;if(s==null){const b=bounds(o);s=b?storeyOf((b[0]+b[3])/2,b[1],b[4],(b[2]+b[5])/2):0}
   if(s)group(s,true).add(o);else{const b=bounds(o);if(b)FREE.push({o,y0:b[1],y1:b[4]})}}
  for(const o of W.root.children){const b=bounds(o);if(b)FREE.push({o,y0:b[1],y1:b[4]})}}
 function step(){const car=ELEV.shutIn();
  if(car!==solo){if(car)for(const o of scn.children){if(o.isLight||o.userData.lift)continue;o.userData.vis0=o.visible;o.visible=false}
   else for(const o of scn.children)if(o.userData.vis0!=null){o.visible=o.userData.vis0;delete o.userData.vis0}solo=car;key=''}
  if(solo)solo.visible=true;CAB.lights(ELEV.cars);                       // (the ridden car is drawn, and keeps its light)
  if(solo)return;const s=Math.max(VIS_LO,storeyAt(P.y+2.5))   /* (under the shell's bottom: its lowest storey) */   /* (as storeyOf: on a sunken machine-room floor he is still on its storey) */;
  let lo=prevF(s),hi=nextF(s);if(hi==null)hi=s;else if(SH(s)>20&&nextF(hi)!=null)hi=nextF(hi);                 // three storeys; four on a double-height MER (on the roof: the two under it)
  const out=Math.max(Math.abs(P.x),Math.abs(P.z))>WH+.3||Math.abs(P.x)+Math.abs(P.z)>K+.3,far=Math.max(Math.abs(P.x),Math.abs(P.z),(Math.abs(P.x)+Math.abs(P.z))*WH/K)-WH;
  const lod=out;if(lod&&P.god&&far>=80){lo=1e9;hi=-1e9}   // (round 077b: the low-detail model out of doors on foot too -- "the hollow building isnt a good look")                                                          // far outside: no storey in full
  for(const c of ELEV.cars){const k=storeyAt(c.y+1),v=!(out&&P.god)&&((k>=lo&&k<=hi)||(P.y<FY(VIS_LO)-2&&c.y<FY(VIS_LO)-2))&&(c.door>0||c.inside||c.inDoor);   /* (in the base: a car at the lobby) */if(c.g.visible!==v)c.g.visible=v}   // (behind shut doors a car cannot be seen)
  const base=P.y<FY(VIS_LO)-2;   /* (in the base, floors 1-9: everything below 10 is drawn -- the lobby is one space) */
  const k=lo+','+hi+','+out+','+lod+','+base;if(k==key)return;key=k;
  const inR=st=>{const b=typeof st=='string'?+st.slice(1):null;if(base&&b!=null&&b<VIS_LO)return true;   /* (round 069: in the base the bands under it -- the lobby's escalator steps, 'b2' -- are drawn: they were hidden) */
   return b!=null?(b>=lo&&b<=hi)||(b-1>=lo&&b-1<=hi):st>=lo&&st<=hi};
  for(const [st,g] of GD)g.visible=inR(st);for(const [st,g] of G)g.visible=inR(st);LODG.visible=lod;   // (outside: the low-detail model, the storeys at the eye in full in front of it)
  const y0=lo<=hi?FY(lo)-14:0,y1=lo<=hi?(nextF(hi)!=null?FY(nextF(hi))+14:1e9):0;/* (the roof: everything over it -- the mast) */for(const q of FREE)q.o.visible=out||(base?q.y0<=FY(VIS_LO)+14:(q.y1>=y0&&q.y0<=y1))}
 return{init,step,shown:()=>[...GD].filter(([,g])=>g.visible).map(([s])=>s),low:()=>LODG.visible?FLOORS_A.filter(f=>f>=VIS_LO&&f<=VIS_HI):[...G].filter(([,g])=>g.visible).map(([s])=>s)}})();   // shown: storeys in full; low: storeys drawn at all
