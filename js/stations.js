// Inside the two stations, each its own small area entered from the street (30 px per foot, like everything else).
// Designed after real stations: a London Underground ticket hall and escalators, a Paris Métro side-platform
// station (white bevelled tiles, enamel name plaques, individual seats), a London tube island platform, and a
// British-style suburban station with a footbridge. Every line has two tracks: one northbound, one southbound.
// No trains are running.
const ST_WALL=40;
const DIRS={WESTERN:{col:'#e8452c',n:'VIRAR',s:'CHURCHGATE'},CENTRAL:{col:'#2f7bff',n:'KALYAN',s:'CSMT'},HARBOUR:{col:'#2ea84a',n:'PANVEL',s:'CSMT'}};
function newStation(o){return{solids:[],tracks:[],platforms:[],hanging:[],zones:[],areas:[],people:[],walkers:[],bridges:[],escalators:[],...o}}
const STATIONS={
 metroW:newStation({name:'DHARAVI METRO · WESTERN LINE',w:2800,h:2300,exit:{l:1250,r:1550},spawn:{x:1400,y:2160}}),
 metroC:newStation({name:'DHARAVI METRO · CENTRAL LINE',w:2800,h:2400,exit:{l:1250,r:1550},spawn:{x:1400,y:2260}}),
 govandi:newStation({name:'GOVANDI',w:3000,h:2300,exit:{l:1350,r:1650},spawn:{x:1500,y:2160}})};
if(save.station==='metro')save.station='metroW';   // saves from when Dharavi Metro was one station
const stationOf=()=>STATIONS[save.station]||STATIONS.metroW;
const solidsOutside=(s,full,keep)=>{   // everything in `full` is solid except the walkable rects in `keep` (cut in x only)
 let a=full.x;for(const k of [...keep].sort((p,q)=>p.x-q.x)){if(k.x>a)s.solids.push({x:a,y:full.y,w:k.x-a,h:full.h});a=Math.max(a,k.x+k.w)}
 if(a<full.x+full.w)s.solids.push({x:a,y:full.y,w:full.x+full.w-a,h:full.h})};
function addTrack(s,t){s.tracks.push(t);solidsOutside(s,t,s.bridges.filter(b=>b.y<=t.y&&b.y+b.h>=t.y+t.h))}
function addEscalators(s,x0,y0,w,h,to){const bank={x:x0,y:y0,w,h,to};s.escalators.push(bank);   // three stopped escalators, balustrades between
 for(let i=0;i<4;i++)s.solids.push({x:x0+i*(w-30)/3,y:y0,w:30,h})}
function addGates(s,y0,x0,x1,gaps){let a=ST_WALL;for(const [l,r] of gaps){s.solids.push({x:a,y:y0,w:l-a,h:60});a=r}s.solids.push({x:a,y:y0,w:s.w-ST_WALL-a,h:60});s.gateLine={y:y0,gaps}}
// ---------- Dharavi Metro, Western Line (red): a Paris Métro station ----------
// Booking hall with a guichet and tripod turnstiles, a tiled couloir up to two side platforms facing each other
// across the two tracks (northbound to Virar, southbound to Churchgate), a green iron passerelle between them.
{const s=STATIONS.metroW;
 s.solids.push({x:0,y:0,w:s.w,h:80});
 s.bridges.push({x:2300,y:380,w:220,h:540,line:'WESTERN'});
 s.platforms.push({x:ST_WALL,y:80,w:2720,h:300,line:'WESTERN',dir:'n',edge:'s',style:'paris'},{x:ST_WALL,y:920,w:2720,h:300,line:'WESTERN',dir:'s',edge:'n',style:'paris'});
 addTrack(s,{x:ST_WALL,y:380,w:2720,h:270,line:'WESTERN',dir:'n'});addTrack(s,{x:ST_WALL,y:650,w:2720,h:270,line:'WESTERN',dir:'s'});
 solidsOutside(s,{x:ST_WALL,y:1220,w:2720,h:300},[{x:1250,w:300}]);   // the wall behind the southbound platform; the couloir goes through it
 addGates(s,1640,ST_WALL,s.w-ST_WALL,[[1180,1270],[1340,1430],[1500,1620]]);
 s.office={x:ST_WALL,y:1760,w:360,h:380};s.machines={x:s.w-ST_WALL-260,y:1780,w:260,h:340};s.solids.push(s.office,s.machines);
 s.seatsParis=[];for(const [x0,y0] of [[300,110],[900,110],[1500,110],[300,1150],[900,1150],[1700,1150]]){const r={x:x0,y:y0,w:320,h:60};s.seatsParis.push(r);s.solids.push(r)}
 s.hanging.push([1300,330,640,[['1  VIRAR','#ffb020'],['NO SERVICE','#ff4030']]],[1300,970,640,[['2  CHURCHGATE','#ffb020'],['NO SERVICE','#ff4030']]],
  [1400,1580,700,[['WESTERN LINE','#ffb020'],['SERVICE INTERROMPU · NO SERVICE','#ff4030']]]);
 s.zones.push([{x:0,y:380,w:s.w,h:40},'Nothing coming northbound. No trains to Virar today.'],[{x:0,y:880,w:s.w,h:40},'Nothing coming southbound. No trains to Churchgate today.'],
  [grow(s.office,90),'Guichet: "Service interrompu. All services suspended."'],[grow(s.machines,90),'The ticket machines are all switched off.']);
 s.areas.push([{x:0,y:0,w:s.w,h:380},'NORTHBOUND (VIRAR)'],[s.bridges[0],'PASSERELLE'],[{x:0,y:920,w:s.w,h:300},'SOUTHBOUND (CHURCHGATE)'],[{x:0,y:1220,w:s.w,h:300},'COULOIR'],[{x:0,y:1520,w:s.w,h:800},'BOOKING HALL']);
 s.people.push({x:460,y:140,ang:Math.PI/2,shirt:'#c0392b'},{x:1060,y:1180,ang:-Math.PI/2,shirt:'#e8d6a8',saree:1},{x:1400,y:1720,ang:Math.PI/2,shirt:'#3a4a6a'});
 s.walkers.push({a:{x:400,y:2000},b:{x:2400,y:2000},shirt:'#7a8a5a',v:40},{a:{x:500,y:300},b:{x:2100,y:300},shirt:'#6a4c93',v:30})}
