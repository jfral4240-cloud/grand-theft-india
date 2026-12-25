// ---------- SAFE-NET GLOBAL SOLUTIONS: a scam call centre in Little Bengaluru ----------
// A grey office block on the Outer Ring Road, between Brigade Road and Hosur Road, its forecourt full of the staff's
// bikes and its roof a tangle of dishes and cables. E at the door takes you inside (the 'shop' area, js/interiors.js):
// rows of desks, thirty-odd "Kevins" and "Steves" in headsets reading off the script, a whiteboard with the day's target,
// clocks set to New York, London and Sydney, and VICKY SIR, the team lead, at his desk at the back.
// E at Vicky's desk starts a SHIFT: three calls to marks abroad (the minigame on its own page, 'scam'). Each call, pick
// a line off the script: NICE, SCARY, TECH or THREAT. How the mark reacts tells you what sort they are, and moves their
// TRUST and PATIENCE (they hang up when it runs out). When they trust you enough, ASK for the gift cards: too soon and
// they smell it. Some marks are YouTubers who are only stringing you along for the views, and once you have worked a
// couple of shifts the Cyber Crime Cell starts calling in too: ask one of them for money and the office is raided.
// Get out: walk out the door and you have three stars (CYBER FRAUD, js/wanted.js); lose them and the raid is over at once. Ten percent of what you bring in
// is yours, paid at the end of the shift. mainlandBuild() calls scamBuild() after laying out Little Bengaluru.
// The doors stay locked until Chapter 2 (save.chapter=2, set when the Chapter 2 banner plays: js/chapter2.js). The cheats'
// PLAYER tab has a switch that unlocks it any time.
const CALLC={x:8400,y:-17550,w:2200,h:1300};
CALLC.door={x:CALLC.x+CALLC.w/2,y:CALLC.y};
function scamBuild(M){const C=CALLC;fillRect(C,2);
 for(let i=M.trees.length-1;i>=0;i--){const t=M.trees[i];if(t.x>C.x-300&&t.x<C.x+C.w+300&&t.y>C.y-500&&t.y<C.y+C.h+200)M.trees.splice(i,1)}
 add({...grow(C,280),layer:7.7,draw:()=>scamPaint()});
 const sh={x:C.door.x,y:C.door.y-70,ux:0,uy:1,word:'CALLS',name:'SAFE-NET GLOBAL',seed:M.shops.length};M.shops.push(sh);C.shop=sh;   // E here: in through the doors
 M.blips.push([sh,'scam','SAFE-NET GLOBAL',1])}
function scamPaint(){const C=CALLC,d=C.door,t=performance.now()/1000;
 gr(C.x-60,C.y-250,C.w+120,250,'#b9b4aa');for(let a=C.x-60;a<C.x+C.w+60;a+=120)gr(a,C.y-250,3,250,'rgba(0,0,0,.07)');   // the forecourt
 for(let i=0;i<16;i++){const bx=C.x+40+i*135;if(Math.abs(bx-d.x)<240)continue;G.save();G.translate(bx,C.y-140);G.rotate(-Math.PI/2+.18*((i%3)-1));   // the staff's bikes, every one of them
  vehicleModel({k:'bike',l:195,w:70,col:['#c0392b','#1d1d1f','#2f6f8f','#d4b106','#7a7a7a'][i%5],hp:100,empty:1},195,70);G.restore()}
 gr(C.x+30,C.y+30,C.w,C.h,'rgba(0,0,0,.3)');gr(C.x,C.y,C.w,C.h,'#9a968c');   // a flat concrete roof, stained by the monsoon
 for(let i=0;i<40;i++)ge(C.x+80+rnd(i+.2)*(C.w-160),C.y+80+rnd(i+.7)*(C.h-160),40+rnd(i)*90,20+rnd(i+.3)*50,rnd(i+.9)*3,'rgba(60,55,45,.13)');
 for(const [a,b,w,h] of [[C.x,C.y,C.w,22],[C.x,C.y+C.h-22,C.w,22],[C.x,C.y,22,C.h],[C.x+C.w-22,C.y,22,C.h]])gr(a,b,w,h,'#7a766c');   // the parapet
 for(let i=0;i<6;i++){const ax=C.x+140+i*170,ay=C.y+C.h-200;gr(ax+8,ay+10,140,100,'rgba(0,0,0,.25)');gr(ax,ay,140,100,'#dcdcd6');gd(ax+70,ay+50,38,'#8a8a86');   // AC units, roaring
  G.save();G.translate(ax+70,ay+50);G.rotate(t*9+i);for(let k=0;k<3;k++){G.rotate(Math.PI*2/3);gr(-6,-34,12,34,'#5a5a56')}G.restore()}
 for(const [k,a,b] of [[0,C.x+C.w-300,C.y+C.h-300],[1,C.x+C.w-520,C.y+C.h-260]]){gd(a+10,b+12,95,'rgba(0,0,0,.25)');gd(a,b,95,k?'#2a2a2a':'#1d1d1d');gd(a,b,72,'#333');gd(a-20,b-24,16,'rgba(255,255,255,.12)')}   // black water tanks
 const dishes=[[C.x+1550,C.y+300,70],[C.x+1700,C.y+420,55],[C.x+1820,C.y+260,80],[C.x+1960,C.y+470,50],[C.x+1500,C.y+520,45]];
 for(const [a,b,r] of dishes){gd(a+8,b+10,r,'rgba(0,0,0,.22)');gd(a,b,r,'#eeeeea');gd(a,b,r*.55,'#d6d6d0');gd(a+r*.3,b-r*.3,6,'#6a6a66')}   // satellite dishes, far more than an office needs
 G.lineJoin='round';for(let k=0;k<7;k++){const pts=[[C.x+300+k*40,C.y+22]];for(let s=1;s<6;s++)pts.push([C.x+300+k*40+s*200+Math.sin(k+s)*60,C.y+80+s*60+Math.cos(k*2+s)*40]);pts.push([dishes[k%5][0],dishes[k%5][1]]);gl(pts,['#1d1d1f','#3a3a3e','#c0392b','#2f4f6f'][k%4],5)}   // the cables
 gr(d.x-560,C.y+60,1120,150,'#0d47a1');gr(d.x-560,C.y+60,1120,14,'#5c8fd6');gt('SAFE-NET GLOBAL SOLUTIONS',d.x,C.y+150,70,'#ffffff','center',1080);gt('PVT. LTD. · 24x7 INTERNATIONAL CUSTOMER CARE · WE ARE HIRING',d.x,C.y+196,24,'#bcd4f6','center',1080);   // the sign on the roof
 gr(C.x,C.y-34,C.w,34,'#33505e');for(let a=C.x;a<C.x+C.w;a+=110)gr(a,C.y-34,6,34,'#6a7a80');   // tinted windows along the front
 gr(d.x-150,C.y-46,300,46,'#1d1d1f');gr(d.x-140,C.y-40,135,36,'#7aa4b8');gr(d.x+5,C.y-40,135,36,'#7aa4b8');   // the glass doors
}
function scamRaidOutside(wt){if(V3.recording)return V3.live.raidOut(wt);const C=CALLC,d=C.door;if(area!=='dharavi'||!scamRaided()||!inView(d.x,C.y,900))return;const f=Math.floor(wt*4)%2;   // the raid, out front (drawn every frame: js/deva.js)
 for(const [k,sx] of [[0,-430],[1,430]])cyberJeep(d.x+sx,C.y-165,k?Math.PI:0,f^k);   // the Cyber Crime Cell's jeeps across the forecourt
 for(const k of [-1,1])gl([[d.x-170,C.y-(k>0?70:14)],[d.x+170,C.y-(k>0?14:70)]],'#f2c418',7);gt('CYBER CRIME CELL · DO NOT CROSS',d.x,C.y-70,16,'#1d1d1f')}   // tape over the doors
{const d0=devaDraw;devaDraw=function(wt){d0(wt);scamRaidOutside(wt)}}
function cyberJeep(x0,y0,ang,f){const l=390,w=165;G.save();G.translate(x0,y0);G.rotate(ang);
 vehicleModel({k:'car',l,w,col:'#f4f4f2',hp:170,empty:1},l,w);   // the same white police car as the rest of the city's
 gr(-l*.42,-w*.5,l*.84,10,'#1d4fa8');gr(-l*.42,w*.5-10,l*.84,10,'#1d4fa8');
 gr(-l*.08,-w*.36,36,w*.72,'#202124');gr(-l*.08+4,-w*.34,28,w*.33,f?'#ff2a1a':'#5a1010');gr(-l*.08+4,w*.01,28,w*.33,f?'#1a3a6a':'#2a7aff');   // the light bar
 G.globalAlpha=.35;gd(-l*.08+18,f?-w*.2:w*.2,110,f?'#ff3020':'#3080ff');G.globalAlpha=1;G.translate(l*.25,0);if(Math.cos(ang)<0)G.rotate(Math.PI);gt('CYBER CELL',0,9,24,'#1d4fa8','center',l*.32);G.restore()}   // the right way up, whichever way it's parked
