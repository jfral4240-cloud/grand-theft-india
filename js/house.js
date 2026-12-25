// Opening fade and the player's house in Dharavi.
// ---------- opening animation and the player's house ----------
let sceneStart=0,leaving=0;
const since=()=>(performance.now()-sceneStart)/1000;
function base(col){x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';   // black bars round the 16:9 picture (only the bars: the picture covers the rest)
 if(ox>0){x.fillRect(0,0,Math.ceil(ox),c.height);x.fillRect(Math.floor(c.width-ox),0,Math.ceil(ox),c.height)}if(oy>0){x.fillRect(0,0,c.width,Math.ceil(oy));x.fillRect(0,Math.floor(c.height-oy),c.width,Math.ceil(oy))}
 x.setTransform(S,0,0,S,ox,oy);x.save();x.beginPath();x.rect(0,0,W,H);x.clip();if(col)rect(0,0,W,H,col)}
function shade(a){if(a>0)fill(`rgba(0,0,0,${cl(a)})`)}
// the house: one room-and-a-bit, 35 ft x 20 ft (about 700 sq ft), 30 px per foot
const HOUSE={x:115,y:75,w:1050,h:600};
function bucket(a,b,t){disc(a,b,19,'#3f5f7d');disc(a,b,14,'#6f8f96');const p=(t*.9+a*.01)%1;
 x.beginPath();x.arc(a,b,p*13,0,7);x.strokeStyle=`rgba(220,240,240,${1-p})`;x.lineWidth=1.5;x.stroke()}
