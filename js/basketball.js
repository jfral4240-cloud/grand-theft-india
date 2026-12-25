// ---------- BASKETBALL on the court in HOOPS PARK: 3 on 3 or 5 on 5 with nine boys who can all play ----------
// Asher, Timmy, Noah, Sammy, Jayden, Ezra, Eathan, Rahul and Edwin shoot around at the east hoop. E beside them opens the
// line-up (js/basketboard.js): 5 ON 5 is all nine of them and you, on the full court, first to 21. 3 ON 3 is half court, first to
// 21 as well, and there four of them have to be kicked out. Rahul cannot be: it is his ball.
// This file is the game itself: the boys, the ball, the rules and how everybody thinks. js/basketboard.js has the menu, the
// buttons, the flat view and the score board, js/3d/basketball3.js the bodies and the cameras.
// After a basket the other team has the ball: a check at the top of the key in 3 ON 3, an inbound pass in 5 ON 5 (bbRestart).
// Everything runs on the game's own clock (BBG.clk, milliseconds) in game pixels (100 = 1 m), heights too: the rim is at 305.
// With the ball: E (hold, let go in the green) shoots, sprinting at the rim it dunks; F passes to whoever you face.
// Without it: E jumps (a block, a rebound), F reaches for a steal, or calls for the ball when a team-mate has it.
const BB_RIM=305,BB_R=12,BB_GR=980,BB_ARC=675,BB_GREEN=620;   // rim height, ball radius, gravity, the three-point line, when to let go (ms)
const BB_MODES={3:{n:3,to:21,clock:16,prize:1500,name:'3 ON 3',court:'HALF COURT'},5:{n:5,to:21,clock:24,prize:2500,name:'5 ON 5',court:'FULL COURT'}};
// three, drive, pass, defence, rebounds: all of them are good, each is best at something
const bbBoy=(k,tag,three,drv,pas,def,reb,o={})=>({k,name:k.name,look:k.look,tag,r:{three,drv,pas,def,reb},size:1,...o});
const bbOld=n=>AQ_HOOPS.concat(AQ_GUESTS).find(k=>k.name===n);   // the three who also play Queef (js/queef.js): the same boys, the same clothes
const BB_BOYS=[
 bbBoy(aqLad('ASHER','#2f6fb0','#b07a44','#efc9a8','#26282c','#f4f1e6',{shorts:1,pat:1}),'NEVER MISSES FROM DEEP',98,88,90,88,86),
 bbBoy(aqLad('TIMMY','#3f9a62','#d9b56c','#f1cfb2','#1d2a4a','#f2c218',{shorts:1}),'QUICK HANDS',90,93,91,96,85,{size:.96}),
 bbBoy(aqLad('NOAH','#8a2f3a','#3a261a','#e4bb96','#26282c','#e8e4da',{shorts:1,pat:2}),'EVERY REBOUND IS HIS',87,92,88,94,99,{size:1.07}),
 bbBoy(aqLad('SAMMY','#e08a2a','#1c1410','#c98f68','#2c3550','#f4f1e6',{shorts:1}),'FASTEST FIRST STEP',91,98,91,89,86,{size:.98}),
 bbBoy(aqLad('JAYDEN','#5a3fa0','#120e0c','#8a5a3c','#1c1e24','#f0c22e',{shorts:1,pat:1}),'DUNKS ON EVERYBODY',89,98,88,91,94,{size:1.04}),
 bbBoy(bbOld('EZRA'),'SEES EVERY PASS',91,90,99,90,88),
 bbBoy(bbOld('EATHAN'),'LOCKDOWN DEFENDER',90,89,90,99,90,{size:1.02}),
 bbBoy(aqLad('RAHUL','#f4f1e6','#0f0b09','#a8714c','#1d2a4a','#d8432f',{shorts:1}),'IT IS HIS BALL',95,94,94,94,92,{size:1.01,stays:1}),
 bbBoy(bbOld('EDWIN'),'NO CONSCIENCE',96,91,92,90,87)];
const BB_ALL=k=>Math.round((k.r.three+k.r.drv+k.r.pas+k.r.def+k.r.reb)/5)+3;   // the one number on his card
const BB_ME={three:86,drv:90,pas:92,def:88,reb:86};   // you: the rest is in your fingers
let BBG=null;   // the game being played
const bbCl=(v,a=0,b=1)=>v<a?a:v>b?b:v,bbD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),bbWrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),bbR=(a,b)=>a+Math.random()*(b-a);
const bbAny=arr=>arr[Math.floor(Math.random()*arr.length)];
// the two rims, and which way each looks (s). In 3 on 3 both teams shoot at the east one
const BB_RIMS=(()=>{const c=HOOPS.court,y=HOOPS.mid.y;return[{x:c.x+156,y,s:1},{x:c.x+c.w-156,y,s:-1}]})();
const bbRim=team=>BB_RIMS[BBG&&BBG.mode===5&&team===1?0:1];
const bbBox=()=>{const c=HOOPS.court;return BBG&&BBG.mode===3?{x0:HOOPS.mid.x-260,y0:c.y,x1:c.x+c.w,y1:c.y+c.h}:{x0:c.x,y0:c.y,x1:c.x+c.w,y1:c.y+c.h}};
const bbPad={x0:HOOPS.pad.x+20,y0:HOOPS.pad.y+20,x1:HOOPS.pad.x+HOOPS.pad.w-20,y1:HOOPS.pad.y+HOOPS.pad.h-20};   // the slab: everybody and the ball stay on it
const bbDeep=(q,r)=>Math.abs(q.y-r.y)>=660||bbD(q,r)>BB_ARC;   // out past the line: worth three
const bbAt=(r,s)=>({x:r.x+r.s*s[0],y:r.y+s[1]});
const BB_SLOTS={3:[[790,0],[560,-590],[560,590]],5:[[800,0],[610,-560],[610,560],[25,-705],[130,300]]};
const bbMates=q=>BBG.pl.filter(o=>o.team===q.team&&o!==q),bbOpp=q=>BBG.pl.filter(o=>o.team!==q.team);
const bbBrainy=q=>q.i>0||BBG.auto;   // the ones the game thinks for (auto: you as well, for trying things out)
const bbOut=q=>q.act&&q.act.k==='stumble';
const bbLeft=()=>Math.max(0,BB_MODES[BBG.mode].clock-(BBG.clk-BBG.shotT)/1000);   // the shot clock
const bbSave=()=>save.bb||(save.bb={w:0,l:0,pts:0,hi:0});
const bbMe=()=>BBG.pl[0];
const bbHas=i=>BBG.ball.st==='held'&&BBG.ball.by===i;
// ---------- the talk ----------
const BB_TALK={start3:['Half court. First to twenty-one. No crying.','Ball is in. Let us see it, new guy.','Three on three. Nowhere to hide.'],start5:['Full court! I hope you stretched.','Fives! Finally, everybody plays!','First to twenty-one. Loser buys the lassi.'],
 kicked:['Okay, WHO made this team?','I would have made that.','I am literally right here.','Put me in! Put me IN!','This is the worst day of my life.','I hope it rains.','They need me and they know it.'],
 mine:['Too easy.','Cash.','Write that one down.','Somebody guard me. Please.','That is what I do.','Every. Single. Time.'],three:['From DEEP!','Nothing but net!','That is three, my friend.','Do not leave me open!'],dunk:['GET OFF ME!','Too small!','DID YOU SEE THAT?!','Somebody check the rim!'],
 yours:['OHHH! New guy can PLAY!','Okay, somebody guard them!','Lucky. Lucky!','Who left them open?!','Nah, that was clean.'],yourDunk:['WHAT?! WHAT WAS THAT?!','Call an ambulance, but not for them!','I felt that from here!'],brick:['BRICK!','Build a house with that one!','The rim says no.','What was that, a pass?'],air:['AIR BALL!','That one is still going.','The hoop is over THERE!'],
 block:['GET THAT OUT OF HERE!','Not in my park!','Return to sender!'],steal:['I will take that. Thank you.','Yoink!','Too slow!'],open:['OPEN! OPEN! OPEN!','Ball! Ball! BALL!','I am so open right now!','Here! HERE!'],nice:['Great pass!','I see you!','That is a dime!','Good look!'],ankles:['Bro... my ankles.','I slipped! I SLIPPED!','Pick him up off the floor!'],
 check:['Check.','Check up.','Ball in.','Check. Let us go.','You ready? Check.'],
 win:['GOOD GAME! Same team tomorrow!','We are UNSTOPPABLE!','Drinks are on them!'],lose:['Good game. For us.','Run it back whenever you want.','You buy the lassi. That was the deal.'],
 rahul:['My ball, my rules!','Remember who brought the ball!','You wanted to kick me out? ME?','This is MY court!']};
function bbSay(kind,who,force){const G2=BBG;if(!G2)return;const now=performance.now();if(!force&&now-(G2.talkAt||0)<1300)return;const q=who||bbAny(G2.pl.slice(1));if(!q||q.i===0)return;
 let L=BB_TALK[kind];if(q.name==='RAHUL'&&['mine','three','dunk','block','steal'].includes(kind)&&Math.random()<.45)L=BB_TALK.rahul;let t=bbAny(L);if(t===G2.said)t=L[(L.indexOf(t)+1)%L.length];
 G2.pl.concat(G2.outs).forEach(o=>o.say=null);q.say={text:t,at:now};G2.talkAt=now;G2.said=t}
