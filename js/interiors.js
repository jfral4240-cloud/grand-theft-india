// Insides of the shops you walk into: the gun and explosives shops (Ramu's back room in Dharavi, Munna's and Khan's on the
// mainland, Parle Arms, Sharma Explosives in Appa Heights) and the mainland's proper stores in real buildings (each mall's
// food court, pharmacy and sports store, the hospitals, Little Bengaluru's darshinis) and New Sai Mobile in Govandi. E at the door takes you in (its own
// area, 'shop'); walk up to the counter and E opens the shop menu (js/shops.js). Out through the door at the bottom.
// Anything in Appa Heights, and any shop selling high-value goods, is premium inside: marble, gold trim, a red runner to the
// counter, a chandelier, plants and a guard on the door.
// Ramu gets the Salim treatment (js/garage.js): the first time you come in he comes out from behind his counter, looks
// you over and tells you who he is, in a letterboxed cutscene.
let inShop=null,keeperAt=null,keeperWalk=null;   // inShop: the outdoor shop you came in from. keeperAt: where the shopkeeper is. keeperWalk: [points]
const INSIDE_WORDS=['GUNS','KATTA','ARMS','EXPLOSIVES','CARS','CALLS'];   // CARS: the FILMI MOTORS showroom (js/dealer.js). CALLS: SAFE-NET GLOBAL, the scam call centre (js/scam.js)
// The mainland's proper stores, in real buildings: the malls' food courts, pharmacies and sports stores, the hospitals and
// Little Bengaluru's darshinis. (Not the dhabas, which are roadside sheds, nor the slum and bazaar stalls.)
const BUILDING_WORDS=['FOOD COURT','PHARMACY','SPORTS','CLINIC','DARSHINI','MOBILE','MEDICAL','SWEETS','XEROX','KIRANA','SALON','DHABA','BAKERY','CAFE','JUICE','BOUTIQUE','FISH'];   // FISH: the Koli fish stall at Worli Dock (js/south.js)   // BAKERY..BOUTIQUE: the corner shops (js/corners.js)   // MOBILE..SALON: Govandi's shopping centre; DHABA: the highway dhabas
const hasInside=s=>!!s&&(INSIDE_WORDS.includes(stallWord(s))||BUILDING_WORDS.includes(stallWord(s))&&(!!MAIN&&MAIN.shops.includes(s)||!!GOV&&GOV.shops.includes(s)));
// Premium: anything in Appa Heights, and the shops selling high-value goods (running shoes, guns, explosives)
const PRICEY=['SPORTS','ARMS','EXPLOSIVES','BOUTIQUE'];
const shopTown=s=>{const T=MAIN&&MAIN.towns.find(T=>inPoly(T.poly,s.x,s.y));return T?T.style:null};
const premiumShop=s=>PRICEY.includes(stallWord(s))||shopTown(s)==='lux';
function useShop(s){if(!s)return;if(stallWord(s)==='CALLS'&&!scamOpen()&&area!=='shop'){think('The glass doors are locked. The guard behind them taps a sign: STAFF ONLY. Not yet... (Chapter 2)',3400);return}   // SAFE-NET GLOBAL opens in Chapter 2 (js/scam.js)
 if(stallWord(s)==='CARS'&&!dealerOpen()){think('The showroom doors are locked. A sign says: OPENING SOON. Maybe later.',3000);return}   // FILMI MOTORS opens once you have been to Moti Tapu (js/dealer.js)
 if(area==='shop'){openShop(s);return}if(hasInside(s)){dir=Math.atan2(s.y-P.y,s.x-P.x);inShopNext=s;goThrough('shop')}else openShop(s)}
let inShopNext=null;   // the shop you are on your way into, during the fade
// ---------- the rooms ----------
const ROOMS={};
function roomOf(s){const prem=premiumShop(s),k=stallWord(s)+(s.name||'')+(prem?'*':'');if(ROOMS[k])return ROOMS[k];const w0=stallWord(s);let r;
 if(BUILDING_WORDS.includes(w0)){r=storeRoom(w0,prem);if(s.keeper)r.keeper=s.keeper}   // the corner shops each have their own
 else if(w0==='GUNS'){   // a key shop in front, a curtain, and the back room
  r={w:1600,h:1200,door:{l:700,r:900},counter:{x:560,y:330,w:480,h:70},home:{x:800,y:250},keeper:'RAMU',shirt:'#6a3a2a',
   walls:[{x:40,y:660,w:660,h:34},{x:900,y:660,w:660,h:34}],keys:{x:110,y:820,w:380,h:90},
   crates:[{x:1240,y:120,w:150,h:130},{x:1400,y:120,w:120,h:130},{x:1260,y:280,w:140,h:110},{x:1300,y:470,w:200,h:120}],cot:{x:110,y:420,w:300,h:150}}}
 else if(w0==='CARS')r=dealerRoom();   // FILMI MOTORS (js/dealer.js)
 else if(w0==='CALLS')r=scamRoom();   // SAFE-NET GLOBAL (js/scam.js)
 else if(w0==='KATTA')r={w:1300,h:1000,door:{l:550,r:750},counter:{x:420,y:290,w:460,h:70},home:{x:650,y:215},keeper:(s.name||'MUNNA').split(' ')[0],shirt:'#2f4a3a',walls:[],
  crates:[{x:90,y:110,w:150,h:130},{x:1050,y:110,w:150,h:120},{x:1060,y:260,w:130,h:110},{x:100,y:640,w:180,h:120}],cot:{x:950,y:620,w:260,h:140}};
 else if(w0==='ARMS')r={w:1600,h:1000,door:{l:700,r:900},counter:{x:420,y:300,w:760,h:80},home:{x:800,y:220},keeper:'DESAI',shirt:'#3a4a6a',walls:[],
  cases:[{x:80,y:470,w:120,h:380},{x:1400,y:470,w:120,h:380}],crates:[]};
 else r={w:1600,h:1000,door:{l:700,r:900},counter:{x:460,y:300,w:680,h:80},home:{x:800,y:220},keeper:'SHARMA',shirt:'#c8a020',walls:[],   // EXPLOSIVES
  crates:[{x:90,y:110,w:170,h:130},{x:90,y:260,w:170,h:130},{x:1340,y:110,w:170,h:130},{x:1340,y:260,w:170,h:130},{x:90,y:600,w:200,h:150},{x:1310,y:600,w:200,h:150}]};
 r.wall=40;r.spawn={x:(r.door.l+r.door.r)/2,y:r.h-130};r.word=w0;r.prem=prem;r.walls=r.walls||[];
 r.solids=[r.counter,...r.walls,...(r.crates||[]),...(r.cases||[]),...(r.cot?[r.cot]:[]),...(r.keys?[r.keys]:[]),...(r.props||[]).map(q=>q.box||q)];
 if(prem){   // a guard at the door and potted plants, wherever they fit
  r.guard={x:r.door.l-90,y:r.h-200};r.solids.push({x:r.guard.x-26,y:r.guard.y-26,w:52,h:52});r.plants=[];const c=r.counter;
  for(const [px,py] of [[r.door.r+130,r.h-130],[c.x-90,c.y+40],[c.x+c.w+90,c.y+40],[110,r.h-130],[r.w-110,r.h-130]]){const q={x:px-45,y:py-45,w:90,h:90};
   if(q.x<r.wall+10||q.x+q.w>r.w-r.wall-10||q.y<r.wall+10||q.y+q.h>r.h-r.wall-10)continue;
   if(r.solids.some(o=>q.x<o.x+o.w+30&&o.x<q.x+q.w+30&&q.y<o.y+o.h+30&&o.y<q.y+q.h+30))continue;
   if(q.x<r.door.r+40&&q.x+q.w>r.door.l-40&&q.y+q.h>c.y+c.h)continue;   // keep the way from the door to the counter clear
   r.plants.push({x:px,y:py});r.solids.push(q)}}
 return ROOMS[k]=r}
// the stores in the towns: [keeper, their shirt] (premium staff wear black)
const STAFF={'FOOD COURT':['RAJU','#c0392b','ROHAN'],PHARMACY:['MEERA','#f2f2ee','MEERA'],SPORTS:['VIKRAM','#1d5fa8','KABIR'],CLINIC:['DR. MEHTA','#f2f2ee','DR. MEHTA'],DARSHINI:['ANNA','#e8e2d0','ANNA'],MOBILE:['PINTU','#2f8a4a','PINTU'],
 MEDICAL:['KAMLESH','#f2f2ee','KAMLESH'],SWEETS:['GUPTA JI','#e8a33a','GUPTA JI'],XEROX:['SUNIL','#6a7a8a','SUNIL'],KIRANA:['PATEL BHAI','#d8cfa8','PATEL BHAI'],SALON:['SALMAN','#1a1a1e','SALMAN'],DHABA:['PAAJI','#e07a2a','PAAJI'],
 BAKERY:['FARHAD','#f4efe4','FARHAD'],CAFE:['NIKHIL','#2a2a2e','NIKHIL'],JUICE:['RAJU','#ff8f00','RAJU'],BOUTIQUE:['ANYA','#15151a','ANYA'],FISH:['SUNANDA TAI','#1f8a8a','SUNANDA TAI']};
