// The police and the wanted level. Commit a crime that somebody sees and you get stars (1 to 5); the more stars, the more
// police come, and the harder they come. A crime a policeman sees (on foot, in a patrol car, or the helicopter) counts at
// once; one only the public sees is phoned in a moment later, and the police go to where it happened. Nobody sees it:
// nothing happens.
//
// What each crime is worth (WS.heat adds up; each crime also has a lowest star count of its own). Heat climbs a star at
// a time, at most one every 15 seconds, so a shoot-out with the police builds up slowly: one dead policeman is two stars,
// about three are three, six four and nine five. Shots fired, or bumping cars, add nothing once they're already after you.
//  punching someone (not in self-defence), running someone over, carjacking, shots fired  1 star
//  running into someone's car (reckless driving), smashing it to a wreck, ramming police  1 star
//  shooting someone, killing someone, blowing up a car, a bomb, hitting a policeman       1 to 2 stars
//  killing a policeman                                                                    2 stars
//  blowing up a police car                                                                3 stars
//  derailing a train                                                                      4 stars
//  shooting down the police helicopter                                                    5 stars
//
// The response, by stars:
//  1  a patrolman or two on foot and a patrol car: they want to put the cuffs on you, and only shoot if you are armed
//     and have been using it. Let one stand next to you for a moment and you are BUSTED (a fine, and out on bail).
//  2  more cars and police; they shoot, and the cars ram you. A car stops beside you and the police get out (and leave
//     the car: steal it).
//     Police on foot lob hand grenades and gelatin sticks at you (they only hurt you: see copNade).
//  3  more again; they shoot out of the car windows.
//  4  roadblocks across the road ahead of you (two cars and a stinger: drive over it and the tyres go), and a
//     helicopter with a searchlight.
//  5  the QRT (Quick Response Team): black uniforms, machine pistols, fast black interceptors; a marksman in the helicopter.
//
// Losing them: while any of them can see you, the stars are lit and steady. Get out of sight and they flash: the police
// go to where you were last seen and search round it (the red circle on the minimap). Get out of the circle and stay
// out of sight until the stars run down and they give up (LOST THEM). Hiding inside the circle works too, only slower.
// After a hit and run (anything you did with a car) the circle is twice as wide. They also remember what you were in and
// the weapon they saw (LOOKING FOR on the WANTED panel): change cars or put the gun away out of sight and they only know
// you up close, and the helicopter can't pick you out at all; get back in that car and they know you from afar again.
// The helicopter's light can't see through a tarp over a lane or a big tree. Indoors (a shop, your house, a garage)
// counts as out of sight, but you can't go in while they are watching you. A station you can always run into; with two
// stars or more the railway police are waiting there and get on the trains.
//
// Getting knocked out clears the stars, and so does getting busted. Not during the bank job (it has its own police,
// js/heist.js), the police at the boat (js/island.js), or on Moti Tapu, which is the syndicate's: no police go there.
// The boat to Moti Tapu won't take you while you are wanted.
// The panel in the bottom left is the same one as the bank job's: the stars, the worst thing you've done, and whether
// they can see you or are searching (the line under it runs down as they give up).

const WANT={
 heat:[0,1,10,30,60,100],        // heat needed for each star (and it only climbs one star at a time, STEP apart)
 cool:[0,9,13,18,24,30],         // seconds out of sight (and out of the circle) before they give up
 zone:[0,1300,1700,2200,2700,3300],   // the search circle round where you were last seen
 cars:[0,1,2,3,4,5],             // police cars after you
 foot:[0,2,3,5,6,8],             // police on foot
 carMax:[0,950,1050,1200,1400,1650],   // how fast their cars go (a car of yours tops out at 850, a modded one 1,150)
 fine:[0,500,1500,3000,6000,10000]};
const STEP=15000;   // heat can't add another star until 15 seconds after the last one (a crime with a higher minimum still can)
const CRIMES={
 assault:{pts:2,min:1,name:'ASSAULT'},
 runover:{pts:3,min:1,name:'HIT AND RUN',car:1},
 crash:{pts:1,min:1,name:'RECKLESS DRIVING',car:1,minor:1},   // running into someone's car
 wreck:{pts:3,min:1,name:'WRECKED A CAR',car:1},              // smashing it until it's a wreck
 ramcop:{pts:2,min:1,name:'RAMMING POLICE',car:1},
 shots:{pts:2,min:1,name:'SHOTS FIRED',minor:1},
 carjack:{pts:2,min:1,name:'CARJACKING'},
 shoot:{pts:4,min:1,name:'ARMED ASSAULT'},
 bomb:{pts:5,min:2,name:'BOMBING'},
 blowup:{pts:6,min:2,name:'ARSON'},
 murder:{pts:7,min:2,name:'MURDER'},
 cop:{pts:3,min:1,name:'ASSAULTING POLICE'},
 copcar:{pts:8,min:2,name:'STOLEN POLICE CAR'},
 policecar:{pts:12,min:3,name:'POLICE CAR DESTROYED'},
 copkill:{pts:8,min:2,name:'COP KILLER'},
 derail:{pts:45,min:4,name:'TRAIN DERAILED'},
 heli:{pts:30,min:5,name:'HELICOPTER DOWN'},
 scam:{pts:30,min:3,name:'CYBER FRAUD'}};   // the call centre raid (js/scam.js)
const WS={stars:0,heat:0,sawAt:-1e9,last:null,lastZone:'dharavi',cool:0,reports:[],popAt:0,lostAt:-1e9,crimeK:null,lostK:null,trail:[],bust:0,
 bustedAt:-1e9,fine:0,cars:[],carAt:0,footAt:0,heli:null,heliBack:0,rb:null,rbAt:0,stZone:null,stAt:0,said:{},under:null,derail:null,shotsAt:0,
 desc:null,hitrun:0,crashAt:0,mPrev:1,seenPrev:false,nadeAt:0};   // desc: what they're looking for (the ride and the weapon they last saw you with); hitrun: a car crime, so a bigger search
const wSeen=(now=performance.now())=>now-WS.sawAt<450;
const wUnits=()=>[...MOB].filter(p=>p.wunit&&p.zone===zoneKey()&&p.mode!=='down'&&p.mode!=='back'&&!p.leave);
function wantedOff(){return !!(cheats.noWanted||typeof HR!=='undefined'&&HR&&HR.on||typeof cops!=='undefined'&&cops||voyage||typeof derailCut!=='undefined'&&derailCut||ngCut||ngTurf()||inChapter()||area!=='dharavi'&&area!=='station')}   // ngTurf: the Naag pay the police to stay away while you take their guard posts (js/naag.js)
function wThink(t,ms=2600,key=t){const now=performance.now();if(now-(WS.said[key]||-1e9)<9000||now-(WS.said._any||-1e9)<1800)return;WS.said[key]=now;WS.said._any=now;think(t,ms)}
const wZone=()=>(WANT.zone[WS.stars]||1300)*(WS.hitrun?2:1);   // the search circle: twice as wide after a hit and run (a car gets further)

// ---------- the description: the ride and the weapon they last saw you with ----------
// While they can see you they keep it up to date. Once they can't, they're looking for that: in the same car (or on foot
// with the same gun out) they know you from as far off as ever; in a different car, or on foot when they're after a car,
// they only know you up close, and the helicopter can't pick you out at all. The WANTED panel says what they're after.
const COLOURS=[['RED',192,40,40],['MAROON',125,30,40],['ORANGE',242,120,20],['YELLOW',230,195,30],['GOLD',217,165,32],['GREEN',60,150,60],['OLIVE',122,138,80],
 ['TEAL',42,157,143],['BLUE',45,105,150],['NAVY',25,30,70],['PURPLE',138,63,252],['PINK',224,33,138],['PEACH',247,198,163],['WHITE',236,234,226],['SILVER',190,198,206],
 ['GREY',95,105,112],['DARK GREY',58,60,64],['BLACK',28,28,32],['BROWN',120,80,50]];
function colourName(hex){if(typeof hex!=='string'||hex[0]!=='#')return '';let h=hex.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
 let best='',bd=1e9;for(const [n,R2,G2,B2] of COLOURS){const d=(r-R2)**2+(g-G2)**2+(b-B2)**2;if(d<bd){bd=d;best=n}}return best}
function rideName(c){if(!c)return 'ON FOOT';if(c.mod){const M=(c.mod.b?BIKE_MODS:MODS)[c.mod.s];if(M)return M.name}if(c.cop!=null||c.wcar)return 'POLICE CAR';
 const k=c.k,col=colourName(c.col);if(c.tuk)return (col+' TUK TUK').trim();if(k==='taxi')return 'TAXI';if(k==='auto')return 'AUTO RICKSHAW';if(k==='bus')return 'BUS';if(k==='truck')return 'TRUCK';
 return (col+(k==='bike'?' MOTORBIKE':' CAR')).trim()}