function bbPop(txt,col='#ffe7a8',sub='',ms=1500,big=0){if(BBG)BBG.pop={txt,col,sub,at:performance.now(),ms,big}}
const bbShake=(amp,ms=400)=>{if(BBG)BBG.shake={at:performance.now(),amp,ms}};
const bbSlow=(k,ms)=>{if(BBG)BBG.slow={k,till:performance.now()+ms}};   // slow motion, for so long
// ---------- starting ----------
// teams: [your team-mates, the others], outs: the boys who were kicked out (all as entries of BB_BOYS)
function bbStart(mode,teams,outs){const m=BB_MODES[mode],mk=(b,team,i)=>({i,k:b.k,b,name:b.name,look:b.look,r:b.r,size:b.size,team});
 const pl=[{i:0,me:1,name:'YOU',r:BB_ME,size:1.03,team:0},...teams[0].map((b,j)=>mk(b,0,j+1)),...teams[1].map((b,j)=>mk(b,1,teams[0].length+1+j))];
 for(const q of pl)Object.assign(q,{x:0,y:0,z:0,vx:0,vy:0,vz:0,ang:0,act:null,side:1,sideTo:1,got:0,next:0,sx:0,sy:0,st:{pts:0,reb:0,ast:0,stl:0,blk:0,fgm:0,fga:0,tpm:0}});
 BBG={mode,to:m.to,pl,outs:outs.map(b=>({k:b.k,name:b.name,look:b.look,out:1})),clk:0,score:[0,0],phase:'intro',re:null,off:0,shotT:0,clear:false,flip:1,man:[],ball:null,pop:null,meter:null,lb:0,startAt:performance.now(),hot:0,cold:0,lead:0,frameAt:performance.now(),scale:1};
 const G2=BBG,r=bbRim(0),S=BB_SLOTS[mode];held.clear();target=null;
 pl.filter(q=>q.team===0).forEach((q,j)=>{const p=bbAt(r,S[j]);q.x=p.x;q.y=p.y;q.ang=Math.atan2(r.y-q.y,r.x-q.x)});
 pl.filter(q=>q.team===1).forEach((q,j)=>{const p=bbAt(r,S[j]),d=bbD(p,r)||1,g=j?150:110;q.x=p.x+(r.x-p.x)/d*g;q.y=p.y+(r.y-p.y)/d*g;q.ang=Math.atan2(p.y-q.y,p.x-q.x)});
 for(const q of pl){q.sx=q.x;q.sy=q.y}P.x=pl[0].x;P.y=pl[0].y;dir=pl[0].ang;G2.ball={st:'held',by:0,x:P.x,y:P.y,z:110,ph:0};bbMatch();
 setTimeout(()=>{if(BBG===G2)bbSay('start'+mode,null,1)},900)}
// who guards whom: you take whoever is nearest, the rest share out what is left
function bbMatch(){const G2=BBG,d=1-G2.off,left=G2.pl.filter(q=>q.team!==d);G2.man=[];
 for(const q of G2.pl.filter(q=>q.team===d)){let b=0,bd=1e9;left.forEach((o,i)=>{const e=bbD(q,o)+(Math.abs(o.size-q.size)*300);if(e<bd){bd=e;b=i}});const o=left.splice(b,1)[0];G2.man[q.i]=o.i;G2.man[o.i]=q.i;q.sx=o.x;q.sy=o.y}}
// ---------- what the ball does ----------
function bbGain(i,how){const G2=BBG,q=G2.pl[i],b=G2.ball,turn=q.team!==G2.off;
 G2.ball={st:'held',by:i,x:b.x,y:b.y,z:b.z,ph:0};q.got=G2.clk;q.next=G2.clk+(how==='pass'?130:240)+Math.random()*160;q.drive=0;q.act=q.act&&q.act.k==='jump'?q.act:null;G2.lastLoose=null;G2.meter=null;
 if(b.reb!=null&&how==='loose'){q.st.reb++;if(i===0)bbPop(b.reb===q.team?'OFFENSIVE REBOUND!':'REBOUND!','#9fd8ff','',900)}
 if(turn){G2.off=q.team;G2.shotT=G2.clk;G2.clear=G2.mode===3&&how!=='check';G2.flip=Math.random()<.5?1:-1;G2.lastPass=null;bbMatch();G2.turnAt=G2.clk}else if(b.reb!=null&&how==='loose')G2.shotT=G2.clk;
 if(i===0&&G2.clear)bbPop('CLEAR IT','#ffe7a8','TAKE IT OUT PAST THE THREE-POINT LINE FIRST',1500);
 bbSound('catch');return q}
function bbLoose(x,y,z,vx,vy,vz,last,o={}){BBG.ball={st:'loose',x,y,z,vx,vy,vz,last,at:BBG.clk,no:o.no??-1,reb:o.reb??null}}
// who is in the way between two points: how near the nearest of them comes to the line (and how far along it)
function bbLane(a,b,list){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;let m=999;for(const o of list){const t=((o.x-a.x)*dx+(o.y-a.y)*dy)/l2;if(t<.02||t>.98)continue;const e=Math.hypot(o.x-a.x-dx*t,o.y-a.y-dy*t);if(e<m)m=e}return m}
// how well a shot is defended, 0 to 1
function bbContest(q,plan){const r=bbRim(q.team),dr=bbD(q,r)||1;let c=0;for(const o of bbOpp(q)){if(bbOut(o))continue;const d=bbD(o,q);if(d>160)continue;const f=((o.x-q.x)*(r.x-q.x)+(o.y-q.y)*(r.y-q.y))/((d||1)*dr);
  c=Math.max(c,bbCl((156-d)/108)*(.55+.45*bbCl(f*.5+.5))*(o.z>12?1.12:plan?.92:.70))}return Math.min(1,c)}
// how likely one of the boys is to make it from here. In 3 on 3, where you have the ball so much more, the other team shoots a little better
function bbOdds(q,d,three,c){const t=(q.r.three-80)/20+(BBG.mode===3&&q.team===1&&!BBG.auto?.55:0);if(d<165)return bbCl(.95+(q.r.drv-90)*.004-.34*c,.05,.98);
 if(!three)return bbCl(.57+.10*t-.24*c,.05,.9);return bbCl(.43+.13*t-.25*c-Math.max(0,d-800)*.0011,.02,.8)}
// a pass: flat and quick, or over the top when somebody stands in the way
function bbPass(q,j,oop){const G2=BBG,t=G2.pl[j],b0=G2.ball,d=bbD(q,t),B=bbBox(),r=bbRim(q.team);let T=d/1300+.10,lob=0;const lane=bbLane(q,t,bbOpp(q));if(lane<62&&d>260){lob=1;T=d/900+.28}
 let x1=t.x+t.vx*T*.7,y1=t.y+t.vy*T*.7;if(oop){T=Math.max(.55,d/1050+.2);const e=bbD(t,r)||1;x1=r.x+(t.x-r.x)/e*52;y1=r.y+(t.y-r.y)/e*52;t.act={k:'dunk',t0:G2.clk,T:T*1000+60,x0:t.x,y0:t.y,x1,y1,oop:1};t.drive=0}
 x1=bbCl(x1,B.x0+30,B.x1-30);y1=bbCl(y1,B.y0+30,B.y1-30);
 G2.ball={st:'pass',from:q.i,to:j,x0:b0.x,y0:b0.y,z0:Math.max(110,Math.min(150,b0.z))+q.z*.6,z1:oop?292:125,x1,y1,x:b0.x,y:b0.y,z:130,t0:G2.clk,T:T*1000,h:oop?70:lob?95+d*.06:8+d*.022,oop:!!oop,tried:{}};
 q.act={k:'pass',t0:G2.clk,a:Math.atan2(y1-q.y,x1-q.x)};q.ang=q.act.a;q.drive=0;G2.meter=null;G2.lastPass={from:q.i,to:j,at:G2.clk};G2.callAt=null;bbSound('pass')}
// ---------- shooting ----------
// kinds: jump (a jump shot), lay (a layup), dunk. AI and you begin the same way, only you let go yourself
function bbShot(q,kind){const G2=BBG,r=bbRim(q.team);q.drive=0;q.ang=Math.atan2(r.y-q.y,r.x-q.x);
 if(kind==='jump'){q.act={k:'shot',t0:G2.clk,rel:470+Math.random()*70,up:0};if(q.i===0&&!G2.auto)G2.meter={t0:G2.clk,at:performance.now(),down:true}}
 else if(kind==='lay')q.act={k:'lay',t0:G2.clk,rel:430,up:0};
 else{const d=bbD(q,r)||1,T=bbCl(d/440*1000,360,640);q.act={k:'dunk',t0:G2.clk,T,x0:q.x,y0:q.y,x1:r.x+(q.x-r.x)/d*50,y1:r.y+(q.y-r.y)/d*50};if(q.i===0){bbSlow(.45,1000);G2.big={at:performance.now(),ms:1500}}}
 for(const o of bbOpp(q))if(bbBrainy(o)&&!o.act&&bbD(o,q)<(kind==='jump'?200:270)&&Math.random()<(kind==='jump'?(q.i===0&&!G2.auto?.62:.35)+(o.r.def-80)*.02:.8))o.react={at:G2.clk+(kind==='jump'?(q.i===0&&!G2.auto?bbR(260,450):bbR(170,360)):bbR(70,260))*(1.25-(o.r.def-80)/50),who:q.i}}
// the shot leaves the hand. e: how far off the timing was (ms, yours only)
function bbFire(q,e){const G2=BBG,r=bbRim(q.team),d=bbD(q,r),kind=q.act?q.act.k:'jump',three=kind==='shot'&&bbDeep(q.act&&q.act.x!=null?q.act:q,r),pts=three?3:2,mine=q.i===0&&!G2.auto;let c=bbContest(q);
 q.act&&(q.act.done=G2.clk);q.st.fga++;G2.meter=null;
 let p,green=false;if(mine&&kind==='shot'){const w=bbWin(q,c);green=Math.abs(e)<=w;p=green?(d>1050?.45:d>900?.85:c>.8?.85:c>.62?.95:1):bbOdds({r:q.r},d,three,c)*(Math.abs(e)<w+55?.95:Math.abs(e)<w+130?.55:.14);G2.grade={txt:green?'PERFECT':e<0?(e<-w-130?'WAY TOO EARLY':'EARLY'):(e>w+130?'WAY TOO LATE':'LATE'),col:green?'#7ff0ad':Math.abs(e)<w+55?'#ffe14d':'#ff8a70',at:performance.now(),c}}
 else p=mine?bbCl(.98-.34*c):bbOdds(q,d,three,c);
 // somebody in the air right in front of it: a block
 for(const o of bbOpp(q)){const f=bbD(o,q);if(o.z<16||f>96)continue;const you2=o.i===0&&!G2.auto,k=you2?(f<82?.72:.45):(kind==='shot'?.17:.18)*(.6+(o.r.def-80)/20*.7)*bbCl((104-f)/50)*(green?.45:1);
  if(Math.random()<k){o.st.blk++;const a=Math.atan2(q.y-r.y,q.x-r.x)+bbR(-.9,.9),v=bbR(240,420);bbLoose(q.x,q.y,220+q.z,Math.cos(a)*v,Math.sin(a)*v,bbR(80,260),o.i,{no:q.i});bbSound('slap');bbShake(6,260);
   bbPop('BLOCKED!',o.team?'#ff8a70':'#7ff0ad',o.i===0?'GET THAT OUT OF HERE':`${o.name} SAYS NO`,1500,1);bbSay('block',o.i?o:bbAny(bbMates(o)),1);if(o.i===0)bbSlow(.5,420);return}}
 const make=Math.random()<p,x0=q.x+Math.cos(q.ang)*16,y0=q.y+Math.sin(q.ang)*16,z0=(kind==='lay'?238:222)*q.size+q.z;let tx=r.x,ty=r.y,how=make?(kind==='lay'?'bank':'swish'):'rim';
 const a0=Math.atan2(r.y-y0,r.x-x0);let off=null;if(!make){const air=!green&&kind==='shot'&&Math.random()<(mine&&Math.abs(e)>200?.45:.03);how=air?'air':'rim';off=a0+(air?bbAny([0,Math.PI])+bbR(-.4,.4):bbR(-Math.PI,Math.PI));const o=air?bbR(62,95):21;tx+=Math.cos(off)*o;ty+=Math.sin(off)*o}
 const za=Math.max(z0,BB_RIM)+(kind==='lay'?34:46+d*.29),T=Math.sqrt(2*(za-z0)/BB_GR)+Math.sqrt(2*(za-BB_RIM)/BB_GR),vz=Math.sqrt(2*BB_GR*(za-z0));
 G2.ball={st:'shot',from:q.i,team:q.team,pts,how,make,x:x0,y:y0,z:z0,x0,y0,z0,vx:(tx-x0)/T,vy:(ty-y0)/T,vz,t0:G2.clk,T:T*1000,off,d,kind,green,spin:0};
 if(kind==='shot'&&d>600)G2.crowd=1;bbSound('pass');
 if(G2.score[q.team]+pts>=G2.to&&q.team===0&&q.i===0&&kind==='shot')G2.last={at:performance.now()};   // this one is for the game: slow motion, whatever comes of it
 G2.boxAt=G2.clk}
