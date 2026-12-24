// Stealing and driving: cars, taxis, autos and motorbikes in Govandi's traffic (not buses or trucks).
// Walk up beside one (traffic stops for you if you stand in front of it) and press E: a skill check, easier than
// pickpocketing. GREEN: you pull the driver out and he runs. YELLOW: you get it, but the driver comes after you.
// RED: the driver jumps out and fights you; his vehicle is left standing there.
// Driving: W/S gas and brake/reverse, A/D steer, Space handbrake, E get out. Ramming things breaks them:
// other vehicles crumple and wreck, bazaar stalls get smashed flat, people get knocked down. House walls do not break;
// your own vehicle takes damage too, then smokes, then is wrecked.
const STEAL={green:.12,yellow:.12,speed:1.5};   // pickpocketing is .022 / .075 / 2.4
const DRIVE={car:{max:850,acc:420,turn:1.9,tough:40},taxi:{max:800,acc:400,turn:1.9,tough:40},auto:{max:550,acc:320,turn:2.2,tough:26},bike:{max:950,acc:500,turn:2.6,tough:20},bus:{max:560,acc:210,turn:1.15,tough:90},truck:{max:640,acc:250,turn:1.25,tough:80}};   // trucks and buses: only after the academy's hijacking course (js/academy.js)   // gentle: easy to handle   // tough: speed per point of damage in a crash
const canSteal=c=>DRIVE[c.k]&&!c.wrecked;
const PARKED=[];        // vehicles standing still: ones you got out of, and ones whose driver jumped out
let driving=null,steal=null;   // driving: the vehicle you are in. steal: the skill check while it is open
// ---------- vehicles as rectangles ----------
const vPos=c=>c.free?{x:c.x,y:c.y,ang:c.ang}:carPos(c);
function inCar(px,py,c,pad=0){const p=vPos(c),dx=px-p.x,dy=py-p.y,f=dx*Math.cos(p.ang)+dy*Math.sin(p.ang),s=-dx*Math.sin(p.ang)+dy*Math.cos(p.ang);return Math.abs(f)<c.l/2+pad&&Math.abs(s)<c.w/2+pad}
function outline(x0,y0,ang,c,shrink=0){const out=[],ca=Math.cos(ang),sa=Math.sin(ang),hl=c.l/2-shrink,hw=c.w/2-shrink;   // points all round the edge, no more than 35 apart
 const nl=Math.max(2,Math.ceil(hl*2/35)),nw=Math.max(1,Math.ceil(hw*2/35)),add=(f,s)=>out.push([x0+f*ca-s*sa,y0+f*sa+s*ca]);
 for(let i=0;i<=nl;i++){const f=-hl+2*hl*i/nl;add(f,hw);add(f,-hw);if(hw>40)add(f,0)}for(let i=1;i<nw;i++){const s=-hw+2*hw*i/nw;add(hl,s);add(-hl,s)}return out}
const zoneOf=c=>c.zone||'dharavi',here=c=>zoneOf(c)===area,roadArea=()=>area==='dharavi'||area==='garage'||area==='locker';   // which area a vehicle is in
// The traffic round a spot. Who is where is entered in a grid of 15 m squares every few ticks (roadTraffic, js/roads.js, sees to
// it, and keeps x and y up to date as they drive), so whoever asks looks at the few vehicles in the squares round about and not at all thousand
const TG={grid:new Map(),cars:null,n:-1,at:-1e9,CELL:1500,x:new Float32Array(0),y:new Float32Array(0)};
function trafficGrid(cars){const G2=TG.grid,C2=TG.CELL;if(TG.x.length<cars.length){TG.x=new Float32Array(cars.length+200);TG.y=new Float32Array(cars.length+200)}for(const a of G2.values())a.length=0;for(let m=0;m<cars.length;m++){const q=carPos(cars[m]);TG.x[m]=q.x;TG.y[m]=q.y;const k=Math.floor(q.x/C2)*4096+Math.floor(q.y/C2),a=G2.get(k);if(a)a.push(m);else G2.set(k,[m])}TG.cars=cars;TG.n=cars.length;TG.at=performance.now();return G2}
function carsBy(a,b){const cars=GOV?GOV.cars:[],out=CARS.length?CARS.filter(c=>{const p=carPos(c);return Math.abs(p.x-a)<1500&&Math.abs(p.y-b)<1500}):[],e=performance.now()-TG.at;if(TG.cars!==cars||TG.n!==cars.length||e>250||e<0)trafficGrid(cars);
 const i=Math.floor(a/TG.CELL),j=Math.floor(b/TG.CELL);for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){const L=TG.grid.get(u*4096+v);if(L)for(const m of L)out.push(cars[m])}return out}
