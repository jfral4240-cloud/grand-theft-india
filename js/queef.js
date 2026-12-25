// ---------- AFGAHAN QUEEF: in Afgahn Queen Park (Govandi), and on the court in HOOPS PARK (by Naka City Mall) ----------
// Six of the local boys play it every day in the middle of Afgahn Queen Park: hot potato, with a ball that has Bibi's face
// on it. A second crew of nine (German, Dominic, Aleksi, Evan, Lucas, Ryan, Sun-jun, Callan and Edwin) plays it on the
// basketball court in HOOPS PARK (js/green.js). Ezra and Eathan turn up there now and then: some days they are already
// waiting with the others, and sometimes one of them walks in halfway through a game and joins the circle.
// Everything that differs between the two places is in AQ_VENUES.
// E beside them to join. With Bibi in your hands, E (or F / R2) starts the power meter and E again throws him at whoever
// you face at that power (or click where to throw to start it, click again to throw). The low end is a LOB, the middle a
// THROW, the red end an absolute ROCKET: flat and fast, filmed in slow motion, and it puts whoever
// it hits flat on the grass. Rocket the same boy three times and he (and his two nearest friends) come for you: F to punch.
// When Bibi is coming at you, E catches him (when the ring goes green). There is no dodging: if it was catchable and you
// drop it, it touched you last and you go and get it. A wild throw and the thrower has to go and get it.
// Out past the dashed circle Bibi is OUT, and whoever is closest has to get him, and can throw a HAIL MARY from out there
// (E to start, E again with the needle in the middle). Land one on somebody and it gets the cutscene too.
// Every round lasts 10 seconds. When the buzzer goes, the last one to touch Bibi gets a letter of Q-U-E-E-F and starts
// the next round holding him. Spell QUEEF and you are out: if that is one of the boys, you win ₹600 off them.
// The boys trash-talk you the whole game. Walking off, getting in a car or the police end it. js/govandi.js has the park.
// Everything in the game runs on its own clock (AQG.clk), so the cutscenes can slow it down and freeze it.
// Rocket a boy who is already on Q-U-E-E and it is the F and the game, on the spot, with the biggest cutscene of them all.
const AQ_WORD='QUEEF',AQ_SECS=10,AQ_PRIZE=600,AQ_REACH=720,AQ_ROCKET=.85,AQ_LOB=.35,AQ_FIGHT=3;
const AQ_CREW=[{name:'PINTU',look:{shirt:'#c0392b',hair:'#1a120c',v:60,ph:0}},{name:'BABLU',look:{shirt:'#2a7f62',hair:'#2a1d14',v:60,ph:1.3}},
 {name:'GUDDU',look:{shirt:'#e0a020',hair:'#0f0b08',v:60,ph:2.6}},{name:'CHINTU',look:{shirt:'#3f5fa8',hair:'#140e0a',v:60,ph:3.4}},
 {name:'MONU',look:{shirt:'#8a3ffc',hair:'#20160f',v:60,ph:4.1}},{name:'SONU',look:{shirt:'#e8e2d0',hair:'#0d0a08',v:60,ph:5.2}}];
// the crew on the basketball court (skin, hair and clothes; js/3d/games3.js dresses them from the same list)
const aqLad=(name,shirt,hair,skin,pants,col2,o={})=>({name,look:{shirt,hair,skin,pants,col2,v:60,ph:name.length*1.7+name.charCodeAt(0),...o}});
const AQ_HOOPS=[aqLad('GERMAN','#1f5fbf','#4a2f1c','#e8c09c','#1d2a4a','#f4f1e6',{pat:1,shorts:1}),aqLad('DOMINIC','#d8d4c8','#2a1c12','#dfb48e','#26282c','#c0392b',{pat:2}),
 aqLad('ALEKSI','#2f8f5a','#d6b26a','#f0cdb0','#3a3f4a','#f4f1e6',{shorts:1}),aqLad('EVAN','#e07b28','#8a5230','#ecc6a6','#2c3550','#1d2a4a',{pat:3}),
 aqLad('LUCAS','#b8322a','#17120f','#e6bd92','#26282c','#f2c218',{pat:1,shorts:1}),aqLad('RYAN','#5a3fa0','#1c1512','#dcb084','#38424e','#e8e4da',{}),aqLad('SUN-JUN','#1c1e24','#0f0c0b','#efcba4','#8a8f96','#d8d4c8',{pat:2,shorts:1}),
 aqLad('CALLAN','#3fa7c4','#3a281c','#e9c39e','#4a4038','#f4f1e6',{pat:3}),aqLad('EDWIN','#f0c22e','#130f0d','#e2b78a','#1d2a4a','#26282c',{shorts:1})];
const AQ_GUESTS=[aqLad('EZRA','#c84f86','#18120f','#e4ba8e','#2c3550','#f4f1e6',{pat:1}),aqLad('EATHAN','#7a8f2e','#15100e','#ebc59c','#26282c','#f0ece0',{pat:2,shorts:1})];
let AQG=null;   // the game being played
// where it is played. spot: how far from the middle they stand; out: the dashed circle; here: which of the guests are around today
const AQ_VENUES=[{key:'queen',them:'the boys',crew:AQ_CREW,guests:[],here:[],spot:235,out:440,park:()=>typeof GOV!=='undefined'&&GOV?GOV.park:null,mid:p=>({x:p.x+p.w/2,y:p.y+p.h/2}),
  lose:'Beaten by six kids and a ball with a face on it.',ran:'Ran away from a fight with six kids. They chase me to the gate, jeering.',koed:'Knocked out by children. Nobody can ever know about this.'},
 {key:'hoops',them:'the crew',crew:AQ_HOOPS,guests:AQ_GUESTS,here:[],spot:300,out:520,park:()=>typeof HOOPS!=='undefined'&&HOOPS.on?HOOPS:null,mid:p=>p.mid,
  lose:'Beaten on a basketball court by a ball with a face on it.',ran:'Ran away from the whole crew. They will be telling this one for weeks.',koed:'Knocked out over a ball with a face on it. Nobody can ever know about this.'}];
const aqMid=v=>{if(!v.c){const p=v.park();if(!p)return null;const m=v.mid(p);v.c={x:m.x,y:m.y}}return v.c};
const aqV=()=>{if(AQG)return AQG.v;let b=null,bd=1e18;for(const v of AQ_VENUES){const c=aqMid(v);if(!c)continue;const d=(P.x-c.x)**2+(P.y-c.y)**2;if(d<bd){bd=d;b=v}}return b};   // the one being played at, or the nearest
const aqC=(v=aqV())=>v?aqMid(v):null;
const aqCrew=v=>v.here.length?[...v.crew,...v.here]:v.crew;   // who is standing about, waiting for one more
const aqHome=(i,v=aqV())=>{const c=aqMid(v),n=AQG&&AQG.v===v?AQG.pl.length:aqCrew(v).length+1,a=Math.PI/2+i*Math.PI*2/n+(i?.12:0);let r=v.spot,px,py;   // you at the bottom, the others round the circle
 const bench=(x0,y0)=>v.key==='queen'&&(x0>c.x-240&&x0<c.x&&y0>c.y-40&&y0<c.y+90||x0>c.x+40&&x0<c.x+280&&y0>c.y-100&&y0<c.y+30);   // not on the two benches
 do{px=c.x+Math.cos(a)*r;py=c.y+Math.sin(a)*r;r+=15}while(bench(px,py)&&r<400);return{x:px,y:py}};
const aqPos=i=>i===0?P:AQG.pl[i];
const aqName=i=>i===0?'YOU':AQG.pl[i].name;
const aqNear=()=>{if(area!=='dharavi'||driving||BBG)return false;const v=aqV(),c=aqC(v);return!!c&&Math.hypot(P.x-c.x,P.y-c.y)<v.spot+195};
const aqRand=()=>(Math.random()+Math.random()+Math.random()-1.5)/.5;   // roughly normal, -3..3
const aqSave=()=>save.aq||(save.aq={wins:0,losses:0});
const aqFK=()=>typeof usingPad!=='undefined'&&usingPad?'R2':keyOrTap('F','HIT');
const aqDown=q=>q.down!=null&&AQG.clk-q.down<1800;   // flat on the grass, seeing stars
const aqOut=(px,py)=>{const c=aqC();return Math.hypot(px-c.x,py-c.y)>aqV().out};
const aqIn=q=>!q.coming;   // in the circle (and not still walking over from the gate)
const aqAny=arr=>arr[Math.floor(Math.random()*arr.length)];
// ---------- the trash talk ----------
const AQ_TALK={start:['Oho, new guy! Bibi is going to eat you alive.','Fresh meat! Do not cry when you get a Q.','You want to play with us? Theek hai, your funeral.','Uncle, this game is for fast people.'],
 drop:['Butterfingers!','Arre, CATCH it, do not hug it!','My nani catches better, and she is eighty!','Haha! Go fetch, doggy!','Bibi slipped right through! Shameful.','Run, run! The clock is ticking, uncle!'],
 hold:['Throw it already!','Scared of Bibi or what?','Today only you will throw?','Tick tock, tick tock!','Uncle is having a staring contest with Bibi.'],
 wild:['Where are you throwing, Andheri?','Bro aimed at the moon.','Even the pigeons are laughing at you.','Go get it, champion!'],
 caught:['Too easy!','Is that all you have got?','My little sister throws harder than that.','Soft. Very soft.'],
 youCatch:['Lucky.','Okay okay, not bad.','Fluke. Total fluke.','Even a broken clock is right twice a day.'],
 letterYou:['Write it down, write it down!','Another letter for the old man!','Spell it with me, uncle!','Hahaha! Go home, uncle!'],
 letterThem:['That was rigged!','The clock is broken, I swear.','I let you have that one.','Rematch! REMATCH!'],
 idle:['Bibi says hello!','Nobody has beaten Pintu in a month.','Your shoes are from Chor Bazaar or what?','Last week a guy cried. Do not be that guy.','Uncle, you are sweating already?','Govandi\'s finest, right here.'],
 bonked:['OWWW! MY FACE!','Are you MAD?!','I am telling my mummy!','Is that even allowed?!','I can see Bibi in my eyes now!'],
 bonkOthers:['OHHHH! {n} got DESTROYED!','Bhai, that was a ROCKET!','Somebody call an ambulance! For {n}!','He has got an arm on him!'],
 warn:['Do that ONE more time, uncle. I dare you.','One more rocket and you are dead meat.','Last warning, uncle!'],
 fight:['THAT IS IT! GET HIM!','You are finished, uncle!','Boys! GET HIM!'],
 cheerFight:['FIGHT! FIGHT! FIGHT!','Hit him, {n}!','Ooooh! Right in the belly!','Somebody film this!'],
 beaten:['Okay okay! I give up!','Not the face!','Mummyyyy!','I tripped! That does not count!'],
 truce:['Fine! Truce! But no more rockets.','Okay, okay. Back to the game.','Nobody saw that. Play on.'],
 hailCatch:['WHAT A THROW!','From all the way out there?!','Okay, that was actually sick.'],
 finale:['NOOOOOOO!','HE IS FLYING!','Bhai... BHAI!','Somebody call his mummy!','That was ILLEGAL!','I saw his whole soul leave his body!'],
 revenge:['Payback time!','Eat this, uncle!','REVENGE!'],
 youLose:['Q-U-E-E-F! Bye bye, uncle!','Come back when you have practised.','Thanks for the free game!'],
 youWin:['This does not count.','Double or nothing tomorrow.','Fine. Take your money. Show-off.']};
