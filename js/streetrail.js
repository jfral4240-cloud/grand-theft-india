// The street railway, part 2: the trains. Three lines run along the tracks js/railroads.js laid into the roads. One
// timetable drives all of it (the same clock as the trains underground, js/trains.js): where every train is, when it
// stands at a stop, when a level crossing shuts. You get on through the open doors at a stop and ride in the train
// itself, through the streets: nothing fades, you are carried along and can walk about in your coach.
// New stops: up the ramp and through the gate at its top. The stops that share an old station: in at the station, through
// the second set of gates in the booking hall and UP the stairs.
const RT={V:1400,ACC:340,SIDE:900,DWELL:9,TURN:11,N:3,CL:700,GAP:64,HW:140,IN:111,DOORS:[.17,.5,.83].map(f=>f*700),DW:37,SEATS:[[7,49],[194,278],[422,506],[651,693]],H:.80,FLOOR:.86};   // top speed, how hard it pulls and brakes, how hard it takes a bend, seconds at a stop, coaches, how long one is, half as wide, how far across you can walk in it, its doors, how far off a door's middle you still fit through; metres: a platform's height, a coach's floor
const RW={ride:null,on:null,out:false,walking:false,load:false,px:0,py:0,ang:0,near:[],at:-1,hitAt:-1e9,carAt:-1e9,said:'',gate:null,step:0};   // ride: {L,j,i,u,w}: the coach you are in and where in it (u along it, w across). on: the stop whose platform you are on
// ---------- the timetable ----------
// Trains can only pass each other at the loops and wait at the ends, so they all leave at the same moment, each runs one section, and they wait there for the next.
const rlTrk=(L,S,tr)=>rlAt(L,S,rlOff(L,S,tr));
function rlBuild(L){const st=L.stops;L.nodes=st.filter((s,i)=>s.loop||!i||i===st.length-1);L.K=L.nodes.length-1;L.seq=[...Array(L.K+1).keys(),...Array(L.K-1).keys()].map((v,i)=>i<=L.K?v:L.K-1-v);
 const ds=40,lim=S=>{const a=rlTrk(L,Math.max(0,S-110),-1),b=rlTrk(L,S,-1),c=rlTrk(L,Math.min(L.len,S+110),-1),t=Math.abs(rnWrap(Math.atan2(c.y-b.y,c.x-b.x)-Math.atan2(b.y-a.y,b.x-a.x)));return Math.min(RT.V,Math.sqrt(RT.SIDE*110/Math.max(1e-4,t)))};
 L.secs=[];for(let k=0;k<L.K;k++){const A=L.nodes[k],B=L.nodes[k+1],calls=st.filter(s=>s.S>=A.S&&s.S<=B.S),sec={S:[A.S],halts:[],T:0};let t=0;
  for(let i=1;i<calls.length;i++){const s0=calls[i-1].S,s1=calls[i].S,n=Math.ceil((s1-s0)/ds),d=(s1-s0)/n,v=[...Array(n+1).keys()].map(j=>lim(s0+j*d));v[0]=v[n]=0;
   for(let j=1;j<=n;j++)v[j]=Math.min(v[j],Math.sqrt(v[j-1]**2+2*RT.ACC*d));for(let j=n-1;j>=0;j--)v[j]=Math.min(v[j],Math.sqrt(v[j+1]**2+2*RT.ACC*d));
   for(let j=1;j<=n;j++){const dt=2*d/(v[j]+v[j-1]),t1=t+dt;for(let m=Math.floor(t*10)+1;m<=t1*10;m++){const u=m/10-t;sec.S[m]=s0+(j-1)*d+v[j-1]*u+(v[j]-v[j-1])/dt*u*u/2}t=t1}
   if(i<calls.length-1){sec.halts.push({s:calls[i],a:t,b:t+RT.DWELL});for(let m=Math.floor(t*10)+1;m<=(t+RT.DWELL)*10;m++)sec.S[m]=s1;t+=RT.DWELL}}
  sec.T=t;sec.S.push(B.S,B.S);L.secs.push(sec)}
 L.PH=Math.max(...L.secs.map(s=>s.T))+RT.TURN;L.cyc=L.PH*L.K*2;
 // when one train calls where, all the way there and back: who asks for the next train looks here
 L.calls=[];for(let p=0;p<L.K*2;p++){const a=L.seq[p],b=L.seq[(p+1)%(L.K*2)],c=L.seq[(p+2)%(L.K*2)],sec=L.secs[Math.min(a,b)],t0=p*L.PH,up=b>a;for(const h of sec.halts)L.calls.push({s:h.s,d:up?1:-1,a:t0+(up?h.a:sec.T-h.b),b:t0+(up?h.b:sec.T-h.a)});L.calls.push({s:L.nodes[b],d:c>b?1:-1,a:t0+sec.T,b:t0+L.PH})}}
for(const L of RL.lines)rlBuild(L);
const rlClock=()=>trainT,rlRunning=()=>freeRoam();
const secAt=(sec,t)=>{const m=Math.max(0,Math.min(sec.S.length-2,t*10)),i=Math.floor(m);return sec.S[i]+(sec.S[i+1]-sec.S[i])*(m-i)};
function rlWhere(L,j,k=0){const t=trainT+k,n=L.K*2,p=Math.floor(t/L.PH),q=(p+2*j)%n,a=L.seq[q],b=L.seq[(q+1)%n],sec=L.secs[Math.min(a,b)],u=t-p*L.PH;return u>=sec.T?L.nodes[b].S:secAt(sec,b>a?u:sec.T-u)}
// every train of a line, right now. d: 1 going up S, -1 down. at: the stop it stands at, left: until it goes. nx: the next stop
function rlTrains(L){if(L.trAt===trainT&&L.tr)return L.tr;L.trAt=trainT;const n=L.K*2,p=Math.floor(trainT/L.PH),u=trainT-p*L.PH;
 return L.tr=[...Array(L.K).keys()].map(j=>{const q=(p+2*j)%n,a=L.seq[q],b=L.seq[(q+1)%n],c=L.seq[(q+2)%n],sec=L.secs[Math.min(a,b)],up=b>a,B=L.nodes[b];let S,at=null,left=0,d=up?1:-1,h=null;
  if(u>=sec.T){S=B.S;at=B;left=L.PH-u;d=c>b?1:-1}else{const t=up?u:sec.T-u;S=secAt(sec,t);h=sec.halts.find(h=>t>=h.a&&t<=h.b);if(h){at=h.s;left=up?h.b-t:t-h.a}}
  const S2=at?S:rlWhere(L,j,.1),i=L.stops.indexOf(at),nx=at?L.stops[i+d]:L.stops.filter(s=>d>0?s.S>S:s.S<S).sort((x,y)=>d*(x.S-y.S))[0],eta=at?0:nx===B?sec.T-u:(h=sec.halts.find(h=>h.s===nx),up?h.a-u:sec.T-h.b-u);
  return{L,j,S,d,at,left,open:!!at&&left>.8,nx,eta,v:at?0:Math.abs(S2-S)*10,to:rlEnd(L,d),pose:null}})}
