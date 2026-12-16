// ---------- AFGAHAN QUEEF in Nana-Nani Park (Govandi) ----------
// Three of the local boys play it every day in the middle of the park: hot potato, with a ball that has Bibi's face on it.
// E beside them to join. You hold Bibi: click/tap anyone (or anywhere) to throw it, or E throws to whoever you are facing.
// When it is coming at you, E catches it (in time: the ring goes green) or X dodges (just before it gets there).
//  - drop a catchable throw (or mistime a dodge and get hit) and it is yours: you touched it, and you go and get it
//  - a wild throw, or a clean dodge, and the thrower has to go and get it (they were the last to touch it)
//  - out past the walking track it is OUT: whoever has to get it can throw a HAIL MARY from out there (E twice: start the
//    swing, let go with the needle in the middle) instead of walking back in. A hail mary is hard to catch.
// Every round lasts 10 seconds. When the buzzer goes, the last one to touch Bibi gets a letter of Q-U-E-E-F, and starts
// the next round holding it. Spell QUEEF and you are out: if that is one of the boys, you win ₹300 off them.
// Walking off, getting in a car or the police end the game. js/govandi.js has the park (GOV.park).
const AQ_WORD='QUEEF',AQ_SECS=10,AQ_SPOT=200,AQ_OUT=420,AQ_PRIZE=300,AQ_REACH=650;
const AQ_CREW=[{name:'PINTU',look:{shirt:'#c0392b',hair:'#1a120c',v:60,ph:0}},{name:'BABLU',look:{shirt:'#2a7f62',hair:'#2a1d14',v:60,ph:1.3}},
 {name:'GUDDU',look:{shirt:'#e0a020',hair:'#0f0b08',v:60,ph:2.6}}];
let AQG=null;   // the game being played
const aqC=()=>typeof GOV!=='undefined'&&GOV&&GOV.park?{x:GOV.park.x+GOV.park.w/2,y:GOV.park.y+GOV.park.h/2}:null;
const AQ_ANG=[Math.PI/2,Math.PI+.35,Math.PI*1.5,.3];   // clear of the two benches
const aqHome=i=>{const c=aqC(),a=AQ_ANG[i];return{x:c.x+Math.cos(a)*AQ_SPOT,y:c.y+Math.sin(a)*AQ_SPOT}};   // you at the bottom, the boys round the circle
const aqPos=i=>i===0?P:AQG.pl[i];
const aqName=i=>i===0?'YOU':AQG.pl[i].name;
const aqNear=()=>{const c=aqC();return!!c&&area==='dharavi'&&!driving&&Math.hypot(P.x-c.x,P.y-c.y)<430};
const aqRand=()=>(Math.random()+Math.random()+Math.random()-1.5)/.5;   // roughly normal, -3..3
const aqSave=()=>save.aq||(save.aq={wins:0,losses:0});
// ---------- starting, rounds, the buzzer, the end ----------
function aqStart(){const c=aqC();if(typeof WS!=='undefined'&&WS.stars){think('Not with the police after me.',2200);return}
 const pl=[{me:1,name:'YOU',letters:0}];
 AQ_CREW.forEach((k,i)=>{const h=aqHome(i+1);pl.push({name:k.name,look:k.look,x:h.x,y:h.y,ang:Math.atan2(c.y-h.y,c.x-h.x),letters:0,moving:false})});
 AQG={pl,ball:null,last:0,phase:'play',pop:null,round:0};held.clear();target=null;aqRound(0);
 const s=aqSave();if(!s.seen){s.seen=1;writeSave();think('Afgahan Queef. Hold Bibi when the buzzer goes and you get a letter.',4200)}
 else think("Bibi's mine. Get rid of him!",2400)}
function aqRound(i){const G2=AQG,p=aqPos(i),now=performance.now();G2.round++;G2.phase='play';G2.t0=now;G2.last=i;G2.loser=null;G2.tick=0;
 G2.ball={state:'held',by:i,x:p.x,y:p.y,z:0,wait:now+700+Math.random()*700,hail:false}}
