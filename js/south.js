// The south: the rest of the big Mumbai map, below Dharavi and Govandi, down to the South Terminus, plus the Sea Link
// and the two islands. Traced from assets/mumbai-map.webp at 65 world px per map px (the same scale as Dharavi), then
// squeezed a little where the map says "not to scale". Numbered as on the map:
//  11 the Bandra-Worli Sea Link: a high-speed bridge from Link Road on the mainland, out over the sea and into Worli
//  14 Chand Mahal: a white marble mausoleum in walled gardens, a long pool, minarets (west of Dharavi's railway wall)
//  15 Dhobi Ghat: the open-air laundry, rows of wash pens under lines of drying clothes (Western + Coastal interchange)
//  16 Antop Hill: a slum, a gully maze like Dharavi's (Central + Harbour interchange; no shop insides here)
//  17 Worli Dock: a pier with the ferry to Moti Tapu
//  18 Crawford Market: the old market hall, stalls all round it
//  20 Marine Drive: the seafront road, palms and a promenade, the Coastal line under it
//  21 C.S.T.: the great terminus, where the Central, Harbour and Coastal lines end (the "M" on the map)
//  22 the Gateway of India, on its plaza at the water; 23 Sassoon Dock, the fishing dock, with a boat nobody talks about
//  19 Moti Tapu: your syndicate's home: a house with a flag, tea terraces, huts, a lighthouse (the ferry goes there)
//   1 Kaala Tapu: the Naag Syndicate's island, closed off: hills, a compound, a metro line nobody runs
// Between them, three towns built the way the mainland's are (js/mainland.js buildTown): Worli and Parel (middle class)
// and Fort (rich), with every road joined into the one network (js/roads.js) so the traffic, the lights, the roundabouts
// and the stop signs carry on south; corner shops with insides (js/corners.js); the Western, Central and Harbour lines
// carried south and the new Coastal (yellow) line, all underground, with a station building at every stop.
// mainlandBuild() calls southBuild() before it paints, so its towns, slum, stations, shops and trees are painted with the mainland's.
let SOUTH=null,ferry=null,ferryArmed=true;
const SX=m=>7500+(m-1077)*65,SYm=m=>2900+(m-745)*65;   // map pixel -> world (the same as MAPX/MAPY, which load later)
const SL_KNOTS=[[178,1000],[-3000,2600],[-9500,4300],[-14600,7700],[-16900,11800],[-16300,16300],[-13200,19700],[-9600,21600],[-6400,22000]];
const roundPath=(K,cut)=>{const o=[K[0]],mids=[];for(let i=1;i<K.length-1;i++){const [ax,ay]=K[i-1],[bx,by]=K[i],[cx,cy]=K[i+1],l1=Math.hypot(bx-ax,by-ay),l2=Math.hypot(cx-bx,cy-by),t=Math.min(cut,l1*.45,l2*.45),
  p=[bx-(bx-ax)/l1*t,by-(by-ay)/l1*t],q=[bx+(cx-bx)/l2*t,by+(cy-by)/l2*t];for(let j=0;j<=8;j++){const u=j/8,v=1-u;o.push([v*v*p[0]+2*u*v*bx+u*u*q[0],v*v*p[1]+2*u*v*by+u*u*q[1]]);if(j===4)mids[i]=o.length-1}}
 o.push(K[K.length-1]);o.mids=mids;return o};   // swing a polyline's corners into gentle curves, like the real bridge
