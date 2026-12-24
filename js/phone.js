// Your smartphone, once you have bought one at NEW SAI MOBILE in Govandi. M takes it out and puts it away
// (the game pauses while it is out). It will not turn on until you buy the 1-month prepaid plan at the same shop.
// Apps: Messages, Phone and BuckMe (your wallet). Once the phone is on, your money only shows in BuckMe.
const PH_NET='NETWORK';
let ph=null;   // the open phone: {view, sel, thread, back, call:{who, lines, i, at}, hits:[{r, act}]}
if(save.phone==='keypad')save.phone='smart';   // the keypad phone is no longer sold: saves that had one get the smartphone
const phoneOn=()=>!!(save.phone&&save.recharged);
// ---------- messages ----------
function sms(from,text){save.sms=save.sms||[];save.sms.push({from,text,read:false,at:Date.now()});writeSave()}
const unread=()=>(save.sms||[]).filter(m=>!m.read).length;
function phoneArrived(){   // you just bought the phone
 if(phoneOn())phoneTurnsOn();else setTimeout(()=>think("It won't turn on. I need the 1-month prepaid plan.",3200),3400)}
function phoneRecharged(){phoneTurnsOn()}
function firstTexts(){sms(PH_NET,'Welcome! Your 1-month plan is active: unlimited calls and texts.');
 sms('BUNTY','Heard you finally got a phone. Worli Dock. I will meet you outside the station. Crew is waiting. Do not be late.')}
function phoneTurnsOn(){   // the first time it switches on: the network, then Bunty
 if(!(save.sms||[]).length)firstTexts();
 setTimeout(()=>think(keyOrTap('The phone is on. New messages: press M.','The phone is on. New messages: tap the phone button.'),3200),3400);ringFrom=performance.now()+7000}
// ---------- Bunty's call: what you need before you leave for Worli Dock ----------
// The first time the phone is on, Bunty rings (and keeps ringing until you answer with M). He wants ₹10,000 in your
// BuckMe and the machine pistol from Ramu's back room. The goal line tracks both.
const NEED_CASH=10000,NEED_GUN='smg';
let ringFrom=performance.now()+6000,ringRumbleAt=0;
// ---------- the savings account ----------
// Once you have ₹10,000 and the machine pistol, Bunty rings again: he wants the ₹10,000 moved into a BuckMe savings
// account, kept apart from your spending money (and locked there until the job). Only then does the city open up.
const haveBoth=()=>(save.money||0)>=NEED_CASH&&ownsGun(NEED_GUN);
const saved=()=>(save.savings||0)>=NEED_CASH;
const ready=()=>saved()&&ownsGun(NEED_GUN);
const savingsDue=()=>!!save.buntyBriefed&&!saved()&&haveBoth();    // Bunty's second call is due
const canSave=()=>!!save.savingsCall&&!saved();                     // the "move to savings" button shows in BuckMe
function moveToSavings(){if((save.money||0)<NEED_CASH){ph.err=`You need ₹${NEED_CASH} to move`;return}
 save.money-=NEED_CASH;save.savings=(save.savings||0)+NEED_CASH;save.txns=save.txns||[];save.txns.push({to:'SAVINGS',amt:NEED_CASH,at:Date.now()});ph.err='';ph.sel=0;writeSave();
 setTimeout(()=>sms('BUNTY','Saw it. Ten thousand, put away. Good boy. Now it stays there till the job. Worli Dock.'),2500)}
if(save.freeRoam&&!saved())delete save.freeRoam;   // saves from before the savings account: the city opens once the money is in savings
// ---------- until the ₹10,000 is in savings: no trains, and Bunty keeps you in Dharavi, Govandi and the outskirts ----------
// Once it is in, both lift for good.
function freeRoam(){if(cheats.roam)return true;
 if(!save.freeRoam&&saved()&&screen==='game'){save.freeRoam=1;writeSave();
  setTimeout(()=>think('Ten thousand in savings. Bunty is off my back, the trains are running, and the whole city is open.',4400),600)}
 return!!save.freeRoam}
const BUNTY_BACK=['Where do you think you are going? You stay in Dharavi till I see my ten thousand.','Did I say you could leave? Turn around. Ten thousand first.',
 'I have boys on every road out. Back to Dharavi.','Out of town? With what money? Get back and earn it.'];
const BUNTY_SAVE=['You have the money and you are already running? Savings first. BuckMe. Now.','Turn around. That ten thousand goes into savings before you go anywhere.',
 'Cash in your pocket gets spent. Put it in savings, then we talk.'];
