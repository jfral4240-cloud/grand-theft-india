// TAKING OUT THE NAAG at SAFE-NET GLOBAL: the part of Chapter 2 after gearing up. Loaded after js/chapter2.js.
// The crew has a plan, and gives it to you at the table: four Naag guard posts stand round SAFE-NET GLOBAL (js/scam.js),
// one on each corner of the block. Take out all four, then walk in and work a shift like any other day. After the shift
// Vicky Sir goes for his chai: swap the money on his desk for Pappu's C4, walk out, go home to Moti Tapu and tell the
// crew. Then the film: the detonator on the table, and the inside of SAFE-NET blowing up. The Naag lose Little Bengaluru.
// Chapter 2 is not over: they will want it back.
// save.ch2.s goes on from 'plan' (geared up): plancall (Bunty's call is due) -> brief (the table) -> posts (c.posts: 1 for
//   each one taken) -> inside (a shift; c.from: how many you had done before) -> swap -> away (c.rang: he has rung) -> boom
//   (the film is due, and plays again if the game was closed in the middle) -> taken.
// The guards live in MOB (js/combat.js) with a mind of their own (ngAI). With your hands empty you are Kevin from the
// floor and they let you pass; pull a weapon near a post, or hurt one of them, and the whole post opens fire. A post
// counts once all four of its men are down, and stays down. The police keep off these streets while you do it (the Naag
// pay them to: wantedOff in js/wanted.js). The film in 3D, and the posts and the ruin in 3D: js/3d/naag3.js.
const NG_MONEY=100000;   // on Vicky's desk: one lakh, the same as they took from you
const NG_POSTS=[   // a: which way it faces; hw: half as wide as it is; the two at the back stand between two walls
 {name:'NORTH-WEST CORNER',x:8270,y:-17860,a:-Math.PI/2,hw:150},{name:'NORTH-EAST CORNER',x:10730,y:-17860,a:-Math.PI/2,hw:150},
 {name:'SOUTH-WEST CORNER',x:8060,y:-16282,a:Math.PI,hw:86,flag:[-78,0]},{name:'SOUTH-EAST CORNER',x:10960,y:-16282,a:0,hw:86,flag:[134,58]}];
const ngAt=(q,f,s)=>({x:q.x+Math.cos(q.a)*f-Math.sin(q.a)*s,y:q.y+Math.sin(q.a)*f+Math.cos(q.a)*s});   // f: in front of the post, s: to its side
const NG_BAGS=q=>[[96,-q.hw,122,-42],[96,42,122,q.hw],...(q.hw>100?[[4,-q.hw,96,-q.hw+26],[4,q.hw-26,96,q.hw]]:[])];   // the sandbags: f0,s0,f1,s1
for(const q of NG_POSTS){q.i=NG_POSTS.indexOf(q);q.flag=q.flag||[60,q.hw+34];q.bags=NG_BAGS(q).map(([a,b,c2,d])=>{const p=ngAt(q,a,b),r=ngAt(q,c2,d);return{x:Math.min(p.x,r.x),y:Math.min(p.y,r.y),w:Math.abs(p.x-r.x),h:Math.abs(p.y-r.y)}});q.men=[];q.hot=false;q.eye=0}
const NG_MID={x:CALLC.x+CALLC.w/2,y:CALLC.y+CALLC.h/2};
const NG_STEPS=['posts','inside','swap','away','boom','taken'];
const ngS=()=>{const c=ch2();return c?c.s:null};
const ngUp=()=>NG_STEPS.includes(ngS());                 // the posts stand there from the plan on
const ngLeft=()=>{const c=ch2();return 4-((c&&c.posts)||[]).filter(Boolean).length};
const ngGone=()=>ngS()==='taken'&&!cheats.callc;         // SAFE-NET is a ruin (the cheat that opens it any time still opens it)
const ngOwnDesk=()=>['inside','swap','away','boom'].includes(ngS());   // the money on the desk can be picked up, so it is drawn apart from the desk
const ngTurf=()=>ngS()==='posts'&&area==='dharavi'&&Math.hypot(P.x-NG_MID.x,P.y-NG_MID.y)<4200;
let ngSwap=null,ngCut=null,ngDueAt=0,ngSaid=null,ngBan=null,ngBarkAt=0;   // ngSwap: {at} while your hands are busy; ngCut: the film
const ngArmed=()=>ngS()==='away'||ngS()==='boom'||!!ngSwap&&performance.now()-ngSwap.at>1000;   // the C4 is on the desk, the money is in your bag
const ngVickyOut=()=>!!keeperAt&&Math.hypot(keeperAt.x-1400,keeperAt.y-225)>430;
// ---------- what is said ----------
const NG_CALL=[['BUNTY','Kevin. It is time.'],
 ['YOU','The Naag?'],
 ['BUNTY','We have a plan. A proper one, with a map and everything. Not on the phone. You know who listens to phones in this city.'],
 ['BUNTY','Come to the table. The whole crew is here.']];
const NG_BRIEF=[['BUNTY','Sit. Today we stop talking about the Naag and start hurting them. Pappu, the map.'],
 ['PAPPU','SAFE-NET GLOBAL. One building, four guard posts outside, one on every corner of the block. Sandbags, a snake flag, four boys with guns at each.'],
 ['TIGER','That is the wall round their money. So first, the wall. Take out all four posts. That is what the AK is for.'],
 ['YOU','Sixteen men with guns. And nobody calls the police?'],
 ['KAKA','The Naag pay the police to stay off those streets. Today that works for us.'],
 ['TIGER','They know your face. With your hands empty you are only Kevin from the floor, and they let you walk right up. The moment they see a gun, they shoot.'],
 ['YOU','And Vicky Sir? He will hear the shooting.'],
 ['PAPPU','Thirty-six boys shouting into phones? He would not hear a train.'],
 ['BUNTY','When the last post is down, you walk in and start a shift like normal. Headset on, three calls. Kevin, the best liar on the floor.'],
 ['BUNTY','After the shift Vicky goes for his chai, and the day\'s money sits there on his desk. One lakh. The same as they took from you.'],
 ['PAPPU','You take the money, and you leave this. C4, with a radio in it. Same size, same weight. He will not know until it is too late.'],
 ['YOU','Swap the money for the bomb. And then?'],
 ['BUNTY','Then you walk out. Slowly. And you come home, to this table. We push the button from here, all of us together.'],
 ['KAKA','And the boys on the phones?'],
 ['PAPPU','I set off the fire alarm first. Everybody out on the road, then boom. Nobody dies for Vicky\'s phone bill.'],
 ['TIGER','Four posts. One shift. One swap. Then home.'],
 ['YOU','Four posts, one shift, one swap. Then boom.']];
const NG_AWAY_CALL=[['BUNTY','Tell me it is on that desk.'],
 ['YOU','Right where the money was. He put his chai glass on it.'],
 ['BUNTY','HA! Do not run. Do not look back. Come home, and we finish this at the table.']];
