// Trains you can ride. Each line runs back and forth between the stations that exist on the map, and no further:
//  WESTERN  Worli Dock - Dhobi Ghat - Dharavi - Juhu - Appa Heights
//  CENTRAL  C.S.T. - Crawford Market - Antop Hill - Dharavi - M.G. Road - Filmi Nagar
//  HARBOUR  C.S.T. - Antop Hill - Govandi - Behrampada - Jari Mari
//  NORTHERN Appa Heights - Filmi Nagar - Jari Mari    COASTAL  C.S.T. - Marine Lines - Dhobi Ghat
// One timetable drives everything: the trains in the tunnels, the trains pulling into the platforms, and
// the one you are on. Three trains a line. A train waits at each stop with its doors open; at the ends of the line
// it waits longer and turns back. You board by walking through an open door from the platform, ride in a walkable
// coach full of passengers (pickpocket them, fight, shoot: it is just another place), and get off through the
// doors on the platform side while it is stopped. The game always shows the stop you are at, or the next one.
const T_DWELL=16,T_TURN=24,T_PER_LINE=3,T_SPEED=1100,T_SLIDE=7;   // seconds at a stop, at the end of the line; trains a line; px/s on the viaduct; seconds to pull in or out
const COACH={n:4,x0:70,len:700,gap:20,doors:[.17,.5,.83],dw:100};   // the train standing at a platform, in a station's own coordinates
const CAB={w:2600,h:460,wall:22,door:140,aisle:[172,288]};           // inside one coach
let trainT=37,trainLast=0,ride=null,trainScroll=0;                    // ride: {L, j, coach, ci, docked, said}
(function tick(now){if(typeof screen!=='undefined'&&screen==='game'&&!paused){const dt=Math.min(.1,(now-(trainLast||now))/1000);trainT+=dt;
  for(const L in save.closed||{}){const was=save.closed[L];save.closed[L]-=dt;if(save.closed[L]<=0){delete save.closed[L];writeSave()}else if(Math.floor(was/10)!==Math.floor(save.closed[L]/10))writeSave()}}   // a derailed line reopens (js/bombs.js)
 trainLast=now;requestAnimationFrame(tick)})(performance.now());
const lineClosed=L=>(save.closed||{})[L]>0;
if(save.station==='train'){save.station=save.trainFrom&&STATIONS[save.trainFrom]?save.trainFrom:'metro';save.pos=null}   // saved on a train: wake up on the platform
const stopName=k=>STATIONS[k].hub;
const nice=t=>t.split(' ').map(w=>w.includes('.')?w:w[0]+w.slice(1).toLowerCase()).join(' ');   // JUHU -> Juhu, M.G. ROAD -> M.G. Road
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const smooth=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// ---------- the timetable ----------
function arcOn(path,x,y){let best=1e9,bs=0,acc=0;for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,d]=path[i],L=Math.hypot(c-a,d-b),t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/(L*L))),dd=Math.hypot(a+(c-a)*t-x,b+(d-b)*t-y);if(dd<best){best=dd;bs=acc+t*L}acc+=L}return bs}
function stopPoint(k){if(k==='govandi')return{x:GOV.station.x+GOV.station.w/2,y:GOV.station.y+GOV.station.h/2};if(k==='metro')return STATION_DOOR;const s=MAIN.stations.find(q=>q.key===k);return{x:s.x,y:s.y}}
const SCHED={};
for(const [L,keys] of Object.entries(RIDE_LINES)){const wl=LINES.find(q=>q.col===DIRS[L].col),N=keys.length,calls=[];
 const arcs=keys.map(k=>{const p=stopPoint(k);return arcOn(wl.path,p.x,p.y)});
 for(let i=0;i<N-1;i++)calls.push({i,dir:'n'});for(let i=N-1;i>0;i--)calls.push({i,dir:'s'});   // up the line, then back; at each end it turns round on the platform it leaves from
 calls.forEach(c=>{c.k=keys[c.i];c.arc=arcs[c.i];c.term=c.i===0||c.i===N-1;c.dw=c.term?T_TURN:T_DWELL});
 calls.forEach((c,ci)=>{const nx=calls[(ci+1)%calls.length];c.run=Math.max(20,Math.min(50,Math.abs(nx.arc-c.arc)/T_SPEED))});
 let t=0;for(const c of calls){c.t0=t;t+=c.dw+c.run}
 SCHED[L]={L,keys,calls,cycle:t,wl,col:DIRS[L].col};wl.sched=SCHED[L]}
