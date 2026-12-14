// Cheats: a panel you can pull up while playing (the game keeps running). Needs debug mode (type //dev on the title screen).
// It is a little desktop-style window: drag it by its title bar; the red light closes it, yellow minimises it to a tab
// under the pause button (click the tab to bring it back), green puts it back where it started.
// Open or close it with the ` key, or from DEBUG in the pause menu. Number keys or clicks pick an option.
const cheats={stamina:false,roam:false};
let cheatsOpen=false;   // true while the window is open (not minimised or closed)
// where teleporting can take you
function freeSpot(x0,y0,test){for(let r=0;r<800;r+=20)for(let g=0;g<6.28;g+=.4){const px=x0+Math.cos(g)*r,py=y0+Math.sin(g)*r;if(!test(px,py))return{x:px,y:py}}return{x:x0,y:y0}}
const mid=r=>({x:r.x+r.w/2,y:r.y+r.h/2});   // the middle of a place (teleporting finds the nearest open spot)
const TELEPORTS=[   // [name, where, section, short name for the window]
 ['YOUR HOUSE',()=>save.homeMoved?{area:'motihome',...PAD.spawn}:{area:'house',x:250,y:225},'DHARAVI','Your house'],   // on Moti Tapu once you have moved
 ['OUTSIDE HOME',()=>({area:'dharavi',...OUTSIDE}),'DHARAVI','Outside home'],
 ['BAZAAR',()=>{const m=MARKET[Math.floor(MARKET.length/2)];return{area:'dharavi',x:m[0],y:m[1]}},'DHARAVI','Bazaar'],
 ['DHARAVI METRO',()=>({area:'dharavi',...stationOutside('metro')}),'DHARAVI','Dharavi Metro'],
 ['GUN SHOP',()=>({area:'dharavi',x:GUN_SHOP.x-GUN_SHOP.ux*60,y:GUN_SHOP.y-GUN_SHOP.uy*60}),'DHARAVI','Gun shop'],
 ['MASJID',()=>({area:'dharavi',x:MOSQUE.x+MOSQUE.w/2,y:MOSQUE.y+MOSQUE.h+60}),'DHARAVI','Masjid'],
 ['DHARAVI PLATFORMS',()=>({area:'station',station:'metro',x:1300,y:250}),'STATIONS','Dharavi Metro'],
 ['GOVANDI PLATFORM',()=>({area:'station',station:'govandi',x:1300,y:250}),'STATIONS','Govandi platform'],
 ['GOVANDI STATION',()=>({area:'dharavi',...stationOutside('govandi')}),'GOVANDI','Station (street)'],
 ['GOVANDI PHONE SHOP',()=>{const s=GOV.shops.find(s=>s.sellable);return{area:'dharavi',x:s.x+80,y:s.y}},'GOVANDI','Phone shop'],
 ['NANA-NANI PARK',()=>({area:'dharavi',...mid(GOV.park)}),'GOVANDI','Nana-Nani Park'],
 ['BEST DEPOT',()=>({area:'dharavi',...mid(GOV.depot)}),'GOVANDI','BEST depot'],
 ['BMC SCHOOL',()=>({area:'dharavi',...mid(GOV.school)}),'GOVANDI','BMC school'],
 ['HOUSING SOCIETY',()=>({area:'dharavi',...mid(GOV.plots[0])}),'GOVANDI','Housing society'],
 ['SALIM\'S YARD',()=>({area:'dharavi',...chopOutside()}),'OUTSKIRTS','Salim\'s yard'],
 ['COAST ROAD',()=>({area:'dharavi',x:33000,y:1780}),'OUTSKIRTS','Coast road'],
 ['JUHU BEACH',()=>({area:'dharavi',...stationOutside('mlJuhu')}),'MAINLAND','Juhu Beach'],
 ['APPA HEIGHTS',()=>({area:'dharavi',x:MAIN.appaGate.x-700,y:MAIN.appaGate.y}),'MAINLAND','Appa Heights'],
 ['FILMI NAGAR',()=>({area:'dharavi',...MAIN.tp.filmi}),'MAINLAND','Filmi Nagar'],
 ['LITTLE BENGALURU',()=>({area:'dharavi',...MAIN.tp.blr}),'MAINLAND','Bengaluru'],
 ['HIMSHIKHAR LODGE',()=>{const d=lodgeDesk();return{area:'dharavi',x:d.x,y:d.y+40}},'MAINLAND','Trail lodge'],
 ['BARFI GAON',()=>({area:'dharavi',x:BARFI.x+600,y:BARFI.y}),'MAINLAND','Barfi Gaon'],
 ['JARI MARI',()=>({area:'dharavi',...stationOutside('mlJari')}),'MAINLAND','Jari Mari'],
 ['BEHRAMPADA',()=>({area:'dharavi',...stationOutside('mlBehram')}),'MAINLAND','Behrampada'],
 ['UDYOG YARD',()=>({area:'dharavi',x:UDYOG.x+UDYOG.w/2,y:UDYOG.y+UDYOG.h-500}),'MAINLAND','Udyog Yard'],
 ['WORLI DOCK',()=>({area:'dharavi',...stationOutside('slWorli')}),'SOUTH','Worli Dock'],
 ['CRIME ACADEMY',()=>({area:'academy',...AC.spawn}),'MOTI TAPU','Crime Academy']];
