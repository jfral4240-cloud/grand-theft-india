// Inside the two stations: Dharavi Metro (Western and Central lines) and Govandi (Harbour Line).
// Each is its own small area you walk into from the street, at the same 30 px per foot as everything else.
// No trains are running: every board, window and machine says so.
const ST_WALL=40;
const STATIONS={
 metro:{name:'DHARAVI METRO',w:2400,h:1800,exit:{l:1050,r:1350},spawn:{x:1200,y:1640},
  zones:[]},
 govandi:{name:'GOVANDI STATION',w:3000,h:1800,exit:{l:1350,r:1650},spawn:{x:1500,y:1640},
  zones:[]}};
const stationOf=()=>STATIONS[save.station]||STATIONS.metro;
// ---------- Dharavi Metro: platform on top, stairs, then the concourse with gates, counters and security ----------
{const s=STATIONS.metro,W2=s.w;
 s.track={x:0,y:0,w:W2,h:260};s.platform={x:ST_WALL,y:260,w:W2-ST_WALL*2,h:400};
 s.stairs=[{x:400,y:660,w:400,h:340},{x:1600,y:660,w:400,h:340}];
 s.solids=[s.track,{x:0,y:660,w:400,h:340},{x:800,y:660,w:800,h:340},{x:2000,y:660,w:400,h:340}];   // the floor between the two levels, except the stairs
 for(let x0=330;x0<W2-200;x0+=450)s.solids.push({x:x0,y:420,w:60,h:60});                                // platform pillars
 s.benches=[];for(let x0=500;x0<W2-300;x0+=450){const b={x:x0,y:560,w:200,h:60};s.benches.push(b);s.solids.push(b)}
 s.gates=[];{const y0=1100,gaps=[];for(let g=600;g<=1800;g+=200)gaps.push(g);let a=ST_WALL;   // ticket gates: a row of machines with open flaps
  for(const g of gaps){s.solids.push({x:a,y:y0,w:g-45-a,h:60});s.gates.push(g);a=g+45}s.solids.push({x:a,y:y0,w:W2-ST_WALL-a,h:60})}
 s.counter={x:ST_WALL,y:1250,w:260,h:420};s.machines={x:W2-ST_WALL-160,y:1280,w:160,h:360};
 s.frisk=[{x:1000,y:1480,w:30,h:90},{x:1130,y:1480,w:30,h:90},{x:1240,y:1480,w:30,h:90},{x:1370,y:1480,w:30,h:90}];
 s.solids.push(s.counter,s.machines,...s.frisk);
 s.zones=[[{x:0,y:260,w:W2,h:60},'The tracks are empty. No trains today.'],[grow(s.counter,90),"The ticket window says: ALL SERVICES SUSPENDED."],
  [grow(s.machines,90),'The token machines all say OUT OF ORDER.'],[{x:1000,y:1420,w:400,h:40},'The guard waves you through. Nothing to guard today.']];
 s.people=[{x:1210,y:1440,ang:Math.PI/2,shirt:'#3a4a6a'},{x:560,y:540,ang:-Math.PI/2,shirt:'#c0392b',sit:1},{x:1460,y:540,ang:-Math.PI/2,shirt:'#e8d6a8',sit:1,saree:1},{x:1950,y:540,ang:-Math.PI/2,shirt:'#2f6f8f',sit:1}];
 s.walkers=[{a:{x:300,y:1350},b:{x:1900,y:1350},shirt:'#7a8a5a',v:40}]}   // a cleaner with a mop
// ---------- Govandi: island platform between two tracks, footbridge stairs, then the booking office ----------
{const s=STATIONS.govandi,W2=s.w;
 s.track={x:0,y:0,w:W2,h:280};s.platform={x:ST_WALL,y:280,w:W2-ST_WALL*2,h:440};
 s.stairs=[{x:600,y:720,w:300,h:380},{x:2100,y:720,w:300,h:380}];
 s.solids=[s.track,{x:0,y:720,w:600,h:380},{x:900,y:720,w:1200,h:380},{x:2400,y:720,w:600,h:380}];
 s.teaStall={x:1300,y:420,w:260,h:170};s.cooler={x:2500,y:400,w:90,h:70};s.boards=[{x:380,y:340},{x:2560,y:620}];
 s.benches=[];for(const x0 of [300,800,1900,2300]){const b={x:x0,y:640,w:200,h:50};s.benches.push(b);s.solids.push(b)}
 s.solids.push(s.teaStall,s.cooler,...s.boards.map(b=>({x:b.x-20,y:b.y-20,w:40,h:40})));
 s.windows={x:ST_WALL,y:1180,w:220,h:520};s.atvm={x:W2-ST_WALL-150,y:1250,w:150,h:340};
 s.railings=[];for(let i=0;i<3;i++){const r={x:ST_WALL+220,y:1240+i*160,w:520,h:14};s.railings.push(r);s.solids.push(r)}   // queue railings
 s.solids.push(s.windows,s.atvm);
 s.zones=[[{x:0,y:280,w:W2,h:60},'The tracks are empty. No trains today.'],[grow(s.windows,90),"Booking clerk: 'No trains running. Come back later.'"],
  [grow(s.atvm,90),'The ATVM screen just says: SERVICE SUSPENDED.'],[grow(s.teaStall,80),'Shutters down. Even the chaiwala went home.']];
 s.people=[{x:400,y:600,ang:-Math.PI/2,shirt:'#d98c2b',sit:1},{x:2400,y:600,ang:-Math.PI/2,shirt:'#6a4c93',sit:1,saree:1},{x:900,y:600,ang:-Math.PI/2,shirt:'#c0392b',sit:1}];
 s.walkers=[{a:{x:800,y:1700},b:{x:2200,y:1700},shirt:'#2f6f8f',v:45},{a:{x:1200,y:450},b:{x:2300,y:450},shirt:'#e8d6a8',v:35}]}
