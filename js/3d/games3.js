// The 3D view, part 29: games in the open air. Golf: a golfer who really swings, the ball in flight and the camera behind it.
// The boys' game in the park, with its slow-motion films. And the camera for talks out in the street (Salim, Bunty, Deva).
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,C=V.view,L=V.live,{bone,reach,legs,arms,hand,lob,punch,guard,flinch,spine,sm,br,prop}=V.POSE,mk=V.mkModel;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wrap=V.wrap,rnd=k=>{const v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)},near=(x,y,m)=>{const c=V.cam.position;return Math.hypot(x*U-c.x,y*U-c.z)<m};
// ---------- the ground under a point on the screen (a click or a tap), and arrows to things out of the picture ----------
const r0=new T.Vector3();
V.groundAt=(px,py,far=70)=>{r0.set((px*S+ox)/c.width*2-1,1-(py*S+oy)/c.height*2,.5).unproject(V.cam).sub(V.cam.position).normalize();const o=V.cam.position,t=r0.y<-.004?Math.min(far,-o.y/r0.y):far;return{x:(o.x+r0.x*t)*100,y:(o.z+r0.z*t)*100}};
// null when it is in the picture, otherwise where on the edge an arrow to it goes
V.edge=(wx,wy,h=.5)=>{const q=V.onScreen(wx,wy,h);if(!q.behind&&q.x>40&&q.x<W-40&&q.y>40&&q.y<H-40)return null;const a=wrap(Math.atan2(wy-P.y,wx-P.x)-(C.ry??C.yaw))-Math.PI/2,k=Math.min((W/2-70)/Math.abs(Math.cos(a)||1e-6),(H/2-90)/Math.abs(Math.sin(a)||1e-6));return{x:W/2+Math.cos(a)*k,y:H/2+Math.sin(a)*k,a}};
// ---------- a camera that glides ----------
const G0={x:0,y:0,h:0,tx:0,ty:0,th:0,f:50,cut:true};
const glide=(q,dt,k=5,kt=k)=>{const g=G0,a=g.cut?1:1-Math.exp(-dt*k),b=g.cut?1:1-Math.exp(-dt*kt);for(const i of ['x','y','h'])g[i]+=(q[i]-g[i])*a;for(const i of ['tx','ty','th','f'])g[i]+=(q[i]-g[i])*b;g.cut=false;let x=g.x,y=g.y;const n=20;for(let i=1;i<=n;i++){const s=i/n,X=g.tx+(g.x-g.tx)*s,Y=g.ty+(g.y-g.ty)*s;if(V.block(X,Y,g.th+(g.h-g.th)*s)&&s>.3){const e=Math.max(.3,s-.06);x=g.tx+(g.x-g.tx)*e;y=g.ty+(g.y-g.ty)*e;break}}V.lookFrom(x,y,Math.max(.3,g.h),g.tx,g.ty,g.th,g.f,q.roll||0)};
// ================================================================ golf
mk('h_gc_wood',(g,m)=>{m('#1a1a1c',40);g.rod([-.12,0,0],[.15,0,0],.0125,8);m('#2a2c30',200,3);g.rod([.15,0,0],[.89,0,0],.0052,6);m('#16171b',235,3);g.ball(.905,.045,.035,.040,.060,.052,14,8);m('#d8dce2',220,6);g.box(.93,-.005,-.012,.944,.095,.030,'nsewtb')});
mk('h_gc_iron',(g,m)=>{m('#1a1a1c',40);g.rod([-.12,0,0],[.13,0,0],.0125,8);m('#c8ccd0',220,6);g.rod([.13,0,0],[.90,0,0],.0052,6);m('#9aa0a8',220,6);g.rod([.86,0,0],[.915,.010,0],.0080,6);g.box(.880,.004,-.006,.944,.082,.010,'nsewtb')});
mk('h_gc_putter',(g,m)=>{m('#8a2f22',40);g.rod([-.13,0,0],[.13,0,0],.0135,8);m('#c8ccd0',220,6);g.rod([.13,0,0],[.915,0,0],.0056,6);m('#7a8088',220,6);g.box(.908,-.030,-.010,.940,.085,.022,'nsewtb');m('#f4f4f0',40);g.box(.905,.020,-.012,.909,.024,.024,'nsewtb')});
mk('g_ball',(g,m)=>{m('#fbfbf6',120,3);g.ball(0,0,0,.03,.03,.03,12,8)});
mk('g_tee',(g,m)=>{m('#e8c890');g.cyl(0,0,0,.004,.010,.045,7,1)});
const golfing=()=>typeof GF!=='undefined'&&GF&&area==='dharavi'&&!driving;
const CLUB3=c=>c.putt?{id:'gc_putter',B:.62,k:.80,r:.54,cy:1.10}:c.head==='wood'?{id:'gc_wood',B:.96,k:.95,r:.57,cy:1.22}:{id:'gc_iron',B:.82,k:.87,r:.57,cy:1.22};
// the swing: how far back (1) or through (-1) the club is. The needle on the way back is the downswing
const swingTo=()=>{const ph=GF.phase,put=CLUBS[ph==='aim'||ph==='swing'?GF.club:GF.club0??GF.club].putt;if(ph==='aim')return 0;
 if(ph==='swing'){const M=GF.meter;if(put)return M.m*.9;if(M.st==='up')return sm(0,1.1,M.m)*.98+.02*M.m;const p=Math.max(.05,M.p);return Math.pow(cl(M.m/p),.55)*Math.min(1,.25+p*.75)}
 const t=(performance.now()-(GF.swungAt||0))/1000;return put?-.8*sm(0,.3,t):-sm(0,.5,t)};
const e1=[0,0,0];
const golferPose=(t,s,o,St)=>{const ph=GF.phase,Cl=CLUBS[ph==='aim'||ph==='swing'?GF.club:GF.club0??GF.club],Q=CLUB3(Cl),put=!!Cl.putt,A=St.gA??0,b=Math.max(0,A),f=Math.max(0,-A),wag=ph==='aim'?Math.sin(performance.now()/260)*.035:0;
 const ln=put?-.60:mix(-.42,-.10,sm(.3,1,f)),tw=put?-A*.14:-b*1.02+f*1.15;bone(0,ln,0,put?0:-b*.40+f*.75,-.10+(put?-.03:f*.06),-.055,put?0:.045*b-.09*f);bone(1,-.10+br(t,s),0,tw*.62);bone(2,put?-.10:-.18*(1-sm(.4,1,f)),0,put?0:-tw*.62-(-b*.40)*.9+sm(.45,1,f)*.9);
 const w=put?.14:.235;reach(9,.03+.05*b,.085+.035*b,-w,1,.1,-.25);reach(12,.03-.02*f,.085+.10*sm(.3,1,f),w-.07*f,1,.1,.25,{toe:f>.4});
 const bx=Q.B-.20,by=-Q.cy,l=Math.hypot(bx,by);e1[0]=bx/l;e1[1]=by/l;const swing=put?A*.34:b*2.55-f*2.35,hinge=put?0:1.5*sm(.05,.75,b)-1.45*sm(.18,.85,f),a=swing,c2=swing+hinge+wag;
 const hx=.20+Q.r*e1[0]*Math.cos(a),hy=Q.cy+Q.r*e1[1]*Math.cos(a),hz=Q.r*Math.sin(a),F=[e1[0]*Math.cos(c2),e1[1]*Math.cos(c2),Math.sin(c2)],up=[-e1[1],e1[0],0],R=[F[1]*up[2]-F[2]*up[1],F[2]*up[0]-F[0]*up[2],F[0]*up[1]-F[1]*up[0]],k=Q.k,M=prop.m;
 for(let i=0;i<3;i++){M[i*4]=F[i]*k;M[i*4+1]=up[i]*k;M[i*4+2]=R[i]*k}M[3]=hx;M[7]=hy;M[11]=hz;prop.on=true;prop.k=Q.id;
 const at=d=>[hx+F[0]*d,hy+F[1]*d,hz+F[2]*d],h1=at(-.085),h2=at(.005);reach(3,h1[0]-.02,h1[1]+.02,h1[2],0,-1,-.45-b*.4);reach(6,h2[0]-.02,h2[1]+.02,h2[2],0,-1,.45+f*.4);hand(5,h1,at(.04),0);hand(8,h2,at(.13),0)};
