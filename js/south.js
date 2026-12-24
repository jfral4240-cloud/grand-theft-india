// The south: the rest of the big Mumbai map, below Dharavi and Govandi, down to the South Terminus, plus the Sea Link.
// Traced from assets/mumbai-map.webp at 65 world px per map px (the same scale as Dharavi), then
// squeezed a little where the map says "not to scale". Numbered as on the map:
//  11 the Bandra-Worli Sea Link: a high-speed bridge from Link Road on the mainland, out over the sea and into Worli
//  14 Mahim: a middle-class town of housing societies and chawls round Shivaji Park's cricket maidan (west of Dharavi's railway wall)
//  15 Dhobi Ghat: the open-air laundry, rows of wash pens under lines of drying clothes (Western + Coastal interchange)
//  16 Antop Hill: a slum, a gully maze like Dharavi's (Central + Harbour interchange; no shop insides here)
//  17 Worli Dock: the old dock on the shore
//  18 Crawford Market: the old market hall, stalls all round it
//  20 Marine Drive: the seafront road, palms and a promenade, the Coastal line under it
//  21 C.S.T.: the great terminus, where the Central, Harbour and Coastal lines end (the "M" on the map)
//  22 the Gateway of India, on its plaza at the water; 23 Sassoon Dock, the fishing dock
// Between them, three towns built the way the mainland's are (js/mainland.js buildTown): Worli and Parel (middle class)
// and Fort (rich), with every road joined into the one network (js/roads.js) so the traffic, the lights, the roundabouts
// and the stop signs carry on south; corner shops with insides (js/corners.js); the Western, Central and Harbour lines
// carried south and the new Coastal (yellow) line, all underground, with a station building at every stop.
// mainlandBuild() calls southBuild() before it paints, so its towns, slum, stations, shops and trees are painted with the mainland's.
let SOUTH=null;
const SX=m=>7500+(m-1077)*65,SYm=m=>2900+(m-745)*65;   // map pixel -> world (the same as MAPX/MAPY, which load later)
const SL_KNOTS=[[178,1000],[-3000,2600],[-9500,4300],[-14600,7700],[-16900,11800],[-16300,16300],[-13200,19700],[-10200,22000],[-6400,22000]];
const roundPath=(K,cut)=>{const o=[K[0]],mids=[];for(let i=1;i<K.length-1;i++){const [ax,ay]=K[i-1],[bx,by]=K[i],[cx,cy]=K[i+1],l1=Math.hypot(bx-ax,by-ay),l2=Math.hypot(cx-bx,cy-by),t=Math.min(cut,l1*.45,l2*.45),
  p=[bx-(bx-ax)/l1*t,by-(by-ay)/l1*t],q=[bx+(cx-bx)/l2*t,by+(cy-by)/l2*t];for(let j=0;j<=8;j++){const u=j/8,v=1-u;o.push([v*v*p[0]+2*u*v*bx+u*u*q[0],v*v*p[1]+2*u*v*by+u*u*q[1]]);if(j===4)mids[i]=o.length-1}}
 o.push(K[K.length-1]);o.mids=mids;return o};   // swing a polyline's corners into gentle curves, like the real bridge
