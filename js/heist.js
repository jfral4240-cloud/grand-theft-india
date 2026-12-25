// THE BIG JOB: robbing the Grand Appa Bank (js/bank.js). Loaded after jobs.js.
// Once Bunty's three side jobs are done and you are back on Moti Tapu (save.jobs.back), the crew at the table has a plan.
// E by the table: Bunty, Kaka, Pappu and Tiger lay it out. Then:
//  1. Get a sticky bomb (Sharma Explosives, Appa Avenue) and a modded bike. The guards will not let you through the
//     doors without both: the bike parked by the bank (or ridden up to it), the bomb in your pocket.
//  2. Walk in. Go behind the counter, or hit anyone, and the alarm goes: ten armed guards come for you, and the police
//     come through the gates in waves.
//  3. Only a sticky bomb holds on the round steel vault door. Throw one at it, get clear, and it blows the door off.
//     Gold bars spill everywhere: walk over them to pick them up. ₹50,000 a bar.
//  4. Leave the bank with gold and every police car in the city comes after you: they ram you, shoot at you, and more
//     join the longer it lasts. Get to Worli Dock: the Jai Malhar is waiting, and takes you home to Moti Tapu.
//  5. The crew counts the gold and your share goes into BuckMe. Knocked out on the way: the police get the gold back,
//     the bank is put right, and you can try again.
// save.heist = {stage, pay, bars, total}: stage 0 not yet, 1 briefed (the job is on), 2 done. pay: bars still to be
// counted on the island (a reload during the boat trip keeps them). HR: the robbery in progress (never saved).
const HEIST={bar:50000,waveMs:14000,waveMax:6,copSpd:240};   // copSpd: the foot police run faster than anyone else in the city (165)
const HEIST_CAR={max:1950,acc:1250,turn:3.2,tough:90};   // faster than any modded ride (a modded bike tops out near 1,280)   // the police cars
let HR=null,heistSaid=0;
const heistStage=()=>(save.heist||{}).stage||0;
const heistSet=o=>{save.heist={...(save.heist||{}),...o};writeSave()};
const heistOpen=()=>!!save.padTour&&(!!jobs().back||cheats.roam);   // the big job comes after Bunty's three side jobs
const modBike=c=>!!c&&c.k==='bike'&&!!c.mod&&!c.wrecked&&!c.burnt;
const getaway=()=>modBike(driving)?driving:PARKED.find(c=>here(c)&&modBike(c)&&inside(c.x,c.y,BANK,1200))||null;
const sharmaShop=()=>{const a=MAIN&&MAIN.arms.find(a=>a.name==='SHARMA EXPLOSIVES');return a&&a.shop};
const vaultMid=()=>{const d=BANK.vaultDoor;return{x:d.x+d.w/2,y:d.y+d.h/2}};
const rupees=n=>'₹'+Math.round(n).toLocaleString('en-IN');
function heistThink(t,ms=2800){const now=performance.now();if(now-heistSaid<2500)return;heistSaid=now;think(t,ms)}

// ---------- the plan, at the table on Moti Tapu ----------
const BRIEF_LINES=[['BUNTY','Sit, sit. Everybody is here. Kaka, tell him.'],
 ['KAKA','The Grand Appa Bank. Sea View Road, Appa Heights. The oldest money in Mumbai, under a gold dome.'],
 ['KAKA','At the back, behind a round steel door, a strongroom stacked with gold bars. Fifty thousand rupees a bar, to my buyer.'],
 ['TIGER','Ten guards inside, every one of them armed. The moment anything starts, the alarm rings straight through to the police.'],
 ['PAPPU','That vault door has no lock to pick. A sticky bomb holds on to it and blows it clean off. Nothing else will even scratch it.'],
 ['PAPPU','Sharma Explosives is just up the road, on Appa Avenue. Buy a sticky bomb before you go. Buy two.'],
 ['KAKA','When the door goes, the gold goes everywhere. Pick up every bar you can off the floor. Every bar is fifty thousand.'],
 ['BUNTY','Then the hard part. Every police car in the city will be behind you. A car is too slow and too big for that.'],
 ['BUNTY','You need a modded bike. Find one, ride it to the bank and leave it by the gates. That is your way out.'],
 ['BUNTY','Outrun them all the way to Worli Dock. The Jai Malhar will be waiting with her engines running, and she brings you home.'],
 ['TIGER','Get knocked down and the police take the gold back. All of it.'],
 ['YOU','A sticky bomb, a modded bike, and a lot of nerve.'],
 ['BUNTY','The bank is on your map. Go when you are ready, bhai.']];
const AGAIN_LINES=()=>[['KAKA','The bank is still standing, and the gold is still in it.'],
 ['PAPPU',bombCount('sticky')?'You have a sticky bomb. Good. Throw it right at the vault door, then get back.':'And you still have no sticky bomb. Sharma Explosives, Appa Avenue.'],
 ['BUNTY','A modded bike by the gates, the gold in your pocket, and ride for Worli Dock. We will be waiting.']];
