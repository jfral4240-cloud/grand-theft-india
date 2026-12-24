// Guns: the Glock from the trunk, and what Ramu sells out of the back of his "key shop" at the end of a Dharavi gully.
// Each gun: damage per hit, time between shots (ms), range, pellets per shot, spread (radians). auto: keeps firing
// while you hold the button. The slum-quality catches (slow reloads, wild spread, short range) are never shown anywhere.
const GUNS={
 glock19:{dmg:55,cd:280,range:1100,pellets:1,spread:0},
 katta:{name:'DESI KATTA',dmg:75,cd:1600,range:650,pellets:1,spread:.08},       // home-made single shot: reload after every shot
 revolver:{name:'.32 REVOLVER',dmg:60,cd:420,range:1000,pellets:1,spread:.03},  // old, but it shoots straight
 sawnoff:{name:'SAWN-OFF',dmg:26,cd:950,range:420,pellets:7,spread:.32},         // a spray of pellets: brutal up close, useless far away
 smg:{name:'MACHINE PISTOL',dmg:20,cd:95,range:850,pellets:1,spread:.16,auto:1},// sprays everywhere
 ak47:{name:'AK-47',dmg:36,cd:115,range:1300,pellets:1,spread:.045,auto:1}};      // Chapter 2: from under the counter at Chor Bazaar Arms, for the turf war (js/chapter2.js)
const gunOf=id=>GUNS[id];
const ownsGun=id=>id==='glock19'?!!save.glock19:(save.guns||[]).includes(id);   // owned: on you or in the trunk at home
const stashed=id=>(save.stash||[]).includes(id);
const carried=id=>ownsGun(id)&&!stashed(id);                                       // on you: in the weapon wheel
const ownedGuns=()=>Object.keys(GUNS).filter(ownsGun);
function giveGun(id){save.guns=save.guns||[];if(!save.guns.includes(id))save.guns.push(id);save.stash=(save.stash||[]).filter(g=>g!==id);save.equipped=id;writeSave();think(`Got the ${GUNS[id].name.toLowerCase()}. Better keep it out of sight.`,3000)}
// ---------- the shop: a dead end in the gullies, not far from home ----------
const GUN_SHOP=(()=>{const cnt=new Map(),k=q=>Math.round(q.x)+','+Math.round(q.y),mk=MARKET.map(m=>({x:m[0],y:m[1]}));let best=null,bs=1e9;
 for(const g of GULLIES)for(const q of [g.a,g.b])cnt.set(k(q),(cnt.get(k(q))||0)+1);
 for(const g of GULLIES)for(const [q,o] of [[g.a,g.b],[g.b,g.a]]){if(cnt.get(k(q))!==1)continue;   // a gully that goes nowhere
  const d=Math.hypot(q.x-OUTSIDE.x,q.y-OUTSIDE.y),len=Math.hypot(q.x-o.x,q.y-o.y)||1,ux=(q.x-o.x)/len,uy=(q.y-o.y)/len;
  if(d<1200||d>3500||!inDharavi(q.x,q.y)||worldBlocked(q.x,q.y)||!worldBlocked(q.x+ux*90,q.y+uy*90)||mk.some(m=>Math.hypot(m.x-q.x,m.y-q.y)<900))continue;
  const sc=Math.abs(d-1750)+(uy<-.9?0:600);if(sc<bs){bs=sc;best={x:q.x,y:q.y,ux,uy}}}   // about 1750 from home, ideally facing north
 return best&&{...best,word:'GUNS'}})();
function drawGunShop(t){if(V3.recording)return V3.live.gunShop(t);const s=GUN_SHOP;if(!s)return;const wx=s.x+s.ux*42,wy=s.y+s.uy*42;   // on the wall at the end of the gully
 G.save();G.translate(wx,wy);G.rotate(Math.atan2(s.ux,-s.uy));   // local +y points back down the gully
 gr(-70,-40,140,40,'#3c3f44');for(let i=-66;i<70;i+=8)gr(i,-40,4,40,'#2a2c30');   // rolling shutter, half down
 gr(-64,-4,128,18,'#6a4a2a');gr(-64,-4,128,4,'#8a6a42');                          // the counter
 for(const kx of [-40,-24,-8])gl([[kx,4],[kx+6,10]],'#d4b106',3);                   // keys on the counter, for show
 gd(42,6,5,'#202124');gr(36,2,14,3,'#202124');                                      // ...and something that is not a key
 gr(-46,-70,92,26,'#c9b48a');gt('चाबी · KEYS',0,-52,15,'#3a2a1a');                  // the cover story
 const glow=.12+.05*Math.sin(t*3);gd(0,-10,70,`rgba(255,210,120,${glow})`);          // a bare bulb inside
 G.restore()}
// ---------- drawing the guns: in the hand (seen from above) and in the weapon wheel (side view) ----------
function heldGun(id){   // local coords: the player faces +x
 if(id==='katta'){rect(18,-2,10,8,'#6a4528');rect(26,-1.5,22,5,'#5a5d62');disc(48,1,2,'#111')}
 else if(id==='revolver'){rect(18,-3,9,8,'#4a3020');disc(30,1,5.5,'#9aa0a6');rect(30,-1.5,22,5,'#b8bec4');disc(52,1,1.6,'#111')}
 else if(id==='sawnoff'){rect(10,-4,16,10,'#7a4f2a');rect(26,-4,30,4.5,'#4a4d52');rect(26,1,30,4.5,'#3e4146');disc(56,-1.8,1.8,'#111');disc(56,3.2,1.8,'#111')}
 else if(id==='smg'){rect(16,-4,26,9,'#1e1f22');rect(24,5,6,12,'#2a2b2e');rect(42,-1.5,8,4,'#3a3b3f')}
 else if(id==='ak47'){rect(4,-3,14,7,'#7a4a24');rect(18,-3.5,22,8,'#2a2b2e');poly([[28,4],[34,4],[38,15],[32,16]],'#3a3426');rect(40,-3,11,7,'#8a5a2c');rect(51,-1.5,18,4,'#3a3b3f');rect(66,-3,3,7,'#3a3b3f')}}
