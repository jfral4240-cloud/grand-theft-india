// Main loop, title screen frame, music and input. Loaded last.
function frame(now){perfWatch(now);
 if(screen==='game'){V3.pre();house(paused?(paused-sceneStart)/1000:since());uprightNote();requestAnimationFrame(frame);return}
 const t=(now-start)/1000,film=V3.title?V3.title(t):(V3.show&&V3.show(false),V3.begin()&&V3.warm(7),false);   // the 3D city gets ready behind the drawing, then takes its place behind the logo (js/3d/title3.js)
 if(!film){x.setTransform(1,0,0,1,0,0);x.fillStyle='#0b0618';x.fillRect(0,0,c.width,c.height)}
 x.setTransform(S,0,0,S,ox,oy);x.save();if(!film){x.beginPath();x.rect(0,0,W,H);x.clip()}
 const hit=t>2.9&&t<3.3?(3.3-t)*28:0;
 x.save();x.translate(Math.sin(t*90)*hit,Math.cos(t*77)*hit);
 const z=1+(1-ease(prog(t,0,3)))*.12;x.translate(640,600);x.scale(z,z);x.translate(-640,-600);
 if(!film){titleStreet(t);titleCars(t);if(V3.titleDark>0)rect(-20,-20,W+40,H+40,`rgba(11,6,8,${V3.titleDark})`)}
 x.save();x.translate(640,16);x.scale(.74,.74);x.translate(-640,-58);
 badge(t);
 word('GRAND THEFT',640,125,15.5,['#d8c98f','#b8903f','#8f5f2a'],t,1.5);
 word('INDIA',640,262,22,['#b8743c','#8f3f28','#5e2a22'],t,2.5);
 x.restore();
 x.restore();
 if(t>2.9&&t<3.4){x.fillStyle=`rgba(190,165,120,${(3.4-t)*.7})`;x.fillRect(0,0,W,H)}
 if(!film){for(let i=0;i<500;i++){const k=i+Math.floor(t*12)*500;x.fillStyle=i%2?'rgba(0,0,0,.2)':'rgba(220,200,160,.15)';x.fillRect(rnd(k)*W,rnd(k+.5)*H,2,2)}
 const v=x.createRadialGradient(640,360,300,640,360,800);v.addColorStop(0,'rgba(60,45,20,0)');v.addColorStop(1,'rgba(25,18,8,.65)');x.fillStyle=v;x.fillRect(0,0,W,H)}
 const bar=55*ease(prog(t,0,.8))*(1-ease(prog(t,4.6,.8)));x.fillStyle='#000';x.fillRect(0,0,W,bar);x.fillRect(0,H-bar,W,bar);
 if(!music||t>5.6){x.globalAlpha=.55+.45*Math.sin(t*5);x.textAlign='center';x.font='bold 28px system-ui,sans-serif';
  x.lineWidth=7;x.strokeStyle='#150a2b';x.strokeText(keyOrTap('PRESS ENTER OR TAP','TAP')+(music?' TO START':' FOR MUSIC'),640,H-GAP);
  x.fillStyle='#fff4d6';x.fillText(keyOrTap('PRESS ENTER OR TAP','TAP')+(music?' TO START':' FOR MUSIC'),640,H-GAP);x.globalAlpha=1}
 if(debug)label('DEBUG MODE ON',GAP,t<5?75:GAP+17,17,'#7ff0ad','left');
 else if(devN>1&&performance.now()-devAt<900)label(`DEBUG MODE: ${DEV_TAPS-devN} MORE`,GAP,t<5?75:GAP+17,17,'#e8dcc0','left');
 label(soundText(),W-GAP,t<5?H-75:H-GAP,17,'#e8dcc0','right');
 const fade=1-prog(t,0,1);if(fade){x.fillStyle=`rgba(11,6,24,${fade})`;x.fillRect(0,0,W,H)}
 if(leaving){const a=(performance.now()-leaving)/900;if(film)V3.wash(`rgba(0,0,0,${cl(a)})`);else shade(a);setVolume(1-a);   // fade picture and music out
  if(a>=1){leaving=0;screen='game';sceneStart=performance.now();resetCall()}}
 x.restore();uprightNote();requestAnimationFrame(frame)}
