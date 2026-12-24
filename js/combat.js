// Fights, guns and pickpocketing. Click (or tap) to shoot or punch where you aim; F punches or swings straight ahead.
// Anyone you hit fights back, and once you have attacked, anyone who sees you with a weapon out comes for you.
// Some people secretly carry a Glock: it only shows once they pull it on you.
// People pulled out of their routine (fighting, fleeing, knocked down, walking back) live in MOB with their own position.
// Witnesses: anyone who sees you shoot, or sees you hit someone who wasn't after you, either comes to help them or runs.
// Bystanders who missed how it started side with whoever is backing off: if you run from someone chasing you, they
// may step in and fight him; if you chase someone who is running away, they may come after you.
const MOB=new Set(),SHOTS=[];          // SHOTS: tracers and hit flashes {x0,y0,x1,y1,at,kind}
let koAt=-1e9,pocket=null;             // pocket: the pickpocket skill check while it is open
const DMG={fists:15,lathi:25,knife:40,rod:30,rodBent:25,glock19:55};
const nowS=()=>(paused||performance.now())/1000;
const solidAt=(a,b)=>area==='dharavi'?worldBlocked(a,b,3):area==='station'?stationBlocked(a,b,3):area==='garage'?garageBlocked(a,b,3):area==='locker'?lockerBlocked(a,b,3):area==='shop'?shopBlocked(a,b,3):area==='island'?islandBlocked(a,b,3):area==='motihome'?padBlocked(a,b,3):area==='academy'?acBlocked(a,b,3):false;
function clearLine(a,b,c,d){const n=Math.ceil(Math.hypot(c-a,d-b)/20);for(let i=1;i<n;i++)if(solidAt(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true}
const zoneKey=()=>area==='station'?'st:'+save.station:area;
// where someone is right now: their own spot if they are in MOB, otherwise along their walk (or where they stand)
function routinePos(p,t){if(!p.a)return{x:p.x,y:p.y,ang:p.ang||0};
 const len=Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)||1,d=(t*p.v+(p.ph||0))%(2*len),q=d<len?d/len:2-d/len;
 return{x:p.a.x+(p.b.x-p.a.x)*q,y:p.a.y+(p.b.y-p.a.y)*q,ang:Math.atan2(p.b.y-p.a.y,p.b.x-p.a.x)+(d<len?0:Math.PI)}}
const posOf=(p,t)=>p.mode?p.pos:routinePos(p,t);
const carries=p=>p.gun??(p.gun=!p.kid&&rnd((p.ph||p.x+p.y||1)*1.37)<.12);   // decided once per person, never shown
function crowd(){const t=nowS(),out=[];   // everyone near the player in this area, with where they are
 if(area==='dharavi')for(const p of nearCam(PEOPLE_GRID))if(!p.mode)out.push([p,routinePos(p,t)]);
 if(area==='station'){const s=stationOf();for(const p of [...s.people,...s.walkers])if(!p.mode)out.push([p,routinePos(p,t)])}
 for(const p of MOB)if(p.zone===zoneKey())out.push([p,p.pos]);
 return out}
function enlist(p,at){if(!p.mode){p.pos={...at};p.zone=zoneKey();MOB.add(p)}}
const GIVE_UP=12000;   // someone after you gives up if 12 seconds pass without either of you landing a hit
function provoke(p,at){enlist(p,at);p.mode='fight';p.foe=null;p.side=null;p.calmAt=performance.now()+30000;p.contactAt=performance.now();p.hitAt=p.hitAt||0}   // after you
function defend(p,at,foe){enlist(p,at);p.mode='fight';p.foe=foe;p.side='you';p.calmAt=performance.now()+30000;p.hitAt=0}       // on your side, against foe
// with a weapon out (anything but your fists), only people with a weapon of their own (and the police) come for you: the rest run
const armedNow=()=>!['fists','medkit'].includes(equipped());   // a med kit (js/medkit.js) is not a weapon
function react(p,at){if(armedNow()&&!carries(p)&&!p.cop)flee(p,at);else provoke(p,at)}
function flee(p,at){enlist(p,at);p.mode='flee';p.foe=null;p.fleeUntil=performance.now()+6000+Math.random()*3000}
// people who see it happen: help the victim (go for you) or run. kind: 'shot' (heard and seen further) or 'hit'
function witness(ex,ey,kind,victim){const r=far3(kind==='shot'?750:420);
 for(const [p,q] of crowd()){if(p.mode||p===victim)continue;const d=Math.min(Math.hypot(q.x-ex,q.y-ey),Math.hypot(q.x-P.x,q.y-P.y));
  if(d>r||!clearLine(q.x,q.y,P.x,P.y))continue;p.saw=true;
  if(carries(p))provoke(p,q);else if(p.kid||Math.random()>(kind==='shot'?.25:.35))flee(p,q);else react(p,q)}}
// ---------- the player hits people ----------
function hitPerson(p,at,dmg,shot){
 if(p.mode==='down'||p.ally)return;if(p.cop)copHit(p);attackedAt=performance.now();const selfDefence=p.mode==='fight'&&!p.foe;   // hitting someone already after you: nobody minds
 p.hp=(p.hp??100)-dmg;SHOTS.push({x0:at.x,y0:at.y,at:performance.now(),kind:shot?'blood':'pow'});if(!selfDefence&&!shot)witness(at.x,at.y,'hit',p);
 if(p.hp<=0){if(!p.mode){p.pos={...at};p.zone=zoneKey();MOB.add(p)}p.mode='down';p.dead=shot;p.fellAt=performance.now();p.upAt=shot?Infinity:performance.now()+15000;p.pos.ang=Math.random()*7;return}
 react(p,at)}
function attackAt(px,py){   // a click or tap: aim there, then shoot or punch
 if(area==='house'||paused||call.phase==='talk'||inChapter()||doorFade||auto)return;
 dir=Math.atan2(py-room().y-P.y,px-room().x-P.x);aimDist=Math.hypot(py-room().y-P.y,px-room().x-P.x);triggerHeld=true;attack();aimDist=null}
let shotAt=-1e9,witnessAt=-1e9,triggerHeld=false;
const gunReach=g=>V3.on?g.range*2.8:g.range;   // on the flat screen a bullet reached the edge of the picture; in 3D you see, and shoot, much further
// automatic guns keep firing while the mouse button (or F) is held; the aim follows the pointer
c.addEventListener('pointermove',e=>{if(!triggerHeld||paused||V3.on)return;const d=pxr();dir=Math.atan2((e.clientY*d-oy)/S-room().y-P.y,(e.clientX*d-ox)/S-room().x-P.x)});
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,()=>triggerHeld=false);
function autoFire(){const g=GUNS[equipped()];if(g&&g.auto&&!paused&&(triggerHeld||held.has('f')))attack()}
function attack(){
 if(area==='house'||paused||driving||call.phase==='talk'||inChapter()||doorFade||holdStill()||koAt>performance.now()-2500)return;
 const id=equipped(),now=performance.now();
 if(BOMBS[id]){throwBomb(id);return}   // explosives get thrown (js/bombs.js)
 const g=GUNS[id];
 if(g){if(now-shotAt<g.cd)return;shotAt=now;   // shots along where you aim: one bullet, or a spray of pellets
  attackedAt=now;rumble(g.auto?60:110,g.pellets>1?.9:.5,.35);const list=crowd(),far=gunReach(g),cars=carsNear(P.x,P.y,far+700);let first=null;
  for(let n=0;n<g.pellets;n++){const ang=dir+(Math.random()-.5)*2*g.spread,cx=Math.cos(ang),cy=Math.sin(ang),x0=P.x+cx*40,y0=P.y+cy*40;let end=far,hit=null,car=null;
   for(let d=0;d<far;d+=10){const a=x0+cx*d,b=y0+cy*d;if(V3.on&&V3.shotH(d)<=0){end=d;break}const v=cars.find(o=>inBox(a,b,o)&&!(V3.on&&V3.overCar(d,o.c)));if(v){end=d;car=v.c;break}   // vehicles stop bullets (and blow up: explosions.js); a parked one is solid, so it comes first
    if(solidAt(a,b)&&!(V3.on&&V3.overIt(a,b,d))){end=d;break}   // in 3D a shot passes over whatever is lower than it
    const h=V3.on&&V3.shotH(d)>2.05?null:list.find(([p,q])=>p.mode!=='down'&&!p.ally&&Math.hypot(q.x-a,q.y-b)<24);if(h){end=d;hit=h;break}}
   SHOTS.push({x0,y0,x1:x0+cx*end,y1:y0+cy*end,at:now,kind:'tracer'});
   if(hit){hitPerson(hit[0],hit[1],g.dmg,true);first=first||hit}
   if(car)shootVehicle(car,x0+cx*end,y0+cy*end,g.dmg,ang)}
  if(now-witnessAt>300){witnessAt=now;witness(first?first[1].x:P.x,first?first[1].y:P.y,'shot',first&&first[0])}   // everyone who sees a gun go off reacts
  return}
 if(now-swingAt<350*punchCool())return;   // the heavy bag makes you quicker (js/academy.js)
 swing();   // punch, or swing what you hold (melee weapons can break)
 const reach=id==='fists'?72:id==='knife'?78:id==='lathi'?110:95;let best=null,bd=1e9;
 for(const [p,q] of crowd()){if(p.mode==='down'||p.ally)continue;const d=Math.hypot(q.x-P.x,q.y-P.y),off=Math.abs(Math.atan2(Math.sin(Math.atan2(q.y-P.y,q.x-P.x)-dir),Math.cos(Math.atan2(q.y-P.y,q.x-P.x)-dir)));
  if(d<reach+24&&off<1&&d<bd){best=[p,q];bd=d}}
 if(best)hitPerson(best[0],best[1],(DMG[id]??15)*strMul(),false)}   // and the weights make you hit harder
