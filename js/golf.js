// ---------- golf at the Appa Golf Course (south-west Appa Heights; js/mainland.js lays the course out, drawGolf paints it) ----------
// E at the clubhouse door: ₹500 for a round of three holes (par 4, par 5, par 4, par 13). Walk up to your ball and press E to address it:
//   A/D or ←/→ turns the aim (Shift: finer), or click/tap where you want it to go; W/S or ↑/↓ (or 1-5) picks a club:
//   DRIVER 205 m, 5 IRON 155 m, 9 IRON 105 m, WEDGE 56 m, PUTTER. The best club for the distance is picked for you.
//   E (or Space, or a tap on the meter) swings, the classic three presses: start the backswing, stop it at the power you want,
//   then stop the needle on its way back in the green sweet spot. Early is a hook (it curls left), late a slice (right).
//   Past 100% is an overswing: a little further, a lot wilder. Putting is two presses: start, then stop at the power.
//   The arrows on the green show which way it slopes; a putt that is too fast lips out. X steps away from the ball.
// The ball flies with the wind (it changes every hole) and spin, and plays off whatever it lands on: fairway, rough (shots out of
// it go shorter and wilder), bunker (it stops dead; a wedge gets you out), the green (it rolls a long way), the pond (one stroke
// penalty, drop behind it) or out of bounds past the hedge (one stroke penalty, play again from where you were).
// Trees knock it down, their trunks, the viaduct's pillars and the clubhouse bounce it back. The camera follows it (E skips).
// The panel top right has the hole map with the shot's landing spot, the wind, your lie and the scorecard. Ten shots and you pick up.
// Golf is exercise: every hole you finish, and every 300 m you walk on a round, adds to the gym's fitness (js/academy.js):
// more health, a stronger swing of the fists, more puff. Leaving the course, a car ride away or the police end the round.
const GOLF_FEE=500,GPX=10,GGRAV=1040,KMH=2.78;   // 10 world px to a metre; wind in km/h, times KMH is px/s
const CLUBS=[{id:'driver',name:'DRIVER',carry:2050,T:2,keep:.5,len:40,head:'wood'},{id:'iron5',name:'5 IRON',carry:1550,T:2.1,keep:.45,len:38,head:'iron'},
 {id:'iron9',name:'9 IRON',carry:1050,T:2.3,keep:.36,len:38,head:'iron'},{id:'wedge',name:'WEDGE',carry:560,T:2.4,keep:.2,len:38,head:'wedge'},
 {id:'putter',name:'PUTTER',carry:900,putt:1,len:37,head:'putter'}];
const LIEF={tee:[1,1,1,1,1],fairway:[.92,1,1,1,1],rough:[.6,.78,.85,.9,1],bunker:[.3,.45,.6,.85,1],green:[.9,.9,.9,.9,1]};   // how far each club goes from each lie
const LIE_NAME={tee:'TEE',fairway:'FAIRWAY',rough:'ROUGH',bunker:'BUNKER',green:'GREEN',water:'WATER',ob:'OUT OF BOUNDS'};
const LIE_COL={tee:'#a6d476',fairway:'#a6d476',rough:'#d8c070',bunker:'#ead9a6',green:'#7ff0ad',water:'#5fb0e8',ob:'#ff8a80'};
const ROLL={tee:[600,.22],fairway:[600,.22],rough:[1800,.12],bunker:[5000,0],green:[150,.2]};   // on the ground: slowing (px/s²), and bounce
const GOLF_PARS=[4,5,4],GOLF_SLOPES=[[14,-6],[-10,12],[8,10]];   // each green tilts a little (px/s² on a rolling ball)
let GF=null;   // the round being played
function gCourse(){const g=typeof MAIN!=='undefined'&&MAIN&&MAIN.golf;if(!g)return null;
 if(!g.ready){g.ready=1;g.holes.forEach((h,i)=>{h.par=GOLF_PARS[i];h.cup={x:h.green[0]+40,y:h.green[1]-20};h.slope=GOLF_SLOPES[i];h.len=Math.hypot(h.cup.x-h.tee[0],h.cup.y-h.tee[1])});
  g.tree=MAIN.trees.filter(t=>inside(t.x,t.y,g,300));g.pil=MAIN.pillars.filter(p=>inside(p.x,p.y,g,200));g.door={x:g.house.x+g.house.w/2,y:g.house.y+g.house.h+70}}
 return g}
function lieAt(px,py){const g=gCourse();if(!inside(px,py,g,0))return 'ob';const p=g.pond;if(((px-p.x)/p.rx)**2+((py-p.y)/p.ry)**2<1)return 'water';
 for(const [bx,by,rx,ry] of g.bunkers){const dx=px-bx,dy=py-by,u=dx*Math.cos(.3)+dy*Math.sin(.3),v=-dx*Math.sin(.3)+dy*Math.cos(.3);if((u/rx)**2+(v/ry)**2<1)return 'bunker'}
 for(const h of g.holes){if(Math.hypot(px-h.green[0],py-h.green[1])<320)return 'green';if(Math.abs(px-h.tee[0])<150&&Math.abs(py-h.tee[1])<100)return 'tee'}
 for(const h of g.holes)if(segDist(px,py,h.tee[0],h.tee[1],h.green[0],h.green[1])<300)return 'fairway';
 return 'rough'}
const greenAt=(px,py)=>{const g=gCourse();return g.holes.find(h=>Math.hypot(px-h.green[0],py-h.green[1])<320)};
// ---------- starting, holes, the end ----------
function golfStart(){if(!freeShop&&(save.money||0)<GOLF_FEE){think(`A round is ${rupees(GOLF_FEE)}. I've only got ${rupees(save.money||0)}.`,2800);return}
 if(!freeShop){save.money-=GOLF_FEE;save.txns=save.txns||[];save.txns.push({to:'APPA GOLF CLUB',amt:GOLF_FEE,at:Date.now()})}
 golfSave();writeSave();
 GF={hole:-1,scores:[],walked:0,walkFit:0,fitGain:0,fx:[],trail:[],pop:null};golfHole(0);
 think('Clubs and balls. Walk up to my ball on hole 1.',3200)}
const golfSave=()=>save.golf||(save.golf={best:null,rounds:0,aces:0});
function golfHole(i){const h=gCourse().holes[i];GF.hole=i;GF.strokes=0;GF.phase='walk';GF.club=0;GF.stopAt=0;
 const a=Math.random()*Math.PI*2,k=Math.round(3+Math.random()*(i?15:9));GF.wind={x:Math.cos(a)*k*KMH,y:Math.sin(a)*k*KMH,kmh:k,ang:a};
 GF.ball={x:h.tee[0],y:h.tee[1],z:0,vx:0,vy:0,vz:0,air:false,moving:false,teed:true};GF.lie='tee';GF.aim=Math.atan2(h.cup.y-h.tee[1],h.cup.x-h.tee[0]);GF.trail=[]}
function golfNext(){if(!GF)return;if(GF.hole<2){golfHole(GF.hole+1);const h=gCourse().holes[GF.hole];think(`Hole ${GF.hole+1}, par ${h.par}. The tee is just over there.`,3000);return}golfEnd()}
function golfEnd(){const tot=GF.scores.reduce((s,n)=>s+n,0),par=GOLF_PARS.reduce((s,n)=>s+n,0),gs=golfSave();
 GF.total=tot;GF.record=gs.best==null||tot<gs.best;if(GF.record)gs.best=tot;gs.rounds=(gs.rounds||0)+1;golfFit(.3,{cardio:2});writeSave();
 GF.phase='end';GF.doneAt=performance.now();GF.pop=null;
 GF.endMsg=tot<par?'Under par. In Appa Heights, at their own club. Ha!':tot===par?'Level par. Not bad for a boy from Dharavi.':'My legs know I walked that. I feel fitter already.'}
