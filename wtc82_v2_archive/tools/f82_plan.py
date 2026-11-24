# FLOOR 82 PLAN DATA (hand-authored from E-082-4 markup + base sheet; coordinates from measured cyan segments / pixel probes).
# World frame: feet, x east, z south, origin at the 1 WTC centre.  WH = 102.03 = inside face line of the perimeter.
# H(z, x0, x1, *ops)  wall along x at z      V(x, z0, z1, *ops)  wall along z at x
# ops use ROUGH OPENINGS (s..e = the gap between the wall pieces; the hollow-metal frame sits inside it):
#   D(s,e,hinge,swing)   single door, hinge/swing as compass letters (hinge = the end of the opening the leaf hangs on,
#                        swing = the side the leaf opens toward)
#   P(s,e,swing)         pair of doors ('B' = double-acting: swings away from whoever opens it)
#   O(s,e,full)          open, cased opening (no door); full = up to the ceiling (no header)
#   E(s,e)               elevator hoistway entrance (closed car-door panels set in the opening)
# M(x0,z0,x1,z1,kind)    solid mass (shaft, hoistway, chase, column enclosure) from centreline to centreline
# Walls are written centreline to centreline; f82_build.py trims every junction (T: stem stops at the through wall's
# face; L: the H wall runs to the V wall's outer face, the V wall stops at the H wall's inner face) and validates.
WH = 102.03
WALLS, MASSES = [], []
def D(s, e, hinge, swing): return ('door', s, e, hinge, swing)
def P(s, e, swing): return ('pair', s, e, None, swing)
def O(s, e, full=False): return ('open', s, e, 'full' if full else None, None)
def E(s, e, car=None): return ('elev', s, e, car, None)   # hoistway entrance; car = the car's ID (plate on the header)
def H(z, x0, x1, *ops, t=.45, free=(), note=''): WALLS.append(dict(o='H', k=z, a=min(x0, x1), b=max(x0, x1), t=t, ops=list(ops), free=list(free), note=note))
def V(x, z0, z1, *ops, t=.45, free=(), note=''): WALLS.append(dict(o='V', k=x, a=min(z0, z1), b=max(z0, z1), t=t, ops=list(ops), free=list(free), note=note))
def M(x0, z0, x1, z1, kind): MASSES.append(dict(x0=min(x0, x1), z0=min(z0, z1), x1=max(x0, x1), z1=max(z0, z1), kind=kind))
C = .5   # core (shaft / stair / hoistway) wall thickness
CEIL = 8.625   # suspended ceiling height: 8'-7-1/2" (A-202 typical section)
ELEV_H = CEIL  # hoistway entrances on this floor run floor to ceiling

