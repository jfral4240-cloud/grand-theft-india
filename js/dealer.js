// ---------- FILMI MOTORS: a car dealership in Filmi Nagar, the middle-class town ----------
// On Metro Road, between the mall's car park and the school. A forecourt of vehicles for sale and a glass
// showroom at the back: E at its doors takes you inside (the 'shop' area, js/interiors.js), where Pappu the salesman
// sits at his desk among the display cars. E at his desk opens the catalogue. What you buy is driven to the crew's
// car locker behind Salim's yard (js/locker.js). Everything here is stock: no modded cars (those you have to steal).
// The tuk tuk is a three-wheeler built on the bike.
// mainlandBuild() calls dealerBuild() after laying out Filmi Nagar, so the lot is painted with the town.
const DEALER={x:4045,y:-43300,w:3355,h:2200};
DEALER.room={x:DEALER.x+300,y:DEALER.y+DEALER.h-1050,w:DEALER.w-600,h:880};   // the showroom
DEALER.gate={x:DEALER.x+1350,w:750};                                            // the gap in the front wall, onto Metro Road
DEALER.door={x:DEALER.room.x+DEALER.room.w/2,y:DEALER.room.y};                  // the showroom's glass doors, facing the forecourt
const DEAL_STOCK=[   // what is for sale: the ordinary vehicles you see on every road
 {k:'bike',name:'COMMUTER BIKE',l:195,w:70,price:12000,cols:['#c0392b','#1d1d1f','#2f6f8f','#d4b106'],note:'Quick, cheap, slips through traffic.'},
 {k:'bike',tuk:1,name:'TUK TUK',l:195,w:70,price:15000,cols:['#2a9d8f','#e76f51','#e9c46a','#8a3ffc'],note:'A bike with a roof and a back seat. Bright paint.'},
 {k:'auto',name:'AUTO RICKSHAW',l:255,w:130,price:20000,cols:['#f2c218'],note:'The Mumbai classic: green and yellow.'},
 {k:'taxi',name:'KAALI-PEELI TAXI',l:360,w:150,price:35000,cols:['#f2c218'],note:'Black and yellow. Nobody looks twice at a taxi.'},
 {k:'car',name:'FAMILY HATCHBACK',l:390,w:165,price:50000,cols:['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a','#8a1f2b'],note:'Four doors, AC, a fresh number plate.'}];
const DEAL_SHOW=[[0,0,4280],[4,0,4620],[3,0,4960],[1,0,5250],[1,2,6300],[2,0,6620],[4,1,6950],[0,2,7250]];   // the forecourt: stock, colour, x
const dealShowCar=([i,ci,x0])=>{const s=DEAL_STOCK[i];return{k:s.k,tuk:s.tuk,l:s.l,w:s.w,col:s.cols[ci%s.cols.length],hp:100,empty:1,x:x0,y:DEALER.y+650,ang:-Math.PI/2}};
function dealerBuild(M){const D=DEALER,R=D.room,g=D.gate,fy=D.y+60;
 fillRect(R,2);
 for(let i=M.trees.length-1;i>=0;i--){const t=M.trees[i];if(t.x>g.x-300&&t.x<g.x+g.w+300&&t.y>D.y-600&&t.y<D.y+200)M.trees.splice(i,1)}   // no street tree in front of the gate
 for(const [a,b,c,d] of [[D.x,fy,g.x,fy],[g.x+g.w,fy,D.x+D.w,fy],[D.x,fy,D.x,D.y+D.h],[D.x+D.w,fy,D.x+D.w,D.y+D.h],[D.x,D.y+D.h,D.x+D.w,D.y+D.h]])fillCapsule(a,b,c,d,40,2);   // a low wall round the lot
 for(const s of DEAL_SHOW.map(dealShowCar))fillRect({x:s.x-s.w/2-10,y:s.y-s.l/2-10,w:s.w+20,h:s.l+20},2);   // the display vehicles
 add({...grow(D,40),layer:7.7,draw:()=>dealerPaint()});
 const sh={x:D.door.x,y:D.door.y-70,ux:0,uy:1,word:'CARS',name:'FILMI MOTORS',seed:M.shops.length};M.shops.push(sh);D.shop=sh;   // E here: in through the doors
 M.blips.push([sh,'dealer','FILMI MOTORS',1])}
