// Market stalls you can shop at. Everything has a price in rupees, but there is no money system yet,
// so every purchase is turned down. When money arrives, buy() is the one place that needs to change.
// Only stalls whose goods would make a good buff are shops; the rest are scenery.
// Each item is [name, price in rupees, the buff it will give once there is money to buy it].
const STOCK={
 'चाय':['CHAI STALL',[['Cutting chai',15,'Stamina refills faster for a while'],['Masala chai',20,'Stamina refills faster for longer'],['Bun maska',30,'Heals a little']]],
 'वड़ा पाव':['VADA PAV STALL',[['Vada pav',20,'Heals some health'],['Samosa pav',25,'Heals some health'],['Onion bhaji plate',40,'Heals a lot of health']]],
 'दवाई':['CHEMIST',[['Bandages',40,'Heals a wound'],['ORS packet',25,'Refills all your stamina'],['Painkillers',60,'Take less damage for a while'],['First aid kit',350,'Heals you fully']]],
 'JUICE':['JUICE CENTRE',[['Lime soda',25,'Stamina drains slower for a while'],['Sugarcane juice',30,'Refills all your stamina'],['Mosambi juice',40,'Refills stamina and heals a little']]],
 'CHAPPAL':['CHAPPAL STALL',[['Rubber chappals',150,'Walk a little faster'],['Kolhapuri chappals',600,'Walk faster'],['Sports shoes',900,'Sprint faster and for longer']]],
 'मोबाइल':['MOBILE SHOP',[['Prepaid recharge',199,'The crew can call you anywhere'],['Second-hand phone',2500,'Shows the way through the gullies on your map']]]};
const NO_MONEY=["You've got no money on you.","No money? Then stop touching the stock!","Come back when you've got cash, bhai.","Window shopping is free. This isn't."];
const stallWord=s=>STALL_WORDS[s.seed%STALL_WORDS.length];
let shop=null,refusals=0;              // {stall, pick, said, saidAt} while a shop is open
function nearShop(){                   // the closest stall you can shop at, if you are standing at one
 if(area!=='dharavi'||screen!=='game'||call.phase==='talk'||inChapter()||doorFade||auto)return null;
 let best=null,bd=150;
 for(const s of STALLS){if(!STOCK[stallWord(s)])continue;const d=Math.hypot(s.x-P.x,s.y-P.y);if(d<bd){bd=d;best=s}}
 return best}
function openShop(s){if(!s||paused)return;dir=Math.atan2(s.y-P.y,s.x-P.x);pauseGame();page='shop';shop={s,pick:0,said:'',saidAt:-1e9}}
function closeShop(){shop=null;page='main';resumeGame()}
function buy(){const [item,price]=STOCK[stallWord(shop.s)][1][shop.pick];   // no money system yet: always refused
 shop.said=NO_MONEY[refusals++%NO_MONEY.length];shop.saidAt=performance.now();shop.tried=`${item} · ₹${price}`}
// ---------- the shop screen ----------
function shopBox(){const n=STOCK[stallWord(shop.s)][1].length,w=640,h=176+n*72+70;return{a:640-w/2,b:(H-h)/2,w,h}}
const shopRowY=i=>shopBox().b+156+i*72;
function shopKey(k){const n=STOCK[stallWord(shop.s)][1].length;
 if(k==='escape'||k==='p'||k==='q')closeShop();
 else if(k==='arrowup'||k==='w')shop.pick=(shop.pick+n-1)%n;
 else if(k==='arrowdown'||k==='s')shop.pick=(shop.pick+1)%n;
 else if(k==='enter'||k===' '||k==='e')buy()}
function shopTap(px,py){const m=shopBox(),n=STOCK[stallWord(shop.s)][1].length;
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<34);
 if(i!==undefined){shop.pick=i;buy()}else if(px<m.a||px>m.a+m.w||py<m.b||py>m.b+m.h)closeShop()}
function shopHover(px,py){const n=STOCK[stallWord(shop.s)][1].length,m=shopBox();
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<34);if(i!==undefined)shop.pick=i}
function shopScreen(){
 const word=stallWord(shop.s),[name,items]=STOCK[word],m=shopBox();
 rect(0,0,W,H,'rgba(8,5,2,.72)');panel(m.a,m.b,m.w,m.h);
 x.font='bold 40px system-ui,"Noto Sans Devanagari",sans-serif';x.textAlign='center';x.fillStyle='#d8c98f';x.fillText(word,640,m.b+56);
 label(name,640,m.b+92,18,'#f1d58a');
 items.forEach(([item,price,buff],i)=>{const y=shopRowY(i),on=i===shop.pick;rect(m.a+GAP,y-32,m.w-GAP*2,64,on?'#b8903f':'#3a2c18');
  label(item,m.a+GAP*2,y-3,22,on?'#17120d':'#fff4d6','left');label('+ '+buff,m.a+GAP*2,y+21,14,on?'#3a2408':'#a8d8b0','left');
  label('₹'+price,m.a+m.w-GAP*2,y+8,24,on?'#17120d':'#7ff0ad','right')});
 const age=(performance.now()-shop.saidAt)/1000,foot=m.b+m.h-30;
 if(age<2.6){x.save();x.globalAlpha=cl((2.6-age)/.4);label(shop.said,640,foot-14,19,'#ff6a4a');label(shop.tried,640,foot+12,14,'#e8dcc0');x.restore()}
 else label('ENTER OR TAP: BUY   ·   ESC: LEAVE',640,foot,15,'#e8dcc0')}
function shopPrompt(){                 // "E: SHOP" over the stall you are standing at
 const s=nearShop();if(!s||paused)return;const [name]=STOCK[stallWord(s)],txt='E: SHOP · '+name,px=s.x-camX,py=s.y-camY-80;
 x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
const shopTapAt=(px,py)=>{const s=nearShop();return s&&Math.hypot(px-(s.x-camX),py-(s.y-camY))<110?s:null};
