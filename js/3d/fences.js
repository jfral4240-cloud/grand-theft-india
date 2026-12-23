// The 3D view, part 30: low fences. On the flat map a park's fence is only a line on the ground, so people, police and
// cars have always crossed it. Here people vault it (a hand on the rail, both legs over to the side: js/3d/people.js has
// the pose) and vehicles and explosions knock it flat, one stretch between two posts at a time.
(()=>{const V=V3,U=V.U,SQ=400,grid=new Map(),at=(x,y)=>grid.get(Math.floor(x/SQ)*65537+Math.floor(y/SQ));
V.fences=[];
// a run of n stretches (game pixels). cx, cy: the middle of the run, which says what block it is built with.
// Stretches that nobody can walk through anyway stay out of it (null)
V.lowFence=(x0,y0,x1,y1,n,h,col,cx,cy)=>{const len=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/len,uy=(y1-y0)/len,l=len/n,out=[];
 for(let k=0;k<n;k++){const a=x0+ux*l*k,b=y0+uy*l*k,f={x0:a,y0:b,l,ux,uy,h,col,cx,cy,gone:0,side:1};
  if(![.15,.4,.6,.85].some(q=>{const p=a+ux*l*q,r=b+uy*l*q;return[-46,0,46].every(e=>!worldBlocked(p-uy*e,r+ux*e,R))})){out.push(null);continue}
  const X=[a,a+ux*l],Y=[b,b+uy*l];for(let i=Math.floor((Math.min(...X)-140)/SQ);i<=Math.floor((Math.max(...X)+140)/SQ);i++)for(let j=Math.floor((Math.min(...Y)-140)/SQ);j<=Math.floor((Math.max(...Y)+140)/SQ);j++){const q=i*65537+j;let L=grid.get(q);if(!L)grid.set(q,L=[]);L.push(f)}
  V.fences.push(f);out.push(f)}
 return out};
// ---------- people ----------
// how far into a vault someone is, 0 to 1: it begins a quarter of a second before the rail and ends as long after it.
// S: what the drawing code remembers about them (S.x, S.y: where they were a frame ago); a: the way they face
V.hop=(S,x,y,dt,a)=>{const L=at(x,y);let H=S.vt;if(!H){if(!L)return 0;H=S.vt={f:null,s:1,k:0,fw:1}}
 const vx=(x-S.x)/dt,vy=(y-S.y)/dt,v=Math.hypot(vx,vy);let to=0;
 if(!H.f&&L&&v>15)for(const f of L){if(f.gone)continue;const nx=-f.uy,ny=f.ux,d=(x-f.x0)*nx+(y-f.y0)*ny,vn=vx*nx+vy*ny;if(d*vn>=0||Math.abs(d)>Math.max(44,Math.abs(vn)*.25))continue;
   const q=-d/vn,s=(x+vx*q-f.x0)*f.ux+(y+vy*q-f.y0)*f.uy;if(s<-6||s>f.l+6)continue;
   H.f=H.o=f;H.s=d<0?-1:1;H.fw=(vx*Math.cos(a)+vy*Math.sin(a))/v;break}
 const f=H.f;if(f){const nx=-f.uy,ny=f.ux,d=(x-f.x0)*nx+(y-f.y0)*ny,vn=vx*nx+vy*ny,D=Math.max(44,Math.abs(vn)*.25),over=d*H.s<=0;
  if(f.gone||Math.abs(d)>D*1.3||vn*H.s>12||!over&&v<8)H.f=null;else to=Math.max(0,1-(d/D)**2)}   // turned back, or through
 H.k+=(to-H.k)*(1-Math.exp(-dt*30));return H.k<.01?H.k=0:H.k};
// nobody stops halfway: you come down on the side you were heading for
let was={x:0,y:0,s:1};
V.fenceTick=dt=>{if(driving||auto||salimCut||area!=='dharavi')return;const L=at(P.x,P.y);if(L)for(const f of L){if(f.gone)continue;const nx=-f.uy,ny=f.ux,d=(P.x-f.x0)*nx+(P.y-f.y0)*ny,s=(P.x-f.x0)*f.ux+(P.y-f.y0)*f.uy;if(Math.abs(d)>30||s<-10||s>f.l+10)continue;
   const m=(P.x-was.x)*nx+(P.y-was.y)*ny;if(Math.abs(m)>.4){was.s=m>0?1:-1;continue}
   for(const g of [was.s,-was.s]){const a=P.x+nx*g*170*dt,b=P.y+ny*g*170*dt;if(!blocked(a,b)){P.x=a;P.y=b;break}}break}
 was.x=P.x;was.y=P.y};
// ---------- knocking them down ----------
const fall=(f,side,vx,vy)=>{if(f.gone)return;f.gone=1;f.side=side;f.at=performance.now();const mx=f.x0+f.ux*f.l/2,my=f.y0+f.uy*f.l/2;V.rebuild(mx,my,Math.atan2(f.uy,f.ux),f.l/2*U+.06,f.cx,f.cy);
 for(let i=0;i<7;i++){const q=(i+.5)/7*f.l,k=.35+Math.random()*.7;DEBRIS.push({x:f.x0+f.ux*q,y:f.y0+f.uy*q,z:35+Math.random()*f.h*70,vx:vx*k+(Math.random()-.5)*160,vy:vy*k+(Math.random()-.5)*160,vz:120+Math.random()*260,ang:Math.random()*7,spin:(Math.random()-.5)*18,kind:'panel',col:f.col,w:34+Math.random()*30,h:5,at:performance.now()})}
 for(const q of [.2,.5,.8])V.dust(f.x0+f.ux*f.l*q+vx*.12,f.y0+f.uy*f.l*q+vy*.12,4,.24,[.42,.37,.27],.35,1.3)};
// a moving vehicle (l by w, facing a, going v metres a second): whatever fence is under it goes over
V.ram=(c,x,y,a,v,l,w)=>{if(area!=='dharavi'||salimCut)return;const ca=Math.cos(a),sa=Math.sin(a),hl=l/2,hw=w/2,e=(v<0?-1:1)*hl;let n=0;
 for(const L of new Set([at(x,y),at(x+ca*e,y+sa*e)]))if(L)for(const f of L){if(f.gone)continue;
   // the stretch, seen from the vehicle: does any of it lie inside?
   const px=f.x0-x,py=f.y0-y,ax=px*ca+py*sa,ay=-px*sa+py*ca,bx=f.ux*ca+f.uy*sa,by=-f.ux*sa+f.uy*ca;let s0=0,s1=f.l;
   for(const [p,d,h] of [[ax,bx,hl],[ay,by,hw]]){if(Math.abs(d)<1e-4){if(Math.abs(p)>h){s1=-1;break}continue}const q=(-h-p)/d,r=(h-p)/d;s0=Math.max(s0,Math.min(q,r));s1=Math.min(s1,Math.max(q,r))}
   if(s1<=s0)continue;const g=v*100,vx=ca*g,vy=sa*g;fall(f,-vx*f.uy+vy*f.ux<0?-1:1,vx,vy);n++}
 if(n){if(performance.now()-(c.fenceAt||-1e9)>250){c.fenceAt=performance.now();SHOTS.push({x0:x+ca*e,y0:y+sa*e,at:c.fenceAt,kind:'pow'});if(c===driving){rumble(140,.45,.3);hurtVehicle(c,2)}}if(c===driving)c.v0*=.93**n}};
{const b0=blastAt;blastAt=function(x0,y0,r,o){b0.apply(this,arguments);if(V.on&&area==='dharavi')for(const f of V.fences){if(f.gone)continue;const mx=f.x0+f.ux*f.l/2-x0,my=f.y0+f.uy*f.l/2-y0,d=Math.hypot(mx,my)||1;if(d<r*.95)fall(f,-mx*f.uy+my*f.ux<0?-1:1,mx/d*420,my/d*420)}}}
// what is left of one: the panel flat on the grass with a bent corner, and the stumps of its posts (g is turned along the fence)
V.fallen=(g,x,w,f)=>{const s=f.side,h=f.h,b=((f.x0*7+f.y0*3)%10+10)%10/10,k=.12+.10*b;g.mt('grille',8).col(f.col);g.quad([x+.05,.05,s*.12],[x+w-.05,.07,s*.12],[x+w-.05-k,.09+.22*b,s*(h+.02)],[x+.05+k,.31-.22*b,s*(h-.05)],0,0,w/.6,1);
 g.mt('white').col(f.col);for(const [q,m] of [[x,.8],[x+w,-.5]]){g.rod([q,0,0],[q,.14,s*.05],.045,5);g.rod([q,.14,s*.05],[q+m*.2,.10,s*h*.9],.040,5)}};
})();
