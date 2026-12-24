// Side jobs for Bunty's friends. Once Bunty's tour of Moti Tapu is done (save.padTour), the first time you are back on
// the mainland he rings: three people who helped get you there want to see you, in person. Each has a marker on the map
// where he is; meet him and he gives you the job, and the marker moves to where the job is:
//  RAMU         a rival, Kaka Shetty, rides the Western (red) line. Find him in a coach (he lights up red once you have
//               spotted him); Ramu rings back and wants the train derailed with Shetty on it. A hand grenade, gelatin
//               sticks or plastic explosive (Sharma Explosives, Appa Heights) set off in the coach does it (js/bombs.js).
//  SALIM        wants a modded bike in 92% condition or better, and pays ₹40,000 on top of his price. They are most common
//               in Appa Heights. Ride one and you keep reminding yourself to take it to his yard.
//  MACHHI BHAI  the don of the Worli Koliwada fish auction. Talk to him in the auction shed: his rival Pinto's ice truck,
//               parked at Sassoon Dock, has to burn.
// save.jobs = {v, called, ring, ramu, salim, don}: 1 go and see him, 2 met him (job on), 3 Shetty spotted, 9 done.
const JOB_PAY={ramu:25000,salim:40000,don:30000};
const DON={x:-1850,y:34330,ang:Math.PI/2};   // in the auction shed, by the heaps of the catch
const PINTO={x:SASSOON.x+1250,y:SASSOON.y+2000,ang:0};   // between the dock sheds
const SHETTY_LOOK={shirt:'#efeadc',hair:'#a8a49c'};   // grey hair, a white safari suit
const jobs=()=>save.jobs||{};
const DONE=9,jobOn=k=>(jobs()[k]||0)>0&&jobs()[k]<DONE,met=k=>jobOn(k)&&jobs()[k]>=2;
// Saves: the very first version (no v) gave the jobs over the phone, 3 meaning done. Later saves were also written
// without v by mistake, and loading wiped them, so the side jobs never stayed done. Now: anything with the newer keys
// keeps everything, and a save that lost its jobs gets them back from what it still remembers (js/heist.js loads later).
if(save.jobs&&!save.jobs.v){const o=save.jobs,newer=['called','ring','queue','back','backCall'].some(k=>k in o)||['ramu','salim','don'].some(k=>o[k]===2||o[k]===9);
 if(newer)o.v=2;else{save.jobs={v:2};for(const k of ['ramu','salim','don'])if(o[k]===3)save.jobs[k]=DONE}writeSave()}
{const paidBy=n=>n==='SALIM'?(save.sms||[]).some(m=>m.from===n&&/Dubai client/.test(m.text)):(save.txns||[]).some(t=>t.from===n),past=!!(save.heist&&Object.keys(save.heist).length);   // the heist comes only after all three
 const j=save.jobs||{v:2},was=JSON.stringify(j);
 for(const [k,n] of [['ramu','RAMU'],['salim','SALIM'],['don','MACHHI BHAI']])if(j[k]!==DONE&&(past||paidBy(n)))j[k]=DONE;
 if(['ramu','salim','don'].some(k=>j[k])&&!j.called){j.called=1;for(const k of ['ramu','salim','don'])if(!j[k])j[k]=1}
 if(past){j.back=1;j.backCall=1;if(j.ring==='back')j.ring=0;j.queue=(j.queue||[]).filter(k=>k!=='back')}
 if(JSON.stringify(j)!==was&&(save.jobs||Object.keys(j).length>1)){save.jobs=j;writeSave()}}
const jobSet=(k,v)=>{save.jobs=save.jobs||{v:2};save.jobs[k]=v;writeSave()};
let jobQueueAt=0,jobDueAt=0,remindAt=0,jobLast=0;
// ---------- the calls ----------
const JOBS_CALL=[['BUNTY','Back on the mainland? Good. Listen, the island did not build itself.'],
 ['BUNTY','Three friends helped me get you to Moti Tapu. Now they need a favour, and they want to see your face, not hear your voice.'],
 ['BUNTY','Ramu, at his key shop in Dharavi. Salim, at his yard up the coast. And Machhi Bhai, who runs the fish auction at Worli Koliwada.'],
 ['BUNTY','Go and see each of them, in person. I have put them on your map.'],
 ['YOU','Got it.']];
