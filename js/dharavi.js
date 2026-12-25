// Dharavi at true scale: 30 px per foot, the same scale as the player and his house.
// The slum is a maze: crooked gullies carved between houses packed back to back, with a few paved main lanes running
// through it from gate to gate (js/lanes.js). Built once at load from a fixed seed.
// Static things are painted into cached 512x512 tiles; moving things are drawn every frame.

// ---------- where the player is ----------
const FT=30;                                          // pixels per foot
const WORLD={w:45500,h:64500},GOV_H=20800,NORTH=61500,GY0=-NORTH,GX0=-26000,DHW=25000,DHH=18500,TILE=512,CELL=10,GW=(WORLD.w-GX0)/CELL,GH=(WORLD.h-GY0)/CELL;   // the mainland reaches NORTH past y=0 and west past x=0: the grid starts at (GX0,GY0)
let area='house',camX=0,camY=0;                       // area is 'house' or 'dharavi'
const room=()=>V3.on||area==='dharavi'||area==='station'||area==='garage'||area==='shop'||area==='island'||area==='locker'||area==='motihome'||area==='academy'?{x:-camX,y:-camY}:HOUSE;   // top-left corner of the current area on screen
const DOOR={l:540,r:650};                             // the front door gap in the house's bottom wall (house coordinates)
const BOUNDS={l:GX0,r:WORLD.w,t:GY0,b:WORLD.h};
// Dharavi's outline, traced from area 12 on the city map at 65 world px per map px (the map's 2000 px wide image).
// The old rectangle sits inside it; everything inside the outline is slum, everything outside is the rest of the city.
const MAPX=mx=>7500+(mx-1077)*65,MAPY=my=>2900+(my-745)*65;    // city-map pixel -> world
const EDGE=[[975,765],[1210,710],[1325,745],[1335,940],[1210,970],[1000,975],[970,890]].map(([a,b])=>[MAPX(a),MAPY(b)]);
const EDGE_SAYS=["Dharavi's compound wall. There are gates through it onto 90 Feet Road.","Dharavi's compound wall. There are gates through it onto 90 Feet Road.",
 null,"Dharavi's south wall. Gates through it lead out to Antop Hill, Parel and Worli.",
 "Dharavi's south wall. Gates through it lead out to Parel and Worli.",'Western Railway tracks. Better not.','Western Railway tracks. Better not.'];
function inDharavi(px,py){let c=false;for(let i=0,j=EDGE.length-1;i<EDGE.length;j=i++){const [a,b]=EDGE[i],[d,e]=EDGE[j];if((b>py)!==(e>py)&&px<(d-a)*(py-b)/(e-b)+a)c=!c}return c}
// ---------- the layout, following area 12 on the city map ----------
const HOME={x:12000,y:9300,w:1090,h:640},HOME_DOOR={l:12560,r:12670},OUTSIDE={x:12615,y:10060};   // the START star; 35 x 20 ft
const COURT={x:12440,y:9940,w:350,h:280};             // the bit of open ground outside our door
const ROADS=[];                                       // no roads: this is a slum, not a town
// the one strip market: a 10 ft bazaar gully winding east to west, stalls jammed along both sides
const MARKET=[];{const r=prng(77);for(let x0=700;x0<=24500;x0+=1100)MARKET.push([x0,12300+(r()-.5)*700])}
const MARKET_W=300;
const NALA={x:0,y:6500,w:DHW,h:450},FOOTBRIDGES=[...Array(14).keys()].map(i=>1400+i*1700),BRIDGE_W=150;
const VIADUCT=660;   // the two metro lines, as drawn on the city map: they meet at the Dharavi interchange
const RED=[[MAPX(880),MAPY(700)],[MAPX(980),MAPY(855)],[MAPX(1070),MAPY(865)],[MAPX(965),MAPY(980)],[MAPX(955),MAPY(1080)]];
const BLUE=[[MAPX(1070),MAPY(600)],[MAPX(1070),MAPY(865)],[MAPX(1135),MAPY(930)],[MAPX(1142),MAPY(975)],[MAPX(1215),MAPY(1060)]];
const LINES=[{path:RED,col:'#e8452c',trains:[[1,0],[-1,9000]]},{path:BLUE,col:'#2f7bff',trains:[[1,5000]]}];
const STATION={x:MAPX(1070)-600,y:MAPY(865)-350,w:1200,h:700},STATION_PLAZA={x:MAPX(1070)+600,y:MAPY(865)-170,w:220,h:340},STATION_DOOR={x:MAPX(1070)+690,y:MAPY(865)};
const MOSQUE={x:9000,y:15000,w:700,h:600};
const TOILET={x:20000,y:5200,w:600,h:300},TANK={x:20700,y:5200,w:300,h:300};
const grow=(r,m)=>({x:r.x-m,y:r.y-m,w:r.w+m*2,h:r.h+m*2});
const PLAZAS=[grow(MOSQUE,90),grow(TOILET,80),grow(TANK,60),STATION_PLAZA,COURT];
const BUILDINGS=[STATION,MOSQUE,TOILET,TANK,HOME];
const PLACES=[[{x:STATION.x,y:STATION.y,w:STATION.w+500,h:STATION.h},'DHARAVI METRO'],
 [PLAZAS[0],'MASJID'],[{x:NALA.x,y:NALA.y-60,w:NALA.w,h:NALA.h+120},'NALA']];
// ---------- helpers ----------
function prng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rand=prng(2024);
const hit=(a,b,m=0)=>a.x<b.x+b.w+m&&a.x+a.w>b.x-m&&a.y<b.y+b.h+m&&a.y+a.h>b.y-m;
const inside=(px,py,r,m=0)=>px>r.x-m&&px<r.x+r.w+m&&py>r.y-m&&py<r.y+r.h+m;
function segDist(px,py,a,b,c,d){const dx=c-a,dy=d-b,l=dx*dx+dy*dy,q=l?Math.max(0,Math.min(1,((px-a)*dx+(py-b)*dy)/l)):0;return Math.hypot(px-a-dx*q,py-b-dy*q)}
const pathDist=(path,px,py)=>Math.min(...path.slice(1).map((q,i)=>segDist(px,py,path[i][0],path[i][1],q[0],q[1])));
function along(path,d){let c=path._c;if(!c){c=path._c=[0];for(let i=1;i<path.length;i++)c.push(c[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))}   // running lengths, so a long curvy route is a quick search
 let lo=1,hi=path.length-1;while(lo<hi){const m=(lo+hi)>>1;if(c[m]<d)lo=m+1;else hi=m}
 const [a,b]=path[lo-1],[e,f]=path[lo],len=c[lo]-c[lo-1]||1,q=(d-c[lo-1])/len;return{x:a+(e-a)*q,y:b+(f-b)*q,ang:Math.atan2(f-b,e-a),i:lo}}
// round a route's corners into arcs, so traffic curves through a turn the way a real driver does instead of snapping round it.
// R is the widest turn; each arc is held to half of the straights either side. path._k[i] is how fast to take segment i (1 on the straight)
function roundRoute(pts,R){const out=[pts[0]],k=[1];
 for(let i=1;i<pts.length-1;i++){const p=pts[i],a=pts[i-1],b=pts[i+1],la=Math.hypot(p[0]-a[0],p[1]-a[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]);
  if(la<1||lb<1){out.push(p);k.push(1);continue}
  const ux=(p[0]-a[0])/la,uy=(p[1]-a[1])/la,vx=(b[0]-p[0])/lb,vy=(b[1]-p[1])/lb,cr=ux*vy-uy*vx,th=Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy)));
  if(th<.03){out.push(p);k.push(1);continue}
  const tn=Math.tan(Math.min(th,3.05)/2),t=Math.min(R*tn,la/2,lb/2),r=t/tn,sg=cr>=0?1:-1,
   sx=p[0]-ux*t,sy=p[1]-uy*t,cx=sx-uy*r*sg,cy=sy+ux*r*sg,a0=Math.atan2(sy-cy,sx-cx),m=Math.max(2,Math.ceil(th/.07)),slow=Math.max(.4,Math.min(1,Math.sqrt(r/700)));
  out.push([sx,sy]);k.push(1);
  for(let j=1;j<=m;j++){const g=a0+sg*th*j/m;out.push([cx+Math.cos(g)*r,cy+Math.sin(g)*r]);k.push(slow)}}
 out.push(pts[pts.length-1]);k.push(1);out._k=k;return out}
const lenOf=path=>path.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-path[i][0],q[1]-path[i][1]),0);for(const L of LINES)L.len=lenOf(L.path);
const marketDist=(px,py)=>Math.min(...MARKET.slice(1).map((q,i)=>segDist(px,py,MARKET[i][0],MARKET[i][1],q[0],q[1])));
const isOpen=(px,py)=>PLAZAS.some(r=>inside(px,py,r))||marketDist(px,py)<MARKET_W/2;
const inBuilding=(px,py,m=60)=>BUILDINGS.some(r=>inside(px,py,r,m));
// ---------- the walkable grid (0 = open, 1 = house, 2 = anything else solid), 10 px cells ----------
// Ninety million cells, so four of them share a byte. Cell k = j * GW + i
const GRID=new Uint8Array(GW*GH+3>>2);
const gridAt=k=>GRID[k>>2]>>((k&3)<<1)&3,gridSet=(k,v)=>{const b=k>>2,s=(k&3)<<1;GRID[b]=GRID[b]&~(3<<s)|v<<s},
 gridFill=(v,a,b)=>{while(a<b&&a&3)gridSet(a++,v);while(b>a&&b&3)gridSet(--b,v);if(b>a)GRID.fill(v*85,a>>2,b>>2)};   // cells a up to b (b not included)
function fillRect(r,v){const x0=Math.max(0,Math.floor((r.x-GX0)/CELL)),x1=Math.min(GW-1,Math.floor((r.x+r.w-GX0)/CELL)),y0=Math.max(0,Math.floor((r.y-GY0)/CELL)),y1=Math.min(GH-1,Math.floor((r.y+r.h-GY0)/CELL));
 for(let j=y0;j<=y1;j++)gridFill(v,j*GW+x0,j*GW+x1+1)}
function fillCapsule(a,b,c,d,w,v){const r=w/2,x0=Math.max(0,Math.floor((Math.min(a,c)-r-GX0)/CELL)),x1=Math.min(GW-1,Math.ceil((Math.max(a,c)+r-GX0)/CELL)),y0=Math.max(0,Math.floor((Math.min(b,d)-r-GY0)/CELL)),y1=Math.min(GH-1,Math.ceil((Math.max(b,d)+r-GY0)/CELL));
 const dx=c-a,dy=d-b,l=dx*dx+dy*dy,rr=r*r;   // every cell whose middle is nearer the line than r (segDist, written out: this runs for millions of cells)
 for(let j=y0;j<=y1;j++){const v0=j*CELL+5+GY0-b;for(let i=x0,k=j*GW+x0;i<=x1;i++,k++){const u=i*CELL+5+GX0-a;let q=l?(u*dx+v0*dy)/l:0;q=q<0?0:q>1?1:q;const e=u-dx*q,f=v0-dy*q;if(e*e+f*f<rr)gridSet(k,v)}}}
function fillCircle(px,py,r,v){fillCapsule(px,py,px,py,r*2,v)}
function fillOutside(){for(let j=0;j<GH;j++){const py=j*CELL+5+GY0,xs=[];   // scanline fill of everything beyond Dharavi's edge
 for(let i=0,k=EDGE.length-1;i<EDGE.length;k=i++){const [a,b]=EDGE[i],[d,e]=EDGE[k];if((b>py)!==(e>py))xs.push((d-a)*(py-b)/(e-b)+a)}xs.sort((p,q)=>p-q);
 let from=GX0;for(let n=0;n<xs.length;n+=2){fillRow(j,from,xs[n]);from=xs[n+1]}fillRow(j,from,WORLD.w)}}
function fillRow(j,x0,x1){const a=Math.max(0,Math.ceil((x0-5-GX0)/CELL)),b=Math.min(GW-1,Math.floor((x1-5-GX0)/CELL));if(b>=a)gridFill(2,j*GW+a,j*GW+b+1)}
function worldBlocked(a,b,r=R){
 if(a<BOUNDS.l+r||a>BOUNDS.r-r||b<BOUNDS.t+r||b>BOUNDS.b-r)return true;
 if(typeof lodgeGateShut==='function'&&lodgeGateShut(a,b,r))return true;   // the gate on the Himshikhar Trail (js/lodge.js)
 if(gridAt(Math.floor((b-GY0)/CELL)*GW+Math.floor((a-GX0)/CELL)))return true;   // the cell the point is in (tiny radii would otherwise slip between cell centres)
 const i0=Math.floor((a-r-GX0)/CELL),i1=Math.floor((a+r-GX0)/CELL),j0=Math.floor((b-r-GY0)/CELL),j1=Math.floor((b+r-GY0)/CELL);
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(gridAt(j*GW+i)&&Math.hypot(i*CELL+5+GX0-a,j*CELL+5+GY0-b)<r)return true;
 return false}
// ---------- everything that gets painted ----------
const OBJECTS=[],HOUSES=[],GULLIES=[];
function add(o){OBJECTS.push(o);return o}
// ---------- 1. the maze of gullies ----------
const XS=[],YS=[];
for(let v=60;v<DHW;v+=300+rand()*130)XS.push(v);
for(let v=60;v<DHH;v+=300+rand()*130)YS.push(v);
const NX=XS.length,NY=YS.length,NODES=[];
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const px=XS[i]+(rand()-.5)*110,py=YS[j]+(rand()-.5)*110;
 NODES.push({i,j,x:px,y:py,dead:inBuilding(px,py)||!inDharavi(px,py),open:isOpen(px,py)})}
const node=(i,j)=>i<0||j<0||i>=NX||j>=NY?null:NODES[j*NX+i];
const crossesBuilding=(a,b)=>{for(let q=0;q<=1;q+=.05)if(inBuilding(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,40))return true;return false};
const linked=new Set(),key=(a,b)=>a.j*NX+a.i<b.j*NX+b.i?(a.j*NX+a.i)+':'+(b.j*NX+b.i):(b.j*NX+b.i)+':'+(a.j*NX+a.i);
{ // randomised depth-first search: one long winding tree, full of dead ends
 const near=NODES.filter(n=>!n.dead).reduce((m,n)=>Math.hypot(n.x-OUTSIDE.x,n.y-OUTSIDE.y)<Math.hypot(m.x-OUTSIDE.x,m.y-OUTSIDE.y)?n:m);
 const seen=new Set([near]),stack=[near];
 while(stack.length){const n=stack[stack.length-1];
  const next=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>node(n.i+a,n.j+b)).filter(m=>m&&!m.dead&&!seen.has(m)&&!crossesBuilding(n,m));
  if(!next.length){stack.pop();continue}
  const m=next[Math.floor(rand()*next.length)];seen.add(m);linked.add(key(n,m));stack.push(m)}
 for(const n of NODES)for(const [a,b] of [[1,0],[0,1]]){const m=node(n.i+a,n.j+b);   // a few extra links make loops
  if(m&&!n.dead&&!m.dead&&!linked.has(key(n,m))&&rand()<.13&&!crossesBuilding(n,m))linked.add(key(n,m))}
 // no swastika-like shapes: a crossroads whose four arms all bend the same way (either direction) gets one bend cut,
 // and anything that comes loose is joined back on by a different gully. Repeat until there are none left anywhere.
 const D=[[0,-1],[1,0],[0,1],[-1,0]],has=(a,b)=>a&&b&&linked.has(key(a,b));
 const pinwheel=c=>{if(c.dead)return null;for(const turn of [1,3]){const arms=[];
  for(let k=0;k<4;k++){const n=node(c.i+D[k][0],c.j+D[k][1]);if(!has(c,n))break;const t=node(n.i+D[(k+turn)%4][0],n.j+D[(k+turn)%4][1]);if(!has(n,t))break;arms.push([n,t])}
  if(arms.length===4)return arms}return null};
 const nbrs=u=>D.map(([a,b])=>node(u.i+a,u.j+b)).filter(v=>v&&!v.dead);
 const spread=(from,stop)=>{const seen=new Set([from]),q=[from];while(q.length){const u=q.pop();for(const v of nbrs(u))if(!seen.has(v)&&has(u,v)&&!(stop&&stop(u,v))){seen.add(v);q.push(v)}}return seen};
 for(let pass=0;pass<50;pass++){let fixed=0;
  for(const c of NODES){const arms=pinwheel(c);if(!arms)continue;fixed++;
   const [n,t]=arms[0];linked.delete(key(n,t));
   const main=spread(near);if(main.has(t))continue;
   const loose=spread(t);let joined=false;
   for(const u of loose){for(const v of nbrs(u))if(main.has(v)&&!(u===t&&v===n)&&!crossesBuilding(u,v)){linked.add(key(u,v));joined=true;break}if(joined)break}
   if(!joined)linked.add(key(n,t))}   // nothing else to join to: put it back rather than strand anyone
  if(!fixed)break}
}
for(const k of linked){const [p,q]=k.split(':').map(Number),a=NODES[p],b=NODES[q];
 if(a.open&&b.open)continue;                                       // both ends already on open ground
 GULLIES.push({a,b,w:72+rand()*44,seed:Math.floor(rand()*1e6)})}