function gunIcon(id){return(a,b,k)=>{x.save();x.translate(a,b);x.scale(k,k);
 if(id==='katta'){poly([[-26,-12],[22,-12],[22,-5],[-8,-5],[-12,16],[-26,14],[-20,-5]],'#6a4528');rect(-6,-15,32,7,'#5a5d62');line([[-6,-4],[-2,6],[-10,6]],'#333',2)}
 else if(id==='revolver'){rect(-6,-14,36,6,'#b8bec4');rect(-14,-16,14,12,'#9aa0a6');for(const q of [-12,-7,-2])rect(q,-15,2,10,'#6a6e74');poly([[-16,-6],[-4,-6],[-10,16],[-22,14]],'#4a3020');line([[-4,-4],[0,4],[-6,5]],'#333',2)}
 else if(id==='sawnoff'){rect(-6,-14,40,5,'#4a4d52');rect(-6,-9,40,5,'#3e4146');poly([[-34,-12],[-6,-14],[-6,-2],[-14,0],[-30,8],[-36,2]],'#7a4f2a');line([[-10,-2],[-6,6],[-14,6]],'#333',2)}
 else if(id==='smg'){rect(-22,-14,44,12,'#1e1f22');rect(22,-11,10,5,'#3a3b3f');rect(-4,-2,9,22,'#2a2b2e');poly([[-22,-2],[-12,-2],[-16,12],[-26,11]],'#2a2b2e');line([[-10,0],[-6,8]],'#555',2)}
 else if(id==='ak47'){x.scale(.8,.8);   // wooden stock and grips, dark receiver, the curved magazine
  poly([[-56,-12],[-24,-14],[-24,-4],[-52,6],[-58,4]],'#7a4a24');rect(-24,-16,36,12,'#2a2b2e');rect(-20,-19,26,3,'#3e4044');
  poly([[-2,-4],[8,-4],[14,18],[4,20]],'#3a3426');line([[0,-2],[9,17]],'#55503a',1.5);
  poly([[-20,-4],[-12,-4],[-16,10],[-24,9]],'#6a3e1e');line([[-12,-3],[-8,4],[-14,5]],'#333',2);
  rect(12,-15,22,9,'#8a5a2c');rect(34,-12,30,4,'#3a3b3f');rect(30,-18,3,4,'#3a3b3f');rect(60,-17,3,6,'#3a3b3f');rect(36,-8,22,3,'#2a2b2e')}
 x.restore()}}
for(const id of Object.keys(GUNS))if(id!=='glock19')WEAPONS[id]={name:GUNS[id].name,icon:gunIcon(id)};
// ---------- the trunk at home: keep guns there, take them out again ----------
let stash=null;   // {pick} while the storage screen is open
function openStash(){if(paused)return;pauseGame();page='stash';stash={pick:0}}
function closeStash(){stash=null;page='main';resumeGame()}
function toggleStash(id){if(stashed(id))save.stash=save.stash.filter(g=>g!==id);else{save.stash=[...(save.stash||[]),id];if(save.equipped===id)save.equipped='fists'}writeSave()}
function takeOut(id){if(stashed(id)){toggleStash(id)}}
const stashRowY=i=>230+i*64;
function stashKey(k){const list=ownedGuns(),n=list.length;
 if(['escape','p','q'].includes(k)){closeStash();return}
 if(['arrowdown','s'].includes(k)&&n)stash.pick=(stash.pick+1)%n;else if(['arrowup','w'].includes(k)&&n)stash.pick=(stash.pick+n-1)%n;
 else if(['enter',' ','e'].includes(k)&&n)toggleStash(list[stash.pick])}
function stashTap(px,py){const list=ownedGuns(),i=list.findIndex((_,i)=>Math.abs(py-stashRowY(i))<28&&Math.abs(px-640)<300);
 if(i>=0){stash.pick=i;toggleStash(list[i])}else if(Math.abs(px-640)>320||py<140||py>stashRowY(list.length)+40)closeStash()}
function stashScreen(){const list=ownedGuns(),h=stashRowY(list.length)-150+40;
 rect(0,0,W,H,'rgba(8,5,2,.72)');panel(640-320,140,640,h);
 label(area==='motihome'?'GUN LOCKER':'STORAGE TRUNK',640,190,34,'#d8c98f');
 list.forEach((id,i)=>{const y=stashRowY(i),on=i===stash.pick,inT=stashed(id);rect(640-300,y-28,600,56,on?'#b8903f':'#3a2c18');
  WEAPONS[id].icon(640-250,y-2,.9);label(WEAPONS[id].name,640-190,y+8,21,on?'#17120d':'#fff4d6','left');
  label(inT?(area==='motihome'?'IN THE LOCKER':'IN THE TRUNK'):'ON YOU',640+280,y+8,16,inT?(on?'#5a3a10':'#e8b860'):(on?'#1a4a2a':'#7ff0ad'),'right')});
 label(keyOrTap('ENTER OR TAP: PUT IN / TAKE OUT   ·   ESC: CLOSE','TAP: PUT IN / TAKE OUT   ·   ✕: CLOSE'),640,stashRowY(list.length)+10,15,'#e8dcc0')}
