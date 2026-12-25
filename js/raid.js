// The raid on Moti Tapu. Once the crew has paid you for the bank job (js/heist.js), the coast police follow the gold out
// to the island: a police launch ties up beside the jetty and armed police come ashore in three waves (21 in all): up the
// jetty first, then over the beaches on either side as well.
// The whole island fights with you: the guards (Shankar, Ballu, Raju) with sawn-offs, the crew (Bunty, Kaka, Pappu and
// Tiger) with machine pistols and hand grenades. Your side goes down but always gets back up; the police do not.
// You can only hurt the police: your bullets pass through your own side, your blasts miss them (js/combat.js,
// js/explosions.js), and the crew's grenades only hurt the police (and never you). While the police are here you can
// throw explosives on the island too (js/bombs.js), and the boat to Worli waits until it is over.
// Knocked out: you wake up at home and the police try again half a minute later. Win: save.heist.raid, and they never
// come back. The fight lives in MOB (js/combat.js) with an ai of its own for each side: allyAI and copAI below.
const RAID_WAVES=[7,7,7],RAID_GAP=25000;   // police per wave, and the time between waves (sooner if a wave is wiped out)
const RAID_LAND=[['jetty'],['jetty','west'],['jetty','east']];   // where each wave comes ashore: the jetty, then the beaches either side too
const RAID_W={sawnoff:{range:290,cd:1050,spd:215},smg:{range:520,cd:110,spd:205}};   // how close they want to be, ms between shots, speed
let RAID=null,raidWait=0,raidRetry=0;   // RAID: {phase:'boat'|'fight'|'won'|'done', at, wave, waveAt, cops, allies, boat, say}
const raidOn=()=>!!RAID&&(RAID.phase==='boat'||RAID.phase==='fight');
const raidLeft=()=>RAID?RAID_WAVES.slice(RAID.wave).reduce((a,b)=>a+b,0)+RAID.cops.filter(c=>c.mode!=='down').length:0;
function raidSay(who,text){if(RAID)RAID.say={who,text,at:performance.now()}}
const RAID_POSTS=[[-320,-170],[320,-170],[-170,-300],[170,-300],[-440,-320],[0,-430],[400,-190]].map(([a,b])=>[ISL.mid+a,ISL.wall.y+ISL.wall.h+b]);   // where your side waits: round the gate, inside the wall

function raidStart(now){const I=ISL,J=I.jetty;if(RAID)raidClear();
 RAID={phase:'boat',at:now,wave:0,waveAt:0,lastWave:0,cops:[],allies:[],boat:{x:J.x+J.w+115,y:I.end-290,l:520,w:170},say:null};
 for(const p of I.crew)p.out=1;isl.out=true;   // they leave their spots (js/island.js stops drawing them there)
 const free=(x0,y0)=>freeSpot(x0,y0,(a,b)=>islandBlocked(a,b));
 const add=(look,name,wpn,home,src)=>{const s=free(home.x,home.y),i=RAID.allies.length,post=free(...RAID_POSTS[i]);
  const p={shirt:look.shirt,hair:look.hair,v:62,ph:Math.random()*1e4,name,wpn,nades:wpn==='smg',ally:1,side:'you',gun:true,hp:150,home:s,post,src,ai:allyAI,
   hitAt:0,nadeAt:now+14000+Math.random()*8000,pos:{x:s.x,y:s.y,ang:0},zone:'island',mode:'fight',foe:null,calmAt:Infinity,contactAt:now};
  MOB.add(p);RAID.allies.push(p)};
 add(BUNTY_LOOK,'BUNTY','smg',isl.b?{x:isl.b.x,y:isl.b.y}:I.table0,'bunty');
 ['KAKA','PAPPU','TIGER'].forEach((n,i)=>add(I.crew[i],n,'smg',I.crew[i],I.crew[i]));
 ['SHANKAR','BALLU','RAJU'].forEach((n,i)=>{const c=I.crew[3+i];add(c,n,'sawnoff',c.up?{x:I.tower.x+70,y:I.tower.y+I.tower.h+60}:c,c)});   // the one up the watchtower climbs down
 raidSay('BUNTY','Boat coming in... COAST POLICE! They followed the gold! Everybody, guns!');think('Police boat at the jetty!',2600)}