const SEA_LINK={id:'SL',name:'BANDRA-WORLI SEA LINK',w:1000,bridge:1,pts:roundPath(SL_KNOTS,2200)};
const MARINE=[[9500,32200],[10900,34600],[12500,37800],[14000,41200],[15300,44700],[16500,47700],[18100,49800],[20500,51100],[23600,51700],[26000,52200],[27800,52200]];
const CAUSEWAY=[[29200,50300],[27800,52200],[26600,54400],[25700,56100]];
{const L=SEA_LINK.pts;let b=0;for(let k=1;k<L.length;k++){const n=Math.hypot(L[k][0]-L[k-1][0],L[k][1]-L[k-1][1]);if(n>b){b=n;SEA_LINK.longest=k}}}
const SROADS=[SEA_LINK,{id:'MD',name:'MARINE DRIVE',w:1000,pts:MARINE},{id:'CC',name:'COLABA CAUSEWAY',w:900,pts:CAUSEWAY}];
const ANTOP={x:16500,y:22500,w:9000,h:7000},CHAND={x:-7000,y:12600,w:6900,h:7200},DHOBI={x:-2400,y:23000,w:5000,h:4400};
const CRAWFORD={x:19000,y:35000,w:4800,h:3600},CST={x:20500,y:45600,w:6000,h:3500},GATEWAY={x:28900,y:50700,w:2400,h:2600},SASSOON={x:22900,y:56300,w:4800,h:4600};
const PIER={a:[-1500,34900],b:[-4900,39200],w:520},JETTY={a:[-7700,42800],b:[-5900,41000],w:420},SECRET_JETTY={a:[22950,57700],b:[21250,57700],w:260};
const inSouth=(px,py)=>!!SOUTH&&(onSeaLink(px,py)||py>8000&&(inPoly(SOUTH.edge,px,py)||inPoly(SOUTH.moti,px,py)||onPier(px,py)));
const onSeaLink=(px,py)=>px<1000&&py<23000&&pathDist(SL_KNOTS,px,py)<SEA_LINK.w/2+1200&&pathDist(SEA_LINK.pts,px,py)<SEA_LINK.w/2+80;   // the nine knots first: cheap, and the curves never stray far from them
const onPier=(px,py)=>[PIER,JETTY,SECRET_JETTY].some(p=>segDist(px,py,p.a[0],p.a[1],p.b[0],p.b[1])<p.w/2+40);
function southBuild(M,H){const r=prng(4545);
 // ---------- the shape of it ----------
 const D3=EDGE[3],D4=EDGE[4],D5=EDGE[5],D6=EDGE[6];   // Dharavi's south and west corners; Govandi's south edge is GOV.edge 4-5
 const coast=roughen([GOV.edge[3],[35645,22400],[33000,24800],[32100,28700],[33045,32800],[33695,38975],[33565,45475],[32525,50025],[31420,53600],[29015,55875],[28170,61400],
  [22515,61595],[21995,55875],[22100,52700],[20100,52200],[17200,50600],[15300,48000],[14000,44900],[12600,41200],[11000,37900],[9500,34800],[8900,33600],[4445,32600],[1500,33700],
  [-105,35500],[-2500,35300],[-4655,34750],[-6085,29225],[-6605,23375],[-7775,21425],[-10505,20125],[-10830,15575],[-9530,10245],[-2055,9855],D6],2.3);
 const edge=[...coast,D5,D4,D3,GOV.edge[4]];   // back along Dharavi's wall and Govandi's open edge
 const says=edge.map(([a,b],i)=>{if(i>=coast.length-1){const k=i-coast.length+1;return k===0?'Western Railway tracks. Better not.':k<3?"Dharavi's south wall. The gates are the way in.":null}
  return a>26000?'The harbour. (Boats come in a later update.)':b<12500&&a>-9000?'Mahim Creek.':'The Arabian Sea.'});
 const moti=roughen([[-18955,44175],[-14405,40925],[-8555,40925],[-4005,45475],[-3355,53275],[-6605,61075],[-13105,63675],[-18305,60425],[-19605,53275]],3.1);
 const kaala=roughen([[-23800,24600],[-18600,23900],[-15400,26800],[-14600,31500],[-16200,36600],[-20200,38200],[-24400,36000],[-25500,30000]],4.7);
 const S=SOUTH={edge,coast,says,moti,kaala,lands:[edge,moti,kaala],grounds:[],names:[],blds:[],docks:[],boats:[],huts:[],tea:[],stations:[],lamps:[]};
 fillPoly(edge,0);fillPoly(moti,0);
 // Dharavi's wall along the south side, with gates where the roads come up to it; the railway wall stays shut
 for(const [a,b] of [[D3,D4],[D4,D5],[D5,D6]])fillCapsule(a[0],a[1],b[0],b[1],90,2);
 const dY=x=>x<D4[0]?D5[1]+(D4[1]-D5[1])*(x-D5[0])/(D4[0]-D5[0]):D4[1]+(D3[1]-D4[1])*(x-D4[0])/(D3[0]-D4[0]);   // Dharavi's south wall at x
 const top=(x,w)=>Math.max(dY(x),dY(x+w))+60;
 const gateAt=(gx)=>{const k=gx<D4[0]?4:3,[a,b]=EDGE[k],[c,d]=EDGE[k+1],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=uy,ny=-ux,gy=dY(gx);   // n points out of Dharavi
  let best=null,bd=1e9;for(const g2 of GULLIES){const q=nearestOn(gx-nx*200,gy-ny*200,g2.a,g2.b),dd=Math.hypot(q.x-gx,q.y-gy);if(dd<bd&&dd>150&&inDharavi(q.x,q.y)){bd=dd;best=q}}
  const gate={x:gx,y:gy,ux:-ux,uy:-uy,nx,ny};M.dGates.push(gate);fillCapsule(gx-nx*120,gy-ny*120,gx+nx*420,gy+ny*420,170,0);
  if(best&&bd<1600){const g3={a:{x:gx-nx*100,y:gy-ny*100},b:best,w:120,seed:Math.floor(r()*1e6)};gate.gully=g3;fillCapsule(g3.a.x,g3.a.y,g3.b.x,g3.b.y,g3.w,0)}};
 for(const gx of [3700,9500,13900,20200])gateAt(gx);
 // ---------- the Sea Link: open over the water, railings along both sides ----------
 const L=SEA_LINK.pts;for(let k=1;k<L.length;k++){const [a,b]=L[k-1],[c,d]=L[k];fillCapsule(a,b,c,d,SEA_LINK.w-40,0);
  if(k>1&&k<L.length-1){const len=Math.hypot(c-a,d-b),nx=-(d-b)/len,ny=(c-a)/len;for(const o of [-1,1])fillCapsule(a+nx*o*520,b+ny*o*520,c+nx*o*520,d+ny*o*520,40,2)}}
 for(const p of [PIER,JETTY,SECRET_JETTY]){fillCapsule(p.a[0],p.a[1],p.b[0],p.b[1],p.w,0)}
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
 const worli=[[-6400,20600],[2000,20600],[D5[0],D5[1]],[10100,dY(10100)],[10100,32200],[8700,32400],[4400,31700],[1500,32700],[200,33000],[-2600,32900],[-4500,32900],[-5300,29200],[-5800,23400],[-6400,23000]];
 const parel=[[10100,dY(10100)],[D4[0],D4[1]],[D3[0],D3[1]],[GOV.edge[5][0],GOV.edge[5][1]],[31000,18175+(31000-29795)*1950/10400],[31000,34200],[11500,34200],[10100,31600]];
 const fort=[[11600,34200],[31600,34200],[31600,50300],[19800,50300],[18700,49000],[17410,47290],[16200,44290],[14910,40790],[13410,37390]];
 const WR={annie:RD({x:-6400,y:21600,w:16500,h:800,kerb:120,median:80,name:'DR. ANNIE BESANT ROAD'}),kadam:RD({x:-5350,y:28200,w:15450,h:700,kerb:100,name:'GANPATRAO KADAM MARG'}),
  pandu:RD({x:-3900,y:20600,w:700,h:12300,v:1,kerb:100,name:'PANDURANG BUDHKAR MARG',light:1}),senapati:RD({x:3300,y:top(3300,800),w:800,h:31800-top(3300,800),v:1,name:'SENAPATI BAPAT MARG'}),
  tulsi:RD({x:8900,y:top(8900,1200),w:1200,h:32200-top(8900,1200),v:1,kerb:150,median:100,name:'TULSI PIPE ROAD'})};
 const PR={lalbaug:RD({x:10100,y:21600,w:20900,h:800,kerb:120,median:80,name:'LALBAUG ROAD'}),byculla:RD({x:10100,y:30300,w:20900,h:800,kerb:120,name:'BYCULLA ROAD'}),
  carnac:RD({x:10100,y:33500,w:20900,h:700,kerb:100,name:'CARNAC BUNDER ROAD'}),ambedkar:RD({x:13400,y:top(13400,1000),w:1000,h:34200-top(13400,1000),v:1,kerb:130,median:100,name:'DR. AMBEDKAR ROAD'}),
  antop:RD({x:19800,y:top(19800,800),w:800,h:22400-top(19800,800),v:1,kerb:100,name:'ANTOP HILL ROAD',light:1}),baigan:RD({x:26400,y:16719,w:600,h:34200-16719,v:1,kerb:60,name:'BAIGANWADI ROAD',light:1}),
  mello:RD({x:28600,y:17895,w:1200,h:34200-17895,v:1,kerb:150,median:60,name:"P. D'MELLO ROAD"})};
 const FR={lt:RD({x:13000,y:39500,w:18600,h:900,kerb:120,median:100,name:'LOKMANYA TILAK MARG'}),hutatma:RD({x:15000,y:44500,w:16600,h:800,name:'HUTATMA CHOWK ROAD',light:1}),
  bhagat:RD({x:17500,y:49400,w:14100,h:800,kerb:120,median:80,name:'SHAHID BHAGAT SINGH ROAD'}),dn:RD({x:24200,y:34200,w:800,h:44500-34200,v:1,name:'D.N. ROAD'}),
  mello:RD({x:28600,y:34200,w:1200,h:50300-34200,v:1,kerb:150,median:60,name:"P. D'MELLO ROAD"})};
 const allRoads=[...Object.values(WR),...Object.values(PR),...Object.values(FR)],onRoad=(x,y,m)=>allRoads.some(q=>inside(x,y,q,m))||SROADS.some(q=>pathDist(q.pts,x,y)<q.w/2+m);
 // the side roads that join Fort's (and Carnac Bunder Road's) west ends to Marine Drive
 const linkMD=(q,poly)=>{const cy=q.y+q.h/2;let x0=null;for(let x=q.x;x<q.x+q.w;x+=40)if(inPoly(poly,x,cy)){x0=x+200;break}if(x0===null)return;
  const pr=rnProj(MARINE,x0,cy);SROADS.push({id:'LK',name:'',hide:1,w:q.h,pts:[[pr.x,pr.y],[x0,cy]]})};
 linkMD(PR.carnac,parel);for(const q of [FR.lt,FR.hutatma,FR.bhagat])linkMD(q,fort);
 // Parel: the mall, the hospital, the gun shop; Antop Hill sits in the middle of it
 const pm={x:15000,y:18400,w:3300,h:1500,front:'s',name:'LALBAUG CENTRAL MALL',seed:63};pm.lot={x:14800,y:19950,w:3700,h:1500};pm.cars=H.lotCars(pm.lot,63);H.mall(pm);
 const ph={x:22000,y:31500,w:1700,h:1250,front:'n',name:'PAREL GENERAL HOSPITAL',seed:13};ph.amb={x:23800,y:31700,w:180,h:420};H.clinic(ph);
 const pa={x:11000,y:22600,w:900,h:520,front:'n',name:'CHOR BAZAAR ARMS'};H.armsShop(pa,'ARMS','CHOR BAZAAR ARMS');
 const fh={x:25600,y:40700,w:1700,h:1250,front:'n',name:'ST. GEORGE HOSPITAL',seed:21};fh.amb={x:27400,y:40900,w:180,h:420};H.clinic(fh);
 const town=(T)=>{T.under=1;H.town(T)};
 town({key:'worli',label:'WORLI',style:'mid',seed:8181,poly:worli,margin:100,roads:Object.values(WR),lanes:[{x:-3200,y:30600,w:6500,h:500}],
  landmarks:[DHOBI,hallOf('slDhobi'),{x:-4600,y:20600,w:2100,h:400}],obstacles:[]});
 town({key:'parel',label:'PAREL',style:'mid',seed:8282,poly:parel,margin:100,roads:Object.values(PR),lanes:[{x:14400,y:26200,w:2100,h:500},{x:25500,y:26150,w:900,h:500}],
  landmarks:[ANTOP,{x:pm.lot.x,y:pm.y,w:pm.lot.w,h:pm.lot.y+pm.lot.h-pm.y},ph,ph.amb,pa],obstacles:[]});
 town({key:'fort',label:'FORT',style:'lux',seed:8383,poly:fort,margin:100,roads:Object.values(FR),lanes:[],names:['SEA VIEW MANSIONS','OVAL HEIGHTS','KALA GHODA HOUSE','CUFFE TOWERS','NARIMAN COURT','MARINE CHAMBERS','HORNIMAN TERRACE','ART DECO HOUSE'],
  landmarks:[CRAWFORD,CST,hallOf('slCrawford'),hallOf('slMarine'),fh,fh.amb],obstacles:[]});
 // ---------- Antop Hill: a gully maze right up to the station door ----------
 M.slums.push(mazeSlum(M,{name:'ANTOP HILL',poly:rectPoly(ANTOP),box:ANTOP,seed:7272,onRoad,inR:inSouth,keep:[{x:20400,y:22500,w:2200,h:1400}],solid:[hallOf('slAntop')],
  market:[[[16550,26450],[19000,26300],[21500,26600],[25450,26400]],[[21500,23800],[21300,25200],[21500,26600]]],katta:'PAPPU PUNCTURE WALA'}));
 // ---------- Chand Mahal: the marble mausoleum in its walled garden ----------
 {const C=CHAND,cx=C.x+C.w/2,gate={x:cx,y:C.y+C.h};S.chand={...C,cx,gate,plinth:{x:cx-1500,y:C.y+600,w:3000,h:2600},pool:{x:cx-300,y:C.y+3700,w:600,h:2900},
   mosques:[{x:C.x+350,y:C.y+1000,w:1200,h:1800},{x:C.x+C.w-1550,y:C.y+1000,w:1200,h:1800}]};
  const K=S.chand,wl=[[C.x,C.y,C.x+C.w,C.y],[C.x,C.y,C.x,C.y+C.h],[C.x+C.w,C.y,C.x+C.w,C.y+C.h],[C.x,C.y+C.h,cx-380,C.y+C.h],[cx+380,C.y+C.h,C.x+C.w,C.y+C.h]];
  for(const [a,b,c,d] of wl)fillCapsule(a,b,c,d,70,2);fillRect(K.plinth,2);fillRect(K.pool,2);for(const q of K.mosques)fillRect(q,2);
  K.minarets=[[K.plinth.x+160,K.plinth.y+160],[K.plinth.x+K.plinth.w-160,K.plinth.y+160],[K.plinth.x+160,K.plinth.y+K.plinth.h-160],[K.plinth.x+K.plinth.w-160,K.plinth.y+K.plinth.h-160]];
  K.cypress=[];for(let y=C.y+3800;y<C.y+C.h-300;y+=520)for(const x of [cx-800,cx+800]){K.cypress.push({x,y});fillCircle(x,y,30,2)}   // cypresses along the walk
  for(let i=0;i<46;i++){const x=C.x+300+r()*(C.w-600),y=C.y+3500+r()*(C.h-3900);if(Math.abs(x-cx)<1100||Math.abs(y-C.y-4800)<500||M.trees.some(t=>Math.hypot(t.x-x,t.y-y)<420))continue;M.trees.push({x,y,r:150+r()*80,seed:Math.floor(r()*1e6)})}
  for(let i=0;i<60;i++){const x=-10200+r()*12000,y=10400+r()*10000;if(!inPoly(edge,x,y)||inside(x,y,C,500)||inPoly(worli,x,y)||x>-300||M.trees.some(t=>Math.hypot(t.x-x,t.y-y)<500))continue;
   const dx=Math.min(...[[D6,D5]].map(([a,b])=>segDist(x,y,a[0],a[1],b[0],b[1])));if(dx<400)continue;M.trees.push({x,y,r:170+r()*90,seed:Math.floor(r()*1e6)})}
  S.grounds.push({poly:[[-10900,9900],[2600,9900],[2600,20600],[-10900,20600]],col:'#6f8a4a',kind:'lawn'});
  M.blips.push([{x:cx,y:C.y+C.h+150},'sight','CHAND MAHAL',1])}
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
 // ---------- Worli Dock: the apron, the pier, the ferry booth ----------
 S.dock={apron:{x:-4400,y:33100,w:4700,h:2300},booth:{x:-2300,y:34700,w:500,h:300}};fillRect(S.dock.booth,2);
 M.blips.push([{x:PIER.b[0],y:PIER.b[1]},'boat','FERRY TO MOTI TAPU',1]);
 // ---------- the Gateway of India, its plaza, the old hotel beside it ----------
 {const Gt=GATEWAY;S.gate={...Gt,arch:{x:Gt.x+Gt.w-1350,y:Gt.y+Gt.h-1100,w:1150,h:720},hotel:{x:28000,y:53600,w:1600,h:1200}};const A=S.gate.arch;
  fillRect({x:A.x,y:A.y,w:300,h:A.h},2);fillRect({x:A.x+A.w-300,y:A.y,w:300,h:A.h},2);fillRect(S.gate.hotel,2);
  const hs=H.shopAt(S.gate.hotel.x+S.gate.hotel.w/2,S.gate.hotel.y-70,'CAFE','food','SEA LOUNGE CAFE');hs.ux=0;hs.uy=1;
  for(let i=0;i<8;i++)M.palms.push({x:Gt.x+150+(i%4)*(Gt.w-300)/3,y:Gt.y+(i<4?120:Gt.h-120),r:190,seed:900+i});
  M.blips.push([{x:A.x+A.w/2,y:A.y},'sight','GATEWAY OF INDIA',1])}
 // ---------- Sassoon Dock: fish sheds, ice, crates, boats at the walls; a black boat at its own little jetty ----------
 {const D=SASSOON;S.sassoon={...D,sheds:[{x:D.x+400,y:D.y+700,w:1700,h:1000},{x:D.x+2600,y:D.y+700,w:1700,h:1000},{x:D.x+400,y:D.y+2300,w:1700,h:900},{x:D.x+2600,y:D.y+2300,w:1700,h:900}],crates:[],canteen:{x:D.x+1800,y:D.y+3700,w:900,h:600}};
  const Q=S.sassoon,gx=D.x+D.w/2;for(const [a,b,c,d] of [[D.x,D.y,gx-450,D.y],[gx+450,D.y,D.x+D.w,D.y],[D.x,D.y,D.x,D.y+1200],[D.x,D.y+1700,D.x,D.y+D.h],[D.x+D.w,D.y,D.x+D.w,D.y+D.h],[D.x,D.y+D.h,D.x+D.w,D.y+D.h]])fillCapsule(a,b,c,d,50,2);
  for(const s of Q.sheds)fillRect(s,2);fillRect(Q.canteen,2);
  for(let i=0;i<26;i++){const c={x:D.x+300+r()*(D.w-700),y:D.y+300+r()*(D.h-700),w:120,h:100,col:['#2f6f8f','#c0392b','#e8e2d8','#d4b106'][i%4]};if([...Q.sheds,Q.canteen].some(s=>hit(c,s,140))||Q.crates.some(o=>hit(c,o,60)))continue;Q.crates.push(c);fillRect(c,2)}
  const cs=H.shopAt(Q.canteen.x+Q.canteen.w/2,Q.canteen.y-70,'CAFE','food','SASSOON CHAI CANTEEN');cs.ux=0;cs.uy=1;
  for(let y=D.y+500;y<D.y+D.h-300;y+=700){S.boats.push({x:21500-(y%1400?0:250),y,ang:Math.PI/2+(r()-.5)*.3,l:700,seed:Math.floor(r()*1e6)});S.boats.push({x:28900+((y/700)%2?120:-60)-(y-56300)*.13,y,ang:Math.PI/2+(r()-.5)*.3,l:700,seed:Math.floor(r()*1e6)})}
  S.secret={x:SECRET_JETTY.b[0]-260,y:SECRET_JETTY.b[1]};S.boats=S.boats.filter(b=>Math.hypot(b.x-S.secret.x,b.y-S.secret.y)>1200);
  M.blips.push([{x:gx,y:D.y},'sight','SASSOON DOCK',1],[S.secret,'boat','SECRET BOAT',1])}
 // ---------- Colaba: the old buildings between Marine Drive, the Causeway and the docks ----------
 {const free=q=>inPoly(edge,q.x,q.y)&&inPoly(edge,q.x+q.w,q.y+q.h)&&inPoly(edge,q.x+q.w,q.y)&&inPoly(edge,q.x,q.y+q.h)&&!SROADS.some(o=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(o.pts,q.x+u*q.w,q.y+v*q.h)<o.w/2+260))
   &&![GATEWAY,SASSOON,S.gate.hotel,...M.stations.map(s=>s.hall)].some(o=>hit(q,o,300))&&!inPoly(fort,q.x+q.w/2,q.y+q.h/2)&&Math.min(...coastD(q))>500;
  const coastD=q=>[[q.x,q.y],[q.x+q.w,q.y+q.h],[q.x+q.w,q.y],[q.x,q.y+q.h]].map(([a,b])=>Math.min(...coast.map((p,i)=>i?segDist(a,b,coast[i-1][0],coast[i-1][1],p[0],p[1]):1e9)));
  for(let y=50500;y<56000;y+=900+r()*200)for(let x=19800;x<31000;x+=1000+r()*200){const q={x,y,w:700+r()*200,h:560+r()*200};if(!free(q))continue;
   const b={...q,kind:r()<.3?'tile':'flat',face:r()<.5?'up':'down',seed:Math.floor(r()*1e6),floors:2+Math.floor(r()*4)};M.blds.push(b);fillRect(b,2)}}
 // ---------- Moti Tapu: home. The house with the flag, the tea terraces, the workers' huts, the lighthouse ----------
 {S.hq={x:-13400,y:44200,w:2000,h:1500};S.hqYard={x:-14200,y:43500,w:3600,h:3000};fillRect(S.hq,2);
  for(const [a,b,c,d] of [[-14200,43500,-10600,43500],[-14200,43500,-14200,46500],[-10600,43500,-10600,46500],[-14200,46500,-12700,46500],[-12100,46500,-10600,46500]])fillCapsule(a,b,c,d,40,2);
  S.motiRing=[[-15500,47800],[-12400,47600],[-9000,46800],[-6800,48500],[-6400,53000],[-8500,58300],[-12800,60800],[-16600,58400],[-17600,52500],[-16800,49000],[-15500,47800]];
  S.motiSpur=[[-12400,47600],[-12400,46500]];S.motiJetty=[[-7700,42800],[-9200,44600],[-9400,46900]];
  for(let i=0;i<90;i++){const a=r()*Math.PI*2,q=Math.sqrt(r()),x=-11000+Math.cos(a)*3300*q,y=53800+Math.sin(a)*2300*q;S.tea.push({x,y,seed:i})}
  S.teaBox={x:-14500,y:51300,w:7000,h:5000};
  for(let i=0;i<40&&S.huts.length<7;i++){const h={x:-17200+r()*2600,y:49200+r()*3800,w:420,h:340,seed:Math.floor(r()*1e6)};if(!inPoly(moti,h.x,h.y)||!inPoly(moti,h.x+h.w,h.y+h.h)||S.huts.some(o=>hit(o,h,300))||pathDist(S.motiRing,h.x+h.w/2,h.y+h.h/2)<450)continue;S.huts.push(h);fillRect(h,2)}
  S.light={x:-12500,y:61000};fillCircle(S.light.x,S.light.y,230,2);
  S.teaHouse={x:-9600,y:47400,w:900,h:650};fillRect(S.teaHouse,2);const ts=H.shopAt(S.teaHouse.x+S.teaHouse.w/2,S.teaHouse.y-70,'CAFE','food','TAPU TEA HOUSE');ts.ux=0;ts.uy=1;
  for(let i=0;i<80;i++){const a=i/80*Math.PI*2,c={x:-11500,y:52300},q=1;let x=c.x+Math.cos(a)*9000,y=c.y+Math.sin(a)*12000;for(let k=0;k<60&&!inPoly(moti,x,y);k++){x+=(c.x-x)*.05;y+=(c.y-y)*.05}
   x+=(c.x-x)*.06;y+=(c.y-y)*.06;if(i%2&&!worldBlocked(x,y,60))M.palms.push({x,y,r:180+r()*60,seed:Math.floor(r()*1e6)})}
  for(let i=0;i<40;i++){const x=-18000+r()*14000,y=42000+r()*20000;if(!inPoly(moti,x,y)||inside(x,y,S.teaBox,200)||inside(x,y,S.hqYard,300)||pathDist(S.motiRing,x,y)<400||worldBlocked(x,y,200))continue;M.trees.push({x,y,r:170+r()*90,seed:Math.floor(r()*1e6)})}
  M.blips.push([{x:S.hq.x+S.hq.w/2,y:S.hq.y},'home','SYNDICATE HQ',1],[{x:JETTY.b[0],y:JETTY.b[1]},'boat','FERRY TO WORLI',1])}
 // ---------- Kaala Tapu: seen from the shore, closed off ----------
 {const kb=polyBox(kaala);S.kaalaBox=kb;S.kaalaHills=[];for(let i=0;i<60&&S.kaalaHills.length<9;i++){const x=kb.x+1500+r()*(kb.w-3000),y=kb.y+1500+r()*(kb.h-6000),rad=1100+r()*900;
   if(!inPoly(kaala,x,y)||S.kaalaHills.some(h=>Math.hypot(h.x-x,h.y-y)<(h.r+rad)*.7))continue;const n=7,pts=[...Array(n).keys()].map(k=>{const a=k/n*Math.PI*2+r()*.4;return[Math.cos(a)*rad*(.75+r()*.35),Math.sin(a)*rad*(.75+r()*.35)]});S.kaalaHills.push({x,y,r:rad,pts,snow:0,seed:i})}
  S.naag={x:-22000,y:32600,w:3400,h:2600};S.naagLoop=[[-23200,31500],[-17600,31200],[-16600,34200],[-18200,36700],[-22600,36600],[-24000,34000],[-23200,31500]]}
 // ---------- names on the map ----------
 const c=q=>[q.x+q.w/2,q.y+q.h/2];
 S.names.push(['CHAND MAHAL',...c(CHAND)],['DHOBI GHAT',...c(DHOBI)],['WORLI DOCK',-2400,36400],['CRAWFORD MARKET',...c(CRAWFORD)],['MARINE DRIVE',13200,42000],['C.S.T.',...c(CST)],
  ['GATEWAY OF INDIA',...c(GATEWAY)],['SASSOON DOCK',...c(SASSOON)],['COLABA',24500,53500],['MOTI TAPU',-11500,50000],['KAALA TAPU · CLOSED',-20000,30500],['BANDRA-WORLI SEA LINK',-15000,14000]);
 // ---------- painting ----------
 const sb=polyBox(edge);for(const box of [sb,polyBox(moti),polyBox(kaala)])for(let cx=Math.floor(box.x/2048)*2048;cx<box.x+box.w;cx+=2048)for(let cy=Math.floor(box.y/2048)*2048;cy<box.y+box.h;cy+=2048){const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.3,draw:()=>drawSouthChunk(ch)})}
 for(const rd of SROADS){if(rd.bridge)continue;for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c2,d]=rd.pts[k],bx={x:Math.min(a,c2)-rd.w,y:Math.min(b,d)-rd.w,w:Math.abs(c2-a)+rd.w*2,h:Math.abs(d-b)+rd.w*2};
  for(const [layer,part] of [[7.32,0],[7.33,1],[7.34,2]])add({...bx,layer,draw:()=>drawMRoad(rd,k,part)})}}
 for(let k=1;k<L.length;k++){const [a,b]=L[k-1],[c2,d]=L[k],bx={x:Math.min(a,c2)-900,y:Math.min(b,d)-900,w:Math.abs(c2-a)+1800,h:Math.abs(d-b)+1800};for(let f=0;f<5;f++)add({...bx,layer:9.04+f*.002,draw:()=>drawSeaLink(k,f)})}   // painted in passes, so each segment's rounded ends tuck under its neighbour's deck
 {const pi=L.mids[4],p=S.pylon={x:L[pi][0],y:L[pi][1],s:lenOf(L.slice(0,pi+1))};add({x:p.x-3200,y:p.y-3200,w:6400,h:6400,layer:9.07,draw:drawPylon})}
 add({...grow(ANTOP,60),layer:7.365,draw:()=>drawAntopGround()});
 add({...grow(CHAND,300),layer:7.45,draw:drawChandGround});add({...grow(CHAND,300),layer:7.7,draw:drawChandMahal});
 add({...grow(DHOBI,200),layer:7.45,draw:drawDhobiGround});add({...grow(DHOBI,200),layer:7.7,draw:drawDhobiLines});
 add({...grow(CRAWFORD,200),layer:7.6,draw:drawCrawford});
 add({...grow(S.dock.apron,200),layer:7.45,draw:drawWorliDock});
 for(const p of [PIER,JETTY,SECRET_JETTY]){const bx={x:Math.min(p.a[0],p.b[0])-500,y:Math.min(p.a[1],p.b[1])-500,w:Math.abs(p.b[0]-p.a[0])+1000,h:Math.abs(p.b[1]-p.a[1])+1000};add({...bx,layer:9.05,draw:()=>drawPier(p)})}
 add({...grow(GATEWAY,400),layer:7.45,draw:drawGatewayPlaza});add({...grow(GATEWAY,400),layer:7.7,draw:drawGateway});add({...grow(S.gate.hotel,200),layer:7.6,draw:drawHotel});
 add({...grow(SASSOON,200),layer:7.45,draw:drawSassoonGround});add({...grow(SASSOON,200),layer:7.6,draw:drawSassoon});
 for(const b of S.boats)add({x:b.x-500,y:b.y-500,w:1000,h:1000,layer:9.06,draw:()=>drawBoat(b)});
 add({x:S.secret.x-500,y:S.secret.y-400,w:1000,h:800,layer:9.06,draw:drawSecretBoat});
 for(const q of S.lamps)add({x:q.x-80,y:q.y-80,w:160,h:160,layer:7.66,draw:()=>{gd(q.x+10,q.y+12,22,'rgba(0,0,0,.25)');gd(q.x,q.y,20,'#3a3f44');gd(q.x,q.y,11,'#fff2c0')}});
 const mb=polyBox(moti);add({...mb,layer:7.35,draw:drawMotiPaths});add({...grow(S.hqYard,200),layer:7.6,draw:drawHQ});add({...grow(S.teaBox,300),layer:7.45,draw:drawTea});
 for(const h of S.huts)add({...grow(h,80),layer:7.6,draw:()=>drawMotiHut(h)});add({x:S.light.x-600,y:S.light.y-600,w:1200,h:1200,layer:7.7,draw:drawLighthouse});add({...grow(S.teaHouse,200),layer:7.6,draw:drawTeaHouse});
 add({...grow(S.kaalaBox,200),layer:7.6,draw:drawKaala})}
