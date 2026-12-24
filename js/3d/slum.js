// The 3D view, part 6: the slums. Every shanty follows the same crooked gullies you walk, because its walls are traced
// from the walk grid. Tin, plaster and brick, patched roofs weighed down with tyres, doors with curtains, pots, tanks,
// dishes, the bazaar's stalls and umbrellas, and the tarps, wires and washing strung overhead.
(()=>{const V=V3,U=V.U,P2=Math.PI*2;
const WALLS=['#6fb0aa','#e2a7a0','#e6c768','#9ab9d8','#dcd3b8','#cf8a68','#a4c492','#dc9db8','#bcaed2','#d8b48c','#8fc4b4','#efe6d0'],TIN=['#b9c2c6','#9fb2ba','#c8bfa8','#8fa39a','#b39a86'],CLOTH=['#c0392b','#e8b820','#2f6f8f','#3a7d44','#8a3f7a','#e07a2b','#d8d0c0','#1fa0a8'];
const pick=(l,k)=>l[Math.floor(rnd(k)*l.length)%l.length];V.pick=pick;V.CLOTH=CLOTH;
const open=(x,y)=>V.cellAt(x,y)===0;
// a wall with a sloping top: y0 to ya at one end and yb at the other
const slant=(g,x0,z0,x1,z1,y0,ya,yb)=>{const l=Math.hypot(x1-x0,z1-z0),u=l/g.mw;const i=g.v;g.quad([x0,y0,z0],[x1,y0,z1],[x1,yb,z1],[x0,ya,z0],0,0,u,1);const v=g.mh;g.t[(i+2)*2+1]=(yb-y0)/v;g.t[(i+3)*2+1]=(ya-y0)/v};V.slant=slant;
// ---------- little things ----------
const bulb=V.bulb=(B,x,y,z,e=200)=>{B.mt('white',7,e).col('#ffe0a0');B.ball(x,y,z,.045,.055,.045,6,4);B.mt('white').col('#333');B.rod([x,y+.04,z],[x,y+.16,z],.012,4);if(V.lamp)V.lamp(B,x,y,z,3.4,[1.15,.66,.30])};
const pot=(B,x,y,z,r,c)=>{B.mt('white',3,60).col(c);B.ball(x,y+r*.8,z,r,r*.85,r,9,6);B.cyl(x,y+r*1.5,z,r*.55,r*.7,r*.25,9,0)};V.pot=pot;
const drum=V.drum=(B,x,y,z,r,h,c)=>{B.ao(.55,1).mt('ribs',3,50).col(c);B.cyl(x,y,z,r,r,h,12,1);B.col(c,-.35);B.cyl(x,y+h,z,r*.9,r*.9,.012,12,1);B.ao(1)};
const tank=V.tank=(A,x,y,z,r,h,c='#26262c')=>{A.mt('ribs',3,70).col(c);A.cyl(x,y,z,r,r,h*.78,12,0);A.cyl(x,y+h*.78,z,r,r*.45,h*.14,12,0);A.cyl(x,y+h*.92,z,r*.45,r*.42,h*.08,10,1)};
const dish=V.dish=(B,x,y,z,a)=>{B.mt('white',6,80).col('#c9ccd2');B.push(x,y,z,a);B.rod([0,0,0],[0,.45,0],.025,5);for(let i=0;i<10;i++){const p=i/10*P2,q=(i+1)/10*P2,f=(t,r)=>[.12+.10*(1-r*r)*-1+.1,.55+Math.sin(t)*r*.36+.05,Math.cos(t)*r*.36];B.t3(f(0,0),f(p,1),f(q,1))}B.rod([.12,.55,0],[.42,.62,0],.012,4);B.pop()};
const tyre=(B,x,y,z)=>{B.mt('white').col('#1a1816');B.cyl(x,y,z,.27,.27,.13,12,0);B.col('#2c2825');B.cyl(x,y+.13,z,.27,.13,.001,12,0);B.col('#0f0d0c');B.cyl(x,y+.1,z,.13,.13,.001,10,1)};V.tyre=tyre;
const plant=V.potPlant=(B,D,x,y,z,k,s=1)=>{B.ao(.6,1).mt('white').col('#a9552f');B.cyl(x,y,z,.11*s,.15*s,.2*s,8,1);B.ao(1);D.mt('leaf',4,120,k*255).col(pick(['#6f9a48','#7fae52','#8fb85a'],k));for(let i=0;i<3;i++)D.card(x,y+.14*s,z,.5*s,.5*s,i*1.05+k*6)};
// a door in a wall: middle (x, z) at the foot, facing ang; and a window
const door=V.door=(B,x,y,z,ang,w,h,c,k=0)=>{B.push(x,y,z,ang-Math.PI/2);B.mt('door').col(c);B.wall(-w/2,.035,w/2,.035,0,h);B.mt('concrete').col('#9a948a');B.box(-w/2-.08,0,-.02,w/2+.08,.10,.26);
 if(k>.55){B.mt('tin').col(pick(TIN,k*9));B.quad([-w/2-.2,h+.06,.62],[w/2+.2,h+.06,.62],[w/2+.2,h+.34,0],[-w/2-.2,h+.34,0],0,0,1,.4)}
 if(k>.2&&k<.5){B.mt('cloth',5,60).col(pick(CLOTH,k*31));B.quad([-w/2+.04,.25,.06],[w/2-.04,.25,.06],[w/2-.04,h-.05,.05],[-w/2+.04,h-.05,.05],0,0,.5,1)}B.pop()};
const win=V.win=(B,x,y,z,ang,w,h,k=0)=>{B.push(x,y,z,ang-Math.PI/2);B.mt('window',1,190,k*255).col('#c8bca8');B.quad([-w/2,0,.03],[w/2,0,.03],[w/2,h,.03],[-w/2,h,.03]);B.mt('concrete').col('#b8b0a2');B.box(-w/2-.06,-.07,0,w/2+.06,0,.12);
 if(k>.4){B.mt('tin').col(pick(TIN,k*7));B.quad([-w/2-.1,h+.02,.42],[w/2+.1,h+.02,.42],[w/2+.1,h+.2,0],[-w/2-.1,h+.2,0],0,0,.8,.3)}B.pop()};
// ---------- a shanty ----------
const PLAIN={x:0,z:0};
V.shanty=(A,B,D,h,o={})=>{const s=h.seed,polys=o.rect?[[[h.x,h.y],[h.x+h.w,h.y],[h.x+h.w,h.y+h.h],[h.x,h.y+h.h]]]:V.outline(h);if(!polys.length)return;const two=h.two||o.two,base=(two?4.7:2.35)+rnd(s+1)*(two?.9:.75),cx=(h.x+h.w/2)*U,cz=(h.y+h.h/2)*U,pucca=o.pucca??rnd(s+2)<.55,tx=pucca?0:(rnd(s+3)-.5)*.17,tz=pucca?0:(rnd(s+4)-.5)*.17;
 const yAt=(x,z)=>base+(x-cx)*tx+(z-cz)*tz,k=rnd(s+5),wall=pucca?(k<.62?'slum':k<.85?'grime':'plaster'):k<.36?'tin':k<.52?'brick':k<.62?'wood':'slum',wc=wall==='tin'?pick(TIN,s+6):wall==='brick'||wall==='wood'?'#ffffff':pick(WALLS,s+6),uc=pick(WALLS,s+16);
 for(const poly of polys){const p=poly.map(q=>[q[0]*U,q[1]*U]),n=p.length;let area=Math.abs(V.areaOf(p));if(area<.5)continue;
  V.fillSolid(poly,base);
  for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,face=open((mx+nx*.16)*100,(mz+nz*.16)*100);   // outlines run clockwise on the map: outwards is to the left as you walk it
   const x0=b[0],z0=b[1],x1=a[0],z1=a[1],ya=yAt(x0,z0),yb=yAt(x1,z1);
   A.ao(face?.62:.8,1);
   if(two){A.mt(wall,wall==='slum'?0:0).col(wc);A.wall(x0,z0,x1,z1,0,2.35);const up=rnd(s+7)<.45&&!pucca;A.mt(up?'tin':wall==='brick'?'brick':'plaster').col(up?pick(TIN,s+8):wall==='brick'?'#fff':uc);A.ao(.85,1);slant(A,x0,z0,x1,z1,2.35,ya,yb);
    if(face&&l>.8){B.mt('concrete').col('#a8a196');B.ao(1);B.push(mx,2.3,mz,Math.atan2(nz,nx)-Math.PI/2);B.box(-l/2,0,-.05,l/2,.09,.1);B.pop()}}
   else{A.mt(wall).col(wc);slant(A,x0,z0,x1,z1,0,ya,yb)}
   if(!face||l<.75)continue;const f=Math.atan2(nz,nx),q=s+i*7.3,put=(t,fn)=>fn(x0+(x1-x0)*t+nx*.0,z0+(z1-z0)*t);
   // the house's own door on its longest open side is put in below from the gully's doorways; here: windows, pipes, meters, posters
   if(l>1.5&&rnd(q)<.6)put(.22+rnd(q+1)*.18,(x,z)=>win(B,x,1.15,z,f,.72,.72,rnd(q+2)));
   if(two&&l>1.2)for(let t=.3;t<.95;t+=1.5/l)if(rnd(q+t*9)<.7)put(t,(x,z)=>win(B,x,3.15,z,f,.8,.8,rnd(q+t*5)));
   if(rnd(q+3)<.35)put(.93,(x,z)=>{B.mt('white').col(rnd(q)<.5?'#c8c4b8':'#6a7278');B.rod([x+nx*.06,0,z+nz*.06],[x+nx*.06,Math.min(ya,yb)+.1,z+nz*.06],.04,6)});
   if(rnd(q+4)<.18)put(.7,(x,z)=>{B.push(x,1.45,z,f-Math.PI/2);B.mt('metal'in V.L?'metal':'white').col('#5d666b');B.box(-.16,0,0,.16,.38,.12,'sewtb');B.pop()});
   if(rnd(q+5)<.16&&wall!=='tin')put(.55,(x,z)=>{B.push(x,1.0,z,f-Math.PI/2);B.mt('poster').col('#fff');const w=.9+rnd(q)*.6;B.quad([-w/2,0,.02],[w/2,0,.02],[w/2,.72,.02],[-w/2,.72,.02],rnd(q+6),.1,rnd(q+6)+.5,.75);B.pop()});
   if(rnd(q+7)<.12)put(.82,(x,z)=>bulb(B,x+nx*.12,2.05,z+nz*.12));
   if(rnd(q+8)<.10)put(.4,(x,z)=>{B.push(x,1.9,z,f-Math.PI/2);B.mt('plaster').col('#d8dadc');B.box(-.38,0,.05,.38,.5,.34,'sewtb');B.mt('grille').col('#555');B.quad([-.3,.05,.35],[.12,.05,.35],[.12,.45,.35],[-.3,.45,.35],0,0,3,2);B.pop()})}   // an old cooler sticking out of the wall
  // the roof
  const ov=pucca?-.0:.14,rp=(ov?V.inset(poly,-ov*100):poly).map(q=>[q[0]*U,q[1]*U]);
  if(pucca){A.ao(1).mt('roof').col('#cfc7b8');A.prism(rp,base,base,true);A.mt(wall==='brick'?'plaster':wall).col(two?uc:wc);const inn=V.inset(poly,11).map(q=>[q[0]*U,q[1]*U]);   // a low parapet
   for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],c=inn[i],d=inn[(i+1)%n];A.wall(b[0],b[1],a[0],a[1],base,base+.32);A.wall(c[0],c[1],d[0],d[1],base,base+.32);const o=A.v;for(const e of [b,a,c,d])A.vert(e[0],base+.32,e[1],0,1,0,e[0]/4,e[1]/4,1);A.tri(o,o+1,o+2);A.tri(o,o+2,o+3)}}
  else{const rk=rnd(s+9),tarp=rk>.72;A.ao(1).mt(tarp?'tarp':rk<.32?'rust':'tin').col(tarp?pick(['#3f7fc0','#3f7fc0','#3f8a5a','#c8a030','#b85a3a'],s+10):rk<.32?'#e8d8c8':pick(TIN,s+11));
   const f=THREE.ShapeUtils.triangulateShape(rp.map(q=>new THREE.Vector2(q[0],-q[1])),[]),o=A.v,ln=Math.hypot(tx,1,tz),t=.05;for(const q of rp)A.vert(q[0],yAt(q[0],q[1])+t,q[1],-tx/ln,1/ln,-tz/ln,q[0]/A.mw,-q[1]/A.mh,1);const m=rp.length;for(const w of f){const a=rp[w[0]],b=rp[w[1]],c=rp[w[2]];(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0?A.tri(o+w[0],o+w[1],o+w[2]):A.tri(o+w[0],o+w[2],o+w[1])}
   A.col(A.r?[A.r*.6,A.g*.6,A.b*.6]:'#555');for(let i=0;i<m;i++){const a=rp[(i+1)%m],b=rp[i];A.quad([a[0],yAt(a[0],a[1])-.03,a[1]],[b[0],yAt(b[0],b[1])-.03,b[1]],[b[0],yAt(b[0],b[1])+t,b[1]],[a[0],yAt(a[0],a[1])+t,a[1]],0,0,.5,.05)}}
  // on the roof
  const inP=(x,z)=>inPoly(poly,x*100,z*100),spot=k=>{for(let i=0;i<7;i++){const x=(h.x+h.w*(.16+.68*rnd(s+k+i*3.7)))*U,z=(h.y+h.h*(.16+.68*rnd(s+k+i*5.1+.4)))*U;if(inP(x+.35,z)&&inP(x-.35,z)&&inP(x,z+.35)&&inP(x,z-.35))return[x,z]}return null};
  const q=rnd(s+77),nT=Math.min(4,Math.round(area/5));
  if(!pucca)for(let i=0;i<nT;i++){const w=spot(100+i*13);if(!w)continue;if(rnd(s+i+40)>.45)tyre(B,w[0],yAt(w[0],w[1])+.05,w[1]);else{B.mt('brick').col('#fff');B.push(w[0],yAt(w[0],w[1])+.05,w[1],rnd(s+i)*3);B.box(-.22,0,-.1,.22,.16,.1);B.pop()}}
  if(q>.74){const w=spot(200);if(w){const c=pick(['#26262c','#26262c','#26262c','#3f6f9c','#d8d0c0'],s+12);A.mt('concrete').col('#a8a196');A.box(w[0]-.45,yAt(w[0],w[1]),w[1]-.45,w[0]+.45,yAt(w[0],w[1])+.22,w[1]+.45);tank(A,w[0],yAt(w[0],w[1])+.22,w[1],.42,1.05,c)}}
  else if(q>.60){const w=spot(210);if(w)dish(B,w[0],yAt(w[0],w[1])+.05,w[1],rnd(s+13)*6.28)}
  else if(q<.12)for(let i=0;i<3;i++){const w=spot(220+i*9);if(w)plant(B,D,w[0],yAt(w[0],w[1])+.04,w[1],rnd(s+i),1.1)}
  if(pucca&&rnd(s+14)<.3){const a=spot(230),b=spot(240);if(a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])>1.2)V.washing(B,[a[0],base+1.6,a[1]],[b[0],base+1.6,b[1]],s,true,base)}
  if(pucca&&area>7&&rnd(s+15)<.35){const w=spot(250);if(w){A.mt('tin').col(pick(TIN,s+1));A.ao(.7,1);A.box(w[0]-.8,base,w[1]-.7,w[0]+.8,base+2,w[1]+.7,'nsew');A.ao(1).mt('rust').col('#e0d0c0');A.box(w[0]-.95,base+2,w[1]-.85,w[0]+.95,base+2.06,w[1]+.85)}}}};   // a tin room on the roof
