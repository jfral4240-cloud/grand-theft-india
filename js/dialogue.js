// Pickup card, dialogue box, character portraits and the call/ring logic.
function pickupCard(){
 if(call.phase==='talk'||inChapter())return;
 const age=((paused||performance.now())-gotAt)/1000;if(age>3.5)return;     // "you got it" card
 x.save();x.globalAlpha=cl(age/.25)*cl((3.5-age)/.5);
 const cw=360,h=144,a=640-cw/2,b=H-GAP*2-10-h+(1-ease(cl(age/.4)))*30;
 panel(a,b,cw,h);label('YOU GOT',640,b+GAP+13,17,'#7ff0ad');pistol(640,b+76,1.25);label('GLOCK 19',640,b+h-GAP+4,24,'#fff4d6');
 x.restore()}
function advance(){
 if(salimCut){salimNext();return}   // talking with Salim
 if(boatE())return;
 if(padBedE())return;
 if(academyE())return;
 if(typeof heistE==='function'&&heistE())return;   // the crew's plan for the bank, at the table on Moti Tapu (js/heist.js)   // courses and the gym (js/academy.js)   // sleeping in your bed on Moti Tapu (js/motihome.js)   // getting on Bunty's boat (js/island.js)
 if(driving){if(nearSmuggler())sellRide();else if(onBridge())sellBig();else exitVehicle();return}   // ...and on Deva's weighbridge, a truck or bus (js/deva.js)
 if(nearDeva()){devaTalk();return}
 if(typeof nearDon==='function'&&nearDon()){donTalk();return}   // Machhi Bhai at the fish auction (js/jobs.js)   // in Salim's yard, E sells the vehicle
 if(nearDesk()){openCheckin();return}   // the trail lodge's front desk (js/lodge.js)
 if(atCounter()){openShop(inShop);return}   // inside a gun or explosives shop: talk to whoever is behind the counter (js/interiors.js)
 if(nearShop()){useShop(nearShop());return}   // E at a market stall opens the shop (or takes you inside)
 if(canOpenTrunk()){openTrunk();return}
 const car=vehicleTarget();if(car){tryVehicle(car);return}   // E next to a car or bike: steal it, or get in
 const mark=pickTarget();if(mark){openPick(mark);return}   // E next to someone: try their pocket
 if(call.phase==='ring'){if(nearPhone()){dir=Math.atan2(PHONE.y-P.y,PHONE.x-P.x);call.phase='talk';call.at=performance.now();held.clear();target=null}}
 else if(call.phase==='talk'){const full=script()[call.line][1].length;
  if(lineAge()*38<full)call.at=performance.now()-full/38*1000;           // finish typing first
  else if(++call.line>=script().length)finishCall()
  else call.at=performance.now()}}
function skipCall(){if(salimCut){endSalimCut();return}if(call.phase==='talk')finishCall()}
function wrap(txt,a,b,max,lh){let row='';for(const w of txt.split(' ')){
  if(row&&x.measureText(row+w).width>max){x.fillText(row,a,b);row='';b+=lh}row+=w+' '}x.fillText(row,a,b)}
