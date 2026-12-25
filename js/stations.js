// Inside the stations, each its own small area entered from the street (30 px per foot, like everything else).
// Every station is one building on Dharavi's Mumbai suburban layout: platforms, a subway under the tracks, fare gates
// and a booking hall. It has a track (and a numbered platform face) for each direction its lines actually run in:
// an interchange like Dharavi (Western and Central) has four, with an island platform between the lines; a station
// at the end of a line has only the track its trains turn round on. Trains: js/trains.js.
const ST_WALL=40;
const DIRS={WESTERN:{col:'#e8452c',n:'VIRAR',s:'CHURCHGATE'},CENTRAL:{col:'#2f7bff',n:'KALYAN',s:'CSMT'},HARBOUR:{col:'#2ea84a',n:'PANVEL',s:'CSMT'},NORTHERN:{col:'#19b5d6',n:'JARI MARI',s:'APPA HEIGHTS',nb:'EASTBOUND',sb:'WESTBOUND'},COASTAL:{col:'#f2b705',n:'DHOBI GHAT',s:'C.S.T.'}};
// which stations each line stops at, in its 'n' direction; trains only run between these (js/trains.js)
const RIDE_LINES={WESTERN:['slWorli','slDhobi','metro','mlJuhu','mlAppa'],CENTRAL:['slCST','slCrawford','slAntop','metro','mlAirport','mlFilmi'],HARBOUR:['slCST','slAntop','govandi','mlBehram','mlJari'],NORTHERN:['mlAppa','mlFilmi','mlJari'],COASTAL:['slCST','slMarine','slDhobi']};   // sl*: the south (js/south.js)
const PLAT_H=480,ISLE_H=860,TRK_H=290,SUB_D=2.95;   // how deep a platform is, one with a track on both sides, a track; metres down to the subway
const wellLevel=(w,y)=>{const a=w.up&&w.down?w.y+w.h/2:w.up?w.y+w.h-60:w.y+60,u=w.up?(a-60-y)/(a-60-w.y):0,d=w.down?(y-a-60)/(w.y+w.h-a-60):0;return Math.max(0,Math.min(1,Math.max(u,d)))};   // how far down the stairs this is: 0 on the platform (and the landing), 1 at the bottom
const stationLevel=(s,a,b)=>{const up=upLevel(s,a,b);if(up)return up;const q=s.bridges&&s.bridges[0];if(!q||a<q.x||a>q.x+q.w)return 0;for(const w of s.wells)if(b>=w.y&&b<=w.y+w.h)return -SUB_D*wellLevel(w,b);return b>q.y&&b<q.y+q.h?-SUB_D:0};
const UP_H=2.1,upLevel=(s,a,b)=>{const q=s.up;return q&&a>q.x-2&&a<q.x+q.w+2&&b<s.wallY+300&&b>q.y-60?UP_H*Math.max(0,Math.min(1,(s.wallY+300-b)/(s.wallY+250-q.y))):0};   // the stairs up to the street line: how high you are on them   // the height of the floor, in metres
function newStation(o){return{solids:[],tracks:[],platforms:[],faces:[],hanging:[],zones:[],areas:[],people:[],walkers:[],bridges:[],wells:[],escalators:[],...o}}
const STATIONS={
 metro:newStation({name:'DHARAVI METRO',hub:'DHARAVI',w:3000,exit:{l:1350,r:1650}}),
 govandi:newStation({name:'GOVANDI',hub:'GOVANDI',w:3000,exit:{l:1350,r:1650}})};
{const OLD={metro:'metro',metroW:'metro',metroC:'metro',mlAppaW:'mlAppa',mlAppaN:'mlAppa',mlFilmiC:'mlFilmi',mlFilmiN:'mlFilmi',mlJariH:'mlJari',mlJariN:'mlJari'};   // saves from when each line had its own building
 if(OLD[save.station])save.station=OLD[save.station];if(OLD[save.trainFrom])save.trainFrom=OLD[save.trainFrom]}