// ---------- Dharavi Metro, Central Line (blue): a London deep-tube station ----------
// Ticket hall with a gate line, a long escalator shaft running down over the northbound track onto an island platform
// in a tiled tunnel: southbound to CSMT on one side, northbound to Kalyan on the other.
{const s=STATIONS.metroC;
 s.solids.push({x:0,y:0,w:s.w,h:140});
 s.bridges.push({x:1100,y:910,w:600,h:270,line:'CENTRAL',esc:1});
 s.platforms.push({x:ST_WALL,y:410,w:2720,h:500,line:'CENTRAL',dir:'both',edge:'ns',style:'london'});
 addTrack(s,{x:ST_WALL,y:140,w:2720,h:270,line:'CENTRAL',dir:'s'});addTrack(s,{x:ST_WALL,y:910,w:2720,h:270,line:'CENTRAL',dir:'n'});
 addEscalators(s,1100,910,600,770,'CENTRAL');
 solidsOutside(s,{x:ST_WALL,y:1180,w:2720,h:500},[{x:1100,w:600}]);
 addGates(s,1800,ST_WALL,s.w-ST_WALL,[[1180,1270],[1340,1430],[1500,1650]]);
 s.office={x:ST_WALL,y:1900,w:380,h:380};s.machines={x:s.w-ST_WALL-300,y:1900,w:300,h:340};s.solids.push(s.office,s.machines);
 s.benches=[];for(const [x0,y0] of [[300,640],[2280,640],[700,480],[1900,480]]){const r={x:x0,y:y0,w:220,h:60};s.benches.push(r);s.solids.push(r)}
 s.columns=[];for(const x0 of [500,950,1850,2300]){const r={x:x0,y:600,w:60,h:60};s.columns.push(r);s.solids.push(r)}
 s.hanging.push([1400,470,700,[['1  CSMT','#ffb020'],['NO SERVICE','#ff4030']]],[600,850,600,[['2  KALYAN','#ffb020'],['NO SERVICE','#ff4030']]],
  [1400,1740,640,[['CENTRAL LINE','#ffb020'],['NO SERVICE','#ff4030']]]);
 s.zones.push([{x:0,y:410,w:s.w,h:40},'Southbound to CSMT: nothing. The tunnel is dark.'],[{x:0,y:870,w:s.w,h:40},'Northbound to Kalyan: nothing.'],
  [{x:1100,y:1580,w:600,h:100},'The escalators are switched off. Stairs it is.'],[grow(s.office,90),'Ticket office: "All services suspended. No refunds."'],[grow(s.machines,90),'The ticket machines are all switched off.']);
 s.areas.push([{x:0,y:140,w:s.w,h:770},'ISLAND PLATFORM'],[{x:1100,y:910,w:600,h:770},'ESCALATORS'],[{x:0,y:1680,w:s.w,h:800},'TICKET HALL']);
 s.people.push({x:410,y:620,ang:-Math.PI/2,shirt:'#2f6f8f'},{x:2390,y:620,ang:-Math.PI/2,shirt:'#d98c2b',saree:1},{x:1400,y:1880,ang:Math.PI/2,shirt:'#3a4a6a'});
 s.walkers.push({a:{x:400,y:2100},b:{x:2400,y:2100},shirt:'#7a8a5a',v:40},{a:{x:300,y:780},b:{x:2500,y:780},shirt:'#6a4c93',v:32})}
