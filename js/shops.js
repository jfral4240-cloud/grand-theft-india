// Market stalls you can shop at. Everything has a price in rupees, paid from your wallet (save.money).
// Buying applies the item's buff and its hidden catch.
// Only stalls whose goods would make a good buff are shops; the rest are scenery.
// Everything in the bazaar is low quality: each item is [name, price in rupees, what it is supposed to do, the catch].
// The catch is never shown in the shop; the player finds out the hard way.
const STOCK={
 'CARS':['FILMI MOTORS',[]],   // the car dealership: its own catalogue (js/dealer.js)
 'CALLS':['SAFE-NET GLOBAL',[]],   // the scam call centre: a shift on the phones (js/scam.js)
 'चाय':['CHAI STALL',[
  ['Cutting chai',15,'Stamina refills faster for a while','Watered down: wears off quickly'],
  ['Masala chai',20,'Stamina refills faster for longer','Four sugars: you crash and slow down after'],
  ['Bun maska',30,'Heals a little','Stale bun: might upset your stomach']]],
 'वड़ा पाव':['VADA PAV STALL',[
  ['Vada pav',20,'Heals some health','Fried in week-old oil: small chance of food poisoning'],
  ['Samosa pav',25,'Heals some health',"Yesterday's samosa: heals less than it should"],
  ['Onion bhaji plate',40,'Heals a lot of health',"So greasy you can't sprint for a while"]]],
 'दवाई':['CHEMIST',[
  ['Bandages',40,'Heals a wound','Cheap gauze: falls off and stops working early'],
  ['ORS packet',25,'Refills all your stamina','Half the salts are missing: refills only half'],
  ['Painkillers',60,'Take less damage for a while','Expired last year: might do nothing at all'],
  ['First aid kit',350,'Heals you fully','Half the kit is missing: heals a lot less']]],
 'JUICE':['JUICE CENTRE',[
  ['Lime soda',25,'Stamina drains slower for a while','Gone flat: barely works'],
  ['Sugarcane juice',30,'Refills all your stamina','Dirty glass: chance of a stomach upset'],
  ['Mosambi juice',40,'Refills stamina and heals a little','Mostly tap water and sugar']]],
 'CHAPPAL':['CHAPPAL STALL',[
  ['Rubber chappals',150,'Walk a little faster','The strap snaps after a short walk'],
  ['Kolhapuri chappals',600,'Walk faster','Fake leather: falls apart within a day'],
  ['Adidaas sports shoes',900,'Sprint faster and for longer','Knock-off brand: the sole peels off fast']]],
 // Govandi's mobile shop is a proper shop, not the bazaar: no catches.
 'MOBILE':['NEW SAI MOBILE',[
  ['Second-hand smartphone',3500,'Calls and texts: the crew can reach you anywhere',''],
  ['1-month prepaid plan',239,'Needed to turn the phone on: a month of calls and texts','']]],
 // The rest of Govandi's shopping centre: proper little shops like the mobile shop, no catches (insides: js/interiors.js)
 'MEDICAL':['APNA MEDICAL',[
  ['Crepe bandage',80,'Heals a wound over a few seconds',''],
  ['Glucose powder',40,'Refills all your stamina',''],
  ['Antacid',30,'Settles an upset stomach or food poisoning','']]],
 'SWEETS':['GUPTA SWEETS',[
  ['Hot jalebi',30,'Sugar rush: walk faster for a while',''],
  ['Gulab jamun',40,'Heals a little',''],
  ['Kaju katli box',250,'Heals a lot of health','']]],
 'XEROX':['XEROX · PRINT',[
  ['Photocopy',2,'One copy. Of nothing.',''],
  ['Lamination',20,'Laminates... something',''],
  ['Passport photos',60,'Six tiny photos of you','']]],
 'FISH':['KOLI FISH STALL',[
  ['Bombil fry',40,'Heals some health','Caught this morning, fried in coconut oil'],
  ['Surmai thali',180,'Heals a lot of health','Rice, curry, sol kadhi: you are full and slow for a bit'],
  ['Dried bombil packet',30,'Refills some stamina','It stinks. People step away from you']]],
 'KIRANA':['PATEL KIRANA',[
  ['Glucose biscuits',10,'Heals a little',''],
  ['Bottle of water',20,'Refills some stamina',''],
  ['Banana',6,'Heals a tiny bit','']]],
 'SALON':['STYLE HAIR SALON',[
  ['Haircut',150,'Looking sharp',''],
  ['Head massage',200,'Stamina refills faster for a long while',''],
  ['Shave',80,'A clean shave','']]],
 // The corner shops round the towns (js/corners.js): no catches here either
 'BAKERY':['BAKERY',[
  ['Veg puff',20,'Heals a little',''],
  ['Bun maska',30,'Heals a little and refills some stamina',''],
  ['Plum cake',150,'Heals a lot of health','']]],
 'CAFE':['CAFE',[
  ['Cappuccino',180,'Stamina refills faster for a long while',''],
  ['Cold coffee',160,'Refills all your stamina',''],
  ['Grilled sandwich',140,'Heals a lot of health',''],
  ['Brownie',90,'Sugar rush: walk faster for a while','']]],
 'JUICE':['JUICE CENTRE',[
  ['Mosambi juice',50,'Refills all your stamina',''],
  ['Mango shake',90,'Heals some health and refills stamina',''],
  ['Coconut water',60,'Stamina refills faster for a while','']]],
 'BOUTIQUE':['BOUTIQUE',[
  ['Linen shirt',4500,'A crisp white shirt. Wear it out of the shop',''],
  ['Silk kurta',7500,'Deep maroon silk, hand-woven',''],
  ['Designer polo',3200,'Black, with a tiny logo you pay for',''],
  ['Old green shirt',0,'Your own shirt back. They kept it in a bag','']]],
 // Ramu's back room, behind the key-cutting counter at the end of a gully. Slum quality: every gun has a hidden catch.
 'GUNS':["RAMU'S BACK ROOM",[
  ['Desi katta',1800,'Home-made pistol: hits very hard','Slow to reload, not accurate'],
  ['.32 revolver',4500,'Reliable six-shooter: quick shots','Less punch than it looks'],
  ['Sawn-off shotgun',7500,'A spray of pellets: brutal up close','Useless at range'],
  ['Machine pistol',5000,'Fully automatic: hold to fire','Sprays everywhere']]],
 'HARDWARE':['HARDWARE STALL',[
  ['Bamboo lathi',120,'A stick to fight with: hits harder than fists','Cracks after a few hits'],
  ['Kitchen knife',150,'Quick, close-up weapon','The blade is loose in the handle'],
  ['Iron rod',200,'Hits harder than a lathi','Rusty: bends the first time you swing it hard']]],
 // The mainland (js/mainland.js). The malls, the licensed gun shops, the hospitals and the highway dhabas are proper shops:
 // they cost more, and there is no catch. The slums' back-room gun shops are like Ramu's: cheap, and every gun has a catch.
 'FOOD COURT':['FOOD COURT',[
  ['Veg thali',180,'Heals a lot of health',''],
  ['Pizza slice',120,'Heals some health',''],
  ['Cold coffee',90,'Stamina refills faster for a while','']]],
 'PHARMACY':['APOLLO PHARMACY',[
  ['Crepe bandage',120,'Heals you slowly for a while',''],
  ['Branded painkillers',150,'Take less damage for a while',''],
  ['Energy drink',80,'Refills all your stamina','']]],
 'SPORTS':['SPORTS STORE',[
  ['Running shoes',3500,'Sprint faster and for longer: they last',''],
  ['Sports sandals',900,'Walk faster','']]],
 'ARMS':['ARMS & AMMUNITION (LICENSED)',[
  ['.32 revolver',5500,'Reliable six-shooter: quick shots',''],
  ['Body armour',5000,'Take half damage for five minutes',''],
  ['Machine pistol',5000,'Fully automatic: hold to fire','']]],
 // Appa Heights' licensed explosives dealer (quarry and fireworks trade): stackable, 16 of each (js/bombs.js)
 'EXPLOSIVES':['SHARMA EXPLOSIVES',[
  ['Sutli bomb',250,'Diwali cracker: a small pink blast',''],
  ['Pipe bomb',600,'A solid orange bang: enough for a car',''],
  ['Hand grenade',1200,'A wide red blast',''],
  ['Gelatin sticks',2000,'Quarry explosive: a huge green blast',''],
  ['Plastic explosive',3500,'An enormous blue blast: throw it far',''],
  ['Sticky bomb',1500,'Sticks to any car it hits, then a purple blast. Useless on a train','']]],
 'KATTA':["BACK ROOM",[
  ['Desi katta',1200,'Home-made pistol: hits very hard','Slow to reload, not accurate'],
  ['Sawn-off shotgun',6500,'A spray of pellets: brutal up close','Useless at range'],
  ['Machine pistol',5000,'Fully automatic: hold to fire','Sprays everywhere']]],
 'CLINIC':['HOSPITAL',[
  ["Doctor's check-up",500,'Heals you fully and cures anything you caught',''],
  ['Tetanus shot',200,'Cures food poisoning and upset stomachs',''],
  ['Med kit',750,'Goes in your weapon wheel: pick it and use it to heal fully, any time','']]],   // carry up to 5 (js/medkit.js)
 'DARSHINI':['DARSHINI',[
  ['Masala dosa',50,'Heals a lot of health',''],
  ['Idli vada',40,'Heals some health',''],
  ['Filter coffee',25,'Stamina refills faster for a while','']]],
 'DHABA':['DHABA',[
  ['Dal tadka thali',90,'Heals a lot of health',''],
  ['Aloo paratha',60,'Heals some health',''],
  ['Lassi',40,'Stamina refills faster for a while','']]]};