const SEA_LINK={id:'SL',name:'BANDRA-WORLI SEA LINK',w:1000,bridge:1,pts:roundPath(SL_KNOTS,2200)};
const MARINE=[[9500,32200],[9500,32900],[10900,34600],[12500,37800],[14000,41200],[15300,44700],[16500,47700],[18100,49800],[20500,51100],[23600,51700],[26000,52200],[27800,52200]];
const CAUSEWAY=[[29200,50300],[27800,52200],[26600,54400],[25300,55800],[25300,56360]];   // ends square in Sassoon Dock's gate
{const L=SEA_LINK.pts;let b=0;for(let k=1;k<L.length;k++){const n=Math.hypot(L[k][0]-L[k-1][0],L[k][1]-L[k-1][1]);if(n>b){b=n;SEA_LINK.longest=k}}}
const SROADS=[SEA_LINK,{id:'MD',name:'MARINE DRIVE',w:1000,pts:MARINE,sobo:1},{id:'CC',name:'COLABA CAUSEWAY',w:900,pts:CAUSEWAY,sobo:1}];   // sobo: South Bombay traffic (taxis and BEST buses, no autos), and lots of it
const ANTOP={x:16500,y:22500,w:9000,h:7000},SPARK={x:-6800,y:14000,w:2700,h:3200},DHOBI={x:-2400,y:23000,w:5000,h:4400};
const CRAWFORD={x:19000,y:35000,w:4800,h:3600},CST={x:20500,y:45600,w:6000,h:3500},GATEWAY={x:28900,y:50700,w:2400,h:2600},SASSOON={x:22900,y:56300,w:4800,h:4600};
const inSouth=(px,py)=>!!SOUTH&&(onSeaLink(px,py)||py>8000&&(inPoly(SOUTH.edge,px,py)||onJetty(px,py)));
const onJetty=(px,py)=>py>35000&&py<37900&&px>-3800&&px<300&&SOUTH.dock.jetties.some(j=>Math.abs(px-j.x)<j.w/2+20&&py>j.y0-50&&py<j.y1+j.w/2);   // Worli Koliwada's jetties, out over the water
const onSeaLink=(px,py)=>px<1000&&py<23000&&pathDist(SL_KNOTS,px,py)<SEA_LINK.w/2+1200&&pathDist(SEA_LINK.pts,px,py)<SEA_LINK.w/2+80;   // the nine knots first: cheap, and the curves never stray far from them
function southBuild(M,H){const r=prng(4545);
 // ---------- the shape of it ----------
 const D3=EDGE[3],D4=EDGE[4],D5=EDGE[5],D6=EDGE[6];   // Dharavi's south and west corners; Govandi's south edge is GOV.edge 4-5
 const coast=roughen([GOV.edge[4],[35645,22400],[33000,24800],[32100,28700],[33045,32800],[33695,38975],[33565,45475],[32525,50025],[31420,53600],[29015,55875],[28170,61400],
  [22515,61595],[21995,55875],[22100,52700],[20100,52200],[17200,50600],[15300,48000],[14000,44900],[12600,41200],[11000,37900],[9500,34800],[8900,33600],[4445,32600],[1500,33700],
  [-105,35500],[-2500,35300],[-4655,34750],[-6085,29225],[-6605,23375],[-7775,21425],[-10505,20125],[-10830,15575],[-9530,10245],[-2055,9855],D6],2.3);
 const edge=[...coast,D5,D4,D3,GOV.edge[5]];   // back along Dharavi's wall and Govandi's open edge (the shore starts at Govandi's harbour corner, so the two never cross)
 const says=edge.map(([a,b],i)=>{if(i>=coast.length-1){const k=i-coast.length+1;return k===0?'Western Railway tracks. Better not.':k<3?"Dharavi's south wall. The gates are the way in.":null}
  return a>26000?'The harbour. (Boats come in a later update.)':b<12500&&a>-9000?'Mahim Creek.':'The Arabian Sea.'});
 const S=SOUTH={edge,coast,says,lands:[edge],grounds:[],names:[],blds:[],docks:[],boats:[],huts:[],tea:[],stations:[],lamps:[]};
 fillPoly(edge,0);
 // Dharavi's wall along the south side, with gates where the roads come up to it; the railway wall stays shut
 for(const [a,b] of [[D3,D4],[D4,D5],[D5,D6]])fillCapsule(a[0],a[1],b[0],b[1],90,2);
 const dY=x=>x<D4[0]?D5[1]+(D4[1]-D5[1])*(x-D5[0])/(D4[0]-D5[0]):D4[1]+(D3[1]-D4[1])*(x-D4[0])/(D3[0]-D4[0]);   // Dharavi's south wall at x
 const top=(x,w)=>Math.max(dY(x),dY(x+w))+60;
 const gateAt=(gx)=>{const k=gx<D4[0]?4:3,[a,b]=EDGE[k],[c,d]=EDGE[k+1],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=uy,ny=-ux,gy=dY(gx);   // n points out of Dharavi
  let best=null,bd=1e9;for(const g2 of GULLIES.filter(g=>g.main)){const q=nearestOn(gx-nx*200,gy-ny*200,g2.a,g2.b),dd=Math.hypot(q.x-gx,q.y-gy);if(dd<bd&&dd>150&&inDharavi(q.x,q.y)){bd=dd;best=q}}
  const gate={x:gx,y:gy,ux:-ux,uy:-uy,nx,ny};M.dGates.push(gate);fillCapsule(gx-nx*120,gy-ny*120,gx+nx*420,gy+ny*420,170,0);
  if(best&&bd<1600){const g3={a:{x:gx-nx*100,y:gy-ny*100},b:best,w:160,main:1,seed:Math.floor(r()*1e6)};gate.gully=g3;fillCapsule(g3.a.x,g3.a.y,g3.b.x,g3.b.y,g3.w,0)}};
 for(const gx of [3700,9500,13900,20200])gateAt(gx);
 // ---------- the Sea Link: open over the water, railings along both sides ----------
 const L=SEA_LINK.pts;for(let k=1;k<L.length;k++){const [a,b]=L[k-1],[c,d]=L[k];fillCapsule(a,b,c,d,SEA_LINK.w-40,0);
  if(k>1&&k<L.length-1){const len=Math.hypot(c-a,d-b),nx=-(d-b)/len,ny=(c-a)/len;for(const o of [-1,1])fillCapsule(a+nx*o*520,b+ny*o*520,c+nx*o*520,d+ny*o*520,40,2)}}
 // ---------- the metro: the old lines carried south, and the Coastal line ----------
 const lineOf=col=>LINES.find(q=>q.col===col),re=(Lq,pts)=>{Lq.path.pop();Lq.path.push(...pts);Lq.len=lenOf(Lq.path)};
 re(lineOf('#e8452c'),[[-430,25200],[-1500,33600]]);
 re(lineOf('#2f7bff'),[[19000,24600],[21540,27405],[21400,36800],[23500,47300]]);
 re(lineOf('#2ea84a'),[[21540,27405],[28000,31500],[28200,40000],[26500,45500],[23500,47300]]);
 const yel=[[-430,25200],[4000,29800],[9800,35000],[15500,41000],[18800,44800],[23500,47300]];LINES.push({path:yel,col:'#f2b705',trains:[[1,0],[-1,20000]],len:lenOf(yel)});
 const ST=[
  {name:'DHOBI GHAT',x:-430,y:25200,key:'slDhobi',hall:{x:-1100,y:27520,w:1000,h:560},door:'s',sign:'धोबी घाट DHOBI GHAT',evade:{zone:.14,speed:1.5}},
  {name:'WORLI DOCK',x:-1500,y:33600,key:'slWorli',hall:{x:-2000,y:33300,w:1000,h:560},door:'s',sign:'वरळी WORLI DOCK',evade:{zone:.14,speed:1.5}},
  {name:'ANTOP HILL',x:21540,y:27405,key:'slAntop',hall:{x:21000,y:22700,w:1000,h:560},door:'n',sign:'अँटॉप हिल ANTOP HILL',evade:{zone:.26,speed:1}},
  {name:'CRAWFORD MARKET',x:21400,y:36800,key:'slCrawford',hall:{x:25200,y:35600,w:1000,h:560},door:'w',sign:'क्रॉफर्ड CRAWFORD MARKET',evade:{zone:.14,speed:1.5}},
  {name:'MARINE LINES',x:15500,y:41000,key:'slMarine',hall:{x:15300,y:40500,w:1000,h:560},door:'n',sign:'मरीन लाइन्स MARINE LINES',evade:{zone:.08,speed:2.1}},
  {name:'C.S.T.',x:23500,y:47300,key:'slCST',hall:{...CST},door:'s',sign:'सी.एस.टी. C.S.T.',evade:{zone:.14,speed:1.5},grand:1}];
 for(const st of ST){const on=LINES.filter(q=>pathDist(q.path,st.x,st.y)<5),Lq=on[0];let ang=0,best=1e9;
  for(let k=1;k<Lq.path.length;k++){const d=segDist(st.x,st.y,Lq.path[k-1][0],Lq.path[k-1][1],Lq.path[k][0],Lq.path[k][1]);if(d<best){best=d;ang=Math.atan2(Lq.path[k][1]-Lq.path[k-1][1],Lq.path[k][0]-Lq.path[k-1][0])}}
  const d=doorOf(st.hall,st.door),s={...st,lines:[],ang,cols:on.map(q=>q.col),door:{x:d.x,y:d.y},out:{x:d.x+d.ox*230,y:d.y+d.oy*230,dir:Math.atan2(d.oy,d.ox)}};
  M.stations.push(s);S.stations.push(s);fillRect(s.hall,2)}
 const hallOf=k=>ST.find(s=>s.key===k).hall;
 // ---------- the towns ----------
 const RD=(o)=>({kerb:110,median:0,...o});
 const worli=[[-6400,20600],[2000,20600],[D5[0],D5[1]],[10100,dY(10100)],[10100,32200],[8900,32200],[8700,32400],[4400,31700],[1500,32700],[200,33000],[-2600,32900],[-4500,32900],[-5300,29200],[-5800,23400],[-6400,23000]];
 const parel=[[10100,dY(10100)],[D4[0],D4[1]],[D3[0],D3[1]],[GOV.edge[5][0],GOV.edge[5][1]],[31000,18175+(31000-29795)*1950/10400],[31000,34200],[11500,34200],[10100,31600]];
 const fort=[[11600,34200],[31600,34200],[31600,50300],[19800,50300],[18700,49000],[17410,47290],[16200,44290],[14910,40790],[13410,37390]];
 const WR={annie:RD({x:-6400,y:21600,w:16500,h:800,kerb:120,median:80,name:'DR. ANNIE BESANT ROAD'}),kadam:RD({x:-5350,y:28200,w:15450,h:700,kerb:100,name:'GANPATRAO KADAM MARG'}),
  pandu:RD({x:-3900,y:20600,w:700,h:12300,v:1,kerb:100,name:'PANDURANG BUDHKAR MARG',light:1}),senapati:RD({x:3300,y:top(3300,800),w:800,h:31800-top(3300,800),v:1,name:'SENAPATI BAPAT MARG'}),
  tulsi:RD({x:8900,y:top(8900,1200),w:1200,h:32200-top(8900,1200),v:1,kerb:150,median:100,name:'TULSI PIPE ROAD'}),
  ranade:RD({x:-700,y:20450,w:600,h:1300,v:1,kerb:90,name:'RANADE ROAD',light:1})};   // Mahim's Ranade Road carries on down to Annie Besant Road
 const PR={lalbaug:RD({x:10100,y:21600,w:20900,h:800,kerb:120,median:80,name:'LALBAUG ROAD'}),byculla:RD({x:10100,y:30300,w:20900,h:800,kerb:120,name:'BYCULLA ROAD'}),
  carnac:RD({x:10100,y:33500,w:20900,h:700,kerb:100,name:'CARNAC BUNDER ROAD'}),ambedkar:RD({x:13400,y:top(13400,1000),w:1000,h:34200-top(13400,1000),v:1,kerb:130,median:100,name:'DR. AMBEDKAR ROAD'}),
  antop:RD({x:19800,y:top(19800,800),w:800,h:22400-top(19800,800),v:1,kerb:100,name:'ANTOP HILL ROAD',light:1}),baigan:RD({x:26400,y:16719,w:600,h:34200-16719,v:1,kerb:60,name:'BAIGANWADI ROAD',light:1}),
  mello:RD({x:28600,y:17895,w:1200,h:34200-17895,v:1,kerb:150,median:60,name:"P. D'MELLO ROAD"})};
 const FR={lt:RD({x:13000,y:39500,w:18600,h:900,kerb:120,median:100,name:'LOKMANYA TILAK MARG',jam:1}),hutatma:RD({x:15000,y:44500,w:16600,h:800,kerb:110,name:'HUTATMA CHOWK ROAD',light:1,jam:1}),
  bhagat:RD({x:17500,y:49400,w:14100,h:800,kerb:120,median:80,name:'SHAHID BHAGAT SINGH ROAD',jam:1}),dn:RD({x:24200,y:34200,w:800,h:44500-34200,v:1,kerb:110,name:'D.N. ROAD',jam:1}),
  mello:RD({x:28600,y:34200,w:1200,h:50300-34200,v:1,kerb:150,median:60,name:"P. D'MELLO ROAD"})};
 const allRoads=[...Object.values(WR),...Object.values(PR),...Object.values(FR)],onRoad=(x,y,m)=>allRoads.some(q=>inside(x,y,q,m))||SROADS.some(q=>pathDist(q.pts,x,y)<q.w/2+m);
 // the side roads that join Fort's (and Carnac Bunder Road's) west ends to Marine Drive
 const linkMD=(q,poly)=>{const cy=q.y+q.h/2;let x0=null;for(let x=q.x;x<q.x+q.w;x+=40)if(inPoly(poly,x,cy)){x0=x+200;break}if(x0===null)return;
  const pr=rnProj(MARINE,x0,cy);SROADS.push({id:'LK',name:'',hide:1,w:q.h,pts:[[pr.x,pr.y],[x0,cy]],sobo:poly===fort?1:0})};
 S.FR=FR;linkMD(PR.carnac,parel);for(const q of [FR.lt,FR.hutatma,FR.bhagat])linkMD(q,fort);
 // Parel: the mall, the hospital, the gun shop; Antop Hill sits in the middle of it
 const pm={x:15000,y:18400,w:3300,h:1500,front:'s',name:'LALBAUG CENTRAL MALL',seed:63};pm.lot={x:14800,y:19950,w:3700,h:1500};pm.cars=H.lotCars(pm.lot,63);H.mall(pm);
 const ph={x:22000,y:31500,w:1700,h:1250,front:'n',name:'PAREL GENERAL HOSPITAL',seed:13};ph.amb={x:23800,y:31700,w:180,h:420};H.clinic(ph);
 const pa={x:11000,y:22600,w:900,h:520,front:'n',name:'CHOR BAZAAR ARMS'};H.armsShop(pa,'ARMS','CHOR BAZAAR ARMS');
 const fh={x:25600,y:40700,w:1700,h:1250,front:'n',name:'ST. GEORGE HOSPITAL',seed:21};fh.amb={x:27400,y:40900,w:180,h:420};H.clinic(fh);
 const town=(T)=>{T.under=1;H.town(T)};
 town({key:'worli',label:'WORLI',style:'mid',seed:8181,poly:worli,margin:100,roads:Object.values(WR),lanes:[{x:-3200,y:30600,w:6500,h:500}],
  landmarks:[DHOBI,hallOf('slDhobi'),{x:-4600,y:20600,w:2100,h:400}],obstacles:[]});
 town({key:'parel',label:'PAREL',labelAt:[24500,29200],style:'mid',seed:8282,poly:parel,margin:100,roads:Object.values(PR),lanes:[{x:14400,y:26200,w:2100,h:500},{x:25500,y:26150,w:900,h:500}],
  landmarks:[ANTOP,{x:pm.lot.x,y:pm.y,w:pm.lot.w,h:pm.lot.y+pm.lot.h-pm.y},ph,ph.amb,pa],obstacles:[]});
 town({key:'fort',label:'FORT',style:'blr',seed:8383,poly:fort,margin:80,roads:Object.values(FR),lanes:[],names:['KALA GHODA HOUSE','HORNIMAN TERRACE','ART DECO HOUSE','CUFFE CHAMBERS','NARIMAN COURT','DALAL STREET HOUSE','FLORA FOUNTAIN BLDG','BALLARD ESTATE','RAMPART ROW HOUSE','APOLLO CHAMBERS'],   // the old business district: packed, busy, jammed
 
  landmarks:[CRAWFORD,CST,hallOf('slCrawford'),hallOf('slMarine'),fh,fh.amb],obstacles:[]});
 // ---------- Antop Hill: a gully maze right up to the station door ----------
 M.slums.push(mazeSlum(M,{name:'ANTOP HILL',poly:rectPoly(ANTOP),box:ANTOP,seed:7272,onRoad,inR:inSouth,keep:[{x:20400,y:22500,w:2200,h:1400}],solid:[hallOf('slAntop')],
  market:[[[16550,26450],[19000,26300],[21500,26600],[25450,26400]],[[21500,23800],[21300,25200],[21500,26600]]],katta:'PAPPU PUNCTURE WALA',places:[{name:'ANTOP HILL STATION',x:21500,y:22640}],
  lanes:[{name:'TOPI GULLY',via:[[18500,22800],[18500,29200]]},{name:'KHADI GULLY',via:[[23800,22800],[23800,29200]]},{name:'NAVI GULLY',via:[[16800,24500],[25200,24500]]},{name:'DHABA GULLY',via:[[16800,27850],[25200,27850]]}]}));
 // ---------- Mahim: a middle-class town between Dharavi's railway wall and the sea, round Shivaji Park ----------
 {const mahim=[[-9300,10650],[-2100,10250],[350,12550],[2250,17950],[1900,20600],[-6400,20600],[-10100,19850],[-10350,15600]];
  const MR={cadell:RD({x:-9600,y:13000,w:10100,h:800,kerb:120,median:80,name:'CADELL ROAD'}),gokhale:RD({x:-10000,y:17400,w:11800,h:800,kerb:120,name:'GOKHALE ROAD'}),
   lj:RD({x:-3900,y:10500,w:700,h:10100,v:1,kerb:100,name:'L.J. ROAD'}),keluskar:RD({x:-7600,y:10900,w:600,h:9300,v:1,kerb:90,name:'KELUSKAR ROAD',light:1}),
   ranade:RD({x:-700,y:11700,w:600,h:8800,v:1,kerb:90,name:'RANADE ROAD',light:1})};
  const SP=SPARK;S.spark={...SP,pitches:[],nets:[]};for(let i=0;i<3;i++)for(let j=0;j<2;j++)S.spark.pitches.push({x:SP.x+520+i*800,y:SP.y+700+j*1500,w:110,h:420,ang:(i+j)%2?.06:-.04});
  for(let x=SP.x+260;x<SP.x+SP.w-200;x+=420)for(const y of [SP.y+180,SP.y+SP.h-180]){if(Math.abs(x-(SP.x+SP.w/2))<300)continue;M.trees.push({x,y,r:150+r()*60,seed:Math.floor(r()*1e6)})}   // shade trees along the railings
  for(const y of [SP.y+400,SP.y+SP.h-400])for(const x of [SP.x+180,SP.x+SP.w-180])M.trees.push({x,y,r:170,seed:Math.floor(r()*1e6)});
  town({key:'mahim',label:'MAHIM',labelAt:[-2000,15600],style:'mid',seed:8484,poly:mahim,margin:100,roads:Object.values(MR),lanes:[{x:-7000,y:11900,w:3100,h:500},{x:-3200,y:15300,w:2500,h:500}],
   landmarks:[SP],obstacles:[],names:['SAGAR DARSHAN CHS','MAHIM SEA VIEW','KOHINOOR CHS','SHIVAJI PARK HSG','RAJ MAHAL CHS','SHANTI KUNJ','GOKUL NIWAS','SAI KRUPA CHS','MANGAL MURTI CHS','DADAR MANSION']});
  for(let i=0;i<60;i++){const x=-10200+r()*12000,y=10400+r()*10000;if(!inPoly(edge,x,y)||inPoly(mahim,x,y)||inPoly(worli,x,y)||M.trees.some(t=>Math.hypot(t.x-x,t.y-y)<500))continue;   // palms along the shore
   const dx=Math.min(...[[D6,D5]].map(([a,b])=>segDist(x,y,a[0],a[1],b[0],b[1])));if(dx<400)continue;M.trees.push({x,y,r:170+r()*90,seed:Math.floor(r()*1e6)})}
  S.grounds.push({poly:[[-10900,9900],[2600,9900],[2600,20600],[-10900,20600]],col:'#6f8a4a',kind:'lawn'});
  M.blips.push([{x:SP.x+SP.w/2,y:SP.y+SP.h/2},'sight','SHIVAJI PARK',1])}
 // ---------- Dhobi Ghat: rows of concrete wash pens, a walkway between every two rows, washing on the lines ----------
 {const D=DHOBI;S.pens=[];S.lines=[];for(let y=D.y+300;y<D.y+D.h-500;y+=560)for(let x=D.x+250;x<D.x+D.w-300;x+=330){if(Math.abs(x-(D.x+D.w/2))<260)continue;const p={x,y,w:260,h:240,seed:Math.floor(r()*1e6)};S.pens.push(p);fillRect(p,2)}
  for(let y=D.y+580;y<D.y+D.h-300;y+=560)S.lines.push([[D.x+150,y],[D.x+D.w-150,y+(r()-.5)*60]]);
  M.blips.push([{x:D.x+D.w/2,y:D.y+D.h},'sight','DHOBI GHAT',1])}
 // ---------- Crawford Market: the hall with its clock tower, two proper shops in its front, stalls round the rest ----------
 {const C=CRAWFORD;S.crawford={...C,hall:{x:C.x+500,y:C.y+500,w:C.w-1000,h:C.h-1100}};fillRect(S.crawford.hall,2);S.stalls=[];
  for(let x=C.x+150;x<C.x+C.w-200;x+=300)for(const y of [C.y+150,C.y+C.h-420])if(r()<.85){const s={x,y,w:220,h:180,seed:Math.floor(r()*1e6)};S.stalls.push(s);fillRect(s,2)}
  const sh=S.crawford.hall;S.crawford.shops=[H.shopAt(sh.x+sh.w*.3,sh.y+sh.h+70,'KIRANA','shop','CRAWFORD DRY FRUIT STORE'),H.shopAt(sh.x+sh.w*.7,sh.y+sh.h+70,'SWEETS','food','MARKET MITHAI HOUSE')];
  for(const s of S.crawford.shops){s.ux=0;s.uy=-1}
  M.blips.push([{x:C.x+C.w/2,y:C.y},'sight','CRAWFORD MARKET',1])}
 // ---------- Marine Drive: palms along the sea wall, lamps along the promenade ----------
 for(let s=1200;s<lenOf(MARINE)-1600;s+=760){const p=along(MARINE,s),nx=-Math.sin(p.ang),ny=Math.cos(p.ang),x=p.x+nx*820,y=p.y+ny*820;if(!inPoly(edge,x,y)||worldBlocked(x,y,40))continue;
  if(Math.floor(s/760)%2)M.palms.push({x,y,r:200+r()*50,seed:Math.floor(r()*1e6)});else S.lamps.push({x:p.x+nx*650,y:p.y+ny*650})}
 // ---------- Worli Dock: the apron and the dock office ----------
 // Worli Koliwada: a working port for the small boats of the local Koli fishermen. A lane in off Pandurang Budhkar Marg,
 // the fish stall and the net-and-rope store, the open auction shed, the ice factory, bombil drying on bamboo racks,
 // nets spread out for mending, a boat hauled up on the slipway, and four jetties crowded with machwas
 {const K=S.dock={apron:{x:-4400,y:33100,w:4700,h:2300}};
  SROADS.push({id:'WK',name:'KOLIWADA LANE',w:700,pts:[[-3550,32850],[-3550,34100]],sobo:0,koli:1});   // joined into the road network like any other (js/roads.js)
  K.fish={x:-3050,y:33150,w:720,h:460,col:'#1f8a8a'};K.store={x:-800,y:33150,w:640,h:440,col:'#c0392b'};K.ice={x:-550,y:33780,w:760,h:560};K.tempo={x:-1110,y:33980,w:300,h:170};
  K.shed={x:-3000,y:34120,w:2350,h:900};K.slip={x:-4330,y:34350,w:380,h:900};K.racks=[];K.nets=[];K.jetties=[];K.moored=[];K.crates=[];
  for(const b of [K.fish,K.store,K.ice,K.tempo])fillRect(b,2);
  K.pillars=[];for(let x=K.shed.x+60;x<=K.shed.x+K.shed.w-60;x+=(K.shed.w-120)/5)for(const y of [K.shed.y+60,K.shed.y+K.shed.h-60]){K.pillars.push([x,y]);fillCircle(x,y,34,2)}
  for(let y=33250;y<34200;y+=230)K.racks.push({x:-4330,y,w:360,h:60});for(const q of K.racks)fillRect(q,2);   // bamboo racks, bombil hung out to dry
  for(const [x,y,w,h,c] of [[-560,34480,700,420,'#2e8a4a'],[-420,34960,560,300,'#d35400'],[-2550,35080,900,170,'#1f5fa8']])K.nets.push({x,y,w,h,c});
  for(let i=0;i<14;i++)K.crates.push({x:K.shed.x+200+r()*(K.shed.w-400),y:K.shed.y+250+r()*(K.shed.h-500),c:['#1f5fa8','#c0392b','#2e8a6a','#f1c40f'][i%4],a:r()*.6-.3});
  for(const x of [-3500,-2300,-1100,50]){const j={x,y0:35200,y1:37700,w:240};K.jetties.push(j);fillCapsule(x,j.y0,x,j.y1,j.w,0);
   for(const side of [-1,1])for(let y=j.y0+350;y<j.y1-150;y+=430)if(r()<.85&&!(x===50&&side===1&&y>36300))K.moored.push({x:x+side*(j.w/2+95),y,ang:Math.PI/2+side*(.08+r()*.12),l:460+r()*120,seed:Math.floor(r()*1e6),side})}
  K.sailing=[0,1,2,3].map(i=>({t:i/4,seed:900+i*37,l:500}));   // boats going out to the fishing grounds and coming home
  const fs=H.shopAt(K.fish.x+K.fish.w/2,K.fish.y+K.fish.h+70,'FISH','food','KOLIWADA FISH STALL');fs.ux=0;fs.uy=1;fs.keeper='SUNANDA TAI';
  const ks=H.shopAt(K.store.x+K.store.w/2,K.store.y+K.store.h+70,'KIRANA','shop','KOLI NET & GENERAL STORE');ks.ux=0;ks.uy=1;ks.keeper='VITTHAL KAKA';
  M.blips.push([{x:-1700,y:34600},'boat','WORLI FISHING PORT',1])}
 // ---------- the Gateway of India, its plaza, the old hotel beside it ----------
 {const Gt=GATEWAY;S.gate={...Gt,arch:{x:Gt.x+Gt.w-1350,y:Gt.y+Gt.h-1100,w:1150,h:720},hotel:{x:28000,y:53600,w:1600,h:1200}};const A=S.gate.arch;
  fillRect({x:A.x,y:A.y,w:300,h:A.h},2);fillRect({x:A.x+A.w-300,y:A.y,w:300,h:A.h},2);fillRect(S.gate.hotel,2);
  const hs=H.shopAt(S.gate.hotel.x+S.gate.hotel.w/2,S.gate.hotel.y-70,'CAFE','food','SEA LOUNGE CAFE');hs.ux=0;hs.uy=1;
  for(let i=0;i<8;i++)M.palms.push({x:Gt.x+150+(i%4)*(Gt.w-300)/3,y:Gt.y+(i<4?120:Gt.h-120),r:190,seed:900+i});
  M.blips.push([{x:A.x+A.w/2,y:A.y},'sight','GATEWAY OF INDIA',1])}
 // ---------- Sassoon Dock: fish sheds, ice, crates, boats at the walls ----------
 {const D=SASSOON;S.sassoon={...D,sheds:[{x:D.x+400,y:D.y+700,w:1700,h:1000},{x:D.x+2600,y:D.y+700,w:1700,h:1000},{x:D.x+400,y:D.y+2300,w:1700,h:900},{x:D.x+2600,y:D.y+2300,w:1700,h:900}],crates:[],canteen:{x:D.x+1800,y:D.y+3700,w:900,h:600}};
  const Q=S.sassoon,gx=D.x+D.w/2;for(const [a,b,c,d] of [[D.x,D.y,gx-450,D.y],[gx+450,D.y,D.x+D.w,D.y],[D.x,D.y,D.x,D.y+1200],[D.x,D.y+1700,D.x,D.y+D.h],[D.x+D.w,D.y,D.x+D.w,D.y+D.h],[D.x,D.y+D.h,D.x+D.w,D.y+D.h]])fillCapsule(a,b,c,d,50,2);
  for(const s of Q.sheds)fillRect(s,2);fillRect(Q.canteen,2);
  for(let i=0;i<26;i++){const c={x:D.x+300+r()*(D.w-700),y:D.y+300+r()*(D.h-700),w:120,h:100,col:['#2f6f8f','#c0392b','#e8e2d8','#d4b106'][i%4]};if([...Q.sheds,Q.canteen].some(s=>hit(c,s,140))||Q.crates.some(o=>hit(c,o,60)))continue;Q.crates.push(c);fillRect(c,2)}
  const cs=H.shopAt(Q.canteen.x+Q.canteen.w/2,Q.canteen.y-70,'CAFE','food','SASSOON CHAI CANTEEN');cs.ux=0;cs.uy=1;
  for(let y=D.y+500;y<D.y+D.h-300;y+=700){S.boats.push({x:21500-(y%1400?0:250),y,ang:Math.PI/2+(r()-.5)*.3,l:700,seed:Math.floor(r()*1e6)});S.boats.push({x:28900+((y/700)%2?120:-60)-(y-56300)*.13,y,ang:Math.PI/2+(r()-.5)*.3,l:700,seed:Math.floor(r()*1e6)})}
  M.blips.push([{x:gx,y:D.y},'sight','SASSOON DOCK',1])}
 // ---------- Colaba: the old buildings between Marine Drive, the Causeway and the docks ----------
 {const free=q=>inPoly(edge,q.x,q.y)&&inPoly(edge,q.x+q.w,q.y+q.h)&&inPoly(edge,q.x+q.w,q.y)&&inPoly(edge,q.x,q.y+q.h)&&!SROADS.some(o=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(o.pts,q.x+u*q.w,q.y+v*q.h)<o.w/2+260))
   &&![GATEWAY,SASSOON,S.gate.hotel,...M.stations.map(s=>s.hall)].some(o=>hit(q,o,300))&&!inPoly(fort,q.x+q.w/2,q.y+q.h/2)&&Math.min(...coastD(q))>500;
  const coastD=q=>[[q.x,q.y],[q.x+q.w,q.y+q.h],[q.x+q.w,q.y],[q.x,q.y+q.h]].map(([a,b])=>Math.min(...coast.map((p,i)=>i?segDist(a,b,coast[i-1][0],coast[i-1][1],p[0],p[1]):1e9)));
  for(let y=50500;y<56000;y+=900+r()*200)for(let x=19800;x<31000;x+=1000+r()*200){const q={x,y,w:700+r()*200,h:560+r()*200};if(!free(q))continue;
   const b={...q,kind:r()<.3?'tile':'flat',face:r()<.5?'up':'down',seed:Math.floor(r()*1e6),floors:2+Math.floor(r()*4)};M.blds.push(b);fillRect(b,2)}}
 // ---------- names on the map ----------
 const c=q=>[q.x+q.w/2,q.y+q.h/2];
 S.names.push(['SHIVAJI PARK',...c(SPARK)],['DHOBI GHAT',...c(DHOBI)],['WORLI KOLIWADA',-1700,38900],['CRAWFORD MARKET',...c(CRAWFORD)],['MARINE DRIVE',13200,42000],['C.S.T.',...c(CST)],
  ['GATEWAY OF INDIA',...c(GATEWAY)],['SASSOON DOCK',...c(SASSOON)],['COLABA',24500,53500],['BANDRA-WORLI SEA LINK',-15000,14000]);
 // ---------- painting ----------
 const sb=polyBox(edge);for(const box of [sb])for(let cx=Math.floor(box.x/2048)*2048;cx<box.x+box.w;cx+=2048)for(let cy=Math.floor(box.y/2048)*2048;cy<box.y+box.h;cy+=2048){const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.3,draw:()=>drawSouthChunk(ch)})}
 for(const rd of SROADS){if(rd.bridge)continue;for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c2,d]=rd.pts[k],bx={x:Math.min(a,c2)-rd.w,y:Math.min(b,d)-rd.w,w:Math.abs(c2-a)+rd.w*2,h:Math.abs(d-b)+rd.w*2};
  for(const [layer,part] of [[7.32,0],[7.33,1],[7.34,2]])add({...bx,layer,draw:()=>drawMRoad(rd,k,part)})}}
 for(let k=1;k<L.length;k++){const [a,b]=L[k-1],[c2,d]=L[k],bx={x:Math.min(a,c2)-900,y:Math.min(b,d)-900,w:Math.abs(c2-a)+1800,h:Math.abs(d-b)+1800};for(let f=0;f<5;f++)add({...bx,layer:9.04+f*.002,draw:()=>drawSeaLink(k,f)})}   // painted in passes, so each segment's rounded ends tuck under its neighbour's deck
 {const pi=L.mids[4],p=S.pylon={x:L[pi][0],y:L[pi][1],s:lenOf(L.slice(0,pi+1))};add({x:p.x-3200,y:p.y-3200,w:6400,h:6400,layer:9.07,draw:drawPylon})}
 add({...grow(ANTOP,60),layer:7.365,draw:()=>drawAntopGround()});
 add({...grow(SPARK,200),layer:7.45,draw:drawShivajiPark});
 add({...grow(DHOBI,200),layer:7.45,draw:drawDhobiGround});add({...grow(DHOBI,200),layer:7.7,draw:drawDhobiLines});
 add({...grow(CRAWFORD,200),layer:7.6,draw:drawCrawford});
 {const K=S.dock;add({...grow(K.apron,200),layer:7.45,draw:drawWorliDock});add({...grow(K.apron,200),layer:7.62,draw:drawKoliwada});add({...grow(K.shed,200),layer:7.78,draw:drawAuctionRoof});
  for(const j of K.jetties)add({x:j.x-400,y:j.y0-200,w:800,h:j.y1-j.y0+600,layer:9.05,draw:()=>drawJetty(j)});
  add({x:-5200,y:35000,w:4200,h:4300,layer:9.04,draw:drawBreakwater})}
 add({...grow(GATEWAY,400),layer:7.45,draw:drawGatewayPlaza});add({...grow(GATEWAY,400),layer:7.7,draw:drawGateway});add({...grow(S.gate.hotel,200),layer:7.6,draw:drawHotel});
 add({...grow(SASSOON,200),layer:7.45,draw:drawSassoonGround});add({...grow(SASSOON,200),layer:7.6,draw:drawSassoon});
 for(const b of S.boats)add({x:b.x-500,y:b.y-500,w:1000,h:1000,layer:9.06,draw:()=>drawBoat(b)});
 for(const q of S.lamps)add({x:q.x-80,y:q.y-80,w:160,h:160,layer:7.66,draw:()=>{gd(q.x+10,q.y+12,22,'rgba(0,0,0,.25)');gd(q.x,q.y,20,'#3a3f44');gd(q.x,q.y,11,'#fff2c0')}});
 }
