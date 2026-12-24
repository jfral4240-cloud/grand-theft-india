// The way up the Himshikhar Trail to Barfi Gaon: no police checkpoint any more, but a roadside lodge where trekkers check in,
// like a motel. A gate across the foot of the trail stays down until you have signed the guest register at the front
// desk window (E) and paid for a trail pass. Once you have, it is up for good.
const LODGE_FEE=300;
const LODGE_GATE=(()=>{const K=MROADS.find(r=>r.id==='K'),[a,b]=K.pts[0],[c,d]=K.pts[1],y=b-2300,x=a+(c-a)*((y-b)/(d-b));return{x:x-260,y:y-30,w:520,h:60,cx:x}})();
let lodgeOpenAt=-1e9;
const lodgeDesk=()=>({x:MAIN.booth.x+MAIN.booth.w/2,y:MAIN.booth.y+MAIN.booth.h+70});
const nearDesk=()=>area==='dharavi'&&!driving&&!paused&&!!MAIN&&!!MAIN.booth&&Math.hypot(P.x-lodgeDesk().x,P.y-lodgeDesk().y)<170;
// the gate (js/dharavi.js worldBlocked), where the trail goes up between the rocks: shut until you check in. Someone already up the trail can always come down.
const lodgeGateShut=(a,b,r)=>!save.checkedIn&&!cheats.roam&&b>LODGE_GATE.y-r&&b<LODGE_GATE.y+LODGE_GATE.h+r&&a>LODGE_GATE.x-r&&a<LODGE_GATE.x+LODGE_GATE.w+r&&!(P.y<LODGE_GATE.y);
// ---------- the front desk ----------
const GUESTS=[['Mr & Mrs Kapoor','Delhi','Honeymoon','Room 4'],['Rahul S.','Pune','Trek','Trail pass'],['"John Smith"','—','Business','Room 2'],
 ['Pinto family','Goa','Holiday','Room 6'],['Dorje Sherpa','Barfi Gaon','Going home','—'],['A. Bachchan (?)','Juhu','"Rest"','Room 1']];
let lodge=null;   // {said, saidAt} while the register is open
function openCheckin(){if(save.checkedIn){think('The receptionist smiles. "Your trail pass is still good, sir. Enjoy the mountains."',3200);return}
 dir=Math.atan2(lodgeDesk().y-110-P.y,lodgeDesk().x-P.x);pauseGame();page='checkin';lodge={said:'',saidAt:-1e9}}
function closeCheckin(){lodge=null;page='main';resumeGame()}
function checkIn(){if(!freeShop&&(save.money||0)<LODGE_FEE){lodge.said=`The trail pass is ₹${LODGE_FEE}. You don't have it.`;lodge.saidAt=performance.now();return}
 if(!freeShop){save.money-=LODGE_FEE;save.txns=save.txns||[];save.txns.push({to:'HIMSHIKHAR LODGE',amt:LODGE_FEE,at:Date.now()})}
 save.checkedIn=1;writeSave();lodgeOpenAt=performance.now();closeCheckin();rumble(120,.3,.2);
 think('Signed in. She hands me a brass key on a wooden tag: TRAIL PASS 17. The gate on the trail is open.',4200)}
const CK_BTN=[{x:440,w:240,label:()=>`SIGN & PAY ₹${LODGE_FEE}`,act:checkIn},{x:700,w:140,label:()=>'NOT NOW',act:closeCheckin}],CK_Y=566;
function checkinKey(k){if(['escape','p','q','backspace'].includes(k))closeCheckin();else if(['enter',' ','e'].includes(k))checkIn()}
function checkinTap(px,py){const b=CK_BTN.find(b=>px>b.x&&px<b.x+b.w&&py>CK_Y&&py<CK_Y+50);if(b)b.act();else if(px<240||px>1040||py<90||py>650)closeCheckin()}
function checkinScreen(){rect(0,0,W,H,'rgba(8,5,2,.72)');
 rect(240,90,800,560,'#efe6cf');rect(240,90,800,70,'#7a2a1a');label('HIMSHIKHAR TRAIL LODGE',640,128,30,'#f6e7b8');label('GUEST REGISTER · ALL TREKKERS MUST CHECK IN',640,150,13,'#e8c98a');
 const cols=[270,500,650,820],heads=['NAME','FROM','PURPOSE','ROOM'];heads.forEach((h,i)=>label(h,cols[i],190,13,'#7a2a1a','left'));rect(260,198,760,2,'#7a2a1a');
 GUESTS.forEach((g,r)=>{const y=226+r*40;g.forEach((v,i)=>label(v,cols[i],y,17,'#3a2a1a','left'));rect(260,y+12,760,1,'rgba(122,42,26,.25)')});   // who checked in before you
 const y=226+GUESTS.length*40,t=performance.now()/1000;rect(258,y-26,764,40,'rgba(255,214,90,.35)');   // your line, waiting for your signature
 [['________',0],['Dharavi',1],['Trek to Barfi Gaon',2],['Trail pass',3]].forEach(([v,i])=>label(v,cols[i],y,17,'#17120d','left'));if(Math.sin(t*6)>0)rect(cols[0]+92,y-18,3,22,'#17120d');
 label(phoneOn()?`TRAIL PASS ₹${LODGE_FEE} · PAID FROM BUCKME`:`TRAIL PASS ₹${LODGE_FEE} · YOU HAVE ₹${save.money??0}`,640,y+40,15,'#5a3a1a');
 CK_BTN.forEach((b,i)=>{rect(b.x,CK_Y,b.w,50,i?'#8a7a5a':'#2e7d32');label(b.label(),b.x+b.w/2,CK_Y+32,18,'#fff4d6')});
 label(keyOrTap('ENTER: SIGN & PAY · ESC: LEAVE',''),640,636,12,'#7a6a4a');
 const age=(performance.now()-lodge.saidAt)/1000;if(age<2.6){x.save();x.globalAlpha=cl((2.6-age)/.4);label(lodge.said,640,548,16,'#c0392b');x.restore()}}
