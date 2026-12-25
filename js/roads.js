// The road network: every main road (MROADS), every town road (Filmi Nagar, Appa Heights, Little Bengaluru) and
// Govandi's roads joined into one graph. Junctions are nodes, the road between two of them is an edge with a lane each
// way (Mumbai drives on the left). Traffic drives a "leg" at a time: down its lane to the stop line, then a curve
// through the junction into the road it chose. Each junction gets what it needs: a roundabout where two big roads
// cross out in the open, traffic lights where big roads cross in town, stop signs where a small road meets a big one
// (or where two small ones meet). Drivers obey them. This file loads before dharavi.js, which calls roadNetBuild()
// once the world is built; govandiTraffic() (js/govandi.js) hands every frame to roadTraffic().
let NET=null,ROADT=0;
function rnProj(pts,x,y){let best=1e18,bs=0,bx=0,by=0,acc=0;   // the nearest point on a polyline, and how far along it that is
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],dx=c-a,dy=d-b,l2=dx*dx+dy*dy,l=Math.sqrt(l2),q=l2?Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/l2)):0,px=a+dx*q,py=b+dy*q,dd=Math.hypot(x-px,y-py);
  if(dd<best){best=dd;bs=acc+l*q;bx=px;by=py}acc+=l}return{d:best,s:bs,x:bx,y:by}}
function rnSub(pts,s0,s1){const out=[];let acc=0;   // the part of a polyline between two distances along it
 for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],l=Math.hypot(c-a,d-b),e=acc+l,at=q=>[a+(c-a)*q,b+(d-b)*q];
  if(l>0&&e>=s0&&acc<=s1){if(!out.length)out.push(at(Math.max(0,(s0-acc)/l)));if(e<s1)out.push([c,d]);else{out.push(at((s1-acc)/l));break}}acc=e}
 return out.filter((p,i)=>!i||Math.hypot(p[0]-out[i-1][0],p[1]-out[i-1][1])>.5)}
function rnOffset(pts,o){const nrm=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[dy/l,-dx/l]};   // o to the left of the direction of travel
 return pts.map((p,i)=>{const n1=i>0?nrm(pts[i-1],p):nrm(p,pts[i+1]),n2=i<pts.length-1?nrm(p,pts[i+1]):n1,mx=n1[0]+n2[0],my=n1[1]+n2[1],ml=Math.hypot(mx,my)||1,dot=(mx*n1[0]+my*n1[1])/ml||1;
  return[p[0]+mx/ml*o/dot,p[1]+my/ml*o/dot]})}
const rnWrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function rnBez(p0,h0,p3,h1,k){const out=[],c1=[p0[0]+Math.cos(h0)*k,p0[1]+Math.sin(h0)*k],c2=[p3[0]-Math.cos(h1)*k,p3[1]-Math.sin(h1)*k],
 n=Math.max(6,Math.min(44,Math.ceil((Math.hypot(p3[0]-p0[0],p3[1]-p0[1])+k)/36)));
 for(let i=0;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;out.push([a*p0[0]+b*c1[0]+c*c2[0]+d*p3[0],a*p0[1]+b*c1[1]+c*c2[1]+d*p3[1]])}return out}
const RN_EASE=330,RN_NOM=520;   // how hard they like to brake, and a usual speed (both in pixels: 100 to the metre)
function rnSpeeds(p){const n=p.length,k=Array(n).fill(1),l=[0],h=[0];   // p._k[i]: how fast to be going at each point of a path (1: as fast as he likes). Slower the tighter it bends, and slowed down for in good time
 for(let i=1;i<n;i++){l.push(Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])||1);h.push(Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]))}
 for(let i=1;i<n-1;i++){const t=Math.abs(rnWrap(h[i+1]-h[i]));if(t>.01)k[i]=Math.max(.34,Math.min(1,Math.sqrt(Math.min(l[i],l[i+1])/t/900)))}
 for(let i=n-2;i>=0;i--)k[i]=Math.min(k[i],Math.sqrt(k[i+1]*k[i+1]+2*RN_EASE*l[i+1]/RN_NOM/RN_NOM));
 p._k=k;return p}
const rnLimit=(p,i,rem)=>{const k=p._k;return k?Math.min(Math.max(k[i-1],k[i]),Math.sqrt(k[i]*k[i]+2*RN_EASE*Math.max(0,rem)/RN_NOM/RN_NOM)):1};   // the same between two points: on piece i, with rem still to go to its end
// ---------- the shape of the roads ----------
// The city was laid out along straight lines with corners in them, and stays that way (R.cut says where on a road each of
// those corners is). But a road turns in a curve: that is what the traffic, the tar, the kerbs and the lamps follow.
// what stands round (x, y): a test for whether a point there is free
function rnFree(x,y,r){const near=OBJECTS.filter(o=>o.layer>=7.36&&o.layer<9&&o.w<1500&&o.h<1500&&o.x<x+r&&o.x+o.w>x-r&&o.y<y+r&&o.y+o.h>y-r);return(a,b)=>!worldBlocked(a,b,0)&&!near.some(o=>inside(a,b,o))}
function rnCurve(p,nodes){const P=p.pts,n=P.length,S=[0],H=[0];for(let i=1;i<n;i++){S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));H.push(Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0]))}
 p.cut=S;if(n<3||!p.mroad||p.mroad.bridge)return;
 const J=nodes.map(q=>({...rnProj(P,q.x,q.y),room:q.arms0>2?740:60})).filter(q=>q.d<400),out=[P[0]],cut=[0];let len=0;const put=(x,y)=>{const l=out[out.length-1],d=Math.hypot(x-l[0],y-l[1]);if(d>1){len+=d;out.push([x,y])}};
 const arc=(i,T)=>{const [x,y]=P[i],t=rnWrap(H[i+1]-H[i]),r=T/Math.tan(Math.abs(t)/2),g=H[i]-Math.sign(t)*Math.PI/2,cx=x-Math.cos(H[i])*T-Math.cos(g)*r,cy=y-Math.sin(H[i])*T-Math.sin(g)*r,m=Math.max(2,Math.ceil(r*Math.abs(t)/65),Math.ceil(Math.abs(t)/.09)),q=[];for(let j=0;j<=m;j++){const w=g+t*j/m;q.push([cx+Math.cos(w)*r,cy+Math.sin(w)*r,-Math.cos(w),-Math.sin(w)])}return q};
 const A=P.map((q,i)=>i&&i<n-1?Math.abs(rnWrap(H[i+1]-H[i])):0),Ts=A.map((a,i)=>{if(a<.03||J.some(j=>Math.abs(j.s-S[i])<160))return 0;let u=i-1,v=i+1;while(u&&A[u]<.03)u--;while(v<n-1&&A[v]<.03)v++;   // the bend before it and the one after
  let T=Math.min(2800*Math.tan(a/2),1400,(S[i]-S[u])*(u?.49:.95),(S[v]-S[i])*(v<n-1?.49:.95));for(const j of J)T=Math.min(T,Math.abs(j.s-S[i])-j.room);   // how long before the corner it begins to turn (a junction keeps its straight arms)
  const big=()=>T>=110&&T*Math.tan(a/4)>120,free=big()&&rnFree(P[i][0],P[i][1],T+p.w);while(big()&&arc(i,T).some(([u,v,nx,ny])=>[p.w/2-60,p.w/2+10].some(d=>!free(u+nx*d,v+ny*d))))T*=.86;   // (130 pixels either side of a main road were kept free: more than that has to be looked at)
  return T>=110?T:0});
 for(let i=1;i<n-1;i++){if(!Ts[i]){if(!Ts.some((T,k)=>T&&Math.abs(S[k]-S[i])<T+5))put(...P[i]);cut.push(len);continue}
  const q=arc(i,Ts[i]);q.forEach(([u,v],j)=>{put(u,v);if(j===q.length>>1)cut.push(len);if(j)fillCapsule(q[j-1][0],q[j-1][1],u,v,p.w-20,0)})}
 put(...P[n-1]);cut.push(len);p.pts=out;p.cut=cut}
const rnKw=q=>Math.min(22,(q.kerb||110)*.32);   // how wide a road's kerb stones are
// where the kerbs run round a junction: from the + side of each arm to the - side of the next one. a.kp and a.km say how
// far out along an arm its own kerbs begin
function rnCorners(n){const A=n.arms,round=n.ctl==='round',hk=a=>a.road.cw/2+rnKw(a.road)/2;n.cor=[];for(const a of A)a.kp=a.km=Math.min(a.r+25,a.edge.len*.45);
 for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];let gap=b.ang-a.ang;if(i===A.length-1)gap+=Math.PI*2;
  if(round){const a0=a.ang+Math.asin(Math.min(.95,a.road.cw/2/RN_OUTER)),a1=a.ang+gap-Math.asin(Math.min(.95,b.road.cw/2/RN_OUTER)),pts=[];if(a1<=a0)continue;
   for(let k=0;k<=24;k++){const g=a0+(a1-a0)*k/24;pts.push([n.x+Math.cos(g)*(RN_OUTER+11),n.y+Math.sin(g)*(RN_OUTER+11)])}
   a.kp=Math.sqrt(RN_OUTER**2-(a.road.cw/2)**2);b.km=Math.sqrt(RN_OUTER**2-(b.road.cw/2)**2);n.cor.push({a,b,pts});continue}
  if(gap<.5)continue;const ha=hk(a),hb=hk(b);
  if(gap<=2.5){const ua=[Math.cos(a.ang),Math.sin(a.ang)],ub=[Math.cos(b.ang),Math.sin(b.ang)],pa=rnArmPt(n,a,0,ha),pb=rnArmPt(n,b,0,-hb),den=ua[0]*ub[1]-ua[1]*ub[0];if(Math.abs(den)<.2)continue;   // a rounded corner
   const t1=((pb[0]-pa[0])*ub[1]-(pb[1]-pa[1])*ub[0])/den,C=[pa[0]+ua[0]*t1,pa[1]+ua[1]*t1],Rf=Math.min(260,a.r*.6,b.r*.6),tt=Rf/Math.tan(gap/2),bx=ua[0]+ub[0],by=ua[1]+ub[1],bl=Math.hypot(bx,by),dO=Rf/Math.sin(gap/2),O=[C[0]+bx/bl*dO,C[1]+by/bl*dO];
   const g0=Math.atan2(C[1]+ua[1]*tt-O[1],C[0]+ua[0]*tt-O[0]),dg=rnWrap(Math.atan2(C[1]+ub[1]*tt-O[1],C[0]+ub[0]*tt-O[0])-g0),pts=[];for(let k=0;k<=12;k++){const g=g0+dg*k/12;pts.push([O[0]+Math.cos(g)*Rf,O[1]+Math.sin(g)*Rf])}
   a.kp=t1+tt;b.km=(C[0]-n.x)*ub[0]+(C[1]-n.y)*ub[1]+tt;n.cor.push({a,b,pts,C});continue}
  const p0=rnArmPt(n,a,a.kp,ha),p3=rnArmPt(n,b,b.km,-hb);   // the side where no road comes in: the kerb carries on
  let pts;if(gap<3.9)pts=rnBez(p0,a.ang+Math.PI,p3,b.ang,Math.hypot(p3[0]-p0[0],p3[1]-p0[1])*.35);
  else{const g0=a.ang+Math.PI/2,sw=gap-Math.PI;pts=[p0];for(let k=0;k<=12;k++){const g=g0+sw*k/12,r=ha+(hb-ha)*k/12;pts.push([n.x+Math.cos(g)*r,n.y+Math.sin(g)*r])}pts.push(p3)}
  n.cor.push({a,b,pts,C:[n.x,n.y],thru:1})}}