const trafficNear=(a,b)=>area!=='dharavi'?[]:carsBy(a,b).filter(c=>{const p=vPos(c);return Math.abs(p.x-a)<500&&Math.abs(p.y-b)<500&&carSolid(c)});
const vehicleBlocks=(a,b)=>roadArea()&&(PARKED.some(c=>here(c)&&inCar(a,b,c,R-6))||   // parked vehicles are solid when you walk
 trafficNear(a,b).some(c=>inCar(a,b,c,R-6)&&!inCar(P.x,P.y,c,R-6)));                  // and so is the traffic (you can always step out of one that has run into you)
// ---------- on foot in the traffic ----------
// A driver stops for you only if he sees you in time: stand in the road and the cars stop well short of you,
// but step out right in front of a moving one and it hits you.
function stopsForYou(c,ahead){if(area!=='dharavi')return false;
 if(driving)return ahead(P.x,P.y,(c.l+driving.l)/2+160,(c.w+driving.w)/2+10);
 if(!ahead(P.x,P.y,c.l/2+R+170,c.w/2+R+10)){c.sawYou=0;return false}
 if(!c.sawYou&&!ahead(P.x,P.y,c.l/2+R+((c.cur??c.v)>350?110:60),c.w/2+R+10))c.sawYou=1;   // seen in time: brakes
 return!!c.sawYou}
let carHitAt=0;
function carHits(c){if(driving||area!=='dharavi'||c.wrecked||!carSolid(c)||!inCar(P.x,P.y,c,R-8))return;const now=performance.now();c.sawYou=1;if(now-carHitAt<900)return;carHitAt=now;
 const p=vPos(c),fx=Math.cos(p.ang),fy=Math.sin(p.ang),dx=P.x-p.x,dy=P.y-p.y,sd=-dx*fy+dy*fx>=0?1:-1;   // thrown off to the side you were on, and forward
 for(const [k,f] of [[sd,60],[-sd,60],[0,c.l/2+R+70]]){const nx=p.x+(-fy)*k*(c.w/2+R+40)+fx*f,ny=p.y+fx*k*(c.w/2+R+40)+fy*f;
  if(!worldBlocked(nx,ny)){P.x=nx;P.y=ny;break}}
 hurtPlayer((c.cur??c.v)>350?30:20);shake=Math.max(shake,14);
 think(['Arre! Watch where you are driving!','Ow. He did not even slow down.','That was a car. Look both ways, idiot.'][Math.floor(Math.random()*3)],2600)}
// ---------- getting in ----------
function vehicleTarget(){if(!roadArea()||driving||paused||call.phase!=='done'||inChapter()||auto)return null;let best=null,bd=1e9;
 for(const c of [...PARKED.filter(here),...(GOV&&area==='dharavi'?carsBy(P.x,P.y):[])]){if(!DRIVE[c.k]||c.burnt||c.coming||c.locked||bigRide(c)&&!skill('hijack')||!carSolid(c))continue;const p=vPos(c);if(Math.abs(p.x-P.x)>900||Math.abs(p.y-P.y)>900)continue;
  if(!inCar(P.x,P.y,c,R+45))continue;const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<bd){bd=d;best=c}}return best}
const tagHeight=c=>c.k==='bike'?1.7:c.k==='bus'?3.4:c.k==='truck'?3:1.95;   // how high its prompt floats in 3D, in metres
function tryVehicle(c){
 if(c.free){if(c.wrecked){think("It's wrecked.",1800);return}getIn(c);return}   // parked: just get in
 pauseGame();page='steal';steal={c,t0:performance.now(),centre:.2+Math.random()*.6}}
