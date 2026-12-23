// Explosives, sold at Sharma Explosives in Appa Heights. You carry up to 16 of each kind. Pick one in the weapon wheel,
// then click or tap where to throw it (or F to throw it ahead of you). It lands, the fuse burns down, and it goes off
// with the same explosion as a vehicle (js/explosions.js), but each kind has its own blast radius and colour. A sticky
// bomb sticks to the first car it hits and rides along on it; it is no use on a train. C4 (from Parle Arms) never goes off
// by itself: it sits where it lands, its light blinking, until you set it off from the Bomb Broz app on your phone.
const BOMB_MAX=16;
// r: blast radius. fuse: ms after it lands. pops: smaller blasts a moment after. pal: the colour of the fire, as a colour
// matrix (rows: new red, green, blue from the old red, green, blue); null keeps the vehicle explosion's orange.
const BOMBS={
 sutli:{name:'SUTLI BOMB',shop:'Sutli bomb',r:170,fuse:1400,pops:1,pal:[1,0,0, 0,0,1, 0,1,0]},          // pink: a Diwali cracker
 pipe:{name:'PIPE BOMB',shop:'Pipe bomb',r:260,fuse:1700,pops:2,pal:null},                              // orange
 grenade:{name:'HAND GRENADE',shop:'Hand grenade',r:330,fuse:2000,pops:3,pal:[1,0,0, 0,.45,0, 0,0,.35]}, // deep red
 gelatin:{name:'GELATIN STICKS',shop:'Gelatin sticks',r:450,fuse:2300,pops:4,pal:[0,1,0, 1,0,0, 0,0,1]}, // green
 c4:{name:'PLASTIC EXPLOSIVE',shop:'Plastic explosive',r:580,fuse:2700,pops:5,pal:[0,0,1, 0,1,0, 1,0,0]},  // blue
 sticky:{name:'STICKY BOMB',shop:'Sticky bomb',r:300,fuse:2600,pops:3,pal:[.55,0,0, 0,.12,0, .95,0,.2],sticks:1},
 remote:{name:'C4',shop:'C4',r:580,fuse:0,pops:5,pal:[0,0,1, 0,1,0, 1,0,0],remote:1}};  // plastic explosive with a radio detonator: no fuse, it waits for the Bomb Broz app (js/phone.js). Parle Arms only  // purple: sticks to the first car it hits, and rides along with it
const THROWN=[];   // in the air or on the ground with the fuse burning: {id, x0, y0, x, y, age, fly, h, spin}
let throwAt=-1e9,aimDist=null;   // aimDist: how far away you clicked (keyboard throws go a fixed distance)
const bombCount=id=>(save.bombs||{})[id]||0;
const bombOf=item=>Object.keys(BOMBS).find(id=>BOMBS[id].shop===item);
function giveBomb(id){save.bombs=save.bombs||{};save.bombs[id]=Math.min(BOMB_MAX,bombCount(id)+1);save.equipped=id;writeSave()}
function throwBomb(id){const now=performance.now();if(now-throwAt<700)return;
 if(area==='station'&&stationOf().isTrain&&ride){if(BOMBS[id].remote){if(!thought)think('No signal down in the tunnel. Plant it up on the street.',3000);return}trainBomb(id);return}   // on a train: the big ones derail it
 if(area!=='dharavi'&&!(area==='island'&&typeof raidOn==='function'&&raidOn())){if(!thought)think('Not in here. Too many people, and no way out.',2600);return}   // on Moti Tapu only while the police are raiding it (js/raid.js)
 throwAt=now;save.bombs[id]--;if(!save.bombs[id]){delete save.bombs[id];save.equipped='fists'}writeSave();
 const d=Math.max(120,Math.min(560,aimDist??420)),cx=Math.cos(dir),cy=Math.sin(dir);aimDist=null;
 let tx=P.x+cx*40,ty=P.y+cy*40,car=null;for(let k=40;k<=d;k+=10){const a=P.x+cx*k,b=P.y+cy*k;
  if(BOMBS[id].sticks){const q=carsNear(a,b,400).find(o=>!o.c.burnt&&inBox(a,b,o));if(q){tx=a;ty=b;car=q;break}}   // a sticky bomb stops on the first car in its way
  if(area==='dharavi'?worldBlocked(a,b,6):solidAt(a,b))break;tx=a;ty=b}   // it stops at the first wall
 const fly=250+Math.hypot(tx-P.x,ty-P.y)*.8;
 const T0={id,x0:P.x+cx*30,y0:P.y+cy*30,x:tx,y:ty,age:0,fly,h:40+fly*.18,spin:Math.random()*7,zone:area};THROWN.push(T0);if(car)stick(T0,car);
 if(BOMBS[id].remote){saveC4();setTimeout(()=>{if(!thought)think('C4 planted. Set it off from Bomb Broz on my phone.',2600)},700)}
 swingAt=now;attackedAt=now;rumble(80,.3,.2);witness(P.x,P.y,'hit')}
