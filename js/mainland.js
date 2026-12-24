// The mainland: everything north of Dharavi on the big Mumbai map. Across it matches the map (65 world px per map px);
// north of the outskirts' top edge (y=-10000) it is stretched 1.7 times taller, so the city has room for open country.
// Its coast follows the map's outline (traced from assets/mumbai-map.webp, then roughened so it reads as a real shore):
// the Arabian Sea down the west side with Juhu Beach, the map's top edge to the north, Thane Creek to the east, and
// Mahim Creek between it and the rest of the city to the south-west. It meets Dharavi along Dharavi's north wall
// (gates onto 90 Feet Road), Govandi along Govandi's back wall, and the outskirts along their open west and north sides.
// Districts, as numbered on the map: Appa Heights (2, rich: towers, villas, a club, a golf course; it runs from the sea down to Vile Parle), Filmi Nagar (3, middle class: housing
// societies and chawls like Govandi, and the studios), the Himshikhar Range (4) with Barfi Gaon (5) up a mountain trail past
// the checkpoint, Juhu (6), Little Bengaluru (7, where the map has the airport: a tech city crammed far past what its
// roads can take, like Bangalore), Jari Mari (8) and Behrampada (9) (slums: gully mazes like Dharavi's) and
// Udyog Yard (10). Between them: roadside towns, farmland and scrub, main roads with traffic, the metro lines carried on
// north with a station at each stop you can walk into, and places marked on the map: malls, gun shops, hospitals, dhabas.
// This file loads before dharavi.js, which calls mainlandBuild() and mainlandPeople() once Dharavi is laid out.
let MAIN=null;
const STRETCH=1.7,SY=y=>y>=-10000?y:-10000+(y+10000)*STRETCH,syP=p=>p.map(([x,y])=>[x,SY(y)]);
const inMainland=(px,py)=>!!MAIN&&py<4300&&px>GX0&&px<42000&&inPoly(MAIN.edge,px,py);
// ---------- the shape of it ----------
const MAIN_COAST=syP([[870,4200],[-1500,3000],[-5200,2500],[-9800,2300],[-14000,1800],[-16800,600],[-18300,-1300],[-20300,-2500],
 [-21300,-6500],[-21900,-12000],[-23700,-15500],[-24800,-19000],[-25100,-23500],[-24900,-27500],[-24000,-30500],[-22800,-33800],[-21600,-36800],[-20600,-39000],
 [-12000,-39250],[0,-39100],[12000,-39350],[24000,-39150],[33000,-39300],[39500,-39050],[39800,-33000],[39600,-26000],[39800,-20000],[40600,-15500],[41300,-12000],[41473,-10000]]);
const MAIN_BORDER=[[26400,-10000],[26400,4521],[23620,2900],[16145,625]];   // the outskirts, Govandi, Dharavi (back to the start)
const MROADS=[   // main roads: centre lines, widths. 'path' is a dirt trail
 {id:'A',name:'LINK ROAD',w:900,pts:syP([[-6475,-38600],[-6475,-23425],[-5955,-16925],[-4800,-7600],[1500,3283]])},
 {id:'B',name:'SAHAR ROAD',w:900,pts:syP([[-21000,-16925],[-4655,-16925],[-1080,-21150],[27520,-22450],[34670,-23100],[37000,-23300]])},
 {id:'C',name:'CHECKPOINT ROAD',w:900,pts:[...syP([[27520,-22450],[29795,-16925],[29200,-12000]]),[29200,-10400]]},
 {id:'D',name:'L.B.S. MARG',w:900,pts:[[-18300,-3900],[-4800,-7600],[11595,-4250],[25850,-1300]]},
 {id:'E',name:'EASTERN EXPRESS HIGHWAY',w:900,pts:[[25850,SY(-22374)],[25850,2700]]},
 {id:'F',name:'90 FEET ROAD',w:900,pts:[[1500,3283],[16170,-100],[23838,2183],[25850,2700]]},
 {id:'G',name:'FILM CITY ROAD',w:800,pts:[[-8700,SY(-31875)],[3495,SY(-32200)]]},
 {id:'H',name:'HOSUR ROAD',w:800,pts:[[13000,-3960],[13000,-9700]]},
 {id:'I',name:'BANNERGHATTA ROAD',w:700,pts:[[3000,-29270],[3000,-26900]]},
 {id:'J',name:'JARI MARI ROAD',w:600,pts:[[29795,SY(-16925)],[32550,SY(-16925)]]},
 {id:'K',name:'HIMSHIKHAR TRAIL',w:380,kind:'path',pts:syP([[37000,-23300],[37300,-25200],[36700,-27000],[37200,-28700],[36000,-30200],[34800,-31100]])},
 {id:'L',name:'METRO ROAD',w:800,pts:[[-6475,-43872],[3495,-43872]]},
 {id:'M',name:'FILMI LINK ROAD',w:900,pts:[[8050,-38145],[8050,-29660]]},
 {id:'N',name:'OUTER RING ROAD',w:1100,pts:[[-5688,-18500],[-600,-18500]]},{id:'O',name:'OUTER RING ROAD',w:1100,pts:[[24500,-18500],[25850,-18500]]}];
const APPA=[[-19700,-58100],[-8722,-58100],[-8290,-31300],[-14000,-30300],[-20000,-32000],[-20200,-43300],[-20200,-56400]];   // world coords: from just short of the sea in the north down past Gulmohar Road, Juhu Beach to the west, Link Road to the east
const FILMI={x:3145,y:SY(-38050),w:9750,h:SY(-26350)-SY(-38050)};
const BLR=syP([[-1000,-20100],[24400,-21000],[24700,-10100],[-300,-8900]]);
const HIMSHIKHAR=syP([[16600,-39800],[40800,-39800],[40800,-24800],[38500,-24300],[35000,-24900],[31000,-24400],[27000,-25000],[23000,-24500],[19500,-25100],[17000,-24800],[16300,-30000],[16900,-35000]]);
const BARFI={x:33370,y:SY(-32300),rx:3300,ry:2600};
const JUHU_IN=syP([[-16300,600],[-17300,-2600],[-17800,-6500],[-18600,-12000],[-20300,-15500],[-21300,-19000],[-21700,-23500],[-21500,-27500],[-21000,-29600]]);   // the beach's landward edge, south to north
const JUHU=[...JUHU_IN,[-27000,SY(-29600)],[-27000,2500],[-16300,2500]];
const JARI={x:32700,y:SY(-21800),w:6200,h:SY(-10000)-SY(-21800)};
const BEHRAM=[[15500,-8700],[25000,-9400],[25000,-2100],[15500,-4100]];
const UDYOG={x:-13400,y:-3000,w:10100,h:4200};
const CHECKPOINT={x:35700,y:SY(-23170)};
// the stations: where the line stops overhead, the booking hall at street level, which side its door is on
const MSTATIONS=[
 {name:'APPA HEIGHTS',x:-11805,y:SY(-32005),lines:['WESTERN','NORTHERN'],key:'mlAppa',hall:{x:-12305,y:-46640,w:1000,h:560},door:'n',sign:'अप्पा APPA HEIGHTS',evade:{zone:.08,speed:2.1}},
 {name:'JUHU',x:-20580,y:SY(-19850),lines:['WESTERN'],key:'mlJuhu',hall:{x:-20080,y:-27045,w:1000,h:600},door:'e',sign:'जुहू JUHU',evade:{zone:.18,speed:1.3}},
 {name:'FILMI NAGAR',x:10295,y:SY(-29925),lines:['CENTRAL','NORTHERN'],key:'mlFilmi',hall:{x:8900,y:-43340,w:1100,h:560},door:'n',sign:'फ़िल्मी नगर FILMI NAGAR',evade:{zone:.14,speed:1.5}},
 {name:'M.G. ROAD',x:10945,y:SY(-18550),lines:['CENTRAL'],key:'mlAirport',hall:{x:11450,y:-24850,w:1000,h:600},door:'s',sign:'M.G. ROAD',evade:{zone:.14,speed:1.5}},
 {name:'JARI MARI',x:35320,y:SY(-14325),lines:['HARBOUR','NORTHERN'],key:'mlJari',hall:{x:35820,y:-17652,w:1000,h:600},door:'s',sign:'जरी मरी JARI MARI',evade:{zone:.26,speed:1}},
 {name:'BEHRAMPADA',x:23620,y:-6850,lines:['HARBOUR'],key:'mlBehram',hall:{x:24120,y:-7150,w:1000,h:600},door:'s',sign:'बेहरामपाडा BEHRAMPADA',evade:{zone:.26,speed:1}}];
const BLR_APTS=['SKYLINE SYMPHONY','PALM MEADOWS','LAKE VISTA APTS','ORCHID GREENS','SUNRISE ENCLAVE','SILVER OAK RESIDENCY','GREEN GLEN','MAPLE HEIGHTS'];
const TECH_NAMES=['TECHNOVA SEZ','CYBERGREEN TECH PARK','INFOSPIRE CAMPUS','BYTEWOOD IT PARK','CLOUDNINE BUSINESS BAY','SILICON SPIRES'];
const COMPANIES=['INFOBYTE','CODEMAX','NEXGEN','QUANTSOFT','TECHMIND','DATAVERSE','CLOUDLY','BYTECRAFT','SYNERGIX','PIXELWORKS'];
const SIGNS=['DARSHINI','DARSHINI','BIRYANI POINT','MOBILES','PG FOR GENTS','PG FOR LADIES','BAKERY','CONDIMENTS','FILTER COFFEE','TILES & SANITARY','XEROX','MEDICALS','JUICE CENTRE','MILITARY HOTEL','CHAATS','COACHING CENTRE','GYM','MOMOS','TEA STALL','WINES','BEAUTY PARLOUR','HARDWARE','CAFE','TAILOR'];
const SIGN_COLS=[['#d32f2f','#fff'],['#f2c518','#1a1a1a'],['#1f5fa8','#fff'],['#2e8a4a','#fff'],['#ff6f00','#fff'],['#6a1b9a','#fff4d6'],['#e8e2d8','#b5322a']];
const BOARDS=['2BHK FROM ₹1.2 CR*','LEARN JAVA IN 30 DAYS','NOW HIRING: 10,000 FRESHERS','STUCK IN TRAFFIC? ORDER BIRYANI','PG ₹9,000 ALL INCLUSIVE','WORK FROM HOME? NEVER.','NEW METRO LINE: COMING 2035','LAKE VIEW VILLA PLOTS','CRACK YOUR CODING INTERVIEW','FILTER COFFEE · SINCE 1952'];
const SITE_ADS=['PHASE 3 · POSSESSION 2019','LUXURY 3BHK · BOOK NOW','SKYLINE TOWERS · COMING SOON','PRE-LAUNCH OFFER · 9% OFF'];
const LUX_NAMES=['THE PALMS','APPA SKYLINE','OCEANIA TOWERS','SEA BREEZE RESIDENCY','IMPERIAL HEIGHTS','ORCHID ENCLAVE','KOHINOOR TOWERS','LODHA VISTA','EMERALD BAY','SAPPHIRE COURT','RAHEJA CREST','PALM BEACH VILLAS'];
const rectPoly=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
const ellPoly=(e,n=28)=>[...Array(n).keys()].map(i=>[e.x+Math.cos(i/n*Math.PI*2)*e.rx,e.y+Math.sin(i/n*Math.PI*2)*e.ry]);
const polyBox=p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}};
const polyPath=p=>{G.beginPath();p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()};
const spanAt=(poly,horiz,c)=>{const xs=[];for(let i=0,k=poly.length-1;i<poly.length;k=i++){const [a,b]=poly[i],[d,e]=poly[k];   // where a line across the polygon goes in and out
 if(horiz){if((b>c)!==(e>c))xs.push(a+(d-a)*(c-b)/(e-b))}else if((a>c)!==(d>c))xs.push(b+(e-b)*(c-a)/(d-a))}return[Math.min(...xs),Math.max(...xs)]};
const vnoise=(x,y,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(i,j)=>rnd(i*1.731+j*7.177+s*3.3+.5),u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return(h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
function roughen(pts,seed){   // a natural-looking shore: each straight run gets small, smooth wobbles; the corners stay put
 const out=[];for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],len=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(len/600)),nx=-(d-b)/len,ny=(c-a)/len;
  for(let k=0;k<n;k++){const q=k/n,env=Math.sin(q*Math.PI),o=env*(Math.sin((a+b)*.001+q*9+seed)*170+Math.sin(q*23+seed*3)*70);out.push([a+(c-a)*q+nx*o,b+(d-b)*q+ny*o])}}
 out.push(pts[pts.length-1]);return out}
const segHits=(p1,p2,p3,p4)=>{const d=(p2[0]-p1[0])*(p4[1]-p3[1])-(p2[1]-p1[1])*(p4[0]-p3[0]);if(Math.abs(d)<1e-9)return null;
 const t=((p3[0]-p1[0])*(p4[1]-p3[1])-(p3[1]-p1[1])*(p4[0]-p3[0]))/d,u=((p3[0]-p1[0])*(p2[1]-p1[1])-(p3[1]-p1[1])*(p2[0]-p1[0]))/d;
 return t>0&&t<1&&u>0&&u<1?[p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t]:null};
const doorOf=(h,side)=>side==='n'?{x:h.x+h.w/2,y:h.y,ox:0,oy:-1}:side==='s'?{x:h.x+h.w/2,y:h.y+h.h,ox:0,oy:1}:side==='e'?{x:h.x+h.w,y:h.y+h.h/2,ox:1,oy:0}:{x:h.x,y:h.y+h.h/2,ox:-1,oy:0};
// ---------- building it ----------
// made solid last of all: by then the roads have been cleared and the corner shops have their places, so neither is changed by it
function mainlandSolids(){if(!MAIN)return;for(const [x,y] of MAIN.flyover.pillars)fillCircle(x,y,58,2);for(const [x,y,r] of gatePosts())fillCircle(x,y,r,2);if(SOUTH)for(const [x,y] of cstPosts())fillCircle(x,y,24,2);
 for(const g of [MAIN.appaGarden,MAIN.filmiGarden,MAIN.appaPark,MAIN.filmiPark]){fillCircle(g.x+g.w/2,g.y+g.h/2,200,2);for(const b of gardenBenches(g))fillCapsule(...b,44,2)}
 for(const c of MAIN.club.courts){for(const x of [c.x-10,c.x+c.w-10])fillRect({x,y:c.y,w:20,h:c.h},2);fillRect({x:c.x+c.w/2-80,y:c.y+c.h-20,w:160,h:20},0)}   // the tennis courts: fenced all round, with a way in at the bottom
 {const s=MAIN.filmiSchool;fillRect({x:s.x+120,y:s.y+120,w:s.w-240,h:520},2)}if(SOUTH){const K=SOUTH.spark;fillCircle(K.x+K.w/2,K.y+K.h/2,170,2)}   // Filmi Nagar's school, the statue in Shivaji Park
 for(const p of [...GOV.plots,...MAIN.towns.flatMap(T=>T.plots)])if(p.road){const right=Math.abs(p.x+p.w-p.road.x)<5;for(let y=p.y+100;y<p.y+p.h-400;y+=420)fillRect({x:right?p.x+p.w-60:p.x+1,y:y-10,w:58,h:379},2)}   // the little shops in a society's wall are deeper than the wall
 // houses that ended up on a road go last of all, so that nothing else in the city moves because of them
 for(const T of MAIN.towns){for(const c of T.infill)if(c.gone){fillRect(c,0);const i=OBJECTS.findIndex(o=>o.of===c);if(i>=0)OBJECTS.splice(i,1)}T.infill=T.infill.filter(c=>!c.gone);
  // and no slum lane runs on through a house beside the slum: it ends at the wall
  for(const [c,o] of [...[...T.infill,...T.chawls].map(c=>[c,c]),...T.plots.flatMap(p=>p.wings.map(b=>[b,p]))]){let open=0;for(let a=c.x+35;a<c.x+c.w-30;a+=30)for(let b=c.y+35;b<c.y+c.h-30;b+=30)if(!gridAt(Math.floor((b-GY0)/CELL)*GW+Math.floor((a-GX0)/CELL)))open++;
   if(open<10)continue;fillRect(c,2);for(const q of OBJECTS)if(q.of===o)q.layer=7.635;for(let i=PEOPLE.length-1;i>=0;i--){const {a,b}=PEOPLE[i];if(a&&b&&hit({x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)},c,10)&&!clear(a.x,a.y,b.x,b.y,12))PEOPLE.splice(i,1)}}}}
// the stone posts of the park's gate, of the club's two and of Govandi's town gates
const gatePosts=()=>{const q=GOV.park,c=MAIN.club,X=q.x+q.w/2,Y=q.y+q.h,o=[[X-220,Y,30],[X+220,Y,30]];for(const y of [c.y,c.y+c.h])for(const s of [-150,150])o.push([c.x+1800+s,y,28]);
 for(const g of GOV.gates)if(!g.open){const v=g.road.v,W=(v?g.road.w:g.road.h)/2+10;for(const s of [-W,W])o.push(v?[g.x+s,g.y,32]:[g.x,g.y+s,32])}return o};