# ================================================================ NORTH TENANT ZONE (z < -43.6)
# NW offices
H(-76.67, -WH, -84.0)
V(-84.0, -WH, -76.67, D(-87.79, -84.58, 'S', 'W'))
H(-88.32, -84.0, -63.97, D(-67.64, -64.2, 'E', 'N'))
V(-63.97, -WH, -88.32)
V(-91.55, -76.67, -56.77, D(-76.45, -72.52, 'N', 'W'))
H(-56.77, -WH, -91.55)
# north-centre office
V(-6.9, -WH, -70.59)
V(6.58, -WH, -86.52)
H(-86.52, -6.9, 6.58, D(2.74, 6.36, 'E', 'N'))
# centre conference room + vestibule
H(-70.59, -14.4, -3.75)
V(-14.4, -70.59, -49.9, D(-58.2, -54.61, 'N', 'W'))
V(-3.75, -70.59, -49.9)
H(-54.25, -14.4, -3.75)
H(-49.9, -14.4, 3.24, D(-13.1, -10.2, 'W', 'S'), P(-3.04, 2.08, 'S'))
M(-9.3, -49.9, -6.3, -48.0, 'column')
V(-7.4, -48.0, -43.65, D(-48.0, -44.94, 'S', 'E'))
# corridor east wall / computer room west wall (runs on south through the core as the service-corridor east wall)
M(3.0, -73.5, 10.64, -70.3, 'chase')
V(3.24, -70.3, -14.95, D(-65.7, -62.75, 'S', 'W'), D(-36.75, -33.95, 'N', 'E'), D(-20.52, -17.16, 'N', 'W'), t=C)
# computer room / NE conference room
H(-70.55, 10.64, 81.9, D(34.38, 37.23, 'E', 'N'), D(38.96, 41.86, 'W', 'N'))
V(38.05, -70.55, -43.3)
V(79.8, -70.55, -43.3, P(-56.24, -50.34, 'E'))
M(79.8, -70.55, 81.91, -57.03, 'casework')          # full-height built-in storage on the passage side (cyan box on the markup)
H(-50.0, 79.8, 81.9)
H(-45.9, 79.8, 81.9)
V(81.9, -50.0, -45.9, D(-49.6, -46.3, 'S', 'E'))
# NE offices
V(77.46, -WH, -86.41, D(-90.28, -86.64, 'S', 'E'))
H(-86.41, 77.46, WH)
H(-66.47, 88.0, WH)
V(88.0, -66.47, -49.8, P(-56.14, -50.6, 'W'))
H(-49.8, 88.0, WH)
M(88.0, -49.8, 90.6, -37.72, 'chase')
# ================================================================ CORE, NORTH HALF
# north core wall (west part stops at the service corridor; east part from the corridor east wall)
H(-43.65, -81.68, -4.03, D(-53.47, -50.62, 'E', 'N'), t=C)
H(-43.3, 3.24, 81.68, D(10.11, 12.86, 'W', 'N'), D(28.84, 31.74, 'E', 'N'), t=C)
# stair 2 (west) + AC shaft + chase
V(-81.68, -43.65, -23.7, t=C)
V(-73.54, -43.65, -23.7, D(-42.9, -39.7, 'N', 'W'), t=C)
H(-28.08, -81.68, -73.54, t=C)
M(-81.68, -28.08, -73.54, -23.7, 'AC shaft')
M(-84.4, -38.8, -81.68, -23.7, 'chase')
H(-23.7, -84.4, -67.4, D(-72.22, -68.76, 'E', 'N'))
# shaft row
V(-67.56, -43.65, -38.38, t=C)
M(-67.56, -43.65, -62.07, -38.38, 'pipe shaft')
M(-62.07, -43.65, -54.64, -38.38, 'RA shaft')
V(-54.64, -43.65, -38.38, t=C)
V(-47.41, -43.65, -38.38, t=C)                       # Tel Cl NW between
M(-47.41, -43.65, -25.0, -38.38, 'SA&RA shaft')
M(-25.0, -43.65, -15.02, -38.38, 'steam shaft')
M(-15.02, -43.65, -8.99, -38.38, 'SA shaft')
M(-8.99, -43.65, -4.03, -38.38, 'pipe shaft')
H(-38.38, -67.56, -4.03, t=C)
V(-62.07, -43.65, -23.22, D(-27.06, -23.45, 'S', 'W'), t=C)
M(-67.4, -26.47, -65.7, -24.62, 'column')
# stair passage / vestibule / closet NW (west)
H(-27.31, -62.07, -53.06, D(-56.85, -53.29, 'E', 'S'))
V(-53.06, -27.31, -19.25, D(-22.93, -19.48, 'S', 'W'))   # hinged south: open, the leaf lies against the jog's south wall (north, it closed the way on)
H(-23.22, -67.4, -57.23)
V(-57.23, -23.22, -15.1)
H(-19.25, -57.23, -14.5)
V(-72.88, -23.7, -15.2)
V(-67.4, -24.62, -15.1)
H(-15.2, -75.4, -72.88)
# plenum / janitor / service corridor (west side)
V(-11.1, -38.38, -26.32)
M(-15.4, -38.38, -11.1, -29.4, 'shaft (X on plan)')
H(-26.32, -11.1, -4.03)
H(-23.16, -53.06, -4.03)
V(-4.03, -43.65, -15.1, D(-34.9, -31.7, 'N', 'E'), t=C)
# closet row (west) -- one south wall with the closet doors
H(-15.1, -67.4, -4.03, D(-63.82, -60.67, 'W', 'N'), D(-53.34, -50.18, 'W', 'S'), D(-41.84, -38.3, 'W', 'S'),
  D(-29.78, -26.27, 'E', 'S'), D(-19.09, -15.38, 'E', 'S'))
