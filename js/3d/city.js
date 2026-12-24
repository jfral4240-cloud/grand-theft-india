// The 3D view, part 5: the city's machinery. Everything that stands up is put down once as a small recipe at its place
// on the map (V.put); the map is cut into 51 m blocks, and a block's recipes are only turned into triangles when you
// come near it, a little at a time. Each block has a plain mesh (walls, roofs: seen from far off), a leafy one, and a
// detailed one (doors, pots, railings) that shows close by. The recipes are in js/3d/slum.js, towns.js and places.js.
(()=>{const V=V3,T=THREE,U=V.U,CH=V.CH=5120,chunks=new Map();V.chunks=chunks;
const chunkAt=(x,y)=>{const i=Math.floor(x/CH),j=Math.floor(y/CH),k=i+','+j;let c=chunks.get(k);if(!c){c={i,j,k,items:[],top:3,state:0,seen:0,group:null,near:[],x:(i+.5)*CH*U,z:(j+.5)*CH*U};chunks.set(k,c)}return c};
// (x, y): the middle, in game pixels; h: how tall in metres; fn(A, B, D, sign) builds it. A plain, B close-up detail, D leaves
V.put=(x,y,h,fn)=>{const c=chunkAt(x,y);fn.q=(x/CH-c.i>=.5?1:0)+(y/CH-c.j>=.5?2:0);c.items.push(fn);if(h>c.top)c.top=h;return c};   // q: which quarter of the block its details belong to
// ---------- how high the solid cells are, for the camera ----------
const HC=40,HW=Math.ceil((WORLD.w-GX0)/HC),HH=Math.ceil((WORLD.h-GY0)/HC),HT=V.HT=new Uint8Array(HW*HH);
V.solid=(x,y,w,h,top)=>{const a=Math.max(0,Math.floor((x-GX0)/HC)),b=Math.min(HW-1,Math.floor((x+w-GX0)/HC)),c=Math.max(0,Math.floor((y-GY0)/HC)),d=Math.min(HH-1,Math.floor((y+h-GY0)/HC)),t=Math.min(255,Math.round(top*4));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const k=j*HW+i;if(HT[k]<t)HT[k]=t}};
V.heightAt=(x,y)=>{const i=Math.floor((x-GX0)/HC),j=Math.floor((y-GY0)/HC);return i<0||j<0||i>=HW||j>=HH?0:HT[j*HW+i]/4};
const cellAt=V.cellAt=(x,y)=>{const i=Math.floor((x-GX0)/CELL),j=Math.floor((y-GY0)/CELL);return i<0||j<0||i>=GW||j>=GH?2:gridAt(j*GW+i)};
// ---------- the outline of the solid cells inside a rectangle, as clean polygons (game pixels) ----------
V.outline=(r,ok=v=>v===1,tol=9)=>{const i0=Math.floor((r.x-GX0)/CELL),j0=Math.floor((r.y-GY0)/CELL),w=Math.floor((r.x+r.w-GX0)/CELL)-i0+1,h=Math.floor((r.y+r.h-GY0)/CELL)-j0+1,m=new Uint8Array((w+2)*(h+2)),W2=w+2;
 let n=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(ok(gridAt((j0+j)*GW+i0+i))){m[(j+1)*W2+i+1]=1;n++}if(!n)return[];
 if(n===w*h)return[[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]]];
 const nx=new Map(),V1=w+1,e=(a,b,c,d)=>{const k=b*V1+a,q=nx.get(k);if(q)q.push(d*V1+c);else nx.set(k,[d*V1+c])};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j+1)*W2+i+1;if(!m[k])continue;if(!m[k-W2])e(i,j,i+1,j);if(!m[k+1])e(i+1,j,i+1,j+1);if(!m[k+W2])e(i+1,j+1,i,j+1);if(!m[k-1])e(i,j+1,i,j)}
 const out=[];for(const [k0,q0] of nx)while(q0.length){const p=[k0];let k=q0.pop();while(k!==k0){p.push(k);const q=nx.get(k);if(!q||!q.length)break;k=q.pop()}
  const P=p.map(k=>[k%V1,Math.floor(k/V1)]);let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}if(A<24)continue;   // a speck, or a hole inside
  const s=simplify(P,tol/CELL);if(s.length>2)out.push(s.map(q=>[Math.min(r.x+r.w,Math.max(r.x,(i0+q[0])*CELL+GX0)),Math.min(r.y+r.h,Math.max(r.y,(j0+q[1])*CELL+GY0))]))}
 return out};
