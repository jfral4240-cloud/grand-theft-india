// CHAPTER 2: THE NAAG SYNDICATE. Loaded after js/raid.js.
// Home after the Chapter 1 cutscene, "Bunty" rings: the inspector's boss knows about the gold and wants ₹1,00,000 on
// BuckMe. Send it (all at once or bit by bit) and he calls back laughing: it was never Bunty. A spoofed number, a man from
// the Naag Syndicate, the gang behind the city's scam call centres. Your money is gone. Then the Chapter 2 banner, the screen
// goes black, and you are on Moti Tapu: nobody leaves the island until you have sat down with the crew at the table. They
// decide to take the Naag Syndicate's territory, street by street, starting with their biggest floor, SAFE-NET GLOBAL in
// Little Bengaluru (js/scam.js): you go in undercover first.
// After your first full shift on the floor, Bunty rings: come back to the island (the boat will fetch you) and tell the crew
// how the place works. At the table you lay it out for them, and they decide where to hit the Syndicate: the streets first.
// Before that, gear up: no gun shop in Appa Heights, Little Bengaluru or Dharavi will do (they all sell to the Naag), so
// Kaka sends you to Chor Bazaar Arms down south for the AK-47 under the counter, and Pappu wants three hospital med kits.
// save.ch2 = {s, paid}. s: call (the fake call is due) -> ask (send the lakh) -> sent (he rings back) -> banner -> meet -> met
//   -> shift (first shift done: Bunty's call is due) -> report (go and tell the crew) -> gear (buy the AK-47 under the counter
//   at Chor Bazaar Arms in Parel, and three med kits at any hospital: js/medkit.js) -> plan. A save that reached plan before
//   the gear talk existed goes to gearcall: Bunty rings and says the same on the phone. c.gun and c.kits tick off the two.
// What comes after plan (the four guard posts, the C4 on Vicky's desk, SAFE-NET blown up) is in js/naag.js.
// save.chapter becomes 2 at the banner, which also unlocks the call centre's doors.
const CH2_ASK=100000;
const ch2=()=>save.ch2||null;
const inr=n=>'₹'+Math.max(0,Math.round(n)).toLocaleString('en-IN');   // ₹1,00,000
const ch2Locked=()=>{const c=ch2();return !!c&&(c.s==='banner'||c.s==='meet')};   // nobody leaves Moti Tapu until the crew has talked
let ch2DueAt=0;   // when his call rings
const FAKE_CALL=[['BUNTY','Oi, gold boy. You home? Good. Listen, no time.'],
 ['BUNTY','The coast police were the easy part. Their inspector has a boss, and the boss knows about the gold.'],
 ['BUNTY','He wants paying. If he does not get paid, next time it is not a police launch. It is the navy.'],
 ['YOU','How much?'],
 ['BUNTY','One lakh. ₹1,00,000. Send it to me on BuckMe, right now, and I will handle him.'],
 ['YOU','Why can\'t you pay him? You\'re sitting on the gold.'],
 ['BUNTY','Gold is not cash, genius. Nobody takes a gold bar as a bribe. BuckMe. One lakh. Before he changes his mind.']];
const NAAG_CALL=[['BUNTY','Ha. Ha ha ha ha. One lakh. Just like that.'],
 ['YOU','Bunty? What is so funny?'],
 ['NAAG','Bunty? Your Bunty is snoring on his island next to his gold. He never called you.'],
 ['NAAG','Changing the number on your screen is the first thing we teach the new boys. It took him nine seconds.'],
 ['YOU','Who is this?'],
 ['NAAG','My name does not matter. The snake on my wrist does. Naag Syndicate.'],
 ['NAAG','Every phone line from Dharavi to Little Bengaluru is ours. And you made a lot of noise with that bank.'],
 ['YOU','Give it back. Now.'],
 ['NAAG','Give it back? It is already in forty accounts. Call it rent. Noise has a price in this city.'],
 ['NAAG','Sleep well, gold boy. Our phones never do.']];
const SHIFT_CALL=[['BUNTY','Kevin! Ha! Word gets around fast. You did a whole shift on their floor?'],
 ['YOU','Three calls. Headset, script, the works. Vicky Sir did not suspect a thing.'],
 ['BUNTY','Good. Not another word on the phone. Their whole business is phone lines, remember?'],
 ['BUNTY','Come back to Moti Tapu. The crew wants to hear exactly how that place works. Say the word and the boat comes for you.']];
