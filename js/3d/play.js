// The 3D view, part 15: playing in it. The camera behind you, looking and aiming with the mouse, a pad or a finger, and
// the street scene itself: the same world, the same rules, one frame at a time.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
V.wrap=wrap;V.cl=cl;V.mix=mix;
// ---------- 3D whenever it can be drawn (there is no switch: only without a graphics card does the flat view step in) ----------
const gfx=()=>save.gfx||(save.gfx={});V.gfx=gfx;
{const g=gfx();if(!g.def){delete g.q;g.def=1}}   // AUTO is the level to start with: one picked before that was so is put back to AUTO, once. What you pick from now on stays
if(save.gfx)delete save.gfx.flat;   // there used to be a switch: nobody stays behind in the flat view because of it
const KINDS3={dharavi:1};V.kinds=KINDS3;   // the places that have a 3D scene (js/3d/rooms.js adds the insides)
V.can=()=>V.ok&&!V.lost&&(derailCut||voyage||ngCut?!!V.film&&!V.noFilm:!!KINDS3[area]&&(typeof KINDS3[area]!=='function'||KINDS3[area]()));
let shown=null;V.show=on=>{if(shown===on)return;shown=on;const g=document.getElementById('gl');if(g)g.style.visibility=on?'visible':'hidden'};
V.pre=()=>{V.played=1;if(V.ok&&!V.ready)V.finish();V.on=V.can();V.show(V.on)};   // called at the start of every game frame
// ---------- the camera ----------
const C=V.view={yaw:-Math.PI/2,pitch:-.13,d:3,side:.42,fov:60,aim:0,lookedAt:-1e9,x:0,y:0,h:1.5,px:0,py:0,ph:1.5,fade:1,jump:true,shot:null};
V.snap=()=>{C.jump=true};
V.look=(dx,dy)=>{C.yaw=wrap(C.yaw+dx);C.pitch=cl(C.pitch-dy,-1.25,.95);C.lookedAt=performance.now()};
// what stops the camera: walls as high as they really are
// the crew's boat has a cabin with a red roof: the camera stays out of it (and a bullet does not go through)
V.inCabin=(b,x,y,h)=>{const dx=x-b.x,dy=y-b.y;if(Math.abs(dx)>300||Math.abs(dy)>300||h>(V.seaH||0)+2.6)return false;const c=Math.cos(b.ang),s=Math.sin(b.ang);return Math.abs(dx*c+dy*s)<b.l*.2&&Math.abs(dy*c-dx*s)<b.l*.107};
V.blockStreet=(x,y,h)=>V.cellAt(x,y)!==0&&h<V.heightAt(x,y)+.10||V.inCabin(CREW_BOAT,x,y,h);
V.block=V.blockStreet;V.roof=null;V.floorAt=null;V.walls=null;   // walls: the large surfaces of a room (js/3d/walls3.js). roof: how high the ceiling is, inside a room. floorAt(x,y): how high the floor is, where it is not flat
let near=[];const tall=c=>c.k==='bus'?3.15:c.k==='truck'?2.75:c.k==='bike'?0:1.5;
const nearCars=()=>{near.length=0;for(const c of area==='dharavi'?[...PARKED.filter(here),...carsBy(P.x,P.y)]:PARKED.filter(here)){if(c===driving||c.k==='bike')continue;const p=c._q||vPos(c);if(Math.abs(p.x-P.x)<1300&&Math.abs(p.y-P.y)<1300)near.push({x:p.x,y:p.y,c:Math.cos(p.ang),s:Math.sin(p.ang),l:c.l/2+6,w:c.w/2+6,h:tall(c)})}};
V.blockCar=(x,y,h)=>{for(const o of near){const dx=x-o.x,dy=y-o.y;if(h<o.h&&Math.abs(dx*o.c+dy*o.s)<o.l&&Math.abs(dy*o.c-dx*o.s)<o.w)return true}return false};
// ---------- the camera stays on your side of every wall ----------
// Something solid counts as a wall unless it is only a post (a pole, a trunk, a pillar: no more than 40 cm across). Those the
// camera may look past. Everything else it keeps CLR metres away from, so that no corner of the picture gets into it.
const CLR=.28,SLIM=.17,posts=new Map();let postsOf='';V.newPosts=()=>posts.clear();
let drawnToo=true;const hard=(x,y,h)=>V.block(x,y,h)||drawnToo&&!!V.walls&&V.wallIn(V.walls,x,y,h);
const post=(x,y,h)=>{const of=area+(V.indoor&&V.roomNow?V.roomNow().key:'');if(of!==postsOf||posts.size>30000){posts.clear();postsOf=of}
 const cx=Math.floor(x/10),cy=Math.floor(y/10),lv=Math.max(0,Math.min(3,Math.floor(h/.5))),k=(cx+4000)*4e5+(cy+8000)*4+lv,was=posts.get(k);if(was!==undefined)return was;
 const z=Math.min(h,1.5),seen=new Set([cx*1e5+cy]),todo=[[cx,cy]];let a=cx,b=cx,c=cy,d=cy,is=true;
 while(todo.length){const [i,j]=todo.pop();a=Math.min(a,i);b=Math.max(b,i);c=Math.min(c,j);d=Math.max(d,j);if(b-a>3||d-c>3){is=false;break}
  for(const [e,f] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=(i+e)*1e5+j+f;if(!seen.has(q)&&hard((i+e)*10+5,(j+f)*10+5,z)){seen.add(q);todo.push([i+e,j+f])}}}
 posts.set(k,is);return is};
