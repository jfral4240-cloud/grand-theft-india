// Inside Salim's chop shop: its own area, entered through the roller shutter of his compound at the far north of the
// outskirts (js/country.js). You can drive straight in: the vehicle comes with you. Park it on the painted marks and
// Salim buys it (E). Leave through the shutter, on foot or in whatever you are driving.
// ---------- meeting Salim: a short cutscene the first time you come in ----------
// Salim is an old man, Bunty's friend from way back: he shuffles out from behind his desk to look you over and says who he is.
const SALIM_LINES=()=>[
 ['SALIM','Arre, so you are Bunty\'s boy. Come, come. Pull the shutter down behind you.'],
 ['YOU','Who are you?'],
 ['SALIM','Salim. Everyone calls me Salim Chacha. Forty years I have been taking cars apart, since before you were born.'],
 ['SALIM','Bunty and I go way back. His father and I ran goods off the Sewri docks, before the police got clever. I held that boy when he was this small.'],
 ['YOU','Bunty said you buy cars.'],
 ['SALIM','Anything with wheels. Drive it in, park it on the yellow marks, and the money goes straight into your BuckMe. No paper, no questions.'],
 ['SALIM','Dents cost you. Wrecks I don\'t touch. And nobody follows you here. Ever. Samjhe?'],
 ['YOU','Samjha.'],
 driving?['SALIM','Good. Now, let me see what you brought me.']:['SALIM','Good. Now go. Come back with something on four wheels.']];
let salimCut=null,salimAt=null,salimWalk=null;   // salimCut: {lines,i,at}. salimAt: where he is right now. salimWalk: {to, then}
function startSalimCut(){const g=GARAGE;salimAt={...g.salim};held.clear();salimCut={lines:SALIM_LINES(),i:0,at:performance.now()+1400};
 salimWalk={to:{x:Math.min(g.w-160,P.x+(driving?240:140)),y:P.y-(driving?230:170)},quick:1}}   // he comes out to look you over
function salimNext(){const c=salimCut;if(!c)return;const n=Math.floor((performance.now()-c.at)/1000*38),full=c.lines[c.i][1].length;
 if(n<full){c.at=performance.now()-full/38*1000;return}   // finish typing first
 if(++c.i>=c.lines.length)endSalimCut();else c.at=performance.now()}
function endSalimCut(){salimCut=null;save.metSalim=1;writeSave();salimWalk={to:{...GARAGE.salim}};think(driving?'Park it on the yellow marks.':'Bring him a car.',2600)}
const GARAGE={w:2600,h:1900,wall:40,door:{l:1100,r:1500},spawn:{x:1300,y:1640},drop:{x:880,y:520,w:840,h:700},salim:{x:2100,y:230},solids:[],shells:[],tyres:[]};
{const G2=GARAGE;
 G2.bench={x:260,y:40,w:1400,h:120};G2.desk={x:1900,y:300,w:420,h:150};G2.booth={x:2260,y:620,w:300,h:420};G2.parts={x:1960,y:1180,w:340,h:220};G2.hoist={x:520,y:1450,w:110,h:110};
 G2.shells=[{x:110,y:520,w:420,h:180,col:'#2f6f8f',lift:1},{x:110,y:1020,w:420,h:180,col:'#c0392b',lift:1}];
 G2.tyres=[{x:2380,y:1420,r:80},{x:2380,y:1600,r:80},{x:2220,y:1600,r:80}];
 G2.solids.push(G2.bench,G2.desk,G2.booth,G2.parts,G2.hoist,...G2.shells)}
