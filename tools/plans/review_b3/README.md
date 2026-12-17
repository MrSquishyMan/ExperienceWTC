SA-5 scan tools from the B3 review (v2.5.12).  `sa5reg.py`: the quadratic registration of SA-5 rev 5 (v2.5.1); `reg2.py`: the local
registration (each column's drawn box matched to its centre, residuals spread over the four nearest); `steel_place.py`: every member's
drawn line measured at three stations (writes /tmp/b3_place.json); `crops.py '[[x0,z0,x1,z1,"label"],...]' out.png scale`: scan crops with
the built members in red; `missing.py`: heavy drawn lines no member covers.  They read the scan from the path in `sa5reg.py`.
