// Playing by touch: the extra round buttons (phone, weapons, brake, cancel), the way out of every page, and two notes for phones.
// The stick, the E button and the settings are in js/player.js; HIT and AIM belong to the 3D view (js/3d/play.js).
// ---------- fingers, or a mouse and keyboard? ----------
let fingers=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;   // whatever you used last counts
addEventListener('pointerdown',e=>{fingers=e.pointerType!=='mouse'},true);
addEventListener('keydown',e=>{if(e.isTrusted&&e.key!=='Unidentified')fingers=false},true);
const byTouch=()=>fingers&&!usingPad;
const keyOrTap=(keys,touch)=>byTouch()?touch:keys;   // the words for a keyboard, or the words for a finger
// ---------- the round buttons that come with JOYSTICK AND BUTTONS ----------
const talking=()=>call.phase==='talk'||inChapter()||!!salimCut;
const armed=()=>wheelAll().length>1;   // something besides your fists
const canCancel=()=>!!(GF&&(GF.phase==='aim'||GF.phase==='swing')||AQG&&AQG.phase==='play'&&!AQG.cine&&AQG.ball.state==='held'&&AQG.ball.by===0&&(AQG.ball.meter||AQG.ball.pm));
const TBTN=[
 {k:'shoot',x:1158,y:566,r:74,on:()=>bbPlaying(),go:()=>bbPress()},   // basketball (js/basketboard.js): held down, and let go in the green
 {k:'pass',x:1000,y:628,r:56,on:()=>bbPlaying()&&BBG.phase!=='over',go:()=>bbAlt()},
 {k:'phone',x:944,y:488,r:36,on:()=>save.phone&&!GF&&!AQG&&!BBG&&!workout,go:()=>openPhone()},
 {k:'wheel',x:944,y:584,r:36,on:()=>!driving&&!GF&&!AQG&&!BBG&&!workout&&armed(),go:()=>openWheel()},
 {k:'brake',x:1168,y:412,r:60,on:()=>!!driving,go:()=>{held.add(' ')},end:()=>{held.delete(' ')}},
 {k:'cancel',x:806,y:350,r:36,on:()=>canCancel(),go:()=>skipCall()}];
const tShown=()=>joyOn()&&screen==='game'&&!paused&&!talking()&&!voyage&&!derailCut&&!ngCut&&!doorFade?TBTN.filter(b=>b.on()):[];
let tDown=null;   // {id, b}: the finger that holds one of them down
const tEnd=e=>{if(tDown&&(!e||e.pointerId===tDown.id)){if(tDown.b.end)tDown.b.end();tDown=null}};
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,tEnd);addEventListener('blur',()=>tEnd());
// true: the finger was on one of these
function touchTap(e,px,py){if(V3.on&&V3.lockd&&V3.lockd())return false;   // the mouse is looking round: it has no place on the screen
 if(byTouch()&&salimCut&&!paused&&inR(px,py,{x:SKIPB.x-10,y:0,w:SKIPB.w+20,h:SKIPB.y+SKIPB.h+14})){skipCall();return true}
 if(paused||cheatHit(px,py))return false;
 if((joyOn()||touchOn('tap'))&&ringBox&&ringing()&&performance.now()-ringBox.at<1500&&inR(px,py,{x:ringBox.x,y:0,w:ringBox.w,h:ringBox.y+ringBox.h+16})){openPhone();return true}
 const b=tShown().find(b=>Math.hypot(px-b.x,py-b.y)<b.r+9);if(!b)return false;
 tEnd();tDown={id:e.pointerId,b,at:performance.now()};b.go();return true}
