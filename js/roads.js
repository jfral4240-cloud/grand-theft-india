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
 n=Math.max(4,Math.min(28,Math.ceil((Math.hypot(p3[0]-p0[0],p3[1]-p0[1])+k)/55)));
 for(let i=0;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;out.push([a*p0[0]+b*c1[0]+c*c2[0]+d*p3[0],a*p0[1]+b*c1[1]+c*c2[1]+d*p3[1]])}return out}
function rnSpeeds(p){const k=[1];   // how fast to take each bit of a path: slower the tighter it bends
 const hd=i=>Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]);
 for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])||1;let t=0;
  if(i>1)t=Math.max(t,Math.abs(rnWrap(hd(i)-hd(i-1))));if(i<p.length-1)t=Math.max(t,Math.abs(rnWrap(hd(i+1)-hd(i))));
  k.push(t<.01?1:Math.max(.32,Math.min(1,Math.sqrt(l/t/750))))}p._k=k;return p}
const RN_ISLAND=330,RN_RING=520,RN_OUTER=700;   // a roundabout: the island, the middle of the lane round it, the outside of the tarmac
function roadNetBuild(){if(!MAIN||!GOV)return;const r=prng(6060),R=[];
 const rectLine=q=>q.v?[[q.x+q.w/2,q.y],[q.x+q.w/2,q.y+q.h]]:[[q.x,q.y+q.h/2],[q.x+q.w,q.y+q.h/2]];
 const clipTo=(pts,poly)=>{const [a,b]=pts,L=Math.hypot(b[0]-a[0],b[1]-a[1]),at=s=>[a[0]+(b[0]-a[0])*s/L,a[1]+(b[1]-a[1])*s/L];let s0=-1,s1=-1;
  for(let s=0;s<=L;s+=40){const p=at(s);if(inPoly(poly,p[0],p[1])){if(s0<0)s0=s;s1=s}}return s0<0||s1-s0<500?null:[at(s0),at(s1)]};
 const lane=(cw,med)=>(med||0)/2+(cw-(med||0))/4;   // the middle of the left-hand half of the carriageway
 for(const rd of [...MROADS,...(SOUTH?SROADS:[])]){if(rd.kind)continue;const cw=rd.w-150;R.push({pts:rd.pts.map(p=>p.slice()),w:rd.w,cw,kerb:75,median:0,lane:lane(cw,0),zone:'main',style:'main',name:rd.name,mroad:rd,sobo:rd.sobo?1:0})}
 for(const T of MAIN.towns)for(const q of T.roads){const pts=clipTo(rectLine(q),T.poly);if(!pts)continue;const w=q.v?q.w:q.h,cw=w-q.kerb*2;
  R.push({pts,w,cw,kerb:q.kerb,median:q.median,light:q.light?1:0,jam:q.jam?1:0,lane:lane(cw,q.median),zone:T.key,style:T.style,name:q.name,q,town:T})}
 for(const q of GOV.roads){const w=q.v?q.w:q.h,cw=w-q.kerb*2;R.push({pts:rectLine(q),w,cw,kerb:q.kerb,median:q.median,light:q.light?1:0,lane:lane(cw,q.median),zone:'gov',style:'gov',name:q.name,q})}
 R.forEach((p,i)=>{p.id=i;p.len=lenOf(p.pts)});
 // 1. where roads meet: crossings, a road ending on another, a bend two roads share
 const cand=[];
 for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const p=R[i],q=R[j];
  for(let a=1;a<p.pts.length;a++)for(let b=1;b<q.pts.length;b++){const x=segHits(p.pts[a-1],p.pts[a],q.pts[b-1],q.pts[b]);if(x)cand.push(x)}}
 for(const p of R)for(const q of R){if(p===q)continue;
  p.pts.forEach((e,k)=>{const end=k===0||k===p.pts.length-1,pr=rnProj(q.pts,e[0],e[1]);if(pr.d<(end?q.w/2+200:60))cand.push([pr.x,pr.y])})}
 const nodes=[];for(const [x,y] of cand){const n=nodes.find(n=>Math.hypot(n.x-x,n.y-y)<380);if(n){n.c++;n.sx+=x;n.sy+=y;n.x=n.sx/n.c;n.y=n.sy/n.c}else nodes.push({x,y,c:1,sx:x,sy:y,arms:[]})}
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
 NET={nodes:nodes.filter(n=>n.arms.length),edges:edges.filter(e=>!e.gone),legs:new Map(),ctl:[]};
 NET.edges.forEach((e,i)=>{e.id=i;e.lanes={}});
 for(const n of NET.nodes){n.id=NET.nodes.indexOf(n);
  for(const a of n.arms){const e=a.edge,pts=a.dir>0?e.pts:e.pts.slice().reverse(),q=along(pts,Math.min(320,e.len/2));a.ang=Math.atan2(q.y-n.y,q.x-n.x);a.road=e.road}
  n.arms.sort((p,q)=>p.ang-q.ang)}
 // 4. what each junction needs
 const major=q=>!q.light&&q.cw>=640;
 const towns=MAIN.towns.map(T=>T.poly);
 const roomFor=n=>{   // a roundabout needs open ground round the junction: no buildings, no other junction close by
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
   a.r=Math.min(d,a.edge.len*.45)}}
 // 6. what gets painted: each road skips its markings through a junction; each junction is painted by whoever paints its roads
 for(const q of R){q.gaps=[];if(q.mroad)q.mroad.net=q;else if(q.q)q.q.net=q}
 NET.boxes={};
 for(const n of NET.nodes){const deg=n.arms.length;if(deg<3)continue;
  for(const a of n.arms){const q=a.road,s=rnProj(q.pts,n.x,n.y).s;q.gaps.push([s-a.r-30,s+a.r+30])}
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
  if(room){fillCircle(cx,cy,R,0);if(E.ext)fillCapsule(n.x,n.y,cx,cy,q.w/2,0)}
  const m=R+60;add({x:cx-m,y:cy-m,w:m*2,h:m*2,layer:7.385,road:1,draw:()=>rnDrawEnd(E)})}
 // 7. the vehicles, spread along every lane
 for(const e of NET.edges)for(const dir of [1,-1]){const p=e.road,ln=rnLane(e,dir),L=lenOf(ln);
  const gap=p.sobo?1300:p.zone==='main'?2600:p.zone==='gov'?(p.light?3800:2600):p.style==='blr'?(p.jam?700:1900):p.style==='lux'?3600:3000;
  for(let s=r()*gap*.6;s<L-250;s+=gap*(.75+r()*.7)){const c={i:GOV.cars.length,kf:1,gf:1};rnFresh(c,p,r);
   const N=dir>0?e.b:e.a,ain=N.arms.findIndex(a=>a.edge===e&&a.dir===-dir);
   c.leg=rnLeg(N,ain,rnChoose(c,N,ain,r));c.route=c.leg.pts;c.len=c.leg.len;c.s=s;GOV.cars.push(c)}}}
