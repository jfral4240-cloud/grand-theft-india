// The mainland: everything north of Dharavi on the big Mumbai map, at the same 65 world px per map px.
// Its coast follows the map's outline (traced from assets/mumbai-map.webp, then roughened so it reads as a real shore):
// the Arabian Sea down the west side with Juhu Beach, the map's top edge to the north, Thane Creek to the east, and
// Mahim Creek between it and the rest of the city to the south-west. It meets Dharavi along Dharavi's north wall
// (gates onto 90 Feet Road), Govandi along Govandi's back wall, and the outskirts along their open west and north sides.
// Districts, as numbered on the map: Appa Heights (2), Filmi Nagar (3), the Himshikhar Range (4) with Barfi Gaon (5)
// up a mountain trail past the checkpoint, Juhu (6), the airport (7), Jari Mari (8), Behrampada (9) and Udyog Yard (10).
// Between them: ordinary city blocks, main roads with traffic, and the metro lines carried on north.
// This file loads before dharavi.js, which calls mainlandBuild() and mainlandPeople() once Dharavi is laid out.
let MAIN=null;
const inMainland=(px,py)=>!!MAIN&&py<4300&&px>GX0&&px<42000&&inPoly(MAIN.edge,px,py);
// ---------- the shape of it ----------
const MAIN_COAST=[[870,4200],[-1500,3000],[-5200,2500],[-9800,2300],[-14000,1800],[-16800,600],[-18300,-1300],[-20300,-2500],
 [-21300,-6500],[-21900,-12000],[-23700,-15500],[-24800,-19000],[-25100,-23500],[-24900,-27500],[-24000,-30500],[-22800,-33800],[-21600,-36800],[-20600,-39000],
 [-12000,-39250],[0,-39100],[12000,-39350],[24000,-39150],[33000,-39300],[39500,-39050],[39800,-33000],[39600,-26000],[39800,-20000],[40600,-15500],[41300,-12000],[41473,-10000]];
const MAIN_BORDER=[[26400,-10000],[26400,4521],[23620,2900],[16145,625]];   // the outskirts, Govandi, Dharavi (back to the start)
const MROADS=[   // main roads: centre lines, widths. 'path' is a dirt trail
 {id:'A',name:'LINK ROAD',w:900,pts:[[-6475,-38600],[-6475,-23425],[-5955,-16925],[-4800,-7600],[1500,3283]]},
 {id:'B',name:'SAHAR AIRPORT ROAD',w:900,pts:[[-21000,-16925],[-4655,-16925],[-1080,-21150],[27520,-22450],[34670,-23100],[37000,-23300]]},
 {id:'C',name:'CHECKPOINT ROAD',w:900,pts:[[27520,-22450],[29795,-16925],[29200,-12000],[29200,-10400]]},
 {id:'D',name:'L.B.S. MARG',w:900,pts:[[-18300,-3900],[-4800,-7600],[11595,-4250],[25850,-1300]]},
 {id:'E',name:'EASTERN EXPRESS HIGHWAY',w:900,pts:[[25850,-22374],[25850,2700]]},
 {id:'F',name:'90 FEET ROAD',w:900,pts:[[1500,3283],[16170,-100],[23838,2183],[25850,2700]]},
 {id:'G',name:'FILM CITY ROAD',w:800,pts:[[-8700,-31875],[3100,-32200]]},
 {id:'H',name:'AIRPORT ROAD (GATE 2)',w:600,pts:[[12000,-4170],[12000,-9700]]},
 {id:'I',name:'AIRPORT ROAD (GATE 1)',w:600,pts:[[3000,-21430],[3000,-20150]]},
 {id:'J',name:'JARI MARI ROAD',w:600,pts:[[29795,-16925],[32800,-16925]]},
 {id:'K',name:'HIMSHIKHAR TRAIL',w:380,kind:'path',pts:[[37000,-23300],[37300,-25200],[36700,-27000],[37200,-28700],[36000,-30200],[34800,-31100]]}];
const APPA=[[-19475,-36945],[-8685,-36945],[-8425,-27455],[-13755,-26350],[-19735,-28300]];
const FILMI={x:3145,y:-38050,w:9750,h:11700};
const AIRPORT=[[-1000,-20100],[24400,-21000],[24700,-10100],[-300,-8900]];
const RUNWAY={a:[1400,-15200],b:[23000,-16100],w:1400};
const HIMSHIKHAR=[[16600,-39800],[40800,-39800],[40800,-24800],[38500,-24300],[35000,-24900],[31000,-24400],[27000,-25000],[23000,-24500],[19500,-25100],[17000,-24800],[16300,-30000],[16900,-35000]];
const BARFI={x:33370,y:-32300,rx:3300,ry:2100};
const JUHU_IN=[[-16300,600],[-17300,-2600],[-17800,-6500],[-18600,-12000],[-20300,-15500],[-21300,-19000],[-21700,-23500],[-21500,-27500],[-21000,-29600]];   // the beach's landward edge, south to north
const JUHU=[...JUHU_IN,[-27000,-29600],[-27000,2500],[-16300,2500]];
const JARI={x:32700,y:-21800,w:6200,h:11800};
const BEHRAM=[[15500,-8700],[25000,-9400],[25000,-2100],[15500,-4100]];
const UDYOG={x:-13400,y:-3000,w:10100,h:4200};
const CHECKPOINT={x:35700,y:-23170};
const MSTATIONS=[['APPA HEIGHTS',-11805,-32005],['JUHU',-20580,-19850],['FILMI NAGAR',10295,-29925],['AIRPORT',10945,-18550],['JARI MARI',35320,-14325],['BEHRAMPADA',23620,-6850]];
const rectPoly=r=>[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]];
const ellPoly=(e,n=28)=>[...Array(n).keys()].map(i=>[e.x+Math.cos(i/n*Math.PI*2)*e.rx,e.y+Math.sin(i/n*Math.PI*2)*e.ry]);
const polyBox=p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x=Math.min(...xs),y=Math.min(...ys);return{x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}};
const polyPath=p=>{G.beginPath();p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()};
function roughen(pts,seed){   // a natural-looking shore: each straight run gets small, smooth wobbles; the corners stay put
 const out=[];for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],len=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(len/600)),nx=-(d-b)/len,ny=(c-a)/len;
  for(let k=0;k<n;k++){const q=k/n,env=Math.sin(q*Math.PI),o=env*(Math.sin((a+b)*.001+q*9+seed)*170+Math.sin(q*23+seed*3)*70);out.push([a+(c-a)*q+nx*o,b+(d-b)*q+ny*o])}}
 out.push(pts[pts.length-1]);return out}
const segHits=(p1,p2,p3,p4)=>{const d=(p2[0]-p1[0])*(p4[1]-p3[1])-(p2[1]-p1[1])*(p4[0]-p3[0]);if(Math.abs(d)<1e-9)return null;
 const t=((p3[0]-p1[0])*(p4[1]-p3[1])-(p3[1]-p1[1])*(p4[0]-p3[0]))/d,u=((p3[0]-p1[0])*(p2[1]-p1[1])-(p3[1]-p1[1])*(p2[0]-p1[0]))/d;
 return t>0&&t<1&&u>0&&u<1?[p1[0]+(p2[0]-p1[0])*t,p1[1]+(p2[1]-p1[1])*t]:null};