let leashTrail=[],leashAt=-1e9,buntySays=null;   // leashTrail: where you were, a moment ago, still inside
let tpFree=false;   // teleported past the leash with the cheats: it lets you be until you come back yourself
function buntyLeash(){if(area!=='dharavi'||paused||freeRoam()||inChapter()||auto)return;const now=performance.now();
 if(!inMainland(P.x,P.y)&&!inSouth(P.x,P.y)){tpFree=false;if(!leashTrail.length||now-leashTrail[leashTrail.length-1].at>250){leashTrail.push({x:P.x,y:P.y,at:now});if(leashTrail.length>12)leashTrail.shift()}return}
 if(tpFree)return;
 const back=leashTrail.find(q=>now-q.at>900)||leashTrail[0]||{...OUTSIDE};leashTrail=[];   // back where you were a second ago
 if(driving){const c=driving;c.x=back.x;c.y=back.y;c.ang+=Math.PI;c.v0=0;P.x=c.x;P.y=c.y;dir=c.ang;if(typeof unstick==='function')unstick(c)}
 else{P.x=back.x;P.y=back.y;dir+=Math.PI}
 held.clear();target=null;follow(true);leashAt=now;
 const lines=haveBoth()?BUNTY_SAVE:BUNTY_BACK;if(!buntySays||now-buntySays.at>6000)buntySays={at:now,text:lines[Math.floor(Math.random()*lines.length)]};rumble(300,.6,.4)}
function buntyLeashHud(){const now=performance.now(),f=1-(now-leashAt)/600;if(f>0)rect(0,0,W,H,`rgba(0,0,0,${f})`);   // a quick blackout: dragged back
 if(!buntySays||now-buntySays.at>5000)return;const a=cl(Math.min((now-buntySays.at)/250,(5000-(now-buntySays.at))/400));
 x.save();x.globalAlpha=a;panel(GAP,540,W-GAP*2,160);face('BUNTY',GAP*2,560);label('BUNTY',180,576,22,'#ff6a4a','left');
 x.font='bold 27px system-ui,sans-serif';x.fillStyle='#fff4d6';x.textAlign='left';wrap(buntySays.text,180,620,W-180-GAP*2,36);x.restore()}
let dueSeen=false;
function callDue(){if(!save.buntyBriefed)return true;if(typeof jobCall==='function'&&jobCall())return true;   // a side-job call (js/jobs.js)
const d=savingsDue()&&!save.savingsCall;
 if(d&&!dueSeen)ringFrom=Math.max(ringFrom,performance.now()+4000);dueSeen=d;return d}   // he rings a few seconds after you have both
const ringing=()=>phoneOn()&&callDue()&&performance.now()>ringFrom&&screen==='game'&&call.phase==='done'&&!inChapter();
const BRIEFING=[['BUNTY','Finally, a phone that works. Listen carefully.'],
 ['BUNTY','Before you come to Worli Dock, I want ₹10,000 in your BuckMe. The boatman, the crew, the job: it all costs.'],
 ['YOU','Ten thousand? Where am I supposed to get that?'],
 ['BUNTY','You live in Dharavi. Figure it out.'],
 ['BUNTY','Quickest way? Steal cars. There is a smuggler, Salim, way up the coast north of Govandi, hidden in the mangroves. He pays cash for anything with wheels.'],
 ['BUNTY','Take the north roads out of town, then the mud tracks all the way up. Drive it straight into his shed. I am putting his place on your map.'],
 ['BUNTY','And get yourself an automatic pistol. Ramu has a machine pistol in his back room. A Glock will not cut it for this job.'],
 ['YOU','Ten thousand and a machine pistol. Got it.'],
 ['BUNTY','Do not show up without both.']];
const SAVINGS_CALL=[['BUNTY','Ten thousand and Ramu\'s machine pistol. Not bad, for a Dharavi boy.'],
 ['BUNTY','Now listen. Cash in your pocket gets spent. Chai, cars, chappals, gone.'],
 ['BUNTY','Open BuckMe and move the ten thousand into a savings account. Separate from your spending money. That is the job money.'],
 ['YOU','And then?'],
 ['BUNTY','Then the trains are yours. Any station, any line: just get to Worli Dock. I will be waiting outside the station.'],
  ['YOU','Savings, then the train to Worli Dock. Got it.'],
 ['BUNTY','Not before the money is in. I will know.']];
function goalText(){
 if(!save.phone)return 'GOAL: GET A PHONE IN GOVANDI';
 if(!phoneOn())return 'GOAL: BUY A PREPAID PLAN FOR THE PHONE';
 if(!save.buntyBriefed)return "GOAL: ANSWER BUNTY'S CALL";
 if(!saved()&&haveBoth())return save.savingsCall?'GOAL: MOVE ₹10,000 INTO BUCKME SAVINGS':"GOAL: ANSWER BUNTY'S CALL";
 if(!ready()&&!save.motiTapu)return `GOAL: ₹10,000 IN BUCKME ${(save.money||0)>=NEED_CASH?'✓':'✗'} · MACHINE PISTOL ${ownsGun(NEED_GUN)?'✓':'✗'}`;
 if(save.motiTapu)return (typeof heistGoal==='function'&&heistGoal(true))||(typeof jobsGoal==='function'&&jobsGoal())||(typeof heistGoal==='function'&&heistGoal())||'COMING SOON';   // the bank job (js/heist.js)
 if(save.copsDone)return 'GOAL: TAKE THE BOAT TO MOTI TAPU';
 if(save.atBoat)return 'GOAL: GET ON THE BOAT';
 if(save.buntyMet)return 'GOAL: FOLLOW BUNTY TO THE BOAT';
 return 'GOAL: TAKE THE TRAIN TO WORLI DOCK'}