const gardenBenches=g=>[0,1,2,3].map(i=>{const a=i*Math.PI/2+.78,c=Math.cos(a),s=Math.sin(a),x=g.x+g.w/2+c*340,y=g.y+g.h/2+s*340;return[x-s*50,y+c*50,x+s*50,y-c*50]});   // four benches round the fountain
function mainlandBuild(){const r=prng(9191);
 const coast=roughen(MAIN_COAST,1.7),edge=[...coast,...MAIN_BORDER];
 const says=edge.map(([a,b],i)=>{if(i>=coast.length-1)return null;if(b>1500&&a<1000)return 'Mahim Creek. Dharavi is just across the water.';
  if(a<-15000)return 'The Arabian Sea. Nothing out there but water.';if(b<-58500)return 'The sea. This is as far north as the city goes.';return 'Thane Creek. Nothing that way but water and mud.'});
 const M=MAIN={edge,coast,says,roads:MROADS,blds:[],trees:[],peaks:[],huts:[],stalls:[],umbrellas:[],boats:[],planes:[],sheds:[],chimneys:[],containers:[],
  bungalows:[],pools:[],smokes:[],studios:[],fence:[],gates:[],junctions:[],dGates:[],pillars:[],parks:[],grounds:[],stations:[],walkers:[],
  fields:[],farmhouses:[],scrub:[],cows:[],towns:[],slums:[],shops:[],blips:[],malls:[],arms:[],clinics:[],dhabas:[],kattas:[],palms:[],land:new Map(),tp:{}};
 // --- the ground: open inside the outline (the sea and the creeks stay solid); walls where it meets Dharavi and Govandi ---
 fillPoly(edge,0);
 fillCapsule(EDGE[0][0],EDGE[0][1],EDGE[1][0],EDGE[1][1],90,2);fillCapsule(EDGE[1][0],EDGE[1][1],EDGE[2][0],EDGE[2][1],90,2);
 fillCapsule(23620,2900,26400,4521,90,2);
 // --- a coarse map of what is taken, so the roadside towns and the fields fill only what is left (100 px cells) ---
 const RX0=GX0,RY0=GY0,RC=100,RW=Math.ceil((42000-RX0)/RC),RH=Math.ceil((4400-RY0)/RC),RES=new Uint8Array(RW*RH);
 const resRect=(q,m=0)=>{const x0=Math.max(0,Math.floor((q.x-m-RX0)/RC)),x1=Math.min(RW-1,Math.floor((q.x+q.w+m-RX0)/RC)),y0=Math.max(0,Math.floor((q.y-m-RY0)/RC)),y1=Math.min(RH-1,Math.floor((q.y+q.h+m-RY0)/RC));for(let j=y0;j<=y1;j++)RES.fill(1,j*RW+x0,j*RW+x1+1)};
 const resPoly=(p,m=0)=>{const b=polyBox(p);for(let j=Math.max(0,Math.floor((b.y-m-RY0)/RC));j<=Math.min(RH-1,Math.floor((b.y+b.h+m-RY0)/RC));j++){const py=RY0+j*RC+RC/2;
  for(let i=Math.max(0,Math.floor((b.x-m-RX0)/RC));i<=Math.min(RW-1,Math.floor((b.x+b.w+m-RX0)/RC));i++){const px=RX0+i*RC+RC/2;if(inPoly(p,px,py)||(m&&p.some((q,k)=>segDist(px,py,q[0],q[1],p[(k+1)%p.length][0],p[(k+1)%p.length][1])<m)))RES[j*RW+i]=1}}};
 const resLine=(pts,w)=>{for(let k=1;k<pts.length;k++){const [a,b]=pts[k-1],[c,d]=pts[k];const x0=Math.max(0,Math.floor((Math.min(a,c)-w-RX0)/RC)),x1=Math.min(RW-1,Math.floor((Math.max(a,c)+w-RX0)/RC)),y0=Math.max(0,Math.floor((Math.min(b,d)-w-RY0)/RC)),y1=Math.min(RH-1,Math.floor((Math.max(b,d)+w-RY0)/RC));
  for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(segDist(RX0+i*RC+RC/2,RY0+j*RC+RC/2,a,b,c,d)<w/2+RC*.71)RES[j*RW+i]=1}};
 const free=(q,m=0)=>{const x0=Math.floor((q.x-m-RX0)/RC),x1=Math.floor((q.x+q.w+m-RX0)/RC),y0=Math.floor((q.y-m-RY0)/RC),y1=Math.floor((q.y+q.h+m-RY0)/RC);
  if(x0<0||y0<0||x1>=RW||y1>=RH)return false;for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(RES[j*RW+i])return false;return true};
 {const out=new Uint8Array(RW*RH);for(let j=0;j<RH;j++){const py=RY0+j*RC+RC/2,xs=[];   // everything off the coast, and a margin along it
  for(let i=0,k=edge.length-1;i<edge.length;k=i++){const [a,b]=edge[i],[d,e]=edge[k];if((b>py)!==(e>py))xs.push((d-a)*(py-b)/(e-b)+a)}xs.sort((p,q)=>p-q);
  for(let i=0,n=0;i<RW;i++){const px=RX0+i*RC+RC/2;while(n<xs.length&&xs[n]<px)n++;if(n%2===0)out[j*RW+i]=1}}
  const row=new Uint8Array(RW*RH);for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){let o=0;for(let d=-4;d<=4&&!o;d++){const ii=i+d;if(ii<0||ii>=RW||out[j*RW+ii])o=1}row[j*RW+i]=o}   // grown 4 cells each way, rows then columns
  for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){let o=0;for(let d=-4;d<=4&&!o;d++){const jj=j+d;if(jj<0||jj>=RH||row[jj*RW+i])o=1}if(o)RES[j*RW+i]=1}}
 for(const q of [[EDGE[0],EDGE[1]],[EDGE[1],EDGE[2]],[[23620,2900],[26400,4521]]])resLine(q,500);
 for(const rd of MROADS)resLine(rd.pts,rd.w+(rd.kind==='path'?400:260));
 resLine(SEA_LINK.pts,SEA_LINK.w+400);   // the Bandra-Worli Sea Link's landing (js/south.js)
 const onRoad=(x,y,m)=>MROADS.some(rd=>pathDist(rd.pts,x,y)<rd.w/2+m);
 const underLine=(q,m)=>LINES.some(L=>[[0,0],[1,0],[0,1],[1,1],[.5,.5],[.5,0],[.5,1],[0,.5],[1,.5]].some(([u,v])=>pathDist(L.path,q.x+u*q.w,q.y+v*q.h)<VIADUCT/2+m));
 // --- the metro lines, carried on north as the map draws them, with a new Northern line across the top ---
 const extend=(L,pre)=>{if(!L)return;L.path=[...pre,...L.path];L.len=lenOf(L.path)};
 extend(LINES[0],syP([[-11805,-32005],[-16680,-27000],[-20580,-19850],[-8555,-1975]]));LINES[0].trains.push([1,42000],[-1,60000],[1,80000]);
 extend(LINES[1],syP([[10295,-29925],[10945,-18550],[7045,-14975]]));LINES[1].trains.push([-1,30000],[1,52000]);
 const green=LINES.find(L=>L.path===GOV.green);extend(green,syP([[35320,-14325],[23620,-6850]]));
 LINES.push({path:syP([[-11805,-32005],[-5955,-31875],[-4330,-29925],[28495,-29925],[35320,-23750],[35320,-14325]]),col:'#19b5d6',trains:[[1,0],[-1,26000],[1,50000]]});
 LINES[LINES.length-1].len=lenOf(LINES[LINES.length-1].path);
 for(const st of MSTATIONS){const {name,x,y}=st,on=LINES.filter(L=>pathDist(L.path,x,y)<5),L=on[0];
  let ang=0,best=1e9;for(let k=1;k<L.path.length;k++){const d=segDist(x,y,L.path[k-1][0],L.path[k-1][1],L.path[k][0],L.path[k][1]);if(d<best){best=d;ang=Math.atan2(L.path[k][1]-L.path[k-1][1],L.path[k][0]-L.path[k-1][0])}}
  const d=doorOf(st.hall,st.door),s={...st,ang,cols:on.map(L=>L.col),door:{x:d.x,y:d.y},out:{x:d.x+d.ox*230,y:d.y+d.oy*230,dir:Math.atan2(d.oy,d.ox)}};
  M.stations.push(s);fillRect(s.hall,2);resRect({x:x-1000,y:y-1000,w:2000,h:2000});resRect(s.hall,500)}
 const inHim=(x,y)=>inPoly(HIMSHIKHAR,x,y)&&!(((x-BARFI.x)/BARFI.rx)**2+((y-BARFI.y)/BARFI.ry)**2<1);
 for(const L of LINES)for(let d=900;d<L.len;d+=1800){const p=along(L.path,d);if(!inMainland(p.x,p.y)||inPoly(HIMSHIKHAR,p.x,p.y)||onRoad(p.x,p.y,140))continue;
  if(M.stations.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<900||inside(p.x,p.y,s.hall,250)))continue;M.pillars.push(p);resRect({x:p.x-75,y:p.y-75,w:150,h:150},120)}
 for(const L of LINES)resLine(L.path.filter(q=>q[1]<4300),VIADUCT-300);   // nothing tall right under the viaducts
 // --- the districts reserve their ground first ---
 M.RES=RES;M.RESW=RW;M.free=free;
 for(const p of [APPA,BLR,BEHRAM,HIMSHIKHAR,JUHU])resPoly(p,250);for(const q of [FILMI,JARI,UDYOG])resRect(q,250);
 resRect({x:CHECKPOINT.x-900,y:CHECKPOINT.y-900,w:1800,h:1800});
 M.grounds.push({poly:JUHU,col:'#d6c18b',kind:'sand'},{poly:HIMSHIKHAR,col:'#6f6b64',kind:'rock'},
  {poly:ellPoly(BARFI),col:'#e4eaee',kind:'snow'},{poly:BEHRAM,col:'#5f5444',kind:'dirt'},{poly:rectPoly(JARI),col:'#5f5444',kind:'dirt'},{poly:rectPoly(UDYOG),col:'#7d7a72',kind:'yard'});
 for(const g of M.grounds)g.box=polyBox(g.poly);
 // --- shops and the things marked on the map ---
 const shopAt=(x,y,word,blipKind,name)=>{const s={x,y,word,seed:M.shops.length,...(name&&word!=='FOOD COURT'?{name}:{})};M.shops.push(s);if(blipKind)M.blips.push([s,blipKind,name,1]);return s};
 M.shopAt=shopAt;M.lotCars=(lot,seed)=>lotCars(lot,seed);
 const counters=(m,words)=>{const d=doorOf(m,m.front),n=words.length,along=m.front==='n'||m.front==='s',span=(along?m.w:m.h)*.6;   // shop counters along a building's front
  return words.map((w,i)=>{const o=(i-(n-1)/2)*Math.min(420,span/Math.max(1,n-1));return shopAt(d.x+(along?o:0)+d.ox*70,d.y+(along?0:o)+d.oy*70,w)})};
 const mall=(m)=>{M.malls.push(m);fillRect(m,2);m.shops=counters(m,['FOOD COURT','PHARMACY','SPORTS']);const c=m.shops[1];M.blips.push([c,'mall',m.name,1]);
  for(const car of m.cars){propCar(car);fillRect(car,2)}return m};
 const lotCars=(lot,seed)=>{const rr=prng(seed),out=[];for(let y=lot.y+120;y<lot.y+lot.h-300;y+=520)for(let x=lot.x+120;x<lot.x+lot.w-200;x+=260)if(rr()<.45)out.push({x:x+20,y:y+40,w:170,h:380,col:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#d4b106','#7a8a8f'][Math.floor(rr()*6)]});return out};
 const armsShop=(a,word,blipName,kind='gun')=>{M.arms.push(a);fillRect(a,2);const d=doorOf(a,a.front);a.shop=shopAt(d.x+d.ox*70,d.y+d.oy*70,word,kind,blipName);return a};
 const clinic=(c)=>{M.clinics.push(c);fillRect(c,2);const d=doorOf(c,c.front);c.shop=shopAt(d.x+d.ox*70,d.y+d.oy*70,'CLINIC','medical',c.name);fillRect(c.amb,2);return c};
 const dhaba=(d0)=>{M.dhabas.push(d0);fillRect(d0,2);fillRect(d0.truck,2);const d=doorOf(d0,d0.front);d0.shop=shopAt(d.x+d.ox*70,d.y+d.oy*70,'DHABA','food',d0.name);return d0};
 // --- the Himshikhar Range: solid rock, except the trail up to Barfi Gaon and the village's clearing ---
 fillPoly(HIMSHIKHAR,2);fillPoly(ellPoly(BARFI),0);
 {const K=MROADS.find(q=>q.id==='K');for(let k=1;k<K.pts.length;k++)fillCapsule(K.pts[k-1][0],K.pts[k-1][1],K.pts[k][0],K.pts[k][1],K.w,0);
  const nearTrail=(x,y)=>pathDist(K.pts,x,y);
  for(let n=0;n<2200&&M.peaks.length<175;n++){const x=16600+r()*24200,y=-60660+r()*25500,rad=650+r()*1150;
   if(!inPoly(HIMSHIKHAR,x,y)||nearTrail(x,y)<rad*.8+250||((x-BARFI.x)/(BARFI.rx+rad*.7))**2+((y-BARFI.y)/(BARFI.ry+rad*.7))**2<1)continue;
   if(M.peaks.some(p=>Math.hypot(p.x-x,p.y-y)<(p.r+rad)*.55))continue;
   const n2=6+Math.floor(r()*3),pts=[...Array(n2).keys()].map(i=>{const a=i/n2*Math.PI*2+r()*.4;return[Math.cos(a)*rad*(.75+r()*.35),Math.sin(a)*rad*(.75+r()*.35)]});
   M.peaks.push({x,y,r:rad,pts,snow:.3+r()*.25+(y<-50000?.12:0),seed:Math.floor(r()*1e6)})}
  M.peaks.sort((a,b)=>a.y-b.y);
  for(let x=16800;x<40000;x+=170+r()*160){let y=-33800;for(let k=0;k<60;k++){if(inPoly(HIMSHIKHAR,x,y-100))break;y-=100}   // the forest along the foot of the range
   for(let k=0;k<3;k++){const t={x:x+(r()-.5)*120,y:y-60-r()*700,r:110+r()*80,seed:Math.floor(r()*1e6),pine:1};if(inHim(t.x,t.y)&&nearTrail(t.x,t.y)>t.r+260)M.trees.push(t)}}
  // Barfi Gaon: snow-roofed houses round a little gompa, prayer flags strung between them
  const B=BARFI;M.gompa={x:B.x-500,y:B.y-1700,w:1000,h:700};fillRect(M.gompa,2);
  for(let n=0;n<90&&M.huts.length<14;n++){const a=r()*Math.PI*2,q=.35+r()*.5,h={x:B.x+Math.cos(a)*B.rx*q-260,y:B.y+Math.sin(a)*B.ry*q-200,w:420+r()*160,h:340+r()*120,seed:Math.floor(r()*1e6)};
   if(M.huts.some(o=>hit(h,o,260))||hit(h,M.gompa,300)||nearTrail(h.x+h.w/2,h.y+h.h/2)<520)continue;if(((h.x+h.w/2-B.x)/(B.rx-400))**2+((h.y+h.h/2-B.y)/(B.ry-400))**2>1)continue;M.huts.push(h);fillRect(h,2)}
  M.pond={x:B.x+900,y:B.y+700,rx:520,ry:300};for(let n=0;n<40;n++){const pd={x:B.x+(r()-.5)*B.rx,y:B.y+(r()-.2)*B.ry*.8,rx:520,ry:300};
   if(!M.huts.some(h=>hit({x:pd.x-pd.rx-120,y:pd.y-pd.ry-120,w:pd.rx*2+240,h:pd.ry*2+240},h))&&!hit({x:pd.x-pd.rx,y:pd.y-pd.ry,w:pd.rx*2,h:pd.ry*2},M.gompa,200)&&nearTrail(pd.x,pd.y)>900){M.pond=pd;break}}
  M.flags=[];for(const h of M.huts.slice(0,7))M.flags.push([[M.gompa.x+M.gompa.w/2,M.gompa.y+M.gompa.h/2],[h.x+h.w/2,h.y+h.h/2]])}
 // --- Juhu Beach: food stalls at Chowpatty, umbrellas on the sand, fishing boats pulled up at the water's edge ---
 {const innerX=y=>{for(let k=1;k<JUHU_IN.length;k++){const [a,b]=JUHU_IN[k-1],[c,d]=JUHU_IN[k];if((y<=b&&y>=d)||(y>=b&&y<=d))return a+(c-a)*(y-b)/((d-b)||1)}return JUHU_IN[0][0]};
  const coastX=y=>{let best=-1e9;for(let k=1;k<coast.length;k++){const [a,b]=coast[k-1],[c,d]=coast[k];if(a>-15000)continue;if((y<=b&&y>=d)||(y>=b&&y<=d)){const x=a+(c-a)*(y-b)/((d-b)||1);best=Math.max(best,x)}}return best};
  M.juhuX=innerX;M.coastX=coastX;
  const WORDS=['PAV BHAJI','BHEL PURI','GOLA','PANI PURI','VADA PAV','CHAI','KULFI','SANDWICH','CORN'];
  for(let y=SY(-28600);y<-3200;y+=520+r()*380){const busy=Math.abs(y+26745)<2600||Math.abs(y+21772)<1500;if(!busy&&r()<.5)continue;
   const x=innerX(y)-420,s={x:x-150,y:y-110,w:300,h:220,seed:Math.floor(r()*1e6),word:WORDS[Math.floor(r()*WORDS.length)]};if(onRoad(x,y,300))continue;M.stalls.push(s);fillRect(s,2)}
  for(let n=0;n<130;n++){const y=SY(-28800)+r()*(SY(-28800)*-1-2800),a=innerX(y),b=coastX(y);if(b<-1e8||b>a-900)continue;const x=b+500+r()*(a-b-1400);if(onRoad(x,y,200))continue;M.umbrellas.push({x,y,seed:n,col:['#c0392b','#2f6f8f','#d4b106','#3a7d44','#e86a8a'][n%5]})}
  for(let y=SY(-28000);y<-4000;y+=900+r()*1600){const b=coastX(y);if(b<-1e8)continue;const bt={x:b+360,y,ang:-Math.PI/2+.25*(r()-.5)+Math.PI*(r()<.5),l:620,seed:Math.floor(r()*1e6)};M.boats.push(bt);fillCapsule(bt.x-Math.cos(bt.ang)*225,bt.y-Math.sin(bt.ang)*225,bt.x+Math.cos(bt.ang)*225,bt.y+Math.sin(bt.ang)*225,150,2)}
  {const ty=-13420,tx=(innerX(ty)+coastX(ty))/2;M.tower={x:tx,y:ty};fillRect({x:tx-90,y:ty-90,w:180,h:180},2)}}
 // --- the towns: Filmi Nagar (middle class, built like Govandi) and Appa Heights (the same, but rich) ---
 const town=T=>{buildTown(T,M);M.towns.push(T)};
 {const F=FILMI,st=M.stations.find(s=>s.name==='FILMI NAGAR');
  const studios={x:3845,y:-56985,w:3755,h:3785};M.studioLot=studios;
  M.studios.push({x:studios.x+250,y:studios.y+450,w:1500,h:1500,n:1},{x:studios.x+1950,y:studios.y+450,w:1550,h:1500,n:2},{x:studios.x+250,y:studios.y+2150,w:1500,h:1350,n:3});
  M.filmiGarden={x:studios.x+1950,y:studios.y+2150,w:1550,h:1350};for(const s of M.studios)fillRect(s,2);fillCircle(M.filmiGarden.x+M.filmiGarden.w/2,M.filmiGarden.y+M.filmiGarden.h/2,160,2);
  {const Gd=M.filmiGarden;for(let k=0;k<7;k++){const t={x:Gd.x+200+r()*(Gd.w-400),y:Gd.y+200+r()*(Gd.h-400),r:150+r()*80,seed:k+70};if(Math.hypot(t.x-Gd.x-Gd.w/2,t.y-Gd.y-Gd.h/2)<450)continue;M.trees.push(t)}}
  // studio walls: the lot is fenced, with its gate onto Mahakali Caves Road
  M.studioGate={x:studios.x+studios.w,y:studios.y+1900};
  for(const [a,b,c,d] of [[studios.x,studios.y,studios.x+studios.w,studios.y],[studios.x,studios.y,studios.x,studios.y+studios.h],[studios.x,studios.y+studios.h,studios.x+studios.w,studios.y+studios.h],
   [studios.x+studios.w,studios.y,studios.x+studios.w,M.studioGate.y-300],[studios.x+studios.w,M.studioGate.y+300,studios.x+studios.w,studios.y+studios.h]])fillCapsule(a,b,c,d,40,2);
  const fm={x:4045,y:-47090,w:3355,h:1500,front:'s',name:'FILMI CITY MALL',seed:31};fm.lot={x:3845,y:-45590,w:3755,h:1268};fm.cars=lotCars({...fm.lot,y:fm.lot.y+250,h:fm.lot.h-250},31);mall(fm);M.tp.filmi={x:fm.x+fm.w/2,y:fm.y+fm.h+300};
  const hosp={x:8800,y:-47090,w:1700,h:1250,front:'w',name:'FILMI NAGAR HOSPITAL',seed:5};hosp.amb={x:hosp.x-60,y:hosp.y+hosp.h+120,w:420,h:180};clinic(hosp);
  const park={x:9300,y:-52350,w:2500,h:1900};M.filmiPark=park;for(let k=0;k<12;k++){const t={x:park.x+200+r()*(park.w-400),y:park.y+200+r()*(park.h-400),r:150+r()*90,seed:k+170};if(Math.hypot(t.x-park.x-park.w/2,t.y-park.y-park.h/2)<500)continue;M.trees.push(t)}
  const schoolF={x:4100,y:-41000+400,w:2600,h:1700};M.filmiSchool=schoolF;
  town({key:'filmi',style:'mid',seed:3131,poly:rectPoly(F),margin:0,
   roads:[{x:3145,y:F.y,w:700,h:F.h,v:1,kerb:100,median:0,name:'FILMI NAGAR ROAD',light:1},{x:7600,y:F.y,w:900,h:F.h,v:1,kerb:120,median:60,name:'MAHAKALI CAVES ROAD'},
    {x:12195,y:F.y,w:700,h:F.h,v:1,kerb:100,median:0,name:'AAREY ROAD',light:1},{x:3145,y:F.y,w:F.w,h:700,kerb:100,median:0,name:'STUDIO ROAD',light:1},
    {x:3145,y:-48190,w:F.w,h:900,kerb:120,median:0,name:'FILM CITY ROAD'},{x:3145,y:-44322,w:F.w,h:900,kerb:120,median:0,name:'METRO ROAD'},
    {x:3145,y:F.y+F.h-700,w:F.w,h:700,kerb:100,median:0,name:'GOREGAON ROAD',light:1}],
   lanes:[{x:3845,y:-53200,w:8350,h:600},{x:3845,y:-41300+400,w:3755,h:600,v:0},{x:8500,y:-41300,w:3695,h:600},{x:10100,y:-43422,w:600,h:4927,v:1}],
   landmarks:[studios,{...fm,y:fm.y,h:fm.h+fm.lot.h+30},hosp,park,schoolF,st.hall,DEALER],obstacles:[]});
  dealerBuild(M)}   // FILMI MOTORS, the car dealership (js/dealer.js)
 {const st=M.stations.find(s=>s.name==='APPA HEIGHTS'),P=APPA,wall=60;
  const hRoad=(cy,h,name,o={})=>{const [x0,x1]=spanAt(P,true,cy);return{x:x0+wall,y:cy-h/2,w:x1-x0-wall*2,h,kerb:o.kerb||110,median:o.median||0,name,light:o.light}};
  const vRoad=(cx,w,name,o={})=>{const [y0,y1]=spanAt(P,false,cx);return{x:cx-w/2,y:y0+wall,w,h:y1-y0-wall*2,v:1,kerb:o.kerb||110,median:o.median||0,name}};
  const av=hRoad(-47188,900,'APPA AVENUE',{median:140,kerb:130});av.w=-8425-av.x;   // runs out through the gate
  const pm={x:-12600,y:-51400,w:3300,h:1900,front:'s',name:'APPA PALLADIUM',seed:77};pm.lot={x:-12800,y:-49460,w:3700,h:1500};pm.cars=lotCars(pm.lot,77);mall(pm);
  const club={x:-19300,y:-55500,w:4300,h:3000};M.club=club;M.club.house={x:club.x+200,y:club.y+200,w:1500,h:900};M.club.courts=[{x:club.x+2000,y:club.y+250,w:1000,h:1900},{x:club.x+3150,y:club.y+250,w:1000,h:1900}];
  M.club.pool={x:club.x+300,y:club.y+1500,w:1300,h:700};fillRect(M.club.house,2);fillRect(M.club.pool,2);
  for(const c of M.club.courts){fillRect({x:c.x,y:c.y,w:c.w,h:20},2);fillRect({x:c.x,y:c.y+c.h-20,w:c.w,h:20},2)}
  const arms={x:-10300,y:-46640,w:900,h:520,front:'n',name:'SHARMA EXPLOSIVES',boom:1};armsShop(arms,'EXPLOSIVES','SHARMA EXPLOSIVES','bomb');   // explosives, not guns (js/bombs.js)
  const garden={x:-17800,y:-44700,w:2400,h:1800};M.appaGarden=garden;for(let k=0;k<10;k++){const t={x:garden.x+200+r()*(garden.w-400),y:garden.y+200+r()*(garden.h-400),r:160+r()*90,seed:k+270};if(Math.hypot(t.x-garden.x-garden.w/2,t.y-garden.y-garden.h/2)<520)continue;M.trees.push(t)}
  const park={x:-13850,y:-37750,w:2100,h:2800};M.appaPark=park;for(let k=0;k<12;k++){const t={x:park.x+200+r()*(park.w-400),y:park.y+200+r()*(park.h-400),r:160+r()*90,seed:k+370};if(Math.hypot(t.x-park.x-park.w/2,t.y-park.y-park.h/2)<520)continue;M.trees.push(t)}
  // the Appa Golf Course: the south-west corner, where the Western line's viaduct cuts across on its way down to Juhu
  const golf={x:-19900,y:-37850,w:4950,h:5700};M.golf=golf;{const g=golf,gq=prng(4141);
   g.holes=[[[-15500,-36850],[-15550,-32900]],[[-16400,-32700],[-18600,-36600]],[[-19500,-37400],[-19450,-33400]]].map(([tee,green],i)=>({tee,green,n:i+1}));
   g.bunkers=[[-15150,-33200,210,130],[-15950,-35100,240,120],[-18200,-36950,200,120],[-18250,-36200,170,110],[-19050,-33050,200,120]];
   g.pond={x:-16700,y:-35000,rx:500,ry:320};g.house={x:-16050,y:-37760,w:1000,h:520};
   fillRect(g.house,2);M.blips.push([{x:g.house.x+g.house.w/2,y:g.house.y+g.house.h+70},'golf','APPA GOLF CLUB',1]);   // play a round there (js/golf.js)fillCapsule(g.pond.x-g.pond.rx+g.pond.ry,g.pond.y,g.pond.x+g.pond.rx-g.pond.ry,g.pond.y,g.pond.ry*2,2);
   const onFairway=(x,y,m)=>g.holes.some(h=>segDist(x,y,h.tee[0],h.tee[1],h.green[0],h.green[1])<300+m||Math.hypot(x-h.green[0],y-h.green[1])<320+m);
   for(let n=0;n<220&&g.trees!==40;n++){const x=g.x+150+gq()*(g.w-300),y=g.y+150+gq()*(g.h-300);
    if(onFairway(x,y,220)||Math.hypot((x-g.pond.x)/(g.pond.rx+260),(y-g.pond.y)/(g.pond.ry+260))<1||inside(x,y,g.house,260)||g.bunkers.some(b=>Math.hypot(x-b[0],y-b[1])<b[2]+220))continue;
    if(LINES.some(L=>pathDist(L.path,x,y)<VIADUCT/2+260)||M.trees.some(t=>Math.hypot(t.x-x,t.y-y)<340))continue;M.trees.push({x,y,r:140+gq()*90,seed:Math.floor(gq()*1e6)});g.trees=(g.trees||0)+1}}
  M.appaGate={x:-8546,y:-47188};M.appaGates=[{x:-8546,y:-47188,w:900},{x:-14400,y:spanAt(P,false,-14400)[1],w:900}];
  const pg=hRoad(-52000,700,'PALM GROVE ROAD'),sv=hRoad(-42800,700,'SEA VIEW ROAD'),od=hRoad(-56150,700,'OCEAN DRIVE',{light:1}),gm=hRoad(-38300,700,'GULMOHAR ROAD'),oa=hRoad(-34300,900,'ORCHID AVENUE',{median:140,kerb:130});oa.w+=oa.x+14800;oa.x=-14800;   // Orchid Avenue starts at the boulevard: the golf course is west of it
  M.appaEast=[pg,sv,od,gm,oa];   // gates on the east wall: these carry on out to Link Road (Sea View Road stays second: the heist starts on it)
  for(const q of M.appaEast)M.appaGates.push({x:spanAt(P,true,q.y+q.h/2)[1],y:q.y+q.h/2,w:q.h+160,vert:1});
  town({key:'appa',style:'lux',seed:7171,poly:P,margin:wall+20,
   roads:[av,pg,sv,od,gm,oa,vRoad(-14400,800,'APPA BOULEVARD',{median:100})],
   lanes:[],landmarks:[{...pm,y:pm.y,h:pm.h+pm.lot.h+60,x:pm.lot.x,w:pm.lot.w},club,arms,garden,park,golf,st.hall,BANK],obstacles:[]});
  garden.h=sv.y-10-garden.y;   // it ends at Sea View Road's footpath (the plots round it are laid out by its old size, which ran into the road)
  bankBuild(M);   // THE GRAND APPA BANK (js/bank.js)
  // the compound wall round it all, open at the gates
  for(let k=0;k<P.length;k++){const [a,b]=P[k],[c,d]=P[(k+1)%P.length],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;
   const cuts=M.appaGates.filter(g=>segDist(g.x,g.y,a,b,c,d)<40).map(g=>[(g.x-a)*ux+(g.y-b)*uy-g.w/2,(g.x-a)*ux+(g.y-b)*uy+g.w/2]).sort((p,q)=>p[0]-q[0]);
   let s0=0;for(const [l,h] of [...cuts,[len,len]]){if(l>s0)fillCapsule(a+ux*s0,b+uy*s0,a+ux*l,b+uy*l,60,2);s0=h}}}
// a town road that would stop dead at the edge of town carries on to the nearest main road instead
 const link=(q,end,toId,pre=[])=>{const T=MROADS.find(o=>o.id===toId),v=q.v,w=v?q.w:q.h,cx=v?q.x+q.w/2:q.x+q.w/2,cy=v?q.y+q.h/2:q.y+q.h/2;
   const [dx,dy]=v?[0,end<0?-1:1]:[end<0?-1:1,0],e0=v?[cx,end<0?q.y:q.y+q.h]:[end<0?q.x:q.x+q.w,cy],start=[e0[0]-dx*300,e0[1]-dy*300],from=pre.length?pre[pre.length-1]:e0;
   const [ex,ey]=pre.length>1?[from[0]-pre[pre.length-2][0],from[1]-pre[pre.length-2][1]].map((c,i,a)=>c/Math.hypot(a[0],a[1])):[dx,dy];
   for(let s=0;s<16000;s+=10){const x=from[0]+ex*s,y=from[1]+ey*s;if(pathDist(T.pts,x,y)<12){const pts=[start,...pre,[x,y]];MROADS.push({id:'BL'+MROADS.length,name:q.name,w,pts,link:1});resLine(pts,w+260);return}}};
 for(const q of M.appaEast)link(q,1,'A');
 // --- Little Bengaluru: where the map has the airport, a tech city packed far past what its roads can take ---
 {const P=BLR,st=M.stations.find(s=>s.name==='M.G. ROAD');
  const vR=(cx,w,name,o={})=>{const [y0,y1a]=spanAt(P,false,cx),y1=o.y1||y1a;return{x:cx-w/2,y:y0,w,h:y1-y0,v:1,kerb:o.kerb||110,median:o.median||0,name,light:o.light,jam:o.jam}};
  const hR=(cy,h,name,o={})=>{const [x0,x1]=spanAt(P,true,cy);return{x:x0,y:cy-h/2,w:x1-x0,h,kerb:o.kerb||110,median:o.median||0,name,light:o.light,jam:o.jam}};
  const sm={x:3600,y:-22800,w:3300,h:1500,front:'s',name:'SILK CITY MALL',seed:57};sm.lot={x:3500,y:-21250,w:3500,h:1650};sm.cars=lotCars(sm.lot,57);mall(sm);
  const lc={x:19650,y:-12450},lake=[...Array(32).keys()].map(i=>{const a=i/32*Math.PI*2,q=.84+vnoise(i*.45,1,9)*.2;return[lc.x+Math.cos(a)*1550*q,lc.y+Math.sin(a)*1050*q]});   // Bellandur-style: a lake that foams
  M.lake={poly:lake,box:polyBox(lake),foam:[]};fillPoly(lake,2);
  for(let n=0;n<90;n++){const x=M.lake.box.x+r()*M.lake.box.w,y=M.lake.box.y+r()*M.lake.box.h;if(inPoly(lake,x,y))M.lake.foam.push({x,y,r:60+r()*170,seed:n})}
  M.dump={x:-200,y:-13450,w:2650,h:2100,heaps:[]};   // the rubbish dump, always smouldering somewhere
  for(let n=0;n<60&&M.dump.heaps.length<9;n++){const h={x:M.dump.x+420+r()*(M.dump.w-840),y:M.dump.y+420+r()*(M.dump.h-840),r:200+r()*200,seed:n};
   if(M.dump.heaps.some(o=>Math.hypot(o.x-h.x,o.y-h.y)<o.r+h.r+180))continue;M.dump.heaps.push(h);fillCircle(h.x,h.y,h.r*.8,2);if(M.dump.heaps.length%2)M.smokes.push({x:h.x,y:h.y-h.r*.3,fire:1})}
  M.flyover={x0:8600,x1:17400,y:-18500,w:720,pillars:[]};M.tp.blr={x:12700,y:-20600};
  const roads=[vR(3000,800,'BANNERGHATTA ROAD',{jam:1}),vR(7400,600,'BRIGADE ROAD',{light:1}),vR(13000,1000,'HOSUR ROAD',{median:120,kerb:130,jam:1}),vR(17600,600,'CHURCH STREET',{light:1,y1:-10550}),vR(21800,800,'100 FEET ROAD',{y1:-10550}),   // these two stop at 80 Feet Road: Behrampada is right below
   hR(-26000,700,'MARATHAHALLI ROAD',{light:1}),hR(-23500,900,'M.G. ROAD',{median:120,jam:1}),hR(-18500,1100,'OUTER RING ROAD',{median:160,kerb:140,jam:1}),hR(-14000,700,'RESIDENCY ROAD',{light:1}),hR(-10900,700,'80 FEET ROAD',{light:1})];
  town({key:'blr',style:'blr',seed:4141,poly:P,margin:80,roads,lanes:[],names:BLR_APTS,landmarks:[{x:sm.lot.x,y:sm.y,w:sm.lot.w,h:sm.lot.y+sm.lot.h-sm.y},M.lake.box,M.dump,st.hall,{x:CALLC.x-60,y:CALLC.y-260,w:CALLC.w+120,h:CALLC.h+260}],obstacles:[]})
  scamBuild(M);   // SAFE-NET GLOBAL, the scam call centre (js/scam.js)
  for(let x=M.flyover.x0+500;x<=M.flyover.x1-500;x+=1100)if(Math.abs(x-13000)>1000)M.flyover.pillars.push([x,M.flyover.y]);   // the flyover stands on the median, clear of both lanes and of the junction
  const RD=Object.fromEntries(roads.map(q=>[q.name,q]));
  for(const n of ['MARATHAHALLI ROAD','M.G. ROAD','RESIDENCY ROAD','80 FEET ROAD']){link(RD[n],-1,'A');link(RD[n],1,'E')}   // west to Link Road, east to the Eastern Express Highway
  for(const n of ['HOSUR ROAD','CHURCH STREET','100 FEET ROAD'])link(RD[n],-1,'B');   // north to Sahar Road
  {const q=RD['BRIGADE ROAD'],t=q.y;link(q,-1,'B',[[7400,t-400],[8050,t-1050],[8050,t-1300]])}   // Brigade Road swings over to carry on as Filmi Link Road
  for(const n of ['BANNERGHATTA ROAD','BRIGADE ROAD'])link(RD[n],1,'D')}   // south to L.B.S. Marg
 // --- Udyog Yard: a fenced industrial yard with sawtooth sheds, chimneys and stacked containers ---
 {const U=UDYOG,f=50;M.udyogFence=[[U.x,U.y,U.x+U.w,U.y],[U.x+U.w,U.y,U.x+U.w,U.y+U.h],[U.x+U.w,U.y+U.h,U.x,U.y+U.h],[U.x,U.y+U.h,U.x,U.y]];
  for(const [a,b,c,d] of M.udyogFence)fillCapsule(a,b,c,d,f,2);
  M.udyogGates=[{x:-8000,y:U.y,v:0},{x:U.x+U.w,y:-900,v:1},{x:-11000,y:U.y,v:0}];
  for(const g of M.udyogGates)g.v?fillCapsule(g.x-200,g.y,g.x+200,g.y,600,0):fillCapsule(g.x,g.y-200,g.x,g.y+200,600,0);
  for(const [x,y,w,h] of [[-12900,-2400,2600,1500],[-12900,-500,2600,1300],[-9600,-500,2300,1300],[-6200,-2400,2400,1400]]){const s={x,y,w,h,seed:Math.floor(r()*1e6)};
   if(underLine(s,150))continue;M.sheds.push(s);fillRect(s,2)}
  for(const s of M.sheds){const c={x:s.x+s.w-150,y:s.y-120,r:90};M.chimneys.push(c);fillCircle(c.x,c.y,c.r,2)}
  for(let n=0;n<14;n++){const c={x:-9300+(n%4)*620,y:-2500+Math.floor(n/4)*330,w:560,h:260,col:['#a8402f','#2f5f8f','#3a6a4a','#c58a2a','#7a6a8a'][n%5]};
   if(M.sheds.some(s=>hit(c,s,120))||LINES.some(L=>pathDist(L.path,c.x+c.w/2,c.y+c.h/2)<VIADUCT/2+200))continue;M.containers.push(c);fillRect(c,2)}}
 // --- the slums: Jari Mari and Behrampada, gully mazes like Dharavi's right up to the station door, with a bazaar lane through each ---
 {const jst=M.stations.find(s=>s.name==='JARI MARI'),bst=M.stations.find(s=>s.name==='BEHRAMPADA');
  M.slums.push(mazeSlum(M,{name:'JARI MARI',poly:rectPoly(JARI),box:JARI,seed:5151,onRoad,keep:[{x:35500,y:-17950,w:1640,h:1500}],solid:[jst.hall],
   market:[[[36400,-29700],[36700,-26000],[36300,-22000],[36700,-18000]],[[36600,-16500],[36200,-13000],[36600,-10050]],[[32550,-21772],[34500,-21900],[36350,-21950]]],katta:'MUNNA KEY MAKER',places:[{name:'JARI MARI STATION',x:36320,y:-16950}],
   lanes:[{name:'LAMBI GULLY',via:[[34100,-29700],[34100,-10300]]},{name:'LOHAR GULLY',via:[[33000,-25850],[38600,-25850]]},{name:'PATRA GULLY',via:[[33000,-19300],[38600,-19300]]},{name:'MANDIR GULLY',via:[[33000,-13300],[38600,-13300]]}]}));
  M.slums.push(mazeSlum(M,{name:'BEHRAMPADA',poly:BEHRAM,box:polyBox(BEHRAM),seed:6262,onRoad,keep:[{x:23820,y:-7450,w:1600,h:1500}],solid:[bst.hall],
   market:[[[15550,-6300],[18000,-6100],[20500,-6400],[22900,-6650],[23850,-6650]],[[19400,-8800],[19700,-6200],[19500,-3700]]],katta:'KHAN LOCKSMITH',places:[{name:'BEHRAMPADA STATION',x:24620,y:-6450}],
   lanes:[{name:'DARZI GULLY',via:[[17300,-8200],[17300,-4900]]},{name:'NAAN GULLY',via:[[22000,-8700],[22000,-3300]]},{name:'PURANI GULLY',via:[[16000,-4900],[24600,-4900]]}]}))}
 // --- at the foot of the trail: the Himshikhar Lodge, where trekkers check in (js/lodge.js) ---
 M.booth={x:CHECKPOINT.x+90,y:CHECKPOINT.y-1000,w:780,h:340};fillRect(M.booth,2);
 // --- out in the city: a mall at Saki Naka, a gun shop on Link Road, a hospital, dhabas on the highways ---
 {const nm={x:2600,y:-4700,w:3000,h:1600,front:'s',name:'NAKA CITY MALL',seed:91};nm.lot={x:2400,y:-3050,w:3400,h:1300};nm.cars=lotCars(nm.lot,91);mall(nm);resRect({x:2400,y:-4800,w:3400,h:3150},200);
  const va={x:-5300,y:-21000,w:900,h:520,front:'w',name:'PARLE ARMS'};armsShop(va,'ARMS','PARLE ARMS');resRect(va,300);
  const sh={x:13000,y:-2900,w:1800,h:1300,front:'n',name:'SEVA HOSPITAL',seed:9};sh.amb={x:sh.x+sh.w+120,y:sh.y+200,w:180,h:420};clinic(sh);resRect(sh,300);resRect(sh.amb,200);
  const d1={x:26500,y:-19800,w:1000,h:700,front:'w',name:'SHER-E-PUNJAB DHABA'};d1.truck={x:27700,y:-20200,w:300,h:900};dhaba(d1);resRect({x:26450,y:-20300,w:1650,h:1300},200);
  const d2={x:-5650,y:-28750,w:1000,h:700,front:'w',name:'HIGHWAY KING DHABA'};d2.truck={x:-4450,y:-29150,w:300,h:900};dhaba(d2);resRect({x:-5700,y:-29250,w:1650,h:1300},200)}
 // --- everything else: roadside towns along the main roads and near the stations; farmland and scrub between them ---
 {const LANE=230,xs=[],ys=[];for(let v=-25900;v<42000;v+=1250+r()*520)xs.push(v);for(let v=GY0+600;v<4400;v+=1150+r()*480)ys.push(v);
  const roadD=(x,y)=>Math.min(...MROADS.filter(q=>!q.kind).map(q=>pathDist(q.pts,x,y))),stD=(x,y)=>Math.min(...M.stations.map(s=>Math.hypot(s.x-x,s.y-y)));
  const split=(q,depth,deep)=>{if(depth>deep||q.w*q.h<700*700||r()<(depth?.5:.15))return[q];const k=.38+r()*.24;
   return q.w>q.h?[...split({x:q.x,y:q.y,w:q.w*k,h:q.h},depth+1,deep),...split({x:q.x+q.w*k,y:q.y,w:q.w*(1-k),h:q.h},depth+1,deep)]:[...split({x:q.x,y:q.y,w:q.w,h:q.h*k},depth+1,deep),...split({x:q.x,y:q.y+q.h*k,w:q.w,h:q.h*(1-k)},depth+1,deep)]};
  const mark=(q,kind)=>{for(let i=Math.floor(q.x/500);i<=Math.floor((q.x+q.w)/500);i++)for(let j=Math.floor(q.y/500);j<=Math.floor((q.y+q.h)/500);j++)M.land.set(i+','+j,kind)};
  const CROP_KEYS=['wheat','paddy','paddy','cane','plough','fallow','mustard','veg'];
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){const blk={x:xs[i]+LANE/2,y:ys[j]+LANE/2,w:xs[i+1]-xs[i]-LANE,h:ys[j+1]-ys[j]-LANE},cx=blk.x+blk.w/2,cy=blk.y+blk.h/2;
   if(!inMainland(cx,cy)&&!free(blk))continue;
   const rd=roadD(cx,cy),u=vnoise(cx/9000,cy/9000,1)*.7+vnoise(cx/2600,cy/2600,2)*.3+(rd<1400?.3:rd<2600?.12:0)+(stD(cx,cy)<3200?.3:0)+(cy>-12000?.22:0)-(cy<-45000?.12:0);
   if(u>.66){   // a roadside town: walk-ups, small houses, the odd park
    if(free(blk)&&r()<.06){M.parks.push(blk);resRect(blk);mark(blk,'town');for(let k=0;k<5;k++){const t={x:blk.x+200+r()*(blk.w-400),y:blk.y+200+r()*(blk.h-400),r:160+r()*90,seed:Math.floor(r()*1e6)};M.trees.push(t)}continue}
    let any=0;for(const q of split(blk,0,1)){const b={x:q.x+40,y:q.y+40,w:q.w-80,h:q.h-80};if(b.w<260||b.h<260||!free(b))continue;
     const z=r(),kind=z<.24?'tile':z<.5&&b.w<900&&b.h<900?'house':'flat';M.blds.push({...b,kind,face:r()<.5?'up':'down',seed:Math.floor(r()*1e6),floors:1+Math.floor(r()*4)});fillRect(b,2);any=1}
    if(any){mark(blk,'town');if(r()<.5)M.walkers.push({a:{x:blk.x-LANE/2,y:blk.y-LANE/2+40},b:{x:blk.x+blk.w+LANE/2,y:blk.y-LANE/2+40}});if(r()<.4)M.walkers.push({a:{x:blk.x-LANE/2+40,y:blk.y-LANE/2},b:{x:blk.x-LANE/2+40,y:blk.y+blk.h+LANE/2}})}
    continue}
   const farm=vnoise(cx/6000,cy/6000,3)>.4&&cy>-56000;
   if(farm){let any=0;for(const q of split(blk,0,2)){const f={x:q.x+50,y:q.y+50,w:q.w-100,h:q.h-100};if(f.w<300||f.h<300||!free(f))continue;
     f.crop=CROP_KEYS[Math.floor(vnoise(f.x/3000,f.y/3000,4)*CROP_KEYS.length*.999+r()*1.6)%CROP_KEYS.length];f.v=r()<.5;f.seed=Math.floor(r()*1e6);M.fields.push(f);any=1;
     if(f.crop==='fallow'&&r()<.5&&f.w>500&&f.h>500){const c={x:f.x+200+r()*(f.w-400),y:f.y+200+r()*(f.h-400),turn:r()*6.28,seed:Math.floor(r()*1e6)};M.cows.push(c);fillCircle(c.x,c.y,40,2)}}
    if(any){mark(blk,'farm');resRect(blk);
     if(r()<.22&&blk.w>900&&blk.h>800){const h={x:blk.x+blk.w/2-260+(r()-.5)*200,y:blk.y+blk.h/2-200+(r()-.5)*200,w:520,h:400,seed:Math.floor(r()*1e6)};   // a farmhouse in its yard, the fields round it
      h.yard={x:h.x-180,y:h.y-160,w:h.w+360,h:h.h+400};h.hay={x:h.yard.x+h.yard.w-120,y:h.yard.y+h.yard.h-120,r:90};h.well={x:h.yard.x+110,y:h.yard.y+h.yard.h-110};
      M.fields=M.fields.filter(f=>!hit(f,h.yard,20));M.farmhouses.push(h);fillRect(h,2);fillCircle(h.hay.x,h.hay.y,h.hay.r,2);fillCircle(h.well.x,h.well.y,70,2)}
     for(let k=0;k<2;k++)if(r()<.5){const t={x:blk.x+(r()<.5?-LANE/2:blk.w+LANE/2),y:blk.y+r()*blk.h,r:170+r()*110,seed:Math.floor(r()*1e6)};if(inMainland(t.x,t.y)&&!onRoad(t.x,t.y,200))M.trees.push(t)}}
    continue}
   if(free(blk)){const s={...blk,seed:Math.floor(r()*1e6)};M.scrub.push(s);mark(blk,'scrub');resRect(blk);if(r()<.35){const t={x:blk.x+200+r()*(blk.w-400),y:blk.y+200+r()*(blk.h-400),r:180+r()*120,seed:Math.floor(r()*1e6)};M.trees.push(t)}}}}
 // trees: canopies drawn over everything (js/govandi.js draws GOV.trees), trunks solid
 for(const t of M.trees){if(!t.pine)GOV.trees.push(t);if(inMainland(t.x,t.y)&&!onRoad(t.x,t.y,60))fillCircle(t.x,t.y,t.pine?40:24,2)}
 for(const p of M.palms)fillCircle(p.x,p.y,22,2);
 // --- the south: the peninsula below Dharavi, and the Sea Link (js/south.js) ---
 southBuild(M,{town,mall,armsShop,clinic,shopAt,lotCars});
 // --- keep every road and trail open, then cut the gates through Dharavi's north wall ---
 for(const rd of MROADS)for(let k=1;k<rd.pts.length;k++)fillCapsule(rd.pts[k-1][0],rd.pts[k-1][1],rd.pts[k][0],rd.pts[k][1],rd.w-20,0);
 M.pillars=M.pillars.filter(p=>!M.towns.some(T=>T.roads.some(q=>hit({x:p.x-75,y:p.y-75,w:150,h:150},q,60))));   // no metro pillars standing in a town's road: the viaduct spans it
 for(const T of M.towns)for(const q of T.roads)fillRect(q,0);
 for(const [k,t] of [[0,.15],[0,.5],[0,.82],[1,.5]]){const [a,b]=EDGE[k],[c,d]=EDGE[k+1],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=uy,ny=-ux;   // n points out of Dharavi
  const gx=a+(c-a)*t,gy=b+(d-b)*t;let best=null,bd=1e9;
  for(const g2 of GULLIES.filter(g=>g.main)){const q=nearestOn(gx-nx*200,gy-ny*200,g2.a,g2.b);const dd=Math.hypot(q.x-gx,q.y-gy);if(dd<bd&&dd>150&&inDharavi(q.x,q.y)){bd=dd;best=q}}
  const gate={x:gx,y:gy,ux,uy,nx,ny};M.dGates.push(gate);fillCapsule(gx-nx*120,gy-ny*120,gx+nx*420,gy+ny*420,170,0);
  if(best&&bd<1600){const g3={a:{x:gx-nx*100,y:gy-ny*100},b:best,w:160,main:1,seed:Math.floor(r()*1e6)};gate.gully=g3;fillCapsule(g3.a.x,g3.a.y,g3.b.x,g3.b.y,g3.w,0)}}
 // the stations go on the map too
 for(const s of M.stations)M.blips.unshift([s.door,'train',s.name+' STATION',1]);
 // --- painting ---
 const mb=polyBox(edge);for(let cx=Math.floor(mb.x/2048)*2048;cx<mb.x+mb.w;cx+=2048)for(let cy=Math.floor(mb.y/2048)*2048;cy<mb.y+mb.h;cy+=2048){const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.3,draw:()=>drawMainChunk(ch)})}
 for(const g of M.dGates)if(g.gully){const q=g.gully,b={x:Math.min(q.a.x,q.b.x)-q.w,y:Math.min(q.a.y,q.b.y)-q.w,w:Math.abs(q.b.x-q.a.x)+q.w*2,h:Math.abs(q.b.y-q.a.y)+q.w*2};
  add({...b,layer:3,draw:()=>gl([[q.a.x,q.a.y],[q.b.x,q.b.y]],'#211b15',q.w+22,'round')});add({...b,layer:4,draw:()=>drawGully(q)})}
 for(const f of M.fields)add({...grow(f,30),layer:7.31,draw:()=>drawCropField(f)});
 for(const s of M.scrub)add({...s,layer:7.31,draw:()=>drawScrub(s)});
 for(const h of M.farmhouses)add({...grow(h.yard,120),layer:7.6,draw:()=>drawFarmhouse(h)});
 for(const c of M.cows)add({x:c.x-200,y:c.y-200,w:400,h:400,layer:7.64,draw:()=>drawCow(c)});
 for(const rd of MROADS)for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k],bx={x:Math.min(a,c)-rd.w,y:Math.min(b,d)-rd.w,w:Math.abs(c-a)+rd.w*2,h:Math.abs(d-b)+rd.w*2};
  for(const [layer,part] of [[7.32,0],[7.33,1],[7.34,2]])add({...bx,layer,draw:()=>drawMRoad(rd,k,part)})}
 for(const p of MROADS){if(p.kind)continue;p.trim=[0,0];   // crossings get a plain patch of asphalt; a road ending on another stops its markings at the kerb
  for(const q of MROADS){if(q===p||q.kind)continue;
   [p.pts[0],p.pts[p.pts.length-1]].forEach((e,n)=>{if(pathDist(q.pts,e[0],e[1])>=q.w/2+60)return;
    if([q.pts[0],q.pts[q.pts.length-1]].some(f=>Math.hypot(f[0]-e[0],f[1]-e[1])<60))M.junctions.push({x:e[0],y:e[1],r:Math.min(p.w,q.w)/2-75});else p.trim[n]=q.w/2});
   for(let a=1;a<p.pts.length-1;a++){const v=p.pts[a];if(pathDist(q.pts,v[0],v[1])<60)M.junctions.push({x:v[0],y:v[1],r:Math.max(p.w,q.w)/2-75})}
   for(let a=1;a<p.pts.length;a++)for(let b=1;b<q.pts.length;b++){const x=segHits(p.pts[a-1],p.pts[a],q.pts[b-1],q.pts[b]);if(!x)continue;
    // where two carriageways cross, the asphalt they share is a diamond, not a circle: patch all of it so no kerb line or dash runs across
    const dir=(s0,s1)=>{const l=Math.hypot(s1[0]-s0[0],s1[1]-s0[1]);return[(s1[0]-s0[0])/l,(s1[1]-s0[1])/l]},u=dir(p.pts[a-1],p.pts[a]),v=dir(q.pts[b-1],q.pts[b]);
    const sn=Math.max(.3,Math.abs(u[0]*v[1]-u[1]*v[0])),hu=((q.w-150)/2+6)/sn,hv=((p.w-150)/2+6)/sn;
    const poly=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,k])=>[x[0]+u[0]*hu*i+v[0]*hv*k,x[1]+u[1]*hu*i+v[1]*hv*k]);
    M.junctions.push({x:x[0],y:x[1],r:Math.max(p.w,q.w)/2-75,poly})}}}
 for(const T of M.towns){const b=polyBox(T.poly);add({...grow(b,60),layer:7.36,draw:()=>drawTownGround(T)});add({...grow(b,60),layer:7.37,draw:()=>drawTownLanes(T)});add({...grow(b,60),layer:7.38,draw:()=>drawTownRoads(T)});
  for(const p of T.plots)add({of:p,x:p.x-200,y:p.y-200,w:p.w+400,h:p.h+400,layer:7.6,draw:()=>drawSociety(p)});
  for(const p of T.lux)add({x:p.x-300,y:p.y-300,w:p.w+600,h:p.h+600,layer:7.6,draw:()=>drawLuxPlot(p)});
  for(const p of T.villas)add({...grow(p,60),layer:7.4,draw:()=>drawVillaGround(p)});
  for(const c of T.chawls)add({of:c,x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.6,draw:()=>drawChawl(c)});
  for(const c of T.infill)add({of:c,x:c.x-100,y:c.y-100,w:c.w+300,h:c.h+300,layer:7.6,draw:()=>drawSmallHouse(c)});
  for(const g of T.gardens)add({...grow(g,20),layer:7.4,draw:()=>drawMPark(g)});
  for(const b of T.blds)add({x:b.x-80,y:b.y-80,w:b.w+260,h:b.h+260,layer:7.6,draw:()=>drawBlrBld(b)});
  for(const p of T.techs)add({x:p.x-200,y:p.y-200,w:p.w+440,h:p.h+440,layer:7.55,draw:()=>drawTechPark(p)});
  for(const p of T.sites){add({...grow(p,60),layer:7.55,draw:()=>drawSite(p)});const c=p.crane;add({x:c.x-c.len-200,y:c.y-c.len-200,w:c.len*2+400,h:c.len*2+400,layer:7.72,draw:()=>drawCrane(c)})}
  for(const c of T.lots)add({...c,layer:7.4,draw:()=>drawJunkLot(c)});
  for(const b of T.boards)add({x:b.x-b.w/2-60,y:b.y-160,w:b.w+180,h:340,layer:7.63,draw:()=>drawBillboard(b)})}
 for(const b of M.blds)add({...grow(b,120),layer:7.6,draw:()=>b.kind==='house'?drawSmallHouse(b):drawMBld(b)});
 for(const p of M.parks)add({...p,layer:7.31,draw:()=>drawMPark(p)});
 for(const S of M.slums){const b=S.box;
  for(const h of S.houses)add({x:h.x-90,y:h.y-90,w:h.w+180,h:h.h+180,layer:7.6,draw:()=>drawHouse(h)});
  for(const g of S.gullies){const gb={x:Math.min(g.a.x,g.b.x)-g.w,y:Math.min(g.a.y,g.b.y)-g.w,w:Math.abs(g.b.x-g.a.x)+g.w*2,h:Math.abs(g.b.y-g.a.y)+g.w*2};
   add({...gb,layer:7.61,draw:()=>gl([[g.a.x,g.a.y],[g.b.x,g.b.y]],'#211b15',g.w+22,'round')});add({...gb,layer:g.main?7.622:7.62,draw:()=>drawGully(g)})}
  for(const m of S.market)for(let i=1;i<m.length;i++){const [a,b2]=m[i-1],[c,d]=m[i];add({x:Math.min(a,c)-MARKET_W,y:Math.min(b2,d)-MARKET_W,w:Math.abs(c-a)+MARKET_W*2,h:Math.abs(d-b2)+MARKET_W*2,layer:7.625,draw:()=>drawMarket(a,b2,c,d)})}
  for(const p of S.keep)add({...p,layer:7.63,draw:()=>drawPlaza(p)});
  for(const s of S.stalls)add({x:s.x-120,y:s.y-120,w:240,h:240,layer:7.64,draw:()=>drawStall(s)});
  for(const q of S.bits)add({x:q.x-120,y:q.y-120,w:240,h:240,layer:7.64,draw:()=>drawBit(q)});
  if(S.katta)add({x:S.katta.x-300,y:S.katta.y-300,w:600,h:600,layer:7.645,draw:()=>drawKatta(S.katta)})}
 for(const s of M.stations)add({...grow(s.hall,300),layer:7.66,draw:()=>drawHall(s)});
 for(const p of M.peaks)add({x:p.x-p.r*1.3,y:p.y-p.r*1.3,w:p.r*2.6,h:p.r*2.6,layer:7.7,draw:()=>drawPeak(p)});
 for(const t of M.trees)if(t.pine)add({x:t.x-t.r-30,y:t.y-t.r-30,w:t.r*2+60,h:t.r*2+60,layer:7.65,draw:()=>drawPine(t)});
 for(const p of M.palms)add({x:p.x-p.r-40,y:p.y-p.r-40,w:p.r*2+80,h:p.r*2+80,layer:7.67,draw:()=>drawPalm(p)});
 for(const h of M.huts)add({...grow(h,80),layer:7.7,draw:()=>drawSnowHut(h)});
 add({...grow(M.gompa,260),layer:7.7,draw:drawGompa});add({x:BARFI.x-BARFI.rx,y:BARFI.y-BARFI.ry,w:BARFI.rx*2,h:BARFI.ry*2,layer:7.75,draw:drawFlags});
 add({...grow(M.lake.box,220),layer:7.45,draw:drawLake});add({...grow(M.dump,160),layer:7.45,draw:drawDump});
 for(const [x,y] of M.flyover.pillars)add({x:x-90,y:y-90,w:180,h:180,layer:7.39,draw:()=>{gr(x-45,y-45,110,110,'rgba(0,0,0,.3)');gr(x-55,y-55,110,110,'#9a958a');gr(x-40,y-40,80,80,'#aaa598')}});
 for(const s of M.stalls)add({...grow(s,140),layer:7.6,draw:()=>drawBeachStall(s)});for(const u of M.umbrellas)add({x:u.x-160,y:u.y-160,w:320,h:320,layer:7.62,draw:()=>drawUmbrella(u)});
 for(const b of M.boats)add({x:b.x-400,y:b.y-400,w:800,h:800,layer:7.6,draw:()=>drawBoat(b)});add({x:M.tower.x-200,y:M.tower.y-200,w:400,h:400,layer:7.6,draw:drawLifeguard});
 add({...grow(polyBox(APPA),120),layer:7.62,draw:drawAppaWall});
 for(const h of M.bungalows)add({...grow(h,80),layer:7.6,draw:()=>drawBungalow(h)});for(const p of M.pools)add({...grow(p,40),layer:7.5,draw:()=>drawPool(p)});
 add({...grow(M.club,80),layer:7.45,draw:drawClub});add({...grow(M.appaGarden,40),layer:7.45,draw:()=>drawGardenFountain(M.appaGarden)});add({...grow(M.appaPark,40),layer:7.45,draw:()=>drawGardenFountain(M.appaPark)});add({...grow(M.golf,60),layer:7.45,draw:drawGolf});
 add({...grow(M.studioLot,120),layer:7.45,draw:drawStudioLot});for(const s of M.studios)add({...grow(s,80),layer:7.6,draw:()=>drawStudio(s)});
 add({...grow(M.filmiPark,40),layer:7.45,draw:()=>drawGardenFountain(M.filmiPark)});add({...grow(M.filmiSchool,60),layer:7.45,draw:drawFilmiSchool});
 for(const m of M.malls)add({...grow({x:Math.min(m.x,m.lot.x),y:Math.min(m.y,m.lot.y),w:Math.max(m.x+m.w,m.lot.x+m.lot.w)-Math.min(m.x,m.lot.x),h:Math.max(m.y+m.h,m.lot.y+m.lot.h)-Math.min(m.y,m.lot.y)},200),layer:7.55,draw:()=>drawMall(m)});
 for(const a of M.arms)add({...grow(a,260),layer:7.6,draw:()=>drawArms(a)});
 for(const c of M.clinics)add({...grow(c,500),layer:7.6,draw:()=>drawHospital(c)});
 for(const d of M.dhabas)add({...grow({x:d.x,y:Math.min(d.y,d.truck.y),w:d.truck.x+d.truck.w-d.x,h:Math.max(d.y+d.h,d.truck.y+d.truck.h)-Math.min(d.y,d.truck.y)},300),layer:7.6,draw:()=>drawDhaba(d)});
 add({...grow(UDYOG,80),layer:7.36,draw:drawUdyogGrounds});for(const s of M.sheds)add({...grow(s,80),layer:7.6,draw:()=>drawShed(s)});for(const c of M.containers)add({...grow(c,40),layer:7.6,draw:()=>drawContainer(c)});
 for(const c of M.chimneys)add({x:c.x-150,y:c.y-150,w:300,h:300,layer:7.62,draw:()=>{gd(c.x+30,c.y+30,c.r,'rgba(0,0,0,.3)');gd(c.x,c.y,c.r,'#8a4a3a');gd(c.x,c.y,c.r-26,'#2a2420')}});
 add({...grow(M.booth,900),layer:7.62,draw:()=>drawLodge()});
 for(const g of M.dGates)add({x:g.x-400,y:g.y-400,w:800,h:800,layer:9.1,draw:()=>drawDGate(g)})}