// a sticky bomb on a car keeps its spot on the car: (lx, ly) along and across it
function stick(t,q){const dx=t.x-q.x,dy=t.y-q.y;t.car=q.c;t.lx=dx*q.ca+dy*q.sa;t.ly=-dx*q.sa+dy*q.ca;if(!thought)think('It stuck!',1400)}
function stuckTick(t,dt){
 if(!t.car&&BOMBS[t.id].sticks&&t.age>t.fly*.5){const u=Math.min(1,t.age/t.fly),e=u*u*(3-2*u),gx=t.x0+(t.x-t.x0)*e,gy=t.y0+(t.y-t.y0)*e;   // a car driving into its path catches it too
  const q=carsNear(gx,gy,400).find(o=>!o.c.burnt&&inBox(gx,gy,o));if(q){t.x=gx;t.y=gy;stick(t,q)}}
 if(!t.car)return;const p=vPos(t.car);if(!p)return;const ca=Math.cos(p.ang),sa=Math.sin(p.ang),nx=p.x+t.lx*ca-t.ly*sa,ny=p.y+t.lx*sa+t.ly*ca;
 if(t.age<t.fly){const u=t.age/t.fly,e=u*u*(3-2*u);t.x0=nx;t.y0=ny;t.fly=t.age;t.h=0}   // caught mid-air: it is on the car now
 t.x=nx;t.y=ny}
function bombTick(dt){   // called from fxTick, so it only runs while you are out in the world and not paused
 for(let i=THROWN.length-1;i>=0;i--){const t=THROWN[i];if((t.zone||'dharavi')!==area)continue;t.age+=dt*1000;const b=BOMBS[t.id];stuckTick(t,dt);
  if(b.remote?t.goAt&&performance.now()>=t.goAt:t.age>=t.fly+b.fuse){THROWN.splice(i,1);if(b.remote)saveC4();const c=t.car;if(c&&!c.burnt&&!c.fuse&&armorOf(c)>1)hurtVehicle(c,150);else if(c&&!c.burnt&&!c.fuse){c.hp=0;c.wrecked=true;c.wreckAt=performance.now();light(c,150)}   // the car it is stuck to always goes up
   blastAt(t.x,t.y,b.r,{pal:b.pal,pops:b.pops,shakeK:b.r/340*(t.crew?.5:1),crew:t.crew,cop:t.cop})}}}