function landing(k,i){const I=ISL,J=I.jetty;if(k==='jetty')return{x:J.x+J.w/2+(i%2?28:-28),y:I.end-120-Math.floor(i/2)*80};   // off the launch and up the jetty, two by two
 const [sx,sy]=I.sand[k==='west'?22:2],q={x:I.c.x+(sx-I.c.x)*.9+(i%3-1)*60,y:I.c.y+(sy-I.c.y)*.9+Math.floor(i/3)*70};   // wading in at the edge of the beach
 return freeSpot(q.x,q.y,(a,b)=>islandBlocked(a,b))}
function spawnWave(now){const n=RAID_WAVES[RAID.wave],land=RAID_LAND[RAID.wave];RAID.wave++;RAID.lastWave=now;RAID.waveAt=now+RAID_GAP;
 for(let i=0;i<n;i++){const k=land[i%land.length],{x:x0,y:y0}=landing(k,Math.floor(i/land.length));
  const p={...COP_LOOK,ph:Math.random()*1e4,cop:1,raidCop:1,gun:true,hp:130,spd:205,cd:1100+Math.random()*400,ai:copAI,hitAt:now+600+Math.random()*900,
   pos:{x:x0,y:y0,ang:-Math.PI/2},x:x0,y:y0,zone:'island',mode:'fight',foe:null,calmAt:Infinity,contactAt:now};
  MOB.add(p);RAID.cops.push(p)}
 if(RAID.wave===1)raidSay('INSPECTOR','Coast police! Nobody move! We know the gold is on this island!');
 else raidSay('BUNTY',RAID.wave===2?'More of them! On the west beach too! Watch the left!':'Last of them! The east beach! Finish it!')}
function raidWon(now){RAID.phase='won';RAID.wonAt=now;for(const c of RAID.cops)c.upAt=Infinity;   // the ones knocked out stay down
 heistSet({raid:1});save.ch1Finished=1;saveGame();raidSay('BUNTY','That is how we do it on Moti Tapu! Nobody takes our gold!');
 setTimeout(()=>think('They will think twice before coming out here again.',3600),1600)}
function raidClear(){if(!RAID)return;for(const p of [...RAID.cops,...RAID.allies])MOB.delete(p);for(const p of ISL.crew)p.out=0;isl.out=false;RAID=null}
function raidLost(){raidClear();raidRetry=performance.now()+30000;atYourHouse();
 setTimeout(()=>think('Woke up at home. The crew pushed them back to their boat... they will try again.',3800),2700)}
function raidCalm(){if(!raidOn())return false;const now=performance.now();for(const c of RAID.cops)MOB.delete(c);RAID.cops=[];RAID.wave=RAID_WAVES.length;if(RAID.phase==='boat')RAID.phase='fight';raidWon(now);return true}   // the cheats' "call off the police"
{const k0=knockedOut;knockedOut=function(){const r=area==='island'&&raidOn();k0();if(r)raidLost()}}

// ---------- the fighting ----------
function routeTo(p,T,spd,dt){const Wl=ISL.wall,gx=ISL.mid,gy=Wl.y+Wl.h,inW=q=>inside(q.x,q.y,Wl);let to=T;   // through the gate when the wall is in between
 if(inW(p.pos)!==inW(T)){const near=Math.abs(p.pos.x-gx)<110;to=inW(p.pos)?(near&&p.pos.y>gy-200?{x:gx,y:gy+160}:{x:gx,y:gy-150}):(near&&p.pos.y<gy+200?{x:gx,y:gy-160}:{x:gx,y:gy+150})}
 const was={x:p.pos.x,y:p.pos.y};stepTo(p,to.x,to.y,spd,dt);
 if(Math.hypot(p.pos.x-was.x,p.pos.y-was.y)<spd*dt*.2){const d=Math.hypot(to.x-p.pos.x,to.y-p.pos.y)||1,s=p.ph%2<1?1:-1;stepTo(p,p.pos.x-(to.y-p.pos.y)/d*60*s,p.pos.y+(to.x-p.pos.x)/d*60*s,spd,dt)}}   // stuck on something: round it
