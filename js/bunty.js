// Bunty meets you at Worli Dock. Once the ₹10,000 is in savings and you have Ramu's machine pistol, come out of
// Worli Dock station (or walk up to it) and Bunty is waiting: he walks over, has a word, then leads you through
// Koliwada, past the fish auction and down the easternmost jetty, to the crew's boat moored at the end of it.
// He keeps a few steps ahead and waits (and shouts) if you fall behind. save.buntyMet: he has met you;
// save.atBoat: you made it to the boat. Getting on it (the police, the trip to Moti Tapu) is js/island.js.
const CREW_BOAT={x:330,y:37230,ang:Math.PI/2,l:980,name:'JAI MALHAR'},BUNTY_BERTH={x:50,y:37180};   // moored off the end of the east jetty
const BUNTY_LOOK={shirt:'#3f5f7d',hair:'#17100c',v:62,ph:0};
let bt=null;   // Bunty in the world: {x, y, ang, mode:'come'|'talk'|'lead'|'wait'|'aboard', path, i, shout, shoutAt}
const buntyDue=()=>!!save.buntyBriefed&&ready()&&!save.buntyMet&&!cheats.roam;
const worliOut=()=>STATIONS.slWorli&&STATIONS.slWorli.out;
const MEET_LINES=[['BUNTY','There you are! Took your time.'],
 ['YOU','Bunty? What are you doing at the station?'],
 ['BUNTY','Watching who got off the train behind you. Nobody did. Good.'],
 ['BUNTY','Ten thousand in savings and Ramu\'s machine pistol. You did everything I asked.'],
 ['YOU','So where is the crew?'],
 ['BUNTY','Out on the water, where nobody can listen. I have a boat at the end of the jetty.'],
 ['BUNTY','Stay close. Koliwada is a maze, and the fishermen do not like strangers.']];
const BOAT_LINES=[['BUNTY','Here she is. The Jai Malhar.'],
 ['YOU','This? I thought you said a boat, not a fishing launch.'],
 ['BUNTY','Nobody looks twice at a fishing boat in Worli. That is the whole point.'],
 ['BUNTY','Get in. The crew is waiting, and the plan never leaves this boat.']];
const SHOUTS=['Oi! This way!','Keep up, yaar!','Over here! Stop sightseeing.','The boat will not wait all day.'];
// ---------- the way through Koliwada: a grid search round the buildings, then pulled tight ----------
function buntyPath(a,b){const C=50,pad=1400,x0=Math.min(a.x,b.x)-pad,y0=Math.min(a.y,b.y)-pad,nx=Math.ceil((Math.abs(a.x-b.x)+pad*2)/C),ny=Math.ceil((Math.abs(a.y-b.y)+pad*2)/C);
 const free=(i,j)=>i>=0&&j>=0&&i<nx&&j<ny&&!worldBlocked(x0+i*C,y0+j*C,R+10),cell=p=>[Math.round((p.x-x0)/C),Math.round((p.y-y0)/C)];
 const [si,sj]=cell(a),[ti,tj]=cell(b),prev=new Int32Array(nx*ny).fill(-1),q=[sj*nx+si];prev[sj*nx+si]=sj*nx+si;
 for(let h=0;h<q.length;h++){const k=q[h];if(k===tj*nx+ti)break;const i=k%nx,j=(k-i)/nx;
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+di,w=j+dj,n=w*nx+u;if(u<0||w<0||u>=nx||w>=ny||prev[n]>=0||!free(u,w))continue;prev[n]=k;q.push(n)}}
 if(prev[tj*nx+ti]<0)return [{x:b.x,y:b.y}];   // no way round: walk straight (should not happen)
 const pts=[];for(let k=tj*nx+ti;;k=prev[k]){pts.push({x:x0+(k%nx)*C,y:y0+Math.floor(k/nx)*C});if(prev[k]===k)break}pts.reverse();
 const clear=(p,q2)=>{const d=Math.hypot(q2.x-p.x,q2.y-p.y);for(let s=0;s<=d;s+=20){const f=d?s/d:0;if(worldBlocked(p.x+(q2.x-p.x)*f,p.y+(q2.y-p.y)*f,R+6))return false}return true};
 const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i],pts[j]))j--;out.push(pts[j]);i=j}   // string-pulled
 out.push({x:b.x,y:b.y});return out}