// mark the cells of an outline as this high, for the camera
V.fillSolid=(poly,h)=>{let l=1e9,t=1e9,r=-1e9,b=-1e9;for(const p of poly){l=Math.min(l,p[0]);r=Math.max(r,p[0]);t=Math.min(t,p[1]);b=Math.max(b,p[1])}V.solid(l,t,r-l,b-t,h)};
// a line of washing between two points
V.washing=(B,a,b,seed,posts,y0=0)=>{B.mt('white').col('#2c241c');B.wire(a,b,.08,.008,5);if(posts)for(const p of [a,b])B.rod([p[0],y0,p[2]],p,.03,5);const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1,n=Math.floor(l/.5),ux=dx/l,uz=dz/l;for(let i=0;i<n;i++){if(rnd(seed+i)<.15)continue;const t=(i+.5)/n,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t-.08*4*t*(1-t),w=.18+rnd(seed+i*3)*.08,h=.42+rnd(seed+i*5)*.45;B.mt('cloth',5,190).col(pick(CLOTH.concat(['#f2efe6','#f2efe6','#9ab9d8']),seed+i*1.7));B.quad([x-ux*w,y-h,z-uz*w],[x+ux*w,y-h,z+uz*w],[x+ux*w,y,z+uz*w],[x-ux*w,y,z-uz*w],0,0,.3,.6)}};
// ---------- the bazaar ----------
V.stall=(A,B,D,s,words)=>{const k=s.seed,y=.82;B.push(s.x*U,0,s.y*U,s.ang);
 if(s.broken){for(let i=0;i<12;i++){B.mt('wood').col('#fff');B.push(-.8+rnd(k+i)*1.5,.03+rnd(k+i*2)*.1,-.45+rnd(k+i+.5)*.8,rnd(k+i)*6);B.box(0,0,0,.2+rnd(k+i+.2)*.5,.03,.09);B.pop()}for(let i=0;i<14;i++){B.mt('white').col(['#d9a62c','#c0392b','#7aa83c'][i%3]);B.ball(-.8+rnd(k+i*3)*1.6,.05,-.5+rnd(k+i*5),.05,.05,.05,6,4)}B.pop();return}
 // a cart: two spoked wheels, a plank top, goods heaped on it
 const f=s.side>0?-1:1;   // the side the seller serves
 B.mt('wood').col('#e8d8c0');B.ao(.8,1);B.box(-.78,y-.1,-.42,.78,y,.42,'nsewtb');B.ao(1);for(const a of [-.66,.66])for(const b of [-.34,.34])B.rod([a,0,b],[a,y,b],.03,4);
 B.col('#a08060');for(const a of [-.45,.45])for(const b of [-.46,.46]){B.push(a,.3,b,0);for(let i=0;i<10;i++){const p=i/10*P2,q=(i+1)/10*P2;B.rod([Math.cos(p)*.28,Math.sin(p)*.28,0],[Math.cos(q)*.28,Math.sin(q)*.28,0],.025,4);if(i%2)B.rod([0,0,0],[Math.cos(p)*.28,Math.sin(p)*.28,0],.012,3)}B.pop()}
 const kind=k%6,g1=['#d9a62c','#c0392b','#d98c2b','#6a8a3a','#e8e2d8','#a83a5a'][kind],g2=['#7aa83c','#e8d27a','#8a2f22','#e07a2b','#3f6f9c','#e8b820'][kind];
 if(kind===4){for(let i=0;i<8;i++)pot(B,-.6+(i%4)*.4,y,-.2+(i>>2)*.4,.13,i%2?'#c9ccd0':'#a9adb2')}
 else if(kind===5){for(let i=0;i<6;i++){B.mt('cloth').col(pick(CLOTH,k+i));B.box(-.72+(i%3)*.5,y,-.36+(i>>1)*.24,-.72+(i%3)*.5+.42,y+.1+rnd(k+i)*.2,-.36+(i>>1)*.24+.2)}}
 else for(let i=0;i<4;i++){const c=i%2?g1:g2,a=-.57+i*.38;B.mt('goods').col(c);B.ball(a,y-.05,0,.21,.26,.38,8,5,.5,1);B.mt('white').col('#7a5a38');B.box(a-.19,y,-.41,a+.19,y+.07,.41,'nsew')}
 if(k%3===0){   // a big umbrella
  B.mt('white').col('#8a6a3a');B.rod([0,0,-.05*f],[0,2.5,0],.03,5);const c=['#d8402c','#2a62b0','#e0a628','#2f8a52'][k%4];B.mt('cloth',5,30);for(let i=0;i<10;i++){const p=i/10*P2,q=(i+1)/10*P2,R=1.28;B.col(i%2?c:'#f2ead6');B.t3([Math.cos(p)*R,2.02,Math.sin(p)*R],[0,2.55,0],[Math.cos(q)*R,2.02,Math.sin(q)*R]);B.quad([Math.cos(q)*R,1.86,Math.sin(q)*R],[Math.cos(p)*R,1.86,Math.sin(p)*R],[Math.cos(p)*R,2.02,Math.sin(p)*R],[Math.cos(q)*R,2.02,Math.sin(q)*R])}}
 else{   // four poles and a striped awning
  B.mt('white').col('#7a5a38');for(const a of [-.76,.76]){B.rod([a,0,-.42*f],[a,2.35,-.42*f],.025,5);B.rod([a,0,.42*f],[a,2.0,.42*f],.025,5)}B.mt('stripe',5,40).col(['#d8402c','#2a62a0','#e09028','#2f8a4a'][k%4]);
  B.quad([-.9,1.92,.75*f],[.9,1.92,.75*f],[.9,2.4,-.5*f],[-.9,2.4,-.5*f],0,0,2.2,1.6);B.quad([-.9,1.74,.75*f],[.9,1.74,.75*f],[.9,1.92,.75*f],[-.9,1.92,.75*f],0,0,2.2,.25);bulb(B,.2,1.7,.1*f,230)}
 const w=words[k%words.length];V.board(B,0,1.72-(k%3===0?.35:-.0),.46*f*(k%3===0?.9:1.66),f>0?Math.PI/2:-Math.PI/2,1.1,.27,w,{bg:['#e8d6a0','#7a1f1a','#1f3f6a','#f0c030'][k%4],fg:['#4a1c14','#ffe26a','#ffffff','#7a1f1a'][k%4],worn:1});
 B.pop()};
