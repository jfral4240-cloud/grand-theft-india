// Getting on Bunty's boat, and Moti Tapu. Loaded after bunty.js.
// Once Bunty is aboard (save.atBoat), E at the end of the jetty tries to board: the coast police come down the jetty to
// search you. COOPERATE: they "find" contraband and it costs ₹2,000 (no ₹2,000 on you: they take you in, so it is a
// fight anyway). RESIST: a fight. In the fight Bunty shouts from the boat for you to use Ramu's machine pistol, and has
// something to say about whatever you hurt them with first: the machine pistol, another gun, or an explosive.
// Then a cinematic: the Jai Malhar crossing to Moti Tapu, the syndicate's own little island: one walled compound, the
// house with the green flag, the crew, nothing else. Moti Tapu is its own area ('island'). E at its jetty takes the
// boat back to Worli, and E at Worli's jetty takes you out again (no police after the first time).
// save.copsDone: the police are dealt with (save.copsFought: by fighting). save.motiTapu: you have been to the island.
const COP_LOOK={shirt:'#b39a62',hair:'#15100c',v:60,ph:0};
const COP_NAMES=['INSPECTOR','CONSTABLE','CONSTABLE','CONSTABLE'];
let cops=null;       // {phase:'come'|'talk'|'choice'|'search'|'leave'|'fight'|'won', list:[{x,y,ang,path,i,moving,mob}], at, used:{}, nagAt}
let copChoice=null;  // {pick:0|1, at} while you choose
let voyage=null;     // {at, to:'island'|'worli'} while the boat trip plays
let bShout=null;     // Bunty shouting from the boat: {text, at, big}
let blastNow=false;  // set by blastAt (js/explosions.js) while a blast is hurting people: tells copHit it was an explosive
const BOARD_R=300;
const atWorliBoat=()=>area==='dharavi'&&!!SOUTH&&save.atBoat&&Math.hypot(P.x-BUNTY_BERTH.x,P.y-BUNTY_BERTH.y)<BOARD_R;
const holdStill=()=>!!(voyage||copChoice||cops&&(cops.phase==='come'||cops.phase==='talk'||cops.phase==='search'));
// ---------- the prompt and E ----------
function boatPromptText(){if(paused||salimCut||driving||voyage||cops||doorFade||typeof raidOn==='function'&&raidOn())return null;
 if(atWorliBoat())return save.motiTapu?'TAKE THE BOAT TO MOTI TAPU':'GET ON THE BOAT';
 if(area==='island'&&atIslandBoat()&&isl.mode!=='talk')return 'TAKE THE BOAT BACK TO WORLI';return null}
function boatE(){const t=boatPromptText();if(!t)return false;
 if(area==='island'){startVoyage('worli');return true}
 if(save.copsDone)startVoyage('island');else copsArrive();return true}
function boatPrompt(){const t=boatPromptText();if(!t)return;const txt=K('E')+': '+t,px=P.x-camX,py=P.y-camY+80;
 x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
// ---------- the police come down the jetty ----------
const STOP_LINES=[['INSPECTOR','RUKO! Coast police. Nobody gets on that boat.'],
 ['YOU','Arre, saab. We are just going fishing.'],
 ['INSPECTOR','Fishing. In a speedboat with two outboards, at this hour, with that face.'],
 ['INSPECTOR','Hands where I can see them. We are searching you.']];
function copsArrive(){held.clear();target=null;triggerHeld=false;
 const spots=[];for(let k=0;spots.length<4&&k<40;k++){const s={x:BUNTY_BERTH.x+(spots.length%2?70:-70),y:P.y-230-k*45};if(!worldBlocked(s.x,s.y,R+4)&&!spots.some(o=>Math.hypot(o.x-s.x,o.y-s.y)<110))spots.push(s)}
 while(spots.length<4)spots.push({x:P.x,y:P.y-300-spots.length*90});
 const from={x:BUNTY_BERTH.x,y:P.y-1500},start=worldBlocked(from.x,from.y,R)?{x:P.x,y:P.y-700}:from;
 cops={phase:'come',at:performance.now(),used:{},list:spots.map((s,i)=>{const o={x:start.x+(i%2?40:-40),y:start.y-i*90,ang:Math.PI/2,i:0,name:COP_NAMES[i]};o.path=buntyPath(o,s);return o})};
 dir=-Math.PI/2;think('Police!',1600);
 setTimeout(()=>{if(cops&&cops.phase==='come'){cops.phase='talk';salimCut={lines:STOP_LINES,i:0,at:performance.now()+300,end:()=>{cops.phase='choice';copChoice={pick:0,at:performance.now()}}}}},1500)}
function copStep(o,dt,v){const q=o.path&&o.path[o.i];o.moving=false;if(!q)return true;const d=Math.hypot(q.x-o.x,q.y-o.y);
 if(d<8){o.i++;return o.i>=o.path.length}const s=Math.min(d,v*dt);o.ang=Math.atan2(q.y-o.y,q.x-o.x);o.x+=(q.x-o.x)/d*s;o.y+=(q.y-o.y)/d*s;o.moving=true;return false}
// ---------- the choice ----------
const CHOICES=[['COOPERATE','Let them search you'],['RESIST','Fight your way onto the boat']];
function choiceBoxes(){const w=420,h=150,y=H-56-h-30;return [{x:640-w-20,y,w,h},{x:640+20,y,w,h}]}
function choiceHud(){if(!copChoice)return;const a=cl((performance.now()-copChoice.at)/250);x.save();x.globalAlpha=a;
 rect(0,0,W,56,'#000');rect(0,H-56,W,56,'#000');
 label('THE POLICE WANT TO SEARCH YOU',640,H-56-210,28,'#fff4d6');
 choiceBoxes().forEach((b,i)=>{const on=copChoice.pick===i,[t1,t2]=CHOICES[i];
  rect(b.x,b.y,b.w,b.h,on?'rgba(60,40,12,.96)':'rgba(18,13,8,.9)');x.strokeStyle=on?'#f1d58a':'#6a5634';x.lineWidth=on?5:2;x.strokeRect(b.x,b.y,b.w,b.h);
  label((i+1)+'',b.x+34,b.y+48,26,on?'#f1d58a':'#8a7a5a');label(t1,b.x+b.w/2,b.y+62,38,i?'#ff6a4a':'#7ff0ad');label(t2,b.x+b.w/2,b.y+100,19,'#e8dcc0');
  if(i===0)label('Costs ₹2,000 if they find something',b.x+b.w/2,b.y+130,15,'rgba(255,244,214,.6)');else label('There are four of them, and they are armed',b.x+b.w/2,b.y+130,15,'rgba(255,244,214,.6)')});
 label(usingPad?'◀ ▶ CHOOSE   ·   ✕ CONFIRM':keyOrTap('← → OR 1 / 2 CHOOSE   ·   E / ENTER CONFIRM   ·   OR TAP ONE','TAP ONE'),640,H-22,14,'rgba(255,244,214,.65)');x.restore()}
function choiceKey(k){if(!copChoice)return false;
 if(['arrowleft','a','arrowup','w','1'].includes(k)){copChoice.pick=0;if(k==='1')choose(0);return true}
 if(['arrowright','d','arrowdown','s','2'].includes(k)){copChoice.pick=1;if(k==='2')choose(1);return true}
 if(['e','enter',' '].includes(k)){choose(copChoice.pick);return true}return true}
function choiceTap(px,py){choiceBoxes().forEach((b,i)=>{if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h)choose(i)})}
function choose(i){if(!copChoice||performance.now()-copChoice.at<300)return;copChoice=null;
 if(i===1){cops.phase='talk';salimCut={lines:[['YOU','Search this.'],['INSPECTOR','He is resisting! Take him down!'],['BUNTY','Oho! Here we go!']],i:0,at:performance.now()+200,end:startFight};return}
 const pay=(save.money||0)>=2000;cops.phase='search';
 const lines=[['INSPECTOR','Turn around. Arms out.'],['INSPECTOR','Well, well, well. And what is this little packet?'],['YOU','That is not mine! I have never seen that in my life!'],
  ['INSPECTOR','Of course not. Two thousand rupees says it is not yours. Two thousand says we never saw it.']];
 if(pay)lines.push(['YOU','...Fine. Take it.'],['INSPECTOR','Pleasure doing business. Enjoy your fishing.'],['BUNTY','Cheap at the price. Now get in before they change their minds.']);
 else lines.push(['YOU','I do not have two thousand on me.'],['INSPECTOR','No money? Then you are coming to the station with us. Grab him!'],['BUNTY','Not today, saab! Fight them!']);
 salimCut={lines,i:0,at:performance.now()+200,end:()=>{if(!pay){startFight();return}
  save.money-=2000;save.copsDone=1;writeSave();think('-₹2,000. Bribed the police.',2600);cops.phase='leave';
  for(const o of cops.list){o.path=[{x:o.x,y:o.y-1400}];o.i=0}setTimeout(()=>{if(cops)startVoyage('island')},2200)}}}
// ---------- the fight ----------
const NAGS=['USE YOUR MACHINE PISTOL!','The machine pistol, yaar! What did Ramu sell it to you for?','Spray them! Use the machine pistol!','MACHINE PISTOL! NOW!'];
const REACT={smg:"THAT'S MY BOY!",gun:'I guess that worked.',boom:"HOLY SHIT YOU'RE A MENACE!",melee:'Fists?! They have guns! Use the machine pistol!'};
function shoutB(text,big){bShout={text,at:performance.now(),big}}
function startFight(){const now=performance.now();cops.phase='fight';cops.at=now;cops.ko=koAt;cops.nagAt=now;attackedAt=now;
 for(const o of cops.list){const p={x:o.x,y:o.y,shirt:COP_LOOK.shirt,hair:COP_LOOK.hair,v:60,ph:Math.random()*6,cop:1,gun:true,dmgK:.6,cd:1500,hp:100,name:o.name};
  p.pos={x:o.x,y:o.y,ang:o.ang};p.zone='dharavi';MOB.add(p);provoke(p,p.pos);o.mob=p}
 shoutB('USE YOUR MACHINE PISTOL!',1)}
