// Painting the roads: tar with the wear of traffic on it, footpaths, kerb stones, medians, markings, junctions, bends and
// turning circles. js/roads.js worked out where everything goes. G is the canvas of a map tile (or of a square of the 3D
// ground), in world coordinates; only the bit of a road that crosses the tile is painted (rnSpan), and G3 says how small
// a thing still shows on it.
const RN_TAR={main:'#3b3a37',mid:'#42403c',lux:'#363533',blr:'#3e3b37',gov:'#42403c'};
const RN_KERB=st=>st==='lux'?['#ece8dc','#2b2926']:['#d4ae3e','#2b2926'];   // kerb stones painted in stripes, as on every Mumbai main road
const RN_FOOT=st=>st==='main'?'#a8a191':st==='lux'?'#b3ab9a':st==='blr'?'#837c70':'#7d766a';
function rnPieces(s0,s1,gaps){let out=[[s0,s1]];   // the stretches of [s0,s1] not inside a junction
 for(const [g0,g1] of gaps){const nx=[];for(const [a,b] of out){if(g1<=a||g0>=b){nx.push([a,b]);continue}if(g0>a)nx.push([a,g0]);if(g1<b)nx.push([g1,b])}out=nx}return out}
// the stretch of a line (between s0 and s1) that crosses the tile being painted, or null
function rnSpan(line,s0,s1,half){if(!CULL||G._mv)return s1>s0?[s0,s1]:null;const r=TSZ*.71+half,q=rnProj(line,CULL.x+TSZ/2,CULL.y+TSZ/2);if(q.d>r)return null;const m=r*1.5+60,a=Math.max(s0,q.s-m),b=Math.min(s1,q.s+m);return b>a?[a,b]:null}
const rnAll=R=>R._all||(R._all={}),rnSide=(R,o)=>rnAll(R)[o]||(rnAll(R)[o]=R.rail?railOffset(R,o):rnOffset(R.pts,o));   // a line beside the whole road, o to its left
// a long line in paint; dash: its pattern, laid out from the start of the line so neighbouring tiles agree
function rnLong(line,s0,s1,col,w,dash,from=0,cap='butt'){const sp=rnSpan(line,s0,s1,w/2);if(!sp)return;const pts=rnSub(line,sp[0],sp[1]);if(pts.length<2)return;
 if(dash){const n=dash.reduce((a,b)=>a+b,0);G.setLineDash(dash);G.lineDashOffset=((sp[0]-from)%n+n)%n}gl(pts,col,w,cap);if(dash){G.setLineDash([]);G.lineDashOffset=0}}