// ---------- things left in the gullies ----------
V.bit=(A,B,D,b)=>{const s=b.seed,x=b.x*U,z=b.y*U;B.push(x,0,z,b.ang);
 if(b.kind===0)drum(B,0,0,0,.29,.88,pick(['#3f7fc0','#3f7fc0','#c0392b','#3a7d44'],s));
 else if(b.kind===1){pot(B,0,0,0,.2,'#c4c8cc');pot(B,-.34,0,.08,.15,'#d98c4b');pot(B,.3,0,.1,.13,'#b5653a')}
 else if(b.kind===2){B.mt('sack').col('#fff');B.ball(0,.2,0,.36,.24,.25,8,6);B.ball(.12,.46,.03,.33,.2,.24,8,6)}
 else if(b.kind===3)V.bicycle(B);
 else if(b.kind===4){const c=['#c8382a','#ece6da','#2f6f9f'][s%3];B.mt('white',3,40).col(c);B.box(-.22,.4,-.22,.22,.44,.22,'nsewtb');B.quad([-.2,.44,-.2],[-.24,.44,.2],[-.32,.9,.2],[-.32,.9,-.2]);for(const a of [-.19,.19])for(const e of [-.19,.19])B.rod([a,0,e*1.1],[a,.41,e],.022,4);for(const e of [-.22,.22])B.rod([-.24,.64,e],[.2,.62,e],.022,4)}
 else if(b.kind===5)for(const d of [-1,1]){B.mt('white').col(['#3f5f7d','#8a432c'][s%2]);B.push(d*.03,0,d*.1,.2);B.box(-.12,0,-.05,.14,.03,.05);B.pop()}
 else if(b.kind===6)V.goat(B,s);
 else{plant(B,D,0,0,0,rnd(s),1.5)}
 B.pop()};
