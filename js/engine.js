// Canvas, screen scaling, math helpers and drawing primitives shared by every scene.
const c=document.getElementById('c');let x=c.getContext('2d'),W=1280,H=720;   // the 3D view (js/3d/) widens W and H for a moment while the world ticks, so things further off count as near
let start=performance.now(),S=1,ox=0,oy=0;
// Render resolution: the screen's real pixels, up to about 2560x1600's worth (beyond that the picture is scaled up a
// little). It never drops when frames are slow: a sharp picture always beats a few frames.
let RQ=1,RQ_MAX=1;
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(a,b,w,h,r){r=Math.max(0,Math.min(Array.isArray(r)?r[0]:r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(a+r,b);this.arcTo(a+w,b,a+w,b+h,r);this.arcTo(a+w,b+h,a,b+h,r);this.arcTo(a,b+h,a,b,r);this.arcTo(a,b,a+w,b,r);this.closePath()};   // phones before 2022 have no roundRect
const pxr=()=>c.width/innerWidth;   // canvas pixels per CSS pixel, for turning pointer positions into game positions
function size(){const d0=devicePixelRatio||1,cap=Math.min(1,Math.sqrt(2560*1600/(innerWidth*d0*innerHeight*d0))),d=d0*Math.min(RQ,cap);
 c.width=Math.max(320,Math.round(innerWidth*d));c.height=Math.max(180,Math.round(innerHeight*d));
 S=Math.min(c.width/W,c.height/H);ox=(c.width-W*S)/2;oy=(c.height-H*S)/2;seenW=innerWidth;seenH=innerHeight;
 for(const q of [c,document.getElementById('gl')])if(q){q.style.width=innerWidth+'px';q.style.height=innerHeight+'px'}}   // exactly the part of the window you can see: on a phone, 100vh also counts what is behind the address bar
let seenW=0,seenH=0;addEventListener('resize',size);size();
setInterval(()=>{if(innerWidth!==seenW||innerHeight!==seenH)size()},400);   // some phones say they have turned before they know their new size
// The 3D view (js/3d/). This stand-in is replaced by js/3d/core.js; should that fail to load, the flat game plays on.
var V3={on:false,ok:false,recording:false,painting:false,onScreen:(a,b)=>({x:a-camX,y:b-camY}),pre(){},begin(){return false},play(){return false},film(){return false},warm(){}};
const far3=v=>V3.on?v*1.9:v;   // you can see further in 3D, so whatever has to turn up out of sight turns up further off
const fw={n:0,at:0,slow:0,good:0,calm:0,last:0};
function perfWatch(now){return   // the resolution no longer drops when frames are slow: that made the picture blurry
 if(document.hidden||now-fw.last>250||(typeof doorFade!=='undefined'&&doorFade)){fw.n=0;fw.at=now;fw.last=now;return}   // after a stall (tab hidden, loading): start over
 fw.last=now;fw.n++;if(now-fw.at<1000)return;const fps=fw.n*1000/(now-fw.at);fw.n=0;fw.at=now;
 if(fps<52){fw.good=0;fw.calm=0;if(++fw.slow>=2&&RQ>.5){fw.slow=0;RQ_MAX=Math.min(RQ_MAX,RQ-.05);RQ=Math.max(.5,+(RQ*.85).toFixed(2));size()}}   // dropping frames: draw fewer pixels
 else{fw.slow=0;if(fps<57)return;if(++fw.calm>=45){fw.calm=0;RQ_MAX=Math.min(1,RQ_MAX+.1)}   // a long calm spell: allow a sharper picture again
  if(++fw.good>=5&&RQ<RQ_MAX){fw.good=0;RQ=Math.min(RQ_MAX,+(RQ/.9).toFixed(2));size()}}}   // plenty of room: try a little sharper
const cl=v=>Math.max(0,Math.min(1,v)),prog=(t,a,d)=>cl((t-a)/d),
 ease=p=>1-Math.pow(1-p,3),back=p=>1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2);
const rnd=k=>{const v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)};
// original stroke lettering on a 4x6 grid
const L={G:['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3 2,3'],U:['0,0 0,5 1,6 3,6 4,5 4,0'],
L:['0,0 0,6 4,6'],Y:['0,0 2,3 4,0','2,3 2,6'],E:['4,0 0,0 0,6 4,6','0,3 3,3'],
T:['0,0 4,0','2,0 2,6'],R:['0,6 0,0 3,0 4,1 4,2 3,3 0,3','2,3 4,6'],
N:['0,6 0,0 4,6 4,0'],D:['0,0 0,6 2,6 4,4 4,2 2,0 0,0'],H:['0,0 0,6','4,0 4,6','0,3 4,3'],
F:['4,0 0,0 0,6','0,3 3,3'],I:['1,0 3,0','2,0 2,6','1,6 3,6'],A:['0,6 0,2 2,0 4,2 4,6','0,4 4,4'],W:['0,0 1,6 2,2 3,6 4,0']};
function word(str,cx,y,u,cols,t,at){
 const adv=u*5.7,x0=cx-(adv*(str.length-1)+u*4)/2;
 [...str].forEach((ch,i)=>{if(ch===' ')return;const p=prog(t,at+i*.07,.35);if(!p)return;
  const s=1+(1-ease(p))*3;
  x.save();x.globalAlpha=cl(p*2);x.translate(x0+i*adv+u*2,y+u*3);x.scale(s,s);x.translate(-u*2,-u*3);
  x.lineJoin='round';x.lineCap='round';
  const g=x.createLinearGradient(0,0,0,u*6);cols.forEach((k,j)=>g.addColorStop(j/(cols.length-1),k));
  const path=off=>{x.beginPath();for(const q of L[ch])q.split(' ').forEach((v,j)=>{const[a,b]=v.split(',').map(Number);
    x[j?'lineTo':'moveTo'](a*u+off,b*u+off)})};
  for(let d=7;d>0;d--){path(d*u*.09);x.lineWidth=u*1.9;x.strokeStyle=d>3?'#150a2b':'#3d241a';x.stroke()}
  for(const [w,col] of [[1.9,'#b9ad90'],[1.5,'#150a2b'],[.95,g]]){path(0);x.lineWidth=u*w;x.strokeStyle=col;x.stroke()}
  path(-u*.2);x.lineWidth=u*.14;x.strokeStyle='rgba(60,35,20,.45)';x.stroke();
  x.restore()})}