const rlEnd=(L,d)=>L.stops[d>0?L.stops.length-1:0];
function rlNext(s,d){let best=null;for(const c of s.L.calls)if(c.s===s&&c.d===d)for(let j=0;j<s.L.K;j++){const t=(trainT+2*j*s.L.PH)%s.L.cyc,now=t>=c.a&&t<c.b,w=now?0:((c.a-t)%s.L.cyc+s.L.cyc)%s.L.cyc;if(!best||w<best.wait)best={wait:w,left:now?c.b-t:0}}return best}   // the next train from here, that way
const rlDirs=s=>[1,-1].filter(d=>rlEnd(s.L,d)!==s);
// ---------- where its coaches are ----------
const rlOffU=i=>(i-(RT.N-1)/2)*(RT.CL+RT.GAP);
function rlPose(T){if(T.pose)return T.pose;const tr=T.d>0?-1:1,on=S=>{const q=Math.max(0,Math.min(T.L.len,S)),p=rlTrk(T.L,q,tr),e=S-q;return e?{x:p.x+Math.cos(p.ang)*e,y:p.y+Math.sin(p.ang)*e}:p};   // each coach stands on its two bogies
 return T.pose=[...Array(RT.N).keys()].map(i=>{const c=T.S+rlOffU(i),a=on(c-215),b=on(c+215),g=Math.atan2(b.y-a.y,b.x-a.x);return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,ang:g,c:Math.cos(g),s:Math.sin(g)}})}
const rlLoc=(q,x,y)=>[(x-q.x)*q.c+(y-q.y)*q.s,-(x-q.x)*q.s+(y-q.y)*q.c],rlOut=(q,u,w)=>({x:q.x+u*q.c-w*q.s,y:q.y+u*q.s+w*q.c});
function rlNear(){if(RW.at===trainT&&RW.nx===P.x&&RW.ny===P.y)return RW.near;RW.at=trainT;RW.nx=P.x;RW.ny=P.y;RW.near=[];if(area!=='dharavi'||!rlRunning())return RW.near;   // the trains round about you
 for(const L of RL.lines)for(const T of rlTrains(L)){const p=along(L.pts,T.S);if(Math.hypot(p.x-P.x,p.y-P.y)<4200)RW.near.push(T)}return RW.near}
// is a spot inside a train (m: that close to it counts)? -> [the train, the coach, along it, across it]
function rlInTrain(x,y,m=0,list=rlNear()){for(const T of list){const p=along(T.L.pts,T.S);if(Math.hypot(p.x-x,p.y-y)>1500)continue;const Q=rlPose(T);for(let i=0;i<Q.length;i++){const [u,w]=rlLoc(Q[i],x,y),e=RT.CL/2+(RT.GAP/2);if(Math.abs(w)<RT.HW+m&&u>-e-(i?0:32)-m&&u<e+(i<Q.length-1?0:32)+m)return[T,i,u,w]}}return null}
// ---------- the platforms ----------
// q: along a platform towards the end you come in at (0 is its middle), o: across it, to the right going up S
for(const s of RL.stops){s.b0=Math.max(0,s.f0-700);s.path=rlPath(s.L,s.b0,Math.min(s.L.len,s.f1+700),()=>0,90);const X=s.path.map(p=>p[0]),Y=s.path.map(p=>p[1]);s.box=[Math.min(...X)-500,Math.min(...Y)-500,Math.max(...X)+500,Math.max(...Y)+500];s.Q1=RL.PL+(s.old?RL.STAIR:RL.GATE+RL.RAMP);s.mid=(s.o0+s.o1)/2;
 s.gate={rl:s,cfg:{evade:{zone:.2,speed:1.2}},banUntil:0,through(){const p=rlSpot(s,RL.PL-34,rlOn(s,P.x,P.y)[1]);P.x=p.x;P.y=p.y;RW.out=false},back(d){const [q,o]=rlOn(s,P.x,P.y),p=rlSpot(s,q+d*.6,o);P.x=p.x;P.y=p.y}}}
const rlTab=s=>{const t=[];let len=0;for(let i=1;i<s.path.length;i++)len+=Math.hypot(s.path[i][0]-s.path[i-1][0],s.path[i][1]-s.path[i-1][1]);const n=Math.ceil(len/40),st=len/n;for(let i=0;i<=n;i++){const v=i*st,p=along(s.path,v),a=along(s.path,Math.max(0,v-20)).ang,g=a+rnWrap(along(s.path,Math.min(len,v+20)).ang-a)/2;t.push([p.x,p.y,Math.cos(g),Math.sin(g)])}t.st=st;return t};
function rlOn(s,x,y){const t=s.tab||(s.tab=rlTab(s)),n=t.length-1;let i=t.i===undefined?n>>1:t.i,p,u,k=0;   // (looked up from the last place asked about: the camera asks hundreds of times a frame)
 for(;;){p=t[i];u=(x-p[0])*p[2]+(y-p[1])*p[3];const j=Math.max(0,Math.min(n,i+Math.round(u/t.st)));if(j===i||++k>12)break;i=j}
 t.i=i;const v=Math.max(0,Math.min(n*t.st,i*t.st+u));return[s.end*(s.b0+v-s.S),(y-p[1])*p[2]-(x-p[0])*p[3]]}