const golfClose=()=>{const m=GF&&GF.endMsg;GF=null;if(m)think(m,3600)};   // the summary closes, then a thought
function golfQuit(why){if(!GF)return;GF=null;if(why)think(why,2800)}
// ---------- fitness: golf counts as exercise ----------
function golfFit(pts,st={}){if(typeof gymFit!=='function')return 0;const f=gymFit(),was=fitLevel();f.pts+=pts;f.idle=0;for(const k in st)f[k]=Math.min(100,(f[k]||0)+st[k]);if(GF)GF.fitGain+=pts;writeSave();
 const lv=fitLevel();if(lv>was)setTimeout(()=>think(lv>=7?'I am in the best shape of my life.':['I feel stronger.','My shirt is getting tight. In a good way.','Look at these arms.','Tougher than yesterday.','I could take a punch from a truck.','Feeling unstoppable.'][lv-1],3000),1200);
 return pts}
// ---------- addressing the ball, clubs, the swing ----------
const ballNear=()=>GF&&GF.phase==='walk'&&!GF.ball.moving&&area==='dharavi'&&Math.hypot(P.x-GF.ball.x,P.y-GF.ball.y)<95;
const clubDoorNear=()=>{const g=gCourse();return g&&area==='dharavi'&&!driving&&Math.hypot(P.x-g.door.x,P.y-g.door.y)<170};
const golfLocked=()=>GF&&!driving&&area==='dharavi'&&['aim','swing','flight'].includes(GF.phase);
const toPin=(b=GF.ball)=>{const h=gCourse().holes[GF.hole];return Math.hypot(h.cup.x-b.x,h.cup.y-b.y)};
function golfAddress(){const b=GF.ball,h=gCourse().holes[GF.hole];GF.phase='aim';GF.lie=b.teed?'tee':lieAt(b.x,b.y);GF.aim=Math.atan2(h.cup.y-b.y,h.cup.x-b.x);GF.club=autoClub();
 GF.poseAt=performance.now();GF.look=false;golfStance();held.clear();target=null;
 const gs=golfSave();if(!gs.seen){gs.seen=1;writeSave();think(joyOn()?'Tap to aim. Tap the meter three times: swing, power, then in the green.':'E three times: swing, power, then in the green.',5000)}}
function golfStance(){const b=GF.ball,f=GF.aim+Math.PI/2;dir=f;P.x=b.x-Math.cos(f)*44;P.y=b.y-Math.sin(f)*44}   // beside the ball, the target on your left
function autoClub(){const D=toPin(),lie=GF.lie;
 if(lie==='green'||D<260&&(lie==='fairway'||lie==='tee'))return 4;
 const F=LIEF[lie]||LIEF.rough;for(const i of [3,2,1])if(CLUBS[i].carry*F[i]*1.08>=D)return i;   // the shortest club that gets there
 return lie==='tee'||lie==='fairway'?0:1}
const golfClub=d=>{GF.club=Math.max(0,Math.min(4,GF.club+d))};
const clubCarry=(i=GF.club,lie=GF.lie)=>CLUBS[i].carry*((LIEF[lie]||LIEF.rough)[i]);
function golfPress(){if(!GF)return false;const ph=GF.phase,now=performance.now();
 if(ph==='aim'){GF.phase='swing';GF.meter={st:'up',m:0,p:null,u:0};return true}
 if(ph==='swing'){const M=GF.meter;if(M.st==='up'){if(CLUBS[GF.club].putt){golfStrike(M.m,0);return true}M.p=M.m;M.st='down'}else golfStrike(M.p,M.m);return true}
 if(ph==='flight'){golfSkip();return true}
 if(ph==='holed'){golfNext();return true}
 if(ph==='end'){golfClose();return true}return false}
function golfStrike(p,e){const C=CLUBS[GF.club],b=GF.ball,lie=GF.lie,now=performance.now();
 GF.strokes++;GF.prev={x:b.x,y:b.y,teed:b.teed};GF.shotFrom={x:b.x,y:b.y};GF.phase='flight';GF.swungAt=now;GF.meter=null;GF.club0=GF.club;GF.treeSaid=0;GF.trail=[];
 Object.assign(b,{teed:false,hit:new Set(),bounces:0,moving:true,lipped:0,z:0});
 if(C.putt){const v=Math.sqrt(2*ROLL.green[0]*C.carry*Math.max(.02,p));b.vx=Math.cos(GF.aim)*v;b.vy=Math.sin(GF.aim)*v;b.vz=0;b.air=false;b.curve=0;GF.shot={kind:'putt'};golfSound('putt');return}
 const F=(LIEF[lie]||LIEF.rough)[GF.club];let err=e;if(lie==='rough')err+=(Math.random()-.5)*.06;if(lie==='bunker')err+=(Math.random()-.5)*.08;if(p>1)err+=(Math.random()-.5)*.24*(p-1)/.1;
 const en=Math.max(-1,Math.min(1,err/.18)),dist=C.carry*p*F,T=C.T*(.7+.3*Math.min(1,p)),vh=dist/T,a=GF.aim-en*.045;
 b.vx=Math.cos(a)*vh;b.vy=Math.sin(a)*vh;b.vz=GGRAV*T/2;b.z=1;b.air=true;b.curve=-en*125*Math.min(1.2,dist/1600+.25);GF.shot={kind:'full'};
 const q=Math.abs(e)<.03&&p<=1?['PERFECT STRIKE','#7ff0ad']:e<=-.18?['SHANKED IT!','#ff8a80']:Math.abs(err)<.08?[p>1?'OVERSWING':'GOOD STRIKE',p>1?'#f1b26a':'#ffe7a8']:en>0?['HOOK','#f1b26a']:['SLICE','#f1b26a'];
 golfPop(q[0],q[1],`${C.name} · ${Math.round(p*100)}% POWER`,1800);golfSound('hit')}
function golfSkip(){for(let i=0;i<8000&&GF&&GF.phase==='flight'&&GF.ball.moving;i++)ballStep(1/120)}
// ---------- the ball ----------
function golfBall(dt){const b=GF.ball;if(!b.moving)return;const n=Math.ceil(dt*240),h=dt/n;for(let i=0;i<n&&GF&&GF.phase==='flight'&&b.moving;i++)ballStep(h);
 if(b.moving){GF.trail.push({x:b.x,y:b.y,z:b.z});if(GF.trail.length>70)GF.trail.shift()}}
function ballStep(dt){const b=GF.ball,h=gCourse().holes[GF.hole];
 if(b.air){const v=Math.hypot(b.vx,b.vy)||1,nx=-b.vy/v,ny=b.vx/v;   // in the air: wind, and the spin curling it
  b.vx+=GF.wind.x*1.1*dt+nx*b.curve*dt;b.vy+=GF.wind.y*1.1*dt+ny*b.curve*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vz-=GGRAV*dt;b.z+=b.vz*dt;ballHits(b,true);
  if(b.z<=0){b.z=0;ballLand(b)}return}
 const lie=lieAt(b.x,b.y);if(lie==='water'){ballWater(b);return}if(lie==='ob'){ballOB(b);return}
 let s=Math.hypot(b.vx,b.vy);const gr=lie==='green'&&greenAt(b.x,b.y);if(gr&&s>0){b.vx+=gr.slope[0]*dt;b.vy+=gr.slope[1]*dt;s=Math.hypot(b.vx,b.vy)}   // the green's slope bends a putt
 const ns=Math.max(0,s-(ROLL[lie]||ROLL.rough)[0]*dt);if(ns<4){b.vx=b.vy=0;ballStop(b);return}
 b.vx*=ns/s;b.vy*=ns/s;b.x+=b.vx*dt;b.y+=b.vy*dt;ballHits(b,false);
 if(Math.hypot(b.x-h.cup.x,b.y-h.cup.y)<15){if(ns<190){ballHoled(b);return}
  if(!b.lipped){b.lipped=1;const t=Math.atan2(b.vy,b.vx)+(Math.random()<.5?-1:1)*(.5+Math.random()*.5);b.vx=Math.cos(t)*ns*.55;b.vy=Math.sin(t)*ns*.55;golfPop('LIPPED OUT!','#f1b26a','TOO FAST',1600);golfSound('clack')}}else b.lipped=0}
