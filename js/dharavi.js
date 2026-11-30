// Dharavi: the huge slum outside the player's house (area 12 on the city map).
// The world is built once at load from a fixed seed, so every player gets the same Dharavi.
// Static things (ground, roads, houses, landmarks) are painted into cached 512x512 tiles;
// moving things (people, traffic, trains, smoke) are drawn every frame on top.

// ---------- where the player is ----------
const WORLD={w:4800,h:3600},TILE=512,CELL=200;
let area='house',camX=0,camY=0;              // area is 'house' or 'dharavi'
const room=()=>area==='dharavi'?{x:-camX,y:-camY}:HOUSE;   // top-left corner of the current area on screen
const DOOR={l:540,r:650};                    // the front door gap in the house's bottom wall (house coordinates)
const BOUNDS={l:120,r:4400,t:90,b:3510};     // railway to the west, Mithi River to the north, Govandi wall to the east
// ---------- the layout, following the city map ----------
const HOME={x:2960,y:1500,w:340,h:180},HOME_DOOR={l:3080,r:3180},OUTSIDE={x:3130,y:1735};   // the START star
const ROADS=[
 {x:120,y:90,w:4310,h:130,name:'DHARAVI MAIN ROAD'},
 {x:120,y:3380,w:4310,h:130,name:'SION–MAHIM LINK ROAD'},
 {x:120,y:90,w:200,h:3420,name:'MAHIM ROAD',v:1},
 {x:320,y:1790,w:4080,h:110,name:'90 FEET ROAD'},
 {x:2300,y:220,w:100,h:3160,name:'60 FEET ROAD',v:1}];
const NALA={x:320,y:620,w:4080,h:70},BRIDGES=[[860,940],[1660,1740],[2300,2400],[3060,3140],[3880,3960]];
const RED_X=220,BLUE=[[640,-200],[640,1430],[4420,3620]];   // Western Line along Mahim Road, Central Line cutting through
const STATION={x:340,y:1320,w:420,h:250},STATION_DOOR={x:800,y:1445};
const TEMPLE={x:2620,y:960,w:170,h:170},MOSQUE={x:1720,y:2860,w:230,h:200};
const MAIDAN={x:1300,y:860,w:760,h:560},POTTERY={x:3250,y:2380,w:820,h:500},RECYCLE={x:900,y:2200,w:700,h:480};
const TOILET={x:3850,y:900,w:220,h:120},TANK={x:4130,y:905,w:110,h:110};
const PLACES=[[POTTERY,'KUMBHARWADA'],[RECYCLE,'13TH COMPOUND'],[MAIDAN,'DHARAVI MAIDAN'],[{x:STATION.x,y:STATION.y,w:STATION.w+160,h:STATION.h},'DHARAVI METRO'],
 [{x:TEMPLE.x-70,y:TEMPLE.y-70,w:310,h:310},'GANESH MANDIR'],[{x:MOSQUE.x-70,y:MOSQUE.y-70,w:370,h:340},'MASJID'],...ROADS.map(r=>[r,r.name])];
// ---------- seeded random numbers ----------
function prng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand=prng(12);
const hit=(a,b,m=0)=>a.x<b.x+b.w+m&&a.x+a.w>b.x-m&&a.y<b.y+b.h+m&&a.y+a.h>b.y-m;
const inside=(px,py,r,m=0)=>px>r.x-m&&px<r.x+r.w+m&&py>r.y-m&&py<r.y+r.h+m;
function along(path,d){        // point and heading at distance d along a polyline
 for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,e]=path[i],len=Math.hypot(c-a,e-b);
  if(d<=len||i===path.length-1){const q=d/len;return{x:a+(c-a)*q,y:b+(e-b)*q,ang:Math.atan2(e-b,c-a)}}d-=len}}
const pathLen=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);
const BLUE_LEN=pathLen(BLUE);
const nearBlue=(r,m)=>{for(let d=0;d<BLUE_LEN;d+=20){const p=along(BLUE,d);if(inside(p.x,p.y,r,m))return true}return false};
// ---------- everything in the world ----------
const OBJECTS=[],SOLIDS=[],HOUSES=[],LANES=[];
function add(o){OBJECTS.push(o);return o}
function solid(x0,y0,w,h){SOLIDS.push({x:x0,y:y0,w,h})}
// ground layers
for(const r of ROADS)add({...r,layer:1,draw:()=>drawRoad(r)});
add({x:0,y:0,w:WORLD.w,h:BOUNDS.t,layer:0,draw:drawRiver});
add({x:0,y:0,w:BOUNDS.l,h:WORLD.h,layer:0,draw:drawRailway});
add({x:BOUNDS.r,y:0,w:WORLD.w-BOUNDS.r,h:WORLD.h,layer:4,draw:drawGovandi});
add({x:0,y:BOUNDS.b,w:WORLD.w,h:WORLD.h-BOUNDS.b,layer:4,draw:drawSouthEdge});
add({...NALA,layer:2,draw:drawNala});
{let a=NALA.x;for(const [l,r] of BRIDGES){if(l>a)solid(a,NALA.y,l-a,NALA.h);a=r}solid(a,NALA.y,NALA.x+NALA.w-a,NALA.h)}
add({...MAIDAN,layer:1,draw:drawMaidan});
add({...POTTERY,layer:1,draw:drawPotteryGround});
add({...RECYCLE,layer:1,draw:drawRecycleGround});
// landmarks (solid buildings)
add({...STATION,layer:5,draw:drawStation});solid(STATION.x,STATION.y,STATION.w,STATION.h);
add({x:TEMPLE.x-60,y:TEMPLE.y-60,w:TEMPLE.w+120,h:TEMPLE.h+120,layer:1,draw:drawTemple});solid(TEMPLE.x,TEMPLE.y,TEMPLE.w,TEMPLE.h);
add({x:MOSQUE.x-60,y:MOSQUE.y-60,w:MOSQUE.w+120,h:MOSQUE.h+120,layer:1,draw:drawMosque});solid(MOSQUE.x,MOSQUE.y,MOSQUE.w,MOSQUE.h);
add({...TOILET,h:TOILET.h+20,layer:5,draw:drawToilet});solid(TOILET.x,TOILET.y,TOILET.w,TOILET.h);
add({...TANK,layer:5,draw:drawTank});solid(TANK.x,TANK.y,TANK.w,TANK.h);
add({...HOME,h:HOME.h+30,layer:5,draw:drawHome});solid(HOME.x,HOME.y,HOME.w,HOME.h);
// pottery kilns and recycling heaps
const KILNS=[];for(let i=0;i<6;i++){const k={x:POTTERY.x+110+(i%3)*270,y:POTTERY.y+130+Math.floor(i/3)*250,r:46};KILNS.push(k);solid(k.x-40,k.y-40,80,80)}
for(let i=0;i<7;i++){const h={x:RECYCLE.x+70+(i%4)*165+rand()*30,y:RECYCLE.y+80+Math.floor(i/4)*220+rand()*40,w:110+rand()*30,h:80+rand()*30,seed:i};
 add({...h,layer:5,draw:()=>drawHeap(h)});solid(h.x+8,h.y+8,h.w-16,h.h-16)}
// metro pillars
for(let y=300;y<WORLD.h;y+=320)if(!inside(RED_X,y,STATION,30)){add({x:RED_X-16,y:y-16,w:32,h:32,layer:5,draw:()=>drawPillar(RED_X,y)});solid(RED_X-14,y-14,28,28)}
for(let d=420;d<BLUE_LEN;d+=300){const p=along(BLUE,d);
 if(p.x>BOUNDS.r-30||ROADS.some(r=>inside(p.x,p.y,r,30))||inside(p.x,p.y,STATION,30)||inside(p.x,p.y,NALA,30))continue;
 add({x:p.x-16,y:p.y-16,w:32,h:32,layer:5,draw:()=>drawPillar(p.x,p.y)});solid(p.x-14,p.y-14,28,28)}