const rlSpot=(s,q,o)=>rlAt(s.L,s.S+s.end*q,o);
const rlStopNear=(x,y)=>{for(const s of RL.stops)if(x>s.box[0]&&x<s.box[2]&&y>s.box[1]&&y<s.box[3])return s;return null};
const rlIn=(s,q,o,m=0)=>q>-RL.PL-m&&q<s.Q1+m&&o>s.o0-m&&o<s.o1+m;
const rlRise=(s,q)=>s.old?q<RL.PL+50?RT.H:RT.H*Math.max(0,1-Math.floor((q-RL.PL-50)/50+1)/5):q<RL.PL+RL.GATE?RT.H:RT.H*Math.max(0,1-(q-RL.PL-RL.GATE)/RL.RAMP);   // how high it is there, in metres
function rlHeight(x,y){const s=rlStopNear(x,y);if(!s)return 0;const [q,o]=rlOn(s,x,y);return rlIn(s,q,o,2)?rlRise(s,q):0}
const rlDocked=(s,edge)=>rlNear().find(T=>T.at===s&&T.open&&(!s.loop||(edge<0?1:-1)===(T.d>0?1:-1)));   // the train standing at one side of it with its doors open
const rlDoorAt=(T,x,y)=>{const Q=rlPose(T);for(let i=0;i<Q.length;i++){const [u,w]=rlLoc(Q[i],x,y);for(const d of RT.DOORS)if(Math.abs(u+RT.CL/2-d)<=RT.DW)return[i,u,w,d]}return null};
for(const s of RL.stops)s.bench=[-760,-240,280,800].map(q=>[q,s.loop?0:s.side>0?s.o1-30:s.o0+30]);
for(const s of RL.stops){s.posts={q:[-600,-60,500],o:s.loop?s.mid:s.side>0?s.o1-12:s.o0+12};s.names=[-925,925];s.poles=[...s.posts.q,...s.names.flatMap(q=>[q-120,q+120])]}   // what holds the shelter up, and the boards with the name
// what is solid for you on and round a platform: its edges (but for a train's open doors), its ends, the gates, the benches
function rlFence(s,x,y,r){const [q,o]=rlOn(s,x,y);if(!rlIn(s,q,o,r))return false;
 for(const [e,sg] of [[s.o0,-1],[s.o1,1]])if(Math.abs(o-e)<r){if(s.loop||sg!==s.side){const T=q<RL.PL&&rlDocked(s,sg);if(T&&rlDoorAt(T,x,y))continue}return true}
 if(q<-RL.PL+r||s.old&&q>s.Q1-r)return true;
 if(!s.old&&q>RL.PL+10-r&&q<RL.PL+60+r){const c=Math.min(...[s.o0+8,s.mid,s.o1-8].map(p=>Math.abs(o-p)));if(RW.walking&&RW.out){RW.gate=s;return true}if(c<8+r)return true}
 if(s.poles.some(a=>Math.hypot(q-a,o-s.posts.o)<9+r))return true;
 return s.bench.some(([a,b])=>Math.hypot(Math.max(0,Math.abs(q-a)-80),Math.max(0,Math.abs(o-b)-20))<r-3)}
// what is solid for you inside a coach: its sides (but for the open doors), its ends, the seats
function rlCabin(x,y){const D=RW.ride,T=rlTrains(D.L)[D.j],[u,w]=rlLoc(rlPose(T)[D.i],x,y),a=u+RT.CL/2;
 if(a<R+8||a>RT.CL-R-8)return true;const s=T.at,sd=s&&(s.loop?(T.d>0?1:-1):s.side);
 if(Math.abs(w)>RT.IN)return!(T.open&&Math.sign(w)===sd&&Math.abs(w)<175&&RT.DOORS.some(d=>Math.abs(a-d)<=RT.DW));
 return RT.SEATS.some(([l,h])=>Math.hypot(a-Math.max(l,Math.min(a,h)),Math.max(0,54-Math.abs(w)))<R-5)}
{const f0=worldBlocked;worldBlocked=function(a,b,r=R){const you=r===R&&(RW.walking||RW.load);if(you&&RW.ride)return rlCabin(a,b);if(f0(a,b,r))return true;
  const s=rlStopNear(a,b);if(s){if(you||r===R&&RW.on===s){if(rlFence(s,a,b,r))return true}else if(r<=2||r===R){const [q,o]=rlOn(s,a,b);if(rlIn(s,q,o,r))return true}}   // (to a vehicle it is one big block. Whoever is after you climbs it)
  if(area!=='dharavi')return false;const T=rlInTrain(a,b,r);if(!T||RW.ride&&r>2&&T[0].L===RW.ride.L&&T[0].j===RW.ride.j)return false;return!(you&&s&&T[0].open&&T[0].at===s&&rlIn(s,...rlOn(s,a,b),r+8)&&rlDoorAt(T[0],a,b))}}
{const f0=vehicleBlocks;vehicleBlocks=function(a,b){return RW.ride?false:f0(a,b)}}
{const f0=vehicleTarget;vehicleTarget=function(){return RW.ride||RW.on?null:f0()}}
{const f0=carHits;carHits=function(c){if(!RW.ride&&!RW.on)f0(c)}}
{const f0=resetWalk;resetWalk=function(){RW.ride=RW.on=null;RW.load=true;try{f0()}finally{RW.load=false}rlWhereAmI()}}
// ---------- you, on a platform or in a train ----------
function rlWhereAmI(){if(area!=='dharavi'||driving||RW.ride){RW.on=null;return}const s=rlStopNear(P.x,P.y);let on=null;if(s){const [q,o]=rlOn(s,P.x,P.y);if(rlIn(s,q,o,9)||rlIn(s,q,o,24)&&rlNear().some(T=>T.at===s&&T.open&&rlDoorAt(T,P.x,P.y))){on=s;RW.q=q;RW.out=!s.old&&q>RL.PL+60+R-1.5}}
 if(on&&on!==RW.on&&!RW.out&&rlRunning()&&!thought)think(rlBoard(on).map(b=>`${nice(b.to.name)}: ${b.n.wait?mmss(b.n.wait):'now'}`).join(' · ')+'. The '+nice(on.L.id)+' street line.',3600);RW.on=on}
