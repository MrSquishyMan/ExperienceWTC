// open every cabinet / box door near the given points (for screenshots of the insides)
(()=>{const q=__qa,P=[[-7.7,FY(83)+4,-28.4],[-13,FY(78)+3,15],[5.4,FY(79)+4,32],[-6.5,FY(82)+4.6,-14.6],[9.5,FY(81)+5,29.5]];let n=0;
 for(const it of q.INTER.slice())if(/^open the /.test(it.label())&&P.some(p=>Math.hypot(it.p.x-p[0],it.p.y-p[1],it.p.z-p[2])<6)&&(!it.ok||it.ok())){it.use();n++}
 q.frames(60);return 'opened '+n})()