function dealerPaint(){const D=DEALER,R=D.room,g=D.gate,fy=D.y+60;
 gr(D.x,D.y,D.w,D.h,'#cfcac0');for(let a=D.x;a<D.x+D.w;a+=160)gr(a,D.y,3,D.h,'rgba(0,0,0,.06)');for(let b=D.y;b<D.y+D.h;b+=160)gr(D.x,b,D.w,3,'rgba(0,0,0,.06)');   // paved forecourt
 gr(g.x,D.y,g.w,D.h-1100,'#8f8b84');for(let b=D.y+80;b<D.y+D.h-1150;b+=140)gr(g.x+g.w/2-6,b,12,70,'#f2efe6');   // the driveway in
 for(const s of DEAL_SHOW.map(dealShowCar)){gr(s.x-s.w/2-30,s.y-s.l/2-30,s.w+60,s.l+60,'#e9e5dc');G.save();G.translate(s.x,s.y);G.rotate(s.ang);vehicleModel(s,s.l,s.w);G.restore();
  gr(s.x-48,s.y+s.l/2+40,96,40,'#ffffff');gt('₹'+DEAL_STOCK[DEAL_SHOW.find(q=>q[2]===s.x)[0]].price/1000+'K',s.x,s.y+s.l/2+70,26,'#c0392b')}   // a price card in front of each
 gr(R.x+30,R.y+30,R.w,R.h,'rgba(0,0,0,.28)');gr(R.x,R.y,R.w,R.h,'#e8ecef');gr(R.x,R.y,R.w,120,'#7fb2c9');for(let a=R.x;a<R.x+R.w;a+=180)gr(a,R.y,8,120,'#d8dee2');   // the showroom: a glass front, a flat white roof
 gr(R.x+40,R.y+180,R.w-80,R.h-240,'#d9dfe3');for(let a=R.x+200;a<R.x+R.w-100;a+=500)gd(a,R.y+R.h/2+40,60,'#c4ccd1');   // skylights
 {const d=D.door;gr(d.x-170,R.y-20,340,150,'#5d6168');gr(d.x-150,R.y-10,145,130,'#a9d4e4');gr(d.x+5,R.y-10,145,130,'#a9d4e4');gr(d.x-170,R.y-70,340,50,'#c0392b');gt('SHOWROOM',d.x,R.y-34,32,'#fff4d6')}   // the glass doors in
 gr(R.x+R.w/2-700,R.y+R.h/2-60,1400,180,'#c0392b');gt('FILMI MOTORS',R.x+R.w/2,R.y+R.h/2+70,120,'#fff4d6','center',1300);
 gl([[D.x,fy],[g.x,fy]],'#8a8478',40,'round');gl([[g.x+g.w,fy],[D.x+D.w,fy]],'#8a8478',40,'round');
 gl([[D.x,fy],[D.x,D.y+D.h],[D.x+D.w,D.y+D.h],[D.x+D.w,fy]],'#8a8478',40,'round');
 const fl=['#c0392b','#f2c218','#2f6f8f','#2e8a6a'];for(let a=D.x+40,i=0;a<D.x+D.w-40;a+=90,i++){if(a>g.x-30&&a<g.x+g.w+30)continue;gp([[a,fy+20],[a+70,fy+20],[a+35,fy+80]],fl[i%4])}   // bunting along the wall
 for(const a of [g.x,g.x+g.w]){gd(a,fy,34,'#5a564f');gl([[a,fy],[a,fy-1]],'#000',1)}
 for(const sx of [D.x+200,g.x+g.w+200]){const sw=g.x-D.x-400;gr(sx,fy+110,sw,70,'#c0392b');gt('FILMI MOTORS · NEW VEHICLES · EASY EMI',sx+sw/2,fy+158,36,'#fff4d6','center',sw-20)}}   // a banner along the wall either side of the gate
