// Storage trunk, the Glock 19 pickup and the weapon wheel.
// ---------- storage trunk, the pistol and the inventory slot ----------
const TRUNK={x:245,y:30,w:100,h:55};
let gotAt=-1e9;
const nearTrunk=()=>Math.hypot(P.x-Math.max(TRUNK.x,Math.min(P.x,TRUNK.x+TRUNK.w)),P.y-Math.max(TRUNK.y,Math.min(P.y,TRUNK.y+TRUNK.h)))<R+30;
const canOpenTrunk=()=>call.phase!=='talk'&&!inChapter()&&(area==='house'&&nearTrunk()||area==='motihome'&&!tour&&!salimCut&&nearLocker());   // the gun locker on Moti Tapu does the same (js/motihome.js)   // before the Glock: take it. After: store guns
function openTrunk(){if(!canOpenTrunk())return;
 if(save.glock19){openStash();return}
 dir=Math.atan2(TRUNK.y+TRUNK.h/2-P.y,TRUNK.x+TRUNK.w/2-P.x);held.clear();target=null;
 gotAt=performance.now();save.glock19=true;save.pos=herePos();saveGame()}
function pistol(a,b,k){      // side view, about 60 x 42 at size 1
 x.save();x.translate(a,b);x.scale(k,k);
 poly([[-30,-19],[28,-19],[30,-16],[30,-7],[-30,-7]],'#34363a');          // slide
 rect(-30,-19,58,2,'#6a6e74');for(const q of [-25,-21,-17])rect(q,-16,2,8,'#17181a');rect(23,-22,4,3,'#34363a');rect(-28,-22,5,3,'#34363a');
 poly([[-29,-7],[28,-7],[28,-1],[8,-1],[6,2],[-9,2],[-14,22],[-31,21],[-24,1]],'#222326');   // frame and grip
 line([[6,0],[5,9],[-2,11],[-11,10]],'#222326',3);line([[-3,0],[-5,6]],'#6a6e74',2);          // guard and trigger
 for(const q of [6,11,16])line([[-25-q*.3,q],[-15-q*.3,q+1]],'#43454a',2);
 x.restore()}
function trunkPrompt(){   // "E: STORAGE" over the trunk once the Glock is out of it (drawn on top of the room)
 if(!save.glock19||!canOpenTrunk()||paused)return;const X=HOUSE.x+TRUNK.x+TRUNK.w/2,Y=HOUSE.y+TRUNK.y+TRUNK.h/2;x.font='bold 15px system-ui,sans-serif';
 const txt=K('E')+': STORAGE',w=x.measureText(txt).width+GAP*1.5;rect(X-w/2,Y-15,w,30,'rgba(0,0,0,.78)');x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(X-w/2,Y-15,w,30);label(txt,X,Y+6,15,'#ffe7a8')}
function trunk(t){
 const X=HOUSE.x+TRUNK.x,Y=HOUSE.y+TRUNK.y;
 if(save.glock19){                                   // lid swung back: old cloth, and whatever guns you keep in there
  rect(X,Y-20,100,20,'#3a4d40');rect(X+6,Y-15,88,10,'#2c3d32');
  rect(X,Y,100,55,'#47604f');rect(X+7,Y+7,86,41,'#141a15');poly([[X+12,Y+42],[X+30,Y+18],[X+62,Y+24],[X+86,Y+40],[X+60,Y+45]],'#6e5a46');
  (save.stash||[]).forEach((id,i)=>WEAPONS[id].icon(X+26+(i%3)*24,Y+18+Math.floor(i/3)*18,.32));
  return}
 const near=canOpenTrunk(),g=near?.65+.35*Math.sin(t*6):Math.max(0,Math.sin(t*2.2))**6;   // glint, steady when close
 if(g>.02){x.save();x.globalAlpha=g;const a=X+82,b=Y+14,r=near?13:9;
  poly([[a,b-r],[a+3,b-3],[a+r,b],[a+3,b+3],[a,b+r],[a-3,b+3],[a-r,b],[a-3,b-3]],'#fff2b0');
  if(near){x.strokeStyle='#ffe14d';x.lineWidth=3;x.strokeRect(X-3,Y-3,106,61)}x.restore()}}
// ---------- weapons and the weapon wheel ----------
const WEAPONS={fists:{name:'UNARMED',icon:fist},glock19:{name:'GLOCK 19',icon:pistol}};
let SLOTS=8,WOUT=240;const WIN=84;   // wheel segments, inner and outer radius
// One wheel of 8 (your fists and 7 more). The academy's Packing Heat course adds a second wheel of 8: left and right switch.
let wheelPage=0;
const wheelAll=()=>{const have=['fists'];for(const g of ownedGuns())if(carried(g))have.push(g);for(const m of save.melee||[])have.push(m.id);
 if((save.medkits||0)>0)have.push('medkit');   // med kits from the hospitals (js/medkit.js)
 for(const b of Object.keys(save.bombs||{}))if(save.bombs[b]>0&&WEAPONS[b])have.push(b);return have};   // explosives (js/bombs.js)
