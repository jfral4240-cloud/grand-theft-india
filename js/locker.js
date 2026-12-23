// The syndicate's car locker, and Scooter Bros.
// Salim's shed has a second shutter, the green one east of his (CHOP.door2 in js/country.js): behind it is the crew's own
// garage. Drive a car in, leave it in a bay and it is kept (save.locker) until you drive it out again. Or, from anywhere
// on the streets, open the Scooter Bros app: pick a car, pay the fee, and one of Salim's nephews drives it to you. The
// wait is worked out from how far you are from the yard, but never more than 30 seconds.
const LOCKER={w:2400,h:1600,wall:40,door:{l:1000,r:1400},spawn:{x:1200,y:1470},bays:[],max:16};
{const L=LOCKER;for(let i=0;i<8;i++)L.bays.push({x:100+i*275,y:90,w:240,h:470,n:i+1});   // a row of eight along the back wall
 for(let i=0;i<4;i++)L.bays.push({x:70+i*230,y:1080,w:210,h:470,n:9+i});                   // four each side of the shutter
 for(let i=0;i<4;i++)L.bays.push({x:1430+i*230,y:1080,w:210,h:470,n:13+i})}
const stored=()=>save.locker||(save.locker=[]);
const lockerOutside=()=>{const D=CHOP.door2;return{x:D.x+D.w/2,y:D.y+(driving?driving.l/2+80:R+90),dir:Math.PI/2}};
const lockerCar=c=>({k:c.k,l:c.l,w:c.w,col:c.col,mod:c.mod,tuk:c.tuk,cop:c.cop,hp:Math.round(c.hp??100),x:Math.round(c.x),y:Math.round(c.y),ang:c.ang,reg:1});   // reg: registered with the crew (see the end of this file)
function valetUndo(){if(save.valet&&!valet){stored().push(save.valet);save.valet=null;writeSave()}}   // the page closed while a car was on its way: it never left the locker
function lockerLoad(){valetUndo();for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].zone==='locker')PARKED.splice(i,1);   // the cars in the locker, out of the save
 for(const s of stored())PARKED.push({...s,reg:1,free:1,empty:1,v0:0,zone:'locker',wrecked:(s.hp??100)<=0})}
function lockerLeave(){lockerSave();for(let i=PARKED.length-1;i>=0;i--)if(PARKED[i].zone==='locker')PARKED.splice(i,1)}   // they stay in the save, not out on the streets
function lockerSave(){save.locker=PARKED.filter(c=>c.zone==='locker'&&!c.junker).map(lockerCar);writeSave()}
function lockerSnap(c){const b=LOCKER.bays.find(b=>inside(c.x,c.y,b));   // left in a bay: straightened up in it
 if(b){const ang=Math.sin(c.ang)<0?-Math.PI/2:Math.PI/2,o={x:b.x+b.w/2,y:b.y+b.h/2};if(!wallAt(o.x,o.y,ang,c)&&!carAt(o.x,o.y,ang,c)){c.x=o.x;c.y=o.y;c.ang=ang}}
 lockerSave()}
function lockerBlocked(a,b,r=R){const g=LOCKER,wl=g.wall;
 if(a<wl+r||a>g.w-wl-r||b<wl+r)return true;
 if(b>g.h-wl-r&&!(a>g.door.l+r&&a<g.door.r-r))return true;   // the front wall, except the shutter
 return b>g.h+60}
function followLocker(snap){const g=LOCKER,tx=Math.max(0,Math.min(g.w-W,P.x-W/2)),ty=Math.max(0,Math.min(g.h-H,P.y-H/2));
 if(snap){camX=tx;camY=ty}else{camX+=(tx-camX)*.2;camY+=(ty-camY)*.2}camX=Math.round(camX*S)/S;camY=Math.round(camY*S)/S}