function bounceOff(b,nx,ny,k){const d=b.vx*nx+b.vy*ny;if(d<0){b.vx-=2*d*nx;b.vy-=2*d*ny}b.vx*=k;b.vy*=k}
function ballHits(b,air){const g=gCourse();
 for(const t of g.tree){const dx=b.x-t.x,dy=b.y-t.y,d=Math.hypot(dx,dy)||1;if(d>t.r+20)continue;
  if(b.z<70&&d<26){bounceOff(b,dx/d,dy/d,.4);b.x=t.x+dx/d*27;b.y=t.y+dy/d*27;golfSound('clack');continue}   // the trunk
  if(air&&b.z>=70&&b.z<330&&d<t.r*.8&&!b.hit.has(t)){b.hit.add(t);b.vx*=.3;b.vy*=.3;b.vz=Math.min(b.vz,0)*.3;golfFx('leaves',b.x,b.y);if(!GF.treeSaid){GF.treeSaid=1;golfPop('INTO THE TREES','#c9e08a','',1500)}}}   // the leaves knock it down
 for(const q of [g.house,...g.pil.map(p=>({x:p.x-75,y:p.y-75,w:150,h:150,pil:1}))]){if(b.z>(q.pil?900:220)||!inside(b.x,b.y,q,6))continue;
  const l=b.x-q.x+6,r=q.x+q.w+6-b.x,t=b.y-q.y+6,bo=q.y+q.h+6-b.y,m=Math.min(l,r,t,bo);   // out through the nearest side
  if(m===l){b.x=q.x-7;b.vx=-Math.abs(b.vx)*.45}else if(m===r){b.x=q.x+q.w+7;b.vx=Math.abs(b.vx)*.45}else if(m===t){b.y=q.y-7;b.vy=-Math.abs(b.vy)*.45}else{b.y=q.y+q.h+7;b.vy=Math.abs(b.vy)*.45}golfSound('clack')}}
function ballLand(b){const lie=lieAt(b.x,b.y),h=gCourse().holes[GF.hole],vz=-b.vz;b.bounces++;
 if(lie==='water'){ballWater(b);return}if(lie==='ob'){ballOB(b);return}
 if(Math.hypot(b.x-h.cup.x,b.y-h.cup.y)<14&&Math.hypot(b.vx,b.vy)<900){ballHoled(b);return}   // straight in!
 const C=CLUBS[GF.club0],rest=(ROLL[lie]||ROLL.rough)[1],keep=lie==='bunker'?0:lie==='rough'?.3:b.bounces===1?C.keep*(lie==='green'?.9:1):.72;
 b.vx*=keep;b.vy*=keep;b.vz=vz*rest;if(b.bounces===1){golfFx(lie==='bunker'?'sand':'dust',b.x,b.y);golfSound(lie==='bunker'?'sand':'land')}
 if(lie==='bunker'||b.vz<90){b.vz=0;b.z=0;b.air=false}}
function ballRest(b,px,py,teed){Object.assign(b,{x:px,y:py,z:0,vx:0,vy:0,vz:0,air:false,moving:false,teed:!!teed});GF.phase='walk';GF.lie=teed?'tee':lieAt(px,py);GF.stopAt=performance.now();golfMax()}
function ballWater(b){const p=gCourse().pond,s=GF.shotFrom;golfFx('splash',b.x,b.y);golfSound('splash');
 let px=b.x,py=b.y;const dx=s.x-px,dy=s.y-py,L=Math.hypot(dx,dy)||1;for(let k=0;k<300;k++){px+=dx/L*20;py+=dy/L*20;if(((px-p.x)/(p.rx+110))**2+((py-p.y)/(p.ry+110))**2>1)break}   // drop behind it, on the line it went in
 GF.strokes++;ballRest(b,px,py);golfPop('IN THE WATER','#5fb0e8','+1 STROKE · DROPPED BEHIND THE POND',2600)}
function ballOB(b){GF.strokes++;const q=GF.prev;ballRest(b,q.x,q.y,q.teed);golfPop('OUT OF BOUNDS','#ff8a80','+1 STROKE · PLAY AGAIN FROM WHERE YOU WERE',2600)}
function ballStop(b){b.moving=false;b.air=false;b.z=0;GF.phase='walk';GF.lie=lieAt(b.x,b.y);GF.stopAt=performance.now();
 const d=Math.hypot(b.x-GF.shotFrom.x,b.y-GF.shotFrom.y),left=toPin(b);
 if(GF.shot.kind==='putt')golfPop(left<45?'SO CLOSE':left<150?'NEARLY':left<400?'KEEP GOING':'LONG WAY TO GO',left<150?'#ffe7a8':'#e8dcc0',`${Math.round(left/GPX*10)/10} m TO THE HOLE`,1800);
 else golfPop(LIE_NAME[GF.lie]==='GREEN'?'ON THE GREEN':LIE_NAME[GF.lie],LIE_COL[GF.lie],`${Math.round(d/GPX)} m · ${Math.round(left/GPX)} m TO THE PIN`,2200);
 golfMax()}
function golfMax(){if(GF&&GF.phase==='walk'&&GF.strokes>=10)golfHoleDone(10,true)}   // ten shots and you pick up
function ballHoled(b){b.moving=false;b.air=false;const h=gCourse().holes[GF.hole];b.x=h.cup.x;b.y=h.cup.y;b.z=0;b.holed=true;golfSound('cup');golfHoleDone(GF.strokes)}
function golfHoleDone(n,picked){const h=gCourse().holes[GF.hole],d=n-h.par;GF.scores[GF.hole]=n;GF.phase='holed';GF.doneAt=performance.now();GF.stopAt=GF.doneAt;
 const name=picked?'PICKED UP':n===1?'HOLE IN ONE!':({'-3':'ALBATROSS!','-2':'EAGLE!','-1':'BIRDIE!','0':'PAR','1':'BOGEY','2':'DOUBLE BOGEY','3':'TRIPLE BOGEY'})[d]||`+${d}`;
 golfFit(.35+(d<=0?.15:0)+(d<0?.1:0),{str:1.5,power:.5,cardio:1});   // a hole of golf: the walk and the swings
 golfPop(name,n===1||d<0?'#7ff0ad':d===0?'#ffe7a8':'#f1b26a',`${n} STROKE${n>1?'S':''} ON A PAR ${h.par} · FITNESS UP`,3600,1);
 if(n===1){const gs=golfSave();gs.aces=(gs.aces||0)+1;writeSave();setTimeout(()=>think('A HOLE IN ONE! Nobody in Dharavi is going to believe this.',3600),600)}}