// what drives on a road: autos and bikes on the light ones, taxis and buses in South Bombay, cars and taxis in Appa Heights
const RN_LIGHT=()=>KINDS.filter(k=>k.k==='auto'||k.k==='bike'),RN_POSH=()=>{const f=KINDS.filter(k=>k.k==='car'||k.k==='taxi'||k.k==='bike');return [...f,...f.filter(k=>k.k==='car')]};   // Appa Heights: cars (twice as likely), taxis and bikes
const RN_SOBO=()=>['taxi','taxi','taxi','bus','bus','car','car','bike','truck'].map(k=>KINDS.find(q=>q.k===k));   // South Bombay: no autos allowed, black-and-yellow taxis everywhere, red BEST buses
const rnKinds=p=>p.zone==='fort'||p.sobo?RN_SOBO():p.light?RN_LIGHT():p.style==='lux'?RN_POSH():KINDS;
const RN_COLS=['#c0392b','#e8e2d8','#2f6f8f','#3a3a3a','#7a8a5a','#d4b106','#5b6770','#8a1f2b'];
function rnFresh(c,p,r=Math.random){const kinds=rnKinds(p),K=kinds[Math.floor(r()*kinds.length)];   // a brand-new vehicle (in place of whatever c was), for road p
 for(const k of ['mod','tuk','livery','blr','wrecked','burnt','fuse','blastAt','wreckAt','stuck','honk','braking','goLeg','waitAt','offT','life'])delete c[k];
 Object.assign(c,{...K,v:K.v*(.85+r()*.3),col:RN_COLS[Math.floor(r()*RN_COLS.length)],zone:p.zone,road:p,hp:100});
 if((c.k==='car'||c.k==='bike')&&(((save.jobs||{}).salim||0)>=2||((save.heist||{}).stage||0)>=1)&&r()<(c.k==='bike'?(p.style==='lux'?.35:.06):(p.style==='lux'?.2:.02)))modCar(c,r);   // only once Salim has asked you for one (js/jobs.js). Cars: 1 in 50 (1 in 5 in Appa Heights); bikes: 3 in 50 (about 1 in 3 there)
   // very rarely a modded car or bike: someone's pride and joy (in rich Appa Heights, about one car in three)
 if(c.k==='bike'&&!c.mod&&r()<.3){c.tuk=1;c.col=['#2a9d8f','#e76f51','#e9c46a','#8a3ffc','#2f9d44','#d62f5a'][Math.floor(r()*6)]}   // about one bike in three is a tuk tuk (the three-wheeler from FILMI MOTORS, js/dealer.js)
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
 if(c.offT>c.life){const road=c.road||(c.leg&&c.leg.node.arms[c.leg.ain].road);if(!road)return;rnFresh(c,road);RECYCLE.swapped++}}   // turned off; a new one in its place
