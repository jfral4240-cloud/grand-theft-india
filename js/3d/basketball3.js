// The 3D view, part 22: basketball in HOOPS PARK (the game: js/basketball.js; the menu, buttons and score board: js/basketboard.js).
// The boys' bodies follow the ball: the hands go to where the game says it is, so a dribble, a jump shot, a layup and a dunk are all
// the same few lines. In 3 on 3 the camera stands behind you and looks at the hoop, so up on the stick is always towards the rim; in
// 5 on 5 it stands on the side line like a television camera. Everybody not playing sits on the steps and has opinions.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,C=V.view,L=V.live,{bone,reach,legs,arms,hand,sm,M,POSES}={...V.POSE,POSES:V.POSES},cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,wrap=V.wrap;
const near=(x,y,m)=>{const c=V.cam.position;return Math.hypot(x*U-c.x,y*U-c.z)<m},SHIRT=['#2f7fd0','#d8432f'];
// ---------- who wears what: their own clothes at the hoop, a blue or a red shirt in a game ----------
BB_BOYS.forEach((b,i)=>{if(V.parkLooks.has(b.k))return;const q=b.look;V.parkLooks.set(b.k,{shirt:q.shirt,hair:q.hair,skin:V.sunTan(q.skin),seed:i*11.3+151,size:1,pat:q.pat||0,col2:q.col2,pants:q.pants,shoes:['#e8e6e0','#24262c','#c0392b','#2f5fa8'][i%4],wear:{hair:1,longhair:0,shirt:1,sleeveS:1,longsleeve:0,kurta:0,trousers:0,shorts:1,lungi:0,sandals:0,shoes:1,tache:0,beard:0,topi:0,cap:0}})});
const DR=new Map(),home=b=>{let d=DR.get(b.k);if(!d)DR.set(b.k,d=[{...V.parkLooks.get(b.k),size:b.size}]);return d},plain=b=>home(b)[0],kit=(b,t)=>home(b)[t+1]||(home(b)[t+1]={...home(b)[0],shirt:SHIRT[t],pat:0,col2:'#f4f1e6'});
let mine=null;const myKit=()=>{const p=V.playerLook();if(!mine||mine.of!==p)mine={...p,of:p,shirt:SHIRT[0],pat:0};return mine};
// ---------- the ball: pebbled orange, with its eight panels ----------
let orb=null;const orbMesh=()=>{if(orb)return orb;const w=256,h=128,cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d'),im=q.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=(j+.5)/h*Math.PI,u=(i+.5)/w*P2,x=-Math.cos(u)*Math.sin(v),y=Math.cos(v),z=Math.sin(u)*Math.sin(v),s=Math.min(Math.abs(y),Math.abs(x),Math.abs(Math.acos(cl(Math.abs(z),0,1))-.93)),k=sm(.020,.036,s),n=.93+.14*Math.random(),o=(j*w+i)*4;d[o]=mix(26,206*n,k);d[o+1]=mix(16,96*n,k);d[o+2]=mix(12,34*n,k);d[o+3]=255}
 q.putImageData(im,0,0);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=4;
 const m=V.mat({u:{uS:{value:t}},vs:'varying vec2 vUv;varying vec3 vN,vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fs:'uniform sampler2D uS;varying vec2 vUv;varying vec3 vN,vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW);vec3 c=texture2D(uS,vUv).rgb;gl_FragColor=vec4(fogIt(lit(c,n,vW,v,1.,.30,.05,0.),vW),1.);}'});
 orb=new T.Mesh(new T.SphereGeometry(1,28,20),m);orb.castShadow=true;orb.visible=false;V.scene.add(orb);return orb};
