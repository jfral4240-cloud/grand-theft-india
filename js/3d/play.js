// The 3D view, part 15: playing in it. The camera behind you, looking and aiming with the mouse, a pad or a finger, and
// the street scene itself: the same world, the same rules, one frame at a time.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
V.wrap=wrap;V.cl=cl;V.mix=mix;
// ---------- on or off ----------
const gfx=()=>save.gfx||(save.gfx={});V.gfx=gfx;
V.want=()=>!(save.gfx&&save.gfx.flat);
const KINDS3={dharavi:1};V.kinds=KINDS3;   // the places that have a 3D scene (js/3d/rooms.js adds the insides)
V.can=()=>V.ok&&!V.lost&&V.want()&&(derailCut||voyage?!!V.film&&!V.noFilm:!!KINDS3[area]&&(typeof KINDS3[area]!=='function'||KINDS3[area]()));
let shown=null;V.show=on=>{if(shown===on)return;shown=on;const g=document.getElementById('gl');if(g)g.style.visibility=on?'visible':'hidden'};
V.pre=()=>{V.played=1;if(V.ok&&!V.ready&&V.want())V.finish();V.on=V.can();V.show(V.on)};   // called at the start of every game frame
// ---------- the camera ----------
const C=V.view={yaw:-Math.PI/2,pitch:-.13,d:3,side:.42,fov:60,aim:0,lookedAt:-1e9,x:0,y:0,h:1.5,px:0,py:0,ph:1.5,fade:1,jump:true,shot:null};
V.snap=()=>{C.jump=true};
V.look=(dx,dy)=>{C.yaw=wrap(C.yaw+dx);C.pitch=cl(C.pitch-dy,-1.25,.95);C.lookedAt=performance.now()};
// what stops the camera: walls as high as they really are
V.blockStreet=(x,y,h)=>V.cellAt(x,y)!==0&&h<V.heightAt(x,y)+.10;
V.block=V.blockStreet;V.roof=null;V.floorAt=null;   // roof: how high the ceiling is, inside a room. floorAt(x,y): how high the floor is, where it is not flat
let near=[];const tall=c=>c.k==='bus'?3.15:c.k==='truck'?2.75:c.k==='bike'?0:1.5;
const nearCars=()=>{near.length=0;for(const c of area==='dharavi'?[...PARKED.filter(here),...(GOV?GOV.cars:[]),...CARS]:PARKED.filter(here)){if(c===driving||c.k==='bike')continue;const p=c._q||vPos(c);if(Math.abs(p.x-P.x)<1300&&Math.abs(p.y-P.y)<1300)near.push({x:p.x,y:p.y,c:Math.cos(p.ang),s:Math.sin(p.ang),l:c.l/2+6,w:c.w/2+6,h:tall(c)})}};
V.blockCar=(x,y,h)=>{for(const o of near){const dx=x-o.x,dy=y-o.y;if(h<o.h&&Math.abs(dx*o.c+dy*o.s)<o.l&&Math.abs(dy*o.c-dx*o.s)<o.w)return true}return false};
// how far you can go from a point along a direction before something is in the way (metres)
const march=(x,y,h,dx,dy,dh,L,r=.16,blk=V.block)=>{const st=.07,nx=-dy*100*r,ny=dx*100*r;let t=0;for(;t<L;t+=st){const a=x+dx*t*100,b=y+dy*t*100,z=h+dh*t;if(blk(a,b,z)||blk(a+nx,b+ny,z)||blk(a-nx,b-ny,z)||z<(V.floorAt?V.floorAt(a,b)+.22:.22)||V.roof&&z>V.roof-.15)return Math.max(0,t-st)}return L};
V.march=march;const soil=(x,y,h,dx,dy,dh,L)=>{for(let t=.4;t<L;t+=.12)if(h+dh*t<V.floorAt(x+dx*t*100,y+dy*t*100)+.26)return Math.max(.3,t-.12);return 9};   // over ground that slopes
const camTo=(x,h,y,yaw,pitch,roll=0)=>{const c=V.cam;c.position.set(x*U,h,y*U);c.rotation.set(0,0,0);c.rotation.order='YXZ';c.rotation.y=-yaw-Math.PI/2;c.rotation.x=pitch;c.rotation.z=roll;C.x=x;C.y=y;C.h=h;C.ry=yaw;C.rp=pitch};
V.camTo=camTo;
V.setFov=f=>{const a=V.cam.aspect||16/9;if(a<1.3)f=Math.min(100,2*Math.atan(Math.tan(f*Math.PI/360)*1.3/a)*180/Math.PI);if(Math.abs(V.cam.fov-f)>.02){V.cam.fov=f;V.cam.updateProjectionMatrix()}};
// look from one point at another (game pixels and metres)
V.lookFrom=(x,y,h,tx,ty,th,fov=50,roll=0)=>{const dx=(tx-x)*U,dy=(ty-y)*U,d=Math.hypot(dx,dy)||.001;camTo(x,h,y,Math.atan2(dy,dx),Math.atan2(th-h,d),roll);V.setFov(fov);V.focus.set(tx*U,0,ty*U);V.u.uCut.value.w=0};
// how much free space there is on both sides of the line from you to the camera (at most `most` metres)
const beside=(ax,ay,reach,most)=>{const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);let to=most;for(const f of [0,.35,.7]){const d=Math.max(0,reach)*f,x=ax-cy*cp*d*100,y=ay-sy*cp*d*100,h=C.ph-sp*d;if(!V.block(x,y,h))for(const s of [-1,1])to=Math.min(to,march(x,y,h,-sy*s,cy*s,0,to+.1,.01)-.07)}return to};
// indoors, looking along a wall from behind it, you would see past its end into nothing: come in until both edges of the picture show the room
const within=(ax,ay,dx,dy,d,least)=>{const hf=Math.atan(Math.tan(C.fov*Math.PI/360)*(V.cam.aspect||1.78))*1.1,edge=[-hf,hf].map(s=>[Math.cos(C.yaw+s)*20,Math.sin(C.yaw+s)*20]);
 const fine=d=>edge.every(([ex,ey])=>{let x=ax-dx*d*100,y=ay-dy*d*100;for(let i=0;i<40;i++,x+=ex,y+=ey)if(!V.block(x,y,2.3))return true;return false});while(d>least&&!fine(d))d-=.15;return d};