function getIn(c){const i=PARKED.indexOf(c);if(i>=0)PARKED.splice(i,1);if(area==='locker')lockerSave();driving=c;c.free=1;c.empty=0;c.shirt='#4f7f78';c.v0=c.v0||0;held.clear();P.x=c.x;P.y=c.y;think(c.mod&&armorOf(c)>1?`The ${modOf(c).name}! Armour plate all round: bullets just bounce off it. Salim would sell his own mother for this.`:c.mod?`A modded ${modOf(c).name}!${modOf(c).time?' You only see these '+{day:'in the daytime',night:'at night',dawn:'at dawn',dusk:'at dusk'}[modOf(c).time]+'.':''} Salim would pay a fortune for this.`:c.k==='bus'?'A whole bus. Masterji would be proud.':c.k==='truck'?'Hijacked a truck.':c.tuk?'A tuk tuk. Beep beep!':c.k==='bike'?'Hold on tight.':'Nice ride.',c.mod?3200:1600)}
function takeFromTraffic(c){const p=carPos(c),i=GOV.cars.indexOf(c);if(i>=0)GOV.cars.splice(i,1);
 return Object.assign(c,{free:1,x:p.x,y:p.y,ang:p.ang,hp:c.hp??100,v0:0})}
function driverOut(c){const p=vPos(c),side=c.k==='bike'?40:c.w/2+40,at={x:p.x-Math.sin(p.ang)*side,y:p.y+Math.cos(p.ang)*side,ang:p.ang};   // the driver sits on the right
 const d={x:at.x,y:at.y,shirt:SHIRTS[Math.floor(Math.random()*SHIRTS.length)],hair:'#17110d',v:70,ph:Math.random()*1e4,saw:true};return[d,at]}
const stealPos=()=>{const q=((performance.now()-steal.t0)/1000*STEAL.speed)%2;return q<1?q:2-q};
function stealGo(){const d=Math.abs(stealPos()-steal.centre),{c}=steal;steal=null;page='main';resumeGame();
 const zone=d<=STEAL.green/2?'green':d<=STEAL.green/2+STEAL.yellow?'yellow':'red';
 takeFromTraffic(c);const [driver,at]=driverOut(c);
 if(zone==='red'){c.empty=1;PARKED.push(c);react(driver,at);witness(at.x,at.y,'hit',driver);think(driver.mode==='flee'?'He jumped out and ran.':'He jumped out swinging!',2600);return}
 getIn(c);if(zone==='green'){flee(driver,at);think('Pulled him out. He ran.',2400)}else{react(driver,at);witness(at.x,at.y,'hit',driver);think(driver.mode==='flee'?'Got it. He took one look at the weapon and ran.':'Got it... but he is coming for me!',2600)}}
function stealKey(k){if([' ','enter','e','f'].includes(k))stealGo();else if(['escape','p','q'].includes(k)){steal=null;page='main';resumeGame()}}
function stealTap(px,py){if(leaveAt(px,py))stealKey('escape');else stealGo()}
function stealScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,190,1120,300);
 label('STEAL IT',640,255,40,'#d8c98f');label(checkHow()+' Yellow: the driver comes after you. Red: he fights you.',640,292,19,'#e8dcc0');
 const bx=240,bw=800,by=380,g=STEAL.green,y=STEAL.yellow;rect(bx,by-30,bw,60,'#a8281f');
 rect(bx+(steal.centre-g/2-y)*bw,by-30,(g+y*2)*bw,60,'#e8b820');rect(bx+(steal.centre-g/2)*bw,by-30,g*bw,60,'#3fae5a');
 rect(bx+stealPos()*bw-5,by-46,10,92,'#fff4d6');leaveDraw('LEAVE IT')}
