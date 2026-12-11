// Corner shops: little shops in every part of the city that isn't a slum, each with an inside (js/interiors.js).
// Once the world is laid out, dharavi.js calls cornerShopsBuild(): it turns some of the buildings in the towns, the
// roadside towns, Govandi and the villages into shops (a signboard, an awning and a glass door on the side that faces
// the street), and puts small shop pavilions on open ground by the roads where the towns have no buildings to spare
// (Appa Heights' boutiques and cafes, Filmi Nagar). They go into MAIN.shops, so nearShop() and the insides find them,
// and their map icons (CORNER_BLIPS) only show once you zoom the street map in (js/dharavi.js).
const CORNER=[],CORNER_BLIPS=[];
const CORNER_KINDS={mid:['KIRANA','MEDICAL','SWEETS','BAKERY','CAFE','JUICE','SALON','XEROX'],lux:['BOUTIQUE','CAFE','BAKERY','BOUTIQUE','SALON','MEDICAL'],village:['KIRANA','SWEETS','KIRANA']};
const CORNER_NAMES={
 KIRANA:['SHREE GANESH KIRANA','JAI AMBE GENERAL STORES','NEW BHARAT PROVISIONS','LAXMI KIRANA','SAI GENERAL STORES','RAJ PROVISION STORE','OM SUPER MART','BALAJI KIRANA'],
 MEDICAL:['WELLCARE CHEMIST','LIFELINE MEDICALS','SHREE SAI MEDICAL','NEW CITY CHEMIST','JAN AUSHADHI','MAHAVIR MEDICALS','APOLLO MEDICALS'],
 SWEETS:['AGARWAL SWEETS','KRISHNA MITHAI','BIKANER SWEETS','MATHURA PEDHA HOUSE','CHHAPPAN BHOG','GHASITARAM SWEETS'],
 BAKERY:['IYENGAR BAKERY','IRANI BAKERY','MERWAN & CO.','HOT BREADS','BOMBAY BAKERS','NEW KAYANI BAKERY','THEOBROMA HOUSE'],
 CAFE:['CHAI POINT','CAFE MOCHA','IRANI CAFE','BREW BROS','CAFE COFFEE TIME','THIRD WAVE CHAI','THE BLUE TOKAI'],
 JUICE:['BOMBAY JUICE CENTRE','HAJI ALI JUICE','FRESH & JUICY','AMAR JUICE CENTRE','RAJU JUICE BAR','SUGAR & SPICE JUICE'],
 SALON:['LOOKS SALON','NEW STYLE SALON','JAWED CUTS','HAIR & CARE','SHARP CUTS','ROYAL GENTS PARLOUR'],
 XEROX:['SHREE XEROX','COPY CORNER','PRINT POINT','NEW XEROX CENTRE','JAI HIND XEROX'],
 BOUTIQUE:['MAISON APPA','KALA BOUTIQUE','SILK & STONE','THE LINEN ROOM','ROSE & GOLD','NOOR COUTURE']};
const CORNER_KEEPERS={KIRANA:['MUKESH','RAMESH','SURESH','DINESH'],MEDICAL:['ANIL','PRIYA','SUNITA','KAMLESH'],SWEETS:['AGARWAL JI','PANDEY JI','BHOLA'],
 BAKERY:['FARHAD','JOSEPH','REHANA','CYRUS'],CAFE:['NIKHIL','ANITA','ROHIT','TANYA'],JUICE:['RAJU','SALIM','BABLU','PAPPU'],SALON:['IMRAN','JAVED','ZOYA','SALMAN'],
 XEROX:['DEEPAK','MANOJ','SUNIL'],BOUTIQUE:['ANYA','KABIR','NAINA','MIRA']};
const CORNER_SIGN={KIRANA:['#d32f2f','#fff'],MEDICAL:['#1fa64a','#fff'],SWEETS:['#f2c518','#7a1a10'],BAKERY:['#6d4c41','#ffe9c0'],CAFE:['#2a2a2e','#f4e9c8'],
 JUICE:['#ff8f00','#fff'],SALON:['#1a1a1e','#e8c040'],XEROX:['#1f5fa8','#fff'],BOUTIQUE:['#15151a','#c9a227']};