const bigV=k=>k==='bus'?2.5:k==='truck'?2.1:k==='bike'?1.18:1.25;
V.follow=dt=>{const now=performance.now(),D=driving,k=r=>C.jump?1:1-Math.exp(-dt*r),F=V.floorAt?V.floorAt(P.x,P.y):0;let dist,side,ph,fov,px=P.x,py=P.y;
 const aim=C.aim+=((V.aiming()&&!D?1:0)-C.aim)*k(14);
 if(D){const L=(D.l||390)*U,v=D.v0||0,q=Math.min(1,Math.abs(v)/900);ph=bigV(D.k);dist=(D.k==='bike'?2.9:1.9+L*1.06)*(1+q*.10)*(C.zoom||1);side=0;fov=60+q*13;px=D.x;py=D.y;
  if(now-C.lookedAt>(V.lockd()?1100:700)&&Math.abs(v)>30){const to=D.ang+(D.steer||0)*.10*Math.sign(v||1);C.yaw=wrap(C.yaw+wrap(to-C.yaw)*k(1.4+3.2*Math.min(1,Math.abs(v)/350)));C.pitch+=((D.k==='bus'||D.k==='truck'?-.17:-.135)-C.pitch)*k(2)}}
 else{ph=F+mix(1.50,1.56,aim);dist=mix(3.05*(C.zoom||1),1.42,aim);side=mix(.40,.50,aim);fov=mix(60,44,aim)+(V.running?3.5:0);
  // nobody is steering the view: drift round behind the way you are walking
  if(now-C.lookedAt>1600&&now-movedAt<120&&!V.facing()&&!C.still){const d=wrap(dir-C.yaw);if(Math.abs(d)<2.2)C.yaw=wrap(C.yaw+d*k(V.lockd()?.5:1.5))}}
 if(C.jump){C.px=px;C.py=py;C.ph=ph;C.d=dist;C.side=side;C.fov=fov}C.px=px;C.py=py;C.ph+=(ph-C.ph)*k(9);C.side+=(side-C.side)*k(10);C.fov+=(fov-C.fov)*k(D?3:9);
 const cy=Math.cos(C.yaw),sy=Math.sin(C.yaw),cp=Math.cos(C.pitch),sp=Math.sin(C.pitch);let sx=C.side;nearCars();if(sx>.01)sx=Math.min(march(px,py,C.ph,-sy,cy,0,sx+.2,.02),march(px,py,C.ph,-sy,cy,0,sx+.2,.02,V.blockCar))-.2;sx=Math.max(0,sx);
 // with a wall close beside you, the view moves over behind you instead of coming into your neck
 {let to=1;if(sx>.02&&!D){const q=s=>march(px-sy*s*100,py+cy*s*100,C.ph,-cy*cp,-sy*cp,-sp,dist+.2)-.2;let best=q(sx);if(best<Math.min(dist,1.6))for(const f of [.66,.33,0]){const b=q(sx*f)-(1-f)*.12;if(b>best+.04){best=b;to=f}}}C.sq=C.jump||C.sq==null?to:C.sq+(to-C.sq)*k(7);sx*=C.sq}
 const ax=px-sy*sx*100,ay=py+cy*sx*100;
 const wall=march(ax,ay,C.ph,-cy*cp,-sy*cp,-sp,dist+.2,D?.3:.16)-.2,car=march(ax,ay,C.ph,-cy*cp,-sy*cp,-sp,dist+.2,.06,V.blockCar)-.2,down=V.isle?soil(ax,ay,C.ph,-cy*cp,-sy*cp,-sp,dist+.2):sp<0||V.floorAt?9:Math.max(.3,(C.ph-.25)/Math.max(sp,.01));
 // a wall behind you does not push the camera into your neck: it comes in a little, and looks out through the wall, with
 // everything between it and you left out (uNear). Vehicles and the ground do stop it
 let out=Math.max(wall,V.tight??(D?4:2.35));if(V.indoor&&!D&&wall<Math.min(dist,out)){
  // only an outer wall is looked through (it has no back). In front of a cupboard or a partition the camera stays on your side of it
  const B=V.box,inner=(x,y,h)=>(!B||x>B[2]&&y>B[2]&&x<B[0]-B[2]&&y<B[1]-B[2])&&V.block(x,y,h),most=Math.min(dist,out);
  out=Math.max(wall,Math.min(march(ax,ay,C.ph,-cy*cp,-sy*cp,-sp,most+.2,.16,inner)-.2,within(ax,ay,cy*cp,sy*cp,most,wall)))}
 const free=Math.min(car,down,out),want=Math.max(.28,Math.min(dist,free));C.d+=(want-C.d)*(want<C.d?k(26):k(4.5));if(C.d>free)C.d=Math.max(.28,free);C.clip=(C.jump?1:C.clip||0)+((wall<C.d-.08?1:0)-(C.jump?1:C.clip||0))*k(16);V.u.uNear.value=C.clip>.03&&!V.indoor?(C.d+(D?-.9:.10))*C.clip:0;
 let j=0,jh=0;if(shake>.5&&!paused){j=(Math.random()-.5)*shake*.0016;jh=(Math.random()-.5)*shake*.0016;shake*=Math.pow(.9,dt*60)}else if(!paused)shake=0;
 const J=V.jolt||0;camTo(ax-cy*cp*C.d*100,C.ph-sp*C.d+J*(Math.sin(now*.031)*.5+Math.sin(now*.0173+1)),ay-sy*cp*C.d*100,C.yaw+j,C.pitch+jh,j*.6+J*.25*Math.sin(now*.0047));V.setFov(C.fov);C.fade=D?1:cl((C.d-.45)/.45);{const free=C.d<=Math.max(wall,.28)+.04;let to=free?.36:.95;if(V.indoor)to=Math.max(free?.02:.2,beside(ax,ay,Math.min(C.d,wall+.2),to));C.hole=C.jump||C.hole==null?to:C.hole+(to-C.hole)*k(9)}C.jump=false;   // the see-through hole round you is only as wide as it has to be, or the wall beside the camera would go too

 V.focus.set(px*U,F,py*U);V.u.uCut.value.set(px*U,F+(D?1.1:1.15),py*U,D?0:V.indoor?C.hole:.62)};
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
const el=c;let mine=false,denied=0,want0=false,touch=null,lastE=null,usedTouch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,dragged=false;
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
 if(px>W-GAP-46&&py<GAP+46||cheatHit(px,py)||joyHit(px,py)||touchOn('map')&&onMinimap(px,py)||cheatsOpen)return false;
 if(denied>3){touch={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,at:performance.now(),px,py,mouse:1};return true}
 want0=true;grab();return true};