// ---------- the tick: aiming, the meter, the ball, and what ends a round ----------
function golfTick(dt,now){if(!GF)return;const g=gCourse();if(!g){GF=null;return}
 if(area!=='dharavi'){golfQuit('Gave up on the round.');return}
 if(typeof WS!=='undefined'&&WS.stars){golfQuit('Police! Golf will have to wait.');return}
 const far=Math.max(g.x-P.x,P.x-g.x-g.w,g.y-P.y,P.y-g.y-g.h,0);if(far>(driving?1200:2500)){golfQuit(driving?'Drove off with the clubs still in the bag. That round is over.':'Walked off the course. That round is over.');return}
 const ph=GF.phase;
 if(ph==='aim'&&!paused){const put=CLUBS[GF.club].putt,fine=held.has('shift'),r=(put?.55:1)*(fine?.25:1)*dt,on=(...k)=>k.some(v=>held.has(v))?1:0;
  GF.aim+=(on('d','arrowright')-on('a','arrowleft'))*r;
  if(padMove){if(Math.abs(padMove.dx)>.25)GF.aim+=padMove.dx*r;if(Math.abs(padMove.dy)>.7&&now-(GF.padAt||0)>300){GF.padAt=now;golfClub(padMove.dy<0?-1:1)}}
  if(joy&&Math.abs(joy.dx)>.25)GF.aim+=joy.dx*r*.6;   // the stick turns you a little at a time
  golfStance()}
 if(ph==='swing'&&dt){const M=GF.meter;if(CLUBS[GF.club].putt){M.u+=dt/1.25;const q=M.u%2;M.m=q<1?q:2-q}
  else if(M.st==='up'){M.m+=dt/.95;if(M.m>=1.1){M.m=1.1;M.p=1.1;M.st='down'}}
  else{M.m-=dt*1.35;if(M.m<=-.18){M.m=-.18;golfStrike(M.p,-.18)}}
  if(GF.phase==='swing')golfStance()}
 if(ph==='flight'&&dt)golfBall(dt);
 if(ph==='holed'&&now-GF.doneAt>4200)golfNext();
 if(ph==='end'&&now-GF.doneAt>16000)golfClose();
 if(GF)GF.fx=GF.fx.filter(f=>now-f.at<1400)}
(function gloop(now){requestAnimationFrame(gloop);const dt=Math.min(.05,(now-(gloop.at||now))/1000);gloop.at=now;
 if(typeof screen!=='undefined'&&screen==='game')golfTick(paused?0:dt,now)})(performance.now());
// ---------- hooks into the rest of the game ----------
function golfE(){if(paused||salimCut||call.phase==='talk'||inChapter())return false;
 if(GF&&['aim','swing','flight','holed','end'].includes(GF.phase)&&(GF.phase!=='aim'||!driving))return golfPress();
 if(GF&&!driving&&ballNear()){golfAddress();return true}
 if(clubDoorNear()){if(GF){golfQuit('Handed the clubs back. Another day.');return true}
  if(typeof WS!=='undefined'&&WS.stars){think('Not with the police after me.',2200);return true}golfStart();return true}
 return false}
{const a0=advance;advance=function(){if(golfE())return;a0()}}
{const s0=skipCall;skipCall=function(){if(GF&&!paused&&GF.phase==='aim'){GF.phase='walk';GF.stopAt=0;if(blocked(P.x,P.y)){P.x=GF.ball.x-Math.cos(GF.aim)*40;P.y=GF.ball.y-Math.sin(GF.aim)*40}return}
 if(GF&&!paused&&GF.phase==='swing'){GF.phase='aim';GF.meter=null;return}s0()}}   // X: step away from the ball
{const a0=attackAt;attackAt=function(px,py){if(GF&&!driving&&area==='dharavi'&&golfTap(px,py))return;a0(px,py)}}
{const a0=attack;attack=function(){if(golfLocked())return;a0()}}
{const w0=walk;walk=function(){if(!golfLocked()){w0();return}const px=P.x,py=P.y,d=dir,s=stride;w0();P.x=px;P.y=py;dir=d;stride=s}}   // planted at the ball: the walking keys aim
{const w0=walked;walked=function(px){w0(px);if(!GF||driving||GF.phase==='end')return;GF.walked+=px;GF.walkFit+=px;if(GF.walkFit>=3000){GF.walkFit-=3000;golfFit(.12,{cardio:1})}}}   // every 300 m on foot
{const k0=knockedOut;knockedOut=function(){GF=null;k0()}}
{const f0=follow;follow=function(snap){const f=golfFocus();if(!f){f0(snap);return}
 const tx=Math.max(GX0,Math.min(WORLD.w-W,f.x-W/2)),ty=Math.max(GY0,Math.min(WORLD.h-H,f.y-H/2));
 if(snap){camX=tx;camY=ty}else{const k=GF.phase==='flight'?.14:.1;camX+=(tx-camX)*k;camY+=(ty-camY)*k}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}}
function golfFocus(){if(!GF||area!=='dharavi'||driving)return null;const b=GF.ball,ph=GF.phase;
 if(ph==='flight')return{x:b.x,y:b.y};
 if(ph==='holed'&&b.holed&&performance.now()-GF.doneAt<1800)return{x:b.x,y:b.y};
 if((ph==='aim'||ph==='swing')&&!CLUBS[GF.club].putt&&(GF.look||held.has('r'))){const L=clubCarry()*golfP();return{x:b.x+Math.cos(GF.aim)*L,y:b.y+Math.sin(GF.aim)*L}}   // R, or a tap on the hole map: look where it lands
 if(ph==='aim'||ph==='swing'){const k=CLUBS[GF.club].putt?Math.min(toPin()*.5,280):260;return{x:b.x+Math.cos(GF.aim)*k,y:b.y+Math.sin(GF.aim)*k}}
 return null}
addEventListener('keydown',e=>{if(e.repeat||!GF||GF.phase!=='aim'||paused||typeof screen==='undefined'||screen!=='game')return;const k=e.key.toLowerCase();
 if(k==='w'||k==='arrowup')golfClub(-1);else if(k==='s'||k==='arrowdown')golfClub(1);else if(k>='1'&&k<='5')GF.club=+k-1});
const gInBox=(px,py,r)=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h;
function golfTap(px,py){const ph=GF.phase;
 if(ph==='aim'){if(gInBox(px,py,meterBox())){golfPress();return true}const P2=golfPanel();
  if(gInBox(px,py,{x:P2.x,y:P2.clubY-20,w:60,h:30})){golfClub(-1);return true}if(gInBox(px,py,{x:P2.x+P2.w-60,y:P2.clubY-20,w:60,h:30})){golfClub(1);return true}
  if(gInBox(px,py,P2.map)){GF.look=!GF.look;return true}
  {const q=V3.on?V3.groundAt(px,py):{x:px+camX,y:py+camY};GF.aim=Math.atan2(q.y-GF.ball.y,q.x-GF.ball.x)}return true}   // a click or tap on the world: aim there
 if(ph==='swing'||ph==='flight'||ph==='holed'||ph==='end'){golfPress();return true}
 return false}
// ---------- sounds ----------
function golfSound(kind){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted)return;
 const n=audio.currentTime,sr=audio.sampleRate,len={splash:.7,cup:.4,sand:.25,land:.15}[kind]||.14,buf=audio.createBuffer(1,Math.floor(sr*len),sr),ch=buf.getChannelData(0);
 for(let i=0;i<ch.length;i++){const t=i/sr,r=Math.random()*2-1;
  ch[i]=kind==='splash'?r*Math.exp(-t*6)*.45*(t<.02?t/.02:1):kind==='cup'?(Math.sin(t*2*Math.PI*(t<.13?620:440))*Math.exp(-((t<.13?t:t-.13))*22)*.5):
   kind==='sand'?r*Math.exp(-t*20)*.3:kind==='land'?r*Math.exp(-t*45)*.25:kind==='putt'?Math.sin(t*2*Math.PI*1100)*Math.exp(-t*70)*.4+r*Math.exp(-t*120)*.15:
   kind==='clack'?Math.sin(t*2*Math.PI*1500)*Math.exp(-t*60)*.35:r*Math.exp(-t*55)*.7+Math.sin(t*2*Math.PI*1800)*Math.exp(-t*50)*.5}   // hit: a crisp thwack
 const s=audio.createBufferSource();s.buffer=buf;const gn=audio.createGain();gn.gain.value=.55;s.connect(gn);gn.connect(audio.destination);s.start(n)}catch(e){}}
