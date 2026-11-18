(()=>{const q=__qa,R=[];const go=(pts)=>{for(const [x,z] of pts){if(!q.tm(x,z))return 'stuck near '+x+','+z+' at '+JSON.stringify(q.state())}return 'ok y='+q.state().y.toFixed(2)};
 // stair C from 81 up to 82: 81 landing (east half = door half arrives from below, up flight on the west half)
 q.set({x:-75.6,y:998,z:-41,yaw:0});q.frames(5);
 R.push('C 81->82: '+go([[-79.5,-40],[-79.5,-37.8],[-79.5,-31],[-77.6,-30],[-75.6,-31],[-75.6,-38.2],[-75.6,-41]]));
 q.set({x:8,y:1010,z:20,yaw:0});q.frames(5);
 R.push('B 82->83: '+go([[11,18],[11,16.2],[11,9.6],[8,7.5],[5,9.6],[5,16.5],[5,20]]));
 q.set({x:-75.6,y:1010,z:-41,yaw:0});q.frames(5);
 R.push('C 82->81: '+go([[-75.6,-38.2],[-75.6,-31],[-77.6,-30],[-79.5,-31],[-79.5,-38],[-79.5,-41]]));
 q.set({x:-20,y:1010,z:-21.1,yaw:0});q.frames(5);
 R.push('2 82->83: '+go([[-15.6,-21.1],[-8.6,-21.1],[-6.2,-21.1],[-6.2,-17.2],[-8.6,-17.2],[-14.2,-17.2],[-18,-17.2]]));
 q.set({x:30,y:1010,z:-20.8,yaw:0});q.frames(5);
 R.push('1 82->83: '+go([[26.3,-20.8],[19.2,-20.8],[17,-20.8],[17,-17],[19.2,-17],[25.5,-17],[29,-17]]));
 return R.join('\n')})()
