// Inside Salim's chop shop: its own area, entered through the roller shutter of his compound at the far north of the
// outskirts (js/country.js). You can drive straight in: the vehicle comes with you. Park it on the empty car lift (yellow
// lines) and Salim buys it (E); it stays up on the lift while his boys strip it. Leave through the shutter, on foot or in whatever you are driving.
// ---------- meeting Salim: a short cutscene the first time you come in ----------
// Salim is an old man, Bunty's friend from way back: he shuffles out from behind his desk to look you over and says who he is.
const SALIM_LINES=()=>[
 ['SALIM','Arre, so you are Bunty\'s boy. Come, come. Let me look at you.'],
 ['YOU','Who are you?'],
 ['SALIM','Salim. Everyone calls me Salim Chacha. Forty years I have been taking cars apart, since before you were born.'],
 ['SALIM','Bunty and I go way back. His father and I ran goods off the Sewri docks, before the police got clever. I held that boy when he was this small.'],
 ['YOU','Bunty said you buy cars.'],
 ['SALIM','Anything with wheels. That shutter is my shop. Drive it in and put it on the empty lift, the one with the yellow lines.'],
 ['SALIM','The money goes straight into your BuckMe. No paper, no questions. Dents cost you. Wrecks I don\'t touch.'],
 ['SALIM','And the green shutter next to mine? That is your crew\'s car locker. Bunty paid for it years ago.'],
 ['SALIM','Any car you want to keep, drive it in and leave it in a bay. Nobody touches it.'],
 ['YOU','And if I need one of them across town?'],
 ['SALIM',save.phone?'Scooter Bros. My nephews. I have put their app on your phone.':'Scooter Bros. My nephews. Get a phone and I will put their app on it.'],
 ['SALIM','Pick a car, pay the boys their fee, and one of them drives it to you. Never more than thirty seconds.'],
 ['SALIM','And nobody follows you here. Ever. Samjhe?'],
 ['YOU','Samjha.'],
 driving?['SALIM','Good. Now, sell it to me, or put it in your locker. Your choice.']:['SALIM','Good. Now go. Come back with something on four wheels.']];
let salimCut=null,salimAt=null,salimWalk=null;   // salimCut: {lines,i,at}. salimAt: where he is right now. salimWalk: {to, then}
function startSalimCut(){const g=GARAGE;salimAt={...g.salim};held.clear();salimCut={lines:SALIM_LINES(),i:0,at:performance.now()+1400};
 salimWalk={to:{x:Math.min(g.w-160,P.x+(driving?240:140)),y:P.y-(driving?230:170)},quick:1}}   // he comes out to look you over
function salimNext(){const c=salimCut;if(!c)return;const n=Math.floor((performance.now()-c.at)/1000*38),full=c.lines[c.i][1].length;
 if(n<full){c.at=performance.now()-full/38*1000;return}   // finish typing first
 if(++c.i>=c.lines.length)endSalimCut();else c.at=performance.now()}
function endSalimCut(){if(salimCut&&salimCut.end){const e=salimCut.end;salimCut=null;e();return}   // someone else's cutscene (Ramu: js/interiors.js)
 salimCut=null;save.metSalim=1;writeSave();salimWalk={to:{...GARAGE.salim}};think(driving?'Put it on the empty lift.':'Bring him a car.',2600)}
const GARAGE={w:2600,h:1900,wall:40,door:{l:1100,r:1500},spawn:{x:1300,y:1640},salim:{x:2260,y:230},solids:[],tyres:[],bays:[]};
{const G2=GARAGE;
 G2.bench={x:260,y:40,w:1400,h:120};G2.desk={x:2050,y:300,w:420,h:150};
 for(const cx of [570,970,1370,1770]){const b={x:cx-150,y:420,w:300,h:540};b.posts=[{x:b.x-34,y:b.y+b.h/2-34,w:28,h:68},{x:b.x+b.w+6,y:b.y+b.h/2-34,w:28,h:68}];G2.bays.push(b);G2.solids.push(...b.posts)}   // two-post car lifts, each a parking spot wide
 G2.booth={x:2260,y:620,w:300,h:420};G2.parts={x:1960,y:1180,w:340,h:220};G2.hoist={x:520,y:1450,w:110,h:110};
 G2.tyres=[{x:2380,y:1420,r:80},{x:2380,y:1600,r:80},{x:2220,y:1600,r:80}];
 G2.solids.push(G2.bench,G2.desk,G2.booth,G2.parts,G2.hoist)}