// ---------- the doors, the walls, the names ----------
function southWalls(x,y){if(!SOUTH)return null;if(inPoly(SOUTH.edge,x,y))return{poly:SOUTH.edge,says:SOUTH.says};if(inPoly(SOUTH.moti,x,y))return{poly:SOUTH.moti,says:SOUTH.moti.map(()=>'The Arabian Sea. Worli is back across the water: take the ferry.')};return null}
function southZone(x,y){const S=SOUTH;
 if(inside(x,y,ANTOP,300)||inside(x,y,CHAND,300)||inside(x,y,DHOBI,200)||inside(x,y,SASSOON,300)||inside(x,y,CRAWFORD,200))return null;
 if(inPoly(S.moti,x,y))return{key:'MOTI TAPU',style:'village',cap:1};
 const T=MAIN.towns.find(T=>T.under&&inPoly(T.poly,x,y));if(T)return{key:T.key,style:T.style==='lux'?'lux':'mid',cap:T.style==='lux'?9:7,T};
 if(y>50300)return{key:'COLABA',style:'mid',cap:5};return null}
function southDoors(){if(!SOUTH||driving||ferry)return false;
 const W=PIER.b,J=JETTY.b,near=(p,d)=>Math.hypot(P.x-p[0],P.y-p[1])<d;
 if(!ferryArmed){if(!near(W,420)&&!near(J,420))ferryArmed=true;return false}
 if(near(W,170)){startFerry(1);return true}
 if(near(J,170)){startFerry(-1);return true}
 if(Math.hypot(P.x-SECRET_JETTY.b[0],P.y-SECRET_JETTY.b[1])<200&&!thought){think("A black speedboat with no name. The Naag Syndicate's, they say. Kaala Tapu is closed off. For now.",4200);return false}
 return false}