function aqBuzz(){const G2=AQG,i=G2.last,q=G2.pl[i],now=performance.now();q.letters++;G2.phase='buzz';G2.buzzAt=now;G2.loser=i;
 const b=G2.ball;if(b.state==='air'){b.state='dead';b.z=0}else if(b.state==='loose'){b.vx=b.vy=0}
 aqPop('BUZZ!','#ff8a80',`${i?q.name+' GETS':'YOU GET'} A '${AQ_WORD[q.letters-1]}' · ${AQ_WORD.slice(0,q.letters)}`,2700,1);aqSound('buzz')}
function aqEnd(loser){const G2=AQG,s=aqSave(),now=performance.now();G2.phase='over';G2.overAt=now;G2.loser=loser;
 if(loser===0){s.losses=(s.losses||0)+1;G2.endMsg='Q-U-E-E-F. Beaten by three kids and a ball with a face on it.'}
 else{s.wins=(s.wins||0)+1;save.money=(save.money||0)+AQ_PRIZE;save.txns=save.txns||[];save.txns.push({from:'AFGAHAN QUEEF',amt:AQ_PRIZE,at:Date.now()});
  G2.endMsg=`${AQG.pl[loser].name} spelled it first. ${typeof rupees==='function'?rupees(AQ_PRIZE):'₹'+AQ_PRIZE} for me.`}
 if(typeof gymFit==='function'){const f=gymFit();f.pts+=.25;f.idle=0;f.cardio=Math.min(100,(f.cardio||0)+1.5)}   // all that running after Bibi
 writeSave();aqSound(loser===0?'buzz':'cheer')}
const aqClose=()=>{const m=AQG&&AQG.endMsg;AQG=null;if(m)think(m,3600)};
function aqQuit(why){if(!AQG)return;AQG=null;if(why)think(why,2800)}
function aqPop(txt,col,sub='',ms=1600,big=0){if(AQG)AQG.pop={txt,col,sub,at:performance.now(),ms,big}}
// ---------- throwing ----------
function aqThrow(i,tx,ty,sd,hail){const G2=AQG,f=aqPos(i),now=performance.now();let dx=tx-f.x,dy=ty-f.y,d=Math.hypot(dx,dy)||1;
 const reach=hail?2400:AQ_REACH;if(d>reach){tx=f.x+dx/d*reach;ty=f.y+dy/d*reach;d=reach}
 let tgt=null,best=150;G2.pl.forEach((q,j)=>{if(j===i)return;const p=aqPos(j),e=Math.hypot(p.x-tx,p.y-ty);if(e<best){best=e;tgt=j}});   // who it is for
 if(tgt!=null){const p=aqPos(tgt);tx=p.x;ty=p.y;d=Math.hypot(tx-f.x,ty-f.y)}
 const lx=tx+aqRand()*sd,ly=ty+aqRand()*sd,catchable=tgt!=null&&Math.hypot(lx-tx,ly-ty)<(hail?58:72);
 const T=(hail?1.2+d/1500:.42+d/1100)*1000,h=hail?140+d*.42:28+d*.2;
 const plan=tgt!=null&&tgt>0&&catchable?(()=>{const r=Math.random();return r<(hail?.5:.72)?'catch':r<(hail?.7:.87)?'dodge':'miss'})():'none';
 G2.ball={state:'air',from:i,tgt,x0:f.x,y0:f.y,x:f.x,y:f.y,z:20,tx:lx,ty:ly,t0:now,T,h,catchable,hail:!!hail,plan,press:null,dodge:null,spin:0};
 G2.last=i;if(i===0&&tgt!=null&&tgt>0)G2.pl[tgt].ang=Math.atan2(f.y-G2.pl[tgt].y,f.x-G2.pl[tgt].x);
 if(hail)aqPop('HAIL MARY!','#ffe7a8',`${aqName(i)} ${i?'LETS IT FLY':'LET IT FLY'}`,1500);aqSound('throw')}