function rnStones(line,style,w,s0=0,s1=1e9){const [c1,c2]=RN_KERB(style),e=Math.min(s1,lenOf(line));if(G3>60)return;rnLong(line,s0,e,c1,w);rnLong(line,s0,e,c2,w,[60,60])}   // kerb stones along a line
// ---------- tar ----------
const RN_WORN=[[[5,83,11,137,3,59],-.4,.26],[[7,109,4,71,16,223],.4,.24],[[2.5,373,4,607],0,1.05]];   // chips out of either edge of a painted line, and now and then right across it
function rnRagged(x,y,r,s,k=.7,n=9){const p=[];for(let i=0;i<n;i++){const g=i/n*Math.PI*2+rnd(s)*6,q=r*(.62+.38*rnd(s+i*1.3+.7));p.push([x+Math.cos(g)*q,y+Math.sin(g)*q*k])}return p}
// what traffic does to a carriageway, from s0 to s1 along it: polished wheel tracks, oil, dust in the gutters, cracks filled with bitumen, repairs, drains
function rnTar(R,s0,s1,seed){if(!R)return;const sp=rnSpan(R.pts,s0,s1,R.w/2);if(!sp)return;const [a,b]=sp,pts=rnSub(R.pts,a,b);if(pts.length<2)return;const h=R.cw/2,good=R.style==='lux',old=R.style==='gov'||R.style==='mid'||R.style==='blr';
 const line=(o,c,w)=>gl(R.rail?railOffset(R,-o,a,b):rnOffset(pts,-o),c,w),P=(s,o)=>{const q=along(R.pts,s);return[q.x-Math.sin(q.ang)*o,q.y+Math.cos(q.ang)*o]};
 for(const o of [R.lane,-R.lane]){for(const t of [-60,60])for(const [w,k] of G3>24?[[44,.07]]:[[74,.026],[50,.03],[26,.034]])line(o+t,`rgba(6,5,4,${k})`,w);
  line(o,'rgba(20,15,10,.045)',G3>24?30:46);if(G3<=24)line(o,'rgba(20,15,10,.07)',18)}
 for(const s of [-1,1]){line(s*(h-26),'rgba(158,134,100,.09)',52);if(G3<=24)line(s*(h-10),'rgba(158,134,100,.16)',20)}   // dust gathers along the kerbs
 if(G3>16)return;
 const each=(step,f)=>{for(let n=Math.floor(Math.max(a,s0)/step)-1;n*step<b;n++){const k=seed*.37+n*7.31,s=(n+rnd(k))*step;if(s>=Math.max(s0,20)&&s<=s1-20)f(s,k)}};
 const box=(s,o,l,w,k)=>[P(s,o),P(s+l*.5,o+6*(rnd(k+.11)-.5)),P(s+l,o),P(s+l+8*rnd(k+.12),o+w*.5),P(s+l,o+w),P(s+l*.4,o+w+7*rnd(k+.13)),P(s,o+w)];
 each(good?3400:1300,(s,k)=>{const l=150+rnd(k+.6)*330,w=90+rnd(k+.9)*150,o=(rnd(k+.3)-.5)*(R.cw-w-90)-w/2,q=box(s,o,l,w,k);   // a trench dug and filled again: newer tar, sealed round the edge
  gp(q,rnd(k+.2)<.62?'rgba(10,9,8,.17)':'rgba(255,250,240,.05)');gl([...q,q[0]],'rgba(8,7,6,.16)',9);if(G3<5)gl([...q,q[0]],'rgba(8,7,6,.16)',4)});
 each(good?2600:old?520:760,(s,k)=>{const n=12+Math.floor(rnd(k+.4)*9),dir=rnd(k+.5)<.6?0:1,p=[];let u=s,o=(rnd(k+.3)-.5)*(R.cw-160);   // a crack, run over with bitumen
  for(let i=0;i<n;i++){p.push(P(u,Math.max(-h+20,Math.min(h-20,o))));u+=dir?(rnd(k+i*1.7)-.5)*34:14+rnd(k+i*1.7)*30;o+=dir?16+rnd(k+i*2.3)*28:(rnd(k+i*2.3)-.5)*36}
  gl(p,'rgba(9,8,7,.2)',8,'round');if(G3<5)gl(p,'rgba(6,5,5,.32)',3.5,'round');if(rnd(k+.8)<.5){const c=p[5],g=rnd(k+.21)*6.3,d=[Math.cos(g),Math.sin(g)];gl([c,[c[0]+d[0]*36-d[1]*9,c[1]+d[1]*36+d[0]*9],[c[0]+d[0]*78+d[1]*6,c[1]+d[1]*78-d[0]*6]],'rgba(9,8,7,.26)',4.5,'round')}});
 each(2100,(s,k)=>{const [x,y]=P(s,(rnd(k+.5)<.5?-1:1)*Math.max(44,R.lane*.42));gp(rnRagged(x,y,68,k,1,8),'rgba(150,146,136,.2)');gd(x,y,38,'#55534b');gd(x,y,31,'#2f2e2a');   // a manhole in its collar of concrete
  if(G3<6)for(const t of [-16,-5,6,17])gl([[x-Math.sqrt(840-t*t),y+t],[x+Math.sqrt(840-t*t),y+t]],'rgba(120,118,110,.55)',4)});
 each(1500,(s,k)=>{for(const sd of [-1,1]){const o=sd*(h-34),q=[P(s,o-20),P(s+76,o-20),P(s+76,o+20),P(s,o+20)];gp(q,'#6a675d');gp([P(s+6,o-14),P(s+70,o-14),P(s+70,o+14),P(s+6,o+14)],'#171614');   // storm drains at the kerb
   if(G3<7)for(let i=1;i<6;i++)gl([P(s+6+i*10.6,o-14),P(s+6+i*10.6,o+14)],'#77746a',4)}});
 if(G3<8)each(good?95:60,(s,k)=>{const [x,y]=P(s,(rnd(k+.5)-.5)*(R.cw-40));gr(x,y,5+rnd(k+.1)*10,4,rnd(k+.2)<.55?'rgba(0,0,0,.17)':'rgba(255,255,255,.055)')});   // grit
 if(G3<8)each(good?420:120,(s,k)=>{const [x,y]=P(s,(rnd(k+.5)<.5?-1:1)*(h-8-rnd(k+.7)*rnd(k+.71)*46));ge(x,y,5+rnd(k+.1)*8,4+rnd(k+.15)*3,rnd(k+.3)*3,['#6b5a3a','#8a7a4e','#4f5a2e','#b8ab90'][Math.floor(rnd(k+.4)*4)])})}   // leaves and litter in the gutter