const wallAt=(x,y,h)=>hard(x,y,h)&&!post(x,y,h),RING=[0,1,2,3,4,5,6,7].map(i=>[Math.cos(i*Math.PI/4)*100,Math.sin(i*Math.PI/4)*100]);
// is there room for something r metres round here?
const room=(x,y,h,r)=>{if(V.roof&&h>V.roof-Math.min(.24,r))return false;if(h<(V.floorAt?V.floorAt(x,y):0)+.08+Math.min(.16,r))return false;const up=V.walls?1:0;for(let k=up;k>=-1;k-=up+1){const z=h+k*Math.min(.13,r);if(wallAt(x,y,z))return false;for(const [a,b] of RING)if(wallAt(x+a*r,y+b*r,z))return false}return !V.walls||!wallAt(x,y,h)};
const clearOf=(x,y,h)=>{for(const r of [CLR,.24,.20,.16,.13,.10,.07,.04])if(room(x,y,h,r))return r;return 0};
// how far you can go from a point along a direction before a wall, the ceiling or the ground is that close (metres)
const march=(x,y,h,dx,dy,dh,far,r=CLR)=>{r=Math.min(r,clearOf(x,y,h));if(r<=0)return 0;const ok=t=>room(x+dx*t*100,y+dy*t*100,h+dh*t,r);let t=0;
 while(t<far){const n=Math.min(far,t+.10);if(!ok(n)){let a=t,b=n;for(let i=0;i<4;i++){const m=(a+b)/2;if(ok(m))a=m;else b=m}return a}t=n}return far};
V.march=march;V.clearOf=clearOf;V.wallAt=wallAt;
// the same for vehicles that are taller than you
const past=(x,y,h,dx,dy,dh,far)=>{if(!near.length)return far;for(let t=0;t<far;t+=.08)if(V.blockCar(x+dx*t*100,y+dy*t*100,h+dh*t))return Math.max(0,t-.25);return far};
const camTo=(x,h,y,yaw,pitch,roll=0)=>{const c=V.cam;c.position.set(x*U,h,y*U);c.rotation.set(0,0,0);c.rotation.order='YXZ';c.rotation.y=-yaw-Math.PI/2;c.rotation.x=pitch;c.rotation.z=roll;C.x=x;C.y=y;C.h=h;C.ry=yaw;C.rp=pitch;lens()};
V.camTo=camTo;
// close to a wall the front of the picture is drawn from nearer by, so that its corners cannot reach the wall
const lens=()=>{const c=V.cam,t=Math.tan(c.fov*Math.PI/360),r=clearOf(C.x,C.y,C.h),n=r<=0?.12:cl((r-.09)/Math.sqrt(1+t*t*(1+c.aspect*c.aspect)),.03,.12);if(Math.abs(c.near-n)>.003){c.near=n;c.updateProjectionMatrix()}};
V.setFov=f=>{const a=V.cam.aspect||16/9;if(a<1.3)f=Math.min(100,2*Math.atan(Math.tan(f*Math.PI/360)*1.3/a)*180/Math.PI);if(Math.abs(V.cam.fov-f)>.02){V.cam.fov=f;V.cam.updateProjectionMatrix()}};
// look from one point at another (game pixels and metres)
V.lookFrom=(x,y,h,tx,ty,th,fov=50,roll=0)=>{const dx=(tx-x)*U,dy=(ty-y)*U,d=Math.hypot(dx,dy)||.001;V.setFov(fov);camTo(x,h,y,Math.atan2(dy,dx),Math.atan2(th-h,d),roll);V.focus.set(tx*U,0,ty*U);V.u.uCut.value.w=0};
// how wide the see-through hole round the line from the camera to you may be without reaching a wall (at most `most` metres).
// The hole is a cone: at the camera it is about a third as wide as next to you (js/3d/core.js, uCut)
const beside=(px,py,ph,most)=>{const dx=px-C.x,dy=py-C.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,n=Math.max(3,Math.ceil(l/22));let to=most;
 for(let i=0;i<=n;i++){const f=i/n,k=.35+.65*f,x=C.x+dx*f,y=C.y+dy*f,h=mix(C.h,ph,f)-Math.min(.35,to*k);for(const s of [-1,1])for(let t=0;t<to*k+.12;t+=.04)if(wallAt(x+nx*s*t*100,y+ny*s*t*100,h)){to=Math.max(0,t-.12)/k;break}if(to<.1)return 0}return to};
