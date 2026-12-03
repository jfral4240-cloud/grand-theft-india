// Stealing and driving: cars, taxis, autos and motorbikes in Govandi's traffic (not buses or trucks).
// Walk up beside one (traffic stops for you if you stand in front of it) and press E: a skill check, easier than
// pickpocketing. GREEN: you pull the driver out and he runs. YELLOW: you get it, but the driver comes after you.
// RED: the driver jumps out and fights you; his vehicle is left standing there.
// Driving: W/S gas and brake/reverse, A/D steer, Space handbrake, E get out. Ramming things breaks them:
// other vehicles crumple and wreck, bazaar stalls get smashed flat, people get knocked down. House walls do not break;
// your own vehicle takes damage too, then smokes, then is wrecked.
const STEAL={green:.12,yellow:.12,speed:1.5};   // pickpocketing is .022 / .075 / 2.4
const DRIVE={car:{max:850,acc:420,turn:1.9,tough:40},taxi:{max:800,acc:400,turn:1.9,tough:40},auto:{max:550,acc:320,turn:2.2,tough:26},bike:{max:950,acc:500,turn:2.6,tough:20}};   // gentle: easy to handle   // tough: speed per point of damage in a crash
const canSteal=c=>DRIVE[c.k]&&!c.wrecked;
const PARKED=[];        // vehicles standing still: ones you got out of, and ones whose driver jumped out
let driving=null,steal=null;   // driving: the vehicle you are in. steal: the skill check while it is open
// ---------- vehicles as rectangles ----------
const vPos=c=>c.free?{x:c.x,y:c.y,ang:c.ang}:carPos(c);
function inCar(px,py,c,pad=0){const p=vPos(c),dx=px-p.x,dy=py-p.y,f=dx*Math.cos(p.ang)+dy*Math.sin(p.ang),s=-dx*Math.sin(p.ang)+dy*Math.cos(p.ang);return Math.abs(f)<c.l/2+pad&&Math.abs(s)<c.w/2+pad}
function outline(x0,y0,ang,c,shrink=0){const out=[],ca=Math.cos(ang),sa=Math.sin(ang),hl=c.l/2-shrink,hw=c.w/2-shrink;   // corners and edge middles
 for(const [f,s] of [[hl,hw],[hl,-hw],[-hl,hw],[-hl,-hw],[hl,0],[-hl,0],[0,hw],[0,-hw]])out.push([x0+f*ca-s*sa,y0+f*sa+s*ca]);return out}
const vehicleBlocks=(a,b)=>area==='dharavi'&&PARKED.some(c=>inCar(a,b,c,R-6));   // parked vehicles are solid when you walk
// ---------- getting in ----------
function vehicleTarget(){if(area!=='dharavi'||driving||paused||call.phase!=='done'||inChapter()||auto)return null;let best=null,bd=1e9;
 for(const c of [...PARKED,...(GOV?GOV.cars:[])]){if(!DRIVE[c.k])continue;const p=vPos(c);if(Math.abs(p.x-P.x)>900||Math.abs(p.y-P.y)>900)continue;
  if(!inCar(P.x,P.y,c,R+45))continue;const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<bd){bd=d;best=c}}return best}
function tryVehicle(c){
 if(c.free){if(c.wrecked){think("It's wrecked.",1800);return}getIn(c);return}   // parked: just get in
 pauseGame();page='steal';steal={c,t0:performance.now(),centre:.2+Math.random()*.6}}
function getIn(c){const i=PARKED.indexOf(c);if(i>=0)PARKED.splice(i,1);driving=c;c.free=1;c.empty=0;c.shirt='#4f7f78';c.v0=c.v0||0;held.clear();P.x=c.x;P.y=c.y;think(c.k==='bike'?'Hold on tight.':'Nice ride.',1600)}
function takeFromTraffic(c){const p=carPos(c),i=GOV.cars.indexOf(c);if(i>=0)GOV.cars.splice(i,1);
 return Object.assign(c,{free:1,x:p.x,y:p.y,ang:p.ang,hp:c.hp??100,v0:0})}
function driverOut(c){const p=vPos(c),side=c.k==='bike'?40:c.w/2+40,at={x:p.x-Math.sin(p.ang)*side,y:p.y+Math.cos(p.ang)*side,ang:p.ang};   // the driver sits on the right
 const d={x:at.x,y:at.y,shirt:SHIRTS[Math.floor(Math.random()*SHIRTS.length)],hair:'#17110d',v:70,ph:Math.random()*1e4,saw:true};return[d,at]}