const R=.122,putOrb=(x,y,h,yaw=0,spin=0)=>{const m=orbMesh();m.visible=true;m.scale.setScalar(R);m.position.set(x*U,Math.max(R*.9,h),y*U);m.rotation.set(0,-yaw,-spin,'YZX')};
{const d0=V.draw;V.draw=function(){if(orb&&orb.visible&&!orbOn)orb.visible=false;orbOn=false;return d0.apply(this,arguments)}}let orbOn=false;
// ---------- the body ----------
const get=i=>[M[i*12+3],M[i*12+7],M[i*12+11]];
// where a point of the world is, seen from inside somebody's own body
const loc=(q,S,k,x,y,z)=>{const dx=(x-q.x)*U,dy=(y-q.y)*U,c=Math.cos(S.a),n=Math.sin(S.a);return[(dx*c+dy*n)/k,(z-(q.z||0))*U/k,(dy*c-dx*n)/k]};
const swing=S=>{const s=Math.sin(S.ph),w=(.42+.45*S.r)*S.k,e=.22+.10*S.k+1.15*S.r;arms([-s*w+.02,e+Math.max(0,-s)*.25*S.k,.07+.04*S.r],[s*w+.02,e+Math.max(0,s)*.25*S.k,-.07-.04*S.r])};
// down into the knees by d, feet w further apart, leaning by lean: what a ball player does with everything
const stance=(S,o,d,w,lean,tw=0,nod=0)=>{const a=get(11),b=get(14);M[7]-=d;bone(1,lean-.10*S.r,0,tw+Math.sin(S.ph)*.15*S.k);bone(2,-lean*.8+nod,0,(o.look||0)-tw*.7);const f=S.r>.55;reach(9,a[0],a[1],a[2]-w,1,.12,-.22,{toe:f});reach(12,b[0],b[1],b[2]+w,1,.12,.22,{toe:f});swing(S)};
// the hands on their way to where they should be: never a jump from one place to the next
const hands=(A,l,r)=>{const dt=V.dt;for(const [k,t,n] of [[3,l,'hl'],[6,r,'hr']]){const g=get(k+2),q=A[n]||(A[n]={w:0,p:g.slice()});if(t){if(q.w<.03)q.p=g.slice();const e=1-Math.exp(-dt*(t.k||26));for(let i=0;i<3;i++)q.p[i]+=(t.p[i]-q.p[i])*e}q.w+=((t?1:0)-q.w)*(1-Math.exp(-dt*(t?22:9)));if(q.w<.02)continue;
  const s=k===3?-1:1,o=t&&t.pole||q.pole||[0,-1,s*.8];if(t)q.pole=o;reach(k,mix(g[0],q.p[0],q.w),mix(g[1],q.p[1],q.w),mix(g[2],q.p[2],q.w),o[0],o[1],o[2],{sy:t&&t.up?.06*q.w:0});if(t&&t.to)hand(k+2,get(k+2),t.to)}};