const REPORT_LINES=()=>{const s=scSave(),n=s.shifts,f=n===1?'one shift':`${n} shifts`;return[
 ['BUNTY','Sit. Everybody quiet. So, Kevin. How does it work?'],
 ['YOU','It is a factory. Rows of desks, thirty-odd boys in headsets, every one of them called Kevin or Steve. Clocks on the wall for New York, London and Sydney.'],
 ['YOU','They ring old people abroad and read off a script. Be nice, scare them a little, throw computer words at them, threaten them if you have to.'],
 ['YOU','When the mark trusts you enough, you ask for gift cards. They read you the numbers, and the money is gone. Nobody can trace it.'],
 ['KAKA','Gift cards. Not even cash. Clever snakes.'],
 ['YOU',`The callers keep ten percent. I made ${inr(s.total)} in ${f}. The target on the board is fifty thousand dollars. A day.`],
 ['PAPPU','Fifty thousand dollars a day... that is more than forty lakh rupees. From one floor.'],
 ['YOU','And Vicky Sir sits at the back with a cash box on his desk, counting it.'],
 ['TIGER','Who guards it?'],
 ['YOU','Nobody on the floor. But the Cyber Crime Cell rings in, pretending to be marks. Ask one of them for money and the place gets raided.'],
 ['BUNTY','So the money comes in through the phones, goes up to Vicky, and from Vicky up to the Naag Syndicate.'],
 ['KAKA','And the streets round the building keep it safe. Their boys on the corners keep the police and everybody else away.'],
 ['BUNTY','Then that is where we hit them. Not the floor. The streets. Take their corners one by one, and that money has nowhere safe to go.'],
 ['BUNTY','Keep the headset, Kevin. When the time comes, we want someone inside.'],
 ['YOU','The streets first. Got it.'],
 ...GEAR_LINES]};
// what the crew sends you to buy before the turf war (also Bunty's call, for anyone who sat at the table before this was said)
const GEAR_LINES=[['TIGER','Not with what you are carrying now. Their corner boys have real guns. You need something serious.'],
 ['YOU','Ramu has a back room full of them.'],
 ['TIGER','Ramu\'s junk jams after three shots. And forget Appa Heights, Little Bengaluru and Dharavi: every gun shop there sells to the Naag, and tells them who is buying.'],
 ['KAKA','Chor Bazaar Arms. Down south, in Parel. The old man keeps one AK-47 under the counter for people who know to ask.'],
 ['TIGER','Ask him for the thing under the counter. Say Tiger sent you. Bring cash.'],
 ['PAPPU','And med kits. Not chai and bandages. Proper med kits, from a hospital. Three at least.'],
 ['BUNTY','Keep them in your pocket, not in your stomach. When a bullet finds you in the middle of a fight, you patch up right there and keep going.'],
 ['YOU','An AK from Chor Bazaar, three med kits from a hospital. Then the streets.']];
const GEAR_CALL=[['BUNTY','Kevin. One more thing before we start anything with the Naag. Tiger says you are carrying toys.'],
 ['BUNTY','Their corner boys have real guns. And forget Appa Heights, Little Bengaluru and Dharavi: every gun shop there sells to the Naag, and tells them who is buying.'],
 ['BUNTY','Go to Chor Bazaar Arms, down south in Parel. The old man keeps one AK-47 under the counter. Ask for the thing under the counter. Say Tiger sent you.'],
 ['BUNTY','And Pappu says med kits. Proper ones, from a hospital. Three at least. Keep them on you and patch up in the middle of a fight.'],
 ['YOU','An AK from Chor Bazaar, three med kits from a hospital. Got it.']];