// the crew on the court have their own mouths
AQ_VENUES[1].talk={start:['New challenger! Somebody warn Bibi.','You sure about this? There are {c} of us.','Welcome to the court. Leave your ego at the gate.','Okay, circle up! Fresh meat!'],
 drop:['Butterfingers!','AIR BALL! Wait, wrong game.','It is a ball, bro. You catch it.','Go on, fetch!','My phone has better hands than you.','Clock is running, bro! RUN!'],
 hold:['Shot clock, bro! THROW IT!','You holding him or adopting him?','Tick tock, tick tock!','Any day now!','He is not going to throw himself.'],
 wild:['The hoop is over there, bro.','What was THAT?','I have seen better throws from the pigeons.','That one is halfway to Dharavi.'],
 caught:['Too easy!','Rebound!','Is that your warm-up throw?','One hand. ONE hand.'],
 youCatch:['Okay, okay, they have got hands.','Lucky bounce.','Fluke. Total fluke.','Do it again, then.'],
 letterYou:['Put it on the scoreboard!','That is a letter, my friend!','Spell it with me!','Somebody get them a towel!'],
 letterThem:['That was a foul!','I want a replay!','I let you have that one.','My shoelace was undone!'],
 idle:['Bibi says hello!','Nobody has beaten Edwin in a month.','Dominic still owes everyone a drink.','Evan has not dropped one all week.','Sun-jun is not even trying yet.','Ryan, stop talking and watch the ball!','Lucas, that is your third water break.','Aleksi threw one over the mall last week.','Callan, close your mouth and catch!','German picked the ball. Blame German.','We play every day. You can tell, right?'],
 bonked:['OWWW! MY FACE!','Are you MAD?!','REF! REEEF!','Is that even allowed?!','I can see Bibi in my eyes now!'],
 bonkOthers:['OHHHH! {n} got DUNKED ON!','Bro, that was a ROCKET!','Somebody get {n} some ice!','That is a flagrant foul on {n}!'],
 warn:['Do that ONE more time. I dare you.','One more rocket and we have a problem.','Last warning!'],
 fight:['THAT IS IT! COME HERE!','You are finished!','Okay, gloves off!'],
 cheerFight:['FIGHT! FIGHT! FIGHT!','Get in there, {n}!','Ooooh! Right in the belly!','Somebody film this!'],
 beaten:['Okay okay! I give up!','Not the face!','Time out! TIME OUT!','I slipped! That does not count!'],
 finale:['NOOOOOOO!','STRAIGHT TO THE MOON!','Bro... BRO!','Somebody call an ambulance!','That was ILLEGAL!','Three points! THREE POINTS!'],
 revenge:['Payback time!','Eat this!','REVENGE!'],
 join:['Got room for one more?','I heard yelling. Deal me in!','You started without me?!','Move over, I am playing.','Heard you needed a real player.'],
 joined:['Look who finally showed up!','Oh no, not {n}.','{n}! Get in here!','Great, now nobody is winning.'],
 youLose:['Q-U-E-E-F! See you tomorrow!','Good game. For us.','Thanks for the free game!'],
 youWin:['This does not count.','Double or nothing tomorrow.','Fine. Take the money.']};
function aqSay(kind,who,force){const G2=AQG;if(!G2)return;const now=performance.now();if(!force&&now-(G2.talkAt||0)<1100)return;
 let i=who;if(i==null){const ok=[];for(let j=1;j<G2.pl.length;j++)if(!aqDown(G2.pl[j])&&!G2.pl[j].beaten&&aqIn(G2.pl[j]))ok.push(j);if(!ok.length)return;i=aqAny(ok)}
 const L=G2.v.talk&&G2.v.talk[kind]||AQ_TALK[kind],nm=kind==='joined'?G2.joined:G2.lastBonk!=null?G2.pl[G2.lastBonk].name:'them',say=s=>s.replace('{n}',nm).replace('{c}',['','one','two','three','four','five','six','seven','eight','nine','ten','eleven'][G2.pl.length-1]||'');if(!L)return;let t=aqAny(L);if(say(t)===G2.lastSaid)t=L[(L.indexOf(t)+1)%L.length];t=say(t);
 G2.pl.forEach(o=>o.say=null);G2.pl[i].say={text:t,at:now};G2.talkAt=now;G2.lastSaid=t;G2.idleAt=now+7000+Math.random()*5000}
// ---------- the cutscenes: letterbox, slow motion, freeze frames ----------
// AQG.cine = {kind, st (stage), at, ms, scale (how fast the game clock runs), cap1, cap2, col, focus, data, plan (the stages still to come)}
function aqCine(kind,o){AQG.cine={kind,st:o.st||'main',at:performance.now(),ms:o.ms||0,scale:o.scale??1,cap1:o.cap1||'',cap2:o.cap2||'',col:o.col||'#ffe7a8',focus:o.focus||null,data:o.data||null,plan:o.plan||[{st:'out',scale:1,ms:450}]}}
function aqNext(){const c=AQG.cine;if(!c)return;const s=c.plan.shift();if(!s){AQG.cine=null;return}Object.assign(c,s);c.at=performance.now()}
function aqPlan(arr){const c=AQG.cine;if(!c)return;c.plan=arr;aqNext()}
const aqFlash=(k=1)=>{AQG.flash={at:performance.now(),k}};
const aqShake=(amp,ms=450)=>{AQG.shake={at:performance.now(),amp,ms}};
// ---------- starting, rounds, the buzzer, the end ----------
function aqStart(){const v=aqV(),c=aqC(v);if(typeof WS!=='undefined'&&WS.stars){think('Not with the police after me.',2200);return}
 const pl=[{me:1,name:'YOU',letters:0}];
 aqCrew(v).forEach((k,i)=>{const h=aqHome(i+1,v);pl.push({name:k.name,k,look:k.look,x:h.x,y:h.y,ang:Math.atan2(c.y-h.y,c.x-h.x),letters:0,moving:false,rockets:0})});
 AQG={v,pl,ball:null,last:0,phase:'play',pop:null,round:0,clk:0,lb:0};held.clear();target=null;aqRound(0);
 aqCine('title',{scale:0,ms:2000,cap1:'AFGAHAN QUEEF',cap2:'DO NOT BE HOLDING BIBI WHEN THE BUZZER GOES',focus:'circle'});setTimeout(()=>aqSay('start',null,1),900);
 const s=aqSave();if(!s.seen){s.seen=1;writeSave()}}
function aqRound(i){const G2=AQG,p=aqPos(i);G2.round++;G2.phase='play';G2.t0=G2.clk;G2.last=i;G2.loser=null;G2.tick=0;
 G2.ball={state:'held',by:i,x:p.x,y:p.y,z:0,wait:G2.clk+900+Math.random()*700,hail:false}}
// Ezra and Eathan: whether each is about today is settled while you are still far off, and one who is not may walk in later
let aqRollAt=0;function aqRoll(now){if(AQG||now<aqRollAt)return;aqRollAt=now+400;for(const v of AQ_VENUES){if(!v.guests.length)continue;const c=aqMid(v);if(!c)continue;const d=area==='dharavi'?Math.hypot(P.x-c.x,P.y-c.y):1e9;
  if(d>9000)v.rolled=0;else if(!v.rolled){v.rolled=1;v.here=v.guests.filter(()=>Math.random()<.33)}}}
function aqJoin(){const G2=AQG,v=G2.v,free=v.guests.filter(g=>!G2.pl.some(q=>q.k===g));if(G2.round<3||!free.length||Math.random()>.2)return;
 const k=aqAny(free),hb=BB_BOYS.find(b=>b.k===k),g=hb?(q=>({x:q.x,y:q.y-60}))(bbHome(hb,bbFree())):v.park().gates[0],i=G2.pl.length;v.here.push(k);G2.joined=k.name;G2.pl.push({name:k.name,k,look:k.look,x:g.x+(Math.random()-.5)*120,y:g.y+60,ang:Math.PI/2,letters:0,moving:true,rockets:0,coming:1});
 aqPop(`${k.name} JOINS IN!`,'#7ff0ad',`THAT MAKES ${G2.pl.length} OF YOU`,2200);aqSound('cheer');setTimeout(()=>{if(AQG===G2)aqSay('join',i,1)},300);setTimeout(()=>{if(AQG===G2)aqSay('joined',1+Math.floor(Math.random()*v.crew.length),1)},2600)}
function aqBuzz(){const G2=AQG,i=G2.last,q=G2.pl[i];q.letters++;G2.phase='buzz';G2.loser=i;
 const b=G2.ball;if(b.state==='air'){b.state='dead';b.z=0}else if(b.state==='loose'){b.vx=b.vy=0}
 aqCine('buzz',{scale:0,ms:2300,cap1:'BUZZ!',col:'#ff8a80',cap2:`${i?q.name+' GETS':'YOU GET'} A '${AQ_WORD[q.letters-1]}'  ·  ${AQ_WORD.slice(0,q.letters)}`,focus:()=>aqPos(i)});aqShake(4,300);aqSound('buzz');
 setTimeout(()=>{if(AQG)aqSay(i?'letterThem':'letterYou',i?i:null,1)},700)}
function aqEnd(loser,rk){const G2=AQG,s=aqSave(),now=performance.now();G2.phase='over';G2.overAt=now;G2.loser=loser;G2.cine=null;G2.winDue=null;G2.rkWin=!!rk;G2.pl.forEach(q=>{q.fly=null;q.z=0});
 if(loser===0){s.losses=(s.losses||0)+1;G2.endMsg='Q-U-E-E-F. '+G2.v.lose}
 else{s.wins=(s.wins||0)+1;save.money=(save.money||0)+AQ_PRIZE;save.txns=save.txns||[];save.txns.push({from:'AFGAHAN QUEEF',amt:AQ_PRIZE,at:Date.now()});
  G2.endMsg=(rk?`Finished it with a rocket to ${AQG.pl[loser].name}'s face.`:`${AQG.pl[loser].name} spelled it first.`)+` ${typeof rupees==='function'?rupees(AQ_PRIZE):'₹'+AQ_PRIZE} for me.`}
 if(typeof gymFit==='function'){const f=gymFit();f.pts+=.25;f.idle=0;f.cardio=Math.min(100,(f.cardio||0)+1.5)}   // all that running after Bibi
 writeSave();aqSound(loser===0?'buzz':'cheer');aqSay(loser===0?'youLose':'youWin',null,1)}
