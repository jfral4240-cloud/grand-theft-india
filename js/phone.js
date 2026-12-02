// Your own mobile, once you have bought one in Govandi. M opens and closes it (the game pauses while it is out).
// Keypad phone: a menu of Messages, Contacts and Balance on a small green screen.
// Smartphone: apps for Messages, Phone, Maps (opens the city map) and Wallet.
// Calls need talk balance: buy the Prepaid recharge at the phone shop. Texts come in for free.
const PH_NET='NETWORK';
let ph=null;   // the open phone: {view, sel, thread, call:{who, lines, i, at}, hits:[{r, act}]}
let phoneBackFromMap=false;
// ---------- messages ----------
function sms(from,text){save.sms=save.sms||[];save.sms.push({from,text,read:false,at:Date.now()});writeSave()}
const unread=()=>(save.sms||[]).filter(m=>!m.read).length;
function phoneArrived(){   // called when you buy a phone
 if(!(save.sms||[]).length){
  sms(PH_NET,'Welcome! Your SIM is active. Talk balance: ₹0. Recharge to make calls.');
  sms('BUNTY','Heard you finally got a phone. Worli Dock, ferry to Moti Tapu. Crew is waiting. Do not be late.')}
 setTimeout(()=>think('New messages. Press M to check the phone.',3200),3400)}
function phoneRecharged(){sms(PH_NET,'Recharge successful. Unlimited calls for 28 days.');think('Recharged. Press M to make calls.',2800)}
// ---------- calls ----------
const CONTACTS=[['BUNTY','Crew'],['CUSTOMER CARE','Free call']];
function callLines(who){
 if(who==='CUSTOMER CARE')return[['RECORDING','Thank you for calling. All our executives are busy.'],['RECORDING','Your call is important to us. Please stay on the line.'],['RECORDING','...'],['YOU','Forget it.']];
 if(!save.recharged)return[['NETWORK','Insufficient balance. Please recharge to make this call.']];
 save.buntyCalls=(save.buntyCalls||0)+1;writeSave();
 if(save.buntyCalls===1)return[['BUNTY','Look who has a phone now!'],['YOU','Where exactly do I find the ferry?'],['BUNTY','Worli Dock. West side, past the fishing boats. Ask for the Moti Tapu boat.'],['BUNTY','And come alone. If anyone follows you, the job is off.'],['YOU','Got it.']];
 return [[['BUNTY','Why are you calling me? Worli Dock. Ferry. Go!']],[['BUNTY','Every call is a call someone can listen to. Just get here.']],[['BUNTY','Still not on the ferry? The crew is getting impatient.']]][save.buntyCalls%3]}
function startCall(who){ph.view='call';ph.call={who,lines:callLines(who),i:0,at:performance.now()}}
function callNext(){const c=ph.call;if(performance.now()-c.at<500)return;if(++c.i>=c.lines.length){ph.view=ph.back||'home';ph.call=null;return}c.at=performance.now()}
// ---------- opening, closing and moving around ----------
const isSmart=()=>save.phone==='smart';
const homeApps=()=>isSmart()?[['Messages','msgs','#34c759'],['Phone','contacts','#0a84ff'],['Maps','map','#ff9f0a'],['Wallet','wallet','#5e5ce6']]
 :[['Messages','msgs'],['Contacts','contacts'],['Balance','wallet']];
function openPhone(){if(!save.phone||screen!=='game'||call.phase==='talk'||inChapter()||doorFade)return;if(!paused)pauseGame();page='phone';ph={view:'home',sel:0,hits:[]}}
function closePhone(){ph=null;page='main';resumeGame()}
function phoneOpenApp(v){
 if(v==='map'){phoneBackFromMap=true;page='map';mapFromHud=true;mapView='city';return}
 ph.view=v;ph.sel=0;ph.back='home'}