const GEAR_KITS=3;
const akForSale=()=>{const c=ch2();return !!c&&['gearcall','gear','plan','plancall','brief',...NG_STEPS].includes(c.s)};   // Chor Bazaar Arms brings out the AK (js/shops.js)
const CREW_MEET=[['YOU','Bunty. Did you call me this morning?'],
 ['BUNTY','Call you? I have been asleep since the police boat left. Why?'],
 ['YOU','Someone on your number said the inspector\'s boss wanted a lakh. I sent it. Then he called back laughing. Naag Syndicate.'],
 ['KAKA','Naag. The snake people.'],
 ['BUNTY','Sit down. Everybody sit down. Nobody leaves this island until we have talked this through.'],
 ['PAPPU','They are not small, bhai. Scam call centres all over the city. Fake bank calls, fake police calls, fake tech support. Grandmothers lose their pensions to them every day.'],
 ['TIGER','Their biggest floor is in Little Bengaluru. SAFE-NET GLOBAL, on the Outer Ring Road. Hundreds of phones, day and night.'],
 ['KAKA','And the streets around it are theirs too. Their boys on every corner, their cut from every shop.'],
 ['YOU','So what do we do? Call the police?'],
 ['BUNTY','We ARE the people the police are looking for.'],
 ['BUNTY','No. They took one lakh from my crew, using my name. So we take their territory. Street by street, corner by corner.'],
 ['TIGER','A gang war.'],
 ['BUNTY','A gang war. And when the streets are ours, SAFE-NET GLOBAL is ours. Their phones, their money, all of it.'],
 ['KAKA','First we need eyes inside. Their floor manager, Vicky Sir, hires anybody with a mouth and a headset.'],
 ['BUNTY','That is you. Get to Little Bengaluru, get a job on that floor, and learn who is who. Then we move.'],
 ['YOU','Undercover at SAFE-NET. Got it.']];
function ch2Ring(ms){ch2DueAt=performance.now()+ms;if(typeof ringFrom!=='undefined')ringFrom=Math.min(ringFrom,ch2DueAt)}
function ch2Call(){const c=ch2();if(!c||!ch2DueAt||performance.now()<ch2DueAt||chEnd)return null;
 return c.s==='call'?{who:'BUNTY',lines:FAKE_CALL,id:'ch2fake'}:c.s==='sent'?{who:'BUNTY',lines:NAAG_CALL,id:'ch2naag'}:c.s==='shift'&&area!=='shop'?{who:'BUNTY',lines:SHIFT_CALL,id:'ch2shift',ride:true}:c.s==='gearcall'&&area!=='shop'?{who:'BUNTY',lines:GEAR_CALL,id:'ch2gear'}:null}
{const j0=jobCall;jobCall=function(){return ch2Call()||j0()}}   // rings like a side-job call (js/jobs.js, js/phone.js)
{const d0=jobCallDone;jobCallDone=function(id){const c=ch2();
 if(id==='ch2fake'){c.s='ask';ch2DueAt=0;writeSave();setTimeout(()=>think(`${inr(CH2_ASK)} to Bunty on BuckMe. The Phone app's BuckMe, Send.`,3600),400);return}
 if(id==='ch2shift'){c.s='report';ch2DueAt=0;writeSave();setTimeout(()=>think('Back to Moti Tapu. The crew wants to hear how SAFE-NET works.',3600),400);return}   // then the phone asks: shall the boat come?
 if(id==='ch2gear'){c.s='gear';ch2DueAt=0;writeSave();setTimeout(()=>think('An AK-47 from Chor Bazaar Arms in Parel, and three med kits from a hospital.',3800),400);return}
 if(id==='ch2naag'){c.s='banner';ch2DueAt=0;writeSave();
  setTimeout(()=>{if(page==='phone'&&ph)closePhone();ch2Start()},60);return}
 d0(id)}}
// sending the lakh: all at once or a bit at a time, and he nags for the rest
{const s0=sendMoney;sendMoney=function(){const c=ch2();if(!(c&&c.s==='ask'&&ph.payee==='BUNTY'))return s0();
 const amt=Number(ph.amt||0);if(!amt){ph.err='Enter an amount';return}if(amt>(save.money||0)){ph.err='Not enough money';return}
 save.money-=amt;save.txns=save.txns||[];save.txns.push({to:'BUNTY',amt,at:Date.now()});c.paid=(c.paid||0)+amt;ph.view='paid';ph.paid={who:'BUNTY',amt};ph.err='';
 if(c.paid>=CH2_ASK){c.s='sent';ch2Ring(9000);setTimeout(()=>{sms('BUNTY','Received. Good boy. Very good.');think('New message from Bunty.',2400)},2200)}
 else{const left=CH2_ASK-c.paid;setTimeout(()=>{sms('BUNTY',`${inr(amt)}? I said ONE LAKH. ${inr(left)} more. Now.`);think('New message from Bunty.',2400)},2500)}
 writeSave()}}