// The ferry: walk to the end of Worli's pier (or Moti Tapu's jetty) and you are aboard. It runs on its own across.
function ferryRoute(){const W=PIER.b,J=JETTY.b,pts=[];for(let i=0;i<=24;i++){const t=i/24,cx=-2600,cy=41800,u=1-t;pts.push([u*u*W[0]+2*u*t*cx+t*t*J[0],u*u*W[1]+2*u*t*cy+t*t*J[1]])}return pts}
function startFerry(way){const pts=ferryRoute();if(way<0)pts.reverse();ferry={pts,len:lenOf(pts),s:0,way};held.clear();target=null;
 think(way>0?'All aboard for Moti Tapu.':'Back to Worli Dock.',2400)}
function ferryTick(dt){if(paused)return;const F=ferry;F.s+=dt*Math.min(320,60+F.s*1.2,60+(F.len-F.s)*1.2);
 if(F.s>=F.len){const end=F.way>0?JETTY:PIER,[a,b]=end.b,[c,d]=end.a,l=Math.hypot(c-a,d-b);P.x=a+(c-a)/l*320;P.y=b+(d-b)/l*320;dir=Math.atan2(d-b,c-a);ferry=null;ferryArmed=false;
  think(F.way>0?'Moti Tapu. Home.':'Worli Dock.',2200);return}
 const p=along(F.pts,F.s);P.x=p.x;P.y=p.y;dir=p.ang}