const wpnName=id=>typeof WEAPONS!=='undefined'&&WEAPONS[id]&&WEAPONS[id].name||String(id).toUpperCase();
function describe(car=driving,w=equipped()){const d=WS.desc,vis=w&&w!=='fists'&&w!=='medkit'&&(!car||performance.now()-attackedAt<8000);WS.desc={car:car||null,name:rideName(car),wpn:vis?w:d&&d.wpn||null}}   // a gun in a car only shows if you've used it; one they've seen they don't forget
function wMatch(){const d=WS.desc;if(!d)return 1;const gun=!driving&&d.wpn&&equipped()===d.wpn;   // 1: that's them; less: they'd have to get a good look
 if(d.car)return driving===d.car?1:gun?.65:.28;   // they're after a car: that car, or the gun they saw, or someone else entirely
 if(driving)return .28;                          // they're after someone on foot, not a driver
 return gun?1:.65}                               // someone on foot: with the gun out, or with it put away
const wRange=base=>wSeen()?base:base*wMatch();

// ---------- the crime, and who saw it ----------
function copWitness(x,y){
 for(const [p,q] of crowd())if(p.cop&&p.mode!=='down'&&!p.ally&&!p.heistCop&&Math.hypot(q.x-x,q.y-y)<1000&&clearLine(q.x,q.y,x,y))return p;
 if(area!=='dharavi')return null;
 for(const c of WS.cars)if(!c.wrecked&&!c.leave&&Math.hypot(c.x-x,c.y-y)<1300&&clearLine(c.x,c.y,x,y))return c;
 if(GOV)for(const c of GOV.cars)if(c.cop!=null&&!c.wrecked){const p=carPos(c);if(Math.abs(p.x-x)<1100&&Math.abs(p.y-y)<1100&&clearLine(p.x,p.y,x,y)){patrolJoins(c);return c}}   // a patrol car in the traffic
 const H=WS.heli;if(H&&!H.down&&Math.hypot(H.sx-x,H.sy-y)<420)return H;
 return null}
function civWitness(x,y,victim){for(const [p,q] of crowd())if(!p.cop&&p.mode!=='down'&&(!p.mode||p===victim||p.mode==='flee')&&Math.hypot(q.x-x,q.y-y)<760&&clearLine(q.x,q.y,x,y))return true;return false}
function crime(kind,x,y,o={}){if(wantedOff())return;const C=CRIMES[kind],now=performance.now();if(!C)return;
 const cop=copWitness(x,y);
 if(cop||WS.stars&&wSeen(now)){rallyCops(x,y);raise(kind,x,y,true);return}
 if(o.loud||area==='station'||civWitness(x,y,o.victim)){WS.reports.push({kind,x,y,zone:zoneKey(),at:now+(WS.stars?500:1500+Math.random()*1500),t:now,car:driving||null,wpn:equipped()});return}   // phoned in, with what you were driving and holding
 if(!WS.stars)wThink('Nobody saw a thing.',1800,'nobody')}
function raise(kind,x,y,seen){const C=CRIMES[kind],now=performance.now(),was=WS.stars;
 WS.heat+=C.minor&&was?0:C.pts;   // more shooting (or bumping cars) in a chase they already know about adds nothing
 if(C.car)WS.hitrun=1;
 let h=0;for(let i=5;i>=1;i--)if(WS.heat>=WANT.heat[i]){h=i;break}
 if(was)h=now-WS.popAt>STEP?Math.min(h,was+1):was;   // heat climbs a star at a time, and not again straight away
 let s=Math.min(5,Math.max(was,h,C.min));
 if(!WS.crimeK||C.pts>=CRIMES[WS.crimeK].pts)WS.crimeK=kind;
 if(seen){WS.sawAt=now;WS.last={x:P.x,y:P.y};WS.lastZone=zoneKey();describe()}
 else if(!wSeen(now)){WS.last={x,y};WS.lastZone=zoneKey()}
 WS.cool=WANT.cool[s];
 if(s>was){WS.stars=s;WS.popAt=now;
  if(!was){WS.trail=[];WS.carAt=now+(seen?1200:3500);WS.footAt=now+(seen?400:2500);WS.stZone=null;WS.stAt=now+3000;
   wThink(seen?'Police! They saw that!':'Someone called the police!',2600,'first')}
  else wThink(['','','They are calling for backup!','Three stars. Every car in the area is after me!','Roadblocks and a helicopter. This is serious!','Five stars! The QRT is coming for me!'][s],3000,'s'+s)}}
function rallyCops(x,y){   // patrolmen nearby join in
 for(const [p,q] of crowd())if(p.cop&&!p.heistCop&&!p.raidCop&&!p.wunit&&p.mode!=='down'&&Math.hypot(q.x-x,q.y-y)<1400&&clearLine(q.x,q.y,x,y))joinUnit(p,q)}
function joinUnit(p,q){if(p.wunit&&p.ai)return;if(!p.mode)provoke(p,q);else{p.mode='fight';p.foe=null}p.wunit=1;p.ai=wCopAI;p.gun=true;p.spd=p.spd||215;p.hp=Math.max(p.hp??100,100)}

// ---------- hooking the crimes in ----------
{const h0=hitPerson;hitPerson=function(p,at,dmg,shot){const wasDown=p.mode==='down',self=p.mode==='fight'&&!p.foe&&!p.cop,boom=blastNow,run=!!driving&&!shot&&!boom,first=!p.wHit;
 h0(p,at,dmg,shot);if(wasDown||p.ally||wantedOff())return;p.wHit=1;const killed=p.mode==='down';
 const kind=p.cop?(killed?'copkill':first?'cop':null):killed&&(p.dead||boom)?'murder':self?null:!first?null:boom?'bomb':run?'runover':shot?'shoot':'assault';
 if(kind)crime(kind,at.x,at.y,{victim:p,loud:shot||boom})}}
{const c0=crash;crash=function(c,D,o,sp,x0,y0,now){const was=!o||o.wrecked||o.burnt,hit=!!o&&sp>120&&now-crashAt>250;c0(c,D,o,sp,x0,y0,now);   // running into somebody's car
 if(!hit||was||c!==driving||o.reg||wantedOff())return;const q=vPos(o),cop=o.cop!=null||o.wcar,drv=!o.free;   // a car with someone in it: they phone it in
 if(o.wrecked){crime(cop?'policecar':'wreck',q.x,q.y,{loud:drv||cop});return}
 if(sp>=240&&now-WS.crashAt>(cop?4000:2500)){WS.crashAt=now;crime(cop?'ramcop':'crash',q.x,q.y,{loud:drv||cop})}}}
let wBlast=false;
{const w0=witness;witness=function(ex,ey,kind,victim){w0(ex,ey,kind,victim);if(kind!=='shot'||wBlast)return;const now=performance.now();if(now-WS.shotsAt<1200)return;WS.shotsAt=now;crime('shots',P.x,P.y,{loud:1})}}
{const b0=blastAt;blastAt=function(x0,y0,r,o={}){wBlast=true;try{b0(x0,y0,r,o)}finally{wBlast=false}if(!o.crew&&!o.self&&!o.noCrime&&!o.cop)crime('bomb',x0,y0,{loud:1})}}
{const e0=explode;explode=function(c){const p=vPos(c),mine=c===driving||c.reg;e0(c);if(!mine)crime(c.cop!=null||c.wcar?'policecar':'blowup',p.x,p.y,{loud:1})}}
{const s0=stealGo;stealGo=function(){const c=steal&&steal.c,cop=c&&c.cop!=null,p=c&&carPos(c);s0();if(p)crime(cop?'copcar':'carjack',p.x,p.y,{victim:null})}}
{const g0=getIn;getIn=function(c){const i=WS.cars.indexOf(c);if(i>=0)WS.cars.splice(i,1);const cop=c.wcar&&!c.taken;if(cop){c.taken=1;c.siren=0;c.locked=0}g0(c);if(cop)crime('copcar',c.x,c.y)}}
{const d0=derail;derail=function(id){d0(id);const w=WRECKS[WRECKS.length-1];if(w&&!cheats.noWanted)WS.derail={x:w.x,y:w.y}}}   // counted once you are back on the street

// ---------- losing them, getting busted, getting knocked out ----------
function standDown(){for(const p of MOB)if(p.wunit){p.leave=1;if(p.a){p.ai=null;if(p.mode!=='down')p.mode='back'}}
 for(const c of WS.cars){c.leave=1;c.siren=0}if(WS.heli)WS.heli.leave=1;WS.reports=[];WS.trail=[];WS.bust=0;WS.derail=null;WS.desc=null;WS.hitrun=0}
function loseWanted(){WS.lostK=WS.crimeK;WS.stars=0;WS.heat=0;WS.crimeK=null;WS.lostAt=performance.now();standDown();wThink('Lost them.',2000,'lost')}
function clearWanted(){if(!WS.stars&&!WS.reports.length)return;WS.stars=0;WS.heat=0;WS.crimeK=null;standDown()}
function wantedCool(dt,now){if(!WS.stars)return;
 if(wSeen(now)){WS.cool=WANT.cool[WS.stars];WS.last={x:P.x,y:P.y};WS.lastZone=zoneKey();describe();return}
 const inZone=WS.last&&WS.lastZone===zoneKey()&&Math.hypot(P.x-WS.last.x,P.y-WS.last.y)<wZone();
 WS.cool-=dt*(inZone?.3:1);if(WS.cool<=0)loseWanted()}