// ---------- people hit back ----------
function hurtPlayer(n){if(koAt>performance.now()-2500)return;rumble(160,.8,.4);hurtAt=performance.now();hp=Math.max(0,hp-n*fxMul('dmg'));save.hp=Math.round(hp);hpShownAt=performance.now();if(hp<=0)knockedOut()}
function knockedOut(){if(driving)exitVehicle(true);koAt=performance.now();hp=50;save.hp=50;   // your money stays with you
 for(const p of MOB)if(p.mode==='fight'||p.mode==='flee')p.mode='back';
 if(save.homeMoved&&area!=='academy'&&!(area==='island'&&raidOn())){wakeAtPad();return}   // you live on Moti Tapu now: the crew bring you home to bed (js/motihome.js; the raid has its own)
 if(area==='dharavi'){Object.assign(P,OUTSIDE);follow(true)}else if(area==='station'){const s=stationOf();P.x=s.spawn.x;P.y=s.spawn.y;followStation(true)}else if(area==='island'){Object.assign(P,ISL.spawn);followIsland(true)}else if(area==='motihome'){Object.assign(P,PAD.spawn);followPad(true)}else if(area==='academy'){Object.assign(P,AC.spawn);followAc(true)}
 held.clear();writeSave();setTimeout(()=>think('Woke up outside. Everything hurts, but my money is still here.',3600),2600)}
