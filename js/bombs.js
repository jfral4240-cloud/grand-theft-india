// Explosives, sold at Sharma Explosives in Appa Heights. You carry up to 16 of each kind. Pick one in the weapon wheel,
// then click or tap where to throw it (or F to throw it ahead of you). It lands, the fuse burns down, and it goes off
// with the same explosion as a vehicle (js/explosions.js), but each kind has its own blast radius and colour.
const BOMB_MAX=16;
// r: blast radius. fuse: ms after it lands. pops: smaller blasts a moment after. pal: the colour of the fire, as a colour
// matrix (rows: new red, green, blue from the old red, green, blue); null keeps the vehicle explosion's orange.
const BOMBS={
 sutli:{name:'SUTLI BOMB',shop:'Sutli bomb',r:170,fuse:1400,pops:1,pal:[1,0,0, 0,0,1, 0,1,0]},          // pink: a Diwali cracker
 pipe:{name:'PIPE BOMB',shop:'Pipe bomb',r:260,fuse:1700,pops:2,pal:null},                              // orange
 grenade:{name:'HAND GRENADE',shop:'Hand grenade',r:330,fuse:2000,pops:3,pal:[1,0,0, 0,.45,0, 0,0,.35]}, // deep red
 gelatin:{name:'GELATIN STICKS',shop:'Gelatin sticks',r:450,fuse:2300,pops:4,pal:[0,1,0, 1,0,0, 0,0,1]}, // green
 c4:{name:'PLASTIC EXPLOSIVE',shop:'Plastic explosive',r:580,fuse:2700,pops:5,pal:[0,0,1, 0,1,0, 1,0,0]}};  // blue
const THROWN=[];   // in the air or on the ground with the fuse burning: {id, x0, y0, x, y, age, fly, h, spin}
let throwAt=-1e9,aimDist=null;   // aimDist: how far away you clicked (keyboard throws go a fixed distance)
const bombCount=id=>(save.bombs||{})[id]||0;
const bombOf=item=>Object.keys(BOMBS).find(id=>BOMBS[id].shop===item);
function giveBomb(id){save.bombs=save.bombs||{};save.bombs[id]=Math.min(BOMB_MAX,bombCount(id)+1);save.equipped=id;writeSave()}
function throwBomb(id){const now=performance.now();if(now-throwAt<700)return;
 if(area!=='dharavi'){if(!thought)think('Not in here. Too many people, and no way out.',2600);return}
 throwAt=now;save.bombs[id]--;if(!save.bombs[id]){delete save.bombs[id];save.equipped='fists'}writeSave();
 const d=Math.max(120,Math.min(560,aimDist??420)),cx=Math.cos(dir),cy=Math.sin(dir);aimDist=null;
 let tx=P.x+cx*40,ty=P.y+cy*40;for(let k=40;k<=d;k+=10){const a=P.x+cx*k,b=P.y+cy*k;if(worldBlocked(a,b,6))break;tx=a;ty=b}   // it stops at the first wall
 const fly=250+Math.hypot(tx-P.x,ty-P.y)*.8;
 THROWN.push({id,x0:P.x+cx*30,y0:P.y+cy*30,x:tx,y:ty,age:0,fly,h:40+fly*.18,spin:Math.random()*7});
 swingAt=now;attackedAt=now;rumble(80,.3,.2);witness(P.x,P.y,'hit')}
function bombTick(dt){   // called from fxTick, so it only runs while you are out in the world and not paused
 for(let i=THROWN.length-1;i>=0;i--){const t=THROWN[i];t.age+=dt*1000;const b=BOMBS[t.id];
  if(t.age>=t.fly+b.fuse){THROWN.splice(i,1);blastAt(t.x,t.y,b.r,{pal:b.pal,pops:b.pops,shakeK:b.r/340})}}}
