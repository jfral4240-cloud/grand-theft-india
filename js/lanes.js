// Getting about in the slums. Dharavi, Jari Mari, Behrampada and Antop Hill are all built from the same recipe, a maze of
// crooked gullies (js/dharavi.js, mazeSlum in js/mainland.js). This eases that maze before it is carved: a few wide, paved
// main lanes run nearly straight from gate to gate and join up the station, the bazaar and home; most dead ends are knocked
// through to the next gully; everything else is a little wider. Then come the lamps and the direction boards.
const LANE_AREAS=[],LANE_SIGNS=[],LANE_LAMPS=[],LANE_W=200;   // a main lane is 2 m wide; an ordinary gully 1.1 to 1.5 m
const LANE_WIDER=36,LANE_LEAVE=.2,LANE_LOOPS=.12;             // how much wider the ordinary ones get, how many dead ends stay, how many extra loops
// o: the maze as built so far. nodes (NX by NY, some dead), linked (a set of key(a,b)), gullies, crosses(a,b) (something solid
// in the way), wet(n) (a junction that lies in the drain), keep (dead ends that must stay: the back-room gun shops), rr (random
// numbers of our own, so the rest of the slum comes out as it always did) and lanes: [{name, via}], where via is a list of
// places [x,y] to go through, or {raw:[[x,y]...]} for a stretch that leaves the grid of junctions (a footbridge, a way out)
function easeMaze(o){const {nodes,NX,NY,linked,key,gullies,rr}=o,D=[[0,-1],[1,0],[0,1],[-1,0]],keep=new Set(o.keep),wet=o.wet||(()=>false);
 const at=(i,j)=>i<0||j<0||i>=NX||j>=NY?null:nodes[j*NX+i],has=(a,b)=>!!a&&!!b&&linked.has(key(a,b));
 const nbrs=n=>D.map(([a,b])=>at(n.i+a,n.j+b)).filter(m=>m&&!m.dead),usable=n=>!n.dead&&!keep.has(n)&&!wet(n);
 // --- the main lanes: the straightest way from place to place, along the junctions ---
 const live=nodes.filter(usable),nearest=(x,y)=>live.reduce((m,n)=>Math.hypot(n.x-x,n.y-y)<Math.hypot(m.x-x,m.y-y)?n:m);
 const route=(a,b)=>{const id=(n,d)=>(n.j*NX+n.i)*5+d,open=[{n:a,d:4,g:0,f:0,p:null}],done=new Set(),l=Math.hypot(b.x-a.x,b.y-a.y)||1,offLine=n=>Math.abs((n.x-a.x)*(b.y-a.y)-(n.y-a.y)*(b.x-a.x))/l/365;
  while(open.length){let k=0;for(let i=1;i<open.length;i++)if(open[i].f<open[k].f)k=i;const c=open.splice(k,1)[0];if(done.has(id(c.n,c.d)))continue;done.add(id(c.n,c.d));
   if(c.n===b){const out=[];for(let q=c;q;q=q.p)out.push(q.n);return out.reverse()}
   for(let d=0;d<4;d++){const m=at(c.n.i+D[d][0],c.n.j+D[d][1]);if(!m||!usable(m)||done.has(id(m,d))||o.crosses(c.n,m))continue;
    const g=c.g+1+(c.d<4&&c.d!==d?.8:0)+offLine(m)*.12;open.push({n:m,d,g,f:g+Math.abs(m.i-b.i)+Math.abs(m.j-b.j),p:c})}}
  return[a]};
 const lanes=[],main=new Map();
 for(const L of o.lanes){const pts=[];let last=null;
  for(const v of L.via){if(v.raw){for(const [x,y] of v.raw)pts.push({x,y});last=null;continue}
   const n=nearest(v[0],v[1]);if(last)pts.push(...route(last,n).slice(1));else pts.push(n);last=pts[pts.length-1]}
  const lane={name:L.name,w:LANE_W,pts:pts.filter((p,i)=>!i||p!==pts[i-1])};lanes.push(lane);
  for(let i=1;i<lane.pts.length;i++){const a=lane.pts[i-1],b=lane.pts[i];if(a.i!=null&&b.i!=null){const k=key(a,b);linked.add(k);if(!main.has(k))main.set(k,lane)}}}
 // pull their junctions into line, so you can see down them; the side gullies come along, as they share the junctions
 {const to=new Map(),aim=(n,k,v)=>{const q=to.get(n)||{};q[k]=v;to.set(n,q)};
  for(const L of lanes)for(const [same,k] of [['i','x'],['j','y']])for(let i=0;i<L.pts.length;){let e=i;while(e+1<L.pts.length&&L.pts[i][same]!=null&&L.pts[e+1][same]===L.pts[i][same])e++;
   if(e>i)for(let t=i;t<=e;t++){const w=L.pts.slice(Math.max(i,t-3),Math.min(e,t+3)+1);aim(L.pts[t],k,L.pts[t][k]*.2+w.reduce((s,q)=>s+q[k],0)/w.length*.8)}i=e+1}
  for(const [n,q] of to){const x=n.x,y=n.y;Object.assign(n,q);if(nbrs(n).some(m=>has(n,m)&&o.crosses(n,m))){n.x=x;n.y=y}}}
 const byKey=new Map();for(const g of gullies)if(g.a.i!=null&&g.b.i!=null)byKey.set(key(g.a,g.b),g);
 for(const L of lanes)for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i],k=a.i!=null&&b.i!=null?key(a,b):null,g=k&&byKey.get(k);
  if(g){if(!g.main){g.main=L;g.w=LANE_W}}else if(!(a.open&&b.open)){const q={a,b,w:LANE_W,seed:Math.floor(rr()*1e6),main:L};gullies.push(q);if(k)byKey.set(k,q)}}
 for(const q of o.places||[])if(q.link){const [n,L]=lanes.flatMap(l=>l.pts.map(p=>[p,l])).reduce((m,e)=>Math.hypot(e[0].x-q.x,e[0].y-q.y)<Math.hypot(m[0].x-q.x,m[0].y-q.y)?e:m);gullies.push({a:{x:q.x,y:q.y},b:n,w:150,seed:Math.floor(rr()*1e6),main:L})}   // a place set back from its lane gets a way in
 // --- no swastika-like shapes (see js/dharavi.js): never add a link that makes one ---
 const pinwheel=c=>{if(!c||c.dead)return null;for(const turn of [1,3]){const arms=[];
  for(let k=0;k<4;k++){const n=at(c.i+D[k][0],c.j+D[k][1]);if(!has(c,n))break;const t=at(n.i+D[(k+turn)%4][0],n.j+D[(k+turn)%4][1]);if(!has(n,t))break;arms.push([n,t],[c,n])}
  if(arms.length===8)return arms}return null};
 const ways=new Map(),count=(n,v)=>ways.set(n,(ways.get(n)||0)+v);for(const g of gullies){count(g.a,1);count(g.b,1)}
 const join=(a,b)=>{const k=key(a,b);linked.add(k);if([a,b,...nbrs(a),...nbrs(b)].some(pinwheel)){linked.delete(k);return false}
  if(!(a.open&&b.open)){const g={a,b,w:72+rr()*44,seed:Math.floor(rr()*1e6)};gullies.push(g);byKey.set(k,g)}count(a,1);count(b,1);return true};
 const free=(a,b)=>usable(b)&&!has(a,b)&&!o.crosses(a,b);
 // --- most dead ends go through to the next gully: straight on if they can, and to another dead end above all ---
 for(const n of nodes){if(!usable(n)||n.open||ways.get(n)!==1||rr()<LANE_LEAVE)continue;const from=nbrs(n).find(m=>has(n,m));
  const go=nbrs(n).filter(m=>free(n,m)).map(m=>({m,s:(ways.get(m)===1?2:0)+(from&&m.i-n.i===n.i-from.i&&m.j-n.j===n.j-from.j?1:0)+rr()*.5})).sort((a,b)=>b.s-a.s);
  for(const q of go)if(join(n,q.m))break}
 for(const n of nodes)if(usable(n))for(const [a,b] of [[1,0],[0,1]]){const m=at(n.i+a,n.j+b);if(m&&rr()<LANE_LOOPS&&free(n,m))join(n,m)}
 // a main lane may have made one: take out one of its ordinary gullies, as long as you can still get round
 const spread=from=>{const s=new Set([from]),q=[from];while(q.length){const u=q.pop();for(const v of nbrs(u))if(!s.has(v)&&has(u,v)){s.add(v);q.push(v)}}return s};
 for(let pass=0;pass<40;pass++){let fixed=0;
  for(const c of nodes){const arms=pinwheel(c);if(!arms)continue;
   for(const [a,b] of arms){const k=key(a,b);if(main.has(k)||keep.has(a)||keep.has(b))continue;linked.delete(k);if(!spread(a).has(b)){linked.add(k);continue}
    const g=byKey.get(k);if(g)gullies.splice(gullies.indexOf(g),1);byKey.delete(k);fixed++;break}}
  if(!fixed)break}
 for(const g of gullies)if(!g.main&&!keep.has(g.a)&&!keep.has(g.b))g.w+=LANE_WIDER;
 LANE_AREAS.push({name:o.name,lanes,markets:o.markets||[],places:o.places||[],lost:nodes.filter(pinwheel).length});
 return{lanes,lost:nodes.filter(pinwheel).length}}