V.bicycle=(B)=>{B.mt('white').col('#1c1a18');const W=(cx)=>{for(let i=0;i<14;i++){const p=i/14*P2,q=(i+1)/14*P2;B.rod([cx+Math.cos(p)*.33,.34+Math.sin(p)*.33,0],[cx+Math.cos(q)*.33,.34+Math.sin(q)*.33,0],.018,4)}B.col('#8a8d90');for(let i=0;i<6;i++){const p=i/6*Math.PI;B.rod([cx-Math.cos(p)*.32,.34-Math.sin(p)*.32,0],[cx+Math.cos(p)*.32,.34+Math.sin(p)*.32,0],.004,3)}B.col('#1c1a18')};W(-.52);W(.52);
 B.col('#23483a');B.tube([[-.52,.34,0],[-.05,.32,0],[-.18,.82,0],[-.52,.34,0]],.018);B.tube([[-.05,.32,0],[.38,.78,0],[-.16,.74,0]],.02);B.tube([[.52,.34,0],[.36,.92,0]],.018);B.col('#1a1614');B.rod([.36,.95,-.26],[.36,.95,.26],.016,4);B.ball(-.2,.88,0,.13,.05,.08,8,4);B.col('#5a5d60');B.box(-.8,.68,-.1,-.4,.7,.1,'nsewtb')};