// little connecting gullies from doors and plazas to the nearest junction
function connect(px,py){const n=NODES.filter(m=>!m.dead&&!m.open).reduce((m,n)=>Math.hypot(n.x-px,n.y-py)<Math.hypot(m.x-px,m.y-py)?n:m);
 GULLIES.push({a:{x:px,y:py},b:n,w:100,door:1,seed:Math.floor(rand()*1e6)})}
connect(OUTSIDE.x,OUTSIDE.y+60);connect(STATION_DOOR.x+200,STATION_DOOR.y);
const towardGovandi=(px,py)=>segDist(px,py,EDGE[2][0],EDGE[2][1],EDGE[3][0],EDGE[3][1]);
{ // no wall on the Govandi side: about half the junctions near it send a gully on through, so the slum runs into the town
 const [a,b]=[EDGE[2],EDGE[3]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l;   // pointing east, into Govandi
 for(const n of NODES)if(!n.dead&&towardGovandi(n.x,n.y)<480&&rnd(n.i*31+n.j*17)<.55){const d=towardGovandi(n.x,n.y)+260;
  GULLIES.push({a:n,b:{x:n.x+nx*d,y:n.y+ny*d},w:90+rnd(n.i+n.j*7)*40,seed:n.i*1000+n.j})}}
// ---------- 2. houses: every block between gullies is filled, back to back ----------
const SHOP_WORDS=['चाय','किराना','मोबाइल','TAILOR','LEATHER','वड़ा पाव','PAPAD','दवाई','SCRAP','पान','PLASTIC','BAKERY','JUICE','ZARI WORK','KIRANA','SALOON','STEEL','CHAPPAL'];
const shopWordAt=n=>SHOP_WORDS[((Math.floor(n)%SHOP_WORDS.length)+SHOP_WORDS.length)%SHOP_WORDS.length];   // any number will do: the shops north of the slum have negative places on the map
const PILLARS=[];
for(const L of LINES)for(let d=900;d<L.len;d+=1800){const p=along(L.path,d);if(inDharavi(p.x,p.y)&&!inside(p.x,p.y,STATION,100)&&!inside(p.x,p.y,NALA,100))PILLARS.push(p)}
const OUT=[];   // the outline itself is handled by fillOutside()
function fit(h){              // trim a house so it stops at yards, plazas, pillars, the nala and the walls; false if nothing useful is left
 const blocks=[...OUT.map(q=>[q,0]),...PLAZAS.map(q=>[q,0]),...BUILDINGS.map(q=>[q,40]),...PILLARS.map(p=>[{x:p.x-75,y:p.y-75,w:150,h:150},20]),[{x:0,y:NALA.y,w:WORLD.w,h:NALA.h},90]];
 for(let n=0;n<6;n++){const b=blocks.find(([q,m])=>hit(h,q,m));if(!b)break;const [q,m]=b;
  const cutL=q.x-m-h.x,cutR=h.x+h.w-(q.x+q.w+m),cutT=q.y-m-h.y,cutB=h.y+h.h-(q.y+q.h+m);   // the size left after each kind of cut
  const best=Math.max(cutL,cutR,cutT,cutB);if(best<100)return false;
  if(best===cutL)h.w=cutL;else if(best===cutR){h.x=q.x+q.w+m;h.w=cutR}else if(best===cutT)h.h=cutT;else{h.y=q.y+q.h+m;h.h=cutB}}
 if(h.w<100||h.h<100)return false;
 return true}
function split(r,depth){       // cut a block into 1-4 houses of uneven sizes
 if(depth>1||r.w*r.h<230*230||rand()<(depth?.55:.2))return[r];
 const q=.35+rand()*.3;
 return r.w>r.h?[...split({x:r.x,y:r.y,w:r.w*q,h:r.h},depth+1),...split({x:r.x+r.w*q,y:r.y,w:r.w*(1-q),h:r.h},depth+1)]
  :[...split({x:r.x,y:r.y,w:r.w,h:r.h*q},depth+1),...split({x:r.x,y:r.y+r.h*q,w:r.w,h:r.h*(1-q)},depth+1)]}
for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){
 const a=node(i,j),b=node(i+1,j),c=node(i,j+1),d=node(i+1,j+1);
 const blk={x:Math.min(a.x,c.x),y:Math.min(a.y,b.y),w:Math.max(b.x,d.x)-Math.min(a.x,c.x),h:Math.max(c.y,d.y)-Math.min(a.y,b.y)};
 for(const p of split(blk,0)){const h={...p,seed:Math.floor(rand()*1e6),two:rand()>.7};
  if(fit(h)){HOUSES.push(h);fillRect(h,1)}}}
// shops: a house edge right on a road gets an awning and a sign
for(const h of HOUSES)for(const r of ROADS){
 if(!r.v&&h.x+h.w>r.x&&h.x<r.x+r.w){if(Math.abs(r.y-(h.y+h.h))<3)h.shop='down';else if(Math.abs(h.y-(r.y+r.h))<3)h.shop='up'}
 if(r.v&&h.y+h.h>r.y&&h.y<r.y+r.h){if(Math.abs(r.x-(h.x+h.w))<3)h.shop='right';else if(Math.abs(h.x-(r.x+r.w))<3)h.shop='left'}
 if(h.shop&&!h.word)h.word=SHOP_WORDS[h.seed%SHOP_WORDS.length]}
// ---------- 3. carve the gullies, then put back the nala and everything solid ----------
// first make the maze easier to get about in: main lanes, fewer dead ends, more room (js/lanes.js)
const GUN_SPOT=NODES.reduce((m,n)=>Math.hypot(n.x-14327,n.y-10272)<Math.hypot(m.x-14327,m.y-10272)?n:m);   // Ramu's back room is at the end of this gully (js/guns.js): it must stay a dead end
{const bridge=i=>FOOTBRIDGES[i]+BRIDGE_W/2,over=x=>({raw:[[x,NALA.y-50],[x,NALA.y+NALA.h+50]]}),east=y=>{const a=EDGE[2],b=EDGE[3];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])};
 const intoNala=(a,b)=>{for(let q=0;q<=1;q+=.1)if(inside(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,NALA,40))return true;return false};
 const down=(name,i,gn,gs)=>({name,via:[gn,[bridge(i),gn[1]+500],[bridge(i),NALA.y-200],over(bridge(i)),[bridge(i),NALA.y+NALA.h+200],[bridge(i),gs[1]-300],gs]});
 const across=(name,via)=>{const [,y]=via[via.length-1];return{name,via:[...via,{raw:[[east(y)+260,y+30]]}]}};
 const E=easeMaze({name:'DHARAVI',nodes:NODES,NX,NY,linked,key,gullies:GULLIES,rr:prng(4242),keep:[GUN_SPOT],wet:n=>inside(n.x,n.y,NALA,40),crosses:(a,b)=>crossesBuilding(a,b)||intoNala(a,b),markets:[MARKET],
  places:[{name:'METRO STATION',x:STATION_DOOR.x,y:STATION_DOOR.y},{name:save.homeMoved?'OLD HOUSE':'HOME',home:1,x:OUTSIDE.x,y:OUTSIDE.y},{name:'MASJID',x:MOSQUE.x+MOSQUE.w/2,y:MOSQUE.y+MOSQUE.h+60},{name:'WATER TANK',link:1,x:TOILET.x+300,y:TOILET.y+TOILET.h+60},{name:'GOVANDI',x:east(4450)+260,y:4480},{name:'GOVANDI',x:east(10500)+260,y:10530},{name:'GOVANDI',x:east(15100)+260,y:15130}],
  lanes:[down('KOLI GULLY',1,[3164,3750],[3700,17900]),down('MASJID GULLY',4,[8512,2450],[9500,17750]),down('DHOBI GULLY',7,[13400,1350],[13900,17600]),down('TANKI GULLY',11,[19880,1850],[20200,16500]),
   across('KUMBHAR GULLY',[[1000,4550],[23700,4450]]),across('STATION GULLY',[[900,10100],[6200,10100],[STATION_DOOR.x+200,STATION_DOOR.y],[OUTSIDE.x,OUTSIDE.y+60],[14327,10650],[23700,10500]]),
   across('CHAMDA GULLY',[[2300,15850],[MOSQUE.x+350,MOSQUE.y+MOSQUE.h+250],[20175,15600],[23700,15100]])]});
 window.PINWHEELS_LEFT=E.lost;
 for(const g of GULLIES)if(g.door){const L=E.lanes.find(l=>l.pts.includes(g.b));if(L){g.main=L;g.w=160}}}
// gullies widen near the town
for(const g of GULLIES){const d=towardGovandi((g.a.x+g.b.x)/2,(g.a.y+g.b.y)/2);if(d<2500&&!g.main)g.w+=50*(1-d/2500)}
for(const g of GULLIES)fillCapsule(g.a.x,g.a.y,g.b.x,g.b.y,g.w,0);
for(let i=1;i<MARKET.length;i++)fillCapsule(MARKET[i-1][0],MARKET[i-1][1],MARKET[i][0],MARKET[i][1],MARKET_W,0);
{let a=NALA.x;const gaps=FOOTBRIDGES.map(x0=>[x0,x0+BRIDGE_W]);
 for(const [l,r] of gaps){if(l>a)fillRect({x:a,y:NALA.y,w:l-a,h:NALA.h},2);a=Math.max(a,r)}fillRect({x:a,y:NALA.y,w:NALA.x+NALA.w-a,h:NALA.h},2)}
for(const b of BUILDINGS)fillRect(b,2);
fillOutside();
govandiBuild();   // the middle-class town over the east wall (js/govandi.js)
countryBuild();   // the outskirts north of it, on the coast (js/country.js)
// the metro runs underground now: the pillar spots are kept (the gullies were laid out round them) but nothing stands there
// where each gully crosses the line of stalls: those spots stay open so the gully runs straight into the market
const MOUTHS=[];for(const g of GULLIES){const len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y);let last=null;
 for(let t=0;t<=len;t+=8){const px=g.a.x+(g.b.x-g.a.x)*t/len,py=g.a.y+(g.b.y-g.a.y)*t/len;
  if(Math.abs(marketDist(px,py)-(MARKET_W/2-48))<10&&(!last||Math.hypot(px-last.x,py-last.y)>60)){last={x:px,y:py,r:g.w/2+110};MOUTHS.push(last)}}
 if(!last)for(let t=0;t<=len;t+=8){const px=g.a.x+(g.b.x-g.a.x)*t/len,py=g.a.y+(g.b.y-g.a.y)*t/len;   // a gully that only grazes the market's edge:
  if(marketDist(px,py)<MARKET_W/2+g.w/2&&(!last||Math.hypot(px-last.x,py-last.y)>60)){last={x:px,y:py,r:g.w/2+110};MOUTHS.push(last)}}}   // keep the whole stretch where it touches open
const STALLS=[];   // carts and stalls crammed along both sides of the market gully
const STALL_WORDS=['चाय','किराना','HARDWARE','सब्ज़ी','TAILOR','LEATHER','वड़ा पाव','PAPAD','दवाई','पान','PLASTIC','JUICE','ZARI','CHAPPAL','STEEL','फल','मछली','BANGLES'];
for(let i=1;i<MARKET.length;i++){const [a,b]=MARKET[i-1],[c,d]=MARKET[i],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux;
 for(const side of [-1,1])for(let t=60+rand()*80;t<len-60;t+=170+rand()*110){if(rand()<.12)continue;   // the odd gap leads off into a gully
  const off=side*(MARKET_W/2-48),cx=a+ux*t+nx*off,cy=b+uy*t+ny*off,s={x:cx,y:cy,ang:Math.atan2(uy,ux),side,seed:Math.floor(rand()*1e6)};
  if(inside(cx,cy,NALA,60)||!inDharavi(cx,cy))continue;
  if(MOUTHS.some(m=>Math.hypot(cx-m.x,cy-m.y)<m.r))continue;   // never block a gully where it opens into the market
  STALLS.push(s);fillCapsule(cx-ux*62,cy-uy*62,cx+ux*62,cy+uy*62,84,2)}}
const COWS=[];
{ // cows rest at the dead ends of gullies, where they are in nobody's way
 const cnt=new Map(),k=q=>Math.round(q.x)+','+Math.round(q.y);for(const g of GULLIES)for(const q of [g.a,g.b])cnt.set(k(q),(cnt.get(k(q))||0)+1);
 const ends=[];for(const g of GULLIES)for(const [q,o] of [[g.a,g.b],[g.b,g.a]]){if(g.main||cnt.get(k(q))!==1||!inDharavi(q.x,q.y)||marketDist(q.x,q.y)<900)continue;
  const len=Math.hypot(q.x-o.x,q.y-o.y)||1,ux=(q.x-o.x)/len,uy=(q.y-o.y)/len,cx=q.x-ux*30,cy=q.y-uy*30;
  if(len>400&&!worldBlocked(cx,cy,30)&&Math.hypot(cx-OUTSIDE.x,cy-OUTSIDE.y)>600)ends.push({x:cx,y:cy,turn:Math.atan2(uy,ux)})}
 for(let n=0;COWS.length<12&&n<400;n++){const e=ends[Math.floor(rand()*ends.length)];if(!e||COWS.some(o=>Math.hypot(o.x-e.x,o.y-e.y)<1800))continue;
  const c={...e,seed:n};COWS.push(c);fillCircle(e.x,e.y,40,2)}}
{ // make sure nothing is walled off: dig a crooked gully from any cut-off pocket back to the rest, through houses only
 const C=20,CW=DHW/C,CH=DHH/C,ok=new Uint8Array(CW*CH),hard=new Uint8Array(CW*CH),comp=new Int32Array(CW*CH).fill(-1);
 for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const px=i*C+10,py=j*C+10;ok[j*CW+i]=worldBlocked(px,py,R+8)?0:1;   // a little wider than the player, so pinch points do not count
  hard[j*CW+i]=gridAt(Math.floor((py-GY0)/CELL)*GW+Math.floor((px-GX0)/CELL))===2||(()=>{for(const d of [-60,0,60])for(const e of [-60,0,60]){const g=gridAt(Math.floor((py+e-GY0)/CELL)*GW+Math.floor((px+d-GX0)/CELL));if(g===2)return 1}return 0})()}
 const groups=[];
 for(let k=0;k<CW*CH;k++)if(ok[k]&&comp[k]<0){const id=groups.length,cells=[k];comp[k]=id;for(let n=0;n<cells.length;n++){const c=cells[n];for(const kk of [c+1,c-1,c+CW,c-CW])if(ok[kk]&&comp[kk]<0){comp[kk]=id;cells.push(kk)}}groups.push(cells)}
 const main=comp[Math.floor(OUTSIDE.y/C)*CW+Math.floor(OUTSIDE.x/C)];
 for(const [id,cells] of groups.entries()){if(id===main||cells.length<4)continue;
  const from=new Int32Array(CW*CH).fill(-1);let q=[...cells],end=-1;for(const c of cells)from[c]=c;
  while(q.length&&end<0){const nq=[];for(const c of q){for(const kk of [c+1,c-1,c+CW,c-CW]){if(from[kk]>=0||hard[kk])continue;from[kk]=c;if(comp[kk]===main){end=kk;break}nq.push(kk)}if(end>=0)break}q=nq}
  if(end<0)continue;
  const path=[];for(let c=end;from[c]!==c;c=from[c])path.push(c);path.push(cells.find(c=>from[c]===c&&true)||path[path.length-1]);
  const pts=path.filter((c,i)=>i===0||i===path.length-1||i%6===0).map(c=>({x:(c%CW)*C+10,y:Math.floor(c/CW)*C+10}));
  for(let i=1;i<pts.length;i++){const g={a:pts[i-1],b:pts[i],w:84,seed:Math.floor(rand()*1e6)};GULLIES.push(g);fillCapsule(g.a.x,g.a.y,g.b.x,g.b.y,g.w,0)}
  for(const c of path)comp[c]=main;for(const c of cells)comp[c]=main}}
