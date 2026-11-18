// ---------------------------------------------------------------------------------------------------------------
// 1 WTC: the built stack of typical floors and its facade.
// ---------------------------------------------------------------------------------------------------------------
const BUILT=Object.keys(FLOOR_DATA).map(Number).sort((a,b)=>a-b),STACK=[9,110];                    // floors built inside; the shell (facade + slabs) runs 73 (the first 12'-0" floor under the MER band) through 110 (the crown: outside only so far -- the user, 2026-11-13; its roof in 29_zcrown.js)
facade(STACK[0],72,true);facade(73,STACK[1]);                                                            // (10-72 the 2026-11-14 shell; 73 up as before)
// slabs of the floors not built yet: whole -- the core's floor plates too (2026-11-14, the user: "every floor slab should exist"; the
// cores come floor by floor later); the one over the top built floor keeps that floor's shafts and stairs open (it is the ceiling of
// the stairs and shafts below).  42 / 76 / 109 (the MER bands' upper levels) have no slab outside the core: none for now
{const top=BUILT[BUILT.length-1];
 for(let f=STACK[0];f<=STACK[1]+1;f++){if(BUILT.includes(f))continue;
  if(f<=STACK[1]){if(WIN(f))for(let fi=0;fi<4;fi++)glazing(FY(f),fi,true);
   const ht=f==110?10.8:FT(FY(f));                                                                    // (110: up to the roof slab's underside at its low edge)
   for(const c of DATA_F82.typical.cols)if(c.host=='steel')wideFlange(c.x,c.z,FY(f),FY(f)+ht);else W.box(c.x-.75,c.z-.75,c.x+.75,c.z+.75,FY(f),FY(f)+ht,MAT.fireproof,{tag:'column',sub:false})}   // the core columns run the full height
  if(f==111)continue;                                                                                  // the roof: 29_zcrown.js
  if(f!=42&&f!=76&&f!=109)slab(FY(f),f==top+1?DATA_F83.typical.shafts.map(shaftHole).concat(stairHoles(f)):f==110?open110():[],null,f!=top+1,0)}   /* (110: its perimeter openings down to the louver walkway -- A-A-173) */
}
buildStairs();
function where(x,y,z){if(y<FY(1)-.5&&y>=FY(-1)-6)return 'Service Level (B1), North Tower';const out=Math.max(Math.abs(x),Math.abs(z))>WH+.5||Math.abs(x)+Math.abs(z)>K+SILLF+.5;if(out)return 'Outside, North Tower';
 for(const f of FLOORS_A)if(y>=FY(f)-.5&&y<FY(f)+SH(f)-.5)return 'Floor '+f+', North Tower';return 'North Tower'}
SPAWN={x:53.5,y:FY(82),z:12,yaw:0};