function copHit(p){if(!cops||cops.phase!=='fight')return;const id=equipped(),k=blastNow||BOMBS[id]?'boom':id==='smg'?'smg':GUNS[id]?'gun':'melee';
 if(cops.used[k])return;cops.used[k]=1;cops.nagAt=performance.now()+2500;if(k!=='melee'||!cops.used.smg)shoutB(REACT[k],k!=='gun')}   // no nagging over his reaction
function endFight(won){const list=cops.list.map(o=>o.mob).filter(Boolean);
 if(!won){for(const p of list)MOB.delete(p);cops=null;return}   // knocked out: they leave you be; try again
 cops.phase='won';save.copsDone=1;save.copsFought=1;writeSave();
 setTimeout(()=>{if(area!=='dharavi'||!cops)return;held.clear();salimCut={lines:[['BUNTY','Get in! Get in! Before the whole police station turns up!']],i:0,at:performance.now()+200,end:()=>startVoyage('island')}},1300)}
function copsTick(dt){if(area!=='dharavi'||!cops)return;const now=performance.now();
 if(cops.phase==='come'||cops.phase==='talk'||cops.phase==='choice'||cops.phase==='search'){
  for(const o of cops.list){if(copStep(o,dt,190))o.ang=Math.atan2(P.y-o.y,P.x-o.x)}return}
 if(cops.phase==='leave'){for(const o of cops.list)copStep(o,dt,170);return}
 if(cops.phase!=='fight')return;
 if(koAt>cops.ko){endFight(false);return}
 const list=cops.list.map(o=>o.mob);
 for(const p of list){if(p.mode==='down'){p.upAt=Infinity;continue}   // a policeman you put down stays down
  if(p.mode!=='fight'){p.mode='fight';p.foe=null}p.contactAt=now;p.calmAt=now+30000}   // and none of them gives up or runs
 if(list.every(p=>p.mode==='down')){endFight(true);return}
 if(!cops.used.smg&&equipped()!=='smg'&&now-cops.nagAt>6500){cops.nagAt=now;shoutB(NAGS[Math.floor(Math.random()*NAGS.length)],1)}}
function copsDraw(t){if(!cops||cops.phase==='fight'||cops.phase==='won')return;
 for(const o of cops.list){if(cops.phase==='leave'&&Math.hypot(o.x-P.x,o.y-P.y)>(V3.on?9000:1300))continue;person(o.x,o.y,o.ang,COP_LOOK,t,o.moving);copCap(o.x,o.y,o.ang)}}
function copCap(px,py,ang,qrt){if(V3.recording)return;G.save();G.translate(px,py);G.rotate(ang);G.scale(SIZE,SIZE);if(qrt){ge(-1,0,15,16,0,'#121417');ge(7,0,6,14,0,'#1d2026');gd(-4,0,3,'#e8b820')}else{ge(-1,0,14,15,0,'#8a6f3c');ge(6,0,6,13,0,'#6b5530');gd(-3,0,3,'#c0392b')}G.restore()}   // the khaki beret (the QRT: a black cap)
function shoutDraw(t){if(V3.recording)return V3.live.shout(t);if(!bShout||!bt)return;const age=performance.now()-bShout.at;if(age>3200)return;
 G.save();G.globalAlpha=cl(Math.min(age/120,(3200-age)/300));G.font='bold 30px system-ui,sans-serif';const tw=G.measureText(bShout.text).width+40,y=bt.y-200;
 gr(bt.x-tw/2,y-36,tw,56,'rgba(18,13,8,.9)');gp([[bt.x-10,y+20],[bt.x+10,y+20],[bt.x,y+36]],'rgba(18,13,8,.9)');gt(bShout.text,bt.x,y+2,30,bShout.big?'#ff8a5a':'#fff4d6');G.restore()}
function shoutHud(){if(!bShout)return;const age=performance.now()-bShout.at;if(age>3200)return;   // and across the top of the screen, in case he is off it
 x.save();x.globalAlpha=cl(Math.min(age/120,(3200-age)/300));const s=bShout.big?30:24;x.font=`bold ${s}px system-ui,sans-serif`;const tw=x.measureText(bShout.text).width+170;
 const z=bShout.big?1+.25*Math.max(0,1-age/180):1;x.translate(640,96);x.scale(z,z);
 rect(-tw/2,-30,tw,58,'rgba(10,8,6,.85)');x.strokeStyle='#7fc8f0';x.lineWidth=2;x.strokeRect(-tw/2,-30,tw,58);label('BUNTY:',-tw/2+20,s*.35,18,'#7fc8f0','left');label(bShout.text,50,s*.35,s,bShout.big?'#ff8a5a':'#fff4d6');x.restore()}
function worliHud(){boatPrompt();choiceHud();if(cops&&cops.phase==='fight'&&!salimCut){const left=cops.list.filter(o=>o.mob.mode!=='down').length;
  label(`POLICE LEFT: ${left}`,640,172,20,'#ff6a4a')}shoutHud()}
function worliDraw(t){if(area!=='dharavi')return;copsDraw(t);shoutDraw(t)}
// ---------- the trip: a cinematic ----------
const VOY={island:[4.6,6.2,6.4],worli:[3.6,5.4]};   // seconds per shot
const voyLen=v=>VOY[v.to].reduce((a,b)=>a+b,0);
function startVoyage(to){held.clear();target=null;triggerHeld=false;if(cops&&cops.phase!=='fight'){cops=null}else if(cops&&cops.phase==='won'){for(const o of cops.list)MOB.delete(o.mob);cops=null}
 bShout=null;voyage={at:performance.now(),to}}
function skipVoyage(){if(!voyage)return;const t=(performance.now()-voyage.at)/1000,L=voyLen(voyage);if(t>1&&t<L-.8)voyage.at=performance.now()-(L-.8)*1000}
function endVoyage(){const to=voyage.to,home=voyage.home;voyage=null;lastStep=performance.now();
 if(to==='island'){area='island';islandArrive();if(home)atYourHouse()}
 else{area='dharavi';P.x=BUNTY_BERTH.x;P.y=BUNTY_BERTH.y-120;dir=-Math.PI/2;follow(true);think('Back at Worli Dock.',2400)}
 save.area=area;save.pos=herePos();saveGame()}
function voyageKey(k){if(['x','enter',' ','e','escape'].includes(k))skipVoyage();return true}
const vEase=q=>q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;
function voyageScene(now){const T=(performance.now()-voyage.at)/1000,shots=VOY[voyage.to],L=voyLen(voyage);
 if(T>=L){endVoyage();house(now);return}
 base('#000');G=x;let s=0,a=0;while(s<shots.length-1&&T>a+shots[s]){a+=shots[s];s++}const u=(T-a)/shots[s],tt=T-a,wt=T;
 const out=voyage.to==='island';
 if(s===0)shotDeck(tt,u,out,wt);else if(s===1)shotSide(tt,u,out,wt,out?'city':'cityNear');else shotIsland(tt,u,wt);
 // film look: grain, vignette, letterbox, cuts to black between shots
 for(let i=0;i<260;i++){const k=i+Math.floor(T*14)*260;x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,230,190,.08)';x.fillRect(rnd(k)*W,rnd(k+.5)*H,2,2)}
 const vg=x.createRadialGradient(640,360,280,640,360,820);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,5,0,.6)');x.fillStyle=vg;x.fillRect(0,0,W,H);
 const bar=78;rect(0,0,W,bar,'#000');rect(0,H-bar,W,bar,'#000');
 const cut=Math.min(tt/.35,(shots[s]-tt)/.35);if(cut<1)shade(1-Math.max(0,cut));if(s===0&&T<.6)shade(1-T/.6);if(T>L-.8)shade((T-(L-.8))/.8);
 if(T>1&&T<L-.8)label(usingPad?'CREATE: SKIP':keyOrTap('X: SKIP','TAP: SKIP'),W-GAP,H-28,13,'rgba(255,244,214,.45)','right');
 G=null;x.restore()}
function seaTop(off,col){rect(0,0,W,H,col||'#1f5a78');   // open water from above, rolling past
 for(let i=0;i<70;i++){const yy=rnd(i)*H,xx=((rnd(i+.3)*1600-off*(.8+rnd(i+.6)*.4))%1600+1600)%1600-160,w=40+rnd(i+.9)*90;
  gl([[xx,yy],[xx+w*.5,yy-6],[xx+w,yy]],'rgba(200,235,245,.22)',3,'round')}
 for(let i=0;i<40;i++){const yy=rnd(i+40)*H,xx=((rnd(i+40.3)*1600-off*.6)%1600+1600)%1600-160;gd(xx,yy,30+rnd(i)*50,'rgba(10,40,60,.18)')}}
