// Insides of the gun and explosives shops: Ramu's back room in Dharavi, the two slum back rooms on the mainland (Munna's,
// Khan's), Parle Arms (licensed) and Sharma Explosives in Appa Heights. E at the shop door takes you in (its own area,
// 'shop'); walk up to the counter and E opens the shop menu (js/shops.js). Out through the door at the bottom.
// Ramu gets the Salim treatment (js/garage.js): the first time you come in he comes out from behind his counter, looks
// you over and tells you who he is, in a letterboxed cutscene.
let inShop=null,keeperAt=null,keeperWalk=null;   // inShop: the outdoor shop you came in from. keeperAt: where the shopkeeper is. keeperWalk: [points]
const INSIDE_WORDS=['GUNS','KATTA','ARMS','EXPLOSIVES'];
const hasInside=s=>!!s&&INSIDE_WORDS.includes(stallWord(s));
function useShop(s){if(!s)return;if(area==='shop'){openShop(s);return}if(hasInside(s)){dir=Math.atan2(s.y-P.y,s.x-P.x);inShopNext=s;goThrough('shop')}else openShop(s)}
let inShopNext=null;   // the shop you are on your way into, during the fade
// ---------- the rooms ----------
const ROOMS={};
function roomOf(s){const k=stallWord(s)+(s.name||'');if(ROOMS[k])return ROOMS[k];const w0=stallWord(s);let r;
 if(w0==='GUNS'){   // a key shop in front, a curtain, and the back room
  r={w:1600,h:1200,door:{l:700,r:900},counter:{x:560,y:330,w:480,h:70},home:{x:800,y:250},keeper:'RAMU',shirt:'#6a3a2a',
   walls:[{x:40,y:660,w:660,h:34},{x:900,y:660,w:660,h:34}],keys:{x:110,y:820,w:380,h:90},
   crates:[{x:1240,y:120,w:150,h:130},{x:1400,y:120,w:120,h:130},{x:1260,y:280,w:140,h:110},{x:1300,y:470,w:200,h:120}],cot:{x:110,y:420,w:300,h:150}}}
 else if(w0==='KATTA')r={w:1300,h:1000,door:{l:550,r:750},counter:{x:420,y:290,w:460,h:70},home:{x:650,y:215},keeper:(s.name||'MUNNA').split(' ')[0],shirt:'#2f4a3a',walls:[],
  crates:[{x:90,y:110,w:150,h:130},{x:1050,y:110,w:150,h:120},{x:1060,y:260,w:130,h:110},{x:100,y:640,w:180,h:120}],cot:{x:950,y:620,w:260,h:140}};
 else if(w0==='ARMS')r={w:1600,h:1000,door:{l:700,r:900},counter:{x:420,y:300,w:760,h:80},home:{x:800,y:220},keeper:'DESAI',shirt:'#3a4a6a',walls:[],
  cases:[{x:80,y:470,w:120,h:380},{x:1400,y:470,w:120,h:380}],crates:[]};
 else r={w:1600,h:1000,door:{l:700,r:900},counter:{x:460,y:300,w:680,h:80},home:{x:800,y:220},keeper:'SHARMA',shirt:'#c8a020',walls:[],   // EXPLOSIVES
  crates:[{x:90,y:110,w:170,h:130},{x:90,y:260,w:170,h:130},{x:1340,y:110,w:170,h:130},{x:1340,y:260,w:170,h:130},{x:90,y:600,w:200,h:150},{x:1310,y:600,w:200,h:150}]};
 r.wall=40;r.spawn={x:(r.door.l+r.door.r)/2,y:r.h-130};r.word=w0;
 r.solids=[r.counter,...r.walls,...(r.crates||[]),...(r.cases||[]),...(r.cot?[r.cot]:[]),...(r.keys?[r.keys]:[])];
 return ROOMS[k]=r}
function shopBlocked(a,b,r=R){const m=roomOf(inShop),wl=m.wall;
 if(a<wl+r||a>m.w-wl-r||b<wl+r)return true;
 if(b>m.h-wl-r&&!(a>m.door.l+r&&a<m.door.r-r))return true;   // the front wall, except the door
 if(b>m.h+60)return true;
 if(keeperAt&&Math.hypot(a-keeperAt.x,b-keeperAt.y)<r+22)return true;
 return m.solids.some(q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r)}