function stationBlocked(a,b,r=R){const s=stationOf();
 if(a<ST_WALL+r||a>s.w-ST_WALL-r||b<r)return true;
 if(b>s.h-ST_WALL-r&&!(a>s.exit.l+r&&a<s.exit.r-r))return true;   // the bottom wall, except the entrance
 if(b>s.h+40)return true;
 return s.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followStation(snap){const s=stationOf();
 const tx=s.w<=W?(s.w-W)/2:Math.max(0,Math.min(s.w-W,P.x-W/2)),ty=s.h<=H?(s.h-H)/2:Math.max(0,Math.min(s.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function stationOutside(key){   // where you come out on the street
 const d=key==='govandi'?{x:GOV.stationDoor.x,y:GOV.stationDoor.y+260,dir:Math.PI/2}:{x:STATION_DOOR.x+220,y:STATION_DOOR.y,dir:0};
 for(let r=0;r<600;r+=20)for(let g=0;g<6.28;g+=.4){const px=d.x+Math.cos(g)*r,py=d.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:d.dir}}return d}
function stationDoorCheck(){const s=stationOf();
 if(P.y>s.h-ST_WALL-R+6&&P.x>s.exit.l&&P.x<s.exit.r){goThrough('dharavi');return}
 const z=s.zones.find(([q])=>inside(P.x,P.y,q));if(z&&!thought)think(z[1],3200)}
function stationPlace(){const s=stationOf();return s.name+' · '+(P.y<(s===STATIONS.metro?660:720)?'PLATFORM':P.y<(s===STATIONS.metro?1000:1100)?'STAIRS':s===STATIONS.metro?'CONCOURSE':'BOOKING OFFICE')}
// ---------- drawing ----------
function drawTracks(t){gr(t.x,t.y,t.w,t.h,'#55524c');for(let i=0;i<t.w*t.h/1500;i++){const s=t.x+i;gr(t.x+rnd(s)*t.w,t.y+rnd(s+.3)*t.h,8,6,i%2?'#6e6a62':'#45423d')}   // ballast
 const ty=t.y+t.h/2;for(let x0=t.x;x0<t.x+t.w;x0+=75)gr(x0,ty-110,30,220,'#5a4636');for(const o of [-82,72])gr(t.x,ty+o,t.w,10,'#a0a0a0')}   // sleepers and rails, 5.5 ft apart
function board(cx,cy,w,lines){gr(cx-w/2,cy-60,w,120,'#111');G.strokeStyle='#444';G.lineWidth=6;G.strokeRect(cx-w/2,cy-60,w,120);   // LED display board
 lines.forEach(([txt,col],i)=>gt(txt,cx,cy-14+i*44,34,col,'center',w-30))}
function stationFloor(r,col,line){gr(r.x,r.y,r.w,r.h,col);G.strokeStyle=line;G.lineWidth=3;for(let a=r.x;a<r.x+r.w;a+=120)for(let b=r.y;b<r.y+r.h;b+=120)G.strokeRect(a,b,120,120)}
function stairsDraw(st,col){for(const q of st){gr(q.x,q.y,q.w,q.h,col);for(let y=q.y;y<q.y+q.h;y+=36)gr(q.x,y,q.w,8,'rgba(0,0,0,.25)');gr(q.x,q.y,16,q.h,'#3a3a3a');gr(q.x+q.w-16,q.y,16,q.h,'#3a3a3a')}}
function drawMetroInside(t){const s=STATIONS.metro;
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 drawTracks(s.track);
 stationFloor(s.platform,'#a8a49a','rgba(0,0,0,.06)');gr(s.platform.x,s.platform.y,s.platform.w,40,'#e8c020');for(let x0=s.platform.x;x0<s.platform.x+s.platform.w;x0+=20)gd(x0+10,s.platform.y+20,4,'#b8960a');   // yellow tactile strip
 gr(0,660,s.w,340,'#3a3836');stairsDraw(s.stairs,'#8d8980');
 for(const p of s.solids.filter(q=>q.w===60&&q.h===60)){gr(p.x+10,p.y+10,60,60,'rgba(0,0,0,.3)');gr(p.x,p.y,60,60,'#c9c3b4')}
 for(const b of s.benches){gr(b.x,b.y,b.w,b.h,'#6a7a8a');for(let k=0;k<b.w;k+=40)gr(b.x+k,b.y,4,b.h,'#4a5a6a')}
 gt('DHARAVI · धारावी',s.w/2,610,40,'rgba(40,40,40,.5)');
 stationFloor({x:ST_WALL,y:1000,w:s.w-ST_WALL*2,h:s.h-1000-ST_WALL},'#b9b5ac','rgba(0,0,0,.07)');
 gr(s.exit.l,s.h-ST_WALL,s.exit.r-s.exit.l,ST_WALL,'#8a8478');
 for(const q of s.solids.filter(q=>q.y===1100)){gr(q.x,q.y,q.w,q.h,'#6a6e74');gr(q.x,q.y,q.w,10,'#9aa0a8')}   // gate machines
 for(const g of s.gates){gr(g-45,1112,14,36,'#e8452c');gr(g+31,1112,14,36,'#e8452c');gd(g-38,1130,6,'#30d050')}   // flaps folded open, green lights
 const c=s.counter;gr(c.x,c.y,c.w,c.h,'#5a4a3a');gr(c.x+c.w-30,c.y,30,c.h,'#9fc8d8');for(let y=c.y+60;y<c.y+c.h;y+=130){gr(c.x+c.w-26,y,22,60,'#2b3a52')}
 G.save();G.translate(c.x+c.w/2-20,c.y+c.h/2);G.rotate(-Math.PI/2);gt('TICKETS · ALL SERVICES SUSPENDED',0,12,30,'#ffd08a');G.restore();
 const m=s.machines;for(let y=m.y;y<m.y+m.h;y+=120){gr(m.x,y,m.w,110,'#2f3a4a');gr(m.x+10,y+20,40,60,'#111');gt('OUT OF ORDER',m.x+m.w/2+20,y+60,16,'#ff6040','center',90)}
 for(const f of s.frisk){gr(f.x,f.y,f.w,f.h,'#8a8a8a')}gr(1000,1470,160,14,'#6a6a6a');gr(1240,1470,160,14,'#6a6a6a');   // door-frame metal detectors
 for(let x0=200;x0<s.w-200;x0+=500)gl([[x0,1250],[x0+300,1250]],'rgba(255,255,255,.15)',6);   // floor shine
 gr(0,0,ST_WALL,s.h,'#5d5952');gr(s.w-ST_WALL,0,ST_WALL,s.h,'#5d5952');gr(0,s.h-ST_WALL,s.exit.l,ST_WALL,'#5d5952');gr(s.exit.r,s.h-ST_WALL,s.w-s.exit.r,ST_WALL,'#5d5952');
 gt('EXIT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#30d050')}
function drawGovandiInside(t){const s=STATIONS.govandi;
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 drawTracks(s.track);
 const p=s.platform;gr(p.x,p.y,p.w,p.h,'#8f8a80');for(let i=0;i<p.w*p.h/2500;i++){const q=i*1.7;gr(p.x+rnd(q)*p.w,p.y+rnd(q+.5)*p.h,8,5,i%3?'rgba(0,0,0,.12)':'rgba(110,52,20,.2)')}   // paan stains and grime
 gr(p.x,p.y,p.w,24,'#e8c020');gr(p.x,p.y+24,p.w,10,'#f2ecd8');
 for(const b of s.benches){gr(b.x,b.y,b.w,b.h,'#7a6a52');for(let k=0;k<b.w;k+=40)gr(b.x+k,b.y,4,b.h,'#5a4a32')}
 const ts=s.teaStall;gr(ts.x+14,ts.y+14,ts.w,ts.h,'rgba(0,0,0,.3)');gr(ts.x,ts.y,ts.w,ts.h,'#8a8a8a');for(let y=ts.y;y<ts.y+ts.h;y+=18)gr(ts.x,y,ts.w,6,'#6a6a6a');   // rolled-down shutters
 gr(ts.x+20,ts.y-40,ts.w-40,40,'#c0392b');gt('चाय · TEA STALL',ts.x+ts.w/2,ts.y-12,24,'#f2ecd8','center',ts.w-50);
 gr(s.cooler.x,s.cooler.y,s.cooler.w,s.cooler.h,'#c9ccd0');gd(s.cooler.x+45,s.cooler.y+35,14,'#7aa0c0');
 for(const b of s.boards){gr(b.x-6,b.y-60,12,60,'#2b2a27');gr(b.x-180,b.y-130,360,90,'#f2c518');G.strokeStyle='#111';G.lineWidth=5;G.strokeRect(b.x-180,b.y-130,360,90);   // the yellow station board
  gt('गोवंडी',b.x,b.y-90,30,'#111');gt('GOVANDI',b.x,b.y-54,30,'#111')}
 gr(0,720,s.w,380,'#3a3836');stairsDraw(s.stairs,'#7d786e');gt('FOOT OVER BRIDGE',s.w/2,930,40,'rgba(240,230,200,.35)');
 stationFloor({x:ST_WALL,y:1100,w:s.w-ST_WALL*2,h:s.h-1100-ST_WALL},'#9c968a','rgba(0,0,0,.1)');
 for(let i=0;i<120;i++){const q=i*3.3;gr(ST_WALL+rnd(q)*(s.w-80),1110+rnd(q+.4)*640,10,6,'rgba(110,52,20,.22)')}
 const w=s.windows;gr(w.x,w.y,w.w,w.h,'#4a5a4a');for(let y=w.y+40;y<w.y+w.h-60;y+=160){gr(w.x+w.w-30,y,30,100,'#9fc8d8');gr(w.x+w.w-26,y+30,22,40,'#2b2a27')}
 G.save();G.translate(w.x+w.w/2-30,w.y+w.h/2);G.rotate(-Math.PI/2);gt('BOOKING OFFICE · तिकीट घर',0,12,30,'#f2ecd8');G.restore();
 for(const r of s.railings)gr(r.x,r.y,r.w,r.h,'#7a7a7a');
 const a=s.atvm;for(let y=a.y;y<a.y+a.h;y+=115){gr(a.x,y,a.w,105,'#c94a2a');gr(a.x+15,y+20,50,60,'#111');gt('ATVM',a.x+a.w/2+25,y+45,18,'#f2ecd8');gt('NO SERVICE',a.x+a.w/2+25,y+75,14,'#ffd08a')}
 gr(0,0,ST_WALL,s.h,'#5d5952');gr(s.w-ST_WALL,0,ST_WALL,s.h,'#5d5952');gr(0,s.h-ST_WALL,s.exit.l,ST_WALL,'#5d5952');gr(s.exit.r,s.h-ST_WALL,s.w-s.exit.r,ST_WALL,'#5d5952');
 gr(s.exit.l,s.h-ST_WALL,s.exit.r-s.exit.l,ST_WALL,'#8a8478');gt('EXIT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#30d050')}
STATIONS.metro.draw=drawMetroInside;STATIONS.govandi.draw=drawGovandiInside;
// LED boards hang from the ceiling: drawn above the player, see-through when you walk under one
STATIONS.metro.hanging=[[1200,330,700,[['NO SERVICE','#ff4030'],['SERVICES SUSPENDED','#ffb020']]],[1200,1060,620,[['METRO · WESTERN ↕ CENTRAL ↘','#ffb020'],['ALL SERVICES SUSPENDED','#ff4030']]]];
STATIONS.govandi.hanging=[[1500,340,760,[['NEXT TRAIN:  --:--','#ffb020'],['SERVICES SUSPENDED','#ff4030']]],[1500,1160,700,[['HARBOUR LINE · CSMT ↔ PANVEL','#ffb020'],['NO TRAINS RUNNING','#ff4030']]]];
function drawHanging(s){for(const [cx,cy,w,lines] of s.hanging){const under=Math.abs(P.x-cx)<w/2+30&&Math.abs(P.y-cy)<90;
 G.save();G.globalAlpha=under?.3:1;gr(cx-w/2+20,cy+60,w-40,30,'rgba(0,0,0,.25)');board(cx,cy,w,lines);G.restore()}}
function drawStationPeople(s,t){
 for(const p of s.people)person(p.x,p.y,p.ang,{v:0,ph:0,shirt:p.shirt,hair:'#17110d',saree:p.saree},t,false);
 for(const w of s.walkers){const len=Math.hypot(w.b.x-w.a.x,w.b.y-w.a.y),d=(t*w.v)%(2*len),q=d<len?d/len:2-d/len;
  person(w.a.x+(w.b.x-w.a.x)*q,w.a.y+(w.b.y-w.a.y)*q,Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)+(d<len?0:Math.PI),{v:w.v,ph:0,shirt:w.shirt,hair:'#17110d'},t,true)}}
function stationScene(t){
 walk();followStation(false);const s=stationOf(),wt=(paused||performance.now())/1000;
 base('#1d1b18');x.save();x.translate(-camX,-camY);G=x;s.draw(wt);drawStationPeople(s,wt);x.restore();G=null;
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;drawHanging(s);x.restore();G=null;
 thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
