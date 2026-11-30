// The lane outside the player's house, the front door between the two, and the "not without the Glock" moment.
// ---------- where the player is ----------
let area='house';                 // 'house' or 'lane'
const LANE={x:0,y:0,w:W,h:H};     // the lane fills the whole screen
const room=()=>area==='lane'?LANE:HOUSE;   // top-left corner of the current area, for drawing and taps
const DOOR={l:540,r:650};         // the front door gap in the house's bottom wall (house coordinates)
const LANE_DOOR={l:590,r:690,y:172};       // the same door seen from the lane
const LANE_SOLID=[[0,0,590,172],[690,0,590,172],[0,520,1280,200],[0,172,46,348],   // roofs on both sides, crates at the dead end
 [150,236,170,92],[392,186,92,48],[880,262,150,66],[948,412,116,62],[300,462,190,58],[756,438,116,36]];   // cot, drums, cart, cow, chai stall, bicycle
const laneBlocked=(a,b)=>b<140||a<R||a>W-R||b>H-R||LANE_SOLID.some(([l,u,w,h])=>Math.hypot(a-Math.max(l,Math.min(a,l+w)),b-Math.max(u,Math.min(b,u+h)))<R);
// ---------- a short thought shown above the player ----------
let thought=null;
function think(text,ms=2800){thought={text,at:performance.now(),ms}}
function thoughtBubble(){
 if(!thought||call.phase==='talk')return;const age=(paused||performance.now())-thought.at;if(age>thought.ms){thought=null;return}
 x.save();x.globalAlpha=cl(age/150)*cl((thought.ms-age)/300);x.font='bold 19px system-ui,sans-serif';
 const w=x.measureText(thought.text).width+GAP*2,h=40,o=room(),px=o.x+P.x,
  a=Math.max(GAP,Math.min(W-GAP-w,px-w/2)),b=Math.max(110,o.y+P.y-48-h);
 poly([[px-9,b+h],[px+9,b+h],[px,b+h+12]],'#b8903f');panel(a,b,w,h);label(thought.text,a+w/2,b+27,19,'#fff4d6');
 x.restore()}
// ---------- walking yourself somewhere (used to fetch the Glock) ----------
let auto=null;                    // {path:[{x,y},...], then:function} while the game is walking for you
// ---------- going through the front door ----------
let doorFade=null;                // {at, to, swapped} while the screen fades between house and lane
function goThrough(to){if(doorFade)return;doorFade={at:performance.now(),to,swapped:false};held.clear();target=null}
function enterArea(to){
 area=to;held.clear();target=null;lastStep=performance.now();
 if(to==='lane'){P.x=640;P.y=215;dir=Math.PI/2}else{P.x=595;P.y=HOUSE.h-R-12;dir=-Math.PI/2}
 save.area=area;save.pos=herePos();saveGame()}
function doorShade(){             // fade to black, swap areas, fade back in
 if(!doorFade)return;const a=((paused||performance.now())-doorFade.at)/350;
 if(a>=1&&!doorFade.swapped){doorFade.swapped=true;enterArea(doorFade.to)}
 if(a>=2){doorFade=null;return}
 shade(a<1?a:2-a)}
function doorCheck(){             // called after each step
 if(area==='house'){
  if(P.y<=HOUSE.h-R+4)return;                          // not in the doorway yet
  if(call.phase!=='done'){P.y=HOUSE.h-R;if(!thought)think('Somebody is calling. I should answer the phone first.');return}
  if(!save.glock19){                                   // no leaving without the pistol: turn round and go and get it
   if(auto)return;P.y=HOUSE.h-R;held.clear();target=null;
   think("Wait. I'm not walking into a heist empty-handed.",3200);
   auto={path:[{x:595,y:210},{x:300,y:125}],then:()=>{openTrunk();if(save.glock19){save.equipped='glock19';writeSave();think('Now I am ready.',2200)}}};
   return}
  if(P.y>HOUSE.h+8)goThrough('lane')}
 else{
  if(P.y<162&&P.x>LANE_DOOR.l&&P.x<LANE_DOOR.r)goThrough('house');
  else if(P.x>W-R-6){P.x=W-R-7;if(!thought)think('Worli Dock is down this road. (Coming in the next update.)',3200)}}}
