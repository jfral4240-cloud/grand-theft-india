// ---------- BASKETBALL: the line-up menu, the buttons, the score board and the flat view (the game itself: js/basketball.js) ----------
// The menu has three pages: 3 ON 3 or 5 ON 5, then (for 3 ON 3) who gets kicked out, then the teams.
// Four of the nine have to go before you can play 3 on 3. Rahul does not go, however often you ask him.
let BBP=null;   // the menu while it is open: {stage, mode, out (names), sel (what is lit), say, no (how often Rahul has refused), teams, pick}
const BB_NO=['No.','My ball. My court. I stay.','I brought the ball. I AM the game.','You can kick out the HOOP before you kick out Rahul.','Try it again. I dare you.','Nobody kicks out Rahul. NOBODY.','Fine, who else has a ball? Nobody? Exactly.','Nice try. Pick somebody else.','I can do this all day.'];
const BB_BYE=['Bro, SERIOUSLY?','Fine. I will be on the steps. JUDGING.','You are going to regret this.','Cold. Ice cold.','I did not even want to play.','But I just warmed up!','Okay, but I am keeping score.','Wow. Just wow.','Kick out Rahul instead! ...Never mind.'],BB_BACK=['I KNEW it!','Never doubted it.','That is more like it.','Good choice. Great choice.'];
const BBL={x:140,y:44,w:1000,h:632},BB_BLUE='#2f7fd0',BB_REDD='#d8432f';
function openLineup(){const s=bbSave();pauseGame();page='lineup';BBP={stage:'mode',mode:3,out:new Set((s.out||[]).filter(n=>n!=='RAHUL'&&BB_BOYS.some(b=>b.name===n)).slice(0,4)),sel:'m3',say:null,no:0,teams:null,pick:null}}
function closeLineup(){BBP=null;page='main';resumeGame()}
const bbCardSay=(name,text)=>{BBP.say={name,text,at:performance.now()}};
function bbKick(b){const p=BBP;if(b.stays){p.no++;bbCardSay(b.name,BB_NO[Math.min(p.no-1,BB_NO.length-1)]);if(p.no>=BB_NO.length)p.no=1;bbSound('buzz');rumble(120,.5,.3);return}
 if(p.out.has(b.name)){p.out.delete(b.name);bbCardSay(b.name,bbAny(BB_BACK));bbSound('catch');return}
 if(p.out.size>=4){bbCardSay('RAHUL','Four is enough. We need six to play.');return}
 p.out.add(b.name);bbCardSay(b.name,bbAny(BB_BYE));bbSound('slap')}
// fair teams: the best of a few shuffles
function bbDeal(){const p=BBP,L=BB_BOYS.filter(b=>p.mode===5||!p.out.has(b.name)),k=p.mode-1;let best=null,bs=1e9;for(let i=0;i<9;i++){const a=L.map(b=>[Math.random(),b]).sort((u,v)=>u[0]-v[0]).map(u=>u[1]),A=a.slice(0,k),B=a.slice(k),avg=l=>l.reduce((s,b)=>s+BB_ALL(b),0)/l.length,e=Math.abs(avg(A)-avg(B));if(e<bs){bs=e;best=[A,B]}}p.teams=best;p.pick=null}
function bbMode(m){const p=BBP;p.mode=m;if(m===3){p.stage='out';p.sel='b0'}else{bbDeal();p.stage='teams';p.sel='go'}}
function bbNext(){const p=BBP;if(p.stage==='out'){if(p.out.size!==4){bbCardSay('RAHUL',`Kick out ${4-p.out.size} more. Not me, obviously.`);bbSound('buzz');return}bbDeal();p.stage='teams';p.sel='go';return}
 const s=bbSave(),{mode,teams}=p,outs=mode===3?BB_BOYS.filter(b=>p.out.has(b.name)):[];if(mode===3)s.out=[...p.out];closeLineup();bbStart(mode,teams,outs)}
function bbBack(){const p=BBP;if(p.stage==='mode')closeLineup();else if(p.stage==='out'||p.mode===5){p.stage='mode';p.sel='m'+p.mode}else{p.stage='out';p.sel='go'}}
function bbSwap(side,i){const p=BBP,k=p.pick;if(!k||k.side===side){p.pick=k&&k.i===i?null:{side,i};return}const a=p.teams[k.side],b=p.teams[side],t=a[k.i];a[k.i]=b[i];b[i]=t;p.pick=null;bbSound('catch')}
// everything on the page that can be pressed
function bbHot(){const p=BBP,L=[],add=(id,x,y,w,h,go)=>L.push({id,x,y,w,h,go}),bx=BBL.x,by=BBL.y;
 if(p.stage==='mode'){add('m3',bx+40,by+140,445,390,()=>bbMode(3));add('m5',bx+515,by+140,445,390,()=>bbMode(5));add('back',bx+400,by+558,200,50,bbBack);return L}
 if(p.stage==='out'){BB_BOYS.forEach((b,i)=>add('b'+i,bx+26+(i%5)*191,by+112+Math.floor(i/5)*222,184,212,()=>bbKick(b)));add('go',bx+26+4*191,by+112+222+92,184,64,bbNext);add('back',bx+26+4*191,by+112+222+164,184,48,bbBack);return L}
 const n=p.mode,w=184,g=n===5?7:26,x0=bx+(BBL.w-(n*w+(n-1)*g))/2;p.teams[0].forEach((b,i)=>add('a'+i,x0+(i+1)*(w+g),by+104,w,196,()=>bbSwap(0,i)));p.teams[1].forEach((b,i)=>add('z'+i,x0+i*(w+g),by+344,w,196,()=>bbSwap(1,i)));
 add('shuffle',bx+150,by+564,220,52,()=>{bbDeal();bbSound('pass')});add('go',bx+390,by+564,260,52,bbNext);add('back',bx+670,by+564,180,52,bbBack);return L}