const bigV=k=>k==='bus'?2.5:k==='truck'?2.1:k==='bike'?1.18:1.25,topV=k=>k==='bus'?3.15:k==='truck'?2.75:k==='bike'||k==='auto'?1.75:1.5;
V.follow=dt=>{const now=performance.now(),D=driving,k=r=>C.jump?1:1-Math.exp(-dt*r),F=V.floorAt?V.floorAt(P.x,P.y):0;let dist,side,ph,fov,px=P.x,py=P.y;
 const aim=C.aim+=((V.aiming()&&!D?1:0)-C.aim)*k(14);
 if(D){const len=(D.l||390)*U,v=D.v0||0,q=Math.min(1,Math.abs(v)/900);ph=bigV(D.k);dist=(D.k==='bike'?2.9:1.9+len*1.06)*(1+q*.10)*(C.zoom||1);side=0;fov=60+q*13;px=D.x;py=D.y;
  if(now-C.lookedAt>(V.lockd()?1100:700)&&Math.abs(v)>30){const to=D.ang+(D.steer||0)*.10*Math.sign(v||1);C.yaw=wrap(C.yaw+wrap(to-C.yaw)*k(1.4+3.2*Math.min(1,Math.abs(v)/350)));C.pitch+=((D.k==='bus'||D.k==='truck'?-.17:-.135)-C.pitch)*k(2)}}
 else{ph=F+mix(1.50+(C.lift||0),1.56,aim);dist=mix(3.05*(C.zoom||1),1.42,aim);side=mix(.40+(C.over||0),.50,aim);fov=mix(60+(C.wide||0),44,aim)+(V.running?3.5:0);
  // nobody is steering the view: drift round behind the way you are walking
  if(now-C.lookedAt>1600&&now-movedAt<120&&!V.facing()&&!C.still){const d=wrap(dir-C.yaw);if(Math.abs(d)<2.2)C.yaw=wrap(C.yaw+d*k(V.lockd()?.5:1.5))}}
 if(C.jump){C.px=px;C.py=py;C.ph=ph;C.d=dist;C.side=side;C.fov=fov}C.px=px;C.py=py;C.ph+=(ph-C.ph)*k(9);C.side+=(side-C.side)*k(10);nearCars();drawnToo=true;if(V.walls&&!room(px,py,C.ph,.04))drawnToo=false;   // (you are right up against something: only the room's own walls count then)
 const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch),
 // how far back the camera can go from s metres to your right, looking a little to the side of where it does (o)
 back=(s,o=0)=>{const a=C.yaw+o,x=px-sy*s*100,y=py+cy*s*100,c=Math.cos(a)*cp,e=Math.sin(a)*cp;return Math.min(march(x,y,C.ph,-c,-e,-sp,dist,SLIM),o?9:past(x,y,C.ph,-c,-e,-sp,dist))};
 // over your right shoulder, if there is room for it. Beside a wall it moves in behind you, or over to the other shoulder
 const R=Math.min(march(px,py,C.ph,-sy,cy,0,.9,.04),past(px,py,C.ph,-sy,cy,0,.9)),Lf=Math.min(march(px,py,C.ph,sy,-cy,0,.9,.04),past(px,py,C.ph,sy,-cy,0,.9)),lo=Math.min(0,-(Lf-CLR)),hi=Math.max(0,R-CLR),
  fit=s=>Lf+R<2*CLR?(R-Lf)/2:cl(s,Lf<CLR?CLR-Lf:lo,R<CLR?R-CLR:hi);let to=fit(C.side);
 if(!D){let best=back(to);if(best<Math.min(dist,1.7)){const s0=to;for(const s of [s0*.5,0,-C.side*.6,-C.side]){const f=fit(s),b=back(f)-Math.abs(f-s0)*.35;if(b>best+.06){best=b;to=f}}}}
 C.sx=C.jump||C.sx==null?to:C.sx+(to-C.sx)*k(9);C.sx=cl(C.sx,-Math.max(0,Lf-.05),Math.max(0,R-.05));const sx=C.sx,ax=px-sy*sx*100,ay=py+cy*sx*100;
 // it eases in before a corner gets in the way, and out again slowly. It is never further back than there is room
 const free=back(sx);let want=Math.min(dist,free);for(const [o,w] of [[.17,.65],[-.17,.65],[.36,.35],[-.36,.35]])want=Math.min(want,mix(dist,back(sx,o),w));
 // not right inside a post either
 for(let i=0;i<9&&want>.5;i++){const a=ax-cy*cp*want*100,b=ay-sy*cp*want*100,z=C.ph-sp*want;if(!hard(a,b,z)&&!RING.some(([e,f])=>hard(a+e*.2,b+f*.2,z)))break;want-=.09}
 C.d=Math.max(0,Math.min(free,C.d+(want-C.d)*(want<C.d?k(14):k(4.5))));
 const tight=D?0:cl((1.5-C.d)/1.3)*(1-aim);C.fov+=(fov+tight*11-C.fov)*k(D?3:9);
 let h=C.ph-sp*C.d;
 // no room behind the vehicle: up over its roof
 if(D){const a=C.yaw-D.ang,e=Math.min(((D.l||390)*U/2+.45)/Math.max(.01,Math.abs(Math.cos(a))),((D.w||165)*U/2+.45)/Math.max(.01,Math.abs(Math.sin(a))));h=Math.max(h,mix(h,topV(D.k)+.46,sm(e+.7,e,C.d*cp)));if(V.roof)h=Math.min(h,V.roof-.24)}
 let j=0,jh=0;if(shake>.5&&!paused){j=(Math.random()-.5)*shake*.0016;jh=(Math.random()-.5)*shake*.0016;shake*=Math.pow(.9,dt*60)}else if(!paused)shake=0;
 const J=V.jolt||0;V.setFov(C.fov);camTo(ax-cy*cp*C.d*100,h+J*(Math.sin(now*.031)*.5+Math.sin(now*.0173+1)),ay-sy*cp*C.d*100,C.yaw+j,C.pitch+jh,j*.6+J*.25*Math.sin(now*.0047));
 // right up against you, you are left out of the picture
 {const q=Math.hypot(C.d,sx);C.roomy=q>.76?(C.roomy||0)+dt:0;C.body=D||C.jump&&q>.62||C.roomy>.16?1:q<.62?0:C.body??1;C.fade=C.jump||C.fade==null?C.body:C.fade+(C.body-C.fade)*k(16);if(Math.abs(C.fade-C.body)<.04)C.fade=C.body}
 // people, leaves, cloth and posts between the camera and you are seen through. A wall beside that line never is
 {const to=D?0:beside(px,py,F+1.15,.62);C.hole=C.jump||C.hole==null?to:Math.min(to,C.hole+(to-C.hole)*k(9))}C.jump=false;
 V.focus.set(px*U,F,py*U);V.u.uCut.value.set(px*U,F+(D?1.1:1.15),py*U,C.hole>.09?C.hole:0)};
