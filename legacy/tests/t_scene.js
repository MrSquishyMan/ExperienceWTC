// TEST SCENE (not shipped): a 40x30 room, L and T junctions, a single door, a pair, a short stair onto a platform.
function where(){return 'test'}
W.box(-30,-30,30,30,-.5,0,{s:MAT.slab,t:MAT.carpet,b:MAT.slab});
const H=9,t=.42;
wall({a:[-20,-15],b:[20,-15],t,y0:0,y1:H,mp:MAT.paint,mm:MAT.paint});
wall({a:[20,-15],b:[20,15],t,y0:0,y1:H,mp:MAT.paint,mm:MAT.paint});
wall({a:[20,15],b:[-20,15],t,y0:0,y1:H,mp:MAT.paint,mm:MAT.paint,ops:[{c:20,w:6,h:7,type:'pair',swing:-1}]});
wall({a:[-20,15],b:[-20,-15],t,y0:0,y1:H,mp:MAT.paint,mm:MAT.paint});
wall({a:[0,-15],b:[0,5],t,y0:0,y1:H,mp:MAT.paint,mm:MAT.paintCore,ops:[{c:10,w:3,h:7,type:'door',hinge:-1,swing:1}]});
for(let i=0;i<8;i++)W.box(8,-5+i*1,14,-4+i*1,0,(i+1)*.55,MAT.vct);
W.box(8,3,14,8,0,4.4,MAT.vct);
SPAWN={x:-10,y:0,z:0,yaw:-PI/2};