// ---------- drawing the lane ----------
function roof(a,b,w,h,seed){      // one neighbour's roof seen from above, with its front wall facing the lane
 const k=Math.floor(rnd(seed)*3),col=k===0?'#8e8a80':k===1?'#3f5f7d':'#6e675f';
 rect(a,b,w,h,col);
 if(k===1){for(let i=0;i<5;i++)line([[a+rnd(seed+i)*w,b],[a+rnd(seed+i+9)*w,b+h]],'rgba(20,30,50,.3)',3)}   // tarp folds
 else for(let r=8;r<w;r+=14)rect(a+r,b,3,h,'rgba(0,0,0,.14)');                                             // tin ridges
 for(let i=0;i<3;i++){const px=a+20+rnd(seed+i*3)*(w-40),py=b+15+rnd(seed+i*5)*(h-30);
  if(rnd(seed+i+40)>.5){disc(px,py,11,'#171513');disc(px,py,4,'#5a5148')}else rect(px-9,py-5,18,10,'#7a4636')}   // tyres and bricks hold it down
 for(let i=0;i<6;i++)rect(a+rnd(seed*7+i)*w,b+rnd(seed*3+i)*h,4+rnd(i+seed)*8,3,'rgba(110,52,20,.45)')}       // rust
function wallFace(a,b,w,seed){rect(a,b,w,12,walls[Math.floor(rnd(seed+2)*7)]);rect(a,b+10,w,2,'rgba(0,0,0,.3)')}
function lane(t){
 walk();base('#6f6352');
 for(let i=0;i<600;i++)rect(rnd(i+3)*W,rnd(i+17)*H,2+rnd(i)*5,2,i%2?'#5f5444':'#857760');               // packed earth
 for(const [a,b,rx,ry] of [[520,300,60,20],[820,380,44,14],[260,420,38,12]]){x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fillStyle='rgba(70,85,90,.45)';x.fill()}   // puddles
 // main road at the end of the lane
 rect(1150,172,130,348,'#3f3d3a');rect(1140,172,12,348,'#8a8170');for(let b=186;b<520;b+=46)rect(1212,b,6,24,'#d8cfa8');
 const car=((t*260)%1100)-200;rect(1170,car,40,70,'#ffc41f');rect(1170,car+14,40,18,'#17161f');rect(1174,car+44,32,16,'#8fe0e8');   // a taxi going past
 // open drain along the bottom, with stone slabs to cross it
 rect(46,494,1094,26,'#2f3a38');rect(46,499,1094,14,'#4f6461');for(let a=60;a<1130;a+=130)rect(a,492,62,30,'#8d8478');
 // houses across the lane
 for(let i=0,a=0;a<W;i++){const w=150+rnd(i+70)*90;roof(a,532,w,H-532,i+70);wallFace(a,520,w,i+70);a+=w}
 // houses on our side, with ours in the middle
 roof(0,0,250,160,11);wallFace(0,160,250,11);roof(250,0,220,150,12);wallFace(250,160,220,12);rect(250,150,220,10,'#6e675f');
 roof(810,0,200,155,14);wallFace(810,160,200,14);roof(1010,0,140,160,15);wallFace(1010,160,140,15);rect(1140,0,140,172,'#5d5446');
 rect(470,0,340,160,'#3f5f7d');for(let i=0;i<6;i++)line([[480+i*58,0],[500+i*52,160]],'rgba(20,30,50,.3)',3);   // our blue tarp roof
 for(const [a,b] of [[520,40],[700,60],[610,110]]){disc(a,b,12,'#171513');disc(a,b,4,'#5a5148')}
 rect(470,160,340,12,'#8a6a5e');rect(LANE_DOOR.l+10,160,80,12,'#17120d');poly([[LANE_DOOR.l+10,170],[LANE_DOOR.l+14,186],[LANE_DOOR.l+60,182],[LANE_DOOR.l+56,168]],'#3f6258');   // our open door
 const near=area==='lane'&&Math.hypot(P.x-640,P.y-190)<70;if(near)label('HOME',640,150,15,'#f1d58a');
 // dead end on the left: stacked crates and drums
 rect(0,172,46,348,'#5a3a22');for(let b=176;b<516;b+=40){rect(4,b,38,34,'#8a6a42');line([[6,b+2],[40,b+32]],'#5a3a22',2)}
 // rope cot outside a neighbour's door
 rect(150,236,170,92,'#5a3a22');for(let a=162;a<312;a+=14)line([[a,242],[a,322]],'#b89a68',2);for(let b=250;b<322;b+=14)line([[156,b],[314,b]],'#b89a68',2);
 // blue water drums
 for(const [a,b,r] of [[416,210,24],[462,212,20]]){disc(a,b,r,'#2c5073');disc(a,b,r*.72,'#3f6f9c');disc(a,b,r*.25,'#22364d')}
 // wooden handcart
 rect(880,262,150,66,'#7d5a34');for(let a=888;a<1022;a+=16)rect(a,266,8,58,'#8f6a40');line([[1030,280],[1062,272]],'#5a3a22',5);line([[1030,312],[1062,320]],'#5a3a22',5);
 for(const [a,b] of [[920,256],[920,334],[990,256],[990,334]])rect(a-14,b-4,28,8,'#17150f');
 for(let i=0;i<9;i++)disc(900+rnd(i+50)*110,280+rnd(i+51)*30,9,i%3?'#d9a62c':'#7aa83c');   // fruit for sale
 // a cow lying in the lane, as cows do
 x.beginPath();x.ellipse(1004,444,52,27,0,0,7);x.fillStyle='#e3ddd0';x.fill();disc(985,436,12,'#4a3f36');disc(1022,452,9,'#4a3f36');
 x.beginPath();x.ellipse(1062,430,16,13,.4,0,7);x.fillStyle='#d8d0c0';x.fill();line([[1066,420],[1078,410]],'#b9ad90',4);line([[1070,436],[1084,438]],'#b9ad90',4);
 line([[952,452],[938,470+Math.sin(t*3)*5]],'#4a3f36',3);
 // bicycle leaning in the lane
 for(const a of [776,852]){x.beginPath();x.arc(a,456,16,0,7);x.strokeStyle='#17150f';x.lineWidth=4;x.stroke()}
 line([[776,456],[806,442],[852,456],[830,442],[806,442]],'#8a2f22',4);line([[826,436],[836,436]],'#17150f',4);
 // chai stall with steam
 rect(300,462,190,58,'#6b4a34');rect(300,462,190,8,'#8a6a42');disc(340,486,15,'#b9bcbd');disc(340,486,9,'#8e9294');
 for(let i=0;i<5;i++)rect(372+i*20,480,10,14,'rgba(230,200,140,.85)');
 for(let i=0;i<4;i++){const q=(t*.6+i/4)%1;x.globalAlpha=(1-q)*.4;disc(340+Math.sin(t*2+i)*6,470-q*60,6+q*12,'#e8e2d8')}x.globalAlpha=1;
 rect(316,440,158,16,'#a89258');label('चाय',395,454,15,'#4a1c14');
 // sign pointing to the main road
 rect(1118,196,6,46,'#2b1c10');rect(1030,180,116,28,'#33423f');x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(1030,180,116,28);label('WORLI DOCK →',1088,199,13,'#f1d58a');
 drawPlayer();
 // overhead: washing lines across the lane (drawn above the player)
 for(const [a,b,c2,d2,seed] of [[262,172,330,520,1],[700,172,610,520,2]]){
  line([[a,b],[c2,d2]],'rgba(30,20,10,.75)',2);
  for(let i=1;i<6;i++){const q=i/6,cx=a+(c2-a)*q,cy=b+(d2-b)*q,s=Math.sin(t*2.5+i+seed)*3;
   poly([[cx-14,cy-4],[cx+14,cy-4],[cx+14+s,cy+22],[cx-14+s,cy+22]],walls[(i*3+seed)%7]);rect(cx-14,cy-4,28,3,'rgba(0,0,0,.25)')}}
 const sun=x.createLinearGradient(0,0,W,H);sun.addColorStop(0,'rgba(255,215,140,.16)');sun.addColorStop(1,'rgba(40,20,10,.2)');x.fillStyle=sun;x.fillRect(0,0,W,H);
 thoughtBubble();statusBox();staminaBar();pickupCard();
 story(t);
 doorShade();pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
