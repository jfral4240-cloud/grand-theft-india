// Fights, guns and pickpocketing. Click (or tap) to shoot or punch where you aim; F punches or swings straight ahead.
// Anyone you hit fights back. Some people secretly carry a Glock: it only shows once they pull it on you.
// People pulled out of their routine (fighting, knocked down, walking back) live in MOB with their own position.
const MOB=new Set(),SHOTS=[];          // SHOTS: tracers and hit flashes {x0,y0,x1,y1,at,kind}
let koAt=-1e9,pocket=null;             // pocket: the pickpocket skill check while it is open
const DMG={fists:15,lathi:25,knife:40,rod:30,rodBent:25,glock19:55};
const nowS=()=>(paused||performance.now())/1000;
const solidAt=(a,b)=>area==='dharavi'?worldBlocked(a,b,3):area==='station'?stationBlocked(a,b,3):false;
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
function provoke(p,at){if(!p.mode){p.pos={...at};p.zone=zoneKey();MOB.add(p)}p.mode='fight';p.calmAt=performance.now()+30000;p.hitAt=p.hitAt||0}
// ---------- the player hits people ----------
function hitPerson(p,at,dmg,shot){
 if(p.mode==='down')return;p.hp=(p.hp??100)-dmg;SHOTS.push({x0:at.x,y0:at.y,at:performance.now(),kind:shot?'blood':'pow'});
 if(p.hp<=0){if(!p.mode){p.pos={...at};p.zone=zoneKey();MOB.add(p)}p.mode='down';p.dead=shot;p.fellAt=performance.now();p.upAt=shot?Infinity:performance.now()+15000;p.pos.ang=Math.random()*7;return}
 provoke(p,at)}
function attackAt(px,py){   // a click or tap: aim there, then shoot or punch
 if(area==='house'||paused||call.phase==='talk'||inChapter()||doorFade||auto)return;
 dir=Math.atan2(py-room().y-P.y,px-room().x-P.x);attack()}
let shotAt=-1e9;
function attack(){
 if(area==='house'||paused||call.phase==='talk'||inChapter()||doorFade||koAt>performance.now()-2500)return;
 const id=equipped(),now=performance.now();
 if(id==='glock19'){if(now-shotAt<280)return;shotAt=now;   // one shot along where you aim
  const cx=Math.cos(dir),cy=Math.sin(dir),x0=P.x+cx*40,y0=P.y+cy*40,list=crowd();let end=1100,hit=null;
  for(let d=0;d<1100;d+=10){const a=x0+cx*d,b=y0+cy*d;if(solidAt(a,b)){end=d;break}
   const h=list.find(([p,q])=>p.mode!=='down'&&Math.hypot(q.x-a,q.y-b)<24);if(h){end=d;hit=h;break}}
  SHOTS.push({x0,y0,x1:x0+cx*end,y1:y0+cy*end,at:now,kind:'tracer'});
  if(hit)hitPerson(hit[0],hit[1],DMG.glock19,true);
  for(const [p,q] of list)if(p!==(hit&&hit[0])&&!p.mode&&Math.hypot(q.x-P.x,q.y-P.y)<500&&carries(p))provoke(p,q);   // anyone carrying hears it and joins in
  return}
 if(now-swingAt<350)return;
 swing();   // punch, or swing what you hold (melee weapons can break)
 const reach=id==='fists'?72:id==='knife'?78:id==='lathi'?110:95;let best=null,bd=1e9;
 for(const [p,q] of crowd()){if(p.mode==='down')continue;const d=Math.hypot(q.x-P.x,q.y-P.y),off=Math.abs(Math.atan2(Math.sin(Math.atan2(q.y-P.y,q.x-P.x)-dir),Math.cos(Math.atan2(q.y-P.y,q.x-P.x)-dir)));
  if(d<reach+24&&off<1&&d<bd){best=[p,q];bd=d}}
 if(best)hitPerson(best[0],best[1],DMG[id]??15,false)}
