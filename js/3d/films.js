// The 3D view, part 28: the two films. The boat trip to and from Moti Tapu (js/island.js) and the train blowing up
// (js/derail.js) keep their clocks, their words and their endings; what you see is the real boat leaving the real jetty,
// the real island, and the very street the coaches come up in.
(()=>{const V=V3,T=THREE,U=V.U,C=V.view,P2=Math.PI*2,H2=Math.PI/2,L=V.live,{reach,bone,gait}=V.POSE,cl=V.cl,mix=V.mix,sm=V.sm,I=ISL;
// ---------- the film look: letterbox, vignette, cuts to black, over the whole window ----------
const edge=()=>({l:-ox/S-1,t:-oy/S-1,w:c.width/S+2,h:c.height/S+2});
const look=(cut,white=0)=>{const e=edge(),g=x.createRadialGradient(640,360,300,640,360,Math.hypot(e.w,e.h)*.58);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(8,4,0,.55)');x.fillStyle=g;x.fillRect(e.l,e.t,e.w,e.h);if(white>0)V.wash(`rgba(255,246,226,${cl(white)})`);
 rect(e.l,e.t,e.w,78-e.t,'#000');rect(e.l,H-78,e.w,e.t+e.h-(H-78),'#000');if(cut>0)V.wash(`rgba(0,0,0,${cl(cut)})`)};
const skip=()=>label(usingPad?'CREATE: SKIP':keyOrTap('X: SKIP','TAP: SKIP'),W-GAP,H-28,13,'rgba(255,244,214,.45)','right');
const say=(s,a)=>{if(a<=0)return;x.save();x.globalAlpha=cl(a)*.85;label(s,GAP*2,H-78-28,18,'#fff4d6','left');x.restore()};
// films are shot at sundown, or in the last blue light when it is already dark out
const minute=()=>typeof darkness==='function'&&darkness(gameMin)>.45?1137:1066;
// the open world round a spot, as if you stood there
const there=(a,b,fn)=>{const ar=area,px=P.x,py=P.y;area='dharavi';P.x=a;P.y=b;try{return fn()}finally{area=ar;P.x=px;P.y=py}};
const street=()=>{V.outdoors();V.block=V.blockStreet;V.roof=null;V.floorAt=null;V.walls=null;V.jolt=0;V.u.uIndoor.value=0;V.groundVisible(true);V.cityVisible(true);V.sky.visible=true};
const cityOn=ms=>{const p=V.cam.position;V.city(p.x,p.z);V.ground(p.x*100,p.z*100,0);V.paintGround(ms*.45);V.paintCity(ms*.55)};
const shake=k=>{if(k<=0)return;const p=V.cam.position,t=performance.now()/1000;p.x+=Math.sin(t*71)*k;p.y+=Math.sin(t*83+1)*k;p.z+=Math.sin(t*67+2)*k;V.cam.rotation.z+=Math.sin(t*59)*k*.12};
// ---------- the boat ----------
const BL=CREW_BOAT.l,ME={},BU={};
const seat=(b,lx,lz)=>({x:b.x+Math.cos(b.a)*lx*100-Math.sin(b.a)*lz*100,y:b.y+Math.sin(b.a)*lx*100+Math.cos(b.a)*lz*100,h:(V.seaH||0)+.27+(b.h||0)+Math.sin(V.time*1.5)*.05+lx*Math.sin(b.p||0)-lz*Math.sin(b.r||0)});
const boat=(b,t,o={})=>{V.record(()=>L.boatTop(b.x,b.y,b.a,BL,CREW_BOAT.name,{pitch:b.p||0,roll:b.r||0,h:b.h||0}));const k=o.k??1;if(k>.05){V.wake(b.x,b.y,b.a,BL,BL*.3,k,t);const h=V.seaH||0,ca=Math.cos(b.a),sa=Math.sin(b.a);
  for(let i=0;i<16;i++){const q=(t*1.9+i*.37)%1,s=i%2?1:-1,fx=BL*(.36-q*.10),w=(.12+q*.95)*(1+.3*rnd(i))*100*s;V.puff(0,b.x+ca*fx-sa*w,b.y+sa*fx+ca*w,h+.15+k*(q*1.0-q*q*1.15),.10+.22*q,[.86,.92,.94],.55*(1-q)*k,{seed:i*1.3,rot:i+t})}   // spray off the bow
  for(let i=0;i<10;i++){const q=(t*.7+i/10)%1;V.puff(0,b.x-ca*(BL*.46+q*260)+(rnd(i)-.5)*40,b.y-sa*(BL*.46+q*260)+(rnd(i+3)-.5)*40,h+.12+.18*Math.sin(q*3.1),.35+q*.5,[.86,.92,.94],.62*(1-q)*k,{seed:i*2.1,rot:i+t*2})}}
 if(o.crew!==false){const w=Math.sin(t*2.3)*.03,p=seat(b,2.35,-.42),q=seat(b,3.05,.40),wind={h:0,abs:1,plain:1};
  V.man(ME,p.x,p.y,b.a+.10,V.playerLook(),{...wind,h:p.h,first:1,fine:1,act:(e,s)=>{gait(0,0,0);bone(1,-.05+w);bone(2,.04);reach(6,.30,1.10,.30,0,-1,.7);bone(9,.12);bone(12,-.10)}});
  V.man(BU,q.x,q.y,b.a-.12,V.LOOK.bunty,{...wind,h:q.h,first:1,fine:1,act:(e,s)=>{gait(0,0,0);bone(1,-.04-w);if(o.point)reach(6,.52,1.40+.02*Math.sin(e*2),.14,0,-1,.5);else reach(6,.26,1.0,.24,0,-1,.8);reach(3,-.12,.98,-.22,-.4,0,-1);bone(9,-.10);bone(12,.14)}})}};
const gulls=(t,cx,cy,n,h0)=>{for(let i=0;i<n;i++){const a=t*(.10+.06*rnd(i))*(i%2?1:-1)+i*2.1,r=700+rnd(i+3)*1500,X=cx+Math.cos(a)*r+t*40,Y=cy+Math.sin(a)*r*.7,h=h0+rnd(i+1)*7+Math.sin(t*.5+i)*1.1,yaw=a+(i%2?H2:-H2),g=.10+.5*Math.sin(t*7.5+i)*(Math.sin(t*.4+i*2)>0?1:.15),k=i%2?.2:-.2;V.thing('gull',X,Y,h,yaw,{k:1.5,roll:k});V.thing('gullw',X,Y,h,yaw,{k:1.5,roll:k-g});V.thing('gullw',X,Y,h,yaw,{k:1.5,sz:-1,roll:k+g})}};
V.filmKit={edge,shake,there,street,cityOn,gulls};   // the title uses them too (js/3d/title3.js)
// ---------- the trip: each shot sets the scene, points the camera and says what moves ----------
const lite=dt=>{const m=minute();V.daylight(m,dt);V.fx.exposure=m>1100?1.35:1.05};
const sea=(t,dt,draw)=>{lite(dt);V.picture(t,{ahead:2200,live:q=>{V.clearTags();V.isleLight();V.isleLive(q);draw(q);V.propsEnd()}})};
const onSea=()=>{V.showIsle();V.isleGroup().visible=true};
const away=u=>u*u*(1.6-.6*u);   // pulling away: slowly at first
// Worli, from ahead of the bow: the jetty, the village and the towers falling behind the two of you
const shotJetty=(tt,u,t,dt)=>{street();const s=away(u)*2700,b={x:CREW_BOAT.x+Math.sin(u*1.3)*120*u,y:CREW_BOAT.y+s,a:CREW_BOAT.ang-.10*u,p:.035*sm(u*2),r:Math.sin(tt*1.4)*.03},d=mix(8.2,13.5,sm(u))*100,sd=mix(-300,-640,sm(u));
 V.lookFrom(b.x+Math.cos(b.a)*d-Math.sin(b.a)*sd,b.y+Math.sin(b.a)*d+Math.cos(b.a)*sd,mix(1.7,4.6,sm(u)),b.x+Math.cos(b.a)*120,b.y+Math.sin(b.a)*120,mix(1.55,2.3,u),mix(44,50,u),.012*Math.sin(tt));
 cityOn(8);lite(dt);const p=V.cam.position;there(p.x*100,p.z*100,()=>V.wide(()=>V.picture(t,{live:q=>{boat(b,q,{k:sm(u*2.2)});gulls(q,b.x,b.y-1500,7,8);V.liveStreet(q)}})))};
// out at sea, side on, the skyline and the Sea Link catching the last of the sun
const shotSea=(tt,u,t,dt)=>{onSea();const b={x:I.c.x+mix(17200,15200,u),y:I.c.y-1700+mix(300,0,u),a:Math.PI+.06,p:.05+Math.sin(tt*1.7)*.022,r:Math.sin(tt*1.2)*.045},k=sm(u);
 V.lookFrom(b.x-mix(250,760,k),b.y+mix(1080,1500,k),mix(1.25,2.7,k)+Math.sin(tt*1.1)*.07,b.x+mix(40,420,k),b.y,mix(1.75,3.1,k),mix(42,46,k),.02*Math.sin(tt*1.1));
 sea(t,dt,q=>{boat(b,q);gulls(q,b.x+1500,b.y-900,8,5)})};
// Moti Tapu against the sun, from over the bow and then up
const shotIsle=(tt,u,t,dt)=>{onSea();const k=sm(u),b={x:mix(I.mid+9800,I.mid+3300,Math.pow(u,.85)),y:mix(I.end+2300,I.end+1150,u),a:Math.PI+.17,p:.05+Math.sin(tt*1.7)*.02,r:Math.sin(tt*1.2)*.04};
 V.lookFrom(b.x+mix(1150,2900,k),b.y+mix(430,560,k),mix(1.75,9.5,k*k*.6+k*.4),mix(b.x-600,I.c.x+900,.55+.45*k),mix(b.y-200,I.c.y+700,.55+.45*k),mix(2.4,4.6,k),mix(40,44,k));
 sea(t,dt,q=>{boat(b,q,{point:1});gulls(q,I.c.x+2500,I.end,8,7)})};
// leaving the island again: the jetty and the lights falling behind
const shotLeave=(tt,u,t,dt)=>{onSea();const s=away(u)*2500,b={x:I.boat.x+s,y:I.boat.y+Math.sin(u*1.2)*260*u,a:I.boat.ang+.16*u,p:.035*sm(u*2),r:Math.sin(tt*1.4)*.03},d=mix(860,1500,sm(u)),sd=mix(300,520,sm(u));
 V.lookFrom(b.x+Math.cos(b.a)*d-Math.sin(b.a)*sd,b.y+Math.sin(b.a)*d+Math.cos(b.a)*sd,mix(1.7,4.2,sm(u)),b.x+Math.cos(b.a)*100,b.y+Math.sin(b.a)*100-60,mix(1.6,2.6,u),mix(44,50,u),.012*Math.sin(tt));
 sea(t,dt,q=>{boat(b,q,{k:sm(u*2.2)});gulls(q,b.x-1500,b.y,7,7)})};
// home: over the stern, the city coming up ahead
const shotHome=(tt,u,t,dt)=>{onSea();const b={x:I.c.x+mix(13000,20500,u),y:I.c.y-mix(1500,4200,u),a:-.34,p:.05+Math.sin(tt*1.7)*.022,r:Math.sin(tt*1.2)*.045},k=sm(u);
 V.lookFrom(b.x-Math.cos(b.a)*mix(1150,1900,k)-Math.sin(b.a)*mix(-420,-180,k),b.y-Math.sin(b.a)*mix(1150,1900,k)+Math.cos(b.a)*mix(-420,-180,k),mix(2.1,6.4,k),b.x+Math.cos(b.a)*1500,b.y+Math.sin(b.a)*1500,mix(2.4,3.3,k),mix(48,40,k));
 sea(t,dt,q=>{boat(b,q,{point:u>.4});gulls(q,b.x+1300,b.y,8,6)})};
const trip=now=>{const v=voyage,out=v.to==='island';V.frameIn();
 if(!v.ready3){V.clear();V.wash('#000');x.restore();if(v.ready3===undefined){v.ready3=0;return true}V.isleBuild(1e9);v.ready3=1;v.at=performance.now();return true}   // everything the film needs is built behind the first black frame
 const shots=VOY[v.to],len=voyLen(v),T0=(performance.now()-v.at)/1000;if(T0>=len){endVoyage();V.snap();C.yaw=dir;C.pitch=-.10;house(now);return true}
 let s=0,a=0;while(s<shots.length-1&&T0>a+shots[s]){a+=shots[s];s++}const tt=T0-a,u=tt/shots[s],t=now/1000,dt=V.dt;V.filming=true;V.dirty=true;
 try{(out?[shotJetty,shotSea,shotIsle]:[shotLeave,shotHome])[s](tt,u,t,dt);if(!out)there(BUNTY_BERTH.x,BUNTY_BERTH.y-120,()=>V.settle(7))}finally{V.filming=false}   // on the way back the city gets ready in the meantime
 V.clear();const cut=Math.min(tt/.35,(shots[s]-tt)/.35);look(Math.max(1-cut,s===0?1-T0/.8:0,(T0-(len-.8))/.8));
 if(s===0)say(out?'WORLI KOLIWADA':'MOTI TAPU',Math.min((tt-.5)/.5,(shots[0]-tt-.3)/.4));
 if(out&&s===1)say('THE ARABIAN SEA',Math.min((u-.12)/.12,(.95-u)/.12));
 const title=(cx,cy,big,small,q)=>{if(q<=0)return;x.save();x.globalAlpha=cl(q);x.shadowColor='rgba(20,8,0,.75)';x.shadowBlur=18;label(big,cx,cy,72,'#ffe7a8');const r=230*sm(q);rect(cx-r,cy+18,r*2,3,'#f1d58a');label(small,cx,cy+52,22,'#fff4d6');x.restore()};
 if(out&&s===2)title(410,206,'MOTI TAPU','SYNDICATE TERRITORY',Math.min((u-.32)/.16,(.98-u)/.1));if(!out&&s===1)title(640,226,'WORLI DOCK','BACK TO THE CITY',Math.min((u-.28)/.2,(1-u)/.15));
 if(T0>1&&T0<len-.8)skip();x.restore();return true};
// ---------- the train blowing up ----------
const blast=(X,Y,h,r,k,seed=0)=>{if(k<0||k>1)return;const g=1-Math.pow(1-Math.min(1,k*4.2),3),a=k<.35?1:1-(k-.35)/.65,hot=Math.max(0,1-k*2.4);for(let i=0;i<26;i++){const q=rnd(i+seed)*P2,e=(rnd(i+seed+.3)-.35)*1.5,d=r*g*(.30+.70*rnd(i+seed+.6)),c=Math.cos(e);V.puff(1,X+Math.cos(q)*c*d*100,Y+Math.sin(q)*c*d*100,h+Math.sin(e)*d+k*r*.35,r*(.34+.30*rnd(i*3+seed))*(.6+.6*g),[4.6+4*hot,1.7+4.4*hot-k*1.1,.4+2.6*hot-k*.3],a,{seed:i+seed,rot:q+k*2})}
 for(let i=0;i<24;i++){const q=rnd(i*5+seed)*P2,w=cl((k-.10)*3.2)*(1-Math.max(0,(k-.7)/.3)),d=r*(.5+g*.8)*(.4+.7*rnd(i+seed));V.puff(0,X+Math.cos(q)*d*100,Y+Math.sin(q)*d*100,h+r*(.2+k*1.1)*(.4+rnd(i*7+seed)),r*(.45+.65*k)*(.7+.5*rnd(i)),[.07,.06,.052],.8*w,{seed:i*2+seed,rot:q+k})}
 V.puff(2,X,Y,h,r*3.4,[2.2,1.1,.4],.55*Math.pow(1-k,1.5));if(k<.10)V.puff(2,X,Y,h,r*2.6,[16,13,8],1-k*10)};
const sparks=(X,Y,h,s,n,v,seed,gr=5.2)=>{if(s<0)return;for(let i=0;i<n;i++){const l=.7+rnd(i+seed)*1.3;if(s>l)continue;const a=rnd(i*3+seed)*P2,w=v*(.35+.9*rnd(i*5+seed)),up=v*(.25+.9*rnd(i*7+seed)),f=q=>[X+Math.cos(a)*w*q*100,Y+Math.sin(a)*w*q*100,h+up*q-gr*q*q],p=f(s),o=f(Math.max(0,s-.035));if(p[2]<.03)continue;V.streak(o[0],o[1],o[2],p[0],p[1],p[2],.016+.012*rnd(i),[7,3.4,.9],1-s/l,1)}};
// 1. down the aisle, on the floor in front of the thing itself
const FEAR=new Map(),aisle=(d,tt,u,t)=>{const M=CAB.h/2,X0=1240,e=1-Math.pow(1-Math.min(1,u/.74),2),bx=X0+470-e*430,by=M+Math.sin(e*5)*13,near2=Math.abs(bx-X0);
 V.coachFilm(d.L,{speed:1,tick:()=>{},shot:()=>{V.lookFrom(X0-mix(150,95,sm(u)),M+mix(46,22,u),mix(.62,.30,sm(u)),bx+mix(120,30,u),by,mix(.75,.42,sm(u)),mix(58,52,u),.05*Math.sin(tt*6)*.3);shake(.006)},people:(s,q)=>{
   for(const p of [...s.people,...s.walkers]){const g=p.vendor?routinePos(p,0):p,dx=g.x-bx,ad=Math.abs(dx);if(Math.abs(g.x-X0)>1100)continue;if(ad<70&&Math.abs(g.y-M)<80&&g.x<X0+40)continue;let o=FEAR.get(p);if(!o)FEAR.set(p,o={plain:1,s:rnd(g.x)});const f=cl((u-.08-ad*.0002)/.24),aw=Math.sign(dx)||1,sit=p.sit&&f<.5;const a2=mix(g.ang||0,Math.atan2(M-g.y,-dx),f);
    o.pose=sit?'sit':undefined;o.seat=.465;o.act=(e2,s2)=>{if(sit)return;const w=.5+.5*Math.sin(e2*13+o.s*9);bone(0,.0,0,0,-.05*f,-.16*f);bone(1,.24*f,0,(o.s-.5)*.5*f);bone(2,-.10*f,(o.s-.5)*.6*f);if(f>.05){reach(3,.24,mix(.95,1.42+.07*w,f),-.20,0,-1,-1);reach(6,.24,mix(.95,1.46-.07*w,f),.20,0,-1,1);reach(9,.18*f,.085,-.13,1,0,-.2);reach(12,-.22*f,.085,.13,1,0,.2)}};
    V.man(p,g.x+(sit?-Math.cos(g.ang)*9:aw*f*46),cl(g.y,80,CAB.h-80),a2,p,o)}
   const z=.06,sp=e*17;V.thing('h_'+(d.id==='c4'?'c4':d.id),bx,by,z,H2+.4,{roll:u<.74?sp:Math.sin(tt*8)*.05,k:1.5});
   for(let i=0;i<10;i++){const a=rnd(i+Math.floor(t*40))*P2,r=2+rnd(i*3+Math.floor(t*40))*9;V.streak(bx,by,z+.07,bx+Math.cos(a)*r,by+Math.sin(a)*r,z+.07+.10*rnd(i+Math.floor(t*31)),.0032,[8,5,2],.9,1)}V.puff(2,bx,by,z+.09,.20+.05*Math.sin(t*50),[5,2.6,.8],.9);V.lampPt(bx,by,.30,2.6,4.2,2.2,.7);for(let i=0;i<9;i++){const k=(t*.9+i/9)%1;V.puff(0,bx+(i%3-1)*3+k*22,by+Math.sin(i*2)*5,z+.08+k*.62,.03+k*.13,[.5,.49,.47],.42*(1-k),{seed:i,rot:i+t})}
   if(u>.80){const k=(u-.80)/.20;V.puff(2,bx,by,.4,.5+k*5,[12,8,3.6],k);V.lampPt(bx,by,.6,12,30*k,20*k,9*k)}},over:()=>{const w=u>.86?(u-.86)/.14:0;look(Math.max(0,1-tt/.25),w*w);if(tt>.6)skip()}},t)};
// 2. the tunnel, from the other track, running back in front of the train
const TW=8.6,TH=5.7,arc=(n=14)=>{const p=[];for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);p.push([TW/2+Math.cos(a)*TW/2,2.2+Math.sin(a)*(TH-2.2)])}return p},SG=9;
const ring=(A,B,D,N)=>{A.ao(.55,.8).mt('concrete').col('#8f877a');A.quad([0,-.6,0],[SG,-.6,0],[SG,2.2,0],[0,2.2,0],0,0,SG/3,1);A.quad([SG,-.6,TW],[0,-.6,TW],[0,2.2,TW],[SG,2.2,TW],0,0,SG/3,1);const q=arc();for(let i=0;i<q.length-1;i++){const [z0,y0]=q[i],[z1,y1]=q[i+1];V.inFace(A,[[0,y0,z0],[SG,y0,z0],[SG,y1,z1],[0,y1,z1]],[0,-(y0+y1)/2+1.8,TW/2-(z0+z1)/2],0,i*.25,SG/3,i*.25+.25,.55,.55)}
 A.mt('concrete').col('#6e675c');for(const s of [0,1])A.box(0,-.6,s?TW-.22:0,.45,2.2,s?TW:.22,'nsewt');for(let i=0;i<q.length-1;i++){const [z0,y0]=q[i],[z1,y1]=q[i+1],k=.955,f=(z,y)=>[TW/2+(z-TW/2)*k,1.9+(y-1.9)*k];const a=f(z0,y0),b=f(z1,y1);V.inFace(A,[[0,a[1],a[0]],[.45,a[1],a[0]],[.45,b[1],b[0]],[0,b[1],b[0]]],[0,-(y0+y1)/2+1.8,TW/2-(z0+z1)/2],0,0,.2,.2,.7,.7);for(const xx of [0,.45])V.inFace(A,[[xx,y0,z0],[xx,y1,z1],[xx,b[1],b[0]],[xx,a[1],a[0]]],[xx?1:-1,0,0],0,0,.2,.2,.6,.6)}
 A.ao(.8).mt('rock').col('#6a6258');A.flat(0,0,SG,TW,-.58,.9);for(const c0 of [2.15,TW-2.15]){A.mt('concrete').col('#7c766a');for(let i=0;i<SG/.75;i++)A.box(.2+i*.75,-.58,c0-1.15,.45+i*.75,-.46,c0+1.15,'nsewt');for(const s of [-.74,.74]){A.mt('steel',6,200).col('#a8a49a');A.box(0,-.46,c0+s-.035,SG,-.32,c0+s+.035,'nst')}}
 B.ao(1);for(const [y,r,cc] of [[1.5,.035,'#1d1f22'],[1.62,.025,'#4a2c22'],[1.74,.035,'#24262a']]){B.mt('white',3,60).col(cc);B.rod([0,y,.09],[SG,y,.09],r,5);B.rod([0,y,TW-.09],[SG,y,TW-.09],r,5)}
 for(const s of [0,1]){A.mt('white',3,90).col('#2a2c2f');const zz=s?TW-.12:.12;A.box(4.1,2.45,Math.min(zz,s?TW:0),4.9,2.62,Math.max(zz,s?TW:0),'nsewtb');N.mt('white',7,255).col('#ffe0a0');N.box(4.16,2.47,s?TW-.15:.12,4.84,2.60,s?TW-.12:.15,'nsb');N.mt('white',7,24).col('#d8a860');N.ao(1);N.quad(s?[6.2,1.2,TW-.004]:[2.8,1.2,.004],s?[2.8,1.2,TW-.004]:[6.2,1.2,.004],s?[2.8,3.0,TW-.12]:[6.2,3.0,.12],s?[6.2,3.0,TW-.12]:[2.8,3.0,.12])}};