const DONE_LINES=()=>[['KAKA',`I still dream about it. ${(save.heist||{}).bars||0} bars of gold, on this table.`],['TIGER','Every channel in the city is still talking about it. Nobody knows it was us.'],['BUNTY','Lie low for a while, bhai. When the next big one comes, you will hear it here first.']];
const nearCrew=()=>area==='island'&&!(typeof raidOn==='function'&&raidOn())&&!salimCut&&!voyage&&!driving&&Math.hypot(P.x-(ISL.table.x+ISL.table.w/2),P.y-(ISL.table.y+ISL.table.h/2))<430;
function heistE(){if(!nearCrew()||!heistOpen()||(save.heist||{}).pay)return false;held.clear();target=null;const st=heistStage();
 salimCut={lines:st===0?BRIEF_LINES:st===1?AGAIN_LINES():DONE_LINES(),i:0,at:performance.now()+200,end:()=>{if(heistStage()===0){heistSet({stage:1});
  think(`The Grand Appa Bank. A sticky bomb from Sharma Explosives, and a modded bike.`,4200)}}};return true}

// ---------- the doors: the guards only let you in when you are ready ----------
function bankDoorCheck(){const B=BANK,h=B.hall,reach=driving?driving.l/2+10:R+6;
 if(P.x<B.doorGap.l-30||P.x>B.doorGap.r+30||P.y<h.y-reach-40||P.y>h.y+h.h)return;
 if(HR&&HR.on)return;
 const st=heistStage(),bike=getaway(),ok=st===1&&heistOpen()&&bike&&bombCount('sticky')>0;
 if(ok){if(inside(P.x,P.y,h,-20))heistStart();return}
 if(P.y>h.y-reach-6){P.y=h.y-reach-8;if(driving){driving.y=P.y;driving.v0=Math.min(0,driving.v0)}}   // a guard steps in front of you
 heistThink(st===2?'"We are closed, sir. Police orders." They are still counting what is missing.':st!==1||!heistOpen()?'"Members only, sir." The guard does not even look at me.':
  !bike?'Not yet. I need a modded bike parked by the gates, or I will never get away.':'Not without a sticky bomb. Sharma Explosives, up on Appa Avenue.',3000)}

// ---------- in the bank ----------
function heistStart(){HR={on:true,at:performance.now(),alarm:0,bars:0,cops:[],duds:[],stuck:null,chase:null,waveAt:0};
 think('In. Act normal... for about ten seconds.',2600)}
function soundAlarm(why){if(!HR||HR.alarm)return;const now=performance.now(),t=nowS();HR.alarm=now;HR.waveAt=now+7000;
 for(const g of BANK.guards)if(g.mode!=='down')provoke(g,g.mode?g.pos:posOf(g,t));
 for(const p of BANK.customers)if(!p.mode)flee(p,posOf(p,t));
 shake=Math.max(shake,8);think(why||'The alarm! Every guard in the bank is coming for me!',3000)}
function copWave(n){const B=BANK,now=performance.now();HR.cops=HR.cops.filter(p=>MOB.has(p));const alive=HR.cops.filter(p=>p.mode!=='down').length;
 for(let i=0;i<Math.min(n,HEIST.waveMax-alive);i++){const s=offscreenSpot([1400,-1400,1900,-1900,2500,-2500,3200,-3200].map(dx=>({x:B.cx+dx+(i%2)*90,y:B.y-260})));if(!s)break;   // up the road, out of sight, and they run in
  const p={...COP_LOOK,x:s.x,y:s.y,ph:Math.random()*1e4,cop:1,gun:true,dmgK:.35,cd:1500,hp:100,heistCop:1,spd:HEIST.copSpd};provoke(p,s);HR.cops.push(p)}
 if(!HR.copsSaid){HR.copsSaid=1;setTimeout(()=>think('Police at the gates!',2000),300)}}
function offscreenSpot(list,pad=380){for(const q of list){if(inView(q.x,q.y,pad))continue;const s=freeSpot(q.x,q.y,(a,b)=>worldBlocked(a,b,R+4));if(s&&!inView(s.x,s.y,pad))return s}return null}   // never popping up in front of you
function vaultTick(){const d=BANK.vaultDoor,m=vaultMid();
 for(const t of THROWN){if(t.hv||t.age<t.fly||t.car||Math.hypot(t.x-m.x,t.y-m.y)>340)continue;t.hv=1;
  if(t.id==='sticky'&&!BANK.open&&!HR.stuck){t.x=Math.max(d.x+40,Math.min(d.x+d.w-40,t.x));t.y=d.y-14;HR.stuck=t;think('It stuck to the vault door! Get back!',2400);soundAlarm()}
  else if(!BANK.open)HR.duds.push(t)}
 if(HR.stuck&&!THROWN.includes(HR.stuck)){HR.stuck=null;openVault()}
 for(const t of HR.duds)if(!THROWN.includes(t)){HR.duds=[];if(!BANK.open)think('Not a scratch on it. Only a sticky bomb holds on to that door.',3200);break}}
function openVault(){const B=BANK,V=B.vault,d=B.vaultDoor,m=vaultMid();B.open=true;fillRect(d,0);soundAlarm();
 for(let i=0;i<30;i++)B.gold.push({x:V.x+90+Math.random()*(V.w-180),y:V.y+70+Math.random()*(V.h-140),ang:Math.random()*Math.PI});   // spilled off the racks
 for(let i=0,n=0;i<40&&n<9;i++){const a=-Math.PI/2+(Math.random()-.5)*2.4,r=140+Math.random()*420,x0=m.x+Math.cos(a)*r,y0=d.y-30+Math.sin(a)*r;   // and blown out through the door
  if(!worldBlocked(x0,y0,24)){B.gold.push({x:x0,y:y0,ang:Math.random()*Math.PI});n++}}
 shake=Math.max(shake,30);rumble(600,1,1);setTimeout(()=>think(`The door is off! Gold everywhere! ${rupees(HEIST.bar)} a bar: grab them!`,3600),700)}