const NG_BOOM=[['BUNTY','Everybody quiet. Kevin. Is it in?'],
 ['YOU','On his desk. And this is what was there before.'],
 ['KAKA','One lakh. To the last rupee. I like a debt that pays itself.'],
 ['PAPPU','Fire alarm is ringing... now. Give them a minute. Every one of them is out on the road, looking up.'],
 ['TIGER','Vicky Sir too. Holding his chai.'],
 ['PAPPU','Here. The red button. You carried it in, you do it.'],
 ['BUNTY','For my name. For your lakh. For every grandmother they ever rang.']];
const NG_AFTER=[['BUNTY','HA HA! Did you see that?! There is no floor two any more!'],
 ['KAKA','Four corners gone. Their biggest floor gone. Little Bengaluru does not belong to the Naag tonight.'],
 ['PAPPU','Our flag is already going up on the corners.'],
 ['TIGER','Do not celebrate too long. That was one floor. Whoever runs the Naag just lost face in front of the whole city.'],
 ['YOU','So they come for us.'],
 ['BUNTY','They come for us. Let them. This is not over, Kevin. It has only started.']];
// ---------- the story's steps ----------
{const c0=ch2Call;ch2Call=function(){const c=ch2();if(!c||!['plancall','away'].includes(c.s))return c0();
 if(!ch2DueAt||performance.now()<ch2DueAt||chEnd||area==='shop'||ngCut)return null;const far=!['island','motihome','academy'].includes(area);
 return c.s==='plancall'?{who:'BUNTY',lines:NG_CALL,id:'ngplan',ride:far}:c.rang?null:{who:'BUNTY',lines:NG_AWAY_CALL,id:'ngaway',ride:far}}}
{const d0=jobCallDone;jobCallDone=function(id){const c=ch2();
 if(id==='ngplan'){c.s='brief';ch2DueAt=0;writeSave();setTimeout(()=>think('The crew has a plan for the Naag. The table on Moti Tapu.',3400),400);return}
 if(id==='ngaway'){c.rang=1;ch2DueAt=0;writeSave();return}
 d0(id)}}
{const h0=heistE;heistE=function(){const c=ch2();
 if(c&&(c.s==='brief'||c.s==='away')&&nearCrew()){held.clear();target=null;const plan=c.s==='brief';
  salimCut={lines:plan?NG_BRIEF:NG_BOOM,i:0,at:performance.now()+200,end:()=>{
   if(plan){c.s='posts';c.posts=[0,0,0,0];ngReset();saveGame();setTimeout(()=>think('Four guard posts, one on each corner of SAFE-NET GLOBAL. The C4 is in my bag.',4200),300)}
   else{c.s='boom';saveGame();ngFilm()}}};return true}
 return h0()}}
{const d0=drawIslandOver;drawIslandOver=function(wt){d0(wt);const s=ngS();
 if((s==='brief'||s==='away')&&nearCrew()&&!paused&&!(heistOpen()&&!(save.heist||{}).pay)){const t=ISL.table;gt(`${K('E')}: ${s==='brief'?'HEAR THE PLAN':'TELL THE CREW IT IS DONE'}`,t.x+t.w/2,t.y-40,26,'#7ff0ad')}}}
{const g0=goalText;goalText=function(){const c=ch2(),s=c&&c.s,home=['island','motihome','academy'].includes(area);
 if(!c||area==='island'&&typeof raidOn==='function'&&raidOn())return g0();
 if(s==='plan'&&c.geared)return "CHAPTER 2: WAIT FOR BUNTY'S CALL";
 if(s==='plancall')return "CHAPTER 2: BUNTY'S CALLING";
 if(s==='brief')return home?'CHAPTER 2: HEAR THE PLAN AT THE TABLE':'CHAPTER 2: BACK TO MOTI TAPU · THE CREW HAS A PLAN';
 if(s==='posts')return `CHAPTER 2: TAKE OUT THE NAAG GUARD POSTS ROUND SAFE-NET · ${4-ngLeft()}/4`;
 if(s==='inside')return area==='shop'?'CHAPTER 2: WORK A SHIFT LIKE NORMAL · TALK TO VICKY SIR':'CHAPTER 2: GO IN AND START A SHIFT · SAFE-NET GLOBAL';
 if(s==='swap')return area==='shop'?"CHAPTER 2: SWAP THE MONEY ON VICKY'S DESK FOR THE C4":'CHAPTER 2: BACK IN · THE C4 IS NOT ON THE DESK YET';
 if(s==='away'||s==='boom')return home?'CHAPTER 2: TELL THE CREW AT THE TABLE':area==='shop'?'CHAPTER 2: THE C4 IS SET · WALK OUT':'CHAPTER 2: BACK TO MOTI TAPU · THE CREW IS WAITING';
 if(s==='taken')return 'CHAPTER 2: LITTLE BENGALURU IS OURS · THE NAAG WILL HIT BACK · MORE SOON';
 return g0()}}
{const j0=jobBlips;jobBlips=function(){const out=j0(),c=ch2();if(!c)return out;
 if(c.s==='posts')for(const q of NG_POSTS)if(!c.posts[q.i])out.push([q,'job','NAAG GUARD POST: '+q.name]);
 if(c.s==='inside'||c.s==='swap')out.push([CALLC.door,'job','CHAPTER 2: SAFE-NET GLOBAL']);
 return out}}
// the doors: not before the posts are down, and not once the C4 is on the desk. [what the prompt says, what you think]
function ngShut(){const s=ngS();
 return s==='posts'&&!cheats.callc?['GUARD POSTS FIRST',`The guards on the corners see everybody who goes in and out. ${ngLeft()===1?'One more guard post':`All ${ngLeft()===4?'four':'four, '+ngLeft()+' to go'}`} first.`]:
  s==='away'||s==='boom'?['DO NOT GO BACK IN','There is a block of C4 on that desk. I am not going back in there.']:
  ngGone()?['BURNT OUT','Nothing left in there but ash and melted headsets.']:null}
{const u0=useShop;useShop=function(s){const no=s&&stallWord(s)==='CALLS'&&area!=='shop'&&ngShut();if(no){think(no[1],3200);return}u0(s)}}
{const p0=scamPick;scamPick=function(){for(let i=0;i<40;i++){const m=p0();if(m!=='sting'||ngS()!=='inside')return m}return p0()}}   // no Cyber Crime Cell on the day it matters
{const s0=scamSummary;scamSummary=function(){s0();if(ngS()==='inside')SC.vicky=(SC.take?'Good, good. All this shouting today, I need a chai.':'Zero dollars?! Zero! Now I need a chai.')+' Kevin, watch my desk. Do NOT touch the money.'}}
// ---------- the desk ----------
{const o0=openScam;openScam=function(){const s=ngS();
 if(s==='away'||s==='boom'){think('It is on the desk. Do not look at it. Walk out.',2600);return}
 if(s!=='swap'){o0();return}
 if(ngSwap)return;if(!ngVickyOut()){think('Not while he is standing there. He is on his way out for chai.',2400);return}
 held.clear();ngSwap={at:performance.now()}}}