function nearestOn(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,q=l?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/l)):0;return{x:a.x+dx*q,y:a.y+dy*q}}
// ---------- a town: roads first, then every block between them filled (Govandi's way), plain or rich ----------
function buildTown(T,M){const rr=prng(T.seed);T.plots=[];T.lux=[];T.villas=[];T.chawls=[];T.infill=[];T.lights=[];T.gardens=[];T.blds=[];T.techs=[];T.sites=[];T.lots=[];T.boards=[];let darshinis=0;
 const all=[...T.roads,...T.lanes].map(q=>({...q,v:q.v!==undefined?q.v:q.h>q.w}));T.lanes=T.lanes.map(q=>({...q,v:q.v!==undefined?q.v:q.h>q.w}));
 for(const q of all)fillRect(q,0);
 T.junctions=[];for(const a of T.roads.filter(q=>q.v))for(const b of T.roads.filter(q=>!q.v))if(hit(a,b,0)){
  const j={x:Math.max(a.x,b.x),y:Math.max(a.y,b.y),vr:a,hr:b};j.w=Math.min(a.x+a.w,b.x+b.w)-j.x;j.h=Math.min(a.y+a.h,b.y+b.h)-j.y;
  j.west=b.x<a.x-1;j.east=b.x+b.w>a.x+a.w+1;j.north=a.y<b.y-1;j.south=a.y+a.h>b.y+b.h+1;T.junctions.push(j)}
 const P=T.poly,wallD=(x,y)=>Math.min(...P.map((p,i)=>{const q=P[(i+1)%P.length];return segDist(x,y,p[0],p[1],q[0],q[1])}));
 const ok=(x,y)=>inPoly(P,x,y)&&(!T.margin||wallD(x,y)>T.margin);
 const trim=(rc,min=450)=>{for(let n=0;n<80;n++){const c=[[rc.x,rc.y],[rc.x+rc.w,rc.y],[rc.x,rc.y+rc.h],[rc.x+rc.w,rc.y+rc.h]].map(([a,b])=>ok(a,b));   // shrink a cell until it sits inside
   if(c.every(Boolean))return rc.w>=min&&rc.h>=min?rc:null;
   if(!c[0]&&!c[1]){rc.y+=100;rc.h-=100}else if(!c[2]&&!c[3])rc.h-=100;else if(!c[0]&&!c[2]){rc.x+=100;rc.w-=100}else if(!c[1]&&!c[3])rc.w-=100;
   else if(!c[0]){if(rc.w>rc.h){rc.x+=100;rc.w-=100}else{rc.y+=100;rc.h-=100}}else if(!c[1]){if(rc.w>rc.h)rc.w-=100;else{rc.y+=100;rc.h-=100}}
   else if(!c[2]){if(rc.w>rc.h){rc.x+=100;rc.w-=100}else rc.h-=100}else{if(rc.w>rc.h)rc.w-=100;else rc.h-=100}
   if(rc.w<min||rc.h<min)return null}return null};
 const obstacles=[...T.landmarks.map(q=>grow(q,80)),...T.obstacles,...M.pillars.map(p=>({x:p.x-160,y:p.y-160,w:320,h:320}))];
 if(!T.under)for(const L of LINES){const len=L.len;for(let d=0;d<len;d+=150){const p=along(L.path,d);if(inside(p.x,p.y,polyBox(P),400))obstacles.push({x:p.x-250,y:p.y-250,w:500,h:500})}}
 const splitAround=(c,depth=0)=>{const o=obstacles.find(o=>hit(c,o,0));if(!o)return[c];if(depth>40)return[];
  const opts=[{...c,w:o.x-c.x},{...c,x:o.x+o.w,w:c.x+c.w-(o.x+o.w)},{...c,h:o.y-c.y},{...c,y:o.y+o.h,h:c.y+c.h-(o.y+o.h)}].filter(q=>q.w>=450&&q.h>=450).sort((p,q)=>q.w*q.h-p.w*p.h);
  if(!opts.length)return[];const out=splitAround(opts[0],depth+1);
  if(depth<3){const second=opts.find(q=>q!==opts[0]&&!hit(q,opts[0],-1));if(second)out.push(...splitAround(second,depth+1))}return out};
 const hs=T.roads.filter(q=>!q.v);
 const faceOf=(y0,y1)=>hs.some(q=>Math.abs(q.y+q.h-y0)<5)?'up':hs.some(q=>Math.abs(q.y-y1)<5)?'down':rr()<.5?'up':'down';
 const addHouses=(c,face)=>{if(c.h>1200){const h2=(c.h-80)/2;T.infill.push({x:c.x,y:c.y,w:c.w,h:h2,face:'up',seed:Math.floor(rr()*1e6)},{x:c.x,y:c.y+h2+80,w:c.w,h:h2,face:'down',seed:Math.floor(rr()*1e6)})}
  else T.infill.push({...c,face,seed:Math.floor(rr()*1e6)})};
 const pk=T.style==='blr';   // Little Bengaluru: the same middle-class town, squeezed tighter
 const fillMid=(c,face)=>{if(c.h>2700&&c.w>=1500){const h2=(c.h-220)/2;fillMid({...c,h:h2},'up');fillMid({...c,y:c.y+h2+220,h:h2},'down');return}   // back to back, each facing its own road
  if(c.w>=1500&&c.h>=1300&&rr()<(pk?.75:.7)){const n=Math.max(1,Math.round(c.w/(pk?1600:2200))),w=c.w/n;for(let i=0;i<n;i++)T.plots.push({x:c.x+i*w,y:c.y,w,h:c.h,face,seed:Math.floor(rr()*1e6)})}   // housing societies, wall to wall
  else if(c.w>=900&&c.h>=800){let y=c.y,k=0;while(c.y+c.h-y>=700){const d=Math.min(800+rr()*200,c.y+c.h-y);T.chawls.push({x:c.x,y,w:c.w,h:d,face:k++%2?'up':'down',seed:Math.floor(rr()*1e6)});y+=d+(pk?150:240)}}   // old chawls
  else{let x=c.x;while(x<c.x+c.w-300){let w=Math.min(450+rr()*350,c.x+c.w-x);if(c.x+c.w-x-w<400)w=c.x+c.w-x;addHouses({x,y:c.y,w,h:c.h},face);x+=w+(pk?50:120)}}};
 const fillBlr=(c,face)=>{const z=rr();   // mostly housing societies, chawls and houses packed together; a bazaar block now and then, and the odd tech park
  if(c.w>=2600&&c.h>=2300&&z<.1){tech(c,face);return}if(z<.2&&c.w>=500&&c.h>=420){strip(c);return}fillMid(c,face)};
 const fillLux=(c,face)=>{
  if(c.w>=2600&&c.h>=2300){const n=Math.max(1,Math.round(c.w/3800)),w=c.w/n;for(let i=0;i<n;i++)luxPlot({x:c.x+i*w,y:c.y,w,h:c.h,face,seed:Math.floor(rr()*1e6)})}
  else if(c.w>=1600&&c.h>=1500){const rows=c.h>=3600?[[c.y,c.h/2-60,'up'],[c.y+c.h/2+60,c.h/2-60,'down']]:[[c.y,c.h,face]];const n=Math.max(1,Math.round(c.w/2300)),w=c.w/n;
   for(const [y,h,f] of rows)for(let i=0;i<n;i++)villa({x:c.x+i*w+30,y,w:w-60,h,face:f,seed:Math.floor(rr()*1e6)})}
  else T.gardens.push(c)};
 const box=polyBox(P),sepH=all.filter(q=>!q.v).sort((a,b)=>a.y-b.y),rows=[];let y0=box.y;
 for(const q of sepH){if(q.y>y0+10)rows.push([y0,q.y]);y0=Math.max(y0,q.y+q.h)}if(box.y+box.h>y0+10)rows.push([y0,box.y+box.h]);
 for(const [a,b] of rows){const mid=(a+b)/2,vs=all.filter(q=>q.v&&q.y<=mid&&q.y+q.h>=mid).sort((p,q)=>p.x-q.x),cols=[];let x0=box.x;
  for(const q of vs){if(q.x>x0+10)cols.push([x0,q.x]);x0=Math.max(x0,q.x+q.w)}if(box.x+box.w>x0+10)cols.push([x0,box.x+box.w]);
  const face=faceOf(a,b);
  for(const [c0,c1] of cols)for(const part of splitAround({x:c0,y:a,w:c1-c0,h:b-a})){const cell=trim({...part});
   if(cell&&(cell.w*cell.h>part.w*part.h*.55||cell.w>=1500&&cell.h>=1000)){T.style==='lux'?fillLux(cell,face):T.style==='blr'?fillBlr(cell,face):fillMid(cell,face);continue}
   for(let sx=part.x;sx<part.x+part.w-300;sx+=700){const s2=trim({x:sx,y:part.y,w:Math.min(700,part.x+part.w-sx),h:part.h});if(s2)T.style==='lux'?T.gardens.push(s2):T.style==='blr'?fillBlr(s2,face):addHouses(s2,face)}}}
 if(pk){const taken=[...T.roads,...T.lanes,...T.plots,...T.chawls,...T.infill,...T.blds,...T.techs,...T.lux,...T.sites,...T.lots,...obstacles],b=polyBox(P);   // every gap left over gets a small house
  for(let y=b.y;y<b.y+b.h-380;y+=440)for(let x=b.x;x<b.x+b.w-380;x+=440){const c={x,y,w:380,h:380};
   if(![[x,y],[x+380,y],[x,y+380],[x+380,y+380]].every(([u,v])=>ok(u,v))||taken.some(q=>hit(c,q,60)))continue;T.infill.push({...c,face:rr()<.5?'up':'down',seed:Math.floor(rr()*1e6)})}}
 for(const c of T.infill)if(all.some(q=>hit(c,q,-60)))c.gone=1;   // it stands on a road that only runs along part of its row: taken away again at the end (mainlandSolids)
 // what is inside each compound: a middle-class society (Govandi's), or a rich one
 for(const p of T.plots){const s=p.seed,r2=prng(s),wall=24,ring=T.style==='blr'?200:260;p.name=SOCIETIES[s%SOCIETIES.length];p.col=FACADES[s%FACADES.length];
  const gw=420,gx=p.x+wall+ring*.6+r2()*(p.w-gw-wall*2-ring*1.2);p.gate={x:gx,w:gw};
  const gy=p.face==='up'?p.y:p.y+p.h-wall,by=p.face==='up'?p.y+p.h-wall:p.y;
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const iw=p.w-ring*2,ih=p.h-ring*2;
  p.wings=iw>2500&&r2()<.6?[{x:p.x+ring,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'A'},{x:p.x+ring+(iw+ring)/2,y:p.y+ring,w:(iw-ring)/2,h:ih,l:'B'}]:[{x:p.x+ring,y:p.y+ring,w:iw,h:ih,l:'A'}];
  for(const b of p.wings){b.floors=T.style==='blr'?6+Math.floor(r2()*6):4+Math.floor(r2()*4);fillRect(b,2)}
  const cy=p.face==='up'?p.y+wall+30:p.y+p.h-wall-30-130;p.cabin={x:gx+gw+30,y:cy,w:130,h:130};fillRect(p.cabin,2);
  GOV.watchmen.push({x:gx+gw+95,y:p.face==='up'?cy+175:cy-45,ang:p.face==='up'?-Math.PI/2:Math.PI/2});
  p.cars=[];const backY=p.face==='up'?p.y+p.h-wall-20-165:p.y+wall+20;
  for(let cx=p.x+wall+120;cx<p.x+p.w-wall-500;cx+=520)if(r2()<.55){const c={x:cx,y:backY,w:390,h:165,col:['#e8e2d8','#c0392b','#2f4f6f','#7a7a7a','#1d1d22'][Math.floor(r2()*5)]};p.cars.push(propCar(c));fillRect(c,2)}
  p.scooters=[];for(let i=0;i<2+r2()*3;i++){const sx=p.wings[0].x+60+i*200,sy=p.face==='up'?p.wings[0].y-75:p.wings[0].y+p.wings[0].h+15;if(sx<p.wings[0].x+p.wings[0].w-200)p.scooters.push({x:sx,y:sy})}
  for(const [tx,ty] of [[p.x+wall+80,p.y+wall+80],[p.x+p.w-wall-80,p.y+wall+80],[p.x+wall+80,p.y+p.h-wall-80],[p.x+p.w-wall-80,p.y+p.h-wall-80]])if(r2()<.35)M.trees.push({x:tx,y:ty,r:150+r2()*90,seed:Math.floor(r2()*1e6)});
  p.road=T.roads.find(q=>q.v&&!q.light&&(Math.abs(p.x+p.w-q.x)<5||Math.abs(p.x-(q.x+q.w))<5))}
 for(const c of [...T.chawls,...T.infill])fillRect(c,2);
 function luxPlot(p){const s=prng(p.seed),wall=30,gw=520,face=p.face;p.name=(T.names||LUX_NAMES)[p.seed%(T.names||LUX_NAMES).length];
  const nT=p.w>3300&&p.h>2400?2:1,gap=500,tw=Math.min(1500,(p.w-700-(nT-1)*gap)/nT),th=Math.min(1500,p.h*.42);
  const ty=face==='up'?p.y+p.h-wall-260-th:p.y+wall+260,tx0=p.x+(p.w-(nT*tw+(nT-1)*gap))/2;
  p.towers=[];for(let k=0;k<nT;k++){const t={x:tx0+k*(tw+gap),y:ty,w:tw,h:th,floors:18+Math.floor(s()*26),seed:Math.floor(s()*1e6),top:T.style==='blr'?(s()<.5?'pool':'garden'):s()<.45?'helipad':s()<.6?'pool':'garden'};p.towers.push(t);fillRect(t,2)}
  const gx=nT===2?tx0+tw+gap/2-gw/2:Math.max(p.x+wall+200,Math.min(p.x+p.w-wall-gw-200,p.x+(s()<.5?p.w*.22:p.w*.62)));p.gate={x:gx,w:gw};
  const gy=face==='up'?p.y:p.y+p.h-wall,by=face==='up'?p.y+p.h-wall:p.y;
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const fy0=face==='up'?p.y+wall:ty+th,fy1=face==='up'?ty:p.y+p.h-wall;p.drive={x:gx,y:Math.min(fy0,fy1),w:gw,h:Math.abs(fy1-fy0)};   // the drive, gate to porch
  const left=gx-p.x>p.x+p.w-gx-gw,pw=Math.min(1300,(left?gx-p.x:p.x+p.w-gx-gw)-460),ph=Math.min(520,(fy1-fy0)-360);
  if(pw>500&&ph>250){p.pool={x:left?gx-230-pw:gx+gw+230,y:(fy0+fy1)/2-ph/2,w:pw,h:ph};fillRect(p.pool,2)}
  const cy=face==='up'?p.y+wall+30:p.y+p.h-wall-30-130;p.cabin={x:gx+gw+30,y:cy,w:130,h:130};if(p.pool&&hit(p.cabin,p.pool,60))p.cabin.x=gx-160;fillRect(p.cabin,2);
  GOV.watchmen.push({x:p.cabin.x+65,y:face==='up'?cy+175:cy-45,ang:face==='up'?-Math.PI/2:Math.PI/2});
  p.cars=[];const porchY=face==='up'?ty-230:ty+th+50;for(const [cx,k] of [[gx-420,0],[gx+gw+30,1]])if(s()<.8){const c={x:cx,y:porchY,w:390,h:180,col:['#111214','#e8e2d8','#7a1a1a','#2a3a5a','#c9c3b4'][Math.floor(s()*5)]};if(!p.pool||!hit(c,p.pool,40)){p.cars.push(propCar(c));fillRect(c,2)}}
  for(let k=0;k<14;k++){const x=p.x+wall+120+s()*(p.w-wall*2-240),y=p.y+wall+120+s()*(p.h-wall*2-240),pl={x,y,r:150+s()*60,seed:Math.floor(s()*1e6)};
   if(p.towers.some(t=>inside(x,y,t,180))||inside(x,y,p.drive,120)||(p.pool&&inside(x,y,p.pool,140))||inside(x,y,p.cabin,160)||p.cars.some(c=>inside(x,y,c,140))||M.palms.some(o=>Math.hypot(o.x-x,o.y-y)<300))continue;M.palms.push(pl)}
  T.lux.push(p)}
 function strip(c){const rows=[];let y=c.y;   // rows of shops and PGs wall to wall, signboards on every front, an alley now and then
  while(c.y+c.h-y>=300){let d=Math.min(520+rr()*300,c.y+c.h-y);if(c.y+c.h-y-d<470)d=c.y+c.h-y;rows.push([y,d]);y+=d+170}
  rows.forEach(([y0,d],ri)=>{const top=ri===0,bot=ri===rows.length-1;let x=c.x,k=0;
   while(x<c.x+c.w-180){let w=Math.min(240+rr()*420,c.x+c.w-x);if(c.x+c.w-x-w<240)w=c.x+c.w-x;
    const b={x,y:y0,w,h:d,seed:Math.floor(rr()*1e6),floors:2+Math.floor(rr()*6),front:top?'n':bot?'s':x===c.x?'w':x+w>=c.x+c.w-1?'e':null};
    if(b.front){b.text=SIGNS[Math.floor(rr()*SIGNS.length)];b.col=SIGN_COLS[Math.floor(rr()*SIGN_COLS.length)]}
    T.blds.push(b);fillRect(b,2);
    if((b.front==='n'||b.front==='s')&&b.text==='DARSHINI'&&darshinis<3&&w>300){const sy=b.front==='n'?y0-70:y0+d+70;if(inPoly(T.poly,x+w/2,sy)){M.shopAt(x+w/2,sy,'DARSHINI','food',['SRI KRISHNA DARSHINI','NAMMA DARSHINI','UDUPI DARSHINI'][darshinis]);darshinis++}}
    if((b.front==='n'||b.front==='s')&&rr()<.1)T.boards.push({x:x+w/2,y:b.front==='n'?y0+70:y0+d-70,ang:0,w:Math.max(560,w),text:BOARDS[Math.floor(rr()*BOARDS.length)],seed:b.seed});
    x+=w;if(++k>=4+rr()*3&&x<c.x+c.w-700){x+=150;k=0}}})}
 function tech(c,face){const s=prng(Math.floor(rr()*1e6)),wall=30,up=face==='up',p={...c,face,name:TECH_NAMES[T.techs.length%TECH_NAMES.length],blocks:[],cars:[]};   // an IT park behind a wall: glass blocks, a car park, a guard
  const gw=600,gx=Math.max(p.x+wall+200,Math.min(p.x+p.w-wall-gw-200,p.x+p.w*(.25+s()*.5)-gw/2));p.gate={x:gx,w:gw};
  const gy=up?p.y:p.y+p.h-wall,by=up?p.y+p.h-wall:p.y;
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const ix=p.x+280,iw=p.w-560,iy=p.y+280,ih=p.h-560,pd=Math.min(1240,ih*.34);p.park=up?{x:ix,y:iy,w:iw,h:pd}:{x:ix,y:iy+ih-pd,w:iw,h:pd};
  const zy=up?iy+pd+320:iy,zh=ih-pd-320,rows=zh>3600?2:1,n=Math.max(1,Math.min(3,Math.floor((iw+320)/1600))),bw=(iw-(n-1)*320)/n,bh=(zh-(rows-1)*320)/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const b={x:ix+i*(bw+320),y:zy+j*(bh+320),w:bw,h:bh,floors:6+Math.floor(s()*12),seed:Math.floor(s()*1e6),logo:COMPANIES[Math.floor(s()*COMPANIES.length)]};p.blocks.push(b);fillRect(b,2)}
  for(const y of pd>=900?[p.park.y+40,p.park.y+p.park.h-420]:[p.park.y+(pd-380)/2])for(let x=p.park.x+40;x<p.park.x+p.park.w-200;x+=230)if(s()<.82){const car={x,y,w:170,h:380,col:['#e8e2d8','#c9c3b4','#3a3a3a','#2f4f6f','#7a1a1a','#d4d0c8'][Math.floor(s()*6)]};p.cars.push(propCar(car));fillRect(car,2)}
  const cy=up?p.y+wall+30:p.y+p.h-wall-160;p.cabin={x:gx+gw+30,y:cy,w:130,h:130};fillRect(p.cabin,2);
  GOV.watchmen.push({x:gx+gw+95,y:up?cy+175:cy-45,ang:up?-Math.PI/2:Math.PI/2});T.techs.push(p)}
 function site(c,face){const s=prng(Math.floor(rr()*1e6)),wall=26,up=face==='up',p={...c,face,seed:Math.floor(s()*1e6),cols:[],ad:SITE_ADS[Math.floor(s()*SITE_ADS.length)]};   // a tower going up, years late
  const gw=700,gx=p.x+p.w/2-gw/2+(s()-.5)*p.w*.3;p.gate={x:gx,w:gw};const gy=up?p.y:p.y+p.h-wall,by=up?p.y+p.h-wall:p.y;
  fillRect({x:p.x,y:gy,w:gx-p.x,h:wall},2);fillRect({x:gx+gw,y:gy,w:p.x+p.w-gx-gw,h:wall},2);fillRect({x:p.x,y:by,w:p.w,h:wall},2);fillRect({x:p.x,y:p.y,w:wall,h:p.h},2);fillRect({x:p.x+p.w-wall,y:p.y,w:wall,h:p.h},2);
  const f={x:p.x+480,y:p.y+480,w:p.w-960,h:p.h-960};p.frame=f;p.levels=2+Math.floor(s()*9);const nx=Math.max(2,Math.round(f.w/460)),ny=Math.max(2,Math.round(f.h/460));
  for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const q={x:f.x+i*f.w/nx-35,y:f.y+j*f.h/ny-35,w:70,h:70};p.cols.push(q);fillRect(q,2)}
  p.piles=[[p.x+240,p.y+240],[p.x+p.w-240,p.y+240],[p.x+p.w-240,p.y+p.h-240],[p.x+240,p.y+p.h-240]].filter(()=>s()<.7).map(([x,y],i)=>({x,y,r:130+s()*60,col:i%2?'#c9b27a':'#8a8680'}));
  p.crane={x:f.x+f.w*(.3+s()*.4),y:f.y+f.h*(.3+s()*.4),len:2000+s()*900,ang:s()*Math.PI*2};fillRect({x:p.crane.x-70,y:p.crane.y-70,w:140,h:140},2);
  T.sites.push(p)}
 function villa(p){const s=prng(p.seed),bw=Math.min(980+s()*300,p.w-520),bh=Math.min(720+s()*200,p.h*.45),down=p.face==='down';
  const hx=p.x+(p.w-bw)/2+(s()-.5)*200,hy=down?p.y+p.h-360-s()*150-bh:p.y+360+s()*150;
  const h={x:hx,y:hy,w:bw,h:bh,seed:Math.floor(s()*1e6),plot:p,drive:down?{x:hx+bw/2-110,y:hy+bh,w:220,h:p.y+p.h-hy-bh}:{x:hx+bw/2-110,y:p.y,w:220,h:hy-p.y}};p.house=h;
  M.bungalows.push(h);fillRect(h,2);
  const pool={x:h.x+(s()<.5?0:bw-560),y:down?h.y-160-300:h.y+bh+160,w:560,h:300};if(pool.y>p.y+120&&pool.y+pool.h<p.y+p.h-120){M.pools.push(pool);fillRect(pool,2);p.pool=pool}
  for(let k=0;k<4;k++){const tr={x:p.x+180+s()*(p.w-360),y:p.y+180+s()*(p.h-360),r:150+s()*90,seed:Math.floor(s()*1e6)};
   if(hit({x:tr.x-200,y:tr.y-200,w:400,h:400},h)||(p.pool&&hit({x:tr.x-150,y:tr.y-150,w:300,h:300},p.pool))||hit({x:tr.x-60,y:tr.y-60,w:120,h:120},h.drive))continue;M.trees.push(tr)}
  T.villas.push(p)}
 // street lights along the footpaths, and trees: a row on every main road, thicker in the rich part of town
 for(const q of T.roads)for(let t=700;t<(q.v?q.h:q.w);t+=T.style==='lux'?900:1500)for(const side of [0,1]){
  const lx=q.v?q.x+(side?q.w-q.kerb+20:q.kerb-20):q.x+t,ly=q.v?q.y+t:q.y+(side?q.h-q.kerb+20:q.kerb-20);
  if(inPoly(P,lx,ly)&&!T.junctions.some(j=>inside(lx,ly,j,200)))T.lights.push({x:lx,y:ly,v:q.v,side})}
 for(const q of T.roads)if(!q.light||T.style==='lux')for(let s0=500;s0<(q.v?q.h:q.w);s0+=(T.style==='lux'?520:900)+rr()*300)for(const side of [0,1]){
  const tx=q.v?q.x+(side?q.w-q.kerb/2:q.kerb/2):q.x+s0,ty=q.v?q.y+s0:q.y+(side?q.h-q.kerb/2:q.kerb/2);
  if(!inPoly(P,tx,ty)||T.roads.some(o=>o!==q&&inside(tx,ty,o,60))||T.lights.some(L=>Math.hypot(L.x-tx,L.y-ty)<150)||rr()<(T.style==='lux'?.1:.4))continue;M.trees.push({x:tx,y:ty,r:130+rr()*80,seed:Math.floor(rr()*1e6)})}
 if(T.style==='lux')for(const q of T.roads)if(q.median)for(let s0=300;s0<(q.v?q.h:q.w);s0+=420){const px=q.v?q.x+q.w/2:q.x+s0,py=q.v?q.y+s0:q.y+q.h/2;
  if(!inPoly(P,px,py)||T.junctions.some(j=>inside(px,py,j,260)))continue;M.palms.push({x:px,y:py,r:120,seed:Math.floor(px*7+py)})}}