// two roads that meet end to end at an angle, or are not equally wide: one bend, as wide as each of them at its own end
function rnElbow(n){const [a,b]=n.arms,qa=a.road,qb=b.road;if([qa,qb].some(q=>q.mroad&&q.mroad.bridge))return;
 const t=rnWrap(b.ang-a.ang-Math.PI),at=Math.abs(t),ha=qa.cw/2,hb=qb.cw/2,ka=rnKw(qa),kb=rnKw(qb);if(at<.05&&Math.abs(ha-hb)<15)return;const free=rnFree(n.x,n.y,1900);
 for(const T of at<.3?[620,520,430,350,250]:[1150,1050,950,860,780,700,620,540,460,380,290,215]){if(T>a.edge.len*.45||T>b.edge.len*.45)continue;const r=T/Math.tan(Math.max(at,.02)/2);if(r<Math.max(ha,hb)+110)break;
  const c=rnBez(rnArmPt(n,a,T,0),a.ang+Math.PI,rnArmPt(n,b,T,0),b.ang,at<.1?T*.7:4/3*Math.tan(at/4)*r),m=c.length-1,L=[],Rt=[],l=[],rt=[],F=[];let ok=true;
  c.forEach((p,i)=>{const u=c[Math.max(0,i-1)],v=c[Math.min(m,i+1)],d=Math.hypot(v[0]-u[0],v[1]-u[1]),nx=-(v[1]-u[1])/d,ny=(v[0]-u[0])/d,f=i/m,e=f*f*(3-2*f),h=ha+(hb-ha)*e,k=ka+(kb-ka)*e,at2=o=>[p[0]+nx*o,p[1]+ny*o];
   Rt.push(at2(h+k/2));L.push(at2(-h-k/2));rt.push(at2(h));l.push(at2(-h));const w=h+qa.kerb+(qb.kerb-qa.kerb)*e;F.push([at2(-w),at2(w)]);
   for(const o of at<.3?[-h-30,h+30]:[t>0?h+30:-h-30])if(ok&&!free(...at2(o)))ok=false});
  if(!ok)continue;
  n.elb={T,c,L,R:Rt,l,r:rt,F};a.r=b.r=a.kp=a.km=b.kp=b.km=T;for(let i=1;i<=m;i++)fillCapsule(c[i-1][0],c[i-1][1],c[i][0],c[i][1],Math.min(qa.cw,qb.cw)+60,0);return}}
// the bends close to (x, y): the nearest point of the road's middle there, how far off it is, and how wide the road is
function rnTurns(x,y){const out=[];for(const n of NET.nodes)if(n.elb&&Math.hypot(n.x-x,n.y-y)<n.elb.T+600){const q=rnProj(n.elb.c,x,y),r=n.arms.reduce((b,a)=>a.road.cw>b.cw?a.road:b,n.arms[0].road);if(q.s>5&&q.s<lenOf(n.elb.c)-5)out.push({...q,h:r.cw/2,k:r.kerb})}
 for(const p of NET.roads)if(p.mroad&&p.mroad.pts.length<p.pts.length){const q=rnProj(p.pts,x,y);if(q.d<p.w)out.push({...q,h:p.cw/2,k:p.kerb})}return out}