const tauOf=(S,j)=>((trainT+j*S.cycle/T_PER_LINE)%S.cycle+S.cycle)%S.cycle;
function trainState(L,j){const S=SCHED[L],tau=tauOf(S,j);
 for(let ci=0;ci<S.calls.length;ci++){const c=S.calls[ci],nx=S.calls[(ci+1)%S.calls.length];
  if(tau<c.t0+c.dw)return{L,j,S,c,nx,ci,docked:true,into:tau-c.t0,left:c.t0+c.dw-tau};
  if(tau<c.t0+c.dw+c.run)return{L,j,S,c,nx,ci,docked:false,into:tau-c.t0-c.dw,left:c.t0+c.dw+c.run-tau}}
 const c=S.calls[0];return{L,j,S,c,nx:S.calls[1],ci:0,docked:true,into:0,left:c.dw}}
function nextAt(L,k,dir){const S=SCHED[L];let best={wait:1e9};   // the next train to stop at station k on platform dir
 for(let j=0;j<T_PER_LINE;j++){const tau=tauOf(S,j);for(const c of S.calls){if(c.k!==k||c.dir!==dir)continue;
  if(tau>=c.t0&&tau<c.t0+c.dw)return{wait:0,left:c.t0+c.dw-tau,j,c};const w=((c.t0-tau)%S.cycle+S.cycle)%S.cycle;if(w<best.wait)best={wait:w,j,c}}}
 return best}
const towards=(S,dir)=>stopName(dir==='n'?S.keys[S.keys.length-1]:S.keys[0]);
// ---------- at the station: the trains on the tracks, the boards, getting on ----------
const coachX=i=>COACH.x0+i*(COACH.len+COACH.gap);
const doorX=(i,d)=>coachX(i)+COACH.doors[d]*COACH.len;
const trackOf=(s,L,dir)=>s.tracks.find(t=>t.line===L&&t.dir===dir);
function trainsHere(s){const out=[];if(!s.lines||!freeRoam())return out;const k=s.key;   // suspended until you have ₹10,000 (js/phone.js)
 for(const L of s.lines)for(let j=0;j<T_PER_LINE;j++){if(lineClosed(L))break;const st=trainState(L,j);
  if(st.docked&&st.c.k===k)out.push({L,st,dir:st.c.dir,off:0,open:true});
  else if(!st.docked&&st.nx.k===k&&st.left<T_SLIDE)out.push({L,st,dir:st.nx.dir,off:(st.nx.dir==='n'?1:-1)*3300*Math.pow(st.left/T_SLIDE,2),open:false});   // pulling in
  else if(!st.docked&&st.c.k===k&&st.into<T_SLIDE)out.push({L,st,dir:st.c.dir,off:(st.c.dir==='n'?-1:1)*3300*Math.pow(st.into/T_SLIDE,2),open:false})}   // pulling out
 return out}
function drawLocal(x0,cy,col,open,dir,label2){   // a Mumbai local, seen from above: four coaches, roof vents, the line's stripe, open doorways
 for(let i=0;i<COACH.n;i++){const a=x0+coachX(i),y0=cy-140;
  gr(a+14,y0+18,COACH.len,280,'rgba(0,0,0,.28)');G.beginPath();G.roundRect(a,y0,COACH.len,280,i===0&&dir==='n'||i===COACH.n-1&&dir==='s'?[60,10,10,60]:14);G.fillStyle='#d9d6cc';G.fill();
  gr(a,y0+16,COACH.len,22,col);gr(a,y0+242,COACH.len,22,col);gr(a+30,y0+70,COACH.len-60,140,'#c4c0b4');
  for(let v=a+80;v<a+COACH.len-60;v+=120)gr(v,y0+112,60,56,'#9a978e');   // roof vents
  for(const f of COACH.doors){const dx=a+f*COACH.len;gr(dx-COACH.dw/2,y0,COACH.dw,16,open?'#2a2622':'#8a877e');gr(dx-COACH.dw/2,y0+264,COACH.dw,16,open?'#2a2622':'#8a877e')}
  if(i<COACH.n-1)gr(a+COACH.len,cy-40,COACH.gap,80,'#3a3836')}
 G.save();G.translate(x0+coachX(dir==='n'?0:COACH.n-1)+(dir==='n'?60:COACH.len-60),cy);G.rotate(dir==='n'?-Math.PI/2:Math.PI/2);gt(label2,0,10,30,'#1d1b18','center',240);G.restore()}