// ---------- inside: the floor ----------
const SC_LOOKS=['#3f5fa8','#e8e2d0','#2a7f62','#8a1f2b','#c0c4c8','#1d3a5a','#d4b106','#6a4a8a','#f4f4f0','#5a6a3a'];
function scamRoom(){const props=[];
 for(const y0 of [620,900,1180])for(const [x0,x1] of [[220,1180],[1620,2580]]){const seats=[];for(let a=x0+80;a<x1-40;a+=160)seats.push(a);props.push({kind:'scamdesk',x:x0,y:y0,w:x1-x0,h:70,seats},{kind:'chairs',x:x0,y:y0+92,w:x1-x0,h:46})}
 props.push({kind:'board',x:170,y:80,w:560,h:200,which:0},{kind:'board',x:2070,y:80,w:560,h:200,which:1},{kind:'cooler',x:2630,y:1350,w:80,h:80},{kind:'sims',x:70,y:1240,w:180,h:130},
  {kind:'rack',x:2640,y:340,w:110,h:230},{kind:'pantry',x:55,y:330,w:120,h:240},{kind:'printer',x:780,y:330,w:130,h:84},{kind:'shred',x:1760,y:330,w:62,h:62},
  {kind:'glass',x:1070,y:44,w:12,h:340},{kind:'glass',x:1718,y:44,w:12,h:340},{kind:'plant',x:1110,y:1430,w:80,h:80},{kind:'plant',x:1610,y:1430,w:80,h:80});
 return{w:2800,h:1600,door:{l:1250,r:1550},counter:{x:1150,y:300,w:500,h:90},home:{x:1400,y:225},keeper:'VICKY',shirt:'#f4f4f0',walls:[],props}}
const SC_CHATTER=['Hello sir, this is Kevin from the Windows!','Ma\'am, your refund is ready. Kindly buy the cards.','No sir, I am not in India. I am in... Texas.','K-E-V-I-N. Kevin. Very common name.',
 'Sir, please do not go to the bank. The bank is also hacked.','Ma\'am, why are you crying? I am only helping.','Hello? Hello? ...He hung up, yaar.','Please do not turn off the computer, sir!',
 'Yes, I can hold. I am holding.','Sir, my supervisor will talk to you. ...Hello, this is supervisor.','Your IP address is expiring today only, ma\'am.','Steve! Bhai, lend me a charger.'];
const SC_PANIC=['RAID! RAID!','Pull the cables!','Delete everything!','Back door! Back door!','I was never here!','My mummy thinks I work at Infosys!','Hands up, everybody!','Nobody touch the computers!'];
const SC_EXIT={x:40,y:1480};   // the fire exit, bottom left: where the staff run to in a raid
const SC_COPS=[[[450,560],-Math.PI/2],[[1290,600],Math.PI],[[2100,840],-Math.PI/2],[[860,1120],-Math.PI/2],[[1400,460],-Math.PI/2],[[1960,1400],0]];   // where the Cyber Crime Cell end up: the desks, Vicky's
function scamChair(a,y,ang){G.save();G.translate(a,y);G.rotate(ang);   // an office chair: the star base on wheels, the seat, the backrest
 for(let s=0;s<5;s++){const g=s*1.2566+.3;gl([[0,0],[Math.cos(g)*22,Math.sin(g)*22]],'#26262b',4);gd(Math.cos(g)*22,Math.sin(g)*22,3.2,'#3a3a40')}
 gd(0,-2,20,'#3a3d46');gd(0,-2,15,'#454955');ge(0,20,24,8,0,'#2b2d34');gr(-18,17,36,3,'rgba(255,255,255,.12)');G.restore()}
function scamWorker(a,py,look,t,i){   // in an office chair, in a headset
 scamChair(a,py+6,0);
 person(a,py,-Math.PI/2+Math.sin(t*.7+i)*.15,look,t,false);
 gl([[a-13,py+2],[a,py-3],[a+13,py+2]],'#111',3.5);gd(a-14,py+2,5,'#1d1d1f');gd(a+14,py+2,5,'#1d1d1f');gl([[a-14,py+2],[a-9,py-13]],'#1d1d1f',2.5);gd(a-9,py-13,2.5,'#555')}
function scamCop(x,y,ang,t,moving,k){person(x,y,ang,{...COP_LOOK,ph:k*99,v:70},t,moving);
 const hx=x+Math.cos(ang)*2,hy=y+Math.sin(ang)*2;gd(hx,hy,11,'#4a3a1e');gd(hx+Math.cos(ang)*9,hy+Math.sin(ang)*9,6,'#3a2a12')}   // the peaked cap