const RN_ISLAND=330,RN_RING=520,RN_OUTER=700;   // a roundabout: the island, the middle of the lane round it, the outside of the tarmac
function roadNetBuild(){if(!MAIN||!GOV)return;railPrep();const r=prng(6060),R=[];   // (railPrep: js/railroads.js makes room for the street railway)
 const rectLine=q=>q.v?[[q.x+q.w/2,q.y],[q.x+q.w/2,q.y+q.h]]:[[q.x,q.y+q.h/2],[q.x+q.w,q.y+q.h/2]];
 const clipTo=(pts,poly)=>{const [a,b]=pts,L=Math.hypot(b[0]-a[0],b[1]-a[1]),at=s=>[a[0]+(b[0]-a[0])*s/L,a[1]+(b[1]-a[1])*s/L];let s0=-1,s1=-1;
  for(let s=0;s<=L;s+=40){const p=at(s);if(inPoly(poly,p[0],p[1])){if(s0<0)s0=s;s1=s}}return s0<0||s1-s0<500?null:[at(s0),at(s1)]};
 const lane=(cw,med)=>(med||0)/2+(cw-(med||0))/4;   // the middle of the left-hand half of the carriageway
 for(const rd of [...MROADS,...(SOUTH?SROADS:[])]){if(rd.kind)continue;const cw=rd.w-150;const med=rd.rail?RL.A*2:0;R.push({pts:rd.pts.map(p=>p.slice()),w:rd.w,cw,kerb:75,median:med,rail:rd.rail,lawn:rd.rail,lane:lane(cw,med),zone:'main',style:'main',name:rd.name,mroad:rd,sobo:rd.sobo?1:0})}
 for(const T of MAIN.towns)for(const q of T.roads){const pts=clipTo(rectLine(q),T.poly);if(!pts)continue;const w=q.v?q.w:q.h,cw=w-q.kerb*2;
  R.push({pts,w,cw,kerb:q.kerb,median:q.median,rail:q.rail,lawn:q.rail,light:q.light?1:0,jam:q.jam?1:0,lane:lane(cw,q.median),zone:T.key,style:T.style,name:q.name,q,town:T})}
 for(const q of GOV.roads){const w=q.v?q.w:q.h,cw=w-q.kerb*2;R.push({pts:rectLine(q),w,cw,kerb:q.kerb,median:q.median,rail:q.rail,lawn:q.rail,light:q.light?1:0,lane:lane(cw,q.median),zone:'gov',style:'gov',name:q.name,q})}
 R.forEach((p,i)=>{p.id=i;p.len=lenOf(p.pts)});
 // 1. where roads meet: crossings, a road ending on another, a bend two roads share
 const cand=[];
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const p=R[i],q=R[j];
  for(let a=1;a<p.pts.length;a++)for(let b=1;b<q.pts.length;b++){const x=segHits(p.pts[a-1],p.pts[a],q.pts[b-1],q.pts[b]);if(x)cand.push(x)}}
 for(const p of R)for(const q of R){if(p===q)continue;
  p.pts.forEach((e,k)=>{const end=k===0||k===p.pts.length-1,pr=rnProj(q.pts,e[0],e[1]);if(pr.d<(end?q.w/2+200:60))cand.push([pr.x,pr.y])})}
 const nodes=[];for(const [x,y] of cand){const n=nodes.find(n=>Math.hypot(n.x-x,n.y-y)<380);if(n){n.c++;n.sx+=x;n.sy+=y;n.x=n.sx/n.c;n.y=n.sy/n.c}else nodes.push({x,y,c:1,sx:x,sy:y,arms:[]})}
 for(const n of nodes)n.arms0=R.reduce((k,p)=>{const q=rnProj(p.pts,n.x,n.y);return k+(q.d>130?0:q.s<150||q.s>p.len-150?1:2)},0);
 for(const p of R){rnCurve(p,nodes);p.len=lenOf(p.pts)}
 // 2. cut every road at its junctions; its loose ends are dead ends
 const edges=[];
 for(const p of R){const at=[];for(const n of nodes){const pr=rnProj(p.pts,n.x,n.y);if(pr.d<130)at.push({n,s:pr.s})}
  for(const [k,s] of [[0,0],[p.pts.length-1,p.len]]){const e=p.pts[k];if(at.some(a=>Math.abs(a.s-s)<150))continue;
   let best=null,bd=1e9;for(const n of nodes){const d=Math.hypot(n.x-e[0],n.y-e[1]);if(d<bd){bd=d;best=n}}
   if(best&&bd<900&&!at.some(a=>a.n===best))at.push({n:best,s});else{const n={x:e[0],y:e[1],c:1,arms:[],dead:1};nodes.push(n);at.push({n,s})}}
  at.sort((a,b)=>a.s-b.s);
  for(let i=1;i<at.length;i++){const A=at[i-1],B=at[i];if(A.n===B.n||B.s-A.s<1)continue;const pts=rnSub(p.pts,A.s,B.s);if(pts.length<2)continue;
   const snap=(i0,n)=>{const q=pts[i0],d=Math.hypot(q[0]-n.x,q[1]-n.y);if(d<1)return;if(d<160)pts[i0]=[n.x,n.y];else i0?pts.push([n.x,n.y]):pts.unshift([n.x,n.y])};
   snap(0,A.n);snap(pts.length-1,B.n);edges.push({a:A.n,b:B.n,pts,road:p,len:lenOf(pts)})}}
 {const seen=new Map();edges.sort((p,q)=>q.road.cw-p.road.cw);   // two roads overlapping end to end make one stretch of road, not two side by side
  for(const e of edges){const k=Math.min(nodes.indexOf(e.a),nodes.indexOf(e.b))+','+Math.max(nodes.indexOf(e.a),nodes.indexOf(e.b));if(seen.has(k)&&Math.abs(seen.get(k).len-e.len)<e.len*.5+300)e.gone=1;else seen.set(k,e)}}
 for(const e of edges)if(!e.gone){e.a.arms.push({edge:e,dir:1});e.b.arms.push({edge:e,dir:-1})}
 // 3. a short stub poking past a junction (a road's last few metres) is not worth driving down
 for(let changed=true;changed;){changed=false;for(const n of nodes)if(n.arms.length===1&&n.arms[0].edge.len<1600){const e=n.arms[0].edge,o=e.a===n?e.b:e.a;
  o.arms=o.arms.filter(a=>a.edge!==e);n.arms=[];e.gone=1;changed=true}}
 NET={roads:R,nodes:nodes.filter(n=>n.arms.length),edges:edges.filter(e=>!e.gone),legs:new Map(),ctl:[]};
 NET.edges.forEach((e,i)=>{e.id=i;e.lanes={}});
 for(const n of NET.nodes){n.id=NET.nodes.indexOf(n);
  for(const a of n.arms){const e=a.edge,pts=a.dir>0?e.pts:e.pts.slice().reverse(),q=along(pts,Math.min(320,e.len/2));a.ang=Math.atan2(q.y-n.y,q.x-n.x);a.road=e.road}
  n.arms.sort((p,q)=>p.ang-q.ang)}
 // 4. what each junction needs
 const major=q=>!q.light&&q.cw>=640;
 const towns=MAIN.towns.map(T=>T.poly);
 const roomFor=n=>{   // a roundabout needs open ground round the junction: no buildings, no other junction close by
  if(n.arms.some(a=>a.road.rail))return false;   // (a tram cannot go round an island)
  if(NET.nodes.some(o=>o!==n&&o.arms.length>1&&Math.hypot(o.x-n.x,o.y-n.y)<3200))return false;
  if(towns.some(P=>inPoly(P,n.x,n.y)||P.some(p=>Math.hypot(p[0]-n.x,p[1]-n.y)<2500))||inGovandi(n.x,n.y))return false;
  if(MAIN.flyover&&Math.abs(n.y-MAIN.flyover.y)<1500&&n.x>MAIN.flyover.x0-1500&&n.x<MAIN.flyover.x1+1500)return false;
  for(let a=0;a<6.28;a+=.15)for(const d of [RN_OUTER*.6,RN_OUTER,RN_OUTER+120]){const x=n.x+Math.cos(a)*d,y=n.y+Math.sin(a)*d;
   if(worldBlocked(x,y,0))return false;if(OBJECTS.some(o=>o.layer>=7.36&&o.layer<9&&inside(x,y,o)&&o.w<3000&&o.h<3000))return false}
  return true};
 for(const n of NET.nodes){const deg=n.arms.length;if(deg<3)continue;
  const big=n.arms.filter(a=>major(a.road)),small=n.arms.filter(a=>!major(a.road));
  if(!small.length&&n.arms.every(a=>a.road.zone==='main')&&roomFor(n))n.ctl='round';
  else if(!small.length)n.ctl='lights';
  else{n.ctl='stop';for(const a of (big.length?small:n.arms))a.stop=1}   // the small road gives way; where all are small, everyone stops
  NET.ctl.push(n)}
 for(const n of NET.ctl)if(n.ctl==='lights'){   // arms facing each other share a green
  let g=0;for(const a of n.arms){if(a.g!==undefined)continue;a.g=g;for(const b of n.arms)if(b.g===undefined&&Math.abs(rnWrap(b.ang-a.ang-Math.PI))<.6)b.g=g;g++}
  n.groups=g;n.green=n.arms.some(a=>a.road.jam)?13:10;n.amber=2.5;n.red=1.5;n.off=r()*60}
 // 5. how far from the middle each arm's stop line is
 for(const n of NET.nodes){const deg=n.arms.length;
  for(const a of n.arms){let d;
   if(n.ctl==='round')d=RN_OUTER+190;
   else if(deg===1)d=60;
   else if(deg===2){const o=n.arms.find(b=>b!==a),bend=Math.abs(rnWrap(o.ang-a.ang-Math.PI));d=bend<.12?20:Math.max(a.road.cw,o.road.cw)*.45}
   else{d=0;for(const b of n.arms){if(b===a)continue;const sn=Math.abs(Math.sin(b.ang-a.ang));if(sn<.35)continue;d=Math.max(d,b.road.cw/2/sn)}d+=200}
   a.r=Math.min(d,a.edge.len*.45)}
  if(deg>2)rnCorners(n);else{for(const a of n.arms)a.kp=a.km=0;if(deg===2){rnElbow(n);const [a,b]=n.arms,o=Math.abs(a.road.lane-b.road.lane)*5;if(!n.elb&&o>60)for(const k of n.arms)k.rd=Math.min(k.edge.len*.45,Math.max(k.r,o))}}}   // rd: where the two are not equally wide, they drift across over a longer way
 // 6. what gets painted: each road skips its markings through a junction; each junction is painted by whoever paints its roads
 for(const q of R){q.gaps=[];if(q.mroad)q.mroad.net=q;else if(q.q)q.q.net=q}
 NET.boxes={};
 for(const n of NET.nodes){const deg=n.arms.length;if(deg<3&&!n.elb)continue;
  for(const a of n.arms){const q=a.road,s=rnProj(q.pts,n.x,n.y).s;const m=a.r+(n.elb?0:30);q.gaps.push([s-m,s+m])}
  n.sys=n.arms.some(a=>a.road.zone==='gov')?'gov':(n.arms.find(a=>a.road.town)||{road:{zone:'main'}}).road.zone;
  n.sty=n.arms.reduce((b,a)=>a.road.cw>b.road.cw?a:b).road.style;
  const m=Math.max(...n.arms.map(a=>a.r))+(n.ctl==='round'?400:300),box={x:n.x-m,y:n.y-m,w:m*2,h:m*2,n};(NET.boxes[n.sys]=NET.boxes[n.sys]||[]).push(box);
  if(n.sys==='main')add({...box,layer:7.345,road:1,draw:()=>rnDrawNode(n)});
  if(n.ctl==='round')fillCircle(n.x,n.y,RN_ISLAND-25,2)}   // the island is kerbed and planted: you walk (or drive) round it
 const ALLR=R;
 // 6b. a town road that runs out at the edge of town ends in a kerbed turning circle, not a flat cut-off; where there's
 // no room for one (buildings either side) the end gets a footpath across it, bollards and a DEAD END sign
 NET.ends=[];
 for(const n of NET.nodes){if(n.arms.length!==1)continue;const a=n.arms[0],q=a.road;if(!q.town)continue;
  const ux=-Math.cos(a.ang),uy=-Math.sin(a.ang),beyond=[n.x+ux*500,n.y+uy*500];
  if(inDharavi(...beyond)||inGovandi(...beyond)||MAIN.slums.some(S=>inPoly(S.poly||S,...beyond)))continue;   // a gate into a slum: the road carries on as its lanes
  if(ALLR.some(o=>o!==q&&rnProj(o.pts,n.x+ux*250,n.y+uy*250).d<o.w/2))continue;   // another road carries straight on from here
  if(MAIN.appaGates&&MAIN.appaGates.some(g=>Math.hypot(g.x-n.x,g.y-n.y)<1500))continue;
  const R=Math.round(q.w*.8);let cx=n.x,cy=n.y,room=false;
  const lat=R-q.w/2+20;
  for(const [o,l] of [[-R*.5,0],[R*.35,0],[R+150,0],[-R*.5,lat],[-R*.5,-lat],[R*.2,lat],[R*.2,-lat]]){cx=n.x+ux*o-uy*l;cy=n.y+uy*o+ux*l;room=true;   // a lopsided bulb where one side is built up   // tuck the bulb into the road's end if it fits, else push it out onto the open ground past it
   const back=[n.x-ux*3000,n.y-uy*3000];
   for(let t=0;t<6.28&&room;t+=.12)for(let d=40;d<=R+30;d+=60){const x=cx+Math.cos(t)*d,y=cy+Math.sin(t)*d;
    if(segDist(x,y,back[0],back[1],n.x+ux*Math.max(o,0),n.y+uy*Math.max(o,0))<q.w/2-20)continue;if(worldBlocked(x,y,0)){room=false;break}}
   if(room&&o>0)for(let d=0;d<o&&room;d+=40)for(const sd of [-1,1])if(worldBlocked(n.x+ux*d-uy*sd*(q.w/2+20),n.y+uy*d+ux*sd*(q.w/2+20),0))room=false;
   if(room)break}
  if(!room){cx=n.x;cy=n.y}
  const E={x:n.x,y:n.y,ux,uy,cx,cy,R,room,q,ext:Math.max(0,(cx-n.x)*ux+(cy-n.y)*uy),cu:(cx-n.x)*ux+(cy-n.y)*uy};NET.ends.push(E);n.end=E;
  if(room){E.rr=(R-q.kerb)*.58;a.r=Math.min(a.edge.len*.45,Math.max(60,E.rr*.5-E.cu+320))}   // they drive round it: rr is the middle of their way
  const hk=q.cw/2+rnKw(q)/2,rk=R-q.kerb,inB=d=>o=>{const p=rnArmPt(n,a,d,o);return Math.hypot(p[0]-cx,p[1]-cy)<rk};
  if(room){for(const [k,o] of [['kp',hk],['km',-hk]]){let d=0;while(d<R*2&&inB(d)(o))d+=10;a[k]=d;if(!d){let e=0;while(e<E.ext+R*.6&&!inB(-e)(o))e+=10;if(e>=E.ext+R*.6)e=E.ext;if(e>20)(E.run=E.run||[]).push([rnArmPt(n,a,0,o),rnArmPt(n,a,-e,o)])}}   // round the turning circle, from one side of the road to the other
   const f=Math.atan2(uy,ux),out=g=>{const x=cx+Math.cos(g)*(rk+9),y=cy+Math.sin(g)*(rk+9),dx=x-n.x,dy=y-n.y;return !(Math.abs(-dx*uy+dy*ux)<q.cw/2&&Math.cos(g-f)<0)};let g0=f,g1=f;while(g0>f-Math.PI&&out(g0-.04))g0-=.04;while(g1<f+Math.PI&&out(g1+.04))g1+=.04;
   E.ring=[];for(let i=0,m=Math.ceil((g1-g0)/.09);i<=m;i++){const g=g0+(g1-g0)*i/m;E.ring.push([cx+Math.cos(g)*(rk+9),cy+Math.sin(g)*(rk+9)])}}
  else{a.kp=a.km=q.kerb;(E.run=[]).push([rnArmPt(n,a,q.kerb,-q.cw/2),rnArmPt(n,a,q.kerb,q.cw/2)])}
  if(room){fillCircle(cx,cy,R,0);if(E.ext)fillCapsule(n.x,n.y,cx,cy,q.w/2,0)}
  const m=R+60;add({x:cx-m,y:cy-m,w:m*2,h:m*2,layer:7.385,road:1,draw:()=>rnDrawEnd(E)})}
 railPlan(R);   // the tracks, their stops and the level crossings (js/railroads.js)
 // 6c. a median stops short of junctions, of the end of its road and of where the road runs into another one
 for(const q of R)if(q.median){const e=[[-1e3,130],[q.len-130,q.len+1e3]];for(const n of NET.nodes)if(n.arms.length===1&&n.arms[0].road===q){const s=rnProj(q.pts,n.x,n.y).s;e.push([s-700,s+700])}q.med=rnPieces(0,q.len,[...[...q.gaps,...(q.rail?q.rail.cuts:[])].map(([u,v])=>[u-q.median/2-15,v+q.median/2+15]),...e]).filter(([u,v])=>v-u>240)}
 // 6d. nobody strolls down the middle of a bend: those who were on the footpath there step back onto it
 for(const p of PEOPLE)if(p.a&&p.b)for(const k of ['a','b'])for(const q of rnTurns(p[k].x,p[k].y)){const e=p[k];const o=q.d<q.h+12&&q.d>q.h-300?q.h+Math.min(45,q.k*.5):0;if(!o)continue;const f=q.d>1?o/q.d:0,x=q.x+(e.x-q.x)*f,y=q.y+(e.y-q.y)*f;if(f&&!worldBlocked(x,y,18))p[k]={...e,x,y}}
 // 7. the vehicles, spread along every lane
 for(const e of NET.edges)for(const dir of [1,-1]){const p=e.road,ln=rnLane(e,dir),L=lenOf(ln);
  const gap=p.sobo?1300:p.zone==='main'?2600:p.zone==='gov'?(p.light?3800:2600):p.style==='blr'?(p.jam?700:1900):p.style==='lux'?3600:3000;
  for(let s=r()*gap*.6;s<L-250;s+=gap*(.75+r()*.7)){const c={i:GOV.cars.length};rnFresh(c,p,r);
   const N=dir>0?e.b:e.a,ain=N.arms.findIndex(a=>a.edge===e&&a.dir===-dir);
   c.leg=rnLeg(N,ain,rnChoose(c,N,ain,r));c.route=c.leg.pts;c.len=c.leg.len;c.s=s;GOV.cars.push(c)}}}