// ---------- drawing in the world ----------
function golfFx(kind,px,py){if(GF)GF.fx.push({kind,x:px,y:py,at:performance.now(),seed:Math.random()*1e4})}
function golfPop(txt,col,sub='',ms=2200,big=0){if(GF)GF.pop={txt,col,sub,at:performance.now(),ms,big}}
function golfTheta(){const now=performance.now(),ph=GF.phase,put=CLUBS[ph==='aim'||ph==='swing'?GF.club:GF.club0].putt,top=put?.7:2.5;
 const th0=put?.18:.3;if(ph==='aim')return th0+Math.sin(now/260)*.05;   // a waggle, the club head just behind the ball
 if(ph==='swing'){const M=GF.meter;return put?th0+M.m*(top-th0):th0+Math.max(0,M.m)/1.1*(top-th0)}
 const t=(now-(GF.swungAt||0))/1000;return put?-.6*Math.min(1,t/.25):-2.6*(1-(1-Math.min(1,t/.22))**2)}   // the follow-through, held
const golfPose=()=>GF&&!driving&&area==='dharavi'&&(['aim','swing','flight'].includes(GF.phase)||GF.swungAt&&movedAt<=GF.stopAt&&GF.stopAt>GF.swungAt&&performance.now()-GF.stopAt<6000);
function drawGolfer(){if(V3.recording)return V3.live.golfer();const a=room().x+P.x,b=room().y+P.y,ph=GF.phase,C=CLUBS[ph==='aim'||ph==='swing'?GF.club:GF.club0??GF.club],th=golfTheta();
 const skin='#a96f48',hair='#17110d',edge='#1d1410',shirt=save.shirt||'#4f7f78';
 x.save();oval(a+5,b+7,24,25,'rgba(0,0,0,.32)');x.translate(a,b);x.rotate(dir);x.scale(SIZE,SIZE);
 for(const k of [-1,1]){oval(2,k*15,12,6.5,'#3f5f7d',edge);oval(9,k*15,4,4.5,skin)}   // feet apart, square to the line
 const hx=Math.cos(th)*22,hy=Math.sin(th)*22,cx=Math.cos(th)*C.len,cy=Math.sin(th)*C.len;
 line([[hx,hy],[cx,cy]],'#2a2a2a',4.5);line([[hx,hy],[cx,cy]],'#c9ccd0',2.5);   // the shaft
 x.save();x.translate(cx,cy);x.rotate(th);
 if(C.head==='wood'){oval(1,-2,7,8,'#1d1d22','#000');oval(1,-4,3,3,'rgba(255,255,255,.25)')}else if(C.head==='putter'){rect(-3,-10,6,18,'#8a8f96');rect(-3,-10,6,3,'#5a5f66')}
 else{rect(-2,-9,5,13,C.head==='wedge'?'#e2e5ea':'#b8bcc2');rect(-2,-9,5,2,'#7a7f86')}x.restore();
 for(const k of [-1,1]){line([[0,k*20],[hx,hy]],edge,11);line([[0,k*20],[hx,hy]],skin,8)}disc(hx,hy,6.5,'#f2f2ea');disc(hx-1,hy,3,skin);   // both hands on the grip, a white glove
 oval(-2,0,14,25,shirt,edge);for(const k of [-17,-9,9,17])line([[-12,k],[8,k]],'rgba(225,230,200,.25)',2);oval(0,-21,8,7,shirt);oval(0,21,8,7,shirt);
 x.save();x.scale(.87,.87);oval(1,-14,3.5,4,skin,edge);oval(1,14,3.5,4,skin,edge);oval(2,0,15,14,skin,edge);oval(14.5,0,3,7,hair);disc(17,0,3.6,'#b87c53');oval(-1,0,13.5,14.5,hair);
 oval(-1,0,13.5,14.5,'#f2f2ea',edge);oval(10,0,4.5,10,'#e2e2d6');disc(-1,0,2,'#cfcfc2');   // a white golf cap
 x.restore();x.restore()}
{const d0=drawPlayer;drawPlayer=function(){if(golfPose())drawGolfer();else d0()}}
function golfGround(){if(V3.recording)return V3.live.golf();if(!GF||area!=='dharavi')return;const b=GF.ball,g=gCourse(),now=performance.now();
 const gr=greenAt(b.x,b.y);if(gr&&GF.phase!=='holed'&&(GF.phase!=='flight'||!b.air)){const [sx,sy]=gr.slope,m=Math.hypot(sx,sy),ux=sx/m,uy=sy/m,o=(now/900%1)*60;   // which way the green runs
  for(let ix=-300;ix<=300;ix+=100)for(let iy=-300;iy<=300;iy+=100){const px=gr.green[0]+ix,py=gr.green[1]+iy;if(Math.hypot(ix,iy)>280||Math.hypot(px-gr.cup.x,py-gr.cup.y)<40)continue;
   const q=px+ux*(o-30),r=py+uy*(o-30);G.globalAlpha=.4*Math.sin(o/60*Math.PI);gl([[q-uy*9,r+ux*9],[q+ux*16,r+uy*16],[q+uy*9,r-ux*9]],'#ffffff',4,'round');G.globalAlpha=1}}
 if(b.holed)return;
 if(!b.air||!b.moving){if(b.teed){gr2(b.x-3,b.y+2,6,10,'#d8c9a0')}gd(b.x+3,b.y+4,8,'rgba(0,0,0,.3)')}else gd(b.x+b.z*.3,b.y+b.z*.36,Math.max(4,8-b.z/150),`rgba(0,0,0,${Math.max(.12,.3-b.z/2500)})`);   // the ball's shadow
 if(!b.air||!b.moving){gd(b.x,b.y,7.5,'#f4f4ee');gd(b.x-2,b.y-2,2.5,'#ffffff');G.strokeStyle='rgba(0,0,0,.25)';G.lineWidth=1;G.beginPath();G.arc(b.x,b.y,7.5,0,7);G.stroke()}}
