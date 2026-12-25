// The street railway, part 1: where it runs. Three lines of track laid straight into the middle of the big roads: no
// viaduct, no tunnel, no bridge. This file widens those roads, plans the tracks, the stops, the passing loops and the
// level crossings, paints the lot into the ground and makes the traffic wait at a crossing. js/roads.js calls railPrep()
// before it joins the roads up and railPlan() before the first car is put on them; the trains are in js/streetrail.js.
// Everything along a line is measured in S (how far along it) and o (how far to the right of its middle, going up S).
const RL={A:150,PL:1050,GATE:70,RAMP:350,STAIR:330,TRACK:250,SIDE:105,GAUGE:77,HALF:140,lines:[],X:[],stops:[]};   // half the track's strip, half a platform, the gate, the ramp, the stairs, how far apart the tracks are in a loop, how far one moves over for a platform, half the gauge, half a coach
const RL_WIDE=['LINK ROAD','EASTERN EXPRESS HIGHWAY','90 FEET ROAD','FILM CITY ROAD','MARINE DRIVE'],RL_TOWN=['APPA AVENUE','TULSI PIPE ROAD','GOVANDI STATION ROAD'];
// via: the roads it follows, in order. stops: [key, name, a point on the line, kind, which side the platform is on, which end you come in at, the station it shares]
const RL_PLAN=[
 {id:'LINK',col:'#8e5bd8',from:[-13080,-47188],to:[24480,2380],via:['APPA AVENUE','FILM CITY ROAD','LINK ROAD','90 FEET ROAD'],
  stops:[['rlAppa','APPA HEIGHTS',[-11380,-47188],'side',1,1,'mlAppa'],['rlOshi','OSHIWARA',[-6350,-30700],'loop',0,1],['rlTalao','BANDRA TALAO',[-2150,-3040],'loop',0,-1],['rlTjn','T JUNCTION',[14800,160],'side',1,-1],['rlSion','SION',[22780,1880],'side',1,-1]]},
 {id:'HIGHWAY',col:'#e0559b',from:[25850,-30330],to:[29200,13640],via:['EASTERN EXPRESS HIGHWAY',{x:[25850,-450],y:[29200,3950],k:2300},'GOVANDI STATION ROAD'],
  stops:[['rlVik','VIKHROLI',[25850,-28590],'side',-1,1],['rlBehram','BEHRAMPADA',[25850,-4270],'loop',0,1,'mlBehram'],['rlDeonar','DEONAR',[29200,6770],'side',1,1],['rlGov','GOVANDI',[29200,12100],'side',1,-1,'govandi']]},
 {id:'SEAFACE',col:'#c07a34',from:[9500,23720],to:[24330,51850],via:['TULSI PIPE ROAD','MARINE DRIVE'],
  stops:[['rlPrabha','PRABHADEVI',[9500,25250],'side',-1,1],['rlMarine','MARINE LINES',[12440,37670],'loop',0,1,'slMarine'],['rlChow','CHOWPATTY',[16750,48060],'side',1,-1],['rlCST','C.S.T.',[22560,51498],'side',-1,-1,'slCST']]}];
const rlSm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// ---------- wider roads ----------
function railPrep(){
 for(const rd of [...MROADS,...(SOUTH?SROADS:[])])if(!rd.kind&&!rd.link&&RL_WIDE.includes(rd.name)){rd.w=1000;rd.rail=1}
 for(const q of [...MAIN.towns.flatMap(T=>T.roads),...GOV.roads])if(RL_TOWN.includes(q.name)){q.median=RL.A*2;q.rail=1;if(q.kerb<140)q.kerb=75}}