function southPlace(){const x=P.x,y=P.y,S=SOUTH;
 if(ferry)return 'THE FERRY · '+(ferry.way>0?'TO MOTI TAPU':'TO WORLI DOCK');
 const st=S.stations.find(s=>inside(x,y,s.hall,400));if(st)return st.name==='C.S.T.'?'C.S.T. · SOUTH TERMINUS':st.name+' STATION';
 if(onSeaLink(x,y))return 'BANDRA-WORLI SEA LINK';
 if(inPoly(S.moti,x,y))return 'MOTI TAPU'+(inside(x,y,S.hqYard,200)?' · SYNDICATE HQ':inside(x,y,S.teaBox)?' · TEA GARDENS':Math.hypot(x-S.light.x,y-S.light.y)<1500?' · LIGHTHOUSE':'');
 if(onPier(x,y))return segDist(x,y,...SECRET_JETTY.a,...SECRET_JETTY.b)<400?'SASSOON DOCK · THE OLD JETTY':segDist(x,y,...JETTY.a,...JETTY.b)<400?'MOTI TAPU · JETTY':'WORLI DOCK · FERRY PIER';
 if(inside(x,y,CHAND,400))return 'CHAND MAHAL';if(x<2600&&y<20600)return 'CHAND MAHAL GARDENS';
 if(inside(x,y,DHOBI,150))return 'WORLI · DHOBI GHAT';if(inside(x,y,ANTOP))return 'ANTOP HILL';if(inside(x,y,CRAWFORD,300))return 'FORT · CRAWFORD MARKET';
 if(inside(x,y,GATEWAY,300))return 'COLABA · GATEWAY OF INDIA';if(inside(x,y,SASSOON,200))return 'COLABA · SASSOON DOCK';if(inside(x,y,S.dock.apron,200))return 'WORLI DOCK';
 for(const m of MAIN.malls)if(inside(x,y,m,500)||inside(x,y,m.lot,100))return m.name;
 const rd=SROADS.find(q=>q.name&&pathDist(q.pts,x,y)<q.w/2+40);if(rd)return rd.name;
 const T=MAIN.towns.find(T=>T.under&&inPoly(T.poly,x,y));if(T){const q=T.roads.find(q=>inside(x,y,q));return T.label+(q?' · '+q.name:'')}
 return y>50000?'COLABA':'SOUTH MUMBAI'}
function southPeople(){const S=SOUTH;if(!S)return;const r=prng(4646),add2=(a,b,o={})=>{if(inSouth(a.x,a.y)&&inSouth(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18))PEOPLE.push({a,b,...look(),...o})};
 for(const rd of SROADS){if(rd.bridge||!rd.name)continue;const len=lenOf(rd.pts);for(let s=500;s<len-900;s+=900+r()*900){const p=along(rd.pts,s),q=along(rd.pts,s+600+r()*500),side=r()<.5?1:-1,o=side*(rd.w/2-45);
  add2({x:p.x+Math.sin(p.ang)*o,y:p.y-Math.cos(p.ang)*o},{x:q.x+Math.sin(q.ang)*o,y:q.y-Math.cos(q.ang)*o})}}
 for(let s=800;s<lenOf(MARINE)-1200;s+=380){const p=along(MARINE,s),q=along(MARINE,s+500+r()*500),o=720;add2({x:p.x-Math.sin(p.ang)*o,y:p.y+Math.cos(p.ang)*o},{x:q.x-Math.sin(q.ang)*o,y:q.y+Math.cos(q.ang)*o},{v:28+r()*25})}   // the evening walk along the sea wall
 const C=S.chand;for(let n=0;n<30;n++){const x=C.x+400+r()*(C.w-800),y=C.y+3400+r()*(C.h-3800);add2({x,y},{x:x+(r()-.5)*900,y:y+(r()-.5)*900},{v:30})}
 for(let n=0;n<22;n++){const y=DHOBI.y+300+Math.floor(r()*7)*560+290,x=DHOBI.x+200+r()*(DHOBI.w-1000);add2({x,y},{x:x+400+r()*500,y},{v:25})}
 for(let n=0;n<24;n++){const x=GATEWAY.x+200+r()*(GATEWAY.w-400),y=GATEWAY.y+200+r()*(GATEWAY.h-400);add2({x,y},{x:x+(r()-.5)*700,y:y+(r()-.5)*700},{v:30})}
 for(let n=0;n<20;n++){const x=SASSOON.x+200+r()*(SASSOON.w-400),y=SASSOON.y+200+r()*(SASSOON.h-400);add2({x,y},{x:x+(r()-.5)*900,y:y+(r()-.5)*300},{v:45})}
 for(let n=0;n<10;n++){const x=S.dock.apron.x+300+r()*(S.dock.apron.w-600),y=S.dock.apron.y+500+r()*1200;add2({x,y},{x:x+(r()-.5)*900,y},{v:35})}
 for(let n=0;n<16;n++){const t=S.tea[Math.floor(r()*S.tea.length)];add2({x:t.x,y:t.y},{x:t.x+(r()-.5)*800,y:t.y+(r()-.5)*200},{v:15,shirt:['#c0392b','#e8b21c','#2e8a6a'][n%3],saree:true})}   // tea pickers
 for(const s of S.stations){const q=s.out;for(let n=0;n<8;n++){const a={x:q.x+(r()-.5)*900,y:q.y+(r()-.5)*260};add2(a,{x:a.x+(r()-.5)*700,y:a.y+(r()-.5)*120},{v:35})}}}