// a hole in the road: the tar broken away round it, gravel at the bottom, and after the rains water
function rnHole(x,y,r,s,wet){if(r*2<G3)return;if(G3>10)return ge(x,y,r,r*.7,0,wet?'#4a555a':'#26231f');const n=11;gp(rnRagged(x,y,r*1.5,s+.2,.75,n),'rgba(128,112,88,.22)');gp(rnRagged(x,y,r*1.16,s,.72,n),'#5d5548');gp(rnRagged(x+2,y+3,r,s,.72,n),'#26231f');
 if(wet)gp(rnRagged(x+2,y+5,r*.86,s,.7,n),'#4a555a');else{gp(rnRagged(x+3,y+6,r*.74,s,.7,n),'#39342c');for(let i=0;i<9;i++)gd(x+(rnd(s+i)-.5)*r*1.1,y+(rnd(s+i+.5)-.5)*r*.8,2+rnd(s+i+.2)*3,['#5c5548','#453f35','#6b6354'][i%3])}
 for(let i=0;i<8;i++){const g=rnd(s+i+.3)*6.3,q=r*(1.05+rnd(s+i+.6)*.6);gd(x+Math.cos(g)*q,y+Math.sin(g)*q*.75,1.8+rnd(s+i+.8)*2.6,i%2?'#4a453b':'#6f6758')}}
// ---------- markings ----------
// a painted line, chipped and worn thin by tyres
function rnPaint(line,s0,s1,col,w,tar,dash,from=0){rnLong(line,s0,s1,col,w,dash,from);if(G3<6)for(const [d,o,k] of RN_WORN){const n=d.reduce((a,b)=>a+b,0),sp=rnSpan(line,s0,s1,w);if(!sp)return;const p=rnSub(line,sp[0],sp[1]);if(p.length<2)return;G.setLineDash(d);G.lineDashOffset=sp[0]%n;gl(o?rnOffset(p,o*w):p,tar,w*k);G.setLineDash([]);G.lineDashOffset=0}}
function rnMarkings(R,s0,s1){if(!R)return;const h=R.cw/2,tar=RN_TAR[R.style]||RN_TAR.main,m=(R.median||0)/2;   // edge lines, and down the middle a dashed white line or a double yellow one
 if(G3>30||!rnSpan(R.pts,s0,s1,R.w/2))return;   // (thinner than a dot from up there)
 const at=(o,p,q)=>{const L=rnSide(R,-o);if(R.pts.length<3&&!R.rail)return[L,p,q];const f=s=>{const c=along(R.pts,s);return rnProj(L,c.x-Math.sin(c.ang)*o,c.y+Math.cos(c.ang)*o).s};return[L,p>0?f(p):0,q<R.len?f(q):lenOf(L)]};   // (a line on the inside of a bend is shorter)
 for(const [p,q] of rnPieces(s0,s1,R.gaps)){if(q-p<30)continue;
  for(const o of [-(h-34),h-34])rnPaint(...at(o,p,q),'rgba(232,228,214,.72)',11,tar);
  if(R.median){for(const o of [-m-26,m+26])rnPaint(...at(o,p,q),'rgba(232,200,96,.7)',10,tar);continue}
  if(R.light||R.cw<560)rnPaint(R.pts,p,q,'rgba(232,228,214,.85)',12,tar,[150,150],p);
  else{for(const o of [-13,13])rnPaint(...at(o,p,q),'#d4b03c',9,tar);const sp=G3<14&&rnSpan(R.pts,p,q,20);if(sp)for(let t=p+200+Math.max(0,Math.floor((sp[0]-p-200)/600))*600;t<sp[1];t+=600){const c=along(R.pts,t);gd(c.x,c.y,8,'#8d8a80');gd(c.x,c.y,5.5,'#f3eedd')}}}}   // and cat's eyes