// ---------- the plan ----------
function railPlan(R){const road=n=>R.find(q=>q.rail&&q.name===n);
 for(const q of R)if(q.rail)q.rail={h:q.cw/2,f:q.w/2,ln:q.lane,spans:[],cuts:[]};
 for(const D of RL_PLAN){const C=[],L={id:D.id,col:D.col,pts:C,spans:[],bends:[],stops:[],runs:[]};let len=0;
  const put=p=>{const l=C[C.length-1];if(l){const d=Math.hypot(p[0]-l[0],p[1]-l[1]);if(d<1)return;const m=C[C.length-2];if(m&&d<60&&(p[0]-l[0])*(l[0]-m[0])+(p[1]-l[1])*(l[1]-m[1])<0)return;len+=d}C.push(p)};   // (never a step back)
  const follow=(q,s0,s1)=>{const d=s0<s1?1:-1;{const P=q.pts;let u=0;for(let i=1;i<P.length-1;i++){u+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const t=Math.abs(rnWrap(Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0])-Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0]))),T=850;
     if(t>.2&&u>Math.min(s0,s1)+T&&u<Math.max(s0,s1)-T){follow(q,s0,u-d*T);const was=len,e=along(P,u-d*T),f=along(P,u+d*T),r=d<0?Math.PI:0;rnBez([e.x,e.y],e.ang+r,[f.x,f.y],f.ang+r,4/3*Math.tan(t/4)*T/Math.tan(t/2)).forEach(put);L.bends.push([was,len]);follow(q,u+d*T,s1);return}}}   // a road may have a corner in the middle of a junction: a train cannot
   const pts=s0<s1?rnSub(q.pts,s0,s1):rnSub(q.pts,s1,s0).reverse(),S0=len;pts.forEach(put);L.spans.push({q,S0:C.length>pts.length?S0:0,S1:len,s0,dir:s0<s1?1:-1});q.rail.cuts.push([Math.min(s0,s1),Math.max(s0,s1)])};
  const V=D.via,Q=V.map(v=>typeof v==='string'?road(v):null);if(V.some((v,i)=>typeof v==='string'&&!Q[i]))continue;
  let at=rnProj(Q[0].pts,...D.from).s;   // where we are on the road we are following
  for(let i=0;i<V.length;i++){const q=Q[i];if(!q){const c=V[i],a=rnProj(Q[i-1].pts,...c.x),b=rnProj(Q[i+1].pts,...c.y),n=Q[i-1].pts,g0=along(n,a.s).ang+(L.spans[L.spans.length-1].dir<0?Math.PI:0),g1=along(Q[i+1].pts,b.s+1).ang,cv=rnBez([a.x,a.y],g0,[b.x,b.y],g1,c.k);cv.forEach(put);at=b.s;
     for(const o of [Q[i-1],Q[i+1]]){const ss=cv.map(p=>rnProj(o.pts,...p)).filter(p=>p.d<350).map(p=>p.s);o.rail.cuts.push([Math.min(...ss),Math.max(...ss)])}continue}
   const nx=V[i+1];if(!nx){follow(q,at,rnProj(q.pts,...D.to).s);continue}
   if(typeof nx!=='string'){follow(q,at,rnProj(q.pts,...nx.x).s);continue}
   const o=Q[i+1],N=NET.nodes.filter(n=>n.arms.some(a=>a.road===q)&&n.arms.some(a=>a.road===o)).sort((a,b)=>rnProj(o.pts,a.x,a.y).d-rnProj(o.pts,b.x,b.y).d)[0];
   const sN=rnProj(q.pts,N.x,N.y).s,oN=rnProj(o.pts,N.x,N.y).s,last=Q[i+2]||null,goal=V[i+2]&&typeof V[i+2]!=='string'?rnProj(o.pts,...V[i+2].x).s:last?(M=>rnProj(o.pts,M.x,M.y).s)(NET.nodes.find(n=>n.arms.some(a=>a.road===last)&&n.arms.some(a=>a.road===o))):rnProj(o.pts,...D.to).s;
   const d0=sN>at?1:-1,d1=goal>oN?1:-1,soft=N.elb&&Math.abs(rnWrap(N.arms[1].ang-N.arms[0].ang-Math.PI))<.3,T=soft?N.elb.T+420:N.elb?N.elb.T:N.arms.length>2?960:0;   // round the corner: with the road where the road bends, across the junction where it does not
   follow(q,at,sN-d0*T);const e=along(q.pts,sN-d0*T),f=along(o.pts,oN+d1*T);
   const was=len;if(T){if(N.elb&&!soft){const c=N.elb.c,l=C[C.length-1];(Math.hypot(c[0][0]-l[0],c[0][1]-l[1])<Math.hypot(c[c.length-1][0]-l[0],c[c.length-1][1]-l[1])?c:c.slice().reverse()).forEach(put)}
    else{const g0=e.ang+(d0<0?Math.PI:0),g1=f.ang+(d1<0?Math.PI:0),t=Math.abs(rnWrap(g1-g0));rnBez([e.x,e.y],g0,[f.x,f.y],g1,soft?T*.7:4/3*Math.tan(t/4)*T/Math.tan(t/2)).forEach(put)}L.bends.push([was,len])}
   at=oN+d1*T}
  L.len=len;C._c=null;
  // the stops: along the line from the ends of the platform to where the road is as it was
  for(const [key,name,p,kind,side,end,old] of D.stops){const q=rnProj(C,...p),sp=L.spans.find(s=>q.s>=s.S0&&q.s<=s.S1)||L.spans[0],town=!!sp.q.q&&sp.q.w>1000,loop=kind==='loop',x=(old?RL.STAIR:RL.GATE+RL.RAMP+20)+40;
   const s={key,name,L,S:q.s,loop,side,end,old:old||null,q:sp.q,a:loop?400:255,t:loop?940:town?430:640,f0:q.s-RL.PL-(end<0?x:40),f1:q.s+RL.PL+(end>0?x:40)};
   s.h=s.a+(town?275:sp.q.style==='lux'?235:255);s.f=Math.max(sp.q.w/2,s.h+(sp.q.style==='lux'?26:40));s.i=L.stops.length;s.o0=loop?-RL.TRACK+RL.HALF+5:side>0?40:-250;s.o1=loop?RL.TRACK-RL.HALF-5:side>0?250:-40;s.zS=q.s+end*(RL.PL+RL.GATE+RL.RAMP+120);L.stops.push(s);RL.stops.push(s)}
  RL.lines.push(L)}
 for(const L of RL.lines)for(const sp of L.spans)sp.q.rail.spans.push({...sp,L});
 railRuns();railGround();railMove();
 // the people waiting: up and down the platform, clear of the benches
 RL.stops.forEach((s,i)=>{for(let k=0;k<7;k++){const r=j=>rnd(i*7.7+k*3.1+j),q=-880+k*270+r(1)*60,l=120+r(2)*150,m=(s.o0+s.o1)/2,o=s.loop?m+(k%2?56:-56):m+s.side*(k%2?8:-30),a=rlAt(s.L,s.S+q,o),b=rlAt(s.L,s.S+q+l,o);PEOPLE.push({a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},v:14+r(3)*22,ph:r(4)*900,shirt:SHIRTS[Math.floor(r(5)*SHIRTS.length)],hair:r(6)<.15?'#8a8580':'#17110d',saree:r(7)<.28})}})}