const rlBoard=s=>rlDirs(s).map(d=>({d,to:rlEnd(s.L,d),n:rlNext(s,d)}));
function rlCarry(){const D=RW.ride;if(!D)return;if(area!=='dharavi'||driving||Math.hypot(P.x-RW.px,P.y-RW.py)>90||!rlRunning()||koAt>performance.now()-2500){RW.ride=null;return}   // somewhere else all of a sudden (knocked out, a cheat, the story)
 const T=rlTrains(D.L)[D.j],q=rlPose(T)[D.i];if(!T.open&&Math.abs(D.w)>RT.IN-3)D.w=Math.sign(D.w)*(RT.IN-3);D.u=Math.max(R+8.5-RT.CL/2,Math.min(RT.CL/2-R-8.5,D.u));
 for(const [l,h] of RT.SEATS){const a=D.u+RT.CL/2,e=R-4.8;if(a>l-e&&a<h+e&&Math.abs(D.w)>54-e){if(a>h)D.u+=Math.max(0,h+e-a);else if(a<l)D.u-=Math.max(0,a-l+e);else if(Math.abs(D.w)<54)D.w=Math.sign(D.w)*(54-e)}}   // (never wedged on the very edge of a seat)
 const p=rlOut(q,D.u,D.w),t=rnWrap(q.ang-RW.ang);camX+=p.x-P.x;camY+=p.y-P.y;P.x=p.x;P.y=p.y;dir+=t;RW.ang=q.ang;if(V3.view)V3.view.yaw+=t;rlTalk(T)}
function rlSettle(s0){   // after you have moved: which side of the doors are you on now?
 if(area!=='dharavi'||driving||paused&&!RW.ride){if(driving||area!=='dharavi')RW.ride=RW.on=null;return}
 if(RW.ride){const D=RW.ride,T=rlTrains(D.L)[D.j],[u,w]=rlLoc(rlPose(T)[D.i],P.x,P.y);D.u=u;D.w=w;RW.px=P.x;RW.py=P.y;
  if(Math.abs(w)>RT.HW+7&&T.at){RW.ride=null;RW.said='';RW.step=performance.now();rlWhereAmI();savePos(1);think(rlDot(T.at.name),2000)}return}
 rlWhereAmI();if(RW.step){const s=RW.on,[q,o]=s?rlOn(s,P.x,P.y):[0,0],e=s?o<s.mid?s.o0:s.o1:0,d=Math.abs(o-e);if(!s||d>R||performance.now()-RW.step>800)RW.step=0;else{const p=rlSpot(s,q,e+Math.sign(s.mid-e)*Math.min(R+1,d+5));P.x=p.x;P.y=p.y}}   // (the last step off, clear of the edge)
 const s=RW.on||s0;if(!s||RW.q>RL.PL)return;
 for(const T of rlNear()){if(T.at!==s)continue;const Q=rlPose(T);for(let i=0;i<Q.length;i++){const [u,w]=rlLoc(Q[i],P.x,P.y);if(Math.abs(u)>RT.CL/2||Math.abs(w)>RT.HW+R)continue;
   if(!T.open){const o=rlOn(s,P.x,P.y),e=o[1]<s.mid?s.o0:s.o1,p=rlSpot(s,o[0],e+Math.sign(s.mid-e)*(R+3));P.x=p.x;P.y=p.y}   // the doors shut on you: back on the platform
   else if(Math.abs(w)<RT.HW-1){RW.ride={L:T.L,j:T.j,i,u,w};RW.on=null;RW.ang=Q[i].ang;RW.px=P.x;RW.py=P.y;RW.said='';savePos(1);rlTalk(T)}return}}}
function rlTalk(T){const key=(T.at?'a':'n')+(T.at||T.nx).key;if(RW.said===key)return;if(!T.at&&T.eta>9)return;RW.said=key;   // the announcements
 think(T.at?T.at===rlEnd(T.L,-T.d)?`${rlDot(T.at.name)} Last stop: this train goes back to ${rlDot(T.to.name)}`:`${rlDot(T.at.name)} This train goes to ${rlDot(T.to.name)}`:`Agla station ${rlDot(T.nx.name)} Next stop: ${rlDot(T.nx.name)}`,3400)}
{const f0=walk;walk=function(){rlCarry();const s0=RW.on;RW.gate=null;RW.walking=true;try{f0()}finally{RW.walking=false}rlSettle(s0);if(!paused)rlHits();
  if(RW.on&&V3.on||RW.ride&&V3.on)rlView3();
  if(RW.gate&&!paused&&!doorFade&&!driving){const s=RW.gate;RW.gate=null;if(!rlRunning()){if(!thought)think('The gate is chained up. "STREET LINE: NO SERVICE." No trains for me yet.',3200)}else openFare(s.gate)}}}
function rlView3(){}   // how high you stand, for the 3D view (js/3d/streetrail3.js)
{const f0=doorCheck;doorCheck=function(){if(area!=='dharavi'||!RW.ride&&!RW.on)return f0();
  if(RW.ride){const D=RW.ride,T=rlTrains(D.L)[D.j],[u,w]=rlLoc(rlPose(T)[D.i],P.x,P.y);if(!thought&&Math.abs(w)>RT.IN-6&&RT.DOORS.some(d=>Math.abs(u+RT.CL/2-d)<50)&&!T.open)think("Not while it's moving.",1800);return}
  const s=RW.on;if(s.old&&rlOn(s,P.x,P.y)[0]>RL.PL+205){goThrough('station');doorFade.place={key:s.old,x:STATIONS[s.old].up.x+STATIONS[s.old].up.w/2,y:STATIONS[s.old].wallY+205,dir:Math.PI/2}}}}   // down the stairs, into the booking hall