// ---------- building it ----------
function mainlandBuild(){const r=prng(9191);
 const coast=roughen(MAIN_COAST,1.7),edge=[...coast,...MAIN_BORDER];
 const says=edge.map(([a,b],i)=>{if(i>=coast.length-1)return null;if(b>1500&&a<1000)return 'Mahim Creek. Dharavi is just across the water.';
  if(a<-15000)return 'The Arabian Sea. Nothing out there but water.';if(b<-38500)return 'The sea. This is as far north as the city goes.';return 'Thane Creek. Nothing that way but water and mud.'});
 const M=MAIN={edge,coast,says,roads:MROADS,blds:[],shacks:[],trees:[],peaks:[],huts:[],stalls:[],umbrellas:[],boats:[],planes:[],sheds:[],chimneys:[],containers:[],
  bungalows:[],pools:[],towers:[],studios:[],fence:[],gates:[],junctions:[],dGates:[],pillars:[],lanes:[],parks:[],grounds:[],stations:[],walkers:[]};
 // --- the ground: open inside the outline (the sea and the creeks stay solid); walls where it meets Dharavi and Govandi ---
 fillPoly(edge,0);
 fillCapsule(EDGE[0][0],EDGE[0][1],EDGE[1][0],EDGE[1][1],90,2);fillCapsule(EDGE[1][0],EDGE[1][1],EDGE[2][0],EDGE[2][1],90,2);
 fillCapsule(23620,2900,26400,4521,90,2);
 // --- a coarse map of what is taken, so the ordinary city blocks fill only what is left (100 px cells) ---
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
  for(let i=0;i<RW;i++){const px=RX0+i*RC+RC/2;let n=0;while(n<xs.length&&xs[n]<px)n++;if(n%2===0)out[j*RW+i]=1}}
  for(let j=0;j<RH;j++)for(let i=0;i<RW;i++){let o=0;for(let dj=-4;dj<=4&&!o;dj++)for(let di=-4;di<=4;di++){const jj=j+dj,ii=i+di;if(jj<0||ii<0||jj>=RH||ii>=RW||out[jj*RW+ii]){o=1;break}}if(o)RES[j*RW+i]=1}}
 for(const q of [[EDGE[0],EDGE[1]],[EDGE[1],EDGE[2]],[[23620,2900],[26400,4521]]])resLine(q,500);
 for(const rd of MROADS)resLine(rd.pts,rd.w+(rd.kind==='path'?400:260));
 const sideBox=(x,y,w,h)=>({x,y,w,h});
 // --- the metro lines, carried on north as the map draws them, with a new Northern line across the top ---
 const extend=(L,pre)=>{if(!L)return;L.path=[...pre,...L.path];L.len=lenOf(L.path)};
 extend(LINES[0],[[-11805,-32005],[-16680,-27000],[-20580,-19850],[-8555,-1975]]);LINES[0].trains.push([1,42000],[-1,60000]);
 extend(LINES[1],[[10295,-29925],[10945,-18550],[7045,-14975]]);LINES[1].trains.push([-1,30000]);
 const green=LINES.find(L=>L.path===GOV.green);extend(green,[[35320,-14325],[23620,-6850]]);
 LINES.push({path:[[-11805,-32005],[-5955,-31875],[-4330,-29925],[28495,-29925],[35320,-23750],[35320,-14325]],col:'#19b5d6',trains:[[1,0],[-1,26000]]});
 LINES[LINES.length-1].len=lenOf(LINES[LINES.length-1].path);
 for(const [name,x,y] of MSTATIONS){const L=LINES.find(L=>pathDist(L.path,x,y)<5),cols=LINES.filter(L=>pathDist(L.path,x,y)<5).map(L=>L.col);
  let ang=0,best=1e9;for(let k=1;k<L.path.length;k++){const d=segDist(x,y,L.path[k-1][0],L.path[k-1][1],L.path[k][0],L.path[k][1]);if(d<best){best=d;ang=Math.atan2(L.path[k][1]-L.path[k-1][1],L.path[k][0]-L.path[k-1][0])}}
  M.stations.push({name,x,y,ang,cols});resRect(sideBox(x-1000,y-1000,2000,2000))}
 const inHim=(x,y)=>inPoly(HIMSHIKHAR,x,y)&&!(((x-BARFI.x)/BARFI.rx)**2+((y-BARFI.y)/BARFI.ry)**2<1);
 const onRoad=(x,y,m)=>MROADS.some(rd=>pathDist(rd.pts,x,y)<rd.w/2+m);
 const runwayDist=(x,y)=>segDist(x,y,RUNWAY.a[0],RUNWAY.a[1],RUNWAY.b[0],RUNWAY.b[1]);
 for(const L of LINES)for(let d=900;d<L.len;d+=1800){const p=along(L.path,d);if(!inMainland(p.x,p.y)||inHim(p.x,p.y)||inPoly(HIMSHIKHAR,p.x,p.y)||onRoad(p.x,p.y,140)||runwayDist(p.x,p.y)<RUNWAY.w/2+900)continue;
  if(M.stations.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<900))continue;M.pillars.push(p);fillRect({x:p.x-75,y:p.y-75,w:150,h:150},2);resRect({x:p.x-75,y:p.y-75,w:150,h:150},120)}
 for(const L of LINES)resLine(L.path.filter(q=>q[1]<4300),VIADUCT-300);   // nothing tall right under the viaducts
 // --- the districts reserve their ground first ---
 M.RES=RES;M.RESW=RW;M.free=free;
 for(const p of [APPA,AIRPORT,BEHRAM,HIMSHIKHAR,JUHU])resPoly(p,250);for(const q of [FILMI,JARI,UDYOG])resRect(q,250);
 resRect({x:CHECKPOINT.x-900,y:CHECKPOINT.y-900,w:1800,h:1800});
 M.grounds.push({poly:JUHU,col:'#d6c18b',kind:'sand'},{poly:APPA,col:'#6b8c4a',kind:'lawn'},{poly:AIRPORT,col:'#7c8655',kind:'grass'},{poly:HIMSHIKHAR,col:'#6f6b64',kind:'rock'},
  {poly:ellPoly(BARFI),col:'#e4eaee',kind:'snow'},{poly:BEHRAM,col:'#6a5946',kind:'dirt'},{poly:rectPoly(JARI),col:'#6a5946',kind:'dirt'},{poly:rectPoly(UDYOG),col:'#7d7a72',kind:'yard'},{poly:rectPoly(FILMI),col:'#857c6b',kind:'paved'});
 for(const g of M.grounds)g.box=polyBox(g.poly);
 // --- the Himshikhar Range: solid rock, except the trail up to Barfi Gaon and the village's clearing ---
 fillPoly(HIMSHIKHAR,2);fillPoly(ellPoly(BARFI),0);
 {const K=MROADS.find(q=>q.id==='K');for(let k=1;k<K.pts.length;k++)fillCapsule(K.pts[k-1][0],K.pts[k-1][1],K.pts[k][0],K.pts[k][1],K.w,0);
  const nearTrail=(x,y)=>pathDist(K.pts,x,y);
  for(let n=0;n<900&&M.peaks.length<95;n++){const x=16600+r()*24200,y=-39800+r()*15200,rad=650+r()*1050;
   if(!inPoly(HIMSHIKHAR,x,y)||nearTrail(x,y)<rad*.8+250||((x-BARFI.x)/(BARFI.rx+rad*.7))**2+((y-BARFI.y)/(BARFI.ry+rad*.7))**2<1)continue;
   if(M.peaks.some(p=>Math.hypot(p.x-x,p.y-y)<(p.r+rad)*.55))continue;
   const n2=6+Math.floor(r()*3),pts=[...Array(n2).keys()].map(i=>{const a=i/n2*Math.PI*2+r()*.4;return[Math.cos(a)*rad*(.75+r()*.35),Math.sin(a)*rad*(.75+r()*.35)]});
   M.peaks.push({x,y,r:rad,pts,snow:.3+r()*.25+(y<-33000?.12:0),seed:Math.floor(r()*1e6)})}
  M.peaks.sort((a,b)=>a.y-b.y);
  for(let x=16800;x<40000;x+=170+r()*160){let y=-24200;for(let k=0;k<40;k++){if(inPoly(HIMSHIKHAR,x,y-100))break;y-=100}   // the forest along the foot of the range
   for(let k=0;k<3;k++){const t={x:x+(r()-.5)*120,y:y-60-r()*600,r:110+r()*80,seed:Math.floor(r()*1e6),pine:1};if(inHim(t.x,t.y)&&nearTrail(t.x,t.y)>t.r+260)M.trees.push(t)}}
  // Barfi Gaon: snow-roofed houses round a little gompa, prayer flags strung between them
  const B=BARFI;M.gompa={x:B.x-500,y:B.y-1500,w:1000,h:700};fillRect(M.gompa,2);
  for(let n=0;n<60&&M.huts.length<11;n++){const a=r()*Math.PI*2,q=.35+r()*.5,h={x:B.x+Math.cos(a)*B.rx*q-260,y:B.y+Math.sin(a)*B.ry*q-200,w:420+r()*160,h:340+r()*120,seed:Math.floor(r()*1e6)};
   if(M.huts.some(o=>hit(h,o,260))||hit(h,M.gompa,300)||nearTrail(h.x+h.w/2,h.y+h.h/2)<520)continue;if(((h.x+h.w/2-B.x)/(B.rx-400))**2+((h.y+h.h/2-B.y)/(B.ry-400))**2>1)continue;M.huts.push(h);fillRect(h,2)}
  M.pond={x:B.x+900,y:B.y+700,rx:520,ry:300};for(let n=0;n<40;n++){const pd={x:B.x+(r()-.5)*B.rx,y:B.y+(r()-.2)*B.ry*.8,rx:520,ry:300};
   if(!M.huts.some(h=>hit({x:pd.x-pd.rx-120,y:pd.y-pd.ry-120,w:pd.rx*2+240,h:pd.ry*2+240},h))&&!hit({x:pd.x-pd.rx,y:pd.y-pd.ry,w:pd.rx*2,h:pd.ry*2},M.gompa,200)&&nearTrail(pd.x,pd.y)>900){M.pond=pd;break}}
  M.flags=[];for(const h of M.huts.slice(0,6))M.flags.push([[M.gompa.x+M.gompa.w/2,M.gompa.y+M.gompa.h/2],[h.x+h.w/2,h.y+h.h/2]])}
 // --- the airport: a fence with two gates, the runway, a taxiway, the cargo apron and terminal, hangars, planes ---
 {const A=AIRPORT;for(let k=0;k<4;k++){const [a,b]=A[k],[c,d]=A[(k+1)%4];M.fence.push([a,b,c,d])}
  const fy=(p,q,x)=>p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0]);M.gates.push({x:3000,y:fy(A[0],A[1],3000),w:600,side:'n'},{x:12000,y:fy(A[3],A[2],12000),w:600,side:'s'});
  for(const [a,b,c,d] of M.fence)fillCapsule(a,b,c,d,40,2);
  for(const g of M.gates)fillCapsule(g.x,g.y-300,g.x,g.y+300,g.w-60,0);
  M.runway=RUNWAY;M.taxi={a:[2400,-17600],b:[21600,-18380],w:420};
  M.apron={x:5200,y:-19650,w:15000,h:1500};M.terminal={x:12400,y:-20450,w:5200,h:800};M.hangars=[{x:600,y:-19900,w:2100,h:1400},{x:600,y:-18300,w:2100,h:1400}];
  M.tanks=[{x:22200,y:-12000,r:420},{x:23200,y:-12000,r:420},{x:22700,y:-11000,r:420}];
  for(const q of [M.terminal,...M.hangars])fillRect(q,2);for(const t of M.tanks)fillCircle(t.x,t.y,t.r,2);
  const plane=(x,y,ang,l,col)=>{const p={x,y,ang,l,col};M.planes.push(p);const cx=Math.cos(ang),sy=Math.sin(ang);fillCapsule(x-cx*l*.48,y-sy*l*.48,x+cx*l*.48,y+sy*l*.48,l*.13,2);
   fillCapsule(x-sy*l*.45-cx*l*.05,y+cx*l*.45-sy*l*.05,x+sy*l*.45-cx*l*.05,y-cx*l*.45-sy*l*.05,l*.08,2)};
  plane(7200,-18900,0,1500,'#e8861c');plane(13600,-18900,0,1500,'#2f6f8f');plane(17600,-18900,0,1500,'#b5322a');
  M.remote={x:13500,y:-14400,w:7200,h:1500};plane(15300,-13650,Math.PI,1500,'#3a7d44');plane(18900,-13650,Math.PI,1700,'#e8e2d8');
  M.fire={x:3200,y:-13200,w:1400,h:800};fillRect(M.fire,2);
  M.sweep=[];for(let n=0;n<40;n++){const x=-300+r()*24800,y=-20900+r()*11800;if(inPoly(A,x,y)&&runwayDist(x,y)>RUNWAY.w/2+200)M.sweep.push({x,y,seed:n})}}   // wind socks, lights
 // --- Juhu Beach: food stalls at Chowpatty, umbrellas on the sand, fishing boats pulled up at the water's edge ---
 {const innerX=y=>{for(let k=1;k<JUHU_IN.length;k++){const [a,b]=JUHU_IN[k-1],[c,d]=JUHU_IN[k];if((y<=b&&y>=d)||(y>=b&&y<=d))return a+(c-a)*(y-b)/((d-b)||1)}return JUHU_IN[0][0]};
  const coastX=y=>{let best=-1e9;for(let k=1;k<coast.length;k++){const [a,b]=coast[k-1],[c,d]=coast[k];if(a>-15000)continue;if((y<=b&&y>=d)||(y>=b&&y<=d)){const x=a+(c-a)*(y-b)/((d-b)||1);best=Math.max(best,x)}}return best};
  M.juhuX=innerX;M.coastX=coastX;
  const WORDS=['PAV BHAJI','BHEL PURI','GOLA','PANI PURI','VADA PAV','CHAI','KULFI','SANDWICH','CORN'];
  for(let y=-28600;y<-3200;y+=520+r()*380){const busy=y>-19200&&y<-14800;if(!busy&&r()<.45)continue;
   const x=innerX(y)-420,s={x:x-150,y:y-110,w:300,h:220,seed:Math.floor(r()*1e6),word:WORDS[Math.floor(r()*WORDS.length)]};if(onRoad(x,y,300))continue;M.stalls.push(s);fillRect(s,2)}
  for(let n=0;n<70;n++){const y=-28800+r()*26000,a=innerX(y),b=coastX(y);if(b<-1e8||b>a-900)continue;const x=b+500+r()*(a-b-1400);if(onRoad(x,y,200))continue;M.umbrellas.push({x,y,seed:n,col:['#c0392b','#2f6f8f','#d4b106','#3a7d44','#e86a8a'][n%5]})}
  for(let y=-28000;y<-4000;y+=900+r()*1600){const b=coastX(y);if(b<-1e8)continue;const bt={x:b+360,y,ang:-Math.PI/2+.25*(r()-.5)+Math.PI*(r()<.5),l:620,seed:Math.floor(r()*1e6)};M.boats.push(bt);fillCircle(bt.x,bt.y,120,2)}
  M.tower={x:-21000,y:-12600};fillRect({x:M.tower.x-90,y:M.tower.y-90,w:180,h:180},2)}
 // --- Appa Heights: a walled, gated colony of bungalows with lawns and pools ---
 {const P=APPA;for(let k=0;k<P.length;k++){const [a,b]=P[k],[c,d]=P[(k+1)%P.length];fillCapsule(a,b,c,d,60,2)}
  const gy=-31875,gx=-8546;M.appaGate={x:gx,y:gy};fillCapsule(gx-300,gy,gx+600,gy,700,0);
  M.avenues=[{pts:[[gx+200,gy],[-18700,gy]],w:520},{pts:[[-14000,-36300],[-14000,-27100]],w:520}];
  for(const av of M.avenues)fillCapsule(av.pts[0][0],av.pts[0][1],av.pts[1][0],av.pts[1][1],av.w,0);
  const avBox=av=>grow(polyBox(av.pts),av.w/2+80);
  for(const y of [-36800,-34550,-31450,-29200,-26950])for(const x of [-19500,-17250,-13550,-11300,-9050]){const plot={x,y,w:2180,h:2130},above=y+plot.h<gy;
   const ok=[[0,0],[1,0],[0,1],[1,1]].every(([u,v])=>inPoly(P,plot.x+u*plot.w+(u?-220:220),plot.y+v*plot.h+(v?-220:220)));
   if(!ok||M.avenues.some(av=>hit(plot,avBox(av))))continue;
   if(LINES.some(L=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(L.path,plot.x+u*plot.w,plot.y+v*plot.h)<VIADUCT/2+200)))continue;
   const s=Math.floor(r()*1e6),bw=980+r()*300,bh=720+r()*200,hx=plot.x+(plot.w-bw)/2+(r()-.5)*300,hy=above?plot.y+plot.h-320-r()*150-bh:plot.y+320+r()*150;
   const h={x:hx,y:hy,w:bw,h:bh,seed:s,plot,drive:above?{x:hx+bw/2-110,y:hy+bh,w:220,h:plot.y+plot.h-hy-bh}:{x:hx+bw/2-110,y:plot.y,w:220,h:hy-plot.y}};
   M.bungalows.push(h);fillRect(h,2);
   const pool={x:h.x+(r()<.5?0:bw-560),y:above?h.y-160-300:h.y+bh+160,w:560,h:300};if(pool.y>plot.y+120&&pool.y+pool.h<plot.y+plot.h-120){M.pools.push(pool);fillRect(pool,2)}
   for(let k=0;k<4;k++){const tr={x:plot.x+180+r()*(plot.w-360),y:plot.y+180+r()*(plot.h-360),r:150+r()*90,seed:Math.floor(r()*1e6)};
    if(hit({x:tr.x-200,y:tr.y-200,w:400,h:400},h)||hit({x:tr.x-150,y:tr.y-150,w:300,h:300},pool)||hit({x:tr.x-60,y:tr.y-60,w:120,h:120},h.drive))continue;M.trees.push(tr)}}}
 // --- Filmi Nagar: studio sound stages, apartment towers and a garden ---
 {const F=FILMI;M.studios.push({x:F.x+700,y:F.y+900,w:2700,h:1800,n:1},{x:F.x+3900,y:F.y+900,w:2700,h:1800,n:2},{x:F.x+700,y:F.y+3300,w:2700,h:1700,n:3});
  M.filmiGarden={x:F.x+3900,y:F.y+3300,w:2700,h:1700};M.filmiLot={x:F.x+8150,y:F.y+5700,w:1300,h:2000};
  for(const y of [F.y+5700,F.y+8800])for(let x=F.x+600;x<F.x+F.w-1300;x+=2050){const t={x:x+(r()-.5)*200,y:y+(r()-.5)*200,w:1100+r()*250,h:1350+r()*300,seed:Math.floor(r()*1e6)};
   if(LINES.some(L=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(L.path,t.x+u*t.w,t.y+v*t.h)<VIADUCT/2+150)))continue;M.towers.push(t)}
  for(let y=F.y+900;y<F.y+5200;y+=2400)for(let x=F.x+7100;x<F.x+F.w-1300;x+=2050){const t={x,y,w:1150,h:1500,seed:Math.floor(r()*1e6)};
   if(LINES.some(L=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(L.path,t.x+u*t.w,t.y+v*t.h)<VIADUCT/2+150)))continue;M.towers.push(t)}
  for(const q of [...M.studios,...M.towers])fillRect(q,2);
  {const L2=M.filmiLot;for(let y=L2.y+40;y<L2.y+L2.h-200;y+=260)for(const x of [L2.x+40,L2.x+L2.w-480])if(rnd(x+y)<.7)fillRect({x:x+30,y:y+50,w:380,h:160},2)}   // parked cars
  const Gd=M.filmiGarden;for(let k=0;k<9;k++){const t={x:Gd.x+250+r()*(Gd.w-500),y:Gd.y+250+r()*(Gd.h-500),r:170+r()*90,seed:k+70};if(Math.hypot(t.x-Gd.x-Gd.w/2,t.y-Gd.y-Gd.h/2)<500)continue;M.trees.push(t)}
  fillCircle(Gd.x+Gd.w/2,Gd.y+Gd.h/2,200,2)}   // the fountain
 // --- Udyog Yard: a fenced industrial yard with sawtooth sheds, chimneys and stacked containers ---
 {const U=UDYOG,f=50;M.udyogFence=[[U.x,U.y,U.x+U.w,U.y],[U.x+U.w,U.y,U.x+U.w,U.y+U.h],[U.x+U.w,U.y+U.h,U.x,U.y+U.h],[U.x,U.y+U.h,U.x,U.y]];
  for(const [a,b,c,d] of M.udyogFence)fillCapsule(a,b,c,d,f,2);
  M.udyogGates=[{x:-8000,y:U.y,v:0},{x:U.x+U.w,y:-900,v:1},{x:-11000,y:U.y,v:0}];
  for(const g of M.udyogGates)g.v?fillCapsule(g.x-200,g.y,g.x+200,g.y,600,0):fillCapsule(g.x,g.y-200,g.x,g.y+200,600,0);
  for(const [x,y,w,h] of [[-12900,-2400,2600,1500],[-12900,-500,2600,1300],[-9600,-500,2300,1300],[-6200,-2400,2400,1400]]){const s={x,y,w,h,seed:Math.floor(r()*1e6)};
   if(LINES.some(L=>[[0,0],[1,0],[0,1],[1,1],[.5,.5]].some(([u,v])=>pathDist(L.path,s.x+u*s.w,s.y+v*s.h)<VIADUCT/2+150)))continue;M.sheds.push(s);fillRect(s,2)}
  for(const s of M.sheds){const c={x:s.x+s.w-150,y:s.y-120,r:90};M.chimneys.push(c);fillCircle(c.x,c.y,c.r,2)}
  for(let n=0;n<14;n++){const c={x:-9300+(n%4)*620,y:-2500+Math.floor(n/4)*330,w:560,h:260,col:['#a8402f','#2f5f8f','#3a6a4a','#c58a2a','#7a6a8a'][n%5]};
   if(M.sheds.some(s=>hit(c,s,120))||LINES.some(L=>pathDist(L.path,c.x+c.w/2,c.y+c.h/2)<VIADUCT/2+200))continue;M.containers.push(c);fillRect(c,2)}}
 // --- the slums: Behrampada and Jari Mari, shack roofs packed along narrow lanes ---
 const slum=(within,box)=>{   // rows of shacks, each row with its own crooked gullies; wider lanes every few rows
  let y=box.y,row=0;while(y<box.y+box.h){const rh=260+r()*220,lane=row%5===4?190:75+r()*30;let x=box.x-r()*300;
   while(x<box.x+box.w){const bw=220+r()*380,gap=r()<.35?75+r()*40:6+r()*14,q={x:x+r()*10,y:y+r()*16,w:bw,h:rh-r()*40};x+=bw+gap;
    const cs=[[q.x,q.y],[q.x+q.w,q.y],[q.x,q.y+q.h],[q.x+q.w,q.y+q.h]];if(!cs.every(([a,b])=>within(a,b)&&inMainland(a,b)))continue;
    if(onRoad(q.x+q.w/2,q.y+q.h/2,Math.max(q.w,q.h)/2+40)||M.stations.some(s=>Math.hypot(s.x-q.x-q.w/2,s.y-q.y-q.h/2)<900)||M.pillars.some(p=>inside(p.x,p.y,q,120)))continue;
    if(LINES.some(L=>pathDist(L.path,q.x+q.w/2,q.y+q.h/2)<VIADUCT/2-60))continue;
    M.shacks.push({...q,seed:Math.floor(r()*1e6)});fillRect(q,2)}
   if(lane>150)M.lanes.push({a:{x:box.x+r()*box.w*.5,y:y+rh+lane/2},b:{x:box.x+box.w*(.5+r()*.5),y:y+rh+lane/2}});
   y+=rh+lane;row++}};
 slum((x,y)=>inPoly(BEHRAM,x,y),polyBox(BEHRAM));slum((x,y)=>inside(x,y,JARI),JARI);
 // --- the checkpoint at the foot of the trail: a police booth and a boom across the road ---
 M.booth={x:CHECKPOINT.x-160,y:CHECKPOINT.y-900,w:320,h:280};fillRect(M.booth,2);
 GOV.watchmen.push({x:CHECKPOINT.x+260,y:CHECKPOINT.y-560,ang:Math.PI/2},{x:CHECKPOINT.x-330,y:CHECKPOINT.y-600,ang:Math.PI/2+.4});
 // --- everything else: ordinary city blocks of houses and walk-ups, with the odd park ---
 {const LANE=230,xs=[],ys=[];for(let v=-25900;v<42000;v+=1250+r()*520)xs.push(v);for(let v=-39900;v<4400;v+=1150+r()*480)ys.push(v);
  const split=(q,depth)=>{if(depth>1||q.w*q.h<700*700||r()<(depth?.5:.15))return[q];const k=.38+r()*.24;
   return q.w>q.h?[...split({x:q.x,y:q.y,w:q.w*k,h:q.h},depth+1),...split({x:q.x+q.w*k,y:q.y,w:q.w*(1-k),h:q.h},depth+1)]:[...split({x:q.x,y:q.y,w:q.w,h:q.h*k},depth+1),...split({x:q.x,y:q.y+q.h*k,w:q.w,h:q.h*(1-k)},depth+1)]};
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){const blk={x:xs[i]+LANE/2,y:ys[j]+LANE/2,w:xs[i+1]-xs[i]-LANE,h:ys[j+1]-ys[j]-LANE};
   if(free(blk)&&r()<.07){M.parks.push(blk);resRect(blk);for(let k=0;k<5;k++){const t={x:blk.x+200+r()*(blk.w-400),y:blk.y+200+r()*(blk.h-400),r:160+r()*90,seed:Math.floor(r()*1e6)};M.trees.push(t)}continue}
   let any=0;for(const q of split(blk,0)){const b={x:q.x+40,y:q.y+40,w:q.w-80,h:q.h-80};if(b.w<260||b.h<260||!free(b))continue;
    const kind=r()<.28?'tile':'flat';M.blds.push({...b,kind,seed:Math.floor(r()*1e6),floors:1+Math.floor(r()*4)});fillRect(b,2);any=1}
   if(any){if(r()<.5)M.walkers.push({a:{x:blk.x-LANE/2,y:blk.y-LANE/2+40},b:{x:blk.x+blk.w+LANE/2,y:blk.y-LANE/2+40}});if(r()<.4)M.walkers.push({a:{x:blk.x-LANE/2+40,y:blk.y-LANE/2},b:{x:blk.x-LANE/2+40,y:blk.y+blk.h+LANE/2}})}}}
 // trees: canopies drawn over everything (js/govandi.js draws GOV.trees), trunks solid
 for(const t of M.trees){if(!t.pine)GOV.trees.push(t);if(inMainland(t.x,t.y)&&!onRoad(t.x,t.y,60))fillCircle(t.x,t.y,t.pine?40:24,2)}
 // --- keep every road and trail open, then cut the gates through Dharavi's north wall ---
 for(const rd of MROADS)for(let k=1;k<rd.pts.length;k++)fillCapsule(rd.pts[k-1][0],rd.pts[k-1][1],rd.pts[k][0],rd.pts[k][1],rd.w-20,0);
 for(const g of M.gates)fillCapsule(g.x,g.y-300,g.x,g.y+300,g.w-60,0);
 for(const [k,t] of [[0,.15],[0,.5],[0,.82],[1,.5]]){const [a,b]=EDGE[k],[c,d]=EDGE[k+1],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=uy,ny=-ux;   // n points out of Dharavi
  const gx=a+(c-a)*t,gy=b+(d-b)*t;let best=null,bd=1e9;
  for(const g2 of GULLIES){const q=nearestOn(gx-nx*200,gy-ny*200,g2.a,g2.b);const dd=Math.hypot(q.x-gx,q.y-gy);if(dd<bd&&dd>150&&inDharavi(q.x,q.y)){bd=dd;best=q}}
  const gate={x:gx,y:gy,ux,uy,nx,ny};M.dGates.push(gate);fillCapsule(gx-nx*120,gy-ny*120,gx+nx*420,gy+ny*420,170,0);
  if(best&&bd<1600){const g3={a:{x:gx-nx*100,y:gy-ny*100},b:best,w:120,seed:Math.floor(r()*1e6)};gate.gully=g3;fillCapsule(g3.a.x,g3.a.y,g3.b.x,g3.b.y,g3.w,0)}}
 // --- painting ---
 const mb=polyBox(edge);for(let cx=Math.floor(mb.x/2048)*2048;cx<mb.x+mb.w;cx+=2048)for(let cy=Math.floor(mb.y/2048)*2048;cy<mb.y+mb.h;cy+=2048){const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.3,draw:()=>drawMainChunk(ch)})}
 for(const g of M.dGates)if(g.gully){const q=g.gully,b={x:Math.min(q.a.x,q.b.x)-q.w,y:Math.min(q.a.y,q.b.y)-q.w,w:Math.abs(q.b.x-q.a.x)+q.w*2,h:Math.abs(q.b.y-q.a.y)+q.w*2};
  add({...b,layer:3,draw:()=>gl([[q.a.x,q.a.y],[q.b.x,q.b.y]],'#211b15',q.w+22,'round')});add({...b,layer:4,draw:()=>drawGully(q)})}
 for(const rd of MROADS)for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k],bx={x:Math.min(a,c)-rd.w,y:Math.min(b,d)-rd.w,w:Math.abs(c-a)+rd.w*2,h:Math.abs(d-b)+rd.w*2};
  for(const [layer,part] of [[7.32,0],[7.33,1],[7.34,2]])add({...bx,layer,draw:()=>drawMRoad(rd,k,part)})}
 for(const p of MROADS){if(p.kind)continue;p.trim=[0,0];   // crossings get a plain patch of asphalt; a road ending on another stops its markings at the kerb
  for(const q of MROADS){if(q===p||q.kind)continue;
   [p.pts[0],p.pts[p.pts.length-1]].forEach((e,n)=>{if(pathDist(q.pts,e[0],e[1])>=q.w/2+60)return;
    if([q.pts[0],q.pts[q.pts.length-1]].some(f=>Math.hypot(f[0]-e[0],f[1]-e[1])<60))M.junctions.push({x:e[0],y:e[1],r:Math.min(p.w,q.w)/2-75});else p.trim[n]=q.w/2});
   for(let a=1;a<p.pts.length-1;a++){const v=p.pts[a];if(pathDist(q.pts,v[0],v[1])<60)M.junctions.push({x:v[0],y:v[1],r:Math.max(p.w,q.w)/2-75})}
   for(let a=1;a<p.pts.length;a++)for(let b=1;b<q.pts.length;b++){const x=segHits(p.pts[a-1],p.pts[a],q.pts[b-1],q.pts[b]);if(x)M.junctions.push({x:x[0],y:x[1],r:Math.max(p.w,q.w)/2-75})}}}
 for(const j of M.junctions)add({x:j.x-j.r,y:j.y-j.r,w:j.r*2,h:j.r*2,layer:7.345,draw:()=>gd(j.x,j.y,j.r,'#3d3b38')});
 for(const b of M.blds)add({...grow(b,60),layer:7.6,draw:()=>drawMBld(b)});
 for(const p of M.parks)add({...p,layer:7.31,draw:()=>drawMPark(p)});
 for(const s of M.shacks)add({...grow(s,40),layer:7.6,draw:()=>drawShack(s)});
 for(const p of M.pillars)add({x:p.x-110,y:p.y-110,w:220,h:220,layer:8,draw:()=>drawPillar(p.x,p.y)});
 for(const p of M.peaks)add({x:p.x-p.r*1.3,y:p.y-p.r*1.3,w:p.r*2.6,h:p.r*2.6,layer:7.7,draw:()=>drawPeak(p)});
 for(const t of M.trees)if(t.pine)add({x:t.x-t.r-30,y:t.y-t.r-30,w:t.r*2+60,h:t.r*2+60,layer:7.65,draw:()=>drawPine(t)});
 for(const h of M.huts)add({...grow(h,80),layer:7.7,draw:()=>drawSnowHut(h)});
 add({...grow(M.gompa,260),layer:7.7,draw:drawGompa});add({x:BARFI.x-BARFI.rx,y:BARFI.y-BARFI.ry,w:BARFI.rx*2,h:BARFI.ry*2,layer:7.75,draw:drawFlags});
 add({...polyBox(AIRPORT),layer:7.35,draw:drawAirfield});for(const p of M.planes)add({x:p.x-p.l,y:p.y-p.l,w:p.l*2,h:p.l*2,layer:7.6,draw:()=>drawPlane(p.x,p.y,p.ang,p.l,p.col,0)});
 add({...grow(polyBox(AIRPORT),60),layer:7.62,draw:drawAirFence});
 for(const s of M.stalls)add({...grow(s,140),layer:7.6,draw:()=>drawBeachStall(s)});for(const u of M.umbrellas)add({x:u.x-160,y:u.y-160,w:320,h:320,layer:7.62,draw:()=>drawUmbrella(u)});
 for(const b of M.boats)add({x:b.x-400,y:b.y-400,w:800,h:800,layer:7.6,draw:()=>drawBoat(b)});add({x:M.tower.x-200,y:M.tower.y-200,w:400,h:400,layer:7.6,draw:drawLifeguard});
 add({...grow(polyBox(APPA),80),layer:7.36,draw:drawAppaGrounds});for(const h of M.bungalows)add({...grow(h,80),layer:7.6,draw:()=>drawBungalow(h)});for(const p of M.pools)add({...grow(p,40),layer:7.5,draw:()=>drawPool(p)});
 add({...grow(polyBox(APPA),80),layer:7.62,draw:drawAppaWall});
 add({...grow(FILMI,80),layer:7.36,draw:drawFilmiGrounds});for(const s of M.studios)add({...grow(s,80),layer:7.6,draw:()=>drawStudio(s)});for(const t of M.towers)add({...grow(t,80),layer:7.6,draw:()=>drawTower(t)});
 add({...grow(UDYOG,80),layer:7.36,draw:drawUdyogGrounds});for(const s of M.sheds)add({...grow(s,80),layer:7.6,draw:()=>drawShed(s)});for(const c of M.containers)add({...grow(c,40),layer:7.6,draw:()=>drawContainer(c)});
 for(const c of M.chimneys)add({x:c.x-150,y:c.y-150,w:300,h:300,layer:7.62,draw:()=>{gd(c.x+30,c.y+30,c.r,'rgba(0,0,0,.3)');gd(c.x,c.y,c.r,'#8a4a3a');gd(c.x,c.y,c.r-26,'#2a2420')}});
 add({...grow(M.booth,700),layer:7.62,draw:drawCheckpoint});
 for(const g of M.dGates)add({x:g.x-400,y:g.y-400,w:800,h:800,layer:9.1,draw:()=>drawDGate(g)})}
