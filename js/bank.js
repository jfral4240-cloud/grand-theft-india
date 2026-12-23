// ---------- THE GRAND APPA BANK: Appa Heights, on Sea View Road ----------
// The richest bank in the city, and the target of the big heist (js/heist.js). Gold gates onto Sea View Road, two gold lions,
// a fountain in the forecourt, lawns, a marble hall under a gold dome. Inside: a red carpet to the teller counter, offices
// behind it, and at the back the vault, behind a round steel door that only a sticky bomb will open.
// From outside you see the roof; walk in and the roof fades away so you can see the hall.
// The guards and customers are ordinary people of the street (PEOPLE), so they can be shot, flee and fight back.
// mainlandBuild() calls bankBuild() while it lays out Appa Heights; the bank is one of the town's landmarks.
const BANK={x:-13700,y:-42300,w:3200,h:3000};   // south of Sea View Road, which runs east out of Appa Heights to Link Road
{const B=BANK,cx=B.x+B.w/2,WT=60,D=d=>B.y+d;B.cx=cx;B.D=D;B.fy=D(40);B.gate=450;   // D(d): d in from the front, the side facing the road
 B.hall={x:B.x+250,y:D(1180),w:2700,h:1760};const H=B.hall,bot=H.y+H.h;
 B.doorGap={l:cx-200,r:cx+200};B.door={x:cx,y:H.y-120};   // the doors in, and where you stand outside them
 B.counter={y:D(1700),h:100,gap:300};
 B.vaultWall={x:cx-800,y:D(2200),w:1600,h:80};B.vaultDoor={x:cx-180,y:D(2200),w:360,h:80};
 B.vault={x:cx-740,y:D(2280),w:1480,h:bot-WT-D(2280)};   // the strongroom, behind the door
 B.walls=[{x:H.x,y:H.y,w:B.doorGap.l-H.x,h:WT},{x:B.doorGap.r,y:H.y,w:H.x+H.w-B.doorGap.r,h:WT},   // the front, open at the doors
  {x:H.x,y:bot-WT,w:H.w,h:WT},{x:H.x,y:H.y,w:WT,h:H.h},{x:H.x+H.w-WT,y:H.y,w:WT,h:H.h},
  {x:H.x+WT,y:B.counter.y,w:cx-B.counter.gap-H.x-WT,h:B.counter.h},{x:cx+B.counter.gap,y:B.counter.y,w:H.x+H.w-WT-cx-B.counter.gap,h:B.counter.h},   // the teller counter, open in the middle
  {x:B.vaultWall.x,y:B.vaultWall.y,w:B.vaultDoor.x-B.vaultWall.x,h:B.vaultWall.h},{x:B.vaultDoor.x+B.vaultDoor.w,y:B.vaultWall.y,w:B.vaultWall.x+B.vaultWall.w-B.vaultDoor.x-B.vaultDoor.w,h:B.vaultWall.h},
  {x:cx-800,y:B.vaultWall.y,w:60,h:bot-B.vaultWall.y},{x:cx+740,y:B.vaultWall.y,w:60,h:bot-B.vaultWall.y},   // the strongroom's side walls
  {x:cx-1240,y:D(1950),w:300,h:110},{x:cx+940,y:D(1950),w:300,h:110}];   // the managers' desks
 B.columns=[cx-1000,cx-560,cx+560,cx+1000].map(x=>({x,y:D(1450),r:55}));
 B.fountain={x:cx,y:D(620),r:240};B.lions=[{x:cx-600,y:D(200)},{x:cx+600,y:D(200)}];
 B.gold=[];B.open=false;B.roofA=1}
