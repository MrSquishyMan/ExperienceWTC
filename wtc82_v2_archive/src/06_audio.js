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
const AUD=(()=>{let ac=null,noise=null,master=null,JET=null;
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
  // ---- (round 076) the day: an aircraft's roar (a loop: jet(level 0..1, inside) every frame, level 0 stops it), the impact's blast after its travel time,
  //      the tower's groan as it sways
  jet(v,inside){if(!ok())return;if(!JET){if(v<=0)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=noise;s.loop=true;const lo=ac.createBiquadFilter();lo.type='lowpass';lo.frequency.value=900;
     const hi=ac.createBiquadFilter();hi.type='bandpass';hi.frequency.value=2400;hi.Q.value=.6;const gh=ac.createGain();gh.gain.value=.35;const g=ac.createGain();g.gain.value=0;
     s.connect(lo);lo.connect(g);s.connect(hi);hi.connect(gh);gh.connect(g);g.connect(master);s.start(t,Math.random());JET={s,lo,hi,gh,g}}
   const now=ac.currentTime;JET.g.gain.setTargetAtTime(.55*v*v*(inside?.35:1),now,.08);JET.lo.frequency.setTargetAtTime(inside?260:500+1600*v,now,.1);JET.gh.gain.setTargetAtTime(inside?0:.1+.5*v,now,.1);
   if(v<=0){const j=JET;JET=null;j.g.gain.setTargetAtTime(0,now,.03);j.s.stop(now+.3)}},
  blast(delay,level,inside){const d=Math.max(0,delay),k=Math.min(1,level);   // a crack, the thump, the long roll of the fireball
   if(!inside)burst({type:'highpass',f:1400,g:.5*k,dur:.35,a:.004,delay:d});tone({f:inside?48:62,f2:24,g:.9*k,dur:inside?2.2:1.6,a:.01,delay:d});
   burst({type:'lowpass',f:inside?140:420,f2:60,g:.8*k,dur:inside?3.5:6.5,a:.03,delay:d+.03});burst({type:'lowpass',f:inside?90:220,f2:50,g:.45*k,dur:9,a:1.2,delay:d+.6})},
  // (round 076b) an aircraft striking a tower: THE IMPACT -- the crack of the aluminium and glass on the steel, the crunch and tearing as it goes in, a hard
  // thud -- and, a quarter of a second on, THE EXPLOSION: a blast front (a broadband crack), a sub-bass thump driven into saturation, the fireball's long
  // rolling roar and its crackle, echoes off the city out of doors.  Inside, through walls and slabs: the highs gone, the lows felt
  impact(delay,level,inside){if(!ok())return;const t0=ac.currentTime+Math.max(0,delay),k=Math.min(1,level);
   const sh=ac.createWaveShaper(),cv=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/2047*2-1;cv[i]=Math.tanh(3*x)/Math.tanh(3)}sh.curve=cv;
   const bus=ac.createGain();bus.gain.value=k;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=inside?1100:18000;lp.Q.value=.5;bus.connect(sh);sh.connect(lp);lp.connect(master);
   const env=(g,t,a,pk,dur)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dur)};
   const nz=(t,type,f,f2,q,a,pk,dur,rate)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=rate||1;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+a+dur);fl.Q.value=q||.7;
    const g=ac.createGain();env(g,t,a,pk,dur);s.connect(fl);fl.connect(g);g.connect(bus);s.start(t,Math.random()*1.5);s.stop(t+a+dur+.05)};
   const os=(t,type,f,f2,a,pk,dur)=>{const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+a+dur);const g=ac.createGain();env(g,t,a,pk,dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+a+dur+.05)};
   // (round 077: the user, 18:27 -- "theres still those frequency swells after impact. the entire thing just needs to be bigger".  Every layer now starts
   // at full level and only decays -- no slow attacks, no filter or pitch sweeps over seconds -- and there is more of it)
   const R=Math.random;
   // the impact: a crack, the crunch of the structure tearing, steel giving (resonant, at fixed pitches), a hard thud
   nz(t0,'highpass',2600,0,.7,.001,1,.25);nz(t0,'bandpass',1100,0,.8,.001,.85,.5);nz(t0,'lowpass',3000,0,.5,.001,.8,.35);os(t0,'sine',62,44,.002,1,.32);os(t0,'sine',41,41,.002,.7,.7);
   for(let i=0;i<16;i++){const tt=t0+.02+R()*.34;nz(tt,'bandpass',500+R()*2600,0,2.5,.002,.3+.3*R(),.05+R()*.1,1.4)}
   for(const [f,d] of [[640,.5],[910,.45],[1370,.35]])nz(t0+.03+R()*.06,'bandpass',f,0,18,.004,.22,d);
   // the explosion, 0.26 s on: the blast front, the sub-bass thump (a short drop then held), the fireball's roar and the long rumble -- all decaying
   const tb=t0+.26;nz(tb,'lowpass',7000,0,.5,.002,1,1.1);nz(tb,'bandpass',300,0,.6,.002,1,1.6);os(tb,'sine',52,34,.003,1,.25);os(tb+.25,'sine',34,34,.001,.9,2.4);os(tb,'sine',27,27,.01,.75,3.6);
   nz(tb+.05,'lowpass',520,0,.7,.01,.95,4.5);nz(tb+.1,'lowpass',180,0,.7,.01,.9,8);nz(tb+.15,'lowpass',90,0,.7,.02,.8,11);
   // the fireball's crackle, and what it throws: steel and stone raining down and glass falling for seconds
   for(let i=0;i<48;i++){const tt=tb+.1+Math.pow(R(),1.6)*3.5;nz(tt,'highpass',1600+R()*3200,0,.8,.001,.1+.2*R()*(1-(tt-tb)/4),.012+R()*.03)}
   for(let i=0;i<70;i++){const tt=tb+.4+Math.pow(R(),1.3)*8,w=Math.max(.15,1-(tt-tb)/9);nz(tt,'bandpass',300+R()*2600,0,3,.002,(.12+.25*R())*w,.04+R()*.14,.8+R()*.6)}
   for(let i=0;i<40;i++){const tt=tb+.8+R()*6;nz(tt,'highpass',4200+R()*4000,0,1.2,.001,.05+.09*R(),.02+R()*.05,1.6)}
   if(!inside)for(const [dt,g] of [[.7,.4],[1.5,.28],[2.6,.17],[3.8,.1]]){nz(tb+dt,'lowpass',700,0,.7,.004,g,2.8);os(tb+dt,'sine',44,44,.004,g*.7,1.4)}   // echoes off the city
   setTimeout(()=>{try{bus.disconnect();sh.disconnect();lp.disconnect()}catch(e){}},(Math.max(0,delay)+18)*1000)},
  // (round 076b) an elevator: its brakes catching after a drop (a clank, the car's shudder); a car crashing into its pit / onto the car below
  liftJolt(p){tone({f:70,f2:35,g:.5,dur:.5,a:.004,p,ref:5});burst({type:'bandpass',f:900,q:1.5,g:.35,dur:.25,a:.002,p,ref:5});burst({type:'highpass',f:2600,g:.25,dur:.6,a:.01,p,ref:5,delay:.05})},
  liftCrash(p){tone({f:55,f2:22,g:.9,dur:1.4,a:.004,p,ref:9});burst({type:'lowpass',f:2400,f2:200,g:.9,dur:1.6,a:.002,p,ref:9});for(let i=0;i<8;i++)burst({type:'bandpass',f:500+Math.random()*2500,q:2,g:.3,dur:.12,a:.002,p,ref:9,delay:.05+Math.random()*.6})},
  // the fireball out of an elevator's doors close by: a flash-bang
  // (round 077) a tower falling: the crack of the start, a roar building as the floors come down (static filters: it swells in level, not in pitch),
  // the floors' rhythm of impacts quickening, steel and stone raining, then the cloud's rush; muffled indoors.  dur: the fall's length (s)
  collapse(delay,level,inside,dur){if(!ok())return;const t0=ac.currentTime+Math.max(0,delay),k=Math.min(1,level),R=Math.random;
   const bus=ac.createGain();bus.gain.value=k;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=inside?700:16000;bus.connect(lp);lp.connect(master);
   const nz=(t,type,f,q,a,pk,hold,rel,rate)=>{const s_=ac.createBufferSource();s_.buffer=noise;s_.loop=true;s_.playbackRate.value=rate||1;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q||.7;
    const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.setValueAtTime(pk,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel);s_.connect(fl);fl.connect(g);g.connect(bus);s_.start(t,R()*1.5);s_.stop(t+a+hold+rel+.05)};
   const os=(t,f,a,pk,hold,rel)=>{const o=ac.createOscillator();o.frequency.value=f;const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.setValueAtTime(pk,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel);o.connect(g);g.connect(bus);o.start(t);o.stop(t+a+hold+rel+.05)};
   nz(t0,'highpass',1800,.7,.002,.7,.05,.4);nz(t0,'lowpass',900,.7,.003,.8,.1,1.2);os(t0,40,.004,.8,.2,1.4);                                   // the start: a crack and a thud
   nz(t0+.2,'lowpass',380,.7,2.2,.9,dur-2.2,5);nz(t0+.2,'lowpass',140,.7,1.6,1,dur-1.4,7);nz(t0+.4,'bandpass',900,.8,2.5,.45,dur-2.6,3.5);os(t0+.3,29,2,.8,dur-1.8,5);   // the roar
   for(let x=.3;x<dur;x+=.08+.3*Math.pow(1-x/dur,1.5)*R()){nz(t0+x,'bandpass',150+R()*900,1.5,.004,.35+.4*(x/dur),.03,.12+R()*.2)}           // the floors' impacts
   for(let i=0;i<160;i++){const x=4+R()*(dur+4);nz(t0+x,'bandpass',500+R()*3500,3,.002,.05+.15*R(),.01,.03+R()*.12,1.2)}                       // steel and stone raining
   nz(t0+dur*.7,'highpass',700,.5,1.5,.5,4,14);nz(t0+dur*.7,'lowpass',260,.7,1.5,.6,3,16);                                                         // the cloud's rush
   setTimeout(()=>{try{bus.disconnect();lp.disconnect()}catch(e){}},(Math.max(0,delay)+dur+40)*1000)},
  // (round 077) an electrical arc at a broken fixture: a crackle and a short buzz
  zap(p){for(let i=0;i<7;i++)burst({type:'highpass',f:2400+Math.random()*3600,g:.32,dur:.015+Math.random()*.04,a:.001,p,ref:4,delay:Math.random()*.22});tone({f:120,g:.12,dur:.2,a:.004,p,ref:4,wave:'sawtooth'});burst({type:'bandpass',f:240,q:4,g:.18,dur:.18,a:.003,p,ref:4})},
  bang(p,level){const k=Math.min(1,level);burst({type:'highpass',f:1200,g:.9*k,dur:.3,a:.001,p,ref:12});tone({f:75,f2:24,g:1*k,dur:1.3,a:.002,p,ref:12});burst({type:'lowpass',f:1600,f2:120,g:.9*k,dur:2.4,a:.004,p,ref:12});burst({type:'lowpass',f:300,f2:70,g:.5*k,dur:5,a:.3,p,ref:12,delay:.2})},
  // the tower working as it sways: creaks and bangs of steel (round 077: no rising tones -- the user's "frequency swells")
  groan(level){for(let i=0;i<9;i++){const d=.6+i*1.3+Math.random()*.6;burst({type:'bandpass',f:220+Math.random()*520,q:14,g:.09*level,dur:.35+Math.random()*.5,a:.01,delay:d});if(Math.random()<.5)burst({type:'lowpass',f:500,g:.12*level,dur:.25,a:.003,delay:d+.1})}},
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