V(-45.83, -19.25, -15.1)
V(-34.26, -19.25, -15.1)
V(-21.31, -19.25, -15.1)
V(-14.5, -19.25, -15.1)                     # the closet ends where stair 2's second flight passes over
# centre north (east of the service corridor)
V(6.25, -43.3, -37.49)
V(16.37, -43.3, -37.49, t=C)
H(-37.49, 3.24, 25.2)
M(3.24, -43.3, 6.25, -37.49, 'chase')
M(16.37, -43.3, 25.96, -37.95, 'AC shaft')
V(25.96, -43.3, -37.95, t=C)
V(33.14, -43.3, -37.95, t=C)                         # Tel Cl NE between
M(33.14, -43.3, 61.76, -37.95, 'SA&RA shaft')
H(-37.95, 25.2, 61.76, t=C)
M(61.76, -43.3, 67.48, -37.95, 'pipe shaft')
V(25.2, -37.95, -26.2)
M(24.0, -26.2, 26.0, -24.4, 'column')
V(24.18, -24.4, -22.94)
H(-22.94, 3.24, 52.55)
V(9.99, -22.94, -14.95)
M(9.99, -22.94, 14.74, -14.95, 'shaft')
V(14.74, -22.94, -14.95)
# (the duct space beside it is closed off under stair 1's second flight: 17_stairs.js builds its divider)
V(29.32, -18.84, -14.95)
H(-18.84, 29.32, 52.55)
# stair passage / vestibule / closet NE (east)
V(61.76, -43.3, -22.9, D(-26.9, -23.12, 'S', 'E'), t=C)
H(-27.13, 52.55, 61.76, D(52.78, 56.62, 'W', 'S'))
V(52.55, -27.13, -14.95, D(-22.35, -19.1, 'S', 'E'))   # hinged south (as W)
V(56.85, -22.9, -18.84)
H(-18.84, 52.55, 56.85)
H(-22.9, 56.85, 67.26)
V(67.26, -23.42, -14.95, D(-18.69, -15.17, 'S', 'W'))
H(-14.95, 3.24, 67.26, D(38.96, 42.27, 'E', 'S'))
M(65.6, -26.3, 67.5, -23.42, 'column')
# stair 1 (east)
V(67.48, -43.3, -37.95, t=C)
V(73.39, -43.3, -23.38, D(-42.9, -39.7, 'N', 'E'), t=C)
V(81.68, -43.3, -23.38, t=C)
H(-27.67, 73.39, 81.68, t=C)
M(73.39, -27.67, 81.68, -23.38, 'AC shaft')
H(-23.38, 67.26, 81.68, D(68.63, 72.09, 'E', 'N'))
V(72.42, -23.38, -15.99)
H(-15.99, 72.42, 81.45)
# east reception / vestibule
V(81.45, -15.99, -3.4, P(-14.01, -8.48, 'W'))
H(-23.1, 87.7, WH, free=('a',))
H(-6.65, 87.63, WH)
V(87.63, -6.65, -3.4)
H(-3.6, 81.45, 87.63, P(81.68, 87.4, 'N'))
# corridor west end
V(-75.4, -15.2, -6.96, P(-13.5, -8.21, 'E'))
# ================================================================ CORE, SOUTH HALF
# corridor south wall (west) and the west core blocks
H(-6.96, -75.4, -4.03, D(-59.27, -55.88, 'W', 'S'), D(-26.04, -22.32, 'E', 'S'))
M(-67.4, -6.96, -59.52, 23.37, 'hoistways PE#81-83')
V(-59.52, -6.96, 23.37, t=C)
V(-48.76, -6.96, 23.37, t=C)
H(-0.19, -59.52, -51.69, D(-59.27, -55.22, 'W', 'S'))
M(-51.69, -0.19, -48.76, 9.1, 'plumbing chase')
H(9.1, -56.34, -48.76, free=('a',))
M(-48.76, -6.96, -32.83, 23.37, 'hoistways PE#84-89')
V(-32.83, -6.96, 23.8, t=C)
M(-32.83, -6.96, -26.27, -2.79, 'TE & pipe shaft')
V(-26.27, -6.96, -2.79)
H(-2.79, -32.83, -24.5, free=('b',))
H(6.83, -32.83, -24.84, free=('b',))
V(-22.07, -6.96, 23.8, t=C)
M(-22.07, -7.1, -14.2, 23.8, 'hoistways PE#90-92')
M(-14.2, -6.96, -4.03, -3.57, 'AC shaft')
M(-14.2, -3.57, -4.03, 7.0, 'hoistway FE#50')
V(-14.2, 7.0, 23.5, t=C)
H(7.0, -14.2, -4.03, E(-11.31, -6.58, 'FE 50'), t=C)
H(23.5, -14.2, -4.03, E(-12.68, -7.34, 'CE 6'), t=C)
V(-4.03, -6.96, 43.05, P(13.06, 18.25, 'E'), t=C)
# south shaft block
H(23.8, -35.56, -14.2, t=C)
M(-35.56, 23.8, -14.9, 38.0, 'SA&RA shaft / PE#7')
M(-14.9, 23.5, -4.03, 38.0, 'hoistway CE#6')
H(38.0, -35.56, -4.03, t=C)
M(-35.56, 38.0, -33.32, 43.05, 'AC shaft')
V(-33.32, 38.0, 43.05)
V(-26.29, 38.0, 43.05)
M(-26.29, 38.0, -22.38, 43.05, 'pipe shaft')
M(-22.38, 38.0, -16.55, 43.05, 'AC shaft')
V(-16.55, 38.0, 43.05)
V(-6.68, 38.0, 43.05)
M(-6.68, 38.0, -4.03, 43.05, 'closet (no door)')
# south core wall (one line from the SW conference room to the SE pipe shaft)
H(43.05, -35.56, 61.71, D(-32.48, -29.53, 'W', 'S'), D(-13.4, -10.09, 'W', 'S'), P(-3.22, 2.58, 'S'),
  D(17.36, 20.44, 'E', 'S'), D(25.73, 29.55, 'W', 'N'), P(33.42, 38.56, 'N'), D(57.89, 61.48, 'E', 'N'))
