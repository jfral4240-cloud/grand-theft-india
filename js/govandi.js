// Govandi Town (area 13 on the city map): the middle-class neighbourhood over Dharavi's east wall.
// Same rules as Dharavi: 30 px per foot, outline traced from the city map, nothing prettied up.
// Modelled on real Mumbai middle-class areas (Govandi, Chembur, Ghatkopar): housing societies ("___ CHS")
// behind compound walls with a gate, a watchman and a name board; 4-7 storey wings with flat terraces,
// black water tanks and dish antennas; paver-block parking; a main road with BEST buses and autos;
// narrow lanes between rows of societies; the Harbour Line overhead with Govandi station; and a
// ground-floor shopping centre on the main road, where NEW SAI MOBILE sells the phone.
// This file loads before dharavi.js; dharavi.js calls govandiBuild() and govandiPeople() while it builds the world.
let GOV=null;
const TRANS=2100;   // width of the belt where the slum turns into the town (70 ft)
function inPoly(poly,px,py){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[d,e]=poly[j];if((b>py)!==(e>py)&&px<(d-a)*(py-b)/(e-b)+a)c=!c}return c}
const inGovandi=(px,py)=>!!GOV&&inPoly(GOV.edge,px,py);
const SOCIETIES=['SAI KRUPA CHS','SHANTI NIKETAN CHS','OM SHREE GANESH CHS','JAI HIND CHS','NEELKANTH APTS','SUNDER NAGAR CHS','GURU KRUPA CHS','SHIV SHAKTI CHS',
 'MANGAL MURTI CHS','SAI ASHISH CHS','RAM KRISHNA CHS','PANCHSHEEL CHS','NAVJEEVAN CHS','KRISHNA KUNJ CHS','VIGHNAHARTA CHS','SADGURU CHS','EKVIRA CHS','MAHAVIR NAGAR CHS'];
const FACADES=['#e8dcc0','#f0cfae','#cfe0c8','#d8d0e8','#f2e6a8','#e0c0b0','#c8dce0'];
const SHOPFRONTS=[['MOBILE','NEW SAI MOBILE'],['MEDICAL','APNA MEDICAL'],['SWEETS','GUPTA SWEETS'],['XEROX','XEROX · PRINT'],['KIRANA','PATEL KIRANA'],['SALON','STYLE HAIR SALON']];
function fillPoly(poly,v){for(let j=0;j<GH;j++){const py=j*CELL+5,xs=[];
 for(let i=0,k=poly.length-1;i<poly.length;k=i++){const [a,b]=poly[i],[d,e]=poly[k];if((b>py)!==(e>py))xs.push((d-a)*(py-b)/(e-b)+a)}xs.sort((p,q)=>p-q);
 for(let n=0;n+1<xs.length;n+=2){const a=Math.max(0,Math.ceil((xs[n]-5)/CELL)),b=Math.min(GW-1,Math.floor((xs[n+1]-5)/CELL));if(b>=a)GRID.fill(v,j*GW+a,j*GW+b+1)}}}
