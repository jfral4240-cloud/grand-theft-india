// Inside the stations, each its own small area entered from the street (30 px per foot, like everything else).
// Dharavi has one station per line (Western, Central), Govandi one on the Harbour line; all three share the same
// Mumbai suburban layout: two side platforms, a subway under the tracks, a booking hall. Every line has two tracks,
// one northbound, one southbound. Trains run between the stations that exist (js/trains.js).
const ST_WALL=40;
const DIRS={WESTERN:{col:'#e8452c',n:'VIRAR',s:'CHURCHGATE'},CENTRAL:{col:'#2f7bff',n:'KALYAN',s:'CSMT'},HARBOUR:{col:'#2ea84a',n:'PANVEL',s:'CSMT'},NORTHERN:{col:'#19b5d6',n:'JARI MARI',s:'APPA HEIGHTS',nb:'EASTBOUND',sb:'WESTBOUND'}};
function newStation(o){return{solids:[],tracks:[],platforms:[],hanging:[],zones:[],areas:[],people:[],walkers:[],bridges:[],escalators:[],...o}}
const STATIONS={
 metroW:newStation({name:'DHARAVI · WESTERN LINE',w:3000,h:2300,exit:{l:1350,r:1650},spawn:{x:1500,y:2160}}),
 metroC:newStation({name:'DHARAVI · CENTRAL LINE',w:3000,h:2300,exit:{l:1350,r:1650},spawn:{x:1500,y:2160}}),
 govandi:newStation({name:'GOVANDI',w:3000,h:2300,exit:{l:1350,r:1650},spawn:{x:1500,y:2160}})};
if(save.station==='metro')save.station='metroW';   // saves from when Dharavi Metro was one station
const stationOf=()=>STATIONS[save.station]||STATIONS.metroW;
const solidsOutside=(s,full,keep)=>{   // everything in `full` is solid except the walkable rects in `keep` (cut in x only)
 let a=full.x;for(const k of [...keep].sort((p,q)=>p.x-q.x)){if(k.x>a)s.solids.push({x:a,y:full.y,w:k.x-a,h:full.h});a=Math.max(a,k.x+k.w)}
 if(a<full.x+full.w)s.solids.push({x:a,y:full.y,w:full.x+full.w-a,h:full.h})};
