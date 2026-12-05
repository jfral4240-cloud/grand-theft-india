// Pause menu, controls page and debug menu.
// ---------- pause menu ----------
let paused=0,page='main',pick=0;   // paused holds the time the game was paused at
function pauseGame(){if(screen!=='game'||paused)return;joy=null;paused=performance.now();page='main';pick=0;held.clear();target=null;savePos()}
function resumeGame(){const gap=performance.now()-paused;sceneStart+=gap;call.at+=gap;gotAt+=gap;if(thought)thought.at+=gap;if(doorFade)doorFade.at+=gap;lastRing=0;paused=0;lastStep=performance.now();held.clear();target=null}
// debug mode: type //dev on the start screen, then open DEBUG in the pause menu
let debug=false,typed='';
function resetGame(){   // wipe the save and start over from the opening animation
 delete save.chapter1CallDone;delete save.pos;delete save.glock19;delete save.equipped;delete save.area;delete save.hp;delete save.feet;delete save.melee;delete save.guns;delete save.stash;delete save.ride;delete save.phone;delete save.sms;delete save.metSalim;delete save.buntyBriefed;delete save.txns;delete save.buntyCalls;delete save.recharged;delete save.station;save.money=500;hp=100;for(const p of MOB){p.mode=null;p.hp=100;p.picked=false}MOB.clear();feet=null;FX.length=0;gotAt=-1e9;saveAt=-1e9;
 try{localStorage.removeItem(SAVE_KEY)}catch(e){}
 paused=0;page='main';pick=0;held.clear();target=null;toMenu();start=performance.now()}
function pauseItems(){
 if(page==='debug')return[['RESET GAME',resetGame],['CHEATS (` KEY)',()=>{resumeGame();openCheats()}],['GIVE ₹1000',()=>{save.money+=1000;writeSave()}],['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='DEBUG')}]];
 if(page==='controls')return[['BACK',()=>{page='main';pick=1}]];
 if(page==='pad')return[['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='CONTROLLER')}]];
 if(page==='touch'){const all=TOUCH.every(([k])=>touchOn(k));return[...TOUCH.map(([k,n])=>[n+': '+(touchOn(k)?'ON':'OFF'),()=>toggleTouch(k)]),
  [all?'ALL OFF':'ALL ON',()=>{save.touch=Object.fromEntries(TOUCH.map(([k])=>[k,!all]));joy=null;writeSave()}],['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='TOUCH CONTROLS')}]]}
 const list=[['RESUME',resumeGame],['CONTROLS',()=>{page='controls';pick=0}],['CONTROLLER',()=>{page='pad';pick=0}],['MAP',()=>openMap(false)],[muted?'SOUND: OFF':'SOUND: ON',toggleMute],['TOUCH CONTROLS',()=>{page='touch';pick=0}]];
 if(call.phase==='talk')list.push(['SKIP CALL',()=>{resumeGame();skipCall()}]);
 if(inChapter()&&lineAge()>1.2&&lineAge()<5.8)list.push(['SKIP CUTSCENE',()=>{resumeGame();skipChapter()}]);
 if(debug)list.push(['DEBUG',()=>{page='debug';pick=0}]);
 list.push(['MAIN MENU',()=>{paused=0;toMenu()}]);return list}
function menuBox(){const h=page==='controls'?710:page==='pad'?560:72+76*pauseItems().length;return{y:(H-h)/2,h}}
const itemY=i=>{const m=menuBox();return page==='controls'||page==='pad'?m.y+m.h-GAP-28:m.y+100+76*i};
function pauseButton(){const a=W-GAP-36;rect(a,GAP,36,36,'rgba(0,0,0,.65)');rect(a+9,GAP+8,6,20,'#e8dcc0');rect(a+21,GAP+8,6,20,'#e8dcc0')}
function pauseScreen(){
 if(page==='wheel'){weaponWheel();return}
 if(page==='map'){cityMap();return}
 if(page==='shop'){shopScreen();return}
 if(page==='lineChoice'){lineChoiceScreen();return}
 if(page==='fare'){fareScreen();return}
 if(page==='pick'){pickScreen();return}
 if(page==='phone'){phoneScreenDraw();return}
 if(page==='stash'){stashScreen();return}
 if(page==='steal'){stealScreen();return}
 rect(0,0,W,H,'rgba(8,5,2,.72)');const m=menuBox(),pw=page==='controls'||page==='pad'?600:page==='touch'?460:380;panel(640-pw/2,m.y,pw,m.h);
 label(page==='pad'?'PS5 CONTROLLER':page==='controls'?'CONTROLS':page==='debug'?'DEBUG':page==='touch'?'TOUCH':'PAUSED',640,m.y+GAP+32,44,'#d8c98f');
 if(page==='controls')[['Walk','WASD or arrow keys'],['Shoot or punch','Click or tap where to aim'],['Sprint','Hold Shift while walking'],['Answer the phone','E, Enter or tap the phone'],['Open the trunk','E, Enter or tap the trunk'],['Weapon wheel','Q, Tab or tap your character'],
   ['Next line of dialogue','Enter, Space or tap'],['Skip a call or cutscene','X'],['City map','N, the pause menu or tap the minimap'],['Shop at a stall','E, Enter or tap the stall'],['Punch or swing straight ahead','F'],['Pickpocket','E next to someone'],['Steal a vehicle / drive','E beside it · W/S gas, A/D steer, Space brake'],['Touch screens','Joystick and taps: TOUCH CONTROLS'],['Your phone (once you have one)','M'],['Mute sound','M before you have a phone, or SOUND here'],['Pause','Esc, P or the pause button']]
  .forEach(([a,b],i)=>{const y=m.y+86+i*34;label(a,360,y,19,'#f1d58a','left');label(b,920,y,19,'#fff4d6','right');if(i<16)rect(360,y+10,560,1,'#4a3a22')});
 if(page==='pad')[['Walk · steer','Left stick'],['Aim','Right stick'],['Shoot or punch · gas','R2 (hold for automatic)'],['Brake / reverse','L2'],['Sprint · handbrake','Hold ✕ · R1'],
   ['Interact · get in or out','△'],['Melee straight ahead','▢'],['Weapon wheel','L1'],['Phone','D-pad ↑'],['Map','Touchpad'],['Pause · skip','Options · Create'],['Menus','D-pad / stick, ✕ select, ◯ back']]
  .forEach(([a,b],i)=>{const y=m.y+86+i*34;label(a,360,y,19,'#f1d58a','left');label(b,920,y,19,'#fff4d6','right');if(i<11)rect(360,y+10,560,1,'#4a3a22')});
 pauseItems().forEach(([name],i)=>{const y=itemY(i),on=i===pick,bw=page==='touch'?420:340;rect(640-bw/2,y-28,bw,56,on?'#b8903f':'#3a2c18');label(name,640,y+8,23,on?'#17120d':'#fff4d6')})}
const itemAt=(px,py)=>pauseItems().findIndex((_,i)=>Math.abs(px-640)<(page==='touch'?210:170)&&Math.abs(py-itemY(i))<=28);