const stealPos=()=>{const q=((performance.now()-steal.t0)/1000*STEAL.speed)%2;return q<1?q:2-q};
function stealGo(){const d=Math.abs(stealPos()-steal.centre),{c}=steal;steal=null;page='main';resumeGame();
 const zone=d<=STEAL.green/2?'green':d<=STEAL.green/2+STEAL.yellow?'yellow':'red';
 takeFromTraffic(c);const [driver,at]=driverOut(c);
 if(zone==='red'){c.empty=1;PARKED.push(c);provoke(driver,at);witness(at.x,at.y,'hit',driver);think('He jumped out swinging!',2600);return}
 getIn(c);if(zone==='green'){flee(driver,at);think('Pulled him out. He ran.',2400)}else{provoke(driver,at);witness(at.x,at.y,'hit',driver);think('Got it... but he is coming for me!',2600)}}
function stealKey(k){if([' ','enter','e','f'].includes(k))stealGo();else if(['escape','p','q'].includes(k)){steal=null;page='main';resumeGame()}}
function stealScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,190,1120,300);
 label('STEAL IT',640,255,40,'#d8c98f');label('Press SPACE (or tap) in the green. Yellow: the driver comes after you. Red: he fights you.',640,292,19,'#e8dcc0');
 const bx=240,bw=800,by=380,g=STEAL.green,y=STEAL.yellow;rect(bx,by-30,bw,60,'#a8281f');
 rect(bx+(steal.centre-g/2-y)*bw,by-30,(g+y*2)*bw,60,'#e8b820');rect(bx+(steal.centre-g/2)*bw,by-30,g*bw,60,'#3fae5a');
 rect(bx+stealPos()*bw-5,by-46,10,92,'#fff4d6');label('ESC: LEAVE IT',640,465,16,'#e8dcc0')}
// ---------- getting out ----------
function exitVehicle(quiet){const c=driving;if(!c)return;driving=null;c.empty=1;c.v0=0;PARKED.push(c);
 const tries=[[0,1],[0,-1],[-1,0],[1,0]].map(([f,s])=>{const side=c.k==='bike'?55:c.w/2+R+12,end=c.l/2+R+12;return{x:c.x+Math.cos(c.ang)*f*end-Math.sin(c.ang)*s*side,y:c.y+Math.sin(c.ang)*f*end+Math.cos(c.ang)*s*side}});
 const spot=tries.find(q=>!worldBlocked(q.x,q.y))||freeSpot(c.x,c.y,(a,b)=>worldBlocked(a,b)||inCar(a,b,c,R));
 P.x=spot.x;P.y=spot.y;dir=c.ang;held.clear();if(!quiet)think(c.wrecked?'Got out of the wreck.':'Parked.',1400)}
// ---------- driving ----------
let crashAt=-1e9;
function breakStall(s){if(s.broken)return;s.broken=true;const ux=Math.cos(s.ang),uy=Math.sin(s.ang);fillCapsule(s.x-ux*62,s.y-uy*62,s.x+ux*62,s.y+uy*62,84,0);
 for(const id of [...tiles.keys()]){const [i,j]=id.split(',').map(Number);if(i*TILE<s.x+140&&(i+1)*TILE>s.x-140&&j*TILE<s.y+140&&(j+1)*TILE>s.y-140)tiles.delete(id)}   // repaint it smashed
 SHOTS.push({x0:s.x,y0:s.y,at:performance.now(),kind:'pow'})}