// ---------- getting out ----------
function exitVehicle(quiet){const c=driving;if(!c)return;driving=null;c.empty=1;c.v0=0;c.zone=area;PARKED.push(c);if(area==='locker')lockerSnap(c);   // kept in the crew's locker (js/locker.js)
 const tries=[[0,1],[0,-1],[-1,0],[1,0]].map(([f,s])=>{const side=c.k==='bike'?55:c.w/2+R+12,end=c.l/2+R+12;return{x:c.x+Math.cos(c.ang)*f*end-Math.sin(c.ang)*s*side,y:c.y+Math.sin(c.ang)*f*end+Math.cos(c.ang)*s*side}});
 const spot=tries.find(q=>!blocked(q.x,q.y))||freeSpot(c.x,c.y,(a,b)=>blocked(a,b));
 P.x=spot.x;P.y=spot.y;dir=c.ang;held.clear();if(!quiet)think(c.wrecked?'Got out of the wreck.':'Parked.',1400)}
// ---------- driving ----------
let crashAt=-1e9;
function breakStall(s){if(s.broken)return;s.broken=true;const ux=Math.cos(s.ang),uy=Math.sin(s.ang);fillCapsule(s.x-ux*62,s.y-uy*62,s.x+ux*62,s.y+uy*62,84,0);
 for(const id of [...tiles.keys()]){const [i,j]=id.split(',').map(Number);if(i*TILE<s.x+140&&(i+1)*TILE>s.x-140&&j*TILE<s.y+140&&(j+1)*TILE>s.y-140)tiles.delete(id)}   // repaint it smashed
 if(V3.rebuild){V3.rebuild(s.x,s.y,s.ang);if(V3.on)for(let i=0;i<9;i++){const a=Math.random()*7,v=120+Math.random()*320;DEBRIS.push({x:s.x+Math.cos(a)*30,y:s.y+Math.sin(a)*20,z:60+Math.random()*60,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:200+Math.random()*320,ang:a,spin:(Math.random()-.5)*16,kind:'panel',col:['#9a6e40','#7d5a34','#c49a5a','#c0392b','#2f8f5a'][i%5],w:40,h:12,at:performance.now()})}V3.repaint({x:s.x-140,y:s.y-140,w:280,h:280})}
 SHOTS.push({x0:s.x,y0:s.y,at:performance.now(),kind:'pow'})}
const armorOf=c=>c&&c.mod&&!c.mod.b&&MODS[c.mod.s]&&MODS[c.mod.s].armor||1;   // the KAALI CHEEL takes a fifth of the damage (js/roads.js)
function hurtVehicle(c,n){n/=armorOf(c);c.hp=Math.max(0,(c.hp??100)-n);if(!c.hp&&!c.wrecked){c.wrecked=true;c.wreckAt=performance.now();if(c===driving)think('The engine died. It is wrecked.',2600)}}
const SKIDS=[];   // tyre marks: [x1,y1,x2,y2,at]
const solidPt=(a,b)=>area==='garage'?garageBlocked(a,b,2):area==='locker'?lockerBlocked(a,b,2):worldBlocked(a,b,2);
const wallHits=(x0,y0,ang,c)=>{let n=0;for(const [a,b] of outline(x0,y0,ang,c,4))if(solidPt(a,b))n++;return n};   // how much of the vehicle is in a wall
function wallAt(x0,y0,ang,c){return wallHits(x0,y0,ang,c)>0}
function carAt(x0,y0,ang,c){const me={free:1,x:x0,y:y0,ang,l:c.l,w:c.w},far=Math.hypot(c.l,c.w)/2+8;   // another vehicle in the way, if any
 for(const o of [...(area==='dharavi'?carsBy(x0,y0):[]),...PARKED.filter(here)]){if(o===c)continue;const q=vPos(o);if(Math.hypot(q.x-x0,q.y-y0)>far+Math.hypot(o.l,o.w)/2||!carSolid(o))continue;   // too far apart to touch, however they stand
  if(outline(x0,y0,ang,c,4).some(([a,b])=>inCar(a,b,o))||outline(q.x,q.y,q.ang,o,4).some(([a,b])=>inCar(a,b,me)))return o}return null}