const aqClose=()=>{const m=AQG&&AQG.endMsg;AQG=null;if(m)think(m,3600)};
function aqQuit(why){if(!AQG)return;AQG=null;if(why)think(why,2800)}
function aqPop(txt,col,sub='',ms=1600,big=0){if(AQG)AQG.pop={txt,col,sub,at:performance.now(),ms,big}}
// ---------- throwing ----------
const aqKmh=(d,T)=>Math.round(d/(T/1000)*.036*2.2);
function aqThrow(i,tx,ty,sd,hail,rocket,pw=.6){const G2=AQG,f=aqPos(i);let dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1;
 const reach=hail?2400:rocket?AQ_REACH+150:180+(AQ_REACH-180)*Math.min(1,pw/AQ_ROCKET);if(d>reach){tx=f.x+dx/d*reach;ty=f.y+dy/d*reach;d=reach}   // a soft throw does not go far
 let tgt=null,best=150;G2.pl.forEach((q,j)=>{if(j===i||!aqIn(q))return;const p=aqPos(j),e=Math.hypot(p.x-tx,p.y-ty);if(e<best){best=e;tgt=j}});   // who it is for
 if(tgt!=null){const p=aqPos(tgt);tx=p.x;ty=p.y;d=Math.hypot(tx-f.x,ty-f.y)}
 const lx=tx+aqRand()*sd,ly=ty+aqRand()*sd,catchable=tgt!=null&&Math.hypot(lx-tx,ly-ty)<(hail?58:72);
 const soft=Math.max(0,AQ_ROCKET-pw),T=(rocket?.1+d/2600:hail?1.2+d/1500:(.42+d/1100)*(.92+soft*.75))*1000,h=rocket?6:hail?140+d*.42:(28+d*.2)*(1+soft*1.4);   // a lob floats, a hard one is flat
 const plan=tgt!=null&&tgt>0&&catchable?(()=>{const r=Math.random();if(rocket)return r<.12?'catch':'bonk';return r<(hail?.5:Math.min(.93,.72+soft*.4))?'catch':'miss'})():'none';
 G2.ball={state:'air',from:i,tgt,x0:f.x,y0:f.y,x:f.x,y:f.y,z:20,tx:lx,ty:ly,t0:G2.clk,T,h,catchable,hail:!!hail,rocket:!!rocket,pw,plan,press:null,spin:0,trail:[]};
 G2.last=i;if(i===0&&tgt!=null&&tgt>0)G2.pl[tgt].ang=Math.atan2(f.y-G2.pl[tgt].y,f.x-G2.pl[tgt].x);
 const data={x0:f.x,y0:f.y,tx:lx,ty:ly,T,h,rocket:!!rocket,hail:!!hail,tgt};
 if(i===0&&rocket&&tgt&&G2.pl[tgt].letters===AQ_WORD.length-1)aqCine('final',{st:'flight',scale:.09,cap1:'MATCH POINT',col:'#ff3a2a',cap2:`${G2.pl[tgt].name} IS ON ${AQ_WORD.slice(0,AQ_WORD.length-1)}  ·  ${aqKmh(d,T)} km/h  ·  THIS ONE IS FOR THE GAME`,focus:'ball',data});   // a rocket for the game
 else if(i===0&&rocket&&tgt)aqCine('rocket',{st:'flight',scale:.2,cap1:'ROCKET',col:'#ff6a4a',cap2:`${aqKmh(d,T)} km/h  ·  STRAIGHT AT ${G2.pl[tgt].name}`,focus:'ball',data});   // in slow motion
 else if(i===0&&hail&&catchable&&tgt)aqCine('hail',{st:'flight',scale:.5,cap1:'HAIL MARY',cap2:`${Math.round(d/10)} m  ·  TO ${G2.pl[tgt].name}`,focus:'ball',data});
 else if(hail)aqPop('HAIL MARY!','#ffe7a8',`${aqName(i)} ${i?'LETS IT FLY':'LET IT FLY'}`,1500);
 if(rocket){if(i)aqPop('ROCKET!','#ff6a4a',`${G2.pl[i].name} WANTS REVENGE`,1100,1);aqSound('rocket')}else aqSound('throw')}
function aqArrive(){const G2=AQG,b=G2.ball,j=b.tgt,gc=G2.clk,s=b.T/1000,vx=(b.tx-b.x0)/s,vy=(b.ty-b.y0)/s,c=G2.cine,mine=!!c&&c.st==='flight';let res;
 if(j==null||!b.catchable)res='wild';
 else if(j===0)res=b.press==='ok'&&Math.hypot(P.x-b.tx,P.y-b.ty)<95?'catch':'miss';
 else res=b.plan;
 const loose=(k,fetch)=>{const a=Math.atan2(vy,vx),sp=Math.hypot(vx,vy)*k;G2.ball={state:'loose',x:b.tx,y:b.ty,z:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,fetch,hail:false,spin:b.spin,at:gc}};
 if(res==='catch'){G2.ball={state:'held',by:j,x:b.tx,y:b.ty,z:0,wait:gc+350+Math.random()*650,hail:false};G2.last=j;aqSound('catch');
  if(mine){aqFlash(.5);if(c.kind==='hail'){aqPlan([{st:'impact',scale:0,ms:600,cap1:'CAUGHT!',col:'#7ff0ad',cap2:`${G2.pl[j].name} PULLS IN THE HAIL MARY`},{st:'out',scale:1,ms:450}]);setTimeout(()=>{if(AQG)aqSay('hailCatch',null,1)},700)}
   else aqPlan([{st:'impact',scale:0,ms:700,cap1:'CAUGHT IT?!',col:'#7ff0ad',cap2:`${G2.pl[j].name} TAKES THE ROCKET IN THE CHEST AND HOLDS ON`},{st:'out',scale:1,ms:450}])}
  else aqPop(j?`${G2.pl[j].name} CAUGHT IT`:b.rocket?'CAUGHT THE ROCKET!':'CAUGHT IT!','#7ff0ad','',1000);
  if(j&&b.from===0&&!mine&&Math.random()<.5)aqSay('caught',j);if(!j&&Math.random()<.45)aqSay('youCatch');return}
 if(res==='bonk'){const q=G2.pl[j];q.down=gc;G2.last=j;G2.lastBonk=j;if(b.from>0)q.revenge=1;   // BONK: straight off his face
  loose(0,j);const a=Math.atan2(-vy,-vx)+(Math.random()-.5)*1.6;G2.ball.vx=Math.cos(a)*620;G2.ball.vy=Math.sin(a)*620;
  aqSound('bonk');aqShake(14,600);aqFlash(1);aqSay('bonked',j,1);
  if(mine&&c.kind==='final'){aqFinale(j,vx,vy);return}   // that is the F, and the game
  if(b.from===0){q.rockets=(q.rockets||0)+1;q.revenge=1;if(q.rockets>=AQ_FIGHT)G2.fightDue=j;else if(q.rockets===AQ_FIGHT-1)setTimeout(()=>{if(AQG&&!AQG.brawl)aqSay('warn',j,1)},mine?5200:2600)}
  setTimeout(()=>{if(AQG&&!AQG.brawl){const o=AQG.pl.map((q2,k)=>k).filter(k=>k&&k!==j&&aqIn(AQG.pl[k]));aqSay('bonkOthers',aqAny(o),1)}},mine?3000:1500);
  if(mine)aqPlan([{st:'impact',scale:0,ms:500,cap1:'BONK!',col:'#ff6a4a',cap2:`RIGHT IN ${q.name}'S FACE`},{st:'after',scale:.35,ms:1300},{st:'out',scale:1,ms:450}]);
  else aqPop('BONK!','#ff6a4a',`RIGHT IN ${q.name}'S FACE`,2000,1);return}
 if(res==='wild'){if(mine)aqPlan([{st:'out',scale:1,ms:450}]);loose(b.rocket?.6:.45,b.from);if(b.from===0)aqSay('wild');if(!aqOut(b.tx,b.ty))aqPop('BAD THROW','#f1b26a',`${aqName(b.from)} ${b.from?'HAS':'HAVE'} TO GO GET IT`,1400);aqSound('thud');return}
 G2.last=j;loose(0,j);{const a=Math.random()*Math.PI*2,sp=380+Math.random()*180;G2.ball.vx=Math.cos(a)*sp;G2.ball.vy=Math.sin(a)*sp}   // dropped it: it touched you, it bounces off and you go and get it
 aqSound(b.rocket?'bonk':'slap');if(b.rocket&&!j)aqShake(8,350);if(!j)aqSay('drop');
 if(mine){aqPlan([{st:'impact',scale:0,ms:600,cap1:'DROPPED!',col:'#ff8a80',cap2:`ON THE MONEY, AND ${G2.pl[j].name} DROPS IT`},{st:'out',scale:1,ms:450}]);return}
 aqPop(j?`${G2.pl[j].name} DROPPED IT`:b.rocket?'OOF! RIGHT IN THE CHEST':b.press==='early'?'TOO EARLY!':'DROPPED IT!','#ff8a80',j?'':'YOU HAVE TO GO GET BIBI',1600)}