// what drives on a road: autos and bikes on the light ones, taxis and buses in South Bombay, cars and taxis in Appa Heights
const RN_LIGHT=()=>KINDS.filter(k=>k.k==='auto'||k.k==='bike'),RN_POSH=()=>{const f=KINDS.filter(k=>k.k==='car'||k.k==='taxi'||k.k==='bike');return [...f,...f.filter(k=>k.k==='car')]};   // Appa Heights: cars (twice as likely), taxis and bikes
const RN_SOBO=()=>['taxi','taxi','taxi','bus','bus','car','car','bike','truck'].map(k=>KINDS.find(q=>q.k===k));   // South Bombay: no autos allowed, black-and-yellow taxis everywhere, red BEST buses
const rnKinds=p=>p.zone==='fort'||p.sobo?RN_SOBO():p.light?RN_LIGHT():p.style==='lux'?RN_POSH():KINDS;
const RN_COLS=['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a','#d4b106','#5b6770','#8a1f2b'];
function rnFresh(c,p,r=Math.random){const kinds=rnKinds(p),K=kinds[Math.floor(r()*kinds.length)];   // a brand-new vehicle (in place of whatever c was), for road p
 for(const k of ['mod','tuk','livery','blr','wrecked','burnt','fuse','blastAt','wreckAt','stuck','honk','braking','goLeg','waitAt','offT','life','back','brT'])delete c[k];
 Object.assign(c,{...K,v:K.v*(.85+r()*.3),col:RN_COLS[Math.floor(r()*RN_COLS.length)],zone:p.zone,road:p,hp:100});
 if((c.k==='car'||c.k==='bike')&&(((save.jobs||{}).salim||0)>=2||((save.heist||{}).stage||0)>=1)&&r()<(c.k==='bike'?(p.style==='lux'?.35:.06):(p.style==='lux'?.2:.02)))modCar(c,r);   // only once Salim has asked you for one (js/jobs.js). Cars: 1 in 50 (1 in 5 in Appa Heights); bikes: 3 in 50 (about 1 in 3 there)
   // very rarely a modded car or bike: someone's pride and joy (in rich Appa Heights, about one car in three)
 if(c.k==='bike'&&!c.mod&&r()<.3){c.tuk=1;c.col=['#2a9d8f','#e76f51','#e9c46a','#8a3ffc','#2f9d44','#d62f5a'][Math.floor(r()*6)]}   // about one bike in three is a tuk tuk (the three-wheeler from FILMI MOTORS, js/dealer.js)
 c.cur=c.v*.8;   // how fast it is going just now
 if(p.style==='blr'){c.blr=1;if(c.k==='bus'&&p.zone==='blr')c.livery=['#1f5fa8','#3a7ad0','BMTC']}
 return c}
// ---------- keeping the traffic fresh ----------
// Out of sight, every vehicle eventually turns off and another takes its place: after a while off screen it is swapped
// for a new one that suits the road (with the same small chance of being modded). A car that has been stuck in a jam
// off screen for a while is lifted out and put down somewhere clear on another road, so jams never set solid.
const RECYCLE={swapped:0,unjammed:0};
const rnOffView=(p,m=700)=>V3.on?!V3.inView(p.x,p.y):Math.abs(p.x-camX-W/2)>W/2+m||Math.abs(p.y-camY-H/2)>H/2+m;
function rnSpot(c,grid,CELL2){   // somewhere clear on a random lane, out of sight: [leg, s] or null
 for(let t=0;t<12;t++){const e=NET.edges[Math.floor(Math.random()*NET.edges.length)],dir=Math.random()<.5?1:-1,ln=rnLane(e,dir),L=lenOf(ln);if(L<600)continue;
  const N=dir>0?e.b:e.a,ain=N.arms.findIndex(a=>a.edge===e&&a.dir===-dir);if(ain<0)continue;
  const leg=rnLeg(N,ain,rnChoose(c,N,ain)),s0=200+Math.random()*(L-500),q=along(leg.pts,s0);if(!rnOffView(q,1200))continue;
  const ci=Math.floor(q.x/CELL2),cj=Math.floor(q.y/CELL2);let clear=true;
  for(let i=ci-1;i<=ci+1&&clear;i++)for(let j=cj-1;j<=cj+1&&clear;j++)for(const m of grid.get(i*4096+j)||[])if(Math.hypot(TG.x[m]-q.x,TG.y[m]-q.y)<700){clear=false;break}
  if(clear)return[leg,s0,e.road]}return null}
function rnRecycle(c,dt,p,grid,CELL2){if(c.fuse||c.coming||c.free)return;
 if(!rnOffView(p)){c.offT=0;return}c.offT=(c.offT||0)+dt;c.life??=30+Math.random()*60;
 if((c.stuck||0)>10&&c.offT>8){const sp=rnSpot(c,grid,CELL2);if(sp){const [leg,s0,road]=sp;rnFresh(c,road);c.leg=leg;c.route=leg.pts;c.len=leg.len;c.s=s0;RECYCLE.unjammed++}return}   // stuck in a jam: lifted out
 if(c.offT>c.life){const road=c.road||(c.leg&&c.leg.node.arms[c.leg.ain].road);if(!road)return;const v=c.cur;rnFresh(c,road);if(v!=null)c.cur=Math.min(c.cur,v);RECYCLE.swapped++}}   // turned off; a new one in its place
function rnLane(e,dir){let ln=e.lanes[dir];if(ln)return ln;   // one direction's lane along an edge, from stop line to stop line
 const from=dir>0?e.a:e.b,to=dir>0?e.b:e.a,af=from.arms.find(a=>a.edge===e&&a.dir===dir),at=to.arms.find(a=>a.edge===e&&a.dir===-dir);
 const pts=dir>0?e.pts:e.pts.slice().reverse();let r0=af?af.rd||af.r:0,r1=at?at.rd||at.r:0;if(r0+r1>e.len-60){const k=(e.len-60)/(r0+r1);r0*=k;r1*=k}
 if(e.road.rail&&e.road.rail.spans.length){const q=e.road,a=rnProj(q.pts,...e.pts[0]).s,b=rnProj(q.pts,...e.pts[e.pts.length-1]).s;ln=dir>0?railOffset(q,q.lane,a+r0,b-r1):railOffset(q,-q.lane,a+r1,b-r0).reverse()}   // round the stops of the street railway
 else ln=rnOffset(rnSub(pts,r0,e.len-r1),e.road.lane);let sharp=0;for(let i=1;i<ln.length-1;i++)sharp=Math.max(sharp,Math.abs(rnWrap(Math.atan2(ln[i+1][1]-ln[i][1],ln[i+1][0]-ln[i][0])-Math.atan2(ln[i][1]-ln[i-1][1],ln[i][0]-ln[i-1][0]))));
 if(sharp>.2)ln=roundRoute(ln,700);return e.lanes[dir]=ln}
function rnChoose(c,N,ain,rand=Math.random){   // which way to go at a junction: mostly straight on, never back the way it came unless it has to
 const lightK=c.k==='auto'||c.k==='bike',inA=N.arms[ain];let opts=[];
 N.arms.forEach((a,j)=>{if(j===ain||(a.road.light&&!lightK))return;const turn=Math.abs(rnWrap(a.ang-inA.ang-Math.PI));opts.push({j,w:turn<.5?3:1,a})});
 const home=opts.filter(o=>o.a.road.zone===c.zone);if(home.length&&rand()<.85)opts=home;
 if(!opts.length)return ain;let t=rand()*opts.reduce((s,o)=>s+o.w,0);for(const o of opts){t-=o.w;if(t<=0)return o.j}return opts[opts.length-1].j}
function rnLeg(N,ain,aout){const key=N.id+':'+ain+':'+aout;let L=NET.legs.get(key);if(L)return L;
 const A=N.arms[ain],B=N.arms[aout],inL=rnLane(A.edge,-A.dir),outL=rnLane(B.edge,B.dir);
 const p0=inL[inL.length-1],h0=Math.atan2(p0[1]-inL[inL.length-2][1],p0[0]-inL[inL.length-2][0]),p3=outL[0],h1=Math.atan2(outL[1][1]-p3[1],outL[1][0]-p3[0]);
 let turn;
 if(N.ctl==='round'){const la=A.road.lane,lb=B.road.lane,ai=A.ang+Math.asin(Math.min(.9,la/RN_RING)),ao=B.ang-Math.asin(Math.min(.9,lb/RN_RING));
  let sw=((ao-ai)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);if(sw<.4)sw+=Math.PI*2;
  const E=[N.x+Math.cos(ai)*RN_RING,N.y+Math.sin(ai)*RN_RING],X=[N.x+Math.cos(ai+sw)*RN_RING,N.y+Math.sin(ai+sw)*RN_RING],dE=Math.hypot(E[0]-p0[0],E[1]-p0[1]),dX=Math.hypot(X[0]-p3[0],X[1]-p3[1]);
  turn=rnBez(p0,h0,E,ai+Math.PI/2,dE*.45);const n=Math.ceil(sw/.12);for(let i=1;i<n;i++){const g=ai+sw*i/n;turn.push([N.x+Math.cos(g)*RN_RING,N.y+Math.sin(g)*RN_RING])}
  turn.push(...rnBez(X,ai+sw+Math.PI/2,p3,h1,dX*.45));turn=turn.filter((p,i)=>!i||Math.hypot(p[0]-turn[i-1][0],p[1]-turn[i-1][1])>.5);L={entry:E}}
 else if(ain===aout&&N.end&&N.end.room){const {cx,cy,rr,ux,uy}=N.end,f=Math.atan2(uy,ux),g0=f-Math.PI*2/3,sw=Math.PI*4/3,on=g=>[cx+Math.cos(g)*rr,cy+Math.sin(g)*rr],E=on(g0),X=on(g0+sw);   // round the turning circle and back
  turn=rnBez(p0,h0,E,g0+Math.PI/2,Math.hypot(E[0]-p0[0],E[1]-p0[1])*.42);for(let i=1,n=Math.ceil(sw/.11);i<n;i++)turn.push(on(g0+sw*i/n));turn.push(...rnBez(X,g0+sw+Math.PI/2,p3,h1,Math.hypot(X[0]-p3[0],X[1]-p3[1])*.42));L={}}
 else if(N.elb){const c=rnWrap(B.ang-A.ang-Math.PI),t=Math.abs(c),r=N.elb.T/Math.tan(Math.max(t,.02)/2)+A.road.lane*(c>0?1:-1);turn=rnBez(p0,h0,p3,h1,t<.1?N.elb.T*.7:4/3*Math.tan(t/4)*r);L={}}   // round a bend, keeping to its own side
 else{const d=Math.hypot(p3[0]-p0[0],p3[1]-p0[1]);turn=rnBez(p0,h0,p3,h1,ain===aout?Math.max(280,A.road.lane*1.7):d*.42);L={}}
 const pts=rnSpeeds([...inL,...turn.slice(1)]);
 const dh=ain===aout?1:rnWrap(B.ang-A.ang-Math.PI);
 Object.assign(L,{pts,inL,outL,len:lenOf(pts),stopS:lenOf(inL),node:N,ain,aout,turn:dh<-.45?-1:dh>.45?1:0,sf:A.edge.road.style==='blr'?.6:A.edge.road.light&&A.edge.road.zone==='gov'?.8:1});
 if(N.rx||A.edge.road.mid)railLeg(L);   // does it cross the tracks?
 NET.legs.set(key,L);return L}
function rnNext(c){const L=c.leg,B=L.node.arms[L.aout],e=B.edge,dir=B.dir,N=dir>0?e.b:e.a,ain=N.arms.findIndex(a=>a.edge===e&&a.dir===-dir);return rnLeg(N,ain,rnChoose(c,N,ain))}
function rnLight(N,g){const T=N.green+N.amber+N.red,tt=(ROADT+N.off)%(T*N.groups),slot=Math.floor(tt/T),w=tt-slot*T;return slot!==g?'r':w<N.green?'g':w<N.green+N.amber?'a':'r'}
function rnMayGo(c,L,dS){const N=L.node,A=N.arms[L.ain];   // may this driver go on past the stop line?
 if(N.ctl==='lights'){const s=rnLight(N,A.g);return s==='g'||(s==='a'&&(c.cur||0)**2/1500>dS-c.l/2-30)}   // on amber: only if he could not stop any more
 if(c.goLeg===L||(N.ctl==='stop'&&!A.stop))return true;   // cleared already, or on the main road
 if(dS-c.l/2>80){c.waitAt=0;return false}   // still rolling up to the line
 if(!c.waitAt)c.waitAt=ROADT;const w=ROADT-c.waitAt;
 if(N.ctl==='stop'&&w<.9)return false;   // a full stop first
 const clear=N.ctl==='round'?!N.ins.some(q=>Math.hypot(q.x-L.entry[0],q.y-L.entry[1])<950):N.busy===0&&N.near===0;
 if((clear&&ROADT-(N.lastGo||-9)>.8)||w>7){c.goLeg=L;N.lastGo=ROADT;c.waitAt=0;return true}return false}