// the lane that runs through a point, if it is one of the main ones
function laneAt(x,y){for(const A of LANE_AREAS)for(const L of A.lanes)for(let i=1;i<L.pts.length;i++){const a=L.pts[i-1],b=L.pts[i];if(segDist(x,y,a.x,a.y,b.x,b.y)<L.w/2+15)return L}return null}
const lanePlace=(x,y,or,area)=>{const L=laneAt(x,y);return L?(area?area+' · ':'')+L.name:or};
// on the map and the minimap: main lanes stand out from the gullies (Dharavi's own show through from the walk grid)
function lanesMap(name,gullies=[]){for(const g of gullies)gl([[g.a.x,g.a.y],[g.b.x,g.b.y]],'#96886e',g.w,'round');for(const A of LANE_AREAS)if(A.name===name)for(const L of A.lanes)gl(L.pts.map(p=>[p.x,p.y]),'#e2d2a6',L.w,'round')}
// ---------- what the lanes lead to: which way to go at every crossing, worked out along the main lanes ----------
function lanesFinish(){const M=MAIN;
 const roadBy=(x,y)=>{let best=null,bd=2600;const see=(name,d)=>{if(name&&d<bd){bd=d;best=name}};
  if(M){for(const q of MROADS)see(q.name,pathDist(q.pts,x,y));for(const T of M.towns)for(const q of T.roads)see(q.name,segDist(x,y,q.x+(q.v?q.w/2:0),q.y+(q.v?0:q.h/2),q.x+(q.v?q.w/2:q.w),q.y+(q.v?q.h:q.h/2)))}
  if(SOUTH)for(const q of SROADS)if(!q.hide)see(q.name,pathDist(q.pts,x,y));return best};
 for(const A of LANE_AREAS)for(const L of A.lanes)for(const [p,q] of [[L.pts[0],L.pts[1]],[L.pts[L.pts.length-1],L.pts[L.pts.length-2]]]){if(p.i!=null)continue;   // a way out stops short of whatever stands outside
  const l=Math.hypot(p.x-q.x,p.y-q.y)||1;let k=0;while(k<l&&!worldBlocked(q.x+(p.x-q.x)*Math.min(1,(k+20)/l),q.y+(p.y-q.y)*Math.min(1,(k+20)/l),70))k+=20;k=Math.min(k,l);p.x=q.x+(p.x-q.x)*k/l;p.y=q.y+(p.y-q.y)*k/l}
 for(const A of LANE_AREAS){const net=new Map(),arm=(a,b,lane,w)=>{for(const [p,q] of [[a,b],[b,a]]){if(!net.has(p))net.set(p,[]);const l=net.get(p);if(!l.some(e=>e.to===q))l.push({to:q,len:Math.hypot(q.x-p.x,q.y-p.y),ang:Math.atan2(q.y-p.y,q.x-p.x),lane,w})}};
  const segs=[];for(const L of A.lanes)for(let i=1;i<L.pts.length;i++)if(!segs.some(s=>s.a===L.pts[i]&&s.b===L.pts[i-1]||s.a===L.pts[i-1]&&s.b===L.pts[i]))segs.push({a:L.pts[i-1],b:L.pts[i],L});
  // where they cross the bazaar, the bazaar is a way to go too
  const stops=[],ends=A.markets.map(m=>[m[0],m[m.length-1]].map(([x,y])=>({x,y})));A.markets.forEach((m,mi)=>{const run=[],total=lenOf(m);let s0=0;for(let i=1;i<m.length;i++){const [ax,ay]=m[i-1],[bx,by]=m[i],l=Math.hypot(bx-ax,by-ay);
    for(const s of [...segs]){const rx=bx-ax,ry=by-ay,sx=s.b.x-s.a.x,sy=s.b.y-s.a.y,den=rx*sy-ry*sx;if(Math.abs(den)<1)continue;const t=((s.a.x-ax)*sy-(s.a.y-ay)*sx)/den,u=((s.a.x-ax)*ry-(s.a.y-ay)*rx)/den;if(t<0||t>1||u<0||u>1)continue;
     let X=u<.02?s.a:u>.98?s.b:null;if(!X){X={x:ax+rx*t,y:ay+ry*t};segs.splice(segs.indexOf(s),1,{a:s.a,b:X,L:s.L},{a:X,b:s.b,L:s.L})}
     if(!run.some(q=>q.X===X))run.push({X,s:s0+l*t})}s0+=l}
   ends.forEach((pair,k)=>pair.forEach((X,e)=>{if(k===mi){if(!run.some(q=>Math.hypot(q.X.x-X.x,q.X.y-X.y)<200))run.push({X,s:e?total:0});return}   // its two ends, and where another bazaar lane meets it
     let s=0,bs=0,bd=200;for(let i=1;i<m.length;i++){const [ax,ay]=m[i-1],[bx,by]=m[i],l=Math.hypot(bx-ax,by-ay),t=Math.max(0,Math.min(1,((X.x-ax)*(bx-ax)+(X.y-ay)*(by-ay))/l/l)),d=Math.hypot(ax+(bx-ax)*t-X.x,ay+(by-ay)*t-X.y);if(d<bd){bd=d;bs=s+l*t}s+=l}
     if(bd<200)run.push({X,s:bs})}));
   run.sort((a,b)=>a.s-b.s);for(let i=1;i<run.length;i++)arm(run[i-1].X,run[i].X,{name:'BAZAAR',bazaar:1},MARKET_W);stops.push(...run.map(q=>q.X))});
  for(const s of segs)arm(s.a,s.b,s.L,s.L.w);
  // the places the boards point to
  const all=[...net.keys()],to=[...A.places];
  // the way on foot from a place to the nearest point of a lane: how far, and which way it sets off from there
  const walkFrom=(x,y,most)=>{const C=20,N=95,W=N*2+1,X0=x-N*C,Y0=y-N*C,cell=(a,b)=>Math.floor((b-Y0)/C+.5)*W+Math.floor((a-X0)/C+.5),pt=k=>[X0+k%W*C,Y0+Math.floor(k/W)*C],by=new Int32Array(W*W).fill(-1),far=new Int32Array(W*W),goal=new Map();
   for(const p of all)if(Math.abs(p.x-x)<N*C-30&&Math.abs(p.y-y)<N*C-30)goal.set(cell(p.x,p.y),p);
   let s=-1;for(let r=0;r<9&&s<0;r++)for(let i=-r;i<=r&&s<0;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r&&!worldBlocked(x+i*C,y+j*C)){s=(N+j)*W+N+i;break}   // the nearest spot you can stand on
   if(s<0)return null;const q=[s];by[s]=s;
   for(let n=0;n<q.length;n++){const k=q[n],p=goal.get(k);if(far[k]*C*.9>most)return null;
    if(p){let t=k;for(let i=0;i<9&&by[t]!==t;i++)t=by[t];const [a,b]=pt(t);return{p,d:far[k]*C*.9,ang:Math.atan2(b-p.y,a-p.x)}}
    const i=k%W,j=Math.floor(k/W);if(i<1||j<1||i>W-2||j>W-2)continue;for(const m of [k+1,k-1,k+W,k-W])if(by[m]<0&&!worldBlocked(...pt(m))){by[m]=k;far[m]=far[k]+1;q.push(m)}}return null};
  if(stops.length)to.push({name:'BAZAAR',at:stops});
  if(A.name==='DHARAVI'){for(const g of M?M.dGates:[]){const n=roadBy(g.x+g.nx*700,g.y+g.ny*700);to.push({name:n||(g.ny<0?'NORTH GATE':'SOUTH GATE'),x:g.x-g.nx*60,y:g.y-g.ny*60})}
   if(GUN_SPOT)to.push({name:'KEY MAKER',x:GUN_SPOT.x,y:GUN_SPOT.y,upTo:9000})}
  else{const K=M&&M.slums.find(S=>S.name===A.name);if(K&&K.katta)to.push({name:'KEY MAKER',x:K.katta.x,y:K.katta.y,upTo:9000});
   for(const L of A.lanes)for(const p of [L.pts[0],L.pts[L.pts.length-1]]){const n=roadBy(p.x,p.y);if(n)to.push({name:n,at:[p]})}}
  const dist=[];for(const q of to){let from=q.at;if(!from){const w=walkFrom(q.x,q.y,q.upTo?1800:3000);if(!w)continue;if(w.d>100){const e={x:q.x,y:q.y};arm(w.p,e,null,0);const a=net.get(w.p).find(v=>v.to===e);a.len=net.get(e)[0].len=w.d;a.ang=w.ang;from=[e]}else from=[w.p]}
   const same=dist.find(d=>d.name===q.name);if(same)same.from.push(...from);else dist.push({name:q.name,home:q.home,upTo:q.upTo,from:[...from]})}
  for(const d of dist){d.D=new Map(d.from.map(p=>[p,0]));const q=[...d.from];while(q.length){let k=0;for(let i=1;i<q.length;i++)if(d.D.get(q[i])<d.D.get(q[k]))k=i;const p=q.splice(k,1)[0];for(const e of net.get(p)||[]){const v=d.D.get(p)+e.len;if(v<(d.D.get(e.to)??1e9)-1e-6){d.D.set(e.to,v);q.push(e.to)}}}}
  A.net=net;A.dist=dist;
  // a board over every way into a crossing, for whoever is walking up to it; on its back, the lane you are about to take
  for(const [X,arms] of net){if(arms.length<3)continue;
   const ways=dist.map(d=>{const v=arms.map(e=>({e,v:(d.D.get(e.to)??1e9)+e.len})).sort((a,b)=>a.v-b.v)[0];return{d,e:v.e,v:v.v}}).filter(w=>w.v<(w.d.upTo||4e4)&&(w.d.D.get(X)||0)>120).sort((a,b)=>a.v-b.v);
   const m=v=>Math.max(5,Math.round(v/500)*5)+' m',row=(w,arrow)=>({arrow,name:w.d.name,far:m(w.v),home:w.d.home});
   const s={x:X.x,y:X.y,boards:[],rows:[]};
   for(const e of arms){const mine=ways.filter(w=>w.e===e);if(mine.length)for(const w of mine.slice(0,2))s.rows.push(row(w,e.ang));
    if(!e.lane)continue;const nx=net.get(e.to),on=nx.length===2&&nx.find(q=>q.to!==X),turn=on?Math.abs(Math.atan2(Math.sin(on.ang-e.ang),Math.cos(on.ang-e.ang))):9,reach=nx.length>2?e.len*.45:e.len-40+(turn<.35?on.len*.6:0);   // up to half way to the next crossing
    const d=Math.min(reach,Math.max(...arms.filter(q=>q!==e).map(q=>q.w||0))/2+70);if(d<110)continue;const far=d>e.len,x=X.x+Math.cos(e.ang)*Math.min(d,e.len)+(far?Math.cos(on.ang)*(d-e.len):0),y=X.y+Math.sin(e.ang)*Math.min(d,e.len)+(far?Math.sin(on.ang)*(d-e.len):0);if(worldBlocked(x,y,40))continue;
    const front=[],turns={};for(const w of ways){if(w.e===e)continue;let t=w.e.ang-(e.ang+Math.PI);t=Math.atan2(Math.sin(t),Math.cos(t));const k=Math.abs(t)<.79?0:t<0?-1:1;turns[k]=(turns[k]||0)+1;if(turns[k]<=2&&front.length<4)front.push({...row(w,0),turn:k})}
    front.sort((a,b)=>Math.abs(a.turn)-Math.abs(b.turn)||a.turn-b.turn);
    s.boards.push({x,y,ang:e.ang,w:e.w,front,back:{lane:e.lane.name,rows:mine.slice(0,2).map(w=>({...row(w,0),turn:0}))}})}
   if(s.boards.length)LANE_SIGNS.push(s)}
  // a lamp every nine metres or so, on alternate sides, against the wall
  let n=0;for(const s of segs){const l=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),ux=(s.b.x-s.a.x)/l,uy=(s.b.y-s.a.y)/l;for(let t=l/2;t<l;t+=900){if(n++%2)continue;const o=n%4<2?1:-1,x=s.a.x+ux*t,y=s.a.y+uy*t;
    let k=0;while(k<170&&!worldBlocked(x-uy*o*(k+8),y+ux*o*(k+8),3))k+=6;if(k>=170||k<50)continue;const bx=x-uy*o*k,by=y+ux*o*k;
    if(!LANE_SIGNS.some(q=>q.boards.some(b=>Math.hypot(b.x-bx,b.y-by)<170)))LANE_LAMPS.push({x:bx,y:by,hx:bx+uy*o*40,hy:by-ux*o*40})}}}
 // nobody in the slums walks through a cow, a stall or a wall
 {const slum=q=>inDharavi(q.x,q.y)||(M?M.slums:[]).some(S=>inside(q.x,q.y,S.box)),shut=p=>{const m=Math.ceil(Math.hypot(p.b.x-p.a.x,p.b.y-p.a.y)/30);for(let i=0;i<=m;i++)if(worldBlocked(p.a.x+(p.b.x-p.a.x)*i/m,p.a.y+(p.b.y-p.a.y)*i/m,12))return true;return false};
  for(let i=PEOPLE.length-1;i>=0;i--){const p=PEOPLE[i];if(p.a&&p.b&&slum(p.a)&&slum(p.b)&&shut(p))PEOPLE.splice(i,1)}}
 // in the flat view: a plate on the roof by each crossing, and the lamps
 for(const s of LANE_SIGNS){const h=s.rows.length*27+12;add({x:s.x+80,y:s.y-120-h,w:300,h:h+10,layer:10,draw:()=>drawLaneSign(s)})}
 for(const l of LANE_LAMPS)add({x:l.x-50,y:l.y-50,w:100,h:100,layer:10,draw:()=>drawLaneLamp(l)})}