function phoneBack(){if(ph.view==='home')closePhone();else if(ph.view==='thread'){ph.view='msgs'}else if(ph.view==='call')callNext();else{ph.sel=['msgs','contacts','wallet','map'].indexOf(ph.view)>=0?homeApps().findIndex(a=>a[1]===ph.view):0;ph.view='home'}}
const threads=()=>{const out=[];for(const m of save.sms||[])if(!out.includes(m.from))out.push(m.from);return out.reverse()};   // newest conversation first
function viewCount(){return ph.view==='home'?homeApps().length:ph.view==='msgs'?threads().length:ph.view==='contacts'?CONTACTS.length:0}
function phoneSelect(){
 if(ph.view==='home'){const a=homeApps()[ph.sel];if(a)phoneOpenApp(a[1])}
 else if(ph.view==='msgs'){const t=threads()[ph.sel];if(t){ph.view='thread';ph.thread=t;for(const m of save.sms)if(m.from===t)m.read=true;writeSave()}}
 else if(ph.view==='contacts'){const c=CONTACTS[ph.sel];if(c){ph.back='contacts';startCall(c[0])}}
 else if(ph.view==='call')callNext();
 else if(ph.view==='thread'&&ph.thread==='BUNTY'){ph.back='thread';startCall('BUNTY')}}   // reply by calling him
function phoneKey(k){
 if(k==='m'){closePhone();return}
 if(['escape','backspace','p','q'].includes(k)){phoneBack();return}
 if(['enter','e',' '].includes(k)){phoneSelect();return}
 const n=viewCount();if(!n)return;const cols=ph.view==='home'&&isSmart()?2:1;
 if(['arrowdown','s'].includes(k))ph.sel=(ph.sel+cols)%n;else if(['arrowup','w'].includes(k))ph.sel=(ph.sel-cols+n)%n;
 else if(cols>1&&['arrowright','d'].includes(k))ph.sel=(ph.sel+1)%n;else if(cols>1&&['arrowleft','a'].includes(k))ph.sel=(ph.sel+n-1)%n}
function phoneTap(px,py){const h=ph.hits.find(h=>px>=h.r.x&&px<=h.r.x+h.r.w&&py>=h.r.y&&py<=h.r.y+h.r.h);if(h){h.act();return}
 const b=phoneBody();if(px<b.x||px>b.x+b.w||py<b.y||py>b.y+b.h)closePhone()}
// ---------- drawing ----------
const phoneBody=()=>isSmart()?{x:490,y:60,w:300,h:600}:{x:530,y:70,w:220,h:580};
const phoneScreen=()=>{const b=phoneBody();return isSmart()?{x:b.x+14,y:b.y+44,w:b.w-28,h:b.h-90}:{x:b.x+20,y:b.y+56,w:b.w-40,h:210}};
function phWrap(txt,w,size){x.font=`bold ${size}px system-ui,sans-serif`;const out=[];let line='';
 for(const word of txt.split(' ')){const t=line?line+' '+word:word;if(x.measureText(t).width>w&&line){out.push(line);line=word}else line=t}if(line)out.push(line);return out}
