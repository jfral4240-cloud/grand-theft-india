// The outskirts: open country north of Govandi, on the coast, as on the big Mumbai map: Govandi's north roads run out
// through their gates to a dirt coast road; scrub, fields, a few village huts; mangroves along the shore; the harbour
// to the east (it carries on down past Govandi). On the shore is Salim's yard: a smuggler who buys stolen vehicles.
// Bunty tells you about him on his call; only then does the yard get a marker on the map.
// This file loads before dharavi.js; dharavi.js calls countryBuild() right after govandiBuild().
let COUNTRY=null;
const shoreX=y=>Math.max(y>4300?43750:0,y<5200?41700+2100*Math.min(1,y/5200)+380*Math.sin(y/850):44050+150*Math.sin(y/650));   // where land meets the sea
const inCountry=(px,py)=>!!COUNTRY&&inPoly(COUNTRY.edge,px,py)&&px<shoreX(py);
const SMUG={x:41000,y:2850,name:'SALIM'};   // the smuggler stands in his yard
const PRICE={car:4000,taxi:3000,bike:2500,auto:1800};
function countryBuild(){const r=prng(4242);
 const edge=[[26400,4521],[26400,0],[45500,0],[45500,4980],[43445,4980],[27520,5175]];
 const road={x:26400,y:1500,w:15600,h:560};   // the dirt coast road
 const yard={x:40300,y:2300,w:1500,h:1500},drive={x:40800,y:road.y+road.h,w:600,h:yard.y-road.y-road.h+40};
 const jetty={x:yard.x+yard.w,y:2950,w:0,h:240};jetty.w=shoreX(3070)+1100-jetty.x;
 const shed={x:40420,y:3180,w:720,h:520},containers=[{x:41260,y:3330,w:460,h:180,col:'#2f6f8f'},{x:41260,y:3540,w:460,h:180,col:'#c0392b'},{x:40420,y:2420,w:420,h:170,col:'#d98c2b'}];
 COUNTRY={edge,road,yard,drive,jetty,shed,containers,huts:[],fields:[],trees:[],mangroves:[],people:[],
  says:['Only scrub and marshland that way. (More of Mumbai opens in later updates.)','The road north ends here. (More of Mumbai opens in later updates.)',null,null,null,null]};
 // the ground: open inside the outline, the sea solid; Govandi's wall stays a wall except where its north roads pass
 fillPoly(edge,0);
 for(let j=0;j<Math.ceil(5300/CELL);j++){const py=j*CELL+5,sx=shoreX(py);fillRow(j,sx,WORLD.w)}
 for(let i=0;i<edge.length;i++){const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length];if(i>=3)fillCapsule(a,b,c,d,70,2)}
 for(const g of GOV.gates)if(g.y<6000){const q=g.road;fillRect({x:q.x+20,y:g.y-160,w:q.w-40,h:320},0)}
 for(const q of GOV.roads)if(q.v)fillRect({x:q.x+20,y:road.y,w:q.w-40,h:2600},0);   // the roads carry on up to the coast road
 // fields between the roads, huts and trees along the coast road
 for(const [x0,x1] of [[30100,33600],[34100,38300]])for(let y=2500;y<4300;y+=900)COUNTRY.fields.push({x:x0,y,w:x1-x0,h:760,seed:Math.floor(r()*1e6),crop:r()<.5});
 for(let x=27400;x<39800;x+=900+r()*900){if(GOV.roads.some(q=>q.v&&x>q.x-500&&x<q.x+q.w+300))continue;
  const h={x,y:520+r()*500,w:420+r()*200,h:300+r()*120,seed:Math.floor(r()*1e6)};COUNTRY.huts.push(h);fillRect(h,2)}
 for(let n=0;n<140;n++){const x=26700+r()*15000,y=200+r()*4600;if(!inCountry(x,y)||inside(x,y,road,180)||inside(x,y,grow(yard,300))||inside(x,y,drive,120)||
  GOV.roads.some(q=>inside(x,y,q,120))||COUNTRY.huts.some(h=>inside(x,y,h,160))||COUNTRY.fields.some(f=>inside(x,y,f,40))||worldBlocked(x,y,60))continue;
  COUNTRY.trees.push({x,y,r:90+r()*90,seed:n});fillCircle(x,y,28,2)}
 for(let y=150;y<5100;y+=150+r()*170){const x=shoreX(y)-120-r()*320;if(y>2700&&y<3400||inside(x,y,grow(yard,250)))continue;   // mangroves, with the jetty's bit of beach left clear
  const m={x,y,r:80+r()*80,seed:Math.floor(r()*1e6)};COUNTRY.mangroves.push(m);fillCircle(x,y,m.r*.75,2)}
 // Salim's yard: a fence with an opening to the road and one onto the jetty
 const f=40,Y=yard;for(const w of [{x:Y.x,y:Y.y,w:drive.x-Y.x,h:f},{x:drive.x+drive.w,y:Y.y,w:Y.x+Y.w-drive.x-drive.w,h:f},{x:Y.x,y:Y.y+Y.h-f,w:Y.w,h:f},{x:Y.x,y:Y.y,w:f,h:Y.h},
  {x:Y.x+Y.w-f,y:Y.y,w:f,h:jetty.y-Y.y},{x:Y.x+Y.w-f,y:jetty.y+jetty.h,w:f,h:Y.y+Y.h-jetty.y-jetty.h}])fillRect(w,2);
 fillRect(drive,0);fillRect(shed,2);for(const c of containers)fillRect(c,2);
 fillRect({x:jetty.x-f,y:jetty.y+20,w:jetty.w+f,h:jetty.h-40},0);   // walk out along the jetty
 // painting: chunks of ground, sea and shore, then everything on top
 for(let cx=24000;cx<WORLD.w;cx+=2048)for(let cy=0;cy<WORLD.h;cy+=2048){if(cy>5400&&cx+2048<42000)continue;const ch={x:cx,y:cy,w:2048,h:2048};add({...ch,layer:7.4,draw:()=>drawCountryChunk(ch)})}
 add({...grow(road,40),layer:7.45,draw:()=>drawCoastRoad(road)});add({...grow(drive,40),layer:7.45,draw:()=>drawCoastRoad(drive)});
 for(const fl of COUNTRY.fields)add({...grow(fl,10),layer:7.46,draw:()=>drawField(fl)});
 for(const h of COUNTRY.huts)add({...grow(h,60),layer:7.7,draw:()=>drawHut(h)});
 for(const m of COUNTRY.mangroves)add({x:m.x-m.r*1.6,y:m.y-m.r*1.6,w:m.r*3.2,h:m.r*3.2,layer:7.65,draw:()=>drawMangrove(m)});
 for(const t of COUNTRY.trees)add({x:t.x-t.r-30,y:t.y-t.r-30,w:t.r*2+60,h:t.r*2+60,layer:7.8,draw:()=>drawCountryTree(t)});
 add({x:yard.x-80,y:yard.y-80,w:jetty.x+jetty.w-yard.x+700,h:yard.h+160,layer:7.7,draw:drawYard})}