V.goat=(B,s)=>{const c=pick(['#ece6da','#8a6248','#3a322c','#cdbfa8'],s);B.mt('cloth').col(c);B.ao(.7,1);B.ball(0,.46,0,.34,.18,.15,10,7);B.ball(.4,.66,0,.13,.1,.075,8,5);B.rod([.26,.5,0],[.38,.66,0],.07,6);for(const a of [-.2,.2])for(const e of [-.07,.07])B.rod([a,0,e],[a,.38,e],.026,4);B.col('#5a4a3a');for(const e of [-.04,.04])B.tube([[.36,.74,e],[.3,.86,e*1.4],[.22,.88,e*1.8]],.014);B.ao(1)};
V.cow=(B,c)=>{const s=c.seed,pale=rnd(s)>.4,k=pale?'#e8e1d3':'#c2a988';B.push(c.x*U,0,c.y*U,c.turn);B.mt('cloth').col(k);B.ao(.62,1);B.ball(0,.36,0,.92,.42,.5,14,9);B.ball(.28,.74,0,.26,.24,.2,9,6);B.ball(-.62,.42,0,.4,.36,.44,10,7);   // lying down, legs folded, a hump over the shoulder
 B.rod([.72,.42,-.02],[1.05,.76,-.06],.19,8);B.ball(1.18,.84,-.08,.27,.17,.14,10,6);B.col('#4a3a32');B.ball(1.4,.79,-.08,.09,.09,.1,7,5);B.col(k);for(const e of [-1,1]){B.ball(1.02,.86,-.08+e*.22,.05,.05,.14,6,4);B.ao(1);B.col('#5a4d3c');B.tube([[1.08,.97,-.08+e*.08],[1.05,1.14,-.08+e*.2],[1.1,1.3,-.08+e*.2]],.026,5);B.col(k);B.ao(.62,1)}
 B.col(k,-.12);B.ball(.55,.12,.4,.38,.1,.1,7,5);B.ball(.5,.12,-.42,.38,.1,.1,7,5);B.ball(-.5,.13,.46,.42,.12,.12,7,5);B.col('#4a3f36');if(pale){B.ball(-.2+rnd(s+1)*.3,.55,.26,.26,.24,.27,8,5)}B.ao(1);B.tube([[-.98,.4,0],[-1.15,.16,.06],[-1.0,.04,.3]],.02,4);B.ball(-.98,.04,.34,.07,.04,.07,6,4);
 B.mt('white').col('#e07a2b');B.tube([[.82,.62,.16],[.9,.44,0],[.84,.62,-.2]],.025,5);B.pop()};   // a marigold garland
// ---------- overhead: tarps, wires and washing ----------
V.overhead=(A,B,o)=>{const g=o.g,len=Math.hypot(g.b.x-g.a.x,g.b.y-g.a.y)||1,nx=-(g.b.y-g.a.y)/len,ny=(g.b.x-g.a.x)/len,cx=g.a.x+(g.b.x-g.a.x)*o.q,cy=g.a.y+(g.b.y-g.a.y)*o.q,s=o.seed,ang=Math.atan2(g.b.y-g.a.y,g.b.x-g.a.x);
 if(o.kind==='tarp'){const w=.95,h=g.w*U/2+.35,y=2.95+rnd(s)*.5,c=pick(['#3a78b8','#b8482f','#d9a62c','#3f7a50','#8a6a9a','#4a88c8'],s);B.push(cx*U,0,cy*U,ang);B.mt('tarp',5,24).col(c);const N=6;for(let i=0;i<N;i++){const a=-h+i/N*h*2,b=-h+(i+1)/N*h*2,q=t=>y-.32*(1-(t/h)*(t/h))+t*.05*(rnd(s+1)-.5);B.quad([-w,q(b),b],[w,q(b),b],[w,q(a),a],[-w,q(a),a],0,b/2,1,a/2)}
  B.mt('white').col('#3a2f24');for(const a of [-w,w])for(const b of [-h,h])B.wire([a,y,b],[a*1.2,y+.5,b*1.18],.02,.008,2);B.pop();return}
 const e=g.w/2+30,a=[(cx-nx*e)*U,0,(cy-ny*e)*U],b=[(cx+nx*e)*U,0,(cy+ny*e)*U];
 if(o.kind==='wire'){B.mt('white').col('#15120f');const y=2.9+rnd(s)*1.2;for(let i=0;i<1+s%3;i++)B.wire([a[0]+i*.05,y+i*.13,a[2]],[b[0]+(o.sag-.5)*.6,y+rnd(s+i)*.4,b[2]],.12+o.sag*.25,.011,5)}
 else{const y=2.75+rnd(s)*.35;V.washing(B,[a[0],y,a[2]],[b[0],y+.05,b[2]],s)}};