const rlLine=id=>RL.lines.find(L=>L.id===id),rlStop=k=>RL.stops.find(s=>s.key===k);
const rlW=(s,S)=>S<s.f0-s.t||S>s.f1+s.t?0:rlSm((S-s.f0+s.t)/s.t)*rlSm((s.f1+s.t-S)/s.t);   // how much of a stop's extra width there is at S
function rlStopAt(L,S){for(const s of L.stops)if(S>s.f0-s.t&&S<s.f1+s.t)return s;return null}
const rlHalf=(L,S)=>{const s=rlStopAt(L,S);return s?RL.A+(s.a-RL.A)*rlW(s,S):RL.A};   // half the strip the track has to itself
const rlOff=(L,S,tr)=>{const s=rlStopAt(L,S);if(!s)return 0;const w=rlW(s,S);return s.loop?(tr>0?1:-1)*RL.TRACK*w:-RL.SIDE*s.side*w};   // tr: which track, where there are two (-1: going up S, 1: going down)
function rlAt(L,S,o=0){const p=along(L.pts,S),a=along(L.pts,Math.max(0,S-40)).ang,b=along(L.pts,Math.min(L.len,S+40)).ang,g=a+rnWrap(b-a)/2;return{x:p.x-Math.sin(g)*o,y:p.y+Math.cos(g)*o,ang:g}}
function rlPath(L,s0,s1,fo,step=60){const c=(along(L.pts,0),L.pts._c),ss=[s0];for(let S=Math.ceil(s0/step+.01)*step;S<s1;S+=step)ss.push(S);for(const v of c)if(v>s0&&v<s1)ss.push(v);ss.push(s1);ss.sort((a,b)=>a-b);const out=[];let was=-9;for(const S of ss){if(S-was<4)continue;was=S;const q=rlAt(L,S,fo(S));out.push([q.x,q.y])}return out}
// ---------- how a road with a line in it widens round a stop ----------
function railShift(R,s,o){for(const p of R.rail.spans){const u=p.dir*(s-p.s0);if(u<0||u>p.S1-p.S0)continue;const S=p.S0+u,t=rlStopAt(p.L,S);if(!t)return o;const w=rlW(t,S),{h,f,ln}=R.rail,da=(t.a-RL.A)*w,dh=(t.h-h)*w;
   return o>=f-1?o+(t.f-f)*w:o>=h-70?o+dh:o<=RL.A+70?o+da:o+(da+dh)/2}return o}