const stackOf=id=>id==='medkit'?save.medkits||0:(save.bombs||{})[id]||0;   // how many: explosives and med kits come in stacks
const wheelPages=()=>save.skills&&save.skills.carry?2:1;
const onWheel=id=>wheelAll().slice(0,8*wheelPages()).includes(id);
const wheelSlots=()=>{const all=wheelAll().slice(0,8*wheelPages()),pg=all.slice(wheelPage*8,wheelPage*8+8);while(pg.length<8)pg.push(null);return pg};
const equipped=()=>(GUNS[save.equipped]&&carried(save.equipped)||(save.melee||[]).some(m=>m.id===save.equipped)||(save.bombs||{})[save.equipped]>0||save.equipped==='medkit'&&(save.medkits||0)>0)&&onWheel(save.equipped)?save.equipped:'fists';
function wheelFlip(){if(wheelPages()<2)return;wheelPage=(wheelPage+1)%2}
const wheelArrowAt=(px,py)=>wheelPages()>1&&Math.abs(py-(360+WOUT+52))<24&&Math.abs(px-640)<170;
const SLOT_ITEM={'Desi katta':'katta','.32 revolver':'revolver','Sawn-off shotgun':'sawnoff','Machine pistol':'smg','Bamboo lathi':'lathi','Kitchen knife':'knife','Iron rod':'rod','AK-47':'ak47','Med kit':'medkit'};
function carryRefusal(item){const id=SLOT_ITEM[item]||(typeof BOMBS!=='undefined'?(Object.entries(BOMBS).find(([,b])=>b.shop===item)||[])[0]:null)||(item==='C4'?'remote':null);   // a new kind of weapon needs a free slot
 if(!id||wheelAll().includes(id)||wheelAll().length<8*wheelPages())return null;
 return skill('carry')?'You are carrying all you can. Put a gun away in your locker first.':'You cannot carry any more. The Crime Academy on Moti Tapu teaches you to pack more.'}
function openWheel(){if(screen!=='game'||paused||call.phase==='talk'||inChapter())return;
 paused=performance.now();page='wheel';const i=Math.max(0,wheelAll().indexOf(equipped()));wheelPage=Math.min(wheelPages()-1,Math.floor(i/8));pick=i%8;held.clear();target=null}
function closeWheel(i){          // pass a slot to equip it, or nothing to leave things as they were
 const w=wheelSlots()[i];
 if(w){save.equipped=w;writeSave()}
 resumeGame();page='main';pick=0}
function wheelAt(px,py){         // which segment is under the pointer, or -1
 const d=Math.hypot(px-640,py-360);if(d<WIN||d>WOUT+30)return-1;
 return Math.floor(((Math.atan2(py-360,px-640)+Math.PI/2+Math.PI/SLOTS+Math.PI*4)%(Math.PI*2))/(Math.PI*2/SLOTS))}
function wheelKey(k){
 if(k==='escape'||k==='p')closeWheel();
 else if(k==='q'||k==='tab'||k==='enter'||k===' '||k==='e')closeWheel(pick);
 else if(wheelPages()>1&&(k==='arrowleft'||k==='arrowright'))wheelFlip();   // two wheels: the arrows switch between them
 else if(['arrowright','arrowdown','d','s'].includes(k))pick=(pick+1)%SLOTS;
 else if(['arrowleft','arrowup','a','w'].includes(k))pick=(pick+SLOTS-1)%SLOTS}
function fist(a,b,k){
 x.save();x.translate(a,b);x.scale(k,k);
 rect(-15,8,26,14,'#4f7f78');poly([[-20,-10],[-14,-16],[18,-16],[22,-10],[22,6],[14,12],[-14,12],[-20,4]],'#a96f48');
 for(const q of [-10,0,10])line([[q,-15],[q,-2]],'#6e4228',2.5);
 poly([[-20,-2],[4,-2],[9,3],[4,8],[-20,6]],'#b87c53');line([[-18,-2],[4,-2],[9,3]],'#6e4228',2);
 x.restore()}
function weaponWheel(){
 shade(.6);const slots=wheelSlots(),step=Math.PI*2/SLOTS;
 slots.forEach((w,i)=>{const mid=-Math.PI/2+i*step,on=i===pick,out=on?WOUT+12:WOUT;
  x.beginPath();x.arc(640,360,out,mid-step/2+.02,mid+step/2-.02);x.arc(640,360,WIN,mid+step/2-.05,mid-step/2+.05,true);x.closePath();
  x.fillStyle=on?'#b98f3f':w?'rgba(45,30,18,.94)':'rgba(20,13,8,.8)';x.fill();x.strokeStyle=on?'#ffe7a8':'#6a5228';x.lineWidth=on?4:2;x.stroke();
  const ir=(WIN+WOUT)/2+3,a=640+Math.cos(mid)*ir,b=360+Math.sin(mid)*ir,big=SLOTS===8,n=stackOf(w);
  if(w){WEAPONS[w].icon(a,b-6,big?1.35:.95);label(WEAPONS[w].name,a,b+(big?40:30),big?15:SLOTS===12?11:10,on?'#17100a':'#f1d58a');if(n)label('×'+n,a,b+(big?58:44),big?15:12,on?'#17100a':'#7ff0ad');
   if(w===equipped())disc(640+Math.cos(mid)*(WIN+16),360+Math.sin(mid)*(WIN+16),6,'#7ff0ad')}
  else rect(a-14,b-2,28,4,on?'#6a4f20':'#4a3a22')});
 disc(640,360,WIN-GAP/2,'rgba(10,6,3,.92)');
 const w=slots[pick];label(w?WEAPONS[w].name+(stackOf(w)?' ×'+stackOf(w):''):'EMPTY',640,367,w?21:19,w?'#fff4d6':'#8a7a5a');
 if(wheelPages()>1){label(`◄   WHEEL ${wheelPage+1} OF 2   ►`,640,360+WOUT+58,20,'#ffe7a8');label(keyOrTap('← → : SWITCH WHEELS','TAP HERE: SWITCH WHEELS'),640,360+WOUT+80,13,'#e8dcc0')}}