// ---------- aiming: what is under the middle of the picture ----------
const v0=new T.Vector3();let crowdNow=null;
V.aimRay=(far=90)=>V.wide(()=>aim1(far),9000);const aim1=far=>{const c=V.cam.position;V.cam.getWorldDirection(v0);const ox=c.x*100,oy=c.z*100,oh=c.y,dx=v0.x,dy=v0.z,dh=v0.y,near=Math.max(.3,((P.x-ox)*dx+(P.y-oy)*dy)*U+.35);
 const who=crowd().filter(([p])=>p.mode!=='down'&&!p.ally),cars=carsNear(P.x+dx*2500,P.y+dy*2500,4200);let hit=null,t=near,pe=null,ce=null;
 for(;t<far;t+=t<12?.12:t<40?.25:.5){const x=ox+dx*t*100,y=oy+dy*t*100,H1=oh+dh*t,h=V.floorAt?H1-V.floorAt(x,y):H1;if(h<=0){hit='ground';break}
  if(h<1.95){const r=24+Math.min(14,t*.4);const q=who.find(([p,q])=>Math.hypot(q.x-x,q.y-y)<r&&h<(p.kid?1.4:1.9));if(q){pe=q;hit='person';break}const v=cars.find(o=>h<(o.c.k==='bus'?3:o.c.k==='truck'?2.6:1.6)&&inBox(x,y,o));if(v){ce=v;hit='car';break}}
  if(V.block(x,y,H1)){hit='wall';break}}
 const x=pe?pe[1].x:ox+dx*t*100,y=pe?pe[1].y:oy+dy*t*100,h=V.floorAt?oh+dh*t-V.floorAt(P.x,P.y):Math.max(0,oh+dh*t),d=Math.hypot(x-P.x,y-P.y)*U;const a=d<.7?C.yaw:Math.atan2(y-P.y,x-P.x);
 return V.aimed={ang:a,d,x,y,h,hit,person:pe,car:ce,pitch:Math.atan2(h-1.42,Math.max(d,.8)),at:performance.now()}};
let fireAt=-1e9,rmb=false,padAimOn=false;
V.aiming=()=>(rmb||padAimOn)&&!driving&&!paused;
// how high a shot is, d pixels out from you; and what it passes over
V.shotH=d=>{const h=1.42+Math.tan(V.aimed?cl(V.aimed.pitch,-1.2,1.2):0)*d*U;return V.floorAt?h+V.floorAt(P.x,P.y)-V.floorAt(P.x+Math.cos(dir)*d,P.y+Math.sin(dir)*d):h};V.overIt=(a,b,d)=>!V.indoor&&V.shotH(d)>V.heightAt(a,b)+.05;V.overCar=(d,c)=>V.shotH(d)>(c.k==='bus'?3.1:c.k==='truck'?2.75:c.k==='bike'?1.3:1.55);
V.facing=()=>V.aiming()||performance.now()-fireAt<850||triggerHeld&&!!(GUNS[equipped()]);   // turned the way you look, not the way you walk
V.hasGun=()=>!!GUNS[equipped()]||!!(typeof BOMBS!=='undefined'&&BOMBS[equipped()]);
V.faceTick=()=>{if(V.facing()&&!driving&&!paused&&!C.shot){if(V.hasGun())dir=V.aimRay().ang;else if(performance.now()-fireAt>400)dir=C.yaw}};
// before any attack: face the right way. Fists and sticks go for whoever is closest in front of you
V.face=()=>{const now=performance.now(),a=V.aimRay();fireAt=now;if(!V.hasGun()){let best=null,bd=170;for(const [p,q] of V.wide(crowd,1600)){if(p.mode==='down'||p.ally)continue;const d=Math.hypot(q.x-P.x,q.y-P.y),o=Math.abs(wrap(Math.atan2(q.y-P.y,q.x-P.x)-C.yaw)),k=d*(p.mode==='fight'&&!p.foe?.55:1)*(1+o*.35);if(k<bd&&(o<1.5||p.mode==='fight')){bd=k;best=q}}dir=best?Math.atan2(best.y-P.y,best.x-P.x):C.yaw;return}
 dir=a.ang;aimDist=a.d*100};
V.strike=()=>{if(area==='house'||paused||call.phase==='talk'||inChapter()||doorFade||auto)return;triggerHeld=true;attack();aimDist=null};
{const a0=attack;attack=function(){if(!V.on||driving||paused)return a0();V.face();return V.wide(a0,9000)}}
// ---------- walking the way you look ----------
V.running=false;
V.steer=(dx,dy)=>{const on=(...k)=>k.some(v=>held.has(v))?1:0,ar=on('arrowright')-on('arrowleft');if(ar){V.look(ar*2.3*V.dt,0);dx=on('d')-on('a')}const c=Math.cos(C.yaw),s=Math.sin(C.yaw);return[-dy*c-dx*s,-dy*s+dx*c]};
// ---------- the mouse, a pad's right stick, a finger ----------
const el=c;let mine=false,denied=0,want0=false,touch=null,thumb=null,lastE=null,usedTouch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,dragged=false;
addEventListener('pointerdown',e=>{usedTouch=e.pointerType!=='mouse'},true);   // (the tap that starts the game counts too)
V.lockd=()=>document.pointerLockElement===el;
const sens=()=>.0021*(gfx().sens||1);
V.wantLock=()=>screen==='game'&&V.on&&!paused&&!cheatsOpen&&!inChapter()&&document.hasFocus();
const grab=()=>{if(V.lockd()||!el.requestPointerLock||denied>3)return;try{const p=el.requestPointerLock();if(p&&p.catch)p.catch(()=>{denied++})}catch(e){denied++}};V.grab=grab;
document.addEventListener('pointerlockchange',()=>{if(V.lockd()){denied=0;mine=false;want0=true;return}rmb=false;triggerHeld=false;if(!mine&&screen==='game'&&V.on&&!paused&&!doorFade)pauseGame();mine=false});
document.addEventListener('pointerlockerror',()=>denied++);
V.lockTick=()=>{const w=V.wantLock();if(V.lockd()&&!w){mine=true;document.exitPointerLock()}else if(!V.lockd()&&w&&want0&&!usedTouch&&!denied&&performance.now()-(V.lockTry||0)>400){V.lockTry=performance.now();grab()}};
addEventListener('mousemove',e=>{if(!V.on||paused)return;if(V.lockd()){const k=sens()*mix(1,.55,C.aim);V.look(cl(e.movementX,-300,300)*k,cl(e.movementY,-300,300)*k*(gfx().inv?-1:1))}});
addEventListener('contextmenu',e=>{if(V.on)e.preventDefault()});
addEventListener('mouseup',e=>{if(e.button===2)rmb=false;if(e.button===0&&V.lockd())triggerHeld=false});
addEventListener('mousedown',e=>{if(V.on&&V.lockd()&&!paused&&e.button===2){rmb=true;C.lookedAt=performance.now()}});
addEventListener('blur',()=>{rmb=false;triggerHeld=false});
// true: taken care of. Otherwise the click goes on to the buttons, prompts and menus as before
V.pointerDown=(e,px,py)=>{lastE=e;if(usedTouch)return V.touchDown(e,px,py);
 if(V.lockd()){if(e.button===0){if(salimCut)salimNext();else if(call.phase==='talk')advance();else V.strike()}return true}
 if(e.button===2){if(denied>3)rmb=true;return true}
 if(px>W-GAP-46&&py<GAP+46||cheatHit(px,py)||eHit(px,py)||joyHit(px,py)||touchOn('map')&&onMinimap(px,py)||cheatsOpen)return false;
 if(denied>3){touch={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,at:performance.now(),px,py,mouse:1};return true}
 want0=true;grab();return true};