let gSeen=null,gLook=null;
L.golfer=()=>{const Q=CLUB3(CLUBS[GF.phase==='aim'||GF.phase==='swing'?GF.club:GF.club0??GF.club]),d=Q.B*100-44,S0=V.manState(P),to=swingTo();
 if(S0){if(gSeen!==GF){gSeen=GF;S0.gA=0}S0.gA=S0.gA??0;const m=V.dt*(GF.phase==='flight'||GF.phase==='walk'?16:9);S0.gA+=cl(to-S0.gA,-m,m)}
 const p0=V.playerLook();if(!gLook||gLook.of!==p0)gLook={...p0,of:p0,col2:'#f6f6f0',wear:{...p0.wear,cap:1}};   // a white golf cap
 V.man(P,P.x-Math.cos(dir)*d,P.y-Math.sin(dir)*d,dir,gLook,{first:1,fine:1,snap:1,plain:1,fists:3,pose:golferPose})};
const ballH=b=>b.air?Math.max(.03,b.z*U+.03):b.teed?.075:.03;
const ballK=(x,y,h)=>{const c=V.cam.position;return Math.max(1,Math.hypot(x*U-c.x,h-c.y,y*U-c.z)*.0024/.03)};
// everything about the round that is not the golfer: the ball and its tee, the slope of the green, the tracer, where the shot is going
L.golf=()=>{if(!GF||area!=='dharavi'||V.filming)return;const g=gCourse(),b=GF.ball,ph=GF.phase,now=performance.now(),hole=g.holes[GF.hole];if(!near(b.x,b.y,140)&&!near(g.x+g.w/2,g.y+g.h/2,120))return;
 const gr=greenAt(b.x,b.y);if(gr&&ph!=='holed'&&ph!=='end'&&(ph!=='flight'||!b.air)){const [sx,sy]=gr.slope,m=Math.hypot(sx,sy),ux=sx/m,uy=sy/m,o=(now/900%1)*60;
  for(let ix=-300;ix<=300;ix+=75)for(let iy=-300;iy<=300;iy+=75){const px=gr.green[0]+ix,py=gr.green[1]+iy;if(Math.hypot(ix,iy)>285||Math.hypot(px-gr.cup.x,py-gr.cup.y)<34)continue;const q=px+ux*(o-30),r=py+uy*(o-30);G.globalAlpha=.5*Math.sin(o/60*Math.PI);gl([[q-uy*6,r+ux*6],[q+ux*11,r+uy*11],[q+uy*6,r-ux*6]],'#ffffff',2.4,'round');G.globalAlpha=1}}
 {const u=hole.cup;gd(u.x,u.y,6.5,'#f4f4ee');gd(u.x,u.y,5.4,'#0c0f0a');if(ph!=='holed')V.tag(u.x,u.y,2.75,`${Math.round(toPin()/GPX)} m`,{size:14,col:'#ffd9d2',bg:'rgba(120,20,14,.55)',far:ph==='aim'||ph==='swing'?60:26})}
 if(b.holed)return;
 const h=ballH(b),k=ballK(b.x,b.y,h);if(b.teed)V.thing('g_tee',b.x,b.y,0);V.thing('g_ball',b.x,b.y,h+(k-1)*.03,0,{k,pitch:(b.x+b.y)*.31,roll:b.x*.17});if(b.air&&b.moving)V.puff(2,b.x,b.y,h,.10*k,[.9,.9,.8],.5);
 if(GF.trail.length>1&&!CLUBS[GF.club0??0].putt&&(ph==='flight'||now-GF.stopAt<900)){const a0=ph==='flight'?1:1-(now-GF.stopAt)/900,Tn=GF.trail;for(let i=1;i<Tn.length;i++){const p=Tn[i-1],q=Tn[i],e=i/Tn.length;V.streak(p.x,p.y,p.z*U+.03,q.x,q.y,q.z*U+.03,.012+.022*e,[1.9,1.75,1.3],e*.75*a0)}}
 for(const f of GF.fx){if(f.done)continue;f.done=1;if(f.kind==='splash')for(let i=0;i<30;i++){const a=rnd(f.seed+i)*P2,v=.5+rnd(f.seed+i*3)*1.6;V.fleck({x:f.x,y:f.y,h:.05,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:2.2+rnd(f.seed+i*7)*3.4,g:9.8,life:900,r:.05,grow:1.6,c:[.75,.88,.95],a:.8})}
  else if(f.kind==='leaves')for(let i=0;i<26;i++){const a=rnd(f.seed+i)*P2,v=.4+rnd(f.seed+i*3)*1.4;V.fleck({x:f.x,y:f.y,h:2.2+rnd(f.seed+i*5)*1.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:.4+rnd(f.seed+i*7),g:1.6,drag:1.6,life:1700,r:.05,grow:.2,c:i%2?[.12,.24,.05]:[.22,.38,.08],a:1})}
  else V.dust(f.x,f.y,f.kind==='sand'?16:7,f.kind==='sand'?.20:.14,f.kind==='sand'?[.75,.62,.38]:[.42,.44,.26],.6,f.kind==='sand'?1.6:.9)}
 for(const f of GF.fx)if(f.kind==='splash'){const t=(now-f.at)/1400;for(const q of [0,.22,.44]){const u=t-q;if(u<=0||u>=.8)continue;G.globalAlpha=(1-u/.8)*.8;G.strokeStyle='#e6f4ff';G.lineWidth=5;G.beginPath();G.arc(f.x,f.y,14+u*190,0,7);G.stroke();G.globalAlpha=1}}
 if(ph==='aim'||ph==='swing'){const Cb=CLUBS[GF.club],p=golfP(),ux=Math.cos(GF.aim),uy=Math.sin(GF.aim);
  if(Cb.putt){const l=Math.max(40,Cb.carry*p*(GF.lie==='green'?1:.25)),o=(now/16)%24;for(let d=22+o;d<l;d+=24)gd(b.x+ux*d,b.y+uy*d,2.6,'rgba(255,255,255,.95)');G.strokeStyle='#ffe7a8';G.lineWidth=3;G.beginPath();G.arc(b.x+ux*l,b.y+uy*l,9,0,7);G.stroke()}
  else{const l=clubCarry()*p,tx=b.x+ux*l,ty=b.y+uy*l,sp=40+l*(GF.lie==='rough'?.07:GF.lie==='bunker'?.09:.04),T1=Cb.T*(.7+.3*Math.min(1,p)),top=GGRAV*T1*T1/2*U,n=34,o=(now/900)%1;
   for(let i=0;i<n;i+=2){const a=(i+o*2)/n,e=(i+1.1+o*2)/n;if(e>1)break;const z=u=>.06+top*u*(1-u);V.streak(b.x+ux*l*a,b.y+uy*l*a,z(a),b.x+ux*l*e,b.y+uy*l*e,z(e),.014+.02*a,[1.7,1.45,.85],.62,0,.2)}
   G.fillStyle='rgba(255,231,168,.20)';G.beginPath();G.arc(tx,ty,sp,0,7);G.fill();G.strokeStyle='#ffe7a8';G.lineWidth=7;G.beginPath();G.arc(tx,ty,sp,0,7);G.stroke();gl([[tx-26,ty],[tx+26,ty]],'#ffe7a8',4);gl([[tx,ty-26],[tx,ty+26]],'#ffe7a8',4);
   V.tag(tx,ty,.75,`${Math.round(l/GPX)} m`,{size:18,col:'#ffe7a8',bg:'rgba(0,0,0,.6)',far:70})}}
 if(ph==='walk'&&!b.moving){const d=Math.hypot(P.x-b.x,P.y-b.y);if(d>120){V.streak(b.x,b.y,.1,b.x,b.y,2.4,.03,[1.7,1.35,.25],.34);V.tag(b.x,b.y,.55+Math.abs(Math.sin(now/300))*.12,'▼ BALL',{size:15,col:'#ffe14d',far:75})}}};