// your green window (half of it, ms): smaller from far off and with a hand in your face, bigger when you are hot or the pictures come slowly
const bbWin=(q,c)=>{const d=bbD(q,bbRim(q.team));return(d<450?64:d<800?52:34)*(1-.5*c)*(BBG.hot>=3?1.35:1)+Math.min(26,(BBG.ms||16)*.35)};
function bbScore(q,b,kind){const G2=BBG,you2=q.i===0,t=q.team;G2.score[t]+=b.pts;q.st.pts+=b.pts;q.st.fgm++;if(b.pts===3)q.st.tpm++;
 const lp=G2.lastPass,as=lp&&lp.to===q.i&&G2.clk-lp.at<4200?G2.pl[lp.from]:null;if(as){as.st.ast++}G2.lastPass=null;
 if(t===0){if(you2)G2.hot=(G2.hot||0)+1;G2.cold=0}else G2.cold++;
 const n=you2?'YOU':q.name,by=as?` · ${as.i?as.name:'YOUR'} ASSIST`:'';
 bbPop(kind==='dunk'?(b.poster?'POSTERIZED!':b.oop?'ALLEY-OOP!':'SLAM DUNK!'):b.pts===3?(b.green?'PERFECT! +3':'+3'):b.how==='swish'&&b.green?'PERFECT! +2':'+2',t?'#ff8a70':'#7ff0ad',you2&&G2.hot===3?'HOT HAND! YOUR GREEN ZONE JUST GOT BIGGER':n+by,kind==='dunk'?1900:1300,kind==='dunk'?1:0);
 bbSound(kind==='dunk'?'dunk':'swish');G2.net={at:performance.now(),r:bbRim(t)};if(kind==='dunk'){bbShake(you2?14:7,520);bbSound('cheer')}else if(b.pts===3&&t===0)bbSound('cheer');
 if(Math.random()<.75||kind==='dunk'){if(you2){Math.random()<.6?bbSay(kind==='dunk'?'yourDunk':'yours',null,kind==='dunk'):0}else if(as&&as.i===0&&Math.random()<.7)bbSay('nice',q);else bbSay(kind==='dunk'?'dunk':b.pts===3?'three':'mine',q)}
 q.st.run=(q.st.run||0)+1;if(kind!=='dunk')q.act={k:'cheer',t0:G2.clk,ms:700};
 if(G2.score[t]>=G2.to){bbWon(t,q);return}
 G2.phase='dead';G2.deadAt=G2.clk;G2.next={team:1-t,why:'score'};G2.re=null}
function bbWon(t,q){const G2=BBG,s=bbSave(),me=G2.pl[0].st,now=performance.now();G2.phase='won';G2.wonAt=now;G2.winner=t;G2.hero=q.i;G2.meter=null;const m=BB_MODES[G2.mode];s.pts+=me.pts;s.hi=Math.max(s.hi||0,me.pts);
 if(t===0){s.w++;s['w'+G2.mode]=(s['w'+G2.mode]||0)+1;save.money=(save.money||0)+m.prize;save.txns=save.txns||[];save.txns.push({from:'HOOPS PARK',amt:m.prize,at:Date.now()})}else s.l++;
 if(typeof gymFit==='function'){const f=gymFit();f.pts+=G2.mode===5?.5:.3;f.idle=0;f.cardio=Math.min(100,(f.cardio||0)+(G2.mode===5?3:2))}   // nothing makes you fitter than running up and down a court
 writeSave();bbPop(t===0?'GAME!':'GAME OVER',t===0?'#ffe14d':'#ff8a70',`${q.i?q.name+' WINS IT':'YOU WIN IT'}  ·  ${G2.score[0]} - ${G2.score[1]}`,3200,1);bbSound(t===0?'cheer':'buzz');if(t===0){setTimeout(()=>bbSound('cheer'),900);bbShake(8,500)}
 for(const o of G2.pl){o.act=o.team===t?{k:'cheer',t0:G2.clk,ms:1e9}:null;o.drive=0}setTimeout(()=>{if(BBG===G2)bbSay(t===0?'win':'lose',bbAny(G2.pl.filter(o=>o.i&&o.team===t)),1)},700)}
// the ball is out, or the shot clock is: the other team's ball
function bbDead(team,why,sub){const G2=BBG;G2.phase='dead';G2.deadAt=G2.clk;G2.next={team,why,x:G2.ball.x,y:G2.ball.y};G2.re=null;G2.meter=null;for(const q of G2.pl){q.drive=0;q.react=null}bbPop(why,'#f1b26a',sub||(team===0?'YOUR BALL':'THEIR BALL'),1300);bbSound('buzz')}
// the reach for a steal
function bbReach(q){const G2=BBG,b=G2.ball;if(q.act||q.z>0||G2.clk-(q.reachAt||-1e9)<700)return false;q.reachAt=G2.clk;q.act={k:'reach',t0:G2.clk};if(b.st!=='held')return false;const h=G2.pl[b.by];if(h.team===q.team||h.act&&h.act.k!=='pass'||G2.phase!=='live')return false;
 const d=bbD(q,{x:b.x,y:b.y});if(d>96)return false;q.ang=Math.atan2(b.y-q.y,b.x-q.x);const fast=Math.hypot(h.vx,h.vy)>330,mine=q.i===0&&!G2.auto,p=mine?(d<70?.42:.24)*(G2.clk-h.got<400?1.3:1)*(fast?.8:1):.17*(.7+(q.r.def-80)/20*.6)*(h.i===0&&!fast&&G2.clk-h.got>2500?1.35:1);
 if(Math.random()>p)return false;q.st.stl++;bbSound('slap');if(Math.random()<.7){bbGain(q.i,'steal')}else{const a=Math.atan2(q.y-h.y,q.x-h.x)+bbR(-.8,.8);bbLoose(b.x,b.y,60,Math.cos(a)*bbR(220,380),Math.sin(a)*bbR(220,380),160,q.i,{no:h.i})}
 bbPop('STEAL!',q.team?'#ff8a70':'#7ff0ad',q.i?q.name:'RIGHT OUT OF HIS HANDS',1200);bbSay('steal',q.i?q:bbAny(bbMates(q)));return true}
const bbJump=(q,v)=>{if(q.z>0||q.act&&q.act.k!=='reach')return;q.act={k:'jump',t0:BBG.clk};q.vz=v;q.z=.1};
// ---------- how the boys think ----------
const bbGo=(q,x,y,sp)=>{const d=Math.hypot(x-q.x,y-q.y);if(d<9){q.wx=q.wy=0;return d}const v=Math.min(sp,d*5.5+20);q.wx=(x-q.x)/d*v;q.wy=(y-q.y)/d*v;return d};
const bbFast=q=>500*(1+(q.r.drv-91)*.004);
// with the ball: shoot, pass, drive or keep it, whatever is worth most
function bbBrain(q){const G2=BBG,r=bbRim(q.team),d=bbD(q,r),R=q.r,opp=bbOpp(q),used=(G2.clk-G2.shotT)/1000,left=bbLeft(),held2=(G2.clk-q.got)/1000,mates=bbMates(q);q.next=G2.clk+bbR(170,330);
 const passes=mates.filter(t=>!bbOut(t)&&!t.act).map(t=>{const e=bbD(t,r),D=bbD(q,t),lane=bbLane(q,t,opp),safe=bbCl((lane-26)/58),c=bbContest(t,1),deep=bbDeep(t,r),me=t.i===0&&!G2.auto;let v=bbOdds(t,e,deep,c)*(deep?3:2)*(e>1000?.75:1)*(.40+.60*safe)*(.93+(R.pas-90)*.006)*(D<150?.6:D>1300?.55:1);
   if(me){v+=G2.mode===5?.40:.18;if(G2.callAt!=null&&G2.clk-G2.callAt<2600)v+=safe>.25?.9:.2;if(G2.phase==='live'&&G2.clk-G2.shotT<3200&&held2<2.5&&D>120)v+=.55*safe}return{t,v,lane,e,D}});
 passes.sort((a,b)=>b.v-a.v);const bp=passes[0];
 if(G2.clear){const m=passes.filter(p=>bbDeep(p.t,r)&&p.lane>55)[0];if(m&&held2>.35&&Math.random()<.45){bbPass(q,m.t.i);return}q.goal='clear';return}
 q.goal='slot';if(held2<.16&&d<1100&&bbContest(q)>.25)return;
 const c=bbContest(q),c1=bbContest(q,1),deep=bbDeep(q,r),shot=d<1000||left<1.4?bbOdds(q,d,deep,Math.min(1,c1*.92))*(deep?3:2):0,lane=bbLane(q,r,opp),open=bbCl((lane-34)/92),front=opp.filter(o=>bbD(o,r)<d-20).length;
 const drive=d<150?1.5*(1-.3*c):front===0?1.72:d>1150?0:(1.12+.50*open+(R.drv-90)*.020)*(d>700?.94:1)*(bp&&passes.some(p=>p.e<200&&p.D<260)?.9:1);
 let v=Math.max(.45,1.46-.085*used),what='hold';if(left<2.4)v=.12;
 if(shot>v){v=shot;what='shot'}if(drive>v){v=drive;what='drive'}
 if(bp&&bp.v>v*(what==='hold'?1:1.05)&&(held2>.3||bp.v>1.2)){const cut=bp.t.cut&&bp.e<340&&bp.e>70&&bp.t.i>0&&bbContest(bp.t)<.55;bbPass(q,bp.t.i,cut&&Math.random()<.8);return}
 if(what==='shot'&&d>165){bbShot(q,'jump');return}
 if(what==='drive'||what==='shot'){if(!(q.drive>G2.clk)){q.wantDunk=Math.random()<(R.drv-84)/16;q.dside=Math.random()<.5?1:-1}q.drive=G2.clk+900;return}
 if(bp&&c>.55&&held2>1.6&&bp.lane>70&&Math.random()<.5)bbPass(q,bp.t.i)}   // under pressure: move it on
