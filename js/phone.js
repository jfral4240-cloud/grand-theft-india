// Your smartphone, once you have bought one at NEW SAI MOBILE in Govandi. M takes it out and puts it away
// (the game pauses while it is out). It will not turn on until you buy the 1-month prepaid plan at the same shop.
// Apps: Messages, Phone and BuckMe (your wallet). Once the phone is on, your money only shows in BuckMe.
const PH_NET='NETWORK';
let ph=null;   // the open phone: {view, sel, thread, back, call:{who, lines, i, at}, hits:[{r, act}]}
if(save.phone==='keypad')save.phone='smart';   // the keypad phone is no longer sold: saves that had one get the smartphone
const phoneOn=()=>!!(save.phone&&save.recharged);
// ---------- messages ----------
function sms(from,text){save.sms=save.sms||[];save.sms.push({from,text,read:false,at:Date.now()});writeSave()}
const unread=()=>(save.sms||[]).filter(m=>!m.read).length;
function phoneArrived(){   // you just bought the phone
 if(phoneOn())phoneTurnsOn();else setTimeout(()=>think("It won't turn on. I need the 1-month prepaid plan.",3200),3400)}
function phoneRecharged(){phoneTurnsOn()}
function phoneTurnsOn(){   // the first time it switches on: the network, then Bunty
 if(!(save.sms||[]).length){sms(PH_NET,'Welcome! Your 1-month plan is active: unlimited calls and texts.');
  sms('BUNTY','Heard you finally got a phone. Worli Dock, ferry to Moti Tapu. Crew is waiting. Do not be late.')}
 setTimeout(()=>think('The phone is on. New messages: press M.',3200),3400)}
// ---------- calls ----------
const CONTACTS=[['BUNTY','Crew'],['CUSTOMER CARE','Free call']];
function callLines(who){
 if(who==='CUSTOMER CARE')return[['RECORDING','Thank you for calling. All our executives are busy.'],['RECORDING','Your call is important to us. Please stay on the line.'],['RECORDING','...'],['YOU','Forget it.']];
 save.buntyCalls=(save.buntyCalls||0)+1;writeSave();
 if(save.buntyCalls===1)return[['BUNTY','Look who has a phone now!'],['YOU','Where exactly do I find the ferry?'],['BUNTY','Worli Dock. West side, past the fishing boats. Ask for the Moti Tapu boat.'],['BUNTY','And come alone. If anyone follows you, the job is off.'],['YOU','Got it.']];
 return [[['BUNTY','Why are you calling me? Worli Dock. Ferry. Go!']],[['BUNTY','Every call is a call someone can listen to. Just get here.']],[['BUNTY','Still not on the ferry? The crew is getting impatient.']]][save.buntyCalls%3]}
function startCall(who){ph.view='call';ph.call={who,lines:callLines(who),i:0,at:performance.now()}}
function callNext(){const c=ph.call;if(performance.now()-c.at<500)return;if(++c.i>=c.lines.length){ph.view=ph.back||'home';ph.call=null;return}c.at=performance.now()}
// ---------- opening, closing and moving around ----------
const HOME_APPS=[['Messages','msgs','#34c759','✉'],['Phone','contacts','#0a84ff','✆'],['BuckMe','wallet','#6a2f9a','₹']];
const BUCKME_ICON=new Image();BUCKME_ICON.src='assets/buckme.png?v=20261202c';   // the wallet app's icon
function openPhone(){if(!save.phone||screen!=='game'||call.phase==='talk'||inChapter()||doorFade)return;
 if(!phoneOn()){think("It won't turn on. I need the 1-month prepaid plan from the phone shop.",3000);return}
 if(!paused)pauseGame();page='phone';ph={view:'home',sel:0,hits:[]}}
function closePhone(){ph=null;page='main';resumeGame()}
function phoneBack(){if(ph.view==='home')closePhone();else if(ph.view==='thread')ph.view='msgs';else if(ph.view==='call')callNext();
 else{ph.sel=Math.max(0,HOME_APPS.findIndex(a=>a[1]===ph.view));ph.view='home'}}
const threads=()=>{const out=[];for(const m of save.sms||[])if(!out.includes(m.from))out.push(m.from);return out.reverse()};   // newest conversation first
const viewCount=()=>ph.view==='home'?HOME_APPS.length:ph.view==='msgs'?threads().length:ph.view==='contacts'?CONTACTS.length:0;
function phoneSelect(){
 if(ph.view==='home'){ph.view=HOME_APPS[ph.sel][1];ph.sel=0;ph.back='home'}
 else if(ph.view==='msgs'){const t=threads()[ph.sel];if(t){ph.view='thread';ph.thread=t;for(const m of save.sms)if(m.from===t)m.read=true;writeSave()}}
 else if(ph.view==='contacts'){ph.back='contacts';startCall(CONTACTS[ph.sel][0])}
 else if(ph.view==='call')callNext();
 else if(ph.view==='thread'&&ph.thread==='BUNTY'){ph.back='thread';startCall('BUNTY')}}   // reply by calling him