function stepTo(p,tx,ty,speed,dt){const dx=tx-p.pos.x,dy=ty-p.pos.y,d=Math.hypot(dx,dy);if(d<1)return d;p.pos.ang=Math.atan2(dy,dx);
 const s=Math.min(d,speed*dt),a=p.pos.x+dx/d*s,b=p.pos.y+dy/d*s;if(!blocked(a,p.pos.y))p.pos.x=a;if(!blocked(p.pos.x,b))p.pos.y=b;p.moving=1;return d}
// someone hits someone else (not you)
function npcHits(foe,by,dmg,shot){if(foe.mode==='down')return;foe.hp=(foe.hp??100)-dmg;SHOTS.push({x0:foe.pos.x,y0:foe.pos.y,at:performance.now(),kind:shot?'blood':'pow'});
 if(foe.hp<=0){foe.mode='down';foe.dead=shot;foe.fellAt=performance.now();foe.upAt=shot?Infinity:performance.now()+15000;foe.pos.ang=Math.random()*7;return}
 if(foe.mode==='fight')foe.foe=by;else{foe.mode='fight';foe.foe=by;foe.calmAt=performance.now()+30000}}   // turns on whoever hit him
const backingOff=(pos,vx,vy,from)=>{const s=Math.hypot(vx,vy),dx=pos.x-from.x,dy=pos.y-from.y,d=Math.hypot(dx,dy)||1;return s>60&&(vx*dx+vy*dy)/(s*d)>.5};
let lastP=null,judgeAt=0,seenAt=0;
// a weapon out (anything but your fists) is only a problem once you have attacked: fired a shot or hit someone in the
// last 20 seconds. Then anyone who sees you with it reacts: people with a weapon of their own come for you, everyone
// else runs. Until you attack, nobody minds the weapon. Put it away with the weapon wheel (fists). Pull one in the middle
// of a fist fight and the unarmed ones after you break off and run.
let attackedAt=-1e9;
function weaponSeen(now){if(now-seenAt<400||area==='house'||!armedNow()||koAt>now-2500)return;seenAt=now;
 for(const p of MOB)if(p.zone===zoneKey()&&p.mode==='fight'&&!p.foe&&!p.cop&&!carries(p)&&Math.hypot(p.pos.x-P.x,p.pos.y-P.y)<900)flee(p,p.pos);   // you pulled a weapon on them
 if(now-attackedAt>20000)return;let any=false,ran=false;
 for(const [p,q] of crowd()){if(p.mode==='down'||p.ally||p.ai||(p.mode==='fight'&&!p.foe)||p.mode==='flee')continue;
  if(Math.hypot(q.x-P.x,q.y-P.y)>480||!clearLine(q.x,q.y,P.x,P.y)||Math.random()<.4)continue;   // not everyone notices at the same moment
  p.saw=true;if(p.kid||!carries(p)&&!p.cop){flee(p,q);ran=true}else{provoke(p,q);any=true}}
 if((any||ran)&&now-(weaponSeen.said??-1e9)>15000){weaponSeen.said=now;think(any?'They saw the weapon! That one is armed.':'They saw the weapon. Everyone is running!',2200)}}
