// Side jobs for Bunty's friends. Once Bunty's tour of Moti Tapu is done (save.padTour), the first time you are back on
// the mainland he rings and patches in three people who helped get you there:
//  RAMU         a rival, Kaka Shetty, rides the Western (red) line. Find him in a coach (he lights up red once you have
//               spotted him); Ramu rings back and wants the train derailed with Shetty on it. A hand grenade, gelatin
//               sticks or plastic explosive (Sharma Explosives, Appa Heights) set off in the coach does it (js/bombs.js).
//  SALIM        wants a modded bike in 92% condition or better, and pays ₹40,000 on top of his price. They are most common
//               in Appa Heights. Ride one and you keep reminding yourself to take it to his yard.
//  MACHHI BHAI  the don of the Worli Koliwada fish auction. Talk to him in the auction shed: his rival Pinto's ice truck,
//               parked at Sassoon Dock, has to burn.
// Each job has a marker on the map from Bunty's call until it is done. save.jobs = {ring, ramu, salim, don}:
// 0 not given, 1 given, 2 in progress (Shetty spotted, or Machhi Bhai met), 3 done.
const JOB_PAY={ramu:25000,salim:40000,don:30000};
const DON={x:-1850,y:34330,ang:Math.PI/2};   // in the auction shed, by the heaps of the catch
const PINTO={x:SASSOON.x+1250,y:SASSOON.y+2000,ang:0};   // between the dock sheds
const SHETTY_LOOK={shirt:'#efeadc',hair:'#a8a49c'};   // grey hair, a white safari suit
const jobs=()=>save.jobs||{};
const jobOn=k=>(jobs()[k]||0)>0&&jobs()[k]<3;
const jobSet=(k,v)=>{save.jobs=save.jobs||{};save.jobs[k]=v;writeSave()};
let jobDueAt=0,remindAt=0,jobLast=0;
// ---------- the calls ----------
const JOBS_CALL=[['BUNTY','Back on the mainland? Good. Listen, the island did not build itself.'],
 ['BUNTY','Three friends helped me get you to Moti Tapu. Now they need a favour. Let me patch them in.'],
 ['RAMU','Ramu here, from the key shop. There is a man, Kaka Shetty, who has been squeezing my business for years.'],
 ['RAMU','He rides the Western Line, the red line, up and down all day. Grey hair, white safari suit. Find him on the train.'],
 ['SALIM','Salim. A client in Dubai wants a modded bike. Clean: 92% or better. Not one scratch more.'],
 ['SALIM','Bring me one like that and I pay you ₹40,000 extra on top. Go to Appa Heights: the rich boys mod everything, you will find more there.'],
 ['MACHHI BHAI','They call me Machhi Bhai. The Worli fish market is mine. Come and see me in the auction shed. Face to face.'],
 ['BUNTY','Ramu, Salim and Machhi Bhai. They are on your map. Do not make me look bad.'],
 ['YOU','Got it.']];
const RAMU_CALL=[['RAMU','You found him? That is Shetty, sitting there like he owns the train.'],
 ['RAMU','Do not touch him. I want the whole train off the rails with him on it, so everybody knows what happens to people who cross Ramu.'],
 ['RAMU','A sutli or a pipe bomb will not do it. You need a hand grenade, gelatin sticks or plastic explosive.'],
 ['RAMU','Sharma Explosives in Appa Heights sells all three. The red line stops at Appa Heights.'],
 ['RAMU','He rides it all day. Buy it, get back on, find him, and set it off inside the coach.'],
 ['YOU','Leave it to me.']];
function jobCall(){const j=jobs();if(!j.ring)return null;if(performance.now()<jobDueAt)return null;
 return j.ring==='bunty'?{who:'BUNTY',lines:JOBS_CALL,id:'bunty'}:j.ring==='ramu'?{who:'RAMU',lines:RAMU_CALL,id:'ramu'}:null}