function bankBuild(M){const B=BANK,cx=B.cx,fy=B.fy,D=B.D;
 for(const w of B.walls)fillRect(w,2);fillRect(B.vaultDoor,2);
 for(const c of B.columns)fillCircle(c.x,c.y,c.r,2);fillCircle(B.fountain.x,B.fountain.y,B.fountain.r,2);
 for(const l of B.lions)fillRect({x:l.x-55,y:l.y-75,w:110,h:150},2);
 for(const [a,b,c,d] of [[B.x,fy,cx-B.gate,fy],[cx+B.gate,fy,B.x+B.w,fy],[B.x,fy,B.x,B.y+B.h],[B.x+B.w,fy,B.x+B.w,B.y+B.h],[B.x,B.y+B.h,B.x+B.w,B.y+B.h]])fillCapsule(a,b,c,d,40,2);   // gold railings round it, open at the gates
 for(let i=M.trees.length-1;i>=0;i--){const t=M.trees[i];if(inside(t.x,t.y,B,250))M.trees.splice(i,1)}   // nothing growing in the way of the gates
 add({...grow(B,60),layer:7.7,draw:bankPaint});
 M.blips.push([B.door,'bank','GRAND APPA BANK',1]);
 // the guards: armed, pacing their beats. Two at the gates, two at the doors, two in the hall, two behind the counter, two at the vault
 const beat=[[cx-700,220,cx-700,480],[cx+700,220,cx+700,480],[cx-420,1320,cx-420,1560],[cx+420,1320,cx+420,1560],
  [cx-1150,1600,cx-700,1600],[cx+700,1600,cx+1150,1600],[cx-1150,1870,cx-700,1870],[cx+700,1870,cx+1150,1870],[cx-420,2120,cx-330,2120],[cx+330,2120,cx+420,2120]].map(([a,b,c,d])=>[a,D(b),c,D(d)]);
 B.guards=beat.map(([a,b,c,d],i)=>({a:{x:a,y:b},b:{x:c,y:d},shirt:'#1d2a4a',hair:'#17110d',saree:false,kid:false,v:22+i%3*6,ph:i*977,gun:true,guard:1,hp:130,dmgK:.35,cd:1500}));
 B.customers=[[cx-900,1350,cx-300,1620],[cx+300,1620,cx+900,1350],[cx-1250,1600,cx-1250,1300],[cx+1250,1300,cx+1250,1600],[cx-150,1350,cx+150,1350]].map(([a,b,c,d])=>[a,D(b),c,D(d)])
  .map(([a,b,c,d],i)=>({a:{x:a,y:b},b:{x:c,y:d},shirt:['#7a1a3a','#e8e2d0','#1a1a1e','#c9a227','#2f6f8f'][i],hair:i===2?'#9a9a9a':'#17110d',saree:i%2===1,kid:false,v:35+i*5,ph:i*311,gun:false}));
 PEOPLE.push(...B.guards,...B.customers)}