const TUN={name:'dctunnel',w:15000,h:TW*100,H:TH,t:0,sun:false,exp:1.25,size:26,cx:7500,cy:TW*50,day:[[.050,.048,.046],[.040,.036,.032]],night:[[.050,.048,.046],[.040,.036,.032]],block:()=>false,build:(A,B)=>{A.mt('white').col('#000');A.box(-3,-1,-1,-2.9,8,TW+1);A.box(153,-1,-1,153.1,8,TW+1);B.mt('white').col('#000');B.box(-3,8,-2,153,8.1,TW+2)},lamps:()=>{},key:()=>({x:7700,y:TW*50-60,h:5.0,fov:150})};
const tunnel=(d,tt,u,t)=>{const BT=.62,k=tt-BT,bang=k>0,X0=7500,zc=(TW-2.15)*100,CLp=V.rail3.CL*100,v=k>0?Math.max(4,22-k*13):22,run=d.run=(d.run||0)+v*V.dt,cx=X0+560,hit=X0-CLp*1.5;
 V.roomScene('dctunnel',TUN,{film:()=>{const f=k>0&&k<.18?.85*(1-k/.18):0,cut=Math.min(tt/.22,(DC_SHOTS[1]-tt)/.26);look(1-cut,f);skip()},live:q=>{
   const o=run%SG;for(let i=-1;i<16;i++){const x0=(i*SG-o)*100+1500;V.many('dcring',ring,x0,0);for(const s of [0,1]){V.puff(2,x0+450,s?TW*100-24:24,2.5,.5,[1.7,1.25,.65],.8);if(Math.abs(x0+450-X0-100)<1500&&s)V.lampPt(x0+450,TW*100-90,2.4,5.6,3.4,2.6,1.5)}}
   // the nose and four coaches; the second one goes up and the others ride into each other
   const s2=bang?k:0,co=(i,x,y,h,yaw,roll,pitch,burnt)=>V.prop('dcc'+d.col+i+(burnt?'b':''),V.rail3.coach3(d.col,burnt),x,y,h,yaw,{roll,pitch});const nz=X0+Math.min(160,s2*70);
   V.prop('dcn'+d.col,V.rail3.nose3(d.col,`${d.L} LINE`,1),nz,zc-Math.min(60,s2*30),0,-Math.min(.14,s2*.07),{roll:Math.sin(t*9)*.006});co(0,nz-Math.cos(Math.min(.14,s2*.07))*CLp,zc-Math.min(60,s2*30)+Math.sin(Math.min(.14,s2*.07))*CLp,0,-Math.min(.14,s2*.07),Math.sin(t*9)*.006,0);
   const lift=bang?Math.min(2.0,s2*3.6-s2*s2*1.2):0;co(1,X0-CLp*2-20,zc-Math.min(170,s2*150),lift,-Math.min(.42,s2*.5),-Math.min(.95,s2*1.0),Math.min(.30,s2*.55),bang);
   co(2,X0-CLp*3-40+Math.min(150,s2*170),zc+Math.min(40,s2*60)-30*Math.min(1,s2),Math.min(.9,s2*.9),Math.min(.30,s2*.4),Math.min(.35,s2*.4),-Math.min(.16,s2*.2));co(3,X0-CLp*4-60+Math.min(260,s2*240),zc,0,-Math.min(.10,s2*.12),0,0);
   for(const s of [-80,80]){V.puff(2,nz+60,zc+s,.52,.42,[3,2.8,2.3],.9);V.streak(nz+70,zc+s,.52,nz+900,zc+s*1.5,-.2,1.1,[1,.93,.78],.05,0)}V.lampPt(nz+230,zc,1.0,11,7,6.5,5.4);
   if(bang){dcBoom('tunnel',120);const c0=k<.5?1:Math.max(0,1-(k-.5)/1.7);V.lampPt(hit,zc-160,2.0,30,26*c0,13*c0,4.4*c0);V.lampPt(hit+700+Math.min(700,k*600),TW*50,2.6,17,14*c0,6.4*c0,1.9*c0);blast(hit,zc-60,1.7,3.6,k/2.2,3);blast(hit+420+Math.min(620,k*560),TW*50-60,2.0,3.0,(k-.10)/1.9,17);blast(hit-500,zc-40,1.8,2.8,(k-.2)/1.8,31);sparks(hit,zc-150,1.6,k,70,11,5);sparks(hit+500,zc-140,1.2,k-.25,46,8,71);
    for(let i=0;i<26;i++){const a=rnd(i*3)*P2,w=3+rnd(i*5)*9,up=2+rnd(i*7)*5,X=hit+Math.cos(a)*w*k*100+k*260,Y=zc-120+Math.sin(a)*w*k*55,h=1.4+up*k-4.9*k*k;if(h<-.5||Y<20||Y>TW*100-20)continue;V.thing(i%4?'d_panel':'d_glass',X,Y,h,a,{roll:k*(5+rnd(i)*9),pitch:k*(4+rnd(i+1)*9),sx:.25+rnd(i)*.6,sz:.2+rnd(i+2)*.5,col:i%3?'#8a8f92':d.col,col2:'#4a4e50'})}}
   for(let i=0;i<12;i++){const q=rnd(i+Math.floor(t*22)),X=X0-CLp*4+q*3400;V.streak(X,zc-104,-.3,X-60-140*rnd(i),zc-108-rnd(i+q)*40,-.3+rnd(i*3+q)*.5,.010,[6,4,1.6],.7*(rnd(i+Math.floor(t*9))<.4?1:0),1)}},
  tick:()=>{C.shot=()=>{const e=sm(tt/DC_SHOTS[1]),w=bang?Math.min(1,k*.9):0;V.lookFrom(cx+mix(330,470,e)+w*150,mix(205,150,e),mix(1.05,1.6,e),X0-mix(420,700,e),zc-mix(70,120,e),mix(1.45,1.9,e),mix(56,50,e),.02*Math.sin(tt*7)-.05*w);shake(bang?Math.max(.004,.11*Math.exp(-k*2.2)):.010)}}},t)};