function rnLane(e,dir){let ln=e.lanes[dir];if(ln)return ln;   // one direction's lane along an edge, from stop line to stop line
 const from=dir>0?e.a:e.b,to=dir>0?e.b:e.a,af=from.arms.find(a=>a.edge===e&&a.dir===dir),at=to.arms.find(a=>a.edge===e&&a.dir===-dir);
 const pts=dir>0?e.pts:e.pts.slice().reverse();let r0=af?af.r:0,r1=at?at.r:0;if(r0+r1>e.len-60){const k=(e.len-60)/(r0+r1);r0*=k;r1*=k}
 ln=roundRoute(rnOffset(rnSub(pts,r0,e.len-r1),e.road.lane),700);return e.lanes[dir]=ln}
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
 else{const d=Math.hypot(p3[0]-p0[0],p3[1]-p0[1]);turn=rnBez(p0,h0,p3,h1,ain===aout?Math.max(280,A.road.lane*1.7):d*.42);L={}}
 const pts=rnSpeeds([...inL,...turn.slice(1)]);
 const dh=ain===aout?1:rnWrap(B.ang-A.ang-Math.PI);
 Object.assign(L,{pts,len:lenOf(pts),stopS:lenOf(inL),node:N,ain,aout,turn:dh<-.45?-1:dh>.45?1:0,sf:A.edge.road.style==='blr'?.6:A.edge.road.light&&A.edge.road.zone==='gov'?.8:1});
 NET.legs.set(key,L);return L}
