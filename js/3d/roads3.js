// The 3D view, part 31: what stands up from the tar. The kerb stones of every road, painted black and yellow, with a
// ramp down wherever a lane or another road comes out; and the medians, concrete or lawn, with a KEEP LEFT post at
// either end. The ground under them is painted by js/roadpaint.js along the very same lines, so close to they stand up
// and further off, where nobody can tell, the paint alone is left.
(()=>{const V=V3,U=V.U,KH=.09,MH=.15,LEN=1200;
// ---------- the lines ----------
// every stretch of kerb: line, from s0 to s1 along it, w wide, in the paint of a style; own: the roads it belongs to
const lines=()=>{const out=[],put=(line,s0,s1,w,sty,own)=>{if(s1-s0>30)out.push({line,s0,s1,w,sty,own})},ends=new Set();
 for(const e of NET.edges){const q=e.road;if(q.mroad&&q.mroad.bridge)continue;const w=rnKw(q),o=q.cw/2+w/2,A=e.a.arms.find(a=>a.edge===e&&a.dir===1),B=e.b.arms.find(a=>a.edge===e&&a.dir===-1);if(!A||!B)continue;
  for(const sd of [1,-1]){const L=rnSide(q,-o*sd),p=rnArmPt(e.a,A,sd>0?A.kp:A.km,o*sd),r=rnArmPt(e.b,B,sd>0?B.km:B.kp,-o*sd);put(L,rnProj(L,...p).s,rnProj(L,...r).s,w,q.style,[q])}}   // (which side of an arm is which depends on the way it points)
 for(const n of NET.nodes){const own=n.arms.map(a=>a.road);for(const c of n.cor||[])put(c.pts,0,lenOf(c.pts),22,n.sty,own);
  if(n.elb){const w=rnKw(own[0].cw>=own[1].cw?own[0]:own[1]);for(const l of [n.elb.L,n.elb.R])put(l,0,lenOf(l),w,n.sty,own)}}
 for(const E of NET.ends){if(E.ring)put(E.ring,0,lenOf(E.ring),18,E.q.style,[E.q]);for(const l of E.run||[])put(l,0,lenOf(l),18,E.q.style,[E.q])}
 for(const L of RL.lines)for(const r of L.runs)if(r.kind==='res')for(const sd of [-1,1]){const p=rlPath(L,r.S0,r.S1,S=>sd*(rlHalf(L,S)-11));put(p,0,lenOf(p),22,'main',L.spans.map(s=>s.q))}   // either side of the street railway (js/railroads.js)
 return out};
// where the kerb is let down: another road's tar, or a lane that comes out onto this road
const gapsNear=(own,x,y,r)=>{const R=NET.roads.filter(q=>!own.includes(q)&&rnProj(q.pts,x,y).d<q.w/2+r),Q=own.flatMap(q=>q.town?q.town.lanes:q.zone==='gov'?GOV.lanes:[]).filter(l=>x>l.x-r&&x<l.x+l.w+r&&y>l.y-r&&y<l.y+l.h+r),
  S=LANE_AREAS.flatMap(A=>A.lanes).map(L=>({w:L.w,pts:L.pts.map(p=>[p.x,p.y])})).filter(L=>L.pts.length>1&&rnProj(L.pts,x,y).d<L.w/2+r);
 const T=own.some(q=>q.rail)||RL.lines.some(L=>rnProj(L.pts,x,y).d<r+200);   // and where the street railway leaves the road
 return R.length||Q.length||S.length||T?(a,b)=>T&&RL.lines.some(L=>{const p=rnProj(L.pts,a,b);return p.d<180&&L.runs.some(r=>r.kind!=='res'&&!r.n&&p.s>=r.S0&&p.s<=r.S1)})||R.some(q=>rnProj(q.pts,a,b).d<q.cw/2-4)||Q.some(l=>inside(a,b,l))||S.some(L=>rnProj(L.pts,a,b).d<L.w/2):null};
// ---------- the stones ----------
const pt=(L,s)=>{const q=along(L,s);return[q.x,q.y,-Math.sin(q.ang),Math.cos(q.ang)]};
const stones=(B,K,a,b)=>{const m=along(K.line,(a+b)/2),open=gapsNear(K.own,m.x,m.y,LEN*.6),cs=RN_KERB(K.sty),n0=Math.floor(a/60),n1=Math.ceil(b/60),h=K.w/2*U,shut=i=>{if(!open)return true;const q=along(K.line,Math.min(K.s1,(i+.5)*60));return!open(q.x,q.y)};B.mt('concrete').ao(.62,1);
 let on=shut(n0-1),now=shut(n0),p=pt(K.line,Math.max(K.s0,n0*60));
 for(let i=n0;i<n1;i++){const next=shut(i+1),s1=Math.min(K.s1,(i+1)*60),q=pt(K.line,s1);if(now&&s1>a){const y0=on?KH:.012,y1=next?KH:.012;B.col(cs[i&1?0:1]);
   const P=(t,k,y,in_=0)=>[t[0]*U+t[2]*(h-in_)*k,y,t[1]*U+t[3]*(h-in_)*k],e=.018;   // two faces, their worn edges, and the top
   B.quad(P(q,-1,0),P(p,-1,0),P(p,-1,y0-e*y0/KH,.004),P(q,-1,y1-e*y1/KH,.004),0,0,.15,.02);B.quad(P(p,1,0),P(q,1,0),P(q,1,y1-e*y1/KH,.004),P(p,1,y0-e*y0/KH,.004),0,0,.15,.02);
   B.ao(1,1);B.quad(P(q,-1,y1-e*y1/KH,.004),P(p,-1,y0-e*y0/KH,.004),P(p,-1,y0,.03),P(q,-1,y1,.03),0,0,.15,.01);B.quad(P(p,1,y0-e*y0/KH,.004),P(q,1,y1-e*y1/KH,.004),P(q,1,y1,.03),P(p,1,y0,.03),0,0,.15,.01);
   B.quad(P(p,1,y0,.03),P(q,1,y1,.03),P(q,-1,y1,.03),P(p,-1,y0,.03),0,0,.15,.05);B.ao(.62,1)}
  p=q;on=now;now=next}B.ao(1)};
// ---------- medians ----------
const RIM=.13;
const median=(B,q,a,b,p0,p1)=>{const R=q.pts,h=q.median/2*U,cs=RN_KERB(q.style),lux=q.style==='lux'||q.lawn,ti=lux?.10:MH-.02,A=along(R,(a+b)/2),ang=A.ang,c=Math.cos(ang),n=Math.sin(ang);
 const P=(s,o,y)=>{const t=along(R,s);return[t.x*U-n*o,y,t.y*U+c*o]};
 for(let i=Math.floor((a-p0)/60);p0+i*60<b;i++){const s=Math.max(a,p0+i*60),e=Math.min(b,p0+(i+1)*60);if(e-s<1)continue;B.mt('concrete').col(cs[i&1?0:1]).ao(.62,1);
  B.quad(P(e,-h,0),P(s,-h,0),P(s,-h+.01,MH),P(e,-h+.01,MH),0,0,.15,.04);B.quad(P(s,h,0),P(e,h,0),P(e,h-.01,MH),P(s,h-.01,MH),0,0,.15,.04);B.ao(1);
  B.quad(P(s,-h+RIM,MH),P(e,-h+RIM,MH),P(e,-h+.01,MH),P(s,-h+.01,MH),0,0,.15,.04);B.quad(P(s,h-.01,MH),P(e,h-.01,MH),P(e,h-RIM,MH),P(s,h-RIM,MH),0,0,.15,.04)}
 B.ao(1).mt(lux?'lawn':'concrete').col(lux?'#d8e6b8':'#b5ad9b');B.quad(P(a,h-RIM,ti),P(b,h-RIM,ti),P(b,-h+RIM,ti),P(a,-h+RIM,ti),0,0,(b-a)*U/B.mw,(h-RIM)*2/B.mh);
 if(lux){for(let s=Math.ceil(a/210)*210;s<b-40;s+=210){const k=rnd(s*.31+q.id),t=P(s,(k-.5)*(h-RIM),0);V.shrub(B,t[0],t[2],.2+k*.14,s+q.id,ti-.04)}}   // low flowering shrubs, clipped
 // the two rounded noses, and the post that says which side to pass
 for(const [s,sg] of [[p0,-1],[p1,1]]){if(s<a-1||s>b+1||(s===a&&sg>0)||(s===b&&sg<0))continue;const t=P(s,0,0);B.push(t[0],0,t[2],ang+(sg<0?Math.PI:0));const N=8,on=i=>{const g=-Math.PI/2+Math.PI*i/N;return[Math.cos(g),Math.sin(g)]};
  for(let i=0;i<N;i++){const [x0,z0]=on(i),[x1,z1]=on(i+1);B.mt('concrete').col(cs[i&1]).ao(.62,1);B.quad([x1*h,0,z1*h],[x0*h,0,z0*h],[x0*(h-.01),MH,z0*(h-.01)],[x1*(h-.01),MH,z1*(h-.01)],0,0,.1,.04);
   B.ao(1).col('#b5ad9b');B.t3([0,MH,0],[x1*(h-.01),MH,z1*(h-.01)],[x0*(h-.01),MH,z0*(h-.01)])}
  B.mt('white').ao(1);for(let i=0;i<4;i++){B.col(i&1?'#17181a':'#f0c020');B.cyl(0,MH+i*.22,0,.055,.055,.22,8,0)}B.col('#1d4f9f');B.push(.03,MH+1.12,0,0);B.box(-.02,-.24,-.24,.02,.24,.24,'nsetb');B.col('#8d9296');B.box(-.024,-.24,-.24,-.02,.24,.24,'w');
  B.col('#f4f2ea');B.quad([.024,-.04,.05],[.024,-.04,-.14],[.024,.04,-.14],[.024,.04,.05]);B.t3([.024,0,.18],[.024,-.12,.04],[.024,.12,.04]);B.pop();B.pop()}};   // (an arrow to the left)
// how high the ground is at a spot because of a median: people walk over it, and a car that drives across it climbs it
let strips=null;V.onMedian=(x,y)=>{if(!strips){if(!NET)return 0;strips=[];for(const q of NET.roads)for(const [p0,p1] of q.med||[]){const cut=[p0];let k=0;for(let i=1;i<q.pts.length;i++){k+=Math.hypot(q.pts[i][0]-q.pts[i-1][0],q.pts[i][1]-q.pts[i-1][1]);if(k>p0+1&&k<p1-1)cut.push(k)}cut.push(p1);
  for(let i=1;i<cut.length;i++){const a=along(q.pts,cut[i-1]),b=along(q.pts,cut[i]),g=Math.atan2(b.y-a.y,b.x-a.x);strips.push({x:a.x,y:a.y,c:Math.cos(g),n:Math.sin(g),l:cut[i]-cut[i-1],h:q.median/2,t:q.style==='lux'||q.lawn?.10:MH})}}}
 for(const s of strips){const dx=x-s.x,dy=y-s.y,o=Math.abs(-dx*s.n+dy*s.c);if(o>s.h+12)continue;const f=dx*s.c+dy*s.n;if(f<-s.h||f>s.l+s.h)continue;return s.t*Math.min(1,(s.h+12-o)/24)}return 0};
// ---------- where it all goes ----------
V.placeRoads=()=>{if(!NET)return;let n=0;
 for(const K of lines())for(let s=K.s0;s<K.s1;s+=LEN){const e=Math.min(K.s1,s+LEN),m=along(K.line,(s+e)/2);V.put(m.x,m.y,.3,(A,B)=>stones(B,K,s,e));n++}
 for(const q of NET.roads)for(const [p0,p1] of q.med||[])for(let s=p0;s<p1;s+=LEN){const e=Math.min(p1,s+LEN),m=along(q.pts,(s+e)/2);V.put(m.x,m.y,.3,(A,B)=>median(B,q,s,e,p0,p1));n++}
 V.roadBits=n};
})();