function jobCallDone(id){save.jobs.ring=0;
 if(id==='bunty'){Object.assign(save.jobs,{ramu:1,salim:1,don:1});writeSave();setTimeout(()=>think("Three jobs on my map: Ramu's man on the red line, a clean modded bike for Salim, and Machhi Bhai at the fish auction.",4600),400)}
 else{writeSave();setTimeout(()=>think('Hand grenade, gelatin or plastic explosive from Sharma Explosives in Appa Heights. Then back on the red line.',4200),400)}}
function ringJob(who,ms){save.jobs=save.jobs||{};save.jobs.ring=who;writeSave();jobDueAt=performance.now()+ms;if(typeof ringFrom!=='undefined')ringFrom=Math.min(ringFrom,jobDueAt)}
function paid(from,amt,text){save.money=(save.money||0)+amt;save.txns=save.txns||[];save.txns.push({from,amt,at:Date.now()});writeSave();if(save.phone)sms(from,text)}
function jobDone(k){jobSet(k,3);const j=jobs();if(j.ramu===3&&j.salim===3&&j.don===3&&save.phone)setTimeout(()=>{sms('BUNTY','Ramu, Salim and Machhi Bhai are all happy. You made me look good, bhai.');think('New message from Bunty.',2400)},5000)}
// ---------- Ramu: Kaka Shetty on the red line ----------
const shettyOf=()=>STATIONS.train.people.find(p=>p.enemy);
{const f0=fillCoach;fillCoach=function(st){f0(st);if(!jobOn('ramu')||st.L!=='WESTERN')return;   // he is in your coach, whichever red line train you board
 const s=STATIONS.train,seats=s.people.filter(p=>p.sit);if(!seats.length)return;
 const p=seats.reduce((m,q)=>Math.abs(q.x-CAB.w*.62)<Math.abs(m.x-CAB.w*.62)?q:m);Object.assign(p,SHETTY_LOOK,{enemy:1,saree:false})}}
{const n0=newPassengers;newPassengers=function(){const p=shettyOf(),keep=p&&{shirt:p.shirt,picked:p.picked};n0();if(p)Object.assign(p,keep)}}   // he stays on at every stop
{const o0=STATIONS.train.over;STATIONS.train.over=t=>{o0(t);shettyOver(t)}}
function shettyOver(t){const p=shettyOf();if(!p||!ride||ride.L!=='WESTERN'||(jobs().ramu||0)<2||jobs().ramu===3)return;const q=posOf(p,t),k=.5+.5*Math.sin(t*6);
 G.save();G.globalAlpha=.35+.25*k;gd(q.x,q.y,46+k*8,'#ff2a1a');G.restore();G.strokeStyle='#ff2a1a';G.lineWidth=5;G.beginPath();G.arc(q.x,q.y,40+k*6,0,7);G.stroke();
 const y=q.y-78+Math.sin(t*5)*5;gp([[q.x-14,y-20],[q.x+14,y-20],[q.x,y]],'#ff3b2a');gt('SHETTY',q.x,y-30,22,'#ff6a5a')}
function shettyTick(){if(area!=='station'||!ride||ride.L!=='WESTERN'||jobs().ramu!==1)return;const p=shettyOf();if(!p)return;
 const q=posOf(p,nowS());if(Math.hypot(q.x-P.x,q.y-P.y)<420){jobSet('ramu',2);think('Grey hair, white safari suit. That is Shetty.',3000);ringJob('ramu',3200)}}
{const d0=derail;derail=function(id){const hit=jobs().ramu===2&&ride&&ride.L==='WESTERN'&&!!shettyOf();d0(id);
 if(hit){jobDone('ramu');setTimeout(()=>{paid('RAMU',JOB_PAY.ramu,`Shetty was on that train. Whole Dharavi is talking. ₹${JOB_PAY.ramu} sent. You need a key cut, it is free.`);think(`Ramu sent ₹${JOB_PAY.ramu}. Shetty won't squeeze anyone again.`,4000)},7000)}}}