function rnNext(c){const L=c.leg,B=L.node.arms[L.aout],e=B.edge,dir=B.dir,N=dir>0?e.b:e.a,ain=N.arms.findIndex(a=>a.edge===e&&a.dir===-dir);return rnLeg(N,ain,rnChoose(c,N,ain))}
function rnLight(N,g){const T=N.green+N.amber+N.red,tt=(ROADT+N.off)%(T*N.groups),slot=Math.floor(tt/T),w=tt-slot*T;return slot!==g?'r':w<N.green?'g':w<N.green+N.amber?'a':'r'}
function rnMayGo(c,L,dS){const N=L.node,A=N.arms[L.ain];   // may this driver go on past the stop line?
 if(N.ctl==='lights'){const s=rnLight(N,A.g);return s==='g'||(s==='a'&&dS<c.l/2+170)}
 if(c.goLeg===L||(N.ctl==='stop'&&!A.stop))return true;   // cleared already, or on the main road
 if(dS-c.l/2>80){c.waitAt=0;return false}   // still rolling up to the line
 if(!c.waitAt)c.waitAt=ROADT;const w=ROADT-c.waitAt;
 if(N.ctl==='stop'&&w<.9)return false;   // a full stop first
 const clear=N.ctl==='round'?!N.ins.some(q=>Math.hypot(q.x-L.entry[0],q.y-L.entry[1])<950):N.busy===0&&N.near===0;
 if((clear&&ROADT-(N.lastGo||-9)>.8)||w>7){c.goLeg=L;N.lastGo=ROADT;c.waitAt=0;return true}return false}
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
  const fx=Math.cos(p.ang),fy=Math.sin(p.ang);
  const ahead=(qx,qy,gap,half)=>{const dx=qx-p.x,dy=qy-p.y,f=dx*fx+dy*fy,side=Math.abs(-dx*fy+dy*fx);return f>0&&f<gap&&side<half};
  const forMe=stopsForYou(c,ahead);   // stop for you, if he sees you in time (js/vehicles.js)
  let stop=forMe||PARKED.some(o=>{const q=vPos(o);return ahead(q.x,q.y,(c.l+o.l)/2+90,(c.w+o.w)/2+20)});   // and for anything parked in the road
  if(!stop){const ci=Math.floor(p.x/CELL2),cj=Math.floor(p.y/CELL2);
   for(let i=ci-1;i<=ci+1&&!stop;i++)for(let j=cj-1;j<=cj+1&&!stop;j++)for(const m of grid.get(i*4096+j)||[]){if(m===n||Math.abs(X[m]-p.x)>1500||Math.abs(Y[m]-p.y)>1500)continue;const o=cars[m],q=carPos(o);
    if(!ahead(q.x,q.y,(c.l+o.l)/2+90,(c.w+o.w)/2+20))continue;
    const turn=Math.abs(rnWrap(q.ang-p.ang));
    if((c.stuck||0)>4&&c.i<o.i&&(o.stuck||0)>4)continue;   // two drivers nose to nose, each waiting for the other: the first one goes
    if(turn<.8||c.i>o.i){stop=true;break}}}   // queue behind cars going your way; at a crossing the later car gives way
  c.stuck=stop&&!forMe?(c.stuck||0)+dt1:0;
  c.honk=forMe&&!c.wrecked;
  const L=c.leg;let gf=1,hold=1e9;
  if(L&&L.node.ctl&&!c.wrecked){const dS=L.stopS-c.s;if(dS>0&&dS<1200&&!rnMayGo(c,L,dS)){gf=Math.max(0,Math.min(1,(dS-c.l/2-40)/650));hold=L.stopS-c.l/2-30}}   // easing up to the stop line, and never past it
  const k=c.route._k;let kt=1;if(k){const i=p.i||1;kt=Math.min(k[i]||1,k[Math.min(k.length-1,i+3)]||1,k[Math.min(k.length-1,i+7)]||1)}   // and for the bend coming up
  c.kf=(c.kf||1)+(kt-(c.kf||1))*Math.min(1,dt1*2.5);c.gf=gf<(c.gf??1)?gf:(c.gf??1)+(gf-(c.gf??1))*Math.min(1,dt1*1.4);
  c.braking=!c.wrecked&&(stop||c.gf<.9||kt<c.kf-.08);
  if(!stop&&!c.wrecked){c.s=Math.max(c.s,Math.min(hold,c.s+c.v*(L?L.sf:1)*c.kf*c.gf*dt1));if(Math.abs(p.x-P.x)<1500&&Math.abs(p.y-P.y)<1500)carHits(c)}
  for(let g=0;c.s>c.len&&g<6;g++){if(!c.leg){c.s=0;break}c.s-=c.len;c.leg=rnNext(c);c.route=c.leg.pts;c.len=c.leg.len;c.goLeg=null;c.waitAt=0}
  const q=carPos(c);X[n]=q.x;Y[n]=q.y}}

// ---------- painting the roads (G is the tile canvas, in world coordinates) ----------
const RN_TAR={main:'#3b3a37',mid:'#42403c',lux:'#363533',blr:'#3e3b37',gov:'#42403c'};
const RN_KERB=st=>st==='lux'?['#ece8dc','#2b2926']:['#d4ae3e','#2b2926'];   // kerb stones painted in stripes, as on every Mumbai main road
function rnPieces(s0,s1,gaps){let out=[[s0,s1]];   // the stretches of [s0,s1] not inside a junction
 for(const [g0,g1] of gaps){const nx=[];for(const [a,b] of out){if(g1<=a||g0>=b){nx.push([a,b]);continue}if(g0>a)nx.push([a,g0]);if(g1<b)nx.push([g1,b])}out=nx}return out}