add({x:0,y:0,w:WORLD.w,h:WORLD.h,layer:3,draw:drawMetroShadows});
// ---------- the houses: rows of shanties split by narrow lanes and alleys ----------
const SHOP_WORDS=['चाय','किराना','मोबाइल','TAILOR','LEATHER','वड़ा पाव','PAPAD','दवाई','SCRAP','पान','PLASTIC','BAKERY','JUICE','ZARI WORK','KIRANA','SALOON'];
function keepOut(r){
 if(r.x<330||r.x+r.w>BOUNDS.r-10)return true;
 if(ROADS.some(q=>hit(r,q,14)))return true;
 if(r.y<NALA.y+NALA.h+26&&r.y+r.h>NALA.y-26)return true;
 if(hit(r,STATION,70)||hit(r,TEMPLE,64)||hit(r,MOSQUE,64)||hit(r,TOILET,56)||hit(r,TANK,56))return true;
 if(hit(r,{x:HOME.x,y:HOME.y,w:HOME.w,h:HOME.h+30},54)||hit(r,MAIDAN,14)||hit(r,POTTERY,14)||hit(r,RECYCLE,14))return true;
 return nearBlue(r,72)}
function fit(h){               // trim a house so it stops short of roads, the nala and open grounds instead of dropping it
 const blocks=[...ROADS.map(q=>[q,14]),[{x:0,y:NALA.y,w:WORLD.w,h:NALA.h},26],[MAIDAN,14],[POTTERY,14],[RECYCLE,14],
  [{x:HOME.x,y:HOME.y,w:HOME.w,h:HOME.h+30},54],[STATION,70],[TEMPLE,64],[MOSQUE,64],[TOILET,56],[TANK,56]];
 for(let n=0;n<4;n++){const b=blocks.find(([q,m])=>hit(h,q,m));if(!b)break;const [q,m]=b;
  if(q.v||q.h>q.w&&q!==NALA){if(h.x+h.w/2<q.x+q.w/2)h.w=q.x-m-h.x;else{const r=h.x+h.w;h.x=q.x+q.w+m;h.w=r-h.x}}
  else if(h.y+h.h/2<q.y+q.h/2)h.h=q.y-m-h.y;else{const bot=h.y+h.h;h.y=q.y+q.h+m;h.h=bot-h.y}
  if(h.w<46||h.h<46)return false}
 return !keepOut(h)}
for(let y=240;y<BOUNDS.b-150;){
 const rowH=140+rand()*70;let alley=2+Math.floor(rand()*4);
 for(let x0=330+rand()*30;x0<BOUNDS.r-40;){
  if(alley--<=0){x0+=52+rand()*10;alley=2+Math.floor(rand()*5);continue}
  const w=70+rand()*90,top=y+rand()*10,bot=y+rowH-rand()*10,mid=top+(bot-top)*(.42+rand()*.16);
  const parts=rand()<.8?[[x0,top,w,mid-top,'up'],[x0,mid,w,bot-mid,'down']]:[[x0,top,w,bot-top,'down']];   // most rows are two houses back to back
  if(parts.length===2&&w>110&&rand()<.5){const cut=w*(.4+rand()*.2);parts.splice(0,1,[x0,top,cut,mid-top,'up'],[x0+cut,top,w-cut,mid-top,'up'])}
  for(const [a,b,ww,hh,face] of parts){const h={x:a,y:b,w:ww,h:hh,face,seed:Math.floor(rand()*1e6),two:rand()>.72};
   if(fit(h)){HOUSES.push(h);add({...h,x:h.x-18,y:h.y-18,w:h.w+36,h:h.h+40,layer:5,draw:()=>drawHouse(h)});solid(h.x,h.y,h.w,h.h)}}
  x0+=w}
 const gap=52+rand()*10;LANES.push(y+rowH+gap/2);y+=rowH+gap}
// shops: houses facing a road get an awning and a sign
for(const h of HOUSES)for(const r of ROADS){
 if(!r.v&&h.x+h.w>r.x&&h.x<r.x+r.w){if(r.y-(h.y+h.h)>=0&&r.y-(h.y+h.h)<44)h.shop='down';else if(h.y-(r.y+r.h)>=0&&h.y-(r.y+r.h)<44)h.shop='up'}
 if(r.v&&h.y+h.h>r.y&&h.y<r.y+r.h){if(r.x-(h.x+h.w)>=0&&r.x-(h.x+h.w)<44)h.shop='right';else if(h.x-(r.x+r.w)>=0&&h.x-(r.x+r.w)<44)h.shop='left'}
 if(h.shop&&!h.word)h.word=SHOP_WORDS[h.seed%SHOP_WORDS.length]}
// ---------- quick collision lookup ----------
const GRID=new Map();
for(const s of SOLIDS)for(let i=Math.floor(s.x/CELL);i<=Math.floor((s.x+s.w)/CELL);i++)for(let j=Math.floor(s.y/CELL);j<=Math.floor((s.y+s.h)/CELL);j++){
 const k=i+','+j;if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(s)}
function worldBlocked(a,b,r=R){
 if(a<BOUNDS.l+r||a>BOUNDS.r-r||b<BOUNDS.t+r||b>BOUNDS.b-r)return true;
 for(let i=Math.floor((a-r)/CELL);i<=Math.floor((a+r)/CELL);i++)for(let j=Math.floor((b-r)/CELL);j<=Math.floor((b+r)/CELL);j++)
  for(const s of GRID.get(i+','+j)||[])if(Math.hypot(a-Math.max(s.x,Math.min(a,s.x+s.w)),b-Math.max(s.y,Math.min(b,s.y+s.h)))<r)return true;
 return false}
// ---------- decorations: washing lines, drums, animals ----------
const COWS=[];
for(const ly of LANES){
 for(let n=0;n<10;n++){const lx=400+rand()*3900;
  if(worldBlocked(lx,ly,24)||worldBlocked(lx,ly-36,4)===false||worldBlocked(lx,ly+36,4)===false)continue;   // only across a real narrow lane
  const d={x:lx-4,y:ly-40,w:30,h:80,seed:Math.floor(rand()*1e6),ly};add({...d,layer:6,draw:()=>drawLine(d)})}
 for(let n=0;n<14;n++){const lx=400+rand()*3900,up=rand()>.5,ly2=ly+(up?-22:22);
  if(!worldBlocked(lx,ly,24)&&worldBlocked(lx,ly2+(up?-16:16),3)){const d={x:lx-16,y:ly2-16,w:32,h:32,kind:Math.floor(rand()*4),seed:n};add({...d,layer:6,draw:()=>drawProp(d)})}}}
for(let tries=0;COWS.length<14&&tries<4000;tries++){
 const cx=400+rand()*3900,cy=260+rand()*3100;
 if(worldBlocked(cx,cy,95)||ROADS.some(r=>inside(cx,cy,r,10)))continue;
 const c={x:cx-60,y:cy-35,w:120,h:70,seed:tries};COWS.push(c);add({...c,layer:6,draw:()=>drawCow(c)});solid(cx-44,cy-22,88,44)}
// rebuild the grid entries for the cows (added after the grid was made)
for(const s of SOLIDS.slice(-COWS.length))for(let i=Math.floor(s.x/CELL);i<=Math.floor((s.x+s.w)/CELL);i++)for(let j=Math.floor(s.y/CELL);j<=Math.floor((s.y+s.h)/CELL);j++){
 const k=i+','+j;if(!GRID.has(k))GRID.set(k,[]);GRID.get(k).push(s)}