function goldTick(){const B=BANK,reach=driving?95:70;
 for(let i=B.gold.length-1;i>=0;i--){const g=B.gold[i];if(Math.hypot(g.x-P.x,g.y-P.y)>reach)continue;B.gold.splice(i,1);HR.bars++;HR.popAt=performance.now();rumble(60,.3,.2);
  if(HR.bars===1)setTimeout(()=>{if(HR&&!HR.chase)think('Fifty thousand in my pocket. And another, and another...',2600)},200)}}
function guardsTick(now){const t=nowS(),inBank=inside(P.x,P.y,BANK,500);
 for(const g of BANK.guards){if(!g.mode||g.mode==='down'||!inBank)continue;
  if(g.mode==='back'||g.mode==='flee')provoke(g,g.pos);else{g.contactAt=now;g.calmAt=now+30000}}   // they do not give up while you are in their bank
 for(const p of HR.cops)if(MOB.has(p)&&p.mode==='fight'&&(inBank||HR.chase&&Math.hypot(p.pos.x-P.x,p.pos.y-P.y)<1400))p.contactAt=now}
function bankTick(now){const B=BANK;
 if(!HR.alarm&&(now-attackedAt<600&&inside(P.x,P.y,B,400)||B.guards.some(g=>g.mode==='fight'||g.mode==='down')))soundAlarm();
 if(!HR.alarm&&P.y>B.counter.y+B.counter.h+10&&inside(P.x,P.y,B.hall,0))soundAlarm('"Staff only, sir! STOP!" The alarm is ringing!');
 if(HR.alarm&&!HR.chase&&now>HR.waveAt){HR.waveAt=now+HEIST.waveMs;copWave(2)}
 vaultTick();goldTick();guardsTick(now);
 if(HR.bars>0&&!HR.chase&&!inside(P.x,P.y,B,0))chaseStart();
 if(!HR.bars&&!inside(P.x,P.y,B,5000)){heistReset();think('Walked away from the bank. The job is still on, whenever I am ready.',3400)}}

// ---------- the chase: every police car in the city, all the way to Worli Dock ----------
function chaseStart(){const now=performance.now();HR.chase={at:now,trail:[{x:P.x,y:P.y}],cars:[],spawnAt:now+900,dock:false};
 think('Police cars! Ride! Worli Dock: the boat is waiting!',3600)}
function chaseTrail(){const tr=HR.chase.trail,l=tr[tr.length-1];if(Math.hypot(P.x-l.x,P.y-l.y)>150){tr.push({x:P.x,y:P.y});if(tr.length>900)tr.shift()}}
const copCar=()=>({k:'car',l:390,w:165,col:'#f4f4f2',hp:170,free:1,empty:0,locked:1,police:1,zone:'dharavi',v0:0,ang:0,x:0,y:0,shotAt:0,ramAt:0,stuckT:0,ti:0});
const heistLane=(x,y)=>{const w=(a,b)=>worldBlocked(x+a,y+b,10);return w(180,0)&&w(-180,0)||w(0,180)&&w(0,-180)};   // a gully: walls close on both sides, no place for a police car to turn up
function carSpot(c){const tr=HR.chase.trail;let d=0;   // somewhere back along the way you came, out of sight
 for(let i=tr.length-1;i>0;i--){d+=Math.hypot(tr[i].x-tr[i-1].x,tr[i].y-tr[i-1].y);if(d<far3(1300))continue;if(d>far3(4200))break;const q=tr[i-1],ang=Math.atan2(tr[i].y-q.y,tr[i].x-q.x);
  if(!inView(q.x,q.y,420)&&!wallAt(q.x,q.y,ang,c)&&!carAt(q.x,q.y,ang,c)&&!heistLane(q.x,q.y))return{x:q.x,y:q.y,ang,ti:i}}
 if(Math.hypot(P.x-BANK.cx,P.y-BANK.y)>6000)return roadSpot(c);   // far from the bank (you came up out of a station): on a road round you, out of sight
 const sv=MAIN.appaEast&&MAIN.appaEast[1],y0=sv?sv.y+sv.h/2:BANK.y-500;   // just out of the bank: along Sea View Road
 for(const dx of [2600,-2600,3400,-3400,1900,-1900]){const q={x:BANK.cx+dx,y:y0},ang=dx>0?Math.PI:0;if(!inView(q.x,q.y,420)&&!wallAt(q.x,q.y,ang,c)&&!carAt(q.x,q.y,ang,c))return{...q,ang,ti:tr.length-1}}
 return null}
function roadSpot(c){if(typeof NET==='undefined'||!NET)return null;   // a proper road near you, out of sight: best of all one with a straight run at you
 const near=NET.edges.map(e=>({e,q:rnProj(e.pts,P.x,P.y)})).filter(o=>o.q.d<far3(2600)).sort((u,v)=>u.q.d-v.q.d).slice(0,14);let far=null;
 for(const {e,q} of near)for(const ds of [800,-800,1000,-1000,1300,-1300,1800,-1800,2600,-2600].map(far3)){const s0=q.s+ds;if(s0<0)continue;const pr=rnSub(e.pts,s0,s0+40);if(pr.length<2)continue;
  const [[x1,y1],[x2,y2]]=pr,d=Math.hypot(x1-P.x,y1-P.y);if(d<far3(700)||d>far3(3400))continue;let ang=Math.atan2(y2-y1,x2-x1);if(Math.cos(ang-Math.atan2(P.y-y1,P.x-x1))<0)ang+=Math.PI;
  if(inView(x1,y1,420)||wallAt(x1,y1,ang,c)||carAt(x1,y1,ang,c))continue;const at={x:x1,y:y1,ang,ti:HR.chase.trail.length-1};
  if(d<far3(1100)&&clearLine(x1,y1,P.x,P.y))return at;if(!far)far=at}
 if(far){far.road=1;return far}
 for(const r of [1300,1700,2200,2800].map(far3))for(let g=Math.random()*6.28,i=0;i<18;i++,g+=.35){const x1=P.x+Math.cos(g)*r,y1=P.y+Math.sin(g)*r,ang=g+Math.PI;   // no proper road near: open ground round about, facing you
  if(!inView(x1,y1,420)&&!wallAt(x1,y1,ang,c)&&!carAt(x1,y1,ang,c)&&!heistLane(x1,y1))return{x:x1,y:y1,ang,ti:HR.chase.trail.length-1}}
 return null}