// calling "Bunty" back while the lakh is owed gets the same man; once it is paid, the number is dead
{const c0=startCall;startCall=function(who){c0(who);const c=ch2();if(who!=='BUNTY'||!c||!ph||!ph.call)return;
 if(c.s==='ask'){ph.call.lines=[['BUNTY',`Why are you calling? Every minute you wait, the price goes up. BuckMe. ${inr(CH2_ASK-(c.paid||0))}. Now.`]];ph.call.ride=false}
 else if(c.s==='sent'){ph.call.lines=[['PHONE','The number you have dialled is switched off. Please try again later.']];ph.call.ride=false}}}
// ---------- Chapter 2 starts ----------
function ch2Start(){held.clear();target=null;ch2Ban={at:performance.now()}}
function ch2Home(){   // in full black: wherever you were, you are on Moti Tapu outside your house
 if(driving)exitVehicle(true);if(typeof clearWanted==='function')clearWanted();doorFade=null;
 if(area==='locker')lockerLeave();
 if(area!=='island')enterArea('island');padOutside();
 const c=ch2();c.s='meet';save.chapter=2;save.area='island';save.pos=herePos();saveGame()}
const CH2_HOME=7,CH2_END=9.6;
function snake(y,t,dirn){   // a cobra slithering along the rail
 const head=dirn>0?-200+((t*260)%(W+600)):W+200-((t*260)%(W+600));
 for(let i=34;i>=0;i--){const sx=head-dirn*i*14,sy=y+Math.sin(t*6-i*.5)*9,r=i<3?11:Math.max(4,10-i*.15);
  disc(sx,sy,r,i%2?'#1f5a2c':'#2c7a3a');if(i%4===0)disc(sx,sy,r*.45,'#d8c24a')}
 const hy=y+Math.sin(t*6)*9;disc(head+dirn*6,hy,13,'#2c7a3a');disc(head+dirn*12,hy-4,2.5,'#f2e04a');disc(head+dirn*12,hy+4,2.5,'#f2e04a');
 if(Math.sin(t*9)>.2)line([[head+dirn*18,hy],[head+dirn*30,hy],[head+dirn*36,hy-4]],'#d03030',2)}   // the tongue
function chapterTwo(){const t=ch2Age();
 if(t>=CH2_HOME&&!ch2Ban.home){ch2Ban.home=1;ch2Home()}
 if(t>=CH2_END){ch2Ban=null;think('Bunty never called. The crew needs to hear this. The table, now.',4200);return}
 const bars=80*ease(prog(t,0,.6))*(1-ease(prog(t,8,1.2)));
 shade(.72*prog(t,0,.6));
 const come=prog(t,.4,.8);
 if(come&&t<7){const hit=t>1.45&&t<1.8?(1.8-t)*20:0;
  x.save();x.translate((back(come)-1)*1500,Math.sin(t*80)*hit);
  rect(-40,232,W+80,256,'#020604');rect(-40,242,W+80,236,'#0e2416');rect(-40,254,W+80,212,'#123020');   // dark, venom green
  for(let r=0;r<9;r++)for(let i=0;i<34;i++){x.beginPath();x.arc(i*40+(r%2)*20,268+r*22,18,0,Math.PI);x.strokeStyle='rgba(80,160,90,.09)';x.lineWidth=2;x.stroke()}   // scales
  rect(-40,262,W+80,4,'#8fd16a');rect(-40,454,W+80,4,'#8fd16a');
  const drop=prog(t,1.05,.4);
  if(drop){x.save();x.globalAlpha=drop;x.translate(640,310);const z=1+(1-drop*drop)*1.6;x.scale(z,z);
   label('CHAPTER 2',6,39,92,'#000');label('CHAPTER 2',0,33,92,'#d8ffb0');x.restore()}
  const rule=330*ease(prog(t,1.6,.5));rect(640-rule,361,rule*2,3,'#8fd16a');
  if(rule){x.save();x.translate(640,362.5);x.rotate(.785);rect(-8,-8,16,16,'#8fd16a');x.restore()}
  x.globalAlpha=prog(t,2,.6);label('THE NAAG SYNDICATE',640,407,34,'#f2ffe6');
  x.globalAlpha=prog(t,2.8,.6);label('They took one lakh in Bunty\'s name. Now take their territory.',641,440,19,'#000');label('They took one lakh in Bunty\'s name. Now take their territory.',640,439,19,'#bfe8a8');
  x.globalAlpha=1;x.restore();
  x.save();x.globalAlpha=come;snake(240,t,1);snake(474,t+1.3,-1);x.restore()}
 const black=t<CH2_HOME?prog(t,5.6,1.2):1-prog(t,8,1.6);
 if(black){x.save();x.globalAlpha=black;rect(0,0,W,H,'#000');x.restore()}
 if(t>6.2&&t<8.6){x.save();x.globalAlpha=Math.min(prog(t,6.2,.5),1-prog(t,8.1,.5));label('Moti Tapu. The crew is at the table.',640,370,26,'#e8dcc0');x.restore()}
 rect(0,0,W,bars,'#000');rect(0,H-bars,W,bars,'#000')}