function scamInside(m,t){const wl=m.wall,c=m.counter,raid=scamRaided(),now=performance.now(),ra=raid?(now-SC_RAID)/1000:0;
 gr(-2000,-2000,m.w+4000,m.h+4000,'#100d0b');gr(0,0,m.w,m.h,'#59616f');
 for(let a=0;a<m.w;a+=100)for(let b=0;b<m.h;b+=100){const v=rnd(a*.013+b*.071);gr(a,b,100,100,v<.33?'rgba(0,0,0,.09)':v<.66?'rgba(255,255,255,.025)':'rgba(0,0,0,.035)');gr(a,b,100,1.5,'rgba(0,0,0,.12)');gr(a,b,1.5,100,'rgba(0,0,0,.12)')}   // carpet tiles
 gr(1200,420,400,m.h-460,'#4a5160');gr(1200,420,8,m.h-460,'#3b4150');gr(1592,420,8,m.h-460,'#3b4150');   // the runner up the middle
 gr(m.door.l+20,m.h-wl-90,m.door.r-m.door.l-40,80,'#3a2a22');gt('WELCOME',(m.door.l+m.door.r)/2,m.h-wl-40,22,'#c8a070');   // the doormat
 for(let i=0;i<30;i++)ge(rnd(i+.4)*m.w,rnd(i+.9)*m.h,20+rnd(i)*30,12+rnd(i+.2)*16,rnd(i+.6)*3,'rgba(40,30,20,.16)');   // chai stains
 G.lineJoin='round';for(let k=0;k<4;k++)gl([[2650+k*8,570],[2640+k*8,600+k*3],[2600,606+k*3]],['#1e1e22','#2f4f6f','#c0392b','#1e1e22'][k],4);   // cables from the rack, under the desks
 const wc='#5d6168';
 for(const [x0,side] of [[0,1],[m.w-wl,-1]])for(const y0 of side>0?[640,920]:[640,920,1180]){gr(x0,y0,wl,200,'#9fc4d8');for(let s=0;s<200;s+=14)gr(x0,y0+s,wl,6,'rgba(230,236,240,.85)')}   // windows down the sides, blinds half shut
 gr(wl,wl,m.w-wl*2,24,'#0d47a1');gt('SAFE-NET GLOBAL SOLUTIONS · FLOOR 2 · SMILE WHILE YOU DIAL',m.w/2,wl+19,18,'#fff4d6');   // the back wall
 for(const [i,city] of ['NEW YORK','LONDON','SYDNEY'].entries()){const cx=1000+i*400,cy=wl+60;gd(cx,cy,26,'#f4f4f0');gd(cx,cy,23,'#1d1d1f');gd(cx,cy,20,'#f4f4f0');   // the clocks: what time it is where the marks are
  const h=((new Date().getUTCHours()+[-5,0,11][i])+24)%24;for(const [len,a] of [[11,(h%12)/12*Math.PI*2],[16,new Date().getUTCMinutes()/60*Math.PI*2]])gl([[cx,cy],[cx+Math.sin(a)*len,cy-Math.cos(a)*len]],'#1d1d1f',3);gt(city,cx,cy+44,14,'#d8dce4')}
 gr(760,70,130,150,'#c8a040');gr(768,78,114,134,'#f6f2e6');gt('EMPLOYEE',825,98,13,'#0d47a1');gt('OF THE MONTH',825,114,13,'#0d47a1');gd(825,152,26,'#a96f48');ge(825,140,24,14,0,'#1a120c');gt('STEVE',825,200,14,'#2a2420');   // the wall of fame
 gr(1900,70,140,150,'#0d47a1');gr(1906,76,128,138,'#123a7a');gt('THINK.',1970,114,20,'#ffffff');gt('DIAL.',1970,142,20,'#9fd8ff');gt('CLOSE.',1970,170,20,'#ffd24a');gt('$$$',1970,200,14,'#7ff0ad');   // a poster
 gr(wl,1400,wl+6,140,'#2a6a3a');gr(wl+2,1408,wl,124,raid?'#0d0d0d':'#3a8a4a');gr(wl+8,1374,60,22,'#1d7a3a');gt('EXIT',wl+38,1391,15,'#ffffff');   // the fire exit
 for(const q of m.props){
  if(q.kind==='board'){gr(q.x+8,q.y+10,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,'#9aa0a6');gr(q.x+10,q.y+10,q.w-20,q.h-20,'#f6f6f2');
   if(!q.which){gt("TODAY'S TARGET",q.x+q.w/2,q.y+46,24,'#c0392b');gt('$50,000',q.x+q.w/2,q.y+100,48,'#1d3a5a');gr(q.x+40,q.y+130,q.w-80,26,'#ddd');gr(q.x+40,q.y+130,(q.w-80)*.62,26,'#2e7d32');gt('NO LUNCH UNTIL TARGET',q.x+q.w/2,q.y+182,16,'#6a6058')}
   else{gt('TOP CALLERS',q.x+q.w/2,q.y+42,24,'#0d47a1');const s=scSave(),rows=[['STEVE (RAJESH)',4200],['KEVIN (SUNNY)',3100],['BRAD (PINKESH)',2750]];if(s.best)rows.push(['KEVIN (YOU)',s.best]);rows.sort((a,b)=>b[1]-a[1]);
    rows.slice(0,4).forEach(([n,v],k)=>{gt(`${k+1}. ${n}`,q.x+40,q.y+80+k*30,18,n.includes('YOU')?'#c0392b':'#2a2420','left');gt('$'+v.toLocaleString('en-US'),q.x+q.w-40,q.y+80+k*30,18,'#2e7d32','right')})}
   gr(q.x+q.w-70,q.y+q.h-6,50,8,'#c0392b');gr(q.x+q.w-130,q.y+q.h-6,50,8,'#1d5fa8')}   // the marker tray
  else if(q.kind==='cooler'){gr(q.x+6,q.y+8,q.w,q.h,'rgba(0,0,0,.25)');gr(q.x,q.y,q.w,q.h,'#e8ecee');gd(q.x+q.w/2,q.y+q.h/2,30,'rgba(70,150,220,.85)');gd(q.x+q.w/2,q.y+q.h/2,18,'rgba(140,200,240,.9)');gd(q.x+q.w/2-8,q.y+q.h/2-8,5,'rgba(255,255,255,.7)');
   for(let k=0;k<3;k++)gd(q.x-14,q.y+14+k*22,8,'#f4f4f0')}   // the bottle, the paper cups
  else if(q.kind==='sims'){for(let k=0;k<6;k++){const a=q.x+(k%3)*60,b=q.y+Math.floor(k/3)*65;gr(a+4,b+5,56,60,'rgba(0,0,0,.25)');gr(a,b,56,60,'#c8a070');gr(a,b+26,56,6,'#a8804a');gt('SIM',a+28,b+20,13,'#5a3a1a');gt(['JIO','AIRTEL','VI'][k%3],a+28,b+50,10,'#5a3a1a')}}   // boxes of SIM cards
  else if(q.kind==='rack'){gr(q.x+8,q.y+10,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,'#141518');gr(q.x+6,q.y+6,q.w-12,q.h-12,'#1f2125');   // the servers, every light blinking
   for(let r=0;r<9;r++){const yy=q.y+14+r*24;gr(q.x+12,yy,q.w-24,18,'#2a2d33');for(let l=0;l<5;l++){const on=raid?(r+l)%3===0&&Math.floor(t*3)%2:rnd(r*7+l+Math.floor(t*(2+l)))>.45;gd(q.x+22+l*14,yy+9,2.6,on?(l%2?'#ffb020':'#36e07a'):'#30343a')}}
   gt('SERVER',q.x+q.w/2,q.y+q.h+18,12,'#d8dce4')}
  else if(q.kind==='pantry'){gr(q.x+6,q.y+8,q.w,q.h,'rgba(0,0,0,.25)');gr(q.x,q.y,q.w,q.h,'#8a6a4a');gr(q.x+4,q.y+4,q.w-8,q.h-8,'#a07a52');   // the chai counter
   gd(q.x+40,q.y+50,20,'#c0c4c8');gd(q.x+40,q.y+50,13,'#8a8e94');gl([[q.x+56,q.y+44],[q.x+72,q.y+36]],'#8a8e94',4);   // the kettle
   for(let k=0;k<6;k++){const cx=q.x+28+(k%2)*42,cy=q.y+100+Math.floor(k/2)*30;gd(cx,cy,9,'#f4f0e6');gd(cx,cy,6,'#b07a3a')}   // glasses of chai
   gd(q.x+62,q.y+200,22,'#f4f4f0');for(let k=0;k<4;k++)gp([[q.x+52+(k%2)*16,q.y+190+Math.floor(k/2)*14],[q.x+64+(k%2)*16,q.y+190+Math.floor(k/2)*14],[q.x+58+(k%2)*16,q.y+202+Math.floor(k/2)*14]],'#d49a3a');gt('CHAI',q.x+q.w/2,q.y-10,12,'#d8dce4')}   // samosas
  else if(q.kind==='printer'){gr(q.x+6,q.y+8,q.w,q.h,'rgba(0,0,0,.25)');gr(q.x,q.y,q.w,q.h,'#d8d8d2');gr(q.x+10,q.y+10,q.w-20,22,'#a8a8a2');gr(q.x+18,q.y+q.h-26,q.w-36,20,'#f6f6f2');gd(q.x+q.w-16,q.y+q.h-14,4,raid?'#ff4030':'#36e07a');
   for(let k=0;k<3;k++)gr(q.x+q.w+8+k*3,q.y+10+k*20,46,30,'#f6f6f2')}   // and a stack of printed scripts
  else if(q.kind==='shred'){gr(q.x+5,q.y+6,q.w,q.h,'rgba(0,0,0,.25)');gr(q.x,q.y,q.w,q.h,'#2a2a2e');gr(q.x+8,q.y+8,q.w-16,6,'#111');gt('SHRED',q.x+q.w/2,q.y+q.h+14,10,'#d8dce4');
   if(raid)for(let k=0;k<6;k++)gr(q.x+10+k*8,q.y+14+((t*60+k*13)%40),2,10,'#f6f6f2')}   // working overtime
  else if(q.kind==='glass'){gr(q.x,q.y,q.w,q.h,'rgba(170,210,230,.35)');gr(q.x+q.w/2-1,q.y,2,q.h,'rgba(255,255,255,.6)')}   // Vicky's cabin
  else if(q.kind==='plant'){const cx=q.x+q.w/2,cy=q.y+q.h/2;gd(cx+4,cy+6,34,'rgba(0,0,0,.25)');gd(cx,cy,32,'#8a4a2a');for(let k=0;k<9;k++){const g=k*.7;ge(cx+Math.cos(g)*16,cy+Math.sin(g)*16,22,9,g,k%2?'#2e7d32':'#3f9a40')}}
  else if(q.kind==='scamdesk'){gr(q.x+10,q.y+12,q.w,q.h,'rgba(0,0,0,.28)');gr(q.x,q.y,q.w,q.h,'#ddd6c6');gr(q.x,q.y+q.h-4,q.w,4,'rgba(0,0,0,.12)');
   gr(q.x,q.y-6,q.w,12,'#2d4a6e');gr(q.x,q.y-6,q.w,3,'#4f73a0');   // the fabric partition along the back
   q.seats.forEach((a,k)=>{const r0=rnd(k+q.y*.37),dead=raid&&rnd(k*3.3+q.y)<.5,lit=raid?Math.floor(t*6+k)%2:1;
    if(k)gr(a-82,q.y-6,6,50,'#2d4a6e');   // the divider between seats
    gr(a-10,q.y+34,20,10,'#2a2a2e');gr(a-46,q.y+6,92,32,'#151518');   // the stand and the monitor
    const scr=raid?(dead?'#050505':lit?'#1d4fd0':'#0a2a7a'):r0<.15?'#f4f4f0':(k+q.y)%3?'#2a6aa0':'#1e5a8a';gr(a-42,q.y+9,84,26,scr);
    if(raid&&!dead)gt(':(',a-24,q.y+28,14,'#ffffff');
    else if(!raid){if(r0<.15){gr(a-38,q.y+12,76,6,'#c0392b');gt('VIRUS ALERT',a,q.y+30,10,'#c0392b')}else for(let l=0;l<3;l++)gr(a-36,q.y+14+l*7,24+rnd(k+l+q.y)*44,3,'rgba(255,255,255,.55)')}   // the script, or the fake alert they show the mark
    gr(a+30,q.y+8,10,10,'#f4e04a');   // a sticky note: the password
    gr(a-32,q.y+46,64,16,'#2e2e33');for(let l=0;l<3;l++)gr(a-29,q.y+49+l*4,58,1.5,'#4a4a52');ge(a+44,q.y+54,5,7,0,'#2e2e33');   // keyboard and mouse
    if(r0>.5){gd(a-60,q.y+52,8,'#f4f0e6');gd(a-60,q.y+52,5.5,'#b07a3a')}   // a glass of chai
    if(r0<.3){G.save();G.translate(a+64,q.y+40);G.rotate(r0*2-.3);gr(-14,-18,28,36,'#f6f6f2');for(let l=0;l<4;l++)gr(-10,-12+l*7,20,1.5,'#9a9a9a');G.restore()}   // a page of the script
    else if(r0>.8){gr(a+56,q.y+30,14,26,'#1d1d1f');gr(a+58,q.y+32,10,18,'#3a6a9a')}})}   // a burner phone
  else if(q.kind==='chairs'){const desk=m.props.find(o=>o.kind==='scamdesk'&&o.x===q.x&&o.y===q.y-92);desk.seats.forEach((a,k)=>{const i=k+q.y,py=q.y+22,look={shirt:SC_LOOKS[Math.floor(rnd(i*3.1)*SC_LOOKS.length)],hair:'#1a120c',v:70,ph:k};
    if(ngCut){scamChair(a+16*(rnd(i)-.5),py+22,rnd(i*3)*2-1);return}   // the fire alarm: everybody is out (js/naag.js)
    if(!raid){scamWorker(a,py,look,t,i);return}
    scamChair(a+16,py+20,.5);   // the chair, pushed back
    if(rnd(i*1.9)<.35){person(a,py-20,Math.PI/2,look,t,false);gd(a-7,py-14,5,'#a96f48');gd(a+7,py-14,5,'#a96f48');return}   // down by the desk, hands on head
    const pr=cl(ra*(.28+rnd(i)*.22)-rnd(i*2.7)*.3);if(pr>=1)return;const ex=SC_EXIT.x+60,ey=SC_EXIT.y-20,mx=a<1400?a:1400,my=1400;   // running for the fire exit
    const seg=pr<.5?[[a,py],[mx,my],pr*2]:[[mx,my],[ex,ey],pr*2-1],[[x0,y0],[x1,y1],u]=seg;person(x0+(x1-x0)*u,y0+(y1-y0)*u,Math.atan2(y1-y0,x1-x0),look,t,true)})}}
 if(!raid){gd(1400,232,30,'#3a2418');ge(1400,206,30,10,0,'#2a1a10');if(!ngCut)drawKeeper(m,t)}   // Vicky's big leather chair (and Vicky): in a raid, he is long gone
 else gd(1400,240,30,'#3a2418');
 gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.25)');gr(c.x,c.y,c.w,c.h,'#5a3a22');gr(c.x,c.y,c.w,8,'rgba(255,255,255,.15)');gr(c.x+c.w-90,c.y-120,90,120,'#5a3a22');   // Vicky's desk, an L of it
 for(const [ox,w] of [[30,110],[150,110]]){gr(c.x+ox,c.y+12,w,48,'#1d1d1f');gr(c.x+ox+6,c.y+17,w-12,36,raid?'#050505':'#5aa0d0')}   // two monitors
 gr(c.x+280,c.y+58,110,24,'#f4f0e6');gt('VICKY SIR · TEAM LEAD',c.x+335,c.y+75,9,'#1d3a5a');
 gd(c.x+c.w-45,c.y-80,14,'#d4a020');gr(c.x+c.w-52,c.y-64,14,14,'#8a6a10');   // a trophy: BEST TEAM LEAD 2023
 if(!raid){gr(c.x+290,c.y+10,90,40,'#6a6e76');gr(c.x+300,c.y+16,70,6,'#3a3e46');if(ngArmed()||ngCut){G.save();G.translate(NG_C4.x,NG_C4.y);G.scale(1.5,1.5);bombShape('remote',G,t);G.restore();if(Math.floor(t*(ngCut?5:2))%2)gd(NG_C4.x,NG_C4.y,26,'rgba(90,255,130,.22)')}else for(let k=0;k<4;k++)gr(c.x+400+k*5,c.y+14+k*6,80,40,'#4a8a4a');gd(c.x+470,c.y+68,12,'#c9955a')}   // the cash box, a stack of cash (or the C4 that took its place: js/naag.js), a glass of chai
 else{gr(c.x+300,c.y+14,70,40,'#e8c84a');gt('EVIDENCE',c.x+335,c.y+38,10,'#3a2a00')}   // bagged and tagged
 for(const [fx,fy] of [[1400,830],[1400,1110]]){const a=t*(raid?2:5);gd(fx,fy,14,'#e8e8e4');for(let k=0;k<3;k++){const b=a+k*Math.PI*2/3;gl([[fx,fy],[fx+Math.cos(b)*70,fy+Math.sin(b)*70]],'rgba(240,240,236,.85)',12)}}   // ceiling fans over the runner
 for(const y of [520,830,1110,1390])for(const x0 of [450,950,1850,2350]){ge(x0,y,170,46,0,raid?'rgba(255,255,255,.02)':'rgba(255,255,230,.07)');gr(x0-110,y-7,220,14,'#c8ccd0');gr(x0-104,y-4,208,8,raid&&Math.floor(t*7+x0)%3===0?'#7a7a74':'#fdfdf6')}   // tube lights, one flickering in a raid
 if(raid){   // the Cyber Crime Cell, through the front door and over every desk
  const dx=(m.door.l+m.door.r)/2,dy=m.h-60;
  SC_COPS.forEach(([[tx,ty],face],k)=>{const u=cl((ra-.4-k*.35)/2.4),x0=dx+(k-2.5)*30,mx=k===4?1400:tx,my=k===4?600:Math.max(ty,1400);
   const [px,py,ang,mov]=u<1?(u<.5?[x0+(mx-x0)*u*2,dy+(my-dy)*u*2,Math.atan2(my-dy,mx-x0),1]:[mx+(tx-mx)*(u*2-1),my+(ty-my)*(u*2-1),Math.atan2(ty-my,tx-mx),1]):[tx,ty,face,0];
   scamCop(px,py,ang,t,mov,k);if(k===4&&u>=1)gt('INSPECTOR RAO',px,py-46,14,'#ffd24a');else if(k===0)gt('CYBER CRIME CELL',px,py-46,13,'#ffd24a')});
  for(let i=0;i<40;i++){const a0=rnd(i+.13)*m.w,b0=500+rnd(i+.51)*900,age=ra*(.6+rnd(i)*.8);if(age>6)continue;   // the scripts, all over the floor
   G.save();G.translate(a0+Math.sin(age*2+i)*40*Math.min(1,age),b0+Math.min(1,age/1.5)*60);G.rotate(rnd(i+.7)*6+Math.min(age,1.5)*2);gr(-14,-18,28,36,'#f6f6f2');gr(-10,-12,20,1.5,'#9a9a9a');gr(-10,-6,16,1.5,'#9a9a9a');G.restore()}
  gr(m.door.l,m.h-wl-6,m.door.r-m.door.l,6,'#f2c418');for(let k=m.door.l;k<m.door.r;k+=60)gr(k,m.h-wl-6,30,6,'#1d1d1f')}   // tape across the door
 gr(0,0,m.w,wl,wc);gr(0,0,wl,m.h,wc);gr(m.w-wl,0,wl,m.h,wc);gr(0,m.h-wl,m.door.l,wl,wc);gr(m.door.r,m.h-wl,m.w-m.door.r,wl,wc);gr(m.door.l,m.h-wl,m.door.r-m.door.l,wl,'rgba(200,230,240,.5)');
 gr(0,1400,wl,140,raid?'#0d0d0d':'#2a6a3a');   // the fire exit, through the wall (open in a raid)
 const desks=m.props.filter(o=>o.kind==='scamdesk'),seats=desks.flatMap(d=>d.seats.map(a=>[a,d.y+114]));   // the chatter, one desk at a time
 const per=raid?700:2300,n=Math.floor(now/per),age=now%per,[sx,sy]=seats[Math.floor(rnd(n*1.7)*seats.length)],L=raid?SC_PANIC:SC_CHATTER,txt=L[Math.floor(rnd(n*2.3)*L.length)];
 if(age<per-300&&!ngCut){G.font='bold 20px system-ui,sans-serif';const tw=G.measureText(txt).width+24;gr(sx-tw/2,sy-108,tw,38,'rgba(18,13,8,.86)');gp([[sx-8,sy-70],[sx+8,sy-70],[sx,sy-58]],'rgba(18,13,8,.86)');gt(txt,sx,sy-82,20,raid?'#ff8a80':'#fff4d6')}
 if(raid){const f=Math.floor(t*4)%2;G.fillStyle=f?'rgba(255,30,20,.12)':'rgba(30,80,255,.12)';G.fillRect(0,0,m.w,m.h);   // the raid
  const g=G.createRadialGradient((m.door.l+m.door.r)/2,m.h,0,(m.door.l+m.door.r)/2,m.h,900);g.addColorStop(0,f?'rgba(255,40,30,.35)':'rgba(40,90,255,.35)');g.addColorStop(1,'rgba(0,0,0,0)');G.fillStyle=g;G.fillRect(0,m.h-900,m.w,900)}   // the lights on the jeeps, through the glass doors
 if(atCounter()&&!paused){gr(c.x+c.w/2-190,c.y+c.h+30,380,40,'rgba(0,0,0,.78)');gt(raid?'VICKY HAS RUN FOR IT':ngDeskText(),c.x+c.w/2,c.y+c.h+58,20,'#ffe7a8')}}