let ringBox=null;   // where it says so: a finger can answer right there (js/touch.js)
function phoneRingHud(){if(!ringing()||paused)return;const now=performance.now(),pulse=.5+.5*Math.sin(now/120);
 ringSound();if(now-ringRumbleAt>2600){ringRumbleAt=now;rumble(400,.25,.35)}
 const jc=typeof jobCall==='function'&&jobCall(),txt=`${jc?jc.who:'BUNTY'} CALLING  ·  ${keyOrTap(K('M')+': ANSWER','TAP TO ANSWER')}`;x.font='bold 18px system-ui,sans-serif';const w=x.measureText(txt).width+70;
 ringBox={x:640-w/2,y:GAP,w,h:40,at:now};rect(640-w/2,GAP,w,40,'rgba(0,0,0,.8)');rect(640-w/2,GAP,w,3,`rgba(52,199,89,${.5+pulse*.5})`);
 x.beginPath();x.arc(640-w/2+24,GAP+20,11,0,7);x.fillStyle='#34c759';x.fill();label('✆',640-w/2+24,GAP+25,14,'#fff');label(txt,640+14,GAP+26,18,'#fff4d6')}
// ---------- calls ----------
const CONTACTS=[['BUNTY','Crew']];
for(const k of ['sms','txns'])if(save[k])save[k]=save[k].filter(m=>m.from!=='CUSTOMER CARE'&&m.to!=='CUSTOMER CARE');   // customer care is gone
function callLines(who){
 save.buntyCalls=(save.buntyCalls||0)+1;writeSave();
 if(save.motiTapu)return area==='motihome'?[['BUNTY','You are in your own house and you are calling me? Go to sleep.']]:area==='island'||area==='academy'?[['BUNTY','You are on the island already. Want me to send someone to walk you to your house?']]:[['BUNTY','Where are you? Never mind. Say the word and the Jai Malhar comes for you.'],['BUNTY','Straight to your own front door on Moti Tapu.']];   // after Moti Tapu: Bunty fetches you (js/island.js)
 if(save.buntyBriefed&&!saved()&&haveBoth())return [['BUNTY','Why are you calling me? Open BuckMe and put the ten thousand in savings.']];
 if(save.buntyBriefed&&!ready())return [[['BUNTY','Have you got the ten thousand and the machine pistol? No? Then why are you calling me?']],[['BUNTY','₹10,000 in BuckMe and Ramu\'s machine pistol. Not one rupee less.']]][save.buntyCalls%2];
 if(save.buntyCalls===1)return[['BUNTY','Look who has a phone now!'],['YOU','Where exactly do I find you?'],['BUNTY','Worli Dock station. Come out the front and I will find you. I have a boat.'],['BUNTY','And come alone. If anyone follows you, the job is off.'],['YOU','Got it.']];
 return [[['BUNTY','Why are you calling me? Worli Dock station. Go!']],[['BUNTY','Every call is a call someone can listen to. Just get here.']],[['BUNTY','Still not at Worli Dock? The crew is getting impatient.']]][save.buntyCalls%3]}
function startCall(who){ph.view='call';ph.call={who,lines:callLines(who),i:0,at:performance.now(),ride:who==='BUNTY'&&!!save.motiTapu&&area!=='motihome'}}
function callNext(){const c=ph.call;if(performance.now()-c.at<500)return;if(++c.i>=c.lines.length){if(c.job)jobCallDone(c.job);if(c.briefing){save.buntyBriefed=true;writeSave();setTimeout(()=>think('₹10,000 and a machine pistol. Salim\'s place is on the map.',3400),400)}
  if(c.savings){save.savingsCall=1;writeSave();setTimeout(()=>think('Move the ₹10,000 into savings: the BuckMe app on my phone.',3400),400)}if(c.ride){ph.view='ride';ph.sel=0;ph.err='';ph.call=null;return}   // then the question: take me home?
  ph.view=ph.back||'home';ph.call=null;return}c.at=performance.now()}
// ---------- BuckMe: sending money to your contacts ----------
const PAY_MAX=999999;
function sendMoney(){const amt=Number(ph.amt||0),who=ph.payee;
 if(!amt){ph.err='Enter an amount';return}
 if(amt>(save.money||0)){ph.err='Not enough money';return}
 save.money-=amt;save.txns=save.txns||[];save.txns.push({to:who,amt,at:Date.now()});writeSave();ph.view='paid';ph.paid={who,amt};ph.err='';
 setTimeout(()=>{sms(who,amt<100?`₹${amt}? What am I supposed to do with that?`:amt<1000?`Got your ₹${amt}. That covers chai for the crew.`:`₹${amt}! Now THAT is respect. See you at Worli Dock.`);think('New message from Bunty.',2400)},2500)}
function payKey(k){   // typing an amount
 if(/^[0-9]$/.test(k)){if((ph.amt+k).length<=6&&!(ph.amt===''&&k==='0'))ph.amt+=k;ph.err='';return true}
 if(k==='backspace'){if(ph.amt)ph.amt=ph.amt.slice(0,-1);else phoneBack();return true}
 return false}