function netRoute(x0,y0,x1,y1){   // the way along the roads from one spot to another: the shortest, through the junctions
 const proj=(x,y)=>{let b=null;for(const e of NET.edges){const q=rnProj(e.pts,x,y);if(!b||q.d<b.q.d)b={e,q}}return b};
 const A=proj(x0,y0),B=proj(x1,y1);if(!A||!B)return null;
 const part=(e,s0,s1)=>s0<=s1?rnSub(e.pts,s0,s1):rnSub(e.pts,s1,s0).reverse();
 if(A.e===B.e)return[...part(A.e,A.q.s,B.q.s),[x1,y1]];
 const dist=new Map(),prev=new Map(),done=new Set();dist.set(A.e.a,A.q.s);dist.set(A.e.b,A.e.len-A.q.s);
 const endCost=n=>n===B.e.a?B.q.s:n===B.e.b?B.e.len-B.q.s:null;let best=null,bc=1e18;
 for(;;){let n=null,nc=1e18;for(const [k,v] of dist)if(!done.has(k)&&v<nc){n=k;nc=v}if(!n||nc>=bc)break;done.add(n);
  const ec=endCost(n);if(ec!==null&&nc+ec<bc){bc=nc+ec;best=n}
  for(const a of n.arms){const o=a.edge.a===n?a.edge.b:a.edge.a,c=nc+a.edge.len;if(!done.has(o)&&c<(dist.has(o)?dist.get(o):1e18)){dist.set(o,c);prev.set(o,{n,e:a.edge})}}}
 if(!best)return null;const chain=[];for(let n=best;prev.has(n);n=prev.get(n).n)chain.unshift({to:n,e:prev.get(n).e});
 const start=chain.length?(prev.get(chain[0].to).n):best;
 const out=[...part(A.e,A.q.s,start===A.e.a?0:A.e.len)];
 for(const {to,e} of chain)out.push(...(e.b===to?e.pts:e.pts.slice().reverse()));
 out.push(...part(B.e,best===B.e.a?0:B.e.len,B.q.s),[x1,y1]);return out}