const railNear=(R,s)=>R.rail.spans.some(p=>{const u=p.dir*(s-p.s0);return u>=0&&u<=p.S1-p.S0&&rlStopAt(p.L,p.S0+u)});
function railOffset(R,o,s0=0,s1=R.len){along(R.pts,0);const ss=[s0,s1];for(const v of R.pts._c)if(v>s0&&v<s1)ss.push(v);for(let s=Math.ceil(s0/50)*50;s<s1;s+=50)if(railNear(R,s)||railNear(R,s+50)||railNear(R,s-50))ss.push(s);ss.sort((a,b)=>a-b);   // a line beside the whole road, o to its left, going round the stops
 const out=[],sg=Math.sign(o),b=Math.abs(o);let was=-9;for(const s of ss){if(s-was<3)continue;was=s;const p=along(R.pts,s),a0=along(R.pts,Math.max(0,s-3)).ang,g=a0+rnWrap(along(R.pts,Math.min(R.len,s+3)).ang-a0)/2,d=sg*railShift(R,s,b);const x=p.x+Math.sin(g)*d,y=p.y-Math.cos(g)*d,l=out[out.length-1];if(l&&Math.hypot(x-l[0],y-l[1])<7){if(s>ss[ss.length-1]-3&&out.length>1)out[out.length-1]=[x,y];continue}out.push([x,y])}return out}   // (no steps too small to have a direction)
// ---------- what the track lies in: its own strip between kerbs, the tar of a junction, or open ground ----------
function railRuns(){for(const L of RL.lines){const nodes=[];
  for(const n of NET.nodes){if(n.arms.length<3||rnProj(L.pts,n.x,n.y).d>420)continue;let a=1e9,b=-1;for(const m of n.arms){const p=rnOnArm(n,m,m.r+36,0),q=rnProj(L.pts,p[0],p[1]);if(q.d>70||q.s<5||q.s>L.len-5)continue;a=Math.min(a,q.s);b=Math.max(b,q.s)}
   if(b<0||b-a<100)continue;const X={L,S0:a,S1:b,node:n,at:-1};nodes.push(X);RL.X.push(X);(n.rx=n.rx||[]).push(X)}
  const cur=[...L.spans.map(s=>[s.S0,s.S1]),...L.bends],tar=(x,y,m)=>NET.roads.find(q=>rnProj(q.pts,x,y).d<q.cw/2+m),dirt=(x,y)=>COUNTRY&&COUNTRY.tracks&&COUNTRY.tracks.some(r=>inside(x,y,r,60));let run=null;
  for(let S=0;S<=L.len;S+=20){const n=nodes.find(X=>S>=X.S0&&S<=X.S1),on=cur.some(([a,b])=>S>=a&&S<=b);let kind='open';
   if(n)kind='flush';else if(on)kind='res';else{const p=along(L.pts,S);if(tar(p.x,p.y,150)||dirt(p.x,p.y))kind='flush'}
   if(!run||run.kind!==kind||run.n!==n){run={S0:run?run.S1:0,S1:S,kind,n};L.runs.push(run)}run.S1=Math.min(L.len,S+20)}
  for(const r of L.runs)if(r.kind==='flush'&&!r.n){const X={L,S0:r.S0,S1:r.S1,mid:1,at:-1};RL.X.push(X);const p=along(L.pts,(r.S0+r.S1)/2);X.roads=NET.roads.filter(q=>rnProj(q.pts,p.x,p.y).d<q.cw/2+900);for(const q of X.roads)(q.mid=q.mid||[]).push(X)}
  // the line and its two edges, cut into lengths to paint
  L.bits=[];for(const r of L.runs)for(let a=r.S0;a<r.S1-1;a+=1800){const b=Math.min(r.S1,a+1800),A=rlAt(L,a),B=rlAt(L,b),m=560;L.bits.push({L,a,b,r,x:Math.min(A.x,B.x)-m,y:Math.min(A.y,B.y)-m,w:Math.abs(A.x-B.x)+m*2,h:Math.abs(A.y-B.y)+m*2})}
  for(const b of L.bits)add({x:b.x,y:b.y,w:b.w,h:b.h,layer:7.663,road:1,draw:()=>railPaint(b)});
  for(const s of L.stops)if(s.q.mroad){const p=rlAt(L,(s.f0+s.f1)/2),m=2600;add({x:p.x-m,y:p.y-m,w:m*2,h:m*2,layer:7.658,road:1,draw:()=>{const [a,b]=railBulges(s.q)[s.q.rail.spans.flatMap(p=>p.L.stops.filter(t=>t.q===s.q)).indexOf(s)];railBulge(s.q,0,'#857f72',0,s);railBulge(s.q,0,'#a8a191',13,s);railBulge(s.q,1,RN_TAR.main,0,s);rnTar(s.q,a,b,s.S);rnMarkings(s.q,a,b);for(const o of [-1,1])rnStones(rnSide(s.q,o*(s.q.cw/2+11)),'main',22,a,b)}})}   // (over the fields and the slums on either side)
  if(COUNTRY)for(const p of L.spans)if(p.q.mroad)for(let a=p.S0;a<p.S1;a+=1500){const b=Math.min(p.S1,a+1500),A=rlAt(L,(a+b)/2,480);if(inPoly(COUNTRY.edge,A.x,A.y))add({x:A.x-900,y:A.y-900,w:1800,h:1800,layer:7.657,road:1,draw:()=>railBand(L,a,b,()=>p.q.rail.h+20,()=>p.q.rail.f,'#a8a191')})}
  for(const s of L.stops){const p=rlAt(L,(s.f0+s.f1)/2),m=2300;add({x:p.x-m,y:p.y-m,w:m*2,h:m*2,layer:7.664,road:1,draw:()=>railPaintStop(s)})}}}