// ---------- opening, closing and moving around ----------
const APPS=[['Messages','msgs','#34c759','✉'],['Phone','contacts','#0a84ff','✆'],['BuckMe','wallet','#6a2f9a','₹'],['Bomb Broz','bombs','#c0392b','✹'],['Scooter Bros','valet','#ff9f0a','']];
const HOME_APPS_NOW=()=>APPS.filter(a=>a[1]==='bombs'?save.bombBroz:a[1]==='valet'?save.metSalim:true);   // Scooter Bros: from Salim (js/locker.js)   // Bomb Broz: installed with your first C4 (js/bombs.js)
const BUCKME_ICON=new Image();BUCKME_ICON.src='assets/buckme.png?v=20261202c';   // the wallet app's icon
function openPhone(){if(!save.phone||screen!=='game'||call.phase==='talk'||inChapter()||doorFade)return;
 if(!phoneOn()){think("It won't turn on. I need the 1-month prepaid plan from the phone shop.",3000);return}
 if(!paused)pauseGame();page='phone';ph={view:'home',sel:0,hits:[]};
 if(ringing()&&typeof jobCall==='function'&&jobCall()){const jc=jobCall();ph.back='home';ph.view='call';ph.call={who:jc.who,lines:jc.lines,i:0,at:performance.now(),job:jc.id,ride:!!jc.ride&&area!=='motihome'};return}   // a side-job call (js/jobs.js)
 if(ringing()){const first=!save.buntyBriefed;ph.back='home';ph.view='call';ph.call={who:'BUNTY',lines:first?BRIEFING:SAVINGS_CALL,i:0,at:performance.now(),briefing:first,savings:!first}}}   // answering Bunty's call
function closePhone(){ph=null;page='main';resumeGame()}
function bombBrozFire(list){if(area!=='dharavi'){ph.err='No signal in here. Get outside.';return}   // set off from Bomb Broz: put the phone away and watch
 detonateC4(list);closePhone();think(list.length>1?`Setting off ${list.length} C4...`:'Setting it off...',1600)}
function phoneBack(){if(ph.view==='home')closePhone();else if(ph.view==='thread')ph.view='msgs';else if(ph.view==='call')callNext();
 else if(ph.view==='payTo'||ph.view==='paid'){ph.view='wallet';ph.sel=0}else if(ph.view==='payAmt'){ph.view='payTo';ph.err=''}
 else{ph.sel=Math.max(0,HOME_APPS_NOW().findIndex(a=>a[1]===ph.view));ph.view='home'}}
const threads=()=>{const out=[];for(const m of save.sms||[])if(!out.includes(m.from))out.push(m.from);return out.reverse()};   // newest conversation first
const viewCount=()=>ph.view==='ride'?2:ph.view==='valet'?(valet?0:stored().length):ph.view==='bombs'?(placedC4().length?placedC4().length+1:0):ph.view==='wallet'?(canSave()?2:1):ph.view==='payTo'?CONTACTS.length:ph.view==='home'?HOME_APPS_NOW().length:ph.view==='msgs'?threads().length:ph.view==='contacts'?CONTACTS.length:0;
function phoneSelect(){
 if(ph.view==='ride'){if(ph.sel===0)rideHome();else{ph.view=ph.back||'home';ph.sel=0}return}
 if(ph.view==='valet'){valetOrder(ph.sel);return}
 if(ph.view==='bombs'){const L=placedC4();if(!L.length)return;bombBrozFire(ph.sel===0?L:[L[ph.sel-1]]);return}
 if(ph.view==='wallet'){if(canSave()&&ph.sel===0)moveToSavings();else{ph.view='payTo';ph.sel=0}return}
 if(ph.view==='payTo'){ph.payee=CONTACTS[ph.sel][0];ph.amt='';ph.err='';ph.view='payAmt';return}
 if(ph.view==='payAmt'){sendMoney();return}
 if(ph.view==='paid'){ph.view='wallet';ph.sel=0;return}
 if(ph.view==='home'){ph.view=HOME_APPS_NOW()[ph.sel][1];ph.sel=0;ph.back='home';ph.err=''}
 else if(ph.view==='msgs'){const t=threads()[ph.sel];if(t){ph.view='thread';ph.thread=t;for(const m of save.sms)if(m.from===t)m.read=true;writeSave()}}
 else if(ph.view==='contacts'){ph.back='contacts';startCall(CONTACTS[ph.sel][0])}
 else if(ph.view==='call')callNext();
 else if(ph.view==='thread'&&ph.thread==='BUNTY'){ph.back='thread';startCall('BUNTY')}}   // reply by calling him
function phoneKey(k){
 if(k==='m'){closePhone();return}
 if(ph.view==='payAmt'&&payKey(k))return;
 if(['escape','backspace','p','q'].includes(k)){phoneBack();return}
 if(['enter','e',' '].includes(k)){phoneSelect();return}
 if(ph.view==='thread'&&['arrowdown','s','arrowup','w'].includes(k)){ph.scroll=Math.min(ph.scroll??0,1e8)+(['arrowdown','s'].includes(k)?80:-80);return}   // reading back through a conversation
 const n=viewCount();if(!n)return;const cols=ph.view==='home'?2:1;ph.follow=true;
 if(['arrowdown','s'].includes(k))ph.sel=Math.min(n-1,ph.sel+cols);else if(['arrowup','w'].includes(k))ph.sel=Math.max(0,ph.sel-cols);
 else if(cols>1&&['arrowright','d'].includes(k))ph.sel=(ph.sel+1)%n;else if(cols>1&&['arrowleft','a'].includes(k))ph.sel=(ph.sel+n-1)%n}