function nearestOn(px,py,a,b){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,q=l?Math.max(0,Math.min(1,((px-a.x)*dx+(py-a.y)*dy)/l)):0;return{x:a.x+dx*q,y:a.y+dy*q}}
// ---------- people and traffic (after Govandi's, so the cars join the same traffic) ----------
function mainlandPeople(){const r=prng(9393),M=MAIN;if(!M)return;
 const ok=(a,b)=>inMainland(a.x,a.y)&&inMainland(b.x,b.y)&&clear(a.x,a.y,b.x,b.y,18);
 for(const rd of MROADS){if(rd.kind)continue;for(let k=1;k<rd.pts.length;k++){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;   // on the pavements
  for(let s=600+r()*900;s<len-1400;s+=1700+r()*1600){const side=r()<.5?1:-1,o=side*(rd.w/2-45),p={a:{x:a+ux*s-uy*o,y:b+uy*s+ux*o},b:{x:a+ux*(s+700+r()*600)-uy*o,y:b+uy*(s+700+r()*600)+ux*o}};if(ok(p.a,p.b))PEOPLE.push({...p,...look()})}}}
 for(const w of M.walkers)if(r()<.55&&ok(w.a,w.b))PEOPLE.push({...w,...look()});
 for(const w of M.lanes)if(ok(w.a,w.b))PEOPLE.push({...w,...look()});
 for(let n=0;n<40;n++){const y=-28000+r()*25000,a=M.juhuX(y),b=M.coastX(y);if(b<-1e8)continue;const x=b+300+r()*Math.max(100,a-b-600),p={a:{x,y},b:{x:x+(r()-.5)*600,y:y+(r()<.5?-1:1)*(500+r()*900)}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:30+r()*30})}
 for(const av of M.avenues){const [a,b]=av.pts;for(let n=0;n<5;n++){const q=r(),x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q,h=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]),p={a:{x:x+(h?0:av.w/2-60),y:y+(h?av.w/2-60:0)},b:{x:x+(h?900:av.w/2-60),y:y+(h?av.w/2-60:900)}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),v:35})}}
 for(let n=0;n<8;n++){const a=r()*Math.PI*2,q=r()*.6,x=BARFI.x+Math.cos(a)*BARFI.rx*q,y=BARFI.y+Math.sin(a)*BARFI.ry*q,p={a:{x,y},b:{x:x+(r()-.5)*1200,y:y+(r()-.5)*700}};if(ok(p.a,p.b))PEOPLE.push({...p,...look(),shirt:['#8a2f22','#6a4c93','#2f5f8f'][n%3],v:30})}
 // traffic: each main road is a loop, up one side and back down the other (Mumbai drives on the left)
 const offset=(pts,o)=>pts.map((p,i)=>{const nrm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]};   // the left-hand normal
  const n1=i>0?nrm(pts[i-1],p):nrm(p,pts[i+1]),n2=i<pts.length-1?nrm(p,pts[i+1]):n1,mx=n1[0]+n2[0],my=n1[1]+n2[1],ml=Math.hypot(mx,my)||1,dot=(mx*n1[0]+my*n1[1])/ml||1;
  return[p[0]+mx/ml*o/dot,p[1]+my/ml*o/dot]});
 for(const rd of MROADS){if(rd.kind)continue;const o=rd.w*.22,fwd=offset(rd.pts,o),back=offset(rd.pts.slice().reverse(),o),loop=[...fwd,...back,fwd[0]],len=lenOf(loop);
  for(let s=r()*1500;s<len-600;s+=2600+r()*2800){const K=KINDS[Math.floor(r()*KINDS.length)];
   GOV.cars.push({route:loop,len,s,...K,v:K.v*(.85+r()*.3),col:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a','#d4b106'][Math.floor(r()*6)],i:GOV.cars.length})}}}
// ---------- painting (G is the tile canvas, in world coordinates) ----------
function drawMainChunk(ch){const M=MAIN;G.save();polyPath(M.edge);G.clip();
 gr(ch.x,ch.y,ch.w,ch.h,'#7a705f');
 for(let i=0;i<360;i++){const s=ch.x*7+ch.y*3+i*1.3;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,10+rnd(s+.6)*30,6+rnd(s+.2)*8,i%3?'rgba(40,34,26,.16)':'rgba(170,160,130,.16)')}
 for(const g of M.grounds){if(!hit(ch,g.box))continue;G.save();polyPath(g.poly);G.clip();gr(ch.x,ch.y,ch.w,ch.h,g.col);
  if(g.kind==='sand'){for(let i=0;i<260;i++){const s=ch.x+ch.y*5+i*2.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,14+rnd(s+.7)*30,6+rnd(s+.1)*8,rnd(s+.9)*3,i%2?'rgba(160,130,80,.25)':'rgba(255,245,215,.3)')}}
  else if(g.kind==='lawn'||g.kind==='grass'){for(let i=0;i<300;i++){const s=ch.x*3+ch.y+i*1.9;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6,14+rnd(s+.2)*12,i%2?'rgba(40,70,25,.25)':'rgba(150,190,90,.22)')}}
  else if(g.kind==='rock'){for(let i=0;i<70;i++){const s=ch.x+ch.y*3+i*3.3;ge(ch.x+140+rnd(s)*(ch.w-280),ch.y+80+rnd(s+.4)*(ch.h-160),40+rnd(s+.7)*90,20+rnd(s+.1)*40,rnd(s+.9)*3,i%2?'rgba(40,38,35,.3)':'rgba(150,145,138,.25)')}
   for(let i=0;i<(ch.y<-30000?14:5);i++){const s=ch.x*5+ch.y+i*2.7;ge(ch.x+620+rnd(s)*(ch.w-1240),ch.y+620+rnd(s+.4)*(ch.h-1240),220+rnd(s+.7)*380,120+rnd(s+.1)*200,rnd(s+.9)*3,'rgba(235,240,245,.28)')}}
  else if(g.kind==='snow'){for(let i=0;i<160;i++){const s=ch.x+ch.y*7+i*1.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,30+rnd(s+.7)*60,10+rnd(s+.1)*16,0,i%2?'rgba(170,190,205,.3)':'rgba(255,255,255,.7)')}}
  else if(g.kind==='dirt'){for(let i=0;i<300;i++){const s=ch.x*9+ch.y+i*1.7;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,6+rnd(s+.6)*12,4,['#3f372d','#8a7a5a','#c0392b','#2f6f8f','#e8e2d8'][i%5])}}
  else if(g.kind==='yard'){for(let x=Math.floor(ch.x/400)*400;x<ch.x+ch.w;x+=400)gr(x,ch.y,4,ch.h,'rgba(0,0,0,.12)');for(let y=Math.floor(ch.y/400)*400;y<ch.y+ch.h;y+=400)gr(ch.x,y,ch.w,4,'rgba(0,0,0,.12)');
   for(let i=0;i<40;i++){const s=ch.x+ch.y+i*4.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.4)*ch.h,40+rnd(s+.7)*70,20+rnd(s+.1)*30,0,'rgba(25,22,20,.3)')}}   // oil stains
  G.restore()}
 G.lineJoin='round';gl(M.coast,'#bba878',620);gl(M.coast,'#9c8c62',180);   // the shore: a band of sand and mud
 G.restore()}