function lodgePrompt(){if(!nearDesk())return;const d=lodgeDesk(),q=V3.onScreen(d.x,d.y,2),px=q.x,py=V3.on?q.y:q.y-120,txt=K('E')+(save.checkedIn?': FRONT DESK':': CHECK IN · TRAIL PASS');
 x.font='bold 16px system-ui,sans-serif';const w=x.measureText(txt).width+GAP*1.5;rect(px-w/2,py-16,w,32,'rgba(0,0,0,.78)');x.strokeStyle='#b8903f';x.lineWidth=2;x.strokeRect(px-w/2,py-16,w,32);label(txt,px,py+6,16,'#ffe7a8')}
// ---------- drawing ----------
function drawLodge(){const b=MAIN.booth,c=CHECKPOINT;   // the building: baked into the map tiles (js/mainland.js)
 gr(b.x+24,b.y+28,b.w,b.h,'rgba(0,0,0,.3)');gr(b.x,b.y,b.w,b.h,'#b07a4a');for(let k=b.x;k<b.x+b.w;k+=36)gr(k,b.y,4,b.h,'rgba(60,30,10,.25)');   // timber, like a hill lodge
 gp([[b.x-40,b.y+b.h*.55],[b.x+b.w/2,b.y-60],[b.x+b.w+40,b.y+b.h*.55]],'#6a3a22');gp([[b.x-40,b.y+b.h*.55],[b.x+b.w/2,b.y+b.h*.55-20],[b.x+b.w+40,b.y+b.h*.55]],'#5a2e1a');   // pitched roof, seen from above
 gr(b.x-40,b.y+b.h*.55,b.w+80,b.h*.45+20,'#7a4a2a');for(let k=b.x-40;k<b.x+b.w+40;k+=60)gr(k,b.y+b.h*.55,6,b.h*.45+20,'rgba(0,0,0,.18)');
 const d=lodgeDesk();gr(d.x-110,b.y+b.h-6,220,26,'#e8dcc0');gr(d.x-90,b.y+b.h,180,14,'#9fc8d8');   // the front desk window
 gr(d.x-160,b.y+b.h+20,320,10,'#4a3a2a');   // a little counter ledge
 for(let i=0;i<6;i++){const wx=b.x+60+i*(b.w-120)/5;gr(wx-30,b.y+b.h-46,60,30,'#ffe9a8');gr(wx-30,b.y+b.h-46,60,6,'#5a2e1a')}   // the rooms' windows, lit
 G.save();G.translate(b.x+b.w/2,b.y+b.h*.3);gr(-360,-60,720,110,'#2a1a10');gt('HIMSHIKHAR LODGE',0,8,50,'#ffd060');gt('TREKKERS CHECK IN HERE',0,40,20,'#e8c98a');G.restore()}
function drawLodgeLive(t){if(V3.recording)return V3.live.lodge(t);if(!MAIN||!MAIN.booth)return;const b=MAIN.booth,c=CHECKPOINT,d=lodgeDesk(),g=LODGE_GATE;if(!inView(c.x,c.y,2200)&&!inView(g.cx,g.y,900))return;
 person(d.x,b.y+b.h-40,Math.PI/2,{shirt:'#7a2a1a',hair:'#17110d',saree:1,v:0,ph:0},t,false);   // the receptionist, behind the window
 const on=Math.sin(t*3)>-.6;G.save();G.translate(b.x+b.w+130,b.y+b.h-20);gr(-110,-34,220,62,'#111');gt(save.checkedIn?'NO VACANCY':'VACANCY',0,10,save.checkedIn?22:28,on?(save.checkedIn?'#ff4060':'#40ff90'):'#334');G.restore();   // the neon sign
 // the gate across the foot of the trail
 const q=save.checkedIn?Math.min(1,(performance.now()-lodgeOpenAt)/1200):0,lift=lodgeOpenAt<0&&save.checkedIn?1:q;
 gr(g.x-30,g.y-10,40,80,'#3a3a3a');gr(g.x+g.w-10,g.y-10,40,80,'#3a3a3a');
 G.save();G.translate(g.x-10,g.y+30);G.rotate(-lift*Math.PI*.45);for(let s=0;s<g.w;s+=65)gr(s,-12,65,24,(s/65)%2?'#f2f2e6':'#c0392b');G.restore();   // the boom: swings up once you've checked in
 if(!save.checkedIn){gr(g.cx-200,g.y+90,400,44,'rgba(0,0,0,.7)');gt('TRAIL CLOSED · CHECK IN AT THE LODGE',g.cx,g.y+119,17,'#ffd060')}}