// ---------- the calls ----------
const scSave=()=>save.scam||(save.scam={shifts:0,best:0,total:0,calls:0});
const scamOpen=()=>(save.chapter||1)>=2||!!(typeof cheats!=='undefined'&&cheats.callc);   // locked until Chapter 2 (save.chapter=2, once there is one), or the cheat
let SC=null,SC_RAID=0;
const scamRaided=()=>!!SC_RAID;   // raided: the Cyber Crime Cell has the place until you lose them (the loop at the bottom)
const SC_CUT=.1,SC_RATE=83,SC_CALLS=3;
const SC_NAMES=[['DOROTHY',81,'TOLEDO, OHIO'],['HAROLD',77,'TAMPA, FLORIDA'],['MARGARET',84,'LEEDS, ENGLAND'],['BEV',69,'PERTH, AUSTRALIA'],['GERALD',73,'PHOENIX, ARIZONA'],['NORMA',88,'BOISE, IDAHO'],
 ['CHAD',34,'AUSTIN, TEXAS'],['LINDA',62,'DAYTON, OHIO'],['FRANK',79,'SCRANTON, PENNSYLVANIA'],['PATRICIA',71,'CALGARY, CANADA'],['WALTER',90,'RENO, NEVADA'],['KYLE',29,'PORTLAND, OREGON'],['EILEEN',75,'CORK, IRELAND'],['DOUG',66,'OMAHA, NEBRASKA']];
