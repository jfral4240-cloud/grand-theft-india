// Day and night. The game keeps its own clock: one real second is one minute of game time, so a whole day goes by in
// 24 minutes. It runs while you play (not while paused) and is kept in the save (save.clock, minutes past midnight).
// The phone shows this clock. Outdoors (the streets and Moti Tapu) the light follows it through four parts of the day:
//   DAWN   05:00-07:00  violet, then pink, then gold
//   DAY    07:00-17:30  clear, a little warm at either end
//   DUSK   17:30-19:30  orange, then purple
//   NIGHT  19:30-05:00  dark blue; headlights, the Marine Drive lamps and Moti Tapu's lamps light up
// Some modded vehicles only come out at one time of day (js/roads.js): the TURBO TIGER and GOLD RUSH by day, the
// MIDNIGHT and the MOON RIDER bike at night, the DAYBREAK at dawn and the SUNSET RIDER bike at dusk.
let gameMin=typeof save.clock==='number'?save.clock:8*60;   // a new game starts at 8 in the morning
const TOD_NAME={dawn:'DAWN',day:'DAY',dusk:'DUSK',night:'NIGHT'};
const timeOfDay=(m=gameMin)=>m>=300&&m<420?'dawn':m>=420&&m<1050?'day':m>=1050&&m<1170?'dusk':'night';
const gameClock=()=>{const m=Math.floor(gameMin);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
// the light through the day: [minute, red, green, blue, strength]
const SKY=[[0,8,14,48,.6],[270,8,14,48,.6],[330,70,50,120,.45],[375,255,130,150,.24],[420,255,190,110,.14],[480,255,215,140,.06],
 [720,255,240,210,0],[960,255,215,140,.08],[1050,255,150,60,.2],[1110,240,90,60,.3],[1150,120,50,120,.42],[1190,30,24,80,.55],[1230,8,14,48,.6],[1440,8,14,48,.6]];
function skyAt(m){for(let i=1;i<SKY.length;i++){const a=SKY[i-1],b=SKY[i];if(m<=b[0]){const u=(m-a[0])/(b[0]-a[0]||1);return a.slice(1).map((v,k)=>v+(b[k+1]-v)*u)}}return SKY[0].slice(1)}
const darkness=(m=gameMin)=>m<270||m>=1230?1:m<375?1-(m-270)/105:m<1110?0:(m-1110)/120;   // 0 in daylight, 1 at full night: when the lights are on
{let last=performance.now(),savedAt=0;(function tick(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(typeof screen!=='undefined'&&screen==='game'&&!paused){gameMin=(gameMin+dt)%1440;if(now-savedAt>5000){savedAt=now;save.clock=Math.round(gameMin*10)/10;writeSave()}}
 requestAnimationFrame(tick)})(last)}
// ---------- drawing: the sky's colour over the world, then the lights ----------
function skyGlow(sx,sy,r,col,a){const g=x.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,col+a+')');g.addColorStop(1,col+'0)');x.fillStyle=g;x.fillRect(sx-r,sy-r,r*2,r*2)}
function skyLight(where){const [r,g,b,a]=skyAt(gameMin),d=darkness();
 if(a>.005){x.fillStyle=`rgba(${r|0},${g|0},${b|0},${a})`;x.fillRect(0,0,W,H)}
 if(d<.05)return;
 x.save();x.globalCompositeOperation='lighter';const k=Math.min(1,d);
 const sc=(p)=>({x:p.x-camX,y:p.y-camY}),on=(q,m=300)=>q.x>-m&&q.x<W+m&&q.y>-m&&q.y<H+m;
 if(where==='street'){
  const cars=[...(GOV?GOV.cars:[]),...(driving?[driving]:[])];
  for(const c of cars){if(c.wrecked||c.burnt||c.empty&&c!==driving)continue;const p=vPos(c),q=sc(p);if(!on(q,500))continue;const ca=Math.cos(p.ang),sa=Math.sin(p.ang),f=c.l/2;
   const hx=q.x+ca*(f+150),hy=q.y+sa*(f+150);skyGlow(hx,hy,c.k==='bike'?150:220,'rgba(255,236,190,',.34*k);   // the pool of the headlights on the road ahead
   for(const s of c.k==='bike'?[0]:[-1,1]){const lx=q.x+ca*f-sa*s*c.w*.32,ly=q.y+sa*f+ca*s*c.w*.32;skyGlow(lx,ly,40,'rgba(255,245,210,',.6*k)}
   skyGlow(q.x-ca*f,q.y-sa*f,50,'rgba(255,40,30,',.3*k)}   // tail lamps
  lampsBuild();if(LAMPS)for(const L of lampsIn(camX-400,camY-400,camX+W+400,camY+H+400)){const q=sc({x:L.hx,y:L.hy});skyGlow(q.x,q.y,280,'rgba(255,200,120,',.3*k);skyGlow(q.x,q.y,40,'rgba(255,240,200,',.7*k)}   // every street lamp: a warm pool of light and a bright head
 }
 if(where==='island'&&typeof ISL!=='undefined')for(const l of ISL.lamps||[]){const q=sc(l);if(on(q))skyGlow(q.x,q.y,(l.r||150)*1.8,'rgba(255,205,130,',.3*k)}
 skyGlow(P.x-camX,P.y-camY,170,'rgba(255,235,200,',.12*k);   // enough to see where you are going
 x.restore()}