const RAMU_JOB=[['RAMU','Bunty said you would come. Pull the curtain.'],
 ['RAMU','There is a man, Kaka Shetty, who has been squeezing my business for years. My suppliers, my customers, even my landlord.'],
 ['RAMU','He rides the Western Line, the red line, up and down all day. Grey hair, white safari suit.'],
 ['RAMU','And you will need high explosives. Not my katta, not a sutli bomb: a hand grenade, gelatin sticks or plastic explosive.'],
 ['RAMU','Sharma Explosives in Appa Heights sells all three. Buy before you go hunting.'],
 ['RAMU','Find him on the train. When you have eyes on him, I will call you and tell you what to do with them.'],
 ['YOU','High explosives, then the red line. Grey hair, white suit.']];
const SALIM_JOB=[['SALIM','Bunty sent you? Good boy. I have a special order.'],
 ['SALIM','A client in Dubai wants a modded bike. Clean: 92% or better. Not one scratch more.'],
 ['SALIM','Bring me one like that and I pay you ₹40,000 extra, on top of the usual.'],
 ['SALIM','Go to Appa Heights. The rich boys there mod everything: you will find more of them there than anywhere.'],
 ['YOU','A clean modded bike. On it.']];
const RAMU_CALL=[['RAMU','You found him? That is Shetty, sitting there like he owns the train.'],
 ['RAMU','Do not touch him. I want the whole train off the rails with him on it, so everybody knows what happens to people who cross Ramu.'],
 ['RAMU','A sutli or a pipe bomb will not do it. You need a hand grenade, gelatin sticks or plastic explosive.'],
 ['RAMU','Sharma Explosives in Appa Heights sells all three. The red line stops at Appa Heights.'],
 ['RAMU','He rides it all day. Buy it, get back on, find him, and set it off inside the coach.'],
 ['YOU','Leave it to me.']];
function jobCall(){const j=jobs();if(!j.ring)return null;if(performance.now()<jobDueAt)return null;
 return j.ring==='bunty'?{who:'BUNTY',lines:JOBS_CALL,id:'bunty'}:j.ring==='ramu'?{who:'RAMU',lines:RAMU_CALL,id:'ramu'}:j.ring==='salim'?{who:'SALIM',lines:salimTrainCall(),id:'salim'}:j.ring==='don'?{who:'MACHHI BHAI',lines:DON_CALL,id:'don'}:j.ring==='back'?{who:'BUNTY',lines:BACK_CALL,id:'back',ride:true}:null}
// Salim rings after the train comes off the rails: he heard it on the news
function jobCallDone(id){save.jobs.ring=0;jobQueueAt=performance.now()+8000;   // the next waiting call rings a little later (in the tick below)
 if(id==='back'){save.jobs.backCall=1;writeSave();return}   // then the question: shall the boat come? (js/phone.js)
 if(id==='don'){paid('MACHHI BHAI',JOB_PAY.don,`₹${JOB_PAY.don}, as promised. Come for fish any time.`);setTimeout(()=>think(`Machhi Bhai sent ₹${JOB_PAY.don}.`,3200),400);return}
 if(id==='bunty'){save.jobs.called=1;for(const k of ['ramu','salim','don'])if(!save.jobs[k])save.jobs[k]=1;writeSave();setTimeout(()=>think('Ramu, Salim and Machhi Bhai want to see me in person. They are on my map.',4200),400)}
 else if(id==='salim'){writeSave();if(jobs().salim===1)setTimeout(()=>think('Salim wants to see me. His garage, up the coast.',3200),400);else if(met('salim'))setTimeout(()=>think('A clean modded bike for Salim. Appa Heights.',3200),400)}
 else{writeSave();setTimeout(()=>think('Hand grenade, gelatin or plastic explosive from Sharma Explosives in Appa Heights. Then back on the red line.',4200),400)}}
function ringJob(who,ms){save.jobs=save.jobs||{v:2};if(save.jobs.ring&&save.jobs.ring!==who){save.jobs.queue=[...(save.jobs.queue||[]),who];writeSave();return}save.jobs.ring=who;   // one call at a time: the rest wait their turn
writeSave();jobDueAt=performance.now()+ms;if(typeof ringFrom!=='undefined')ringFrom=Math.min(ringFrom,jobDueAt)}
function paid(from,amt,text){save.money=(save.money||0)+amt;save.txns=save.txns||[];save.txns.push({from,amt,at:Date.now()});writeSave();if(save.phone)sms(from,text)}
function jobDone(k){jobSet(k,DONE)}
const allDone=()=>{const j=jobs();return j.ramu===DONE&&j.salim===DONE&&j.don===DONE};
// all three done: Bunty rings (after any thank-you call still waiting) and wants you back on Moti Tapu
const BACK_CALL=[['BUNTY','Ramu, Salim and Machhi Bhai. All three of them called me today, bhai. All three happy.'],
 ['BUNTY','A train, a bike and a truck. Half of Mumbai is talking about you, and the other half is scared to.'],
 ['YOU','So what now?'],
 ['BUNTY','Now you get back to the island. The crew is meeting on Moti Tapu, and the big job does not wait.'],
 ['BUNTY','Take the Jai Malhar from Worli Dock, or say the word and I send her to you.']];