function drawMRoad(rd,k,part){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k];
 if(rd.kind==='path'){const snow=b<-24500||d<-24500;if(part===0)gl([[a,b],[c,d]],snow?'#d9dfe2':'#6f6250',rd.w+70,'round');else if(part===1){gl([[a,b],[c,d]],snow?'#9c8f7a':'#8c7a5c',rd.w,'round');
  const len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=37)for(const o of [-.25,.25]){const q=s/len;gr(a+(c-a)*q-(d-b)/len*rd.w*o-6,b+(d-b)*q+(c-a)/len*rd.w*o-6,12,12,'rgba(40,32,22,.2)')}}return}
 if(part===0){gl([[a,b],[c,d]],'#8d877a',rd.w,'round');gl([[a,b],[c,d]],'#a39c8c',rd.w-40,'round');return}   // pavements
 if(part===1){gl([[a,b],[c,d]],'#3d3b38',rd.w-150,'round');const len=Math.hypot(c-a,d-b),nx=-(d-b)/len,ny=(c-a)/len;
  for(let n=0;n<len/1400;n++){const s=a*3+b+n,q=rnd(s),o=(rnd(s+.5)-.5)*(rd.w-300);ge(a+(c-a)*q+nx*o,b+(d-b)*q+ny*o,30+rnd(s+.2)*40,16+rnd(s+.3)*14,Math.atan2(d-b,c-a),'rgba(20,18,15,.45)')}   // potholes
  for(let n=0;n<len/60;n++){const s=a+b*7+n,q=rnd(s),o=(rnd(s+.5)-.5)*(rd.w-200);gr(a+(c-a)*q+nx*o,b+(d-b)*q+ny*o,8+rnd(s+.1)*12,5,rnd(s+.2)<.5?'rgba(0,0,0,.18)':'rgba(255,255,255,.05)')}return}
 const len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux,e=rd.w/2-100,t0=k===1?rd.trim[0]:0,t1=k===rd.pts.length-1?rd.trim[1]:0;
 const a2=a+ux*t0,b2=b+uy*t0,c2=c-ux*t1,d2=d-uy*t1;
 for(const o of [-e,e])gl([[a2+nx*o,b2+ny*o],[c2+nx*o,d2+ny*o]],'rgba(225,218,195,.55)',10);
 G.setLineDash([170,170]);gl([[a2,b2],[c2,d2]],'#d8cfa8',16);G.setLineDash([]);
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
 if(rnd(s+5)<.3)for(let k=0;k<3;k++)gr(b.x+b.w*.3+k*70,b.y+b.h-90,56,40,'#4a6a8a')}   // solar panels