function lineupKey(k){const L=bbHot(),c=L.find(q=>q.id===BBP.sel)||L[0];if(['escape','p','backspace','x'].includes(k)){bbBack();return}
 if(['enter',' ','e'].includes(k)){c.go();return}
 const d={arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]}[k];if(!d)return;let b=null,bs=1e9;const cx=c.x+c.w/2,cy=c.y+c.h/2;
 for(const q of L){if(q===c)continue;const x1=q.x+q.w/2-cx,y1=q.y+q.h/2-cy,f=x1*d[0]+y1*d[1],s=Math.abs(x1*d[1])+Math.abs(y1*d[0]);if(f<12)continue;const v=f+s*2.2;if(v<bs){bs=v;b=q}}if(b)BBP.sel=b.id}
function lineupTap(px,py){const q=bbHot().find(q=>inR(px,py,q));if(q){BBP.sel=q.id;q.go()}else if(!inR(px,py,BBL))closeLineup()}
c.addEventListener('pointermove',e=>{if(!BBP||screen!=='game'||page!=='lineup')return;const d=pxr(),q=bbHot().find(q=>inR((e.clientX*d-ox)/S,(e.clientY*d-oy)/S,q));if(q)BBP.sel=q.id});
// a boy's head and shoulders
function bbFace(b,cx,cy,k,col){const l=b.look,sk=l.skin||'#a96f48';x.save();x.translate(cx,cy);x.scale(k*b.size,k*b.size);x.beginPath();x.moveTo(-38,56);x.quadraticCurveTo(-36,24,-12,20);x.lineTo(12,20);x.quadraticCurveTo(36,24,38,56);x.closePath();x.fillStyle=col||l.shirt;x.fill();
 x.fillStyle=sk;x.fillRect(-9,8,18,18);x.beginPath();x.ellipse(0,-6,20,24,0,0,7);x.fill();for(const s of [-1,1]){x.beginPath();x.ellipse(s*20,-4,4,6,0,0,7);x.fill()}
 x.fillStyle=l.hair;x.beginPath();x.moveTo(-22,-8);x.quadraticCurveTo(-24,-34,0,-34);x.quadraticCurveTo(24,-34,22,-8);x.quadraticCurveTo(16,-20,4,-19);x.quadraticCurveTo(-12,-19,-22,-8);x.fill();
 x.fillStyle='#1c1410';for(const s of [-1,1]){x.beginPath();x.arc(s*7.5,-4,2.3,0,7);x.fill();x.fillRect(s*7.5-5,-11,10,2)}x.strokeStyle='rgba(60,24,16,.75)';x.lineWidth=2;x.beginPath();x.arc(0,3,7,.35,Math.PI-.35);x.stroke();x.restore()}
const BB_BARS=[['3PT','three'],['DRIVE','drv'],['PASS','pas'],['DEF','def'],['REB','reb']];
function bbCard(q,b,o={}){const on=BBP.sel===q.id,out=o.out,sh=BBP.say&&BBP.say.name===b.name&&b.stays?Math.sin(performance.now()/22)*Math.max(0,1-(performance.now()-BBP.say.at)/450)*7:0;x.save();x.translate(sh,0);
 rr(q.x,q.y,q.w,q.h,10,out?'#1d1512':o.col?'#2a2018':'#33261a',on?'#ffe14d':o.lit?'#7ff0ad':o.col||'#6a5230',on?4:o.lit?4:2);if(out)x.globalAlpha=.42;
 bbFace(b,q.x+44,q.y+54,.86,o.col);fitLabel(b.name,q.x+90,q.y+36,20,'#fff4d6','left',62);label('OVR '+BB_ALL(b),q.x+90,q.y+58,14,'#ffe14d','left');if(b.stays)fitLabel('STAYS IN',q.x+90,q.y+76,12,'#7ff0ad','left',88);
 fitLabel(b.tag,q.x+q.w/2,q.y+112,11.5,'#d8c49a','center',q.w-14);
 BB_BARS.forEach(([n,k],i)=>{const y=q.y+126+i*(q.h>200?16:13.5),v=b.r[k];label(n,q.x+12,y+9,10.5,'#cbb68c','left');rect(q.x+58,y+1,84,8,'#1a120b');rect(q.x+58,y+1,84*(v-60)/40,8,v>=97?'#ffe14d':v>=93?'#7ff0ad':'#6fb4e8');label(''+v,q.x+q.w-12,y+10,11,'#fff4d6','right')});
 x.restore();if(out){x.save();x.translate(q.x+q.w/2,q.y+92);x.rotate(-.16);rr(-78,-20,156,38,6,'rgba(190,36,24,.94)','#ffd9c2',2);label('KICKED OUT',0,8,20,'#fff4d6');x.restore()}}
function bbBtn(q,txt,col,dim){const on=BBP.sel===q.id;rr(q.x,q.y,q.w,q.h,8,dim?'#4a3c28':col,on?'#ffe14d':'#1a120b',on?4:2);fitLabel(txt,q.x+q.w/2,q.y+q.h/2+7,20,dim?'#a8946c':'#fff4d6','center',q.w-20)}
// a little picture of the court: half of it, or all
function bbMini(px,py,w,h,full){rect(px,py,w,h,'#276a61');const m=8,X=px+m,Y=py+m,A=w-2*m,B=h-2*m;rect(X,Y,A,B,'#a34d33');x.save();x.beginPath();x.rect(X,Y,A,B);x.clip();x.strokeStyle='#f4f1e6';x.lineWidth=2;x.strokeRect(X,Y,A,B);const cy=Y+B/2,L=full?A/28:A/14;
 if(full){line([[X+A/2,Y],[X+A/2,Y+B]],'#f4f1e6',2);x.beginPath();x.arc(X+A/2,cy,L*1.8,0,7);x.stroke()}for(const s of full?[1,-1]:[-1]){const e=s>0?X:X+A,r=e+s*L*1.57;x.beginPath();x.arc(r,cy,L*6.75,0,7);x.stroke();rect(s>0?e:e-L*5.8,cy-L*2.45,L*5.8,L*4.9,'#276a61');x.strokeRect(s>0?e:e-L*5.8,cy-L*2.45,L*5.8,L*4.9);x.beginPath();x.arc(r,cy,4,0,7);x.strokeStyle='#ff8a3a';x.stroke();x.strokeStyle='#f4f1e6'}
 const D=(u,v,c)=>disc(X+A*u,cy+B*v,6,c);if(full){for(const [u,v] of [[.60,0],[.68,-.3],[.68,.3],[.9,-.42],[.86,.2]])D(u,v,BB_BLUE);for(const [u,v] of [[.67,0],[.75,-.24],[.75,.24],[.92,-.3],[.91,.1]])D(u,v,BB_REDD)}else{for(const [u,v] of [[.34,0],[.5,-.36],[.5,.36]])D(u,v,BB_BLUE);for(const [u,v] of [[.46,0],[.6,-.26],[.6,.26]])D(u,v,BB_REDD)}x.restore()}