// ---------- every frame: the ferry, under you or at its jetty ----------
function southDraw(t,v){if(!SOUTH)return;
 const W=PIER.b,J=JETTY.b,on=v.l<Math.max(W[0],J[0])+1500&&v.r>Math.min(W[0],J[0])-1500&&v.t<Math.max(W[1],J[1])+1500&&v.b>Math.min(W[1],J[1])-1500;
 if(ferry){const p=along(ferry.pts,ferry.s);drawFerry(p.x,p.y,p.ang,t,1);if(ferry.way<0&&on)drawFerry(W[0]-300,W[1]+60,Math.PI*.75,t,0);else if(on)drawFerry(J[0]+260,J[1]-120,-Math.PI/4,t,0)}
 else if(on){drawFerry(W[0]-300,W[1]+60,Math.PI*.75,t,0);drawFerry(J[0]+260,J[1]-120,-Math.PI/4,t,0)}
 if(v.r>CST.x-2000&&v.l<CST.x+CST.w+2000&&v.b>CST.y-2000&&v.t<CST.y+CST.h+2000){const k=Math.floor(t)%60,cx=CST.x+CST.w/2,cy=CST.y+1250;   // the clock on the tower
  G.save();G.translate(cx,cy);G.rotate(k/60*Math.PI*2);gr(-4,-70,8,70,'#1a1a1a');G.restore()}}
function drawFerry(x,y,ang,t,moving){G.save();G.translate(x,y);G.rotate(ang);const bob=Math.sin(t*2)*6;
 if(moving)for(let i=1;i<6;i++){G.globalAlpha=.35-i*.05;ge(-520-i*120,0,120+i*40,60+i*30,0,'#e6f0f2')}G.globalAlpha=1;   // the wake
 ge(30,40,560,190,0,'rgba(0,0,0,.25)');G.beginPath();G.moveTo(-500,-170);G.lineTo(330,-170);G.quadraticCurveTo(560,-90,600,0);G.quadraticCurveTo(560,90,330,170);G.lineTo(-500,170);G.closePath();G.fillStyle='#f2efe6';G.fill();
 G.strokeStyle='#1f5fa8';G.lineWidth=26;G.stroke();gr(-430,-120+bob*.2,620,240,'#c8d6dc');gr(-400,-95,560,190,'#e8eef0');
 for(let i=0;i<5;i++)gr(-380+i*110,-95,70,190,'rgba(30,60,90,.25)');gr(200,-60,110,120,'#1f5fa8');gt('MOTI TAPU FERRY',-110,10,34,'#1f5fa8','center',520);G.restore()}
// ---------- painting ----------
function drawSouthChunk(ch){const S=SOUTH;G.save();G.beginPath();for(const p of [S.edge,S.moti,S.kaala]){p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()}G.clip();
 gr(ch.x,ch.y,ch.w,ch.h,'#7a705f');
 for(let i=0;i<300;i++){const s=ch.x*7+ch.y*3+i*1.3;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,10+rnd(s+.6)*30,6+rnd(s+.2)*8,i%3?'rgba(40,34,26,.16)':'rgba(170,160,130,.16)')}
 const green=(poly,col)=>{G.save();polyPath(poly);G.clip();gr(ch.x,ch.y,ch.w,ch.h,col);for(let i=0;i<260;i++){const s=ch.x*3+ch.y+i*1.9;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6,14+rnd(s+.2)*12,i%2?'rgba(40,70,25,.25)':'rgba(150,190,90,.22)')}G.restore()};
 for(const g of S.grounds)green(g.poly,g.col);green(S.moti,'#5f8a44');
 if(hit(ch,S.kaalaBox)){G.save();polyPath(S.kaala);G.clip();gr(ch.x,ch.y,ch.w,ch.h,'#3f4a36');for(let i=0;i<200;i++){const s=ch.x+ch.y*5+i*2.3;gd(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,40+rnd(s+.7)*90,i%2?'rgba(20,28,18,.35)':'rgba(80,95,60,.25)')}G.restore()}
 G.lineJoin='round';for(const p of [[...S.coast],[...S.moti,S.moti[0]],[...S.kaala,S.kaala[0]]]){gl(p,'#bba878',560);gl(p,'#9c8c62',170)}   // sand and rock at the water's edge
 G.restore()}
function southSurf(T){const S=SOUTH;G.lineJoin='round';for(const p of [S.coast,[...S.moti,S.moti[0]],[...S.kaala,S.kaala[0]]]){gl(p,'rgba(230,240,240,.4)',90);gl(p,'rgba(230,240,240,.15)',220)}}
function drawSeaLink(k,f){const glr=(p,c,w)=>gl(p,c,w,'round');const L=SEA_LINK.pts,[a,b]=L[k-1],[c,d]=L[k],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux,R=SEA_LINK.net,cw=SEA_LINK.w-150;
 G.lineCap='round';if(f===0){if(k>1&&k<L.length-1){glr([[a+40,b+70],[c+40,d+70]],'rgba(0,0,0,.28)',SEA_LINK.w+200);for(let s=0;s<len;s+=1400){gd(a+ux*s+40,b+uy*s+160,160,'rgba(0,0,0,.25)')}}return}   // its shadow on the water, and the piers' (a layer below every deck, so no shadow falls on the bridge)
 if(f===1)return glr([[a,b],[c,d]],'#8e8a80',SEA_LINK.w+90);if(f===2)return glr([[a,b],[c,d]],'#b4ae9f',SEA_LINK.w+40);if(f===3)return glr([[a,b],[c,d]],RN_TAR.main,cw);if(R)rnTar([a,b],[c,d],R,a*3+b);
 for(const o of [-1,1]){glr([[a+nx*o*(cw/2+30),b+ny*o*(cw/2+30)],[c+nx*o*(cw/2+30),d+ny*o*(cw/2+30)]],'#e8e2d0',22);glr([[a+nx*o*535,b+ny*o*535],[c+nx*o*535,d+ny*o*535]],'#d8d4cc',26)}
 if(R){let s0=0;for(let i=1;i<k;i++)s0+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);rnMarkings(R,s0,s0+len)}
 for(let s=300;s<len;s+=900)for(const o of [-1,1]){const x=a+ux*s+nx*o*520,y=b+uy*s+ny*o*520;gd(x,y,18,'#4a4f55');gd(x-nx*o*40,y-ny*o*40,14,'#fff2c0')}   // lamp posts
 if(k===SEA_LINK.longest){G.save();G.translate(a+ux*len*.5,b+uy*len*.5);G.rotate(Math.atan2(uy,ux));gt('BANDRA-WORLI SEA LINK',0,-cw/4+28,80,'rgba(240,235,220,.25)');G.restore()}}
function drawPylon(){const p=SOUTH.pylon,L=SEA_LINK.pts;   // the cable-stayed tower where the bridge swings furthest out
 for(let i=-6;i<=6;i++){if(!i)continue;const q=along(L,p.s+i*420);gl([[p.x,p.y-80],[q.x,q.y]],'rgba(235,235,230,.85)',8)}
 gd(p.x+120,p.y+260,260,'rgba(0,0,0,.28)');gr(p.x-140,p.y-260,280,520,'#c9c4b8');gr(p.x-100,p.y-220,200,440,'#ddd8cc');gd(p.x,p.y,70,'#8e8a80');gt('SEA LINK',p.x,p.y+380,60,'rgba(255,255,255,.4)')}