const hang=(a=.12,b=-.38)=>legs([a,b,.05,0,-.45],[a-.16,b-.18,-.05,0,-.45]);
const UP=(x,y,z,s,to)=>({p:[x,y,z],pole:[.45,-.35,s*.9],up:1,to});
// the ball in two hands
const both=(B,w=.135,dy=-.02)=>[{p:[B[0]-.05,B[1]+dy,B[2]-w],pole:[0,-1,-.9],to:B},{p:[B[0]-.05,B[1]+dy,B[2]+w],pole:[0,-1,.9],to:B}];
// the shooting hand under the ball and the other one beside it
const cup=B=>[{p:[B[0]-.02,B[1]-.10,B[2]-.125],pole:[.5,-.5,-.6],up:1,to:B,k:40},{p:[B[0]-.07,B[1]-.155,B[2]+.02],pole:[.7,-.5,.45],up:1,to:B,k:40}];
const after=e=>{const k=1-sm(330,620,e);return k<.05?[null,null]:[UP(.20,1.62,-.20,-1),{p:[.30,1.84,.09],pole:[.6,-.4,.5],up:1,to:[.52,1.66,.08]}]};   // the wrist hangs after a shot
// what the hand really holds: in the air the ball sits on the fingers, however long the arm is
const onHand=(q,S,k,B,g=8,d=.165)=>{const w=get(g),v=[B[0]-w[0],B[1]-w[1],B[2]-w[2]],l=Math.hypot(...v);if(l<=d||!orb)return;const p=w.map((a,i)=>a+v[i]/l*d),c=Math.cos(S.a)*k,n=Math.sin(S.a)*k;orb.position.set(q.x*U+c*p[0]-n*p[2],q.z*U+p[1]*k,q.y*U+n*p[0]+c*p[2])};
const pose=(q,A,k,G2)=>(t,s,o,S)=>{const b=G2.ball,a=q.act,e=a?G2.clk-a.t0:0,has=b.st==='held'&&b.by===q.i,air=q.z>3,dt=V.dt,won=G2.phase==='won'||G2.phase==='over',B=loc(q,S,k,b.x,b.y,b.z),still=1-cl(S.k*1.4);
 if(a&&a.k==='stumble'){const T=a.ms||900,d=sm(0,190,e)*(1-sm(T-340,T,e));bone(0,.46*d,0,0,-.10*d,-.60*d);bone(1,.24*d,0,0);bone(2,-.42*d);legs([1.30*d,-.60*d,.24*d],[.95*d,-1.10*d,-.24*d]);reach(3,mix(.05,-.34,d),mix(.90,.15,d),-.24-.16*d,-.6,.2,-1);reach(6,mix(.05,-.30,d),mix(.90,.15,d),.24+.16*d,-.6,.2,1);A.hl=A.hr=null;return}   // on his backside
 if(won&&!air){if(q.team===G2.winner){POSES.cheer(t,s*3+q.i)}else{stance(S,o,.02,.03,-.10,0,-.40);hands(A,{p:[.10,1.02,-.24],pole:[-.3,-.2,-1],k:8},{p:[.10,1.02,.24],pole:[-.3,-.2,1],k:8})}return}
 let l=null,r=null;
 if(a&&(a.k==='shot'||a.k==='lay')){if(!a.done){const lay=a.k==='lay',dip=sm(0,150,e)*(1-sm(a.k==='lay'?130:230,a.k==='lay'?300:430,e));if(air){bone(1,.06);bone(2,.16);lay?legs([-.25,-.35,.04,0,-.5],[1.25,-1.55,-.04,0,-.2]):hang(.10,-.30)}else stance(S,o,.05+.15*dip,.03,-.14*dip,0,.12);[l,r]=cup(B);if(lay&&e>200)l={p:[.25,1.30,-.28]};hands(A,l,r);if(e>120)onHand(q,S,k,B)}
   else{if(air)hang();else stance(S,o,.06*(1-sm(0,300,G2.clk-a.done)),.03,-.04,0,.18);[l,r]=after(G2.clk-a.done);if(a.k==='lay')l=null;hands(A,l,r)}return}
 if(a&&a.k==='dunk'&&!a.fell){if(!a.done){const u=cl(e/a.T),w=sm(.10,.55,u);bone(0,-.10*w);bone(1,.10*w,0,.30*Math.sin(u*Math.PI));bone(2,.20);legs([.25+.75*w,-.5-1.15*w,.06,0,-.4],[-.35*w,-.45-.35*w,-.06,0,-.5]);const c=a.oop&&!has?[{p:[.16,1.88,-.10],pole:[.4,-.4,-1],up:1},{p:[.16,1.88,.12],pole:[.4,-.4,1],up:1}]:u<.34?both(B):[{p:[.22,1.25,-.46],pole:[0,-1,-1]},{p:[B[0]-.09,B[1]-.09,B[2]+.02],pole:[-.2,-.1,1],up:1,to:B,k:44}];hands(A,c[0],c[1]);if(has&&u>=.34)onHand(q,S,k,B)}
   else{const m=bbRim(q.team),d=Math.hypot(m.x-q.x,m.y-q.y)||1,g=loc(q,S,k,m.x-(m.x-q.x)/d*23,m.y-(m.y-q.y)/d*23,BB_RIM),w=Math.sin((G2.clk-a.done)/90)*.18;bone(0,.10+w*.4);bone(1,.05);bone(2,.10);legs([.95+w,-1.45,.16,0,-.3],[.60+w,-1.25,-.16,0,-.3]);hands(A,{p:[g[0]-.02,g[1]-.10,g[2]-.13],pole:[.3,-.3,-1],up:1,to:g,k:50},{p:[g[0]-.02,g[1]-.10,g[2]+.13],pole:[.3,-.3,1],up:1,to:g,k:50})}return}   // hanging on the rim
 if(air){hang(.16,-.55);bone(1,.05);bone(2,.22);const bl=b.st==='held'||b.st==='shot'&&G2.clk-b.t0<350,to=[.18+cl(B[0]*.25,0,.16),1.90,cl(B[2]*.3,-.12,.14)];if(a&&a.k==='dunk')hands(A,null,null);else if(bl)hands(A,{p:[.16,1.42,-.42],pole:[0,-1,-1]},UP(to[0],to[1],to[2]+.10,1));else hands(A,UP(to[0],1.88,to[2]-.13,-1),UP(to[0],1.88,to[2]+.13,1));if(has){const [m,n]=both(B);hands(A,m,n)}return}
 if(a&&a.k==='pass'&&e<330){stance(S,o,.05,.03,-.10);const x=mix(.34,.52,sm(0,90,e));hands(A,{p:[x,1.27,-.09],to:[x+.3,1.24,-.12],k:46},{p:[x,1.27,.09],to:[x+.3,1.24,.12],k:46});return}
 if(a&&a.k==='reach'){stance(S,o,.17,.07,-.34);const h=[cl(B[0]-.08,.25,.60),cl(B[1]+.05,.55,1.30),cl(B[2],-.45,.45)],f={p:h,pole:[0,-1,B[2]<0?-1:1],k:44};B[2]<0?hands(A,f,{p:[.10,1.08,.46]}):hands(A,{p:[.10,1.08,-.46]},f);return}
 if(a&&a.k==='cheer'){hands(A,null,{p:[.10,1.86,.30],pole:[-.2,-.2,1],up:1,k:12});o.fists=2;return}
 if(has){if(q.dr){const foe=bbOpp(q).some(p=>bbD(p,q)<190),d=(foe?.13:.07)*(1-S.r*.7),rt=B[2]>=0;stance(S,o,d,.05*still,-.11-.05*still,0,.06);const h={p:[B[0]-.05,cl(B[1]+.16,.80,1.16),B[2]],pole:[-.5,-.3,rt?1:-1],to:[B[0],Math.min(B[1],.7),B[2]],k:46},g=S.r<.5&&foe?{p:[.34,1.14,rt?-.30:.30],pole:[0,-1,rt?-1:1],k:12}:null;rt?hands(A,g,h):hands(A,h,g)}else{stance(S,o,.05,.03*still,-.06);const [m,n]=both(B);hands(A,m,n)}return}
 if(b.st==='pass'&&b.to===q.i){const d=Math.hypot(b.x-q.x,b.y-q.y),x=d<130?cl(B[0]-.12,.24,.46):.42,y=d<130?cl(B[1],1.0,1.6):1.28;stance(S,o,.06*still,.03*still,-.07);hands(A,{p:[x,y,-.13],k:30},{p:[x,y,.13],k:30});return}
 if(!q.i&&G2.callPop&&performance.now()-G2.callPop<900){hands(A,null,{p:[.08,1.90,.26],pole:[-.2,-.2,1],up:1,k:16});return}
 const live=G2.phase==='live'||G2.phase==='intro',def=q.team!==G2.off;
 if(live&&def&&b.st==='held'&&S.r<.55){const on=G2.man[q.i]===b.by&&bbD(q,b)<420,w=Math.sin(t*5+s)*.04;if(on){stance(S,o,.17,.09,-.20,0,.10);hands(A,{p:[.38,1.36+w,-.30],k:12},{p:[.32,.98-w,.42],k:12})}else{stance(S,o,.09,.06,-.12,0,.05);hands(A,{p:[.20,1.12+w,-.46],k:10},{p:[.20,1.12-w,.46],k:10})}return}
 if((b.st==='shot'||b.st==='loose')&&S.r<.5&&live){stance(S,o,.10,.06,-.08,0,.18);hands(A,{p:[.26,1.34,-.28],k:12},{p:[.26,1.34,.28],k:12});return}   // ready to go up
 if(live&&!def&&still>.4){stance(S,o,.05,.04,-.06);hands(A,{p:[.30,1.10,-.17],k:10},{p:[.30,1.10,.17],k:10});return}
 if(!live&&still>.5){hands(A,null,null);return}
 hands(A,null,null)};