// ---------- drawing: in the air, on the ground, in your hand, in the wheel and the shop ----------
function bombShape(id,c,t){   // about 32 x 26, centred, drawn on context c
 const f=(col,fn)=>{c.fillStyle=col;c.beginPath();fn();c.fill()},st=(col,w,pts)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()};
 if(id==='sutli'){f('#c9a36a',()=>c.arc(0,0,12,0,7));for(const k of [-6,0,6]){st('#8a6a3a',2,[[k,-11],[k,11]]);st('#8a6a3a',2,[[-11,k],[11,k]])}st('#444',2,[[6,-10],[12,-17]])}
 else if(id==='pipe'){f('#6a6e74',()=>c.roundRect(-16,-7,32,14,3));f('#45484d',()=>{c.rect(-18,-8,5,16);c.rect(13,-8,5,16)});st('#9aa0a6',1.5,[[-12,-4],[12,-4]]);st('#444',2,[[0,-7],[5,-16]])}
 else if(id==='grenade'){f('#4a5a2a',()=>c.ellipse(0,2,11,13,0,0,7));st('#33401c',1.5,[[-10,0],[10,0]]);st('#33401c',1.5,[[-9,7],[9,7]]);st('#33401c',1.5,[[0,-10],[0,14]]);
  f('#8a8d90',()=>c.rect(-4,-15,8,6));st('#8a8d90',2.5,[[4,-13],[11,-4]]);c.strokeStyle='#c8ccd0';c.lineWidth=1.5;c.beginPath();c.arc(-7,-14,4,0,7);c.stroke()}
 else if(id==='gelatin'){for(const k of [-9,0,9])f('#d8a040',()=>c.roundRect(k-4,-13,8,26,3));f('#2a2a2a',()=>{c.rect(-14,-4,28,4);c.rect(-14,5,28,3)});st('#444',2,[[0,-13],[4,-19]])}
 else if(id==='c4'){f('#e8e4d8',()=>c.roundRect(-16,-10,32,20,2));f('#b8b4a8',()=>c.rect(-16,-2,32,3));f('#2a2a2a',()=>c.rect(-6,-8,12,7));
  st('#c0392b',1.5,[[-6,-5],[-14,-14]]);st('#1d5fa8',1.5,[[6,-5],[14,-14]]);const on=!t||Math.sin(t*14)>0;f(on?'#ff3030':'#5a1010',()=>c.arc(0,-4.5,2.2,0,7))}}
function fuseSpark(c,a,b,t){   // the lit fuse: a flickering spark
 const q=.6+.4*Math.sin(t*40);c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,200,80,${.5*q})`;c.beginPath();c.arc(a,b,9*q,0,7);c.fill();
 c.fillStyle='#fff6c0';c.beginPath();c.arc(a,b,2.5,0,7);c.fill();c.restore()}
const FUSE_TIP={sutli:[12,-17],pipe:[5,-16],grenade:[11,-4],gelatin:[4,-19],c4:[0,-4.5]};
function drawThrown(t){for(const q of THROWN){const b=BOMBS[q.id],u=Math.min(1,q.age/q.fly),e=u*u*(3-2*u);
 const gx=q.x0+(q.x-q.x0)*e,gy=q.y0+(q.y-q.y0)*e,z=Math.sin(Math.PI*u)*q.h;if(!inView(gx,gy,200))continue;
 ge(gx+z*.15+4,gy+z*.25+6,14,8,0,'rgba(0,0,0,.3)');   // its shadow
 G.save();G.translate(gx,gy-z);G.rotate(q.spin+(u<1?q.age/90:q.fly/90));G.scale(.8,.8);bombShape(q.id,G,t);const [fx,fy]=FUSE_TIP[q.id];fuseSpark(G,fx,fy,t);G.restore();
 if(u>=1){const left=1-(q.age-q.fly)/b.fuse;if(left<.35&&Math.sin(t*30)>0)gd(q.x,q.y,26,'rgba(255,60,40,.18)')}}}   // about to go: it flashes
function heldBomb(id){x.save();x.translate(24,10);x.scale(.55,.55);bombShape(id,x,performance.now()/1000);x.restore()}
for(const id of Object.keys(BOMBS))WEAPONS[id]={name:BOMBS[id].name,icon:(a,b,k)=>{x.save();x.translate(a,b);x.scale(k*1.1,k*1.1);bombShape(id,x);x.restore()}};
// ---------- the shop ----------
for(const [id,b] of Object.entries(BOMBS)){USE[b.shop]=()=>giveBomb(id);CANT[b.shop]=()=>bombCount(id)>=BOMB_MAX&&`You can only carry ${BOMB_MAX}. Use some first.`}
const shopNote=item=>{const id=bombOf(item);return id?`  ${bombCount(id)}/${BOMB_MAX}`:''};   // how many you have, next to the name
