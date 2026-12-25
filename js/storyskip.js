// Skipping to any part of the story: the STORY tab of the cheats window (js/cheats.js). Loaded after js/chapter2.js.
// STORY lists every part in order, from the phone ringing in your house to SAFE-NET GLOBAL blowing up. Pick one
// and storyGo(n) does three things:
//  storyStop    ends whatever is going on: calls, talks, films, fights, the raid, a bank robbery, a game in the park
//  storyState   makes the save what it is when you play up to that part: everything before it is done, it and everything
//               after it is not. So it goes back as well as forwards, and the story carries on from there by itself
//  tpTo         puts you where that part happens (js/cheats.js)
// Your cars, clothes, skills, fitness and other guns stay as they are, and money is never taken away: it is only topped up
// when a part needs more than you have. If a part sends you out for something you already own (the phone, Ramu's machine
// pistol, the AK-47, med kits), that one thing goes back, or there would be nothing left to do.
// A new part of the story: add a row to STORY, say what being past it means in storyState, and how to tell in storyNow.
const crewSpot=()=>({area:'island',x:ISL.table.x+ISL.table.w/2,y:ISL.table.y+ISL.table.h+240,dir:-Math.PI/2});   // at the crew's table on Moti Tapu
const gateSpot=()=>({area:'island',x:ISL.mid,y:ISL.wall.y+ISL.wall.h-420,dir:Math.PI/2});   // inside the compound, looking down at the gate
const jettySpot=()=>({area:'dharavi',x:BUNTY_BERTH.x,y:BUNTY_BERTH.y-120,dir:Math.PI/2});   // beside the Jai Malhar
const padSpot=()=>({area:'motihome',...PAD.spawn,dir:-Math.PI/2});
const tpSpot=name=>TELEPORTS.find(t=>t[0]===name)[1]();
const shopSpot=name=>{const s=MAIN.shops.find(q=>q.name===name);return{area:'dharavi',x:s.x,y:s.y}};
const STORY=[   // [id, what it is called, a few words more, where you stand]; a row of one is a heading
 ['CHAPTER 1: THE BIG HEIST'],
 ['call','The phone rings','A new game, at home',()=>({area:'house',...START,dir:Math.PI/2})],
 ['ch1','Chapter 1 begins','The title, then your Glock',()=>({area:'house',...START,dir:Math.PI/2})],
 ['phone','Get a phone','From Dharavi to Govandi',()=>tpSpot('OUTSIDE HOME')],
 ['plan','Switch the phone on','The prepaid plan',()=>tpSpot('GOVANDI PHONE SHOP')],
 ['brief','Bunty\'s first call','What he wants you to bring',()=>tpSpot('GOVANDI PHONE SHOP')],
 ['salim','Meet Salim','Stolen cars for ₹10,000',()=>tpSpot('SALIM\'S YARD')],
 ['ramu','Ramu\'s back room','The machine pistol',()=>tpSpot('GUN SHOP')],
 ['save','Bunty\'s second call','₹10,000 into savings',()=>tpSpot('GUN SHOP')],
 ['train','The city opens up','A train to Worli Dock',()=>tpSpot('DHARAVI METRO')],
 ['bunty','Bunty at the station','Follow him to his boat',()=>tpSpot('WORLI DOCK')],
 ['boat','The police on the jetty','Pay them or fight them',jettySpot],
 ['cross','The boat trip','Across to Moti Tapu',jettySpot],
 ['house','Your new house','Bunty shows you round',padSpot],
 ['THE SIDE JOBS'],
 ['jobs','Bunty\'s three friends','He rings with the jobs',jettySpot],
 ['jramu','Ramu\'s job','See him in his shop',()=>tpSpot('GUN SHOP')],
 ['shetty','Shetty on the red line','Blow up his train',()=>redLine()],
 ['jsalim','Salim\'s job','See him in his garage',()=>tpSpot('SALIM\'S YARD')],
 ['bike','A clean modded bike','Find one in Appa Heights',()=>tpSpot('APPA HEIGHTS')],
 ['jdon','Machhi Bhai\'s job','See him at the fish auction',()=>({area:'dharavi',x:DON.x,y:DON.y+120,dir:-Math.PI/2})],
 ['pinto','Pinto\'s ice truck','Burn it at Sassoon Dock',()=>({area:'dharavi',x:PINTO.x-700,y:PINTO.y,dir:0})],
 ['back','Bunty calls you back','All three jobs done',()=>tpSpot('WORLI DOCK')],
 ['THE BANK JOB'],
 ['table','The plan','The crew at the table',crewSpot],
 ['bank','Rob the bank','On the bike, bombs ready',()=>({area:'dharavi',x:BANK.cx,y:BANK.D(330),dir:Math.PI/2})],
 ['chase','The police chase','To the dock with the gold',()=>({area:'dharavi',x:BANK.cx,y:BANK.fy-260,dir:Math.PI})],
 ['gold','Counting the gold','Back on Moti Tapu',crewSpot],
 ['raid','The police raid','They land on Moti Tapu',gateSpot],
 ['end1','Chapter 1 complete','The closing scene',gateSpot],
 ['CHAPTER 2: THE NAAG SYNDICATE'],
 ['fake','A call from Bunty?','He wants ₹1,00,000',padSpot],
 ['lakh','Send the money','₹1,00,000 on BuckMe',padSpot],
 ['naag','He calls back','It was never Bunty',padSpot],
 ['ch2','Chapter 2 begins','The title',padSpot],
 ['meet','The crew meets','Nobody leaves the island',crewSpot],
 ['job','Undercover','A job at SAFE-NET GLOBAL',()=>tpSpot('SAFE-NET GLOBAL')],
 ['shift','After your first shift','Bunty rings',()=>tpSpot('SAFE-NET GLOBAL')],
 ['report','Tell the crew','How SAFE-NET works',crewSpot],
 ['gear','Gear up','An AK-47 and med kits',()=>shopSpot('CHOR BAZAAR ARMS')],
 ['ready','Ready for the turf war','Bunty rings with a plan',padSpot],
 ['plan2','The plan','The crew at the table',crewSpot],
 ['posts','The four guard posts','Round SAFE-NET GLOBAL',()=>tpSpot('SAFE-NET GLOBAL')],
 ['last','One more shift','In like any other day',()=>tpSpot('SAFE-NET GLOBAL')],
 ['swap','Money for C4','On Vicky Sir\'s desk',()=>tpSpot('SAFE-NET GLOBAL')],
 ['boom','Blow it up','Tell the crew at the table',crewSpot],
 ['taken','The Naag lose it','The story so far ends here',crewSpot]];