function bbDrive(q){const G2=BBG,r=bbRim(q.team),d=bbD(q,r),sp=Math.hypot(q.vx,q.vy);let a=Math.atan2(r.y-q.y,r.x-q.x),wall=0;
 for(const o of bbOpp(q)){if(bbOut(o))continue;const dx=o.x-q.x,dy=o.y-q.y,t=dx*Math.cos(a)+dy*Math.sin(a),p=-dx*Math.sin(a)+dy*Math.cos(a);if(t>-10&&t<175&&Math.abs(p)<66){wall++;if(!q.dset||G2.clk>q.dset){q.dside=p>0?-1:1;q.dset=G2.clk+420}a+=q.dside*.80*(1-Math.max(0,t)/190)}}
 const v=bbFast(q)*.98;q.wx=Math.cos(a)*v;q.wy=Math.sin(a)*v;
 if(q.wantDunk&&d<285&&d>95&&sp>310&&bbContest(q)<.62){bbShot(q,'dunk');return}
 if(d<128){bbShot(q,'lay');return}
 if(wall>1&&d>180&&G2.clk>(q.thinkAt||0)){q.thinkAt=G2.clk+450;q.drive=0;q.next=G2.clk}}
// on offence without the ball: keep the floor spread, and cut to the rim when nobody is looking
function bbSpread(){const G2=BBG,r=bbRim(G2.off),S=BB_SLOTS[G2.mode].map(s=>bbAt(r,[s[0],s[1]*G2.flip])),free=S.slice(),team=G2.pl.filter(q=>q.team===G2.off),h=G2.ball.st==='held'?G2.ball.by:G2.ball.st==='pass'?G2.ball.to:-1;
 const T=G2.re&&G2.re.kind==='check'?G2.re.top:-1,o1=q=>q.i===T?-3:q.i===h?-2:q.i===0&&!G2.auto?-1:0;team.sort((a,b)=>o1(a)-o1(b));
 for(const q of team){if(q.i===T){q.slot=free.shift();continue}let b=0,bd=1e9;free.forEach((s,i)=>{const e=bbD(q,s)-(q.slot&&Math.hypot(q.slot.x-s.x,q.slot.y-s.y)<5?180:0);if(e<bd){bd=e;b=i}});q.slot=free.splice(b,1)[0]}
 if(G2.phase==='live'&&!G2.clear&&h>=0&&G2.clk>(G2.cutAt||0)){G2.cutAt=G2.clk+bbR(1300,2800);const c=team.filter(q=>bbBrainy(q)&&q.i!==h&&!q.cut&&!q.act&&bbD(q,r)>380&&bbD(q,r)<1000);if(c.length){const q=bbAny(c);q.cut=G2.clk+1500}}}
function bbOffball(q){const G2=BBG,r=bbRim(q.team),b=G2.ball;
 if(b.st==='pass'&&b.to===q.i&&!b.oop){bbGo(q,b.x1,b.y1,500);return}
 if(q.cut){const d=bbD(q,r);if(G2.clk>q.cut||d<95){q.cut=0;return}bbGo(q,r.x+r.s*50,r.y+Math.sign(q.y-r.y)*30,bbFast(q));return}
 if(q.slot){const w=Math.sin(G2.clk/900+q.i*2)*26,far=bbD(q,q.slot)>420;bbGo(q,q.slot.x+w*r.s,q.slot.y+Math.cos(G2.clk/1100+q.i)*26,far?bbFast(q):330)}
 if(G2.phase==='live'&&b.st==='held'&&b.by===0&&!G2.auto&&Math.random()<.0035&&bbContest(q,1)<.15&&bbD(q,r)<900)bbSay('open',q)}
// on defence: between your man and the rim, closer the closer he gets. One step behind, never perfect
function bbGuard(q,s){const G2=BBG,m=G2.pl[G2.man[q.i]],r=bbRim(1-q.team),b=G2.ball;if(!m)return;const k=1-Math.exp(-s*(4.6+(q.r.def-80)*.13));q.sx+=(m.x-q.sx)*k;q.sy+=(m.y-q.sy)*k;
 const M={x:q.sx,y:q.sy},dm=bbD(M,r)||1,has=b.st==='held'&&b.by===m.i,ux=(r.x-M.x)/dm,uy=(r.y-M.y)/dm;let tight=m.i===0&&!G2.auto?Math.min(34,(G2.mode===3?20:12)+(G2.hot||0)*4):0,gap=has?(dm>1150?270:dm>780?104-tight:dm>300?84-tight*.6:56):bbCl(dm*.24,56,230),x=M.x+ux*gap,y=M.y+uy*gap;
 if(!has&&b.x!=null){x+=(b.x-x)*.10;y+=(b.y-y)*.10}
 if(G2.help===q.i&&b.st==='held'){const h=G2.pl[b.by],e=bbD(h,r)||1,w=Math.min(e*.5,170);x=r.x+(h.x-r.x)/e*w;y=r.y+(h.y-r.y)/e*w}
 const d=Math.hypot(x-q.x,y-q.y);bbGo(q,x,y,d>130?bbFast(q)*.985:has?430:360);
 if(has&&bbD(q,b)<88&&G2.clk>(q.pokeAt||0)&&G2.phase==='live'){q.pokeAt=G2.clk+bbR(700,1900);if(Math.random()<.30)bbReach(q)}}
function bbHelp(){const G2=BBG,b=G2.ball;G2.help=-1;if(b.st!=='held'||G2.phase!=='live')return;const h=G2.pl[b.by],r=bbRim(h.team),d=bbD(h,r);if(d>620)return;const own=G2.pl[G2.man[h.i]],e=own?bbD(own,h):999,front=own?((own.x-h.x)*(r.x-h.x)+(own.y-h.y)*(r.y-h.y))/((e||1)*(d||1)):-1;
 if(e<115&&front>.35&&!bbOut(own))return;let best=-1,bd=1e9;const w=Math.min(d*.5,170),x=r.x+(h.x-r.x)/(d||1)*w,y=r.y+(h.y-r.y)/(d||1)*w;for(const o of bbOpp(h)){if(o===own||!bbBrainy(o)||bbOut(o))continue;const v=Math.hypot(o.x-x,o.y-y);if(v<bd){bd=v;best=o.i}}if(bd<520)G2.help=best}
// where a loose ball comes down to where hands can reach it
function bbLand(b){const h=170,vz=b.vz||0,D=vz*vz+2*BB_GR*Math.max(0,b.z-h),t=b.z<=h&&vz<=0?.12:(vz+Math.sqrt(Math.max(0,D)))/BB_GR;const c=bbPad;return{x:bbCl(b.x+(b.vx||0)*t,c.x0+20,c.x1-20),y:bbCl(b.y+(b.vy||0)*t,c.y0+20,c.y1-20),t}}
function bbCrash(q){const G2=BBG,b=G2.ball;   // the ball is up, or loose
 if(b.st==='shot'){const r=bbRim(b.team),off=q.team===b.team;if(q.i===b.from&&b.d>400||off&&G2.mode===5&&G2.pl.filter(o=>o.team===q.team&&o.r.reb>q.r.reb).length>=2&&bbD(q,r)>350){const g=bbAt(r,[off?900:300,(q.y-r.y)*.6]);bbGo(q,g.x,g.y,360);return}
  const a=q.i*2.4+(off?.5:0),m=G2.pl[G2.man[q.i]],R=off?165:125,base=!off&&m?Math.atan2(m.y-r.y,m.x-r.x):Math.atan2(q.y-r.y,q.x-r.x)+Math.sin(a)*.3;bbGo(q,r.x+Math.cos(base)*R,r.y+Math.sin(base)*R,430);return}
 const L=bbLand(b),mine=G2.pl.filter(o=>o.team===q.team&&!bbOut(o)).sort((o,p)=>bbD(o,L)-bbD(p,L)),rank=mine.indexOf(q);
 if(rank<2||bbD(q,L)<200){const e=(94-q.r.reb)*2.2;bbGo(q,L.x+Math.sin(q.i*7+b.at)*e,L.y+Math.cos(q.i*5+b.at)*e,bbFast(q)*(rank?.93:1));
  if(b.reb!=null&&b.vz<0&&q.z<=0&&!q.act){const f=bbD(q,b),top=212*q.size;if(f<74&&b.z>top-12&&b.z<top+95&&Math.random()<.30+(q.r.reb-85)*.03)bbJump(q,370)}}
 else if(q.slot&&q.team===G2.off)bbGo(q,q.slot.x,q.slot.y,330);else{const m=G2.pl[G2.man[q.i]];if(m){const r=bbRim(1-q.team);bbGo(q,m.x+(r.x-m.x)*.3,m.y+(r.y-m.y)*.3,380)}}}