function bystandersJudge(now,vx,vy){   // twice a second: does anyone who missed the start see who is backing off?
 if(now-judgeAt<500)return;judgeAt=now;const near=crowd().filter(([p,q])=>!p.mode&&!p.saw&&!p.kid&&Math.hypot(q.x-P.x,q.y-P.y)<520&&clearLine(q.x,q.y,P.x,P.y));
 const s=Math.hypot(vx,vy),chasing=[...MOB].some(f=>f.mode==='flee'&&f.zone===zoneKey()&&Math.hypot(f.pos.x-P.x,f.pos.y-P.y)<450&&s>60&&(vx*(f.pos.x-P.x)+vy*(f.pos.y-P.y))/(s*(Math.hypot(f.pos.x-P.x,f.pos.y-P.y)||1))>.5);
 for(const c of MOB){if(c.zone!==zoneKey())continue;
  if(!chasing&&c.mode==='fight'&&!c.foe&&Math.hypot(c.pos.x-P.x,c.pos.y-P.y)<650&&backingOff(P,vx,vy,c.pos)){   // you are running from him: they take your side
   let helpers=[...MOB].filter(h=>h.foe===c&&h.mode==='fight').length;
   for(const [p,q] of near){if(helpers>=2)break;if(Math.random()<.3){defend(p,q,c);helpers++;if(!c.helped){c.helped=1;think('Someone is stepping in for me!',2400)}}}}
  if(c.mode==='flee'&&chasing&&Math.hypot(c.pos.x-P.x,c.pos.y-P.y)<450){let n=[...MOB].filter(h=>h.mode==='fight'&&!h.foe&&h.zone===zoneKey()).length;   // at most 3 come after you this way
   for(const [p,q] of near){if(n>=3)break;if(Math.random()<.2){react(p,q);n++}}}}}   // you are chasing someone who is running