const CORNER_ICON={KIRANA:'shop',MEDICAL:'medical',SWEETS:'food',BAKERY:'food',CAFE:'food',JUICE:'food',SALON:'shop',XEROX:'shop',BOUTIQUE:'shop',FISH:'food'};
// what kind of place a point is in: null for the slums, Dharavi, the beach, the wild and the water
function cornerZone(x,y){
 if(inGovandi(x,y))return{key:'GOVANDI',style:'mid',cap:5};
 if(inCountry(x,y))return{key:'OUTSKIRTS',style:'village',cap:2};
 if(inSouth(x,y))return southZone(x,y);   // js/south.js
 if(!inMainland(x,y))return null;const M=MAIN;
 if(M.slums.some(S=>inside(x,y,S.box,300)))return null;
 if(inPoly(JUHU,x,y)||inPoly(HIMSHIKHAR,x,y))return null;
 const T=M.towns.find(T=>inPoly(T.poly,x,y));if(T)return{key:T.key,style:T.style==='lux'?'lux':'mid',cap:T.style==='blr'?10:6,T};
 if(((x-BARFI.x)/BARFI.rx)**2+((y-BARFI.y)/BARFI.ry)**2<1.4)return{key:'BARFI',style:'village',cap:2};
 const key=x<-6000?(y<-30000?'GOREGAON WEST':'VILE PARLE'):x<12000?(y<-30000?'GOREGAON':'MAROL'):x<26400?(y<-30000?'AAREY':'SAKI NAKA'):'GHATKOPAR';
 return{key,style:'mid',cap:6}}
function onStreet(x,y){
 if(MROADS.some(q=>pathDist(q.pts,x,y)<q.w/2))return true;
 if(typeof SROADS!=='undefined'&&SROADS.some(q=>!q.bridge&&pathDist(q.pts,x,y)<q.w/2))return true;
 if(MAIN.towns.some(T=>[...T.roads,...T.lanes].some(q=>inside(x,y,q))))return true;
 return GOV.roads.some(q=>inside(x,y,q))||GOV.lanes.some(q=>inside(x,y,q))}
function cornerShopsBuild(){if(!MAIN||!GOV)return;const r=prng(8181),M=MAIN;
 const taken=[...M.shops,...GOV.shops].map(s=>({x:s.x,y:s.y})),count={},used={};
 const clear=(px,py,rad)=>!worldBlocked(px,py,rad);
 // the side of a building that opens onto the street: the door point just outside it, and which way is out
 const doorOf2=b=>{let best=null,bs=-1;
  for(const [side,dx,dy] of [['n',0,-1],['s',0,1],['w',-1,0],['e',1,0]]){const cx=b.x+b.w/2+dx*(b.w/2+80),cy=b.y+b.h/2+dy*(b.h/2+80);
   if(!clear(cx,cy,R+12))continue;let ok=true;for(const k of [1,2,3])if(!clear(cx+dx*110*k,cy+dy*110*k,R))ok=false;if(!ok)continue;
   const sc=(onStreet(cx+dx*300,cy+dy*300)?2:0)+(onStreet(cx+dx*120,cy+dy*120)?1:0)+r()*.5;if(sc>bs){bs=sc;best={side,dx,dy,x:cx,y:cy}}}
  return best};
 const pick=(z,seed)=>{const kinds=CORNER_KINDS[z.style],n0=w=>count[z.key+'/'+w]||0,least=Math.min(...kinds.map(n0)),fresh=kinds.filter(w=>n0(w)===least);   // a mix in every area
  const word=fresh[Math.floor(r()*fresh.length)];count[z.key+'/'+word]=n0(word)+1;
  const names=CORNER_NAMES[word].filter(n=>!(used[n]>0));const name=names.length?names[Math.floor(r()*names.length)]:CORNER_NAMES[word][seed%CORNER_NAMES[word].length];used[name]=(used[name]||0)+1;
  return{word,name,keeper:CORNER_KEEPERS[word][Math.floor(r()*CORNER_KEEPERS[word].length)]}};
 const place=(b,z,pav)=>{const d=doorOf2(b);if(!d)return false;
  if(taken.some(t=>Math.hypot(t.x-d.x,t.y-d.y)<1500))return false;
  const seed=Math.floor(r()*1e6),o=pick(z,seed),s={x:d.x,y:d.y,word:o.word,name:o.name,keeper:o.keeper,seed,corner:1,ux:-d.dx,uy:-d.dy,side:d.side,b,pav};
  if(pav)fillRect(b,2);s.rich=z.style==='lux';
  M.shops.push(s);CORNER.push(s);CORNER_BLIPS.push([s,CORNER_ICON[o.word],o.name,1]);taken.push({x:d.x,y:d.y});count[z.key]=(count[z.key]||0)+1;
  add({x:b.x-200,y:b.y-200,w:b.w+400,h:b.h+400,layer:pav?7.6:7.62,draw:()=>{if(pav)drawPavilion(s);drawShopFront(s)}});return true};
 const full=z=>(count[z.key]||0)>=z.cap;
 // 1. buildings that are already there, shuffled so the shops spread out
 const cands=[];
 for(const b of M.blds)if(b.kind!=='house'||r()<.3)cands.push(b);
 if(SOUTH)for(const b of SOUTH.blds)cands.push(b);
 for(const T of M.towns)for(const b of [...T.blds.filter(b=>b.front),...T.chawls,...T.infill])cands.push(b);
 for(const b of [...GOV.chawls,...GOV.infill])cands.push(b);
 if(COUNTRY)for(const h of COUNTRY.huts)cands.push(h);
 for(let i=cands.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cands[i],cands[j]]=[cands[j],cands[i]]}
 for(const b of cands){if(b.w<240||b.h<200)continue;const z=cornerZone(b.x+b.w/2,b.y+b.h/2);if(!z||full(z))continue;place(b,z,false)}
 // 2. pavilions on open ground beside the town roads, where the towns are short of shops
 for(const T of M.towns){const z0={key:T.key};
  for(const q of T.roads){if((count[T.key]||0)>=(T.style==='blr'?10:6))break;const len=q.v?q.h:q.w;
   for(let t=500;t<len-500&&(count[T.key]||0)<(T.style==='blr'?10:6);t+=700){
    for(const side of [-1,1]){const w=q.v?460:640,h=q.v?640:460,b=q.v?{x:side<0?q.x-60-w:q.x+q.w+60,y:q.y+t,w,h}:{x:q.x+t,y:side<0?q.y-60-h:q.y+q.h+60,w,h};
     const z=cornerZone(b.x+b.w/2,b.y+b.h/2);if(!z||z.key!==z0.key||full(z))continue;
     if([...T.roads,...T.lanes].some(o=>hit(b,o,40))||[...T.plots,...T.lux,...T.villas].some(o=>hit(b,o,80)))continue;
     if([...MROADS,...SROADS].some(o=>pathDist(o.pts,b.x+b.w/2,b.y+b.h/2)<o.w/2+500))continue;
     if(LINES.some(L=>pathDist(L.path,b.x+b.w/2,b.y+b.h/2)<VIADUCT/2+500))continue;
     let free=true;for(let a=b.x-60;a<=b.x+b.w+60&&free;a+=40)for(let c=b.y-60;c<=b.y+b.h+60;c+=40)if(!clear(a,c,8)){free=false;break}
     if(!free||![[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].every(([a,c])=>inPoly(T.poly,a,c)))continue;
     if((M.trees||[]).some(o=>inside(o.x,o.y,b,o.r))||(M.palms||[]).some(o=>inside(o.x,o.y,b,o.r)))continue;
     b.seed=Math.floor(r()*1e6);if(place(b,z,true))break}}}}}
