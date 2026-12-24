// Cheats: a panel you can pull up while playing (the game keeps running). Needs debug mode (type //dev on the title screen).
// It is a little desktop-style window: drag it by its title bar; the red light closes it, yellow minimises it to a tab
// under the pause button (click the tab to bring it back), green puts it back where it started.
// Open or close it with the ` key, or from DEBUG in the pause menu. Six tabs along the top (click one, or [ and ]):
//  PLAYER    god mode, stamina, free shopping, free roam, unlock the call centre; heal, money, fitness, every academy skill
//  WEAPONS   any gun, melee weapon or explosive (explosives come as a full stack of 16), all of them at once, or none; five med kits
//  VEHICLES  spawn any vehicle right where you stand and get in: every kind in traffic, a tuk tuk, a police car (five liveries), and every
//            modded car and bike; an indestructible ride, and a repair
//  WORLD     the time of day, stopping the clock, calling off the police
//  TELEPORT  everywhere worth going, by district
//  STORY     skip to any part of the story, forwards or back (js/storyskip.js)
// Number keys pick the first ten options in the open tab; the mouse wheel or a drag scrolls a long one.
const cheats={stamina:false,roam:false,god:false,tank:false,freeze:false,frozenAt:0,callc:false};
let cheatsOpen=false;   // true while the window is open (not minimised or closed)
// where teleporting can take you
function freeSpot(x0,y0,test){for(let r=0;r<800;r+=20)for(let g=0;g<6.28;g+=.4){const px=x0+Math.cos(g)*r,py=y0+Math.sin(g)*r;if(!test(px,py))return{x:px,y:py}}return{x:x0,y:y0}}
const mid=r=>({x:r.x+r.w/2,y:r.y+r.h/2});   // the middle of a place (teleporting finds the nearest open spot)
const TELEPORTS=[   // [name, where, section, short name for the window]
 ['YOUR HOUSE',()=>save.homeMoved?{area:'motihome',...PAD.spawn}:{area:'house',x:250,y:225},'DHARAVI','Your house'],   // on Moti Tapu once you have moved
 ['OUTSIDE HOME',()=>({area:'dharavi',...OUTSIDE}),'DHARAVI','Outside home'],
 ['BAZAAR',()=>{const m=MARKET[Math.floor(MARKET.length/2)];return{area:'dharavi',x:m[0],y:m[1]}},'DHARAVI','Bazaar'],
 ['DHARAVI METRO',()=>({area:'dharavi',...stationOutside('metro')}),'DHARAVI','Dharavi Metro'],
 ['GUN SHOP',()=>({area:'dharavi',x:GUN_SHOP.x-GUN_SHOP.ux*60,y:GUN_SHOP.y-GUN_SHOP.uy*60}),'DHARAVI','Gun shop'],
 ['MASJID',()=>({area:'dharavi',x:MOSQUE.x+MOSQUE.w/2,y:MOSQUE.y+MOSQUE.h+60}),'DHARAVI','Masjid'],
 ['DHARAVI PLATFORMS',()=>({area:'station',station:'metro',x:1300,y:250}),'STATIONS','Dharavi Metro'],
 ['GOVANDI PLATFORM',()=>({area:'station',station:'govandi',x:1300,y:250}),'STATIONS','Govandi platform'],
 ['GOVANDI STATION',()=>({area:'dharavi',...stationOutside('govandi')}),'GOVANDI','Station (street)'],
 ['GOVANDI PHONE SHOP',()=>{const s=GOV.shops.find(s=>s.sellable);return{area:'dharavi',x:s.x+80,y:s.y}},'GOVANDI','Phone shop'],
 ['AFGAHN QUEEN PARK',()=>({area:'dharavi',...mid(GOV.park)}),'GOVANDI','Afgahn Queen Park'],
 ['BEST DEPOT',()=>({area:'dharavi',...mid(GOV.depot)}),'GOVANDI','BEST depot'],
 ['BMC SCHOOL',()=>({area:'dharavi',...mid(GOV.school)}),'GOVANDI','BMC school'],
 ['HOUSING SOCIETY',()=>({area:'dharavi',...mid(GOV.plots[0])}),'GOVANDI','Housing society'],
 ['SALIM\'S YARD',()=>({area:'dharavi',...chopOutside()}),'OUTSKIRTS','Salim\'s yard'],
 ['COAST ROAD',()=>({area:'dharavi',x:33000,y:1780}),'OUTSKIRTS','Coast road'],
 ['JUHU BEACH',()=>({area:'dharavi',...stationOutside('mlJuhu')}),'MAINLAND','Juhu Beach'],
 ['HOOPS PARK',()=>({area:'dharavi',x:HOOPS.mid.x,y:HOOPS.pad.y+HOOPS.pad.h+160}),'MAINLAND','Hoops Park'],
 ['APPA HEIGHTS',()=>({area:'dharavi',x:MAIN.appaGate.x-700,y:MAIN.appaGate.y}),'MAINLAND','Appa Heights'],
 ['GOLF CLUB',()=>({area:'dharavi',x:MAIN.golf.house.x+MAIN.golf.house.w/2,y:MAIN.golf.house.y+MAIN.golf.house.h+200}),'MAINLAND','Appa Golf Club'],
 ['FILMI NAGAR',()=>({area:'dharavi',...MAIN.tp.filmi}),'MAINLAND','Filmi Nagar'],
 ['LITTLE BENGALURU',()=>({area:'dharavi',...MAIN.tp.blr}),'MAINLAND','Bengaluru'],
 ['SAFE-NET GLOBAL',()=>({area:'dharavi',x:CALLC.door.x,y:CALLC.door.y-330}),'MAINLAND','Call centre'],
 ['HIMSHIKHAR LODGE',()=>{const d=lodgeDesk();return{area:'dharavi',x:d.x,y:d.y+40}},'MAINLAND','Trail lodge'],
 ['BARFI GAON',()=>({area:'dharavi',x:BARFI.x+600,y:BARFI.y}),'MAINLAND','Barfi Gaon'],
 ['JARI MARI',()=>({area:'dharavi',...stationOutside('mlJari')}),'MAINLAND','Jari Mari'],
 ['BEHRAMPADA',()=>({area:'dharavi',...stationOutside('mlBehram')}),'MAINLAND','Behrampada'],
 ['UDYOG YARD',()=>({area:'dharavi',x:UDYOG.x+UDYOG.w/2,y:UDYOG.y+UDYOG.h-500}),'MAINLAND','Udyog Yard'],
 ['WORLI DOCK',()=>({area:'dharavi',...stationOutside('slWorli')}),'SOUTH','Worli Dock'],
 ['CRIME ACADEMY',()=>({area:'academy',...AC.spawn}),'MOTI TAPU','Crime Academy']];