// fingers: drag to look, tap to hit what you tap, hold still to keep firing; round buttons when the joystick is on
const BT={fire:{x:1168,y:412,r:60},aim:{x:1052,y:462,r:38}};   // over the map in the corner
const btns=()=>!joyOn()||salimCut||driving||paused||inChapter()||call.phase==='talk'||GF||BBG?{}:AQG?(AQG.phase==='brawl'?{fire:{x:1080,y:478,r:50}}:{}):BT;   // none while you drive (js/touch.js has the brake) or play golf
V.touchDown=(e,px,py)=>{if(!cheatHit(px,py)){const B=btns();for(const k in B){const b=B[k];if(Math.hypot(px-b.x,py-b.y)<b.r+8){thumb={id:e.pointerId,b:k,x:e.clientX,y:e.clientY};if(k==='fire')V.strike();if(k==='aim')rmb=!rmb;return true}}}return false};
{const a0=attackAt;attackAt=function(px,py){if(!V.on)return a0(px,py);if(typeof GF!=='undefined'&&GF||bbPlaying()||typeof AQG!=='undefined'&&AQG&&AQG.phase==='play')return a0(px,py);if(lastE&&lastE.pointerType==='mouse'){V.strike();return}touch={id:lastE?lastE.pointerId:0,x:lastE?lastE.clientX:0,y:lastE?lastE.clientY:0,x0:lastE?lastE.clientX:0,y0:lastE?lastE.clientY:0,at:performance.now(),px,py}}}
c.addEventListener('pointermove',e=>{if(!V.on)return;const k=.0052*(gfx().sens||1);
 if(thumb&&thumb.id===e.pointerId){if(!paused)V.look((e.clientX-thumb.x)*k*(rmb?.6:1),(e.clientY-thumb.y)*k*.8*(gfx().inv?-1:1));thumb.x=e.clientX;thumb.y=e.clientY;return}   // the thumb on HIT can steer the view as well
 if(!touch||touch.id!==e.pointerId)return;if(paused)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch.x=e.clientX;touch.y=e.clientY;if(Math.hypot(e.clientX-touch.x0,e.clientY-touch.y0)>9){touch.moved=1;dragged=true}if(touch.moved)V.look(dx*k*(rmb?.6:1),dy*k*.8*(gfx().inv?-1:1))});
const up=e=>{if(thumb&&thumb.id===e.pointerId){thumb=null;triggerHeld=false;return}if(!touch||touch.id!==e.pointerId)return;const t=touch;touch=null;if(!thumb)triggerHeld=false;if(!V.on||paused)return;if(!t.moved&&performance.now()-t.at<320){V.pointAt(t.px,t.py);V.strike();setTimeout(()=>triggerHeld=false,60)}};
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,up);
V.touchTick=()=>{if(touch&&!joyOn()&&!touch.moved&&!touch.held&&performance.now()-touch.at>340&&!paused){touch.held=1;V.pointAt(touch.px,touch.py);V.strike()}};
// swing the view so that a point on the screen comes to its middle
V.pointAt=(px,py)=>{const f=Math.tan(V.cam.fov*Math.PI/360),k=c.height/S/2;C.yaw=wrap(C.yaw+Math.atan((px-640)/k*f));C.pitch=cl(C.pitch-Math.atan((py-360)/k*f),-1.25,.95);V.cam.rotation.y=-C.yaw-Math.PI/2;V.cam.rotation.x=C.pitch;V.cam.updateMatrixWorld()};
V.pad=(rx,ry,l2)=>{const m=Math.hypot(rx,ry);padAimOn=l2>.4;if(m>.14){const k=(m-.14)/.86/m*V.dt*(gfx().sens||1),q=mix(1,.5,C.aim);V.look(rx*k*3.1*q*(.6+.8*m),ry*k*2.1*q*(gfx().inv?-1:1))}};
V.buttons=()=>{const B=btns();for(const k in B){const b=B[k],on=k==='aim'?rmb:thumb&&thumb.b===k;x.save();x.globalAlpha=on?.6:.32;disc(b.x,b.y,b.r,'rgba(0,0,0,.6)');x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.strokeStyle=on?'#ffe14d':'#e8dcc0';x.lineWidth=3;x.stroke();x.globalAlpha=.85;label(k==='fire'?'HIT':'AIM',b.x,b.y+7,k==='fire'?22:16,on?'#ffe14d':'#fff4d6');x.restore()}};
// ---------- the crosshair ----------
V.cross=()=>{if(driving||paused||salimCut||inChapter()||call.phase==='talk'||C.shot)return;const g=GUNS[equipped()],b=typeof BOMBS!=='undefined'&&BOMBS[equipped()],a=g||b?.55+.45*C.aim:.22,A=V.aimed,foe=A&&A.person&&performance.now()-A.at<120&&(!g||A.d*100<gunReach(g))||g&&V.onHeli(gunReach(g)+1200);x.save();x.translate(640,360);x.globalAlpha=foe?1:a;x.strokeStyle=foe?'#ff5a3c':'#fff4d6';x.fillStyle=x.strokeStyle;x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=3;x.lineWidth=2;
 if(g){const r=(g.pellets>1?15:6+g.spread*70)*(1-.35*C.aim)+Math.max(0,1-(performance.now()-shotAt)/160)*9;for(let i=0;i<4;i++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(r,0);x.lineTo(r+7,0);x.stroke()}x.beginPath();x.arc(0,0,1.3,0,7);x.fill()}
 else if(b){x.beginPath();x.arc(0,0,11,0,7);x.stroke();x.beginPath();x.arc(0,0,1.6,0,7);x.fill()}
 else{x.beginPath();x.arc(0,0,2.2,0,7);x.fill()}x.restore()};
