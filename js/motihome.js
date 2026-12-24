// Your house on Moti Tapu, inside. Walk into the front door of YOUR HOUSE (the blue roof, top left of the island, js/island.js)
// and you are in: its own area ('motihome'), one big room. Bed, kitchen, dining table, a lounge with a TV, a gun rack and
// a safe. E at the bed sleeps you back to full health. Leave through the doorway at the bottom.
const PAD={w:1500,h:1000,wall:40,door:{l:640,r:860},spawn:{x:750,y:900}};
{const p=PAD;p.bed={x:90,y:80,w:300,h:420};p.side={x:410,y:90,w:90,h:90};p.wardrobe={x:560,y:44,w:260,h:90};
 p.counter={x:950,y:44,w:506,h:110};p.fridge={x:1346,y:170,w:110,h:130};
 p.table={x:1050,y:420,w:260,h:160};p.chairs=[{x:1090,y:360,w:60,h:50},{x:1210,y:360,w:60,h:50},{x:1090,y:590,w:60,h:50},{x:1210,y:590,w:60,h:50}];
 p.sofa={x:60,y:590,w:110,h:300};p.coffee={x:290,y:680,w:140,h:110};p.tv={x:580,y:640,w:44,h:190};
 p.rack={x:1376,y:540,w:80,h:270};p.safe={x:1330,y:840,w:120,h:120};p.rug={x:200,y:580,w:340,h:320};
 p.plants=[{x:880,y:100},{x:520,y:930},{x:980,y:930}];
 p.solids=[p.bed,p.side,p.wardrobe,p.counter,p.fridge,p.table,...p.chairs,p.sofa,p.coffee,p.tv,p.rack,p.safe]}
const padHouse=()=>ISL.homes[0];
const nearLocker=()=>{const q=PAD.rack;return area==='motihome'&&Math.hypot(P.x-Math.max(q.x,Math.min(P.x,q.x+q.w)),P.y-Math.max(q.y,Math.min(P.y,q.y+q.h)))<R+60};   // the gun locker: E opens the old trunk's storage screen (js/guns.js)
function padBlocked(a,b,r=R){const p=PAD,wl=p.wall;
 if(a<wl+r||a>p.w-wl-r||b<wl+r)return true;
 if(b>p.h-wl-r&&!(a>p.door.l+r&&a<p.door.r-r))return true;   // the front wall, except the doorway
 if(b>p.h+60)return true;
 const rr=q=>Math.hypot(a-Math.max(q.x,Math.min(a,q.x+q.w)),b-Math.max(q.y,Math.min(b,q.y+q.h)))<r;
 return p.solids.some(rr)||p.plants.some(q=>Math.hypot(a-q.x,b-q.y)<34+r)}