function busted(){const now=performance.now(),fine=Math.min(save.money||0,WANT.fine[WS.stars]||500);save.money=(save.money||0)-fine;WS.fine=fine;WS.bustedAt=now;
 clearWanted();if(driving)exitVehicle(true);
 for(const p of MOB)if(p.mode==='fight'||p.mode==='flee')p.mode='back';
 if(area==='dharavi'){Object.assign(P,OUTSIDE);follow(true)}else if(area==='station'){if(save.station==='train'){P.x=CAB.w/2;P.y=CAB.h/2}else{const s=stationOf();P.x=s.spawn.x;P.y=s.spawn.y}followStation(true)}
 held.clear();writeSave();setTimeout(()=>think(fine?`Out on bail. ${rupees(fine)} lighter.`:'Out on bail. They let me off with a warning.',3600),2800)}
{const k0=knockedOut;knockedOut=function(){const had=WS.stars;k0();if(had)clearWanted()}}
{const c0=calmDown;calmDown=function(){clearWanted();c0()}}

// ---------- the police on foot ----------
function makeCop(x,y,o={}){const qrt=WS.stars>=5&&!o.rail;
 const p={x,y,shirt:qrt?'#1c1f24':COP_LOOK.shirt,hair:'#15100c',v:60,ph:Math.random()*1e4,cop:1,gun:true,hp:qrt?170:110,wunit:1,qrt:qrt?1:0,wpn:qrt?'smg':null,spd:qrt?245:220,ai:wCopAI,...o};
 provoke(p,{x,y,ang:Math.atan2(P.y-y,P.x-x)});return p}
function wCopStep(p,tx,ty,dt){const sp=p.spd||220,was={x:p.pos.x,y:p.pos.y};stepTo(p,tx,ty,sp,dt);   // straight there, sliding round whatever is in the way
 if(Math.hypot(p.pos.x-was.x,p.pos.y-was.y)>.5)return;const d=Math.hypot(tx-was.x,ty-was.y)||1,s=p.slide||(p.slide=Math.random()<.5?1:-1);
 stepTo(p,was.x-(ty-was.y)/d*s*80,was.y+(tx-was.x)/d*s*80,sp,dt);if(Math.hypot(p.pos.x-was.x,p.pos.y-was.y)<.5)p.slide=-s}
function wCopShoot(p,d,now){const smg=p.wpn==='smg',cd=(smg?300:1350-WS.stars*90)*(.8+Math.random()*.4);if(now-(p.hitAt||0)<cd)return;p.hitAt=now;
 const hit=Math.random()<(driving?.26:.4)+WS.stars*.03-(d>far3(380)?.1:0),ang=p.pos.ang+(hit?0:(Math.random()-.5)*.5);
 SHOTS.push({x0:p.pos.x+Math.cos(ang)*36,y0:p.pos.y+Math.sin(ang)*36,x1:hit?P.x:p.pos.x+Math.cos(ang)*(d+300),y1:hit?P.y:p.pos.y+Math.sin(ang)*(d+300),at:now,kind:'tracer'});
 if(!hit)return;if(driving){hurtVehicle(driving,smg?1.5:3);hurtPlayer(smg?1:3)}else{hurtPlayer(Math.round([0,6,7,8,9,10][WS.stars]*(smg?.55:1)));SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}}
// ---------- police explosives (two stars and up) ----------
// A policeman on foot who can see you lobs a hand grenade, or at four stars and up often a bundle of gelatin sticks,
// at you: on foot or in something going slowly (no use against a car flat out). They land with the fuse burning and a
// red ring round them, so you have a moment to get clear. They only hurt you (and what you're in): never anyone else,
// another car or a stall (blastAt's o.cop in js/explosions.js), and they're not a crime of yours.
const NADE_GAP=[0,0,6500,5000,4000,3000];   // the least time between police explosives, by stars
function copNade(p,d,now){if(WS.stars<2||area!=='dharavi'||d<260||d>far3(720)||now<(p.nadeAt||0)||now<WS.nadeAt||now-WS.popAt<3000)return false;
 if(driving&&Math.abs(driving.v0)>220)return false;
 const id=Math.random()<(WS.stars>=4?.45:.25)?'gelatin':'grenade',fly=250+d*.8,lead=driving?driving.v0*(fly+BOMBS[id].fuse*.5)/1000:0,ang=driving?driving.ang:0,
  tx=P.x+Math.cos(ang)*lead+(Math.random()-.5)*140,ty=P.y+Math.sin(ang)*lead+(Math.random()-.5)*140,a=Math.atan2(ty-p.pos.y,tx-p.pos.x);
 THROWN.push({id,x0:p.pos.x+Math.cos(a)*30,y0:p.pos.y+Math.sin(a)*30,x:tx,y:ty,age:0,fly,h:40+fly*.18,spin:Math.random()*7,zone:'dharavi',cop:1});
 p.nadeAt=now+9000+Math.random()*6000;WS.nadeAt=now+NADE_GAP[WS.stars]*(.8+Math.random()*.4);p.pos.ang=a;
 wThink(id==='gelatin'?'Gelatin sticks! Get away from them!':'Grenade! Move!',2000,'nade');return true}
function nadeRings(){if(area!=='dharavi')return;const now=performance.now();   // where a police explosive is about to go off
 for(const t of THROWN){if(!t.cop||(t.zone||'dharavi')!=='dharavi'||t.age<t.fly*.6||!inView(t.x,t.y,500))continue;const b=BOMBS[t.id],left=Math.max(0,1-(t.age-t.fly)/b.fuse),r=b.r*1.1,pulse=.5+.5*Math.sin(now/(60+left*140));
  G.save();G.globalAlpha=.08+.1*pulse;gd(t.x,t.y,r,'#ff2a1a');G.globalAlpha=.55+.35*pulse;G.strokeStyle='#ff3a24';G.lineWidth=5;G.setLineDash([26,18]);G.beginPath();G.arc(t.x,t.y,r,0,7);G.stroke();G.setLineDash([]);G.restore()}}
function wCopAI(p,dt,now){const d=Math.hypot(P.x-p.pos.x,P.y-p.pos.y);
 if(!WS.stars||p.leave){p.leave=1;if(p.a){p.ai=null;p.mode='back';return}   // stood down: a patrolman goes back to his beat; the rest walk off
  const ux=(p.pos.x-P.x)/(d||1),uy=(p.pos.y-P.y)/(d||1);wCopStep(p,p.pos.x+ux*80,p.pos.y+uy*80,dt);
  if(area==='dharavi'?!inView(p.pos.x,p.pos.y,120):d>1500)MOB.delete(p);return}
 if(now>(p.lookAt||0)){p.lookAt=now+160+Math.random()*60;p.sees=d<wRange(area==='station'||V3.on?1500:1000)&&clearLine(p.pos.x,p.pos.y,P.x,P.y)}
 if(p.sees&&d>(V3.on?2200:1600))p.sees=false;   // you're long gone since they last looked
 if(p.sees){WS.sawAt=now;p.ti=null;p.pos.ang=Math.atan2(P.y-p.pos.y,P.x-p.pos.x);
  const angry=WS.stars>=2||armedNow()&&now-attackedAt<20000;
  if(!driving&&WS.stars<=2&&d<62){p.cuffAt=now;return}   // cuffs on
  if(angry&&copNade(p,d,now))return;
  if(angry&&!(WS.stars<=2&&!driving&&d<260)){const range=far3(p.wpn==='smg'?520:430);if(d>range)wCopStep(p,P.x,P.y,dt);else if(d<180)wCopStep(p,p.pos.x-(P.x-p.pos.x)/d*60,p.pos.y-(P.y-p.pos.y)/d*60,dt);wCopShoot(p,d,now);return}
  wCopStep(p,P.x,P.y,dt);return}
 if(p.hold){if(WS.rb&&d>900){p.pos.ang=Math.atan2(P.y-p.pos.y,P.x-p.pos.x);return}p.hold=0}   // at a roadblock: they wait for you there
 const tr=WS.trail;   // can't see you: along the way you went while they could, then round where you were last seen
 if(p.ti!=null&&p.ti<tr.length){const q=tr[p.ti];wCopStep(p,q.x,q.y,dt);if(Math.hypot(q.x-p.pos.x,q.y-p.pos.y)<50)p.ti++;return}
 if(now>(p.findAt||0)){p.findAt=now+600;p.ti=null;for(let i=tr.length-1;i>=Math.max(0,tr.length-60);i--){const q=tr[i];if(Math.hypot(q.x-p.pos.x,q.y-p.pos.y)<1100&&clearLine(p.pos.x,p.pos.y,q.x,q.y)){p.ti=i;break}}if(p.ti!=null)return}
 const L=WS.last&&WS.lastZone===zoneKey()?WS.last:P,r=wZone()*.55;
 if(!p.wander||now>p.wanderAt||Math.hypot(p.wander.x-p.pos.x,p.wander.y-p.pos.y)<50){p.wander={x:L.x+(Math.random()-.5)*2*r,y:L.y+(Math.random()-.5)*2*r};p.wanderAt=now+4000+Math.random()*2000}
 wCopStep(p,p.wander.x,p.wander.y,dt)}
function footSpot(cx,cy){   // somewhere just off screen round (cx, cy), clear to stand on: one with a clear run at you first
 let any=null;for(const r of [850,1050,1300,1650].map(far3))for(let g=Math.random()*6.28,i=0;i<14;i++,g+=.45){const x0=cx+Math.cos(g)*r,y0=cy+Math.sin(g)*r;if(inView(x0,y0,60)||worldBlocked(x0,y0,R+4))continue;
  if(clearLine(x0,y0,P.x,P.y))return{x:x0,y:y0};any=any||{x:x0,y:y0}}return any}