function drawMPark(p){gr(p.x,p.y,p.w,p.h,'#5f7f42');for(let i=0;i<p.w*p.h/12000;i++){const s=p.x+p.y+i;gr(p.x+rnd(s)*p.w,p.y+rnd(s+.4)*p.h,6,14,'rgba(150,190,90,.25)')}
 G.strokeStyle='#c2b48a';G.lineWidth=90;G.beginPath();G.moveTo(p.x,p.y+p.h/2);G.quadraticCurveTo(p.x+p.w/2,p.y+p.h*.2,p.x+p.w,p.y+p.h/2);G.stroke();
 G.strokeStyle='#4a5a3a';G.lineWidth=20;G.strokeRect(p.x,p.y,p.w,p.h)}
const SLUM=['#7a6a5a','#8a5a45','#3f5f7d','#6e675f','#9a8a6a','#5a6a7a','#a07050','#4f6b4a'];
function drawShack(s){const k=s.seed;gr(s.x+18,s.y+18,s.w,s.h,'rgba(0,0,0,.3)');gr(s.x,s.y,s.w,s.h,SLUM[k%SLUM.length]);
 for(let x=s.x;x<s.x+s.w;x+=30)gr(x,s.y,5,s.h,'rgba(0,0,0,.13)');
 for(let i=0;i<3;i++)if(rnd(k+i)<.55)gr(s.x+rnd(k+i+.1)*s.w*.6,s.y+rnd(k+i+.2)*s.h*.6,s.w*.35,s.h*.3,['#2f5f8f','#a8402f','#8a7a5a','#c58a2a','#4a4a4a'][(k+i)%5]);
 for(let i=0;i<4;i++)gd(s.x+30+rnd(k+i+.5)*(s.w-60),s.y+30+rnd(k+i+.7)*(s.h-60),12,i%2?'#2a2420':'#8a8278');   // bricks and tyres holding the sheets down
 G.strokeStyle='rgba(0,0,0,.35)';G.lineWidth=6;G.strokeRect(s.x,s.y,s.w,s.h)}