const look3=(q,b)=>b&&b.x!=null?cl(wrap(Math.atan2(b.y-q.y,b.x-q.x)-q.ang),-1,1)*.75:0;
const show=(key,q,D,G2,o)=>{const A=V.actState(key),k=V.dress(D).sc;V.man(key,q.x,q.y,q.ang,D,{plain:1,strafe:1,abs:1,h:q.z>0?q.z*U:0,look:look3(q,G2.ball),act:pose(q,A,k,G2),...o})};
const on=()=>!!BBG&&area==='dharavi'&&!driving&&!V.filming;
{const p0=L.player;L.player=()=>{if(!on()){p0();return}show(P,BBG.pl[0],myKit(),BBG,{first:1,fine:1,fade:1})}}
// ---------- the net swings, the shot glows ----------
const netAt=(r,k,rim)=>{const N=12,cx=r.x+0,cy=r.y,j=rim?0:Math.sin(k*Math.PI),a=(1-k)*.9;for(let i=0;i<N;i++){const u=i/N*P2,v=(i+.5)/N*P2,rr=(y)=>23*(1-.42*y)*(1+j*.55*Math.sin(y*Math.PI)),dz=.45*(1-j*.35);let px=cx+Math.cos(u)*23,py=cy+Math.sin(u)*23,ph=3.05;for(let m=1;m<=3;m++){const y=m/3,w=m%2?v:u,x1=cx+Math.cos(w)*rr(y),y1=cy+Math.sin(w)*rr(y),h=3.05-dz*y;V.streak(px,py,ph,x1,y1,h,.008,[1.1,1.08,1.0],a,0,1);px=x1;py=y1;ph=h}}};
const trail=(b,col,n=9)=>{const t=(BBG.clk-b.t0)/1000;for(let i=1;i<=n;i++){const s=t-i*.032;if(s<0)break;V.puff(2,b.x0+b.vx*s,b.y0+b.vy*s,(b.z0+b.vz*s-BB_GR*s*s/2)*U,.17*(1-i/(n+3)),col,.5*(1-i/(n+1)))}};
const shade=(x,y,z)=>{const g=Math.max(.10,.34-z/1500);V.disc(x,y,11+z*.012,`rgba(0,0,0,${g})`)};
// ---------- on the steps ----------
const sitting=(k,D,i,out,say,t)=>{const s=bbSeat(i,out),step=s.step,h=(1.17-(step+1)*.39),A=V.actState(k),loud=say&&performance.now()-say.at<2500;V.man(k,s.x,s.y,Math.PI/2,D,{h:Math.max(0,h),abs:1,pose:'sit',seat:.42,far:60,nod:out&&!loud?-.22:0,act:(t2,s2)=>{if(loud){reach(6,.34,1.10+Math.sin(t2*9)*.06,.24,0,-1,.8);reach(3,.30,1.02+Math.cos(t2*8)*.05,-.24,0,-1,-.8)}else if(!out&&BBG&&BBG.net&&!BBG.net.rim&&performance.now()-BBG.net.at<1500){const c=Math.abs(Math.sin(t2*14+i))*.07;reach(3,.32,1.18,-.02-c,0,-1,-1);reach(6,.32,1.18,.02+c,0,-1,1)}else if(out&&i%2===0){reach(3,.20,1.18,-.05,.2,-1,-.6);reach(6,.20,1.18,.05,.2,-1,.6)}}});   // clapping, arguing, or chin in hands
 return s};