// ---------- painting the bank into the map ----------
function bankPaint(){const B=BANK,H=B.hall,cx=B.cx,fy=B.fy,bot=H.y+H.h,gold='#c9a227',gold2='#f0d36a';
 gr(B.x,B.y,B.w,B.h,'#e9e4d6');for(let a=B.x;a<B.x+B.w;a+=200)gr(a,B.y,3,B.h,'rgba(0,0,0,.04)');
 for(const [l,r] of [[B.x+60,cx-B.gate-80],[cx+B.gate+80,B.x+B.w-60]]){gr(l,fy+60,r-l,H.y-fy-200,'#5e9a4a');for(let k=l;k<r;k+=120)gr(k,fy+60,60,H.y-fy-200,'rgba(255,255,255,.05)')   // striped lawns
  for(let k=l+120;k<r-60;k+=260){gd(k+10,H.y-180,46,'rgba(0,0,0,.2)');gd(k,H.y-190,42,'#2f6a2a');gd(k-10,H.y-200,18,'#4e8f3e')}}   // clipped hedges
 gr(cx-B.gate,B.y,B.gate*2,H.y-B.y,'#d4cab2');for(let b=B.y;b<H.y;b+=90)for(let a=cx-B.gate;a<cx+B.gate;a+=90)if(((a-cx)/90+(b-B.y)/90|0)%2)gr(a,b,90,90,'rgba(120,100,60,.07)');   // the drive, in pavers
 // the fountain
 const f=B.fountain;gd(f.x+16,f.y+20,f.r,'rgba(0,0,0,.2)');gd(f.x,f.y,f.r,'#e8e2d2');gd(f.x,f.y,f.r-26,'#3d8fb8');gd(f.x,f.y,f.r-60,'#5fb4d8');
 gd(f.x,f.y,70,'#e8e2d2');gd(f.x,f.y,40,gold);gd(f.x-10,f.y-10,14,gold2);
 // the lions on their plinths
 for(const l of B.lions){gr(l.x-55+10,l.y-75+12,110,150,'rgba(0,0,0,.25)');gr(l.x-55,l.y-75,110,150,'#d9d2c2');ge(l.x,l.y+10,36,58,0,gold);gd(l.x,l.y-34,30,'#b08a1e');gd(l.x,l.y-34,20,gold2)}
 // the railings and the gates
 const rail=(a,b,c,d)=>{gl([[a,b],[c,d]],'#1a1a1e',14);const n=Math.hypot(c-a,d-b)/60;for(let i=0;i<=n;i++)gd(a+(c-a)*i/n,b+(d-b)*i/n,7,gold)};
 rail(B.x,fy,cx-B.gate,fy);rail(cx+B.gate,fy,B.x+B.w,fy);rail(B.x,fy,B.x,B.y+B.h);rail(B.x+B.w,fy,B.x+B.w,B.y+B.h);rail(B.x,B.y+B.h,B.x+B.w,B.y+B.h);
 for(const g of [cx-B.gate,cx+B.gate]){gr(g-40,fy-40,80,80,'#d9d2c2');gd(g,fy,26,gold)}
 gr(cx-B.gate+60,fy+50,B.gate*2-120,56,'#14213d');gt('THE GRAND APPA BANK · EST. 1911',cx,fy+90,30,gold2,'center',B.gate*2-140);
 // the steps up to the doors
 for(let i=0;i<3;i++)gr(cx-560+i*20,H.y-110+i*30,1120-i*40,34,['#e2dccd','#ece6d8','#f5f0e4'][i]);
 // the hall: marble, with gold inlay
 gr(H.x,H.y,H.w,H.h,'#f2ede2');for(let b=H.y;b<B.counter.y;b+=150)for(let a=H.x;a<H.x+H.w;a+=150)if(((a-H.x)/150+(b-H.y)/150|0)%2)gr(a,b,150,150,'#e3dccb');
 for(let a=H.x;a<H.x+H.w;a+=600)gr(a,H.y,6,B.counter.y-H.y,'rgba(201,162,39,.5)');
 gr(cx-130,H.y,260,B.counter.y-H.y,'#8a1424');gr(cx-130,H.y,14,B.counter.y-H.y,gold);gr(cx+116,H.y,14,B.counter.y-H.y,gold);   // the red carpet
 gr(H.x+60,B.counter.y+100,H.w-120,B.vaultWall.y-B.counter.y-100,'#7a5434');for(let b=B.counter.y+100;b<B.vaultWall.y;b+=40)gr(H.x+60,b,H.w-120,3,'rgba(0,0,0,.1)');   // the offices behind: wood
 gr(H.x+60,B.vaultWall.y,cx-800-H.x-60,bot-B.vaultWall.y-60,'#6a4a2e');gr(cx+800,B.vaultWall.y,H.x+H.w-60-cx-800,bot-B.vaultWall.y-60,'#6a4a2e');
 const V=B.vault;gr(V.x,V.y,V.w,V.h,'#3a3d42');for(let a=V.x;a<V.x+V.w;a+=80)gr(a,V.y,2,V.h,'rgba(255,255,255,.04)');   // the strongroom's steel floor
 for(const sx of [V.x+20,V.x+V.w-140])gr(sx,V.y+40,120,V.h-80,'#5a5f66');gr(V.x+180,V.y+V.h-120,V.w-360,100,'#5a5f66');   // racks round the walls (the gold on them: js/heist.js)
 // the counter: dark wood, a marble top, glass, the teller windows
 for(const w of B.walls.slice(5,7)){gr(w.x+8,w.y+10,w.w,w.h,'rgba(0,0,0,.25)');gr(w.x,w.y,w.w,w.h,'#4a2e1a');gr(w.x,w.y,w.w,26,'#efe9dc');for(let a=w.x+60;a<w.x+w.w-60;a+=220){gr(a,w.y+30,140,60,'rgba(170,210,225,.55)');gt('TELLER',a+70,w.y+70,18,'#14213d')}}
 for(const w of B.walls.slice(11,13)){gr(w.x,w.y,w.w,w.h,'#3a2416');gr(w.x+20,w.y+20,80,60,'#1d1d1f');gr(w.x+26,w.y+26,68,48,'#5aa0d0');gd(w.x+w.w-60,w.y+50,16,gold)}   // desks, screens
 // the strongroom wall: steel
 for(const w of B.walls.slice(7,11)){gr(w.x,w.y,w.w,w.h,'#5a5f66');gr(w.x,w.y,w.w,8,'#8a9096')}
 // the walls, trimmed in gold
 for(const w of B.walls.slice(0,5)){gr(w.x,w.y,w.w,w.h,'#d9cfb8');gr(w.x,w.y,w.w,6,gold)}
 for(const c of B.columns){gd(c.x+8,c.y+10,c.r,'rgba(0,0,0,.25)');gd(c.x,c.y,c.r+10,gold);gd(c.x,c.y,c.r,'#f5f0e6');gd(c.x,c.y,c.r-22,'#e6dfcf')}}   // marble columns, gold collars