function drawAntopGround(){const A=ANTOP;gr(A.x,A.y,A.w,A.h,'#5f5444');for(let i=0;i<1400;i++){const s=i*1.7;gr(A.x+rnd(s)*A.w,A.y+rnd(s+.4)*A.h,6+rnd(s+.6)*12,4,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8'][i%5])}}
function drawChandGround(){const K=SOUTH.chand,C=CHAND;gr(C.x,C.y,C.w,C.h,'#6f9a4c');   // the char bagh: lawns quartered by stone walks
 for(let i=0;i<600;i++){const s=i*2.1;gr(C.x+rnd(s)*C.w,C.y+rnd(s+.4)*C.h,6,16,i%2?'rgba(40,70,25,.25)':'rgba(170,210,110,.22)')}
 const cx=K.cx,y0=C.y+3400;gr(cx-500,y0,1000,C.h-3400,'#e0d6c0');gr(C.x+300,C.y+4800-250,C.w-600,500,'#e0d6c0');gr(C.x+300,y0,C.w-600,300,'#e0d6c0');
 gr(K.pool.x-60,K.pool.y-60,K.pool.w+120,K.pool.h+120,'#f2ede0');gr(K.pool.x,K.pool.y,K.pool.w,K.pool.h,'#3f8fa9');for(let y=K.pool.y+200;y<K.pool.y+K.pool.h;y+=400){gd(cx,y,30,'#e8f4f8')}   // the long pool, its fountains
 gr(cx-600,C.y+C.h,1200,800,'#d8cdb4');for(let x=cx-560;x<cx+560;x+=80)gr(x,C.y+C.h,4,800,'rgba(0,0,0,.08)')}   // the forecourt
function drawChandMahal(){const K=SOUTH.chand,C=CHAND,P0=K.plinth,cx=K.cx,cy=P0.y+P0.h/2;
 G.save();G.strokeStyle='#b0563a';G.lineWidth=70;G.strokeRect(C.x,C.y,C.w,C.h);G.restore();   // the red sandstone wall
 gr(cx-380,C.y+C.h-200,760,400,'#a84b33');gr(cx-300,C.y+C.h-160,600,320,'#c56a4a');gr(cx-150,C.y+C.h-200,300,400,'#3a2a20');gt('चाँद महल',cx,C.y+C.h+60,70,'#f2e6c8');   // the gatehouse
 for(const q of K.mosques){gr(q.x+50,q.y+60,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,'#a84b33');gr(q.x+60,q.y+60,q.w-120,q.h-120,'#c56a4a');for(const [a,b] of [[.5,.3],[.5,.5],[.5,.7]])gd(q.x+q.w*a,q.y+q.h*b,170,'#e8dccb')}
 gr(P0.x+80,P0.y+120,P0.w,P0.h,'rgba(0,0,0,.3)');gr(P0.x,P0.y,P0.w,P0.h,'#ece6da');G.strokeStyle='#d6cdbd';G.lineWidth=30;G.strokeRect(P0.x+40,P0.y+40,P0.w-80,P0.h-80);   // the marble plinth
 const m=1300;gp([[cx-m,cy-m*.7],[cx-m*.7,cy-m],[cx+m*.7,cy-m],[cx+m,cy-m*.7],[cx+m,cy+m*.7],[cx+m*.7,cy+m],[cx-m*.7,cy+m],[cx-m,cy+m*.7]],'#f6f2ea');   // the tomb, eight-sided
 for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])gd(cx+a*760,cy+b*640,230,'#ebe5d8');
 gd(cx+60,cy+90,620,'rgba(0,0,0,.18)');gd(cx,cy,620,'#fbf8f2');gd(cx-160,cy-170,420,'#ffffff');gd(cx,cy,620,'rgba(0,0,0,0)');G.strokeStyle='#e0d8c8';G.lineWidth=10;G.beginPath();G.arc(cx,cy,620,0,7);G.stroke();   // the great dome
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;gl([[cx+Math.cos(a)*200,cy+Math.sin(a)*200],[cx+Math.cos(a)*600,cy+Math.sin(a)*600]],'rgba(200,190,170,.35)',6)}gd(cx,cy,60,'#c9a227');
 for(const [x,y] of K.minarets){gd(x+40,y+50,150,'rgba(0,0,0,.28)');gd(x,y,150,'#ece6da');gd(x,y,110,'#f8f5ee');gd(x,y,50,'#c9a227')}
 for(const t of K.cypress){ge(t.x+20,t.y+40,70,150,0,'rgba(0,0,0,.25)');ge(t.x,t.y,70,150,0,'#2f5a32');ge(t.x-14,t.y-30,34,90,0,'#4a7a44')}}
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
function drawWorliDock(){const A=SOUTH.dock.apron,B=SOUTH.dock.booth;G.save();polyPath(SOUTH.edge);G.clip();gr(A.x,A.y,A.w,A.h,'#9a958a');for(let x=A.x;x<A.x+A.w;x+=400)gr(x,A.y,4,A.h,'rgba(0,0,0,.12)');for(let y=A.y;y<A.y+A.h;y+=400)gr(A.x,y,A.w,4,'rgba(0,0,0,.12)');G.restore();
 gr(B.x+20,B.y+24,B.w,B.h,'rgba(0,0,0,.3)');gr(B.x,B.y,B.w,B.h,'#1f5fa8');gr(B.x+20,B.y+20,B.w-40,B.h-40,'#e8eef0');gt('FERRY',B.x+B.w/2,B.y+B.h/2+14,40,'#1f5fa8');gt('WORLI DOCK',A.x+A.w/2,A.y+A.h-200,110,'rgba(255,244,214,.35)')}
function drawPier(p){const [a,b]=p.a,[c,d]=p.b,len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux;
 for(let s=0;s<len;s+=300)for(const o of [-1,1])gd(a+ux*s+nx*o*(p.w/2-20)+30,b+uy*s+ny*o*(p.w/2-20)+50,30,'rgba(0,0,0,.3)');
 G.lineCap='butt';gl([[a,b],[c,d]],'#5a4632',p.w);for(let s=0;s<len;s+=46)gl([[a+ux*s+nx*p.w/2,b+uy*s+ny*p.w/2],[a+ux*s-nx*p.w/2,b+uy*s-ny*p.w/2]],'rgba(0,0,0,.22)',5);   // planks
 for(const o of [-1,1])gl([[a+nx*o*(p.w/2-10),b+ny*o*(p.w/2-10)],[c+nx*o*(p.w/2-10),d+ny*o*(p.w/2-10)]],'#3a2a1c',18);
 for(let s=200;s<len;s+=600)for(const o of [-1,1])gd(a+ux*s+nx*o*(p.w/2-10),b+uy*s+ny*o*(p.w/2-10),22,'#2a1e14');G.lineCap='round'}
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
function drawSecretBoat(){const s=SOUTH.secret;G.save();G.translate(s.x,s.y);G.rotate(Math.PI);ge(20,30,300,110,0,'rgba(0,0,0,.3)');
 G.beginPath();G.moveTo(-280,-100);G.lineTo(160,-100);G.quadraticCurveTo(320,-40,340,0);G.quadraticCurveTo(320,40,160,100);G.lineTo(-280,100);G.closePath();G.fillStyle='#1c1726';G.fill();G.strokeStyle='#7a4fc0';G.lineWidth=12;G.stroke();
 gr(-120,-60,200,120,'#2c2440');gr(-100,-50,120,100,'rgba(150,110,220,.35)');G.restore()}
function drawMotiPaths(){const S=SOUTH;G.lineJoin='round';G.lineCap='round';for(const p of [S.motiRing,S.motiSpur,S.motiJetty]){gl(p,'#6f6250',500);gl(p,'#8c7a5c',420)}
 for(let i=1;i<S.motiRing.length;i++){const [a,b]=S.motiRing[i-1],[c,d]=S.motiRing[i],len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=60)for(const o of [-.25,.25]){const q=s/len;gr(a+(c-a)*q-(d-b)/len*420*o-6,b+(d-b)*q+(c-a)/len*420*o-6,12,12,'rgba(40,32,22,.2)')}}}
function drawHQ(){const S=SOUTH,h=S.hq,y=S.hqYard;gr(y.x,y.y,y.w,y.h,'#7aa05a');G.save();G.strokeStyle='#e8e0cc';G.lineWidth=40;G.strokeRect(y.x,y.y,y.w,y.h);G.restore();gr(y.x+1500,y.y+y.h-20,600,60,'#8c7a5c');
 gr(h.x+60,h.y+80,h.w,h.h,'rgba(0,0,0,.32)');gr(h.x,h.y,h.w,h.h,'#2e7d4f');gr(h.x+40,h.y+40,h.w-80,h.h-80,'#3a9a62');for(let x=h.x+40;x<h.x+h.w-40;x+=60)gr(x,h.y+40,6,h.h-80,'rgba(0,0,0,.1)');   // a green tin roof
 gr(h.x+h.w/2-20,h.y+40,40,h.h-80,'#256a40');gr(h.x+h.w/2-250,h.y+h.h,500,240,'#d8c8a0');gr(h.x+h.w/2-120,h.y+h.h,240,40,'#5a3a22');
 const fx=h.x+h.w+250,fy=h.y+200,t=performance.now()/1000;gr(fx-8,fy-400,16,420,'#6a6a6a');gp([[fx+8,fy-400],[fx+230,fy-350+Math.sin(t*3)*10],[fx+8,fy-290]],'#2e8a4a');   // the flag
 gt('SYNDICATE HQ',h.x+h.w/2,h.y-80,70,'#fff4d6')}
function drawTea(){const S=SOUTH;for(const t of S.tea){for(let k=-2;k<=2;k++)ge(t.x+k*90,t.y+Math.sin(k*.8+t.seed)*30,60,36,0,k%2?'#3f7a34':'#4f8f3c')}}
function drawMotiHut(h){gr(h.x+30,h.y+40,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x-30,h.y-30,h.w+60,h.h+60,'#8a6a3a');gr(h.x,h.y,h.w,h.h,'#a8804a');for(let x=h.x;x<h.x+h.w;x+=30)gr(x,h.y,4,h.h,'rgba(0,0,0,.15)');gr(h.x+h.w/2-6,h.y,12,h.h,'#6a4a2a')}
function drawLighthouse(){const L=SOUTH.light,t=performance.now()/1000;gd(L.x+60,L.y+90,240,'rgba(0,0,0,.3)');gd(L.x,L.y,230,'#f2f2ea');G.strokeStyle='#c0392b';G.lineWidth=46;G.beginPath();G.arc(L.x,L.y,150,0,7);G.stroke();gd(L.x,L.y,80,'#3a3f44');gd(L.x,L.y,50,'#ffe680');
 const a=t*.8;G.save();G.globalAlpha=.25;gp([[L.x,L.y],[L.x+Math.cos(a-.12)*560,L.y+Math.sin(a-.12)*560],[L.x+Math.cos(a+.12)*560,L.y+Math.sin(a+.12)*560]],'#fff6c0');G.restore()}