function poly(pts,col){x.fillStyle=col;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.fill()}
function disc(a,b,r,col){x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()}
function rect(a,b,w,h,col){if(w===W&&h===H&&!a&&!b){fill(col);return}
 if((w===W&&!a||h===H&&!b)&&V3.on&&!V3.recording){const l=ox/S,t=oy/S,thin=16;   // film bars and flashing edges belong at the edges of the window, which can be wider or taller than 16:9 (a phone)
  if(w===W&&!a&&(!b||b+h===H)){a=-l-1;w=W+2*l+2;if(h>thin){if(!b)b=-t-1;h+=t+1}else b+=b?t:-t}
  else if(h===H&&!b&&w<=thin&&(!a||a+w===W)){b=-t-1;h=H+2*t+2;a+=a?l:-l}}
 x.fillStyle=col;x.fillRect(a,b,w,h)}
// the whole picture: in 3D that is the whole window, not just the 16:9 in the middle of it
function fill(col){if(V3.on&&!V3.recording)V3.wash(col);else{x.fillStyle=col;x.fillRect(0,0,W,H)}}
function line(pts,col,w){x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.stroke()}
function label(txt,a,b,size,col,align){x.textAlign=align||'center';x.font=`bold ${size}px system-ui,sans-serif`;x.fillStyle=col;x.fillText(txt,a,b)}
const GAP=20;   // the one spacing value: screen edges, padding and space between UI pieces
// rounded rectangle, used by the phone and the cheats panel
function rr(a,b,w,h,r,fill,stroke,lw){x.beginPath();x.roundRect(a,b,w,h,r);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1;x.stroke()}}
