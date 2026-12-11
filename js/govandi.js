// Govandi Town (area 13 on the city map): the middle-class neighbourhood over Dharavi's east wall.
// Same rules as Dharavi: 30 px per foot, outline traced from the city map, nothing prettied up.
// Modelled on real Mumbai middle-class areas (Govandi, Chembur, Ghatkopar): housing societies ("___ CHS")
// behind compound walls with a gate, a watchman and a name board; 4-7 storey wings with flat terraces,
// black water tanks and dish antennas; paver-block parking; a main road with BEST buses and autos;
// narrow lanes between rows of societies; the Harbour Line overhead with Govandi station; and a
// ground-floor shopping centre on the main road, where NEW SAI MOBILE sells the phone.
// This file loads before dharavi.js; dharavi.js calls govandiBuild() and govandiPeople() while it builds the world.
let GOV=null;
// cars parked as scenery (society compounds, mall lots, tech parks, bungalow porches): painted into the map tiles,
// but each one is also a vehicle a bullet can hit, so it burns and blows up like traffic does (js/explosions.js)
const PROPCARS=[];
function propCar(r){const across=r.w>=r.h;r.v={prop:r,free:1,x:r.x+r.w/2,y:r.y+r.h/2,ang:across?0:Math.PI/2,l:across?r.w:r.h,w:across?r.h:r.w,k:'car',col:r.col,hp:100};PROPCARS.push(r.v);return r}
const TRANS=2100;   // width of the belt where the slum turns into the town (70 ft)
function inPoly(poly,px,py){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[d,e]=poly[j];if((b>py)!==(e>py)&&px<(d-a)*(py-b)/(e-b)+a)c=!c}return c}
const inGovandi=(px,py)=>!!GOV&&inPoly(GOV.edge,px,py);
const SOCIETIES=['SAI KRUPA CHS','SHANTI NIKETAN CHS','OM SHREE GANESH CHS','JAI HIND CHS','NEELKANTH APTS','SUNDER NAGAR CHS','GURU KRUPA CHS','SHIV SHAKTI CHS',
 'MANGAL MURTI CHS','SAI ASHISH CHS','RAM KRISHNA CHS','PANCHSHEEL CHS','NAVJEEVAN CHS','KRISHNA KUNJ CHS','VIGHNAHARTA CHS','SADGURU CHS','EKVIRA CHS','MAHAVIR NAGAR CHS'];
const FACADES=['#e8dcc0','#f0cfae','#cfe0c8','#d8d0e8','#f2e6a8','#e0c0b0','#c8dce0'];
const SHOPFRONTS=[['MOBILE','NEW SAI MOBILE'],['MEDICAL','APNA MEDICAL'],['SWEETS','GUPTA SWEETS'],['XEROX','XEROX · PRINT'],['KIRANA','PATEL KIRANA'],['SALON','STYLE HAIR SALON']];
function fillPoly(poly,v){for(let j=0;j<GH;j++){const py=j*CELL+5+GY0,xs=[];
 for(let i=0,k=poly.length-1;i<poly.length;k=i++){const [a,b]=poly[i],[d,e]=poly[k];if((b>py)!==(e>py))xs.push((d-a)*(py-b)/(e-b)+a)}xs.sort((p,q)=>p-q);
 for(let n=0;n+1<xs.length;n+=2){const a=Math.max(0,Math.ceil((xs[n]-5-GX0)/CELL)),b=Math.min(GW-1,Math.floor((xs[n+1]-5-GX0)/CELL));if(b>=a)GRID.fill(v,j*GW+a,j*GW+b+1)}}}
