// the hot keys (the user, 2026-11-15): 1 / 2 / 3 / 7 / 8 / 9 places, G god mode, V the fixed aerial view
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),key=c=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));dispatchEvent(new KeyboardEvent('keyup',{code:c}))};
 q.set({x:53.5,y:FY(82),z:12,yaw:0,pit:0,god:false});q.frames(2);
 for(const [k,name,y,x0,x1,z0,z1] of [['Digit1','outside the main (West Street) doors',8,-140,-106,-20,20],['Digit2','inside the plaza level\'s entry doors',30,80,101,-20,20],['Digit3','the fire command center',8,-90,-62,-100,-90],
   ['Digit7','the 78th floor sky lobby (its main hall)',FY(78),-67.4,67.4,-24.22,-6.96],['Digit8','the 82nd floor elevator lobby',FY(82),48.2,58.8,-6.9,23.52],['Digit9','the roof stair',null,-67.5,-57.7,-4.8,3.9]]){
  key(k);const y0=P.y;q.frames(20);
  ok(!P.god&&P.x>x0&&P.x<x1&&P.z>z0&&P.z<z1&&(y==null?P.y>FY(110)+2:Math.abs(P.y-y)<.05)&&Math.abs(P.y-y0)<.05&&!q.blockedAt(P.x,P.z,P.y,P.r,5.8),k.slice(-1)+': '+name+' ('+P.x.toFixed(1)+', '+P.y.toFixed(1)+', '+P.z.toFixed(1)+'), on the floor, standing free')}
 const b=[P.x,P.y,P.z,P.yaw];key('KeyV');q.frames(5);keys.KeyW=1;q.frames(20);keys.KeyW=0;
 ok(P.aerial&&P.x==1250&&P.z==-1250&&P.y==FY(78),'V: the aerial view from the north-east at the 78th floor\'s level; W does not move it');
 key('KeyV');q.frames(3);ok(!P.aerial&&!P.god&&Math.abs(P.x-b[0])<.01&&Math.abs(P.y-b[1])<.05&&Math.abs(P.z-b[2])<.01&&P.yaw==b[3],'V again: back where you were, on foot');
 key('KeyV');q.frames(2);key('Digit3');q.frames(5);ok(!P.aerial&&!P.god&&P.x<-62&&Math.abs(P.y-8)<.05,'a place key leaves the aerial view');
 key('KeyG');const g1=P.god;key('KeyG');ok(g1&&!P.god,'G: god mode on and off');
 q.set(S0);q.frames(2);return R.join('\n')})()
