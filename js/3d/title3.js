// The 3D view, part 31: the title screen. The drawn title (js/title.js) plays while the city gets ready; then the real city
// takes its place behind the logo: Dharavi's roofs at sundown, the bazaar, a chase through Govandi, the roofs at night. If you
// left off somewhere else out in the open, the camera circles that place instead, so nothing has to be built twice.
(()=>{const V=V3,U=V.U,P2=Math.PI*2,{cl,mix,sm}=V,L=V.live,K=V.filmKit,{reach,bone,gait}=V.POSE;
const ROOFS=[8450,14200],home=()=>save.area==='dharavi'&&save.world===4&&save.pos&&Number.isFinite(save.pos.x)&&Number.isFinite(save.pos.y)?save.pos:OUTSIDE;
// ---------- kites ----------
['#ff6a2a','#2fa866','#e83a8a'].forEach((c,i)=>V.mkModel('kite'+i,(g,m)=>{const two=(a,b,d,e)=>{g.quad(a,b,d,e);g.quad(e,d,b,a)};m(c,40);two([0,.46,0],[.05,.02,.40],[0,-.46,0],[.05,.02,-.40]);m('#fff4d6',40);two([.012,-.46,.02],[.012,-.62,.13],[.012,-.66,-.13],[.012,-.50,-.02]);
 m('#5a3a20',30);g.rod([.02,.46,0],[.02,-.46,0],.007,4);g.rod([.06,.02,-.39],[.06,.02,.39],.007,4);m(c,40);for(let k=0;k<5;k++)two([.01,-.66-k*.16,.03],[.01,-.74-k*.16,.06*(k%2?1:-1)+.02],[.01,-.80-k*.16,-.01],[.01,-.72-k*.16,-.05*(k%2?1:-1)])}));
const kite=(i,x,y,h,t,k=1)=>{const s=i*2.3,X=x+Math.sin(t*.7+s)*150+Math.sin(t*1.9+s)*40,Y=y+Math.cos(t*.5+s)*110,Hh=h+Math.sin(t*.9+s)*.9;V.thing('kite'+i%3,X,Y,Hh,Math.PI*.5+Math.sin(t*1.3+s)*.35,{k:k*1.15,roll:Math.sin(t*2.1+s)*.28,pitch:.42+Math.sin(t*1.7+s)*.12});return[X,Y,Hh]};
const string=(a,b)=>{const n=7;let p=a;for(let i=1;i<=n;i++){const q=i/n,r=[mix(a[0],b[0],q),mix(a[1],b[1],q),mix(a[2],b[2],q)-Math.sin(q*Math.PI)*1.1];V.streak(p[0],p[1],p[2],r[0],r[1],r[2],.004,[.95,.92,.85],.5,1,1);p=r}};
const BOY={shirt:'#e8452c',pants:'#2b4a7a',kid:1,seed:4.2,hair:'#17110d'},boyKey={};
const boy=(x,y,to,t)=>{const h=V.heightAt(x,y),a=Math.atan2(to[1]-y,to[0]-x),w=Math.sin(t*3.1);V.man(boyKey,x,y,a,BOY,{h,abs:1,plain:1,first:1,fine:1,act:()=>{gait(0,0,0);bone(1,-.10);bone(2,-.30);reach(6,.30,1.44+w*.07,.10,0,-1,.6);reach(3,.24,1.26-w*.07,-.02,0,-1,-.6);bone(9,.10);bone(12,-.12)}});string([x+Math.cos(a)*24,y+Math.sin(a)*24,h+1.12],to)};
// ---------- the shots: how long, what time of day, where the camera is, what else moves ----------
const roofs={len:12,m:1068,at:ROOFS,cam:u=>V.lookFrom(mix(8120,8470,u),mix(15650,14700,u),mix(8.0,9.5,sm(u)),8850,11200,mix(7.5,7.0,u),52),
 live:(t,u)=>{const a=kite(0,10620,12300,15.4,t);boy(8420,13960,a,t);kite(1,6750,11500,18.5,t,1.1);kite(2,11600,9800,23,t,1.2);K.gulls(t,8800,11200,9,13)}};
const bazaar={len:9.5,m:1052,at:[8400,12350],cam:u=>{const s=mix(7680,8370,u),p=along(MARKET,s),q=along(MARKET,s+900);V.lookFrom(p.x,p.y+Math.sin(u*7)*5,2.42,q.x,q.y,1.95,56,.006*Math.sin(u*9))},stroll:1,exp:1.25,live:()=>{}};
const AUTO={k:'auto',l:255,w:130,col:'#e8b21c',hp:100,free:1,x:0,y:0,ang:0,v0:0},COP={k:'car',l:390,w:165,col:'#f4f4f2',hp:100,free:1,police:1,zone:'dharavi',v0:0,ang:0,x:0,y:0};
const chase={len:8.5,m:1126,at:[30200,9450],more:[[33200,9450],[35600,9450]],road:9450,x0:28500,v:920,cam:(u,tt)=>{const X=chase.x0+chase.v*tt,go=sm((u-.58)/.42),lead=mix(610,-1500,go);
  const x=X+lead,y=chase.road+mix(255,300,u);V.lookFrom(x,y,mix(.85,1.55,go),X-mix(330,60,go),chase.road-10,mix(1.75,1.55,go),mix(50,44,go),.012*Math.sin(tt*2));K.shake(.007)},
 live:(t,u,tt)=>{const X=chase.x0+chase.v*tt,y=chase.road,a=Math.sin(tt*1.5)*.045,g=mix(960,640,sm(u*1.4));Object.assign(AUTO,{x:X,y:y+Math.sin(tt*1.5-1.57)*24,ang:a,v0:chase.v});Object.assign(COP,{x:X-g,y:y+Math.sin(tt*1.5-2.6)*30,ang:Math.sin(tt*1.5-1.0)*.05,v0:chase.v});V.record(()=>{L.car(AUTO);L.car(COP)});
  for(let i=0;i<12;i++){const q=(t*1.3+i/12)%1;V.puff(0,X-125-q*430,y+18+Math.sin(i*2.1)*26*q,.32+q*.75,.10+.5*q,[.13,.12,.11],.42*(1-q),{seed:i*1.7,rot:i+t});V.puff(0,X-g-190-q*330,y+(i%2?62:-62),.10+q*.35,.12+.55*q,[.42,.37,.29],.34*(1-q),{seed:i*2.3,rot:i-t})}}};
const night={len:11,m:1262,at:[11600,13200],cam:u=>V.lookFrom(mix(12750,12150,u),mix(13500,14150,u),mix(7.6,9.2,sm(u)),8000,mix(11250,10900,u),mix(6.4,5.6,u),50),live:t=>{}};
// anywhere else: three slow circles, higher and higher, on the side where the least is in the way
const peak=(x,y,r=450)=>{let m=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)m=Math.max(m,V.heightAt(x+i*r/2,y+j*r/2));return m};
const circle=(a,R,H0,len,m,turn)=>{const at=q=>[a.x+Math.cos(q)*R*100,a.y+Math.sin(q)*R*100];let b=0,bs=1e9,bh=H0;for(let k=0;k<20;k++){let cost=0,top=0;for(let j=0;j<=5;j++){const [x,y]=at(k/20*P2+j/5*.62*turn);top=Math.max(top,peak(x,y))}const h=Math.max(H0,Math.min(top+5,H0*3));if(top>h-2)cost+=60;cost+=(h-H0)*.7;
  for(let j=0;j<=5;j++){const [x,y]=at(k/20*P2+j/5*.62*turn);for(let s=.06;s<.86;s+=.04)if(V.heightAt(mix(x,a.x,s),mix(y,a.y,s))>mix(h,2,s)-.6)cost+=1}if(cost<bs){bs=cost;b=k/20*P2;bh=h}}
 return{len,m,at:[a.x,a.y],cam:u=>{const [x,y]=at(b+u*.62*turn);V.lookFrom(x,y,bh+u*2,a.x,a.y,2+bh*.22,50)},live:()=>{}}};
// ---------- getting ready ----------
let shots=null,on=false,dip=0,i=0,at0=0,first=null,farAway=false,back=0;V.titleDark=0;
const plan=()=>{back=first?3:0;first=home();farAway=Math.hypot(first.x-ROOFS[0],first.y-ROOFS[1])>9000;shots=farAway?null:[roofs,bazaar,chase,night];on=false;dip=0;i=0};
const settled=(x,y)=>{V.city(x*U,y*U);V.ground(x,y,0);return!V.missing&&!V.groundNear(x,y)},places=s=>[s.at,...(s.more||[])],stands=s=>places(s).every(q=>settled(...q)&&!V.next);
// a slice of work: first the place where you will start, then the place of the first shot. True once both stand
const work=ms=>{if(!V.ready){V.warm(ms);return false}V.frame++;const go=()=>{V.paintGround(ms*.45);V.paintCity(ms*.55);return false};if(!settled(first.x,first.y))return go();
 if(farAway){if(V.cityBusy())return go();if(!shots)shots=[circle(first,40,14,12,1068,1),circle(first,62,27,12,1126,-1),circle(first,88,44,12,1262,1)];return true}
 return settled(...ROOFS)&&!V.cityBusy()||go()};
// while a shot runs: build what is still missing here, or else what the next ones need; and keep the place where you will start
const tend=p=>{const a=p.x*100,b=p.z*100,n=shots.length;if(V.frame%24===0){V.city(first.x*U,first.y*U);V.ground(first.x,first.y,0)}if(V.frame%24===8)for(const q of places(shots[(i+1)%n]))V.ground(...q,0);
 V.city(p.x,p.z);if(!V.cityBusy())for(let k=1;k<n&&!V.next;k++)for(const q of places(shots[(i+k)%n])){V.city(q[0]*U,q[1]*U);if(V.next)break}
 V.paintCity(3);V.city(p.x,p.z);V.ground(a,b,0);V.paintGround(3)};
// ---------- one frame of it ----------
const veil=dark=>{const e=K.edge(),g=x.createLinearGradient(0,e.t,0,e.t+e.h);g.addColorStop(0,'rgba(14,8,4,.38)');g.addColorStop(.45,'rgba(14,8,4,0)');g.addColorStop(.68,'rgba(14,8,4,0)');g.addColorStop(1,'rgba(14,8,4,.62)');x.fillStyle=g;x.fillRect(e.l,e.t,e.w,e.h);
 const r=x.createRadialGradient(640,360,340,640,360,Math.hypot(e.w,e.h)*.56);r.addColorStop(0,'rgba(20,10,4,0)');r.addColorStop(1,'rgba(20,10,4,.5)');x.fillStyle=r;x.fillRect(e.l,e.t,e.w,e.h);if(dark>0)V.wash(`rgba(11,6,8,${cl(dark)})`)};
const film=now=>{if(!call)call={phase:'done',line:0,at:-1e9,tries:0};   // (starting the game sets it: resetCall)
 V.frameIn();const dt=V.dt,t=now/1000;let s=shots[i],tt=(now-at0)/1000;
 if(tt>=s.len){let k=1;for(;k<shots.length;k++)if(stands(shots[(i+k)%shots.length]))break;i=(i+k)%shots.length;s=shots[i];at0=now;tt=0}   // a place that is not built yet waits for the next round
 const u=tt/s.len;K.street();V.on=true;V.show(true);V.filming=true;V.dirty=true;s.cam(u,tt);const p=V.cam.position,cx=p.x*100,cy=p.z*100;
 tend(p);V.daylight(s.m,dt);V.fx.exposure=s.exp||(s.m>1200?1.1:s.m>1100?1.2:1.05);
 const all=GOV.cars;V.strolling=!!s.stroll;   // (whoever walks up to the lens fades out: js/3d/people.js)
 try{K.there(cx,cy,()=>V.wide(()=>{const a=P.x,b=P.y;P.x=-25900;P.y=-61400;try{if(!s.road){moveCars(dt);govandiTraffic(dt)}}finally{P.x=a;P.y=b}   // the traffic drives as ever; you are not in its way
   if(s.road){GOV.cars=all.filter(c=>{const q=carPos(c);return Math.abs(q.y-s.road)>300+Math.max(130,(c.l||400)/2*Math.abs(Math.sin(q.ang||0)))||q.x<s.x0-6000||q.x>s.x0+s.v*s.len+5000});V.keepOff=(a,b)=>cl((Math.abs(b-s.road)-320)/130)}   // a chase has the road to itself: everyone else has stopped for the siren
   V.picture(t,{live:q=>{s.live(q,u,tt);V.liveStreet(q)}})}))}finally{GOV.cars=all;V.keepOff=null;V.strolling=V.filming=V.on=false}
 V.clear();veil(Math.max(1-tt/.55,1-(s.len-tt)/.45));x.restore()};
// called for every frame of the title: true when the picture behind the logo is this one, false while it is still the drawing
const title=t=>{const now=performance.now();if(!V.begin()||V.lost||!V.want()){V.show(false);V.titleDark=0;return false}
 if(!first||V.played){V.played=0;plan()}   // the first time, and after leaving a game
 let ready=false;if(!on){V.show(false);ready=work(t<5?10:9);if(back>0){back--;if(ready){on=true;at0=now}}}   // back from a game: straight to the film if it all still stands
 if(!on){if(!dip){V.titleDark=0;if(ready&&t>5.4)dip=now;return false}V.titleDark=cl((now-dip)/450);if(now-dip<460)return false;on=true;at0=now}
 V.titleDark=0;film(now);return true};
V.title=t=>{try{return title(t)}catch(e){V.lastErr=e;V.titleDark=0;V.show(false);V.title=()=>{V.show(false);return false};return false}};   // should anything go wrong, the drawing carries on
})();