function placeCar(c){const now=performance.now();if(c.tryAt>now)return false;const s=carSpot(c);if(!s){c.tryAt=now+500;return false}c.route=s.road?netRoute(s.x,s.y,P.x,P.y):null;c.ri=0;c.x=s.x;c.y=s.y;c.ang=s.ang;c.ti=s.ti;c.v0=600;c.stuckT=0;c.wrecked=false;c.hp=170;c.prog=null;return true}   // c.route: you came up out of a station, so they drive the roads to you
const touching=(a,b)=>outline(a.x,a.y,a.ang,a,4).some(([u,v])=>inCar(u,v,b))||outline(b.x,b.y,b.ang,b,4).some(([u,v])=>inCar(u,v,a));
function nearestTrail(c){const tr=HR.chase.trail;let bi=tr.length-1,bd=1e9;for(let i=Math.max(0,tr.length-60);i<tr.length;i++){const d=Math.hypot(tr[i].x-c.x,tr[i].y-c.y);if(d<bd){bd=d;bi=i}}return bi}
function copCarTick(c,dt,now){const ch=HR.chase,tr=ch.trail,dP=Math.hypot(P.x-c.x,P.y-c.y),see=dP<1150&&clearLine(c.x,c.y,P.x,P.y);
 let tx,ty;if(see){tx=P.x;ty=P.y;c.saw=1;c.route=null}
 else if(c.route){const r=c.route;while(c.ri<r.length-1&&Math.hypot(r[c.ri][0]-c.x,r[c.ri][1]-c.y)<260)c.ri++;tx=r[c.ri][0];ty=r[c.ri][1];if(c.ri>=r.length-1){c.route=null;c.ti=nearestTrail(c)}}
 else{if(c.saw){c.saw=0;c.ti=nearestTrail(c)}while(c.ti<tr.length-1&&Math.hypot(tr[c.ti].x-c.x,tr[c.ti].y-c.y)<300)c.ti++;tx=tr[c.ti].x;ty=tr[c.ti].y}
 if(c.rev>0){c.rev-=dt;c.v0=Math.max(-420,c.v0-1800*dt);steerTo(c,-(c.revDir||1)*9,1.8,dt)}
 else{let diff=Math.atan2(ty-c.y,tx-c.x)-c.ang;diff=Math.atan2(Math.sin(diff),Math.cos(diff));steerTo(c,diff,HEIST_CAR.turn,dt);
  const you=driving?Math.abs(driving.v0):0;let want=dP>1800?HEIST_CAR.max:dP>650?1650:Math.max(520,you+360);
  if(Math.abs(diff)>1)want*=.4;else if(Math.abs(diff)>.5)want*=.7;
  c.v0+=Math.max(-2200*dt,Math.min(HEIST_CAR.acc*dt,want-c.v0))}
 const bx=c.x,by=c.y;copMove(c,dt);
 if(driving&&touching(c,driving)){c.x=bx;c.y=by;c.v0*=.35;   // it rams you
  if(now-c.ramAt>1100){c.ramAt=now;const k=Math.min(10,4+Math.abs(c.v0)/200);hurtVehicle(driving,k);hurtPlayer(driving.k==='bike'?6:2);shake=Math.max(shake,16);rumble(260,.9,.6);
   SHOTS.push({x0:(c.x+driving.x)/2,y0:(c.y+driving.y)/2,at:now,kind:'pow'});const u=Math.atan2(driving.y-c.y,driving.x-c.x),nx=driving.x+Math.cos(u)*45,ny=driving.y+Math.sin(u)*45;
   if(!wallAt(nx,ny,driving.ang,driving)){driving.x=nx;driving.y=ny;P.x=nx;P.y=ny}driving.ang+=(Math.random()-.5)*.35}}
 else if(!driving&&inCar(P.x,P.y,c,R)){c.x=bx;c.y=by;c.v0*=.3;if(now-c.ramAt>900){c.ramAt=now;hurtPlayer(16);shake=Math.max(shake,12)}}
 if(see&&dP<820&&now>c.shotAt){c.shotAt=now+1500+Math.random()*700;const hit=Math.random()<(driving?.3:.45),ang=Math.atan2(P.y-c.y,P.x-c.x)+(hit?0:(Math.random()-.5)*.5);   // shooting out of the window
  SHOTS.push({x0:c.x+Math.cos(ang)*60,y0:c.y+Math.sin(ang)*60,x1:hit?P.x:c.x+Math.cos(ang)*(dP+300),y1:hit?P.y:c.y+Math.sin(ang)*(dP+300),at:now,kind:'tracer'});
  if(hit){if(driving){hurtVehicle(driving,2);hurtPlayer(4)}else hurtPlayer(8);SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}}
 // stuck, or left far behind: in sight it backs up and tries again; out of sight it is put back on your trail
 const tgt=Math.hypot(tx-c.x,ty-c.y);if(!c.prog||now-c.prog.at>1800){if(c.prog&&c.prog.d-tgt<120&&dP>300){c.stuckT++}else c.stuckT=0;c.prog={at:now,d:tgt}}
 if(dP>far3(5200)||c.stuckT>=1&&!inView(c.x,c.y,150))placeCar(c);else if(c.stuckT>=1&&!(c.rev>0)){c.rev=.8;c.revDir=Math.random()<.5?1:-1;c.stuckT=0}}
function copMove(c,dt){const n=Math.max(1,Math.ceil(Math.abs(c.v0)*dt/14)),ca=Math.cos(c.ang),sa=Math.sin(c.ang);   // small steps, sliding along walls
 for(let i=0;i<n;i++){const nx=c.x+ca*c.v0*dt/n,ny=c.y+sa*c.v0*dt/n,ok=(a,b)=>!wallAt(a,b,c.ang,c)&&!carAt(a,b,c.ang,c);
  if(ok(nx,ny)){c.x=nx;c.y=ny;continue}if(ok(nx,c.y)){c.x=nx;c.v0*=.99;continue}if(ok(c.x,ny)){c.y=ny;c.v0*=.99;continue}
  const o=carAt(nx,ny,c.ang,c);if(Math.abs(c.v0)>400){hurtVehicle(c,3);if(o&&!o.police&&!o.wcar)hurtVehicle(o,c.wcar?(WS.stars>=2?Math.min(10,Math.abs(c.v0)/110):0):Math.abs(c.v0)/20)}c.v0*=-.25;return}}   // police don't wreck each other; a wanted-level car rams for less than the heist's
function chaseTick(dt,now){const ch=HR.chase;chaseTrail();
 const want=Math.min(5,2+Math.floor((now-ch.at)/30000));   // more join the longer it goes on (two at first, five at most)
 for(let i=ch.cars.length-1;i>=0;i--){const c=ch.cars[i];
  if(c.wrecked||c.burnt){c.deadAt=c.deadAt||now;if(now-c.deadAt>9000&&!inView(c.x,c.y,200)){const k=PARKED.indexOf(c);if(k>=0)PARKED.splice(k,1);ch.cars.splice(i,1)}continue}
  copCarTick(c,dt,now)}
 if(ch.cars.filter(c=>!c.wrecked&&!c.burnt).length<want&&now>ch.spawnAt){ch.spawnAt=now+2600;const c=copCar();if(placeCar(c)){PARKED.push(c);ch.cars.push(c);if(ch.lostAt){ch.lostAt=0;heistSaid=0;heistThink('Sirens again! They worked out which train I took.',2800)}}}
 if(!ch.dock&&Math.hypot(P.x-BUNTY_BERTH.x,P.y-BUNTY_BERTH.y)<9000){ch.dock={left:4,said:0}}   // and the dock has police on it: four, put down one at a time
 if(ch.dock&&ch.dock.left>0&&now>(ch.dock.at||0)){ch.dock.at=now+400;   // only where you can't see them arrive: never in front of you, never in the lane you're in
  for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,r=700+Math.random()*900,q={x:BUNTY_BERTH.x+Math.cos(a)*r,y:BUNTY_BERTH.y-400+Math.sin(a)*r};
   if(inView(q.x,q.y,450)||worldBlocked(q.x,q.y,R+6)||Math.hypot(q.x-P.x,q.y-P.y)<1500)continue;
   const p={...COP_LOOK,x:q.x,y:q.y,ph:Math.random()*1e4,cop:1,gun:true,dmgK:.4,cd:1500,hp:100,heistCop:1,dockCop:1,spd:HEIST.copSpd};provoke(p,q);HR.cops.push(p);ch.dock.left--;
   if(!ch.dock.said){ch.dock.said=1;think('Police at the dock too! Straight through to the boat!',3000)}break}}
 if(Math.hypot(P.x-BUNTY_BERTH.x,P.y-BUNTY_BERTH.y)<460)heistEscape()}