function phoneTap(px,py){const h=ph.hits.find(h=>px>=h.r.x&&px<=h.r.x+h.r.w&&py>=h.r.y&&py<=h.r.y+h.r.h);if(h){h.act();return}
 const b=PH_BODY;if(px<b.x||px>b.x+b.w||py<b.y||py>b.y+b.h)closePhone()}
// ---------- drawing ----------
const PH_BODY={x:490,y:60,w:300,h:600},PH_SCREEN={x:504,y:104,w:272,h:510};
function phWrap(txt,w,size){x.font=`bold ${size}px system-ui,sans-serif`;const out=[];let line='';
 for(const word of txt.split(' ')){const t=line?line+' '+word:word;if(x.measureText(t).width>w&&line){out.push(line);line=word}else line=t}if(line)out.push(line);return out}
const phHit=(r,act)=>ph.hits.push({r,act});
function phScrollBar(s,y0,vis,total){if(total<=vis)return;const h=Math.max(30,vis*vis/total),y=y0+(vis-h)*cl(ph.scroll/(total-vis));rr(s.x+s.w-7,y,4,h,2,'rgba(0,0,0,.3)')}   // only when there is more to see
const clock=()=>gameClock();   // the game's own time (js/daynight.js)
function phoneScreenUI(){
 const s=PH_SCREEN,T={bg:'#f2f2f7',fg:'#111',sub:'#6e6e73',hi:'#0a84ff',hiFg:'#fff',row:52};
 if(ph.sv!==ph.view){ph.sv=ph.view;ph.scroll=ph.view==='thread'?1e9:0;ph.follow=true}   // a new screen starts at the top (a conversation: at the newest message)
 x.save();x.beginPath();x.roundRect(s.x,s.y,s.w,s.h,18);x.clip();rect(s.x,s.y,s.w,s.h,T.bg);
 // status bar: signal, the time, battery
 const sb=24;rect(s.x,s.y,s.w,sb,'rgba(0,0,0,.04)');label(clock(),s.x+s.w/2,s.y+sb-6,13,T.fg);
 for(let i=0;i<4;i++)rect(s.x+10+i*5,s.y+sb-6-i*3,3,4+i*3,i<2?T.fg:'rgba(0,0,0,.2)');   // two bars of signal: it is Dharavi
 x.strokeStyle=T.fg;x.lineWidth=1.5;x.strokeRect(s.x+s.w-30,s.y+sb-15,20,10);rect(s.x+s.w-28,s.y+sb-13,10,6,T.fg);
 const top=s.y+sb,title=t=>{rect(s.x,top,s.w,40,'#fff');label(t,s.x+s.w/2,top+27,17,T.fg);
  label('‹ Back',s.x+10,top+27,15,T.hi,'left');phHit({x:s.x,y:top,w:90,h:40},phoneBack);return top+48};
 const list=(items,y0)=>{const vis=s.y+s.h-6-y0,total=items.length*T.row,max=Math.max(0,total-vis);   // a list that scrolls when it is longer than the screen
  if(ph.follow!==false){const sy=ph.sel*T.row;if(sy<ph.scroll)ph.scroll=sy;if(sy+T.row>ph.scroll+vis)ph.scroll=sy+T.row-vis}   // keys: keep the picked row in sight
  ph.scroll=Math.max(0,Math.min(max,ph.scroll||0));x.save();x.beginPath();x.rect(s.x,y0-4,s.w,vis+4);x.clip();
  items.forEach(([a,b,badge],i)=>{const y=y0+i*T.row-ph.scroll,on=i===ph.sel,r={x:s.x+6,y,w:s.w-12,h:T.row-6};if(y+T.row<y0||y>y0+vis)return;
   rr(r.x,r.y,r.w,r.h,10,on?T.hi:'#fff');label(a,r.x+10,y+22,17,on?T.hiFg:T.fg,'left');if(b)label(b,r.x+10,y+40,12,on?T.hiFg:T.sub,'left');
   if(badge){x.beginPath();x.arc(r.x+r.w-16,y+r.h/2,10,0,7);x.fillStyle='#ff3b30';x.fill();label(String(badge),r.x+r.w-16,y+r.h/2+5,12,'#fff')}
   const t0=Math.max(r.y,y0),t1=Math.min(r.y+r.h,y0+vis);if(t1>t0)phHit({x:r.x,y:t0,w:r.w,h:t1-t0},()=>{ph.sel=i;phoneSelect()})});
  x.restore();phScrollBar(s,y0,vis,total)};
 if(ph.view==='home'){const g=x.createLinearGradient(0,s.y,0,s.y+s.h);g.addColorStop(0,'#1f3b73');g.addColorStop(1,'#7a3f8c');x.fillStyle=g;x.fillRect(s.x,top,s.w,s.h-sb);
  label(clock(),s.x+s.w/2,top+70,48,'#fff');label('Grand Theft India',s.x+s.w/2,top+96,13,'rgba(255,255,255,.7)');
  HOME_APPS_NOW().forEach(([n,v,col,icon],i)=>{const last=i===HOME_APPS_NOW().length-1&&HOME_APPS_NOW().length%2,cx=s.x+s.w/2+(last?0:i%2?62:-62),cy=top+170+Math.floor(i/2)*120,r={x:cx-40,y:cy-40,w:80,h:100};
   if(i===ph.sel)rr(cx-48,cy-48,96,118,20,'rgba(255,255,255,.22)');if(v==='wallet'&&BUCKME_ICON.complete&&BUCKME_ICON.naturalWidth){x.save();x.beginPath();x.roundRect(cx-36,cy-36,72,72,18);x.clip();x.drawImage(BUCKME_ICON,cx-36,cy-36,72,72);x.restore()}
   else if(v==='valet')scooterIcon(cx,cy)
   else{rr(cx-36,cy-36,72,72,18,col);label(icon,cx,cy+14,36,'#fff')}label(n,cx,cy+58,14,'#fff');
   if(v==='msgs'&&unread()){x.beginPath();x.arc(cx+34,cy-34,12,0,7);x.fillStyle='#ff3b30';x.fill();label(String(unread()),cx+34,cy-29,13,'#fff')}
   phHit(r,()=>{ph.sel=i;phoneSelect()})})}
 else if(ph.view==='msgs'){const y=title('Messages'),t=threads();
  if(!t.length)label('No messages',s.x+s.w/2,y+40,17,T.sub);
  list(t.map(f=>{const ms=save.sms.filter(m=>m.from===f),last=ms[ms.length-1].text;return[f,last.length>28?last.slice(0,28)+'…':last,ms.filter(m=>!m.read).length]}),y)}
 else if(ph.view==='thread'){const y0=title(ph.thread),vis=s.y+s.h-(ph.thread==='BUNTY'?56:6)-y0;   // the conversation, as bubbles: scrolls, newest at the bottom
  const ms=save.sms.filter(m=>m.from===ph.thread).map(m=>{const ls=phWrap(m.text,s.w-70,15);return{ls,bh:ls.length*19+14}}),total=ms.reduce((a,m)=>a+m.bh+8,0),max=Math.max(0,total-vis);
  ph.scroll=Math.max(0,Math.min(max,ph.scroll??max));let y=y0-ph.scroll;x.save();x.beginPath();x.rect(s.x,y0-4,s.w,vis+4);x.clip();
  for(const m of ms){if(y+m.bh>y0-4&&y<y0+vis){rr(s.x+8,y,s.w-50,m.bh,14,'#e5e5ea');m.ls.forEach((l,i)=>label(l,s.x+20,y+24+i*19,15,T.fg,'left'))}y+=m.bh+8}
  x.restore();phScrollBar(s,y0,vis,total);
  if(ph.thread==='BUNTY'){const r={x:s.x+8,y:s.y+s.h-50,w:s.w-16,h:40};rr(r.x,r.y,r.w,r.h,20,T.hi);label('✆  Call Bunty',r.x+r.w/2,r.y+26,15,T.hiFg);phHit(r,phoneSelect)}}
 else if(ph.view==='contacts'){list(CONTACTS,title('Phone'))}
 else if(ph.view==='bombs'){const y=title('Bomb Broz'),L=placedC4();   // the detonator: every C4 you have planted, how far and which way, and the big red button
  rect(s.x,y-8,s.w,s.h-(y-8-s.y),'#1b1b1d');
  if(ph.err){label(ph.err,s.x+s.w/2,y+22,13,'#ff8a80')}
  if(!L.length){label('No C4 planted',s.x+s.w/2,y+70,17,'#a1a1a6');label(bombCount('remote')?`${bombCount('remote')} in your bag: pick it in the`:'Buy C4 at Parle Arms, Link Road.',s.x+s.w/2,y+96,12,'#a1a1a6');if(bombCount('remote'))label('weapon wheel and throw it.',s.x+s.w/2,y+112,12,'#a1a1a6')}
  else{const all={x:s.x+14,y:y+(ph.err?34:10),w:s.w-28,h:56},on=ph.sel===0,blink=Math.sin(performance.now()/120)>0;
   rr(all.x,all.y,all.w,all.h,28,on?'#ff3b30':'#8e1f18',on?'#ffd0c8':null,2);label(`✹  DETONATE ALL (${L.length})`,all.x+all.w/2,all.y+35,17,'#fff');phHit(all,()=>{ph.sel=0;phoneSelect()});
   const dirs=['E','SE','S','SW','W','NW','N','NE'],row=44,max=Math.floor((s.y+s.h-12-(all.y+all.h+12))/row),first=Math.max(0,Math.min(ph.sel-1-max+1,L.length-max));
   L.slice(first,first+max).forEach((t,k)=>{const i=first+k,yy=all.y+all.h+12+k*row,r={x:s.x+8,y:yy,w:s.w-16,h:row-6},hot=ph.sel===i+1,d=Math.hypot(t.x-P.x,t.y-P.y),
     a=Math.round(Math.atan2(t.y-P.y,t.x-P.x)/(Math.PI/4)+8)%8,far=area==='dharavi'?(d<60?'right here':`${Math.round(d/20)} m ${dirs[a]}`):'?';
    rr(r.x,r.y,r.w,r.h,10,hot?'#3a3a3c':'#2c2c2e',hot?'#ff3b30':null,2);x.beginPath();x.arc(r.x+18,r.y+r.h/2,6,0,7);x.fillStyle=blink?'#40ff70':'#1a5a2a';x.fill();
    label(`C4 #${i+1}`,r.x+34,r.y+18,15,'#fff','left');label(t.car?'stuck to a car':far,r.x+34,r.y+33,12,'#a1a1a6','left');label('BOOM',r.x+r.w-12,r.y+25,13,hot?'#ff3b30':'#8e8e93','right');
    phHit(r,()=>{ph.sel=i+1;phoneSelect()})})}}
 else if(ph.view==='valet')valetScreen(s,title('Scooter Bros'),T);
 else if(ph.view==='ride')rideScreen(s,top,T);   // js/island.js   // js/locker.js
 else if(ph.view==='wallet'){const y=title('BuckMe');   // the wallet app: the only place your money shows once the phone is on
  label('Spending',s.x+14,y+20,14,T.sub,'left');label('₹'+(save.money??0),s.x+14,y+54,34,'#1a8f3c','left');
  // the savings account, apart from your spending money: a button to move the ₹10,000 in, once Bunty has asked
  const sv={x:s.x+8,y:y+68,w:s.w-16,h:46},cs=canSave(),hot=cs&&ph.sel===0;
  rr(sv.x,sv.y,sv.w,sv.h,10,hot?'#6a2f9a':'#fff',cs?'#6a2f9a':null,2);
  if(cs){label(`Move ₹${NEED_CASH} to savings`,sv.x+sv.w/2,sv.y+20,15,hot?'#fff':'#6a2f9a');label(ph.err||'Savings: ₹'+(save.savings||0),sv.x+sv.w/2,sv.y+38,12,ph.err?(hot?'#ffd0d0':'#c0392b'):hot?'#e6d6f2':T.sub);phHit(sv,()=>{ph.sel=0;moveToSavings()})}
  else{label('Savings'+(saved()?'  🔒':''),sv.x+10,sv.y+29,15,T.fg,'left');label('₹'+(save.savings||0),sv.x+sv.w-10,sv.y+29,17,'#6a2f9a','right')}
  const b={x:s.x+14,y:y+124,w:s.w-28,h:44},bs=cs?1:0,bon=cs&&ph.sel===bs;rr(b.x,b.y,b.w,b.h,22,bon?'#3d1660':'#6a2f9a');label('↗  Send money',b.x+b.w/2,b.y+28,16,'#fff');phHit(b,()=>{ph.view='payTo';ph.sel=0});
  label('RECENT',s.x+14,y+192,11,T.sub,'left');const tx=(save.txns||[]).slice(-4).reverse();
  if(!tx.length)label('No payments yet',s.x+14,y+216,14,T.sub,'left');
  tx.forEach((p,i)=>{const yy=y+202+i*40;rr(s.x+8,yy,s.w-16,34,8,'#fff');label(p.from?'From '+p.from:p.to==='SAVINGS'?'To savings':'To '+p.to,s.x+18,yy+22,14,T.fg,'left');label((p.from?'+₹':'-₹')+p.amt,s.x+s.w-18,yy+22,14,p.from?'#1a8f3c':p.to==='SAVINGS'?'#6a2f9a':'#c0392b','right')})}
 else if(ph.view==='payTo'){list(CONTACTS.map(([n])=>[n,'BuckMe · 98•••• 4471']),title('Send to'))}
 else if(ph.view==='payAmt'){const y=title('Send to '+ph.payee);   // the amount, a keypad, quick amounts
  label('₹'+(ph.amt||'0'),s.x+s.w/2,y+52,40,ph.amt?T.fg:T.sub);label(ph.err||`You have ₹${save.money??0}`,s.x+s.w/2,y+76,13,ph.err?'#c0392b':T.sub);
  [50,100,500].forEach((v,i)=>{const r={x:s.x+18+i*82,y:y+90,w:74,h:30};rr(r.x,r.y,r.w,r.h,15,'#e5e5ea');label('₹'+v,r.x+r.w/2,r.y+20,13,T.fg);phHit(r,()=>{ph.amt=String(v);ph.err=''})});
  '123456789⌫0'.split('').forEach((k,i)=>{const c=i%3,r=Math.floor(i/3),q={x:s.x+18+c*82,y:y+132+r*48,w:74,h:42};rr(q.x,q.y,q.w,q.h,10,'#fff');label(k,q.x+q.w/2,q.y+28,20,T.fg);
   phHit(q,()=>payKey(k==='⌫'?'backspace':k))});
  const go={x:s.x+18+2*82,y:y+132+3*48,w:74,h:42};rr(go.x,go.y,go.w,go.h,10,'#6a2f9a');label('Send',go.x+go.w/2,go.y+27,15,'#fff');phHit(go,sendMoney)}
 else if(ph.view==='paid'){const y=title('BuckMe');x.beginPath();x.arc(s.x+s.w/2,y+90,44,0,7);x.fillStyle='#34c759';x.fill();label('✓',s.x+s.w/2,y+108,50,'#fff');
  label('₹'+ph.paid.amt+' sent',s.x+s.w/2,y+180,26,T.fg);label('to '+ph.paid.who,s.x+s.w/2,y+206,15,T.sub);
  const b={x:s.x+40,y:y+240,w:s.w-80,h:42};rr(b.x,b.y,b.w,b.h,21,T.hi);label('Done',b.x+b.w/2,b.y+27,16,'#fff');phHit(b,phoneSelect)}
 else if(ph.view==='call'){const c=ph.call,[who,line]=c.lines[c.i];   // a call: who is talking, and what they say
  rect(s.x,top,s.w,s.h-sb,'#1c1c1e');label(c.who,s.x+s.w/2,top+60,24,'#fff');
  label('00:'+String(Math.min(59,Math.floor((performance.now()-c.at)/1000)+c.i*4)).padStart(2,'0'),s.x+s.w/2,top+86,14,'#a1a1a6');
  label(who==='YOU'?'You:':who+':',s.x+14,top+140,13,'#a1a1a6','left');
  phWrap(line,s.w-30,16).forEach((l,i)=>label(l,s.x+14,top+164+i*22,16,'#fff','left'));
  x.beginPath();x.arc(s.x+s.w/2,s.y+s.h-62,32,0,7);x.fillStyle='#ff3b30';x.fill();label('✆',s.x+s.w/2,s.y+s.h-50,30,'#fff');
  label(keyOrTap('ENTER','TAP')+(c.i<c.lines.length-1?': next':': hang up'),s.x+s.w/2,s.y+s.h-12,12,'#a1a1a6');phHit({x:s.x,y:s.y+sb,w:s.w,h:s.h-sb},callNext)}
 x.restore()}