// ---------- the police cars ----------
const LIVERIES=[0,0,0,1,3];
function makeCar(x,y,ang,o={}){const five=WS.stars>=5;
 const c={k:'car',l:390,w:165,col:'#f4f4f2',cop:five?2:LIVERIES[Math.floor(Math.random()*LIVERIES.length)],hp:five?240:170,free:1,empty:0,locked:1,wcar:1,siren:1,zone:'dharavi',v0:0,ang,x,y,crew:2,stuckT:0,shotAt:0,ramAt:0,...o};
 PARKED.push(c);WS.cars.push(c);return c}
function wSpot(c,cx,cy){   // a road near (cx, cy), out of sight, pointing that way: or open ground if there's no road near
 if(typeof NET!=='undefined'&&NET){const near=NET.edges.map(e=>({e,q:rnProj(e.pts,cx,cy)})).filter(o=>o.q.d<far3(2600)).sort((u,v)=>u.q.d-v.q.d).slice(0,12);
  for(const {e,q} of near)for(const ds of [900,-900,1300,-1300,1800,-1800,2500,-2500].map(far3)){const s0=q.s+ds;if(s0<0)continue;const pr=rnSub(e.pts,s0,s0+40);if(pr.length<2)continue;
   const [[x1,y1],[x2,y2]]=pr,d=Math.hypot(x1-P.x,y1-P.y);if(d<far3(800)||d>far3(3600)||inView(x1,y1,260))continue;let ang=Math.atan2(y2-y1,x2-x1);if(Math.cos(ang-Math.atan2(cy-y1,cx-x1))<0)ang+=Math.PI;
   if(!wallAt(x1,y1,ang,c)&&!carAt(x1,y1,ang,c))return{x:x1,y:y1,ang}}}
 for(const r of [1300,1700,2200,2800].map(far3))for(let g=Math.random()*6.28,i=0;i<18;i++,g+=.35){const x1=cx+Math.cos(g)*r,y1=cy+Math.sin(g)*r,ang=g+Math.PI;
  if(!inView(x1,y1,260)&&!wallAt(x1,y1,ang,c)&&!carAt(x1,y1,ang,c))return{x:x1,y:y1,ang}}
 return null}
function roadNear(x,y){let b=null;if(typeof NET==='undefined'||!NET)return null;for(const e of NET.edges){const q=rnProj(e.pts,x,y);if(!b||q.d<b.d)b=q}return b&&b.d<1800?b:null}
function dropCar(c){const i=PARKED.indexOf(c);if(i>=0)PARKED.splice(i,1);const j=WS.cars.indexOf(c);if(j>=0)WS.cars.splice(j,1);
 if(c.traffic&&GOV&&!c.wrecked){const sp=rnSpot(c,new Map(),1500);if(sp){const [leg,s0,road]=sp;for(const k of ['free','x','y','empty','locked','wcar','siren','crew','deployed','leave','traffic','route','ri','routeAt','v0','sees','lookAt','stuckT','rev','prog','taken','wander'])delete c[k];
  rnFresh(c,road);c.leg=leg;c.route=leg.pts;c.len=leg.len;c.s=s0;GOV.cars.push(c)}}}   // a patrol car out of the traffic goes back into it
function patrolJoins(c){if(!WS.cars.includes(c)&&GOV.cars.includes(c)){const v=c.cur??500;takeFromTraffic(c);Object.assign(c,{empty:0,locked:1,wcar:1,siren:1,zone:'dharavi',v0:v,crew:2,traffic:1,stuckT:0,shotAt:0,ramAt:0});PARKED.push(c);WS.cars.push(c)}}
function deploy(c){c.deployed=1;c.v0=0;c.empty=1;c.locked=0;const n=c.crew;c.crew=0;   // the doors open and out they get
 for(let i=0;i<n;i++){const sd=i?1:-1;for(const f of [0,.3,-.3]){const x0=c.x+Math.cos(c.ang)*c.l*f-Math.sin(c.ang)*sd*(c.w/2+R+14),y0=c.y+Math.sin(c.ang)*c.l*f+Math.cos(c.ang)*sd*(c.w/2+R+14);if(!blocked(x0,y0)){makeCop(x0,y0);break}}}}
function carTick(c,dt,now){if(c===driving)return;const dP=Math.hypot(P.x-c.x,P.y-c.y),five=WS.stars>=5;
 if(c.wrecked||c.burnt){c.siren=0;if(c.crew)deploy(c);if(!inView(c.x,c.y,400)&&dP>2500)dropCar(c);return}
 if(c.leave||!WS.stars){c.leave=1;c.siren=0;if(!inView(c.x,c.y,300)&&dP>1400){dropCar(c);return}if(c.deployed)return;
  c.v0+=Math.max(-1500*dt,Math.min(500*dt,480-c.v0));copMove(c,dt);return}   // off back to the station: gone once out of sight
 if(c.deployed){if(Math.abs(c.v0)>1){c.v0*=Math.max(0,1-5*dt);copMove(c,dt)}if(dP>4200&&!inView(c.x,c.y,300)&&!(c.rb&&WS.rb&&WS.rb.cars.includes(c)))dropCar(c);return}
 if(now>(c.lookAt||0)){c.lookAt=now+180;c.sees=dP<wRange(V3.on?1900:1250)&&clearLine(c.x,c.y,P.x,P.y)}
 let tx,ty,want=WANT.carMax[WS.stars];
 if(c.sees&&dP>1800)c.sees=false;
 if(c.sees){WS.sawAt=now;c.route=null;tx=P.x;ty=P.y}
 else{const L=WS.last&&WS.lastZone==='dharavi'?WS.last:P;
  if(!c.route||now>c.routeAt||c.ri>=c.route.length){c.routeAt=now+4000;let g=L;if(Math.hypot(L.x-c.x,L.y-c.y)<700){const r=wZone()*.7,a=Math.random()*7,q=roadNear(L.x+Math.cos(a)*r,L.y+Math.sin(a)*r);if(q)g=q}   // there: cruise the roads round about
   c.route=typeof NET!=='undefined'&&NET?netRoute(c.x,c.y,g.x,g.y)||[[g.x,g.y]]:[[g.x,g.y]];c.ri=0;want*=.8}
  const r=c.route;while(c.ri<r.length-1&&Math.hypot(r[c.ri][0]-c.x,r[c.ri][1]-c.y)<260)c.ri++;tx=r[c.ri][0];ty=r[c.ri][1];if(c.ri>=r.length-1&&Math.hypot(tx-c.x,ty-c.y)<300)c.ri=r.length;want*=.85}
 const stop=!driving&&c.sees&&dP<620;   // you're on foot and they're on to you: pull up and get out
 if(c.rev>0){c.rev-=dt;c.v0=Math.max(-420,c.v0-1800*dt);steerTo(c,-(c.revDir||1)*9,1.8,dt)}
 else{let diff=Math.atan2(ty-c.y,tx-c.x)-c.ang;diff=Math.atan2(Math.sin(diff),Math.cos(diff));steerTo(c,diff,3,dt);
  if(stop)want=0;else if(c.sees){const you=driving?Math.abs(driving.v0):0;if(dP<650)want=Math.min(want,Math.max(480,you+300))}
  if(Math.abs(diff)>1)want*=.4;else if(Math.abs(diff)>.5)want*=.7;
  c.v0+=Math.max(-2200*dt,Math.min((five?1200:950)*dt,want-c.v0))}
 const bx=c.x,by=c.y;copMove(c,dt);
 if(stop&&Math.abs(c.v0)<160&&c.crew){deploy(c);return}
 if(driving&&Math.hypot(driving.x-c.x,driving.y-c.y)<c.l&&outline(c.x,c.y,c.ang,c,4).some(([u,v])=>inCar(u,v,driving))){c.x=bx;c.y=by;c.v0*=.4;   // it rams you
  if(WS.stars>=2&&now-c.ramAt>1100){c.ramAt=now;hurtVehicle(driving,Math.min(9,3+Math.abs(c.v0)/220));hurtPlayer(driving.k==='bike'?5:1);shake=Math.max(shake,12);rumble(240,.8,.5);
   SHOTS.push({x0:(c.x+driving.x)/2,y0:(c.y+driving.y)/2,at:now,kind:'pow'});const u=Math.atan2(driving.y-c.y,driving.x-c.x),nx=driving.x+Math.cos(u)*40,ny=driving.y+Math.sin(u)*40;if(!wallAt(nx,ny,driving.ang,driving)){driving.x=nx;driving.y=ny;P.x=nx;P.y=ny}}}
 else if(!driving&&inCar(P.x,P.y,c,R)){c.x=bx;c.y=by;c.v0*=.3;if(now-c.ramAt>900&&Math.abs(c.v0)>200){c.ramAt=now;hurtPlayer(12);shake=Math.max(shake,10)}}
 if(c.sees&&WS.stars>=3&&dP<820&&now>c.shotAt){c.shotAt=now+(five?900:1500)+Math.random()*700;const hit=Math.random()<(driving?.3:.42),ang=Math.atan2(P.y-c.y,P.x-c.x)+(hit?0:(Math.random()-.5)*.5);   // shooting out of the window
  SHOTS.push({x0:c.x+Math.cos(ang)*60,y0:c.y+Math.sin(ang)*60,x1:hit?P.x:c.x+Math.cos(ang)*(dP+300),y1:hit?P.y:c.y+Math.sin(ang)*(dP+300),at:now,kind:'tracer'});
  if(hit){if(driving){hurtVehicle(driving,2);hurtPlayer(3)}else hurtPlayer(7)}}
 const tgt=Math.hypot(tx-c.x,ty-c.y);if(!c.prog||now-c.prog.at>1800){if(c.prog&&c.prog.d-tgt<120&&dP>300&&!stop)c.stuckT++;else c.stuckT=0;c.prog={at:now,d:tgt}}   // stuck: back up and try again; out of sight, start again somewhere better
 if(dP>far3(6500)&&!inView(c.x,c.y,300)||c.stuckT>=2&&!inView(c.x,c.y,200))placeW(c);else if(c.stuckT>=1&&!(c.rev>0)){c.rev=.8;c.revDir=Math.random()<.5?1:-1;c.stuckT=0}}