function combatTick(){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(combatTick.at||now))/1000);combatTick.at=now;if(!dt)return;
 const t=now/1000,busy=call.phase==='talk'||inChapter()||doorFade;
 const vx=lastP?(P.x-lastP.x)/dt:0,vy=lastP?(P.y-lastP.y)/dt:0;lastP={x:P.x,y:P.y};
 if(!busy){bystandersJudge(now,vx,vy);weaponSeen(now);autoFire()}
 for(const p of MOB){if(p.zone!==zoneKey())continue;p.moving=0;
  if(p.mode==='down'){if(now>p.upAt){p.hp=40;p.mode='fight';p.foe=null;p.calmAt=now+30000;p.contactAt=now}continue}
  if(p.ai&&p.mode!=='back'){if(!busy)p.ai(p,dt,now);continue}   // someone with a mind of their own (the raid on Moti Tapu: js/raid.js)
  if(p.mode==='back'){const h=routinePos(p,t);if(stepTo(p,h.x,h.y,150,dt)<20){p.mode=null;MOB.delete(p)}continue}
  if(p.mode==='flee'){const dx=p.pos.x-P.x,dy=p.pos.y-P.y,d=Math.hypot(dx,dy)||1;   // run away from you
   if(now>p.fleeUntil&&d>700){p.mode='back';continue}
   if(!busy){const fx=p.pos.x+dx/d*80,fy=p.pos.y+dy/d*80;const was={...p.pos};stepTo(p,fx,fy,240,dt);
    if(Math.hypot(p.pos.x-was.x,p.pos.y-was.y)<1)stepTo(p,p.pos.x-dy/d*80,p.pos.y+dx/d*80,240,dt)}   // cornered: slide along the wall
   continue}
  const f=p.foe;
  if(f&&(f.mode==='down'||!MOB.has(f)||f.zone!==p.zone||f.mode==='back')){if(p.side==='you'){p.mode='back';continue}p.foe=null;p.contactAt=now}   // his fight is over
  const T=p.foe?p.foe.pos:P,d=Math.hypot(T.x-p.pos.x,T.y-p.pos.y);
  if(p.foe?now>p.calmAt:d>far3(1500)||now-p.contactAt>GIVE_UP){p.mode='back';continue}   // after you: gives up without contact
  p.pos.ang=Math.atan2(T.y-p.pos.y,T.x-p.pos.x);if(busy)continue;
  const hurt=(n,shot)=>{if(p.foe)npcHits(p.foe,p,shot?55:n*2,shot);else{p.contactAt=now;hurtPlayer(n)}};   // people hit each other harder than they hit you
  if(carries(p)){   // pulls a Glock: keeps some distance and shoots
   if(d>far3(380)||!clearLine(p.pos.x,p.pos.y,T.x,T.y))stepTo(p,T.x,T.y,p.spd||165,dt);
   else if(now-p.hitAt>(p.cd||1150)){p.hitAt=now;const miss=Math.random()>.45,ang=p.pos.ang+(miss?(Math.random()-.5)*.5:0);
    SHOTS.push({x0:p.pos.x+Math.cos(ang)*36,y0:p.pos.y+Math.sin(ang)*36,x1:miss?p.pos.x+Math.cos(ang)*(d+300):T.x,y1:miss?p.pos.y+Math.sin(ang)*(d+300):T.y,at:now,kind:'tracer'});
    if(!miss){hurt(Math.round(16*(p.dmgK||1)),true);if(!p.foe)SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}}}
  else if(d>52)stepTo(p,T.x,T.y,p.spd||175,dt);
  else if(now-p.hitAt>900&&!(driving&&!p.foe)){p.hitAt=now;p.punchAt=now;hurt(7,false);if(!p.foe)SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'pow'})}}
 for(let i=SHOTS.length-1;i>=0;i--)if(now-SHOTS[i].at>600)SHOTS.splice(i,1)}