function shotDeck(tt,u,out,wt){   // top down: pulling away from the jetty, the wake opening out behind
 const sp=60+tt*190,off=tt*sp;seaTop(off);const z=1.15-.3*vEase(u);
 x.save();x.translate(640,380);x.scale(z,z);
 const jx=-260-tt*tt*70-tt*40;   // the jetty slides away behind
 gr(jx-80,-900,150,1800,'#6b5236');for(let y=-900;y<900;y+=36)gr(jx-80,y,150,5,'rgba(30,20,10,.45)');for(let y=-860;y<900;y+=220){gd(jx-80,y,14,'#3a2a1a');gd(jx+70,y,14,'#3a2a1a')}
 if(out){for(let k=0;k<3;k++){G.save();G.translate(jx-260,-520+k*420);gp([[-60,-200],[60,-200],[70,150],[0,220],[-70,150]],['#2f6f8f','#c0392b','#e8b21c'][k]);gp([[-45,-170],[45,-170],[52,130],[0,190],[-52,130]],'#6b5236');G.restore()}}
 else gp([[jx-700,-900],[jx-150,-900],[jx-120,900],[jx-700,900]],'#d9c38e');
 for(let i=0;i<60;i++){const d=i*18,spread=d*.36,a=Math.max(0,.42-d/1500);if(!a)continue;for(const k of [-1,1])ge(-480-d+Math.sin(wt*3+i)*4,k*(110+spread),12+d*.025,6+d*.01,k*.35,`rgba(235,245,250,${a})`)}   // the wake
 for(let i=0;i<14;i++){const d=i*30;gd(-500-d,(rnd(i)-.5)*60,26+i*2,`rgba(235,245,250,${.45-i*.03})`)}
 boatTop(0,Math.sin(wt*2)*4,Math.sin(wt*1.3)*.02-Math.PI*0+0,880,'JAI MALHAR');
 person(-170,-40,0,{shirt:'#4f7f78',hair:'#17110d',v:0,ph:0},wt,false);person(-150,50,0,BUNTY_LOOK,wt,false);   // you and Bunty on the aft deck
 for(let i=0;i<10;i++){const ph=(wt*2+i*.37)%1;gd(450+ph*60,(rnd(i)-.5)*180*ph,8*(1-ph)+3,`rgba(255,255,255,${.7*(1-ph)})`)}   // spray off the bow
 x.restore();
 x.save();x.globalAlpha=.9;for(let k=0;k<3;k++){const gx=((wt*90+k*400)%1600)-160,gy=150+k*90+Math.sin(wt*2+k)*20;gl([[gx-18,gy-8],[gx,gy],[gx+18,gy-8]],'rgba(20,20,20,.35)',5,'round')}x.restore();
 label(out?'WORLI KOLIWADA':'MOTI TAPU',GAP*2,H-78-30,18,'rgba(255,244,214,.75)','left')}
function skyAndSea(tt,sunX,sunY){const hz=430;
 const g=x.createLinearGradient(0,78,0,hz);g.addColorStop(0,'#2b1d3f');g.addColorStop(.45,'#8e3b46');g.addColorStop(.8,'#e0703f');g.addColorStop(1,'#f6b05e');x.fillStyle=g;x.fillRect(0,0,W,hz);
 const sg=x.createRadialGradient(sunX,sunY,10,sunX,sunY,320);sg.addColorStop(0,'rgba(255,230,160,.9)');sg.addColorStop(.2,'rgba(255,200,120,.35)');sg.addColorStop(1,'rgba(255,160,90,0)');x.fillStyle=sg;x.fillRect(0,0,W,hz);
 gd(sunX,sunY,48,'#ffe3a0');
 for(let i=0;i<6;i++){const cx=((i*260-tt*12)%1500+1500)%1500-110,cy=140+rnd(i)*150;ge(cx,cy,140+rnd(i+1)*120,9+rnd(i+2)*7,0,'rgba(120,50,70,.45)')}
 const sea=x.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#b85a3c');sea.addColorStop(.25,'#5e3a4a');sea.addColorStop(1,'#152a3c');x.fillStyle=sea;x.fillRect(0,hz,W,H-hz);
 for(let i=0;i<26;i++){const yy=hz+8+i*i*.55,w=30+i*6,xx=sunX+(rnd(i)-.5)*(30+i*9)+Math.sin(tt*2+i)*8;gr(xx-w/2,yy,w,2+i*.12,`rgba(255,210,140,${.75-i*.025})`)}   // the sun on the water
 for(let i=0;i<60;i++){const yy=hz+10+rnd(i)*(H-hz),xx=((rnd(i+.4)*1500-tt*(20+(yy-hz)*.25))%1500+1500)%1500-110;gr(xx,yy,20+(yy-hz)*.18,2,'rgba(255,220,180,.12)')}
 return hz}
function skyline(x0,k,hz,lit){   // Worli and the Sea Link against the sunset
 G.save();G.translate(x0,hz);G.scale(k,k);
 for(let i=0;i<34;i++){const bx=i*34+rnd(i)*10,h=40+rnd(i+.5)*(i>8&&i<20?230:120),w=26+rnd(i+.2)*22;gr(bx,-h,w,h,'#2e2036');
  for(let r=0;r<h/16;r++)for(let c=0;c<w/10;c++)if(rnd(i*97+r*13+c)<lit)gr(bx+3+c*9,-h+6+r*16,4,6,'rgba(255,214,140,.8)')}
 const tx=1350;gl([[tx-40,0],[tx,-260],[tx+40,0]],'#2e2036',10);gl([[tx-20,-120],[tx+20,-120]],'#2e2036',8);   // the cable-stayed tower
 for(let j=1;j<=7;j++){gl([[tx,-250+j*12],[tx-j*60,-28]],'rgba(46,32,54,.8)',2);gl([[tx,-250+j*12],[tx+j*60,-28]],'rgba(46,32,54,.8)',2)}
 gr(900,-32,960,9,'#2e2036');for(let px=920;px<1850;px+=90)gr(px,-24,7,24,'#2e2036');
 G.restore()}
function boatSide(bx,by,wt,k=1){const bob=Math.sin(wt*2.2)*5,pitch=Math.sin(wt*1.6)*.035;   // the Jai Malhar side on, bow to the right
 G.save();G.translate(bx,by+bob);G.rotate(pitch);G.scale(k,k);
 for(let i=0;i<12;i++){const d=i*28,a=.5-i*.04;ge(-210-d,18+i,40+i*6,6,0,`rgba(240,235,225,${a})`)}   // the wake
 gp([[-200,-40],[200,-44],[238,-62],[210,-6],[170,18],[-190,14]],'#1d2b38');gp([[-200,-40],[200,-44],[238,-62],[232,-52],[200,-34],[-200,-30]],'#e8e2d0');
 gr(-190,2,370,6,'#a33a2c');
 gr(-70,-112,130,70,'#efe9da');gr(-80,-120,150,12,'#c0392b');for(const wx of [-58,-20,18])gr(wx,-100,28,20,'#2b3a52');
 gl([[-30,-120],[-30,-190]],'#3a3a3a',4);gp([[-30,-190],[18,-180+Math.sin(wt*6)*5],[-30,-168]],'#2e8a4a');   // the syndicate's green flag
 gr(-224,-50,26,46,'#2a2a2a');
 const fig=(fx,col)=>{gr(fx-9,-78,18,36,col);gd(fx,-88,10,'#2a1a10')};fig(110,'#4f7f78');fig(140,'#3f5f7d');   // you and Bunty up at the bow
 for(let i=0;i<9;i++){const ph=(wt*1.7+i*.31)%1;gd(232+ph*50,-30-ph*40+ph*ph*70,7*(1-ph)+2,`rgba(255,255,255,${.8*(1-ph)})`)}   // spray
 G.restore();
 ge(bx+10*k,by+12,230*k,9,0,'rgba(255,240,225,.28)');for(let i=0;i<5;i++)gr(bx-200*k+i*90*k+Math.sin(wt*3+i)*10,by+16+i%2*5,60*k,3,'rgba(255,220,190,.25)')}   // foam where the hull meets the water
function shotSide(tt,u,out,wt,mode){   // side on: the city falling behind (or coming closer)
 const hz=skyAndSea(tt,out?930:330,out?360-u*30:330+u*20);
 if(mode==='city')skyline(-60-u*260,.9-u*.35,hz,.25);else skyline(1280-vEase(u)*700,.35+vEase(u)*.35,hz,.4);
 for(let k=0;k<4;k++){const gx=((wt*70+k*330)%1500)-110,gy=170+k*40+Math.sin(wt*3+k)*12,f=Math.sin(wt*8+k)*6;gl([[gx-14,gy-6+f],[gx,gy],[gx+14,gy-6+f]],'#2a1a2a',3,'round')}   // gulls
 const bx=out?380+u*170:900-u*260;G.save();if(!out){G.translate(bx*2,0);G.scale(-1,1)}boatSide(bx,560,wt);G.restore();
 if(out&&u>.15&&u<.95){x.save();x.globalAlpha=cl(Math.min((u-.15)/.15,(.95-u)/.15));label('THE ARABIAN SEA',GAP*2,H-78-30,18,'rgba(255,244,214,.8)','left');x.restore()}
 if(!out&&u>.3){x.save();x.globalAlpha=cl((u-.3)/.2)*cl((1-u)/.15);label('WORLI DOCK',640,250,64,'#ffe7a8');rect(640-200,268,400,3,'#f1d58a');label('BACK TO THE CITY',640,302,20,'#fff4d6');x.restore()}}
function islandSil(cx,hz,k,wt){   // Moti Tapu from the sea: the rock, the wall, the house and the flag, the palms
 G.save();G.translate(cx,hz);G.scale(k,k);
 gp([[-520,6],[-430,-30],[-300,-70],[-120,-96],[80,-100],[260,-84],[420,-40],[540,6]],'#4a3a3a');gp([[-470,0],[-380,-34],[-220,-72],[0,-92],[220,-80],[400,-36],[500,0]],'#3c5a3a');
 gr(-210,-150,420,64,'#d8cbb0');gr(-210,-152,420,8,'#b8a888');for(let i=-200;i<200;i+=40)gr(i,-150,4,60,'rgba(0,0,0,.1)');   // the compound wall
 for(const [hx,hc] of [[-300,'#3f6f9a'],[-262,'#4f7a3f'],[218,'#6a4c93'],[258,'#8a3a3a']]){gr(hx,-130,40,40,'#e8dcc0');gp([[hx-6,-130],[hx+20,-150],[hx+46,-130]],hc)}   // the crew's houses either side
 gr(-140,-232,280,90,'#e8dcc0');gp([[-160,-232],[0,-290],[160,-232]],'#a8432c');for(const wx of [-100,-40,20,80])gr(wx,-210,26,30,`rgba(255,214,140,${.6+.3*Math.sin(wt*2+wx)})`);   // the house, lights on
 gr(160,-260,22,120,'#7a6a52');gr(150,-282,42,26,'#5a4a3a');   // the watchtower
 gl([[-20,-290],[-20,-400]],'#555',5);gp([[-20,-400],[60,-388+Math.sin(wt*4)*8],[56,-360+Math.sin(wt*4+1)*6],[-20,-366]],'#2e8a4a');   // the green flag
 for(const [px,h,lean] of [[-380,150,-.3],[-300,190,.15],[300,170,.25],[390,140,-.2],[-250,120,.3]]){const tx=px+lean*h,ty=-60-h;gl([[px,-55],[px+lean*h*.5,-55-h*.6],[tx,ty]],'#3a2a1a',8,'round');
  for(let f=0;f<6;f++){const a=f/6*Math.PI*2+Math.sin(wt*1.5+px)*.15;gl([[tx,ty],[tx+Math.cos(a)*60,ty+Math.sin(a)*26+18]],'#2f5a2a',7,'round')}}
 gr(-620,-10,300,10,'#6b5236');for(let px=-600;px<-330;px+=50)gr(px,-10,6,28,'#4a3a26');   // the jetty
 G.restore()}