// ---------- how they drive ----------
// Both axles stay on the lane and the body points from the back one to the front one, so a car swings into a turn and out
// of it bit by bit (a bus more slowly than a bike), the way yours does. c.cur is how fast it is going just now: that
// takes time to build up and time to lose, so they pull away, ease up to a red light and queue up behind each other.
const RP={x:0,y:0,i:1,rem:0};
function rnAt(path,d){if(!path._c)along(path,0);const c=path._c;let lo=1,hi=path.length-1;while(lo<hi){const m=(lo+hi)>>1;if(c[m]<d)lo=m+1;else hi=m}   // like along(), into RP
 const a=path[lo-1],b=path[lo],q=(d-c[lo-1])/(c[lo]-c[lo-1]||1);RP.x=a[0]+(b[0]-a[0])*q;RP.y=a[1]+(b[1]-a[1])*q;RP.i=lo;RP.rem=c[lo]-d}
function rnPoint(c,s){const L=c.leg,b=c.back;if(s>L.len)rnAt(L.outL,s-L.len);else if(s<0&&b&&b.outL===L.inL)rnAt(b.pts,b.len+s);else rnAt(L.pts,s)}   // a point on his way: also just past the end of this leg, or still on the last one
function rnPose(c){const b=c.l*.3,s=c.s;rnPoint(c,s-b);const x0=RP.x,y0=RP.y;rnPoint(c,s+b);const x1=RP.x,y1=RP.y,on=s+b<=c.leg.len,i=on?RP.i:c.leg.pts.length-1,rem=on?RP.rem:0;
 let x=(x0+x1)/2,y=(y0+y1)/2;if(c.l>600){rnPoint(c,s);x=(x+RP.x)/2;y=(y+RP.y)/2}   // a long one swings wide, or its side would be on the footpath
 return{x,y,ang:Math.atan2(y1-y0,x1-x0),i,rem}}
const RN_PULL={bike:380,auto:260,car:300,taxi:300,truck:160,bus:150},RN_BRAKE=430,RN_HARD=1700;   // pulling away, braking for something he saw coming, and stamping on it
function roadTraffic(dt){if(!GOV||!NET)return;ROADT+=dt;const cars=GOV.cars;
 const CELL2=TG.CELL,due=trafficTick%3===0||TG.cars!==cars||TG.n!==cars.length||performance.now()-TG.at>200,grid=due?trafficGrid(cars):TG.grid,X=TG.x,Y=TG.y;   // who is where (js/vehicles.js), so each car only looks at the cars near it
 if(due){for(const N of NET.ctl){N.busy=0;N.near=0;N.ins=[]}
  for(const c of cars){const L=c.leg;if(!L||!L.node.ctl)continue;const dS=L.stopS-c.s;   // who is in each junction, and who is coming along the main road
   if(dS<0){L.node.busy++;L.node.ins.push(carPos(c))}else if(dS<800&&!L.node.arms[L.ain].stop&&!c.wrecked)L.node.near++}}
 trafficTick++;const cx=camX+W/2,cy=camY+H/2,wide=V3.on,x2=wide?26000:9000,y2=wide?26000:8000,x1=wide?14000:3500,y1=wide?14000:3000,count=cars.length;
 for(let n=0;n<count;n++){let dt1=dt;
  const fx0=Math.abs(X[n]-cx),fy0=Math.abs(Y[n]-cy);
  if(fx0>x2||fy0>y2){if((n+trafficTick)%16)continue;dt1=dt*16}else if(fx0>x1||fy0>y1){if((n+trafficTick)%4)continue;dt1=dt*4}   // off screen: less often, in bigger steps
  const c=cars[n];if(!c)break;const p=carPos(c);   // (someone may have been taken out of the traffic meanwhile)
  rnRecycle(c,dt1,p,grid,CELL2);
  const fx=Math.cos(p.ang),fy=Math.sin(p.ang),L=c.leg,top=c.v*(L?L.sf:1),was=c.cur??top;
  let want=c.wrecked?0:top*rnLimit(c.route,p.i,p.rem??0),need=c.wrecked?900:0,room=1e9,blocked=false;
  // something ahead: gap pixels of clear road left before it, and it is doing v itself
  const slow=(gap,v)=>{const u=gap>0?v+Math.sqrt(2*RN_BRAKE*gap):v*.7;if(u<want)want=u;if(was>v)need=Math.max(need,gap>0?(was-v)*(was-v)/2/Math.max(gap,12):Math.min(RN_HARD,(was-v)*9));room=Math.min(room,Math.max(0,gap+v*dt1))};
  const ahead=(qx,qy,gap,half)=>{const dx=qx-p.x,dy=qy-p.y,f=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);return f>0&&f<gap&&side<half};
  const look=was*was/(2*RN_BRAKE)+110+(dt1>dt?was*dt1:0),mine=(o,ang,v)=>Math.max(0,v*Math.cos(ang-p.ang));   // how far on he has to look, and how fast someone else is going his way
  const forMe=stopsForYou(c,ahead);   // stop for you, if he sees you in time (js/vehicles.js)
  if(area==='dharavi'){const dx=P.x-p.x,dy=P.y-p.y,f=dx*fx+dy*fy;if(f>0&&f<look+900){const side=Math.abs(-dx*fy+dy*fx);
   if(driving){if(side<(c.w+driving.w)/2+10)slow(f-(c.l+driving.l)/2-110,mine(driving,driving.ang,driving.v0||0))}
   else if(side<c.w/2+R+10&&(forMe||f>c.l/2+R+170))slow(f-c.l/2-R-100,0)}}
  for(const o of PARKED){const q=vPos(o),dx=q.x-p.x,dy=q.y-p.y;if(Math.abs(dx)>1500||Math.abs(dy)>1500)continue;const f=dx*fx+dy*fy,g=f-(c.l+o.l)/2;   // and for anything parked in the road
   if(f>0&&g<look&&Math.abs(-dx*fy+dy*fx)<(c.w+o.w)/2+20){slow(g-70,mine(o,q.ang,o.v0||0));if(g<90)blocked=true}}
  {const ci=Math.floor(p.x/CELL2),cj=Math.floor(p.y/CELL2);
   for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++)for(const m of grid.get(i*4096+j)||[]){if(m===n)continue;const ax=X[m]-p.x,ay=Y[m]-p.y;if(ax*fx+ay*fy<-60||Math.abs(ax)>1500||Math.abs(ay)>1500)continue;
    const o=cars[m],M=o.leg;if(L&&M&&M!==L&&M.node===L.node&&M.aout===L.aout&&c.s>L.stopS-40&&o.s>M.stopS-40&&!o.wrecked){const d=c.len-c.s-o.len+o.s;if(d>0||!d&&c.i>o.i){slow(d-(c.l+o.l)/2-50,o.cur||0);continue}}   // two of them turning into the same road: whoever is nearest it goes first
    const q=carPos(o),dx=q.x-p.x,dy=q.y-p.y,f=dx*fx+dy*fy,g=f-(c.l+o.l)/2,half=(c.w+o.w)/2+20;if(f<=0||g>=look)continue;
    const side=Math.abs(-dx*fy+dy*fx),turn=Math.abs(rnWrap(q.ang-p.ang));
    if(g<90){if(side>=half)continue;
     if((c.stuck||0)>4&&c.i<o.i&&(o.stuck||0)>4)continue;   // two drivers nose to nose, each waiting for the other: the first one goes
     if(turn<.8||c.i>o.i){slow(g-70,turn<.8?mine(o,q.ang,o.wrecked?0:o.cur||0):0);blocked=true}continue}   // queue behind cars going your way; at a crossing the later car gives way
    if(turn>.8||side>700)continue;   // further on: only someone going the same way, and only if he is on the way I am going
    if(L){rnPoint(c,Math.min(c.s+f,L.len+1500));if(Math.hypot(RP.x-q.x,RP.y-q.y)>=half)continue}else if(side>=half)continue;
    slow(g-70,mine(o,q.ang,o.wrecked?0:o.cur||0))}}
  let hold=1e9;
  if(L&&L.node.ctl&&!c.wrecked){const dS=L.stopS-c.s;if(dS>0&&dS<1400&&!rnMayGo(c,L,dS)){hold=L.stopS-c.l/2-30;slow(hold-c.s,0)}}   // easing up to the stop line, and never past it
  if(L&&L.rx&&L.rx.length&&!c.wrecked)hold=railHold(c,L,hold,slow,room,want);   // a level crossing: wait for the train, and never stop on the track
  let cur=was;if(want<was)cur=Math.max(want,was-Math.max(480,Math.min(RN_HARD,need*1.25))*dt1);else cur=Math.min(want,was+(RN_PULL[c.k]||280)*(1-.5*Math.min(1,was/top))*dt1);
  if(want<14&&cur<14)cur=0;c.cur=cur;
  c.stuck=blocked&&!forMe&&cur<30?(c.stuck||0)+dt1:0;c.honk=forMe&&!c.wrecked&&cur<60;
  c.brT=(was-cur)/dt1>130||cur<14&&want<60?.25:(c.brT||0)-dt1;c.braking=!c.wrecked&&c.brT>0;
  if(cur>0){c.s=Math.max(c.s,Math.min(hold,c.s+Math.min(cur*dt1,dt1>dt?room:1e9)));if(cur>60&&Math.abs(p.x-P.x)<1500&&Math.abs(p.y-P.y)<1500)carHits(c)}
  for(let g=0;c.s>c.len&&g<6;g++){if(!L){c.s=0;break}c.s-=c.len;const b=c.leg;c.leg=rnNext(c);c.back=b;c.route=c.leg.pts;c.len=c.leg.len;c.goLeg=null;c.waitAt=0}
  const q=carPos(c);X[n]=q.x;Y[n]=q.y}}