function countryPeople(){const r=prng(4343),c=COUNTRY;   // villagers on the coast road and in the fields (once the people list exists)
 for(let n=0;n<10;n++){const x0=27000+r()*13000,y0=c.road.y+120+r()*(c.road.h-240),p={a:{x:x0,y:y0},b:{x:Math.min(39900,x0+600+r()*900),y:y0},...look()};if(!worldBlocked(p.b.x,p.b.y)&&!worldBlocked(x0,y0))PEOPLE.push(p)}
 for(const fl of c.fields)if(r()<.5){const y0=fl.y+fl.h/2;PEOPLE.push({a:{x:fl.x+100,y:y0},b:{x:fl.x+fl.w-100,y:y0},...look(),v:30})}}
// the outskirts plus the harbour down Govandi's east side, as one outline (cut out of the dimmed 'rest of Mumbai')
function countryOutline(){const pts=[[26400,4521],[26400,0],[WORLD.w,0],[WORLD.w,WORLD.h]];
 for(let y=WORLD.h;y>=4980;y-=200)pts.push([Math.max(43800,shoreX(y)-300),y]);pts.push([43445,4980],[27520,5175]);return pts}
// ---------- painting ----------
function shorePath(y0,y1,toX){G.beginPath();G.moveTo(toX,y0);for(let y=y0;y<=y1;y+=40)G.lineTo(shoreX(y),y);G.lineTo(shoreX(y1),y1);G.lineTo(toX,y1);G.closePath()}
function drawCountryChunk(ch){const c=COUNTRY,y0=ch.y-40,y1=ch.y+ch.h+40;
 if(ch.y<5400){G.save();G.beginPath();c.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.clip();   // dry scrub
  gr(ch.x,ch.y,ch.w,ch.h,'#9a9466');for(let i=0;i<500;i++){const s=ch.x*7+ch.y*3+i*1.7;gr(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.3)*ch.h,8+rnd(s+.6)*22,5,i%4?'rgba(70,64,40,.18)':'rgba(120,140,70,.35)')}
  for(let i=0;i<22;i++){const s=ch.x+ch.y+i*9.1;ge(ch.x+rnd(s)*ch.w,ch.y+rnd(s+.2)*ch.h,40+rnd(s+.4)*60,22+rnd(s+.5)*30,0,'rgba(110,128,62,.35)')}G.restore()}
 if(ch.x+ch.w<41500)return;
 G.save();G.lineJoin='round';G.beginPath();for(let y=y0;y<=y1;y+=40)G[y===y0?'moveTo':'lineTo'](shoreX(y)-60,y);G.strokeStyle='#cdbb8a';G.lineWidth=260;G.stroke();G.restore();   // sand
 shorePath(y0,y1,WORLD.w+100);G.fillStyle='#2c5566';G.fill();   // the harbour
 for(let i=0;i<40;i++){const s=ch.x*3+ch.y+i*4.3,wx=ch.x+rnd(s)*ch.w,wy=ch.y+rnd(s+.5)*ch.h;if(wx>shoreX(wy)+80)gl([[wx,wy],[wx+40,wy-10],[wx+80,wy]],'rgba(200,225,230,.25)',5,'round')}
 G.save();G.beginPath();for(let y=y0;y<=y1;y+=40)G[y===y0?'moveTo':'lineTo'](shoreX(y)+14,y);G.strokeStyle='rgba(230,240,240,.45)';G.lineWidth=10;G.stroke();G.restore()}   // surf