function tpTo(d){if(driving)exitVehicle(true);auto=null;held.clear();   // d: {area, x, y, station?, dir?}
 if(area==='locker'&&d.area!=='dharavi')lockerLeave();   // the cars stay in the locker (out to the street, enterArea sees to it)
 if(area==='station'&&save.station==='train')save.station=save.trainFrom||'metro';ride=null;   // off the train
 if(d.area==='station')save.station=d.station;
 if(area!==d.area||d.area==='station')enterArea(d.area);
 const spot=d.area==='dharavi'?freeSpot(d.x,d.y,(a,b)=>worldBlocked(a,b)):d.area==='station'?freeSpot(d.x,d.y,(a,b)=>stationBlocked(a,b)):{x:d.x,y:d.y};
 P.x=spot.x;P.y=spot.y;gatePrevY=null;if(area==='dharavi'&&(inMainland(P.x,P.y)||inSouth(P.x,P.y)))tpFree=true;   // Bunty's leash does not drag a teleport back (js/phone.js)
 if(d.dir!=null)dir=d.dir;if(area==='dharavi')follow(true);else if(area==='station')followStation(true);else if(area==='island')followIsland(true)}
function teleport(i){if(doorFade||screen!=='game')return;tpTo(TELEPORTS[i][1]());savePos();think('Teleported: '+TELEPORTS[i][0].toLowerCase()+'.',1800)}
// Teleporting to Worli Dock before you have reached Bunty's boat skips the story up to the boat: the phone, his call, the
// ₹10,000 in savings, the machine pistol and his walk through Koliwada. He is waiting aboard, and he knows (js/island.js).
{const t0=teleport;teleport=function(i){const skip=TELEPORTS[i]&&TELEPORTS[i][0]==='WORLI DOCK'&&!save.atBoat&&!save.motiTapu;t0(i);if(skip&&area==='dharavi')worliSkip()}}
function worliSkip(){if(!save.phone)save.phone='smart';save.recharged=true;save.buntyBriefed=true;save.savingsCall=1;save.savings=Math.max(save.savings||0,NEED_CASH);
 if(!ownsGun(NEED_GUN)){save.guns=save.guns||[];save.guns.push(NEED_GUN)}save.freeRoam=1;save.buntyMet=1;save.atBoat=1;save.worliCheat=1;
 if(typeof bt!=='undefined'){if(bt&&bt.mode==='talk')salimCut=null;bt=null}writeSave();   // he is back on his boat next tick
 setTimeout(()=>think("Skipped ahead. Bunty's boat is at the end of the east jetty.",3400),1900)}