// ---------- inside the showroom ----------
const DEAL_FLOOR=[[4,0,430,560,.3],[3,0,800,1030,-.4],[0,0,380,1150,.9],[2,0,1820,1030,.5],[4,3,2170,560,-.2],[1,3,2230,1150,1.2]];   // [stock, colour, x, y, angle]: on turntables
function dealerRoom(){return{w:2600,h:1500,door:{l:1150,r:1450},counter:{x:1050,y:360,w:500,h:90},home:{x:1300,y:285},keeper:'PAPPU',shirt:'#f4f4f0',walls:[],
  props:DEAL_FLOOR.map(([i,ci,cx,cy,a])=>{const q=DEAL_STOCK[i],rad=q.l/2+40;return{kind:'car',cx,cy,a,rad,car:{k:q.k,tuk:q.tuk,l:q.l,w:q.w,col:q.cols[ci%q.cols.length],hp:100,empty:1},price:q.price,box:{x:cx-rad*.75,y:cy-rad*.75,w:rad*1.5,h:rad*1.5}}})}}
function dealerInside(m,t){const wl=m.wall,c=m.counter;
 gr(-2000,-2000,m.w+4000,m.h+4000,'#100d0b');gr(0,0,m.w,m.h,'#eef0f2');for(let a=0;a<m.w;a+=120)for(let b=0;b<m.h;b+=120)if((a+b)/120%2)gr(a,b,120,120,'rgba(0,0,0,.035)');   // polished tiles
 for(let a=200;a<m.w;a+=400)gd(a,m.h/2,90,'rgba(255,255,255,.35)');   // the lights, reflected in the floor
 gr(wl,wl,m.w-wl*2,130,'#c0392b');gt('FILMI MOTORS',m.w/2,wl+72,60,'#fff4d6');gt('NEW VEHICLES · EASY EMI · DELIVERED TO YOUR GARAGE',m.w/2,wl+112,20,'#ffd9c2');   // the back wall
 for(const [px,txt] of [[260,'TUK TUK ₹15K'],[m.w-260,'HATCHBACK ₹50K']]){gr(px-130,wl+170,260,130,'#1d3a5a');gt(txt,px,wl+245,24,'#f2c218','center',240)}   // posters
 for(const q of m.props){const a=q.a+t*.15;gd(q.cx+10,q.cy+14,q.rad,'rgba(0,0,0,.12)');gd(q.cx,q.cy,q.rad,'#d4d8dc');gd(q.cx,q.cy,q.rad-14,'#e2e6ea');   // a turntable, and the car on it
  G.save();G.translate(q.cx,q.cy);G.rotate(a);vehicleModel(q.car,q.car.l,q.car.w);G.restore();
  gr(q.cx-60,q.cy+q.rad-10,120,44,'#fff');gt('₹'+q.price.toLocaleString('en-IN'),q.cx,q.cy+q.rad+22,24,'#c0392b')}
 drawKeeper(m,t);
 gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.25)');gr(c.x,c.y,c.w,c.h,'#6a4a2a');gr(c.x,c.y,c.w,8,'rgba(255,255,255,.15)');gr(c.x+40,c.y+16,110,60,'#1d1d1f');gr(c.x+48,c.y+22,94,44,'#5aa0d0');   // his desk, the computer
 gr(c.x+c.w-160,c.y+22,120,46,'#f4f0e6');gd(c.x+260,c.y+46,12,'#c9955a');   // brochures, a glass of chai
 for(const cx of [c.x+150,c.x+c.w-150])gd(cx,c.y+c.h+70,34,'#2a2a2e');   // chairs for customers
 for(const [px,py] of [[120,m.h-130],[m.w-120,m.h-130],[1000,m.h-130],[1600,m.h-130]]){gd(px,py,48,'#7a4a2a');gd(px,py,40,'#2e7d32');gd(px-12,py-10,18,'#4caf50')}   // potted plants
 const wc='#5d6168';gr(0,0,m.w,wl,wc);gr(0,0,wl,m.h,wc);gr(m.w-wl,0,wl,m.h,wc);
 gr(0,m.h-wl,m.door.l,wl,'#a9d4e4');gr(m.door.r,m.h-wl,m.w-m.door.r,wl,'#a9d4e4');for(let a=0;a<m.w;a+=200)gr(a,m.h-wl,8,wl,wc);gr(m.door.l,m.h-wl,m.door.r-m.door.l,wl,'rgba(200,230,240,.6)');   // a glass front
 if(atCounter()&&!paused){gr(c.x+c.w/2-170,c.y+c.h+30,340,40,'rgba(0,0,0,.78)');gt(`${K('E')}: TALK TO PAPPU`,c.x+c.w/2,c.y+c.h+58,20,'#ffe7a8')}}