// ---------- meeting Ramu (in his shop) and Salim (in his garage) ----------
const inRamus=()=>area==='shop'&&!!inShop&&roomOf(inShop).keeper==='RAMU';
let meetAt=0;
function meetTick(){if(area!=='garage')bikeGreeted=false;if(salimCut||doorFade||paused){meetAt=performance.now()+700;return}if(performance.now()<meetAt)return;
 if(jobs().ramu===1&&inRamus()&&save.metRamu){held.clear();salimCut={lines:RAMU_JOB,i:0,at:performance.now()+300,end:()=>{jobSet('ramu',2);think('High explosives from Sharma Explosives in Appa Heights, then find Shetty on the red line.',3800)}}}
 else if(area==='garage'&&met('salim')&&cleanBike(driving)&&!bikeGreeted&&save.metSalim)salimSeesBike();
 else if(jobs().salim===1&&area==='garage'&&save.metSalim){held.clear();salimCut={lines:SALIM_JOB,i:0,at:performance.now()+300,end:()=>{jobSet('salim',2);think('A modded bike, 92% or better. Appa Heights.',3200)}}}}
// ride a modded bike into Salim's garage and he hurries over to look at it, and tells you what to do with it
let bikeGreeted=false;
function salimSeesBike(){bikeGreeted=true;const h=hpOf(driving),g=GARAGE;salimAt=salimAt||{x:g.desk.x,y:g.desk.y+g.desk.h+60};   // he comes round from his deskheld.clear();
 salimWalk={to:{x:Math.min(g.w-160,P.x+200),y:P.y-200},quick:1};
 const L=h>=92?[['SALIM',`Arre! Wait, wait, let me look at it... ${h}%! Not a scratch on it.`],
   ['SALIM','This is the one for my Dubai client. Ride it onto the empty lift, slowly, and press E.'],
   ['SALIM',`I pay the usual price, and ₹${JOB_PAY.salim} extra on top, as promised. Straight into your BuckMe.`],
   ['YOU','Onto the empty lift. Got it.']]
  :[['SALIM',`A modded one! But look at it... ${h}%. My Dubai client wants 92 or better.`],
   ['SALIM','Put it on the empty lift if you want and I will buy it, but no extra. Or go and find me a clean one.']];
 salimCut={lines:L,i:0,at:performance.now()+4200,end:()=>{salimWalk={to:{...GARAGE.salim}};think(h>=92?`${K('E')} on the empty lift: hand it over to Salim.`:'A clean one is worth ₹40,000 more.',3200)}}}
function salimTrainCall(){const j=jobs(),L=[['SALIM','Beta! Is that you on the news? A whole Western Line train, off the rails!'],
 ['YOU','Ramu asked. I helped.'],['SALIM','Hai Allah. Remind me never to get on Ramu\'s bad side. Or yours.']];
 if(j.salim===1)L.push(['SALIM','Listen, I have a job for you too. A quiet one: no trains. Come and see me at the garage.'],['YOU','On my way.']);
 else if(met('salim'))L.push(['SALIM','Now, my Dubai client is still waiting. A modded bike, 92% or better. Appa Heights is full of them.'],['YOU','I\'m on it.']);
 else L.push(['SALIM','That bike you brought me is already in Dubai. Come by any time, beta.']);
 return L}