function lockerArrive(){const g=LOCKER;lockerLoad();   // just inside the shutter, facing in
 if(driving){driving.x=g.spawn.x;driving.y=g.h-g.wall-driving.l/2-60;driving.ang=-Math.PI/2;driving.v0=0;driving.zone='locker';P.x=driving.x;P.y=driving.y}
 else{P.x=g.spawn.x;P.y=g.spawn.y;dir=-Math.PI/2}
 followLocker(true);
 if(!save.lockerSeen){save.lockerSeen=1;writeSave();setTimeout(()=>{if(area==='locker')think(driving?'Our locker. Park it in a bay and get out: it stays here.':'Our locker. Every car in here is ours.',3200)},500)}}
function lockerDoorCheck(){const g=LOCKER,reach=driving?driving.l/2-20:R;   // back out through the shutter
 if(P.y>g.h-g.wall-reach-6&&P.x>g.door.l&&P.x<g.door.r){lockerSave();goThrough('dharavi')}}
const lockerPlace=()=>'OUTSKIRTS · SYNDICATE CAR LOCKER';
// ---------- drawing the locker ----------
function drawLockerInside(t){const g=LOCKER,wl=g.wall;
 gr(0,0,g.w,g.h,'#3b3d3f');for(let i=0;i<60;i++)ge(rnd(i)*g.w,rnd(i+.3)*g.h,40+rnd(i+.6)*60,20+rnd(i+.9)*30,0,'rgba(15,15,15,.22)');   // concrete and old oil
 for(let x0=0;x0<g.w;x0+=300)gr(x0,0,3,g.h,'rgba(0,0,0,.12)');
 gr(0,560,g.w,520,'#34363a');   // the aisle, worn smooth
 for(let x0=150;x0<g.w-100;x0+=240)gr(x0,815,120,12,'rgba(230,200,60,.5)');   // its centre line
 // the syndicate's mark on the floor: a green flag in a ring
 G.save();G.translate(g.w/2,820);G.strokeStyle='rgba(70,160,90,.45)';G.lineWidth=14;G.beginPath();G.arc(0,0,150,0,7);G.stroke();
 gl([[-50,90],[-50,-90]],'rgba(70,160,90,.5)',12,'round');gp([[-44,-90],[70,-60],[-44,-28]],'rgba(70,160,90,.5)');G.restore();
 gt('SYNDICATE',g.w/2,1010,40,'rgba(70,160,90,.55)');
 for(const b of g.bays){G.strokeStyle='rgba(235,235,225,.7)';G.lineWidth=8;G.beginPath();   // painted bays, open to the aisle
  if(b.y<500){G.moveTo(b.x,b.y+b.h);G.lineTo(b.x,b.y);G.lineTo(b.x+b.w,b.y);G.lineTo(b.x+b.w,b.y+b.h)}
  else{G.moveTo(b.x,b.y);G.lineTo(b.x,b.y+b.h);G.lineTo(b.x+b.w,b.y+b.h);G.lineTo(b.x+b.w,b.y)}G.stroke();
  gt(String(b.n),b.x+b.w/2,b.y<500?b.y+b.h-24:b.y+44,30,'rgba(235,235,225,.45)')}
 for(let i=0;i<4;i++){const bx=500+i*500;gd(bx,300,120,'rgba(255,245,200,.05)')}   // strip lights
 gr(0,0,g.w,wl,'#1f2123');gr(0,0,wl,g.h,'#1f2123');gr(g.w-wl,0,wl,g.h,'#1f2123');gr(0,g.h-wl,g.door.l,wl,'#1f2123');gr(g.door.r,g.h-wl,g.w-g.door.r,wl,'#1f2123');
 gr(g.door.l,g.h-wl,g.door.r-g.door.l,wl,'#3f7a4f');for(let x0=g.door.l;x0<g.door.r;x0+=20)gr(x0,g.h-wl,6,wl,'rgba(0,0,0,.3)');   // the green shutter, rolled up
 for(let i=0;i<10;i++)gr(40+16,620+i*42,22,30,'#2a2a2a'),gd(40+27,628+i*42,5,'#d8b860');   // key hooks on the side wall
 const n=stored().length;gt(`${n} / ${g.max} STORED`,g.w/2,g.h-80,26,'rgba(255,244,214,.55)')}