// ---------- the doors, the walls, the names ----------
function southWalls(x,y){if(!SOUTH)return null;if(inPoly(SOUTH.edge,x,y))return{poly:SOUTH.edge,says:SOUTH.says};return null}
function southZone(x,y){const S=SOUTH;
 if(inside(x,y,ANTOP,300)||inside(x,y,SPARK,200)||inside(x,y,DHOBI,200)||inside(x,y,SASSOON,300)||inside(x,y,CRAWFORD,200))return null;
 const T=MAIN.towns.find(T=>T.under&&inPoly(T.poly,x,y));if(T)return{key:T.key,style:T.style==='lux'?'lux':'mid',cap:T.style==='blr'?12:T.style==='lux'?9:7,T};
 if(y>50300)return{key:'COLABA',style:'mid',cap:5};return null}
function southPlace(){const x=P.x,y=P.y,S=SOUTH;
 const st=S.stations.find(s=>inside(x,y,s.hall,400));if(st)return st.name==='C.S.T.'?'C.S.T. · SOUTH TERMINUS':st.name+' STATION';
 if(onSeaLink(x,y))return 'BANDRA-WORLI SEA LINK';
 if(inside(x,y,SPARK,100))return 'MAHIM · SHIVAJI PARK';
 if(inside(x,y,DHOBI,150))return 'WORLI · DHOBI GHAT';if(inside(x,y,ANTOP))return lanePlace(x,y,'ANTOP HILL','ANTOP HILL');if(inside(x,y,CRAWFORD,300))return 'FORT · CRAWFORD MARKET';
 if(inside(x,y,GATEWAY,300))return 'COLABA · GATEWAY OF INDIA';if(inside(x,y,SASSOON,200))return 'COLABA · SASSOON DOCK';{const K=S.dock;if(onJetty(x,y))return 'WORLI KOLIWADA · JETTY';if(inside(x,y,K.apron,250)){if(inside(x,y,K.shed,80))return 'WORLI KOLIWADA · FISH AUCTION';if(inside(x,y,K.ice,200))return 'WORLI KOLIWADA · ICE FACTORY';if(inside(x,y,K.fish,250))return 'WORLI KOLIWADA · KOLIWADA FISH STALL';if(inside(x,y,K.store,250))return 'WORLI KOLIWADA · KOLI NET & GENERAL STORE';if(K.nets.some(n=>inside(x,y,n,150)))return 'WORLI KOLIWADA · NET YARD';if(x<-3900)return 'WORLI KOLIWADA · DRYING RACKS';return 'WORLI KOLIWADA'}}
 for(const m of MAIN.malls)if(inside(x,y,m,500)||inside(x,y,m.lot,100))return m.name;
 const rd=SROADS.find(q=>q.name&&pathDist(q.pts,x,y)<q.w/2+40);if(rd)return rd.name;
 const T=MAIN.towns.find(T=>T.under&&inPoly(T.poly,x,y));if(T){const q=T.roads.find(q=>inside(x,y,q));return T.label+(q?' · '+q.name:'')}
 if(x<2600&&y<20600)return 'MAHIM BEACH';return y>50000?'COLABA':'SOUTH MUMBAI'}