// ---------- the options, tab by tab ----------
// an item: {k:'head', name} a section heading; {k:'sw', name, on, go} a switch; {k:'btn', name, sub, icon, go, cols, h} a button
const money=n=>({k:'btn',name:'+ ₹'+n.toLocaleString('en-IN'),cols:4,go:()=>{save.money=(save.money||0)+n;writeSave();think(`₹${n.toLocaleString('en-IN')} into my BuckMe.`,1600)}});
const said=t=>think(t,1800);
function cheatHeal(){hp=maxHp();save.hp=Math.round(hp);hpShownAt=performance.now();said('Good as new.')}
function maxFitness(){const f=gymFit();f.pts=Math.max(f.pts,FIT_AT[FIT_AT.length-1]);f.str=f.cardio=f.power=100;f.idle=0;writeSave();cheatHeal();said('Top shape. Tiger would be proud.')}
function allSkills(){save.skills=save.skills||{};for(const c of COURSES)save.skills[c.id]=1;writeSave();said('Every course at the Crime Academy: passed.')}
// ---------- weapons ----------
const GUN_IDS=Object.keys(GUNS),MELEE_IDS=['lathi','knife','rod'],BOMB_IDS=Object.keys(BOMBS);
const wName=id=>WEAPONS[id]?WEAPONS[id].name:id.toUpperCase();
function giveWeapon(id,quiet){
 if(GUNS[id]){if(id==='glock19'){save.glock19=true;save.stash=(save.stash||[]).filter(g=>g!==id);save.equipped=id}else{save.guns=save.guns||[];if(!save.guns.includes(id))save.guns.push(id);save.stash=(save.stash||[]).filter(g=>g!==id);save.equipped=id}}
 else if(MELEE[id])arm(id);
 else if(BOMBS[id]){save.bombs=save.bombs||{};save.bombs[id]=BOMB_MAX;save.equipped=id}
 if(!onWheel(id)){save.skills=save.skills||{};save.skills.carry=1}   // no room on the wheel: the second wheel (Packing Heat) makes room
 writeSave();if(!quiet)said(`Got the ${wName(id).toLowerCase()}${BOMBS[id]?' (16 of them)':''}.`)}
function allWeapons(){for(const id of [...GUN_IDS,...MELEE_IDS,...BOMB_IDS.filter(b=>b!=='sutli')])giveWeapon(id,true);   // 16 slots: fists, 6 guns, 3 melee, 6 explosives (no room for the sutli bomb)
 save.equipped='smg';writeSave();said('Every weapon in the city. Both weapon wheels are full.')}
function noWeapons(){save.guns=[];save.melee=[];save.bombs={};save.stash=[];save.equipped='fists';writeSave();said('Empty-handed. Just my fists.')}
const wIcon=id=>(a,b)=>{WEAPONS[id].icon(a,b,BOMBS[id]?1.1:id==='glock19'?.62:.6)};
// ---------- vehicles ----------
const TUK_COLS=['#2a9d8f','#e76f51','#e9c46a','#8a3ffc','#2f9d44','#d62f5a'],CAR_COLS=['#c0392b','#2a6f97','#e8e6df','#3a3d42','#7a8a3a','#d9a520'];
const kind=k=>KINDS.find(q=>q.k===k);
const SPAWNS=[
 ['Car','car',()=>({...kind('car'),col:CAR_COLS[Math.floor(Math.random()*CAR_COLS.length)]})],
 ['Taxi','taxi',()=>({...kind('taxi')})],
 ['Auto rickshaw','auto',()=>({...kind('auto')})],
 ['Motorbike','bike',()=>({...kind('bike'),col:CAR_COLS[Math.floor(Math.random()*CAR_COLS.length)]})],
 ['Tuk tuk','tuk',()=>({...kind('bike'),tuk:1,col:TUK_COLS[Math.floor(Math.random()*TUK_COLS.length)]})],
 ['Police car','police',()=>({k:'car',l:390,w:165,col:'#f4f4f2',cop:Math.floor(Math.random()*COP_LIVERY.length),hp:170})],
 ['BEST bus','bus',()=>({...kind('bus')})],
 ['Truck','truck',()=>({...kind('truck')})]];