function simplify(P,tol){const n=P.length;let a=0,b=0,bd=-1;for(let i=0;i<n;i++){const d=(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2;if(d>bd){bd=d;b=i}}bd=-1;for(let i=0;i<n;i++){const d=(P[i][0]-P[b][0])**2+(P[i][1]-P[b][1])**2;if(d>bd){bd=d;a=i}}
 const run=(i,j)=>{const p=P[i%n],q=P[j%n],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;let k=-1,m=tol;for(let t=i+1;t<j;t++){const o=P[t%n],d=Math.abs((o[0]-p[0])*dy-(o[1]-p[1])*dx)/l;if(d>m){m=d;k=t}}return k<0?[p]:[...run(i,k),...run(k,j)]};
 if(b<a)b+=n;const out=[...run(a,b),...run(b,a+n)];return out}
V.areaOf=p=>{let A=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]}return A/2};
// push an outline in or out by d (game pixels); outlines from V.outline run clockwise on the map
V.inset=(p,d)=>{const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n];let ux=b[0]-a[0],uy=b[1]-a[1],l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;let vx=c[0]-b[0],vy=c[1]-b[1];l=Math.hypot(vx,vy)||1;vx/=l;vy/=l;const nx=-uy-vy,ny=ux+vx,k=nx*nx+ny*ny;if(k<.2){o.push([b[0]-uy*d,b[1]+ux*d]);continue}const s=2*d/k;o.push([b[0]+nx*s,b[1]+ny*s])}return o};
// ---------- turning recipes into meshes ----------
let mA=null,mB=null,mD=null,dB=null;
function mats(){mA=V.cityMat({});mB=V.cityMat({side:T.DoubleSide,def:{HOLES:1},a2c:1});mD=mB;dB=V.cityDepth();V.matA=mA;V.matB=mB;V.root=new T.Group();V.scene.add(V.root)}
V.mats=()=>{if(!mA)mats();return{mA,mB,dB}};
const sheetGeos=()=>{const m=new Map(),of=new Map();return{m,of,get:q=>{let g=m.get(q.s);if(!g){m.set(q.s,g=new V.Geo(256));of.set(q.s,new Set())}const u=of.get(q.s);if(!u.has(q)){u.add(q);V.signHold(q)}return g}}};
// the boards of one sheet as a mesh. When its shape is thrown away, the boards are let go
const signMesh=(sg,i,s,once)=>{const g=s.geometry(once),u=sg.of.get(i);g.addEventListener('dispose',()=>{for(const q of u)V.signFree(q);u.clear()});return finish(g,V.sheets[i].mat,null,false)};
let SG=null;
// a painted board standing on a surface: its middle (x, y, z) and the way it faces (angle on the map), w by h metres
V.board=(g0,x,y,z,ang,w,h,text,o={})=>{const s=V.sign(text,w/h,o),g=SG.get(s);g.X=g0.X;g.Y=g0.Y;g.Z=g0.Z;g.C=g0.C;g.S=g0.S;g.K=g0.K;g.r=g.g=g.b=255;g.L=0;g.F=0;g.E=o.lit==null?90:o.lit;const c=Math.cos(ang),n=Math.sin(ang),k=w/2,off=o.off??.03;
 const a=[x+n*k+c*off,y-h/2,z-c*k+n*off],b=[x-n*k+c*off,y-h/2,z+c*k+n*off];g.quad(a,b,[b[0],y+h/2,b[2]],[a[0],y+h/2,a[2]],s.u1,s.v0,s.u0,s.v1,1,1);
 // the quad above is wound the other way round when it faces the viewer, so draw it from the reader's left
 g.i-=6;g.v-=4;g.quad(b,a,[a[0],y+h/2,a[2]],[b[0],y+h/2,b[2]],s.u0,s.v0,s.u1,s.v1,1,1)};