// a main lane's paving, seen from above: concrete slabs between two drains (the ground of the 3D view is painted with this too)
function drawLane(g){const {a,b,w,seed:s}=g,len=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/len,uy=(b.y-a.y)/len,nx=-uy,ny=ux,on=(t,o)=>[a.x+ux*t+nx*o,a.y+uy*t+ny*o];
 gl([[a.x,a.y],[b.x,b.y]],'#8b8375',w,'round');
 for(const e of [-1,1])gl([on(0,e*(w/2-8)),on(len,e*(w/2-8))],'rgba(44,48,42,.8)',8);
 for(let t=45;t<len;t+=90)gl([on(t,-w/2+16),on(t,w/2-16)],'rgba(48,42,34,.38)',3);gl([on(0,0),on(len,0)],'rgba(48,42,34,.22)',3);
 for(let i=0;i<len/45;i++){const [x,y]=on(rnd(s+i)*len,(rnd(s+i+.5)-.5)*(w-50));ge(x,y,10+rnd(s+i+.2)*22,6+rnd(s+i+.3)*12,rnd(s+i)*3,i%3?'rgba(70,60,46,.20)':'rgba(214,206,186,.22)')}}
function drawLaneSign(s){const h=s.rows.length*27+12,l=s.x+112,t=s.y-114-h;gr(l+5,t+7,250,h,'rgba(0,0,0,.3)');gr(l,t,250,h,'#e9dfc3');gr(l+4,t+4,242,h-8,'#17426b');
 s.rows.forEach((r,i)=>{const y=t+20+i*27;G.save();G.translate(l+21,y);G.rotate(r.arrow);gp([[-9,-4],[1,-4],[1,-9],[11,0],[1,9],[1,4],[-9,4]],'#fff');G.restore();
  G.font='bold 18px system-ui,sans-serif';G.textAlign='left';G.fillStyle=r.home?'#ffd257':'#fff';G.fillText(r.name,l+40,y+6,140);G.textAlign='right';G.fillStyle='#bcd4ea';G.fillText(r.far,l+240,y+6);G.textAlign='center'})}