const modSpawn=(M,s,bike)=>bike?{k:'bike',l:195,w:70,mod:{s,b:1},col:M.col}:{k:'car',l:M.l||390,w:M.w||165,mod:{s},col:M.col};
function spawnRide(make,id){if(area!=='dharavi'||doorFade||voyage){said('I can only do that out on the streets.');return}
 const c={hp:100,...(id?sampleOf(id,make):make()),free:1,empty:1,v0:0,zone:'dharavi',ang:driving?driving.ang:dir};delete c.v;
 const ok=(a,b,g)=>!wallAt(a,b,g,c)&&!carAt(a,b,g,c)&&!(driving&&outline(a,b,g,c,4).some(([u,v])=>inCar(u,v,driving,30)));   // not in a wall, another car, or the one you're in
 let at=null,far=false;const ca=Math.cos(c.ang),sa=Math.sin(c.ang);
 for(const d of [c.l/2+R+40,c.l/2+R+160])if(ok(P.x+ca*d,P.y+sa*d,c.ang)){at={x:P.x+ca*d,y:P.y+sa*d,ang:c.ang};break}   // just ahead
 for(let r=60;r<1500&&!at;r+=60)for(let g=0;g<6.28&&!at;g+=.5){const a=P.x+Math.cos(g)*r,b=P.y+Math.sin(g)*r;   // close by, any way round
  for(const t of [c.ang,c.ang+Math.PI/2,c.ang+Math.PI,c.ang-Math.PI/2])if(ok(a,b,t)){at={x:a,y:b,ang:t};break}}
 if(!at&&NET){far=true;   // the lanes are too tight: it waits on the nearest proper road
  const near=NET.edges.map(e=>({e,q:rnProj(e.pts,P.x,P.y)})).sort((u,v)=>u.q.d-v.q.d).slice(0,6);
  for(const {e,q} of near){if(at)break;for(const ds of [0,300,-300,700,-700]){const pr=rnSub(e.pts,Math.max(0,q.s+ds),Math.max(0,q.s+ds)+40);if(pr.length<2)continue;
   const [[x1,y1],[x2,y2]]=pr,g=Math.atan2(y2-y1,x2-x1);if(ok(x1,y1,g)){at={x:x1,y:y1,ang:g};break}}}}
 if(!at){said('No room for it anywhere near here.');return}
 if(id)SAMPLE.delete(id);   // the button rolls a new colour for next time
 if(driving)exitVehicle(true);c.x=at.x;c.y=at.y;c.ang=at.ang;c.cheat=1;
 {const mine=PARKED.filter(q=>q.cheat&&!q.reg);for(const q of mine.slice(0,Math.max(0,mine.length-5)))PARKED.splice(PARKED.indexOf(q),1)}   // only the last few spawned rides stay about
 PARKED.push(c);getIn(c);follow(true);
 if(far)think('Too tight for it in these lanes: it was waiting on the nearest road.',2600)}
function repairRide(){const c=driving;if(!c){said('I am not in anything.');return}c.hp=100;c.wrecked=false;c.burnt=false;c.fuse=0;c.wreckAt=0;said('Fixed up like new.')}
const SAMPLE=new Map();   // the colour a button shows is the one you get: rolled once, and again after each spawn (not every frame)
const sampleOf=(id,make)=>{if(!SAMPLE.has(id))SAMPLE.set(id,make());return SAMPLE.get(id)};
const vIcon=(id,make)=>{const c={hp:100,empty:1,...sampleOf(id,make)};return(a,b)=>{const G0=G,k=Math.min(96/c.l,40/c.w);x.save();x.translate(a,b);x.scale(k,k);x.rotate(0);G=x;vehicleModel(c,c.l,c.w);G=G0;x.restore()}};
// ---------- the world ----------
function setClock(m,what){gameMin=m;save.clock=m;cheats.frozenAt=m;writeSave();said(`It is ${what} now.`)}
function calmDown(){const now=performance.now();if(typeof raidCalm==='function')raidCalm();   // the raid on Moti Tapu ends as a win (js/raid.js)
 for(const p of [...MOB]){if(p.ai)continue;if(p.cop&&!p.guard)MOB.delete(p);else if(p.mode==='fight'||p.mode==='flee')p.mode='back'}
 if(typeof HR!=='undefined'&&HR&&HR.chase){for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].police&&HR.chase.cars.includes(PARKED[i]))PARKED.splice(i,1);HR.chase.cars=[];HR.chase.spawnAt=now+20000}
 if(typeof cops!=='undefined'&&cops&&cops.phase==='fight'){for(const o of cops.list)MOB.delete(o.mob);cops=null}
 said('Everybody calm down. Nobody is after me.')}