add({x:0,y:0,w:WORLD.w,h:WORLD.h,layer:8,draw:drawSigns});
// ---------- spatial index for painting tiles ----------
OBJECTS.forEach((o,i)=>o.i=i);
const TILE_OBJ=new Map();
for(const o of OBJECTS)for(let i=Math.max(0,Math.floor(o.x/TILE));i<=Math.floor((o.x+o.w)/TILE);i++)for(let j=Math.max(0,Math.floor(o.y/TILE));j<=Math.floor((o.y+o.h)/TILE);j++){
 const k=i+','+j;if(!TILE_OBJ.has(k))TILE_OBJ.set(k,[]);TILE_OBJ.get(k).push(o)}
for(const list of TILE_OBJ.values())list.sort((a,b)=>a.layer-b.layer||a.y+a.h-(b.y+b.h)||a.i-b.i);
// ---------- people walking the lanes, and traffic on the roads ----------
const PEOPLE=[];
const SHIRTS=['#c0392b','#e8d6a8','#2f6f8f','#d98c2b','#6a4c93','#3a7d44','#f2f2e6','#8a2f5a','#d4b106','#4a6fa5'];
for(const ly of LANES)for(let n=0;n<8;n++){
 const lx=400+rand()*3900;if(worldBlocked(lx,ly,13))continue;
 let a=lx,b=lx;while(a>lx-420&&!worldBlocked(a-10,ly,13))a-=10;while(b<lx+420&&!worldBlocked(b+10,ly,13))b+=10;
 if(b-a>140)PEOPLE.push({x0:a,x1:b,y:ly+(rand()-.5)*14,v:28+rand()*30,ph:rand()*1000,shirt:SHIRTS[Math.floor(rand()*SHIRTS.length)],
  saree:rand()>.6,hair:rand()>.85?'#9a9a9a':'#17110d',kid:rand()>.85})}
for(const r of ROADS)for(let n=0;n<(r.v?6:10);n++){   // people on the pavements
 const side=rand()>.5,len=r.v?r.h:r.w,span=200+rand()*500,s0=rand()*(len-span);
 PEOPLE.push({road:r,side,s0,span,v:30+rand()*25,ph:rand()*1000,shirt:SHIRTS[Math.floor(rand()*SHIRTS.length)],saree:rand()>.6,hair:'#17110d'})}