// the doors that open on a gully (the same doorways the ground paints a step for)
V.gullyDoors=(B,g)=>{const {a,b,w,seed:s}=g,len=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/len,ny=(b.x-a.x)/len;for(let i=0;i<len/200;i++){const q=rnd(s+i*3+50),sd=rnd(s+i+60)>.5?1:-1,o=sd*(w/2),px=a.x+(b.x-a.x)*q+nx*o,py=a.y+(b.y-a.y)*q+ny*o;
  if(!open(px-nx*sd*16,py-ny*sd*16)||V.cellAt(px+nx*sd*22,py+ny*sd*22)!==1)continue;let d=-14;while(d<30&&V.cellAt(px+nx*sd*d,py+ny*sd*d)===0)d+=3;const X=px+nx*sd*(d-7),Y=py+ny*sd*(d-7);
  door(B,X*U,0,Y*U,Math.atan2(-ny*sd,-nx*sd),.74,1.92,pick(['#4a7a8a','#8a4a3a','#5f7a4a','#7a5a38','#3f5f8a','#a07a3a'],s+i),rnd(s+i*5))}};
// ---------- the main lanes (js/lanes.js): a board over every way into a crossing, and lamps along the walls ----------
const ROW=.27,arrow=(g,x,y,r,turn)=>{g.save();g.translate(x,y);g.rotate(turn*Math.PI/2);g.beginPath();for(const [a,b] of [[0,-1],[.85,0],[.32,0],[.32,.95],[-.32,.95],[-.32,0],[-.85,0]])g.lineTo(a*r,b*r);g.closePath();g.fill();g.restore()};
const laneRows=(g,x,y,w,h,rows,title)=>{const n=rows.length+(title?1:0),k=h/n;g.fillStyle='#e9dfc3';g.fillRect(x,y,w,h);g.fillStyle='#17426b';g.fillRect(x+k*.09,y+k*.09,w-k*.18,h-k*.18);g.textBaseline='middle';const font=(q,s)=>g.font=`bold ${q}px system-ui,"Noto Sans Devanagari",sans-serif`;
 if(title){g.fillStyle='#e9dfc3';g.fillRect(x,y,w,k);g.fillStyle='#7a1f1a';g.textAlign='center';font(k*.62);g.fillText(title,x+w/2,y+k*.54,w-k*.5)}
 rows.forEach((r,i)=>{const c=y+(i+(title?1:0)+.5)*k;g.fillStyle='#fff';arrow(g,x+k*.62,c,k*.3,r.turn);font(k*.56);g.textAlign='right';g.fillStyle='#bcd4ea';g.fillText(r.far,x+w-k*.28,c+k*.04);const f=g.measureText(r.far).width;g.textAlign='left';g.fillStyle=r.home?'#ffd257':'#fff';g.fillText(r.name,x+k*1.15,c+k*.04,w-k*1.6-f)})};
V.laneBoard=(A,B,b)=>{const half=b.w/2-9,w=Math.min(2.5,b.w*U-.1),C=Math.cos(b.ang),N=Math.sin(b.ang),face=(rows,title,s)=>{const n=rows.length+(title?1:0);if(!n)return 0;const h=n*ROW,key=(title||'')+rows.map(r=>r.turn+r.name+r.far).join('|');
  V.board(B,b.x*U+C*s*.03,2.42+h/2,b.y*U+N*s*.03,s>0?b.ang:b.ang+Math.PI,w,h,key,{px:n*44,lit:150,off:.012,paint:(g,x,y,W,H)=>laneRows(g,x,y,W,H,rows,title)});return h};
 const h=Math.max(face(b.front,'',1),face(b.back.rows,b.back.lane,-1));B.push(b.x*U,0,b.y*U,b.ang+Math.PI/2);B.mt('white',4,60).col('#5f666b');B.ao(.8,1);for(const e of [-1,1])B.rod([e*half*U,0,0],[e*half*U,2.46+h,0],.032,6);B.ao(1);B.box(-half*U,2.42,-.018,half*U,2.42+h,.018,'nsewtb');B.pop();if(V.lamp)V.lamp(B,b.x*U,2.3,b.y*U,3.6,[.9,.8,.62])};