function southPeople(){const S=SOUTH;if(!S)return;const r=prng(4646),add2=(a,b,o={})=>{if(inSouth(a.x,a.y)&&inSouth(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18))PEOPLE.push({a,b,...look(),...o})};
 for(const rd of SROADS){if(rd.bridge||!rd.name)continue;const len=lenOf(rd.pts);for(let s=500;s<len-900;s+=900+r()*900){const p=along(rd.pts,s),q=along(rd.pts,s+600+r()*500),side=r()<.5?1:-1,o=side*(rd.w/2-45);
  add2({x:p.x+Math.sin(p.ang)*o,y:p.y-Math.cos(p.ang)*o},{x:q.x+Math.sin(q.ang)*o,y:q.y-Math.cos(q.ang)*o})}}
 for(let s=800;s<lenOf(MARINE)-1200;s+=380){const p=along(MARINE,s),q=along(MARINE,s+500+r()*500),o=720;add2({x:p.x-Math.sin(p.ang)*o,y:p.y+Math.cos(p.ang)*o},{x:q.x-Math.sin(q.ang)*o,y:q.y+Math.cos(q.ang)*o},{v:28+r()*25})}   // the evening walk along the sea wall
 {const K=S.spark;for(const p of K.pitches){add2({x:p.x,y:p.y-40},{x:p.x,y:p.y+p.h+40},{v:70,shirt:'#f4f0e4'});for(let n=0;n<5;n++){const x=p.x+(r()-.5)*700,y=p.y+p.h/2+(r()-.5)*700;add2({x,y},{x:x+(r()-.5)*300,y:y+(r()-.5)*300},{v:40,shirt:r()<.5?'#f4f0e4':undefined})}}   // gully cricket: a batsman running between the wickets, fielders round each pitch
  for(let n=0;n<30;n++){const t=r()*2*(K.w+K.h),side=t<K.w?0:t<K.w+K.h?1:t<2*K.w+K.h?2:3,x=side===0?K.x+t:side===1?K.x+K.w-120:side===2?K.x+t-K.w-K.h:K.x+120,y=side===0?K.y+120:side===1?K.y+t-K.w:side===2?K.y+K.h-120:K.y+K.h/2;
   add2({x:Math.max(K.x+120,Math.min(K.x+K.w-120,x)),y},{x:Math.max(K.x+120,Math.min(K.x+K.w-120,x+(side%2?0:800))),y:y+(side%2?800:0)},{v:35})}}   // the evening walk round the maidan
 for(let n=0;n<22;n++){const y=DHOBI.y+300+Math.floor(r()*7)*560+290,x=DHOBI.x+200+r()*(DHOBI.w-1000);add2({x,y},{x:x+400+r()*500,y},{v:25})}
 for(let n=0;n<60;n++){const x=GATEWAY.x+200+r()*(GATEWAY.w-400),y=GATEWAY.y+200+r()*(GATEWAY.h-400);add2({x,y},{x:x+(r()-.5)*700,y:y+(r()-.5)*700},{v:30})}
 for(let n=0;n<20;n++){const x=SASSOON.x+200+r()*(SASSOON.w-400),y=SASSOON.y+200+r()*(SASSOON.h-400);add2({x,y},{x:x+(r()-.5)*900,y:y+(r()-.5)*300},{v:45})}
 {const K=S.dock,koli=['#1f8a8a','#c0392b','#e8b21c','#7a3aa0','#2e7d4f'],sh=K.shed;   // Koliwada: fishermen, the Koli fisherwomen in their bright nauvari sarees, buyers, porters
  for(let n=0;n<34;n++){const a={x:sh.x+200+r()*(sh.w-400),y:sh.y+180+r()*(sh.h-360)};add2(a,{x:a.x+(r()-.5)*700,y:a.y+(r()-.5)*300},{v:22+r()*30,...(n%2?{saree:true,shirt:koli[n%5]}:{})})}   // the auction: buyers crowd the heaps
  for(const j of K.jetties)for(let n=0;n<4;n++){const y=j.y0+300+r()*(j.y1-j.y0-600);add2({x:j.x+(r()-.5)*80,y},{x:j.x+(r()-.5)*80,y:Math.min(j.y1-100,y+500+r()*900)},{v:30+r()*30,shirt:['#e8e2d8','#2f6f8f','#8a3a2a'][n%3]})}   // on the jetties, unloading
  for(let n=0;n<14;n++){const j=K.jetties[n%4],a={x:j.x,y:j.y0+60},b={x:sh.x+300+r()*(sh.w-600),y:sh.y+sh.h-120};add2(a,b,{v:55+r()*20,saree:n%2===0,shirt:n%2?'#e8e2d8':koli[n%5]})}   // baskets of fish carried up to the auction
  for(const q of K.nets)for(let n=0;n<4;n++){const a={x:q.x+60+r()*(q.w-120),y:q.y+q.h+40};add2(a,{x:a.x+40,y:a.y},{v:6,shirt:['#e8e2d8','#5a6a7a'][n%2]})}   // squatting at the nets, mending
  for(let n=0;n<8;n++){const a={x:-3800+r()*300,y:33200+r()*1000};add2(a,{x:a.x,y:a.y+300},{v:15,saree:true,shirt:koli[n%5]})}   // turning the bombil on the racks
  for(const b of [K.fish,K.store])for(let n=0;n<5;n++){const a={x:b.x+r()*b.w,y:b.y+b.h+130};add2(a,{x:a.x+(r()-.5)*600,y:a.y+(r()-.5)*100},{v:30+r()*20})}}
 {const st=S.stations.find(s=>s.grand),q=st.out,h=st.hall,FR=S.FR;for(let n=0;n<45;n++){   // C.S.T. at rush hour: commuters streaming in and out of the terminus, along its front, across to the bus stops
   const y0=h.y+h.h+40,y1=FR.bhagat.y-30,a={x:h.x+300+r()*(h.w-600),y:y0+r()*(y1-y0)};add2(a,{x:a.x+(r()-.5)*2400,y:y0+r()*(y1-y0)},{v:45+r()*35})}   // (on the forecourt and the footpath, not in the road)
  for(let n=0;n<18;n++){const y0=FR.hutatma.y+FR.hutatma.h+30,a={x:h.x-500+r()*(h.w+1000),y:y0+r()*(h.y-y0-30)};add2(a,{x:a.x+(r()-.5)*1800,y:y0+r()*(h.y-y0-30)},{v:40+r()*30})}}
 for(let n=0;n<60;n++){const C=CRAWFORD,side=n%4,a=side===0?{x:C.x+r()*C.w,y:C.y-120}:side===1?{x:C.x+r()*C.w,y:C.y+C.h+120}:side===2?{x:C.x-120,y:C.y+r()*C.h}:{x:C.x+C.w+120,y:C.y+r()*C.h};
  add2(a,side<2?{x:a.x+(r()-.5)*1400,y:a.y}:{x:a.x,y:a.y+(r()-.5)*1400},{v:25+r()*25})}   // shoppers round Crawford Market
 for(const s of S.stations){const q=s.out;for(let n=0;n<8;n++){const a={x:q.x+(r()-.5)*900,y:q.y+(r()-.5)*260};add2(a,{x:a.x+(r()-.5)*700,y:a.y+(r()-.5)*120},{v:35})}}
 {const C=cstPosts(),hits=(a,b)=>C.some(([x,y])=>segDist(x,y,a.x,a.y,b.x,b.y)<44);   // nobody walks through a column of the terminus: their whole walk moves a step to one side
  for(const q of PEOPLE)if(q.a&&q.b&&hits(q.a,q.b))for(const d of [50,-50,90,-90,130,-130,170,-170]){const a={...q.a,y:q.a.y+d},b={...q.b,y:q.b.y+d};if(!hits(a,b)&&clear(a.x,a.y,b.x,b.y,18)){q.a=a;q.b=b;break}}}}