# corridor south wall (east), spine east wall, SE core blocks
H(-6.9, 3.2, 81.45, D(6.81, 9.91, 'E', 'N'), D(21.77, 25.48, 'E', 'S'), O(49.45, 57.55, full=True))
V(3.2, -6.9, 43.05, D(1.87, 4.83, 'S', 'W'), D(20.7, 23.7, 'S', 'E'), D(26.85, 30.16, 'S', 'E'), t=C)
H(0.17, 3.2, 13.12)
H(5.08, 3.2, 13.19, t=C)
V(13.12, -6.9, 5.08)
V(13.19, 5.08, 38.66, t=C)
H(24.51, 3.2, 13.19, t=C)
M(13.12, -6.9, 21.38, 23.52, 'hoistways PE#93-95')
M(13.19, 23.52, 23.42, 38.66, 'SA&RA shaft')
V(21.38, -6.9, 23.52, t=C)
H(0.55, 21.38, 29.73, D(21.63, 25.84, 'E', 'S'))
M(29.73, 0.14, 32.63, 10.11, 'plumbing chase')
H(9.86, 26.6, 29.73, free=('a',))
V(32.63, -14.95, 23.52, P(-14.3, -7.59, 'B'), t=C)
M(32.63, -6.9, 48.2, 23.52, 'hoistways PE#96-98, 78-80')
V(48.2, -6.9, 23.52, E(-3.83, 0.55, 'PE 78'), E(6.7, 10.62, 'PE 79'), E(16.73, 20.7, 'PE 80'), t=C)
V(58.8, -6.9, 23.52, E(-3.83, 0.34, 'PE 77'), E(6.55, 10.72, 'PE 76'), E(16.52, 20.65, 'PE 75'), t=C)
M(58.8, -6.9, 67.3, 23.52, 'hoistways PE#75-77')
H(23.52, 13.19, 67.3, t=C)
V(67.3, -6.9, 44.13, t=C)
H(38.66, 3.2, 23.42, t=C)
M(3.2, 38.66, 16.45, 43.05, 'AC pipe shaft')
V(16.45, 38.66, 43.05)
V(21.54, 38.66, 43.05)
M(21.54, 38.66, 23.42, 43.05, 'chase')
V(23.42, 23.52, 43.05)
M(23.42, 23.52, 25.02, 26.73, 'column')
M(40.34, 23.52, 48.2, 26.9, 'AC shaft')
V(43.16, 26.9, 43.05)
M(61.71, 38.84, 67.3, 44.13, 'pipe shaft')
M(65.63, 23.52, 67.3, 26.65, 'column')
M(3.45, 5.33, 4.9, 6.2, 'column')        # core column 804 (found on the electrical plan), NW corner of stair B
# column enclosures drawn on the plan around core columns that are not inside a shaft
M(3.24, -26.5, 5.0, -24.1, 'column')
M(3.2, -4.6, 4.9, -2.4, 'column')
M(3.2, 24.3, 4.8, 26.4, 'column')
M(43.9, 41.0, 46.6, 43.3, 'column')
M(23.42, 40.6, 25.6, 43.3, 'column')
# exposed wide-flange core columns (spray-fireproofed) standing in the AC plenums: flanges run E-W
for _x, _z in [(-46.44, -25.3), (-25.43, -25.45), (-5.02, -25.45), (46.27, -25.12)]: M(_x - 1.0, _z - .85, _x + 1.0, _z + .85, 'steel column')
V(47.64, 43.05, 46.0, free=('b',))
V(55.78, 43.05, 46.0, free=('b',))
# ================================================================ SOUTH / WEST / EAST TENANT ZONES
# SW conference room
H(23.37, -67.4, -35.56)
V(-35.56, 23.37, 43.05, t=C)
M(-67.4, 23.37, -65.68, 30.67, 'column')
M(-47.77, 23.37, -45.55, 26.88, 'column')
H(41.08, -58.27, -35.56)
M(-47.61, 41.08, -45.02, 42.98, 'column')
V(-58.27, 41.08, 42.9)
V(-52.98, 41.08, 42.98, free=('b',))
H(38.25, -67.4, -62.24)
V(-62.24, 38.25, 42.9)
M(-67.4, 38.25, -62.24, 42.9, 'pipe shaft')
H(42.9, -62.24, -58.27, D(-62.0, -58.5, 'W', 'N'))
# west office strip
V(-67.4, -6.96, 45.43, t=C)
V(-83.6, 8.36, 45.43, D(15.2, 18.15, 'N', 'E'), D(25.28, 28.6, 'S', 'E'), D(29.1, 32.71, 'N', 'E'), D(41.61, 45.2, 'N', 'E'))
H(8.36, -83.6, -67.4)
H(18.79, -83.6, -67.4)
H(28.85, -83.6, -67.4)
H(39.19, -83.6, -67.4)
H(45.43, -83.6, -67.4)
# SE: model shop / office
H(26.65, 67.3, WH, P(80.54, 85.57, 'N'))
H(9.73, 67.3, 80.23, free=('b',))
V(43.16, 43.05, WH)
H(60.69, 29.63, 43.16)
V(29.63, 60.69, 85.52, D(61.8, 64.86, 'N', 'E'))
H(85.52, 29.63, 31.54)
V(31.54, 85.52, 90.66)
H(90.66, 31.54, 43.16)
H(65.42, 15.68, 29.63)
H(78.02, 15.68, 29.63)
V(15.68, 65.42, 78.02, D(65.65, 69.04, 'N', 'E'))
H(90.08, 83.59, WH, D(83.81, 87.35, 'W', 'S'))
V(83.59, 90.08, WH)

