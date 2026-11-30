// Canvas, screen scaling, math helpers and drawing primitives shared by every scene.
const c=document.getElementById('c'),x=c.getContext('2d'),W=1280,H=720;
let start=performance.now(),S=1,ox=0,oy=0;
function size(){const d=devicePixelRatio||1;c.width=innerWidth*d;c.height=innerHeight*d;
 S=Math.min(c.width/W,c.height/H);ox=(c.width-W*S)/2;oy=(c.height-H*S)/2}
addEventListener('resize',size);size();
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
function rect(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h)}
function line(pts,col,w){x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.stroke()}
function label(txt,a,b,size,col,align){x.textAlign=align||'center';x.font=`bold ${size}px system-ui,sans-serif`;x.fillStyle=col;x.fillText(txt,a,b)}
const GAP=20;   // the one spacing value: screen edges, padding and space between UI pieces