// ---------- every frame: the fountain, the vault door, the gold, and the roof ----------
function bankDraw(t){if(area!=='dharavi')return;if(V3.recording)return V3.live.bank(t);const B=BANK,H=B.hall,cx=B.cx;if(!inView(cx,B.y+B.h/2,B.w))return;const gold='#c9a227',gold2='#f0d36a';
 const f=B.fountain;for(let i=0;i<6;i++){const q=(t*.6+i/6)%1;G.globalAlpha=(1-q)*.5;G.strokeStyle='#e6f6ff';G.lineWidth=4;G.beginPath();G.arc(f.x,f.y,70+q*(f.r-90),0,7);G.stroke()}G.globalAlpha=1;   // ripples
 for(let i=0;i<8;i++){const a=i/8*6.28+t*.3;gd(f.x+Math.cos(a)*(110+Math.sin(t*4+i)*8),f.y+Math.sin(a)*(110+Math.sin(t*4+i)*8),9,'rgba(230,246,255,.8)')}   // jets
 const V=B.vault,d=B.vaultDoor,dc={x:d.x+d.w/2,y:d.y+d.h/2};
 if(!B.open){for(let i=0;i<3;i++)for(let k=0;k<3;k++)bar(V.x+40+i*30,V.y+80+k*110,Math.PI/2);for(let i=0;i<3;i++)for(let k=0;k<3;k++)bar(V.x+V.w-120+i*30,V.y+80+k*110,Math.PI/2);for(let i=0;i<10;i++)bar(V.x+220+i*100,V.y+V.h-80,0)}   // gold on the racks
 if(!B.open){gd(dc.x+8,dc.y+10,200,'rgba(0,0,0,.3)');gd(dc.x,dc.y,200,'#6a7078');gd(dc.x,dc.y,180,'#9aa1aa');gd(dc.x,dc.y,150,'#7d848d');   // the round steel door
  for(let i=0;i<6;i++){const a=i/6*6.28;gl([[dc.x+Math.cos(a)*40,dc.y+Math.sin(a)*40],[dc.x+Math.cos(a)*140,dc.y+Math.sin(a)*140]],'#5a5f66',14)}gd(dc.x,dc.y,46,'#c0c6cc');gd(dc.x,dc.y,22,gold)}
 else{gd(dc.x,dc.y-40,240,'rgba(20,16,14,.55)');G.save();G.translate(d.x-60,dc.y);G.rotate(-1.2);gr(-30,-200,60,400,'#7d848d');gr(-30,-200,60,12,'#9aa1aa');G.restore()}   // blown off its hinges, scorched
 for(const g of B.gold)bar(g.x,g.y,g.ang);
 const tt=nowS();for(const g of B.guards){if(g.mode==='down'||g.mode&&g.zone!=='dharavi')continue;const q=posOf(g,tt);if(!inView(q.x,q.y,100))continue;   // the guards' peaked caps
  G.save();G.translate(q.x,q.y);G.rotate(q.ang);G.scale(SIZE,SIZE);ge(-1,0,15,15,0,'#14213d');ge(9,0,6,13,0,'#0d1526');gd(-2,0,3.5,gold);G.restore()}
 // the roof: fades away while you are inside
 const inHall=area==='dharavi'&&inside(P.x,P.y,H,-10),want=inHall?0:1;B.roofA+=(want-B.roofA)*.12;if(B.roofA<.02)return;
 G.save();G.globalAlpha=B.roofA;gr(H.x-20+30,H.y-20+40,H.w+40,H.h+40,'rgba(0,0,0,.3)');gr(H.x-20,H.y-20,H.w+40,H.h+40,'#e6dcc4');gr(H.x,H.y,H.w,H.h,'#efe6cf');
 for(let a=H.x+60;a<H.x+H.w-60;a+=90)gr(a,H.y+60,4,H.h-120,'rgba(0,0,0,.05)');G.strokeStyle=gold;G.lineWidth=14;G.strokeRect(H.x+10,H.y+10,H.w-20,H.h-20);
 const dm={x:cx,y:H.y+H.h/2+80};gd(dm.x+20,dm.y+26,430,'rgba(0,0,0,.25)');gd(dm.x,dm.y,430,'#b08a1e');   // the gold dome
 for(let i=0;i<16;i++){const a=i/16*6.28;gl([[dm.x,dm.y],[dm.x+Math.cos(a)*430,dm.y+Math.sin(a)*430]],'rgba(255,240,180,.35)',6)}
 gd(dm.x-90,dm.y-110,200,'rgba(255,240,180,.25)');gd(dm.x,dm.y,90,gold2);gd(dm.x,dm.y,40,'#fff6d0');
 for(const sx of [H.x+300,H.x+H.w-300])for(const sy of [H.y+320,H.y+H.h-320]){gr(sx-110,sy-80,220,160,'#9fc6d8');gr(sx-110,sy-80,220,10,'#fff')}   // skylights
 gr(cx-620,H.y+70,1240,130,'#14213d');gt('THE GRAND APPA BANK',cx,H.y+160,84,gold2,'center',1180);   // the name on the parapet
 for(const c of B.columns.concat([{x:cx-1250},{x:cx+1250}]))gd(c.x,H.y-40,48,'#f5f0e6');   // the colonnade along the front
 G.restore()}
function bar(x0,y0,ang){G.save();G.translate(x0,y0);G.rotate(ang);gr(-34+4,-16+5,68,32,'rgba(0,0,0,.35)');gr(-34,-16,68,32,'#b8901e');gr(-28,-11,56,22,'#f0c938');gr(-24,-10,30,6,'#fff3b0');G.restore()}   // a gold bar
{const d0=devaDraw;devaDraw=function(wt){d0(wt);bankDraw(wt)}}