function house(t){
 valetTick();fitTick();   // the gym's fitness slips while you stay away (js/academy.js)   // Scooter Bros keeps driving whatever room you are in (js/locker.js)
 if((derailCut||voyage||ngCut)&&V3.on&&V3.film(t))return;   // the films, in 3D (js/3d/films.js)
 if(derailCut){derailScene(t);return}   // the train blowing up, as a film (js/derail.js)
 if(ngCut){ngScene(t);return}   // the call centre blowing up (js/naag.js)
 if(voyage){voyageScene(t);return}   // the boat trip to or from Moti Tapu (js/island.js)
 if(V3.on&&V3.play(t))return;   // the same places in 3D (js/3d/)
 if(area==='island'){islandScene(t);return}
 if(area==='motihome'){padScene(t);return}
 if(area==='academy'){academyScene(t);return}   // the Crime Academy (js/academy.js)   // inside your house on Moti Tapu (js/motihome.js)
 if(area==='dharavi'){dharavi(t);return}
 if(area==='station'){stationScene(t);return}
 if(area==='garage'){garageScene(t);return}
 if(area==='locker'){lockerScene(t);return}   // the crew's car locker (js/locker.js)
 if(area==='shop'){shopScene(t);return}   // inside a gun or explosives shop (js/interiors.js)
 walk();base('#17120d');
 for(let i=0;i<700;i++)rect(rnd(i+5)*W,rnd(i+11)*H,3+rnd(i)*5,3,i%2?'#2a2118':'#0f0b08');
 const {x:X,y:Y,w,h}=HOUSE;
 rect(X-22,Y-22,w+44,h+44,'#5d3b28');for(let a=X-18;a<X+w+22;a+=16){rect(a,Y-22,3,10,'#3a2417');rect(a,Y+h+12,3,10,'#3a2417')}
 rect(X-10,Y-10,w+20,h+20,'#8a7a62');rect(X,Y,w,h,'#7b7468');
 for(let a=X;a<X+w;a+=75)rect(a,Y,2,h,'#625b50');for(let b=Y;b<Y+h;b+=75)rect(X,b,w,2,'#625b50');
 for(let i=0;i<90;i++){x.globalAlpha=.25;x.beginPath();x.ellipse(X+30+rnd(i+20)*(w-60),Y+30+rnd(i+70)*(h-60),4+rnd(i)*26,3+rnd(i+9)*14,rnd(i+2)*3,0,7);x.fillStyle=i%3?'#3a3025':'#6e3d1c';x.fill()}
 x.globalAlpha=1;
 line([[X+420,Y],[X+455,Y+70],[X+430,Y+120],[X+480,Y+190]],'#453d33',2);line([[X+w,Y+380],[X+w-80,Y+400],[X+w-115,Y+455]],'#453d33',2);
 // inside walls
 for(const [a,b,ww,hh] of [[X+660,Y,14,215],[X+660,Y+300,14,40],[X+660,Y+330,150,14],[X+900,Y+330,150,14],[X+810,Y+450,14,150]]){rect(a+5,b+5,ww,hh,'rgba(0,0,0,.3)');rect(a,b,ww,hh,'#9a876a')}
 // sleeping area: rope cot, thin mattress, pillow, tin trunk
 rect(X+35,Y+35,190,105,'#5a3a22');for(let a=X+48;a<X+215;a+=15)line([[a,Y+40],[a,Y+135]],'#b89a68',2);for(let b=Y+52;b<Y+135;b+=15)line([[X+40,b],[X+220,b]],'#b89a68',2);
 rect(X+45,Y+45,150,85,'#7d4a4a');rect(X+55,Y+58,36,58,'#c9bda0');poly([[X+120,Y+45],[X+195,Y+45],[X+195,Y+130],[X+140,Y+130]],'#59664f');
 rect(X+245,Y+30,100,55,'#47604f');rect(X+245,Y+55,100,4,'#2c3d32');rect(X+287,Y+50,16,14,'#b8903f');trunk(t);
 // old TV on a crate, plastic chair, calendar
 rect(X+40,Y+505,130,65,'#6b4a34');rect(X+55,Y+512,95,50,'#2b2a27');rect(X+63,Y+518,62,38,'#65807a');disc(X+138,Y+527,5,'#b9ad90');disc(X+138,Y+547,5,'#b9ad90');
 for(let i=0;i<30;i++)rect(X+65+rnd(i+Math.floor(t*10))*56,Y+520+rnd(i+2+Math.floor(t*10))*33,4,2,'rgba(230,240,235,.5)');
 rect(X+85,Y+410,62,58,'#a85a3c');rect(X+85,Y+400,62,14,'#8a432c');
 rect(X+390,Y+6,60,70,'#e0d3b0');rect(X+390,Y+6,60,24,'#b5432f');for(let i=0;i<12;i++)rect(X+397+(i%4)*13,Y+38+Math.floor(i/4)*12,8,6,'#5a4a38');
 // low table with chai glass and newspaper, floor mat
 rect(X+300,Y+230,220,150,'#6d5a3c');for(let a=X+308;a<X+515;a+=18)rect(a,Y+230,7,150,'#7d4435');
 rect(X+355,Y+265,110,78,'#5a3a22');rect(X+370,Y+280,48,36,'#d8d2c0');for(let b=Y+286;b<Y+312;b+=6)rect(X+374,b,40,2,'#6a655a');disc(X+442,Y+295,10,'#c9955a');
 // kitchen corner: counter, stove, gas cylinder, steel pots, water drum, shelf
 rect(X+700,Y+15,335,80,'#8d8478');rect(X+715,Y+25,100,60,'#2b2a27');for(const a of [742,788]){disc(X+a,Y+55,17,'#5a564e');disc(X+a,Y+55,7,'#17150f')}
 const f=Math.sin(t*18)*1.5;disc(X+742,Y+55,6+f,'#4aa8ff');
 for(const [a,r] of [[855,23],[905,17],[945,13]]){disc(X+a,Y+55,r,'#b9bcbd');disc(X+a,Y+55,r*.7,'#8e9294');disc(X+a-r*.3,Y+55-r*.3,r*.2,'#eef2f2')}
 disc(X+995,Y+140,34,'#b5432f');disc(X+995,Y+140,20,'#8a2f22');disc(X+995,Y+140,8,'#3a3a36');line([[X+985,Y+120],[X+940,Y+105],[X+800,Y+85]],'#1d1b17',4);
 disc(X+720,Y+150,34,'#3f6f9c');disc(X+720,Y+150,25,'#2c5073');rect(X+760,Y+140,24,18,'#b9bcbd');
 landline(t);
 // washroom: squat toilet, bucket, mug
 rect(X+824,Y+450,226,150,'#6f8582');for(let a=X+824;a<X+1050;a+=38)rect(a,Y+450,2,150,'#566a68');
 rect(X+950,Y+485,62,90,'#d9d5c8');x.beginPath();x.ellipse(X+981,Y+532,14,25,0,0,7);x.fillStyle='#2f2b25';x.fill();rect(X+958,Y+500,10,64,'#b9b5a8');rect(X+994,Y+500,10,64,'#b9b5a8');
 bucket(X+865,Y+560,t);rect(X+895,Y+545,20,22,'#b5432f');
 // storage corner: sacks, crate, slippers by the door, leak bucket
 for(const [a,b] of [[705,520],[750,545],[712,562]]){x.beginPath();x.ellipse(X+a,Y+b,30,23,.4,0,7);x.fillStyle='#a38c62';x.fill();line([[X+a-10,Y+b-8],[X+a+12,Y+b+6]],'#6d5a3c',2)}
 bucket(X+560,Y+130,t);
 for(const a of [455,475,500,520]){x.beginPath();x.ellipse(X+a,Y+h-34+(a%3)*3,8,17,.15,0,7);x.fillStyle=a<490?'#3f5f7d':'#8a432c';x.fill()}
 // front door and window
 rect(X+540,Y+h,110,22,'#17120d');poly([[X+540,Y+h+4],[X+560,Y+h-62],[X+575,Y+h-58],[X+556,Y+h+8]],'#3f6258');
 rect(X-10,Y+240,10,100,'#8fb0b5');for(let b=Y+255;b<Y+340;b+=22)rect(X-10,b,10,4,'#3a2417');
 const sun=x.createLinearGradient(X,0,X+300,0);sun.addColorStop(0,'rgba(255,210,130,.28)');sun.addColorStop(1,'rgba(255,210,130,0)');
 poly([[X,Y+240],[X+300,Y+290],[X+300,Y+450],[X,Y+340]],sun);
 drawPlayer();
 // ceiling fan, seen from above, and one weak bulb
 x.save();x.translate(X+410,Y+305);x.rotate(t*2.4);x.globalAlpha=.45;for(let i=0;i<3;i++){x.rotate(2.0944);rect(12,-12,105,24,'#4a4034')}x.globalAlpha=1;disc(0,0,15,'#2f2920');x.restore();
 const flick=Math.sin(t*23)>.96?.5:1,lamp=x.createRadialGradient(X+420,Y+260,40,X+420,Y+260,720);
 lamp.addColorStop(0,`rgba(255,200,110,${.12*flick})`);lamp.addColorStop(.55,'rgba(30,18,5,.12)');lamp.addColorStop(1,'rgba(10,6,2,.55)');x.fillStyle=lamp;x.fillRect(0,0,W,H);
 trunkPrompt();thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();joyDraw();cheatsDraw();
 story(t);
 doorShade();shade(1-t/1.6);pauseButton();if(paused)pauseScreen();saveIcon();x.restore()}