function chaseClear(){for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].police)PARKED.splice(i,1);if(HR)for(const p of HR.cops)MOB.delete(p)}
function heistEscape(){const bars=HR.bars;if(driving)exitVehicle(true);chaseClear();HR=null;heistSet({pay:bars});
 think('GO GO GO!',1200);startVoyage('island')}
function heistReset(){chaseClear();const B=BANK;HR=null;B.open=false;fillRect(B.vaultDoor,2);B.gold.length=0;   // the bank is put right
 for(const p of [...B.guards,...B.customers]){MOB.delete(p);p.mode=null;p.dead=false;p.hp=p.guard?130:100;p.saw=false;p.foe=null}}
{const k0=knockedOut;knockedOut=function(){const on=HR&&HR.on,bars=on?HR.bars:0;k0();if(!on)return;heistReset();
 setTimeout(()=>think(bars?`The police took all ${bars} gold bars back. The bank job is still on... if I dare.`:'The bank job went wrong. I can try again when I am ready.',4200),6400)}}
{const g0=goThrough;goThrough=function(to){if(HR&&HR.on&&area==='dharavi'&&to!=='dharavi'&&!(to==='station'&&HR.chase)){heistThink(HR.chase?'No time! The police are right behind me!':'Not now. I am in the middle of a bank job.',2000);return}g0(to)}}
// ---------- the train: the police cars can't follow you underground ----------
// During the chase the station doors open. Down on the platform and on the train the chase waits; the HUD stays up. Come
// out at the same station and they are still there. Come out anywhere else and you have lost them for a few seconds:
// the cars left behind and the police on foot are dropped, then new cars find you on the roads round about.
{const g1=goThrough;goThrough=function(to){const ch=HR&&HR.on&&HR.chase;if(ch&&area==='dharavi'&&to==='station'&&!doorFade){
  ch.under={x:P.x,y:P.y,at:performance.now()};if(driving)exitVehicle(true);heistThink('Into the station! They can\'t follow me down here in a car.',3000)}g1(to)}}
{const e0=enterArea;enterArea=function(to){const from=area,wasTrain=from==='station'&&save.station==='train';e0(to);const ch=HR&&HR.on&&HR.chase;if(!ch||!ch.under)return;
 if(to==='station'&&wasTrain&&save.station!=='train'){stationCops();return}   // off the train: they radioed ahead
 if(to==='station'&&!wasTrain&&save.station==='train'&&ride){trainCops(2,true);return}   // onto a train: railway police already in the coach
 if(to!=='dharavi'||from!=='station')return;
 const u=ch.under,now=performance.now();ch.under=null;
 if(Math.hypot(P.x-u.x,P.y-u.y)<2500){ch.trail.push({x:P.x,y:P.y});setTimeout(()=>{heistSaid=performance.now();think('They are still out here!',2400)},400);return}   // back up where you went in
 for(const c of ch.cars){const k=PARKED.indexOf(c);if(k>=0)PARKED.splice(k,1)}ch.cars=[];ch.trail=[{x:P.x,y:P.y}];
 const lost=Math.min(14000,6000+(now-u.at)/12);ch.spawnAt=now+lost;   // the longer the ride, the longer they take to find you
 HR.cops=HR.cops.filter(p=>{if(!p.dockCop&&Math.hypot(p.pos.x-P.x,p.pos.y-P.y)>3000){MOB.delete(p);return false}return true});
 ch.lostAt=now;setTimeout(()=>{heistSaid=performance.now();think('Lost them... for now.',2600)},500)}}
function stationCops(){const s=stationOf(),now=performance.now(),n=Math.min(4,2+Math.floor((now-HR.chase.at)/60000));   // armed police between the platform and the street
 const spots=[[1250,s.wallY+330],[1750,s.wallY+330],[1500,s.gatesY-90],[1150,s.gatesY+260],[1850,s.gatesY+260],[1500,s.gatesY+420]];let k=0;
 for(const [a,b] of spots){if(k>=n)break;if(stationBlocked(a,b,R+6))continue;const q={x:a,y:b},p={...COP_LOOK,x:a,y:b,ph:Math.random()*1e4,cop:1,gun:true,dmgK:.4,cd:1500,hp:100,heistCop:1,spd:HEIST.copSpd};
  provoke(p,q);HR.cops.push(p);k++}
 setTimeout(()=>{heistSaid=performance.now();think('Police on the platform! They radioed ahead!',2800)},500)}