// ---------- one step of the game ----------
function bbThink(q,s){const G2=BBG,b=G2.ball;q.wx=q.wy=0;if(q.act&&['shot','lay','dunk','stumble'].includes(q.act.k)||q.act&&q.act.k==='cheer'&&G2.phase==='won')return;
 if(q.react&&G2.clk>=q.react.at){const o=G2.pl[q.react.who];q.react=null;const d=bbD(q,o);if(d<235&&o.act&&!o.act.done){bbJump(q,365);const a=Math.atan2(o.y-q.y,o.x-q.x),v=Math.min(170,Math.max(0,d-70)*1.8);q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v}}
 if(G2.phase==='dead'){const n=G2.next,R=G2.re;if(R){
   if(R.step==='fetch'&&R.f===q.i){const L=b.vz?bbLand(b):b;bbGo(q,L.x,L.y,480);return}
   if(R.kind==='in'){if(q.i===R.f){bbGo(q,R.x,R.y,430);return}if(q.i===R.to){bbGo(q,R.rx,R.ry,bbFast(q)*.9);return}}
   else if(b.st==='pass'&&b.to===q.i){bbGo(q,b.x1,b.y1,330);return}
   else if(q.i===R.top){const T=q0(bbRim(n.team));if(!bbHas(q.i)||bbD(q,T)>60)bbGo(q,T.x,T.y,bbFast(q)*.9);return}
   else if(q.i===R.def){const D=bbMeet();bbGo(q,D.x,D.y,bbD(q,D)>200?bbFast(q)*.9:330);return}}
  if(q.team===n.team){if(q.slot)bbGo(q,q.slot.x,q.slot.y,G2.mode===5?bbFast(q)*.9:420)}else bbGuard(q,s);return}
 if(b.st==='held'&&b.by===q.i){if(q.act&&q.act.k==='pass')q.act=null;
  if(q.drive>G2.clk){bbDrive(q);if(G2.ball===b&&!q.act&&G2.clk>=q.next&&bbD(q,bbRim(q.team))>190){const w=q.drive;bbBrain(q);if(G2.ball===b&&!q.act&&!(q.drive>w))q.drive=w}return}
  if(G2.clk>=q.next)bbBrain(q);if(G2.ball!==b||q.act)return;const r=bbRim(q.team),d=bbD(q,r);
  if(q.goal==='clear'){const a=Math.atan2(q.y-r.y,q.x-r.x);let g={x:r.x+Math.cos(a)*770,y:r.y+Math.sin(a)*770};const o=bbOpp(q).reduce((m,o)=>bbD(o,q)<bbD(m,q)?o:m);if(g.x*-r.s>r.x*-r.s-250||Math.abs(g.y-r.y)>700)g=bbAt(r,[620,Math.sign(q.y-r.y||1)*420]);bbGo(q,g.x,g.y,430);return}
  const sl=q.slot||bbAt(r,[800,0]);if(d>1050){bbGo(q,sl.x,sl.y,bbFast(q)*.94);return}   // bring it up
  const w=G2.clk/620+q.i;bbGo(q,sl.x+Math.sin(w)*85*r.s-0,sl.y+Math.cos(w*.8)*95,250);return}
 if(b.st==='shot'||b.st==='loose'){bbCrash(q);return}
 if(q.team===G2.off)bbOffball(q);else bbGuard(q,s)}
function bbActs(q,s){const G2=BBG,a=q.act;if(q.z>0||q.vz>0){if(!(a&&a.k==='dunk'&&!a.fell)){q.z+=q.vz*s;q.vz-=BB_GR*s;if(q.z<=0){q.z=0;q.vz=0;if(a&&a.k==='jump')q.act=null}}}
 if(!a)return;const e=G2.clk-a.t0,has=G2.ball.st==='held'&&G2.ball.by===q.i,mine=q.i===0&&!G2.auto,r=bbRim(q.team);
 if(a.k==='shot'){if(!a.up&&e>(mine?250:170)){a.up=1;q.vz=330;q.z=.1;a.x=q.x;a.y=q.y}if(!has&&!a.done){q.act=null;return}
  if(!a.done&&(mine?e>=1040:e>=a.rel)){bbFire(q,mine?e-BB_GREEN:0)}if(a.done&&q.z<=0&&G2.clk-a.done>380)q.act=null}
 else if(a.k==='lay'){if(!a.up&&e>140){a.up=1;q.vz=375;q.z=.1}if(!has&&!a.done){q.act=null;return}if(!a.done){const d=bbD(q,r)||1,v=bbCl((d-46)*3.2,0,400);q.vx=(r.x-q.x)/d*v;q.vy=(r.y-q.y)/d*v}
  if(!a.done&&e>=a.rel)bbFire(q,0);if(a.done&&q.z<=0&&G2.clk-a.done>200)q.act=null}
 else if(a.k==='dunk'){const u=Math.min(1,e/a.T),top=BB_RIM+16-222*q.size;
  if(a.oop&&!has&&!a.done){const b=G2.ball;if(b.st==='pass'&&b.oop&&b.to===q.i){if(u>.80){G2.ball={st:'held',by:q.i,x:b.x,y:b.y,z:b.z,ph:0};q.got=G2.clk}}else if(u>=.8){q.act=null;q.vz=0;q.z=Math.max(q.z,.1);return}}
  if(!a.done){const w=u*u*(3-2*u);q.x=a.x0+(a.x1-a.x0)*(u*.5+w*.5);q.y=a.y0+(a.y1-a.y0)*(u*.5+w*.5);q.vx=q.vy=0;q.z=Math.max(.1,top*Math.sin(Math.min(1,Math.max(0,(u-.12)/.88))*Math.PI/2));
   if(!a.chk&&u>.72){a.chk=1;for(const o of bbOpp(q)){const f=bbD(o,q);if(o.z<20||f>76||a.oop)continue;const p=o.i===0&&!G2.auto?.5:.13+(o.r.def-90)*.012;if(has&&Math.random()<p){q.st.fga++;o.st.blk++;q.act={k:'stumble',t0:G2.clk,ms:700};q.vz=-50;const an=Math.atan2(q.y-r.y,q.x-r.x)+bbR(-.7,.7);bbLoose(q.x,q.y,280,Math.cos(an)*330,Math.sin(an)*330,150,o.i,{no:q.i});bbSound('slap');bbShake(10,400);bbPop('BLOCKED AT THE RIM!',o.team?'#ff8a70':'#7ff0ad',o.i?o.name+' MEETS '+(q.i?q.name:'YOU')+' UP THERE':'NOT TODAY',1700,1);bbSay('block',o.i?o:bbAny(bbMates(o)),1);return}a.poster=o.i}}
   if(u>=1){if(!has){q.act=null;return}a.done=G2.clk;q.st.fga++;const b={st:'net',from:q.i,team:q.team,pts:2,x:r.x,y:r.y,z:BB_RIM,vz:-420,how:'dunk',poster:a.poster!=null,oop:a.oop,at:G2.clk};if(a.poster!=null){const o=G2.pl[a.poster];o.act={k:'stumble',t0:G2.clk,ms:1100}}G2.ball=b;bbScore(q,b,'dunk')}}
  else if(!a.fell&&G2.clk-a.done>300){a.fell=1;q.vz=0;q.z=Math.max(.1,q.z)}else if(a.fell&&q.z<=0)q.act=null}
 else if(a.k==='pass'&&e>300||a.k==='reach'&&e>360||a.k==='stumble'&&e>(a.ms||900)||a.k==='cheer'&&e>(a.ms||900)||a.k==='jump'&&q.z<=0&&e>200)q.act=null}
// how everybody moves: a body has weight, and nobody runs through anybody
function bbBodies(s){const G2=BBG,B=bbBox(),pl=G2.pl;for(const q of pl){const a=q.act&&q.act.k;if(a==='dunk'&&!q.act.fell)continue;const air=q.z>0,fix=a==='shot'||a==='stumble'||a==='lay',lim=(air?320:fix?1500:a==='reach'?1300:2500)*s;let dx=(fix&&a!=='lay'?0:a==='lay'?q.vx:(q.wx||0)*(a==='reach'?.55:1))-q.vx,dy=(fix&&a!=='lay'?0:a==='lay'?q.vy:(q.wy||0)*(a==='reach'?.55:1))-q.vy;const l=Math.hypot(dx,dy);if(l>lim){dx*=lim/l;dy*=lim/l}q.vx+=dx;q.vy+=dy;q.x+=q.vx*s;q.y+=q.vy*s}
 for(let n=0;n<2;n++)for(let i=0;i<pl.length;i++)for(let j=i+1;j<pl.length;j++){const a=pl[i],b=pl[j];if(a.act&&a.act.k==='dunk'||b.act&&b.act.k==='dunk'||Math.abs(a.z-b.z)>45)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=48;if(d>=m)continue;const p=(m-d)/d,ha=bbHas(a.i)?.62:bbHas(b.i)?.38:.5;a.x-=dx*p*ha;a.y-=dy*p*ha;b.x+=dx*p*(1-ha);b.y+=dy*p*(1-ha)}
 for(const q of pl){const h=bbHas(q.i)&&G2.phase!=='dead',X0=h?B.x0+16:bbPad.x0,X1=h?B.x1-16:bbPad.x1,Y0=h?B.y0+16:bbPad.y0,Y1=h?B.y1-16:bbPad.y1;if(q.i===0&&!G2.auto&&!h)continue;   // you can walk off the court, but not with the ball
  if(q.x<X0){q.x=X0;q.vx=Math.max(0,q.vx)}if(q.x>X1){q.x=X1;q.vx=Math.min(0,q.vx)}if(q.y<Y0){q.y=Y0;q.vy=Math.max(0,q.vy)}if(q.y>Y1){q.y=Y1;q.vy=Math.min(0,q.vy)}
  for(const p of HOOPS.hoops){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<40&&d>0){q.x=p.x+(q.x-p.x)/d*40;q.y=p.y+(q.y-p.y)/d*40}}}
 // which way they face
 for(const q of pl){const v=Math.hypot(q.vx,q.vy),b=G2.ball,has=bbHas(q.i),a=q.act&&q.act.k;q.moving=v>30&&q.z<=0;let t=null;const r=bbRim(q.team);if(a==='shot'||a==='lay'||a==='dunk')t=Math.atan2(r.y-q.y,r.x-q.x);else if(a==='pass')t=q.act.a;
  else if(has&&G2.phase==='dead'&&G2.re&&G2.re.look!=null){const o=G2.pl[G2.re.look];t=Math.atan2(o.y-q.y,o.x-q.x)}
  else if(has)t=v>210||q.i===0&&v>40&&!bbBrainy(q)?Math.atan2(q.vy,q.vx):Math.atan2(r.y-q.y,r.x-q.x);
  else if(q.team!==G2.off&&G2.phase==='live'&&v<440&&b.st==='held'){const m=G2.pl[b.by];t=Math.atan2(m.y-q.y,m.x-q.x);if(v>300&&Math.abs(bbWrap(Math.atan2(q.vy,q.vx)-t))>1.9)t=Math.atan2(q.vy,q.vx)}
  else if(v>150)t=Math.atan2(q.vy,q.vx);else if(b.x!=null)t=Math.atan2(b.y-q.y,b.x-q.x);
  if(t!=null)q.ang+=bbWrap(t-q.ang)*(1-Math.exp(-s*(a?22:12)))}}