// cars up on the lifts: the outer two are half stripped already; the middle two are where you sell. A car you sell stays
// there: the lift raises it and a mechanic strips it (hood and engine, wheels, doors, glass) until it is a shell, then it is hauled off.
const SELL_BAYS=[2,1],STRIP_MS=45000,HAUL_MS=12000;
const LIFTED=[{c:{k:'taxi',l:360,w:150,col:'#ffc41f',hp:60,ang:-Math.PI/2},bay:0,k:.55,decor:1},{c:{k:'car',l:390,w:165,col:'#7a8a5a',hp:40,ang:-Math.PI/2},bay:3,k:.85,decor:1}];
const bayCar=i=>LIFTED.find(L=>L.bay===i);
const freeBay=()=>SELL_BAYS.find(i=>!bayCar(i));
const bayCentre=b=>({x:b.x+b.w/2,y:b.y+b.h/2});
function liftProgress(L,now){return L.decor?{raise:1,k:L.k}:{raise:cl((now-L.at)/2500),k:cl((now-L.at-2500)/STRIP_MS)}}
function liftTick(now){for(let i=LIFTED.length-1;i>=0;i--){const L=LIFTED[i];if(!L.decor&&now-L.at>2500+STRIP_MS+HAUL_MS)LIFTED.splice(i,1)}}   // stripped and hauled away: the bay is free again
function garageBlocked(a,b,r=R){const g=GARAGE,wl=g.wall;
 if(a<wl+r||a>g.w-wl-r||b<wl+r)return true;
 if(b>g.h-wl-r&&!(a>g.door.l+r&&a<g.door.r-r))return true;   // the back wall, except the shutter
 if(b>g.h+60)return true;
 const rr2=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 return g.solids.some(rr2)||g.tyres.some(t=>Math.hypot(a-t.x,b-t.y)<t.r+r)||LIFTED.some(L=>{const o=bayCentre(g.bays[L.bay]);return rr2({x:o.x-L.c.w/2,y:o.y-L.c.l/2,w:L.c.w,h:L.c.l})})}
