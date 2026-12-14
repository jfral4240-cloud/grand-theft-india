// ---------- FILMI MOTORS: a car dealership in Filmi Nagar, the middle-class town ----------
// On Metro Road, between the mall's car park and the school. A forecourt of vehicles for sale, a glass
// showroom at the back, and Pappu the salesman by its door: E opens the catalogue. Everything here is
// stock: no modded cars (those you have to steal). The tuk tuk is a three-wheeler built on the bike.
// mainlandBuild() calls dealerBuild() after laying out Filmi Nagar, so the lot is painted with the town.
const DEALER={x:4045,y:-43300,w:3355,h:2200};
DEALER.room={x:DEALER.x+300,y:DEALER.y+DEALER.h-1050,w:DEALER.w-600,h:880};   // the showroom
DEALER.gate={x:DEALER.x+1350,w:750};                                            // the gap in the front wall, onto Metro Road
DEALER.bay={x:DEALER.gate.x+DEALER.gate.w/2,y:DEALER.y+560,ang:-Math.PI/2};       // where your new vehicle waits, nose to the road
DEALER.man={x:DEALER.room.x+DEALER.room.w/2,y:DEALER.room.y-90,ang:-Math.PI/2};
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
 M.blips.push([D.man,'dealer','FILMI MOTORS',1])}
function dealerPaint(){const D=DEALER,R=D.room,g=D.gate,fy=D.y+60;
 gr(D.x,D.y,D.w,D.h,'#cfcac0');for(let a=D.x;a<D.x+D.w;a+=160)gr(a,D.y,3,D.h,'rgba(0,0,0,.06)');for(let b=D.y;b<D.y+D.h;b+=160)gr(D.x,b,D.w,3,'rgba(0,0,0,.06)');   // paved forecourt
 gr(g.x,D.y,g.w,D.h-1100,'#8f8b84');for(let b=D.y+80;b<D.y+D.h-1150;b+=140)gr(g.x+g.w/2-6,b,12,70,'#f2efe6');   // the driveway in
 const b=D.bay;G.save();G.setLineDash([30,20]);G.strokeStyle='#f2c218';G.lineWidth=12;G.strokeRect(b.x-140,b.y-250,280,500);G.restore();gt('DELIVERY',b.x,b.y+310,40,'#f2c218');
 for(const s of DEAL_SHOW.map(dealShowCar)){gr(s.x-s.w/2-30,s.y-s.l/2-30,s.w+60,s.l+60,'#e9e5dc');G.save();G.translate(s.x,s.y);G.rotate(s.ang);vehicleModel(s,s.l,s.w);G.restore();
  gr(s.x-48,s.y+s.l/2+40,96,40,'#ffffff');gt('₹'+DEAL_STOCK[DEAL_SHOW.find(q=>q[2]===s.x)[0]].price/1000+'K',s.x,s.y+s.l/2+70,26,'#c0392b')}   // a price card in front of each
 gr(R.x+30,R.y+30,R.w,R.h,'rgba(0,0,0,.28)');gr(R.x,R.y,R.w,R.h,'#e8ecef');gr(R.x,R.y,R.w,120,'#7fb2c9');for(let a=R.x;a<R.x+R.w;a+=180)gr(a,R.y,8,120,'#d8dee2');   // the showroom: a glass front, a flat white roof
 gr(R.x+40,R.y+180,R.w-80,R.h-240,'#d9dfe3');for(let a=R.x+200;a<R.x+R.w-100;a+=500)gd(a,R.y+R.h/2+40,60,'#c4ccd1');   // skylights
 gr(R.x+R.w/2-700,R.y+R.h/2-60,1400,180,'#c0392b');gt('FILMI MOTORS',R.x+R.w/2,R.y+R.h/2+70,120,'#fff4d6','center',1300);
 gl([[D.x,fy],[g.x,fy]],'#8a8478',40,'round');gl([[g.x+g.w,fy],[D.x+D.w,fy]],'#8a8478',40,'round');
 gl([[D.x,fy],[D.x,D.y+D.h],[D.x+D.w,D.y+D.h],[D.x+D.w,fy]],'#8a8478',40,'round');
 const fl=['#c0392b','#f2c218','#2f6f8f','#2e8a6a'];for(let a=D.x+40,i=0;a<D.x+D.w-40;a+=90,i++){if(a>g.x-30&&a<g.x+g.w+30)continue;gp([[a,fy+20],[a+70,fy+20],[a+35,fy+80]],fl[i%4])}   // bunting along the wall
 for(const a of [g.x,g.x+g.w]){gd(a,fy,34,'#5a564f');gl([[a,fy],[a,fy-1]],'#000',1)}
 for(const sx of [D.x+200,g.x+g.w+200]){const sw=g.x-D.x-400;gr(sx,fy+110,sw,70,'#c0392b');gt('FILMI MOTORS · NEW VEHICLES · EASY EMI',sx+sw/2,fy+158,36,'#fff4d6','center',sw-20)}}   // a banner along the wall either side of the gate
