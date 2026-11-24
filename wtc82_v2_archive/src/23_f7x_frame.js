// ---------------------------------------------------------------------------------------------------------------
// 1 WTC FLOORS 78-81 FRAMING (the structure over 77-80): typical trusses + deck (open at the escalator wells in 78 / 79); the core
// girders on the six core-column rows and the N-S infill as SA-86..89 draw them in the hoistway bands (the same lines as 83's).
// ---------------------------------------------------------------------------------------------------------------
for(const f of [78,79,80,81]){const Y=FY(f),D=FLOOR_DATA[FLOORS_A[FLOORS_A.indexOf(f)-1]],PIT=(FLOOR_DATA[f].mr||[]).flatMap(mrHoles),   // PIT: floor f's sunken machine floors -- no deck or steel through them
  H=D.typical.shafts.map(shaftHole).concat(ESCALATOR_CUTS(f),PIT);
 typicalFraming(Y,H);
 const M=[];
 for(const z of [-41.7,-25.4,-4.7,5.8,25.5,41.8])M.push(['x',z,-XC,XC,16/12,.6]);
 for(const x of [-46.3,-25.3,-4.8,4.4,25.0,46.0])M.push(['z',x,-41.7,-25.4,1,.5]);   // (the column lines; between them the hoistways run clear)
 for(const x of [-59.5,-48.7,-32.8,-22.1,21.4,32.6,48.2,58.8])M.push(['z',x,-4.7,25.5,1,.5]);
 coreFraming(Y,M,[],D.typical.shafts.map(shaftHole).concat(PIT))}