function hurtVehicle(c,n){c.hp=Math.max(0,(c.hp??100)-n);if(!c.hp&&!c.wrecked){c.wrecked=true;c.wreckAt=performance.now();if(c===driving)think('The engine died. It is wrecked.',2600)}}
function driveTick(dt){const c=driving,D=DRIVE[c.k],on=(...k)=>k.some(v=>held.has(v))?1:0;
 let gas=on('w','arrowup')-on('s','arrowdown'),steer=on('d','arrowright')-on('a','arrowleft');
 if(!gas&&!steer&&joy&&Math.hypot(joy.dx,joy.dy)>.15){gas=-joy.dy;steer=joy.dx}   // the on-screen joystick drives too
 if(c.wrecked)gas=0;
 if(gas>0)c.v0=Math.min(D.max,c.v0+D.acc*gas*dt);
 else if(gas<0)c.v0=c.v0>0?Math.max(0,c.v0-D.acc*3.5*dt):Math.max(-D.max*.3,c.v0-D.acc*.5*dt);   // strong brakes, slow reverse
 else c.v0*=Math.max(0,1-1.8*dt);                                                                       // lets off quickly when you let go
 if(held.has(' '))c.v0*=Math.max(0,1-3.5*dt);if(Math.abs(c.v0)<5&&!gas)c.v0=0;
 c.steer=(c.steer||0)+(steer-(c.steer||0))*Math.min(1,dt*7);   // the wheel turns in and back smoothly, not all at once
 c.ang+=c.steer*D.turn*dt*Math.max(-1,Math.min(1,c.v0/250))*(1-.3*Math.min(1,Math.abs(c.v0)/D.max));   // a little less twitchy at speed
 const nx=c.x+Math.cos(c.ang)*c.v0*dt,ny=c.y+Math.sin(c.ang)*c.v0*dt,sp=Math.abs(c.v0),now=performance.now();
 if(sp>120)for(const s of STALLS)if(!s.broken&&Math.abs(s.x-nx)<c.l/2+120&&Math.abs(s.y-ny)<c.l/2+120&&outline(nx,ny,c.ang,c).some(([a,b])=>Math.hypot(a-s.x,b-s.y)<95)){breakStall(s);c.v0*=.7;hurtVehicle(c,5)}   // straight through the stall
 let hit=null;
 for(const o of [...GOV.cars,...PARKED]){const q=vPos(o);if(Math.abs(q.x-nx)>1300||Math.abs(q.y-ny)>1300)continue;
  if(outline(nx,ny,c.ang,c,4).some(([a,b])=>inCar(a,b,o))||outline(q.x,q.y,q.ang,o,4).some(([a,b])=>inCar(a,b,{...c,free:1,x:nx,y:ny}))){hit=o;break}}
 const wall=outline(nx,ny,c.ang,c,4).some(([a,b])=>worldBlocked(a,b,2));
 if(hit||wall){if(sp>120&&now-crashAt>250){crashAt=now;hurtVehicle(c,sp/D.tough);if(hit)hurtVehicle(hit,sp/4.5);SHOTS.push({x0:nx,y0:ny,at:now,kind:'pow'})}
  c.v0=-c.v0*.3}   // bounce off
 else{c.x=nx;c.y=ny}
 if(sp>120)for(const [p,q] of crowd()){if(p.mode==='down'||now-(p.runOverAt||0)<700||!inCar(q.x,q.y,c,14))continue;p.runOverAt=now;   // knocked flying
  hitPerson(p,q,Math.min(110,sp/6),false);if(p.pos){p.pos.x+=Math.cos(c.ang)*60;p.pos.y+=Math.sin(c.ang)*60}c.v0*=.85}
 P.x=c.x;P.y=c.y;dir=c.ang;if(Math.abs(c.v0)>1)movedAt=now}
function vehiclesTick(){const now=performance.now();   // wrecks in traffic get towed after a while and come back as new cars
 if(GOV)for(const c of GOV.cars)if(c.wrecked&&now-c.wreckAt>30000){c.wrecked=false;c.hp=100;c.s=0}}
// ---------- drawing ----------
function drawVehicles(t){for(const c of PARKED)drawCar(c);if(driving)drawCar(driving);
 for(const c of [...PARKED,...(driving?[driving]:[]),...(GOV?GOV.cars:[])]){if((c.hp??100)>45)continue;const p=vPos(c);if(Math.abs(p.x-camX-W/2)>W||Math.abs(p.y-camY-H/2)>H)continue;   // smoke from anything badly hurt
  for(let i=0;i<5;i++){const q=(t*.5+i/5)%1;G.globalAlpha=(1-q)*(c.wrecked?.5:.3);gd(p.x+Math.cos(p.ang)*c.l*.3+q*60,p.y+Math.sin(p.ang)*c.l*.3-q*160,20+q*50,c.wrecked?'#2a2622':'#9a948a')}G.globalAlpha=1}
 const vt=vehicleTarget();if(vt&&!paused){const p=vPos(vt),txt=vt.free?(vt.wrecked?'WRECKED':'E: GET IN'):'E: STEAL';gr(p.x-80,p.y-vt.w/2-74,160,30,'rgba(0,0,0,.7)');gt(txt,p.x,p.y-vt.w/2-52,16,'#f1d58a')}}
function vehicleHud(){if(!driving)return;const c=driving,kmh=Math.round(Math.abs(c.v0)/30*1.097),hp=c.hp??100;
 rect(640-150,H-GAP-60,300,50,'rgba(0,0,0,.65)');label(kmh+' km/h',640-130,H-GAP-26,22,'#fff4d6','left');
 rect(640+10,H-GAP-40,120,10,'rgba(255,255,255,.15)');rect(640+10,H-GAP-40,120*hp/100,10,hp<35?'#ff5a3c':'#e8b820');label('E: GET OUT',640+70,H-GAP-16,11,'#e8dcc0')}