function spaceOut(p,list){for(const q of list){if(q===p||q.mode==='down'||!MOB.has(q))continue;const dx=p.pos.x-q.pos.x,dy=p.pos.y-q.pos.y,d=Math.hypot(dx,dy);   // nobody stands on anybody
 if(d<52){const k=(52-d)*.5/(d||1),nx=p.pos.x+(d?dx:Math.random()-.5)*k,ny=p.pos.y+(d?dy:Math.random()-.5)*k;if(!blocked(nx,ny)){p.pos.x=nx;p.pos.y=ny}}}}
function fireAt(p,T,n,chance,spread){const now=performance.now(),d=Math.hypot(T.x-p.pos.x,T.y-p.pos.y),mx=p.pos.x+Math.cos(p.pos.ang)*40,my=p.pos.y+Math.sin(p.pos.ang)*40;let hits=0;
 for(let i=0;i<n;i++){const miss=Math.random()>chance,a=p.pos.ang+(miss?(Math.random()-.5)*spread:(Math.random()-.5)*.05),L=miss?d+260:d;
  SHOTS.push({x0:mx,y0:my,x1:p.pos.x+Math.cos(a)*L,y1:p.pos.y+Math.sin(a)*L,at:now,kind:'tracer'});if(!miss)hits++}
 p.firedAt=now;return hits}
function raidHurt(q,dmg){if(!q||q.mode==='down'||!dmg)return;const now=performance.now();q.hp-=dmg;SHOTS.push({x0:q.pos.x,y0:q.pos.y,at:now,kind:'blood'});
 if(q.hp>0)return;q.mode='down';q.fellAt=now;q.pos.ang=Math.random()*7;
 if(q.ally){q.dead=false;q.upAt=now+9000;q.wasDown=1;if(now-(RAID.downSaid||0)>7000){RAID.downSaid=now;raidSay(q.name,'I am hit! Keep shooting!')}}   // your side always gets back up
 else{q.dead=true;q.upAt=Infinity}}
function crewNade(p,T){const tx=T.x+(Math.random()-.5)*90,ty=T.y+(Math.random()-.5)*90,a=Math.atan2(ty-p.pos.y,tx-p.pos.x),fly=250+Math.hypot(tx-p.pos.x,ty-p.pos.y)*.8;
 THROWN.push({id:'grenade',x0:p.pos.x+Math.cos(a)*30,y0:p.pos.y+Math.sin(a)*30,x:tx,y:ty,age:0,fly,h:40+fly*.18,spin:Math.random()*7,zone:'island',crew:1});p.firedAt=performance.now();p.pos.ang=a;
 if(Math.random()<.6)raidSay(p.name,['GRENADE!','Catch this!','Fire in the hole!','Eat this, inspector!'][Math.floor(Math.random()*4)])}