// ---------- the ground made ready: nothing solid left where the road has widened, and what stood there moved to the new kerb ----------
function railGround(){for(const L of RL.lines){for(let S=0;S<L.len;S+=60){const s=rlStopAt(L,S),A=rlAt(L,S),B=rlAt(L,Math.min(L.len,S+60)),w=s?RL.A+(s.f-14-RL.A)*rlW(s,S):RL.A+10;if(s||!L.spans.some(p=>S>=p.S0&&S<=p.S1))fillCapsule(A.x,A.y,B.x,B.y,Math.max(w,s?s.q.w/2-10:0)*2,0)}}}
const railBeside=(x,y,far)=>{let b=null;for(const q of NET.roads)if(q.rail){const p=rnProj(q.pts,x,y);if(p.d<far&&(!b||p.d<b.d)){const g=along(q.pts,p.s).ang;b={...p,q,ang:g,o:-(x-p.x)*Math.sin(g)+(y-p.y)*Math.cos(g)}}}return b};
function railMove(){const M=MAIN,edge=(b,s,k)=>railShift(b.q,s,b.q.rail.f)-k;
 for(const T of M.towns)for(const l of T.lights){const b=railBeside(l.x,l.y,700);if(b&&Math.abs(b.o)<edge(b,b.s,0)+20&&Math.abs(b.o)>200){const o=Math.sign(b.o)*edge(b,b.s,Math.min(26,b.q.kerb*.35)),k=o-b.o;l.x-=Math.sin(b.ang)*k;l.y+=Math.cos(b.ang)*k}}
 for(const l of [...GOV.lights,...(SOUTH?SOUTH.lamps:[])]){const b=railBeside(l.x,l.y,760);if(!b)continue;const o=edge(b,b.s,30);if(Math.abs(b.o)>200&&Math.abs(b.o)<o){const k=Math.sign(b.o)*o-b.o;l.x-=Math.sin(b.ang)*k;l.y+=Math.cos(b.ang)*k}}
 // palms that stood where the track is now
 const inWay=(x,y,m)=>RL.lines.some(L=>{const p=rnProj(L.pts,x,y);return p.d<m+rlHalf(L,p.s)}),gone=M.palms.filter(p=>inWay(p.x,p.y,40));for(const p of gone){fillCircle(p.x,p.y,24,0);p.gone=1}
 M.palms.splice(0,M.palms.length,...M.palms.filter(p=>!p.gone));for(let i=OBJECTS.length-1;i>=0;i--){const o=OBJECTS[i];if(o.layer===7.67&&gone.some(p=>Math.abs(o.x+o.w/2-p.x)<1&&Math.abs(o.y+o.h/2-p.y)<1))OBJECTS.splice(i,1)}
 // people who strolled where there is tar now walk along the new footpath
 for(let i=PEOPLE.length-1;i>=0;i--){const p=PEOPLE[i];if(!p.a||!p.b)continue;const A=railBeside(p.a.x,p.a.y,720),B=railBeside(p.b.x,p.b.y,720);if(!A||!B||A.q!==B.q)continue;const lo=Math.min(A.s,B.s),hi=Math.max(A.s,B.s);let h=0,f=0;for(let s=lo;s<=hi+1;s+=60){h=Math.max(h,railShift(A.q,s,A.q.rail.h));f=Math.max(f,railShift(A.q,s,A.q.rail.f))}
  if(Math.min(Math.abs(A.o),Math.abs(B.o))>h+24||hi-lo<1&&Math.abs(A.o)>h)continue;if(Math.sign(A.o)!==Math.sign(B.o))continue;
  const o=Math.sign(A.o||1)*Math.min(h+60,f-14),mv=(e,b)=>({...e,x:b.x-Math.sin(b.ang)*o,y:b.y+Math.cos(b.ang)*o}),a2=mv(p.a,A),b2=mv(p.b,B);if(worldBlocked(a2.x,a2.y,16)||worldBlocked(b2.x,b2.y,16))PEOPLE.splice(i,1);else{p.a=a2;p.b=b2}}
 for(let i=PEOPLE.length-1;i>=0;i--){const p=PEOPLE[i];if(p.a&&p.b&&[0,.2,.4,.6,.8,1].some(t=>inWay(p.a.x+(p.b.x-p.a.x)*t,p.a.y+(p.b.y-p.a.y)*t,40)))PEOPLE.splice(i,1)}}   // nobody's stroll goes over the rails