// ---------- Ramu: Kaka Shetty on the red line ----------
const shettyOf=()=>STATIONS.train.people.find(p=>p.enemy);
{const f0=fillCoach;fillCoach=function(st){f0(st);if(!met('ramu')||st.L!=='WESTERN')return;   // he is in your coach, whichever red line train you board
 const s=STATIONS.train,seats=s.people.filter(p=>p.sit);if(!seats.length)return;
 const p=seats.reduce((m,q)=>Math.abs(q.x-CAB.w*.62)<Math.abs(m.x-CAB.w*.62)?q:m);Object.assign(p,SHETTY_LOOK,{enemy:1,saree:false})}}
{const n0=newPassengers;newPassengers=function(){const p=shettyOf(),keep=p&&{shirt:p.shirt,picked:p.picked};n0();if(p)Object.assign(p,keep)}}   // he stays on at every stop
{const o0=STATIONS.train.over;STATIONS.train.over=t=>{o0(t);shettyOver(t)}}
function shettyOver(t){const p=shettyOf();if(!p||!ride||ride.L!=='WESTERN'||jobs().ramu!==3)return;const q=posOf(p,t),k=.5+.5*Math.sin(t*6);
 G.save();G.globalAlpha=.35+.25*k;gd(q.x,q.y,46+k*8,'#ff2a1a');G.restore();G.strokeStyle='#ff2a1a';G.lineWidth=5;G.beginPath();G.arc(q.x,q.y,40+k*6,0,7);G.stroke();
 const y=q.y-78+Math.sin(t*5)*5;gp([[q.x-14,y-20],[q.x+14,y-20],[q.x,y]],'#ff3b2a');gt('SHETTY',q.x,y-30,22,'#ff6a5a')}
function shettyTick(){if(area!=='station'||!ride||ride.L!=='WESTERN'||jobs().ramu!==2)return;const p=shettyOf();if(!p)return;
 const q=posOf(p,nowS());if(Math.hypot(q.x-P.x,q.y-P.y)<420){jobSet('ramu',3);think('Grey hair, white safari suit. That is Shetty.',3000);ringJob('ramu',3200)}}
{const d0=derail;derail=function(id){const hit=jobs().ramu===3&&ride&&ride.L==='WESTERN'&&!!shettyOf();d0(id);
 if(hit){jobDone('ramu');setTimeout(()=>{if(jobs().ramu!==DONE||jobs().back)return;paid('RAMU',JOB_PAY.ramu,`Shetty was on that train. Whole Dharavi is talking. ₹${JOB_PAY.ramu} sent. You need a key cut, it is free.`);think(`Ramu sent ₹${JOB_PAY.ramu}. Shetty won't squeeze anyone again.`,4000);ringJob('salim',12000)},7000)}}}
// ---------- Salim: a clean modded bike ----------
const cleanBike=c=>!!c&&!!c.mod&&!!c.mod.b&&!c.junker&&!c.wrecked;
const hpOf=c=>Math.round(c.hp??100);
{const g0=getIn;getIn=function(c){g0(c);if(!met('salim')||!cleanBike(c))return;remindAt=performance.now()+45000;const h=hpOf(c);
 think(h>=92?`A modded bike, ${h}%! Salim wants one just like this. Take it to his yard, and don't scratch it.`:`A modded bike, but only ${h}%. Salim wants 92% or better.`,4200)}}
{const s0=sellRide;sellRide=function(){const c=driving,job=met('salim')&&cleanBike(c),h=c?hpOf(c):0,price=job?sellPrice(c):0;s0();if(!job||driving)return;
 if(h>=92){jobDone('salim');paid('SALIM',JOB_PAY.salim,`My Dubai client is very happy. ₹${JOB_PAY.salim} extra, as promised.`);think(`Salim: "${h}%! Perfect for my Dubai client." ₹${price} and ₹${JOB_PAY.salim} extra into my BuckMe!`,4600)}
 else think(`Salim: "Only ${h}%? I said 92 or better. I will take it, but no extra. Bring me a clean one." ₹${price} into my BuckMe.`,4600)}}
function bikeRemind(){if(!met('salim')||area!=='dharavi'||!cleanBike(driving)||thought||salimCut)return;const now=performance.now();if(now<remindAt)return;remindAt=now+45000;const h=hpOf(driving);
 think(h>=92?`Salim is waiting for this bike. ${h}%: get it to his yard before I scratch it.`:`Down to ${h}%. Salim wants 92% or better. I need a cleaner one.`,3600)}
// ---------- Machhi Bhai: Pinto's ice truck ----------
const nearDon=()=>area==='dharavi'&&!driving&&jobs().don>0&&Math.hypot(P.x-DON.x,P.y-DON.y)<170;
function donTalk(){const j=jobs(),L=j.don===1?[['MACHHI BHAI','So you are Bunty\'s boy. Good. I do not like to talk business on the phone.'],
  ['MACHHI BHAI','There is a man called Pinto at Sassoon Dock in Colaba. He sells fish he steals from my boats, at half my price.'],
  ['MACHHI BHAI','Every morning his ice truck carries my catch to the hotels. White and blue, PINTO ICE on the side.'],
  ['MACHHI BHAI','I want that truck burnt. Guns, bombs, a match: your choice. Just make sure it never carries another fish.'],
  ['YOU','And what do I get?'],['MACHHI BHAI',`₹${JOB_PAY.don}. I have put his truck on your map. Go.`]]
 :j.don===2?[['MACHHI BHAI','Pinto\'s truck is still running. Sassoon Dock, Colaba. Go!']]   :[['MACHHI BHAI',['Pinto is crying into his ice. Good work.','Want fish? For you, today, free.','When I need you again, Bunty will know.'][Math.floor(Math.random()*3)]]];
 if(j.don===1)jobSet('don',2);salimCut={lines:L,i:0,at:performance.now()+200,end:()=>{if(jobs().don===2&&L.length>1)think('Pinto\'s ice truck, Sassoon Dock. Burn it.',3200)}}}