// ---------- the finale: rocket a boy on Q-U-E-E and it is the F, the game, and he leaves the ground ----------
function aqFinale(j,vx,vy){const G2=AQG,q=G2.pl[j],sp=Math.hypot(vx,vy)||1,now=performance.now();q.letters=AQ_WORD.length;G2.winDue=j;G2.finale={j,seed:Math.random()*100};
 q.fly={vx:vx/sp*600,vy:vy/sp*600,vz:950,spin:(Math.random()<.5?-1:1)*14};q.z=0;q.down=null;G2.ball.vx*=1.4;G2.ball.vy*=1.4;   // Bibi goes one way, he goes the other
 G2.waves=[0,140,320].map(d=>({x:q.x,y:q.y,at:now+d}));
 aqFlash(1);setTimeout(()=>{if(AQG)aqFlash(.8)},180);setTimeout(()=>{if(AQG)aqFlash(.6)},380);aqShake(26,1300);aqSound('boom');
 aqPlan([{st:'impact',scale:0,ms:1300,cap1:'GAME!',col:'#ff3a2a',cap2:`RIGHT IN ${q.name}'S FACE, FOR THE GAME`},
  {st:'launch',scale:.45,ms:2800,cap1:'',cap2:`${q.name} HAS LEFT THE GROUND`,focus:()=>({x:q.x,y:q.y-(q.z||0)*.35})},
  {st:'final',scale:1,ms:4300,cap1:'AFGAHAN QUEEF CHAMPION',col:'#ffe14d',cap2:`${typeof rupees==='function'?rupees(AQ_PRIZE):'₹'+AQ_PRIZE} OFF ${G2.v.them.toUpperCase()}  ·  WON WITH A ROCKET`,focus:'circle'},{st:'out',scale:1,ms:500}]);
 const o=G2.pl.map((o2,k)=>k).filter(k=>k&&k!==j);setTimeout(()=>{if(AQG)aqSay('finale',aqAny(o),1)},1600);setTimeout(()=>{if(AQG)aqSay('finale',aqAny(o),1)},3400)}
function aqFinaleTick(sdt,now){const G2=AQG,f=G2.finale,q=G2.pl[f.j],ci=G2.cine,b=G2.ball,pk=G2.v.park();
 if(q.fly&&sdt){const F=q.fly,m=70,nx=q.x+F.vx*sdt,ny=q.y+F.vy*sdt;   // he flies, spinning, and bounces
  if(nx<pk.x+m||nx>pk.x+pk.w-m)F.vx*=-.5;else q.x=nx;if(ny<pk.y+m||ny>pk.y+pk.h-m)F.vy*=-.5;else q.y=ny;
  q.z+=F.vz*sdt;F.vz-=1500*sdt;q.ang+=F.spin*sdt;
  if(q.z<=0){q.z=0;if(F.vz<-200){F.vz*=-.4;F.vx*=.55;F.vy*=.55;F.spin*=.5;aqSound('thud');aqShake(9,300)}else{F.vz=0;const k=Math.max(0,1-4*sdt);F.vx*=k;F.vy*=k;F.spin*=k;if(Math.hypot(F.vx,F.vy)<15){q.fly=null;q.down=G2.clk}}}}
 if(b.state==='loose'&&sdt){const s2=Math.hypot(b.vx,b.vy);if(s2>0){const ns=Math.max(0,s2-500*sdt);b.vx*=ns/s2;b.vy*=ns/s2;b.x=Math.max(pk.x+40,Math.min(pk.x+pk.w-40,b.x+b.vx*sdt));b.y=Math.max(pk.y+40,Math.min(pk.y+pk.h-40,b.y+b.vy*sdt));b.spin=(b.spin||0)+sdt*s2/30}}
 for(let k=1;k<G2.pl.length;k++)if(k!==f.j){const o=G2.pl[k];o.moving=false;o.ang=Math.atan2(q.y-o.y,q.x-o.x)}   // everyone watches him go
 if(ci&&ci.st==='final'){const e=now-ci.at,n=Math.min(AQ_WORD.length,Math.floor(e/240)+1);if(n>(f.stamp||0)){f.stamp=n;const last=n===AQ_WORD.length;aqSound(last?'boom':'thud');aqShake(last?14:5,last?500:200)}
  const fw=Math.floor((e-200)/550)+1;if(e>200&&fw>(f.fw||0)&&fw<=6){f.fw=fw;aqSound('pop')}if(e>1400&&!f.cheer){f.cheer=1;aqSound('cheer')}}}
const aqRnd=(i,seed)=>{const v=Math.sin(i*127.1+seed*311.7)*43758.5453;return v-Math.floor(v)};
function aqFinaleFx(ci,now){const G2=AQG,e=now-ci.at,f=G2.finale;x.save();
 if(ci.st==='flight'||ci.st==='launch'){const g=x.createRadialGradient(640,H/2,H*.25,640,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,ci.st==='flight'?'rgba(120,0,0,.7)':'rgba(0,0,0,.55)');fill(g);   // tunnel vision
  x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=2;for(let k=0;k<26;k++){const a=Math.random()*Math.PI*2,r0=270+Math.random()*120,r1=r0+120+Math.random()*260;x.beginPath();x.moveTo(640+Math.cos(a)*r0,H/2+Math.sin(a)*r0);x.lineTo(640+Math.cos(a)*r1,H/2+Math.sin(a)*r1);x.stroke()}   // speed lines
  if(ci.st==='flight')fill(`rgba(255,40,20,${.2*(1-cl((now-(G2.beatAt||0))/300))})`)}   // the heartbeat
 if(ci.st==='impact'){fill(`rgba(255,40,20,${.35*(1-cl(e/1300))})`);
  for(let k=0;k<22;k++){const a=k/22*Math.PI*2+e/900;x.fillStyle=k%2?'rgba(255,225,77,.2)':'rgba(255,106,74,.16)';x.beginPath();x.moveTo(640,H/2);x.lineTo(640+Math.cos(a)*900,H/2+Math.sin(a)*900);x.lineTo(640+Math.cos(a+.13)*900,H/2+Math.sin(a+.13)*900);x.fill()}   // the sunburst
  const sc=1+2.5*(1-cl(e/160)),j2=(1-cl(e/600))*10;x.save();x.translate(640+(Math.random()-.5)*j2,H/2+40+(Math.random()-.5)*j2);x.scale(sc,sc);x.rotate(-.06);x.font='900 128px system-ui,sans-serif';x.textAlign='center';x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#1a0804';x.strokeText('BONK!!!',0,0);x.fillStyle='#ffe14d';x.fillText('BONK!!!',0,0);x.restore()}
 if(ci.st==='final'&&f){fill('rgba(8,4,2,.5)');const t=e/1000,pal=['#ff3a2a','#ffe14d','#7ff0ad','#59b8ff','#ff8ad8','#ffffff'];
  for(let b=0;b<6;b++){const u=(e-200-b*550)/1000;if(u<=0||u>=1.3)continue;const cx=200+aqRnd(b+50,f.seed)*880,cy=150+aqRnd(b+60,f.seed)*220,col=pal[b%pal.length];x.globalAlpha=1-u/1.3;   // fireworks
   for(let k=0;k<36;k++){const a=k/36*Math.PI*2,r=u*230*(1-u*.3);disc(cx+Math.cos(a)*r,cy+Math.sin(a)*r+u*u*90,3.5,col)}}
  x.globalAlpha=1;for(let i=0;i<150;i++){const vy=180+aqRnd(i+.3,f.seed)*260,y=-40-aqRnd(i+.9,f.seed)*500+vy*t;if(y<-20||y>H+20)continue;   // the confetti
   const px=aqRnd(i,f.seed)*W+(aqRnd(i+.7,f.seed)-.5)*120*t+Math.sin(t*3+i)*20;x.save();x.translate(px,y);x.rotate(t*(4+aqRnd(i+.5,f.seed)*6));x.fillStyle=pal[i%pal.length];x.fillRect(-4,-7,8,14);x.restore()}
  for(let k=0;k<AQ_WORD.length;k++){const u=e-k*240;if(u<0)break;const sc=1+1.8*(1-cl(u/140));x.save();x.translate(640+(k-2)*118,H/2-10);x.scale(sc,sc);   // Q-U-E-E-F, stamped
   x.font='900 120px system-ui,sans-serif';x.textAlign='center';x.lineWidth=14;x.lineJoin='round';x.strokeStyle='#1a0804';x.strokeText(AQ_WORD[k],0,0);x.fillStyle='#ff3a2a';x.fillText(AQ_WORD[k],0,0);x.restore()}
  if(e>1350){x.globalAlpha=cl((e-1350)/250);x.textAlign='center';x.font='900 48px system-ui,sans-serif';x.lineWidth=10;x.strokeStyle='#1a0804';x.strokeText('YOU WIN',640,H/2+62);x.fillStyle='#7ff0ad';x.fillText('YOU WIN',640,H/2+62);
   x.font='bold 21px system-ui,sans-serif';x.lineWidth=6;const s2=`${G2.pl[f.j].name} SPELLS IT, WITH SOME HELP FROM BIBI`;x.strokeText(s2,640,H/2+98);x.fillStyle='#fff4d6';x.fillText(s2,640,H/2+98)}}
 x.restore()}
// ---------- your controls ----------
function aqPick(){let best=null,bs=-9;const look=V3.on?V3.view.yaw:dir;for(let j=1;j<AQG.pl.length;j++){const q=AQG.pl[j];if(!aqIn(q))continue;const a=Math.atan2(q.y-P.y,q.x-P.x),s=Math.cos(a-look)-Math.hypot(q.x-P.x,q.y-P.y)/4000;if(s>bs){bs=s;best=j}}return best}   // whoever you face
const aqHailNeedle=(m,now)=>Math.sin((now-m.at)/1000*8.5);
const aqPw=(m,now)=>{const u=((now-m.at)/1000/.55)%2;return u<1?u:2-u};   // the power needle: up and down, a sweep every .55 s
function aqMine(tx,ty){const G2=AQG,b=G2.ball,now=performance.now();   // you have Bibi: the meters
 if(b.hail){if(!b.meter){b.meter={at:now,tx,ty};return}const e=Math.abs(aqHailNeedle(b.meter,now));aqThrow(0,b.meter.tx,b.meter.ty,8+e*230,true);return}
 if(!b.pm){b.pm={at:now,tx,ty};aqSound('charge');return}   // first press: the power meter starts
 const pw=aqPw(b.pm,now),pick=b.pm.tx==null?(()=>{const j=aqPick();return j!=null?AQG.pl[j]:null})():null,gx=pick?pick.x:b.pm.tx,gy=pick?pick.y:b.pm.ty;b.pm=null;if(gx==null)return;
 const d=Math.hypot(gx-P.x,gy-P.y);if(pw>=AQ_ROCKET){aqThrow(0,gx,gy,6+d*.015,false,true);return}   // the top of the bar: an absolute rocket
 aqThrow(0,gx,gy,10+d*.04,false,false,pw);if(pw<AQ_LOB)aqPop('LOB','#9fd8ff','NICE AND SOFT',900)}
function aqSkip(){const c=AQG.cine;if(c&&c.st!=='flight'&&c.st!=='out'&&performance.now()-c.at>250){c.plan=c.plan.filter(s=>s.st==='out');aqNext()}}   // E skips the rest of a cutscene (not the throw itself)
function aqE(){if(paused||salimCut||call.phase==='talk'||inChapter())return false;
 if(!AQG){if(aqNear()){aqStart();return true}return false}
 const G2=AQG,b=G2.ball;
 if(G2.phase==='over'){aqClose();return true}
 if(G2.cine){aqSkip();return true}
 if(G2.phase!=='play')return true;
 if(b.state==='air'&&b.tgt===0){if(!b.press){const r=(b.t0+b.T-G2.clk)/1000;b.press=r<=(b.rocket?.12:b.hail?.13:.2)?'ok':'early'}return true}   // catch
 if(b.state==='held'&&b.by===0){if(b.hail){if(b.meter){aqMine(b.meter.tx,b.meter.ty);return true}const j=aqPick();if(j!=null)aqMine(G2.pl[j].x,G2.pl[j].y);return true}aqMine(null,null);return true}
 return true}   // E does nothing else while you play
function aqX(){const G2=AQG;if(!G2||paused||G2.phase!=='play'||G2.cine)return false;const b=G2.ball;
 if(b.state==='held'&&b.by===0&&(b.meter||b.pm)){b.meter=null;b.pm=null;return true}   // X: put the meter down
 return b.state==='air'&&b.tgt===0}   // and no ducking out of the way either: you catch it or you drop it
function aqTap(px,py){const G2=AQG;if(!G2)return false;if(G2.phase==='over'){aqClose();return true}const b=G2.ball;
 if(G2.cine){aqSkip();return true}
 if(G2.phase==='brawl'){aqPunch();return true}
 if(G2.phase==='play'&&b.state==='held'&&b.by===0){if(b.hail&&b.meter)aqMine(b.meter.tx,b.meter.ty);else if(b.pm&&b.pm.tx!=null)aqMine(b.pm.tx,b.pm.ty);else{const q=V3.on?V3.groundAt(px,py):{x:px+camX,y:py+camY};aqMine(q.x,q.y)}return true}   // click: start the meter aimed there, click again to throw
 if(G2.phase==='play'&&b.state==='air'&&b.tgt===0){aqE();return true}
 return true}   // no punching your friends mid-game (unless they start it)
// ---------- the fight: rocket the same boy three times and he comes for you, with his two nearest friends ----------
function aqFightStart(j){const G2=AQG,q=G2.pl[j],d2=k=>Math.hypot(G2.pl[k].x-q.x,G2.pl[k].y-q.y),others=G2.pl.map((o,k)=>k).filter(k=>k&&k!==j&&aqIn(G2.pl[k])).sort((a,b)=>d2(a)-d2(b));
 const gang=[j,...others.slice(0,2)],now=performance.now();G2.phase='brawl';G2.brawl={gang,lead:j,cheerAt:now+2500};G2.lastBonk=j;
 gang.forEach(k=>{const o=G2.pl[k];o.hp=k===j?4:3;o.mad=1;o.hitAt=now+600;o.beaten=0;o.down=null});
 const b=G2.ball;G2.ball={state:'dead',x:b.x,y:b.y,z:0,spin:b.spin||0};
 aqCine('fight',{scale:0,ms:1800,cap1:'FIGHT!',col:'#ff6a4a',cap2:`${q.name} HAS HAD ENOUGH OF YOUR ROCKETS  ·  ${aqFK()} TO PUNCH`,focus:()=>aqPos(j)});aqShake(6,300);aqSound('buzz');aqSay('fight',j,1)}
function aqPunch(){const G2=AQG,now=performance.now();if(!G2.brawl||G2.cine||now-swingAt<330)return;swingAt=now;
 let best=null,bd=100;for(const k of G2.brawl.gang){const q=G2.pl[k];if(q.beaten)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<bd){bd=d;best=k}}
 if(best==null){aqSound('throw');return}const q=G2.pl[best],a=Math.atan2(q.y-P.y,q.x-P.x);dir=a;q.hp--;q.stun=now;
 for(let s=0;s<45;s+=5){const nx=q.x+Math.cos(a)*5,ny=q.y+Math.sin(a)*5;if(worldBlocked(nx,ny))break;q.x=nx;q.y=ny}   // knocked back
 aqSound('slap');aqShake(5,200);if(typeof SHOTS!=='undefined')SHOTS.push({x0:q.x,y0:q.y,at:now,kind:'pow'});
 if(q.hp<=0){q.beaten=1;q.down=G2.clk;aqSay('beaten',best,1);aqShake(9,350);if(G2.brawl.gang.every(k=>G2.pl[k].beaten))setTimeout(aqTruce,1300)}}