// a median: kerb stones all round, concrete between them, or lawn where people can afford a gardener
function rnMedian(R){if(!R||!R.med)return;const m=R.median,lux=R.style==='lux'||R.lawn,[c1,c2]=RN_KERB(R.style);
 for(const [p,q] of R.med){const L=(c,w,d,cap)=>rnLong(R.pts,p,q,c,w,d,p,cap);L(c1,m,null,'round');if(G3<=60)L(c2,m,[60,60]);L(lux?'#a99f8b':'#9b9484',m-26,null,'round');if(lux)L('#5f8a46',m-44,null,'round');else if(G3<8)L('rgba(0,0,0,.2)',m-26,[4,196])}}
// ---------- footpaths ----------
function rnFoot(q,fp,style){const k=q.kerb,R=q.net;   // a town road's two footpaths: paving slabs, then the kerb stones
 const sides=q.v?[{x:q.x,y:q.y,w:k,h:q.h},{x:q.x+q.w-k,y:q.y,w:k,h:q.h}]:[{x:q.x,y:q.y,w:q.w,h:k},{x:q.x,y:q.y+q.h-k,w:q.w,h:k}];
 for(const f of sides){gr(f.x,f.y,f.w,f.h,fp);if(G3>14)continue;
  if(q.v){for(let y=f.y-(f.y%60);y<f.y+f.h;y+=60)gr(f.x,y,f.w,3,'rgba(0,0,0,.12)');gr(f.x+f.w/2-1,f.y,3,f.h,'rgba(0,0,0,.07)')}
  else{for(let x=f.x-(f.x%60);x<f.x+f.w;x+=60)gr(x,f.y,3,f.h,'rgba(0,0,0,.12)');gr(f.x,f.y+f.h/2-1,f.w,3,'rgba(0,0,0,.07)')}}
 if(R&&R.rail){railBulge(R,0,fp);railBulge(R,1,RN_TAR[style]||RN_TAR.mid);for(const [a,b] of railBulges(R))rnTar(R,a,b,q.x+q.y)}
 const kw=rnKw(q),c=(q.v?q.w:q.h)/2-k+kw/2;
 if(R)for(const o of [-c,c]){const L=rnAll(R)['f'+o]||(rnAll(R)['f'+o]=(L=>{const [a,b]=[L[0],L[L.length-1]],d=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/d*600,y=(b[1]-a[1])/d*600;return[[a[0]-x,a[1]-y],...L,[b[0]+x,b[1]+y]]})(rnSide(R,o)));rnStones(L,style,kw)}   // (600 further each way: five stripes, so the pattern stays where it is)
 else for(const o of [-c,c])rnStones(q.v?[[q.x+q.w/2+o,q.y],[q.x+q.w/2+o,q.y+q.h]]:[[q.x,q.y+q.h/2+o],[q.x+q.w,q.y+q.h/2+o]],style,kw)}
