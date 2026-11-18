// ---------------------------------------------------------------------------------------------------------------
// 1 WTC FLOOR 83 FRAMING (the structure over floor 82): typical trusses + deck; core girders along the six core-column rows and
// the N-S infill read off the floor-83 framing plan over the two AC plenums (x from the plan's running dimensions, measured
// from the east reference line at x = 103.25).  The rest of the core infill is read when a room on 82 shows it.
// ---------------------------------------------------------------------------------------------------------------
{const Y=FY(83),H=DATA_F82.typical.shafts.map(shaftHole);
 typicalFraming(Y,H,DATA_F82.ceilings.filter(c=>c.kind=='layin'||c.kind=='drywall').flatMap(c=>c.rects).filter(r=>Math.max(Math.abs(r[0]),Math.abs(r[2]))>67.4||Math.max(Math.abs(r[1]),Math.abs(r[3]))>43.3));   // (82's tenant ceilings hide the trusses over them)
 const M=[];
 for(const z of [-41.7,-25.4,-4.7,5.8,25.5,41.8])M.push(['x',z,-XC,XC,16/12,.6]);
 for(const x of [-61.9,-56.75,-51.6,-46.3,-35.6,-30.5,-25.3,-14.9,-10.9,-9.1,-4.8,25.0,33.9,45.6,51.0,56.05,61.2])M.push(['z',x,-41.7,-25.4,1,.5]);   // rows 500-600
 for(const x of [-46.3,-40.7,-25.3,-21.0,25.0,33.9,40.0,45.6,51.0,56.05,61.2])M.push(['z',x,-25.4,-4.7,1,.5]);                                      // rows 600-700
 coreFraming(Y,M,[])}
