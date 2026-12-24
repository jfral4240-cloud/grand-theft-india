// ---------- the open ground: grass, and HOOPS PARK ----------
// Everywhere outside the slums, ground that nothing stands on is grass: meadow between the towns and the main roads,
// verges round the buildings, mown lawns in the parks. All of it is painted by grassFill(), from two small repeating
// pictures (the colours of the land, and the blades), so a big field costs no more to paint than a small one and has
// no seams. js/mainland.js, js/south.js, js/govandi.js and js/country.js call it for their bare ground. The slums
// (Dharavi, Jari Mari, Behrampada, Antop Hill), the beaches, the mountains, Udyog Yard and the fields keep their own.
// In 3D the same painters say where the grass stands up: with GRASS_MASK on, grassFill() paints pure green (a touch
// of blue in it where it is mown) and nothing else in the game does, so whatever is still that at the end is grass (js/3d/green3.js).
// HOOPS PARK is a park with a full basketball court on the open ground beside Naka City Mall, north of Dharavi. A second
// crew plays Afgahan Queef in the middle of the court (js/queef.js). This file loads before js/mainland.js, which calls
// hoopsBuild() once its own ground is laid out.
let GRASS_MASK=false;
const GRASS_PIC={};
// a repeating canvas. land: 256 squares of 48 game pixels, the lie of the land; blades: 512 squares of 2, the grass itself
function grassPic(kind){if(GRASS_PIC[kind])return GRASS_PIC[kind];const land=kind==='land',N=land?256:512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),r=prng(land?77:31);
 if(land){const O=[[4,.42],[9,.28],[21,.18],[64,.12]].map(([n,a])=>{const v=[];for(let i=0;i<n*n;i++)v.push(r());return{n,a,v}});   // smooth noise that meets itself at the edges
  const at=(x,y)=>{let s=0;for(const {n,a,v} of O){const u=x/N*n,w=y/N*n,i=Math.floor(u),j=Math.floor(w),e=u-i,f=w-j,q=e*e*(3-2*e),p=f*f*(3-2*f),V=(a2,b2)=>v[(b2%n)*n+a2%n];s+=a*((V(i,j)*(1-q)+V(i+1,j)*q)*(1-p)+(V(i,j+1)*(1-q)+V(i+1,j+1)*q)*p)}return s};
  const P=[[.24,[74,104,46]],[.42,[98,130,60]],[.56,[118,146,68]],[.68,[138,154,76]],[.82,[152,150,84]]],im=g.createImageData(N,N);   // lush in the hollows, sun-bleached on the rises
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=at(x,y);let k=0;while(k<P.length-2&&v>P[k+1][0])k++;const [a,A]=P[k],[b,B]=P[k+1],f=Math.max(0,Math.min(1,(v-a)/(b-a)));for(let i=0;i<3;i++)im.data[(y*N+x)*4+i]=A[i]+(B[i]-A[i])*f;im.data[(y*N+x)*4+3]=255}
  g.putImageData(im,0,0)}
 else{const wrap=(x,y,m,fn)=>{for(const a of x<m?[0,N]:x>N-m?[0,-N]:[0])for(const b of y<m?[0,N]:y>N-m?[0,-N]:[0])fn(x+a,y+b)};
  for(let i=0;i<90;i++){const x=r()*N,y=r()*N,q=10+r()*26;wrap(x,y,40,(a,b)=>{g.fillStyle=i%2?'rgba(48,78,28,.10)':'rgba(170,190,100,.09)';g.beginPath();g.ellipse(a,b,q,q*(.5+r()*.4),r()*3,0,7);g.fill()})}   // clumps
  for(let i=0;i<2600;i++){const x=r()*N,y=r()*N,l=4+r()*7,s=(r()-.5)*4,k=i%5;wrap(x,y,14,(a,b)=>{g.strokeStyle=k<2?'rgba(38,66,22,.30)':k<4?'rgba(176,204,108,.26)':'rgba(206,196,128,.24)';g.lineWidth=1+(i%3)*.45;g.beginPath();g.moveTo(a,b);g.lineTo(a+s,b-l);g.stroke()})}
  for(let i=0;i<46;i++){const x=r()*N,y=r()*N,n=1+Math.floor(r()*4),c2=['#f4f1dc','#f2d84a','#f4f1dc','#e59ac0','#b79be6'][i%5];for(let k=0;k<n;k++){const a=x+(r()-.5)*16,b=y+(r()-.5)*16;g.fillStyle=c2;g.beginPath();g.arc(a,b,1.3+r()*.9,0,7);g.fill()}}}   // wild flowers
 return GRASS_PIC[kind]=c}
