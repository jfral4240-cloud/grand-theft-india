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
function boatPromptText(){if(paused||salimCut||driving||voyage||cops||doorFade)return null;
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
 label(usingPad?'◀ ▶ CHOOSE   ·   ✕ CONFIRM':'← → OR 1 / 2 CHOOSE   ·   E / ENTER CONFIRM   ·   OR TAP ONE',640,H-22,14,'rgba(255,244,214,.65)');x.restore()}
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
  for(const o of cops.list){o.path=[{x:o.x,y:o.y-1400}];o.i=0}setTimeout(()=>startVoyage('island'),2200)}}}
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
 setTimeout(()=>{if(area!=='dharavi')return;held.clear();salimCut={lines:[['BUNTY','Get in! Get in! Before the whole police station turns up!']],i:0,at:performance.now()+200,end:()=>startVoyage('island')}},1300)}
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
 for(const o of cops.list){if(cops.phase==='leave'&&Math.hypot(o.x-P.x,o.y-P.y)>1300)continue;person(o.x,o.y,o.ang,COP_LOOK,t,o.moving);copCap(o.x,o.y,o.ang)}}
function copCap(px,py,ang){G.save();G.translate(px,py);G.rotate(ang);G.scale(SIZE,SIZE);ge(-1,0,14,15,0,'#8a6f3c');ge(6,0,6,13,0,'#6b5530');gd(-3,0,3,'#c0392b');G.restore()}   // the khaki beret
function shoutDraw(t){if(!bShout||!bt)return;const age=performance.now()-bShout.at;if(age>3200)return;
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
 if(T>1&&T<L-.8)label(usingPad?'CREATE: SKIP':'X: SKIP',W-GAP,H-28,13,'rgba(255,244,214,.45)','right');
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
const ISL=(()=>{const I={w:5400,h:4600,c:{x:2600,y:1850},solids:[],palms:[],rocks:[]};const r=prng(8181);
 I.sand=[...Array(48).keys()].map(i=>{const a=i/48*Math.PI*2,q=1+.06*Math.sin(3*a+1)+.04*Math.sin(7*a+2);return[I.c.x+Math.cos(a)*2050*q,I.c.y+Math.sin(a)*1550*q]});
 I.grass=I.sand.map(([px,py])=>[I.c.x+(px-I.c.x)*.9,I.c.y+(py-I.c.y)*.9]);
 let by=I.c.y;while(inPoly(I.sand,2610,by))by+=10;I.jetty={x:2540,y:by-160,w:140,h:660};I.end=by+500;
 I.boat={x:2560,y:I.end+165,ang:0,l:980};I.spawn={x:2610,y:I.end-110};
 I.wall={x:1800,y:800,w:1600,h:1500,t:50,gate:[2460,2760]};const Wl=I.wall;
 I.solids.push({x:Wl.x,y:Wl.y,w:Wl.w,h:Wl.t},{x:Wl.x,y:Wl.y,w:Wl.t,h:Wl.h},{x:Wl.x+Wl.w-Wl.t,y:Wl.y,w:Wl.t,h:Wl.h},{x:Wl.x,y:Wl.y+Wl.h-Wl.t,w:Wl.gate[0]-Wl.x,h:Wl.t},{x:Wl.gate[1],y:Wl.y+Wl.h-Wl.t,w:Wl.x+Wl.w-Wl.gate[1],h:Wl.t});
 I.house={x:2000,y:880,w:1200,h:520};I.table={x:2050,y:1720,w:380,h:210};I.jeep={x:2930,y:1620,w:210,h:400};I.tower={x:3210,y:850,w:140,h:140};
 I.crates=[{x:1880,y:1500,w:170,h:170},{x:1880,y:1690,w:170,h:170},{x:2070,y:1520,w:150,h:150}];I.gen={x:3190,y:1960,w:130,h:90};I.tank={x:3250,y:2170,r:75};
 I.solids.push(I.house,I.table,I.jeep,I.tower,...I.crates,I.gen);I.flag={x:2610,y:1530};
 I.fire={x:1150,y:2650};
 // every member of the gang has a house of his own round the compound, door facing the wall, his name on a board out front
 const home=(name,who,x,y,w,h,door,roof,big)=>({name,who,x,y,w,h,door,roof,big});
 I.homes=[home('YOUR HOUSE','you',1190,880,400,300,'e','#3f6f9a'),home('KAKA','crew0',1190,1380,400,300,'e','#8a5a3a'),home('PAPPU','crew1',1190,1880,400,300,'e','#4f7a3f'),
  home('TIGER','crew2',3610,880,400,300,'w','#6a4c93'),home('SHANKAR','guard3',3610,1380,400,300,'w','#5a5a5a'),home('BALLU','guard4',3610,1880,400,300,'w','#7a6a3a'),home('RAJU','guard5',3610,2380,400,300,'w','#8a3a3a'),
  {...home('BUNTY','bunty',2990,2740,560,360,'w','#1f6f8a',1),pathX:2700}];   // Bunty's, the biggest, just off the path up from the jetty
 I.solids.push(...I.homes);
 for(let n=0;n<200&&I.palms.length<26;n++){const p={x:I.c.x+(r()-.5)*4000,y:I.c.y+(r()-.5)*3000,r:150+r()*80,seed:n};if(!inPoly(I.grass,p.x,p.y)||inside(p.x,p.y,Wl,300)||Math.abs(p.x-2610)<260&&p.y>2200||Math.hypot(p.x-I.fire.x,p.y-I.fire.y)<400||I.homes.some(h=>inside(p.x,p.y,h,200))||I.palms.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<420))continue;I.palms.push(p)}
 for(let i=0;i<48;i++){if(r()<.62)continue;const [px,py]=I.sand[i];if(Math.abs(px-2610)<600&&py>I.c.y)continue;const o=.01+r()*.06,n=1+Math.floor(r()*3);   // rocks in little clusters, a few out in the surf
  for(let k=0;k<n;k++)I.rocks.push({x:px+(px-I.c.x)*o+(r()-.5)*180,y:py+(py-I.c.y)*o+(r()-.5)*180,r:(k?30:55)+r()*(k?35:70),seed:i*7+k})}
 I.crew=[{x:2480,y:1820,shirt:'#7a3b2e',hair:'#8a8a86',v:0,ph:0,look:I.table},   // Kaka, Pappu and Tiger at the table; Shankar, Ballu and Raju on guard
 {x:2080,y:2010,shirt:'#3d6b3a',hair:'#17110d',v:0,ph:1,look:I.table},{x:2330,y:2010,shirt:'#5b4a8a',hair:'#2a1a10',v:0,ph:2,look:I.table},
  {x:2380,y:2390,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:3,ang:Math.PI/2,guard:1},{x:2840,y:2390,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:4,ang:Math.PI/2,guard:1},{x:3280,y:920,shirt:'#2d2d2d',hair:'#17110d',v:0,ph:5,ang:.6,guard:1,up:1}];
 for(const p of I.crew)if(p.look)p.ang=Math.atan2(p.look.y+p.look.h/2-p.y,p.look.x+p.look.w/2-p.x);
 I.table0={x:2250,y:1640};return I})();