function aqBrawl(sdt,now){const G2=AQG,br=G2.brawl;if(!br)return;G2.t0+=sdt*1000;   // the round clock waits for the fight
 for(const k of br.gang){const q=G2.pl[k];q.moving=false;if(q.beaten||now-(q.stun||0)<350||!sdt)continue;const d=Math.hypot(P.x-q.x,P.y-q.y);q.ang=Math.atan2(P.y-q.y,P.x-q.x);
  for(const k2 of br.gang){const o=G2.pl[k2];if(o===q||o.beaten)continue;const e=Math.hypot(q.x-o.x,q.y-o.y);if(e<46&&e>0){const nx=q.x+(q.x-o.x)/e*120*sdt,ny=q.y+(q.y-o.y)/e*120*sdt;if(!worldBlocked(nx,ny)){q.x=nx;q.y=ny}}}   // they surround you, not stand in one spot
  if(d>52){const s=Math.min(d-50,235*sdt),nx=q.x+Math.cos(q.ang)*s,ny=q.y+Math.sin(q.ang)*s;if(!worldBlocked(nx,ny)){q.x=nx;q.y=ny}q.moving=true}
  else if(now-q.hitAt>850){q.hitAt=now;q.punchAt=now;hurtPlayer(6);if(!AQG)return;aqSound('slap');aqShake(4,200);if(typeof SHOTS!=='undefined')SHOTS.push({x0:P.x,y0:P.y,at:now,kind:'pow'})}}
 for(let k=1;k<G2.pl.length;k++)if(!br.gang.includes(k)){const q=G2.pl[k];q.moving=false;q.ang=Math.atan2(P.y-q.y,P.x-q.x)}   // the rest watch
 if(now>br.cheerAt&&!G2.cine){br.cheerAt=now+2600+Math.random()*1500;const w=G2.pl.map((q,k)=>k).filter(k=>k&&!br.gang.includes(k));if(w.length)aqSay('cheerFight',aqAny(w))}}
function aqTruce(){const G2=AQG;if(!G2||G2.phase!=='brawl')return;const lead=G2.brawl.lead;G2.brawl=null;G2.pl.forEach(q=>{q.mad=0;q.rockets=0;q.revenge=0;q.beaten=0;q.down=null});
 const w=G2.pl.map((q,k)=>k).filter(k=>k&&k!==lead);aqSay('truce',aqAny(w),1);aqSound('cheer');
 aqCine('truce',{scale:0,ms:1600,cap1:'TRUCE',col:'#7ff0ad',cap2:'NO MORE ROCKETS... FOR NOW',focus:'circle'});aqRound(lead)}