const SPARTS=STORY.filter(q=>q.length>1),SIX=Object.fromEntries(SPARTS.map((q,i)=>[q[0],i]));   // the parts without the headings, and each one's number
// ---------- ending whatever is going on ----------
function storyStop(){const now=performance.now();
 if(driving)exitVehicle(true);
 salimCut=null;tour=null;auto=null;target=null;held.clear();triggerHeld=false;thought=null;doorFade=null;fare=null;workout=null;derailing=null;   // talks, walks and minigames
 chEnd=null;ch2Ban=null;chEndWait=0;voyage=null;copChoice=null;bShout=null;
 if(cops){for(const o of cops.list)if(o.mob)MOB.delete(o.mob);cops=null}   // the police on the jetty
 raidClear();raidWait=raidRetry=0;if(HR||BANK.open)heistReset();calmDown();clearWanted();SC_RAID=0;   // the raid, the bank job, the wanted level, the raid on the call centre
 ngReset();ngCut=null;ngDueAt=0;   // the guard posts and the film (js/naag.js)
 GF=null;AQG=null;BBG=null;   // golf, and the games in the parks
 bt=null;isl.b=null;isl.mode=null;isl.toldDoor=0;yardSalim=null;salimAt=null;salimWalk=null;bikeGreeted=false;   // Bunty and Salim go back to where they belong
 for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].pinto||PARKED[i].story&&!PARKED[i].reg)PARKED.splice(i,1);   // Pinto's truck, and the bike from the last skip
 call={phase:'done',line:0,at:-1e9,tries:0};ph=null;
 ringFrom=now+2500;dueSeen=false;jobDueAt=jobQueueAt=meetAt=ch2DueAt=0;buntySays=null;leashTrail=[];tpFree=false;
 koAt=attackedAt=-1e9;hp=maxHp();save.hp=Math.round(hp)}