function teleport(i){if(doorFade||screen!=='game')return;if(driving)exitVehicle(true);const d=TELEPORTS[i][1]();auto=null;held.clear();
 if(d.area==='station')save.station=d.station;
 if(area!==d.area||d.area==='station')enterArea(d.area);
 const spot=d.area==='dharavi'?freeSpot(d.x,d.y,(a,b)=>worldBlocked(a,b)):d.area==='station'?freeSpot(d.x,d.y,(a,b)=>stationBlocked(a,b)):{x:d.x,y:d.y};
 P.x=spot.x;P.y=spot.y;gatePrevY=null;if(area==='dharavi'&&(inMainland(P.x,P.y)||inSouth(P.x,P.y)))tpFree=true;   // Bunty's leash does not drag a teleport back (js/phone.js)
 if(area==='dharavi')follow(true);else if(area==='station')followStation(true);
 savePos();think('Teleported: '+TELEPORTS[i][0].toLowerCase()+'.',1800)}
// ---------- the options ----------
const SWITCHES=[['Infinite stamina',()=>cheats.stamina,()=>{cheats.stamina=!cheats.stamina}],['Free shopping',()=>freeShop,()=>{freeShop=!freeShop}],['Free roam (trains on, no Bunty)',()=>cheats.roam,()=>{cheats.roam=!cheats.roam}]];
const cheatItems=()=>[...SWITCHES.map(s=>[s[0],s[2]]),...TELEPORTS.map((tp,i)=>[tp[3],()=>teleport(i)])];
const CHEAT_KEYS='1234567890';
function cheatKey(k){const i=CHEAT_KEYS.indexOf(k);if(i>=0&&cheatItems()[i])cheatItems()[i][1]()}
// ---------- the window ----------
const CW={w:540,bar:38,pad:16,home:{x:W-GAP-540,y:GAP+50}};
const win={x:CW.home.x,y:CW.home.y,state:'closed',anim:null,drag:null};   // state: open, min, closed. anim: {kind, at}
const TAB={w:132,h:34,x:W-GAP-132,y:GAP+48};   // where a minimised window waits
const swY=i=>CW.bar+CW.pad+26+i*44;                                                     // switch rows (inside the window)
const tpTop=()=>swY(SWITCHES.length-1)+64;
// teleport buttons: three to a row, in sections (DHARAVI, STATIONS, GOVANDI), each section under its own heading
const TP_LAYOUT=(()=>{const bw=(CW.w-CW.pad*2-16)/3,rects=[],heads=[];let y=0,col=0,sec=null;
 TELEPORTS.forEach((tp,i)=>{if(tp[2]!==sec){if(col){y+=36;col=0}sec=tp[2];heads.push([sec,y+12]);y+=18}
  rects.push({x:CW.pad+col*(bw+8),y,w:bw,h:30});if(++col===3){col=0;y+=36}});
 if(col)y+=36;return{rects,heads,h:y}})();
