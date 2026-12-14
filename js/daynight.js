// Day and night. The game keeps its own clock: one real second is one minute of game time, so a whole day goes by in
// 24 minutes. It runs while you play (not while paused) and is kept in the save (save.clock, minutes past midnight).
// The phone shows this clock. Outdoors (the streets and Moti Tapu) the light follows it through four parts of the day:
//   DAWN   05:00-07:00  violet, then pink, then gold
//   DAY    07:00-17:30  clear, a little warm at either end
//   DUSK   17:30-19:30  orange, then purple
//   NIGHT  19:30-05:00  dark blue; headlights, the Marine Drive lamps and Moti Tapu's lamps light up
// Some modded vehicles only come out at one time of day (js/roads.js): the TURBO TIGER and GOLD RUSH by day, the
// NIGHT CRAWLER at night, the DAYBREAK at dawn and the SUNSET RIDER bike at dusk.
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
  if(SOUTH)for(const l of SOUTH.lamps){const q=sc(l);if(on(q))skyGlow(q.x,q.y,260,'rgba(255,205,130,',.32*k)}
 }
 if(where==='island'&&typeof ISL!=='undefined')for(const l of ISL.lamps||[]){const q=sc(l);if(on(q))skyGlow(q.x,q.y,(l.r||150)*1.8,'rgba(255,205,130,',.3*k)}
 skyGlow(P.x-camX,P.y-camY,170,'rgba(255,235,200,',.12*k);   // enough to see where you are going
 x.restore()}