// ---------- everything that moves, once a frame ----------
L.ball5=t=>{if(area!=='dharavi'||V.filming||!HOOPS.on)return;const mid=HOOPS.mid;if(!near(mid.x,mid.y,Math.min(170,V.q.far*.6)))return;const now=performance.now();
 if(!BBG){if(!near(BB_WARM.x,BB_WARM.y,V.q.far*.45)&&!near(BB_WARM.x,BB_WARM.y,45))return;const w=bbWarm(t),b=w.ball;putOrb(b.x,b.y,b.z*U,0,t*5);orbOn=true;shade(b.x,b.y,b.z);if(w.swish>=0)netAt(BB_RIMS[1],w.swish/.3);
  for(const q of w.list){const key=q.b.k,D=plain(q.b),k=V.dress(D).sc,A=V.actState(key),f=q.act&&q.act[0],u=q.act&&q.act[1];V.man(key,q.x,q.y,q.ang,D,{plain:1,abs:1,h:f==='shot'&&u>.45?Math.sin(cl((u-.45)/.5)*Math.PI)*.14:f==='follow'?Math.sin(cl((u+.30)/.5)*Math.PI)*.14:0,look:cl(wrap(Math.atan2(b.y-q.y,b.x-q.x)-q.ang),-1,1)*.7,act:f?(t2,s,o,S)=>{const B=loc({x:q.x,y:q.y,z:0},S,k,b.x,b.y,b.z);if(f==='shot'){stance(S,o,.12*sm(0,.25,u)*(1-sm(.3,.5,u)),.03,-.04,0,.1);const [l,r]=u>.3?cup(B):both(B);hands(A,l,r)}else if(f==='follow'){const [l,r]=after(u*1000*.6);hands(A,l,r)}else if(f==='pass')hands(A,{p:[.5,1.27,-.09],k:40},{p:[.5,1.27,.09],k:40});else{const [l,r]=both(B);hands(A,l,r)}}:(t2,s,o,S)=>{stance(S,o,.03,.03,-.04);hands(A,null,null)}})}return}
 const G2=BBG,b=G2.ball;AQ_HOOPS.filter(k=>!BB_BOYS.some(q=>q.k===k)).forEach((k,i)=>sitting(k,V.parkLooks.get(k),i,0,null,t));
 G2.outs.forEach((q,i)=>{const s=sitting(q.k,plain(BB_BOYS.find(p=>p.k===q.k)),i,1,q.say,t);q.x=s.x;q.y=s.y;if(q.say&&now-q.say.at<2500)V.tag(s.x,s.y,2.0,q.say.text,{size:16,col:'#fff4d6',bg:'rgba(18,13,8,.90)',edge:'#b8903f',far:60})});
 const back=b.st==='shot'||b.st==='held'?-1:1;putOrb(b.x,b.y,b.z*U,Math.atan2(b.vy||0,b.vx||1),(b.spin||0)*back*.6);orbOn=true;shade(b.x,b.y,b.z);
 if(b.st==='shot'){if(b.green&&b.from===0)trail(b,G2.hot>=3?[1.9,.6,.12]:[.25,1.5,.65],G2.hot>=3?14:9);else if(b.from===0&&G2.last)trail(b,[1.3,1.0,.4],8)}
 const n=G2.net;if(n&&now-n.at<360)netAt(n.r,(now-n.at)/360,n.rim);
 bbMarks();const over=G2.phase==='over',film=G2.lb>.4||G2.phase==='won';
 for(const q of G2.pl){const z=q.z*U;if(q.i){show(q.k,q,kit(q.b,q.team),G2,{fine:near(q.x,q.y,14),far:120});if(!over&&!film){const man=G2.phase==='live'&&G2.off===1&&G2.man[0]===q.i;V.tag(q.x,q.y,1.98*q.size+z,q.name,{size:man?16:14,col:man?'#ffe14d':q.team?'#ffb3a4':'#a8d4ff',far:60})}
   if(q.say&&now-q.say.at<2500&&(!film||G2.phase==='won'))V.tag(q.x,q.y,2.28*q.size+z,q.say.text,{size:17,col:'#fff4d6',bg:'rgba(18,13,8,.90)',edge:q.team?'#d8432f':'#2f7fd0',far:60})}
  else if(!over&&!film){G.strokeStyle='rgba(255,225,77,.85)';G.lineWidth=5;G.beginPath();G.arc(q.x,q.y,30,0,7);G.stroke();V.tag(q.x,q.y,2.05+z,'▼',{size:18,col:'#ffe14d',far:60})}}
 if(b.st==='loose'&&G2.phase==='live'&&b.z<40&&!film)V.tag(b.x,b.y,.55,'▼',{size:20,col:'#ffe14d',far:60});
 if(G2.phase==='won'&&G2.winner===0&&Math.random()<.6){const h=G2.pl[G2.hero],a=Math.random()*P2,r=60+Math.random()*340,c=[[1.6,.25,.15],[1.7,1.35,.25],[.3,1.5,.7],[.3,.8,1.8],[1.7,.5,1.3]][Math.floor(Math.random()*5)];V.fleck({x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r,h:4.4,vh:-.6,g:.8,drag:1.2,vx:Math.random()-.5,vy:Math.random()-.5,life:3000,r:.045,grow:0,c:c.map(v=>v*.6),a:1})}};