// ---------- the catalogue ----------
let deal=null;
const dealerOpen=()=>!!save.motiTapu||!!(typeof cheats!=='undefined'&&cheats.roam);   // the showroom opens once you have been to Moti Tapu
function openDealer(){pauseGame();page='dealer';deal={i:0,col:DEAL_STOCK.map(()=>0),said:'',saidAt:-1e9}}
function closeDealer(){deal=null;page='main';resumeGame()}
const dealSay=s=>{deal.said=s;deal.saidAt=performance.now()};
function lockerFreeBay(){const L=stored();return LOCKER.bays.find(b=>!L.some(c=>inside(c.x,c.y,b))&&!(save.valet&&inside(save.valet.x,save.valet.y,b)))}
function dealBuy(){const s=DEAL_STOCK[deal.i],b=lockerFreeBay();
 if(!b){dealSay('Sir, your locker is full. Sixteen vehicles! Make some space first.');return}
 if(!freeShop&&(save.money||0)<s.price){dealSay(`The ${s.name.toLowerCase()} is ₹${s.price}. You have ₹${save.money||0}.`);return}
 if(!freeShop){save.money-=s.price;save.txns=save.txns||[];save.txns.push({to:'FILMI MOTORS',amt:s.price,at:Date.now()})}
 const c={k:s.k,l:s.l,w:s.w,col:s.cols[deal.col[deal.i]],hp:100,x:b.x+b.w/2,y:b.y+b.h/2,ang:b.y<LOCKER.h/2?-Math.PI/2:Math.PI/2};if(s.tuk)c.tuk=1;
 stored().push(c);writeSave();closeDealer();rumble(120,.3,.2);const what=s.tuk?'tuk tuk':s.name.toLowerCase();
 if(save.phone)sms('FILMI MOTORS',`Thank you for choosing Filmi Motors! Your new ${what} has been delivered to your garage, bay ${b.n}. Drive safe!`);
 think(`Pappu hands me the keys. My new ${what} is going straight to our locker behind Salim's yard: bay ${b.n}.`,4600)}
const DL={x:200,y:70,w:880,h:600};
function dealerKey(k){const n=DEAL_STOCK.length,s=DEAL_STOCK[deal.i];
 if(['escape','p','q','backspace'].includes(k))closeDealer();
 else if(['arrowup','w'].includes(k))deal.i=(deal.i+n-1)%n;else if(['arrowdown','s'].includes(k))deal.i=(deal.i+1)%n;
 else if(['arrowleft','a'].includes(k))deal.col[deal.i]=(deal.col[deal.i]+s.cols.length-1)%s.cols.length;
 else if(['arrowright','d'].includes(k))deal.col[deal.i]=(deal.col[deal.i]+1)%s.cols.length;
 else if(['enter',' ','e'].includes(k))dealBuy()}
const dealRow=i=>({x:DL.x+30,y:DL.y+110+i*72,w:430,h:62});
const DL_BUY={x:DL.x+500,y:DL.y+500,w:220,h:54},DL_LEAVE={x:DL.x+740,y:DL.y+500,w:110,h:54},DL_COL={y:DL.y+430};
function dealerTap(px,py){const inr=(r)=>px>r.x&&px<r.x+r.w&&py>r.y&&py<r.y+r.h;
 for(let i=0;i<DEAL_STOCK.length;i++)if(inr(dealRow(i))){deal.i=i;return}
 if(inr(DL_BUY)){dealBuy();return}if(inr(DL_LEAVE)){closeDealer();return}
 const s=DEAL_STOCK[deal.i];s.cols.forEach((c,j)=>{const cx=DL.x+520+j*56;if(Math.hypot(px-cx,py-DL_COL.y)<24)deal.col[deal.i]=j});
 if(!inr(DL))closeDealer()}