function lockerScene(t){
 walk();followLocker(false);const wt=(paused||performance.now())/1000;
 base('#141414');x.save();x.translate(-camX,-camY);G=x;drawLockerInside(wt);drawVehicles(wt);
 if(driving&&!paused){const b=LOCKER.bays.find(b=>inside(driving.x,driving.y,b));if(b)gt(`${K('E')}: LEAVE IT HERE`,driving.x,driving.y-driving.l/2-40,22,'#7ff0ad')}
 x.restore();G=null;
 drawPlayer();
 thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();vehicleHud();combatHud();joyDraw();valetHud();cheatsDraw();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
// ---------- Scooter Bros: your car, brought to you ----------
let valet=null;   // {car, eta, left, fee} on its way; then .c (the car driving up) and .rider (the driver scooting off)
const VALET_MAX=30;
const carName=c=>c.mod?modOf(c).name:({car:'Car',taxi:'Taxi',bike:'Bike',auto:'Auto rickshaw'}[c.k]||'Car');
function valetQuote(){const D=CHOP.door2,d=Math.hypot(P.x-(D.x+D.w/2),P.y-(D.y+300)),m=d/20;   // metres from the yard
 return{m,eta:Math.min(VALET_MAX,Math.max(5,Math.round(4+m/25))),fee:Math.round((250+m*.6)/50)*50}}
function valetOrder(i){const L=stored(),c=L[i];if(!c)return;
 if(valet){ph.err='A driver is already on the way.';return}
 if(area==='locker'){ph.err='It is right here. Just get in.';return}
 if(area!=='dharavi'){ph.err='The driver needs a street. Go outside.';return}
 const q=valetQuote();if((save.money||0)<q.fee){ph.err=`Not enough in BuckMe (₹${q.fee}).`;return}
 save.money-=q.fee;save.txns=save.txns||[];save.txns.push({to:'SCOOTER BROS',amt:q.fee,at:Date.now()});
 L.splice(i,1);save.valet=c;writeSave();valet={car:c,eta:q.eta,left:q.eta,fee:q.fee};closePhone();
 think(`Scooter Bros: "On the way, boss! ${q.eta} seconds."`,3000)}
function valetTick(){const now=performance.now(),dt=paused?0:Math.min(.05,(now-(valetTick.at||now))/1000);valetTick.at=now;
 valetUndo();
 if(!valet||!dt)return;
 if(valet.rider){const r=valet.rider;r.p+=dt;r.x+=Math.cos(r.ang)*300*dt;r.y+=Math.sin(r.ang)*300*dt;if(r.p>2.6||area!=='dharavi')valet=null;return}   // off he goes
 if(valet.c){const c=valet.c;valet.p=Math.min(1,valet.p+dt/valet.dur);const e=1-(1-valet.p)**2;   // driving up and braking
  c.x=valet.from.x+(valet.to.x-valet.from.x)*e;c.y=valet.from.y+(valet.to.y-valet.from.y)*e;c.v0=(1-valet.p)*500;
  if(valet.p>=1)valetHandOver(c);return}
 valet.left-=dt;if(valet.left<=0&&area==='dharavi'&&!doorFade)valetArrive()}
function valetSpot(c){   // somewhere clear near you with a straight run-up behind it
 for(let r=260;r<=900;r+=80)for(let k=0;k<12;k++){const a=k/12*Math.PI*2+r*.01,x0=P.x+Math.cos(a)*r,y0=P.y+Math.sin(a)*r;
  for(const ang of [0,Math.PI/2,Math.PI,-Math.PI/2]){if(wallAt(x0,y0,ang,c)||carAt(x0,y0,ang,c)||inCar(P.x,P.y,{...c,free:1,x:x0,y:y0,ang},R+20))continue;
   let back=0;for(let s=60;s<=720;s+=60){if(wallAt(x0-Math.cos(ang)*s,y0-Math.sin(ang)*s,ang,c))break;back=s}
   if(back>=360)return{x:x0,y:y0,ang,back}}}
 const f=freeSpot(P.x+260,P.y,(a,b)=>wallAt(a,b,0,c));return{x:f.x,y:f.y,ang:0,back:0}}
function valetArrive(){const s=valetSpot(valet.car),ca=Math.cos(s.ang),sa=Math.sin(s.ang);
 const c={...valet.car,reg:1,free:1,empty:0,shirt:'#ff9f0a',v0:500,zone:'dharavi',x:s.x-ca*s.back,y:s.y-sa*s.back,ang:s.ang,coming:1,wrecked:(valet.car.hp??100)<=0};
 PARKED.push(c);save.valet=null;writeSave();Object.assign(valet,{c,from:{x:c.x,y:c.y},to:{x:s.x,y:s.y},p:0,dur:Math.max(.3,s.back/420)})}
function valetHandOver(c){c.coming=0;c.empty=1;c.v0=0;   // the driver hops out on the side away from you and scoots off
 const side=(c.k==='bike'?50:c.w/2+40),sd=(-(P.x-c.x)*Math.sin(c.ang)+(P.y-c.y)*Math.cos(c.ang))>0?-1:1;
 const rx=c.x-Math.sin(c.ang)*side*sd,ry=c.y+Math.cos(c.ang)*side*sd;
 valet.rider={x:rx,y:ry,ang:Math.atan2(ry-P.y,rx-P.x),p:0};
 think(`Scooter Bros: "Your ${carName(c).toLowerCase()}, boss. Keys are in it. Five stars!"`,3200)}
function valetDraw(t){if(V3.recording)return V3.live.valet(t);if(!valet||area!=='dharavi')return;const r=valet.rider;if(!r)return;   // the driver on his kick scooter
 G.save();G.globalAlpha=cl((2.6-r.p)/.6);G.translate(r.x,r.y);G.rotate(r.ang);
 gr(-26,-7,52,14,'#2a2a2a');gd(-26,0,7,'#111');gd(26,0,7,'#111');gl([[24,0],[30,0]],'#ff9f0a',6);gl([[30,-16],[30,16]],'#ddd',4,'round');G.restore();
 G.save();G.globalAlpha=cl((2.6-r.p)/.6);person(r.x,r.y,r.ang,{shirt:'#ff9f0a',hair:'#17110d',v:0,ph:0},t,false);G.restore()}
function valetHud(){if(!valet||valet.c||screen!=='game')return;   // the countdown, top middle
 const txt=`SCOOTER BROS · ${carName(valet.car).toUpperCase()} · ${Math.max(0,Math.ceil(valet.left))}s`;x.font='bold 17px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*2+30;
 rect(640-w/2,GAP,w,36,'rgba(0,0,0,.65)');rect(640-w/2,GAP+33,w*cl(valet.left/valet.eta),3,'#ff9f0a');
 disc(640-w/2+GAP+8,GAP+18,8,'#ff9f0a');label(txt,640-w/2+GAP+24,GAP+24,17,'#ffd08a','left')}
function scooterIcon(cx,cy){rr(cx-36,cy-36,72,72,18,'#ff9f0a');   // the app icon: a kick scooter
 line([[cx-20,cy+14],[cx+16,cy+14]],'#fff',6);line([[cx+16,cy+14],[cx+10,cy-18]],'#fff',5);line([[cx+2,cy-18],[cx+18,cy-18]],'#fff',5);
 disc(cx-20,cy+16,7,'#fff');disc(cx+18,cy+16,7,'#fff');disc(cx-20,cy+16,3,'#ff9f0a');disc(cx+18,cy+16,3,'#ff9f0a')}
function valetScreen(s,y,T){const L=stored();   // the app: what is in the locker, what it costs to have it brought, how long
 rect(s.x,y-8,s.w,s.h-(y-8-s.y),'#fff3e0');
 if(valet){label('Driver on the way',s.x+s.w/2,y+50,19,'#c26a00');label(carName(valet.car),s.x+s.w/2,y+78,15,T.sub);
  label(valet.c?'Arriving now':Math.max(0,Math.ceil(valet.left))+'s',s.x+s.w/2,y+130,44,'#ff9f0a');return}
 if(!L.length){label('Your locker is empty',s.x+s.w/2,y+60,17,T.sub);label('Park cars in the green-shutter',s.x+s.w/2,y+90,12,T.sub);label("locker in Salim's yard.",s.x+s.w/2,y+106,12,T.sub);return}
 const out=area!=='dharavi',q=valetQuote();
 label(ph.err||(out?'Go outside to order':`₹${q.fee} · arrives in ${q.eta}s`),s.x+s.w/2,y+18,13,ph.err?'#c0392b':'#c26a00');
 const row=50,y0=y+30,max=Math.floor((s.y+s.h-8-y0)/row),first=Math.max(0,Math.min(ph.sel-max+1,L.length-max));
 L.slice(first,first+max).forEach((c,k)=>{const i=first+k,yy=y0+k*row,r={x:s.x+6,y:yy,w:s.w-12,h:row-6},on=i===ph.sel;
  rr(r.x,r.y,r.w,r.h,10,on?'#ff9f0a':'#fff');rr(r.x+10,r.y+10,24,24,6,c.col||'#888',on?'#fff':'#ccc',2);
  label(carName(c),r.x+44,r.y+20,15,on?'#fff':T.fg,'left');label(`${c.k==='bike'?'Bike':c.k==='auto'?'Auto':'Car'} · ${c.hp??100}% condition`,r.x+44,r.y+36,11,on?'#fff3e0':T.sub,'left');
  label(out?'':'₹'+q.fee,r.x+r.w-10,r.y+27,14,on?'#fff':'#c26a00','right');
  phHit(r,()=>{ph.sel=i;phoneSelect()})})}
// ---------- registered cars stay where you park them ----------
// Every car that has been in the locker (a car you drove in, one bought from FILMI MOTORS, one Scooter Bros brought you)
// is registered with the crew: c.reg. Park one anywhere out on the streets and it is still standing there after you
// reload (save.street), until you drive it again, put it back in the locker, sell it, or it burns.
let regReady=false,regAt=0;
function regSync(){if(!regReady)return;
 const list=PARKED.filter(c=>c.reg&&zoneOf(c)==='dharavi'&&!c.burnt&&!c.junker);
 const rec=list.map(c=>{c.regId=c.regId||Math.random().toString(36).slice(2,9);return{...lockerCar(c),id:c.regId}}),j=JSON.stringify(rec);
 if(j!==JSON.stringify(save.street||[])){save.street=rec;writeSave()}}
{const e0=exitVehicle;exitVehicle=function(q){e0(q);regSync()}}
{const g0=getIn;getIn=function(c){g0(c);regSync()}}
{const v0=valetHandOver;valetHandOver=function(c){v0(c);regSync()}}
{const r0=restoreRide;restoreRide=function(){r0();regReady=true;   // after a reload: the registered cars are back where you left them
 for(const s of save.street||[]){if(driving&&driving.regId===s.id)continue;const {id,...q}=s;PARKED.push({...q,free:1,empty:1,v0:0,zone:'dharavi',wrecked:(s.hp??100)<=0,reg:1,regId:id})}}}
(function regTick(now){if(now-regAt>4000){regAt=now;if(typeof screen!=='undefined'&&screen==='game')regSync()}requestAnimationFrame(regTick)})(0);   // pushed about, shot at or blown up while parked