function garageBlocked(a,b,r=R){const g=GARAGE,wl=g.wall;
 if(a<wl+r||a>g.w-wl-r||b<wl+r)return true;
 if(b>g.h-wl-r&&!(a>g.door.l+r&&a<g.door.r-r))return true;   // the back wall, except the shutter
 if(b>g.h+60)return true;
 return g.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)||g.tyres.some(t=>Math.hypot(a-t.x,b-t.y)<t.r+r)}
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
const nearSmuggler=()=>area==='garage'&&!!driving&&inside(driving.x,driving.y,GARAGE.drop,0);
function sellRide(){const c=driving;if(c.wrecked){think('Salim: "I don\'t buy scrap."',2400);return}
 const price=sellPrice(c),g=GARAGE;driving=null;save.money=(save.money||0)+price;save.txns=save.txns||[];save.txns.push({from:'SALIM',amt:price,at:Date.now()});
 P.x=g.drop.x+g.drop.w+120;P.y=g.drop.y+120;dir=-Math.PI/2;writeSave();rumble(150,.3,.3);c.gone=true;
 think(`Salim took the ${c.k==='bike'?'bike':c.k==='auto'?'auto':'car'}. ₹${price} into my BuckMe.`,3000);
 setTimeout(()=>{if(save.phone)sms('SALIM',`₹${price} sent. Bring me more. No questions. There is an old bike outside if you need a ride back.`)},2500);
 const o=chopOutside();if(!PARKED.some(p=>(p.zone||'dharavi')==='dharavi'&&Math.hypot(p.x-o.x,p.y-o.y-300)<700))   // a junker to get you back to town
  PARKED.push({k:'bike',l:195,w:70,col:'#5a5a5a',hp:55,free:1,empty:1,x:o.x+250,y:o.y+320,ang:Math.PI/2,v0:0,zone:'dharavi'})}
// ---------- drawing ----------
function drawGarageInside(t){const g=GARAGE,wl=g.wall;
 gr(-2000,-2000,g.w+4000,g.h+4000,'#141210');
 gr(0,0,g.w,g.h,'#4a4741');for(let i=0;i<60;i++)ge(rnd(i)*g.w,rnd(i+.5)*g.h,20+rnd(i+.3)*45,10+rnd(i+.7)*20,rnd(i)*3,i%4?'rgba(15,12,10,.22)':'rgba(70,60,40,.2)');   // oil-stained concrete
 for(let x=0;x<g.w;x+=200)gr(x,0,3,g.h,'rgba(0,0,0,.15)');for(let y=0;y<g.h;y+=200)gr(0,y,g.w,3,'rgba(0,0,0,.15)');
 const d=g.drop;G.save();G.beginPath();G.rect(d.x,d.y,d.w,d.h);G.clip();for(let k=-d.h;k<d.w;k+=60)gl([[d.x+k,d.y+d.h],[d.x+k+d.h,d.y]],'rgba(232,184,32,.25)',18);G.restore();   // the marks you park on
 G.strokeStyle='#e8b820';G.lineWidth=10;G.strokeRect(d.x,d.y,d.w,d.h);
 for(const s of g.shells){gr(s.x-20,s.y-30,s.w+40,20,'#e8b820');gr(s.x-20,s.y+s.h+10,s.w+40,20,'#e8b820');drawShell({...s,ang:0})}   // car lifts with stripped shells on them
 const b=g.bench;gr(b.x,b.y,b.w,b.h,'#6a5038');for(let i=0;i<10;i++)gr(b.x+40+i*135,b.y+30,70,30,['#8a8f94','#c0392b','#3a3a3a'][i%3]);   // workbench and tools
 for(let i=0;i<9;i++){const px=520+i*130;gr(px,b.y+b.h+20,110,36,'#f2f2e6');gt('MH '+(10+i*7)+' '+['AB','KX','JT','PQ','ZR','CL','DM','RS','TW'][i]+' '+(1000+i*977)%9000,px+55,b.y+b.h+46,14,'#222','center',100)}   // a wall of swapped number plates
 const k=g.desk;gr(k.x,k.y,k.w,k.h,'#5a3f28');for(let i=0;i<6;i++)gr(k.x+30+i*60,k.y+40,44,22,'#7aa86a');gr(k.x+300,k.y+30,90,60,'#2a2a2a');   // cash bundles, a ledger
 drawSalim(t);   // Salim
 person(560,800,0,{shirt:'#3a4a5a',hair:'#17110d',v:0,ph:0},t,false);person(1880,1520,Math.PI,{shirt:'#4a3a2a',hair:'#17110d',v:0,ph:0},t,false);   // his boys
 const bo=g.booth;gr(bo.x,bo.y,bo.w,bo.h,'rgba(200,220,230,.35)');G.strokeStyle='#9ab';G.lineWidth=6;G.strokeRect(bo.x,bo.y,bo.w,bo.h);gd(bo.x+bo.w/2,bo.y+bo.h/2,90,'rgba(190,60,60,.35)');   // spray booth
 const pa=g.parts;for(let i=0;i<10;i++)gd(pa.x+rnd(i+1)*pa.w,pa.y+rnd(i+2)*pa.h,40,['#5a5d62','#3a3a3a','#7a3a2a'][i%3]);
 for(const ty of g.tyres){gd(ty.x,ty.y,ty.r,'#1a1a1a');gd(ty.x,ty.y,ty.r*.45,'#3a3a3a')}
 const ho=g.hoist;gr(ho.x,ho.y,ho.w,ho.h,'#d98c2b');gl([[ho.x+ho.w/2,ho.y],[ho.x+ho.w/2,ho.y-140]],'#d98c2b',12);
 for(let x=200;x<g.w;x+=600)gd(x,500,140,'rgba(255,240,190,.07)');   // bare bulbs
 gr(0,0,g.w,wl,'#2a2825');gr(0,0,wl,g.h,'#2a2825');gr(g.w-wl,0,wl,g.h,'#2a2825');gr(0,g.h-wl,g.door.l,wl,'#2a2825');gr(g.door.r,g.h-wl,g.w-g.door.r,wl,'#2a2825');
 gr(g.door.l,g.h-wl,g.door.r-g.door.l,wl,'#55595d');for(let x=g.door.l;x<g.door.r;x+=20)gr(x,g.h-wl,6,wl,'rgba(0,0,0,.3)');   // the shutter, rolled up
 if(driving&&!paused){if(nearSmuggler()){const p=sellPrice(driving),txt=driving.wrecked?'SALIM: "NO SCRAP"':`${K('E')}: SELL FOR ₹${p}`;gr(g.salim.x-170,g.salim.y+240,340,40,'rgba(0,0,0,.78)');gt(txt,g.salim.x,g.salim.y+268,20,'#7ff0ad')}
  else gt('PARK ON THE MARKS',d.x+d.w/2,d.y+d.h/2+12,34,'rgba(232,184,32,.6)')}}