// ---------- the meeting at the table ----------
{const h0=heistE;heistE=function(){const c=ch2();if(c&&c.s==='report'&&nearCrew()){held.clear();target=null;   // telling the crew how the floor works
  salimCut={lines:REPORT_LINES(),i:0,at:performance.now()+200,end:()=>{c.s='gear';saveGame();setTimeout(()=>think('An AK-47 from Chor Bazaar Arms, and three med kits from a hospital. Then the turf war.',4200),300)}};return true}
 if(c&&c.s==='meet'&&nearCrew()){held.clear();target=null;
  salimCut={lines:CREW_MEET,i:0,at:performance.now()+200,end:()=>{c.s='met';saveGame();
   setTimeout(()=>think('SAFE-NET GLOBAL, Little Bengaluru. Get a job on that floor. The boat will take me now.',4200),300)}};return true}
 return h0()}}
{const d0=drawIslandOver;drawIslandOver=function(wt){d0(wt);const c=ch2();
 if(c&&(c.s==='meet'||c.s==='report')&&nearCrew()&&!paused&&!(heistOpen()&&!(save.heist||{}).pay)){const t=ISL.table;gt(`${K('E')}: TALK TO THE CREW`,t.x+t.w/2,t.y-40,26,'#7ff0ad')}}}
// ---------- nobody leaves the island ----------
const CH2_STAY=['Bunty: Nobody leaves this island until we have talked. The table.','The boatman shakes his head. "Bunty says nobody goes anywhere today."',
 'Not before I tell the crew what happened. They are at the table.'];
{const b0=boatE;boatE=function(){if(ch2Locked()&&area==='island'&&atIslandBoat()&&boatPromptText()){think(CH2_STAY[Math.floor(Math.random()*CH2_STAY.length)],3200);return true}return b0()}}
{const p0=boatPromptText;boatPromptText=function(){const t=p0();return t&&ch2Locked()&&area==='island'?'THE CREW IS WAITING AT THE TABLE':t}}
{const t0=teleport;teleport=function(i){const to=TELEPORTS[i]&&TELEPORTS[i][1]().area;
 if(ch2Locked()&&!['island','motihome','academy'].includes(to)){think('Not yet. Nobody leaves Moti Tapu until I have talked to the crew.',3000);return}t0(i)}}   // the cheats too
// ---------- the goal line and the map ----------
{const g0=goalText;goalText=function(){const c=ch2();if(!c||area==='island'&&typeof raidOn==='function'&&raidOn())return g0();
 if(c.s==='call')return 'CHAPTER 1 COMPLETE';
 if(c.s==='ask'){const left=CH2_ASK-(c.paid||0),m=save.money||0;return `GOAL: SEND BUNTY ${inr(left)} ON BUCKME`+(m<left?` · YOU HAVE ${inr(m)}`:'')}
 if(c.s==='sent')return "GOAL: WAIT FOR BUNTY'S CALL";
 if(c.s==='banner'||c.s==='meet')return 'CHAPTER 2: MEET THE CREW AT THE TABLE · NOBODY LEAVES MOTI TAPU';
 if(c.s==='met')return 'CHAPTER 2: GET A JOB AT SAFE-NET GLOBAL · LITTLE BENGALURU';
 if(c.s==='shift')return area==='shop'?'CHAPTER 2: SHIFT DONE · HEAD BACK OUT':"CHAPTER 2: WAIT FOR BUNTY'S CALL";
 if(c.s==='report')return area==='island'||area==='motihome'||area==='academy'?'CHAPTER 2: TELL THE CREW AT THE TABLE HOW SAFE-NET WORKS':'CHAPTER 2: BACK TO MOTI TAPU · THE CREW IS WAITING';
 if(c.s==='gearcall')return area==='shop'?'CHAPTER 2: THE TURF WAR WITH THE NAAG SYNDICATE':"CHAPTER 2: BUNTY'S CALLING";
 if(c.s==='gear')return 'CHAPTER 2: GEAR UP · '+gearLeft().join(' · ');
 return 'CHAPTER 2: THE TURF WAR WITH THE NAAG SYNDICATE'}}
{const j0=jobBlips;jobBlips=function(){const out=j0(),c=ch2();if(c&&c.s==='met'&&!scSave().shifts)out.push([CALLC.door,'job','CHAPTER 2: SAFE-NET GLOBAL']);
 if(c&&c.s==='gear'&&MAIN){if(!c.gun){const g=MAIN.shops.find(s=>s.name==='CHOR BAZAAR ARMS');if(g)out.push([g,'job','CHAPTER 2: THE AK-47'])}   // the gun shop, and the nearest hospital
  if(!c.kits){const h=MAIN.clinics.map(q=>q.shop).filter(Boolean).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(h&&area==='dharavi')out.push([h,'job','CHAPTER 2: MED KITS'])
   else if(h)out.push([MAIN.clinics[0].shop,'job','CHAPTER 2: MED KITS'])}}
 return out}}
