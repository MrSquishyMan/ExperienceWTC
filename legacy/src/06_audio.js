// ---------------------------------------------------------------------------------------------------------------
// AUDIO.  Every sound is synthesised with WebAudio (no files): shaped noise and tones through filters, placed in the world with a
// panner so they come from where they happen and fall off with distance.  The context starts on the first key / click (the
// browser requires a gesture).
//   AUD.step(surface)          a footstep: 'carpet' soft and low, 'tile' short and bright, 'concrete' in between
//   AUD.door(open, p)          latch + a soft air sweep when a door opens; the leaf's thud + latch when it closes
//   AUD.breaker(main, p)       a sharp click (branch breaker) / a low thump (a main)
//   AUD.throwSw(on, p)         a safety switch's handle thrown (spring, then the blades snapping over)
//   AUD.click(p)               a quiet button click
//   AUD.flush(p, urinal)       a flush valve: the rush, then the bowl refilling
//   AUD.water(p) -> stop()     a running faucet (a loop until stopped)
//   AUD.listen()               every frame: the listener follows the camera
// ---------------------------------------------------------------------------------------------------------------
const AUD=(()=>{let ac=null,noise=null,master=null;
 function start(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  master=ac.createGain();master.gain.value=1.9;const cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.knee.value=10;cp.ratio.value=4;cp.attack.value=.003;cp.release.value=.2;
  master.connect(cp);cp.connect(ac.destination);   // about twice as loud as before; the compressor keeps the thump of a main and a flush from clipping
  const n=ac.sampleRate*2,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;p=.97*p+.03*w;d[i]=w*.6+p*2.2}noise=b}
 addEventListener('keydown',start);addEventListener('mousedown',start);addEventListener('touchstart',start);
 const ok=()=>ac&&ac.state!='closed'&&(ac.state=='running'||ac.resume());
 // where a sound goes: straight to the output, or through a panner at p
 function out(p,ref){if(!p)return master;const pn=ac.createPanner();pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=ref||4;pn.rolloffFactor=1.4;pn.maxDistance=200;
  if(pn.positionX){pn.positionX.value=p.x;pn.positionY.value=p.y;pn.positionZ.value=p.z}else pn.setPosition(p.x,p.y,p.z);pn.connect(master);return pn}
 // a noise burst through a filter with an attack / decay envelope
 function burst(o){if(!ok())return;const t=ac.currentTime+(o.delay||0),s=ac.createBufferSource();s.buffer=noise;s.playbackRate.value=o.rate||1;
  const f=ac.createBiquadFilter();f.type=o.type||'lowpass';f.frequency.value=o.f;f.Q.value=o.q||.7;if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.dur);
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);
  s.connect(f);f.connect(g);g.connect(out(o.p,o.ref));s.start(t,Math.random()*1.5);s.stop(t+o.dur+.05)}
 // a tone with a pitch drop and decay (thumps, clicks)
 function tone(o){if(!ok())return;const t=ac.currentTime+(o.delay||0),s=ac.createOscillator();s.type=o.wave||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+o.dur);
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);s.connect(g);g.connect(out(o.p,o.ref));s.start(t);s.stop(t+o.dur+.05)}
 const v=()=>.85+Math.random()*.3;
 // ---- the alarm signal (see alarmOn): bus -> slot gain -> wall / slab muffling -> panner, one slot per speaker heard
 const AL={want:false,spk:[],bus:null,slots:[],src:[],next:0,aim:0,wave:null,voice:null};
 const WH_F=[433,443,454,467,479,494,510,528,546,568,594,620,653,685,733,773,787],WH_LEN=3.8,WH_GAP=.55;   // sweep pitch every 0.25 s (from -0.07 s)
 function decodeVoice(){if(AL.voice||typeof DATA_ALARM=='undefined')return;AL.voice='loading';const b=atob(DATA_ALARM.mp3),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  ac.decodeAudioData(u.buffer,buf=>AL.voice=buf,()=>AL.voice=null)}
 function startBus(){decodeVoice();if(!AL.wave){const re=new Float32Array(8),im=new Float32Array(8);im[1]=1;im[3]=.07;im[5]=.29;im[7]=.018;AL.wave=ac.createPeriodicWave(re,im)}
  AL.bus=ac.createGain();AL.bus.gain.value=1;AL.next=ac.currentTime+.05;AL.aim=0;
  AL.slots=[...Array(6)].map(()=>{const g=ac.createGain(),lp=ac.createBiquadFilter(),pn=ac.createPanner();g.gain.value=0;lp.type='lowpass';lp.frequency.value=12000;
   pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=6;pn.rolloffFactor=1.1;pn.maxDistance=250;AL.bus.connect(g);g.connect(lp);lp.connect(pn);pn.connect(master);return{g,lp,pn,s:null,free:0}})}
 function stopBus(){const t=ac.currentTime;AL.bus.gain.setTargetAtTime(0,t,.03);for(const s of AL.src)try{s.stop(t+.15)}catch(e){}
  const bus=AL.bus,sl=AL.slots;setTimeout(()=>{bus.disconnect();for(const q of sl)q.pn.disconnect()},400);AL.bus=null;AL.slots=[];AL.src=[]}
 // one cycle from t0: three sweeps, then the message (or, until it has decoded, the next cycle straight after)
 function cycle(t0){const per=WH_LEN+WH_GAP;AL.src=AL.src.filter(s=>s.end>ac.currentTime);
  for(let k=0;k<3;k++){const t=t0+k*per,o=ac.createOscillator(),g=ac.createGain(),c=new Float32Array(64);
   for(let i=0;i<64;i++){const u=(i/63*WH_LEN+.07)/.25,j=Math.min(WH_F.length-2,Math.floor(u)),f=u-j;c[i]=WH_F[j]+(WH_F[j+1]-WH_F[j])*f}
   o.setPeriodicWave(AL.wave);o.frequency.setValueCurveAtTime(c,t,WH_LEN);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.015);g.gain.setValueAtTime(.32,t+WH_LEN-.03);g.gain.linearRampToValueAtTime(0,t+WH_LEN);
   o.connect(g);g.connect(AL.bus);o.start(t);o.stop(t+WH_LEN+.02);o.end=t+WH_LEN;AL.src.push(o)}
  let t=t0+3*per;if(AL.voice&&AL.voice!='loading'){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=AL.voice;g.gain.value=.9;s.connect(g);g.connect(AL.bus);s.start(t+.15);s.end=t+.15+AL.voice.duration;AL.src.push(s);t=s.end+.6}
  AL.next=t}
 const setPos=(pn,s)=>{if(pn.positionX){pn.positionX.value=s.x;pn.positionY.value=s.y;pn.positionZ.value=s.z}else pn.setPosition(s.x,s.y,s.z)};
 // a slot's level and muffling for its speaker: the tap, and what is between (0 same room, 1 a wall, 2 a slab)
 function aimSlot(sl,w,now){const lvl=Math.sqrt(w.s.w)*[1,.35,.12][w.occ];sl.g.gain.setTargetAtTime(lvl,now,.08);sl.lp.frequency.setTargetAtTime([12000,900,320][w.occ],now,.08);sl.free=now+.3}
 return{
  step(sf){const k=v();if(sf=='carpet'){burst({f:420*k,g:.05,dur:.11,a:.012});burst({f:180,g:.04,dur:.07,a:.006})}
   else if(sf=='tile'){burst({type:'bandpass',f:2600*k,q:1.2,g:.075,dur:.045});burst({f:600,g:.05,dur:.06})}
   else{burst({type:'bandpass',f:1300*k,q:.9,g:.065,dur:.06});burst({f:260,g:.05,dur:.08})}},
  door(open,p){if(open){burst({type:'highpass',f:2500,g:.08,dur:.035,p});burst({f:900,f2:300,g:.035,dur:.5,a:.08,p,delay:.05})}
   else{tone({f:95,f2:55,g:.22,dur:.18,p});burst({f:500,g:.12,dur:.09,p});burst({type:'highpass',f:2600,g:.07,dur:.03,p,delay:.04})}},
  breaker(main,p){if(main){tone({f:62,f2:38,g:.45,dur:.45,a:.01,p});burst({f:220,g:.2,dur:.3,a:.01,p});burst({type:'highpass',f:2000,g:.06,dur:.03,p})}
   else{burst({type:'highpass',f:3000,g:.14,dur:.025,p});tone({wave:'square',f:1800,g:.02,dur:.02,p})}},
  // a safety switch's handle thrown: the spring winding up (a rising scrape), then the blades snapping over (a heavy clack + thump)
  throwSw(on,p){burst({type:'bandpass',f:700,f2:1400,q:1.2,g:.06,dur:.22,a:.15,p});
   burst({type:'highpass',f:1800,g:.2,dur:.04,p,delay:.24});tone({f:on?90:75,f2:45,g:.35,dur:.3,a:.005,p,delay:.24});burst({f:400,g:.16,dur:.18,p,delay:.25})},
  click(p){burst({type:'highpass',f:3500,g:.05,dur:.02,p,ref:1.5});tone({f:2400,g:.012,dur:.015,p,ref:1.5})},
  flush(p,urinal){const d=urinal?2.6:4.2;burst({type:'bandpass',f:900,f2:420,q:.6,g:urinal?.16:.32,dur:d,a:.25,p,rate:.9});
   burst({type:'lowpass',f:320,f2:160,g:urinal?.08:.2,dur:d*.8,a:.4,p});if(!urinal)burst({type:'bandpass',f:1700,f2:1400,q:1.5,g:.05,dur:3.5,a:1.5,p,delay:2.2});
   burst({type:'highpass',f:2200,g:.06,dur:.04,p})},
  water(p){if(!ok())return()=>{};const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.5;
   const g=ac.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.09,ac.currentTime+.15);s.connect(f);f.connect(g);g.connect(out(p,2));s.start();
   return()=>{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setValueAtTime(g.gain.value,ac.currentTime);g.gain.linearRampToValueAtTime(0,ac.currentTime+.12);s.stop(ac.currentTime+.2)}},
  // ---- fire alarm evacuation signal: the slow whoop rebuilt from the recording (each sweep 3.8 s, 433 -> 790 Hz rising faster
  //      toward the top, 0.55 s apart; odd harmonics with a strong 5th) three times, then the recorded PA message, over and over.
  //      One signal on a bus, heard from the speakers nearest the listener (a pool of panners re-aimed as he moves): a 1 W tap
  //      at full level, each halving of the tap 3 dB down; a speaker in another room is muffled by the wall between, on another
  //      floor by the slab.
  alarmOn(spk){AL.spk=spk;AL.want=true},
  alarmOff(){AL.want=false;if(AL.bus)stopBus()},
  alarmInfo:()=>({ctx:ac?ac.state:null,bus:!!AL.bus,spk:AL.want?AL.spk.length:0,src:AL.src.length,next:AL.next&&ac?+(AL.next-ac.currentTime).toFixed(2):0,voice:AL.voice&&AL.voice.duration?+AL.voice.duration.toFixed(2):AL.voice,slots:AL.slots.map(q=>q.s?[q.s.x.toFixed(1),q.s.z.toFixed(1),q.s.y.toFixed(1)].join(','):'-')}),   // (QA)
  alarmStep(){if(!AL.want||!ok())return;if(!AL.bus)startBus();const now=ac.currentTime;
   if(now>AL.next-1.5)cycle(Math.max(AL.next,now+.05));
   if(now<AL.aim)return;AL.aim=now+.2;const p=cam.position,lz=LIGHT.soundZone(p.x,p.y-1,p.z);
   const want=AL.spk.map(s=>{if(s.zn==null)s.zn=LIGHT.soundZone(s.x,s.y-1,s.z);const d=Math.hypot(s.x-p.x,s.y-p.y,s.z-p.z),occ=s.zn==lz?0:Math.floor(s.zn/256)==Math.floor(lz/256)?1:2;
    return{s,occ,k:d*(occ?3:1)/Math.sqrt(s.w*8)}}).sort((a,b)=>a.k-b.k).slice(0,AL.slots.length);
   for(const sl of AL.slots){const w=want.find(c=>c.s===sl.s);if(w){aimSlot(sl,w,now);w.taken=true}else if(sl.s){sl.g.gain.setTargetAtTime(0,now,.06);sl.s=null;sl.free=now+.3}}   // (faded out before it is re-aimed)
   for(const w of want)if(!w.taken){const sl=AL.slots.find(q=>!q.s&&now>q.free);if(!sl)break;sl.s=w.s;setPos(sl.pn,w.s);aimSlot(sl,w,now)}},
  // the floor panel's sounder: a 2.9 kHz beep, half a second in every second, while an alarm is unacknowledged
  beep(p){if(!ok())return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=2900;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.01);g.gain.setValueAtTime(.035,t+.44);g.gain.linearRampToValueAtTime(0,t+.46);o.connect(g);g.connect(out(p,1.5));o.start(t);o.stop(t+.5)},
  // a handset off its hook: the ringback of the call going through to the fire command station (440 + 480 Hz, 2 s on, 4 s off)
  ring(p){if(!ok())return()=>{};const t=ac.currentTime,g=ac.createGain(),os=[440,480].map(f=>{const o=ac.createOscillator();o.frequency.value=f;o.connect(g);o.start(t);return o});
   g.gain.value=0;for(let k=0;k<40;k++){const a=t+.3+k*6;g.gain.setValueAtTime(.03,a);g.gain.setValueAtTime(0,a+2)}g.connect(out(p,.6));
   return()=>{g.gain.cancelScheduledValues(ac.currentTime);g.gain.setValueAtTime(0,ac.currentTime);for(const o of os)o.stop(ac.currentTime+.05)}},
  // ---- elevators: the hall lantern's chime as a car lands (once for up, twice for down), the car's electronic beep as its doors
  //      open and before they close, the door operator, the alarm bell, the hoist motor's hum and the ride's air rush
  liftChime(p,n){for(let k=0;k<n;k++){tone({f:1320,g:.06,dur:1.4,a:.004,p,ref:3,delay:k*.55});tone({f:2640,g:.012,dur:.6,a:.004,p,ref:3,delay:k*.55});tone({f:990,g:.02,dur:1.1,a:.006,p,ref:3,delay:k*.55})}},
  liftBeep(p){tone({f:1480,g:.035,dur:.22,a:.01,p,ref:1.5,wave:'triangle'})},
  liftDoor(p,open){burst({type:'bandpass',f:open?260:320,f2:open?380:220,q:1.2,g:.05,dur:1.9,a:.3,p,ref:2});burst({type:'lowpass',f:140,g:.08,dur:.25,a:.01,p,delay:1.75,ref:2})},
  liftBell(p){if(!ok())return;const t=ac.currentTime,o=ac.createOscillator(),am=ac.createOscillator(),ag=ac.createGain(),g=ac.createGain();o.type='square';o.frequency.value=2350;
   am.frequency.value=19;ag.gain.value=.04;am.connect(ag);const lp=ac.createBiquadFilter();lp.type='bandpass';lp.frequency.value=2400;lp.Q.value=2;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.02);g.gain.setValueAtTime(.05,t+1.8);g.gain.linearRampToValueAtTime(0,t+2);ag.connect(g.gain);
   o.connect(lp);lp.connect(g);g.connect(out(p,2));o.start(t);am.start(t);o.stop(t+2.05);am.stop(t+2.05)},
  liftMotor(p){if(!ok())return{set(){},stop(){}};const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=240;
   const o=ac.createOscillator();o.frequency.value=96;const og=ac.createGain();og.gain.value=.35;o.connect(og);const g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);og.connect(g);
   const pn=out(p,3);g.connect(pn);s.start(t,Math.random());o.start(t);
   return{set(v,q){const now=ac.currentTime;g.gain.setTargetAtTime(.1*Math.pow(v,.7),now,.15);f.frequency.setTargetAtTime(160+260*v,now,.2);o.frequency.setTargetAtTime(80+40*v,now,.2);if(q&&pn.positionX){pn.positionX.value=q.x;pn.positionY.value=q.y;pn.positionZ.value=q.z}},
    stop(){const now=ac.currentTime;g.gain.setTargetAtTime(0,now,.1);s.stop(now+.5);o.stop(now+.5)}}},
  listen(){if(!ac)return;const L=ac.listener,p=cam.position,f=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);
   if(L.positionX){L.positionX.value=p.x;L.positionY.value=p.y;L.positionZ.value=p.z;L.forwardX.value=f.x;L.forwardY.value=f.y;L.forwardZ.value=f.z;L.upX.value=0;L.upY.value=1;L.upZ.value=0}
   else{L.setPosition(p.x,p.y,p.z);L.setOrientation(f.x,f.y,f.z,0,1,0)}}}})();
// the floor finish under a point: tile in toilet rooms, lobbies and the freight lobby; concrete in closets, plenums, stairs, machine
// rooms and on bare slabs; carpet elsewhere
function surfaceAt(x,y,z){const f=storeyAt(y+.4),D=FLOOR_DATA[f];if(!D||Math.abs(y-FY(f))>.6)return 'concrete';
 for(const rm of D.rooms)for(const r of rm.rects)if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]){const k=rm.kind;
  return k=='restroom'||k=='powder'||k=='freight'?'tile':k=='lobby'?(Math.abs(x-(r[0]+r[2])/2)<4.3?'carpet':'tile'):'concrete'}
 if(D.blank&&!(D.public||[]).some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]))return 'concrete';
 return 'carpet'}