// ---------- the cameras ----------
// One camera that glides from one place to the next (K), so that nothing ever jumps. Up on the stick is always away from it
const K={at:null,x:0,y:0,h:0,tx:0,ty:0,th:0,f:50,k:5};
V.bbYaw=()=>BBG&&BBG.mode===5?-Math.PI/2:0;
const want=(G2,now)=>{const p=G2.pl[0],b=G2.ball,r=bbRim(G2.off),m=HOOPS.mid,five=G2.mode===5,ph=G2.phase;
 if(ph==='intro'){const u=sm(0,1,(now-G2.startAt)/2300),e=play(G2,p,b,r,m,five),a=five?mix(.9,Math.PI/2,u):mix(2.3,Math.PI,u);return{x:mix(m.x+Math.cos(a)*1250+(five?0:500),e.x,u),y:mix(m.y+Math.sin(a)*1100,e.y,u),h:mix(1.5,e.h,u),tx:mix(r.x-200,e.tx,u),ty:mix(r.y,e.ty,u),th:mix(2.4,e.th,u),f:mix(42,e.f,u),k:60}}
 if(ph==='won'||ph==='over'){const h=G2.pl[G2.hero],e=(now-G2.wonAt)/1000,q=ph==='over'?m:h;if(K.won!==G2){K.won=G2;K.a=freest(G2,h,five?Math.PI/2:Math.PI)}const a=K.a+(e-1.5)*.10,d=ph==='over'?900:mix(420,330,sm(0,3,e));return{x:q.x+Math.cos(a)*d,y:q.y+Math.sin(a)*d,h:ph==='over'?3.6:mix(1.9,1.25,sm(0,3,e)),tx:q.x,ty:q.y,th:ph==='over'?1.2:1.32,f:46,k:ph==='over'?2.4:4}}
 const a=p.act;if(a&&a.k==='dunk'&&(!a.done||G2.clk-a.done<420)){const s=r.s,o=p.y>=r.y?1:-1;return{x:r.x+s*330,y:r.y+(five?1:o)*250,h:1.35,tx:mix(p.x,r.x,.6),ty:mix(p.y,r.y,.6),th:mix(1.6,2.55,cl(p.z/80)),f:52,k:five?9:8}}
 if(G2.last&&b.st==='shot'&&b.from===0){const u=cl((G2.clk-b.t0)/b.T),d=Math.hypot(r.x-p.x,r.y-p.y)||1,ux=(r.x-p.x)/d,uy=(r.y-p.y)/d;return{x:p.x-ux*mix(260,120,u)-uy*70,y:p.y-uy*mix(260,120,u)+ux*70,h:mix(1.7,2.0,u),tx:mix(b.x,r.x,.35+.4*u),ty:mix(b.y,r.y,.35+.4*u),th:mix(b.z*U,3.0,.4),f:mix(50,36,u),k:7}}
 const R=G2.re;if(R&&R.kind==='check'&&ph==='dead'&&R.step!=='fetch'&&(R.top===0||R.def===0)&&bbD(G2.pl[R.top],G2.pl[R.def])<420){const a=G2.pl[R.top],d=G2.pl[R.def],x=(a.x+d.x)/2,y=(a.y+d.y)/2;return{x:a.x-400,y:y+290,h:2.35,tx:x+60,ty:y-30,th:1.15,f:50,k:3.6}}   // the check, from the side, so that you see the ball go there and back
 return play(G2,p,b,r,m,five)};