function shotIsland(tt,u,wt){const hz=skyAndSea(tt,1050,395+u*25);
 islandSil(980-u*170,hz,.5+vEase(u)*.38,wt);
 boatSide(140+vEase(u)*360,575,wt,1-u*.15);
 if(u>.32){x.save();x.globalAlpha=cl((u-.32)/.15)*cl((.98-u)/.1);x.font='bold 84px system-ui,sans-serif';
  label('MOTI TAPU',426,176,72,'rgba(30,10,5,.7)');label('MOTI TAPU',420,170,72,'#ffe7a8');const r=220*vEase(cl((u-.36)/.2));rect(420-r,188,r*2,3,'#f1d58a');
  label('SYNDICATE TERRITORY',420,222,22,'#fff4d6');x.restore()}}
// ---------- Moti Tapu: the island area ----------
// about 70 by 53 metres of land. I.mid: the line up from the jetty, through the gate and along the carpet to the Academy's door
const ISL=(()=>{const I={w:8640,h:7360,c:{x:4160,y:2960},mid:4176,solids:[],palms:[],rocks:[]};const r=prng(8181);
 I.sand=[...Array(48).keys()].map(i=>{const a=i/48*Math.PI*2,q=(1+.06*Math.sin(3*a+1)+.04*Math.sin(7*a+2))*Math.pow(Math.pow(Math.abs(Math.cos(a)),2.6)+Math.pow(Math.abs(Math.sin(a)),2.6),-1/2.6);return[I.c.x+Math.cos(a)*3500*q,I.c.y+Math.sin(a)*2650*q]});
 I.grass=I.sand.map(([px,py])=>[I.c.x+(px-I.c.x)*.9,I.c.y+(py-I.c.y)*.9]);
 let by=I.c.y;while(inPoly(I.sand,I.mid,by))by+=10;I.shore=by;I.jetty={x:I.mid-90,y:by-240,w:180,h:1000};I.end=by+760;
 I.boat={x:I.mid-50,y:I.end+165,ang:0,l:980};I.spawn={x:I.mid,y:I.end-110};
 I.wall={x:2880,y:1280,w:2592,h:2400,t:50,gate:[I.mid-230,I.mid+230]};const Wl=I.wall;
 I.solids.push({x:Wl.x,y:Wl.y,w:Wl.w,h:Wl.t},{x:Wl.x,y:Wl.y,w:Wl.t,h:Wl.h},{x:Wl.x+Wl.w-Wl.t,y:Wl.y,w:Wl.t,h:Wl.h},{x:Wl.x,y:Wl.y+Wl.h-Wl.t,w:Wl.gate[0]-Wl.x,h:Wl.t},{x:Wl.gate[1],y:Wl.y+Wl.h-Wl.t,w:Wl.x+Wl.w-Wl.gate[1],h:Wl.t});
 I.house={x:I.mid-960,y:1408,w:1920,h:832};I.table={x:3280,y:2780,w:380,h:210};I.jeep={x:4860,y:2560,w:210,h:460};I.tower={x:5222,y:1330,w:200,h:200};
 I.crates=[{x:2950,y:2400,w:170,h:110},{x:2950,y:2540,w:170,h:110},{x:3150,y:2420,w:150,h:110}];I.gen={x:5282,y:2700,w:130,h:90};I.tank={x:4900,y:3330,r:120};
 I.solids.push(I.house,I.table,I.jeep,I.tower,...I.crates,I.gen);I.flags=[{x:I.mid-200,y:2620},{x:I.mid+200,y:2620}];
 // the luxuries: a pool deck behind the Academy, a helipad by the path down to the jetty
 I.deck={x:3296,y:730,w:1760,h:490};I.pool={x:3420,y:790,w:1512,h:220};I.heli={x:3240,y:4360,r:380,a:-.5};
 {const c=Math.cos(I.heli.a),s=Math.sin(I.heli.a);for(const [d,q] of [[-150,95],[-20,100],[110,70],[230,40],[330,40],[430,45]])I.solids.push({x:I.heli.x+c*d-q,y:I.heli.y+s*d-q,w:q*2,h:q*2})}   // the helicopter, nose first
 I.solids.push(I.pool);I.fire={x:1840,y:4240};I.solids.push({x:1760,y:4160,w:160,h:160},{x:3205,y:2860,w:60,h:50});   // the fire, the empty chair
 for(const q of [-180,-100,100,180])I.solids.push({x:I.mid+q-15,y:I.house.y+I.house.h+25,w:30,h:30});   // the Academy's columns
 // every member of the gang has a house of his own round the compound, door facing the wall, his name on a board out front
 const home=(name,who,x,y,w,h,door,roof,big)=>({name,who,x,y,w,h,door,roof,big});
 I.homes=[home('YOUR HOUSE','you',1904,1480,600,460,'e','#3f6f9a'),home('KAKA','crew0',1904,2260,600,460,'e','#8a5a3a'),home('PAPPU','crew1',1904,3040,600,460,'e','#4f7a3f'),
  home('TIGER','crew2',5842,1480,600,460,'w','#6a4c93'),home('SHANKAR','guard3',5842,2260,600,460,'w','#5a5a5a'),home('BALLU','guard4',5842,3040,600,460,'w','#7a6a3a'),home('RAJU','guard5',5842,3820,600,460,'w','#8a3a3a'),
  {...home('BUNTY','bunty',4800,4440,860,560,'w','#1f6f8a',1),pathX:I.mid+90}];   // Bunty's, the biggest, just off the path up from the jetty
 I.solids.push(...I.homes);
 for(let n=0;n<900&&I.palms.length<46;n++){const p={x:I.c.x+(r()-.5)*7200,y:I.c.y+(r()-.5)*5400,r:150+r()*80,seed:n};if(!inPoly(I.sand.map(([a,b])=>[I.c.x+(a-I.c.x)*.94,I.c.y+(b-I.c.y)*.94]),p.x,p.y)||inside(p.x,p.y,Wl,140)||Math.abs(p.x-I.mid)<280&&p.y>3600||Math.hypot(p.x-I.fire.x,p.y-I.fire.y)<380||I.homes.some(h=>inside(p.x,p.y,h,110)||p.x>Math.min(h.x,Wl.x)&&p.x<Math.max(h.x,Wl.x+Wl.w)&&Math.abs(p.y-h.y-h.h/2)<130&&!h.pathX||h.pathX&&p.x>I.mid&&p.x<h.x&&Math.abs(p.y-h.y-h.h/2)<150)||inside(p.x,p.y,I.deck,150)||Math.hypot(p.x-I.heli.x,p.y-I.heli.y)<I.heli.r+260||I.palms.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<330))continue;I.palms.push(p)}
 for(let i=0;i<48;i++){if(r()<.62)continue;const [px,py]=I.sand[i];if(Math.abs(px-I.mid)<800&&py>I.c.y)continue;const o=.01+r()*.06,n=1+Math.floor(r()*3);   // rocks in little clusters, a few out in the surf
  for(let k=0;k<n;k++)I.rocks.push({x:px+(px-I.c.x)*o+(r()-.5)*180,y:py+(py-I.c.y)*o+(r()-.5)*180,r:(k?30:55)+r()*(k?35:70),seed:i*7+k})}
 I.crew=[{x:3715,y:2885,shirt:'#7a3b2e',hair:'#8a8a86',v:0,ph:0,look:I.table},   // Kaka, Pappu and Tiger at the table; Shankar, Ballu and Raju on guard
 {x:3360,y:3045,shirt:'#3d6b3a',hair:'#17110d',v:0,ph:1,look:I.table},{x:3560,y:3045,shirt:'#5b4a8a',hair:'#2a1a10',v:0,ph:2,look:I.table},
  {x:I.mid-330,y:3780,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:3,ang:Math.PI/2,guard:1},{x:I.mid+330,y:3780,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:4,ang:Math.PI/2,guard:1},{x:5322,y:1430,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:5,ang:.6,guard:1,up:1}];
 for(const p of I.crew)if(p.look)p.ang=Math.atan2(p.look.y+p.look.h/2-p.y,p.look.x+p.look.w/2-p.x);
 I.table0={x:3470,y:2690};
 I.lamps=I.homes.flatMap(h=>{const e=h.door==='e',x0=e?h.x+h.w+40:h.x-40;return[{x:x0,y:h.y+h.h/2-115,r:120},{x:x0,y:h.y+h.h/2+115,r:120}]});return I})();
const isl={b:null,mode:null};   // Bunty on the island: {x,y,ang,path,i,moving}
const atIslandBoat=()=>Math.hypot(P.x-ISL.spawn.x,P.y-ISL.spawn.y)<260;
function islandBlocked(a,b,r=R){const I=ISL;if(a<r||b<r||a>I.w-r||b>I.h-r)return true;
 const onJetty=a>I.jetty.x+r-10&&a<I.jetty.x+I.jetty.w-r+10&&b>I.jetty.y&&b<I.end;
 if(!onJetty&&!inPoly(I.sand,a,b))return true;
 const rr=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 if(I.solids.some(rr)||Math.hypot(a-I.tank.x,b-I.tank.y)<I.tank.r+r)return true;
 if(I.palms.some(p=>Math.hypot(a-p.x,b-p.y)<30+r))return true;
 if(I.crew.some(p=>!p.up&&!p.out&&Math.hypot(a-p.x,b-p.y)<26+r))return true;   // p.out, isl.out: off fighting the police (js/raid.js)
 return !!(isl.b&&!isl.out&&Math.hypot(a-isl.b.x,b-isl.b.y)<26+r)}
