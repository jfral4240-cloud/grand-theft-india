// What the things you buy in the bazaar actually do: the buff, and the hidden catch that comes with it.
// Effects run on game time (they stop while the game is paused) and are never shown in the UI.
// ---------- health, timed effects, footwear ----------
let hp=Number.isFinite(save.hp)?save.hp:100;
const FX=[];                       // {name, left (s), regen, drain, speed, dmg, noSprint, hpPerSec, bad, hidden, onEnd}
let feet=save.feet||null;          // {name, speed, sprint, drain, left (px of walking), broke, after}
let hpShownAt=-1e9;                // the health bar shows for a while after it changes
const later=(s,fn)=>FX.push({name:'',left:s,hidden:1,onEnd:fn});
function addFx(e){const old=FX.find(f=>f.name===e.name);if(old)Object.assign(old,e);else FX.push({...e})}
const fxMul=k=>FX.reduce((m,f)=>m*(f[k]??1),1);
const fxRegen=()=>fxMul('regen');                               // stamina refill speed
const fxDrain=()=>fxMul('drain')*(feet&&feet.drain||1)*cardioMul();   // the treadmill: js/academy.js         // stamina used while sprinting
const fxSpeed=()=>fxMul('speed')*(feet&&feet.speed||1);         // walking speed
const fxSprint=()=>feet&&feet.sprint||1;                         // extra sprint speed
const fxCanSprint=()=>!FX.some(f=>f.noSprint);
function heal(n){hp=Math.min(maxHp(),hp+n);save.hp=Math.round(hp);hpShownAt=performance.now()}
function hurt(n){hp=Math.max(5,hp-n*fxMul('dmg'));save.hp=Math.round(hp);hpShownAt=performance.now()}   // nothing here can kill you outright
function fxTick(dt){
 for(const f of [...FX]){f.left-=dt;if(f.hpPerSec)f.hpPerSec>0?heal(f.hpPerSec*dt):hurt(-f.hpPerSec*dt);
  if(f.left<=0){FX.splice(FX.indexOf(f),1);if(f.onEnd)f.onEnd()}}}
function walked(px){if(!feet)return;feet.left-=px;
 if(feet.left<=0){const was=feet;feet=was.after?{...was.after}:null;save.feet=feet;writeSave();think(was.broke,3200)}}
