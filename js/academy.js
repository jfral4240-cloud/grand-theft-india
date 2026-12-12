// The Crime Academy: the big building in the middle of the syndicate compound on Moti Tapu (js/island.js). Its own area
// ('academy'): walk in through the door under the CRIME ACADEMY board. On the left, Masterji's classroom: E at his desk
// lists the courses. They are free: sit through the lesson (study), then pass the exam (3 of 4) and the skill is yours for good (save.skills):
//   HIJACKING: TRUCKS AND BUSES  you can steal them out of traffic (Salim will not buy them, the locker will not take them)
//   PACKING HEAT                 8 more guns and explosives on you: a second weapon wheel (left and right arrows switch)
// On the right, the gym: bench press, treadmill, punching bag, dumbbells. E starts a set; tap E for each rep. Every full
// set makes you a little fitter. There are 7 fitness levels, never shown: each one gives you more health (a longer health
// bar). Stay away from the gym too long and you slowly lose them again.
const AC={w:2400,h:1300,wall:40,door:{l:1100,r:1300},spawn:{x:1200,y:1200}};
{const a=AC;a.board={x:220,y:44,w:620,h:34};a.desk={x:380,y:190,w:300,h:110};a.master={x:530,y:150};
 a.desks=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)a.desks.push({x:170+i*260,y:480+j*210,w:170,h:80});
 a.divider={x:1150,y:40,w:30,h:760};
 a.gym=[{k:'bench',name:'BENCH PRESS',solid:{x:1380,y:200,w:120,h:280},spot:{x:1440,y:530},face:-Math.PI/2},
  {k:'tread',name:'TREADMILL',belt:{x:1690,y:170,w:150,h:330},spot:{x:1765,y:330},face:-Math.PI/2},
  {k:'bag',name:'PUNCHING BAG',bag:{x:2060,y:300,r:46},spot:{x:2060,y:430},face:-Math.PI/2},
  {k:'bells',name:'DUMBBELLS',solid:{x:2150,y:640,w:190,h:300},spot:{x:2070,y:790},face:0}];
 a.solids=[a.desk,...a.desks,a.divider,...a.gym.filter(g=>g.solid).map(g=>g.solid),{x:a.master.x-30,y:a.master.y-30,w:60,h:60}]}
function acBlocked(a,b,r=R){const p=AC,wl=p.wall;
 if(a<wl+r||a>p.w-wl-r||b<wl+r)return true;
 if(b>p.h-wl-r&&!(a>p.door.l+r&&a<p.door.r-r))return true;
 if(b>p.h+60)return true;
 const rr=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 return p.solids.some(rr)||p.gym.some(g=>g.bag&&Math.hypot(a-g.bag.x,b-g.bag.y)<g.bag.r+r)}