# ================================================================ ROOM FINISHES (rectangles; a room may be several)
# kind -> floor / wall-face finish (f82_build.py): plenum = mechanical room, concrete floor, no ceiling (open to the slab above,
# its walls run up to the slab); restroom = dark 12" floor tile + white wall tile to 8'-0" with a
# painted band above; powder = tile floor, painted walls; concrete = sealed smooth concrete floor; freight = vinyl
# asbestos tile; lobby = passenger elevator lobby (marble + carpet runner, travertine sides, wood-panel back wall,
# drywall ceiling).  Everything else: carpet, painted walls, lay-in ceiling.
ROOMS = []
def R(name, kind, *rects): ROOMS.append(dict(name=name, kind=kind, rects=[list(r) for r in rects]))
R('women W powder room', 'powder', (-59.52, -6.96, -48.76, -0.19))
R('women W', 'restroom', (-59.52, -0.19, -48.76, 23.37))
R('men', 'restroom', (-32.83, -6.96, -22.07, 23.8))
R('women E powder room', 'powder', (21.38, -6.9, 32.63, 0.55))
R('women E', 'restroom', (21.38, 0.55, 32.63, 23.52))
R('passenger elevator lobby', 'lobby', (48.2, -6.9, 58.8, 23.52))
R('freight lobby (service room)', 'freight', (-14.2, 7.0, -4.03, 23.5))
R('Tel Cl NW', 'concrete', (-54.64, -43.65, -47.41, -38.38))
R('closet NW', 'concrete', (-67.4, -23.22, -57.23, -15.1))
R('closet row W', 'concrete', (-57.23, -19.25, -14.5, -15.1))
R('stair 2 (to 83)', 'stair', (-15.29, -23.16, -4.03, -19.25), (-14.5, -19.25, -4.03, -15.1))   # its first flight + the closed space under the second
R('stair 1 (to 83)', 'stair', (14.74, -22.94, 25.99, -18.84), (14.74, -18.84, 29.32, -14.95))
R('janitor closet', 'concrete', (-11.1, -38.38, -4.03, -26.32))
R('AC plenum W', 'plenum', (-62.07, -38.38, -11.1, -27.31), (-53.06, -27.31, -4.03, -23.16), (-11.1, -26.32, -4.03, -23.16))
R('stair C', 'stair', (-81.68, -43.65, -73.54, -28.08))
R('vestibule + passage W', 'concrete', (-73.54, -43.65, -62.07, -23.7), (-62.07, -27.31, -53.06, -23.22), (-57.23, -23.22, -53.06, -19.25))
R('Elec Cl N', 'concrete', (6.25, -43.3, 16.37, -37.49))
R('Tel Cl NE', 'concrete', (25.96, -43.3, 33.14, -37.95))
R('closet N', 'concrete', (3.24, -37.49, 25.2, -22.94))
R('closet by stair 1 flight', 'concrete', (3.24, -22.94, 9.99, -14.95))
R('closet row E', 'concrete', (29.32, -18.84, 52.55, -14.95))
R('closet NE', 'concrete', (52.55, -18.84, 67.26, -14.95), (56.85, -22.9, 67.26, -18.84))
R('AC plenum E', 'plenum', (25.2, -37.95, 52.55, -22.94), (52.55, -37.95, 61.76, -27.13))
R('stair A', 'stair', (73.39, -43.3, 81.68, -27.67))
R('vestibule + passage E', 'concrete', (61.76, -37.95, 73.39, -23.38), (67.48, -43.3, 73.39, -37.95), (52.55, -27.13, 61.76, -22.94), (52.55, -22.94, 56.85, -18.84))
R('transfer corridor W', 'concrete', (-53.06, -23.16, -15.29, -19.25))   # vestibule W -> stair 2 (stair C continues up): dustproofed concrete like the passages
R('transfer corridor E', 'concrete', (25.99, -22.94, 52.55, -18.84))     # vestibule E -> stair 1 (stair A continues up)
R('closet C', 'concrete', (3.2, -6.9, 13.12, 0.17))
R('Elec Cl C', 'concrete', (3.2, 0.17, 13.12, 5.08))
R('stair B', 'stair', (3.2, 5.08, 13.19, 24.51))
R('closet S', 'concrete', (3.2, 24.51, 13.19, 38.66))
R('Tel Cl SE', 'concrete', (16.45, 38.66, 21.54, 43.05))
R('Tel Cl SW', 'concrete', (-33.32, 38.0, -26.29, 43.05))
R('Elec Cl S', 'concrete', (-16.55, 38.0, -6.68, 43.05))
R('storage 8208', 'concrete', (79.8, -50.0, 81.9, -45.9))   # (the closet off the NE conference room)
# tenant rooms (from the fit-out walls above): their door signs (build_floor: a name ending in a number -> the name on the plate, the
# number under it) and the furniture (tools/furnish82.py).  Names as labelled on E-082-4 (OFFICE, CONF ROOM, CONFERENCE ROOM, COMPUTER
# ROOM, MODEL ROOM SHOP, FILES); the two closets it leaves unlabelled (8208, 8215) are storage / files
WHn = 102.03
R('office 8201', 'tenant', (-WHn, -WHn, -84.0, -76.67))
R('office 8202', 'tenant', (-84.0, -WHn, -63.97, -88.32))
R('office 8203', 'tenant', (-WHn, -76.67, -91.55, -56.77))
R('office 8204', 'tenant', (-6.9, -WHn, 6.58, -86.52))
R('conference 8205', 'tenant', (-14.4, -70.59, -3.75, -54.25))
R('computer room 8206', 'tenant', (3.24, -70.55, 38.05, -43.3))
R('conference 8207', 'tenant', (38.05, -70.55, 79.8, -43.3))
R('office 8209', 'tenant', (77.46, -WHn, WHn, -86.41))
R('office 8210', 'tenant', (88.0, -66.47, WHn, -49.8))
R('conference 8211', 'tenant', (-62.24, 23.37, -35.56, 41.08), (-67.4, 23.37, -62.24, 38.25), (-62.24, 41.08, -58.27, 42.9))
R('office 8212', 'tenant', (-83.6, 8.36, -67.4, 18.79))
R('conference 8213', 'tenant', (-83.6, 18.79, -67.4, 28.85))
R('conference 8214', 'tenant', (-83.6, 28.85, -67.4, 39.19))
R('files 8215', 'tenant', (-83.6, 39.19, -67.4, 45.43))
R('model shop 8216', 'tenant', (23.42, 26.73, 43.16, 43.05), (25.02, 23.52, 40.34, 26.73))
R('office 8217', 'tenant', (43.16, 26.9, 61.71, 43.05), (48.2, 23.52, 65.63, 26.9))
R('office 8218', 'tenant', (15.68, 65.42, 29.63, 78.02))
R('files 8219', 'tenant', (31.54, 60.69, 43.16, 90.66), (29.63, 60.69, 31.54, 85.52))
R('office 8220', 'tenant', (83.59, 90.08, WHn, WHn))
# ================================================================ ELEVATOR CALL STATIONS (x, z on the wall face, facing nx,nz)
CALLS = [dict(x=48.45, z=3.6, nx=1, nz=0, sign=True, note='passenger: one station for PE#75-80'),   # (sign: the floor sign over it -- local banks only)
         dict(x=-5.3, z=7.25, nx=0, nz=1, note='freight FE#50'),
         dict(x=-6.2, z=23.25, nx=0, nz=-1, note='freight CE#6')]