// where the ball is in somebody's hands: on the bounce, at the chest, or going up for the shot
function bbCarry(q,b,s){const G2=BBG,a=q.act,e=a?G2.clk-a.t0:0,c=Math.cos(q.ang),n=Math.sin(q.ang),near=bbOpp(q).reduce((m,o)=>bbD(o,q)<bbD(m,q)?o:m);let f=30,w=0,z=112;q.dr=0;
 if(a&&(a.k==='shot'||a.k==='lay')){const u=bbCl(e/(a.k==='shot'?420:330));f=30-12*u;w=6*(1-u)+(a.k==='lay'?10*u:0);z=112+(a.k==='lay'?128:112)*u*q.size}
 else if(a&&a.k==='dunk'){const u=bbCl(e/a.T);f=26+14*u;w=14;z=120+104*bbCl(u*1.7)*q.size}
 else if(G2.phase==='dead'||G2.phase==='intro'||G2.phase==='won'||G2.clk-q.got<230){z=112}
 else{const v=Math.hypot(q.vx,q.vy),T=v>330?440:v>120?480:540;q.dr=1;b.ph+=s*1000/T;const k=b.ph%1;if(Math.floor(b.ph)!==b.beat){b.beat=Math.floor(b.ph);bbSound('bounce',q)}
  const sd=-(near.x-q.x)*n+(near.y-q.y)*c,D=bbD(near,q);if(D<220&&Math.abs(sd)>14&&G2.clk>(q.sideAt||0)){const to=sd>0?-1:1;if(to!==q.sideTo){q.sideTo=to;q.sideAt=G2.clk+650}}   // on the side away from him
  q.side+=(q.sideTo-q.side)*(1-Math.exp(-s*9));f=v>330?46:32;w=27*q.side;z=BB_R+(v>330?92:78)*q.size*(1-(2*k-1)**2)}
 b.x=q.x+c*f-n*w;b.y=q.y+n*f+c*w;b.z=z+q.z;b.spin=(b.spin||0)+s*8}
function bbBall(s){const G2=BBG,b=G2.ball,B=bbBox();
 if(b.st==='held'){bbCarry(G2.pl[b.by],b,s);return}
 if(b.st==='shot'){const t=(G2.clk-b.t0)/1000;b.spin-=s*9;if(G2.clk-b.t0<b.T){b.x=b.x0+b.vx*t;b.y=b.y0+b.vy*t;b.z=b.z0+b.vz*t-BB_GR*t*t/2;return}
  const r=bbRim(b.team),q=G2.pl[b.from];if(b.make){Object.assign(b,{st:'net',x:r.x,y:r.y,z:BB_RIM,vz:-150,at:G2.clk});bbScore(q,b,'shot');return}
  if(q.i===0){G2.hot=0}
  const vz=b.vz-BB_GR*b.T/1000;if(b.how==='air'){bbLoose(r.x+Math.cos(b.off)*70,r.y+Math.sin(b.off)*70,BB_RIM,b.vx,b.vy,vz,q.i,{reb:b.team});if(q.i===0||Math.random()<.5)bbSay('air',bbAny(bbOpp(q).filter(o=>o.i)));bbPop('AIR BALL','#ff8a70','',1000)}
  else{const a=b.off+bbR(-.55,.55),v=bbR(70,170)+b.d*.13;bbLoose(r.x+Math.cos(b.off)*24,r.y+Math.sin(b.off)*24,BB_RIM+13,Math.cos(a)*v,Math.sin(a)*v,bbR(130,340),q.i,{reb:b.team});G2.ball.rimAt=G2.clk;G2.net={at:performance.now(),r,rim:1};bbSound('rim');if(q.i===0&&Math.random()<.35)bbSay('brick',bbAny(bbOpp(q).filter(o=>o.i)))}return}
 if(b.st==='pass'){const u=Math.min(1,(G2.clk-b.t0)/b.T),t=G2.pl[b.to];if(!b.oop){const dx=t.x-b.x1,dy=t.y-b.y1,d=Math.hypot(dx,dy),m=Math.min(d,300*s);if(d>1){b.x1+=dx/d*m;b.y1+=dy/d*m}}
  b.x=b.x0+(b.x1-b.x0)*u;b.y=b.y0+(b.y1-b.y0)*u;b.z=b.bnc?(u<.55?b.z0+(BB_R-b.z0)*(u/.55)**1.4:BB_R+(b.z1-BB_R)*(1-(1-(u-.55)/.45)**1.4)):b.z0+(b.z1-b.z0)*u+4*b.h*u*(1-u);b.spin=(b.spin||0)+s*14;if(b.bnc&&u>=.55&&!b.hit){b.hit=1;bbSound('bounce',b)}
  if(!b.free&&u>.08&&u<.97)for(const o of G2.pl){if(o.team===G2.pl[b.from].team||b.tried[o.i]||bbOut(o))continue;const d=bbD(o,b),mine=o.i===0&&!G2.auto;if(d>(mine?62:44)||b.z>208*o.size+o.z)continue;b.tried[o.i]=1;if(Math.random()<(mine?.85:(.20+(o.r.def-80)*.013)*(b.inb?.35:1))){o.st.stl++;bbGain(o.i,'steal');bbPop('INTERCEPTED!',o.team?'#ff8a70':'#7ff0ad',o.i?o.name:'YOU READ IT ALL THE WAY',1200);bbSay('steal',o.i?o:bbAny(bbMates(o)));return}}
  if(u>=1){if(b.oop){bbLoose(b.x,b.y,b.z,(b.x1-b.x0)/b.T*300,(b.y1-b.y0)/b.T*300,60,b.from);return}
   if(bbD(t,b)<82&&!bbOut(t)){if(b.free)bbChecked(t);else{const inb=b.inb;bbGain(b.to,'pass');if(inb)G2.shotT=G2.clk}}else{const k=1000/b.T;bbLoose(b.x,b.y,b.z,(b.x1-b.x0)*k*.5,(b.y1-b.y0)*k*.5,-40,b.from);if(b.free){G2.ball.freeLost=1}}}return}
 // in the net, or loose: it falls and bounces
 if(b.st==='net'){b.z+=b.vz*s;b.vz-=BB_GR*.55*s;b.spin=(b.spin||0)+s*4;if(b.z<235){bbLoose(b.x,b.y,b.z,bbR(-40,40)-bbRim(b.team).s*-30,bbR(-50,50),b.vz,b.from);}return}
 const dead=G2.phase!=='live';b.vz-=BB_GR*s;b.x+=b.vx*s;b.y+=b.vy*s;b.z+=b.vz*s;b.spin=(b.spin||0)+s*Math.hypot(b.vx,b.vy)/30;
 if(b.z<=BB_R){b.z=BB_R;const hit=-b.vz;b.vz=hit>70?hit*.70:0;b.vx*=.80;b.vy*=.80;if(hit>90)bbSound('bounce',b);if(!dead&&!b.down&&(b.x<B.x0||b.x>B.x1||b.y<B.y0||b.y>B.y1)){bbDead(1-G2.pl[b.last].team,'OUT OF BOUNDS');return}}
 if(b.z<=BB_R+1){const v=Math.hypot(b.vx,b.vy),k=Math.max(0,1-90*s/(v||1));b.vx*=k;b.vy*=k}
 const c=bbPad;if(b.x<c.x0+14){b.x=c.x0+14;b.vx=Math.abs(b.vx)*.4}if(b.x>c.x1-14){b.x=c.x1-14;b.vx=-Math.abs(b.vx)*.4}if(b.y<c.y0+14){b.y=c.y0+14;b.vy=Math.abs(b.vy)*.4}if(b.y>c.y1-14){b.y=c.y1-14;b.vy=-Math.abs(b.vy)*.4}
 if(dead)return;   // hands on it?
 let best=null,bd=1e9;for(const q of G2.pl){if(bbOut(q)||b.no===q.i&&G2.clk-b.at<450||G2.clk-b.at<70||q.act&&!['jump','reach','pass','cheer'].includes(q.act.k))continue;const me=q.i===0&&!G2.auto,d=bbD(q,b);if(d>(me?60:q.z>0?52:46)||b.z>(212*q.size+q.z+(me&&q.z>0?14:0)))continue;const e=d-(q.r.reb-88)*1.4-(q.z>0?16:0)-(me?8:0);if(e<bd){bd=e;best=q}}
 if(best)bbGain(best.i,'loose')}
// ---------- the ball is dead: how it comes back in ----------
// Whoever was scored on gets it (no make it, take it). G2.re is the restart: kind, step, who fetches the ball (f) and whom the
// one holding it looks at (look).
// 3 ON 3, a check at the top of the key. fetch: somebody gets the ball and throws it out to the one at the top (top). ready: he
// bounces it to the one who guards him (def). given: def bounces it back, and as it is caught they play.
// 5 ON 5, an inbound pass. fetch: a team-mate gets the ball, out: he steps over the line with it (the baseline after a basket,
// otherwise the line it crossed), in: he passes it to whoever is open (to: the one who comes for it). It can be stolen, and the shot clock starts when it is caught.
const bbMeet=()=>{const G2=BBG,q=G2.pl[G2.re.top],T=q0(bbRim(q.team)),c=bbD(q,T)<330?q:T,r=bbRim(q.team),d=bbD(c,r)||1;return{x:c.x+(r.x-c.x)/d*150,y:c.y+(r.y-c.y)/d*150}};   // where he stands who guards the top: an arm's length off
const bbTake=q=>{const G2=BBG,b=G2.ball;G2.ball={st:'held',by:q.i,x:b.x,y:b.y,z:112,ph:0};q.got=G2.clk;q.drive=0;if(q.act&&q.act.k!=='jump')q.act=null;bbSound('catch')};
function bbToss(q,t,bnc){const G2=BBG,b=G2.ball,d=bbD(q,t);G2.ball={st:'pass',from:q.i,to:t.i,x0:b.x,y0:b.y,z0:112,z1:115,x1:t.x,y1:t.y,x:b.x,y:b.y,z:112,t0:G2.clk,T:bnc?330:(d/1250+.12)*1000,h:14+d*.03,free:1,bnc,tried:{}};q.act={k:'pass',t0:G2.clk,a:Math.atan2(t.y-q.y,t.x-q.x)};bbSound('pass')}
function bbPlan(){const G2=BBG,n=G2.next,b=G2.ball,free=q=>bbBrainy(q)&&!bbOut(q)&&!(q.act&&q.act.k==='dunk'),near=(L,p)=>L.reduce((m,q)=>!m||bbD(q,p)<bbD(m,p)?q:m,null),mates=G2.pl.filter(q=>q.team===n.team);
 if(G2.mode===3){const T=q0(bbRim(n.team)),top=n.team===0&&!G2.auto?0:near(mates.filter(bbBrainy),T).i;G2.re={kind:'check',step:'fetch',top,def:G2.man[top],at:G2.clk,look:top};
  const R=G2.re,f=near(G2.pl.filter(q=>free(q)&&q.i!==top&&q.i!==R.def),b);R.f=f?f.i:G2.pl.find(q=>bbBrainy(q)&&q.i!==top&&q.i!==R.def).i;return}
 const c=HOOPS.court,own=bbRim(1-n.team),m=HOOPS.mid,f=near(mates.filter(free),b)||mates.find(bbBrainy),bx=n.x??b.x,by=n.y??b.y;let x,y,ix=0,iy=0;
 const base=(e,y0)=>{x=e<0?c.x-58:c.x+c.w+58;ix=-e;const k=y0-m.y;y=m.y+(Math.abs(k)<240?(k<0?-240:240):bbCl(k,-560,560))};
 if(n.why==='score')base(-own.s,f.y);
 else{const L=[[c.x-bx,-1,0],[bx-c.x-c.w,1,0],[c.y-by,0,-1],[by-c.y-c.h,0,1]],o=L.reduce((a,b)=>b[0]>a[0]?b:a);if(o[0]>-20&&o[1])base(o[1],by);else{const e=o[0]>-20?o[2]:by<m.y?-1:1;x=bbCl(bx,c.x+190,c.x+c.w-190);y=e<0?c.y-55:c.y+c.h+55;iy=-e}}
 const r=bbRim(n.team),back=Math.sign(m.x-r.x),rx=ix?x+ix*430:bbCl(x+back*130,c.x+80,c.x+c.w-80),ry=ix?m.y+(y-m.y)*.35:y+iy*380;
 const to=mates.filter(q=>free(q)&&q!==f).sort((a,b)=>bbD(a,{x:rx,y:ry})-a.r.pas*14-(bbD(b,{x:rx,y:ry})-b.r.pas*14))[0]||mates.find(q=>bbBrainy(q)&&q!==f);
 G2.re={kind:'in',step:'fetch',f:f.i,x,y,rx,ry,to:to.i,at:G2.clk,look:to.i}}
