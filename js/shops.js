// Market stalls you can shop at. Everything has a price in rupees, but there is no money system yet,
// so every purchase is turned down. When money arrives, buy() is the one place that needs to change.
const STOCK={
 'चाय':['CHAI STALL',[['Cutting chai',15],['Masala chai',20],['Parle-G biscuits',10],['Bun maska',30]]],
 'वड़ा पाव':['VADA PAV STALL',[['Vada pav',20],['Samosa pav',25],['Onion bhaji',30],['Fried chillies',5]]],
 'किराना':['KIRANA STORE',[['Rice, 1 kg',60],['Atta, 1 kg',45],['Toor dal, 1 kg',140],['Bottled water, 1 L',20],['Candles',20],['Matchbox',2]]],
 'मोबाइल':['MOBILE SHOP',[['Prepaid recharge',199],['SIM card',100],['Phone charger',250],['Second-hand phone',2500]]],
 'दवाई':['CHEMIST',[['Bandages',40],['Painkillers',30],['ORS packet',25],['First aid kit',350]]],
 'पान':['PAAN STALL',[['Meetha paan',40],['Mukhwas',10],['Supari',10],['Chewing gum',5]]],
 'JUICE':['JUICE CENTRE',[['Sugarcane juice',30],['Lime soda',25],['Mosambi juice',40]]],
 'CHAPPAL':['CHAPPAL STALL',[['Rubber chappals',150],['Kolhapuri chappals',600],['Sports shoes',900]]],
 'फल':['FRUIT CART',[['Bananas, a dozen',60],['Mangoes, 1 kg',200],['Guava',20]]],
 'सब्ज़ी':['VEGETABLE CART',[['Onions, 1 kg',40],['Tomatoes, 1 kg',30],['Potatoes, 1 kg',30]]],
 'BANGLES':['BANGLE STALL',[['Glass bangles',80],['Bindi pack',20]]],
 'STEEL':['STEEL UTENSILS',[['Steel tiffin',350],['Water pot',250]]],
 'TAILOR':['TAILOR',[['Stitch a shirt',300],['Patch a hole',50]]],
 'मछली':['FISH STALL',[['Bombil, 1 kg',300],['Pomfret',600]]],
 'PAPAD':['PAPAD STALL',[['Papad pack',50],['Pickle jar',120]]],
 'LEATHER':['LEATHER GOODS',[['Leather belt',250],['Wallet',300]]]};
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
function shopBox(){const n=STOCK[stallWord(shop.s)][1].length,w=600,h=176+n*58+70;return{a:640-w/2,b:(H-h)/2,w,h}}
const shopRowY=i=>shopBox().b+150+i*58;
function shopKey(k){const n=STOCK[stallWord(shop.s)][1].length;
 if(k==='escape'||k==='p'||k==='q')closeShop();
 else if(k==='arrowup'||k==='w')shop.pick=(shop.pick+n-1)%n;
 else if(k==='arrowdown'||k==='s')shop.pick=(shop.pick+1)%n;
 else if(k==='enter'||k===' '||k==='e')buy()}
function shopTap(px,py){const m=shopBox(),n=STOCK[stallWord(shop.s)][1].length;
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<28);
 if(i!==undefined){shop.pick=i;buy()}else if(px<m.a||px>m.a+m.w||py<m.b||py>m.b+m.h)closeShop()}
function shopHover(px,py){const n=STOCK[stallWord(shop.s)][1].length,m=shopBox();
 const i=[...Array(n).keys()].find(i=>Math.abs(px-640)<m.w/2-GAP&&Math.abs(py-shopRowY(i))<28);if(i!==undefined)shop.pick=i}
function shopScreen(){
 const word=stallWord(shop.s),[name,items]=STOCK[word],m=shopBox();
 rect(0,0,W,H,'rgba(8,5,2,.72)');panel(m.a,m.b,m.w,m.h);
 x.font='bold 40px system-ui,"Noto Sans Devanagari",sans-serif';x.textAlign='center';x.fillStyle='#d8c98f';x.fillText(word,640,m.b+56);
 label(name,640,m.b+92,18,'#f1d58a');
 items.forEach(([item,price],i)=>{const y=shopRowY(i),on=i===shop.pick;rect(m.a+GAP,y-26,m.w-GAP*2,52,on?'#b8903f':'#3a2c18');
  label(item,m.a+GAP*2,y+8,22,on?'#17120d':'#fff4d6','left');label('₹'+price,m.a+m.w-GAP*2,y+8,22,on?'#17120d':'#7ff0ad','right')});
 const age=(performance.now()-shop.saidAt)/1000,foot=m.b+m.h-30;
 if(age<2.6){x.save();x.globalAlpha=cl((2.6-age)/.4);label(shop.said,640,foot-14,19,'#ff6a4a');label(shop.tried,640,foot+12,14,'#e8dcc0');x.restore()}
 else label('ENTER OR TAP: BUY   ·   ESC: LEAVE',640,foot,15,'#e8dcc0')}
function shopPrompt(){                 // "E: SHOP" over the stall you are standing at
 const s=nearShop();if(!s||paused)return;const [name]=STOCK[stallWord(s)],txt='E: SHOP · '+name,px=s.x-camX,py=s.y-camY-80;
 x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');
 x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
const shopTapAt=(px,py)=>{const s=nearShop();return s&&Math.hypot(px-(s.x-camX),py-(s.y-camY))<110?s:null};