// a little standalone shop: flat roof, a water tank, an AC box
function drawPavilion(s){const b=s.b,rich=s.rich;
 gr(b.x+40,b.y+40,b.w,b.h,'rgba(0,0,0,.32)');gr(b.x,b.y,b.w,b.h,rich?'#e8e2d6':'#c9bfa8');gr(b.x+16,b.y+16,b.w-32,b.h-32,rich?'#f4f0e8':'#b3a990');
 if(rich){G.strokeStyle=GOLD;G.lineWidth=6;G.strokeRect(b.x+8,b.y+8,b.w-16,b.h-16);for(const [a,c] of [[b.x-60,b.y+b.h/2],[b.x+b.w+60,b.y+b.h/2]])plant(a,c)}
 else{gd(b.x+b.w*.3,b.y+b.h*.35,46,'#2f3b47');gd(b.x+b.w*.3,b.y+b.h*.35,38,'#3f5262');gr(b.x+b.w*.62,b.y+b.h*.55,90,60,'#e8ecee');gd(b.x+b.w*.62+45,b.y+b.h*.55+30,20,'#9aa0a4')}}   // tank, AC box
// the shop's face: a signboard along the street side of the roof, a striped awning over the pavement, a glass door
function drawShopFront(s){const b=s.b,[bg,fg]=CORNER_SIGN[s.word],v=s.side==='w'||s.side==='e',len=Math.min(v?b.h:b.w,640),dep=90;
 const cx=s.side==='w'?b.x:s.side==='e'?b.x+b.w:b.x+b.w/2,cy=s.side==='n'?b.y:s.side==='s'?b.y+b.h:b.y+b.h/2;
 G.save();G.translate(cx,cy);G.rotate({n:0,s:Math.PI,w:-Math.PI/2,e:Math.PI/2}[s.side]);   // from here: along the front is x, into the building is +y
 gr(-len/2,0,len,dep,bg);gr(-len/2,dep-8,len,8,'rgba(0,0,0,.25)');
 G.save();if(s.side==='s'){G.translate(0,dep/2);G.rotate(Math.PI);G.translate(0,-dep/2)}gt(s.name,0,dep/2+12,32,fg,'center',len-40);G.restore();
 for(let k=-len/2+10,i=0;k<len/2-10;k+=50,i++)gr(k,-70,50,60,i%2?bg:'#f4f0e6');gr(-len/2+10,-14,len-20,6,'rgba(0,0,0,.2)');   // the awning
 gr(-60,-8,120,12,'#9fc4d0');gr(-2,-8,4,12,'#5a6a72');   // the glass door
 G.restore()}
