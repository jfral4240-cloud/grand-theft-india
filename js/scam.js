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
// Get out: walk out the door and you have two stars (CYBER FRAUD, js/wanted.js). Ten percent of what you bring in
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
 if(scamRaided()){const f=Math.floor(t*4)%2;gd(d.x-260,C.y-120,40,f?'rgba(255,40,30,.6)':'rgba(40,90,255,.6)');gd(d.x+260,C.y-120,40,f?'rgba(40,90,255,.6)':'rgba(255,40,30,.6)')}}   // the raid: lights flashing at the door
// ---------- inside: the floor ----------
const SC_LOOKS=['#3f5fa8','#e8e2d0','#2a7f62','#8a1f2b','#c0c4c8','#1d3a5a','#d4b106','#6a4a8a','#f4f4f0','#5a6a3a'];
function scamRoom(){const props=[];
 for(const y0 of [620,900,1180])for(const [x0,x1] of [[220,1180],[1620,2580]]){const seats=[];for(let a=x0+80;a<x1-40;a+=160)seats.push(a);props.push({kind:'scamdesk',x:x0,y:y0,w:x1-x0,h:70,seats},{kind:'chairs',x:x0,y:y0+92,w:x1-x0,h:46})}
 props.push({kind:'board',x:170,y:80,w:560,h:200,which:0},{kind:'board',x:2070,y:80,w:560,h:200,which:1},{kind:'cooler',x:2620,y:1340,w:90,h:90},{kind:'sims',x:90,y:1330,w:180,h:130});
 return{w:2800,h:1600,door:{l:1250,r:1550},counter:{x:1150,y:300,w:500,h:90},home:{x:1400,y:225},keeper:'VICKY',shirt:'#f4f4f0',walls:[],props}}
const SC_CHATTER=['Hello sir, this is Kevin from the Windows!','Ma\'am, your refund is ready. Kindly buy the cards.','No sir, I am not in India. I am in... Texas.','K-E-V-I-N. Kevin. Very common name.',
 'Sir, please do not go to the bank. The bank is also hacked.','Ma\'am, why are you crying? I am only helping.','Hello? Hello? ...He hung up, yaar.','Please do not turn off the computer, sir!',
 'Yes, I can hold. I am holding.','Sir, my supervisor will talk to you. ...Hello, this is supervisor.','Your IP address is expiring today only, ma\'am.','Steve! Bhai, lend me a charger.'];