function storeRoom(w0,prem){const st=STAFF[w0],r={keeper:prem?st[2]:st[0],shirt:prem&&w0!=='PHARMACY'&&w0!=='CLINIC'?'#1a1a1e':st[1],props:[],walls:[]};
 const table=(cx,cy,rad,kind)=>r.props.push({kind,cx,cy,rad,box:{x:cx-rad,y:cy-rad,w:rad*2,h:rad*2}});
 if(w0==='FOOD COURT'){Object.assign(r,{w:1800,h:1200,door:{l:800,r:1000},counter:{x:300,y:300,w:1200,h:80},home:{x:900,y:220}});
  for(const cx of [360,630,1170,1440])for(const cy of [640,900])table(cx,cy,prem?72:66,prem?'round':'square')}
 else if(w0==='PHARMACY'){Object.assign(r,{w:1400,h:1000,door:{l:600,r:800},counter:{x:450,y:300,w:500,h:80},home:{x:700,y:220}});
  for(const q of [{x:60,y:140,w:110,h:620},{x:1230,y:140,w:110,h:620},{x:300,y:540,w:240,h:90},{x:860,y:540,w:240,h:90}])r.props.push({kind:'shelf',box:q})}
 else if(w0==='SPORTS'){Object.assign(r,{w:1600,h:1100,door:{l:700,r:900},counter:{x:1080,y:330,w:400,h:80},home:{x:1280,y:250}});
  for(const q of [{x:280,y:560,w:300,h:130},{x:1020,y:620,w:300,h:130}])r.props.push({kind:'plinth',box:q});
  r.props.push({kind:'treadmill',box:{x:110,y:800,w:150,h:240}});for(const [cx,cy] of [[480,880],[1200,900]])r.props.push({kind:'mannequin',cx,cy,box:{x:cx-32,y:cy-32,w:64,h:64}})}
 else if(w0==='CLINIC'){Object.assign(r,{w:1800,h:1200,door:{l:800,r:1000},counter:{x:650,y:330,w:500,h:90},home:{x:900,y:250}});
  for(const y of [650,840])r.props.push({kind:'chairs',box:{x:180,y,w:460,h:60}});for(const y of [110,330,550])r.props.push({kind:'bed',box:{x:1420,y,w:320,h:150}});
  r.props.push({kind:'cooler',box:{x:1180,y:900,w:70,h:70}})}
 else if(w0==='MOBILE'){Object.assign(r,{w:1300,h:950,door:{l:550,r:750},counter:{x:300,y:300,w:700,h:90},home:{x:650,y:220}});   // a glass counter of phones, a repair bench
  r.props.push({kind:'phonecase',box:{x:70,y:400,w:130,h:360}},{kind:'bench',box:{x:1080,y:380,w:160,h:280}},{kind:'stool',box:{x:1010,y:490,w:50,h:50}})}
 else if(w0==='MEDICAL'){Object.assign(r,{w:1100,h:900,door:{l:450,r:650},counter:{x:250,y:280,w:600,h:80},home:{x:550,y:200}});   // a small chemist: glass cabinets on both walls
  for(const q of [{x:60,y:140,w:100,h:560},{x:940,y:140,w:100,h:560}])r.props.push({kind:'shelf',box:q})}
 else if(w0==='SWEETS'){Object.assign(r,{w:1300,h:950,door:{l:550,r:750},counter:{x:200,y:300,w:900,h:100},home:{x:650,y:220}});   // a long glass counter of mithai
  for(const cx of [250,1050])table(cx,700,54,'steel')}
 else if(w0==='XEROX'){Object.assign(r,{w:1100,h:850,door:{l:450,r:650},counter:{x:300,y:280,w:500,h:80},home:{x:550,y:200}});
  r.props.push({kind:'copier',box:{x:70,y:150,w:170,h:130}},{kind:'copier',box:{x:860,y:150,w:170,h:130}},{kind:'paper',box:{x:70,y:500,w:120,h:180}})}
 else if(w0==='FISH'){Object.assign(r,{w:1200,h:900,door:{l:500,r:700},counter:{x:200,y:300,w:800,h:100},home:{x:600,y:220}});   // fish laid out on ice, crates of the morning's catch
  [[90,560],[90,700],[1030,560],[1030,700],[220,720]].forEach(([px,py],i)=>r.props.push({kind:'fishcrate',n:i,cx:px,cy:py,box:{x:px-55,y:py-40,w:110,h:80}}))}
 else if(w0==='KIRANA'){Object.assign(r,{w:1100,h:900,door:{l:450,r:650},counter:{x:250,y:300,w:600,h:80},home:{x:550,y:220}});   // stacked to the ceiling
  for(const q of [{x:60,y:120,w:100,h:600},{x:940,y:120,w:100,h:600}])r.props.push({kind:'shelf',box:q});
  [[260,520],[360,560],[740,540]].forEach(([px,py],i)=>r.props.push({kind:'sack',n:i,cx:px,cy:py,box:{x:px-40,y:py-40,w:80,h:80}}))}
 else if(w0==='SALON'){Object.assign(r,{w:1400,h:950,door:{l:600,r:800},counter:{x:1000,y:620,w:300,h:80},home:{x:1150,y:560}});   // chairs at the mirrors; the till by the window
  for(const cx of [220,520,820])r.props.push({kind:'barber',cx,cy:260,box:{x:cx-50,y:200,w:100,h:110}});r.props.push({kind:'chairs',box:{x:120,y:640,w:400,h:60}})}
 else if(w0==='DHABA'){Object.assign(r,{w:1600,h:1000,door:{l:700,r:900},counter:{x:450,y:300,w:700,h:90},home:{x:800,y:220}});   // charpais for the truckers; the tandoor behind the counter
  for(const [x0,y0] of [[130,470],[130,720],[1250,470],[1250,720]])r.props.push({kind:'charpai',box:{x:x0,y:y0,w:220,h:130}})}
 else if(w0==='BAKERY'){Object.assign(r,{w:1300,h:950,door:{l:550,r:750},counter:{x:280,y:300,w:740,h:100},home:{x:650,y:220}});   // a glass counter of puffs and cakes; racks of bread
  for(const q of [{x:70,y:180,w:110,h:520},{x:1120,y:180,w:110,h:520}])r.props.push({kind:'breadrack',box:q})}
 else if(w0==='CAFE'){Object.assign(r,{w:1500,h:1050,door:{l:650,r:850},counter:{x:350,y:280,w:800,h:90},home:{x:750,y:200}});   // little tables; the machine hissing behind the counter
  for(const cx of [240,470,1030,1260])table(cx,720+(cx%3)*20,prem?60:52,prem?'round':'cafe');table(260,520,prem?60:52,prem?'round':'cafe');table(1240,520,prem?60:52,prem?'round':'cafe')}
 else if(w0==='JUICE'){Object.assign(r,{w:1100,h:850,door:{l:450,r:650},counter:{x:200,y:280,w:700,h:90},home:{x:550,y:200}});   // fruit piled high; standing tables
  for(const cx of [180,920])table(cx,620,50,'steel')}
 else if(w0==='BOUTIQUE'){Object.assign(r,{w:1500,h:1050,door:{l:650,r:850},counter:{x:1050,y:300,w:360,h:90},home:{x:1230,y:220}});   // rails of clothes, mannequins, a long mirror
  for(const q of [{x:110,y:180,w:90,h:560},{x:260,y:560,w:300,h:70}])r.props.push({kind:'rail',box:q});
  for(const [cx,cy] of [[420,300],[560,860],[1150,720]])r.props.push({kind:'mannequin',cx,cy,box:{x:cx-32,y:cy-32,w:64,h:64}})}
 else{Object.assign(r,{w:1300,h:1000,door:{l:550,r:750},counter:{x:330,y:280,w:640,h:80},home:{x:650,y:200}});   // DARSHINI
  for(const cx of [250,1050])for(const cy of [600,820])table(cx,cy,56,'steel')}
 return r}