function wear(shoe){feet={...shoe};save.feet=feet;writeSave()}
const UPSET={name:'UPSET STOMACH',left:12,speed:.85,hpPerSec:-.8,bad:1};
const poison=msg=>()=>{addFx({name:'FOOD POISONING',left:20,speed:.75,noSprint:1,hpPerSec:-1,bad:1});think(msg,3200)};
function dress(col,msg){save.shirt=col;writeSave();think(msg,3000)}   // clothes from the boutiques: the colour of your shirt
// ---------- each item: the buff it promises, and the catch it delivers ----------
const USE={
 'Cutting chai':()=>addFx({name:'CHAI',left:8,regen:2,onEnd:()=>think('That chai wore off fast.')}),          // watered down
 'Masala chai':()=>addFx({name:'MASALA CHAI',left:25,regen:2,onEnd:()=>{addFx({name:'SUGAR CRASH',left:15,speed:.8,bad:1});think('Ugh. Sugar crash.')}}),
 'Bun maska':()=>{heal(10);if(Math.random()<.35)later(6,()=>{addFx(UPSET);think('That bun was stale...')})},
 'Vada pav':()=>{heal(25);if(Math.random()<.3)later(8,poison('That vada pav was fried in old oil...'))},
 'Samosa pav':()=>{heal(12);think("Yesterday's samosa. Barely helped.")},
 'Onion bhaji plate':()=>{heal(50);addFx({name:'TOO GREASY',left:30,noSprint:1,bad:1});think("Too greasy. I can't run like this.")},
 'Bandages':()=>addFx({name:'BANDAGED',left:4,hpPerSec:2.5,onEnd:()=>think('The bandage fell off.')}),
 'ORS packet':()=>{stamina=Math.min(100,stamina+50);winded=false;think('Only half of it worked.')},
 'Painkillers':()=>{if(Math.random()<.5)addFx({name:'PAINKILLERS',left:60,dmg:.5});else later(8,()=>think("These painkillers aren't doing anything."))},
 'First aid kit':()=>{heal(40);think('Half the kit was missing.')},
 'Lime soda':()=>{addFx({name:'LIME SODA',left:30,drain:.9});think('Flat.')},
 'Sugarcane juice':()=>{stamina=100;winded=false;if(Math.random()<.3)later(10,()=>{addFx(UPSET);think('That glass was not clean...')})},
 'Mosambi juice':()=>{stamina=Math.min(100,stamina+30);heal(2);think('Mostly water.')},
 'Rubber chappals':()=>wear({name:'RUBBER CHAPPALS',speed:1.08,left:3000,broke:'The chappal strap snapped!'}),
 'Kolhapuri chappals':()=>wear({name:'KOLHAPURIS',speed:1.15,left:15000,broke:'The fake leather fell apart.'}),
 'Adidaas sports shoes':()=>wear({name:'ADIDAAS',speed:1.05,sprint:1.2,drain:.75,left:8000,broke:'The sole peeled off...',after:{name:'PEELING ADIDAAS',speed:.93,left:1e12}}),
 'Second-hand smartphone':()=>getPhone('smart'),
 '1-month prepaid plan':()=>{save.recharged=true;writeSave();phoneRecharged()},
 'Desi katta':()=>giveGun('katta'),'.32 revolver':()=>giveGun('revolver'),'Sawn-off shotgun':()=>giveGun('sawnoff'),'Machine pistol':()=>giveGun('smg'),
 'Veg thali':()=>heal(55),'Pizza slice':()=>heal(30),'Cold coffee':()=>addFx({name:'COLD COFFEE',left:40,regen:2}),
 'Medical kit':()=>heal(100),'AK-47':()=>giveGun('ak47'),'Med kit':()=>giveMedkit(),'Branded painkillers':()=>addFx({name:'PAINKILLERS',left:90,dmg:.5}),'Energy drink':()=>{stamina=100;winded=false},
 'Running shoes':()=>wear({name:'RUNNING SHOES',speed:1.08,sprint:1.25,drain:.7,left:60000,broke:'The running shoes finally wore out.'}),'Sports sandals':()=>wear({name:'SPORTS SANDALS',speed:1.12,left:40000,broke:'The sandal strap gave way.'}),
 'Body armour':()=>{addFx({name:'BODY ARMOUR',left:300,dmg:.5,onEnd:()=>think('The armour plates are cracked through.')});think('Strapped on the vest.')},
 "Doctor's check-up":()=>{heal(100);for(const f of [...FX])if(f.bad)FX.splice(FX.indexOf(f),1);think('The doctor patched me up.')},'Tetanus shot':()=>{for(const f of [...FX])if(f.bad)FX.splice(FX.indexOf(f),1);think('Ouch. Feeling better already.')},
 'Masala dosa':()=>heal(45),'Idli vada':()=>heal(30),'Filter coffee':()=>addFx({name:'FILTER COFFEE',left:45,regen:2}),
 'Dal tadka thali':()=>heal(50),'Aloo paratha':()=>heal(30),'Lassi':()=>addFx({name:'LASSI',left:40,regen:1.8}),
 'Crepe bandage':()=>addFx({name:'BANDAGED',left:12,hpPerSec:2.5}),'Glucose powder':()=>{stamina=100;winded=false},
 'Antacid':()=>{for(const f of [...FX])if(f.bad&&f.name!=='SUGAR CRASH')FX.splice(FX.indexOf(f),1);think('Stomach settled.')},
 'Hot jalebi':()=>addFx({name:'SUGAR RUSH',left:20,speed:1.08}),'Gulab jamun':()=>heal(15),'Kaju katli box':()=>heal(45),
 'Photocopy':()=>think('One photocopy of nothing. Money well spent.'),'Lamination':()=>think('He laminated my bus ticket. Very professional.'),
 'Passport photos':()=>think('Six tiny photos of me, looking guilty.'),
 'Bombil fry':()=>heal(20),'Surmai thali':()=>{heal(60);addFx({name:'FULL',left:15,speed:.92})},'Dried bombil packet':()=>{stamina=Math.min(100,stamina+35);winded=false;think('It stinks. Even I can smell it.')},
 'Glucose biscuits':()=>heal(8),'Bottle of water':()=>{stamina=Math.min(100,stamina+40);winded=false},'Banana':()=>heal(5),
 'Haircut':()=>think('Fresh cut. Looking sharp.'),'Head massage':()=>addFx({name:'HEAD MASSAGE',left:90,regen:1.6}),'Shave':()=>think('Smooth. Like a film star.'),
 'Veg puff':()=>heal(8),'Bun maska':()=>{heal(8);stamina=Math.min(100,stamina+30);winded=false},'Plum cake':()=>heal(40),
 'Cappuccino':()=>addFx({name:'CAPPUCCINO',left:90,regen:1.8}),'Cold coffee':()=>{stamina=100;winded=false},'Grilled sandwich':()=>heal(35),'Brownie':()=>addFx({name:'SUGAR RUSH',left:20,speed:1.08}),
 'Mosambi juice':()=>{stamina=100;winded=false},'Mango shake':()=>{heal(20);stamina=Math.min(100,stamina+50);winded=false},'Coconut water':()=>addFx({name:'COCONUT WATER',left:40,regen:1.7}),
 'Linen shirt':()=>dress('#ece6da','Crisp white linen. I look like I own a bungalow.'),'Silk kurta':()=>dress('#7a1424','Maroon silk. Very wedding season.'),
 'Designer polo':()=>dress('#1a1a1e','Black polo. Three thousand rupees for a tiny horse.'),'Old green shirt':()=>dress(null,'My old shirt. Comfortable.'),
 'Bamboo lathi':()=>arm('lathi'),'Kitchen knife':()=>arm('knife'),'Iron rod':()=>arm('rod')};