// the camera
let rest=null;
// behind the ball, as far back as the walls allow, tilted so that the ball sits just above the meter
const overBall=(b,ux,uy,d,s,h,ahead,f)=>{const rx=-uy,ry=ux;let k=1;for(let i=6;i<=20;i++){const q=i/20;if(V.block(b.x+(rx*s-ux*d)*q,b.y+(ry*s-uy*d)*q,h)){k=Math.max(.3,q-.08);break}}const D=d*k,p=Math.atan(h/(D*U))-Math.atan(.40*Math.tan(f*Math.PI/360));return{x:b.x+(rx*s-ux*d)*k,y:b.y+(ry*s-uy*d)*k,h,tx:b.x+ux*ahead+rx*s*.15,ty:b.y+uy*ahead+ry*s*.15,th:h-Math.tan(p)*(D+ahead)*U,f}};
const golfShot=dt=>{const d=V.real,b=GF.ball,ph=GF.phase,now=performance.now(),ux=Math.cos(GF.aim),uy=Math.sin(GF.aim),rx=-uy,ry=ux,g=G0;
 if(ph==='aim'||ph==='swing'){const put=CLUBS[GF.club].putt;rest=null;g.fl=null;
  if(!put&&(GF.look||held.has('r'))){const l=clubCarry()*golfP(),tx=b.x+ux*l,ty=b.y+uy*l;glide({x:tx-ux*560,y:ty-uy*560,h:3.4,tx,ty,th:.1,f:50},d,5);return}
  if(put){const m=Math.min(toPin()*.6,420);glide(overBall(b,ux,uy,310,52,1.50,m,48),d,7);return}
  glide(overBall(b,ux,uy,480,66,2.15,520,52),d,7);return}
 if(ph==='flight'){const v=Math.hypot(b.vx,b.vy),h=ballH(b),t=(now-GF.swungAt)/1000,put=CLUBS[GF.club0].putt;if(!g.fl)g.fl={x:ux,y:uy};if(v>70){const k=1-Math.exp(-d*4);g.fl.x+=(b.vx/v-g.fl.x)*k;g.fl.y+=(b.vy/v-g.fl.y)*k}const fx=g.fl.x,fy=g.fl.y;
  if(put){glide({x:b.x-fx*215+rx*30,y:b.y-fy*215+ry*30,h:.92,tx:b.x+fx*90,ty:b.y+fy*90,th:.03,f:46},d,4);return}
  if(t<.62){const e=sm(.12,.62,t);glide({x:g.x,y:g.y,h:g.h,tx:mix(g.tx,b.x+fx*60,.4+.6*e),ty:mix(g.ty,b.y+fy*60,.4+.6*e),th:mix(g.th,h,.4+.6*e),f:46},d,6,9);return}
  glide({x:b.x-fx*420+rx*70,y:b.y-fy*420+ry*70,h:Math.max(1.15,h*.8+1.0),tx:b.x+fx*70,ty:b.y+fy*70,th:h*.85,f:50},d,b.air?3.2:2.6,8);return}
 if(ph==='holed'&&b.holed){const a=GF.aim+Math.PI+.5+(now-GF.doneAt)/1000*.35;glide({x:b.x+Math.cos(a)*215,y:b.y+Math.sin(a)*215,h:.95,tx:b.x,ty:b.y,th:.35,f:44},d,3);return}
 glide({...G0},d,1)};   // the ball has just come to rest: hold the picture