V.laneLamp=(B,l)=>{const x=l.x*U,z=l.y*U,X=l.hx*U,Z=l.hy*U;B.mt('white').col('#4a4f55');B.rod([x,0,z],[x,2.9,z],.03,5);B.tube([[x,2.9,z],[x+(X-x)*.5,3.05,z+(Z-z)*.5],[X,3,Z]],.02,4);B.mt('white',7,255).col('#fff0cf');B.ball(X,2.95,Z,.075,.06,.075,7,5);if(V.lamp)V.lamp(B,X,2.7,Z,6.4,[2.3,1.6,.86])};
V.buildLanes=()=>{for(const s of LANE_SIGNS)for(const b of s.boards)V.put(b.x,b.y,3.6,(A,B)=>V.laneBoard(A,B,b));for(const l of LANE_LAMPS)V.put(l.x,l.y,3.2,(A,B)=>V.laneLamp(B,l))};
// ---------- Dharavi ----------
V.buildDharavi=()=>{for(const h of HOUSES)V.put(h.x+h.w/2,h.y+h.h/2,h.two?5.6:3.2,(A,B,D)=>V.shanty(A,B,D,h));
 for(const g of GULLIES)V.put((g.a.x+g.b.x)/2,(g.a.y+g.b.y)/2,3,(A,B)=>V.gullyDoors(B,g));
 for(const s of STALLS)V.put(s.x,s.y,3,(A,B,D)=>V.stall(A,B,D,s,STALL_WORDS));for(const b of BITS)V.put(b.x,b.y,2,(A,B,D)=>V.bit(A,B,D,b));for(const c of COWS)V.put(c.x,c.y,2,(A,B)=>V.cow(B,c));V.buildLanes();
 for(const o of OVERHEAD){const g=o.g;V.put(g.a.x+(g.b.x-g.a.x)*o.q,g.a.y+(g.b.y-g.a.y)*o.q,4,(A,B)=>V.overhead(A,B,o))}
 const R=(r,h,fn)=>{V.put(r.x+r.w/2,r.y+r.h/2,h,(A,B,D)=>{V.solid(r.x,r.y,r.w,r.h,h);A.push(r.x*U,0,r.y*U);B.push(r.x*U,0,r.y*U);D.push(r.x*U,0,r.y*U);fn(A,B,D,r.w*U,r.h*U)})};
 R(MOSQUE,7,(A,B,D,w,h)=>{A.ao(.7,1).mt('plaster').col('#f2ead2');A.box(0,0,0,w,3.6,h,'nsew');A.ao(1).mt('roof').col('#e8e0cc');A.flat(0,0,w,h,3.6);A.mt('plaster').col('#2f8a5a');A.box(-.06,3.35,-.06,w+.06,3.75,h+.06,'nsew');for(let i=0;i<=8;i++){A.col('#f6f0de');const x=i/8*w;for(const z of [0,h])A.box(x-.12,3.75,z-.12,x+.12,4.15,z+.12)}
  A.mt('plaster').col('#f2ead2');A.cyl(w/2,3.6,h/2,1.75,1.75,.8,16,0);A.mt('ceramic',3,60).col('#2f9a62');A.ball(w/2,4.4,h/2,1.9,2.1,1.9,18,9,.42,1);A.mt('white',6,200).col('#e8c860');A.rod([w/2,6.4,h/2],[w/2,7.3,h/2],.04,6);A.ball(w/2,6.75,h/2,.13,.13,.13,8,5);
  for(const x of [.6,w-.6]){A.mt('plaster').col('#f2ead2');A.cyl(x,0,.6,.45,.38,7.4,10,1);A.col('#2f8a5a');A.cyl(x,5.2,.6,.62,.62,.14,10,1);A.cyl(x,7.4,.6,.55,.55,.12,10,1);A.mt('ceramic',3,60).col('#2f9a62');A.ball(x,7.5,.6,.42,.6,.42,10,6,.5,1);B.mt('white',7,120).col('#7affa8');B.cyl(x,5.36,.6,.6,.6,.05,10,0)}
  for(let i=0;i<4;i++){const x=1+i*1.67;B.mt('arch',1,220,i*40).col('#f6efd8');B.quad([x-.6,.3,h+.03],[x+.6,.3,h+.03],[x+.6,2.9,h+.03],[x-.6,2.9,h+.03])}V.board(B,w/2,3.05,h,Math.PI/2,2.6,.42,'मस्जिद',{bg:'#1f6a42',fg:'#f6f0de'})});
 R(TOILET,3.2,(A,B,D,w,h)=>{A.ao(.65,1).mt('ceramic').col('#7ab4d0');A.box(0,0,0,w,1.4,h,'nsew');A.mt('grime').col('#cfe0e8');A.box(0,1.4,0,w,3,h,'nsew');A.ao(1).mt('roof').col('#c8c2b4');A.box(-.15,3,-.15,w+.15,3.12,h+.15);for(let x=.5;x<w-.4;x+=1)door(B,x+.2,0,h,Math.PI/2,.62,1.95,'#4a7a9a',.1);V.board(B,w/2,2.55,h,Math.PI/2,2.2,.5,'शौचालय',{bg:'#1f5a80',fg:'#ffffff',worn:1});for(let i=0;i<2;i++)tank(A,1.4+i*2.6,3.12,h/2,.55,1.4)});
 R(TANK,5.4,(A,B,D,w,h)=>{A.ao(.7,1).mt('concrete').col('#d8d2c6');for(const x of [.4,w-.4])for(const z of [.4,h-.4])A.box(x-.16,0,z-.16,x+.16,2.2,z+.16,'nsew');A.ao(1);A.box(.1,2.2,.1,w-.1,2.42,h-.1,'nsewtb');tank(A,w/2,2.42,h/2,1.35,2.9);B.mt('white').col('#8a8d90');B.tube([[w-.3,2.4,h-.3],[w-.3,.9,h-.05],[w-.3,.9,h+.2]],.04,6);for(let i=0;i<7;i++)pot(B,-.6,0,.3+i*.7,.2,['#3f7fc0','#c0392b','#e0b820'][i%3])});
 R(STATION,6.5,(A,B,D,w,h)=>{A.ao(.72,1).mt('concrete').col('#e6e0d2');A.box(0,0,0,w,5,h,'nsw');A.wall(w,h,w,h/2+1.2,0,5);A.wall(w,h/2-1.2,w,0,0,5);A.ao(1);A.wall(w,h/2+1.2,w,h/2-1.2,2.7,5);A.mt('roof').col('#d0cabc');A.flat(0,0,w,h,5);A.mt('tin').col('#d8dcde');A.box(-.5,5.6,-.5,w+.5,5.75,h+.5,'nsewtb');A.mt('concrete').col('#b8b2a4');for(let x=.3;x<w;x+=2.3)for(const z of [.2,h-.2])A.box(x-.12,5,z-.12,x+.12,5.6,z+.12,'nsew');A.mt('white').col('#e8452c');A.box(-.03,3.9,-.03,w+.03,4.15,h+.03,'nsew');A.col('#2f7bff');A.box(-.03,4.2,-.03,w+.03,4.45,h+.03,'nsew');
  A.ao(.8,1).mt('glass',1,255,3).col('#ffffff');for(const z of [-.02,h+.02])z<0?A.wall(w-1,z,1,z,.9,3.6,true):A.wall(1,z,w-1,z,.9,3.6,true);A.ao(1);const cy=h/2;A.push(w,0,cy,-Math.PI/2);B.push(w,0,cy,-Math.PI/2);V.mouth(A,B,2.4,.5,2.2,{r:3,dep:4.4,dado:'#c0452c',key:'metro',at:[STATION.x+STATION.w,STATION.y+STATION.h/2,0]});A.pop();B.pop();A.mt('stairs').col('#d8d2c6');for(let i=0;i<5;i++)A.box(w+i*.18,0,cy-1.2,w+i*.18+.18,.5-i*.1,cy+1.2);
  A.mt('tin').col('#e8452c');A.box(w,2.85,cy-1.6,w+1.7,2.98,cy+1.6,'nsewtb');A.mt('white',7,90).col('#fff2d8');A.under(w+.45,cy-1.35,w+1.4,cy+1.35,2.84,1);V.lamp(B,w+.95,2.65,cy,7,[1.2,1.08,.9]);V.board(B,w+1.7,3.35,cy,0,3.0,.6,'DHARAVI METRO',{bg:'#17161f',fg:'#ffffff',lit:215});V.board(B,w,4.55,cy-2.6,0,.9,.9,'M',{bg:'#c0392b',fg:'#ffffff',size:.8,lit:215});V.board(B,w/2,3.2,h,Math.PI/2,6,.8,'DHARAVI METRO',{bg:'#17161f',fg:'#ffffff',lit:180})});
 V.put(HOME.x+HOME.w/2,HOME.y+HOME.h/2,3.4,(A,B,D)=>{const h=HOME;V.solid(h.x,h.y,h.w,h.h,3);A.push(h.x*U,0,h.y*U);B.push(h.x*U,0,h.y*U);D.push(h.x*U,0,h.y*U);const w=h.w*U,d=h.h*U;A.ao(.62,1).mt('slum').col('#7fb8b0');A.box(0,0,0,w,2.75,d,'nsew');A.ao(1).mt('tarp').col('#3f7fc0');A.quad([-.2,2.7,d+.25],[w+.2,2.7,d+.25],[w+.2,3.15,-.2],[-.2,3.15,-.2],0,0,5,3);A.mt('tin').col('#9fb2ba');A.wall(w,0,0,0,2.7,3.13);for(const [x,s] of [[0,1],[w,-1]])A.t3(s>0?[x,2.75,0]:[x,2.75,d],s>0?[x,2.75,d]:[x,2.75,0],[x,3.13,0]);
  for(const [a,b] of [[1.8,1.5],[6.2,2.3],[4,4.3],[9,1.2],[8.6,4.8]])tyre(B,a,3.16-b*.07,b);const dl=(HOME_DOOR.l-h.x)*U,dr=(HOME_DOOR.r-h.x)*U,dm=(dl+dr)/2;door(B,dm,0,d,Math.PI/2,1.05,2.1,'#4f8a7a',.9);win(B,dm-2.4,1.1,d,Math.PI/2,1,.9,.7);win(B,dm+2.4,1.1,d,Math.PI/2,1,.9,.6);bulb(B,dm+.75,2.15,d+.12,255);plant(B,D,dm-.85,0,d+.3,.4,1.3);
  if(save.homeMoved){B.mt('wood').col('#d8c0a0');for(const k of [0,1,2]){B.push(dm,.55+k*.5,d+.09,0);const a=(k%2?1:-1)*.14;B.quad([-.75,-.08-a,.02],[.75,-.08+a,.02],[.75,.1+a,.02],[-.75,.1-a,.02]);B.pop()}V.board(B,dm+1.35,1.75,d,Math.PI/2,1.1,.5,'TO LET',{bg:'#e8e0c8',fg:'#c0392b',worn:1})}});
 // the footbridges over the nala
 for(const l of FOOTBRIDGES)V.put(l+BRIDGE_W/2,NALA.y+NALA.h/2,2,(A,B)=>{A.push(l*U,0,NALA.y*U);const w=BRIDGE_W*U,h=NALA.h*U;B.push(l*U,0,NALA.y*U);for(const x of [0,w]){B.mt('white').col('#4a6a7a');for(let z=-.4;z<=h+.41;z+=(h+.8)/5)B.rod([x,0,z],[x,.95,z],.03,5);for(const y of [.5,.95])B.rod([x,y,-.4],[x,y,h+.4],.025,5)}});
 // the compound wall, with its gates left open
 const E=[3,4,5,6,0,1,2].map(k=>EDGE[k]);for(let i=1;i<E.length;i++)V.edgeWall(E[i-1],E[i],60,2.6,'grime','#cbbfa8')};