// ---------- a slum: Dharavi's recipe (a randomised gully maze, every block between the gullies packed with houses) ----------
function mazeSlum(M,o){const rr=prng(o.seed),B=o.box,within=(x,y)=>inPoly(o.poly,x,y)&&(o.inR||inMainland)(x,y),MW=MARKET_W;
 const S={name:o.name,box:B,houses:[],gullies:[],market:o.market,keep:o.keep,stalls:[],bits:[],katta:null};
 const XS=[],YS=[];for(let v=B.x+80;v<B.x+B.w-40;v+=300+rr()*130)XS.push(v);for(let v=B.y+80;v<B.y+B.h-40;v+=300+rr()*130)YS.push(v);
 const NX=XS.length,NY=YS.length,nodes=[];
 const mDist=(x,y)=>Math.min(1e9,...o.market.map(m=>pathDist(m,x,y)));
 const pil=M.pillars.filter(p=>inside(p.x,p.y,B,400));
 const hard=(x,y)=>o.onRoad(x,y,90)||pil.some(p=>Math.abs(p.x-x)<170&&Math.abs(p.y-y)<170)||o.solid.some(q=>inside(x,y,q,70));
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=XS[i]+(rr()-.5)*110,y=YS[j]+(rr()-.5)*110;nodes.push({i,j,x,y,dead:!within(x,y)||hard(x,y),open:o.keep.some(q=>inside(x,y,q))||mDist(x,y)<MW/2})}
 const node=(i,j)=>i<0||j<0||i>=NX||j>=NY?null:nodes[j*NX+i];
 const crosses=(a,b)=>{for(let q=.1;q<1;q+=.1)if(hard(a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q))return true;return false};
 const linked=new Set(),key=(a,b)=>{const p=a.j*NX+a.i,q=b.j*NX+b.i;return p<q?p+':'+q:q+':'+p};
 const seen=new Set();   // randomised depth-first search: one long winding tree per connected piece, full of dead ends
 const starts=nodes.filter(n=>!n.dead).sort((a,b)=>Math.hypot(a.x-B.x-B.w/2,a.y-B.y-B.h/2)-Math.hypot(b.x-B.x-B.w/2,b.y-B.y-B.h/2));
 for(const st of starts){if(seen.has(st))continue;seen.add(st);const stack=[st];
  while(stack.length){const n=stack[stack.length-1];const next=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>node(n.i+a,n.j+b)).filter(m=>m&&!m.dead&&!seen.has(m)&&!crosses(n,m));
   if(!next.length){stack.pop();continue}const m=next[Math.floor(rr()*next.length)];seen.add(m);linked.add(key(n,m));stack.push(m)}}
 for(const n of nodes)for(const [a,b] of [[1,0],[0,1]]){const m=node(n.i+a,n.j+b);if(m&&!n.dead&&!m.dead&&!linked.has(key(n,m))&&rr()<.13&&!crosses(n,m))linked.add(key(n,m))}   // a few loops
 {// no swastika-like shapes: a crossroads whose four arms all bend the same way gets one bend cut; anything cut loose is joined back on elsewhere
  const D=[[0,-1],[1,0],[0,1],[-1,0]],has=(a,b)=>a&&b&&linked.has(key(a,b));
  const pinwheel=c=>{if(c.dead)return null;for(const turn of [1,3]){const arms=[];
   for(let k=0;k<4;k++){const n=node(c.i+D[k][0],c.j+D[k][1]);if(!has(c,n))break;const t=node(n.i+D[(k+turn)%4][0],n.j+D[(k+turn)%4][1]);if(!has(n,t))break;arms.push([n,t])}
   if(arms.length===4)return arms}return null};
  const nbrs=u=>D.map(([a,b])=>node(u.i+a,u.j+b)).filter(v=>v&&!v.dead);
  const spread=from=>{const s2=new Set([from]),q=[from];while(q.length){const u=q.pop();for(const v of nbrs(u))if(!s2.has(v)&&has(u,v)){s2.add(v);q.push(v)}}return s2};
  for(let pass=0;pass<50;pass++){let fixed=0;
   for(const c of nodes){const arms=pinwheel(c);if(!arms)continue;fixed++;const [n,t]=arms[0];linked.delete(key(n,t));
    const loose=spread(t);if(loose.has(n))continue;let joined=false;
    for(const u of loose){for(const v of nbrs(u))if(!loose.has(v)&&!(u===t&&v===n)&&!crosses(u,v)){linked.add(key(u,v));joined=true;break}if(joined)break}
    if(!joined)linked.add(key(n,t))}
   if(!fixed)break}}
 for(const k of linked){const [p,q]=k.split(':').map(Number),a=nodes[p],b=nodes[q];if(a.open&&b.open)continue;S.gullies.push({a,b,w:72+rr()*44,seed:Math.floor(rr()*1e6)})}
 // ways out: gullies run out of the edge of the slum into open ground, and onto the roads
 const step=365;
 for(const n of nodes){if(n.dead||n.open)continue;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const m=node(n.i+a,n.j+b);if(m&&!m.dead)continue;
  const px=n.x+a*step*1.3,py=n.y+b*step*1.3,toRoad=o.onRoad(px,py,40);if(!(o.inR||inMainland)(px,py)||(!toRoad&&within(px,py)))continue;
  if(pil.some(p=>segDist(p.x,p.y,n.x,n.y,px,py)<140)||o.solid.some(q=>inside(px,py,q,80)))continue;
  if(rr()<(toRoad?.7:.4))S.gullies.push({a:n,b:{x:px,y:py},w:90+rr()*30,seed:Math.floor(rr()*1e6)})}}
 // the back-room gun shop sits at the dead end nearest the bazaar, so that one has to stay (easing below)
 const tally=new Map();for(const g of S.gullies)for(const q of [g.a,g.b])tally.set(q,(tally.get(q)||0)+1);
 const back=S.gullies.flatMap(g=>[[g.a,g.b],[g.b,g.a]]).filter(([q,e])=>tally.get(q)===1&&within(q.x,q.y)&&Math.hypot(q.x-e.x,q.y-e.y)>300).map(([q])=>({q,d:mDist(q.x,q.y)})).filter(e=>e.d>500&&e.d<1800).sort((a,b)=>a.d-b.d)[0];
 // houses: every block between four junctions, cut into 1-4 houses
 const blocks=[...o.keep.map(q=>[q,0]),...o.solid.map(q=>[q,40]),...pil.map(p=>[{x:p.x-75,y:p.y-75,w:150,h:150},20])];
 const fit=h=>{for(let n=0;n<6;n++){const b=blocks.find(([q,m])=>hit(h,q,m));if(!b)break;const [q,m]=b;
   const cutL=q.x-m-h.x,cutR=h.x+h.w-(q.x+q.w+m),cutT=q.y-m-h.y,cutB=h.y+h.h-(q.y+q.h+m),best=Math.max(cutL,cutR,cutT,cutB);if(best<100)return false;
   if(best===cutL)h.w=cutL;else if(best===cutR){h.x=q.x+q.w+m;h.w=cutR}else if(best===cutT)h.h=cutT;else{h.y=q.y+q.h+m;h.h=cutB}}
  if(h.w<100||h.h<100)return false;if(!within(h.x+h.w/2,h.y+h.h/2)||[[h.x,h.y],[h.x+h.w,h.y],[h.x,h.y+h.h],[h.x+h.w,h.y+h.h]].filter(([a,b])=>within(a,b)).length<3)return false;   // packed right out to the edge
  return !o.onRoad(h.x+h.w/2,h.y+h.h/2,Math.max(h.w,h.h)/2+40)&&!blocks.some(([q,m])=>hit(h,q,m))};
 const split=(q,depth)=>{if(depth>1||q.w*q.h<230*230||rr()<(depth?.55:.2))return[q];const k=.35+rr()*.3;
  return q.w>q.h?[...split({x:q.x,y:q.y,w:q.w*k,h:q.h},depth+1),...split({x:q.x+q.w*k,y:q.y,w:q.w*(1-k),h:q.h},depth+1)]:[...split({x:q.x,y:q.y,w:q.w,h:q.h*k},depth+1),...split({x:q.x,y:q.y+q.h*k,w:q.w,h:q.h*(1-k)},depth+1)]};
 for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=node(i,j),b=node(i+1,j),c=node(i,j+1),d=node(i+1,j+1);
  const blk={x:Math.min(a.x,c.x),y:Math.min(a.y,b.y),w:Math.max(b.x,d.x)-Math.min(a.x,c.x),h:Math.max(c.y,d.y)-Math.min(a.y,b.y)};
  for(const p of split(blk,0)){const h={...p,seed:Math.floor(rr()*1e6),two:rr()>.7};if(fit(h)){S.houses.push(h);fillRect(h,1)}}}
 // easier to get about in: main lanes out to the open on every side, fewer dead ends, more room (js/lanes.js)
 easeMaze({name:o.name,nodes,NX,NY,linked,key,gullies:S.gullies,rr:prng(o.seed+1),keep:back?[back.q]:[],crosses,markets:o.market,places:o.places,
  lanes:o.lanes.map(L=>{const via=L.via.map(p=>[...p]),end=(p,q)=>{const l=Math.hypot(p[0]-q[0],p[1]-q[1]),x=p[0]+(p[0]-q[0])/l*620,y=p[1]+(p[1]-q[1])/l*620;return(o.inR||inMainland)(x,y)&&!o.solid.some(r=>inside(x,y,r,100))?[{raw:[[x,y]]}]:[]};
   return{name:L.name,via:[...end(via[0],via[1]),...via,...end(via[via.length-1],via[via.length-2])]}})});
 for(const g of S.gullies)fillCapsule(g.a.x,g.a.y,g.b.x,g.b.y,g.w,0);
 for(const m of o.market)for(let i=1;i<m.length;i++)fillCapsule(m[i-1][0],m[i-1][1],m[i][0],m[i][1],MW,0);
 for(const q of o.keep)fillRect(q,0);for(const q of o.solid)fillRect(q,2);   // (the metro is underground: no pillars to make solid)
 // stalls along the bazaar lanes, never across a gully's mouth; some of them sell things (js/shops.js)
 for(const m of o.market)for(let i=1;i<m.length;i++){const [a,b]=m[i-1],[c,d]=m[i],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux;
  for(const side of [-1,1])for(let t=80+rr()*80;t<len-60;t+=170+rr()*110){if(rr()<.12)continue;
   const off=side*(MW/2-48),cx=a+ux*t+nx*off,cy=b+uy*t+ny*off,s={x:cx,y:cy,ang:Math.atan2(uy,ux),side,seed:Math.floor(rr()*1e6)};
   if(!within(cx,cy)||o.keep.some(q=>inside(cx,cy,q,60))||o.onRoad(cx,cy,120)||pil.some(p=>Math.hypot(p.x-cx,p.y-cy)<220))continue;
   if(S.gullies.some(g=>g.main&&segDist(cx,cy,g.a.x,g.a.y,g.b.x,g.b.y)<g.w/2+110||(!g.a.open||!g.b.open)&&segDist(cx,cy,g.a.x,g.a.y,g.b.x,g.b.y)<g.w/2+90&&mDist((g.a.x+g.b.x)/2,(g.a.y+g.b.y)/2)>MW/2-20))continue;
   S.stalls.push(s);STALLS.push(s);fillCapsule(cx-ux*62,cy-uy*62,cx+ux*62,cy+uy*62,84,2)}}
 // clutter, wires and washing over the gullies, people, cows resting at dead ends
 for(const g of S.gullies){const len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y),n=Math.floor(len/120);
  for(let k=0;k<n;k++)if(rr()<.5&&!(g.main&&k%2)){const q=(k+.5)/n,side=rr()>.5?1:-1,nx=-(g.b.y-g.a.y)/len,ny=(g.b.x-g.a.x)/len,off=side*(g.w/2-14);
   S.bits.push({x:g.a.x+(g.b.x-g.a.x)*q+nx*off,y:g.a.y+(g.b.y-g.a.y)*q+ny*off,kind:Math.floor(rr()*8),ang:Math.atan2(g.b.y-g.a.y,g.b.x-g.a.x),seed:Math.floor(rr()*1e6)})}
  for(let k=0;k<len/160;k++)if(rr()<.55)OVERHEAD.push({g,q:rr(),kind:rr()<.35&&!g.main?'wash':'wire',seed:Math.floor(rr()*1e6),sag:rr()});
  if(rr()<(g.main?.7:.35)&&clear(g.a.x,g.a.y,g.b.x,g.b.y,20))PEOPLE.push({a:g.a,b:g.b,...look()})}
 for(const m of o.market)for(let i=1;i<m.length;i++){const [a,b]=m[i-1],[c,d]=m[i];for(let n=0;n<4;n++){const q=(rr()-.5)*60,len=Math.hypot(c-a,d-b),nx=-(d-b)/len*q,ny=(c-a)/len*q;
  PEOPLE.push({a:{x:a+nx,y:b+ny},b:{x:c+nx,y:d+ny},...look()})}
  const g={a:{x:a,y:b},b:{x:c,y:d},w:MW};for(let q=.05;q<1;q+=.1+rr()*.08)OVERHEAD.push({g,q,kind:rr()<.7?'tarp':'wire',seed:Math.floor(rr()*1e6),sag:rr()})}
 const cnt=new Map(),k2=q=>Math.round(q.x)+','+Math.round(q.y);for(const g of S.gullies)for(const q of [g.a,g.b])cnt.set(k2(q),(cnt.get(k2(q))||0)+1);
 const ends=[];for(const g of S.gullies)for(const [q,e] of [[g.a,g.b],[g.b,g.a]]){if(g.main||cnt.get(k2(q))!==1||!within(q.x,q.y)||mDist(q.x,q.y)<400)continue;
  const len=Math.hypot(q.x-e.x,q.y-e.y)||1,ux=(q.x-e.x)/len,uy=(q.y-e.y)/len;if(len>300&&!worldBlocked(q.x-ux*30,q.y-uy*30,30))ends.push({x:q.x-ux*30,y:q.y-uy*30,ux,uy,turn:Math.atan2(uy,ux),from:mDist(q.x,q.y)})}
 // the back-room gun shop, at a dead end a short walk off the bazaar
 {const e=ends.filter(e=>e.from>500&&e.from<1800).sort((a,b)=>a.from-b.from)[0]||ends[0];if(e){const s={x:e.x,y:e.y,ux:e.ux,uy:e.uy,word:'KATTA',name:o.katta,seed:M.shops.length};
  S.katta=s;M.shops.push(s);M.kattas.push(s);M.blips.push([s,'gun',o.katta,1]);ends.splice(ends.indexOf(e),1)}}
 for(let n=0,c=0;c<6&&n<200;n++){const e=ends[Math.floor(rr()*ends.length)];if(!e||M.cows.some(q=>Math.hypot(q.x-e.x,q.y-e.y)<1500))continue;const cw={x:e.x,y:e.y,turn:e.turn,seed:n+o.seed};M.cows.push(cw);fillCircle(e.x,e.y,40,2);c++}
 return S}