function drawPeak(p){G.save();G.translate(p.x,p.y);const n=p.pts.length;
 gp(p.pts.map(([a,b])=>[a*1.06+60,b*1.06+80]),'rgba(0,0,0,.25)');
 for(let i=0;i<n;i++){const a=p.pts[i],b=p.pts[(i+1)%n],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,lit=(-mx-my)/(Math.hypot(mx,my)*1.414||1);   // light from the north-west
  const v=Math.round(110+lit*45);gp([[0,0],a,b],`rgb(${v},${v-4},${v-10})`);
  gp([[0,0],[a[0]*p.snow,a[1]*p.snow],[b[0]*p.snow,b[1]*p.snow]],`rgb(${Math.round(232+lit*20)},${Math.round(238+lit*16)},${Math.round(244+lit*10)})`)}
 G.strokeStyle='rgba(40,38,35,.35)';G.lineWidth=8;for(const a of p.pts){G.beginPath();G.moveTo(0,0);G.lineTo(a[0],a[1]);G.stroke()}   // ridges
 G.restore()}
function drawPine(t){gd(t.x+24,t.y+30,t.r,'rgba(0,0,0,.25)');for(let k=0;k<3;k++)gd(t.x,t.y,t.r*(1-k*.28),['#2f4f34','#3a5f3c','#4a7048'][k]);gd(t.x-t.r*.2,t.y-t.r*.2,t.r*.2,'rgba(235,240,245,.7)')}
function drawSnowHut(h){const k=h.seed;gr(h.x+30,h.y+36,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x-22,h.y-22,h.w+44,h.h+44,['#6a3a26','#7a4a2a','#5a3a2a'][k%3]);   // wooden eaves
 gr(h.x,h.y,h.w,h.h/2,'#f6f9fb');gr(h.x,h.y+h.h/2,h.w,h.h/2,'#cfd9e0');gr(h.x,h.y+h.h/2-8,h.w,16,'#9aa8b2');   // snow on a gable roof, the far side in shade
 for(let i=0;i<6;i++)ge(h.x+rnd(k+i)*h.w,h.y+h.h-10,30+rnd(k+i+.3)*40,12,0,'rgba(255,255,255,.8)');   // drifts along the eaves
 gr(h.x+h.w*.72,h.y+h.h*.18,56,56,'#4a4038');gd(h.x+h.w*.72+28,h.y+h.h*.18+28,14,'#2a2420');gd(h.x+h.w*.72+40,h.y+h.h*.18-30,26,'rgba(220,220,220,.5)')}   // the stovepipe, smoking
function drawGompa(){const g=MAIN.gompa;gr(g.x+30,g.y+30,g.w,g.h,'rgba(0,0,0,.3)');gr(g.x-40,g.y-40,g.w+80,g.h+80,'#b5322a');gr(g.x,g.y,g.w,g.h,'#d9a62c');
 gr(g.x+g.w/2-120,g.y+g.h/2-120,240,240,'#e8c24a');gd(g.x+g.w/2,g.y+g.h/2,70,'#f4d77a');gr(g.x+g.w/2-60,g.y+g.h,120,90,'#7a3a2a')}
function drawFlags(){const cols=['#2f6fd0','#f2f2e6','#c0392b','#3a9d44','#e8c21c'];for(const [a,b] of MAIN.flags){gl([a,b],'rgba(60,50,40,.7)',4);const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 for(let s=60,i=0;s<len-40;s+=90,i++){const q=s/len,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;gp([[x-24,y],[x+24,y],[x,y+40]],cols[i%5])}}
 const p=MAIN.pond;ge(p.x,p.y,p.rx,p.ry,0,'#a9c4d4');ge(p.x-80,p.y-40,p.rx*.6,p.ry*.4,0,'rgba(255,255,255,.4)')}
function drawAirfield(){const M=MAIN,R=M.runway;G.save();polyPath(AIRPORT);G.clip();
 const strip=(s,col,w)=>gl([s.a,s.b],col,w),bx=polyBox(AIRPORT);for(let x=bx.x;x<bx.x+bx.w;x+=1200)gr(x,bx.y,600,bx.h,'rgba(255,255,255,.04)');   // mowing stripes
 const Rm=M.remote;gr(Rm.x,Rm.y,Rm.w,Rm.h,'#8d8a84');for(const x of [Rm.x+1800,Rm.x+5400])gl([[x,Rm.y],[x,Rm.y+Rm.h]],'#d9b21c',14);
 {const ry=R.a[1]+(R.b[1]-R.a[1])*(Rm.x+Rm.w/2-R.a[0])/(R.b[0]-R.a[0]);gl([[Rm.x+Rm.w/2,Rm.y],[Rm.x+Rm.w/2,ry]],'#55534f',M.taxi.w)}
 const Fs=M.fire;gr(Fs.x+30,Fs.y+30,Fs.w,Fs.h,'rgba(0,0,0,.3)');gr(Fs.x,Fs.y,Fs.w,Fs.h,'#b5322a');gr(Fs.x+40,Fs.y+40,Fs.w-80,Fs.h-80,'#c94a3a');gt('FIRE',Fs.x+Fs.w/2,Fs.y+Fs.h/2+30,90,'#fff4d6');
 gr(Fs.x,Fs.y-500,Fs.w,500,'#8d8a84');for(let x=Fs.x+60;x<Fs.x+Fs.w;x+=330)gr(x,Fs.y-440,240,420,'#d93a2a');   // fire tenders out front
 gr(M.apron.x,M.apron.y,M.apron.w,M.apron.h,'#8d8a84');for(let x=M.apron.x+1300;x<M.apron.x+M.apron.w;x+=2600){gl([[x,M.apron.y],[x,M.apron.y+M.apron.h]],'#d9b21c',14)}
 gr(400,-20000,2500,3900,'#8d8a84');   // the hangar apron
 strip(M.taxi,'#55534f',M.taxi.w);G.setLineDash([60,40]);strip(M.taxi,'#d9b21c',12);G.setLineDash([]);
 for(const x of [5000,12000,19000]){const q=(x-M.taxi.a[0])/(M.taxi.b[0]-M.taxi.a[0]),ty=M.taxi.a[1]+(M.taxi.b[1]-M.taxi.a[1])*q,ry=R.a[1]+(R.b[1]-R.a[1])*(x-R.a[0])/(R.b[0]-R.a[0]);gl([[x,ty],[x,ry]],'#55534f',M.taxi.w);gl([[x,ty],[x,M.apron.y+M.apron.h]],'#55534f',M.taxi.w)}
 strip(R,'#3a3a38',R.w);const len=Math.hypot(R.b[0]-R.a[0],R.b[1]-R.a[1]),ang=Math.atan2(R.b[1]-R.a[1],R.b[0]-R.a[0]);
 G.save();G.translate(R.a[0],R.a[1]);G.rotate(ang);
 for(const e of [-R.w/2+40,R.w/2-40-14])gr(0,e,len,14,'#e8e8e0');                  // edge lines
 for(let s=1400;s<len-1400;s+=600)gr(s,-10,360,20,'#e8e8e0');                       // centre line
 for(const [s0,dir] of [[80,1],[len-80,-1]]){for(let k=-6;k<=6;k++)if(k)gr(dir>0?s0:s0-500,k*95-20,500,40,'#e8e8e0');}   // piano keys
 G.save();G.translate(900,0);G.rotate(Math.PI/2);gt('09',0,75,220,'#e8e8e0');G.restore();G.save();G.translate(len-900,0);G.rotate(-Math.PI/2);gt('27',0,75,220,'#e8e8e0');G.restore();
 for(let s=200;s<len;s+=500)for(const e of [-R.w/2-60,R.w/2+60])gd(s,e,14,'#f4e8a0');   // runway lights
 G.restore();
 for(const g of M.sweep)if(g.seed%7===0){gl([[g.x,g.y],[g.x+80,g.y]],'#f0f0f0',10);gp([[g.x+80,g.y-30],[g.x+260,g.y-14],[g.x+260,g.y+14],[g.x+80,g.y+30]],'#e8661c')}   // wind socks
 const T=M.terminal;gr(T.x+40,T.y+40,T.w,T.h,'rgba(0,0,0,.3)');gr(T.x,T.y,T.w,T.h,'#c9cbcf');for(let x=T.x+120;x<T.x+T.w-100;x+=300)gr(x,T.y+60,180,T.h-120,'#7fa8c0');gt('MUMBAI CARGO',T.x+T.w/2,T.y+T.h/2+40,140,'rgba(40,50,60,.55)');
 for(const h of M.hangars){gr(h.x+40,h.y+40,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,'#9aa3a8');for(let x=h.x;x<h.x+h.w;x+=60)gr(x,h.y,10,h.h,'rgba(0,0,0,.12)');gr(h.x+h.w/2-30,h.y,60,h.h,'#c0c8cc')}
 for(const t of M.tanks){gd(t.x+30,t.y+30,t.r,'rgba(0,0,0,.3)');gd(t.x,t.y,t.r,'#dcdcd6');gd(t.x,t.y,t.r*.7,'#c8c8c0');gt('JET A-1',t.x,t.y+20,60,'#b5322a')}
 G.restore()}