// from which side nobody stands in front of him, as near as possible to where the camera is now
const freest=(G2,h,a0)=>{let b=a0,bs=-1;for(let i=0;i<14;i++){const a=a0+(i%2?-1:1)*Math.ceil(i/2)*.42;let s=1;for(const o of G2.pl){if(o===h)continue;const dx=o.x-h.x,dy=o.y-h.y,f=dx*Math.cos(a)+dy*Math.sin(a),w=Math.abs(dy*Math.cos(a)-dx*Math.sin(a));if(f>-10&&f<470&&w<75)s-=.5*(1-w/75)+.3}s-=i*.02;if(s>bs){bs=s;b=a}}return b};
// while you play: you, the ball and the hoop all in the picture (wing: how far back it takes to have somebody out wide in it too)
const play=(G2,p,b,r,m,five)=>{const bx=b.x??p.x,by=b.y??p.y,sh=b.st==='shot'?.10:0;
 if(five){const q=r.s*-1,inb=G2.re&&G2.re.kind==='in'||b.inb||Math.abs(bx-p.x)>800,rx=inb?p.x:r.x,far=inb?1700:1150,lo=Math.max(Math.min(p.x,bx,rx)-130,p.x-far),hi=Math.min(Math.max(p.x,bx,rx)+130,p.x+far),x=cl((lo+hi)/2*.8+p.x*.2,HOOPS.court.x+420,HOOPS.court.x+HOOPS.court.w-420),y=Math.min(p.y*.55+m.y*.45+1130,-1500),wide=Math.max(hi-x,x-lo,420),d=Math.hypot(y-(p.y*.4+m.y*.6),500);
  return{x,y,h:mix(5.2,6.3,cl((p.y-m.y)/700)),tx:x+q*30,ty:mix(m.y,p.y,.42)-60,th:.55+sh,f:cl(2*Math.atan(wide/d/V.cam.aspect)*180/Math.PI,42,60),k:4.2}}
 const g=G2.off===1&&G2.man[0]!=null?G2.pl[G2.man[0]]:p,sp=bbSpot(),rear=Math.min(p.x,bx,g.x,sp?sp.x:1e9),df=G2.off===1,y=mix(p.y,m.y,.30)*(df?.52:.72)+by*(df?.34:.14)+g.y*.14,wing=(X,Y)=>X-(Math.abs(Y-y)+110)/.80,x=Math.max(m.x-900,Math.min(p.x-570,rear-450,wing(bx,by),wing(g.x,g.y))),top=cl((p.x-(m.x+500))/900);return{x,y,h:mix(3.15,3.7,top),tx:mix(p.x,r.x,.60),ty:mix(mix(p.y,by,.25),r.y,.45),th:mix(1.55,1.25,top)+sh,f:52,k:5}};