const DON_CALL=[['MACHHI BHAI','My boys at Sassoon Dock just called me. Black smoke over the whole dock, they said.'],
 ['MACHHI BHAI','Pinto is standing next to what is left of his truck, crying into his ice. Ha!'],
 ['YOU','He won\'t be carrying your fish anywhere now.'],
 ['MACHHI BHAI',`No he will not. ₹${JOB_PAY.don} is going into your BuckMe right now.`],
 ['MACHHI BHAI','And come to the auction any time. For you, the best pomfret, free. Bunty chose well.']];
const pintoTruck=()=>PARKED.find(c=>c.pinto);
function pintoTick(){if(area!=='dharavi'||jobs().don!==2)return;let c=pintoTruck();
 if(!c){PARKED.push(c={k:'truck',l:750,w:240,col:'#e8eef2',hp:100,free:1,empty:1,x:PINTO.x,y:PINTO.y,ang:PINTO.ang,v0:0,zone:'dharavi',pinto:1,locked:1});return}
 if((c.hp??100)<=0||c.wrecked||c.burnt||c.fuse){jobDone('don');setTimeout(()=>think("Pinto's truck is done. Machhi Bhai will hear about this.",3200),1500);ringJob('don',9000)}}
const DON_LOOK={shirt:'#1d1d1d',hair:'#17110d',v:0,ph:0};
function jobsDraw(t){if(area!=='dharavi')return;if(V3.recording)return V3.live.jobs(t);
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
 if(j.ramu===1)out.push([GUN_SHOP,'job','SEE RAMU']);else if(jobOn('ramu')){const o=STATIONS.slWorli&&STATIONS.slWorli.out;if(o)out.push([o,'job',j.ramu===3?'RAMU: DERAIL THE RED LINE':'RAMU: FIND SHETTY ON THE RED LINE'])}
 if(j.salim===1)out.push([SMUG,'job','SEE SALIM']);else if(jobOn('salim'))out.push(cleanBike(driving)?[SMUG,'job','SALIM: DELIVER THE BIKE']:[appaHeights(),'job','SALIM: MODDED BIKE (APPA HEIGHTS)']);
 if(jobOn('don'))out.push(j.don===2?[pintoTruck()||PINTO,'job',"MACHHI BHAI: PINTO'S TRUCK"]:[DON,'job','SEE MACHHI BHAI']);
 return out.filter(b=>b[0])}
function jobsGoal(){const j=jobs(),w=(k,n)=>jobOn(k)&&(j[k]===1?'SEE '+n:n),left=[w('ramu','RAMU'),w('salim','SALIM'),w('don','MACHHI BHAI')].filter(Boolean);return left.length?'SIDE JOBS: '+left.join(' · '):allDone()?(j.back?null:'GOAL: GET BACK TO MOTI TAPU'):null}
// ---------- every frame ----------
(function tick(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){
  if(save.padTour&&!jobs().called&&!jobs().ring&&area==='dharavi'&&!voyage&&!salimCut&&!doorFade)ringJob('bunty',5000);   // back from Moti Tapu: Bunty rings
  {const j=jobs();if(j.queue&&j.queue.length&&!j.ring&&performance.now()>jobQueueAt)ringJob(j.queue.shift(),2000)}
  {const j=jobs();if(allDone()&&!j.backCall&&j.ring!=='back'&&!(j.queue||[]).includes('back')&&!j.back)ringJob('back',6000);if(allDone()&&!j.back&&(area==='island'||area==='motihome')){save.jobs.back=1;save.jobs.queue=(j.queue||[]).filter(k=>k!=='back');if(j.ring==='back')save.jobs.ring=0;writeSave()}}   // already back: no need for the call
  meetTick();shettyTick();bikeRemind();pintoTick()}
 jobLast=now;requestAnimationFrame(tick)})(performance.now());