function drawSalim(t){const g=GARAGE,s=salimAt||g.salim,moving=!!salimWalk&&Math.hypot(salimWalk.to.x-s.x,salimWalk.to.y-s.y)>4;
 const ang=moving?Math.atan2(salimWalk.to.y-s.y,salimWalk.to.x-s.x):salimCut?Math.atan2(P.y-s.y,P.x-s.x):Math.PI/2,step=moving?Math.sin(t*5)*.6:0,skin='#9a6a48';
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
 label(who==='SALIM'?'SALIM CHACHA':who,180,H-bars-124,22,who==='SALIM'?'#e8c98a':'#f2c46d','left');
 x.font='bold 27px system-ui,sans-serif';x.fillStyle='#fff4d6';x.textAlign='left';wrap(text.slice(0,n),180,H-bars-80,W-180-GAP*2,36);
 label(usingPad?'△: NEXT   ·   CREATE: SKIP':'E / ENTER / TAP: NEXT   ·   X: SKIP',W-GAP*2,H-bars-22,13,'rgba(255,244,214,.6)','right')}
function garageScene(t){
 const now=performance.now();moveSalim(paused?0:Math.min(.05,(now-(garageScene.at||now))/1000));garageScene.at=now;
 walk();followGarage(false);const wt=(paused||performance.now())/1000;
 base('#141210');x.save();x.translate(-camX,-camY);G=x;drawGarageInside(wt);drawVehicles(wt);x.restore();G=null;
 drawPlayer();
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();vehicleHud();combatHud();joyDraw()}cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