function followPad(snap){const p=PAD,f=tour?{x:(P.x+tour.b.x)/2,y:(P.y+tour.b.y)/2+120}:P,tx=Math.max(0,Math.min(p.w-W,f.x-W/2)),ty=Math.max(0,Math.min(p.h-H,f.y-H/2));   // on the tour: you and Bunty both
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
// ---------- in and out ----------
function padDoorOutside(){const h=padHouse(),dy=h.y+h.h/2;return P.x<h.x+h.w+R+16&&P.x>h.x+h.w&&Math.abs(P.y-dy)<55}
function islandDoorCheck(){if(padDoorOutside())goThrough('motihome');else if(academyDoorOutside())goThrough('academy')}   // or the Crime Academy (js/academy.js)   // walk into your own front door
function padArrive(){const p=PAD;P.x=p.spawn.x;P.y=p.spawn.y;dir=-Math.PI/2;followPad(true);
 if(!save.padSeen&&save.padTour){save.padSeen=1;writeSave();setTimeout(()=>{if(area==='motihome')think('My own place. Bunty was not joking.',3000)},500)}}
function wakeAtPad(){   // knocked out anywhere off the island once you have moved here: you wake up in your own bed
 if(area==='locker')lockerLeave();if(area==='station')ride=null;doorFade=null;
 area='motihome';held.clear();target=null;lastStep=performance.now();koAt=performance.now()-300;   // straight to black: no peek at the bedroom first
 const b=PAD.bed;P.x=b.x+b.w+R+40;P.y=b.y+b.h/2+40;dir=Math.PI;followPad(true);
 save.area=area;save.pos=herePos();saveGame();
 setTimeout(()=>{if(area==='motihome')think('Woke up in my own bed on Moti Tapu. The crew must have brought me home.',3800)},2600)}
function padOutside(){const h=padHouse();P.x=h.x+h.w+R+70;P.y=h.y+h.h/2;dir=0;followIsland(true)}   // back out onto the doorstep
function padDoorCheck(){const p=PAD;if(P.y>p.h-p.wall-R-6&&P.x>p.door.l&&P.x<p.door.r)goThrough('island')}
// ---------- the bed: E to sleep ----------
let sleptAt=-1e9;
const nearBed=()=>{if(area!=='motihome'||driving)return false;const b=PAD.bed;return P.x>b.x-30&&P.x<b.x+b.w+R+60&&P.y>b.y-30&&P.y<b.y+b.h+R+60};
function padBedE(){if(!nearBed())return false;sleptAt=performance.now();held.clear();hp=maxHp();save.hp=hp;writeSave();
 setTimeout(()=>think('Slept like a king. Full health.',2600),1200);return true}
// ---------- drawing ----------
function drawPad(t){const p=PAD,wl=p.wall;
 gr(0,0,p.w,p.h,'#9a7048');for(let y=0;y<p.h;y+=50){gr(0,y,p.w,3,'rgba(60,35,15,.3)');for(let x0=(y/50%2)*120;x0<p.w;x0+=240)gr(x0,y,3,50,'rgba(60,35,15,.25)')}   // wooden floor
 gr(900,40,580,330,'#d8d2c4');G.strokeStyle='rgba(0,0,0,.08)';G.lineWidth=2;for(let x0=900;x0<p.w;x0+=60)for(let y0=40;y0<370;y0+=60)G.strokeRect(x0,y0,60,60);   // kitchen tiles
 for(const wx of [180,620,1180])gp([[wx,40],[wx+160,40],[wx+260,330],[wx+60,330]],'rgba(255,235,180,.12)');   // sunlight from the windows
 const r=p.rug;gr(r.x,r.y,r.w,r.h,'#8a2f3a');gr(r.x+18,r.y+18,r.w-36,r.h-36,'#a8434e');G.strokeStyle='#e8c070';G.lineWidth=4;G.strokeRect(r.x+34,r.y+34,r.w-68,r.h-68);   // the rug
 const b=p.bed;gr(b.x+12,b.y+14,b.w,b.h,'rgba(0,0,0,.25)');gr(b.x,b.y,b.w,b.h,'#5a3a22');gr(b.x+14,b.y+14,b.w-28,b.h-28,'#f2ede0');
 gr(b.x+30,b.y+30,b.w/2-40,80,'#fffaf0');gr(b.x+b.w/2+10,b.y+30,b.w/2-40,80,'#fffaf0');gr(b.x+14,b.y+150,b.w-28,b.h-164,'#2e8a4a');gr(b.x+14,b.y+150,b.w-28,22,'#38a057');   // the syndicate's green blanket
 const sd=p.side;gr(sd.x,sd.y,sd.w,sd.h,'#6a4a2a');gd(sd.x+sd.w/2,sd.y+sd.h/2,26,'#f1d58a');gd(sd.x+sd.w/2,sd.y+sd.h/2,70,'rgba(255,220,140,.1)');   // a lamp
 const wd=p.wardrobe;gr(wd.x,wd.y,wd.w,wd.h,'#4a3020');gr(wd.x+wd.w/2-2,wd.y,4,wd.h,'#2a1a10');gd(wd.x+wd.w/2-14,wd.y+wd.h/2,5,'#d8b860');gd(wd.x+wd.w/2+14,wd.y+wd.h/2,5,'#d8b860');
 const c=p.counter;gr(c.x,c.y,c.w,c.h,'#6a6058');gr(c.x,c.y+c.h-16,c.w,16,'#4a4038');for(const [bx,by] of [[c.x+60,c.y+40],[c.x+130,c.y+40],[c.x+60,c.y+80],[c.x+130,c.y+80]])gd(bx,by,20,'#2a2a2a'),gd(bx,by,10,'#4a4a4a');   // the stove
 gr(c.x+250,c.y+20,140,70,'#a8b4bc');gr(c.x+262,c.y+30,116,50,'#7a8a94');gd(c.x+320,c.y+24,6,'#ccc');   // the sink
 const fr=p.fridge;gr(fr.x,fr.y,fr.w,fr.h,'#e8ecee');gr(fr.x+8,fr.y+8,fr.w-16,fr.h-16,'#f6f8f8');gr(fr.x+fr.w-18,fr.y+20,6,40,'#9aa4aa');
 const tb=p.table;for(const ch of p.chairs)gr(ch.x,ch.y,ch.w,ch.h,'#5a3a22');gr(tb.x+10,tb.y+12,tb.w,tb.h,'rgba(0,0,0,.25)');gr(tb.x,tb.y,tb.w,tb.h,'#7a5434');
 gd(tb.x+tb.w/2,tb.y+tb.h/2,30,'#e8e0d0');gd(tb.x+tb.w/2,tb.y+tb.h/2,18,'#d0602a');gd(tb.x+60,tb.y+50,16,'#fff');gd(tb.x+tb.w-60,tb.y+tb.h-50,16,'#fff');   // dal and two plates
 const so=p.sofa;gr(so.x+10,so.y+12,so.w,so.h,'rgba(0,0,0,.25)');gr(so.x,so.y,so.w,so.h,'#2f4f6a');gr(so.x+34,so.y+20,so.w-44,so.h-40,'#3f6f9a');gr(so.x+44,so.y+30,so.w-60,(so.h-60)/2-6,'#4a7fae');gr(so.x+44,so.y+so.h/2+6,so.w-60,(so.h-60)/2-6,'#4a7fae');
 const cf=p.coffee;gr(cf.x,cf.y,cf.w,cf.h,'#5a3a22');gr(cf.x+20,cf.y+30,50,34,'#e8e0d0');gd(cf.x+100,cf.y+70,12,'#c0392b');   // a newspaper, a cup of chai
 const tv=p.tv;gr(tv.x,tv.y,tv.w,tv.h,'#2a2a2a');gr(tv.x-14,tv.y+10,14,tv.h-20,'#111');gr(tv.x-12,tv.y+14,6,tv.h-28,`rgba(110,170,230,${.5+.25*Math.sin(t*3)})`);   // the TV, on
 const rk=p.rack;gr(rk.x+10,rk.y+10,rk.w,rk.h,'rgba(0,0,0,.3)');gr(rk.x,rk.y,rk.w,rk.h,'#2f3a33');gr(rk.x+8,rk.y+8,rk.w-16,rk.h-16,'rgba(150,190,200,.35)');   // the gun locker: steel, a glass front
 const inL=(save.stash||[]).filter(id=>ownsGun(id));inL.forEach((id,k)=>{const yy=rk.y+30+k*Math.min(56,(rk.h-50)/Math.max(1,inL.length));gr(rk.x+14,yy,rk.w-28,10,'#1e1f22');gr(rk.x+14,yy+8,14,14,'#6a4a2a')});   // whatever guns are in it
 gr(rk.x,rk.y+rk.h/2-4,8,8,'#d8b860');gt('GUNS',rk.x+rk.w/2,rk.y-12,18,'rgba(255,244,214,.5)')
 const sf=p.safe;gr(sf.x+8,sf.y+8,sf.w,sf.h,'rgba(0,0,0,.3)');gr(sf.x,sf.y,sf.w,sf.h,'#3a3d40');gr(sf.x+10,sf.y+10,sf.w-20,sf.h-20,'#4a4e52');gd(sf.x+sf.w/2,sf.y+sf.h/2,20,'#8a8f94');gd(sf.x+sf.w/2,sf.y+sf.h/2,6,'#2a2a2a');   // the safe
 for(const q of p.plants){gd(q.x,q.y,30,'#8a4a2a');for(let k=0;k<6;k++){const a=k/6*Math.PI*2;ge(q.x+Math.cos(a)*22,q.y+Math.sin(a)*22,26,9,a,k%2?'#3f7a34':'#4f8f3f')}}
 gt('SYNDICATE',750,500,40,'rgba(255,240,200,.08)');
 // the walls, windows, and the doorway
 gr(0,0,p.w,wl,'#e8dcc0');gr(0,0,wl,p.h,'#e8dcc0');gr(p.w-wl,0,wl,p.h,'#e8dcc0');gr(0,p.h-wl,p.door.l,wl,'#e8dcc0');gr(p.door.r,p.h-wl,p.w-p.door.r,wl,'#e8dcc0');
 for(const wx of [180,620,1180])gr(wx,8,160,24,'#9ad0e8');
 gr(p.door.l-14,p.h-wl,14,wl,'#4a3020');gr(p.door.r,p.h-wl,14,wl,'#4a3020');gr(p.door.l,p.h-wl+10,p.door.r-p.door.l,wl-10,'rgba(255,230,170,.35)');   // light through the open door
 if(tour)person(tour.b.x,tour.b.y,tour.b.ang,BUNTY_LOOK,t,tour.b.moving);   // Bunty showing you round
 if(!paused&&!tour&&!salimCut){if(nearBed())gt(`${K('E')}: SLEEP`,b.x+b.w/2,b.y+b.h+60,26,'#7ff0ad');if(nearLocker())gt(`${K('E')}: GUN LOCKER`,rk.x-40,rk.y-46,24,'#7ff0ad')}}
function padScene(t){
 tourTick();walk();followPad(false);const wt=(paused||performance.now())/1000;
 base('#120e0a');x.save();x.translate(-camX,-camY);G=x;drawPad(wt);x.restore();G=null;
 drawPlayer();
 if(salimCut)salimCutHud();else{thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();combatHud();joyDraw()}cheatsDraw();
 const z=(performance.now()-sleptAt)/1000;if(z<1.8)shade(z<.6?z/.6:z<1.2?1:(1.8-z)/.6);   // eyes shut, eyes open
 story(t);doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
// ---------- the first time: Bunty shows you round ----------
// He leads you up from the jetty to your door (js/island.js), follows you in and walks you round, then leaves you to it. He
// moved your things over from Dharavi: your guns are in the gun locker now, and your old house there is gone (save.homeMoved).
let tour=null;   // {b: Bunty, seen: the line he last walked for}
const TOUR_LINES=()=>[
 ['BUNTY','Welcome home. All of this is yours now.',{b:{x:750,y:690},p:{x:750,y:820}}],
 ['YOU','This whole place? For me?'],
 ['BUNTY','Bed, kitchen, TV, the lot. A lot better than that tin box in Dharavi.',{b:{x:560,y:420},p:{x:650,y:560}}],
 ['BUNTY','And I brought your stuff from the other house. My boys packed up everything last night.'],
 ['YOU','You moved my stuff? What about my house?'],
 ['BUNTY','Gone. I gave the keys back to the landlord. You live here now, and nobody comes looking for you on Moti Tapu.'],
 ['BUNTY','Your guns were in that old trunk. Now they are in your gun locker, here.',{b:{x:1290,y:700},p:{x:1180,y:780}}],
 ['BUNTY','Walk up to it and press E. Put them in, take them out, same as before.'],
 ['BUNTY','The fridge is full, the TV works, and the bed: sleep in it and you wake up good as new.',{b:{x:1100,y:270},p:{x:990,y:330}}],
 ['BUNTY','Now rest. When the plan is ready, I will call you.',{b:{x:750,y:820},p:{x:750,y:690}}]];
function startTour(){held.clear();target=null;tour={b:{x:640,y:940,ang:-Math.PI/2,moving:false},seen:-1,go:null,pgo:null};
 salimCut={lines:TOUR_LINES(),i:0,at:performance.now()+900,end:endTour}}
function endTour(){save.padTour=1;moveHome();tour.go={x:750,y:PAD.h+40};tour.pgo=null;tour.leaving=1;   // he lets himself out
 setTimeout(()=>think('COMING SOON',6000),1500)}
function moveHome(){if(save.homeMoved)return;save.homeMoved=1;writeSave();oldHomePaint()}   // the Dharavi house is not yours any more
function oldHomePaint(){   // repaint it: locked up, or yours
 for(const id of [...tiles.keys()]){const [i,j]=id.split(',').map(Number);if(i*TILE<HOME.x+HOME.w+300&&(i+1)*TILE>HOME.x-300&&j*TILE<HOME.y+HOME.h+300&&(j+1)*TILE>HOME.y-300)tiles.delete(id)}
 if(V3.rebuild){V3.rebuild(HOME.x+HOME.w/2,HOME.y+HOME.h/2);V3.rebuild(OUTSIDE.x,OUTSIDE.y);V3.repaint({x:HOME.x-300,y:HOME.y-300,w:HOME.w+600,h:HOME.h+600})}}
function tourStep(o,to,v,dt){if(!to)return true;const d=Math.hypot(to.x-o.x,to.y-o.y);if(d<4){o.moving=false;return true}const s=Math.min(d,v*dt);o.ang=Math.atan2(to.y-o.y,to.x-o.x);o.x+=(to.x-o.x)/d*s;o.y+=(to.y-o.y)/d*s;o.moving=true;return false}
function tourTick(){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(tourTick.at||now))/1000);tourTick.at=now;
 if(area!=='motihome')return;
 if(!tour){if(!save.padTour&&save.motiTapu&&!salimCut&&!doorFade)startTour();return}
 if(salimCut&&salimCut.end===endTour&&salimCut.i!==tour.seen){tour.seen=salimCut.i;const g=salimCut.lines[salimCut.i][2];if(g){tour.go=g.b;tour.pgo=g.p}}   // a new line: where he walks you to
 const b=tour.b;if(tourStep(b,tour.go,200,dt)&&!tour.leaving)b.ang=Math.atan2(P.y-b.y,P.x-b.x);
 if(tour.leaving&&b.y>PAD.h-10){tour=null;return}
 if(tour.pgo){const was={x:P.x,y:P.y};tourStep(P,tour.pgo,210,dt);if(P.x!==was.x||P.y!==was.y){dir=Math.atan2(P.y-was.y,P.x-was.x);movedAt=now}else dir=Math.atan2(b.y-P.y,b.x-P.x)}}