// ---------- people and traffic (after Govandi's, so the cars join the same traffic) ----------
function mainlandPeople(){const r=prng(9393),M=MAIN;if(!M)return;
 const inA=(x,y)=>inMainland(x,y)||inSouth(x,y),ok=(a,b)=>inA(a.x,a.y)&&inA(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18);
 for(const rd of MROADS){if(rd.kind)continue;for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;   // on the pavements
  for(let s=600+r()*900;s<len-1400;s+=1700+r()*1600){const side=r()<.5?1:-1,o=side*(rd.w/2-45),p={a:{x:a+ux*s-uy*o,y:b+uy*s+ux*o},b:{x:a+ux*(s+700+r()*600)-uy*o,y:b+uy*(s+700+r()*600)+ux*o}};if(ok(p.a,p.b))PEOPLE.push({...p,...look()})}}}
 for(const w of M.walkers)if(r()<.55&&ok(w.a,w.b))PEOPLE.push({...w,...look()});
 for(let n=0;n<70;n++){const y=-42000+r()*39000,a=M.juhuX(y),b=M.coastX(y);if(b<-1e8)continue;const x=b+300+r()*Math.max(100,a-b-600),p={a:{x,y},b:{x:x+(r()-.5)*600,y:y+(r()<.5?-1:1)*(500+r()*900)}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:30+r()*30})}
 for(let n=0;n<10;n++){const a=r()*Math.PI*2,q=r()*.6,x=BARFI.x+Math.cos(a)*BARFI.rx*q,y=BARFI.y+Math.sin(a)*BARFI.ry*q,p={a:{x,y},b:{x:x+(r()-.5)*1200,y:y+(r()-.5)*700}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),shirt:['#8a2f22','#6a4c93','#2f5f8f'][n%3],v:30})}
 for(const f of M.fields)if(r()<.12){const h=f.w>f.h,p={a:{x:f.x+(h?60:f.w/2),y:f.y+(h?f.h/2:60)},b:{x:f.x+(h?f.w-60:f.w/2),y:f.y+(h?f.h/2:f.h-60)}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:25+r()*15})}   // farmers working the rows
 for(const T of M.towns){for(const q of [...T.roads,...T.lanes])for(let s=400+r()*600;s<(q.v?q.h:q.w)-900;s+=(T.style==='lux'?2600:T.style==='blr'?160:1500)+r()*(T.style==='blr'?220:1200)){const side=r()<.5,off=q.kerb?(side?(q.v?q.w:q.h)-q.kerb/2:q.kerb/2):(q.v?q.w:q.h)/2;
   const p=q.v?{a:{x:q.x+off,y:q.y+s},b:{x:q.x+off,y:q.y+s+700+r()*500}}:{a:{x:q.x+s,y:q.y+off},b:{x:q.x+s+700+r()*500,y:q.y+off}};if(ok(p.a,p.b))PEOPLE.push({...p,...look()})}}
 for(const T of M.towns){if(T.style!=='blr')continue;   // Little Bengaluru is crowded everywhere: the chawl lanes, the society compounds, round the station and the mall
  for(const c of T.chawls)if(r()<.8){const y=c.face==='up'?c.y-75:c.y+c.h+75,p={a:{x:c.x+60,y},b:{x:c.x+c.w-60,y}};if(ok(p.a,p.b))PEOPLE.push({...p,...look()})}
  for(const p0 of T.plots){const w=p0.wings[0],y=p0.face==='up'?w.y-110:w.y+w.h+110;for(let k=0;k<2;k++){const p={a:{x:w.x+r()*w.w*.3,y:y+(k?30:-30)},b:{x:w.x+w.w*(.7+r()*.3),y:y+(k?30:-30)}};if(ok(p.a,p.b))PEOPLE.push({...p,...look()})}}
  for(const b of T.blds)if(b.front==='n'||b.front==='s'){const y=b.front==='n'?b.y-60:b.y+b.h+60,p={a:{x:b.x,y},b:{x:b.x+b.w,y}};if(r()<.6&&ok(p.a,p.b))PEOPLE.push({...p,...look(),v:30+r()*20})}
  for(const q of [...M.stations.filter(s=>inPoly(T.poly,s.out.x,s.out.y)).map(s=>s.out),...M.malls.filter(m=>inPoly(T.poly,m.x,m.y)).map(m=>({x:m.x+m.w/2,y:m.y+m.h+90}))])
   for(let n=0;n<16;n++){const a={x:q.x+(r()-.5)*900,y:q.y+(r()-.5)*260},p={a,b:{x:a.x+(r()-.5)*700,y:a.y+(r()-.5)*120}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:30+r()*25})}}
 for(const m of M.malls)for(let n=0;n<6;n++){const x=m.x+200+r()*(m.w-400),y=m.front==='s'?m.y+m.h+120+r()*200:m.y-120-r()*200,p={a:{x,y},b:{x:x+(r()-.5)*900,y}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:35})}
}
// ---------- painting (G is the tile canvas, in world coordinates) ----------
function drawMainChunk(ch){const M=MAIN;G.save();polyPath(M.edge);G.clip();
 gr(ch.x,ch.y,ch.w,ch.h,'#7a705f');
 for(let i=0;i<360;i++){const s=ch.x*7+ch.y*3+i*1.3;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,10+rnd(s+.6)*30,6+rnd(s+.2)*8,i%3?'rgba(40,34,26,.16)':'rgba(170,160,130,.16)')}
 for(const g of M.grounds){if(!hit(ch,g.box))continue;G.save();polyPath(g.poly);G.clip();gr(ch.x,ch.y,ch.w,ch.h,g.col);
  if(g.kind==='sand'){for(let i=0;i<260;i++){const s=ch.x+ch.y*5+i*2.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,14+rnd(s+.7)*30,6+rnd(s+.1)*8,rnd(s+.9)*3,i%2?'rgba(160,130,80,.25)':'rgba(255,245,215,.3)')}}
  else if(g.kind==='lawn'||g.kind==='grass'){for(let i=0;i<300;i++){const s=ch.x*3+ch.y+i*1.9;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6,14+rnd(s+.2)*12,i%2?'rgba(40,70,25,.25)':'rgba(150,190,90,.22)')}}
  else if(g.kind==='rock'){for(let i=0;i<70;i++){const s=ch.x+ch.y*3+i*3.3;ge(ch.x+140+rnd(s)*(ch.w-280),ch.y+80+rnd(s+.4)*(ch.h-160),40+rnd(s+.7)*90,20+rnd(s+.1)*40,rnd(s+.9)*3,i%2?'rgba(40,38,35,.3)':'rgba(150,145,138,.25)')}
   for(let i=0;i<(ch.y<-50000?14:5);i++){const s=ch.x*5+ch.y+i*2.7;ge(ch.x+620+rnd(s)*(ch.w-1240),ch.y+620+rnd(s+.4)*(ch.h-1240),220+rnd(s+.7)*380,120+rnd(s+.1)*200,rnd(s+.9)*3,'rgba(235,240,245,.28)')}}
  else if(g.kind==='snow'){for(let i=0;i<160;i++){const s=ch.x+ch.y*7+i*1.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,30+rnd(s+.7)*60,10+rnd(s+.1)*16,0,i%2?'rgba(170,190,205,.3)':'rgba(255,255,255,.7)')}}
  else if(g.kind==='dirt'){for(let i=0;i<300;i++){const s=ch.x*9+ch.y+i*1.7;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6+rnd(s+.6)*12,4,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8'][i%5])}}
  else if(g.kind==='yard'){for(let x=Math.floor(ch.x/400)*400;x<ch.x+ch.w;x+=400)gr(x,ch.y,4,ch.h,'rgba(0,0,0,.12)');for(let y=Math.floor(ch.y/400)*400;y<ch.y+ch.h;y+=400)gr(ch.x,y,ch.w,4,'rgba(0,0,0,.12)');
   for(let i=0;i<40;i++){const s=ch.x+ch.y+i*4.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,40+rnd(s+.7)*70,20+rnd(s+.1)*30,0,'rgba(25,22,20,.3)')}}   // oil stains
  G.restore()}
 G.lineJoin='round';gl(M.coast,'#bba878',620);gl(M.coast,'#9c8c62',180);   // the shore: a band of sand and mud
 G.restore()}
function drawMRoad(rd,k,part){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k];
 if(rd.kind==='path'){const snow=b<-35000||d<-35000;if(part===0)gl([[a,b],[c,d]],snow?'#d9dfe2':'#6f6250',rd.w+70,'round');else if(part===1){gl([[a,b],[c,d]],snow?'#9c8f7a':'#8c7a5c',rd.w,'round');
  const len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=37)for(const o of [-.25,.25]){const q=s/len;gr(a+(c-a)*q-(d-b)/len*rd.w*o-6,b+(d-b)*q+(c-a)/len*rd.w*o-6,12,12,'rgba(40,32,22,.2)')}}return}
 const R=rd.net,cw=rd.w-150,len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux;
 if(part===0){gl([[a,b],[c,d]],'#857f72',rd.w,'round');gl([[a,b],[c,d]],'#a8a191',rd.w-26,'round');G.setLineDash([4,44]);gl([[a,b],[c,d]],'rgba(0,0,0,.13)',rd.w-34);G.setLineDash([]);   // paved footpaths
  for(const o of [-cw/2-11,cw/2+11])rnKerb([a+nx*o-ux*12,b+ny*o-uy*12],[c+nx*o+ux*12,d+ny*o+uy*12],'main');return}   // and the kerb, under any road that crosses
 if(part===1){gl([[a,b],[c,d]],RN_TAR.main,cw,'round');rnTar([a,b],[c,d],R,a*3+b);
return}
 let s0=0;for(let i=1;i<k;i++)s0+=Math.hypot(rd.pts[i][0]-rd.pts[i-1][0],rd.pts[i][1]-rd.pts[i-1][1]);
 rnMarkings(R,s0,s0+len);
 if(len>5000&&k===1){G.save();G.translate(a+(c-a)*.25,b+(d-b)*.25);let ang=Math.atan2(d-b,c-a);if(ang>Math.PI/2||ang<-Math.PI/2)ang+=Math.PI;G.rotate(ang);gt(rd.name,0,-rd.w/4+30,80,'rgba(240,235,220,.22)');G.restore()}}
const MROOFS=['#8e8a80','#a7a395','#6e675f','#9a8a6a','#7d8a8f','#b5ae9e','#8a7f70'];
function drawMBld(b){const s=b.seed;gr(b.x+30+b.floors*12,b.y+30+b.floors*12,b.w,b.h,'rgba(0,0,0,.32)');
 if(b.kind==='tile'){gr(b.x,b.y,b.w,b.h,['#9a5a3e','#8a4a34','#a8643f'][s%3]);const h=b.w>b.h;
  for(let k=0;k<(h?b.h:b.w);k+=26)h?gr(b.x,b.y+k,b.w,5,'rgba(0,0,0,.14)'):gr(b.x+k,b.y,5,b.h,'rgba(0,0,0,.14)');
  h?gr(b.x,b.y+b.h/2-10,b.w,20,'#6e3a26'):gr(b.x+b.w/2-10,b.y,20,b.h,'#6e3a26');return}
 gr(b.x,b.y,b.w,b.h,'#5f5a52');gr(b.x+16,b.y+16,b.w-32,b.h-32,MROOFS[s%MROOFS.length]);   // a parapet round a flat roof
 for(let i=0;i<b.w*b.h/60000;i++)gr(b.x+30+rnd(s+i)*(b.w-90),b.y+30+rnd(s+i+.5)*(b.h-70),rnd(s+i+.2)<.5?40:60,30,'rgba(0,0,0,.18)');   // stains, junk
 gd(b.x+b.w-80,b.y+80,46,'#22252a');gd(b.x+b.w-80,b.y+80,30,'#33373d');   // the black water tank
 if(rnd(s+3)<.5){gr(b.x+40,b.y+b.h-150,160,110,'#8f8a82');gr(b.x+40,b.y+b.h-150,160,16,'#b0aaa0')}   // the stair hut
 if(rnd(s+4)<.35){gp([[b.x+60,b.y+60],[b.x+b.w*.55,b.y+90],[b.x+b.w*.5,b.y+b.h*.45],[b.x+80,b.y+b.h*.4]],['#2f5f8f','#a8402f','#3a6a4a'][s%3])}   // a tarp
 if(rnd(s+5)<.3)for(let k=0;k<3;k++)gr(b.x+b.w*.3+k*70,b.y+b.h-90,56,40,'#4a6a8a');   // solar panels
 if(rnd(s+6)<.3){const fy=rnd(s+7)<.5?b.y:b.y+b.h-24;gr(b.x+20,fy,b.w-40,24,FACADES[s%FACADES.length]);for(let k=b.x+50;k<b.x+b.w-60;k+=110)gr(k,fy+6,50,12,'#5a6a72')}}   // a painted front
function drawMPark(p){gr(p.x,p.y,p.w,p.h,'#5f7f42');for(let i=0;i<p.w*p.h/12000;i++){const s=p.x+p.y+i;gr(p.x+rnd(s)*p.w,p.y+rnd(s+.4)*p.h,6,14,'rgba(150,190,90,.25)')}
 G.strokeStyle='#c2b48a';G.lineWidth=90;G.beginPath();G.moveTo(p.x,p.y+p.h/2);G.quadraticCurveTo(p.x+p.w/2,p.y+p.h*.2,p.x+p.w,p.y+p.h/2);G.stroke();
 G.strokeStyle='#4a5a3a';G.lineWidth=20;G.strokeRect(p.x,p.y,p.w,p.h)}