# ================================================================ CEILING BREAKS: lines where one room's ceiling grid ends and the next begins
# (H/V, line, from, to).  The corridor network is split at each branch so every corridor run gets its own centred grid and
# light row; a flat metal seam marks each break.  The lobby mouth is one too (no header there, the ceiling changes to drywall).
CEIL_BREAKS = [('H', -15.2, -72.88, -67.4),    # N-S passage W  | main corridor
               ('H', -15.1, -4.03, 3.24),      # service corridor | main corridor
               ('H', -6.9, -4.03, 3.2),        # main corridor | spine corridor south
               ('H', -14.95, 67.26, 72.42),    # N-S passage E  | main corridor
               ('H', -43.65, -4.03, 3.24),     # service corridor | north vestibule
               ('H', -6.9, 49.45, 57.55),      # main corridor | passenger elevator lobby
               ('V', -4.03, -15.1, -6.96),     # main corridor W | cross-corridor confluence
               ('V', 3.22, -14.95, -6.9),      # cross-corridor confluence | main corridor E
               ('V', -15.29, -22.935, -19.475),  # hallway W | stair 2 (open to the stair above)
               ('V', 25.99, -22.715, -18.6)]     # hallway E | stair 1
# drywall ceilings with can lights (offsets from the area's centre); the passenger lobby is built on its own
DRYWALL = [dict(rect=(-4.03, -14.95, 3.22, -6.9), cans=[(-1.75, -1.75), (1.75, -1.75), (-1.75, 1.75), (1.75, 1.75)], note='cross-corridor confluence')]
# ================================================================ TOILET ROOMS (A-AB-214 fixtures, laid out per the E-082 core plan)
# stalls: centre of the back wall face, n into the room, L along the wall, D to the front line, k stalls; urinals: first one, spacing;
# lavs: counter centre on the wall face; vanity: powder room shelf; towel / napkin: wall face point + its normal
TOILETS = {
 'women W': dict(stalls=[dict(x=-49.01, z=16.24, n=(-1, 0), L=13.82, D=5.0, k=5, snd=True, hr=1)],
                 lavs=[dict(x=-51.69, z=4.6, n=(-1, 0), L=6.6, k=3)], vanity=[dict(x=-52.4, z=-6.735, n=(0, 1), L=5.0)],
                 towel=[(-55.0, 8.875, 0, -1)], napkin=[(-53.0, 0.035, 0, 1)]),
 'men': dict(stalls=[dict(x=-32.58, z=15.305, n=(1, 0), L=16.49, D=5.0, k=6, hr=1)],
             urinals=[dict(x=-22.32, z=22.1, n=(-1, 0), s=2.25, k=5)], screens=[(-24.49, 11.55, -22.32, 11.8)],   # the screen at the sink end of the row
             lavs=[dict(x=-29.7, z=-2.565, n=(0, 1), L=5.4, k=3), dict(x=-29.7, z=6.605, n=(0, -1), L=5.4, k=3)], towel=[(-32.58, 2.0, 1, 0)]),
 'women E': dict(stalls=[dict(x=32.38, z=16.69, n=(-1, 0), L=13.16, D=5.0, k=5, snd=True, hr=1)],
                 lavs=[dict(x=29.73, z=5.2, n=(-1, 0), L=6.6, k=3)], vanity=[dict(x=28.6, z=-6.675, n=(0, 1), L=5.0)],
                 towel=[(27.5, 9.635, 0, -1)], napkin=[(28.0, 0.775, 0, 1)])}