function placeW(c){const L=wSeen()||!WS.last||WS.lastZone!=='dharavi'?P:WS.last,s=wSpot(c,L.x,L.y);if(!s){c.stuckT=0;return false}Object.assign(c,{x:s.x,y:s.y,ang:s.ang,v0:450,stuckT:0,route:null,prog:null,rev:0});return true}
function carsTick(dt,now){for(const c of [...WS.cars])carTick(c,dt,now);
 if(!WS.stars||now<WS.carAt)return;const live=WS.cars.filter(c=>!c.wrecked&&!c.burnt&&!c.deployed&&!c.leave).length;
 if(live<WANT.cars[WS.stars]){WS.carAt=now+(WS.stars>=4?1100:1700);const c={k:'car',l:390,w:165};const L=wSeen()||!WS.last||WS.lastZone!=='dharavi'?P:WS.last,s=wSpot(c,L.x,L.y);if(s)makeCar(s.x,s.y,s.ang,{v0:550})}}
function footTick(now){if(!WS.stars||driving||now<WS.footAt)return;WS.footAt=now+2400;
 if(wUnits().length>=WANT.foot[WS.stars])return;const L=wSeen()||!WS.last?P:WS.last,q=footSpot(L.x,L.y);if(q)makeCop(q.x,q.y)}

// ---------- roadblocks (four stars and up, while you drive) ----------
// in 3D you look right down the road: the block goes up round a bend or over the brow, or else a long way off
function blockSpot(e,s,sg){let far=null;
 for(let hop=0,acc=0;hop<8&&acc<19000;hop++){const room=sg>0?e.len-s:s;
  for(let d=Math.max(300,2300-acc);d<room-300;d+=350){const pr=rnSub(e.pts,s+sg*d,s+sg*d+40);if(pr.length<2)continue;if(!inView(pr[0][0],pr[0][1],250))return{e,sg,pr};if(!far&&acc+d>13500)far={e,sg,pr}}
  if(far)return far;acc+=room;const z=rnSub(e.pts,sg>0?e.len-60:0,sg>0?e.len:60),out=(p,d)=>{const [a,b]=d>0?p:[p[p.length-1],p[p.length-2]];return Math.atan2(b[1]-a[1],b[0]-a[0])};if(z.length<2)return null;
  const h=out(z,sg);let best=null,bk=.7;for(const m of (sg>0?e.b:e.a).arms){const p=m.edge.pts,k=m.edge===e?-1:Math.cos(out(p,m.dir)-h);if(k>bk){bk=k;best=m}}   // straight on over the junction
  if(!best)return null;e=best.edge;sg=best.dir;s=sg>0?0:e.len}
 return null}
function roadblockTick(now){const rb=WS.rb;
 if(rb){const d=Math.hypot(P.x-rb.x,P.y-rb.y);
  if(driving&&!driving.flat&&d<900){const s=rb.spikes;for(let i=0;i<=12;i++){const u=i/12;if(inCar(s.x0+(s.x1-s.x0)*u,s.y0+(s.y1-s.y0)*u,driving,6)){driving.flat=1;rumble(300,1,.8);shake=Math.max(shake,14);think('Spikes! The tyres are gone!',2600);break}}}
  rb.near=Math.min(rb.near??d,d);if((!WS.stars&&!inView(rb.x,rb.y,300)&&d>1500)||(d>(V3.on?rb.near+4500:3600)&&!inView(rb.x,rb.y,300))){for(const c of rb.cars)if(c!==driving)dropCar(c);WS.rb=null;WS.rbAt=now+12000}return}
 if(WS.stars<4||!driving||now<WS.rbAt||typeof NET==='undefined'||!NET)return;WS.rbAt=now+3000;
 const c=driving;let best=null;for(const e of NET.edges){const q=rnProj(e.pts,c.x,c.y);if(!best||q.d<best.q.d)best={e,q}}if(!best||best.q.d>best.e.road.w/2+60)return;   // only on a proper road
 let {e,q}=best,h=rnSub(e.pts,q.s,q.s+40),pr;if(h.length<2)return;const ea=Math.atan2(h[1][1]-h[0][1],h[1][0]-h[0][0]),s1=q.s+(Math.cos(c.ang-ea)>0?2300:-2300);let sg=s1>q.s?1:-1;
 if(V3.on){const b=blockSpot(e,q.s,sg);if(!b)return;({e,sg,pr}=b)}else{if(s1<300||s1>e.len-300)return;pr=rnSub(e.pts,s1,s1+40)}if(pr.length<2)return;const [[x1,y1],[x2,y2]]=pr,a=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(a),ny=Math.cos(a),hw=(e.road.cw||e.road.w-150)/2;
 if(!V3.on&&inView(x1,y1,250))return;const cars=[];
 for(const o of [-1,1])for(const [f,tw,sh] of [[.5,.35,0],[.5,.15,0],[.5,.35,180],[.5,.35,-180],[.4,0,0]]){const cx=x1+nx*o*hw*f+Math.cos(a)*sh,cy=y1+ny*o*hw*f+Math.sin(a)*sh,ang=a+Math.PI/2+o*tw,probe={k:'car',l:390,w:165};if(wallAt(cx,cy,ang,probe)||carAt(cx,cy,ang,probe))continue;   // nose to tail across the road: a few tries each
  cars.push(makeCar(cx,cy,ang,{deployed:1,crew:0,rb:1,empty:1,locked:0}));break}
 if(!cars.length)return;const bx=x1-Math.cos(a)*sg*300,by=y1-Math.sin(a)*sg*300;   // the stinger, on your side of the cars
 WS.rb={x:x1,y:y1,ang:a,cars,spikes:{x0:bx-nx*hw,y0:by-ny*hw,x1:bx+nx*hw,y1:by+ny*hw}};
 for(const o of [-.6,0,.6]){const px=x1+Math.cos(a)*sg*260+nx*o*hw,py=y1+Math.sin(a)*sg*260+ny*o*hw;if(!worldBlocked(px,py,R+4))makeCop(px,py,V3.on?{hold:1}:{})}}
function drawSpikes(){const rb=WS.rb;if(!rb||area!=='dharavi'||!inView(rb.x,rb.y,800))return;const s=rb.spikes,len=Math.hypot(s.x1-s.x0,s.y1-s.y0),a=Math.atan2(s.y1-s.y0,s.x1-s.x0);
 G.save();G.translate(s.x0,s.y0);G.rotate(a);gr(0,-9,len,18,'#2a2b2e');for(let u=10;u<len;u+=26){gp([[u,-9],[u+8,-20],[u+16,-9]],'#b8bcc2');gp([[u,9],[u+8,20],[u+16,9]],'#9aa0a6')}gr(0,-2,len,4,'#e8b820');G.restore()}
{const d0=driveTick;driveTick=function(dt){d0(dt);const c=driving;if(!c||!c.flat)return;const D=DRIVE[c.k];if(Math.abs(c.v0)>D.max*.45)c.v0=Math.sign(c.v0)*D.max*.45;   // on the rims
 if(Math.abs(c.v0)>150){c.ang+=(Math.random()-.5)*.03;if(Math.random()<.35){const r=-c.l*.32;SPARKS.push({x:c.x+Math.cos(c.ang)*r,y:c.y+Math.sin(c.ang)*r,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,at:performance.now(),life:220,zone:'dharavi'})}}}}
{const r0=repairRide;repairRide=function(){if(driving)delete driving.flat;r0()}}