function drawStationTrains(s){
 for(const tr of trainsHere(s)){const t=trackOf(s,tr.L,tr.dir);if(t)drawLocal(tr.off,t.y+t.h/2,SCHED[tr.L].col,tr.open,tr.dir,towards(SCHED[tr.L],tr.dir))}
 stationBoards(s)}
function stationBoards(s){   // what the boards say
 if(!freeRoam()){for(const t of s.faces)t.hang[3]=[[t.num+'  '+t.line+' · '+towards(SCHED[t.line],t.dir),'#ffb020'],['SERVICES SUSPENDED','#ff5040']];
  s.hallBoard[3]=[['ALL SERVICES SUSPENDED','#ff5040'],['UNTIL FURTHER NOTICE','#ffb020']];return}
 let soon=1e9;for(const t of s.faces){if(lineClosed(t.line)){t.hang[3]=[[t.num+'  '+t.line+' · LINE CLOSED','#ff5040'],['DERAILMENT · REOPENS IN '+mmss(save.closed[t.line]),'#ffb020']];continue}
  const n=nextAt(t.line,s.key,t.dir);soon=Math.min(soon,n.wait);   // the board over each platform face
  t.hang[3]=[[t.num+'  '+t.line+' · '+towards(SCHED[t.line],t.dir),'#ffb020'],n.wait===0?['BOARD NOW · LEAVES '+mmss(n.left),'#40e070']:n.wait<T_SLIDE+2?['ARRIVING','#40e070']:['NEXT TRAIN '+mmss(n.wait),'#ffb020']]}
 const shut=s.lines.filter(lineClosed);
 s.hallBoard[3]=shut.length===s.lines.length?[[shut.join(' · ')+' CLOSED','#ff5040'],['DERAILMENT · REOPENS IN '+mmss(Math.max(...shut.map(L=>save.closed[L]))),'#ffb020']]
  :[[s.lines.join(' · ')+(s.lines.length>1?' LINES':' LINE')+(shut.length?' · '+shut.join(' · ')+' CLOSED':''),'#ffb020'],['NEXT TRAIN '+(soon===0?'IN THE PLATFORM':mmss(soon)),'#40e070']]}
function doorGapAt(s,a,b,r){if(!s.lines||s.isTrain)return null;   // an open door of a train standing at the platform: you can step into it
 // (never from the subway: under the tracks, a door overhead is out of reach)
 for(const tr of trainsHere(s)){if(!tr.open)continue;const t=trackOf(s,tr.L,tr.dir);if(!t)continue;if(b<t.y-r-2||b>t.y+t.h+r+2)continue;
  for(let i=0;i<COACH.n;i++)for(let d=0;d<COACH.doors.length;d++){const dx=doorX(i,d);if(Math.abs(a-dx)<COACH.dw/2-r+2&&!s.bridges.some(q=>a>q.x-r-10&&a<q.x+q.w+r+10))return{tr,i,d,t}}}
 return null}
function boardCheck(s){const g=doorGapAt(s,P.x,P.y,R);
 if(!g){if(!s.bridges.some(q=>P.x>q.x-10&&P.x<q.x+q.w+10))for(const t of s.tracks)if(P.y>t.y&&P.y<t.y+t.h){P.y=t.side==='up'?t.y-R-4:t.y+t.h+R+4}return false}   // the train left while you stood in its doorway (not the subway under the tracks)
 const up=g.t.side==='up',deep=up?P.y-g.t.y:g.t.y+g.t.h-P.y;if(deep<45)return false;
 const st=g.tr.st;ride={L:st.L,j:st.j,coach:g.i,ci:-1,said:-1};save.trainFrom=s.key;fillCoach(st);
 for(const p of [...MOB])if(p.zone==='st:train')MOB.delete(p);
 goThrough('station');doorFade.place={key:'train',x:CAB.w*COACH.doors[g.d],y:up?CAB.wall+R+6:CAB.h-CAB.wall-R-6,dir:up?Math.PI/2:-Math.PI/2};return true}