// On the train: two railway police are in your coach when you get on, and at every stop more get on through the doors
// on the platform side (up to five at a time in the coach).
const copHere=()=>[...MOB].filter(p=>p.heistCop&&p.zone===zoneKey()&&p.mode!=='down'&&p.mode!=='back').length;
function trainCops(n,board){const st=rideState();if(!st)return;ride.copCi=st.docked?st.ci:-1;n=Math.min(n,3-copHere());if(n<=0)return;
 const side=platformSide(st),mid=(CAB.aisle[0]+CAB.aisle[1])/2,cand=board?[150,700,1900,2450].map(a=>[a,mid]):STATIONS.train.cabDoors.flatMap(a=>[-40,40,-20,20].map(o=>[a+o,side==='top'?CAB.wall+R+8:CAB.h-CAB.wall-R-8]));   // either side of the doorway pole
 cand.sort((u,v)=>Math.hypot(v[0]-P.x,v[1]-P.y)-Math.hypot(u[0]-P.x,u[1]-P.y));let k=0;
 const used=[];for(const [a,b] of cand){if(k>=n)break;if(cabBlocked(a,b,R)||used.some(u=>Math.abs(u-a)<120)||Math.hypot(a-P.x,b-P.y)<250)continue;used.push(a);const p={...COP_LOOK,x:a,y:b,ph:Math.random()*1e4,cop:1,gun:true,dmgK:.4,cd:1500,hp:100,heistCop:1,spd:HEIST.copSpd};
  provoke(p,{x:a,y:b,ang:0});HR.cops.push(p);k++}
 if(!k)return;const at=nice(stopName(st.docked?st.c.k:st.nx.k));
 setTimeout(()=>{heistSaid=performance.now();think(board?'Railway police in this coach! They knew I was coming!':`More police getting on at ${at}!`,2800)},board?700:1500)}
{const c0=cabTick;cabTick=function(){c0();if(!(HR&&HR.on&&HR.chase)||!ride||area!=='station')return;const st=rideState();
 if(st&&st.docked&&ride.copCi!==st.ci)trainCops(st.c.term?1:2,false)}}
let heistUnder={at:0,km:0};
function heistKm(){if(area==='dharavi')return Math.hypot(P.x-BUNTY_BERTH.x,P.y-BUNTY_BERTH.y)/30*1.097/1000;   // how far to the dock, from wherever you are
 const now=performance.now();if(now-heistUnder.at>1000){const o=stationOutside(save.station);heistUnder={at:now,km:Math.hypot(o.x-BUNTY_BERTH.x,o.y-BUNTY_BERTH.y)/30*1.097/1000}}return heistUnder.km}
{const b0=buntyLeashHud;buntyLeashHud=function(){if(area==='station')heistHud();b0()}}
{const r0=rideHome;rideHome=function(){if(HR&&HR.on){ph.err='Not now. Get to Worli Dock!';return}r0()}}

// ---------- home with the gold: the crew counts it ----------
function heistPayout(){const n=(save.heist||{}).pay||0,total=n*HEIST.bar;held.clear();
 salimCut={lines:[['BUNTY','Look at him! Look at that bag! They chased you across the whole city, and you are still smiling.'],
   ['KAKA',`Pour it on the table. Slowly... ${n} bar${n===1?'':'s'}. ${n} bar${n===1?'':'s'} of gold from the Grand Appa Bank.`],
   ['KAKA',`At fifty thousand a bar, that is ${rupees(total)}.`],
   ['TIGER','Every police car in Mumbai, and not one of them could stop you.'],
   ['PAPPU','They will be talking about this one for years. They just will not know who to talk about.'],
   ['BUNTY',`Your share is going into your BuckMe. All of it. Tonight, Moti Tapu eats like kings.`]],
  i:0,at:performance.now()+900,end:()=>{heistSet({stage:2,pay:0,bars:n,total});paid('KAKA',total,`${n} gold bars from the Grand Appa Bank. ${rupees(total)}, all yours. Spend it slowly.`);
   think(`${rupees(total)} into my BuckMe. We robbed the Grand Appa Bank!`,4600)}}}

// ---------- goal, map markers, prompts ----------
function heistGoal(live){
 if(HR&&HR.on)return HR.chase?`ESCAPE: GET TO THE BOAT AT WORLI DOCK · ${HR.bars} GOLD BAR${HR.bars===1?'':'S'}`:BANK.open?`HEIST: GRAB THE GOLD · ${HR.bars} BAR${HR.bars===1?'':'S'} · THEN RUN`:'HEIST: BLOW THE VAULT DOOR WITH A STICKY BOMB';
 if(live||!heistOpen())return null;const st=heistStage();
 if((save.heist||{}).pay)return 'GOAL: GET THE GOLD TO THE CREW ON MOTI TAPU';
 if(st===0)return 'GOAL: MEET THE CREW AT THE TABLE ON MOTI TAPU';
 if(st===1)return `THE BIG JOB: GRAND APPA BANK · MODDED BIKE ${getaway()||PARKED.some(modBike)?'✓':'✗'} · STICKY BOMB ${bombCount('sticky')?'✓':'✗'}`;
 return null}
{const j0=jobBlips;jobBlips=function(){const out=j0();if(HR&&HR.chase)return[...out,[BUNTY_BERTH,'job','ESCAPE: WORLI DOCK']];
 if(heistOpen()&&heistStage()===1&&!(HR&&HR.on)){out.push([BANK.door,'job','THE BIG JOB: GRAND APPA BANK']);if(!bombCount('sticky')&&sharmaShop())out.push([sharmaShop(),'job','STICKY BOMB: SHARMA EXPLOSIVES'])}
 return out}}
{const d0=drawIslandOver;drawIslandOver=function(wt){d0(wt);if(nearCrew()&&heistOpen()&&!paused&&!(save.heist||{}).pay){const t=ISL.table;gt(`${K('E')}: TALK TO THE CREW`,t.x+t.w/2,t.y-40,26,'#7ff0ad')}}}
// the police cars: white, a blue band, POLICE on the side, and the lights going on the roof
{const d0=drawCar;drawCar=function(c){d0(c);if(V3.recording||V3.painting||!c.police||c.burnt)return;const p=carPos(c),l=c.l,w=c.w,on=Math.floor(performance.now()/140)%2;
 G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(-l*.42,-w*.5,l*.84,10,'#1d4fa8');gr(-l*.42,w*.5-10,l*.84,10,'#1d4fa8');
 gt('POLICE',l*.25,10,28,'#1d4fa8','center',l*.3);gr(-l*.08,-w*.36,36,w*.72,'#202124');gr(-l*.08+4,-w*.34,28,w*.33,on?'#ff2a1a':'#5a1010');gr(-l*.08+4,w*.01,28,w*.33,on?'#1a3a6a':'#2a7aff');
 if(!c.wrecked){G.globalAlpha=.35;gd(-l*.08+18,on?-w*.2:w*.2,90,on?'#ff3020':'#3080ff');G.globalAlpha=1}G.restore()}}