// ---------- 4. people, decorations, traffic ----------
const SHIRTS=['#c0392b','#e8d6a8','#2f6f8f','#d98c2b','#6a4c93','#3a7d44','#f2f2e6','#8a2f5a','#d4b106','#4a6fa5','#e86a8a','#2a2a2a'];
const look=()=>({shirt:SHIRTS[Math.floor(rand()*SHIRTS.length)],saree:rand()>.6,hair:rand()>.85?'#9a9a9a':'#17110d',kid:rand()>.85,v:50+rand()*45,ph:rand()*1e4});
const clear=(a,b,c,d,r)=>{for(let q=0;q<=1;q+=40/Math.max(40,Math.hypot(c-a,d-b)))if(worldBlocked(a+(c-a)*q,b+(d-b)*q,r))return false;return true};
const PEOPLE=[];
for(const g of GULLIES)if(rand()<(g.main?.7:.35)&&clear(g.a.x,g.a.y,g.b.x,g.b.y,20))PEOPLE.push({a:g.a,b:g.b,...look()});
for(let i=1;i<MARKET.length;i++){const [a,b]=MARKET[i-1],[c,d]=MARKET[i];for(let n=0;n<5;n++){const o=(rand()-.5)*60,len=Math.hypot(c-a,d-b),nx=-(d-b)/len*o,ny=(c-a)/len*o;
 PEOPLE.push({a:{x:a+nx,y:b+ny},b:{x:c+nx,y:d+ny},...look()})}}
const BITS=[];   // things left in the gullies by the people who live there
for(const g of GULLIES){const len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y),n=Math.floor(len/120);
 for(let k=0;k<n;k++)if(rand()<.55){const q=(k+.5)/n,side=rand()>.5?1:-1,nx=-(g.b.y-g.a.y)/len,ny=(g.b.x-g.a.x)/len,off=side*(g.w/2-14);if(inside(g.a.x+(g.b.x-g.a.x)*q,g.a.y+(g.b.y-g.a.y)*q,NALA,20)||g.main&&k%2)continue;   // nothing on the footbridges, and less in the way on the main lanes
  BITS.push({x:g.a.x+(g.b.x-g.a.x)*q+nx*off,y:g.a.y+(g.b.y-g.a.y)*q+ny*off,kind:Math.floor(rand()*8),ang:Math.atan2(g.b.y-g.a.y,g.b.x-g.a.x),seed:Math.floor(rand()*1e6)})}}