// ---------- the scenes ----------
function buntyMeet(){const o=worliOut();let s=null;
 for(const [dx,dy] of [[520,60],[-520,60],[0,420],[420,-200],[-420,-200]]){const c={x:P.x+dx,y:P.y+dy};if(!worldBlocked(c.x,c.y,R+6)){s=c;break}}
 s=s||{x:o.x+300,y:o.y};bt={x:s.x,y:s.y,ang:Math.atan2(P.y-s.y,P.x-s.x),mode:'come'};held.clear();target=null;
 salimCut={lines:MEET_LINES,i:0,at:performance.now()+1800,end:()=>{save.buntyMet=1;writeSave();bt.mode='lead';bt.path=buntyPath(bt,BUNTY_BERTH);bt.i=0;think('Follow Bunty to the boat.',3000)}}}
function buntyAtBoat(){bt.mode='talk';held.clear();target=null;
 salimCut={lines:BOAT_LINES,i:0,at:performance.now()+500,end:()=>{save.atBoat=1;writeSave();bt.mode='aboard';bt.path=[{x:BUNTY_BERTH.x,y:CREW_BOAT.y-360},{x:CREW_BOAT.x,y:CREW_BOAT.y-330}];bt.i=0;
  setTimeout(()=>think('Get on the boat.',3000),900)}}}
function buntyStep(dt,v){const q=bt.path&&bt.path[bt.i];if(!q)return true;const d=Math.hypot(q.x-bt.x,q.y-bt.y);
 if(d<8){bt.i++;return bt.i>=bt.path.length}const s=Math.min(d,v*dt);bt.ang=Math.atan2(q.y-bt.y,q.x-bt.x);bt.x+=(q.x-bt.x)/d*s;bt.y+=(q.y-bt.y)/d*s;bt.moving=true;return false}
function buntyTick(dt){if(!SOUTH||area!=='dharavi')return;
 if(save.motiTapu){bt=null;return}   // he lives on Moti Tapu now (js/island.js)
 if(!bt&&save.buntyMet&&!save.atBoat)bt={x:BUNTY_BERTH.x,y:BUNTY_BERTH.y,ang:-Math.PI/2,mode:'wait'};   // a saved game: he is waiting for you at the boat
 if(!bt&&save.atBoat)bt={x:CREW_BOAT.x,y:CREW_BOAT.y-330,ang:-Math.PI/2,mode:'aboard',path:[],i:0};
 if(!bt&&buntyDue()&&!doorFade&&!paused&&!driving&&!salimCut&&call.phase!=='talk'){const o=worliOut();if(o&&Math.hypot(P.x-o.x,P.y-o.y)<900)buntyMeet()}
 if(!bt||paused)return;bt.moving=false;const far=Math.hypot(P.x-bt.x,P.y-bt.y);
 if(bt.mode==='come'){const d=far;if(d>130){bt.ang=Math.atan2(P.y-bt.y,P.x-bt.x);const s=Math.min(d-130,210*dt);bt.x+=Math.cos(bt.ang)*s;bt.y+=Math.sin(bt.ang)*s;bt.moving=true}else{bt.ang=Math.atan2(P.y-bt.y,P.x-bt.x);bt.mode='talk'}}
 else if(bt.mode==='lead'){
  if(far>3500){bt.mode='wait';bt.x=BUNTY_BERTH.x;bt.y=BUNTY_BERTH.y;bt.ang=-Math.PI/2;return}   // you wandered off: he goes on ahead and waits at the boat
  if(far<480){if(buntyStep(dt,205)){bt.mode='wait';bt.ang=-Math.PI/2}}
  else{bt.ang=Math.atan2(P.y-bt.y,P.x-bt.x);const now=performance.now();if(!bt.shoutAt||now-bt.shoutAt>5000){bt.shoutAt=now;bt.shout=SHOUTS[Math.floor(Math.random()*SHOUTS.length)]}}}
 if(bt.mode==='wait'){if(far<600)bt.ang=Math.atan2(P.y-bt.y,P.x-bt.x);if(far<280&&!driving&&!salimCut&&!doorFade)buntyAtBoat()}
 else if(bt.mode==='aboard')buntyStep(dt,150)}