// a check has been caught
function bbChecked(t){const G2=BBG,R=G2.re;bbTake(t);if(!R)return;R.at=G2.clk;
 if(R.step==='given'&&t.i===R.top){G2.re=null;G2.phase='live';G2.off=t.team;G2.shotT=G2.clk;G2.clear=false;t.next=G2.clk+260;const d=G2.pl[R.def];if(G2.man[t.i]!==d.i)bbMatch();G2.turnAt=G2.clk;return}
 R.want=0;R.step=t.i===R.top?'ready':'given';R.look=t.i===R.top?R.def:R.top}
// caught it on the run, away from where the check is? Then you walk there with it (js/basketboard.js moves you). null: you are fine where you are
function bbWalkTo(){const G2=BBG,R=G2.re;if(G2.phase!=='dead'||!R||R.kind!=='check'||!bbHas(0)||G2.auto)return null;return R.top===0?bbTopped(G2.pl[0])?null:q0(bbRim(0)):R.def===0&&!bbSet()?bbMeet():null}
// somebody else takes the place of the one at the top (his man goes to the other one)
function bbNewTop(){const G2=BBG,R=G2.re,a=G2.pl[R.top],T=q0(bbRim(a.team)),o=G2.pl.filter(q=>q.team===a.team&&q!==a&&bbBrainy(q)).reduce((m,q)=>bbD(q,T)<bbD(m,T)?q:m),d=R.def,m=G2.man[o.i];if(m!==d){G2.man[o.i]=d;G2.man[d]=o.i;G2.man[a.i]=m;G2.man[m]=a.i}R.top=o.i;R.look=R.step==='given'?o.i:d;R.at=G2.clk;R.want=0}
// whatever goes wrong: nobody ever stands there waiting for ever. The team whose ball it is gets it, and they play
function bbForce(){const G2=BBG,n=G2.next,r=bbRim(n.team),T=q0(r),t=G2.pl.filter(q=>q.team===n.team&&bbBrainy(q)).reduce((m,q)=>bbD(q,T)<bbD(m,T)?q:m);bbTake(t);G2.re=null;G2.phase='live';G2.off=n.team;G2.shotT=G2.clk;G2.clear=G2.mode===3&&!bbDeep(t,r);t.next=G2.clk+260;bbMatch();G2.turnAt=G2.clk}
// you: F or E sends the check on its way (it goes by itself after a moment)
function bbCheckNow(){const G2=BBG,R=G2&&G2.re;if(!R||R.kind!=='check'||!bbHas(0)||G2.phase!=='dead')return false;const o=G2.pl[0===R.top?R.def:R.top];if(!bbSet()){R.want=1;return true}if(0===R.top&&R.step==='ready'){R.step='check';bbToss(G2.pl[0],o,1)}else if(0===R.def&&R.step==='given')bbToss(G2.pl[0],o,1);return true}
const bbTopped=q=>{const r=bbRim(q.team);return bbD(q,q0(r))<(q.i===0&&!BBG.auto?330:190)&&bbDeep(q,r)};   // out there, and past the line
const bbSet=()=>{const G2=BBG,R=G2.re,a=G2.pl[R.top],d=G2.pl[R.def],e=bbD(a,d);return!bbOut(a)&&!bbOut(d)&&e<(d.i===0&&!G2.auto?300:215)&&d.z<=0&&a.z<=0};   // face to face
function bbRestart(){const G2=BBG,n=G2.next,b=G2.ball,e=G2.clk-G2.deadAt,you2=q=>q.i===0&&!G2.auto;
 if(G2.off!==n.team){G2.off=n.team;G2.flip=Math.random()<.5?1:-1;bbMatch()}G2.shotT=G2.clk;G2.clear=false;
 if(e>16000){bbForce();return}
 if(!G2.re){if(e<200||b.st==='net')return;bbPlan();bbSpread()}
 const R=G2.re,w=G2.clk-R.at,f=G2.pl[R.f];
 if(R.step==='fetch'){if(b.st!=='held'){if(b.st==='loose'&&b.freeLost){b.freeLost=0;R.at=G2.clk;R.f=G2.pl.filter(q=>bbBrainy(q)&&q.i!==R.top&&q.i!==R.def).reduce((m,q)=>bbD(q,b)<bbD(m,b)?q:m).i;return}
   if(b.st==='loose'&&(bbD(f,b)<58&&b.z<190&&!bbOut(f)||w>4500)){bbTake(f);R.got=G2.clk;if(R.kind==='in'){R.step='out';R.at=G2.clk}}return}
  // 3 on 3: out to the top, as soon as there is somebody
  let t=G2.pl[R.top];const h=G2.clk-R.got;
  if(you2(t)&&!bbTopped(t)&&h>3800){t=G2.pl.filter(q=>q.team===n.team&&bbBrainy(q)&&q!==f).concat(f)[0];R.top=t.i;R.look=t.i;R.def=G2.man[t.i];if(R.def===f.i){R.def=G2.pl.find(q=>q.team!==n.team&&q!==f).i}bbSpread();if(t===f){bbChecked(t);return}}   // you do not want to? Then somebody else does
  if(h>260&&bbTopped(t)&&!bbOut(t)&&t.z<=0)bbToss(f,t);return}
 if(R.kind==='check'){const a=G2.pl[R.top],d=G2.pl[R.def];
  if(b.st==='loose'){R.step='fetch';R.at=G2.clk;const c=G2.pl.filter(q=>bbBrainy(q)&&q.i!==R.top&&q.i!==R.def);R.f=c.reduce((m,q)=>bbD(q,b)<bbD(m,b)?q:m).i;R.look=R.top;return}   // dropped it: once more
  if(b.st!=='held')return;
  if(you2(d)&&R.step==='ready'&&w>3600&&!bbSet()){const o=G2.pl.filter(q=>q.team===d.team&&q!==d).sort((p,q)=>bbD(p,a)-bbD(q,a))[0],m=G2.man[o.i];G2.man[o.i]=a.i;G2.man[a.i]=o.i;G2.man[d.i]=m;G2.man[m]=d.i;R.def=o.i;R.look=o.i;R.at=G2.clk-600;return}   // you are not coming: a team-mate takes him
  if(!bbSet()){
   if(R.step==='given'&&you2(a)&&w>3600){bbNewTop();return}   // you ran off while he had it: a team-mate takes it
   if(w<4500)return;   // still walking there
   if(you2(a)&&b.by===a.i){bbNewTop();R.step='fetch';R.f=0;R.look=R.top;R.got=G2.clk;return}   // you cannot get there: you throw it out to a team-mate
   if(R.step==='given'){bbToss(d,a);return}}   // too far apart to bounce it: he throws it back
  if(R.step==='ready'&&b.by===a.i&&w>(you2(a)&&!R.want?1500:300)){R.step='check';bbToss(a,d,1);if(!you2(a)&&Math.random()<.5)bbSay('check',a)}
  else if(R.step==='given'&&b.by===d.i&&w>(you2(d)&&!R.want?1500:330)){bbToss(d,a,1);if(!you2(d)&&Math.random()<.5)bbSay('check',d)}
  return}
 // 5 on 5: over the line with it, and in
 if(b.st!=='held'){R.step='fetch';R.at=G2.clk;return}
 if(R.step==='out'){if(bbD(f,R)<26||w>2600){f.x=bbD(f,R)<60?f.x:R.x;f.y=bbD(f,R)<60?f.y:R.y;R.step='in';R.at=G2.clk}return}
 const opp=G2.pl.filter(q=>q.team!==n.team),me=G2.pl[0],called=G2.callAt!=null&&G2.clk-G2.callAt<2600,open=(q,k=48)=>!bbOut(q)&&q.z<=0&&bbD(q,f)>110&&bbLane(f,q,opp)>k&&bbContest(q,1)<.55&&q.x>HOOPS.court.x&&q.x<HOOPS.court.x+HOOPS.court.w&&q.y>HOOPS.court.y&&q.y<HOOPS.court.y+HOOPS.court.h;let t=null;
 if(n.team===0&&!G2.auto&&w>220&&open(me,called?30:48)&&bbD(me,f)<(called?1700:950))t=me;
 const c=G2.pl[R.to];if(!t&&w>(n.team===0&&!G2.auto?1100:280)&&open(c)&&bbD(c,f)<760)t=c;
 if(!t&&w>1700){const L=G2.pl.filter(q=>q.team===n.team&&q!==f&&!bbOut(q)&&bbD(q,f)<1700).sort((p,q)=>(bbLane(f,q,opp)>50?0:900)+bbD(f,q)-(bbLane(f,p,opp)>50?0:900)-bbD(f,p)).reverse();t=L.find(q=>open(q))||(w>3200?L[0]||c:null)}
 if(t){G2.phase='live';G2.re=null;G2.clear=false;bbPass(f,t.i);G2.ball.inb=1;G2.shotT=G2.clk;G2.turnAt=G2.clk}}