# ================================================================ CARPET INLAYS (diamonds) outside the lobby: the centre of the cross corridors
INLAYS = [(-0.415, -10.925)]   # main corridor (z -14.95..-6.9) x spine / service corridor (x -4.03..3.2)
# ================================================================ CORE COLUMNS (46 located on the base sheet; the 47th is not drawn on this sheet)
# Steel is built inside whatever holds it (shaft, enclosure); the plan shows furred enclosures for six that are not inside a
# shaft (added to MASSES above as 'column'), and four exposed wide-flange columns in the AC plenums ('steel column').
CORE_COLS = [[4.16, 5.7], [-4.82, -41.86], [-46.01, -41.79], [-25.07, -41.74], [45.91, -41.71], [4.39, -41.61], [24.62, -41.56], [-66.19, -40.52], [66.37, -40.39], [-66.59, -25.56], [-25.43, -25.45], [-5.02, -25.45], [25.1, -25.38], [-46.44, -25.3], [4.21, -25.33], [66.52, -25.2], [46.27, -25.12], [-40.9, -4.85], [-14.39, -4.85], [14.16, -4.85], [-66.54, -4.67], [40.21, -4.67], [66.54, -4.31], [-5.02, -3.57], [4.24, -3.5], [-66.39, 5.71], [-40.92, 5.71], [-14.41, 5.79], [14.11, 5.89], [40.19, 5.89], [66.67, 5.89], [-24.97, 25.07], [3.83, 25.33], [-46.6, 25.51], [-66.44, 25.53], [-4.72, 25.63], [23.78, 25.63], [66.57, 25.73], [45.04, 25.99], [-66.16, 40.57], [66.11, 41.03], [-46.19, 41.71], [4.03, 41.64], [-5.0, 41.92], [-25.07, 41.92], [45.27, 41.97], [24.44, 42.09]]
# ================================================================ PLENUM LAMPS ("VT" on the electrical plan): wall-mounted bare incandescent lampholders.
# (x, z) on the face they are mounted on, (nx, nz) = the way the face looks
LAMPS = [(-61.82, -33.1, 1, 0), (-46.0, -38.13, 0, 1), (-46.44, -26.15, 0, -1), (-25.43, -26.3, 0, -1), (-22.3, -38.13, 0, 1), (-11.33, -31.2, -1, 0),   # west plenum
         (32.5, -37.7, 0, 1), (45.8, -37.7, 0, 1), (61.51, -32.8, -1, 0), (46.27, -25.97, 0, -1)]                                                       # east plenum
# ================================================================ ELECTRICAL (E-082 electrical core plan; x = -66.59 + (px-194)/8.686, z = -25.4 + (py-339)/8.686)
# Core-room lights as the plan shows them (a ceiling holding any of them takes these instead of the automatic layout; each
# fills the tile cell it falls in):  kind R = porcelain lampholder (bare bulb), FE = fluorescent troffer on the emergency
# circuit, FC = troffer on the service-room circuit, REC = troffer.
CORE_LIGHTS = [
 ('R', -62.45, -18.95), ('R', -51.8, -16.94), ('R', -40.3, -16.94), ('R', -29.06, -16.94), ('R', -17.26, -16.94),     # closet NW, closet row W
 ('R', -7.47, -31.7), ('R', -50.9, -40.6),                                                                              # janitor, Tel Cl NW
 ('R', 8.93, -30.35), ('R', 19.99, -30.35), ('R', 29.55, -40.6),                                   # closet N, Tel Cl NE  (Elec Cl N: its lampholder from the slab, 24_electric.js)
 ('R', 61.6, -17.0), ('R', 40.6, -16.9), ('R', 6.6, -18.9),                                                             # closet NE, closet row E, closet by the stair B flight
 ('R', 6.9, -3.3), ('R', 7.8, 31.7), ('R', -30.8, 40.5), ('R', 19.0, 40.85),        # closet C (N part), Elec Cl C, closet S, Tel Cl SW, Tel Cl SE  (Elec Cl S: from the slab)
 ('FE', -67.6, -32.8, 'x'), ('FE', -57.55, -25.2, 'x'), ('FE', -48.6, -21.2, 'x'), ('FE', -33.95, -21.2, 'x'), ('FE', -18.1, -21.2, 'x'),   # west vestibule, passage, hallway
 ('FE', 66.8, -31.9, 'x'), ('FE', 56.7, -24.4, 'x'), ('FE', 32.8, -20.9, 'x'), ('FE', 48.1, -20.9, 'x'),                                    # east
 ('REC', -55.2, 4.6, 'z'), ('REC', -52.66, -4.6, 'x'), ('REC', -56.4, 14.7, 'z'), ('REC', -56.4, 18.7, 'z'),                                      # women W: powder room, stalls
 ('REC', -28.5, -0.5, 'x'), ('REC', -28.5, 5.5, 'x'), ('REC', -25.9, 13.2, 'z'), ('REC', -25.9, 17.2, 'z'),              # men
 ('REC', 25.6, 5.2, 'z'), ('REC', 28.5, -4.0, 'x'), ('REC', 25.05, 15.1, 'z'), ('REC', 25.05, 19.1, 'z'),                                        # women E
 ('FC', -9.2, 12.1, 'x'), ('FC', -9.2, 19.9, 'x')]                                                                      # service room (freight lobby)