// a town road's name, painted in its lane (never across the median)
function rnName(q,cx,cy){const o=q.net?q.net.lane:(q.v?q.w:q.h)*.2;G.save();G.translate(cx,cy);if(q.v)G.rotate(-Math.PI/2);gt(q.name,0,o+(q.light?20:28),q.light?54:80,'rgba(240,235,220,.24)');G.restore()}
// ---------- main roads (part 0: footpaths and kerbs, 1: tar, 2: markings; k: which straight bit of it) ----------
function drawMRoad(rd,k,part){const [a,b]=rd.pts[k-1],[c,d]=rd.pts[k];
 if(rd.kind==='path'){const snow=b<-35000||d<-35000;if(part===0)gl([[a,b],[c,d]],snow?'#d9dfe2':'#6f6250',rd.w+70,'round');else if(part===1){gl([[a,b],[c,d]],snow?'#9c8f7a':'#8c7a5c',rd.w,'round');
  const len=Math.hypot(c-a,d-b);for(let s=0;s<len;s+=37)for(const o of [-.25,.25]){const q=s/len;gr(a+(c-a)*q-(d-b)/len*rd.w*o-6,b+(d-b)*q+(c-a)/len*rd.w*o-6,12,12,'rgba(40,32,22,.2)')}}return}
 const R=rd.net;if(!R)return;const cw=R.cw,s0=R.cut[k-1],s1=R.cut[k],T=R.len;
 if(part===0){rnLong(R.pts,0,T,'#857f72',rd.w,null,0,'round');rnLong(R.pts,0,T,'#a8a191',rd.w-26,null,0,'round');if(G3<14)rnLong(R.pts,0,T,'rgba(0,0,0,.13)',rd.w-34,[4,44]);   // paved footpaths
  if(R.rail){railBulge(R,0,'#857f72');railBulge(R,0,'#a8a191',13)}
  for(const o of [-1,1])rnStones(rnSide(R,o*(cw/2+11)),'main',22);return}   // and the kerb, under any road that crosses
 if(part===1){rnLong(R.pts,0,T,RN_TAR.main,cw,null,0,'round');if(R.rail)railBulge(R,1,RN_TAR.main);rnTar(R,s0,s1,a*3+b);return}
 rnMarkings(R,s0,s1);if(R.rail)rnMedian(R);
 if(s1-s0>5000&&k===1){const q=along(R.pts,s0+(s1-s0)*.25);G.save();G.translate(q.x,q.y);let ang=q.ang;if(ang>Math.PI/2||ang<-Math.PI/2)ang+=Math.PI;G.rotate(ang);gt(rd.name,0,-rd.w/4+30,80,'rgba(240,235,220,.24)');G.restore()}}
// ---------- turning circles and closed ends ----------
function rnDrawEnd(E){const {q,R,cx,cy,ux,uy}=E,k=q.kerb||110,st=q.style,tar=RN_TAR[st]||RN_TAR.mid,fp=RN_FOOT(st),[c1]=RN_KERB(st),kw=rnKw(q);
 const px=-uy,py=ux,hw=q.w/2,ang=Math.atan2(uy,ux);
 if(E.room){if(E.ext){G.save();G.translate(E.x,E.y);G.rotate(ang);gr(-10,-hw,E.ext+10,q.w,fp);gr(-10,-hw+k,E.ext+10,q.w-2*k,tar);G.restore()}   // the road carries on a little way to its turning circle
  gd(cx,cy,R,fp);for(let t=0;t<6.28;t+=.21)gl([[cx+Math.cos(t)*(R-k),cy+Math.sin(t)*(R-k)],[cx+Math.cos(t)*R,cy+Math.sin(t)*R]],'rgba(0,0,0,.12)',3);   // paving round the bulb
  gd(cx,cy,R-k,tar);rnStones(E.ring,st,18);for(const l of E.run||[])rnStones(l,st,kw);
  G.save();G.translate(E.x,E.y);G.rotate(ang);gr(E.cu-R-30,-hw+k,R+30,q.w-k*2,tar);G.restore();   // the carriageway runs into the bulb
  for(const [w,a] of [[230,.022],[180,.022],[130,.024],[80,.024]]){G.strokeStyle=`rgba(6,5,4,${a})`;G.lineWidth=w;G.beginPath();G.arc(cx,cy,E.rr,0,7);G.stroke()}   // worn by everyone who ever had to turn round here
  if(st==='lux'&&R-k>q.w*.55){gd(cx,cy,R*.24,'#c8c0ac');gd(cx,cy,R*.24-16,'#5f8a46');gd(cx,cy,R*.1,'#3f6e34')}   // a planted island in the posh ones
  else if(R-k>320){G.strokeStyle='rgba(235,230,215,.55)';G.lineWidth=10;G.setLineDash([50,50]);G.beginPath();G.arc(cx,cy,(R-k)*.3,0,Math.PI*2);G.stroke();G.setLineDash([])}
  return}
 G.save();G.translate(E.x,E.y);G.rotate(ang);   // no room to turn: close the end off properly
 gr(-k,-hw,k,q.w,fp);for(let y=-hw;y<hw;y+=60)gr(-k,y,k,3,'rgba(0,0,0,.12)');gr(-k-9,-hw+k,18,q.w-2*k,c1);G.restore();for(const l of E.run||[])rnStones(l,st,18);G.save();G.translate(E.x,E.y);G.rotate(ang);
 for(let y=-hw+k+60;y<hw-k-30;y+=150){gd(-k-60,y,20,'#2b2926');gd(-k-60,y,12,'#e8e2d0')}
 gr(-k-160,-hw+k+20,12,q.w-2*k-40,'rgba(240,235,220,.55)');G.restore();
 const sx=E.x-ux*(k+40)+px*(hw-k/2),sy=E.y-uy*(k+40)+py*(hw-k/2);gl([[sx,sy],[sx+ux*40,sy+uy*40]],'#2b2a27',10);gr(sx-40,sy-40,80,80,'#1d4f8f');gr(sx-30,sy-30,60,60,'#f0ece0');gr(sx-12,sy-30,24,42,'#c0392b')}
