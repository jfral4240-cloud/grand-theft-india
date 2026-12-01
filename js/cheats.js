// Cheats: a panel you can pull up while playing (the game keeps running). Needs debug mode (type //dev on the title screen).
// Open or close it with the ` key, or from DEBUG in the pause menu. Number keys or clicks pick an option.
const cheats={stamina:false};
let cheatsOpen=false;
function toggleCheats(){if(debug)cheatsOpen=!cheatsOpen}
// where teleporting can take you
function freeSpot(x0,y0,test){for(let r=0;r<800;r+=20)for(let g=0;g<6.28;g+=.4){const px=x0+Math.cos(g)*r,py=y0+Math.sin(g)*r;if(!test(px,py))return{x:px,y:py}}return{x:x0,y:y0}}
const TELEPORTS=[
 ['YOUR HOUSE',()=>({area:'house',x:250,y:225})],
 ['OUTSIDE HOME',()=>({area:'dharavi',...OUTSIDE})],
 ['BAZAAR',()=>{const m=MARKET[Math.floor(MARKET.length/2)];return{area:'dharavi',x:m[0],y:m[1]}}],
 ['DHARAVI METRO',()=>({area:'dharavi',...stationOutside('metroW')})],
 ['WESTERN LINE PLATFORM',()=>({area:'station',station:'metroW',x:1300,y:250})],
 ['CENTRAL LINE PLATFORM',()=>({area:'station',station:'metroC',x:1300,y:250})],
 ['GOVANDI PHONE SHOP',()=>{const s=GOV.shops.find(s=>s.sellable);return{area:'dharavi',x:s.x+80,y:s.y}}],
 ['GOVANDI STATION',()=>({area:'dharavi',...stationOutside('govandi')})]];
function teleport(i){if(doorFade||screen!=='game')return;const d=TELEPORTS[i][1]();auto=null;held.clear();
 if(d.area==='station')save.station=d.station;
 if(area!==d.area||d.area==='station')enterArea(d.area);
 const spot=d.area==='dharavi'?freeSpot(d.x,d.y,(a,b)=>worldBlocked(a,b)):d.area==='station'?freeSpot(d.x,d.y,(a,b)=>stationBlocked(a,b)):{x:d.x,y:d.y};
 P.x=spot.x;P.y=spot.y;gatePrevY=null;
 if(area==='dharavi')follow(true);else if(area==='station')followStation(true);
 savePos();think('Teleported: '+TELEPORTS[i][0].toLowerCase()+'.',1800)}
// the options: two switches, then the teleports
const cheatItems=()=>[
 ['INFINITE STAMINA: '+(cheats.stamina?'ON':'OFF'),()=>{cheats.stamina=!cheats.stamina}],
 ['FREE SHOPPING: '+(freeShop?'ON':'OFF'),()=>{freeShop=!freeShop}],
 ...TELEPORTS.map(([n],i)=>['TELEPORT: '+n,()=>teleport(i)])];
const CHEAT_KEYS='1234567890';
const CB={a:W-GAP-400,b:GAP+56,w:400,row:34};   // the panel, top right under the pause button
const cheatRowY=i=>CB.b+66+i*CB.row+(i>1?14:0);
const cheatBox=()=>({h:cheatRowY(cheatItems().length-1)+CB.row/2+14-CB.b});
const cheatHit=(px,py)=>cheatsOpen&&px>CB.a&&px<CB.a+CB.w&&py>CB.b&&py<CB.b+cheatBox().h;
function cheatTap(px,py){const i=cheatItems().findIndex((_,i)=>Math.abs(py-cheatRowY(i))<CB.row/2);if(i>=0)cheatItems()[i][1]();else if(py<CB.b+44)cheatsOpen=false}
function cheatKey(k){const i=CHEAT_KEYS.indexOf(k);if(i>=0&&cheatItems()[i])cheatItems()[i][1]()}
function cheatsDraw(){if(!cheatsOpen||!debug||screen!=='game')return;const h=cheatBox().h;
 rect(CB.a,CB.b,CB.w,h,'rgba(10,20,14,.88)');rect(CB.a,CB.b,CB.w,3,'#7ff0ad');
 label('CHEATS',CB.a+GAP,CB.b+32,20,'#7ff0ad','left');label('` TO CLOSE ✕',CB.a+CB.w-GAP,CB.b+32,13,'#a8d8b0','right');
 cheatItems().forEach(([name],i)=>{const y=cheatRowY(i);if(i===2)rect(CB.a+GAP,y-CB.row/2-7,CB.w-GAP*2,1,'rgba(127,240,173,.3)');
  label(CHEAT_KEYS[i],CB.a+GAP,y+6,15,'#7ff0ad','left');label(name,CB.a+GAP+26,y+6,15,/: ON$/.test(name)?'#7ff0ad':'#e8f4ea','left')})}