// ---------- people hit back ----------
function hurtPlayer(n){if(koAt>performance.now()-2500)return;hurtAt=performance.now();hp=Math.max(0,hp-n*fxMul('dmg'));save.hp=Math.round(hp);hpShownAt=performance.now();if(hp<=0)knockedOut()}
function knockedOut(){koAt=performance.now();const lost=Math.floor((save.money||0)/2);save.money-=lost;hp=50;save.hp=50;
 for(const p of MOB)if(p.mode==='fight')p.mode='back';
 if(area==='dharavi'){Object.assign(P,OUTSIDE);follow(true)}else if(area==='station'){const s=stationOf();P.x=s.spawn.x;P.y=s.spawn.y;followStation(true)}
 held.clear();writeSave();setTimeout(()=>think(lost?`Woke up outside. Someone took ₹${lost} off me.`:'Woke up outside. Everything hurts.',3600),2600)}
function stepTo(p,tx,ty,speed,dt){const dx=tx-p.pos.x,dy=ty-p.pos.y,d=Math.hypot(dx,dy);if(d<1)return d;p.pos.ang=Math.atan2(dy,dx);
 const s=Math.min(d,speed*dt),a=p.pos.x+dx/d*s,b=p.pos.y+dy/d*s;if(!blocked(a,p.pos.y))p.pos.x=a;if(!blocked(p.pos.x,b))p.pos.y=b;p.moving=1;return d}
function combatTick(){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(combatTick.at||now))/1000);combatTick.at=now;if(!dt)return;
 const t=now/1000,busy=call.phase==='talk'||inChapter()||doorFade;
 for(const p of MOB){if(p.zone!==zoneKey())continue;p.moving=0;
  if(p.mode==='down'){if(now>p.upAt){p.hp=40;p.mode='fight';p.calmAt=now+30000}continue}
  if(p.mode==='back'){const h=routinePos(p,t);if(stepTo(p,h.x,h.y,150,dt)<20){p.mode=null;MOB.delete(p)}continue}
  const d=Math.hypot(P.x-p.pos.x,P.y-p.pos.y);
  if(d>1500||now>p.calmAt){p.mode='back';continue}
  p.pos.ang=Math.atan2(P.y-p.pos.y,P.x-p.pos.x);if(busy)continue;
  if(carries(p)){   // pulls a Glock: keeps some distance and shoots
   if(d>380||!clearLine(p.pos.x,p.pos.y,P.x,P.y))stepTo(p,P.x,P.y,165,dt);
   else if(now-p.hitAt>1150){p.hitAt=now;const miss=Math.random()>.45,ang=p.pos.ang+(miss?(Math.random()-.5)*.5:0);
    SHOTS.push({x0:p.pos.x+Math.cos(ang)*36,y0:p.pos.y+Math.sin(ang)*36,x1:miss?p.pos.x+Math.cos(ang)*(d+300):P.x,y1:miss?p.pos.y+Math.sin(ang)*(d+300):P.y,at:now,kind:'tracer'});
    if(!miss){hurtPlayer(16);SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}}}
  else if(d>52)stepTo(p,P.x,P.y,175,dt);
  else if(now-p.hitAt>900){p.hitAt=now;p.punchAt=now;hurtPlayer(7);SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'pow'})}}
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
function drawMob(t){const now=performance.now();
 for(const p of MOB){if(p.zone!==zoneKey())continue;const q=p.pos,look={v:p.v||70,ph:p.ph||0,shirt:p.shirt,hair:p.hair||'#17110d',saree:p.saree,kid:p.kid};
  if(p.mode==='down'){lyingDown(q,look,p);continue}
  person(q.x,q.y,q.ang,look,t,p.moving);
  if(p.mode==='fight'){G.save();G.translate(q.x,q.y);G.rotate(q.ang);
   if(carries(p)){gr(22,-3,22,7,'#202124');gr(22,-3,22,2,'#4a4e55')}                                   // the Glock nobody knew about
   else if(now-(p.punchAt||0)<200)gd(40,10,6,'#a96f48');                                               // a fist coming at you
   G.restore();gd(q.x,q.y-46,5,'#ff4030')}}                                                            // a red dot over anyone after you
 for(const s of SHOTS){const a=1-(now-s.at)/600;
  if(s.kind==='tracer'){if(now-s.at>140)continue;gl([[s.x0,s.y0],[s.x1,s.y1]],`rgba(255,230,150,${a})`,3);gd(s.x0,s.y0,10,`rgba(255,200,80,${a})`)}
  else if(s.kind==='blood')gd(s.x0,s.y0,14*(2-a),`rgba(170,20,20,${a*.7})`);
  else{G.save();G.globalAlpha=a;gd(s.x0,s.y0-30,18*(2-a),'rgba(255,240,200,.6)');gt('POW',s.x0,s.y0-22,20,'#fff4d6');G.restore()}}
 const pt=pickTarget();if(pt){const q=pt[1];gr(q.x-90,q.y-78,180,30,'rgba(0,0,0,.6)');gt('E: PICKPOCKET',q.x,q.y-56,16,'#f1d58a')}}