// lettering lying flat on the ground or a roof
V.flatSign=(g0,x,y,z,ang,w,h,text,o={})=>{const s=V.sign(text,w/h,o),g=SG.get(s);g.X=g0.X;g.Y=g0.Y;g.Z=g0.Z;g.C=g0.C;g.S=g0.S;g.K=g0.K;g.r=g.g=g.b=255;g.L=0;g.F=0;g.E=o.lit||0;const c=Math.cos(ang),n=Math.sin(ang),P=(a,b)=>[x+a*c-b*n,y,z+a*n+b*c];g.quad(P(-w/2,h/2),P(w/2,h/2),P(w/2,-h/2),P(-w/2,-h/2),s.u0,s.v0,s.u1,s.v1,1,1)};
const slim=g=>{g.thin=1;return g},GA=()=>slim(new V.Geo(16384));let PA=null,PB=null,PD=null;
function finish(geo,mat,depth,cast=true){const m=new T.Mesh(geo,mat);m.matrixAutoUpdate=false;m.castShadow=cast;m.receiveShadow=true;if(depth)m.customDepthMaterial=depth;return m}
V.collect=(fn)=>{SG=sheetGeos();const A=slim(new V.Geo(4096)),B=slim(new V.Geo(4096)),D=slim(new V.Geo(1024)),N=slim(new V.Geo(512));fn(A,B,D,N);const g=new T.Group();V.mats();if(A.i)g.add(finish(A.geometry(),mA));if(B.i)g.add(finish(B.geometry(),mB,dB));if(D.i)g.add(finish(D.geometry(),mD,dB));if(N.i)g.add(finish(N.geometry(),mA,null,false));for(const [i,s] of SG.m)g.add(signMesh(SG,i,s));return g};   // build something straight away (interiors). N throws no shadow
function*build(c){PA=PA||GA();PB=PB||[0,1,2,3].map(()=>slim(new V.Geo(8192)));PD=PD||GA();const A=PA.clear(),D=PD.clear(),sg=sheetGeos();for(const b of PB)b.clear();let t=performance.now();const lamps=[];
 for(const fn of c.items){SG=sg;V.lampSink=lamps;const B=PB[fn.q||0];try{fn(A,B,D)}catch(e){V.cityErr=(V.cityErr||0)+1;V.lastErr=e}A.st.length=B.st.length=D.st.length=0;for(const g of [A,B,D]){g.X=g.Y=g.Z=0;g.C=1;g.S=0;g.K=1;g.lo=g.hi=1}V.lampSink=null;if(performance.now()-t>1.8){yield;t=performance.now()}}
 const g=new T.Group();c.near=[];c.tris=c.trisB=0;c.lamps=lamps;yield;
 c.b=0;const own=G=>{const q=G.geometry(1);c.b+=q.userData.b;return q};
 if(A.i){g.add(finish(own(A),mA));c.tris=A.i/3;yield}
 if(D.i){g.add(finish(own(D),mD,dB));c.tris+=D.i/3;yield}
 for(let q=0;q<4;q++){const B=PB[q];if(!B.i)continue;const m=finish(own(B),mB,dB);m.visible=false;m.userData.q=q;m.userData.n=B.i/3;c.near.push(m);g.add(m);yield}
 for(const [i,s] of sg.m)g.add(signMesh(sg,i,s,1));
 g.matrixAutoUpdate=false;V.root.add(g);c.group=g;c.state=2;c.born=V.time}