const SC_PANIC=['RAID! RAID!','Pull the cables!','Delete everything!','Back door! Back door!','I was never here!','My mummy thinks I work at Infosys!'];
function scamInside(m,t){const wl=m.wall,c=m.counter,raid=scamRaided(),now=performance.now();
 gr(-2000,-2000,m.w+4000,m.h+4000,'#100d0b');gr(0,0,m.w,m.h,'#5a6270');for(let a=0;a<m.w;a+=100)for(let b=0;b<m.h;b+=100)if((a+b)/100%2)gr(a,b,100,100,'rgba(0,0,0,.08)');   // grey carpet tiles
 for(let i=0;i<30;i++)ge(rnd(i+.4)*m.w,rnd(i+.9)*m.h,20+rnd(i)*30,12+rnd(i+.2)*16,rnd(i+.6)*3,'rgba(40,30,20,.18)');   // chai stains
 gr(wl,wl,m.w-wl*2,24,'#0d47a1');gt('SAFE-NET GLOBAL SOLUTIONS · FLOOR 2 · SMILE WHILE YOU DIAL',m.w/2,wl+19,18,'#fff4d6');   // the back wall
 for(const [i,city] of ['NEW YORK','LONDON','SYDNEY'].entries()){const cx=1000+i*400,cy=wl+60;gd(cx,cy,26,'#f4f4f0');gd(cx,cy,23,'#1d1d1f');gd(cx,cy,20,'#f4f4f0');   // the clocks: what time it is where the marks are
  const h=((new Date().getUTCHours()+[-5,0,11][i])+24)%24;for(const [len,a] of [[11,(h%12)/12*Math.PI*2],[16,new Date().getUTCMinutes()/60*Math.PI*2]])gl([[cx,cy],[cx+Math.sin(a)*len,cy-Math.cos(a)*len]],'#1d1d1f',3);gt(city,cx,cy+44,14,'#d8dce4')}
 for(const q of m.props){
  if(q.kind==='board'){gr(q.x+8,q.y+10,q.w,q.h,'rgba(0,0,0,.3)');gr(q.x,q.y,q.w,q.h,'#9aa0a6');gr(q.x+10,q.y+10,q.w-20,q.h-20,'#f6f6f2');
   if(!q.which){gt("TODAY'S TARGET",q.x+q.w/2,q.y+46,24,'#c0392b');gt('$50,000',q.x+q.w/2,q.y+100,48,'#1d3a5a');gr(q.x+40,q.y+130,q.w-80,26,'#ddd');gr(q.x+40,q.y+130,(q.w-80)*.62,26,'#2e7d32');gt('NO LUNCH UNTIL TARGET',q.x+q.w/2,q.y+182,16,'#6a6058')}
   else{gt('TOP CALLERS',q.x+q.w/2,q.y+42,24,'#0d47a1');const s=scSave(),rows=[['STEVE (RAJESH)',4200],['KEVIN (SUNNY)',3100],['BRAD (PINKESH)',2750]];if(s.best)rows.push(['KEVIN (YOU)',s.best]);rows.sort((a,b)=>b[1]-a[1]);
    rows.slice(0,4).forEach(([n,v],k)=>{gt(`${k+1}. ${n}`,q.x+40,q.y+80+k*30,18,n.includes('YOU')?'#c0392b':'#2a2420','left');gt('$'+v.toLocaleString('en-US'),q.x+q.w-40,q.y+80+k*30,18,'#2e7d32','right')})}}
  else if(q.kind==='cooler'){gr(q.x+6,q.y+8,q.w,q.h,'rgba(0,0,0,.25)');gr(q.x,q.y,q.w,q.h,'#e8ecee');gd(q.x+q.w/2,q.y+q.h/2,30,'rgba(90,170,230,.85)')}
  else if(q.kind==='sims'){for(let k=0;k<6;k++){const a=q.x+(k%3)*60,b=q.y+Math.floor(k/3)*65;gr(a+4,b+5,56,60,'rgba(0,0,0,.25)');gr(a,b,56,60,'#c8a070');gt('SIM',a+28,b+36,14,'#5a3a1a')}}   // boxes of SIM cards
  else if(q.kind==='scamdesk'){gr(q.x+10,q.y+12,q.w,q.h,'rgba(0,0,0,.28)');gr(q.x,q.y,q.w,q.h,'#d8d2c4');gr(q.x,q.y,q.w,6,'rgba(255,255,255,.25)');
   q.seats.forEach((a,k)=>{const lit=raid?Math.floor(t*6+k)%2:1;gr(a-46,q.y+6,92,40,'#1d1d1f');gr(a-42,q.y+10,84,32,lit?(k+q.y)%3?'#2a6aa0':'#1e5a8a':'#000');gr(a-36,q.y+50,72,14,'#3a3a3e');
    if(!raid)for(let l=0;l<3;l++)gr(a-36,q.y+16+l*8,30+rnd(k+l+q.y)*40,3,'rgba(255,255,255,.5)')})}   // monitors, the script on every one
  else if(q.kind==='chairs'){const desk=m.props.find(o=>o.kind==='scamdesk'&&o.x===q.x&&o.y===q.y-92);desk.seats.forEach((a,k)=>{const i=k+q.y,py=q.y+22,look={shirt:SC_LOOKS[Math.floor(rnd(i*3.1)*SC_LOOKS.length)],hair:'#1a120c',v:60,ph:k};
    if(raid){const run=(now/1000*(1+rnd(i)))%1,ox=Math.sin(now/300+i)*30;person(a+ox,py+run*80,Math.PI/2+Math.sin(now/200+i),look,t,true);return}   // everyone running about
    gd(a,py+4,30,'#2a2a2e');person(a,py,-Math.PI/2+Math.sin(t*.7+i)*.15,look,t,false);gd(a-15,py,5,'#111');gd(a+15,py,5,'#111');gl([[a-15,py],[a-10,py-18]],'#111',3)})}}   // in their headsets, on a call
 drawKeeper(m,t);
 gr(c.x+10,c.y+12,c.w,c.h,'rgba(0,0,0,.25)');gr(c.x,c.y,c.w,c.h,'#5a3a22');gr(c.x,c.y,c.w,8,'rgba(255,255,255,.15)');   // Vicky's desk
 gr(c.x+40,c.y+14,120,62,'#1d1d1f');gr(c.x+48,c.y+20,104,48,'#5aa0d0');gr(c.x+200,c.y+20,110,40,'#f4f0e6');gt('VICKY SIR · TEAM LEAD',c.x+255,c.y+46,10,'#1d3a5a');   // laptop, nameplate
 for(let k=0;k<4;k++)gr(c.x+350+k*6,c.y+18+k*8,90,44,'#4a8a4a');gd(c.x+470,c.y+50,12,'#c9955a');   // a stack of cash, a glass of chai
 for(const [fx,fy] of [[700,760],[2100,760],[700,1300],[2100,1300],[1400,780]]){const a=t*(raid?2:5);gd(fx,fy,16,'#e8e8e4');for(let k=0;k<3;k++){const b=a+k*Math.PI*2/3;gl([[fx,fy],[fx+Math.cos(b)*80,fy+Math.sin(b)*80]],'rgba(240,240,236,.85)',14)}}   // ceiling fans
 const wc='#5d6168';gr(0,0,m.w,wl,wc);gr(0,0,wl,m.h,wc);gr(m.w-wl,0,wl,m.h,wc);gr(0,m.h-wl,m.door.l,wl,wc);gr(m.door.r,m.h-wl,m.w-m.door.r,wl,wc);gr(m.door.l,m.h-wl,m.door.r-m.door.l,wl,'rgba(200,230,240,.5)');
 const desks=m.props.filter(o=>o.kind==='scamdesk'),seats=desks.flatMap(d=>d.seats.map(a=>[a,d.y+114]));   // the chatter, one desk at a time
 const per=raid?700:2300,n=Math.floor(now/per),age=now%per,[sx,sy]=seats[Math.floor(rnd(n*1.7)*seats.length)],L=raid?SC_PANIC:SC_CHATTER,txt=L[Math.floor(rnd(n*2.3)*L.length)];
 if(age<per-300){G.font='bold 20px system-ui,sans-serif';const tw=G.measureText(txt).width+24;gr(sx-tw/2,sy-108,tw,38,'rgba(18,13,8,.86)');gp([[sx-8,sy-70],[sx+8,sy-70],[sx,sy-58]],'rgba(18,13,8,.86)');gt(txt,sx,sy-82,20,raid?'#ff8a80':'#fff4d6')}
 if(raid){const f=Math.floor(t*4)%2;G.fillStyle=f?'rgba(255,30,20,.13)':'rgba(30,80,255,.13)';G.fillRect(0,0,m.w,m.h)}   // the raid
 if(atCounter()&&!paused){gr(c.x+c.w/2-190,c.y+c.h+30,380,40,'rgba(0,0,0,.78)');gt(raid?'VICKY HAS RUN FOR IT':`${K('E')}: TALK TO VICKY SIR`,c.x+c.w/2,c.y+c.h+58,20,'#ffe7a8')}}