// ---------- the tabs ----------
const CTABS=[
 ['PLAYER',()=>[{k:'head',name:'SWITCHES'},
   {k:'sw',name:'God mode (nothing hurts you)',on:()=>cheats.god,go:()=>{cheats.god=!cheats.god}},
   {k:'sw',name:'Infinite stamina',on:()=>cheats.stamina,go:()=>{cheats.stamina=!cheats.stamina}},
   {k:'sw',name:'Free shopping',on:()=>freeShop,go:()=>{freeShop=!freeShop}},
   {k:'sw',name:'Free roam (trains on, no Bunty)',on:()=>cheats.roam,go:()=>{cheats.roam=!cheats.roam}},
   {k:'sw',name:'Unlock the call centre (any time)',on:()=>cheats.callc,go:()=>{cheats.callc=!cheats.callc}},   // SAFE-NET GLOBAL, normally locked until Chapter 2 (js/scam.js)
   {k:'head',name:'HEALTH AND SHAPE'},
   {k:'btn',name:'Heal',sub:'Full health',cols:3,go:cheatHeal},{k:'btn',name:'Top fitness',sub:'Every gym level',cols:3,go:maxFitness},{k:'btn',name:'All skills',sub:'Every academy course',cols:3,go:allSkills},
   {k:'head',name:'MONEY (INTO BUCKME)'},money(1000),money(10000),money(100000),money(1000000)]],
 ['WEAPONS',()=>[{k:'head',name:'EVERYTHING'},
   {k:'btn',name:'Give every weapon',sub:'Both wheels full',cols:2,go:allWeapons},{k:'btn',name:'Take them all away',sub:'Just your fists',cols:2,go:noWeapons},
   {k:'head',name:'GUNS'},...GUN_IDS.map(id=>({k:'btn',name:wName(id),icon:wIcon(id),cols:3,h:62,have:()=>ownsGun(id),go:()=>giveWeapon(id)})),
   {k:'head',name:'MELEE'},...MELEE_IDS.map(id=>({k:'btn',name:wName(id),icon:wIcon(id),cols:3,h:62,have:()=>(save.melee||[]).some(m=>m.id===id),go:()=>giveWeapon(id)})),
   {k:'head',name:'EXPLOSIVES (16 EACH)'},...BOMB_IDS.map(id=>({k:'btn',name:wName(id),icon:wIcon(id),cols:3,h:62,have:()=>bombCount(id)>0,go:()=>giveWeapon(id)})),
   {k:'head',name:'HEALTH'},{k:'btn',name:'MED KIT ×5',icon:wIcon('medkit'),cols:3,h:62,have:()=>medkits()>=MEDKIT_MAX,go:()=>{save.medkits=MEDKIT_MAX;if(!onWheel('medkit')){save.skills=save.skills||{};save.skills.carry=1}writeSave();said('Five med kits in the weapon wheel.')}}]],
 ['VEHICLES',()=>[{k:'head',name:'YOUR RIDE'},
   {k:'sw',name:'Indestructible ride',on:()=>cheats.tank,go:()=>{cheats.tank=!cheats.tank}},
   {k:'btn',name:'Repair my ride',sub:'Back to 100%',cols:2,go:repairRide},{k:'btn',name:'Get out',sub:'Leave it parked',cols:2,go:()=>{if(driving)exitVehicle()}},
   {k:'head',name:'SPAWN AND GET IN'},...SPAWNS.map(([n,id,make])=>({k:'btn',name:n,sub:id==='police'?COP_LIVERY[sampleOf(id,make).cop].name:null,icon:vIcon(id,make),cols:3,h:70,go:()=>spawnRide(make,id)})),
   {k:'head',name:'MODDED CARS'},...MODS.map((M,s)=>({k:'btn',name:M.name,sub:M.armor?'Armoured':null,icon:vIcon('mod'+s,()=>modSpawn(M,s,false)),cols:3,h:70,go:()=>spawnRide(()=>modSpawn(M,s,false))})),
   {k:'head',name:'MODDED BIKES'},...BIKE_MODS.map((M,s)=>({k:'btn',name:M.name,icon:vIcon('bmod'+s,()=>modSpawn(M,s,true)),cols:3,h:70,go:()=>spawnRide(()=>modSpawn(M,s,true))}))]],
 ['WORLD',()=>[{k:'head',name:'TIME OF DAY  ·  NOW '+gameClock()},
   {k:'sw',name:'Stop the clock',on:()=>cheats.freeze,go:()=>{cheats.freeze=!cheats.freeze;cheats.frozenAt=gameMin}},
   ...[['Dawn','06:00',360,'dawn'],['Morning','09:00',540,'morning'],['Noon','12:00',720,'noon'],['Dusk','18:00',1080,'dusk'],['Night','22:00',1320,'night'],['Midnight','00:00',0,'midnight']].map(([n,t,m,w])=>({k:'btn',name:n,sub:t,cols:3,go:()=>setClock(m,w)})),
   {k:'head',name:'POLICE  ·  WANTED '+('★'.repeat(WS.stars)||'NONE')},{k:'sw',name:'Police ignore me (no stars)',on:()=>cheats.noWanted,go:()=>{cheats.noWanted=!cheats.noWanted;if(cheats.noWanted)clearWanted()}},
   ...[1,2,3,4,5].map(n=>({k:'btn',name:'★'.repeat(n),sub:['Cuffs out','They shoot','Every car','Roadblock, heli','The QRT'][n-1],cols:5,go:()=>cheatStars(n)})),{k:'btn',name:'Lose the police',sub:'No stars',cols:2,go:()=>{clearWanted();said('They have given up on me.')}},
   {k:'head',name:'TROUBLE'},{k:'btn',name:'Police raid on Moti Tapu',sub:'A launch full of coast police',cols:2,go:()=>{if(area!=='island'){said('Only on Moti Tapu.');return}if(raidOn()){said('They are already here!');return}raidStart(performance.now())}},{k:'btn',name:'Call off the police',sub:'And everyone after you',cols:2,go:calmDown},{k:'btn',name:'Tow the wrecks',sub:'Burnt-out cars gone',cols:2,go:()=>{let n=0;for(let i=PARKED.length-1;i>=0;i--){const q=PARKED[i];if((q.wrecked||q.burnt)&&q!==driving&&!q.reg){PARKED.splice(i,1);n++}}said(n?`Towed ${n} wreck${n===1?'':'s'} away.`:'No wrecks around.')}}]],
 ['TELEPORT',()=>{const out=[];let sec=null;TELEPORTS.forEach((tp,i)=>{if(tp[2]!==sec){sec=tp[2];out.push({k:'head',name:sec})}out.push({k:'btn',name:tp[3],cols:3,go:()=>teleport(i)})});return out}]];
