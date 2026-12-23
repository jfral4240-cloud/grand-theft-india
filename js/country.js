// The outskirts: open country north of Govandi along the harbour coast, as on the big Mumbai map. It reaches NORTH past
// the old top of the world, to CTOP, where the mainland begins. Govandi's north roads run out through their gates to a dirt
// coast road; muddy tracks go on north past fields, a village and salt pans, with mangroves all along the shore.
// At the far north end, in the mangroves, is Salim's compound: a tin-walled chop shop. Drive (or walk) in through its
// roller shutter and you are inside (js/garage.js), where he buys stolen vehicles. Its map marker only appears once
// Bunty has told you about him. This file loads before dharavi.js; dharavi.js calls countryBuild() after govandiBuild().
let COUNTRY=null;
const shoreX=y=>Math.max(y>4300?43750:0,y<5200?41700+2100*Math.min(1,Math.max(0,y/5200))+380*Math.sin(y/850)+Math.min(0,y)*.05:44050+150*Math.sin(y/650));   // where land meets the sea
const inCountry=(px,py)=>!!COUNTRY&&inPoly(COUNTRY.edge,px,py)&&px<shoreX(py);
const CHOP={walls:{x:36300,y:-9700,w:2600,h:1700},shed:{x:36700,y:-9600,w:1800,h:700},door:{x:37250,y:-8900,w:400},door2:{x:37950,y:-8900,w:400},gate:{x:37150,w:600}};
const SMUG={x:CHOP.door.x+CHOP.door.w/2,y:CHOP.door.y+40,name:'SALIM'};   // where the map marker points: the roller shutter
const chopOutside=()=>({x:SMUG.x,y:CHOP.door.y+(driving?driving.l/2+80:R+90),dir:Math.PI/2});   // where you come out
const PRICE={car:4000,taxi:3000,bike:2500,auto:1800};
const CTOP=-10000;   // the outskirts' north edge: the mainland (js/mainland.js) starts there
function countryBuild(){const r=prng(4242),N=CTOP;
 const edge=[[26400,4521],[26400,N],[WORLD.w,N],[WORLD.w,4980],[43445,4980],[27520,5175]];
 const tracks=[{x:26400,y:1500,w:13100,h:560,name:'COAST ROAD'},{x:39000,y:-3000,w:500,h:4560},{x:37200,y:-3500,w:2300,h:500},{x:37200,y:-8000,w:500,h:4500},
  {x:28950,y:CTOP,w:500,h:1560-CTOP,name:'CHECKPOINT ROAD'},{x:28950,y:-4500,w:8750,h:500,name:'VILLAGE ROAD'}];
 COUNTRY={edge,tracks,road:tracks[0],huts:[],fields:[],pans:[],trees:[],mangroves:[],junk:[],
  says:[null,null,null,null,null,null]};
 const C=COUNTRY,onTrack=(x,y,m)=>tracks.some(t=>inside(x,y,t,m)),W2=CHOP.walls,S2=CHOP.shed;
 // the ground: open inside the outline, the sea solid; Govandi's wall stays a wall except where its north roads pass
 fillPoly(edge,0);
 for(let j=Math.floor((CTOP-GY0)/CELL);j<Math.ceil((5300-GY0)/CELL);j++){const py=j*CELL+5+GY0,sx=shoreX(py);fillRow(j,sx,WORLD.w)}
 for(let i=3;i<edge.length;i++){const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length];fillCapsule(a,b,c,d,70,2)}
 for(const g of GOV.gates)if(g.y<6000){const q=g.road;fillRect({x:q.x+20,y:g.y-160,w:q.w-40,h:320},0)}
 for(const q of GOV.roads)if(q.v)fillRect({x:q.x+20,y:1500,w:q.w-40,h:2600},0);
 // Salim's compound: tin walls with a gap for the track, the shed (its shutter is the way in), junk in the yard
 const f=40,gate=CHOP.gate;
 for(const w of [{x:W2.x,y:W2.y,w:W2.w,h:f},{x:W2.x,y:W2.y,w:f,h:W2.h},{x:W2.x+W2.w-f,y:W2.y,w:f,h:W2.h},{x:W2.x,y:W2.y+W2.h-f,w:gate.x-W2.x,h:f},{x:gate.x+gate.w,y:W2.y+W2.h-f,w:W2.x+W2.w-gate.x-gate.w,h:f}])fillRect(w,2);
 fillRect(S2,2);
 for(const j of [{x:36450,y:-8700,w:390,h:170,ang:.2,col:'#7a3a2a'},{x:38250,y:-8650,w:390,h:170,ang:-.3,col:'#3a4a5a'},{x:36500,y:-8350,w:390,h:170,ang:-.1,col:'#5a5a4a'},
  {x:38350,y:-8300,w:200,h:200,drums:1},{x:36900,y:-8820,w:200,h:200,drums:1},{x:38560,y:-9330,w:260,h:160,tarp:1}]){C.junk.push(j);fillRect(j,2)}
 // fields, salt pans, a village along the cross track, huts on the coast road, trees
 for(const [x0,x1,y0,y1] of [[30100,33600,2400,4300],[34100,38300,2400,4300],[29800,33200,-8200,-6000],[33600,36300,-8200,-6400],[29800,33800,-2500,800],[34300,38500,-2500,800]])
  for(let y=y0;y+700<=y1+60;y+=900)C.fields.push({x:x0,y,w:x1-x0,h:760,seed:Math.floor(r()*1e6),crop:r()<.55});
 for(let y=-2700;y<900;y+=760)for(let x=39800;x+460<shoreX(y)-500;x+=560)C.pans.push({x,y,w:480,h:640});   // salt pans by the shore
 const hut=(x,y)=>{const h={x,y,w:380+r()*220,h:280+r()*140,seed:Math.floor(r()*1e6)};if(tracks.some(t=>hit(h,t,90))||GOV.roads.some(q=>hit(h,q,60))||C.huts.some(o=>hit(h,o,70)))return;C.huts.push(h);fillRect(h,2)};
 for(let x=27400;x<38600;x+=900+r()*900)if(!GOV.roads.some(q=>q.v&&x>q.x-500&&x<q.x+q.w+300))hut(x,520+r()*500);
 for(let x=29600;x<36700;x+=560+r()*260){hut(x,-4500-120-300-r()*160);hut(x,-4000+100+r()*140)}   // the village: a row of houses each side of the cross track
 for(let n=0;n<260;n++){const x=26700+r()*15000,y=CTOP+300+r()*(4800-CTOP);if(!inCountry(x,y)||onTrack(x,y,160)||inside(x,y,grow(W2,300))||inside(x,y,grow(DEVA.walls,300))||
  GOV.roads.some(q=>inside(x,y,q,120))||C.huts.some(h=>inside(x,y,h,160))||C.fields.some(o=>inside(x,y,o,40))||C.pans.some(o=>inside(x,y,o,60))||worldBlocked(x,y,60))continue;
  C.trees.push({x,y,r:90+r()*90,seed:n});fillCircle(x,y,28,2)}
 for(let y=CTOP+150;y<5100;y+=150+r()*170){const x=shoreX(y)-120-r()*320;if(C.pans.some(o=>inside(x,y,o,120)))continue;const m={x,y,r:80+r()*80,seed:Math.floor(r()*1e6)};C.mangroves.push(m);fillCircle(x,y,m.r*.75,2)}
 for(let n=0;n<26;n++){const x=W2.x+W2.w+60+r()*1400,y=W2.y+r()*W2.h;if(x<shoreX(y)-150){const m={x,y,r:90+r()*90,seed:n+900};C.mangroves.push(m);fillCircle(x,y,m.r*.75,2)}}   // the compound is half hidden in them
 devaBuild(C);   // Deva's truck yard (js/deva.js)
 for(const t of tracks)fillRect({x:t.x+20,y:t.y+20,w:t.w-40,h:t.h-40},0);   // keep every track open
 // painting
 for(let cx=24000;cx<WORLD.w;cx+=2048)for(let cy=CTOP;cy<GOV_H;cy+=2048){if(cy>5400&&cx+2048<42000)continue;const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.4,draw:()=>drawCountryChunk(ch)})}
 for(const t of tracks)add({...grow(t,40),layer:7.45,draw:()=>drawTrack2(t)});
 for(const fl of C.fields)add({...grow(fl,10),layer:7.46,draw:()=>drawField(fl)});
 for(const p of C.pans)add({...grow(p,20),layer:7.46,draw:()=>drawPan(p)});
 for(const h of C.huts)add({...grow(h,60),layer:7.7,draw:()=>drawHut(h)});
 for(const m of C.mangroves)add({x:m.x-m.r*1.6,y:m.y-m.r*1.6,w:m.r*3.2,h:m.r*3.2,layer:7.65,draw:()=>drawMangrove(m)});
 for(const t of C.trees)add({x:t.x-t.r-30,y:t.y-t.r-30,w:t.r*2+60,h:t.r*2+60,layer:7.8,draw:()=>drawCountryTree(t)});
 add({...grow(W2,120),layer:7.7,draw:drawCompound})}