const q0=r=>bbAt(r,[790,0]);
// the whole thing, s seconds on (s small)
function bbStep(s){const G2=BBG;G2.clk+=s*1000;const b0=G2.ball;
 if(G2.phase==='dead')bbRestart();
 if(G2.clk>(G2.planAt||0)&&G2.phase!=='won'){G2.planAt=G2.clk+240;bbSpread();bbHelp()}
 for(const q of G2.pl)if(bbBrainy(q))bbThink(q,s);
 for(const q of G2.pl)bbActs(q,s);
 bbBodies(s);bbBall(s);
 if(G2.phase!=='live')return;const b=G2.ball;
 if(b.st==='held'&&G2.clear&&bbDeep(G2.pl[b.by],bbRim(G2.off))){G2.clear=false;G2.shotT=G2.clk;if(b.by===0&&!G2.auto)bbPop('CLEARED','#7ff0ad','GO!',700)}
 if(b.st==='held'&&bbLeft()<=0&&!(G2.pl[b.by].act&&['shot','lay','dunk'].includes(G2.pl[b.by].act.k))){const q=G2.pl[b.by];bbLoose(b.x,b.y,b.z,0,0,0,q.i);bbDead(1-q.team,'SHOT CLOCK!')}
 bbAnkles()}
// turn sharply at speed with a defender right on you and he may not come with you
function bbAnkles(){const G2=BBG,b=G2.ball;if(b.st!=='held')return;const h=G2.pl[b.by],v=Math.hypot(h.vx,h.vy);if(!h.trk||G2.clk-h.trk.at>190){const o=h.trk;h.trk={at:G2.clk,a:Math.atan2(h.vy,h.vx),v};
  if(o&&o.v>260&&v>190&&Math.abs(bbWrap(h.trk.a-o.a))>1.25&&G2.clk>(G2.ankAt||0)){const d=G2.pl[G2.man[h.i]];if(d&&bbBrainy(d)&&!d.act&&d.z<=0&&bbD(d,h)<150&&Math.random()<(h.i===0?.42:.14)*(1.5-(d.r.def-80)/25)){G2.ankAt=G2.clk+4500;d.act={k:'stumble',t0:G2.clk,ms:1050};if(h.i===0){bbPop('ANKLES!','#ffe14d',`${d.name} WENT THE OTHER WAY`,1200);bbSay('ankles',d,1);bbSlow(.55,350)}}}}}
// ---------- the frame ----------
function bbQuit(why){if(!BBG)return;BBG=null;if(why)think(why,3000)}
function bbTick(dt,now){if(!BBG)return;const G2=BBG,q=G2.pl[0];
 if(area!=='dharavi'){bbQuit();return}
 if(driving){bbQuit('Drove off in the middle of a game. Rahul will be telling this one for weeks.');return}
 if(typeof WS!=='undefined'&&WS.stars){bbQuit('Police! Everybody runs. Rahul takes his ball with him.');return}
 if(G2.phase!=='over'&&!inside(P.x,P.y,HOOPS.pad,430)){bbQuit('Walked off in the middle of a game. They play on without me.');return}
 const stop=paused||call.phase==='talk'||inChapter()||salimCut||doorFade;if(stop)dt=0;G2.frameAt=now;G2.ms=(G2.ms||16)*.95+Math.min(60,dt*1000)*.05;
 if(G2.phase==='intro'){if(!stop&&now-G2.startAt>2300){G2.phase='live';G2.shotT=G2.clk;q.got=G2.clk}else{G2.introAt=now}}
 const last=G2.last&&G2.ball.st==='shot'&&G2.ball.from===0;if(G2.last&&!last&&now-G2.last.at>150)G2.last=null;
 let k=1;if(last)k=.42;else if(G2.slow&&now<G2.slow.till)k=G2.slow.k;if(G2.phase==='won')k=now-G2.wonAt<1300?.35:1;G2.scale=k;
 if(last&&dt&&now-(G2.beatAt||0)>560){G2.beatAt=now;bbSound('beat')}
 G2.lb+=((last||G2.phase==='intro'||G2.phase==='won'&&now-G2.wonAt<3600?1:0)-G2.lb)*Math.min(1,dt*7);
 q.x=P.x;q.y=P.y;if(!G2.auto)bbHands(q);
 let left=G2.phase==='over'||G2.phase==='intro'?0:dt*k;
 if(G2.phase==='intro'&&dt)bbCarry(q,G2.ball,dt);
 while(left>1e-4&&BBG===G2){const s=Math.min(.02,left);left-=s;bbStep(s)}if(BBG!==G2)return;
 if(!G2.auto&&(q.x!==P.x||q.y!==P.y)&&blocked(q.x,q.y)&&!blocked(P.x,P.y)){q.x=P.x;q.y=P.y;q.vx=q.vy=0}   // the posts and the steps are solid
 if(P.x!==q.x||P.y!==q.y){const m=Math.hypot(q.x-P.x,q.y-P.y);if(q.z<=0&&m>.2){stride+=m/17;movedAt=now}P.x=q.x;P.y=q.y}dir=q.ang;
 if(G2.phase==='won'&&now-G2.wonAt>4200){G2.phase='over';G2.overAt=now}
 if(dt&&G2.phase==='live'&&G2.outs.length&&now-(G2.heckAt||(G2.heckAt=now+4000))>0){G2.heckAt=now+9000+Math.random()*8000;const o=bbAny(G2.outs);G2.pl.forEach(p=>p.say=null);G2.outs.forEach(p=>p.say=null);o.say={text:bbAny(BB_TALK.kicked),at:now};G2.talkAt=now}}
(function bbLoop(now){requestAnimationFrame(bbLoop);const dt=Math.min(.05,(now-(bbLoop.at||now))/1000);bbLoop.at=now;if(typeof screen!=='undefined'&&screen==='game')bbTick(dt,now)})(performance.now());
// ---------- when nobody plays: they shoot around at the east hoop ----------
// Worked out from the clock alone, so it costs next to nothing. One shoots, NOAH gets it and passes to the next
const bbFree=()=>{const v=AQ_VENUES[1];return BB_BOYS.filter(b=>!v.crew.includes(b.k)&&!v.here.includes(b.k)&&!(AQG&&AQG.v===v&&AQG.pl.some(q=>q.k===b.k)))};   // not the ones who are playing Queef
const BB_WARM={x:BB_RIMS[1].x-330,y:BB_RIMS[1].y};
const bbHash=n=>{const v=Math.sin(n*127.1+31.7)*43758.5453;return v-Math.floor(v)};
const bbHome=(b,L)=>{const r=BB_RIMS[1];if(b.name==='NOAH')return{x:r.x-95,y:r.y+70};const s=L.filter(o=>o.name!=='NOAH'),i=s.indexOf(b),a=Math.PI+(i-(s.length-1)/2)*(2.5/Math.max(1,s.length-1)),R=[560,430,700][i%3];return{x:r.x+Math.cos(a)*R,y:r.y+Math.sin(a)*Math.min(R,660)}};
function bbWarm(t){const L=bbFree(),r=BB_RIMS[1],C=4.4,n=Math.floor(t/C),u=t-n*C,S=L.filter(b=>b.name!=='NOAH'),R=L.find(b=>b.name==='NOAH'),A=S[n%S.length],N=S[(n+1)%S.length],a=bbHome(A,L),b=bbHome(N,L),h=bbHome(R,L),make=bbHash(n)<.74,ball={x:0,y:0,z:0},mix=(p,q,k)=>p+(q-p)*k;
 const T1=.75,T2=T1+1.15,T3=T2+.75,T4=T3+.35,T5=T4+.55,aim=Math.atan2(r.y-a.y,r.x-a.x),hx=h.x+22,hy=h.y-24;let act={};
 if(u<T1){const k=bbCl((u-.25)/.4);ball.x=a.x+Math.cos(aim)*24;ball.y=a.y+Math.sin(aim)*24;ball.z=mix(110,235,k);act={A:['shot',u]}}
 else if(u<T2){const k=(u-T1)/(T2-T1);ball.x=mix(a.x,r.x,k);ball.y=mix(a.y,r.y,k);ball.z=mix(238,BB_RIM,k)+4*150*k*(1-k);act={A:['follow',u-T1]}}
 else if(u<T3){const k=(u-T2)/(T3-T2),o=make?0:1;ball.x=mix(r.x,hx,make?k*k:k);ball.y=mix(r.y,hy,make?k*k:k);ball.z=mix(BB_RIM,115,k*k)+o*4*45*k*(1-k)}
 else if(u<T4){ball.x=hx;ball.y=hy;ball.z=115;act={R:['hold',0]}}
 else if(u<T5){const k=(u-T4)/(T5-T4);ball.x=mix(hx,b.x-20,k);ball.y=mix(hy,b.y,k);ball.z=120+4*18*k*(1-k);act={R:['pass',u-T4]}}
 else{const g=Math.atan2(r.y-b.y,r.x-b.x);ball.x=b.x+Math.cos(g)*24;ball.y=b.y+Math.sin(g)*24;ball.z=110;act={N:['hold',0]}}
 return{ball,swish:make&&u>T2&&u<T2+.3?u-T2:-1,list:L.map(k=>{const p=bbHome(k,L),w=k===A&&act.A||k===R&&act.R||k===N&&act.N||null;return{b:k,x:p.x,y:p.y,ang:Math.atan2((k===A||w?r.y:ball.y)-p.y,(k===A||w?r.x:ball.x)-p.x),act:w}})}}
const bbNear=()=>area==='dharavi'&&!driving&&HOOPS.on&&!AQG&&!(typeof GF!=='undefined'&&GF)&&!BBG&&Math.hypot(P.x-BB_WARM.x,P.y-BB_WARM.y)<640;
// while a game is on, the Queef crew and whoever was kicked out sit on the steps
const bbSeat=(i,out)=>{const s=HOOPS.stands[out?1:0],k=i%2?1:2,n=out?4:9;return{x:s.x+(out?150+i*190:90+i*(s.w-180)/(n-1)),y:s.y+k*80+52,step:k}};