// ---------- drawing (world coordinates, G = the screen) ----------
function lyingDown(q,p,who){   // flat on the ground, seen from above: head one way, legs the other, arms flung out
 const now=performance.now(),k=ease(cl((now-(who.fellAt||0))/280)),skin='#a96f48',sc=SIZE*(p.kid?.7:1);
 if(who.dead){const b=cl((now-who.fellAt)/2500);ge(q.x+Math.cos(q.ang)*14,q.y+Math.sin(q.ang)*14,(24+30*b)*sc,(18+20*b)*sc,q.ang,'rgba(120,10,10,.6)')}   // the blood spreads
 G.save();G.translate(q.x,q.y);G.rotate(q.ang);G.scale(sc*(.55+.45*k),sc);   // stretches out as they hit the ground
 ge(4,6,52,22,0,'rgba(0,0,0,.25)');
 for(const s of [-1,1]){gl([[-8,s*8],[-50,s*14]],'#2a2420',13,'round');ge(-54,s*15,7,6,0,'#3a2a1a')}   // legs and feet
 for(const s of [-1,1]){gl([[10,s*18],[22,s*40]],'#1d1410',11,'round');gl([[10,s*18],[22,s*40]],skin,8,'round');gd(23,s*41,5,skin)}   // arms out to the sides
 ge(2,0,24,18,0,p.shirt);if(p.saree)gp([[-14,-16],[14,-18],[4,18],[-16,12]],'rgba(255,255,255,.35)');
 gd(34,0,12.5,skin);ge(36,0,11,12,0,p.hair);   // head, face down
 G.restore();
 if(now-(who.fellAt||0)<500){const a=1-(now-who.fellAt)/500;for(let i=0;i<5;i++){const g=i*1.26+q.ang;gd(q.x+Math.cos(g)*(30+40*(1-a)),q.y+Math.sin(g)*(30+40*(1-a)),8*a,`rgba(160,140,110,${a*.6})`)}}}   // a puff of dust as they land
function drawMob(t){if(V3.recording)return V3.live.mob(t);const now=performance.now();
 for(const p of MOB){if(p.zone!==zoneKey())continue;const q=p.pos,look={v:p.v||70,ph:p.ph||0,shirt:p.shirt,hair:p.hair||'#17110d',saree:p.saree,kid:p.kid};
  if(p.mode==='down'){lyingDown(q,look,p);continue}
  person(q.x,q.y,q.ang,look,t,p.moving);if(p.cop)copCap(q.x,q.y,q.ang,p.qrt);
  if(p.mode==='fight'){G.save();G.translate(q.x,q.y);G.rotate(q.ang);
   if(p.wpn)npcGun(p.wpn);else if(carries(p)){gr(22,-3,22,7,'#202124');gr(22,-3,22,2,'#4a4e55')}                                   // the Glock nobody knew about
   else if(now-(p.punchAt||0)<200)gd(40,10,6,'#a96f48');                                               // a fist coming at you
   G.restore();gd(q.x,q.y-46,5,p.ally?'#4fc3f7':p.foe?(p.side==='you'?'#4fc3f7':'#ffb020'):'#ff4030')}}                // red: after you. blue: on your side. orange: fighting your helper
 for(const s of SHOTS){const a=1-(now-s.at)/600;
  if(s.kind==='tracer'){if(now-s.at>140)continue;gl([[s.x0,s.y0],[s.x1,s.y1]],`rgba(255,230,150,${a})`,3);gd(s.x0,s.y0,10,`rgba(255,200,80,${a})`)}
  else if(s.kind==='blood')gd(s.x0,s.y0,14*(2-a),`rgba(170,20,20,${a*.7})`);
  else{G.save();G.globalAlpha=a;gd(s.x0,s.y0-30,18*(2-a),'rgba(255,240,200,.6)');gt('POW',s.x0,s.y0-22,20,'#fff4d6');G.restore()}}
 const pt=pickTarget();if(pt){const q=pt[1];gr(q.x-90,q.y-78,180,30,'rgba(0,0,0,.6)');gt(K('E')+': PICKPOCKET',q.x,q.y-56,16,'#f1d58a')}}
function combatHud(){const a=(performance.now()-koAt)/1000;if(a>3)return;
 rect(0,0,W,H,`rgba(0,0,0,${a<.3?a/.3*.85:a>2.4?(3-a)/.6*.85:.85})`);if(a<2.6)label('KNOCKED OUT',640,370,64,'#ff5a3c')}
// ---------- pickpocketing: an extremely hard skill check ----------
// GREEN: you get the money and nobody notices. YELLOW: you get it, but he felt it and fights you. RED: nothing, and he fights you.
const PICK_STREET={green:.022,yellow:.075,speed:2.4},PICK_TRAIN={green:.075,yellow:.12,speed:1.5};   // zone widths (fractions of the bar) and sweeps per second
const onTrain=()=>area==='station'&&save.station==='train';
let PICK=PICK_STREET;   // in a packed train everyone is pressed together and swaying: much easier
function pickTarget(){if(area==='house'||driving||paused||call.phase!=='done'||inChapter()||auto||salimCut||holdStill())return null;let best=null,bd=75;
 for(const [p,q] of crowd()){if(p.mode||p.picked)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<bd){bd=d;best=[p,q]}}return best}