function getPhone(kind){save.phone=kind;writeSave();think('Got a smartphone. Now Bunty can reach me.',3200);phoneArrived()}
// ---------- melee weapons: into the weapon wheel, swing with F, and they break ----------
const MELEE={lathi:{name:'BAMBOO LATHI',len:62,w:5,col:'#c9a35a'},knife:{name:'KITCHEN KNIFE',len:24,w:4,col:'#c9ccd0'},
 rod:{name:'IRON ROD',len:52,w:5,col:'#6a6e74'},rodBent:{name:'BENT IRON ROD',len:48,w:5,col:'#6a6e74',bent:1}};
let swingAt=-1e9;
function arm(id){save.melee=(save.melee||[]).filter(m=>m.id!==id&&!(id==='rod'&&m.id==='rodBent'));save.melee.push({id,uses:0});save.equipped=id;writeSave()}
function dropMelee(id){save.melee=(save.melee||[]).filter(m=>m.id!==id);if(save.equipped===id)save.equipped='fists';writeSave()}
function swing(){
 if(screen!=='game'||paused||call.phase==='talk'||inChapter()||doorFade||performance.now()-swingAt<350)return;
 const id=equipped();if(GUNS[id])return;swingAt=performance.now();
 const m=(save.melee||[]).find(m=>m.id===id);if(!m)return;m.uses++;
 if(id==='lathi'&&m.uses>=4){dropMelee('lathi');think('The lathi cracked in half!')}
 else if(id==='knife'&&Math.random()<.2){dropMelee('knife');think('The blade flew out of the handle!')}
 else if(id==='rod'){dropMelee('rod');arm('rodBent');think('The rod bent on the first swing.')}
 else writeSave()}
function heldMelee(id){              // drawn in the player's hand, facing right, swinging when you press F
 const w=MELEE[id],q=cl((performance.now()-swingAt)/260),ang=q<1?-1.3+2.6*ease(q):-.25;
 x.save();x.translate(22,8);x.rotate(ang);
 if(w.bent)line([[0,0],[w.len*.55,0],[w.len,10]],w.col,w.w);else line([[0,0],[w.len,0]],w.col,w.w);
 if(id==='knife'){rect(-12,-3,12,6,'#5a3a22')}
 x.restore();
 if(q<1){x.save();x.globalAlpha=(1-q)*.5;x.beginPath();x.arc(22,8,w.len,-1.3,-1.3+2.6*ease(q));x.strokeStyle='#fff4d6';x.lineWidth=3;x.stroke();x.restore()}}
for(const [id,w] of Object.entries(MELEE))WEAPONS[id]={name:w.name,icon:(a,b,k)=>{x.save();x.translate(a,b);x.scale(k,k);x.rotate(-.6);
 if(w.bent)line([[-w.len/2,0],[w.len*.05,0],[w.len/2,9]],w.col,w.w+1);else line([[-w.len/2,0],[w.len/2,0]],w.col,w.w+1);
 if(id==='knife')rect(-w.len/2-14,-4,14,8,'#5a3a22');x.restore()}};
// ---------- the health bar under the goal (the only thing shown) ----------
function fxHud(){phoneRingHud();
 if(call.phase==='talk'||inChapter())return;
 let y=GAP+104;
 if(hp<maxHp()||performance.now()-hpShownAt<4000){const w=200*maxHp()/100;   // longer the fitter you are (js/academy.js)rect(GAP,y-14,w+GAP*2+60,28,'rgba(0,0,0,.6)');label('HEALTH',GAP+10,y+5,12,'#e8dcc0','left');
  rect(GAP+70,y-5,w,10,'rgba(255,255,255,.15)');rect(GAP+70,y-5,w*hp/maxHp(),10,hp<35?'#ff5a3c':'#7ff0ad');y+=34}
}   // effects and footwear are never listed on screen: you only feel them