// ---------- the helicopter (four stars and up) ----------
function heliTick(dt,now){let H=WS.heli;
 if(!H){if(WS.stars>=4&&now>WS.heliBack){const sd=Math.random()<.5?-1:1;WS.heli=H={x:P.x+sd*1900,y:P.y-1600,ang:0,vx:0,vy:0,hp:450,sx:P.x,sy:P.y,shotAt:now+3500,rot:0};wThink('A police helicopter! They can see me from up there.',3000,'heli')}return}
 H.rot+=dt*38;
 if(H.down){H.fall+=dt;H.ang+=dt*(4+H.fall*5);H.x+=H.vx*dt*.4;H.y+=H.vy*dt*.4+60*dt;if(H.fall>1.7){blastAt(H.x,H.y,430,{pops:5,noCrime:1,shakeK:1.3});WS.heli=null;WS.heliBack=now+45000}return}
 if(H.leave||WS.stars<4){H.leave=1;H.vy-=900*dt;H.y+=H.vy*dt;if(!inView(H.x,H.y,900)&&Math.hypot(H.x-P.x,H.y-P.y)>2600)WS.heli=null;return}
 const seen=wSeen(now),L=WS.last&&WS.lastZone==='dharavi'?WS.last:P,t=now/1000;
 let tx=seen?P.x:L.x+Math.cos(t*.5)*500,ty=(seen?P.y:L.y+Math.sin(t*.7)*380)-140;   // sits just behind the light
 if(V3.on){H.oa=(H.oa??Math.atan2(H.y-P.y,H.x-P.x))+dt*.2;tx+=Math.cos(H.oa)*2700;ty+=Math.sin(H.oa)*2700+140}   // in 3D it circles you, where you can see it and shoot back
 const ax=(tx-H.x)*1.6-H.vx*1.4,ay=(ty-H.y)*1.6-H.vy*1.4;H.vx+=ax*dt;H.vy+=ay*dt;const sp=Math.hypot(H.vx,H.vy),mx=1250;if(sp>mx){H.vx*=mx/sp;H.vy*=mx/sp}
 H.x+=H.vx*dt;H.y+=H.vy*dt;H.ang+=rnWrap(Math.atan2(P.y-H.y,P.x-H.x)-H.ang)*Math.min(1,dt*1.5);   // nose towards you
 let lx=seen?P.x:L.x+Math.cos(t*.9)*520,ly=seen?P.y:L.y+Math.sin(t*1.3)*380;const ld=Math.hypot(lx-H.x,ly-H.y-140),lf=V3.on?4600:480;if(ld>lf){lx=H.x+(lx-H.x)*lf/ld;ly=H.y+140+(ly-H.y-140)*lf/ld}   // the searchlight: it can only reach so far from the chopper
 const k=Math.min(1,dt*(seen?6:2)),mx2=1500*dt,ddx=(lx-H.sx)*k,ddy=(ly-H.sy)*k,dl=Math.hypot(ddx,ddy),f=dl>mx2?mx2/dl:1;H.sx+=ddx*f;H.sy+=ddy*f;
 if(area==='dharavi'&&Math.hypot(P.x-H.sx,P.y-H.sy)<260&&(seen||wMatch()>.5)){if(heliCover()){if(seen||WS.stars)wThink('Under cover. The chopper can\'t see me here.',2400,'cover')}else{WS.sawAt=now;H.lit=now}}   // from up there they go by the description
 if(WS.stars>=5&&now-(H.lit||0)<300&&now>H.shotAt){H.shotAt=now+1900+Math.random()*900;const hit=Math.random()<.42;   // the marksman
  SHOTS.push({x0:H.x,y0:H.y,x1:hit?P.x:P.x+(Math.random()-.5)*160,y1:hit?P.y:P.y+(Math.random()-.5)*160,at:now,kind:'tracer'});if(hit){if(driving){hurtVehicle(driving,3);hurtPlayer(3)}else hurtPlayer(8)}}}
function heliCover(){if(driving)return false;   // a tarp over the lane or a big tree: the light can't get through
 for(const o of nearCam(OVER_GRID))if(o.kind==='tarp'){const g=o.g,cx=g.a.x+(g.b.x-g.a.x)*o.q,cy=g.a.y+(g.b.y-g.a.y)*o.q;if(Math.hypot(P.x-cx,P.y-cy)<110)return true}
 if(typeof GOV!=='undefined'&&GOV&&GOV.trees)for(const tr of GOV.trees)if(Math.hypot(P.x-tr.x,P.y-tr.y)<tr.r*.8)return true;
 return false}
function heliHit(dmg){const H=WS.heli;if(!H||H.down)return;H.hp-=dmg;H.hitAt=performance.now();
 for(let i=0;i<6;i++){const a=Math.random()*7,v=200+Math.random()*400;SPARKS.push({x:H.x,y:H.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,at:performance.now(),life:250,zone:'dharavi'})}
 if(H.hp<=0){H.down=1;H.fall=0;think('Got the chopper! It is going down!',2600);crime('heli',H.x,H.y,{loud:1})}}
{const a0=attack;attack=function(){const before=shotAt;a0();const H=WS.heli,g=GUNS[equipped()];if(!H||H.down||!g||shotAt===before||area!=='dharavi')return;   // shooting at it: it's up above the rooftops, so walls don't get in the way
 const dx=Math.cos(dir),dy=Math.sin(dir),hx=H.x-P.x,hy=H.y-P.y,f=hx*dx+hy*dy,side=Math.abs(-hx*dy+hy*dx);if(V3.on?V3.onHeli(gunReach(g)+1200):f>0&&f<g.range+700&&side<120)heliHit(g.dmg*(g.pellets>1?g.pellets*.4:1))}}
function heliDraw(){if(V3.recording)return V3.live.heli();const H=WS.heli;if(!H||area!=='dharavi'||!inView(H.x,H.y,900))return;const now=performance.now(),sc=H.down?Math.max(.5,1.25-H.fall*.4):1.25;
 G.save();G.translate(H.x+110,H.y+170);G.rotate(H.ang);G.globalAlpha=.22;ge(0,0,120,40,0,'#000');gd(-150,0,14,'#000');G.globalAlpha=.08;gd(10,0,190,'#000');G.restore();G.globalAlpha=1;   // its shadow on the ground
 G.save();G.translate(H.x,H.y);G.rotate(H.ang);G.scale(sc,sc);
 gl([[-40,0],[-190,0]],'#1d2a44',16,'round');gp([[-185,-4],[-210,-30],[-200,-30],[-176,-4]],'#1d2a44');gd(-196,10,14,'rgba(200,210,220,.35)');   // tail boom, fin, tail rotor
 for(const s of [-1,1]){gl([[-50,s*46],[70,s*46]],'#2a2c30',7,'round');gl([[-20,s*30],[-20,s*46]],'#2a2c30',5);gl([[40,s*30],[40,s*46]],'#2a2c30',5)}   // skids
 ge(0,0,92,44,0,'#f2f2ee');ge(-6,0,80,44,0,'#f2f2ee');gr(-70,-44,110,12,'#1d4fa8');gr(-70,32,110,12,'#1d4fa8');ge(48,0,40,34,0,'#22303a');ge(56,-8,18,10,0,'rgba(255,255,255,.3)');   // the body, the blue band, the canopy
 G.save();G.rotate(-Math.PI/2);gt('POLICE',0,-18,18,'#1d4fa8','center',80);G.restore();
 const on=Math.floor(now/300)%2;gd(-30,-44,6,on?'#ff3020':'#5a1010');gd(-30,44,6,on?'#30ff60':'#105a20');
 G.rotate(H.rot);G.globalAlpha=.12;gd(0,0,190,'#d8dde2');G.globalAlpha=.85;for(let i=0;i<4;i++){G.rotate(Math.PI/2);gl([[0,0],[190,0]],'#2a2c30',9,'round')}G.globalAlpha=1;gd(0,0,12,'#3a3d42');   // the rotor
 G.restore();if(H.hitAt&&now-H.hitAt<120){G.globalAlpha=.5;gd(H.x,H.y,60,'#fff4d6');G.globalAlpha=1}
 if(H.down){for(let i=0;i<4;i++){const q=(now/700+i/4)%1;G.globalAlpha=(1-q)*.5;gd(H.x-q*90,H.y-q*160,30+q*60,'#2a2622')}G.globalAlpha=1}}
function heliLight(){if(V3.on)return;const H=WS.heli;if(!H||H.down||H.leave||area!=='dharavi')return;const dk=typeof darkness==='function'?darkness():0,k=.1+.4*dk;
 x.save();x.translate(-camX,-camY);x.globalCompositeOperation='lighter';
 const g=x.createRadialGradient(H.sx,H.sy,0,H.sx,H.sy,300);g.addColorStop(0,`rgba(255,250,225,${k})`);g.addColorStop(.7,`rgba(255,245,210,${k*.6})`);g.addColorStop(1,'rgba(255,245,210,0)');x.fillStyle=g;x.beginPath();x.arc(H.sx,H.sy,300,0,7);x.fill();
 const a=Math.atan2(H.sy-H.y,H.sx-H.x);x.fillStyle=`rgba(255,250,225,${.05+.08*dk})`;x.beginPath();x.moveTo(H.x,H.y);x.lineTo(H.sx+Math.cos(a+Math.PI/2)*240,H.sy+Math.sin(a+Math.PI/2)*240);x.lineTo(H.sx-Math.cos(a+Math.PI/2)*240,H.sy-Math.sin(a+Math.PI/2)*240);x.closePath();x.fill();
 x.restore()}