// ---------- the save, as it is when you get to part n ----------
const LATER=[['save',/^BUNTY: Saw it\. Ten|^to SAVINGS/],['shetty',/^(RAMU:|from RAMU)/],['bike',/Dubai client/],['pinto',/MACHHI BHAI/],['gold',/^(KAKA:|from KAKA)/],   // the messages and payments that belong to a part: gone again when you go back to it
 ['lakh',/^BUNTY: (Received\. Good|.*ONE LAKH)|^to BUNTY 100000/],['gear',/^BUNTY: Tiger says/],['swap',/^from VICKY SIR/],['boom',/^NAAG: One floor/]];
function storyState(n){const past=id=>n>SIX[id],at=id=>n===SIX[id],took=[];   // past: that part is over
 const flag=(on,...ks)=>{for(const k of ks){if(on)save[k]=save[k]||1;else delete save[k]}};
 const drop=id=>{const had=ownsGun(id);if(id==='glock19')delete save.glock19;save.guns=(save.guns||[]).filter(g=>g!==id);save.stash=(save.stash||[]).filter(g=>g!==id);if(save.equipped===id)save.equipped='fists';return had};
 const arm1=id=>{if(!ownsGun(id)||(save.stash||[]).includes(id))giveWeapon(id,true)};   // in your hands, not in the trunk
 const atLeast=m=>{if((save.money||0)<m)save.money=m};
 const skipped=!save.buntyMet;   // never been with Bunty to his boat
 // the first call, the Glock, the phone
 flag(past('call'),'chapter1CallDone');if(past('ch1'))arm1('glock19');else drop('glock19');
 if(past('phone'))save.phone=save.phone||'smart';else delete save.phone;
 flag(past('plan'),'recharged');
 if(!past('plan'))delete save.sms;else if(!(save.sms||[]).length){firstTexts();for(const m of save.sms)m.read=true}
 for(const [id,re] of LATER)if(!past(id)){if(save.sms)save.sms=save.sms.filter(m=>!re.test(m.from+': '+m.text));
  if(save.txns)save.txns=save.txns.filter(t=>!re.test((t.from?'from '+t.from:'to '+t.to)+' '+t.amt))}
 // Bunty's errands
 flag(past('brief'),'buntyBriefed');flag(past('salim'),'metSalim','lockerTold');flag(past('ramu'),'metRamu');
 if(past('ramu'))arm1(NEED_GUN);else if(drop(NEED_GUN))took.push('The machine pistol is back with Ramu.');
 flag(past('save'),'savingsCall','freeRoam');if(past('save'))save.savings=Math.max(save.savings||0,NEED_CASH);else delete save.savings;
 // the boat and the island
 flag(past('bunty'),'buntyMet','atBoat');flag(past('boat'),'copsDone');if(!past('boat'))delete save.copsFought;
 if(at('boat')||at('cross')){if(skipped)save.worliCheat=1}else if(!past('boat'))delete save.worliCheat;   // skipped all that? Bunty noticed (js/island.js)
 flag(past('cross'),'motiTapu');flag(past('house'),'padTour','padSeen');
 if(!!save.homeMoved!==past('house')){flag(past('house'),'homeMoved');oldHomePaint()}
 // the side jobs, the bank, the raid
 const job=(see,go)=>!past(see)?1:!past(go)?2:DONE;
 if(past('jobs')){save.jobs={v:2,called:1,ramu:job('jramu','shetty'),salim:job('jsalim','bike'),don:job('jdon','pinto')};if(past('back'))save.jobs.back=save.jobs.backCall=1}else delete save.jobs;
 const h=save.heist||{},bars=h.bars||12;
 if(!past('table'))delete save.heist;
 else save.heist=!past('chase')?{stage:1}:at('gold')?{stage:1,pay:bars}:{stage:2,pay:0,bars,total:bars*HEIST.bar,...(past('raid')?{raid:1}:{})};
 flag(past('raid'),'ch1Finished');flag(past('end1'),'ch1Done');
 // Chapter 2
 const s=['fake','lakh','naag','ch2','meet','job','shift','report','gear','ready','plan2','posts','last','swap','boom','taken'].findIndex(at);
 if(s<0)delete save.ch2;else save.ch2={s:['call','ask','sent','banner','meet','met','shift','report','gear','plan','brief','posts','inside','swap','away','taken'][s],paid:past('lakh')?CH2_ASK:0,...(past('gear')?{gun:1,kits:1,geared:1}:{}),...(past('plan2')?{posts:past('posts')?[1,1,1,1]:[0,0,0,0]}:{}),...(past('swap')?{rang:1}:{})};
 if(past('ch2'))save.chapter=2;else delete save.chapter;
 if(!past('job'))delete save.scam;else if(!scSave().shifts)Object.assign(scSave(),{shifts:1,best:900,total:Math.round(900*SC_RATE*SC_CUT),calls:3});
 if(at('last'))save.ch2.from=scSave().shifts;   // the shift that counts is the next one
 if(at('gear')){if(drop('ak47'))took.push('The AK-47 is back under the counter.');if(medkits()){delete save.medkits;if(save.equipped==='medkit')save.equipped='fists';took.push('The med kits are gone too.')}}
 if(past('gear')){arm1('ak47');save.medkits=Math.max(medkits(),GEAR_KITS)}
 // what a part needs you to have
 atLeast(at('plan')?500:at('ramu')?NEED_CASH+5000:at('save')?NEED_CASH:at('boat')?2000:at('fake')||at('lakh')?CH2_ASK:at('gear')?30000:0);
 if(at('shetty')){needBombs('gelatin',2);if(save.closed)delete save.closed.WESTERN}if(at('bank'))needBombs('sticky',2);
 if(!past('bunty'))cheats.roam=false;   // that switch means "no Bunty"
 return took}