function crash(c,D,o,sp,x0,y0,now){if(sp>120&&now-crashAt>250){crashAt=now;rumble(220,Math.min(1,sp/700),.6);hurtVehicle(c,sp/D.tough);if(o)hurtVehicle(o,sp/4.5);SHOTS.push({x0,y0,at:now,kind:'pow'})}
 if(o&&o.free&&sp>120){const push=Math.min(60,sp*.05),px=Math.cos(c.ang)*push,py=Math.sin(c.ang)*push;   // shove a parked vehicle
  if(!wallAt(o.x+px,o.y+py,o.ang,o)&&!carAt(o.x+px,o.y+py,o.ang,o))o.x+=px,o.y+=py,o.ang+=(Math.random()-.5)*.15}}
function step(c,D,dt,now){   // one small move; false when it hit something
 const sp=Math.abs(c.v0),nx=c.x+Math.cos(c.ang)*c.v0*dt,ny=c.y+Math.sin(c.ang)*c.v0*dt;
 if(sp>120&&area==='dharavi')for(const s of STALLS)if(!s.broken&&Math.abs(s.x-nx)<c.l/2+120&&Math.abs(s.y-ny)<c.l/2+120&&outline(nx,ny,c.ang,c).some(([a,b])=>Math.hypot(a-s.x,b-s.y)<95)){breakStall(s);c.v0*=.7;hurtVehicle(c,5)}   // straight through the stall
 const o=carAt(nx,ny,c.ang,c);if(o){const q=vPos(o),away=carAt(c.x,c.y,c.ang,c)===o&&Math.hypot(nx-q.x,ny-q.y)>Math.hypot(c.x-q.x,c.y-q.y);   // already tangled with it: backing off is always allowed
  if(!away){crash(c,D,o,sp,nx,ny,now);c.v0=-c.v0*.3;return false}}
 const cur=wallHits(c.x,c.y,c.ang,c),ok=(x0,y0)=>{const h=wallHits(x0,y0,c.ang,c);return h===0||cur>0&&h<cur};   // stuck in a wall: any move that frees you is fine
 if(ok(nx,ny)){c.x=nx;c.y=ny;return true}
 for(const [sx,sy] of [[nx,c.y],[c.x,ny]])if((sx!==c.x||sy!==c.y)&&ok(sx,sy)&&!carAt(sx,sy,c.ang,c)){   // glancing blow: scrape along the wall
  const f=Math.hypot(sx-c.x,sy-c.y)/Math.max(1e-6,Math.abs(c.v0*dt));if(f>.5){c.x=sx;c.y=sy;c.v0*=.985;return true}}
 crash(c,D,null,sp,nx,ny,now);c.v0=-c.v0*.3;return false}   // head on: bounce off