function rlUpstairs(s){const t=s.up.stop,p=rlSpot(t,RL.PL+95,t.mid);goThrough('dharavi');doorFade.out={x:p.x,y:p.y,dir:p.ang+(t.end>0?Math.PI:0)}}   // up the stairs, out of the booking hall (js/stations.js)
function rlSavePos(){if(!RW.ride)return null;const T=rlTrains(RW.ride.L)[RW.ride.j],p=rlSpot(T.at||T.nx,-500,(T.at||T.nx).mid);return{x:Math.round(p.x),y:Math.round(p.y)}}   // saved on a train: you wake up at its next stop
const rlRiding=()=>!!RW.ride;
{const f0=placeName;placeName=function(){if(area==='dharavi'&&RW.ride){const T=rlTrains(RW.ride.L)[RW.ride.j];return RW.ride.L.id+' STREET LINE · '+(T.at?'AT ':'NEXT: ')+(T.at||T.nx).name}if(area==='dharavi'&&RW.on)return RW.on.name+' · STREET LINE STOP';return f0()}}
// ---------- what a train does to whatever is in its way ----------
let rlTurn=0;
function rlHits(){if(area!=='dharavi')return;const now=performance.now(),D=driving;for(const T of rlNear()){if(T.v<25)continue;
  if(!RW.ride&&!D&&!RW.on){const h=rlInTrain(P.x,P.y,R-4,[T]);if(h){const [,i,u,w]=h,q=rlPose(T)[i],a=q.ang+(T.d>0?0:Math.PI);let to=null;
    for(const [k,f] of [[Math.sign(w)||1,60],[-(Math.sign(w)||1),60]]){const p=rlOut(q,u+T.d*f,k*(RT.HW+R+14));if(!worldBlocked(p.x,p.y)){to=p;break}}
    if(!to){const p=rlTrk(T.L,Math.max(0,Math.min(T.L.len,T.S+T.d*(RL.trainL/2+R+60))),T.d>0?-1:1);to=p}
    P.x=to.x;P.y=to.y;if(now-RW.hitAt>900){RW.hitAt=now;hurtPlayer(T.v>600?70:T.v>200?40:12);shake=Math.max(shake,20);rlSay(['That was a TRAIN. On the ROAD.','Arre! The track is not a footpath.','Ow. It cannot swerve, genius.'],2600)}}}
  if(D&&rlShove(D,T)&&now-RW.carAt>700){RW.carAt=now;hurtVehicle(D,Math.min(75,T.v/16));hurtPlayer(Math.min(20,T.v/70));shake=Math.max(shake,24);SHOTS.push({x0:D.x,y0:D.y,at:now,kind:'pow'});rumble(400,1,.7);boomSound(2200);rlSay(['The train won. Trains always win.','Stay OFF the tracks!'],2400)}}
 for(const p of MOB){if(p.zone!==zoneKey()||!p.pos)continue;const list=rlNear().filter(T=>T.v>25),h=list.length&&rlInTrain(p.pos.x,p.pos.y,4,list);if(!h)continue;   // anyone chasing you, or running away, across the track: thrown aside. Nobody blames you for it
  const [T,i,u,w]=h,q=rlPose(T)[i],k=Math.sign(w)||1;for(const z of [k,-k]){const t=rlOut(q,u+T.d*40,z*(RT.HW+R+16));if(z===k||!worldBlocked(t.x,t.y)){p.pos.x=t.x;p.pos.y=t.y;if(!worldBlocked(t.x,t.y))break}}
  if(T.v>150&&p.mode!=='down'&&!p.ally&&(p.wunit||p.cop||p.a)){p.mode='down';p.dead=false;p.fellAt=now;p.upAt=now+15000;p.pos.ang=q.ang+k;SHOTS.push({x0:p.pos.x,y0:p.pos.y,at:now,kind:'pow'})}}
 if(++rlTurn%5)return;for(const T of rlNear()){if(T.v<150)continue;const p=rlTrk(T.L,Math.max(0,Math.min(T.L.len,T.S+T.d*900)),T.d>0?-1:1);if(Math.hypot(p.x-P.x,p.y-P.y)>3600)continue;   // a vehicle left standing on the rails
  for(const c of [...carsBy(p.x,p.y),...PARKED.filter(here)]){if(c===D)continue;const v=vPos(c);if(Math.hypot(v.x-p.x,v.y-p.y)>1500||!carSolid(c)||!outline(v.x,v.y,v.ang,c).some(([a,b])=>rlInTrain(a,b,0,[T])))continue;
   if(!c.free){takeFromTraffic(c);c.empty=1;PARKED.push(c)}rlShove(c,T);if(!c.wrecked){hurtVehicle(c,400*armorOf(c));SHOTS.push({x0:c.x,y0:c.y,at:now,kind:'pow'});boomSound(Math.hypot(c.x-P.x,c.y-P.y)+900)}}}}
const rlDot=n=>nice(n)+(/\.$/.test(n)?'':'.');   // a name at the end of a sentence (C.S.T. brings its own full stop)
const rlSay=(a,ms)=>think(a[Math.floor(Math.random()*a.length)],ms);
function rlShove(c,T){if(!outline(c.x,c.y,c.ang,c).some(([a,b])=>rlInTrain(a,b,0,[T])))return false;let q=null,bd=1e9;for(const k of rlPose(T)){const d=Math.hypot(k.x-c.x,k.y-c.y);if(d<bd){bd=d;q=k}}   // thrown aside
 const [u,w]=rlLoc(q,c.x,c.y),g=c.ang-q.ang,e=Math.abs(Math.sin(g))*c.l/2+Math.abs(Math.cos(g))*c.w/2+RT.HW+14,sg=Math.sign(w)||1;c.v0=0;
 for(const k of [sg,-sg])for(const f of [90,250,-150]){const p=rlOut(q,u+T.d*f,k*e);if(!wallAt(p.x,p.y,c.ang,c)){c.x=p.x;c.y=p.y;c.ang+=k*T.d*.3;if(wallAt(c.x,c.y,c.ang,c))c.ang-=k*T.d*.3;if(c===driving){P.x=c.x;P.y=c.y}return true}}
 const p=rlTrk(T.L,Math.max(0,Math.min(T.L.len,T.S+T.d*(RL.trainL/2+c.l/2+60))),T.d>0?-1:1);c.x=p.x;c.y=p.y;if(c===driving){P.x=c.x;P.y=c.y}return true}   // nowhere to go but along with it