function drawCoastRoad(r){gr(r.x,r.y,r.w,r.h,'#7d6d52');const along=r.w>r.h;   // dirt with tyre ruts
 for(let s=0;s<(along?r.w:r.h);s+=37)for(const o of [.3,.7])along?gr(r.x+s,r.y+r.h*o-6,22,12,'rgba(40,32,22,.25)'):gr(r.x+r.w*o-6,r.y+s,12,22,'rgba(40,32,22,.25)')}
function drawField(f){gr(f.x,f.y,f.w,f.h,f.crop?'#6f8a3c':'#8a6d43');for(let y=f.y+20;y<f.y+f.h;y+=40)gr(f.x+10,y,f.w-20,8,f.crop?'rgba(40,70,20,.45)':'rgba(60,40,20,.35)');
 G.strokeStyle='#5a4a32';G.lineWidth=8;G.strokeRect(f.x,f.y,f.w,f.h)}
function drawHut(h){gr(h.x+18,h.y+18,h.w,h.h,'rgba(0,0,0,.3)');gr(h.x,h.y,h.w,h.h,['#8a6a46','#7a7a76','#9a5a3a'][h.seed%3]);for(let x=h.x;x<h.x+h.w;x+=34)gr(x,h.y,4,h.h,'rgba(0,0,0,.15)');
 gr(h.x+h.w/2-40,h.y+h.h,80,30,'#4a3a2a')}
