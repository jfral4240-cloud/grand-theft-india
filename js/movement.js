// Walking, collision, sprinting/stamina and the kitchen landline.
// ---------- walking and the kitchen landline ----------
// positions are measured from the house's top-left corner
const PHONE={x:988,y:290},P={x:250,y:225},held=new Set();
let target=null,lastStep=0;
const SOLID=[[660,0,14,215],[660,300,14,44],[660,330,150,14],[900,330,150,14],[810,450,14,150],   // walls
 [35,35,190,105],[245,30,100,55],[40,505,130,65],[85,400,62,68],[355,265,110,78],             // furniture
 [700,15,335,80],[961,106,68,68],[686,116,68,68],[950,262,85,62],[675,500,125,82],[950,485,62,90]];
const R=21;
const blocked=(a,b)=>area==='island'?islandBlocked(a,b):area==='motihome'?padBlocked(a,b):area==='academy'?acBlocked(a,b):area==='shop'?shopBlocked(a,b):area==='station'?stationBlocked(a,b):area==='garage'?garageBlocked(a,b)||vehicleBlocks(a,b):area==='locker'?lockerBlocked(a,b)||vehicleBlocks(a,b):area==='dharavi'?worldBlocked(a,b)||vehicleBlocks(a,b):
 a<R||b<R||a>HOUSE.w-R||(b>HOUSE.h-R&&!(a>DOOR.l+R&&a<DOOR.r-R))||b>HOUSE.h+28||SOLID.some(([l,u,w,h])=>Math.hypot(a-Math.max(l,Math.min(a,l+w)),b-Math.max(u,Math.min(b,u+h)))<R);
const nearPhone=()=>Math.hypot(P.x-PHONE.x,P.y-PHONE.y)<105&&P.x>674&&P.y<330;
let movedAt=0;
// ---------- sprinting and stamina ----------
const SPRINT=1.35,DRAIN=28,REFILL=22,REST=800,RECOVER=25;   // speed boost, loss and gain per second, pause before refilling (ms)
let stamina=100,winded=false,sprintAt=-1e9;
let tryAt=-1e9;      // last time you were moving with Shift held
function staminaBar(){   // slim meter at the bottom of the screen, only there while you sprint
 const show=cl(1-(performance.now()-tryAt-100)/350);
 if(!show||call.phase==='talk'||inChapter())return;
 const w=320,h=10,a=640-w/2,y=H-GAP-h,col=winded?'#ff5a3c':'#ffe14d';
 x.save();x.globalAlpha=show;
 for(const q of [0,10])line([[a-30+q,y-1],[a-24+q,y+5],[a-30+q,y+11]],col,4);      // running arrows
 rect(a-2,y-2,w+4,h+4,'rgba(0,0,0,.7)');rect(a,y,w,h,'rgba(255,255,255,.18)');
 rect(a,y,w*stamina/100,h,col);rect(a,y,w*stamina/100,3,'rgba(255,255,255,.45)');
 x.restore()}
function resetWalk(){if(typeof gatePrevY!=='undefined')gatePrevY=null;if(save.area==='lane'||save.area==='dharavi'&&save.world!==4){save.area='dharavi';save.pos=null}   // saves from older versions of the outside
 area=(save.area==='dharavi'||save.area==='garage'||save.area==='locker'||(save.area==='island'||save.area==='motihome'||save.area==='academy')&&save.copsDone||save.station&&save.area==='station'&&STATIONS[save.station])&&save.glock19?save.area:'house';auto=null;doorFade=null;thought=null;const q=save.pos,ok=q&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&!blocked(q.x,q.y);   // ignore a bad save
 Object.assign(P,ok?q:area==='station'?stationOf().spawn:area==='garage'?GARAGE.spawn:area==='locker'?LOCKER.spawn:area==='island'?ISL.spawn:area==='motihome'?PAD.spawn:area==='academy'?AC.spawn:area==='dharavi'?OUTSIDE:START);if(area==='island')followIsland(true);if(area==='motihome')followPad(true);if(area==='academy')followAc(true);if(area==='dharavi')follow(true);if(area==='station')followStation(true);if(area==='garage')followGarage(true);if(area==='locker')followLocker(true);held.clear();target=null;movedAt=-1e9;lastStep=performance.now();dir=Math.PI/2;stride=0;stamina=100;winded=false;sprintAt=-1e9;tryAt=-1e9;if(typeof restoreRide==='function')restoreRide()}
// out of doors, walking into a crooked wall or a corner takes you along it or round it instead of stopping you dead
let slideSide=1;const SLIDES=[.35,.7,1.05,1.3];
function slide(ox,oy,ux,uy,step){for(const q of SLIDES)for(const s of [slideSide,-slideSide]){const c=Math.cos(q),n=Math.sin(q)*s,k=step*Math.max(.35,c),a=ox+(ux*c-uy*n)*k,b=oy+(uy*c+ux*n)*k;
  if(!blocked(a,b)){P.x=a;P.y=b;slideSide=s;return}}}   // the same way round as a moment ago, so you never dither