const CARS=[];
const KINDS=[{k:'auto',l:64,w:38,v:150},{k:'auto',l:64,w:38,v:150},{k:'taxi',l:88,w:42,v:190},{k:'bike',l:40,w:16,v:210},{k:'bus',l:200,w:56,v:120},{k:'truck',l:150,w:54,v:110},{k:'car',l:86,w:42,v:180}];
for(const r of ROADS){const len=r.v?r.h:r.w,lanes=r.h<120&&!r.v?[[.3,-1],[.7,1]]:r.w<120&&r.v?[[.3,1],[.7,-1]]:[[.22,r.v?1:-1],[.78,r.v?-1:1]];
 for(const [off,dir] of lanes)for(let n=0;n<Math.round(len/700);n++){const K=KINDS[Math.floor(rand()*KINDS.length)];
  CARS.push({r,off,dir,s:n*700+rand()*300,...K,v:K.v*(.85+rand()*.3),col:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a'][Math.floor(rand()*5)]})}}
const CROSS=[];for(const a of ROADS)for(const b of ROADS)if(!a.v&&b.v&&hit(a,b)){const x0=Math.max(a.x,b.x),y0=Math.max(a.y,b.y);CROSS.push({x:x0,y:y0,w:Math.min(a.x+a.w,b.x+b.w)-x0,h:Math.min(a.y+a.h,b.y+b.h)-y0})}   // junctions
function carPos(c){const r=c.r;return r.v?{x:r.x+r.w*c.off,y:r.y+c.s,ang:c.dir>0?Math.PI/2:-Math.PI/2}:{x:r.x+c.s,y:r.y+r.h*c.off,ang:c.dir>0?0:Math.PI}}
function moveCars(dt){
 for(const c of CARS){const r=c.r,len=r.v?r.h:r.w,p=carPos(c),fx=Math.cos(p.ang),fy=Math.sin(p.ang);
  const ahead=(qx,qy,gap,half)=>{const dx=qx-p.x,dy=qy-p.y,f=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);return f>0&&f<gap&&side<half};
  let stop=area==='dharavi'&&ahead(P.x,P.y,c.l/2+R+60,c.w/2+R);           // stop for the player
  if(!stop)for(const o of CARS)if(o!==c&&o.r===r&&o.off===c.off){const q=carPos(o);if(ahead(q.x,q.y,(c.l+o.l)/2+18,10)){stop=true;break}}
  if(!stop){const fx2=p.x+fx*(c.l/2+12),fy2=p.y+fy*(c.l/2+12);   // wait at a junction while cross traffic is in it
   for(const j of CROSS)if(inside(fx2,fy2,j)&&!inside(p.x,p.y,j)&&CARS.some(o=>o.r!==r&&(q=>inside(q.x,q.y,j,o.l/2))(carPos(o)))){stop=true;break}}
  c.honk=stop&&area==='dharavi'&&ahead(P.x,P.y,c.l/2+R+60,c.w/2+R);
  if(!stop)c.s+=c.v*c.dir*dt;
  if(c.s>len+300)c.s=-300;if(c.s<-300)c.s=len+300}}
// ---------- tiles ----------
const tiles=new Map();let tileK=0,G=null;
function tileCanvas(i,j){
 const k=Math.min(2,Math.max(1,Math.round(S*2)/2));if(k!==tileK){tiles.clear();tileK=k}
 const key=i+','+j;let t=tiles.get(key);
 if(t){tiles.delete(key);tiles.set(key,t);return t}       // most recently used goes to the back
 t=document.createElement('canvas');t.width=t.height=Math.ceil(TILE*k);
 G=t.getContext('2d');G.scale(k,k);G.translate(-i*TILE,-j*TILE);
 G.fillStyle='#6f6352';G.fillRect(i*TILE,j*TILE,TILE,TILE);
 for(let n=0;n<420;n++){const s=i*7919+j*104729+n;gr(i*TILE+rnd(s)*TILE,j*TILE+rnd(s+.3)*TILE,2+rnd(s+.7)*5,2,n%3?'#5f5444':'#857760')}
 for(const o of TILE_OBJ.get(key)||[])o.draw();
 G=null;tiles.set(key,t);if(tiles.size>48)tiles.delete(tiles.keys().next().value);
 return t}
// drawing helpers for the current target (a tile while painting, the screen otherwise)
const gr=(a,b,w,h,c)=>{G.fillStyle=c;G.fillRect(a,b,w,h)};
const gd=(a,b,r,c)=>{G.fillStyle=c;G.beginPath();G.arc(a,b,r,0,7);G.fill()};
const ge=(a,b,rx,ry,rot,c)=>{G.fillStyle=c;G.beginPath();G.ellipse(a,b,rx,ry,rot,0,7);G.fill()};
const gp=(pts,c)=>{G.fillStyle=c;G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.fill()};
const gl=(pts,c,w)=>{G.strokeStyle=c;G.lineWidth=w;G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.stroke()};
const gt=(s,a,b,size,c,align='center',max)=>{G.font=`bold ${size}px system-ui,"Noto Sans Devanagari",sans-serif`;G.textAlign=align;G.fillStyle=c;G.fillText(s,a,b,max)};
// ---------- painting the static world ----------
function drawRoad(r){
 gr(r.x,r.y,r.w,r.h,'#46433f');
 for(let n=0;n<(r.w*r.h)/2500;n++){const s=r.x+r.y+n;gr(r.x+rnd(s)*r.w,r.y+rnd(s+.5)*r.h,3+rnd(s+.2)*6,2,'rgba(0,0,0,.18)')}
 if(r.v){gr(r.x,r.y,6,r.h,'#8a8170');gr(r.x+r.w-6,r.y,6,r.h,'#8a8170');
  if(r.w>150)gr(r.x+r.w/2-20,r.y,40,r.h,'#5b574f');else for(let b=r.y;b<r.y+r.h;b+=48)gr(r.x+r.w/2-3,b,6,24,'#d8cfa8');
  for(let b=r.y+500;b<r.y+r.h;b+=1100){G.save();G.translate(r.x+r.w*(r.w>150?.25:.5),b);G.rotate(-Math.PI/2);gt(r.name,0,7,20,'rgba(240,235,220,.3)');G.restore()}}
 else{gr(r.x,r.y,r.w,6,'#8a8170');gr(r.x,r.y+r.h-6,r.w,6,'#8a8170');
  for(let a=r.x;a<r.x+r.w;a+=48)gr(a,r.y+r.h/2-3,24,6,'#d8cfa8');
  for(let a=r.x+600;a<r.x+r.w;a+=1100)gt(r.name,a,r.y+r.h/2-12,20,'rgba(240,235,220,.3)')}
 for(let n=0;n<r.w*r.h/90000;n++){const s=r.y*3+n;ge(r.x+rnd(s)*r.w,r.y+rnd(s+.4)*r.h,8+rnd(s+.8)*10,5+rnd(s+.1)*5,0,'rgba(20,18,15,.45)')}}   // potholes
function drawRiver(){gr(0,0,WORLD.w,BOUNDS.t,'#3d5a5c');for(let i=0;i<120;i++)ge(rnd(i+500)*WORLD.w,rnd(i+600)*80,10+rnd(i)*30,2,0,'rgba(200,220,210,.2)');
 for(let i=0;i<60;i++)gd(rnd(i+700)*WORLD.w,10+rnd(i+800)*70,2+rnd(i)*4,['#c0392b','#e8e2d8','#2f6f8f','#7a8a5a'][i%4]);   // floating rubbish
 gr(0,BOUNDS.t-10,WORLD.w,10,'#7d7466');gt('MITHI RIVER',900,55,26,'rgba(220,235,230,.35)');gt('MITHI RIVER',3200,55,26,'rgba(220,235,230,.35)')}
function drawRailway(){gr(0,0,BOUNDS.l,WORLD.h,'#5a5349');for(let b=0;b<WORLD.h;b+=22){gr(18,b,40,8,'#4a3a2a');gr(66,b,40,8,'#4a3a2a')}
 for(const a of [22,52,70,100])gr(a,0,4,WORLD.h,'#9a9a9a');gr(BOUNDS.l-6,0,6,WORLD.h,'#2b2a27');for(let b=0;b<WORLD.h;b+=40)gr(BOUNDS.l-9,b,12,4,'#2b2a27')}
function drawGovandi(){gr(BOUNDS.r,0,WORLD.w-BOUNDS.r,WORLD.h,'#7e8a86');
 for(let b=40;b<WORLD.h;b+=260)for(let a=BOUNDS.r+60;a<WORLD.w;a+=180){gr(a+8,b+8,130,200,'rgba(0,0,0,.3)');gr(a,b,130,200,'#c9c3b4');gr(a,b,130,8,'#a49d8c');
  for(let n=0;n<6;n++)gr(a+12+(n%2)*62,b+24+Math.floor(n/2)*58,40,22,'#8fa3a8');gd(a+108,b+180,9,'#3a4a52')}
 gr(BOUNDS.r,0,30,WORLD.h,'#8c8172');for(let b=0;b<WORLD.h;b+=36)gr(BOUNDS.r,b,30,3,'#6e6456');
 G.fillStyle='rgba(20,15,30,.35)';G.fillRect(BOUNDS.r+30,0,WORLD.w,WORLD.h);
 for(let b=500;b<WORLD.h;b+=1200){G.save();G.translate(BOUNDS.r+15,b);G.rotate(Math.PI/2);gt('GOVANDI ►',0,7,16,'#f1d58a');G.restore()}}
function drawSouthEdge(){gr(0,BOUNDS.b,WORLD.w,WORLD.h-BOUNDS.b,'#5d5446');gr(0,BOUNDS.b,WORLD.w,10,'#8c8172');
 for(let a=0;a<WORLD.w;a+=150){gr(a+10,BOUNDS.b+20,120,90,'#8a7a62');gr(a+10,BOUNDS.b+20,120,10,'#6e6456')}}
function drawNala(){gr(NALA.x,NALA.y-8,NALA.w,NALA.h+16,'#8d8478');gr(NALA.x,NALA.y,NALA.w,NALA.h,'#2f3a33');
 for(let i=0;i<220;i++)ge(NALA.x+rnd(i+900)*NALA.w,NALA.y+8+rnd(i+950)*(NALA.h-16),6+rnd(i)*24,3+rnd(i+3)*5,0,i%3?'rgba(90,120,60,.5)':'rgba(170,160,120,.45)');
 for(const [l,r] of BRIDGES){gr(l,NALA.y-14,r-l,NALA.h+28,'#9a917f');for(let a=l+6;a<r;a+=14)gr(a,NALA.y-14,2,NALA.h+28,'rgba(0,0,0,.15)');gr(l,NALA.y-14,4,NALA.h+28,'#5d5446');gr(r-4,NALA.y-14,4,NALA.h+28,'#5d5446')}}
function drawMaidan(){const m=MAIDAN;gr(m.x,m.y,m.w,m.h,'#9c8a68');for(let i=0;i<300;i++)gr(m.x+rnd(i+40)*m.w,m.y+rnd(i+80)*m.h,3,3,i%2?'#8a7a5a':'#b09c78');
 for(let i=0;i<40;i++)ge(m.x+rnd(i+11)*m.w,m.y+rnd(i+13)*m.h,10+rnd(i)*20,6,0,'rgba(90,120,60,.35)');   // patchy grass
 const px=m.x+m.w/2,py=m.y+m.h/2;gr(px-22,py-110,44,220,'#c4b08a');for(const e of [-110,110]){gr(px-24,py+e-2,48,3,'#f2ede0');for(const s of [-8,0,8])gd(px+s,py+e+(e<0?-6:6),3,'#e8d6a8')}
 gt('MAIDAN',m.x+m.w/2,m.y+40,22,'rgba(255,245,220,.35)')}
function drawPotteryGround(){const p=POTTERY;gr(p.x,p.y,p.w,p.h,'#8a5a3c');for(let i=0;i<300;i++)gr(p.x+rnd(i+60)*p.w,p.y+rnd(i+70)*p.h,3,3,i%2?'#7a4a2c':'#a06a44');
 for(let row=0;row<9;row++)for(let n=0;n<26;n++){const a=p.x+30+n*30,b=p.y+40+row*52;if(KILNS.some(k=>Math.hypot(a-k.x,b-k.y)<72))continue;gd(a,b,10,'#b5653a');gd(a,b,5,'#5a2e18')}   // rows of drying pots
 for(const k of KILNS){gd(k.x+6,k.y+6,k.r,'rgba(0,0,0,.3)');gd(k.x,k.y,k.r,'#8a4a2a');gd(k.x,k.y,k.r-10,'#6a3a22');gd(k.x,k.y,k.r-22,'#2a1a12');for(let a=0;a<12;a++){const g=a/12*6.28;gr(k.x+Math.cos(g)*(k.r-5)-3,k.y+Math.sin(g)*(k.r-5)-3,6,6,'#a85a3c')}}
 gt('KUMBHARWADA',p.x+p.w/2,p.y-10,22,'#f1d58a')}
function drawRecycleGround(){const r=RECYCLE;gr(r.x,r.y,r.w,r.h,'#5a5650');for(let i=0;i<260;i++)gr(r.x+rnd(i+30)*r.w,r.y+rnd(i+31)*r.h,4,3,['#c0392b','#2f6f8f','#e8e2d8','#d4b106'][i%4]);
 gt('13TH COMPOUND · RECYCLING',r.x+r.w/2,r.y-10,20,'#f1d58a')}
function drawHeap(h){ge(h.x+h.w/2+6,h.y+h.h/2+6,h.w/2,h.h/2,0,'rgba(0,0,0,.3)');ge(h.x+h.w/2,h.y+h.h/2,h.w/2,h.h/2,0,['#3f6f9c','#b9bcbd','#7a8a5a','#c9955a','#8a2f5a','#d9d3c0','#4a4a48'][h.seed]);
 for(let i=0;i<40;i++){const g=rnd(h.seed*50+i)*6.28,d=rnd(h.seed*50+i+.5)*.85;gr(h.x+h.w/2+Math.cos(g)*h.w/2*d,h.y+h.h/2+Math.sin(g)*h.h/2*d,6,4,['#c0392b','#2f6f8f','#e8e2d8','#d4b106','#3a7d44'][i%5])}
 for(let i=0;i<3;i++)ge(h.x+h.w-10-i*24,h.y+h.h+4,12,9,0,'#cdbf98')}   // full sacks
function drawStation(){const s=STATION;gr(s.x+10,s.y+10,s.w,s.h,'rgba(0,0,0,.35)');gr(s.x,s.y,s.w,s.h,'#b9b5a8');gr(s.x,s.y,s.w,10,'#d8d2c0');
 for(let a=s.x+20;a<s.x+s.w;a+=40)gr(a,s.y+20,3,s.h-40,'rgba(0,0,0,.08)');
 gr(s.x,s.y+s.h/2-16,s.w,12,'#e8452c');gr(s.x,s.y+s.h/2+4,s.w,12,'#2f7bff');
 gr(s.x+s.w,s.y+s.h/2-46,40,92,'#8d8478');for(let a=0;a<6;a++)gr(s.x+s.w+a*7,s.y+s.h/2-46,3,92,'#6d6458');   // steps
 gd(s.x+s.w-60,s.y+50,24,'#fff4d6');gt('M',s.x+s.w-60,s.y+59,26,'#e8452c');
 gr(s.x+30,s.y+s.h-60,250,40,'#17161f');gt('DHARAVI METRO',s.x+155,s.y+s.h-33,22,'#fff4d6');
 gt('WESTERN ↕  CENTRAL ↘',s.x+155,s.y+s.h-78,14,'#3a3a36')}
function drawPillar(a,b){gr(a-10,b-10,32,32,'rgba(0,0,0,.3)');gr(a-14,b-14,28,28,'#a39f94');gr(a-14,b-14,28,5,'#c2bdb0')}
function drawMetroShadows(){G.save();G.globalAlpha=.16;G.fillStyle='#000';G.fillRect(RED_X-22,0,70,WORLD.h);
 G.lineWidth=70;G.strokeStyle='#000';G.beginPath();BLUE.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0]+22,p[1]+22));G.stroke();G.restore()}