function phoneKey(k){
 if(k==='m'){closePhone();return}
 if(['escape','backspace','p','q'].includes(k)){phoneBack();return}
 if(['enter','e',' '].includes(k)){phoneSelect();return}
 const n=viewCount();if(!n)return;const cols=ph.view==='home'?2:1;
 if(['arrowdown','s'].includes(k))ph.sel=Math.min(n-1,ph.sel+cols);else if(['arrowup','w'].includes(k))ph.sel=Math.max(0,ph.sel-cols);
 else if(cols>1&&['arrowright','d'].includes(k))ph.sel=(ph.sel+1)%n;else if(cols>1&&['arrowleft','a'].includes(k))ph.sel=(ph.sel+n-1)%n}
function phoneTap(px,py){const h=ph.hits.find(h=>px>=h.r.x&&px<=h.r.x+h.r.w&&py>=h.r.y&&py<=h.r.y+h.r.h);if(h){h.act();return}
 const b=PH_BODY;if(px<b.x||px>b.x+b.w||py<b.y||py>b.y+b.h)closePhone()}
// ---------- drawing ----------
const PH_BODY={x:490,y:60,w:300,h:600},PH_SCREEN={x:504,y:104,w:272,h:510};
function phWrap(txt,w,size){x.font=`bold ${size}px system-ui,sans-serif`;const out=[];let line='';
 for(const word of txt.split(' ')){const t=line?line+' '+word:word;if(x.measureText(t).width>w&&line){out.push(line);line=word}else line=t}if(line)out.push(line);return out}