// fields, farmhouses and the scrub between them
const CROPS={wheat:{base:'#c2a24c',row:'rgba(120,90,30,.35)',step:46,rw:14},paddy:{base:'#6e9a42',row:'rgba(60,110,140,.35)',step:60,rw:10},cane:{base:'#4f7a34',row:'rgba(20,45,15,.45)',step:34,rw:16},
 plough:{base:'#7a5a3e',row:'rgba(50,35,22,.45)',step:40,rw:16},fallow:{base:'#9a8a5e',row:'rgba(0,0,0,0)',step:200,rw:0},mustard:{base:'#cdb932',row:'rgba(110,130,40,.4)',step:44,rw:12},veg:{base:'#5f8a46',row:'rgba(90,60,35,.5)',step:70,rw:22}};
function drawCropField(f){const c=CROPS[f.crop],k=f.seed;gr(f.x-22,f.y-22,f.w+44,f.h+44,'#8f7a52');gr(f.x,f.y,f.w,f.h,c.base);   // the bund round it, then the crop
 if(c.rw)for(let o=c.step/2;o<(f.v?f.w:f.h);o+=c.step)f.v?gr(f.x+o,f.y+10,c.rw,f.h-20,c.row):gr(f.x+10,f.y+o,f.w-20,c.rw,c.row);
 const n=f.w*f.h/9000;
 if(f.crop==='paddy')for(let i=0;i<n;i++)ge(f.x+rnd(k+i)*f.w,f.y+rnd(k+i+.5)*f.h,30+rnd(k+i+.2)*50,8,f.v?Math.PI/2:0,'rgba(170,210,230,.25)');   // water between the rows
 else if(f.crop==='mustard')for(let i=0;i<n*2;i++)gd(f.x+rnd(k+i)*f.w,f.y+rnd(k+i+.5)*f.h,8+rnd(k+i+.3)*8,'rgba(250,230,80,.6)');
 else if(f.crop==='cane')for(let i=0;i<n;i++)gd(f.x+20+rnd(k+i)*(f.w-40),f.y+20+rnd(k+i+.5)*(f.h-40),14+rnd(k+i+.3)*14,'rgba(40,70,25,.5)');
 else if(f.crop==='fallow')for(let i=0;i<n;i++)gr(f.x+rnd(k+i)*f.w,f.y+rnd(k+i+.5)*f.h,6,14+rnd(k+i+.2)*10,i%2?'rgba(110,100,60,.5)':'rgba(170,160,110,.4)');
 else if(f.crop==='wheat')for(let i=0;i<n;i++)gr(f.x+rnd(k+i)*f.w,f.y+rnd(k+i+.5)*f.h,8,6,'rgba(235,215,140,.4)');
 else if(f.crop==='veg')for(let o=c.step/2;o<(f.v?f.w:f.h);o+=c.step)for(let s2=40;s2<(f.v?f.h:f.w)-40;s2+=64)f.v?gd(f.x+o+c.rw/2+18,f.y+s2,14,'#3f6f2f'):gd(f.x+s2,f.y+o+c.rw/2+18,14,'#3f6f2f');
 G.strokeStyle='rgba(60,45,25,.35)';G.lineWidth=8;G.strokeRect(f.x,f.y,f.w,f.h)}
function drawFarmhouse(h){const k=h.seed,y=h.yard;gr(y.x,y.y,y.w,y.h,'#8a7656');speck(y,60,['rgba(60,45,25,.3)','rgba(200,180,140,.25)'],k);   // the beaten-earth yard
 G.strokeStyle='#6a5a3a';G.lineWidth=14;G.setLineDash([30,24]);G.strokeRect(y.x,y.y,y.w,y.h);G.setLineDash([]);   // a thorn fence
 gr(h.x+40,h.y+44,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,['#9a5a3e','#8a4a34','#a8643f'][k%3]);for(let yy=h.y+14;yy<h.y+h.h;yy+=26)gr(h.x,yy,h.w,5,'rgba(0,0,0,.14)');gr(h.x,h.y+h.h/2-10,h.w,20,'#6e3a26');   // clay tiles
 const hs=h.hay;gd(hs.x+20,hs.y+24,hs.r,'rgba(0,0,0,.25)');gd(hs.x,hs.y,hs.r,'#c9a94e');gd(hs.x,hs.y,hs.r*.62,'#d8bb62');gd(hs.x,hs.y,hs.r*.25,'#b8963e');   // haystack
 const w=h.well;gd(w.x,w.y,70,'#8a8278');gd(w.x,w.y,48,'#2a3a40');gl([[w.x-70,w.y],[w.x+70,w.y]],'#5a4a3a',10);   // the well
 gr(y.x+60,y.y+40,160,60,'#5a4a3a');for(let i=0;i<4;i++)gd(y.x+80+i*40,y.y+70,10,'#3a6a8a')}   // a cot and water pots
function drawScrub(b){const k=b.seed;for(let i=0;i<b.w*b.h/60000;i++){const x=b.x+rnd(k+i)*b.w,y=b.y+rnd(k+i+.5)*b.h;ge(x,y,60+rnd(k+i+.2)*120,30+rnd(k+i+.3)*60,rnd(k+i)*3,i%3?'rgba(140,125,80,.35)':'rgba(90,100,55,.35)')}   // dry grass
 for(let i=0;i<b.w*b.h/250000;i++){const x=b.x+60+rnd(k+i*3)*(b.w-120),y=b.y+60+rnd(k+i*3+.5)*(b.h-120);gd(x+10,y+12,40,'rgba(0,0,0,.2)');gd(x,y,38,'#5a6a3a');gd(x-10,y-10,20,'#6e8048')}   // bushes
 for(let i=0;i<b.w*b.h/400000;i++){const x=b.x+rnd(k+i*7)*b.w,y=b.y+rnd(k+i*7+.5)*b.h;ge(x,y,30,20,0,'#8a8478');ge(x-6,y-6,14,9,0,'#a8a296')}}   // rocks
function drawPeak(p){G.save();G.translate(p.x,p.y);const n=p.pts.length;
 gp(p.pts.map(([a,b])=>[a*1.06+60,b*1.06+80]),'rgba(0,0,0,.25)');
 for(let i=0;i<n;i++){const a=p.pts[i],b=p.pts[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,lit=(-mx-my)/(Math.hypot(mx,my)*1.414||1);   // light from the north-west
  const v=Math.round(110+lit*45);gp([[0,0],a,b],`rgb(${v},${v-4},${v-10})`);
  gp([[0,0],[a[0]*p.snow,a[1]*p.snow],[b[0]*p.snow,b[1]*p.snow]],`rgb(${Math.round(232+lit*20)},${Math.round(238+lit*16)},${Math.round(244+lit*10)})`)}
 G.strokeStyle='rgba(40,38,35,.35)';G.lineWidth=8;for(const a of p.pts){G.beginPath();G.moveTo(0,0);G.lineTo(a[0],a[1]);G.stroke()}   // ridges
 G.restore()}
function drawPine(t){gd(t.x+24,t.y+30,t.r,'rgba(0,0,0,.25)');for(let k=0;k<3;k++)gd(t.x,t.y,t.r*(1-k*.28),['#2f4f34','#3a5f3c','#4a7048'][k]);gd(t.x-t.r*.2,t.y-t.r*.2,t.r*.2,'rgba(235,240,245,.7)')}
function drawPalm(p){const k=p.seed;gd(p.x+30,p.y+40,p.r*.8,'rgba(0,0,0,.22)');
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+rnd(k)*.8,ex=p.x+Math.cos(a)*p.r,ey=p.y+Math.sin(a)*p.r;G.strokeStyle=i%2?'#3f7a3a':'#4f8f44';G.lineWidth=34;G.lineCap='round';G.beginPath();G.moveTo(p.x,p.y);G.quadraticCurveTo(p.x+Math.cos(a+.3)*p.r*.6,p.y+Math.sin(a+.3)*p.r*.6,ex,ey);G.stroke()}
 gd(p.x,p.y,22,'#7a5a3a')}
function drawSnowHut(h){const k=h.seed;gr(h.x+30,h.y+36,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x-22,h.y-22,h.w+44,h.h+44,['#6a3a26','#7a4a2a','#5a3a2a'][k%3]);   // wooden eaves
 gr(h.x,h.y,h.w,h.h/2,'#f6f9fb');gr(h.x,h.y+h.h/2,h.w,h.h/2,'#cfd9e0');gr(h.x,h.y+h.h/2-8,h.w,16,'#9aa8b2');   // snow on a gable roof, the far side in shade
 for(let i=0;i<6;i++)ge(h.x+rnd(k+i)*h.w,h.y+h.h-10,30+rnd(k+i+.3)*40,12,0,'rgba(255,255,255,.8)');   // drifts along the eaves
 gr(h.x+h.w*.72,h.y+h.h*.18,56,56,'#4a4038');gd(h.x+h.w*.72+28,h.y+h.h*.18+28,14,'#2a2420');gd(h.x+h.w*.72+40,h.y+h.h*.18-30,26,'rgba(220,220,220,.5)')}   // the stovepipe, smoking
function drawGompa(){const g=MAIN.gompa;gr(g.x+30,g.y+30,g.w,g.h,'rgba(0,0,0,.3)');gr(g.x-40,g.y-40,g.w+80,g.h+80,'#b5322a');gr(g.x,g.y,g.w,g.h,'#d9a62c');
 gr(g.x+g.w/2-120,g.y+g.h/2-120,240,240,'#e8c24a');gd(g.x+g.w/2,g.y+g.h/2,70,'#f4d77a');gr(g.x+g.w/2-60,g.y+g.h,120,90,'#7a3a2a')}
function drawFlags(){const cols=['#2f6fd0','#f2f2e6','#c0392b','#3a9d44','#e8c21c'];for(const [a,b] of MAIN.flags){gl([a,b],'rgba(60,50,40,.7)',4);const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(let s=60,i=0;s<len-40;s+=90,i++){const q=s/len,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;gp([[x-24,y],[x+24,y],[x,y+40]],cols[i%5])}}
 const p=MAIN.pond;ge(p.x,p.y,p.rx,p.ry,0,'#a9c4d4');ge(p.x-80,p.y-40,p.rx*.6,p.ry*.4,0,'rgba(255,255,255,.4)')}
function drawBeachStall(s){const k=s.seed;gr(s.x+16,s.y+16,s.w,s.h,'rgba(0,0,0,.3)');gr(s.x,s.y,s.w,s.h,'#7a5a3a');
 const cols=[['#c0392b','#f2f2e6'],['#2f6f8f','#f2f2e6'],['#d4b106','#c0392b'],['#3a7d44','#f2d58a']][k%4];
 for(let i=0;i<6;i++)gr(s.x-20+i*(s.w+40)/6,s.y-30,(s.w+40)/6,s.h*.62,cols[i%2]);   // the striped awning
 gr(s.x,s.y+s.h*.62-30,s.w,s.h*.38+30,'#e8dcc0');gd(s.x+s.w*.3,s.y+s.h*.8,20,'#3a3530');gd(s.x+s.w*.6,s.y+s.h*.8,16,'#c58a2a');
 gt(s.word,s.x+s.w/2,s.y-44,38,'#fff4d6')}
function drawUmbrella(u){gd(u.x+40,u.y+50,120,'rgba(0,0,0,.2)');for(let i=0;i<8;i++){const a=i/8*Math.PI*2;G.fillStyle=i%2?u.col:'#f2f2e6';G.beginPath();G.moveTo(u.x,u.y);G.arc(u.x,u.y,120,a,a+Math.PI/4);G.fill()}gd(u.x,u.y,12,'#5a4a3a');
 gr(u.x+140,u.y-40,70,140,['#e86a8a','#2f6f8f','#f2d58a'][u.seed%3])}   // a towel
function drawBoat(b){G.save();G.translate(b.x,b.y);G.rotate(b.ang);const l=b.l,k=b.seed;ge(20,30,l/2,90,0,'rgba(0,0,0,.25)');
 G.beginPath();G.moveTo(l/2,0);G.quadraticCurveTo(l*.2,-100,-l/2+30,-80);G.lineTo(-l/2,0);G.lineTo(-l/2+30,80);G.quadraticCurveTo(l*.2,100,l/2,0);G.fillStyle=['#2f6f8f','#c0392b','#3a7d44','#d4b106'][k%4];G.fill();
 G.beginPath();G.moveTo(l/2-40,0);G.quadraticCurveTo(l*.2,-70,-l/2+50,-56);G.lineTo(-l/2+40,0);G.lineTo(-l/2+50,56);G.quadraticCurveTo(l*.2,70,l/2-40,0);G.fillStyle='#8a6a46';G.fill();
 for(let s=-l/2+100;s<l/2-80;s+=90)gr(s,-60,14,120,'#6a4a2e');gr(-60,-20,180,40,'#d8cfa8');G.restore()}
function drawLifeguard(){const t=MAIN.tower;gr(t.x-80,t.y-80,180,180,'rgba(0,0,0,.25)');gr(t.x-90,t.y-90,180,180,'#c0392b');gr(t.x-70,t.y-70,140,140,'#f2f2e6');gt('+',t.x,t.y+30,90,'#c0392b')}
// ---------- the towns ----------
function drawTownGround(T){const A=TILE_AT;G.save();polyPath(T.poly);G.clip();
 if(T.style==='lux'){gr(A.x,A.y,TSZ,TSZ,'#6b8c4a');for(let x=Math.floor(A.x/300)*300;x<A.x+TSZ;x+=600)gr(x,A.y,300,TSZ,'rgba(255,255,255,.035)');   // mown lawn between everything
  for(let i=0;i<40;i++){const s=A.x*3+A.y+i*1.7;gr(A.x+rnd(s)*TSZ,A.y+rnd(s+.4)*TSZ,6,14,i%2?'rgba(40,70,25,.25)':'rgba(150,190,90,.22)')}}
 else if(T.style==='blr'){gr(A.x,A.y,TSZ,TSZ,'#625c52');for(let i=0;i<90;i++){const s=A.x*7+A.y*3+i*1.3;gr(A.x+rnd(s)*TSZ,A.y+rnd(s+.4)*TSZ,6+rnd(s+.8)*14,4,i%4?'rgba(0,0,0,.14)':['#c0392b','#2f6f8f','#e8e2d8','#d4b106'][(i>>2)%4])}}   // dust and litter
 else{gr(A.x,A.y,TSZ,TSZ,'#5e594f');for(let i=0;i<60;i++){const s=A.x*7+A.y*3+i*1.3;gr(A.x+rnd(s)*TSZ,A.y+rnd(s+.4)*TSZ,6+rnd(s+.8)*14,4,i%3?'rgba(0,0,0,.12)':'rgba(255,255,255,.05)')}
  if(rnd(A.x*.13+A.y*.07)<.25)ge(A.x+rnd(A.x+1)*TSZ,A.y+rnd(A.y+2)*TSZ,40+rnd(A.x)*60,24+rnd(A.y)*20,0,'rgba(30,28,24,.35)')}
 G.restore()}
function drawTownLanes(T){T={...T,lanes:tileSel(T.lanes,60)};G.save();polyPath(T.poly);G.clip();
 for(const l of T.lanes){gr(l.x,l.y,l.w,l.h,'#86817a');const v=l.v;
  if(v){gr(l.x,l.y,14,l.h,'#3f3b34');gr(l.x+l.w-14,l.y,14,l.h,'#3f3b34');for(let y=l.y;y<l.y+l.h;y+=300)gr(l.x+14,y,l.w-28,4,'rgba(0,0,0,.12)')}
  else{gr(l.x,l.y,l.w,14,'#3f3b34');gr(l.x,l.y+l.h-14,l.w,14,'#3f3b34');for(let x=l.x;x<l.x+l.w;x+=300)gr(x,l.y+14,4,l.h-28,'rgba(0,0,0,.12)')}}
 G.restore()}
function drawTownRoads(T){T={...T,roads:tileSel(T.roads,400),junctions:tileSel(T.junctions,2600),lanes:tileSel(T.lanes,400)};G.save();polyPath(T.poly);G.clip();const lux=T.style==='lux',blr=T.style==='blr';   // a town's roads all at once, so junctions are proper junctions
 const fp=lux?'#b3ab9a':blr?'#837c70':'#7d766a',tar=RN_TAR[T.style]||RN_TAR.mid;
 for(const q of T.roads){gr(q.x,q.y,q.w,q.h,tar);if(q.net)rnTar(q.net.pts[0],q.net.pts[1],q.net,q.x+q.y)}
 for(const q of T.roads)if(q.kerb)rnFoot(q,fp,T.style);
 for(const j of T.junctions){const kv=j.vr.kerb,kh=j.hr.kerb;gr(j.x,j.y,j.w,j.h,tar);
  if(!j.west)gr(j.x,j.y,kv,j.h,fp);if(!j.east)gr(j.x+j.w-kv,j.y,kv,j.h,fp);if(!j.north)gr(j.x,j.y,j.w,kh,fp);if(!j.south)gr(j.x,j.y+j.h-kh,j.w,kh,fp);
  for(const [cx,cy] of [[j.x,j.y],[j.x+j.w-kv,j.y],[j.x,j.y+j.h-kh],[j.x+j.w-kv,j.y+j.h-kh]])gr(cx,cy,kv,kh,fp);
}
 const nearJ=(rc,m)=>T.junctions.some(j=>hit(rc,j,m));
 for(const q of T.roads){const k=q.kerb,cw=(q.v?q.w:q.h)-k*2;
  if(q.median){const m=q.v?{x:q.x+q.w/2-q.median/2,y:q.y,w:q.median,h:q.h}:{x:q.x,y:q.y+q.h/2-q.median/2,w:q.w,h:q.median};
   for(let t=0;t<(q.v?q.h:q.w);t+=100){const seg=q.v?{...m,y:q.y+t,h:100}:{...m,x:q.x+t,w:100};if(!nearJ(seg,260)){gr(seg.x,seg.y,seg.w,seg.h,lux?'#c8c0ac':'#8a8170');if(lux)gr(seg.x+12,seg.y+12,seg.w-24,seg.h-24,'#5f8a46')}}}
  if(q.net)rnMarkings(q.net,0,q.net.len);
  for(let t=2000;t<(q.v?q.h:q.w);t+=4500){const cx=q.v?q.x+q.w/2:q.x+t,cy=q.v?q.y+t:q.y+q.h/2;if(nearJ({x:cx-1200,y:cy-1200,w:2400,h:2400},0)||!inPoly(T.poly,cx,cy))continue;
   G.save();G.translate(cx,cy);if(q.v)G.rotate(-Math.PI/2);gt(q.name,0,q.light?20:30,q.light?54:80,'rgba(240,235,220,.22)');G.restore()}}
 for(const l of T.lanes)for(const q of T.roads){const k=q.kerb;if(!k)continue;   // dropped kerbs where each lane meets a road
  if(q.v&&!l.v&&l.y>q.y&&l.y+l.h<q.y+q.h){if(l.x<q.x&&l.x+l.w>q.x)gr(q.x,l.y,k,l.h,'#6e675c');if(l.x<q.x+q.w&&l.x+l.w>q.x+q.w)gr(q.x+q.w-k,l.y,k,l.h,'#6e675c')}
  if(!q.v&&l.v&&l.x>q.x&&l.x+l.w<q.x+q.w){if(l.y<q.y&&l.y+l.h>q.y)gr(l.x,q.y,l.w,k,'#6e675c');if(l.y<q.y+q.h&&l.y+l.h>q.y+q.h)gr(l.x,q.y+q.h-k,l.w,k,'#6e675c')}}
 if(blr)for(const q of T.roads){const len=q.v?q.h:q.w,cw=(q.v?q.w:q.h)-q.kerb*2;   // potholes, half of them full of water, and rubbish heaped on the footpaths
  for(let n=0;n<len/450;n++){const s=q.x*.7+q.y*1.3+n*7.7,t=rnd(s)*len,o=q.kerb+50+rnd(s+.5)*(cw-100),x=q.v?q.x+o:q.x+t,y=q.v?q.y+t:q.y+o;if(nearJ({x:x-80,y:y-80,w:160,h:160},0))continue;
   const r1=30+rnd(s+.2)*70;ge(x,y,r1,r1*.7,rnd(s+.3)*3,'#26231f');if(rnd(s+.4)<.5)ge(x-6,y-6,r1*.72,r1*.46,rnd(s+.3)*3,'rgba(120,140,150,.55)')}
  for(let n=0;n<len/800;n++){const s=q.x*1.3+q.y*.7+n*5.3,t=rnd(s)*len,o=rnd(s+.1)<.5?q.kerb*.5:(q.v?q.w:q.h)-q.kerb*.5,x=q.v?q.x+o:q.x+t,y=q.v?q.y+t:q.y+o;if(nearJ({x:x-100,y:y-100,w:200,h:200},0))continue;
   ge(x,y,q.v?36:70,q.v?70:36,0,'#4a4236');for(let i=0;i<8;i++)gd(x+(rnd(s+i)-.5)*(q.v?60:120),y+(rnd(s+i+.5)-.5)*(q.v?120:60),10,['#e8e2d8','#2f6f8f','#c0392b','#1a1a1a'][i%4])}
  for(let n=0;n<len/2200;n++){const s=q.x*2.7+q.y*.9+n*6.1,t=rnd(s)*len,side=rnd(s+.1)<.5,o=side?q.kerb*.5:(q.v?q.w:q.h)-q.kerb*.5,x=q.v?q.x+o:q.x+t,y=q.v?q.y+t:q.y+o;if(nearJ({x:x-150,y:y-150,w:300,h:300},0))continue;   // a pushcart
   G.save();G.translate(x,y);if(q.v)G.rotate(Math.PI/2);gr(-110,-50,220,100,'#7a5a3a');for(let i=0;i<6;i++)gd(-80+i*32,-10+(i%2)*24,16,['#e8861c','#3a9d44','#d4b106','#c0392b'][i%4]);gr(-130,-60,260,20,['#c0392b','#2f6f8f','#3a7d44'][n%3]);G.restore()}
  for(let n=0;n<len/1500;n++){const s=q.x*1.9+q.y*3.3+n*2.3,t=rnd(s)*len,y0=q.v?q.y+t:q.y,x0=q.v?q.x:q.x+t;if(nearJ({x:x0-50,y:y0-50,w:100,h:100},0))continue;G.strokeStyle='rgba(20,18,16,.55)';G.lineWidth=3;   // tangled cables strung across the road
   for(let i=0;i<3;i++){const d=(rnd(s+i)-.5)*120,sag=40+rnd(s+i+.5)*90;G.beginPath();if(q.v){G.moveTo(x0,y0+d);G.quadraticCurveTo(x0+q.w/2,y0+d+sag,x0+q.w,y0+d+(rnd(s+i+.3)-.5)*80)}else{G.moveTo(x0+d,y0);G.quadraticCurveTo(x0+d+sag,y0+q.h/2,x0+d+(rnd(s+i+.3)-.5)*80,y0+q.h)}G.stroke()}}}
 for(const L of T.lights){gd(L.x,L.y,14,'#2b2a27');const ax=L.v?(L.side?-70:70):0,ay=L.v?0:(L.side?-70:70);gl([[L.x,L.y],[L.x+ax,L.y+ay]],'#2b2a27',8);gd(L.x+ax,L.y+ay,16,lux?'#f4ecc8':'#e8e0b0')}
 G.restore();rnDrawNodes(T.key)}
function drawBlrBld(b){const s=b.seed;gr(b.x+20+b.floors*10,b.y+20+b.floors*10,b.w,b.h,'rgba(0,0,0,.34)');   // a crammed concrete building: flat roof, tanks, washing, a loud signboard
 gr(b.x,b.y,b.w,b.h,'#56524b');gr(b.x+12,b.y+12,b.w-24,b.h-24,['#8e8a80','#a29d8f','#7d776d','#9a8f7a','#b0a998','#8f8577'][s%6]);
 for(let i=0;i<b.w*b.h/40000;i++)gr(b.x+20+rnd(s+i)*(b.w-70),b.y+20+rnd(s+i+.5)*(b.h-60),30+rnd(s+i+.2)*30,24,'rgba(0,0,0,.16)');
 const blue=rnd(s+1)<.5,tx=b.x+b.w-60,ty=b.y+(b.front==='n'?b.h-60:60);gd(tx,ty,36,blue?'#2a6fb0':'#22252a');gd(tx,ty,24,blue?'#3a86c8':'#33373d');   // the water tank
 if(rnd(s+2)<.4&&b.w>300){for(let k=0;k<3;k++)gl([[b.x+30,b.y+b.h*.3+k*40],[b.x+b.w-100,b.y+b.h*.3+k*40]],'rgba(240,240,230,.5)',3);for(let k=0;k<5;k++)gr(b.x+40+rnd(s+k)*(b.w-160),b.y+b.h*.3-14+Math.floor(rnd(s+k+.3)*3)*40,30,26,['#c0392b','#2f6f8f','#e8d6a8','#6a4c93'][k%4])}   // washing
 if(rnd(s+3)<.3)gr(b.x+30,b.y+b.h*.55,Math.min(160,b.w-60),100,'#8f8a82');if(rnd(s+4)<.25)for(let k=0;k<2;k++)gr(b.x+b.w*.2+k*80,b.y+b.h*.6,64,48,'#3f5a78');
 if(rnd(s+5)<.35){gd(b.x+b.w*.45,b.y+b.h*.45,22,'#e8e8e0');gd(b.x+b.w*.45,b.y+b.h*.45,8,'#888')}   // a dish
 if(b.front&&b.text){const c=b.col,v=b.front==='w'||b.front==='e',d=58;
  const q=b.front==='n'?{x:b.x+6,y:b.y-6,w:b.w-12,h:d}:b.front==='s'?{x:b.x+6,y:b.y+b.h-d+6,w:b.w-12,h:d}:b.front==='w'?{x:b.x-6,y:b.y+6,w:d,h:b.h-12}:{x:b.x+b.w-d+6,y:b.y+6,w:d,h:b.h-12};
  gr(q.x,q.y,q.w,q.h,c[0]);gr(q.x,q.y,q.w,6,'rgba(0,0,0,.25)');G.save();G.translate(q.x+q.w/2,q.y+q.h/2);if(v)G.rotate(-Math.PI/2);gt(b.text,0,12,32,c[1],'center',(v?q.h:q.w)-14);G.restore()}}