function ngDeskText(){const s=ngS();return s==='swap'?ngSwap?'SWAPPING...':ngVickyOut()?`${K('E')}: SWAP THE MONEY FOR THE C4`:'WAIT UNTIL VICKY GOES FOR HIS CHAI':s==='away'||s==='boom'?'THE C4 IS SET · WALK OUT':`${K('E')}: TALK TO VICKY SIR`}
const NG_CHAI=[{x:1110,y:225},{x:1110,y:440},{x:250,y:452}];   // round his desk, out of the cabin, across to the chai
function ngDeskTick(now){const s=ngS();if(area!=='shop'||!inShop||stallWord(inShop)!=='CALLS'||!keeperAt)return;
 if(s==='swap'&&!keeperWalk&&Math.hypot(keeperAt.x-1400,keeperAt.y-225)<40)keeperWalk=NG_CHAI.map(q=>({...q}));
 if((s==='away'||s==='boom')&&!keeperWalk&&ngVickyOut())keeperWalk=[NG_CHAI[1],NG_CHAI[0],{x:1400,y:225}].map(q=>({...q}));   // and back, to his chair and his "money"
 if(!ngSwap)return;if(!atCounter()||s!=='swap'){ngSwap=null;return}   // you stepped away: start again
 if(now-ngSwap.at<2000)return;ngSwap=null;const c=ch2();c.s='away';c.rang=0;ch2DueAt=0;
 save.money=(save.money||0)+NG_MONEY;save.txns=save.txns||[];save.txns.push({from:"VICKY SIR'S DESK",amt:NG_MONEY,at:Date.now()});saveGame();rumble(120,.4,.3);
 think(`${inr(NG_MONEY)} in my bag, the C4 on his desk. Now walk out. Slowly.`,3800)}
function ngSwapHud(){if(!ngSwap||paused)return;const u=cl((performance.now()-ngSwap.at)/2000),w=360;rect(640-w/2-6,590,w+12,52,'rgba(10,8,6,.85)');label(u<.5?'TAKING THE MONEY':'SETTING DOWN THE C4',640,610,15,'#ffe7a8');rect(640-w/2+8,622,w-16,10,'#3a3428');rect(640-w/2+8,622,(w-16)*u,10,u<.5?'#7ab06a':'#ff5a3c')}
// ---------- the guards ----------
const NG_W={smg:{range:560,cd:135,spd:195,n:4,rest:1500},sawnoff:{range:300,cd:1600,spd:215,n:1,rest:0}};   // how close they want to be, ms between shots, speed, shots in a burst, the pause after it
const NG_HP=[215,215,165,165];   // the two behind the sandbags take more hitting
const NG_SHIRT=['#2c5a38','#1f3d28','#3a6a44','#26332a'];
const NG_WARN=['Oi, Kevin. Your shift is inside, not here.','Keep walking, headset boy.','Kevin! Tell Vicky the chai was cold.','Move along. Nothing to see here.'];
const NG_SHOUT=['It is Kevin! KEVIN is armed!','Naag! To the sandbags!','Headset boy has gone mad! Drop him!'];
function ngSay(who,text){ngSaid={who,text,at:performance.now()}}
function ngMan(q,k,now){const hw=q.hw,at=[[72,-hw*.62],[72,hw*.62],[-6,24],[168,0]][k],s=ngAt(q,...at),out=q.a+(k===0?-.3:k===1?.3:k===2?Math.PI*.9:0);   // two at the sandbags, one under the shelter, one walking up and down in front
 return{shirt:NG_SHIRT[(k+q.i)%4],pants:'#20242a',hair:'#17110d',v:62,ph:Math.random()*1e4,name:'NAAG',naag:1,wpn:(k+q.i)%4===1?'sawnoff':'smg',gun:true,hp:NG_HP[k],post:q,k,
  spot:{...s,ang:out},beat:k===3?[ngAt(q,168,-Math.min(130,hw)),ngAt(q,168,Math.min(130,hw))]:null,bi:0,ai:ngAI,hitAt:now,x:s.x,y:s.y,pos:{x:s.x,y:s.y,ang:out},zone:'dharavi',mode:'guard',foe:null,calmAt:Infinity,contactAt:now,
  seed:q.i*7.3+k*2.9+1,wear:{kurta:0,trousers:1,lungi:0,sleeveS:k%2,longsleeve:1-k%2,shoes:1,sandals:0,belt:1,beard:k%2,tache:1,shades:k===1?1:0,cap:k===3?1:0,topi:0}}}
function ngSpawn(q,now){if(q.men.length)return;q.hot=false;q.eye=0;q.cold=0;for(let k=0;k<4;k++){const p=ngMan(q,k,now);MOB.add(p);q.men.push(p)}}
function ngClear(q){for(const p of q.men)MOB.delete(p);q.men=[];q.hot=false;q.eye=0}
function ngReset(){for(const q of NG_POSTS)ngClear(q);ngSwap=null;ngSaid=null;ngBan=null}
function ngCalm(q){q.hot=false;q.eye=0;q.cold=0;for(const p of q.men)if(p.mode!=='down'){p.mode='guard';p.hp=NG_HP[p.k]}}
function ngAlert(q,now){if(q.hot)return;q.hot=true;q.cold=0;ngSay('NAAG GUARD',NG_SHOUT[Math.floor(Math.random()*NG_SHOUT.length)]);for(const p of q.men)if(p.mode!=='down'){p.mode='fight';p.foe=null;p.hitAt=now+250+Math.random()*700;p.burst=0}}
function ngWalk(p,to,spd,dt){const was={x:p.pos.x,y:p.pos.y};stepTo(p,to.x,to.y,spd,dt);
 if(Math.hypot(p.pos.x-was.x,p.pos.y-was.y)<spd*dt*.2){const d=Math.hypot(to.x-p.pos.x,to.y-p.pos.y)||1,s=(p.ph+Math.floor(performance.now()/1300)*777)%2<1?1:-1;stepTo(p,p.pos.x-(to.y-p.pos.y)/d*70*s,p.pos.y+(to.x-p.pos.x)/d*70*s,spd,dt)}}   // up against the sandbags: along them