const phHit=(r,act)=>ph.hits.push({r,act});
const clock=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function phoneScreenUI(){
 const s=PH_SCREEN,T={bg:'#f2f2f7',fg:'#111',sub:'#6e6e73',hi:'#0a84ff',hiFg:'#fff',row:52};
 x.save();x.beginPath();x.roundRect(s.x,s.y,s.w,s.h,18);x.clip();rect(s.x,s.y,s.w,s.h,T.bg);
 // status bar: signal, the time, battery
 const sb=24;rect(s.x,s.y,s.w,sb,'rgba(0,0,0,.04)');label(clock(),s.x+s.w/2,s.y+sb-6,13,T.fg);
 for(let i=0;i<4;i++)rect(s.x+10+i*5,s.y+sb-6-i*3,3,4+i*3,i<2?T.fg:'rgba(0,0,0,.2)');   // two bars of signal: it is Dharavi
 x.strokeStyle=T.fg;x.lineWidth=1.5;x.strokeRect(s.x+s.w-30,s.y+sb-15,20,10);rect(s.x+s.w-28,s.y+sb-13,10,6,T.fg);
 const top=s.y+sb,title=t=>{rect(s.x,top,s.w,40,'#fff');label(t,s.x+s.w/2,top+27,17,T.fg);
  label('‹ Back',s.x+10,top+27,15,T.hi,'left');phHit({x:s.x,y:top,w:90,h:40},phoneBack);return top+48};
 const list=(items,y0)=>items.forEach(([a,b,badge],i)=>{const y=y0+i*T.row,on=i===ph.sel,r={x:s.x+6,y,w:s.w-12,h:T.row-6};
  rr(r.x,r.y,r.w,r.h,10,on?T.hi:'#fff');label(a,r.x+10,y+22,17,on?T.hiFg:T.fg,'left');if(b)label(b,r.x+10,y+40,12,on?T.hiFg:T.sub,'left');
  if(badge){x.beginPath();x.arc(r.x+r.w-16,y+r.h/2,10,0,7);x.fillStyle='#ff3b30';x.fill();label(String(badge),r.x+r.w-16,y+r.h/2+5,12,'#fff')}
  phHit(r,()=>{ph.sel=i;phoneSelect()})});
 if(ph.view==='home'){const g=x.createLinearGradient(0,s.y,0,s.y+s.h);g.addColorStop(0,'#1f3b73');g.addColorStop(1,'#7a3f8c');x.fillStyle=g;x.fillRect(s.x,top,s.w,s.h-sb);
  label(clock(),s.x+s.w/2,top+70,48,'#fff');label('Grand Theft India',s.x+s.w/2,top+96,13,'rgba(255,255,255,.7)');
  HOME_APPS.forEach(([n,v,col,icon],i)=>{const last=i===HOME_APPS.length-1&&HOME_APPS.length%2,cx=s.x+s.w/2+(last?0:i%2?62:-62),cy=top+170+Math.floor(i/2)*120,r={x:cx-40,y:cy-40,w:80,h:100};
   if(i===ph.sel)rr(cx-48,cy-48,96,118,20,'rgba(255,255,255,.22)');if(v==='wallet'&&BUCKME_ICON.complete&&BUCKME_ICON.naturalWidth){x.save();x.beginPath();x.roundRect(cx-36,cy-36,72,72,18);x.clip();x.drawImage(BUCKME_ICON,cx-36,cy-36,72,72);x.restore()}
   else{rr(cx-36,cy-36,72,72,18,col);label(icon,cx,cy+14,36,'#fff')}label(n,cx,cy+58,14,'#fff');
   if(v==='msgs'&&unread()){x.beginPath();x.arc(cx+34,cy-34,12,0,7);x.fillStyle='#ff3b30';x.fill();label(String(unread()),cx+34,cy-29,13,'#fff')}
   phHit(r,()=>{ph.sel=i;phoneSelect()})})}
 else if(ph.view==='msgs'){const y=title('Messages'),t=threads();
  if(!t.length)label('No messages',s.x+s.w/2,y+40,17,T.sub);
  list(t.map(f=>{const ms=save.sms.filter(m=>m.from===f),last=ms[ms.length-1].text;return[f,last.length>28?last.slice(0,28)+'…':last,ms.filter(m=>!m.read).length]}),y)}
 else if(ph.view==='thread'){let y=title(ph.thread);   // the conversation, as bubbles
  for(const m of save.sms.filter(m=>m.from===ph.thread)){const ls=phWrap(m.text,s.w-70,15),bh=ls.length*19+14;
   rr(s.x+8,y,s.w-50,bh,14,'#e5e5ea');ls.forEach((l,i)=>label(l,s.x+20,y+24+i*19,15,T.fg,'left'));y+=bh+8}
  if(ph.thread==='BUNTY'){const r={x:s.x+8,y:s.y+s.h-50,w:s.w-16,h:40};rr(r.x,r.y,r.w,r.h,20,T.hi);label('✆  Call Bunty',r.x+r.w/2,r.y+26,15,T.hiFg);phHit(r,phoneSelect)}}
 else if(ph.view==='contacts'){list(CONTACTS,title('Phone'))}
 else if(ph.view==='wallet'){const y=title('BuckMe');   // the wallet app: the only place your money shows once the phone is on
  label('Cash on you',s.x+14,y+22,14,T.sub,'left');label('₹'+(save.money??0),s.x+14,y+56,34,'#1a8f3c','left');
  label('Plan',s.x+14,y+98,14,T.sub,'left');label('1-month prepaid',s.x+14,y+126,22,T.fg,'left');label('Unlimited calls and texts',s.x+14,y+148,13,T.sub,'left')}
 else if(ph.view==='call'){const c=ph.call,[who,line]=c.lines[c.i];   // a call: who is talking, and what they say
  rect(s.x,top,s.w,s.h-sb,'#1c1c1e');label(c.who,s.x+s.w/2,top+60,24,'#fff');
  label('00:'+String(Math.min(59,Math.floor((performance.now()-c.at)/1000)+c.i*4)).padStart(2,'0'),s.x+s.w/2,top+86,14,'#a1a1a6');
  label(who==='YOU'?'You:':who==='RECORDING'?'':who+':',s.x+14,top+140,13,'#a1a1a6','left');
  phWrap(line,s.w-30,16).forEach((l,i)=>label(l,s.x+14,top+164+i*22,16,'#fff','left'));
  x.beginPath();x.arc(s.x+s.w/2,s.y+s.h-62,32,0,7);x.fillStyle='#ff3b30';x.fill();label('✆',s.x+s.w/2,s.y+s.h-50,30,'#fff');
  label(c.i<c.lines.length-1?'ENTER: next':'ENTER: hang up',s.x+s.w/2,s.y+s.h-12,12,'#a1a1a6');phHit({x:s.x,y:s.y+sb,w:s.w,h:s.h-sb},callNext)}
 x.restore()}
function phoneScreenDraw(){ph.hits=[];rect(0,0,W,H,'rgba(8,5,2,.6)');const b=PH_BODY;
 x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=40;x.shadowOffsetY=12;rr(b.x,b.y,b.w,b.h,40,'#0d0d0f');x.restore();
 rr(b.x+2,b.y+2,b.w-4,b.h-4,38,null,'#3a3a3c',2);rr(b.x+b.w/2-40,b.y+18,80,14,7,'#000');   // the slab and its camera notch
 phoneScreenUI();
 label('ARROWS / CLICK · ENTER: OPEN · ESC: BACK · M: PUT AWAY',640,H-14,13,'#e8dcc0')}