const OVERHEAD=[];   // wires and washing lines strung across the gullies, tarps over the market
for(let i=1;i<MARKET.length;i++){const g={a:{x:MARKET[i-1][0],y:MARKET[i-1][1]},b:{x:MARKET[i][0],y:MARKET[i][1]},w:MARKET_W};for(let q=.05;q<1;q+=.09+rand()*.08)OVERHEAD.push({g,q,kind:rand()<.7?'tarp':'wire',seed:Math.floor(rand()*1e6),sag:rand()})}
for(const g of GULLIES){const len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y);for(let k=0;k<len/160;k++)if(rand()<.6)OVERHEAD.push({g,q:rand(),kind:rand()<.35&&!g.main?'wash':'wire',seed:Math.floor(rand()*1e6),sag:rand()})}
const CARS=[];
const KINDS=[{k:'auto',l:255,w:130,v:430},{k:'auto',l:255,w:130,v:430},{k:'auto',l:255,w:130,v:430},{k:'taxi',l:360,w:150,v:520},{k:'bike',l:195,w:70,v:600},{k:'bus',l:1080,w:240,v:360},{k:'truck',l:750,w:240,v:330},{k:'car',l:390,w:165,v:560}];
for(const r of ROADS){const len=r.v?r.h:r.w,cw=(r.v?r.w:r.h)-r.kerb*2,sw=(cw-r.median)/2;
 // Mumbai drives on the left: eastbound and southbound traffic use the north and east halves
 const lanes=[[r.kerb+sw*.25,r.v?-1:1],[r.kerb+sw*.75,r.v?-1:1],[r.kerb+cw-sw*.75,r.v?1:-1],[r.kerb+cw-sw*.25,r.v?1:-1]];
 for(const [off,dir] of lanes)for(let s=rand()*800;s<len;s+=1300+rand()*1800){const K=KINDS[Math.floor(rand()*KINDS.length)];
  CARS.push({r,off,dir,s,...K,v:K.v*(.85+rand()*.3),col:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a'][Math.floor(rand()*5)]})}}
const CROSS=[];for(const a of ROADS)for(const b of ROADS)if(!a.v&&b.v&&hit(a,b)){const x0=Math.max(a.x,b.x),y0=Math.max(a.y,b.y);CROSS.push({x:x0,y:y0,w:Math.min(a.x+a.w,b.x+b.w)-x0,h:Math.min(a.y+a.h,b.y+b.h)-y0})}
function carPos(c){if(c.free)return{x:c.x,y:c.y,ang:c.ang};if(c.route){if(c._s!==c.s||c._r!==c.route){c._s=c.s;c._r=c.route;c._q=c.leg&&c.leg.pts===c.route?rnPose(c):along(c.route,c.s)}return c._q}   // Govandi's cars follow routes between gates (worked out once per move; only to be read, never changed)
const r=c.r;return r.v?{x:r.x+c.off,y:r.y+c.s,ang:c.dir>0?Math.PI/2:-Math.PI/2}:{x:r.x+c.s,y:r.y+c.off,ang:c.dir>0?0:Math.PI}}
function moveCars(dt){
 for(const c of CARS){const r=c.r,len=r.v?r.h:r.w,p=carPos(c),fx=Math.cos(p.ang),fy=Math.sin(p.ang);
  const ahead=(qx,qy,gap,half)=>{const dx=qx-p.x,dy=qy-p.y,f=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);return f>0&&f<gap&&side<half};
  const forMe=stopsForYou(c,ahead);   // stop for you, if he sees you in time (js/vehicles.js)
  let stop=forMe;
  if(!stop)for(const o of CARS)if(o!==c&&o.r===r&&o.off===c.off){const q=carPos(o);if(ahead(q.x,q.y,(c.l+o.l)/2+60,20)){stop=true;break}}
  if(!stop){const fx2=p.x+fx*(c.l/2+40),fy2=p.y+fy*(c.l/2+40);   // wait at a junction while cross traffic is in it
   for(const j of CROSS)if(inside(fx2,fy2,j)&&!inside(p.x,p.y,j)&&CARS.some(o=>o.r!==r&&(q=>inside(q.x,q.y,j,o.l/2))(carPos(o)))){stop=true;break}}
  c.honk=forMe;if(!stop&&!c.wrecked){c.s+=c.v*c.dir*dt;carHits(c)}
  if(c.s>len+1200)c.s=-1200;if(c.s<-1200)c.s=len+1200}}
// ---------- what gets painted into the tiles, in order ----------
for(const h of HOUSES)add({x:h.x-90,y:h.y-90,w:h.w+180,h:h.h+180,layer:2,draw:()=>drawHouse(h)});
for(const g of GULLIES){const b={x:Math.min(g.a.x,g.b.x)-g.w,y:Math.min(g.a.y,g.b.y)-g.w,w:Math.abs(g.b.x-g.a.x)+g.w*2,h:Math.abs(g.b.y-g.a.y)+g.w*2};
 add({...b,layer:3,draw:()=>gl([[g.a.x,g.a.y],[g.b.x,g.b.y]],'#211b15',g.w+22,'round')});
 add({...b,layer:g.main?4.1:4,draw:()=>drawGully(g)})}
for(let i=1;i<MARKET.length;i++){const [a,b]=MARKET[i-1],[c,d]=MARKET[i];add({x:Math.min(a,c)-MARKET_W,y:Math.min(b,d)-MARKET_W,w:Math.abs(c-a)+MARKET_W*2,h:Math.abs(d-b)+MARKET_W*2,layer:4.5,draw:()=>drawMarket(a,b,c,d)})}
for(const p of PLAZAS.slice(0,5))add({...p,layer:5,draw:()=>drawPlaza(p)});
add({...grow(COURT,40),layer:5,draw:()=>drawPlaza(COURT)});
add({...NALA,y:NALA.y-60,h:NALA.h+120,layer:6,draw:drawNala});
for(const b of BITS)add({x:b.x-120,y:b.y-120,w:240,h:240,layer:7,draw:()=>drawBit(b)});
for(const s of STALLS)add({x:s.x-120,y:s.y-120,w:240,h:240,layer:7,draw:()=>drawStall(s)});
for(const c of COWS)add({x:c.x-160,y:c.y-160,w:320,h:320,layer:7,draw:()=>drawCow(c)});
add({...grow(STATION,140),layer:8,draw:drawStation});add({...grow(MOSQUE,100),layer:8,draw:drawMosque});
add({...grow(TOILET,60),layer:8,draw:drawToilet});add({...grow(TANK,120),layer:8,draw:drawTank});add({...grow(HOME,90),layer:8,draw:drawHome});
add({x:GX0,y:GY0,w:WORLD.w-GX0,h:WORLD.h-GY0,layer:9,draw:drawOutside});
add({x:0,y:0,w:WORLD.w,h:GOV_H,layer:10,draw:drawSigns});
mainlandBuild();   // everything north of here, on the mainland (js/mainland.js)
govandiPeople();countryPeople();mainlandPeople();southPeople();
roadNetBuild();   // every road joined up, junctions given lights, roundabouts or stop signs, and the traffic put on them (js/roads.js)
cornerShopsBuild();   // shops round the towns, each with an inside (js/corners.js)
mainlandSolids();   // the flyover's pillars and the garden fountain (js/mainland.js)
clearStumps([...HOUSES,...(MAIN?MAIN.slums.flatMap(S=>S.houses):[])]);lanesFinish();   // the slums' main lanes: direction boards and lamps (js/lanes.js)
OBJECTS.forEach((o,i)=>o.i=i);
const TILE_OBJ=new Map();
for(const o of OBJECTS)for(let i=Math.max(Math.floor(GX0/TILE),Math.floor(o.x/TILE));i<=Math.min(Math.floor(WORLD.w/TILE),Math.floor((o.x+o.w)/TILE));i++)for(let j=Math.max(Math.floor(GY0/TILE),Math.floor(o.y/TILE));j<=Math.min(Math.floor(WORLD.h/TILE),Math.floor((o.y+o.h)/TILE));j++){
 const k=i+','+j;if(!TILE_OBJ.has(k))TILE_OBJ.set(k,[]);TILE_OBJ.get(k).push(o)}
for(const list of TILE_OBJ.values())list.sort((a,b)=>a.layer-b.layer||a.i-b.i);
const BIG=1024,OVER_GRID=new Map(),PEOPLE_GRID=new Map();   // to find what is near the camera quickly
const fileUnder=(m,px,py,o)=>{const k=Math.floor(px/BIG)+','+Math.floor(py/BIG);if(!m.has(k))m.set(k,[]);m.get(k).push(o)};
for(const o of OVERHEAD)fileUnder(OVER_GRID,o.g.a.x+(o.g.b.x-o.g.a.x)*o.q,o.g.a.y+(o.g.b.y-o.g.a.y)*o.q,o);
for(const p of PEOPLE)fileUnder(PEOPLE_GRID,(p.a.x+p.b.x)/2,(p.a.y+p.b.y)/2,p);
const NEAR_AT=new Map(),nearCam=m=>nearBox(m,camX-BIG,camY-BIG,camX+W+BIG,camY+H+BIG);   // the last answer for each: the list only changes when the view moves on to other squares
function nearBox(m,x0,y0,x1,y1){const i0=Math.floor(x0/BIG),i1=Math.floor(x1/BIG),j0=Math.floor(y0/BIG),j1=Math.floor(y1/BIG);let L=NEAR_AT.get(m);if(!L)NEAR_AT.set(m,L=[]);
 for(const q of L)if(q.i0===i0&&q.i1===i1&&q.j0===j0&&q.j1===j1)return q.out;
 const out=[];for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const a=m.get(i+','+j);if(a)for(const o of a)out.push(o)}L.unshift({i0,i1,j0,j1,out});L.length=Math.min(L.length,3);return out}
// ---------- tiles ----------
const tiles=new Map(),TILE_AT={x:0,y:0};let tileK=0,G=null;   // TILE_AT: the tile being painted
function tileCanvas(i,j){
 const k=Math.min(2.5,Math.max(1,S));if(k!==tileK){tiles.clear();tileK=k}   // painted at exactly the screen's scale: drawn 1:1, never stretched
 const id=i+','+j;let t=tiles.get(id);
 if(t){tiles.delete(id);tiles.set(id,t);return t}
 t=document.createElement('canvas');t.width=t.height=Math.ceil(TILE*k);
 G=t.getContext('2d');G.scale(k,k);G.translate(-i*TILE,-j*TILE);TILE_AT.x=i*TILE;TILE_AT.y=j*TILE;cullable(G);G._mv=0;
 G.fillStyle='#5f5444';G.fillRect(i*TILE,j*TILE,TILE,TILE);CULL=TILE_AT;
 for(const o of TILE_OBJ.get(id)||[])o.draw();
 CULL=null;G=null;tiles.set(id,t);if(tiles.size>Math.max(30,Math.floor(1.6e8/(t.width*t.height*4))))tiles.delete(tiles.keys().next().value);   // about 160 MB of tiles at most
 return t}
// drawing helpers for the current target (a tile while painting, the screen otherwise)
// While a tile is being painted, shapes that fall wholly outside it are skipped (big things like a town's roads are
// painted once per tile). Only while nothing has moved or turned the canvas: then coordinates are world coordinates.
let CULL=null;   // the tile being painted, while shapes may be skipped
let TSZ=TILE;    // how big that tile is: the 3D view (js/3d/ground.js) paints the same ground in bigger and smaller squares
let G3=0;        // painting the ground for the 3D view: no painted shadows (the sun casts real ones) and no specks smaller than this
const shadowy=c=>typeof c==='string'&&c.startsWith('rgba(0,0,0,')&&parseFloat(c.slice(11))>=.2;
const off=(l,t,r,b)=>CULL&&!G._mv&&(r<CULL.x-4||l>CULL.x+TSZ+4||b<CULL.y-4||t>CULL.y+TSZ+4);
const tileSel=(list,m)=>CULL?list.filter(r=>!(r.x+r.w<CULL.x-m||r.x>CULL.x+TSZ+m||r.y+r.h<CULL.y-m||r.y>CULL.y+TSZ+m)):list;   // just the ones near the tile
function cullable(g){g._mv=0;const st=[],sv=g.save,rs=g.restore;g.save=function(){st.push(this._mv);sv.call(this)};g.restore=function(){this._mv=st.length?st.pop():0;rs.call(this)};
 for(const m of ['translate','rotate','scale','transform','setTransform']){const f=g[m];g[m]=function(...a){this._mv=1;return f.apply(this,a)}}return g}
const G3BOARDS=new Set(['#2b3a52','#14213d','#7a1a1a','#0d47a1','#1c2f6a','#16161a','#0f2a4a','#5c8fd6']);   // signboards: they stand up in 3D, so the ground goes without them
const gr=(a,b,w,h,c)=>{if(G3&&(Math.max(Math.abs(w),Math.abs(h))<G3||G3BOARDS.has(c)||Math.min(Math.abs(w),Math.abs(h))>50&&shadowy(c)))return;if(off(Math.min(a,a+w),Math.min(b,b+h),Math.max(a,a+w),Math.max(b,b+h)))return;G.fillStyle=c;G.fillRect(a,b,w,h)};
const gd=(a,b,r,c)=>{if(G3&&(r*2<G3||r>13&&shadowy(c)))return;if(off(a-r,b-r,a+r,b+r))return;G.fillStyle=c;G.beginPath();G.arc(a,b,Math.max(0,r),0,7);G.fill()};
const ge=(a,b,rx,ry,rot,c)=>{const m=Math.max(rx,ry);if(G3&&(m*2<G3||m>13&&shadowy(c)))return;if(off(a-m,b-m,a+m,b+m))return;G.fillStyle=c;G.beginPath();G.ellipse(a,b,rx,ry,rot,0,7);G.fill()};
const ptsOff=(pts,m)=>{if(!CULL||G._mv)return false;let l=1e9,t=1e9,r=-1e9,bt=-1e9;for(const p of pts){if(p[0]<l)l=p[0];if(p[0]>r)r=p[0];if(p[1]<t)t=p[1];if(p[1]>bt)bt=p[1]}return off(l-m,t-m,r+m,bt+m)};
const gp=(pts,c)=>{if(ptsOff(pts,0))return;G.fillStyle=c;G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.fill()};
const gl=(pts,c,w,cap='butt')=>{if(ptsOff(pts,w))return;G.strokeStyle=c;G.lineWidth=w;G.lineCap=cap;G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.stroke()};
const gt=(s,a,b,size,c,align='center',max)=>{if(G3&&!(typeof c==='string'&&c.startsWith('rgba(')&&parseFloat(c.slice(c.lastIndexOf(',')+1))<.34))return;G.font=`bold ${size}px system-ui,"Noto Sans Devanagari",sans-serif`;G.textAlign=align;G.fillStyle=c;G.fillText(s,a,b,max)};
const speck=(r,n,cols,seed,size=[4,10])=>{for(let i=0;i<n;i++){const s=seed+i;gr(r.x+rnd(s)*r.w,r.y+rnd(s+.3)*r.h,size[0]+rnd(s+.6)*size[1],size[0]*.6,cols[i%cols.length])}};
// ---------- painting the static world ----------
const ROOFS=['#8e8a80','#7a6a5a','#3f5f7d','#a7a395','#4f6b4a','#8a5a45','#6e675f','#2f4f6f','#9a8a6a'];
function drawHouse(h){if(!h.kind&&rnd(h.seed+99)<.85-towardGovandi(h.x+h.w/2,h.y+h.h/2)/2900){drawSmallHouse({...h,face:'down'});return}   // more pucca houses near Govandi
 const {x:a,y:b,w,h:hh,seed:s}=h,k=Math.floor(rnd(s)*ROOFS.length),roof=ROOFS[k];
 gr(a+(h.two?60:24),b+(h.two?60:24),w,hh,'rgba(0,0,0,.35)');gr(a,b,w,hh,roof);
 const tarp=k===2||k===4||k===7;
 if(tarp)for(let i=0;i<4;i++)gl([[a+rnd(s+i)*w,b],[a+rnd(s+i+9)*w,b+hh]],'rgba(20,30,40,.3)',8);
 else{const vert=rnd(s+5)>.5;for(let r=12;r<(vert?w:hh);r+=26)vert?gr(a+r,b,7,hh,'rgba(0,0,0,.13)'):gr(a,b+r,w,7,'rgba(0,0,0,.13)')}
 if(rnd(s+6)>.6){const pw=w*(.3+rnd(s+7)*.4),ph=hh*(.3+rnd(s+8)*.4);gr(a+rnd(s+9)*(w-pw),b+rnd(s+10)*(hh-ph),pw,ph,ROOFS[(k+3)%ROOFS.length])}   // a patch of different sheet
 G.strokeStyle='rgba(0,0,0,.45)';G.lineWidth=5;G.strokeRect(a,b,w,hh);
 for(let i=0;i<5;i++)gr(a+rnd(s*3+i)*(w-40),b+rnd(s*5+i)*(hh-20),14+rnd(s+i*7)*34,10,'rgba(110,52,20,.42)');
 for(let i=0;i<Math.max(1,w*hh/40000);i++){const px=a+30+rnd(s+i*11)*(w-60),py=b+30+rnd(s+i*13)*(hh-60);
  if(rnd(s+i+40)>.45){gd(px,py,27,'#171513');gd(px,py,11,'#5a5148')}else{gr(px-24,py-12,48,24,'#7a4636');gr(px-24,py-12,48,4,'#a0644a')}}   // tyres and bricks
 const q=rnd(s+77);
 if(q>.82){gd(a+w-60,b+60,45,'#17161f');gd(a+w-60,b+60,30,'#2b2a36');gd(a+w-60,b+60,10,'#17161f')}                         // black water tank
 else if(q>.7){ge(a+50,b+55,32,24,.5,'#d9d3e8');gl([[a+50,b+55],[a+68,b+80]],'#26142f',5)}                                  // dish antenna
 else if(q<.08)for(let i=0;i<3;i++){gd(a+45+i*42,b+45,18,'#5a3a22');gd(a+45+i*42,b+40,15,'#4f8a3f')}                         // tulsi pots
 if(h.two){gr(a,b,w,8,'rgba(255,255,255,.16)');gr(a,b,8,hh,'rgba(255,255,255,.1)')}
 if(h.shop)drawShop(h)}
function drawShop(h){const {x:a,y:b,w,h:hh,seed:s}=h,awn=['#c0392b','#2f6f8f','#d98c2b','#3a7d44'][s%4];
 const strip=(ax,ay,aw,ah,vert)=>{gr(ax,ay,aw,ah,awn);for(let i=0;i<(vert?ah:aw);i+=48)vert?gr(ax,ay+i,aw,24,'rgba(255,255,255,.35)'):gr(ax+i,ay,24,ah,'rgba(255,255,255,.35)')};
 const sign=(cx,cy,len,rot)=>{G.save();G.translate(cx,cy);G.rotate(rot);gr(-len/2,-30,len,60,'#e8d6a0');G.strokeStyle='#4a1c14';G.lineWidth=3;G.strokeRect(-len/2,-30,len,60);gt(h.word,0,14,38,'#4a1c14','center',len-20);G.restore()};
 if(h.shop==='down'){strip(a+6,b+hh,w-12,70);sign(a+w/2,b+hh-50,Math.min(w-30,380),0)}
 else if(h.shop==='up'){strip(a+6,b-70,w-12,70);sign(a+w/2,b+50,Math.min(w-30,380),0)}
 else if(h.shop==='right'){strip(a+w,b+6,70,hh-12,1);sign(a+w-50,b+hh/2,Math.min(hh-30,380),-Math.PI/2)}
 else{strip(a-70,b+6,70,hh-12,1);sign(a+50,b+hh/2,Math.min(hh-30,380),Math.PI/2)}}
function drawGully(g){const {a,b,w,seed:s}=g;if(g.main){drawLane(g);return}
 gl([[a.x,a.y],[b.x,b.y]],'#4f463a',w,'round');
 const len=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len,side=rnd(s)>.5?1:-1,o=side*(w/2-9);
 gl([[a.x+nx*o,a.y+ny*o],[b.x+nx*o,b.y+ny*o]],'rgba(30,40,35,.75)',9);                          // open drain along one side
 for(let i=0;i<len/22;i++){const q=rnd(s+i),r2=(rnd(s+i+.5)-.5)*w*.7;gr(a.x+(b.x-a.x)*q+nx*r2,a.y+(b.y-a.y)*q+ny*r2,5+rnd(s+i+.2)*8,4,i%2?'#3f372d':'#655a48')}
 for(let i=0;i<len/200;i++){const q=rnd(s+i*3+50),sd=rnd(s+i+60)>.5?1:-1,px=a.x+(b.x-a.x)*q+nx*sd*(w/2+4),py=a.y+(b.y-a.y)*q+ny*sd*(w/2+4);   // doorways
  G.save();G.translate(px,py);G.rotate(Math.atan2(ny*sd,nx*sd));gr(-6,-26,14,52,walls[Math.floor(rnd(s+i+70)*7)]);gr(-2,-20,8,40,'#1d1410');G.restore()}}
function drawBit(b){const {x:a,y:c,kind:k,seed:s}=b;
 if(k===0){gd(a,c,36,'#2c5073');gd(a,c,26,'#3f6f9c');gd(a,c,9,'#22364d')}                                                // blue drum
 else if(k===1){gd(a,c,24,'#b9bcbd');gd(a,c,16,'#8e9294');gd(a-30,c+10,16,'#d98c2b');gd(a+28,c+12,13,'#b5653a')}            // steel pots, matka
 else if(k===2){ge(a,c,34,22,b.ang,'#cdbf98');gl([[a-16,c-6],[a+16,c+6]],'#8a7a5a',4)}                                          // sack
 else if(k===3){G.save();G.translate(a,c);G.rotate(b.ang);gl([[-80,0],[80,0]],'#17150f',7);for(const e of [-80,80]){G.beginPath();G.arc(e,0,34,0,7);G.strokeStyle='#17150f';G.lineWidth=7;G.stroke()}gl([[60,-14],[60,14]],'#17150f',8);G.restore()}   // bicycle
 else if(k===4){gr(a-24,c-24,48,48,['#c0392b','#e8e2d8','#2f6f8f'][s%3]);gr(a-24,c-24,48,10,'rgba(255,255,255,.3)')}            // plastic chair
 else if(k===5){for(const d of [-1,1])ge(a+d*10,c,8,18,.2,['#3f5f7d','#8a432c'][s%2])}                                            // chappals
 else if(k===6){ge(a,c,30,18,b.ang,'#e8e2d8');gd(a+Math.cos(b.ang)*34,c+Math.sin(b.ang)*34,12,'#d8d0c0')}                        // goat
 else{gd(a,c,20,'#6a8a3a');gd(a,c,10,'#8aaa4a')}}                                                                                  // tulsi plant
function drawRoad(r){
 gr(r.x,r.y,r.w,r.h,'#46433f');
 const k=r.kerb,cw=(r.v?r.w:r.h)-k*2;
 if(r.v){gr(r.x,r.y,k,r.h,'#7d766a');gr(r.x+r.w-k,r.y,k,r.h,'#7d766a');for(let b=r.y;b<r.y+r.h;b+=90){gr(r.x,b,k,4,'rgba(0,0,0,.15)');gr(r.x+r.w-k,b,k,4,'rgba(0,0,0,.15)')}
  gr(r.x+k-12,r.y,12,r.h,'#a39c8c');gr(r.x+r.w-k,r.y,12,r.h,'#a39c8c');
  if(r.median)gr(r.x+r.w/2-r.median/2,r.y,r.median,r.h,'#8a8170');
  for(const f of [.25,.75])for(let b=r.y;b<r.y+r.h;b+=320)gr(r.x+k+cw*f-8,b,16,160,'#d8cfa8');
  for(let b=r.y+1500;b<r.y+r.h;b+=4000){G.save();G.translate(r.x+r.w/2-r.median/2-cw/4,b);G.rotate(-Math.PI/2);gt(r.name,0,30,90,'rgba(240,235,220,.25)');G.restore()}}
 else{gr(r.x,r.y,r.w,k,'#7d766a');gr(r.x,r.y+r.h-k,r.w,k,'#7d766a');for(let a=r.x;a<r.x+r.w;a+=90){gr(a,r.y,4,k,'rgba(0,0,0,.15)');gr(a,r.y+r.h-k,4,k,'rgba(0,0,0,.15)')}
  gr(r.x,r.y+k-12,r.w,12,'#a39c8c');gr(r.x,r.y+r.h-k,r.w,12,'#a39c8c');
  if(r.median)gr(r.x,r.y+r.h/2-r.median/2,r.w,r.median,'#8a8170');
  for(const f of [.25,.75])for(let a=r.x;a<r.x+r.w;a+=320)gr(a,r.y+k+cw*f-8,160,16,'#d8cfa8');
  for(let a=r.x+2000;a<r.x+r.w;a+=4000)gt(r.name,a,r.y+r.h/2-r.median/2-cw/4+30,90,'rgba(240,235,220,.25)')}
 for(let n=0;n<r.w*r.h/700000;n++){const s=r.y*3+r.x+n;ge(r.x+k+rnd(s)*(r.w-k*2),r.y+k+rnd(s+.4)*(r.h-k*2),30+rnd(s+.8)*40,18+rnd(s+.1)*16,0,'rgba(20,18,15,.45)')}   // potholes
 speck(r,r.w*r.h/6000,['rgba(0,0,0,.18)','rgba(255,255,255,.05)'],r.x+r.y)}
const edgePath=()=>{G.beginPath();EDGE.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath()};
function drawOutside(){   // beyond everywhere you can go: the sea round the mainland, and the dimmed rest of Mumbai to the south
 const T=TILE_AT,path=p=>{p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()};
 G.save();G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,WORLD.h-GY0);path(EDGE);path(GOV.edge);if(COUNTRY)path(countryOutline());if(MAIN)path(MAIN.edge);if(SOUTH)for(const p of SOUTH.lands)path(p);G.clip('evenodd');
 gr(T.x,T.y,TSZ,TSZ,'#2c5566');   // water
 for(let i=0;i<10;i++){const s=T.x*3+T.y+i*4.3,wx=T.x+rnd(s)*TSZ,wy=T.y+rnd(s+.5)*TSZ;gl([[wx,wy],[wx+40,wy-10],[wx+80,wy]],'rgba(200,225,230,.25)',5,'round')}
 if(MAIN){G.lineJoin='round';gl(MAIN.coast,'rgba(230,240,240,.4)',90);gl(MAIN.coast,'rgba(230,240,240,.15)',220)}   // surf along the mainland's shore
 if(SOUTH)southSurf(T);   // surf along the south's shores (js/south.js)
 G.restore();
 G.beginPath();[3,4,5,6,0,1,2].forEach((k,i)=>G[i?'lineTo':'moveTo'](EDGE[k][0],EDGE[k][1]));G.strokeStyle='#8c8172';G.lineWidth=60;G.stroke();G.strokeStyle='rgba(0,0,0,.25)';G.lineWidth=6;G.stroke()}   // compound wall, open on the Govandi side
function drawNala(){gr(NALA.x,NALA.y-40,NALA.w,NALA.h+80,'#8d8478');gr(NALA.x,NALA.y,NALA.w,NALA.h,'#2f3a33');
 for(let i=0;i<1400;i++)ge(NALA.x+rnd(i+900)*NALA.w,NALA.y+30+rnd(i+950)*(NALA.h-60),20+rnd(i)*70,10+rnd(i+3)*16,0,i%3?'rgba(90,120,60,.5)':'rgba(170,160,120,.45)');
 for(let i=0;i<500;i++)gd(NALA.x+rnd(i+1900)*NALA.w,NALA.y+20+rnd(i+1950)*(NALA.h-40),6+rnd(i)*10,['#c0392b','#e8e2d8','#2f6f8f','#d4b106'][i%4]);
 for(const l of FOOTBRIDGES){gr(l,NALA.y-50,BRIDGE_W,NALA.h+100,'#9a917f');for(let b=NALA.y-50;b<NALA.y+NALA.h+50;b+=40)gr(l,b,BRIDGE_W,4,'rgba(0,0,0,.15)');gr(l-8,NALA.y-40,10,NALA.h+80,'#4a4036');gr(l+BRIDGE_W-2,NALA.y-40,10,NALA.h+80,'#4a4036')}
 for(const r of ROADS.filter(r=>r.v&&r.x>NALA.x))gr(r.x,NALA.y-40,r.w,NALA.h+80,'#55524c')}
function drawPlaza(p){gr(p.x,p.y,p.w,p.h,'#564b3c');speck(p,p.w*p.h/900,['#3f372d','#6b5f4c','#c0392b','#2f6f8f','#e8e2d8','#4a4a3a'],p.x+p.y,[6,10]);   // trodden dirt and rubbish
 for(let i=0;i<p.w*p.h/90000;i++)ge(p.x+rnd(p.x+i)*p.w,p.y+rnd(p.y+i)*p.h,30+rnd(i)*50,18+rnd(i+1)*20,0,'rgba(30,40,35,.45)')}   // puddles of drain water
function drawMarket(a,b,c,d){gl([[a,b],[c,d]],'#211b15',MARKET_W+22,'round');gl([[a,b],[c,d]],'#4d4436',MARKET_W,'round');
 const len=Math.hypot(c-a,d-b)||1;for(let i=0;i<len/6;i++){const q=rnd(a+i),o=(rnd(b+i)-.5)*MARKET_W*.8;gr(a+(c-a)*q-(d-b)/len*o,b+(d-b)*q+(c-a)/len*o,5+rnd(i+a)*10,4,['#3f372d','#6b5f4c','#c0392b','#2f6f8f','#e8e2d8','#7aa83c','#d98c2b'][i%7])}}   // peel, plastic, paper
function drawStall(s){const k=s.seed;G.save();G.translate(s.x,s.y);G.rotate(s.ang);
 if(s.broken){for(let i=0;i<12;i++)gr(-80+rnd(k+i)*150,-45+rnd(k+i+.5)*80,14+rnd(k+i+.2)*30,6,i%3?'#5a3f22':'#7d5a34');for(let i=0;i<8;i++)gd(-70+rnd(k+i*3)*140,-40+rnd(k+i*5)*80,8,['#d9a62c','#c0392b','#7aa83c'][i%3]);G.restore();return}   // smashed: planks and goods everywhere
 const a=-80,b=-45,w=160,h=90;gr(a+12,b+12,w,h,'rgba(0,0,0,.3)');gr(a,b,w,h,'#7d5a34');
 const goods=[['#d9a62c','#7aa83c'],['#c0392b','#e8e2d8'],['#d98c2b','#8a2f22'],['#3f6f9c','#e8e2d8'],['#6a8a3a','#d9a62c']][k%5];
 for(let i=0;i<14;i++)gd(a+18+(i%7)*24,b+28+Math.floor(i/7)*44,12,goods[i%2]);
 if(k%3===0){gd(a+w/2,b+h/2,110,['rgba(200,60,40,.85)','rgba(40,90,160,.85)','rgba(220,160,40,.85)'][k%3]);for(let i=0;i<8;i++)gl([[a+w/2,b+h/2],[a+w/2+Math.cos(i*.785)*110,b+h/2+Math.sin(i*.785)*110]],'rgba(0,0,0,.2)',3)}   // big umbrella
 else{const awn=['#c0392b','#2f6f8f','#d98c2b','#3a7d44'][k%4],y0=s.side>0?h/2-10:-h/2-14;gr(a,y0,w,24,awn);for(let i=0;i<w;i+=32)gr(a+i,y0,16,24,'rgba(255,255,255,.3)')}
 const word=STALL_WORDS[k%STALL_WORDS.length];G.font='bold 26px system-ui,"Noto Sans Devanagari",sans-serif';const tw=Math.min(150,G.measureText(word).width+16),sy=s.side>0?-h/2-20:h/2-10;
 gr(-tw/2,sy,tw,30,'#e8d6a0');gt(word,0,sy+23,26,'#4a1c14','center',140);G.restore()}
function drawStation(){const s=STATION;gr(s.x+40,s.y+40,s.w,s.h,'rgba(0,0,0,.35)');gr(s.x,s.y,s.w,s.h,'#9a968a');gr(s.x,s.y,s.w,30,'#b0aa9c');speck(s,400,['rgba(60,50,40,.35)','rgba(110,52,20,.3)'],7,[10,20]);
 for(let a=s.x+60;a<s.x+s.w;a+=120)gr(a,s.y+60,8,s.h-120,'rgba(0,0,0,.08)');
 gr(s.x,s.y+s.h/2-60,s.w,50,'#e8452c');gr(s.x,s.y+s.h/2+10,s.w,50,'#2f7bff');
 gr(s.x+s.w,s.y+s.h/2-120,90,240,'#7d766a');for(let a=0;a<5;a++)gr(s.x+s.w+a*18,s.y+s.h/2-120,7,240,'#5d5446');   // steps up
 gd(s.x+s.w-130,s.y+120,70,'#e8e0c8');gt('M',s.x+s.w-130,s.y+148,80,'#c0392b');
 gr(s.x+60,s.y+s.h-180,760,110,'#17161f');gt('DHARAVI METRO',s.x+440,s.y+s.h-105,64,'#e8e0c8')}
function drawPillar(a,b){gr(a-50,b-50,150,150,'rgba(0,0,0,.3)');gr(a-75,b-75,150,150,'#a39f94');gr(a-75,b-75,150,16,'#c2bdb0')}
function drawMetroShadows(){G.save();G.globalAlpha=.16;G.lineWidth=VIADUCT;G.strokeStyle='#000';for(const L of LINES){G.beginPath();L.path.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0]+80,p[1]+80));G.stroke()}G.restore()}
function drawMosque(){const m=MOSQUE;gr(m.x+30,m.y+30,m.w,m.h,'rgba(0,0,0,.3)');gr(m.x,m.y,m.w,m.h,'#cfc7b0');speck(m,200,['rgba(60,50,40,.3)'],3,[10,20]);
 gd(m.x+m.w/2,m.y+m.h/2,200,'#3a7a52');gd(m.x+m.w/2,m.y+m.h/2,150,'#468a5e');gd(m.x+m.w/2-40,m.y+m.h/2-40,40,'rgba(255,255,255,.2)');
 for(const [a,b] of [[m.x+60,m.y+60],[m.x+m.w-60,m.y+60]]){gd(a,b,45,'#c8c0a8');gd(a,b,28,'#3a7a52')}}