function rnDrawEnd(E){const {q,R,cx,cy,ux,uy}=E,k=q.kerb||110,st=q.style,tar=RN_TAR[st]||RN_TAR.mid,fp=st==='lux'?'#b3ab9a':st==='blr'?'#837c70':'#7d766a',[c1,c2]=RN_KERB(st);
 const px=-uy,py=ux,hw=q.w/2,ang=Math.atan2(uy,ux);
 if(E.room){if(E.ext){G.save();G.translate(E.x,E.y);G.rotate(ang);gr(-10,-hw,E.ext+10,q.w,fp);gr(-10,-hw+k,E.ext+10,q.w-2*k,tar);   // the road carries on a little way to its turning circle
   for(const sy of [-hw+k-9,hw-k-9]){gr(-10,sy,E.ext+10,18,c1);for(let x=50;x<E.ext;x+=120)gr(x,sy,60,18,c2)}G.restore()}
  gd(cx,cy,R,fp);for(let t=0;t<6.28;t+=.21)gl([[cx+Math.cos(t)*(R-k),cy+Math.sin(t)*(R-k)],[cx+Math.cos(t)*R,cy+Math.sin(t)*R]],'rgba(0,0,0,.12)',3);   // paving round the bulb
  gd(cx,cy,R-k,tar);const kr=R-k+9;G.lineWidth=18;G.strokeStyle=c1;G.beginPath();G.arc(cx,cy,kr,0,Math.PI*2);G.stroke();G.setLineDash([60,60]);G.strokeStyle=c2;G.stroke();G.setLineDash([]);
  G.save();G.translate(E.x,E.y);G.rotate(ang);gr(E.cu-R-30,-hw+k,R+30,q.w-k*2,tar);G.restore();   // the carriageway runs into the bulb
  if(st==='lux'&&R-k>q.w*.55){gd(cx,cy,R*.24,'#c8c0ac');gd(cx,cy,R*.24-16,'#5f8a46');gd(cx,cy,R*.1,'#3f6e34')}   // a planted island in the posh ones
  else if(R-k>320){G.strokeStyle='rgba(235,230,215,.55)';G.lineWidth=10;G.setLineDash([50,50]);G.beginPath();G.arc(cx,cy,(R-k)*.5,0,Math.PI*2);G.stroke();G.setLineDash([])}
  return}
 G.save();G.translate(E.x,E.y);G.rotate(ang);   // no room to turn: close the end off properly
 gr(-k,-hw,k,q.w,fp);for(let y=-hw;y<hw;y+=60)gr(-k,y,k,3,'rgba(0,0,0,.12)');gr(-k-9,-hw+k,18,q.w-2*k,c1);
 for(let y=-hw+k+60;y<hw-k-30;y+=150){gd(-k-60,y,20,'#2b2926');gd(-k-60,y,12,'#e8e2d0')}
 gr(-k-160,-hw+k+20,12,q.w-2*k-40,'rgba(240,235,220,.55)');G.restore();
 const sx=E.x-ux*(k+40)+px*(hw-k/2),sy=E.y-uy*(k+40)+py*(hw-k/2);gl([[sx,sy],[sx+ux*40,sy+uy*40]],'#2b2a27',10);gr(sx-40,sy-40,80,80,'#1d4f8f');gr(sx-30,sy-30,60,60,'#f0ece0');gr(sx-12,sy-30,24,42,'#c0392b')}