function drawTemple(){const t=TEMPLE,cx=t.x+t.w/2,cy=t.y+t.h/2;gr(t.x-60,t.y-60,t.w+120,t.h+120,'#a89c84');for(let a=t.x-60;a<t.x+t.w+60;a+=30)for(let b=t.y-60;b<t.y+t.h+60;b+=30)G.strokeRect(a,b,30,30);
 gr(t.x+8,t.y+8,t.w,t.h,'rgba(0,0,0,.3)');for(const [d,c] of [[0,'#e8861c'],[22,'#f2a33a'],[44,'#e8861c'],[64,'#f6c15a']])gr(t.x+d,t.y+d,t.w-d*2,t.h-d*2,c);
 gd(cx,cy,10,'#ffe7a8');gl([[cx,cy],[cx,cy-70]],'#5a3a22',3);gp([[cx,cy-70],[cx+34,cy-60],[cx,cy-50]],'#ff7a1a');
 for(let i=0;i<14;i++)gd(t.x-30+i*(t.w+60)/13,t.y+t.h+40,7,i%2?'#e8861c':'#f2b01e');gt('GANESH MANDIR',cx,t.y-30,18,'#4a1c14')}
function drawMosque(){const m=MOSQUE;gr(m.x-60,m.y-60,m.w+120,m.h+120,'#cfc8b6');gr(m.x+8,m.y+8,m.w,m.h,'rgba(0,0,0,.3)');gr(m.x,m.y,m.w,m.h,'#ece6d4');
 gd(m.x+m.w/2,m.y+m.h/2,62,'#3a8a5a');gd(m.x+m.w/2,m.y+m.h/2,48,'#4aa06a');gd(m.x+m.w/2-12,m.y+m.h/2-12,14,'rgba(255,255,255,.3)');
 for(const [a,b] of [[m.x+18,m.y+18],[m.x+m.w-18,m.y+18]]){gd(a,b,15,'#e0d8c2');gd(a,b,9,'#3a8a5a')}gt('MASJID',m.x+m.w/2,m.y+m.h+40,18,'#2a4a3a')}
function drawToilet(){const t=TOILET;gr(t.x+8,t.y+8,t.w,t.h,'rgba(0,0,0,.3)');gr(t.x,t.y,t.w,t.h,'#5b8fb0');gr(t.x,t.y,t.w,8,'#7fb0cc');
 for(let a=t.x+14;a<t.x+t.w-10;a+=34)gr(a,t.y+t.h-8,20,8,'#2a3a4a');gt('शौचालय',t.x+t.w/2,t.y+t.h/2+8,20,'#fff4d6')}
function drawTank(){const t=TANK;gd(t.x+t.w/2+6,t.y+t.h/2+6,t.w/2,'rgba(0,0,0,.3)');gd(t.x+t.w/2,t.y+t.h/2,t.w/2,'#2a2a30');gd(t.x+t.w/2,t.y+t.h/2,t.w/2-12,'#3a3a42');gd(t.x+t.w/2,t.y+t.h/2,14,'#17161f');
 for(let i=0;i<5;i++)gd(t.x-14,t.y+12+i*20,7,['#3f5f7d','#c0392b','#d4b106'][i%3])}   // a queue of water pots
function drawHome(){const h=HOME;gr(h.x+8,h.y+8,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,'#3f5f7d');for(let i=0;i<6;i++)gl([[h.x+10+i*55,h.y],[h.x+30+i*50,h.y+h.h]],'rgba(20,30,50,.3)',3);
 for(const [a,b] of [[h.x+50,h.y+45],[h.x+200,h.y+70],[h.x+120,h.y+130],[h.x+290,h.y+40]]){gd(a,b,13,'#171513');gd(a,b,5,'#5a5148')}
 gr(h.x,h.y+h.h-12,h.w,12,'#8a6a5e');gr(HOME_DOOR.l+10,h.y+h.h-12,80,12,'#17120d');gp([[HOME_DOOR.l+10,h.y+h.h-2],[HOME_DOOR.l+14,h.y+h.h+14],[HOME_DOOR.l+60,h.y+h.h+10],[HOME_DOOR.l+56,h.y+h.h-4]],'#3f6258')}