// ---------- the railway police ----------
function stationTick(now){if(!WS.stars)return;const s=stationOf(),z=zoneKey();
 if(s.isTrain){const st=rideState();if(!st||!ride||WS.stars<2)return;if(st.docked&&ride.wCi!==st.ci){ride.wCi=st.ci;if(ride.wBoard==null){ride.wBoard=1;return}   // the stop you got on at: nobody yet
   const side=platformSide(st),y0=side==='top'?CAB.wall+R+8:CAB.h-CAB.wall-R-8;let n=Math.min(WS.stars>=4?3:2,5-wUnits().length),used=[];
   for(const dx of s.cabDoors)for(const o of [-40,40]){if(n<=0)break;const a=dx+o;if(cabBlocked(a,y0,R)||used.some(u=>Math.abs(u-a)<120)||Math.hypot(a-P.x,y0-P.y)<250)continue;used.push(a);makeCop(a,y0,{rail:1});n--}
   if(used.length)setTimeout(()=>think(`Railway police getting on at ${nice(stopName(st.c.k))}!`,2600),1200)}return}
 if(WS.stars<2||WS.stZone===z||now<WS.stAt)return;WS.stZone=z;const n=Math.min(6,WS.stars+1),wy=s.wallY||s.spawn.y-700,gy=s.gatesY||s.spawn.y-400;let k=0;
 for(const [a,b] of [[1250,wy+330],[1750,wy+330],[1500,gy-90],[1150,gy+260],[1850,gy+260],[1500,gy+420]]){if(k>=n)break;if(stationBlocked(a,b,R+6))continue;makeCop(a,b,{rail:1});k++}
 if(k)wThink('Railway police! They knew I was coming down here.',2800,'rail')}
{const e0=enterArea;enterArea=function(to){const from=area,now=performance.now();if(from==='dharavi'&&to==='station'&&WS.stars)WS.under={x:P.x,y:P.y};
 e0(to);if(!WS.stars)return;
 if(to==='station'){WS.stAt=now+2500;if(save.station==='train'&&ride){ride.wCi=null;ride.wBoard=null}}
 if(to==='dharavi'&&from==='station'){WS.trail=[];if(now-WS.sawAt<4000){WS.last={x:P.x,y:P.y};WS.lastZone='dharavi'}else if(WS.under){WS.last=WS.under;WS.lastZone='dharavi'}}   // came up: if they were onto you down there, they radioed where you came out
 else if(to==='dharavi'){WS.trail=[]}}}

// ---------- every frame ----------
function wantedTick(dt,now){sirenTick(now);if(!dt)return;
 if(call.phase==='talk'||inChapter()||doorFade||salimCut||voyage||ngCut||typeof derailCut!=='undefined'&&derailCut)return;
 if(WS.stars&&(typeof HR!=='undefined'&&HR&&HR.on||area==='island'||cheats.noWanted))clearWanted();   // the bank job has its own police; Moti Tapu is the syndicate's
 if(WS.scam&&area==='dharavi'){WS.scam=null;rallyCops(P.x,P.y);raise('scam',P.x,P.y,true);if(WS.stars)setTimeout(()=>think('The Cyber Crime Cell is right outside! Three stars!',3000),200)}   // out of the raided call centre, straight into the Cyber Crime Cell (js/scam.js)
 if(WS.derail&&area==='dharavi'){const d=WS.derail;WS.derail=null;rallyCops(P.x,P.y);raise('derail',d.x,d.y,true)}   // thrown out of the derailed train, right in front of everyone
 for(let i=WS.reports.length-1;i>=0;i--)if(now>=WS.reports[i].at){const r=WS.reports.splice(i,1)[0];if(!wantedOff()){raise(r.kind,r.x,r.y,false);if(r.t>WS.sawAt)describe(r.car,r.wpn)}}   // phoned in
 if(WS.stars)for(const p of MOB)if(p.cop&&!p.wunit&&!p.heistCop&&!p.raidCop&&p.zone===zoneKey()&&p.mode==='fight'&&!p.foe)joinUnit(p,p.pos);   // a policeman who got into it the ordinary way
 if(area==='dharavi'){carsTick(dt,now);footTick(now);roadblockTick(now);heliTick(dt,now);
  if(WS.stars&&now-WS.sawAt<1500){const tr=WS.trail,l=tr[tr.length-1];if(!l||Math.hypot(P.x-l.x,P.y-l.y)>120){tr.push({x:P.x,y:P.y});if(tr.length>300)tr.shift()}}}   // the way you went while they could see you
 else if(area==='station')stationTick(now);
 wantedCool(dt,now);
 if(WS.stars&&WS.desc&&!wSeen(now)){const m=wMatch(),d=WS.desc,a=d.name==='ON FOOT'?'someone on foot':'the '+d.name.toLowerCase();   // changed your look while they can't see you
  if(m<1&&WS.mPrev>=1)wThink(d.car&&driving?`A different ride. They're still looking for ${a}.`:d.car?`On foot now. They're looking for ${a}.`:driving?`In a car now. They're looking for someone on foot.`:`Put it away. They're looking for someone with a ${wpnName(d.wpn).toLowerCase()}.`,3000,'desc')
  else if(m>=1&&WS.mPrev<1)wThink(d.car?`Back in ${a}. They know this one.`:`The ${wpnName(d.wpn).toLowerCase()} is out. They know it.`,2600,'known');
  WS.mPrev=m}else WS.mPrev=WS.desc?wMatch():1;
 const sn=wSeen(now);if(!sn&&WS.seenPrev)WS.goneAt=now;if(sn&&!WS.seenPrev&&WS.stars&&now-(WS.goneAt||0)>4000&&now-WS.popAt>1500&&WS.desc&&WS.desc.car&&driving===WS.desc.car)wThink('They spotted the car!',2200,'spotcar');WS.seenPrev=sn;   // found again after a while: it was the car that gave you away
 const cuff=!driving&&WS.stars&&[...MOB].some(p=>p.wunit&&p.zone===zoneKey()&&p.mode==='fight'&&now-(p.cuffAt||0)<150);   // a policeman's hand on your collar
 WS.bust=cuff?WS.bust+dt:Math.max(0,WS.bust-dt*1.5);if(WS.bust>=1.6){WS.bust=0;busted()}}
(function wloop(now){requestAnimationFrame(wloop);const dt=Math.min(.05,(now-(wloop.at||now))/1000);wloop.at=now;
 if(typeof screen!=='undefined'&&screen==='game')wantedTick(paused?0:dt,now)})(performance.now());

// ---------- sirens ----------
let siren=null;
function sirenTick(now){let near=1e9;
 if(area==='dharavi'&&!paused&&screen==='game')for(const c of PARKED)if((c.siren||c.police)&&c.zone==='dharavi'&&!c.wrecked&&c!==driving){const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<near)near=d}   // the bank job's cars too
 const want=near<3400?1-near/3400:0;if(!want&&!siren)return;
 try{if(typeof audio==='undefined'||!audio||audio.state!=='running')return;
  if(!siren){const o=audio.createOscillator(),o2=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=1500;g.gain.value=0;
   o.connect(f);o2.connect(f);f.connect(g);g.connect(gain);o.start();o2.start();siren={o,o2,g}}
  const t=audio.currentTime,fast=WS.stars>=4||typeof HR!=='undefined'&&HR&&HR.chase,u=fast?(Math.sin(now/1000*Math.PI*2*2.6)>0?1:0):.5-.5*Math.cos(now/1000*Math.PI*2*.42),fr=600+u*560;   // a slow wail, or hi-lo when it's serious
  siren.o.frequency.setTargetAtTime(fr,t,fast?.008:.05);siren.o2.frequency.setTargetAtTime(fr*1.005,t,fast?.008:.05);siren.g.gain.setTargetAtTime(muted?0:want*want*.05,t,.12)}catch(e){}}