// ---------- the lights, the signs and the fountain (drawn every frame, over the traffic) ----------
function roadFurniture(t){if(V3.recording)return V3.live.furniture(t);if(!NET)return;const v={l:camX-600,r:camX+W+600,t:camY-600,b:camY+H+600};
 for(const n of NET.ctl){if(n.x<v.l-1200||n.x>v.r+1200||n.y<v.t-1200||n.y>v.b+1200)continue;
  if(n.ctl==='round'){for(let i=0;i<22;i++){const q=(t*.9+i/22)%1,g=i*2.4+Math.floor(t*.9+i/22)*1.3,rr=12+q*95;gd(n.x+Math.cos(g)*rr,n.y+Math.sin(g)*rr-Math.sin(q*Math.PI)*40,7+4*(1-q),`rgba(225,240,250,${.75*(1-q)})`)}
   gd(n.x,n.y,22,'rgba(240,250,255,.9)');continue}
  for(const a of n.arms){const q=a.road,h=q.cw/2;
   if(n.ctl==='lights'){const pole=rnArmPt(n,a,a.r+20,h+55),head=rnArmPt(n,a,a.r+20,q.lane+10),st=rnLight(n,a.g);
    gl([[pole[0]+18,pole[1]+24],[head[0]+18,head[1]+24]],'rgba(0,0,0,.22)',12);gd(pole[0]+16,pole[1]+20,20,'rgba(0,0,0,.25)');
    gl([pole,head],'#3b3f43',12,'round');gd(pole[0],pole[1],17,'#2c2f33');gd(pole[0],pole[1],9,'#55595e');
    G.save();G.translate(head[0],head[1]);G.rotate(a.ang+Math.PI/2);G.fillStyle='#17181a';G.beginPath();G.roundRect(-74,-28,148,56,14);G.fill();
    gr(-74,24,148,8,'#d4ae3e');   // the hood's yellow edge, facing the traffic
    [['r',-44,'#ff3b2f','#4a1512'],['a',0,'#ffb21f','#4a3510'],['g',44,'#2fe07a','#103a22']].forEach(([k,x0,on,off])=>{const lit=st===k||(k==='a'&&st==='a');
     if(lit){const gw=G.createRadialGradient(x0,0,0,x0,0,90);gw.addColorStop(0,on+'aa');gw.addColorStop(1,on+'00');G.fillStyle=gw;G.beginPath();G.arc(x0,0,90,0,7);G.fill()}
     G.fillStyle=lit?on:off;G.beginPath();G.arc(x0,0,17,0,7);G.fill();if(lit){G.fillStyle='rgba(255,255,255,.55)';G.beginPath();G.arc(x0-5,-5,6,0,7);G.fill()}});
    G.restore()}
   else if(a.stop){const p=rnArmPt(n,a,a.r+10,h+60);if(p[0]<v.l||p[0]>v.r||p[1]<v.t||p[1]>v.b)continue;   // a stop sign at the kerb
    gl([[p[0],p[1]],[p[0]+22,p[1]+30]],'rgba(0,0,0,.25)',8);gd(p[0]+26,p[1]+34,30,'rgba(0,0,0,.2)');gl([[p[0],p[1]+46],[p[0],p[1]]],'#8a8d90',8);
    const oct=r0=>[...Array(8).keys()].map(i=>{const g=Math.PI/8+i*Math.PI/4;return[p[0]+Math.cos(g)*r0,p[1]+Math.sin(g)*r0]});
    gp(oct(40),'#f4f1ea');gp(oct(35),'#c62828');gt('STOP',p[0],p[1]+8,22,'#fff')}}}
 if(typeof lampsDraw==='function')lampsDraw()}   // the street lamps (js/daynight.js)

// ---------- the vehicles, seen from above (local frame: +x is forward, +y is the driver's right) ----------
function rnShade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=k<0?0:255,t=Math.abs(k);
 return`rgb(${Math.round(r+(f-r)*t)},${Math.round(g+(f-g)*t)},${Math.round(b+(f-b)*t)})`}
function rnRR(x,y,w,h,r,col){G.beginPath();G.roundRect(x,y,w,h,r);G.fillStyle=col;G.fill()}
function rnPoly(pts,col){G.beginPath();pts.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.fillStyle=col;G.fill()}
function rnRound(l,w,r){const g=G.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.22,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(255,255,255,.07)');g.addColorStop(.78,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.32)');
 G.beginPath();G.roundRect(-l/2,-w/2,l,w,r);G.fillStyle=g;G.fill()}   // the curve of the panels: dark at the sides, a sheen down the middle
function rnGlass(pts){rnPoly(pts,'#22303a');const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),g=G.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));
 g.addColorStop(0,'rgba(170,210,230,.45)');g.addColorStop(.45,'rgba(170,210,230,.08)');g.addColorStop(.55,'rgba(255,255,255,.22)');g.addColorStop(.7,'rgba(170,210,230,.05)');g.addColorStop(1,'rgba(0,0,0,0)');rnPoly(pts,g)}
function rnLamps(c,l,w,inset,y0){const now=performance.now(),blink=Math.floor(now/380)%2===0;   // headlamps, tail lamps, and the indicator if it is about to turn
 for(const sg of [-1,1]){rnRR(l/2-inset-10,sg*y0-14,14,28,5,'#fff6d2');rnRR(-l/2+inset-4,sg*y0-15,12,30,4,c.braking?'#ff2a1a':'#8f1d16');
  if(c.braking){const g=G.createRadialGradient(-l/2,sg*y0,0,-l/2,sg*y0,60);g.addColorStop(0,'rgba(255,40,20,.45)');g.addColorStop(1,'rgba(255,40,20,0)');G.fillStyle=g;G.beginPath();G.arc(-l/2,sg*y0,60,0,7);G.fill()}}
 const L=c.leg;if(L&&L.turn&&blink&&!c.wrecked&&c.s>L.stopS-900){const sg=L.turn;for(const x0 of [l/2-inset-4,-l/2+inset+2]){G.fillStyle='rgba(255,170,20,.35)';G.beginPath();G.arc(x0,sg*(w/2-8),34,0,7);G.fill();rnRR(x0-9,sg*(w/2-8)-9,18,18,6,'#ffb020')}}}
function rnTint(hex,k){const n=parseInt(hex.slice(1),16),f=v=>Math.round(k<0?v*(1+k):v+(255-v)*k);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}   // lighter (k>0) or darker (k<0)
function rnWheels(l,w,xs,len=58,th=24){for(const x0 of xs)for(const sg of [-1,1])rnRR(x0-len/2,sg*(w/2-th/2+4)-th/2,len,th,6,'#121214')}
function vehicleModel(c,l,w){if(V3.painting)return;if(V3.recording)return V3.live.model(c,l,w);const k=c.k;
 if(c.mod&&!c.wrecked){const M=modOf(c),g=G.createRadialGradient(0,0,w*.3,0,0,l*.62),a=(c.mod.b?.75:.45)+.12*Math.sin(performance.now()/260+(c.i||0));g.addColorStop(0,M.glow+a+')');g.addColorStop(1,M.glow+'0)');G.fillStyle=g;G.beginPath();G.ellipse(0,0,l*.66,c.mod.b?w*1.7:w*1.05,0,0,7);G.fill()}   // neon underglow
 G.save();G.translate(14,20);if(c.tuk)rnRR(-l/2,-w*.66,l*.8,w*1.32,18,'rgba(0,0,0,.28)');else rnRR(-l/2,-w/2,l,w,k==='bike'?30:w*.3,'rgba(0,0,0,.28)');G.restore();   // the shadow (a tuk tuk's roof is wider than the bike under it)
 if(k==='auto'){   // an auto rickshaw: one wheel in front, the black-and-yellow canopy, a green nose
  rnWheels(l,w,[-l*.3],50,22);rnRR(l/2-60,-11,46,22,6,'#121214');
  rnPoly([[l/2,-w*.2],[l/2-10,-w*.32],[l*.12,-w*.46],[-l/2+8,-w/2+2],[-l/2+8,w/2-2],[l*.12,w*.46],[l/2-10,w*.32],[l/2,w*.2]],'#1f3d2a');   // the body, Mumbai green
  rnPoly([[l/2-4,-w*.14],[l*.2,-w*.3],[l*.2,w*.3],[l/2-4,w*.14]],'#2c5c3c');gd(l/2-8,0,13,'#fff6d2');
  rnRR(-l/2+2,-w/2+4,l*.74,w-8,30,'#1c1b20');rnRR(-l/2+8,-w/2+10,l*.7-6,w-20,26,'#f2c218');   // the canopy, its black hood edge
  for(const x0 of [-l*.28,-l*.12,l*.04])gl([[x0,-w/2+12],[x0,w/2-12]],'rgba(120,80,0,.35)',5);
  rnRound(l*.74,w-8,30);rnGlass([[l*.26,-w*.34],[l*.36,-w*.24],[l*.36,w*.24],[l*.26,w*.34]]);
  rnRR(-l/2,-w*.3,10,w*.6,4,c.braking?'#ff2a1a':'#8f1d16');return}
 if(k==='bike'&&c.tuk){const cl=c.col||'#2a9d8f',dk=rnTint(cl,-.38),lt=rnTint(cl,.35),hw=w*.62,rx=-l/2,fx=l*.27;   // a tuk tuk: three wheels, a painted tub, a soft-top roof with a fringe
  for(const sg of [-1,1])rnRR(-l*.33-17,sg*hw-9,34,18,6,'#121214');rnRR(l/2-42,-8,32,16,6,'#121214');   // two wheels at the back, one in front
  rnPoly([[l/2-4,-w*.15],[l*.36,-w*.3],[l*.12,-hw+6],[rx+4,-hw+4],[rx+4,hw-4],[l*.12,hw-6],[l*.36,w*.3],[l/2-4,w*.15]],dk);   // the tub, wide at the back and narrowing to the nose
  rnPoly([[l/2-9,-w*.1],[l*.35,-w*.24],[l*.13,-hw+11],[rx+8,-hw+9],[rx+8,hw-9],[l*.13,hw-11],[l*.35,w*.24],[l/2-9,w*.1]],cl);
  rnPoly([[l/2-14,-w*.05],[l*.36,-w*.13],[l*.3,w*.0],[l*.36,w*.13],[l/2-14,w*.05]],lt);   // a shine along the nose
  gl([[l*.34,-w*.44],[l*.34,w*.44]],'#2a2a2e',6,'round');for(const sg of [-1,1]){gl([[l*.34,sg*w*.44],[l*.39,sg*w*.52]],'#2a2a2e',3,'round');gd(l*.39,sg*w*.53,5,'#c8ccd0')}   // handlebars and mirrors
  gd(l/2-8,0,10,'#c8ccd0');gd(l/2-8,0,7,'#fff6d2');   // the headlamp in its chrome ring
  rnGlass([[fx-2,-w*.5],[fx+12,-w*.38],[fx+16,0],[fx+12,w*.38],[fx-2,w*.5]]);   // the windscreen
  rnRR(rx-3,-hw-4,fx-rx+3,hw*2+8,16,'#17161a');rnRR(rx+1,-hw,fx-rx-3,hw*2,13,cl);   // the roof
  G.save();G.translate((rx+fx)/2,0);rnRound(fx-rx-3,hw*2,13);G.restore();
  rnRR(rx+10,-hw*.62,fx-rx-24,hw*.4,10,'rgba(255,255,255,.16)');   // the light catching the top of it
  for(let i=1;i<4;i++){const x0=rx+(fx-rx)*i/4;gl([[x0,-hw+3],[x0,hw-3]],'rgba(0,0,0,.22)',4);gl([[x0+3,-hw+5],[x0+3,hw-5]],'rgba(255,255,255,.12)',2)}   // the hoops under the canvas
  for(const sg of [-1,1]){gr(rx+6,sg*hw-(sg>0?5:0),fx-rx-14,5,'#f2c218');for(let x0=rx+12;x0<fx-8;x0+=12){G.fillStyle=(x0/12|0)%2?'#e23a2e':'#fff4d6';G.beginPath();G.arc(x0,sg*(hw+1),3.4,0,7);G.fill()}}   // gold trim and a red-and-white fringe down each side
  gl([[rx-2,-hw*.6],[rx-2,hw*.6]],'#c8ccd0',4,'round');for(const sg of [-1,1])rnRR(rx-5,sg*hw*.72-6,7,12,2,c.braking?'#ff2a1a':'#8f1d16');   // the back bumper and tail lamps
  if(c.braking)for(const sg of [-1,1]){const g=G.createRadialGradient(rx,sg*hw*.72,0,rx,sg*hw*.72,40);g.addColorStop(0,'rgba(255,40,20,.4)');g.addColorStop(1,'rgba(255,40,20,0)');G.fillStyle=g;G.beginPath();G.arc(rx,sg*hw*.72,40,0,7);G.fill()}
  return}
 if(k==='bike'){rnRR(-l/2,-12,58,24,8,'#121214');rnRR(l/2-56,-11,54,22,8,'#121214');   // a motorbike: tyres, tank, seat, bars, and whoever is riding it
  rnRR(-l/2+40,-14,l-90,28,12,'#2a2a2e');rnRR(l*.04,-17,l*.22,34,14,c.col||'#c0392b');rnRR(-l*.26,-13,l*.28,26,10,'#17161a');
  gl([[l*.3,-w/2-8],[l*.3,w/2+8]],'#3a3d42',8,'round');gd(l/2-4,0,10,'#fff6d2');rnRR(-l/2-2,-7,8,14,3,c.braking?'#ff2a1a':'#8f1d16');
  if(c.mod)rnModBike(c,l,w);if(!c.empty){const M=c.mod&&modOf(c);person(-l*.05,0,0,{shirt:M?M.col:c.shirt||'#e8d6a8',hair:M?'#141414':'#17110d',v:0,ph:0},0,false);if(M){gd(-l*.05+2,0,14,'#141414');gl([[-l*.05-6,-8],[-l*.05+10,-8]],M.stripe,4)}}return}   // a modded bike's rider: a jacket to match, a black helmet with a stripe
 if(k==='bus'){const lv=c.livery||['#b5322a','#d14a3a','BEST'];rnWheels(l,w,[l*.3,-l*.28],90,28);   // a BEST bus (BMTC in Bengaluru)
  rnRR(-l/2,-w/2,l,w,34,lv[0]);rnRR(-l/2+14,-w/2+14,l-28,w-28,24,lv[1]);rnRR(-l/2+14,-w/2+14,l-28,16,8,'#efe6cf');rnRR(-l/2+14,w/2-30,l-28,16,8,'#efe6cf');   // cream band along each side
  rnGlass([[l/2-70,-w/2+20],[l/2-14,-w/2+30],[l/2-14,w/2-30],[l/2-70,w/2-20]]);rnRR(l/2-112,-w*.32,34,w*.64,6,'#1b1b1d');G.save();G.translate(l/2-95,0);G.rotate(Math.PI/2);gt(lv[2],0,7,20,'#ffb020');G.restore();   // windscreen, the destination board
  for(const x0 of [l*.12,-l*.22]){rnRR(x0-70,-w*.24,140,w*.48,12,'#9a9a96');rnRR(x0-60,-w*.18,120,w*.36,8,'#b8b8b2');for(let i=-45;i<=45;i+=15)gl([[x0+i,-w*.14],[x0+i,w*.14]],'rgba(0,0,0,.25)',3)}   // AC units on the roof
  gt(lv[2],-l*.05,14,40,'rgba(255,255,255,.35)');rnRound(l,w,34);rnGlass([[-l/2+10,-w*.34],[-l/2+40,-w*.36],[-l/2+40,w*.36],[-l/2+10,w*.34]]);rnLamps(c,l,w,6,w/2-30);return}
 if(k==='truck'){const cab=['#e0782a','#2f6f8f','#c0392b','#d4b106'][(c.i|0)%4],tarp=['#2f5f8f','#6f7f3a','#a8402f','#2f6f8f'][((c.i|0)>>2)%4];rnWheels(l,w,[l*.36,-l*.12,-l*.32],76,28);   // a Tata lorry
  rnRR(-l/2,-w/2,l-170,w,12,'#7a4a24');rnRR(-l/2+14,-w/2+14,l-198,w-28,8,tarp);   // the wooden body, and the tarpaulin lashed over the load
  for(let x0=-l/2+60;x0<l/2-190;x0+=90){gl([[x0,-w/2+14],[x0+70,w/2-14]],'rgba(240,230,200,.55)',5);gl([[x0+70,-w/2+14],[x0,w/2-14]],'rgba(240,230,200,.55)',5)}
  gl([[-l/2+14,0],[l/2-184,0]],'rgba(0,0,0,.18)',8);for(const sg of [-1,1])for(let x0=-l/2+20;x0<l/2-190;x0+=60)gr(x0,sg*(w/2-8)-4,30,8,['#e23b2e','#f2c218','#2f9d44','#2f6fd0'][Math.abs(x0/60|0)%4]);   // painted body edges
  rnRR(l/2-160,-w/2+6,160,w-12,26,cab);rnRound(l,w,20);rnGlass([[l/2-54,-w/2+16],[l/2-18,-w/2+26],[l/2-18,w/2-26],[l/2-54,w/2-16]]);rnRR(l/2-140,-w*.3,70,w*.6,10,rnShade(cab,.25));rnLamps(c,l,w,6,w/2-30);return}
 if(c.mod&&!c.mod.b&&modOf(c).armor){rnArmored(c,l,w);return}   // the KAALI CHEEL: a model of its own
 // a car or a kaali-peeli taxi
 const taxi=k==='taxi',cop=c.cop!=null&&!c.wrecked?COP_LIVERY[c.cop%COP_LIVERY.length]:null,body=taxi?'#18181c':cop?cop.body:c.col||'#8a8a8a',shape=cop?1:(c.i|0)%3;rnWheels(l,w,[l*.29,-l*.3]);
 rnRR(-l/2,-w/2,l,w,w*.3,body);if(cop)rnCopSides(l,w,cop);
 for(const sg of [-1,1])ge(l*.13,sg*(w/2+6),12,9,0,body);   // wing mirrors
 const rf=shape===1?l*.05:0,rb=shape===2?-l*.04:0;   // hatchback, saloon, estate: the cabin sits a little differently
 rnGlass([[l*.1+rf,-w*.39],[l*.25+rf,-w*.31],[l*.25+rf,w*.31],[l*.1+rf,w*.39]]);
 rnRR(-l*.24+rb,-w*.38,l*.34+rf-rb,w*.76,20,taxi?'#f4c21a':cop&&cop.roof||rnShade(body,.1));   // the roof
 if(cop)rnCopTop(c,l,w,cop,rb,rf);
 if(taxi){for(const y0 of [-w*.2,w*.2])gl([[-l*.18+rb,y0],[l*.04+rf,y0]],'#8a8a86',6);for(let x0=-l*.15+rb;x0<l*.04+rf;x0+=40)gl([[x0,-w*.22],[x0,w*.22]],'#9a9a96',4)}   // its luggage rack
 rnGlass([[-l*.24+rb,-w*.36],[-l*.34+rb,-w*.31],[-l*.34+rb,w*.31],[-l*.24+rb,w*.36]]);
 gl([[l*.27+rf,0],[l/2-16,0]],'rgba(255,255,255,.08)',10);   // the crease down the bonnet
 rnRound(l,w,w*.3);rnLamps(c,l,w,4,w/2-24);if(c.mod)rnMod(c,l,w)}