function followIsland(snap){const I=ISL,s=salimCut&&isl.b,fx=s?(P.x+isl.b.x)/2:P.x,fy=s?(P.y+isl.b.y)/2-80:P.y-160;
 const tx=Math.max(0,Math.min(I.w-W,fx-W/2)),ty=Math.max(0,Math.min(I.h-H,fy-H/2));if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
const CHEAT_LINES=[['BUNTY','Hold on. HOLD ON. How did you find my boat? I never showed you the way.'],['BUNTY','I stood outside Worli Dock station for an hour. No train. No you. Then you are just... standing on the jetty.'],
 ['YOU','I took a shortcut.'],['BUNTY','A shortcut. You skipped the whole thing! The money, the walk, all of it.'],['BUNTY','You dirty cheater.'],['BUNTY','...Fine. The crew does not need to know. But I am watching you.']];
const ARRIVE_LINES=()=>[...(save.worliCheat?CHEAT_LINES:[]),['BUNTY','Moti Tapu. Welcome home.'],['YOU','Home? It is a rock with a wall round it.'],
 ['BUNTY','It is OUR rock. Every inch of it belongs to the syndicate. No police come out here. No Naag boys. Not even the fishermen.'],
 save.copsFought?['BUNTY','And after what you did on that jetty, the whole crew is already talking about you.']:['BUNTY','You got here two thousand lighter instead of in handcuffs. That is the kind of thinking we need.'],
 ['BUNTY','The crew is up at the table, and the plan never leaves this island. But first, come. I want to show you something.']];
function islandArrive(){P.x=ISL.spawn.x;P.y=ISL.spawn.y;dir=-Math.PI/2;followIsland(true);
 if(!save.motiTapu){isl.b={x:ISL.spawn.x,y:ISL.spawn.y-170,ang:Math.PI/2};isl.mode='talk';held.clear();
  salimCut={lines:ARRIVE_LINES(),i:0,at:performance.now()+1200,end:()=>{save.motiTapu=1;writeSave();leadHome()}}}
 else if(!save.padTour)leadHome(true);else islandBunty()}
// ---------- fast travel: call Bunty, and the boat takes you home ----------
// Once you have been to Moti Tapu, every call to Bunty ends with a question on the phone: take me home? Yes, from anywhere,
// and the boat trip plays (skip it as before) and drops you at your own front door. On the island you are just walked there.
function atYourHouse(){const h=ISL.homes[0];P.x=h.x+h.w+110;P.y=h.y+h.h/2+40;dir=Math.PI;followIsland(true);think('Home. Moti Tapu.',2600)}
function rideHome(){
 if(voyage||doorFade||inChapter()||(cops&&cops.phase==='fight')||salimCut){ph.err='Not now.';return}
 closePhone();if(driving)exitVehicle(true);
 if(area==='motihome'){closePhone();think('I am already home.',2000);return}
 if(area==='island'||area==='academy'){area='island';atYourHouse();return}   // already here: straight to your door
 if(area==='locker')lockerLeave();
 startVoyage('island');voyage.home=1}
function rideScreen(s,top,T){rect(s.x,top,s.w,s.h-(top-s.y),'#1c1c1e');   // the question after Bunty's call
 label('BUNTY',s.x+s.w/2,top+60,24,'#fff');label(area==='island'||area==='academy'?'Walk you to your house?':'Take you home to Moti Tapu?',s.x+s.w/2,top+100,16,'#a1a1a6');
 if(ph.err)label(ph.err,s.x+s.w/2,top+128,14,'#ff8a80');
 [['Take me home','#34c759'],['Not now','#3a3a3c']].forEach(([t,col],i)=>{const r={x:s.x+24,y:top+160+i*70,w:s.w-48,h:54},on=ph.sel===i;
  rr(r.x,r.y,r.w,r.h,27,col,on?'#fff':null,3);label(t,r.x+r.w/2,r.y+35,18,'#fff');phHit(r,()=>{ph.sel=i;phoneSelect()})})}
// Bunty takes you to your house the first time (and waits at its door until you go in: the tour is in js/motihome.js)
const PAD_DOOR_SPOT={x:ISL.homes[0].x+ISL.homes[0].w+110,y:ISL.homes[0].y+ISL.homes[0].h/2+100};
function leadHome(there){if(there){isl.b={...PAD_DOOR_SPOT,ang:Math.PI};isl.mode='door';return}
 isl.mode='lead';isl.b.path=[{x:ISL.mid,y:ISL.spawn.y-500},{x:ISL.mid,y:3900},{x:PAD_DOOR_SPOT.x+60,y:3900},{x:PAD_DOOR_SPOT.x+60,y:PAD_DOOR_SPOT.y+60},{...PAD_DOOR_SPOT}];isl.b.i=0;think('Follow Bunty.',2400)}
function islandBunty(){if(!isl.b||isl.mode!=='walk'&&isl.mode!=='talk'&&isl.mode!=='lead'&&isl.mode!=='door'){isl.b={...ISL.table0,ang:Math.PI/2};isl.mode='table'}}
function islandTick(dt){if(!isl.b)islandBunty();const b=isl.b;b.moving=false;
 if(isl.mode==='talk')b.ang=Math.atan2(P.y-b.y,P.x-b.x);
 else if(isl.mode==='walk'){if(copStep(b,dt,190)){isl.mode='table';b.ang=Math.PI/2}}
 else if(isl.mode==='lead'){if(Math.hypot(P.x-b.x,P.y-b.y)>650){b.moving=false;b.ang=Math.atan2(P.y-b.y,P.x-b.x)}else if(copStep(b,dt,200)){isl.mode='door'}}   // he waits if you fall behind
 else if(isl.mode==='door'){if(save.padTour){isl.b=null;isl.mode=null;return}const h=ISL.homes[0];b.ang=Math.hypot(P.x-b.x,P.y-b.y)<500?Math.atan2(P.y-b.y,P.x-b.x):Math.atan2(h.y+h.h/2-b.y,h.x+h.w-b.x);
  if(!isl.toldDoor&&Math.hypot(P.x-b.x,P.y-b.y)<280&&!salimCut){isl.toldDoor=1;held.clear();salimCut={lines:[['BUNTY','This one, with the blue roof. Your name is on the board. Go on, in you go.']],i:0,at:performance.now()+200,end:()=>{}}}}
 else if(isl.mode==='table')b.ang=Math.hypot(P.x-b.x,P.y-b.y)<500?Math.atan2(P.y-b.y,P.x-b.x):Math.atan2(ISL.table.y+100-b.y,ISL.table.x+190-b.x)}
function islandPlace(){const I=ISL;if(inside(P.x,P.y,I.house,140))return 'MOTI TAPU · THE CRIME ACADEMY';const hm=I.homes.find(h=>inside(P.x,P.y,h,200));if(hm)return 'MOTI TAPU · '+(hm.who==='you'?'YOUR HOUSE':hm.name+"'S HOUSE");if(inside(P.x,P.y,I.wall))return 'MOTI TAPU · THE SYNDICATE COMPOUND';if(P.y>I.jetty.y+100&&Math.abs(P.x-I.mid)<200)return 'MOTI TAPU · THE JETTY';return 'MOTI TAPU · SYNDICATE TERRITORY'}
// ---------- drawing: the syndicate's island, done up properly ----------
function iLin(a,b,c,d,st){const g=G.createLinearGradient(a,b,c,d);for(const [o,col] of st)g.addColorStop(o,col);return g}
function iRad(a,b,r0,r1,st){const g=G.createRadialGradient(a,b,r0,a,b,r1);for(const [o,col] of st)g.addColorStop(o,col);return g}
function iRR(a,b,w,h,r,f){G.beginPath();G.roundRect(a,b,w,h,r);G.fillStyle=f;G.fill()}
function iGlow(a,b,r,col){G.save();G.globalCompositeOperation='lighter';G.fillStyle=iRad(a,b,0,r,[[0,col],[1,'rgba(0,0,0,0)']]);G.fillRect(a-r,b-r,r*2,r*2);G.restore()}
function iPoly(pts){G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath()}
function iHipRoof(r,col,dark,light,trim){const {x:a,y:b,w,h}=r,k=Math.min(w,h)*.42;   // four sloping faces meeting at a ridge, gold along the eaves
 G.fillStyle=col;G.fillRect(a,b,w,h);
 iPoly([[a,b],[a+w,b],[a+w-k,b+k],[a+k,b+k]]);G.fillStyle=light;G.fill();
 iPoly([[a,b+h],[a+w,b+h],[a+w-k,b+h-k],[a+k,b+h-k]]);G.fillStyle=dark;G.fill();
 iPoly([[a,b],[a+k,b+k],[a+k,b+h-k],[a,b+h]]);G.fillStyle='rgba(0,0,0,.08)';G.fill();
 iPoly([[a+w,b],[a+w-k,b+k],[a+w-k,b+h-k],[a+w,b+h]]);G.fillStyle='rgba(0,0,0,.2)';G.fill();
 G.fillStyle=col;G.fillRect(a+k,b+k,w-2*k,h-2*k);for(let xx=a+k;xx<a+w-k;xx+=26)gr(xx,b+k,2,h-2*k,'rgba(0,0,0,.08)');
 gl([[a+k,b+h/2],[a+w-k,b+h/2]],'rgba(255,255,255,.25)',6);
 G.strokeStyle=trim;G.lineWidth=8;G.strokeRect(a+4,b+4,w-8,h-8);
 for(const [p,q] of [[[a,b],[a+k,b+k]],[[a+w,b],[a+w-k,b+k]],[[a,b+h],[a+k,b+h-k]],[[a+w,b+h],[a+w-k,b+h-k]]])gl([p,q],'rgba(255,240,200,.35)',4)}
function iPalmPot(a,b,t,s=1){gd(a+6,b+8,34*s,'rgba(0,0,0,.3)');gd(a,b,34*s,'#c9b48a');gd(a,b,27*s,'#3a2a1e');
 for(let k=0;k<8;k++){const u=k/8*Math.PI*2+Math.sin(t+k+a)*.05;ge(a+Math.cos(u)*30*s,b+Math.sin(u)*30*s,34*s,9*s,u,k%2?'#3f7a34':'#58a048')}gd(a,b,9*s,'#6a5a32')}
function iLamp(a,b){gd(a+4,b+5,13,'rgba(0,0,0,.3)');gd(a,b,12,'#1e1f22');gd(a,b,7,'#f6e3a8')}
function iLounger(a,b,col){iRR(a+4,b+6,70,150,10,'rgba(0,0,0,.25)');iRR(a,b,70,150,10,'#f4f0e6');iRR(a+6,b+6,58,40,8,col);iRR(a+6,b+52,58,92,8,iLin(a,0,a+70,0,[[0,'#e8e2d4'],[.5,'#fffaf0'],[1,'#e8e2d4']]))}
function iUmbrella(a,b,col,t){gd(a+20,b+24,78,'rgba(0,0,0,.18)');for(let k=0;k<8;k++){const u=k/8*Math.PI*2;G.beginPath();G.moveTo(a,b);G.arc(a,b,74,u,u+Math.PI/4);G.closePath();G.fillStyle=k%2?col:'#f4f0e6';G.fill()}gd(a,b,8,'#c9a35a')}
function drawIsland(wt,v){const I=ISL;
 // the sea: deep blue out, turquoise in the shallows, glints of the evening sun
 G.fillStyle=iRad(I.c.x,I.c.y,2600,5900,[[0,'#2a9aa8'],[.35,'#237c94'],[1,'#1b4f6c']]);G.fillRect(v.l,v.t,W,H);
 for(let i=0;i<340;i++){const px=rnd(i)*I.w,py=rnd(i+.5)*I.h,dx=Math.sin(wt*.8+i)*30;if(px<v.l-200||px>v.r+200||py<v.t-50||py>v.b+50)continue;gl([[px+dx,py],[px+dx+60,py-8],[px+dx+120,py]],'rgba(210,240,250,.22)',4,'round')}
 for(let i=0;i<60;i++){const px=rnd(i+40)*I.w,py=rnd(i+40.5)*I.h;if(px<v.l||px>v.r||py<v.t||py>v.b)continue;const a=Math.max(0,Math.sin(wt*2.3+i*1.7));if(a>.6)gd(px,py,4*a,`rgba(255,240,200,${a*.7})`)}
 G.save();iPoly(I.sand);G.strokeStyle='rgba(120,220,215,.35)';G.lineWidth=420;G.stroke();G.strokeStyle='rgba(150,235,225,.35)';G.lineWidth=200;G.stroke();   // a lagoon ring
 G.strokeStyle='rgba(245,252,252,.5)';G.lineWidth=70+Math.sin(wt*1.4)*16;G.stroke();G.restore();   // surf
 G.save();iPoly(I.sand);G.fillStyle=iRad(I.c.x,I.c.y,2000,3700,[[0,'#e8d4a0'],[1,'#f2e2b8']]);G.fill();G.restore();
 G.save();iPoly(I.grass);G.fillStyle=iRad(I.c.x,I.c.y-300,300,3300,[[0,'#6fa84c'],[1,'#5a9440']]);G.fill();G.clip();   // a lawn, mowed in stripes
 G.save();G.translate(I.c.x,I.c.y);G.rotate(-.5);for(let k=-5000;k<5000;k+=140)gr(k,-5000,70,10000,'rgba(255,255,255,.045)');G.restore();
 for(let i=0;i<160;i++){const px=I.c.x+(rnd(i+3)-.5)*6200,py=I.c.y+(rnd(i+4)-.5)*4600;ge(px,py,40+rnd(i)*50,20+rnd(i+1)*24,rnd(i+2)*3,'rgba(50,100,40,.2)')}G.restore();
 for(const k of I.rocks){gd(k.x+10,k.y+12,k.r,'rgba(0,0,0,.22)');gd(k.x,k.y,k.r,iRad(k.x-k.r*.3,k.y-k.r*.3,k.r*.1,k.r,[[0,'#9a958a'],[1,'#5e5a52']]))}
 // the helipad and the pool deck
 const hp=I.heli;gd(hp.x+10,hp.y+12,hp.r,'rgba(0,0,0,.2)');gd(hp.x,hp.y,hp.r,'#3a3d42');gd(hp.x,hp.y,hp.r-18,'#4a4e54');G.strokeStyle='#f1d58a';G.lineWidth=10;G.beginPath();G.arc(hp.x,hp.y,hp.r-40,0,7);G.stroke();
 gt('H',hp.x,hp.y+100,290,'rgba(255,255,255,.85)');for(let k=0;k<12;k++){const a=k/12*Math.PI*2;gd(hp.x+Math.cos(a)*(hp.r-8),hp.y+Math.sin(a)*(hp.r-8),7,(Math.floor(wt*2)+k)%3?'rgba(120,200,255,.5)':'#a8e0ff')}
 const dk=I.deck,pl=I.pool;iRR(dk.x,dk.y,dk.w,dk.h,24,'#d8c4a0');for(let xx=dk.x+12;xx<dk.x+dk.w;xx+=28)gr(xx,dk.y+4,2,dk.h-8,'rgba(120,90,50,.25)');   // teak deck
 iRR(pl.x-14,pl.y-14,pl.w+28,pl.h+28,30,'#f4f0e6');iRR(pl.x,pl.y,pl.w,pl.h,22,iLin(pl.x,pl.y,pl.x,pl.y+pl.h,[[0,'#3fc0d8'],[1,'#1f8aa8']]));
 G.save();G.beginPath();G.roundRect(pl.x,pl.y,pl.w,pl.h,22);G.clip();for(let i=0;i<26;i++){const px=pl.x+rnd(i+90)*pl.w,py=pl.y+rnd(i+91)*pl.h,s=Math.sin(wt*2+i);gl([[px-30,py],[px,py-6+s*4],[px+30,py]],'rgba(255,255,255,.35)',3,'round')}
 for(let k=0;k<8;k++)gr(pl.x+20+k*(pl.w-40)/8,pl.y+pl.h/2-2,(pl.w-40)/16,4,'rgba(255,255,255,.4)');G.restore();
 gr(pl.x+pl.w-60,pl.y-14,6,40,'#c9ced3');gr(pl.x+pl.w-40,pl.y-14,6,40,'#c9ced3');   // ladder
 for(let k=0;k<6;k++)iLounger(dk.x+60+k*120+(k>2?380:0),dk.y+dk.h-170,k%2?'#2e8a4a':'#f1d58a');
 iUmbrella(dk.x+dk.w/2,dk.y+dk.h-95,'#2e8a4a',wt);
 for(const [px,py] of [[dk.x+30,dk.y+30],[dk.x+dk.w-30,dk.y+30]])iPalmPot(px,py,wt,1.2);
 // paths: pale stone pavers from the jetty to the gate, and to every door
 const pb=I.wall.y+I.wall.h-50,pe=I.jetty.y+200;gr(I.mid-100,pb,200,pe-pb,'#e4dccb');for(let y=pb+20;y<pe;y+=60){gr(I.mid-100,y,200,3,'rgba(120,100,70,.3)');gr(I.mid+(y/60&1?-34:34),y,2,60,'rgba(120,100,70,.25)')}
 for(const s of [-104,96])gr(I.mid+s,pb,8,pe-pb,'#b8a888');
 const j=I.jetty;gr(j.x-14,j.y+170,j.w+28,I.end-j.y-160,'#2a1e14');gr(j.x,j.y+160,j.w,I.end-j.y-160,iLin(j.x,0,j.x+j.w,0,[[0,'#8a6440'],[.5,'#a87c50'],[1,'#8a6440']]));for(let y=j.y+170;y<I.end;y+=30)gr(j.x,y,j.w,3,'rgba(30,20,10,.35)');
 for(let y=j.y+400;y<I.end;y+=200)for(const xx of [j.x-8,j.x+j.w+8]){gd(xx,y,15,'#c9a35a');gd(xx,y,8,'#8a6a2a')}   // brass bollards
 // the speedboat moored alongside
 const sb={x:j.x-120,y:j.y+670};G.save();G.translate(sb.x,sb.y+Math.sin(wt*1.7)*4);G.rotate(Math.sin(wt*1.2)*.02);
 G.fillStyle='rgba(0,0,0,.25)';iPoly([[10,-170],[70,-70],[70,200],[-50,200],[-50,-70]]);G.fill();iPoly([[0,-190],[60,-80],[60,190],[-60,190],[-60,-80]]);G.fillStyle='#f4f6f8';G.fill();
 iPoly([[0,-150],[42,-70],[42,60],[-42,60],[-42,-70]]);G.fillStyle='#16202a';G.fill();iRR(-44,70,88,100,10,'#c9a35a');iRR(-36,80,72,40,8,'#f4f0e6');gr(-60,150,120,8,'#1f6f8a');gr(-60,165,120,4,'#c9a35a');G.restore();
 drawFirePit(wt);for(const h of I.homes)drawHome(h,wt);
 // the compound: marble courtyard with a darker border, a red carpet up to the Academy
 const Wl=I.wall,ix=Wl.x+Wl.t,iy=Wl.y+Wl.t,iw=Wl.w-2*Wl.t,ih=Wl.h-2*Wl.t;gr(ix,iy,iw,ih,'#cfc4ac');
 for(let xx=ix;xx<ix+iw;xx+=100)for(let yy=iy;yy<iy+ih;yy+=100)gr(xx+2,yy+2,96,96,((xx-ix)/100+(yy-iy)/100)%2?'#e4dbc6':'#d9ceb6');
 G.save();G.globalAlpha=.18;gp([[ix,iy],[ix+500,iy],[ix+iw,iy+ih-400],[ix+iw,iy+ih]],'#fff');G.restore();
 G.strokeStyle='#a89272';G.lineWidth=24;G.strokeRect(ix+60,iy+60,iw-120,ih-120);
 const h=I.house,cx=h.x+h.w/2;gr(cx-90,h.y+h.h+80,180,Wl.y+Wl.h-h.y-h.h-80,'#8a1f22');gr(cx-90,h.y+h.h+80,10,Wl.y+Wl.h-h.y-h.h-80,'#d8b84a');gr(cx+80,h.y+h.h+80,10,Wl.y+Wl.h-h.y-h.h-80,'#d8b84a');
 for(let yy=h.y+h.h+120;yy<Wl.y+Wl.h;yy+=120){gd(cx,yy,10,'rgba(216,184,74,.6)')}
 // the Crime Academy: a hip roof in glazed terracotta, gold trim, skylights, columns on the verandah
 G.fillStyle='rgba(0,0,0,.3)';G.fillRect(h.x+36,h.y+36,h.w,h.h);iHipRoof(h,'#b24a30','#7e2e1e','#d0623e','#d8b84a');
 for(const sx of [h.x+235,h.x+h.w-315]){iRR(sx,h.y+h.h/2-36,80,72,6,'#9ccbe0');gr(sx,h.y+h.h/2-36,80,72,iLin(sx,0,sx+80,0,[[0,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]));G.strokeStyle='#d8b84a';G.lineWidth=4;G.strokeRect(sx,h.y+h.h/2-36,80,72)}
 gt('CRIME ACADEMY',cx,h.y+h.h/2+14,54,'rgba(255,240,200,.32)');
 gr(cx-200,h.y+h.h-14,400,96,'#f4ecd8');gr(cx-200,h.y+h.h+76,400,8,'#d8b84a');for(const px of [cx-180,cx-100,cx+100,cx+180]){gd(px+3,h.y+h.h+44,18,'rgba(0,0,0,.25)');gd(px,h.y+h.h+40,17,'#fffaf0');gd(px,h.y+h.h+40,9,'#e8dcc0')}   // verandah and columns
 gr(cx-60,h.y+h.h+8,120,40,'#3a2414');gr(cx-2,h.y+h.h+8,4,40,'#d8b84a');gr(cx-160,h.y+h.h-66,320,52,'#1f3a2a');G.strokeStyle='#d8b84a';G.lineWidth=4;G.strokeRect(cx-160,h.y+h.h-66,320,52);gt('CRIME ACADEMY',cx,h.y+h.h-30,26,'#f1d58a');   // the board over the door
 for(const bx of [h.x+120,h.x+h.w-160]){gr(bx,h.y+h.h-8,40,120,'#1f6a3a');gp([[bx,h.y+h.h+112],[bx+20,h.y+h.h+96],[bx+40,h.y+h.h+112]],'#cfc4ac');gd(bx+20,h.y+h.h+40,11,'#d8b84a')}   // banners
 // the yard's things, smartened up
 for(const c of I.crates){iRR(c.x+6,c.y+8,c.w,c.h,6,'rgba(0,0,0,.25)');iRR(c.x,c.y,c.w,c.h,6,'#3a3d42');gr(c.x+10,c.y+10,c.w-20,c.h-20,'#4a4e54');gr(c.x,c.y+c.h/2-5,c.w,10,'#c9a35a');gt('◆',c.x+c.w/2,c.y+c.h/2+12,30,'#d8b84a')}   // gun cases
 const t=I.table;iRR(t.x+12,t.y+14,t.w,t.h,14,'rgba(0,0,0,.25)');iRR(t.x,t.y,t.w,t.h,14,iLin(t.x,t.y,t.x+t.w,t.y+t.h,[[0,'#5a3a22'],[.5,'#7a5434'],[1,'#5a3a22']]));gr(t.x+40,t.y+30,t.w-80,t.h-60,'#e8dcb8');
 gl([[t.x+70,t.y+60],[t.x+170,t.y+90],[t.x+260,t.y+70],[t.x+320,t.y+130]],'#2f6f8f',5);gd(t.x+250,t.y+110,10,'#c0392b');gl([[t.x+240,t.y+100],[t.x+260,t.y+120]],'#c0392b',4);gl([[t.x+260,t.y+100],[t.x+240,t.y+120]],'#c0392b',4);
 gd(t.x+60,t.y+40,12,'#c9a35a');gd(t.x+t.w-60,t.y+t.h-40,12,'#f4f0e6');
 for(const [px,py] of [[t.x-50,t.y+105],[t.x+t.w+55,t.y+105],[t.x+80,t.y+265],[t.x+280,t.y+265]]){iRR(px-28,py-28,56,56,12,'#2a1a10');iRR(px-22,py-22,44,44,10,'#7a2a24')}   // leather chairs
 const jp=I.jeep;iRR(jp.x+14,jp.y+16,jp.w,jp.h,34,'rgba(0,0,0,.35)');for(const [wx,wy] of [[jp.x-10,jp.y+60],[jp.x+jp.w-14,jp.y+60],[jp.x-10,jp.y+300],[jp.x+jp.w-14,jp.y+300]])iRR(wx,wy,24,70,6,'#0e0e10');
 iRR(jp.x,jp.y,jp.w,jp.h,34,iLin(jp.x,0,jp.x+jp.w,0,[[0,'#121418'],[.5,'#2a2e36'],[1,'#121418']]));iRR(jp.x+18,jp.y+80,jp.w-36,90,14,'#3a4a5e');iRR(jp.x+18,jp.y+180,jp.w-36,150,10,'#1a1d22');iRR(jp.x+22,jp.y+344,jp.w-44,40,10,'#3a4a5e');
 gr(jp.x+30,jp.y+6,30,8,'#f6e3a8');gr(jp.x+jp.w-60,jp.y+6,30,8,'#f6e3a8');gl([[jp.x+30,jp.y+190],[jp.x+60,jp.y+320]],'rgba(255,255,255,.12)',8);   // a black SUV
 iRR(I.gen.x,I.gen.y,I.gen.w,I.gen.h,8,'#3a3d42');gr(I.gen.x+10,I.gen.y+10,50,70,'#1a1a1a');gd(I.gen.x+95,I.gen.y+45,18,'#c9a35a');
 gd(I.tank.x,I.tank.y,I.tank.r+10,'#f4f0e6');gd(I.tank.x,I.tank.y,I.tank.r,iLin(I.tank.x,I.tank.y-80,I.tank.x,I.tank.y+80,[[0,'#3fc0d8'],[1,'#1f8aa8']]));for(let k=0;k<3;k++)gd(I.tank.x+Math.cos(wt*.6+k*2)*30,I.tank.y+Math.sin(wt*.6+k*2)*30,6,'rgba(255,255,255,.5)');   // the tank is a fountain now
 // hedges and potted palms along the walls inside
 for(let xx=ix+120;xx<ix+iw-100;xx+=110)if(xx<h.x-60||xx>h.x+h.w+20){ge(xx,iy+40,50,26,0,'#3f7a34');ge(xx-8,iy+34,30,14,0,'#58a048')}
 for(const [px,py] of [[ix+60,Wl.y+Wl.h-120],[ix+iw-60,Wl.y+Wl.h-120],[Wl.gate[0]-90,Wl.y+Wl.h-110],[Wl.gate[1]+90,Wl.y+Wl.h-110]])iPalmPot(px,py,wt);
 // the wall: cream with a stone coping, pillars with lamps, a wrought-iron gate folded open
 for(const s of I.solids.slice(0,5)){gr(s.x+10,s.y+12,s.w,s.h,'rgba(0,0,0,.25)');gr(s.x,s.y,s.w,s.h,'#f4ecd8');gr(s.x+8,s.y+8,s.w-16,s.h-16,'#e0d4b8');const lng=s.w>s.h;for(let k=0;k<(lng?s.w:s.h);k+=200)lng?gr(s.x+k,s.y-6,40,s.h+12,'#f8f2e2'):gr(s.x-6,s.y+k,s.w+12,40,'#f8f2e2')}
 for(const gx of Wl.gate){gr(gx-45,Wl.y+Wl.h-80,90,100,'#f8f2e2');gr(gx-35,Wl.y+Wl.h-70,70,80,'#d8c9a0');gd(gx,Wl.y+Wl.h-30,22,'#c9a35a');gd(gx,Wl.y+Wl.h-30,13,'#fff1c0')}
 for(const [gx,dirn] of [[Wl.gate[0]+40,1],[Wl.gate[1]-40,-1]]){for(let k=0;k<6;k++)gl([[gx,Wl.y+Wl.h-20+k*0],[gx+dirn*18,Wl.y+Wl.h-150+k*22]],'#1e1f22',4);gl([[gx,Wl.y+Wl.h-20],[gx+dirn*30,Wl.y+Wl.h-160]],'#c9a35a',6)}
 // two flags flanking the carpet
 for(const f of I.flags){gd(f.x,f.y,30,'#f4ecd8');gd(f.x,f.y,20,'#c9a35a');G.save();G.translate(f.x,f.y);for(let k=0;k<8;k++){const w1=Math.sin(wt*5-k*.8+f.x)*10;gr(k*20,-56+w1,21,100,k%2?'#2e8a4a':'#38a057')}gd(80,-5+Math.sin(wt*5-4*.8+f.x)*10,16,'#f1d58a');G.restore();gd(f.x,f.y,9,'#3a3a3a')}
 // the helicopter on its pad
 const hc=I.heli;G.save();G.translate(hc.x,hc.y);G.rotate(hc.a);G.scale(1.35,1.35);iRR(-80+16,-60+20,300,120,60,'rgba(0,0,0,.28)');gr(120,-10,230,20,'#1a1a1a');gr(330,-40,20,80,'#1a1a1a');
 iRR(-120,-62,250,124,62,iLin(0,-62,0,62,[[0,'#1a1d22'],[.5,'#3a3f48'],[1,'#1a1d22']]));iRR(-112,-44,90,88,40,'#3a6a8a');gd(-80,-20,14,'rgba(255,255,255,.35)');gr(-20,-66,120,8,'#c9a35a');gr(-20,58,120,8,'#c9a35a');
 G.rotate(wt*.4);for(let k=0;k<4;k++){G.rotate(Math.PI/2);gr(0,-8,300,16,'rgba(30,30,34,.85)')}gd(0,0,16,'#c9a35a');G.restore()}
function drawHome(h,wt){const e=h.door==='e',dx=e?h.x+h.w:h.x,dy=h.y+h.h/2,out=e?1:-1;   // a gang member's villa: garden, hip roof, door, nameboard
 iRR(h.x-50,h.y-50,h.w+100,h.h+100,30,'rgba(70,120,50,.35)');for(let k=0;k<(h.w+100)/60;k++){ge(h.x-50+30+k*60,h.y-50,30,18,0,'#3f7a34');ge(h.x-50+30+k*60,h.y+h.h+50,30,18,0,'#3f7a34')}   // a clipped hedge round the garden
 G.save();G.lineCap='round';G.strokeStyle='#e4dccb';G.lineWidth=70;G.beginPath();G.moveTo(dx+out*40,dy);G.lineTo(h.pathX??(e?ISL.wall.x-10:ISL.wall.x+ISL.wall.w+10),dy);G.stroke();G.lineCap='butt';G.setLineDash([4,56]);G.strokeStyle='rgba(120,100,70,.35)';G.lineWidth=66;G.stroke();G.restore();   // a paved footpath
 G.fillStyle='rgba(0,0,0,.3)';G.fillRect(h.x+26,h.y+26,h.w,h.h);const sh=c=>{const n=parseInt(c.slice(1),16),f=(v,m)=>Math.max(0,Math.min(255,Math.round(v*m)));return m=>`rgb(${f(n>>16,m)},${f(n>>8&255,m)},${f(n&255,m)})`};const S=sh(h.roof);
 iHipRoof(h,S(1),S(.7),S(1.25),h.who==='you'?'#7ff0ad':'#d8b84a');
 gr(e?h.x+h.w-6:h.x-24,dy-45,30,90,'#3a2414');gr(e?h.x+h.w+10:h.x-70,dy-70,60,140,'#f4ecd8');gr(e?h.x+h.w+10:h.x-70,dy-70,60,6,'#d8b84a');   // door and marble step
 for(const sy of [dy-90,dy+90])iLamp(e?h.x+h.w+40:h.x-40,sy);
 iRR(h.x+(e?36:h.w-96),h.y+h.h-110,60,90,6,'#1f3a5a');for(let k=0;k<3;k++)gr(h.x+(e?36:h.w-96)+4,h.y+h.h-106+k*30,52,2,'rgba(255,255,255,.3)');   // solar panels
 gd(h.x+(e?60:h.w-60),h.y+60,22,'#e8e8e0');gd(h.x+(e?60:h.w-60),h.y+60,8,'#9a9a92');   // the dish
 if(h.big){iRR(h.x+40,h.y+h.h-100,140,70,8,'#e8b21c');for(let k=0;k<5;k++)gr(h.x+48+k*28,h.y+h.h-100,14,70,'#f4f0e6');gd(h.x+h.w-120,h.y+80,30,'#38a057')}   // Bunty's: a striped awning, a green flag
 const bx=dx+out*(h.pathX?120:95),by=dy-110;gl([[bx,by+40],[bx,by+70]],'#c9a35a',8);iRR(bx-80,by-8,160,52,8,'#d8b84a');iRR(bx-74,by-2,148,40,6,h.who==='you'?'#1f6a3a':'#2a1e14');   // the nameboard, framed in gold
 gt(h.name,bx,by+26,h.name.length>8?16:20,'#fff4d6')}
function drawFirePit(wt){const f=ISL.fire;gd(f.x,f.y,260,'rgba(230,220,195,.7)');for(let k=0;k<12;k++){const a=k/12*Math.PI*2;gl([[f.x+Math.cos(a)*200,f.y+Math.sin(a)*200],[f.x+Math.cos(a)*250,f.y+Math.sin(a)*250]],'rgba(160,140,110,.4)',3)}   // a paved circle
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2;G.save();G.translate(f.x+Math.cos(a)*170,f.y+Math.sin(a)*170);G.rotate(a+Math.PI/2);iRR(-46,-20,92,40,10,'#7a5434');iRR(-40,-14,80,28,8,k%2?'#2e8a4a':'#f1d58a');G.restore()}   // cushioned benches
 gd(f.x,f.y,86,'#4a4036');for(let k=0;k<10;k++){const a=k/10*Math.PI*2;gd(f.x+Math.cos(a)*82,f.y+Math.sin(a)*82,16,'#9a958a')}
 for(let k=0;k<5;k++){const fl=.6+.4*Math.sin(wt*9+k*2);gd(f.x+(rnd(k)-.5)*50,f.y+(rnd(k+1)-.5)*50,26*fl,k%2?'rgba(255,170,60,.9)':'rgba(255,220,120,.8)')}
 iGlow(f.x,f.y,300,`rgba(255,160,70,${.16+.05*Math.sin(wt*7)})`)}
function drawIslandOver(wt){if(V3.recording)return V3.live.islandOver(wt);const I=ISL;   // above people: palm crowns, the watchtower's roof, the lights
 for(const p of I.palms){G.save();G.translate(p.x+40,p.y+40);for(let k=0;k<8;k++){const a=k/8*Math.PI*2+rnd(p.seed)*3;ge(Math.cos(a)*p.r*.45,Math.sin(a)*p.r*.45,p.r*.55,p.r*.16,a,'rgba(0,0,0,.16)')}G.restore();
  G.save();G.translate(p.x,p.y);G.rotate(Math.sin(wt*1.2+p.seed)*.04);for(let k=0;k<8;k++){const a=k/8*Math.PI*2+rnd(p.seed)*3;ge(Math.cos(a)*p.r*.45,Math.sin(a)*p.r*.45,p.r*.55,p.r*.16,a,k%2?'#3f7a34':'#58a048');gl([[0,0],[Math.cos(a)*p.r*.95,Math.sin(a)*p.r*.95]],'rgba(30,60,20,.35)',3)}gd(0,0,24,'#7a6a3a');gd(-6,-6,8,'#5a4a22');G.restore()}
 const tw=I.tower;gr(tw.x-30+20,tw.y-30+20,tw.w+60,tw.h+60,'rgba(0,0,0,.25)');iHipRoof({x:tw.x-30,y:tw.y-30,w:tw.w+60,h:tw.h+60},'#b24a30','#7e2e1e','#d0623e','#d8b84a');gd(tw.x+tw.w/2,tw.y+tw.h/2,14,'#d8b84a');
 // string lights over the courtyard, lamps along the paths, the lamps at every door
 const Wl=I.wall,y0=Wl.y+Wl.t,y1=Wl.y+Wl.h-Wl.t;
 for(const [a,b] of [[[Wl.x+60,I.house.y+I.house.h+120],[Wl.x+Wl.w-60,y1-60]],[[Wl.x+Wl.w-60,I.house.y+I.house.h+120],[Wl.x+60,y1-60]]]){const n=22;let prev=null;
  for(let k=0;k<=n;k++){const u=k/n,px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u+Math.sin(u*Math.PI)*60;if(prev)gl([prev,[px,py]],'rgba(30,30,30,.6)',2);prev=[px,py];
   const on=.6+.4*Math.sin(wt*3+k);gd(px,py,6,['#ffd27a','#ff8a80','#7ff0ad','#7fc8f0'][k%4]);iGlow(px,py,36,`rgba(255,220,150,${.12*on})`)}}
 for(const l of I.lamps)iGlow(l.x,l.y,l.r||150,'rgba(255,220,150,.16)');
 for(let y=I.wall.y+I.wall.h+150;y<I.jetty.y+200;y+=260)for(const xx of [I.mid-135,I.mid+135]){iLamp(xx,y);iGlow(xx,y,140,'rgba(255,220,150,.15)')}
 for(let y=I.jetty.y+300;y<I.end;y+=200)for(const xx of [I.jetty.x-8,I.jetty.x+I.jetty.w+8])iGlow(xx,y,90,'rgba(255,210,140,.18)')}
function islandScene(t){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(islandScene.at||now))/1000);islandScene.at=now;
 walk();combatTick();if(!paused)islandTick(dt);followIsland(false);const wt=(paused||now)/1000,v={l:camX,r:camX+W,t:camY,b:camY+H};
 base('#235d7a');x.save();x.translate(-camX,-camY);G=x;drawIsland(wt,v);
 boatTop(ISL.boat.x,ISL.boat.y+Math.sin(wt*1.5)*5,ISL.boat.ang+Math.sin(wt*1.1)*.02,ISL.boat.l,CREW_BOAT.name);
 for(const p of ISL.crew)if(!p.up&&!p.out){person(p.x,p.y,p.ang,p,wt,false);if(p.guard){G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(14,-22,46,7,'#1e1f22');G.restore()}}
 if(isl.b&&!isl.out){person(isl.b.x,isl.b.y,isl.b.ang,BUNTY_LOOK,wt,isl.b.moving)}
 drawMob(wt);x.restore();
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;drawIslandOver(wt);for(const p of ISL.crew)if(p.up&&!p.out){person(p.x,p.y,p.ang,p,wt,false);G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(14,-22,46,7,'#1e1f22');G.restore()}
 if(isl.mode==='door'&&!salimCut){const h=ISL.homes[0],y=h.y+h.h/2-90+Math.sin(wt*5)*8;gp([[h.x+h.w+40,y-22],[h.x+h.w+40,y+22],[h.x+h.w+10,y]],'#7ff0ad');gt('GO IN',h.x+h.w+100,y+9,24,'#7ff0ad')}   // your door
 if(isl.b&&!isl.out&&(isl.mode==='walk'||isl.mode==='lead')){const y=isl.b.y-70+Math.sin(wt*5)*6;gp([[isl.b.x-16,y-22],[isl.b.x+16,y-22],[isl.b.x,y]],'#7fc8f0');gt('BUNTY',isl.b.x,y-34,26,'#7fc8f0')}
 x.restore();G=null;
 skyLight('island');   // the time of day (js/daynight.js)
 if(salimCut)salimCutHud();else{boatPrompt();thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw()}cheatsDraw();
 story(t);doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