// ---------- junctions ----------
function rnDrawNodes(sys){if(!NET||!NET.boxes[sys])return;for(const b of tileSel(NET.boxes[sys],0))rnDrawNode(b.n)}
function rnArmPt(n,a,d,o){const c=Math.cos(a.ang),s=Math.sin(a.ang);return[n.x+c*d-s*o,n.y+s*d+c*o]}   // d out along an arm, o across it (+ is the side traffic comes in on)
// the same on a road that bends: d along it, o across, and which way the arm points there
function rnOnArm(n,a,d,o){const e=a.edge,q=along(e.pts,a.dir>0?d:e.len-d),g=a.dir>0?q.ang:q.ang+Math.PI;return[q.x-Math.sin(g)*o,q.y+Math.cos(g)*o,g]}
function rnQuad(n,a,d0,d1,o0,o1){return[rnArmPt(n,a,d0,o0),rnArmPt(n,a,d1,o0),rnArmPt(n,a,d1,o1),rnArmPt(n,a,d0,o1)]}
const rnTracks=(pts,k)=>{for(const t of [-60,60]){const l=rnOffset(pts,t);for(const w of G3>24?[44]:[66,34])gl(l,`rgba(6,5,4,${G3>24?k*1.6:k})`,w)}};   // where everybody's tyres go
// a bend where two roads meet end to end
function rnDrawElbow(n){const E=n.elb,[a,b]=n.arms,qa=a.road,qb=b.road,m=E.c.length-1,half=Math.floor(m/2),fp=RN_FOOT(n.sty),big=qa.cw>=qb.cw?qa:qb;
 const strip=(l,r,i,j)=>[...l.slice(i,j+1),...r.slice(i,j+1).reverse()];
 for(const s of n.arms)gp(rnQuad(n,s,0,E.T+4,-s.road.w/2,s.road.w/2),fp);gd(n.x,n.y,Math.min(qa.w,qb.w)/2,fp);   // paving over the old corner, right into it
 gp(strip(E.F.map(f=>f[0]),E.F.map(f=>f[1]),0,m),fp);
 if(G3<14)for(let i=0;i<=m;i++)for(const [p,q] of [[E.F[i][0],E.l[i]],[E.F[i][1],E.r[i]]])gl([p,q],'rgba(0,0,0,.12)',3);
 for(const s of n.arms)gp(rnQuad(n,s,E.T-24,E.T+14,-s.road.cw/2,s.road.cw/2),RN_TAR[s.road.style]||RN_TAR.main);
 gp(strip(E.l,E.r,0,half+1),RN_TAR[qa.style]||RN_TAR.main);gp(strip(E.l,E.r,half,m),RN_TAR[qb.style]||RN_TAR.main);
 rnStones(E.L,n.sty,rnKw(big));rnStones(E.R,n.sty,rnKw(big));
 for(const s of [-1,1])rnTracks(rnOffset(E.c,s*(qa.lane+qb.lane)/2),.034);
 const tar=RN_TAR[big.style]||RN_TAR.main,L=lenOf(E.c),inn=(l,d)=>l.map((p,i)=>{const c=E.c[i],q=Math.hypot(c[0]-p[0],c[1]-p[1]);return[p[0]+(c[0]-p[0])*d/q,p[1]+(c[1]-p[1])*d/q]});
 for(const l of [inn(E.l,34),inn(E.r,34)])rnPaint(l,0,lenOf(l),'rgba(232,228,214,.72)',11,tar);
 if(big.light||big.cw<560)rnPaint(E.c,0,L,'rgba(232,228,214,.85)',12,tar,[150,150]);else for(const o of [-13,13]){const l=rnOffset(E.c,o);rnPaint(l,0,lenOf(l),'#d4b03c',9,tar)}}