function playerFace(a,b){
 const skin='#a96f48',hair='#17110d';
 poly([[a+14,b+120],[a+24,b+98],[a+46,b+88],[a+74,b+88],[a+96,b+98],[a+106,b+120]],'#4f7f78');
 rect(a+47,b+72,26,22,'#925d3b');poly([[a+47,b+88],[a+60,b+106],[a+73,b+88]],'#925d3b');
 line([[a+45,b+87],[a+60,b+108],[a+55,b+92]],'#8fb5aa',4);line([[a+75,b+87],[a+60,b+108],[a+65,b+92]],'#8fb5aa',4);
 oval(a+32,b+58,6,9,skin);oval(a+88,b+58,6,9,skin);oval(a+60,b+55,28,34,skin);
 x.beginPath();x.ellipse(a+60,b+68,24,20,0,0,Math.PI);x.fillStyle='rgba(45,28,20,.28)';x.fill();      // stubble
 poly([[a+31,b+52],[a+29,b+32],[a+40,b+18],[a+62,b+13],[a+82,b+19],[a+92,b+33],[a+89,b+52],[a+83,b+37],[a+66,b+31],[a+52,b+37],[a+37,b+38]],hair);
 line([[a+50,b+34],[a+55,b+18]],'#4a3528',2);
 line([[a+39,b+48],[a+53,b+46]],hair,4);line([[a+67,b+46],[a+81,b+48]],hair,4);
 for(const k of [47,73]){oval(a+k,b+55,5.5,3,'#eee3cf');disc(a+k,b+55,2.6,hair)}
 line([[a+60,b+53],[a+56,b+66],[a+63,b+67]],'#7d4c30',2.5);
 poly([[a+43,b+76],[a+52,b+70],[a+60,b+73],[a+68,b+70],[a+77,b+76],[a+68,b+75],[a+60,b+77],[a+52,b+75]],hair);
 line([[a+52,b+81],[a+68,b+81]],'#6e3a2a',2.5)}
function face(who,a,b){if(who==='SALIM'){salimFace(a,b);return}if(who==='RAMU'){ramuFace(a,b);return}const mad=who==='BUNTY'&&angry();rect(a,b,120,120,mad?'#8a2418':who==='BUNTY'?'#3f5f7d':'#8a7348');
 if(who==='YOU'){playerFace(a,b);return}const cop=who==='INSPECTOR';
 rect(a+25,b+88,70,32,cop?'#b39a62':'#a85a3c');disc(a+60,b+55,32,'#b57a52');x.beginPath();x.arc(a+60,b+48,33,Math.PI,0);x.fillStyle='#17100c';x.fill();
 rect(a+38,b+48,18,10,'#14120f');rect(a+64,b+48,18,10,'#14120f');rect(a+56,b+51,8,3,'#14120f');line([[a+45,b+72],[a+60,b+68],[a+75,b+72]],'#17100c',6);
 if(mad){line([[a+35,b+35],[a+56,b+46]],'#fff4d6',5);line([[a+85,b+35],[a+64,b+46]],'#fff4d6',5);
  x.beginPath();x.ellipse(a+60,b+82,10,6,0,0,7);x.fillStyle='#2a0c08';x.fill()}
 if(cop){x.beginPath();x.ellipse(a+56,b+26,40,15,-.12,0,7);x.fillStyle='#8a6f3c';x.fill();disc(a+40,b+26,5,'#c0392b');line([[a+38,b+66],[a+60,b+62],[a+82,b+66]],'#17100c',7)}}   // the inspector: khaki, beret, a big moustache
function panel(a,b,w,h){rect(a,b,w,h,'rgba(18,13,8,.93)');x.strokeStyle='#b8903f';x.lineWidth=3;x.strokeRect(a,b,w,h)}
function story(t){
 if(!paused){
  const due=call.phase==='wait'?t>2:call.phase==='missed'&&lineAge()>RING_GAP;
  if(due){call.phase='ring';call.at=performance.now();call.tries++;lastRing=0}
  else if(call.phase==='ring'&&lineAge()>RING_TIME){call.phase='missed';call.at=performance.now()}}
 const talking=call.phase==='talk';
 if(call.phase==='ring')ringSound();
 if(talking){const [who,text]=script()[call.line],n=Math.floor(lineAge()*38);
  panel(GAP,540,W-GAP*2,160);face(who,GAP*2,560);
  label(who,180,576,22,who!=='BUNTY'?'#f2c46d':angry()?'#ff6a4a':'#7fc8f0','left');
  x.font='bold 27px system-ui,sans-serif';x.fillStyle='#fff4d6';x.textAlign='left';wrap(text.slice(0,n),180,620,W-180-GAP*2,36);
  if(n>=text.length)label('▸',W-GAP*2,680,24,'#f1d58a','right');
}
 if(chEnd)chapterEnd();else if(ch2Ban)chapterTwo();else if(inChapter())chapter(lineAge())}