const golfWants=()=>{if(!golfing()||salimCut||inChapter())return null;const ph=GF.phase,now=performance.now();if(ph==='aim'||ph==='swing'||ph==='flight')return golfShot;if(ph==='holed'&&now-GF.doneAt<2700&&(b=>b.holed||now-GF.doneAt<1300)(GF.ball))return golfShot;if(ph==='walk'&&GF.swungAt&&GF.stopAt>GF.swungAt&&now-GF.stopAt<1500&&![...held].some(k=>'wasd'.includes(k)||k.startsWith('arrow')))return golfShot;return null};
// the mouse, the stick or a finger turns the aim while you stand over the ball, and a click is the next press of the swing
const locked=()=>golfing()&&!paused&&['aim','swing','flight','holed','end'].includes(GF.phase);
{const l0=V.look;V.look=(dx,dy)=>{if(locked()){if(GF.phase==='aim'){GF.aim+=dx*(CLUBS[GF.club].putt?.28:.45);golfStance()}return}l0(dx,dy)}}
{const s0=V.steer;V.steer=(dx,dy)=>locked()&&GF.phase!=='end'&&GF.phase!=='holed'?[0,0]:s0(dx,dy)}
{const s0=V.strike;V.strike=()=>{if(locked()&&!salimCut&&!doorFade){golfPress();return}s0()}}
// ================================================================ the park
const SKIN=['#a96f48','#8f5c3b','#b57c54','#7c4e32','#9a6440','#a06a44'],LOOK=new Map(AQ_CREW.map((k,i)=>[k,{shirt:k.look.shirt,hair:k.look.hair,skin:SKIN[i],seed:i*13.7+4,size:.93,pat:[0,3,1,0,2,0][i],col2:['#f0ece0','#1d2a4a','#2a1d14','#e8e4da','#f2c218','#c0392b'][i],pants:['#2c3550','#3a3f4a','#5a4a3a','#26282c','#38424e','#6a6458'][i],wear:{hair:1,longhair:0,shirt:1,sleeveS:1,longsleeve:0,kurta:0,trousers:i%3===1?0:1,shorts:i%3===1?1:0,lungi:0,sandals:i%2,shoes:i%2?0:1,tache:0,beard:0,topi:0,cap:0}}]));
const tan=h=>'#'+V.hex(h).slice(0,3).map((c,j)=>Math.round(c*[.88,.80,.72][j]).toString(16).padStart(2,'0')).join('');   // the sun in 3D is strong: a light skin has to start a little darker to come out right
AQ_VENUES[1].crew.concat(AQ_GUESTS).forEach((k,i)=>{const q=k.look;LOOK.set(k,{shirt:q.shirt,hair:q.hair,skin:tan(q.skin),seed:i*9.1+61,size:.97+rnd(i*3.1)*.06,pat:q.pat||0,col2:q.col2,pants:q.pants,shoes:['#e8e6e0','#24262c','#c0392b'][i%3],wear:{hair:1,longhair:0,shirt:1,sleeveS:1,longsleeve:0,kurta:0,trousers:q.shorts?0:1,shorts:q.shorts?1:0,lungi:0,sandals:0,shoes:1,tache:0,beard:0,topi:0,cap:0}})});   // the crew on the basketball court (js/queef.js)
V.parkLooks=LOOK;V.sunTan=tan;
const parkOn=()=>typeof AQG!=='undefined'&&!!AQG&&area==='dharavi'&&!driving;
// the ball, with the face the flat view paints on it
let bibi=null;const bibiMesh=()=>{if(bibi)return bibi;const n=256,cv=document.createElement('canvas');cv.width=cv.height=n;const q=cv.getContext('2d');q.fillStyle='#e6bd96';q.fillRect(0,0,n,n);aqFace(q,n/2,n/2,n*.50,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const g=new T.SphereGeometry(1,28,20),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.min(.485,Math.acos(cl(x,-1,1))/Math.PI*.80),l=Math.hypot(y,z)||1;uv.setXY(i,.5+z/l*r,.5+y/l*r)}   // the face looks along +x and wraps round the sides
 const m=V.mat({u:{uS:{value:t}},vs:'varying vec2 vUv;varying vec3 vN,vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fs:'uniform sampler2D uS;varying vec2 vUv;varying vec3 vN,vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 c=texture2D(uS,vUv).rgb;gl_FragColor=vec4(fogIt(lit(c,n,vW,v,1.,.35,.045,0.),vW),1.);}'});
 bibi=new T.Mesh(g,m);bibi.castShadow=true;bibi.rotation.order='YXZ';bibi.visible=false;V.scene.add(bibi);return bibi};
const BR=.145;let bq={x:0,y:0,h:1,on:false};
const putBall=(x,y,h,yaw,pitch=0,roll=0)=>{const m=bibiMesh();m.visible=true;m.scale.setScalar(BR);m.position.set(x*U,h,y*U);m.rotation.set(roll,-yaw,pitch,'YZX');bq={x,y,h,on:true}};
// how a dropped ball bounces: seconds since it left h0
const bounce=(t,h0)=>{let v=0,h=h0,k=0;for(;k<6;k++){const T1=(v+Math.sqrt(Math.max(0,v*v+2*9.8*(h-BR))))/9.8;if(t<T1)return Math.max(BR,h+v*t-4.9*t*t);t-=T1;v=(9.8*T1-v)*.52;h=BR;if(v<.4)break}return BR};
const ballUp=b=>{const u=cl((AQG.clk-b.t0)/b.T),e=b.rocket?1.44:b.catchable?1.16:BR;return mix(b.rocket?1.42:1.34,e,u)+4*b.h*U*(b.hail?1.05:1.15)*u*(1-u)};
const ballAt=b=>{const u=cl((AQG.clk-b.t0)/b.T),a=Math.atan2(b.ty-b.y0,b.tx-b.x0),ux=Math.cos(a),uy=Math.sin(a),e=b.rocket?14:b.catchable?26:0;return{u,a,ux,uy,x:mix(b.x0+ux*32-uy*20,b.tx-ux*e,u),y:mix(b.y0+uy*32+ux*20,b.ty-uy*e,u),h:ballUp(b)}};
const inHands=(y=1.10,x=.30,w=.115)=>{reach(3,x,y,-w,.1,-1,-.9);reach(6,x,y,w,.1,-1,.9)};
const readyPose=(t,k=1)=>{spine(-.16*k,0,-.05);reach(3,.40,1.22+Math.sin(t*7)*.012,-.13,0,-1,-1);reach(6,.40,1.22+Math.cos(t*7)*.012,.13,0,-1,1)};
const rate=()=>{const c=AQG&&AQG.cine;return c&&['rocket','hail','final'].includes(c.kind)?Math.max(c.scale,0):1};
let gameOf=null,hot=false;
const pal=[[1.6,.25,.15],[1.7,1.35,.25],[.3,1.5,.7],[.3,.8,1.8],[1.7,.5,1.3]];
L.park=t=>{const v=aqV(),c=aqC(v);if(!c)return;if(bibi)bibi.visible=false;if(BBG&&v.key==='hoops'||!near(c.x,c.y,V.q.far*.45)||V.filming)return;const now=performance.now(),G2=area==='dharavi'?AQG:null,R=v.out;
 for(let i=0;i<60;i++){const a=i/60*P2,b=(i+.56)/60*P2;gl([[c.x+Math.cos(a)*R,c.y+Math.sin(a)*R],[c.x+Math.cos(b)*R,c.y+Math.sin(b)*R]],v.key==='hoops'?'rgba(255,255,255,.7)':'rgba(255,255,255,.42)',7)}   // the chalk line
 if(!G2){gameOf=null;aqCrew(v).forEach((k,i)=>{const h=aqHome(i+1,v);V.man(k,h.x,h.y,Math.atan2(c.y-h.y,c.x-h.x)+Math.sin(t*.7+i)*.3,LOOK.get(k),i===0?{plain:1,act:()=>inHands(1.0,.28)}:{})});const h=aqHome(1,v),a=Math.atan2(c.y-h.y,c.x-h.x)+Math.sin(t*.7)*.3;putBall(h.x+Math.cos(a)*31,h.y+Math.sin(a)*31,.99,a);return}
 const b=G2.ball,ci=G2.cine,gc=G2.clk,br2=G2.brawl,cheer=ci&&ci.kind==='final'&&ci.st==='final',buzz=ci&&ci.kind==='buzz',clean=G2.lb<.3,dt=V.dt;
 for(let i=1;i<G2.pl.length;i++){const q=G2.pl[i],key=q.k,LK=LOOK.get(key),A=V.actState(key),dn=aqDown(q)||q.beaten,o={plain:1,fine:near(q.x,q.y,9)};if(gameOf!==G2)A.tip=0;
  if(q.z>0||q.fly){const e=(q.spinA=(q.spinA||0)+dt*(q.fly?q.fly.spin:0)*.55);A.tip=1;o.h=Math.max(.12,(q.z||0)*U*1.15);o.tip=[e,Math.sin(e*.7)*.5,.95];o.act=(t2)=>{arms([2.4+Math.sin(t2*17)*.5,.3,.9],[2.4+Math.cos(t2*15)*.5,.3,-.9]);legs([.5+Math.sin(t2*13)*.5,-.5,.25],[.3-Math.sin(t2*13)*.5,-.6,-.25])};o.abs=1;V.man(key,q.x,q.y,q.ang,LK,o);if(q.z>30&&Math.random()<.5)V.dust(q.x,q.y,1,.1);continue}
  A.tip+=((dn?1:0)-A.tip)*(1-Math.exp(-dt*(dn?9:5)));const k=A.tip;
  if(dn&&ci&&ci.st==='impact'&&q.down!=null){o.fists=3;o.act=()=>{spine(.26,.2,.55);arms([.95,.35,.75],[.75,.45,-.85]);legs([.32,-.30,.10],[-.12,-.25,-.10])};V.man(key,q.x,q.y,q.ang,LK,o)}
  else if(k>.03){o.tip=[1.5*k,(rnd(i)-.5)*.3*k,0];o.h=.12*k;if(k>.5)o.pose='lie';else o.act=(t2,s)=>flinch(.5,s);V.man(key,q.x+Math.cos(q.ang)*80*k,q.y+Math.sin(q.ang)*80*k,q.ang,LK,o);if(k>.5)for(let n=0;n<4;n++){const a=t*4+n*P2/4;V.tag(q.x-Math.cos(q.ang)*75+Math.cos(a)*24,q.y-Math.sin(q.ang)*75+Math.sin(a)*24,.62+Math.sin(a*2)*.05,'★',{size:17,col:'#ffe14d',far:22})}}
  else{const pq=(now-(q.punchAt||-1e9))/320,hu=(now-(q.stun||-1e9))/300,mad=q.mad&&!q.beaten;
   if(mad){o.fists=3;if(q.punchAt!==A.punch){A.punch=q.punchAt;A.right=!A.right}o.act=(t2,s,o2,Sx)=>{if(pq<1)punch(pq,A.right);else if(hu<1)flinch(hu,s);else if(Sx.r<.4)guard(t2,s)}}
   else if(b.state==='held'&&b.by===i)o.act=()=>{const w=ci?0:sm(-260,-20,gc-b.wait);if(w>0)lob(.32*w);inHands(mix(1.02,1.34,w),mix(.29,.12,w))};
   else if(b.state==='air'&&b.from===i&&gc-b.t0<430)o.act=()=>lob(.44+(gc-b.t0)/430*.55);
   else if(b.state==='air'&&b.tgt===i)o.act=t2=>readyPose(t2);
   else if(cheer||buzz&&G2.loser!==i||br2)o.act=(t2,s)=>{if(cheer||(i+Math.floor(now/900))%3===0)V.POSES.cheer(t2,s*3+i)};
   V.man(key,q.x,q.y,q.ang,LK,o)}
  if(clean&&!(mad3(q)&&Math.hypot(q.x-P.x,q.y-P.y)<120)){const m=q.mad&&!q.beaten;V.tag(q.x,q.y,1.88,q.name+(m?' !!':'')+(q.letters?'  '+AQ_WORD.slice(0,q.letters):''),{size:14,col:m?'#ff5a3a':q.letters===AQ_WORD.length-1?'#ff8a70':i===G2.last?'#ffb0a0':'#fff4d6',bg:'rgba(0,0,0,.42)',far:22})}
  if(q.mad&&!q.beaten)V.tag(q.x,q.y,2.10,'●'.repeat(Math.max(0,q.hp)),{size:12,col:'#ff5a3a',far:22});
  if(b.state==='loose'&&b.fetch===i&&clean)V.tag(q.x,q.y,.35,'FETCHING',{size:13,col:'#ffe7a8',far:20});
  if(q.say&&now-q.say.at<2600)V.tag(q.x,q.y,2.34+(i%2)*.16,q.say.text,{size:17,col:'#fff4d6',bg:'rgba(18,13,8,.90)',edge:'#b8903f',far:40})}
 gameOf=G2;
 // the ball
 if(b.state!=='loose')hot=b.state==='air'&&b.rocket;
 if(b.state==='held'){const me=b.by===0,p=aqPos(b.by),a=me?dir:p.ang,sz=me?1:.93,w=me?(b.pm?.9:0):ci?0:sm(-260,-20,gc-b.wait),f=mix(.32,.02,w)*100*sz,hh=mix(1.05,1.60,w)*sz,sd=.20*w*100;putBall(p.x+Math.cos(a)*f-Math.sin(a)*sd,p.y+Math.sin(a)*f+Math.cos(a)*sd,hh+Math.sin(t*3)*.006,a,Math.sin(t*2.3)*.08,Math.sin(t*1.7)*.10)}
 else if(b.state==='air'){const Q=ballAt(b),{a,h}=Q;putBall(Q.x,Q.y,h,a,b.rocket?0:-(b.spin||0),b.rocket?(b.spin||0):0);
  if(b.rocket){const {ux,uy}=Q,n=22,back=Math.min(330,Math.max(0,Math.hypot(Q.x-b.x0,Q.y-b.y0)-40));for(let i=0;i<n;i++){const e=i/n;V.puff(1,Q.x-ux*(8+back*e)+(rnd(i+V.frame)-.5)*7*e,Q.y-uy*(8+back*e)+(rnd(i*3+V.frame)-.5)*7*e,h+(rnd(i*5+V.frame)-.5)*.07*e,BR*(1.15-e*.9),[4.2-e*2,1.7-e*1.2,.35],(1-e)*.75,{seed:i+V.frame*.1})}V.streak(Q.x-ux*back,Q.y-uy*back,h,Q.x,Q.y,h,.07,[2.8,1.2,.3],.55,1);V.light(Q.x,Q.y,5,2.6,1.1,.3);V.puff(2,Q.x,Q.y,h,.42,[1.5,.6,.15],.6)}
  else if(b.hail){for(let i=1;i<9;i++){const u0=cl((gc-b.t0)/b.T-i*.018),z=u=>mix(1.34,1.16,u)+4*b.h*U*1.05*u*(1-u);V.puff(2,mix(b.x0,b.tx,u0),mix(b.y0,b.ty,u0),z(u0),.13*(1-i/10),[.9,.8,.5],.4*(1-i/9))}}}
 else if(b.state==='loose'&&ci&&ci.st==='impact'&&ci.data&&ci.data.rocket&&ci.data.tgt){const p=aqPos(ci.data.tgt),a=Math.atan2(ci.data.ty-ci.data.y0,ci.data.tx-ci.data.x0),f=G2.finale?30:19;putBall(p.x-Math.cos(a)*f,p.y-Math.sin(a)*f,1.46,a);bibi.scale.set(BR*.72,BR*1.12,BR*1.12);V.puff(2,p.x-Math.cos(a)*24,p.y-Math.sin(a)*24,1.46,.5,[2.2,1.5,.6],.55)}
 else{const h0=b.state==='dead'?BR:hot?1.45:.95,h=b.at!=null?bounce((gc-b.at)/1000,h0):BR,v=Math.atan2(b.vy||0,b.vx||1);putBall(b.x,b.y,h,v,-(b.spin||0))}
 // rings and prompts on the grass
 if(b.state==='air'&&b.tgt===0&&G2.phase==='play'){const u=cl((gc-b.t0)/b.T),left=(b.t0+b.T-gc)/1000,ok=left<=(b.rocket?.12:b.hail?.13:.2);G.strokeStyle=ok?'rgba(127,240,173,.95)':'rgba(255,231,168,.95)';G.lineWidth=8;G.beginPath();G.arc(b.tx,b.ty,28+110*(1-u),0,7);G.stroke();G.lineWidth=4;G.beginPath();G.arc(b.tx,b.ty,26,0,7);G.stroke();V.tag(P.x,P.y,2.12,ok?'CATCH NOW!':`${K('E')}: CATCH`,{size:ok?26:20,col:ok?'#7ff0ad':'#ffe7a8',bg:'rgba(0,0,0,.6)',far:30})}
 if(b.state==='held'&&b.by===0&&G2.phase==='play'&&!ci){const j=aqPick();if(j!=null){const q=G2.pl[j];G.strokeStyle='rgba(255,231,168,.95)';G.lineWidth=6;G.beginPath();G.arc(q.x,q.y,44+Math.sin(t*6)*4,0,7);G.stroke();V.tag(q.x,q.y,2.14,'▼',{size:18,col:'#ffe7a8',far:30})}
  if(b.pm&&aqPw(b.pm,now)>=AQ_ROCKET){G.strokeStyle='rgba(255,106,74,.95)';G.lineWidth=7;G.beginPath();G.arc(P.x,P.y,46+Math.sin(t*30)*4,0,7);G.stroke();V.tag(P.x,P.y,2.15,'ROCKET!',{size:26,col:'#ff6a4a',far:30});V.puff(2,bq.x,bq.y,bq.h,.34,[1.8,.6,.15],.7)}}
 if(b.state==='loose'&&b.fetch===0&&G2.phase==='play'){V.streak(b.x,b.y,.2,b.x,b.y,2.3,.035,[1.7,1.35,.25],.4);V.tag(b.x,b.y,.62+Math.abs(Math.sin(t*5))*.12,'▼ GET BIBI!',{size:18,col:'#ffe14d',far:60})}
 if(G2.waves)for(const w of G2.waves){const e=now-w.at;if(e<0||e>900)continue;G.globalAlpha=1-e/900;G.strokeStyle='#fff3c0';G.lineWidth=16*(1-e/900)+2;G.beginPath();G.arc(w.x,w.y,30+e*1.1,0,7);G.stroke();G.globalAlpha=1;if(!w.fx){w.fx=1;V.dust(w.x,w.y,18,.34,[.5,.44,.30],.7,3.2)}V.puff(2,w.x,w.y,1.2,.6+e*.004,[2.2,1.6,.7],.8*(1-e/900));V.light(w.x,w.y,9,3*(1-e/900),2*(1-e/900),.8*(1-e/900))}
 if(cheer&&Math.random()<.7){const a=Math.random()*P2,r=150+Math.random()*420,k=pal[Math.floor(Math.random()*5)];V.fleck({x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r,h:4.5,vh:-.6,g:.8,drag:1.2,vx:Math.random()-.5,vy:Math.random()-.5,life:3200,r:.045,grow:0,c:k.map(v=>v*.6),a:1})}};
const mad3=q=>q.mad&&!q.beaten;
// you, while you play
const you=()=>{if(!parkOn()||AQG.phase==='over'||V.filming)return false;const G2=AQG,b=G2.ball,ci=G2.cine,gc=G2.clk,now=performance.now(),A=V.actState(P),o={first:1,fine:1,strafe:1,plain:1,fade:C.shot?1:C.fade,look:C.shot?0:cl(-wrap(C.yaw-dir),-1,1)*.7,nod:C.shot?0:C.pitch*.4};
 if(swingAt!==A.sw){A.sw=swingAt;A.right=!A.right}const q=(now-swingAt)/230;
 if(ci&&ci.kind==='final'&&(ci.st==='final'||ci.st==='launch'))o.act=(t,s)=>V.POSES.cheer(t,s);
 else if(G2.phase==='brawl'){o.fists=3;o.act=(t,s,o2,S3)=>{if(q<1)punch(q,A.right);else if(S3.k<.4)guard(t,s)}}
 else if(b.state==='held'&&b.by===0)o.act=()=>{if(b.pm||b.meter){lob(.30);inHands(1.58,.03,.12)}else inHands(1.05,.31)};
 else if(b.state==='air'&&b.from===0&&gc-b.t0<430)o.act=()=>lob(.44+(gc-b.t0)/430*.55);
 else if(b.state==='air'&&b.tgt===0)o.act=t=>readyPose(t);
 else if(ci&&ci.kind==='buzz'&&G2.loser===0)o.act=()=>{spine(-.18,0,-.35);reach(3,.12,1.52,-.10,0,-.3,-1);reach(6,.12,1.52,.10,0,-.3,1)};
 V.man(P,P.x,P.y,dir,V.playerLook(),o);return true};
{const p0=L.player;L.player=()=>{if(!you())p0()}}
{const f0=V.facing;V.facing=()=>f0()||parkOn()&&AQG.phase==='play'&&AQG.ball.state==='held'&&AQG.ball.by===0}
{const h0=V.hasGun;V.hasGun=()=>!parkOn()&&h0()}
// the films
const F0={s:null,x:0,y:0,a:0,k:1};
// of these places for the camera, the first with nobody standing in the way
const vx3=(p,q,i)=>i?p.y-q[1]:p.x-q[0],clearest=(p,list,who)=>{let best=list[0],bs=-1;for(const q of list){let m=1e9;for(let i=0;i<AQG.pl.length;i++){if(i===who)continue;const o=aqPos(i),vx=p.x-q[0],vy=p.y-q[1],l=vx*vx+vy*vy||1,t=cl(((o.x-q[0])*vx+(o.y-q[1])*vy)/l,0,.85);m=Math.min(m,Math.hypot(o.x-q[0]-vx*t,o.y-q[1]-vy*t))}for(let i=1;i<=6;i++)if(V.block(p.x+(q[0]-p.x)*i/6,p.y+(q[1]-p.y)*i/6,q[2]||1))m=0;for(let i=0;i<4;i++)if(worldBlocked(q[0]+vx3(p,q,0)*i/10,q[1]+vx3(p,q,1)*i/10,14))m=Math.min(m,30);{const c=aqC(),be=(X,Y)=>X>c.x-255&&X<c.x+15&&Y>c.y-55&&Y<c.y+105||X>c.x+25&&X<c.x+295&&Y>c.y-115&&Y<c.y+45;if(aqV().key==='queen')for(let i=0;i<5;i++)if(be(q[0]+vx3(p,q,0)*i/10,q[1]+vx3(p,q,1)*i/10))m=Math.min(m,40-i*4)}   // nor behind the park's two benches
  if(m>62)return q;if(m>bs){bs=m;best=q}}return best};
const parkShot=()=>{const G2=AQG,ci=G2.cine;if(!ci)return;const now=performance.now(),e=Math.min(6,(now-ci.at)/1000),ce=aqC(),b=G2.ball,k=ci.kind,st=ci.st,id=k+st+ci.at;let x,y,h,tx,ty,th,f=48,roll=0;const first=F0.s!==id;if(first){F0.s=id;F0.n=(F0.n||0)+1}
 if(first){if(st==='flight'||['title','buzz','fight','truce'].includes(k))travelFrom(st==='flight'?(k==='hail'?460:320):0,k==='buzz'&&!G2.loser);else GL=null}
 const D=ci.data,da=D?Math.atan2(D.ty-D.y0,D.tx-D.x0):0,ux=Math.cos(da),uy=Math.sin(da),sx=-uy,sy=ux;
 const face=(i,r,fv,off=.32)=>{const p=aqPos(i),a=(i?p.ang:dir)+off,lie=i&&V.actState(AQG.pl[i].k).tip>.4;x=p.x+Math.cos(a)*(r-22*e);y=p.y+Math.sin(a)*(r-22*e);h=1.46;tx=p.x;ty=p.y;th=lie?.4:i?1.36:1.46;f=fv-2*e};
 if(st==='flight'){const B=bq;if(k==='final'){const u=cl((G2.clk-b.t0)/b.T),a=da+mix(2.75,.72,sm(0,1,u)),r=mix(105,72,u);x=B.x+Math.cos(a)*r;y=B.y+Math.sin(a)*r;h=B.h+mix(.16,.02,u);tx=B.x+ux*18*u;ty=B.y+uy*18*u;th=B.h;f=52;roll=mix(-.10,.06,u)}
  else if(k==='rocket'){const u=cl((G2.clk-b.t0)/b.T),q=mix(78,120,u),w=mix(52,34,u);x=B.x-ux*q+sx*w;y=B.y-uy*q+sy*w;h=B.h+.17;tx=B.x+ux*170;ty=B.y+uy*170;th=B.h-.02;f=60;roll=.05}
  else{x=B.x-ux*250+sx*110;y=B.y-uy*250+sy*110;h=Math.max(1.0,B.h*.72+.4);tx=B.x+ux*60;ty=B.y+uy*60;th=B.h;f=54}}
 else if(st==='impact'&&D){const p=D.tgt!=null&&D.tgt>0?aqPos(D.tgt):{x:D.tx,y:D.ty};if(first){const q=clearest(p,[1,-1].map(k=>[p.x+Math.cos(da+k*2.12)*128,p.y+Math.sin(da+k*2.12)*128,1.5]),D.tgt);F0.k=Math.sin(Math.atan2(q[1]-p.y,q[0]-p.x)-da)>0?1:-1}const a=da+F0.k*(2.12-Math.min(e,1.4)*.30);x=p.x+Math.cos(a)*(128-14*e);y=p.y+Math.sin(a)*(128-14*e);h=1.50;tx=p.x-ux*10;ty=p.y-uy*10;th=1.42;f=44;roll=-.05+.05*e}
 else if(st==='after'&&D){const p=aqPos(D.tgt);if(first){const q=clearest(p,[[130,-150],[-130,-150],[60,-210],[-60,-210]].map(([a,b])=>[p.x+sx*a+ux*b,p.y+sy*a+uy*b,.7]),D.tgt);F0.x=q[0];F0.y=q[1]}x=F0.x;y=F0.y;h=.66;tx=p.x+ux*34;ty=p.y+uy*34;th=mix(1.05,.36,sm(0,.8,e));f=50}
 else if(st==='launch'&&D){const q=G2.pl[D.tgt];if(first){const o={x:D.tx,y:D.ty},w=clearest(o,[[190,-330],[-190,-330],[260,-200],[-260,-200],[0,-360]].map(([a,b])=>[o.x+sx*a+ux*b,o.y+sy*a+uy*b,.6]),D.tgt);F0.x=w[0];F0.y=w[1]}x=F0.x;y=F0.y;h=.55;tx=q.x;ty=q.y;th=Math.max(.5,(q.z||0)*U*1.15+.3);f=mix(56,44,sm(0,2.4,e))}
 else if(k==='final'){if(first){const q=clearest(P,[.35,-.35,.7,-.7,1.1,-1.1,0].map(v=>[P.x+Math.cos(dir+v)*270,P.y+Math.sin(dir+v)*270,1.1]),0);F0.a=Math.atan2(q[1]-P.y,q[0]-P.x)}const a=F0.a+e*.05;x=P.x+Math.cos(a)*(275-6*e);y=P.y+Math.sin(a)*(275-6*e);h=1.15;tx=P.x;ty=P.y;th=1.30;f=48}
 else if(k==='buzz')face(G2.loser||0,215,40);
 else if(k==='fight')face(G2.brawl?G2.brawl.lead:1,205,40,-.3);
 else{const a=.7+e*.30+(k==='truce'?2:0),r=780-50*e;x=ce.x+Math.cos(a)*r;y=ce.y+Math.sin(a)*r;h=3.1-.45*e;tx=ce.x;ty=ce.y;th=.85;f=46}
 // stay on this side of whatever is in the way
 for(let i=6;i<=20;i++){const s=i/20,X=tx+(x-tx)*s,Y=ty+(y-ty)*s;if(V.block(X,Y,th+(h-th)*s)){x=tx+(x-tx)*(s-.08);y=ty+(y-ty)*(s-.08);break}}
 V.lookFrom(x,y,h,tx,ty,th,f,roll);travel();rattle(.35)};
// From one view to the next the camera travels, it does not jump: travelFrom(ms) remembers where it is now, and travel() (called
// once the new view has been worked out) puts it somewhere between the two. It slips past your shoulder if you stand in the way,
// (ms 0: as long as so far a way deserves), or swings round you (round) when it is you it is going to look at from the front
let GL=null;const travelFrom=(ms,round)=>{const c=V.cam;GL={at:performance.now(),ms,round,p:c.position.clone(),q:c.quaternion.clone(),f:c.fov,ox:0,oz:0,s:0}},gq=new T.Quaternion(),gd3=new T.Vector3(),gm=new T.Matrix4(),UP3=new T.Vector3(0,1,0);
const travel=()=>{if(!GL)return;const c=V.cam;if(!GL.ms)GL.ms=cl(380+c.position.distanceTo(GL.p)*62+c.quaternion.angleTo(GL.q)*240,520,1400);const u=(performance.now()-GL.at)/GL.ms;if(u>=1||u<0){GL=null;return}const k=u*u*(3-2*u),A=GL.p,B=c.position,X=P.x*U,Z=P.y*U;
 if(GL.round){const a0=Math.atan2(A.z-Z,A.x-X),a=a0+wrap(Math.atan2(B.z-Z,B.x-X)-a0)*k,r=mix(Math.hypot(A.x-X,A.z-Z),Math.hypot(B.x-X,B.z-Z),k),h=mix(A.y,B.y,k);B.set(X+Math.cos(a)*r,h,Z+Math.sin(a)*r);
  gm.lookAt(B,gd3.set(X,mix(1.6,1.46,k),Z),UP3);gq.setFromRotationMatrix(gm);const w=sm(0,.45,u),e=sm(.75,1,u);gq.slerp(c.quaternion,e);c.quaternion.copy(GL.q).slerp(gq,w)}
 else{if(!GL.s){GL.s=1;const dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1e-6,q=((X-A.x)*dx+(Z-A.z)*dz)/l2;if(q>.02&&q<1.6){let mx=A.x+dx*q-X,mz=A.z+dz*q-Z,m=Math.hypot(mx,mz);if(m<.12){mx=-dz;mz=dx;m=0}const n=Math.hypot(mx,mz)||1,o=Math.max(0,.95-m)/Math.max(.45,4*Math.min(q,.6)*(1-Math.min(q,.6)));GL.ox=mx/n*o;GL.oz=mz/n*o}}
  const b=4*k*(1-k);B.lerpVectors(A,B,k);B.x+=GL.ox*b;B.z+=GL.oz*b;c.quaternion.copy(gq.copy(GL.q).slerp(c.quaternion,k))}
 c.fov=mix(GL.f,c.fov,k);c.updateProjectionMatrix();c.getWorldDirection(gd3);C.x=B.x*100;C.y=B.z*100;C.h=B.y;C.ry=Math.atan2(gd3.z,gd3.x);C.rp=Math.asin(cl(gd3.y,-1,1))};
// and where the two look opposite ways, so that no way there is a good one: the picture blinks. A blink is dark for a moment, and the cut is in the dark
let blink=null;const BLINK=130,holdStill=()=>{},veil=()=>{if(!blink)return;const e=performance.now()-blink;if(e<0||e>BLINK+280){blink=null;return}const a=e<BLINK?sm(0,BLINK,e):1-sm(BLINK+20,BLINK+280,e);x.fillStyle=`rgba(6,5,8,${a*.96})`;x.fillRect(0,0,W,H)};
{const f0=V.drawTags;V.drawTags=()=>{f0();if(parkOn())veil();else blink=null}}
// a knock sets the camera swinging, and it settles: not a jitter that is somewhere else in every picture
const rattle=m=>{const sh=AQG&&AQG.shake;if(!sh)return;const e=(performance.now()-sh.at)/1000,n=sh.ms/1000;if(e<0||e>n)return;const a=sh.amp*(1-e/n)**2*m,c=V.cam;c.position.x+=Math.sin(e*57)*a*.004;c.position.y+=Math.sin(e*71+1)*a*.005;c.rotation.x+=Math.sin(e*63+.6)*a*.0032;c.rotation.z+=Math.sin(e*49)*a*.0036};
// ---------- the camera while you play ----------
// It stands behind you and a little above, so that the circle opens up in front of you, and keeps looking towards Bibi: round to
// whoever has him, across with him as he flies, at the one about to throw him at you, after him when you have to go and fetch
// him. It moves off gently, and stops gently. Look round yourself (mouse, finger or stick) and it leaves you to it until you let go.
// With Bibi in your hands it comes in over your shoulder, and closer still while the power meter runs
const PC={on:0,fx:0,fy:0,yv:0,pv:0,z:1.22,lift:0,wide:0,over:0,kick:0,was:'',mine:0};
const parkCam=dt=>{const G2=AQG,b=G2.ball,ce=aqC(),now=performance.now();if(!PC.on){Object.assign(PC,{on:1,fx:ce.x,fy:ce.y,yv:0,pv:0,z:C.zoom||1.22,lift:0,wide:0,over:0,kick:0,was:''})}
 const held=b.state==='held',mine=held&&b.by===0,me=b.state==='air'&&b.tgt===0,fetch=b.state==='loose'&&b.fetch===0,e=r=>1-Math.exp(-dt*r),far=Math.hypot(P.x-ce.x,P.y-ce.y)>aqV().spot*.55;
 let x=ce.x,y=ce.y,k=.5,q=null,turn=20,dead=.07,free=1;   // where to look, how much of the way there from the middle of the circle, how briskly
 if(G2.phase==='brawl'&&G2.brawl){const L2=G2.brawl.gang.map(i=>G2.pl[i]).filter(o=>!o.beaten);if(L2.length){x=y=0;let w=0;for(const o of L2){const v=1/(60+Math.hypot(o.x-P.x,o.y-P.y));x+=o.x*v;y+=o.y*v;w+=v}x/=w;y/=w}k=0;turn=30;dead=.12}
 else if(G2.phase==='over')k=0;
 else if(mine){k=0;turn=9;dead=.16;const j=aqPick();if(!b.hail&&j!=null){q=G2.pl[j];const a=wrap(Math.atan2(q.y-P.y,q.x-P.x)-C.yaw);if(Math.abs(a)<.5){k=1;dead=.02}else q=null}free=now-movedAt>250?1:.35}   // it settles on the one you are about to throw to
 else if(me){q={x:b.x0,y:b.y0};k=1;turn=48;dead=.03}
 else if(fetch){q=b;k=1;turn=30;dead=.05}
 else if(held){q=aqPos(b.by);k=far?.62:1}
 else if(b.state==='air'){const u=cl((G2.clk-b.t0)/b.T);q={x:mix(b.x,b.tx,.35+u*.3),y:mix(b.y,b.ty,.35+u*.3)};k=far?.7:1;turn=26}
 else if(b.x!=null){q=b;k=far?.7:1}
 if(q){x=mix(x,q.x,k);y=mix(y,q.y,k)}const s=e(me||fetch?14:7);PC.fx+=(x-PC.fx)*s;PC.fy+=(y-PC.fy)*s;
 const dx=PC.fx-P.x,dy=PC.fy-P.y,d=Math.hypot(dx,dy),own=now-(C.lookedAt||-1e9),w=sm(650,1500,own)*sm(35,130,d)*free*(C.aim>.3?0:1);   // (own: how long ago you turned the view yourself)
 const er=wrap(Math.atan2(dy,dx)-(mine?0:.07)-C.yaw),off=Math.sign(er)*Math.max(0,Math.abs(er)-dead);
 PC.yv+=(off*turn-PC.yv*2*Math.sqrt(turn))*Math.min(.05,dt);PC.yv=cl(PC.yv,-3.6,3.6);if(own<650)PC.yv=0;C.yaw=wrap(C.yaw+PC.yv*w*dt);
 const up=b.state==='air'?cl(ballUp(b)-1.6,0,4)*.03:0,tp=(mine?-.11:-.185)+up;PC.pv+=((tp-C.pitch)*14-PC.pv*7.5)*Math.min(.05,dt);if(own<650)PC.pv=0;C.pitch+=PC.pv*w*dt;
 const pm=mine&&(b.pm||b.meter);if(PC.mine&&b.state==='air'&&b.from===0)PC.kick=b.rocket?11:3+5*(b.pw||.5);if(me&&PC.was!=='me')PC.kick=-3;if(mine&&PC.was==='me')PC.kick=-7;PC.kick*=Math.exp(-dt*5);PC.mine=mine;PC.was=me?'me':'';   // thrown: the picture opens; caught: it closes in for a moment
 PC.z+=((pm?.92:mine?1.10:G2.phase==='brawl'?1.22:1.42)-PC.z)*e(pm?3.2:4);PC.lift+=((mine?.10:.46)-PC.lift)*e(4);PC.wide+=((pm?-11:mine?-4:3)-PC.wide)*e(pm?2.6:4);
 PC.over+=((mine?.14:.48)-PC.over)*e(3.5);   // far enough over the shoulder to see past your own head
 C.over=PC.over;C.zoom=PC.z;C.lift=PC.lift;C.wide=PC.wide+PC.kick;C.still=true};
{const f0=V.follow;V.follow=dt=>{f0(dt);if(PC.on&&parkOn()){travel();rattle(.8)}}}
const parkWants=()=>parkOn()&&AQG.cine&&AQG.cine.st!=='out'&&AQG.phase!=='over'&&!salimCut?parkShot:null;
// ================================================================ talking in the street
// whoever is being talked to: by name, wherever they stand
const WHO={SALIM:()=>{const y=typeof yardSalim!=='undefined'&&yardSalim;if(!y||y.leaving)return null;const t=salimCut.lines[salimCut.i][1],D=t.includes('green shutter')||t.includes('in a bay')?CHOP.door2:t.includes('That shutter')||t.includes('No paper')?CHOP.door:null;return{x:y.x,y:y.y,look:D?{x:D.x+D.w/2,y:D.y+60}:undefined}},
 BUNTY:()=>typeof bt!=='undefined'&&bt?{x:bt.x,y:bt.y,h:bt.mode==='aboard'?.27:0}:null,INSPECTOR:()=>{const o=typeof cops!=='undefined'&&cops&&cops.list[0];return o?{x:o.x,y:o.y}:null},DEVA:()=>typeof DEVA!=='undefined'?DEVA.boss:null,'MACHHI BHAI':()=>typeof DON!=='undefined'?DON:null};
const speaker=()=>{const q=salimCut;if(!q||area!=='dharavi')return null;const L2=q.lines;let n=null;for(let i=q.i;i>=0&&!n;i--)if(L2[i][0]!=='YOU')n=L2[i][0];for(let i=q.i;i<L2.length&&!n;i++)if(L2[i][0]!=='YOU')n=L2[i][0];const w=WHO[n]&&WHO[n]();return w&&Math.hypot(w.x-P.x,w.y-P.y)<1500?w:null};
// ================================================================ who has the camera
let mine=null,held3=false;
V.direct=()=>{const s=golfWants()||parkWants();V.rate=parkOn()?rate():1;if(!parkOn()&&PC.on){PC.on=0;GL=blink=null;C.zoom=C.lift=C.wide=C.over=undefined;C.still=false}
 if(s){if(C.shot!==s){C.shot=s;G0.cut=true}mine=s;held3=false}else if(mine){if(C.shot===mine||C.shot===holdStill)C.shot=null;if(!parkOn())held3=false;if(mine===golfShot&&GF&&GF.ball){const h=GF.ball.holed&&gCourse().holes[Math.min(2,GF.hole+1)],to=h?{x:h.tee[0],y:h.tee[1]}:GF.ball;C.yaw=Math.atan2(to.y-P.y,to.x-P.x);C.pitch=-.14}else if(mine===parkShot&&parkOn()){const ce=aqC(),b=AQG.ball,o=b&&b.x!=null?b:ce,now=performance.now(),px=(o.x+ce.x)/2,py=(o.y+ce.y)/2,near=Math.hypot(px-P.x,py-P.y)<60,fx=near?ce.x:px,fy=near?ce.y:py,ya=Math.atan2(fy-P.y,fx-P.x),c=V.cam;
  c.getWorldDirection(gd3);const far=Math.abs(wrap(Math.atan2(gd3.z,gd3.x)-ya))>1.05;
  if(far&&!blink)blink=now;if(far&&now-blink<BLINK){C.shot=holdStill;held3=true}   // still looking at the last of the film while it goes dark
  else{held3=false;PC.on=0;parkCam(0);PC.fx=fx;PC.fy=fy;PC.z=1.42;PC.lift=.46;PC.wide=3;PC.over=.48;C.yaw=ya;C.pitch=-.185;if(far)GL=null;else travelFrom(0);C.shot=null}}
  if(!held3){mine=null;V.snap()}}   // out of a film the camera comes back to you, it does not cut
 if(parkOn()&&!s&&!held3&&!paused)parkCam(Math.min(.05,V.dt/Math.max(.05,V.rate||1)));
 V.talkTo('street',speaker);
 // you look where you throw, and when the ball is coming your way you turn to it
 if(parkOn()&&AQG.ball.state==='air'&&AQG.ball.from===0&&AQG.clk-AQG.ball.t0<500)dir=Math.atan2(AQG.ball.ty-P.y,AQG.ball.tx-P.x);
 if(parkOn()&&AQG.phase==='play'&&AQG.ball.state==='air'&&AQG.ball.tgt===0&&performance.now()-movedAt>150)dir=Math.atan2(AQG.ball.y0-P.y,AQG.ball.x0-P.x)};
})();