// ---------- the traffic at a crossing ----------
// is a train on this crossing, or about to be? (rlTrains: js/streetrail.js)
function railShut(X){if(typeof rlTrains!=='function')return false;const t=rlClock();if(X.at===t)return X.shut;X.at=t;X.shut=false;if(!rlRunning())return false;const h=RL.trainL/2;
 for(const T of rlTrains(X.L))for(let k=0;k<=RL.LEAD;k+=.75){const S=k?rlWhere(X.L,T.j,k):T.S;if(S+h+(k?0:60)>X.S0&&S-h-(k?0:60)<X.S1){X.shut=true;return true}}return false}
RL.trainL=2312;RL.LEAD=6;
// where a driver's way through a junction (or down a lane) crosses the track: L.rx
function railLeg(L){L.rx=[];const see=(X,from,to)=>{const l=X.L;let a=-1,b=-1;for(let s=from;s<=to;s+=30){const p=along(L.pts,s),q=rnProj(l.pts,p.x,p.y);if(q.s<X.S0-50||q.s>X.S1+50)continue;if(q.d<222){if(a<0)a=s;b=s}}
   if(a>=0)L.rx.push({X,s0:a-60,s1:b+60,line:X.node?L.stopS:Math.max(60,a-90)})};
 const lo=L.stopS,hi=L.len;for(const X of L.node.rx||[])see(X,lo,hi);
 for(const X of L.node.arms[L.ain].road.mid||[])see(X,0,L.stopS)}
function railHold(c,L,hold,slow,room,going){for(const q of L.rx){const dS=q.line-c.s;if(dS<=0||dS>1400)continue;const stop=q.line-c.l/2-30,shut=railShut(q.X),full=room<q.s1-c.s+c.l/2+30&&going<90;
   if(!shut&&!full)continue;if(shut&&(c.cur||0)**2/1500>stop-c.s+20&&(c.cur||0)>150)continue;   // (too close to stop any more)
   if(stop<hold)hold=stop;slow(stop-c.s,0)}return hold}