function govandiBuild(){
 const r=prng(4513);
 const edge=[[1325,745],[1385,780],[1505,777],[1510,960],[1475,1010],[1420,980],[1335,940]].map(([a,b])=>[MAPX(a),MAPY(b)]);
 const says=['The edge of Govandi. (More of Mumbai opens in later updates.)','The edge of Govandi. (More of Mumbai opens in later updates.)',
  'The edge of Govandi. The creek is past this wall.','The edge of Govandi. (More of Mumbai opens in later updates.)',
  'The edge of Govandi. (More of Mumbai opens in later updates.)','The edge of Govandi. (More of Mumbai opens in later updates.)',null];   // no wall between Dharavi and Govandi: the last edge is open
 const main={x:28600,y:4000,w:1200,h:WORLD.h-4000,name:'GOVANDI STATION ROAD',v:1,kerb:150,median:60};
 const cross=[{x:24700,y:9000,w:WORLD.w-24700,h:900,name:'TATA NAGAR ROAD',kerb:120,median:0},{x:24900,y:14000,w:WORLD.w-24900,h:900,name:'DEONAR ROAD',kerb:120,median:0}];
 const green=[[MAPX(1392),MAPY(600)],[MAPX(1392),MAPY(837)],[MAPX(1460),MAPY(904)],[MAPX(1375),MAPY(1020)],[MAPX(1360),MAPY(1060)]];
 const station={x:MAPX(1460)-600,y:MAPY(904)-600,w:1200,h:650},stationDoor={x:MAPX(1460),y:MAPY(904)+120};
 const park={x:30600,y:7150,w:2400,h:1750},mandir={x:25600,y:10150,w:500,h:500},centre={x:27700,y:10050,w:900,h:1500};
 const shared=[edge[6],edge[0]];                                  // the wall Govandi shares with Dharavi
 const nala={x:23000,y:NALA.y,w:WORLD.w-23000,h:NALA.h},nalaBridges=[[main.x,main.x+main.w],[26150,26300],[31800,31950],[34200,34350]];
 const keepClear=[{x:nala.x,y:nala.y-200,w:nala.w,h:nala.h+400},grow(station,200),{x:station.x-200,y:station.y+station.h,w:station.w+400,h:900},grow(park,120),grow(mandir,200),grow(centre,160)];
 const nearGreen=(rc,m)=>{const L=lenOf(green);for(let d=0;d<L;d+=100){const p=along(green,d);if(inside(p.x,p.y,rc,m))return true}return false};
 GOV={nala,nalaBridges,edge,says,roads:[main,...cross],green,station,stationDoor,park,mandir,centre,plots:[],chawls:[],infill:[],trees:[],shops:[],watchmen:[],gaps:[]};
 // 1. open up the town, then put back the wall it shares with Dharavi
 fillPoly(edge,0);   // no dividing wall: the slum runs straight into the town through a transition belt (step 2)
 {let a=nala.x;for(const [l,r2] of [...nalaBridges].sort((p,q)=>p[0]-q[0])){if(l>a)fillRect({x:a,y:nala.y,w:l-a,h:nala.h},2);a=r2}fillRect({x:a,y:nala.y,w:nala.x+nala.w-a,h:nala.h},2)}   // the nala carries on east
 for(const q of [main,...cross])ROADS.push(q);
 LINES.push({path:green,col:'#2ea84a',trains:[[1,2000],[-1,11000]],len:lenOf(green)});
 const sharedDist=(px,py)=>segDist(px,py,shared[0][0],shared[0][1],shared[1][0],shared[1][1]);
 // 2. the transition belt (Baiganwadi): shanties next to Dharavi turn into pucca houses, then chawls, lanes widening as you go east
 const edgeX=y=>shared[1][0]+(shared[0][0]-shared[1][0])*(y-shared[1][1])/(shared[0][1]-shared[1][1]);
 GOV.trans=[];GOV.transLanes=[];
 for(let y=shared[1][1]+60;y<shared[0][1];){const rowH=380+r()*260;   // from the top of the old border to the bottom
  let x=Math.max(edgeX(y),edgeX(y+rowH))+120+r()*60;const laneY=y+rowH;
  while(x-edgeX(y+rowH/2)<TRANS){const d=x-edgeX(y+rowH/2),f=d/TRANS,bw=360+f*600+r()*(260+f*300),lane=110+f*110,
    rc={x,y,w:bw,h:rowH-(110+f*60)};
   const pts=[[rc.x,rc.y],[rc.x+rc.w,rc.y],[rc.x,rc.y+rc.h],[rc.x+rc.w,rc.y+rc.h]];
   if(pts.every(([px,py])=>inPoly(edge,px,py))&&!GOV.roads.some(q=>hit(rc,q,40))&&!keepClear.some(q=>hit(rc,q,0))&&!nearGreen(rc,150)){
    const q=r(),kind=q<1-f*1.4?'shanty':q<1.6-f*1.2?'house':'chawl';
    GOV.trans.push({...rc,kind,face:r()<.5?'up':'down',seed:Math.floor(r()*1e6),two:r()>.6});fillRect(rc,2)}
   x+=bw+lane}
  GOV.transLanes.push(laneY-60);y+=rowH}

 const fits=(rc,gm=300)=>{const pts=[[rc.x,rc.y],[rc.x+rc.w,rc.y],[rc.x,rc.y+rc.h],[rc.x+rc.w,rc.y+rc.h],[rc.x+rc.w/2,rc.y+rc.h/2]];
  return pts.every(([px,py])=>inPoly(edge,px,py)&&sharedDist(px,py)>TRANS+150)&&!GOV.roads.some(q=>hit(rc,q,0))&&!keepClear.some(q=>hit(rc,q,0))&&!nearGreen(rc,gm)};
 // 3. societies: rows two deep between lanes, each row facing a road or a lane
 const bands=[[9000,3000,-1],[9900,14000,1],[14900,WORLD.h,1]];   // start at a road, build away from it
 const halves=[[main.x,23000,-1],[main.x+main.w,36000,1]];
 for(const [y0,yEnd,dir] of bands)for(const [x0,xEnd,xs] of halves){
  let y=y0,facing=dir>0?'up':'down',n=0;
  while(dir>0?y<yEnd:y>yEnd){const h=1700+r()*400,top=dir>0?y:y-h;
   for(let x=x0;xs>0?x<xEnd:x>xEnd;){const w=1900+r()*700,left=xs>0?x:x-w,rc={x:left,y:top,w,h};
    if(fits(rc))GOV.plots.push({...rc,face:facing,seed:Math.floor(r()*1e6)});
    else for(const half of [{...rc,w:w/2},{...rc,x:left+w/2,w:w/2}]){   // no room for a full society: a small one, or an old chawl
     if(fits(half))GOV.plots.push({...half,face:facing,seed:Math.floor(r()*1e6)});
     else{const c={...grow(half,-120),face:facing,seed:Math.floor(r()*1e6)};if(c.w>450&&c.h>450&&fits(c,240))GOV.chawls.push(c)}}
    x+=xs*w}
   y+=dir*h;n++;
   if(n%2===0){y+=dir*600;facing=dir>0?'up':'down'}else facing=dir>0?'down':'up'}}   // a 20 ft lane after every two rows
 // 4. what is inside each compound
 for(const p of GOV.plots){const s=p.seed,rr=prng(s),wall=24,ring=260;
  p.name=SOCIETIES[s%SOCIETIES.length];p.col=FACADES[s%FACADES.length];
  const gw=420,gx=p.x+wall+ring*.6+rr()*(p.w-gw-wall*2-ring*1.2);p.gate={x:gx,w:gw};
  const gy=p.face==='up'?p.y:p.y+p.h-wall,by=p.face==='up'?p.y+p.h-wall:p.y;
  // compound wall, with the gate gap on the side facing the road or lane
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);
  fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const iw=p.w-ring*2,ih=p.h-ring*2;   // small plots get one narrow wing
p.wings=iw>2500&&rr()<.6?[{x:p.x+ring,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'A'},{x:p.x+ring+(iw+ring)/2,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'B'}]:[{x:p.x+ring,y:p.y+ring,w:iw,h:ih,l:'A'}];
  for(const b of p.wings){b.floors=4+Math.floor(rr()*4);fillRect(b,2)}
  const cy=p.face==='up'?p.y+wall+30:p.y+p.h-wall-30-130;p.cabin={x:gx+gw+30,y:cy,w:130,h:130};fillRect(p.cabin,2);
  GOV.watchmen.push({x:gx+gw+95,y:p.face==='up'?cy+175:cy-45,ang:p.face==='up'?-Math.PI/2:Math.PI/2});
  p.cars=[];const backY=p.face==='up'?p.y+p.h-wall-20-165:p.y+wall+20;   // parked along the back wall
  for(let cx=p.x+wall+120;cx<p.x+p.w-wall-500;cx+=520)if(rr()<.55){const c={x:cx,y:backY,w:390,h:165,col:['#e8e2d8','#c0392b','#2f4f6f','#7a7a7a','#1d1d22'][Math.floor(rr()*5)]};p.cars.push(c);fillRect(c,2)}
  p.scooters=[];for(let i=0;i<2+rr()*3;i++){const sx=p.wings[0].x+60+i*200,sy=p.face==='up'?p.wings[0].y-75:p.wings[0].y+p.wings[0].h+15;if(sx<p.wings[0].x+p.wings[0].w-200)p.scooters.push({x:sx,y:sy})}
  for(const [tx,ty] of [[p.x+wall+80,p.y+wall+80],[p.x+p.w-wall-80,p.y+wall+80],[p.x+wall+80,p.y+p.h-wall-80],[p.x+p.w-wall-80,p.y+p.h-wall-80]])
   if(rr()<.35){GOV.trees.push({x:tx,y:ty,r:150+rr()*90,seed:Math.floor(rr()*1e6)});fillCircle(tx,ty,22,2)}
  // a society on a road rents out its road-facing wall as shops
  p.road=GOV.roads.find(q=>q.v?Math.abs(p.x+p.w-q.x)<5||Math.abs(p.x-(q.x+q.w))<5:false);}
 for(const c of GOV.chawls)fillRect(c,2);
 // 5. landmarks
 fillRect(station,2);fillRect(mandir,2);fillRect(centre,2);
 // infill: every leftover patch gets a chawl, a small house or a garage, always about 5 ft clear of other buildings
 const clearAround=(rc,m)=>{for(let y=rc.y-m;y<=rc.y+rc.h+m;y+=30)for(let x=rc.x-m;x<=rc.x+rc.w+m;x+=30){const g=GRID[Math.floor(y/CELL)*GW+Math.floor(x/CELL)];if(g&&inPoly(edge,x,y))return false}return true};   // the outer wall does not count
 for(let y=3000;y<WORLD.h;y+=200)for(let x=23500;x<36000;x+=200){
  const w=500+r()*900,h=450+r()*700,rc={x:x+r()*80,y:y+r()*80,w,h};
  if(!fits(rc,150)||!clearAround(rc,130))continue;
  const kind=r()<.15?'garage':r()<.55?'chawl':'house';fillRect(rc,2);(kind==='chawl'?GOV.chawls:GOV.infill).push({...rc,kind,face:r()<.5?'up':'down',seed:Math.floor(r()*1e6)})}
 SHOPFRONTS.forEach(([word,name],i)=>{const fy=centre.y+60+i*(centre.h-120)/SHOPFRONTS.length+((centre.h-120)/SHOPFRONTS.length)/2;GOV.shops.push({x:centre.x+centre.w+60,y:fy,word,name,seed:i,sellable:word==='MOBILE'})});
 for(let i=0;i<10;i++){const tx=park.x+200+r()*(park.w-400),ty=park.y+200+r()*(park.h-400);if(Math.hypot(tx-park.x-park.w/2,ty-park.y-park.h/2)<500)continue;GOV.trees.push({x:tx,y:ty,r:160+r()*100,seed:i});fillCircle(tx,ty,24,2)}
 for(const q of GOV.roads)for(let s=600;s<(q.v?q.h:q.w);s+=900+r()*300){   // trees along the footpaths
  for(const side of [0,1]){const tx=q.v?q.x+(side?q.w-q.kerb/2:q.kerb/2):q.x+s,ty=q.v?q.y+s:q.y+(side?q.h-q.kerb/2:q.kerb/2);
   if(!inPoly(edge,tx,ty)||GOV.roads.some(o=>o!==q&&inside(tx,ty,o,40))||r()<.4)continue;GOV.trees.push({x:tx,y:ty,r:130+r()*80,seed:Math.floor(r()*1e6)});fillCircle(tx,ty,20,2)}}
 for(let d=900;d<lenOf(green);d+=1800){const p=along(green,d);if(inPoly(edge,p.x,p.y)&&!inside(p.x,p.y,station,150)&&!inside(p.x,p.y,nala,150)&&!GOV.roads.some(q=>inside(p.x,p.y,q,60))){PILLARS.push(p);fillRect({x:p.x-75,y:p.y-75,w:150,h:150},2);add({x:p.x-110,y:p.y-110,w:220,h:220,layer:8,draw:()=>drawPillar(p.x,p.y)})}}
 // 6. what gets painted
 // Govandi paints over anything of Dharavi's that spills past the dividing wall (houses, the nala, the bazaar), so its layers sit above Dharavi's ground layers
 add({x:23000,y:2000,w:WORLD.w-23000,h:WORLD.h-2000,layer:7.5,draw:drawGovGround});
 for(const q of GOV.roads)add({...q,layer:7.6,draw:()=>drawRoad(q)});
 for(const p of GOV.plots)add({x:p.x-200,y:p.y-200,w:p.w+400,h:p.h+400,layer:7.7,draw:()=>drawSociety(p)});
 for(const c of GOV.chawls)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>drawChawl(c)});
 for(const c of GOV.trans)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>c.kind==='shanty'?drawHouse(c):c.kind==='house'?drawSmallHouse(c):drawChawl(c)});
 for(const c of GOV.infill)add({x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.7,draw:()=>c.kind==='garage'?drawGarage(c):drawSmallHouse(c)});
 add({...grow(station,300),layer:8,draw:drawGovStation});add({...grow(park,50),layer:7.7,draw:drawPark});add({...grow(mandir,200),layer:8,draw:drawMandir});
 add({...grow(centre,300),layer:8,draw:drawCentre});
 add({x:23000,y:2000,w:WORLD.w-23000,h:WORLD.h-2000,layer:9.5,draw:drawGovWall})}