function followGarage(snap){const g=GARAGE,s=salimCut&&salimAt,fx=s?(P.x+s.x)/2:P.x,fy=s?(P.y+s.y)/2+130:P.y;   // during the talk, frame you both
 const tx=Math.max(0,Math.min(g.w-W,fx-W/2)),ty=Math.max(0,Math.min(g.h-H,fy-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function garageArrive(){const g=GARAGE;   // just inside the shutter, facing in
 if(driving){driving.x=g.spawn.x;driving.y=g.h-g.wall-driving.l/2-60;driving.ang=-Math.PI/2;driving.v0=0;driving.zone='garage';P.x=driving.x;P.y=driving.y}
 else{P.x=g.spawn.x;P.y=g.spawn.y;dir=-Math.PI/2}
 followGarage(true);if(!save.metSalim)startSalimCut()}
function garageDoorCheck(){const g=GARAGE,reach=driving?driving.l/2-20:R;   // back out through the shutter
 if(P.y>g.h-g.wall-reach-6&&P.x>g.door.l&&P.x<g.door.r)goThrough('dharavi')}
// ---------- Salim buys what you drive in ----------
const onFreeLift=()=>{const i=freeBay();if(i==null||!driving)return false;const b=GARAGE.bays[i],a=Math.abs(Math.cos(driving.ang));return inside(driving.x,driving.y,{x:b.x+40,y:b.y+60,w:b.w-80,h:b.h-120})&&a<.45};   // in the bay, more or less straight
const nearSmuggler=()=>area==='garage'&&!!driving&&onFreeLift();
// Salim's old bike always waits outside his compound for the ride back to town. It is his: he will not buy it.
const JUNK_SPOT={x:37700,y:-7660};
function junkerTick(){if(area!=='dharavi'||!COUNTRY)return;const s=JUNK_SPOT;
 if((driving&&driving.junker)||PARKED.some(q=>q.junker&&(q.zone||'dharavi')==='dharavi'&&Math.hypot(q.x-s.x,q.y-s.y)<300))return;   // it is there, or you are on it
 if(V3.on?Math.hypot(s.x-P.x,s.y-P.y)<4000||V3.inView(s.x,s.y):Math.hypot(s.x-camX-W/2,s.y-camY-H/2)<1400)return;   // only ever appears out of sight
 for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].junker)PARKED.splice(i,1);   // the old one, wherever you left it, goes back to Salim
 PARKED.push({k:'bike',l:195,w:70,col:'#5a5a5a',hp:55,free:1,empty:1,x:s.x,y:s.y,ang:Math.PI/2,v0:0,zone:'dharavi',junker:1})}
function sellRide(){const c=driving;if(bigRide(c)){think('Salim: "Trucks and buses I do not touch."',2600);return}if(c.junker){think('Salim: "That is MY bike, beta. Bring me someone else\'s."',2800);return}if(c.wrecked){think('Salim: "I don\'t buy scrap."',2400);return}
 const price=sellPrice(c),g=GARAGE,bi=freeBay(),b=g.bays[bi],o=bayCentre(b);driving=null;save.money=(save.money||0)+price;save.txns=save.txns||[];save.txns.push({from:'SALIM',amt:price,at:Date.now()});
 Object.assign(c,{x:o.x,y:o.y,ang:c.ang>0?Math.PI/2:-Math.PI/2,v0:0,empty:1,braking:0});LIFTED.push({c,bay:bi,at:performance.now()});   // it stays: up on the lift
 const spot=freeSpot(b.x+b.w+90,b.y+b.h-40,(a,q)=>garageBlocked(a,q));P.x=spot.x;P.y=spot.y;dir=Math.PI;writeSave();rumble(150,.3,.3);
 think(c.mod?`Salim: "Arre wah! Someone spent lakhs on this." ₹${price} into my BuckMe!`:`Salim's boys get to work on it. ₹${price} into my BuckMe.`,3600);
 setTimeout(()=>{if(save.phone)sms('SALIM',`₹${price} sent. Bring me more. No questions. There is an old bike outside if you need a ride back.`)},2500);}
function drawLift(b,L,t,now){const o=bayCentre(b);   // the bay: painted lines, two posts, arms; and whatever is up on it
 G.strokeStyle='rgba(230,226,210,.55)';G.lineWidth=8;G.strokeRect(b.x,b.y,b.w,b.h);
 for(const p of b.posts){gr(p.x+6,p.y+6,p.w,p.h,'rgba(0,0,0,.35)');gr(p.x,p.y,p.w,p.h,'#c43a2a');gr(p.x+4,p.y+4,p.w-8,10,'#e8e2d8')}
 if(!L){gl([[b.posts[0].x+28,o.y],[o.x-60,o.y-90]],'#8a8f94',10,'round');gl([[b.posts[0].x+28,o.y],[o.x-60,o.y+90]],'#8a8f94',10,'round');   // arms folded down, waiting
  gl([[b.posts[1].x,o.y],[o.x+60,o.y-90]],'#8a8f94',10,'round');gl([[b.posts[1].x,o.y],[o.x+60,o.y+90]],'#8a8f94',10,'round');return}
 const {raise,k}=liftProgress(L,now),c=L.c,lift=8+raise*22;
 ge(o.x+lift,o.y+lift,c.w/2+10,c.l/2+10,0,'rgba(0,0,0,.35)');   // the higher it goes, the further its shadow falls
 for(const s of [-1,1])for(const e of [-1,1])gl([[s<0?b.posts[0].x+28:b.posts[1].x,o.y],[o.x+s*c.w*.3,o.y+e*c.l*.28]],'#8a8f94',10,'round');
 G.save();G.translate(o.x,o.y);G.rotate(c.ang);G.scale(1+raise*.05,1+raise*.05);const l=c.l,w=c.w;
 if(k<.9){G.beginPath();G.roundRect(-l/2,-w/2,l,w,c.k==='taxi'?26:30);G.fillStyle=c.k==='taxi'?'#17161f':c.col;G.fill();if(c.k==='taxi')gr(-l/2+60,-w/2+12,l-130,w-24,'#ffc41f');
  gr(-l/2+70,-w/2+14,l-150,w-28,'rgba(0,0,0,.22)');if(k<.7)gr(l/2-90,-w/2+16,36,w-32,'#8fe0e8')}
 else{gr(-l/2,-w/2,l,w,'#6a5a4a');for(let i=0;i<8;i++)ge(-l/2+rnd(i+l)*l,-w/2+rnd(i+w)*w,26,14,0,'rgba(140,70,30,.6)')}   // just a rusty shell now
 if(k>.12){gr(l/2-110,-w/2+12,95,w-24,'#1c1a18');if(k<.35)gr(l/2-95,-w/2+30,60,w-60,'#5a5d62')}   // hood off; engine out
 if(k>.3)for(const s of [-1,1])for(const e of [-1,1])gr(s*l*.3-22,e*(w/2)-(e>0?18:0),44,18,'#0e0d0c');   // wheels off: bare hubs
 if(k>.5)for(const e of [-1,1])gr(-l*.22,e>0?w/2-14:-w/2,l*.44,14,'#141210');   // doors off
 if(k>.7)gr(l/2-90,-w/2+16,36,w-32,'#1c1a18');   // glass out
 G.restore();
 if(k>.3)for(let i=0;i<4;i++){const tx=b.x+40+(i%2)*62,ty=b.y+b.h+48+Math.floor(i/2)*62;gd(tx,ty,30,'#1a1a1a');gd(tx,ty,13,'#3a3a3a')}   // its wheels, stacked in front of the bay
 if(!L.decor&&k<1||L.decor){const mx=o.x+40+30*Math.sin(t*.6+L.bay),my=b.y+b.h+70;   // a mechanic at work, at the front of the bay
  person(mx,my,-Math.PI/2,{shirt:['#3a4a5a','#4a3a2a','#2f4a3a','#5a3a3a'][L.bay],hair:'#17110d',v:0,ph:0},t,false);
  if(Math.sin(t*9+L.bay*2)>.2)for(let i=0;i<6;i++){const a=rnd(Math.floor(t*12)+i)*6.28,r=8+rnd(Math.floor(t*12)+i+.5)*28;gd(mx+Math.cos(a)*r,b.y+b.h-c.l*.0-30+Math.sin(a)*r,3,'#ffd23a')}}}   // sparks
// ---------- drawing ----------
function drawGarageInside(t){const g=GARAGE,wl=g.wall;
 gr(-2000,-2000,g.w+4000,g.h+4000,'#141210');
 gr(0,0,g.w,g.h,'#4a4741');for(let i=0;i<60;i++)ge(rnd(i)*g.w,rnd(i+.5)*g.h,20+rnd(i+.3)*45,10+rnd(i+.7)*20,rnd(i)*3,i%4?'rgba(15,12,10,.22)':'rgba(70,60,40,.2)');   // oil-stained concrete
 for(let x=0;x<g.w;x+=200)gr(x,0,3,g.h,'rgba(0,0,0,.15)');for(let y=0;y<g.h;y+=200)gr(0,y,g.w,3,'rgba(0,0,0,.15)');
 const now=performance.now(),fb=freeBay();liftTick(now);
 if(fb!=null){const d=g.bays[fb];G.save();G.beginPath();G.rect(d.x,d.y,d.w,d.h);G.clip();for(let k=-d.h;k<d.w;k+=50)gl([[d.x+k,d.y+d.h],[d.x+k+d.h,d.y]],'rgba(232,184,32,.22)',14);G.restore();   // the empty lift you park on
  G.strokeStyle='#e8b820';G.lineWidth=12;G.strokeRect(d.x,d.y,d.w,d.h)}
 g.bays.forEach((b,i)=>drawLift(b,bayCar(i),t,now));
 const b=g.bench;gr(b.x,b.y,b.w,b.h,'#6a5038');for(let i=0;i<10;i++)gr(b.x+40+i*135,b.y+30,70,30,['#8a8f94','#c0392b','#3a3a3a'][i%3]);   // workbench and tools
 for(let i=0;i<9;i++){const px=520+i*130;gr(px,b.y+b.h+20,110,36,'#f2f2e6');gt('MH '+(10+i*7)+' '+['AB','KX','JT','PQ','ZR','CL','DM','RS','TW'][i]+' '+(1000+i*977)%9000,px+55,b.y+b.h+46,14,'#222','center',100)}   // a wall of swapped number plates
 const k=g.desk;gr(k.x,k.y,k.w,k.h,'#5a3f28');for(let i=0;i<6;i++)gr(k.x+30+i*60,k.y+40,44,22,'#7aa86a');gr(k.x+300,k.y+30,90,60,'#2a2a2a');   // cash bundles, a ledger
 drawSalim(t);   // Salim
 const bo=g.booth;gr(bo.x,bo.y,bo.w,bo.h,'rgba(200,220,230,.35)');G.strokeStyle='#9ab';G.lineWidth=6;G.strokeRect(bo.x,bo.y,bo.w,bo.h);gd(bo.x+bo.w/2,bo.y+bo.h/2,90,'rgba(190,60,60,.35)');   // spray booth
 const pa=g.parts;for(let i=0;i<10;i++)gd(pa.x+rnd(i+1)*pa.w,pa.y+rnd(i+2)*pa.h,40,['#5a5d62','#3a3a3a','#7a3a2a'][i%3]);
 for(const ty of g.tyres){gd(ty.x,ty.y,ty.r,'#1a1a1a');gd(ty.x,ty.y,ty.r*.45,'#3a3a3a')}
 const ho=g.hoist;gr(ho.x,ho.y,ho.w,ho.h,'#d98c2b');gl([[ho.x+ho.w/2,ho.y],[ho.x+ho.w/2,ho.y-140]],'#d98c2b',12);
 for(let x=200;x<g.w;x+=600)gd(x,500,140,'rgba(255,240,190,.07)');   // bare bulbs
 gr(0,0,g.w,wl,'#2a2825');gr(0,0,wl,g.h,'#2a2825');gr(g.w-wl,0,wl,g.h,'#2a2825');gr(0,g.h-wl,g.door.l,wl,'#2a2825');gr(g.door.r,g.h-wl,g.w-g.door.r,wl,'#2a2825');
 gr(g.door.l,g.h-wl,g.door.r-g.door.l,wl,'#55595d');for(let x=g.door.l;x<g.door.r;x+=20)gr(x,g.h-wl,6,wl,'rgba(0,0,0,.3)');   // the shutter, rolled up
 if(driving&&!paused){if(nearSmuggler()){const p=sellPrice(driving),txt=driving.junker?'SALIM: "THAT\'S MY BIKE"':driving.wrecked?'SALIM: "NO SCRAP"':`${K('E')}: SELL FOR ₹${p}`;gr(driving.x-170,driving.y-driving.l/2-70,340,40,'rgba(0,0,0,.78)');gt(txt,driving.x,driving.y-driving.l/2-42,20,'#7ff0ad')}
  else if(fb!=null){const d=g.bays[fb];gt('PARK HERE',d.x+d.w/2,d.y+d.h+50,30,'rgba(232,184,32,.75)')}
  else gt('BOTH LIFTS ARE BUSY. COME BACK IN A BIT.',1300,1200,30,'rgba(232,184,32,.75)')}}
function drawSalim(t,s=salimAt||GARAGE.salim,sw=salimWalk){if(V3.recording)return V3.live.salim(t,s,sw);const moving=!!sw&&Math.hypot(sw.to.x-s.x,sw.to.y-s.y)>4;
 const ang=moving?Math.atan2(sw.to.y-s.y,sw.to.x-s.x):salimCut?Math.atan2(P.y-s.y,P.x-s.x):Math.PI/2,step=moving?Math.sin(t*5)*.6:0,skin='#9a6a48';
 G.save();G.translate(s.x,s.y);G.rotate(ang);G.scale(SIZE,SIZE);ge(5,7,24,25,0,'rgba(0,0,0,.28)');
 for(const k of [-1,1]){const f=k*step*14;ge(2+f,k*11,11,6,0,'#4a3a2a')}                                  // slow shuffling feet in old sandals
 gl([[6,22],[30,26]],'#6a4a2a',5,'round');gd(30,26,4,'#4a3220');                                          // his walking stick
 for(const k of [-1,1]){gl([[0,k*19],[6,k*24]],'#efe9dc',11,'round');gd(8,k*24,5,skin)}
 ge(-2,0,15,26,0,'#efe9dc');gl([[-14,-10],[10,-8]],'rgba(0,0,0,.08)',3);                                 // white kurta
 G.scale(.87,.87);ge(2,0,15,14,0,skin);ge(-2,0,13,14.5,0,'#c9c6bf');ge(1,0,9,9,0,skin);                   // bald on top, grey round the sides
 ge(13,0,3.5,8,0,'#f2f2ee');gl([[9,-6],[9,6]],'rgba(40,40,40,.6)',1.5);                                 // white moustache, spectacles
 G.restore()}
function moveSalim(dt){if(!salimWalk||!salimAt)return;const s=salimAt,to=salimWalk.to,d=Math.hypot(to.x-s.x,to.y-s.y);
 if(d<4){if(to.x===GARAGE.salim.x&&to.y===GARAGE.salim.y&&!salimCut){salimWalk=null;salimAt=null}return}
 const v=Math.min(d,(salimWalk.quick?230:95)*dt);s.x+=(to.x-s.x)/d*v;s.y+=(to.y-s.y)/d*v}   // keen to meet Bunty's boy; an old man's shuffle back
function salimFace(a,b){rect(a,b,120,120,'#6a5a48');   // portrait for the dialogue box
 poly([[a+14,b+120],[a+26,b+96],[a+60,b+88],[a+94,b+96],[a+106,b+120]],'#efe9dc');line([[a+60,b+90],[a+60,b+118]],'#cfc8b8',3);
 oval(a+31,b+58,6,9,'#9a6a48');oval(a+89,b+58,6,9,'#9a6a48');oval(a+60,b+56,29,35,'#9a6a48');
 poly([[a+30,b+60],[a+30,b+40],[a+38,b+30],[a+44,b+42],[a+38,b+60]],'#d8d6d0');poly([[a+90,b+60],[a+90,b+40],[a+82,b+30],[a+76,b+42],[a+82,b+60]],'#d8d6d0');   // white hair round a bald head
 line([[a+44,b+32],[a+76,b+32]],'rgba(70,40,25,.45)',2);line([[a+47,b+38],[a+73,b+38]],'rgba(70,40,25,.4)',2);   // forehead wrinkles
 for(const k of [47,73]){x.beginPath();x.arc(a+k,b+55,9,0,7);x.strokeStyle='#3a3a3a';x.lineWidth=2.5;x.stroke();disc(a+k,b+55,2.6,'#2a1a10')}line([[a+56,b+55],[a+64,b+55]],'#3a3a3a',2.5);   // spectacles
 line([[a+38,b+45],[a+55,b+44]],'#efefef',5);line([[a+65,b+44],[a+82,b+45]],'#efefef',5);   // bushy white eyebrows
 poly([[a+42,b+76],[a+52,b+70],[a+60,b+73],[a+68,b+70],[a+78,b+76],[a+70,b+79],[a+60,b+77],[a+50,b+79]],'#f2f2ee');   // a big white moustache
 line([[a+40,b+64],[a+46,b+70]],'rgba(70,40,25,.5)',2);line([[a+80,b+64],[a+74,b+70]],'rgba(70,40,25,.5)',2)}   // wrinkles
function salimCutHud(){const c=salimCut;if(!c)return;const bars=56;rect(0,0,W,bars,'#000');rect(0,H-bars,W,bars,'#000');   // letterbox
 if(performance.now()<c.at)return;const [who,text]=c.lines[c.i],n=Math.floor((performance.now()-c.at)/1000*38);
 panel(GAP,H-bars-170,W-GAP*2,160);face(who,GAP*2,H-bars-150);
 label(who==='SALIM'?'SALIM CHACHA':who,180,H-bars-124,22,who==='SALIM'?'#e8c98a':who==='BUNTY'?'#7fc8f0':'#f2c46d','left');
 x.font='bold 27px system-ui,sans-serif';x.fillStyle='#fff4d6';x.textAlign='left';wrap(text.slice(0,n),180,H-bars-80,W-180-GAP*2,36);
 skipDraw();label(usingPad?'△: NEXT   ·   CREATE: SKIP':keyOrTap('E / ENTER / TAP: NEXT   ·   X: SKIP','TAP: NEXT'),W-GAP*2,H-bars-22,13,'rgba(255,244,214,.6)','right')}
function garageScene(t){
 const now=performance.now();moveSalim(paused?0:Math.min(.05,(now-(garageScene.at||now))/1000));garageScene.at=now;
 walk();followGarage(false);const wt=(paused||performance.now())/1000;
 base('#141210');x.save();x.translate(-camX,-camY);G=x;drawGarageInside(wt);drawVehicles(wt);x.restore();G=null;
 drawPlayer();
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();vehicleHud();combatHud();joyDraw()}cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
// ---------- meeting Salim in his yard ----------
// The first time you come through the gate he is waiting outside his shutter: he shuffles over and tells you how it works,
// the chop shop and the crew's car locker (js/locker.js), then goes back inside.
let yardSalim=null;   // {x,y,to,quick,leaving}
const yardFocus=()=>{if(!salimCut||!yardSalim||yardSalim.leaving)return null;const t=salimCut.lines[salimCut.i][1],D=t.includes('green shutter')||t.includes('in a bay')?CHOP.door2:t.includes('That shutter')||t.includes('No paper')?CHOP.door:null;   // the camera looks at whichever shutter he is talking about
 return D?{x:D.x+D.w/2,y:D.y+110}:{x:(P.x+yardSalim.x)/2,y:(P.y+yardSalim.y)/2+60}};
function salimYardTick(dt){if(area!=='dharavi'||!COUNTRY)return;
 if(!save.metSalim&&!yardSalim)yardSalim={x:CHOP.door.x+CHOP.door.w+150,y:CHOP.door.y+120,to:null};   // waiting between the two shutters
 if(save.metSalim&&!save.lockerTold&&save.phone){save.lockerTold=1;sms('SALIM','Beta, your crew has a car locker now. The green shutter next to mine. Park anything you want to keep in there. My nephews at Scooter Bros will bring any of them to you, for a fee. The app is on your phone.')}   // met him before the locker was built
 const s=yardSalim;if(!s)return;
 if(!save.metSalim&&!salimCut&&!doorFade&&!paused&&inside(P.x,P.y,CHOP.walls))startYardCut();
 if(s.to){const d=Math.hypot(s.to.x-s.x,s.to.y-s.y);if(d<4){s.to=null;if(s.leaving)yardSalim=null}else{const v=Math.min(d,(s.quick?230:95)*dt);s.x+=(s.to.x-s.x)/d*v;s.y+=(s.to.y-s.y)/d*v}}}
function startYardCut(){const s=yardSalim;held.clear();target=null;if(driving)driving.v0=0;
 const dx=s.x-P.x,dy=s.y-P.y,d=Math.hypot(dx,dy)||1,k=driving?260:150;if(d>k)s.to={x:P.x+dx/d*k,y:P.y+dy/d*k};s.quick=1;   // he comes over to look you over
 salimCut={lines:SALIM_LINES(),i:0,at:performance.now()+1400,end:()=>{save.metSalim=1;save.lockerTold=1;writeSave();
  s.leaving=1;s.quick=0;s.to={x:CHOP.door.x+CHOP.door.w/2,y:CHOP.door.y+20};   // back inside, slowly
  think(driving?'Sell it in his shop, or keep it in the green locker.':'Bring him a car.',3000)}}}
function salimYardDraw(t){if(yardSalim)drawSalim(t,yardSalim,yardSalim.to?{to:yardSalim.to}:null)}