function ngAI(p,dt,now){const q=p.post;spaceOut(p,q.men);if(p.mode==='fight'&&!q.hot)ngAlert(q,now);   // somebody hit him
 if(!q.hot){let to=p.spot;if(p.beat){to=p.beat[p.bi];if(Math.hypot(to.x-p.pos.x,to.y-p.pos.y)<14){p.bi=1-p.bi;p.waitTo=now+1200+Math.random()*1500}if(now<(p.waitTo||0)){p.pos.ang+=(Math.atan2(Math.sin(q.a-p.pos.ang),Math.cos(q.a-p.pos.ang)))*Math.min(1,dt*4);return}}
  if(Math.hypot(to.x-p.pos.x,to.y-p.pos.y)>12)ngWalk(p,to,95,dt);else p.pos.ang=p.spot.ang+Math.sin(now/1900+p.k*2)*.35;return}
 p.foe=null;const T=P,d=Math.hypot(T.x-p.pos.x,T.y-p.pos.y),w=NG_W[p.wpn],see=d<far3(900)&&clearLine(p.pos.x,p.pos.y,T.x,T.y);
 if(!see||d>far3(w.range)){const l=Math.hypot(T.x-q.x,T.y-q.y)||1,m=Math.min(l,far3(620));ngWalk(p,{x:q.x+(T.x-q.x)/l*m,y:q.y+(T.y-q.y)/l*m},w.spd,dt);if(!see)return}   // after you, but not away from the post
 p.pos.ang=Math.atan2(T.y-p.pos.y,T.x-p.pos.x);if(now-p.hitAt<w.cd||koAt>now-2500)return;p.hitAt=now;let hurt;
 if(p.wpn==='smg'){p.burst=(p.burst||0)+1;if(p.burst>=w.n){p.burst=0;p.hitAt=now+w.rest+Math.random()*700}hurt=4*fireAt(p,T,1,.36*cl(1.35-d/far3(1050)),.4)}   // bursts of four
 else hurt=2.4*fireAt(p,T,5,cl(1.05-d/far3(330)),.5);
 if(!hurt)return;p.contactAt=now;if(driving){hurtVehicle(driving,2);hurtPlayer(hurt*.6)}else hurtPlayer(hurt);SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'blood'})}
function ngPostsTick(dt,now){const c=ch2();if(ngS()!=='posts'){if(NG_POSTS.some(q=>q.men.length)&&(!ngUp()||area!=='dharavi'||Math.hypot(P.x-NG_MID.x,P.y-NG_MID.y)>7000))ngReset();return}
 const D=Math.hypot(P.x-NG_MID.x,P.y-NG_MID.y);
 if(area!=='dharavi'||D>9500){if(NG_POSTS.some(q=>q.men.length))ngReset();return}if(D>7500)return;
 for(const q of NG_POSTS){if(c.posts[q.i])continue;ngSpawn(q,now);
  const up=q.men.filter(p=>p.mode!=='down'),dP=Math.hypot(P.x-q.x,P.y-q.y);
  for(const p of q.men)if(p.mode==='down'){p.upAt=Infinity;if(!q.hot&&up.length)ngAlert(q,now)}   // punched out or shot: out of it either way
  if(!up.length){c.posts[q.i]=1;q.hot=false;ngPostDown(q,now);continue}
  if(q.hot){if(dP>far3(1500)||koAt>now-2500){q.cold=q.cold||now;if(now-q.cold>7000)ngCalm(q)}else q.cold=0;continue}
  const eyes=dP<far3(680)&&up.some(p=>clearLine(p.pos.x,p.pos.y,P.x,P.y));
  if(eyes&&!driving&&(now-shotAt<600||armedNow())){q.eye+=dt;if(q.eye>.55)ngAlert(q,now)}else q.eye=Math.max(0,q.eye-dt);   // a gun in your hands
  if(eyes&&!armedNow()&&dP<330&&now>ngBarkAt){ngBarkAt=now+9000;ngSay('NAAG GUARD',NG_WARN[Math.floor(Math.random()*NG_WARN.length)])}}}
function ngPostDown(q,now){const c=ch2(),left=ngLeft();ngBan={at:now,left,name:q.name};rumble(260,.7,.5);
 if(left){saveGame();return}
 c.s='inside';c.from=scSave().shifts;saveGame();setTimeout(()=>think('All four guard posts are down. Now in through the front door, and a shift like any other day.',4600),2600)}
{const k0=knockedOut;knockedOut=function(){k0();if(ngS()!=='posts'){ngSwap=null;return}const n=ngLeft();ngReset();setTimeout(()=>{if(ngS()==='posts')think(n===4?'All four guard posts still stand. Again.':`${4-n} down, ${n} to go. They stay down.`,3400)},6400)}}
{const c0=calmDown;calmDown=function(){for(const q of NG_POSTS)if(q.men.length)ngCalm(q);c0()}}
{const f0=worldBlocked;worldBlocked=function(a,b,r=R){if(f0(a,b,r))return true;if(r<=10||a<7700||a>11300||b<-18200||b>-16100||!ngUp())return false;   // the sandbags: you walk round them, bullets go over
 for(const q of NG_POSTS)for(const s of q.bags)if(a>s.x-r&&a<s.x+s.w+r&&b>s.y-r&&b<s.y+s.h+r&&Math.hypot(a-Math.max(s.x,Math.min(a,s.x+s.w)),b-Math.max(s.y,Math.min(b,s.y+s.h)))<r)return true;return false}}
// ---------- on the screen: the panel, the banner, who is shouting ----------
function ngHud(){const now=performance.now(),s=ngSaid;ngSwapHud();
 if(s&&now-s.at<2800&&area==='dharavi'){const age=now-s.at;x.save();x.globalAlpha=cl(Math.min(age/120,(2800-age)/300));x.font='bold 22px system-ui,sans-serif';const who=s.who+':',tt=x.measureText(s.text).width;x.font='bold 16px system-ui,sans-serif';const ww=x.measureText(who).width,tw=tt+ww+56;x.translate(640,140);
  rect(-tw/2,-28,tw,54,'rgba(10,8,6,.85)');x.strokeStyle='#8fd16a';x.lineWidth=2;x.strokeRect(-tw/2,-28,tw,54);label(who,-tw/2+20,6,16,'#8fd16a','left');label(s.text,-tw/2+20+ww+16,7,22,'#fff4d6','left');x.restore()}
 if(ngBan&&now-ngBan.at<3200){const a=(now-ngBan.at)/1000,k=cl(Math.min(a/.18,(3.2-a)/.4)),z=1+Math.max(0,.25-a)*2.4;x.save();x.globalAlpha=k;x.translate(640,250);x.scale(z,z);rect(-300,-54,600,108,'rgba(12,28,18,.9)');rect(-300,-54,600,5,'#8fd16a');rect(-300,49,600,5,'#8fd16a');
  label('GUARD POST DOWN',2,2,42,'#000');label('GUARD POST DOWN',0,0,42,'#d8ffb0');label(ngBan.left?`${ngBan.name} · ${ngBan.left} TO GO`:'THAT WAS THE LAST ONE · NOW GET INSIDE',0,32,17,'#f2ffe6');x.restore()}
 if(ngS()!=='posts'||area!=='dharavi'||paused||typeof WS!=='undefined'&&WS.stars||Math.hypot(P.x-NG_MID.x,P.y-NG_MID.y)>6500)return;
 const c=ch2(),pw=400,ph2=92,px=GAP,py=hudY(ph2),near=NG_POSTS.filter(q=>!c.posts[q.i]).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(!near)return;
 rect(px,py,pw,ph2,'rgba(10,8,6,.85)');x.strokeStyle='#5f9a5a';x.lineWidth=2;x.strokeRect(px,py,pw,ph2);
 label('GUARD POSTS',px+16,py+34,13,'#8fd16a','left');label(`${4-ngLeft()}/4 DOWN`,px+130,py+35,20,'#d8ffb0','left');NG_POSTS.forEach((q,i)=>gdS(px+pw-22-(3-i)*22,py+29,7,c.posts[i]?'#4a4a40':q.hot?'#ff5a3c':'#8fd16a'));   // one dot each: green standing, red shooting, grey gone
 rect(px+16,py+50,pw-32,1,'rgba(143,209,106,.3)');const up=near.men.filter(p=>p.mode!=='down').length||4,m=Math.round(Math.hypot(near.x-P.x,near.y-P.y)/100);
 label(near.name,px+16,py+77,13,'#b8d8a8','left');label(near.hot||m<14?`${up} GUARD${up===1?'':'S'} LEFT`:`${m} M`,px+pw-16,py+78,17,near.hot?'#ff8a6a':'#e8dcc0','right')}
{const c0=combatHud;combatHud=function(){ngHud();c0()}}
// ---------- the posts and the ruin on the flat map ----------
function ngFlag(fx,fy,t,col,snakeCol){const p=[];for(let i=0;i<=8;i++)p.push([fx+i*15,fy-34+Math.sin(t*5-i*.8)*i*.9]);const lo=p.map(([a,b])=>[a,b+68]).reverse();gp([[fx+8,fy-22],[fx+130,fy-22],[fx+130,fy+46],[fx+8,fy+46]],'rgba(0,0,0,.16)');gp([...p,...lo],col);
 if(snakeCol)gl([...Array(9)].map((_,i)=>[fx+22+i*9,fy+Math.sin(i*1.5)*11+Math.sin(t*5-i*.6)*3]),snakeCol,6,'round');else gd(fx+60,fy+Math.sin(t*5-3)*3,17,'#f2c218');gd(fx,fy,7,'#c8ccd0');gd(fx,fy,4,'#6a6e72')}