const phHit=(r,act)=>ph.hits.push({r,act});
const clock=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
function phoneScreenUI(){   // shared layout for both phones; T is the look
 const s=phoneScreen(),smart=isSmart(),T=smart?{bg:'#f2f2f7',fg:'#111',sub:'#6e6e73',hi:'#0a84ff',hiFg:'#fff',row:52,fs:17,head:'#fff'}
  :{bg:'#9fbf8c',fg:'#1b2a16',sub:'#3c5232',hi:'#1b2a16',hiFg:'#9fbf8c',row:30,fs:14,head:'#8fb07c'};
 x.save();x.beginPath();x.roundRect(s.x,s.y,s.w,s.h,smart?18:4);x.clip();rect(s.x,s.y,s.w,s.h,T.bg);
 // status bar: signal, the time, battery
 const sb=smart?24:18;rect(s.x,s.y,s.w,sb,smart?'rgba(0,0,0,.04)':T.head);label(clock(),s.x+s.w/2,s.y+sb-6,smart?13:11,T.fg);
 for(let i=0;i<4;i++)rect(s.x+10+i*5,s.y+sb-6-i*3,3,4+i*3,i<2?T.fg:'rgba(0,0,0,.2)');   // two bars of signal, it is Dharavi
 x.strokeStyle=T.fg;x.lineWidth=1.5;x.strokeRect(s.x+s.w-30,s.y+sb-15,20,10);rect(s.x+s.w-28,s.y+sb-13,10,6,T.fg);
 const top=s.y+sb,title=(t,back=true)=>{rect(s.x,top,s.w,smart?40:22,T.head);label(t,s.x+s.w/2,top+(smart?27:16),smart?17:13,T.fg);
  if(back){label(smart?'‹ Back':'<',s.x+(smart?10:6),top+(smart?27:16),smart?15:13,smart?T.hi:T.fg,'left');phHit({x:s.x,y:top,w:90,h:smart?40:22},phoneBack)}return top+(smart?48:28)};
 const list=(items,y0)=>items.forEach(([a,b,badge],i)=>{const y=y0+i*T.row,on=i===ph.sel,r={x:s.x+6,y,w:s.w-12,h:T.row-6};
  rr(r.x,r.y,r.w,r.h,smart?10:2,on?T.hi:smart?'#fff':'rgba(0,0,0,0)');
  label(a,r.x+10,y+(smart?22:15),T.fs,on?T.hiFg:T.fg,'left');if(b&&smart)label(b,r.x+10,y+40,12,on?T.hiFg:T.sub,'left');
  if(badge){x.beginPath();x.arc(r.x+r.w-16,y+r.h/2,smart?10:7,0,7);x.fillStyle=smart?'#ff3b30':T.fg;x.fill();label(String(badge),r.x+r.w-16,y+r.h/2+(smart?5:4),smart?12:10,smart?'#fff':T.bg)}
  phHit(r,()=>{ph.sel=i;phoneSelect()})});
 if(ph.view==='home'){
  if(smart){const g=x.createLinearGradient(0,s.y,0,s.y+s.h);g.addColorStop(0,'#1f3b73');g.addColorStop(1,'#7a3f8c');x.fillStyle=g;x.fillRect(s.x,top,s.w,s.h-sb);
   label(clock(),s.x+s.w/2,top+70,48,'#fff');label('Grand Theft India',s.x+s.w/2,top+96,13,'rgba(255,255,255,.7)');
   homeApps().forEach(([n,v,col],i)=>{const cx=s.x+s.w/2+(i%2?62:-62),cy=top+170+Math.floor(i/2)*120,r={x:cx-40,y:cy-40,w:80,h:100};
    if(i===ph.sel)rr(cx-48,cy-48,96,118,20,'rgba(255,255,255,.22)');rr(cx-36,cy-36,72,72,18,col);
    label({msgs:'✉',contacts:'✆',map:'⌖',wallet:'₹'}[v],cx,cy+14,36,'#fff');label(n,cx,cy+58,14,'#fff');
    if(v==='msgs'&&unread()){x.beginPath();x.arc(cx+34,cy-34,12,0,7);x.fillStyle='#ff3b30';x.fill();label(String(unread()),cx+34,cy-29,13,'#fff')}
    phHit(r,()=>{ph.sel=i;phoneSelect()})})}
  else{label('MENU',s.x+s.w/2,top+20,14,T.fg);list(homeApps().map(([n,v])=>[n,'',v==='msgs'?unread():0]),top+30)}}
 else if(ph.view==='msgs'){const y=title('Messages');const t=threads();
  if(!t.length)label('No messages',s.x+s.w/2,y+40,T.fs,T.sub);
  list(t.map(f=>{const ms=save.sms.filter(m=>m.from===f),last=ms[ms.length-1].text;return[f,last.length>28?last.slice(0,28)+'…':last,ms.filter(m=>!m.read).length]}),y)}
 else if(ph.view==='thread'){let y=title(ph.thread);   // the conversation, as bubbles
  for(const m of save.sms.filter(m=>m.from===ph.thread)){const ls=phWrap(m.text,s.w-(smart?70:30),smart?15:12),bh=ls.length*(smart?19:15)+(smart?14:8);
   rr(s.x+8,y,s.w-(smart?50:16),bh,smart?14:2,smart?'#e5e5ea':'rgba(0,0,0,.08)');ls.forEach((l,i)=>label(l,s.x+(smart?20:12),y+(smart?24:16)+i*(smart?19:15),smart?15:12,T.fg,'left'));y+=bh+8}
  if(ph.thread==='BUNTY'){const r={x:s.x+8,y:s.y+s.h-(smart?50:28),w:s.w-16,h:smart?40:22};rr(r.x,r.y,r.w,r.h,smart?20:2,T.hi);label(smart?'✆  Call Bunty':'Call (OK)',r.x+r.w/2,r.y+(smart?26:16),smart?15:12,T.hiFg);phHit(r,phoneSelect)}}
 else if(ph.view==='contacts'){const y=title(smart?'Phone':'Contacts');list(CONTACTS,y)}
 else if(ph.view==='wallet'){let y=title(smart?'Wallet':'Balance');
  const row=(a,b,col)=>{label(a,s.x+14,y+(smart?22:14),smart?14:12,T.sub,'left');label(b,s.x+14,y+(smart?50:30),smart?28:16,col||T.fg,'left');y+=smart?70:40};
  row('Cash on you','₹'+(save.money??0),smart?'#1a8f3c':T.fg);row('Talk balance',save.recharged?'Unlimited calls':'₹0',save.recharged?T.fg:'#c0392b');label(save.recharged?'28-day plan':'Buy a Prepaid recharge to call',s.x+14,y+(smart?2:4),smart?13:10,T.sub,'left')}
 else if(ph.view==='call'){const c=ph.call,[who,line]=c.lines[c.i];   // a call: who is talking, and what they say
  if(smart){rect(s.x,top,s.w,s.h-sb,'#1c1c1e');label(c.who,s.x+s.w/2,top+60,24,'#fff');label(c.lines.length===1&&who==='NETWORK'?'Call failed':'00:'+String(Math.min(59,Math.floor((performance.now()-c.at)/1000)+c.i*4)).padStart(2,'0'),s.x+s.w/2,top+86,14,'#a1a1a6')}
  else{label(c.who,s.x+s.w/2,top+20,14,T.fg)}
  const ls=phWrap(line,s.w-30,smart?16:12);label(who==='YOU'?'You:':who==='NETWORK'||who==='RECORDING'?'':who+':',s.x+14,top+(smart?140:44),smart?13:11,smart?'#a1a1a6':T.sub,'left');
  ls.forEach((l,i)=>label(l,s.x+14,top+(smart?164:60)+i*(smart?22:15),smart?16:12,smart?'#fff':T.fg,'left'));
  if(smart){const r={x:s.x+s.w/2-34,y:s.y+s.h-96,w:68,h:68};x.beginPath();x.arc(r.x+34,r.y+34,32,0,7);x.fillStyle='#ff3b30';x.fill();label('✆',r.x+34,r.y+46,30,'#fff')}
  label(c.i<c.lines.length-1?'ENTER: next':'ENTER: hang up',s.x+s.w/2,s.y+s.h-(smart?12:8),smart?12:10,smart?'#a1a1a6':T.sub);phHit({x:s.x,y:s.y+sb,w:s.w,h:s.h-sb},callNext)}
 x.restore()}