// ---------- painting ----------
const RL_BED='#8b857a',RL_BALLAST='#7b7368';
function railBand(L,a,b,f0,f1,col){const p=rlPath(L,a,b,f0),q=rlPath(L,a,b,f1).reverse();gp([...p,...q],col)}
function railRails(L,a,b,o,flush){const G2=RL.GAUGE;for(const sd of [-1,1]){const p=rlPath(L,a,b,S=>o(S)+sd*G2);if(G3>40){gl(p,'rgba(60,56,52,.5)',22);continue}gl(p,'rgba(24,21,18,.62)',flush?30:26);gl(p,'#8f8f8b',12);gl(p,'#d3d6d6',6);gl(rlPath(L,a,b,S=>o(S)+sd*G2-sd*11),'rgba(10,9,8,.8)',6)}}
const rlTracks=(L,a,b)=>L.stops.some(s=>s.loop&&b>s.f0-s.t&&a<s.f1+s.t)?[-1,1]:[-1];
function railPaint(q){if(CULL&&!G._mv&&(CULL.x>q.x+q.w||CULL.x+TSZ<q.x||CULL.y>q.y+q.h||CULL.y+TSZ<q.y))return;const {L,r}=q,a=Math.max(r.S0,q.a-4),b=Math.min(r.S1,q.b+4),H=S=>rlHalf(L,S),tr=rlTracks(L,a,b);
 if(r.kind==='res'){railBand(L,a,b,S=>-H(S),H,RL_BED);
  if(G3<=16){for(let S=Math.ceil(a/200)*200;S<b;S+=200){const w=H(S)-22,p=rlAt(L,S,-w),e=rlAt(L,S,w);gl([[p.x,p.y],[e.x,e.y]],'rgba(20,16,12,.22)',4)}   // cast in slabs, stained with oil and brake dust
   for(const t of tr){gl(rlPath(L,a,b,S=>rlOff(L,S,t)),'rgba(40,28,18,.12)',96);gl(rlPath(L,a,b,S=>rlOff(L,S,t)),'rgba(30,20,14,.12)',44)}
   for(let i=Math.floor(a/70);i*70<b;i++){const k=i*3.17+L.len,S=i*70+rnd(k)*60;if(S<a||S>b)continue;const p=rlAt(L,S,(rnd(k+.3)-.5)*2*(H(S)-40));ge(p.x,p.y,10+rnd(k+.1)*26,7+rnd(k+.2)*12,p.ang,rnd(k+.4)<.6?'rgba(30,22,16,.13)':'rgba(214,200,170,.13)')}}
  if(G3<=60)for(const sd of [-1,1]){const p=rlPath(L,r.S0,r.S1,S=>sd*(H(S)-11));rnStones(p,'main',22,Math.max(0,rnProj(p,...(z=>[z.x,z.y])(rlAt(L,a,sd*(H(a)-11)))).s-1),rnProj(p,...(z=>[z.x,z.y])(rlAt(L,b,sd*(H(b)-11)))).s+1)}}
 else if(r.kind==='open'){railBand(L,a,b,()=>-190,()=>190,'rgba(110,100,84,.55)');railBand(L,a,b,()=>-150,()=>150,RL_BALLAST);
  if(G3<=16){for(let i=Math.floor(a/9);i*9<b;i++){const k=i*1.73;if(i*9<a)continue;const p=rlAt(L,i*9,(rnd(k)-.5)*310);gd(p.x,p.y,4+rnd(k+.2)*6,['#8f877a','#655e54','#9b9384','#574f46'][i%4])}
   for(let S=Math.ceil(a/62)*62;S<b;S+=62){const p=rlAt(L,S,-122),e=rlAt(L,S,122);gl([[p.x,p.y],[e.x,e.y]],'#a9a194',24);gl([[p.x,p.y],[e.x,e.y]],'rgba(0,0,0,.10)',4)}}}
 else if(r.kind==='flush'&&!r.n&&G3<=24){railBand(L,a,b,()=>-165,()=>165,'#4a4741');for(let S=Math.ceil(a/120)*120;S<b-40;S+=120){const p=rlAt(L,S,-160),e=rlAt(L,S+90,160);gl([[p.x,p.y],[e.x,e.y]],'rgba(236,196,60,.5)',10)}}   // a level crossing: hatched, keep clear
 for(const t of tr)railRails(L,a,b,S=>rlOff(L,S,t),r.kind!=='open');
 if(r.S0<5&&a<30||r.S1>L.len-25&&b>L.len-30)for(const S of [40,L.len-40]){if(S<a-60||S>b+60)continue;const o=rlOff(L,S,-1),p=rlAt(L,S,o-110),e=rlAt(L,S,o+110);gl([[p.x,p.y],[e.x,e.y]],'#c0392b',34);gl([[p.x,p.y],[e.x,e.y]],'#f0ece0',34,'butt');G.setLineDash([36,36]);gl([[p.x,p.y],[e.x,e.y]],'#c0392b',34);G.setLineDash([])}}   // the buffers at either end