const shot=()=>{const G2=BBG;if(!G2)return;const now=performance.now(),w=want(G2,now),dt=V.real;if(K.of!==G2){K.of=G2;K.at=null}
 if(!K.at){Object.assign(K,w);K.at=now}else{K.r=(K.r??5)+(w.k-(K.r??5))*(1-Math.exp(-dt*6));const e=1-Math.exp(-dt*(w.k>30?w.k:K.r));for(const i of ['x','y','h','tx','ty','th','f'])K[i]+=(w[i]-K[i])*e}
 let sx=0,sy=0,sh=G2.shake;if(sh&&now-sh.at<sh.ms){const e=(now-sh.at)/1000,a=sh.amp*(1-(now-sh.at)/sh.ms)**2;sx=Math.sin(e*57)*a*.7;sy=Math.sin(e*71+1)*a*.006}
 V.lookFrom(K.x+sx,K.y,Math.max(.4,K.h+sy),K.tx+sx*.5,K.ty,K.th+sy*.6,K.f,0)};
{const d0=V.direct;V.direct=()=>{d0();if(bbPlaying()&&!salimCut){if(C.shot!==shot)C.shot=shot;V.rate=BBG.scale}else if(C.shot===shot){C.shot=null;K.of=null;C.yaw=dir;C.pitch=-.14;V.snap()}}}
// ---------- the mouse and the right stick have nothing to look at here; the buttons play ----------
const busy=()=>bbPlaying()&&!paused&&!salimCut&&call.phase!=='talk'&&!inChapter();
{const l0=V.look;V.look=(dx,dy)=>{if(!busy())l0(dx,dy)}}
{const s0=V.strike;V.strike=()=>{if(busy())bbPress();else s0()}}
{const d0=V.pointerDown;V.pointerDown=(e,px,py)=>{if(!busy())return d0(e,px,py);const m=V.lockd();if(!m&&(e.pointerType!=='mouse'||px>W-GAP-46&&py<GAP+46||cheatHit(px,py)||cheatsOpen||joyHit(px,py)))return false;if(e.button===2)bbAlt();else if(e.button===0)bbPress();return true}}
{const h0=V.hasGun;V.hasGun=()=>!bbPlaying()&&h0()}
{const f0=V.facing;V.facing=()=>!bbPlaying()&&f0()}
})();