// ---------- inside the coach ----------
STATIONS.train=newStation({name:'TRAIN',w:CAB.w,h:CAB.h,exit:{l:-99,r:-99},spawn:{x:CAB.w/2,y:CAB.h/2},isTrain:1});
{const s=STATIONS.train,W2=CAB.wall;s.cabDoors=COACH.doors.map(f=>f*CAB.w);s.benches=[];s.poles=[];
 const bays=[];let a=W2;for(const dx of s.cabDoors){bays.push([a,dx-150]);a=dx+150}bays.push([a,CAB.w-W2]);
 for(const [l,r] of bays)for(let b=l+10;b<r-40;b+=170){for(const [y,h] of [[W2,CAB.aisle[0]-W2],[CAB.aisle[1],CAB.h-W2-CAB.aisle[1]]]){const q={x:b,y,w:40,h};s.benches.push(q);s.solids.push(q)}}
 for(const dx of s.cabDoors)for(const y of [W2+70,CAB.h-W2-70]){const q={x:dx-7,y:y-7,w:14,h:14};s.poles.push(q);s.solids.push(q)}   // the pole in every doorway
 s.bays=bays;s.draw=t=>drawCab(s,t);s.over=t=>cabOverhead(s,t)}
function fillCoach(st){const s=STATIONS.train;let k=Math.floor(Math.random()*1e6);const r=()=>rnd(k++);s.people=[];s.walkers=[];
 const shirt=()=>SHIRTS[Math.floor(r()*SHIRTS.length)],hair=()=>r()<.15?'#8a8580':'#17110d';
 for(const b of s.benches){const top=b.y<CAB.h/2,ys=top?[50,97,144]:[316,363,410];   // seated, facing each other across the benches
  for(const y of ys){if(r()<.75)s.people.push({x:b.x+40+26,y,ang:0,shirt:shirt(),hair:hair(),saree:r()<.25,sit:1});if(r()<.75&&b.x-26>CAB.wall+20)s.people.push({x:b.x-26,y,ang:Math.PI,shirt:shirt(),hair:hair(),saree:r()<.25,sit:1})}}
 for(const dx of s.cabDoors)for(let n=0;n<5;n++){const y=r()<.5?CAB.wall+40+r()*60:CAB.h-CAB.wall-40-r()*60,x0=dx+(r()-.5)*240;if(Math.abs(x0-dx)<40)continue;   // crowding the doorways, the way they do
  s.people.push({x:x0,y,ang:y<CAB.h/2?-Math.PI/2:Math.PI/2,shirt:shirt(),hair:hair()})}
 for(let n=0;n<10;n++){const [l,rr]=s.bays[Math.floor(r()*s.bays.length)];s.people.push({x:l+30+r()*(rr-l-60),y:CAB.aisle[0]+22+r()*(CAB.aisle[1]-CAB.aisle[0]-44),ang:r()<.5?0:Math.PI,shirt:shirt(),hair:hair()})}   // standing in the aisle
 s.walkers.push({a:{x:300,y:230},b:{x:CAB.w-300,y:230},shirt:'#e8d6a8',hair:'#17110d',v:34,ph:r()*500,vendor:'CHIKKI · ₹10'},{a:{x:CAB.w-500,y:225},b:{x:500,y:235},shirt:'#c0392b',hair:'#17110d',v:28,ph:r()*500,vendor:'EARPHONES · ₹50'});
 s.vendors=s.walkers}
function newPassengers(){const s=STATIONS.train;let k=Math.floor(Math.random()*1e6);   // at each stop some get off and others get on
 for(const p of s.people){if(p.mode||rnd(k++)>.35)continue;p.shirt=SHIRTS[Math.floor(rnd(k++)*SHIRTS.length)];p.picked=false;p.saree=p.sit&&rnd(k++)<.25}}