function needBombs(id,n){save.bombs=save.bombs||{};save.bombs[id]=Math.max(save.bombs[id]||0,n);if(!onWheel(id)){save.skills=save.skills||{};save.skills.carry=1}}
// ---------- the parts that need more than a save and a place ----------
function redLine(){   // on the platform at Dharavi, by the track the next red line train comes in on: it is a few seconds away
 const t=['n','s'].map(d=>({d,w:nextAt('WESTERN','metro',d).wait})).filter(q=>q.w>0).sort((a,b)=>a.w-b.w)[0];if(t.w>8)trainT+=t.w-8;
 const f=STATIONS.metro.faces.find(q=>q.line==='WESTERN'&&q.dir===t.d),up=f.side==='up';
 return{area:'station',station:'metro',x:doorX(1,1),y:up?f.y-R-70:f.y+f.h+R+70,dir:up?Math.PI/2:-Math.PI/2}}
function storyBike(spots,ang){   // a modded bike, in the first of these places with room for it
 const c={...modSpawn(BIKE_MODS[0],0,true),hp:100,free:1,empty:1,v0:0,zone:'dharavi',ang,story:1,cheat:1};
 const ok=q=>!wallAt(q.x,q.y,ang,c)&&!carAt(q.x,q.y,ang,c),q=spots.find(ok)||freeSpot(spots[0].x,spots[0].y,(x,y)=>!ok({x,y}));
 c.x=q.x;c.y=q.y;PARKED.push(c);return c}