// ---------- drawing ----------
function drawCrewBoat(t){if(V3.recording)return V3.live.crewBoat(t);const b=CREW_BOAT,l=b.l,w=l*.3,bob=Math.sin(t*1.5)*5,roll=Math.sin(t*1.1)*.02;
 G.save();G.strokeStyle='#d8c8a0';G.lineWidth=7;G.beginPath();G.moveTo(b.x-w/2+10,b.y-l*.32);G.lineTo(170,b.y-l*.36);G.moveTo(b.x-w/2+10,b.y+l*.3);G.lineTo(170,b.y+l*.34);G.stroke();G.restore();   // lines to the jetty bollards
 for(const y of [b.y-l*.36,b.y+l*.34])gd(170,y,18,'#2f3236');
 boatTop(b.x,b.y+bob,b.ang+roll,l,b.name)}
function boatTop(bx,by,ang,l,name){if(V3.recording)return V3.live.boatTop(bx,by,ang,l,name);const w=l*.3;   // the Jai Malhar seen from above (also in the trip to Moti Tapu: js/island.js)
 G.save();G.translate(bx,by);G.rotate(ang);
 ge(30,40,l/2+10,w/2+10,0,'rgba(0,0,0,.25)');   // its shadow on the water
 const hull=[[l/2,0],[l/2-l*.2,-w/2],[-l/2+30,-w/2],[-l/2,-w/2+30],[-l/2,w/2-30],[-l/2+30,w/2],[l/2-l*.2,w/2]];
 gp(hull,'#1d2b38');G.save();G.scale(.9,.84);gp(hull,'#e8e2d0');G.restore();G.save();G.scale(.84,.74);gp(hull,'#8a6a46');G.restore();   // dark hull, white gunwale, planked deck
 for(let k=-l*.36;k<l*.3;k+=48)gr(k,-w*.34,4,w*.68,'rgba(60,40,20,.35)');
 gr(-l*.16,-w*.3,l*.34,w*.6,'#efe9da');gr(-l*.14,-w*.27,l*.3,w*.54,'#c0392b');   // the wheelhouse, red roof
 for(const s of [-1,1])for(let k=-l*.12;k<l*.14;k+=70)gr(k,s*w*.3-(s>0?10:0),46,10,'#2b3a52');
 G.save();G.rotate(-Math.PI/2);gt(name,0,12,34,'rgba(255,244,214,.9)');G.restore();
 for(const s of [-1,1])gr(-l/2-30,s*w*.18-16,46,32,'#2a2a2a');   // twin outboards: faster than any machwa
 for(let k=-l*.3;k<l*.25;k+=l*.14)gd(k,-w/2-6,16,'#2a2a2a');   // tyre fenders on the jetty side
 gr(l*.3,-6,l*.12,12,'#e8b21c');G.restore()}
function drawBunty(t){if(V3.recording)return V3.live.bunty(t);if(!bt)return;
 person(bt.x,bt.y,bt.ang,BUNTY_LOOK,t,bt.moving);
 if(bt.mode==='come'||bt.mode==='lead'||bt.mode==='wait'){const y=bt.y-70+Math.sin(t*5)*6;gp([[bt.x-16,y-22],[bt.x+16,y-22],[bt.x,y]],'#7fc8f0');gt('BUNTY',bt.x,y-34,26,'#7fc8f0')}   // so you can pick him out of a crowd
 if(bt.mode==='lead'&&bt.shout&&performance.now()-bt.shoutAt<2600){G.font='bold 28px system-ui,sans-serif';const tw=G.measureText(bt.shout).width+36,y=bt.y-180;
  gr(bt.x-tw/2,y-34,tw,52,'rgba(18,13,8,.88)');gp([[bt.x-10,y+18],[bt.x+10,y+18],[bt.x,y+32]],'rgba(18,13,8,.88)');gt(bt.shout,bt.x,y+2,28,'#fff4d6')}}
function buntyDraw(t,v){if(V3.recording){V3.live.crewBoat(t);V3.live.bunty(t);return}if(!SOUTH||v.r<-7000||v.l>3000||v.b<31000||v.t>39500)return;   // only round Koliwada
 if(v.b>36400&&v.t<38000&&v.r>-300&&v.l<900)drawCrewBoat(t);
 drawBunty(t)}
const buntyBlips=()=>buntyDue()&&worliOut()?[[worliOut(),'train','MEET BUNTY']]:save.buntyMet&&!save.atBoat?[[bt&&bt.mode==='lead'?bt:BUNTY_BERTH,'boat',"BUNTY'S BOAT"]]:save.atBoat?[[BUNTY_BERTH,'boat',save.motiTapu?'BOAT TO MOTI TAPU':"BUNTY'S BOAT"]]:[];
