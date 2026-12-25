// Controller support, laid out for a PS5 DualSense (any controller the browser reports with the standard layout works).
// Buttons are turned into the same keys the keyboard uses, so every menu and screen works with the pad for free.
// The sticks and triggers are analog: the left stick walks or steers, the right stick aims, R2/L2 are gas and brake.
//   On foot: R2 shoot/punch · ✕ sprint · △ interact · ▢ melee · L1 weapon wheel · D-pad ↑ phone · touchpad map
//            Options pause · Create skip
//   Driving: R2 gas · L2 brake/reverse · left stick steer · R1 handbrake · △ get out
//   Menus:   D-pad or left stick move · ✕ select · ◯ back
const B={cross:0,circle:1,square:2,triangle:3,l1:4,r1:5,l2:6,r2:7,create:8,options:9,l3:10,r3:11,up:12,down:13,left:14,right:15,ps:16,pad:17};
let usingPad=false,padAim=null,padMove=null,padDrive=null;   // padMove {dx,dy} and padDrive {gas,steer}: analog input for walk() and driveTick()
const padWas=[],padHeldKeys=new Set();
let padRepeat={dir:null,at:0};
const K=k=>{if(k==='E')promptAt=performance.now();return byTouch()&&k==='M'?'TAP':keyName(k)};   // (the touch screen's E button lights up while a prompt for E is showing: js/player.js)
const keyName=k=>usingPad?{E:'△',SPACE:'✕',N:'TOUCHPAD',M:'↑'}[k]||k:k;   // what to call a button in on-screen prompts
function sendKey(key,down){if(down&&padHeldKeys.has(key))return;if(!down&&!padHeldKeys.has(key))return;down?padHeldKeys.add(key):padHeldKeys.delete(key);
 dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}))}
const tap=key=>{sendKey(key,true);sendKey(key,false)};
function rumble(ms,strong,weak){try{const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);const a=g&&g.vibrationActuator;
 if(a&&a.playEffect)a.playEffect('dual-rumble',{duration:ms,strongMagnitude:strong,weakMagnitude:weak}).catch(()=>{})}catch(e){}}
addEventListener('gamepadconnected',e=>{usingPad=true;if(screen==='game')think('Controller connected.',1800)});
addEventListener('keydown',e=>{if(e.isTrusted)usingPad=false});addEventListener('pointerdown',e=>{if(e.isTrusted)usingPad=false});   // back to keyboard prompts
function pollPad(){requestAnimationFrame(pollPad);
 const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);if(!g){padMove=padDrive=padAim=null;return}
 const btn=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.5)),val=i=>g.buttons[i]?g.buttons[i].value:0,ax=i=>g.axes[i]||0;
 const now=performance.now(),pressed=i=>btn(i)&&!padWas[i];
 if(g.buttons.some(b=>b.pressed)||g.axes.some(a=>Math.abs(a)>.3))usingPad=true;
 const lx=ax(0),ly=ax(1),rx=ax(2),ry=ax(3),lm=Math.hypot(lx,ly);
 const menu=screen!=='game'||paused;if(!menu&&V3.on)V3.pad(rx,ry,val(B.l2));   // in 3D the right stick looks round, and L2 aims
 // menus (and the title screen): D-pad / left stick are arrow keys with key repeat, ✕ confirms, ◯ goes back
 if(menu){padMove=padDrive=padAim=null;for(const k of ['Shift',' '])sendKey(k,false);triggerHeld=false;
  const onMap=screen==='game'&&page==='map'&&mapView==='dharavi';padMap=onMap?{x:Math.abs(lx)>.2?lx:0,y:Math.abs(ly)>.2?ly:0,z:val(B.r2)-val(B.l2)}:null;   // the street map: stick pans, triggers zoom (js/dharavi.js)
  const d=onMap?null:btn(B.up)||ly<-.6?'ArrowUp':btn(B.down)||ly>.6?'ArrowDown':btn(B.left)||lx<-.6?'ArrowLeft':btn(B.right)||lx>.6?'ArrowRight':null;
  if(d&&(d!==padRepeat.dir||now-padRepeat.at>(padRepeat.n?140:380))){tap(d);padRepeat={dir:d,at:now,n:d===padRepeat.dir?1:0}}else if(!d)padRepeat={dir:null,at:0};
  if(pressed(B.cross))tap(screen==='game'&&['pick','fare','steal'].includes(page)?' ':'Enter');   // skill checks want Space
  if(pressed(B.circle))tap('Escape');if(pressed(B.options))tap(screen==='game'?'Escape':'Enter');
  if(pressed(B.l1)&&page==='wheel')tap('q');if(pressed(B.up)&&page==='phone')tap('m');if(pressed(B.pad)&&page==='map')tap('Escape');}
 else{
  // the game: analog sticks and triggers, buttons as keys
  padMove=lm>.2?{dx:lx,dy:ly}:null;
  if(driving){padDrive={gas:val(B.r2)-val(B.l2),steer:Math.abs(lx)>.15?lx:0};sendKey(' ',btn(B.r1));padAim=null;triggerHeld=false}
  else{padDrive=null;sendKey(' ',false);
   padAim=!V3.on&&Math.hypot(rx,ry)>.4?Math.atan2(ry,rx):null;if(padAim!=null)dir=padAim;   // aim where the right stick points
   if(bbPlaying())triggerHeld=false;else{if(pressed(B.r2))attack();triggerHeld=btn(B.r2)}}                                    // hold R2: automatic guns keep firing
  sendKey('Shift',btn(B.cross)&&!driving);
  if(bbPlaying()){sendKey('e',btn(B.r2)||btn(B.triangle));if(pressed(B.square)||pressed(B.circle)||pressed(B.l1))tap('f')}   // basketball: hold to shoot, let go in the green; pass or steal
  else{sendKey('e',false);if(pressed(B.triangle))tap('e');if(pressed(B.square))tap('f');if(pressed(B.l1))tap('q')}if(pressed(B.up))tap('m');
  if(pressed(B.pad))tap('n');if(pressed(B.options))tap('Escape');if(pressed(B.create))tap('x')}
 g.buttons.forEach((_,i)=>padWas[i]=btn(i))}
requestAnimationFrame(pollPad);