function openPick(t){PICK=onTrain()?PICK_TRAIN:PICK_STREET;pauseGame();page='pick';pocket={p:t[0],q:t[1],t0:performance.now(),c:.15+Math.random()*.7}}
const pickPos=()=>{const q=((performance.now()-pocket.t0)/1000*PICK.speed)%2;return q<1?q:2-q};
function pickCash(q){if(onTrain())return 60+Math.floor(Math.random()*340);if(area==='station')return 40+Math.floor(Math.random()*260);if(inMainland(q.x,q.y)&&inPoly(APPA,q.x,q.y))return 300+Math.floor(Math.random()*1200);return inGovandi(q.x,q.y)?80+Math.floor(Math.random()*520):20+Math.floor(Math.random()*180)}
function pickGo(){const d=Math.abs(pickPos()-pocket.c),{p,q}=pocket;pocket=null;page='main';resumeGame();p.picked=true;
 const zone=d<=PICK.green/2?'green':d<=PICK.green/2+PICK.yellow?'yellow':'red';
 if(zone!=='red'){const cash=pickCash(q);save.money+=cash;writeSave();think(zone==='green'?`Got ₹${cash}. Didn't feel a thing.`:`Got ₹${cash}... but he felt it!`,3000)}
 else think('He caught my hand!',2600);
 if(zone!=='green')react(p,q)}
function pickKey(k){if([' ','enter','e','f'].includes(k))pickGo();else if(['escape','p','q'].includes(k)){pocket=null;page='main';resumeGame()}}
function pickTap(px,py){if(leaveAt(px,py))pickKey('escape');else pickGo()}
// both skill checks: how to stop the marker, and a way out that a finger can use too
const checkHow=()=>`${joyOn()&&!usingPad?'Tap':'Press '+(usingPad?'✕':'SPACE (or tap)')} in the green.`;
const leaveAt=(px,py)=>Math.abs(px-640)<150&&py>428&&py<498;
function leaveDraw(what){if(joyOn()&&!usingPad){rect(640-130,434,260,46,'#3a2c18');x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(640-130,434,260,46)}label(joyOn()&&!usingPad?what:(usingPad?'◯':'ESC')+': '+what,640,joyOn()&&!usingPad?464:465,joyOn()&&!usingPad?20:16,'#e8dcc0')}
function pickScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,190,1120,300);
 label(PICK===PICK_TRAIN?'PICKPOCKET · PACKED TRAIN':'PICKPOCKET',640,255,40,'#d8c98f');label(checkHow()+' Yellow: he notices. Red: he catches you.',640,292,19,'#e8dcc0');
 const bx=240,bw=800,by=380,g=PICK.green,y=PICK.yellow;rect(bx,by-30,bw,60,'#a8281f');
 rect(bx+(pocket.c-g/2-y)*bw,by-30,(g+y*2)*bw,60,'#e8b820');rect(bx+(pocket.c-g/2)*bw,by-30,g*bw,60,'#3fae5a');
 rect(bx+pickPos()*bw-5,by-46,10,92,'#fff4d6');leaveDraw('LEAVE HIM')}

// ---------- getting your health back: slowly, once nobody is after you ----------
// In combat means: someone here is fighting you, you were hit in the last 8 seconds, or you attacked in the last 5.
// Food poisoning and the like still have to wear off first.
const REGEN={wait:8000,attackWait:5000,perSec:2};
let hurtAt=-1e9;
const inCombat=()=>{const now=performance.now();return now-hurtAt<REGEN.wait||now-Math.max(shotAt,swingAt)<REGEN.attackWait||[...MOB].some(p=>p.mode==='fight'&&!p.foe&&p.zone===zoneKey())};
function regenTick(dt){if(hp>=maxHp()||inCombat()||FX.some(f=>f.hpPerSec<0))return;heal(REGEN.perSec*dt)}
