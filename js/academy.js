// The Crime Academy: the big building in the middle of the syndicate compound on Moti Tapu (js/island.js). Its own area
// ('academy'): walk in through the door under the CRIME ACADEMY board, into the marble lobby.
//   LEFT    Masterji's classroom (E at his desk lists the courses) and, below it, the study corner.
//           Courses are free: sit through the lesson (study), then pass the exam (3 of 4) and the skill is yours for good (save.skills):
//             HIJACKING: TRUCKS AND BUSES  you can steal them out of traffic (Salim will not buy them, the locker will not take them)
//             PACKING HEAT                 8 more guns and explosives on you: a second weapon wheel (left and right arrows switch)
//   RIGHT   Tiger's gym. Every machine is its own little game, all played by tapping E:
//             BENCH PRESS  stop the needle in the green          (strength)
//             SQUAT RACK   tap to sink, tap again at parallel    (strength)
//             DUMBBELLS    curl on the beat of the metronome     (strength)
//             HEAVY BAG    punch as each ring closes             (power: faster punches)
//             TREADMILL    tap to keep your pace in the band     (cardio: you can sprint for longer)
//           How well you do decides how much a set is worth. Each machine works one muscle group, and a tired group gains
//           less, so move around. Strength makes your fists and melee hit harder.
//           There are 7 fitness levels, never shown: each one gives you more health (a longer health bar). Stay away from
//           the gym too long and you slowly lose them again. Tiger, the coach, tells you roughly how you are doing; the
//           water cooler gets your breath back.
const AC={w:2800,h:1600,wall:40,door:{l:1300,r:1500},spawn:{x:1400,y:1490}};
{const a=AC;
 // walls inside: the classroom partition, the study corner's half wall, the gym's glass
 a.walls=[{x:1100,y:40,w:30,h:860},{x:40,y:1060,w:760,h:30},{x:1100,y:1200,w:30,h:360},{x:1700,y:40,w:24,h:860,glass:1},{x:1700,y:1250,w:24,h:310,glass:1}];
 // classroom
 a.board={x:220,y:40,w:660,h:96};a.desk={x:400,y:200,w:320,h:100};a.master={x:560,y:160};a.globe={x:1030,y:130,r:34};
 a.desks=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)a.desks.push({x:150+i*300,y:440+j*190,w:190,h:66});
 a.students=[{d:0,shirt:'#5a7a9a',hair:'#1a120c'},{d:5,shirt:'#9a5a3a',hair:'#2a1a10'},{d:7,shirt:'#4f7a3f',hair:'#120c08'}];
 // study corner
 a.shelves=[{x:44,y:1120,w:56,h:420},{x:150,y:1504,w:640,h:52}];a.table={x:360,y:1220,w:320,h:130};a.chairs=[{x:860,y:1440},{x:980,y:1340}];
 // lobby
 a.trophy={x:1180,y:40,w:480,h:50};a.counter={x:1260,y:300,w:320,h:70};a.clerk={x:1420,y:240};a.emblem={x:1415,y:730,r:170};
 a.benches=[{x:1146,y:1250,w:46,h:190},{x:1646,y:1300,w:46,h:190}];a.plants=[{x:1255,y:1500},{x:1545,y:1500},{x:1160,y:150},{x:1680,y:150}];
 // the gym
 a.gym=[
  {k:'bench',name:'BENCH PRESS',grp:'chest',stat:'str',solid:[{x:1800,y:170,w:80,h:240}],pose:{x:1840,y:300},spot:{x:1840,y:470},face:-Math.PI/2},
  {k:'squat',name:'SQUAT RACK',grp:'legs',stat:'str',solid:[{x:1980,y:110,w:22,h:22},{x:2198,y:110,w:22,h:22},{x:1980,y:318,w:22,h:22},{x:2198,y:318,w:22,h:22}],pose:{x:2100,y:225},spot:{x:2100,y:410},face:-Math.PI/2},
  {k:'bells',name:'DUMBBELLS',grp:'arms',stat:'str',solid:[{x:2650,y:120,w:90,h:460}],pose:{x:2560,y:350},spot:{x:2560,y:350},face:0},
  {k:'bag',name:'HEAVY BAG',grp:'power',stat:'power',bag:{x:1830,y:700,r:48},pose:{x:1830,y:830},spot:{x:1830,y:830},face:-Math.PI/2},
  {k:'tread',name:'TREADMILL',grp:'cardio',stat:'cardio',solid:[{x:2300,y:720,w:120,h:280}],pose:{x:2360,y:870},spot:{x:2360,y:1060},face:-Math.PI/2},
  {k:'tread',name:'TREADMILL',grp:'cardio',stat:'cardio',solid:[{x:2620,y:720,w:120,h:280}],pose:{x:2680,y:870},spot:{x:2680,y:1060},face:-Math.PI/2}];
 // the crew training (decoration), the busy machines, the cooler, the coach
 a.crewTread={x:2460,y:720,w:120,h:280};a.crewBag={x:2040,y:700,r:48};a.rower={x:1980,y:1300,w:300,h:70};
 a.lockers={x:1760,y:1500,w:200,h:56};a.cooler={x:2700,y:1190,w:56,h:56};a.coolerSpot={x:2650,y:1218};
 a.coach={x:2410,y:1440};a.whiteboard={x:2290,y:1528,w:240,h:32};a.mats={x:2470,y:1240,w:200,h:120};
 a.solids=[...a.walls,a.board,a.desk,...a.desks,{x:a.master.x-30,y:a.master.y-30,w:60,h:60},...a.shelves,a.table,a.trophy,a.counter,...a.benches,
  ...a.gym.flatMap(g=>g.solid||[]),a.crewTread,{x:a.rower.x,y:a.rower.y,w:a.rower.w,h:a.rower.h},a.lockers,a.cooler];
 a.round=[a.globe,...a.plants.map(p=>({x:p.x,y:p.y,r:30})),...a.chairs.map(c=>({x:c.x,y:c.y,r:40})),...a.gym.filter(g=>g.bag).map(g=>g.bag),a.crewBag,
  {x:a.coach.x,y:a.coach.y,r:24},{x:a.clerk.x,y:a.clerk.y,r:24},...a.students.map(s=>{const d=a.desks[s.d];return{x:d.x+d.w/2,y:d.y+d.h+R+8,r:22}})];
 // fixed random detail, made once: plank seams, rubber speckles
 let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 a.planks=[];for(let x0=40;x0<1100;x0+=36){let y0=40-rn()*200;while(y0<1060){const l=160+rn()*260;a.planks.push({x:x0,y:y0,l,c:rn()});y0+=l}}
 a.speck=[];for(let i=0;i<900;i++)a.speck.push({x:1724+rn()*1036,y:40+rn()*1520,c:rn()})}
function acBlocked(a,b,r=R){const p=AC,wl=p.wall;
 if(a<wl+r||a>p.w-wl-r||b<wl+r)return true;
 if(b>p.h-wl-r&&!(a>p.door.l+r&&a<p.door.r-r))return true;
 if(b>p.h+60)return true;
 const rr=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 return p.solids.some(rr)||p.round.some(c=>Math.hypot(a-c.x,b-c.y)<c.r+r)}