// ---------- drawing: in the air, on the ground, in your hand, in the wheel and the shop ----------
function bombShape(id,c,t){   // about 32 x 26, centred, drawn on context c
 const f=(col,fn)=>{c.fillStyle=col;c.beginPath();fn();c.fill()},st=(col,w,pts)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()};
 if(id==='sutli'){f('#c9a36a',()=>c.arc(0,0,12,0,7));for(const k of [-6,0,6]){st('#8a6a3a',2,[[k,-11],[k,11]]);st('#8a6a3a',2,[[-11,k],[11,k]])}st('#444',2,[[6,-10],[12,-17]])}
 else if(id==='pipe'){f('#6a6e74',()=>c.roundRect(-16,-7,32,14,3));f('#45484d',()=>{c.rect(-18,-8,5,16);c.rect(13,-8,5,16)});st('#9aa0a6',1.5,[[-12,-4],[12,-4]]);st('#444',2,[[0,-7],[5,-16]])}
 else if(id==='grenade'){f('#4a5a2a',()=>c.ellipse(0,2,11,13,0,0,7));st('#33401c',1.5,[[-10,0],[10,0]]);st('#33401c',1.5,[[-9,7],[9,7]]);st('#33401c',1.5,[[0,-10],[0,14]]);
  f('#8a8d90',()=>c.rect(-4,-15,8,6));st('#8a8d90',2.5,[[4,-13],[11,-4]]);c.strokeStyle='#c8ccd0';c.lineWidth=1.5;c.beginPath();c.arc(-7,-14,4,0,7);c.stroke()}
 else if(id==='gelatin'){for(const k of [-9,0,9])f('#d8a040',()=>c.roundRect(k-4,-13,8,26,3));f('#2a2a2a',()=>{c.rect(-14,-4,28,4);c.rect(-14,5,28,3)});st('#444',2,[[0,-13],[4,-19]])}
 else if(id==='c4'){f('#e8e4d8',()=>c.roundRect(-16,-10,32,20,2));f('#b8b4a8',()=>c.rect(-16,-2,32,3));f('#2a2a2a',()=>c.rect(-6,-8,12,7));
  st('#c0392b',1.5,[[-6,-5],[-14,-14]]);st('#1d5fa8',1.5,[[6,-5],[14,-14]]);const on=!t||Math.sin(t*14)>0;f(on?'#ff3030':'#5a1010',()=>c.arc(0,-4.5,2.2,0,7))}
 else if(id==='remote'){f('#6b6a4a',()=>c.roundRect(-16,-10,32,20,2));f('#57563a',()=>{c.rect(-16,-10,32,4);c.rect(-16,6,32,4)});   // olive-drab block, taped round
  c.fillStyle='#e8e4d0';c.font='bold 8px system-ui,sans-serif';c.textAlign='center';c.fillText('C4',-6,5);
  f('#1e1e20',()=>c.roundRect(2,-6,11,10,1.5));st('#2a2a2a',1.5,[[11,-6],[15,-16]]);const on=!t||Math.sin(t*9)>.3;f(on?'#40ff70':'#104a20',()=>c.arc(7.5,-1,2,0,7))}   // the radio detonator: antenna, green light
 else if(id==='sticky'){f('#6a2a8a',()=>{c.moveTo(-14,-4);c.quadraticCurveTo(-16,-12,-6,-12);c.quadraticCurveTo(2,-16,10,-10);c.quadraticCurveTo(17,-4,13,6);c.quadraticCurveTo(8,14,-2,12);c.quadraticCurveTo(-14,12,-14,-4)});   // a purple wad of putty
  f('rgba(255,255,255,.18)',()=>c.ellipse(-4,-6,6,3,-.4,0,7));f('#2a2a2e',()=>c.roundRect(-5,-3,10,8,2));const on=!t||Math.sin(t*18)>0;f(on?'#e040fb':'#4a1050',()=>c.arc(0,1,2.2,0,7))}}