// ---------- police cars (spawned from the cheats, in the traffic, and after you: js/wanted.js): c.cop picks the livery. c.siren: lights going ----------
const COP_LIVERY=[
 {name:'City patrol',body:'#f4f4f2',band:'#1d4fa8',text:'#1d4fa8',word:'POLICE'},
 {name:'Highway patrol',body:'#f4f4f2',band:'#e8b10f',band2:'#1a1a1a',text:'#1a1a1a',roof:'#1d4fa8',word:'HIGHWAY'},
 {name:'Interceptor',body:'#1b2a4a',band:'#f4f4f2',text:'#f4f4f2',roof:'#14203a',word:'POLICE'},
 {name:'Traffic',body:'#f4f4f2',band:'#1d4fa8',band2:'#f2d21a',text:'#1d4fa8',word:'TRAFFIC'},
 {name:'Rural',body:'#c9b48a',band:'#8a1a1a',text:'#6a1010',roof:'#b39c70',word:'POLICE'}];
function rnCopSides(l,w,L){   // the band down each side: plain, or blocks of two colours
 for(const sg of [-1,1]){const y0=sg<0?-w/2+3:w/2-15;
  if(L.band2){const n=10,bw=l*.8/n;for(let i=0;i<n;i++)gr(-l*.4+i*bw,y0,bw+.5,12,i%2?L.band2:L.band)}else gr(-l*.4,y0,l*.8,12,L.band)}}
function rnCopTop(c,l,w,L,rb,rf){const mx=(-l*.24+rb+l*.1+rf)/2,live=(c===driving||c.siren)&&!c.wrecked,on=live?Math.floor(performance.now()/140)%2:-1;   // the light bar on the roof (flashing while you drive it) and the word on the bonnet
 gr(mx-18,-w*.36,36,w*.72,'#202124');gr(mx-14,-w*.34,28,w*.33,on===1?'#ff2a1a':on===0?'#5a1010':'#c8301f');gr(mx-14,w*.01,28,w*.33,on===0?'#2a7aff':on===1?'#1a3a6a':'#2a5ad0');
 if(live){G.globalAlpha=.35;gd(mx,on?-w*.2:w*.2,90,on?'#ff3020':'#3080ff');G.globalAlpha=1}
 G.save();G.translate(l*.385,0);G.rotate(Math.PI/2);gt(L.word,0,9,26,L.text,'center',w*.68);G.restore()}   // reads across the bonnet
// ---------- modded cars: rare, loud, fast, and worth a fortune to Salim ----------
const MODS=[{name:'STREET RACER',col:'#7ed321',stripe:'#141414',glow:'rgba(110,255,80,',price:60000},
 {name:'DRIFT KING',col:'#e0218a',stripe:'#f4f4f4',glow:'rgba(255,60,190,',price:75000},
 {name:'TURBO TIGER',col:'#f2780c',stripe:'#141414',glow:'rgba(255,150,40,',price:80000,tiger:1,time:'day'},
 {name:'MIDNIGHT',col:'#17171d',stripe:'#d4a72c',glow:'rgba(150,80,255,',price:90000,time:'night'},   // only after dark
 {name:'CHROME BABY',col:'#c9d2da',stripe:'#2fb8e8',glow:'rgba(60,220,255,',price:120000,chrome:1},
 {name:'DAYBREAK',col:'#f7c6a3',stripe:'#ff6b4a',glow:'rgba(255,170,110,',price:100000,sunrise:1,time:'dawn'},   // pearl peach, a rising sun on the bonnet: only at dawn
 {name:'KAALI CHEEL',col:'#15161a',stripe:'#ff7a1a',glow:'rgba(255,110,20,',price:250000,armor:5,l:450,w:196}];   // "black kite": an armoured car, its own model (rnArmored), five times as hard to hurt   // pearl peach, a rising sun on the bonnet: only at dawn
const BIKE_MODS=[{name:'NITRO NINJA',col:'#39d353',stripe:'#141414',glow:'rgba(90,255,110,',price:30000},
 {name:'RED DEVIL',col:'#d01c1c',stripe:'#141414',glow:'rgba(255,50,40,',price:38000,flames:1},
 {name:'GHOST RIDER',col:'#eef2f5',stripe:'#25c4ee',glow:'rgba(80,220,255,',price:45000},
 {name:'GOLD RUSH',col:'#d9a520',stripe:'#141414',glow:'rgba(255,200,60,',price:60000,chrome:1,time:'day'},
 {name:'SUNSET RIDER',col:'#ff5a1f',stripe:'#5a2a8a',glow:'rgba(255,100,60,',price:55000,sunset:1,time:'dusk'},
 {name:'MOON RIDER',col:'#151b38',stripe:'#a99bff',glow:'rgba(130,110,255,',price:52000,moon:1,time:'night'}];   // midnight blue, a glowing crescent moon and violet neon: only at night   // orange fading to purple, a setting sun on the fairing: only at dusk
const modOf=c=>(c.mod.b?BIKE_MODS:MODS)[c.mod.s];
// the NIGHT CRAWLER (car 5) was taken out of the game: in an older save one becomes a MIDNIGHT, and the cars after it move down one
if(!save.modsV){const fix=c=>{if(!c||!c.mod||c.mod.b)return;if(c.mod.s===5){c.mod={s:3};c.col=MODS[3].col}else if(c.mod.s>5)c.mod={s:c.mod.s-1}};
 [...(save.locker||[]),...(save.street||[]),save.ride,save.valet].forEach(fix);save.modsV=1;writeSave()}