const tpRect=i=>{const r=TP_LAYOUT.rects[i];return{...r,y:r.y+tpTop()}};
const winH=()=>tpTop()+TP_LAYOUT.h+CW.pad-10;   // everything in it
const viewH=()=>Math.max(CW.bar+160,Math.min(winH(),H-8-win.y));   // as much as fits on screen: the rest scrolls
const cheatMax=()=>Math.max(0,winH()-viewH());
function cheatScroll(d){win.scroll=Math.max(0,Math.min(cheatMax(),(win.scroll||0)+d))}
const LIGHTS=[['close','#ff5f57','#e0443e'],['min','#febc2e','#dea123'],['home','#28c840','#1aab29']];
const lightAt=i=>({x:22+i*24,y:CW.bar/2});
function anim(kind){win.anim={kind,at:performance.now()}}
function openCheats(){if(!debug)return;if(win.state==='open')return;anim(win.state==='min'?'restore':'open');win.state='open';cheatsOpen=true}
function closeCheats(){if(win.state!=='open')return;anim('close');win.state='closed';cheatsOpen=false;win.drag=null}
function minCheats(){if(win.state!=='open')return;anim('min');win.state='min';cheatsOpen=false;win.drag=null}
function toggleCheats(){if(!debug)return;win.state==='open'?closeCheats():openCheats()}
const inR=(px,py,r)=>px>=r.x&&px<=r.x+r.w&&py>=r.y&&py<=r.y+r.h;
function cheatHit(px,py){if(!debug||screen!=='game')return false;
 if(win.state==='min')return inR(px,py,TAB);
 return win.state==='open'&&inR(px,py,{x:win.x,y:win.y,w:CW.w,h:viewH()})}
function cheatTap(px,py){
 if(win.state==='min'){openCheats();return}
 const lx=px-win.x,ly0=py-win.y,ly=ly0<CW.bar?ly0:ly0+(win.scroll||0);   // below the title bar, the contents are scrolled
 for(let i=0;i<3;i++){const l=lightAt(i);if(Math.hypot(lx-l.x,ly-l.y)<11){[closeCheats,minCheats,()=>{win.x=CW.home.x;win.y=CW.home.y}][i]();return}}
 if(ly<CW.bar){win.drag={dx:lx,dy:ly};return}   // grab the title bar
 SWITCHES.forEach((s,i)=>{if(Math.abs(ly-swY(i))<20)s[2]()});
 TELEPORTS.forEach((_,i)=>{if(inR(lx,ly,tpRect(i)))teleport(i)})}