function drawLaneLamp(l){gl([[l.x,l.y],[l.hx,l.hy]],'#4a4f55',6);gd(l.x,l.y,8,'#3a3f44');gd(l.hx,l.hy,9,'#efe2b8')}
// ---------- house walls worn down to a stump ----------
// The 3D view draws no wall for a scrap of house smaller than half a square metre, so there must be nothing there to bump into either.
function clearStumps(houses){const SMALL=56,BK=80,boxes=[],near=new Map(),W=170,loc=new Uint8Array(W*W),st=new Int32Array(W*W);
 for(const h of houses){const i=Math.floor((h.x-GX0)/CELL),j=Math.floor((h.y-GY0)/CELL),B={i,j,w:Math.floor((h.x+h.w-GX0)/CELL)-i+1,n:Math.floor((h.y+h.h-GY0)/CELL)-j+1};if(B.w>W-2||B.n>W-2)continue;boxes.push(B);
  for(let a=Math.floor(i/BK);a<=Math.floor((i+B.w)/BK);a++)for(let b=Math.floor(j/BK);b<=Math.floor((j+B.n)/BK);b++){const k=a*4096+b;if(!near.has(k))near.set(k,[]);near.get(k).push(B)}}
 // the house's cells copied out with an empty border, then filled piece by piece: gives back how many there are of each
 const copy=B=>{let some=0;for(let j=0;j<B.n+2;j++)for(let i=0,k=j*W,g=(B.j+j-1)*GW+B.i-1;i<B.w+2;i++)some+=loc[k+i]=i&&j&&i<=B.w&&j<=B.n&&gridAt(g+i)===1?1:0;return some};
 const flood=k0=>{let n=1;st[0]=k0;loc[k0]=0;for(let q=0;q<n;q++){const k=st[q];if(loc[k-1]){loc[k-1]=0;st[n++]=k-1}if(loc[k+1]){loc[k+1]=0;st[n++]=k+1}if(loc[k-W]){loc[k-W]=0;st[n++]=k-W}if(loc[k+W]){loc[k+W]=0;st[n++]=k+W}}return n};
 const scraps=[];for(const B of boxes){let left=copy(B);if(!left||left===B.w*B.n)continue;
  for(let j=1;j<=B.n&&left;j++)for(let i=1;i<=B.w&&left;i++){if(!loc[j*W+i])continue;const n=flood(j*W+i);left-=n;if(n<SMALL)scraps.push({B,c:Array.from(st.subarray(0,n),k=>[B.i+k%W-1,B.j+Math.floor(k/W)-1])})}}
 for(const s of scraps)for(const [i,j] of s.c){let drawn=false;   // houses overlap a little: the next one may draw it
  for(const b of near.get(Math.floor(i/BK)*4096+Math.floor(j/BK))||[]){if(b===s.B||i<b.i||j<b.j||i>=b.i+b.w||j>=b.j+b.n||gridAt(j*GW+i)!==1)continue;copy(b);if(flood((j-b.j+1)*W+i-b.i+1)>=SMALL){drawn=true;break}}
  if(!drawn)gridSet(j*GW+i,0)}}