// ---------- the level crossings: a barrier across every side road, two red lamps, a bell; the train blows its horn ----------
const RLB=[];   // {x,y: the post, ang: which way the arm reaches, len, X, lift: 1 up .. 0 down}
for(const X of RL.X){if(X.node){const n=X.node;for(const m of n.arms){const c=rnOnArm(n,m,m.r+36,0);if(rnProj(X.L.pts,c[0],c[1]).d<90)continue;const p=rnOnArm(n,m,m.r-6,m.road.cw/2+26);RLB.push({x:p[0],y:p[1],ang:p[2]-Math.PI/2,len:m.road.cw/2+4,X,lift:1,at:0})}}
 else for(const q of X.roads)for(const d of [1,-1]){const o=q.lane,pts=railOffset2(q,o*d),n=lenOf(pts);let hit=-1;for(let i=0;i<=n;i+=30){const s=d>0?i:n-i,p=along(pts,s),k=rnProj(X.L.pts,p.x,p.y);if(k.d<225&&k.s>X.S0-60&&k.s<X.S1+60){hit=s;break}}
   if(hit<0)continue;const s=Math.max(0,Math.min(n,hit-d*70)),k=rnProj(q.pts,along(pts,s).x,along(pts,s).y),g=along(q.pts,k.s).ang,w=q.cw/2+26,sx=Math.sin(g)*d,sy=-Math.cos(g)*d;if(d>0?k.s<60:k.s>q.len-60)continue;   // (keep left)
   RLB.push({x:k.x+sx*w,y:k.y+sy*w,ang:Math.atan2(-sy,-sx),len:q.cw/2+4-(q.median||0)/2,X,lift:1,at:0})}}
function railOffset2(q,o){return q.pts.map((p,i)=>{const a=q.pts[Math.max(0,i-1)],b=q.pts[Math.min(q.pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]+(b[1]-a[1])/l*o,p[1]-(b[0]-a[0])/l*o]})}   // a line beside a road, o to its left
const rlSound={bell:-1e9,horn:new Map(),hum:null};
function rlTone(fs,ms,v,type='triangle'){try{if(typeof audio==='undefined'||!audio||audio.state!=='running'||muted||v<.004)return;const n=audio.currentTime,g=audio.createGain(),f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.012);g.gain.setValueAtTime(v,n+ms/1000*.6);g.gain.exponentialRampToValueAtTime(.0008,n+ms/1000);f.connect(g);g.connect(gain);for(const h of fs){const o=audio.createOscillator();o.type=type;o.frequency.value=h;o.connect(f);o.start(n);o.stop(n+ms/1000+.02)}}catch(e){}}
function rlTick(){const now=performance.now(),dt=Math.min(.1,(now-(rlTick.at||now))/1000);rlTick.at=now;if(area!=='dharavi'||paused)return;let bell=1e9;
 for(const b of RLB){const d=Math.hypot(b.x-P.x,b.y-P.y);if(d>9000)continue;const shut=railShut(b.X);b.lift=Math.max(0,Math.min(1,b.lift+(shut?-dt/1.5:dt/1.2)));if(shut&&d<bell)bell=d;if(shut&&b.lift<.3&&driving&&!b.brokenAt&&Math.abs(driving.v0||0)>140&&!driving.wrecked){const c=driving,[u,w]=[(c.x-b.x)*Math.cos(b.ang)+(c.y-b.y)*Math.sin(b.ang),-(c.x-b.x)*Math.sin(b.ang)+(c.y-b.y)*Math.cos(b.ang)];if(u>0&&u<b.len&&Math.abs(w)<c.l/2){b.brokenAt=now;hurtVehicle(c,4);SHOTS.push({x0:c.x,y0:c.y,at:now,kind:'pow'});rlTone([210,95],160,.2,'square')}}
  if(b.brokenAt&&now-b.brokenAt>45000&&d>4000)b.brokenAt=0}   // smashed through: they put up a new one
 if(bell<3000&&now-rlSound.bell>430){rlSound.bell=now;rlTone([1180,1770],300,.10*(1-bell/3000))}
 let hum=0;for(const T of rlNear()){const p=along(T.L.pts,T.S),d=Math.hypot(p.x-P.x,p.y-P.y),v=T.v/RT.V;hum=Math.max(hum,(RW.ride&&RW.ride.L===T.L&&RW.ride.j===T.j?.5:Math.max(0,1-d/2800))*v);
  if(T.v>300){const X=RL.X.find(X=>X.L===T.L&&(T.d>0?X.S0-T.S-1100:T.S-1100-X.S1)>0&&(T.d>0?X.S0-T.S-1100:T.S-1100-X.S1)<1900),id=T.L.id+T.j;if(X&&rlSound.horn.get(id)!==X){rlSound.horn.set(id,X);if(d<5200)rlTone([311,370,466],900,.13*Math.max(.12,1-d/5200),'sawtooth')}}}
 rlHum(hum)}