// ---------- Pappu, the salesman ----------
const DEAL_LOOK={shirt:'#f4f4f0',hair:'#17110d',v:0,ph:0};
const nearDealer=()=>area==='dharavi'&&!driving&&Math.hypot(P.x-DEALER.man.x,P.y-DEALER.man.y)<200;
function dealerDraw(t){if(area!=='dharavi')return;const m=DEALER.man;if(Math.abs(m.x-camX-W/2)>W||Math.abs(m.y-camY-H/2)>H)return;
 gd(m.x+8,m.y+10,30,'rgba(0,0,0,.25)');person(m.x,m.y,m.ang,DEAL_LOOK,t,false);gr(m.x-3,m.y-6,6,16,'#c0392b');   // white shirt, red tie
 if(!paused&&!salimCut)gt(nearDealer()?`${K('E')}: BUY A VEHICLE`:'FILMI MOTORS',m.x,m.y-80,nearDealer()?28:22,nearDealer()?'#7ff0ad':'#f2c46d')}
{const d0=devaDraw;devaDraw=function(wt){d0(wt);dealerDraw(wt)}}
// ---------- the catalogue ----------
let deal=null;
function openDealer(){pauseGame();page='dealer';deal={i:0,col:DEAL_STOCK.map(()=>0),said:'',saidAt:-1e9}}
function closeDealer(){deal=null;page='main';resumeGame()}
const dealSay=s=>{deal.said=s;deal.saidAt=performance.now()};
function dealBuy(){const s=DEAL_STOCK[deal.i],b=DEALER.bay;
 if(PARKED.some(c=>here(c)&&Math.hypot(c.x-b.x,c.y-b.y)<300)){dealSay('Sir, first move the vehicle out of the delivery bay.');return}
 if(!freeShop&&(save.money||0)<s.price){dealSay(`The ${s.name.toLowerCase()} is ₹${s.price}. You have ₹${save.money||0}.`);return}
 if(!freeShop){save.money-=s.price;save.txns=save.txns||[];save.txns.push({to:'FILMI MOTORS',amt:s.price,at:Date.now()})}
 const c={k:s.k,l:s.l,w:s.w,col:s.cols[deal.col[deal.i]],hp:100,free:1,empty:1,x:b.x,y:b.y,ang:b.ang,v0:0,zone:'dharavi',bought:1};if(s.tuk)c.tuk=1;
 PARKED.push(c);writeSave();closeDealer();rumble(120,.3,.2);
 think(`Pappu hands me the keys. My own ${s.tuk?'tuk tuk':s.name.toLowerCase()}, waiting in the delivery bay. Keep it in the crew's locker so it stays mine.`,4600)}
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
 label('FILMI MOTORS',DL.x+DL.w/2,DL.y+42,30,'#fff4d6');label('NEW VEHICLES · FILMI NAGAR · NO MODIFICATIONS, NO QUESTIONS',DL.x+DL.w/2,DL.y+64,12,'#ffd9c2');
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
 label('↑↓ CHOOSE · ←→ COLOUR · ENTER BUY · ESC LEAVE',DL.x+DL.w-30,DL.y+DL.h-30,12,'#7a6a4a','right');
 const age=(performance.now()-deal.saidAt)/1000;if(age<2.8){x.save();x.globalAlpha=Math.min(1,(2.8-age)/.4);label(deal.said,DL.x+670,DL.y+470,14,'#c0392b');x.restore()}}