function govandiPeople(){   // people on the footpaths and in the lanes, and kids playing cricket in a lane
 const r=prng(77);
 for(const q of GOV.roads){const len=q.v?q.h:q.w;for(let s=300;s<len-1300;s+=900+r()*700)for(const side of [0,1]){if(r()<.35)continue;
  const off=side?(q.v?q.w:q.h)-60:60,a=q.v?{x:q.x+off,y:q.y+s}:{x:q.x+s,y:q.y+off},b=q.v?{x:a.x,y:a.y+500+r()*700}:{x:a.x+500+r()*700,y:a.y};
  if(inGovandi(a.x,a.y)&&inGovandi(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18))PEOPLE.push({a,b,...look()})}}
 for(const ly of GOV.transLanes){const x0=edgeXAt(ly)+40;if(r()<.6&&clear(x0,ly,x0+1400,ly,18))PEOPLE.push({a:{x:x0,y:ly},b:{x:x0+1400,y:ly},...look()})}
 for(const p of GOV.plots){const ly=p.face==='up'?p.y-300:p.y+p.h+300;if(r()<.35&&clear(p.x,ly,p.x+p.w,ly,18))PEOPLE.push({a:{x:p.x,y:ly},b:{x:p.x+p.w,y:ly},...look()})}}
// ---------- painting ----------
const govPath=()=>{G.beginPath();GOV.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath()};
function drawGovGround(){G.save();govPath();G.clip();gr(23000,2000,WORLD.w,WORLD.h,'#6f6b62');   // paved lanes, patched and potholed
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
 for(const c of p.cars){gr(c.x+16,c.y+18,c.w,c.h,'rgba(0,0,0,.3)');G.beginPath();G.roundRect(c.x,c.y,c.w,c.h,30);G.fillStyle=c.col;G.fill();gr(c.x+70,c.y+14,c.w-150,c.h-28,'rgba(0,0,0,.25)');gr(c.x+c.w-90,c.y+16,36,c.h-32,'#8fe0e8')}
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
  G.save();G.translate(c.x+c.w-50,sh.y);G.rotate(-Math.PI/2);gr(-hh/2+10,-30,hh-20,60,sh.sellable?'#ffe14d':'#e8d6a0');gt(sh.name,0,14,30,'#4a1c14','center',hh-40);G.restore()}}
function drawGovWall(){G.save();G.strokeStyle='#8c8172';G.lineWidth=60;G.beginPath();GOV.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.stroke();G.restore()}   // outer wall only: nothing between Dharavi and Govandi
// ---------- every frame ----------
function govandiDraw(t,v){if(!GOV)return;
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
 for(const q of GOV.roads)if(inside(P.x,P.y,q))return q.name;
 return segDist(P.x,P.y,GOV.edge[6][0],GOV.edge[6][1],GOV.edge[0][0],GOV.edge[0][1])<TRANS?'BAIGANWADI':inside(P.x,P.y,GOV.nala,80)?'NALA':'THE LANES'}