function rnKerb(a,b,style,w=22){const [c1,c2]=RN_KERB(style);gl([a,b],c1,w);G.setLineDash([60,60]);gl([a,b],c2,w);G.setLineDash([])}
function rnFoot(q,fp,style){const k=q.kerb;   // a town road's two footpaths: paving slabs, then the painted kerb stones
 const sides=q.v?[{x:q.x,y:q.y,w:k,h:q.h},{x:q.x+q.w-k,y:q.y,w:k,h:q.h}]:[{x:q.x,y:q.y,w:q.w,h:k},{x:q.x,y:q.y+q.h-k,w:q.w,h:k}];
 for(const f of sides){gr(f.x,f.y,f.w,f.h,fp);
  if(q.v){for(let y=f.y-(f.y%60);y<f.y+f.h;y+=60)gr(f.x,y,f.w,3,'rgba(0,0,0,.12)');gr(f.x+f.w/2-1,f.y,3,f.h,'rgba(0,0,0,.07)')}
  else{for(let x=f.x-(f.x%60);x<f.x+f.w;x+=60)gr(x,f.y,3,f.h,'rgba(0,0,0,.12)');gr(f.x,f.y+f.h/2-1,f.w,3,'rgba(0,0,0,.07)')}}
 const kw=Math.min(22,k*.32);
 if(q.v){rnKerb([q.x+k-kw/2,q.y],[q.x+k-kw/2,q.y+q.h],style,kw);rnKerb([q.x+q.w-k+kw/2,q.y],[q.x+q.w-k+kw/2,q.y+q.h],style,kw)}
 else{rnKerb([q.x,q.y+k-kw/2],[q.x+q.w,q.y+k-kw/2],style,kw);rnKerb([q.x,q.y+q.h-k+kw/2],[q.x+q.w,q.y+q.h-k+kw/2],style,kw)}}
function rnTar(a,b,R,seed){const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<1||!R)return;   // wear on a straight bit of carriageway: tyre tracks, oil, repairs, grit, manholes
 const ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len,nx=-uy,ny=ux,P=(s,o)=>[a[0]+ux*s+nx*o,a[1]+uy*s+ny*o];
 for(const o of [R.lane,-R.lane]){for(const t of [-58,58])gl([P(0,o+t),P(len,o+t)],'rgba(0,0,0,.075)',30);gl([P(0,o),P(len,o)],'rgba(18,14,10,.07)',16)}
 for(let n=0;n<len/1500;n++){const s=seed+n*3.7,q=rnd(s)*len,o=(rnd(s+.3)-.5)*(R.cw-260),pw=140+rnd(s+.6)*300,ph=90+rnd(s+.9)*130;
  gp([P(q,o),P(q+pw,o),P(q+pw,o+ph),P(q,o+ph)],rnd(s+.2)<.6?'rgba(0,0,0,.13)':'rgba(255,255,255,.045)')}
 for(let n=0;n<len/55;n++){const s=seed*1.3+n*1.7,p=P(rnd(s)*len,(rnd(s+.5)-.5)*(R.cw-40));gr(p[0],p[1],5+rnd(s+.1)*10,4,rnd(s+.2)<.55?'rgba(0,0,0,.17)':'rgba(255,255,255,.05)')}
 for(let q=900+rnd(seed)*900;q<len-200;q+=2100+rnd(seed+q)*900){const p=P(q,(rnd(seed+q*.01)<.5?-1:1)*Math.max(40,R.lane*.4));gd(p[0],p[1],36,'#545249');gd(p[0],p[1],29,'#34332f');
  for(const t of [-14,0,14])gl([[p[0]-22,p[1]+t],[p[0]+22,p[1]+t]],'rgba(110,108,100,.6)',4)}}
function rnMarkings(R,s0,s1){if(!R)return;const h=R.cw/2;   // edge lines, and down the middle a dashed white line or a double yellow one
 for(const [p,q] of rnPieces(s0,s1,R.gaps)){if(q-p<30)continue;const A=along(R.pts,p),B=along(R.pts,q),len=q-p,ux=(B.x-A.x)/len,uy=(B.y-A.y)/len,nx=-uy,ny=ux,O=o=>[[A.x+nx*o,A.y+ny*o],[B.x+nx*o,B.y+ny*o]];
  for(const o of [-(h-34),h-34])gl(O(o),'rgba(232,228,214,.7)',10);
  if(R.median)continue;
  if(R.light||R.cw<560){G.setLineDash([150,150]);gl(O(0),'rgba(232,228,214,.85)',12);G.setLineDash([])}
  else{gl(O(-12),'#d4b03c',9);gl(O(12),'#d4b03c',9);for(let t=200;t<len;t+=600){const c=[A.x+ux*t,A.y+uy*t];gd(c[0],c[1],7,'#f3eedd')}}}}   // and cat's eyes