// ---------- Salim: a clean modded bike ----------
const cleanBike=c=>!!c&&!!c.mod&&!!c.mod.b&&!c.junker&&!c.wrecked;
const hpOf=c=>Math.round(c.hp??100);
{const g0=getIn;getIn=function(c){g0(c);if(!jobOn('salim')||!cleanBike(c))return;remindAt=performance.now()+45000;const h=hpOf(c);
 think(h>=92?`A modded bike, ${h}%! Salim wants one just like this. Take it to his yard, and don't scratch it.`:`A modded bike, but only ${h}%. Salim wants 92% or better.`,4200)}}
{const s0=sellRide;sellRide=function(){const c=driving,job=jobOn('salim')&&cleanBike(c),h=c?hpOf(c):0,price=job?sellPrice(c):0;s0();if(!job||driving)return;
 if(h>=92){jobDone('salim');paid('SALIM',JOB_PAY.salim,`My Dubai client is very happy. ₹${JOB_PAY.salim} extra, as promised.`);think(`Salim: "${h}%! Perfect for my Dubai client." ₹${price} and ₹${JOB_PAY.salim} extra into my BuckMe!`,4600)}
 else think(`Salim: "Only ${h}%? I said 92 or better. I will take it, but no extra. Bring me a clean one." ₹${price} into my BuckMe.`,4600)}}
function bikeRemind(){if(!jobOn('salim')||area!=='dharavi'||!cleanBike(driving)||thought||salimCut)return;const now=performance.now();if(now<remindAt)return;remindAt=now+45000;const h=hpOf(driving);
 think(h>=92?`Salim is waiting for this bike. ${h}%: get it to his yard before I scratch it.`:`Down to ${h}%. Salim wants 92% or better. I need a cleaner one.`,3600)}
// ---------- Machhi Bhai: Pinto's ice truck ----------
const nearDon=()=>area==='dharavi'&&!driving&&jobs().don>0&&Math.hypot(P.x-DON.x,P.y-DON.y)<170;
function donTalk(){const j=jobs(),L=j.don===1?[['MACHHI BHAI','So you are Bunty\'s boy. Good. I do not like to talk business on the phone.'],
  ['MACHHI BHAI','There is a man called Pinto at Sassoon Dock in Colaba. He sells fish he steals from my boats, at half my price.'],
  ['MACHHI BHAI','Every morning his ice truck carries my catch to the hotels. White and blue, PINTO ICE on the side.'],
  ['MACHHI BHAI','I want that truck burnt. Guns, bombs, a match: your choice. Just make sure it never carries another fish.'],
  ['YOU','And what do I get?'],['MACHHI BHAI',`₹${JOB_PAY.don}. I have put his truck on your map. Go.`]]
 :j.don===2?[['MACHHI BHAI','Pinto\'s truck is still running. Sassoon Dock, Colaba. Go!']]:[['MACHHI BHAI',['Pinto is crying into his ice. Good work.','Want fish? For you, today, free.','When I need you again, Bunty will know.'][Math.floor(Math.random()*3)]]];
 if(j.don===1)jobSet('don',2);salimCut={lines:L,i:0,at:performance.now()+200,end:()=>{if(jobs().don===2&&L.length>1)think('Pinto\'s ice truck, Sassoon Dock. Burn it.',3200)}}}
const pintoTruck=()=>PARKED.find(c=>c.pinto);
function pintoTick(){if(area!=='dharavi'||jobs().don!==2)return;let c=pintoTruck();
 if(!c){PARKED.push(c={k:'truck',l:750,w:240,col:'#e8eef2',hp:100,free:1,empty:1,x:PINTO.x,y:PINTO.y,ang:PINTO.ang,v0:0,zone:'dharavi',pinto:1,locked:1});return}
 if((c.hp??100)<=0||c.wrecked||c.burnt||c.fuse){jobDone('don');setTimeout(()=>{paid('MACHHI BHAI',JOB_PAY.don,`Pinto's truck is ash. ₹${JOB_PAY.don} in your BuckMe. Come for fish any time.`);think(`Pinto's truck is done. Machhi Bhai sent ₹${JOB_PAY.don}.`,3800)},2500)}}