function drawMangrove(m){for(let i=0;i<5;i++){const a=i*1.26+m.seed,d=m.r*.5;gd(m.x+Math.cos(a)*d,m.y+Math.sin(a)*d,m.r*.7,i%2?'#2f5a34':'#3a6a3c')}gd(m.x,m.y,m.r*.6,'#46784a')}
function drawCountryTree(t){gd(t.x+18,t.y+18,t.r,'rgba(0,0,0,.25)');gd(t.x,t.y,t.r,'#5f7f3a');gd(t.x-t.r*.25,t.y-t.r*.25,t.r*.6,'#6f9044')}
function drawYard(){const c=COUNTRY,Y=c.yard,J=c.jetty;
 gr(Y.x,Y.y,Y.w,Y.h,'#6d675c');for(let i=0;i<60;i++)gr(Y.x+rnd(i)*Y.w,Y.y+rnd(i+.5)*Y.h,40,6,'rgba(0,0,0,.15)');   // packed earth, oil stains
 for(let i=0;i<8;i++)ge(Y.x+200+rnd(i+9)*(Y.w-400),Y.y+300+rnd(i+3)*(Y.h-600),60,30,0,'rgba(20,18,16,.35)');
 gr(J.x,J.y,J.w,J.h,'#8a6a46');for(let x=J.x;x<J.x+J.w;x+=50)gr(x,J.y,6,J.h,'rgba(0,0,0,.25)');   // the jetty
 const bx=J.x+J.w-300,by=J.y+J.h+60;G.save();G.translate(bx,by);G.beginPath();G.moveTo(-320,-90);G.lineTo(220,-90);G.quadraticCurveTo(360,0,220,90);G.lineTo(-320,90);G.closePath();G.fillStyle='#e8e2d8';G.fill();
 gr(-200,-50,220,100,'#2f6f8f');gr(-300,-80,60,160,'#3a3a3a');G.restore();   // the boat
 for(const w of [[Y.x,Y.y,Y.w,40],[Y.x,Y.y+Y.h-40,Y.w,40],[Y.x,Y.y,40,Y.h],[Y.x+Y.w-40,Y.y,40,Y.h]])gr(...w,'#4a4a4a');   // corrugated fence
 gr(c.drive.x,Y.y,c.drive.w,40,'#6d675c');gr(Y.x+Y.w-40,J.y,40,J.h,'#8a6a46');
 for(const x0 of [c.drive.x,c.drive.x+c.drive.w-20])gr(x0,Y.y-30,20,100,'#2a2a2a');
 const s=c.shed;gr(s.x+20,s.y+20,s.w,s.h,'rgba(0,0,0,.3)');gr(s.x,s.y,s.w,s.h,'#5d6a72');for(let x=s.x;x<s.x+s.w;x+=40)gr(x,s.y,6,s.h,'rgba(255,255,255,.12)');
 for(const k of c.containers){gr(k.x+14,k.y+14,k.w,k.h,'rgba(0,0,0,.3)');gr(k.x,k.y,k.w,k.h,k.col);for(let x=k.x+10;x<k.x+k.w;x+=30)gr(x,k.y,6,k.h,'rgba(0,0,0,.2)')}
 gr(SMUG.x-110,SMUG.y-60,220,60,'#7a5a3a');gt('SALIM AUTO PARTS',Y.x+Y.w/2,Y.y-60,40,'rgba(255,240,200,.85)')}   // his table, and a sign over the gate