function rideState(){return ride?trainState(ride.L,ride.j):null}
function platformSide(st){if(!st||!st.docked)return null;const t=trackOf(STATIONS[st.c.k],st.L,st.c.dir);return t&&t.side==='down'?'bottom':'top'}   // which side the platform is on
function cabBlocked(a,b,r){const s=STATIONS.train,st=rideState(),side=platformSide(st);
 if(a<CAB.wall+r||a>CAB.w-CAB.wall-r)return true;
 const inDoor=s.cabDoors.some(dx=>Math.abs(a-dx)<CAB.door/2-r);
 if(b<CAB.wall+r&&!(inDoor&&(side==='top'||b>r-6)))return true;               // the doorway itself you can stand in; past it only onto a platform
 if(b>CAB.h-CAB.wall-r&&!(inDoor&&(side==='bottom'||b<CAB.h-r+6)))return true;
 if(b<-80||b>CAB.h+80)return true;
 return s.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function cabCheck(){const st=rideState();if(!st)return;const side=platformSide(st);
 if((P.y<-30&&side==='top')||(P.y>CAB.h+30&&side==='bottom')){   // off, onto the platform
  const s=STATIONS[st.c.k],t=trackOf(s,st.L,st.c.dir),d=COACH.doors.map(f=>f*CAB.w).reduce((m,dx,i,arr)=>Math.abs(P.x-dx)<Math.abs(P.x-arr[m])?i:m,0);
  goThrough('station');doorFade.place={key:st.c.k,x:doorX(ride.coach,d),y:t.side==='up'?t.y-R-24:t.y+t.h+R+24,dir:t.side==='up'?-Math.PI/2:Math.PI/2};
  think(`${nice(stopName(st.c.k))}.`,2200);ride=null;return}
 const atDoor=STATIONS.train.cabDoors.some(dx=>Math.abs(P.x-dx)<CAB.door/2)&&(P.y<CAB.wall+R+4||P.y>CAB.h-CAB.wall-R-4);
 if(atDoor&&!thought){const top=P.y<CAB.h/2;think(!st.docked?"Not while it's moving. I'd go under the wheels.":(top?'top':'bottom')!==side?'That side is the tracks. The platform is the other side.':'',2200)}}
function cabTick(){if(typeof derailTick==='function')derailTick();const st=rideState();if(!st||!ride)return;   // announcements, and people getting on and off
 const key=st.ci+(st.docked?'d':'r');
 if(st.docked&&ride.said!==key){ride.said=key;if(ride.ci!==-1)newPassengers();ride.ci=st.ci;
  think(st.c.term?`${nice(stopName(st.c.k))}. Last stop. This train goes back to ${nice(towards(st.S,st.c.dir))}.`:`${nice(stopName(st.c.k))}. Platform on this side. Doors open.`,3600)}
 if(!st.docked&&st.left<10&&ride.said!==key){ride.said=key;think(`Agla station ${nice(stopName(st.nx.k))}. Next station: ${nice(stopName(st.nx.k))}.`,3600)}}
let cabLast=0;
function drawCab(s,t){const st=rideState(),now=performance.now(),dt=Math.min(.1,(now-(cabLast||now))/1000);cabLast=now;cabTick();
 const S=st&&st.S,col=S?S.col:'#888';
 const sgn=st?(st.docked?0:(st.c.dir==='n'?-1:1)):0,v=st&&!st.docked?T_SPEED*Math.min(1,st.into/6,st.left/6):0;trainScroll+=sgn*v*dt*(paused?0:1);
 gr(-3000,-3000,CAB.w+6000,CAB.h+6000,'#3b3a36');
 const band=(top)=>{const y0=top?-700:CAB.h,h=700,plat=st&&st.docked&&platformSide(st)===(top?'top':'bottom');
  if(plat){gr(-3000,y0,CAB.w+6000,h,'#8f8a80');const ey=top?CAB.h*0-46-20:CAB.h+20;gr(-3000,ey,CAB.w+6000,46,'#e8c020');   // the platform, standing still
   for(let x0=-200;x0<CAB.w+200;x0+=900){const sy=top?-260:CAB.h+170;gr(x0,sy,520,90,'#f2c518');G.strokeStyle='#111';G.lineWidth=5;G.strokeRect(x0,sy,520,90);gt(STATIONS[st.c.k].sign,x0+260,sy+60,38,'#111','center',500)}
   for(let i=0;i<14;i++){const px=rnd(i+st.ci*7)*CAB.w,py=top?-90-rnd(i+3)*120:CAB.h+90+rnd(i+3)*120;person(px,py,top?Math.PI/2:-Math.PI/2,{v:0,ph:0,shirt:SHIRTS[i%SHIRTS.length],hair:'#17110d'},t,false)}}
  else{gr(-3000,y0,CAB.w+6000,h,'#1c1b1a');   // underground: the tunnel wall going past, its cables and lamps
   const wy=top?-150:CAB.h+30,o=trainScroll;gr(-3000,wy,CAB.w+6000,120,'#4a4744');gr(-3000,top?wy+110:wy,CAB.w+6000,10,'#2a2826');
   for(const k of [0,1,2])gr(-3000,wy+26+k*24,CAB.w+6000,6,['#2f2d2a','#3a2a22','#22242a'][k]);   // cables along the wall
   for(let k=Math.floor((camX+o)/700)-1;k<Math.floor((camX+W+o)/700)+2;k++){const x0=k*700-o;gr(x0,wy,14,120,'#34312e');   // the tunnel's rings
    if(k%3===0){gr(x0+200,wy+40,60,30,'#fff2c0');gd(x0+230,wy+55,90,'rgba(255,230,160,.12)')}}   // a lamp
   for(let k=Math.floor((camX+o)/5200)-1;k<Math.floor((camX+W+o)/5200)+2;k++){const x0=k*5200-o;gr(x0,wy+40,150,40,'#2e7d32');gt('EXIT ➜',x0+75,wy+68,22,'#fff')}   // an emergency exit sign now and then
   if(st&&!st.docked)for(let i=0;i<8;i++){const q=rnd(i+Math.floor(now/80));gr(q*CAB.w*1.4-200,(top?-60:CAB.h+20)+rnd(i+2)*40,200+q*300,3,'rgba(255,255,255,.12)')}}};   // speed streaks
 band(true);band(false);
 // the coach: a steel shell in the line's colours, a ribbed floor, windows along the sides
 gr(0,0,CAB.w,CAB.h,'#a7aaa4');for(let x0=0;x0<CAB.w;x0+=24)gr(x0,CAB.wall,4,CAB.h-CAB.wall*2,'rgba(0,0,0,.06)');
 gr(0,0,CAB.w,CAB.wall,'#d9d6cc');gr(0,CAB.h-CAB.wall,CAB.w,CAB.wall,'#d9d6cc');gr(0,0,CAB.w,6,col);gr(0,CAB.h-6,CAB.w,6,col);
 gr(0,0,CAB.wall,CAB.h,'#c4c0b4');gr(CAB.w-CAB.wall,0,CAB.wall,CAB.h,'#c4c0b4');
 for(const [l,r] of s.bays)for(let x0=l+30;x0<r-90;x0+=150){gr(x0,4,100,14,'#9fc8d8');gr(x0,CAB.h-18,100,14,'#9fc8d8')}   // windows, barred
 for(const dx of s.cabDoors){gr(dx-CAB.door/2,0,CAB.door,CAB.wall,'#3d3a35');gr(dx-CAB.door/2,CAB.h-CAB.wall,CAB.door,CAB.wall,'#3d3a35');   // the doorways: no doors, Mumbai style
  gr(dx-150,CAB.wall,300,CAB.h-CAB.wall*2,'rgba(60,55,48,.12)');for(const y of [CAB.wall+70,CAB.h-CAB.wall-70])gd(y?dx:dx,y,9,'#e8c020')}
 for(const b of s.benches){gr(b.x,b.y,b.w,b.h,'#6c7a84');gr(b.x+6,b.y,b.w-12,b.h,'#4f6a8a');gr(b.x,b.y,b.w,6,'#3a3a38')}   // steel-framed blue seats
 gt(S?S.L+' LINE · SECOND CLASS · द्वितीय श्रेणी':'',CAB.w/2,CAB.aisle[0]+66,22,'rgba(40,40,40,.25)','center',900)}
function cabOverhead(s,t){if(!s.vendors)return;   // vendors calling out what they sell; the ceiling fans turning over everyone's heads
 for(const w of s.vendors){if(w.mode)continue;const q=routinePos(w,t);gr(q.x-70,q.y-62,140,24,'rgba(0,0,0,.55)');gt(w.vendor,q.x,q.y-44,14,'#f1d58a')}
 for(const [l,r] of s.bays)for(let fx=l+110;fx<r-60;fx+=340){G.save();G.globalAlpha=.55;G.translate(fx,CAB.h/2);G.rotate(t*9);gd(0,0,16,'#3a3a38');for(let k=0;k<3;k++){G.rotate(2.094);ge(30,0,30,8,0,'#5a5a56')}G.restore()}}
function trainPlace(){const st=rideState();if(!st)return'TRAIN';return`${st.L} LINE TRAIN · `+(st.docked?'AT '+stopName(st.c.k):'NEXT: '+stopName(st.nx.k))}
function trainHud(){const st=rideState();if(!st)return;const S=st.S,N=S.keys.length,cx=640,y0=H-128;   // along the bottom: the stop you are at or the next one, and where you are on the line
 const dest=towards(S,st.c.dir),w=760;rect(cx-w/2,y0,w,92,'rgba(0,0,0,.74)');rect(cx-w/2,y0,w,5,S.col);
 const head=st.docked?(st.c.term?'LAST STOP':'THIS STOP'):'NEXT STOP',name=stopName(st.docked?st.c.k:st.nx.k);
 label(head,cx-w/2+18,y0+34,15,'#e8dcc0','left');label(name,cx-w/2+120,y0+36,28,'#fff4d6','left');
 label(st.docked?(st.c.term?`back to ${nice(dest)} in ${mmss(st.left)}`:`doors open · leaves in ${mmss(st.left)}`):`in ${mmss(st.left)} · towards ${nice(dest)}`,cx+w/2-18,y0+34,16,st.docked?'#7ff0ad':'#f1d58a','right');
 const sx=cx-w/2+70,ex=cx+w/2-70,ly=y0+60;line([[sx,ly],[ex,ly]],S.col,5);   // the route strip: every stop, and the train between them
 S.keys.forEach((k,i)=>{const px=sx+(ex-sx)*i/(N-1);disc(px,ly,8,'#fff4d6');disc(px,ly,5,S.col);label(nice(stopName(k)),px,ly+24,13,'#e8dcc0')});
 const pos=st.docked?st.c.i:st.c.i+(st.nx.i-st.c.i)*smooth(st.into/(st.into+st.left));disc(sx+(ex-sx)*pos/(N-1),ly,11,'#ffe14d')}
// ---------- on the viaducts outside: the same trains, where the timetable says they are ----------
function worldTrains(L){const S=L.sched;if(!S)return false;if(!freeRoam()||lineClosed(S.L))return true;   // suspended: empty viaducts
 for(let j=0;j<T_PER_LINE;j++){const st=trainState(S.L,j);let a,sg;
  if(st.docked){a=st.c.arc;sg=Math.sign(st.nx.arc-st.c.arc)||1}else{const u=smooth(st.into/(st.into+st.left));a=st.c.arc+(st.nx.arc-st.c.arc)*u;sg=Math.sign(st.nx.arc-st.c.arc)||1}
  const n=4,head=a+sg*n*2140/2;
  trainCars(n,o=>{const q=head-sg*(o+1070);if(q<0||q>L.len)return null;const p=along(L.path,q);return sg>0?p:{...p,ang:p.ang+Math.PI}},L.col)}
 return true}
// ---------- hook the stations up ----------
for(const s of Object.values(STATIONS)){if(!s.lines)continue;const d0=s.draw;s.draw=t=>{d0(t);drawStationTrains(s)};
 for(const t of s.faces){const S=SCHED[t.line],dest=towards(S,t.dir),bound=(t.dir==='n'?DIRS[t.line].nb||'NORTHBOUND':DIRS[t.line].sb||'SOUTHBOUND').toLowerCase();
  t.zone[1]=`Platform ${t.num}: ${nice(t.line)} Line, ${bound} to ${nice(dest)}. Walk into an open door to get on.`;
  t.area[1]=`PLATFORM ${t.num} · ${t.line} TO ${dest}`}
 const z=s.zones.find(q=>q[1].startsWith('Booking clerk'));if(z){const to=[...new Set(s.lines.flatMap(L=>RIDE_LINES[L]).filter(k=>k!==s.key))].map(k=>nice(stopName(k)));
  z[1]=`Booking clerk: "From here: ${to.slice(0,-1).join(', ')}${to.length>1?' and ':''}${to[to.length-1]}. ₹100 at the gates."`}}