const isl={b:null,mode:null};   // Bunty on the island: {x,y,ang,path,i,moving}
const atIslandBoat=()=>Math.hypot(P.x-ISL.spawn.x,P.y-ISL.spawn.y)<260;
function islandBlocked(a,b,r=R){const I=ISL;if(a<r||b<r||a>I.w-r||b>I.h-r)return true;
 const onJetty=a>I.jetty.x+r-10&&a<I.jetty.x+I.jetty.w-r+10&&b>I.jetty.y&&b<I.end;
 if(!onJetty&&!inPoly(I.sand,a,b))return true;
 const rr=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 if(I.solids.some(rr)||Math.hypot(a-I.tank.x,b-I.tank.y)<I.tank.r+r)return true;
 if(I.palms.some(p=>Math.hypot(a-p.x,b-p.y)<30+r))return true;
 if(I.crew.some(p=>!p.up&&Math.hypot(a-p.x,b-p.y)<26+r))return true;
 return !!(isl.b&&Math.hypot(a-isl.b.x,b-isl.b.y)<26+r)}
function followIsland(snap){const I=ISL,s=salimCut&&isl.b,fx=s?(P.x+isl.b.x)/2:P.x,fy=s?(P.y+isl.b.y)/2-80:P.y-160;
 const tx=Math.max(0,Math.min(I.w-W,fx-W/2)),ty=Math.max(0,Math.min(I.h-H,fy-H/2));if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
const ARRIVE_LINES=()=>[['BUNTY','Moti Tapu. Welcome home.'],['YOU','Home? It is a rock with a wall round it.'],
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
const PAD_DOOR_SPOT={x:1700,y:1130};
function leadHome(there){if(there){isl.b={...PAD_DOOR_SPOT,ang:Math.PI};isl.mode='door';return}
 isl.mode='lead';isl.b.path=[{x:2610,y:ISL.spawn.y-500},{x:2610,y:2430},{x:1700,y:2430},{...PAD_DOOR_SPOT}];isl.b.i=0;think('Follow Bunty.',2400)}
function islandBunty(){if(!isl.b||isl.mode!=='walk'&&isl.mode!=='talk'&&isl.mode!=='lead'&&isl.mode!=='door'){isl.b={...ISL.table0,ang:Math.PI/2};isl.mode='table'}}
function islandTick(dt){if(!isl.b)islandBunty();const b=isl.b;b.moving=false;
 if(isl.mode==='talk')b.ang=Math.atan2(P.y-b.y,P.x-b.x);
 else if(isl.mode==='walk'){if(copStep(b,dt,190)){isl.mode='table';b.ang=Math.PI/2}}
 else if(isl.mode==='lead'){if(Math.hypot(P.x-b.x,P.y-b.y)>650){b.moving=false;b.ang=Math.atan2(P.y-b.y,P.x-b.x)}else if(copStep(b,dt,200)){isl.mode='door'}}   // he waits if you fall behind
 else if(isl.mode==='door'){if(save.padTour){isl.b=null;isl.mode=null;return}const h=ISL.homes[0];b.ang=Math.hypot(P.x-b.x,P.y-b.y)<500?Math.atan2(P.y-b.y,P.x-b.x):Math.atan2(h.y+h.h/2-b.y,h.x+h.w-b.x);
  if(!isl.toldDoor&&Math.hypot(P.x-b.x,P.y-b.y)<280&&!salimCut){isl.toldDoor=1;held.clear();salimCut={lines:[['BUNTY','This one, with the blue roof. Your name is on the board. Go on, in you go.']],i:0,at:performance.now()+200,end:()=>{}}}}
 else if(isl.mode==='table')b.ang=Math.hypot(P.x-b.x,P.y-b.y)<500?Math.atan2(P.y-b.y,P.x-b.x):Math.atan2(ISL.table.y+100-b.y,ISL.table.x+190-b.x)}
function islandPlace(){const I=ISL;if(inside(P.x,P.y,I.house,140))return 'MOTI TAPU · THE CRIME ACADEMY';const hm=I.homes.find(h=>inside(P.x,P.y,h,200));if(hm)return 'MOTI TAPU · '+(hm.who==='you'?'YOUR HOUSE':hm.name+"'S HOUSE");if(inside(P.x,P.y,I.wall))return 'MOTI TAPU · THE SYNDICATE COMPOUND';if(P.y>I.jetty.y+100&&Math.abs(P.x-2610)<200)return 'MOTI TAPU · THE JETTY';return 'MOTI TAPU · SYNDICATE TERRITORY'}
function drawIsland(wt,v){const I=ISL;
 gr(v.l,v.t,W,H,'#235d7a');   // the sea, and the swell over it
 for(let i=0;i<120;i++){const px=rnd(i)*I.w,py=rnd(i+.5)*I.h,dx=Math.sin(wt*.8+i)*30;if(px<v.l-200||px>v.r+200||py<v.t-50||py>v.b+50)continue;gl([[px+dx,py],[px+dx+60,py-8],[px+dx+120,py]],'rgba(200,235,245,.2)',4,'round')}
 G.save();G.beginPath();I.sand.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();
 G.strokeStyle='rgba(240,250,250,.35)';G.lineWidth=90+Math.sin(wt*1.4)*16;G.stroke();G.strokeStyle='rgba(80,160,170,.5)';G.lineWidth=40;G.stroke();G.restore();   // surf and shallows
 gp(I.sand,'#dcc48e');gp(I.grass,'#6f9a4c');
 for(let i=0;i<140;i++){const px=I.c.x+(rnd(i+3)-.5)*3600,py=I.c.y+(rnd(i+4)-.5)*2600;if(inPoly(I.grass,px,py))ge(px,py,40+rnd(i)*60,20+rnd(i+1)*30,rnd(i+2)*3,'rgba(60,100,40,.35)')}
 for(const k of I.rocks){gd(k.x+8,k.y+10,k.r,'rgba(0,0,0,.2)');gd(k.x,k.y,k.r,'#6e6a62');gd(k.x-k.r*.25,k.y-k.r*.25,k.r*.55,'#8a857b')}
 gp([[2560,2300],[2660,2300],[2700,I.jetty.y+200],[2520,I.jetty.y+200]],'#c9b07a');   // the path down to the jetty
 const j=I.jetty;gr(j.x-10,j.y+170,j.w+20,I.end-j.y-160,'#3a2a1a');gr(j.x,j.y+160,j.w,I.end-j.y-160,'#7a5c3c');for(let y=j.y+170;y<I.end;y+=34)gr(j.x,y,j.w,5,'rgba(30,20,10,.4)');
 for(let y=j.y+400;y<I.end;y+=200)for(const xx of [j.x-6,j.x+j.w+6])gd(xx,y,14,'#2f2a24');
 drawFirePit(wt);for(const h of I.homes)drawHome(h,wt);
 // the compound: walled, gravel yard, the house with the green flag in front of it
 const Wl=I.wall;gr(Wl.x,Wl.y,Wl.w,Wl.h,'#b8ab8c');for(let i=0;i<90;i++)gd(Wl.x+rnd(i+7)*Wl.w,Wl.y+rnd(i+8)*Wl.h,6+rnd(i)*8,'rgba(90,80,60,.25)');
 gr(Wl.x+200,Wl.y+700,Wl.w-400,90,'rgba(0,0,0,.06)');
 const h=I.house;gr(h.x+30,h.y+30,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,'#a8432c');gr(h.x+20,h.y+h.h/2-6,h.w-40,12,'#7e2e1e');for(let xx=h.x;xx<h.x+h.w;xx+=40)gr(xx,h.y,3,h.h,'rgba(0,0,0,.12)');   // terracotta roof
 gr(h.x+h.w/2-120,h.y+h.h-10,240,90,'#e8dcc0');gr(h.x+h.w/2-80,h.y+h.h+60,160,20,'#7a5a3a');gr(h.x+h.w/2-60,h.y+h.h+10,120,40,'#4a3020');   // the verandah and the door
 gt('CRIME ACADEMY',h.x+h.w/2,h.y+h.h/2-30,46,'rgba(255,235,200,.22)');
 gr(h.x+h.w/2-150,h.y+h.h-60,300,46,'#1f3a2a');gt('CRIME ACADEMY',h.x+h.w/2,h.y+h.h-28,24,'#f1d58a');   // the board over the door
 for(const c of I.crates){gr(c.x,c.y,c.w,c.h,'#8a6a3e');gr(c.x+8,c.y+8,c.w-16,c.h-16,'#a07a48');gl([[c.x+8,c.y+8],[c.x+c.w-8,c.y+c.h-8]],'#6a4a28',8)}
 const t=I.table;gr(t.x+12,t.y+14,t.w,t.h,'rgba(0,0,0,.25)');gr(t.x,t.y,t.w,t.h,'#6a4a2a');gr(t.x+40,t.y+30,t.w-80,t.h-60,'#e8dcb8');   // the planning table, a chart of the harbour spread on it
 gl([[t.x+70,t.y+60],[t.x+170,t.y+90],[t.x+260,t.y+70],[t.x+320,t.y+130]],'#2f6f8f',5);gd(t.x+250,t.y+110,10,'#c0392b');gl([[t.x+240,t.y+100],[t.x+260,t.y+120]],'#c0392b',4);gl([[t.x+260,t.y+100],[t.x+240,t.y+120]],'#c0392b',4);
 for(const [cx,cy] of [[t.x-50,t.y+60],[t.x-50,t.y+150],[t.x+t.w+50,t.y+60],[t.x+t.w+50,t.y+150]])gr(cx-26,cy-26,52,52,'#5a3a22');
 const jp=I.jeep;gr(jp.x+14,jp.y+14,jp.w,jp.h,'rgba(0,0,0,.3)');gr(jp.x,jp.y,jp.w,jp.h,'#4a5a3a');gr(jp.x+20,jp.y+90,jp.w-40,110,'#2b3a52');gr(jp.x+14,jp.y+210,jp.w-28,170,'#3e4c30');for(const [wx,wy] of [[jp.x-14,jp.y+60],[jp.x+jp.w-10,jp.y+60],[jp.x-14,jp.y+300],[jp.x+jp.w-10,jp.y+300]])gr(wx,wy,24,70,'#1a1a1a');
 gr(I.gen.x,I.gen.y,I.gen.w,I.gen.h,'#c9a227');gr(I.gen.x+10,I.gen.y+10,50,70,'#2a2a2a');gd(I.tank.x,I.tank.y,I.tank.r,'#2a6fb0');gd(I.tank.x,I.tank.y,I.tank.r-18,'#3a86c8');
 G.save();G.strokeStyle='#2a2a2a';G.lineWidth=4;G.beginPath();G.moveTo(1880,2160);G.quadraticCurveTo(2050,2200,2220,2160);G.stroke();G.restore();for(let k=0;k<5;k++)gr(1900+k*60,2165+Math.sin(k)*6,40,46,['#c0392b','#e8d6a8','#2f6f8f','#e8b21c','#6a4c93'][k]);   // washing
 // the wall itself, open at the gate, with lamps
 for(const s of I.solids.slice(0,5)){gr(s.x+8,s.y+10,s.w,s.h,'rgba(0,0,0,.25)');gr(s.x,s.y,s.w,s.h,'#e8e0cc');gr(s.x+6,s.y+6,s.w-12,s.h-12,'#cdbf9e')}
 for(const gx of Wl.gate){gr(gx-40,Wl.y+Wl.h-70,80,90,'#9a8a6a');gd(gx,Wl.y+Wl.h-25,16,`rgba(255,220,140,${.7+.2*Math.sin(wt*3)})`)}
 const f=I.flag;gd(f.x,f.y,36,'#9a8a6a');gl([[f.x,f.y],[f.x,f.y-6]],'#555',10);   // the flag: seen from above, flapping off its pole
 G.save();G.translate(f.x,f.y);for(let k=0;k<8;k++){const w1=Math.sin(wt*5-k*.8)*10;gr(k*22,-60+w1,23,110,k%2?'#2e8a4a':'#38a057')}gd(90,-5+Math.sin(wt*5-4*.8)*10,18,'#f1d58a');G.restore();gd(f.x,f.y,10,'#3a3a3a')}
function drawHome(h,wt){const e=h.door==='e',dx=e?h.x+h.w:h.x,dy=h.y+h.h/2,out=e?1:-1;   // a gang member's house: yard, roof, door, nameboard
 gr(h.x-40,h.y-40,h.w+80,h.h+80,'rgba(120,100,60,.25)');   // swept earth round it
 gl([[dx+out*40,dy],[h.pathX??(e?ISL.wall.x-10:ISL.wall.x+ISL.wall.w+10),dy]],'rgba(200,175,120,.7)',60,'round');   // a footpath to the compound wall
 gr(h.x+24,h.y+24,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,h.roof);gr(h.x,h.y+h.h/2-5,h.w,10,'rgba(0,0,0,.25)');for(let xx=h.x;xx<h.x+h.w;xx+=34)gr(xx,h.y,3,h.h,'rgba(0,0,0,.1)');   // the roof
 gr(e?h.x+h.w-6:h.x-24,dy-45,30,90,'#4a3020');gr(e?h.x+h.w+10:h.x-70,dy-70,60,140,'rgba(230,220,195,.8)');   // door and doorstep
 gd(h.x+(e?60:h.w-60),h.y+60,26,'#d8d8d0');gd(h.x+(e?60:h.w-60),h.y+60,10,'#9a9a92');   // a dish on every roof
 gr(h.x+(e?h.w-90:40),h.y+20,50,50,'#2a6fb0');   // and a water tank
 if(h.big){gr(h.x+40,h.y+h.h-90,120,60,'#e8b21c');gd(h.x+h.w-120,h.y+80,30,'#38a057')}   // Bunty's: a bit bigger, a yellow awning, a green flag
 const bx=dx+out*(h.pathX?120:95),by=dy-110;gl([[bx,by+40],[bx,by+70]],'#4a3020',8);gr(bx-76,by-6,152,48,'#2a2016');gr(bx-70,by,140,36,h.who==='you'?'#2e8a4a':'#5a4630');   // the nameboard
 gt(h.name,bx,by+26,h.name.length>8?16:20,'#fff4d6')}
function drawFirePit(wt){const f=ISL.fire;for(let k=0;k<6;k++){const a=k/6*Math.PI*2;gr(f.x+Math.cos(a)*170-40,f.y+Math.sin(a)*170-16,80,32,'#6a4a2a')}
 gd(f.x,f.y,80,'#4a4036');for(let k=0;k<8;k++){const a=k/8*Math.PI*2;gd(f.x+Math.cos(a)*80,f.y+Math.sin(a)*80,18,'#7a746a')}
 for(let k=0;k<5;k++){const fl=.6+.4*Math.sin(wt*9+k*2);gd(f.x+(rnd(k)-.5)*50,f.y+(rnd(k+1)-.5)*50,26*fl,k%2?'rgba(255,170,60,.9)':'rgba(255,220,120,.8)')}
 gd(f.x,f.y,220,`rgba(255,170,80,${.06+.03*Math.sin(wt*7)})`)}
function drawIslandOver(wt){const I=ISL;   // above people: palm crowns, the watchtower's roof
 for(const p of I.palms){G.save();G.translate(p.x+40,p.y+40);for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd(p.seed)*3;ge(Math.cos(a)*p.r*.45,Math.sin(a)*p.r*.45,p.r*.55,p.r*.16,a,'rgba(0,0,0,.18)')}G.restore();
  G.save();G.translate(p.x,p.y);const sw=Math.sin(wt*1.2+p.seed)*.04;G.rotate(sw);for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd(p.seed)*3;ge(Math.cos(a)*p.r*.45,Math.sin(a)*p.r*.45,p.r*.55,p.r*.16,a,k%2?'#3f7a34':'#4f8f3f')}gd(0,0,22,'#6a5a32');G.restore()}
 const tw=I.tower;gr(tw.x-30+20,tw.y-30+20,tw.w+60,tw.h+60,'rgba(0,0,0,.25)');gr(tw.x-30,tw.y-30,tw.w+60,tw.h+60,'#6a5a42');gr(tw.x-18,tw.y-18,tw.w+36,tw.h+36,'#8a7656');gd(tw.x+tw.w/2,tw.y+tw.h/2,18,'rgba(255,230,160,.6)')}