const grassPaint=(kind,s)=>{const k=kind+'P';let p=GRASS_PIC[k];if(!p){p=GRASS_PIC[k]=G.createPattern(grassPic(kind),'repeat');p.setTransform(new DOMMatrix([s,0,0,s,0,0]))}return p};
// grass over a rectangle (the caller has already cut out the shape it belongs to). kind: 'wild' meadow, 'lawn' mown, or a plain colour with blades on it
function grassFill(x,y,w,h,kind='wild'){if(off(x,y,x+w,y+h))return;
 if(CULL&&!G._mv){const a=Math.max(x,CULL.x),b=Math.max(y,CULL.y),c=Math.min(x+w,CULL.x+TSZ),d=Math.min(y+h,CULL.y+TSZ);x=a;y=b;w=c-a;h=d-b;if(w<=0||h<=0)return}   // only the square being painted
 if(GRASS_MASK){G.fillStyle=kind==='wild'?'#00ff00':'#00ff40';G.fillRect(x,y,w,h);return}
 G.fillStyle=kind==='wild'?grassPaint('land',48):kind==='lawn'?'#6b8c4a':kind;G.fillRect(x,y,w,h);
 if(kind==='lawn')for(let a=Math.floor(x/600)*600;a<x+w;a+=600)gr(a,y,300,h,'rgba(255,255,255,.035)');   // mown in stripes
 if(!G3||G3<1.9){G.fillStyle=grassPaint('blades',2);G.fillRect(x,y,w,h)}}   // far off the blades are too small to see
// bushes on the flat map (in 3D they stand up instead: js/3d/green3.js). n of them somewhere in a rectangle
function grassBushes(x,y,w,h,n,seed){if(V3.painting||GRASS_MASK)return;for(let i=0;i<n;i++){const s=seed+i*3.7,a=x+rnd(s)*w,b=y+rnd(s+.31)*h,r=20+rnd(s+.62)*22;gd(a+9,b+11,r,'rgba(0,0,0,.18)');gd(a,b,r,'#4f6b34');gd(a-r*.25,b-r*.28,r*.62,'#668544');
  if(rnd(s+.8)<.3)for(let k=0;k<5;k++)gd(a+(rnd(s+k)-.5)*r*1.3,b+(rnd(s+k+.5)-.5)*r*1.3,4,['#f2d84a','#f4f1dc','#e07aa4'][Math.floor(rnd(s+.9)*3)])}}
// trodden earth where people walk a lot
const grassWorn=(x,y,rx,ry,a=.5)=>{if(GRASS_MASK){if(a>=.5)ge(x,y,rx*.8,ry*.8,0,'#8a7a5a');return}ge(x,y,rx,ry,0,`rgba(146,126,88,${a*.55})`);ge(x,y,rx*.7,ry*.7,0,`rgba(146,126,88,${a*.6})`)};
// ================================================================ HOOPS PARK
const HOOPS={x:6200,y:-3950,w:3700,h:3750,name:'HOOPS PARK',on:false,court:{x:6650,y:-3350,w:2800,h:1500}};   // the court: 28 by 15 m
{const q=HOOPS,c=q.court,mx=c.x+c.w/2,cy=c.y+c.h/2;q.mid={x:mx,y:cy};q.pad={x:c.x-150,y:c.y-150,w:c.w+300,h:c.h+300};
 q.gates=[{x:mx,y:q.y,s:-1},{x:mx,y:q.y+q.h,s:1}];q.plaza={x:mx,y:-950,r:330,pool:140};
 q.paths=[{x:mx-110,y:q.y,w:220,h:q.pad.y-q.y+20},{x:mx-110,y:q.pad.y+q.pad.h-20,w:220,h:q.y+q.h-q.pad.y-q.pad.h+20}];
 q.walks=[{x:mx-110,y:-4900,w:220,h:q.y+4900},{x:mx-110,y:q.y+q.h,w:220,h:1650}];   // out to the main roads on both sides
 q.stands=[{x:6750,y:-3830,w:1000,h:240},{x:8350,y:-3830,w:1000,h:240}];   // steps to sit on, along the north side
 q.benches=[[7050,-1610],[7550,-1610],[8550,-1610],[9050,-1610]];q.lamps=[[6470,-3530],[9630,-3530],[6470,-1670],[9630,-1670]];
 q.hoops=[{x:c.x-45,y:cy,s:1},{x:c.x+c.w+45,y:cy,s:-1}];   // s: which way the board faces
 q.beds=[[7440,-950,240,95],[8660,-950,240,95],[6700,-330,300,80],[9400,-330,300,80]];
 q.trees=[[6430,-3720,150],[9670,-3720,150],[6500,-1230,200],[6480,-620,190],[7060,-1150,170],[7130,-560,215],[9020,-1160,175],[8980,-560,210],[9600,-1240,200],[9620,-640,185]]}