function drawAirFence(){const M=MAIN;for(const [a,b,c,d] of M.fence){const len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;
  for(let s=0;s<len;s+=40){const gap=M.gates.some(g=>Math.hypot(a+ux*s-g.x,b+uy*s-g.y)<g.w/2-20);if(gap)continue;gr(a+ux*s-6,b+uy*s-6,12,12,'rgba(200,205,210,.75)')}
  for(let s=0;s<len;s+=400){const gap=M.gates.some(g=>Math.hypot(a+ux*s-g.x,b+uy*s-g.y)<g.w/2);if(!gap)gd(a+ux*s,b+uy*s,18,'#5a5f64')}}
 for(const g of M.gates){gr(g.x-g.w/2-40,g.y-40,40,80,'#d9b21c');gr(g.x+g.w/2,g.y-40,40,80,'#d9b21c');gl([[g.x-g.w/2,g.y-20],[g.x+g.w/2-120,g.y-90]],'#d9b21c',16);
  for(let s=-g.w/2;s<g.w/2-120;s+=80)gl([[g.x+s,g.y-20+(s+g.w/2)*-.13],[g.x+s+40,g.y-20+(s+40+g.w/2)*-.13]],'#b5322a',16)}}   // the boom, raised
function drawPlane(x,y,ang,l,col,lift){G.save();G.translate(x+60+lift*500,y+80+lift*500);G.rotate(ang);G.globalAlpha=Math.max(.08,.3-lift*.2);   // its shadow, further away as it climbs
 G.fillStyle='#000';planeShape(l);G.restore();
 G.save();G.translate(x,y);G.rotate(ang);const s=1+lift*.5;G.scale(s,s);G.fillStyle='#f2f2ee';planeShape(l);
 gr(-l*.42,-l*.022,l*.8,l*.044,col);gp([[-l*.5,0],[-l*.36,-l*.02],[-l*.36,l*.02]],col);   // livery stripe and tail
 for(const e of [-1,1])for(const f of [.17,.3]){ge(l*.02,e*l*f,l*.06,l*.022,0,'#9aa0a6')}
 gp([[l*.5,0],[l*.44,-l*.035],[l*.44,l*.035]],'#33414e');G.restore()}
function planeShape(l){const w=l*.065;G.beginPath();G.moveTo(l*.5,0);G.quadraticCurveTo(l*.5,-w,l*.4,-w);G.lineTo(-l*.4,-w*.8);G.lineTo(-l*.5,-w*.3);G.lineTo(-l*.5,w*.3);G.lineTo(-l*.4,w*.8);G.lineTo(l*.4,w);G.quadraticCurveTo(l*.5,w,l*.5,0);G.fill();
 G.beginPath();G.moveTo(l*.1,-w);G.lineTo(-l*.12,-l*.47);G.lineTo(-l*.2,-l*.47);G.lineTo(-l*.06,-w);G.lineTo(-l*.06,w);G.lineTo(-l*.2,l*.47);G.lineTo(-l*.12,l*.47);G.lineTo(l*.1,w);G.closePath();G.fill();   // swept wings
 G.beginPath();G.moveTo(-l*.36,-w*.6);G.lineTo(-l*.46,-l*.17);G.lineTo(-l*.5,-l*.17);G.lineTo(-l*.47,0);G.lineTo(-l*.5,l*.17);G.lineTo(-l*.46,l*.17);G.lineTo(-l*.36,w*.6);G.closePath();G.fill()}   // tailplane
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
function drawAppaGrounds(){const M=MAIN;G.save();polyPath(APPA);G.clip();
 for(const h of M.bungalows){const p=h.plot;G.strokeStyle='#3f6a32';G.lineWidth=50;G.strokeRect(p.x+40,p.y+40,p.w-80,p.h-80);   // hedges
  const d=h.drive;gr(d.x,d.y,d.w,d.h,'#b8ad94');gr(d.x+20,d.y,d.w-40,d.h,'#c8bea6')}   // the drive
 for(const av of M.avenues)gl(av.pts,'#9a9180',av.w+60,'butt');for(const av of M.avenues)gl(av.pts,'#4a4846',av.w-40,'butt');   // pavements, then the road
 G.setLineDash([80,80]);for(const av of M.avenues)gl(av.pts,'rgba(240,235,220,.5)',10);G.setLineDash([]);
 {const [h,v]=M.avenues;const cx=v.pts[0][0],cy=h.pts[0][1];gr(cx-v.w/2+20,cy-h.w/2+20,v.w-40,h.w-40,'#4a4846')}   // the crossing
 G.restore()}
function drawAppaWall(){G.save();G.lineJoin='miter';const g=MAIN.appaGate;
 for(let k=0;k<APPA.length;k++){const [a,b]=APPA[k],[c,d]=APPA[(k+1)%APPA.length],len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;let s0=0;
  const cut=segDist(g.x,g.y,a,b,c,d)<20?((g.x-a)*ux+(g.y-b)*uy):null;
  const run=(s,e)=>{gl([[a+ux*s,b+uy*s],[a+ux*e,b+uy*e]],'#e8e0cc',60);gl([[a+ux*s,b+uy*s],[a+ux*e,b+uy*e]],'#c8b89a',20)};
  if(cut===null)run(s0,len);else{run(0,cut-350);run(cut+350,len)}}
 gr(g.x-60,g.y-420,120,70,'#c8b89a');gr(g.x-60,g.y+350,120,70,'#c8b89a');gl([[g.x,g.y-350],[g.x-260,g.y-120]],'#2a2a2a',14);gl([[g.x,g.y+350],[g.x-260,g.y+120]],'#2a2a2a',14);   // the gate, swung open
 G.save();G.translate(g.x+120,g.y);G.rotate(-Math.PI/2);gt('APPA HEIGHTS',0,-40,70,'rgba(255,244,214,.8)');G.restore();G.restore()}
function drawBungalow(h){const k=h.seed;gr(h.x+40,h.y+50,h.w,h.h,'rgba(0,0,0,.3)');const roof=['#a8462f','#8a3a2a','#6a6a74','#b5653f'][k%4];
 const r2=Math.min(h.w,h.h)/2;gp([[h.x,h.y],[h.x+h.w,h.y],[h.x+h.w-r2,h.y+r2],[h.x+r2,h.y+r2]],roof);gp([[h.x,h.y+h.h],[h.x+h.w,h.y+h.h],[h.x+h.w-r2,h.y+h.h-r2],[h.x+r2,h.y+h.h-r2]],tint(roof,-24));
 gp([[h.x,h.y],[h.x+r2,h.y+r2],[h.x+r2,h.y+h.h-r2],[h.x,h.y+h.h]],tint(roof,14));gp([[h.x+h.w,h.y],[h.x+h.w-r2,h.y+r2],[h.x+h.w-r2,h.y+h.h-r2],[h.x+h.w,h.y+h.h]],tint(roof,-36));   // a hipped roof
 gl([[h.x+r2,h.y+r2],[h.x+h.w-r2,h.y+h.h-r2]],tint(roof,30),10);G.strokeStyle='#f0e8d8';G.lineWidth=14;G.strokeRect(h.x,h.y,h.w,h.h)}
function tint(c,d){const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,v+d));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function drawPool(p){gr(p.x-30,p.y-30,p.w+60,p.h+60,'#e8e0cc');gr(p.x,p.y,p.w,p.h,'#3fa9c9');for(let i=0;i<6;i++)gl([[p.x+30+i*80,p.y+40],[p.x+70+i*80,p.y+60]],'rgba(255,255,255,.45)',6);gr(p.x+p.w-60,p.y,14,p.h,'#c0c8cc')}
function drawFilmiGrounds(){const F=FILMI,Gd=MAIN.filmiGarden;gr(Gd.x,Gd.y,Gd.w,Gd.h,'#5f8a46');G.strokeStyle='#c2b48a';G.lineWidth=80;G.beginPath();G.arc(Gd.x+Gd.w/2,Gd.y+Gd.h/2,520,0,7);G.stroke();
 gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,220,'#c8c2b4');gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,170,'#5fb0cc');gd(Gd.x+Gd.w/2,Gd.y+Gd.h/2,40,'#e8f4f8');   // the fountain
 gt('FILMI NAGAR',F.x+F.w/2,F.y+420,200,'rgba(255,214,120,.45)');
 const L2=MAIN.filmiLot;gr(L2.x,L2.y,L2.w,L2.h,'#5a5853');for(let y=L2.y+40;y<L2.y+L2.h-200;y+=260)for(const x of [L2.x+40,L2.x+L2.w-480]){gr(x,y,440,8,'#e8e2c0');
  if(rnd(x+y)<.7){G.save();G.translate(x+220,y+130);G.beginPath();G.roundRect(-190,-80,380,160,30);G.fillStyle=['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#d4b106'][Math.floor(rnd(x*y)*5)];G.fill();gr(-110,-62,170,124,'rgba(0,0,0,.25)');G.restore()}}}