function driveTick(dt){const c=driving,D=DRIVE[c.k],on=(...k)=>k.some(v=>held.has(v))?1:0,now=performance.now();
 let gas=on('w','arrowup')-on('s','arrowdown'),steer=on('d','arrowright')-on('a','arrowleft');
 if(!gas&&!steer&&joy&&Math.hypot(joy.dx,joy.dy)>.15){gas=-joy.dy;steer=joy.dx}   // the on-screen joystick drives too
 if(!gas&&!steer&&padDrive){gas=padDrive.gas;steer=padDrive.steer}                   // a controller: R2/L2 and the left stick
 if(c.wrecked)gas=0;
 const hand=held.has(' ');c.braking=hand||gas<0&&c.v0>20;
 const mk=c.mod?1.35:1;   // a modded car: tuned engine, faster and quicker off the line
 if(gas>0)c.v0=Math.min(D.max*mk,c.v0+D.acc*mk*gas*dt);
 else if(gas<0)c.v0=c.v0>0?Math.max(0,c.v0-D.acc*3.5*dt):Math.max(-D.max*.3,c.v0-D.acc*.5*dt);   // strong brakes, slow reverse
 else c.v0*=Math.max(0,1-1.8*dt);                                                                       // lets off quickly when you let go
 if(hand)c.v0*=Math.max(0,1-3.5*dt);if(Math.abs(c.v0)<5&&!gas)c.v0=0;
 c.steer=(c.steer||0)+(steer-(c.steer||0))*Math.min(1,dt*7);   // the wheel turns in and back smoothly, not all at once
 const turn=c.steer*D.turn*dt*Math.max(-1,Math.min(1,c.v0/250))*(1-.3*Math.min(1,Math.abs(c.v0)/D.max));   // a little less twitchy at speed
 if(turn){const h=wallHits(c.x,c.y,c.ang+turn,c),h0=wallHits(c.x,c.y,c.ang,c),o=carAt(c.x,c.y,c.ang+turn,c);   // never swing a corner into a wall (unless it gets you out of one)
  if((h===0||h<h0)&&(!o||o===carAt(c.x,c.y,c.ang,c)))c.ang+=turn}
 const sp=Math.abs(c.v0);
 if(sp>200&&(hand||c.braking&&sp>400||Math.abs(c.steer)>.6&&sp>D.max*.7)){const r=-c.l*.3,ca=Math.cos(c.ang),sa=Math.sin(c.ang);   // tyre marks
  for(const s of c.k==='bike'?[0]:[-1,1]){const wx=c.x+ca*r-sa*s*c.w*.35,wy=c.y+sa*r+ca*s*c.w*.35,prev=c['sk'+s];if(prev&&now-prev[2]<80)SKIDS.push([prev[0],prev[1],wx,wy,now]);c['sk'+s]=[wx,wy,now]}
  if(SKIDS.length>500)SKIDS.splice(0,SKIDS.length-500)}
 const bx=c.x,by=c.y,n=Math.max(1,Math.ceil(Math.abs(c.v0)*dt/14));for(let i=0;i<n;i++)if(!step(c,D,dt/n,now))break;   // small steps: no driving through thin walls
 const wedged=wallAt(c.x,c.y,c.ang,c)||!!carAt(c.x,c.y,c.ang,c);   // safety net: trying to move but going nowhere
 if((gas||steer)&&Math.hypot(c.x-bx,c.y-by)<.5){c.stuckT=(c.stuckT||0)+dt;if(c.stuckT>(wedged?.6:1.6)){unstick(c);c.stuckT=0}}else c.stuckT=0;
 if(sp>120)for(const [p,q] of crowd()){if(p.mode==='down'||now-(p.runOverAt||0)<700||!inCar(q.x,q.y,c,14))continue;p.runOverAt=now;   // knocked flying
  hitPerson(p,q,Math.min(110,sp/6),false);if(p.pos){p.pos.x+=Math.cos(c.ang)*60;p.pos.y+=Math.sin(c.ang)*60}c.v0*=.85}
 P.x=c.x;P.y=c.y;dir=c.ang;if(Math.abs(c.v0)>1)movedAt=now;
 if(area==='garage')garageDoorCheck();else if(area==='locker')lockerDoorCheck();else if(area==='dharavi'&&COUNTRY)chopDoorCheck()}   // drive in and out of Salim's
// the drivers who go where they like (the police: js/wanted.js, js/heist.js): the wheel comes round and goes back smoothly, and a car only turns while it rolls
function steerTo(c,diff,rate,dt){const to=Math.max(-1,Math.min(1,diff*7/rate));c.wh=(c.wh||0)+(to-(c.wh||0))*Math.min(1,dt*15);c.ang+=c.wh*rate*dt*Math.max(-1,Math.min(1,(c.v0||0)/150))}
function unstick(c){   // nudge the vehicle to the nearest spot where it is clear of walls and other vehicles
 for(let r=30;r<=420;r+=30)for(let k=0;k<16;k++)for(const da of [0,.25,-.25]){const a=k/16*Math.PI*2,x0=c.x+Math.cos(a)*r,y0=c.y+Math.sin(a)*r;
  if(!wallAt(x0,y0,c.ang+da,c)&&!carAt(x0,y0,c.ang+da,c)){c.x=x0;c.y=y0;c.ang+=da;c.v0=0;return true}}return false}