function dealerScreen(){const s=DEAL_STOCK[deal.i],col=s.cols[deal.col[deal.i]],t=performance.now()/1000;
 rect(0,0,W,H,'rgba(8,5,2,.72)');rect(DL.x,DL.y,DL.w,DL.h,'#f3efe6');rect(DL.x,DL.y,DL.w,76,'#c0392b');
 label('FILMI MOTORS',DL.x+DL.w/2,DL.y+42,30,'#fff4d6');label('NEW VEHICLES · NO MODIFICATIONS · DELIVERED TO YOUR CREW\'S LOCKER',DL.x+DL.w/2,DL.y+64,12,'#ffd9c2');
 DEAL_STOCK.forEach((q,i)=>{const r=dealRow(i),on=i===deal.i;rect(r.x,r.y,r.w,r.h,on?'#2e7d32':'#e4ded2');
  label(q.name,r.x+16,r.y+28,17,on?'#fff':'#2a2420','left');label(q.note,r.x+16,r.y+48,11,on?'#d8f0d8':'#6a6058','left');label('₹'+q.price.toLocaleString('en-IN'),r.x+r.w-14,r.y+36,18,on?'#fff':'#c0392b','right')});
 rect(DL.x+490,DL.y+100,360,300,'#dcd6ca');   // the vehicle on its turntable
 x.save();x.beginPath();x.rect(DL.x+490,DL.y+100,360,300);x.clip();x.translate(DL.x+670,DL.y+250);const sc=s.l>300?.62:.9;x.scale(sc,sc);x.rotate(t*.6);G=x;
 vehicleModel({k:s.k,tuk:s.tuk,l:s.l,w:s.w,col,hp:100,empty:1},s.l,s.w);G=null;x.restore();
 if(s.cols.length>1){label('COLOUR  ◀ ▶',DL.x+500,DL_COL.y-30,12,'#6a6058','left');s.cols.forEach((c,j)=>{const cx=DL.x+520+j*56;disc(cx,DL_COL.y,j===deal.col[deal.i]?24:18,j===deal.col[deal.i]?'#2a2420':'#bbb');disc(cx,DL_COL.y,16,c)})}
 else label('ONE COLOUR ONLY: THE PERMIT SAYS SO',DL.x+670,DL_COL.y,12,'#6a6058');
 rect(DL_BUY.x,DL_BUY.y,DL_BUY.w,DL_BUY.h,'#2e7d32');label(`BUY · ₹${s.price.toLocaleString('en-IN')}`,DL_BUY.x+DL_BUY.w/2,DL_BUY.y+34,18,'#fff4d6');
 rect(DL_LEAVE.x,DL_LEAVE.y,DL_LEAVE.w,DL_LEAVE.h,'#8a7a5a');label('LEAVE',DL_LEAVE.x+DL_LEAVE.w/2,DL_LEAVE.y+34,16,'#fff4d6');
 label(phoneOn()?`PAID FROM BUCKME · YOU HAVE ₹${(save.money||0).toLocaleString('en-IN')}`:`YOU HAVE ₹${(save.money||0).toLocaleString('en-IN')}`,DL.x+30,DL.y+DL.h-30,13,'#5a3a1a','left');
 label(keyOrTap('↑↓ CHOOSE · ←→ COLOUR · ENTER BUY · ESC LEAVE','TAP A VEHICLE AND A COLOUR'),DL.x+DL.w-30,DL.y+DL.h-30,12,'#7a6a4a','right');
 const age=(performance.now()-deal.saidAt)/1000;if(age<2.8){x.save();x.globalAlpha=Math.min(1,(2.8-age)/.4);label(deal.said,DL.x+670,DL.y+470,14,'#c0392b');x.restore()}}