function drawToilet(){const t=TOILET;gr(t.x+30,t.y+30,t.w,t.h,'rgba(0,0,0,.3)');gr(t.x,t.y,t.w,t.h,'#4f7a92');gr(t.x,t.y,t.w,20,'#668ea4');speck(t,200,['rgba(60,50,40,.35)'],9,[10,20]);
 for(let a=t.x+40;a<t.x+t.w-40;a+=100)gr(a,t.y+t.h-20,60,20,'#2a3a4a');gt('शौचालय',t.x+t.w/2,t.y+t.h/2+18,54,'#e8e0c8')}
function drawTank(){const t=TANK,cx=t.x+t.w/2,cy=t.y+t.h/2;gd(cx+25,cy+25,t.w/2,'rgba(0,0,0,.3)');gd(cx,cy,t.w/2,'#2a2a30');gd(cx,cy,t.w/2-40,'#3a3a42');gd(cx,cy,50,'#17161f');
 for(let i=0;i<7;i++)gd(t.x-60,t.y+30+i*70,28,['#3f5f7d','#c0392b','#d4b106'][i%3])}   // a queue of water pots
function drawHome(){const h=HOME;gr(h.x+30,h.y+30,h.w,h.h,'rgba(0,0,0,.35)');gr(h.x,h.y,h.w,h.h,'#3f5f7d');for(let i=0;i<8;i++)gl([[h.x+40+i*130,h.y],[h.x+90+i*120,h.y+h.h]],'rgba(20,30,50,.3)',10);
 for(const [a,b] of [[180,150],[620,230],[400,430],[900,120],[860,480]]){gd(h.x+a,h.y+b,34,'#171513');gd(h.x+a,h.y+b,14,'#5a5148')}
 gr(h.x,h.y+h.h-30,h.w,30,'#8a6a5e');gr(HOME_DOOR.l,h.y+h.h-30,HOME_DOOR.r-HOME_DOOR.l,30,'#17120d');gp([[HOME_DOOR.l,h.y+h.h-4],[HOME_DOOR.l+14,h.y+h.h+50],[HOME_DOOR.l+80,h.y+h.h+40],[HOME_DOOR.l+66,h.y+h.h-10]],'#3f6258');
 if(save.homeMoved){gr(HOME_DOOR.l-6,h.y+h.h-34,HOME_DOOR.r-HOME_DOOR.l+12,34,'#5a4a3a');for(const k of [0,1])gl([[HOME_DOOR.l-10,h.y+h.h-30+k*18],[HOME_DOOR.r+10,h.y+h.h-12+k*-10]],'#8a6a3a',8);   // boarded up
  gd((HOME_DOOR.l+HOME_DOOR.r)/2,h.y+h.h+10,12,'#c9a227');gr(HOME_DOOR.r+30,h.y+h.h-110,150,70,'#e8e0c8');gt('TO LET',HOME_DOOR.r+105,h.y+h.h-65,30,'#c0392b')}}   // a padlock, and a TO LET board
function drawSigns(){   // painted straight onto walls, the way it is done here
 gt('METRO ◄',STATION_DOOR.x+160,STATION_DOOR.y-200,34,'rgba(240,230,200,.6)');gt('WORLI DOCK ↙',4200,17200,34,'rgba(240,230,200,.6)')}
// ---------- moving things, drawn every frame ----------
function person(px,py,ang,p,t,moving){if(V3.painting)return;if(V3.recording)return V3.live.person(px,py,ang,p,t,moving);const step=moving?Math.sin(t*p.v/12+p.ph):0,skin=p.skin||'#a96f48';
 G.save();G.translate(px,py);G.rotate(ang);G.scale(SIZE*(p.kid?.7:1),SIZE*(p.kid?.7:1));
 ge(5,7,24,25,0,'rgba(0,0,0,.28)');
 for(const k of [-1,1]){const f=2+k*step*20;ge(f,k*12,12,6.5,0,'#3a2a1a');ge(f+7,k*12,4,4.5,0,skin)}
 for(const k of [-1,1]){const hx=3-k*step*14,hy=27;gl([[0,k*20],[hx,hy*k]],'#1d1410',11,'round');gl([[0,k*20],[hx,hy*k]],skin,8,'round');gd(hx,hy*k,5,skin)}
 ge(-2,0,14,25,0,p.shirt);if(p.saree)gp([[-10,-22],[6,-24],[-4,24],[-14,16]],'rgba(255,255,255,.35)');
 G.scale(.87,.87);ge(2,0,15,14,0,skin);ge(-1,0,13.5,14.5,0,p.hair);if(p.saree)ge(-12,0,6,6,0,p.hair);
 G.restore()}
function drawPeople(t,v){if(V3.recording)return V3.live.people(t,v);
 for(const p of nearCam(PEOPLE_GRID)){if(p.mode)continue;const len=Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y);if(len<1)continue;const d=(t*p.v+p.ph)%(2*len),q=d<len?d/len:2-d/len;
  const px=p.a.x+(p.b.x-p.a.x)*q,py=p.a.y+(p.b.y-p.a.y)*q;if(px<v.l-60||px>v.r+60||py<v.t-60||py>v.b+60)continue;
  person(px,py,Math.atan2(p.b.y-p.a.y,p.b.x-p.a.x)+(d<len?0:Math.PI),p,t,true)}
 for(const c of COWS)if(c.x>v.l-200&&c.x<v.r+200&&c.y>v.t-200&&c.y<v.b+200){const s=Math.sin(t*1.3+c.seed)*10;gl([[c.x-Math.cos(c.turn)*110,c.y-Math.sin(c.turn)*110],[c.x-Math.cos(c.turn+s/40)*150,c.y-Math.sin(c.turn+s/40)*150]],'#4a3f36',8,'round')}}   // tails swishing
function drawCow(c){G.save();G.translate(c.x,c.y);G.rotate(c.turn);const pale=rnd(c.seed)>.4;
 ge(14,18,112,58,0,'rgba(0,0,0,.25)');ge(0,0,108,55,0,pale?'#e3ddd0':'#b9a78a');gd(-30+rnd(c.seed+1)*30,-14,24,'#4a3f36');gd(36,16,20,'#4a3f36');
 ge(126,-12,38,30,.4,pale?'#d8d0c0':'#a89878');gl([[136,-38],[160,-66]],'#b9ad90',10,'round');gl([[146,-6],[178,0]],'#b9ad90',10,'round');G.restore()}
function drawCar(c){if(V3.painting)return;if(V3.recording)return V3.live.car(c);const p=carPos(c);G.save();G.translate(p.x,p.y);G.rotate(p.ang);const l=c.l,w=c.w;
 if(c.blastAt){const q=(performance.now()-c.blastAt)/700;if(q<1){const s=1+.32*Math.sin(Math.PI*q);G.scale(s,s);G.rotate(Math.sin(q*11)*.1*(1-q))}}   // thrown up by its own blast
 if(c.burnt){drawBurnt(c,l,w);G.restore();return}
 vehicleModel(c,l,w);   // js/roads.js
 const dmg=100-(c.hp??100);if(dmg>20){for(let i=0;i<Math.min(6,dmg/15);i++)gl([[-l/2+rnd(i+c.l)*l,-w/2+rnd(i+7)*w],[-l/2+rnd(i+3)*l,-w/2+rnd(i+11)*w]],'rgba(20,18,16,.55)',4)}   // dents and cracks
 if(c.wrecked){G.globalAlpha=c.fuse?.22+.12*Math.sin(performance.now()/45):.55;gr(-l/2,-w/2,l,w,'#17130f');G.globalAlpha=1}   // about to go: scorching, its paint still showing
 G.restore();}
function trainCars(n,at,colour){for(let i=0;i<n;i++){const p=at(i*2140);if(!p)continue;G.save();G.translate(p.x,p.y);G.rotate(p.ang);
 G.beginPath();G.roundRect(-1060,-150,2120,300,40);G.fillStyle='#e8e6df';G.fill();gr(-1060,-150,2120,30,colour);gr(-1060,120,2120,30,colour);
 for(let k=-1000;k<1000;k+=160)gr(k,-90,110,180,'#c9ccd0');for(let k=-900;k<1000;k+=500)gd(k,0,24,'#8a8d92');G.restore()}}
function drawMetro(t){}   // the metro lines run underground: nothing of them shows on the streets but the station entrances (and a wreck, if you blow a train up)
function drawOverhead(t){
 for(const o of nearCam(OVER_GRID)){const g=o.g,len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y)||1,nx=-(g.b.y-g.a.y)/len,ny=(g.b.x-g.a.x)/len,
  cx=g.a.x+(g.b.x-g.a.x)*o.q,cy=g.a.y+(g.b.y-g.a.y)*o.q,e=g.w/2+60,a=[cx-nx*e,cy-ny*e],b=[cx+nx*e+(o.sag-.5)*60,cy+ny*e];
  if(cx<camX-200||cx>camX+W+200||cy<camY-200||cy>camY+H+200)continue;
  if(o.kind==='tarp'){const ang=Math.atan2(g.b.y-g.a.y,g.b.x-g.a.x);G.save();G.translate(cx,cy);G.rotate(ang);G.globalAlpha=Math.hypot(P.x-cx,P.y-cy)<260?.35:.85;
   gr(-90,-g.w/2-20,180,g.w+40,['#2f5f8f','#a8402f','#d9a62c','#3a6a4a','#7a6a8a'][o.seed%5]);for(let i=-80;i<90;i+=40)gr(i,-g.w/2-20,6,g.w+40,'rgba(0,0,0,.15)');G.restore()}
  else if(o.kind==='wire'){G.strokeStyle='rgba(15,10,8,.8)';G.lineWidth=3;G.beginPath();G.moveTo(...a);G.quadraticCurveTo(cx+(g.b.x-g.a.x)/len*30*o.sag,cy+(g.b.y-g.a.y)/len*30*o.sag,...b);G.stroke()}
  else{gl([a,b],'rgba(40,30,20,.8)',3);const sway=Math.sin(t*2+o.seed)*6;
   for(let i=1;i<5;i++){const q=i/5,px=a[0]+(b[0]-a[0])*q,py=a[1]+(b[1]-a[1])*q;G.save();G.translate(px,py);G.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
    gp([[-26,0],[26,0],[26+sway,46],[-26+sway,46]],walls[(o.seed+i*3)%7]);gr(-26,0,52,6,'rgba(0,0,0,.25)');G.restore()}}}}
// ---------- minimap and maps ----------
const MS=25,mini=document.createElement('canvas');   // 1 minimap pixel = 25 world pixels
// The street map of the world rect (rx,ry,rw,rh) at k canvas pixels per world pixel: the walk grid underneath, then each
// part of the city painted over it as a proper map. The minimap is this, once, for the whole world; zooming the full
// map paints just the part you are looking at again, sharper (the map "enhances" as you zoom in).
function paintMap(g,rx,ry,rw,rh,k){const res=Math.min(k,1/CELL),iw=Math.max(1,Math.round(rw*res)),ih=Math.max(1,Math.round(rh*res));
 const tmp=document.createElement('canvas');tmp.width=iw;tmp.height=ih;const tg=tmp.getContext('2d'),img=tg.createImageData(iw,ih),d=img.data;
 for(let j=0;j<ih;j++){const cj=Math.floor((ry+j/res-GY0)/CELL);for(let i=0;i<iw;i++){const ci=Math.floor((rx+i/res-GX0)/CELL),o=(j*iw+i)*4;
  const v=cj<0||cj>=GH||ci<0||ci>=GW?1:gridAt(cj*GW+ci)>0;d[o]=v?58:150;d[o+1]=v?48:136;d[o+2]=v?40:110;d[o+3]=255}}
 tg.putImageData(img,0,0);g.imageSmoothingEnabled=k<=res;g.drawImage(tmp,0,0,rw*k,rh*k);g.imageSmoothingEnabled=true;
 const g0=G;G=g;G.save();G.setTransform(k,0,0,k,-rx*k,-ry*k);G.beginPath();G.rect(rx,ry,rw,rh);G.clip();   // world coordinates from here on
 G.save();edgePath();G.clip();lanesMap('DHARAVI');gl(MARKET,'#cdb98f',MARKET_W);gr(NALA.x,NALA.y,NALA.w,NALA.h,'#3d6a74');for(const l of FOOTBRIDGES)gr(l,NALA.y,BRIDGE_W,NALA.h,'#c9bfa8');G.restore();   // Dharavi's own features stay inside Dharavi
 G.save();G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,WORLD.h-GY0);EDGE.slice().reverse().forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();GOV.edge.slice().reverse().forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.fillStyle='#2f3439';G.fill('evenodd');G.restore();
 govandiMinimap();   // Govandi gets drawn as a proper map rather than from the walk grid
 countryMinimap();  // and so do the outskirts and the harbour
 mainlandMinimap(); // and the mainland, with the sea round it
 southMinimap();    // and the south: the peninsula and the Sea Link (js/south.js)
 for(const s2 of CORNER)if(s2.pav)gr(s2.b.x,s2.b.y,s2.b.w,s2.b.h,'#fff4d6');   // the corner shops' pavilions (js/corners.js)
 G.globalAlpha=.75;G.setLineDash([700,450]);for(const L of LINES)gl(L.path,L.col,300);G.setLineDash([]);G.globalAlpha=1;   // dashed: underground
 for(const r of [STATION,MOSQUE,TOILET,TANK])gr(r.x,r.y,r.w,r.h,'#fff4d6');   // home is just another roof: its blip marks it
 G.restore();G=g0}
