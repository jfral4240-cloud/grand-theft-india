// Chapter 1 banner cutscene.
// ---------- cutscene: the Chapter 1 banner ----------
const CHAPTER=7;   // seconds
let chEnd=null;   // the Chapter 1 complete cutscene, after the Moti Tapu raid (started in js/raid.js)
let ch2Ban=null;  // the Chapter 2 banner, after the Naag Syndicate's call (js/chapter2.js)
const inChapter=()=>!!chEnd||!!ch2Ban||call.phase==='done'&&lineAge()<CHAPTER;
const chEndAge=()=>chEnd?((paused||performance.now())-chEnd.at)/1000:0;
const ch2Age=()=>ch2Ban?((paused||performance.now())-ch2Ban.at)/1000:0;
function skipChapter(){if(ch2Ban){if(ch2Age()>1.2&&ch2Age()<5.6)ch2Ban.at=performance.now()-5600;return}
 if(chEnd){if(chEndAge()>1.2&&chEndAge()<5.6)chEnd.at=performance.now()-5600;return}   // straight to the fade
 if(inChapter()&&lineAge()>1.2&&lineAge()<5.8)call.at=performance.now()-5800}   // jump to the exit
function garland(y,t){
 for(let i=0;i<=46;i++){const a=i*28,sag=Math.abs(Math.sin(i/46*Math.PI*6))*20,sway=Math.sin(t*3+i*.5)*2;
  disc(a+sway,y+sag,13,i%2?'#e8861c':'#f2b01e');disc(a+sway,y+sag,6,i%2?'#b85a10':'#c98210')}}
function chapter(t){
 const out=prog(t,5.8,.7),bars=80*ease(prog(t,0,.6))*(1-ease(prog(t,6.4,.6)));
 shade(.68*prog(t,0,.6)*(1-prog(t,6.2,.8)));rect(0,0,W,bars,'#000');rect(0,H-bars,W,bars,'#000');
 const come=prog(t,.4,.8);if(!come||out===1)return;
 const hit=t>1.45&&t<1.8?(1.8-t)*20:0;                     // thud when the title lands
 x.save();x.translate((back(come)-1)*1500+out*out*out*1500,Math.sin(t*80)*hit);
 rect(-40,232,W+80,256,'#20120b');rect(-40,242,W+80,236,'#8f2f1f');rect(-40,254,W+80,212,'#a63d24');
 for(let i=0;i<90;i++)rect(rnd(i)*W,256+rnd(i+31)*205,6+rnd(i+7)*40,2+rnd(i+3)*5,i%3?'rgba(60,20,10,.28)':'rgba(230,180,110,.12)');
 rect(-40,262,W+80,4,'#f1d58a');rect(-40,454,W+80,4,'#f1d58a');
 const drop=prog(t,1.05,.4);
 if(drop){x.save();x.globalAlpha=drop;x.translate(640,310);const z=1+(1-drop*drop)*1.6;x.scale(z,z);
  label('CHAPTER 1',6,39,92,'#2a0f08');label('CHAPTER 1',0,33,92,'#ffe7a8');x.restore()}
 const rule=330*ease(prog(t,1.6,.5));rect(640-rule,361,rule*2,3,'#f1d58a');
 if(rule){x.save();x.translate(640,362.5);x.rotate(.785);rect(-8,-8,16,16,'#f1d58a');x.restore()}
 x.globalAlpha=prog(t,2,.6);label('THE BIG HEIST',640,407,34,'#fff4d6');
 x.globalAlpha=prog(t,2.8,.6);label('Meet Bunty at Worli Dock. He will take you to the crew.',640,439,19,'#f6c9a0');
 x.globalAlpha=1;garland(228,t);garland(480,t+2);
 x.restore()}