// ---------- every frame: the clock on C.S.T. ----------
function southDraw(t,v){if(V3.recording)return V3.live.south(t);if(!SOUTH)return;
 {const K=SOUTH.dock;if(v.r>-14000&&v.l<1500&&v.b>35000&&v.t<44000){   // Koliwada's boats: rocking at the jetties, and heading out and home
  for(const b of K.moored)if(b.x>v.l-400&&b.x<v.r+400&&b.y>v.t-400&&b.y<v.b+400)drawMachwa(b.x,b.y,b.ang+Math.sin(t*1.3+b.seed)*.03,b.l,b.seed,Math.sin(t*1.7+b.seed%7)*6,0);
  const L=KOLI_ROUTE,len=lenOf(L);for(const b of K.sailing){const q=along(L,((t*110/len+b.t)%1)*len);if(q.x>v.l-500&&q.x<v.r+500&&q.y>v.t-500&&q.y<v.b+500)drawMachwa(q.x,q.y,q.ang,b.l,b.seed,Math.sin(t*2+b.seed)*5,1)}}}
 if(v.r>CST.x-2000&&v.l<CST.x+CST.w+2000&&v.b>CST.y-2000&&v.t<CST.y+CST.h+2000){const k=Math.floor(t)%60,cx=CST.x+CST.w/2,cy=CST.y+1250;   // the clock on the tower
  G.save();G.translate(cx,cy);G.rotate(k/60*Math.PI*2);gr(-4,-70,8,70,'#1a1a1a');G.restore()}}
// ---------- painting ----------
function drawSouthChunk(ch){const S=SOUTH;G.save();G.beginPath();for(const p of [S.edge]){p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()}G.clip();
 gr(ch.x,ch.y,ch.w,ch.h,'#7a705f');
 for(let i=0;i<300;i++){const s=ch.x*7+ch.y*3+i*1.3;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,10+rnd(s+.6)*30,6+rnd(s+.2)*8,i%3?'rgba(40,34,26,.16)':'rgba(170,160,130,.16)')}
 const green=(poly,col)=>{G.save();polyPath(poly);G.clip();gr(ch.x,ch.y,ch.w,ch.h,col);for(let i=0;i<260;i++){const s=ch.x*3+ch.y+i*1.9;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6,14+rnd(s+.2)*12,i%2?'rgba(40,70,25,.25)':'rgba(150,190,90,.22)')}G.restore()};
 for(const g of S.grounds)green(g.poly,g.col);
 G.lineJoin='round';for(const p of [S.coast]){gl(p,'#bba878',560);gl(p,'#9c8c62',170)}   // sand and rock at the water's edge
 G.restore()}
function southSurf(T){const S=SOUTH;G.lineJoin='round';for(const p of [S.coast]){gl(p,'rgba(230,240,240,.4)',90);gl(p,'rgba(230,240,240,.15)',220)}}
function seaLinkEnds(){const L=SEA_LINK.pts,T=lenOf(L),others=[...MROADS,...SROADS].filter(r=>r!==SEA_LINK&&!r.hide);   // where the deck stops: square, at the near kerb of the road it lands on
 const cut=(s0,dir)=>{let s=s0;while(Math.abs(s-s0)<2000){const q=along(L,s);if(!others.some(r=>pathDist(r.pts,q.x,q.y)<r.w/2+20))break;s+=dir*20}return along(L,s)};
 return SEA_LINK.ends||(SEA_LINK.ends=[cut(0,1),cut(T,-1)])}
function drawSeaLink(k,f){const L=SEA_LINK.pts,[a,b]=L[k-1],[c,d]=L[k],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux,R=SEA_LINK.net,cw=SEA_LINK.w-150;
 const E=seaLinkEnds(),first=k===1,last=k===L.length-1;let clip=null;   // the two end spans are cut off square where the deck meets the land road
 if(first||last){const e=first?E[0]:E[1],sx=first?ux:-ux,sy=first?uy:-uy,B=6000;clip=[[e.x-nx*B,e.y-ny*B],[e.x+nx*B,e.y+ny*B],[e.x+nx*B+sx*B,e.y+ny*B+sy*B],[e.x-nx*B+sx*B,e.y-ny*B+sy*B]]}
 if(clip){G.save();polyPath(clip);G.clip()}drawSeaSpan(k,f,a,b,c,d,len,ux,uy,nx,ny,R,cw);if(clip)G.restore()}
function drawSeaSpan(k,f,a,b,c,d,len,ux,uy,nx,ny,R,cw){const glr=(p,c,w)=>gl(p,c,w,'round');const L=SEA_LINK.pts;
 G.lineCap='round';if(f===0){if(k>1&&k<L.length-1){glr([[a+40,b+70],[c+40,d+70]],'rgba(0,0,0,.28)',SEA_LINK.w+200);for(let s=0;s<len;s+=1400){gd(a+ux*s+40,b+uy*s+160,160,'rgba(0,0,0,.25)')}}return}   // its shadow on the water, and the piers' (a layer below every deck, so no shadow falls on the bridge)
 if(f===1)return glr([[a,b],[c,d]],'#8e8a80',SEA_LINK.w+90);if(f===2)return glr([[a,b],[c,d]],'#b4ae9f',SEA_LINK.w+40);if(f===3)return glr([[a,b],[c,d]],RN_TAR.main,cw);let s0=0;for(let i=1;i<k;i++)s0+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(R)rnTar(R,s0,s0+len,a*3+b);
 for(const o of [-1,1]){glr([[a+nx*o*(cw/2+30),b+ny*o*(cw/2+30)],[c+nx*o*(cw/2+30),d+ny*o*(cw/2+30)]],'#e8e2d0',22);glr([[a+nx*o*535,b+ny*o*535],[c+nx*o*535,d+ny*o*535]],'#d8d4cc',26)}
 if(R)rnMarkings(R,s0,s0+len);
 for(let s=300;s<len;s+=900)for(const o of [-1,1]){const x=a+ux*s+nx*o*520,y=b+uy*s+ny*o*520;gd(x,y,18,'#4a4f55');gd(x-nx*o*40,y-ny*o*40,14,'#fff2c0')}   // lamp posts
 if(k===SEA_LINK.longest){G.save();G.translate(a+ux*len*.5,b+uy*len*.5);G.rotate(Math.atan2(uy,ux));gt('BANDRA-WORLI SEA LINK',0,-cw/4+28,80,'rgba(240,235,220,.25)');G.restore()}}