// The whole city at full size would take 58 MB and a long pause to paint. So the minimap paints the squares round you as
// you go (one at a time, ahead of when they are needed), and the whole map is kept at half that size, painted piece by
// piece in the background; zooming in paints what you look at again anyway.
const MW=MS*2,MP=80;mini.width=Math.ceil((WORLD.w-GX0)/MW);mini.height=Math.ceil((WORLD.h-GY0)/MW);let miniAt=0;
function miniStep(){const nx=Math.ceil(mini.width/MP),ny=Math.ceil(mini.height/MP);if(miniAt>=nx*ny)return false;const i=miniAt%nx,j=Math.floor(miniAt/nx);miniAt++;const g=mini.getContext('2d');
 g.save();g.beginPath();g.rect(i*MP,j*MP,MP,MP);g.clip();g.translate(i*MP,j*MP);miniPaint(g,GX0+i*MP*MW,GY0+j*MP*MW,MP*MW,1/MW);g.restore();return true}
// one square of the map, on its own canvas first (paintMap sets its own scale)
const miniTmp=document.createElement('canvas');function miniPaint(g,rx,ry,s,k){const n=Math.round(s*k);miniTmp.width=miniTmp.height=n;paintMap(miniTmp.getContext('2d',{willReadFrequently:true}),rx,ry,s,s,k);g.drawImage(miniTmp,0,0)}
const MT=160,miniTiles=new Map();   // squares of the minimap, 160 pixels a side
function miniTile(i,j){const id=i+','+j;let t=miniTiles.get(id);if(t){miniTiles.delete(id);miniTiles.set(id,t);return t}t=document.createElement('canvas');t.width=t.height=MT;miniPaint(t.getContext('2d',{willReadFrequently:true}),GX0+i*MT*MS,GY0+j*MT*MS,MT*MS,1/MS);miniTiles.set(id,t);if(miniTiles.size>48)miniTiles.delete(miniTiles.keys().next().value);return t}
const MINI={w:260,h:180};
const miniBox=()=>({a:W-GAP-MINI.w,b:H-GAP-MINI.h});
const onMinimap=(px,py)=>{const m=miniBox();return area==='dharavi'&&px>m.a&&px<m.a+MINI.w&&py>m.b&&py<m.b+MINI.h};
// map blips, drawn as flat round badges: home is a white house on gold, the gun shop a white pistol on dark red,
// the phone shop a white phone on blue, the stations a white train on slate
const BLIPS=()=>[...(save.buntyBriefed?[[SMUG,'smuggler','SALIM']]:[]),...devaBlip(),[STATION_DOOR,'train','DHARAVI METRO'],[GOV.stationDoor,'train','GOVANDI STATION'],[GUN_SHOP,'gun','GUN SHOP'],[GOV.shops.find(s=>s.sellable),'phone','PHONE SHOP'],...(MAIN?MAIN.blips:[]),...(typeof buntyBlips==='function'?buntyBlips():[]),...(typeof jobBlips==='function'?jobBlips():[]),...(save.homeMoved?[]:[[{x:HOME.x+HOME.w/2,y:HOME.y+HOME.h/2},'home','HOME']])].filter(b=>b[0]);   // home last: on top when they stack at the edge
const BLIP_COL={scam:'#0d47a1',bank:'#14213d',dealer:'#c0392b',job:'#d9480f',trucks:'#b8860b',boat:'#1c7c9c',sight:'#a0781a',smuggler:'#2e7d32',home:'#c8901a',gun:'#8f1d1d',bomb:'#c4501a',phone:'#1d5fa8',train:'#33414e',mall:'#7b3fa0',medical:'#c62828',food:'#d9822b',shop:'#2e8a6a'};
function blip(px,py,r,kind){x.save();x.translate(px,py);
 x.beginPath();x.arc(0,0,r+2,0,7);x.fillStyle='#000';x.fill();x.beginPath();x.arc(0,0,r,0,7);x.fillStyle=BLIP_COL[kind];x.fill();
 x.strokeStyle='#fff';x.lineWidth=Math.max(1.5,r*.14);x.stroke();
 const s=r/11;x.scale(s,s);x.fillStyle='#fff';x.beginPath();
 if(kind==='gun'){   // pistol silhouette, pointing right
  x.moveTo(-6.5,-4.5);x.lineTo(7,-4.5);x.lineTo(7,-1);x.lineTo(-1,-1);x.lineTo(-2,1);x.lineTo(-3,6);x.lineTo(-7,6);x.lineTo(-5,-1);x.lineTo(-6.5,-1);x.closePath();x.fill();x.fillRect(-1.5,-1,1.4,2.8)}
 else if(kind==='dealer'){x.roundRect(-7.5,-2,15,6.5,2.5);x.fill();x.beginPath();x.moveTo(-4.5,-2);x.lineTo(-2.5,-6.5);x.lineTo(3,-6.5);x.lineTo(5,-2);x.closePath();x.fill();x.fillStyle=BLIP_COL.dealer;x.fillRect(-1,-1,2,3);x.fillStyle='#fff';x.font='bold 7px sans-serif';x.textAlign='center';x.fillText('₹',0,4)}   // a car with a price: FILMI MOTORS (js/dealer.js)
 else if(kind==='scam'){x.lineWidth=2.2;x.strokeStyle='#fff';x.beginPath();x.arc(0,0,6,Math.PI*1.05,Math.PI*1.95);x.stroke();x.fillRect(-7.5,-1,3.5,6);x.fillRect(4,-1,3.5,6);x.beginPath();x.moveTo(5.5,5);x.quadraticCurveTo(4,8.5,-1,8);x.stroke()}   // a headset: SAFE-NET GLOBAL, the scam call centre (js/scam.js)
 else if(kind==='bank'){x.moveTo(0,-8);x.lineTo(8,-3.5);x.lineTo(-8,-3.5);x.closePath();x.fill();x.fillRect(-7.5,5,15,2.5);for(const k of [-5.5,-1.5,2.5])x.fillRect(k,-2,3,6.5)}   // columns under a pediment: the Grand Appa Bank (js/bank.js)
 else if(kind==='job'){x.fillRect(-1.7,-7.5,3.4,9.5);x.arc(0,5.2,2,0,7);x.fill()}   // an exclamation mark: a side job (js/jobs.js)
 else if(kind==='bomb'){x.arc(-1,2,5.5,0,7);x.fill();x.lineWidth=1.8;x.strokeStyle='#fff';x.beginPath();x.moveTo(3,-2);x.lineTo(6,-6);x.stroke();x.beginPath();x.arc(6.5,-6.5,1.6,0,7);x.fill()}   // a round bomb with a lit fuse
 else if(kind==='smuggler'){x.roundRect(-7,-3.5,14,6,2.5);x.fill();x.beginPath();x.moveTo(-4,-3.5);x.lineTo(-2,-7);x.lineTo(3,-7);x.lineTo(5,-3.5);x.closePath();x.fill();x.fillStyle=BLIP_COL.smuggler;x.beginPath();x.arc(-4,3,2,0,7);x.arc(4,3,2,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(-4,3,1.2,0,7);x.fill();x.beginPath();x.arc(4,3,1.2,0,7);x.fill()}   // a car: he buys them
 else if(kind==='train'){x.roundRect(-5.5,-7,11,11.5,3);x.fill();x.fillStyle=BLIP_COL.train;x.fillRect(-3.8,-5.2,7.6,4);x.beginPath();x.arc(-2.6,2,1.2,0,7);x.arc(2.6,2,1.2,0,7);x.fill();   // a train, head on
  x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(-3,4.5);x.lineTo(-5,7.5);x.moveTo(3,4.5);x.lineTo(5,7.5);x.stroke()}
 else if(kind==='mall'){x.fillRect(-5.5,-2.5,11,9.5);x.lineWidth=1.8;x.strokeStyle='#fff';x.beginPath();x.arc(0,-2.5,3.2,Math.PI,0);x.stroke()}   // a shopping bag
 else if(kind==='trucks'){x.fillRect(-7.5,-4.5,9.5,8);x.fillRect(2.6,-2,4.9,5.5);x.fillStyle=BLIP_COL.trucks;x.fillRect(3.6,-1,2.6,2.2);x.beginPath();x.arc(-4.5,4.6,1.9,0,7);x.arc(4.6,4.6,1.9,0,7);x.fill()}   // a lorry, from the side: Deva's yard (js/deva.js)
 else if(kind==='medical'){x.fillRect(-2,-7,4,14);x.fillRect(-7,-2,14,4)}   // a cross
 else if(kind==='food'){x.arc(0,1,6.5,0,Math.PI);x.closePath();x.fill();x.fillRect(-7.5,-.5,15,1.8);x.lineWidth=1.4;x.strokeStyle='#fff';x.beginPath();x.moveTo(-2,-2);x.quadraticCurveTo(-3,-4.5,-1.5,-7);x.moveTo(2,-2);x.quadraticCurveTo(1,-4.5,2.5,-7);x.stroke()}   // a steaming bowl
 else if(kind==='home'){x.moveTo(0,-7);x.lineTo(7.5,0);x.lineTo(5,0);x.lineTo(5,6.5);x.lineTo(-5,6.5);x.lineTo(-5,0);x.lineTo(-7.5,0);x.closePath();x.fill();x.fillStyle=BLIP_COL.home;x.fillRect(-1.6,2,3.2,4.5)}   // a house with a door
 else if(kind==='shop'){x.fillRect(-6,-1,12,7.5);for(let i=0;i<4;i++){x.beginPath();x.moveTo(-7+i*3.5,-6);x.lineTo(-3.5+i*3.5,-6);x.lineTo(-3.5+i*3.5,-1.5);x.arc(-5.25+i*3.5,-1.5,1.75,0,Math.PI);x.closePath();x.fill()}   // a shopfront under a scalloped awning
  x.fillStyle=BLIP_COL.shop;x.fillRect(-1.6,1.5,3.2,5)}
 else if(kind==='boat'){x.moveTo(-7.5,1);x.lineTo(7.5,1);x.lineTo(4.5,6);x.lineTo(-4.5,6);x.closePath();x.fill();x.fillRect(-.7,-7,1.4,8);x.beginPath();x.moveTo(.7,-7);x.lineTo(6,-.5);x.lineTo(.7,-.5);x.closePath();x.fill()}   // a boat under sail
 else if(kind==='sight'){for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,q=i%2?3:7.5;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.fill()}   // a star: a sight worth seeing
 else if(kind==='phone'){x.roundRect(-4,-7,8,14,2);x.fill();x.fillStyle=BLIP_COL.phone;x.fillRect(-2.6,-5,5.2,8.4);x.fillStyle='#fff';x.fillRect(-.8,4.6,1.6,1.4)}   // a smartphone: body, screen, button
 x.restore()}
// The full map is far too big to draw from every frame (slow GPUs cannot even hold it as one texture), so the
// minimap draws from a small piece of it, cut out again only when you get near that piece's edge.
const miniPiece=document.createElement('canvas'),PIECE={w:480,h:400,x:-1e9,y:-1e9};let miniTurn=0;
const pieceAt=(mx,my,mw,mh)=>[Math.max(0,Math.round(mx+mw/2-PIECE.w/2)),Math.max(0,Math.round(my+mh/2-PIECE.h/2))];miniPiece.width=PIECE.w;miniPiece.height=PIECE.h;
function minimap(){if(call.phase==='talk')return;const {a,b}=miniBox(),vw=MINI.w*MS*.9,vh=MINI.h*MS*.9;   // shows about 4 by 3 screens around you
 const sx=Math.max(GX0,Math.min(WORLD.w-vw,P.x-vw/2)),sy=Math.max(GY0,Math.min(WORLD.h-vh,P.y-vh/2));
 const mx=(sx-GX0)/MS,my=(sy-GY0)/MS,mw=vw/MS,mh=vh/MS;
 if(mx<PIECE.x||my<PIECE.y||mx+mw>PIECE.x+PIECE.w||my+mh>PIECE.y+PIECE.h){[PIECE.x,PIECE.y]=pieceAt(mx,my,mw,mh);
  const g=miniPiece.getContext('2d');g.fillStyle='#2f3439';g.fillRect(0,0,PIECE.w,PIECE.h);for(let j=Math.floor(PIECE.y/MT);j*MT<PIECE.y+PIECE.h;j++)for(let i=Math.floor(PIECE.x/MT);i*MT<PIECE.x+PIECE.w;i++)g.drawImage(miniTile(i,j),i*MT-PIECE.x,j*MT-PIECE.y)}
 else if(!paused&&++miniTurn%(V3.real>.022?10:4)===0){const [qx,qy]=pieceAt(mx,my,mw,mh);let some=false;for(let j=Math.floor(qy/MT);j*MT<qy+PIECE.h&&!some;j++)for(let i=Math.floor(qx/MT);i*MT<qx+PIECE.w;i++)if(!miniTiles.has(i+','+j)){miniTile(i,j);some=true;break}if(!some)miniStep()}
 rect(a-4,b-4,MINI.w+8,MINI.h+8,'rgba(0,0,0,.75)');x.imageSmoothingEnabled=false;x.drawImage(miniPiece,mx-PIECE.x,my-PIECE.y,mw,mh,a,b,MINI.w,MINI.h);x.imageSmoothingEnabled=true;
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(a-1,b-1,MINI.w+2,MINI.h+2);
 const k=MINI.w/vw;
 for(const [s,kind,,local] of BLIPS()){const gx=a+(s.x-sx)*k,gy=b+(s.y-sy)*k,m=10,on=gx>a+m&&gx<a+MINI.w-m&&gy>b+m&&gy<b+MINI.h-m;   // off the edge: it waits at the border, pointing the way
  if(local&&!on)continue;   // the mainland's shops and stations only show when they are in view
  blip(Math.max(a+m,Math.min(a+MINI.w-m,gx)),Math.max(b+m,Math.min(b+MINI.h-m,gy)),on?10:7,kind)}
 for(const [s,kind] of CORNER_BLIPS){const gx=a+(s.x-sx)*k,gy=b+(s.y-sy)*k;if(gx>a+8&&gx<a+MINI.w-8&&gy>b+8&&gy<b+MINI.h-8)blip(gx,gy,7,kind)}   // the corner shops, only when they are close
 x.save();x.translate(a+(P.x-sx)*k,b+(P.y-sy)*k);x.rotate(dir);poly([[9,0],[-6,-6],[-6,6]],'#7ff0ad');x.restore();
 label(byTouch()?(touchOn('map')?'TAP: MAP':''):K('N')+': MAP',a+MINI.w-6,b+MINI.h-6,11,'rgba(255,244,214,.85)','right')}
const CITY=new Image();CITY.src='assets/mumbai-map.webp?v=20261225c';
let mapFromHud=false,mapView='dharavi';
// ---------- the full map: the street map zooms (wheel, pinch, + and -, R2/L2) and pans (drag, arrows, left stick) ----------
// As you zoom in it gets sharper: the part in view is painted again at screen resolution once you stop (paintMap), and
// close in, the real streets fade in, painted from the same tiles as the game. Shop icons wait until you are close enough.
const MAPV={z:1,zt:1,cx:0,cy:0,anchor:null,drag:null,pts:new Map(),pinch:null,hi:null,moved:0,last:0,tiles:new Map()};
const MAP_SHOPS_Z=3.5;   // the corner shops' icons show from this zoom on
function mapBox(){const top=GAP*2+44;return{a:GAP,b:top,w:W-GAP*2,h:H-top-GAP*2-24}}
const mapFit=()=>{const B=mapBox();return Math.min(B.w/(WORLD.w-GX0),B.h/(WORLD.h-GY0))};
const MAP_ZMAX=()=>.5/mapFit();   // closest: one screen pixel for every two world pixels
function mapClamp(){const B=mapBox(),sc=mapFit()*MAPV.z,hw=B.w/sc/2,hh=B.h/sc/2;
 MAPV.cx=hw*2>=WORLD.w-GX0?(GX0+WORLD.w)/2:Math.max(GX0+hw,Math.min(WORLD.w-hw,MAPV.cx));MAPV.cy=hh*2>=WORLD.h-GY0?(GY0+WORLD.h)/2:Math.max(GY0+hh,Math.min(WORLD.h-hh,MAPV.cy))}
const mapToScreen=(wx,wy)=>{const B=mapBox(),sc=mapFit()*MAPV.z;return[B.a+B.w/2+(wx-MAPV.cx)*sc,B.b+B.h/2+(wy-MAPV.cy)*sc]};
const mapToWorld=(px,py)=>{const B=mapBox(),sc=mapFit()*MAPV.z;return[MAPV.cx+(px-B.a-B.w/2)/sc,MAPV.cy+(py-B.b-B.h/2)/sc]};
function mapZoom(f,px,py){const B=mapBox();if(px==null){px=B.a+B.w/2;py=B.b+B.h/2}
 MAPV.zt=Math.max(1,Math.min(MAP_ZMAX(),MAPV.zt*f));const [wx,wy]=mapToWorld(px,py);MAPV.anchor={px,py,wx,wy};MAPV.moved=performance.now()}
function openMap(fromHud){if(screen!=='game'||call.phase==='talk'||inChapter())return;if(!paused)pauseGame();page='map';mapFromHud=fromHud;mapView='dharavi';
 MAPV.z=MAPV.zt=1;MAPV.cx=(GX0+WORLD.w)/2;MAPV.cy=(GY0+WORLD.h)/2;MAPV.anchor=MAPV.drag=MAPV.pinch=null;MAPV.pts.clear()}
function closeMap(){page='main';resumeGame();mapFromHud=false}   // the map is only opened from play (N, the minimap, the touchpad), never from the pause menu
const mapTabs=()=>[['STREET MAP','dharavi',640-160],['MUMBAI','city',640+160]];
const mapButtons=()=>{const B=mapBox();return[['+',B.a+B.w-34,B.b+34],['−',B.a+B.w-34,B.b+92]]};
function mapKey(k){if(['escape','p','enter',' ','e'].includes(k))closeMap();
 else if(['n','tab','q'].includes(k)||mapView==='city'&&['arrowleft','arrowright','a','d'].includes(k))mapView=mapView==='city'?'dharavi':'city';
 else if(mapView==='dharavi'&&['+','=','z'].includes(k))mapZoom(1.6);else if(mapView==='dharavi'&&['-','_','x'].includes(k))mapZoom(1/1.6)}
function mapTap(px,py){const t=mapTabs().find(([,,cx])=>Math.abs(px-cx)<140&&Math.abs(py-GAP-22)<26);if(t){mapView=t[1];return}
 if(mapView==='dharavi'){const bt=mapButtons().find(([,bx,by])=>Math.hypot(px-bx,py-by)<26);if(bt){mapZoom(bt[0]==='+'?1.6:1/1.6);return}
  const B=mapBox();if(px>B.a&&px<B.a+B.w&&py>B.b&&py<B.b+B.h)return}   // a tap on the map itself does nothing: drag it about
 closeMap()}
function mapDown(e,px,py){if(mapView!=='dharavi'){mapTap(px,py);return}const B=mapBox();
 if(!(px>B.a&&px<B.a+B.w&&py>B.b&&py<B.b+B.h)||mapButtons().some(([,bx,by])=>Math.hypot(px-bx,py-by)<26)){mapTap(px,py);return}
 MAPV.pts.set(e.pointerId,{x:px,y:py});
 if(MAPV.pts.size===2){const [p1,p2]=[...MAPV.pts.values()];MAPV.pinch={d:Math.hypot(p1.x-p2.x,p1.y-p2.y)||1,z:MAPV.zt};MAPV.drag=null}
 else MAPV.drag={x:px,y:py,cx:MAPV.cx,cy:MAPV.cy}}
c.addEventListener('pointermove',e=>{if(!(screen==='game'&&paused&&page==='map')||!MAPV.pts.has(e.pointerId))return;const d=pxr(),px=(e.clientX*d-ox)/S,py=(e.clientY*d-oy)/S;
 MAPV.pts.set(e.pointerId,{x:px,y:py});MAPV.moved=performance.now();
 if(MAPV.pinch&&MAPV.pts.size>=2){const [p1,p2]=[...MAPV.pts.values()],dd=Math.hypot(p1.x-p2.x,p1.y-p2.y);MAPV.zt=MAPV.pinch.z;mapZoom(dd/MAPV.pinch.d,(p1.x+p2.x)/2,(p1.y+p2.y)/2);MAPV.z=MAPV.zt}
 else if(MAPV.drag){const sc=mapFit()*MAPV.z;MAPV.cx=MAPV.drag.cx-(px-MAPV.drag.x)/sc;MAPV.cy=MAPV.drag.cy-(py-MAPV.drag.y)/sc;MAPV.anchor=null;mapClamp()}});
for(const ev of ['pointerup','pointercancel'])c.addEventListener(ev,e=>{MAPV.pts.delete(e.pointerId);if(MAPV.pts.size<2)MAPV.pinch=null;if(!MAPV.pts.size)MAPV.drag=null;
 else if(MAPV.pts.size===1){const q=[...MAPV.pts.values()][0];MAPV.drag={x:q.x,y:q.y,cx:MAPV.cx,cy:MAPV.cy}}});
c.addEventListener('wheel',e=>{if(!(screen==='game'&&paused&&page==='map'&&mapView==='dharavi'))return;e.preventDefault();const d=pxr();
 mapZoom(Math.pow(1.0011,-Math.max(-150,Math.min(150,e.deltaY))),(e.clientX*d-ox)/S,(e.clientY*d-oy)/S)},{passive:false});
let padMap=null;   // {x,y,z}: the left stick pans, R2/L2 zoom (js/gamepad.js)
function mapStep(){const now=performance.now(),dt=Math.min(.05,(now-(MAPV.last||now))/1000);MAPV.last=now;
 const kx=(held.has('arrowright')||held.has('d')?1:0)-(held.has('arrowleft')||held.has('a')?1:0)+(padMap?padMap.x:0),ky=(held.has('arrowdown')||held.has('s')?1:0)-(held.has('arrowup')||held.has('w')?1:0)+(padMap?padMap.y:0);
 if(padMap&&Math.abs(padMap.z)>.1)mapZoom(Math.pow(3,padMap.z*dt));
 if(kx||ky){const sc=mapFit()*MAPV.z;MAPV.cx+=kx*700*dt/sc;MAPV.cy+=ky*700*dt/sc;MAPV.anchor=null;MAPV.moved=now}
 if(Math.abs(MAPV.z-MAPV.zt)>1e-4){MAPV.z=Math.abs(MAPV.zt-MAPV.z)<.002*MAPV.z?MAPV.zt:MAPV.z*Math.pow(MAPV.zt/MAPV.z,Math.min(1,dt*12));MAPV.moved=now;
  const A=MAPV.anchor;if(A){const B=mapBox(),sc=mapFit()*MAPV.z;MAPV.cx=A.wx-(A.px-B.a-B.w/2)/sc;MAPV.cy=A.wy-(A.py-B.b-B.h/2)/sc}}
 mapClamp()}
// the sharper picture of what is in view, painted once the map stops moving
function mapEnhance(){const B=mapBox(),sc=mapFit()*MAPV.z,now=performance.now();if(MAPV.z<1.25||now-MAPV.moved<140||MAPV.drag||MAPV.pinch)return;
 const H0=MAPV.hi,[vx,vy]=mapToWorld(B.a,B.b),vw=B.w/sc,vh=B.h/sc;
 if(H0&&Math.abs(H0.z-MAPV.z)<1e-3&&vx>=H0.rx&&vy>=H0.ry&&vx+vw<=H0.rx+H0.rw&&vy+vh<=H0.ry+H0.rh)return;
 const k=sc*S,rx=Math.max(GX0,vx-vw*.25),ry=Math.max(GY0,vy-vh*.25),rw=Math.min(WORLD.w,vx+vw*1.25)-rx,rh=Math.min(WORLD.h,vy+vh*1.25)-ry;
 const cv=document.createElement('canvas');cv.width=Math.ceil(rw*k);cv.height=Math.ceil(rh*k);paintMap(cv.getContext('2d'),rx,ry,rw,rh,k);MAPV.hi={c:cv,rx,ry,rw,rh,k,z:MAPV.z}}
// the real streets, close in: the game's own tiles, painted small and kept
function mapTile(i,j,k){const id=k+':'+i+','+j;let t=MAPV.tiles.get(id);if(t)return t;
 t=document.createElement('canvas');t.width=t.height=Math.ceil(TILE*k);const g0=G,c0=CULL;
 G=t.getContext('2d');cullable(G);G.scale(k,k);G.translate(-i*TILE,-j*TILE);TILE_AT.x=i*TILE;TILE_AT.y=j*TILE;G._mv=0;
 G.fillStyle='#5f5444';G.fillRect(i*TILE,j*TILE,TILE,TILE);CULL=TILE_AT;try{for(const o of TILE_OBJ.get(i+','+j)||[])o.draw()}catch(e){}
 CULL=c0;G=g0;MAPV.tiles.set(id,t);MAPV.bytes=(MAPV.bytes||0)+t.width*t.height*4;while(MAPV.bytes>6e7&&MAPV.tiles.size>60){const [q,o]=MAPV.tiles.entries().next().value;MAPV.bytes-=o.width*o.height*4;MAPV.tiles.delete(q)}return t}   // (60 MB of streets at most)
function mapStreets(){const B=mapBox(),sc=mapFit()*MAPV.z,fade=cl((sc-.09)/.07);if(fade<=0)return;
 const k=sc*S>.36?.5:.25,[vx,vy]=mapToWorld(B.a,B.b),t0=performance.now();let budget=true;
 x.save();x.globalAlpha=fade;
 for(let j=Math.floor(Math.max(GY0,vy)/TILE);j*TILE<Math.min(WORLD.h,vy+B.h/sc);j++)for(let i=Math.floor(Math.max(GX0,vx)/TILE);i*TILE<Math.min(WORLD.w,vx+B.w/sc);i++){
  const id=k+':'+i+','+j;let t=MAPV.tiles.get(id);if(!t){if(!budget||performance.now()-t0>14){budget=false;continue}t=mapTile(i,j,k)}
  const [px,py]=mapToScreen(i*TILE,j*TILE);x.drawImage(t,px,py,TILE*sc+.6,TILE*sc+.6)}
 x.restore()}
// names: the parts of the city first, then the roads, as you zoom in
let MAP_NAMES=null;
function mapNames(){if(MAP_NAMES)return MAP_NAMES;const out=[],M=MAIN,c=r=>[r.x+r.w/2,r.y+r.h/2];
 out.push(['DHARAVI',...c({x:0,y:0,w:DHW,h:DHH})]);if(GOV)out.push(['GOVANDI',...c(polyBox(GOV.edge))]);
 if(M){for(const T of M.towns)out.push([T.label||{filmi:'FILMI NAGAR',appa:'APPA HEIGHTS',blr:'LITTLE BENGALURU'}[T.key]||T.key.toUpperCase(),...(T.labelAt||c(polyBox(T.poly)))]);
  for(const S of M.slums)out.push([S.name||'',...c(S.box)]);out.push(['JUHU BEACH',...c(polyBox(JUHU))],['UDYOG YARD',...c(UDYOG)],['HIMSHIKHAR RANGE',...c(polyBox(HIMSHIKHAR))],['BARFI GAON',BARFI.x,BARFI.y]);if(HOOPS.on)out.push([HOOPS.name,HOOPS.mid.x,HOOPS.mid.y]);
  const g={};for(const b of M.blds){const z=cornerZone(b.x,b.y);if(!z||z.T||['GOVANDI','OUTSKIRTS','BARFI'].includes(z.key))continue;(g[z.key]=g[z.key]||[]).push(b)}
  for(const [n,bs] of Object.entries(g))out.push([n,bs.reduce((s2,b)=>s2+b.x,0)/bs.length,bs.reduce((s2,b)=>s2+b.y,0)/bs.length])}
 if(COUNTRY)out.push(['OUTSKIRTS',...c(polyBox(COUNTRY.edge))]);
 if(SOUTH)out.push(...SOUTH.names);
 const roads=[];if(M){for(const q of MROADS)if(q.name){const p=along(q.pts,lenOf(q.pts)/2);roads.push([q.name,p.x,p.y,p.ang])}
  for(const T of M.towns)for(const q of T.roads)if(q.name)roads.push([q.name,q.x+q.w/2,q.y+q.h/2,q.v?Math.PI/2:0])}
 if(SOUTH)for(const q of SROADS)if(q.name&&!q.hide){const p=along(q.pts,lenOf(q.pts)/2);roads.push([q.name,p.x,p.y,p.ang])}
 if(GOV)for(const q of GOV.roads)if(q.name)roads.push([q.name,q.x+q.w/2,q.y+q.h/2,q.v?Math.PI/2:0]);
 for(const A of LANE_AREAS)for(const L of A.lanes){const p=L.pts,i=Math.max(1,Math.floor(p.length*.62)),a=p[i-1],b=p[i];roads.push([L.name,(a.x+b.x)/2,(a.y+b.y)/2,Math.abs(b.x-a.x)>Math.abs(b.y-a.y)?0:Math.PI/2])}
 const seen=new Set(),areas=out.filter(o=>o[0]).reverse().filter(o=>!seen.has(o[0])&&seen.add(o[0])).reverse();   // one label per place (the hand-placed one wins over a buildings' centre)
 return MAP_NAMES={areas,roads}}
function mapLabel(t2,px,py,size,col,ang=0,alpha=1){if(alpha<=0)return;x.save();x.globalAlpha=alpha;x.translate(px,py);if(Math.abs(ang)>Math.PI/2)ang+=Math.PI;x.rotate(ang);
 x.font=`bold ${size}px system-ui,sans-serif`;x.textAlign='center';x.lineJoin='round';x.strokeStyle='rgba(10,8,6,.85)';x.lineWidth=size/3.5;x.strokeText(t2,0,size*.35);x.fillStyle=col;x.fillText(t2,0,size*.35);x.restore()}
const MAP_SHOP_COUNT=()=>CORNER_BLIPS.length+(GOV?GOV.shops.length-1:0);
function streetMap(wx,wy,pin){const B=mapBox(),sc=mapFit()*MAPV.z;mapStep();mapEnhance();
 x.save();x.beginPath();x.rect(B.a,B.b,B.w,B.h);x.clip();rect(B.a,B.b,B.w,B.h,'#2f3439');
 {const [vx,vy]=mapToWorld(B.a,B.b),x0=Math.max(GX0,vx),y0=Math.max(GY0,vy),x1=Math.min(WORLD.w,vx+B.w/sc),y1=Math.min(WORLD.h,vy+B.h/sc),[px,py]=mapToScreen(x0,y0);
  while(miniStep());
  x.imageSmoothingEnabled=MAPV.z<6;x.drawImage(mini,(x0-GX0)/MW,(y0-GY0)/MW,(x1-x0)/MW,(y1-y0)/MW,px,py,(x1-x0)*sc,(y1-y0)*sc);x.imageSmoothingEnabled=true}
 const hi=MAPV.hi;if(hi&&MAPV.z>=1.25&&hi.z/MAPV.z<2.5&&MAPV.z/hi.z<2.5){const [px,py]=mapToScreen(hi.rx,hi.ry);x.drawImage(hi.c,px,py,hi.rw*sc,hi.rh*sc)}
 mapStreets();
 const N=mapNames(),aA=cl((MAPV.z-1.4)/.8)*cl((.16-sc)/.06),rA=cl((sc-.03)/.02);
 for(const [n,a,b2] of N.areas){const [px,py]=mapToScreen(a,b2);mapLabel(n,px,py,Math.min(26,12+MAPV.z*2),'#fff4d6',0,aA)}
 if(rA>0)for(const [n,a,b2,ang] of N.roads){const [px,py]=mapToScreen(a,b2);if(px<B.a-300||px>B.a+B.w+300||py<B.b-300||py>B.b+B.h+300)continue;mapLabel(n,px,py,13,'#f4e9c8',ang,rA*.95)}
 const big=MAPV.z<2.5;   // far out: just the badges; closer in, the corner shops too, and names once you're close
 for(const [s2,kind,,local] of BLIPS()){const [px,py]=mapToScreen(s2.x,s2.y);blip(px,py,local?(big?8:10):12,kind)}
 if(MAPV.z>=MAP_SHOPS_Z){const a0=cl((MAPV.z-MAP_SHOPS_Z)/.8);x.save();x.globalAlpha=a0;
  for(const [s2,kind,name] of [...CORNER_BLIPS,...(GOV?GOV.shops.filter(q=>!q.sellable).map(q=>[q,q.word==='MEDICAL'?'medical':q.word==='SWEETS'?'food':'shop',q.name]):[])]){const [px,py]=mapToScreen(s2.x,s2.y);
   if(px<B.a-20||px>B.a+B.w+20||py<B.b-20||py>B.b+B.h+20)continue;blip(px,py,sc>.05?9:7,kind);if(sc>.07)mapLabel(name,px,py+22,12,'#fff4d6',0,a0)}
  x.restore()}
 pin(...mapToScreen(wx,wy));x.restore();
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(B.a,B.b,B.w,B.h);
 for(const [t2,bx,by] of mapButtons()){disc(bx,by,24,'rgba(0,0,0,.8)');x.strokeStyle='#b8903f';x.lineWidth=2;x.beginPath();x.arc(bx,by,24,0,7);x.stroke();label(t2,bx,by+10,30,'#fff4d6')}
 {const zl=Math.log(MAPV.z)/Math.log(MAP_ZMAX()),bx=B.a+B.w-34,y0=B.b+124,y1=B.b+124+120;rect(bx-3,y0,6,y1-y0,'rgba(0,0,0,.7)');disc(bx,y1-(y1-y0)*zl,8,'#b8903f')}
 if(MAPV.z<MAP_SHOPS_Z)label(`ZOOM IN TO SEE ${MAP_SHOP_COUNT()} MORE SHOPS`,B.a+B.w/2,B.b+B.h-12,14,'rgba(255,244,214,.75)')}
function cityMap(){
 rect(0,0,W,H,'rgba(8,5,2,.95)');
 for(const [name,v,cx] of mapTabs()){const on=mapView===v;rect(cx-140,GAP,280,44,on?'#b8903f':'#3a2c18');label(name,cx,GAP+30,20,on?'#17120d':'#fff4d6')}
 const top=GAP*2+44,box={w:W-GAP*2,h:H-top-GAP*2-20};
 const so=area==='station'?stationOutside(save.station):area==='garage'?chopOutside():area==='locker'?lockerOutside():area==='shop'?shopOutside():area==='island'||area==='motihome'||area==='academy'?BUNTY_BERTH:null,wx=area==='dharavi'?P.x:so?so.x:OUTSIDE.x,wy=area==='dharavi'?P.y:so?so.y:OUTSIDE.y,pulse=(performance.now()/900)%1;
 const pin=(px,py)=>{x.beginPath();x.arc(px,py,7+pulse*20,0,7);x.strokeStyle=`rgba(127,240,173,${1-pulse})`;x.lineWidth=3;x.stroke();disc(px,py,6,'#7ff0ad');
  x.font='bold 14px system-ui,sans-serif';const tw=x.measureText('YOU ARE HERE').width+14;rect(px-tw/2,py-36,tw,22,'rgba(0,0,0,.85)');label('YOU ARE HERE',px,py-20,14,'#7ff0ad')};
 if(mapView==='dharavi')streetMap(wx,wy,pin);
 else if(CITY.complete&&CITY.naturalWidth){const k=Math.min(box.w/CITY.naturalWidth,box.h/CITY.naturalHeight),w=CITY.naturalWidth*k,h=CITY.naturalHeight*k,a=(W-w)/2,b=top;
  x.drawImage(CITY,a,b,w,h);const sx=CITY.naturalWidth/2000,sy=CITY.naturalHeight/1706;const uy=wy>=-10000?wy:-10000+(wy+10000)/STRETCH;pin(a+(1077+(wx-7500)/65)*sx*k,b+(745+(uy-2900)/65)*sy*k)}
 else label('Loading map…',640,360,24,'#fff4d6');
 label(byTouch()?(mapView==='dharavi'?'PINCH OR + − : ZOOM  ·  DRAG: MOVE  ·  ✕: CLOSE':'TAP THE NAMES AT THE TOP TO SWITCH  ·  ✕: CLOSE'):mapView==='dharavi'?(usingPad?'R2/L2 ZOOM  ·  STICK MOVE  ·  TOUCHPAD SWITCH  ·  ◯ CLOSE':'SCROLL, PINCH OR +/− ZOOM  ·  DRAG OR ARROWS MOVE  ·  TAB SWITCH  ·  ESC CLOSE'):'TAB OR N: SWITCH MAP   ·   ESC, ENTER OR TAP TO CLOSE',640,H-GAP,15,'#e8dcc0')}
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
 const from=area;area=to;held.clear();target=null;lastStep=performance.now();
 if(to==='dharavi'){if(doorFade&&doorFade.out){const o=doorFade.out;P.x=o.x;P.y=o.y;dir=o.dir;if(o.after)setTimeout(o.after,60)}   // thrown out of a derailed train (js/bombs.js)
  else if(from==='station'){const o=stationOutside(save.station);P.x=o.x;P.y=o.y;dir=o.dir}
  else if(from==='shop'){const o=shopOutside();P.x=o.x;P.y=o.y;dir=o.dir}   // out of a gun or explosives shop
  else if(from==='garage'||from==='locker'){if(from==='locker')lockerLeave();const o=from==='locker'?lockerOutside():chopOutside();if(driving){driving.x=o.x;driving.y=o.y;driving.ang=o.dir;driving.v0=0;driving.zone='dharavi'}P.x=o.x;P.y=o.y;dir=o.dir}   // out of Salim's, still in whatever you drove
  else{Object.assign(P,OUTSIDE);dir=Math.PI/2}follow(true)}
 else if(to==='garage')garageArrive();
 else if(to==='locker')lockerArrive();
 else if(to==='motihome')padArrive();
 else if(to==='academy')acArrive();
 else if(to==='island'){if(from==='academy')academyOutside();else padOutside()}   // out of your house or the academy on the island
 else if(to==='shop')shopArrive();
 else if(to==='station'){if(doorFade&&doorFade.place){const q=doorFade.place;save.station=q.key;P.x=q.x;P.y=q.y;dir=q.dir}   // on or off a train (js/trains.js)
  else{const st=stationOf();P.x=st.spawn.x;P.y=st.spawn.y;dir=-Math.PI/2}gatePrevY=null;followStation(true)}
 else{P.x=595;P.y=HOUSE.h-R-12;dir=-Math.PI/2}
 save.area=area;save.pos=herePos();saveGame()}