// ---------- street lamps: along every road in the road network (js/roads.js), both sides, staggered ----------
// Built once the network exists. Each lamp: the post on the kerb (x, y) and its head out over the road (hx, hy).
// The Sea Link's and Marine Drive's own lamps (drawn with them, js/south.js) join the list so they light up too.
let LAMPS=null;const LAMP_CELL=2000,LAMP_GRID=new Map();
function lampsBuild(){if(LAMPS||typeof NET==='undefined'||!NET)return;LAMPS=[];
 const near=(x,y,d)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const L of LAMP_GRID.get((Math.floor(x/LAMP_CELL)+i)+','+(Math.floor(y/LAMP_CELL)+j))||[])if(Math.hypot(L.hx-x,L.hy-y)<d)return true;return false};
 const add=(x,y,hx,hy,post)=>{const L={x,y,hx,hy,post};LAMPS.push(L);const k=Math.floor(hx/LAMP_CELL)+','+Math.floor(hy/LAMP_CELL);if(!LAMP_GRID.has(k))LAMP_GRID.set(k,[]);LAMP_GRID.get(k).push(L)};
 if(typeof MAIN!=='undefined'&&MAIN)for(const T of MAIN.towns)for(const L of T.lights||[]){const ax=L.v?(L.side?-70:70):0,ay=L.v?0:(L.side?-70:70);add(L.x,L.y,L.x+ax,L.y+ay,0)}   // the towns' own street lights (js/mainland.js)
 for(const e of NET.edges){const q=e.road;if(q.mroad&&q.mroad.bridge)continue;const half=q.w/2,end=Math.max(q.w/2+350,500);let i=0;
  for(let s=end;s<e.len-end;s+=1100,i++){const p=along(e.pts,s),o=i%2?1:-1,nx=-Math.sin(p.ang)*o,ny=Math.cos(p.ang)*o;
   if(Math.hypot(p.x-e.a.x,p.y-e.a.y)<end||Math.hypot(p.x-e.b.x,p.y-e.b.y)<end)continue;
   const wide=d=>q.rail?railShift(q,rnProj(q.pts,p.x,p.y).s,d):d,f=wide(half)-(q.kerb||75)*.4,h=wide(q.cw/2)-40,bx=p.x+nx*f,by=p.y+ny*f,hx=p.x+nx*h,hy=p.y+ny*h;   // (wide: round the stops of the street railway, js/railroads.js)
   if(near(hx,hy,500)||worldBlocked(bx,by,8))continue;add(bx,by,hx,hy,1)}}
 if(typeof SEA_LINK!=='undefined'&&SOUTH){const L=SEA_LINK.pts;for(let k=1;k<L.length;k++){const [a,b]=L[k-1],[c,d]=L[k],len=Math.hypot(c-a,d-b);if(!len)continue;const ux=(c-a)/len,uy=(d-b)/len,nx=-uy,ny=ux;
  for(let s=300;s<len;s+=900)for(const o of [-1,1]){const x=a+ux*s+nx*o*520,y=b+uy*s+ny*o*520;add(x,y,x-nx*o*40,y-ny*o*40,0)}}}
 if(SOUTH)for(const l of SOUTH.lamps)add(l.x,l.y,l.x,l.y,0);
 if(typeof HOOPS!=='undefined'&&HOOPS.on)for(const [x,y] of HOOPS.lamps)add(x,y,x+(HOOPS.mid.x-x)*.22,y+(HOOPS.mid.y-y)*.22,0);   // the floodlights of the basketball court (js/green.js)
 for(const l of LANE_LAMPS){add(l.x,l.y,l.hx,l.hy,0);LAMPS[LAMPS.length-1].lane=1}}   // the slums' main lanes (js/lanes.js)
function lampsIn(l,t,r,b){const out=[];for(let i=Math.floor(l/LAMP_CELL);i<=Math.floor(r/LAMP_CELL);i++)for(let j=Math.floor(t/LAMP_CELL);j<=Math.floor(b/LAMP_CELL);j++)for(const L of LAMP_GRID.get(i+','+j)||[])out.push(L);return out}
function lampsDraw(){lampsBuild();if(!LAMPS)return;const lit=darkness()>.3;   // the posts and heads (G is the world, translated)
 for(const L of lampsIn(camX-300,camY-300,camX+W+300,camY+H+300)){if(!L.post)continue;
  gl([[L.x+14,L.y+18],[L.hx+14,L.hy+18]],'rgba(0,0,0,.2)',8);gd(L.x+10,L.y+12,16,'rgba(0,0,0,.22)');   // its shadow
  gl([[L.x,L.y],[L.hx,L.hy]],'#4a4f55',8);gd(L.x,L.y,14,'#3a3f44');gd(L.x,L.y,7,'#5d6268');
  gd(L.hx,L.hy,15,'#2f3337');gd(L.hx,L.hy,10,lit?'#ffe6a8':'#cfc9b8')}}