function aqArrive(){const G2=AQG,b=G2.ball,j=b.tgt,now=performance.now(),s=b.T/1000,vx=(b.tx-b.x0)/s,vy=(b.ty-b.y0)/s;let res;
 if(j==null||!b.catchable)res='wild';
 else if(j===0){const near=Math.hypot(P.x-b.tx,P.y-b.ty)<95;res=b.dodge?(b.dodge==='ok'?'dodge':'hit'):b.press==='ok'&&near?'catch':'miss'}
 else res=b.plan;
 const loose=(k,fetch,jx=0)=>{const a=Math.atan2(vy,vx)+jx;const sp=Math.hypot(vx,vy)*k;G2.ball={state:'loose',x:b.tx,y:b.ty,z:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,fetch,hail:false,spin:b.spin}};
 if(res==='catch'){G2.ball={state:'held',by:j,x:b.tx,y:b.ty,z:0,wait:now+350+Math.random()*650,hail:false};G2.last=j;aqPop(j?`${G2.pl[j].name} CAUGHT IT`:'CAUGHT IT!','#7ff0ad','',900);aqSound('catch');return}
 if(res==='dodge'){loose(.6,b.from);aqPop(j?`${G2.pl[j].name} DODGED`:'DODGED!','#9fd8ff',`${aqName(b.from)} ${b.from?'HAS':'HAVE'} TO GO GET IT`,1500);aqSound('whoosh');return}
 if(res==='wild'){loose(.45,b.from);if(Math.hypot(b.tx-aqC().x,b.ty-aqC().y)<AQ_OUT)aqPop('BAD THROW','#f1b26a',`${aqName(b.from)} ${b.from?'HAS':'HAVE'} TO GO GET IT`,1400);aqSound('thud');return}
 G2.last=j;loose(.3,j,(Math.random()-.5)*2);aqSound('slap');   // dropped it (or hit by it): it touched you, you fetch it
 aqPop(j?`${G2.pl[j].name} ${res==='hit'?'GOT HIT':'DROPPED IT'}`:res==='hit'?'HIT! BAD DODGE':b.press==='early'?'TOO EARLY!':'DROPPED IT!','#ff8a80',j?'':'GO GET BIBI',1500)}
// ---------- your controls ----------
function aqPick(){let best=null,bs=-9;for(let j=1;j<AQG.pl.length;j++){const q=AQG.pl[j],a=Math.atan2(q.y-P.y,q.x-P.x),s=Math.cos(a-dir)-Math.hypot(q.x-P.x,q.y-P.y)/4000;if(s>bs){bs=s;best=j}}return best}   // whoever you face
const aqOut=(px,py)=>{const c=aqC();return Math.hypot(px-c.x,py-c.y)>AQ_OUT};
const aqHailNeedle=(m,now)=>Math.sin((now-m.at)/1000*5.2);
function aqMine(tx,ty){const G2=AQG,b=G2.ball,now=performance.now();   // you have Bibi: throw it at (tx, ty)
 if(b.hail){if(!b.meter){b.meter={at:now,tx,ty};return}const e=Math.abs(aqHailNeedle(b.meter,now));aqThrow(0,b.meter.tx,b.meter.ty,8+e*230,true);if(e<.15)aqPop('PERFECT HAIL MARY','#7ff0ad','',1200);return}
 const d=Math.hypot(tx-P.x,ty-P.y);aqThrow(0,tx,ty,12+d*.045,false)}
function aqE(){if(paused||salimCut||call.phase==='talk'||inChapter())return false;
 if(!AQG){if(aqNear()){aqStart();return true}return false}
 const G2=AQG,b=G2.ball,now=performance.now();
 if(G2.phase==='over'){aqClose();return true}
 if(G2.phase!=='play')return true;
 if(b.state==='air'&&b.tgt===0){if(!b.press&&!b.dodge){const r=(b.t0+b.T-now)/1000;b.press=r<=(b.hail?.13:.2)?'ok':'early'}return true}   // catch
 if(b.state==='held'&&b.by===0){const j=aqPick(),q=j!=null?G2.pl[j]:null;if(b.hail&&b.meter){aqMine(b.meter.tx,b.meter.ty);return true}if(q)aqMine(q.x,q.y);return true}
 return true}   // E does nothing else while you play
function aqX(){const G2=AQG;if(!G2||paused||G2.phase!=='play')return false;const b=G2.ball,now=performance.now();
 if(b.state==='air'&&b.tgt===0&&!b.press&&!b.dodge){const r=(b.t0+b.T-now)/1000;b.dodge=r<=.5?'ok':'early';   // a sidestep
  const a=Math.atan2(b.ty-b.y0,b.tx-b.x0)+Math.PI/2;for(const k of [1,-1]){const nx=P.x+Math.cos(a)*k*60,ny=P.y+Math.sin(a)*k*60;if(!worldBlocked(nx,ny)){P.x=nx;P.y=ny;break}}return true}
 if(b.state==='held'&&b.by===0&&b.meter){b.meter=null;return true}
 return false}