function titleStreet(t){   // the drawn street, its sky and its train (js/title.js)
 const g=x.createLinearGradient(0,0,0,600);
 g.addColorStop(0,'#4d5254');g.addColorStop(.6,'#8a8575');g.addColorStop(1,'#a89573');
 x.fillStyle=g;x.fillRect(-20,-20,W+40,H+40);
 disc(640,430,90,'rgba(220,200,150,.35)');
 towers(t);sky(t);train(t);
 homes(t,545,30,40,98,true);rect(-20,330,W+40,215,'rgba(140,132,112,.3)');
 homes(t,606,90,300,132,false);wires(t);
 rect(-20,600,W+40,140,'#4b3f31');rect(-20,600,W+40,9,'#252019');
 for(let i=0;i<260;i++){const a=((rnd(i)*1500-t*300)%1500+1500)%1500-100,b=612+rnd(i+90)*108;
  rect(a,b,2+rnd(i+4)*7,2+rnd(i+8)*3,['#31291f','#6a5a45','#27211a','#7b7568'][i%4])}
 for(let i=0;i<6;i++){const a=((i*310+rnd(i)*100-t*300)%1860+1860)%1860-200,b=630+rnd(i+2)*70;
  x.beginPath();x.ellipse(a,b,55+rnd(i+6)*55,9+rnd(i)*8,0,0,7);x.fillStyle=i%2?'#6f705f':'#2a231b';x.fill()}}
function titleCars(t){   // the taxi, the rickshaw and the police after it
 const tx=((t*150+900)%1900)-300;x.save();x.translate(tx,622);x.scale(.62,.62);
 poly([[0,0],[0,-50],[50,-58],[78,-102],[180,-102],[222,-56],[275,-48],[275,0]],'#17161f');
 poly([[50,-58],[78,-108],[180,-108],[222,-56]],'#ffc41f');
 poly([[70,-62],[87,-95],[125,-95],[125,-62]],'#8fe0e8');poly([[137,-62],[137,-95],[172,-95],[202,-62]],'#8fe0e8');
 wheel(55,0,t);wheel(220,0,t);x.restore();
 const d=prog(t,3.3,1.8),e=prog(t,3.9,1.8);
 if(d){const a=-340+ease(d)*1130;
  for(let i=0;i<14;i++){const q=(t*2.2+rnd(i))%1;x.globalAlpha=(1-q)*.35;disc(a-q*190,672-q*40*rnd(i+9),6+q*22,'#b9a6c9')}
  x.globalAlpha=1;rickshaw(a,640,t)}
 if(e)police(-320+ease(e)*500,643,t)}
// first press starts the music; later presses skip or replay the intro
// The music lives in assets/music.mp3 (it used to be embedded as base64, which made the page 2.4MB).
const MUSIC_URL='assets/music.mp3',MUSIC_SECONDS=40;   // the track's real length; trims encoder padding so the loop is seamless
let audio,gain,muted=false,track;
async function music(){
 audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
 gain=audio.createGain();gain.gain.value=muted?0:.8;gain.connect(audio.destination);
 try{
  const res=await fetch(MUSIC_URL);if(!res.ok)throw new Error(res.status);
  const src=audio.createBufferSource();src.buffer=await audio.decodeAudioData(await res.arrayBuffer());
  src.loop=true;src.loopEnd=Math.min(MUSIC_SECONDS,src.buffer.duration);src.connect(gain);src.start()}
 catch(e){   // opened straight from disk (file://), where fetch is blocked: fall back to a plain audio element
  track=new Audio(MUSIC_URL);track.loop=true;track.volume=muted?0:.8;wake()}}
function wake(){   // browsers only allow sound after a tap or key press
 if(audio.state!=='running')audio.resume().catch(()=>{});
 if(track&&track.paused)track.play().catch(()=>{})}
for(const k of ['pointerup','touchend'])addEventListener(k,()=>{if(audio&&audio.state!=='running')wake()},true);   // for a finger only lifting it counts as a tap
music();   // tries to autoplay; browsers may wait for a tap or key
let screen='intro';
const elapsed=()=>(performance.now()-start)/1000;
const silent=()=>audio.state!=='running';
function setVolume(level){const v=muted?0:.8*cl(level);gain.gain.value=v;if(track)track.volume=v}
function toggleMute(){muted=!muted;setVolume(screen==='intro'?1:0)}
// Enter or tap: skip the intro, then fade into the game (the music is silent in the game)
function press(){
 if(screen==='game'){advance();return}
 if(leaving)return;
 if(elapsed()<=5.6)start=performance.now()-5800;else leaving=performance.now()}