const CHEAT_KEYS='1234567890';
const cheatItems=()=>CTABS[win.tab||0][1]();
const keyed=()=>cheatItems().filter(it=>it.k!=='head').slice(0,10);
function cheatKey(k){const i=CHEAT_KEYS.indexOf(k),it=keyed()[i];if(it)useItem(it)}
function cheatTabKey(k){setTab(((win.tab||0)+(k===']'?1:-1)+CTABS.length)%CTABS.length)}
function setTab(i){if(i===win.tab)return;win.tab=i;win.scroll=0;try{localStorage.setItem('gti.cheatTab',String(i))}catch(e){}}
function useItem(it){it.go();win.flash={name:it.name,at:performance.now()}}
// ---------- god mode, the indestructible ride, the stopped clock ----------
{const h0=hurtPlayer;hurtPlayer=function(n){if(cheats.god)return;h0(n)}}
{const v0=hurtVehicle;hurtVehicle=function(c,n){if(cheats.tank&&c===driving)return;v0(c,n)}}
(function cheatTick(){if(cheats.freeze)gameMin=cheats.frozenAt;if(cheats.tank&&driving&&!driving.burnt){driving.hp=100;driving.wrecked=false;driving.fuse=0}requestAnimationFrame(cheatTick)})();
// ---------- the window ----------
const CW={w:560,bar:38,tabs:40,pad:16,home:{x:W-GAP-560,y:GAP+50}};
const win={x:CW.home.x,y:CW.home.y,state:'closed',anim:null,drag:null,tab:0,scroll:0};
try{const t=+localStorage.getItem('gti.cheatTab');if(t>=0&&t<CTABS.length)win.tab=t}catch(e){}
const TAB={w:132,h:34,x:W-GAP-132,y:GAP+48};   // where a minimised window waits
const TOP=CW.bar+CW.tabs;   // where the contents start
function cheatLayout(){const items=cheatItems(),out=[],inner=CW.w-CW.pad*2;let y=12,col=0,cols=0,rowH=0;
 const flush=()=>{if(col){y+=rowH+8;col=0;rowH=0}};
 for(const it of items){
  if(it.k==='head'){flush();if(out.length)y+=8;out.push({it,x:CW.pad,y,w:inner,h:16});y+=24;continue}
  if(it.k==='sw'){flush();out.push({it,x:CW.pad-6,y,w:inner+12,h:40});y+=44;continue}
  const n=it.cols||3,h=it.h||(it.sub?46:34);if(col&&(n!==cols||col>=n))flush();cols=n;const bw=(inner-(n-1)*8)/n;
  out.push({it,x:CW.pad+col*(bw+8),y,w:bw,h});rowH=Math.max(rowH,h);col++}
 flush();return{rects:out,h:y+4}}
const viewH=()=>Math.max(TOP+160,Math.min(600,H-8-win.y));   // the same size on every tab: a long tab scrolls
const cheatMax=()=>Math.max(0,cheatLayout().h-(viewH()-TOP));
function cheatScroll(d){win.scroll=Math.max(0,Math.min(cheatMax(),(win.scroll||0)+d))}
const LIGHTS=[['close','#ff5f57','#e0443e'],['min','#febc2e','#dea123'],['home','#28c840','#1aab29']];
const lightGap=()=>joyOn()?46:24,lightAt=i=>({x:22+i*lightGap(),y:CW.bar/2});   // further apart for fingers
const tabRect=i=>{const w=(CW.w-CW.pad*2)/CTABS.length;return{x:CW.pad+i*w,y:CW.bar+6,w,h:CW.tabs-12}};
function anim(kind){win.anim={kind,at:performance.now()}}
function openCheats(){if(!debug)return;if(win.state==='open')return;anim(win.state==='min'?'restore':'open');win.state='open';cheatsOpen=true}
function closeCheats(){if(win.state!=='open')return;anim('close');win.state='closed';cheatsOpen=false;win.drag=null}
function minCheats(){if(win.state!=='open')return;anim('min');win.state='min';cheatsOpen=false;win.drag=null}
function toggleCheats(){if(!debug)return;win.state==='open'?closeCheats():openCheats()}
const inR=(px,py,r)=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h;
function cheatHit(px,py){if(!debug||screen!=='game')return false;
 if(win.state==='min')return inR(px,py,TAB);
 return win.state==='open'&&inR(px,py,{x:win.x,y:win.y,w:CW.w,h:viewH()})}