function lineupScreen(){const p=BBP;if(!p)return;const now=performance.now(),{x:bx,y:by,w,h}=BBL,cx=bx+w/2,L=bbHot(),at=id=>L.find(q=>q.id===id),s=bbSave();rect(0,0,W,H,'rgba(8,5,2,.80)');rr(bx,by,w,h,14,'#1c140c','#d8742a',3);
 if(p.stage==='mode'){label('HOOPS PARK',cx,by+50,38,'#ffb060');label(s.w||s.l?`${s.w} WON · ${s.l} LOST · ${s.pts} POINTS IN ALL · BEST GAME ${s.hi}`:'NINE BOYS, ONE BALL, AND THEY CAN ALL PLAY',cx,by+82,16,'#e8dcc0');label('WHAT ARE WE PLAYING?',cx,by+118,18,'#d8c49a');
  for(const m of [3,5]){const q=at('m'+m),on=p.sel===q.id,M=BB_MODES[m];rr(q.x,q.y,q.w,q.h,12,on?'#4a3218':'#33261a',on?'#ffe14d':'#6a5230',on?4:2);label(M.name,q.x+q.w/2,q.y+52,42,'#fff4d6');bbMini(q.x+(m===5?22:92),q.y+74,m===5?400:260,206,m===5);
   label(`${M.court} · FIRST TO ${M.to}`,q.x+q.w/2,q.y+314,19,'#ffb060');label(m===5?'ALL NINE OF THEM, AND YOU':'YOU HAVE TO KICK OUT FOUR OF THEM',q.x+q.w/2,q.y+342,15,'#e8dcc0');label(`WIN AND THE LOSERS PAY ${rupees(M.prize)}`,q.x+q.w/2,q.y+368,13,'#7ff0ad')}
  bbBtn(at('back'),'NOT NOW','#5a4630')}
 else if(p.stage==='out'){label('WHO GETS KICKED OUT?',cx,by+44,30,'#ffb060');label('3 ON 3 NEEDS SIX. YOU ARE ONE OF THEM, SO FOUR OF THE NINE HAVE TO SIT ON THE STEPS',cx,by+74,14.5,'#e8dcc0');for(let i=0;i<4;i++)disc(cx-36+i*24,by+93,7,i<p.out.size?'#e8432e':'#4a3a22');
  BB_BOYS.forEach((b,i)=>bbCard(at('b'+i),b,{out:p.out.has(b.name)}));const g=at('go'),k=4-p.out.size;label(k?`${k} MORE`:'THAT IS SIX',g.x+g.w/2,g.y-46,26,k?'#ff8a70':'#7ff0ad');label(k?'TO KICK OUT':'LET US PLAY',g.x+g.w/2,g.y-20,14,'#e8dcc0');bbBtn(g,'PICK THE TEAMS','#2e7d32',k>0);bbBtn(at('back'),'BACK','#5a4630')}
 else{const n=p.mode,M=BB_MODES[n],a0=at('a0'),z0=at('z0'),g=n===5?7:26;label(`${M.name}  ·  ${M.court}  ·  FIRST TO ${M.to}`,cx,by+42,26,'#ffb060');label('YOUR TEAM',a0.x-184-g,by+94,18,'#8fc4f4','left');label('THEIR TEAM',z0.x,by+334,18,'#ff9a84','left');
  label(p.pick?'NOW SOMEBODY FROM THE OTHER TEAM, AND THEY SWAP PLACES':`${keyOrTap('CHOOSE','TAP')} ONE BOY FROM EACH TEAM TO SWAP THEM`,cx,by+70,13.5,p.pick?'#7ff0ad':'#d8c49a');
  const me={x:a0.x-184-g,y:a0.y,w:184,h:196};rr(me.x,me.y,me.w,me.h,10,'#182a3c',BB_BLUE,3);bbFace({look:{shirt:BB_BLUE,hair:'#17110d',skin:'#a96f48'},size:1},me.x+me.w/2,me.y+74,1.25,BB_BLUE);label('YOU',me.x+me.w/2,me.y+172,26,'#8fc4f4');
  p.teams[0].forEach((b,i)=>bbCard(at('a'+i),b,{col:BB_BLUE,lit:p.pick&&p.pick.side===0&&p.pick.i===i}));p.teams[1].forEach((b,i)=>bbCard(at('z'+i),b,{col:BB_REDD,lit:p.pick&&p.pick.side===1&&p.pick.i===i}));bbBtn(at('shuffle'),'SHUFFLE','#6a4a1c');bbBtn(at('go'),'PLAY BALL','#2e7d32');bbBtn(at('back'),'BACK','#5a4630')}
 const q=p.say,i=q?BB_BOYS.findIndex(b=>b.name===q.name):-1,c2=i>=0&&p.stage==='out'?at('b'+i):null;if(q&&c2&&now-q.at<2600){x.save();x.globalAlpha=Math.min(1,(2600-(now-q.at))/300);x.font='bold 18px system-ui,sans-serif';const tw=x.measureText(q.text).width+30,X=Math.max(bx+8,Math.min(bx+w-tw-8,c2.x+c2.w/2-tw/2)),Y=c2.y-16;rr(X,Y-26,tw,40,10,'#fff4d6','#1a120b',2);poly([[c2.x+c2.w/2-9,Y+13],[c2.x+c2.w/2+9,Y+13],[c2.x+c2.w/2,Y+27]],'#fff4d6');label(q.text,X+tw/2,Y,18,'#1a120b');x.restore()}
 label(keyOrTap('ARROWS OR MOUSE · ENTER · ESC: BACK',''),bx+w-16,by+h-10,11,'#8a7650','right')}
