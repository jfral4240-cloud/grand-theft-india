// Shooting vehicles. Bullets spark off the bodywork and dent it. Once it is badly hurt, flames come out of the engine.
// When it runs out of health it burns for a moment, then blows up:
//  - a white flash, a fireball rolling out into black smoke, and a shockwave ring
//  - sparks, and panels, glass and tyres flung across the road
//  - the burnt-out shell hops and is left burning on a scorch mark
// The blast knocks people down (the closest ones for good), hurts you if you are too close, smashes bazaar stalls
// and sets off other vehicles nearby, which can chain. Burnt wrecks in traffic get towed once you look away.
const BLASTS=[],DEBRIS=[],SPARKS=[],SCORCH=[],SMOKE=[],FUSES=new Set();
const SHOT_TO_CAR=.65;   // how much of a gun's damage a vehicle takes: a Glock takes 3 shots to set a car alight, a machine pistol about 8
const BLAST_R={bike:230,auto:280,taxi:340,car:340,bus:470,truck:470};
let shake=0,shook={x:0,y:0},fxAt=0;
// an explosion's colour: pal is a colour matrix applied to the fire (rows: new red, green, blue from the old red, green, blue).
// No pal: the vehicle explosion's own orange. Smoke, shockwave and debris stay as they are.
const c255=v=>v<0?0:v>255?255:Math.round(v);
const fxCol=(m,r,g,b,a)=>m?`rgba(${c255(m[0]*r+m[1]*g+m[2]*b)},${c255(m[3]*r+m[4]*g+m[5]*b)},${c255(m[6]*r+m[7]*g+m[8]*b)},${a})`:`rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
// ---------- which vehicles a bullet can hit ----------
function shootables(){if(area!=='dharavi')return[];
 return [...PARKED.filter(here),...(GOV?GOV.cars:[]),...CARS.filter(c=>{const p=carPos(c);return inGovandi(p.x,p.y)}),...PROPCARS].filter(c=>!c.burnt)}   // PROPCARS: the parked scenery cars (govandi.js)
function carsNear(x0,y0,r){const out=[];for(const c of shootables()){const p=vPos(c);if(Math.abs(p.x-x0)<r&&Math.abs(p.y-y0)<r)out.push({c,x:p.x,y:p.y,ca:Math.cos(p.ang),sa:Math.sin(p.ang)})}return out}
const inBox=(a,b,o)=>{const dx=a-o.x,dy=b-o.y,m=o.c.prop?16:0;return Math.abs(dx*o.ca+dy*o.sa)<o.c.l/2+m&&Math.abs(-dx*o.sa+dy*o.ca)<o.c.w/2+m};   // a parked car is solid on the map: reach a cell past its edge
function shootVehicle(c,x,y,dmg,ang){const now=performance.now();
 for(let i=0;i<7;i++){const a=ang+Math.PI+(Math.random()-.5)*2.2,v=250+Math.random()*450;SPARKS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,at:now,life:180+Math.random()*220})}
 if(c.fuse)return;
 if(c.wrecked){light(c,250);return}   // already a wreck: one more bullet in the tank
 c.hp=Math.max(0,(c.hp??100)-dmg*SHOT_TO_CAR/armorOf(c));c.hitAt=now;
 if(!c.hp){c.wrecked=true;c.wreckAt=now;light(c,900)}}
const puffsFor=n=>Array.from({length:n},(_,i)=>({a:i/n*Math.PI*2+Math.random()*.4,d:i<Math.ceil(n/4)?Math.random()*.15:.2+Math.random()*.55,s:.28+Math.random()*.3,dl:Math.random()*120}));
function retile(r){for(let i=Math.floor((r.x-60)/TILE);i<=Math.floor((r.x+r.w+60)/TILE);i++)for(let j=Math.floor((r.y-60)/TILE);j<=Math.floor((r.y+r.h+60)/TILE);j++)tiles.delete(i+','+j);if(V3.repaint)V3.repaint(r)}   // repaint the map under a parked car
function light(c,ms){c.fuse=performance.now()+ms;FUSES.add(c)}   // it burns for a moment, then goes up
// ---------- the explosion ----------
// any explosion at (x0, y0) with blast radius r. o: {pal (its colour), pops (smaller blasts a moment later), self (the vehicle going up)}
function blastAt(x0,y0,r,o={}){const now=performance.now(),p={x:x0,y:y0},pal=o.pal||null,zone=area;   // o.crew: one of the crew's grenades: it only hurts the police. o.cop: a police grenade (js/wanted.js): it only hurts you
 BLASTS.push({x:p.x,y:p.y,r,at:now,pal,zone,puffs:puffsFor(18),
  pops:Array.from({length:o.pops??3},()=>{const a=Math.random()*7,d=r*(.35+Math.random()*.45);return{x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,r:r*(.32+Math.random()*.18),dl:140+Math.random()*520,puffs:puffsFor(9)}})});   // the fuel tank and tyres (or whatever else) going a moment later
 if(zone==='dharavi'){SCORCH.push({x:p.x,y:p.y,r:r*.9,at:now,seed:Math.random()*1e4});if(SCORCH.length>24)SCORCH.shift()}
 for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,v=300+Math.random()*1100;SPARKS.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,at:now,life:400+Math.random()*700,ember:Math.random()<.4,pal,zone})}
 const dp=Math.hypot(P.x-p.x,P.y-p.y);shake=Math.max(shake,Math.max(6,40*(1-dp/2200)*(o.shakeK??1)));rumble(500,Math.max(.2,1-dp/1800),1);boomSound(dp);
 // what the blast does to everything round it
 blastNow=true;for(const [q,at] of crowd()){if(o.cop||q.mode==='down'||q.ally||o.crew&&!q.raidCop)continue;const d=Math.hypot(at.x-p.x,at.y-p.y);if(d>r*1.5)continue;
  hitPerson(q,at,d<r*.8?200:70,d<r*.8);if(q.pos){const k=(r*1.5-d)/(r*1.5)*140,u=Math.atan2(at.y-p.y,at.x-p.x);q.pos.x+=Math.cos(u)*k;q.pos.y+=Math.sin(u)*k}}blastNow=false;   // (js/island.js: the police know it was a bomb)
 if(!o.cop)witness(p.x,p.y,'shot');
 if(!o.crew&&dp<r*1.1){if(driving){hurtVehicle(driving,50*(1-dp/(r*1.1))+10);if(!driving.hp&&!driving.burnt)light(driving,600)}else hurtPlayer(Math.round(35*(1-dp/(r*1.1))+8))}   // too close: it hurts
 for(const q of carsNear(p.x,p.y,r*1.3)){if(o.cop||q.c===o.self||q.c.fuse||q.c.burnt)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d>r*1.3)continue;   // the cars right next to it can go up too
  q.c.hp=Math.max(0,(q.c.hp??100)-(75*(1-d/(r*1.3))+10)/armorOf(q.c));q.c.hitAt=now;if(!q.c.hp){q.c.wrecked=true;q.c.wreckAt=now;light(q.c,250+Math.random()*450)}}
 if(zone==='dharavi'&&!o.cop&&typeof STALLS!=='undefined')for(const s of STALLS)if(!s.broken&&Math.hypot(s.x-p.x,s.y-p.y)<r*1.2)breakStall(s)}
function explode(c){const now=performance.now(),p=vPos(c),r=BLAST_R[c.k]||340;FUSES.delete(c);c.fuse=0;
 c.burnt=true;c.wrecked=true;c.hp=0;c.wreckAt=now;c.blastAt=now;c.seed=c.seed??Math.random()*1e4;
 if(c.prop)retile(c.prop);
 blastAt(p.x,p.y,r,{pops:c.k==='bike'?1:c.k==='bus'||c.k==='truck'?4:3,self:c});
 const paint=c.k==='auto'||c.k==='taxi'?'#ffc41f':c.k==='truck'?'#d98c2b':c.k==='bus'?(c.livery||['#b5322a'])[0]:c.col||'#7a7a7a';
 const n=c.k==='bike'?6:c.k==='bus'||c.k==='truck'?20:14;
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=250+Math.random()*700,kind=i%5===0?'tyre':i%4===1?'glass':i%3===2?'char':'panel';
  DEBRIS.push({x:p.x+(Math.random()-.5)*c.l*.5,y:p.y+(Math.random()-.5)*c.w*.5,z:20,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:500+Math.random()*700,ang:Math.random()*7,spin:(Math.random()-.5)*20,
   kind,col:kind==='glass'?'#a8e4ec':kind==='char'?'#2a2420':kind==='tyre'?'#141210':paint,w:kind==='tyre'?34:kind==='glass'?16+Math.random()*14:30+Math.random()*40,h:kind==='tyre'?34:10+Math.random()*16,at:now,fire:Math.random()<.35})}
 if(DEBRIS.length>220)DEBRIS.splice(0,DEBRIS.length-220)}
function boomSound(d){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted)return;const v=Math.max(.05,1-d/3500)*.9,n=audio.currentTime,sr=audio.sampleRate;
 const buf=audio.createBuffer(1,Math.floor(sr*2),sr),ch=buf.getChannelData(0);let last=0;
 for(let i=0;i<ch.length;i++){const t=i/sr;last=last*.6+(Math.random()*2-1)*.4;ch[i]=last*Math.exp(-t*2.6)*(t<.01?t/.01:1)}   // a rumble of brown-ish noise
 const src=audio.createBufferSource();src.buffer=buf;const lp=audio.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(2400,n);lp.frequency.exponentialRampToValueAtTime(90,n+1.6);
 const g=audio.createGain();g.gain.value=v*1.6;src.connect(lp);lp.connect(g);g.connect(gain);src.start(n);
 const o=audio.createOscillator(),og=audio.createGain();o.type='sine';o.frequency.setValueAtTime(110,n);o.frequency.exponentialRampToValueAtTime(28,n+.7);   // the thump in your chest
 og.gain.setValueAtTime(v,n);og.gain.exponentialRampToValueAtTime(.001,n+.9);o.connect(og);og.connect(gain);o.start(n);o.stop(n+1)}catch(e){}}
// ---------- the camera shakes ----------
function unshake(){camX-=shook.x;camY-=shook.y;shook={x:0,y:0}}
function shakeCam(){if(shake<.5||paused){shake=paused?shake:0;return}shook={x:(Math.random()-.5)*2*shake,y:(Math.random()-.5)*2*shake};camX+=shook.x;camY+=shook.y;shake*=.9}
// ---------- each frame ----------
function fxTick(){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(fxAt||now))/1000);fxAt=now;if(!dt)return;
 if(typeof bombTick==='function')bombTick(dt);
 if(area==='dharavi')for(const c of [...FUSES])if(now>=c.fuse){if(c===driving){exitVehicle(true);hurtPlayer(35)}explode(c)}
 for(const s of SPARKS){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=1-3*dt;s.vy*=1-3*dt;if(s.ember)s.vy-=60*dt}
 for(let i=SPARKS.length-1;i>=0;i--)if(now-SPARKS[i].at>SPARKS[i].life)SPARKS.splice(i,1);
 for(const d of DEBRIS){if(d.z<=0&&!d.vz)continue;const nx=d.x+d.vx*dt,ny=d.y+d.vy*dt;
  if(worldBlocked(nx,ny,2)){d.vx*=-.3;d.vy*=-.3}else{d.x=nx;d.y=ny}
  d.vz-=1900*dt;d.z+=d.vz*dt;d.ang+=d.spin*dt;
  if(d.z<=0){d.z=0;if(d.vz<-160){d.vz*=-.32;d.vx*=.55;d.vy*=.55;d.spin*=.5}else{d.vz=0;d.vx=0;d.vy=0;d.spin=0}}}
 for(const d of DEBRIS)if(d.z>15&&(d.fire||d.kind==='char')&&Math.random()<dt*30)SMOKE.push({x:d.x,y:d.y-d.z,at:now,life:900+Math.random()*700,r:10+Math.random()*10,fire:d.fire});   // trails behind what flies
 for(const s of SMOKE){s.y-=40*dt;s.x+=12*dt}
 for(let i=SMOKE.length-1;i>=0;i--)if(now-SMOKE[i].at>SMOKE[i].life)SMOKE.splice(i,1);if(SMOKE.length>400)SMOKE.splice(0,SMOKE.length-400);
 for(let i=DEBRIS.length-1;i>=0;i--)if(now-DEBRIS[i].at>14000)DEBRIS.splice(i,1);
 if(now%1000<dt*1000)for(const c of PROPCARS)if(c.burnt&&now-c.blastAt>120000&&!inView(c.x,c.y,1500)){c.burnt=c.wrecked=false;c.hp=100;c.blastAt=0;retile(c.prop)}
 for(let i=BLASTS.length-1;i>=0;i--)if(now-BLASTS[i].at>6500)BLASTS.splice(i,1)}
// ---------- drawing ----------
function smokeOf(x0,y0,r,puffs,e,k){if(e<80)return;   // a dark billow that the fireball sits in, rolling up and drifting off
 for(const p of puffs){const pe=e-p.dl-80;if(pe<0)continue;const t=pe/1000,a=Math.min(1,pe/350)*Math.max(0,1-pe/5200)*k;if(a<=0)continue;
  const spread=p.d*r*(.9+t*.35)+r*.1,x=x0+Math.cos(p.a)*spread+t*40,y=y0+Math.sin(p.a)*spread-t*t*30-t*80,rad=p.s*r*(1+t*.35);
  const g=G.createRadialGradient(x-rad*.2,y-rad*.25,0,x,y,rad);g.addColorStop(0,`rgba(58,50,44,${.7*a})`);g.addColorStop(.55,`rgba(30,26,23,${.5*a})`);g.addColorStop(1,'rgba(25,21,18,0)');   // soft-edged
  G.fillStyle=g;G.beginPath();G.arc(x,y,rad,0,7);G.fill()}}
function fireball(x0,y0,r,puffs,e,pal){if(e<0||e>1150)return;
 for(const p of puffs){const pe=e-p.dl;if(pe<0||pe>1100)continue;const g=1-Math.pow(1-Math.min(1,pe/240),3),k=pe/1100,a=k<.5?1:1-(k-.5)/.5;   // white hot, then yellow, orange, deep red
  const x=x0+Math.cos(p.a)*p.d*r*g*(1+pe/2500),y=y0+Math.sin(p.a)*p.d*r*g*(1+pe/2500)-pe*.06,rad=p.s*r*(.4+.6*g)*(1+pe/2600);
  const gr2=G.createRadialGradient(x-rad*.2,y-rad*.25,0,x,y,rad),hot=Math.max(0,1-k*2.2);
  gr2.addColorStop(0,fxCol(pal,255,205+50*hot,70+170*hot,a));
  gr2.addColorStop(.45,fxCol(pal,255-k*30,140-k*80,25+hot*50,a*.95));
  gr2.addColorStop(.8,fxCol(pal,190-k*90,45-k*25,12,a*.85));gr2.addColorStop(1,fxCol(pal,70,22,8,0));
  G.fillStyle=gr2;G.beginPath();G.arc(x,y,rad,0,7);G.fill()}
 if(e<520){G.save();G.globalCompositeOperation='lighter';const q=e/520;   // the hottest hearts of it, glowing through
  for(const p of puffs){const pe=e-p.dl;if(pe<0)continue;const g=Math.min(1,pe/240),x=x0+Math.cos(p.a)*p.d*r*g*.8,y=y0+Math.sin(p.a)*p.d*r*g*.8-pe*.06;
   gd(x,y,p.s*r*.45*(1-q*.5),fxCol(pal,255,190+50*(1-q),110,.4*(1-q)))}G.restore()}}
const inView=(x,y,m=600)=>V3.on&&!V3.recording?V3.inView(x,y):x>camX-m&&x<camX+W+m&&y>camY-m&&y<camY+H+m;
function drawScorch(){if(V3.recording)return V3.live.scorch();const now=performance.now();for(const s of SCORCH){if(!inView(s.x,s.y,s.r))continue;const a=Math.min(1,(90000-(now-s.at))/10000);if(a<=0)continue;
 const g=G.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r);g.addColorStop(0,`rgba(12,10,8,${.85*a})`);g.addColorStop(.55,`rgba(25,20,16,${.55*a})`);g.addColorStop(1,'rgba(30,24,18,0)');
 G.fillStyle=g;G.beginPath();G.arc(s.x,s.y,s.r,0,7);G.fill();
 for(let i=0;i<9;i++){const u=rnd(s.seed+i)*7,l=s.r*(.6+rnd(s.seed+i+.5)*.5);gl([[s.x+Math.cos(u)*s.r*.3,s.y+Math.sin(u)*s.r*.3],[s.x+Math.cos(u)*l,s.y+Math.sin(u)*l]],`rgba(10,8,6,${.4*a})`,10,'round')}}   // soot streaks thrown outward
 for(const c of PROPCARS){if(!c.burnt||!inView(c.x,c.y,400))continue;G.save();G.translate(c.x,c.y);G.rotate(c.ang);   // parked cars that have gone up
  const q=(now-c.blastAt)/700;if(q<1){const s=1+.32*Math.sin(Math.PI*q);G.scale(s,s);G.rotate(Math.sin(q*11)*.1*(1-q))}drawBurnt(c,c.l,c.w);G.restore()}}
function flame(x,y,s,t,seed){G.save();G.globalCompositeOperation='lighter';
 for(let i=0;i<3;i++){const f=Math.sin(t*13+seed+i*2)*.16+Math.sin(t*29+seed*3+i)*.1,h=s*(1.7-i*.45)*(1+f),wd=s*(.62-i*.15),cx=x+Math.sin(t*8+seed+i)*s*.12;
  G.fillStyle=['rgba(255,80,20,.7)','rgba(255,160,40,.8)','rgba(255,240,180,.9)'][i];G.beginPath();G.moveTo(cx-wd,y);
  G.quadraticCurveTo(cx-wd*.9,y-h*.55,cx+f*s*.7,y-h);G.quadraticCurveTo(cx+wd*.9,y-h*.55,cx+wd,y);G.arc(cx,y,wd,0,Math.PI);G.fill()}G.restore()}
function glow(x,y,r,a,pal){G.save();G.globalCompositeOperation='lighter';const g=G.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,fxCol(pal,255,150,50,a));g.addColorStop(1,fxCol(pal,255,90,20,0));
 G.fillStyle=g;G.beginPath();G.arc(x,y,r,0,7);G.fill();G.restore()}
function drawBlasts(t){if(area!=='dharavi'&&area!=='island')return;fxTick();if(V3.recording)return V3.live.blasts(t);const now=performance.now(),city=area==='dharavi';   // on Moti Tapu: only the raid's explosions (js/raid.js)
 // vehicles on fire: a hurt engine, one about to go, and burnt-out wrecks still burning
 if(city)for(const c of [...PARKED.filter(here),...(driving?[driving]:[]),...(GOV?GOV.cars:[]),...CARS,...PROPCARS]){const h=c.hp??100;if(h>=35&&!c.fuse&&!c.burnt)continue;
  const p=vPos(c);if(!inView(p.x,p.y))continue;const ca=Math.cos(p.ang),sa=Math.sin(p.ang),seed=(c.l+c.w+(c.i||0))*1.7;
  if(c.burnt){const age=now-c.blastAt,k=1-age/25000;if(k<=0)continue;
   glow(p.x,p.y,c.l*.9,.35*k*(0.8+Math.sin(t*17+seed)*.2));
   for(let i=0;i<8;i++){const q=(t*.35+i/8)%1;G.globalAlpha=(1-q)*.55*k;gd(p.x+Math.sin(i*2.3+seed)*30+q*90,p.y-q*420,40+q*110,'#1e1a17')}G.globalAlpha=1;   // a column of black smoke
   for(const f of c.k==='bike'?[0]:c.l>600?[-.35,-.1,.15,.38]:[-.25,.05,.3])flame(p.x+ca*c.l*f,p.y+sa*c.l*f,(c.k==='bike'?26:44)*Math.max(.35,k),t,seed+f*10)}
  else{const big=!!c.fuse,fx=p.x+ca*c.l*.32,fy=p.y+sa*c.l*.32;   // the engine end
   if(big){glow(fx,fy,220,.45);flame(fx,fy,36+Math.sin(t*30)*6,t,seed);flame(p.x,p.y,24,t,seed+3)}
   else flame(fx,fy,14+(35-h)*.5,t,seed)}}
 if(typeof drawThrown==='function'){if(city)drawWrecks(t);drawThrown(t)}   // explosives in the air or burning down (js/bombs.js)
 // the explosions: light thrown on everything round it, black smoke behind, the fireball, the fuel tank going after
 for(const b of BLASTS){const e=now-b.at;if((b.zone||'dharavi')!==area||!inView(b.x,b.y,b.r*3))continue;const r=b.r;
  if(e<1400)glow(b.x,b.y,r*3,.5*Math.pow(1-e/1400,1.5),b.pal);   // orange light on the road and the buildings
  smokeOf(b.x,b.y,r,b.puffs,e,1);for(const p of b.pops)smokeOf(p.x,p.y,p.r,p.puffs,e-p.dl,.7);
  fireball(b.x,b.y,r,b.puffs,e,b.pal);for(const p of b.pops){fireball(p.x,p.y,p.r,p.puffs,e-p.dl,b.pal);if(e-p.dl>0&&e-p.dl<500)glow(p.x,p.y,p.r*2.2,.35*(1-(e-p.dl)/500),b.pal)}
  if(e<200){const q=e/200;G.save();G.globalCompositeOperation='lighter';const c0=G.createRadialGradient(b.x,b.y,0,b.x,b.y,r*1.1);   // the white-hot core
   c0.addColorStop(0,`rgba(255,255,240,${1-q})`);c0.addColorStop(.5,fxCol(b.pal,255,235,170,.8*(1-q)));c0.addColorStop(1,fxCol(b.pal,255,200,120,0));G.fillStyle=c0;G.beginPath();G.arc(b.x,b.y,r*1.1,0,7);G.fill();G.restore()}
  if(e<480){const q=e/480,rr=r*.4+r*2.4*(1-Math.pow(1-q,2));G.strokeStyle=`rgba(255,240,215,${.75*(1-q)})`;G.lineWidth=40*(1-q)+2;G.beginPath();G.arc(b.x,b.y,rr,0,7);G.stroke();   // the shockwave, and the dust it kicks up
   G.strokeStyle=`rgba(120,105,85,${.35*(1-q)})`;G.lineWidth=90*(1-q);G.beginPath();G.arc(b.x,b.y,rr+50,0,7);G.stroke()}
  if(e<160){const d=Math.hypot(P.x-b.x,P.y-b.y);G.fillStyle=`rgba(255,244,214,${.5*(1-e/160)*Math.max(0,1-d/2500)})`;G.fillRect(camX,camY,W,H)}}   // the flash
 if(city)for(const s of SMOKE){if(!inView(s.x,s.y,100))continue;const q=(now-s.at)/s.life;G.globalAlpha=(1-q)*.5;gd(s.x,s.y,s.r*(1+q*2.5),s.fire&&q<.25?'#a2501e':'#2c2622');G.globalAlpha=1}
 // sparks and flying wreckage
 for(const s of SPARKS){if((s.zone||'dharavi')!==area||!inView(s.x,s.y,100))continue;const a=1-(now-s.at)/s.life;
  if(s.ember)gd(s.x,s.y,3+a*3,fxCol(s.pal,255,120+a*100,40,a));else gl([[s.x,s.y],[s.x-s.vx*.03,s.y-s.vy*.03]],fxCol(s.pal,255,200+a*55,120,a),4,'round')}
 if(city)for(const d of DEBRIS){if(!inView(d.x,d.y,200))continue;const fade=Math.min(1,(14000-(now-d.at))/2000);G.globalAlpha=fade;
  if(d.z>2)ge(d.x+d.z*.15,d.y+d.z*.25,d.w*.45,d.h*.45,d.ang,'rgba(0,0,0,.22)');   // its shadow on the ground
  G.save();G.translate(d.x,d.y-d.z);G.rotate(d.ang);const s=1+d.z/900;G.scale(s,s);
  if(d.kind==='tyre'){gd(0,0,d.w/2,'#141210');gd(0,0,d.w/4,'#55504a')}else{gr(-d.w/2,-d.h/2,d.w,d.h,d.col);if(d.kind==='panel')gr(-d.w/2,-d.h/2,d.w,3,'rgba(0,0,0,.4)')}
  G.restore();G.globalAlpha=1;if(d.fire&&now-d.at<4500)flame(d.x,d.y-d.z,12*(1-(now-d.at)/4500)+4,t,d.ang*7)}}
// the burnt-out shell, drawn in place of the vehicle (drawCar has already moved and turned the canvas to it)
function drawBurnt(c,l,w){const s=c.seed??(c.seed=Math.random()*1e4);ge(14,18,l/2,w/2,0,'rgba(0,0,0,.35)');
 if(c.k==='bike'){gl([[-l/2+16,-6],[-4,8],[l/2-18,-5]],'#2a2420',12,'round');gd(-l/2+20,0,18,'#151210');gd(l/2-20,0,18,'#151210');gd(-l/2+20,0,7,'#5a3a22');gd(l/2-20,0,7,'#5a3a22');return}
 for(const [fx,fy] of [[-l/2+60,-w/2],[l/2-60,-w/2],[-l/2+60,w/2],[l/2-60,w/2]])ge(fx,fy,36,13,0,'#0b0a09');   // tyres burnt down to the rims
 G.beginPath();G.roundRect(-l/2,-w/2,l,w,c.k==='auto'?40:26);G.fillStyle='#1f1b18';G.fill();G.lineWidth=8;G.strokeStyle='#4f3220';G.stroke();   // scorched paint, rusting at the edges
 gr(-l/2+34,-w/2+14,l-68,w-28,'#0e0c0b');   // the cabin, gutted
 const step=Math.max(45,l/9);for(let k=-l/2+60;k<l/2-40;k+=step)gl([[k,-w/2+14],[k,w/2-14]],'#3b332c',6);   // seat frames and roof bows
 gl([[-l/2+34,-w/2+14],[l/2-34,-w/2+14],[l/2-34,w/2-14],[-l/2+34,w/2-14],[-l/2+34,-w/2+14]],'#3b332c',5);
 for(let i=0;i<7;i++)gd(-l/2+rnd(s+i)*l,-w/2+rnd(s+i+.5)*w,6+rnd(s+i+.2)*12,'rgba(130,75,40,.45)');   // rust and ash
 const k=Math.max(0,1-(performance.now()-(c.blastAt||0))/25000);if(k>0){G.save();G.globalCompositeOperation='lighter';   // embers glowing in the shell while it burns
  for(let i=0;i<8;i++)gd(-l/2+40+rnd(s+i+.7)*(l-80),-w/2+20+rnd(s+i+.9)*(w-40),5+rnd(s+i)*6,`rgba(255,${Math.round(90+rnd(s+i+.3)*80)},30,${k*(.5+.5*Math.sin(performance.now()/90+i))})`);G.restore()}}
