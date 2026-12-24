// The train blowing up, as a film: when a grenade, gelatin sticks or plastic explosive goes off in a coach (js/bombs.js),
// four shots play before you land in the street next to the wreck, in the same film look as the boat trip (grain,
// vignette, letterbox, cuts to black):
//   1. THE AISLE    inside the coach: the explosive rolling down the floor, fuse fizzing, everyone shrinking away, a flash
//   2. THE TUNNEL   the train from the side, racing through the dark: a coach blows apart, the ones behind jack-knife
//   3. THE STREET   up above, an ordinary street: the road cracks, then a coach bursts up out of it in a ball of fire
//   4. THE CARD     black, and the line's name: CLOSED
// X, Enter, Space, E, Esc or a tap skips to the card. derailCut.done() (from derail) then drops you in the street.
const DC_SHOTS=[2.6,2.8,3.8,1.9];   // seconds per shot
let derailCut=null;   // {at, id, col, L, done, booms:{}, bits, chunks}
function startDerailCut(o){held.clear();target=null;triggerHeld=false;
 const r=Math.random;derailCut={at:performance.now(),...o,booms:{},
  bits:Array.from({length:70},()=>({a:r()*Math.PI*2,v:200+r()*700,s:2+r()*4})),   // sparks out of the tunnel blast
  chunks:Array.from({length:26},()=>({vx:(r()-.5)*900,vy:-500-r()*700,s:10+r()*26,spin:(r()-.5)*12,col:r()<.5?'#3a3836':'#5a5048'}))}}   // lumps of road
const dcLen=()=>DC_SHOTS.reduce((a,b)=>a+b,0);
function skipDerail(){if(!derailCut)return;const T=(performance.now()-derailCut.at)/1000,L=dcLen(),card=L-DC_SHOTS[3];if(T>.6&&T<card)derailCut.at=performance.now()-card*1000}
function derailKey(k){if(['x','enter',' ','e','escape'].includes(k))skipDerail();return true}
function endDerailCut(){const d=derailCut;derailCut=null;lastStep=performance.now();d.done()}
function dcBoom(key,dist){if(derailCut.booms[key])return;derailCut.booms[key]=1;boomSound(dist);rumble(600,1,1)}

// ---------- pieces ----------
function dcCoach(L,h,col,lit,burnt){   // a coach side on, centred on the origin
 const body=burnt?'#3a3632':'#b9bdc2';x.fillStyle=body;x.beginPath();x.roundRect(-L/2,-h/2,L,h,16);x.fill();
 rect(-L/2,-h/2,L,8,burnt?'#2a2622':'#d6d9dc');rect(-L/2,-h/2+h*.64,L,h*.12,burnt?'#2a2622':col);   // the roof line and the line's stripe
 const n=6,ww=(L-60)/n;for(let i=0;i<n;i++){const wx=-L/2+30+i*ww;rect(wx+4,-h/2+18,ww-14,h*.36,burnt?'#ff8a2a':lit?'#f6d58a':'#2a3036')}   // the windows
 for(const d of [-.25,.25])rect(d*L-14,-h/2+14,28,h*.7,burnt?'#2a2622':'#9a9ea4');   // the doors
 for(const b of [-.33,.33])for(const w of [-24,24]){disc(b*L+w,h/2+4,13,'#1a1a1c');disc(b*L+w,h/2+4,5,'#55585c')}}   // the bogies
function dcFire(cx,cy,r,k){   // a fireball: k from 0 (just gone off) to 1 (burnt out)
 const a=1-k;if(a<=0)return;x.save();x.globalCompositeOperation='lighter';
 for(const [m,c0,c1] of [[1.6,`rgba(255,120,30,${.35*a})`,'rgba(255,60,10,0)'],[1,`rgba(255,210,120,${.9*a})`,`rgba(255,110,20,${.5*a})`],[.5,`rgba(255,255,235,${a})`,`rgba(255,200,90,${.6*a})`]]){
  const g=x.createRadialGradient(cx,cy,0,cx,cy,r*m);g.addColorStop(0,c0);g.addColorStop(1,c1);x.fillStyle=g;x.beginPath();x.arc(cx,cy,r*m,0,7);x.fill()}
 x.restore();if(k>.25){const sa=Math.min(1,(k-.25)*1.6)*.55;for(let i=0;i<7;i++){const g=i*.9;dcPuff(cx+Math.cos(g)*r*.7,cy-r*.5*k-Math.sin(g)*r*.4,r*(.3+.15*rnd(i)),'36,32,28',sa)}}}   // black smoke rolling in