function doorShade(){
 if(!doorFade)return;const a=((paused||performance.now())-doorFade.at)/350;
 if(a>=1&&!doorFade.swapped){doorFade.swapped=true;enterArea(doorFade.to)}
 if(a>=2){doorFade=null;return}
 shade(a<1?a:2-a)}
let edgeTick=0;
function doorCheck(){             // called after each step
 if(area==='station'){stationDoorCheck();return}
 if(area==='garage'){garageDoorCheck();return}
 if(area==='locker'){lockerDoorCheck();return}
 if(area==='shop'){shopDoorCheck();return}
 if(area==='island'){islandDoorCheck();return}   // your own front door (js/motihome.js)
 if(area==='motihome'){padDoorCheck();return}
 if(area==='academy'){acDoorCheck();return}   // js/academy.js
 if(area==='dharavi'&&COUNTRY&&chopDoorCheck())return;   // Salim's shutter
 if(area==='house'){
  if(P.y<=HOUSE.h-R+4)return;                          // not in the doorway yet
  if(call.phase!=='done'){P.y=HOUSE.h-R;if(!thought)think('Somebody is calling. I should answer the phone first.');return}
  if(!Object.keys(GUNS).some(carried)){                // no leaving without a gun: turn round and go and get one
   if(auto)return;P.y=HOUSE.h-R;held.clear();target=null;
   think("Wait. I'm not walking into a heist empty-handed.",3200);
   auto={path:[{x:595,y:210},{x:300,y:125}],then:()=>{if(save.glock19)takeOut('glock19');else openTrunk();if(save.glock19){save.equipped='glock19';writeSave();think('Now I am ready.',2200)}}};
   return}
  if(P.y>HOUSE.h+8)goThrough('dharavi');return}
 if(Math.hypot(P.x-STATION_DOOR.x,P.y-STATION_DOOR.y)<90){save.station='metro';goThrough('station');return}          // into Dharavi Metro
 if(Math.hypot(P.x-GOV.stationDoor.x,P.y-GOV.stationDoor.y)<110){save.station='govandi';goThrough('station');return}  // into Govandi station
 if(MAIN){const st=MAIN.stations.find(s=>Math.hypot(P.x-s.door.x,P.y-s.door.y)<(s.grand?160:100));if(st){save.station=st.key;goThrough('station');return}}   // the mainland's stations (and the south's)

 const atDoor=P.y>HOME.y+HOME.h-10&&P.y<HOME.y+HOME.h+R+6&&P.x>HOME_DOOR.l+R-8&&P.x<HOME_DOOR.r-R+8;   // right on our doorstep, not just lined up with it
 if(atDoor){if(save.homeMoved){P.y=HOME.y+HOME.h+R+10;if(!thought)think('Not my house any more. Bunty gave the keys back.',2600);return}goThrough('house');return}   // moved to Moti Tapu (js/motihome.js)
 if(thought||++edgeTick%8)return;   // the wall you are up against: checked every eighth step is plenty
 const gov=inGovandi(P.x,P.y),out=!gov&&inCountry(P.x,P.y),ml=!gov&&!out&&inMainland(P.x,P.y),so=!gov&&!out&&!ml&&southWalls(P.x,P.y),poly=gov?GOV.edge:out?COUNTRY.edge:ml?MAIN.edge:so?so.poly:EDGE,says=gov?GOV.says:out?COUNTRY.says:ml?MAIN.says:so?so.says:EDGE_SAYS;   // the walls of whichever area you are in
 const d=poly.map((p,i)=>segDist(P.x,P.y,p[0],p[1],poly[(i+1)%poly.length][0],poly[(i+1)%poly.length][1])),near=d.indexOf(Math.min(...d));
 const edge=d[near]<R+40?says[near]:
null;
 if(edge&&!thought)think(edge,3200)}