const stationOf=()=>STATIONS[save.station]||STATIONS.metro;
const solidsOutside=(s,full,keep)=>{   // everything in `full` is solid except the walkable rects in `keep` (cut in x only)
 let a=full.x;for(const k of [...keep].sort((p,q)=>p.x-q.x)){if(k.x>a)s.solids.push({x:a,y:full.y,w:k.x-a,h:full.h});a=Math.max(a,k.x+k.w)}
 if(a<full.x+full.w)s.solids.push({x:a,y:full.y,w:full.x+full.w-a,h:full.h})};
function addTrack(s,t){s.tracks.push(t);solidsOutside(s,t,s.bridges.filter(b=>b.y<=t.y&&b.y+b.h>=t.y+t.h))}
function addGates(s,y0,x0,x1,gaps){let a=ST_WALL;for(const [l,r] of gaps){s.solids.push({x:a,y:y0,w:l-a,h:60});a=r}s.solids.push({x:a,y:y0,w:s.w-ST_WALL-a,h:60});s.gateLine={y:y0,gaps}}
// ---------- a station: Dharavi's layout, with as many tracks and platforms as its lines need ----------
// From the top: for each line, a platform, its northbound track, its southbound track, a platform; a line that ends
// here only has the one track its trains use. Where two lines meet, the platform between them is an island serving
// both. Under all the tracks, a pedestrian subway; below the platforms, a wall with a passage, the fare gates and
// the booking hall. Every platform face (one per track) has a number, a board and a destination.
function buildStation(s,c){s.cfg=c;s.sign=c.sign;s.key=c.key;
 s.lines=Object.keys(RIDE_LINES).filter(L=>RIDE_LINES[L].includes(c.key));
 const items=[],last=()=>items[items.length-1];   // side: which side of the track its platform is on ('up' or 'down')
 for(const L of s.lines){const ks=RIDE_LINES[L],i=ks.indexOf(c.key),n=i<ks.length-1,so=i>0;
  if(n&&so){if(last()!=='P')items.push('P');items.push({line:L,dir:'n',side:'up'},{line:L,dir:'s',side:'down'},'P')}   // through: a platform each side of its two tracks
  else if(last()==='P')items.push({line:L,dir:n?'n':'s',side:'up'});                                            // the end of a line: one track, sharing the platform above it
  else items.push({line:L,dir:n?'n':'s',side:'down'},'P')}
 if(last()!=='P'){last().side='down';items.push('P')}   // the booking hall needs a platform at the bottom: use it
 let y=60;const placed=items.map((q,i)=>{const r=q==='P'?{x:ST_WALL,y,w:s.w-ST_WALL*2,h:i&&i<items.length-1?ISLE_H:PLAT_H}:{x:ST_WALL,y,w:s.w-ST_WALL*2,h:TRK_H,line:q.line,dir:q.dir,ballast:1};if(q!=='P')r.side=q.side;y+=r.h;return[q==='P',r]});
 const wallY=y,gatesY=wallY+400;s.h=wallY+1000;s.spawn={x:1500,y:s.h-140};s.wallY=wallY;s.gatesY=gatesY;
 const tr=placed.filter(q=>!q[0]).map(q=>q[1]);
 const fp=placed.findIndex(q=>q[0]),tu=tr.filter(t=>t.y>placed[fp][1].y);   // an outer track with no platform beyond it needs no subway
 if(tu.length)s.bridges.push({x:2300,y:tu[0].y,w:220,h:tu[tu.length-1].y+TRK_H-tu[0].y,subway:1});   // one subway under every track between platforms
 for(const t of tr)addTrack(s,t);
 placed.forEach(([isP,r],i)=>{if(!isP)return;r.above=placed[i-1]&&!placed[i-1][0]?placed[i-1][1]:null;r.below=placed[i+1]&&!placed[i+1][0]?placed[i+1][1]:null;s.platforms.push(r);
  if((r.above&&i-1>fp)||r.below){const w={x:2300,y:r.y,w:220,h:r.h,up:!!r.above&&i-1>fp,down:!!r.below},m=w.up&&w.down?r.y+r.h/2:w.up?r.y+r.h-60:r.y+60;s.wells.push(w);w.rails=[];   // the stairs, and a parapet down each side of them
   for(const [a,b] of [w.up&&[r.y,m-60],w.down&&[m+60,r.y+r.h]].filter(Boolean))for(const x0 of [w.x-14,w.x+w.w]){const q={x:x0,y:a,w:14,h:b-a};w.rails.push(q);s.solids.push(q)}}});
 tr.slice().reverse().forEach((t,i)=>{t.num=i+1;   // number the faces from the booking-hall end, as the platforms are numbered
  const p=t.side==='up'?s.platforms.find(q=>q.below===t):s.platforms.find(q=>q.above===t);t.plat=p;s.faces.push(t)});
 s.solids.push({x:0,y:0,w:s.w,h:60});
 const rl=typeof RL!=='undefined'&&RL.stops.find(t=>t.old===c.key);if(rl)s.up={x:2060,y:wallY+40,w:250,h:260,stop:rl};   // the street line (js/streetrail.js) stops outside: a second set of gates, and stairs up
 solidsOutside(s,{x:ST_WALL,y:wallY,w:s.w-ST_WALL*2,h:300},[{x:1350,w:300},...(rl?[{x:s.up.x,w:s.up.w}]:[])]);if(rl)s.solids.push({x:s.up.x,y:wallY,w:s.up.w,h:40},{x:1890,y:wallY+300,w:20,h:100});   // the wall between the platforms and the booking hall, with a passage
 addGates(s,gatesY,ST_WALL,s.w-ST_WALL,[[1260,1350],[1420,1510],[1580,1740],...(rl?[[2060,2150],[2220,2310]]:[])]);
 s.office={x:ST_WALL,y:gatesY+80,w:360,h:380};s.machines={x:s.w-ST_WALL-260,y:gatesY+100,w:260,h:340};s.solids.push(s.office,s.machines);
 s.benches=[];s.lamps=[];
 for(const p of s.platforms){const cy=p.y+p.h/2;
  for(const x0 of [250,1100,1500]){const r={x:x0,y:cy-30,w:220,h:60};s.benches.push(r);s.solids.push(r)}
  for(let x0=200;x0<2900;x0+=500){if(x0>2250&&x0<2560)continue;const l={x:x0,y:cy};s.lamps.push(l);s.solids.push({x:x0-14,y:cy-14,w:28,h:28})}}
 const bot=s.platforms[s.platforms.length-1];s.teaStall={x:2600,y:bot.y+bot.h/2-75,w:260,h:150};s.solids.push(s.teaStall);
 for(const t of s.faces){const p=t.plat,up=t.side==='up',by=up?t.y-60:t.y+t.h+60;
  t.hang=[1300,by,640,[[t.num+'  '+t.line+' LINE','#ffb020'],['','#ff4030']]];s.hanging.push(t.hang);
  t.zone=[{x:0,y:up?t.y-40:t.y+t.h,w:s.w,h:40},''];s.zones.push(t.zone);
  const two=p.above&&p.below&&p.above.plat===p&&p.below.plat===p,half=two?(up?{x:0,y:p.y+p.h/2,w:s.w,h:p.h/2}:{x:0,y:p.y,w:s.w,h:p.h/2}):{x:0,y:p.y,w:s.w,h:p.h};t.area=[half,'PLATFORM '+t.num];s.areas.push(t.area)}
 s.hallBoard=[1500,gatesY-60,760,[['TRAINS','#ffb020'],['','#40e070']]];s.hanging.push(s.hallBoard);
 s.zones.push([grow(s.office,90),'Booking clerk: "₹100 at the gates."'],[grow(s.machines,90),'The ATVM is working, for once.'],[grow(s.teaStall,80),'Shutters down. The chaiwala is out on the platforms, selling from a kettle.']);
 s.areas.push([{x:2300,y:tr[0].y,w:220,h:tr[tr.length-1].y+TRK_H-tr[0].y},'SUBWAY'],...(rl?[[{x:1900,y:wallY,w:s.w,h:400},'UP TO THE STREET LINE']]:[]),[{x:0,y:wallY,w:s.w,h:400},'TO PLATFORMS'],[{x:0,y:gatesY,w:s.w,h:s.h-gatesY},'BOOKING HALL']);
 for(const p of s.platforms){s.people.push({x:400+((p.y*7)%1800),y:p.y+p.h/2+70,ang:Math.PI/2,shirt:c.shirts[(p.y/10)%4|0],saree:p.y%3===0});
  s.walkers.push({a:{x:600,y:p.y+p.h/2-80},b:{x:2150,y:p.y+p.h/2-80},shirt:c.shirts[((p.y/10)+1)%4|0],v:35+(p.y%20)})}
 s.people.push({x:1500,y:gatesY+80,ang:Math.PI/2,shirt:'#3a4a6a'});s.walkers.push({a:{x:400,y:gatesY+300},b:{x:2500,y:gatesY+300},shirt:c.shirts[2],v:45});
 {let k=s.h*.01+s.w;const r=()=>rnd(k+=1.37),shirt=()=>SHIRTS[Math.floor(r()*SHIRTS.length)],free=(a,b)=>!s.solids.some(q=>a>q.x-34&&a<q.x+q.w+34&&b>q.y-34&&b<q.y+q.h+34);   // the crowd: waiting by the edge, on the benches, at the ticket windows
  for(const t of s.faces){const up=t.side==='up';for(let n=0;n<7;n++){const a=170+r()*2640,b=up?t.y-88-r()*110:t.y+t.h+88+r()*110;if(free(a,b)&&Math.abs(a-2410)>190)s.people.push({x:a,y:b,ang:(up?1:-1)*Math.PI/2+(r()-.5)*1.3,shirt:shirt(),saree:r()<.3,hair:r()<.15?'#8a8580':'#17110d'})}}
  for(const b of s.benches)for(let n=0;n<3;n++)for(const q of [-1,1])if(r()<.42)s.people.push({x:b.x+40+n*70,y:b.y+30+q*21,ang:q*Math.PI/2,shirt:shirt(),saree:r()<.35,hair:r()<.25?'#8a8580':'#17110d',sit:1});
  for(const [y0,n] of [[75,3],[215,2]])for(let i=0;i<n;i++)s.people.push({x:s.office.x+s.office.w+44+i*58,y:s.office.y+y0+(r()-.5)*14,ang:Math.PI,shirt:shirt(),saree:r()<.3});
  for(const i of [0,2])s.people.push({x:s.machines.x-46,y:s.machines.y+42+i*95,ang:0,shirt:shirt(),saree:r()<.3})}
 s.draw=()=>drawStation(s)}