function heistDraw(t){if(area!=='dharavi'||!HR)return;if(V3.recording)return V3.live.heist(t);
 if(HR.stuck){const s=HR.stuck,k=Math.sin(t*16)>0;G.save();G.translate(s.x,s.y);gd(0,0,20,'#6a2a8a');gd(-5,-4,7,'#8a4aaa');gd(0,0,5,k?'#ff3030':'#5a1010');G.restore()}   // the sticky bomb on the vault door, blinking
 if(HR.alarm&&!HR.chase&&inView(BANK.cx,BANK.y+BANK.h/2,BANK.w)){const h=BANK.hall,k=.5+.5*Math.sin(t*12);for(const [a,b] of [[h.x,h.y],[h.x+h.w,h.y],[h.x,h.y+h.h],[h.x+h.w,h.y+h.h]]){G.globalAlpha=.25+.35*k;gd(a,b,90+60*k,'#ff2a1a');G.globalAlpha=1;gd(a,b,22,k>.5?'#ff6a4a':'#8a1010')}}}   // the alarm lights on the roof
{const d0=devaDraw;devaDraw=function(wt){d0(wt);heistDraw(wt)}}
function heistHud(){if(!HR||area!=='dharavi'&&area!=='station')return;const under=area==='station',onTrain=under&&stationOf().isTrain||typeof rlRiding==='function'&&rlRiding();const now=performance.now(),k=.5+.5*Math.sin(now/110);
 if(HR.alarm||HR.chase){const red=!HR.chase||Math.floor(now/260)%2===0,col=red?`rgba(255,40,30,${.18+.22*k})`:`rgba(40,110,255,${.18+.22*k})`,e=16;   // the screen edges flash
  rect(0,0,W,e,col);rect(0,H-e,W,e,col);rect(0,0,e,H,col);rect(W-e,0,e,H,col)}
 if(!HR.bars&&!HR.alarm)return;const pop=Math.max(0,1-(now-(HR.popAt||0))/400),pw=400,ph=HR.chase||HR.alarm?92:56,px=GAP,py=hudY(ph,onTrain);   // bottom left, clear of the speedometer and the minimap (and above the train's route strip)
 rect(px,py,pw,ph,'rgba(10,8,6,.85)');x.strokeStyle='#c9a227';x.lineWidth=2;x.strokeRect(px,py,pw,ph);
 label('GOLD',px+16,py+34,13,'#b89a4a','left');label(`${HR.bars} BAR${HR.bars===1?'':'S'}`,px+70,py+35,20+pop*6,'#f0d36a','left');label(rupees(HR.bars*HEIST.bar),px+pw-16,py+35,20+pop*6,'#f0d36a','right');
 if(HR.chase||HR.alarm)rect(px+16,py+50,pw-32,1,'rgba(201,162,39,.35)');
 if(HR.chase){label('★ ★ ★ ★ ★',px+16,py+77,20,Math.floor(now/200)%2?'#ff4030':'#fff4d6','left');const km=heistKm();if(under){rect(px+pw-176,py-26,176,26,'rgba(10,8,6,.85)');label("UNDERGROUND · CARS CAN'T FOLLOW",px+pw-10,py-8,11,'#7fb0ff','right')}label(`WORLI DOCK  ${km.toFixed(1)} KM`,px+pw-16,py+76,15,'#e8dcc0','right')}
 else if(HR.alarm)label('ALARM',px+16,py+77,18,`rgba(255,80,60,${.5+.5*k})`,'left')}
{const h0=worliHud;worliHud=function(){h0();heistHud()}}

// ---------- every frame ----------
(function tick(now){const dt=Math.min(.05,(now-(tick.at||now))/1000);tick.at=now;
 if(typeof screen!=='undefined'&&screen==='game'&&!paused){
  if(area==='station'&&HR&&HR.chase&&!doorFade)for(const p of HR.cops)if(MOB.has(p)&&p.mode==='fight'&&p.zone===zoneKey())p.contactAt=now;   // the police in the station don't give up
  if(area==='dharavi'&&!voyage&&!doorFade){bankDoorCheck();if(HR&&HR.on&&!salimCut){bankTick(now);if(HR&&HR.chase)chaseTick(dt,now)}}
  if(area==='island'&&(save.heist||{}).pay&&!salimCut&&!voyage&&!doorFade)heistPayout()}
 requestAnimationFrame(tick)})(performance.now());