function addTrack(s,t){s.tracks.push(t);solidsOutside(s,t,s.bridges.filter(b=>b.y<=t.y&&b.y+b.h>=t.y+t.h))}
function addGates(s,y0,x0,x1,gaps){let a=ST_WALL;for(const [l,r] of gaps){s.solids.push({x:a,y:y0,w:l-a,h:60});a=r}s.solids.push({x:a,y:y0,w:s.w-ST_WALL-a,h:60});s.gateLine={y:y0,gaps}}
// ---------- a suburban station: two side platforms, a pedestrian subway under the tracks, a booking hall ----------
// Govandi (Harbour) and Dharavi's two line stations (Western, Central) are all built from this.
function suburban(s,c){const L=c.line;s.cfg=c;
 s.bridges.push({x:2300,y:380,w:220,h:580,line:L,subway:1});   // a pedestrian subway under the tracks, not a footbridge
 s.wells=[{x:2300,y:230,w:220,h:150,open:'n'},{x:2300,y:960,w:220,h:150,open:'s'}];   // the stairs down on each platform
 for(const w of s.wells)s.solids.push({x:w.x-20,y:w.y,w:20,h:w.h},{x:w.x+w.w,y:w.y,w:20,h:w.h});   // railings either side
 s.platforms.push({x:ST_WALL,y:60,w:2920,h:320,line:L,dir:'n',edge:'s',style:'rail',num:2},{x:ST_WALL,y:960,w:2920,h:340,line:L,dir:'s',edge:'n',style:'rail',num:1});
 addTrack(s,{x:ST_WALL,y:380,w:2920,h:290,line:L,dir:'n',ballast:1});addTrack(s,{x:ST_WALL,y:670,w:2920,h:290,line:L,dir:'s',ballast:1});
 s.solids.push({x:0,y:0,w:s.w,h:60});
 solidsOutside(s,{x:ST_WALL,y:1300,w:s.w-ST_WALL*2,h:300},[{x:1350,w:300}]);   // the wall between platform 1 and the booking hall, with a passage
 addGates(s,1700,ST_WALL,s.w-ST_WALL,[[1260,1350],[1420,1510],[1580,1740]]);
 s.office={x:ST_WALL,y:1780,w:360,h:380};s.machines={x:s.w-ST_WALL-260,y:1800,w:260,h:340};s.solids.push(s.office,s.machines);
 s.benches=[];for(const [x0,y0] of [[300,120],[1100,120],[1900,120],[300,1220],[1100,1220],[1900,1220]]){const r={x:x0,y:y0,w:220,h:60};s.benches.push(r);s.solids.push(r)}
 s.lamps=[];for(let x0=200;x0<2900;x0+=500)for(const y0 of [90,1270]){s.lamps.push({x:x0,y:y0});s.solids.push({x:x0-14,y:y0-14,w:28,h:28})}
 s.teaStall={x:2600,y:1100,w:260,h:150};s.solids.push(s.teaStall);
 const N=DIRS[L].n,So=DIRS[L].s,NB=DIRS[L].nb||'NORTHBOUND',SB=DIRS[L].sb||'SOUTHBOUND',nice=t=>t.length<5?t:t.split(' ').map(w=>w[0]+w.slice(1).toLowerCase()).join(' ');   // CSMT stays in capitals
 s.hanging.push([1300,330,640,[['2  '+N,'#ffb020'],['NO SERVICE','#ff4030']]],[1300,1010,640,[['1  '+So,'#ffb020'],['NO SERVICE','#ff4030']]],
  [1500,1640,760,[[L+' LINE','#ffb020'],['NO TRAINS RUNNING','#ff4030']]]);
 s.zones.push([{x:0,y:380,w:s.w,h:40},`Platform 2, ${NB.toLowerCase()} to ${nice(N)}. Empty track both ways.`],[{x:0,y:920,w:s.w,h:40},`Platform 1, ${SB.toLowerCase()} to ${nice(So)}. Nothing coming.`],
  [grow(s.office,90),'Booking clerk: "No trains running. Come back later."'],[grow(s.machines,90),'The ATVM screens are dark.'],[grow(s.teaStall,80),'Shutters down. Even the chaiwala went home.']);
 s.areas.push([{x:0,y:0,w:s.w,h:380},`PLATFORM 2 · ${NB} (${N})`],[{x:2300,y:230,w:220,h:880},'SUBWAY'],[{x:0,y:960,w:s.w,h:340},`PLATFORM 1 · ${SB} (${So})`],[{x:0,y:1300,w:s.w,h:400},'TO PLATFORMS'],[{x:0,y:1700,w:s.w,h:600},'BOOKING HALL']);
 s.people.push({x:410,y:180,ang:Math.PI/2,shirt:c.shirts[0],sit:1},{x:1210,y:1200,ang:-Math.PI/2,shirt:c.shirts[1],saree:1},{x:1500,y:1780,ang:Math.PI/2,shirt:'#3a4a6a'});
 s.walkers.push({a:{x:400,y:2000},b:{x:2500,y:2000},shirt:c.shirts[2],v:45},{a:{x:600,y:300},b:{x:2200,y:300},shirt:c.shirts[3],v:35});
 if(c.transfer){s.transfer={to:c.transfer,y0:110,y1:300};   // an interchange passage out of the east end of platform 2, to the other line
  s.areas.unshift([{x:s.w-420,y:60,w:420,h:290},'INTERCHANGE']);s.zones.push([{x:s.w-300,y:100,w:260,h:210},`Interchange for the ${nice(c.otherLine||(c.transfer==='metroC'?'CENTRAL':'WESTERN'))} Line. No need to go back through the gates.`])}
 s.draw=()=>drawSuburban(s)}