function drawPylon(){const p=SOUTH.pylon,L=SEA_LINK.pts;   // the cable-stayed tower where the bridge swings furthest out
 for(let i=-6;i<=6;i++){if(!i)continue;const q=along(L,p.s+i*420);gl([[p.x,p.y-80],[q.x,q.y]],'rgba(235,235,230,.85)',8)}
 gd(p.x+120,p.y+260,260,'rgba(0,0,0,.28)');gr(p.x-140,p.y-260,280,520,'#c9c4b8');gr(p.x-100,p.y-220,200,440,'#ddd8cc');gd(p.x,p.y,70,'#8e8a80');gt('SEA LINK',p.x,p.y+380,60,'rgba(255,255,255,.4)')}
function drawAntopGround(){const A=ANTOP;gr(A.x,A.y,A.w,A.h,'#5f5444');for(let i=0;i<1400;i++){const s=i*1.7;gr(A.x+rnd(s)*A.w,A.y+rnd(s+.4)*A.h,6+rnd(s+.6)*12,4,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8'][i%5])}}
function drawShivajiPark(){const K=SOUTH.spark;gr(K.x,K.y,K.w,K.h,'#a99a6e');   // the maidan: more dust than grass by now, a path round the edge
 for(let i=0;i<900;i++){const q=i*1.9;ge(K.x+rnd(q)*K.w,K.y+rnd(q+.3)*K.h,40+rnd(q+.6)*90,20+rnd(q+.8)*50,rnd(q+.9)*3,rnd(q+.2)<.55?'rgba(110,140,70,.35)':'rgba(190,170,120,.25)')}
 G.save();G.strokeStyle='#cbbf9e';G.lineWidth=140;G.strokeRect(K.x+90,K.y+90,K.w-180,K.h-180);G.restore();
 for(const p of K.pitches){G.save();G.translate(p.x,p.y+p.h/2);G.rotate(p.ang);gr(-p.w/2,-p.h/2,p.w,p.h,'#c8b48a');gr(-p.w/2-20,-p.h/2+40,p.w+40,6,'#f4f0e4');gr(-p.w/2-20,p.h/2-46,p.w+40,6,'#f4f0e4');
  for(const e of [-1,1])for(let k=-1;k<=1;k++)gr(k*14-3,e*(p.h/2-30)-10,6,20,'#e8d8b0');G.restore()}   // the pitch, the creases, the stumps
 gd(K.x+K.w/2,K.y+K.h/2,180,'#c2b28a');gd(K.x+K.w/2,K.y+K.h/2,120,'#e8e2d0');gd(K.x+K.w/2,K.y+K.h/2,60,'#c9a227');   // the statue in the middle on its round plinth
 G.save();G.strokeStyle='#3f4a3a';G.lineWidth=26;G.strokeRect(K.x,K.y,K.w,K.h);G.restore();for(let x=K.x;x<=K.x+K.w;x+=160)for(const y of [K.y,K.y+K.h])gd(x,y,18,'#2c352a');   // the railings
 for(const [x,y] of [[K.x+K.w/2,K.y],[K.x+K.w/2,K.y+K.h],[K.x,K.y+K.h/2],[K.x+K.w,K.y+K.h/2]])gd(x,y,90,'#cbbf9e');   // gaps in the railing
 gt('SHIVAJI PARK',K.x+K.w/2,K.y+K.h/2-260,80,'rgba(255,244,214,.45)')}
function drawDhobiGround(){const D=DHOBI,S=SOUTH;gr(D.x,D.y,D.w,D.h,'#8f8a80');for(let i=0;i<500;i++){const s=i*1.3;ge(D.x+rnd(s)*D.w,D.y+rnd(s+.4)*D.h,20+rnd(s)*40,10+rnd(s+.2)*20,0,'rgba(60,80,90,.18)')}   // wet concrete
 for(const p of S.pens){gr(p.x-14,p.y-14,p.w+28,p.h+28,'#b8b2a4');gr(p.x,p.y,p.w,p.h,'#5f8a96');gr(p.x+p.w*.55,p.y+30,p.w*.38,p.h*.4,'#9a8a6a');   // the pen, its water, the flogging stone
  for(let i=0;i<3;i++)gd(p.x+30+rnd(p.seed+i)*(p.w-60),p.y+p.h*.6+rnd(p.seed+i+.5)*p.h*.3,10,'rgba(235,245,250,.7)')}
 gt('DHOBI GHAT',D.x+D.w/2,D.y-60,90,'rgba(255,244,214,.5)')}
function drawDhobiLines(){const S=SOUTH,cols=['#c0392b','#f2f2e6','#2f6f8f','#e8b21c','#6a4c93','#2e8a6a','#f2f2e6','#e86a8a','#f2f2e6'];
 for(const [[a,b],[c,d]] of S.lines){gl([[a,b],[c,d]],'rgba(40,40,40,.6)',5);const n=Math.floor((c-a)/70);for(let i=0;i<n;i++){const x=a+i*70+8,y=b+(d-b)*i/n,k=Math.floor(rnd(a+i*1.3)*cols.length);
  if(rnd(a*.7+i)<.15)continue;gr(x+6,y+10,52,64,'rgba(0,0,0,.18)');gr(x,y,52,64+rnd(i+b)*30,cols[k])}}}
function drawCrawford(){const C=SOUTH.crawford,h=C.hall;gr(C.x,C.y,C.w,C.h,'#8a8070');for(let i=0;i<400;i++){const s=i*2.9;gr(C.x+rnd(s)*C.w,C.y+rnd(s+.4)*C.h,8,6,['#c0392b','#e8b21c','#3a7d44','#e86a2a'][i%4])}   // dropped fruit, petals
 gr(h.x+60,h.y+80,h.w,h.h,'rgba(0,0,0,.32)');gr(h.x,h.y,h.w,h.h,'#a8402f');for(let x=h.x;x<h.x+h.w;x+=120)gr(x,h.y,60,h.h,'rgba(0,0,0,.12)');   // the tiled roofs
 gr(h.x,h.y+h.h/2-90,h.w,180,'#c8b48a');const tx=h.x+h.w/2;gr(tx-260,h.y+h.h/2-260,520,520,'#c8b48a');gr(tx-200,h.y+h.h/2-200,400,400,'#a89a72');gd(tx,h.y+h.h/2,150,'#f4efe0');gd(tx,h.y+h.h/2,12,'#1a1a1a');   // the clock tower
 gt('CRAWFORD MARKET',tx,h.y+h.h+180,70,'#fff4d6');
 for(const s of SOUTH.stalls){gr(s.x+12,s.y+14,s.w,s.h,'rgba(0,0,0,.25)');gr(s.x,s.y,s.w,s.h,['#c0392b','#2f6f8f','#e8b21c','#3a7d44'][s.seed%4]);for(let i=0;i<6;i++)gd(s.x+30+(i%3)*80,s.y+50+Math.floor(i/3)*70,22,['#e86a2a','#f2d21c','#8ac03a','#c0392b'][(s.seed+i)%4])}
 for(const s of C.shops){const w=600;gr(s.x-w/2,s.y-130,w,70,s.word==='SWEETS'?'#f2c518':'#d32f2f');gt(s.name,s.x,s.y-82,26,s.word==='SWEETS'?'#7a1a10':'#fff','center',w-30);gr(s.x-60,s.y-70,120,14,'#9fc4d0')}}
const KOLI_ROUTE=[[-1700,37950],[-2300,38800],[-3400,39700],[-6500,40200],[-10500,40000],[-12800,41000],[-10500,42300],[-6000,42200],[-2600,41000],[-1100,39400],[-1300,38500],[-1700,37950]];   // out past the breakwater to the fishing grounds, and home
function drawWorliDock(){const K=SOUTH.dock,A=K.apron;G.save();polyPath(SOUTH.edge);G.clip();G.beginPath();G.rect(A.x-500,A.y-500,A.w+1000,A.h+1000);G.rect(-3910,A.y-10,720,34100+360-A.y);G.clip('evenodd');   // (leaving the lane itself to js/roads.js)gr(A.x,A.y,A.w,A.h,'#8f8a7e');   // wet concrete, stained with ice-melt and fish scales
 for(let i=0;i<500;i++){const s=i*1.7;ge(A.x+rnd(s)*A.w,A.y+rnd(s+.4)*A.h,20+rnd(s+.1)*60,10+rnd(s+.2)*24,rnd(s+.3)*3,i%3?'rgba(60,80,90,.16)':'rgba(220,225,230,.12)')}
 for(let x=A.x;x<A.x+A.w;x+=500)gr(x,A.y,4,A.h,'rgba(0,0,0,.1)');for(let i=0;i<220;i++){const s=i*3.1;gd(A.x+rnd(s)*A.w,A.y+rnd(s+.6)*A.h,3,'rgba(230,240,245,.5)')}   // scales glinting
 gr(A.x,A.y+A.h-180,A.w,180,'#77736a');gr(A.x,A.y+A.h-180,A.w,14,'#a8a294');for(let x=A.x+160;x<A.x+A.w;x+=520){gd(x,A.y+A.h-90,30,'#2f3236');gd(x-8,A.y+A.h-98,12,'#5a5e62')}   // the quay edge and its bollards
 for(let x=A.x+420;x<A.x+A.w;x+=520)ge(x,A.y+A.h-6,40,26,0,'#1e1e20');   // old tyres hung as fenders
 const S2=K.slip;gr(S2.x,S2.y,S2.w,S2.h+300,'#6a5a46');for(let y=S2.y;y<S2.y+S2.h+300;y+=70)gr(S2.x,y,S2.w,10,'#4a3e30');gl([[S2.x+90,S2.y],[S2.x+90,S2.y+S2.h+300]],'#3a3a3a',14);gl([[S2.x+S2.w-90,S2.y],[S2.x+S2.w-90,S2.y+S2.h+300]],'#3a3a3a',14);   // the slipway's rails
 G.restore();
 const sh=K.shed;gr(sh.x,sh.y,sh.w,sh.h,'#7f8a8c');for(let i=0;i<40;i++){const s=i*2.3;ge(sh.x+rnd(s)*sh.w,sh.y+rnd(s+.5)*sh.h,30+rnd(s)*50,14,0,'rgba(50,80,95,.25)')}}   // the auction floor, hosed down all day
function drawKoliwada(){const K=SOUTH.dock,t=performance.now()/1000;
 const tarp=(x,y,w,h,c)=>{gr(x+10,y+12,w,h,'rgba(0,0,0,.2)');gr(x,y,w,h,c);gr(x,y,w,8,'rgba(255,255,255,.18)')};
 const fish=(x,y,a,len,col)=>{G.save();G.translate(x,y);G.rotate(a);ge(0,0,len,len*.38,0,col);gp([[-len*.9,0],[-len*1.5,-len*.42],[-len*1.5,len*.42]],col);gd(len*.6,-len*.1,len*.1,'#1a1a1a');G.restore()};
 // the auction: heaps of the catch on blue tarps, crates, baskets, scales
 const sh=K.shed;for(let i=0;i<6;i++){const x=sh.x+120+i*(sh.w-240)/6,y=sh.y+180;tarp(x,y,(sh.w-240)/6-60,300,'#1f5fa8');for(let k=0;k<14;k++)fish(x+30+rnd(i*20+k)*((sh.w-240)/6-120),y+40+rnd(i*20+k+.5)*220,rnd(k+i)*6,18+rnd(k)*14,['#c8ccd0','#8a9aa8','#d8b8a0','#e8e2d8','#e07a5a'][(i+k)%5])}
 for(let i=0;i<5;i++){const x=sh.x+200+i*(sh.w-400)/4,y=sh.y+sh.h-260;gd(x+6,y+8,70,'rgba(0,0,0,.25)');gd(x,y,70,'#a07a3a');gd(x,y,56,'#c8a060');for(let k=0;k<6;k++)fish(x+(rnd(k+i)-.5)*60,y+(rnd(k+i+.4)-.5)*50,rnd(k*3+i)*6,14,'#c8ccd0')}   // cane baskets
 for(const c of K.crates){G.save();G.translate(c.x,c.y);G.rotate(c.a);gr(-48,-34,96,68,c.c);gr(-40,-26,80,52,'#e8f0f2');for(let k=0;k<4;k++)ge(-24+k*16,k%2?-8:8,14,6,.4,'#a8b4bc');G.restore()}
 gr(sh.x+sh.w/2-60,sh.y+sh.h/2-40,120,80,'#5a5a5a');gr(sh.x+sh.w/2-50,sh.y+sh.h/2-30,100,30,'#c0c4c8');   // the big weighing scale
 for(const [x,y] of K.pillars){gd(x+6,y+8,34,'rgba(0,0,0,.3)');gd(x,y,34,'#a8a294');gd(x,y,22,'#c8c2b4')}
 // the fish stall and the net store: a painted board, an awning, the shutter up
 for(const [b,name,awn] of [[K.fish,'KOLIWADA FISH STALL',['#1f8a8a','#f4f0e0']],[K.store,'KOLI NET & GENERAL STORE',['#c0392b','#f4f0e0']]]){gr(b.x+50,b.y+60,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#d8cfbe');gr(b.x+20,b.y+20,b.w-40,b.h-40,'#c8bea8');
  for(let x=b.x+20;x<b.x+b.w-20;x+=70)gr(x,b.y+20,4,b.h-40,'rgba(0,0,0,.08)');gr(b.x-10,b.y+b.h-90,b.w+20,30,'#2a2a2e');gt(name,b.x+b.w/2,b.y+b.h-68,22,'#fff4d6','center',b.w-20);
  for(let x=b.x;x<b.x+b.w;x+=60)gr(x,b.y+b.h-60,60,60,(x-b.x)/60%2?awn[1]:awn[0]);gr(b.x+b.w/2-80,b.y+b.h,160,30,'#9ab0b8')}   // the striped awning; the glass door
 {const b=K.store;for(let i=0;i<4;i++){gd(b.x+80+i*70,b.y+b.h+80,26,'#2e7d4f');gd(b.x+80+i*70,b.y+b.h+80,12,'#1e5a36')}for(let i=0;i<5;i++)gd(b.x+b.w-60-i*44,b.y+b.h+90,18,'#ff7a1a')}   // coils of rope, orange floats for sale outside
 // the ice factory: blocks of ice sliding down a chute into a waiting tempo
 const I=K.ice;gr(I.x+60,I.y+70,I.w,I.h,'rgba(0,0,0,.32)');gr(I.x,I.y,I.w,I.h,'#dfe8ec');gr(I.x+30,I.y+30,I.w-60,I.h-60,'#c4d4da');for(let x=I.x+30;x<I.x+I.w-30;x+=50)gr(x,I.y+30,6,I.h-60,'rgba(0,0,0,.07)');
 gr(I.x+I.w/2-160,I.y+40,320,60,'#1f5fa8');gt('ICE FACTORY',I.x+I.w/2,I.y+82,28,'#fff');gd(I.x+120,I.y+I.h-140,50,'#9aa8ae');gd(I.x+120,I.y+I.h-140,30,'#6a7a80');   // the vent
 gr(I.x-220,I.y+I.h-260,220,60,'#8a9aa0');for(let k=0;k<3;k++)gr(I.x-200+k*64,I.y+I.h-250,54,40,'rgba(235,248,252,.9)');   // the chute, ice blocks on it
 {const x=I.x-560,y=I.y+I.h-360;gr(x+20,y+24,300,170,'rgba(0,0,0,.3)');gr(x,y,300,170,'#2f6f8f');gr(x+200,y+10,90,150,'#3a8ab0');gr(x+220,y+20,60,130,'#9ac8dc');gr(x+10,y+12,180,146,'#7a8a90');for(let k=0;k<4;k++)gr(x+20+k*42,y+24,36,30,'rgba(235,248,252,.9)')}   // the tempo loading ice
 // bombil drying on the racks
 for(const q of K.racks){gr(q.x,q.y+q.h/2-6,q.w,12,'#a07a3a');for(const px of [q.x,q.x+q.w])gd(px,q.y+q.h/2,14,'#7a5a2a');for(let x=q.x+20;x<q.x+q.w-10;x+=26){gl([[x,q.y+q.h/2],[x+4,q.y+q.h/2+40]],'#e8d8b8',9);gl([[x+2,q.y+q.h/2],[x+6,q.y+q.h/2-36]],'#d8c8a0',9)}}
 // nets spread out on the ground for mending, the floats along their edges
 for(const n of K.nets){G.save();G.globalAlpha=.85;gr(n.x,n.y,n.w,n.h,n.c);G.globalAlpha=.5;for(let x=n.x;x<n.x+n.w;x+=18)gr(x,n.y,3,n.h,'#1a1a1a');for(let y=n.y;y<n.y+n.h;y+=18)gr(n.x,y,n.w,3,'#1a1a1a');G.restore();
  for(let x=n.x+20;x<n.x+n.w;x+=60){gd(x,n.y,11,'#ff7a1a');gd(x,n.y+n.h,11,'#f1c40f')}}
 // the slipway: a machwa hauled up on its cradle for a new coat of paint
 const S2=K.slip;for(const y of [S2.y+200,S2.y+S2.h-200])gr(S2.x+30,y,S2.w-60,40,'#5a3a22');drawMachwa(S2.x+S2.w/2,S2.y+S2.h/2,Math.PI/2,560,77,0,0,1);
 gr(S2.x+S2.w-30,S2.y+S2.h/2-70,30,140,'#8a6a3a');for(let k=0;k<4;k++)gr(S2.x+S2.w-30,S2.y+S2.h/2-60+k*36,30,6,'#5a3a22');   // a ladder up its side
 // the lane's name, a notice board
 gr(-3150,33960,10,110,'#3a3a3a');gr(-3260,33900,220,70,'#1f5fa8');gt('KOLIWADA',-3150,33946,20,'#fff');
 gt('वरळी कोळीवाडा',-2050,34040,60,'rgba(255,244,214,.35)')}
function drawAuctionRoof(){const sh=SOUTH.dock.shed;G.save();G.globalAlpha=.32;gr(sh.x-40,sh.y-40,sh.w+80,sh.h+80,'#8a9aa0');G.globalAlpha=.4;for(let x=sh.x-40;x<sh.x+sh.w+40;x+=80)gr(x,sh.y-40,10,sh.h+80,'#5a6a70');G.restore();   // a see-through corrugated roof
 gr(sh.x-40,sh.y-40,sh.w+80,24,'#6a7a80');gr(sh.x-40,sh.y+sh.h+16,sh.w+80,24,'#6a7a80');gt('MACHHIMAR SAHAKARI SANSTHA · FISH AUCTION',sh.x+sh.w/2,sh.y-6,30,'#fff4d6','center',sh.w)}
function drawJetty(j){const h=j.y1-j.y0;gr(j.x-j.w/2+40,j.y0+60,j.w,h,'rgba(0,0,0,.28)');gr(j.x-j.w/2,j.y0,j.w,h,'#9a9488');gr(j.x-j.w/2+16,j.y0,j.w-32,h,'#b0aa9c');
 for(let y=j.y0;y<j.y1;y+=120)gr(j.x-j.w/2+16,y,j.w-32,4,'rgba(0,0,0,.12)');gd(j.x,j.y1,j.w/2,'#9a9488');gd(j.x,j.y1,j.w/2-16,'#b0aa9c');
 for(let y=j.y0+250;y<j.y1;y+=430)for(const o of [-1,1]){gd(j.x+o*(j.w/2-18),y,16,'#2f3236');ge(j.x+o*(j.w/2+6),y+60,12,30,0,'#1e1e20')}   // bollards, tyre fenders
 gd(j.x,j.y1+20,30,'#c0392b');gd(j.x,j.y1+20,16,'#f4f0e0')}   // a red-and-white light at the end
function drawBreakwater(){const L=[[-4700,35600],[-4500,37400],[-3900,38700],[-3000,39100]];G.lineJoin='round';G.lineCap='round';gl(L,'rgba(0,0,0,.25)',620);gl(L,'#6a6660',560);   // tetrapods piled into a breakwater, the basin behind it calm
 for(let i=1;i<L.length;i++){const [a,b]=L[i-1],[c,d]=L[i],len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=110)for(const o of [-160,0,160]){const x=a+(c-a)*s/len+o*(b-d)/len,y=b+(d-b)*s/len+o*(c-a)/len,k=s+o;G.save();G.translate(x,y);G.rotate(rnd(k)*6);gr(-40,-12,80,24,'#8a867e');gr(-12,-40,24,80,'#9a968e');G.restore()}}
 gd(-3000,39100,60,'#2f8a3a');gd(-3000,39100,30,'#f4f0e0')}   // the green light at its tip
function drawMachwa(x,y,ang,l,seed,bob,moving,dry){if(V3.recording)return V3.live.machwa(x,y,ang,l,seed,bob,moving);   // a Koli machwa: a narrow wooden boat painted bright, a little wheelhouse, flags, an outboard at the stern
 const r2=prng(seed),hull=['#1f5fa8','#c0392b','#2e8a4a','#e8b21c','#7a3aa0','#d35400'][Math.floor(r2()*6)],trim=['#f4f0e0','#f1c40f','#e8e2d8'][Math.floor(r2()*3)],w=l*.27;
 G.save();G.translate(x,y+bob);G.rotate(ang);
 if(moving){G.globalAlpha=.35;gp([[-l/2,0],[-l/2-260,-w*1.2],[-l/2-260,w*1.2]],'#e8f4f8');G.globalAlpha=1}   // the wake
 ge(14,dry?40:20,l/2,w/2+6,0,dry?'rgba(0,0,0,.3)':'rgba(0,30,50,.3)');
 G.beginPath();G.moveTo(l/2,0);G.quadraticCurveTo(l*.25,-w/2-6,-l/2+20,-w/2+8);G.lineTo(-l/2,0);G.lineTo(-l/2+20,w/2-8);G.quadraticCurveTo(l*.25,w/2+6,l/2,0);G.fillStyle=hull;G.fill();
 G.beginPath();G.moveTo(l/2-30,0);G.quadraticCurveTo(l*.25,-w/2+12,-l/2+36,-w/2+22);G.lineTo(-l/2+24,0);G.lineTo(-l/2+36,w/2-22);G.quadraticCurveTo(l*.25,w/2-12,l/2-30,0);G.fillStyle=trim;G.fill();
 G.beginPath();G.moveTo(l/2-44,0);G.quadraticCurveTo(l*.25,-w/2+22,-l/2+48,-w/2+30);G.lineTo(-l/2+40,0);G.lineTo(-l/2+48,w/2-30);G.quadraticCurveTo(l*.25,w/2-22,l/2-44,0);G.fillStyle='#8a6a46';G.fill();   // the deck
 for(let s=-l/2+70;s<l/2-60;s+=50)gr(s,-w/2+28,8,w-56,'rgba(60,40,20,.4)');
 gr(-l*.18,-w/2+30,l*.22,w-60,'#e8e2d8');gr(-l*.18+8,-w/2+38,l*.22-16,w-76,'#2f6f8f');   // the wheelhouse
 if(r2()<.7){gd(l*.18,0,w*.22,['#2e8a4a','#d35400','#1f5fa8'][Math.floor(r2()*3)]);gd(l*.18,0,w*.12,'rgba(0,0,0,.2)')}   // a pile of net
 gr(-l/2-26,-10,34,20,'#2a2a2e');gd(-l/2-30,0,6,'#5a5a5a');   // the outboard
 gl([[l*.05,0],[l*.05,-w/2-40]],'#5a4a3a',4);gp([[l*.05,-w/2-40],[l*.05+44,-w/2-30],[l*.05,-w/2-20]],r2()<.5?'#ff7a1a':'#e8b21c');   // the flag
 G.restore()}
function drawGatewayPlaza(){const Gt=GATEWAY;G.save();polyPath(SOUTH.edge);G.clip();gr(Gt.x,Gt.y,Gt.w,Gt.h,'#c9bda4');for(let x=Gt.x;x<Gt.x+Gt.w;x+=200)for(let y=Gt.y;y<Gt.y+Gt.h;y+=200)if((x+y)/200%2)gr(x,y,200,200,'rgba(0,0,0,.05)');G.restore()}
function drawGateway(){const A=SOUTH.gate.arch;gr(A.x+60,A.y+80,A.w,A.h,'rgba(0,0,0,.3)');gr(A.x,A.y,A.w,A.h,'#c8a878');gr(A.x+300,A.y,A.w-600,A.h,'#a88a5a');   // the honey-coloured arch: two piers, a vault between
 for(const x of [A.x+150,A.x+A.w-150])gd(x,A.y+A.h/2,150,'#d8b888');gd(A.x+A.w/2,A.y+A.h/2,230,'#e0c494');for(let i=0;i<4;i++)gd(A.x+90+i*(A.w-180)/3,A.y+30,40,'#e8d0a0');
 gt('GATEWAY OF INDIA',A.x+A.w/2,A.y-90,60,'#fff4d6')}
function drawHotel(){const h=SOUTH.gate.hotel;gr(h.x+60,h.y+80,h.w,h.h,'rgba(0,0,0,.32)');gr(h.x,h.y,h.w,h.h,'#b06a3a');gr(h.x+60,h.y+60,h.w-120,h.h-120,'#c88a56');
 gd(h.x+h.w/2,h.y+h.h/2,280,'#c4523a');gd(h.x+h.w/2,h.y+h.h/2,200,'#d8705a');for(const [a,b] of [[.15,.15],[.85,.15],[.15,.85],[.85,.85]])gd(h.x+h.w*a,h.y+h.h*b,110,'#c4523a');
 gr(h.x+h.w/2-300,h.y-70,600,70,'#7a1a10');gt('HOTEL SAMUDRA PALACE · SEA LOUNGE CAFE',h.x+h.w/2,h.y-24,24,'#f2d58a','center',580)}
function drawSassoonGround(){const D=SASSOON;gr(D.x,D.y,D.w,D.h,'#8a8478');for(let i=0;i<500;i++){const s=i*1.9;ge(D.x+rnd(s)*D.w,D.y+rnd(s+.4)*D.h,20+rnd(s)*50,10+rnd(s+.2)*20,0,i%3?'rgba(60,90,100,.2)':'rgba(240,240,230,.15)')}}
function drawSassoon(){const Q=SOUTH.sassoon,D=SASSOON;G.save();G.strokeStyle='#5a5f64';G.lineWidth=50;G.strokeRect(D.x,D.y,D.w,D.h);G.restore();gr(D.x+D.w/2-450,D.y-30,900,60,'#8a8478');
 for(const s of Q.sheds){gr(s.x+50,s.y+60,s.w,s.h,'rgba(0,0,0,.3)');for(let x=s.x;x<s.x+s.w;x+=100)gr(x,s.y,100,s.h,(x/100)%2?'#7a8a8f':'#8e9ea2');gr(s.x,s.y+s.h/2-10,s.w,20,'#5a6a70')}
 for(const c of Q.crates){gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.25)');gr(c.x,c.y,c.w,c.h,c.col);gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(255,255,255,.15)')}
 const c=Q.canteen;gr(c.x+30,c.y+40,c.w,c.h,'rgba(0,0,0,.3)');gr(c.x,c.y,c.w,c.h,'#c9bfa8');gr(c.x,c.y-70,c.w,70,'#2e8a6a');gt('SASSOON CHAI CANTEEN',c.x+c.w/2,c.y-26,24,'#fff','center',c.w-20);
 gt('SASSOON DOCK',D.x+D.w/2,D.y+120,90,'rgba(255,244,214,.45)')}
const cstPosts=()=>[-633,-211,211,633].map(k=>[CST.x+CST.w/2+k,CST.y+CST.h+235]);   // the columns of the portico in front of its doors (solid: mainlandSolids in js/mainland.js)
function drawCST(s){const h=s.hall,cx=h.x+h.w/2;gr(h.x+80,h.y+100,h.w,h.h,'rgba(0,0,0,.34)');gr(h.x,h.y,h.w,h.h,'#c8b48a');   // the terminus: Gothic stone, a dome over the middle, turrets at the corners
 for(let x=h.x+100;x<h.x+h.w-100;x+=220)gr(x,h.y+100,120,h.h-200,'#b8a07a');gr(h.x+200,h.y+h.h*.35,h.w-400,h.h*.3,'#a8402f');for(let x=h.x+220;x<h.x+h.w-220;x+=100)gr(x,h.y+h.h*.35,50,h.h*.3,'rgba(0,0,0,.12)');
 for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const x=h.x+a*h.w,y=h.y+b*h.h;gd(x,y,320,'#b8a07a');gd(x,y,230,'#5e7a62');gd(x,y,60,'#c9a227')}
 gd(cx+40,h.y+1290,780,'rgba(0,0,0,.2)');gd(cx,h.y+1250,760,'#4e6a5a');gd(cx-180,h.y+1080,420,'#6a8a72');for(let i=0;i<12;i++){const a=i/12*Math.PI*2;gl([[cx+Math.cos(a)*150,h.y+1250+Math.sin(a)*150],[cx+Math.cos(a)*740,h.y+1250+Math.sin(a)*740]],'rgba(30,50,40,.35)',8)}
 gd(cx,h.y+1250,210,'#f4efe0');G.strokeStyle='#1a1a1a';G.lineWidth=8;G.beginPath();G.arc(cx,h.y+1250,200,0,7);G.stroke();gd(cx,h.y+1250,140,'#c9a227');   // the clock and the statue on top
 s.cols.forEach((c,i)=>gr(h.x+600+i*600,h.y+h.h-200,500,60,c));
 const d=doorOf(h,s.door);gr(d.x-420,d.y-160,840,160,'#3a2a20');gr(d.x-360,d.y-130,720,130,'#8a7458');gr(d.x-600,d.y+10,1200,110,'#1c2f6a');gt('C.S.T. · SOUTH TERMINUS',d.x,d.y+86,52,'#fff','center',1150);if(!V3.painting)for(const [a,b] of cstPosts()){gr(a-27,b-27,54,54,'#7a6844');gr(a-20,b-20,40,40,'#e0cba0')}}