function drawTechPark(p){const {x:a,y:b,w,h}=p,up=p.face==='up',wall=30;
 gr(a,b,w,h,'#c9c4b8');for(let x=a;x<a+w;x+=120)gr(x,b,2,h,'rgba(0,0,0,.05)');for(let y=b;y<b+h;y+=120)gr(a,y,w,2,'rgba(0,0,0,.05)');   // paving
 G.strokeStyle='#5f8a46';G.lineWidth=140;G.strokeRect(a+wall+100,b+wall+100,w-wall*2-200,h-wall*2-200);   // a strip of lawn inside the wall
 const k=p.park;gr(k.x,k.y,k.w,k.h,'#4a4846');for(let x=k.x+10;x<k.x+k.w-150;x+=230){gr(x,k.y+30,6,Math.min(400,k.h-60),'#e8e2c8');if(k.h>=900)gr(x,k.y+k.h-430,6,400,'#e8e2c8')}
 for(const c of p.cars){if(c.v.burnt||V3.painting)continue;G.beginPath();G.roundRect(c.x,c.y,c.w,c.h,40);G.fillStyle=c.col;G.fill();gr(c.x+20,c.y+90,c.w-40,c.h-170,'rgba(0,0,0,.28)')}
 for(const t of p.blocks){const sh=50+t.floors*10;gp([[t.x+t.w,t.y],[t.x+t.w+sh,t.y+sh],[t.x+t.w+sh,t.y+t.h+sh],[t.x+sh,t.y+t.h+sh],[t.x,t.y+t.h]],'rgba(0,0,0,.34)');
  gr(t.x,t.y,t.w,t.h,'#dfe4e8');gr(t.x+26,t.y+26,t.w-52,t.h-52,['#2f6f8f','#3a8fa8','#2a5a7a','#4a7f9a'][t.seed%4]);
  for(let x=t.x+26;x<t.x+t.w-26;x+=90)gr(x,t.y+26,3,t.h-52,'rgba(200,235,245,.3)');for(let y=t.y+26;y<t.y+t.h-26;y+=90)gr(t.x+26,y,t.w-52,3,'rgba(200,235,245,.3)');
  gp([[t.x+26,t.y+26],[t.x+t.w*.45,t.y+26],[t.x+26,t.y+t.h*.45]],'rgba(255,255,255,.12)');   // the sky in the glass
  for(let i=0;i<4;i++)gr(t.x+t.w-170-(i%2)*90,t.y+60+Math.floor(i/2)*90,70,70,'#8a8f94');
  gt(t.logo,t.x+t.w/2,t.y+t.h/2+30,Math.min(110,t.w/t.logo.length*1.5),'rgba(255,255,255,.75)')}
 const gy=up?b:b+h-wall,{x:gx,w:gw}=p.gate,wc='#e2ded4';gr(a,gy,gx-a,wall,wc);gr(gx+gw,gy,a+w-gx-gw,wall,wc);gr(a,up?b+h-wall:b,w,wall,wc);gr(a,b,wall,h,wc);gr(a+w-wall,b,wall,h,wc);
 gr(gx-40,gy-20,40,wall+40,'#555');gr(gx+gw,gy-20,40,wall+40,'#555');gl([[gx,gy+wall/2],[gx+gw*.8,gy+wall/2-gw*.5]],'#d93a2a',14);
 gr(p.cabin.x,p.cabin.y,p.cabin.w,p.cabin.h,'#e8e4da');gr(p.cabin.x,p.cabin.y,p.cabin.w,18,'#1f5fa8');
 const sy=up?b-90:b+h+24;G.font='bold 40px system-ui,sans-serif';const tw=Math.min(Math.max(300,gx-a-80),G.measureText(p.name).width+60);gr(gx-tw-60,sy,tw,64,'#0f2a4a');gt(p.name,gx-60-tw/2,sy+46,36,'#9fe0ff','center',tw-24)}
function drawSite(p){const {x:a,y:b,w,h}=p,f=p.frame,up=p.face==='up',wall=26;
 gr(a,b,w,h,'#9a7d5a');speck(p,w*h/9000,['rgba(60,45,25,.3)','rgba(200,180,140,.25)','rgba(120,120,120,.3)'],p.seed);   // churned earth
 for(const q of p.piles){gd(q.x+20,q.y+24,q.r,'rgba(0,0,0,.2)');gd(q.x,q.y,q.r,q.col);gd(q.x-q.r*.25,q.y-q.r*.25,q.r*.5,'rgba(255,255,255,.15)')}
 const sh=40+p.levels*14;gr(f.x+sh,f.y+sh,f.w,f.h,'rgba(0,0,0,.25)');gr(f.x,f.y,f.w,f.h,'#a9a59c');for(let i=0;i<f.w*f.h/20000;i++)gr(f.x+rnd(p.seed+i)*f.w,f.y+rnd(p.seed+i+.5)*f.h,40,20,'rgba(0,0,0,.08)');   // the top slab, so far
 G.save();G.beginPath();G.rect(f.x+f.w*.55,f.y,f.w*.45,f.h);G.clip();gr(f.x+f.w*.55,f.y,f.w*.45,f.h,'#6e6a62');G.strokeStyle='rgba(150,70,35,.7)';G.lineWidth=5;   // where the next floor's rebar is going in
 for(let x=f.x+f.w*.55;x<f.x+f.w;x+=50){G.beginPath();G.moveTo(x,f.y);G.lineTo(x,f.y+f.h);G.stroke()}for(let y=f.y;y<f.y+f.h;y+=50){G.beginPath();G.moveTo(f.x+f.w*.55,y);G.lineTo(f.x+f.w,y);G.stroke()}G.restore();
 for(const q of p.cols){gr(q.x,q.y,q.w,q.h,'#7d7a72');for(let k=0;k<4;k++)gd(q.x+12+(k%2)*46,q.y+12+Math.floor(k/2)*46,5,'#9a4a2a')}   // columns with rebar sticking out
 G.strokeStyle='#c9a14a';G.lineWidth=10;G.setLineDash([40,20]);G.strokeRect(f.x-70,f.y-70,f.w+140,f.h+140);G.setLineDash([]);   // bamboo scaffolding
 const gy=up?b:b+h-wall,{x:gx,w:gw}=p.gate,tin=(x,y,w2,h2)=>{gr(x,y,w2,h2,'#2f6fd0');for(let k=x;k<x+w2;k+=40)gr(k,y,8,h2,'rgba(0,0,0,.18)')};
 tin(a,gy,gx-a,wall);tin(gx+gw,gy,a+w-gx-gw,wall);tin(a,up?b+h-wall:b,w,wall);gr(a,b,wall,h,'#2f6fd0');gr(a+w-wall,b,wall,h,'#2f6fd0');
 const sy=up?b+wall+10:b+h-wall-110,bw=Math.min(w-300,1400);gr(a+w/2-bw/2,sy,bw,100,'#f2f2e6');gt(p.ad,a+w/2,sy+64,46,'#1f5fa8','center',bw-40)}
function drawCrane(c){const ux=Math.cos(c.ang),uy=Math.sin(c.ang),ex=c.x+ux*c.len,ey=c.y+uy*c.len,bx=c.x-ux*c.len*.28,by=c.y-uy*c.len*.28;
 gl([[bx+110,by+140],[ex+110,ey+140]],'rgba(0,0,0,.2)',40);   // its shadow, far below
 gl([[bx,by],[ex,ey]],'#e8b81c',40);G.save();G.setLineDash([30,30]);gl([[bx,by],[ex,ey]],'#a07a10',12);G.restore();
 gr(bx-70,by-70,140,140,'#7a7a72');gr(c.x-60,c.y-60,120,120,'#e8b81c');gr(c.x-30,c.y-30,60,60,'#33414e');
 const hx=c.x+ux*c.len*.7,hy=c.y+uy*c.len*.7;gl([[hx,hy],[hx+20,hy+40]],'#333',4);gr(hx-50,hy+40,100,50,'#8a6a46')}
function drawJunkLot(c){const s=Math.floor(c.x*3+c.y);gr(c.x,c.y,c.w,c.h,'#6f6656');speck(c,c.w*c.h/3000,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8','#4a6a3a'],s);   // an empty plot, so everyone dumps here
 const hx=c.x+c.w/2,hy=c.y+c.h/2,m=Math.min(c.w,c.h);ge(hx,hy,m*.3,m*.2,0,'#4a4236');for(let i=0;i<30;i++)gd(hx+(rnd(s+i)-.5)*m*.5,hy+(rnd(s+i+.5)-.5)*m*.35,8+rnd(s+i+.2)*14,['#e8e2d8','#2f6f8f','#c0392b','#d4b106','#1a1a1a'][i%5])}
function drawBillboard(b){G.save();G.translate(b.x,b.y);G.rotate(b.ang);const w=b.w,h=150,c=SIGN_COLS[b.seed%SIGN_COLS.length];   // a hoarding on the roof, lit up
 gr(-w/2+40,-h/2+50,w,h,'rgba(0,0,0,.32)');gr(-w/2,-h/2,w,h,c[0]);gr(-w/2,-h/2,w,12,'#222');gr(-w/2,h/2-12,w,12,'#222');gt(b.text,0,14,Math.min(46,(w-30)/b.text.length*1.8),c[1],'center',w-30);G.restore()}
function drawLake(){const L=MAIN.lake;G.save();polyPath(L.poly);G.fillStyle='#4f6a5c';G.fill();G.clip();
 for(let i=0;i<60;i++){const s=i*3.1;ge(L.box.x+rnd(s)*L.box.w,L.box.y+rnd(s+.4)*L.box.h,80+rnd(s+.7)*160,30+rnd(s+.2)*50,rnd(s)*3,'rgba(90,110,60,.35)')}   // sewage-green scum
 for(const f of L.foam){gd(f.x+24,f.y+24,f.r,'rgba(0,0,0,.12)');gd(f.x,f.y,f.r,'#eef0ea');gd(f.x-f.r*.3,f.y-f.r*.3,f.r*.5,'#ffffff')}   // the foam
 G.restore();G.save();polyPath(L.poly);G.strokeStyle='#6a5f48';G.lineWidth=60;G.stroke();G.restore();
 const sx=L.box.x+L.box.w/2,sy=L.box.y-110;gr(sx-390,sy-60,780,100,'#c0392b');gt('DANGER · TOXIC FOAM · NO FISHING',sx,sy+8,30,'#fff','center',750)}
function drawDump(){const d=MAIN.dump;gr(d.x,d.y,d.w,d.h,'#5d5446');speck(d,d.w*d.h/2500,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8','#d4b106','#1a1a1a'],77);
 for(const h of d.heaps){gd(h.x+40,h.y+50,h.r,'rgba(0,0,0,.3)');gd(h.x,h.y,h.r,'#4a4236');gd(h.x-h.r*.2,h.y-h.r*.2,h.r*.65,'#5a5040');
  for(let i=0;i<26;i++){const a=rnd(h.seed+i)*6.28,q=rnd(h.seed+i+.5)*h.r*.9;gr(h.x+Math.cos(a)*q-10,h.y+Math.sin(a)*q-8,20+rnd(i+h.seed)*20,14,['#e8e2d8','#2f6f8f','#c0392b','#d4b106','#1a1a1a','#3a7d44'][i%6])}}
 G.strokeStyle='#4a4a4a';G.lineWidth=16;G.setLineDash([60,40]);G.strokeRect(d.x,d.y,d.w,d.h);G.setLineDash([]);
 gr(d.x+d.w/2-420,d.y-30,840,90,'#2e7d32');gt('BBMP · SEGREGATE YOUR WASTE',d.x+d.w/2,d.y+30,32,'#fff','center',820)}
function drawLuxPlot(p){const {x:a,y:b,w,h}=p,s=p.seed,wall=30,up=p.face==='up';
 gr(a,b,w,h,'#5f8a46');for(let x0=a;x0<a+w;x0+=240)gr(x0,b,120,h,'rgba(255,255,255,.04)');   // lawns, striped by the mower
 const d=p.drive;gr(d.x-40,d.y,d.w+80,d.h,'#d8d0bc');G.strokeStyle='rgba(0,0,0,.06)';G.lineWidth=3;for(let y0=d.y;y0<d.y+d.h;y0+=60)G.strokeRect(d.x-40,y0,d.w+80,60);   // a paved drive up to the porch
 for(const t of p.towers){const porch=up?{x:t.x+t.w/2-300,y:t.y-260,w:600,h:260}:{x:t.x+t.w/2-300,y:t.y+t.h,w:600,h:260};gr(porch.x,porch.y,porch.w,porch.h,'#d8d0bc')}
 if(p.pool){const q=p.pool;gr(q.x-110,q.y-110,q.w+220,q.h+220,'#e8e0cc');gr(q.x,q.y,q.w,q.h,'#2fb5d6');gr(q.x+20,q.y+20,q.w-40,q.h-40,'#45c4e0');
  for(let i=0;i<q.w/90;i++)gl([[q.x+40+i*90,q.y+50],[q.x+80+i*90,q.y+70]],'rgba(255,255,255,.5)',6);
  for(let i=0;i<4;i++){const lx=q.x+60+i*(q.w-120)/3;gr(lx-30,q.y-95,60,70,'#f2f2e6')}gd(q.x+q.w+60,q.y+q.h/2,50,['#c0392b','#2f6f8f'][s%2])}   // loungers and a parasol
 for(const c of p.cars){if(c.v.burnt||V3.painting)continue;gr(c.x+16,c.y+18,c.w,c.h,'rgba(0,0,0,.3)');G.beginPath();G.roundRect(c.x,c.y,c.w,c.h,40);G.fillStyle=c.col;G.fill();gr(c.x+70,c.y+16,c.w-150,c.h-32,'rgba(0,0,0,.3)');gr(c.x+c.w-90,c.y+18,36,c.h-36,'#8fe0e8')}
 for(const t of p.towers){const sh=60+t.floors*9;gp([[t.x+t.w,t.y],[t.x+t.w+sh,t.y+sh],[t.x+t.w+sh,t.y+t.h+sh],[t.x+sh,t.y+t.h+sh],[t.x,t.y+t.h]],'rgba(0,0,0,.34)');   // a long shadow
  gr(t.x,t.y,t.w,t.h,'#e8e4da');gr(t.x+30,t.y+30,t.w-60,t.h-60,'#2f4a5a');   // white frame, glass roof
  for(let x0=t.x+30;x0<t.x+t.w-30;x0+=120)gr(x0,t.y+30,4,t.h-60,'rgba(180,220,235,.25)');for(let y0=t.y+30;y0<t.y+t.h-30;y0+=120)gr(t.x+30,y0,t.w-60,4,'rgba(180,220,235,.25)');
  const cx=t.x+t.w/2,cy=t.y+t.h/2;
  if(t.top==='helipad'){gd(cx,cy,Math.min(t.w,t.h)*.3,'#3a3a3a');G.strokeStyle='#e8c020';G.lineWidth=14;G.beginPath();G.arc(cx,cy,Math.min(t.w,t.h)*.26,0,7);G.stroke();gt('H',cx,cy+60,170,'#f2f2e6')}
  else if(t.top==='pool'){gr(cx-t.w*.32,cy-t.h*.18,t.w*.64,t.h*.36,'#e8e0cc');gr(cx-t.w*.28,cy-t.h*.13,t.w*.56,t.h*.26,'#45c4e0')}   // an infinity pool on the roof
  else{gr(cx-t.w*.3,cy-t.h*.3,t.w*.6,t.h*.6,'#5f8a46');for(let i=0;i<5;i++)gd(cx-t.w*.2+rnd(t.seed+i)*t.w*.4,cy-t.h*.2+rnd(t.seed+i+.5)*t.h*.4,50,'#3f6a34')}   // a roof garden
  gt(String(t.floors)+' FL',t.x+t.w-110,t.y+t.h-60,44,'rgba(240,240,235,.5)')}
 const gy=up?b:b+h-wall,{x:gx,w:gw}=p.gate,wc='#ece6d8';
 gr(a,gy,gx-a,wall,wc);gr(gx+gw,gy,a+w-gx-gw,wall,wc);gr(a,up?b+h-wall:b,w,wall,wc);gr(a,b,wall,h,wc);gr(a+w-wall,b,wall,h,wc);
 G.strokeStyle='#b8a888';G.lineWidth=6;G.strokeRect(a+3,b+3,w-6,h-6);
 gr(gx-40,gy-20,40,wall+40,'#c8b89a');gr(gx+gw,gy-20,40,wall+40,'#c8b89a');gl([[gx,gy+wall/2],[gx+gw*.8,gy+wall/2-gw*.5]],'#d93a2a',14);   // the boom, up
 gr(p.cabin.x,p.cabin.y,p.cabin.w,p.cabin.h,'#e8e4da');gr(p.cabin.x,p.cabin.y,p.cabin.w,18,'#2a2a2a');
 const by=up?b-80:b+h+20;G.font='bold 36px system-ui,sans-serif';const tw=Math.min(w-140,G.measureText(p.name).width+50);
 gr(gx-tw-50,by,tw,56,'#16161a');gt(p.name,gx-50-tw/2,by+40,32,'#e8c87a','center',tw-24)}   // the name in gold on black
function drawVillaGround(p){G.strokeStyle='#3f6a32';G.lineWidth=60;G.strokeRect(p.x+30,p.y+30,p.w-60,p.h-60);   // hedges
 const d=p.house.drive;gr(d.x,d.y,d.w,d.h,'#b8ad94');gr(d.x+20,d.y,d.w-40,d.h,'#c8bea6')}
function drawBungalow(h){const k=h.seed;gr(h.x+40,h.y+50,h.w,h.h,'rgba(0,0,0,.3)');const roof=['#a8462f','#8a3a2a','#6a6a74','#b5653f'][k%4];
 const r2=Math.min(h.w,h.h)/2;gp([[h.x,h.y],[h.x+h.w,h.y],[h.x+h.w-r2,h.y+r2],[h.x+r2,h.y+r2]],roof);gp([[h.x,h.y+h.h],[h.x+h.w,h.y+h.h],[h.x+h.w-r2,h.y+h.h-r2],[h.x+r2,h.y+h.h-r2]],tint(roof,-24));
 gp([[h.x,h.y],[h.x+r2,h.y+r2],[h.x+r2,h.y+h.h-r2],[h.x,h.y+h.h]],tint(roof,14));gp([[h.x+h.w,h.y],[h.x+h.w-r2,h.y+r2],[h.x+h.w-r2,h.y+h.h-r2],[h.x+h.w,h.y+h.h]],tint(roof,-36));   // a hipped roof
 gl([[h.x+r2,h.y+r2],[h.x+h.w-r2,h.y+h.h-r2]],tint(roof,30),10);G.strokeStyle='#f0e8d8';G.lineWidth=14;G.strokeRect(h.x,h.y,h.w,h.h)}
function tint(c,d){const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,v+d));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function drawPool(p){gr(p.x-30,p.y-30,p.w+60,p.h+60,'#e8e0cc');gr(p.x,p.y,p.w,p.h,'#3fa9c9');for(let i=0;i<6;i++)gl([[p.x+30+i*80,p.y+40],[p.x+70+i*80,p.y+60]],'rgba(255,255,255,.45)',6);gr(p.x+p.w-60,p.y,14,p.h,'#c0c8cc')}
function drawAppaWall(){G.save();G.lineJoin='miter';const gates=MAIN.appaGates;
 for(let k=0;k<APPA.length;k++){const [a,b]=APPA[k],[c,d]=APPA[(k+1)%APPA.length],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;
  const run=(s,e)=>{if(e<=s)return;gl([[a+ux*s,b+uy*s],[a+ux*e,b+uy*e]],'#e8e0cc',60);gl([[a+ux*s,b+uy*s],[a+ux*e,b+uy*e]],'#c8b89a',20)};
  const cuts=gates.filter(g=>segDist(g.x,g.y,a,b,c,d)<40).map(g=>[(g.x-a)*ux+(g.y-b)*uy-g.w/2,(g.x-a)*ux+(g.y-b)*uy+g.w/2]).sort((p,q)=>p[0]-q[0]);
  let s0=0;for(const [l,h] of [...cuts,[len,len]]){run(s0,l);s0=h}}
 for(const g of gates){const vert=g.vert||Math.abs(g.x+8546)<5;G.save();G.translate(g.x,g.y);if(!vert)G.rotate(Math.PI/2);
  gr(-60,-g.w/2-70,120,70,'#c8b89a');gr(-60,g.w/2,120,70,'#c8b89a');gl([[0,-g.w/2],[-260,-g.w/2+230]],'#2a2a2a',14);gl([[0,g.w/2],[-260,g.w/2-230]],'#2a2a2a',14);   // wrought-iron gates, swung open
  G.rotate(-Math.PI/2);gt('APPA HEIGHTS',0,vert?-110:150,70,'rgba(255,244,214,.85)');G.restore()}
 G.restore()}
function drawClub(){const c=MAIN.club;gr(c.x,c.y,c.w,c.h,'#5f8a46');G.strokeStyle='#e8e0cc';G.lineWidth=30;G.strokeRect(c.x,c.y,c.w,c.h);gr(c.x+1735,c.y-15,130,c.h+30,'#cfc4a6');if(!V3.painting)for(const y of [c.y,c.y+c.h])for(const k of [1650,1950])gr(c.x+k-24,y-24,48,48,'#d8ccb0');   // the path through it, from gate to gate
 for(const t of c.courts){gr(t.x,t.y,t.w,t.h,'#b5552f');gr(t.x+80,t.y+120,t.w-160,t.h-240,'#2f7a8f');G.strokeStyle='#f2f2e6';G.lineWidth=10;G.strokeRect(t.x+80,t.y+120,t.w-160,t.h-240);
  gl([[t.x+80,t.y+t.h/2],[t.x+t.w-80,t.y+t.h/2]],'#f2f2e6',14);gl([[t.x+t.w/2,t.y+120+(t.h-240)*.25],[t.x+t.w/2,t.y+120+(t.h-240)*.75]],'#f2f2e6',8);gr(t.x,t.y,t.w,20,'#2a5a3a');for(const k of [0,t.w/2+80])gr(t.x+k,t.y+t.h-20,t.w/2-80,20,'#2a5a3a');if(!V3.painting)for(const k of [-10,t.w-10])gr(t.x+k,t.y,20,t.h,'#2a5a3a')}
 const p=c.pool;gr(p.x-80,p.y-80,p.w+160,p.h+160,'#e8e0cc');gr(p.x,p.y,p.w,p.h,'#2fb5d6');for(let i=1;i<6;i++)gl([[p.x,p.y+i*p.h/6],[p.x+p.w,p.y+i*p.h/6]],'rgba(255,255,255,.4)',6);   // lane ropes
 const hs=c.house;gr(hs.x+50,hs.y+60,hs.w,hs.h,'rgba(0,0,0,.3)');gr(hs.x,hs.y,hs.w,hs.h,'#efe8d8');gr(hs.x+40,hs.y+40,hs.w-80,hs.h-80,'#a8462f');for(let x=hs.x+40;x<hs.x+hs.w-40;x+=26)gr(x,hs.y+40,6,hs.h-80,'rgba(0,0,0,.12)');
 gt('APPA CLUB',hs.x+hs.w/2,hs.y+hs.h/2+30,90,'rgba(255,244,214,.9)')}
function drawGardenFountain(Gd){gr(Gd.x,Gd.y,Gd.w,Gd.h,'#5f8a46');G.strokeStyle='#c2b48a';G.lineWidth=80;G.beginPath();G.arc(Gd.x+Gd.w/2,Gd.y+Gd.h/2,Math.min(Gd.w,Gd.h)*.3,0,7);G.stroke();
 gl([[Gd.x,Gd.y+Gd.h/2],[Gd.x+Gd.w,Gd.y+Gd.h/2]],'#c2b48a',70);gl([[Gd.x+Gd.w/2,Gd.y],[Gd.x+Gd.w/2,Gd.y+Gd.h]],'#c2b48a',70);
 gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,200,'#c8c2b4');gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,160,'#5fb0cc');gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,40,'#e8f4f8');G.strokeStyle='#4a5a3a';G.lineWidth=20;G.strokeRect(Gd.x,Gd.y,Gd.w,Gd.h);
 if(!V3.painting)for(const [a,b,c,d] of gardenBenches(Gd)){gl([[a+5,b+7],[c+5,d+7]],'rgba(0,0,0,.25)',46);gl([[a,b],[c,d]],'#8a5a34',44);gl([[a,b],[c,d]],'#6d4426',4)}}
function drawGolf(){const g=MAIN.golf;gr(g.x,g.y,g.w,g.h,'#6a9448');G.strokeStyle='#3f5f2e';G.lineWidth=50;G.strokeRect(g.x,g.y,g.w,g.h);   // the rough, and a clipped hedge round it
 for(const h of g.holes){const [a,b]=h.tee,[c,d]=h.green,len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;gl([h.tee,h.green],'#7fb052',600,'round');
  for(let t=0,k=0;t<len;t+=320,k++)if(k%2)gl([[a+ux*t,b+uy*t],[a+ux*Math.min(len,t+320),b+uy*Math.min(len,t+320)]],'#88ba5a',560);   // mowing stripes
  gr(a-150,b-100,300,200,'#94c466');G.strokeStyle='#6f9a4a';G.lineWidth=10;G.strokeRect(a-150,b-100,300,200);   // the tee
  gd(c,d,320,'#9ccc6c');gd(c,d,250,'#a6d476');gd(c+40,d-20,26,'#1d1d1d');gl([[c+40,d-20],[c+40,d-230]],'#f2f2e6',12);gp([[c+46,d-230],[c+186,d-190],[c+46,d-150]],'#d63a2a');   // the green, the hole, the flag
  gt(String(h.n),a,b+22,70,'rgba(255,255,255,.75)')}
 for(const [x,y,rx,ry] of g.bunkers){ge(x,y,rx+14,ry+14,.3,'#c9b27a');ge(x,y,rx,ry,.3,'#ead9a6')}
 const p=g.pond;ge(p.x,p.y,p.rx+40,p.ry+40,0,'#8a9a6a');ge(p.x,p.y,p.rx,p.ry,0,'#3f8fb0');ge(p.x-p.rx*.3,p.y-p.ry*.3,p.rx*.35,p.ry*.2,0,'rgba(255,255,255,.18)');
 const hs=g.house;gr(hs.x+50,hs.y+60,hs.w,hs.h,'rgba(0,0,0,.3)');gr(hs.x,hs.y,hs.w,hs.h,'#efe8d8');gr(hs.x+40,hs.y+40,hs.w-80,hs.h-80,'#2f5a3a');for(let x=hs.x+40;x<hs.x+hs.w-40;x+=26)gr(x,hs.y+40,6,hs.h-80,'rgba(0,0,0,.12)');
 gt('APPA GOLF CLUB',hs.x+hs.w/2,hs.y+hs.h/2+24,64,'rgba(255,244,214,.92)','center',hs.w-90)}
function drawStudioLot(){const L=MAIN.studioLot;gr(L.x,L.y,L.w,L.h,'#857c6b');for(let i=0;i<120;i++){const s=i*3.7;gr(L.x+rnd(s)*L.w,L.y+rnd(s+.4)*L.h,10+rnd(s+.6)*20,6,'rgba(0,0,0,.12)')}
 drawGardenFountain(MAIN.filmiGarden);G.strokeStyle='#5a5448';G.lineWidth=40;G.beginPath();G.moveTo(L.x+L.w,MAIN.studioGate.y-300);G.lineTo(L.x+L.w,L.y);G.lineTo(L.x,L.y);G.lineTo(L.x,L.y+L.h);G.lineTo(L.x+L.w,L.y+L.h);G.lineTo(L.x+L.w,MAIN.studioGate.y+300);G.stroke();
 G.save();G.translate(L.x+L.w-120,MAIN.studioGate.y);G.rotate(-Math.PI/2);gr(-380,-50,760,100,'#7a1a1a');gt('FILMISTAN STUDIOS',0,22,52,'#ffd878');G.restore();
 gt('FILMI NAGAR',L.x+L.w/2,L.y+300,150,'rgba(255,214,120,.45)')}