function ngPostDraw(q,t,left){const c=ch2(),done=!!(c.posts&&c.posts[q.i])||ngS()!=='posts',ours=ngS()==='taken';G.save();G.translate(q.x,q.y);G.rotate(q.a);
 gr(-90,-q.hw,212,q.hw*2,'rgba(70,58,38,.28)');   // the grass worn away
 for(const [f0,s0,f1,s1] of NG_BAGS(q)){const L=f1-f0>s1-s0,n=Math.max(1,Math.round((L?f1-f0:s1-s0)/30));gr(f0+5,s0+6,f1-f0,s1-s0,'rgba(0,0,0,.28)');for(let i=0;i<n;i++){if(done&&rnd(i*3+f0+s0+q.i)<.3)continue;const u=(i+.5)/n,a=L?f0+(f1-f0)*u:(f0+f1)/2,b=L?(s0+s1)/2:s0+(s1-s0)*u,j=(rnd(i*7+s0+q.i)-.5)*(done?.9:.16);ge(a,b,L?17:14,L?14:17,j,'#8a7850');ge(a-2,b-2,L?14:11,L?11:14,j,'#c0aa78');gl(L?[[a,b-9],[a,b+9]]:[[a-9,b],[a+9,b]],'rgba(80,64,36,.5)',2)}}   // sandbags
 gr(-56,34,34,34,'#6a4a2e');gr(-52,38,26,26,'#8a643e');gd(-30,-44,15,'#3a6a9a');gd(-30,-44,9,'#2a5078');   // a crate, a plastic stool
 {const w=Math.min(74,q.hw-10);G.globalAlpha=done?.55:.92;gp([[-70,-w],[40,-w],[40,w],[-70,w]],done?'#3a4a3a':ours?'#8a2a2a':'#2f5a3c');G.globalAlpha=1;for(let k=0;k<4;k++)gr(-70,-w+k*w/2+w/4,110,3,'rgba(0,0,0,.18)');for(const a of [-66,34])for(const b of [-w+4,w-8])gd(a,b+2,5,'#8a7a5a')}   // the tarpaulin on four poles
 G.restore();const f=ngAt(q,...q.flag);
 if(ours)ngFlag(f.x,f.y,t+q.i,'#b8321f');else if(done){G.save();G.translate(f.x,f.y);G.rotate(q.i*1.7+.5);gl([[0,0],[150,10]],'#8a8e92',7,'round');gp([[60,8],[146,2],[158,44],[96,62],[52,40]],'#1c3a24');gl([[70,20],[90,34],[112,22],[134,36]],'#a89a3a',5,'round');G.restore()}   // the flag, down in the dirt
 else{ngFlag(f.x,f.y,t+q.i,'#1f6a34','#e8d24a');gt('NAAG GUARD POST',q.x,q.y-q.hw-46,20,'#d8ffb0');gp([[q.x-9,q.y-q.hw-38],[q.x+9,q.y-q.hw-38],[q.x,q.y-q.hw-26]],'#8fd16a')}}
const NG_HOLE=[[9250,-17000,520,330],[8760,-16700,260,170],[10050,-17260,300,190]];   // where the roof came down
function ngRuin(t,k=1){const C=CALLC;   // over the painted roof: soot, holes, embers, the sign gone, planks over the doors
 for(let i=0;i<26;i++)ge(C.x+120+rnd(i+.4)*(C.w-240),C.y+90+rnd(i+.8)*(C.h-180),(120+rnd(i)*190)*k,(70+rnd(i+.3)*120)*k,rnd(i+.6)*3,'rgba(14,11,9,.42)');
 for(const [a,b,w,h] of NG_HOLE)for(const [z,col] of [[1.1,'#2a211b'],[1,'#120d0a'],[.8,'#070505']]){const p=[];for(let i=0;i<22;i++){const g=i/22*Math.PI*2,r=(.82+.3*rnd(i*1.7+a))*z*k;p.push([a+Math.cos(g)*w*r,b+Math.sin(g)*h*r])}gp(p,col)}
 for(const [a,b,w,h] of NG_HOLE)for(let i=0;i<7;i++){const g=rnd(i+a)*7,r=.4+rnd(i*3+a)*.5;gd(a+Math.cos(g)*w*r,b+Math.sin(g)*h*r,(9+rnd(i)*16)*k,`rgba(255,${90+Math.floor(60*rnd(i+Math.floor(t*6)))},30,${.35+.3*Math.sin(t*4+i*2)})`)}   // still glowing
 gr(C.x,C.y-34,C.w,34,'#0c0a09');for(let a=C.x;a<C.x+C.w;a+=110)gr(a,C.y-34,6,34,'#3a3632');for(let i=0;i<34;i++){const a=C.x+rnd(i+.2)*C.w,b=C.y-60-rnd(i+.7)*170,z=8+rnd(i)*22;G.save();G.translate(a,b);G.rotate(rnd(i+.5)*6);gr(-z/2,-z/3,z,z*.66,['#4a453e','#2a2622','#7a746a','#9ab4c0'][i%4]);G.restore()}   // the front, black; rubble and glass on the forecourt
 gr(C.door.x-560,C.y+60,1120,150,'#17110e');[...'SAFE-NET GLOBAL'].forEach((l,i)=>{if(l!==' '&&rnd(i*3.3)<.62)gt(l,C.door.x-420+i*60,C.y+150+rnd(i)*14,64,'#3a302a')});   // what is left of the sign
 for(const s of [-1,1])gl([[CALLC.door.x-150,C.y-(s>0?52:8)],[CALLC.door.x+150,C.y-(s>0?8:52)]],'#8a6238',16)}
