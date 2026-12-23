// Deva's truck yard: the one place that buys stolen trucks and buses (Salim won't touch them; js/garage.js). A walled
// yard in the outskirts, on the west side of Checkpoint Road. Drive the truck or bus in through the east gate onto
// the weighbridge, stop, and E sells it to Deva: his boys repaint it in the shed and it is in Gujarat by morning.
// Masterji tells you about him in the hijacking lesson (js/academy.js), and the yard's map marker only appears once
// you have started that course (save.hijackStarted). Loads after js/country.js and before js/dharavi.js, which
// builds the world: countryBuild() calls devaBuild().
const DEVA={walls:{x:26800,y:-7700,w:2000,h:1500},gate:{y:-7250,h:700},office:{x:26880,y:-7620,w:520,h:300},shed:{x:26880,y:-6640,w:600,h:360},
 bay:{x:27450,y:-7110,w:1250,h:420},boss:{x:27300,y:-7220},lot:[{x:27800,y:-7470},{x:28500,y:-7470}],drums:{x:28540,y:-6500}};
const DEVA_SIGN={x:DEVA.walls.x+DEVA.walls.w,y:DEVA.gate.y+DEVA.gate.h/2,name:'DEVA'};   // the marker: the gate
const DEVA_PRICE={bus:9000,truck:12000};
const devaPrice=c=>Math.round((DEVA_PRICE[c.k]||9000)*(.3+.7*(c.hp??100)/100)/50)*50;
const devaSold=[];   // what you sold this session, parked by the shed waiting for paint
function devaBuild(C){const W2=DEVA.walls,f=40,g=DEVA.gate;
 for(const w of [{x:W2.x,y:W2.y,w:W2.w,h:f},{x:W2.x,y:W2.y,w:f,h:W2.h},{x:W2.x,y:W2.y+W2.h-f,w:W2.w,h:f},
  {x:W2.x+W2.w-f,y:W2.y,w:f,h:g.y-W2.y},{x:W2.x+W2.w-f,y:g.y+g.h,w:f,h:W2.y+W2.h-g.y-g.h}])fillRect(w,2);
 fillRect(DEVA.office,2);fillRect(DEVA.shed,2);for(const s of DEVA.lot)fillRect({x:s.x-375,y:s.y-120,w:750,h:240},2);fillRect({x:DEVA.drums.x,y:DEVA.drums.y,w:200,h:200},2);
 fillRect({x:W2.x+W2.w,y:g.y,w:29000-W2.x-W2.w,h:g.h},0);   // the driveway out to Checkpoint Road
 add({...grow(W2,140),layer:7.7,draw:drawDeva})}
const devaInside=()=>area==='dharavi'&&!!COUNTRY&&inside(P.x,P.y,DEVA.walls);
const devaBlip=()=>save.hijackStarted||skill('hijack')?[[DEVA_SIGN,'trucks','DEVA']]:[];
// the truck or bus has to be standing on the weighbridge
const onBridge=()=>!!driving&&bigRide(driving)&&inside(driving.x,driving.y,DEVA.bay,80)&&Math.abs(driving.v0||0)<90;
const nearDeva=()=>devaInside()&&!driving&&Math.hypot(P.x-DEVA.boss.x,P.y-DEVA.boss.y)<170;
function sellBig(){const c=driving;if(c.wrecked){think('Deva: "I buy trucks, not scrap metal."',2400);return}
 const price=devaPrice(c);driving=null;save.money=(save.money||0)+price;save.txns=save.txns||[];save.txns.push({from:'DEVA',amt:price,at:Date.now()});
 devaSold.unshift({...c,x:28000,y:-6400,ang:0,v0:0,empty:1});devaSold.length=Math.min(devaSold.length,1);
 const spot=freeSpot(DEVA.bay.x+DEVA.bay.w/2,DEVA.bay.y-90,(a,b)=>blocked(a,b));P.x=spot.x;P.y=spot.y;dir=Math.PI;writeSave();rumble(150,.3,.3);
 think(c.k==='bus'?`Deva: "A whole bus! Gujarat will love it." ₹${price} into my BuckMe.`:`Deva's boys roll it into the paint shed. ₹${price} into my BuckMe.`,3600);
 setTimeout(()=>{if(save.phone)sms('DEVA',`₹${price} sent. New paint, new plates, gone by morning. Bring me another.`)},2500)}