function drawHouse(h){const {x:a,y:b,w,h:hh,seed:s}=h,k=Math.floor(rnd(s)*7);
 const roof=['#8e8a80','#7a6a5a','#3f5f7d','#a7a395','#4f6b4a','#8a5a45','#6e675f'][k];
 gr(a+(h.two?9:5),b+(h.two?9:5),w,hh,'rgba(0,0,0,.3)');gr(a,b,w,hh,roof);
 if(k===2||k===4)for(let i=0;i<3;i++)gl([[a+rnd(s+i)*w,b],[a+rnd(s+i+9)*w,b+hh]],'rgba(20,30,40,.28)',3);
 else for(let r=7;r<w;r+=12)gr(a+r,b,2.5,hh,'rgba(0,0,0,.13)');
 if(h.two){gr(a,b,w,3,'rgba(255,255,255,.18)');gr(a,b,3,hh,'rgba(255,255,255,.12)')}
 for(let i=0;i<4;i++)gr(a+rnd(s*3+i)*(w-12),b+rnd(s*5+i)*(hh-8),4+rnd(s+i*7)*10,3,'rgba(110,52,20,.42)');
 for(let i=0;i<2;i++){const px=a+12+rnd(s+i*11)*(w-24),py=b+12+rnd(s+i*13)*(hh-30);if(rnd(s+i+40)>.5){gd(px,py,9,'#171513');gd(px,py,3.5,'#5a5148')}else gr(px-8,py-4,16,8,'#7a4636')}
 const q=rnd(s+77);
 if(q>.8){gd(a+w-20,b+22,14,'#17161f');gd(a+w-20,b+22,9,'#2b2a36')}                                  // black water tank
 else if(q>.68){ge(a+16,b+18,11,8,.5,'#d9d3e8');gl([[a+16,b+18],[a+22,b+26]],'#26142f',2)}              // dish antenna
 else if(q<.08)for(let i=0;i<3;i++){gd(a+14+i*14,b+14,6,'#5a3a22');gd(a+14+i*14,b+12,5,'#4f8a3f')}      // potted tulsi
 const fy=h.face==='up'?b:b+hh-8;gr(a,fy,w,8,walls[Math.floor(rnd(s+2)*7)]);gr(a+w*.35,fy,14,8,'#2a123a');gr(a,h.face==='up'?b-4:b+hh,w,4,'rgba(30,40,40,.45)');   // front wall, door, gutter
 if(h.shop)drawShop(h)}
function drawShop(h){const {x:a,y:b,w,h:hh,seed:s}=h,awn=['#c0392b','#2f6f8f','#d98c2b','#3a7d44'][s%4];
 const strip=(ax,ay,aw,ah,vert)=>{gr(ax,ay,aw,ah,awn);for(let i=0;i<(vert?ah:aw);i+=16)vert?gr(ax,ay+i,aw,8,'rgba(255,255,255,.35)'):gr(ax+i,ay,8,ah,'rgba(255,255,255,.35)')};
 if(h.shop==='down'){strip(a+3,b+hh,w-6,16);gr(a+6,b+hh-34,w-12,22,'#e8d6a0');gt(h.word,a+w/2,b+hh-17,15,'#4a1c14','center',w-16)}
 else if(h.shop==='up'){strip(a+3,b-16,w-6,16);gr(a+6,b+10,w-12,22,'#e8d6a0');gt(h.word,a+w/2,b+27,15,'#4a1c14','center',w-16)}
 else if(h.shop==='right'){strip(a+w,b+3,16,hh-6,1);G.save();G.translate(a+w-22,b+hh/2);G.rotate(-Math.PI/2);gr(-hh/2+6,-11,hh-12,22,'#e8d6a0');gt(h.word,0,5,14,'#4a1c14','center',hh-16);G.restore()}
 else{strip(a-16,b+3,16,hh-6,1);G.save();G.translate(a+22,b+hh/2);G.rotate(Math.PI/2);gr(-hh/2+6,-11,hh-12,22,'#e8d6a0');gt(h.word,0,5,14,'#4a1c14','center',hh-16);G.restore()}}
function drawLine(d){const top=d.ly-34,bot=d.ly+34;gl([[d.x,top],[d.x+18,bot]],'rgba(30,20,10,.7)',1.5);
 for(let i=0;i<3;i++){const q=(i+1)/4,cy=top+(bot-top)*q,cx=d.x+18*q;gp([[cx-2,cy-9],[cx+2,cy-9],[cx+16,cy-7],[cx+16,cy+7],[cx+2,cy+9],[cx-2,cy+9]],walls[(d.seed+i*3)%7])}}
function drawProp(d){const a=d.x+16,b=d.y+16;
 if(d.kind===0){gd(a,b,14,'#2c5073');gd(a,b,10,'#3f6f9c');gd(a,b,4,'#22364d')}                       // blue drum
 else if(d.kind===1){gd(a,b,9,'#b9bcbd');gd(a-11,b+4,7,'#d98c2b');gd(a+10,b+5,6,'#b5653a')}            // pots and pans
 else if(d.kind===2){ge(a,b,15,9,.2,'#cdbf98');gl([[a-8,b-3],[a+8,b+3]],'#8a7a5a',2)}                  // sack
 else{gl([[a-14,b],[a+14,b]],'#17150f',3);gd(a-14,b,8,'#17150f');gd(a+14,b,8,'#17150f');gd(a-14,b,5,'#6f6352');gd(a+14,b,5,'#6f6352')}}   // bicycle
function drawCow(c){const a=c.x+60,b=c.y+35,s=c.seed;ge(a+4,b+6,48,25,0,'rgba(0,0,0,.25)');ge(a,b,46,24,0,rnd(s)>.5?'#e3ddd0':'#b9a78a');
 gd(a-14+rnd(s+1)*10,b-6,10,'#4a3f36');gd(a+16,b+6,8,'#4a3f36');ge(a+52,b-6,15,12,.4,'#d8d0c0');gl([[a+56,b-16],[a+66,b-26]],'#b9ad90',4);gl([[a+60,b-2],[a+74,b]],'#b9ad90',4);gl([[a-46,b+6],[a-58,b+20]],'#4a3f36',3)}
function drawSigns(){
 const sign=(a,b,txt,w)=>{gr(a+w/2-3,b+26,6,30,'#2b1c10');gr(a,b,w,28,'#33423f');G.strokeStyle='#b8903f';G.lineWidth=2;G.strokeRect(a,b,w,28);gt(txt,a+w/2,b+19,13,'#f1d58a')};
 sign(340,3320,'WORLI DOCK ↙',120);sign(2420,3320,'WORLI DOCK ↙',120);sign(830,1370,'METRO ◄',90);sign(2420,1730,'90 FEET RD',100);
 gt('DHARAVI',2700,330,40,'rgba(255,240,210,.22)')}
// ---------- moving things, drawn every frame ----------
function person(px,py,ang,p,t){const step=Math.sin(t*p.v/5+p.ph);
 G.save();G.translate(px,py);G.rotate(ang);if(p.kid)G.scale(.75,.75);
 ge(3,4,10,14,0,'rgba(0,0,0,.25)');for(const k of [-1,1])ge(2+k*step*7,k*6,5,3.5,0,'#2a1c14');
 ge(0,0,8,13,0,p.shirt);if(p.saree)gp([[-6,-12],[6,-12],[-2,12],[-8,8]],'rgba(255,255,255,.35)');
 gd(1,0,6.5,p.hair);G.restore()}
function drawPeople(t,v){
 for(const p of PEOPLE){let px,py,ang;
  if(p.road){const r=p.road,len=p.span,d=(t*p.v+p.ph)%(2*len),s=p.s0+(d<len?d:2*len-d),back=d>=len;
   if(r.v){px=r.x+(p.side?14:r.w-14);py=r.y+s;ang=back?-Math.PI/2:Math.PI/2}else{px=r.x+s;py=r.y+(p.side?14:r.h-14);ang=back?Math.PI:0}}
  else{const len=p.x1-p.x0,d=(t*p.v+p.ph)%(2*len);px=d<len?p.x0+d:p.x1-(d-len);py=p.y;ang=d<len?0:Math.PI}
  if(px>v.l-30&&px<v.r+30&&py>v.t-30&&py<v.b+30)person(px,py,ang,p,t)}
 // kids playing cricket on the maidan
 const m=MAIDAN,cx=m.x+m.w/2,cy=m.y+m.h/2,run=(t*.5)%1;
 if(cx>v.l-200&&cx<v.r+200&&cy>v.t-200&&cy<v.b+200){
  person(cx,cy+122,-Math.PI/2,{v:40,ph:0,shirt:'#2f6f8f',hair:'#17110d',kid:1},t);person(cx,cy-60-run*40,Math.PI/2,{v:60,ph:1,shirt:'#c0392b',hair:'#17110d',kid:1},t);
  gd(cx+4,cy-30+run*150,3,'#c0392b');
  for(const [a,b] of [[-140,-40],[160,30],[-90,170],[120,-170]])person(cx+a,cy+b,Math.atan2(-b,-a),{v:0,ph:0,shirt:'#e8d6a8',hair:'#17110d',kid:1},0)}}