function phoneScreenDraw(){ph.hits=[];rect(0,0,W,H,'rgba(8,5,2,.6)');const b=PH_BODY;
 x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=40;x.shadowOffsetY=12;rr(b.x,b.y,b.w,b.h,40,'#0d0d0f');x.restore();
 rr(b.x+2,b.y+2,b.w-4,b.h-4,38,null,'#3a3a3c',2);rr(b.x+b.w/2-40,b.y+18,80,14,7,'#000');   // the slab and its camera notch
 phoneScreenUI();
 label(byTouch()?(ph.view==='call'?'':ph.view==='payAmt'?'TYPE AN AMOUNT WITH THE KEYS · ✕: BACK':'TAP TO OPEN · DRAG TO SCROLL · ✕: BACK'):ph.view==='payAmt'?'TYPE AN AMOUNT · ENTER: SEND · BACKSPACE: DELETE · ESC: BACK':'ARROWS / CLICK · ENTER: OPEN · ESC: BACK · M: PUT AWAY',640,H-14,13,'#e8dcc0')}
// ---------- scrolling: the mouse wheel, or drag the screen (a tap still taps) ----------
// Caught on the window before the canvas sees it, so a drag that starts on a row scrolls instead of opening it.
const gamePt=e=>{const d=pxr();return{px:(e.clientX*d-ox)/S,py:(e.clientY*d-oy)/S}};
const onPhoneScreen=(px,py)=>screen==='game'&&paused&&page==='phone'&&ph&&inR(px,py,PH_SCREEN);
let scrollPress=null;   // {kind:'phone'|'cheats', x, y, s0, moved}
addEventListener('wheel',e=>{if(screen!=='game')return;const {px,py}=gamePt(e),d=(e.deltaMode===1?40:e.deltaMode===2?400:1)*e.deltaY*.6;
 if(onPhoneScreen(px,py)){e.preventDefault();ph.scroll=(ph.scroll>=1e8?0:ph.scroll||0)+d;ph.follow=false;return}
 if(!paused&&cheatHit(px,py)&&win.state==='open'){e.preventDefault();cheatScroll(d)}},{passive:false});