function allyAI(p,dt,now){const R0=RAID;if(!R0)return;const W=RAID_W[p.wpn];if(p.wasDown){p.wasDown=0;p.hp=120}spaceOut(p,R0.allies);
 if(R0.phase==='fight'&&now>(p.pickAt||0)){p.pickAt=now+1200;let best=null,bd=1e9;   // the nearest policeman still standing
  for(const c of R0.cops){if(c.mode==='down'||!MOB.has(c))continue;const d=Math.hypot(c.pos.x-p.pos.x,c.pos.y-p.pos.y);if(d<bd){bd=d;best=c}}p.foe=best&&bd<far3(1800)?best:null}
 if(p.foe&&(p.foe.mode==='down'||R0.phase!=='fight')){p.foe=null;p.pickAt=0}
 if(!p.foe){const s=R0.phase==='won'?p.home:p.post,d=Math.hypot(s.x-p.pos.x,s.y-p.pos.y);   // waiting at the gate, or (it's over) going home
  if(d>24)routeTo(p,s,R0.phase==='won'?150:W.spd,dt);else if(R0.phase==='won'){MOB.delete(p);if(p.src==='bunty')isl.out=false;else p.src.out=0}
  else p.pos.ang=Math.atan2(ISL.end-p.pos.y,ISL.mid-p.pos.x);return}
 const f=p.foe,T=f.pos,d=Math.hypot(T.x-p.pos.x,T.y-p.pos.y),see=d<far3(780)&&clearLine(p.pos.x,p.pos.y,T.x,T.y);
 if(!see||d>far3(W.range)){routeTo(p,T,W.spd,dt);return}
 if(p.wpn==='smg'&&d<210){stepTo(p,p.pos.x-(T.x-p.pos.x)/d*60,p.pos.y-(T.y-p.pos.y)/d*60,W.spd*.6,dt)}   // too close for comfort: backs off
 p.pos.ang=Math.atan2(T.y-p.pos.y,T.x-p.pos.x);
 if(p.nades&&now>p.nadeAt&&d>280&&d<far3(680)){p.nadeAt=now+18000+Math.random()*9000;crewNade(p,T);return}
 if(now-p.hitAt<W.cd)return;p.hitAt=now;
 if(p.wpn==='smg'){p.burst=(p.burst||0)+1;if(p.burst>=6){p.burst=0;p.hitAt=now+1000}raidHurt(f,8*fireAt(p,T,1,.3,.45))}   // bursts of six: they help, the fight is still yours
 else raidHurt(f,10*fireAt(p,T,5,cl(1.05-d/far3(300)),.5))}   // a sawn-off: five pellets, nasty up close
function copAI(p,dt,now){const R0=RAID;if(!R0)return;spaceOut(p,R0.cops);
 if(now>(p.pickAt||0)){p.pickAt=now+1800+Math.random()*1200;let best=null,bd=1e9;   // you, or whoever of your side is nearest
  for(const a of R0.allies){if(a.mode==='down'||!MOB.has(a))continue;const d=Math.hypot(a.pos.x-p.pos.x,a.pos.y-p.pos.y);if(d<bd){bd=d;best=a}}
  const dp=Math.hypot(P.x-p.pos.x,P.y-p.pos.y);p.foe=!best||dp<bd*1.3||dp<1100&&Math.random()<.35?null:best}
 if(p.foe&&(p.foe.mode==='down'||!MOB.has(p.foe)))p.foe=null;
 const T=p.foe?p.foe.pos:P,d=Math.hypot(T.x-p.pos.x,T.y-p.pos.y),see=d<far3(720)&&clearLine(p.pos.x,p.pos.y,T.x,T.y);
 if(!see||d>far3(380)){routeTo(p,T,p.spd,dt);return}
 p.pos.ang=Math.atan2(T.y-p.pos.y,T.x-p.pos.x);if(now-p.hitAt<p.cd)return;p.hitAt=now;
 const k=fireAt(p,T,1,p.foe?.5:.45,.45);if(!k)return;if(p.foe)raidHurt(p.foe,18);else if(koAt<now-2500){p.contactAt=now;hurtPlayer(6);SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}}

// ---------- every frame ----------
function raidTick(now){
 if(!RAID){const ok=area==='island'&&heistStage()>=2&&!(save.heist||{}).raid&&!salimCut&&!voyage&&!doorFade&&!inChapter()&&koAt<now-4000&&now>raidRetry;
  if(!ok){raidWait=0;return}if(!raidWait)raidWait=now+12000;else if(now>raidWait){raidWait=0;raidStart(now)}return}   // a little while after the payout
 if(area!=='island'){if(RAID.phase==='won'||RAID.phase==='done')raidClear();return}   // inside somewhere mid-fight: it all waits for you
 const R0=RAID;
 if(R0.phase==='boat'&&now-R0.at>6500){R0.phase='fight';spawnWave(now)}
 else if(R0.phase==='fight'){const up=R0.cops.filter(c=>c.mode!=='down').length;
  if(R0.wave<RAID_WAVES.length){if(now>R0.waveAt||!up&&now>R0.lastWave+4000)spawnWave(now)}else if(!up)raidWon(now)}
 else if(R0.phase==='won'&&(R0.allies.every(a=>!MOB.has(a))||now-R0.wonAt>35000)){for(const a of R0.allies)MOB.delete(a);for(const p of ISL.crew)p.out=0;isl.out=false;R0.phase='done'}}