function drawCar(c){const p=carPos(c);G.save();G.translate(p.x,p.y);G.rotate(p.ang);const l=c.l,w=c.w;
 ge(4,5,l/2,w/2,0,'rgba(0,0,0,.3)');
 if(c.k==='auto'){G.beginPath();G.roundRect(-l/2,-w/2,l,w,12);G.fillStyle='#17161f';G.fill();G.beginPath();G.roundRect(-l/2+4,-w/2+2,l-22,w-4,10);G.fillStyle='#ffc41f';G.fill();gr(l/2-18,-w/2+6,10,w-12,'#8fe0e8')}
 else if(c.k==='taxi'){G.beginPath();G.roundRect(-l/2,-w/2,l,w,8);G.fillStyle='#17161f';G.fill();gr(-l/2+18,-w/2+4,l-40,w-8,'#ffc41f');gr(l/2-24,-w/2+5,10,w-10,'#8fe0e8')}
 else if(c.k==='bus'){gr(-l/2,-w/2,l,w,'#b5322a');gr(-l/2+6,-w/2+6,l-12,w-12,'#d14a3a');gr(-l/2+10,-6,l-20,12,'#e8e2d8');gt('BEST',0,5,13,'#b5322a')}
 else if(c.k==='truck'){gr(-l/2,-w/2,l-36,w,'#d98c2b');for(let i=0;i<5;i++)gr(-l/2+8+i*20,-w/2+4,10,w-8,i%2?'#2f6f8f':'#c0392b');gr(l/2-34,-w/2+2,34,w-4,'#2f6f8f');gr(l/2-10,-w/2+6,6,w-12,'#8fe0e8')}
 else if(c.k==='bike'){gr(-l/2,-3,l,6,'#17161f');ge(0,0,8,11,0,'#e8d6a8');gd(2,0,6,'#17110d')}
 else{G.beginPath();G.roundRect(-l/2,-w/2,l,w,10);G.fillStyle=c.col;G.fill();gr(-l/2+16,-w/2+5,l-36,w-10,'rgba(0,0,0,.25)');gr(l/2-26,-w/2+5,10,w-10,'#8fe0e8')}
 G.restore();
 if(c.honk&&Math.sin(performance.now()/90)>0){const f={x:p.x+Math.cos(p.ang)*(l/2+16),y:p.y+Math.sin(p.ang)*(l/2+16)};gt('BEEP!',f.x,f.y-24,15,'#fff4d6')}}
function trainCars(n,at,colour){for(let i=0;i<n;i++){const p=at(i*126);if(!p)continue;G.save();G.translate(p.x,p.y);G.rotate(p.ang);
 G.beginPath();G.roundRect(-60,-20,120,40,8);G.fillStyle='#e8e6df';G.fill();gr(-60,-20,120,6,colour);gr(-60,14,120,6,colour);for(let k=-48;k<48;k+=22)gr(k,-12,14,24,'#c9ccd0');G.restore()}}
function drawMetro(t){
 // viaducts (above everything on the ground)
 G.fillStyle='#a39f94';G.fillRect(RED_X-27,camY-20,54,H+40);gr(RED_X-27,camY-20,6,H+40,'#e8452c');gr(RED_X+21,camY-20,6,H+40,'#e8452c');gr(RED_X-8,camY-20,3,H+40,'#5d5952');gr(RED_X+5,camY-20,3,H+40,'#5d5952');
 G.lineCap='butt';const stroke=(w,c)=>gl(BLUE,c,w);stroke(56,'#2f7bff');stroke(44,'#a39f94');stroke(16,'#5d5952');stroke(10,'#a39f94');
 // Western Line: two trains a minute, one each way
 for(const [dir,ph] of [[1,0],[-1,2400]]){const s=((t*260+ph)%(WORLD.h+1600))-800,y0=dir>0?s:WORLD.h-s;
  trainCars(5,o=>({x:RED_X,y:y0-o*dir,ang:dir>0?Math.PI/2:-Math.PI/2}),'#e8452c')}
 // Central Line
 const d=((t*240+900)%(BLUE_LEN+1800))-900;trainCars(5,o=>{const q=d-o;return q<0||q>BLUE_LEN?null:along(BLUE,q)},'#2f7bff')}
function drawSmoke(t,v){
 for(const k of KILNS){if(k.x<v.l-150||k.x>v.r+150||k.y<v.t-250||k.y>v.b+150)continue;
  for(let i=0;i<5;i++){const q=(t*.25+i/5)%1;G.globalAlpha=(1-q)*.28;gd(k.x+Math.sin(t+i*2)*10+q*50,k.y-q*170,8+q*26,'#bdb6ab')}G.globalAlpha=1}}
// ---------- minimap and the city map ----------
const MINI={w:240,h:180},mini=document.createElement('canvas');
{mini.width=MINI.w*2;mini.height=MINI.h*2;G=mini.getContext('2d');G.scale(2*MINI.w/WORLD.w,2*MINI.h/WORLD.h);
 G.fillStyle='#6f6352';G.fillRect(0,0,WORLD.w,WORLD.h);
 for(const h of HOUSES)gr(h.x,h.y,h.w,h.h,'#4a4036');
 for(const r of ROADS)gr(r.x,r.y,r.w,r.h,'#cfc7b0');gr(0,0,WORLD.w,BOUNDS.t,'#3d6a74');gr(NALA.x,NALA.y,NALA.w,NALA.h,'#3d6a74');
 gr(BOUNDS.r,0,WORLD.w,WORLD.h,'#3a3f44');gr(0,0,BOUNDS.l,WORLD.h,'#3a3f44');
 for(const r of [MAIDAN,POTTERY,RECYCLE])gr(r.x,r.y,r.w,r.h,'#9c8a68');
 gl([[RED_X,0],[RED_X,WORLD.h]],'#e8452c',40);gl(BLUE,'#2f7bff',40);
 for(const r of [STATION,TEMPLE,MOSQUE,TOILET])gr(r.x,r.y,r.w,r.h,'#fff4d6');
 gr(HOME.x,HOME.y,HOME.w,HOME.h,'#ffe14d');G=null}
const miniBox=()=>({a:W-GAP-MINI.w,b:H-GAP-MINI.h});
const onMinimap=(px,py)=>{const m=miniBox();return area==='dharavi'&&px>m.a&&px<m.a+MINI.w&&py>m.b&&py<m.b+MINI.h};
function minimap(){if(call.phase==='talk')return;const {a,b}=miniBox();
 rect(a-4,b-4,MINI.w+8,MINI.h+8,'rgba(0,0,0,.7)');x.drawImage(mini,a,b,MINI.w,MINI.h);x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(a-1,b-1,MINI.w+2,MINI.h+2);
 const k=MINI.w/WORLD.w;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=1;x.strokeRect(a+camX*k,b+camY*k,W*k,H*k);
 const px=a+P.x*k,py=b+P.y*MINI.h/WORLD.h;x.save();x.translate(px,py);x.rotate(dir);poly([[7,0],[-5,-5],[-5,5]],'#7ff0ad');x.restore();
 label('N: MAP',a+MINI.w-6,b+MINI.h-6,11,'rgba(255,244,214,.8)','right')}
