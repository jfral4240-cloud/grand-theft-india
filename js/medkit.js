// Med kits: sold at the hospitals (the CLINIC counter, js/shops.js), ₹750 each. They do not heal you when you buy them:
// each one goes in your weapon wheel as a stack (up to 5). Pick MED KIT in the wheel, then use it like a weapon (click,
// tap or F) to patch yourself up to full health, any time: in a fight, in a chase, mid turf war. Using one takes a moment
// (a second of bandaging, during which you cannot use another), and the last one puts your fists back in your hands.
// Holding a med kit is not holding a weapon: nobody runs from it and the police do not write it down. Loaded after js/combat.js.
const MEDKIT_MAX=5;
const medkits=()=>save.medkits||0;
let medAt=-1e9;   // when you last used one: the green flash on the screen, and the cooldown
function giveMedkit(){save.medkits=Math.min(MEDKIT_MAX,medkits()+1);writeSave();
 if(!save.medTip){save.medTip=1;writeSave();setTimeout(()=>think(keyOrTap('Med kit in my weapon wheel. Pick it, then F or click to patch up.','Med kit in my weapon wheel. Pick it, then hit to patch up.'),3800),600)}}
function useMedkit(){const now=performance.now();if(now-medAt<1000||!medkits())return;
 if(hp>=maxHp()){if(!thought)think('Not a scratch on me. Save it for when it counts.',2200);return}
 medAt=now;heal(maxHp());for(const f of [...FX])if(f.bad)FX.splice(FX.indexOf(f),1);   // cleans you up too
 save.medkits--;if(!save.medkits){delete save.medkits;save.equipped='fists'}writeSave();rumble(90,.25,.15);
 think(save.medkits?`Patched up. ${save.medkits} med kit${save.medkits>1?'s':''} left.`:'Patched up. That was my last med kit.',2400)}
{const a0=attack;attack=function(){   // with a med kit in your hand, "attack" uses it
 if(equipped()==='medkit'){if(paused||driving||call.phase==='talk'||inChapter()||doorFade||koAt>performance.now()-2500)return;useMedkit();return}
 a0()}}
// ---------- drawing: in the wheel, in your hand, and the flash when you use one ----------
function medkitShape(c,k){c.save();c.scale(k,k);
 c.fillStyle='#8a1a14';c.beginPath();c.roundRect(-20,-13,40,28,4);c.fill();          // a red case
 c.fillStyle='#c0392b';c.beginPath();c.roundRect(-20,-15,40,26,4);c.fill();
 c.fillStyle='#7a1410';c.fillRect(-7,-19,14,5);c.fillStyle='#c0392b';c.fillRect(-4,-17,8,3);   // the handle
 c.fillStyle='#f4f1ea';c.fillRect(-3.5,-11,7,18);c.fillRect(-9,-5.5,18,7);              // a white cross
 c.fillStyle='rgba(255,255,255,.25)';c.fillRect(-18,-13,36,3);c.restore()}
WEAPONS.medkit={name:'MED KIT',icon:(a,b,k)=>{x.save();x.translate(a,b);medkitShape(x,k*1.15);x.restore()}};
function heldMedkit(){const q=cl((performance.now()-medAt)/1000);x.save();x.translate(20,9);x.rotate(q<1?Math.sin(q*Math.PI*4)*.25:0);medkitShape(x,.45);x.restore()}
function medkitFlash(){const t=(performance.now()-medAt)/1000;if(t>1.2)return;   // a soft green glow round the edge of the screen
 const a=.35*(1-t/1.2),g=x.createRadialGradient(640,360,260,640,360,760);g.addColorStop(0,'rgba(80,220,120,0)');g.addColorStop(1,`rgba(80,220,120,${a})`);
 x.save();fill(g);x.restore()}
{const p0=pauseButton;pauseButton=function(){medkitFlash();p0()}}   // drawn over every area, under the pause button