// the Naag man's face on the dialogue box: shades, a gold chain and the snake inked up his neck
{const f0=face;face=function(who,a,b){if(who!=='NAAG'){f0(who,a,b);return}
 rect(a,b,120,120,'#0f2a18');rect(a+25,b+88,70,32,'#141414');disc(a+60,b+55,32,'#a8714a');x.beginPath();x.arc(a+60,b+44,33,Math.PI,0);x.fillStyle='#0c0a08';x.fill();
 rect(a+36,b+46,22,11,'#050505');rect(a+62,b+46,22,11,'#050505');rect(a+56,b+49,8,3,'#050505');line([[a+46,b+72],[a+60,b+76],[a+74,b+70]],'#17100c',5);
 line([[a+40,b+96],[a+60,b+104],[a+80,b+96]],'#e0b030',3);line([[a+78,b+70],[a+86,b+80],[a+80,b+90],[a+88,b+100]],'#2c7a3a',4)}}
// ---------- gearing up: the AK and the med kits ----------
function gearCheck(){const c=ch2();let news='';
 if(!c.gun&&ownsGun('ak47')){c.gun=1;news=c.kits?'':`The AK-47. Now ${GEAR_KITS} med kits from a hospital.`}
 if(!c.kits&&medkits()>=GEAR_KITS){c.kits=1;news=c.gun?'':'Three med kits. Now the AK-47 from Chor Bazaar Arms.'}
 if(c.gun&&c.kits){c.s='plan';c.geared=1;writeSave();setTimeout(()=>{if(save.phone){sms('BUNTY','Tiger says you are ready. Good. Lie low. When we move on the Naag, you will hear it from me.');think('Geared up. New message from Bunty.',3200)}else think('Geared up. The crew will call when it is time.',3200)},900);return}
 if(news){writeSave();setTimeout(()=>think(news,3400),900)}}
const gearLeft=()=>{const c=ch2(),out=[];if(!c.gun)out.push('AK-47 · CHOR BAZAAR ARMS, PAREL');if(!c.kits)out.push(`MED KITS ${Math.min(medkits(),GEAR_KITS)}/${GEAR_KITS} · A HOSPITAL`);return out};
// ---------- every frame ----------
(function ch2Loop(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){const c=ch2();
  if(!c&&save.ch1Done&&!chEnd){save.ch2={s:'call',paid:0};writeSave()}   // home after Chapter 1: his call is coming
  else if(c&&(c.s==='call'||c.s==='sent')&&!ch2DueAt&&!chEnd)ch2Ring(c.s==='call'?6000:4000);
  else if(c&&c.s==='banner'&&!ch2Ban&&!salimCut&&!voyage&&!doorFade)ch2Start()
  else if(c&&c.s==='met'&&scSave().shifts>0){c.s='shift';writeSave()}   // the first full shift on the floor: Bunty wants to hear about it
  else if(c&&c.s==='shift'&&!ch2DueAt&&area!=='shop'&&page!=='scam')ch2Ring(7000)
  else if(c&&c.s==='plan'&&!c.geared){c.s='gearcall';writeSave()}   // sat at the table before the crew talked about guns: Bunty rings with it
  else if(c&&c.s==='gearcall'&&!ch2DueAt&&area!=='shop'&&page!=='scam')ch2Ring(5000)
  else if(c&&c.s==='gear')gearCheck()}   // out of the building, a few seconds later   // closed the game during the banner: it plays again
 requestAnimationFrame(ch2Loop)})(performance.now());