const NO_MONEY=["You can't afford that.","Not enough money? Then stop touching the stock!","Come back when you've got cash, bhai.","Window shopping is free. This isn't."];
const BOUGHT=['Bought it.','Done. No returns.','Here you go.','Paisa vasool.'];
// what a shop has on the shelf right now: Ramu only brings out the machine pistol once Bunty has asked you for one
const LOCKED={'Machine pistol':()=>!save.buntyBriefed,'AK-47':()=>!(typeof akForSale==='function'&&akForSale())};   // the AK only comes out once the crew sends you for it (js/chapter2.js)
const EXTRA={'PARLE ARMS':[['C4',4500,'Plastic explosive with a radio detonator: set it off from the Bomb Broz app on your phone','']],
 'CHOR BAZAAR ARMS':[['AK-47',25000,'From under the counter: fully automatic, hits hard, long range','']]};   // one shop's own stock, on top of its kind's
const itemsOf=s=>[...STOCK[stallWord(s)][1],...(EXTRA[s.name]||[])].filter(([item])=>!(LOCKED[item]&&LOCKED[item]()));
const stallWord=s=>s.word||STALL_WORDS[s.seed%STALL_WORDS.length];
let shop=null,refusals=0,sales=0,freeShop=false;   // freeShop: debug switch, everything costs nothing              // {stall, pick, said, saidAt} while a shop is open
function nearShop(){                   // the closest stall you can shop at, if you are standing at one
 if(area!=='dharavi'||driving||screen!=='game'||call.phase==='talk'||inChapter()||doorFade||auto)return null;
 let best=null,bd=150;
 for(const s of [...STALLS,...GOV.shops,...(GUN_SHOP?[GUN_SHOP]:[]),...(MAIN?MAIN.shops:[])]){if(!STOCK[stallWord(s)])continue;const d=Math.hypot(s.x-P.x,s.y-P.y);if(d<bd){bd=d;best=s}}
 return best}
