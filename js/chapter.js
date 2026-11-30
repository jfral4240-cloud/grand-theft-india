// Chapter 1 banner cutscene.
// ---------- cutscene: the Chapter 1 banner ----------
const CHAPTER=7;   // seconds
const inChapter=()=>call.phase==='done'&&lineAge()<CHAPTER;
function skipChapter(){if(inChapter()&&lineAge()>1.2&&lineAge()<5.8)call.at=performance.now()-5800}   // jump to the exit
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
 x.globalAlpha=prog(t,2.8,.6);label('Meet the crew on Moti Tapu. Take the ferry from Worli Dock.',640,439,19,'#f6c9a0');
 x.globalAlpha=1;garland(228,t);garland(480,t+2);
 x.restore()}