let cheatMouse={x:-1,y:-1};
c.addEventListener('pointermove',e=>{const d=pxr(),px=(e.clientX*d-ox)/S,py=(e.clientY*d-oy)/S;cheatMouse={x:px,y:py};
 if(win.drag){win.x=Math.max(0,Math.min(W-CW.w,px-win.drag.dx));win.y=Math.max(0,Math.min(H-CW.bar,py-win.drag.dy))}});
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,()=>win.drag=null);
// ---------- drawing ----------
function keycap(k,a,b){if(!k)return;rr(a,b-11,20,22,5,'rgba(255,255,255,.08)','rgba(255,255,255,.22)');label(k,a+10,b+5,12,'#cfd6d2')}
function windowBody(){cheatScroll(0);const h=viewH(),sc=win.scroll||0,mx=cheatMouse.x-win.x,my0=cheatMouse.y-win.y,over=!win.drag&&inR(cheatMouse.x,cheatMouse.y,{x:win.x,y:win.y,w:CW.w,h}),my=my0<CW.bar?-1e9:my0+sc;
 x.save();x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=30;x.shadowOffsetY=10;rr(0,0,CW.w,h,12,'#1e2124');x.restore();
 x.save();x.beginPath();x.roundRect(0,0,CW.w,h,12);x.clip();
 const g=x.createLinearGradient(0,0,0,CW.bar);g.addColorStop(0,'#3a3e43');g.addColorStop(1,'#2c3034');x.fillStyle=g;x.fillRect(0,0,CW.w,CW.bar);
 rect(0,CW.bar-1,CW.w,1,'#121416');x.restore();rr(.5,.5,CW.w-1,h-1,12,null,'rgba(255,255,255,.12)');
 const nearLights=over&&my0<CW.bar&&mx<90;
 LIGHTS.forEach(([id,col,edge],i)=>{const l=lightAt(i);x.beginPath();x.arc(l.x,l.y,7,0,7);x.fillStyle=col;x.fill();x.strokeStyle=edge;x.lineWidth=1;x.stroke();
  if(nearLights)label(['×','−','+'][i],l.x,l.y+(i===0?4.5:4.5),i===0?13:14,'rgba(60,20,10,.75)')});
 label('Cheats',CW.w/2,CW.bar/2+6,15,'#e6e8ea');
 x.save();x.beginPath();x.rect(0,CW.bar,CW.w,h-CW.bar);x.clip();x.translate(0,-sc);   // the contents, scrolled
 label('PLAYER',CW.pad,CW.bar+CW.pad+6,11,'#8a9096','left');
 SWITCHES.forEach(([name,on],i)=>{const y=swY(i),hov=over&&Math.abs(my-y)<20&&my>CW.bar;if(hov)rr(8,y-20,CW.w-16,40,8,'rgba(255,255,255,.05)');
  keycap(CHEAT_KEYS[i],CW.pad,y);label(name,CW.pad+32,y+5,15,'#e6e8ea','left');
  const v=on(),sx=CW.w-CW.pad-46;rr(sx,y-13,46,26,13,v?'#34c759':'#4a4f55');x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=3;
  x.beginPath();x.arc(v?sx+33:sx+13,y,10.5,0,7);x.fillStyle='#fff';x.fill();x.restore()});
 rect(CW.pad,tpTop()-24,CW.w-CW.pad*2,1,'rgba(255,255,255,.08)');
 label('TELEPORT',CW.pad,tpTop()-6,11,'#8a9096','left');
 for(const [h,y] of TP_LAYOUT.heads)label(h,CW.pad,tpTop()+y,10,'#5f666c','left');
 TELEPORTS.forEach((_,i)=>{const r=tpRect(i),hov=over&&inR(mx,my,r);
  rr(r.x,r.y,r.w,r.h,8,hov?'#0a84ff':'#2b2f33',hov?null:'rgba(255,255,255,.08)');
  keycap(CHEAT_KEYS[i+SWITCHES.length],r.x+8,r.y+r.h/2);label(TELEPORTS[i][3],r.x+(CHEAT_KEYS[i+SWITCHES.length]?34:12),r.y+r.h/2+5,13,hov?'#fff':'#e6e8ea','left')})
 x.restore();
 if(cheatMax()>0){const vis=h-CW.bar-8,th=Math.max(30,vis*vis/winH()),ty=CW.bar+4+(vis-th)*sc/cheatMax();rr(CW.w-9,ty,5,th,2.5,'rgba(255,255,255,.28)')}}   // a scroll bar
function cheatTab(){const any=cheats.stamina||freeShop||cheats.roam,hov=inR(cheatMouse.x,cheatMouse.y,TAB);
 x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=14;rr(TAB.x,TAB.y,TAB.w,TAB.h,10,hov?'#3a3e43':'#2c3034');x.restore();
 rr(TAB.x+.5,TAB.y+.5,TAB.w-1,TAB.h-1,10,null,'rgba(255,255,255,.14)');
 x.beginPath();x.arc(TAB.x+18,TAB.y+TAB.h/2,5,0,7);x.fillStyle=any?'#34c759':'#8a9096';x.fill();label('Cheats',TAB.x+32,TAB.y+TAB.h/2+5,14,'#e6e8ea','left')}
function cheatsDraw(){if(!debug||screen!=='game')return;
 const a=win.anim,k=a?ease(cl((performance.now()-a.at)/(a.kind==='min'||a.kind==='restore'?260:170))):1;if(a&&k>=1)win.anim=null;
 if(win.state==='min'&&(!a||a.kind!=='min'||k>=1))cheatTab();
 const showing=win.state==='open'||(a&&k<1&&(a.kind==='close'||a.kind==='min'));if(!showing)return;
 let s=1,al=1,tx=win.x,ty=win.y;const h=viewH();
 if(a&&k<1){const q=a.kind==='close'||a.kind==='min'?k:1-k;   // q: 0 = the window, 1 = gone
  if(a.kind==='open'||a.kind==='close'){s=1-.08*q;al=1-q}
  else{s=1-.8*q;al=1-.7*q;tx=win.x+(TAB.x+TAB.w/2-CW.w*s/2-win.x)*q;ty=win.y+(TAB.y+TAB.h/2-h*s/2-win.y)*q}}   // shrinks into the tab
 x.save();x.globalAlpha=al;
 if(!a||a.kind==='min'||a.kind==='restore')x.translate(tx,ty);else x.translate(win.x+CW.w*(1-s)/2,win.y+h*(1-s)/2);
 x.scale(s,s);windowBody();x.restore()}
