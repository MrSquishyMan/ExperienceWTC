// ---------------------------------------------------------------------------------------------------------------
// TYPICAL-FLOOR CORE (floors 79-105): the parts of the core every typical floor shares -- the shafts and hoistways that run
// through it, and the core columns.  Data: DATA_F82.typical (tools/f82_build.py), read from the floor-82 plan.
// typicalCore(Y, o):
//   o.walled(q)  -> sides of shaft q ('nswe') already formed by this floor's partitions (their lining starts at the ceiling)
//   o.finish(q, sides) -> called for the sides of shaft q that face a room (base, wall angle, tile ...)
//   o.bare       -> no finishes: every column stands as fireproofed steel unless it is inside a shaft
// Columns: the steel is built inside the shaft or enclosure that holds it (hidden); a column in a mechanical room (or on a
// bare floor) is an exposed wide-flange with spray fireproofing, flanges running E-W.
// ---------------------------------------------------------------------------------------------------------------
const SR=.26;                                              // shaft lining thickness inside the shaft outline
const shaftHole=q=>[q.x0+SR,q.z0+SR,q.x1-SR,q.z1-SR];
// each elevator with an entrance on the built floors: its hoistway (a typical shaft) and its entrance.  The cars share a shaft
// outline (an open hoistway with separator beams): each gets the strip of it between the midpoints to its neighbours on the same
// wall, as deep as a car needs (8'-3" from the entrance wall's back face; a car alone in its shaft: all of it).  (The entrances are the same on
// 77-83: the first floor each car has an entrance on.)  LIFTS[car] = {car, shaft:[x0,z0,x1,z1], x, z (entrance centre on the wall line), n (out to the lobby),
//   u (along the wall), w (opening), t (wall)};  LIFT_KEEP = the shafts (nothing framed through them)
const LIFTS=(()=>{const L={},ins=[];
 for(const D of [82,78,81,83].concat(Object.keys(FLOOR_DATA).map(Number)).map(f=>FLOOR_DATA[f]))for(const w of D.walls){   // (82's entrances first: its plan is the reference)
  const [ax,az]=w.a,[bx,bz]=w.b,len=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/len,uz=(bz-az)/len;
  for(const p of w.ops){if(p.type!='elev'||!p.car)continue;const fc=p.face||1,n=[uz*fc,-ux*fc],x=ax+ux*p.c,z=az+uz*p.c,bk=[x-n[0]*(w.t/2+1),z-n[1]*(w.t/2+1)];
   const q=D.typical.shafts.find(s=>bk[0]>s.x0&&bk[0]<s.x1&&bk[1]>s.z0&&bk[1]<s.z1);if(q&&!ins.some(o=>o.car==p.car))ins.push({car:p.car,x,z,n,u:[ux,uz],w:p.w,t:w.t,q})}}
 for(const e of ins){const r=shaftHole(e.q),ax=Math.abs(e.u[0])>.5?0:1,s=ax?e.z:e.x,mates=ins.filter(o=>o.q===e.q&&Math.abs(o.n[0]-e.n[0])<.1&&Math.abs(o.n[1]-e.n[1])<.1).map(o=>ax?o.z:o.x).sort((a,b)=>a-b);
  const i=mates.indexOf(s),lo=i>0?(mates[i-1]+s)/2:(ax?r[1]:r[0]),hi=i<mates.length-1?(mates[i+1]+s)/2:(ax?r[3]:r[2]);
  const back=(ax?e.x:e.z)-(ax?e.n[0]:e.n[1])*e.t/2,dir=-(ax?e.n[0]:e.n[1]),cap=ins.some(o=>o.q.x0==e.q.x0&&o.q.z0==e.q.z0&&o.n[0]*e.n[0]+o.n[1]*e.n[1]<-.5)?(ax?r[2]-r[0]:r[3]-r[1])/2:1e9,far=dir>0?Math.min(ax?r[2]:r[3],back+cap):Math.max(ax?r[0]:r[1],back-cap);
  const d0=Math.min(back,far),d1=Math.max(back,far);L[e.car]=Object.assign({},e,{shaft:ax?[d0,lo,d1,hi]:[lo,d0,hi,d1]});delete L[e.car].q}
 return L})(),LIFT_KEEP=Object.values(LIFTS).map(l=>l.shaft);
// a column footprint reaching more than 3" into an elevator's hoistway (CE 17's at -5.0, -25.5 on the bare floors): not drawn -- the
// car's cab keeps its full width (the user)
const inHoist=(x0,z0,x1,z1)=>LIFT_KEEP.some(s=>Math.min(x1,s[2])-Math.max(x0,s[0])>.25&&Math.min(z1,s[3])-Math.max(z0,s[1])>.25);
// exposed wide-flange column (fireproofed): flanges 2'-0" E-W, 1'-8" overall depth N-S
function wideFlange(x,z,y0,y1){if(inHoist(x-1,z-.85,x+1,z+.85))return;const F=MAT.fireproof;W.box(x-1,z-.85,x+1,z-.55,y0,y1,F,{tag:'column'});W.box(x-1,z+.55,x+1,z+.85,y0,y1,F,{tag:'column'});W.box(x-.17,z-.55,x+.17,z+.55,y0,y1,F,{tag:'column'})}
// o.skip(q, k): a side not built (a plan wall to the slab carries it)
function typicalCore(Y,o){o=o||{};const D=o.typ||DATA_F82.typical,top=Y+FT(Y);   // o.typ: the floor's own shafts + columns
 for(const q of D.shafts){const w=o.walled?o.walled(q):'',S={n:[q.x0,q.z0,q.x1,q.z0+SR],s:[q.x0,q.z1-SR,q.x1,q.z1],w:[q.x0,q.z0+SR,q.x0+SR,q.z1-SR],e:[q.x1-SR,q.z0+SR,q.x1,q.z1-SR]},open=[];
  for(const k in S){const r=S[k];if(o.skip&&o.skip(q,k))continue;W.box(r[0],r[1],r[2],r[3],w.includes(k)?Y+CEIL+.05:Y-.33,o.cap?o.cap(r[0],r[1],r[2],r[3],top):top,MAT.paintCore,{tag:'shaft'});if(!w.includes(k))open.push(k)}   // (o.cap: under a sunken floor above)
  if(o.finish)o.finish(q,open.join(''))}
 for(const c of D.cols){
  if(c.host=='hollow'||(c.host=='solid'&&!o.bare))W.box(c.box[0],c.box[1],c.box[2],c.box[3],Y-.33,top,MAT.fireproof,{tag:'column',phys:false});   // hidden in its shaft / enclosure
  else wideFlange(c.x,c.z,Y,top)}}