function countryPeople(){const r=prng(4343),c=COUNTRY;   // villagers on the tracks, in the village and in the fields
 for(let n=0;n<16;n++){const t=c.tracks[Math.floor(r()*c.tracks.length)],along=t.w>t.h,x0=along?t.x+300+r()*(t.w-1500):t.x+t.w/2,y0=along?t.y+t.h/2:t.y+300+r()*(t.h-1500);
  const p={a:{x:x0,y:y0},b:{x:along?x0+600+r()*700:x0,y:along?y0:y0+600+r()*700},...look()};if(!worldBlocked(p.a.x,p.a.y)&&!worldBlocked(p.b.x,p.b.y))PEOPLE.push(p)}
 for(const fl of c.fields)if(r()<.45){const y0=fl.y+fl.h/2;PEOPLE.push({a:{x:fl.x+100,y:y0},b:{x:fl.x+fl.w-100,y:y0},...look(),v:30})}}
// the outskirts plus the harbour down Govandi's east side, as one outline (cut out of the dimmed 'rest of Mumbai')
function countryOutline(){const pts=[[26400,4521],[26400,CTOP],[WORLD.w,CTOP],[WORLD.w,GOV_H]];
 for(let y=GOV_H;y>=4980;y-=200)pts.push([Math.max(43800,shoreX(y)-300),y]);pts.push([43445,4980],[27520,5175]);return pts}