// ---------- the tick ----------
function aqTick(dt,now){if(!AQG)return;const G2=AQG,c0=aqC();if(!c0){AQG=null;return}
 if(area!=='dharavi'){aqQuit('Left Bibi in the park.');return}
 if(driving){aqQuit('Drove off in the middle of a game. '+G2.v.them[0].toUpperCase()+G2.v.them.slice(1)+' will not forget that.');return}
 if(typeof WS!=='undefined'&&WS.stars){aqQuit(`Police! ${G2.v.them[0].toUpperCase()+G2.v.them.slice(1)} scatter. Game over.`);return}
 if(!inside(P.x,P.y,G2.v.park(),260)){aqQuit(G2.phase==='brawl'?G2.v.ran:`Walked off. ${G2.v.them[0].toUpperCase()+G2.v.them.slice(1)} keep the ball.`);return}
 if(G2.cine&&G2.cine.ms&&now-G2.cine.at>=G2.cine.ms)aqNext();
 const c=G2.cine;G2.lb+=((c&&c.st!=='out'?1:0)-G2.lb)*Math.min(1,dt*7);   // the letterbox bars
 if(G2.phase==='over'){if(now-G2.overAt>9000)aqClose();return}
 const scale=c?c.scale:1,sdt=dt*scale;G2.clk+=sdt*1000;const gc=G2.clk,b=G2.ball;
 if(c&&c.kind==='final'&&c.st==='flight'&&now-(G2.beatAt||0)>560){G2.beatAt=now;aqSound('beat')}   // the heartbeat
 if(G2.phase==='brawl'){aqBrawl(sdt,now);return}
 if(G2.winDue!=null){aqFinaleTick(sdt,now);if(!G2.cine)aqEnd(G2.winDue,1);return}
 if(!c&&G2.fightDue!=null){const j=G2.fightDue;G2.fightDue=null;aqFightStart(j);return}
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i];q.moving=false;if(aqDown(q)||!sdt)continue;let tx=null,sp=140;   // the boys
  if(b.state==='loose'&&b.fetch===i&&G2.phase==='play'){tx=b;sp=330}else if(!(b.state==='held'&&b.by===i)){const h=aqHome(i);if(Math.hypot(q.x-h.x,q.y-h.y)>10)tx=h;else q.coming=0;if(q.coming)sp=300}
  if(tx){const d=Math.hypot(tx.x-q.x,tx.y-q.y),s=Math.min(d,sp*sdt);if(d>1){q.ang=Math.atan2(tx.y-q.y,tx.x-q.x);q.x+=(tx.x-q.x)/d*s;q.y+=(tx.y-q.y)/d*s;q.moving=true}}
  else{const t=b.state==='held'?aqPos(b.by):b;if(t!==q)q.ang=Math.atan2(t.y-q.y,t.x-q.x)}}
 if(G2.phase==='buzz'){if(!c){const l=G2.loser;if(G2.pl[l].letters>=AQ_WORD.length)aqEnd(l);else{aqRound(l);aqJoin()}}return}
 if(!c&&now>(G2.idleAt||(G2.idleAt=now+6000)))aqSay('idle');
 if(!sdt)return;
 const left=AQ_SECS-(gc-G2.t0)/1000;if(left<=3&&Math.ceil(left)!==G2.tick&&left>0){G2.tick=Math.ceil(left);aqSound('tick')}
 if(left<=0&&!c){aqBuzz();return}
 if(b.state==='held'){const p=aqPos(b.by);b.x=p.x+Math.cos(b.by?p.ang:dir)*24;b.y=p.y+Math.sin(b.by?p.ang:dir)*24;b.hail=aqOut(p.x,p.y);if(!b.hail)b.meter=null;else b.pm=null;
  if(b.heldAt==null)b.heldAt=gc;if(b.by===0&&!b.nagged&&gc-b.heldAt>3200){b.nagged=1;aqSay('hold')}
  if(b.by>0&&gc>=b.wait&&!c){const q=G2.pl[b.by],others=G2.pl.map((o,j)=>j).filter(j=>j!==b.by&&aqIn(G2.pl[j])),j=q.revenge||Math.random()<.3?0:aqAny(others),t=aqPos(j),f=aqPos(b.by),d=Math.hypot(t.x-f.x,t.y-f.y);
   const rk=!b.hail&&d<AQ_REACH&&(q.revenge?Math.random()<.65:Math.random()<.07);if(q.revenge&&rk)aqSay('revenge',b.by,1);q.revenge=0;   // he has not forgotten that rocket
   aqThrow(b.by,t.x,t.y,rk?8+d*.02:b.hail?40+d*.1:(Math.random()<.1?3.5:1)*(14+d*.04),b.hail,rk,.35+Math.random()*.5)}}
 else if(b.state==='air'){const u=Math.min(1,(gc-b.t0)/b.T);b.x=b.x0+(b.tx-b.x0)*u;b.y=b.y0+(b.ty-b.y0)*u;b.z=20*(1-u)+4*b.h*u*(1-u);b.spin+=sdt*(b.rocket?30:9);if(b.rocket){b.trail.push({x:b.x,y:b.y});if(b.trail.length>9)b.trail.shift()}if(u>=1)aqArrive()}
 else if(b.state==='loose'){const s=Math.hypot(b.vx,b.vy);if(s>0){const ns=Math.max(0,s-650*sdt);b.vx*=ns/s;b.vy*=ns/s;const nx=b.x+b.vx*sdt,ny=b.y+b.vy*sdt;if(worldBlocked(nx,ny,14)&&!worldBlocked(b.x,b.y,14)){const fx=worldBlocked(nx,b.y,14),fy=worldBlocked(b.x,ny,14);if(fx||!fy)b.vx*=-.5;if(fy||!fx)b.vy*=-.5}else{b.x=nx;b.y=ny}b.spin+=sdt*s/30}   // off the steps, a post or a tree
  if(!b.free){b.free=1;if(worldBlocked(b.x,b.y,14)){const o=freeSpot(b.x,b.y,(a,c2)=>worldBlocked(a,c2,14));b.x=o.x;b.y=o.y}}   // never stuck inside something
  const q=G2.v.park(),m=40;if(b.x<q.x+m){b.x=q.x+m;b.vx=Math.abs(b.vx)*.4}if(b.x>q.x+q.w-m){b.x=q.x+q.w-m;b.vx=-Math.abs(b.vx)*.4}if(b.y<q.y+m){b.y=q.y+m;b.vy=Math.abs(b.vy)*.4}if(b.y>q.y+q.h-m){b.y=q.y+q.h-m;b.vy=-Math.abs(b.vy)*.4}   // the park railings
  if(!b.outSaid&&aqOut(b.x,b.y)){b.outSaid=1;let k=0,bd=1e9;G2.pl.forEach((o,j)=>{if(j&&(aqDown(o)||!aqIn(o)))return;const p=aqPos(j),d=Math.hypot(p.x-b.x,p.y-b.y);if(d<bd){bd=d;k=j}});b.fetch=k;G2.outBy=k;   // OUT: whoever is closest gets it
   aqPop('OUT!','#f1b26a',k?`${G2.pl[k].name} IS CLOSEST AND HAS TO GET IT`:'YOU ARE CLOSEST: GO GET IT (HAIL MARY FROM OUT THERE)',2000)}
  const f=aqPos(b.fetch),dn=b.fetch&&aqDown(G2.pl[b.fetch]);if(!dn&&gc-(b.at||-1e9)>350&&Math.hypot(f.x-b.x,f.y-b.y)<(b.fetch?36:50)){G2.ball={state:'held',by:b.fetch,x:b.x,y:b.y,z:0,wait:gc+(aqOut(b.x,b.y)?650:300+Math.random()*500),hail:aqOut(b.x,b.y)};G2.last=b.fetch;
   if(b.fetch===0&&G2.ball.hail)aqPop('HAIL MARY?','#ffe7a8',`${K('E')} TO START THE THROW, ${K('E')} AGAIN WITH THE NEEDLE IN THE MIDDLE`,2400)}}}
(function aqLoop(now){requestAnimationFrame(aqLoop);const dt=Math.min(.05,(now-(aqLoop.at||now))/1000);aqLoop.at=now;if(typeof screen!=='undefined'&&screen==='game'){aqRoll(now);aqTick(paused?0:dt,now)}})(performance.now());
// ---------- hooks ----------
const aqWatching=()=>AQG&&AQG.cine&&AQG.cine.st!=='out'&&AQG.phase!=='over';
{const a0=advance;advance=function(){if(aqE())return;a0()}}
{const s0=skipCall;skipCall=function(){if(aqX())return;s0()}}
{const a0=attackAt;attackAt=function(px,py){if(AQG&&!driving&&area==='dharavi'&&aqTap(px,py))return;a0(px,py)}}
{const a0=attack;attack=function(){if(AQG&&AQG.phase!=='over'&&area==='dharavi'&&!driving){const G2=AQG;if(G2.cine)aqSkip();else if(G2.phase==='brawl')aqPunch();else if(G2.phase==='play'&&G2.ball.state==='held'&&G2.ball.by===0)aqE();return}a0()}}   // F (R2): the meter, or your fists in a fight
{const w0=walk;walk=function(){if(!aqWatching()){w0();return}target=null;const px=P.x,py=P.y;w0();P.x=px;P.y=py}}   // you stand and watch the cutscene
{const k0=knockedOut;knockedOut=function(){if(AQG&&AQG.phase==='brawl'){const m=AQG.v.koed;setTimeout(()=>think(m,4000),2600)}AQG=null;k0()}}
{const f0=follow,F={x:0,y:0,vx:0,vy:0,at:0,sx:null,sy:null};follow=function(snap){const c=aqC();if(!AQG||area!=='dharavi'||driving||!c||Math.hypot(P.x-c.x,P.y-c.y)>aqV().out+150&&!aqWatching()){f0(snap);return}   // the camera keeps the whole circle in view
 const G2=AQG,ci=G2.cine,now=performance.now();const bl=G2.ball&&G2.ball.x!=null&&!aqOut(G2.ball.x,G2.ball.y)?G2.ball:c;let fx=c.x*.70+P.x*.15+bl.x*.15,fy=c.y*.70+P.y*.15+bl.y*.15-15,k=5;   // and leans a little towards Bibi
 if(ci&&ci.st!=='out'&&ci.focus){const b=G2.ball;let f=null;if(ci.focus==='ball')f={x:b.x,y:b.y};else if(ci.focus==='circle')f=c;else if(typeof ci.focus==='function')f=ci.focus();
  if(f){fx=f.x;fy=f.y;k=ci.st==='flight'||ci.st==='after'||ci.st==='launch'?15:7}}
 if(G2.phase==='brawl'&&!ci){fx=(P.x+c.x)/2;fy=(P.y+c.y)/2;k=7}
 const tx=Math.max(GX0,Math.min(WORLD.w-W,fx-W/2)),ty=Math.max(GY0,Math.min(WORLD.h-H,fy-H/2));
 if(camX!==F.sx||camY!==F.sy){F.x=camX;F.y=camY;F.vx=F.vy=0}   // it moves off gently and stops gently, however fast the pictures come
 let dt=Math.min(.1,Math.max(0,(now-F.at)/1000));F.at=now;if(snap){F.x=tx;F.y=ty;F.vx=F.vy=0}else for(;dt>1e-4;dt-=.01){const h=Math.min(.01,dt);F.vx+=(k*k*(tx-F.x)-2*k*F.vx)*h;F.vy+=(k*k*(ty-F.y)-2*k*F.vy)*h;F.x+=F.vx*h;F.y+=F.vy*h}
 camX=F.x;camY=F.y
 const sh=G2.shake;let ox=0,oy=0;if(sh&&now-sh.at<sh.ms){const e=(now-sh.at)/1000,a=sh.amp*(1-(now-sh.at)/sh.ms)**2;ox=Math.sin(e*61)*a;oy=Math.sin(e*77+1)*a}   // a knock: the picture swings, and settles
 F.sx=camX=Math.round((camX+ox)*S)/S;F.sy=camY=Math.round((camY+oy)*S)/S}}
// ---------- sounds ----------
function aqSound(kind){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted)return;
 const n=audio.currentTime,sr=audio.sampleRate,len={buzz:.7,cheer:.9,whoosh:.3,rocket:.45,bonk:.35,charge:.42,beat:.35,boom:1.6,pop:.6}[kind]||.15,buf=audio.createBuffer(1,Math.floor(sr*len),sr),ch=buf.getChannelData(0);
 for(let i=0;i<ch.length;i++){const t=i/sr,r=Math.random()*2-1;
  ch[i]=kind==='rocket'?r*.45*Math.exp(-t*5)+Math.sin(t*2*Math.PI*(900-t*1400))*.15*Math.exp(-t*6):kind==='bonk'?Math.sin(t*2*Math.PI*(260-t*300))*Math.exp(-t*9)*.6+r*Math.exp(-t*50)*.5:
   kind==='charge'?Math.sin(t*2*Math.PI*(200+t*900))*.18*Math.min(1,t*6):kind==='buzz'?Math.sign(Math.sin(t*2*Math.PI*140))*.22*(t<.6?1:Math.max(0,1-(t-.6)*10)):kind==='tick'?Math.sin(t*2*Math.PI*1300)*Math.exp(-t*60)*.35:
   kind==='cheer'?r*.18*Math.sin(Math.min(1,t/.9)*Math.PI)+Math.sin(t*2*Math.PI*(520+t*400))*.12*Math.exp(-t*2):kind==='whoosh'?r*.3*Math.sin(t/len*Math.PI):
   kind==='beat'?Math.sin(t*2*Math.PI*55)*(Math.exp(-t*18)+(t>.16?Math.exp(-(t-.16)*18)*.8:0))*.9:kind==='boom'?r*.6*Math.exp(-t*2.5)+Math.sin(t*2*Math.PI*(48-t*15))*.7*Math.exp(-t*2):
   kind==='pop'?r*(Math.random()<.12?1:.15)*Math.exp(-t*5)*.6+(t<.05?r*.6:0):
   kind==='catch'||kind==='slap'?r*Math.exp(-t*(kind==='slap'?40:70))*.6:kind==='thud'?Math.sin(t*2*Math.PI*90)*Math.exp(-t*30)*.5:r*.25*Math.exp(-t*25)}   // throw: a soft swish
 const s=audio.createBufferSource();s.buffer=buf;const gn=audio.createGain();gn.gain.value=.5;s.connect(gn);gn.connect(audio.destination);s.start(n)}catch(e){}}