function phoneScreenDraw(){ph.hits=[];rect(0,0,W,H,'rgba(8,5,2,.6)');const b=phoneBody(),smart=isSmart();
 x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=40;x.shadowOffsetY=12;
 if(smart){rr(b.x,b.y,b.w,b.h,40,'#0d0d0f');x.restore();rr(b.x+2,b.y+2,b.w-4,b.h-4,38,null,'#3a3a3c',2);rr(b.x+b.w/2-40,b.y+18,80,14,7,'#000')}   // slab, camera notch
 else{rr(b.x,b.y,b.w,b.h,34,'#5d6066');x.restore();rr(b.x+6,b.y+6,b.w-12,b.h-12,30,'#6e7178');rr(b.x+14,b.y+46,b.w-28,226,8,'#2a2c30');   // candybar body and screen surround
  rr(b.x+b.w/2-20,b.y+20,40,6,3,'#2a2c30');   // earpiece
  const kx=b.x+30,ky=b.y+300;rr(b.x+b.w/2-44,ky,88,44,22,'#4a4d53');rr(b.x+b.w/2-14,ky+10,28,24,10,'#80838a');   // navigation key
  rr(kx-6,ky+8,36,26,10,'#3fae5a');rr(b.x+b.w-60,ky+8,36,26,10,'#c0392b');   // call and end keys
  for(let i=0;i<12;i++){const c=i%3,r=Math.floor(i/3),kx2=b.x+38+c*52,ky2=ky+62+r*42;rr(kx2,ky2,40,30,12,'#4a4d53');label('123456789*0#'[i],kx2+20,ky2+21,16,'#d8dade')}}
 phoneScreenUI();
 label(smart?'ARROWS / CLICK · ENTER: OPEN · ESC: BACK · M: PUT AWAY':'ARROWS · ENTER: OK · ESC: BACK · M: PUT AWAY',640,H-14,13,'#e8dcc0')}