function shopBlocked(a,b,r=R){const m=roomOf(inShop),wl=m.wall;
 if(a<wl+r||a>m.w-wl-r||b<wl+r)return true;
 if(b>m.h-wl-r&&!(a>m.door.l+r&&a<m.door.r-r))return true;   // the front wall, except the door
 if(b>m.h+60)return true;
 if(keeperAt&&Math.hypot(a-keeperAt.x,b-keeperAt.y)<r+22)return true;
 return m.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followShop(snap){const m=roomOf(inShop),k=salimCut&&keeperAt,fx=k?(P.x+k.x)/2:P.x,fy=k?(P.y+k.y)/2+130:P.y-140;   // looking ahead, at the back wall and the counter
 const tx=Math.max(Math.min(0,(m.w-W)/2),Math.min(Math.max(0,m.w-W),fx-W/2)),ty=Math.max(Math.min(-110,(m.h-H)/2),Math.min(Math.max(0,m.h-H),fy-H/2));   // room to see the back wall below the HUD
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function shopArrive(){inShop=inShopNext||inShop;inShopNext=null;const m=roomOf(inShop);P.x=m.spawn.x;P.y=m.spawn.y-(V3.on?100:0);dir=-Math.PI/2;keeperAt={...m.home};keeperWalk=null;followShop(true);
 if(m.word==='GUNS'&&!save.metRamu)startRamuCut();
 else setTimeout(()=>{if(area==='shop'&&!salimCut)think(((m.prem&&GREET_PREM[m.word])||GREET[m.word])(m.keeper),3000)},700)}
const GREET_PREM={'FOOD COURT':k=>`${nice(k)}, in a black waistcoat: "Welcome to Appa Heights, sir. A table for one?"`,PHARMACY:k=>'"Good evening. Our wellness range is on the left. Imported, of course."',
 CAFE:k=>`${nice(k)}, in a black apron: "Good evening. Single origin today, from Chikmagalur."`,BAKERY:k=>'"Fresh croissants, just out. Sourdough is sold out, sorry."',
 BOUTIQUE:k=>`${nice(k)}, looking at my chappals: "Welcome... Can I help you find something? In your size?"`,SALON:k=>`${nice(k)}: "Welcome to the lounge. Champagne while you wait?"`,
 SPORTS:k=>shopTown(inShop)==='lux'?'"Members get ten percent off. You are... not a member."':'"Welcome. New season stock just came in. Feel free to try anything."'};
const GREET={'FOOD COURT':k=>`${nice(k)} at the counter: "Token number? ...Just order, sir."`,PHARMACY:k=>'"Prescription? No? Okay, okay. What do you need?"',
 SPORTS:k=>'"Welcome. New season stock just came in."',MOBILE:k=>`${nice(k)}, not looking up from a cracked screen: "Phone? Recharge? Cover? Tempered glass?"`,MEDICAL:k=>`${nice(k)}, behind a wall of strips and bottles: "Haan? Tablet, syrup, bandage?"`,SWEETS:k=>'"Garam jalebi, abhi abhi nikli! Fresh, fresh."',
 XEROX:k=>`${nice(k)} over the roar of the machine: "Xerox? Print? Lamination? Photo?"`,KIRANA:k=>'"Haan bolo. Kya chahiye? Everything is here, just ask."',FISH:k=>`${nice(k)}, scaling a pomfret with one flick: "Taaza, taaza! Came in on the morning boats. Fry or thali?"`,
 SALON:k=>`${nice(k)}, snipping the air: "Haircut? Shave? Sit, sit, no waiting today."`,BAKERY:k=>`${nice(k)}, dusted in flour: "Puff? Bun maska? Cake fresh today."`,CAFE:k=>`${nice(k)} over the hiss of the milk: "Hot or cold? Sit anywhere."`,
 JUICE:k=>`${nice(k)}, mid-squeeze: "Mosambi, mango, coconut. Fresh, no ice, no water."`,BOUTIQUE:k=>`${nice(k)}: "Hi. Everything here is handloom. Try anything."`,
 DHABA:k=>`${nice(k)}, wiping his hands: "Aao ji! Paratha fresh, dal hot, lassi cold."`,CLINIC:k=>'The receptionist, without looking up: "Take a seat. Or come to the desk."',DARSHINI:k=>'"Dosa? Coffee? Quick, quick, rush hour."',
 CARS:k=>'Pappu jumps up from his desk, straightening his tie. "Welcome to Filmi Motors, sir! Come, come, see the catalogue."',
 CALLS:k=>scamRaided()?'Alarms. Shouting. Somebody is pulling hard drives out of the computers.':'Thirty voices at once: "Hello sir, this is Kevin from the Windows..." Vicky Sir waves me over to his desk.',
 GUNS:k=>'Ramu looks up from his newspaper. "Back again?"',KATTA:k=>`${nice(k)} pulls the curtain shut behind me. "Jaldi bolo. Quick."`,
 ARMS:k=>inShop&&inShop.name==='CHOR BAZAAR ARMS'&&typeof akForSale==='function'&&akForSale()&&!ownsGun('ak47')?'"Tiger sent you?" The old man looks past me at the door, then lifts a long bundle wrapped in a sack from under the counter.':'"Good afternoon. Licence and Aadhaar, please. ...Never mind. Cash is fine."',EXPLOSIVES:k=>'Sharma ji, in a hard hat: "No smoking. No phones. No questions."'};
function shopOutside(){const s=inShop;if(!s)return{...OUTSIDE,dir:Math.PI/2};
 for(let r=0;r<400;r+=20)for(let g=0;g<6.28;g+=.5){const px=s.x+Math.cos(g)*r,py=s.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:s.ux!=null?Math.atan2(-s.uy,-s.ux):Math.PI/2}}
 return{x:s.x,y:s.y,dir:Math.PI/2}}
function shopDoorCheck(){const m=roomOf(inShop);if(P.y>m.h-m.wall-R-6&&P.x>m.door.l&&P.x<m.door.r)goThrough('dharavi')}
const atCounter=()=>{if(area!=='shop'||!inShop||salimCut)return false;const m=roomOf(inShop),c=m.counter;return P.x>c.x-40&&P.x<c.x+c.w+40&&P.y<c.y+c.h+R+70&&P.y>c.y};
function shopPlace(){const m=inShop&&roomOf(inShop);if(!m)return'SHOP';const name=inShop.name||STOCK[m.word][0];const at=m.word==='GUNS'?'DHARAVI':placeOutside();return at===name?name:at+' · '+name}
function placeOutside(){const o=shopOutside(),a=area,px=P.x,py=P.y;area='dharavi';P.x=o.x;P.y=o.y;const n=placeName().split(' · ')[0];area=a;P.x=px;P.y=py;return n}
// ---------- Ramu: the first time you come in ----------
const RAMU_LINES=()=>[
 ['RAMU','Chabi chahiye? Duplicate key, ten minutes, fifty rupees.'],
 ['YOU','Not keys.'],
 ['RAMU','...Then pull the curtain. Quick. Come in the back.'],
 ['RAMU','Ramu. Twenty years I cut keys for this whole gully. The keys pay for the chai. The back room pays for everything else.'],
 ['YOU','People say you sell guns.'],
 ['RAMU','People say a lot of things. Every boy in Dharavi who wants to be somebody walks through that curtain sooner or later.'],
 ['RAMU','Home-made, from the Nepal border, police surplus. They all work. Mostly. Don\'t ask me which is which.'],
 ['RAMU','Cash only. No names. And if anyone asks, you came in for a key.'],
 ['YOU','A key. Got it.'],
 save.buntyBriefed?['RAMU','And Bunty called. For his job I have something special in the back. Machine pistol. Ask at the counter.']:['RAMU','Achha. Now, what can I get you?']];
function startRamuCut(){const m=roomOf(inShop),c=m.counter;held.clear();
 salimCut={lines:RAMU_LINES(),i:0,at:performance.now()+1500,end:endRamuCut};
 keeperWalk=[{x:c.x+c.w+70,y:m.home.y},{x:c.x+c.w+70,y:c.y+c.h+90},{x:800,y:600},{x:800,y:760},{x:P.x+120,y:P.y-170}]}   // out from behind the counter and through the curtain, to look you over
function endRamuCut(){save.metRamu=1;writeSave();const m=roomOf(inShop),c=m.counter;keeperWalk=[{x:800,y:760},{x:800,y:600},{x:c.x+c.w+70,y:c.y+c.h+90},{x:c.x+c.w+70,y:m.home.y},{...m.home}];
 think('Ramu shuffles back behind the counter.',2400)}
function moveKeeper(dt){if(!keeperWalk||!keeperAt)return;const to=keeperWalk[0],d=Math.hypot(to.x-keeperAt.x,to.y-keeperAt.y);
 if(d<4){keeperWalk.shift();if(!keeperWalk.length)keeperWalk=null;return}const v=Math.min(d,170*dt);keeperAt.x+=(to.x-keeperAt.x)/d*v;keeperAt.y+=(to.y-keeperAt.y)/d*v}
function ramuFace(a,b){rect(a,b,120,120,'#5a4a3a');   // portrait for the dialogue box: thin, grey stubble, a pencil behind his ear
 poly([[a+14,b+120],[a+26,b+96],[a+60,b+88],[a+94,b+96],[a+106,b+120]],'#6a3a2a');for(const k of [36,60,84])line([[a+k,b+96],[a+k,b+120]],'#4a2a1a',3);
 oval(a+33,b+58,6,9,'#8a5a3a');oval(a+87,b+58,6,9,'#8a5a3a');oval(a+60,b+56,26,34,'#8a5a3a');
 x.beginPath();x.arc(a+60,b+46,27,Math.PI,0);x.fillStyle='#2a221c';x.fill();rect(a+33,b+44,6,14,'#2a221c');rect(a+81,b+44,6,14,'#2a221c');
 line([[a+42,b+47],[a+54,b+48]],'#1a120c',4);line([[a+66,b+48],[a+78,b+47]],'#1a120c',4);disc(a+48,b+55,3,'#1a120c');disc(a+72,b+55,3,'#1a120c');
 for(let i=0;i<40;i++)disc(a+40+rnd(i+3)*40,b+68+rnd(i+7)*20,1.2,'rgba(200,200,200,.6)');   // grey stubble
 line([[a+48,b+74],[a+60,b+71],[a+72,b+74]],'#1a120c',4);line([[a+86,b+44],[a+100,b+34]],'#e8c040',4)}   // moustache; a pencil behind his ear
// ---------- drawing ----------
function drawKeeper(m,t){const k=keeperAt||m.home,moving=!!keeperWalk,to=moving?keeperWalk[0]:null;
 const ang=moving?Math.atan2(to.y-k.y,to.x-k.x):salimCut||atCounter()||Math.hypot(P.x-k.x,P.y-k.y)<500?Math.atan2(P.y-k.y,P.x-k.x):Math.PI/2;
 person(k.x,k.y,ang,{shirt:m.shirt,hair:m.keeper==='SHARMA'?'#d8b020':m.keeper==='DESAI'?'#2a2a2a':'#2a221c',v:60,ph:0},t,moving);
 if(m.keeper==='SHARMA')gd(k.x,k.y,13,'#f0c020')}   // his hard hat
function rack(x0,y0,n,gap,col,kind){for(let i=0;i<n;i++){const a=x0+i*gap;   // guns hung on the wall
 if(kind==='long'){gr(a,y0,14,120,col);gr(a-4,y0+80,22,40,'#6a4528')}else{gr(a,y0,46,14,col);gr(a+4,y0+14,12,24,'#2a2b2e')}}}
function crate(q,label2,col){gr(q.x+10,q.y+12,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,col||'#7a5a34');G.strokeStyle='rgba(0,0,0,.35)';G.lineWidth=4;G.strokeRect(q.x+6,q.y+6,q.w-12,q.h-12);
 gl([[q.x+6,q.y+6],[q.x+q.w-6,q.y+q.h-6]],'rgba(0,0,0,.25)',4);if(label2)gt(label2,q.x+q.w/2,q.y+q.h/2+6,Math.min(18,q.w/8),'#1a1208','center',q.w-16)}
// ---------- the stores: floors, back walls, counters and furniture ----------
const GOLD='#c9a227';
function premFloor(m){if(m.word==='SPORTS'){gr(0,0,m.w,m.h,'#5a3f2a');for(let a=0;a<m.w;a+=64)gr(a,0,3,m.h,'rgba(0,0,0,.18)');   // polished planks
  for(let i=0;i<m.w/64;i++){const a=i*64,o=rnd(i+9)*m.h;gr(a,o,64,3,'rgba(0,0,0,.2)')}
  const sh=G.createLinearGradient(0,0,m.w,m.h);sh.addColorStop(0,'rgba(255,240,210,0)');sh.addColorStop(.5,'rgba(255,240,210,.12)');sh.addColorStop(1,'rgba(255,240,210,0)');G.fillStyle=sh;G.fillRect(0,0,m.w,m.h);return}
 gr(0,0,m.w,m.h,'#ece6da');for(let a=0;a<m.w;a+=200)gr(a,0,2,m.h,'rgba(150,140,120,.28)');for(let b=0;b<m.h;b+=200)gr(0,b,m.w,2,'rgba(150,140,120,.28)');   // marble, in big slabs
 for(let i=0;i<70;i++){const x0=rnd(i+1.3)*m.w,y0=rnd(i+2.7)*m.h,pts=[[x0,y0]];for(let k=0;k<4;k++){const q=pts[pts.length-1];pts.push([q[0]+(rnd(i*5+k)-.5)*160,q[1]+(rnd(i*7+k+.5)-.3)*120])}
  G.lineJoin='round';gl(pts,i%3?'rgba(120,112,100,.16)':'rgba(190,160,90,.18)',i%4?2:3)}}   // the veins
function storeFloor(m){const col={'FOOD COURT':'#cfc8b8',PHARMACY:'#e4e7e3',CLINIC:'#d3e0d6',DARSHINI:'#b9ae98',MOBILE:'#d9d4c8',MEDICAL:'#e4e7e3',SWEETS:'#e8dcc4',XEROX:'#cfcfc8',KIRANA:'#b8a88a',SALON:'#e8e4de',DHABA:'#a8946e',BAKERY:'#e2d6c0',CAFE:'#8a6a4a',JUICE:'#dfe6d8',BOUTIQUE:'#e8e0d4',FISH:'#9fb4b8'}[m.word];gr(0,0,m.w,m.h,col);
 if(m.word==='FISH'){for(let a=0;a<m.w;a+=80)gr(a,0,3,m.h,'rgba(255,255,255,.18)');for(let b=0;b<m.h;b+=80)gr(0,b,m.w,3,'rgba(255,255,255,.18)');for(let i=0;i<14;i++)ge(rnd(i+.3)*m.w,rnd(i+.8)*m.h,40+rnd(i)*60,18+rnd(i+.5)*20,0,'rgba(60,90,100,.18)');return}   // wet white tiles, puddles
 if(m.word==='CAFE'){for(let a=0;a<m.w;a+=60)gr(a,0,3,m.h,'rgba(0,0,0,.15)');return}   // wooden boards
 if(m.word==='DHABA'){for(let i=0;i<120;i++)ge(rnd(i+.2)*m.w,rnd(i+.8)*m.h,20+rnd(i)*40,10+rnd(i+.4)*16,rnd(i+.9)*3,'rgba(70,55,35,.18)');return}   // packed earth
 if(m.word==='SALON'){for(let a=0;a<m.w;a+=80)for(let b=0;b<m.h;b+=80)if((a+b)/80%2)gr(a,b,80,80,'#b8b4ae');return}   // chequerboard
 if(m.word==='DARSHINI'){for(let i=0;i<900;i++)gr(rnd(i+.1)*m.w,rnd(i+.6)*m.h,6,5,['#8a7f6a','#e8e0cc','#6a5f4a','#c9a27a'][i%4]);return}   // terrazzo
 const t=m.word==='FOOD COURT'?120:100;for(let a=0;a<m.w;a+=t)for(let b=0;b<m.h;b+=t)if((a+b)/t%2)gr(a,b,t,t,'rgba(0,0,0,.05)');
 for(let a=0;a<m.w;a+=t)gr(a,0,2,m.h,'rgba(0,0,0,.08)');for(let b=0;b<m.h;b+=t)gr(0,b,m.w,2,'rgba(0,0,0,.08)')}
function carpet(m){const c=m.counter,cx=(m.door.l+m.door.r)/2,y0=c.y+c.h+16,y1=m.h-m.wall;if(y1<=y0)return;
 gr(cx-112,y0,224,y1-y0,GOLD);gr(cx-104,y0+8,208,y1-y0,'#7a1424');for(let y=y0+40;y<y1;y+=80)gr(cx-80,y,160,3,'rgba(201,162,39,.35)')}   // a red runner from the door to the counter
function plant(px,py){gd(px+8,py+10,44,'rgba(0,0,0,.25)');gd(px,py,40,'#3a3a3e');gd(px,py,34,'#5a3a22');
 for(let i=0;i<9;i++){const a=i/9*6.28;ge(px+Math.cos(a)*30,py+Math.sin(a)*30,30,13,a,i%2?'#3f7a3a':'#2f6a2e')}gd(px,py,16,'#4f8a46')}
function vitrine(q,label2){gr(q.x+10,q.y+12,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,GOLD);gr(q.x+5,q.y+5,q.w-10,q.h-10,'#141418');
 gr(q.x+14,q.y+14,q.w-28,q.h-28,'rgba(160,200,215,.25)');gl([[q.x+20,q.y+q.h-20],[q.x+q.w*.55,q.y+20]],'rgba(255,255,255,.25)',4);if(label2)gt(label2,q.x+q.w/2,q.y+q.h-14,13,GOLD,'center',q.w-20)}
function premLights(m,t){for(let a=300;a<m.w;a+=500)for(let b=260;b<m.h-100;b+=420){const g=G.createRadialGradient(a,b,0,a,b,230);g.addColorStop(0,'rgba(255,226,160,.16)');g.addColorStop(1,'rgba(255,226,160,0)');G.fillStyle=g;G.fillRect(a-230,b-230,460,460)}   // warm downlights
}
function premChandelier(m,t){   // hung over the middle of the room: drawn over you, as you walk under it
 {const cx=m.w/2,cy=(m.counter.y+m.counter.h+m.h)/2-40;G.globalAlpha=.85;
  const g=G.createRadialGradient(cx,cy,0,cx,cy,320);g.addColorStop(0,'rgba(255,236,190,.22)');g.addColorStop(1,'rgba(255,236,190,0)');G.fillStyle=g;G.fillRect(cx-320,cy-320,640,640);
  G.strokeStyle=GOLD;G.lineWidth=6;G.beginPath();G.arc(cx,cy,70,0,7);G.stroke();G.beginPath();G.arc(cx,cy,40,0,7);G.stroke();
  for(let i=0;i<12;i++){const a=i/12*6.28+t*.1;gd(cx+Math.cos(a)*70,cy+Math.sin(a)*70,7,i%2?'#fff8e0':'#e8f4ff');gd(cx+Math.cos(a+.26)*40,cy+Math.sin(a+.26)*40,5,'#fff2c8')}gd(cx,cy,14,'#fff6d8');G.globalAlpha=1}}
function storeBack(m){const wl=m.wall,c=m.counter,p=m.prem;
 if(m.word==='FOOD COURT'){
  if(p){gr(200,wl,m.w-400,190,'#2a1f1a');for(let k=0;k<6;k++)for(let j=0;j<3;j++)gd(260+k*36,wl+40+j*44,12,j%2?'#5a1020':'#2a4a20');for(let k=0;k<6;k++)for(let j=0;j<3;j++)gd(m.w-440+k*36,wl+40+j*44,12,j%2?'#5a1020':'#c9b060');   // wine racks
   gr(m.w/2-330,wl+30,660,90,'#111');gr(m.w/2-330,wl+30,660,4,GOLD);gr(m.w/2-330,wl+116,660,4,GOLD);gt('THE APPA FOOD HALL',m.w/2,wl+92,40,GOLD)}
  else for(let i=0;i<3;i++){const w=c.w/3,x0=c.x+i*w;gr(x0+10,wl,w-20,190,['#d35400','#27ae60','#6d4c41'][i]);gr(x0+30,wl+110,w-60,64,'rgba(255,255,255,.85)');
   gt(['PIZZA','THALI','COFFEE'][i],x0+w/2,wl+70,40,'#fff8e8');for(let k=0;k<3;k++)gr(x0+50,wl+124+k*18,w-140-k*40,6,'rgba(0,0,0,.35)')}}   // three counters, three menus
 else if(m.word==='PHARMACY'){gr(c.x-80,wl,c.w+160,190,p?'#1a1c22':'#f4f4f0');
  for(let a=c.x-60;a<c.x+c.w+60;a+=56)for(let b=wl+16;b<wl+176;b+=40){gr(a,b,48,32,p?'rgba(200,230,240,.18)':'#e2e4de');gr(a+18,b+14,12,4,p?GOLD:'#9aa0a6')}   // drawers
  const gx=m.w/2;gr(gx-18,wl+30,36,110,'#1fa64a');gr(gx-55,wl+67,110,36,'#1fa64a');if(p)gt('WELLNESS',gx,wl+176,18,GOLD)}   // the green cross
 else if(m.word==='SPORTS'){gr(90,wl,900,190,'#1b1d22');
  for(let j=0;j<3;j++){gr(100,wl+56+j*52,880,6,'#3a3d44');for(let k=0;k<11;k++){const sx=130+k*80,sy=wl+38+j*52,col=['#e8e8e8','#c0392b','#1d5fa8','#f1c40f','#2e7d32','#111'][(k+j*2)%6];
   ge(sx+18,sy+6,24,11,0,col);gr(sx-6,sy+12,48,5,'#f4f4f4')}}   // the shoe wall
  for(let k=0;k<5;k++){const a=180+k*190,g=G.createRadialGradient(a,wl+60,0,a,wl+60,140);g.addColorStop(0,'rgba(255,250,230,.25)');g.addColorStop(1,'rgba(255,250,230,0)');G.fillStyle=g;G.fillRect(a-140,wl-80,280,280)}   // spotlights on it
  gr(c.x-20,wl,c.w+40,150,'#111');gt(shopTown(inShop)==='lux'?'SPRINT ELITE':'SPORTS STORE',c.x+c.w/2,wl+90,40,shopTown(inShop)==='lux'?GOLD:'#f4f4f4');gr(c.x+20,wl+108,c.w-40,6,shopTown(inShop)==='lux'?GOLD:'#e74c3c')}
 else if(m.word==='CLINIC'){gr(c.x-60,wl,c.w+120,190,'#e8f0f0');gr(c.x+c.w/2-18,wl+24,36,100,'#c0392b');gr(c.x+c.w/2-50,wl+56,100,36,'#c0392b');
  gt('RECEPTION · स्वागत कक्ष',c.x+c.w/2,wl+164,22,'#2a5a6a')}
 else if(m.word==='MOBILE'){gr(c.x-140,wl,c.w+280,190,'#3a3f48');   // posters, and shelves of phone boxes
  [['NEW SAI MOBILE','#ffe14d','#2a1a10'],['EMI ₹0 DOWN','#c0392b','#fff'],['RECHARGE HERE','#1d5fa8','#fff'],['REPAIR · 1 HOUR','#2e7d32','#fff']].forEach(([t2,bg,fg],i)=>{const x0=c.x-120+i*(c.w+240)/4;gr(x0+8,wl+14,(c.w+240)/4-16,70,bg);gt(t2,x0+(c.w+240)/8,wl+60,24,fg,'center',(c.w+240)/4-30)});
  for(let k=0;k<16;k++){const bx=c.x-110+k*((c.w+220)/16);gr(bx,wl+104,(c.w+220)/16-10,70,['#f4f4f4','#1a1a1a','#d4d8db','#2f6fa8'][k%4]);gr(bx+8,wl+116,(c.w+220)/16-26,40,k%4===1?'#3a3a3a':'#c8ccd0')}}
 else if(m.word==='MEDICAL'){gr(c.x-60,wl,c.w+120,190,'#f4f4f0');for(let a=c.x-40;a<c.x+c.w+40;a+=50)for(let b=wl+16;b<wl+176;b+=34){gr(a,b,42,26,['#e74c3c','#3498db','#f4f4f4','#f1c40f','#2ecc71'][(a/50+b/34|0)%5])}   // strips and boxes, floor to ceiling
  gr(c.x+c.w/2-110,wl+64,220,60,'#1fa64a');gt(inShop.name||'MEDICAL',c.x+c.w/2,wl+104,26,'#fff','center',210)}
 else if(m.word==='SWEETS'){gr(c.x,wl,c.w,c.y-wl-14,'#6a3a1a');gd(c.x+160,wl+110,80,'#2a2420');gd(c.x+160,wl+110,64,'#c8902a');   // the kadhai, frying jalebis
  for(let i=0;i<14;i++){const a=i/14*6.28;G.strokeStyle='#f29a1a';G.lineWidth=5;G.beginPath();G.arc(c.x+160+Math.cos(a)*36,wl+110+Math.sin(a)*36,10,0,6);G.stroke()}
  gr(c.x+320,wl+20,c.w-360,70,'#ffe14d');gt((inShop.name||'SWEETS')+' · SINCE 1978',c.x+320+(c.w-360)/2,wl+66,30,'#7a1a10','center',c.w-380);
  for(let k=0;k<10;k++)gr(c.x+330+k*((c.w-380)/10),wl+110,(c.w-380)/10-12,60,['#f4e9c8','#c0392b','#f1c40f','#e8a33a','#8a4a2a'][k%5])}   // boxes of mithai
 else if(m.word==='XEROX'){gr(c.x-120,wl,c.w+240,190,'#4a5058');gr(c.x-100,wl+20,c.w+200,70,'#ffe14d');gt('XEROX · PRINT · LAMINATION · PHOTO',c.x+c.w/2,wl+66,24,'#2a1a10','center',c.w+180);
  for(let k=0;k<8;k++)gr(c.x-90+k*((c.w+180)/8),wl+110,(c.w+180)/8-14,60,k%2?'#f4f4f4':'#d8e4f0')}   // reams on the shelf
 else if(m.word==='FISH'){gr(c.x-140,wl,c.w+280,c.y-wl-14,'#3f6a74');for(let k=0;k<3;k++){gr(c.x-120+k*240,wl+20,200,120,'#e8f0f2');gr(c.x-110+k*240,wl+30,180,100,'#c8dce2')}   // ice boxes along the back
  gr(c.x+c.w-260,wl+10,300,170,'#1d3a2a');gt("TODAY'S CATCH",c.x+c.w-110,wl+42,22,'#f4e9c8');['POMFRET ₹600/kg','SURMAI ₹550/kg','BOMBIL ₹200/kg','PRAWNS ₹450/kg'].forEach((l2,i)=>gt(l2,c.x+c.w-110,wl+74+i*26,17,'#e8dcc0'));
  for(let k=0;k<3;k++){gl([[c.x+60+k*90,wl],[c.x+60+k*90,wl+150]],'#5a5a5a',4);gd(c.x+60+k*90,wl+160,22,'#c0c4c8')}}   // the hanging scales
 else if(m.word==='KIRANA'){gr(c.x-140,wl,c.w+280,c.y-wl-14,'#7a5a3a');for(let j=0;j<4;j++){gr(c.x-140,wl+44+j*48,c.w+280,6,'#5a3a1a');
   for(let k=0;k<20;k++)gr(c.x-130+k*((c.w+260)/20),wl+10+j*48,(c.w+260)/20-6,34,['#e74c3c','#f1c40f','#3498db','#f4f4f4','#2ecc71','#e8a33a'][(k*3+j)%6])}}   // packets, tins, soap
 else if(m.word==='SALON'){for(const q of m.props)if(q.kind==='barber'){gr(q.cx-90,wl,180,150,'#d8e4ea');gr(q.cx-80,wl+10,160,130,'#a8c8d8');gl([[q.cx-60,wl+120],[q.cx+20,wl+20]],'rgba(255,255,255,.5)',5);   // a mirror at each chair
   gr(q.cx-90,wl+150,180,20,'#f4f4f4');for(let i=0;i<4;i++)gr(q.cx-70+i*40,wl+152,14,16,['#3498db','#e74c3c','#2ecc71','#f1c40f'][i])}   // bottles on the ledge
  gr(m.w-360,wl+20,300,80,'#1a1a1e');gt(inShop.name||'SALON',m.w-210,wl+72,26,'#e8c040','center',280)}
 else if(m.word==='DHABA'){gr(c.x-120,wl,c.w+240,c.y-wl-14,'#7a6a5a');gd(c.x+120,wl+110,74,'#8a5a3a');gd(c.x+120,wl+110,46,'#2a1a10');gd(c.x+120,wl+110,30,'rgba(255,120,30,.7)');   // the tandoor, glowing
  for(const [px,r2] of [[c.x+300,48],[c.x+420,42],[c.x+530,44]]){gd(px,wl+110,r2,'#c4c9cc');gd(px,wl+110,r2-8,['#d9a54a','#7a3a1a','#f4f4f0'][(px/10|0)%3])}   // dal, chole, lassi
  gr(70,wl+10,280,160,'#1a3a6a');gt(inShop.name||'DHABA',210,wl+48,22,'#ffe14d','center',260);['DAL TADKA THALI ₹90','ALOO PARATHA ₹60','LASSI ₹40'].forEach((l2,i)=>gt(l2,210,wl+84+i*28,17,'#f4f4f4'));   // the menu
  gr(m.w-330,wl+20,260,120,'#c0392b');gt('HORN OK',m.w-200,wl+72,30,'#ffe14d');gt('PLEASE',m.w-200,wl+112,24,'#fff')}   // truck art
 else if(m.word==='BAKERY'){gr(c.x-40,wl,c.w+80,c.y-wl-14,'#8a5a3a');gr(c.x+30,wl+20,240,150,'#3a3a3e');gr(c.x+46,wl+40,208,100,'rgba(255,140,40,.55)');   // the oven, glowing
  for(let j=0;j<3;j++)for(let k=0;k<8;k++)ge(c.x+330+k*50,wl+40+j*46,20,12,0,['#c8862a','#e0a850','#a86a2a'][(j+k)%3]);   // loaves on the shelf
  gr(c.x+c.w-210,wl+20,200,70,'#6d4c41');gt(inShop.name||'BAKERY',c.x+c.w-110,wl+64,20,'#ffe9c0','center',190)}
 else if(m.word==='CAFE'){gr(c.x-60,wl,c.w+120,c.y-wl-14,m.prem?'#1a1c22':'#3a2a1e');gr(c.x,wl+20,300,150,'#1e2a22');gt('MENU',c.x+150,wl+54,24,'#f4f4f0');
  ['CAPPUCCINO','COLD COFFEE','SANDWICH','BROWNIE'].forEach((l2,i)=>gt(l2,c.x+150,wl+86+i*22,16,'#d8e0d8'));
  for(let k=0;k<12;k++){gd(c.x+360+k*36,wl+60,12,'#f4f0e8');gd(c.x+360+k*36,wl+120,12,['#c0392b','#2f6fa8','#f4f0e8'][k%3])}   // cups on the shelves
  gt(inShop.name||'CAFE',c.x+c.w-120,wl+180,18,m.prem?GOLD:'#f4e9c8','center',220)}
 else if(m.word==='JUICE'){gr(c.x-60,wl,c.w+120,c.y-wl-14,'#4a6a3a');gr(c.x-40,wl+14,c.w+80,60,'#ff8f00');gt(inShop.name||'JUICE CENTRE',c.x+c.w/2,wl+56,28,'#fff','center',c.w+60);
  for(let k=0;k<14;k++)gd(c.x-10+k*((c.w+20)/14),wl+130,24,['#f2c518','#7fb83a','#ff8f00','#c0392b','#6a8a2a'][k%5])}   // fruit hung on the wall
 else if(m.word==='BOUTIQUE'){gr(200,wl,m.w-400,170,'#e8e0d4');for(let k=0;k<12;k++)for(let j=0;j<3;j++)gr(230+k*((m.w-460)/12),wl+14+j*50,(m.w-460)/12-14,40,['#7a1424','#ece6da','#1d3a5a','#c9a227','#3a5a3a','#d8b8a8'][(k+j*2)%6]);   // folded silks
  gr(m.w/2-200,wl+176,400,6,GOLD);gt(inShop.name||'BOUTIQUE',m.w/2,wl+230,30,GOLD,'center',600)}
 else{   // DARSHINI: the kitchen behind the counter
  gr(c.x-40,wl,c.w+80,c.y-wl-14,'#8a8478');gd(c.x+140,wl+110,78,'#1e1e1e');ge(c.x+140,wl+110,58,26,.3,'#d9a54a');ge(c.x+140,wl+110,40,14,.3,'#c08a30');   // the tawa, with a dosa on it
  for(const [px,py,r2] of [[c.x+330,wl+90,46],[c.x+440,wl+120,40],[c.x+530,wl+80,34]]){gd(px,py,r2,'#c4c9cc');gd(px,py,r2-8,'#9aa0a4')}   // sambar and chutney pots
  gr(70,wl+10,250,160,'#1d3a2a');gt('MENU',195,wl+44,24,'#f4e9c8');['MASALA DOSA ₹50','IDLI VADA ₹40','FILTER COFFEE ₹25'].forEach((l2,i)=>gt(l2,195,wl+82+i*30,18,'#e8dcc0'));
  gt('SELF SERVICE',m.w-200,wl+60,22,'#3a2a1a')}}
function storeCounter(m){const c=m.counter,p=m.prem;gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.3)');
 if(p){gr(c.x,c.y,c.w,c.h,'#15151a');gr(c.x,c.y,c.w,14,'#ece6da');gr(c.x,c.y+14,c.w,4,GOLD)}   // black lacquer, a marble top, a gold edge
 else{const col={'FOOD COURT':'#b0522a',PHARMACY:'#f0f0ea',CLINIC:'#dfe9ea',DARSHINI:'#a9aeb2',MOBILE:'#6a7a8a',MEDICAL:'#f0f0ea',SWEETS:'#6a7a8a',XEROX:'#8a7a6a',KIRANA:'#8a6a4a',SALON:'#3a3a3e',DHABA:'#a9aeb2',BAKERY:'#8a5a3a',CAFE:'#5a3a26',JUICE:'#c8ccd0',BOUTIQUE:'#e8e0d4',FISH:'#b8c0c4'}[m.word];gr(c.x,c.y,c.w,c.h,col);gr(c.x,c.y,c.w,10,m.word==='DARSHINI'?'#d4d8db':'rgba(255,255,255,.4)');
  if(m.word==='PHARMACY'||m.word==='MEDICAL')gr(c.x,c.y+c.h-16,c.w,8,'#1fa64a');if(m.word==='CLINIC')gr(c.x,c.y+c.h-16,c.w,8,'#2a8a9a')}
 const it=m.word;   // what is on it
 if(it==='FOOD COURT'){for(let i=0;i<5;i++){const a=c.x+80+i*(c.w-160)/4;gr(a-36,c.y+22,72,46,p?'#f7f4ee':'#e8b04a');if(p){gd(a,c.y+45,16,'#b04a2a');gd(a+18,c.y+40,6,'#4a8a3a')}else{gd(a-12,c.y+45,12,'#c0392b');gd(a+14,c.y+45,12,'#f1c40f')}}}
 else if(it==='PHARMACY'||it==='SPORTS'){gr(c.x+c.w-120,c.y+20,70,44,'#2a2b2e');gr(c.x+c.w-112,c.y+26,54,22,'#7fd0e0');if(it==='SPORTS')gr(c.x+40,c.y+22,110,46,'#d35400');else for(let i=0;i<5;i++)gr(c.x+40+i*40,c.y+28,28,36,['#e74c3c','#3498db','#f1c40f','#9b59b6','#2ecc71'][i])}
 else if(it==='CLINIC'){gr(c.x+60,c.y+16,90,58,'#2a2b2e');gr(c.x+66,c.y+22,78,40,'#7fb8d0');for(let i=0;i<4;i++)gr(c.x+220+i*44,c.y+20,36,50,'#f4e9c8');gd(c.x+c.w-70,c.y+45,16,'#c0392b')}
 else if(it==='MOBILE'){gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(190,225,235,.55)');for(let i=0;i<10;i++){const a=c.x+40+i*(c.w-80)/10;gr(a,c.y+24,30,50,'#1a1a1a');gr(a+3,c.y+28,24,40,['#5ab0e0','#8a5ae0','#e07a5a','#5ae0a0'][i%4])}   // phones under the glass
  gr(c.x+c.w-110,c.y-6,60,34,'#2a2b2e');gr(c.x+c.w-102,c.y,44,10,'#7fd0e0')}   // the card machine
 else if(it==='MEDICAL'){for(let i=0;i<6;i++)gr(c.x+40+i*44,c.y+28,30,36,['#e74c3c','#3498db','#f1c40f','#f4f4f4','#2ecc71','#9b59b6'][i]);gr(c.x+c.w-120,c.y+22,80,40,'#2a2b2e')}
 else if(it==='SWEETS'){gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(190,225,235,.5)');for(let i=0;i<8;i++){const a=c.x+40+i*(c.w-80)/8;gr(a,c.y+22,(c.w-80)/8-14,c.h-44,'#c8ccd0');   // trays under the glass
   for(let k=0;k<6;k++)gd(a+14+(k%3)*24,c.y+38+(k/3|0)*26,9,['#f29a1a','#7a2a10','#f4e9c8','#e8c060','#f4f4f0','#3a8a3a'][i%6])}}
 else if(it==='XEROX'){gr(c.x+30,c.y+16,90,58,'#2a2b2e');gr(c.x+36,c.y+22,78,40,'#7fb8d0');for(let i=0;i<5;i++)gr(c.x+180+i*8,c.y+20+i*4,120,50,'#f4f4f4');gr(c.x+c.w-140,c.y+20,100,50,'#c0c4c8')}   // a monitor, papers, the laminator
 else if(it==='KIRANA'){gr(c.x+40,c.y+20,70,50,'#c0c4c8');gr(c.x+50,c.y+14,50,8,'#2a2b2e');for(let i=0;i<5;i++)gd(c.x+200+i*60,c.y+45,22,['#e8c060','#c0392b','#f4f4f0','#8a5a2a','#f1c40f'][i])}   // the scale; jars of sweets and namkeen
 else if(it==='FISH'){gr(c.x+10,c.y+10,c.w-20,c.h-20,'#e4eef0');for(let i=0;i<11;i++){const a=c.x+50+i*(c.w-140)/10,y=c.y+50,k=i%4,col=['#c8ccd0','#8a9aa8','#d8b8a0','#e07a5a'][k];   // the catch on crushed ice
   G.save();G.translate(a,y);G.rotate((i%2?.3:-.3));ge(0,0,k===3?16:30,k===3?10:13,0,col);gp([[-28,0],[-44,-12],[-44,12]],col);gd(18,-3,3,'#1a1a1a');G.restore()}
  gr(c.x+c.w-70,c.y+16,60,60,'#8a5a3a');gr(c.x+c.w-60,c.y+26,40,8,'#c0c4c8')}   // the chopping block and the cleaver
 else if(it==='SALON'){gr(c.x+30,c.y+20,70,44,'#2a2b2e');gr(c.x+160,c.y+20,90,46,'#f4f4f4')}
 else if(it==='DHABA'){for(let i=0;i<6;i++){const a=c.x+70+i*(c.w-140)/5;gd(a,c.y+45,26,'#c4c9cc');gd(a,c.y+45,18,['#d9a54a','#e8c060','#f4f4f0'][i%3])}}
 else if(it==='BAKERY'){gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(190,225,235,.5)');for(let i=0;i<8;i++){const a=c.x+40+i*(c.w-80)/8;gr(a,c.y+22,(c.w-80)/8-14,c.h-44,'#e8e4dc');
   for(let k=0;k<4;k++)i%2?gd(a+18+(k%2)*28,c.y+40+(k>>1)*28,11,['#7a3a1a','#f4e0b0'][k%2]):gr(a+8+(k%2)*28,c.y+30+(k>>1)*28,22,18,'#d9a54a')}}   // puffs and cakes under the glass
 else if(it==='CAFE'){gr(c.x+40,c.y+14,120,62,'#2a2b2e');gr(c.x+52,c.y+24,96,20,'#c0c4c8');gd(c.x+80,c.y+60,8,'#7a4a2a');gd(c.x+120,c.y+60,8,'#7a4a2a');   // the espresso machine
  for(let i=0;i<5;i++)gd(c.x+260+i*60,c.y+45,16,'#f4f0e8');gr(c.x+c.w-140,c.y+20,90,46,'#2a2b2e')}
 else if(it==='JUICE'){for(let i=0;i<9;i++)gd(c.x+50+i*70,c.y+45,24,['#f2c518','#7fb83a','#ff8f00'][i%3]);gr(c.x+c.w-120,c.y+14,70,60,'#c0c4c8');gd(c.x+c.w-85,c.y+44,18,'rgba(255,170,40,.8)')}   // the juicer
 else if(it==='BOUTIQUE'){for(let i=0;i<3;i++)gr(c.x+30+i*70,c.y+24,56,40,['#7a1424','#ece6da','#1d3a5a'][i]);gr(c.x+c.w-110,c.y+20,70,44,'#2a2b2e')}
 else if(it==='DARSHINI'){for(let i=0;i<6;i++){const a=c.x+60+i*96;gd(a,c.y+40,22,'#d4d8db');ge(a,c.y+40,16,7,.3,'#d9a54a')}}}