function govandiBuild(){
 const r=prng(4513);
 const edge=[[1325,745],[1385,780],[1630,777],[1635,960],[1580,1010],[1420,980],[1335,940]].map(([a,b])=>[MAPX(a),MAPY(b)]);
 const says=["Govandi's back wall. The mainland is on the other side.",'The edge of Govandi. (More of Mumbai opens in later updates.)',
  'The edge of Govandi. The creek is past this wall.','The edge of Govandi. (More of Mumbai opens in later updates.)',
  'The edge of Govandi. (More of Mumbai opens in later updates.)','The edge of Govandi. (More of Mumbai opens in later updates.)',null];   // no wall between Dharavi and Govandi: the last edge is open
 // ---- 1. the street network comes first; every road runs out through a gate in the outer wall ----
 const baigan={x:26400,y:2000,w:600,h:WORLD.h-2000,name:'BAIGANWADI ROAD',v:1,kerb:60,median:0,light:1};
 const main={x:28600,y:2000,w:1200,h:WORLD.h-2000,name:'GOVANDI STATION ROAD',v:1,kerb:150,median:60};
 const tata={x:baigan.x,y:9000,w:WORLD.w-baigan.x,h:900,name:'TATA NAGAR ROAD',kerb:120,median:0};
 const deonar={x:baigan.x,y:14000,w:WORLD.w-baigan.x,h:900,name:'DEONAR ROAD',kerb:120,median:0};
 const shivaji={x:38800,y:2000,w:900,h:WORLD.h-2000,name:'SHIVAJI NAGAR ROAD',v:1,kerb:120,median:0};   // the east side's own north-south road
 const roads=[baigan,main,shivaji,tata,deonar];
 const green=[[MAPX(1392),MAPY(600)],[MAPX(1392),MAPY(837)],[MAPX(1460),MAPY(904)],[MAPX(1375),MAPY(1020)],[MAPX(1360),MAPY(1060)]];
 const nala={x:23000,y:NALA.y,w:WORLD.w-23000,h:NALA.h},bankN=6200,bankS=7250;     // the nala, with a walkway along each bank
 const vlane={x:32200,w:600},vlane2={x:35800,w:600},vlane3={x:42400,w:600};          // north-south lanes east of the main road
 const hlanes=[[11300,11900],[16300,16900],[18600,19200]];                            // 20 ft lanes between the roads
 const nalaBridges=[[baigan.x,baigan.x+baigan.w],[main.x,main.x+main.w],[vlane.x,vlane.x+vlane.w],[vlane2.x,vlane2.x+vlane2.w],[shivaji.x,shivaji.x+shivaji.w],[vlane3.x,vlane3.x+vlane3.w],[25200,25350]];
 // landmarks each take a block of their own
 const park={x:29900,y:7350,w:1550,h:1550},mandir={x:31600,y:8350,w:500,h:550};
 const centre={x:27100,y:10000,w:1400,h:1200};                                       // Sai Shopping Centre, shops facing the main road
 const station={x:31600,y:12500,w:1600,h:650},forecourt={x:31600,y:13150,w:1600,h:850},stationDoor={x:32400,y:13300};
 const garageCell={x:27100,y:15000,w:1400,h:1200};
 const depot={x:27100,y:7350,w:1400,h:1550};   // BEST bus depot, under the Harbour Line
 const shared=[edge[6],edge[0]];
 const school={x:36500,y:7350,w:2200,h:1550};   // BMC municipal school, playground in front
 const reserved=[grow(school,100),grow(depot,100),grow(park,100),grow(mandir,100),grow(centre,100),grow(station,250),forecourt,grow(garageCell,100)];
 const nearGreen=(rc,m)=>{const L=lenOf(green);for(let d=0;d<L;d+=100){const p=along(green,d);if(inside(p.x,p.y,rc,m))return true}return false};
 GOV={nala,nalaBridges,edge,says,roads,green,station,stationDoor,park,mandir,centre,plots:[],chawls:[],infill:[],trees:[],shops:[],watchmen:[],gaps:[],gates:[],routes:[],cars:[],lanes:[]};
 fillPoly(edge,0);   // no dividing wall: the slum runs into the town through the Baiganwadi belt (step 2)
 {let a=nala.x;for(const [l,r2] of [...nalaBridges].sort((p,q)=>p[0]-q[0])){if(l>a)fillRect({x:a,y:nala.y,w:l-a,h:nala.h},2);a=r2}fillRect({x:a,y:nala.y,w:nala.x+nala.w-a,h:nala.h},2)}
 LINES.push({path:green,col:'#2ea84a',trains:[[1,2000],[-1,11000]],len:lenOf(green)});
 // where each road meets the outer wall: that is a gate
 const outer=edge.slice(0,6).map((p,i)=>[p,edge[i+1]]);   // every edge except the open one shared with Dharavi
 const meet=(q)=>{const pts=[];for(const [a,b] of outer){
   if(q.v){const cx=q.x+q.w/2;if((a[0]-cx)*(b[0]-cx)<=0&&a[0]!==b[0])pts.push({x:cx,y:a[1]+(b[1]-a[1])*(cx-a[0])/(b[0]-a[0])})}
   else{const cy=q.y+q.h/2;if((a[1]-cy)*(b[1]-cy)<=0&&a[1]!==b[1])pts.push({x:a[0]+(b[0]-a[0])*(cy-a[1])/(b[1]-a[1]),y:cy})}}return pts};
 for(const q of roads)for(const g of meet(q))GOV.gates.push({...g,road:q});
 const gateOf=(q,side)=>{const gs=GOV.gates.filter(g=>g.road===q);return side==='n'?gs.reduce((m,g)=>g.y<m.y?g:m):side==='s'?gs.reduce((m,g)=>g.y>m.y?g:m):gs.reduce((m,g)=>g.x>m.x?g:m)};
 // ---- 2. traffic routes, gate to gate. Mumbai drives on the left: southbound on the east half, eastbound on the north half ----
 const lx=(q,dir)=>q.x+q.w*(dir>0?(q.light?.67:.68):(q.light?.33:.32)),ly=(q,dir)=>q.y+q.h*(dir>0?.32:.68);
 const N=q=>gateOf(q,'n').y-1500,S_=q=>gateOf(q,'s').y+1500,E=q=>gateOf(q,'e').x+1500;
 const route=(pts,light)=>{pts=roundRoute(pts,light?380:520);GOV.routes.push({pts,light,len:lenOf(pts)})};   // corners rounded, so cars curve round them
 route([[lx(main,1),N(main)],[lx(main,1),S_(main)]]);                                              // straight down the main road
 route([[lx(main,-1),S_(main)],[lx(main,-1),N(main)]]);                                            // and up it
 route([[E(tata),ly(tata,-1)],[lx(main,1),ly(tata,-1)],[lx(main,1),S_(main)]]);                    // in from the east, then south
 route([[lx(main,1),N(main)],[lx(main,1),ly(tata,1)],[E(tata),ly(tata,1)]]);                       // down from the north, then east
 route([[E(deonar),ly(deonar,-1)],[lx(main,-1),ly(deonar,-1)],[lx(main,-1),N(main)]]);             // in from the east, then north
 route([[lx(main,-1),S_(main)],[lx(main,-1),ly(deonar,1)],[E(deonar),ly(deonar,1)]]);              // up from the south, then east
 route([[E(tata),ly(tata,-1)],[lx(baigan,-1),ly(tata,-1)],[lx(baigan,-1),N(baigan)]],1);           // autos cutting through Baiganwadi
 route([[lx(baigan,1),N(baigan)],[lx(baigan,1),ly(deonar,1)],[E(deonar),ly(deonar,1)]],1);
 route([[lx(shivaji,1),N(shivaji)],[lx(shivaji,1),S_(shivaji)]]);                                  // Shivaji Nagar Road, both ways
 route([[lx(shivaji,-1),S_(shivaji)],[lx(shivaji,-1),N(shivaji)]]);
 route([[E(tata),ly(tata,-1)],[lx(shivaji,1),ly(tata,-1)],[lx(shivaji,1),S_(shivaji)]]);
 route([[lx(shivaji,-1),S_(shivaji)],[lx(shivaji,-1),ly(deonar,1)],[E(deonar),ly(deonar,1)]]);
 // ---- 3. the transition belt (Baiganwadi): shanties by Dharavi turn into pucca houses, then chawls, up to Baiganwadi Road ----
 const edgeX=y=>shared[1][0]+(shared[0][0]-shared[1][0])*(y-shared[1][1])/(shared[0][1]-shared[1][1]);
 GOV.trans=[];GOV.transLanes=[];
 for(let y=shared[1][1]+60;y<shared[0][1];){const rowH=380+r()*260;
  let x=Math.max(edgeX(y),edgeX(y+rowH))+120+r()*60;const laneY=y+rowH;
  while(x<baigan.x-250){const span=baigan.x-edgeX(y+rowH/2),f=Math.min(1,(x-edgeX(y+rowH/2))/span),lane=110+f*110;
   let bw=360+f*600+r()*(260+f*300);if(x+bw>baigan.x-100)bw=baigan.x-100-x;if(bw<250)break;
   const rc={x,y,w:bw,h:rowH-(110+f*60)},pts=[[rc.x,rc.y],[rc.x+rc.w,rc.y],[rc.x,rc.y+rc.h],[rc.x+rc.w,rc.y+rc.h]];
   if(pts.every(([px,py])=>inPoly(edge,px,py))&&!(rc.y<bankS&&rc.y+rc.h>bankN)&&!nearGreen(rc,150)){
    const q=r(),kind=q<1-f*1.4?'shanty':q<1.6-f*1.2?'house':'chawl';
    GOV.trans.push({...rc,kind,face:r()<.5?'up':'down',seed:Math.floor(r()*1e6),two:r()>.6});fillRect(rc,2)}
   x+=bw+lane}
  GOV.transLanes.push(laneY-60);y+=rowH}
 // ---- 4. blocks: everything between the roads and lanes is a block, and every block is filled ----
 const wallDist=(px,py)=>Math.min(...outer.map(([a,b])=>segDist(px,py,a[0],a[1],b[0],b[1])));
 const ok=(px,py)=>inPoly(edge,px,py)&&wallDist(px,py)>300;                           // a 10 ft lane runs along the outer wall
 function trim(rc){   // shrink a cell until it sits inside the town with a lane along the wall
  for(let n=0;n<60;n++){const c=[[rc.x,rc.y],[rc.x+rc.w,rc.y],[rc.x,rc.y+rc.h],[rc.x+rc.w,rc.y+rc.h]].map(([a,b])=>ok(a,b));
   if(c.every(Boolean))return rc.w>=450&&rc.h>=450?rc:null;
   if(!c[0]&&!c[1]){rc.y+=100;rc.h-=100}else if(!c[2]&&!c[3])rc.h-=100;else if(!c[0]&&!c[2]){rc.x+=100;rc.w-=100}else if(!c[1]&&!c[3])rc.w-=100;
   else if(!c[0]){if(rc.w>rc.h){rc.x+=100;rc.w-=100}else{rc.y+=100;rc.h-=100}}else if(!c[1]){if(rc.w>rc.h)rc.w-=100;else{rc.y+=100;rc.h-=100}}
   else if(!c[2]){if(rc.w>rc.h){rc.x+=100;rc.w-=100}else rc.h-=100}else{if(rc.w>rc.h)rc.w-=100;else rc.h-=100}
   if(rc.w<450||rc.h<450)return null}return null}
 const rows=[[2000,bankN],[bankS,tata.y],[tata.y+tata.h,hlanes[0][0]],[hlanes[0][1],deonar.y],[deonar.y+deonar.h,hlanes[1][0]],[hlanes[1][1],hlanes[2][0]],[hlanes[2][1],WORLD.h]];
 const cols=[[baigan.x+baigan.w,main.x],[main.x+main.w,vlane.x],[vlane.x+vlane.w,vlane2.x],[vlane2.x+vlane2.w,shivaji.x],[shivaji.x+shivaji.w,vlane3.x],[vlane3.x+vlane3.w,WORLD.w]];
 const faceOf=(y0,y1)=>{const roadAbove=[tata,deonar].some(q=>Math.abs(q.y+q.h-y0)<5),roadBelow=[tata,deonar].some(q=>Math.abs(q.y-y1)<5);
  return roadAbove?'up':roadBelow?'down':y0<=2000?'down':y1>=WORLD.h?'up':r()<.5?'up':'down'};
 const obstacles=[...reserved];{const L=lenOf(green);for(let d=0;d<L;d+=150){const p=along(green,d);obstacles.push({x:p.x-260,y:p.y-260,w:520,h:520})}}
 for(const [y0,y1] of rows)for(const [x0,x1] of cols){
  for(const part of splitAround({x:x0,y:y0,w:x1-x0,h:y1-y0})){const cell=trim({...part});
   if(cell&&(cell.w*cell.h>part.w*part.h*.6||cell.w>=1500&&cell.h>=1000)){fillCell(cell,faceOf(y0,y1));continue}
   // a block cut by a slanted wall: fill it in strips that step down along the wall instead of leaving it empty
   for(let sx=part.x;sx<part.x+part.w-300;sx+=700){const strip=trim({x:sx,y:part.y,w:Math.min(700,part.x+part.w-sx),h:part.h});
    if(strip)addHouses(strip,faceOf(y0,y1))}}}
 // a block that meets a landmark or the Harbour Line gives up only the part it covers, keeping the biggest clean rectangles
 function splitAround(c,depth=0){
  const o=obstacles.find(o=>hit(c,o,0));if(!o)return[c];if(depth>40)return[];
  const opts=[{...c,w:o.x-c.x},{...c,x:o.x+o.w,w:c.x+c.w-(o.x+o.w)},{...c,h:o.y-c.y},{...c,y:o.y+o.h,h:c.y+c.h-(o.y+o.h)}]
   .filter(q=>q.w>=450&&q.h>=450).sort((p,q)=>q.w*q.h-p.w*p.h);
  if(!opts.length)return[];
  const out=splitAround(opts[0],depth+1);
  if(depth<3){const second=opts.find(q=>q!==opts[0]&&!hit(q,opts[0],-1));if(second)out.push(...splitAround(second,depth+1))}
  return out}
 function fillCell(c,face){
  if(c.w>=1500&&c.h>=1300&&r()<.8){const n=Math.max(1,Math.round(c.w/2200)),w=c.w/n;    // housing societies, wall to wall
   for(let i=0;i<n;i++)GOV.plots.push({x:c.x+i*w,y:c.y,w,h:c.h,face,seed:Math.floor(r()*1e6)})}
  else if(c.w>=900&&c.h>=800){let y=c.y,k=0;while(c.y+c.h-y>=700){const d=Math.min(800+r()*200,c.y+c.h-y);   // old chawls: long, thin, stacked with a courtyard between
   GOV.chawls.push({x:c.x,y,w:c.w,h:d,face:k++%2?'up':'down',seed:Math.floor(r()*1e6)});y+=d+240}}
  else{let x=c.x;while(x<c.x+c.w-300){let w=Math.min(450+r()*350,c.x+c.w-x);if(c.x+c.w-x-w<400)w=c.x+c.w-x;   // a row of small houses
   addHouses({x,y:c.y,w,h:c.h},face);x+=w+120}}}
 function addHouses(c,face){   // deep plots get two houses back to back, each facing its own lane
  if(c.h>1200){const h2=(c.h-80)/2;GOV.infill.push({x:c.x,y:c.y,w:c.w,h:h2,kind:'house',face:'up',seed:Math.floor(r()*1e6)});GOV.infill.push({x:c.x,y:c.y+h2+80,w:c.w,h:h2,kind:'house',face:'down',seed:Math.floor(r()*1e6)})}
  else GOV.infill.push({...c,kind:'house',face,seed:Math.floor(r()*1e6)})}
 GOV.infill.push({...garageCell,kind:'garage',face:'down',seed:7});
 GOV.school=school;{const sc=school,wall=24,gx=sc.x+sc.w/2-250;sc.gate=gx;sc.bld={x:sc.x+120,y:sc.y+120,w:sc.w-240,h:480};
  fillRect({x:sc.x,y:sc.y,w:sc.w,h:wall},2);fillRect({x:sc.x,y:sc.y,w:wall,h:sc.h},2);fillRect({x:sc.x+sc.w-wall,y:sc.y,w:wall,h:sc.h},2);
  fillRect({x:sc.x,y:sc.y+sc.h-wall,w:gx-sc.x,h:wall},2);fillRect({x:gx+500,y:sc.y+sc.h-wall,w:sc.x+sc.w-gx-500,h:wall},2);fillRect(sc.bld,2)}
 GOV.depot=depot;GOV.buses=[0,1,2].map(i=>({x:depot.x+180+i*380,y:depot.y+200,w:240,h:1080}));for(const b of GOV.buses)fillRect(b,2);
 // under the Harbour Line: an auto stand and rows of parked scooters, the way the space under a viaduct gets used
 GOV.parked=[];{const L=lenOf(green);for(let d=0;d<L;d+=420){const p=along(green,d),nx=-Math.sin(p.ang),ny=Math.cos(p.ang);
  for(const side of [-1,1]){const cx=p.x+nx*side*190,cy=p.y+ny*side*190,kind=r()<.55?'auto':'scooter',l=kind==='auto'?255:170,w=kind==='auto'?130:60;
   const box={x:cx-l/2-20,y:cy-l/2-20,w:l+40,h:l+40};
   if(!ok(cx,cy)||roads.some(q=>hit(box,q,60))||hit(box,nala,250)||reserved.some(q=>hit(box,q,40))||r()<.3)continue;
   GOV.parked.push({x:cx,y:cy,ang:p.ang+Math.PI/2,kind,col:['#2f4f6f','#c0392b','#e8e2d8','#1d1d22'][Math.floor(r()*4)]});
   fillCapsule(cx-Math.cos(p.ang+Math.PI/2)*l/2,cy-Math.sin(p.ang+Math.PI/2)*l/2,cx+Math.cos(p.ang+Math.PI/2)*l/2,cy+Math.sin(p.ang+Math.PI/2)*l/2,w,2)}}}
 // the lanes, for people to walk along
 for(const [a,b] of [[bankN,nala.y],[nala.y+nala.h,bankS],...hlanes])GOV.lanes.push({x:baigan.x+baigan.w,y:a,w:WORLD.w-baigan.x,h:b-a});   // the two nala walkways are separate lanes
 for(const vl of [vlane,vlane2,vlane3])GOV.lanes.push({x:vl.x,y:2000,w:vl.w,h:WORLD.h-2000});
 // junctions: wherever a north-south road meets an east-west one
 GOV.junctions=[];for(const a of roads.filter(q=>q.v))for(const b of roads.filter(q=>!q.v))if(hit(a,b,0)){
  const j={x:Math.max(a.x,b.x),y:Math.max(a.y,b.y),vr:a,hr:b};j.w=Math.min(a.x+a.w,b.x+b.w)-j.x;j.h=Math.min(a.y+a.h,b.y+b.h)-j.y;
  j.west=b.x<a.x-1;j.east=b.x+b.w>a.x+a.w+1;j.north=a.y<b.y-1;j.south=a.y+a.h>b.y+b.h+1;GOV.junctions.push(j)}
 // street lights along the footpaths, and a BEST bus stop on the main road
 GOV.lights=[];for(const q of roads)if(!q.light)for(let t=800;t<(q.v?q.h:q.w);t+=1500)for(const side of [0,1]){
  const lx2=q.v?q.x+(side?q.w-q.kerb+20:q.kerb-20):q.x+t,ly2=q.v?q.y+t:q.y+(side?q.h-q.kerb+20:q.kerb-20);
  if(inPoly(edge,lx2,ly2)&&!GOV.junctions.some(j=>inside(lx2,ly2,j,200)))GOV.lights.push({x:lx2,y:ly2,v:q.v,side})}
 GOV.busStop={x:main.x+main.w-150,y:12200,w:150,h:520};
 // ---- 5. what is inside each compound ----
 for(const p of GOV.plots){const s=p.seed,rr=prng(s),wall=24,ring=260;
  p.name=SOCIETIES[s%SOCIETIES.length];p.col=FACADES[s%FACADES.length];
  const gw=420,gx=p.x+wall+ring*.6+rr()*(p.w-gw-wall*2-ring*1.2);p.gate={x:gx,w:gw};
  const gy=p.face==='up'?p.y:p.y+p.h-wall,by=p.face==='up'?p.y+p.h-wall:p.y;
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);
  fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const iw=p.w-ring*2,ih=p.h-ring*2;
  p.wings=iw>2500&&rr()<.6?[{x:p.x+ring,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'A'},{x:p.x+ring+(iw+ring)/2,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'B'}]:[{x:p.x+ring,y:p.y+ring,w:iw,h:ih,l:'A'}];
  for(const b of p.wings){b.floors=4+Math.floor(rr()*4);fillRect(b,2)}
  const cy=p.face==='up'?p.y+wall+30:p.y+p.h-wall-30-130;p.cabin={x:gx+gw+30,y:cy,w:130,h:130};fillRect(p.cabin,2);
  GOV.watchmen.push({x:gx+gw+95,y:p.face==='up'?cy+175:cy-45,ang:p.face==='up'?-Math.PI/2:Math.PI/2});
  p.cars=[];const backY=p.face==='up'?p.y+p.h-wall-20-165:p.y+wall+20;
  for(let cx=p.x+wall+120;cx<p.x+p.w-wall-500;cx+=520)if(rr()<.55){const c={x:cx,y:backY,w:390,h:165,col:['#e8e2d8','#c0392b','#2f4f6f','#7a7a7a','#1d1d22'][Math.floor(rr()*5)]};p.cars.push(propCar(c));fillRect(c,2)}
  p.scooters=[];for(let i=0;i<2+rr()*3;i++){const sx=p.wings[0].x+60+i*200,sy=p.face==='up'?p.wings[0].y-75:p.wings[0].y+p.wings[0].h+15;if(sx<p.wings[0].x+p.wings[0].w-200)p.scooters.push({x:sx,y:sy})}
  for(const [tx,ty] of [[p.x+wall+80,p.y+wall+80],[p.x+p.w-wall-80,p.y+wall+80],[p.x+wall+80,p.y+p.h-wall-80],[p.x+p.w-wall-80,p.y+p.h-wall-80]])
   if(rr()<.35){GOV.trees.push({x:tx,y:ty,r:150+rr()*90,seed:Math.floor(rr()*1e6)});fillCircle(tx,ty,22,2)}
  p.road=roads.find(q=>q.v&&!q.light&&(Math.abs(p.x+p.w-q.x)<5||Math.abs(p.x-(q.x+q.w))<5))}   // societies on the main road rent their wall out as shops
 for(const c of [...GOV.chawls,...GOV.infill])fillRect(c,2);
 fillRect(station,2);fillRect(mandir,2);fillRect(centre,2);
 SHOPFRONTS.forEach(([word,name],i)=>{const fy=centre.y+60+i*(centre.h-120)/SHOPFRONTS.length+((centre.h-120)/SHOPFRONTS.length)/2;GOV.shops.push({x:centre.x+centre.w+60+100,y:fy,word,name,seed:i,sellable:word==='MOBILE'})});
 for(let i=0;i<10;i++){const tx=park.x+200+r()*(park.w-400),ty=park.y+200+r()*(park.h-400);if(Math.hypot(tx-park.x-park.w/2,ty-park.y-park.h/2)<400)continue;GOV.trees.push({x:tx,y:ty,r:160+r()*100,seed:i});fillCircle(tx,ty,24,2)}
 for(const q of roads)if(!q.light)for(let s=600;s<(q.v?q.h:q.w);s+=900+r()*300){   // trees along the footpaths
  for(const side of [0,1]){const tx=q.v?q.x+(side?q.w-q.kerb/2:q.kerb/2):q.x+s,ty=q.v?q.y+s:q.y+(side?q.h-q.kerb/2:q.kerb/2);
   if(!inPoly(edge,tx,ty)||roads.some(o=>o!==q&&inside(tx,ty,o,60))||inside(tx,ty,nala,200)||r()<.4)continue;GOV.trees.push({x:tx,y:ty,r:130+r()*80,seed:Math.floor(r()*1e6)});fillCircle(tx,ty,20,2)}}
 for(let d=900;d<lenOf(green);d+=1800){const p=along(green,d);if(inPoly(edge,p.x,p.y)&&!inside(p.x,p.y,station,150)&&!inside(p.x,p.y,nala,150)&&!roads.some(q=>inside(p.x,p.y,q,60))){PILLARS.push(p)}}
 // ---- 6. what gets painted (above anything of Dharavi's that spills past the old border) ----
 add({x:23000,y:2000,w:WORLD.w-23000,h:WORLD.h-2000,layer:7.5,draw:drawGovGround});
 add({x:23000,y:2000,w:WORLD.w-23000,h:WORLD.h-2000,layer:7.55,draw:drawGovLanes});
 add({x:23000,y:0,w:WORLD.w-23000,h:WORLD.h,layer:7.6,draw:drawGovRoads});
 for(const p of GOV.plots)add({x:p.x-200,y:p.y-200,w:p.w+400,h:p.h+400,layer:7.7,draw:()=>drawSociety(p)});
 for(const c of GOV.chawls)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>drawChawl(c)});
 for(const c of GOV.trans)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>c.kind==='shanty'?drawHouse(c):c.kind==='house'?drawSmallHouse(c):drawChawl(c)});
 for(const c of GOV.infill)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>c.kind==='garage'?drawGarage(c):drawSmallHouse(c)});
 add({...grow(station,300),layer:8,draw:drawGovStation});add({...grow(park,50),layer:7.7,draw:drawPark});add({...grow(mandir,200),layer:8,draw:drawMandir});
 add({...grow(centre,300),layer:8,draw:drawCentre});add({...grow(depot,100),layer:7.7,draw:drawDepot});add({...grow(school,150),layer:7.7,draw:drawSchool});
 for(const v of GOV.parked)add({x:v.x-200,y:v.y-200,w:400,h:400,layer:7.8,draw:()=>drawParked(v)});
 add({x:23000,y:2000,w:WORLD.w-23000,h:WORLD.h-2000,layer:9.5,draw:drawGovWall})}