function toMenu(){screen='intro';leaving=0;setVolume(1);start=performance.now()-5800}
// a tap on something in the world (x, y in the room or the city, h metres up)
const tapOn=(px,py,wx,wy,h,r)=>{const o=room(),q=V3.on?V3.onScreen(wx,wy,h):{x:o.x+wx,y:o.y+wy};return Math.hypot(px-q.x,py-q.y)<(V3.on?r*1.7:r)};
c.addEventListener('pointerdown',e=>{
 const d=pxr(),px=(e.clientX*d-ox)/S,py=(e.clientY*d-oy)/S;
 const wasSilent=silent();wake();
 if(screen==='game'){
  if(leaveHit(px,py)){leavePage();return}   // ✕ in the corner of a page (js/touch.js)
  if(derailCut){skipDerail();return}if(ngCut){ngSkip();return}
  if(voyage){skipVoyage();return}
  if(copChoice&&!paused){choiceTap(px,py);return}
  if(touchTap(e,px,py))return;   // the phone, weapons, brake and cancel buttons (js/touch.js)
  if(V3.on&&!paused&&V3.pointerDown(e,px,py))return;   // looking round, aiming and hitting in 3D (js/3d/play.js)
  if(paused&&page==='map')mapDown(e,px,py);
  else if(paused&&page==='shop')shopTap(px,py);
  else if(paused&&page==='fare')fareTap(px,py);
  else if(paused&&page==='checkin')checkinTap(px,py);
  else if(paused&&page==='dealer')dealerTap(px,py);
  else if(paused&&page==='scam')scamTap(px,py);
  else if(paused&&page==='pick')pickTap(px,py);
  else if(paused&&page==='phone')phoneTap(px,py);
  else if(paused&&page==='stash')stashTap(px,py);
  else if(paused&&page==='courses')coursesTap(px,py);
  else if(paused&&page==='lineup')lineupTap(px,py);
  else if(paused&&page==='steal')stealTap(px,py);
  else if(paused&&page==='wheel'&&wheelArrowAt(px,py)){wheelFlip()}
  else if(paused&&page==='wheel'){const i=wheelAt(px,py);if(i<0)closeWheel();else if(wheelSlots()[i])closeWheel(i)}
  else if(paused){const i=itemAt(px,py);if(i>=0)pauseItems()[i][1]()}
  else if(px>W-GAP-46&&py<GAP+46)pauseGame();
  else if(cheatHit(px,py))cheatTap(px,py);
  else if(eHit(px,py))ePress();
  else if(joyHit(px,py))joyStart(e,px,py);
  else if(promptTapAt(px,py))promptTapAt(px,py)();
  else if(touchOn('map')&&!BBG&&onMinimap(px,py))openMap(true);   // tap shortcuts: each one is a TOUCH CONTROLS setting, all off by default
  else if(touchOn('tap')&&shopTapAt(px,py))useShop(shopTapAt(px,py));
  else if((touchOn('tap')||joyOn())&&call.phase==='talk')advance();
  else if((touchOn('tap')||joyOn())&&inChapter())skipChapter();
  else if(touchOn('tap')&&call.phase==='ring'&&nearPhone()&&tapOn(px,py,PHONE.x,PHONE.y,1.1,75))advance();
  else if(touchOn('wheel')&&!BBG&&save.glock19&&call.phase!=='talk'&&!inChapter()&&tapOn(px,py,P.x,P.y,1.1,40))openWheel();
  else if(touchOn('tap')&&canOpenTrunk()&&area==='house'&&tapOn(px,py,TRUNK.x+TRUNK.w/2,TRUNK.y+TRUNK.h/2,.4,75))openTrunk();
  else if(touchOn('tap')&&area==='motihome'&&canOpenTrunk()&&tapOn(px,py,PAD.rack.x+PAD.rack.w/2,PAD.rack.y+PAD.rack.h/2,1.2,120))openTrunk();   // tap the gun locker
  else if(salimCut)salimNext();
  else attackAt(px,py);   // no more tap-to-walk: a click shoots or punches where you aim
  return}
 if(leaving)return;
 const labelY=elapsed()<5?H-75:H-GAP;
 if(px>940&&Math.abs(py-labelY+6)<26){if(!wasSilent)toggleMute();return}
 if(px<DEVBOX.w&&py<DEVBOX.h&&!debug){devTap(wasSilent);return}
 titleTap(wasSilent)});