function placeName(){
 if(area==='station')return stationPlace();
 if(area==='garage')return "OUTSKIRTS · SALIM'S CHOP SHOP";
 if(area==='locker')return lockerPlace();
 if(area==='shop')return shopPlace();
 if(area==='island')return islandPlace();
 if(area==='motihome')return 'MOTI TAPU · YOUR HOUSE';
 if(area==='academy')return acPlace();
 if(area!=='dharavi')return 'YOUR HOUSE · DHARAVI';
 if(inGovandi(P.x,P.y))return 'GOVANDI · '+govPlace();
 if(inCountry(P.x,P.y))return countryPlace();
 if(inMainland(P.x,P.y))return mainlandPlace();
 if(inSouth(P.x,P.y))return southPlace();
 for(const [r,name] of PLACES)if(inside(P.x,P.y,r,10))return 'DHARAVI · '+name;
 if(marketDist(P.x,P.y)<MARKET_W/2+20)return 'DHARAVI · BAZAAR GULLY';
 return Math.hypot(P.x-OUTSIDE.x,P.y-OUTSIDE.y)<400?(save.homeMoved?'DHARAVI · YOUR OLD HOUSE':'DHARAVI · OUTSIDE HOME'):'DHARAVI · '+lanePlace(P.x,P.y,'THE GULLIES')}
// ---------- the Dharavi scene ----------
function follow(snap){const yf=yardFocus();if(yf){const tx=Math.max(GX0,Math.min(WORLD.w-W,yf.x-W/2)),ty=Math.max(GY0,Math.min(WORLD.h-H,yf.y-H/2));if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.12;camY+=(ty-camY)*.12}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S;return}   // meeting Salim: frame you both
 const lead=driving?Math.max(-120,Math.min(240,driving.v0*.3)):0;let lx=driving?Math.cos(driving.ang)*lead:0,ly=driving?Math.sin(driving.ang)*lead:0;   // look ahead when driving
 const big=driving&&bigRide(driving);if(big){   // a truck or bus: the camera sits out past the cab, so you see the road in front (behind, when reversing)
  const v=driving.v0||0,back=v<-20,a=driving.ang+(back?Math.PI:0),c=Math.cos(a),sn=Math.sin(a),want=back?80:40+Math.max(0,v)*.4,
   cap=Math.min(Math.abs(c)>.01?(W/2-260)/Math.abs(c):1e9,Math.abs(sn)>.01?(H/2-215)/Math.abs(sn):1e9),k=driving.l/2+Math.min(want,cap);lx=c*k;ly=sn*k}
 const tx=Math.max(GX0,Math.min(WORLD.w-W,P.x+lx-W/2)),ty=Math.max(GY0,Math.min(WORLD.h-H,P.y+ly-H/2));
 const ease=big?.08:.2;if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*ease;camY+=(ty-camY)*ease}
 camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
let worldAt=0;
function prefetchTile(){const i0=Math.floor(camX/TILE)-1,i1=Math.floor((camX+W)/TILE)+1,j0=Math.floor(camY/TILE)-1,j1=Math.floor((camY+H)/TILE)+1;
 const vx=driving?Math.cos(driving.ang):Math.cos(dir),vy=driving?Math.sin(driving.ang):Math.sin(dir);let best=null,bs=-1e9;   // the ring round the screen, ahead of you first
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if(i>i0&&i<i1&&j>j0&&j<j1)continue;if(tiles.has(i+','+j))continue;
  const s=(i-(i0+i1)/2)*vx+(j-(j0+j1)/2)*vy;if(s>bs){bs=s;best=[i,j]}}
 if(best)tileCanvas(best[0],best[1])}
function dharavi(t){
 walk();combatTick();vehiclesTick();const now=performance.now(),dt=paused?0:Math.min(.05,(now-(worldAt||now))/1000);worldAt=now;
 buntyLeash();unshake();follow(false);shakeCam();moveCars(dt);govandiTraffic(dt);buntyTick(dt);copsTick(dt);salimYardTick(dt);
 base(null);   // the ground tiles cover the whole picture
 for(let i=Math.floor(camX/TILE);i<=Math.floor((camX+W)/TILE);i++)for(let j=Math.floor(camY/TILE);j<=Math.floor((camY+H)/TILE);j++)
  {const t=tileCanvas(i,j),a=Math.round(ox+(i*TILE-camX)*S),b=Math.round(oy+(j*TILE-camY)*S),a2=Math.round(ox+((i+1)*TILE-camX)*S),b2=Math.round(oy+((j+1)*TILE-camY)*S);   // on whole screen pixels: crisp
   x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(t,0,0,Math.min(t.width,TILE*tileK*(a2-a)/(TILE*S)),Math.min(t.height,TILE*tileK*(b2-b)/(TILE*S)),a,b,a2-a,b2-b);x.restore()}
 const v={l:camX,r:camX+W,t:camY,b:camY+H},wt=(paused||now)/1000;
 x.save();x.translate(-camX,-camY);G=x;
 drawScorch();drawGunShop(wt);drawPeople(wt,v);govandiDraw(wt,v);drawSmuggler(wt);salimYardDraw(wt);mainlandDraw(wt,v);southDraw(wt,v);buntyDraw(wt,v);worliDraw(wt);drawMob(wt);drawVehicles(wt);valetDraw(wt);devaDraw(wt);for(const c of CARS){const p=carPos(c);if(p.x>v.l-700&&p.x<v.r+700&&p.y>v.t-700&&p.y<v.b+700&&inGovandi(p.x,p.y))drawCar(c)}
 if(typeof drawLodgeLive==='function')drawLodgeLive(wt);
 drawBlasts(wt);
 if(Math.hypot(P.x-OUTSIDE.x,P.y-OUTSIDE.y)<260&&!save.homeMoved)gt('HOME',(HOME_DOOR.l+HOME_DOOR.r)/2,HOME.y+HOME.h-60,26,'#f1d58a');
 if(typeof rlDraw==='function')rlDraw();
 x.restore();
 drawPlayer();
 x.save();x.translate(-camX,-camY);G=x;if(typeof rlOver==='function')rlOver();roadFurniture(wt);drawOverhead(wt);govandiOverhead();drawMetro(wt);mainlandStations();x.restore();G=null;
 {const sun=x.createLinearGradient(0,0,W,H),k=1-darkness();sun.addColorStop(0,`rgba(255,215,140,${.12*k})`);sun.addColorStop(1,`rgba(40,20,10,${.18*k})`);x.fillStyle=sun;x.fillRect(0,0,W,H)}skyLight('street');   // the time of day (js/daynight.js)
 if(salimCut)salimCutHud();else{shopPrompt();lodgePrompt();thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();minimap();vehicleHud();combatHud();joyDraw();valetHud()}worliHud();cheatsDraw();   // salimCut: a cutscene talk (Bunty at Worli Dock: js/bunty.js)
 buntyLeashHud();story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore();
 if(!paused&&performance.now()-now<9)prefetchTile()}   // time to spare this frame: paint a tile just off screen, ready for when you get there