function openShop(s){if(!s||paused)return;if(stallWord(s)==='CARS'){openDealer();return}if(stallWord(s)==='CALLS'){openScam();return}   // SAFE-NET GLOBAL: a shift on the phones (js/scam.js)
   // FILMI MOTORS has its own catalogue (js/dealer.js)
 dir=Math.atan2(s.y-P.y,s.x-P.x);pauseGame();page='shop';shop={s,pick:0,said:'',saidAt:-1e9}}
function closeShop(){shop=null;page='main';resumeGame()}
const CANT={   // things the shopkeeper will not sell you (before any money changes hands)
 'Desi katta':()=>ownsGun('katta')&&'You already have one.','.32 revolver':()=>ownsGun('revolver')&&'You already have one.',
 'Sawn-off shotgun':()=>ownsGun('sawnoff')&&'You already have one.','Machine pistol':()=>ownsGun('smg')&&'You already have one.',
 'AK-47':()=>ownsGun('ak47')&&'You already have one. One is all I had.','Med kit':()=>(save.medkits||0)>=MEDKIT_MAX&&`You can only carry ${MEDKIT_MAX}. Use one first.`,
 'Second-hand smartphone':()=>save.phone&&'You already have a phone, bhai.',
 '1-month prepaid plan':()=>!save.phone?'Buy a phone first, bhai.':save.recharged&&'Your plan is already active.'};
function buy(){const row=itemsOf(shop.s)[shop.pick];if(!row)return;const [item,price]=row;shop.saidAt=performance.now();
 const full=carryRefusal(item);if(full){shop.ok=0;shop.said=full;shop.tried=`${item} · ₹${price}`;return}   // no room on the weapon wheel (js/weapons.js)
 const no=CANT[item]&&CANT[item]();if(no){shop.ok=0;shop.said=no;shop.tried=`${item} · ₹${price}`;return}
 if(freeShop){USE[item]();shop.ok=1;shop.said='Bought it.';shop.tried=`${item} · ₹${price} (free: debug mode)`;return}
 if(save.money<price){shop.ok=0;shop.said=NO_MONEY[refusals++%NO_MONEY.length];shop.tried=`${item} · ₹${price}`+(phoneOn()?'':` · you have ₹${save.money}`);return}
 save.money-=price;writeSave();USE[item]();shop.ok=1;shop.said=BOUGHT[sales++%BOUGHT.length];shop.tried=`${item} · -₹${price}`+(phoneOn()?'':` · ₹${save.money} left`)}