# tenant passages the open-office grid's fixtures do not reach (too narrow for them): 2' x 2' fixtures in half cells -- the corridor
# north from the north double doors; the corridor east of the core running north from the chase (x 81.9 - 88, z -37.7 - -66.5)
EXTRA_LIGHTS = [('', -1.0, z) for z in (-53.0, -59.0, -65.0)] + [('', 85.0, z) for z in (-41.0, -47.0, -53.0, -59.0, -65.0)]
# corridor fixtures marked FB-E (emergency): the automatic corridor fixture nearest each point goes on the emergency circuit
FB_E = [(-36.2, -11.0), (35.7, -10.9), (-0.3, -19.2), (-0.8, 28.2)]
# exit signs: x, z = the wall face; n = the wall face's normal (into the room); mount 'side' = projecting from the wall, double-faced,
# the arrow on each face pointing at the wall (the door is on that wall); 'flat' = on the wall, arrow toward the world direction d
EXITS = [dict(x=-66.6, z=-14.85, n=(0, 1), mount='side', note='corridor W: the stair C passage is on this wall'),
         dict(x=66.6, z=-14.7, n=(0, 1), mount='side', note='corridor E: the stair A passage is on this wall'),
         dict(x=-66.0, z=-38.13, n=(0, 1), mount='flat', d=(-1, 0), note='vestibule W: toward stair C (down)'),
         dict(x=65.4, z=-37.95, n=(0, 1), mount='flat', d=(1, 0), note='vestibule E: toward stair A (down)'),
         dict(x=2.95, z=22.2, n=(-1, 0), mount='side', over=True, note='stair B door'),
         dict(x=-70.49, z=-23.475, n=(0, 1), mount='flat', over=True, note='stair C: the vestibule door at the end of the passage (faces down it)'),
         dict(x=70.36, z=-23.155, n=(0, 1), mount='flat', over=True, note='stair A: the vestibule door at the end of the passage (faces down it)'),
         ]
# tenant side: f82_build.py adds a sign over every door leading from a tenant area straight into the core corridors
PUBLIC = [(-75.4, -15.1, 81.45, -6.9), (-4.03, -6.9, 3.2, 43.05), (-4.03, -49.9, 3.24, -15.1), (-7.4, -49.9, -4.03, -43.65)]   # corridors, spine, service corridor + north vestibule
# power.  Elec Cl N / S per E-A-83 ("Electric closet plans and sections", type E typical; type A on 77 and 81, where the taps are) and
# E-A-91 (light and power riser 59-92): the 1600A 480/277V busduct (2) and the 1600A 208/120V busduct (3) side by side against the
# back wall, the 480/277V lighting panel LP (12) on one end wall, the 208/120V receptacle panel RP (13) on the other; Elec Cl S the
# same, opposite hand.  x, z = centre on the wall face; nx, nz = out of the wall.  Closet C: the emergency panel ERPC on its south
# wall beside column 804 on 78 and 82 (the user: closet C has the TSC + relay on every floor, the ERP-C on 78 and 82) with the fused disconnect off the emergency riser's cable tap box (E-AB-3); the
# fire alarm's fused cut-out (FC) under it on PSR floors (NCSTAR 1-4C fig. 5-20; WTC-499.18: 2-pole 30A, 120/208V).
PANELS = [dict(id='TSC', x=5.95, z=.395, nx=0, nz=1, w=2.0, h=3.0),         # closet C's terminal strip cabinet, every floor (part plan; the user)
          dict(id='ERPC', x=7.55, z=4.83, nx=0, nz=-1, w=1.8, h=4.0),
          dict(id='DSW', x=9.65, z=4.83, nx=0, nz=-1, w=.95, h=1.4),
          dict(id='B2N', x=12.2, z=-37.715, nx=0, nz=-1, w=1.2, h=0),     # 480/277V busduct (from the door: left)
          dict(id='B3N', x=10.4, z=-37.715, nx=0, nz=-1, w=1.2, h=0),     # 208/120V busduct
          dict(id='LPN', x=16.12, z=-40.38, nx=-1, nz=0, w=1.67, h=4.5),  # LP on the east end wall
          dict(id='RPN', x=6.475, z=-40.38, nx=1, nz=0, w=1.67, h=4.5),   # RP on the west end wall
          dict(id='B2S', x=-10.72, z=38.25, nx=0, nz=1, w=1.2, h=0),
          dict(id='B3S', x=-12.52, z=38.25, nx=0, nz=1, w=1.2, h=0),
          dict(id='LPS', x=-6.905, z=40.54, nx=-1, nz=0, w=1.67, h=4.5),
          dict(id='RPS', x=-16.325, z=40.54, nx=1, nz=0, w=1.67, h=4.5)]
# closet C risers (part plan "Typical plan Cl. C"; E-AB-3: the existing emergency feeder riser), exposed, through grouted slab openings
RISERS = [(11.18, .97), (11.68, .97), (12.18, .97), (12.6, .97), (11.18, 1.4), (11.68, 1.4), (12.18, 1.4), (12.6, 1.4), (12.18, 1.83), (12.6, 1.83),
          (11.68, 1.9), (11.68, 2.33), (11.68, 2.84), (11.68, 3.27), (11.68, 3.74), (11.68, 4.2)]
CPB = (3.45, .62, 4.15, 1.27)            # fire communication pull box (west wall, NW corner)
RELAY = (8.55, .42, 9.05, .9)            # 30A mech-held relay (north wall)
CLOSETS_E = {'C': (3.2, .17, 13.12, 5.08), 'N': (6.25, -43.3, 16.37, -37.49), 'S': (-16.55, 38.0, -6.68, 43.05)}   # rebuilt on floors without a layout