// ---------- movement and doors ----------
function stationBlocked(a,b,r=R){const s=stationOf();if(s.isTrain)return cabBlocked(a,b,r);   // inside a train (js/trains.js)
 const tr=s.transfer,inDoor=tr&&b>tr.y0+r&&b<tr.y1-r;   // the interchange passage through the east wall
 if(a<ST_WALL+r||(a>s.w-ST_WALL-r&&!inDoor)||a>s.w+60||b<r)return true;
 if(b>s.h-ST_WALL-r&&!(a>s.exit.l+r&&a<s.exit.r-r))return true;   // the bottom wall, except the entrance
 if(b>s.h+40)return true;
 if(typeof doorGapAt==='function'&&doorGapAt(s,a,b,r))return false;   // the open door of a train at the platform
 return s.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followStation(snap){const s=stationOf();
 const tx=s.w<=W?(s.w-W)/2:Math.max(0,Math.min(s.w-W,P.x-W/2)),ty=s.h<=H?(s.h-H)/2:Math.max(0,Math.min(s.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function stationOutside(key){   // where you come out on the street
 if(key==='train'){const st=typeof rideState==='function'&&rideState();key=st?(st.docked?st.c.k:st.nx.k):save.trainFrom||'metroW'}   // on a train: the stop it is at or heading for
 const st=STATIONS[key],d=st&&st.out?st.out:key==='govandi'?{x:GOV.stationDoor.x,y:GOV.stationDoor.y+260,dir:Math.PI/2}:{x:STATION_DOOR.x+220,y:STATION_DOOR.y,dir:0};   // metroW and metroC share Dharavi Metro's entrance
 for(let r=0;r<600;r+=20)for(let g=0;g<6.28;g+=.4){const px=d.x+Math.cos(g)*r,py=d.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:d.dir}}return d}
function stationDoorCheck(){const s=stationOf();if(s.isTrain){cabCheck();return}if(gateCheck(s))return;if(boardCheck(s))return;
 if(s.transfer&&P.x>s.w-ST_WALL+6){changeLines(s.transfer.to);return}
 if(P.y>s.h-ST_WALL-R+6&&P.x>s.exit.l&&P.x<s.exit.r){goThrough('dharavi');return}
 const z=s.zones.find(([q])=>inside(P.x,P.y,q));if(z&&!thought)think(z[1],3200)}
function changeLines(key){if(doorFade)return;goThrough('station');doorFade.transfer=key}   // the loading screen runs in doorShade
function arriveFromTransfer(){const s=stationOf(),t=s.transfer;P.x=s.w-ST_WALL-80;P.y=(t.y0+t.y1)/2;dir=Math.PI}
function stationPlace(){const s=stationOf();if(s.isTrain)return trainPlace();const a=s.areas.find(([q])=>inside(P.x,P.y,q));return s.name+' · '+(a?a[1]:'STATION')}
// ---------- drawing ----------
function tileWall(r,col,tw=60,th=30){gr(r.x,r.y,r.w,r.h,col);   // white bevelled tiles
 for(let y=r.y;y<r.y+r.h;y+=th)for(let x0=r.x+((y-r.y)/th%2?tw/2:0)-tw;x0<r.x+r.w;x0+=tw){gr(x0+2,y+2,tw-4,3,'rgba(255,255,255,.5)');gr(x0+2,y+th-5,tw-4,3,'rgba(0,0,0,.12)')}}
function drawTrack(t){
 if(t.ballast){gr(t.x,t.y,t.w,t.h,'#55524c');for(let i=0;i<t.w*t.h/1500;i++){const s=t.x+t.y+i;gr(t.x+rnd(s)*t.w,t.y+rnd(s+.3)*t.h,8,6,i%2?'#6e6a62':'#45423d')}}
 else{gr(t.x,t.y,t.w,t.h,'#34322f');gr(t.x,t.y+t.h/2-40,t.w,80,'#2a2826')}   // concrete slab track with a drain down the middle
 const cy=t.y+t.h/2;for(let x0=t.x;x0<t.x+t.w;x0+=t.ballast?75:90)gr(x0,cy-110,t.ballast?30:24,220,t.ballast?'#5a4636':'#5d5a55');
 for(const o of [-82,72])gr(t.x,cy+o,t.w,10,'#a8a8a8');                                   // rails, 5.5 ft apart
 const d=DIRS[t.line];gr(t.x,t.y+(t.dir==='n'?8:t.h-18),t.w,10,d.col);                        // the line's colour along the trackside
 for(let x0=t.x+300;x0<t.x+t.w-200;x0+=900){G.save();G.translate(x0,cy);gt(t.dir==='n'?'◄ '+(d.nb||'NORTHBOUND'):(d.sb||'SOUTHBOUND')+' ►',0,10,30,'rgba(240,235,220,.25)');G.restore()}}
function platformEdge(p,side,style){const y0=side==='n'?p.y:p.y+p.h-46;   // the edge strip, and the words painted on it
 gr(p.x,y0,p.w,46,'#e8c020');for(let x0=p.x+10;x0<p.x+p.w;x0+=22)gd(x0,y0+23,4,'#b8960a');
 if(style!=='paris')for(let x0=p.x+300;x0<p.x+p.w-200;x0+=700){gt('MIND THE GAP',x0,(side==='n'?p.y+70:p.y+p.h-70)+12,34,'rgba(250,250,250,.85)')}}
function dirSign(x0,y0,w,txt,col){gr(x0,y0,w,60,col);gt(txt,x0+w/2,y0+42,30,'#fff','center',w-20)}
function drawGatesLine(s){const g=s.gateLine;for(const q of s.solids.filter(q=>q.y===g.y&&q.h===60)){gr(q.x,q.y,q.w,q.h,'#5a5e64');gr(q.x,q.y,q.w,10,'#9aa0a8')}
 for(const [l,r] of g.gaps){gr(l-10,g.y+10,10,40,'#e8452c');gr(r,g.y+10,10,40,'#e8452c');gd(l-5,g.y+30,5,'#30d050');if(r-l>120)gt('♿',(l+r)/2,g.y+44,30,'#9fc8f0')}}
function drawOffice(o,txt){gr(o.x,o.y,o.w,o.h,'#4a4038');gr(o.x+o.w-30,o.y,30,o.h,'#9fc8d8');for(let y=o.y+40;y<o.y+o.h-60;y+=140)gr(o.x+o.w-26,y,22,70,'#2b3a52');
 G.save();G.translate(o.x+o.w/2-20,o.y+o.h/2);G.rotate(-Math.PI/2);gt(txt,0,12,30,'#ffd08a','center',o.h-40);G.restore()}
function drawMachines(m,txt){for(let y=m.y;y<m.y+m.h;y+=95){gr(m.x,y,m.w,85,'#2f3a4a');gr(m.x+14,y+14,60,50,'#0e0e0e');gt(txt,m.x+m.w/2+30,y+52,18,'#ff7050','center',m.w-90)}}
function drawBench(b){gr(b.x,b.y,b.w,b.h,'#7a5a3a');for(let k=0;k<b.w;k+=36)gr(b.x+k,b.y,5,b.h,'#5a3a22');gr(b.x,b.y,8,b.h,'#2b2b2b');gr(b.x+b.w-8,b.y,8,b.h,'#2b2b2b')}
const inSubway=s=>s.bridges[0].subway&&P.x>s.bridges[0].x-10&&P.x<s.bridges[0].x+s.bridges[0].w+10&&P.y>s.wells[0].y+40&&P.y<s.wells[1].y+s.wells[1].h-40;
function drawSubway(s){const b=s.bridges[0];
 for(const w of s.wells){const down=w.open==='n'?1:-1;   // stairwells: steps getting darker as they go down
  for(let i=0;i<w.h;i+=25){const f=down>0?i/w.h:1-i/w.h;gr(w.x,w.y+i,w.w,25,`rgb(${120-f*70},${116-f*68},${108-f*64})`);gr(w.x,w.y+i,w.w,4,'rgba(0,0,0,.3)')}
  gr(w.x-20,w.y,20,w.h,'#3a3a3a');gr(w.x+w.w,w.y,20,w.h,'#3a3a3a');
  dirSign(w.x-60,w.open==='n'?w.y-70:w.y+w.h+10,w.w+120,w.open==='n'?'⇣ SUBWAY · PLATFORM 1':'⇣ SUBWAY · PLATFORM 2','#1c2f6a')}
 if(inSubway(s)){   // down in the tunnel: tiled walls, tube lights, puddles
  gr(b.x-30,b.y-40,b.w+60,b.h+80,'#2a2a28');gr(b.x,b.y-40,b.w,b.h+80,'#7d7a72');
  tileWall({x:b.x-30,y:b.y-40,w:30,h:b.h+80},'#d8d4c8',30,30);tileWall({x:b.x+b.w,y:b.y-40,w:30,h:b.h+80},'#d8d4c8',30,30);
  for(let y=b.y;y<b.y+b.h;y+=140){gr(b.x+b.w/2-50,y,100,12,'#f8f4d0');gd(b.x+b.w/2,y+6,60,'rgba(255,250,200,.08)')}
  for(const [px,py,r] of [[b.x+60,b.y+180,40],[b.x+150,b.y+420,30]])ge(px,py,r,r*.6,0,'rgba(40,60,70,.5)');
  gr(b.x+20,b.y+260,b.w-40,50,'#c0392b');gt('NO SPITTING · थुंकू नका',b.x+b.w/2,b.y+293,20,'#fff','center',b.w-50)}
 else{G.save();G.setLineDash([24,18]);G.strokeStyle='rgba(240,230,200,.35)';G.lineWidth=6;G.strokeRect(b.x,b.y,b.w,b.h);G.restore()}}   // from above: just a hint of where it runs
function subwayOverhead(s){if(!inSubway(s))return;const b=s.bridges[0];   // the tracks over your head, see-through
 G.save();G.beginPath();G.rect(b.x-30,b.y,b.w+60,b.h);G.clip();G.globalAlpha=.3;for(const tr of s.tracks)drawTrack(tr);G.restore()}
function drawSuburban(s){const c=s.cfg,col=DIRS[c.line].col;
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 gr(0,0,s.w,60,'#7a6a52');for(let x0=0;x0<s.w;x0+=80)gr(x0,0,40,60,'#8a7a62');   // boundary fence behind platform 2
 for(const tr of s.tracks)drawTrack(tr);
 for(const p of s.platforms){gr(p.x,p.y,p.w,p.h,'#8f8a80');for(let i=0;i<p.w*p.h/3000;i++){const q=p.x+p.y+i*1.7;gr(p.x+rnd(q)*p.w,p.y+rnd(q+.5)*p.h,8,5,i%3?'rgba(0,0,0,.12)':'rgba(110,52,20,.2)')}
  platformEdge(p,p.edge,'rail');
  const nx=p.x+120,ny=p.y+p.h/2;gr(nx-60,ny-60,120,120,'#1c2f6a');gt(String(p.num),nx,ny+30,90,'#fff');   // big platform number
  for(const bx of [700,2000]){gr(bx-180,ny-40,360,80,'#f2c518');G.strokeStyle='#111';G.lineWidth=5;G.strokeRect(bx-180,ny-40,360,80);gt(c.sign,bx,ny+14,34,'#111','center',340)}}
 for(const b of s.benches)drawBench(b);
 for(const l of s.lamps){gd(l.x,l.y,14,'#2b2b2b');gd(l.x,l.y,22,'rgba(255,230,150,.15)')}
 const ts=s.teaStall;gr(ts.x,ts.y,ts.w,ts.h,'#8a8a8a');for(let y=ts.y;y<ts.y+ts.h;y+=18)gr(ts.x,y,ts.w,6,'#6a6a6a');gr(ts.x,ts.y-36,ts.w,36,'#c0392b');gt('चाय · TEA',ts.x+ts.w/2,ts.y-10,24,'#f2ecd8');
 drawSubway(s);
 for(const q of s.solids.filter(q=>q.y===1300))gr(q.x,q.y,q.w,q.h,'#5d5952');
 gr(1350,1300,300,400,'#a8a296');dirSign(1360,1320,280,'↑ PLATFORMS 1 & 2',col);
 gr(ST_WALL,1600,s.w-ST_WALL*2,s.h-1600-ST_WALL,'#9c968a');for(let i=0;i<160;i++){const q=i*3.3;gr(ST_WALL+rnd(q)*(s.w-80),1620+rnd(q+.4)*600,10,6,'rgba(110,52,20,.22)')}
 drawGatesLine(s);drawOffice(s.office,'BOOKING OFFICE · तिकीट घर');drawMachines(s.machines,'ATVM · OFF');
 stationWalls(s);gt('WAY OUT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#ffd030');
 if(s.transfer){const t=s.transfer,o=STATIONS[t.to].cfg.line,oc=DIRS[o].col;   // the interchange: a lit passage in the other line's colour
  gr(s.w-ST_WALL,t.y0,ST_WALL+60,t.y1-t.y0,'#c9c3b4');for(let y=t.y0;y<t.y1;y+=30)gr(s.w-ST_WALL,y,ST_WALL+60,3,'rgba(0,0,0,.08)');
  gr(s.w-ST_WALL-10,t.y0-14,ST_WALL+70,14,oc);gr(s.w-ST_WALL-10,t.y1,ST_WALL+70,14,oc);
  gr(s.w-560,4,520,52,oc);gt(`INTERCHANGE · ${o} LINE ➜`,s.w-300,40,26,'#fff','center',500);
  for(const y of [t.y0+60,t.y1-60])gt('➜',s.w-ST_WALL-120,y+12,40,oc)}}
function stationWalls(s){gr(0,0,ST_WALL,s.h,'#5d5952');gr(s.w-ST_WALL,0,ST_WALL,s.h,'#5d5952');gr(0,s.h-ST_WALL,s.exit.l,ST_WALL,'#5d5952');gr(s.exit.r,s.h-ST_WALL,s.w-s.exit.r,ST_WALL,'#5d5952');gr(s.exit.l,s.h-ST_WALL,s.exit.r-s.exit.l,ST_WALL,'#8a8478')}
// all three are built once the drawing helpers above exist
suburban(STATIONS.govandi,{line:'HARBOUR',evade:{zone:.09,speed:1.9},sign:'गोवंडी GOVANDI',shirts:['#d98c2b','#6a4c93','#2f6f8f','#e8d6a8']});
suburban(STATIONS.metroW,{line:'WESTERN',transfer:'metroC',evade:{zone:.24,speed:1},sign:'धारावी DHARAVI',shirts:['#2f6f8f','#c0392b','#7a8a5a','#6a4c93']});
suburban(STATIONS.metroC,{line:'CENTRAL',transfer:'metroW',evade:{zone:.24,speed:1},sign:'धारावी DHARAVI',shirts:['#c0392b','#d98c2b','#3a4a6a','#e8d6a8']});
function board(cx,cy,w,lines){gr(cx-w/2,cy-60,w,120,'#111');G.strokeStyle='#444';G.lineWidth=6;G.strokeRect(cx-w/2,cy-60,w,120);   // dot-matrix display
 lines.forEach(([txt,col],i)=>gt(txt,cx,cy-14+i*44,34,col,'center',w-30))}
function drawHanging(s){for(const [cx,cy,w,lines] of s.hanging){const under=Math.abs(P.x-cx)<w/2+30&&Math.abs(P.y-cy)<90;   // hung from the ceiling: see-through underneath
 G.save();G.globalAlpha=under?.3:1;gr(cx-w/2+20,cy+60,w-40,30,'rgba(0,0,0,.25)');board(cx,cy,w,lines);G.restore()}}
function drawStationPeople(s,t){
 for(const p of s.people)if(!p.mode)person(p.x,p.y,p.ang,{v:0,ph:0,shirt:p.shirt,hair:'#17110d',saree:p.saree},t,false);
 for(const w of s.walkers){if(w.mode)continue;const len=Math.hypot(w.b.x-w.a.x,w.b.y-w.a.y),d=(t*w.v)%(2*len),q=d<len?d/len:2-d/len;
  person(w.a.x+(w.b.x-w.a.x)*q,w.a.y+(w.b.y-w.a.y)*q,Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)+(d<len?0:Math.PI),{v:w.v,ph:0,shirt:w.shirt,hair:'#17110d'},t,true)}}
function stationScene(t){
 walk();combatTick();followStation(false);const s=stationOf(),wt=(paused||performance.now())/1000;
 base('#1d1b18');x.save();x.translate(-camX,-camY);G=x;s.draw(wt);drawStationPeople(s,wt);drawMob(wt);x.restore();G=null;
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;if(s.wells)subwayOverhead(s);if(s.over)s.over(wt);drawHanging(s);x.restore();G=null;
 thoughtBubble();statusBox();if(s.isTrain)trainHud();fxHud();staminaBar();pickupCard();combatHud();joyDraw();cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}

// ---------- the choice at Dharavi Metro's entrance: left for the Western Line, right for the Central Line ----------
let lineOpts={name:'DHARAVI METRO',a:'metroW',b:'metroC'};   // the station whose lines you are choosing between
function openLineChoice(o){if(paused)return;lineOpts=o||{name:'DHARAVI METRO',a:'metroW',b:'metroC'};pauseGame();page='lineChoice';held.clear();target=null}
function chooseLine(key){page='main';resumeGame();save.station=key;goThrough('station')}
function cancelLineChoice(){page='main';resumeGame();const o=stationOutside(lineOpts.a);P.x=o.x;P.y=o.y;dir=o.dir}
const lineButtons=()=>[[640-300,lineOpts.a],[640+300,lineOpts.b]];
function lineKey(k){if(['arrowleft','a'].includes(k))chooseLine(lineOpts.a);else if(['arrowright','d'].includes(k))chooseLine(lineOpts.b);else if(['escape','p','q'].includes(k))cancelLineChoice()}
function lineTap(px,py){const b=lineButtons().find(([cx])=>Math.abs(px-cx)<260&&Math.abs(py-380)<140);if(b)chooseLine(b[1]);else cancelLineChoice()}
function lineChoiceScreen(){rect(0,0,W,H,'rgba(8,5,2,.75)');panel(640-600,150,1200,440);
 label(lineOpts.name,640,215,40,'#d8c98f');label('Which line?',640,252,20,'#e8dcc0');
 for(const [cx,key] of lineButtons()){const w=key===lineOpts.a,L=STATIONS[key].cfg.line,D=DIRS[L],nice=t=>t.length<5?t:t.split(' ').map(q=>q[0]+q.slice(1).toLowerCase()).join(' ');rect(cx-260,280,520,200,D.col);rect(cx-250,290,500,180,'rgba(0,0,0,.18)');
  label(w?`◄  ${L} LINE`:`${L} LINE  ►`,cx,360,34,'#fff');label(`${nice(D.n)} · ${nice(D.s)}`,cx,402,22,'#f2ecd8');label(w?'LEFT / A':'RIGHT / D',cx,448,18,'rgba(255,255,255,.8)')}
 label('ESC: STAY OUTSIDE',640,555,16,'#e8dcc0')}

// ---------- the fare gates: ₹100 to go through towards the platforms, or jump them (a timing skill check) ----------
// Coming out is free. Jumping is easy in Dharavi (nobody's watching) and hard in Govandi (the RPF is).
const FARE=100,FINE=250;
if(!Number.isFinite(save.money))save.money=500;   // everyone starts with a little cash
let gatePrevY=null,fare=null;                    // fare: {s, x, y, t0, zone (centre), caught}
function gateCheck(s){const g=s.gateLine,py=gatePrevY;gatePrevY=P.y;if(py===null||!g)return false;
 const below=g.y+60+R;   // the player's centre is this far down when touching the gates from the hall side
 if(!(py>=below&&P.y<below))return false;                 // only when moving up into the gates from the hall
 if(!g.gaps.some(([l,r])=>P.x>l&&P.x<r))return false;
 P.y=below+2;gatePrevY=P.y;openFare(s);return true}
function openFare(s){if(paused)return;pauseGame();page='fare';fare={s,x:P.x,stage:'choose'}}
function throughGates(){const g=fare.s.gateLine;P.y=g.y-R-4;gatePrevY=P.y}
function endFare(msg,ms){page='main';resumeGame();fare=null;if(msg)think(msg,ms||3000)}
function payFare(){if(save.money<FARE){fare.said="I don't have ₹100.";fare.saidAt=performance.now();return}
 save.money-=FARE;writeSave();throughGates();endFare(`Paid ₹${FARE}. The gate beeps open.`)}
function startEvade(){if(fare.s.banUntil>performance.now()){fare.said='The guard is watching me now.';fare.saidAt=performance.now();return}
 fare.stage='evade';fare.t0=performance.now();const z=fare.s.cfg.evade.zone;fare.zone=z/2+Math.random()*(1-z)}
const evadePos=()=>{const q=((performance.now()-fare.t0)/1000*fare.s.cfg.evade.speed)%2;return q<1?q:2-q};   // the marker sweeps back and forth
function jump(){const z=fare.s.cfg.evade.zone,hit=Math.abs(evadePos()-fare.zone)<=z/2;
 if(hit){throughGates();endFare('Over the gate. Nobody saw.');return}
 const fine=Math.min(FINE,save.money);save.money-=fine;fare.s.banUntil=performance.now()+20000;writeSave();P.y+=60;gatePrevY=P.y;
 endFare(fine?`Caught! "Ticket nahi? Fine, ₹${FINE}." Lost ₹${fine}.`:'Caught! "Ticket nahi?" They threw me back.',3600)}
function fareKey(k){
 if(fare.stage==='evade'){if([' ','enter','e','f'].includes(k))jump();return}
 if(['arrowleft','a','e','enter'].includes(k))payFare();else if(['arrowright','d','f'].includes(k))startEvade();else if(['escape','p','q'].includes(k)){P.y+=40;gatePrevY=P.y;endFare()}}
function fareTap(px,py){if(fare.stage==='evade'){jump();return}
 if(Math.abs(py-380)<110&&Math.abs(px-(640-250))<220)payFare();else if(Math.abs(py-380)<110&&Math.abs(px-(640+250))<220)startEvade();else{P.y+=40;gatePrevY=P.y;endFare()}}
function fareScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,170,1120,400);
 if(fare.stage==='evade'){const z=fare.s.cfg.evade.zone,bx=240,bw=800,by=360;
  label('JUMP THE GATE',640,235,40,'#d8c98f');label(`Press ${usingPad?'✕':'SPACE (or tap)'} when the marker is in the green`,640,272,20,'#e8dcc0');
  rect(bx,by-30,bw,60,'#3a2c18');rect(bx+(fare.zone-z/2)*bw,by-30,z*bw,60,'#3fae5a');
  const mx=bx+evadePos()*bw;rect(mx-5,by-46,10,92,'#fff4d6');return}
 label('FARE GATES',640,235,40,'#d8c98f');if(!phoneOn())label(`You have ₹${save.money}`,640,272,20,'#e8dcc0');
 for(const [cx,t1,t2,col] of [[640-250,`◄  PAY ₹${FARE}`,'LEFT / E','#2f6f8f'],[640+250,'JUMP THE GATE  ►','RIGHT / F','#c0392b']]){rect(cx-220,300,440,160,col);rect(cx-210,310,420,140,'rgba(0,0,0,.18)');label(t1,cx,380,30,'#fff');label(t2,cx,425,18,'rgba(255,255,255,.8)')}
 if(fare.said&&performance.now()-fare.saidAt<2500)label(fare.said,640,500,20,'#ff9a7a');else label('ESC: GO BACK',640,535,16,'#e8dcc0')}
mainlandStationAreas();   // the mainland's stations (js/mainland.js), built now that the helpers above exist