// fingers: drag to look, tap to hit what you tap, hold still to keep firing; round buttons when the joystick is on
const BT={fire:{x:1168,y:412,r:60},aim:{x:1052,y:462,r:38}};   // over the map in the corner
V.touchDown=(e,px,py)=>{if(joyOn()&&!salimCut){for(const k in BT){const b=BT[k];if(Math.hypot(px-b.x,py-b.y)<b.r+8){touch={id:e.pointerId,b:k,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,at:performance.now()};if(k==='fire')V.strike();if(k==='aim')rmb=!rmb;return true}}}return false};
{const a0=attackAt;attackAt=function(px,py){if(!V.on)return a0(px,py);if(typeof GF!=='undefined'&&GF||typeof AQG!=='undefined'&&AQG&&AQG.phase==='play')return a0(px,py);if(lastE&&lastE.pointerType==='mouse'){V.strike();return}touch={id:lastE?lastE.pointerId:0,x:lastE?lastE.clientX:0,y:lastE?lastE.clientY:0,x0:lastE?lastE.clientX:0,y0:lastE?lastE.clientY:0,at:performance.now(),px,py}}}
c.addEventListener('pointermove',e=>{if(!touch||touch.id!==e.pointerId||!V.on)return;const k=.0052*(gfx().sens||1);if(paused)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch.x=e.clientX;touch.y=e.clientY;if(Math.hypot(e.clientX-touch.x0,e.clientY-touch.y0)>9){touch.moved=1;dragged=true}if(touch.moved||touch.b)V.look(dx*k*(rmb?.6:1),dy*k*.8*(gfx().inv?-1:1))});
const up=e=>{if(!touch||touch.id!==e.pointerId)return;const t=touch;touch=null;triggerHeld=false;if(!V.on||paused||t.b)return;if(!t.moved&&performance.now()-t.at<320){V.pointAt(t.px,t.py);V.strike();setTimeout(()=>triggerHeld=false,60)}};
for(const k of ['pointerup','pointercancel'])c.addEventListener(k,up);
V.touchTick=()=>{if(touch&&!touch.b&&!touch.moved&&!touch.held&&performance.now()-touch.at>340&&!paused){touch.held=1;V.pointAt(touch.px,touch.py);V.strike()}};
// swing the view so that a point on the screen comes to its middle
V.pointAt=(px,py)=>{const f=Math.tan(V.cam.fov*Math.PI/360),k=c.height/S/2;C.yaw=wrap(C.yaw+Math.atan((px-640)/k*f));C.pitch=cl(C.pitch-Math.atan((py-360)/k*f),-1.25,.95);V.cam.rotation.y=-C.yaw-Math.PI/2;V.cam.rotation.x=C.pitch;V.cam.updateMatrixWorld()};
V.pad=(rx,ry,l2)=>{const m=Math.hypot(rx,ry);padAimOn=l2>.4;if(m>.14){const k=(m-.14)/.86/m*V.dt*(gfx().sens||1),q=mix(1,.5,C.aim);V.look(rx*k*3.1*q*(.6+.8*m),ry*k*2.1*q*(gfx().inv?-1:1))}};
V.buttons=()=>{if(!joyOn()||salimCut||paused)return;for(const k in BT){if(k!=='fire'&&driving)continue;const b=BT[k],on=k==='aim'?rmb:touch&&touch.b===k;x.save();x.globalAlpha=on?.6:.32;disc(b.x,b.y,b.r,'rgba(0,0,0,.6)');x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.strokeStyle=on?'#ffe14d':'#e8dcc0';x.lineWidth=3;x.stroke();x.globalAlpha=.85;label(k==='fire'?'HIT':'AIM',b.x,b.y+7,k==='fire'?22:16,on?'#ffe14d':'#fff4d6');x.restore()}};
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
V.frameIn=()=>{const now=performance.now();V.dt=paused?0:Math.min(.05,(now-(lastAt||now))/1000)*(V.rate??1);V.real=Math.min(.1,(now-(lastAt||now))/1000);autoQ(now,now-(lastAt||now));lastAt=now;V.time+=V.dt};
// ---------- how much is drawn: your choice, or (AUTO) as much as this computer can keep up with ----------
// Only the amount of detail changes, never how sharp the picture is.
const LV=['low','medium','high','ultra'],aq={n:0,ms:0,slow:0,good:0,top:2,upAt:-1e9,was:0,from:0,off:false};
const setLv=i=>{V.setQuality(LV[i]);gfx().auto=LV[i];aq.slow=aq.good=0;aq.from=performance.now()+1500;V.dirty=true};
function autoQ(now,ms){if(aq.off||gfx().q||V.soft||paused||hold||doorFade||document.hidden||!document.hasFocus()||ms>220){aq.n=aq.ms=0;aq.from=Math.max(aq.from,now+(ms>220?800:2500));return}
 if(now<aq.from)return;aq.n++;aq.ms+=ms;if(aq.ms<2000)return;const a=aq.ms/aq.n,i=LV.indexOf(V.qk);aq.n=aq.ms=0;
 if(aq.was){const w=aq.was;aq.was=0;if(a>w*.94){setLv(Math.min(2,i+1));aq.off=true;return}}   // drawing less did not help: the screen itself is slow, so put it back
 if(a>25){aq.good=0;if(++aq.slow>=2&&i>0){if(now-aq.upAt<30000)aq.top=i-1;aq.was=a;setLv(i-1)}}else{aq.slow=0;if(a<17.6&&++aq.good>=15&&i<aq.top){aq.upAt=now;setLv(i+1)}}}