function drawSmuggler(t){if(!COUNTRY)return;const s=SMUG;if(Math.abs(s.x-camX-W/2)>W||Math.abs(s.y-camY-H/2)>H)return;
 person(s.x,s.y+50,-Math.PI/2+Math.sin(t*.7)*.3,{shirt:'#3a3a3a',hair:'#17110d',v:0,ph:0},t,false);
 if(driving&&nearSmuggler()&&!paused){const p=sellPrice(driving),txt=driving.wrecked?'SALIM: "NO SCRAP"':`${K('E')}: SELL FOR ₹${p}`;gr(s.x-150,s.y-110,300,34,'rgba(0,0,0,.78)');gt(txt,s.x,s.y-86,18,'#7ff0ad')}}
// ---------- selling to Salim ----------
const nearSmuggler=()=>!!COUNTRY&&area==='dharavi'&&inside(P.x,P.y,COUNTRY.yard,0)&&Math.hypot(P.x-SMUG.x,P.y-SMUG.y)<700;
const sellPrice=c=>Math.round((PRICE[c.k]||1500)*(.3+.7*(c.hp??100)/100)/50)*50;
function sellRide(){const c=driving;if(c.wrecked){think('Salim: "I don\'t buy scrap."',2400);return}
 const price=sellPrice(c);driving=null;save.money=(save.money||0)+price;save.txns=save.txns||[];save.txns.push({from:'SALIM',amt:price,at:Date.now()});
 P.x=SMUG.x+140;P.y=SMUG.y+180;dir=-Math.PI/2;writeSave();rumble(150,.3,.3);
 think(`Salim took the ${c.k==='bike'?'bike':c.k==='auto'?'auto':'car'}. ₹${price} into my BuckMe.`,3000);
 setTimeout(()=>{if(save.phone)sms('SALIM',`₹${price} sent. Bring me more. No questions.`)},2500)}
function countryPlace(){const c=COUNTRY;if(inside(P.x,P.y,grow(c.yard,100)))return 'OUTSKIRTS · SALIM\'S YARD';if(inside(P.x,P.y,c.road,60))return 'OUTSKIRTS · COAST ROAD';
 if(c.fields.some(f=>inside(P.x,P.y,f)))return 'OUTSKIRTS · FIELDS';return P.x>shoreX(P.y)-700?'OUTSKIRTS · MANGROVES':'OUTSKIRTS · OPEN COUNTRY'}
// ---------- the minimap and big map ----------
function countryMinimap(){const c=COUNTRY;if(!c)return;
 G.save();G.beginPath();c.edge.forEach((p,i)=>G[i?'lineTo':'moveTo'](p[0],p[1]));G.closePath();G.clip();gr(26000,0,20000,5400,'#a39d78');G.restore();   // scrub
 for(const f of c.fields)gr(f.x,f.y,f.w,f.h,f.crop?'#7f9a4c':'#9a7d53');
 G.beginPath();for(let y=0;y<=WORLD.h;y+=200)G[y?'lineTo':'moveTo'](shoreX(y)-60,y);G.strokeStyle='#cdbb8a';G.lineWidth=260;G.stroke();   // sand
 G.beginPath();G.moveTo(WORLD.w+100,0);for(let y=0;y<=WORLD.h;y+=200)G.lineTo(shoreX(y),y);G.lineTo(WORLD.w+100,WORLD.h);G.closePath();G.fillStyle='#2c5566';G.fill();   // the harbour
 for(const m of c.mangroves)gd(m.x,m.y,m.r,'#3a6a3c');for(const t of c.trees)gd(t.x,t.y,t.r*.8,'#6a8a44');
 for(const r of [c.road,c.drive])gr(r.x,r.y,r.w,r.h,'#d8d0b8');for(const q of GOV.roads)if(q.v)gr(q.x,c.road.y,q.w,5200-c.road.y,'#d8d0b8');
 for(const h of c.huts)gr(h.x,h.y,h.w,h.h,'#5a4636');gr(c.yard.x,c.yard.y,c.yard.w,c.yard.h,'#77716a');gr(c.jetty.x,c.jetty.y,c.jetty.w,c.jetty.h,'#8a6a46');gr(c.shed.x,c.shed.y,c.shed.w,c.shed.h,'#3c444a')}
