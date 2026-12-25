// Pause menu, controls page and debug menu.
// ---------- pause menu ----------
let paused=0,page='main',pick=0;   // paused holds the time the game was paused at
function pauseGame(){if(screen!=='game'||paused)return;joy=null;paused=performance.now();page='main';pick=0;held.clear();target=null;savePos()}
function resumeGame(){const gap=performance.now()-paused;sceneStart+=gap;call.at+=gap;gotAt+=gap;if(thought)thought.at+=gap;if(doorFade)doorFade.at+=gap;lastRing=0;paused=0;lastStep=performance.now();held.clear();target=null}
// debug mode: type //dev on the start screen (or tap its top left corner five times, js/main.js), then open DEBUG in the pause menu
let debug=false,typed='';
const KEEP_ON_RESET=['touch','touchAsked','joystick','gfx'];   // settings, not progress
function resetGame(){   // wipe all progress (keeping your settings) and start again from the title screen
 for(const k of Object.keys(save))if(!KEEP_ON_RESET.includes(k))delete save[k];writeSave();wiping=true;paused=0;location.reload()}
function pauseItems(){
 if(page==='reset')return[['YES, ERASE MY GAME',resetGame],['NO, GO BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='RESET GAME')}]];
 if(page==='debug')return[[keyOrTap('CHEATS (` KEY)','CHEATS'),()=>{resumeGame();openCheats()}],['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='DEBUG')}]];
 if(page==='controls')return[['BACK',()=>{page='main';pick=1}]];
 if(page==='pad')return[['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='CONTROLLER')}]];
 if(page==='gfx')return[...(V3.options?V3.options():[]),['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='GRAPHICS')}]];   // js/3d/play.js
 if(page==='touch'){const all=TOUCH.every(([k])=>touchOn(k));return[...TOUCH.map(([k,n])=>[n+': '+(touchOn(k)?'ON':'OFF'),()=>toggleTouch(k)]),
  [all?'ALL OFF':'ALL ON',()=>{save.touch=Object.fromEntries(TOUCH.map(([k])=>[k,!all]));joy=null;writeSave()}],['BACK',()=>{page='main';pick=pauseItems().findIndex(i=>i[0]==='TOUCH CONTROLS')}]]}
 const list=[['RESUME',resumeGame],['CONTROLS',()=>{page='controls';pick=0}],['CONTROLLER',()=>{page='pad';pick=0}],[muted?'SOUND: OFF':'SOUND: ON',toggleMute],['GRAPHICS',()=>{page='gfx';pick=0}],['TOUCH CONTROLS',()=>{page='touch';pick=0}]];
 if(call.phase==='talk')list.push(['SKIP CALL',()=>{resumeGame();skipCall()}]);
 if(inChapter()&&lineAge()>1.2&&lineAge()<5.8)list.push(['SKIP CUTSCENE',()=>{resumeGame();skipChapter()}]);
 list.push(['RESET GAME',()=>{page='reset';pick=1}]);
 if(debug)list.push(['DEBUG',()=>{page='debug';pick=0}]);
 list.push(['MAIN MENU',()=>{paused=0;toMenu()}]);return list}
const rowStep=()=>Math.min(76,(H-2*GAP-72)/pauseItems().length);   // squeeze the rows when a long menu would run off screen
function menuBox(){const h=page==='controls'?710:page==='pad'?560:72+rowStep()*pauseItems().length;return{y:(H-h)/2,h}}
const itemY=i=>{const m=menuBox();return page==='controls'||page==='pad'?m.y+m.h-GAP-28:m.y+64+rowStep()*(i+.5)};
function pauseButton(){const a=W-GAP-36;rect(a,GAP,36,36,'rgba(0,0,0,.65)');rect(a+9,GAP+8,6,20,'#e8dcc0');rect(a+21,GAP+8,6,20,'#e8dcc0')}
function pauseScreen(){
 if(page==='wheel'){weaponWheel();return}
 if(page==='map'){cityMap();return}
 if(page==='shop'){shopScreen();return}
 if(page==='fare'){fareScreen();return}
 if(page==='checkin'){checkinScreen();return}
 if(page==='dealer'){dealerScreen();return}
 if(page==='scam'){scamScreen();return}
 if(page==='pick'){pickScreen();return}
 if(page==='phone'){phoneScreenDraw();return}
 if(page==='stash'){stashScreen();return}
 if(page==='courses'){coursesScreen();return}   // js/academy.js
 if(page==='lineup'){lineupScreen();return}   // js/basketboard.js
 if(page==='steal'){stealScreen();return}
 rect(0,0,W,H,'rgba(8,5,2,.72)');const m=menuBox(),pw=page==='controls'||page==='pad'?600:page==='touch'||page==='gfx'||page==='asktouch'?480:380;panel(640-pw/2,m.y,pw,m.h);
 label(page==='pad'?'PS5 CONTROLLER':page==='controls'?'CONTROLS':page==='reset'?'RESET GAME?':page==='debug'?'DEBUG':page==='touch'?'TOUCH':page==='asktouch'?'TOUCH SCREEN?':page==='gfx'?'GRAPHICS':'PAUSED',640,m.y+GAP+32,44,'#d8c98f');
 if(page==='gfx'){const n=V3.note?V3.note():'The 3D files did not load. Reload the page to try again.';if(n)label(n,640,Math.min(H-GAP,m.y+m.h+30),16,'#e8dcc0')}
 if(page==='asktouch')label('A stick to walk with, and round buttons. You can switch them on and off in PAUSE > TOUCH CONTROLS.',640,m.y+m.h+30,17,'#e8dcc0');
 if(page==='controls')(byTouch()?TOUCH_HELP():V3.on?[['Look around','Move the mouse (click the picture once)'],['Walk · sprint','WASD · hold Shift'],['Shoot, hit or throw','Left mouse button, hold for automatic'],['Aim','Hold the right mouse button'],['Turn without a mouse','Left and right arrow keys'],['Punch or swing','F'],['Weapon wheel','Q or Tab'],['Answer, open, shop, get in or out','E or Enter'],['Pickpocket','E next to someone'],['Drive','W/S gas and brake, A/D steer, Space handbrake'],
   ['Next line · skip a scene','Enter, Space or tap · X'],['City map','N or tap the minimap'],['Your phone (once you have one)','M'],['Mute sound','M before you have a phone, or SOUND here'],['Touch screens','TOUCH CONTROLS in this menu'],['Picture quality · mouse speed','GRAPHICS in this menu'],['Pause and free the mouse','Esc, P or the pause button']]:
  [['Walk','WASD or arrow keys'],['Shoot or punch','Click or tap where to aim'],['Sprint','Hold Shift while walking'],['Answer the phone','E, Enter or tap the phone'],['Open the trunk','E, Enter or tap the trunk'],['Weapon wheel','Q, Tab or tap your character'],
   ['Next line of dialogue','Enter, Space or tap'],['Skip a call or cutscene','X'],['City map','N or tap the minimap'],['Shop at a stall','E, Enter or tap the stall'],['Punch or swing straight ahead','F'],['Pickpocket','E next to someone'],['Steal a vehicle / drive','E beside it · W/S gas, A/D steer, Space brake'],['Touch screens','TOUCH CONTROLS in this menu'],['Your phone (once you have one)','M'],['Mute sound','M before you have a phone, or SOUND here'],['Pause','Esc, P or the pause button']])
  .forEach(([a,b],i)=>{const y=m.y+86+i*(byTouch()?37:32.5);label(a,360,y,19,'#f1d58a','left');label(b,920,y,19,'#fff4d6','right');if(i<16)rect(360,y+10,560,1,'#4a3a22')});
 if(page==='pad')[['Walk · steer','Left stick'],[V3.on?'Look around':'Aim','Right stick'],['Shoot or punch · gas','R2 (hold for automatic)'],[V3.on?'Aim · brake / reverse':'Brake / reverse','L2'],['Sprint · handbrake','Hold ✕ · R1'],
   ['Interact · get in or out','△'],['Melee straight ahead','▢'],['Weapon wheel','L1'],['Phone','D-pad ↑'],['Map','Touchpad'],['Pause · skip','Options · Create'],['Menus','D-pad / stick, ✕ select, ◯ back']]
  .forEach(([a,b],i)=>{const y=m.y+86+i*34;label(a,360,y,19,'#f1d58a','left');label(b,920,y,19,'#fff4d6','right');if(i<11)rect(360,y+10,560,1,'#4a3a22')});
 pauseItems().forEach(([name],i)=>{const y=itemY(i),on=i===pick,bw=page==='touch'||page==='gfx'||page==='asktouch'?420:340;rect(640-bw/2,y-28,bw,56,on?'#b8903f':'#3a2c18');label(name,640,y+8,23,on?'#17120d':'#fff4d6')})}
const itemAt=(px,py)=>pauseItems().findIndex((_,i)=>Math.abs(px-640)<(page==='touch'||page==='gfx'||page==='asktouch'?210:170)&&Math.abs(py-itemY(i))<=28);