// ---------- your hands: moving, shooting, passing, reaching ----------
const bbView=()=>V3.on&&V3.bbYaw?V3.bbYaw():-Math.PI/2;   // which way is up on the screen
function bbStick(){const on=(...k)=>k.some(v=>held.has(v))?1:0;let dx=on('d','arrowright')-on('a','arrowleft'),dy=on('s','arrowdown')-on('w','arrowup'),run=on('shift')||joyFull();
 if(!dx&&!dy&&joy&&Math.hypot(joy.dx,joy.dy)>.15){dx=joy.dx;dy=joy.dy}if(!dx&&!dy&&padMove){dx=padMove.dx;dy=padMove.dy}
 const l=Math.hypot(dx,dy);if(!l)return null;const a=bbView(),c=Math.cos(a),n=Math.sin(a),k=Math.min(1,l)/l;return{x:(-dy*c-dx*n)*k,y:(-dy*n+dx*c)*k,run}}
function bbHands(q){const G2=BBG,s=bbStick(),b=G2.ball,has=bbHas(0);q.wx=q.wy=0;if(has&&G2.phase==='dead'){const w=bbWalkTo();if(w)bbGo(q,w.x,w.y,400);return}   // you stand still with a dead ball, once you are where it is checked
 if(G2.phase==='intro'||G2.phase==='over'||q.act&&['shot','lay','dunk','stumble'].includes(q.act.k))return;
 if(s){const v=has?(s.run?472:290):s.run?505:315;q.wx=s.x*v;q.wy=s.y*v;q.aim=Math.atan2(s.y,s.x);return}
 if(b.st==='pass'&&b.to===0){const d=Math.hypot(b.x1-q.x,b.y1-q.y);if(d>20)bbGo(q,b.x1,b.y1,300)}}   // a pass is coming: you step to it yourself
// the words on the two round buttons of the touch screen (js/touch.js)
function bbWord(k){const b=BBG.ball,on=bbHas(0),us=b.st==='held'&&BBG.pl[b.by].team===0||b.st==='pass'&&BBG.pl[b.to].team===0;if(BBG.phase==='dead')return on?'CHECK':k==='pass'&&BBG.mode===5&&BBG.next.team===0?'CALL':'';return k==='shoot'?BBG.phase==='over'?'DONE':on?'SHOOT':'JUMP':on?'PASS':us?'CALL':'STEAL'}
const bbPlaying=()=>!!BBG&&area==='dharavi'&&!driving;
// who the pass would go to: whoever you point at with the stick, or face
function bbPick(){const q=bbMe(),s=bbStick(),a=s?Math.atan2(s.y,s.x):q.ang;let best=null,bs=-9;for(const t of bbMates(q)){if(bbOut(t))continue;const g=Math.atan2(t.y-q.y,t.x-q.x),v=Math.cos(g-a)-bbD(t,q)/4200+(s?0:bbCl(1-bbContest(t,1))*.35);if(v>bs){bs=v;best=t}}return best}
const bbClock=()=>BBG.clk+Math.min(60,performance.now()-BBG.frameAt)*BBG.scale;   // the exact moment, between two pictures
function bbPress(){const G2=BBG;if(paused||salimCut||call.phase==='talk'||inChapter())return;const q=bbMe(),now=performance.now();
 if(G2.phase==='over'){if(now-G2.overAt>350)bbClose();return}if(G2.phase==='dead'){bbCheckNow();return}if(G2.phase!=='live'||G2.auto)return;G2.pressAt=now;
 if(!bbHas(0)){if(!q.act||q.act.k==='reach')bbJump(q,392);return}
 if(G2.meter){bbLift(1);return}if(q.act&&q.act.k!=='pass'&&q.act.k!=='cheer'||q.z>0)return;q.act=null;
 if(G2.clear){bbPop('CLEAR IT FIRST','#ffe7a8','OUT PAST THE THREE-POINT LINE, THEN COME BACK',1300);return}
 const r=bbRim(0),d=bbD(q,r),v=Math.hypot(q.vx,q.vy),to=v>1?(q.vx*(r.x-q.x)+q.vy*(r.y-q.y))/(v*(d||1)):0;
 if(d<330&&d>88&&v>360&&to>.55)bbShot(q,'dunk');else if(d<118||d<235&&v>150&&to>.45)bbShot(q,'lay');else bbShot(q,'jump');if(G2.meter)G2.meter.pid=bbPid}
// let go. A short press only starts the meter: then the next press lets go
function bbLift(again){const G2=BBG;if(!G2||!G2.meter||paused)return;const m=G2.meter,q=bbMe();if(!again&&performance.now()-m.at<170){m.tap=1;return}if(!again&&m.tap)return;const a=q.act;if(!a||a.k!=='shot'||a.done||!bbHas(0)){G2.meter=null;return}
 if(!a.up){a.up=1;a.x=q.x;a.y=q.y;q.vz=300;q.z=.1}bbFire(q,bbClock()-a.t0-BB_GREEN)}
function bbAlt(){const G2=BBG;if(paused||salimCut||call.phase==='talk'||inChapter())return;const q=bbMe(),b=G2.ball;if(G2.phase==='over'){bbPress();return}if(G2.auto)return;
 if(G2.phase==='dead'){if(!bbCheckNow()&&G2.mode===5&&G2.next.team===0){G2.callAt=G2.clk;q.say=null;G2.callPop=performance.now();bbSound('call')}return}if(G2.phase!=='live')return;
 if(bbHas(0)){if(q.act&&['lay','dunk'].includes(q.act.k)||q.act&&q.act.done)return;const t=bbPick();if(!t)return;q.act=null;q.z=Math.max(0,q.z);const r=bbRim(0),e=bbD(t,r),in2=t.vx*(r.x-t.x)+t.vy*(r.y-t.y)>140*e;bbPass(q,t.i,!t.act&&!G2.clear&&e<360&&e>70&&in2&&bbContest(t)<.6);return}
 if(b.st==='held'&&G2.pl[b.by].team===0||b.st==='pass'&&G2.pl[b.to].team===0){G2.callAt=G2.clk;q.say=null;G2.callPop=performance.now();bbSound('call');return}
 bbReach(q)}