// called from mainlandBuild() when its fields, blocks and trees are placed. Nothing here draws on the map's random numbers, so the rest of the city stays put
function hoopsBuild(M){const q=HOOPS,all=grow(q,60),out=[...q.walks,all];q.on=true;
 M.scrub=M.scrub.filter(s=>!hit(s,all));M.trees=M.trees.filter(t=>!out.some(o=>inside(t.x,t.y,o,t.r*.6)));M.walkers=M.walkers.filter(p=>!hit({x:Math.min(p.a.x,p.b.x),y:Math.min(p.a.y,p.b.y),w:Math.abs(p.a.x-p.b.x)+1,h:Math.abs(p.a.y-p.b.y)+1},all));
 q.trees.forEach(([x,y,r],i)=>M.trees.push({x,y,r,seed:[4107,4121,4128,4113,4142,4149,4156,4163,4170,4177][i]}));
 for(const s of q.stands)fillRect(s,2);for(const h of q.hoops)fillCircle(h.x,h.y,16,2);for(const [x,y] of q.lamps)fillCircle(x,y,12,2);for(const [x,y] of q.benches)fillRect({x:x-75,y:y-20,w:150,h:44},2);
 fillCircle(q.plaza.x,q.plaza.y,q.plaza.pool,2);for(const g of q.gates)for(const s of [-1,1])fillCircle(g.x+s*240,g.y,24,2);
 for(const w of q.walks)add({...w,layer:7.315,draw:()=>drawHoopsWalk(w)});
 add({...grow(q,120),layer:7.45,draw:drawHoopsPark});
 M.blips.push([{x:q.mid.x,y:q.mid.y},'sight','HOOPS PARK',1]);
 // people strolling through, and a few watching by the plaza
 for(const [a,b,v,s] of [[[8050,-4650],[8050,-3650],34,3],[[8130,-560],[8130,1250],38,11],[[7000,-1450],[9100,-1450],30,17],[[7720,-900],[7720,-300],26,23]])M.walkers.push({a:{x:a[0],y:a[1]},b:{x:b[0],y:b[1]},v,seed:s})}