// ---------- Bibi: the ball has his face on it ----------
function aqFace(c,px,py,r,rot){c.save();c.translate(px,py);c.rotate(rot||0);
 c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#e6bd96';c.fill();c.save();c.clip();
 c.fillStyle='#cfd3d6';c.beginPath();c.ellipse(-r*.05,-r*.78,r*.95,r*.48,-.08,0,7);c.fill();   // the silver hair, swept over
 for(const k of [-1,1]){c.beginPath();c.ellipse(k*r*.93,-r*.2,r*.2,r*.34,0,0,7);c.fill()}
 c.strokeStyle='#9da3a8';c.lineWidth=Math.max(1,r*.06);c.beginPath();c.moveTo(-r*.55,-r*.52);c.quadraticCurveTo(r*.1,-r*.72,r*.65,-r*.45);c.stroke();
 c.fillStyle='#d4a47e';c.beginPath();c.ellipse(0,r*.78,r*.75,r*.3,0,0,7);c.fill();c.restore();   // the jowls
 c.strokeStyle='#8f9499';c.lineWidth=Math.max(1,r*.09);c.lineCap='round';for(const k of [-1,1]){c.beginPath();c.moveTo(k*r*.18,-r*.24);c.lineTo(k*r*.52,-r*.3);c.stroke()}   // brows
 c.fillStyle='#2a1c14';for(const k of [-1,1]){c.beginPath();c.ellipse(k*r*.34,-r*.08,r*.09,r*.07,0,0,7);c.fill()}
 c.strokeStyle='#a87a58';c.lineWidth=Math.max(1,r*.07);c.beginPath();c.moveTo(0,-r*.02);c.quadraticCurveTo(r*.14,r*.2,r*.02,r*.26);c.stroke();   // the nose
 c.strokeStyle='#6a3a2a';c.lineWidth=Math.max(1,r*.08);c.beginPath();c.arc(0,r*.3,r*.3,.35,Math.PI-.35);c.stroke();   // a big grin
 c.lineCap='butt';c.beginPath();c.arc(0,0,r,0,7);c.strokeStyle='#3a2a20';c.lineWidth=Math.max(1.2,r*.08);c.stroke();c.restore()}
// ---------- drawing in the world ----------
function aqVisible(v=aqV()){const c=aqC(v);return!!c&&area==='dharavi'&&Math.abs(c.x-(camX+W/2))<W/2+900&&Math.abs(c.y-(camY+H/2))<H/2+900}
function aqGround(){if(V3.recording)return V3.live.park(performance.now()/1000);const v=aqV();if(!aqVisible(v)||BBG&&v.key==='hoops')return;const t=performance.now()/1000,c=aqC(v);
 G.strokeStyle=v.key==='hoops'?'rgba(255,255,255,.5)':'rgba(255,255,255,.18)';G.lineWidth=6;G.setLineDash([24,22]);G.beginPath();G.arc(c.x,c.y,v.out,0,7);G.stroke();G.setLineDash([]);   // the line chalked round the circle: past it is OUT
 if(!AQG){aqCrew(v).forEach((k,i)=>{const h=aqHome(i+1,v);person(h.x,h.y,Math.atan2(c.y-h.y,c.x-h.x)+Math.sin(t*.7+i)*.3,k.look,t,false)});
  const h=aqHome(1);aqFace(G,h.x+30,h.y+28,17,.4);return}   // the crew, waiting for one more, Bibi at the first one's feet
 const G2=AQG,b=G2.ball,now=performance.now();
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i];const dn=aqDown(q)||q.beaten;
  if(q.z>0){gd(q.x+4,q.y+6,Math.max(8,22-q.z/20),'rgba(0,0,0,.3)');G.save();G.translate(q.x,q.y-q.z*.35);const k=1+q.z/300;G.scale(k,k);person(0,0,q.ang,q.look,t,true);G.restore();continue}   // airborne
  const st=q.stun&&now-q.stun<300;person(q.x+(st?(Math.random()-.5)*8:0),q.y,q.ang+(dn?Math.sin(t*14)*.25:0),q.look,t,q.moving);
  if(q.punchAt&&now-q.punchAt<200)gd(q.x+Math.cos(q.ang)*44,q.y+Math.sin(q.ang)*44,8,q.look.skin||'#a96f48')}   // a fist coming at you
 if(b.state==='loose'||b.state==='dead'||b.state==='held'){gd(b.x+4,b.y+6,15,'rgba(0,0,0,.28)');if(b.state!=='held')aqFace(G,b.x,b.y,17,b.spin||0)}
 if(b.state==='air'){const s=b.z;gd(b.x+s*.3,b.y+s*.4,Math.max(8,15-s/40),`rgba(0,0,0,${Math.max(.1,.28-s/1500)})`)}}