// ---------- the panel (bottom left, like the bank job's) ----------
function wFitLabel(t,a,b,size,col,room){x.font=`bold ${size}px system-ui,sans-serif`;const w=x.measureText(t).width;x.save();if(w>room){x.translate(a,0);x.scale(room/w,1);x.translate(-a,0)}label(t,a,b,size,col,'left');x.restore()}   // squeezed to fit
function wantedHud(){const now=performance.now(),b=(now-WS.bustedAt)/1000;
 if(b<3.2){rect(0,0,W,H,`rgba(0,0,0,${b<.3?b/.3*.85:b>2.6?(3.2-b)/.6*.85:.85})`);if(b<2.8){label('BUSTED',640,360,72,'#5aa8ff');label(WS.fine?'Fine: '+rupees(WS.fine):'Let off with a warning',640,408,22,'#e8dcc0')}return}
 const lost=!WS.stars&&now-WS.lostAt<2800;if(!WS.stars&&!lost)return;
 const seen=wSeen(now),under=area==='station',onTrain=under&&stationOf().isTrain||typeof rlRiding==='function'&&rlRiding(),k=.5+.5*Math.sin(now/110);
 if(WS.stars&&seen&&area==='dharavi'){const red=Math.floor(now/260)%2===0,a=.06+.05*WS.stars*k,col=red?`rgba(255,40,30,${a})`:`rgba(40,110,255,${a})`,e=12;rect(0,0,W,e,col);rect(0,H-e,W,e,col);rect(0,0,e,H,col);rect(W-e,0,e,H,col)}   // the screen edges flash while they can see you
 const D=WS.stars&&WS.desc,pop=Math.max(0,1-(now-WS.popAt)/500),pw=400,ph=D?118:92,px=GAP,py=hudY(ph,onTrain),fade=lost?Math.min(1,(2800-(now-WS.lostAt))/500):1;
 x.save();x.globalAlpha=fade;
 rect(px,py,pw,ph,'rgba(10,8,6,.85)');x.strokeStyle=pop>0&&Math.floor(now/80)%2?'#ff4030':'#c9a227';x.lineWidth=2+pop*2;x.strokeRect(px,py,pw,ph);
 let st,sc;if(lost){st='LOST THEM';sc='#7ff0ad'}else if(WS.bust>0){st='BEING ARRESTED';sc=`rgba(90,168,255,${.6+.4*k})`}else if(seen){st='SPOTTED';sc=`rgba(255,80,60,${.6+.4*k})`}else{st='SEARCHING '+mmss(WS.cool);sc='#f1d58a'}
 label(st,px+pw-16,py+35,15,sc,'right');const sw=x.measureText(st).width;
 label('WANTED',px+16,py+34,13,'#b89a4a','left');const ck=WS.crimeK||WS.lostK;if(ck)wFitLabel(CRIMES[ck].name,px+88,py+35,18,'#f0d36a',pw-16-88-sw-14);
 rect(px+16,py+50,pw-32,1,'rgba(201,162,39,.35)');
 if(WS.stars&&!seen&&WS.bust<=0)rect(px+16,py+49,(pw-32)*Math.max(0,WS.cool/WANT.cool[WS.stars]),3,'#f1d58a');   // runs down as they give up
 if(WS.bust>0)rect(px+16,py+49,(pw-32)*Math.min(1,WS.bust/1.6),3,'#5aa8ff');
 const blink=seen?(Math.floor(now/200)%2?'#ff4030':'#fff4d6'):(Math.floor(now/450)%2?'#fff4d6':'rgba(255,244,214,.35)');
 for(let i=0;i<5;i++){const on=i<WS.stars,sz=on?20+pop*10:20;label('★',px+16+i*26-(on?pop*5:0),py+79+(on?pop*3:0),sz,on?blink:'rgba(255,244,214,.14)','left')}
 const n=WS.cars.filter(c=>!c.wrecked&&!c.leave&&c.zone==='dharavi').length+wUnits().length;
 if(WS.stars)label(`POLICE ${n}${WS.heli&&!WS.heli.down?' · HELI':''}`,px+pw-16,py+77,14,'#e8dcc0','right');
 if(D){const m=wMatch(),txt=D.name+(D.wpn?' · '+wpnName(D.wpn):'');rect(px+16,py+93,pw-32,1,'rgba(201,162,39,.22)');   // what they're looking for, and whether that's you right now
  label('LOOKING FOR',px+16,py+110,11,'#b89a4a','left');const tag=seen?'':m>=1?'THAT\'S YOU':m<.5?'NOT YOU':'';
  wFitLabel(txt,px+108,py+111,13,m>=1||seen?'#ffb09a':'#e8dcc0',pw-32-92-(tag?78:0));
  if(tag)label(tag,px+pw-16,py+110,11,m>=1?`rgba(255,90,60,${.65+.35*k})`:'#7ff0ad','right')}
 x.restore()}
{const h0=worliHud;worliHud=function(){h0();if(!(typeof HR!=='undefined'&&HR&&HR.on))wantedHud()}}
{const b0=buntyLeashHud;buntyLeashHud=function(){if(area==='station'&&!(typeof HR!=='undefined'&&HR&&HR.on))wantedHud();b0()}}

// ---------- the minimap: the police, and the circle they are searching ----------
{const m0=minimap;minimap=function(){m0();if(call.phase==='talk'||area!=='dharavi'||!WS.stars&&!WS.cars.length&&!WS.heli)return;
 const {a,b}=miniBox(),vw=MINI.w*MS*.9,vh=MINI.h*MS*.9,sx=Math.max(GX0,Math.min(WORLD.w-vw,P.x-vw/2)),sy=Math.max(GY0,Math.min(WORLD.h-vh,P.y-vh/2)),k=MINI.w/vw,now=performance.now(),on=Math.floor(now/250)%2;
 x.save();x.beginPath();x.rect(a,b,MINI.w,MINI.h);x.clip();
 if(WS.stars&&!wSeen(now)&&WS.last&&WS.lastZone==='dharavi'){const cx=a+(WS.last.x-sx)*k,cy=b+(WS.last.y-sy)*k,r=wZone()*k;x.beginPath();x.arc(cx,cy,r,0,7);x.fillStyle=`rgba(255,60,40,${.12+.06*Math.sin(now/300)})`;x.fill();x.strokeStyle='rgba(255,90,60,.7)';x.lineWidth=1.5;x.stroke()}
 if(WS.rb)rect(a+(WS.rb.x-sx)*k-6,b+(WS.rb.y-sy)*k-2,12,4,'#e8b820');
 for(const c of WS.cars)if(!c.wrecked&&!c.leave){const gx=a+(c.x-sx)*k,gy=b+(c.y-sy)*k;rect(gx-4,gy-4,8,8,'#101010');rect(gx-3,gy-3,6,6,on?'#ff3a2a':'#3a8aff')}
 for(const p of MOB)if(p.wunit&&p.zone==='dharavi'&&p.mode!=='down'&&!p.leave)disc(a+(p.pos.x-sx)*k,b+(p.pos.y-sy)*k,3,on?'#3a8aff':'#ff3a2a');
 const H=WS.heli;if(H&&!H.down){const gx=a+(H.x-sx)*k,gy=b+(H.y-sy)*k;disc(gx,gy,6,'#101010');disc(gx,gy,4.5,'#fff4d6');x.strokeStyle='#101010';x.lineWidth=1.5;x.beginPath();x.moveTo(gx-8,gy-8);x.lineTo(gx+8,gy+8);x.moveTo(gx+8,gy-8);x.lineTo(gx-8,gy+8);x.stroke()}
 x.restore()}}

// ---------- drawing in the world ----------
{const s0=drawScorch;drawScorch=function(){s0();drawSpikes();nadeRings()}}                 // the stinger, flat on the road
{const m0=mainlandStations;mainlandStations=function(){m0();heliDraw()}}       // the helicopter, over the rooftops
{const s0=skyLight;skyLight=function(kind){s0(kind);if(kind==='street')heliLight()}}   // its searchlight, bright against the night
// patrolmen on the beat: about one person in twenty on the streets is a policeman in khaki, with a beret and a lathi
for(const p of PEOPLE){if(p.kid||p.guard||p.cust||!p.a||!p.b||Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)<400||typeof BANK!=='undefined'&&BANK.hall&&inside(p.a.x,p.a.y,BANK,300))continue;
 if(rnd((p.ph||1)*7.31)<.05){p.cop=1;p.patrol=1;p.gun=true;p.shirt=COP_LOOK.shirt;p.hair='#15100c';p.saree=false;p.v=Math.min(p.v||60,55)}}
{const d0=drawPeople;drawPeople=function(t,v){d0(t,v);if(V3.recording)return;for(const p of nearCam(PEOPLE_GRID)){if(!p.cop||p.mode)continue;const q=routinePos(p,t);if(q.x<v.l-60||q.x>v.r+60||q.y<v.t-60||q.y>v.b+60)continue;
 copCap(q.x,q.y,q.ang);G.save();G.translate(q.x,q.y);G.rotate(q.ang);gl([[8,20],[40,30]],'#6b4a2a',5,'round');G.restore()}}}   // and the lathi
// patrol cars in the traffic: about one car in thirty
{const f0=rnFresh;rnFresh=function(c,p,r=Math.random){delete c.cop;const o=f0(c,p,r);if(o.k==='car'&&!o.mod&&r()<.035)o.cop=LIVERIES[Math.floor(r()*LIVERIES.length)];return o}}

// ---------- no hiding indoors while they watch; no boat to the island; no ride home ----------
{const g0=goThrough;goThrough=function(to){if(WS.stars&&wSeen()&&area==='dharavi'&&['shop','house','garage','locker'].includes(to)){wThink('Not with the police watching me!',2200,'nohide');return}g0(to)}}
{const p0=boatPromptText;boatPromptText=function(){const t=p0();return t&&WS.stars&&area==='dharavi'?'LOSE THE POLICE FIRST':t}}
{const e0=boatE;boatE=function(){if(WS.stars&&area==='dharavi'&&boatPromptText()){think("Lose the police first. I'm not leading them to Moti Tapu.",3000);return true}return e0()}}
{const r0=rideHome;rideHome=function(){if(WS.stars){ph.err='Not with the police after me!';return}r0()}}
function cheatStars(n){if(area!=='dharavi'&&area!=='station'){said('Only on the streets or in a station.');return}if(typeof HR!=='undefined'&&HR&&HR.on){said('Not during the bank job.');return}
 cheats.noWanted=false;const now=performance.now(),was=WS.stars;WS.heat=Math.max(WS.heat,WANT.heat[n]);if(n<WS.stars){WS.stars=0;standDown()}
 if(!WS.stars){WS.trail=[];WS.carAt=now+1200;WS.footAt=now+400;WS.stZone=null;WS.stAt=now+1500}
 WS.stars=n;WS.crimeK=WS.crimeK||'assault';WS.sawAt=now;WS.last={x:P.x,y:P.y};WS.lastZone=zoneKey();WS.cool=WANT.cool[n];WS.popAt=now;describe();if(n<was)for(const c of WS.cars)c.leave=0;said(`${n} star${n>1?'s':''}. Here they come.`)}
