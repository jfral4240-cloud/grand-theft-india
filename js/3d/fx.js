// The 3D view, part 14: smoke, fire and sparks; and the recorder, which takes any of the game's own flat drawings and lays
// them in the world, so that nothing the game draws is ever lost: shapes go flat on the ground, lettering floats above
// it as a tag, and people and vehicles become real ones.
(()=>{const V=V3,T=THREE,U=V.U,P2=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
// ---------- colours: anything a canvas understands, as red, green, blue (0-255) and alpha (0-1) ----------
const cc=new Map(),pc=document.createElement('canvas').getContext('2d');
const rgba=V.rgba=c=>{if(typeof c!=='string')return c&&c.avg?c.avg():[128,128,128,0];let v=cc.get(c);if(v)return v;pc.fillStyle='#000';pc.fillStyle=c;const s=pc.fillStyle;if(s[0]==='#')v=[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16),1];else{const m=s.match(/[\d.]+/g);v=[+m[0],+m[1],+m[2],+(m[3]??1)]}if(cc.size>6000)cc.clear();cc.set(c,v);return v};
const lin=V.lin=c=>{const v=rgba(c);return[Math.pow(v[0]/255,2.2),Math.pow(v[1]/255,2.2),Math.pow(v[2]/255,2.2)]};
// ---------- puffs: smoke, fire, glows and streaks, all drawn in one go, furthest first ----------
const MAXF=3200,F=[];let fm=null,aP,aC,aK,aQ;
function initPuffs(){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const at=(n)=>{const a=new T.InstancedBufferAttribute(new Float32Array(MAXF*n),n);a.setUsage(T.DynamicDrawUsage);return a};
 g.setAttribute('aP',aP=at(4));g.setAttribute('aC',aC=at(4));g.setAttribute('aK',aK=at(4));g.setAttribute('aQ',aQ=at(4));
 const m=V.mat({transparent:true,depthWrite:false,side:T.DoubleSide,vs:`attribute vec4 aP,aC,aK,aQ;varying vec2 vq;varying vec4 vC;flat varying vec4 vK;varying vec3 vW;
  void main(){vq=position.xy;vC=aC;vK=aK;vec3 c=aP.xyz;vec3 w;
   if(aK.x>2.5){vec3 a=aP.xyz,b=aQ.xyz;vec3 d=b-a;vec3 e=normalize(cross(d,cameraPosition-(a+b)*.5)+vec3(0.,1e-5,0.));w=mix(a,b,position.y*.5+.5)+e*position.x*aP.w;}
   else{vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float s=sin(aK.y),k=cos(aK.y);vec2 q=vec2(position.x*k-position.y*s,position.x*s+position.y*k);w=c+(r*q.x+u*q.y*aK.w)*aP.w;}
   vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fs:`varying vec2 vq;varying vec4 vC;flat varying vec4 vK;varying vec3 vW;
  void main(){float r=length(vq);vec3 c=vC.rgb;float a=0.;
   if(vK.x<.5){if(r>1.)discard;float n=texture2D(uNoise,vq*.16+vK.z*vec2(.37,.71)+vec2(0.,-uTime*.03)).r*.65+texture2D(uNoise,vq*.42+vK.z).r*.35;a=smoothstep(1.,.15,r+(.5-n)*.9)*vC.a;   // smoke: soft and lumpy, lit from above
    if(a<.004)discard;vec3 L=uAmbSky*.75+uAmbGnd*.35+uSunCol*(.20+.20*vq.y)+lampAt(vW)*.6;c*=L*(.75+.5*n);c=fogIt(c,vW);gl_FragColor=vec4(c*a,a);}
   else if(vK.x<1.5){if(r>1.)discard;float n=texture2D(uNoise,vq*.30+vK.z*vec2(.31,.77)+vec2(0.,-uTime*.55)).r*.6+texture2D(uNoise,vq*.75+vK.z+vec2(0.,-uTime*.9)).r*.4;a=smoothstep(.95,.1,r+(.5-n)*1.15);if(a<.004)discard;   // fire
    c=mix(c*vec3(1.,.42,.22),c*vec3(1.05,1.15,1.6),smoothstep(.25,.95,a));gl_FragColor=vec4(c*a*vC.a*1.0,a*vC.a*.55);}
   else if(vK.x<2.5){if(r>1.)discard;a=1.-r;a=a*a*vC.a;gl_FragColor=vec4(c*a,0.);}   // a glow
   else{float k=1.-abs(vq.x);a=k*vC.a*mix(1.,smoothstep(-1.,1.,vq.y),vK.y);gl_FragColor=vec4(c*a,a*vK.z);}}`});
 m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.OneMinusSrcAlphaFactor;m.blendEquation=T.AddEquation;fm=new T.Mesh(g,m);fm.frustumCulled=false;fm.renderOrder=1200;fm.visible=false;V.scene.add(fm)}
// kind 0 smoke, 1 fire, 2 glow. x, y in game pixels, h and r in metres, colour in linear light (above 1 blooms)
V.puff=(k,x,y,h,r,c,a,o={})=>{if(a<=.003||r<=0||F.length>=MAXF)return;const p=V.cam.position,X=x*U,Z=y*U,d=(X-p.x)**2+(h-p.y)**2+(Z-p.z)**2;if(d>V.q.far*V.q.far)return;F.push({k,X,Y:h,Z,r,c,a,d,t:o.rot||0,s:o.seed||0,w:o.tall||1})};
// a bright line between two points (x, y game pixels; h metres): w half its width in metres. tail: fades to nothing at the first end. solid: how much it hides what is behind
V.streak=(x0,y0,h0,x1,y1,h1,w,c,a,tail=0,solid=0)=>{if(a<=.003||F.length>=MAXF)return;const p=V.cam.position,X=x0*U,Z=y0*U,M=(x0+x1)*.5*U,N=(y0+y1)*.5*U;F.push({k:3,X,Y:h0,Z,r:w,c,a,d:(M-p.x)**2+((h0+h1)/2-p.y)**2+(N-p.z)**2,t:tail,s:solid,w:1,q:[x1*U,h1,y1*U]})};
V.fire=(x,y,h,s,t,seed=0,k=1)=>{for(let i=0;i<7;i++){const q=(t*(1.5+.2*rnd(seed+i))+i/7+rnd(seed))%1,w=(1-q)*(.55+.45*Math.min(1,q*5));V.puff(1,x+Math.sin(t*5+i*2+seed)*s*14*q+(rnd(seed+i)-.5)*s*36*(1-q),y+Math.cos(t*4+i*3+seed)*s*14*q,h+s*(.18+q*1.35),s*.62*w,[4.2-q*1.6,1.9-q*1.35,.42-q*.30],k*(1-q*q),{seed:seed+i*1.7,tall:1.35})}V.puff(2,x,y,h+s*.6,s*2.2,[1.3,.5,.12],.5*k);V.light(x,y,s*6.5,3.2*k*(.85+.15*Math.sin(t*23+seed)),1.35*k,.35*k)};
function puffsOut(){if(!fm)initPuffs();F.sort((a,b)=>b.d-a.d);const n=Math.min(F.length,MAXF);for(let i=0;i<n;i++){const f=F[i],j=i*4;aP.array[j]=f.X;aP.array[j+1]=f.Y;aP.array[j+2]=f.Z;aP.array[j+3]=f.r;aC.array[j]=f.c[0];aC.array[j+1]=f.c[1];aC.array[j+2]=f.c[2];aC.array[j+3]=f.a;aK.array[j]=f.k;aK.array[j+1]=f.t;aK.array[j+2]=f.s;aK.array[j+3]=f.w;if(f.q){aQ.array[j]=f.q[0];aQ.array[j+1]=f.q[1];aQ.array[j+2]=f.q[2]}}
 for(const a of [aP,aC,aK,aQ])if(n){a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true}fm.geometry.instanceCount=n;fm.visible=n>0;V.puffN=n;F.length=0}
// ---------- the recorder: stands in for the canvas ----------
const MAXV=150000;let P3,C4,N=0,flat=null,lay=0;
function initFlat(){const g=new T.BufferGeometry();P3=new T.BufferAttribute(new Float32Array(MAXV*3),3);C4=new T.BufferAttribute(new Uint8Array(MAXV*4),4,true);P3.setUsage(T.DynamicDrawUsage);C4.setUsage(T.DynamicDrawUsage);g.setAttribute('position',P3);g.setAttribute('aC',C4);
 flat=new T.Mesh(g,V.mat({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:-3,vs:'attribute vec4 aC;varying vec4 vC;varying vec3 vW;void main(){vC=vec4(aC.rgb*(aC.rgb*(aC.rgb*.305306+.682171)+.012523),aC.a);vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fs:'varying vec4 vC;varying vec3 vW;void main(){vec3 c=lit(vC.rgb,vec3(0.,1.,0.),vW,normalize(cameraPosition-vW),1.,0.,.04,0.)+vC.rgb*.05;gl_FragColor=vec4(fogIt(c,vW),vC.a);}'}));
 flat.frustumCulled=false;flat.renderOrder=1000;flat.visible=false;V.scene.add(flat)}
const tri=(ax,ay,bx,by,cx,cy,q,h)=>{if(N+3>MAXV)return;const p=P3.array,c=C4.array;let i=N*3,j=N*4;const f=V.floorAt;p[i++]=ax*U;p[i++]=f?h+f(ax,ay):h;p[i++]=ay*U;p[i++]=bx*U;p[i++]=f?h+f(bx,by):h;p[i++]=by*U;p[i++]=cx*U;p[i++]=f?h+f(cx,cy):h;p[i++]=cy*U;for(let k=0;k<3;k++){c[j++]=q[0];c[j++]=q[1];c[j++]=q[2];c[j++]=q[3]}N+=3};
class Grad{constructor(){this.s=[]}addColorStop(p,c){this.s.push([p,rgba(c)])}avg(){const n=this.s.length||1,o=[0,0,0,0];let w=0;for(const [p,c] of this.s){const k=1.05-p;for(let i=0;i<3;i++)o[i]+=c[i]*k*(c[3]+.01);w+=k*(c[3]+.01);o[3]+=c[3]/n}return[o[0]/w,o[1]/w,o[2]/w,o[3]*.8]}}
const KEEP=['m','globalAlpha','fillStyle','strokeStyle','lineWidth','lineCap','lineJoin','font','textAlign','textBaseline','globalCompositeOperation','sc'];
class Flat{constructor(){this.st=[];this.reset()}
 reset(){this.m=[1,0,0,1,0,0];this.sc=1;this.globalAlpha=1;this.fillStyle='#000';this.strokeStyle='#000';this.lineWidth=1;this.lineCap='butt';this.lineJoin='miter';this.font='16px sans-serif';this.textAlign='start';this.textBaseline='alphabetic';this.globalCompositeOperation='source-over';this.sub=[];this.st.length=0;this.box=null;this.canvas=c;this.h=0}
 save(){const o={};for(const k of KEEP)o[k]=this[k];o.m=this.m.slice();this.st.push(o)}
 restore(){const o=this.st.pop();if(o)Object.assign(this,o)}
 mul(a,b,c,d,e,f){const m=this.m;this.m=[m[0]*a+m[2]*b,m[1]*a+m[3]*b,m[0]*c+m[2]*d,m[1]*c+m[3]*d,m[0]*e+m[2]*f+m[4],m[1]*e+m[3]*f+m[5]];this.sc=Math.sqrt(Math.abs(this.m[0]*this.m[3]-this.m[1]*this.m[2]))}
 translate(a,b){const m=this.m;this.m=[m[0],m[1],m[2],m[3],m[0]*a+m[2]*b+m[4],m[1]*a+m[3]*b+m[5]]}
 rotate(a){const c=Math.cos(a),s=Math.sin(a);this.mul(c,s,-s,c,0,0)}scale(a,b=a){this.mul(a,0,0,b,0,0)}transform(...a){this.mul(...a)}setTransform(){this.m=this.base?this.base.slice():[1,0,0,1,0,0];this.sc=1}resetTransform(){this.setTransform()}getTransform(){return{a:this.m[0],b:this.m[1],c:this.m[2],d:this.m[3],e:this.m[4],f:this.m[5]}}
 pt(a,b){const m=this.m;return[m[0]*a+m[2]*b+m[4],m[1]*a+m[3]*b+m[5]]}
 beginPath(){this.sub=[]}moveTo(a,b){this.sub.push([this.pt(a,b)]);this.lx=a;this.ly=b}lineTo(a,b){if(!this.sub.length)return this.moveTo(a,b);this.sub.at(-1).push(this.pt(a,b));this.lx=a;this.ly=b}
 closePath(){const s=this.sub.at(-1);if(s&&s.length){s.closed=true;const n=[s[0]];n.start=1;this.sub.push(n)}}
 arc(cx,cy,r,a,b,ccw){this.ellipse(cx,cy,r,r,0,a,b,ccw)}
 ellipse(cx,cy,rx,ry,rot,a,b,ccw){let d=b-a;if(ccw){d=-d;d=Math.min(d,P2);d=-d}else d=Math.min(d,P2);const n=Math.max(3,Math.min(40,Math.ceil(Math.abs(d)/P2*(7+Math.sqrt(Math.max(rx,ry)*this.sc)*2.2)))),c=Math.cos(rot),s=Math.sin(rot);let q=this.sub.at(-1);if(!q)this.sub.push(q=[]);for(let i=0;i<=n;i++){const t=a+d*i/n,x=Math.cos(t)*rx,y=Math.sin(t)*ry;q.push(this.pt(cx+x*c-y*s,cy+x*s+y*c))}}
 rect(a,b,w,h){const s=[this.pt(a,b),this.pt(a+w,b),this.pt(a+w,b+h),this.pt(a,b+h)];s.closed=true;this.sub.push(s)}
 roundRect(a,b,w,h){this.rect(a,b,w,h);this.sub.at(-1).round=1}
 quadraticCurveTo(a,b,c,d){const x=this.lx,y=this.ly;for(let i=1;i<=6;i++){const t=i/6,u=1-t;this.sub.at(-1).push(this.pt(u*u*x+2*u*t*a+t*t*c,u*u*y+2*u*t*b+t*t*d))}this.lx=c;this.ly=d}
 bezierCurveTo(a,b,c,d,e,f){const x=this.lx,y=this.ly;for(let i=1;i<=8;i++){const t=i/8,u=1-t;this.sub.at(-1).push(this.pt(u*u*u*x+3*u*u*t*a+3*u*t*t*c+t*t*t*e,u*u*u*y+3*u*u*t*b+3*u*t*t*d+t*t*t*f))}this.lx=e;this.ly=f}
 col(s){const v=rgba(s),a=v[3]*this.globalAlpha;if(a<.02)return null;if(v[0]+v[1]+v[2]<60&&a<.36&&!this.keepDark)return null;return[v[0],v[1],v[2],Math.min(255,a*255)]}   // faint black: a painted shadow, and here the sun casts real ones
 poly(p,q){const n=p.length;if(n<3)return;const h=.012+this.h+(lay+=.00002);let pos=0,neg=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],c=p[(i+2)%n],k=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(k>.01)pos++;else if(k<-.01)neg++}
  if(!pos||!neg){for(let i=1;i<n-1;i++)tri(...p[0],...p[i],...p[i+1],q,h);return}
  try{const f=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v[0],v[1])),[]);for(const t of f)tri(...p[t[0]],...p[t[1]],...p[t[2]],q,h)}catch(e){}}
 fill(){const q=this.col(this.fillStyle);if(!q)return;for(const s of this.sub){if(s.length<3)continue;if(s.round&&this.boxed(s,q))continue;this.poly(s,q)}}
 boxed(s,q){const w=Math.abs(s[1][0]-s[0][0]),h=Math.abs(s[2][1]-s[1][1]);if(q[0]+q[1]+q[2]<150&&q[3]>70&&h>=14&&h<=64&&w>h*1.4&&Math.abs(s[0][1]-s[1][1])<1){this.box={x:Math.min(s[0][0],s[1][0]),y:Math.min(s[0][1],s[2][1]),w,h,n:N};this.poly(s,q);this.box.e=N;return true}return false}   // a dark strip that a prompt will be written on
 fillRect(a,b,w,h){const q=this.col(this.fillStyle);if(!q)return;const s=[this.pt(a,b),this.pt(a+w,b),this.pt(a+w,b+h),this.pt(a,b+h)];if(!this.boxed(s,q))this.poly(s,q)}
 clearRect(){}strokeRect(a,b,w,h){const k=this.sub;this.sub=[];this.rect(a,b,w,h);this.stroke();this.sub=k}
 stroke(){const q=this.col(this.strokeStyle);if(!q)return;const w=this.lineWidth*this.sc/2,h=.012+this.h+(lay+=.00002);if(w<=0)return;for(const s of this.sub){if(s.start&&s.length<2)continue;const p=s.closed?[...s,s[0]]:s;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy);if(l<.01)continue;dx*=w/l;dy*=w/l;tri(a[0]-dy,a[1]+dx,b[0]-dy,b[1]+dx,b[0]+dy,b[1]-dx,q,h);tri(a[0]-dy,a[1]+dx,b[0]+dy,b[1]-dx,a[0]+dy,a[1]-dx,q,h);
   if(w>3&&(i<p.length-2||this.lineCap==='round')){for(let k=0;k<6;k++){const u=k/6*P2,v=(k+1)/6*P2;tri(b[0],b[1],b[0]+Math.cos(u)*w,b[1]+Math.sin(u)*w,b[0]+Math.cos(v)*w,b[1]+Math.sin(v)*w,q,h)}}}}}
 createLinearGradient(){return new Grad()}createRadialGradient(){return new Grad()}createConicGradient(){return new Grad()}createPattern(){return '#888'}
 clip(){}setLineDash(){}getLineDash(){return[]}drawImage(){}strokeText(){}isPointInPath(){return false}
 measureText(t){pc.font=this.font;return pc.measureText(t)}
 fillText(t,a,b){const q=this.col(this.fillStyle);if(!q||!String(t).trim())return;const p=this.pt(a,b),z=(parseFloat((this.font.match(/([\d.]+)px/)||[])[1])||16)*this.sc;let bg=null;const B=this.box;if(B&&B.e===N&&p[0]>B.x-6&&p[0]<B.x+B.w+6&&p[1]>B.y&&p[1]<B.y+B.h+8){N=B.n;bg='rgba(0,0,0,.66)';this.box=null}else if(B&&B.n===N&&this.tagBox===B)bg='rgba(0,0,0,.66)';
  const al=this.textAlign,k=al==='center'?0:al==='right'||al==='end'?-1:1,w=k?this.measureText(t).width*this.sc:0;V.tag(p[0]+k*w/2,p[1]+(this.dy??62),this.th??2.05,String(t),{size:cl(z,11,24),col:`rgba(${q[0]|0},${q[1]|0},${q[2]|0},${q[3]/255})`,bg})}
}
const rec=V.rec=new Flat();V.recording=false;
// run some of the game's flat drawing with the recorder in place of the canvas. o.screen: it draws in screen coordinates
V.record=(fn,o={})=>{if(!flat)initFlat();const g0=G,x0=x,r0=V.recording;if(!r0){rec.reset();rec.base=o.screen?[1,0,0,1,camX,camY]:[1,0,0,1,0,0];rec.m=rec.base.slice()}rec.h=o.h||0;rec.th=o.th;rec.dy=o.dy;V.recording=true;G=rec;x=rec;try{fn()}catch(e){V.recErr=(V.recErr||0)+1;V.lastErr=e}finally{G=g0;x=x0;V.recording=r0}};
function flatOut(){if(!flat)initFlat();flat.visible=N>0;flat.geometry.setDrawRange(0,N);if(N){P3.clearUpdateRanges();P3.addUpdateRange(0,N*3);P3.needsUpdate=true;C4.clearUpdateRanges();C4.addUpdateRange(0,N*4);C4.needsUpdate=true}V.flatN=N;N=0;lay=0}
// direct shapes on the ground, for the 3D code: a ring or a disc
V.disc=(x,y,r,col,h=0)=>{V.record(()=>{rec.h=h;rec.keepDark=1;rec.fillStyle=col;rec.beginPath();rec.arc(x,y,r,0,7);rec.fill();rec.keepDark=0})};
// ---------- tags: words floating in the world, drawn with the rest of the screen furniture ----------
const tags=[];V.tag=(x,y,h,text,o={})=>{tags.push({x,y,h:h+(V.floorAt?V.floorAt(x,y):0),text,o})};
V.drawTags=()=>{const L=tags.splice(0),c0=V.cam.position;for(const t of L){const d=Math.hypot(t.x*U-c0.x,t.y*U-c0.z),far=t.o.far||13;if(d>far)continue;const p=V.project(t.x,t.y,t.h);if(p.behind||p.x<-60||p.x>W+60||p.y<-40||p.y>H+40)continue;const a=cl((far-d)/2.5),z=(t.o.size||16);x.save();x.globalAlpha=a;x.font=`bold ${z}px system-ui,sans-serif`;x.textAlign='center';
  const w=x.measureText(t.text).width+18,px=cl(p.x,w/2+8,W-w/2-8),py=cl(p.y,54,H-90);if(t.o.bg)rr(px-w/2,py-z*.95-4,w,z*1.45+5,7,t.o.bg,t.o.edge||'rgba(241,213,138,.35)',1.2);else{x.lineWidth=4;x.lineJoin='round';x.strokeStyle='rgba(0,0,0,.6)';x.strokeText(t.text,px,py)}x.fillStyle=t.o.col||'#f1d58a';x.fillText(t.text,px,py);x.restore()}};
V.clearTags=()=>{tags.length=0};
V.fxOut=()=>{puffsOut();flatOut()};
// ---------- the game's explosions, fires, sparks and wreckage ----------
const mk=V.mkModel;mk('d_panel',(g,m,p)=>{p.P(150);g.box(-.5,-.012,-.5,.5,.012,.5)});mk('d_glass',(g,m)=>{g.mt('white',3,230,0).col('#a8dce4');g.box(-.5,-.01,-.5,.5,.01,.5)});mk('d_tyre',(g,m)=>{m('#141414',30);g.rod([0,-.09,0],[0,.09,0],.31,14);m('#55585c',140,6);g.rod([0,-.095,0],[0,.095,0],.16,10)});
const pal3=(p,r,g,b)=>p?[Math.max(0,p[0]*r+p[1]*g+p[2]*b),Math.max(0,p[3]*r+p[4]*g+p[5]*b),Math.max(0,p[6]*r+p[7]*g+p[8]*b)]:[r,g,b];
const near=(x,y,m)=>{const c=V.cam.position;return Math.hypot(x*U-c.x,y*U-c.z)<m};
function smokeRise(b,puffs,x,y,r,e,k){if(e<80)return;for(const p of puffs){const q=e-p.dl-80;if(q<0)continue;const t=q/1000,a=Math.min(1,q/300)*Math.max(0,1-q/5200)*k;if(a<=0)continue;const s=(p.d*r*(.9+t*.3)+r*.06)*(1+t*.05);V.puff(0,x+Math.cos(p.a)*s+t*50,y+Math.sin(p.a)*s*.9+t*14,.5+p.s*r*.012+t*1.5+Math.pow(t,1.4)*1.1,p.s*r*U*(1.15+t*.62),[.085,.074,.066],a*.86,{seed:p.a*3+p.d*7,rot:p.a+t*.25})}}
function ball(x,y,r,puffs,e,pal){if(e<0||e>1150)return;for(const p of puffs){const q=e-p.dl;if(q<0||q>1100)continue;const g=1-Math.pow(1-Math.min(1,q/240),3),k=q/1100,a=k<.4?1:1-(k-.4)/.6,hot=Math.max(0,1-k*2.2);V.puff(1,x+Math.cos(p.a)*p.d*r*g*.9,y+Math.sin(p.a)*p.d*r*g*.9,.35+p.s*r*.010+g*r*.0042*(1+p.s)+q*.0014,p.s*r*U*(.55+.75*g)*(1+q/2600),pal3(pal,4.6+4*hot,1.9+4.2*hot-k*1.2,.45+2.6*hot-k*.3),a,{seed:p.a*2+p.d*5,rot:p.a})}}
V.liveBlasts=t=>{const now=performance.now(),city=area==='dharavi';
 if(city)for(const c of [...PARKED.filter(here),...(driving?[driving]:[]),...(GOV?GOV.cars:[]),...CARS,...PROPCARS]){const hp=c.hp??100;if(hp>45&&!c.fuse&&!c.burnt)continue;const p=vPos(c);if(!near(p.x,p.y,170))continue;const ca=Math.cos(p.ang),sa=Math.sin(p.ang),sd=(c.l+c.w+(c.i||0))*1.7,top=c.k==='bike'?.7:c.k==='bus'?2.2:c.k==='truck'?1.7:.95;
  if(c.burnt){const k=1-(now-c.blastAt)/25000;if(k<=0)continue;for(const f of c.k==='bike'?[0]:c.l>600?[-.35,-.1,.15,.38]:[-.25,.05,.3])V.fire(p.x+ca*c.l*f,p.y+sa*c.l*f,top*.55,(c.k==='bike'?.45:.85)*Math.max(.35,k),t,sd+f*10,Math.min(1,k*1.6));
   for(let i=0;i<12;i++){const q=(t*.16+i/12)%1;V.puff(0,p.x+Math.sin(i*2.3+sd)*22+q*q*330,p.y+Math.cos(i*1.7+sd)*18+q*q*90,top+q*11,.55+q*2.6,[.05,.045,.042],(1-q)*.75*Math.min(1,q*7)*k,{seed:sd+i*3.1,rot:i+t*.1})}continue}
  const fx=p.x+ca*c.l*.36,fy=p.y+sa*c.l*.36;if(c.fuse){V.fire(fx,fy,top*.8,.8+Math.sin(t*30)*.1,t,sd);V.fire(p.x,p.y,top,.5,t,sd+3)}else if(hp<35)V.fire(fx,fy,top*.85,.24+(35-hp)*.010,t,sd);
  for(let i=0;i<8;i++){const q=(t*.42+i/8)%1;V.puff(0,fx+Math.sin(i*2+sd)*12+q*70,fy+q*22,top*.85+q*3,.2+q*.95,c.wrecked?[.07,.062,.055]:[.34,.32,.30],(1-q)*Math.min(1,q*6)*(c.wrecked?.62:.4),{seed:sd+i*2.1,rot:i})}}
 for(const b of BLASTS){const e=now-b.at;if((b.zone||'dharavi')!==area||!near(b.x,b.y,300))continue;const r=b.r;if(e<1400){const k=Math.pow(1-e/1400,1.5),c=pal3(b.pal,1,.5,.16);V.light(b.x,b.y,r*U*5.5,9*k*c[0],9*k*c[1],9*k*c[2]);V.puff(2,b.x,b.y,1.6,r*U*3.2,[c[0]*2,c[1]*2,c[2]*2],.42*k)}
  smokeRise(b,b.puffs,b.x,b.y,r,e,1);for(const p of b.pops)smokeRise(b,p.puffs,p.x,p.y,p.r,e-p.dl,.7);ball(b.x,b.y,r,b.puffs,e,b.pal);for(const p of b.pops)ball(p.x,p.y,p.r,p.puffs,e-p.dl,b.pal);
  if(e<220)V.puff(2,b.x,b.y,1.2,r*U*2.4,pal3(b.pal,14,12,8),1-e/220);
  if(e<480){const q=e/480,R=r*.4+r*2.4*(1-Math.pow(1-q,2));V.record(()=>{rec.h=.05;rec.strokeStyle=`rgba(255,240,215,${.7*(1-q)})`;rec.lineWidth=40*(1-q)+2;rec.beginPath();rec.arc(b.x,b.y,R,0,7);rec.stroke()});for(let i=0;i<26;i++){const a=i/26*P2;V.puff(0,b.x+Math.cos(a)*(R+30),b.y+Math.sin(a)*(R+30),.35,.45+q*.8,[.40,.34,.27],.32*(1-q),{seed:i,rot:a})}}
  if(e<130){const d=Math.hypot(P.x-b.x,P.y-b.y);V.flash=Math.max(V.flash||0,.55*(1-e/130)*Math.max(0,1-d/2500))}}
 if(city)for(const s of SMOKE){const q=(now-s.at)/s.life;if(q<0||q>1)continue;const h=s.h??1;V.puff(q<.22&&s.fire?1:0,s.x,s.y,h+q*1.2,s.r*U*(1.2+q*3),q<.22&&s.fire?[3,1.1,.25]:[.07,.062,.056],(1-q)*.6,{seed:s.x})}
 for(const s of SPARKS){if((s.zone||'dharavi')!==area)continue;const e=(now-s.at)/s.life,a=1-e;if(a<=0)continue;s.up=s.up??(1.5+Math.random()*6);const T0=(now-s.at)/1000,h=Math.max(.03,.9+s.up*T0-5.2*T0*T0),c=pal3(s.pal,6,3+a*2,.9),dt=.03,h0=Math.max(.02,.9+s.up*(T0-dt)-5.2*(T0-dt)**2);if(s.ember)V.puff(2,s.x,s.y,h+.3,.05+.05*a,c,a);else V.streak(s.x-s.vx*dt,s.y-s.vy*dt,h0,s.x,s.y,h,.012,c,a,1)}
 if(city)for(const d of DEBRIS){const f=Math.min(1,(14000-(now-d.at))/2000);if(f<=0)continue;const k=d.kind,z=Math.max(.02,d.z*U*1.35),fly=d.z>2;d.rx=d.rx??Math.random()*7;if(fly){d.rx+=d.spin*V.dt*.8}else d.rx*=.5;if(k==='tyre')V.thing('d_tyre',d.x,d.y,z+.09,d.ang,{roll:fly?d.rx:0});else V.thing(k==='glass'?'d_glass':'d_panel',d.x,d.y,z,d.ang,{roll:fly?d.rx:.06,pitch:fly?d.rx*.6:.03,k:1,sx:d.w*U*1.7,sz:d.h*U*2.2,col:d.col,col2:d.col});
  if(d.fire&&now-d.at<4500){const q=1-(now-d.at)/4500;V.fire(d.x,d.y,z,.12+.16*q,t,d.w,q);if(fly&&Math.random()<V.dt*30)SMOKE.push({x:d.x,y:d.y,h:z,at:now,life:900+Math.random()*700,r:12+Math.random()*10})}}};
V.liveScorch=()=>{const now=performance.now();V.record(()=>{rec.keepDark=1;for(const s of SCORCH){if(!near(s.x,s.y,130))continue;const a=Math.min(1,(90000-(now-s.at))/10000);if(a<=0)continue;for(const [k,v] of [[1,.22],[.86,.26],[.68,.34],[.45,.42]]){rec.fillStyle=`rgba(16,13,10,${v*a})`;rec.beginPath();for(let i=0;i<=26;i++){const u=i/26*P2,r=s.r*k*(.86+.28*rnd(s.seed+(i%26)*3+k*9));rec[i?'lineTo':'moveTo'](s.x+Math.cos(u)*r,s.y+Math.sin(u)*r)}rec.fill()}
  for(let i=0;i<9;i++){const u=rnd(s.seed+i)*7,l=s.r*(.7+rnd(s.seed+i+.5)*.6);rec.strokeStyle=`rgba(12,9,7,${.35*a})`;rec.lineWidth=10;rec.lineCap='round';rec.beginPath();rec.moveTo(s.x+Math.cos(u)*s.r*.3,s.y+Math.sin(u)*s.r*.3);rec.lineTo(s.x+Math.cos(u)*l,s.y+Math.sin(u)*l);rec.stroke()}}
  for(const [a,b,c2,d,at] of SKIDS){const k=1-(now-at)/8000;if(k<=0)continue;rec.strokeStyle=`rgba(20,18,16,${.5*k})`;rec.lineWidth=12;rec.lineCap='butt';rec.beginPath();rec.moveTo(a,b);rec.lineTo(c2,d);rec.stroke()}rec.keepDark=0});
 for(const c of PROPCARS)if(c.burnt&&near(c.x,c.y,V.q.far*.7)){const q=(now-c.blastAt)/700,s=q<1?Math.sin(Math.PI*q):0;V.vehicle(c,c.x,c.y,c.ang,{lift:s*1.5,dead:1})}};
// explosives: in the air, on the ground with the fuse going, stuck to a car
const TIP={sutli:.09,pipe:.06,grenade:.06,gelatin:.05};
V.liveThrown=t=>{for(const q of THROWN){if((q.zone||'dharavi')!==area)continue;const b=BOMBS[q.id],u=Math.min(1,q.age/q.fly),e=u*u*(3-2*u),gx=q.x0+(q.x-q.x0)*e,gy=q.y0+(q.y-q.y0)*e,up=q.car?(q.car.k==='bike'?.8:1.05):.05,z=1.35*(1-e)+up*e+Math.sin(Math.PI*u)*q.h*U*1.6,sp=u<1?q.age/90:0;V.thing('h_'+q.id,gx,gy,z,q.spin+sp*.4,{roll:u<1?sp:0,pitch:u<1?sp*.7:0,k:1.25});
  if(TIP[q.id]){const f=.6+.4*Math.sin(t*40);V.puff(2,gx,gy,z+TIP[q.id],.16*f,[5,3,.9],1);for(let i=0;i<3;i++)V.streak(gx,gy,z+TIP[q.id],gx+(Math.random()-.5)*16,gy+(Math.random()-.5)*16,z+TIP[q.id]+Math.random()*.14,.006,[6,4,1.4],.9);V.light(gx,gy,1.6,.9*f,.5*f,.12*f)}
  else{const on=Math.sin(t*(q.id==='sticky'?18:q.id==='remote'?9:14))>0,c=q.id==='remote'?[.2,4,.6]:q.id==='sticky'?[3.4,.5,4]:[5,.3,.3];if(on)V.puff(2,gx,gy,z+.08,.16,c,.9)}
  if(u>=1&&!b.remote){const left=1-(q.age-q.fly)/b.fuse;if(left<.35&&Math.sin(t*30)>0)V.light(q.x,q.y,2.4,4,.5,.3)}}};
})();