function modCar(c,r){const b=c.k==='bike',L=b?BIKE_MODS:MODS,tod=typeof timeOfDay==='function'?timeOfDay():'day',ok=L.map((M,i)=>i).filter(i=>!L[i].armor&&(!L[i].time||L[i].time===tod)),arm=L.findIndex(M=>M.armor),s=arm>=0&&r()<.12?arm:ok[Math.floor(Math.pow(r(),1.6)*ok.length)];   // about one modded car in eight is the armoured KAALI CHEEL   // some only come out at one time of day (js/daynight.js)
 c.mod=b?{s,b:1}:{s};c.col=L[s].col;c.v*=b?1.15:1.25;if(L[s].l){c.l=L[s].l;c.w=L[s].w}}   // the armoured one is bigger   // the pricier ones are rarer
function rnMod(c,l,w){const M=modOf(c);
 if(M.chrome)for(let i=0;i<5;i++)gl([[-l*.4+i*l*.18,-w*.42],[-l*.3+i*l*.18,w*.42]],'rgba(255,255,255,.28)',10);   // mirror shine
 if(M.sunrise){const sx=l*.36;G.save();G.beginPath();G.arc(sx,0,w*.2,-Math.PI/2,Math.PI/2);G.closePath();G.fillStyle='#ffb627';G.fill();
  for(let i=0;i<7;i++){const a=-Math.PI/2+i*Math.PI/6;gl([[sx+Math.cos(a)*w*.26,Math.sin(a)*w*.26],[sx+Math.cos(a)*w*.4,Math.sin(a)*w*.4]],'#ff8a5c',5)}G.restore();   // the rising sun on the bonnet
  for(const sg of [-1,1]){gl([[-l*.44,sg*w*.36],[l*.18,sg*w*.36]],'#ff6b4a',6);gl([[-l*.44,sg*w*.28],[l*.12,sg*w*.28]],'#ffd36b',5)}}   // pink and gold bands, like the sky at six
 else if(M.tiger)for(let i=0;i<7;i++){const x0=-l*.42+i*l*.13;for(const sg of [-1,1])gp([[x0,sg*w/2],[x0+20,sg*w/2],[x0+34,sg*w*.18],[x0+12,sg*w*.26]],M.stripe)}
 else for(const y0 of [-w*.09,w*.09])for(const [x0,x1] of [[-l/2+8,-l*.35],[-l*.23,l*.09],[l*.26,l/2-8]])gl([[x0,y0],[x1,y0]],M.stripe,w*.09);   // on the boot, the roof and the bonnet, not the glass   // racing stripes, nose to tail
 for(const sg of [-1,1])rnRR(-l*.36,sg*(w/2+2)-(sg>0?10:0),l*.7,10,4,rnShade(M.col,.45));   // side skirts
 gr(-l/2-14,-w/2-6,26,w+12,'#141414');gr(-l/2-10,-w/2-2,18,w+4,M.stripe);for(const sg of [-1,1])gr(-l/2+2,sg*w*.36-6,22,12,'#2a2a2a');   // the spoiler on its stands
 if(!M.sunrise)rnRR(l*.3,-w*.13,l*.11,w*.26,6,'#141414');   // a bonnet scoop (not over the DAYBREAK's sun)
 for(const sg of [-1,1]){gd(-l/2-4,sg*w*.2,9,'#9aa0a6');gd(-l/2-4,sg*w*.2,5,'#222')}}   // fat exhaust tips
// the KAALI CHEEL ("black kite"): an armoured car, long and low. A chisel nose, a narrow slit of a canopy set well back,
// bolted armour plates down the flanks, fat wheels in armoured arches, two swept tail fins and a jet nozzle glowing between them
function rnArmored(c,l,w){const M=modOf(c),ac=M.stripe,now=performance.now(),plate='#24262c',plate2='#2e3038',edge='#0b0b0d';
 for(const fx of [l*.27,-l*.3])for(const sg of [-1,1])rnRR(fx-46,sg*(w/2-14)-20,92,40,10,'#101012');   // the tyres, wide
 rnPoly([[l/2,-w*.06],[l/2-12,-w*.24],[l*.3,-w*.4],[l*.12,-w*.46],[-l*.2,-w*.5],[-l*.42,-w*.5],[-l/2,-w*.36],[-l/2,w*.36],[-l*.42,w*.5],[-l*.2,w*.5],[l*.12,w*.46],[l*.3,w*.4],[l/2-12,w*.24],[l/2,w*.06]],edge);   // the hull
 rnPoly([[l/2-8,-w*.05],[l/2-18,-w*.21],[l*.3,-w*.36],[l*.12,-w*.42],[-l*.2,-w*.46],[-l*.41,-w*.46],[-l/2+8,-w*.33],[-l/2+8,w*.33],[-l*.41,w*.46],[-l*.2,w*.46],[l*.12,w*.42],[l*.3,w*.36],[l/2-18,w*.21],[l/2-8,w*.05]],c.col||M.col);
 for(const fx of [l*.27,-l*.3])for(const sg of [-1,1]){rnPoly([[fx-58,sg*w*.5],[fx-40,sg*w*.34],[fx+40,sg*w*.34],[fx+58,sg*w*.5]],plate2);gl([[fx-40,sg*w*.34],[fx+40,sg*w*.34]],'rgba(255,255,255,.08)',3)}   // the armoured wheel arches
 for(const sg of [-1,1]){rnPoly([[l*.14,sg*w*.4],[-l*.18,sg*w*.44],[-l*.38,sg*w*.44],[-l*.38,sg*w*.3],[-l*.18,sg*w*.3],[l*.1,sg*w*.28]],plate);   // a plate down each flank, bolted on
  for(const fx of [l*.08,-l*.06,-l*.2,-l*.34])gd(fx,sg*w*.37,3.2,'#5a5e66');gl([[-l*.38,sg*w*.3],[l*.1,sg*w*.28]],'rgba(0,0,0,.5)',2)}
 rnPoly([[l/2-14,0],[l*.32,-w*.16],[l*.12,-w*.2],[l*.12,w*.2],[l*.32,w*.16]],plate);gl([[l/2-16,0],[l*.12,0]],'rgba(255,255,255,.1)',4);   // the bonnet, a ridge down the middle
 for(let i=0;i<4;i++){const fx=l*.16+i*16;for(const sg of [-1,1])gl([[fx,sg*w*.05],[fx+8,sg*w*.15]],'#0e0e10',5)}   // the intake louvres
 const ex=l*.38;G.save();G.translate(ex,0);gp([[14,0],[-10,-15],[-4,0],[-10,15]],ac);G.restore();   // its badge: a kite, wings back, diving
 rnGlass([[l*.08,-w*.15],[l*.1,-w*.08],[l*.1,w*.08],[l*.08,w*.15],[-l*.14,w*.13],[-l*.14,-w*.13]]);gr(-l*.04,-w*.15,5,w*.3,'#15161a');   // the slit canopy, a roll bar across it
 rnPoly([[-l*.14,-w*.2],[-l*.4,-w*.18],[-l*.4,w*.18],[-l*.14,w*.2]],plate2);for(let i=0;i<5;i++)gl([[-l*.18-i*15,-w*.14],[-l*.18-i*15,w*.14]],'#111214',4);   // the engine deck and its vents
 for(const sg of [-1,1]){rnPoly([[-l*.3,sg*w*.36],[-l/2-36,sg*w*.62],[-l/2-14,sg*w*.62],[-l*.42,sg*w*.3]],edge);rnPoly([[-l*.31,sg*w*.37],[-l/2-30,sg*w*.58],[-l/2-16,sg*w*.58],[-l*.41,sg*w*.32]],plate2);   // the swept tail fins
  gl([[-l*.35,sg*w*.41],[-l/2-20,sg*w*.56]],ac,3);rnRR(-l/2-2,sg*w*.24-6,8,12,2,c.braking?'#ff2a1a':'#8f1d16')}   // an orange edge on each fin, slit tail lamps
 const fl=.7+.3*Math.sin(now/45),nr=w*.13;gd(-l/2-2,0,nr+6,edge);gd(-l/2-2,0,nr,'#3a3d44');gd(-l/2-2,0,nr*.62,`rgba(255,${120+60*fl|0},40,${.8*fl})`);gd(-l/2-2,0,nr*.3,'#fff3c4');   // the jet nozzle, glowing
 if(!c.empty&&!c.wrecked){G.save();G.globalCompositeOperation='lighter';const g=G.createRadialGradient(-l/2-10,0,0,-l/2-10,0,90*fl);g.addColorStop(0,'rgba(255,140,40,.55)');g.addColorStop(1,'rgba(255,80,20,0)');G.fillStyle=g;G.beginPath();G.arc(-l/2-10,0,90*fl,0,7);G.fill();G.restore()}   // the afterburner, while someone drives it
 for(const sg of [-1,1]){rnPoly([[l/2-14,sg*w*.08],[l/2-26,sg*w*.2],[l/2-34,sg*w*.18],[l/2-20,sg*w*.07]],'#fff1d0')}   // slit headlamps
 G.save();G.globalAlpha=.6;rnRound(l*.84,w*.9,w*.2);G.restore()}
function rnModBike(c,l,w){const M=modOf(c);   // a modded bike: a fairing over the front, a stripe down the tank, a tail tidy, a big can
 rnPoly([[l/2-6,0],[l*.3,-w*.36],[l*.1,-w*.32],[l*.1,w*.32],[l*.3,w*.36]],M.col);rnPoly([[l/2-14,0],[l*.32,-w*.2],[l*.18,-w*.18],[l*.18,w*.18],[l*.32,w*.2]],'rgba(40,60,80,.85)');   // the fairing, its tinted screen
 if(M.moon){G.save();G.globalCompositeOperation='lighter';for(const [wd,al] of [[12,.2],[4,.95]])gl([[l*.02,0],[l*.26,0]],`rgba(169,155,255,${al})`,wd);G.restore();   // violet neon down the tank
  G.save();G.beginPath();G.arc(l*.37,0,w*.15,0,7);G.fillStyle='#f4f0d8';G.fill();G.beginPath();G.arc(l*.40,-w*.05,w*.13,0,7);G.fillStyle=M.col;G.fill();G.restore()}   // the crescent moon on the fairing
 else if(M.sunset){for(const [x0,cl] of [[l*.04,'#ff8a1f'],[l*.1,'#ff4f6a'],[l*.16,'#a8327e'],[l*.22,'#5a2a8a']])gr(x0,-15,l*.06,30,cl);   // the tank fades orange to purple
  G.save();G.beginPath();G.arc(l*.36,0,w*.14,Math.PI/2,Math.PI*1.5);G.closePath();G.fillStyle='#ffc23a';G.fill();G.restore()}   // the sun going down on the fairing
 else if(M.flames)for(const sg of [-1,1])gp([[l*.04,sg*12],[l*.2,sg*15],[l*.14,sg*8],[l*.24,sg*6],[l*.08,sg*3]],'#f2a81c');else gl([[l*.04,0],[l*.24,0]],M.stripe,6);
 if(M.chrome)gl([[l*.05,-10],[l*.22,-6]],'rgba(255,255,255,.5)',4);
 rnRR(-l/2+6,-w*.28,30,w*.56,6,M.col);rnRR(-l/2+2,-w*.18,6,w*.36,2,c.braking?'#ff2a1a':'#c0392b');   // tail tidy and the light
 rnRR(-l*.38,w*.18,l*.3,12,5,'#9aa0a6');gd(-l*.38,w*.18+6,6,'#222')}   // the big exhaust can