function islandScene(t){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(islandScene.at||now))/1000);islandScene.at=now;
 walk();combatTick();if(!paused)islandTick(dt);followIsland(false);const wt=(paused||now)/1000,v={l:camX,r:camX+W,t:camY,b:camY+H};
 base('#235d7a');x.save();x.translate(-camX,-camY);G=x;drawIsland(wt,v);
 boatTop(ISL.boat.x,ISL.boat.y+Math.sin(wt*1.5)*5,ISL.boat.ang+Math.sin(wt*1.1)*.02,ISL.boat.l,CREW_BOAT.name);
 for(const p of ISL.crew)if(!p.up){person(p.x,p.y,p.ang,p,wt,false);if(p.guard){G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(14,-22,46,7,'#1e1f22');G.restore()}}
 if(isl.b){person(isl.b.x,isl.b.y,isl.b.ang,BUNTY_LOOK,wt,isl.b.moving)}
 drawMob(wt);x.restore();
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;drawIslandOver(wt);for(const p of ISL.crew)if(p.up){person(p.x,p.y,p.ang,p,wt,false);G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(14,-22,46,7,'#1e1f22');G.restore()}
 if(isl.mode==='door'&&!salimCut){const h=ISL.homes[0],y=h.y+h.h/2-90+Math.sin(wt*5)*8;gp([[h.x+h.w+40,y-22],[h.x+h.w+40,y+22],[h.x+h.w+10,y]],'#7ff0ad');gt('GO IN',h.x+h.w+100,y+9,24,'#7ff0ad')}   // your door
 if(isl.b&&(isl.mode==='walk'||isl.mode==='lead')){const y=isl.b.y-70+Math.sin(wt*5)*6;gp([[isl.b.x-16,y-22],[isl.b.x+16,y-22],[isl.b.x,y]],'#7fc8f0');gt('BUNTY',isl.b.x,y-34,26,'#7fc8f0')}
 x.restore();G=null;
 const glow=x.createLinearGradient(0,0,W,H);glow.addColorStop(0,'rgba(255,190,120,.14)');glow.addColorStop(1,'rgba(60,20,40,.2)');x.fillStyle=glow;x.fillRect(0,0,W,H);   // evening light
 if(salimCut)salimCutHud();else{boatPrompt();thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw()}cheatsDraw();
 story(t);doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