function storeProps(m){const p=m.prem;
 for(const q of m.props){const b=q.box;
  if(q.kind==='square'){for(const [dx,dy] of [[0,-1],[0,1],[-1,0],[1,0]])gr(q.cx+dx*(q.rad+22)-22,q.cy+dy*(q.rad+22)-22,44,44,'#c0392b');gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#e0d6c0');gd(q.cx-20,q.cy,14,'#f4f4f4');gd(q.cx+24,q.cy+10,10,'#a0522d')}
  else if(q.kind==='round'){for(let k=0;k<4;k++){const a=k/4*6.28+.78;gd(q.cx+Math.cos(a)*(q.rad+26),q.cy+Math.sin(a)*(q.rad+26),24,'#5a1020')}gd(q.cx+8,q.cy+10,q.rad,'rgba(0,0,0,.2)');gd(q.cx,q.cy,q.rad,'#f7f4ee');gd(q.cx,q.cy,q.rad-8,'#fffdf8');
   gd(q.cx,q.cy,9,'#ffd27a');gd(q.cx,q.cy,4,'#fff6d8');for(const [dx,dy] of [[-30,-24],[30,24]]){gd(q.cx+dx,q.cy+dy,14,'#e8e4dc');gd(q.cx+dx+16,q.cy+dy-10,5,'rgba(160,200,230,.8)')}}   // a candle, two places laid
  else if(q.kind==='steel'){gd(q.cx+6,q.cy+8,q.rad,'rgba(0,0,0,.25)');gd(q.cx,q.cy,q.rad,'#b8bec4');gd(q.cx-12,q.cy-12,q.rad*.5,'rgba(255,255,255,.25)');gd(q.cx+16,q.cy+6,10,'#9aa0a4');gd(q.cx-14,q.cy+14,10,'#9aa0a4')}   // standing tables, steel tumblers
  else if(q.kind==='shelf'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,p?'#1a1c22':'#e6e6e0');const along=b.w>b.h;
   for(let i=0;i<(along?b.w:b.h)/34;i++){const col=['#e74c3c','#3498db','#f1c40f','#ecf0f1','#2ecc71','#9b59b6'][(i*7+b.x)%6];along?gr(b.x+6+i*34,b.y+12,26,b.h-24,col):gr(b.x+12,b.y+6+i*34,b.w-24,26,col)}
   if(p){G.strokeStyle=GOLD;G.lineWidth=4;G.strokeRect(b.x+2,b.y+2,b.w-4,b.h-4);gr(b.x,b.y,b.w,b.h,'rgba(180,220,235,.12)')}}
  else if(q.kind==='plinth'){gr(b.x+10,b.y+12,b.w,b.h,'rgba(0,0,0,.25)');gr(b.x,b.y,b.w,b.h,GOLD);gr(b.x+6,b.y+6,b.w-12,b.h-12,'#efe9df');
   for(let k=0;k<3;k++){const sx=b.x+50+k*90,sy=b.y+b.h/2;ge(sx+10,sy,30,14,0,['#c0392b','#111','#f4f4f4'][k]);gr(sx-22,sy+8,62,6,'#fff')}}   // the season's shoes, lit
  else if(q.kind==='treadmill'){gr(b.x,b.y,b.w,b.h,'#2a2b2e');gr(b.x+20,b.y+50,b.w-40,b.h-70,'#111');for(let y=b.y+60;y<b.y+b.h-20;y+=24)gr(b.x+22,y,b.w-44,3,'#3a3b3e');gr(b.x+10,b.y+6,b.w-20,30,'#5a5d64');gr(b.x+40,b.y+12,b.w-80,16,'#7fd0e0')}
  else if(q.kind==='mannequin'){gd(q.cx+6,q.cy+8,30,'rgba(0,0,0,.25)');ge(q.cx,q.cy,32,20,0,'#1d5fa8');gd(q.cx-30,q.cy,9,'#e8e0d8');gd(q.cx+30,q.cy,9,'#e8e0d8');gd(q.cx,q.cy,15,'#e8e0d8')}   // in this season's kit
  else if(q.kind==='chairs'){gr(b.x,b.y,b.w,b.h,'#6a7a8a');for(let a=b.x+8;a<b.x+b.w-40;a+=66)gr(a,b.y+6,56,b.h-12,'#2f6fa8')}
  else if(q.kind==='bed'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#c8ccd0');gr(b.x+10,b.y+10,b.w-20,b.h-20,'#f6f6f4');gr(b.x+b.w-80,b.y+24,56,b.h-48,'#ffffff');gr(b.x+20,b.y+20,b.w-110,b.h-40,'#a9d0dc');
   gr(b.x-40,b.y-4,10,b.h+8,'#6fa8c0')}   // a bed behind a curtain
 else if(q.kind==='phonecase'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#6a7a8a');gr(b.x+8,b.y+8,b.w-16,b.h-16,'rgba(190,225,235,.55)');for(let i=0;i<7;i++){gr(b.x+20,b.y+24+i*48,b.w-40,30,'#2a2b2e');gr(b.x+26,b.y+28+i*48,b.w-52,22,['#e8e2d8','#c0392b','#1d5fa8','#111'][i%4])}}   // covers and earphones
  else if(q.kind==='bench'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#7a5a3a');gr(b.x+30,b.y+40,60,100,'#1a1a1a');gr(b.x+36,b.y+46,48,88,'#3a4a5a');gl([[b.x+36,b.y+50],[b.x+80,b.y+120]],'#9ad0e0',2);   // a phone with a cracked screen, opened up
   gd(b.x+120,b.y+180,16,'#c0c4c8');gl([[b.x+120,b.y+180],[b.x+60,b.y+230]],'#e8c040',5);for(let i=0;i<5;i++)gd(b.x+30+i*24,b.y+250,5,['#c0392b','#f1c40f','#2ecc71','#3498db','#ecf0f1'][i])}   // a soldering iron, screws
  else if(q.kind==='stool'){gd(b.x+b.w/2,b.y+b.h/2,24,'#3a3a3e');gd(b.x+b.w/2,b.y+b.h/2,16,'#5a5d64')}
  else if(q.kind==='copier'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#d8d8d0');gr(b.x+10,b.y+10,b.w-20,40,'#3a3a3e');gr(b.x+20,b.y+70,b.w-40,40,'#f4f4f4');gd(b.x+b.w-24,b.y+30,6,'#2ecc71')}
  else if(q.kind==='paper'){for(let i=0;i<4;i++)gr(b.x,b.y+i*44,b.w,40,i%2?'#f4f4f4':'#e8e8e0')}
  else if(q.kind==='fishcrate'){gr(b.x+6,b.y+8,b.w,b.h,'rgba(0,0,0,.25)');gr(b.x,b.y,b.w,b.h,['#1f5fa8','#c0392b','#2e8a6a'][q.n%3]);gr(b.x+8,b.y+8,b.w-16,b.h-16,'#e8f0f2');for(let i=0;i<5;i++){ge(b.x+22+i*16,b.y+b.h/2+(i%2?-8:8),16,7,i%2?.4:-.4,'#a8b4bc')}}   // a crate of fish on ice
 else if(q.kind==='sack'){gd(q.cx+6,q.cy+8,40,'rgba(0,0,0,.25)');gd(q.cx,q.cy,40,'#c8b88a');gd(q.cx,q.cy,28,['#f4f0e0','#d9a54a','#8a5a2a'][q.n]);gt(['RICE','DAL','ATTA'][q.n],q.cx,q.cy+6,14,'#3a2a1a')}   // rice, dal, atta, open at the top
  else if(q.kind==='barber'){gd(q.cx+6,q.cy+8,48,'rgba(0,0,0,.25)');gr(b.x,b.y,b.w,b.h,'#7a1a1a');gr(b.x+12,b.y+12,b.w-24,b.h-30,'#a02a2a');gr(b.x+20,b.y+b.h-10,b.w-40,14,'#c0c4c8')}   // red leather chairs
  else if(q.kind==='charpai'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#6a4528');gr(b.x+10,b.y+10,b.w-20,b.h-20,'#d8c08a');
   for(let a=b.x+16;a<b.x+b.w-10;a+=14)gr(a,b.y+10,3,b.h-20,'rgba(120,90,50,.5)');for(let y=b.y+16;y<b.y+b.h-10;y+=14)gr(b.x+10,y,b.w-20,3,'rgba(120,90,50,.5)');   // the rope weave
   gr(b.x+b.w/2-60,b.y+b.h/2-14,120,28,'#8a6a4a');gd(b.x+b.w/2-30,b.y+b.h/2,10,'#c4c9cc');gd(b.x+b.w/2+30,b.y+b.h/2,10,'#c4c9cc')}   // a plank for the plates
  else if(q.kind==='breadrack'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.2)');gr(b.x,b.y,b.w,b.h,'#7a5a3a');for(let i=0;i<b.h/50-1;i++){gr(b.x+6,b.y+20+i*50,b.w-12,6,'#5a3a1a');for(let k=0;k<3;k++)ge(b.x+24+k*32,b.y+40+i*50,14,10,0,['#c8862a','#e0a850','#a86a2a'][(i+k)%3])}}
  else if(q.kind==='cafe'){for(const a of [0,Math.PI])gd(q.cx+Math.cos(a)*(q.rad+26),q.cy,22,'#3a2a1e');gd(q.cx+6,q.cy+8,q.rad,'rgba(0,0,0,.2)');gd(q.cx,q.cy,q.rad,'#c8a07a');gd(q.cx-14,q.cy-6,10,'#f4f0e8');gd(q.cx+16,q.cy+8,8,'#7a4a2a')}   // two chairs, two cups
  else if(q.kind==='rail'){gr(b.x+8,b.y+10,b.w,b.h,'rgba(0,0,0,.18)');const along=b.w>b.h;gr(b.x+(along?0:b.w/2-4),b.y+(along?b.h/2-4:0),along?b.w:8,along?8:b.h,'#c0c4c8');
   for(let i=0;i<(along?b.w:b.h)/26;i++){const col=['#7a1424','#ece6da','#1d3a5a','#c9a227','#3a5a3a','#d8b8a8'][(i*5+b.x)%6];along?gr(b.x+4+i*26,b.y+6,20,b.h-12,col):gr(b.x+6,b.y+4+i*26,b.w-12,20,col)}}   // clothes on hangers
  else if(q.kind==='cooler'){gr(b.x,b.y,b.w,b.h,'#e8ecee');gd(b.x+b.w/2,b.y+b.h/2,24,'rgba(90,170,230,.8)')}}}
function drawShopInside(t){const m=roomOf(inShop),wl=m.wall,c=m.counter;
 if(m.word==='CARS'){dealerInside(m,t);return}   // the showroom (js/dealer.js)
 if(m.word==='CALLS'){scamInside(m,t);return}   // the call centre floor (js/scam.js)
 gr(-2000,-2000,m.w+4000,m.h+4000,'#100d0b');
 if(m.prem)premFloor(m);else if(BUILDING_WORDS.includes(m.word))storeFloor(m);
 else{const floor={GUNS:'#4a4238',KATTA:'#463c30',ARMS:'#b8b4aa',EXPLOSIVES:'#5a5850'}[m.word];gr(0,0,m.w,m.h,floor);
 if(m.word==='ARMS'){for(let a=0;a<m.w;a+=100)for(let b=0;b<m.h;b+=100)if((a+b)/100%2)gr(a,b,100,100,'rgba(0,0,0,.06)')}   // tiles
 else for(let i=0;i<50;i++)ge(rnd(i+m.w)*m.w,rnd(i+.5)*m.h,20+rnd(i+.3)*40,10+rnd(i+.7)*18,rnd(i)*3,'rgba(15,12,10,.2)')}   // stains on the concrete
 if(m.prem)carpet(m);
 if(BUILDING_WORDS.includes(m.word)){storeBack(m);drawKeeper(m,t);storeCounter(m);storeProps(m)}else{
 if(m.word==='EXPLOSIVES'){G.save();G.beginPath();G.rect(c.x-60,c.y+c.h+30,c.w+120,40);G.clip();for(let k=c.x-100;k<c.x+c.w+100;k+=60)gp([[k,c.y+c.h+70],[k+30,c.y+c.h+70],[k+70,c.y+c.h+30],[k+40,c.y+c.h+30]],'#e8c020');G.restore()}   // hazard stripes: stand back
 // the back wall: what they sell, on show
 if(m.word==='GUNS'||m.word==='KATTA'){gr(c.x-40,wl,c.w+80,140,'#3a2a1a');rack(c.x,wl+20,6,c.w/6,'#2a2b2e','short');rack(c.x+20,wl+60,5,c.w/5,'#4a4d52','short')}
 else if(m.word==='ARMS'){gr(120,wl,m.w-240,170,'#5a4a3a');rack(160,wl+48,14,95,'#2a2b2e','long');gr(m.w/2-220,wl+6,440,34,'#1a2a4a');gt('LICENSED ARMS DEALER · GOVT. OF MAHARASHTRA',m.w/2,wl+29,14,'#e8dcc0','center',420)}
 else{gr(c.x-20,wl,c.w+40,150,'#3a3a36');for(let i=0;i<8;i++){const a=c.x+20+i*(c.w-40)/8;gr(a,wl+20,40,100,['#c0392b','#d98c2b','#2e7d32','#1d5fa8'][i%4]);gr(a,wl+20,40,14,'#1a1a1a')}   // shelves of boxes
  gt('⚠ DANGER · खतरा · EXPLOSIVES',m.w/2,wl+142,20,'#ff6a30')}
 // the counter, and who is behind it
 drawKeeper(m,t);
 gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.3)');
 if(m.word==='ARMS'){gr(c.x,c.y,c.w,c.h,'#6a7a8a');gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(190,225,235,.55)');for(let i=0;i<8;i++)gr(c.x+40+i*(c.w-80)/8,c.y+30,46,14,'#2a2b2e')}   // a glass case of pistols
 else{gr(c.x,c.y,c.w,c.h,m.word==='EXPLOSIVES'?'#4a4a46':'#6a4a2a');gr(c.x,c.y,c.w,8,'rgba(255,255,255,.12)');
  if(m.word==='GUNS'){gr(c.x+30,c.y+18,70,36,'#2a2a2a');gd(c.x+300,c.y+36,12,'#c9955a')}   // a ledger and a glass of chai
  if(m.word==='EXPLOSIVES'){for(let i=0;i<4;i++)gr(c.x+40+i*36,c.y+20,24,40,'#d8a040');gd(c.x+c.w-80,c.y+40,18,'#6a6e74')}}
 // the rest of the room
 for(const q of m.crates||[])m.prem?vitrine(q,m.word==='EXPLOSIVES'?'DANGER':''):crate(q,m.word==='EXPLOSIVES'?'DANGER':m.word==='ARMS'?'':'MACHINE PARTS',m.word==='EXPLOSIVES'?'#8a6a3a':null);
 for(const q of m.cases||[]){gr(q.x,q.y,q.w,q.h,'#5a6a7a');gr(q.x+10,q.y+10,q.w-20,q.h-20,'rgba(190,225,235,.5)');for(let i=0;i<4;i++)gr(q.x+30,q.y+40+i*85,60,16,'#2a2b2e')}
 if(m.cot){const b=m.cot;gr(b.x,b.y,b.w,b.h,'#5a3a22');for(let a=b.x+12;a<b.x+b.w;a+=16)gl([[a,b.y+6],[a,b.y+b.h-6]],'#b89a68',2);gr(b.x+20,b.y+20,70,b.h-40,'#c9bda0')}   // where he naps
 if(m.word==='EXPLOSIVES'){for(const [ex,ey] of [[300,m.h-160],[m.w-300,m.h-160]]){gr(ex-16,ey-40,32,70,'#c0392b');gr(ex-8,ey-52,16,14,'#1a1a1a')}gt('NO SMOKING · धूम्रपान निषेध',m.w/2,m.h-200,26,'#ff6a30')}   // fire extinguishers
 if(m.word==='ARMS'){gd(m.w-260,m.h-260,60,'#e8e4d8');for(const r2 of [45,30,15])G.strokeStyle='#c0392b',G.lineWidth=5,G.beginPath(),G.arc(m.w-260,m.h-260,r2,0,7),G.stroke()}   // a target on the wall
 if(m.word==='GUNS'){   // the key shop out front: a counter, the cutting machine, a pegboard of blanks; the curtain to the back
  const k=m.keys;gr(k.x,k.y,k.w,k.h,'#6a4a2a');gr(k.x+30,k.y+20,90,50,'#3a6a8a');gd(k.x+75,k.y+45,14,'#c0c4c8');
  gr(wl,720,60,360,'#8a6a42');for(let i=0;i<40;i++)gl([[wl+12+(i%3)*16,740+Math.floor(i/3)*26],[wl+18+(i%3)*16,752+Math.floor(i/3)*26]],'#d4b106',4);
  gt('चाबी · DUPLICATE KEYS · ₹50',k.x+k.w/2,k.y-20,18,'#e8dcc0');
  for(let a=700;a<900;a+=20)gr(a,660,14,34,['#8a2a2a','#a83a2a'][a/20%2]);   // the curtain
  for(const [bx,by] of [[400,350],[1200,350],[800,900]])gd(bx,by,180,'rgba(255,220,150,.06)')}   // bare bulbs
 else if(m.word==='KATTA')for(const [bx,by] of [[400,350],[900,500]])gd(bx,by,200,'rgba(255,220,150,.06)');
 }
 if(m.prem){for(const q of m.plants)plant(q.x,q.y);person(m.guard.x,m.guard.y,-Math.PI/2,{shirt:'#15161a',hair:'#111',v:0,ph:0},t,false);gd(m.guard.x+14,m.guard.y-10,5,'#c9a227')}   // a guard in a black suit
 const wc=m.prem?'#22202a':BUILDING_WORDS.includes(m.word)?'#5d6168':'#2a2622';
 for(const q of m.walls)gr(q.x,q.y,q.w,q.h,wc);
 gr(0,0,m.w,wl,wc);gr(0,0,wl,m.h,wc);gr(m.w-wl,0,wl,m.h,wc);gr(0,m.h-wl,m.door.l,wl,wc);gr(m.door.r,m.h-wl,m.w-m.door.r,wl,wc);
 if(m.prem){const g='#c9a227';gr(wl-6,wl-6,m.w-wl*2+12,6,g);gr(wl-6,wl-6,6,m.h-wl*2+12,g);gr(m.w-wl,wl-6,6,m.h-wl*2+12,g);gr(wl-6,m.h-wl,m.door.l-wl+6,6,g);gr(m.door.r,m.h-wl,m.w-wl-m.door.r+6,6,g)}   // gold trim
 gr(m.door.l,m.h-wl,m.door.r-m.door.l,wl,m.prem?'rgba(200,225,235,.85)':BUILDING_WORDS.includes(m.word)?'#a9c4cc':m.word==='ARMS'?'#9ab':'#55595d');   // the way out (glass doors in the proper stores)
 if(m.prem)premLights(m,t)
 if(atCounter()&&!paused){const name=m.keeper==='SHARMA'?'SHARMA JI':nice(m.keeper).toUpperCase();gr(c.x+c.w/2-170,c.y+c.h+30,340,40,'rgba(0,0,0,.78)');gt(`${K('E')}: TALK TO ${name}`,c.x+c.w/2,c.y+c.h+58,20,'#ffe7a8')}}
function shopScene(t){
 const now=performance.now();moveKeeper(paused?0:Math.min(.05,(now-(shopScene.at||now))/1000));shopScene.at=now;
 walk();followShop(false);const wt=(paused||performance.now())/1000;
 base('#100d0b');x.save();x.translate(-camX,-camY);G=x;drawShopInside(wt);x.restore();G=null;
 drawPlayer();
 {const m=roomOf(inShop);if(m.prem){x.save();x.translate(-camX,-camY);G=x;premChandelier(m,wt);x.restore();G=null}}
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw()}cheatsDraw();
 story(t);
 doorShade();scamRaidHud();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