function bbClose(){const G2=BBG;if(!G2)return;BBG=null;think(G2.winner===0?`Beat them ${G2.score[0]}-${G2.score[1]}. ${rupees(BB_MODES[G2.mode].prize)} in my pocket and my legs are gone.`:`Lost ${G2.score[0]}-${G2.score[1]}. One more game. Tomorrow. Maybe.`,3600)}
{const a0=advance;advance=function(){if(BBG&&!paused){bbPress();return}if(bbNear()&&!paused&&!salimCut&&call.phase!=='talk'&&!inChapter()){if(typeof WS!=='undefined'&&WS.stars){think('Not with the police after me.',2200);return}openLineup();return}a0()}}
{const a0=attack;attack=function(){if(bbPlaying()&&!paused){bbAlt();return}a0()}}
let bbMouse=0,bbPid=null;c.addEventListener('pointerdown',e=>{bbMouse=e.button||0;bbPid=e.pointerId;setTimeout(()=>bbPid=null)},true);   // (which finger it was: only that one lets go of the shot)
{const a0=attackAt;attackAt=function(px,py){if(bbPlaying()&&!paused){if(bbMouse===2)bbAlt();else bbPress();return}a0(px,py)}}
for(const k of ['pointerup','pointercancel','mouseup'])addEventListener(k,e=>{const m=BBG&&BBG.meter;if(m&&m.pid!=null&&(k==='mouseup'?e.button===0&&!byTouch():e.pointerId===m.pid))bbLift()});
addEventListener('keyup',e=>{if(BBG&&['e',' ','enter'].includes(e.key.toLowerCase()))bbLift()});
addEventListener('contextmenu',e=>{if(BBG)e.preventDefault()});
{const w0=openWheel;openWheel=function(){if(bbPlaying())return;w0()}}   // no weapons on the court
{const p0=pickTarget;pickTarget=function(){return BBG?null:p0()}}
// ---------- sounds: each made once, then kept ----------
const BB_SND={};function bbSound(kind,at){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted)return;let vol=1;if(at&&at.x!=null&&at!==P){const d=Math.hypot(at.x-P.x,at.y-P.y);vol=Math.max(.08,1-d/1500)*.7}
 const sr=audio.sampleRate;let L=BB_SND[kind];if(!L){const len={cheer:1.5,buzz:.6,dunk:.9,rim:.5,swish:.38,beat:.35,call:.2}[kind]||.16,buf=L=BB_SND[kind]=audio.createBuffer(1,Math.floor(sr*len),sr),ch=buf.getChannelData(0);let lp=0;
  for(let i=0;i<ch.length;i++){const t=i/sr,r=Math.random()*2-1;lp+=(r-lp)*.25;const w=f=>Math.sin(t*2*Math.PI*f);
   ch[i]=kind==='bounce'?w(118-t*260)*Math.exp(-t*34)*.7+w(410)*Math.exp(-t*70)*.12:kind==='swish'?(r-lp)*.42*Math.sin(Math.min(1,t/.30)*Math.PI)*(t<.30?1:0):kind==='rim'?(w(523)+w(787)*.6+w(1190)*.35)*Math.exp(-t*13)*.30+r*Math.exp(-t*80)*.35:
    kind==='dunk'?(w(74-t*30)*Math.exp(-t*9)+(w(430)+w(655)*.6)*Math.exp(-t*7)*.35+r*Math.exp(-t*28)*.5)*.8:kind==='cheer'?lp*.85*Math.sin(Math.min(1,t/1.5)*Math.PI)*(1+.35*w(5))+w(560+Math.sin(t*9)*60)*.05*Math.exp(-t*1.4):
    kind==='buzz'?Math.sign(w(150))*.17*(t<.5?1:Math.max(0,1-(t-.5)*10)):kind==='beat'?w(55)*(Math.exp(-t*18)+(t>.16?Math.exp(-(t-.16)*18)*.8:0))*.9:kind==='slap'?r*Math.exp(-t*42)*.6:kind==='call'?(w(1760)*(t<.07||t>.10?1:0))*.12*Math.exp(-t*6):kind==='pass'?r*.16*Math.sin(t/.16*Math.PI):r*Math.exp(-t*62)*.4}}
 const s=audio.createBufferSource(),g=audio.createGain();s.buffer=L;g.gain.value=.55*vol;if(kind==='bounce')s.playbackRate.value=.94+Math.random()*.12;s.connect(g);g.connect(audio.destination);s.start()}catch(e){}}