function rlHum(v){try{if(typeof audio==='undefined'||!audio||audio.state!=='running')return;let h=rlSound.hum;if(!h){if(v<.02)return;const sr=audio.sampleRate,b=audio.createBuffer(1,sr*2,sr),c=b.getChannelData(0);let l=0;for(let i=0;i<c.length;i++){const t=i/sr%.5;l=l*.96+(Math.random()*2-1)*.04;c[i]=l*3.2+((t<.02?1-t/.02:0)+(t>.13&&t<.15?1-(t-.13)/.02:0))*(Math.random()-.5)*.55}const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=700;g.gain.value=0;s.connect(f);f.connect(g);g.connect(gain);s.start();h=rlSound.hum={s,f,g}}   // the wheels, and the joints in the rails
  const n=audio.currentTime;h.g.gain.setTargetAtTime(v*.32,n,.12);h.s.playbackRate.setTargetAtTime(.45+v*.75,n,.2)}catch(e){}}
{const f0=moveCars;moveCars=function(dt){f0(dt);rlTick()}}
{const f0=pauseGame;pauseGame=function(...a){rlHum(0);return f0(...a)}}
{const f0=enterArea;enterArea=function(to){f0(to);if(to!=='dharavi'){RW.ride=RW.on=null;rlHum(0)}else rlWhereAmI()}}
// ---------- on the screen while you ride ----------
function rlHud(){const D=RW.ride;if(!D||area!=='dharavi')return;const L=D.L,T=rlTrains(L)[D.j],N=L.stops.length,cx=634,y0=H-128,w=Math.min(690,W-360),l0=cx-w/2;rect(l0,y0,w,92,'rgba(0,0,0,.74)');rect(l0,y0,w,5,L.col);
 label(T.at?'THIS STOP':'NEXT STOP',l0+18,y0+34,15,'#e8dcc0','left');label((T.at||T.nx).name,l0+120,y0+36,28,'#fff4d6','left');
 label(T.at?`doors open · leaves in ${mmss(T.left)}`:`in ${mmss(T.eta)} · to ${nice(T.to.name)}`,l0+w-18,y0+34,16,T.at?'#7ff0ad':'#f1d58a','right');
 const sx=l0+66,ex=l0+w-66,ly=y0+60,at=S=>{const s=L.stops;let i=0;while(i<N-2&&S>s[i+1].S)i++;return i+Math.max(0,Math.min(1,(S-s[i].S)/(s[i+1].S-s[i].S)))};line([[sx,ly],[ex,ly]],L.col,5);L.stops.forEach((s,i)=>{const px=sx+(ex-sx)*i/(N-1);disc(px,ly,8,'#fff4d6');disc(px,ly,5,L.col);label(nice(s.name),px,ly+24,13,'#e8dcc0')});disc(sx+(ex-sx)*at(T.S)/(N-1),ly,11,'#ffe14d')}
{const f0=vehicleHud;vehicleHud=function(){rlHud();f0()}}
// ---------- on the maps ----------
{const f0=paintMap;paintMap=function(g,rx,ry,rw,rh,k){f0(g,rx,ry,rw,rh,k);const g0=G;G=g;G.save();G.setTransform(k,0,0,k,-rx*k,-ry*k);for(const L of RL.lines){gl(L.pts,'rgba(20,16,12,.65)',300,'round');gl(L.pts,L.col,190,'round')}for(const s of RL.stops){const p=along(s.L.pts,s.S);gd(p.x,p.y,330,'#1a1612');gd(p.x,p.y,250,'#fff4d6')}G.restore();G=g0}}
BLIP_COL.tram='#6a3fa8';
{const f0=blip;blip=function(px,py,r,kind){f0(px,py,r,kind);if(kind!=='tram')return;x.save();x.translate(px,py);const s=r/11;x.scale(s,s);x.fillStyle='#fff';x.beginPath();x.roundRect(-5,-5.5,10,10,2.5);x.fill();x.fillRect(-6.5,6,13,1.6);x.strokeStyle='#fff';x.lineWidth=1.4;x.beginPath();x.moveTo(-2.5,-8);x.lineTo(2.5,-8);x.moveTo(0,-8);x.lineTo(0,-5);x.stroke();x.fillStyle=BLIP_COL.tram;x.fillRect(-3.4,-3.8,6.8,4);x.beginPath();x.arc(-2.4,2.6,1.1,0,7);x.arc(2.4,2.6,1.1,0,7);x.fill();x.restore()}}   // a train head on, its rails flat on the road
if(typeof MAIN!=='undefined'&&MAIN)for(const s of RL.stops){const p=rlAt(s.L,s.S,s.mid);MAIN.blips.push([{x:p.x,y:p.y},'tram',s.name+' · STREET LINE',1])}
// ---------- drawing, from above ----------
const rlSee=(p,m)=>p.x>camX-m&&p.x<camX+W+m&&p.y>camY-m&&p.y<camY+H+m;
function rlCoach(T,i,q,mine){const col=T.L.col,CL=RT.CL,h=CL/2,t=nowS();G.save();G.translate(q.x,q.y);G.rotate(q.ang);
 if(!mine){gr(-h+14,-122,CL,280,'rgba(0,0,0,.28)');G.fillStyle='#d9d6cc';G.beginPath();G.roundRect(-h-(i?0:40),-140,CL+(i&&i<RT.N-1?0:40),280,[i?10:70,i===RT.N-1?70:10,i===RT.N-1?70:10,i?10:70]);G.fill();gr(-h,-124,CL,22,col);gr(-h,102,CL,22,col);gr(-h+30,-70,CL-60,140,'#c4c0b4');for(let v=-h+80;v<h-60;v+=120)gr(v,-28,60,56,'#9a978e');
  for(const d of RT.DOORS)for(const s of [-140,124])gr(d-h-50,s,100,16,T.at?'#2a2622':'#8a877e');const front=T.d>0?i===RT.N-1:!i;if(front){const e=T.d*(h+34);for(const s of [-86,86]){gd(e,s,12,'#fff6d8');gd(e,s,60,'rgba(255,240,190,.18)')}G.save();G.translate(T.d*(h-34),0);G.rotate(T.d*Math.PI/2);gt(T.to.name,0,10,28,'#1d1b18','center',230);G.restore()}}
 else{gr(-h,-140,CL,280,'#c9ccc6');gr(-h+8,-132,CL-16,264,'#7c8286');for(let v=-h+20;v<h-10;v+=24)gr(v,-132,3,264,'rgba(0,0,0,.08)');gr(-h,-140,CL,8,col);gr(-h,132,CL,8,col);
  for(const [a,b] of [[7,49],[194,278],[422,506],[651,693]])for(const s of [-132,52]){gr(a-h,s,b-a,80,'#4f6a8a');gr((a+b)/2-h-3,s,6,80,'#2f4660')}
  for(const d of RT.DOORS)for(const s of [-140,128])gr(d-h-50,s,100,12,T.at?'#2a2622':'#e8b818')}
 G.restore();if(i<RT.N-1){const p=rlPose(T)[i+1],A=[[h,-126],[h,126]].map(([u,w])=>rlOut(q,u,w)),B=[[-h,-126],[-h,126]].map(([u,w])=>rlOut(p,u,w));for(let k=0;k<6;k++){const m=(a,b,f)=>[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f];gp([m(A[0],B[0],k/6),m(A[0],B[0],(k+1)/6),m(A[1],B[1],(k+1)/6),m(A[1],B[1],k/6)],k%2?'#4a4846':'#2f2d2b')}}   // the bellows between two coaches
 if(mine)for(const p of rlFolk(T,i)){const a=rlOut(q,p.u,p.w);person(a.x,a.y,q.ang+p.a,p,t,false)}}