const STORY_THEN={
 call(){call={phase:'wait',line:0,at:0,tries:0};lastRing=0;sceneStart=performance.now()},
 ch1(){call.at=performance.now()},   // the banner
 cross(){startVoyage('island')},
 bank(){const said=thought;getIn(storyBike([{x:P.x,y:P.y},{x:P.x,y:P.y-120},{x:P.x+170,y:P.y}],Math.PI/2));thought=said},   // on it, not beside it: the one you ride is the one that is saved
 raid(){raidWait=performance.now()+3000},
 chase(){const now=performance.now();getIn(storyBike([{x:P.x,y:P.y},{x:P.x,y:P.y+90},{x:P.x-260,y:P.y}],Math.PI));   // the bank already robbed, the gold on the bike
  HR={on:true,at:now,alarm:now,bars:8,popAt:now,cops:[],copsSaid:1,duds:[],stuck:null,chase:null,waveAt:now+60000};BANK.open=true;fillRect(BANK.vaultDoor,0);chaseStart()}};
let storyLast=null;   // {n, was}: the part you skipped to, and what storyWhere() made of it
function storyGo(n){if(screen!=='game'||paused||n<0||n>=SPARTS.length)return;const [id,name,,at]=SPARTS[n];
 storyStop();const took=storyState(n);tpTo(at());
 think([`Skipped to: ${name}.`,...took].join(' '),took.length?3800:2200);if(STORY_THEN[id])STORY_THEN[id]();
 if(V3.on){V3.view.yaw=driving?driving.ang:dir;V3.snap()}   // the camera behind you, also after a short hop
 save.area=area;save.pos=herePos();saveGame();storyLast={n,was:storyWhere()}}
// ---------- which part you are at ----------
function storyWhere(){const j=save.jobs||{},h=save.heist||{},c=save.ch2,id=
 c?{call:'fake',ask:'lakh',sent:'naag',banner:'ch2',meet:'meet',met:'job',shift:'shift',report:'report',gearcall:'gear',gear:'gear',plan:'ready',plancall:'ready',brief:'plan2',posts:'posts',inside:'last',swap:'swap',away:'boom',boom:'boom',taken:'taken'}[c.s]:
 save.ch1Done?'fake':save.ch1Finished?'end1':h.stage>=2?'raid':h.pay?'gold':HR&&HR.chase?'chase':h.stage?'bank':
 save.motiTapu?(!save.padTour?'house':!j.called?'jobs':j.ramu===1?'jramu':j.ramu!==DONE?'shetty':j.salim===1?'jsalim':j.salim!==DONE?'bike':j.don===1?'jdon':j.don!==DONE?'pinto':j.back?'table':'back'):
 save.copsDone?'cross':save.atBoat?'boat':save.buntyMet||bt?'bunty':saved()?'train':
 save.buntyBriefed?(haveBoth()?'save':save.metSalim?'ramu':'salim'):phoneOn()?'brief':save.phone?'plan':
 !save.chapter1CallDone?'call':save.glock19?'phone':'ch1';
 return SIX[id]??0}
function storyNow(){const w=storyWhere();if(storyLast&&storyLast.was!==w)storyLast=null;return storyLast?storyLast.n:w}   // some parts look alike in the save: then it is the one you picked, until something changes
// ---------- the tab ----------
CTABS.push(['STORY',()=>{const now=storyNow(),near=(d,t,none)=>{const q=SPARTS[now+d];return{k:'btn',name:t,sub:q?q[1]:none,cols:2,go:()=>storyGo(storyNow()+d)}};let i=0;
 return[{k:'head',name:'YOU ARE AT  ·  '+SPARTS[now][1].toUpperCase()},near(-1,'◀  Go back a part','This is the start'),near(1,'Skip this part  ▶','That is all of it so far'),
  ...STORY.map(q=>{if(q.length===1)return{k:'head',name:q[0]};const n=i++;return{k:'btn',name:q[1],sub:q[2],cols:2,have:()=>n===now,go:()=>{storyGo(n);minCheats()}}})]}]);   // picked from the list: the window folds away, not to cover the talk or film that starts
try{if(+localStorage.getItem('gti.cheatTab')===CTABS.length-1)win.tab=CTABS.length-1}catch(e){}   // left open on this tab last time