// 3. the street over it, where the wreck will lie
const spotFor=w=>{let best=null;for(let i=0;i<72;i++){const a=i*2.399,d=[2100,2600,3200,1700][i%4],X=w.x+Math.cos(a)*d,Y=w.y+Math.sin(a)*d,h=[1.7,2.6,4.6][Math.floor(i/4)%3];if(V.heightAt(X,Y)>h-.6||V.cellAt(X,Y)&&h<3)continue;let ok=0,n=0;for(const [tx,th] of [[0,1.5],[0,7],[600,2.5],[-600,2.5]]){const ex=w.x+Math.cos(w.ang)*tx,ey=w.y+Math.sin(w.ang)*tx;let clear=1;for(let q=.03;q<.86;q+=.02)if(h+(th-h)*q<V.heightAt(X+(ex-X)*q,Y+(ey-Y)*q)+.15){clear=0;break}ok+=clear*(tx?1:2);n++}const side=Math.abs(Math.sin(a-w.ang)),s=ok*2+side*2.4-h*.22-Math.abs(d-2300)/1500+rnd(i)*.1;if(!best||s>best.s)best={s,x:X,y:Y,h}}return best||{x:w.x+2200,y:w.y+900,h:6}};
const crack=(w,k,seed)=>V.record(()=>{const r=V.rec;r.keepDark=1;for(let i=0;i<11;i++){const a=i/11*P2+rnd(i+seed),l=(260+rnd(i*3+seed)*900)*k;let X=w.x,Y=w.y;r.strokeStyle='rgba(12,9,7,.95)';r.lineWidth=26*(1-.5*rnd(i))*k;r.lineCap='round';r.beginPath();r.moveTo(X,Y);for(let j=1;j<=6;j++){const b=a+(rnd(i*7+j+seed)-.5)*.9;X+=Math.cos(b)*l/6;Y+=Math.sin(b)*l/6*.7;r.lineTo(X,Y)}r.stroke()}r.keepDark=0});
const burst=(d,tt,u,t,dt)=>{const w=WRECKS[WRECKS.length-1];if(!w)return look(1);const BT=.75,k=tt-BT,bang=k>0,cam=d.cam||(d.cam=spotFor(w));street();
 // up out of the ground, over, and down where it will lie
 const R1=1.15,F1=2.15,up=k<=0?-5:k<R1?-5+(9.5+5)*Math.sin(k/R1*H2):k<F1?9.5-(9.85)*Math.pow((k-R1)/(F1-R1),2):-.35,land=cl((k-F1)/.25),tip=k<=0?1.15:k<F1?mix(1.15,0,sm(k/F1)):0,yaw=w.ang+(k<F1?(1-cl(k/F1))*-.9:0),rl=k<F1?.12+(1-cl(k/F1))*1.4:.12,look1=k<=0?1.2:mix(1.2,Math.max(2.2,Math.min(8.5,up+1.5)),sm(k*1.8));d.lk=d.lk===undefined?1.2:d.lk+(look1-d.lk)*(1-Math.exp(-dt*7));
 V.lookFrom(cam.x,cam.y,cam.h,w.x,w.y,d.lk,58);shake(bang?.10*Math.exp(-k*1.7)+(k>F1?.12*Math.exp(-(k-F1)*5):0):tt>.3?.012:0);cityOn(9);V.daylight(gameMin,dt);V.fx.exposure=1.05;
 there(w.x,w.y,()=>V.wide(()=>V.picture(t,{live:q=>{const ca=Math.cos(w.ang),sa=Math.sin(w.ang);
   if(tt>.3&&k<.15)crack(w,cl((tt-.3)/.45),w.seed);if(tt>.35&&!bang)for(let i=0;i<16;i++){const e=(tt*2.2+i/16)%1;V.puff(0,w.x+(rnd(i+w.seed)-.5)*1500,w.y+(rnd(i*3+w.seed)-.5)*700,.1+e*1.6,.18+e*.5,[.42,.37,.30],.55*(1-e),{seed:i,rot:i})}
   if(bang){dcBoom('street',300);const g=cl(k/.55);V.record(()=>{const r=V.rec;r.keepDark=1;r.save();r.translate(w.x,w.y);r.rotate(w.ang);for(const [a,b,col] of [[3150,520,'#4e4236'],[3000,450,'#241c17'],[2800,380,'#120e0c']]){r.fillStyle=col;r.beginPath();for(let i=0;i<=46;i++){const v=i/46*P2,z=(.94+.12*rnd(w.seed+(i%46)*1.9))*(.25+.75*g);r[i?'lineTo':'moveTo'](Math.cos(v)*a*z,Math.sin(v)*b*z)}r.fill()}r.restore();r.keepDark=0});
    V.prop('co'+w.seed+1,(A,B)=>V.wreckCoach(A,B,w.col,true),w.x,w.y,up,yaw,{roll:rl,pitch:tip});
    for(const [o,da,i] of [[-1,.35,0],[1,-.45,2]]){const e=sm((k-.25)/1.1),lx=o*1900,ly=o*260;V.prop('co'+w.seed+i,(A,B)=>V.wreckCoach(A,B,w.col,false),w.x+ca*lx-sa*ly,w.y+sa*lx+ca*ly,-.35-4.2*(1-e)+Math.sin(e*Math.PI)*1.3,w.ang+da,{roll:o*.42*e,pitch:o*.05+(1-e)*o*-.30})}
    blast(w.x,w.y,1.4,8.5,k/2.7,w.seed);blast(w.x+ca*900,w.y+sa*900,1.2,5,(k-.18)/2.2,w.seed+9);blast(w.x-ca*900,w.y-sa*900,1.2,5,(k-.30)/2.2,w.seed+21);sparks(w.x,w.y,1.5,k,90,15,w.seed);const c0=Math.max(0,1-k/2.6);V.light(w.x,w.y,34,16*c0,7.6*c0,2.4*c0);if(k>.3)V.fire(w.x+Math.cos(yaw)*300,w.y+Math.sin(yaw)*300,up+2.6,2.2,q,3,cl(k));
    for(let i=0;i<64;i++){const a=rnd(i*3+w.seed)*P2,v=2+rnd(i*5+w.seed)*11,vu=8+rnd(i*7+w.seed)*11,X=w.x+Math.cos(a)*v*k*100,Y=w.y+Math.sin(a)*v*k*100;let h=.2+vu*k-4.9*k*k;const down=h<.08;if(down)h=.08;const tf=down?vu/4.9:k,z=.35+rnd(i+w.seed)*1.1;V.thing('d_panel',down?w.x+Math.cos(a)*v*tf*100:X,down?w.y+Math.sin(a)*v*tf*100:Y,h,a,{roll:down?.1:k*(3+rnd(i)*7),pitch:down?.06:k*(2+rnd(i+1)*7),sx:z,sy:10,sz:z*.7,col:i%4?'#4a453e':'#8a8274',col2:'#5a5048'})}
    for(let i=0;i<44;i++){const a=i/44*P2,r=300+k*1500*(1-k*.10),f=Math.max(0,1-k/3.0);V.puff(0,w.x+Math.cos(a)*r,w.y+Math.sin(a)*r,.6+k*.9,1.3+k*1.9,[.44,.38,.30],.55*f*cl(k*6),{seed:i*1.7,rot:a+k})}
    if(land>0&&land<1)for(let i=0;i<20;i++){const a=i/20*P2;V.puff(0,w.x+Math.cos(a)*(500+land*500),w.y+Math.sin(a)*(260+land*300),.4+land,1.2+land,[.40,.35,.28],.6*(1-land),{seed:i})}}
   V.liveStreet(q)}})));
 V.clear();const cut=Math.min(tt/.25,(DC_SHOTS[2]-tt)/.3);look(1-cut,bang&&k<.2?.9*(1-k/.2):0);skip();x.restore()};