// who else is in a coach: the same people for as long as it runs, some of them different after every stop
const rlCrowds=new Map();
function rlFolk(T,i){const n=Math.floor(trainT/T.L.PH),k=T.L.id+T.j+'_'+i;let c=rlCrowds.get(k);if(c&&c.n===n)return c.list;let g=k.length*31.7+T.j*7.1+i*3.3+T.L.len+n*.0;const r=()=>rnd(g+=1.37),list=[];
 for(const [a,sg] of [[49,1],[194,-1],[278,1],[422,-1],[506,1],[651,-1]])for(const w of [-104,-72,72,104]){const on=r(),v=Math.floor(n+r()*9);if(rnd(on*99+Math.floor(v/3))<.62)list.push({u:a-RT.CL/2-sg*18,w,a:sg>0?0:Math.PI,sit:1,shirt:SHIRTS[Math.floor(rnd(on*31+Math.floor(v/3))*SHIRTS.length)],hair:r()<.15?'#8a8580':'#17110d',saree:r()<.25,seed:g,v:0,ph:0});else r(),r()}
 for(const d of RT.DOORS)for(const w of [-1,1]){const v=rnd(g+=1.1)<.5;if(v)list.push({u:d-RT.CL/2+(r()<.5?-1:1)*(34+r()*12),w:w*(88+r()*14),a:w*Math.PI/2+(r()-.5)*.8,shirt:SHIRTS[Math.floor(r()*SHIRTS.length)],hair:'#17110d',saree:r()<.12,seed:g,v:0,ph:0,hang:1})}
 rlCrowds.set(k,{n,list});return list}
function rlDraw(){if(area!=='dharavi')return;   // under you: the coach you are in, the trains, the gates
 for(const s of RL.stops){if(!rlSee(rlAt(s.L,s.S),2200))continue;if(s.old)continue;for(const o of [s.o0+8,s.mid,s.o1-8]){const p=rlSpot(s,RL.PL+35,o);G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(-25,-8,50,16,'#2f343a');gr(-25,-8,50,4,'#9aa0a8');gd(18*s.end,0,5,rlRunning()?'#30d050':'#ff4030');G.restore()}}
 for(const s of RL.stops)if(rlSee(rlAt(s.L,s.S),1400))for(const [q,o] of s.bench){const p=rlSpot(s,q,o);G.save();G.translate(p.x,p.y);G.rotate(p.ang);gr(-80,-20,160,40,'#7a5a3a');for(let k=-80;k<80;k+=32)gr(k,-20,5,40,'#5a3a22');G.restore()}
 for(const T of rlNear())rlPose(T).forEach((q,i)=>{if(rlSee(q,460))rlCoach(T,i,q,!!RW.ride&&RW.ride.L===T.L&&RW.ride.j===T.j&&RW.ride.i===i)})}
function rlOver(){if(area!=='dharavi')return;const now=performance.now();   // over your head: the shelters, the boards, the barriers
 for(const s of RL.stops){if(!rlSee(rlAt(s.L,s.S),1700))continue;const under=RW.on===s,c=s.L.col;G.save();G.globalAlpha=under?.22:.94;for(let q=-800;q<800;q+=100){const a=rlSpot(s,q,s.mid),b=rlSpot(s,q+100,s.mid),g=Math.atan2(b.y-a.y,b.x-a.x);G.save();G.translate((a.x+b.x)/2,(a.y+b.y)/2);G.rotate(g);gr(-51,-88,102,176,q%200?'#b9c2c4':'#aab4b7');gr(-51,-88,102,9,c);gr(-51,79,102,9,c);G.restore()}G.restore();
  for(const q of s.names){const p=rlSpot(s,q,s.mid);G.save();G.translate(p.x,p.y);G.globalAlpha=under&&Math.hypot(P.x-p.x,P.y-p.y)<150?.35:1;gr(-150,-34,300,68,'#f4c81a');G.strokeStyle='#14130f';G.lineWidth=5;G.strokeRect(-150,-34,300,68);gt(s.name,0,13,34,'#14130f','center',280);G.restore()}
  const p=rlSpot(s,0,s.mid),L=rlRunning()?rlBoard(s).map(b=>nice(b.to.name).toUpperCase()+'  '+(b.n.wait?mmss(b.n.wait):'BOARD NOW')):['NO SERVICE'];G.save();G.translate(p.x,p.y-20);G.globalAlpha=under&&Math.hypot(P.x-p.x,P.y-p.y)<230?.3:1;gr(-220,-20-L.length*22,440,16+L.length*44,'#0d0c0a');L.forEach((t2,i)=>gt(t2,0,i*44-L.length*22+18,30,'#ffb428','center',420));G.restore()}
 for(const b of RLB){if(!rlSee(b,500))continue;const on=railShut(b.X),f=Math.floor(now/420)%2;G.save();G.translate(b.x,b.y);G.rotate(b.ang);gr(-30,-20,46,52,'rgba(0,0,0,.25)');
  const len=b.brokenAt?70:Math.max(46,b.len*(1-b.lift*.86)),n=Math.max(1,Math.round(b.len/70));if(!b.brokenAt&&b.lift<.6)gr(10,14,len,10,'rgba(0,0,0,.22)');for(let i=0;i<n;i++)gr(len*i/n,-7,len/n+.5,14,i%2?'#f4f0e4':'#c8302a');gr(-34,-22,40,44,'#3a3e44');gr(-34,-22,40,10,'#e8c020');
  for(const k of [0,1]){const lit=on&&f===k;gd(-14,k?-34:34,13,lit?'#ff3020':'#4a1512');if(lit)gd(-14,k?-34:34,46,'rgba(255,60,40,.28)')}G.restore()}}