function hoopsPaving(x,y,w,h){gr(x,y,w,h,'#b9ae98');for(let b=Math.ceil(y/60)*60;b<y+h;b+=60)gr(x,b,w,4,'rgba(80,66,44,.20)');gr(x,y,10,h,'#8f8672');gr(x+w-10,y,10,h,'#8f8672')}   // paving slabs between kerbs
function drawHoopsWalk(w){hoopsPaving(w.x,w.y,w.w,w.h)}
function drawHoopsPark(){const q=HOOPS,c=q.court,p=q.pad,mx=q.mid.x,cy=q.mid.y,W2='#f4f1e6',flat=!V3.painting&&!GRASS_MASK;
 grassFill(q.x,q.y,q.w,q.h,'lawn');
 for(const a of q.paths)hoopsPaving(a.x,a.y,a.w,a.h);
 {const z=q.plaza;gd(z.x,z.y,z.r,'#8f8672');gd(z.x,z.y,z.r-10,'#b9ae98');gd(z.x,z.y,z.r*.72,'#c9bfa8');gd(z.x,z.y,z.pool+14,'#8f8672');gd(z.x,z.y,z.pool,'#5f8a96')}   // the plaza and its little fountain
 for(const [x,y,rx,ry] of q.beds){ge(x,y,rx+14,ry+14,0,'#9a8a70');ge(x,y,rx,ry,0,'#5a4a34');if(!V3.painting)for(let i=0;i<70;i++){const a=rnd(x+i)*7,d=Math.sqrt(rnd(y+i*1.7))*.92;gd(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,11,['#d8485a','#f2c83a','#f4f1e6','#4f7a36','#c86ac0'][i%5])}}
 // the court: a painted slab, sea green outside the lines, terracotta inside
 gr(p.x,p.y,p.w,p.h,'#276a61');gr(c.x,c.y,c.w,c.h,'#a34d33');
 for(let i=0;i<70;i++){const s=i*2.7;gr(p.x+rnd(s)*(p.w-160),p.y+rnd(s+.4)*p.h,60+rnd(s+.7)*100,5,i%2?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)')}   // scuffs
 G.save();G.beginPath();G.rect(p.x,p.y,p.w,p.h);G.clip();G.strokeStyle=W2;G.lineWidth=8;const arc=(x,y,r,a,b)=>{G.beginPath();G.arc(x,y,r,a,b);G.stroke()};
 G.strokeRect(c.x,c.y,c.w,c.h);gl([[mx,c.y],[mx,c.y+c.h]],W2,8);
 for(const s of [1,-1]){const e=s>0?c.x:c.x+c.w,rim=e+s*157,key=s>0?e:e-580;gr(key,cy-245,580,490,'#276a61');G.strokeRect(key,cy-245,580,490);   // the painted area, the free throw circle, the three-point line
  arc(e+s*580,cy,180,0,7);const k=Math.acos(299/675);gl([[e,cy-660],[e+s*299,cy-660]],W2,8);gl([[e,cy+660],[e+s*299,cy+660]],W2,8);const a0=Math.atan2(660,142);s>0?arc(rim,cy,675,-a0,a0):arc(rim,cy,675,Math.PI-a0,Math.PI+a0);
  s>0?arc(rim,cy,125,-Math.PI/2,Math.PI/2):arc(rim,cy,125,Math.PI/2,Math.PI*1.5)}
 gd(mx,cy,180,'#276a61');arc(mx,cy,180,0,7);
 G.restore();gt('HOOPS PARK',mx,c.y+c.h-60,90,'rgba(255,248,230,.32)');
 if(!flat)return;   // in 3D the rest stands up (js/3d/green3.js)
 for(const s of q.stands){gr(s.x+14,s.y+16,s.w,s.h,'rgba(0,0,0,.25)');for(let k=0;k<3;k++)gr(s.x,s.y+k*80,s.w,80,['#a9a496','#b8b3a5','#c6c1b2'][k]);for(let k=1;k<3;k++)gr(s.x,s.y+k*80-6,s.w,6,'rgba(0,0,0,.25)')}
 for(const h of q.hoops){const b=h.x+h.s*165;gl([[h.x+16,h.y+20],[b+16,h.y+20]],'rgba(0,0,0,.25)',14);gl([[h.x,h.y],[b,h.y]],'#3a3f44',14);gd(h.x,h.y,18,'#2b2f33');gr(b-7,h.y-92,14,184,'#f4f4f0');gr(b-7,h.y-30,14,60,'#d8432f');G.strokeStyle='#e8642a';G.lineWidth=7;G.beginPath();G.arc(b+h.s*37,h.y,24,0,7);G.stroke()}
 for(const [x,y] of q.benches){gr(x-72,y-14,150,44,'rgba(0,0,0,.25)');gr(x-80,y-22,150,40,'#8a5a34');for(let k=0;k<2;k++)gr(x-80,y-11+k*13,150,3,'#5f3d22')}
 for(const [x,y] of q.lamps){gd(x+10,y+12,16,'rgba(0,0,0,.22)');gd(x,y,15,'#3a3f44');gd(x,y,8,'#ffe6a8')}
 {const z=q.plaza;gd(z.x,z.y,30,'#d8d0bc');for(let i=0;i<8;i++)gd(z.x+Math.cos(i*.785)*62,z.y+Math.sin(i*.785)*62,9,'rgba(235,248,250,.7)')}
 G.save();G.strokeStyle='#3f5a44';G.lineWidth=16;for(const [a,b] of [[[q.x,q.y],[mx-240,q.y]],[[mx+240,q.y],[q.x+q.w,q.y]],[[q.x+q.w,q.y],[q.x+q.w,q.y+q.h]],[[q.x+q.w,q.y+q.h],[mx+240,q.y+q.h]],[[mx-240,q.y+q.h],[q.x,q.y+q.h]],[[q.x,q.y+q.h],[q.x,q.y]]]){G.beginPath();G.moveTo(...a);G.lineTo(...b);G.stroke();const l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=l;s+=160)gd(a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l,11,'#2c3f30')}G.restore();   // the railings
 for(const g of q.gates){for(const s of [-1,1]){gr(g.x+s*240-26+8,g.y-26+10,52,52,'rgba(0,0,0,.3)');gr(g.x+s*240-26,g.y-26,52,52,'#e8dcc4')}gr(g.x-330,g.y+(g.s>0?32:-92),660,60,'#1f5f58');gt('HOOPS PARK',g.x,g.y+(g.s>0?77:-47),42,'#f6efd8')}}