// ---------- things further off than the flat view could ever see count as near while the world ticks and draws ----------
const WIDE=15000;V.wide=(fn,z=WIDE)=>{const a=W,b=H,p=camX,q=camY;W=H=z;camX=P.x-z/2;camY=P.y-z/2;try{return fn()}finally{W=a;H=b;camX=p;camY=q}};
// can the camera see this spot? Close by always counts as seen, and so does anything in the picture with nothing in front of it
V.inView=(x,y,h=1.2)=>{if(V.indoor)return true;const c=V.cam.position,dx=x*U-c.x,dy=y*U-c.z,d=Math.hypot(dx,dy);if(d<13)return true;if(d>240||Math.abs(wrap(Math.atan2(dy,dx)-(C.ry??C.yaw)))>1.05)return false;const n=Math.ceil(d/.45),dh=(h-c.y)/n;for(let i=2;i<n-2;i++){const a=(c.x+dx*i/n)*100,b=(c.z+dy*i/n)*100;if(c.y+dh*i<V.heightAt(a,b)&&V.cellAt(a,b))return false}return true};
// in the 3D view the whole window is the picture, so full-screen washes cover all of it
V.wash=col=>{x.fillStyle=col;x.fillRect(-ox/S-1,-oy/S-1,c.width/S+2,c.height/S+2)};
V.clear=()=>{x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,c.width,c.height);x.setTransform(S,0,0,S,ox,oy);x.save()};
// where something in the world is on the screen, in either view
V.onScreen=(wx,wy,h=1.9)=>{if(!V.on)return{x:wx-camX,y:wy-camY};const p=V.project(wx,wy,h);if(p.behind)return{x:-999,y:-999,behind:1};return p};
// ---------- one frame ----------
let lastAt=0,drawn=0,sat=null,pv={x:0,y:0,a:null};V.clock=0;
V.frameIn=()=>{const now=performance.now();opened();V.dt=paused?0:Math.min(.05,(now-(lastAt||now))/1000)*(V.rate??1);V.real=Math.min(.1,(now-(lastAt||now))/1000);autoQ(now,now-(lastAt||now));lastAt=now;V.time+=V.dt};
// ---------- how much is drawn: your choice, or (AUTO) as much as this computer can keep up with ----------
// Only the amount of detail changes, never how sharp the picture is.
const LV=['lowest','low','medium','high','ultra'],aq={n:0,ms:0,slow:0,good:0,top:3,upAt:-1e9,was:0,from:0,off:false};
const setLv=i=>{V.setQuality(LV[i]);gfx().lv=LV[i];if(noted)note();aq.slow=aq.good=0;aq.from=performance.now()+1500;V.dirty=true};
// what to start with: by the graphics chip, the memory and the processor. A cheap laptop starts light and works its way up, rather than starting heavy and falling over
const guess=()=>{const g=V.gpu||'',n=navigator,m=n.deviceMemory||8,k=n.hardwareConcurrency||4,cros=/CrOS/.test(n.userAgent||'');
 if(V.small||m<=4||/uhd graphics 60\d|hd graphics( [2-5]\d\d\d?)?\b(?! 6[23]\d)|\((jsl|glk|apl|ehl|bsw|byt)|mali-(t|g3|g5[127]|g72|4)|adreno[^\d]*[1-5]\d\d|adreno[^\d]*61\d|powervr|videocore|tegra/i.test(g.replace(/uhd graphics 6[23]\d/i,''))||cros&&k<=4)return'low';
 if(cros||k<=4||/intel|mali|adreno|radeon(\(tm\))? (graphics|r[2-7]\b|vega)/i.test(g)&&!/arc/i.test(g)||typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)return'medium';return'high'};
V.start=()=>{const g=gfx(),w=guess(),k=g.q||g.lv||(w==='high'&&g.auto)||w;delete g.auto;aq.top=w==='low'?2:3;V.setQuality(k)};
function autoQ(now,ms){if(aq.off||gfx().q||V.soft&&!V.tryAuto||paused||hold||doorFade||document.hidden||!document.hasFocus()||ms>1500){aq.n=aq.ms=0;aq.from=Math.max(aq.from,now+2500);return}
 if(now<aq.from)return;aq.n++;aq.ms+=Math.min(ms,500);if(aq.ms<2000)return;const a=aq.ms/aq.n,i=LV.indexOf(V.qk);aq.n=aq.ms=0;
 if(aq.was){const w=aq.was;aq.was=0;if(a>w*.94&&a<36){setLv(Math.min(3,i+1));aq.off=true;return}}   // drawing less did not help and it is not really slow: the screen itself only shows thirty pictures a second, so put it back
 if(a>25){aq.good=0;if((++aq.slow>=2||a>45)&&i>0){if(now-aq.upAt<30000)aq.top=i-1;aq.was=a;setLv(i-(a>70&&i>1?2:1))}}else{aq.slow=0;if(a<17.6&&++aq.good>=15&&i<aq.top){aq.upAt=now;setLv(i+1)}}}
// ---------- after a crash ----------
// While the game is open in 3D it leaves a note in the browser, and takes it away when it is closed or put aside. A note still there
// at the next start means the browser gave up in the middle: then the game comes back one step lighter and keeps less in memory.
const OPEN='grandTheftIndia.open',note=()=>{try{localStorage.setItem(OPEN,V.qk)}catch(e){}},unnote=()=>{try{localStorage.removeItem(OPEN)}catch(e){}};let noted=false,fellAt=0,openAt=0;
const lighter=from=>{const g=gfx(),i=Math.max(1,Math.min(3,LV.indexOf(from))-1),k=LV[g.lv?Math.min(i,Math.max(0,LV.indexOf(g.lv))):i];if(g.q){if(LV.indexOf(g.q)>LV.indexOf(k))g.q=k}else g.lv=k;g.tight=1};
const tight=()=>{V.small=V.tight=true;V.room={ground:34e6,blocks:24e6}};
V.comeback=()=>{let was=null;try{was=localStorage.getItem(OPEN)}catch(e){}unnote();if(was){lighter(was);fellAt=1}if(gfx().tight)tight();if(was)writeSave()};
const opened=()=>{if(noted===false){noted=true;openAt=performance.now();note();addEventListener('pagehide',()=>{noted=null;unnote()});document.addEventListener('visibilitychange',()=>{if(noted===null&&!document.hidden)noted=true;if(noted)document.hidden?unnote():note()})}
 else if(gfx().tight&&performance.now()-openAt>12e5&&!fellAt)delete gfx().tight};   // twenty minutes without trouble: back to normal next time
// the graphics chip gave up, not the browser: save, and start again lighter once it is back. If that keeps happening, carry on in the flat view
const LOST='grandTheftIndia.lost',lostTimes=()=>{try{return JSON.parse(sessionStorage.getItem(LOST)||'[]').filter(t=>Date.now()-t<6e5)}catch(e){return[]}};
V.onLost=()=>{const a=[...lostTimes(),Date.now()];try{sessionStorage.setItem(LOST,JSON.stringify(a))}catch(e){}lighter(V.qk);unnote();noted=null;writeSave()};
V.onBack=()=>lostTimes().length<3;
V.options=()=>{const g=gfx(),r=[],L=['auto',...LV.slice(1)],q=g.q||'auto',sp=[.5,.75,1,1.25,1.5,2,2.5],s=g.sens||1,go=(n,l,fn)=>[n,()=>{fn();V.dirty=true;writeSave()}];if(!V.ok||V.lost)return r;
 r.push(go('QUALITY: '+(q==='auto'?'AUTO ('+V.q.name+')':V.q.name),0,()=>{const k=L[(L.indexOf(q)+1)%L.length];if(k==='auto'){delete g.q;delete g.lv;aq.off=false;V.start()}else{g.q=k;V.setQuality(k)}}));
 r.push(go('LOOK SPEED: '+Math.round(s*100)+'%',0,()=>{g.sens=sp[(sp.findIndex(v=>v>=s)+1)%sp.length]}));r.push(go('LOOK UP AND DOWN: '+(g.inv?'FLIPPED':'NORMAL'),0,()=>{if(g.inv)delete g.inv;else g.inv=1}));return r};
V.note=()=>!V.boot?'The 3D files did not load. Reload the page to try again.':V.lost?'The graphics chip gave up, so you see the flat view. Reload the page to get the 3D picture back.':V.ok?'':V.slow?'No graphics card in use, so you see the flat view. Turn on hardware acceleration in your browser for 3D.':'This browser cannot draw in 3D, so you see the flat view.';
V.flash=0;
// draw the world: what: {live(t): puts down everything that moves, light, city: the open world is drawn}
V.picture=(t,o)=>{const f=o.ahead??3000,c0=V.cam.position;V.lightsAt(c0.x*100+Math.cos(C.ry??C.yaw)*f,c0.z*100+Math.sin(C.ry??C.yaw)*f);V.fleetBegin();V.folkBegin();o.live(t);V.folkEnd();V.fleetEnd();V.fxOut();V.signUpload();V.draw()};
// is everything round you built yet? (after a jump across the map, or the first time)
V.settle=(ms)=>{V.city(P.x*U,P.y*U);V.ground(P.x,P.y,0);V.paintGround(ms*.45);V.paintCity(ms*.55);return V.missing+V.groundNear(P.x,P.y)};
let hold=null;
// each place's own scene: js/3d/rooms.js and the files after it add theirs
V.scenes={dharavi:t=>V.street(t)};V.play=t=>{const f=V.scenes[area];if(!f)return false;f(t);return true};
V.holding=()=>!!hold;V.holdOn=()=>{if(!hold)hold={at:performance.now(),n:0,max:1}};
V.loading=()=>{const L=V.settle(paused?20:46);hold.max=Math.max(hold.max,L);hold.k=Math.max(hold.k||0,1-L/hold.max);V.clear();V.wash('#0b0a08');if(performance.now()-hold.at>250){const w=360,a=640-w/2,y=402;label(placeName(),640,356,24,'#d8c98f');rect(a,y,w,6,'rgba(255,255,255,.14)');rect(a,y,w*hold.k,6,'#ffc21f')}x.restore();if(L<=0||performance.now()-hold.at>25000){filmsWait(hold.at);hold=null;V.snap();return false}return true};
const filmsWait=t0=>{const now=performance.now(),late=q=>{if(q&&q.at<now)q.at+=now-Math.max(t0,q.at)};for(const q of [ch2Ban,chEnd,voyage])late(q);if(inChapter())late(call)};   // a film that began behind the loading screen plays from there, not from halfway
V.street=t=>{V.frameIn();const now=performance.now(),dt=V.dt,wt=(paused||now)/1000;
 if(pv.a!==area||Math.hypot(P.x-pv.x,P.y-pv.y)>2500){pv.a=area;V.snap();V.cam.position.set(P.x*U,2,P.y*U);if(V.settle(0)>0)V.holdOn();C.yaw=dir;C.pitch=-.12}pv.x=P.x;pv.y=P.y;
 V.outdoors&&V.outdoors();V.block=V.blockStreet;V.roof=null;V.floorAt=null;V.walls=null;V.jolt=0;V.u.uIndoor.value=0;V.groundVisible(true);V.cityVisible(true);if(V.sky)V.sky.visible=true;
 if(hold&&V.loading())return;
 V.lockTick();V.touchTick();
 V.wide(()=>{const x0=P.x,y0=P.y;walk();V.fenceTick(dt);V.running=!driving&&now-sprintAt<150;V.faceTick();combatTick();vehiclesTick();buntyLeash();moveCars(dt);govandiTraffic(dt);buntyTick(dt);copsTick(dt);salimYardTick(dt);worldAt=now},5200);
 if(!(paused&&drawn>3&&!V.dirty)){drawn=paused?drawn+1:0;V.dirty=false;
  V.direct&&V.direct();if(C.shot)C.shot(dt);else V.follow(dt);
  V.daylight(gameMin,dt);V.eye(dt);V.city(V.cam.position.x,V.cam.position.z);V.ground(V.cam.position.x*100,V.cam.position.z*100,driving?Math.abs(driving.v0||0):0);
  if(!paused){const slow=V.real>.03;V.paintGround(slow?2:3.5);V.paintCity(V.cityHurry()?9:slow?2.5:4.5)}
  V.wide(()=>V.picture(wt,{live:V.liveStreet}))}
 V.hud(()=>{if(salimCut)salimCutHud();else{shopPrompt();lodgePrompt();thoughtBubble();statusBox();fxHud();staminaBar();pickupCard();minimap();vehicleHud();combatHud();joyDraw();V.buttons();valetHud()}worliHud();cheatsDraw();buntyLeashHud();story(t)})};
// the furniture on the screen: the same panels and prompts as ever, on a clear sheet over the picture
V.hud=fn=>{const q=V.project(P.x,P.y,driving?1.6:1.25);camX=P.x-(q.behind?640:cl(q.x,120,W-120));camY=P.y-(q.behind?420:cl(q.y,120,H-90));V.clear();
 if(V.flash>.01){V.wash(`rgba(255,244,214,${V.flash})`);V.flash*=.6}
 if(!paused)V.cross();V.drawTags();fn();doorShade();pauseButton();if(paused)pauseScreen();saveIcon();if(!paused&&!V.lockd()&&!(usedTouch&&dragged)&&!usingPad&&!inChapter()&&!salimCut&&!cheatsOpen&&call.phase!=='talk'&&!C.shot)V.hint();x.restore()};
let hintAt=0;V.fell=()=>{if(!fellAt)return false;if(fellAt===1)fellAt=performance.now();const e=performance.now()-fellAt;if(e>9000){fellAt=0;return false}x.save();x.globalAlpha=Math.min(1,e/300,(9000-e)/500)*.95;x.font='bold 16px system-ui,sans-serif';const s='THE GAME WAS CUT OFF LAST TIME, SO IT NOW RUNS A LITTLE LIGHTER (PAUSE > GRAPHICS)',w=x.measureText(s).width+36;rr(640-w/2,H-GAP-104,w,36,10,'rgba(0,0,0,.72)','rgba(241,213,138,.4)',1.2);label(s,640,H-GAP-80,16,'#f1d58a');x.restore();return true};
V.hint=()=>{if(V.fell())return;if(joyOn()||performance.now()-gotAt<3600)return;if(!hintAt)hintAt=performance.now();const a=cl((performance.now()-hintAt-500)/400);if(a<=0)return;x.save();x.globalAlpha=a*.92;const s=usedTouch||denied>3?'DRAG TO LOOK AROUND':'CLICK TO LOOK AROUND WITH THE MOUSE';x.font='bold 16px system-ui,sans-serif';const w=x.measureText(s).width+36,up=area==='station'&&save.station==='train'||rlRiding()?82:typeof GF!=='undefined'&&GF||typeof AQG!=='undefined'&&AQG?150:0;rr(640-w/2,H-GAP-104-up,w,36,10,'rgba(0,0,0,.66)','rgba(241,213,138,.4)',1.2);label(s,640,H-GAP-80-up,16,'#f1d58a');x.restore()};
// your eyes get used to the shade: a narrow gully is drawn a little brighter than the open road
let eye=1;V.eye=dt=>{let n=0,s=0;const px=P.x,py=P.y,d=V.u.uSunDir.value,l=Math.hypot(d.x,d.z)||1,sx=d.x/l,sz=d.z/l,e=d.y/l;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=px+i*130,b=py+j*130;n++;for(let r=40;r<900;r+=45){if(V.heightAt(a+sx*r,b+sz*r)>r*U*e+.3){s++;break}}}const day=1-V.u.uNight.value,to=1+.62*(s/n)*day;eye+=(to-eye)*(1-Math.exp(-dt*1.6));V.fx.exposure=eye};
// ---------- starting ----------
V.soft=false;
V.begin=()=>{if(V.ok||V.tried)return V.ok;V.tried=true;if(!V.boot||!V.boot())return false;try{const g=V.R.getContext(),i=g.getExtension('WEBGL_debug_renderer_info'),n=String(i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):'');V.gpu=n;V.soft=/swiftshader|llvmpipe|software|basic render/i.test(n)}catch(e){}
 if(V.soft&&!gfx().force){V.ok=false;V.slow=true;return false}   // no graphics card: the flat view plays far better there
 V.comeback();V.start();V.gen=V.paintTextures(512);return true};
V.ready=false;
// the rest of getting ready: the textures, then the lists of what stands where. A bit at a time behind the title, or all at once if the game cannot wait
V.step=()=>{if(V.ready)return true;if(!V.gen.next().done)return false;V.hush();V.placeAll();V.mats();V.ready=true;return true};V.finish=()=>{while(!V.step());};
V.warm=ms=>{if(!V.ok||V.lost)return;const t0=performance.now();while(!V.ready){V.step();if(performance.now()-t0>ms)return}const a=save.area==='dharavi'&&save.pos?save.pos:OUTSIDE;V.frame++;V.city(a.x*U,a.y*U);V.ground(a.x,a.y,0);V.paintGround(ms*.4);V.paintCity(ms*.6)};
})();