// ---------- painting ----------
function shorePath(y0,y1,toX){G.beginPath();G.moveTo(toX,y0);for(let y=y0;y<=y1;y+=40)G.lineTo(shoreX(y),y);G.lineTo(shoreX(y1),y1);G.lineTo(toX,y1);G.closePath()}
function drawCountryChunk(ch){const c=COUNTRY,y0=ch.y-40,y1=ch.y+ch.h+40;
 if(ch.y<5400){G.save();G.beginPath();c.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.clip();   // dry scrub
  gr(ch.x,ch.y,ch.w,ch.h,'#9a9466');for(let i=0;i<500;i++){const s=ch.x*7+ch.y*3+i*1.7;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,8+rnd(s+.6)*22,5,i%4?'rgba(70,64,40,.18)':'rgba(120,140,70,.35)')}
  for(let i=0;i<22;i++){const s=ch.x+ch.y+i*9.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.2)*ch.h,40+rnd(s+.4)*60,22+rnd(s+.5)*30,0,'rgba(110,128,62,.35)')}G.restore()}
 if(ch.x+ch.w<40500)return;
 G.save();G.lineJoin='round';G.beginPath();for(let y=y0;y<=y1;y+=40)G[y===y0?'moveTo':'lineTo'](shoreX(y)-60,y);G.strokeStyle='#bfae80';G.lineWidth=260;G.stroke();G.restore();   // mud and sand
 shorePath(y0,y1,WORLD.w+100);G.fillStyle='#2c5566';G.fill();   // the harbour
 for(let i=0;i<40;i++){const s=ch.x*3+ch.y+i*4.3,wx=ch.x+rnd(s)*ch.w,wy=ch.y+rnd(s+.5)*ch.h;if(wx>shoreX(wy)+80)gl([[wx,wy],[wx+40,wy-10],[wx+80,wy]],'rgba(200,225,230,.25)',5,'round')}
 G.save();G.beginPath();for(let y=y0;y<=y1;y+=40)G[y===y0?'moveTo':'lineTo'](shoreX(y)+14,y);G.strokeStyle='rgba(230,240,240,.45)';G.lineWidth=10;G.stroke();G.restore()}   // surf