// ---------- the flat view ----------
const bbShirt=q=>q.fl||(q.fl={...q.look,shirt:q.team?BB_REDD:BB_BLUE});
const bbInView=()=>area==='dharavi'&&HOOPS.on&&Math.abs(HOOPS.mid.x-(camX+W/2))<W/2+1900&&Math.abs(HOOPS.mid.y-(camY+H/2))<H/2+1300;
function bbDisc(b,big=1){const r=BB_R*1.25*big*(1+b.z/520);bbOrange(G,b.x,b.y,r,b.spin||0)}
function bbOrange(g,px,py,r,a){g.save();g.translate(px,py);g.rotate(a);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#e07b2a';g.fill();g.strokeStyle='#3a1c0c';g.lineWidth=Math.max(1.2,r*.12);g.stroke();g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();for(const s of [-1,1]){g.beginPath();g.arc(s*r*1.35,0,r*.95,s>0?Math.PI*.74:-Math.PI*.26,s>0?Math.PI*1.26:Math.PI*.26);g.stroke()}g.restore()}
const bbDark=b=>gd(b.x+4+b.z*.10,b.y+6+b.z*.14,Math.max(7,14-b.z/70),`rgba(0,0,0,${Math.max(.10,.30-b.z/2200)})`);
function bbGround(){if(V3.recording){if(V3.live.ball5)V3.live.ball5(performance.now()/1000);return}if(!bbInView())return;const t=performance.now()/1000;
 if(!BBG){const w=bbWarm(t);for(const q of w.list)person(q.x,q.y,q.ang,q.b.look,t,false);bbDark(w.ball);return}
 const G2=BBG;AQ_HOOPS.filter(k=>!BB_BOYS.some(b=>b.k===k)).forEach((k,i)=>{const s=bbSeat(i);person(s.x,s.y,Math.PI/2,k.look,t,false)});G2.outs.forEach((o,i)=>{const s=bbSeat(i,1);o.x=s.x;o.y=s.y;person(s.x,s.y,Math.PI/2,o.look,t,false)});
 for(const q of G2.pl){const col=q.team?'rgba(232,80,58,.95)':'rgba(80,160,235,.95)';G.strokeStyle=q.i?col:'#ffe14d';G.lineWidth=q.i?5:7;G.beginPath();G.arc(q.x,q.y,31,0,7);G.stroke();if(q.z>2){gd(q.x+4+q.z*.1,q.y+6+q.z*.15,20,'rgba(0,0,0,.28)')}}
 bbMarks();bbDark(G2.ball);
 for(const q of G2.pl){if(!q.i)continue;const k=1+q.z/260,st=bbOut(q);G.save();G.translate(q.x,q.y);G.scale(k,k);person(0,0,q.ang+(st?Math.sin(t*14)*.4:0),bbShirt(q),t,q.moving);G.restore()}}
// rings on the ground, in both views: who you guard, who the pass goes to, where a rebound comes down
// where you are wanted for a check, as long as you are not there
function bbSpot(){const G2=BBG,R=G2.re;if(!R||G2.phase!=='dead'||R.kind!=='check'||G2.auto)return null;const s=R.top===0?q0(bbRim(0)):R.def===0?bbMeet():null,q=G2.pl[0];return s&&!bbHas(0)&&!(G2.ball.st==='pass'&&G2.ball.to===0)&&(R.top===0?!bbTopped(q):bbD(q,s)>(R.step==='ready'?140:200))?s:null}
function bbMarks(){const G2=BBG,b=G2.ball,t=performance.now()/1000;if(G2.phase!=='live'&&G2.phase!=='dead')return;const ring=(q,r,col,w,d)=>{G.strokeStyle=col;G.lineWidth=w;if(d)G.setLineDash(d);G.beginPath();G.arc(q.x,q.y,r,0,7);G.stroke();if(d)G.setLineDash([])};
 if(G2.off===1&&G2.man[0]!=null){const m=G2.pl[G2.man[0]];ring(m,40+Math.sin(t*5)*3,'rgba(255,225,77,.9)',5,[14,10])}
 if(bbHas(0)&&G2.phase==='live'){const p=bbPick();if(p)ring(p,40+Math.sin(t*6)*3,'rgba(127,240,173,.95)',6,[14,10])}
 {const s=bbSpot();if(s){ring(s,62+Math.sin(t*6)*6,'rgba(255,225,77,.95)',8);ring(s,34,'rgba(255,225,77,.6)',5)}}
 if(b.st==='loose'&&b.reb!=null&&G2.phase==='live'){const L=bbLand(b);ring(L,34,'rgba(255,255,255,.75)',5)}
 if(G2.clear&&G2.off===0){const r=bbRim(0);G.strokeStyle=`rgba(255,225,77,${.55+.35*Math.sin(t*7)})`;G.lineWidth=14;G.beginPath();G.arc(r.x,r.y,BB_ARC,Math.PI-1.35,Math.PI+1.35);G.stroke()}}
function bbOver(){if(V3.recording||!bbInView())return;const now=performance.now(),t=now/1000,rim=(r,e)=>{G.strokeStyle='#ff7a2a';G.lineWidth=8;G.beginPath();G.arc(r.x,r.y,24+(e||0),0,7);G.stroke()};
 if(!BBG){const w=bbWarm(t);bbDisc(w.ball);if(w.swish>=0)rim(BB_RIMS[1],Math.sin(w.swish*10)*5);return}
 const G2=BBG,b=G2.ball;bbDisc(b);const n=G2.net;if(n&&now-n.at<350)rim(n.r,Math.sin((now-n.at)/40)*5);
 for(const q of G2.pl)if(q.i)gt(q.name,q.x,q.y-50-q.z*.2,19,q.team?'#ffb3a4':'#a8d4ff');if(bbHas(0)||!G2.pl[0].z){}else gt('▲',P.x,P.y-46,22,'#ffe14d');
 if(G2.off===1&&G2.man[0]!=null&&G2.phase==='live'){const m=G2.pl[G2.man[0]];gt('YOUR MAN',m.x,m.y+64,15,'#ffe14d')}
 for(const q of G2.pl.concat(G2.outs))bbBubble(q,now)}
function bbBubble(q,now){if(!q.say||now-q.say.at>=2500)return;G.font='bold 21px system-ui,sans-serif';const tw=G.measureText(q.say.text).width+26,bx=Math.max(camX+16+tw/2,Math.min(camX+W-16-tw/2,q.x)),y=Math.max(camY+120,q.y-112);G.globalAlpha=Math.min(1,(2500-(now-q.say.at))/300);gr(bx-tw/2,y-28,tw,40,'rgba(18,13,8,.88)');gt(q.say.text,bx,y,21,'#fff4d6');G.globalAlpha=1}
{const s0=drawScorch;drawScorch=function(){s0();bbGround()}}
{const m0=mainlandStations;mainlandStations=function(){m0();bbOver()}}
{const f0=follow,F={x:0,y:0,at:0};follow=function(snap){if(!bbPlaying()){f0(snap);F.at=0;return}const G2=BBG,b=G2.ball,r=bbRim(G2.off),now=performance.now(),dt=Math.min(.1,(now-F.at)/1000);let fx=P.x*.50+b.x*.32+r.x*.18,fy=P.y*.55+b.y*.35+r.y*.10;fx=Math.max(P.x-W*.40,Math.min(P.x+W*.40,fx));fy=Math.max(P.y-H*.36,Math.min(P.y+H*.36,fy));   // you, the ball and the hoop in one picture
 if(snap||!F.at){F.x=fx;F.y=fy}else{const k=1-Math.exp(-dt*4.5);F.x+=(fx-F.x)*k;F.y+=(fy-F.y)*k}F.at=now;let ox2=0,oy2=0;const sh=G2.shake;if(sh&&now-sh.at<sh.ms){const e=(now-sh.at)/1000,a=sh.amp*(1-(now-sh.at)/sh.ms)**2;ox2=Math.sin(e*61)*a;oy2=Math.sin(e*77+1)*a}
 camX=Math.round((F.x-W/2+ox2)*S)/S;camY=Math.round((F.y-H/2+oy2)*S)/S}}
// ---------- the score board and the meter ----------
function bbHud(){if(screen!=='game'||paused)return;const now=performance.now();
 if(!BBG){if(bbNear())aqPrompt(BB_WARM.x,BB_WARM.y+300,`${K('E')}: PLAY BASKETBALL (3 ON 3 OR 5 ON 5)`);return}
 if(!bbPlaying())return;const G2=BBG,b=G2.ball,q=bbMe(),M=BB_MODES[G2.mode],bars=G2.lb>.02,bh=Math.round(70*G2.lb);
 if(bars){rect(0,0,W,bh,'#000');rect(0,H-bh,W,bh,'#000')}
 if(G2.phase==='intro'){const e=now-G2.startAt;x.save();x.globalAlpha=cl(e/250)*cl((2300-e)/250);x.textAlign='center';x.font='900 84px system-ui,sans-serif';x.lineWidth=14;x.lineJoin='round';x.strokeStyle='#1a0c04';x.strokeText(M.name,640,H/2-60);x.fillStyle='#ffb060';x.fillText(M.name,640,H/2-60);label(`FIRST TO ${M.to} · YOUR BALL`,640,H/2-20,24,'#fff4d6');x.restore();
  if(e<420){x.save();x.globalAlpha=1-e/420;rect(0,0,W,H,'#000000');x.restore()}return}
 if(G2.phase==='over'){bbSummary();return}
 // the score
 const by=Math.max(GAP,bh*0+GAP),bw=430,bx=640-bw/2,left=bbLeft();if(!(bars&&G2.lb>.5&&G2.phase!=='won')){rr(bx,by,bw,56,8,'rgba(16,11,6,.90)','#d8742a',2);rr(bx+5,by+5,136,46,5,BB_BLUE);rr(bx+bw-141,by+5,136,46,5,BB_REDD);label('YOU',bx+17,by+34,17,'#e6f2ff','left');label(''+G2.score[0],bx+130,by+40,34,'#ffffff','right');label('THEM',bx+bw-17,by+34,17,'#ffe9e4','right');label(''+G2.score[1],bx+bw-130,by+40,34,'#ffffff','left');
  label(`FIRST TO ${M.to}`,640,by+20,12,'#e8dcc0');label(G2.phase==='live'?''+Math.ceil(left):'–',640,by+47,24,left<5&&G2.phase==='live'?'#ff6a4a':'#ffe14d');
  if(G2.off===0?1:0)poly([[bx-14,by+20],[bx-4,by+28],[bx-14,by+36]],'#8fc4f4');else poly([[bx+bw+14,by+20],[bx+bw+4,by+28],[bx+bw+14,by+36]],'#ff9a84');   // whose ball it is
  const gp=G2.score.map(s=>s+3>=M.to);if(G2.phase!=='won'&&(gp[0]||gp[1]))label(gp[0]&&gp[1]?'NEXT BASKET COULD WIN IT':gp[0]?'YOU ARE ONE SHOT AWAY':'THEY ARE ONE SHOT AWAY',640,by+75,14,gp[0]?'#ffe14d':'#ff8a70')}
 const X=P.x-camX,Y=P.y-camY-(V3.on?0:q.z*.2);
 if(G2.meter&&q.act&&q.act.k==='shot'&&!q.act.done){const u=bbCl((bbClock()-q.act.t0)/1040),w=bbWin(q,bbContest(q)),h=128,mx=X+58,my=Y-92,g0=(BB_GREEN-w)/1040,g1=(BB_GREEN+w)/1040;rr(mx-4,my-4,24,h+8,7,'rgba(10,8,4,.88)','#fff4d6',1.6);rect(mx,my+h*(1-g1),16,h*(g1-g0),'#2fbf6a');rect(mx,my+h*(1-u),16,h*u,u>g1?'rgba(232,80,58,.85)':u>g0?'#7ff0ad':'rgba(255,225,77,.88)');rect(mx-3,my+h*(1-u)-2,22,4,'#ffffff')}
 const g=G2.grade;if(g&&now-g.at<900){x.save();x.globalAlpha=cl((900-(now-g.at))/250);const y2=Y-108-(now-g.at)*.03;x.font='900 24px system-ui,sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='rgba(10,8,4,.85)';x.strokeText(g.txt,X,y2);x.fillStyle=g.col;x.fillText(g.txt,X,y2);if(g.c>.55)label('HAND IN YOUR FACE',X,y2+18,12,'#ffb3a4');x.restore()}
 if(G2.callPop&&now-G2.callPop<900)label('OVER HERE!',X,Y-104,20,'#7ff0ad');
 if((!bars||G2.lb<.3)&&(G2.phase==='live'||G2.phase==='dead'))bbHints(q,b);
 const p=G2.pop;if(p){const t=(now-p.at)/p.ms;if(t<1){x.save();x.globalAlpha=cl(t*9)*cl((1-t)*5);const y=H*.30,sc=1+.35*(1-cl((now-p.at)/150)),sz=p.big?56:38;x.translate(640,y);x.scale(sc,sc);x.font=`900 ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineWidth=10;x.lineJoin='round';x.strokeStyle='rgba(16,9,4,.9)';x.strokeText(p.txt,0,0);x.fillStyle=p.col;x.fillText(p.txt,0,0);if(p.sub){x.font='bold 17px system-ui,sans-serif';x.lineWidth=5;x.strokeText(p.sub,0,30);x.fillStyle='#fff4d6';x.fillText(p.sub,0,30)}x.restore()}}}
function bbHints(q,b){const G2=BBG,f=byTouch()&&joyOn();let t='',big='';const F=usingPad?'▢':'F',mine=b.st==='held'&&G2.pl[b.by].team===0||b.st==='pass'&&G2.pl[b.to].team===0;
 if(G2.phase==='dead'){const R=G2.re;if(G2.mode===3){if(bbHas(0)&&bbWalkTo())big=R.top===0?'BACK TO THE TOP OF THE KEY WITH IT':`STEP UP TO ${G2.pl[R.top].name} TO GIVE IT BACK`;else if(bbHas(0)&&R&&R.step==='fetch')big=`${G2.pl[R.top].name} CHECKS IT: YOU THROW IT TO HIM`;else if(bbHas(0)){big='CHECK';t=`${F} OR ${K('E')}: ${R&&R.top===0?'BOUNCE HIM THE BALL TO CHECK IT':'BOUNCE IT BACK, AND PLAY'}`}else if(R&&R.top===0&&bbSpot())big='YOUR BALL: CHECK IT UP AT THE TOP OF THE KEY';else if(R&&R.def===0&&bbSpot())big=`THEIR BALL: MEET ${G2.pl[R.top].name} AT THE TOP OF THE KEY`}
  else t=G2.next.team===0?`GET OPEN FOR THE INBOUND PASS · ${F}: CALL FOR IT`:'GET BACK ON DEFENCE, OR JUMP IN FRONT OF THE INBOUND PASS'}
 else if(bbHas(0)){const p=bbPick();if(G2.clear)big='TAKE IT PAST THE THREE-POINT LINE';t=G2.meter?`LET GO OF ${K('E')} IN THE GREEN`:`${K('E')}: HOLD, LET GO IN THE GREEN · ${F}: PASS${p?' TO '+p.name:''} · ${usingPad?'✕':'SHIFT'}: RUN, AND RUN AT THE RIM TO DUNK`}
 else if(mine)t=`${F}: CALL FOR THE BALL · RUN INTO SPACE`;
 else if(b.st==='shot'||b.st==='loose')t=`${K('E')}: JUMP FOR IT`;
 else{const m=G2.pl[G2.man[0]];t=`${K('E')}: JUMP AND BLOCK · ${F}: STEAL${m?` · STAY BETWEEN ${m.name} AND THE HOOP`:''}`}
 if(q.x<bbPad.x0-60||q.x>bbPad.x1+60||q.y<bbPad.y0-60||q.y>bbPad.y1+60)big='GET BACK ON THE COURT OR THE GAME IS OVER';
 const bar=(s,y,z,col)=>{x.font=`bold ${z}px system-ui,sans-serif`;const w=x.measureText(s).width+z*1.6;rr(640-w/2,y-z*1.12,w,z*1.62,z*.5,'rgba(14,9,5,.58)');label(s,640,y,z,col)};
 if(big)bar(big,H-GAP-46,20,'#ffe14d');if(t&&!f)bar(t,H-GAP-12,15,'#fff4d6')}
function bbSummary(){const G2=BBG,n=G2.mode,won=G2.winner===0,w=900,rh=n===5?27:31,h=196+(n*2+2)*rh,px=640-w/2,py=(H-h)/2,s=bbSave(),val=q=>q.st.pts+q.st.reb*1.2+q.st.ast*1.5+q.st.stl*2+q.st.blk*2,mvp=G2.pl.filter(q=>q.team===G2.winner).reduce((m,q)=>val(q)>val(m)?q:m);
 rect(0,0,W,H,'rgba(8,5,2,.45)');rr(px,py,w,h,12,'rgba(20,14,8,.96)','#d8742a',3);label(won?'YOU WIN':'YOU LOSE',640,py+44,34,won?'#7ff0ad':'#ff8a70');label(`${G2.score[0]}  -  ${G2.score[1]}`,640,py+82,32,'#fff4d6');
 const C=[['PTS',430],['REB',515],['AST',595],['STL',675],['BLK',755],['SHOTS',850]];let y=py+112;for(const t of [0,1]){label(t?'THEM':'YOUR TEAM',px+26,y+rh*.68,14,t?'#ff9a84':'#8fc4f4','left');for(const [a,b2] of C)label(a,px+b2,y+rh*.68,12,'#b89a6a');y+=rh;
  for(const q of G2.pl.filter(q=>q.team===t)){if(!q.i)rect(px+14,y+2,w-28,rh-3,'rgba(47,127,208,.28)');label(q.name+(q===mvp?'  ★ BEST ON THE COURT':''),px+40,y+rh*.70,16,q===mvp?'#ffe14d':'#fff4d6','left');[q.st.pts,q.st.reb,q.st.ast,q.st.stl,q.st.blk,`${q.st.fgm}/${q.st.fga}`].forEach((v,i)=>label(''+v,px+C[i][1],y+rh*.70,16,v===0?'rgba(232,220,192,.45)':'#fff4d6'));y+=rh}}
 label(won?`+${rupees(BB_MODES[n].prize)} FROM THE LOSERS · ${s.w} WON, ${s.l} LOST`:`${s.w} WON, ${s.l} LOST · RAHUL WANTS A REMATCH`,640,py+h-42,15,'#9fd8ff');label(`${K('E')}: DONE`,640,py+h-16,14,'rgba(255,244,214,.8)')}
{const v0=valetHud;valetHud=function(){v0();bbHud()}}
{const m0=minimap,s0=statusBox;minimap=function(){if(!BBG)m0()};statusBox=function(){if(!BBG)s0()}}   // the whole picture is for the court
