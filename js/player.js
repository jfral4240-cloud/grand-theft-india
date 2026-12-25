// Drawing the player from above, plus keyboard/pointer movement input.
// ---------- the player, seen from above (drawn facing right, then turned to face where he walks) ----------
let dir=Math.PI/2,stride=0;
const SIZE=1.15,EAR={x:13,y:19};      // where the phone handset sits against his head
const earSpot=()=>({x:room().x+P.x+SIZE*(Math.cos(dir)*EAR.x-Math.sin(dir)*EAR.y),y:room().y+P.y+SIZE*(Math.sin(dir)*EAR.x+Math.cos(dir)*EAR.y)});
function oval(a,b,rx,ry,col,edge){x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fillStyle=col;x.fill();if(edge){x.strokeStyle=edge;x.lineWidth=2;x.stroke()}}
function heldGlock(a,b){       // Glock seen from above, pointing forward, held in both hands
 x.save();x.translate(a,b);
 rect(2,-2,22,9,'rgba(0,0,0,.28)');                                   // shadow
 x.beginPath();x.roundRect(0,-4,22,8,2);x.fillStyle='#202124';x.fill(); // slide
 rect(1,-3.5,20,2,'#4a4e55');rect(1,2,20,1.5,'#111214');                // light on top, shade underneath
 rect(12,-1.2,6,2.4,'#2c2e32');rect(12.5,-.8,5,1,'#5d6168');            // ejection port
 for(const q of [2,4])rect(q,-4,1,8,'#0e0f10');                         // rear serrations
 rect(0,-2.5,2,5,'#111214');rect(.5,-.6,1.2,1.2,'#e8e2c8');             // rear sight with its white dot
 rect(20,-1,2.5,2,'#111214');disc(21,0,.8,'#e8e2c8');                   // front sight
 disc(22.4,0,1.3,'#050505');                                            // muzzle
 x.restore()}
function drawPlayer(){if(V3.recording)return V3.live.player();if(driving)return;   // inside the vehicle
 const a=room().x+P.x,b=room().y+P.y,talk=call&&call.phase==='talk';
 const swing=paused||talk?0:cl(1-(performance.now()-movedAt-60)/120),step=Math.sin(stride)*swing;
 const skin='#a96f48',hair='#17110d',edge='#1d1410',armed=!talk&&equipped()!=='fists';
 x.save();oval(a+5,b+7,24,25,'rgba(0,0,0,.32)');x.translate(a,b);x.rotate(dir);x.scale(SIZE,SIZE);
 for(const k of [-1,1]){const f=2+k*step*21;                          // feet in rubber chappals
  oval(f,k*12,12,6.5,'#3f5f7d',edge);oval(f+7,k*12,4,4.5,skin);line([[f+5,k*12-5],[f+1,k*12],[f+5,k*12+5]],'#1f3346',2)}
 const eq=equipped();if(armed&&eq==='glock19')heldGlock(19,2);else if(armed&&GUNS[eq])heldGun(eq);else if(armed&&BOMBS[eq])heldBomb(eq);else if(armed&&eq==='medkit')heldMedkit();else if(armed)heldMelee(eq);
 for(const k of [-1,1]){const up=talk&&k===1,h=up?{x:8,y:23}:!armed&&k===1&&performance.now()-swingAt<200?{x:40,y:4}:armed?{x:k===1?23:21,y:k===1?5:1}:{x:3-k*step*15,y:27};   // arms swing opposite the legs
  line([[0,k*20],[h.x,h.y*k]],edge,11);line([[0,k*20],[h.x,h.y*k]],skin,8);disc(h.x,h.y*k,5,skin)}
 const shirt=save.shirt||'#4f7f78';oval(-2,0,14,25,shirt,edge);   // faded green shirt, unless you bought another (js/effects.js)
 for(const k of [-17,-9,9,17])line([[-12,k],[8,k]],'rgba(225,230,200,.25)',2);
 oval(0,-21,8,7,shirt);oval(0,21,8,7,shirt);oval(0,-21,8,7,'rgba(255,255,255,.1)');oval(0,21,8,7,'rgba(255,255,255,.1)');
 x.save();x.scale(.87,.87);
 oval(1,-14,3.5,4,skin,edge);oval(1,14,3.5,4,skin,edge);              // ears
 oval(2,0,15,14,skin,edge);
 oval(14.5,0,3,7,hair);disc(17,0,3.6,'#b87c53');                      // moustache and nose
 oval(-1,0,13.5,14.5,hair);                                           // thick black hair with a side parting
 line([[-10,-6],[8,-7]],'#4a3528',1.5);line([[-9,3],[7,5]],'#32241b',1.5);x.restore();
 if(talk){const m=EAR;line([[m.x-23,m.y],[m.x,m.y]],'#a8281f',8);disc(m.x-24,m.y,6.5,'#a8281f');disc(m.x+1,m.y,6.5,'#a8281f')}
 x.restore()}
addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))e.preventDefault();held.add(e.key.toLowerCase())});
addEventListener('keyup',e=>held.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{held.clear();target=null});
const spot=e=>{const d=pxr();return{x:(e.clientX*d-ox)/S-room().x,y:(e.clientY*d-oy)/S-room().y}};
c.addEventListener('pointermove',e=>{if(target)target=spot(e)});
for(const k of ['pointerup','pointercancel','pointerleave'])c.addEventListener(k,()=>target=null);
c.style.touchAction='none';

// ---------- on-screen joystick for touch screens (a setting in the pause menu, off by default) ----------
// Drag inside the bottom-left corner to walk; push it all the way out to sprint. Taps anywhere else still attack.
const JOY={x:170,y:H-170,r:90};
let joy=null;   // {id, dx, dy} while a finger holds the stick (dx, dy from -1 to 1)
// ---------- touch screen controls: every one is a setting (pause menu, TOUCH CONTROLS), all off by default ----------
const TOUCH=[['joy','JOYSTICK AND BUTTONS'],['tap','TAP TO INTERACT'],['wheel','TAP YOURSELF: WEAPONS'],['map','TAP MINIMAP: MAP']];
if(save.joystick){save.touch={...save.touch,joy:true}}delete save.joystick;   // the joystick setting from before this menu existed
const touchOn=k=>!!(save.touch&&save.touch[k]);
function toggleTouch(k){save.touch={...save.touch,[k]:!touchOn(k)};joy=null;writeSave()}
const joyOn=()=>touchOn('joy');
const joyHit=(px,py)=>joyOn()&&!salimCut&&call.phase!=='talk'&&!inChapter()&&px<JOY.x+JOY.r+70&&py>JOY.y-JOY.r-70;
function joyMove(px,py){const dx=px-JOY.x,dy=py-JOY.y,d=Math.hypot(dx,dy),k=d>JOY.r?JOY.r/d:1;joy.dx=dx*k/JOY.r;joy.dy=dy*k/JOY.r}
function joyStart(e,px,py){joy={id:e.pointerId,dx:0,dy:0};joyMove(px,py)}
const joyFull=()=>joy&&Math.hypot(joy.dx,joy.dy)>.95;
// the round E button that comes with the joystick: whatever the E key would do here (steal, pickpocket, get in or out, talk, shop...).
// It lights up while a prompt for E is on the screen (K('E') in js/gamepad.js notes when one was last drawn)
const EBTN={get x(){return AQG||GF?920:1062},y:350,r:46};let promptAt=-1e9,ePressAt=-1e9;
const eHit=(px,py)=>joyOn()&&!inChapter()&&!(bbPlaying()&&call.phase!=='talk')&&Math.hypot(px-EBTN.x,py-EBTN.y)<EBTN.r+10;
function ePress(){ePressAt=performance.now();advance()}
function eDraw(){if(inChapter()||paused||bbPlaying()&&call.phase!=='talk')return;const now=performance.now(),on=now-promptAt<150||call.phase==='talk',hit=now-ePressAt<160,b=EBTN;x.save();x.globalAlpha=hit?.9:on?.78:.46;
 disc(b.x,b.y,b.r,on?'rgba(96,66,12,.9)':'rgba(0,0,0,.6)');x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.strokeStyle=on?'#ffe14d':'#e8dcc0';x.lineWidth=on?5:3;x.stroke();x.globalAlpha=on?1:.85;label('E',b.x,b.y+13,36,on?'#ffe14d':'#fff4d6');x.restore()}
// a finger on the "E: STEAL" or "E: PICKPOCKET" label itself: what that does, or null
function promptTapAt(px,py){if(!joyOn()&&!touchOn('tap'))return null;
 const on=(a,b,h,up,w)=>{const q=V3.on?V3.onScreen(a,b,h+(V3.floorAt?V3.floorAt(a,b):0)):{x:a-camX,y:b-camY-up};if(V3.on){if(q.behind)return false;q.x=Math.max(90,Math.min(W-90,q.x));q.y=Math.max(54,Math.min(H-90,q.y))}return Math.abs(px-q.x)<w&&Math.abs(py-q.y)<34};
 const mark=pickTarget();if(mark&&on(mark[1].x,mark[1].y,2.1,63,105))return()=>openPick(mark);
 const car=vehicleTarget();if(car){const p=vPos(car);if(on(p.x,p.y,tagHeight(car),car.w/2+59,95))return()=>tryVehicle(car)}return null}
function joyDraw(){if(!joyOn()||screen!=='game')return;eDraw();x.save();x.globalAlpha=joy?.55:.3;
 disc(JOY.x,JOY.y,JOY.r,'rgba(0,0,0,.6)');x.beginPath();x.arc(JOY.x,JOY.y,JOY.r,0,7);x.strokeStyle='#e8dcc0';x.lineWidth=3;x.stroke();
 disc(JOY.x+(joy?joy.dx:0)*JOY.r,JOY.y+(joy?joy.dy:0)*JOY.r,38,joyFull()?'#ffe14d':'#e8dcc0');x.restore()}
c.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){const d=pxr();joyMove((e.clientX*d-ox)/S,(e.clientY*d-oy)/S)}});
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,e=>{if(joy&&e.pointerId===joy.id)joy=null});
addEventListener('blur',()=>joy=null);
