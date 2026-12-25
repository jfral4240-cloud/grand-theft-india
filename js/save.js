// Saving to browser local storage, the status box and the phone ring sound.
// ---------- saving (browser local storage) ----------
const SAVE_KEY='grandTheftIndia.save';
function loadSave(){try{return JSON.parse(localStorage.getItem(SAVE_KEY))||{}}catch(e){return{}}}
const save=loadSave();
let saveAt=-1e9,saveOk=true,wiping=false;   // wiping: the game is being reset, so nothing may save any more
function writeSave(){if(wiping)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));saveOk=true}catch(e){saveOk=false}}
function saveGame(){saveAt=performance.now();writeSave()}   // if blocked, progress lasts until the page closes
function finishCall(){call.phase='done';call.at=performance.now();save.chapter1CallDone=true;save.pos=herePos();saveGame()}
const START={x:250,y:225};   // where a new player wakes up
const herePos=()=>{if(area==='shop'){const o=shopOutside();save.area='dharavi';save.world=4;return{x:Math.round(o.x),y:Math.round(o.y)}}   // in a shop: saved as just outside it
 save.area=area;save.world=4;const t=typeof rlSavePos==='function'&&rlSavePos();return t||{x:Math.round(P.x),y:Math.round(P.y)}};   // also notes which area you are in
function savePos(min=2){     // saves only if you have moved further than min since the last save
 if(screen!=='game')return;
 const was=save.pos||START;if(Math.hypot(P.x-was.x,P.y-was.y)<=min)return;
 save.pos=herePos();saveGame()}
addEventListener('pagehide',()=>{savePos();writeSave()});   // writeSave also keeps health and gear
document.addEventListener('visibilitychange',()=>{if(document.hidden){savePos();writeSave()}});
let placeAt=-1e9,placeArea=null,placeNow='';   // the place name, worked out four times a second
function statusBox(){
 const talk=call.phase==='talk',now=performance.now();if(now-placeAt>250||area!==placeArea){placeAt=now;placeArea=area;placeNow=placeName()}const txt=talk?'ON CALL · '+(call.line+1)+'/'+script().length:placeNow;
 x.font='bold 17px system-ui,sans-serif';rect(GAP,GAP,x.measureText(txt).width+GAP*2,36,'rgba(0,0,0,.65)');
 label(txt,GAP*2,GAP+24,17,talk?'#7ff0ad':'#f1d58a','left');
 if(call.phase!=='done'||inChapter())return;    // the current goal, under the place name
 const goal=goalText();x.font='bold 15px system-ui,sans-serif';
 const gw=x.measureText(goal).width+GAP*2;rect(GAP,GAP+42,gw,30,'rgba(0,0,0,.55)');label(goal,GAP*2,GAP+63,15,'#fff4d6','left');
 if(phoneOn())return;   // once your phone is on, your money only shows in its Wallet
 const cash='₹'+(save.money??0);rect(GAP+gw+8,GAP+42,x.measureText(cash).width+GAP*2,30,'rgba(0,0,0,.55)');label(cash,GAP*2+gw+8,GAP+63,15,'#7ff0ad','left')}   // your money, next to the goal
function saveIcon(){          // a small, faint floppy disk in the corner (red if the browser blocked the save)
 const t=(performance.now()-saveAt)/1000;if(t>1.4)return;
 x.save();x.globalAlpha=.45*cl(t/.3)*cl((1.4-t)/.5);
 const a=W-GAP-16,b=(call&&call.phase==='talk'?540:H)-GAP-16;
 rect(a,b,16,16,saveOk?'#f1d58a':'#ff6a4a');rect(a+3,b,9,6,'#4a3a22');rect(a+3,b+9,10,7,'#fff4d6');
 x.restore()}
function resetCall(){paused=0;lastRing=0;
 call=save.chapter1CallDone?{phase:'done',line:0,at:-1e9,tries:0}:{phase:'wait',line:0,at:0,tries:0};resetWalk()}
const lineAge=()=>((paused||performance.now())-call.at)/1000;
function ringSound(){
 if(paused||silent()||muted||performance.now()-lastRing<2600)return;lastRing=performance.now();
 for(const d of [0,.6])for(let i=0;i<9;i++){const g=audio.createGain(),n=audio.currentTime+d+i*.048;g.connect(audio.destination);
  g.gain.setValueAtTime(.11,n);g.gain.exponentialRampToValueAtTime(.002,n+.09);
  for(const f of [i%2?1320:1480,2630]){const o=audio.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(g);o.start(n);o.stop(n+.1)}}}