function ngSmoke(t,k=1){const C=CALLC;for(const [a,b,w] of NG_HOLE)for(let i=0;i<8;i++){const u=(t*.16+i/8+a*.01)%1;G.globalAlpha=.5*(1-u)*Math.min(1,u*6)*k;gd(a+u*340+Math.sin(t+i)*30,b-u*420,w*(.2+u*.55),['#1a1614','#2a2522','#3a3430'][i%3]);G.globalAlpha=1}}
function ngOver(t){if(!ngGone())return;const C=CALLC;ngRuin(t);G.save();G.translate(C.door.x,C.y+136);G.rotate(-.03);gr(-520,-62,1040,124,'#8a2018');gr(-520,-62,1040,8,'#f2c218');gr(-520,54,1040,8,'#f2c218');gt('MOTI TAPU TERRITORY',0,22,72,'#ffe7a8','center',980);G.restore();ngSmoke(t)}   // the crew's banner where the sign was
function ngDraw(t){if(V3.recording)return V3.live.ngOut&&V3.live.ngOut(t);if(area!=='dharavi'||!ngUp())return;
 if(inView(NG_MID.x,NG_MID.y,1900))ngOver(t);for(const q of NG_POSTS)if(inView(q.x,q.y,500))ngPostDraw(q,t)}
{const d0=drawScorch;drawScorch=function(){d0();ngDraw((paused||performance.now())/1000)}}   // under the people
// ---------- the film: the button, the empty floor, the blast, the front of the building, the card ----------
const NG_SHOTS=[3.8,4.2,3.4,4.4,3.8];
const ngLen=()=>NG_SHOTS.reduce((a,b)=>a+b,0);
function ngFilm(){held.clear();target=null;triggerHeld=false;salimCut=null;ngCut={at:performance.now(),booms:{},beep:0,bits:[...Array(70)].map((_,i)=>({a:Math.random()*7,v:200+Math.random()*900,s:2+Math.random()*5,r:Math.random()*7}))}}
function ngSkip(){if(!ngCut)return;const T=(performance.now()-ngCut.at)/1000,card=ngLen()-NG_SHOTS[4];if(T>.6&&T<card)ngCut.at=performance.now()-card*1000}
function ngKey(k){if(['x','enter',' ','e','escape'].includes(k))ngSkip();return true}
function ngEnd(){ngCut=null;lastStep=performance.now();const c=ch2();if(c.s!=='boom')return;c.s='taken';saveGame();held.clear();
 const texts=()=>setTimeout(()=>{if(ngS()==='taken'&&save.phone){sms('NAAG','One floor. We have eleven more. And now we know where your island is, gold boy.');think('A message. From the Naag.',3000)}},5000);
 if(area==='island')salimCut={lines:NG_AFTER,i:0,at:performance.now()+500,end:()=>{setTimeout(()=>think('SAFE-NET is gone, and Little Bengaluru is ours. The Naag will want it back.',4200),300);texts()}};else texts()}
function ngBoom(key,dist){if(ngCut.booms[key])return;ngCut.booms[key]=1;boomSound(dist);rumble(700,1,1)}
function ngBeep(gap,fs,ms,v,type){const now=performance.now();if(now-ngCut.beep<gap)return;ngCut.beep=now;rlTone(fs,ms,v,type)}
const NG_SUB=[[[.5,'PAPPU: Fire alarm is ringing. Everybody is out on the road.'],[2.4,'BUNTY: Do it.']],[[.4,'SAFE-NET GLOBAL · FLOOR 2 · EVERYBODY OUT']],[],[[2.3,'VICKY SIR: MY CHAIR!!']],[]];
function ngSubs(s,tt){let t=null,at=0;for(const [a,b] of NG_SUB[s])if(tt>a){t=b;at=a}if(t){x.save();x.globalAlpha=cl(Math.min((tt-at)/.25,(NG_SHOTS[s]-tt)/.25));label(t,640,H-32,20,'#fff4d6');x.restore()}}
function ngSound(s,tt){const bt=NG_BANG[s];if(s===0&&tt>NG_CLICK&&!ngCut.booms.click){ngCut.booms.click=1;rlTone([1900,2600],60,.12,'square');rumble(90,.5,.4)}
 if(s===1)ngBeep(tt>2.4?170:480,tt>2.4?[1760]:[880,660],tt>2.4?70:260,tt>2.4?.09:.05,'square');if(bt!=null&&tt>bt)ngBoom('b'+s,s===2?60:260);if(s===3&&tt>1.05)ngBoom('c',700)}
const NG_CLICK=2.95,NG_BANG=[null,null,.12,.45,null];   // when the button goes down; when it goes off in the shot of the floor and the shot of the street
function ngCard(tt){rect(0,0,W,H,'#040705');const a=cl(Math.min(tt/.35,(NG_SHOTS[4]-tt)/.5)),hit=cl((tt-1)/.16),z=1+(1-hit)*1.6;x.save();x.globalAlpha=a;   // whose streets these are
 rect(0,232,W,3,'#8fd16a');rect(0,500,W,3,'#8fd16a');label('LITTLE BENGALURU',640,284,24,'#bfe8a8');label('NAAG TERRITORY',640,372,78,hit?'#4a6a4a':'#8fd16a');
 if(hit){x.save();x.translate(640,404);x.rotate(-.06);x.scale(z,z);x.globalAlpha=a*hit;x.strokeStyle='#ff4a3a';x.lineWidth=8;x.strokeRect(-190,-58,380,116);rect(-186,-54,372,108,'rgba(8,4,4,.88)');label('LOST',0,33,96,'#ff4a3a');x.restore()}
 if(tt>1.5){x.globalAlpha=a*cl((tt-1.5)/.4);label('SAFE-NET GLOBAL IS GONE. THE STREETS ROUND IT BELONG TO MOTI TAPU.',640,540,18,'#ffe7a8')}
 x.globalAlpha=a;snake(600,.55+tt*1.6,1);x.restore()}   // and there he goes