const nearVis=(c,cx,cz)=>{const q=CH*U/4,n=V.q.near;let t=0;for(const m of c.near){const i=m.userData.q,x=c.x+(i&1?q:-q),z=c.z+(i&2?q:-q),v=Math.hypot(Math.max(Math.abs(cx-x)-q,0),Math.max(Math.abs(cz-z)-q,0))<n;m.visible=v;if(v)t+=m.userData.n}c.trisB=t};
function drop(c){if(!c.group)return;c.group.traverse(o=>{if(o.geometry)o.geometry.dispose()});V.root.remove(c.group);c.group=null;c.near=[];c.state=0}
// something here changed: the block is built again in the background. ang: a stall or a stretch of fence was smashed (half its length in metres): it disappears at once
let GONE=[];const goneOut=()=>{const g=V.u.uGone.value,n=Math.min(6,GONE.length);for(let i=0;i<n;i++){const q=GONE[GONE.length-1-i];g[i].set(q.x*U,q.y*U,Math.cos(q.a)*q.h,Math.sin(q.a)*q.h)}V.u.uGoneN.value=n};
V.rebuild=(x,y,ang,half=1.2,cx=x,cy=y)=>{const c=chunks.get(Math.floor(cx/CH)+','+Math.floor(cy/CH));if(c&&c.state)c.again=true;if(ang!=null&&c&&c.state===2){GONE.push({x,y,a:ang,h:half,c});goneOut()}};
let job=null;
const reach=c=>Math.min(V.q.far*1.02,95+c.top*16);   // how far off a block is worth drawing: low roofs vanish behind the front row long before towers do
let PX=0,PZ=0;
V.city=(cx,cz)=>{if(!mA)mats();PX=cx;PZ=cz;const half=CH*U/2,far=V.q.far,now=performance.now();let held=0;let best=null,bs=1e9;V.missing=0;
 for(const c of chunks.values()){const dx=Math.max(Math.abs(cx-c.x)-half,0),dz=Math.max(Math.abs(cz-c.z)-half,0),d=Math.hypot(dx,dz),r=reach(c);c.d=d;
  if(d<r){c.at=now;if(c.state===0||c.again){if(d<bs&&!(job&&job.c===c)){bs=d;best=c}if(d<60&&c.state===0)V.missing++}if(c.group){c.group.visible=true;nearVis(c,cx,cz)}}
  else if(c.group){c.group.visible=false;if(now-c.at>3500&&d>r*1.35+60)drop(c)}if(c.group)held+=c.b||0}
 if(held>V.room.blocks)for(const c of [...chunks.values()].filter(c=>c.group&&c.state===2&&!c.group.visible&&now-c.at>900&&!(job&&job.c===c)).sort((a,b)=>b.d-a.d)){held-=c.b||0;drop(c);if(held<=V.room.blocks)break}   // too much is being kept: what lies furthest behind goes first
 V.next=best};
V.paintCity=ms=>{const t=performance.now();while(performance.now()-t<ms){if(!job){const c=V.next;if(!c)return true;V.next=null;if(c.again){c.again=false;c.old=c.group;c.state=1}else c.state=1;job={c,g:build(c)};if(GONE.length)for(const q of GONE)if(q.c===c)q.on=1}
  if(job.g.next().done){const c=job.c;if(GONE.length){GONE=GONE.filter(q=>q.c!==c||!q.on);goneOut()}if(c.old){c.old.traverse(o=>{if(o.geometry)o.geometry.dispose()});V.root.remove(c.old);c.old=null}nearVis(c,PX,PZ);job=null;return false}}return false};
// the lamps and bulbs of the blocks near a point, thrown on the light map
V.cityLamps=(x,y,k)=>{if(k<=0)return;for(const c of chunks.values())if(c.lamps&&c.group&&c.d<70)for(const l of c.lamps)V.light(l[0],l[1],l[2],l[3]*k,l[4]*k,l[5]*k)};
V.cityBusy=()=>!!(job||V.next);V.cityHurry=()=>GONE.length>0;
V.cityStats=()=>{let n=0,t=0,b=0,v=0;for(const c of chunks.values())if(c.group){n++;if(c.group.visible){v++;t+=c.tris||0;b+=c.trisB||0}}return{chunks:chunks.size,built:n,visible:v,tris:t|0,detail:b|0,err:V.cityErr||0}};
V.cityVisible=v=>{if(V.root)V.root.visible=v};
})();