V.toggle=()=>{const g=gfx();if(V.ok&&!V.lost&&V.want())g.flat=1;else{delete g.flat;if(!V.ok){g.force=1;V.tried=false;if(!V.begin()){g.flat=1;V.none=true}}}V.dirty=true;writeSave()};
V.options=()=>{const g=gfx(),on=V.ok&&!V.lost&&V.want(),L=['auto',...LV],q=g.q||'auto',sp=[.5,.75,1,1.25,1.5,2,2.5],s=g.sens||1,go=(n,l,fn)=>[n,()=>{fn();V.dirty=true;writeSave()}],r=[['3D VIEW: '+(on?'ON':V.none||V.lost?'NOT AVAILABLE':'OFF'),V.toggle]];if(!on)return r;
 r.push(go('QUALITY: '+(q==='auto'?'AUTO ('+V.q.name+')':V.q.name),0,()=>{const k=L[(L.indexOf(q)+1)%L.length];if(k==='auto'){delete g.q;delete g.auto;aq.off=false;aq.top=2;V.setQuality('high')}else{g.q=k;V.setQuality(k)}}));
 r.push(go('LOOK SPEED: '+Math.round(s*100)+'%',0,()=>{g.sens=sp[(sp.findIndex(v=>v>=s)+1)%sp.length]}));r.push(go('LOOK UP AND DOWN: '+(g.inv?'FLIPPED':'NORMAL'),0,()=>{if(g.inv)delete g.inv;else g.inv=1}));return r};