function aqTap(px,py){const G2=AQG;if(!G2)return false;if(G2.phase==='over'){aqClose();return true}const b=G2.ball;
 if(G2.phase==='play'&&b.state==='held'&&b.by===0){if(b.hail&&b.meter)aqMine(b.meter.tx,b.meter.ty);else aqMine(px+camX,py+camY);return true}
 if(G2.phase==='play'&&b.state==='air'&&b.tgt===0){aqE();return true}
 return true}   // no punching your friends mid-game
// ---------- the tick ----------
function aqTick(dt,now){if(!AQG)return;const G2=AQG,c=aqC();if(!c){AQG=null;return}
 if(area!=='dharavi'){aqQuit('Left Bibi in the park.');return}
 if(driving){aqQuit('Drove off in the middle of a game. The boys will not forget that.');return}
 if(typeof WS!=='undefined'&&WS.stars){aqQuit('Police! The boys scatter. Game over.');return}
 const q0=GOV.park;if(!inside(P.x,P.y,q0,260)){aqQuit('Walked off. The boys keep the ball.');return}
 if(G2.phase==='over'){if(now-G2.overAt>9000)aqClose();return}
 const b=G2.ball;
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i];q.moving=false;let tx=null,sp=140;   // the boys
  if(b.state==='loose'&&b.fetch===i&&G2.phase==='play'){tx=b;sp=330}else if(!(b.state==='held'&&b.by===i)){const h=aqHome(i);if(Math.hypot(q.x-h.x,q.y-h.y)>10)tx=h}
  if(tx&&dt){const d=Math.hypot(tx.x-q.x,tx.y-q.y),s=Math.min(d,sp*dt);if(d>1){q.ang=Math.atan2(tx.y-q.y,tx.x-q.x);q.x+=(tx.x-q.x)/d*s;q.y+=(tx.y-q.y)/d*s;q.moving=true}}
  else{const t=b.state==='held'?aqPos(b.by):b;if(t!==q)q.ang=Math.atan2(t.y-q.y,t.x-q.x)}
  if(b.state==='air'&&b.tgt===i&&b.plan==='dodge'){const u=(now-b.t0)/b.T;if(u>.7&&!q.dodged){q.dodged=1;const a=Math.atan2(b.ty-b.y0,b.tx-b.x0)+Math.PI/2*(Math.random()<.5?1:-1);q.x+=Math.cos(a)*60;q.y+=Math.sin(a)*60}}else q.dodged=0}
 if(G2.phase==='buzz'){if(now-G2.buzzAt>2900){const l=G2.loser;if(G2.pl[l].letters>=AQ_WORD.length)aqEnd(l);else aqRound(l)}return}
 if(!dt)return;
 const left=AQ_SECS-(now-G2.t0)/1000;if(left<=3&&Math.ceil(left)!==G2.tick&&left>0){G2.tick=Math.ceil(left);aqSound('tick')}
 if(left<=0){aqBuzz();return}
 if(b.state==='held'){const p=aqPos(b.by);b.x=p.x+Math.cos(b.by?p.ang:dir)*24;b.y=p.y+Math.sin(b.by?p.ang:dir)*24;b.hail=aqOut(p.x,p.y);if(!b.hail)b.meter=null;
  if(b.by>0&&now>=b.wait){const others=G2.pl.map((q,j)=>j).filter(j=>j!==b.by),j=others[Math.floor(Math.random()*others.length)],t=aqPos(j),f=aqPos(b.by),d=Math.hypot(t.x-f.x,t.y-f.y);
   aqThrow(b.by,t.x,t.y,b.hail?40+d*.1:(Math.random()<.1?3.5:1)*(14+d*.04),b.hail)}}
 else if(b.state==='air'){const u=Math.min(1,(now-b.t0)/b.T);b.x=b.x0+(b.tx-b.x0)*u;b.y=b.y0+(b.ty-b.y0)*u;b.z=20*(1-u)+4*b.h*u*(1-u);b.spin+=dt*9;if(u>=1)aqArrive()}
 else if(b.state==='loose'){const s=Math.hypot(b.vx,b.vy);if(s>0){const ns=Math.max(0,s-650*dt);b.vx*=ns/s;b.vy*=ns/s;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=dt*s/30}
  const q=GOV.park,m=40;if(b.x<q.x+m){b.x=q.x+m;b.vx=Math.abs(b.vx)*.4}if(b.x>q.x+q.w-m){b.x=q.x+q.w-m;b.vx=-Math.abs(b.vx)*.4}if(b.y<q.y+m){b.y=q.y+m;b.vy=Math.abs(b.vy)*.4}if(b.y>q.y+q.h-m){b.y=q.y+q.h-m;b.vy=-Math.abs(b.vy)*.4}   // the park railings
  if(!b.outSaid&&aqOut(b.x,b.y)){b.outSaid=1;aqPop('OUT!','#f1b26a',b.fetch?`${G2.pl[b.fetch].name} HAS TO GO GET IT`:'GO GET IT: HAIL MARY FROM OUT THERE',1800)}
  const f=aqPos(b.fetch);if(Math.hypot(f.x-b.x,f.y-b.y)<(b.fetch?36:50)){G2.ball={state:'held',by:b.fetch,x:b.x,y:b.y,z:0,wait:now+(aqOut(b.x,b.y)?650:300+Math.random()*500),hail:aqOut(b.x,b.y)};G2.last=b.fetch;
   if(b.fetch===0&&G2.ball.hail)aqPop('HAIL MARY?','#ffe7a8',`${K('E')} TO START THE THROW, ${K('E')} AGAIN WITH THE NEEDLE IN THE MIDDLE`,2400)}}}