function drawTrack2(r){gr(r.x,r.y,r.w,r.h,'#7d6d52');const along=r.w>r.h;   // dirt with tyre ruts and puddles
 for(let s=0;s<(along?r.w:r.h);s+=37)for(const o of [.3,.7])along?gr(r.x+s,r.y+r.h*o-6,22,12,'rgba(40,32,22,.25)'):gr(r.x+r.w*o-6,r.y+s,12,22,'rgba(40,32,22,.25)');
 for(let s=400;s<(along?r.w:r.h);s+=1300){const px=along?r.x+s:r.x+r.w*.4,py=along?r.y+r.h*.55:r.y+s;ge(px,py,70,36,along?0:Math.PI/2,'rgba(70,90,100,.45)')}}
function drawField(f){gr(f.x,f.y,f.w,f.h,f.crop?'#6f8a3c':'#8a6d43');for(let y=f.y+20;y<f.y+f.h;y+=40)gr(f.x+10,y,f.w-20,8,f.crop?'rgba(40,70,20,.45)':'rgba(60,40,20,.35)');
 G.strokeStyle='#5a4a32';G.lineWidth=8;G.strokeRect(f.x,f.y,f.w,f.h)}
function drawPan(p){gr(p.x-14,p.y-14,p.w+28,p.h+28,'#8a7a5a');gr(p.x,p.y,p.w,p.h,'#9fb8bd');for(let i=0;i<14;i++)ge(p.x+rnd(p.x+i)*p.w,p.y+rnd(p.y+i)*p.h,30,14,0,'rgba(245,245,240,.7)')}   // shallow brine, salt crust
function drawHut(h){gr(h.x+18,h.y+18,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,['#8a6a46','#7a7a76','#9a5a3a'][h.seed%3]);for(let x=h.x;x<h.x+h.w;x+=34)gr(x,h.y,4,h.h,'rgba(0,0,0,.15)');
 gr(h.x+h.w/2-40,h.y+h.h,80,30,'#4a3a2a')}
function drawMangrove(m){for(let i=0;i<5;i++){const a=i*1.26+m.seed,d=m.r*.5;gd(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,m.r*.7,i%2?'#2f5a34':'#3a6a3c')}gd(m.x,m.y,m.r*.6,'#46784a')}
function drawCountryTree(t){gd(t.x+18,t.y+18,t.r,'rgba(0,0,0,.25)');gd(t.x,t.y,t.r,'#5f7f3a');gd(t.x-t.r*.25,t.y-t.r*.25,t.r*.6,'#6f9044')}
function drawShell(j){G.save();G.translate(j.x+j.w/2,j.y+j.h/2);G.rotate(j.ang);const l=j.w,w=j.h;   // a stripped car: no wheels, no doors, rust
 gr(-l/2+12,-w/2+12,l,w,'rgba(0,0,0,.3)');gr(-l/2,-w/2,l,w,j.col);gr(-l/2+60,-w/2+18,l-150,w-36,'#2a2420');for(let i=0;i<6;i++)ge(-l/2+rnd(i+l)*l,-w/2+rnd(i+w)*w,22,12,0,'rgba(140,70,30,.6)');
 for(const s of [-1,1])for(const e of [-1,1])gr(s*l*.3-12,e*w/2-14,24,28,'#1a1a1a');G.restore()}