// the very first tap during the intro only turns the music on, from the beginning
function titleTap(wasSilent){if(wasSilent&&elapsed()<=5.6){start=performance.now();return}press()}
// debug mode without a keyboard: five quick taps in the top left corner of the title screen. One tap on its own there is just a tap
const DEVBOX={w:300,h:170},DEV_TAPS=5;let devN=0,devAt=0,devWait=0;
function devTap(wasSilent){const now=performance.now();devN=now-devAt<900?devN+1:1;devAt=now;clearTimeout(devWait);
 if(devN>=DEV_TAPS){devN=0;debug=true;return}
 if(devN===1)devWait=setTimeout(()=>{devN=0;if(screen==='intro'&&!leaving)titleTap(wasSilent)},450)}
c.addEventListener('pointermove',e=>{if(screen==='game'&&paused&&page==='shop'){const d=pxr();shopHover((e.clientX*d-ox)/S,(e.clientY*d-oy)/S);return}if(screen==='game'&&paused){const d=pxr(),i=(page==='wheel'?wheelAt:itemAt)((e.clientX*d-ox)/S,(e.clientY*d-oy)/S);if(i>=0)pick=i}});
addEventListener('keydown',e=>{
 if(e.key==='Tab'&&screen==='game')e.preventDefault();
 if(e.repeat)return;
 const k=e.key.toLowerCase(),wasSilent=silent();wake();
 if(screen==='intro'){if(k==='/')e.preventDefault();typed=(typed+k).slice(-5);if(typed==='//dev')debug=true}
 if(k==='m'){if(screen==='game'&&save.phone&&(!paused||page==='phone')){page==='phone'&&paused?closePhone():openPhone();return}   // M: your phone, once you have one
  if(!wasSilent&&!leaving)toggleMute();return}
 if(screen==='game'){
  if(ngCut){ngKey(k);return}   // the call centre blowing up (js/naag.js)
  if(derailCut){derailKey(k);return}   // the train blowing up (js/derail.js)
  if(voyage){voyageKey(k);return}   // the boat trip (js/island.js)
  if(copChoice&&!paused&&choiceKey(k))return;
  if(paused&&page==='map')mapKey(k);
  else if(paused&&page==='shop')shopKey(k);
  else if(paused&&page==='fare')fareKey(k);
  else if(paused&&page==='checkin')checkinKey(k);
  else if(paused&&page==='dealer')dealerKey(k);
  else if(paused&&page==='scam')scamKey(k);
  else if(paused&&page==='pick')pickKey(k);
  else if(paused&&page==='phone')phoneKey(k);
  else if(paused&&page==='stash')stashKey(k);
  else if(paused&&page==='courses')coursesKey(k);
  else if(paused&&page==='lineup')lineupKey(k);
  else if(paused&&page==='steal')stealKey(k);
  else if(paused&&page==='wheel')wheelKey(k);
  else if(paused){const n=pauseItems().length;
   if(k==='escape'||k==='p'){if(page==='main')resumeGame();else pauseItems().at(-1)[1]()}
   else if(k==='arrowup'||k==='w')pick=(pick+n-1)%n;
   else if(k==='arrowdown'||k==='s')pick=(pick+1)%n;
   else if(k==='enter'||k===' ')pauseItems()[pick][1]()}
  else if(k==='`'&&debug)toggleCheats();
  else if(cheatsOpen&&CHEAT_KEYS.includes(k))cheatKey(k);
  else if(cheatsOpen&&(k==='['||k===']'))cheatTabKey(k);   // the cheats window's tabs
  else if(k==='escape'||k==='p')pauseGame();
  else if(k==='q'||k==='tab')openWheel();
  else if(k==='f')attack();
  else if(k==='n')openMap(true);
  else if(inChapter()){if(k==='x'||k===' '||k==='enter')skipChapter()}
  else if(k==='x')skipCall();
  else if(k==='e'||(k===' '||k==='enter')&&(!driving||salimCut))advance();   // while driving, Space is the handbrake: only E gets you out
  return}
 if(k==='escape'){if(leaving)toMenu()}
 else if(k==='enter'){if(wasSilent&&screen==='intro'&&elapsed()<=5.6)start=performance.now();else press()}});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)start-=5800;
requestAnimationFrame(frame);