// ---------- Govandi: a suburban station on the Harbour (green) line, two side platforms and a footbridge ----------
{const s=STATIONS.govandi;
 s.bridges.push({x:2300,y:380,w:220,h:580,line:'HARBOUR',subway:1});   // a pedestrian subway under the tracks, not a footbridge
 s.wells=[{x:2300,y:230,w:220,h:150,open:'n'},{x:2300,y:960,w:220,h:150,open:'s'}];   // the stairs down on each platform
 for(const w of s.wells)s.solids.push({x:w.x-20,y:w.y,w:20,h:w.h},{x:w.x+w.w,y:w.y,w:20,h:w.h});   // railings either side
 s.platforms.push({x:ST_WALL,y:60,w:2920,h:320,line:'HARBOUR',dir:'n',edge:'s',style:'rail',num:2},{x:ST_WALL,y:960,w:2920,h:340,line:'HARBOUR',dir:'s',edge:'n',style:'rail',num:1});
 addTrack(s,{x:ST_WALL,y:380,w:2920,h:290,line:'HARBOUR',dir:'n',ballast:1});addTrack(s,{x:ST_WALL,y:670,w:2920,h:290,line:'HARBOUR',dir:'s',ballast:1});
 s.solids.push({x:0,y:0,w:s.w,h:60});
 solidsOutside(s,{x:ST_WALL,y:1300,w:s.w-ST_WALL*2,h:300},[{x:1350,w:300}]);   // the wall between platform 1 and the booking hall, with a passage
 addGates(s,1700,ST_WALL,s.w-ST_WALL,[[1260,1350],[1420,1510],[1580,1740]]);
 s.office={x:ST_WALL,y:1780,w:360,h:380};s.machines={x:s.w-ST_WALL-260,y:1800,w:260,h:340};s.solids.push(s.office,s.machines);
 s.benches=[];for(const [x0,y0] of [[300,120],[1100,120],[1900,120],[300,1220],[1100,1220],[1900,1220]]){const r={x:x0,y:y0,w:220,h:60};s.benches.push(r);s.solids.push(r)}
 s.lamps=[];for(let x0=200;x0<2900;x0+=500)for(const y0 of [90,1270]){s.lamps.push({x:x0,y:y0});s.solids.push({x:x0-14,y:y0-14,w:28,h:28})}
 s.teaStall={x:2600,y:1100,w:260,h:150};s.solids.push(s.teaStall);
 s.hanging.push([1300,330,640,[['2  PANVEL','#ffb020'],['NO SERVICE','#ff4030']]],[1300,1010,640,[['1  CSMT','#ffb020'],['NO SERVICE','#ff4030']]],
  [1500,1640,760,[['HARBOUR LINE','#ffb020'],['NO TRAINS RUNNING','#ff4030']]]);
 s.zones.push([{x:0,y:380,w:s.w,h:40},'Platform 2, northbound to Panvel. Empty track both ways.'],[{x:0,y:920,w:s.w,h:40},'Platform 1, southbound to CSMT. Nothing coming.'],
  [grow(s.office,90),'Booking clerk: "No trains running. Come back later."'],[grow(s.machines,90),'The ATVM screens are dark.'],[grow(s.teaStall,80),'Shutters down. Even the chaiwala went home.']);
 s.areas.push([{x:0,y:0,w:s.w,h:380},'PLATFORM 2 · NORTHBOUND (PANVEL)'],[{x:2300,y:230,w:220,h:880},'SUBWAY'],[{x:0,y:960,w:s.w,h:340},'PLATFORM 1 · SOUTHBOUND (CSMT)'],[{x:0,y:1300,w:s.w,h:400},'TO PLATFORMS'],[{x:0,y:1700,w:s.w,h:600},'BOOKING HALL']);
 s.people.push({x:410,y:180,ang:Math.PI/2,shirt:'#d98c2b',sit:1},{x:1210,y:1200,ang:-Math.PI/2,shirt:'#6a4c93',saree:1},{x:1500,y:1780,ang:Math.PI/2,shirt:'#3a4a6a'});
 s.walkers.push({a:{x:400,y:2000},b:{x:2500,y:2000},shirt:'#2f6f8f',v:45},{a:{x:600,y:300},b:{x:2200,y:300},shirt:'#e8d6a8',v:35})}