function followAc(snap){const p=AC,tx=Math.max(0,Math.min(p.w-W,P.x-W/2)),ty=Math.max(0,Math.min(p.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
// ---------- in and out ----------
const AC_DOOR=()=>{const h=ISL.house;return{x:h.x+h.w/2,y:h.y+h.h}};
function academyDoorOutside(){const d=AC_DOOR();return Math.abs(P.x-d.x)<70&&P.y<d.y+R+16&&P.y>d.y}
function acArrive(){P.x=AC.spawn.x;P.y=AC.spawn.y;dir=-Math.PI/2;followAc(true);
 if(!save.acSeen){save.acSeen=1;writeSave();setTimeout(()=>{if(area==='academy')think('The Crime Academy. Classes on the left, the gym on the right.',3200)},500)}}
function academyOutside(){const d=AC_DOOR();P.x=d.x;P.y=d.y+R+70;dir=Math.PI/2;followIsland(true)}
function acDoorCheck(){const p=AC;if(P.y>p.h-p.wall-R-6&&P.x>p.door.l&&P.x<p.door.r)goThrough('island')}
const acPlace=()=>P.x<1100?(P.y>1075?'MOTI TAPU · CRIME ACADEMY · STUDY CORNER':'MOTI TAPU · CRIME ACADEMY · CLASSROOM'):P.x>1712?"MOTI TAPU · CRIME ACADEMY · TIGER'S GYM":'MOTI TAPU · CRIME ACADEMY';
// ---------- skills ----------
const skill=id=>!!(save.skills&&save.skills[id]);
const bigRide=c=>c&&(c.k==='bus'||c.k==='truck');   // trucks and buses: only once you have passed the course
const COURSES=[
 {id:'hijack',name:'HIJACKING: TRUCKS AND BUSES',desc:'Steal trucks and buses, and sell them to Deva. Salim will not buy them.',done:'Exam passed: I can hijack trucks and buses now.',lines:[
  ['MASTERJI','Sit, sit. Hijacking 201. Cars are for children. Today: trucks and buses. Take notes, there is an exam.'],
  ['MASTERJI','Rule one. A bus driver is paid to stop. So you stand in front of the bus, he stops, you open his door.'],
  ['MASTERJI','Rule two. A truck is heavy. Brake early, turn wide.'],
  ['MASTERJI','Rule three. Never, never try to park a truck in a gully. You will be there until Diwali.'],
  ['YOU','And then I sell it to Salim?'],
  ['MASTERJI','Salim will not touch them. Too big to strip, too easy to trace. And the syndicate locker is too small.'],
  ['MASTERJI','There is one man who buys them: Deva. Deva Transport, a truck yard in the outskirts, off Checkpoint Road.'],
  ['MASTERJI','Drive it onto his weighbridge and he pays. New paint, new plates, and it is in Gujarat by morning. I have put him on your map.'],
  ['MASTERJI','That is the lesson. Now the exam. Three right out of four and you pass.']],
  exam:[['How do you stop a bus?',['Stand in front of it. The driver is paid to stop.','Shoot the tyres from a rickshaw.','Wave a ₹500 note at it.']],
   ['Driving a truck, you should…',['Brake early and turn wide.','Brake late and turn sharp.','Keep the horn pressed and pray.']],
   ['Where must you never park a truck?',['In a gully.','At the docks.','On the highway shoulder.']],
   ['Who will buy a stolen bus off you?',['Deva, at his truck yard off Checkpoint Road.','Salim, at double the car price.','The syndicate locker.']]]},
 {id:'carry',name:'PACKING HEAT',desc:'Carry 8 more guns and explosives: a second weapon wheel.',done:'Exam passed: 8 more slots. Left and right arrows switch weapon wheels.',lines:[
  ['MASTERJI','Packing Heat. Look at you: one pistol in the pocket and the rest you leave at home. Notebooks out.'],
  ['MASTERJI','A professional carries his whole kit. Pistol in the ankle holster, the rest in the shoulder rig and the jacket lining.'],
  ['MASTERJI','Grenades go in the belt, pins taped. C4 goes in the bag. And you still walk like a tourist.'],
  ['YOU','How much more can I carry?'],
  ['MASTERJI','Eight more than before. That is a second weapon wheel: the left and right arrows switch between the two.'],
  ['MASTERJI','That is the lesson. Now the exam. Three right out of four and you pass.']],
  exam:[['Where does a professional keep a spare pistol?',['In an ankle holster.','In his tiffin box.','In his hand, all day.']],
   ['Where do the grenades go?',['In the belt, pins taped.','In the trouser pocket, pins loose.','In the bag with the C4.']],
   ['How many more weapons does this course let you carry?',['Eight.','Two.','Twenty.']],
   ['How do you switch between your two weapon wheels?',['The left and right arrows.','Jump twice.','Phone Masterji.']]]}];
const PASS=3;   // out of 4
const nearMaster=()=>area==='academy'&&!workout&&!salimCut&&P.x>AC.desk.x-50&&P.x<AC.desk.x+AC.desk.w+50&&P.y>AC.desk.y+AC.desk.h&&P.y<AC.desk.y+AC.desk.h+R+90;
let ac=null;   // the course list: {pick, msg}; during an exam also {exam:{c, q, right, order, picked, over}}
function openCourses(){pauseGame();page='courses';ac={pick:0,msg:''};held.clear()}
function closeCourses(){ac=null;page='main';resumeGame()}
// Classes are free, but you have to sit the lesson (study) and then pass the exam. Fail and you study again.
function enroll(i){const c=COURSES[i];if(!c)return;
 if(skill(c.id)){ac.msg='You have already passed this one.';return}
 if(c.id==='hijack'&&!save.hijackStarted){save.hijackStarted=1;writeSave()}   // Deva's yard goes on the map (js/deva.js)
 closeCourses();const d=AC.desks[1];P.x=d.x+d.w/2;P.y=d.y+d.h+R+8;dir=-Math.PI/2;   // take a seat in the front row
 salimCut={lines:c.lines,i:0,at:performance.now()+300,end:()=>startExam(c)}}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function startExam(c){openCourses();ac.exam={c,q:0,right:0,order:shuffle([0,1,2]),picked:-1,over:false,pick:0}}
function answer(k){const e=ac.exam;if(e.picked>=0||e.over)return;e.picked=e.order[k];if(e.picked===0)e.right++;e.at=performance.now()}
function examNext(){const e=ac.exam;
 if(e.over){closeCourses();if(e.right>=PASS){save.skills=save.skills||{};save.skills[e.c.id]=1;writeSave();think(e.c.done,4200)}
  else think('Failed. Back to the books. Masterji will teach it again.',3200);return}
 if(e.picked<0)return;e.q++;e.picked=-1;e.pick=0;e.order=shuffle([0,1,2]);if(e.q>=e.c.exam.length)e.over=true}
function examKey(k){const e=ac.exam;
 if(e.over||e.picked>=0){if(['enter',' ','e'].includes(k))examNext();return}
 if(['1','2','3'].includes(k))answer(+k-1);
 else if(['arrowdown','s'].includes(k))e.pick=(e.pick+1)%3;else if(['arrowup','w'].includes(k))e.pick=(e.pick+2)%3;
 else if(['enter',' ','e'].includes(k))answer(e.pick)}
function coursesKey(k){if(ac.exam){examKey(k);return}const n=COURSES.length;
 if(['escape','p','q','backspace'].includes(k))closeCourses();
 else if(['arrowdown','s'].includes(k))ac.pick=(ac.pick+1)%n;else if(['arrowup','w'].includes(k))ac.pick=(ac.pick+n-1)%n;
 else if(['enter',' ','e'].includes(k))enroll(ac.pick)}
const courseRowY=i=>250+i*110,optY=i=>300+i*84;
function coursesTap(px,py){
 if(ac.exam){const e=ac.exam;if(e.over||e.picked>=0){examNext();return}const i=[0,1,2].find(i=>Math.abs(py-optY(i)-26)<38&&Math.abs(px-640)<340);if(i!==undefined){e.pick=i;answer(i)}return}
 const i=COURSES.findIndex((_,i)=>Math.abs(py-courseRowY(i)-30)<50&&Math.abs(px-640)<340);if(i>=0){ac.pick=i;enroll(i)}else if(Math.abs(px-640)>360||py<150||py>courseRowY(COURSES.length)+60)closeCourses()}
function examScreen(){const e=ac.exam,c=e.c,n=c.exam.length;rect(0,0,W,H,'rgba(8,5,2,.78)');panel(640-380,120,760,520);
 label(`EXAM · ${c.name}`,640,166,22,'#d8c98f');
 if(e.over){const ok=e.right>=PASS;label(`${e.right} OUT OF ${n}`,640,300,54,ok?'#7ff0ad':'#ff8a80');
  label(ok?'PASSED':'FAILED',640,370,34,ok?'#7ff0ad':'#ff8a80');
  label(ok?'MASTERJI: "Good. Now go and use it."':`MASTERJI: "You need ${PASS}. Sit the lesson again, and this time listen."`,640,430,16,'#e8dcc0');
  label(keyOrTap('ENTER OR TAP: CONTINUE','TAP: CONTINUE'),640,600,15,'#e8dcc0');return}
 const [q,opts]=c.exam[e.q];label(`QUESTION ${e.q+1} OF ${n}`,640,200,15,'#e8dcc0');label(q,640,252,22,'#fff4d6');
 e.order.forEach((o,i)=>{const y=optY(i),on=e.picked<0&&i===e.pick,mine=e.picked===o;
  const bg=e.picked>=0?(o===0?'#2f6a44':mine?'#7a2a24':'#3a2c18'):on?'#b8903f':'#3a2c18';rect(640-340,y,680,60,bg);
  label(`${i+1}.  ${opts[o]}`,640-320,y+37,18,on?'#17120d':'#fff4d6','left')});
 label(e.picked<0?keyOrTap('1 2 3, OR ↑ ↓ AND ENTER, OR TAP','TAP THE RIGHT ANSWER'):e.picked===0?'RIGHT!  ·  '+keyOrTap('ENTER','TAP')+': NEXT':'WRONG.  ·  '+keyOrTap('ENTER','TAP')+': NEXT',640,590,15,e.picked<0?'#e8dcc0':e.picked===0?'#7ff0ad':'#ff8a80')}
function coursesScreen(){if(ac.exam){examScreen();return}rect(0,0,W,H,'rgba(8,5,2,.72)');const h=courseRowY(COURSES.length)-150+70;panel(640-360,140,720,h);
 label('THE CRIME ACADEMY',640,186,30,'#d8c98f');label('MASTERJI: "Classes are free. Passing the exam is not."',640,214,15,'#e8dcc0');
 COURSES.forEach((c,i)=>{const y=courseRowY(i),on=i===ac.pick,done=skill(c.id);rect(640-340,y-10,680,90,on?'#b8903f':'#3a2c18');
  label(c.name,640-320,y+22,21,on?'#17120d':'#fff4d6','left');label(c.desc,640-320,y+50,14,on?'#3a2810':'#e8dcc0','left');
  label(done?'PASSED ✓':'FREE',640+320,y+22,18,done?(on?'#1a4a2a':'#7ff0ad'):(on?'#17120d':'#f1d58a'),'right')});
 const f=courseRowY(COURSES.length)+20;if(ac.msg)label(ac.msg,640,f,16,'#ff8a80');label(keyOrTap('ENTER OR TAP: STUDY, THEN SIT THE EXAM   ·   ESC: LEAVE','TAP ONE: STUDY, THEN SIT THE EXAM   ·   ✕: LEAVE'),640,f+(ac.msg?26:0),15,'#e8dcc0')}
// ---------- the gym: 7 hidden fitness levels ----------
const FIT_AT=[4,9,15,22,30,39,49];   // fitness points needed for each level (a great, fresh set is worth about one)
const gymFit=()=>{const f=save.fit||(save.fit={pts:0,idle:0});f.str??=0;f.cardio??=0;f.power??=0;f.tire??={};return f};
const fitLevel=()=>FIT_AT.filter(n=>gymFit().pts>=n).length;
const maxHp=()=>100+15*fitLevel();   // up to 205 at the top
// what training buys you besides health (each stat 0..100): used by js/combat.js and js/effects.js
const strMul=()=>1+.5*(save.fit&&save.fit.str||0)/100;              // fists and melee hit up to 50% harder
const punchCool=()=>1-.3*(save.fit&&save.fit.power||0)/100;         // punches come up to 30% quicker
const cardioMul=()=>1-.35*(save.fit&&save.fit.cardio||0)/100;       // sprinting uses up to 35% less stamina
const GROUPS={chest:'CHEST',legs:'LEGS',arms:'ARMS',power:'SHOULDERS',cardio:'LUNGS'};
const tired=g=>Math.min(1,gymFit().tire[g]||0);   // 0 fresh .. 1 spent; it wears off as you rest (fitTick)
let workout=null,gymResult=null,coolerAt=-1e9;
const gymNear=()=>area==='academy'&&!workout&&!salimCut?AC.gym.find(g=>Math.hypot(P.x-g.spot.x,P.y-g.spot.y)<100):null;
const coachNear=()=>area==='academy'&&!workout&&!salimCut&&Math.hypot(P.x-AC.coach.x,P.y-AC.coach.y)<120;
const coolerNear=()=>area==='academy'&&!workout&&!salimCut&&Math.hypot(P.x-AC.coolerSpot.x,P.y-AC.coolerSpot.y)<90;
const gymBusy=()=>!!workout||bbPlaying();   // working out, or playing basketball (js/basketboard.js moves you then)
const VAL={PERFECT:1,GOOD:.75,OK:.45,MISS:0},GCOL={PERFECT:'#7ff0ad',GOOD:'#ffe7a8',OK:'#f1b26a',MISS:'#ff8a80'};
function startWorkout(g){const now=performance.now();
 workout={g,k:g.k,t0:now,last:0,reps:0,grades:[],pop:null,ph:0};P.x=g.pose.x;P.y=g.pose.y;dir=g.face;held.clear();target=null;gymResult=null;
 const w=workout;
 if(g.k==='bench'){w.n=8;newZone(w)}
 if(g.k==='squat'){w.n=8;w.state='up';w.d=0}
 if(g.k==='tread'){w.n=22;w.v=0;w.inBand=0;w.time=0}
 if(g.k==='bag'){w.n=12;w.hits=[];let at=1.4;for(let i=0;i<w.n;i++){w.hits.push({at,pos:[0,1,2][Math.floor(Math.random()*3)],done:null});at+=[.55,.7,.85,.6][Math.floor(Math.random()*4)]*(i>6?.85:1)}}
 if(g.k==='bells'){w.n=12;w.beats=[];let at=1.5;for(let i=0;i<w.n;i++){w.beats.push({at,done:null});at+=i<6?.9:.68}}
 if(!save.gymSeen){save.gymSeen=1;writeSave();think('Every machine works differently. Watch the panel at the bottom and tap E.',3600)}}
function newZone(w){w.zc=.3+Math.random()*.4;w.zw=Math.max(.1,.28-w.reps*.022);w.sp=2.2+w.reps*.32}
const benchU=w=>.5+.5*Math.sin(w.ph);
function grade(w,gd,txt){w.grades.push(gd);w.pop={txt:txt||gd,col:GCOL[gd],at:performance.now()};
 stamina=Math.max(0,stamina-(gd==='MISS'?8:5));sprintAt=performance.now();if(stamina<=0){winded=true;endSet(true)}}
// one tap of E while working out
function rep(){const w=workout,now=performance.now(),t=(now-w.t0)/1000;
 if(winded&&w.k!=='tread'){think('Need a breather.',1200);return}
 if(w.k==='bench'){if(now-w.last<450)return;w.last=now;const e=Math.abs(benchU(w)-w.zc);
  grade(w,e<.035?'PERFECT':e<w.zw/2?'GOOD':e<w.zw/2+.07?'OK':'MISS');if(!workout)return;w.reps++;if(w.reps>=w.n)endSet();else newZone(w)}
 else if(w.k==='squat'){if(w.state==='up'){w.state='down';w.d=0;w.last=now}else if(w.state==='down'){const d=w.d;
   grade(w,Math.abs(d-.7)<.03?'PERFECT':d>.6&&d<.8?'GOOD':d>.45&&d<.6?'OK':'MISS',d<.45?'TOO SHALLOW':d<.6?'HALF REP':null);if(!workout)return;
   w.state='rise';w.last=now;w.reps++}}
 else if(w.k==='tread'){if(winded)return;w.v=Math.min(1,w.v+.075);stamina=Math.max(0,stamina-.6);sprintAt=now;if(stamina<=0)winded=true}
 else{const list=w.k==='bag'?w.hits:w.beats;let best=null,be=1e9;for(const h of list)if(!h.done&&Math.abs(t-h.at)<be){be=Math.abs(t-h.at);best=h}
  if(!best||be>.3)return;   // nothing to hit just now
  best.done=be<.06?'PERFECT':be<.13?'GOOD':be<.22?'OK':'MISS';grade(w,best.done);if(!workout)return;w.reps++;w.last=now;if(w.k==='bells')w.arm=!w.arm}}
function workoutTick(dt){const w=workout;if(!w)return;const now=performance.now(),t=(now-w.t0)/1000;
 if(w.k==='bench')w.ph+=w.sp*dt;
 if(w.k==='squat'){if(w.state==='down'){w.d+=(.28+w.d*1.5)*dt;if(w.d>=1){grade(w,'MISS','TOO DEEP');if(!workout)return;w.state='rise';w.last=now;w.reps++}}
  else if(w.state==='rise'&&now-w.last>550){w.state='up';w.d=0;if(w.reps>=w.n)endSet()}}
 if(w.k==='tread'){w.time+=dt;w.v=Math.max(0,w.v-.2*dt);const b=treadBand(w.time);if(w.v>=b[0]&&w.v<=b[1])w.inBand+=dt;
  stride+=dt*(4+w.v*18);movedAt=now;if(w.time>=w.n)endSet()}
 if(w.k==='bag'||w.k==='bells'){const list=w.k==='bag'?w.hits:w.beats;for(const h of list)if(!h.done&&t>h.at+.3){h.done='MISS';grade(w,'MISS');if(!workout)return;w.reps++}
  if(list.every(h=>h.done))endSet()}}
const TREAD=[[0,.25,.45,'WARM UP'],[5,.45,.65,'JOG'],[10,.7,.9,'SPRINT'],[15,.45,.65,'JOG'],[19,.25,.45,'COOL DOWN']];
const treadBand=s=>{let b=TREAD[0];for(const p of TREAD)if(s>=p[0])b=p;return[b[1],b[2],b[3]]};
function endSet(early){const w=workout;if(!w)return;const f=gymFit(),g=w.g;
 const q=w.k==='tread'?w.inBand/Math.max(1,w.n):w.grades.reduce((s,x)=>s+VAL[x],0)/w.n;   // unplayed reps count as nothing
 const fresh=1-.75*tired(g.grp),was=fitLevel(),gain=q<.15?0:q*1.25*fresh;
 f.pts+=gain;f.idle=0;f[g.stat]=Math.min(100,f[g.stat]+q*fresh*7);f.tire[g.grp]=Math.min(1,tired(g.grp)+.45);writeSave();
 const lab=q>=.9?'PERFECT SET':q>=.7?'GREAT SET':q>=.45?'GOOD SET':q>=.2?'SLOPPY SET':'WASTED SET';
 gymResult={lab,q,fresh,grp:g.grp,early,at:performance.now()};
 workout=null;P.x=g.spot.x;P.y=g.spot.y;
 const lv=fitLevel();if(lv>was)think(lv>=7?'I am in the best shape of my life.':['I feel stronger.','My shirt is getting tight. In a good way.','Look at these arms.','Tougher than yesterday.','I could take a punch from a truck.','Feeling unstoppable.'][lv-1],3000);
 else if(fresh<.5)think(`My ${GROUPS[g.grp].toLowerCase()} are done for now. Another machine.`,2600)}
function quitWorkout(){const w=workout;if(!w)return;if(w.grades.length||w.k==='tread'&&w.time>3)endSet(true);else{workout=null;P.x=w.g.spot.x;P.y=w.g.spot.y}}
// ---------- Tiger, the coach ----------
function coachTalk(){const f=gymFit(),lv=fitLevel(),L=[];
 if(!save.coachMet){save.coachMet=1;writeSave();
  L.push(['TIGER','Welcome to my gym, boss. Five machines, and every one is different. Watch the panel and tap when I tell you.'],
   ['TIGER','Bench, squats and dumbbells make you strong: your fists hit harder. The bag makes you quick. The treadmill: you run for longer.'],
   ['TIGER','Every set works one part of you. Do it twice and it gets tired, so move around. Sloppy sets count for little.'],
   ['TIGER','Train hard and you will take more beating before you go down. Skip the gym and you lose it. Water is by the wall.'])}
 else{
  L.push(['TIGER',[`Honestly, boss? Soft. Let's fix that.`,'Getting there. Keep coming.','Getting there. I can see a difference.','People will start to notice soon.','You look like you could carry a scooter.','Serious shape now. Do not get lazy.','Serious shape now. Do not get lazy.','Nothing left to teach you. Just keep coming, or you lose it.'][lv]]);
  if(f.idle>600)L.push(['TIGER','And where have you been? You have lost some of it, I can tell.']);
  const st=[['str','strength','Bench, squats, dumbbells.'],['power','speed with your hands','The heavy bag.'],['cardio','lungs','The treadmill.']].sort((a,b)=>f[a[0]]-f[b[0]])[0];
  if(f[st[0]]<95)L.push(['TIGER',`Weakest thing about you is your ${st[1]}. ${st[2]}`]);else L.push(['TIGER','Strong, quick, and you can run all day. Now just keep it.']);
  const sore=Object.keys(GROUPS).filter(g=>tired(g)>.5);if(sore.length)L.push(['TIGER',`Your ${sore.map(g=>GROUPS[g].toLowerCase()).join(' and ')} need a rest. Work something else.`])}
 salimCut={lines:L,i:0,at:performance.now()+200,end:()=>{}}}
function academyE(){if(area!=='academy')return false;
 if(workout){rep();return true}
 if(nearMaster()){openCourses();return true}
 if(coachNear()){coachTalk();return true}
 if(coolerNear()){if(performance.now()-coolerAt<4000)return true;coolerAt=performance.now();stamina=100;winded=false;think('Cold water. That is better.',1800);return true}
 const g=gymNear();if(g){startWorkout(g);return true}
 return false}
function fitTick(){const now=performance.now(),dt=paused||screen!=='game'?0:Math.min(.05,(now-(fitTick.at||now))/1000);fitTick.at=now;if(!dt)return;
 if(workout&&joy&&Math.hypot(joy.dx,joy.dy)>.5)quitWorkout();
 if(workout&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>held.has(k)))quitWorkout();   // walk off mid-set
 if(workout&&!salimCut)workoutTick(dt);
 const f=gymFit();for(const g in f.tire)f.tire[g]=Math.max(0,f.tire[g]-dt/100);   // a tired muscle group is fresh again after a couple of minutes
 if(!f.pts)return;const before=f.idle;f.idle+=dt;   // after 10 minutes away from the gym, a point slips every 4 minutes
 if(f.idle>600&&Math.floor((f.idle-600)/240)>Math.floor(Math.max(0,before-600)/240)){const was=fitLevel();f.pts=Math.max(0,f.pts-1);
  for(const s of ['str','power','cardio'])f[s]=Math.max(0,f[s]-2);writeSave();
  if(fitLevel()<was){hp=Math.min(hp,maxHp());think('Been skipping the gym. I feel weaker.',2800)}}}
// ---------- drawing ----------
function acRR(a,b,w,h,r,fill){G.beginPath();G.roundRect(a,b,w,h,r);G.fillStyle=fill;G.fill()}
function acLin(a,b,c,d,stops){const g=G.createLinearGradient(a,b,c,d);for(const [o,col] of stops)g.addColorStop(o,col);return g}
function acBox(r,top,bot,rad=8,lift=9){acRR(r.x+lift*.7,r.y+lift,r.w,r.h,rad,'rgba(0,0,0,.28)');acRR(r.x,r.y,r.w,r.h,rad,acLin(r.x,r.y,r.x,r.y+r.h,[[0,top],[1,bot]]));
 G.strokeStyle='rgba(255,255,255,.13)';G.lineWidth=2;G.beginPath();G.moveTo(r.x+rad,r.y+1.5);G.lineTo(r.x+r.w-rad,r.y+1.5);G.stroke()}
function acGlow(a,b,r,col,op='lighter'){G.save();G.globalCompositeOperation=op;const g=G.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');G.fillStyle=g;G.fillRect(a-r,b-r,r*2,r*2);G.restore()}
function acPlant(a,b,t){gd(a+5,b+7,30,'rgba(0,0,0,.3)');gd(a,b,28,'#6a4a32');gd(a,b,23,'#3a2a1e');
 for(let i=0;i<9;i++){const u=i/9*Math.PI*2+Math.sin(t*.7+i)*.05;ge(a+Math.cos(u)*22,b+Math.sin(u)*22,22,8,u,i%2?'#3f7a3a':'#4f9446')}gd(a,b,10,'#5aa84f')}
function acWeight(a,b,r,col){gd(a+2,b+3,r,'rgba(0,0,0,.35)');gd(a,b,r,col);gd(a,b,r*.62,'rgba(255,255,255,.08)');gd(a,b,r*.22,'#9aa0a6')}
function acBarbell(x0,y0,x1,y1,plate){gl([[x0,y0],[x1,y1]],'#c9ced3',8,'round');gl([[x0,y0-2],[x1,y1-2]],'rgba(255,255,255,.5)',2);
 for(const [px,py,k] of [[x0,y0,1],[x1,y1,-1]]){gr(px+k*4-6,py-30,12,60,plate);gr(px+k*18-5,py-24,10,48,plate);gr(px+k*4-6,py-30,12,4,'rgba(255,255,255,.2)')}}
function drawAcademy(t){const p=AC,wl=p.wall,now=performance.now(),w=workout;
 // ----- floors -----
 gr(0,0,1100,1075,'#8b6440');for(const k of p.planks){const c=k.c;gr(k.x,k.y,35,k.l,`rgb(${126+c*30|0},${88+c*22|0},${54+c*14|0})`);gr(k.x,k.y,1.5,k.l,'rgba(0,0,0,.25)');gr(k.x,k.y,35,2,'rgba(0,0,0,.3)')}   // classroom: teak planks
 gr(40,1075,1060,485,'#5a2226');G.strokeStyle='rgba(230,190,120,.35)';G.lineWidth=6;G.strokeRect(80,1120,980,400);G.lineWidth=2;G.strokeRect(96,1136,948,368);   // study corner: a red carpet with a gold border
 for(let i=0;i<14;i++)for(let j=0;j<6;j++)gd(140+i*66,1180+j*60,3,'rgba(230,190,120,.18)');
 for(let i=1100;i<1712;i+=100)for(let j=0;j<1600;j+=100)gr(i,j,100,100,((i-1100)/100+j/100)%2?'#e2dccf':'#d4ccbb');   // lobby: marble
 for(let i=1100;i<1712;i+=100)gr(i,0,1.5,1600,'rgba(0,0,0,.12)');for(let j=0;j<1600;j+=100)gr(1100,j,612,1.5,'rgba(0,0,0,.12)');
 G.save();G.globalAlpha=.25;gp([[1100,0],[1300,0],[1712,700],[1712,1100]],'#fff');G.restore();   // a sheen across the polish
 gr(1712,0,1088,1600,'#26292d');for(let i=1724;i<2760;i+=104)for(let j=40;j<1560;j+=104)gr(i+2,j+2,100,100,'#2d3135');for(const s of p.speck)gr(s.x,s.y,3,3,s.c<.5?'#3d4247':'#1c1f22');   // gym: rubber tiles
 // the lobby emblem: a key and a dagger crossed in a ring
 const em=p.emblem;gd(em.x,em.y,em.r,'#1f3a2a');gd(em.x,em.y,em.r-10,'#d8c98f');gd(em.x,em.y,em.r-18,'#1f3a2a');
 G.save();G.translate(em.x,em.y);G.rotate(-.7);gr(-6,-110,12,180,'#d8c98f');gp([[-14,-110],[14,-110],[0,-140]],'#d8c98f');gr(-30,60,60,10,'#d8c98f');G.rotate(1.4);gr(-6,-100,12,170,'#e8dcc0');G.strokeStyle='#e8dcc0';G.lineWidth=10;G.beginPath();G.arc(0,-112,22,0,7);G.stroke();gr(6,40,26,10,'#e8dcc0');gr(6,60,20,10,'#e8dcc0');G.restore();
 gt('CRIME ACADEMY',em.x,em.y+em.r+44,30,'rgba(31,58,42,.85)');gt('EST. MOTI TAPU',em.x,em.y+em.r+70,15,'rgba(31,58,42,.7)');
 // light from the windows across the classroom floor
 G.save();G.globalCompositeOperation='lighter';for(const wy of [200,480,760]){gp([[40,wy],[40,wy+170],[420,wy+330],[420,wy+160]],'rgba(255,225,160,.07)')}G.restore();
 // ----- classroom -----
 const bd=p.board;acBox({x:bd.x-14,y:bd.y,w:bd.w+28,h:bd.h},'#6a4a2a','#4a321c',4,6);gr(bd.x,bd.y+6,bd.w,bd.h-18,'#1f3a2a');gr(bd.x,bd.y+6,bd.w,bd.h-18,acLin(bd.x,0,bd.x+bd.w,0,[[0,'rgba(255,255,255,.04)'],[.5,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.05)']]));
 gt('HIJACKING 201 · PACKING HEAT',bd.x+170,bd.y+34,18,'rgba(240,240,230,.8)');gt('RULE 1: STAND IN FRONT. RULE 2: BRAKE EARLY.',bd.x+170,bd.y+60,12,'rgba(240,240,230,.55)');
 G.strokeStyle='rgba(240,240,230,.7)';G.lineWidth=2;G.strokeRect(bd.x+400,bd.y+18,120,40);gd(bd.x+425,bd.y+60,7,'rgba(240,240,230,.7)');gd(bd.x+495,bd.y+60,7,'rgba(240,240,230,.7)');gt('BUS',bd.x+460,bd.y+44,13,'rgba(240,240,230,.7)');   // chalk sketches
 G.beginPath();G.arc(bd.x+590,bd.y+40,24,0,7);G.stroke();for(let i=0;i<8;i++){const a=i/8*Math.PI*2;G.beginPath();G.moveTo(bd.x+590+Math.cos(a)*8,bd.y+40+Math.sin(a)*8);G.lineTo(bd.x+590+Math.cos(a)*24,bd.y+40+Math.sin(a)*24);G.stroke()}
 gr(bd.x+20,bd.y+bd.h-12,bd.w-40,8,'#5a3a22');gr(bd.x+60,bd.y+bd.h-14,26,6,'#f4f0e6');gr(bd.x+100,bd.y+bd.h-14,18,6,'#e8a8a8');gr(bd.x+bd.w-90,bd.y+bd.h-16,40,10,'#4a4a4a');   // chalk and the duster
 const d=p.desk;acBox(d,'#6b4426','#4e2f19',6,10);gr(d.x+6,d.y+6,d.w-12,d.h-12,'rgba(255,255,255,.04)');
 gr(d.x+28,d.y+22,86,60,'#efe7d6');gr(d.x+71,d.y+22,1.5,60,'rgba(0,0,0,.25)');for(let i=0;i<6;i++){gr(d.x+34,d.y+32+i*8,30,1.5,'rgba(0,0,0,.25)');gr(d.x+78,d.y+32+i*8,30,1.5,'rgba(0,0,0,.25)')}   // the register
 for(let i=0;i<4;i++)acRR(d.x+140,d.y+56-i*12,70,12,2,['#7a2a24','#2a5a7a','#5a7a3a','#7a6a2a'][i]);   // books
 gd(d.x+252,d.y+40,13,'#f4f0e6');gd(d.x+252,d.y+40,9,'#8a5a32');gl([[d.x+234,d.y+86],[d.x+300,d.y+60]],'#6a4a2a',5,'round');   // chai and the cane
 gd(d.x+285,d.y+26,16,'#2a2a2a');acGlow(d.x+285,d.y+40,90,'rgba(255,210,120,.18)');   // desk lamp
 person(p.master.x,p.master.y,Math.PI/2+Math.sin(t*.6)*.25,{shirt:'#efe9dc',hair:'#b8b8b2',v:0,ph:0},t,false);gr(p.master.x-14,p.master.y+8,28,5,'rgba(40,30,20,.6)');   // Masterji (and his spectacles)
 for(let i=0;i<p.desks.length;i++){const s=p.desks[i];acBox(s,'#8a6038','#6a4426',5,7);gr(s.x+20,s.y+14,60,40,i%2?'#e8e0d0':'#d8e4ec');gr(s.x+50,s.y+14,1,40,'rgba(0,0,0,.25)');gl([[s.x+120,s.y+30],[s.x+160,s.y+22]],'#e0a030',3,'round');   // notebook and pencil
  gd(s.x+s.w/2+3,s.y+s.h+34,24,'rgba(0,0,0,.25)');gd(s.x+s.w/2,s.y+s.h+30,22,'#4a3020');gd(s.x+s.w/2,s.y+s.h+30,16,'#5e3e28')}   // stool
 for(const st of p.students){const s=p.desks[st.d];person(s.x+s.w/2,s.y+s.h+R+8,-Math.PI/2+Math.sin(t*.4+st.d)*.15,{shirt:st.shirt,hair:st.hair,v:0,ph:0},t,false)}
 const gb=p.globe;gd(gb.x+5,gb.y+7,gb.r,'rgba(0,0,0,.3)');gd(gb.x,gb.y,gb.r,'#2a6fb0');G.save();G.beginPath();G.arc(gb.x,gb.y,gb.r,0,7);G.clip();const sp=(t*8)%80;for(const ox of [-60,20,100])ge(gb.x+ox-sp+20,gb.y-6,16,12,.3,'#4f9446');G.restore();gd(gb.x-10,gb.y-12,8,'rgba(255,255,255,.25)');
 for(const [fx,fy] of [[400,640],[820,640]]){G.save();G.translate(fx,fy);G.rotate(t*5);G.globalAlpha=.13;for(let i=0;i<3;i++){G.rotate(Math.PI*2/3);ge(0,-70,14,64,0,'#000')}G.restore();gd(fx,fy,12,'rgba(0,0,0,.15)')}   // the ceiling fans' shadows
 // ----- study corner -----
 for(const s of p.shelves){acBox(s,'#5a3a22','#3e2614',3,6);const v=s.h>s.w;for(let i=0;i<(v?s.h:s.w)-20;i+=14){const c=['#7a2a24','#2a5a7a','#5a7a3a','#7a6a2a','#4a3a6a','#a87a3a'][(i/14|0)%6];if(v)gr(s.x+8,s.y+10+i,s.w-16-((i*7)%12),11,c);else gr(s.x+10+i,s.y+8,11,s.h-16-((i*7)%12),c)}}
 const tb=p.table;acBox(tb,'#7a5434','#5a3a22',10,9);for(const [cx,cy] of [[tb.x+70,tb.y-26],[tb.x+250,tb.y-26],[tb.x+70,tb.y+tb.h+26],[tb.x+250,tb.y+tb.h+26]]){gd(cx+3,cy+4,22,'rgba(0,0,0,.25)');acRR(cx-22,cy-20,44,40,8,'#4a3020')}
 gr(tb.x+40,tb.y+30,70,50,'#efe7d6');gr(tb.x+180,tb.y+40,90,56,'#d8e4ec');gd(tb.x+150,tb.y+65,14,'#2a2a2a');acGlow(tb.x+150,tb.y+65,160,'rgba(255,200,110,.2)');   // open books, the reading lamp
 for(const c of p.chairs){gd(c.x+6,c.y+8,40,'rgba(0,0,0,.3)');gd(c.x,c.y,40,'#6a2a2a');gd(c.x,c.y+6,28,'#7e3434');ge(c.x,c.y-26,36,14,0,'#5a2222')}
 gt('STUDY CORNER',560,1475,30,'rgba(230,190,120,.35)');
 // ----- lobby -----
 const tr=p.trophy;acBox(tr,'#4a321c','#3a2614',4,6);gr(tr.x+8,tr.y+6,tr.w-16,tr.h-14,'rgba(170,210,230,.25)');
 for(let i=0;i<7;i++){const cx=tr.x+40+i*66;gd(cx,tr.y+24,11,i%3?'#d8b84a':'#c9ccd0');gr(cx-4,tr.y+30,8,10,'#8a6a2a')}
 const ct=p.counter;person(p.clerk.x,p.clerk.y,Math.PI/2,{shirt:'#5a5a5a',hair:'#17110d',v:0,ph:0},t,false);   // Shankar on the desk
 acBox(ct,'#2a4a3a','#1a3226',8,10);gr(ct.x,ct.y,ct.w,14,'#d8c98f');gr(ct.x+30,ct.y+22,60,36,'#1a1a1a');gr(ct.x+34,ct.y+26,52,26,'#3a7a9a');gd(ct.x+260,ct.y+40,10,'#c9a35a');gt('RECEPTION',ct.x+ct.w/2,ct.y+60,16,'rgba(216,201,143,.8)');
 for(const b of p.benches){acBox(b,'#7a5434','#5a3a22',6,7);for(let i=1;i<4;i++)gr(b.x+4,b.y+i*b.h/4,b.w-8,2,'rgba(0,0,0,.25)')}
 for(const pl of p.plants)acPlant(pl.x,pl.y,t);
 // ----- the gym -----
 gr(1724,40,1036,22,acLin(0,40,0,62,[[0,'#cfe6ee'],[1,'#8aa8b4']]));G.save();G.globalAlpha=.35;for(let i=1760;i<2760;i+=180)gp([[i,40],[i+40,40],[i+12,62],[i-28,62]],'#fff');G.restore();   // the mirror wall
 gt("TIGER'S GYM",2240,1110,70,'rgba(255,244,214,.06)');
 // bench press
 const bs=p.gym[0].solid[0];acRR(bs.x+6,bs.y+10,bs.w,bs.h,12,'rgba(0,0,0,.3)');acRR(bs.x+20,bs.y+30,40,bs.h-30,4,'#1c1d20');acRR(bs.x+8,bs.y+40,bs.w-16,bs.h-70,14,acLin(bs.x,0,bs.x+bs.w,0,[[0,'#6a1e28'],[.5,'#a8303e'],[1,'#6a1e28']]));
 for(const ux of [bs.x-46,bs.x+bs.w+34]){acRR(ux,bs.y+20,12,40,3,'#3a3d42');gr(ux,bs.y+20,12,4,'#6a6d72')}
 // squat rack
 const sq=p.gym[1];acRR(1960,90,280,270,6,'#3a2a1e');for(let i=0;i<5;i++)gr(1968,98+i*52,264,48,i%2?'#4a3626':'#503a28');   // the wooden platform
 for(const s of sq.solid){acRR(s.x+3,s.y+4,s.w,s.h,3,'rgba(0,0,0,.4)');acRR(s.x,s.y,s.w,s.h,3,acLin(s.x,0,s.x+s.w,0,[[0,'#5a5e64'],[.5,'#9aa0a6'],[1,'#5a5e64']]))}
 gl([[1991,121],[2209,121]],'#5a5e64',6);gl([[1991,329],[2209,329]],'#5a5e64',6);
 // dumbbell rack
 const dr=p.gym[2].solid[0];acBox(dr,'#2a2c30','#1c1d20',6,8);for(let i=0;i<8;i++){const yy=dr.y+34+i*54,sz=10+i*1.6;gr(dr.x+20,yy-3,dr.w-40,6,'#9aa0a6');gd(dr.x+20,yy,sz,'#1a1b1e');gd(dr.x+dr.w-20,yy,sz,'#1a1b1e');gd(dr.x+20,yy,sz*.5,'#3a3d42');gd(dr.x+dr.w-20,yy,sz*.5,'#3a3d42')}
 gt('KG',dr.x+dr.w/2,dr.y+dr.h+30,16,'rgba(255,244,214,.3)');
 // plate tree and a rack of barbells by the squat rack
 for(const [cx,cy] of [[2310,180]]){gd(cx+4,cy+6,40,'rgba(0,0,0,.3)');for(const [ox,oy,r,c] of [[-22,-22,20,'#a8303e'],[22,-22,20,'#2a5a9a'],[-22,22,17,'#d8b84a'],[22,22,17,'#3a8a4a']])acWeight(cx+ox,cy+oy,r,c);gd(cx,cy,6,'#9aa0a6')}
 // heavy bags
 const drawBag=(q,sw,hitK)=>{const bx=q.x+sw,byy=q.y;gd(q.x,q.y-6,q.r+16,'rgba(0,0,0,.2)');gl([[q.x,q.y],[bx,byy]],'#777',4);
  gd(bx+6,byy+8,q.r,'rgba(0,0,0,.35)');gd(bx,byy,q.r,acLin(bx-q.r,0,bx+q.r,0,[[0,'#5a1a14'],[.45,'#b0402e'],[1,'#5a1a14']]));gd(bx,byy,q.r-16,'rgba(0,0,0,.12)');
  G.strokeStyle='rgba(0,0,0,.35)';G.lineWidth=3;G.beginPath();G.arc(bx,byy,q.r-8,0,7);G.stroke();gd(bx-14,byy-16,9,'rgba(255,255,255,.18)');if(hitK>0)gd(bx,byy+q.r-10,10*hitK,'rgba(255,240,200,.6)')};
 const bg=p.gym[3],bgw=w&&w.g===bg,lastHit=bgw&&w.pop?Math.max(0,1-(now-w.pop.at)/300):0;drawBag(bg.bag,bgw?Math.sin(now/70)*10*lastHit:0,lastHit);
 const cb=p.crewBag,ph=(t*1.6)%1;drawBag(cb,Math.sin(t*9)*6*Math.max(0,1-ph*3),Math.max(0,1-ph*4));person(cb.x,cb.y+130,-Math.PI/2+(ph<.2?.15:0),{shirt:'#8a5a3a',hair:'#2a1a10',v:0,ph:0},t,false);   // Kaka on the other bag
 // treadmills
 const drawTread=(r,run,v)=>{acBox(r,'#1e2024','#15171a',10,10);acRR(r.x+14,r.y+60,r.w-28,r.h-80,6,'#2c2f33');
  for(let i=0;i<10;i++){const yy=r.y+60+((i*22+(run?now*.05*(.4+v):0))%(r.h-80));gr(r.x+14,yy,r.w-28,2,'#3d4146')}
  acRR(r.x+6,r.y+4,r.w-12,46,8,'#2a2c30');gr(r.x+24,r.y+14,r.w-48,18,'#0f1a14');gt(run?String(Math.round(4+v*16))+' KM/H':'READY',r.x+r.w/2,r.y+29,12,run?'#40ff70':'#2a6a3a');
  gl([[r.x+8,r.y+50],[r.x+8,r.y+120]],'#9aa0a6',5,'round');gl([[r.x+r.w-8,r.y+50],[r.x+r.w-8,r.y+120]],'#9aa0a6',5,'round')};
 for(const g of p.gym.filter(g=>g.k==='tread')){const on=w&&w.g===g;drawTread(g.solid[0],on,on?w.v:0)}
 drawTread(p.crewTread,true,.55);person(p.crewTread.x+60,p.crewTread.y+150,-Math.PI/2,{shirt:'#4f7a3f',hair:'#120c08',v:60,ph:0},t*2.2,true);   // Pappu, running
 // rower with Ballu, push-ups on the mats with Raju
 const ro=p.rower;acBox(ro,'#2a2c30','#1c1d20',18,8);gd(ro.x+30,ro.y+ro.h/2,26,'#3a3d42');gd(ro.x+30,ro.y+ro.h/2,18,'#5a5e64');gr(ro.x+60,ro.y+ro.h/2-4,ro.w-80,8,'#9aa0a6');
 const rp=(Math.sin(t*2.6)+1)/2;person(ro.x+120+rp*110,ro.y+ro.h/2,Math.PI,{shirt:'#7a6a3a',hair:'#17110d',v:0,ph:0},t,false);gl([[ro.x+60,ro.y+ro.h/2],[ro.x+100+rp*110,ro.y+ro.h/2]],'#3a3a3a',3);
 const mt=p.mats;acRR(mt.x,mt.y,mt.w,mt.h,8,'#2a4a6a');acRR(mt.x+6,mt.y+6,mt.w-12,mt.h-12,6,'#2f5577');
 const pu=(Math.sin(t*3.2)+1)/2;G.save();G.translate(mt.x+mt.w/2,mt.y+mt.h/2);G.scale(1-.08*pu,1-.08*pu);G.translate(-(mt.x+mt.w/2),-(mt.y+mt.h/2));person(mt.x+mt.w/2,mt.y+mt.h/2,Math.PI,{shirt:'#8a3a3a',hair:'#17110d',v:0,ph:0},t,false);G.restore();
 // lockers, the cooler, the whiteboard, Tiger
 const lk=p.lockers;for(let i=0;i<5;i++){acBox({x:lk.x+i*40,y:lk.y,w:38,h:lk.h},'#4a6a8a','#3a5470',2,4);gr(lk.x+i*40+6,lk.y+10,26,2,'rgba(0,0,0,.4)');gr(lk.x+i*40+6,lk.y+16,26,2,'rgba(0,0,0,.4)');gd(lk.x+i*40+30,lk.y+36,3,'#c9ccd0')}
 const co=p.cooler;acBox(co,'#e8ecee','#b8bcc0',8,8);gd(co.x+co.w/2,co.y+co.h/2,20,'rgba(120,190,230,.85)');gd(co.x+co.w/2-6,co.y+co.h/2-6,6,'rgba(255,255,255,.6)');
 const wb=p.whiteboard;acBox({x:wb.x,y:wb.y-34,w:wb.w,h:wb.h+34},'#f4f4f0','#d8d8d4',3,5);gt('TODAY: LEGS · CHEST · LUNGS',wb.x+wb.w/2,wb.y-8,13,'#2a5a9a');gt('NO EXCUSES',wb.x+wb.w/2,wb.y+14,13,'#a8303e');
 const tg=p.coach;person(tg.x,tg.y,-Math.PI/2+Math.sin(t*.5)*.6,{shirt:'#6a4c93',hair:'#17110d',v:0,ph:0},t,false);gl([[tg.x-8,tg.y-26],[tg.x+8,tg.y-26]],'#d8d8d8',2);   // Tiger and his whistle
 // ----- walls -----
 const wall='#e8dcc0',wallD='#cbbd9c';
 for(const r of p.walls)if(r.glass){gr(r.x,r.y,r.w,r.h,'rgba(170,210,230,.35)');gr(r.x,r.y,4,r.h,'#9aa0a6');gr(r.x+r.w-4,r.y,4,r.h,'#9aa0a6')}else{gr(r.x+6,r.y+8,r.w,r.h,'rgba(0,0,0,.25)');gr(r.x,r.y,r.w,r.h,wall);gr(r.x,r.y,r.w,4,'#fff6e0');gr(r.x,r.y+r.h-5,r.w,5,wallD)}
 gr(0,0,p.w,wl,wall);gr(0,0,wl,p.h,wall);gr(p.w-wl,0,wl,p.h,wall);gr(0,p.h-wl,p.door.l,wl,wall);gr(p.door.r,p.h-wl,p.w-p.door.r,wl,wall);
 gr(wl,wl,p.w-wl*2,14,acLin(0,wl,0,wl+14,[[0,'rgba(0,0,0,.25)'],[1,'rgba(0,0,0,0)']]));gr(wl,wl,14,p.h-wl*2,acLin(wl,0,wl+14,0,[[0,'rgba(0,0,0,.2)'],[1,'rgba(0,0,0,0)']]));
 for(const wy of [200,480,760]){gr(0,wy,wl,170,'#9ccbe0');gr(0,wy,wl,170,acLin(0,wy,0,wy+170,[[0,'rgba(255,255,255,.4)'],[1,'rgba(255,255,255,0)']]));gr(0,wy+82,wl,6,wall)}   // windows
 gr(p.door.l,p.h-wl,p.door.r-p.door.l,wl,'rgba(255,230,170,.35)');gr(p.door.l-8,p.h-wl,8,wl,'#8a6a4a');gr(p.door.r,p.h-wl,8,wl,'#8a6a4a');
 // posters on the partition
 for(const [px,py,tx,c] of [[1104,140,'NO\nSNITCH\nING','#a8303e'],[1104,420,'MIND\nTHE\nCCTV','#2a5a9a']]){acRR(px,py,22,140,2,c);G.save();G.translate(px+11,py+70);G.rotate(Math.PI/2);gt(tx.replace(/\n/g,' '),0,5,12,'#fff4d6');G.restore()}
 // ----- ceiling lights -----
 for(const [lx,ly] of [[300,340],[800,340],[300,820],[800,820],[1415,400],[1415,1100],[2000,300],[2500,300],[2000,900],[2500,900],[2200,1350],[560,1300]])acGlow(lx,ly,300,'rgba(255,236,190,.075)');
 // ----- prompts -----
 if(!paused&&!salimCut&&!workout){const g=gymNear();
  if(nearMaster())gt(`${K('E')}: COURSES`,d.x+d.w/2,d.y+d.h+70,26,'#7ff0ad');
  else if(coachNear())gt(`${K('E')}: TALK TO TIGER`,tg.x-60,tg.y-70,24,'#7ff0ad');
  else if(coolerNear())gt(`${K('E')}: DRINK WATER`,co.x-30,co.y-24,22,'#7ff0ad');
  else if(g){const td=tired(g.grp);gt(`${K('E')}: ${g.name}`,g.spot.x,g.spot.y+70,24,'#7ff0ad');if(td>.4)gt(`${GROUPS[g.grp]} TIRED`,g.spot.x,g.spot.y+96,15,'#ff8a80')}}}
// the barbell and dumbbells in your hands are drawn over you
function drawGear(t){const w=workout;if(!w)return;const now=performance.now(),a=room().x+P.x,b=room().y+P.y;G=x;
 if(w.k==='bench'){const k=w.last?Math.sin(Math.min(1,(now-w.last)/450)*Math.PI):0;acBarbell(a-110,b-8-k*26,a+110,b-8-k*26,'#2a2c30')}
 if(w.k==='squat'){const d=w.state==='down'?w.d:w.state==='rise'?Math.max(0,1-(now-w.last)/550)*.7:0;x.save();x.translate(a,b);const s=1-.16*d;x.scale(s,s);x.translate(-a,-b);acBarbell(a-120,b+6,a+120,b+6,'#a8303e');x.restore()}
 if(w.k==='bells'){const k=w.last?Math.max(0,1-(now-w.last)/380):0;for(const sd of [-1,1]){const up=(w.arm?sd>0:sd<0)?k:0;const hx=a+10+up*22,hy=b+sd*(30-up*6);gr(hx-4,hy-14,8,28,'#9aa0a6');gd(hx,hy-14,9,'#1a1b1e');gd(hx,hy+14,9,'#1a1b1e')}}
 G=null}
function academyHud(){const w=workout;
 if(gymResult&&!w){const r=gymResult,age=(performance.now()-r.at)/1000;if(age>3.2)gymResult=null;else{x.save();x.globalAlpha=Math.min(1,(3.2-age)*2);
  panel(640-200,H-190,400,110);label(r.lab,640,H-150,28,r.q>=.7?'#7ff0ad':r.q>=.45?'#ffe7a8':'#ff8a80');
  label(r.fresh<.5?`${GROUPS[r.grp]} WERE TIRED: IT COUNTED FOR LESS`:r.early?'CUT SHORT':'WELL DONE',640,H-120,14,r.fresh<.5?'#f1b26a':'#e8dcc0');
  for(let i=0;i<5;i++)rect(640-100+i*42,H-106,36,10,i<Math.round(r.q*5)?'#7ff0ad':'rgba(255,255,255,.15)');x.restore()}}
 if(!w)return;const now=performance.now(),t=(now-w.t0)/1000,L=640-300,T=H-230;panel(L,T,600,190);
 label(w.g.name,640,T+30,22,'#ffe7a8');label(winded?'OUT OF BREATH: STOP AND REST':`TAP ${K('E')}   ·   WALK AWAY TO STOP`,640,T+52,13,winded?'#ff8a80':'rgba(255,244,214,.7)');
 const tv=tired(w.g.grp);label(`${GROUPS[w.g.grp]}: ${tv<.2?'FRESH':tv<.6?'WORKED':'TIRED'}`,L+20,T+30,13,tv<.2?'#7ff0ad':tv<.6?'#ffe7a8':'#ff8a80','left');
 label(w.k==='tread'?`${Math.max(0,Math.ceil(w.n-w.time))} S`:`${w.reps} / ${w.n}`,L+580,T+30,15,'#e8dcc0','right');
 const by=T+80;
 if(w.k==='bench'){rr(L+40,by+20,520,34,8,'#2a2420');const zx=L+40+520*(w.zc-w.zw/2);rr(zx,by+20,520*w.zw,34,6,'rgba(127,240,173,.45)');rect(L+40+520*w.zc-9,by+20,18,34,'rgba(127,240,173,.9)');
  const nx=L+40+520*benchU(w);rect(nx-3,by+12,6,50,'#fff4d6');label('STOP THE NEEDLE IN THE GREEN',640,by+84,13,'#e8dcc0')}
 if(w.k==='squat'){const gx=L+60,gw=480;rr(gx,by+20,gw,30,8,'#2a2420');rect(gx+gw*.6,by+20,gw*.2,30,'rgba(127,240,173,.4)');rect(gx+gw*.67,by+20,gw*.06,30,'rgba(127,240,173,.9)');rect(gx+gw*.45,by+20,gw*.15,30,'rgba(241,178,106,.35)');rect(gx+gw*.8,by+20,gw*.2,30,'rgba(255,138,128,.3)');
  const d=w.state==='down'?w.d:w.state==='rise'?Math.max(0,.7*(1-(now-w.last)/550)):0;rect(gx+gw*d-3,by+12,6,46,'#fff4d6');
  label(w.state==='up'?'TAP TO SINK':w.state==='down'?'TAP AT PARALLEL':'DRIVE UP!',640,by+84,13,'#e8dcc0');label('DEPTH',gx-10,by+40,12,'#e8dcc0','right')}
 if(w.k==='tread'){const b=treadBand(w.time),gx=L+60,gw=480;rr(gx,by+20,gw,30,8,'#2a2420');rect(gx+gw*b[0],by+20,gw*(b[1]-b[0]),30,'rgba(127,240,173,.45)');
  const inb=w.v>=b[0]&&w.v<=b[1];rect(gx+gw*w.v-3,by+12,6,46,inb?'#7ff0ad':'#fff4d6');label(`${b[2]}  ·  KEEP THE PACE IN THE BAND`,640,by+84,13,inb?'#7ff0ad':'#e8dcc0');
  rect(gx,by+62,gw*(w.time/w.n),5,'rgba(255,231,168,.6)')}
 if(w.k==='bag'){const cx=[L+170,640,L+430];['JAB','HOOK','UPPERCUT'].forEach((s,i)=>{disc(cx[i],by+38,26,'#2a2420');x.strokeStyle='rgba(255,244,214,.35)';x.lineWidth=2;x.beginPath();x.arc(cx[i],by+38,26,0,7);x.stroke();label(s,cx[i],by+84,12,'#e8dcc0')});
  for(const h of w.hits){if(h.done)continue;const u=h.at-t;if(u>1||u<-.3)continue;const r=26+Math.max(0,u)*70;x.strokeStyle=Math.abs(u)<.1?'#7ff0ad':'#ffe7a8';x.lineWidth=4;x.beginPath();x.arc(cx[h.pos],by+38,r,0,7);x.stroke();if(Math.abs(u)<.13)disc(cx[h.pos],by+38,22,'rgba(127,240,173,.5)')}}
 if(w.k==='bells'){const nx=w.beats.find(b=>!b.done),prev=[...w.beats].reverse().find(b=>b.at<=t)||{at:0},per=nx?Math.max(.4,nx.at-prev.at):1,u=nx?Math.min(1,Math.max(0,1-(nx.at-t)/per)):0;
  const side=(w.beats.indexOf(nx)%2)?1:-1,ang=side*(1-u)*1.1-side*.0;line([[640,by+70],[640+Math.sin(ang)*60,by+70-Math.cos(ang)*60]],'#fff4d6',4);disc(640+Math.sin(ang)*60,by+70-Math.cos(ang)*60,9,nx&&Math.abs(nx.at-t)<.1?'#7ff0ad':'#ffe7a8');
  disc(640,by+70,6,'#b8903f');label('TAP WHEN THE PENDULUM HITS THE TOP',640,by+96,13,'#e8dcc0')}
 if(w.pop){const age=(now-w.pop.at)/1000;if(age<.6){x.save();x.globalAlpha=1-age/.6;label(w.pop.txt,640,T-14-age*30,26,w.pop.col);x.restore()}}}
function academyScene(t){
 walk();followAc(false);const wt=(paused||performance.now())/1000;
 base('#141210');x.save();x.translate(-camX,-camY);G=x;drawAcademy(wt);x.restore();G=null;
 drawPlayer();drawGear(wt);
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw();academyHud()}cheatsDraw();
 story(t);doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