const DON_LOOK={shirt:'#1d1d1d',hair:'#17110d',v:0,ph:0};
function jobsDraw(t){if(area!=='dharavi')return;
 if(jobs().don>0&&Math.abs(DON.x-camX-W/2)<W&&Math.abs(DON.y-camY-H/2)<H){gd(DON.x+8,DON.y+10,30,'rgba(0,0,0,.25)');person(DON.x,DON.y,DON.ang,DON_LOOK,t,false);
  gd(DON.x,DON.y+3,4,'#e8c020');   // a gold chain
  if(!paused&&!salimCut)gt(nearDon()?`${K('E')}: TALK TO MACHHI BHAI`:'MACHHI BHAI',DON.x,DON.y-70,nearDon()?28:22,nearDon()?'#7ff0ad':'#f2c46d')}
 const c=jobs().don===2&&pintoTruck();if(c&&!c.wrecked&&Math.abs(c.x-camX-W/2)<W*1.5&&Math.abs(c.y-camY-H/2)<H*1.5){
  G.save();G.translate(c.x,c.y);G.rotate(c.ang);gr(-c.l*.44,-46,c.l*.64,92,'#f4f8fb');gr(-c.l*.44,-46,c.l*.64,10,'#1f5fa8');gr(-c.l*.44,36,c.l*.64,10,'#1f5fa8');gt('PINTO ICE',-c.l*.12,16,50,'#1f5fa8','center',c.l*.6);G.restore();
  const y=c.y-200+Math.sin(t*5)*6;gp([[c.x-18,y-24],[c.x+18,y-24],[c.x,y]],'#ff3b2a');gt("PINTO'S TRUCK",c.x,y-36,30,'#ff6a5a')}}
{const d0=devaDraw;devaDraw=function(wt){d0(wt);jobsDraw(wt)}}
// ---------- markers, goal ----------
function appaHeights(){const T=MAIN&&MAIN.towns.find(T=>T.style==='lux');if(!T)return null;const pts=T.poly.map(p=>Array.isArray(p)?p:[p.x,p.y]);return{x:pts.reduce((s,p)=>s+p[0],0)/pts.length,y:pts.reduce((s,p)=>s+p[1],0)/pts.length}}
function jobBlips(){const j=jobs(),out=[];if(!save.motiTapu)return out;
 if(jobOn('ramu')){const o=STATIONS.slWorli&&STATIONS.slWorli.out;if(o)out.push([o,'job',j.ramu===2?'RAMU: DERAIL THE RED LINE':'RAMU: FIND SHETTY ON THE RED LINE'])}
 if(jobOn('salim'))out.push(cleanBike(driving)?[SMUG,'job','SALIM: DELIVER THE BIKE']:[appaHeights(),'job','SALIM: MODDED BIKE (APPA HEIGHTS)']);
 if(jobOn('don'))out.push(j.don===2?[pintoTruck()||PINTO,'job',"MACHHI BHAI: PINTO'S TRUCK"]:[DON,'job','MACHHI BHAI']);
 return out.filter(b=>b[0])}
function jobsGoal(){const j=jobs(),left=[jobOn('ramu')&&'RAMU',jobOn('salim')&&'SALIM',jobOn('don')&&'MACHHI BHAI'].filter(Boolean);return left.length?'SIDE JOBS: '+left.join(' · '):j.ramu===3?'ALL SIDE JOBS DONE':null}
// ---------- every frame ----------
(function tick(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){
  if(save.padTour&&!save.jobs&&area==='dharavi'&&!voyage&&!salimCut&&!doorFade)ringJob('bunty',5000);   // back from Moti Tapu: Bunty rings
  shettyTick();bikeRemind();pintoTick()}
 jobLast=now;requestAnimationFrame(tick)})(performance.now());