// ---------- movement and doors ----------
function stationBlocked(a,b,r=R){const s=stationOf();if(s.isTrain)return cabBlocked(a,b,r);   // inside a train (js/trains.js)
 if(a<ST_WALL+r||a>s.w-ST_WALL-r||b<r)return true;
 if(b>s.h-ST_WALL-r&&!(a>s.exit.l+r&&a<s.exit.r-r))return true;   // the bottom wall, except the entrance
 if(b>s.h+40)return true;
 if(typeof doorGapAt==='function'&&doorGapAt(s,a,b,r))return false;   // the open door of a train at the platform
 return s.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followStation(snap){const s=stationOf();
 const tx=s.w<=W?(s.w-W)/2:Math.max(0,Math.min(s.w-W,P.x-W/2)),ty=s.h<=H?(s.h-H)/2:Math.max(0,Math.min(s.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function stationOutside(key){   // where you come out on the street
 if(key==='train'){const st=typeof rideState==='function'&&rideState();key=st?(st.docked?st.c.k:st.nx.k):save.trainFrom||'metro'}   // on a train: the stop it is at or heading for
 const st=STATIONS[key],d=st&&st.out?st.out:key==='govandi'?{x:GOV.stationDoor.x,y:GOV.stationDoor.y+260,dir:Math.PI/2}:{x:STATION_DOOR.x+120,y:STATION_DOOR.y,dir:0};   // just outside Dharavi Metro, clear of the pillar
 for(let r=0;r<600;r+=20)for(let g=0;g<6.28;g+=.4){const px=d.x+Math.cos(g)*r,py=d.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:d.dir}}return d}
function stationDoorCheck(){const s=stationOf();if(s.isTrain){cabCheck();return}if(gateCheck(s))return;if(boardCheck(s))return;
 if(s.up&&P.x>s.up.x&&P.x<s.up.x+s.up.w&&P.y<s.up.y+75){rlUpstairs(s);return}   // out on the street line's platform
 if(P.y>s.h-ST_WALL-R+6&&P.x>s.exit.l&&P.x<s.exit.r){goThrough('dharavi');return}
 const z=s.zones.find(([q])=>inside(P.x,P.y,q));if(z&&!thought)think(z[1],3200)}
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
const inSubway=s=>{const b=s.bridges[0];return!!b&&P.x>b.x-10&&P.x<b.x+b.w+10&&s.tracks.some(t=>P.y>t.y-30&&P.y<t.y+t.h+30)};   // under the tracks
function drawSubway(s){const b=s.bridges[0];if(!b)return;
 for(const w of s.wells){const n=Math.floor(w.h/25);   // the stairs down, on every platform the subway passes under
  for(let i=0;i<n;i++){const y=w.y+i*25,f=wellLevel(w,y+12);gr(w.x,y,w.w,25,`rgb(${120-f*70},${116-f*68},${108-f*64})`);gr(w.x,y,w.w,4,'rgba(0,0,0,.3)')}
  for(const q of w.rails)gr(q.x-3,q.y,q.w+6,q.h,'#3a3a3a');   // the parapets
  dirSign(w.x-60,w.y+w.h/2-30,w.w+120,'⇅ SUBWAY · ALL PLATFORMS','#1c2f6a')}
 if(inSubway(s)){   // down in the tunnel: tiled walls, tube lights, puddles
  gr(b.x-30,b.y-40,b.w+60,b.h+80,'#2a2a28');gr(b.x,b.y-40,b.w,b.h+80,'#7d7a72');
  tileWall({x:b.x-30,y:b.y-40,w:30,h:b.h+80},'#d8d4c8',30,30);tileWall({x:b.x+b.w,y:b.y-40,w:30,h:b.h+80},'#d8d4c8',30,30);
  for(let y=b.y;y<b.y+b.h;y+=140){gr(b.x+b.w/2-50,y,100,12,'#f8f4d0');gd(b.x+b.w/2,y+6,60,'rgba(255,250,200,.08)')}
  for(let y=b.y+180;y<b.y+b.h;y+=520)ge(b.x+60+(y%3)*40,y,38,22,0,'rgba(40,60,70,.5)');
  for(const t of s.tracks){gr(b.x+20,t.y+t.h/2-25,b.w-40,50,'#c0392b');gt('NO SPITTING · थुंकू नका',b.x+b.w/2,t.y+t.h/2+8,20,'#fff','center',b.w-50)}}
 else{G.save();G.setLineDash([24,18]);G.strokeStyle='rgba(240,230,200,.35)';G.lineWidth=6;G.strokeRect(b.x,b.y,b.w,b.h);G.restore()}}   // from above: just a hint of where it runs
function subwayOverhead(s){if(!inSubway(s))return;const b=s.bridges[0];   // the tracks over your head, see-through
 G.save();G.beginPath();G.rect(b.x-30,b.y,b.w+60,b.h);G.clip();G.globalAlpha=.3;for(const tr of s.tracks)drawTrack(tr);G.restore()}
function drawStation(s){const c=s.cfg;
 gr(-2000,-2000,s.w+4000,s.h+4000,'#1d1b18');
 gr(0,0,s.w,60,'#7a6a52');for(let x0=0;x0<s.w;x0+=80)gr(x0,0,40,60,'#8a7a62');   // boundary fence behind the top platform
 for(const tr of s.tracks)drawTrack(tr);
 for(const p of s.platforms){gr(p.x,p.y,p.w,p.h,'#8f8a80');for(let i=0;i<p.w*p.h/3000;i++){const q=p.x+p.y+i*1.7;gr(p.x+rnd(q)*p.w,p.y+rnd(q+.5)*p.h,8,5,i%3?'rgba(0,0,0,.12)':'rgba(110,52,20,.2)')}
  for(const [t,side] of [[p.above,'n'],[p.below,'s']]){if(!t)continue;if(t.plat===p)platformEdge(p,side,'rail');else{const fy=side==='n'?p.y:p.y+p.h-24;gr(p.x,fy,p.w,24,'#6a665e');for(let x0=p.x;x0<p.x+p.w;x0+=60)gr(x0,fy-6,8,36,'#3a3a38')}}   // no trains stop on this side: a fence
  const cy=p.y+p.h/2;for(const bx of [700,2000]){gr(bx-180,cy-40,360,80,'#f2c518');G.strokeStyle='#111';G.lineWidth=5;G.strokeRect(bx-180,cy-40,360,80);gt(c.sign,bx,cy+14,34,'#111','center',340)}}
 for(const t of s.faces){const p=t.plat,up=t.side==='up',ny=up?p.y+p.h-85:p.y+85,col=DIRS[t.line].col;   // the platform number, in the line's colour, by its edge
  gr(60,ny-50,110,100,'#1c2f6a');gr(60,up?ny+42:ny-50,110,8,col);gt(String(t.num),115,ny+28,80,'#fff')}
 for(const b of s.benches)drawBench(b);
 for(const l of s.lamps){gd(l.x,l.y,14,'#2b2b2b');gd(l.x,l.y,22,'rgba(255,230,150,.15)')}
 const ts=s.teaStall;gr(ts.x,ts.y,ts.w,ts.h,'#8a8a8a');for(let y=ts.y;y<ts.y+ts.h;y+=18)gr(ts.x,y,ts.w,6,'#6a6a6a');gr(ts.x,ts.y-36,ts.w,36,'#c0392b');gt('चाय · TEA',ts.x+ts.w/2,ts.y-10,24,'#f2ecd8');
 drawSubway(s);
 for(const q of s.solids.filter(q=>q.y===s.wallY))gr(q.x,q.y,q.w,q.h,'#5d5952');
 gr(1350,s.wallY,300,400,'#a8a296');dirSign(1360,s.wallY+20,280,'↑ PLATFORMS '+(s.faces.length>2?'1–'+s.faces.length:'1 & 2'),'#1c2f6a');
 gr(ST_WALL,s.wallY+300,s.w-ST_WALL*2,s.h-s.wallY-300-ST_WALL,'#9c968a');for(let i=0;i<160;i++){const q=i*3.3;gr(ST_WALL+rnd(q)*(s.w-80),s.wallY+320+rnd(q+.4)*600,10,6,'rgba(110,52,20,.22)')}
 if(s.up)drawUp(s);drawGatesLine(s);drawOffice(s.office,'BOOKING OFFICE · तिकीट घर');drawMachines(s.machines,'ATVM');
 stationWalls(s);gt('WAY OUT ↓',(s.exit.l+s.exit.r)/2,s.h-80,34,'#ffd030')}
function drawUp(s){const u=s.up,c=u.stop.L.col;gr(u.x,s.wallY+40,u.w,260,'#a8a296');for(let i=0;i<13;i++){const v=150+i*8;gr(u.x,s.wallY+280-i*20,u.w,20,`rgb(${v},${v-4},${v-14})`);gr(u.x,s.wallY+298-i*20,u.w,3,'rgba(0,0,0,.35)')}   // the stairs up into the daylight
 for(const o of [0,u.w-10])gr(u.x+o,s.wallY+40,10,260,'#6a6e72');gr(1890,s.wallY+300,20,100,'#5a5e64');dirSign(u.x-70,s.wallY-10,u.w+140,'STREET LINE ↑',c);gt(u.stop.L.id+' LINE · '+u.stop.L.stops.map(q=>q.name).filter(n=>n!==u.stop.name).join(' · '),u.x+u.w/2,s.wallY+338,20,'#3a342a','center',620)}
function stationWalls(s){gr(0,0,ST_WALL,s.h,'#5d5952');gr(s.w-ST_WALL,0,ST_WALL,s.h,'#5d5952');gr(0,s.h-ST_WALL,s.exit.l,ST_WALL,'#5d5952');gr(s.exit.r,s.h-ST_WALL,s.w-s.exit.r,ST_WALL,'#5d5952');gr(s.exit.l,s.h-ST_WALL,s.exit.r-s.exit.l,ST_WALL,'#8a8478')}
// built once the drawing helpers above exist; the mainland's at the bottom of this file
buildStation(STATIONS.govandi,{key:'govandi',evade:{zone:.09,speed:1.9},sign:'गोवंडी GOVANDI',shirts:['#d98c2b','#6a4c93','#2f6f8f','#e8d6a8']});
buildStation(STATIONS.metro,{key:'metro',evade:{zone:.24,speed:1},sign:'धारावी DHARAVI',shirts:['#2f6f8f','#c0392b','#7a8a5a','#6a4c93']});
function board(cx,cy,w,lines){gr(cx-w/2,cy-60,w,120,'#111');G.strokeStyle='#444';G.lineWidth=6;G.strokeRect(cx-w/2,cy-60,w,120);   // dot-matrix display
 lines.forEach(([txt,col],i)=>gt(txt,cx,cy-14+i*44,34,col,'center',w-30))}
function drawHanging(s){for(const [cx,cy,w,lines] of s.hanging){const under=Math.abs(P.x-cx)<w/2+30&&Math.abs(P.y-cy)<90;   // hung from the ceiling: see-through underneath
 G.save();G.globalAlpha=under?.3:1;gr(cx-w/2+20,cy+60,w-40,30,'rgba(0,0,0,.25)');board(cx,cy,w,lines);G.restore()}}
function drawStationPeople(s,t){
 for(const p of s.people)if(!p.mode)person(p.x,p.y,p.ang,{v:0,ph:0,shirt:p.shirt,hair:p.hair||'#17110d',saree:p.saree},t,false);
 for(const w of s.walkers){if(w.mode)continue;const len=Math.hypot(w.b.x-w.a.x,w.b.y-w.a.y),d=(t*w.v)%(2*len),q=d<len?d/len:2-d/len;
  person(w.a.x+(w.b.x-w.a.x)*q,w.a.y+(w.b.y-w.a.y)*q,Math.atan2(w.b.y-w.a.y,w.b.x-w.a.x)+(d<len?0:Math.PI),{v:w.v,ph:0,shirt:w.shirt,hair:'#17110d'},t,true)}}
function stationScene(t){
 walk();combatTick();followStation(false);const s=stationOf(),wt=(paused||performance.now())/1000;
 base('#1d1b18');x.save();x.translate(-camX,-camY);G=x;s.draw(wt);drawStationPeople(s,wt);drawMob(wt);x.restore();G=null;
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;if(s.wells)subwayOverhead(s);if(s.over)s.over(wt);drawHanging(s);x.restore();G=null;
 thoughtBubble();statusBox();if(s.isTrain)trainHud();fxHud();staminaBar();pickupCard();combatHud();joyDraw();cheatsDraw();buntyLeashHud();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}

// ---------- the fare gates: ₹100 to go through towards the platforms, or jump them (a timing skill check) ----------
// Coming out is free. Jumping is easy in Dharavi (nobody's watching) and hard in Govandi (the RPF is).
const FARE=100,FINE=250;
if(!Number.isFinite(save.money))save.money=500;   // everyone starts with a little cash
let gatePrevY=null,fare=null;                    // fare: {s, x, y, t0, zone (centre), caught}
function gateCheck(s){const g=s.gateLine,py=gatePrevY;gatePrevY=P.y;if(py===null||!g)return false;
 const below=g.y+60+R;   // the player's centre is this far down when touching the gates from the hall side
 if(!(py>=below&&P.y<below))return false;                 // only when moving up into the gates from the hall
 if(!g.gaps.some(([l,r])=>P.x>l&&P.x<r))return false;
 P.y=below+2;gatePrevY=P.y;if(!freeRoam()){if(!thought)think('The gates are chained shut. "ALL SERVICES SUSPENDED." No trains for me yet.',3200);return true}
 openFare(s);return true}
function openFare(s){if(paused)return;pauseGame();page='fare';fare={s,x:P.x,stage:'choose'}}
function gateBack(d){if(fare.s.back)fare.s.back(d);else P.y+=d;gatePrevY=P.y}   // (the gates of a street line stop see to it themselves: js/streetrail.js)
function throughGates(){if(fare.s.through){fare.s.through();return}const g=fare.s.gateLine;P.y=g.y-R-4;gatePrevY=P.y}
function endFare(msg,ms){page='main';resumeGame();fare=null;if(msg)think(msg,ms||3000)}
function payFare(){if(save.money<FARE){fare.said="I don't have ₹100.";fare.saidAt=performance.now();return}
 save.money-=FARE;writeSave();throughGates();endFare(`Paid ₹${FARE}. The gate beeps open.`)}
function startEvade(){if(fare.s.banUntil>performance.now()){fare.said='The guard is watching me now.';fare.saidAt=performance.now();return}
 fare.stage='evade';fare.t0=performance.now();const z=fare.s.cfg.evade.zone;fare.zone=z/2+Math.random()*(1-z)}
const evadePos=()=>{const q=((performance.now()-fare.t0)/1000*fare.s.cfg.evade.speed)%2;return q<1?q:2-q};   // the marker sweeps back and forth
function jump(){const z=fare.s.cfg.evade.zone,hit=Math.abs(evadePos()-fare.zone)<=z/2;
 if(hit){throughGates();endFare('Over the gate. Nobody saw.');return}
 const fine=Math.min(FINE,save.money);save.money-=fine;fare.s.banUntil=performance.now()+20000;writeSave();gateBack(60);
 endFare(fine?`Caught! "Ticket nahi? Fine, ₹${FINE}." Lost ₹${fine}.`:'Caught! "Ticket nahi?" They threw me back.',3600)}
function fareKey(k){
 if(fare.stage==='evade'){if([' ','enter','e','f'].includes(k))jump();return}
 if(['arrowleft','a','e','enter'].includes(k))payFare();else if(['arrowright','d','f'].includes(k))startEvade();else if(['escape','p','q'].includes(k)){gateBack(40);endFare()}}
function fareTap(px,py){if(fare.stage==='evade'){jump();return}
 if(Math.abs(py-380)<110&&Math.abs(px-(640-250))<220)payFare();else if(Math.abs(py-380)<110&&Math.abs(px-(640+250))<220)startEvade();else{gateBack(40);endFare()}}
function fareScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-560,170,1120,400);
 if(fare.stage==='evade'){const z=fare.s.cfg.evade.zone,bx=240,bw=800,by=360;
  label('JUMP THE GATE',640,235,40,'#d8c98f');label(`${byTouch()?'Tap':'Press '+(usingPad?'✕':'SPACE (or tap)')} when the marker is in the green`,640,272,20,'#e8dcc0');
  rect(bx,by-30,bw,60,'#3a2c18');rect(bx+(fare.zone-z/2)*bw,by-30,z*bw,60,'#3fae5a');
  const mx=bx+evadePos()*bw;rect(mx-5,by-46,10,92,'#fff4d6');return}
 label('FARE GATES',640,235,40,'#d8c98f');if(!phoneOn())label(`You have ₹${save.money}`,640,272,20,'#e8dcc0');
 for(const [cx,t1,t2,col] of [[640-250,`◄  PAY ₹${FARE}`,'LEFT / E','#2f6f8f'],[640+250,'JUMP THE GATE  ►','RIGHT / F','#c0392b']]){rect(cx-220,300,440,160,col);rect(cx-210,310,420,140,'rgba(0,0,0,.18)');label(t1,cx,380,30,'#fff');label(keyOrTap(t2,''),cx,425,18,'rgba(255,255,255,.8)')}
 if(fare.said&&performance.now()-fare.saidAt<2500)label(fare.said,640,500,20,'#ff9a7a');else label(keyOrTap('ESC: GO BACK','✕: GO BACK'),640,535,16,'#e8dcc0')}
mainlandStationAreas();   // the mainland's stations (js/mainland.js), built now that the helpers above exist