function drawStudio(s){gr(s.x+50,s.y+60,s.w,s.h,'rgba(0,0,0,.32)');gr(s.x,s.y,s.w,s.h,'#b9b2a2');for(let x=s.x;x<s.x+s.w;x+=90)gr(x,s.y,30,s.h,'rgba(255,255,255,.12)');
 gr(s.x,s.y,s.w,24,'#8f897c');gr(s.x,s.y+s.h-24,s.w,24,'#8f897c');gt('STUDIO '+s.n,s.x+s.w/2,s.y+s.h/2+70,220,'rgba(90,40,30,.55)');gd(s.x+180,s.y+180,60,'#c0392b')}
function drawTower(t){const k=t.seed;gr(t.x+90,t.y+110,t.w,t.h,'rgba(0,0,0,.36)');gr(t.x,t.y,t.w,t.h,'#6e6a64');gr(t.x+22,t.y+22,t.w-44,t.h-44,['#c9c3b4','#b5ae9e','#a8b0b4','#c4b9a6'][k%4]);
 gr(t.x+t.w/2-160,t.y+t.h/2-200,320,400,'#8f8a82');gr(t.x+t.w/2-160,t.y+t.h/2-200,320,20,'#b0aaa0');   // the lift room
 for(const [u,v] of [[.2,.2],[.8,.2]])gd(t.x+t.w*u,t.y+t.h*v,60,'#22252a');
 if(k%3===0){gd(t.x+t.w/2,t.y+t.h*.78,150,'#4a4a4a');gt('H',t.x+t.w/2,t.y+t.h*.78+40,120,'#e8e2c0')}else for(let i=0;i<4;i++)gr(t.x+60+i*120,t.y+t.h-200,90,120,'#4a6a8a')}
function drawUdyogGrounds(){const U=UDYOG;G.save();G.strokeStyle='#9aa3a8';G.lineWidth=12;
 for(const [a,b,c,d] of MAIN.udyogFence){const len=Math.hypot(c-a,d-b),ux=(c-a)/len,uy=(d-b)/len;for(let s=0;s<len;s+=300){if(MAIN.udyogGates.some(g=>Math.hypot(a+ux*s-g.x,b+uy*s-g.y)<330))continue;gl([[a+ux*s,b+uy*s],[a+ux*Math.min(len,s+300),b+uy*Math.min(len,s+300)]],'#7a8288',30)}}
 G.restore();gt('UDYOG YARD',U.x+U.w/2,U.y+U.h-100,150,'rgba(255,244,214,.35)')}
function drawShed(s){gr(s.x+50,s.y+60,s.w,s.h,'rgba(0,0,0,.32)');for(let x=s.x,i=0;x<s.x+s.w;x+=120,i++){gr(x,s.y,80,s.h,'#8a9094');gr(x+80,s.y,40,s.h,'#5f7a8a')}   // sawtooth roof: sheet and skylight
 G.strokeStyle='#4a4f52';G.lineWidth=16;G.strokeRect(s.x,s.y,s.w,s.h)}
function drawContainer(c){gr(c.x+20,c.y+24,c.w,c.h,'rgba(0,0,0,.3)');gr(c.x,c.y,c.w,c.h,c.col);for(let x=c.x+10;x<c.x+c.w;x+=30)gr(x,c.y,8,c.h,'rgba(0,0,0,.16)')}
function drawCheckpoint(){const b=MAIN.booth,c=CHECKPOINT;gr(b.x+20,b.y+24,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#d8d0bc');gr(b.x,b.y,b.w,60,'#2f4f8f');gr(b.x+40,b.y+90,b.w-80,70,'#7fa8c0');
 gt('POLICE',b.x+b.w/2,b.y+46,40,'#fff4d6');gr(c.x-40,c.y-520,80,80,'#3a3a3a');
 for(let s=0;s<900;s+=90)gr(c.x-40-s-90,c.y-500,90,40,(s/90)%2?'#f2f2e6':'#c0392b');   // the boom, swung up out of the way
 G.save();G.translate(c.x,c.y-640);gr(-330,-60,660,110,'#c0392b');gt('CHECKPOINT',0,20,60,'#fff4d6');G.restore()}
function drawDGate(g){G.save();G.translate(g.x,g.y);G.rotate(Math.atan2(g.uy,g.ux));gr(-120,-60,240,120,'#2a231b');   // a gap in the compound wall
 for(const s of [-1,1]){gr(s*130-40,-80,80,160,'#a39a86');gr(s*130-40,-80,80,20,'#c2b9a4')}
 gr(-200,-150,400,70,'#2f5a3a');gr(-200,-150,400,8,'#d9b21c');gt('धारावी',0,-100,40,'#fff4d6');G.restore()}   // the arch's signboard
// ---------- every frame ----------
function mainlandDraw(t,v){if(!MAIN)return;const M=MAIN;
 if(v.r>-1500&&v.l<25000&&v.b>-21500&&v.t<-8000){const R=M.runway,cyc=(t%70)/70;   // a plane takes off every 70 seconds
  if(cyc<.6){const q=cyc/.6,e=q*q,len=Math.hypot(R.b[0]-R.a[0],R.b[1]-R.a[1]),ang=Math.atan2(R.b[1]-R.a[1],R.b[0]-R.a[0]),d=e*len*1.4,lift=Math.max(0,(d-len*.75)/(len*.65));
   drawPlane(R.a[0]+Math.cos(ang)*d,R.a[1]+Math.sin(ang)*d,ang,1900,'#e8861c',lift)}}
 for(const c of M.chimneys){if(c.x<v.l-600||c.x>v.r+600||c.y<v.t-1200||c.y>v.b+400)continue;for(let i=0;i<6;i++){const q=((t*.25+i/6+c.x*.001)%1);gd(c.x+q*260+Math.sin(t+i)*30,c.y-q*700,40+q*120,`rgba(150,150,150,${.45*(1-q)})`)}}}
function mainlandStations(){if(!MAIN)return;for(const s of MAIN.stations){if(Math.abs(s.x-camX-W/2)>W+1200||Math.abs(s.y-camY-H/2)>H+1200)continue;
 G.save();G.translate(s.x,s.y);G.rotate(s.ang);const under=Math.hypot(P.x-s.x,P.y-s.y)<800;G.globalAlpha=under?.4:1;
 gr(-700+60,-480+70,1400,960,'rgba(0,0,0,.25)');gr(-700,-480,1400,960,'#8a8f94');gr(-680,-460,1360,920,'#b8bec4');for(let x=-660;x<660;x+=80)gr(x,-460,40,920,'rgba(255,255,255,.18)');
 s.cols.forEach((c,i)=>gr(-700,-480+i*40,1400,30,c));gt(s.name,0,30,90,'#1f2a33');G.restore()}}
// ---------- names ----------
function mainlandPlace(){const x=P.x,y=P.y,M=MAIN;
 if(inPoly(APPA,x,y))return 'APPA HEIGHTS';if(inside(x,y,FILMI))return 'FILMI NAGAR';if(inPoly(AIRPORT,x,y))return segDist(x,y,RUNWAY.a[0],RUNWAY.a[1],RUNWAY.b[0],RUNWAY.b[1])<RUNWAY.w/2?'AIRPORT · RUNWAY':'AIRPORT · CARGO';
 if(((x-BARFI.x)/BARFI.rx)**2+((y-BARFI.y)/BARFI.ry)**2<1)return 'BARFI GAON';if(inPoly(HIMSHIKHAR,x,y))return 'HIMSHIKHAR RANGE';
 if(inPoly(JUHU,x,y))return 'JUHU BEACH';if(inside(x,y,JARI))return 'JARI MARI';if(inPoly(BEHRAM,x,y))return 'BEHRAMPADA';if(inside(x,y,UDYOG))return 'UDYOG YARD';
 if(Math.hypot(x-CHECKPOINT.x,y-CHECKPOINT.y)<900)return 'CHECKPOINT';
 const rd=MROADS.find(q=>pathDist(q.pts,x,y)<q.w/2+40);if(rd)return 'MUMBAI · '+rd.name;
 return 'MUMBAI · '+(x<-6000?'VILE PARLE':x<12000?(y<-24000?'GOREGAON':'MAROL'):x<26400?(y<-24000?'AAREY':'SAKI NAKA'):'GHATKOPAR')}
// ---------- the minimap (G is the minimap, scaled to world units) ----------
function mainlandMinimap(){const M=MAIN;if(!M)return;
 G.save();G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,4300-GY0);G.clip();   // the sea round the mainland
 G.beginPath();G.rect(GX0,GY0,WORLD.w-GX0,WORLD.h-GY0);for(const p of [M.edge,EDGE,GOV.edge,COUNTRY?countryOutline():[]]){if(!p.length)continue;p.forEach((q,i)=>G[i?'lineTo':'moveTo'](q[0],q[1]));G.closePath()}
 G.fillStyle='#2c5566';G.fill('evenodd');G.restore();
 G.save();polyPath(M.edge);G.clip();gr(GX0,GY0,WORLD.w-GX0,4400-GY0,'#a89c84');
 for(const g of M.grounds){polyPath(g.poly);G.fillStyle=g.kind==='rock'?'#8d8a84':g.kind==='snow'?'#eef2f4':g.kind==='sand'?'#e3cf98':g.kind==='lawn'||g.kind==='grass'?'#86a86a':g.kind==='dirt'?'#8a7660':g.col;G.fill()}
 for(const p of M.peaks)gd(p.x,p.y,p.r*.8,'#a3a09a');for(const p of M.peaks)gd(p.x,p.y,p.r*p.snow,'#f4f7f9');
 for(const p of M.parks)gr(p.x,p.y,p.w,p.h,'#7a9c5a');for(const b of M.blds)gr(b.x,b.y,b.w,b.h,'#6e6252');for(const s of M.shacks)gr(s.x,s.y,s.w,s.h,'#5a4a3c');
 for(const q of [...M.bungalows,...M.towers,...M.studios,...M.sheds,M.terminal,...M.hangars])gr(q.x,q.y,q.w,q.h,'#fff4d6');
 const R=M.runway;gl([R.a,R.b],'#4a4a48',R.w);
 for(const rd of MROADS)gl(rd.pts,rd.kind?'#c9b68e':'#d8d0b8',rd.kind?rd.w:rd.w*1.4,'round');
 G.restore()}