(function aqLoop(now){requestAnimationFrame(aqLoop);const dt=Math.min(.05,(now-(aqLoop.at||now))/1000);aqLoop.at=now;if(typeof screen!=='undefined'&&screen==='game')aqTick(paused?0:dt,now)})(performance.now());
// ---------- hooks ----------
{const a0=advance;advance=function(){if(aqE())return;a0()}}
{const s0=skipCall;skipCall=function(){if(aqX())return;s0()}}
{const a0=attackAt;attackAt=function(px,py){if(AQG&&!driving&&area==='dharavi'&&aqTap(px,py))return;a0(px,py)}}
{const a0=attack;attack=function(){if(AQG&&AQG.phase!=='over')return;a0()}}
{const k0=knockedOut;knockedOut=function(){AQG=null;k0()}}
{const f0=follow;follow=function(snap){const c=aqC();if(!AQG||area!=='dharavi'||driving||!c||Math.hypot(P.x-c.x,P.y-c.y)>AQ_OUT+150){f0(snap);return}   // the camera keeps the whole circle in view
 const fx=c.x*.6+P.x*.4,fy=c.y*.6+P.y*.4,tx=Math.max(GX0,Math.min(WORLD.w-W,fx-W/2)),ty=Math.max(GY0,Math.min(WORLD.h-H,fy-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.1;camY+=(ty-camY)*.1}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}}
// ---------- sounds ----------
function aqSound(kind){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted)return;
 const n=audio.currentTime,sr=audio.sampleRate,len={buzz:.7,cheer:.9,whoosh:.3}[kind]||.15,buf=audio.createBuffer(1,Math.floor(sr*len),sr),ch=buf.getChannelData(0);
 for(let i=0;i<ch.length;i++){const t=i/sr,r=Math.random()*2-1;
  ch[i]=kind==='buzz'?Math.sign(Math.sin(t*2*Math.PI*140))*.22*(t<.6?1:Math.max(0,1-(t-.6)*10)):kind==='tick'?Math.sin(t*2*Math.PI*1300)*Math.exp(-t*60)*.35:
   kind==='cheer'?r*.18*Math.sin(Math.min(1,t/.9)*Math.PI)+Math.sin(t*2*Math.PI*(520+t*400))*.12*Math.exp(-t*2):kind==='whoosh'?r*.3*Math.sin(t/len*Math.PI):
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
function aqVisible(){const c=aqC();return!!c&&area==='dharavi'&&Math.abs(c.x-(camX+W/2))<W/2+700&&Math.abs(c.y-(camY+H/2))<H/2+700}
function aqGround(){if(!aqVisible())return;const t=performance.now()/1000,c=aqC();
 G.strokeStyle='rgba(255,255,255,.18)';G.lineWidth=6;G.setLineDash([24,22]);G.beginPath();G.arc(c.x,c.y,AQ_OUT,0,7);G.stroke();G.setLineDash([]);   // the line chalked round the circle: past it is OUT
 if(!AQG){AQ_CREW.forEach((k,i)=>{const h=aqHome(i+1);person(h.x,h.y,Math.atan2(c.y-h.y,c.x-h.x)+Math.sin(t*.7+i)*.3,k.look,t,false)});
  const h=aqHome(1);aqFace(G,h.x+30,h.y+28,17,.4);return}   // the boys, waiting for a fourth, Bibi at Pintu's feet
 const G2=AQG,b=G2.ball;for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i];person(q.x,q.y,q.ang,q.look,t,q.moving)}
 if(b.state==='loose'||b.state==='dead'||b.state==='held'){gd(b.x+4,b.y+6,15,'rgba(0,0,0,.28)');if(b.state!=='held')aqFace(G,b.x,b.y,17,b.spin)}
 if(b.state==='air'){const s=b.z;gd(b.x+s*.3,b.y+s*.4,Math.max(8,15-s/40),`rgba(0,0,0,${Math.max(.1,.28-s/1500)})`)}}