function fuseSpark(c,a,b,t){   // the lit fuse: a flickering spark
 const q=.6+.4*Math.sin(t*40);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,200,80,${.5*q})`;c.beginPath();c.arc(a,b,9*q,0,7);c.fill();
 c.fillStyle='#fff6c0';c.beginPath();c.arc(a,b,2.5,0,7);c.fill();c.restore()}
const FUSE_TIP={sutli:[12,-17],pipe:[5,-16],grenade:[11,-4],gelatin:[4,-19],c4:[0,-4.5],sticky:[0,1]};   // C4 has no fuse: it blinks
function drawThrown(t){for(const q of THROWN){if((q.zone||'dharavi')!==area)continue;const b=BOMBS[q.id],u=Math.min(1,q.age/q.fly),e=u*u*(3-2*u);
 const gx=q.x0+(q.x-q.x0)*e,gy=q.y0+(q.y-q.y0)*e,z=Math.sin(Math.PI*u)*q.h;if(!inView(gx,gy,200))continue;
 ge(gx+z*.15+4,gy+z*.25+6,14,8,0,'rgba(0,0,0,.3)');   // its shadow
 G.save();G.translate(gx,gy-z);G.rotate(q.spin+(u<1?q.age/90:q.fly/90));G.scale(.8,.8);bombShape(q.id,G,t);if(FUSE_TIP[q.id]){const [fx,fy]=FUSE_TIP[q.id];fuseSpark(G,fx,fy,t)}G.restore();
 if(u>=1&&!b.remote){const left=1-(q.age-q.fly)/b.fuse;if(left<.35&&Math.sin(t*30)>0)gd(q.x,q.y,26,'rgba(255,60,40,.18)')}}}   // about to go: it flashes
function heldBomb(id){x.save();x.translate(24,10);x.scale(.55,.55);bombShape(id,x,performance.now()/1000);x.restore()}
for(const id of Object.keys(BOMBS))WEAPONS[id]={name:BOMBS[id].name,icon:(a,b,k)=>{x.save();x.translate(a,b);x.scale(k*1.1,k*1.1);bombShape(id,x);x.restore()}};
// ---------- the shop ----------
for(const [id,b] of Object.entries(BOMBS)){USE[b.shop]=()=>giveBomb(id);CANT[b.shop]=()=>bombCount(id)>=BOMB_MAX&&`You can only carry ${BOMB_MAX}. Use some first.`}
USE['C4']=()=>{giveBomb('remote');if(!save.bombBroz){save.bombBroz=1;writeSave();setTimeout(()=>think('New app on my phone: Bomb Broz. It sets off the C4.',3400),1200)}};   // the detonator app comes with your first C4
CANT['C4']=()=>!phoneOn()?'No phone, no detonator. The C4 goes off from an app, bhai. Get a phone first.':bombCount('remote')>=BOMB_MAX&&`You can only carry ${BOMB_MAX}. Use some first.`;
const shopNote=item=>{if(item==='Med kit')return `  ${save.medkits||0}/${MEDKIT_MAX}`;const id=bombOf(item);return id?`  ${bombCount(id)}/${BOMB_MAX}`:''};   // how many you have, next to the name
// ---------- derailing a train ----------
// A hand grenade, gelatin sticks or plastic explosive set off inside a coach derails the train: a short film plays
// (js/derail.js), then you are thrown out
// wherever the train had got to on the line (between stops, or at a platform), next to the wreck, and the line is closed
// for a while: no trains in the tunnels, and the station boards say so. The line runs underground, so the coaches
// burst up out of it: they lie in a crater on the street, burning, until the line opens again.
const DERAILERS=['grenade','gelatin','c4'],CLOSE_S=180;   // the line stays closed this many seconds of play
const WRECKS=[];   // {L, x, y, ang, col}: the coaches lying in their crater while the line is closed
let derailing=null;
function trainBomb(id){if(derailing)return;
 if(id==='sticky'){if(!thought)think("A sticky bomb won't stop a train. It's made for cars.",3000);return}   // it can't blow up a train
 if(!DERAILERS.includes(id)){if(!thought)think('That would only scare the aunties. It takes something bigger to stop a train.',3000);return}
 const now=performance.now();throwAt=now;save.bombs[id]--;if(!save.bombs[id]){delete save.bombs[id];save.equipped='fists'}writeSave();
 derailing={id,at:now+1400};rumble(300,.6,.4);   // no time for anyone to come for you: it goes off first
 for(const p of STATIONS.train.people||[])if(!p.mode&&!p.sit)p.ang+=Math.PI;   // everyone turns to look
 think(`${BOMBS[id].name.toLowerCase().replace(/^./,c=>c.toUpperCase())}, rolling down the aisle. Hold on to something!`,1600)}
function derailTick(){if(!derailing||paused||doorFade)return;const now=performance.now();
 if(now<derailing.at){if(Math.random()<.3)rumble(80,.3,.3);return}
 const id=derailing.id;derailing=null;derail(id)}
function clearSpot(x0,y0,d0,ang){   // somewhere you can stand, at least d0 from (x0, y0), off to the side of the track first
 for(let d=d0;d<d0+2500;d+=40)for(const k of [Math.PI/2,-Math.PI/2,Math.PI/3,-Math.PI/3,2*Math.PI/3,-2*Math.PI/3,0,Math.PI]){
  const x=x0+Math.cos(ang+k)*d,y=y0+Math.sin(ang+k)*d;if(!worldBlocked(x,y,R+6))return{x,y}}
 return stationOutside(save.trainFrom||'metro')}
// where the coaches come up: the nearest open ground beside the line (a road, a maidan, a yard), so that they don't lie across
// people's houses or in the sea. a: how far along the line the train has got
function wreckSpot(S,a){const off=VIADUCT/2+260;let b=null;
 const share=(x,y,g)=>{let n=0,k=0;const c=Math.cos(g),s=Math.sin(g);for(let u=-2900;u<=2900;u+=145)for(let v=-420;v<=420;v+=105){n++;if(worldBlocked(x+c*u-s*v,y+s*u+c*v,10))k++}return k/n};
 for(let d=0;d<=30000;d+=d<9000?300:900){if(b&&(b.f<.02&&d>b.d+600||b.f<.06&&d>9000))break;
  for(const w of d?[1,-1]:[1]){const p=along(S.wl.path,Math.max(0,Math.min(S.wl.len,a+w*d)));for(const sd of [1,-1])for(const o of [off,off+400,off+900,off+1500])for(const t of [0,.3,-.3,.6,-.6]){
   const x=p.x+Math.cos(p.ang+sd*Math.PI/2)*o,y=p.y+Math.sin(p.ang+sd*Math.PI/2)*o,f=share(x,y,p.ang+t),s=f*10+d/7500+(o-off)/7500;if(!b||s<b.s)b={s,f,d,x,y,ang:p.ang+t}}}}
 return b}
function derail(id){const st=rideState();if(!st){ride=null;return}const S=st.S,b=BOMBS[id];
 const u=st.docked?0:smooth(st.into/(st.into+st.left)),a=st.c.arc+(st.nx.arc-st.c.arc)*u;   // where the train has got to on the line
 const q=wreckSpot(S,a),p={ang:q.ang},wx=q.x,wy=q.y,br=Math.round(b.r*.6);   // where it bursts up out of the tunnel; and the coach's own blast, as it lands
 save.closed=save.closed||{};save.closed[S.L]=CLOSE_S;
 WRECKS.splice(0,WRECKS.length,...WRECKS.filter(w=>w.L!==S.L));WRECKS.push({L:S.L,x:wx,y:wy,ang:p.ang,col:S.col,seed:Math.random()*1e4});
 const spot=clearSpot(wx,wy,Math.max(640,br*1.15),p.ang),near=st.docked?st.c.k:(st.into<st.left?st.c.k:st.nx.k);
 save.station=near;ride=null;writeSave();
 startDerailCut({id,col:S.col,L:S.L,done:()=>{goThrough('dharavi');doorFade.at=performance.now()-350;   // the film (js/derail.js), then straight out of the black into the street
 doorFade.out={x:spot.x,y:spot.y,dir:Math.atan2(wy-spot.y,wx-spot.x),after:()=>{
  blastAt(wx,wy,br,{pal:b.pal,pops:b.pops+2,shakeK:1.4});hurtPlayer(15);
  setTimeout(()=>think(`The train came off the rails${st.docked?' at '+nice(stopName(st.c.k)):' between '+nice(stopName(st.c.k))+' and '+nice(stopName(st.nx.k))}. The ${nice(S.L)} Line won't be running for a while.`,4600),900)}}}})}