function followShop(snap){const m=roomOf(inShop),k=salimCut&&keeperAt,fx=k?(P.x+k.x)/2:P.x,fy=k?(P.y+k.y)/2+130:P.y;
 const tx=Math.max(Math.min(0,(m.w-W)/2),Math.min(Math.max(0,m.w-W),fx-W/2)),ty=Math.max(Math.min(0,(m.h-H)/2),Math.min(Math.max(0,m.h-H),fy-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function shopArrive(){inShop=inShopNext||inShop;inShopNext=null;const m=roomOf(inShop);P.x=m.spawn.x;P.y=m.spawn.y;dir=-Math.PI/2;keeperAt={...m.home};keeperWalk=null;followShop(true);
 if(m.word==='GUNS'&&!save.metRamu)startRamuCut();
 else setTimeout(()=>{if(area==='shop'&&!salimCut)think(GREET[m.word](m.keeper),3000)},700)}
const GREET={GUNS:k=>'Ramu looks up from his newspaper. "Back again?"',KATTA:k=>`${nice(k)} pulls the curtain shut behind me. "Jaldi bolo. Quick."`,
 ARMS:k=>'"Good afternoon. Licence and Aadhaar, please. ...Never mind. Cash is fine."',EXPLOSIVES:k=>'Sharma ji, in a hard hat: "No smoking. No phones. No questions."'};
function shopOutside(){const s=inShop;if(!s)return{...OUTSIDE,dir:Math.PI/2};
 for(let r=0;r<400;r+=20)for(let g=0;g<6.28;g+=.5){const px=s.x+Math.cos(g)*r,py=s.y+Math.sin(g)*r;if(!worldBlocked(px,py))return{x:px,y:py,dir:s.ux!=null?Math.atan2(-s.uy,-s.ux):Math.PI/2}}
 return{x:s.x,y:s.y,dir:Math.PI/2}}
function shopDoorCheck(){const m=roomOf(inShop);if(P.y>m.h-m.wall-R-6&&P.x>m.door.l&&P.x<m.door.r)goThrough('dharavi')}
const atCounter=()=>{if(area!=='shop'||!inShop||salimCut)return false;const m=roomOf(inShop),c=m.counter;return P.x>c.x-40&&P.x<c.x+c.w+40&&P.y<c.y+c.h+R+70&&P.y>c.y};
function shopPlace(){const m=inShop&&roomOf(inShop);if(!m)return'SHOP';const name=inShop.name||STOCK[m.word][0];return(m.word==='GUNS'?'DHARAVI':placeOutside())+' · '+name}
function placeOutside(){const o=shopOutside(),a=area,px=P.x,py=P.y;area='dharavi';P.x=o.x;P.y=o.y;const n=placeName().split(' · ')[0];area=a;P.x=px;P.y=py;return n}
// ---------- Ramu: the first time you come in ----------
const RAMU_LINES=()=>[
 ['RAMU','Chabi chahiye? Duplicate key, ten minutes, fifty rupees.'],
 ['YOU','Not keys.'],
 ['RAMU','...Then pull the curtain. Quick. Come in the back.'],
 ['RAMU','Ramu. Twenty years I cut keys for this whole gully. The keys pay for the chai. The back room pays for everything else.'],
 ['YOU','People say you sell guns.'],
 ['RAMU','People say a lot of things. Every boy in Dharavi who wants to be somebody walks through that curtain sooner or later.'],
 ['RAMU','Home-made, from the Nepal border, police surplus. They all work. Mostly. Don\'t ask me which is which.'],
 ['RAMU','Cash only. No names. And if anyone asks, you came in for a key.'],
 ['YOU','A key. Got it.'],
 save.buntyBriefed?['RAMU','And Bunty called. For his job I have something special in the back. Machine pistol. Ask at the counter.']:['RAMU','Achha. Now, what can I get you?']];
function startRamuCut(){const m=roomOf(inShop),c=m.counter;held.clear();
 salimCut={lines:RAMU_LINES(),i:0,at:performance.now()+1500,end:endRamuCut};
 keeperWalk=[{x:c.x+c.w+70,y:m.home.y},{x:c.x+c.w+70,y:c.y+c.h+90},{x:800,y:600},{x:800,y:760},{x:P.x+120,y:P.y-170}]}   // out from behind the counter and through the curtain, to look you over
function endRamuCut(){save.metRamu=1;writeSave();const m=roomOf(inShop),c=m.counter;keeperWalk=[{x:800,y:760},{x:800,y:600},{x:c.x+c.w+70,y:c.y+c.h+90},{x:c.x+c.w+70,y:m.home.y},{...m.home}];
 think('Ramu shuffles back behind the counter.',2400)}
function moveKeeper(dt){if(!keeperWalk||!keeperAt)return;const to=keeperWalk[0],d=Math.hypot(to.x-keeperAt.x,to.y-keeperAt.y);
 if(d<4){keeperWalk.shift();if(!keeperWalk.length)keeperWalk=null;return}const v=Math.min(d,170*dt);keeperAt.x+=(to.x-keeperAt.x)/d*v;keeperAt.y+=(to.y-keeperAt.y)/d*v}
function ramuFace(a,b){rect(a,b,120,120,'#5a4a3a');   // portrait for the dialogue box: thin, grey stubble, a pencil behind his ear
 poly([[a+14,b+120],[a+26,b+96],[a+60,b+88],[a+94,b+96],[a+106,b+120]],'#6a3a2a');for(const k of [36,60,84])line([[a+k,b+96],[a+k,b+120]],'#4a2a1a',3);
 oval(a+33,b+58,6,9,'#8a5a3a');oval(a+87,b+58,6,9,'#8a5a3a');oval(a+60,b+56,26,34,'#8a5a3a');
 x.beginPath();x.arc(a+60,b+46,27,Math.PI,0);x.fillStyle='#2a221c';x.fill();rect(a+33,b+44,6,14,'#2a221c');rect(a+81,b+44,6,14,'#2a221c');
 line([[a+42,b+47],[a+54,b+48]],'#1a120c',4);line([[a+66,b+48],[a+78,b+47]],'#1a120c',4);disc(a+48,b+55,3,'#1a120c');disc(a+72,b+55,3,'#1a120c');
 for(let i=0;i<40;i++)disc(a+40+rnd(i+3)*40,b+68+rnd(i+7)*20,1.2,'rgba(200,200,200,.6)');   // grey stubble
 line([[a+48,b+74],[a+60,b+71],[a+72,b+74]],'#1a120c',4);line([[a+86,b+44],[a+100,b+34]],'#e8c040',4)}   // moustache; a pencil behind his ear
// ---------- drawing ----------
function drawKeeper(m,t){const k=keeperAt||m.home,moving=!!keeperWalk,to=moving?keeperWalk[0]:null;
 const ang=moving?Math.atan2(to.y-k.y,to.x-k.x):salimCut||atCounter()||Math.hypot(P.x-k.x,P.y-k.y)<500?Math.atan2(P.y-k.y,P.x-k.x):Math.PI/2;
 person(k.x,k.y,ang,{shirt:m.shirt,hair:m.keeper==='SHARMA'?'#d8b020':m.keeper==='DESAI'?'#2a2a2a':'#2a221c',v:60,ph:0},t,moving);
 if(m.keeper==='SHARMA')gd(k.x,k.y,13,'#f0c020')}   // his hard hat
function rack(x0,y0,n,gap,col,kind){for(let i=0;i<n;i++){const a=x0+i*gap;   // guns hung on the wall
 if(kind==='long'){gr(a,y0,14,120,col);gr(a-4,y0+80,22,40,'#6a4528')}else{gr(a,y0,46,14,col);gr(a+4,y0+14,12,24,'#2a2b2e')}}}
function crate(q,label2,col){gr(q.x+10,q.y+12,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,col||'#7a5a34');G.strokeStyle='rgba(0,0,0,.35)';G.lineWidth=4;G.strokeRect(q.x+6,q.y+6,q.w-12,q.h-12);
 gl([[q.x+6,q.y+6],[q.x+q.w-6,q.y+q.h-6]],'rgba(0,0,0,.25)',4);if(label2)gt(label2,q.x+q.w/2,q.y+q.h/2+6,Math.min(18,q.w/8),'#1a1208','center',q.w-16)}
function drawShopInside(t){const m=roomOf(inShop),wl=m.wall,c=m.counter;
 gr(-2000,-2000,m.w+4000,m.h+4000,'#100d0b');
 const floor={GUNS:'#4a4238',KATTA:'#463c30',ARMS:'#b8b4aa',EXPLOSIVES:'#5a5850'}[m.word];gr(0,0,m.w,m.h,floor);
 if(m.word==='ARMS'){for(let a=0;a<m.w;a+=100)for(let b=0;b<m.h;b+=100)if((a+b)/100%2)gr(a,b,100,100,'rgba(0,0,0,.06)')}   // tiles
 else for(let i=0;i<50;i++)ge(rnd(i+m.w)*m.w,rnd(i+.5)*m.h,20+rnd(i+.3)*40,10+rnd(i+.7)*18,rnd(i)*3,'rgba(15,12,10,.2)');   // stains on the concrete
 if(m.word==='EXPLOSIVES'){G.save();G.beginPath();G.rect(c.x-60,c.y+c.h+30,c.w+120,40);G.clip();for(let k=c.x-100;k<c.x+c.w+100;k+=60)gp([[k,c.y+c.h+70],[k+30,c.y+c.h+70],[k+70,c.y+c.h+30],[k+40,c.y+c.h+30]],'#e8c020');G.restore()}   // hazard stripes: stand back
 // the back wall: what they sell, on show
 if(m.word==='GUNS'||m.word==='KATTA'){gr(c.x-40,wl,c.w+80,140,'#3a2a1a');rack(c.x,wl+20,6,c.w/6,'#2a2b2e','short');rack(c.x+20,wl+60,5,c.w/5,'#4a4d52','short')}
 else if(m.word==='ARMS'){gr(120,wl,m.w-240,170,'#5a4a3a');rack(160,wl+48,14,95,'#2a2b2e','long');gr(m.w/2-220,wl+6,440,34,'#1a2a4a');gt('LICENSED ARMS DEALER · GOVT. OF MAHARASHTRA',m.w/2,wl+29,14,'#e8dcc0','center',420)}
 else{gr(c.x-20,wl,c.w+40,150,'#3a3a36');for(let i=0;i<8;i++){const a=c.x+20+i*(c.w-40)/8;gr(a,wl+20,40,100,['#c0392b','#d98c2b','#2e7d32','#1d5fa8'][i%4]);gr(a,wl+20,40,14,'#1a1a1a')}   // shelves of boxes
  gt('⚠ DANGER · खतरा · EXPLOSIVES',m.w/2,wl+142,20,'#ff6a30')}
 // the counter, and who is behind it
 drawKeeper(m,t);
 gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.3)');
 if(m.word==='ARMS'){gr(c.x,c.y,c.w,c.h,'#6a7a8a');gr(c.x+10,c.y+10,c.w-20,c.h-20,'rgba(190,225,235,.55)');for(let i=0;i<8;i++)gr(c.x+40+i*(c.w-80)/8,c.y+30,46,14,'#2a2b2e')}   // a glass case of pistols
 else{gr(c.x,c.y,c.w,c.h,m.word==='EXPLOSIVES'?'#4a4a46':'#6a4a2a');gr(c.x,c.y,c.w,8,'rgba(255,255,255,.12)');
  if(m.word==='GUNS'){gr(c.x+30,c.y+18,70,36,'#2a2a2a');gd(c.x+300,c.y+36,12,'#c9955a')}   // a ledger and a glass of chai
  if(m.word==='EXPLOSIVES'){for(let i=0;i<4;i++)gr(c.x+40+i*36,c.y+20,24,40,'#d8a040');gd(c.x+c.w-80,c.y+40,18,'#6a6e74')}}
 // the rest of the room
 for(const q of m.crates||[])crate(q,m.word==='EXPLOSIVES'?'DANGER':m.word==='ARMS'?'':'MACHINE PARTS',m.word==='EXPLOSIVES'?'#8a6a3a':null);
 for(const q of m.cases||[]){gr(q.x,q.y,q.w,q.h,'#5a6a7a');gr(q.x+10,q.y+10,q.w-20,q.h-20,'rgba(190,225,235,.5)');for(let i=0;i<4;i++)gr(q.x+30,q.y+40+i*85,60,16,'#2a2b2e')}
 if(m.cot){const b=m.cot;gr(b.x,b.y,b.w,b.h,'#5a3a22');for(let a=b.x+12;a<b.x+b.w;a+=16)gl([[a,b.y+6],[a,b.y+b.h-6]],'#b89a68',2);gr(b.x+20,b.y+20,70,b.h-40,'#c9bda0')}   // where he naps
 if(m.word==='EXPLOSIVES'){for(const [ex,ey] of [[300,m.h-160],[m.w-300,m.h-160]]){gr(ex-16,ey-40,32,70,'#c0392b');gr(ex-8,ey-52,16,14,'#1a1a1a')}gt('NO SMOKING · धूम्रपान निषेध',m.w/2,m.h-200,26,'#ff6a30')}   // fire extinguishers
 if(m.word==='ARMS'){gd(m.w-260,m.h-260,60,'#e8e4d8');for(const r2 of [45,30,15])G.strokeStyle='#c0392b',G.lineWidth=5,G.beginPath(),G.arc(m.w-260,m.h-260,r2,0,7),G.stroke()}   // a target on the wall
 if(m.word==='GUNS'){   // the key shop out front: a counter, the cutting machine, a pegboard of blanks; the curtain to the back
  const k=m.keys;gr(k.x,k.y,k.w,k.h,'#6a4a2a');gr(k.x+30,k.y+20,90,50,'#3a6a8a');gd(k.x+75,k.y+45,14,'#c0c4c8');
  gr(wl,720,60,360,'#8a6a42');for(let i=0;i<40;i++)gl([[wl+12+(i%3)*16,740+Math.floor(i/3)*26],[wl+18+(i%3)*16,752+Math.floor(i/3)*26]],'#d4b106',4);
  gt('चाबी · DUPLICATE KEYS · ₹50',k.x+k.w/2,k.y-20,18,'#e8dcc0');
  for(let a=700;a<900;a+=20)gr(a,660,14,34,['#8a2a2a','#a83a2a'][a/20%2]);   // the curtain
  for(const [bx,by] of [[400,350],[1200,350],[800,900]])gd(bx,by,180,'rgba(255,220,150,.06)')}   // bare bulbs
 else if(m.word==='KATTA')for(const [bx,by] of [[400,350],[900,500]])gd(bx,by,200,'rgba(255,220,150,.06)');
 for(const q of m.walls)gr(q.x,q.y,q.w,q.h,'#2a2622');
 gr(0,0,m.w,wl,'#2a2622');gr(0,0,wl,m.h,'#2a2622');gr(m.w-wl,0,wl,m.h,'#2a2622');gr(0,m.h-wl,m.door.l,wl,'#2a2622');gr(m.door.r,m.h-wl,m.w-m.door.r,wl,'#2a2622');
 gr(m.door.l,m.h-wl,m.door.r-m.door.l,wl,m.word==='ARMS'?'#9ab':'#55595d');   // the way out
 if(atCounter()&&!paused){const name=m.keeper==='SHARMA'?'SHARMA JI':nice(m.keeper).toUpperCase();gr(c.x+c.w/2-170,c.y+c.h+30,340,40,'rgba(0,0,0,.78)');gt(`${K('E')}: TALK TO ${name}`,c.x+c.w/2,c.y+c.h+58,20,'#ffe7a8')}}
function shopScene(t){
 const now=performance.now();moveKeeper(paused?0:Math.min(.05,(now-(shopScene.at||now))/1000));shopScene.at=now;
 walk();followShop(false);const wt=(paused||performance.now())/1000;
 base('#100d0b');x.save();x.translate(-camX,-camY);G=x;drawShopInside(wt);x.restore();G=null;
 drawPlayer();
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw()}cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