function touchDraw(){const now=performance.now();for(const b of tShown()){const down=tDown&&tDown.b===b,call=b.k==='phone'&&ringing(),lit=down||call,p=call?.5+.5*Math.sin(now/120):0;x.save();x.globalAlpha=down?.8:call?.75+.25*p:.42;
 disc(b.x,b.y,b.r,call?`rgba(24,110,52,${.7+.3*p})`:'rgba(0,0,0,.6)');x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.strokeStyle=call?'#7ff0ad':down?'#ffe14d':'#e8dcc0';x.lineWidth=lit?5:3;x.stroke();x.globalAlpha=lit?1:.88;
 if(b.k==='brake')label('BRAKE',b.x,b.y+7,20,down?'#ffe14d':'#fff4d6');
 else if(b.k==='shoot'||b.k==='pass')label(bbWord(b.k),b.x,b.y+9,b.k==='shoot'?27:22,down?'#ffe14d':'#fff4d6');
 else if(b.k==='cancel')label('✕',b.x,b.y+11,30,'#fff4d6');
 else if(b.k==='wheel')WEAPONS[equipped()].icon(b.x,b.y-1,.62);
 else{rr(b.x-11,b.y-19,22,38,5,'#fff4d6');rr(b.x-8,b.y-14,16,25,2,call?'#1a6e34':'#26221c');disc(b.x,b.y+15,1.8,'#26221c');const n=unread();if(n&&!call){disc(b.x+13,b.y-19,9,'#e8432e');label(n>9?'9+':''+n,b.x+13,b.y-15,12,'#fff')}}
 x.restore()}}
{const j0=joyDraw;joyDraw=function(){j0();touchDraw()}}
// a scene with people talking: a tap is the next line, this is the rest of it
const SKIPB={x:W-GAP-36-20-104,y:8,w:104,h:40};
function skipDraw(){if(!byTouch()||paused)return;rr(SKIPB.x,SKIPB.y,SKIPB.w,SKIPB.h,8,'rgba(70,54,28,.9)','#b8903f',2);label('SKIP',SKIPB.x+SKIPB.w/2,SKIPB.y+28,20,'#fff4d6')}
// the panel of a chase sits bottom left, where the stick is: with the stick on it moves up under the goal
const hudY=(h,train)=>joyOn()&&!usingPad?GAP+84:H-GAP-h-(train?120:0);
// ---------- leaving a page: ✕ in the corner where the pause button was ----------
const PAGE_KEYS={map:()=>mapKey,shop:()=>shopKey,fare:()=>fareKey,checkin:()=>checkinKey,dealer:()=>dealerKey,scam:()=>scamKey,pick:()=>pickKey,phone:()=>phoneKey,stash:()=>stashKey,courses:()=>coursesKey,lineup:()=>lineupKey,steal:()=>stealKey,wheel:()=>wheelKey};
const canLeave=()=>byTouch()&&paused&&!(page==='fare'&&fare&&fare.stage==='evade')&&!(page==='scam'&&SC&&SC.phase==='result')&&!(page==='courses'&&ac.exam)&&!(page==='phone'&&ph&&ph.view==='call');
const leaveHit=(px,py)=>canLeave()&&px>W-GAP-64&&py<GAP+64;
function leavePage(){tDown=null;const f=PAGE_KEYS[page];if(f)f()('escape');else if(page==='main')resumeGame();else pauseItems().at(-1)[1]()}
function leaveX(){if(!canLeave())return;const a=W-GAP-22,b=GAP+22;disc(a,b,24,'#3a2c18');x.beginPath();x.arc(a,b,24,0,7);x.strokeStyle='#b8903f';x.lineWidth=3;x.stroke();line([[a-9,b-9],[a+9,b+9]],'#fff4d6',4);line([[a+9,b-9],[a-9,b+9]],'#fff4d6',4)}
{const p0=pauseScreen;pauseScreen=function(){p0();leaveX()}}
// ---------- the CONTROLS page, for fingers ----------
const TOUCH_HELP=()=>[['Buttons on or off','TOUCH CONTROLS in this menu'],['Walk · sprint','Push the stick · all the way out'],...(V3.on?[['Look around','Drag anywhere else'],['Hit, shoot or throw','HIT, or tap your target · hold: automatic'],['Aim','AIM once, and once more to stop']]:[['Hit, shoot or throw','Tap where to aim']]),
 ['Answer, open, shop, get in or out','E, or tap what you want'],['Pickpocket or steal','E, or tap the label'],['Drive','Stick: gas and steer · BRAKE: handbrake'],['Weapons','The weapon button, or tap yourself'],['Your phone','The phone button, or tap ANSWER'],
 ['City map','Tap the minimap · pinch to zoom'],['Next line · skip a scene','Tap · SKIP'],['Step away from the ball, or cancel','The ✕ button'],['Basketball','SHOOT: hold, let go in the green · PASS'],['Leave a page','✕ in the corner'],['Picture quality · look speed','GRAPHICS in this menu']];
// ---------- the first time you play with your fingers: do you want the buttons? (they stay off until you say so) ----------
function askTouch(yes){save.touchAsked=1;if(yes)save.touch=Object.fromEntries(TOUCH.map(([k])=>[k,true]));joy=null;page='main';resumeGame();writeSave()}
{const p0=pauseItems;pauseItems=function(){return page==='asktouch'?[['TURN ON TOUCH CONTROLS',()=>askTouch(true)],['NOT NOW',()=>askTouch(false)]]:p0()}}
setInterval(()=>{if(screen!=='game'||paused||!byTouch()||save.touchAsked||TOUCH.some(([k])=>touchOn(k))||talking()||voyage||derailCut||ngCut||doorFade||copChoice||V3.holding&&V3.on&&V3.holding())return;pauseGame();page='asktouch';pick=0},300);
// ---------- a phone held upright: the game is wide, so everything on it gets tiny ----------
const upright=()=>byTouch()&&innerHeight>innerWidth&&innerWidth<600;
function uprightNote(){if(!upright())return;const d=pxr(),w=c.width,k=w/390,y=Math.min(c.height-86*k,oy+H*S+34*k),t=performance.now()/1000,q=cl((t%3-.6)*1.6),bw=330*k,a=(w-bw)/2;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;
 rr(a,y,bw,66*k,12*k,'rgba(10,7,4,.88)','#b8903f',2*k);x.save();x.translate(a+36*k,y+33*k);x.rotate(-Math.PI/2*q*q*(3-2*q));rr(-10*k,-18*k,20*k,36*k,4*k,null,'#ffe14d',2.6*k);disc(0,13*k,1.6*k,'#ffe14d');x.restore();
 label('TURN YOUR PHONE SIDEWAYS',a+(bw+58*k)/2,y+30*k,15*k,'#fff4d6');label('The buttons and words are much bigger that way',a+(bw+58*k)/2,y+50*k,10.5*k,'#e8dcc0');x.restore()}