// 1. the table on Moti Tapu, the detonator, your thumb
function ngHand(tt,u){const zoom=1+u*.14;x.save();x.translate(640,380);x.scale(zoom,zoom);x.translate(-640,-380);
 rect(-100,0,W+200,H,'#4a2f1c');for(let i=0;i<9;i++){rect(-100,i*92-20,W+200,88,i%2?'#5a3a24':'#523420');rect(-100,i*92+66,W+200,4,'#2a190e');for(let k=0;k<6;k++)rect(rnd(i*7+k)*W,i*92+10+rnd(i+k*3)*50,90+rnd(k+i)*160,2,'rgba(30,16,8,.28)')}   // the boards
 x.save();x.translate(420,330);x.rotate(-.09);rect(-300,-190,600,400,'rgba(0,0,0,.3)');rect(-310,-200,600,400,'#e8dcb8');for(let i=1;i<6;i++)rect(-310+i*100,-200,1.5,400,'rgba(90,70,40,.25)');rect(-310,-120,600,46,'#c8b888');rect(-250,-200,44,400,'#c8b888');rect(206,-200,44,400,'#c8b888');label('OUTER RING ROAD',0,-90,20,'#6a5630');
 rect(-150,-40,300,180,'#9ab0c0');x.strokeStyle='#2a3a4a';x.lineWidth=4;x.strokeRect(-150,-40,300,180);label('SAFE-NET',0,60,34,'#1d2a38');
 for(const [a,b] of [[-184,-60],[184,-60],[-184,160],[184,160]]){x.strokeStyle='#c0281c';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(a-20,b-20);x.lineTo(a+20,b+20);x.moveTo(a+20,b-20);x.lineTo(a-20,b+20);x.stroke()}x.beginPath();x.arc(10,20,46,0,7);x.strokeStyle='#c0281c';x.lineWidth=6;x.stroke();x.restore();   // the map: four posts crossed out, the desk circled
 for(let k=0;k<5;k++){x.save();x.translate(170+k*9,590-k*5);x.rotate(-.2+k*.05);rect(-70,-32,140,64,k%2?'#5f9a5a':'#7ab06a');rect(-10,-32,20,64,'#f0ece0');x.restore()}   // one lakh
 const press=cl((tt-NG_CLICK+.22)/.2)*(tt>NG_CLICK+.35?1-cl((tt-NG_CLICK-.35)/.3)*.5:1),on=tt>NG_CLICK;x.save();x.translate(840,400);x.rotate(.12);
 x.lineCap='round';x.strokeStyle='#a96f48';x.lineWidth=120;x.beginPath();x.moveTo(330,330);x.lineTo(110,130);x.stroke();x.strokeStyle='#4f7f78';x.lineWidth=150;x.beginPath();x.moveTo(470,460);x.lineTo(270,270);x.stroke();   // your arm
 x.strokeStyle='#8a5636';x.lineWidth=46;for(let k=0;k<4;k++){x.beginPath();x.moveTo(-70,-20+k*46);x.lineTo(70,-26+k*46);x.stroke()}   // fingers round the back of it
 rect(-64,-150,128,300,'#0c0c0d');x.fillStyle='#26282c';x.beginPath();x.roundRect(-60,-156,120,300,14);x.fill();rect(-46,-132,92,46,on?'#5a1410':'#14301c');label(on?'FIRED':'ARMED',0,-101,20,on?'#ff6a5a':'#7ff0ad');line([[40,-156],[52,-330]],'#8a8e94',7);disc(52,-332,8,'#b8bcc0');
 disc(0,-22+press*4,40,'#5a100c');disc(0,-28+press*9,36,'#d8281c');disc(-9,-38+press*9,11,'rgba(255,200,190,.45)');label('PAPPU ELECTRONICS',0,120,11,'#8a8e94');
 x.strokeStyle='#a96f48';x.lineWidth=52;x.beginPath();x.moveTo(150,120);x.quadraticCurveTo(130,-10-20*(1-press),46-press*30,-60*(1-press)-26*press);x.stroke();x.restore();   // and the thumb
 x.restore();const g=x.createRadialGradient(700,240,60,700,240,900);g.addColorStop(0,'rgba(255,200,120,.16)');g.addColorStop(1,'rgba(10,4,0,.62)');x.fillStyle=g;x.fillRect(0,0,W,H);if(on)rect(0,0,W,H,`rgba(255,40,20,${.22*(1-cl((tt-NG_CLICK)/.5))})`)}
// the real floor from above, looked at from (cx,cy) at this size
function ngFloor(cx,cy,z,fn){const m=roomOf(CALLC.shop);x.save();x.translate(640,360);x.scale(z,z);x.translate(-cx,-cy);const g0=G;G=x;try{scamInside(m,(performance.now()-ngCut.at)/1000);fn&&fn(m)}finally{G=g0;x.restore()}}
const NG_C4={x:1575,y:336};   // on the desk, where the money was
function ngRoom(tt,u){const e=ease(cl(u*1.12)),z=.62+Math.pow(e,1.6)*2.6,f=.5+.5*Math.sin(tt*9);ngFloor(1400+(NG_C4.x-1400)*e,1000+(NG_C4.y-1000)*e,z);rect(0,0,W,H,`rgba(255,20,10,${.05+.16*f})`);if(u>.93)rect(0,0,W,H,`rgba(255,246,226,${(u-.93)/.07})`)}
function ngBlast(tt,u){const k=tt-NG_BANG[2],sh=k>0?Math.max(0,34-k*13):0;x.save();x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);const z=.46+u*.05,cx=1400,cy=800;
 ngFloor(cx,cy,z,()=>{if(k<=0)return;gr(0,0,2800,1600,`rgba(8,4,2,${.72*cl(k*2.4)})`);const r=cl(k*2.2);for(let i=0;i<26;i++)ge(NG_C4.x+Math.cos(i*2.4)*(140+i*46)*r,NG_C4.y+Math.abs(Math.sin(i*2.4))*(120+i*42)*r,130+rnd(i)*130,80+rnd(i+.4)*90,i,'rgba(10,6,4,.55)')});
 if(k>0){const sx=640+(NG_C4.x-cx)*z,sy=360+(NG_C4.y-cy)*z;
  x.save();x.globalCompositeOperation='lighter';x.beginPath();x.arc(sx,sy,60+k*1500,0,7);x.strokeStyle=`rgba(255,220,170,${.7*Math.max(0,1-k*1.7)})`;x.lineWidth=26;x.stroke();x.restore();   // the wave
  for(const [a,b,dl,r] of [[-420,190,.42,190],[330,160,.6,210],[-60,330,.85,240],[-560,420,1.15,190],[520,400,1.3,200]])if(k>dl)dcFire(sx+a,sy+b,r+60*(k-dl),Math.min(1,(k-dl)/1.7));dcFire(sx,sy,260+k*200,Math.min(1,k/2.3));   // it runs down the rows of desks
  for(const s of ngCut.bits){const r=s.v*k,px=sx+Math.cos(s.a)*r,py=sy+Math.sin(s.a)*r;if(k>1.6)continue;if(s.s>4.5){x.save();x.translate(px,py);x.rotate(s.r+k*8);rect(-14,-9,28,18,s.s>6?'#1d1d1f':'#f6f6f2');x.restore()}else disc(px,py,s.s*(1.6-k)*.8,`rgba(255,${170+s.s*12},80,${1-k/1.6})`)}   // monitors, scripts, sparks
  for(let i=0;i<9;i++){const g=rnd(i)*7,d=(160+rnd(i+.4)*520)*Math.min(1,k);dcPuff(sx+Math.cos(g)*d,sy+Math.abs(Math.sin(g))*d*.8,90+k*60,'30,26,22',.42*cl(k-.4))}}
 x.restore();if(k>0&&k<.22)rect(0,0,W,H,`rgba(255,246,226,${1-k/.22})`)}