function devaTalk(){const L=[];
 if(!skill('hijack'))L.push(['DEVA','Trucks and buses only, my friend. And you do not look like you can drive one.'],['DEVA','Go and learn from Masterji first. Then bring me something big.']);
 else if(!save.devaMet)L.push(['DEVA','So Masterji sent you. I am Deva. Trucks and buses, nothing smaller: Salim can have the toys.'],
  ['DEVA','Drive it in through the gate and stop it on the weighbridge. A truck is worth more than a bus. Dents cost you.'],['DEVA','New paint, new plates, and it is in Gujarat by morning.']);
 else L.push(['DEVA',['Weighbridge is empty. Go and fill it.','No truck, no money.','The buses on the main road. Nobody guards them.'][Math.floor(Math.random()*3)]]);
 if(skill('hijack'))save.devaMet=1;writeSave();salimCut={lines:L,i:0,at:performance.now()+200,end:()=>{}}}
function drawDeva(){const W2=DEVA.walls,g=DEVA.gate,b=DEVA.bay,o=DEVA.office,s=DEVA.shed,t=performance.now()/1000;
 gr(W2.x,W2.y,W2.w,W2.h,'#6e6a62');for(let i=0;i<70;i++)ge(W2.x+rnd(i+50)*W2.w,W2.y+rnd(i+50.4)*W2.h,30+rnd(i+50.7)*60,14+rnd(i+50.2)*24,0,i%3?'rgba(20,18,16,.28)':'rgba(70,60,40,.3)');   // packed earth, oil stains
 gr(W2.x+W2.w,g.y,29000-W2.x-W2.w,g.h,'#6e6a62');   // the driveway
 // the weighbridge: a steel deck with yellow and black edges
 gr(b.x,b.y,b.w,b.h,'#5a5e62');for(let x0=b.x;x0<b.x+b.w;x0+=60)gr(x0,b.y,3,b.h,'rgba(0,0,0,.25)');
 for(let x0=b.x;x0<b.x+b.w;x0+=60){gr(x0,b.y-16,30,16,'#e0b020');gr(x0+30,b.y-16,30,16,'#1a1a1a');gr(x0,b.y+b.h,30,16,'#e0b020');gr(x0+30,b.y+b.h,30,16,'#1a1a1a')}
 gt('WEIGHBRIDGE',b.x+b.w/2,b.y+b.h/2+16,46,'rgba(255,255,255,.18)');
 // the office: a portacabin with a window and a tea table outside
 if(!V3.painting){gr(o.x+20,o.y+20,o.w,o.h,'rgba(0,0,0,.35)');gr(o.x,o.y,o.w,o.h,'#3f6a8a');for(let x0=o.x;x0<o.x+o.w;x0+=40)gr(x0,o.y,6,o.h,'rgba(0,0,0,.15)');gr(o.x,o.y,o.w,18,'#e8e2d0');
 gr(o.x+o.w-120,o.y+o.h-8,90,8,'#2a2a2a');gd(o.x+o.w+60,o.y+o.h-60,34,'#7a5434');gd(o.x+o.w+52,o.y+o.h-68,7,'#f4f0e6');
 gt('DEVA TRANSPORT',o.x+o.w/2,o.y+o.h/2+14,34,'rgba(255,244,214,.9)')}
 // the paint shed: a tarp roof, spray-paint clouds
 if(!V3.painting){gr(s.x+20,s.y+20,s.w,s.h,'rgba(0,0,0,.35)');gr(s.x,s.y,s.w,s.h,'#2f5f8a');for(let x0=s.x;x0<s.x+s.w;x0+=50)gl([[x0,s.y],[x0+25,s.y+s.h]],'rgba(255,255,255,.08)',8);gt('PAINT',s.x+s.w/2,s.y+s.h/2+12,40,'rgba(255,255,255,.4)')}
 // trucks waiting for paint, and the one you sold
 for(const [i,q] of DEVA.lot.entries()){const c={k:'truck',l:750,w:240,col:i?'#c84a2a':'#3a6a3a',hp:100,i};G.save();G.translate(q.x,q.y);G.rotate(Math.PI);vehicleModel(c,c.l,c.w);G.restore();gl([[q.x-300,q.y-60],[q.x+260,q.y+50]],'rgba(255,255,255,.18)',30)}   // half sanded
 const d=DEVA.drums;for(let k=0;k<4;k++)gd(d.x+50+(k%2)*100,d.y+50+Math.floor(k/2)*100,44,['#8a2f22','#c49a2a'][k%2]);
 // tin walls and the gate sign
 for(const [x0,y0,w0,h0] of [[W2.x,W2.y,W2.w,40],[W2.x,W2.y,40,W2.h],[W2.x,W2.y+W2.h-40,W2.w,40],[W2.x+W2.w-40,W2.y,40,g.y-W2.y],[W2.x+W2.w-40,g.y+g.h,40,W2.y+W2.h-g.y-g.h]]){
  gr(x0,y0,w0,h0,'#8a6a3a');for(let k=0;k<Math.max(w0,h0);k+=30)w0>h0?gr(x0+k,y0,10,h0,'rgba(0,0,0,.2)'):gr(x0,y0+k,w0,10,'rgba(0,0,0,.2)')}
 const gx=W2.x+W2.w+30;gr(gx,g.y-40,20,g.h+80,'#2a2a2a');gr(gx-10,g.y+g.h/2-150,40,300,'#e0b020');G.save();G.translate(gx+10,g.y+g.h/2);G.rotate(Math.PI/2);gt("DEVA'S TRUCK YARD",0,10,26,'#1a1a1a');G.restore();}