// a stop: the platform (between the tracks, or beside the one), the ramp or the stairs, and the zebra across the road
function railPaintStop(s){const {L}=s,e=s.end,P0=s.S-RL.PL,P1=s.S+RL.PL,mid=(s.o0+s.o1)/2,oo=(a,b,u,v,c)=>railBand(L,Math.min(a,b),Math.max(a,b),()=>u,()=>v,c),g0=s.S+e*RL.PL;
 if(CULL&&!G._mv){const p=rnProj(L.pts,CULL.x+TSZ/2,CULL.y+TSZ/2);if(p.d>TSZ*.71+760||p.s<s.f0-s.t-TSZ||p.s>s.f1+s.t+TSZ)return}
 oo(P0,P1,s.o0,s.o1,'#c3b9a4');
 if(G3<=16)for(let S=Math.ceil(P0/60)*60;S<P1;S+=60){const p=rlAt(L,S,s.o0),q=rlAt(L,S,s.o1);gl([[p.x,p.y],[q.x,q.y]],'rgba(0,0,0,.10)',3)}
 for(const [o,k,on] of [[s.o0,1,s.loop||s.side>0],[s.o1,-1,s.loop||s.side<0]]){if(on){oo(P0,P1,o,o+k*10,'#f4f0e4');oo(P0,P1,o+k*24,o+k*52,'#e8b020')}else oo(P0,P1,o,o+k*9,'#6f7a80')}   // the edge you stand behind, or the railing at the back
 if(s.old){oo(g0,g0+e*RL.STAIR,s.o0,s.o1,'#a79c86');for(let i=0;i<9;i++)oo(g0+e*(70+i*26),g0+e*(82+i*26),s.o0+34,s.o1-34,`rgba(20,16,12,${.18+i*.07})`)}   // the stairs down to the booking hall
 else{const r0=g0+e*RL.GATE,r1=r0+e*RL.RAMP;oo(g0,r0,s.o0,s.o1,'#b3a992');oo(r0,r1,s.o0,s.o1,'#a59b86');if(G3<=20)for(let i=0;i<7;i++){const S=r0+e*(30+i*48),p=rlAt(L,S,s.o0+20),q=rlAt(L,S+e*24,mid),t=rlAt(L,S,s.o1-20);gl([[p.x,p.y],[q.x,q.y],[t.x,t.y]],'rgba(255,255,255,.35)',7)}
  const zS=s.zS,h=s.h-34;for(const sd of [-1,1])for(let o=rlHalf(L,zS)+16;o<h-34;o+=76)railBand(L,zS-75,zS+75,()=>sd*o,()=>sd*(o+40),'rgba(236,232,220,.82)');   // across the road
  oo(zS-75,zS+75,-rlHalf(L,zS)+4,rlHalf(L,zS)-4,'#6f6a60');for(const t of s.loop?[-1,1]:[-1])railRails(L,zS-75,zS+75,S=>rlOff(L,S,t),1);oo(r1,zS-e*75,s.o0+6,s.o1-6,'#a59b86')}}
const railBulges=R=>R.rail.spans.flatMap(p=>p.L.stops.filter(t=>t.q===R).map(t=>[t.f0-t.t,t.f1+t.t].map(S=>p.s0+p.dir*(S-p.S0)).sort((a,b)=>a-b)));   // where along the road that is
// the footpaths and the tar where a road widens round a stop (part 0: footpath, 1: tar), under everything else that is painted on it
function railBulge(R,part,col,edge=0,only){if(!R.rail||!R.rail.spans.length)return;for(const p of R.rail.spans)for(const t of p.L.stops){if(t.q!==R||only&&only!==t)continue;const a=t.f0-t.t,b=t.f1+t.t;if(CULL&&!G._mv){const q=rnProj(p.L.pts,CULL.x+TSZ/2,CULL.y+TSZ/2);if(q.d>TSZ*.71+760||q.s<a-TSZ||q.s>b+TSZ)continue}
  const f=S=>{const w=rlW(t,S);return part?R.rail.h+(t.h-R.rail.h)*w:R.rail.f+(t.f-R.rail.f)*w-edge};railBand(p.L,a,b,S=>-f(S),f,col)}}