// ---------- the minimap ----------
function southMinimap(){const S=SOUTH;if(!S)return;const p=q=>{q.forEach((v,i)=>G[i?'lineTo':'moveTo'](v[0],v[1]));G.closePath()};
 G.save();G.beginPath();G.rect(GX0,4300,WORLD.w-GX0,WORLD.h-4300);G.clip();G.beginPath();G.rect(GX0,4300,WORLD.w-GX0,WORLD.h-4300);p(EDGE);p(GOV.edge);if(COUNTRY)p(countryOutline());p(MAIN.edge);for(const q of S.lands)p(q);G.fillStyle='#2c5566';G.fill('evenodd');G.restore();   // the sea
 G.save();G.beginPath();p(S.edge);G.clip();gr(GX0,4300,WORLD.w-GX0,WORLD.h-4300,'#a89c84');
 for(const g of S.grounds){polyPath(g.poly);G.fillStyle='#86a86a';G.fill()}
 for(const T of MAIN.towns)if(T.under)minimapTown(T);
 const A=ANTOP;gr(A.x,A.y,A.w,A.h,'#8a7660');for(const Sl of MAIN.slums)if(Sl.name==='ANTOP HILL'){for(const h of Sl.houses)gr(h.x,h.y,h.w,h.h,'#5a4a3c');lanesMap('ANTOP HILL',Sl.gullies);for(const m of Sl.market)gl(m,'#cdb98f',MARKET_W)}
 gr(SPARK.x,SPARK.y,SPARK.w,SPARK.h,'#b8a878');
 gr(DHOBI.x,DHOBI.y,DHOBI.w,DHOBI.h,'#8fa3a8');for(const q of [S.crawford.hall,S.gate.hotel,...S.sassoon.sheds,...S.stations.map(s=>s.hall)])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 gr(GATEWAY.x,GATEWAY.y,GATEWAY.w,GATEWAY.h,'#d8ccb0');gr(SASSOON.x,SASSOON.y,SASSOON.w,SASSOON.h,'#9a948a');
 for(const b of MAIN.blds)if(b.y>40000)gr(b.x,b.y,b.w,b.h,'#6e6252');for(const q of [...MAIN.malls,...MAIN.clinics,...MAIN.arms])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 for(const rd of SROADS)if(!rd.bridge)gl(rd.net?rd.net.pts:rd.pts,'#d8d0b8',rd.w*1.4,'round');{const K=S.dock;gr(K.apron.x,K.apron.y,K.apron.w,K.apron.h,'#b4ad9e');gr(K.shed.x,K.shed.y,K.shed.w,K.shed.h,'#9aa8ac');for(const q of [K.fish,K.store,K.ice])gr(q.x,q.y,q.w,q.h,'#fff4d6');for(const n of K.nets)gr(n.x,n.y,n.w,n.h,n.c)}
 if(typeof NET!=='undefined'&&NET)for(const n of NET.ctl)if(n.ctl==='round'&&inSouth(n.x,n.y)){gd(n.x,n.y,RN_OUTER+120,'#d8d0b8');gd(n.x,n.y,RN_ISLAND,'#7fa35a')}
 G.restore();
 for(const j of S.dock.jetties)gl([[j.x,j.y0],[j.x,j.y1]],'#d8d0b8',j.w*1.6);gl([[-4700,35600],[-4500,37400],[-3900,38700],[-3000,39100]],'#8a867e',500,'round');   // Koliwada's jetties and its breakwater
 gl(SEA_LINK.pts,'#e8e2d0',SEA_LINK.w*1.6,'round')}