function dcPuff(px,py,r,rgb,a){const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(.6,`rgba(${rgb},${a*.5})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill()}   // a soft smoke puff that fades out at its edge
function dcPerson(px,py,lean,arms,shirt){   // a passenger, side on: lean tips them away from the bomb, arms comes up as they panic
 x.save();x.translate(px,py);x.rotate(lean);rect(-9,-50,7,50,'#2a2620');rect(3,-50,7,50,'#2a2620');   // legs
 x.fillStyle=shirt;x.beginPath();x.roundRect(-15,-118,30,70,10);x.fill();disc(0,-132,15,'#a96f48');disc(-2,-139,13,'#17110d');   // body, head, hair
 x.strokeStyle='#a96f48';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(-10,-108);x.lineTo(-22,-108+60*(1-arms)-50*arms);x.moveTo(10,-108);x.lineTo(22,-108+60*(1-arms)-50*arms);x.stroke();x.restore()}
const DC_SHIRTS=['#c0392b','#2a6f97','#e8b820','#3d6b3a','#7a3b2e','#5b4a8a','#e07a5f','#264653'];

// ---------- the shots ----------
function dcAisle(tt,u){const d=derailCut,sway=Math.sin(tt*5)*6;x.save();x.translate(0,sway);
 rect(-20,60,W+40,600,'#d9d3c4');rect(-20,60,W+40,70,'#bfb7a6');   // the inside of the coach: wall, ceiling
 rect(-20,175,W+40,175,'#15181c');for(let i=0;i<14;i++){const lx=((i*140-tt*2600)%1960+1960)%1960-200;rect(lx,250,90,6,'rgba(255,230,160,.7)')}   // the windows, tunnel lights streaking past
 for(let i=0;i<6;i++)rect(i*240-20,175,18,175,'#cfc8b8');   // window frames
 rect(-20,520,W+40,140,'#6a6e72');rect(-20,520,W+40,10,'#4a4e52');   // the floor
 rect(-20,420,W+40,40,d.col);   // the seats along the wall, in the line's colour
 for(let i=0;i<7;i++){const px=90+i*185;rect(px,130,8,390,'#c8ccd0');const sw=Math.sin(tt*5+i)*.25;x.save();x.translate(px+4,150);x.rotate(sw);rect(-2,0,4,40,'#888');x.beginPath();x.arc(0,48,9,0,7);x.strokeStyle='#e8e2d4';x.lineWidth=4;x.stroke();x.restore()}   // poles and swinging handles
 const e=1-Math.pow(1-Math.min(1,u/.7),2),bx=120+e*560,by=500;   // the explosive rolling down the aisle, slowing
 const fear=cl((u-.1)/.4);[[300,0],[470,1],[860,2],[1010,3],[1160,4],[640,5]].forEach(([px,i])=>{const away=Math.sign(px-bx)||1;dcPerson(px+away*fear*30,520,away*fear*.22,cl((u-.25)/.3),DC_SHIRTS[i])});
 x.save();x.translate(bx,by);x.rotate(e*9);x.scale(1.7,1.7);bombShape(d.id,x,tt);if(FUSE_TIP[d.id]){const [fx,fy]=FUSE_TIP[d.id];fuseSpark(x,fx,fy,tt)}x.restore();
 x.restore();
 if(u>.78){const k=(u-.78)/.22;x.save();x.globalCompositeOperation='lighter';const g=x.createRadialGradient(bx,by,0,bx,by,60+k*1400);g.addColorStop(0,`rgba(255,250,230,${k})`);g.addColorStop(.4,`rgba(255,190,90,${k*.9})`);g.addColorStop(1,'rgba(255,120,30,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore()}   // the flash
 if(u>.92)rect(0,0,W,H,`rgba(255,248,230,${(u-.92)/.08})`)}
function dcTunnel(tt,u){const d=derailCut,BT=.55,k=tt>BT?tt-BT:0,sh=k>0?Math.max(0,22-k*14):0;x.save();x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 rect(-40,40,W+80,640,'#121418');rect(-40,560,W+80,100,'#1c1e22');   // the tunnel: walls and the track bed
 for(let i=0;i<10;i++){const lx=((i*180-tt*(k?900:2400))%1800+1800)%1800-200;rect(lx,150,70,10,'#f0e2b0');x.save();x.globalCompositeOperation='lighter';disc(lx+35,155,34,'rgba(255,230,160,.12)');x.restore()}   // lamps going by
 for(const y0 of [210,226])rect(-40,y0,W+80,4,'#2a2c30');rect(-40,548,W+80,6,'#5a5c60');   // cables, the rail
 const L=430,h=130,cy=470,xs=[-260,190,640,1090,1540];   // five coaches; the middle one goes up
 xs.forEach((cx,i)=>{const dx=i-2,lift=i===2?Math.min(260,k*k*420+k*160):0,rot=i===2?-k*.55:dx?Math.min(.5,k*k*.6)*(dx%2?1:-1)*(1-Math.abs(dx)*.15):0,slide=k?Math.min(70,k*60)*-Math.sign(dx):0;
  x.save();x.translate(cx+slide,cy-lift+Math.abs(rot)*70);x.rotate(rot);dcCoach(L,h,d.col,true,i===2&&k>0);x.restore()});
 if(k>0){dcBoom('tunnel',120);dcFire(640,cy-40,260+k*240,Math.min(1,k/1.9));
  for(const s of d.bits){const r=s.v*k,px=640+Math.cos(s.a)*r,py=cy+Math.sin(s.a)*r+260*k*k;if(k<1.4)disc(px,py,s.s*(1.4-k),`rgba(255,${180+s.s*10},80,${1-k/1.4})`)}}   // sparks
 x.restore();if(k>0&&k<.18)rect(0,0,W,H,`rgba(255,244,214,${.85*(1-k/.18)})`)}
function dcStreet(tt,u){const d=derailCut,night=typeof timeOfDay==='function'&&timeOfDay()==='night',BT=.7,k=tt>BT?tt-BT:0,sh=k>0?Math.max(0,26-k*10):(tt>.25?3:0);
 x.save();x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 const sky=x.createLinearGradient(0,60,0,470);sky.addColorStop(0,night?'#0b1230':'#6fa6d6');sky.addColorStop(1,night?'#2a2a4a':'#e8d8b8');x.fillStyle=sky;x.fillRect(-40,40,W+80,440);   // the sky
 for(let i=0;i<16;i++){const bw=70+rnd(i+.2)*110,bh=120+rnd(i+.7)*230,bx=i*90-30;rect(bx,470-bh,bw,bh,night?'#1a1c28':'#8a8680');   // the buildings across the road
  for(let j=0;j<6;j++)if(rnd(i*9+j)<.55)rect(bx+10+(j%2)*(bw/2-6),470-bh+16+Math.floor(j/2)*34,bw/2-22,18,night?'rgba(255,214,130,.85)':'rgba(40,50,60,.45)')}
 rect(-40,470,W+80,30,'#9a948a');rect(-40,500,W+80,160,'#4a4744');for(let i=0;i<9;i++)rect(i*170-20,572,90,8,'#d8d2c0');   // pavement, road, lane marks
 for(const [px,c] of [[150,'#f4c21a'],[1080,'#2a6f97']]){x.save();x.translate(px,520);x.fillStyle=c;x.beginPath();x.roundRect(-80,-40,160,44,12);x.fill();rect(-56,-34,112,16,'rgba(30,40,50,.7)');disc(-48,6,13,'#141414');disc(48,6,13,'#141414');x.restore()}   // parked cars
 const cx=640,gy=600;
 if(tt>.25&&k<1.2){x.strokeStyle='#1a1816';x.lineWidth=5;x.beginPath();for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8,len=Math.min(1,(tt-.25)/.45)*(120+rnd(i)*160);x.moveTo(cx,gy);x.lineTo(cx+Math.cos(a)*len*1.8,gy+Math.sin(a)*len*.35)}x.stroke()}   // the road cracking
 if(k>0){dcBoom('street',300);const rise=Math.min(1,k/1.3),fall=Math.max(0,k-2.2),y=gy+60-Math.sin(rise*Math.PI/2)*330+fall*fall*260,rot=-.15-k*.35;
  dcFire(cx,gy-10,220+k*120,Math.min(1,k/2.6));   // the blast under it
  x.save();x.translate(cx,y);x.rotate(rot);dcCoach(460,140,d.col,false,true);x.restore();   // the coach, up out of the ground
  rect(-40,gy+20,W+80,60,'#4a4744');x.fillStyle='#2a221c';x.beginPath();x.ellipse(cx,gy+20,240+Math.min(1,k*2)*60,26,0,0,7);x.fill();   // the hole it came out of, in front
  for(const c of d.chunks){const px=cx+c.vx*k,py=gy+c.vy*k+900*k*k;if(py>gy+40)continue;x.save();x.translate(px,py);x.rotate(c.spin*k);rect(-c.s/2,-c.s/2,c.s,c.s*.7,c.col);x.restore()}   // lumps of road
  const da=Math.max(0,.6-k*.15);for(let i=0;i<10;i++){const a=i/9*Math.PI,r=180+k*300;dcPuff(cx+Math.cos(a)*r*1.5,gy+40-Math.sin(a)*r*.12,70+k*50,'138,122,102',da)}}   // the dust rolling out along the street
 x.restore();if(k>0&&k<.2)rect(0,0,W,H,`rgba(255,244,214,${.9*(1-k/.2)})`)}
function dcCard(tt,u){rect(0,0,W,H,'#050505');const a=cl(Math.min(tt/.4,(DC_SHOTS[3]-tt)/.4)),d=derailCut;x.save();x.globalAlpha=a;
 rect(640-220,300,440,6,d.col);label(`THE ${d.L} LINE`,640,360,46,'#f4efe2');label('CLOSED',640,430,64+Math.max(0,1-tt/.25)*40,'#ff4a3a');rect(640-220,462,440,6,d.col);x.restore()}

function derailScene(now){const d=derailCut,T=(performance.now()-d.at)/1000,L=dcLen();
 if(T>=L){endDerailCut();house(now);return}
 base('#000');let s=0,a=0;while(s<DC_SHOTS.length-1&&T>a+DC_SHOTS[s]){a+=DC_SHOTS[s];s++}const tt=T-a,u=tt/DC_SHOTS[s];
 [dcAisle,dcTunnel,dcStreet,dcCard][s](tt,u);
 for(let i=0;i<260;i++){const k=i+Math.floor(T*14)*260;x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,230,190,.08)';x.fillRect(rnd(k)*W,rnd(k+.5)*H,2,2)}   // grain, vignette, letterbox
 const vg=x.createRadialGradient(640,360,280,640,360,820);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,5,0,.6)');x.fillStyle=vg;x.fillRect(0,0,W,H);
 const bar=78;rect(0,0,W,bar,'#000');rect(0,H-bar,W,bar,'#000');
 const cut=Math.min(tt/.25,(DC_SHOTS[s]-tt)/.3);if(s<3&&cut<1&&!(s===0&&tt>1))shade(1-Math.max(0,cut));if(T>L-.5)shade((T-(L-.5))/.5);   // cuts to black (the aisle ends in white instead)
 if(T>.6&&s<3)label(usingPad?'CREATE: SKIP':keyOrTap('X: SKIP','TAP: SKIP'),W-GAP,H-28,13,'rgba(255,244,214,.45)','right');
 x.restore()}