V.note=()=>V.none?'This browser cannot draw in 3D.':V.slow&&!V.ok?'This browser is not using a graphics card, so 3D would be slow here.':V.ok&&V.want()?'':'The classic view from above.';
V.flash=0;
// draw the world: what: {live(t): puts down everything that moves, light, city: the open world is drawn}
V.picture=(t,o)=>{const f=o.ahead??3000,c0=V.cam.position;V.lightsAt(c0.x*100+Math.cos(C.ry??C.yaw)*f,c0.z*100+Math.sin(C.ry??C.yaw)*f);V.fleetBegin();V.folkBegin();o.live(t);V.folkEnd();V.fleetEnd();V.fxOut();V.signUpload();V.draw()};
// is everything round you built yet? (after a jump across the map, or the first time)
V.settle=(ms)=>{V.city(P.x*U,P.y*U);V.ground(P.x,P.y,0);V.paintGround(ms*.45);V.paintCity(ms*.55);return V.missing+V.groundNear(P.x,P.y)};
let hold=null;
// each place's own scene: js/3d/rooms.js and the files after it add theirs
V.scenes={dharavi:t=>V.street(t)};V.play=t=>{const f=V.scenes[area];if(!f)return false;f(t);return true};
V.holding=()=>!!hold;V.holdOn=()=>{if(!hold)hold={at:performance.now(),n:0,max:1}};
V.loading=()=>{const L=V.settle(paused?20:46);hold.max=Math.max(hold.max,L);hold.k=Math.max(hold.k||0,1-L/hold.max);V.clear();V.wash('#0b0a08');if(performance.now()-hold.at>250){const w=360,a=640-w/2,y=402;label(placeName(),640,356,24,'#d8c98f');rect(a,y,w,6,'rgba(255,255,255,.14)');rect(a,y,w*hold.k,6,'#ffc21f')}x.restore();if(L<=0||performance.now()-hold.at>25000){hold=null;V.snap();return false}return true};
V.street=t=>{V.frameIn();const now=performance.now(),dt=V.dt,wt=(paused||now)/1000;
 if(pv.a!==area||Math.hypot(P.x-pv.x,P.y-pv.y)>2500){pv.a=area;V.snap();V.cam.position.set(P.x*U,2,P.y*U);if(V.settle(0)>0)V.holdOn();C.yaw=dir;C.pitch=-.12}pv.x=P.x;pv.y=P.y;
 V.outdoors&&V.outdoors();V.block=V.blockStreet;V.roof=null;V.floorAt=null;V.jolt=0;V.u.uIndoor.value=0;V.groundVisible(true);V.cityVisible(true);if(V.sky)V.sky.visible=true;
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
let hintAt=0;V.hint=()=>{if(joyOn()||performance.now()-gotAt<3600)return;if(!hintAt)hintAt=performance.now();const a=cl((performance.now()-hintAt-500)/400);if(a<=0)return;x.save();x.globalAlpha=a*.92;const s=usedTouch||denied>3?'DRAG TO LOOK AROUND':'CLICK TO LOOK AROUND WITH THE MOUSE';x.font='bold 16px system-ui,sans-serif';const w=x.measureText(s).width+36,up=area==='station'&&save.station==='train'?82:typeof GF!=='undefined'&&GF||typeof AQG!=='undefined'&&AQG?150:0;rr(640-w/2,H-GAP-104-up,w,36,10,'rgba(0,0,0,.66)','rgba(241,213,138,.4)',1.2);label(s,640,H-GAP-80-up,16,'#f1d58a');x.restore()};
// your eyes get used to the shade: a narrow gully is drawn a little brighter than the open road
let eye=1;V.eye=dt=>{let n=0,s=0;const px=P.x,py=P.y,d=V.u.uSunDir.value,l=Math.hypot(d.x,d.z)||1,sx=d.x/l,sz=d.z/l,e=d.y/l;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=px+i*130,b=py+j*130;n++;for(let r=40;r<900;r+=45){if(V.heightAt(a+sx*r,b+sz*r)>r*U*e+.3){s++;break}}}const day=1-V.u.uNight.value,to=1+.62*(s/n)*day;eye+=(to-eye)*(1-Math.exp(-dt*1.6));V.fx.exposure=eye};
// ---------- starting ----------
V.soft=false;
V.begin=()=>{if(!V.want()||V.ok||V.tried)return V.ok;V.tried=true;if(!V.boot())return false;try{const g=V.R.getContext(),i=g.getExtension('WEBGL_debug_renderer_info'),n=String(i?g.getParameter(i.UNMASKED_RENDERER_WEBGL):'');V.gpu=n;V.soft=/swiftshader|llvmpipe|software|basic render/i.test(n)}catch(e){}
 if(V.soft&&!gfx().force){V.ok=false;V.slow=true;return false}   // no graphics card: the flat view plays far better there
 V.gen=V.paintTextures(512);return true};
V.ready=false;
// the rest of getting ready: the textures, then the lists of what stands where. A bit at a time behind the title, or all at once if the game cannot wait
V.step=()=>{if(V.ready)return true;if(!V.gen.next().done)return false;V.hush();V.placeAll();V.mats();V.ready=true;return true};V.finish=()=>{while(!V.step());};
V.warm=ms=>{if(!V.ok||V.lost)return;const t0=performance.now();while(!V.ready){V.step();if(performance.now()-t0>ms)return}const a=save.area==='dharavi'&&save.pos?save.pos:OUTSIDE;V.frame++;V.city(a.x*U,a.y*U);V.ground(a.x,a.y,0);V.paintGround(ms*.4);V.paintCity(ms*.6)};
})();