function drawStudio(s){gr(s.x+50,s.y+60,s.w,s.h,'rgba(0,0,0,.32)');gr(s.x,s.y,s.w,s.h,'#b9b2a2');for(let x=s.x;x<s.x+s.w;x+=90)gr(x,s.y,30,s.h,'rgba(255,255,255,.12)');
 gr(s.x,s.y,s.w,24,'#8f897c');gr(s.x,s.y+s.h-24,s.w,24,'#8f897c');gt('STUDIO '+s.n,s.x+s.w/2,s.y+s.h/2+70,200,'rgba(90,40,30,.55)');gd(s.x+180,s.y+180,60,'#c0392b')}
function drawFilmiSchool(){const s=MAIN.filmiSchool;gr(s.x,s.y,s.w,s.h,'#8a7a5a');speck(s,300,['rgba(0,0,0,.12)','rgba(255,255,255,.06)'],7);G.strokeStyle='#cfc6b2';G.lineWidth=24;G.strokeRect(s.x,s.y,s.w,s.h);
 const b={x:s.x+120,y:s.y+120,w:s.w-240,h:520};gr(b.x+60,b.y+60,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#d8c89a');gr(b.x,b.y+b.h-60,b.w,60,'#b5653f');gt('BMC SCHOOL · FILMI NAGAR',b.x+b.w/2,b.y+b.h/2+20,60,'rgba(80,40,20,.6)');
 for(let i=0;i<4;i++){gr(s.x+300+i*500,s.y+s.h-500,20,300,'#e8e2d0')}gd(s.x+s.w/2,s.y+s.h-300,80,'rgba(255,255,255,.2)')}
function drawMall(m){const L=m.lot;gr(L.x,L.y,L.w,L.h,'#4a4846');for(let y=L.y+120;y<L.y+L.h-300;y+=520)for(let x=L.x+100;x<L.x+L.w-180;x+=260){gr(x,y+20,10,420,'#e8e2c8')}   // the car park
 for(const c of m.cars){if(c.v.burnt||V3.painting)continue;G.save();G.beginPath();G.roundRect(c.x,c.y,c.w,c.h,40);G.fillStyle=c.col;G.fill();gr(c.x+20,c.y+90,c.w-40,c.h-170,'rgba(0,0,0,.28)');G.restore()}
 gr(m.x+90,m.y+110,m.w,m.h,'rgba(0,0,0,.35)');gr(m.x,m.y,m.w,m.h,'#cfd2d4');gr(m.x+40,m.y+40,m.w-80,m.h-80,'#bfc3c6');   // the roof
 for(let x=m.x+300;x<m.x+m.w-300;x+=500)gr(x,m.y+120,260,m.h-240,'#9cc4d4');   // skylights over the atrium
 for(let i=0;i<8;i++)gr(m.x+120+(i%4)*120,m.y+120+Math.floor(i/4)*120,90,90,'#8a8f94');   // AC plant
 gt(m.name,m.x+m.w/2,m.y+m.h/2+40,Math.min(180,m.w/m.name.length*1.6),'rgba(40,40,60,.5)');
 const d=doorOf(m,m.front),along=m.front==='n'||m.front==='s',cw=along?m.w*.7:m.h*.7;   // the entrance canopy, glass doors under it
 if(along){gr(d.x-cw/2,d.oy>0?d.y:d.y-90,cw,90,'#7a1a1a');for(let x=d.x-cw/2+40;x<d.x+cw/2-40;x+=120)gr(x,d.oy>0?d.y+20:d.y-70,80,50,'#9fd0e0')}
 else{gr(d.ox>0?d.x:d.x-90,d.y-cw/2,90,cw,'#7a1a1a')}
 const cols={'FOOD COURT':'#d98c2b',PHARMACY:'#2e8a4a',SPORTS:'#2f6fd0'};for(const s of m.shops){gr(s.x-110,s.y-50,220,100,'rgba(0,0,0,.25)');gr(s.x-120,s.y-60,240,90,cols[s.word]||'#555');gt(s.word,s.x,s.y-5,30,'#fff','center',220)}}
// a sign's name, drawn the right way up: signs turn with the door they hang over, so over a north-facing door the text
// would read upside down. Then it is turned half a circle about its own middle.
function signText(rot,t,y,sz,col,mw){if(Math.cos(rot)>-.01){gt(t,0,y,sz,col,'center',mw);return}
 G.save();G.translate(0,y-sz*.36);G.rotate(Math.PI);gt(t,0,sz*.36,sz,col,'center',mw);G.restore()}
function drawArms(a){const d=doorOf(a,a.front);gr(a.x+40,a.y+50,a.w,a.h,'rgba(0,0,0,.32)');gr(a.x,a.y,a.w,a.h,'#4a4a48');gr(a.x+30,a.y+30,a.w-60,a.h-60,'#5a5a56');
 for(let x=a.x+30;x<a.x+a.w-30;x+=40)gr(x,a.y+30,6,a.h-60,'rgba(0,0,0,.15)');
 G.save();G.translate(d.x,d.y);const rot=Math.atan2(d.oy,d.ox)-Math.PI/2;G.rotate(rot);gr(-a.w*.4,-4,a.w*.8,60,'#16161a');signText(rot,a.name,40,36,'#e8c87a',a.w*.75);
 gr(-90,70,180,40,'#3a6a3a');G.restore();
 gd(a.x+a.w/2,a.y+a.h/2,70,'#2a2a2a');if(a.boom){gd(a.x+a.w/2-6,a.y+a.h/2+6,34,'#e8c87a');gl([[a.x+a.w/2+16,a.y+a.h/2-16],[a.x+a.w/2+36,a.y+a.h/2-38]],'#e8c87a',7,'round');gd(a.x+a.w/2+40,a.y+a.h/2-42,9,'#ff7a30');return}   // a bomb painted on the roof
 G.save();G.translate(a.x+a.w/2,a.y+a.h/2);G.fillStyle='#e8c87a';G.beginPath();G.moveTo(-40,-12);G.lineTo(44,-12);G.lineTo(44,4);G.lineTo(-6,4);G.lineTo(-12,30);G.lineTo(-34,30);G.lineTo(-26,4);G.lineTo(-40,4);G.fill();G.restore()}   // a pistol painted on the roof
function drawHospital(c){const d=doorOf(c,c.front);gr(c.x+60,c.y+70,c.w,c.h,'rgba(0,0,0,.32)');gr(c.x,c.y,c.w,c.h,'#eef0ee');gr(c.x+40,c.y+40,c.w-80,c.h-80,'#dfe3e0');
 const cx=c.x+c.w*.35,cy=c.y+c.h/2;gr(cx-50,cy-160,100,320,'#d32f2f');gr(cx-160,cy-50,320,100,'#d32f2f');   // the red cross
 const hx=c.x+c.w*.75;gd(hx,cy,Math.min(c.w,c.h)*.2,'#3a3a3a');gt('H',hx,cy+45,120,'#f2f2e6');
 G.save();G.translate(d.x,d.y);const rot=Math.atan2(d.oy,d.ox)-Math.PI/2;G.rotate(rot);gr(-c.w*.3,-10,c.w*.6,70,'#1f5fa0');signText(rot,c.name,38,30,'#fff',c.w*.55);G.restore();
 const a=c.amb;gr(a.x+14,a.y+16,a.w,a.h,'rgba(0,0,0,.3)');gr(a.x,a.y,a.w,a.h,'#f4f4f0');const v=a.h>a.w;v?gr(a.x,a.y+a.h*.45,a.w,30,'#d32f2f'):gr(a.x+a.w*.45,a.y,30,a.h,'#d32f2f');gd(a.x+a.w/2,a.y+a.h/2,16,'#3a7ad0')}
function drawDhaba(d0){const d=doorOf(d0,d0.front);gr(d0.x+40,d0.y+50,d0.w,d0.h,'rgba(0,0,0,.3)');gr(d0.x,d0.y,d0.w,d0.h,'#8a8f94');for(let x=d0.x;x<d0.x+d0.w;x+=40)gr(x,d0.y,12,d0.h,'rgba(0,0,0,.14)');
 for(let i=0;i<5;i++)ge(d0.x+rnd(i+d0.x)*d0.w,d0.y+rnd(i+d0.y)*d0.h,60,30,0,'rgba(140,70,30,.35)');   // rust
 const ox=d.ox?d.x+d.ox*110:d.x,oy=d.oy?d.y+d.oy*110:d.y;for(let i=-1;i<=1;i++){const cx=ox+(d.ox?0:i*300),cy=oy+(d.oy?0:i*300),hx=d.ox?50:90,hy=d.ox?90:50;   // charpais out front, end-on to the road so they stay off the kerb
  gr(cx-hx,cy-hy,hx*2,hy*2,'#7a5a3a');for(let k=-80;k<90;k+=20)d.ox?gl([[cx-hx+4,cy+k],[cx+hx-4,cy+k]],'#d8c89a',3):gl([[cx+k,cy-46],[cx+k,cy+46]],'#d8c89a',3)}
 G.save();G.translate(d.x,d.y);const rot=Math.atan2(d.oy,d.ox)-Math.PI/2;G.rotate(rot);gr(-d0.w*.45,-10,d0.w*.9,70,'#d98c2b');signText(rot,d0.name,38,30,'#2a1a10',d0.w*.85);G.restore();
 const t=d0.truck;gr(t.x+20,t.y+24,t.w,t.h,'rgba(0,0,0,.3)');gr(t.x,t.y,t.w,t.h*.25,'#d14a3a');gr(t.x,t.y+t.h*.25,t.w,t.h*.75,'#e8a82c');for(let y=t.y+t.h*.3;y<t.y+t.h;y+=60)gr(t.x+20,y,t.w-40,12,'#2f6fd0')}   // a painted lorry
function drawKatta(s){const wx=s.x+s.ux*42,wy=s.y+s.uy*42;G.save();G.translate(wx,wy);G.rotate(Math.atan2(s.uy,s.ux)+Math.PI/2);
 gr(-90,-20,180,70,'#5a5e64');for(let k=-90;k<90;k+=14)gr(k,-20,6,70,'rgba(0,0,0,.2)');gr(-110,-74,220,50,'#e8d6a0');gt(s.name,0,-40,24,'#4a1c14','center',210);G.restore()}
function drawHall(s){if(s.grand)return drawCST(s);const h=s.hall,d=doorOf(h,s.door);gr(h.x+40,h.y+50,h.w,h.h,'rgba(0,0,0,.32)');gr(h.x,h.y,h.w,h.h,'#9aa0a6');gr(h.x+20,h.y+20,h.w-40,h.h-40,'#b8bec4');
 s.cols.forEach((c,i)=>gr(h.x,h.y+i*36,h.w,26,c));
 G.save();G.translate(d.x,d.y);G.rotate(Math.atan2(d.oy,d.ox)-Math.PI/2);gr(-160,-14,320,40,'#2a2a2a');gr(-130,-10,260,30,'#8a8478');   // the entrance
 gr(-h.w*.42,40,h.w*.84,64,'#1c2f6a');gt(s.name+' STATION',0,84,30,'#fff','center',h.w*.8);G.restore()}
function drawUdyogGrounds(){const U=UDYOG;G.save();G.strokeStyle='#9aa3a8';G.lineWidth=12;
 for(const [a,b,c,d] of MAIN.udyogFence){const len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;for(let s=0;s<len;s+=300){if(MAIN.udyogGates.some(g=>Math.hypot(a+ux*s-g.x,b+uy*s-g.y)<330))continue;gl([[a+ux*s,b+uy*s],[a+ux*Math.min(len,s+300),b+uy*Math.min(len,s+300)]],'#7a8288',30)}}
 G.restore();gt('UDYOG YARD',U.x+U.w/2,U.y+U.h-100,150,'rgba(255,244,214,.35)')}
function drawShed(s){gr(s.x+50,s.y+60,s.w,s.h,'rgba(0,0,0,.32)');for(let x=s.x,i=0;x<s.x+s.w;x+=120,i++){gr(x,s.y,80,s.h,'#8a9094');gr(x+80,s.y,40,s.h,'#5f7a8a')}   // sawtooth roof: sheet and skylight
 G.strokeStyle='#4a4f52';G.lineWidth=16;G.strokeRect(s.x,s.y,s.w,s.h)}
function drawContainer(c){gr(c.x+20,c.y+24,c.w,c.h,'rgba(0,0,0,.3)');gr(c.x,c.y,c.w,c.h,c.col);for(let x=c.x+10;x<c.x+c.w;x+=30)gr(x,c.y,8,c.h,'rgba(0,0,0,.16)')}
function drawDGate(g){G.save();G.translate(g.x,g.y);G.rotate(Math.atan2(g.uy,g.ux));gr(-120,-60,240,120,'#2a231b');   // a gap in the compound wall
 for(const s of [-1,1]){gr(s*130-40,-80,80,160,'#a39a86');gr(s*130-40,-80,80,20,'#c2b9a4')}
 gr(-200,-150,400,70,'#2f5a3a');gr(-200,-150,400,8,'#d9b21c');gt('धारावी',0,-100,40,'#fff4d6');G.restore()}   // the arch's signboard
// ---------- the stations' insides (js/stations.js builds them once its helpers exist) ----------
function mainlandStationAreas(){if(!MAIN)return;
 const shirts=[['#2f6f8f','#c0392b','#7a8a5a','#6a4c93'],['#c0392b','#d98c2b','#3a4a6a','#e8d6a8'],['#d98c2b','#6a4c93','#2f6f8f','#e8d6a8']];
 MAIN.stations.forEach((s,i)=>{STATIONS[s.key]=newStation({name:s.name,hub:s.name,w:3000,exit:{l:1350,r:1650},out:s.out});   // one building per station, Dharavi's layout
  buildStation(STATIONS[s.key],{key:s.key,evade:s.evade,sign:s.sign,shirts:shirts[i%3]})})}
// ---------- every frame ----------
function mainlandDraw(t,v){if(V3.recording)return V3.live.mainland(t);if(!MAIN)return;const M=MAIN;
 if(v.r>-1500&&v.l<25500&&v.b>-29500&&v.t<-8500){   // Little Bengaluru: foam blowing off the lake
  const L=M.lake.box;if(L.x<v.r+2500&&L.x+L.w>v.l-500&&L.y<v.b+500&&L.y+L.h>v.t-2500)for(let i=0;i<24;i++){const f=M.lake.foam[i%M.lake.foam.length],q=(t*.04+i/24)%1;
   gd(f.x+q*2600+Math.sin(t+i)*60,f.y-q*1500,20+f.r*.25*(1-q),`rgba(245,247,240,${.85*(1-q)})`)}}
 for(const c of M.smokes){if(c.x<v.l-600||c.x>v.r+600||c.y<v.t-1400||c.y>v.b+400)continue;for(let i=0;i<3;i++)gd(c.x+(rnd(i+Math.floor(t*8))-.5)*60,c.y+(rnd(i+.5+Math.floor(t*8))-.5)*40,26+i*10,['rgba(255,120,20,.8)','rgba(255,200,60,.7)','rgba(220,60,20,.6)'][i]);   // a rubbish fire
  for(let i=0;i<7;i++){const q=((t*.18+i/7+c.x*.001)%1);gd(c.x+q*380+Math.sin(t+i)*40,c.y-q*900,50+q*160,`rgba(70,66,60,${.5*(1-q)})`)}}
 for(const c of M.chimneys){if(c.x<v.l-600||c.x>v.r+600||c.y<v.t-1200||c.y>v.b+400)continue;for(let i=0;i<6;i++){const q=((t*.25+i/6+c.x*.001)%1);gd(c.x+q*260+Math.sin(t+i)*30,c.y-q*700,40+q*120,`rgba(150,150,150,${.45*(1-q)})`)}}}
function mainlandStations(){if(V3.recording)return V3.live.flyover(V3.time);if(!MAIN)return;   // the platforms are underground now: only the station halls (drawHall) show up here
 const F=MAIN.flyover,t=performance.now()/1000;   // the Silk Board flyover, over the Outer Ring Road: see-through while you are under it
 if(camX<F.x1+400&&camX+W>F.x0-400&&Math.abs(F.y-camY-H/2)<H){const under=P.x>F.x0-200&&P.x<F.x1+200&&Math.abs(P.y-F.y)<F.w/2+150,y0=F.y-F.w/2,L=F.x1-F.x0;G.save();G.globalAlpha=under?.38:1;
  gr(F.x0+900,y0+110,L-1800,F.w,'rgba(0,0,0,.25)');gr(F.x0,y0,L,F.w,'#5a5752');gr(F.x0,y0,L,36,'#b8b2a4');gr(F.x0,y0+F.w-36,L,36,'#b8b2a4');
  gr(F.x0,y0,900,F.w,'rgba(30,28,25,.25)');gr(F.x1-900,y0,900,F.w,'rgba(30,28,25,.25)');   // the ramps, coming down
  G.setLineDash([120,120]);gl([[F.x0,F.y],[F.x1,F.y]],'#d8cfa8',12);G.setLineDash([]);
  for(let k=0;k<16;k++){const dir=k%2?1:-1,u=(t*(dir>0?.022:.016)+k*.137)%1,x=dir>0?F.x0+u*L:F.x1-u*L,y=F.y+dir*F.w*.22,auto=k%3===0,l=auto?255:390,w2=auto?130:165;
   G.save();G.translate(x,y);G.beginPath();G.roundRect(-l/2,-w2/2,l,w2,30);G.fillStyle=auto?'#ffc41f':['#e8e2d8','#c0392b','#2f6f8f','#3a3a3a'][k%4];G.fill();gr(dir*(l/2-60)-(dir<0?30:0),-w2/2+14,30,w2-28,'#8fe0e8');G.restore()}
  G.save();G.translate(F.x0+2200,F.y);gt('SILK BOARD FLYOVER',0,16,54,'rgba(240,235,220,.35)');G.restore();G.restore()}
 if(area==='dharavi'&&inPoly(BLR,P.x,P.y)){const d=Math.min(...BLR.map((p,i)=>{const q=BLR[(i+1)%BLR.length];return segDist(P.x,P.y,p[0],p[1],q[0],q[1])})),a=Math.min(1,d/2500);   // the smog
  gr(camX,camY,W,H,`rgba(120,104,78,${.2*a})`);for(let i=0;i<6;i++)gd(camX+((i*397+t*30)%(W+800))-400,camY+((i*211)%H),300+i*40,`rgba(150,135,110,${.08*a})`)}}
// ---------- names ----------
function mainlandPlace(){const x=P.x,y=P.y,M=MAIN;
 const st=M.stations.find(s=>inside(x,y,s.hall,400));if(st)return st.name+' STATION';
 if(inPoly(APPA,x,y)){const T=M.towns.find(t=>t.key==='appa'),rd=T&&T.roads.find(q=>inside(x,y,q));return 'APPA HEIGHTS'+(rd?' · '+rd.name:'')}
 if(inside(x,y,FILMI)){if(inside(x,y,M.studioLot))return 'FILMI NAGAR · FILMISTAN STUDIOS';const T=M.towns.find(t=>t.key==='filmi'),rd=T&&T.roads.find(q=>inside(x,y,q));return 'FILMI NAGAR'+(rd?' · '+rd.name:'')}
 if(inPoly(BLR,x,y)){const T=M.towns.find(t=>t.key==='blr'),B='LITTLE BENGALURU';
  if(x>CALLC.x-100&&x<CALLC.x+CALLC.w+100&&y>CALLC.y-380&&y<CALLC.y+CALLC.h+100)return B+' · SAFE-NET GLOBAL';   // the scam call centre and its forecourt (js/scam.js)
  if(Math.hypot(x-13000,y+18500)<1400)return B+' · SILK BOARD JUNCTION';if(inPoly(M.lake.poly,x,y)||inside(x,y,M.lake.box,250))return B+' · BELLANDUR LAKE';if(inside(x,y,M.dump,150))return B+' · THE DUMP';
  const m=M.malls.find(q=>inside(x,y,q,500)||inside(x,y,q.lot,100));if(m)return m.name;const tp=T.techs.find(q=>inside(x,y,q))||T.lux.find(q=>inside(x,y,q));if(tp)return B+' · '+tp.name;
  if(T.sites.some(q=>inside(x,y,q)))return B+' · BUILDING SITE';const rd=T.roads.find(q=>inside(x,y,q));return B+(rd?' · '+rd.name:'')}
 if(((x-BARFI.x)/BARFI.rx)**2+((y-BARFI.y)/BARFI.ry)**2<1)return 'BARFI GAON';if(inPoly(HIMSHIKHAR,x,y))return 'HIMSHIKHAR RANGE';
 if(inPoly(JUHU,x,y))return 'JUHU BEACH';if(inside(x,y,JARI))return lanePlace(x,y,'JARI MARI','JARI MARI');if(inPoly(BEHRAM,x,y))return lanePlace(x,y,'BEHRAMPADA','BEHRAMPADA');if(inside(x,y,UDYOG))return 'UDYOG YARD';
 if(Math.hypot(x-CHECKPOINT.x,y-CHECKPOINT.y)<900||(MAIN.booth&&x>MAIN.booth.x-300&&x<MAIN.booth.x+MAIN.booth.w+300&&y>MAIN.booth.y-300&&y<MAIN.booth.y+MAIN.booth.h+300))return 'HIMSHIKHAR LODGE';
 for(const m of M.malls)if(inside(x,y,m,500)||inside(x,y,m.lot,100))return m.name;
 for(const d of M.dhabas)if(inside(x,y,d,500))return d.name;
 const rd=MROADS.find(q=>pathDist(q.pts,x,y)<q.w/2+40);if(rd)return 'MUMBAI · '+rd.name;
 const area=x<-6000?(y<-30000?'GOREGAON WEST':'VILE PARLE'):x<12000?(y<-30000?'GOREGAON':'MAROL'):x<26400?(y<-30000?'AAREY':'SAKI NAKA'):'GHATKOPAR';
 const kind=M.fields.some(f=>inside(x,y,f,60))||M.farmhouses.some(h=>inside(x,y,h.yard))?'farm':M.land.get(Math.floor(x/500)+','+Math.floor(y/500));
 return area+(kind==='farm'?' · FIELDS':kind==='scrub'?' · OPEN GROUND':'')}
// ---------- the minimap (G is the minimap, scaled to world units) ----------
function mainlandMinimap(){const M=MAIN;if(!M)return;
 G.save();G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,4300-GY0);G.clip();   // the sea round the mainland
 G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,WORLD.h-GY0);for(const p of [M.edge,EDGE,GOV.edge,COUNTRY?countryOutline():[]]){if(!p.length)continue;p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()}
 G.fillStyle='#2c5566';G.fill('evenodd');G.restore();
 G.save();polyPath(M.edge);G.clip();gr(GX0,GY0,WORLD.w-GX0,4400-GY0,'#a89c84');
 for(const g of M.grounds){polyPath(g.poly);G.fillStyle=g.kind==='rock'?'#8d8a84':g.kind==='snow'?'#eef2f4':g.kind==='sand'?'#e3cf98':g.kind==='lawn'||g.kind==='grass'?'#86a86a':g.kind==='dirt'?'#8a7660':g.col;G.fill()}
 for(const p of M.peaks)gd(p.x,p.y,p.r*.8,'#a3a09a');for(const p of M.peaks)gd(p.x,p.y,p.r*p.snow,'#f4f7f9');
 const fc={wheat:'#c8b46a',paddy:'#8fb46a',cane:'#7a9c5a',plough:'#a08a6a',fallow:'#b4a682',mustard:'#d8c85a',veg:'#86a86a'};for(const f of M.fields)gr(f.x,f.y,f.w,f.h,fc[f.crop]);
 for(const s of M.scrub)gr(s.x,s.y,s.w,s.h,'#b3a98c');
 for(const p of M.parks)gr(p.x,p.y,p.w,p.h,'#7a9c5a');for(const b of M.blds)gr(b.x,b.y,b.w,b.h,'#6e6252');
 for(const T of M.towns)if(!T.under)minimapTown(T);
 G.restore();mainlandMinimapRest()}
function mainlandMinimapRest(){const M=MAIN;G.save();polyPath(M.edge);G.clip();
 polyPath(M.lake.poly);G.fillStyle='#9fb8a8';G.fill();gr(M.dump.x,M.dump.y,M.dump.w,M.dump.h,'#6e5e46');
 for(const S of M.slums){for(const h of S.houses)gr(h.x,h.y,h.w,h.h,'#5a4a3c');lanesMap(S.name,S.gullies);for(const m of S.market)gl(m,'#cdb98f',MARKET_W)}
 {const g=M.golf;gr(g.x,g.y,g.w,g.h,'#7fa35a');for(const h of g.holes){gl([h.tee,h.green],'#98c470',600,'round');gd(h.green[0],h.green[1],320,'#b0d888')}for(const [x,y,rx,ry] of g.bunkers)ge(x,y,rx,ry,.3,'#e3cf98');ge(g.pond.x,g.pond.y,g.pond.rx,g.pond.ry,0,'#5f9fbf')}   // the golf course
 for(const q of [...M.bungalows,...M.studios,...M.sheds,...M.malls,...M.clinics,...M.stations.map(s=>s.hall),M.club.house,M.golf.house,BANK.hall])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 for(const rd of MROADS)gl(rd.pts,rd.kind?'#c9b68e':'#d8d0b8',rd.kind?rd.w:rd.w*1.4,'round');
 if(typeof NET!=='undefined'&&NET)for(const n of NET.ctl)if(n.ctl==='round'){gd(n.x,n.y,RN_OUTER+120,'#d8d0b8');gd(n.x,n.y,RN_ISLAND,'#7fa35a')}   // the roundabouts
 G.restore()}
function minimapTown(T){{polyPath(T.poly);G.fillStyle=T.style==='lux'?'#9cb47a':T.style==='blr'?'#8a8478':'#988c76';G.fill();for(const q of [...T.roads,...T.lanes])gr(q.x,q.y,q.w,q.h,'#d8d0b8');
  for(const p of [...T.plots,...T.lux])gr(p.x,p.y,p.w,p.h,T.style==='lux'?'#7a9c5a':'#7d7262');for(const p of T.lux)for(const t of p.towers)gr(t.x,t.y,t.w,t.h,'#fff4d6');
  for(const p of T.plots)for(const b of p.wings)gr(b.x,b.y,b.w,b.h,'#e8dcc0');for(const c of [...T.chawls,...T.infill])gr(c.x,c.y,c.w,c.h,'#6e6252');for(const g of T.gardens)gr(g.x,g.y,g.w,g.h,'#7a9c5a');
  for(const b of T.blds)gr(b.x,b.y,b.w,b.h,'#6e6252');for(const p of T.techs){gr(p.x,p.y,p.w,p.h,'#b8b2a4');for(const b of p.blocks)gr(b.x,b.y,b.w,b.h,'#7fb0c8')}for(const p of T.sites)gr(p.x,p.y,p.w,p.h,'#b89a6a');for(const c of T.lots)gr(c.x,c.y,c.w,c.h,'#7a6e58')}}