function ngStreet(tt,u){const k=tt-NG_BANG[3],b=k>0,sh=b?Math.max(0,24-k*9):0,z=.46+u*.04,cx=9500,cy=-17610;x.save();x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);x.translate(640,360);x.scale(z,z);x.translate(-cx,-cy);const g0=G,t=performance.now()/1000;G=x;
 gr(cx-1800,cy-1100,3600,2400,'#6f9a46');for(let i=0;i<60;i++)ge(cx-1700+rnd(i)*3400,cy-900+rnd(i+.5)*2100,60+rnd(i+.2)*90,30+rnd(i+.7)*50,i,'rgba(60,100,40,.22)');gr(cx-1800,-18050,3600,110,'#a8a296');gr(cx-1800,-18800,3600,750,'#46443f');for(let i=0;i<14;i++)gr(cx-1750+i*270,-18240,130,10,'#d8d2c0');   // the grass, the pavement, the Outer Ring Road
 scamPaint();if(b)ngRuin(t,cl(k*2.5));if(b){for(let i=0;i<9;i++){const a=CALLC.x+160+i*235,dl=Math.abs(i-4)*.09;if(k<dl)continue;const q=k-dl;for(let j=0;j<7;j++){const w=(q*1.7+j/7)%1;G.globalAlpha=(1-w)*.85*cl(q*5)*(q<1.4?1:Math.max(.25,2.4-q));gd(a+Math.sin(j*2+t*5)*26,CALLC.y-20-w*(q<1.2?300:120),(52-34*w)*(q<1.2?1.5:.8),['#ffd070','#ff9a30','#e8501c'][j%3]);G.globalAlpha=1}}}   // out through every window along the front
 if(b)for(const s of ngCut.bits){const q=k*1.05,px=CALLC.x+200+(s.a/7)*1800,py=CALLC.y-30-s.v*.75*Math.min(q,1.1);if(py<-18900)continue;G.save();G.translate(px+Math.cos(s.a*3)*120*q,py);G.rotate(s.r+Math.min(q,1.1)*9);gr(-9,-6,18,12,s.s>4?'#bfe0ee':'#4a453e');G.restore()}
 for(let i=0;i<22;i++){const px=cx-1050+i*100+rnd(i)*40,py=-17985-rnd(i+.3)*110;person(px,b?py-Math.min(60,k*90):py,b&&k<1?-Math.PI/2+(rnd(i)-.5):Math.PI/2,{shirt:SC_LOOKS[i%SC_LOOKS.length],hair:'#1a120c',v:80,ph:i*9},t,b&&k<.7)}   // everyone from the floor, out on the pavement
 if(b){ngSmoke(t,cl(k));for(let i=0;i<10;i++){const g=i*.7,q=(k*.4+i/10)%1;G.globalAlpha=.55*(1-q)*cl(k*2);gd(cx-900+i*200+Math.sin(g)*60,CALLC.y+120-q*520,120+q*210,i%2?'#1c1815':'#2c2723');G.globalAlpha=1}}
 G=g0;x.restore();if(b&&k<.2)rect(0,0,W,H,`rgba(255,246,226,${.9*(1-k/.2)})`)}
function ngScene(now){const T=(performance.now()-ngCut.at)/1000,L=ngLen();if(T>=L){ngEnd();house(now);return}
 base('#000');let s=0,a=0;while(s<NG_SHOTS.length-1&&T>a+NG_SHOTS[s]){a+=NG_SHOTS[s];s++}const tt=T-a,u=tt/NG_SHOTS[s];ngSound(s,tt);
 [ngHand,ngRoom,ngBlast,ngStreet,ngCard][s](tt,u);
 for(let i=0;i<220;i++){const k=i+Math.floor(T*14)*220;x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,230,190,.07)';x.fillRect(rnd(k)*W,rnd(k+.5)*H,2,2)}   // grain, vignette, letterbox
 const vg=x.createRadialGradient(640,360,280,640,360,820);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,5,0,.55)');x.fillStyle=vg;x.fillRect(0,0,W,H);
 if(s<4){rect(0,0,W,78,'#000');rect(0,H-78,W,78,'#000')}const cut=Math.min(s===2?1:tt/.25,s===1?1:(NG_SHOTS[s]-tt)/.3);if(cut<1)shade(1-Math.max(0,cut));   // the floor ends in white
 ngSubs(s,tt);if(T>.6&&s<4)label(usingPad?'CREATE: SKIP':keyOrTap('X: SKIP','TAP: SKIP'),W-GAP,H-28,13,'rgba(255,244,214,.45)','right');x.restore()}
{const r0=resumeGame;resumeGame=function(){if(paused){const g=performance.now()-paused;if(ngCut)ngCut.at+=g;if(ngSwap)ngSwap.at+=g;if(ngBan)ngBan.at+=g}r0()}}
// ---------- every frame ----------
let ngLast=0;(function ngLoop(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){const c=ch2(),dt=Math.min(.05,(now-ngLast)/1000||0);if(c){const quiet=!salimCut&&!voyage&&!doorFade&&!chEnd&&!ngCut&&area!=='shop'&&page!=='scam';
   if(c.s==='plan'&&c.geared){if(!ngDueAt)ngDueAt=now+12000;else if(now>ngDueAt&&quiet){ngDueAt=0;ch2DueAt=0;c.s='plancall';writeSave()}}   // geared up: he rings with the plan
   else if(c.s==='plancall'){if(!ch2DueAt&&quiet)ch2Ring(4000)}
   else if(c.s==='inside'){if(c.from==null)c.from=scSave().shifts;if(scSave().shifts>c.from&&!SC){c.s='swap';saveGame();think('He is going for his chai. The money is right there. The C4, now.',3400)}}
   else if(c.s==='away'){if(!c.rang&&!ch2DueAt&&quiet&&area==='dharavi')ch2Ring(5000)}
   else if(c.s==='boom'){if(quiet&&!driving&&koAt<now-4000&&call.phase==='done')ngFilm()}
   ngPostsTick(dt,now);ngDeskTick(now)}
  const b=MAIN&&MAIN.blips.find(q=>q[0]===CALLC.shop);if(b)b[2]=ngGone()?'SAFE-NET GLOBAL (BURNT OUT)':'SAFE-NET GLOBAL'}
 ngLast=now;requestAnimationFrame(ngLoop)})(performance.now());