// ---------- the shop screen ----------
function shopBox(){const n=itemsOf(shop.s).length,w=640,h=176+n*72+70;return{a:640-w/2,b:(H-h)/2,w,h}}
const shopRowY=i=>shopBox().b+156+i*72;
function shopKey(k){const n=itemsOf(shop.s).length;
 if(k==='escape'||k==='p'||k==='q')closeShop();
 else if(k==='arrowup'||k==='w')shop.pick=(shop.pick+n-1)%n;
 else if(k==='arrowdown'||k==='s')shop.pick=(shop.pick+1)%n;
 else if(k==='enter'||k===' '||k==='e')buy()}
function shopTap(px,py){const m=shopBox(),n=itemsOf(shop.s).length;
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<34);
 if(i!==undefined){shop.pick=i;buy()}else if(px<m.a||px>m.a+m.w||py<m.b||py>m.b+m.h)closeShop()}
function shopHover(px,py){const n=itemsOf(shop.s).length,m=shopBox();
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<34);if(i!==undefined)shop.pick=i}
function shopScreen(){
 const word=stallWord(shop.s),name=shop.s.name||STOCK[word][0],items=itemsOf(shop.s),m=shopBox();
 rect(0,0,W,H,'rgba(8,5,2,.72)');panel(m.a,m.b,m.w,m.h);
 x.font='bold 40px system-ui,"Noto Sans Devanagari",sans-serif';x.textAlign='center';x.fillStyle='#d8c98f';x.fillText(word,640,m.b+56);
 label(name,640,m.b+92,18,'#f1d58a');if(!phoneOn())label('₹'+save.money,m.a+m.w-GAP*2,m.b+56,24,'#7ff0ad','right');   // your money (once the phone is on, only the phone shows it)
 items.forEach(([item,price,buff],i)=>{const y=shopRowY(i),on=i===shop.pick;rect(m.a+GAP,y-32,m.w-GAP*2,64,on?'#b8903f':'#3a2c18');
  label(item+shopNote(item),m.a+GAP*2,y-3,22,on?'#17120d':'#fff4d6','left');label('+ '+buff,m.a+GAP*2,y+21,14,on?'#2a3a10':'#a8d8b0','left');
  label('₹'+price,m.a+m.w-GAP*2,y+8,24,price>save.money&&!freeShop?(on?'#7a1a0a':'#ff6a4a'):on?'#17120d':'#7ff0ad','right')});
 const age=(performance.now()-shop.saidAt)/1000,foot=m.b+m.h-30;
 if(age<2.6){x.save();x.globalAlpha=cl((2.6-age)/.4);label(shop.said,640,foot-14,19,shop.ok?'#7ff0ad':'#ff6a4a');label(shop.tried,640,foot+12,14,'#e8dcc0');x.restore()}
 else label(keyOrTap('ENTER OR TAP: BUY   ·   ESC: LEAVE','TAP: BUY   ·   ✕: LEAVE'),640,foot,15,'#e8dcc0')}
function shopPrompt(){                 // "E: SHOP" over the stall you are standing at
 const s=nearShop();if(!s||paused)return;const name=s.name||STOCK[stallWord(s)][0],txt=stallWord(s)==='CARS'&&!dealerOpen()?name+' · OPENING SOON':stallWord(s)==='CALLS'&&scamOpen()&&ngShut()?name+' · '+ngShut()[0]:stallWord(s)==='CALLS'&&!scamOpen()?name+' · LOCKED UNTIL CHAPTER 2':K('E')+(hasInside(s)?': GO IN · ':': SHOP · ')+name,q=V3.onScreen(s.x,s.y,2.1),px=V3.on?Math.max(200,Math.min(W-200,q.behind?640:q.x)):q.x,py=V3.on?Math.max(150,Math.min(H-220,q.behind?300:q.y)):q.y-80;
 x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
const shopTapAt=(px,py)=>{if(area==='shop')return atCounter()?inShop:null;const s=nearShop();if(!s)return null;const q=V3.onScreen(s.x,s.y,1.5);return Math.hypot(px-q.x,py-q.y)<(V3.on?170:110)?s:null};