// a boundary wall along a line, only where the map is solid (so gates stay open); posts and a coping on top
V.edgeWall=(a,b,w,h,mat,col,o={})=>{const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(len/120)),ux=(b[0]-a[0])/len,uy=(b[1]-a[1])/len,ang=Math.atan2(uy,ux),st=len/n;let run=null;const flush=(from,to)=>{for(let f=from;f<to-1;f+=2400){const t=Math.min(to,f+2400),mx=a[0]+ux*(f+t)/2,my=a[1]+uy*(f+t)/2,L=(t-f)*U;V.put(mx,my,h,(A,B)=>{for(let q=f;q<t;q+=40)V.solid(a[0]+ux*q-w/2,a[1]+uy*q-w/2,w,w,h);A.push(mx*U,0,my*U,ang);A.ao(.6,1).mt(mat).col(col);const k=w*U/2;A.box(-L/2,0,-k,L/2,h,k,'nsew');A.ao(1).mt('concrete').col(col,-.12);A.box(-L/2,h,-k-.05,L/2,h+.1,k+.05);if(o.glass){B.push(mx*U,0,my*U,ang);B.mt('white',3,120).col('#7fb09a');for(let x=-L/2;x<L/2;x+=.35){const s=rnd(x*7+mx);B.t3([x,h+.1,0],[x+.1,h+.1,.02],[x+.04+s*.03,h+.2+s*.1,.01])}}})}};
 for(let i=0;i<n;i++){const t=(i+.5)*st,on=[0,-14,14].some(q=>V.cellAt(a[0]+ux*t-uy*q,a[1]+uy*t+ux*q)!==0);if(on&&run==null)run=i*st;if(!on&&run!=null){flush(run,i*st);run=null}}if(run!=null)flush(run,len)};
})();