function followAc(snap){const p=AC,tx=Math.max(0,Math.min(p.w-W,P.x-W/2)),ty=Math.max(0,Math.min(p.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
// ---------- in and out ----------
const AC_DOOR=()=>{const h=ISL.house;return{x:h.x+h.w/2,y:h.y+h.h}};
function academyDoorOutside(){const d=AC_DOOR();return Math.abs(P.x-d.x)<70&&P.y<d.y+R+16&&P.y>d.y}
function acArrive(){P.x=AC.spawn.x;P.y=AC.spawn.y;dir=-Math.PI/2;followAc(true);
 if(!save.acSeen){save.acSeen=1;writeSave();setTimeout(()=>{if(area==='academy')think('The Crime Academy. Classes on the left, the gym on the right.',3200)},500)}}
function academyOutside(){const d=AC_DOOR();P.x=d.x;P.y=d.y+R+70;dir=Math.PI/2;followIsland(true)}
function acDoorCheck(){const p=AC;if(P.y>p.h-p.wall-R-6&&P.x>p.door.l&&P.x<p.door.r)goThrough('island')}
const acPlace=()=>P.y>820&&Math.abs(P.x-1200)<260?'MOTI TAPU · CRIME ACADEMY':P.x<AC.divider.x?'MOTI TAPU · CRIME ACADEMY · CLASSROOM':'MOTI TAPU · CRIME ACADEMY · GYM';
// ---------- skills ----------
const skill=id=>!!(save.skills&&save.skills[id]);
const bigRide=c=>c&&(c.k==='bus'||c.k==='truck');   // trucks and buses: only once you have passed the course
const COURSES=[
 {id:'hijack',name:'HIJACKING: TRUCKS AND BUSES',desc:'Steal trucks and buses. Salim will not buy them.',done:'Exam passed: I can hijack trucks and buses now.',lines:[
  ['MASTERJI','Sit, sit. Hijacking 201. Cars are for children. Today: trucks and buses. Take notes, there is an exam.'],
  ['MASTERJI','Rule one. A bus driver is paid to stop. So you stand in front of the bus, he stops, you open his door.'],
  ['MASTERJI','Rule two. A truck is heavy. Brake early, turn wide.'],
  ['MASTERJI','Rule three. Never, never try to park a truck in a gully. You will be there until Diwali.'],
  ['YOU','And then I sell it to Salim?'],
  ['MASTERJI','Salim will not touch them. Too big to strip, too easy to trace. And the locker is too small. Nobody buys them.'],
  ['MASTERJI','That is the lesson. Now the exam. Three right out of four and you pass.']],
  exam:[['How do you stop a bus?',['Stand in front of it. The driver is paid to stop.','Shoot the tyres from a rickshaw.','Wave a ₹500 note at it.']],
   ['Driving a truck, you should…',['Brake early and turn wide.','Brake late and turn sharp.','Keep the horn pressed and pray.']],
   ['Where must you never park a truck?',['In a gully.','At the docks.','On the highway shoulder.']],
   ['Who will buy a stolen bus off you?',['Nobody. Salim will not touch it.','Salim, at double the car price.','The syndicate locker.']]]},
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
  label('ENTER OR TAP: CONTINUE',640,600,15,'#e8dcc0');return}
 const [q,opts]=c.exam[e.q];label(`QUESTION ${e.q+1} OF ${n}`,640,200,15,'#e8dcc0');label(q,640,252,22,'#fff4d6');
 e.order.forEach((o,i)=>{const y=optY(i),on=e.picked<0&&i===e.pick,mine=e.picked===o;
  const bg=e.picked>=0?(o===0?'#2f6a44':mine?'#7a2a24':'#3a2c18'):on?'#b8903f':'#3a2c18';rect(640-340,y,680,60,bg);
  label(`${i+1}.  ${opts[o]}`,640-320,y+37,18,on?'#17120d':'#fff4d6','left')});
 label(e.picked<0?'1 2 3, OR ↑ ↓ AND ENTER, OR TAP':e.picked===0?'RIGHT!  ·  ENTER: NEXT':'WRONG.  ·  ENTER: NEXT',640,590,15,e.picked<0?'#e8dcc0':e.picked===0?'#7ff0ad':'#ff8a80')}
function coursesScreen(){if(ac.exam){examScreen();return}rect(0,0,W,H,'rgba(8,5,2,.72)');const h=courseRowY(COURSES.length)-150+70;panel(640-360,140,720,h);
 label('THE CRIME ACADEMY',640,186,30,'#d8c98f');label('MASTERJI: "Classes are free. Passing the exam is not."',640,214,15,'#e8dcc0');
 COURSES.forEach((c,i)=>{const y=courseRowY(i),on=i===ac.pick,done=skill(c.id);rect(640-340,y-10,680,90,on?'#b8903f':'#3a2c18');
  label(c.name,640-320,y+22,21,on?'#17120d':'#fff4d6','left');label(c.desc,640-320,y+50,14,on?'#3a2810':'#e8dcc0','left');
  label(done?'PASSED ✓':'FREE',640+320,y+22,18,done?(on?'#1a4a2a':'#7ff0ad'):(on?'#17120d':'#f1d58a'),'right')});
 const f=courseRowY(COURSES.length)+20;if(ac.msg)label(ac.msg,640,f,16,'#ff8a80');label('ENTER OR TAP: STUDY, THEN SIT THE EXAM   ·   ESC: LEAVE',640,f+(ac.msg?26:0),15,'#e8dcc0')}
// ---------- the gym: 7 hidden fitness levels ----------
const FIT_AT=[4,9,15,22,30,39,49];   // full sets needed for each level
const gymFit=()=>save.fit||(save.fit={pts:0,idle:0});
const fitLevel=()=>FIT_AT.filter(n=>gymFit().pts>=n).length;
const maxHp=()=>100+15*fitLevel();   // up to 205 at the top
const REPS=12;
let workout=null;   // {g: the machine, reps, last}
const gymNear=()=>area==='academy'&&!workout&&!salimCut?AC.gym.find(g=>Math.hypot(P.x-g.spot.x,P.y-g.spot.y)<110):null;
const gymBusy=()=>!!workout;
function startWorkout(g){workout={g,reps:0,last:0};P.x=g.spot.x;P.y=g.spot.y;dir=g.face;held.clear();target=null;
 if(!save.gymSeen){save.gymSeen=1;writeSave();think('Tap E for each rep. Work out and I get tougher. Skip the gym and I go soft again.',3600)}}
function rep(){const w=workout,now=performance.now();if(now-w.last<170)return;   // no machine-gunning the key
 if(winded){think('Need a breather.',1200);return}
 w.last=now;w.reps++;stamina=Math.max(0,stamina-5.5);sprintAt=now;if(stamina<=0)winded=true;
 if(w.reps>=REPS){const was=fitLevel();gymFit().pts++;gymFit().idle=0;writeSave();const lv=fitLevel();workout=null;
  think(lv>was?(lv>=7?'I am in the best shape of my life.':['I feel stronger.','My shirt is getting tight. In a good way.','Look at these arms.','Tougher than yesterday.','I could take a punch from a truck.','Feeling unstoppable.'][lv-1]):'Good set.',2600)}}
function academyE(){if(area!=='academy')return false;
 if(workout){rep();return true}
 if(nearMaster()){openCourses();return true}
 const g=gymNear();if(g){startWorkout(g);return true}
 return false}
function fitTick(){const now=performance.now(),dt=paused||screen!=='game'?0:Math.min(.05,(now-(fitTick.at||now))/1000);fitTick.at=now;if(!dt)return;
 if(workout&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>held.has(k)))workout=null;   // walk off mid-set
 const f=gymFit();if(!f.pts)return;const before=f.idle;f.idle+=dt;   // after 10 minutes away from the gym, a point slips every 4 minutes
 if(f.idle>600&&Math.floor((f.idle-600)/240)>Math.floor(Math.max(0,before-600)/240)){const was=fitLevel();f.pts--;writeSave();
  if(fitLevel()<was){hp=Math.min(hp,maxHp());think('Been skipping the gym. I feel weaker.',2800)}}}
// ---------- drawing ----------
function drawAcademy(t){const p=AC,wl=p.wall,now=performance.now();
 gr(0,0,p.divider.x,p.h,'#8a7a62');for(let y=0;y<p.h;y+=60)gr(0,y,p.divider.x,2,'rgba(0,0,0,.12)');   // classroom: stone floor
 gr(p.divider.x,0,p.w-p.divider.x,p.h,'#2f3236');for(let x0=p.divider.x;x0<p.w;x0+=120)for(let y0=0;y0<p.h;y0+=120)gr(x0+2,y0+2,116,116,(x0/120+y0/120)%2?'#34383c':'#2c2f33');   // gym: rubber mats
 gt('CLASSROOM',575,1000,44,'rgba(255,244,214,.12)');gt('GYM',1780,1000,60,'rgba(255,244,214,.1)');
 const bd=p.board;gr(bd.x,bd.y,bd.w,bd.h+40,'#1f3a2a');gt('HIJACKING 201 · PACKING HEAT',bd.x+bd.w/2,bd.y+44,22,'rgba(240,240,230,.75)');   // the blackboard
 const d=p.desk;gr(d.x+10,d.y+12,d.w,d.h,'rgba(0,0,0,.25)');gr(d.x,d.y,d.w,d.h,'#5a3a22');gr(d.x+30,d.y+20,80,60,'#e8e0d0');gr(d.x+200,d.y+30,60,40,'#2a6fb0');   // Masterji's desk
 person(p.master.x,p.master.y,Math.PI/2,{shirt:'#efe9dc',hair:'#9a9a96',v:0,ph:0},t,false);
 for(const s of p.desks){gr(s.x+6,s.y+8,s.w,s.h,'rgba(0,0,0,.2)');gr(s.x,s.y,s.w,s.h,'#7a5434');gr(s.x+50,s.y+s.h+10,70,40,'#4a3020')}
 const dv=p.divider;gr(dv.x,dv.y,dv.w,dv.h,'#e8dcc0');
 for(const g of p.gym){const w=workout&&workout.g===g,k=w?Math.max(0,1-(now-workout.last)/260):0;   // the machines, moving while you use them
  if(g.k==='bench'){const s=g.solid;gr(s.x,s.y,s.w,s.h,'#1e1f22');gr(s.x+20,s.y+20,s.w-40,s.h-60,'#8a2f3a');const by=s.y+s.h+10-(w?40*k:0);gl([[s.x-80,by],[s.x+s.w+80,by]],'#b8bcc0',10);for(const bx of [s.x-70,s.x+s.w+70])gr(bx-12,by-40,24,80,'#2a2a2a')}
  if(g.k==='tread'){const b=g.belt;gr(b.x-14,b.y,b.w+28,b.h,'#1e1f22');gr(b.x,b.y+20,b.w,b.h-40,'#3a3d40');for(let i=0;i<8;i++){const yy=b.y+20+((i*40+(w?now/4:0))%(b.h-40));gr(b.x,yy,b.w,4,'#55595d')}gr(b.x,b.y-30,b.w,30,'#2a2a2a');gd(b.x+b.w/2,b.y-15,8,w?'#40ff70':'#1a5a2a')}
  if(g.k==='bag'){const q=g.bag,sw=w?Math.sin(now/90)*14*k:0;gl([[q.x,q.y-140],[q.x+sw,q.y]],'#555',4);gd(q.x+sw,q.y,q.r,'#8a2f22');gd(q.x+sw,q.y,q.r-14,'#a8402f')}
  if(g.k==='bells'){const s=g.solid;gr(s.x,s.y,s.w,s.h,'#2a2a2a');for(let i=0;i<5;i++){const yy=s.y+30+i*55;gl([[s.x+30,yy],[s.x+s.w-30,yy]],'#888',8);gd(s.x+30,yy,16,'#1e1f22');gd(s.x+s.w-30,yy,16,'#1e1f22')}}}
 if(workout&&workout.g.k==='bells'){const k=Math.max(0,1-(now-workout.last)/260),o=20+30*k;for(const sd of [-1,1])gd(P.x+o*.6,P.y+sd*(24+o*.2),12,'#1e1f22')}   // curling them
 gr(0,0,p.w,wl,'#e8dcc0');gr(0,0,wl,p.h,'#e8dcc0');gr(p.w-wl,0,wl,p.h,'#e8dcc0');gr(0,p.h-wl,p.door.l,wl,'#e8dcc0');gr(p.door.r,p.h-wl,p.w-p.door.r,wl,'#e8dcc0');
 gr(1300,44,1000,16,'rgba(200,230,240,.5)');   // the gym's mirror wall
 gr(p.door.l,p.h-wl+10,p.door.r-p.door.l,wl-10,'rgba(255,230,170,.35)');
 if(!paused&&!salimCut){const m=nearMaster(),g=gymNear();if(m)gt(`${K('E')}: COURSES`,d.x+d.w/2,d.y+d.h+70,26,'#7ff0ad');else if(g)gt(`${K('E')}: ${g.name}`,g.spot.x,g.spot.y+90,24,'#7ff0ad')}}
function workoutHud(){if(!workout)return;const w=workout,bw=360,a=640-bw/2,y=H-120;panel(a-10,y-40,bw+20,96);
 label(w.g.name+(winded?' · CATCH YOUR BREATH':' · TAP '+K('E')),640,y-12,17,winded?'#ff8a80':'#ffe7a8');
 for(let i=0;i<REPS;i++)rect(a+i*(bw/REPS)+2,y+4,bw/REPS-4,18,i<w.reps?'#7ff0ad':'rgba(255,255,255,.15)');
 label('WALK AWAY TO STOP',640,y+44,12,'rgba(255,244,214,.6)')}
function academyScene(t){
 walk();followAc(false);const wt=(paused||performance.now())/1000;
 base('#141210');x.save();x.translate(-camX,-camY);G=x;drawAcademy(wt);x.restore();G=null;
 drawPlayer();
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw();workoutHud()}cheatsDraw();
 story(t);doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