// drawn every frame, over the traffic: the sold truck, the people, the spray paint and the prompts
function devaDraw(wt){if(V3.recording)return V3.live.deva(wt);if(!COUNTRY||area!=='dharavi')return;const W2=DEVA.walls,b=DEVA.bay,s=DEVA.shed,t=wt;
 if(Math.abs(W2.x+W2.w/2-camX-W/2)>W2.w/2+W||Math.abs(W2.y+W2.h/2-camY-H/2)>W2.h/2+H)return;
 for(const c of devaSold){G.save();G.translate(c.x,c.y);vehicleModel(c,c.l,c.w);G.restore()}
 for(let i=0;i<3;i++)gd(s.x+s.w+60+i*50,s.y+80+Math.sin(t*2+i)*14,26+i*6,`rgba(${[200,60,60][i]},${[60,160,90][i]},${[60,60,200][i]},.18)`);
 // Deva and two of his boys
 person(DEVA.boss.x,DEVA.boss.y,devaInside()?Math.atan2(P.y-DEVA.boss.y,P.x-DEVA.boss.x):Math.PI/2,{shirt:'#e8e2d0',hair:'#3a2a1a',v:0,ph:0},t,false);
 gr(DEVA.boss.x-16,DEVA.boss.y-30,32,8,'#c49a2a');   // his gold chain catches the light
 person(s.x+s.w+40,s.y+60,0,{shirt:'#2a3a5a',hair:'#17110d',v:0,ph:0},t,false);gl([[s.x+s.w+60,s.y+60],[s.x+s.w+90,s.y+70]],'#888',6);
 person(DEVA.lot[1].x,DEVA.lot[1].y+170,-Math.PI/2+Math.sin(t)*.4,{shirt:'#7a3a2a',hair:'#17110d',v:0,ph:0},t,false);
 // prompts
 if(!paused&&!salimCut){if(onBridge())gt(`${K('E')}: SELL TO DEVA · ₹${devaPrice(driving)}`,driving.x,driving.y-200,40,'#7ff0ad');
  else if(driving&&bigRide(driving)&&inside(driving.x,driving.y,W2))gt('STOP ON THE WEIGHBRIDGE',b.x+b.w/2,b.y-60,34,'#ffe7a8');
  else if(nearDeva())gt(`${K('E')}: TALK TO DEVA`,DEVA.boss.x,DEVA.boss.y-70,28,'#7ff0ad')}}