// ---------- movement and doors ----------
function stationBlocked(a,b,r=R){const s=stationOf();
 if(a<ST_WALL+r||a>s.w-ST_WALL-r||b<r)return true;
 if(b>s.h-ST_WALL-r&&!(a>s.exit.l+r&&a<s.exit.r-r))return true;   // the bottom wall, except the entrance
 if(b>s.h+40)return true;
 return s.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followStation(snap){const s=stationOf();
 const tx=s.w<=W?(s.w-W)/2:Math.max(0,Math.min(s.w-W,P.x-W/2)),ty=s.h<=H?(s.h-H)/2:Math.max(0,Math.min(s.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function stationOutside(key){   // where you come out on the street
 const d=key==='govandi'?{x:GOV.stationDoor.x,y:GOV.stationDoor.y+260,dir:Math.PI/2}:{x:STATION_DOOR.x+220,y:STATION_DOOR.y,dir:0};   // metroW and metroC share Dharavi Metro's entrance
 for(let r=0;r<600;r+=20)for(let g=0;g<6.28;g+=.4){const px=d.x+Math.cos(g)*r,py=d.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:d.dir}}return d}
function stationDoorCheck(){const s=stationOf();
 if(P.y>s.h-ST_WALL-R+6&&P.x>s.exit.l&&P.x<s.exit.r){goThrough('dharavi');return}
 const z=s.zones.find(([q])=>inside(P.x,P.y,q));if(z&&!thought)think(z[1],3200)}
function stationPlace(){const s=stationOf(),a=s.areas.find(([q])=>inside(P.x,P.y,q));return s.name+' · '+(a?a[1]:'STATION')}
// ---------- drawing ----------
function tileWall(r,col,tw=60,th=30){gr(r.x,r.y,r.w,r.h,col);   // white bevelled tiles
 for(let y=r.y;y<r.y+r.h;y+=th)for(let x0=r.x+((y-r.y)/th%2?tw/2:0)-tw;x0<r.x+r.w;x0+=tw){gr(x0+2,y+2,tw-4,3,'rgba(255,255,255,.5)');gr(x0+2,y+th-5,tw-4,3,'rgba(0,0,0,.12)')}}
function drawTrack(t){
 if(t.ballast){gr(t.x,t.y,t.w,t.h,'#55524c');for(let i=0;i<t.w*t.h/1500;i++){const s=t.x+t.y+i;gr(t.x+rnd(s)*t.w,t.y+rnd(s+.3)*t.h,8,6,i%2?'#6e6a62':'#45423d')}}
 else{gr(t.x,t.y,t.w,t.h,'#34322f');gr(t.x,t.y+t.h/2-40,t.w,80,'#2a2826')}   // concrete slab track with a drain down the middle
 const cy=t.y+t.h/2;for(let x0=t.x;x0<t.x+t.w;x0+=t.ballast?75:90)gr(x0,cy-110,t.ballast?30:24,220,t.ballast?'#5a4636':'#5d5a55');
 for(const o of [-82,72])gr(t.x,cy+o,t.w,10,'#a8a8a8');                                   // rails, 5.5 ft apart
 const d=DIRS[t.line];gr(t.x,t.y+(t.dir==='n'?8:t.h-18),t.w,10,d.col);                        // the line's colour along the trackside
 for(let x0=t.x+300;x0<t.x+t.w-200;x0+=900){G.save();G.translate(x0,cy);gt(t.dir==='n'?'◄ NORTHBOUND':'SOUTHBOUND ►',0,10,30,'rgba(240,235,220,.25)');G.restore()}}
function platformEdge(p,side,style){const y0=side==='n'?p.y:p.y+p.h-46;   // the edge strip, and the words painted on it
 gr(p.x,y0,p.w,46,'#e8c020');for(let x0=p.x+10;x0<p.x+p.w;x0+=22)gd(x0,y0+23,4,'#b8960a');
 if(style!=='paris')for(let x0=p.x+300;x0<p.x+p.w-200;x0+=700){gt('MIND THE GAP',x0,(side==='n'?p.y+70:p.y+p.h-70)+12,34,'rgba(250,250,250,.85)')}}
function plaque(cx,cy,txt,w){gr(cx-w/2,cy-34,w,68,'#1c2f6a');G.strokeStyle='#f2f2f2';G.lineWidth=5;G.strokeRect(cx-w/2+8,cy-26,w-16,52);gt(txt,cx,cy+12,36,'#f2f2f2','center',w-30)}   // Paris enamel name plaque
function roundel(cx,cy,txt,col){G.beginPath();G.arc(cx,cy,70,0,7);G.strokeStyle=col;G.lineWidth=26;G.stroke();gr(cx-150,cy-24,300,48,'#1c2f6a');gt(txt,cx,cy+12,30,'#f2f2f2','center',280)}   // ring-and-bar sign
function dirSign(x0,y0,w,txt,col){gr(x0,y0,w,60,col);gt(txt,x0+w/2,y0+42,30,'#fff','center',w-20)}
function drawEscalators(e){const lw=(e.w-30)/3;gr(e.x,e.y,e.w,e.h,'#2a2a2a');
 for(let i=0;i<3;i++){const lx=e.x+30+i*lw;gr(lx,e.y,lw-30,e.h,'#8e9196');for(let y=e.y;y<e.y+e.h;y+=24)gr(lx,y,lw-30,6,'#6a6d72');gr(lx,e.y,lw-30,24,'#e8c020');gr(lx,e.y+e.h-24,lw-30,24,'#e8c020')}   // steel treads, yellow combplates
 for(let i=0;i<4;i++){const bx=e.x+i*lw;gr(bx,e.y,30,e.h,'#1d1d1f');gr(bx+8,e.y,14,e.h,'#3a3a3c')}                                // balustrades and handrails
 gr(e.x+e.w/2-160,e.y+e.h/2-26,320,52,'#c0392b');gt('OUT OF SERVICE',e.x+e.w/2,e.y+e.h/2+11,28,'#fff')}
function drawGatesLine(s){const g=s.gateLine;for(const q of s.solids.filter(q=>q.y===g.y&&q.h===60)){gr(q.x,q.y,q.w,q.h,'#5a5e64');gr(q.x,q.y,q.w,10,'#9aa0a8')}
 for(const [l,r] of g.gaps){gr(l-10,g.y+10,10,40,'#e8452c');gr(r,g.y+10,10,40,'#e8452c');gd(l-5,g.y+30,5,'#30d050');if(r-l>120)gt('♿',(l+r)/2,g.y+44,30,'#9fc8f0')}}
function drawOffice(o,txt){gr(o.x,o.y,o.w,o.h,'#4a4038');gr(o.x+o.w-30,o.y,30,o.h,'#9fc8d8');for(let y=o.y+40;y<o.y+o.h-60;y+=140)gr(o.x+o.w-26,y,22,70,'#2b3a52');
 G.save();G.translate(o.x+o.w/2-20,o.y+o.h/2);G.rotate(-Math.PI/2);gt(txt,0,12,30,'#ffd08a','center',o.h-40);G.restore()}
function drawMachines(m,txt){for(let y=m.y;y<m.y+m.h;y+=95){gr(m.x,y,m.w,85,'#2f3a4a');gr(m.x+14,y+14,60,50,'#0e0e0e');gt(txt,m.x+m.w/2+30,y+52,18,'#ff7050','center',m.w-90)}}
function drawSeatsParis(r){for(let x0=r.x;x0<r.x+r.w;x0+=64){gr(x0+4,r.y,56,r.h,['#d94a2a','#e8a020','#c0392b','#d98c2b'][Math.floor(x0/64)%4]);gr(x0+4,r.y,56,10,'rgba(255,255,255,.3)')}}   // individual coloured seats
function drawBench(b){gr(b.x,b.y,b.w,b.h,'#7a5a3a');for(let k=0;k<b.w;k+=36)gr(b.x+k,b.y,5,b.h,'#5a3a22');gr(b.x,b.y,8,b.h,'#2b2b2b');gr(b.x+b.w-8,b.y,8,b.h,'#2b2b2b')}
function drawBridge(b,col){gr(b.x-20,b.y,b.w+40,b.h,'rgba(0,0,0,.35)');gr(b.x,b.y,b.w,b.h,'#9a968c');for(let y=b.y;y<b.y+b.h;y+=60)gr(b.x,y,b.w,4,'rgba(0,0,0,.15)');
 gr(b.x,b.y,16,b.h,col);gr(b.x+b.w-16,b.y,16,b.h,col)}   // footbridge over the tracks, railings in the line's colour
function drawWesternInside(t){const s=STATIONS.metroW;   // Paris Métro
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 tileWall({x:0,y:0,w:s.w,h:80},'#efebe0');
 for(const [x0,txt] of [[500,'DHARAVI'],[1500,'DHARAVI'],[2400,'DHARAVI']])plaque(x0,40,txt,340);
 for(const x0 of [950,1950]){gr(x0-140,8,280,64,'#2b3a52');gr(x0-130,14,260,52,['#e8a020','#3a8a5a'][x0%2]);gt('AFFICHE',x0,50,20,'rgba(0,0,0,.4)')}   // poster frames
 for(const tr of s.tracks)drawTrack(tr);
 for(const p of s.platforms){gr(p.x,p.y,p.w,p.h,'#7d776c');for(let x0=p.x;x0<p.x+p.w;x0+=90)gr(x0,p.y,3,p.h,'rgba(0,0,0,.08)');   // Paris platform: dark bitumen, white edge tiles
  const ey=p.edge==='s'?p.y+p.h-40:p.y;gr(p.x,ey,p.w,40,'#f2f2ec');for(let x0=p.x;x0<p.x+p.w;x0+=40)gr(x0,ey,2,40,'rgba(0,0,0,.15)')}
 for(const r of s.seatsParis)drawSeatsParis(r);
 const b=s.bridges[0];gr(b.x-20,b.y,b.w+40,b.h,'rgba(0,0,0,.35)');gr(b.x,b.y,b.w,b.h,'#8f8a7e');for(let y=b.y;y<b.y+b.h;y+=50)gr(b.x,y,b.w,4,'rgba(0,0,0,.15)');
 for(const x0 of [b.x,b.x+b.w-18]){gr(x0,b.y,18,b.h,'#2f5a3f');for(let y=b.y;y<b.y+b.h;y+=40)gd(x0+9,y,8,'#3f7a52')}gt('PASSERELLE',b.x+b.w/2,b.y+290,26,'rgba(30,30,30,.6)');   // green iron railings
 tileWall({x:ST_WALL,y:1220,w:1210,h:300},'#efebe0');tileWall({x:1550,y:1220,w:1210,h:300},'#efebe0');
 plaque(640,1290,'DHARAVI',340);plaque(2160,1290,'DHARAVI',340);dirSign(300,1380,700,'◄ DIRECTION CHURCHGATE',DIRS.WESTERN.col);dirSign(1800,1380,700,'DIRECTION VIRAR ►',DIRS.WESTERN.col);
 tileWall({x:1250,y:1220,w:300,h:300},'#e8e3d6',40,20);gr(1260,1240,280,50,'#1c2f6a');gt('SORTIE ↓ EXIT',1400,1276,28,'#f2f2f2');   // the couloir
 gr(ST_WALL,1520,s.w-ST_WALL*2,s.h-1520-ST_WALL,'#cfc8b8');for(let x0=ST_WALL;x0<s.w;x0+=60)for(let y0=1520;y0<s.h;y0+=60){G.strokeStyle='rgba(0,0,0,.05)';G.lineWidth=2;G.strokeRect(x0,y0,60,60)}
 const g=s.gateLine;for(const q of s.solids.filter(q=>q.y===g.y&&q.h===60)){gr(q.x,q.y,q.w,q.h,'#8a8f94');gr(q.x,q.y,q.w,8,'#c0c4c8')}
 for(const [l,r] of g.gaps){for(const xx of [l-6,r-6])gr(xx,g.y-4,12,68,'#4a4e52');gl([[l,g.y+30],[l+(r-l)*.6,g.y+18]],'#c0c4c8',6)}   // tripod turnstile arms
 drawOffice(s.office,'GUICHET · TICKETS');drawMachines(s.machines,'HORS SERVICE');
 const ax=(s.exit.l+s.exit.r)/2;gl([[s.exit.l-20,s.h-40],[s.exit.l-20,s.h-260],[ax,s.h-320],[s.exit.r+20,s.h-260],[s.exit.r+20,s.h-40]],'#2f5a3f',22,'round');   // green art-nouveau arch
 gd(s.exit.l-20,s.h-270,18,'#e8862c');gd(s.exit.r+20,s.h-270,18,'#e8862c');gr(ax-150,s.h-300,300,56,'#2f5a3f');gt('MÉTRO',ax,s.h-258,38,'#f2e8c0');
 stationWalls(s)}
function drawCentralInside(t){const s=STATIONS.metroC;   // London deep tube
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 const tunnel=(y0,h,flip)=>{for(let i=0;i<h;i+=10){const f=flip?1-i/h:i/h;gr(0,y0+i,s.w,10,`rgb(${200+f*30},${192+f*30},${172+f*28})`)}};   // curved tiled tunnel wall, lighter as it comes towards you
 tunnel(0,140,false);gr(0,95,s.w,14,DIRS.CENTRAL.col);for(let x0=350;x0<s.w;x0+=800)roundel(x0,60,'DHARAVI',DIRS.CENTRAL.col);
 for(let x0=750;x0<s.w-300;x0+=800){gr(x0-120,14,240,70,'#f2f0e8');G.strokeStyle='#333';G.lineWidth=4;G.strokeRect(x0-120,14,240,70);gr(x0-110,22,220,54,['#c0392b','#2f6f8f','#e8a020'][x0%3])}   // poster frames
 for(const tr of s.tracks)drawTrack(tr);
 const p=s.platforms[0];gr(p.x,p.y,p.w,p.h,'#b9b3a6');gr(p.x,p.y+p.h/2-60,p.w,120,'rgba(0,0,0,.05)');platformEdge(p,'n','london');platformEdge(p,'s','london');
 for(const c of s.columns){gr(c.x+8,c.y+8,60,60,'rgba(0,0,0,.3)');gr(c.x,c.y,60,60,'#d8d2c0');gr(c.x,c.y,60,10,DIRS.CENTRAL.col)}
 for(const b of s.benches)drawBench(b);
 dirSign(260,700,480,'NORTHBOUND · KALYAN ↓',DIRS.CENTRAL.col);dirSign(2060,520,480,'SOUTHBOUND · CSMT ↑',DIRS.CENTRAL.col);
 tunnel(1180,500,true);for(let x0=350;x0<s.w;x0+=800)if(x0<1050||x0>1750)roundel(x0,1300,'DHARAVI',DIRS.CENTRAL.col);gr(0,1180,s.w,12,DIRS.CENTRAL.col);
 for(const e of s.escalators){drawEscalators(e);for(let y=e.y+60;y<e.y+e.h-60;y+=150)for(const bx of [e.x,e.x+e.w-30])gr(bx+4,y,22,90,'#f2f0e8')}   // adverts along the escalator shaft
 gr(ST_WALL,1680,s.w-ST_WALL*2,s.h-1680-ST_WALL,'#c9c3b4');for(let x0=ST_WALL;x0<s.w;x0+=150)for(let y0=1680;y0<s.h;y0+=150){G.strokeStyle='rgba(0,0,0,.06)';G.lineWidth=3;G.strokeRect(x0,y0,150,150)}
 drawGatesLine(s);drawOffice(s.office,'TICKET OFFICE');drawMachines(s.machines,'SWITCHED OFF');roundel(800,2150,'DHARAVI',DIRS.CENTRAL.col);
 stationWalls(s);gt('WAY OUT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#ffd030')}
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
function drawGovandiInside(t){const s=STATIONS.govandi;
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 gr(0,0,s.w,60,'#7a6a52');for(let x0=0;x0<s.w;x0+=80)gr(x0,0,40,60,'#8a7a62');   // boundary fence behind platform 2
 for(const tr of s.tracks)drawTrack(tr);
 for(const p of s.platforms){gr(p.x,p.y,p.w,p.h,'#8f8a80');for(let i=0;i<p.w*p.h/3000;i++){const q=p.x+p.y+i*1.7;gr(p.x+rnd(q)*p.w,p.y+rnd(q+.5)*p.h,8,5,i%3?'rgba(0,0,0,.12)':'rgba(110,52,20,.2)')}
  platformEdge(p,p.edge,'rail');
  const nx=p.x+120,ny=p.y+p.h/2;gr(nx-60,ny-60,120,120,'#1c2f6a');gt(String(p.num),nx,ny+30,90,'#fff');   // big platform number
  for(const bx of [700,2000]){gr(bx-180,ny-40,360,80,'#f2c518');G.strokeStyle='#111';G.lineWidth=5;G.strokeRect(bx-180,ny-40,360,80);gt('गोवंडी GOVANDI',bx,ny+14,34,'#111','center',340)}}
 for(const b of s.benches)drawBench(b);
 for(const l of s.lamps){gd(l.x,l.y,14,'#2b2b2b');gd(l.x,l.y,22,'rgba(255,230,150,.15)')}
 const ts=s.teaStall;gr(ts.x,ts.y,ts.w,ts.h,'#8a8a8a');for(let y=ts.y;y<ts.y+ts.h;y+=18)gr(ts.x,y,ts.w,6,'#6a6a6a');gr(ts.x,ts.y-36,ts.w,36,'#c0392b');gt('चाय · TEA',ts.x+ts.w/2,ts.y-10,24,'#f2ecd8');
 drawSubway(s);
 for(const q of s.solids.filter(q=>q.y===1300))gr(q.x,q.y,q.w,q.h,'#5d5952');
 gr(1350,1300,300,400,'#a8a296');dirSign(1360,1320,280,'↑ PLATFORMS 1 & 2',DIRS.HARBOUR.col);
 gr(ST_WALL,1600,s.w-ST_WALL*2,s.h-1600-ST_WALL,'#9c968a');for(let i=0;i<160;i++){const q=i*3.3;gr(ST_WALL+rnd(q)*(s.w-80),1620+rnd(q+.4)*600,10,6,'rgba(110,52,20,.22)')}
 drawGatesLine(s);drawOffice(s.office,'BOOKING OFFICE · तिकीट घर');drawMachines(s.machines,'ATVM · OFF');
 stationWalls(s);gt('WAY OUT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#ffd030')}
function stationWalls(s){gr(0,0,ST_WALL,s.h,'#5d5952');gr(s.w-ST_WALL,0,ST_WALL,s.h,'#5d5952');gr(0,s.h-ST_WALL,s.exit.l,ST_WALL,'#5d5952');gr(s.exit.r,s.h-ST_WALL,s.w-s.exit.r,ST_WALL,'#5d5952');gr(s.exit.l,s.h-ST_WALL,s.exit.r-s.exit.l,ST_WALL,'#8a8478')}
STATIONS.metroW.draw=drawWesternInside;STATIONS.metroC.draw=drawCentralInside;STATIONS.govandi.draw=drawGovandiInside;
function board(cx,cy,w,lines){gr(cx-w/2,cy-60,w,120,'#111');G.strokeStyle='#444';G.lineWidth=6;G.strokeRect(cx-w/2,cy-60,w,120);   // dot-matrix display
 lines.forEach(([txt,col],i)=>gt(txt,cx,cy-14+i*44,34,col,'center',w-30))}
function drawHanging(s){for(const [cx,cy,w,lines] of s.hanging){const under=Math.abs(P.x-cx)<w/2+30&&Math.abs(P.y-cy)<90;   // hung from the ceiling: see-through underneath
 G.save();G.globalAlpha=under?.3:1;gr(cx-w/2+20,cy+60,w-40,30,'rgba(0,0,0,.25)');board(cx,cy,w,lines);G.restore()}}
function drawStationPeople(s,t){
 for(const p of s.people)person(p.x,p.y,p.ang,{v:0,ph:0,shirt:p.shirt,hair:'#17110d',saree:p.saree},t,false);
 for(const w of s.walkers){const len=Math.hypot(w.b.x-w.a.x,w.b.y-w.a.y),d=(t*w.v)%(2*len),q=d<len?d/len:2-d/len;
  person(w.a.x+(w.b.x-w.a.x)*q,w.a.y+(w.b.y-w.a.y)*q,Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)+(d<len?0:Math.PI),{v:w.v,ph:0,shirt:w.shirt,hair:'#17110d'},t,true)}}
function stationScene(t){
 walk();followStation(false);const s=stationOf(),wt=(paused||performance.now())/1000;
 base('#1d1b18');x.save();x.translate(-camX,-camY);G=x;s.draw(wt);drawStationPeople(s,wt);x.restore();G=null;
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;if(s===STATIONS.govandi)subwayOverhead(s);drawHanging(s);x.restore();G=null;
 thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}

// ---------- the choice at Dharavi Metro's entrance: left for the Western Line, right for the Central Line ----------
function openLineChoice(){if(paused)return;pauseGame();page='lineChoice';held.clear();target=null}
function chooseLine(key){page='main';resumeGame();save.station=key;goThrough('station')}
function cancelLineChoice(){page='main';resumeGame();const o=stationOutside('metroW');P.x=o.x;P.y=o.y;dir=o.dir}
const lineButtons=()=>[[640-300,'metroW'],[640+300,'metroC']];
function lineKey(k){if(['arrowleft','a'].includes(k))chooseLine('metroW');else if(['arrowright','d'].includes(k))chooseLine('metroC');else if(['escape','p','q'].includes(k))cancelLineChoice()}
function lineTap(px,py){const b=lineButtons().find(([cx])=>Math.abs(px-cx)<260&&Math.abs(py-380)<140);if(b)chooseLine(b[1]);else cancelLineChoice()}
function lineChoiceScreen(){rect(0,0,W,H,'rgba(8,5,2,.75)');panel(640-600,150,1200,440);
 label('DHARAVI METRO',640,215,40,'#d8c98f');label('Which line?',640,252,20,'#e8dcc0');
 for(const [cx,key] of lineButtons()){const w=key==='metroW',col=w?DIRS.WESTERN.col:DIRS.CENTRAL.col;rect(cx-260,280,520,200,col);rect(cx-250,290,500,180,'rgba(0,0,0,.18)');
  label(w?'◄  WESTERN LINE':'CENTRAL LINE  ►',cx,360,34,'#fff');label(w?'Virar · Churchgate':'Kalyan · CSMT',cx,402,22,'#f2ecd8');label(w?'LEFT / A':'RIGHT / D',cx,448,18,'rgba(255,255,255,.8)')}
 label('ESC: STAY OUTSIDE',640,555,16,'#e8dcc0')}