// 4. the card
const card=(d,tt)=>{V.clear();V.wash('#050505');const a=cl(Math.min(tt/.4,(DC_SHOTS[3]-tt)/.4));x.save();x.globalAlpha=a;rect(640-220,300,440,6,d.col);label(`THE ${d.L} LINE`,640,360,46,'#f4efe2');label('CLOSED',640,430,64+Math.max(0,1-tt/.25)*40,'#ff4a3a');rect(640-220,462,440,6,d.col);x.restore();x.restore()};
const crash=now=>{const d=derailCut,w=WRECKS[WRECKS.length-1],len=dcLen();let T0=(performance.now()-d.at)/1000;if(T0>=len){C.shot=null;endDerailCut();house(now);return true}
 let s=0,a=0;while(s<DC_SHOTS.length-1&&T0>a+DC_SHOTS[s]){a+=DC_SHOTS[s];s++}const tt=T0-a,u=tt/DC_SHOTS[s],t=now/1000;V.dirty=true;
 let left=0;if(w&&s<3){V.filming=true;left=there(w.x,w.y,()=>V.settle(s===2&&!d.go?50:7));V.filming=false}   // the street gets built while the first two shots play
 if(s===2&&!d.go){if(left>0&&performance.now()-(d.held=d.held||performance.now())<9000){d.at=performance.now()-(a+.001)*1000;V.frameIn();V.clear();V.wash('#000');x.restore();return true}d.go=1;d.at=performance.now()-a*1000;V.frameIn();V.clear();V.wash('#000');x.restore();return true}
 V.filming=true;try{if(s===0)aisle(d,tt,u,now);else if(s===1)tunnel(d,tt,u,now);else if(s===2){V.frameIn();burst(d,tt,u,t,V.dt)}else{V.frameIn();card(d,tt)}}finally{V.filming=false}return true};
Object.assign(V.filmKit,{look,skip,blast,sparks,sea,onSea,lite});   // and the call centre's film (js/3d/naag3.js)
V.film=now=>{try{return derailCut?crash(now):voyage?trip(now):ngCut&&V.ngFilm?V.ngFilm(now):false}catch(e){V.filming=false;V.lastErr=e;console.error(e);V.noFilm=1;C.shot=null;return false}};
})();