function combatHud(){const a=(performance.now()-koAt)/1000;if(a>3)return;
 rect(0,0,W,H,`rgba(0,0,0,${a<.3?a/.3*.85:a>2.4?(3-a)/.6*.85:.85})`);if(a<2.6)label('KNOCKED OUT',640,370,64,'#ff5a3c')}
// ---------- pickpocketing: an extremely hard skill check ----------
// GREEN: you get the money and nobody notices. YELLOW: you get it, but he felt it and fights you. RED: nothing, and he fights you.
const PICK={green:.022,yellow:.075,speed:2.4};   // zone widths (fractions of the bar) and sweeps per second
function pickTarget(){if(area==='house'||paused||call.phase!=='done'||inChapter()||auto)return null;let best=null,bd=75;
 for(const [p,q] of crowd()){if(p.mode||p.picked)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<bd){bd=d;best=[p,q]}}return best}
function openPick(t){pauseGame();page='pick';pocket={p:t[0],q:t[1],t0:performance.now(),c:.15+Math.random()*.7}}
const pickPos=()=>{const q=((performance.now()-pocket.t0)/1000*PICK.speed)%2;return q<1?q:2-q};
function pickCash(q){if(area==='station')return 40+Math.floor(Math.random()*260);return inGovandi(q.x,q.y)?80+Math.floor(Math.random()*520):20+Math.floor(Math.random()*180)}
function pickGo(){const d=Math.abs(pickPos()-pocket.c),{p,q}=pocket;pocket=null;page='main';resumeGame();p.picked=true;
 const zone=d<=PICK.green/2?'green':d<=PICK.green/2+PICK.yellow?'yellow':'red';
 if(zone!=='red'){const cash=pickCash(q);save.money+=cash;writeSave();think(zone==='green'?`Got ₹${cash}. Didn't feel a thing.`:`Got ₹${cash}... but he felt it!`,3000)}
 else think('He caught my hand!',2600);
 if(zone!=='green')provoke(p,q)}
function pickKey(k){if([' ','enter','e','f'].includes(k))pickGo();else if(['escape','p','q'].includes(k)){pocket=null;page='main';resumeGame()}}
function pickScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,190,1120,300);
 label('PICKPOCKET',640,255,40,'#d8c98f');label('Press SPACE (or tap) in the green. Yellow: he notices. Red: he catches you.',640,292,19,'#e8dcc0');
 const bx=240,bw=800,by=380,g=PICK.green,y=PICK.yellow;rect(bx,by-30,bw,60,'#a8281f');
 rect(bx+(pocket.c-g/2-y)*bw,by-30,(g+y*2)*bw,60,'#e8b820');rect(bx+(pocket.c-g/2)*bw,by-30,g*bw,60,'#3fae5a');
 rect(bx+pickPos()*bw-5,by-46,10,92,'#fff4d6');label('ESC: LEAVE HIM',640,465,16,'#e8dcc0')}

// ---------- getting your health back: slowly, once nobody is after you ----------
// In combat means: someone here is fighting you, you were hit in the last 8 seconds, or you attacked in the last 5.
// Food poisoning and the like still have to wear off first.
const REGEN={wait:8000,attackWait:5000,perSec:2};
let hurtAt=-1e9;
const inCombat=()=>{const now=performance.now();return now-hurtAt<REGEN.wait||now-Math.max(shotAt,swingAt)<REGEN.attackWait||[...MOB].some(p=>p.mode==='fight'&&p.zone===zoneKey())};
function regenTick(dt){if(hp>=100||inCombat()||FX.some(f=>f.hpPerSec<0))return;heal(REGEN.perSec*dt)}