function drawWrecks(t){for(const w of WRECKS){if(!lineClosed(w.L)||!inView(w.x,w.y,2600))continue;
 G.save();G.translate(w.x,w.y);G.rotate(w.ang);ge(0,0,3150,520,0,'#6a5a48');ge(0,0,3000,450,0,'#2a221c');ge(0,0,2800,380,0,'#15110e');   // the crater it tore open, the tunnel showing at the bottom
 for(let i=0;i<40;i++){const a=rnd(i+w.seed)*6.28,d=.9+rnd(i+w.seed+.5)*.25;gr(Math.cos(a)*3050*d-30,Math.sin(a)*490*d-20,60+rnd(i)*70,40+rnd(i+.3)*50,i%3?'#7a6a58':'#5a5048')}   // broken road round the rim
 gr(-2600,-40,5200,22,'#4a4744');gr(-2600,18,5200,22,'#4a4744');G.restore();
 for(const [o,da] of [[-1,.35],[0,0],[1,-.45]]){G.save();G.translate(w.x,w.y);G.rotate(w.ang);G.translate(o*1900,o*260);G.rotate(da);   // three coaches, jack-knifed
  gr(-1060+30,-150+40,2120,300,'rgba(0,0,0,.35)');G.beginPath();G.roundRect(-1060,-150,2120,300,40);G.fillStyle=o?'#9a978e':'#4a4642';G.fill();
  gr(-1060,-150,2120,30,o?w.col:'#2a2622');gr(-1060,120,2120,30,o?w.col:'#2a2622');for(let k=-1000;k<1000;k+=160)gr(k,-90,110,180,o?'#6a6e72':'#1e1c1a');G.restore()}
 glow(w.x,w.y,700,.25*(.8+.2*Math.sin(t*9+w.seed)));
 for(let i=0;i<8;i++){const q=(t*.3+i/8)%1;G.globalAlpha=(1-q)*.5;gd(w.x+Math.sin(i*2.3+w.seed)*120+q*200,w.y-q*900,90+q*240,'#1e1a17')}G.globalAlpha=1;   // black smoke
 for(const f of [-.4,-.1,.2,.45])flame(w.x+Math.cos(w.ang)*2000*f,w.y+Math.sin(w.ang)*2000*f,60,t,w.seed+f*10)}}

// ---------- C4: where it is (kept in the save, so it is still there after a reload), and setting it off ----------
function saveC4(){save.c4=THROWN.filter(t=>t.id==='remote'&&!t.goAt).map(t=>({x:Math.round(t.x),y:Math.round(t.y)}));writeSave()}
for(const p of save.c4||[])THROWN.push({id:'remote',x0:p.x,y0:p.y,x:p.x,y:p.y,age:1,fly:1,h:0,spin:Math.random()*7});
const placedC4=()=>THROWN.filter(t=>t.id==='remote'&&!t.goAt);
function detonateC4(list){const now=performance.now();list.forEach((t,i)=>t.goAt=now+400+i*300);save.c4=placedC4().map(t=>({x:Math.round(t.x),y:Math.round(t.y)}));writeSave()}   // a short ripple, one after another