function aqOverhead(){if(!aqVisible()||!AQG)return;const G2=AQG,b=G2.ball,now=performance.now(),t=now/1000;
 if(b.state==='air'&&b.tgt===0&&G2.phase==='play'){const u=Math.min(1,(now-b.t0)/b.T),r=(b.t0+b.T-now)/1000,ok=r<=(b.hail?.13:.2),rr=26+70*(1-u);   // it is coming to you
  G.strokeStyle=ok?'rgba(127,240,173,.95)':'rgba(255,231,168,.9)';G.lineWidth=7;G.beginPath();G.arc(b.tx,b.ty,rr,0,7);G.stroke();G.beginPath();G.arc(b.tx,b.ty,24,0,7);G.lineWidth=3;G.stroke()}
 if(b.state==='held'&&b.by===0&&G2.phase==='play'){const j=aqPick();if(j!=null){const q=G2.pl[j];G.strokeStyle='rgba(255,231,168,.9)';G.lineWidth=5;G.setLineDash([14,10]);G.beginPath();G.arc(q.x,q.y,52+Math.sin(t*6)*4,0,7);G.stroke();G.setLineDash([])}}
 if(b.state==='held'){aqFace(G,b.x,b.y-6,17,b.by?0:Math.sin(t*3)*.2)}
 if(b.state==='air'){aqFace(G,b.x,b.y-b.z*.35,17*(1+b.z/700),b.spin)}
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i];gt(q.name,q.x,q.y-62,24,i===G2.last?'#ff8a80':'#fff4d6');if(q.letters)gt(AQ_WORD.slice(0,q.letters),q.x,q.y-90,22,'#f1b26a')}
 if(b.state==='loose'&&b.fetch>0){const q=G2.pl[b.fetch];gt('FETCHING',q.x,q.y+70,20,'#ffe7a8')}}
{const s0=drawScorch;drawScorch=function(){s0();aqGround()}}
{const m0=mainlandStations;mainlandStations=function(){m0();aqOverhead()}}
// ---------- the HUD ----------
function aqHud(){if(screen!=='game'||paused)return;const now=performance.now();
 if(!AQG){if(aqNear()&&!(typeof GF!=='undefined'&&GF)){const c=aqC();aqPrompt(c.x,c.y+AQ_SPOT+90,`${K('E')}: PLAY AFGAHAN QUEEF`)}return}
 if(area!=='dharavi')return;const G2=AQG,b=G2.ball;
 const w=260,px=W-GAP-w,py=GAP+58,h=56+G2.pl.length*30+70;panel(px,py,w,h);
 label('AFGAHAN QUEEF',px+12,py+24,15,'#ffe7a8','left');label(`ROUND ${G2.round}`,px+w-12,py+24,13,'#b89a4a','right');
 aqFace(x,px+w-40,py+70,26,Math.sin(now/400)*.15);label('BIBI',px+w-40,py+110,11,'#e8dcc0');
 const left=G2.phase==='play'?Math.max(0,AQ_SECS-(now-G2.t0)/1000):0,bw=w-90;rect(px+12,py+44,bw,16,'#26302a');rect(px+12,py+44,bw*left/AQ_SECS,16,left<3?'#e8583a':left<6?'#e8c04a':'#5f9a4a');
 label(G2.phase==='play'?left.toFixed(1)+' s':G2.phase==='buzz'?'BUZZ!':'',px+12+bw/2,py+57,13,'#fff4d6');
 G2.pl.forEach((q,i)=>{const y=py+88+i*30;if(i===G2.last&&G2.phase==='play')rect(px+8,y-17,bw+8,24,'rgba(232,88,58,.25)');
  label(q.name,px+14,y,14,i===0?'#7ff0ad':'#fff4d6','left');for(let k=0;k<AQ_WORD.length;k++)label(AQ_WORD[k],px+88+k*17,y,15,k<q.letters?'#ff6a4a':'rgba(232,220,192,.25)')});
 const sy=py+h-18;let st='';
 if(G2.phase==='over')st='';else if(b.state==='held'&&b.by===0)st=b.hail?(b.meter?`${K('E')}: LET GO!`:`HAIL MARY: ${K('E')} OR CLICK TO THROW`):'YOU HAVE BIBI! THROW HIM!';
 else if(b.state==='air'&&b.tgt===0)st=`${K('E')} CATCH · X DODGE`;else if(b.state==='loose'&&b.fetch===0)st='GO GET BIBI!';
 else if(G2.last===0&&G2.phase==='play')st='YOU TOUCHED IT LAST';
 if(st)label(st,px+w/2,sy,13,b.state==='air'?'#7ff0ad':'#ffe7a8');
 if(G2.phase==='play'&&b.state==='held'&&b.by===0){const j=aqPick();label(b.hail?`HOLD STILL · ${K('E')} TWICE · X: CANCEL`:`${K('E')}: THROW TO ${j?G2.pl[j].name:''} · CLICK: THROW ANYWHERE`,640,H-GAP-14,15,'rgba(255,244,214,.85)');
  if(b.hail&&b.meter){const m=aqHailNeedle(b.meter,now),bx=640-200,by=H-GAP-70;panel(bx-10,by-30,420,60);rect(bx,by,400,18,'#26302a');rect(bx+170,by,60,18,'#3aa85a');rect(bx+200+m*200-3,by-6,6,30,'#ffffff');label('HAIL MARY',640,by-12,13,'#ffe7a8')}}
 const pp=G2.pop;if(pp){const t2=(now-pp.at)/pp.ms;if(t2<1){x.save();x.globalAlpha=cl(t2*8)*cl((1-t2)*5);const y=205,sz=pp.big?54:34;
  x.font=`bold ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineWidth=8;x.strokeStyle='rgba(10,8,4,.85)';x.strokeText(pp.txt,640,y);x.fillStyle=pp.col;x.fillText(pp.txt,640,y);
  if(pp.sub){x.font='bold 17px system-ui,sans-serif';x.lineWidth=5;x.strokeText(pp.sub,640,y+30);x.fillStyle='#fff4d6';x.fillText(pp.sub,640,y+30)}x.restore()}}
 if(G2.phase==='over')aqSummary()}
function aqPrompt(wx,wy,txt){const px=wx-camX,py=wy-camY;x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
function aqSummary(){const G2=AQG,w=520,h=290,px=640-w/2,py=150,s=aqSave(),won=G2.loser!==0;panel(px,py,w,h);
 label(won?'YOU WIN!':'Q-U-E-E-F. YOU LOSE.',640,py+44,28,won?'#7ff0ad':'#ff8a80');aqFace(x,640,py+98,30,0);
 G2.pl.forEach((q,i)=>{const y=py+158+i*24;label(q.name,640-120,y,15,i===0?'#7ff0ad':'#fff4d6','left');label(AQ_WORD.slice(0,q.letters)||'—',640+120,y,16,q.letters>=AQ_WORD.length?'#ff6a4a':'#e8dcc0','right')});
 label(won?`+${typeof rupees==='function'?rupees(AQ_PRIZE):'₹'+AQ_PRIZE} FROM THE BOYS · ${s.wins} WIN${s.wins===1?'':'S'}`:`${s.losses} LOSS${s.losses===1?'':'ES'} · THE BOYS ARE LAUGHING`,640,py+h-38,15,'#9fd8ff');
 label(`${K('E')}: DONE`,640,py+h-14,13,'rgba(255,244,214,.75)')}
{const v0=valetHud;valetHud=function(){v0();aqHud()}}