function drawCompound(){const W2=CHOP.walls,S2=CHOP.shed,D=CHOP.door,g=CHOP.gate;
 gr(W2.x,W2.y,W2.w,W2.h,'#5f5a4f');for(let i=0;i<90;i++)ge(W2.x+rnd(i)*W2.w,W2.y+rnd(i+.4)*W2.h,30+rnd(i+.7)*50,14+rnd(i+.2)*20,0,i%3?'rgba(20,18,16,.3)':'rgba(90,70,40,.35)');   // mud and oil
 for(const j of COUNTRY.junk){if(j.drums){for(let k=0;k<4;k++)gd(j.x+50+(k%2)*100,j.y+50+Math.floor(k/2)*100,44,['#2f5a8f','#8a2f22'][k%2]);continue}
  if(j.tarp){gp([[j.x,j.y+20],[j.x+j.w,j.y],[j.x+j.w-10,j.y+j.h],[j.x+10,j.y+j.h-10]],'#2f5f8a');continue}drawShell(j)}
 gr(S2.x+24,S2.y+24,S2.w,S2.h,'rgba(0,0,0,.35)');gr(S2.x,S2.y,S2.w,S2.h,'#6f6a62');for(let x=S2.x;x<S2.x+S2.w;x+=36)gr(x,S2.y,8,S2.h,'rgba(0,0,0,.18)');   // corrugated tin roof
 for(let i=0;i<6;i++)gr(S2.x+rnd(i+3)*S2.w,S2.y+rnd(i+5)*S2.h,90,50,'rgba(140,70,30,.45)');   // rust patches
 gr(D.x,D.y-60,D.w,60,'#3a3d40');for(let y=D.y-56;y<D.y;y+=10)gr(D.x,y,D.w,4,'#55595d');gt('KEEP OUT',D.x+D.w/2,D.y-18,22,'rgba(230,80,60,.85)');   // the roller shutter
 const D2=CHOP.door2;gr(D2.x,D2.y-60,D2.w,60,'#2f5a3a');for(let y=D2.y-56;y<D2.y;y+=10)gr(D2.x,y,D2.w,4,'#3f7a4f');gt('SYNDICATE LOCKER',D2.x+D2.w/2,D2.y-18,20,'rgba(235,240,220,.85)');   // the crew's own shutter: the car locker (js/locker.js)
 gp([[D2.x+D2.w/2-20,D2.y-96],[D2.x+D2.w/2+30,D2.y-84],[D2.x+D2.w/2-20,D2.y-72]],'#4fae6a');gl([[D2.x+D2.w/2-20,D2.y-100],[D2.x+D2.w/2-20,D2.y-64]],'#ddd',4);   // its green flag
 const top=W2.y,bot=W2.y+W2.h;for(const [x0,y0,w0,h0] of [[W2.x,top,W2.w,40],[W2.x,top,40,W2.h],[W2.x+W2.w-40,top,40,W2.h],[W2.x,bot-40,g.x-W2.x,40],[g.x+g.w,bot-40,W2.x+W2.w-g.x-g.w,40]]){
  gr(x0,y0,w0,h0,'#7a7468');for(let k=0;k<Math.max(w0,h0);k+=30)w0>h0?gr(x0+k,y0,10,h0,'rgba(0,0,0,.2)'):gr(x0,y0+k,w0,10,'rgba(0,0,0,.2)')}   // tin walls
 gl([[W2.x+W2.w-200,W2.y+200],[W2.x+W2.w-200,W2.y+260]],'#2a2a2a',14);gd(W2.x+W2.w-200,W2.y+200,26,'#e8e2c0')}   // a floodlight on a pole
function drawSmuggler(t){if(V3.recording)return V3.live.smuggler(t);if(!COUNTRY)return;const s={x:CHOP.gate.x+CHOP.gate.w+90,y:CHOP.walls.y+CHOP.walls.h-150};   // the lookout and his dog by the gate
 if(Math.abs(s.x-camX-W/2)>W||Math.abs(s.y-camY-H/2)>H)return;
 person(s.x,s.y,Math.PI/2+Math.sin(t*.5)*.6,{shirt:'#2a2a2a',hair:'#17110d',v:0,ph:0},t,false);
 const dx=s.x+90,dy=s.y+40,wag=Math.sin(t*8)*.4;ge(dx,dy,34,16,0,'#8a6a4a');gd(dx+34,dy-4,13,'#7a5a3a');gl([[dx-32,dy],[dx-52,dy-10+wag*10]],'#7a5a3a',6,'round')}