function walk(){
 const now=performance.now(),dt=Math.min(.05,(now-lastStep)/1000);lastStep=now;
 if(!paused&&now-movedAt>3000&&now-saveAt>60000)savePos(100);   // occasional autosave: standing still, moved a fair way, a minute since the last one
 if(!paused&&now-sprintAt>REST){stamina=Math.min(100,stamina+REFILL*fxRegen()*dt);if(stamina>=RECOVER)winded=false}
 if(!paused){fxTick(dt);regenTick(dt)}
 if(cheats.stamina){stamina=100;winded=false}   // cheat   // chai, food poisoning and the rest of what you bought
 if(paused||call.phase==='talk'||inChapter()||doorFade||salimCut||holdStill()||gymBusy()){target=null;return}
 if(driving){driveTick(dt);return}   // in a vehicle: the keys drive it
 const on=(...k)=>k.some(v=>held.has(v))?1:0;
 let dx,dy;
 if(auto){const q=auto.path[0];dx=q.x-P.x;dy=q.y-P.y;   // the game is walking for you
  if(Math.hypot(dx,dy)<6){auto.path.shift();if(!auto.path.length){const then=auto.then;auto=null;then()}return}}
 else{dx=on('d','arrowright')-on('a','arrowleft');dy=on('s','arrowdown')-on('w','arrowup');
  if(!dx&&!dy&&joy&&!paused&&Math.hypot(joy.dx,joy.dy)>.15){dx=joy.dx;dy=joy.dy}   // the on-screen joystick
  if(!dx&&!dy&&padMove){dx=padMove.dx;dy=padMove.dy}}   // a controller's left stick
 if(!auto&&V3.on)[dx,dy]=V3.steer(dx,dy);   // in 3D: forward is the way you look
 const len=Math.hypot(dx,dy);if(!len)return;
 const fromX=P.x,fromY=P.y,turn=Math.atan2(dy,dx)-dir;
 dir+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*14);if(padAim!=null)dir=padAim;   // aiming with the right stick wins
 const sprint=!auto&&(on('shift')||joyFull())&&!winded&&fxCanSprint();
 for(let i=0;i<4;i++){const step=230*fxSpeed()*(sprint?SPRINT*fxSprint():1)*dt/4,a=P.x+dx/len*step,b=P.y+dy/len*step;
  const ox=P.x,oy=P.y;if(!blocked(a,P.y))P.x=a;if(!blocked(P.x,b))P.y=b;
  if(!auto&&area==='dharavi'&&Math.hypot(P.x-ox,P.y-oy)<step*.45)slide(ox,oy,dx/len,dy/len,step)}
 const moved=Math.hypot(P.x-fromX,P.y-fromY);if(moved){walked(moved);movedAt=now;stride+=moved/17;if(on('shift')||joyFull())tryAt=now;
  if(sprint){sprintAt=now;stamina=Math.max(0,stamina-DRAIN*fxDrain()*dt);if(!stamina)winded=true}};doorCheck()}
function landline(t){
 const a=HOUSE.x+PHONE.x,b=HOUSE.y+PHONE.y,ring=call.phase==='ring',lifted=call.phase==='talk';
 rect(a-38,b-28,85,62,'#5a3a22');rect(a-32,b-22,73,50,'#6b4a34');             // little wooden stand
 x.save();x.translate(a+(ring?Math.sin(t*60)*2.5:0),b);
 poly([[-27,20],[-20,-12],[20,-12],[27,20]],'#8a1f1a');rect(-22,-16,44,7,'#5e1410');
 disc(0,5,14,'#d9cfb4');for(let i=0;i<9;i++){const g=i*.62+1.9;disc(Math.cos(g)*9.5,5+Math.sin(g)*9.5,2.2,'#2a1c14')}disc(0,5,3.5,'#8a1f1a');
 if(!lifted){const lift=ring?Math.abs(Math.sin(t*30))*3:0;line([[-24,-18-lift],[24,-18-lift]],'#a8281f',9);disc(-27,-17-lift,9,'#a8281f');disc(27,-17-lift,9,'#a8281f')}
 x.restore();
 if(lifted){const{x:hx,y:hy}=earSpot();x.beginPath();
  for(let i=0;i<=60;i++){const q=i/60,cx=a-22+(hx-a+22)*q,cy=b-8+(hy-b+8)*q+Math.sin(q*3.14)*22;x[i?'lineTo':'moveTo'](cx+Math.cos(i*1.7)*4,cy+Math.sin(i*1.7)*4)}
  x.strokeStyle='#241512';x.lineWidth=2;x.stroke()}
 if(ring)for(let i=0;i<3;i++){const q=(t*1.4+i/3)%1;x.beginPath();x.arc(a,b,34+q*70,0,7);x.strokeStyle=`rgba(255,225,120,${1-q})`;x.lineWidth=3;x.stroke()}}