const gr2=(a,b,w,h,c)=>{G.fillStyle=c;G.fillRect(a,b,w,h)};
{const s0=drawScorch;drawScorch=function(){s0();golfGround()}}
const golfP=()=>{const M=GF.meter;return M?(M.st==='up'?Math.max(.05,M.m):M.p):1};   // the power the aim line shows
function golfOverhead(){if(V3.recording||!GF||area!=='dharavi')return;const b=GF.ball,now=performance.now(),ph=GF.phase,h=gCourse().holes[GF.hole];
 if(GF.trail.length>1&&ph==='flight'&&!CLUBS[GF.club0].putt){G.lineCap='round';for(let i=1;i<GF.trail.length;i++){const p=GF.trail[i-1],q=GF.trail[i];G.globalAlpha=i/GF.trail.length*.55;gl([[p.x,p.y],[q.x,q.y]],'#ffffff',3+q.z/120)}G.globalAlpha=1}   // the tracer
 if(b.air&&b.moving){const r=7.5*(1+b.z/600);gd(b.x,b.y,r,'#f4f4ee');gd(b.x-r*.3,b.y-r*.3,r*.35,'#ffffff')}
 for(const f of GF.fx){const t=(now-f.at)/1400;G.globalAlpha=1-t;
  if(f.kind==='splash'){for(const k of [0,.25,.5]){const u=Math.max(0,t-k);G.strokeStyle='rgba(230,245,255,.9)';G.lineWidth=5;G.beginPath();G.arc(f.x,f.y,20+u*170,0,7);G.stroke()}for(let i=0;i<10;i++){const a=i/10*Math.PI*2+f.seed,d=t*120;gd(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d-Math.sin(t*Math.PI)*60,5,'#d8f0ff')}}
  else if(f.kind==='sand'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2+f.seed,d=t*90*(.6+rnd(f.seed+i)*.6);gd(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,4,'#e8d6a0')}}
  else if(f.kind==='leaves'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2+f.seed,d=t*110;gd(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d+t*60,5,i%2?'#5f8a3a':'#86b25a')}}
  else{G.strokeStyle='rgba(240,235,210,.8)';G.lineWidth=4;G.beginPath();G.arc(f.x,f.y,10+t*60,0,7);G.stroke()}G.globalAlpha=1}
 if(ph==='aim'||ph==='swing'){const C=CLUBS[GF.club],M=GF.meter,p=M?(M.st==='up'?Math.max(.05,M.m):M.p):1,ux=Math.cos(GF.aim),uy=Math.sin(GF.aim);   // where it is going
  if(C.putt){const L=Math.max(40,C.carry*p*(GF.lie==='green'?1:.25));G.setLineDash([10,14]);gl([[b.x+ux*20,b.y+uy*20],[b.x+ux*L,b.y+uy*L]],'rgba(255,255,255,.85)',4);G.setLineDash([]);gd(b.x+ux*L,b.y+uy*L,7,'rgba(255,231,168,.9)')}
  else{const L=clubCarry()*p,tx=b.x+ux*L,ty=b.y+uy*L,sp=40+L*(GF.lie==='rough'?.07:GF.lie==='bunker'?.09:.04);
   G.setLineDash([22,20]);gl([[b.x+ux*30,b.y+uy*30],[tx,ty]],'rgba(255,255,255,.7)',5);G.setLineDash([]);
   G.fillStyle='rgba(255,231,168,.18)';G.beginPath();G.arc(tx,ty,sp,0,7);G.fill();G.strokeStyle='rgba(255,231,168,.95)';G.lineWidth=6;G.beginPath();G.arc(tx,ty,sp,0,7);G.stroke();
   gl([[tx-30,ty],[tx+30,ty]],'#ffe7a8',4);gl([[tx,ty-30],[tx,ty+30]],'#ffe7a8',4);gt(`${Math.round(L/GPX)} m`,tx,ty-sp-18,40,'#ffe7a8')}}
 if(ph==='walk'&&!b.moving){const bob=Math.abs(Math.sin(now/300))*14,d=Math.hypot(P.x-b.x,P.y-b.y);if(d>120){gp([[b.x-16,b.y-58-bob],[b.x+16,b.y-58-bob],[b.x,b.y-30-bob]],'#ffe14d');G.strokeStyle='#1a1a1a';G.lineWidth=3;G.beginPath();G.moveTo(b.x-16,b.y-58-bob);G.lineTo(b.x+16,b.y-58-bob);G.lineTo(b.x,b.y-30-bob);G.closePath();G.stroke()}}}
{const m0=mainlandStations;mainlandStations=function(){m0();golfOverhead()}}
// ---------- the HUD ----------
const golfPanel=()=>{const w=260,x0=W-GAP-w,y0=GAP+58;return{x:x0,y:y0,w,h:356,map:{x:x0+10,y:y0+36,w:w-20,h:196},clubY:y0+300}};
const meterBox=()=>({x:640-300,y:H-GAP-112,w:600,h:96});
function golfHud(){const g=gCourse();if(!g||screen!=='game')return;const now=performance.now();
 if(!GF){if(clubDoorNear()&&!paused)golfPrompt(g.door.x,g.door.y-40,`${K('E')}: PLAY GOLF · 3 HOLES · ${rupees(GOLF_FEE)}`);return}
 if(area!=='dharavi'||paused)return;
 const h=g.holes[GF.hole],b=GF.ball,ph=GF.phase;
 if(ph!=='end'){if(ph==='aim'||ph==='swing'){golfAimEdge();golfMeter()}golfCard(g,h)}
 if(ph==='walk'&&!b.moving){if(ballNear())golfPrompt(b.x,b.y+70,driving?'GET OUT TO PLAY YOUR SHOT':`${K('E')}: ADDRESS THE BALL`);else golfEdge(b)}
 if(ph==='flight')label(`${K('E')}: SKIP`,640,H-GAP-10,15,'rgba(255,244,214,.75)');
 if(clubDoorNear()&&ph!=='aim'&&ph!=='swing')golfPrompt(g.door.x,g.door.y-40,`${K('E')}: HAND THE CLUBS BACK (END THE ROUND)`);
 const pp=GF.pop;if(pp){const t=(now-pp.at)/pp.ms;if(t<1){x.save();x.globalAlpha=cl(t*8)*cl((1-t)*5);const y=205+(1-cl(t*6))*-20,sz=pp.big?56:38;
  x.font=`bold ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineWidth=8;x.strokeStyle='rgba(10,8,4,.85)';x.strokeText(pp.txt,640,y);x.fillStyle=pp.col;x.fillText(pp.txt,640,y);
  if(pp.sub){x.font='bold 17px system-ui,sans-serif';x.lineWidth=5;x.strokeText(pp.sub,640,y+32);x.fillStyle='#fff4d6';x.fillText(pp.sub,640,y+32)}x.restore()}}
 if(ph==='end')golfSummary()}
function golfAimEdge(){if(V3.on)return;const b=GF.ball,C=CLUBS[GF.club];if(C.putt)return;const L=clubCarry()*golfP(),bx=b.x-camX,by=b.y-camY,ux=Math.cos(GF.aim),uy=Math.sin(GF.aim);   // where the shot lands, when that is off the screen
 const x0=40,x1=W-GAP-280,y0=40,y1=H-GAP-130;if(bx+ux*L>x0&&bx+ux*L<x1&&by+uy*L>y0&&by+uy*L<y1)return;
 let t=L;if(ux>0)t=Math.min(t,(x1-bx)/ux);if(ux<0)t=Math.min(t,(x0-bx)/ux);if(uy>0)t=Math.min(t,(y1-by)/uy);if(uy<0)t=Math.min(t,(y0-by)/uy);if(t<60)return;
 const px=bx+ux*t,py=by+uy*t;x.save();x.translate(px,py);x.rotate(GF.aim);x.beginPath();x.moveTo(16,0);x.lineTo(-8,-11);x.lineTo(-8,11);x.closePath();x.fillStyle='#ffe7a8';x.fill();x.strokeStyle='#111';x.lineWidth=2.5;x.stroke();x.restore();
 const tx=px-ux*40,ty=py-uy*40;x.font='bold 18px system-ui,sans-serif';const tw=x.measureText(`${Math.round(L/GPX)} m`).width+16;rect(tx-tw/2,ty-14,tw,26,'rgba(0,0,0,.7)');label(`${Math.round(L/GPX)} m`,tx,ty+6,18,'#ffe7a8')}
function golfPrompt(wx,wy,txt){const q=V3.onScreen(wx,wy,1.2),px=V3.on?Math.max(220,Math.min(W-220,q.behind?640:q.x)):q.x,py=V3.on?Math.max(160,Math.min(H-200,q.behind?420:q.y)):q.y;x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
function golfEdge(b){if(V3.on){const q=V3.edge(b.x,b.y,.4);if(!q)return;golfArrow(q.x,q.y,q.a,b);return}const sx=b.x-camX,sy=b.y-camY;if(sx>30&&sx<W-30&&sy>30&&sy<H-30)return;const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),k=Math.min((W/2-70)/Math.abs(Math.cos(a)||1e-6),(H/2-70)/Math.abs(Math.sin(a)||1e-6));
 golfArrow(cx+Math.cos(a)*k,cy+Math.sin(a)*k,a,b)}
function golfArrow(px,py,a,b){x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.moveTo(22,0);x.lineTo(-10,-14);x.lineTo(-10,14);x.closePath();x.fillStyle='#ffe14d';x.fill();x.strokeStyle='#111';x.lineWidth=3;x.stroke();x.restore();
 const s=`BALL ${Math.round(Math.hypot(P.x-b.x,P.y-b.y)/GPX)} m`;x.font='bold 15px system-ui,sans-serif';const tw=x.measureText(s).width+16,k=22+Math.abs(Math.cos(a))*tw/2+Math.abs(Math.sin(a))*13,tx=px-Math.cos(a)*k,ty=py-Math.sin(a)*k;rect(tx-tw/2,ty-12,tw,24,'rgba(0,0,0,.62)');label(s,tx,ty+5,15,'#ffe7a8')}
function golfCard(g,h){const Pn=golfPanel(),{x:px,y:py,w}=Pn,b=GF.ball,now=performance.now();panel(px,py,w,Pn.h);
 label('GOLF',px+12,py+23,14,'#b89a4a','left');label(`HOLE ${GF.hole+1}/3 · PAR ${h.par} · ${Math.round(h.len/GPX)} m`,px+w-12,py+23,13,'#fff4d6','right');
 const M=Pn.map,sc=Math.min(M.w/g.w,M.h/g.h),ox2=M.x+(M.w-g.w*sc)/2,oy2=M.y+(M.h-g.h*sc)/2,T=(wx,wy)=>[ox2+(wx-g.x)*sc,oy2+(wy-g.y)*sc];   // the hole map
 x.save();x.beginPath();x.rect(M.x,M.y,M.w,M.h);x.clip();rect(M.x,M.y,M.w,M.h,'#2b3a22');const [gx,gy]=T(g.x,g.y);rect(gx,gy,g.w*sc,g.h*sc,'#4f7a38');
 x.lineCap='round';g.holes.forEach((q,i)=>line([T(...q.tee),T(...q.green)],i===GF.hole?'#86bc5c':'#6a9a4a',600*sc));x.lineCap='butt';
 for(const q of g.holes){const [a,c]=T(...q.green);disc(a,c,320*sc,'#a6d476');const [t1,t2]=T(...q.tee);rect(t1-150*sc,t2-100*sc,300*sc,200*sc,'#94c466')}
 for(const [bx,by,rx,ry] of g.bunkers){const [a,c]=T(bx,by);x.beginPath();x.ellipse(a,c,rx*sc,ry*sc,.3,0,7);x.fillStyle='#ead9a6';x.fill()}
 {const [a,c]=T(g.pond.x,g.pond.y);x.beginPath();x.ellipse(a,c,g.pond.rx*sc,g.pond.ry*sc,0,0,7);x.fillStyle='#3f8fb0';x.fill()}
 for(const t of g.tree){const [a,c]=T(t.x,t.y);disc(a,c,Math.max(2,t.r*sc*.8),'#2f5a2a')}
 for(const L of LINES){x.globalAlpha=.55;line(L.path.map(p=>T(p[0],p[1])),'#8a8a90',VIADUCT*sc);x.globalAlpha=1}   // the viaduct overhead
 {const [a,c]=T(g.house.x,g.house.y);rect(a,c,g.house.w*sc,g.house.h*sc,'#efe8d8')}
 {const [a,c]=T(h.cup.x,h.cup.y);line([[a,c],[a,c-14]],'#fff',2);x.beginPath();x.moveTo(a,c-14);x.lineTo(a+9,c-11);x.lineTo(a,c-8);x.fillStyle='#ff4a3a';x.fill()}
 const ph=GF.phase;if((ph==='aim'||ph==='swing')&&!CLUBS[GF.club].putt){const Mt=GF.meter,p=Mt?(Mt.st==='up'?Math.max(.05,Mt.m):Mt.p):1,L=clubCarry()*p,[a,c]=T(b.x,b.y),[ta,tc]=T(b.x+Math.cos(GF.aim)*L,b.y+Math.sin(GF.aim)*L);
  x.setLineDash([4,4]);line([[a,c],[ta,tc]],'#ffe7a8',1.5);x.setLineDash([]);x.beginPath();x.arc(ta,tc,Math.max(3,(40+L*.05)*sc),0,7);x.strokeStyle='#ffe7a8';x.lineWidth=1.5;x.stroke()}
 if(GF.trail.length>1){x.globalAlpha=.8;line(GF.trail.map(p=>T(p.x,p.y)),'#ffffff',1.5);x.globalAlpha=1}
 {const [a,c]=T(P.x,P.y);disc(a,c,3.5,'#111');disc(a,c,2.5,'#7ff0ad');const [ba,bc]=T(b.x,b.y);disc(ba,bc,3.5,'#111');disc(ba,bc,2.6,'#ffffff')}
 x.restore();x.strokeStyle='rgba(184,144,63,.6)';x.lineWidth=1;x.strokeRect(M.x,M.y,M.w,M.h);
 {const wx=M.x+M.w-26,wy=M.y+22,wd=GF.wind;disc(wx,wy,17,'rgba(0,0,0,.55)');x.save();x.translate(wx,wy);x.rotate(wd.ang);line([[-10,0],[10,0]],'#9fd8ff',3);x.beginPath();x.moveTo(12,0);x.lineTo(4,-6);x.lineTo(4,6);x.closePath();x.fillStyle='#9fd8ff';x.fill();x.restore()}
 let y=M.y+M.h+22;const left=toPin();
 label(ph==='holed'?'IN THE HOLE':`SHOT ${GF.strokes+1} · ${left<1000?(Math.round(left/GPX*10)/10):Math.round(left/GPX)} m TO THE PIN`,px+12,y,14,'#fff4d6','left');y+=22;
 label(b.moving?'IN PLAY':`LIE: ${LIE_NAME[GF.lie]||'—'}`,px+12,y,14,LIE_COL[GF.lie]||'#e8dcc0','left');label(`WIND ${GF.wind.kmh} km/h`,px+w-12,y,14,'#9fd8ff','right');y+=26;
 const C=CLUBS[GF.club],aim=ph==='aim';rect(px+10,Pn.clubY-20,w-20,30,aim?'rgba(184,144,63,.25)':'rgba(255,255,255,.06)');
 if(aim){label('◀',px+26,Pn.clubY+1,16,'#ffe7a8');label('▶',px+w-26,Pn.clubY+1,16,'#ffe7a8')}
 label(C.putt?'PUTTER':`${C.name} · ${Math.round(clubCarry()/GPX)} m`,px+w/2,Pn.clubY+1,15,'#ffe7a8');
 y=Pn.clubY+34;const sw=(w-24)/4;g.holes.forEach((q,i)=>{const s=GF.scores[i],d=s!=null?s-q.par:null,bx=px+12+i*sw;rect(bx+2,y-14,sw-4,22,i===GF.hole&&s==null?'rgba(184,144,63,.35)':'rgba(255,255,255,.06)');
  label(s!=null?String(s):'·',bx+sw/2,y+2,14,d==null?'#8a8070':d<0?'#7ff0ad':d===0?'#fff4d6':'#f1b26a')});
 const done=GF.scores.filter(s=>s!=null),vs=done.reduce((s,n)=>s+n,0)-GF.scores.reduce((s,n,i)=>s+(n!=null?g.holes[i].par:0),0);
 label(done.length?(vs===0?'E':vs>0?`+${vs}`:String(vs)):'E',px+12+3*sw+sw/2,y+2,15,vs<0?'#7ff0ad':vs===0?'#fff4d6':'#f1b26a')}
function golfMeter(){const B=meterBox(),C=CLUBS[GF.club],M=GF.meter,now=performance.now();panel(B.x,B.y,B.w,B.h);
 const bx=B.x+20,bw=B.w-40,by=B.y+40,bh=22;
 if(C.putt){rect(bx,by,bw,bh,'#26302a');const g2=x.createLinearGradient(bx,0,bx+bw,0);g2.addColorStop(0,'#5f9a4a');g2.addColorStop(1,'#e8c04a');x.fillStyle=g2;x.fillRect(bx,by,bw*(M?M.m:0),bh);
  for(const q of [.25,.5,.75])rect(bx+bw*q-1,by,2,bh,'rgba(0,0,0,.5)');const need=Math.min(1,toPin()/(C.carry*(GF.lie==='green'?1:.25)));rect(bx+bw*need-2,by-6,4,bh+12,'#ffffff');label('HOLE',bx+bw*need+(need>.9?-8:8),by+bh/2+5,12,'#ffffff',need>.9?'right':'left');
  label(`PUTTER · UP TO ${Math.round(C.carry/GPX)} m ON THE GREEN`,B.x+20,B.y+25,15,'#ffe7a8','left');label(M?`${K('E')}: HIT IT`:`${K('E')}: START THE PUTT`,B.x+B.w-20,B.y+25,15,'#fff4d6','right')}
 else{const X=m=>bx+(m+.18)/1.28*bw;rect(bx,by,bw,bh,'#26302a');rect(X(1),by,X(1.1)-X(1),bh,'#8a2a22');rect(X(-.08),by,X(.08)-X(-.08),bh,'#a08a2a');rect(X(-.03),by,X(.03)-X(-.03),bh,'#3aa85a');
  if(M){const p=M.st==='up'?M.m:M.p;const g2=x.createLinearGradient(X(0),0,X(1.1),0);g2.addColorStop(0,'rgba(95,154,74,.85)');g2.addColorStop(.85,'rgba(232,192,74,.85)');g2.addColorStop(1,'rgba(220,70,50,.9)');x.fillStyle=g2;x.fillRect(X(0),by+4,Math.max(0,X(p)-X(0)),bh-8);
   if(M.st==='down')rect(X(M.p)-2,by-6,4,bh+12,'#ffd23a')}
  for(const q of [.25,.5,.75,1])rect(X(q)-1,by,2,bh,'rgba(0,0,0,.55)');label('100%',X(1),by+bh+14,11,'#e8dcc0');
  const m=M?M.m:0;rect(X(m)-3,by-8,6,bh+16,'#ffffff');rect(X(m)-1,by-8,2,bh+16,'#111');
  label(`${C.name} · ${Math.round(clubCarry()/GPX)} m · LIE ${LIE_NAME[GF.lie]}`,B.x+20,B.y+25,15,'#ffe7a8','left');
  label(!M?`${K('E')}: SWING`:M.st==='up'?`${K('E')}: SET THE POWER`:`${K('E')}: HIT IT IN THE GREEN`,B.x+B.w-20,B.y+25,15,'#fff4d6','right')}
 label(joyOn()?'TAP THE GROUND TO AIM · STICK: FINE · MAP: LOOK · TAP HERE TO SWING · ✕: STEP AWAY':(V3.on?'MOUSE OR A/D: AIM · CLICK: SWING · W/S CLUB · HOLD R: LOOK · X STEP AWAY':'A/D AIM (SHIFT: FINE) · W/S CLUB · HOLD R: LOOK · X STEP AWAY'),640,B.y+B.h-10,12,'rgba(232,220,192,.8)')}
function golfSummary(){const g=gCourse(),w=560,h=300,px=640-w/2,py=130;panel(px,py,w,h);const gs=golfSave(),par=GOLF_PARS.reduce((s,n)=>s+n,0),vs=GF.total-par;
 label('ROUND OVER · APPA GOLF CLUB',640,py+40,24,'#ffe7a8');
 const cols=['HOLE','1','2','3','TOTAL'],cw=w/6;cols.forEach((c,i)=>label(c,px+cw*(i+1),py+86,14,'#b89a4a'));
 label('PAR',px+cw*.5+10,py+116,14,'#b89a4a');GOLF_PARS.forEach((p,i)=>label(String(p),px+cw*(i+2),py+116,18,'#e8dcc0'));label(String(par),px+cw*5,py+116,18,'#e8dcc0');
 label('YOU',px+cw*.5+10,py+148,14,'#b89a4a');GF.scores.forEach((s,i)=>label(String(s),px+cw*(i+2),py+148,22,s<GOLF_PARS[i]?'#7ff0ad':s===GOLF_PARS[i]?'#fff4d6':'#f1b26a'));label(String(GF.total),px+cw*5,py+148,22,'#fff4d6');
 label(vs===0?'LEVEL PAR':vs<0?`${-vs} UNDER PAR`:`${vs} OVER PAR`,640,py+192,26,vs<0?'#7ff0ad':vs===0?'#fff4d6':'#f1b26a');
 label(GF.record?'NEW PERSONAL BEST!':`YOUR BEST: ${gs.best}`,640,py+222,16,GF.record?'#7ff0ad':'#e8dcc0');
 label(`WALKED ${(GF.walked/GPX/1000).toFixed(1)} km · FITNESS UP · ${gs.rounds} ROUND${gs.rounds>1?'S':''} PLAYED`,640,py+250,15,'#9fd8ff');
 label(`${K('E')}: DONE`,640,py+h-16,14,'rgba(255,244,214,.75)')}
{const v0=valetHud;valetHud=function(){v0();golfHud()}}
{const m0=minimap;minimap=function(){m0();if(!GF||call.phase==='talk'||area!=='dharavi')return;const h=gCourse().holes[GF.hole],b=GF.ball;
 const {a,b:bb}=miniBox(),vw=MINI.w*MS*.9,vh=MINI.h*MS*.9,sx=Math.max(GX0,Math.min(WORLD.w-vw,P.x-vw/2)),sy=Math.max(GY0,Math.min(WORLD.h-vh,P.y-vh/2)),k=MINI.w/vw;
 x.save();x.beginPath();x.rect(a,bb,MINI.w,MINI.h);x.clip();const fx=a+(h.cup.x-sx)*k,fy=bb+(h.cup.y-sy)*k;line([[fx,fy],[fx,fy-12]],'#fff',2);x.beginPath();x.moveTo(fx,fy-12);x.lineTo(fx+8,fy-9);x.lineTo(fx,fy-6);x.fillStyle='#ff4a3a';x.fill();
 if(!b.holed){disc(a+(b.x-sx)*k,bb+(b.y-sy)*k,4,'#111');disc(a+(b.x-sx)*k,bb+(b.y-sy)*k,3,'#ffffff')}x.restore()}}
// the map's flag icon for the club
BLIP_COL.golf='#2f7d32';
{const b0=blip;blip=function(px,py,r,kind){if(kind!=='golf'){b0(px,py,r,kind);return}x.save();x.translate(px,py);x.beginPath();x.arc(0,0,r+2,0,7);x.fillStyle='#000';x.fill();x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=BLIP_COL.golf;x.fill();
 x.strokeStyle='#fff';x.lineWidth=Math.max(1.5,r*.14);x.stroke();const s=r/11;x.scale(s,s);x.fillStyle='#fff';x.fillRect(-3.5,-7,1.6,13);x.beginPath();x.moveTo(-1.9,-7);x.lineTo(6,-4.2);x.lineTo(-1.9,-1.4);x.closePath();x.fill();x.beginPath();x.ellipse(-2.7,6,5,1.6,0,0,7);x.fill();x.restore()}}