function rnDrawNode(n){if(n.elb)return rnDrawElbow(n);const A=n.arms,tar=RN_TAR[n.sty]||RN_TAR.main,round=n.ctl==='round',kc=RN_KERB(n.sty);
 if(round){gd(n.x,n.y,RN_OUTER+110,'#a39c8c');gd(n.x,n.y,RN_OUTER+110,'rgba(0,0,0,.04)')}   // a paved ring round the roundabout
 for(const a of A)gp(rnQuad(n,a,0,a.r+25,-a.road.cw/2,a.road.cw/2),RN_TAR[a.road.style]||tar);
 if(round)gd(n.x,n.y,RN_OUTER,tar);
 for(const c of n.cor){const P=c.pts,e=P.length-1;if(c.thru){gl([P[0],rnArmPt(n,c.a,0,c.a.road.cw/2+11),rnArmPt(n,c.b,0,-c.b.road.cw/2-11),P[e]],RN_FOOT(n.sty),26);gp([c.C,...P],tar)}   // every kerbed corner, rounded off
  else if(c.C){gp([c.C,...P],tar);gl([P[0],c.C,P[e]],tar,27)}rnStones(P,n.sty,22)}
 if(G3>60)return void(round&&gd(n.x,n.y,RN_ISLAND,'#5d8743'));   // from high up that is all there is to see
 if(round){for(const [w,k] of G3>24?[[190,.07]]:[[210,.03],[90,.03]])for(const r of w>100?[RN_RING]:[RN_RING-60,RN_RING+60]){G.strokeStyle=`rgba(6,5,4,${k})`;G.lineWidth=w;G.beginPath();G.arc(n.x,n.y,r,0,7);G.stroke()}}
 else if(G3<=30)A.forEach((a,i)=>A.forEach((b,j)=>{if(i===j)return;const t=Math.abs(rnWrap(b.ang-a.ang-Math.PI)),p0=rnArmPt(n,a,a.r+25,a.road.lane),p3=rnArmPt(n,b,b.r+25,-b.road.lane);rnTracks(rnBez(p0,a.ang+Math.PI,p3,b.ang,Math.hypot(p3[0]-p0[0],p3[1]-p0[1])*.42),t<.5?.034:.016)}));   // the way everyone goes through it
 if(round){gd(n.x,n.y,RN_ISLAND+16,kc[0]);G.setLineDash([60,60]);G.strokeStyle=kc[1];G.lineWidth=32;G.beginPath();G.arc(n.x,n.y,RN_ISLAND,0,7);G.stroke();G.setLineDash([]);   // the island
  gd(n.x,n.y,RN_ISLAND-16,'#5d8743');for(let i=0;i<70;i++){const g=i/70*Math.PI*2,rr=RN_ISLAND-60+(i%2)*18;gd(n.x+Math.cos(g)*rr,n.y+Math.sin(g)*rr,15,['#e0503a','#f2c23a','#f4f0e6','#d0508a'][i%4])}
  for(let i=0;i<240;i++){const s=n.x+i*1.7,g=rnd(s)*6.3,rr=rnd(s+.4)*(RN_ISLAND-90);gr(n.x+Math.cos(g)*rr,n.y+Math.sin(g)*rr,5,12,'rgba(150,190,90,.3)')}
  gd(n.x+14,n.y+18,150,'rgba(0,0,0,.25)');gd(n.x,n.y,150,'#c9c1ae');gd(n.x,n.y,124,'#8e8a80');gd(n.x,n.y,110,'#4f93b4');gd(n.x-20,n.y-24,60,'rgba(255,255,255,.18)');gd(n.x,n.y,34,'#b8b1a0');   // a fountain
  G.setLineDash([90,70]);G.strokeStyle='rgba(232,228,214,.55)';G.lineWidth=10;G.beginPath();G.arc(n.x,n.y,RN_OUTER-40,0,7);G.stroke();G.setLineDash([])}
 for(const a of A){const q=a.road,h=q.cw/2,med=(q.median||0)/2;
  if(!round&&G3<=24){const l=Math.min(620,a.edge.len*.2),p=rnArmPt(n,a,a.r+4,0),r=rnArmPt(n,a,a.r+4+l,0),f=G.createLinearGradient(p[0],p[1],r[0],r[1]);f.addColorStop(0,'rgba(6,5,4,.1)');f.addColorStop(1,'rgba(6,5,4,0)');
   for(const t of [-60,60])for(const w of [64,40,20])gl([rnArmPt(n,a,a.r+4,q.lane+t),rnArmPt(n,a,a.r+4+l,q.lane+t)],f,w)}   // rubber left by braking for the line
  if(G3>24)gp(rnQuad(n,a,a.r-190,a.r-50,-h+30,h-30),'rgba(236,232,220,.45)');else for(let o=-h+30,i=0;o<h-50;o+=76,i++){const w=Math.min(Math.abs(Math.abs(o+20-q.lane)-60),Math.abs(Math.abs(o+20+q.lane)-60));gp(rnQuad(n,a,a.r-190,a.r-50,o,o+40),`rgba(236,232,220,${(.92-.34*Math.max(0,1-w/55)-.08*rnd(n.x+i)).toFixed(2)})`)}   // the zebra crossing, thinnest where the wheels go
  if(n.ctl==='round')for(let o=med+20;o<h-40;o+=70)gp([rnArmPt(n,a,a.r-10,o),rnArmPt(n,a,a.r-10,o+46),rnArmPt(n,a,a.r-40,o+23)],'rgba(236,232,220,.9)');   // give way: shark's teeth
  else if(n.ctl==='lights'||a.stop)gp(rnQuad(n,a,a.r-(a.stop?30:22),a.r,med,h-10),'rgba(236,232,220,.88)');   // the stop line
  if(G3<=24&&a.stop&&a.edge.len>a.r+700){const p=rnOnArm(n,a,a.r+170,q.lane);G.save();G.translate(p[0],p[1]);G.rotate(p[2]+Math.PI+Math.PI/2);G.font='bold 70px system-ui,sans-serif';G.textAlign='center';
   G.save();G.scale(1,1.6);G.fillStyle='rgba(236,232,220,.82)';G.fillText('STOP',0,8);G.restore();G.restore()}
  if(G3<=30&&a.edge.len>a.r+1200&&n.arms.length>2)rnArrow(n,a)}}
function rnArrow(n,a){const p=rnOnArm(n,a,a.r+480,a.road.lane),h=p[2]+Math.PI,col='rgba(236,232,220,.8)';   // what you can do at the junction ahead, painted in your lane
 let L=0,S=0,Rt=0;for(const b of n.arms){if(b===a)continue;const d=rnWrap(b.ang-a.ang-Math.PI);if(Math.abs(d)<.5)S=1;else if(d<0)L=1;else Rt=1}
 G.save();G.translate(p[0],p[1]);G.rotate(h);G.fillStyle=col;G.strokeStyle=col;G.lineWidth=18;G.lineCap='butt';
 G.beginPath();G.moveTo(-170,0);G.lineTo(S?60:-10,0);G.stroke();
 if(S){G.beginPath();G.moveTo(130,0);G.lineTo(50,-36);G.lineTo(50,36);G.fill()}
 for(const [on,sg] of [[L,-1],[Rt,1]]){if(!on)continue;G.beginPath();G.moveTo(-30,0);G.quadraticCurveTo(10,0,10,sg*55);G.stroke();G.beginPath();G.moveTo(10,sg*125);G.lineTo(-26,sg*50);G.lineTo(46,sg*50);G.fill()}
 G.restore()}