// ---------- the calls ----------
const scSave=()=>save.scam||(save.scam={shifts:0,best:0,total:0,calls:0});
const scamOpen=()=>(save.chapter||1)>=2||!!(typeof cheats!=='undefined'&&cheats.callc);   // locked until Chapter 2 (save.chapter=2, once there is one), or the cheat
let SC=null,SC_RAID=-1e9;
const scamRaided=()=>performance.now()-SC_RAID<240000;   // after a raid, nobody works here for a while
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
function scamRaid(){SC_RAID=performance.now();closeScam();if(typeof WS!=='undefined')WS.scam=1;   // two stars, the moment you are back out on the street (js/wanted.js)
 setTimeout(()=>think('The Cyber Crime Cell! Everyone is pulling cables and running. I have to get out of here!',3600),300)}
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
  rect(SC_GO.x,SC_GO.y,SC_GO.w,SC_GO.h,sum?'#2e7d32':'#c0392b');label(sum?`${K('E')}: DONE`:`${K('E')}: PUT THE HEADSET ON`,SC_GO.x+SC_GO.w/2,SC_GO.y+37,18,'#fff4d6');
  if(!sum)label('ESC: NOT TODAY',P0.x+P0.w/2,P0.y+P0.h-16,12,'#7a8a9a');return}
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
 if(SC.phase==='talk'){SC.opts.forEach((o,k)=>{const r=scOpt(k);rect(r.x,r.y,r.w,r.h,'#233040');rect(r.x,r.y,6,r.h,SC_KCOL[k]);label(`${k+1} · ${SC_KINDS[k]}`,r.x+16,r.y+20,12,SC_KCOL[k]==='#6a3fa0'?'#b89ae8':SC_KCOL[k],'left');
   scWrap(o.t,r.w-30,13).slice(0,2).forEach((l,i)=>label(l,r.x+16,r.y+40+i*17,13,'#e8dcc0','left'))});
  rect(SC_ASK.x,SC_ASK.y,SC_ASK.w,SC_ASK.h,m.trust>=70?'#c88a10':'#6a5a30');label('5 · ASK FOR THE GIFT CARDS',SC_ASK.x+SC_ASK.w/2,SC_ASK.y+35,17,'#fff4d6');
  rect(SC_HANG.x,SC_HANG.y,SC_HANG.w,SC_HANG.h,'#4a4a52');label('H · HANG UP',SC_HANG.x+SC_HANG.w/2,SC_HANG.y+35,16,'#e8dcc0')}
 else{const r=SC.res;rect(tx,P0.y+392,tw,148,'#0e141c');label(r.txt,tx+tw/2,P0.y+460,40,r.col);
  label(r.res==='paid'?`${typeof rupees==='function'?rupees(Math.round(parseInt(r.txt.replace(/\D/g,''))*SC_RATE*SC_CUT)):''} OF THAT IS YOURS`:r.res==='sting'?'THEY HAVE TRACED THE LINE':r.res==='bait'?'TWO MILLION PEOPLE JUST WATCHED YOU':'NEXT ONE',tx+tw/2,P0.y+500,15,'#b8b0a0');
  rect(SC_NEXT.x,SC_NEXT.y,SC_NEXT.w,SC_NEXT.h,r.res==='sting'?'#c0392b':'#2e5f9f');label(r.res==='sting'?`${K('E')}: RUN!`:SC.n>=SC_CALLS?`${K('E')}: END THE SHIFT`:`${K('E')}: NEXT CALL`,SC_NEXT.x+SC_NEXT.w/2,SC_NEXT.y+37,18,'#fff4d6')}}