addEventListener('pointerdown',e=>{if(screen!=='game')return;const {px,py}=gamePt(e);
 if(onPhoneScreen(px,py)){e.stopPropagation();scrollPress={kind:'phone',x:px,y:py,s0:Math.min(ph.scroll||0,1e8),moved:false};return}
 if(!paused&&win.state==='open'&&cheatHit(px,py)&&py-win.y>TOP){e.stopPropagation();scrollPress={kind:'cheats',x:px,y:py,s0:win.scroll||0,moved:false}}},{capture:true});
addEventListener('pointermove',e=>{const p=scrollPress;if(!p)return;const {px,py}=gamePt(e),dy=py-p.y;if(Math.abs(dy)>8)p.moved=true;if(!p.moved)return;
 if(p.kind==='phone'&&ph){ph.scroll=p.s0-dy;ph.follow=false}else if(p.kind==='cheats'){win.scroll=p.s0;cheatScroll(-dy)}},{capture:true});
addEventListener('pointerup',()=>{const p=scrollPress;scrollPress=null;if(!p||p.moved)return;   // it never moved: a tap
 if(p.kind==='phone'&&ph)phoneTap(p.x,p.y);else if(p.kind==='cheats')cheatTap(p.x,p.y)},{capture:true});
addEventListener('pointercancel',()=>scrollPress=null,{capture:true});