const SC_KINDS=['NICE','SCARY','TECH','THREAT'],SC_KCOL=['#2e7d32','#c0392b','#1d5fa8','#6a3fa0'];
const SC_LINES=[
 ['Good morning! How is the weather in your beautiful city?','My name is Kevin. Very American name. I am here to help you only.','You sound like a very smart person. Very smart.','Please, take your time. I am here for you.','Have you eaten? Eat something, then we fix the computer together.','My own grandmother has this same computer. Very nice computer.'],
 ['Hackers are inside your computer RIGHT NOW!','Your bank account will be frozen in thirty minutes!','Do not turn off the computer! Very dangerous!','The virus is spreading to your printer!','Every second, the hackers are downloading your photos!'],
 ['Please open the Event Viewer. You see the red errors? Very bad.','Type "tree" and press enter. All this scrolling? Those are hackers.','Your IP address has expired. I must renew it from the server.','Your firewall is showing a 404 of the motherboard.','I am connecting through the cloud server, port number 1-2-3.'],
 ['If you hang up, your Social Security number will be cancelled.','The police are already on the way to your house.','Do not tell your bank. The bank is also hacked.','If you do not cooperate there will be a warrant for you.','I am a federal officer. Badge number 1-2-3-4. Very real badge.']];
// each sort of mark: start trust and patience, what each kind of line does to [trust, patience], what they pay out ($)
const SC_TYPES={
 nana:{trust:15,pat:100,fx:[[16,0],[10,-6],[20,0],[-12,-28]],pay:[200,550],
  good:['Oh, thank you dear, you\'re so kind.','Oh my goodness. Let me find my glasses.','My grandson does the computer usually. You sound just like him.','Whatever you say, sweetheart.','Oh, I knew something was wrong with it!'],
  bad:['Oh dear, you\'re frightening me...','Why are you shouting at me, young man?','I don\'t like this. I\'ll call my daughter.'],
  hang:'I think I\'ll call my grandson instead. Goodbye now.',no:'Gift cards? To fix a computer? ...I\'m calling my son. Goodbye.',yes:'Alright dear, I\'m at the store. Reading the numbers now...'},
 panic:{trust:10,pat:90,fx:[[2,-10],[22,0],[-6,-18],[18,-4]],pay:[150,450],
  good:['OH NO. OH NO NO NO. WHAT DO I DO?!','I KNEW IT! I knew that email was weird!','Okay okay okay, tell me what to click!','Should I unplug the fridge too?!'],
  bad:['Why are you so CALM?! This is an emergency!','I don\'t understand computer words, just FIX IT!','Stop chit-chatting, they\'re hacking me!'],
  hang:'I can\'t handle this! *click*',no:'Wait, gift cards?! Is THIS the scam?! *click*',yes:'Okay! Buying them! Buying them now! Here are the numbers!'},
 skeptic:{trust:0,pat:75,fx:[[-4,-16],[-10,-24],[16,-6],[-20,-40]],pay:[700,1500],
  good:['Hm. Okay. That error does look bad.','Fine. Go on.','...I\'m listening.','Huh. I didn\'t know that.'],
  bad:['That\'s not how any of this works.','Microsoft doesn\'t call people.','This sounds like a script, buddy.'],
  hang:'Get a real job. *click*',no:'And there it is. Gift cards. Nice try. *click*',yes:'...Fine. If it fixes the server. Here\'s the code.'},
 baiter:{trust:20,pat:100,fx:[[18,0],[18,0],[18,0],[18,0]],pay:[0,0],
  good:['Wow, a virus! Which one? The cool one?','Okay, I\'m opening the Windows. All forty-seven of them.','Kevin, my man! Is it raining in Kolkata? I mean... Texas.','Sure thing! Let me just start... recording... I mean typing.','My cat is also hacked. Can you fix the cat?'],
  bad:[],hang:'',no:'',yes:''},
 sting:{trust:15,pat:100,fx:[[16,0],[10,-6],[20,0],[-12,-28]],pay:[0,0],
  good:['Yes, I\'ll cooperate fully. Tell me exactly what you want me to do.','Mm-hm. And what is your company\'s name again?','Where are you calling from, son? The address?','Go on. I\'m writing all of this down.'],
  bad:['Is that so.','Interesting. Keep talking.'],hang:'',no:'',yes:''}};