const CITY=new Image();CITY.src='assets/mumbai-map.webp';
let mapFromHud=false;
function openMap(fromHud){if(screen!=='game'||call.phase==='talk'||inChapter())return;if(!paused)pauseGame();page='map';mapFromHud=fromHud}
function closeMap(){if(mapFromHud){page='main';resumeGame()}else{page='main';pick=Math.max(0,pauseItems().findIndex(i=>i[0]==='MAP'))}mapFromHud=false}
function cityMap(){
 rect(0,0,W,H,'rgba(8,5,2,.94)');
 if(!CITY.complete||!CITY.naturalWidth){label('Loading map…',640,360,24,'#fff4d6');return}
 const k=Math.min((W-GAP*2)/CITY.naturalWidth,(H-GAP*3-24)/CITY.naturalHeight),w=CITY.naturalWidth*k,h=CITY.naturalHeight*k,a=(W-w)/2,b=GAP;
 x.drawImage(CITY,a,b,w,h);
 const wx=area==='dharavi'?P.x:OUTSIDE.x,wy=area==='dharavi'?P.y:OUTSIDE.y,sx=CITY.naturalWidth/2000,sy=CITY.naturalHeight/1706;
 const px=a+(955+wx/WORLD.w*400)*sx*k,py=b+(715+wy/WORLD.h*290)*sy*k,pulse=(performance.now()/900)%1;   // Dharavi's patch on the map
 x.beginPath();x.arc(px,py,8+pulse*22,0,7);x.strokeStyle=`rgba(127,240,173,${1-pulse})`;x.lineWidth=3;x.stroke();disc(px,py,7,'#7ff0ad');
 x.font='bold 15px system-ui,sans-serif';const tw=x.measureText('YOU ARE HERE').width+16;rect(px-tw/2,py-40,tw,24,'rgba(0,0,0,.8)');label('YOU ARE HERE',px,py-23,15,'#7ff0ad');
 label('ESC, ENTER OR TAP TO CLOSE',640,H-GAP,15,'#e8dcc0')}
// ---------- the front door and the world's edges ----------
let thought=null;
function think(text,ms=2800){thought={text,at:performance.now(),ms}}
function thoughtBubble(){
 if(!thought||call.phase==='talk')return;const age=(paused||performance.now())-thought.at;if(age>thought.ms){thought=null;return}
 x.save();x.globalAlpha=cl(age/150)*cl((thought.ms-age)/300);x.font='bold 19px system-ui,sans-serif';
 const w=x.measureText(thought.text).width+GAP*2,h=40,o=room(),px=o.x+P.x,
  a=Math.max(GAP,Math.min(W-GAP-w,px-w/2)),b=Math.max(110,o.y+P.y-48-h);
 poly([[px-9,b+h],[px+9,b+h],[px,b+h+12]],'#b8903f');panel(a,b,w,h);label(thought.text,a+w/2,b+27,19,'#fff4d6');
 x.restore()}
let auto=null;                    // {path:[{x,y},...], then} while the game walks for you (fetching the Glock)
let doorFade=null;                // {at, to, swapped} while the screen fades between house and street
function goThrough(to){if(doorFade)return;doorFade={at:performance.now(),to,swapped:false};held.clear();target=null}
function enterArea(to){
 area=to;held.clear();target=null;lastStep=performance.now();
 if(to==='dharavi'){Object.assign(P,OUTSIDE);dir=Math.PI/2;follow(true)}else{P.x=595;P.y=HOUSE.h-R-12;dir=-Math.PI/2}
 save.area=area;save.pos=herePos();saveGame()}
function doorShade(){
 if(!doorFade)return;const a=((paused||performance.now())-doorFade.at)/350;
 if(a>=1&&!doorFade.swapped){doorFade.swapped=true;enterArea(doorFade.to)}
 if(a>=2){doorFade=null;return}
 shade(a<1?a:2-a)}
function doorCheck(){             // called after each step
 if(area==='house'){
  if(P.y<=HOUSE.h-R+4)return;                          // not in the doorway yet
  if(call.phase!=='done'){P.y=HOUSE.h-R;if(!thought)think('Somebody is calling. I should answer the phone first.');return}
  if(!save.glock19){                                   // no leaving without the pistol: turn round and go and get it
   if(auto)return;P.y=HOUSE.h-R;held.clear();target=null;
   think("Wait. I'm not walking into a heist empty-handed.",3200);
   auto={path:[{x:595,y:210},{x:300,y:125}],then:()=>{openTrunk();if(save.glock19){save.equipped='glock19';writeSave();think('Now I am ready.',2200)}}};
   return}
  if(P.y>HOUSE.h+8)goThrough('dharavi');return}
 if(P.y<HOME.y+HOME.h+R+4&&P.x>HOME_DOOR.l+R-6&&P.x<HOME_DOOR.r-R+6){goThrough('house');return}
 const edge=P.y<BOUNDS.t+R+3?'That is the Mithi River. Not swimming today.':
  P.y>BOUNDS.b-R-3?'Worli Dock is south-west of here. (The trip comes in the next update.)':
  P.x<BOUNDS.l+R+3?'Railway tracks. Better not.':
  P.x>BOUNDS.r-R-3?'Govandi is past this wall. (Opens in a later update.)':
  Math.hypot(P.x-STATION_DOOR.x,P.y-STATION_DOOR.y)<60?'The metro is not running for us yet. (Coming in a later update.)':null;
 if(edge&&!thought)think(edge,3200)}
function placeName(){
 if(area!=='dharavi')return 'YOUR HOUSE · DHARAVI';
 for(const [r,name] of PLACES)if(inside(P.x,P.y,r,10))return 'DHARAVI · '+name;
 return 'DHARAVI'}
// ---------- the Dharavi scene ----------
function follow(snap){
 const tx=Math.max(0,Math.min(WORLD.w-W,P.x-W/2)),ty=Math.max(0,Math.min(WORLD.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.18;camY+=(ty-camY)*.18}
 camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
let worldAt=0;
function dharavi(t){
 walk();const now=performance.now(),dt=paused?0:Math.min(.05,(now-(worldAt||now))/1000);worldAt=now;
 follow(false);moveCars(dt);
 base('#6f6352');
 for(let i=Math.floor(camX/TILE);i<=Math.floor((camX+W)/TILE);i++)for(let j=Math.floor(camY/TILE);j<=Math.floor((camY+H)/TILE);j++)
  x.drawImage(tileCanvas(i,j),i*TILE-camX,j*TILE-camY,TILE+.6,TILE+.6);
 const v={l:camX,r:camX+W,t:camY,b:camY+H},wt=(paused||now)/1000;
 x.save();x.translate(-camX,-camY);G=x;
 drawPeople(wt,v);for(const c of CARS){const p=carPos(c);if(p.x>v.l-120&&p.x<v.r+120&&p.y>v.t-120&&p.y<v.b+120)drawCar(c)}
 if(Math.hypot(P.x-OUTSIDE.x,P.y-OUTSIDE.y)<120)gt('HOME',OUTSIDE.x,HOME.y+HOME.h-22,16,'#f1d58a');
 x.restore();
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;drawSmoke(wt,v);drawMetro(wt);x.restore();G=null;
 const sun=x.createLinearGradient(0,0,W,H);sun.addColorStop(0,'rgba(255,215,140,.12)');sun.addColorStop(1,'rgba(40,20,10,.18)');x.fillStyle=sun;x.fillRect(0,0,W,H);
 thoughtBubble();statusBox();staminaBar();pickupCard();minimap();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