// Chapter 1 is finished the moment the story raid is won (save.ch1Finished); the cutscene (save.ch1Done once seen,
// js/chapter.js) plays a few seconds later on the island. A save that beat the raid before the cutscene existed gets it once,
// a few seconds into the game, wherever you are on foot.
if((save.heist||{}).raid&&!save.ch1Finished){save.ch1Finished=1;writeSave()}
let chEndWait=0;
function chEndCheck(now){
 if(chEnd||!save.ch1Finished||save.ch1Done){chEndWait=0;return}
 const won=RAID&&(RAID.phase==='won'||RAID.phase==='done');
 const ok=!doorFade&&!salimCut&&!voyage&&!driving&&call.phase==='done'&&koAt<now-4000&&!(typeof HR!=='undefined'&&HR&&HR.on)&&!GF&&!AQG&&!BBG&&!(typeof WS!=='undefined'&&WS.stars)&&
  (won?area==='island'&&now-RAID.wonAt>5200:!RAID&&['island','motihome','dharavi'].includes(area));
 if(!ok){chEndWait=0;return}if(!won){if(!chEndWait){chEndWait=now+3000;return}if(now<chEndWait)return}
 chEnd={at:now};chEndWait=0;held.clear();target=null}
{const r0=resumeGame;resumeGame=function(){if(paused){const g=performance.now()-paused;if(chEnd)chEnd.at+=g;if(ch2Ban)ch2Ban.at+=g}r0()}}   // the cutscene clock stops while paused
(function raidLoop(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){raidTick(now);chEndCheck(now)}requestAnimationFrame(raidLoop)})(performance.now());

// ---------- drawing ----------
function npcGun(w){if(V3.recording)return;   // drawn in the hand, facing +x (drawMob in js/combat.js)
 if(w==='sawnoff'){gr(12,-6,22,11,'#6b4a2a');gr(32,-6,28,5,'#2a2c30');gr(32,0,28,5,'#34373c')}   // a wooden grip and two short barrels
 else{gr(16,-5,28,10,'#1c1d20');gr(42,-2,12,4,'#2a2c30');gr(22,4,7,13,'#141516')}}            // a compact machine pistol, the magazine underneath