const SC_MEH=['Mm-hm.','Okay...','I see.','Uh huh.'];
function scamPick(){const s=scSave(),r=Math.random(),sting=s.shifts>=2?Math.min(.22,.05*s.shifts):0;
 return r<sting?'sting':r<sting+.14?'baiter':r<sting+.14+.2?'skeptic':r<sting+.14+.2+.27?'panic':'nana'}
function scamCall(){const used=SC.used,pool=SC_NAMES.filter(n=>!used.includes(n[0])),n=pool[Math.floor(Math.random()*pool.length)];used.push(n[0]);
 const type=scamPick(),T=SC_TYPES[type];SC.n++;SC.mark={name:n[0],age:n[1],place:n[2],type,trust:T.trust,pat:T.pat,last:-1,turns:0};SC.phase='talk';SC.log=[{who:'sys',t:`Dialling ${n[2]}... ringing...`},{who:'them',t:'Hello?'}];scamDeal()}
function scamDeal(){SC.opts=SC_LINES.map((L,k)=>({k,t:L[Math.floor(Math.random()*L.length)]}))}
function scamSay(who,t){SC.log.push({who,t});if(SC.log.length>40)SC.log.shift()}
function scamEnd(res,txt,col){SC.phase='result';SC.res={res,txt,col};SC.mark.over=1;scSave().calls++}
function scamLine(k){const m=SC.mark,T=SC_TYPES[m.type];if(SC.phase!=='talk')return;const [dt,dp]=T.fx[k];let tr=dt,pa=dp-7;
 if(k===m.last){tr=tr>0?Math.round(tr/2):tr;pa-=6}   // you said that already
 m.trust=Math.max(0,Math.min(100,m.trust+tr));m.pat=Math.max(0,Math.min(100,m.pat+pa));m.last=k;m.turns++;scamSay('you',SC.opts[k].t);
 if(m.type==='baiter'&&m.turns>=6){scamBait();return}
 if(m.pat<=0){scamSay('them',T.hang);scamEnd('hang','HUNG UP','#f1b26a');return}
 scamSay('them',tr>=12?T.good[Math.floor(Math.random()*T.good.length)]:tr<=0&&T.bad.length?T.bad[Math.floor(Math.random()*T.bad.length)]:SC_MEH[Math.floor(Math.random()*SC_MEH.length)]);scamDeal()}
function scamBait(){scamSay('them','And THAT is the moment, chat! Say hi to Kevin, everybody! All two million of you!');scamSay('sys','Vicky, from across the room: "Again a YouTuber?! NEXT CALL!"');scamEnd('bait','IT WAS A YOUTUBER','#ff8ad8')}
function scamAsk(){const m=SC.mark,T=SC_TYPES[m.type];if(SC.phase!=='talk')return;const amt=Math.max(100,Math.round((T.pay[0]+Math.random()*(T.pay[1]-T.pay[0]))*(.5+m.trust/200)/50)*50);
 scamSay('you',`To protect your money, please buy $${amt||500} of PLAYSHOP gift cards and read me the numbers.`);m.turns++;
 if(m.type==='baiter'){scamBait();return}
 if(m.type==='sting'){scamSay('them','Thank you, "Kevin". This is Inspector Rao, Cyber Crime Cell. We have traced this line. Nobody move.');scamEnd('sting','CYBER CRIME CELL!','#ff5a3a');return}
 if(Math.random()<Math.max(0,Math.min(.97,(m.trust-35)/55))){scamSay('them',T.yes);SC.take+=amt;scamEnd('paid',`+$${amt.toLocaleString('en-US')}`,'#7ff0ad');return}
 m.trust=Math.max(0,m.trust-25);m.pat-=45;if(m.pat<=0){scamSay('them',T.no);scamEnd('hang','THEY SMELLED IT','#f1b26a');return}
 scamSay('them',['Gift cards? Why would I need gift cards?','Hold on... that doesn\'t sound right.','My bank never asks for that...'][Math.floor(Math.random()*3)]);scamDeal()}