// ---------- cutscene: Chapter 1 complete ----------
// The same banner, then the screen goes black and you wake up in your house on Moti Tapu.
const CHEND_HOME=7,CHEND_END=9.6;   // seconds: the teleport (in full black), then the end of the fade back in
function chapterEnd(){const t=chEndAge();
 if(t>=CHEND_HOME&&!chEnd.home){chEnd.home=1;if(typeof raidClear==='function')raidClear();doorFade=null;enterArea('motihome');save.ch1Done=1;saveGame()}
 if(t>=CHEND_END){chEnd=null;think('Home. The gold is safe and the coast police are gone. Chapter 1... done.',4200);saveGame();return}
 const bars=80*ease(prog(t,0,.6))*(1-ease(prog(t,8,1.2)));
 shade(.68*prog(t,0,.6));
 const come=prog(t,.4,.8);
 if(come&&t<7){const hit=t>1.45&&t<1.8?(1.8-t)*20:t>2.05&&t<2.35?(2.35-t)*26:0;   // thuds: the title, then the stamp
  x.save();x.translate((back(come)-1)*1500,Math.sin(t*80)*hit);
  rect(-40,232,W+80,256,'#0b1a12');rect(-40,242,W+80,236,'#1f6b3d');rect(-40,254,W+80,212,'#26804a');   // green this time: you won
  for(let i=0;i<90;i++)rect(rnd(i)*W,256+rnd(i+31)*205,6+rnd(i+7)*40,2+rnd(i+3)*5,i%3?'rgba(10,40,20,.28)':'rgba(200,240,170,.12)');
  rect(-40,262,W+80,4,'#f1d58a');rect(-40,454,W+80,4,'#f1d58a');
  const drop=prog(t,1.05,.4);
  if(drop){x.save();x.globalAlpha=drop;x.translate(520,310);const z=1+(1-drop*drop)*1.6;x.scale(z,z);
   label('CHAPTER 1',6,39,92,'#08160d');label('CHAPTER 1',0,33,92,'#ffe7a8');x.restore()}
  const st=prog(t,1.95,.25);   // COMPLETE, stamped on at an angle
  if(st){x.save();x.globalAlpha=st;x.translate(965,302);x.rotate(-.16);const z=1+(1-st)*2.2;x.scale(z,z);
   x.strokeStyle='#ffd24a';x.lineWidth=5;x.strokeRect(-128,-34,256,68);x.lineWidth=2;x.strokeRect(-120,-26,240,52);
   label('COMPLETE',3,21,46,'#3a1a00');label('COMPLETE',0,18,46,'#ffd24a');x.restore()}
  const rule=330*ease(prog(t,2.3,.5));rect(640-rule,361,rule*2,3,'#f1d58a');
  if(rule){x.save();x.translate(640,362.5);x.rotate(.785);rect(-8,-8,16,16,'#f1d58a');x.restore()}
  x.globalAlpha=prog(t,2.6,.6);label('THE BIG HEIST',640,407,34,'#fff4d6');
  x.globalAlpha=prog(t,3.3,.6);label('The gold is home. The coast police are beaten. Moti Tapu is yours.',641,440,19,'#0b1a12');label('The gold is home. The coast police are beaten. Moti Tapu is yours.',640,439,19,'#f4ffe6');
  x.globalAlpha=1;garland(228,t);garland(480,t+2);
  x.restore();
  for(let i=0;i<60;i++){const a=t-1.9-rnd(i+50)*1.4;if(a<0)continue;   // marigold petals drifting down
   const px=rnd(i+9)*W+Math.sin(a*2+i)*30,py=-20+a*(120+rnd(i+3)*140);if(py>H+20)continue;
   x.save();x.translate(px,py);x.rotate(a*3+i);rect(-5,-3,10,6,i%3?'#f2b01e':i%2?'#e8861c':'#fff0b0');x.restore()}}
 const black=t<CHEND_HOME?prog(t,5.6,1.2):1-prog(t,8,1.6);   // to black, the teleport, then back in at home
 if(black){x.save();x.globalAlpha=black;rect(0,0,W,H,'#000');x.restore()}
 if(t>6.2&&t<8.6){x.save();x.globalAlpha=Math.min(prog(t,6.2,.5),1-prog(t,8.1,.5));label('Later, back at the house...',640,370,26,'#e8dcc0');x.restore()}
 rect(0,0,W,bars,'#000');rect(0,H-bars,W,bars,'#000')}