function launchDraw(wt){if(V3.recording)return V3.live.launch(wt);const b=RAID.boat,now=performance.now(),u=cl((now-RAID.at)/6000),e=1-Math.pow(1-u,3),l=b.l,w=b.w;   // the coast police launch, in from the open sea
 G.save();G.translate(b.x,b.y+(1-e)*1700+Math.sin(wt*1.6)*4);G.rotate(-Math.PI/2+Math.sin(wt*1.1)*.015);
 if(u<1){G.globalAlpha=.55*(1-u*.5);for(const s of [-1,1])gl([[-l/2,s*w*.3],[-l/2-140-520*(1-u),s*(w*.3+60+260*(1-u))]],'#e8f4f8',16,'round');G.globalAlpha=1}   // the wake
 ge(14,18,l*.52,w*.56,0,'rgba(0,0,0,.25)');
 gp([[-l/2,-w/2],[l*.28,-w/2],[l/2,0],[l*.28,w/2],[-l/2,w/2]],'#f2f2ee');   // the hull, a blue band down each side
 for(const s of [-1,1])gr(-l/2,s<0?-w/2:w/2-14,l*.78,14,'#1d4fa8');
 gp([[-l/2+16,-w/2+18],[l*.24,-w/2+18],[l*.42,0],[l*.24,w/2-18],[-l/2+16,w/2-18]],'#c9ccd0');   // the deck
 gr(-l*.18,-w*.3,l*.3,w*.6,'#e8e8e4');gr(l*.07,-w*.26,l*.05,w*.52,'#2a3540');   // the wheelhouse and its windscreen
 const on=Math.floor(now/160)%2;gr(-l*.1,-w*.22,24,w*.44,'#202124');gr(-l*.1+3,-w*.2,18,w*.2,on?'#ff2a1a':'#5a1010');gr(-l*.1+3,0,18,w*.2,on?'#1a3a6a':'#2a7aff');   // the light bar
 if(RAID.phase==='boat'||RAID.phase==='fight'){G.globalAlpha=.3;gd(-l*.1+12,on?-w*.12:w*.12,120,on?'#ff3020':'#3080ff');G.globalAlpha=1}
 G.save();G.translate(-l*.34,0);G.rotate(Math.PI/2);gt('POLICE',0,8,24,'#1d4fa8','center',w*.8);G.restore();
 G.restore()}
{const d0=drawIslandOver;drawIslandOver=function(wt){d0(wt);if(RAID)launchDraw(wt);drawBlasts(wt)}}   // explosions on the island (js/explosions.js)
function raidHud(){if(area!=='island'||!RAID)return;const now=performance.now(),s=RAID.say;
 if(s&&now-s.at<3200){const age=now-s.at;x.save();x.globalAlpha=cl(Math.min(age/120,(3200-age)/300));x.font='bold 24px system-ui,sans-serif';   // whoever is shouting
  const who=s.who+':',cop=s.who==='INSPECTOR',tt=x.measureText(s.text).width;x.font='bold 18px system-ui,sans-serif';const ww=x.measureText(who).width,tw=tt+ww+56;x.translate(640,140);
  rect(-tw/2,-30,tw,58,'rgba(10,8,6,.85)');x.strokeStyle=cop?'#ff6a4a':'#7fc8f0';x.lineWidth=2;x.strokeRect(-tw/2,-30,tw,58);
  label(who,-tw/2+20,7,18,cop?'#ff8a6a':'#7fc8f0','left');label(s.text,-tw/2+20+ww+16,8,24,'#fff4d6','left');x.restore()}
 if(!raidOn())return;const k=.5+.5*Math.sin(now/140),col=Math.floor(now/300)%2?`rgba(40,110,255,${.1+.12*k})`:`rgba(255,40,30,${.1+.12*k})`,e=12;
 rect(0,0,W,e,col);rect(0,H-e,W,e,col);rect(0,0,e,H,col);rect(W-e,0,e,H,col);   // the edges flash red and blue
 const pw=400,ph=92,px=GAP,py=hudY(ph),up=RAID.allies.filter(a=>a.mode!=='down').length;   // bottom left, where the heist panel goes
 rect(px,py,pw,ph,'rgba(10,8,6,.85)');x.strokeStyle='#4f7fc8';x.lineWidth=2;x.strokeRect(px,py,pw,ph);
 label('COAST POLICE',px+16,py+34,13,'#8fa8d8','left');label(RAID.phase==='boat'?'LANDING':`${raidLeft()} LEFT`,px+130,py+35,20,'#ff8a6a','left');
 label(`WAVE ${Math.max(1,RAID.wave)}/${RAID_WAVES.length}`,px+pw-16,py+35,15,'#e8dcc0','right');rect(px+16,py+50,pw-32,1,'rgba(79,127,200,.35)');
 label('YOUR CREW',px+16,py+77,13,'#8fa8d8','left');label(`${up}/${RAID.allies.length} STANDING`,px+130,py+78,17,'#7fc8f0','left');
 RAID.allies.forEach((a,i)=>gdS(px+pw-22-i*16,py+72,6,a.mode==='down'?'#5a4a40':'#4fc3f7'))}   // one dot each: grey while they're down
const gdS=(a,b,r,col)=>{x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=col;x.fill()};   // a dot on the screen
{const c0=combatHud;combatHud=function(){raidHud();c0()}}   // under the knocked-out screen
{const g0=goalText;goalText=function(){if(area==='island'&&raidOn())return `GOAL: DEFEND MOTI TAPU · ${raidLeft()} COAST POLICE LEFT`;const g=g0();return g==='COMING SOON'&&save.ch1Finished?'CHAPTER 1 COMPLETE':g}}   // the goal under the place name (js/phone.js)