function rnDrawNodes(sys){if(!NET||!NET.boxes[sys])return;for(const b of tileSel(NET.boxes[sys],0))rnDrawNode(b.n)}
function rnArmPt(n,a,d,o){const c=Math.cos(a.ang),s=Math.sin(a.ang);return[n.x+c*d-s*o,n.y+s*d+c*o]}   // d out along an arm, o across it (+ is the side traffic comes in on)
function rnQuad(n,a,d0,d1,o0,o1){return[rnArmPt(n,a,d0,o0),rnArmPt(n,a,d1,o0),rnArmPt(n,a,d1,o1),rnArmPt(n,a,d0,o1)]}
function rnDrawNode(n){const A=n.arms,tar=RN_TAR[n.sty]||RN_TAR.main,round=n.ctl==='round';
 if(round){gd(n.x,n.y,RN_OUTER+110,'#a39c8c');gd(n.x,n.y,RN_OUTER+110,'rgba(0,0,0,.04)')}   // a paved ring round the roundabout
 for(const a of A)gp(rnQuad(n,a,0,a.r+25,-a.road.cw/2,a.road.cw/2),RN_TAR[a.road.style]||tar);
 if(round){gd(n.x,n.y,RN_OUTER,tar);
  for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length],a0=a.ang+Math.asin(Math.min(.95,a.road.cw/2/RN_OUTER)),a1=(b.ang<=a.ang?b.ang+Math.PI*2:b.ang)-Math.asin(Math.min(.95,b.road.cw/2/RN_OUTER));
   if(a1<=a0)continue;const pts=[];for(let k=0;k<=24;k++){const g=a0+(a1-a0)*k/24;pts.push([n.x+Math.cos(g)*RN_OUTER,n.y+Math.sin(g)*RN_OUTER])}
   const [c1,c2]=RN_KERB(n.sty);gl(pts,c1,22);G.setLineDash([60,60]);gl(pts,c2,22);G.setLineDash([])}}
 else for(let i=0;i<A.length;i++){const a=A[i],b=A[(i+1)%A.length];let gap=b.ang-a.ang;if(i===A.length-1)gap+=Math.PI*2;if(gap<.5||gap>2.5)continue;   // round off each kerbed corner
  const ua=[Math.cos(a.ang),Math.sin(a.ang)],ub=[Math.cos(b.ang),Math.sin(b.ang)],pa=rnArmPt(n,a,0,a.road.cw/2),pb=rnArmPt(n,b,0,-b.road.cw/2);
  const den=ua[0]*ub[1]-ua[1]*ub[0];if(Math.abs(den)<.2)continue;const t1=((pb[0]-pa[0])*ub[1]-(pb[1]-pa[1])*ub[0])/den,C=[pa[0]+ua[0]*t1,pa[1]+ua[1]*t1];
  const Rf=Math.min(260,a.r*.6,b.r*.6),tt=Rf/Math.tan(gap/2),Ta=[C[0]+ua[0]*tt,C[1]+ua[1]*tt],Tb=[C[0]+ub[0]*tt,C[1]+ub[1]*tt],bx=ua[0]+ub[0],by=ua[1]+ub[1],bl=Math.hypot(bx,by),dO=Rf/Math.sin(gap/2),O=[C[0]+bx/bl*dO,C[1]+by/bl*dO];
  let g0=Math.atan2(Ta[1]-O[1],Ta[0]-O[0]),g1=Math.atan2(Tb[1]-O[1],Tb[0]-O[0]),dg=rnWrap(g1-g0);const arc=[];for(let k=0;k<=12;k++){const g=g0+dg*k/12;arc.push([O[0]+Math.cos(g)*Rf,O[1]+Math.sin(g)*Rf])}
  gp([C,...arc],tar);gl([C,Ta],tar,26);gl([C,Tb],tar,26);const [c1,c2]=RN_KERB(n.sty);gl(arc,c1,22);G.setLineDash([50,50]);gl(arc,c2,22);G.setLineDash([])}
 if(round){gd(n.x,n.y,RN_ISLAND+16,RN_KERB(n.sty)[0]);G.setLineDash([60,60]);G.strokeStyle=RN_KERB(n.sty)[1];G.lineWidth=32;G.beginPath();G.arc(n.x,n.y,RN_ISLAND,0,7);G.stroke();G.setLineDash([]);   // the island
  gd(n.x,n.y,RN_ISLAND-16,'#5d8743');for(let i=0;i<70;i++){const g=i/70*Math.PI*2,rr=RN_ISLAND-60+(i%2)*18;gd(n.x+Math.cos(g)*rr,n.y+Math.sin(g)*rr,15,['#e0503a','#f2c23a','#f4f0e6','#d0508a'][i%4])}
  for(let i=0;i<240;i++){const s=n.x+i*1.7,g=rnd(s)*6.3,rr=rnd(s+.4)*(RN_ISLAND-90);gr(n.x+Math.cos(g)*rr,n.y+Math.sin(g)*rr,5,12,'rgba(150,190,90,.3)')}
  gd(n.x+14,n.y+18,150,'rgba(0,0,0,.25)');gd(n.x,n.y,150,'#c9c1ae');gd(n.x,n.y,124,'#8e8a80');gd(n.x,n.y,110,'#4f93b4');gd(n.x-20,n.y-24,60,'rgba(255,255,255,.18)');gd(n.x,n.y,34,'#b8b1a0');   // a fountain
  G.setLineDash([90,70]);G.strokeStyle='rgba(232,228,214,.55)';G.lineWidth=10;G.beginPath();G.arc(n.x,n.y,RN_OUTER-40,0,7);G.stroke();G.setLineDash([])}
 for(const a of A){const q=a.road,h=q.cw/2,med=(q.median||0)/2;
  for(let o=-h+30;o<h-50;o+=76)gp(rnQuad(n,a,a.r-190,a.r-50,o,o+40),'rgba(236,232,220,.9)');   // the zebra crossing
  if(n.ctl==='round')for(let o=med+20;o<h-40;o+=70)gp([rnArmPt(n,a,a.r-10,o),rnArmPt(n,a,a.r-10,o+46),rnArmPt(n,a,a.r-40,o+23)],'rgba(236,232,220,.9)');   // give way: shark's teeth
  else if(n.ctl==='lights'||a.stop)gp(rnQuad(n,a,a.r-(a.stop?30:22),a.r,med,h-10),'rgba(236,232,220,.92)');   // the stop line
  if(a.stop&&a.edge.len>a.r+700){const p=rnArmPt(n,a,a.r+170,q.lane);G.save();G.translate(p[0],p[1]);G.rotate(a.ang+Math.PI+Math.PI/2);G.font='bold 70px system-ui,sans-serif';G.textAlign='center';
   G.save();G.scale(1,1.6);G.fillStyle='rgba(236,232,220,.85)';G.fillText('STOP',0,8);G.restore();G.restore()}
  if(a.edge.len>a.r+1200&&n.arms.length>2)rnArrow(n,a)}}
function rnArrow(n,a){const p=rnArmPt(n,a,a.r+480,a.road.lane),h=a.ang+Math.PI,col='rgba(236,232,220,.8)';   // what you can do at the junction ahead, painted in your lane
 let L=0,S=0,Rt=0;for(const b of n.arms){if(b===a)continue;const d=rnWrap(b.ang-h);if(Math.abs(d)<.5)S=1;else if(d<0)L=1;else Rt=1}
 G.save();G.translate(p[0],p[1]);G.rotate(h);G.fillStyle=col;G.strokeStyle=col;G.lineWidth=18;G.lineCap='butt';
 G.beginPath();G.moveTo(-170,0);G.lineTo(S?60:-10,0);G.stroke();
 if(S){G.beginPath();G.moveTo(130,0);G.lineTo(50,-36);G.lineTo(50,36);G.fill()}
 for(const [on,sg] of [[L,-1],[Rt,1]]){if(!on)continue;G.beginPath();G.moveTo(-30,0);G.quadraticCurveTo(10,0,10,sg*55);G.stroke();G.beginPath();G.moveTo(10,sg*125);G.lineTo(-26,sg*50);G.lineTo(46,sg*50);G.fill()}
 G.restore()}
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