// ---------- selling to Salim (inside: js/garage.js) ----------
const sellPrice=c=>c.mod?Math.round(modOf(c).price*(.4+.6*(c.hp??100)/100)/500)*500:Math.round((PRICE[c.k]||1500)*(.3+.7*(c.hp??100)/100)/50)*50;
function chopDoorCheck(){const D=CHOP.door,reach=driving?driving.l/2+70:R+30;   // into the chop shop through the shutter, on foot or driving
 if(!save.metSalim)return false;   // Salim meets you in the yard first
 if(P.x>D.x&&P.x<D.x+D.w&&P.y<D.y+reach&&P.y>D.y-10){if(bigRide(driving)){if(!thought)think(save.hijackStarted?'Salim: "Trucks and buses I do not touch. Take it to Deva\'s yard."':'Salim: "Trucks and buses I do not touch. Too big to strip, too easy to trace."',3200);return true}goThrough('garage');return true}
 const E=CHOP.door2;if(P.x>E.x&&P.x<E.x+E.w&&P.y<E.y+reach&&P.y>E.y-10){   // the green one: the syndicate's car locker (js/locker.js)
  if(driving&&driving.junker){if(!thought)think('Salim: "My bike stays in the yard, beta."',2400);return true}
  if(bigRide(driving)){if(!thought)think('Too big for the locker.',2200);return true}
  if(driving&&stored().length>=LOCKER.max){if(!thought)think(`The locker is full. ${LOCKER.max} cars is a lot of cars.`,2600);return true}
  goThrough('locker');return true}
 return false}
function countryPlace(){const c=COUNTRY;if(inside(P.x,P.y,grow(DEVA.walls,150)))return "OUTSKIRTS · DEVA'S TRUCK YARD";if(inside(P.x,P.y,grow(CHOP.walls,200)))return 'OUTSKIRTS · THE MANGROVES';const t=c.tracks.find(t=>inside(P.x,P.y,t,60));if(t)return t.name?'OUTSKIRTS · '+t.name:'OUTSKIRTS · MUD TRACK';
 if(c.pans.some(p=>inside(P.x,P.y,p,60)))return 'OUTSKIRTS · SALT PANS';if(c.fields.some(f=>inside(P.x,P.y,f)))return 'OUTSKIRTS · FIELDS';
 if(P.y>-5600&&P.y<-3200&&P.x>29500&&P.x<36600)return 'OUTSKIRTS · VILLAGE';return P.x>shoreX(P.y)-700?'OUTSKIRTS · MANGROVES':'OUTSKIRTS · OPEN COUNTRY'}
// ---------- the minimap and big map ----------
function countryMinimap(){const c=COUNTRY;if(!c)return;
 G.save();G.beginPath();c.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.clip();gr(26000,CTOP,20000,5400-CTOP,'#a39d78');G.restore();   // scrub
 for(const f of c.fields)gr(f.x,f.y,f.w,f.h,f.crop?'#7f9a4c':'#9a7d53');for(const p of c.pans)gr(p.x,p.y,p.w,p.h,'#c3d3d6');
 G.beginPath();for(let y=CTOP;y<=GOV_H;y+=200)G[y>CTOP?'lineTo':'moveTo'](shoreX(y)-60,y);G.strokeStyle='#bfae80';G.lineWidth=260;G.stroke();   // shore
 G.beginPath();G.moveTo(WORLD.w+100,CTOP);for(let y=CTOP;y<=GOV_H;y+=200)G.lineTo(shoreX(y),y);G.lineTo(WORLD.w+100,GOV_H);G.closePath();G.fillStyle='#2c5566';G.fill();   // the harbour
 for(const m of c.mangroves)gd(m.x,m.y,m.r,'#3a6a3c');for(const t of c.trees)gd(t.x,t.y,t.r*.8,'#6a8a44');
 for(const t of c.tracks)gr(t.x,t.y,t.w,t.h,'#d8d0b8');for(const q of GOV.roads)if(q.v)gr(q.x,1500,q.w,3700,'#d8d0b8');
 for(const h of c.huts)gr(h.x,h.y,h.w,h.h,'#5a4636');gr(CHOP.walls.x,CHOP.walls.y,CHOP.walls.w,CHOP.walls.h,'#6a655c');gr(CHOP.shed.x,CHOP.shed.y,CHOP.shed.w,CHOP.shed.h,'#3c3a36')}