function scamHang(){if(SC.phase!=='talk')return;scamSay('sys','You hang up on them.');scamEnd('drop','HUNG UP ON THEM','#b8b0a0')}
function scamNext(){if(SC.res&&SC.res.res==='sting'){scamRaid();return}if(SC.n>=SC_CALLS){scamSummary();return}scamCall()}
function scamSummary(){const s=scSave(),cut=Math.round(SC.take*SC_RATE*SC_CUT);SC.phase='summary';SC.cut=cut;s.shifts++;s.total+=cut;if(SC.take>s.best)s.best=SC.take;
 if(cut){save.money=(save.money||0)+cut;save.txns=save.txns||[];save.txns.push({from:'SAFE-NET GLOBAL',amt:cut,at:Date.now()})}writeSave();
 SC.vicky=!SC.take?'Zero dollars?! Zero! ...Go home. Come back tomorrow and do better.':SC.take<500?'Hmm. Not bad for a Kevin. Not good also.':SC.take<1100?'Very good, very good! You are a natural, my friend.':'WAH! Employee of the month! Here, take a samosa.'}
function scamRaid(){SC_RAID=performance.now();closeScam();if(typeof WS!=='undefined')WS.scam=1;held.clear();shake=Math.max(shake,14);rumble(500,.8,.8);   // three stars, the moment you are back out on the street (js/wanted.js)
 setTimeout(()=>{if(area==='shop')think('The Cyber Crime Cell! Everyone is running for the fire exit. I have to get out of here!',3600)},2700)}
function scamRaidHud(){if(!SC_RAID||area!=='shop'||paused)return;const a=(performance.now()-SC_RAID)/1000;if(a>2.6)return;   // RAID!
 const f=Math.floor(a*6)%2,k=cl(Math.min(a/.15,(2.6-a)/.4));x.save();x.globalAlpha=k;
 rect(0,0,W,H,f?'rgba(255,20,10,.22)':'rgba(20,60,255,.22)');const e=26;rect(0,0,W,e,f?'#ff2a1a':'#2a5aff');rect(0,H-e,W,e,f?'#2a5aff':'#ff2a1a');
 const z=1+Math.max(0,.4-a)*2.5;x.translate(640,330);x.scale(z,z);rect(-330,-70,660,140,'rgba(10,8,6,.88)');rect(-330,-70,660,6,'#f2c418');rect(-330,64,660,6,'#f2c418');
 label('RAID!',4,24,84,'#000');label('RAID!',0,20,84,f?'#ff5a3a':'#ffffff');label('CYBER CRIME CELL · NOBODY MOVE',0,56,18,'#f2c418');x.restore()}
// lose the police and it is over: the Cyber Crime Cell packs up, and SAFE-NET is back in business
(function scamRaidLoop(){if(SC_RAID&&typeof screen!=='undefined'&&screen==='game'&&!paused&&area!=='shop'&&typeof WS!=='undefined'&&!WS.scam&&!WS.stars&&performance.now()-SC_RAID>1500){
  SC_RAID=0;setTimeout(()=>think('Lost the Cyber Crime Cell. By tomorrow SAFE-NET will be dialling again like nothing happened.',3800),900)}
 requestAnimationFrame(scamRaidLoop)})();
function openScam(){const s=scSave();if(scamRaided()){think('The floor is in chaos. Vicky has already run for it with the cash box.',3000);return}
 pauseGame();page='scam';SC={n:0,take:0,used:[],phase:'intro',log:[],opts:[]};
 SC.intro=!s.shifts?'You! New joiner? Sit, sit. Headset, script, three calls. Your name is now KEVIN. Ten percent of what you bring in is yours. Go!':
  ['Kevin! Back again? Three calls. Go, go, go.','The Americans are waking up. Headset on, Kevin.','Remember: be nice, scare them a little, then the cards.'][s.shifts%3]}
function closeScam(){SC=null;page='main';resumeGame()}
// ---------- the call screen ----------
const SCP={x:140,y:40,w:1000,h:640};
const scOpt=k=>({x:SCP.x+350+(k%2)*318,y:SCP.y+392+Math.floor(k/2)*78,w:308,h:70});
const SC_ASK={x:SCP.x+350,y:SCP.y+556,w:420,h:56},SC_HANG={x:SCP.x+786,y:SCP.y+556,w:190,h:56},SC_GO={x:SCP.x+SCP.w/2-160,y:SCP.y+SCP.h-96,w:320,h:58},SC_NEXT={...SC_GO,x:SC_GO.x+170};
function scWrap(t,maxW,size){x.font=`bold ${size}px system-ui,sans-serif`;const out=[];let ln='';for(const w of t.split(' ')){const tt=ln?ln+' '+w:w;if(x.measureText(tt).width>maxW&&ln){out.push(ln);ln=w}else ln=tt}if(ln)out.push(ln);return out}
function scamKey(k){if(!SC)return;
 if(SC.phase==='intro'){if(['enter',' ','e'].includes(k))scamCall();else if(['escape','q','backspace'].includes(k))closeScam();return}
 if(SC.phase==='summary'){if(['enter',' ','e','escape'].includes(k))closeScam();return}
 if(SC.phase==='result'){if(['enter',' ','e'].includes(k))scamNext();return}
 const i='1234'.indexOf(k);if(i>=0){scamLine(i);return}
 if(k==='5'||k==='g')scamAsk();else if(k==='h'||k==='escape')scamHang()}
function scamTap(px,py){if(!SC)return;const inr=r=>px>r.x&&px<r.x+r.w&&py>r.y&&py<r.y+r.h;
 if(SC.phase==='intro'||SC.phase==='summary'||SC.phase==='result'){if(inr(SC.phase==='result'?SC_NEXT:SC_GO))scamKey('enter');else if(!inr(SCP)&&SC.phase==='intro')closeScam();return}
 for(let k=0;k<4;k++)if(inr(scOpt(k))){scamLine(k);return}
 if(inr(SC_ASK))scamAsk();else if(inr(SC_HANG))scamHang()}
function scamFace(cx,cy,m){const old=m.age>55;disc(cx,cy,46,'#2a3a4a');disc(cx,cy+6,32,'#f0c8a8');
 x.beginPath();x.arc(cx,cy,33,Math.PI*1.05,Math.PI*1.95);x.lineWidth=14;x.strokeStyle=old?'#d8d8d8':'#6a4a2a';x.stroke();disc(cx-11,cy+4,3.5,'#2a1c14');disc(cx+11,cy+4,3.5,'#2a1c14');
 if(old){x.strokeStyle='#4a3a30';x.lineWidth=2;for(const k of [-1,1]){x.beginPath();x.arc(cx+k*11,cy+4,8,0,7);x.stroke()}}   // reading glasses
 x.beginPath();x.arc(cx,cy+18,9,.2,Math.PI-.2);x.strokeStyle='#8a4a3a';x.lineWidth=3;x.stroke()}