function cheatTap(px,py){
 if(win.state==='min'){openCheats();return}
 const lx=px-win.x,ly=py-win.y;
 for(let i=0;i<3;i++){const l=lightAt(i);if(Math.hypot(lx-l.x,ly-l.y)<(joyOn()?22:11)){[closeCheats,minCheats,()=>{win.x=CW.home.x;win.y=CW.home.y}][i]();return}}
 if(ly<CW.bar){win.drag={dx:lx,dy:ly};return}   // grab the title bar
 if(ly<TOP){CTABS.forEach((_,i)=>{if(inR(lx,ly,tabRect(i)))setTab(i)});return}
 const cy=ly-TOP+(win.scroll||0);for(const r of cheatLayout().rects)if(r.it.k!=='head'&&inR(lx,cy,r)){useItem(r.it);return}}
let cheatMouse={x:-1,y:-1};
c.addEventListener('pointermove',e=>{const d=pxr(),px=(e.clientX*d-ox)/S,py=(e.clientY*d-oy)/S;cheatMouse={x:px,y:py};
 if(win.drag){win.x=Math.max(0,Math.min(W-CW.w,px-win.drag.dx));win.y=Math.max(0,Math.min(H-CW.bar,py-win.drag.dy))}});
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,()=>win.drag=null);
// ---------- drawing ----------
function fitLabel(t,a,b,size,col,align,max){x.font=`bold ${size}px system-ui,sans-serif`;const w=x.measureText(t).width;label(t,a,b,w>max?Math.max(7,size*max/w):size,col,align)}   // shrunk to fit its button
function keycap(k,a,b){if(!k)return;rr(a,b-10,18,20,5,'rgba(255,255,255,.08)','rgba(255,255,255,.22)');label(k,a+9,b+5,11,'#cfd6d2')}
function windowBody(){cheatScroll(0);const h=viewH(),sc=win.scroll||0,mx=cheatMouse.x-win.x,my0=cheatMouse.y-win.y,over=!win.drag&&inR(cheatMouse.x,cheatMouse.y,{x:win.x,y:win.y,w:CW.w,h}),my=my0<TOP?-1e9:my0-TOP+sc,now=performance.now();
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=30;x.shadowOffsetY=10;rr(0,0,CW.w,h,12,'#1e2124');x.restore();
 x.save();x.beginPath();x.roundRect(0,0,CW.w,h,12);x.clip();
 const g=x.createLinearGradient(0,0,0,TOP);g.addColorStop(0,'#3a3e43');g.addColorStop(1,'#2c3034');x.fillStyle=g;x.fillRect(0,0,CW.w,TOP);
 rect(0,TOP-1,CW.w,1,'#121416');x.restore();rr(.5,.5,CW.w-1,h-1,12,null,'rgba(255,255,255,.12)');
 const nearLights=over&&my0<CW.bar&&mx<90;
 LIGHTS.forEach(([id,col,edge],i)=>{const l=lightAt(i);x.beginPath();x.arc(l.x,l.y,joyOn()?13:7,0,7);x.fillStyle=col;x.fill();x.strokeStyle=edge;x.lineWidth=1;x.stroke();
  if(nearLights||joyOn())label(['×','−','+'][i],l.x,l.y+(joyOn()?7:4.5),joyOn()?21:i===0?13:14,'rgba(60,20,10,.75)')});
 label('Cheats',CW.w/2,CW.bar/2+6,15,'#e6e8ea');label('[ ]  TABS',CW.w-CW.pad,CW.bar/2+5,10,'#8a9096','right');
 // the tabs: a segmented control
 const t0=tabRect(0);rr(t0.x,t0.y,CW.w-CW.pad*2,t0.h,8,'#1b1e21','rgba(255,255,255,.06)');
 CTABS.forEach(([n],i)=>{const r=tabRect(i),on=i===(win.tab||0),hov=over&&inR(mx,my0,r);if(on)rr(r.x+2,r.y+2,r.w-4,r.h-4,6,'#4a5057');else if(hov)rr(r.x+2,r.y+2,r.w-4,r.h-4,6,'rgba(255,255,255,.06)');
  label(n,r.x+r.w/2,r.y+r.h/2+4,11,on?'#fff':'#aab0b6')});
 x.save();x.beginPath();x.rect(0,TOP,CW.w,h-TOP);x.clip();x.translate(0,TOP-sc);   // the contents, scrolled
 const LY=cheatLayout(),keys=LY.rects.map(r=>r.it).filter(it=>it.k!=='head').slice(0,10);   // the items get rebuilt each call, so number them from this layout
 for(const r of LY.rects){const it=r.it;if(r.y+r.h<sc-10||r.y>sc+h)continue;const hov=over&&inR(mx,my,r),ki=keys.indexOf(it),kc=ki>=0?CHEAT_KEYS[ki]:null;
  const fl=win.flash&&win.flash.name===it.name?cl(1-(now-win.flash.at)/500):0;
  if(it.k==='head'){label(it.name,r.x,r.y+12,10.5,'#8a9096','left');rect(r.x,r.y+18,r.w,1,'rgba(255,255,255,.06)');continue}
  if(it.k==='sw'){const y=r.y+r.h/2;if(hov)rr(r.x,r.y,r.w,r.h,8,'rgba(255,255,255,.05)');keycap(kc,CW.pad,y);label(it.name,CW.pad+(kc?28:0),y+5,14,'#e6e8ea','left');
   const v=it.on(),sx=CW.w-CW.pad-46;rr(sx,y-13,46,26,13,v?'#34c759':'#4a4f55');x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=3;x.beginPath();x.arc(v?sx+33:sx+13,y,10.5,0,7);x.fillStyle='#fff';x.fill();x.restore();continue}
  rr(r.x,r.y,r.w,r.h,8,fl>0?`rgba(52,199,89,${.35+.5*fl})`:hov?'#0a84ff':'#2b2f33',hov||fl?null:'rgba(255,255,255,.08)');
  if(it.have&&it.have())x.save(),x.beginPath(),x.arc(r.x+r.w-10,r.y+10,4,0,7),x.fillStyle='#34c759',x.fill(),x.restore();   // a green dot: you have it
  if(it.icon){x.save();x.beginPath();x.rect(r.x+2,r.y+2,r.w-4,r.h-22);x.clip();it.icon(r.x+r.w/2,r.y+(r.h-18)/2+1);x.restore();
   keycap(kc,r.x+6,r.y+14);fitLabel(it.name,r.x+r.w/2,r.y+r.h-7,10.5,hov?'#fff':'#e6e8ea','center',r.w-8);if(it.sub)label(it.sub,r.x+r.w-6,r.y+r.h-22,9,'#ff9a4a','right')}
  else{const tx=r.x+(kc?30:12);keycap(kc,r.x+7,r.y+r.h/2);if(it.sub){fitLabel(it.name,tx,r.y+r.h/2-2,13,hov?'#fff':'#e6e8ea','left',r.w-(tx-r.x)-6);fitLabel(it.sub,tx,r.y+r.h/2+13,10,hov?'#dbe8ff':'#8a9096','left',r.w-(tx-r.x)-6)}
   else fitLabel(it.name,tx,r.y+r.h/2+5,13,hov?'#fff':'#e6e8ea','left',r.w-(tx-r.x)-6)}}
 x.restore();
 if(cheatMax()>0){const vis=h-TOP-8,th=Math.max(30,vis*vis/LY.h),ty=TOP+4+(vis-th)*sc/cheatMax();rr(CW.w-9,ty,5,th,2.5,'rgba(255,255,255,.28)')}}   // a scroll bar