function vehiclesTick(){const now=performance.now();   // wrecks in traffic get towed after a while and come back as new cars
 const seen=q=>V3.on?V3.inView(q.x,q.y):Math.hypot(q.x-camX-W/2,q.y-camY-H/2)<1600;   // towed away (and back to the start of its route) only out of sight
 if(GOV)for(const c of GOV.cars)if(c.wrecked&&!c.fuse&&now-c.wreckAt>30000&&!seen(carPos(c))&&!seen(along(c.route,0))){c.wrecked=c.burnt=false;c.blastAt=0;c.hp=100;c.s=0}
 for(const c of CARS)if(c.wrecked&&!c.fuse&&now-c.wreckAt>30000&&!seen(carPos(c))){c.wrecked=c.burnt=false;c.blastAt=0;c.hp=100;c.s=-1200}
 junkerTick()}
// ---------- drawing ----------
function drawVehicles(t){if(V3.recording)return V3.live.vehicles(t);const now=performance.now();for(const [a,b,c2,d,at] of SKIDS){const k=1-(now-at)/8000;if(k<=0)continue;gl([[a,b],[c2,d]],`rgba(20,18,16,${.35*k})`,10,'round')}
 for(const c of PARKED)if(here(c))drawCar(c);if(driving)drawCar(driving);
 for(const c of [...PARKED.filter(here),...(driving?[driving]:[]),...(GOV&&area==='dharavi'?GOV.cars:[])]){if((c.hp??100)>45)continue;const p=vPos(c);if(Math.abs(p.x-camX-W/2)>W||Math.abs(p.y-camY-H/2)>H)continue;   // smoke from anything badly hurt
  for(let i=0;i<5;i++){const q=(t*.5+i/5)%1;G.globalAlpha=(1-q)*(c.wrecked?.5:.3);gd(p.x+Math.cos(p.ang)*c.l*.3+q*60,p.y+Math.sin(p.ang)*c.l*.3-q*160,20+q*50,c.wrecked?'#2a2622':'#9a948a')}G.globalAlpha=1}
 const vt=vehicleTarget();if(vt&&!paused){const p=vPos(vt),txt=vt.free?(vt.wrecked?'WRECKED':K('E')+': GET IN'):K('E')+': STEAL';gr(p.x-80,p.y-vt.w/2-74,160,30,'rgba(0,0,0,.7)');gt(txt,p.x,p.y-vt.w/2-52,16,'#f1d58a')}}
function vehicleHud(){if(!driving)return;const c=driving,kmh=Math.round(Math.abs(c.v0)/30*1.097),hp=c.hp??100;
 rect(640-150,H-GAP-60,300,50,'rgba(0,0,0,.65)');label(kmh+' km/h',640-130,H-GAP-26,22,'#fff4d6','left');
 rect(640+10,H-GAP-40,120,10,'rgba(255,255,255,.15)');rect(640+10,H-GAP-40,120*Math.min(1,hp/maxHp()),10,hp<35?'#ff5a3c':'#e8b820');label(K('E')+': GET OUT',640+70,H-GAP-16,11,'#e8dcc0')}

// ---------- keeping your ride across a reload ----------
const keepRide=()=>{save.ride=driving&&roadArea()?{k:driving.k,l:driving.l,w:driving.w,col:driving.col,mod:driving.mod,tuk:driving.tuk,cop:driving.cop,hp:driving.hp??100,ang:driving.ang,junker:driving.junker,reg:driving.reg,regId:driving.regId}:null;writeSave()};
addEventListener('pagehide',keepRide);document.addEventListener('visibilitychange',()=>{if(document.hidden)keepRide()});
function restoreRide(){const r=save.ride;driving=null;PARKED.length=0;SKIDS.length=0;if(area==='locker')lockerLoad();if(!r||!roadArea())return;   // you were driving when you left: you still are
 const c={...r,free:1,empty:1,x:P.x,y:P.y,v0:0,wrecked:r.hp<=0,zone:area};if(wallAt(c.x,c.y,c.ang,c))return;PARKED.push(c);getIn(c);thought=null}
