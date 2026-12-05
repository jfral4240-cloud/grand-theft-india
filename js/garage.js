// Inside Salim's chop shop: its own area, entered through the roller shutter of his compound at the far north of the
// outskirts (js/country.js). You can drive straight in: the vehicle comes with you. Park it on the painted marks and
// Salim buys it (E). Leave through the shutter, on foot or in whatever you are driving.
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
function followGarage(snap){const g=GARAGE;
 const tx=Math.max(0,Math.min(g.w-W,P.x-W/2)),ty=Math.max(0,Math.min(g.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function garageArrive(){const g=GARAGE;   // just inside the shutter, facing in
 if(driving){driving.x=g.spawn.x;driving.y=g.h-g.wall-driving.l/2-60;driving.ang=-Math.PI/2;driving.v0=0;driving.zone='garage';P.x=driving.x;P.y=driving.y}
 else{P.x=g.spawn.x;P.y=g.spawn.y;dir=-Math.PI/2}
 followGarage(true);if(!save.metSalim){save.metSalim=1;writeSave();think(driving?'Salim: "Park it on the marks. Quick."':'Salim: "No car, no business."',3200)}}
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
 person(g.salim.x,g.salim.y,Math.PI/2,{shirt:'#e8e2d8',hair:'#9a9a9a',v:0,ph:0},t,false);   // Salim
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
function garageScene(t){
 walk();followGarage(false);const wt=(paused||performance.now())/1000;
 base('#141210');x.save();x.translate(-camX,-camY);G=x;drawGarageInside(wt);drawVehicles(wt);x.restore();G=null;
 drawPlayer();
 thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();vehicleHud();combatHud();joyDraw();cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