function aqOverhead(){if(V3.recording||!aqVisible()||!AQG)return;const G2=AQG,b=G2.ball,now=performance.now(),t=now/1000,ci=G2.cine;
 if(b.state==='air'&&b.tgt===0&&G2.phase==='play'){const u=Math.min(1,(G2.clk-b.t0)/b.T),r=(b.t0+b.T-G2.clk)/1000,ok=r<=(b.rocket?.12:b.hail?.13:.2),rr=26+70*(1-u);   // it is coming to you
  G.strokeStyle=ok?'rgba(127,240,173,.95)':'rgba(255,231,168,.9)';G.lineWidth=7;G.beginPath();G.arc(b.tx,b.ty,rr,0,7);G.stroke();G.beginPath();G.arc(b.tx,b.ty,24,0,7);G.lineWidth=3;G.stroke();
  gt(ok?'CATCH NOW!':`${K('E')}: CATCH`,P.x,P.y-78,ok?30:24,ok?'#7ff0ad':'#ffe7a8')}
 if(b.state==='held'&&b.by===0&&G2.phase==='play'&&!ci){const j=aqPick();if(j!=null){const q=G2.pl[j];G.strokeStyle='rgba(255,231,168,.9)';G.lineWidth=5;G.setLineDash([14,10]);G.beginPath();G.arc(q.x,q.y,52+Math.sin(t*6)*4,0,7);G.stroke();G.setLineDash([])}
  if(b.pm&&aqPw(b.pm,now)>=AQ_ROCKET){G.strokeStyle='rgba(255,106,74,.9)';G.lineWidth=6;G.beginPath();G.arc(P.x,P.y,46+Math.sin(t*30)*4,0,7);G.stroke();gt('ROCKET!',P.x,P.y-80,30,'#ff6a4a')}}   // in the red: let go now
 {if(b.state==='held')aqFace(G,b.x,b.y-6,17,b.by?0:Math.sin(t*3)*.2);
  if(b.state==='air'&&b.rocket&&b.trail.length>1){for(let k=1;k<b.trail.length;k++){const a=b.trail[k-1],c=b.trail[k];G.globalAlpha=k/b.trail.length*.8;gl([[a.x,a.y-b.z*.35],[c.x,c.y-b.z*.35]],k>b.trail.length-4?'#ffcf5a':'#ff6a3a',30*k/b.trail.length)}G.globalAlpha=1}   // the rocket's streak
  if(b.state==='air')aqFace(G,b.x,b.y-b.z*.35,17*(1+b.z/700),b.spin);
  if(b.state==='loose'&&b.fetch===0&&G2.phase==='play'){const bob=Math.abs(Math.sin(t*5))*14;gp([[b.x-18,b.y-70-bob],[b.x+18,b.y-70-bob],[b.x,b.y-38-bob]],'#ffe14d');gt('GET BIBI!',b.x,b.y-84-bob,24,'#ffe14d')}}   // you have to go and get him
 if(G2.waves)for(const w of G2.waves){const e=now-w.at;if(e<0||e>900)continue;G.globalAlpha=1-e/900;G.strokeStyle='#fff3c0';G.lineWidth=16*(1-e/900)+2;G.beginPath();G.arc(w.x,w.y,30+e*1.1,0,7);G.stroke()}G.globalAlpha=1;   // the shockwave
 const lbOn=G2.lb>.05;
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i],mad=q.mad&&!q.beaten;
  if(!lbOn&&!(mad&&Math.hypot(q.x-P.x,q.y-P.y)<120)){gt(q.name+(mad?' !!':''),q.x,q.y-62,24,mad?'#ff5a3a':i===G2.last?'#ff8a80':'#fff4d6');if(q.letters)gt(AQ_WORD.slice(0,q.letters),q.x,q.y-90,22,'#f1b26a');if(q.letters===AQ_WORD.length-1&&G2.phase==='play')gt('MATCH POINT',q.x,q.y-114,16,'#ff5a3a')}
  if(mad)for(let k=0;k<q.hp;k++)gd(q.x-(q.hp-1)*9+k*18,q.y+52,6,'#ff5a3a');   // the fight left in him
  if((aqDown(q)||q.beaten)&&!q.fly)for(let k=0;k<3;k++){const a=t*5+k*2.1;gt('★',q.x+Math.cos(a)*30,q.y-40+Math.sin(a)*12,20,'#ffe14d')}   // seeing stars
  if(!q.say||now-q.say.at>=2600)continue;G.font='bold 23px system-ui,sans-serif';const tw=G.measureText(q.say.text).width+28,al=Math.min(1,(2600-(now-q.say.at))/300);G.globalAlpha=al;   // the trash talk
  const cardOn=G2.lb<=.3,top=camY+(lbOn?84+45:135),bot=camY+H-(lbOn?84+30:40),bx=Math.max(camX+16+tw/2,Math.min(camX+W-GAP-(cardOn?285:16)-tw/2,q.x)),y=Math.min(bot,Math.max(top,q.y-150)),tx=Math.max(bx-tw/2+20,Math.min(bx+tw/2-20,q.x));
  gr(bx-tw/2,y-30,tw,44,'rgba(18,13,8,.88)');if(y<q.y-60)gp([[tx-10,y+14],[tx+10,y+14],[tx,y+28]],'rgba(18,13,8,.88)');gt(q.say.text,bx,y+1,23,'#fff4d6');G.globalAlpha=1}
 if(b.state==='loose'&&b.fetch>0&&!lbOn){const q=G2.pl[b.fetch];gt('FETCHING',q.x,q.y+70,20,'#ffe7a8')}}
{const s0=drawScorch;drawScorch=function(){s0();aqGround()}}
{const m0=mainlandStations;mainlandStations=function(){m0();aqOverhead()}}
// ---------- the HUD ----------
function aqHud(){if(screen!=='game'||paused)return;const now=performance.now();
 if(!AQG){if(aqNear()&&!(typeof GF!=='undefined'&&GF)){const c=aqC();aqPrompt(c.x,c.y+aqV().spot+90,`${K('E')}: PLAY AFGAHAN QUEEF`)}return}
 if(area!=='dharavi')return;const G2=AQG,b=G2.ball,ci=G2.cine,cin=G2.lb>.3;
 if(!cin&&G2.phase!=='over'){const w=260,px=W-GAP-w,py=GAP+58,n=G2.pl.length,rh=n>10?22:n>7?24:30,h=56+n*rh+70;panel(px,py,w,h);
  label('AFGAHAN QUEEF',px+12,py+24,15,'#ffe7a8','left');label(`ROUND ${G2.round}`,px+w-12,py+24,13,'#b89a4a','right');
  aqFace(x,px+w-40,py+70,26,Math.sin(now/400)*.15);label('BIBI',px+w-40,py+110,11,'#e8dcc0');
  const left=G2.phase==='play'||G2.phase==='brawl'?Math.max(0,AQ_SECS-(G2.clk-G2.t0)/1000):0,bw=w-90;rect(px+12,py+44,bw,16,'#26302a');rect(px+12,py+44,bw*left/AQ_SECS,16,G2.phase==='brawl'?'#6a5a4a':left<3?'#e8583a':left<6?'#e8c04a':'#5f9a4a');
  label(G2.phase==='play'?left.toFixed(1)+' s':G2.phase==='buzz'?'BUZZ!':G2.phase==='brawl'?'PAUSED: FIGHT!':'',px+12+bw/2,py+57,13,'#fff4d6');
  const lx=G2.v.key==='queen'?88:100;G2.pl.forEach((q,i)=>{const y=py+88+i*rh;if(i===G2.last&&G2.phase==='play')rect(px+8,y-(rh>24?17:16),bw+8,Math.min(24,rh),'rgba(232,88,58,.25)');
   label(q.name,px+14,y,14,i===0?'#7ff0ad':q.mad&&!q.beaten?'#ff5a3a':'#fff4d6','left');for(let k=0;k<AQ_WORD.length;k++)label(AQ_WORD[k],px+lx+k*(lx>90?16:17),y,15,k<q.letters?'#ff6a4a':'rgba(232,220,192,.25)');
   if(i&&q.rockets&&G2.phase!=='brawl')label('●'.repeat(q.rockets),px+178,y,11,'#ff6a4a','left')});   // rockets taken: three and he fights
  const sy=py+56+n*rh+52;let st='';
  if(G2.phase==='brawl')st=`FIGHT! ${aqFK()} TO PUNCH`;else if(b.state==='held'&&b.by===0)st=b.hail?(b.meter?`${K('E')}: LET GO!`:`HAIL MARY: ${K('E')} OR ${keyOrTap('CLICK','TAP')} TO THROW`):'YOU HAVE BIBI! THROW HIM!';
  else if(b.state==='air'&&b.tgt===0)st=`INCOMING! ${K('E')} TO CATCH`;else if(b.state==='loose'&&b.fetch===0)st='GO GET BIBI!';
  else if(G2.last===0&&G2.phase==='play')st='YOU TOUCHED IT LAST';
  if(st)label(st,px+w/2,sy,13,G2.phase==='brawl'?'#ff8a6a':b.state==='air'?'#7ff0ad':'#ffe7a8');
  if(G2.phase==='play'&&b.state==='held'&&b.by===0){const j=aqPick();
   label(b.hail?`HOLD STILL · ${K('E')} TWICE · ${keyOrTap('X','✕')}: CANCEL`:b.pm?`${K('E')} AGAIN TO THROW${b.pm.tx==null&&j?' AT '+G2.pl[j].name:''} · THE RED END IS A ROCKET · ${keyOrTap('X','✕')}: CANCEL`:`${byTouch()?K('E'):K('E')+'/'+aqFK()}: POWER UP A THROW AT ${j?G2.pl[j].name:''}${j&&G2.pl[j].letters===AQ_WORD.length-1?' · A ROCKET WINS THE GAME!':keyOrTap(' · OR CLICK WHERE TO THROW',' · OR TAP WHERE TO THROW')}`,640,H-GAP-14,15,'rgba(255,244,214,.85)');
   if(b.hail&&b.meter){const m=aqHailNeedle(b.meter,now),bx=640-200,by=H-GAP-70;panel(bx-10,by-30,420,60);rect(bx,by,400,18,'#26302a');rect(bx+170,by,60,18,'#3aa85a');rect(bx+200+m*200-3,by-6,6,30,'#ffffff');label('HAIL MARY',640,by-12,13,'#ffe7a8')}
   if(!b.hail){const bx=640-220,by=H-GAP-62,bw=440,pw=b.pm?aqPw(b.pm,now):0;panel(bx-12,by-30,bw+24,58);rect(bx,by,bw,18,'#26302a');   // the power meter
    rect(bx,by,bw*AQ_LOB,18,'rgba(127,200,240,.35)');rect(bx+bw*AQ_ROCKET,by,bw*(1-AQ_ROCKET),18,pw>=AQ_ROCKET?'#ff6a4a':'#8a2a22');
    if(b.pm){const g2=x.createLinearGradient(bx,0,bx+bw,0);g2.addColorStop(0,'rgba(127,200,240,.9)');g2.addColorStop(.6,'rgba(232,192,74,.9)');g2.addColorStop(1,'rgba(255,106,74,.95)');x.fillStyle=g2;x.fillRect(bx,by+4,bw*pw,10);rect(bx+bw*pw-3,by-6,6,30,'#ffffff')}
    label('LOB',bx+bw*AQ_LOB/2,by-9,12,'#9fd8ff');label('THROW',bx+bw*(AQ_LOB+AQ_ROCKET)/2,by-9,12,'#ffe7a8');label('ROCKET',bx+bw*(1+AQ_ROCKET)/2,by-9,12,pw>=AQ_ROCKET?'#ffd0c0':'#ff8a6a')}}
  if(G2.phase==='brawl')label(`${aqFK()}: PUNCH THE NEAREST ONE · BEAT ALL THREE FOR A TRUCE · RUN AND THE GAME IS OVER`,640,H-GAP-14,15,'rgba(255,200,180,.9)');
  const pp=G2.pop;if(pp){const t2=(now-pp.at)/pp.ms;if(t2<1){x.save();x.globalAlpha=cl(t2*8)*cl((1-t2)*5);const y=H/2-20,sz=pp.big?54:34;
   x.font=`bold ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineWidth=8;x.strokeStyle='rgba(10,8,4,.85)';x.strokeText(pp.txt,640,y);x.fillStyle=pp.col;x.fillText(pp.txt,640,y);
   if(pp.sub){x.font='bold 17px system-ui,sans-serif';x.lineWidth=5;x.strokeText(pp.sub,640,y+30);x.fillStyle='#fff4d6';x.fillText(pp.sub,640,y+30)}x.restore()}}}
 if(ci&&ci.kind==='final')aqFinaleFx(ci,now);
 if(G2.lb>.01)aqBars(ci,now);
 const fl=G2.flash;if(fl&&now-fl.at<320){x.save();x.globalAlpha=(1-(now-fl.at)/320)*.85*fl.k;rect(0,0,W,H,'#ffffff');x.restore()}   // the impact flash
 if(G2.phase==='over')aqSummary()}
function aqBars(ci,now){const G2=AQG,bh=Math.round(84*G2.lb);rect(0,0,W,bh,'#000');rect(0,H-bh,W,bh,'#000');   // the letterbox, with the captions in it
 if(!ci||ci.st==='out'||G2.lb<.6)return;const e=now-ci.at;x.save();x.globalAlpha=G2.lb*cl(e/200);
 const big=ci.st==='impact'||ci.kind==='buzz'||ci.kind==='fight',sz=big?50:40,sc=big?1+.3*(1-cl(e/180)):1;   // the big words punch in
 x.save();x.translate(640,bh/2+sz*.36);x.scale(sc,sc);x.font=`900 ${sz}px system-ui,sans-serif`;x.textAlign='center';x.fillStyle=ci.col||'#ffe7a8';x.fillText(ci.cap1,0,0);x.restore();
 if(ci.cap2&&ci.st!=='after'){x.font='bold 19px system-ui,sans-serif';x.textAlign='center';x.fillStyle='#fff4d6';x.fillText(ci.cap2,640,H-bh/2+7)}
 if(ci.st==='flight'||ci.st==='launch'){x.font='bold 14px system-ui,sans-serif';x.textAlign='left';x.fillStyle='#9fd8ff';x.fillText(ci.kind==='final'?'ULTRA SLOW MOTION':'SLOW MOTION',24,bh/2+5)}
 if(ci.st!=='flight'){x.font='bold 12px system-ui,sans-serif';x.textAlign='right';x.fillStyle='rgba(255,244,214,.5)';x.fillText(`${K('E')}: SKIP`,W-24,H-bh/2+5)}
 x.restore()}
function aqPrompt(wx,wy,txt){const q=V3.on?{x:640,y:H-150}:{x:wx-camX,y:wy-camY},px=q.x,py=q.y;x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
function aqSummary(){const G2=AQG,w=520,h=210+G2.pl.length*24,px=640-w/2,py=Math.min(150,H-24-h),s=aqSave(),won=G2.loser!==0;panel(px,py,w,h);
 label(won?(G2.rkWin?'WON WITH A ROCKET!':'YOU WIN!'):'Q-U-E-E-F. YOU LOSE.',640,py+44,28,won?'#7ff0ad':'#ff8a80');aqFace(x,640,py+98,30,0);
 G2.pl.forEach((q,i)=>{const y=py+158+i*24;label(q.name,640-120,y,15,i===0?'#7ff0ad':'#fff4d6','left');label(AQ_WORD.slice(0,q.letters)||'—',640+120,y,16,q.letters>=AQ_WORD.length?'#ff6a4a':'#e8dcc0','right')});
 label(won?`+${typeof rupees==='function'?rupees(AQ_PRIZE):'₹'+AQ_PRIZE} FROM ${AQG.v.them.toUpperCase()} · ${s.wins} WIN${s.wins===1?'':'S'}`:`${s.losses} LOSS${s.losses===1?'':'ES'} · THE BOYS ARE LAUGHING`,640,py+h-38,15,'#9fd8ff');
 label(`${K('E')}: DONE`,640,py+h-14,13,'rgba(255,244,214,.75)')}
{const v0=valetHud;valetHud=function(){v0();aqHud()}}
{const m0=minimap,s0=statusBox;minimap=function(){if(AQG&&AQG.lb>.3)return;m0()};statusBox=function(){if(AQG&&AQG.lb>.3)return;s0()}}   // a clean frame for the cutscenes