function scamBar(a,b,w,v,col,name){rect(a,b,w,16,'#26302a');rect(a,b,w*v/100,16,col);label(name,a,b-6,12,'#b8b0a0','left');label(Math.round(v)+'',a+w,b-6,12,'#e8dcc0','right')}
function scamScreen(){if(!SC)return;const P0=SCP,now=performance.now();
 rect(0,0,W,H,'rgba(6,8,14,.8)');rect(P0.x,P0.y,P0.w,P0.h,'#151c26');x.strokeStyle='#2f5f9f';x.lineWidth=3;x.strokeRect(P0.x,P0.y,P0.w,P0.h);
 rect(P0.x,P0.y,P0.w,60,'#0d47a1');label('SAFE-NET GLOBAL SOLUTIONS',P0.x+24,P0.y+38,22,'#ffffff','left');
 label(SC.phase==='intro'||SC.phase==='summary'?'SHIFT':`CALL ${SC.n} OF ${SC_CALLS}  ·  SHIFT TAKE $${SC.take.toLocaleString('en-US')}`,P0.x+P0.w-24,P0.y+38,16,'#bcd4f6','right');
 if(SC.phase==='intro'||SC.phase==='summary'){const sum=SC.phase==='summary';
  label(sum?'END OF SHIFT':'VICKY SIR',P0.x+P0.w/2,P0.y+130,30,'#ffe7a8');
  scWrap(`"${sum?SC.vicky:SC.intro}"`,760,20).forEach((l,i)=>label(l,P0.x+P0.w/2,P0.y+190+i*30,20,'#fff4d6'));
  if(sum){label(`TAKE THIS SHIFT: $${SC.take.toLocaleString('en-US')}`,P0.x+P0.w/2,P0.y+330,22,'#9fd8ff');
   label(SC.cut?`YOUR ${Math.round(SC_CUT*100)}%: ${typeof rupees==='function'?rupees(SC.cut):'₹'+SC.cut}${phoneOn()?' · PAID TO BUCKME':''}`:`YOUR ${Math.round(SC_CUT*100)}% OF NOTHING: NOTHING`,P0.x+P0.w/2,P0.y+370,24,SC.cut?'#7ff0ad':'#ff8a80');
   const s=scSave();label(`SHIFTS WORKED: ${s.shifts} · BEST SHIFT: $${s.best.toLocaleString('en-US')} · EARNED IN ALL: ${typeof rupees==='function'?rupees(s.total):'₹'+s.total}`,P0.x+P0.w/2,P0.y+420,14,'#b8b0a0')}
  else{label('HOW IT WORKS',P0.x+P0.w/2,P0.y+330,16,'#9fd8ff');
   ['Pick a line off the script: NICE, SCARY, TECH or THREAT. Watch how they react.','Every sort of mark likes different things. The wrong lines cost you TRUST and PATIENCE.','When their TRUST is high, ASK for the gift cards. Too early and they smell it.','Watch out for YouTubers. And for anyone who wants your address.']
    .forEach((l,i)=>label(l,P0.x+P0.w/2,P0.y+366+i*28,15,'#e8dcc0'))}
  rect(SC_GO.x,SC_GO.y,SC_GO.w,SC_GO.h,sum?'#2e7d32':'#c0392b');label(keyOrTap(K('E')+': ','')+(sum?'DONE':'PUT THE HEADSET ON'),SC_GO.x+SC_GO.w/2,SC_GO.y+37,18,'#fff4d6');
  if(!sum)label(keyOrTap('ESC: NOT TODAY','✕: NOT TODAY'),P0.x+P0.w/2,P0.y+P0.h-16,12,'#7a8a9a');return}
 const m=SC.mark;rect(P0.x+20,P0.y+80,310,P0.h-100,'#1d2632');   // the mark's card
 scamFace(P0.x+175,P0.y+150,m);label(m.name+', '+m.age,P0.x+175,P0.y+230,22,'#fff4d6');label(m.place,P0.x+175,P0.y+256,14,'#9fb0c0');
 scamBar(P0.x+44,P0.y+300,262,m.trust,m.trust>=70?'#7ff0ad':m.trust>=40?'#e8c04a':'#e8583a','TRUST');scamBar(P0.x+44,P0.y+350,262,m.pat,m.pat>=50?'#5f9ad8':'#e8583a','PATIENCE');
 rect(P0.x+40,P0.y+396,270,150,'#f4e98a');label("VICKY'S SCRIPT",P0.x+175,P0.y+420,14,'#5a3a1a');   // a sticky note
 ['Grannies like nice + tech','Panickers like scary','Skeptics only buy tech','Ask when TRUST is high','Careful: cops ask questions'].forEach((l,i)=>label('· '+l,P0.x+56,P0.y+446+i*21,13,'#3a2a1a','left'));
 label(SC.phase==='talk'?'● ON CALL':'CALL ENDED',P0.x+175,P0.y+P0.h-36,14,SC.phase==='talk'?(Math.floor(now/500)%2?'#ff5a3a':'#a03a2a'):'#7a8a9a');
 const tx=P0.x+350,tw=626,ty0=P0.y+80,th=300;rect(tx,ty0,tw,th,'#0e141c');   // the transcript, newest at the bottom
 x.save();x.beginPath();x.rect(tx,ty0,tw,th);x.clip();let yy=ty0+th-14;
 for(let i=SC.log.length-1;i>=0&&yy>ty0;i--){const e=SC.log[i],ls=scWrap(e.t,tw-120,15),who=e.who==='you'?'YOU':e.who==='them'?m.name:'';
  for(let j=ls.length-1;j>=0;j--){label(ls[j],e.who==='you'?tx+tw-16:tx+(who?110:16),yy,15,e.who==='you'?'#9fd8ff':e.who==='them'?'#fff4d6':'#f1b26a',e.who==='you'?'right':'left');if(j===0&&e.who==='them')label(who+':',tx+16,yy,13,'#9fb0c0','left');yy-=22}yy-=8}
 x.restore();
 if(SC.phase==='talk'){SC.opts.forEach((o,k)=>{const r=scOpt(k);rect(r.x,r.y,r.w,r.h,'#233040');rect(r.x,r.y,6,r.h,SC_KCOL[k]);label(keyOrTap(k+1+' · ','')+SC_KINDS[k],r.x+16,r.y+20,12,SC_KCOL[k]==='#6a3fa0'?'#b89ae8':SC_KCOL[k],'left');
   scWrap(o.t,r.w-30,13).slice(0,2).forEach((l,i)=>label(l,r.x+16,r.y+40+i*17,13,'#e8dcc0','left'))});
  rect(SC_ASK.x,SC_ASK.y,SC_ASK.w,SC_ASK.h,m.trust>=70?'#c88a10':'#6a5a30');label(keyOrTap('5 · ','')+'ASK FOR THE GIFT CARDS',SC_ASK.x+SC_ASK.w/2,SC_ASK.y+35,17,'#fff4d6');
  rect(SC_HANG.x,SC_HANG.y,SC_HANG.w,SC_HANG.h,'#4a4a52');label(keyOrTap('H · ','')+'HANG UP',SC_HANG.x+SC_HANG.w/2,SC_HANG.y+35,16,'#e8dcc0')}
 else{const r=SC.res;rect(tx,P0.y+392,tw,148,'#0e141c');label(r.txt,tx+tw/2,P0.y+460,40,r.col);
  label(r.res==='paid'?`${typeof rupees==='function'?rupees(Math.round(parseInt(r.txt.replace(/\D/g,''))*SC_RATE*SC_CUT)):''} OF THAT IS YOURS`:r.res==='sting'?'THEY HAVE TRACED THE LINE':r.res==='bait'?'TWO MILLION PEOPLE JUST WATCHED YOU':'NEXT ONE',tx+tw/2,P0.y+500,15,'#b8b0a0');
  rect(SC_NEXT.x,SC_NEXT.y,SC_NEXT.w,SC_NEXT.h,r.res==='sting'?'#c0392b':'#2e5f9f');label(r.res==='sting'?`${K('E')}: RUN!`:SC.n>=SC_CALLS?`${K('E')}: END THE SHIFT`:`${K('E')}: NEXT CALL`,SC_NEXT.x+SC_NEXT.w/2,SC_NEXT.y+37,18,'#fff4d6')}}