function drawTeaHouse(){const h=SOUTH.teaHouse;gr(h.x+30,h.y+40,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,'#9a6a3a');gr(h.x+30,h.y+30,h.w-60,h.h-60,'#b4844e');gr(h.x,h.y-70,h.w,70,'#2e7d4f');gt('TAPU TEA HOUSE',h.x+h.w/2,h.y-26,26,'#fff4d6','center',h.w-20)}
function drawKaala(){const S=SOUTH,N=S.naag;for(const p of S.kaalaHills){G.save();G.translate(p.x,p.y);gp(p.pts.map(([a,b])=>[a*1.06+60,b*1.06+80]),'rgba(0,0,0,.3)');
  for(let i=0;i<p.pts.length;i++){const a=p.pts[i],b=p.pts[(i+1)%p.pts.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,lit=(-mx-my)/(Math.hypot(mx,my)*1.414||1),v=Math.round(70+lit*30);gp([[0,0],a,b],`rgb(${v-10},${v+4},${v-14})`)}G.restore()}
 G.lineJoin='round';gl(S.naagLoop,'#3a3530',260);gl(S.naagLoop,'#5a5048',140);for(let i=1;i<S.naagLoop.length;i++){const [a,b]=S.naagLoop[i-1],[c,d]=S.naagLoop[i],len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=90){const q=s/len,x=a+(c-a)*q,y=b+(d-b)*q,nx=-(d-b)/len,ny=(c-a)/len;gl([[x+nx*110,y+ny*110],[x-nx*110,y-ny*110]],'#3a2a20',18)}}   // the closed line: rusting track
 gr(N.x+80,N.y+100,N.w,N.h,'rgba(0,0,0,.35)');G.save();G.strokeStyle='#2a2a2e';G.lineWidth=70;G.strokeRect(N.x-300,N.y-300,N.w+600,N.h+600);G.restore();gr(N.x,N.y,N.w,N.h,'#1e1c22');gr(N.x+200,N.y+200,N.w-400,N.h-400,'#2c2830');
 gr(N.x+N.w/2-500,N.y+N.h/2-300,1000,600,'#8a1414');gt('NAAG',N.x+N.w/2,N.y+N.h/2+40,160,'#f2e6c8');
 for(const [a,b] of [[N.x-300,N.y-300],[N.x+N.w+300,N.y-300],[N.x-300,N.y+N.h+300],[N.x+N.w+300,N.y+N.h+300]]){gr(a-120,b-120,240,240,'#3a3530');gr(a-80,b-80,160,160,'#5a5048')}   // watchtowers
 const e=S.naagLoop[1];gl([[e[0],e[1]],[e[0]+2400,e[1]-2000]],'#3a3530',260);gl([[e[0]+2200,e[1]-1830],[e[0]+2600,e[1]-2170]],'#c0392b',60);gl([[e[0]+2200,e[1]-2170],[e[0]+2600,e[1]-1830]],'#c0392b',60);   // a spur to nowhere, barred
 gt('CLOSED',e[0]+2400,e[1]-2350,90,'#ff6b5a')}
function drawCST(s){const h=s.hall,cx=h.x+h.w/2;gr(h.x+80,h.y+100,h.w,h.h,'rgba(0,0,0,.34)');gr(h.x,h.y,h.w,h.h,'#c8b48a');   // the terminus: Gothic stone, a dome over the middle, turrets at the corners
 for(let x=h.x+100;x<h.x+h.w-100;x+=220)gr(x,h.y+100,120,h.h-200,'#b8a07a');gr(h.x+200,h.y+h.h*.35,h.w-400,h.h*.3,'#a8402f');for(let x=h.x+220;x<h.x+h.w-220;x+=100)gr(x,h.y+h.h*.35,50,h.h*.3,'rgba(0,0,0,.12)');
 for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){const x=h.x+a*h.w,y=h.y+b*h.h;gd(x,y,320,'#b8a07a');gd(x,y,230,'#5e7a62');gd(x,y,60,'#c9a227')}
 gd(cx+40,h.y+1290,780,'rgba(0,0,0,.2)');gd(cx,h.y+1250,760,'#4e6a5a');gd(cx-180,h.y+1080,420,'#6a8a72');for(let i=0;i<12;i++){const a=i/12*Math.PI*2;gl([[cx+Math.cos(a)*150,h.y+1250+Math.sin(a)*150],[cx+Math.cos(a)*740,h.y+1250+Math.sin(a)*740]],'rgba(30,50,40,.35)',8)}
 gd(cx,h.y+1250,210,'#f4efe0');G.strokeStyle='#1a1a1a';G.lineWidth=8;G.beginPath();G.arc(cx,h.y+1250,200,0,7);G.stroke();gd(cx,h.y+1250,140,'#c9a227');   // the clock and the statue on top
 s.cols.forEach((c,i)=>gr(h.x+600+i*600,h.y+h.h-200,500,60,c));
 const d=doorOf(h,s.door);gr(d.x-420,d.y-160,840,160,'#3a2a20');gr(d.x-360,d.y-130,720,130,'#8a7458');gr(d.x-600,d.y+10,1200,110,'#1c2f6a');gt('C.S.T. · SOUTH TERMINUS',d.x,d.y+86,52,'#fff','center',1150)}
// ---------- the minimap ----------
function southMinimap(){const S=SOUTH;if(!S)return;const p=q=>{q.forEach((v,i)=>G[i?'lineTo':'moveTo'](v[0],v[1]));G.closePath()};
 G.save();G.beginPath();G.rect(GX0,4300,WORLD.w-GX0,WORLD.h-4300);p(EDGE);p(GOV.edge);if(COUNTRY)p(countryOutline());p(MAIN.edge);for(const q of S.lands)p(q);G.fillStyle='#2c5566';G.fill('evenodd');G.restore();   // the sea
 G.save();G.beginPath();for(const q of [S.edge,S.moti])p(q);G.clip();gr(GX0,4300,WORLD.w-GX0,WORLD.h-4300,'#a89c84');
 for(const g of S.grounds){polyPath(g.poly);G.fillStyle='#86a86a';G.fill()}polyPath(S.moti);G.fillStyle='#86a86a';G.fill();
 for(const T of MAIN.towns)if(T.under)minimapTown(T);
 const A=ANTOP;gr(A.x,A.y,A.w,A.h,'#8a7660');for(const Sl of MAIN.slums)if(Sl.name==='ANTOP HILL'){for(const h of Sl.houses)gr(h.x,h.y,h.w,h.h,'#5a4a3c');for(const m of Sl.market)gl(m,'#cdb98f',MARKET_W)}
 gr(CHAND.x,CHAND.y,CHAND.w,CHAND.h,'#7a9c5a');gr(S.chand.plinth.x,S.chand.plinth.y,S.chand.plinth.w,S.chand.plinth.h,'#fffdf6');gr(S.chand.pool.x,S.chand.pool.y,S.chand.pool.w,S.chand.pool.h,'#5fa8c0');
 gr(DHOBI.x,DHOBI.y,DHOBI.w,DHOBI.h,'#8fa3a8');for(const q of [S.crawford.hall,S.gate.hotel,S.hq,S.teaHouse,...S.sassoon.sheds,...S.stations.map(s=>s.hall)])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 gr(GATEWAY.x,GATEWAY.y,GATEWAY.w,GATEWAY.h,'#d8ccb0');gr(SASSOON.x,SASSOON.y,SASSOON.w,SASSOON.h,'#9a948a');gr(S.teaBox.x,S.teaBox.y,S.teaBox.w,S.teaBox.h,'#5f9a4c');
 for(const b of MAIN.blds)if(b.y>40000)gr(b.x,b.y,b.w,b.h,'#6e6252');for(const q of [...MAIN.malls,...MAIN.clinics,...MAIN.arms])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 for(const rd of SROADS)if(!rd.bridge)gl(rd.pts,'#d8d0b8',rd.w*1.4,'round');gl(S.motiRing,'#c9b68e',420,'round');
 if(typeof NET!=='undefined'&&NET)for(const n of NET.ctl)if(n.ctl==='round'&&inSouth(n.x,n.y)){gd(n.x,n.y,RN_OUTER+120,'#d8d0b8');gd(n.x,n.y,RN_ISLAND,'#7fa35a')}
 G.restore();
 polyPath(S.kaala);G.fillStyle='#5a6a4e';G.fill();gr(S.naag.x,S.naag.y,S.naag.w,S.naag.h,'#1e1c22');G.setLineDash([400,300]);gl(S.naagLoop,'#7a7068',200);G.setLineDash([]);   // closed off
 for(const p of [PIER,JETTY,SECRET_JETTY])gl([p.a,p.b],'#b89a6a',p.w);
 gl(SEA_LINK.pts,'#e8e2d0',SEA_LINK.w*1.6,'round');G.setLineDash([300,300]);gl(ferryRoute(),'rgba(240,240,230,.7)',120);G.setLineDash([])}