function govandiPeople(){   // people on the footpaths, in the lanes and in Baiganwadi; then the traffic
 const r=prng(77);
 for(const q of GOV.roads){const len=q.v?q.h:q.w;for(let s=300;s<len-1300;s+=900+r()*700)for(const side of [0,1]){if(r()<.35)continue;
  const off=side?(q.v?q.w:q.h)-60:60,a=q.v?{x:q.x+off,y:q.y+s}:{x:q.x+s,y:q.y+off},b=q.v?{x:a.x,y:a.y+500+r()*700}:{x:a.x+500+r()*700,y:a.y};
  if(inGovandi(a.x,a.y)&&inGovandi(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18))PEOPLE.push({a,b,...look()})}}
 for(const l of GOV.lanes){const v=l.h>l.w,len=v?l.h:l.w;for(let s=200;s<len-1000;s+=1200+r()*900){if(r()<.4)continue;
  const a=v?{x:l.x+l.w/2+(r()-.5)*200,y:l.y+s}:{x:l.x+s,y:l.y+l.h/2+(r()-.5)*120},b=v?{x:a.x,y:a.y+600+r()*500}:{x:a.x+600+r()*500,y:a.y};
  if(inGovandi(a.x,a.y)&&inGovandi(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18))PEOPLE.push({a,b,...look()})}}
 for(const ly of GOV.transLanes){const x0=edgeXAt(ly)+40;if(r()<.6&&clear(x0,ly,x0+1400,ly,18))PEOPLE.push({a:{x:x0,y:ly},b:{x:x0+1400,y:ly},...look()})}
 // traffic: every vehicle follows its route from one gate to another, then starts again
 const kinds=KINDS,light=KINDS.filter(k=>k.k==='auto'||k.k==='bike');
 for(const rt of GOV.routes)for(let s=r()*1500;s<rt.len-800;s+=2200+r()*2400){const K=(rt.light?light:kinds)[Math.floor(r()*(rt.light?light:kinds).length)];
  GOV.cars.push({route:rt.pts,len:rt.len,s,...K,v:K.v*(.85+r()*.3)*(rt.light?.8:1),col:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a'][Math.floor(r()*5)],i:GOV.cars.length})}}
let trafficTick=0;
const carShown=(c,p)=>{const k=Math.round(c.s/300);if(c._shk!==k){c._shk=k;c._sh=inGovandi(p.x,p.y)||inMainland(p.x,p.y)||inCountry(p.x,p.y)}return c._sh};   // in Govandi, the outskirts or the mainland
const carSolid=c=>!c.route||carShown(c,carPos(c));   // a car driving on past a gate is not drawn, so it must not hit or block you either
function govandiTraffic(dt){if(!GOV)return;
 const pos=GOV.cars.map(c=>carPos(c)),CELL2=1500,grid=new Map();   // a grid of who is where, so each car only looks at the cars near it
 pos.forEach((q,m)=>{const k=Math.floor(q.x/CELL2)+','+Math.floor(q.y/CELL2);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(m)});
 trafficTick++;const cx=camX+W/2,cy=camY+H/2;
 GOV.cars.forEach((c,n)=>{const p=pos[n];let dt1=dt;
  const fx0=Math.abs(p.x-cx),fy0=Math.abs(p.y-cy);
  if(fx0>9000||fy0>8000){if((n+trafficTick)%16)return;dt1=dt*16}else if(fx0>3500||fy0>3000){if((n+trafficTick)%4)return;dt1=dt*4}   // off screen: less often, in bigger steps
  const fx=Math.cos(p.ang),fy=Math.sin(p.ang);
  const ahead=(qx,qy,gap,half)=>{const dx=qx-p.x,dy=qy-p.y,f=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);return f>0&&f<gap&&side<half};
  const forMe=stopsForYou(c,ahead);   // stop for you, if he sees you in time (js/vehicles.js)
  let stop=forMe||PARKED.some(o=>{const q=vPos(o);return ahead(q.x,q.y,(c.l+o.l)/2+90,(c.w+o.w)/2+20)});   // and for anything parked in the road
  if(!stop){const ci=Math.floor(p.x/CELL2),cj=Math.floor(p.y/CELL2);
   for(let i=ci-1;i<=ci+1&&!stop;i++)for(let j=cj-1;j<=cj+1&&!stop;j++)for(const m of grid.get(i+','+j)||[]){if(m===n)continue;const o=GOV.cars[m],q=pos[m];
    if(Math.abs(q.x-p.x)>1500||Math.abs(q.y-p.y)>1500||!ahead(q.x,q.y,(c.l+o.l)/2+90,(c.w+o.w)/2+20))continue;
    const turn=Math.abs(Math.atan2(Math.sin(q.ang-p.ang),Math.cos(q.ang-p.ang)));
    if(turn<.8||c.i>o.i){stop=true;break}}}   // queue behind cars going your way; at a crossing the later car gives way
  c.honk=forMe&&!c.wrecked;const kf=(c.route._k&&c.route._k[p.i])||1;c.kf=(c.kf||1)+(kf-(c.kf||1))*Math.min(1,dt1*2.5);   // ease off for a bend, then back up to speed
  if(!stop&&!c.wrecked){c.s+=c.v*c.kf*dt1;if(Math.abs(p.x-P.x)<1500&&Math.abs(p.y-P.y)<1500)carHits(c)}if(c.s>c.len)c.s=0})}
// ---------- painting ----------
const govPath=()=>{G.beginPath();GOV.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath()};
function drawGovGround(){G.save();govPath();G.clip();gr(23000,2000,WORLD.w,WORLD.h,'#5e594f');   // open ground: dust, patches, rubbish; the lanes and roads are paved on top   // paved lanes, patched and potholed
 for(let i=0;i<9000;i++){const s=i*7.3;gr(23000+rnd(s)*13500,2000+rnd(s+.4)*18800,6+rnd(s+.8)*14,4,i%3?'rgba(0,0,0,.12)':'rgba(255,255,255,.05)')}
 for(let i=0;i<160;i++)ge(23000+rnd(i+90)*13500,2000+rnd(i+91)*18800,40+rnd(i)*60,24+rnd(i+2)*20,0,'rgba(30,28,24,.35)');
 if(GOV.green){G.lineCap='round';gl(GOV.green,'#7a766c',700)}   // the strip under the Harbour Line
 const [s0,s1]=[GOV.edge[6],GOV.edge[0]],mx=(s0[0]+s1[0])/2,my=(s0[1]+s1[1])/2,l=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]),nx=(s1[1]-s0[1])/l*-1,ny=(s1[0]-s0[0])/l;
 const fade=G.createLinearGradient(mx,my,mx+nx*TRANS*1.2,my+ny*TRANS*1.2);fade.addColorStop(0,'#5f5444');fade.addColorStop(.35,'rgba(95,84,68,.75)');fade.addColorStop(1,'rgba(95,84,68,0)');
 G.fillStyle=fade;G.fillRect(23000,2000,WORLD.w,WORLD.h);   // Dharavi's dirt fading into Govandi's paving
 for(let i=0;i<2500;i++){const s=i*3.1,px=edgeXAt(2000+rnd(s)*16000)+rnd(s+.5)*TRANS,py=2000+rnd(s)*16000;gr(px,py,6+rnd(s+.2)*10,4,['#3f372d','#c0392b','#2f6f8f','#e8e2d8'][i%4])}   // litter thinning out
 const n=GOV.nala;gr(n.x,n.y-40,n.w,n.h+80,'#8d8478');gr(n.x,n.y,n.w,n.h,'#2f3a33');
 for(let i=0;i<500;i++)ge(n.x+rnd(i+4900)*n.w,n.y+30+rnd(i+4950)*(n.h-60),20+rnd(i)*70,10+rnd(i+3)*16,0,i%3?'rgba(90,120,60,.5)':'rgba(170,160,120,.45)');
 for(const [l,r2] of GOV.nalaBridges)if(r2-l<400){gr(l,n.y-50,r2-l,n.h+100,'#9a917f');gr(l-8,n.y-40,10,n.h+80,'#4a4036');gr(r2-2,n.y-40,10,n.h+80,'#4a4036')}
 gr(n.x,n.y-46,n.w,8,'#5d5a52');gr(n.x,n.y+n.h+38,n.w,8,'#5d5a52');   // railings along the walled nala
 G.restore()}
const edgeXAt=y=>{const [s0,s1]=[GOV.edge[6],GOV.edge[0]];return s0[0]+(s1[0]-s0[0])*(y-s0[1])/(s1[1]-s0[1])};
function drawGovLanes(){G.save();govPath();G.clip();   // the 20 ft lanes: concrete, with an open drain along each edge
 for(const l of GOV.lanes){gr(l.x,l.y,l.w,l.h,'#86817a');const v=l.h>l.w;
  if(v){gr(l.x,l.y,14,l.h,'#3f3b34');gr(l.x+l.w-14,l.y,14,l.h,'#3f3b34');for(let y=l.y;y<l.y+l.h;y+=300)gr(l.x+14,y,l.w-28,4,'rgba(0,0,0,.12)')}
  else{gr(l.x,l.y,l.w,14,'#3f3b34');gr(l.x,l.y+l.h-14,l.w,14,'#3f3b34');for(let x=l.x;x<l.x+l.w;x+=300)gr(x,l.y+14,4,l.h-28,'rgba(0,0,0,.12)')}
  for(let i=0;i<l.w*l.h/9000;i++){const s=l.x+l.y+i;gr(l.x+rnd(s)*l.w,l.y+rnd(s+.5)*l.h,6+rnd(s+.2)*10,4,i%3?'rgba(0,0,0,.14)':'rgba(255,255,255,.05)')}}
 G.restore()}
function drawGovRoads(){   // all of Govandi's roads at once, so junctions are proper junctions
 const fp='#7d766a',edgeC='#a39c8c',tar='#46433f';
 for(const q of GOV.roads)gr(q.x,q.y,q.w,q.h,tar);
 for(const q of GOV.roads){const k=q.kerb;if(!k)continue;   // footpaths with a kerb line
  if(q.v){gr(q.x,q.y,k,q.h,fp);gr(q.x+q.w-k,q.y,k,q.h,fp);gr(q.x+k-10,q.y,10,q.h,edgeC);gr(q.x+q.w-k,q.y,10,q.h,edgeC);for(let y=q.y;y<q.y+q.h;y+=90){gr(q.x,y,k-10,3,'rgba(0,0,0,.15)');gr(q.x+q.w-k+10,y,k-10,3,'rgba(0,0,0,.15)')}}
  else{gr(q.x,q.y,q.w,k,fp);gr(q.x,q.y+q.h-k,q.w,k,fp);gr(q.x,q.y+k-10,q.w,10,edgeC);gr(q.x,q.y+q.h-k,q.w,10,edgeC);for(let x=q.x;x<q.x+q.w;x+=90){gr(x,q.y,3,k-10,'rgba(0,0,0,.15)');gr(x,q.y+q.h-k+10,3,k-10,'rgba(0,0,0,.15)')}}}
 for(const j of GOV.junctions){const kv=j.vr.kerb,kh=j.hr.kerb;gr(j.x,j.y,j.w,j.h,tar);   // open the crossing, then put back the footpath where a road does not carry on
  if(!j.west)gr(j.x,j.y,kv,j.h,fp);if(!j.east)gr(j.x+j.w-kv,j.y,kv,j.h,fp);if(!j.north)gr(j.x,j.y,j.w,kh,fp);if(!j.south)gr(j.x,j.y+j.h-kh,j.w,kh,fp);
  for(const [cx,cy] of [[j.x,j.y],[j.x+j.w-kv,j.y],[j.x,j.y+j.h-kh],[j.x+j.w-kv,j.y+j.h-kh]])gr(cx,cy,kv,kh,fp);   // the four corners
  const zebra=(x0,y0,w,h,across)=>{for(let o=20;o<(across?w:h)-20;o+=80)across?gr(x0+o,y0,40,h,'#e8e2d0'):gr(x0,y0+o,w,40,'#e8e2d0')};
  if(j.north)zebra(j.vr.x+kv,j.y-220,j.vr.w-kv*2,160,true);if(j.south)zebra(j.vr.x+kv,j.y+j.h+60,j.vr.w-kv*2,160,true);
  if(j.west)zebra(j.x-220,j.hr.y+kh,160,j.hr.h-kh*2,false);if(j.east)zebra(j.x+j.w+60,j.hr.y+kh,160,j.hr.h-kh*2,false)}
 const nearJ=(rc,m)=>GOV.junctions.some(j=>hit(rc,j,m));
 for(const q of GOV.roads){const k=q.kerb,cw=(q.v?q.w:q.h)-k*2;   // lane markings, stopping short of every junction
  if(q.median){const m=q.v?{x:q.x+q.w/2-q.median/2,y:q.y,w:q.median,h:q.h}:{x:q.x,y:q.y+q.h/2-q.median/2,w:q.w,h:q.median};
   for(let t=0;t<(q.v?q.h:q.w);t+=100){const seg=q.v?{...m,y:q.y+t,h:100}:{...m,x:q.x+t,w:100};if(!nearJ(seg,260))gr(seg.x,seg.y,seg.w,seg.h,'#8a8170')}}
  for(const f of q.light||cw<800?[.5]:[.25,.75])for(let t=0;t<(q.v?q.h:q.w);t+=320){
   const d=q.v?{x:q.x+k+cw*f-8,y:q.y+t,w:16,h:160}:{x:q.x+t,y:q.y+k+cw*f-8,w:160,h:16};if(!nearJ(d,300))gr(d.x,d.y,d.w,d.h,'#d8cfa8')}
  for(let t=2000;t<(q.v?q.h:q.w);t+=4500){const cx=q.v?q.x+q.w/2:q.x+t,cy=q.v?q.y+t:q.y+q.h/2;if(nearJ({x:cx-1200,y:cy-1200,w:2400,h:2400},0)||!inGovandi(cx,cy))continue;
   const lane=q.light||cw<800?cw*.25:0;   // a road with one centre line: the name goes in a lane, clear of the dashes
   G.save();G.translate(cx,cy);if(q.v)G.rotate(-Math.PI/2);gt(q.name,0,lane+(q.light?20:30),q.light?54:80,'rgba(240,235,220,.22)');G.restore()}}
 for(const l of GOV.lanes)for(const q of GOV.roads){   // dropped kerbs where each lane meets a road
  const k=q.kerb;if(!k)continue;
  if(q.v&&l.h<l.w&&l.y>q.y&&l.y+l.h<q.y+q.h){if(l.x<q.x&&l.x+l.w>q.x)gr(q.x,l.y,k,l.h,'#6e675c');if(l.x<q.x+q.w&&l.x+l.w>q.x+q.w)gr(q.x+q.w-k,l.y,k,l.h,'#6e675c')}
  if(!q.v&&l.w<l.h&&l.x>q.x&&l.x+l.w<q.x+q.w){if(l.y<q.y&&l.y+l.h>q.y)gr(l.x,q.y,l.w,k,'#6e675c');if(l.y<q.y+q.h&&l.y+l.h>q.y+q.h)gr(l.x,q.y+q.h-k,l.w,k,'#6e675c')}}
 for(const L of GOV.lights){gd(L.x,L.y,14,'#2b2a27');const ax=L.v?(L.side?-70:70):0,ay=L.v?0:(L.side?-70:70);gl([[L.x,L.y],[L.x+ax,L.y+ay]],'#2b2a27',8);gd(L.x+ax,L.y+ay,16,'#e8e0b0')}
 const b=GOV.busStop;gr(b.x+16,b.y+16,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#b5322a');gr(b.x+10,b.y+10,b.w-20,b.h-20,'#d14a3a');   // bus shelter roof
 G.save();G.translate(b.x+b.w/2,b.y+b.h/2);G.rotate(-Math.PI/2);gt('BEST BUS STOP',0,12,34,'#f2ecd8');G.restore()}
function drawSociety(p){const {x:a,y:b,w,h}=p,s=p.seed,wall=24;
 gr(a,b,w,h,'#8f8a7e');G.strokeStyle='rgba(0,0,0,.08)';G.lineWidth=3;for(let x0=a;x0<a+w;x0+=60)for(let y0=b;y0<b+h;y0+=40)G.strokeRect(x0,y0,60,40);   // paver blocks
 for(let i=0;i<14;i++)ge(a+rnd(s+i)*w,b+rnd(s+i+.5)*h,20+rnd(s+i+.2)*40,10+rnd(s+i+.3)*16,0,'rgba(60,50,40,.18)');   // oil and water stains
 if(rnd(s+3)>.5){const gx2=p.face==='up'?a+w-300:a+60,gy2=p.face==='up'?b+h-300:b+60;gr(gx2,gy2,240,240,'#5f7a4a');gd(gx2+120,gy2+120,70,'#4f6b3e')}   // a scrap of garden
 for(const b2 of p.wings){gr(b2.x+(b2.floors>5?160:110),b2.y+(b2.floors>5?160:110),b2.w,b2.h,'rgba(0,0,0,.32)');gr(b2.x,b2.y,b2.w,b2.h,'#bdb8ac');
  G.strokeStyle='#d2ccbe';G.lineWidth=30;G.strokeRect(b2.x+15,b2.y+15,b2.w-30,b2.h-30);   // parapet
  for(let i=0;i<22;i++)ge(b2.x+rnd(s+i*3)*b2.w,b2.y+rnd(s+i*5)*b2.h,20+rnd(s+i)*60,14+rnd(s+i+1)*30,0,'rgba(70,60,50,.14)');   // monsoon stains
  gr(b2.x+b2.w/2-170,b2.y+b2.h/2-150,340,300,'#a8a293');gr(b2.x+b2.w/2-170,b2.y+b2.h/2-150,340,24,'#cfc9ba');   // stair and lift room
  for(let i=0;i<3;i++){const tx=b2.x+b2.w/2+(i-1)*150,ty=b2.y+b2.h/2-230;gd(tx,ty,52,'#17161f');gd(tx,ty,36,'#2b2a36');gd(tx,ty,12,'#17161f')}   // Sintex tanks
  for(let i=0;i<4;i++){const dx=b2.x+120+rnd(s+i+40)*(b2.w-240),dy=b2.y+120+rnd(s+i+41)*(b2.h-240);ge(dx,dy,34,26,.5,'#d9d3e8');gl([[dx,dy],[dx+20,dy+26]],'#26142f',5)}   // dish antennas
  for(let i=0;i<3;i++){const ly=b2.y+b2.h-140-i*60;gl([[b2.x+80,ly],[b2.x+b2.w*.4,ly]],'rgba(40,30,20,.6)',3);for(let k=0;k<5;k++)gr(b2.x+100+k*60,ly,40,50,FACADES[(s+k+i)%FACADES.length])}   // washing on the terrace
  gt(b2.l+' WING',b2.x+b2.w/2,b2.y+b2.h-60,80,'rgba(90,80,70,.35)');
  const fy=p.face==='up'?b2.y:b2.y+b2.h-50;gr(b2.x,fy,b2.w,50,p.col);for(let k=b2.x+80;k<b2.x+b2.w-60;k+=170)gr(k,fy+10,90,30,'#5a6a72');   // facade with windows, on the gate side
  const dx2=b2.x+b2.w/2-70,dy2=p.face==='up'?b2.y-10:b2.y+b2.h-30;gr(dx2,dy2,140,40,'#5d4030')}
 for(const c of p.cars){if(c.v.burnt)continue;gr(c.x+16,c.y+18,c.w,c.h,'rgba(0,0,0,.3)');G.beginPath();G.roundRect(c.x,c.y,c.w,c.h,30);G.fillStyle=c.col;G.fill();gr(c.x+70,c.y+14,c.w-150,c.h-28,'rgba(0,0,0,.25)');gr(c.x+c.w-90,c.y+16,36,c.h-32,'#8fe0e8')}
 for(const sc of p.scooters){gr(sc.x,sc.y,170,60,['#2f4f6f','#c0392b','#e8e2d8'][Math.floor(sc.x)%3]);gd(sc.x+20,sc.y+30,22,'#17161f');gd(sc.x+150,sc.y+30,22,'#17161f')}
 // compound wall and gate
 const gy=p.face==='up'?b:b+h-wall,{x:gx,w:gw}=p.gate,wc='#cfc6b2';
 gr(a,gy,gx-a,wall,wc);gr(gx+gw,gy,a+w-gx-gw,wall,wc);gr(a,p.face==='up'?b+h-wall:b,w,wall,wc);gr(a,b,wall,h,wc);gr(a+w-wall,b,wall,h,wc);
 for(let i=0;i<3;i++)gl([[gx+i*gw/2,gy],[gx+i*gw/2,gy+wall]],'#3a3f44',8);gr(gx-20,gy-10,20,wall+20,'#a39a86');gr(gx+gw,gy-10,20,wall+20,'#a39a86');
 gr(p.cabin.x,p.cabin.y,p.cabin.w,p.cabin.h,'#d8c89a');gr(p.cabin.x,p.cabin.y,p.cabin.w,16,'#a8402f');
 const by=p.face==='up'?b-70:b+h+20;G.font='bold 36px system-ui,sans-serif';const tw=Math.min(w-120,G.measureText(p.name).width+40);
 gr(gx-tw-40,by,tw,50,'#2b3a52');gt(p.name,gx-40-tw/2,by+37,32,'#f2ecd8','center',tw-20);   // society name board
 if(p.road){const right=Math.abs(a+w-p.road.x)<5,sx=right?a+w:a-70;   // shops let into the road-facing wall
  for(let y0=b+100;y0<b+h-400;y0+=420){gr(sx,y0,70,360,['#c0392b','#2f6f8f','#d98c2b','#3a7d44'][(s+y0)%4]);for(let k=0;k<360;k+=48)gr(sx,y0+k,70,24,'rgba(255,255,255,.3)');
   G.save();G.translate(right?a+w-40:a+40,y0+180);G.rotate(right?-Math.PI/2:Math.PI/2);gr(-170,-24,340,48,'#e8d6a0');gt(SHOP_WORDS[(s+y0)%SHOP_WORDS.length],0,13,30,'#4a1c14','center',320);G.restore()}}}
function drawChawl(c){const s=c.seed;gr(c.x+70,c.y+70,c.w,c.h,'rgba(0,0,0,.32)');   // old two-storey chawl: tin roof, a common balcony on the lane side
 gr(c.x,c.y,c.w,c.h,['#8e8a80','#7a6a5a','#9a958a'][s%3]);for(let k=14;k<c.w;k+=28)gr(c.x+k,c.y,8,c.h,'rgba(0,0,0,.13)');
 gr(c.x,c.y+c.h/2-8,c.w,16,'rgba(0,0,0,.18)');for(let i=0;i<6;i++)gr(c.x+rnd(s+i)*(c.w-60),c.y+rnd(s+i+.5)*(c.h-30),30+rnd(s+i)*50,14,'rgba(110,52,20,.4)');
 const fy=c.face==='up'?c.y:c.y+c.h-60;gr(c.x,fy,c.w,60,FACADES[s%FACADES.length]);gr(c.x,fy+(c.face==='up'?0:40),c.w,20,'rgba(60,50,40,.35)');
 for(let k=c.x+60;k<c.x+c.w-80;k+=150)gr(k,fy+14,70,32,'#4a3a2a');
 for(let k=c.x+40;k<c.x+c.w-60;k+=110)gr(k,c.face==='up'?c.y-30:c.y+c.h+6,60,24,FACADES[(s+k)%FACADES.length]);   // washing over the balcony rail
 if(c.w>900)gt('CHAWL NO. '+(1+s%40),c.x+c.w/2,c.y+c.h/2+16,44,'rgba(40,30,20,.4)')}
function drawSmallHouse(c){const s=c.seed;gr(c.x+90,c.y+90,c.w,c.h,'rgba(0,0,0,.32)');   // a small two-storey pucca house: flat roof, one tank, a dish
 gr(c.x,c.y,c.w,c.h,'#b5ae9e');G.strokeStyle='#cbc4b3';G.lineWidth=20;G.strokeRect(c.x+10,c.y+10,c.w-20,c.h-20);
 for(let i=0;i<8;i++)ge(c.x+rnd(s+i)*c.w,c.y+rnd(s+i+.5)*c.h,20+rnd(s+i)*40,12+rnd(s+i+1)*20,0,'rgba(70,60,50,.15)');
 gd(c.x+c.w-90,c.y+90,44,'#17161f');gd(c.x+c.w-90,c.y+90,30,'#2b2a36');if(rnd(s+3)>.5){ge(c.x+90,c.y+c.h-90,30,22,.5,'#d9d3e8')}
 const fy=c.face==='up'?c.y:c.y+c.h-40;gr(c.x,fy,c.w,40,FACADES[s%FACADES.length]);gr(c.x+c.w/2-50,fy+(c.face==='up'?0:10),100,30,'#5d4030')}
function drawGarage(c){const s=c.seed;gr(c.x+60,c.y+60,c.w,c.h,'rgba(0,0,0,.3)');gr(c.x,c.y,c.w,c.h,'#4a4a48');   // motor garage: oily floor, a car half taken apart
 for(let i=0;i<10;i++)ge(c.x+rnd(s+i)*c.w,c.y+rnd(s+i+.5)*c.h,20+rnd(s+i)*40,12,0,'rgba(10,10,10,.5)');
 for(let k=0;k<c.w;k+=30)gr(c.x+k,c.y,10,c.h*.45,'rgba(140,130,120,.5)');
 G.beginPath();G.roundRect(c.x+c.w/2-195,c.y+c.h-260,390,165,30);G.fillStyle=['#c0392b','#e8e2d8','#2f4f6f'][s%3];G.fill();gr(c.x+c.w/2-120,c.y+c.h-245,200,135,'rgba(0,0,0,.4)');
 for(let i=0;i<4;i++){gd(c.x+60+i*70,c.y+c.h-60,27,'#171513');gd(c.x+60+i*70,c.y+c.h-60,11,'#5a5148')}
 gr(c.x+20,c.y+20,Math.min(c.w-40,420),56,'#2b3a52');gt('SHREE MOTOR GARAGE',c.x+20+Math.min(c.w-40,420)/2,c.y+58,30,'#f2ecd8','center',Math.min(c.w-60,400))}
function drawSchool(){const sc=GOV.school,b=sc.bld,wall=24;gr(sc.x,sc.y,sc.w,sc.h,'#8a7a5a');   // dusty playground
 for(let i=0;i<300;i++)gr(sc.x+rnd(i+70)*sc.w,sc.y+rnd(i+71)*sc.h,6,4,i%2?'#7a6a4a':'#9a8a6a');
 gr(sc.x+sc.w/2-380,sc.y+760,760,480,'rgba(255,255,255,.05)');G.strokeStyle='rgba(240,230,200,.45)';G.lineWidth=8;G.strokeRect(sc.x+sc.w/2-380,sc.y+760,760,480);   // kabaddi court
 gr(b.x+60,b.y+60,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#d8c89a');gr(b.x,b.y+b.h-50,b.w,50,'#c9955a');for(let k=b.x+60;k<b.x+b.w-60;k+=160)gr(k,b.y+b.h-40,90,30,'#5a6a72');
 gr(b.x+b.w/2-280,b.y+60,560,80,'#2b3a52');gt('BMC SCHOOL · SHIVAJI NAGAR',b.x+b.w/2,b.y+114,34,'#f2ecd8','center',540);
 gl([[sc.x+sc.w-200,sc.y+700],[sc.x+sc.w-200,sc.y+400]],'#5a5a5a',8);gp([[sc.x+sc.w-200,sc.y+400],[sc.x+sc.w-90,sc.y+440],[sc.x+sc.w-200,sc.y+480]],'#ff9933');   // flagpole
 const wc='#cfc6b2';gr(sc.x,sc.y,sc.w,wall,wc);gr(sc.x,sc.y,wall,sc.h,wc);gr(sc.x+sc.w-wall,sc.y,wall,sc.h,wc);gr(sc.x,sc.y+sc.h-wall,sc.gate-sc.x,wall,wc);gr(sc.gate+500,sc.y+sc.h-wall,sc.x+sc.w-sc.gate-500,wall,wc)}
function drawDepot(){const d=GOV.depot;gr(d.x,d.y,d.w,d.h,'#55524c');G.strokeStyle='#d8cfa8';G.lineWidth=8;
 for(let i=0;i<=3;i++)gl([[d.x+120+i*380,d.y+120],[d.x+120+i*380,d.y+d.h-120]],'#d8cfa8',8);   // bus bays
 for(const b of GOV.buses){gr(b.x+20,b.y+24,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#b5322a');gr(b.x+20,b.y+20,b.w-40,b.h-40,'#d14a3a');gr(b.x+b.w/2-20,b.y+40,40,b.h-80,'#e8e2d8')}
 G.strokeStyle='#3a3f44';G.lineWidth=14;G.strokeRect(d.x,d.y,d.w,d.h);gr(d.x+d.w-14,d.y+d.h/2-250,14,500,'#55524c');   // fence, gate onto the main road
 gr(d.x+60,d.y+d.h-100,d.w-120,70,'#b5322a');gt('BEST DEPOT · GOVANDI',d.x+d.w/2,d.y+d.h-52,34,'#f2ecd8','center',d.w-140)}
function drawParked(v){G.save();G.translate(v.x,v.y);G.rotate(v.ang);   // parked under the viaduct, all pointing the same way
 if(v.kind==='auto'){G.beginPath();G.roundRect(-127,-65,255,130,40);G.fillStyle='#17161f';G.fill();G.beginPath();G.roundRect(-117,-59,185,118,34);G.fillStyle='#ffc41f';G.fill();gr(71,-49,30,98,'#8fe0e8')}
 else{gr(-85,-30,170,60,v.col);gd(-65,0,22,'#17161f');gd(65,0,22,'#17161f');gr(-30,-18,50,36,'#2b2a27')}
 G.restore()}
function drawPark(){const q=GOV.park;gr(q.x,q.y,q.w,q.h,'#5f7a4a');for(let i=0;i<500;i++)gr(q.x+rnd(i+3)*q.w,q.y+rnd(i+4)*q.h,8,5,i%2?'#4f6b3e':'#7a8a5a');
 G.strokeStyle='#b8a888';G.lineWidth=120;G.beginPath();G.ellipse(q.x+q.w/2,q.y+q.h/2,q.w/2-260,q.h/2-260,0,0,7);G.stroke();   // walking track
 for(const [bx,byy] of [[q.x+q.w/2-200,q.y+q.h/2],[q.x+q.w/2+80,q.y+q.h/2-60]]){gr(bx,byy,160,50,'#8a6a42')}
 G.strokeStyle='#3a3f44';G.lineWidth=14;G.strokeRect(q.x,q.y,q.w,q.h);gr(q.x+q.w/2-200,q.y+q.h-14,400,14,'#6f6b62');
 gr(q.x+q.w/2-360,q.y+q.h+20,720,60,'#2b3a52');gt('NANA-NANI PARK',q.x+q.w/2,q.y+q.h+64,40,'#f2ecd8')}
function drawMandir(){const m=GOV.mandir,cx=m.x+m.w/2,cy=m.y+m.h/2;gr(m.x+20,m.y+20,m.w,m.h,'rgba(0,0,0,.3)');
 for(const [d,c] of [[0,'#e8e0cc'],[60,'#f2c060'],[120,'#e8861c']])gr(m.x+d,m.y+d,m.w-d*2,m.h-d*2,c);gl([[cx,cy],[cx,cy-200]],'#5a3a22',8);gp([[cx,cy-200],[cx+90,cy-175],[cx,cy-150]],'#ff7a1a');
 gt('SAI MANDIR',cx,m.y+m.h+70,36,'#4a1c14')}
function drawGovStation(){const s=GOV.station;gr(s.x+40,s.y+40,s.w,s.h,'rgba(0,0,0,.35)');gr(s.x,s.y,s.w,s.h,'#a8a498');gr(s.x,s.y+s.h/2-30,s.w,60,'#2ea84a');
 gr(s.x+s.w/2-150,s.y+s.h,300,120,'#7d766a');for(let a=0;a<5;a++)gr(s.x+s.w/2-150,s.y+s.h+a*24,300,8,'#5d5446');
 gr(s.x+100,s.y+60,s.w-200,120,'#17161f');gt('GOVANDI',s.x+s.w/2,s.y+145,80,'#e8e0c8')}
function drawCentre(){const c=GOV.centre;gr(c.x+60,c.y+60,c.w,c.h,'rgba(0,0,0,.35)');gr(c.x,c.y,c.w,c.h,'#c9c3b4');G.strokeStyle='#ddd7c8';G.lineWidth=30;G.strokeRect(c.x+15,c.y+15,c.w-30,c.h-30);
 for(let i=0;i<3;i++){gd(c.x+200+i*250,c.y+200,48,'#17161f');gd(c.x+200+i*250,c.y+200,32,'#2b2a36')}
 G.save();G.translate(c.x+c.w/2,c.y+c.h/2+200);G.rotate(-Math.PI/2);gt('SAI SHOPPING CENTRE',0,20,60,'rgba(90,80,70,.4)');G.restore();
 for(const sh of GOV.shops){const y0=sh.y-((c.h-120)/SHOPFRONTS.length)/2+10,hh=(c.h-120)/SHOPFRONTS.length-20;
  gr(c.x+c.w,y0,90,hh,['#c0392b','#2f6f8f','#d98c2b','#3a7d44','#6a4c93','#b5322a'][sh.seed]);for(let k=0;k<hh;k+=48)gr(c.x+c.w,y0+k,90,24,'rgba(255,255,255,.3)');
  G.save();G.translate(c.x+c.w-50,sh.y);G.rotate(-Math.PI/2);gr(-hh/2+10,-30,hh-20,60,'#ffe14d');gt(sh.name,0,14,30,'#4a1c14','center',hh-40);G.restore()}}
function drawGovWall(){G.save();G.strokeStyle='#8c8172';G.lineWidth=60;G.beginPath();GOV.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.stroke();G.restore();   // outer wall only: nothing between Dharavi and Govandi
 for(const g of GOV.gates){const q=g.road,v=q.v;G.save();G.translate(g.x,g.y);if(!v)G.rotate(Math.PI/2);   // a gate where each road leaves town
  const W2=v?q.w:q.h;gr(-W2/2,-60,W2,120,'#46433f');gr(-W2/2-30,-80,40,160,'#a39a86');gr(W2/2-10,-80,40,160,'#a39a86');G.restore()}}
// ---------- the minimap: Govandi drawn as a proper map (G is the minimap, scaled to world units) ----------
function govandiMinimap(){
 G.save();govPath();G.clip();
 gr(22000,0,WORLD.w,WORLD.h,'#8f8676');                                          // open ground
 gl(GOV.green,'#8a8272',700,'round');                                            // the strip under the Harbour Line
 for(const l of GOV.lanes)gr(l.x,l.y,l.w,l.h,'#b3aa98');                         // lanes
 const n=GOV.nala;gr(n.x,n.y,n.w,n.h,'#3d6a74');for(const [l,r2] of GOV.nalaBridges)gr(l,n.y,r2-l,n.h,'#b3aa98');
 for(const q of GOV.roads)gr(q.x,q.y,q.w,q.h,'#d8d0b8');                         // roads, with a centre line
 for(const q of GOV.roads)q.v?gr(q.x+q.w/2-25,q.y,50,q.h,'#a89f8c'):gr(q.x,q.y+q.h/2-25,q.w,50,'#a89f8c');
 for(const j of GOV.junctions)gr(j.x,j.y,j.w,j.h,'#d8d0b8');
 const pk=GOV.park;gr(pk.x,pk.y,pk.w,pk.h,'#6f9a52');
 for(const p of GOV.plots){gr(p.x,p.y,p.w,p.h,'#c4bba8');for(const w of p.wings)gr(w.x,w.y,w.w,w.h,'#4a4036')}   // society compounds and their wings
 for(const c of [...GOV.chawls,...GOV.infill,...GOV.trans])gr(c.x,c.y,c.w,c.h,'#4a4036');
 const d=GOV.depot;gr(d.x,d.y,d.w,d.h,'#8a3a30');gr(GOV.school.x,GOV.school.y,GOV.school.w,GOV.school.h,'#b8a27a');gr(GOV.school.bld.x,GOV.school.bld.y,GOV.school.bld.w,GOV.school.bld.h,'#fff4d6');
 gr(GOV.mandir.x,GOV.mandir.y,GOV.mandir.w,GOV.mandir.h,'#e8861c');
 for(const r2 of [GOV.station,GOV.centre])gr(r2.x,r2.y,r2.w,r2.h,'#fff4d6');
 G.restore()}
// ---------- every frame ----------
function govandiDraw(t,v){if(!GOV)return;
 for(const c of GOV.cars){const p=carPos(c);if(p.x>v.l-700&&p.x<v.r+700&&p.y>v.t-700&&p.y<v.b+700&&carShown(c,p))drawCar(c)}
 for(const w of GOV.watchmen)if(w.x>v.l-100&&w.x<v.r+100&&w.y>v.t-100&&w.y<v.b+100)person(w.x,w.y,w.ang,{shirt:'#7a6a4a',hair:'#17110d',v:0,ph:0},t,false)}
function govandiOverhead(){if(!GOV)return;   // tree canopies over the player, see-through when you stand under one
 for(const tr of GOV.trees){if(tr.x<camX-tr.r||tr.x>camX+W+tr.r||tr.y<camY-tr.r||tr.y>camY+H+tr.r)continue;
  G.save();G.globalAlpha=Math.hypot(P.x-tr.x,P.y-tr.y)<tr.r?.35:.95;gd(tr.x+30,tr.y+40,tr.r,'rgba(0,0,0,.25)');
  for(let i=0;i<6;i++){const g=i/6*6.28+tr.seed;gd(tr.x+Math.cos(g)*tr.r*.45,tr.y+Math.sin(g)*tr.r*.45,tr.r*.6,i%2?'#3f6a34':'#4d7a3c')}gd(tr.x,tr.y,tr.r*.55,'#5a8a46');G.restore()}}
function govPlace(){
 for(const p of GOV.plots)if(inside(P.x,P.y,p))return p.name;
 if(inside(P.x,P.y,GOV.park,40))return 'NANA-NANI PARK';
 if(inside(P.x,P.y,grow(GOV.centre,400)))return 'SAI SHOPPING CENTRE';
 if(inside(P.x,P.y,grow(GOV.station,500)))return 'GOVANDI STATION';
 if(inside(P.x,P.y,GOV.depot,40))return 'BEST DEPOT';
 if(inside(P.x,P.y,GOV.school,40))return 'BMC SCHOOL';
 for(const q of GOV.roads)if(inside(P.x,P.y,q))return q.name;
 return segDist(P.x,P.y,GOV.edge[6][0],GOV.edge[6][1],GOV.edge[0][0],GOV.edge[0][1])<TRANS?'BAIGANWADI':inside(P.x,P.y,GOV.nala,80)?'NALA':'THE LANES'}
