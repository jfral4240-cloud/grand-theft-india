// The 3D view, part 29: taking out the Naag at SAFE-NET GLOBAL (js/naag.js). The four guard posts round the block, the
// money and the C4 on Vicky's desk, the film of the place blowing up, and what is left of it: black windows, a hole in
// the roof, smoke, and the crew's banner where the sign was.
(()=>{const V=V3,U=V.U,C=V.view,P2=Math.PI*2,H2=Math.PI/2,L=V.live,{reach,bone,propAt}=V.POSE,cl=V.cl,mix=V.mix,sm=V.sm,F=V.filmKit,near=(x,y,m)=>{const c=V.cam.position;return Math.hypot(x*U-c.x,y*U-c.z)<m};
// ---------- a flag in the wind: green with a snake (the Naag) or red with a gold sun (Moti Tapu) ----------
const flag=(B,x,y,z,w,h,ours)=>{B.push(x,y,z,0);const n=10,f=(u,v,d)=>{B.E=8+Math.round(200*u/w);return B.vert(u,v,d,0,0,1,u/2,v/2,1)};B.mt('cloth',5,0).col(ours?'#b8321f':'#1f6a34');const o=B.v;for(let i=0;i<=n;i++){f(w*i/n,0,0);f(w*i/n,h,0)}for(let i=0;i<n;i++){const k=o+i*2;B.tri(k,k+2,k+3);B.tri(k,k+3,k+1)}
 for(const d of [-.008,.008]){B.mt('cloth',5,0).col(ours?'#f2c218':'#e8d24a');const q=B.v;if(ours){f(w*.46,h/2,d);for(let i=0;i<=14;i++)f(w*.46+Math.cos(i/14*P2)*h*.27,h/2+Math.sin(i/14*P2)*h*.27,d);for(let i=1;i<=14;i++)d>0?B.tri(q,q+i,q+i+1):B.tri(q,q+i+1,q+i)}
  else{const m=16,mid=i=>[w*(.12+.70*i/m),h*(.5+.20*Math.sin(i*.85))];for(let i=0;i<=m;i++){const [a,b]=mid(i),t=i>m-3?.10:.055;f(a,b-h*t,d);f(a,b+h*t,d)}for(let i=0;i<m;i++){const k=q+i*2;if(d>0){B.tri(k,k+2,k+3);B.tri(k,k+3,k+1)}else{B.tri(k,k+3,k+2);B.tri(k,k+1,k+3)}}}}B.E=0;B.pop()};
// ---------- a guard post: x is out to the front, z along the sandbags ----------
const post=(q,done,ours)=>(A,B)=>{const hw=q.hw*U;let n=q.i*31;
 A.ao(.85).mt('beach').col('#8a7450');A.box(-.9,0,-hw,1.25,.015,hw,'t');A.ao(1);
 for(const [f0,s0,f1,s1] of NG_BAGS(q)){const a0=f0*U,b0=s0*U,a1=f1*U,b1=s1*U,al=a1-a0>b1-b0,len=al?a1-a0:b1-b0,m=Math.max(2,Math.round(len/.36));for(let l=0;l<4;l++)for(let i=0;i<m-(l%2);i++){n++;if(done&&rnd(n*3.1)<.16+.2*l)continue;const u=(i+.5+(l%2)*.5)*len/m,x=al?a0+u:(a0+a1)/2,z=al?(b0+b1)/2:b0+u,j=done?(rnd(n)-.5)*.5:(rnd(n)-.5)*.10;A.push(x+(rnd(n+5)-.5)*(done?.3:.03),.12+l*.20,z,(al?0:H2)+j);A.mt('sack').col(['#d8c090','#c8b080','#cdb888'][n%3]);A.ao(.62+.1*l,1);A.ball(0,0,0,.20,.115,.145,9,6,.10,1,.05);A.pop()}
  if(done)for(let i=0;i<3;i++){n++;A.push((a0+a1)/2+.35+rnd(n)*.5,.09,mix(b0,b1,rnd(n+2)),rnd(n)*3);A.mt('sack').col('#c8b080');A.ball(0,0,0,.20,.09,.15,9,6,.1,1,.05);A.pop()}}A.ao(1);
 // the tarpaulin on its poles; once the post is down it hangs from two of them
 const w=Math.min(.74,hw-.1),top=done?1.5:2.25;for(const [a,b,h] of [[-.66,-w,top],[-.66,w,2.2],[.36,-w,done?.8:2.35],[.36,w,2.3]]){A.mt('wood').col('#a88a5a');A.rod([a,0,b],[a,h,b],.032,6)}
 B.mt('tarp').col(done?'#4a5a48':ours?'#a83a2a':'#3a6a48');const e=[[-.86,top,-w-.15],[-.86,2.18,w+.15],[.56,2.28,w+.15],[.56,done?.75:2.33,-w-.15]];B.quad(e[0],e[1],e[2],e[3]);B.quad(e[3],e[2],e[1],e[0]);
 A.mt('wood',3,30).col('#8a643e');A.box(-.56,0,.30,-.18,.36,.68,'nsewt');A.mt('white',6,60).col('#2a3a2e');A.box(-.52,.36,.36,-.24,.46,.60,'nsewt');A.mt('white',3,120).col('#2f6a9a');A.cyl(-.30,0,-.42,.15,.13,.36,12,1);   // an ammunition crate, a plastic stool
 A.mt('rust').col('#8a5a3a');A.cyl(-.15,0,-w-.05,.17,.17,.5,12,1);
 // the flagpole
 const fx=q.flag[0]*U,fz=q.flag[1]*U;if(done&&!ours){A.mt('white',6,150).col('#c8ccd0');A.rod([fx,.05,fz],[fx+2.6,.10,fz+.5],.035,7);B.mt('cloth',3,10).col('#1c4a28');for(let i=0;i<4;i++){const a=fx+1.2+i*.34,y=.06+.05*(i%2);B.quad([a,y,fz+.1],[a,y+.02,fz+1.0],[a+.36,.07,fz+1.05],[a+.36,.09-.05*(i%2)+.03,fz+.15]);B.quad([a+.36,.12,fz+.15],[a+.36,.07,fz+1.05],[a,y+.02,fz+1.0],[a,y,fz+.1])}}
 else{A.mt('white',6,150).col('#c8ccd0');A.rod([fx,0,fz],[fx,4.3,fz],.035,8);A.ball(fx,4.34,fz,.06,.06,.06,8,6);flag(B,fx+.03,3.35,fz,1.45,.88,ours);A.mt('concrete').col('#b8b0a0');A.cyl(fx,0,fz,.16,.13,.18,10,1)}};
// ---------- the ruin, laid over the building (js/3d/places2.js): metres from its north-west corner ----------
const DX=(CALLC.door.x-CALLC.x)*U,CW3=CALLC.w*U,CH3=CALLC.h*U;
const ruin=banner=>(A,B)=>{let n=0;const nf=(x0,y0,x1,y1,z)=>[[x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z]];   // facing the road
 const blk=(g,p,c)=>{g.mt('white',0,4).col(c);g.quad(...p)};
 for(let f=0;f<3;f++)for(let i=0;i<8;i++){n++;const x0=.12+i*2.72,x1=x0+2.64,y0=3.76+f*3,y1=y0+2.68;blk(A,nf(x0,y0,x1,y1,-.03),'#070605');
   for(let k=0;k<7;k++){const u=rnd(n*9+k),bt=k%2,X=mix(x0,x1,u),h=.25+rnd(n+k*3)*.7,s=.16+rnd(k+n)*.22;A.mt('glass',3,120).col('#7a8f98');bt?A.t3([X+s,y0,-.05],[X-s,y0,-.05],[X+(rnd(k)-.5)*.3,y0+h,-.05]):A.t3([X-s,y1,-.05],[X+s,y1,-.05],[X+(rnd(k)-.5)*.3,y1-h*.8,-.05])}   // teeth of glass left in the frames
   if(rnd(n*1.7)<.8){const h=1.1+rnd(n)*1.7,m=mix(x0,x1,.35+.3*rnd(n*3));A.mt('white',0,3).col('#17120f');A.quad([x1-.1,y1-.1,-.135],[x0+.1,y1-.1,-.135],[m-.45,Math.min(12.7,y1+h),-.135],[m+.45,Math.min(12.7,y1+h),-.135])}}   // soot up the wall above
 for(const [X,s] of [[-.03,-1],[CW3+.03,1]])for(let f=0;f<3;f++)for(let i=0;i<4;i++){n++;if(rnd(n*2.3)<.3)continue;const z0=.3+i*3.1,z1=z0+2.9,y0=3.76+f*3,y1=y0+2.68,p=s<0?[[X,y0,z0],[X,y0,z1],[X,y1,z1],[X,y1,z0]]:[[X,y0,z1],[X,y0,z0],[X,y1,z0],[X,y1,z1]];blk(A,p,'#090706');const Y=X+s*.11,h=y1+1.0+rnd(n)*1.4,q=s<0?[[Y,y1-.1,z0+.1],[Y,y1-.1,z1-.1],[Y,h,(z0+z1)/2+.4],[Y,h,(z0+z1)/2-.4]]:[[Y,y1-.1,z1-.1],[Y,y1-.1,z0+.1],[Y,h,(z0+z1)/2-.4],[Y,h,(z0+z1)/2+.4]];blk(A,q,'#191411')}
 blk(A,nf(DX-3.4,.02,DX+3.4,3.5,-.05),'#1a1512');if(banner){B.mt('white',0,3).col('#0a0807');B.box(DX-1.5,.02,-.30,DX+1.5,2.75,-.262,'n');for(const [a,b,c2,d] of [[-1.75,.55,1.75,1.05],[-1.75,1.75,1.75,1.25],[-1.7,2.25,1.7,2.35]]){B.mt('wood').col('#b08a58');B.quad([DX+c2,d-.13,-.36],[DX+a,b-.13,-.36],[DX+a,b+.13,-.36],[DX+c2,d+.13,-.36])}}   // the doors, boarded up since
 A.mt('white',0,5).col('#1a1411');A.box(DX-5.62,3.86,-.30,DX+5.62,6.12,-.17,'nsewtb');if(banner){B.mt('white').col('#d8c8a0');for(const s of [-1,1])B.rod([DX+s*5.0,12.6,-.2],[DX+s*4.75,6.5,-.40],.015,4);V.board(B,DX,5.6,-.40,-H2,9.7,1.9,'MOTI TAPU TERRITORY',{bg:'#9a2418',fg:'#ffe7a8',lit:150})}
 else for(const [i,l] of [...'SFENTGLOL'].entries())V.board(A,DX+4.6-i*1.15,4.7+.2*(rnd(i)-.5),-.31,-H2,.7,.9,l,{plain:1,fg:'#4a4038',weight:'bold',lit:0});
 for(const [a,b,w,h] of NG_HOLE){const X=(a-CALLC.x)*U,Z=(b-CALLC.y)*U;for(const [z,c,y] of [[1.35,'#241c17',12.03],[1,'#070504',12.05]]){A.mt('white',0,3).col(c);const m=20,p=[];for(let i=0;i<m;i++){const g=i/m*P2,r=(.82+.3*rnd(i*1.7+a))*z;p.push([X+Math.cos(g)*w*U*r,y,Z+Math.sin(g)*h*U*r])}for(let i=0;i<m;i++)A.t3([X,y,Z],p[(i+1)%m],p[i])}}
 for(let i=0;i<70;i++){n++;const x=.4+rnd(n*3)*(CW3-.8),z=-.35-Math.pow(rnd(n*5),1.6)*2.6,s=.07+rnd(n*7)*.24;if(Math.abs(x-DX)<.9&&z>-1.4)continue;A.push(x,0,z,rnd(n)*6);if(i%4===3){A.mt('glass',3,150).col('#9ab4c0');A.box(-s*.8,.004,-s*.6,s*.8,.012,s*.6,'t')}else{A.mt('concrete').col(['#8a8276','#5a534a','#3a342e'][i%3]);A.box(-s,0,-s*.7,s,s*.9,s*.7,'nsewt')}A.pop()}};   // concrete and glass on the forecourt
const smoke=(t,k=1)=>{for(const [i,[a,b]] of NG_HOLE.entries()){for(let j=0;j<9;j++){const u=(t*.085+j/9+i*.31)%1;V.puff(0,a+u*u*900+Math.sin(j*2+t*.3)*40,b-u*260,12+u*13,1.1+u*3.6,[.085,.075,.068],.62*k*(1-u)*Math.min(1,u*7),{seed:j+i*11,rot:j+t*.12})}}
 for(const [x,h] of [[9080,7],[9960,10],[8700,4.4]]){V.fire(x,CALLC.y-8,h,.75*k,t,x,.8*k);for(let j=0;j<4;j++){const u=(t*.22+j/4)%1;V.puff(0,x+u*60,CALLC.y-30-u*50,h+.7+u*4,.4+u*1.3,[.10,.09,.08],.5*k*(1-u),{seed:j+x,rot:j+t*.2})}}};
// ---------- the live city: posts, guards' marks, the ruin (js/naag.js calls this while the 3D view records the street) ----------
L.ngOut=t=>{if(area!=='dharavi'||!ngUp())return;const c=ch2(),s=ngS(),ours=s==='taken';
 for(const q of NG_POSTS){if(!near(q.x,q.y,V.q.far))continue;const done=!!(c.posts&&c.posts[q.i])||s!=='posts';V.prop('ngpost'+q.i+(ours?'o':done?'x':''),post(q,done,ours),q.x,q.y,0,q.a);if(V.u.uNight.value>.1&&!done){const l=ngAt(q,0,0);V.light(l.x,l.y,6,1.5,1.1,.55)}
  if(s==='posts'&&!done&&!paused)V.tag(q.x,q.y,3.0+Math.sin(t*4)*.05,'NAAG GUARD POST',{size:17,col:'#d8ffb0',bg:'rgba(10,28,16,.72)',far:75})}
 if(ngGone()&&near(NG_MID.x,NG_MID.y,V.q.far+20)){V.prop('ngruin',ruin(true),CALLC.x,CALLC.y,0,0,{far:V.q.far+40});smoke(t)}};
// ---------- on the desk ----------
V.mkModel('h_deton',(g,m)=>{m('#26282c',90);g.box(-.075,-.018,-.036,.085,.018,.036,'nsewtb');m('#101113',60);g.box(.030,.018,-.026,.070,.021,.026,'nsewt');m('#5a100c',60);g.cyl(-.020,.018,0,.026,.026,.006,14,1);m('#d8281c',120);g.cyl(-.020,.024,0,.021,.019,.010,14,1);m('#8a8e94',160,6);g.rod([.082,.006,-.024],[.27,.012,-.024],.0035,6);g.ball(.272,.012,-.024,.007,.007,.007,7,5)});
const c43=(t,rate,k=1)=>{V.thing('h_remote',NG_C4.x,NG_C4.y,.852,.25,{k:2.3});if(Math.sin(t*rate)>0){V.puff(2,NG_C4.x+2,NG_C4.y,.96,.075*k,[1,7,2.2],1);V.lampPt(NG_C4.x,NG_C4.y+10,1.05,1.5,.25*k,1.5*k,.45*k)}};
V.ngDesk=t=>{if(ngArmed()){c43(t,6);return}for(let i=0;i<9;i++)V.thing('h_cash',NG_C4.x-34+(i%3)*33,NG_C4.y-14+(i%2)*4,.786+Math.floor(i/3)*.056,.06*((i*7%5)-2),{k:1.8,sz:1.9})};
// ---------- the film ----------
const ME={},VK={},ST=[...Array(16)].map((_,i)=>({k:{},l:{shirt:SC_LOOKS[i%SC_LOOKS.length],hair:'#1a120c',seed:i*1.9+3,pat:i%4,pants:['#2a2f3a','#3a3428','#4a5262'][i%3],wear:{headset:i%3!==1?1:0,trousers:1,kurta:0,longsleeve:i%2,sleeveS:1-i%2,tache:i%3===0?1:0,shoes:1,sandals:0}}}));
const tick=(fn,k)=>()=>{C.shot=()=>{fn();F.shake(k())}};
// 1. at the table, between Pappu and Tiger: over your shoulder, then the button
const table=(tt,u,t,dt)=>{F.onSea();const px=ISL.table.x+ISL.table.w/2-10,py=ISL.table.y+ISL.table.h+66,cam=(a,b,h,a2,b2,h2,f)=>V.lookFrom(px+b,py-a,h,px+b2,py-a2,h2,f),press=cl((tt-NG_CLICK+.2)/.18),shot2=tt>1.75,v=shot2?sm((tt-1.75)/(NG_SHOTS[0]-1.75)):tt/1.75,on=tt>NG_CLICK;   // a: in front of you, b: to your right
 if(!shot2)cam(mix(-190,-160,v),mix(150,110,v),mix(2.25,2.10,v),230,-20,.98,48);else cam(mix(140,118,v),mix(-46,-34,v),mix(1.78,1.66,v),40,3,1.17,mix(34,28,v));
 F.sea(t,dt,q=>{L.isleCrew(q);for(let i=0;i<8;i++)V.thing('h_cash',px+60+(i%2)*32,py-110+Math.floor(i/2)%2*18,.80+Math.floor(i/4)*.05,.1*(i%3),{k:1.7});
  V.man(ME,px,py,-H2,V.playerLook(),{first:1,fine:1,act:(e,s)=>{bone(1,-.06);bone(2,-.30);reach(6,.40,1.12,.10,0,-1,.9);reach(3,.33,1.245-.024*press,-.03,-.1,-.5,-1);propAt('deton',.44,1.16,.03,[.88,.34,.34],[-.36,.93,0])}});
  if(on){V.puff(2,px+3,py-44,1.21,.14,[6,.7,.35],1-cl((tt-NG_CLICK)/.5))}})};
let D3=null;const floor=()=>D3||(D3=V.calls.room(roomOf(CALLC.shop)));
const screens=(d,k=1)=>{for(const w of V.calls.workers(d)){if(rnd(w.i*2.7)>k)continue;V.thing('d_scr',w.x,w.y-96,.745,H2,{col:['#ffffff','#bfe0ff','#d8ffd8','#ffe8c0'][(w.k+w.i)%4]})}};
// 2. down the empty floor to his desk, the alarm going
const inside=(tt,u,t)=>{const d=floor(),e=sm(cl(u*1.06)),al=Math.sin(tt*8)>0?1:.12;
 V.roomScene('CALLSfilm',d,{tick:tick(()=>V.lookFrom(mix(1360,1532,e),mix(1390,452,e),mix(1.75,1.26,e),mix(1400,NG_C4.x,sm(e*1.2)),mix(500,NG_C4.y,e),mix(1.35,.90,e),mix(58,40,e)),()=>u>.9?.006:.0012),
  film:()=>{F.look(Math.max(0,1-tt/.25),u>.93?Math.pow((u-.93)/.07,2):0);F.skip()},
  live:q=>{screens(d);c43(q,tt>2.4?22:9,1+u);V.lampPt(1400,900,2.9,16,9*al,.5*al,.35*al);V.lampPt(1400,430,2.9,9,6*al,.3*al,.2*al);for(let i=0;i<3;i++){const s=tt*330-i*120,y=760+i*70+s;if(y<1590)V.man(ST[i].k,1330+i*70,y,H2,ST[i].l,{})}   // the last ones out
   for(let i=0;i<14;i++)V.thing('d_paper',300+rnd(i)*2200,480+rnd(i+.4)*950,.013,rnd(i+.7)*6);if(u>.9){const k=(u-.9)/.1;V.puff(2,NG_C4.x,NG_C4.y,1,.4+k*4,[12,9,5],k);V.lampPt(NG_C4.x,NG_C4.y,1.2,14,24*k,17*k,9*k)}}},t)};
// 3. from the far corner: it takes the whole floor
const FIRES=[[1500,360,1.0],[1150,560,.7],[1820,640,.8],[700,680,.6],[2150,930,.6],[1000,980,.6],[1700,1230,.5]];
const bang3=(tt,u,t)=>{const d=floor(),k=tt-NG_BANG[2],on=k>0,dead=on?1-cl(k*5):1,glow=on?Math.max(.18,1-k/2.4):0,X=NG_C4.x,Y=NG_C4.y;
 V.roomScene('CALLSfilm',on?{...d,solidAt:d.solidAt,day:[[.36*dead+.045,.36*dead+.04,.36*dead+.038],[.3*dead+.03,.3*dead+.024,.3*dead+.02]],night:[[.045,.04,.038],[.03,.024,.02]],lamps:q=>{if(dead>.05)d.lamps(q)}}:d,{
  tick:tick(()=>V.lookFrom(mix(640,590,u),mix(1420,1465,u),2.12,mix(1500,1440,u),430,mix(1.15,1.3,u),64,on?.05*Math.exp(-k*2)*Math.sin(k*30):0),()=>on?Math.max(.003,.13*Math.exp(-k*1.9)):0),
  film:()=>{F.look(0,on&&k<.2?.95*(1-k/.2):0);if(u>.9)V.wash(`rgba(0,0,0,${(u-.9)/.1})`);F.skip()},
  live:q=>{screens(d,on?0:1);if(!on){c43(q,30,2);return}
   V.lampPt(X,Y+90,1.8,24,13*glow,5.6*glow,1.7*glow);V.lampPt(mix(X,900,cl(k)),mix(Y,1000,cl(k)),2.0,18,9*glow,3.6*glow,1*glow);
   F.blast(X,Y,1.2,3.5,k/2.6,7);for(const [a,b,dl,r,s] of [[1020,640,.16,2.1,21],[1860,690,.26,2.2,35],[760,960,.48,2.0,51],[2120,980,.60,2.0,77],[1420,1040,.42,2.0,93]])F.blast(a,b,1.3,r,(k-dl)/2.2,s);F.sparks(X,Y,1.3,k,80,12,9);F.sparks(1000,800,1.2,k-.35,50,9,31);
   if(dead<.5)for(const b of [520,830,1110,1390])for(const a of [450,950,1850,2350])V.thing('d_panel',a,b,3.262,0,{sx:1.24,sy:1,sz:.66,col:'#15110f',col2:'#15110f'});if(dead<.5)for(const a of [1240,1560])V.thing('d_panel',a,210,3.262,0,{sx:1.24,sy:1,sz:.66,col:'#15110f',col2:'#15110f'});   // the ceiling lights are dead
   for(const [a,b,s] of FIRES)if(k>.35)V.fire(a,b,.5,s*cl((k-.35)*2),q,a,.9);
   for(let i=0;i<44;i++){const a=rnd(i*3)*P2,w=2+rnd(i*5)*8,up=1.4+rnd(i*7)*4.2,h=1.1+up*k-4.9*k*k,x=X+Math.cos(a)*w*k*100,y=Y+Math.abs(Math.sin(a))*w*k*100;if(h<.03||h>3.2||x<60||x>2740||y>1540)continue;V.thing(i%3?'d_panel':'d_glass',x,y,h,a,{roll:k*(5+rnd(i)*9),pitch:k*(4+rnd(i+1)*9),sx:.12+rnd(i)*.26,sz:.10+rnd(i+2)*.22,col:i%2?'#26282c':'#8a643e',col2:'#17181a'})}   // desks and monitors
   for(let i=0;i<60;i++){const a=rnd(i*2.1)*P2,w=1.5+rnd(i*4)*5,s=Math.min(k,1.5),x=X+Math.cos(a)*w*s*120,y=Y+Math.abs(Math.sin(a))*w*s*130,h=Math.max(.02,1.6+rnd(i)*1.2-Math.max(0,k-.6)*.8+.2*Math.sin(k*5+i));if(x<60||x>2740||y>1540)continue;V.thing('d_paper',x,y,h,rnd(i)*6+k*3,{roll:Math.sin(k*6+i)*.9,pitch:Math.cos(k*5+i)*.9})}
   for(let i=0;i<20;i++){const g=rnd(i)*P2,r=(.6+rnd(i+.4)*6)*Math.min(1,k*.9)*100;V.puff(0,X+Math.cos(g)*r,Y+Math.abs(Math.sin(g))*r,2.3+rnd(i)*.7,.9+k*.8,[.07,.06,.055],.62*cl((k-.25)*1.6),{seed:i*2.3,rot:g+k*.6})}}},t)};
// 4. from the road: every window along the front
const road=(d,tt,u,t,dt)=>{const k=tt-NG_BANG[3],on=k>0,cx=CALLC.door.x,gy=CALLC.y;F.street();
 V.lookFrom(cx-mix(1120,1210,sm(u)),gy-mix(560,610,sm(u)),mix(1.95,2.6,sm(u)),cx-mix(130,80,u),gy,mix(4.6,on?5.8:4.8,sm(cl(k*.7))),mix(62,66,u));const cp=V.cam.position,kx=cp.x*100,ky=cp.z*100;
 F.shake(on?.10*Math.exp(-k*1.7)+.05*Math.exp(-Math.abs(k-.6)*6):0);F.cityOn(9);V.daylight(gameMin,dt);V.fx.exposure=1.05;
 const all=GOV.cars;GOV.cars=all.filter(c=>{const p=carPos(c);return !(Math.abs(p.y-ky)<620&&Math.abs(p.x-cx)<2600)});V.keepOff=(a,b)=>cl((Math.hypot(a-kx,b-ky)-190)/110);   // nobody drives through the picture
 try{F.there(cx-300,gy-520,()=>V.wide(()=>V.picture(t,{live:q=>{
   if(on){V.prop('ngruin0',ruin(false),CALLC.x,CALLC.y,0,0,{far:400});const g0=Math.max(0,1-k/2.2);V.light(cx,gy-260,30,15*g0+.8,7*g0+.3,2.2*g0);V.light(cx-600,gy-200,16,8*g0,3.6*g0,1.1*g0);
    [[-820,5.2,.10],[-330,8.2,0],[60,5.4,.04],[420,10.6,.16],[830,5.6,.24],[-560,10.8,.40],[620,8.0,.60]].forEach(([a,h,dl],i)=>{F.blast(cx+a,gy-90,h,i<4?3.0:2.3,(k-dl)/2.0,i*13+3);F.sparks(cx+a,gy-60,h,k-dl,24,10,i*17)});
    for(let i=0;i<9;i++){const a=cx-960+i*240,h=5+((i*2)%3)*3;V.fire(a,gy-14,h-.6,1.25*cl(k*2),q,i*3,.95)}
    for(let i=0;i<90;i++){const v=2+rnd(i*5)*9,up=1+rnd(i*7)*5,x0=cx-1050+rnd(i*3)*2100,h0=4+rnd(i*11)*8,tf=(up+Math.sqrt(up*up+19.6*h0))/9.8,e=Math.min(k,tf),h=Math.max(.03,h0+up*e-4.9*e*e);V.thing(i%3?'d_glass':'d_panel',x0+(rnd(i)-.5)*v*e*90,gy-20-v*e*62,h,rnd(i)*6,{roll:e<tf?e*(4+rnd(i)*9):.05,pitch:e<tf?e*(3+rnd(i+1)*9):.05,sx:.10+rnd(i)*.34,sz:.08+rnd(i+2)*.26,col:i%3?'#a8c8d8':'#5a534a',col2:'#6a8a98'})}   // glass, all over the forecourt
    for(let i=0;i<34;i++){const g=(k*.36+rnd(i))%1,w=cl((k-.15)*1.5);V.puff(0,cx-1000+rnd(i*3)*2000+g*160,gy-60-g*200,4+rnd(i*7)*8+g*9,1.4+g*3.2,[.075,.066,.06],.6*w*(1-g)*Math.min(1,g*5),{seed:i*1.9,rot:i+k*.5})}smoke(q,cl(k-.6))
    if(k<3)for(let i=0;i<26;i++){const a=rnd(i)*P2,r=(200+k*900);V.puff(0,cx+Math.cos(a)*r*1.3,gy-180-Math.abs(Math.sin(a))*r*.55,.5+k*.7,1.0+k*1.4,[.42,.38,.33],.42*Math.max(0,1-k/3)*cl(k*5),{seed:i,rot:a+k})}}
   // their flag, off the roof and into the forecourt
   const f=on?Math.max(0,k-.25):0,fh=Math.max(.05,12.9-4.9*f*f),fall=fh>.1?cl(f/1.6):1;V.prop('ngroof',(A,B)=>{A.mt('white',6,150).col('#c8ccd0');A.rod([0,0,0],[0,4.2,0],.05,8);flag(B,.04,2.7,0,2.3,1.4,false)},cx+260,gy+30-fall*330,fh,H2*.15,{roll:fall*1.5,far:400});
   ST.forEach((p,i)=>{const x=cx-420+(i%8)*150+rnd(i)*60,y=gy-430-Math.floor(i/8)*75-rnd(i+.3)*30,b=on?cl((k-.05)*3):0;V.man(p.k,x+(rnd(i)-.5)*70*b,y-70*b,H2+(rnd(i*3)-.5)*.5,p.l,{act:b>.02?(e,s)=>{bone(1,.30*b);bone(2,.2*b);reach(3,.22,1.35+.15*b,-.16,0,-1,-1);reach(6,.22,1.35+.15*b,.16,0,-1,1)}:undefined})});
   const vb=on?cl((k-.7)*2):0;V.man(VK,cx-560,gy-455,mix(1.2,.9,vb),V.keeperLook(roomOf(CALLC.shop))[0],{act:(e,s)=>{if(vb>0){reach(3,.10,mix(1.1,1.72,vb),-.20,0,-.2,-1);reach(6,.10,mix(1.1,1.72,vb),.20,0,-.2,1)}else reach(6,.30,1.12,.10,0,-1,.8)}});   // hands on his head
   V.liveStreet(q)}})))}finally{GOV.cars=all;V.keepOff=null}
 V.clear();F.look(Math.max(0,1-Math.min(tt/.25,(NG_SHOTS[3]-tt)/.35)),on&&k<.2?.85*(1-k/.2):0);F.skip()};
V.ngFilm=now=>{const d=ngCut,len=ngLen();let T0=(performance.now()-d.at)/1000;const spot=[CALLC.door.x-300,CALLC.y-520];
 if(T0>=len){C.shot=null;V.filming=false;D3=null;V.dropProp('ngruin0');V.dropProp('ngroof');ngEnd();V.snap();C.yaw=dir;C.pitch=-.10;house(now);return true}
 if(!d.go0){V.frameIn();V.clear();V.wash('#000');x.restore();if(d.go0===undefined){d.go0=0;return true}if(area==='island')V.isleBuild(1e9);floor();d.go0=1;d.at=performance.now();return true}   // everything it needs is built behind the first black frame
 let s=0,a=0;while(s<NG_SHOTS.length-1&&T0>a+NG_SHOTS[s]){a+=NG_SHOTS[s];s++}const tt=T0-a,u=tt/NG_SHOTS[s],t=now/1000;V.dirty=true;
 let left=0;if(s<4){V.filming=true;left=F.there(spot[0],spot[1],()=>V.settle(s===3&&!d.go?50:6));V.filming=false}   // the street gets built while the first shots play
 if(s===3&&!d.go){if(left>0&&performance.now()-(d.held=d.held||performance.now())<9000)d.at=performance.now()-(a+.001)*1000;else{d.go=1;d.at=performance.now()-a*1000}V.frameIn();V.clear();V.wash('#000');x.restore();return true}
 ngSound(s,tt);V.filming=true;try{
  if(s===1||s===2){const film=s===1?inside:bang3;film(tt,u,now);base2(s,tt)}
  else{V.frameIn();if(s===0){table(tt,u,t,V.dt);V.clear();F.look(Math.max(0,1-tt/.4,1-(NG_SHOTS[0]-tt)/.2),0);if(tt>.6)F.skip()}else if(s===3)road(d,tt,u,t,V.dt);else{C.shot=null;V.clear();V.wash('#040705');ngCard(tt)}ngSubs(s,tt);x.restore()}
 }finally{V.filming=false}return true};
const base2=(s,tt)=>{x.save();x.setTransform(S,0,0,S,ox,oy);ngSubs(s,tt);x.restore()};   // the words under the two shots a room draws itself
})();