function cheatTab(){const any=cheats.stamina||freeShop||cheats.roam||cheats.callc||cheats.god||cheats.tank||cheats.freeze,hov=inR(cheatMouse.x,cheatMouse.y,TAB);
 x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=14;rr(TAB.x,TAB.y,TAB.w,TAB.h,10,hov?'#3a3e43':'#2c3034');x.restore();
 rr(TAB.x+.5,TAB.y+.5,TAB.w-1,TAB.h-1,10,null,'rgba(255,255,255,.14)');
 x.beginPath();x.arc(TAB.x+18,TAB.y+TAB.h/2,5,0,7);x.fillStyle=any?'#34c759':'#8a9096';x.fill();label('Cheats',TAB.x+32,TAB.y+TAB.h/2+5,14,'#e6e8ea','left')}
function cheatsDraw(){if(!debug||screen!=='game')return;
 const a=win.anim,k=a?ease(cl((performance.now()-a.at)/(a.kind==='min'||a.kind==='restore'?260:170))):1;if(a&&k>=1)win.anim=null;
 if(win.state==='min'&&(!a||a.kind!=='min'||k>=1))cheatTab();
 const showing=win.state==='open'||(a&&k<1&&(a.kind==='close'||a.kind==='min'));if(!showing)return;
 let s=1,al=1,tx=win.x,ty=win.y;const h=viewH();
 if(a&&k<1){const q=a.kind==='close'||a.kind==='min'?k:1-k;   // q: 0 = the window, 1 = gone
  if(a.kind==='open'||a.kind==='close'){s=1-.08*q;al=1-q}
  else{s=1-.8*q;al=1-.7*q;tx=win.x+(TAB.x+TAB.w/2-CW.w*s/2-win.x)*q;ty=win.y+(TAB.y+TAB.h/2-h*s/2-win.y)*q}}   // shrinks into the tab
 x.save();x.globalAlpha=al;
 if(!a||a.kind==='min'||a.kind==='restore')x.translate(tx,ty);else x.translate(win.x+CW.w*(1-s)/2,win.y+h*(1-s)/2);
 x.scale(s,s);windowBody();x.restore()}
