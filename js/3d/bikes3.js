// The 3D view: the six modded bikes (BIKE_MODS in js/roads.js). Each is a machine of its own, with its own wheels, a front
// end that turns with the bars, its own way of sitting on it, and its own underglow:
//  0 NITRO NINJA   a stealth superbike: black panels laid over each other, green blades, winglets, two bottles of nitro
//  1 RED DEVIL     a blown muscle bike: ducts, a blower through the tank, a back tyre as wide as a car's
//  2 GHOST RIDER   an electric café racer you can see through: a white line over a floating black battery
//  3 GOLD RUSH     a slammed bagger in gold and black on a huge front wheel
//  4 SUNSET RIDER  an eighties endurance racer: twin round lamps, a bubble screen, the evening sky all down its sides
//  5 MOON RIDER    a long low cruiser from some other year, with a glowing crescent turning in each wheel
// Metres, on the ground, pointing along +x, right is +z. MODEL.mbikeN is the bike, mforkN what turns with the bars, WM.wmNf and wmNr the wheels.
(()=>{const V=V3,T=THREE,PI=Math.PI,P2=PI*2,MODEL=V.MODEL,WM=V.WM,{sin,cos,abs,max,min,hypot,floor,sign,pow}=Math;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
// ---------- what things are made of ----------
const paint=(g,e=225)=>g.mt('white',3,e,1).col('#fff'),gloss=(g,c,e=190)=>g.mt('white',3,e,0).col(c),matt=(g,c,e=40)=>g.mt('white',3,e,0).col(c),metal=(g,c='#b9bec4',e=225)=>g.mt('white',9,e,0).col(c),
 glow=(g,c,e=70)=>g.mt('white',7,e,0).col(c),glass=(g,c='#12181e')=>g.mt('white',3,250,0).col(c),lamp=(g,c='#f6f3e6')=>g.mt('white',3,220,4).col(c),brake=g=>g.mt('white',3,140,3).col('#c01c14'),blink=(g,s)=>g.mt('white',3,120,s>0?6:5).col('#e8901c');
// colours by place: goes over the corners made since v0
const tintBy=(g,v0,f)=>{for(let i=v0;i<g.v;i++){const c=V.hex(f(g.p[i*3],g.p[i*3+1],g.p[i*3+2]));g.cc[i*4]=c[0];g.cc[i*4+1]=c[1];g.cc[i*4+2]=c[2]}};
const ramp=(S,t)=>{if(t<=S[0][0])return S[0][1];for(let i=1;i<S.length;i++)if(t<=S[i][0])return V.mixc(S[i-1][1],S[i][1],(t-S[i-1][0])/(S[i][0]-S[i-1][0]));return S[S.length-1][1]};
// ---------- shapes ----------
// a smooth line through some points (any number of values in each), n steps between two of them
const thru=(P,n=4)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,q=t*t,r=q*t;o.push(b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*q+(3*b[j]-a[j]-3*c[j]+d[j])*r)))}}o.push(P[P.length-1].slice());return o};
// a round bar along a line, thick or thin as r says (a number, a list along it, or a function). k: flattened. cap: closed ends
const pipe=(g,P,r,n=8,o={})=>{const N=P.length,R=typeof r==='function'?r:Array.isArray(r)?t=>{const q=t*(r.length-1),i=min(r.length-2,floor(q));return mix(r[i],r[i+1],q-i)}:()=>r,k=o.k||1;let ref=o.ref||null;const o0=g.v,E=[];
 for(let i=0;i<N;i++){const t=nor(sub(P[min(N-1,i+1)],P[max(0,i-1)]));if(!ref)ref=abs(t[1])>.9?[1,0,0]:[0,1,0];const d=dot(ref,t),e=nor([ref[0]-t[0]*d,ref[1]-t[1]*d,ref[2]-t[2]*d]),f=cross(t,e),q=R(i/(N-1));ref=e;E.push([t,q]);
  for(let j=0;j<=n;j++){const a=j/n*P2,c=cos(a),s=sin(a),m=nor([e[0]*c+f[0]*s*k,e[1]*c+f[1]*s*k,e[2]*c+f[2]*s*k]);g.vert(P[i][0]+(e[0]*c*k+f[0]*s)*q,P[i][1]+(e[1]*c*k+f[1]*s)*q,P[i][2]+(e[2]*c*k+f[2]*s)*q,m[0],m[1],m[2],j/n,i/N,1)}}
 for(let i=0;i<N-1;i++)for(let j=0;j<n;j++){const a=o0+i*(n+1)+j,b=a+n+1;g.tri(a,a+1,b+1);g.tri(a,b+1,b)}
 if(o.cap!==0)for(const i of [0,N-1]){const s=i?1:-1,t=E[i][0],v=g.vert(P[i][0],P[i][1],P[i][2],t[0]*s,t[1]*s,t[2]*s,0,0,1);for(let j=0;j<=n;j++){const q=(o0+i*(n+1)+j)*3;g.vert(g.p[q],g.p[q+1],g.p[q+2],t[0]*s,t[1]*s,t[2]*s,0,0,1)}for(let j=0;j<n;j++)s>0?g.tri(v,v+1+j,v+2+j):g.tri(v,v+2+j,v+1+j)}
 return g};
const both=f=>{for(const s of [1,-1])f(s)};
// turned on a lathe round the z axis: prof is a list of [radius, z], walked with z growing along the outside. pt(i): what each ring is made of
const lathe=(g,prof,n=24,o={})=>{const X=o.x||0,Y=o.y||0,Z=o.z||0,m=prof.length-1,F=[];for(let i=0;i<m;i++){const dr=prof[i+1][0]-prof[i][0],dz=prof[i+1][1]-prof[i][1],l=hypot(dr,dz)||1;F.push([dz/l,-dr/l])}
 for(let i=0;i<m;i++){if(o.pt)o.pt(i);const nn=q=>{const a=F[i],b=F[q];return b&&a[0]*b[0]+a[1]*b[1]>(o.cr??.6)?nor([a[0]+b[0],a[1]+b[1],0]):[a[0],a[1],0]},A=nn(i-1),B=nn(i+1),v=g.v;
  for(let j=0;j<=n;j++){const a=j/n*P2,c=cos(a),s=sin(a);g.vert(X+c*prof[i][0],Y+s*prof[i][0],Z+prof[i][1],c*A[0],s*A[0],A[1],0,0,1);g.vert(X+c*prof[i+1][0],Y+s*prof[i+1][0],Z+prof[i+1][1],c*B[0],s*B[0],B[1],0,0,1)}
  for(let j=0;j<n;j++){const k=v+j*2;if(prof[i][0]>1e-6)g.tri(k,k+2,k+3);if(prof[i+1][0]>1e-6)g.tri(k,k+3,k+1)}}return g};
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2},tris=P=>T.ShapeUtils.triangulateShape(P.map(q=>new T.Vector2(q[0],q[1])),[]).map(t=>{const [a,b,c]=t.map(i=>P[i]);return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0?[t[0],t[2],t[1]]:t});
// a plate cut to an outline seen from the side, from z0 out to z1, on both sides (one: 1 just as written). bev: its outer edge taken off. e: something else for the edge
const slab=(g,pts,z0,z1,o={})=>{const P=area(pts)<0?pts.slice().reverse():pts,n=P.length,F=tris(P),bv=o.bev||0,I=bv?P.map((q,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],u=nor([q[1]-a[1],a[0]-q[0],0]),w=nor([b[1]-q[1],q[0]-b[0],0]),m=nor([u[0]+w[0],u[1]+w[1],0]),k=bv/max(.45,m[0]*u[0]+m[1]*u[1]);return[q[0]-m[0]*k,q[1]-m[1]*k]}):P,zb=z1-bv*.8;
 for(const s of o.one?[o.one]:[1,-1]){const lay=(Q,z,w)=>{const v=g.v;for(const q of Q)g.vert(q[0],q[1],z,0,0,w,q[0],q[1],1);for(const t of F)w>0?g.tri(v+t[0],v+t[1],v+t[2]):g.tri(v+t[0],v+t[2],v+t[1])};
  if(o.f)o.f();lay(I,s*z1,s);if(!o.open)lay(P,s*z0,-s);if(o.e)o.e();
  for(let i=0;i<n;i++){const j=(i+1)%n,a=P[i],b=P[j],c=I[i],d=I[j],q=(k,z)=>[k[0],k[1],s*z];s>0?g.quad(q(a,z0),q(b,z0),q(b,zb),q(a,zb),0,0,1,1,1,1):g.quad(q(b,z0),q(a,z0),q(a,zb),q(b,zb),0,0,1,1,1,1);if(bv)s>0?g.quad(q(a,zb),q(b,zb),q(d,z1),q(c,z1),0,0,1,1,1,1):g.quad(q(b,zb),q(a,zb),q(c,z1),q(d,z1),0,0,1,1,1,1)}}return g};
// smooth bodywork from a few sections: [x, bottom, top, half width, how high the widest place is (0-1), how square it is (2: an ellipse)]
const egg=(K,n=3,m=8)=>thru(K.map(k=>[k[0],k[1],k[2],k[3],k[4]??.5,k[5]??2.4]),n).map(([x,b,t,w,h,e])=>{const R=[],y=b+(t-b)*h;for(let j=0;j<=m;j++){const a=-PI/2+PI*j/m,c=pow(max(0,cos(a)),2/e),s=pow(abs(sin(a)),2/e);R.push([x,a<0?y-(y-b)*s:y+(t-y)*s,j===0||j===m?0:max(0,w)*c])}return R});
const skin=(g,S,f=()=>{},o={})=>V.loft(g,S,f,{ao:()=>1,...o});
// where a place seen from the side (x, y), or from the front (z, y), lies on such bodywork, and which way it faces
const secAt=(S,x)=>{const n=S.length-1;let i=0;while(i<n-1&&S[i+1][0][0]<x)i++;const a=S[i][0][0],b=S[i+1][0][0],t=cl((x-a)/((b-a)||1));return S[i].map((p,j)=>[mix(p[0],S[i+1][j][0],t),mix(p[1],S[i+1][j][1],t),mix(p[2],S[i+1][j][2],t)])};
const wide=(S,x,y)=>{const s=secAt(S,x),m=s.length-1;if(y<=s[0][1]||y>=s[m][1])return 0;for(let j=0;j<m;j++)if(y<=s[j+1][1]){const d=s[j+1][1]-s[j][1];return d<1e-6?max(s[j][2],s[j+1][2]):mix(s[j][2],s[j+1][2],(y-s[j][1])/d)}return 0};
const side=(S,x,y)=>{const z=wide(S,x,y),e=.012,zx=(wide(S,x+e,y)-wide(S,x-e,y))/(2*e),zy=(wide(S,x,y+e)-wide(S,x,y-e))/(2*e);return[[x,y,z],nor([-cl(zx,-4,4),-cl(zy,-4,4),1])]};
const front=(S,z,y)=>{const a=abs(z),X=S[S.length-1][0][0],X0=S[0][0][0],at=(q,h)=>{let lo=X0,x=X;while(x>X0&&wide(S,x,h)<q)x-=.02;lo=x;let hi=min(X,x+.02);for(let i=0;i<9;i++){const m=(lo+hi)/2;wide(S,m,h)<q?hi=m:lo=m}return lo},x=at(a,y),e=.012,k=sign(z)||1;return[[x,y,z],nor([1,-cl((at(a,y+e)-at(a,y-e))/(2*e),-4,4),-k*cl((at(a+e,y)-at(max(0,a-e),y))/(a<e?a+e:2*e),-4,4)])]};
// something painted on bodywork: an outline seen from the side (or, with how=front, from ahead), cut fine enough to follow the curves
const on=(g,S,poly,off=.004,o={})=>{const how=o.front?front:side,P=area(poly)<0?poly.slice().reverse():poly,L=o.cut||.07,put=(a,b,c,s)=>{const d=[[a,b],[b,c],[c,a]].map(([p,q])=>hypot(p[0]-q[0],p[1]-q[1])),m=max(...d);if(m>L){const i=d.indexOf(m),[p,q,r]=[[a,b,c],[b,c,a],[c,a,b]][i],h=[(p[0]+q[0])/2,(p[1]+q[1])/2];put(p,h,r,s);put(h,q,r,s);return}
  const v=[a,b,c].map(q=>{const [p,n]=how(S,o.front?q[0]*s:q[0],q[1]);const k=o.front?1:s;return[[p[0]+n[0]*off,p[1]+n[1]*off,(p[2]+n[2]*off)*k],[n[0],n[1],n[2]*k]]}),w=cross(sub(v[1][0],v[0][0]),sub(v[2][0],v[0][0])),ok=dot(w,v[0][1])>0,i=g.v;for(const [p,n] of v)g.vert(p[0],p[1],p[2],n[0],n[1],n[2],0,0,1);ok?g.tri(i,i+1,i+2):g.tri(i,i+2,i+1)};
 for(const s of o.one?[o.one]:[1,-1])for(const t of tris(P))put(P[t[0]],P[t[1]],P[t[2]],s);return g};
const oval=(x,y,a,b=a,n=14,rot=0)=>{const o=[],c=cos(rot),s=sin(rot);for(let i=0;i<n;i++){const t=i/n*P2,u=cos(t)*a,v=sin(t)*b;o.push([x+u*c-v*s,y+u*s+v*c])}return o};
// a flame, a claw, a horn seen flat: from its root a to its tip b, w wide, bent sideways by k
const lick=(a,b,w,k=0,n=5)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,A=[],B=[];for(let i=0;i<=n;i++){const t=i/n,h=w/2*(1-t)*(1+.5*sin(t*PI)),q=sin(t*PI*.85)*k;A.push([a[0]+dx*t+nx*(q+h),a[1]+dy*t+ny*(q+h)]);if(i<n)B.push([a[0]+dx*t+nx*(q-h),a[1]+dy*t+ny*(q-h)])}return[...A,...B.reverse()]};
// a cylinder with cooling fins
const finned=(g,a,b,r,k=6,n=9)=>{const P=[],R=[];for(let i=0;i<k;i++)for(const [t,q] of [[0,.80],[.18,1],[.52,1],[.70,.80]]){const u=(i+t)/k;P.push([mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]);R.push(r*q)}pipe(g,P,t=>R[Math.round(t*(R.length-1))],n)};
const bolt=(g,x,y,z,r,c)=>{metal(g,c||'#8d9298',200);both(s=>g.ball(x,y,s*z,r,r,r*.6,6,4))};
const plate=(g,k,x,y,tilt=0)=>{matt(g,'#15161a');g.box(x-.006,y-.062,-.115,x+.004,y+.062,.115,'nsewtb');V.decal(g,k,x-.012,y,0,PI,.21,.105)};
const strip=(g,A,B)=>{for(let i=0;i<A.length-1;i++)g.quad(A[i],A[i+1],B[i+1],B[i],0,0,1,1,1,1)};
// a mudguard: from angle a0 to a1 round a wheel at (x, y), r out from its middle, w half wide
const guard=(g,x,y,r,w,a0,a1,o={})=>{const n=o.n||9,S=[];for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n),c=cos(a),s=sin(a),k=o.pt?1-pow(abs(i/n*2-1),6)*.55:1,d=o.d??.035;S.push([[x+c*(r-d),y+s*(r-d),w*k],[x+c*(r-.006),y+s*(r-.006),w*k*.97],[x+c*(r+.010),y+s*(r+.010),w*k*.62],[x+c*(r+.014),y+s*(r+.014),0]])}V.loft(g,S.reverse(),o.f||(()=>{}),{ao:()=>1})};
// ---------- wheels: one metre in radius, turning round z. hw: half as wide as the tyre ----------
const tyre=(g,hw,ri,o={})=>{const w=o.wall,P=[[ri,-hw*.70],[ri+.05,-hw*.90],[ri+.12,-hw*.985],[.86,-hw],[.93,-hw*.88],[.98,-hw*.55],[1,-hw*.18]],Q=[...P,...P.slice().reverse().map(([r,z])=>[r,-z])];
 lathe(g,Q,o.n||26,{pt:i=>{const k=min(i,Q.length-2-i);w&&(k===1||k===2)?matt(g,w,60):matt(g,o.c||'#141415',k>4?22:45)}});
 if(o.knob){matt(g,'#18181a',18);const n=o.knob;for(let i=0;i<n;i++)for(const [z,d] of [[-.72,0],[0,.5],[.72,0]]){const a=(i+d)/n*P2,c=cos(a),s=sin(a),b=.62/n*PI,e=z?.95:.985,t=z?1.0:1.045,q=(u,r,v)=>[c*r-s*u,s*r+c*u,hw*(z+v)],u=.24;g.quad(q(-b,t,-u),q(b,t,-u),q(b,t,u),q(-b,t,u),0,0,1,1,1,1);g.quad(q(-b,e,-u),q(b,e,-u),q(b,t,-u),q(-b,t,-u),0,0,1,1,1,1);g.quad(q(b,e,u),q(-b,e,u),q(-b,t,u),q(b,t,u),0,0,1,1,1,1);g.quad(q(b,e,-u),q(b,e,u),q(b,t,u),q(b,t,-u),0,0,1,1,1,1);g.quad(q(-b,e,u),q(-b,e,-u),q(-b,t,-u),q(-b,t,u),0,0,1,1,1,1)}}};
const rim=(g,hw,ri,m,o={})=>{m();lathe(g,[[ri-.10,-hw*.46],[ri-.035,-hw*.70],[ri+.02,-hw*.74]],o.n||26);lathe(g,[[ri+.02,hw*.74],[ri-.035,hw*.70],[ri-.10,hw*.46]],o.n||26);if(o.in)o.in();lathe(g,[[ri-.10,hw*.46],[ri-.10,-hw*.46]],o.n||26)};
const hub=(g,w,r=.13)=>lathe(g,[[0,-w],[r*.55,-w],[r,-w*.72],[r,w*.72],[r*.55,w],[0,w]],12);
const rotor=(g,z,r0=.30,r1=.55,n=20)=>both(s=>{metal(g,'#6f757c',215);const v=[];for(let i=0;i<=n;i++){const a=i/n*P2,k=r1+(i%2?-.035:0);v.push([a,k])}for(let i=0;i<n;i++){const [a,p]=v[i],[b,q]=v[i+1],A=[cos(a)*r0,sin(a)*r0,s*z],B=[cos(a)*p,sin(a)*p,s*z],C=[cos(b)*q,sin(b)*q,s*z],D=[cos(b)*r0,sin(b)*r0,s*z];s>0?g.quad(A,B,C,D,0,0,1,1,1,1):g.quad(B,A,D,C,0,0,1,1,1,1)}matt(g,'#1a1b1e');for(let i=0;i<5;i++){const a=i/5*P2;g.rod([cos(a)*.12,sin(a)*.12,s*z*.9],[cos(a)*r0*1.05,sin(a)*r0*1.05,s*z*.98],.022,4)}});
const reg=(i,o)=>{MODEL['mfork'+i]={mk:o.fork,l:1.95,w:.7,bk:1,few:1};WM['wm'+i+'f']=o.wf;WM['wm'+i+'r']=o.wr;const [fx,fr]=o.f,[rx,rr]=o.r,[hx,hy]=o.head,l=hypot(fx-hx,fr-hy);
 MODEL['mbike'+i]={mk:o.body,l:1.95,w:.7,bk:1,few:1,wheels:[[fx,0,fr],[rx,0,rr]],wk:['wm'+i+'f','wm'+i+'r'],fork:{m:'mfork'+i,at:[hx,hy],ax:(hx-fx)/l,ay:(hy-fr)/l,k:o.turn??.75},stand:o.stand,glow:o.glow,rd:o.rd}};
// along the fork: t from the axle (0) to the steering head (1)
const along=(f,h)=>(t,z=0,d=0)=>[mix(f[0],h[0],t)+d,mix(f[1],h[1],t),z];
const caliper=(g,x,y,z,a,c)=>{gloss(g,c,170);both(s=>{const u=cos(a),v=sin(a);pipe(g,[[x+u*.13-v*.05,y+v*.13+u*.05,s*z],[x+u*.15,y+v*.15,s*z],[x+u*.13+v*.05,y+v*.13-u*.05,s*z]],.030,6)})};
const grips=(g,a,b,c='#141416',o={})=>{matt(g,c,30);both(s=>{pipe(g,[[a[0],a[1],s*a[2]],[b[0],b[1],s*b[2]]],.021,8);if(o.end){metal(g,o.end);g.ball(b[0],b[1],s*(b[2]+.012),.024,.024,.020,8,5);matt(g,c,30)}});metal(g,'#8d9298',200);both(s=>g.tube([[a[0]+.02,a[1]-.004,s*(a[2]-.01)],[a[0]+.075,a[1]-.012,s*(a[2]+.05)],[a[0]+.075,a[1]-.014,s*(b[2]-.01)]],.007,4))};
const pegs=(g,x,y,z0,z1,c='#8d9298')=>{metal(g,c,200);both(s=>g.rod([x,y,s*z0],[x,y,s*z1],.013,6))};
// the side stand, out only while a bike is parked: one long from the hinge to the ground
MODEL.mstand={mk:g=>{metal(g,'#6d7278',190);g.rod([0,1,-.11],[-.07,.13,-.22],.012,5);g.box(-.11,.09,-.25,-.03,.16,-.19,'nsewtb')},l:1.95,w:.7,bk:1,few:1};
// ---------- sharper tools ----------
// a light that takes the bike's own underglow colour, which changes all the time (GLOW, further down)
const neon=(g,e=150)=>g.mt('white',7,e,2).col('#fff');
// bodywork with edges in it. K: [x, bottom, top, half width, how high that is (0-1), half width at the bottom, half width at the shoulder]
const knife=(K,n=4)=>thru(K,n).map(([x,b,t,w,h=.55,wb=w*.5,wt=w*.5])=>{const H=max(.002,t-b),a=max(.002,w),y=k=>b+H*k;h=cl(h,.2,.85);return[[x,b,0],[x,b+H*.004,min(a,max(0,wb))],[x,y(h*.5),mix(max(0,wb),a,.62)],[x,y(h),a],[x,y(mix(h,.93,.5)),mix(a,max(0,wt),.42)],[x,y(.93),min(a,max(0,wt))],[x,t,0]]});
const shell=(g,S,f=()=>{},o={})=>V.loft(g,S,f,{ao:()=>1,crease:.9,...o});
// a separate panel lying on a form: a surface off above it, with an edge th deep all the way round, so that panels overlap and leave gaps like real ones
const panel=(g,S,poly,off,f,o={})=>{const P=area(poly)<0?poly.slice().reverse():poly,th=o.th??.022,q=(x,y)=>{const s=secAt(S,x),m=s.length-1;return side(S,x,cl(y,s[0][1]+.004,s[m-1][1]-.002))};f(g);on(g,S,P,off,o);(o.e||(()=>gloss(g,'#0b0c0e',120)))();
 for(const s of o.one?[o.one]:[1,-1])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,Math.ceil(l/.09));for(let k=0;k<n;k++){const r=t=>{const x=mix(a[0],b[0],t),y=mix(a[1],b[1],t),[p,m]=q(x,y),at=d=>[p[0]+m[0]*d,p[1]+m[1]*d,(p[2]+m[2]*d)*s];return[at(off),at(off-th)]},A=r(k/n),B=r((k+1)/n);s>0?g.quad(A[1],B[1],B[0],A[0],0,0,1,1,1,1):g.quad(B[1],A[1],A[0],B[0],0,0,1,1,1,1)}}return g};
// a closed shape along any line of rings: K: [x, y, z, half height, half width, how square (2: an ellipse)], on both sides unless one: 1 or -1. f(i): what each stretch is made of
const pod=(g,K,o={})=>{const m=o.m||14,R=thru(K.map(k=>[k[0],k[1],k[2],k[3],k[4],k[5]??2.6]),o.n??3).map(([x,y,z,h,w,e],i)=>{const q=[];for(let j=0;j<m;j++){const a=j/m*P2,c=cos(a),s=sin(a),k=pow(pow(abs(c),e)+pow(abs(s),e),-1/e);q.push([x+(o.lean||0)*s*k*max(0,h),y+s*k*max(0,h),z+c*k*max(0,w)])}return q}),n=R.length;
 const N=(i,j)=>{const a=R[max(0,i-1)][j],b=R[min(n-1,i+1)][j],c=R[i][(j+m-1)%m],d=R[i][(j+1)%m],u=nor(cross(sub(d,c),sub(b,a)));return u};
 for(const s of o.one?[o.one]:[1,-1])for(let i=0;i<n-1;i++){if(o.f&&o.f(i/(n-1))===false)continue;const v=g.v,X=[],U=[];for(let j=0;j<=m;j++)for(const k of [i,i+1]){const p=R[k][j%m],u=N(k,j%m);X.push([p[0],p[1],p[2]*s]);U.push([u[0],u[1],u[2]*s]);g.vert(p[0],p[1],p[2]*s,u[0],u[1],u[2]*s,0,0,1)}
  for(let j=0;j<m;j++){const a=v+j*2,A=j*2,w=cross(sub(X[A+3],X[A]),sub(X[A+1],X[A+2])),u=U[A].map((q,d)=>q+U[A+1][d]+U[A+2][d]+U[A+3][d]);if(dot(w,u)>=0){g.tri(a,a+2,a+3);g.tri(a,a+3,a+1)}else{g.tri(a,a+3,a+2);g.tri(a,a+1,a+3)}}}return g};
// spokes: an outline drawn along +x from the hub, turned round n times
const spokes=(g,n,P,z,f,e,o={})=>{for(let i=0;i<n;i++){const a=i/n*P2+(o.a||0),c=cos(a),s=sin(a);slab(g,P.map(([x,y])=>[x*c-y*s,x*s+y*c]),-z,z,{one:1,bev:o.bev??.03,f,e:e||f})}};
const ring=(g,r0,r1,z,n=30,z1=z)=>both(s=>{const P=[[r1,z],[r0,z1]];lathe(g,s>0?P:P.map(([r,q])=>[r,-q]).reverse(),n)});
// a radiator: a dark core between two points seen from the side, w half wide, with fine bright lines
const core=(g,a,b,w,n=7)=>{matt(g,'#0c0d0f',30);const d=nor([b[1]-a[1],a[0]-b[0],0]),q=(t,z,k)=>[mix(a[0],b[0],t)+d[0]*k,mix(a[1],b[1],t)+d[1]*k,z];g.quad(q(0,w,.0),q(0,-w,.0),q(1,-w,.0),q(1,w,.0),0,0,1,1,1,1);metal(g,'#4a4e54',160);for(let i=0;i<=n;i++)g.rod(q(i/n,-w,.004),q(i/n,w,.004),i%n?.0025:.008,3)};
// the drive: sprockets and a chain down the left side
const chain=(g,a,ra,b,rb,z)=>{metal(g,'#3a3d42',170);lathe(g,[[rb*.45,-.006],[rb,-.004],[rb,.004],[rb*.45,.006]],18,{x:b[0],y:b[1],z});matt(g,'#1b1c1f',120);for(const s of [1,-1])g.rod([a[0],a[1]+s*ra,z],[b[0],b[1]+s*rb,z],.009,4)};
// upside-down forks with their axle, brakes and a yoke; at: along the fork, w: how far apart
const legs=(g,at,F,w,o={})=>{const A=[-.02,.44],B=[.36,.40,1.05];both(s=>{metal(g,o.in||'#d8dde2',250);pipe(g,[at(A[0],s*w),at(A[1],s*w)],.019,8);(o.f||(()=>metal(g,'#1b1d21',150)))();pipe(g,[at(B[0],s*w),at(B[1],s*w),at(B[2],s*w)],[.025,.030,.030],9);matt(g,'#17191c',90);pipe(g,[at(-.10,s*w,-.012),at(.10,s*w,-.012)],[.028,.034,.024],7)});metal(g,'#8d9298');g.rod([F[0],F[1],-w-.02],[F[0],F[1],w+.02],.016,8);if(o.cal)caliper(g,F[0],F[1],w-.022,2.5,o.cal);matt(g,'#17191c',110);for(const t of o.yoke||[.72,.98]){const a=at(t);g.box(a[0]-.03,a[1]-.016,-w-.028,a[0]+.034,a[1]+.016,w+.028,'nsewtb')}};
const stalk=(g,x,y,z,s)=>{matt(g,'#17181b',90);g.rod([x,y,s*(z-.05)],[x,y,s*z],.006,4);blink(g,s);pod(g,[[x-.030,y,z+.008,.004,.004],[x-.02,y,z+.010,.010,.012],[x+.018,y,z+.010,.010,.012],[x+.026,y,z+.008,.003,.003]],{one:s,m:6,n:1})};
// a fine line following bodywork, through points seen from the side
const trace=(g,S,P,r=.004,off=.003,n=5)=>both(s=>pipe(g,thru(P,n).map(([x,y])=>{const q=secAt(S,x),[p,m]=side(S,x,cl(y,q[0][1]+.004,q[q.length-2][1]-.002));return[p[0]+m[0]*off,p[1]+m[1]*off,(p[2]+m[2]*off)*s]}),r,4));
// a screen, raked back: rows from the rider's edge to the nose: [x at the foot, x at the top, foot, top, half width]
const screen=(g,K,f)=>{f();V.loft(g,thru(K,3).map(([a,b,y0,y1,w])=>[0,.22,.42,.60,.76,.89,.97,1].map((t,i)=>{const u=i/7*PI/2;return[mix(a,b,sin(u)),mix(y0,y1,sin(u)),i===7?0:w*pow(cos(u),.62)]})),()=>{},{ao:()=>1,crease:.6})};
// a smooth closed outline through a few points
const loop=(P,n=3)=>{const m=P.length;return thru([P[m-1],...P,P[0],P[1]],n).slice(n,n*(m+1))};

// ================= 0 · NITRO NINJA: a stealth superbike =================
{const F=[.715,.303],R=[-.70,.318],H=[.42,.90],BK='#0f1113',CB='#1c1f23',at=along(F,H);
const Y=[[.12,-.055],[.36,-.030],[.60,-.150],[.63,-.105],[.45,0],[.63,.105],[.60,.150],[.36,.030],[.12,.055]];
const wheel=(hw,fr)=>g=>{tyre(g,hw,.72,{n:32});rim(g,hw,.72,()=>gloss(g,BK,220),{in:()=>matt(g,'#0c0d0e'),n:32});neon(g,130);ring(g,.665,.70,hw*.72,32,hw*.70);spokes(g,5,Y,hw*.34,()=>gloss(g,'#16181b',220),()=>paint(g));metal(g,'#8d9298');hub(g,hw*.66,.12);rotor(g,hw*(fr?.66:.56),fr?.36:.22,fr?.56:.38,22)};
const fork=g=>{legs(g,at,F,.100,{f:()=>metal(g,'#c98f1e',235),cal:'#39d353'});
 {const S=[];for(let i=0;i<=10;i++){const a=mix(.25,2.45,i/10),k=1-pow(abs(i/5-1),3)*.45,r=.322,c=cos(a),s=sin(a);S.push([[F[0]+c*(r-.03),F[1]+s*(r-.03),.070*k],[F[0]+c*r,F[1]+s*r,.066*k],[F[0]+c*(r+.016),F[1]+s*(r+.016),.030*k],[F[0]+c*(r+.024),F[1]+s*(r+.024),0]])}V.loft(g,S.reverse(),(i,j)=>j===0?matt(g,CB,110):j===1?gloss(g,BK,220):paint(g),{ao:()=>1,crease:.93})}
 matt(g,'#17191c',90);both(s=>g.rod([.40,.905,s*.09],[.345,.905,s*.20],.013,6));grips(g,[.35,.905,.175],[.31,.895,.305],'#121314',{end:'#39d353'})};
const body=g=>{
 // everything hangs on this shape: panels cut to an outline lie on it, and between them you see into the machine
 const S=knife([[-.34,.30,.52,.10,.55,.05,.06],[-.18,.215,.62,.145,.55,.06,.08],[.02,.165,.75,.190,.62,.06,.11],[.20,.165,.87,.214,.68,.07,.13],[.34,.23,.95,.222,.70,.09,.13],[.48,.44,.995,.214,.60,.10,.11],[.62,.60,.975,.186,.48,.09,.085],[.76,.672,.915,.138,.44,.06,.055],[.87,.725,.845,.078,.46,.03,.028],[.935,.765,.795,.006,.5,.002,.002]],3);
 // engine, radiator, the frame
 matt(g,'#1a1c1f',90);slab(g,[[-.24,.36],[-.18,.25],[.18,.22],[.30,.34],[.30,.58],[.05,.66],[-.20,.56]],-.135,.135,{one:1,bev:.03});metal(g,'#5b6067',190);lathe(g,[[0,-.158],[.080,-.158],[.092,-.13],[.092,.13],[.080,.158],[0,.158]],18,{x:-.05,y:.37});lathe(g,[[0,-.150],[.05,-.150],[.058,-.13],[.058,.13],[.05,.150],[0,.150]],14,{x:.13,y:.33});core(g,[.47,.70],[.34,.34],.15,8);
 metal(g,'#b06a2a',200);for(const z of [-.09,-.03,.03,.09])g.tube(thru([[.27,.52,z],[.36,.44,z],[.34,.29,z*.9],[.20,.20,z*.8],[.02,.19,z*.6]],3),.017,6);
 metal(g,'#33373d',190);slab(g,[[.45,.93],[.34,.93],[.02,.73],[-.24,.56],[-.26,.36],[-.17,.34],[-.13,.52],[.12,.62],[.44,.79]],.090,.128,{bev:.012});
 metal(g,'#24272c',190);slab(g,[[-.15,.48],[-.13,.375],[-.34,.285],[-.72,.27],[-.77,.318],[-.71,.362],[-.52,.375],[-.40,.44]],.108,.142,{bev:.012});matt(g,'#08090a',0);slab(g,[[-.26,.42],[-.24,.365],[-.36,.335],[-.40,.385]],.1425,.1435);chain(g,[-.10,.36],.035,R,.105,-.105);metal(g,'#8d9298');g.rod([R[0],R[1],-.155],[R[0],R[1],.155],.018,8);
 // the nose
 shell(g,S.filter(s=>s[0][0]>=.47),(i,j)=>j===0?matt(g,CB,60):j===1?matt(g,CB,120):j===2?gloss(g,BK,235):j>=4?paint(g):gloss(g,BK,235));
 matt(g,'#050606',10);on(g,S,[[-.040,.742],[.040,.742],[.030,.775],[-.030,.775]],.005,{front:1,one:1,cut:.03});
 lamp(g);on(g,S,[[.600,.862],[.905,.792],[.86,.788],[.70,.808],[.62,.832]],.006,{cut:.04});neon(g,170);on(g,S,[[.585,.822],[.69,.795],[.86,.777],[.69,.783],[.575,.806]],.007,{cut:.04});
 // panels, one over the other
 panel(g,S,[[.70,.668],[.60,.775],[.48,.905],[.30,.915],[.10,.76],[-.02,.66],[.13,.625],[.095,.46],[.055,.335],[.105,.300],[.20,.40],[.34,.50],[.49,.545]],.010,()=>gloss(g,CB,150));
 panel(g,S,[[.745,.700],[.58,.800],[.40,.845],[.24,.70],[.06,.335],[.115,.325],[.30,.625],[.44,.725],[.60,.705]],.026,()=>paint(g,240),{th:.018});gloss(g,BK,230);on(g,S,[[.655,.728],[.560,.780],[.500,.790],[.600,.735]],.029);on(g,S,[[.480,.796],[.445,.806],[.385,.750],[.430,.755]],.029);on(g,S,[[.350,.690],[.315,.668],[.255,.552],[.295,.590]],.029);
 panel(g,S,[[.44,.60],[.335,.565],[.17,.385],[.215,.375],[.35,.505],[.47,.565]],.022,()=>gloss(g,BK,230));
 panel(g,S,[[.36,.30],[.27,.355],[.10,.232],[-.06,.262],[-.26,.375],[-.34,.36],[-.24,.255],[-.10,.205],[.12,.170],[.25,.185]],.014,()=>gloss(g,BK,225));panel(g,S,[[.335,.268],[.22,.210],[.02,.194],[-.20,.262],[-.30,.345],[-.24,.262],[-.10,.205],[.12,.172],[.25,.187]],.024,()=>paint(g,235),{th:.014});
 neon(g,170);on(g,S,[[.31,.855],[.22,.775],[.225,.762],[.33,.842]],.013);
 // winglets, two on each side, with a turned-down end
 {const fin=(P,n,h)=>{const a=P,b=P.map(p=>[p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h]),m=P.length,q=(A,B,C,D)=>{const u=cross(sub(B,A),sub(D,A)),c=[0,1,2].map(i=>P.reduce((s,p)=>s+p[i],0)/m+n[i]*h/2),o=[0,1,2].map(i=>(A[i]+C[i])/2-c[i]);dot(u,o)>=0?g.quad(A,B,C,D,0,0,1,1,1,1):g.quad(B,A,D,C,0,0,1,1,1,1)};q(a[0],a[1],a[2],a[3]);q(b[0],b[1],b[2],b[3]);for(let i=0;i<m;i++)q(a[i],a[(i+1)%m],b[(i+1)%m],b[i])};
 both(s=>{for(const [x,y,l,z1] of [[.665,.752,.16,.262],[.600,.672,.15,.268]]){const z0=wide(S,x-.07,y)-.02;paint(g);fin([[x,y+.004,s*z0],[x-.050,y-.016,s*z1],[x-l+.010,y-.030,s*z1],[x-l-.02,y-.014,s*z0]],[0,1,0],.009);gloss(g,BK,225);fin([[x-.045,y-.004,s*z1],[x-.075,y-.060,s*(z1+.012)],[x-l-.005,y-.072,s*(z1+.012)],[x-l+.005,y-.018,s*z1]],[0,0,s],.007)}})}
 screen(g,[[.40,.315,.955,1.108,.118],[.47,.40,.965,1.112,.124],[.56,.52,.965,1.070,.108],[.65,.635,.950,1.000,.075],[.70,.70,.940,.955,.030]],()=>glass(g,'#0b1512'));
 both(s=>{matt(g,BK,160);g.rod([.56,.985,s*.12],[.52,1.045,s*.225],.007,4);pod(g,[[.475,1.050,.262,.020,.044,3],[.50,1.050,.262,.024,.050,3],[.545,1.050,.255,.006,.014,2]],{one:s,m:8,n:2})});
 // tank, seat, tail: thin blades with air between them
 const K=knife([[-.19,.70,.80,.055,.5,.04,.035],[-.10,.67,.905,.118,.60,.07,.06],[.06,.66,.985,.168,.62,.09,.082],[.20,.68,1.000,.172,.62,.10,.088],[.32,.75,.965,.128,.60,.08,.06],[.40,.84,.905,.02,.5,.01,.008]],4);shell(g,K,(i,j)=>j===0?matt(g,CB):j<3?gloss(g,CB,170):j===3?paint(g):gloss(g,BK,230),{crease:.93});metal(g,'#7d8288');g.ball(.13,1.002,0,.030,.012,.030,12,5);
 matt(g,'#141517',25);skin(g,egg([[-.47,.835,.885,.045],[-.40,.805,.890,.105,.5,3],[-.28,.770,.852,.122,.5,3],[-.17,.755,.832,.095,.5,3],[-.13,.77,.82,.03]],3,6));
 const L=knife([[-.20,.665,.76,.085,.6,.05,.06],[-.36,.715,.82,.112,.62,.06,.08],[-.54,.795,.905,.112,.62,.05,.075],[-.74,.885,.970,.085,.6,.03,.05],[-.92,.958,1.012,.045,.6,.012,.022],[-1.00,.995,1.022,.010,.5,.004,.004]].reverse(),3);shell(g,L,(i,j)=>j===0?matt(g,CB):j<3?gloss(g,BK,225):paint(g),{crease:.93});
 metal(g,'#39d353',190);both(s=>{g.tube([[-.20,.60,s*.10],[-.46,.70,s*.085],[-.74,.862,s*.055]],.010,6);g.tube([[-.22,.70,s*.10],[-.46,.70,s*.085]],.009,6)});brake(g);both(s=>g.quad([-1.004,1.008,s*.003],[-.900,.975,s*.044],[-.895,.990,s*.047],[-1.002,1.018,s*.006],0,0,1,1,1,1));neon(g,150);both(s=>pipe(g,[[-.42,.790,s*.104],[-.66,.880,s*.090],[-.88,.962,s*.050]],.0045,4));both(s=>stalk(g,-.80,.885,.115,s));matt(g,'#15161a');g.rod([-.72,.83,0],[-.93,.66,0],.013,5);plate(g,'p1',-.945,.645);
 // one short exhaust with two mouths, low on the right; a bottle of nitro tucked in under the seat
 metal(g,'#8d6a3a',210);pipe(g,thru([[.02,.19,.03],[-.16,.22,.10],[-.26,.33,.175]],3),.030,9);pod(g,[[-.20,.300,.170,.030,.030,2.4],[-.28,.355,.182,.070,.044,3],[-.46,.440,.190,.074,.046,3],[-.56,.485,.190,.066,.040,3]],{one:1,m:16,f:t=>t<.62?matt(g,CB,150):metal(g,'#c3c9cf',245)});for(const d of [.034,-.030]){metal(g,'#c3c9cf',250);pipe(g,[[-.54,.478+d,.190],[-.625,.516+d,.190]],.029,10,{cap:0});neon(g,60);pipe(g,[[-.55,.482+d,.190],[-.575,.492+d,.190]],.024,8)}
 gloss(g,'#2456d8',235);both(s=>{const q=t=>[mix(-.27,-.56,t),mix(.635,.755,t),s*.060];pipe(g,[0,.08,.18,.84,.94,1].map(q),t=>[.012,.036,.042,.042,.034,.012][Math.round(t*5)],10);metal(g,'#d3d8dd',240);pipe(g,[q(.30),q(.36)],.0445,10,{cap:0});pipe(g,[q(-.10),q(.02)],.012,6);gloss(g,'#2456d8',235)});
 pegs(g,-.21,.435,.12,.23);
 neon(g,190);both(s=>pipe(g,thru([[-.30,.250,s*.075],[-.14,.185,s*.105],[.10,.152,s*.112],[.26,.170,s*.112],[.35,.26,s*.105]],3),.0085,6))};
reg(0,{stand:[-.16,.27],f:F,r:R,head:H,wf:wheel(.20,1),wr:wheel(.32,0),fork,body,turn:.6,glow:{at:[-.32,.36,.10,.17]},rd:{lean:-.68,hx:-.27,hy:.925,grip:[.345,.895,.265],peg:[-.23,.475,.19]}})}

// ================= 1 · RED DEVIL: a blown muscle bike =================
{const F=[.86,.330],R=[-.80,.345],H=[.46,.95],BK='#121215',at=along(F,H);
const wheel=(hw,fr)=>g=>{tyre(g,hw,.68,{n:32});rim(g,hw,.68,()=>gloss(g,BK,220),{in:()=>matt(g,'#0c0c0d'),n:32});neon(g,120);ring(g,.615,.645,hw*.735,32,hw*.72);spokes(g,7,[[.10,-.06],[.30,-.10],[.62,-.02],[.64,.06],[.40,.045],[.12,.07]],hw*.42,()=>gloss(g,'#17171a',225),()=>paint(g),{bev:.045});metal(g,'#9aa0a6');hub(g,hw*.64,.15);rotor(g,hw*(fr?.68:.50),.34,.56,22)};
const fork=g=>{legs(g,at,F,.122,{f:()=>gloss(g,BK,220),cal:'#d01c1c',yoke:[.68,.97]});guard(g,F[0],F[1],.352,.085,.75,2.35,{n:8,pt:1,f:()=>paint(g)});
 // a small hood: two angry lights under a brow, two blades swept back from it
 const M=knife([[.44,.86,1.010,.070,.55,.05,.04],[.54,.835,1.030,.112,.55,.07,.06],[.65,.835,1.005,.118,.52,.075,.055],[.745,.855,.955,.092,.5,.06,.035],[.795,.885,.915,.030,.5,.02,.01],[.805,.897,.902,.004,.5,.002,.002]],3);shell(g,M,(i,j)=>j<2?gloss(g,BK,200):j===2?gloss(g,BK,235):paint(g,240),{crease:.9});
 lamp(g);on(g,M,[[.018,.895],[.100,.940],[.106,.918],[.060,.893],[.022,.882]],.005,{front:1,cut:.03});neon(g,190);on(g,M,[[.014,.876],[.060,.885],[.104,.910],[.102,.900],[.060,.874],[.014,.866]],.006,{front:1,cut:.03});
 both(s=>{const A=[[.62,.965,s*.100],[.48,1.035,s*.135],[.33,1.125,s*.150]],B=[[.52,.945,s*.112],[.44,.990,s*.138],[.33,1.125,s*.150]];paint(g,240);for(let i=0;i<2;i++){g.quad(A[i],A[i+1],B[i+1],B[i],0,0,1,1,1,1)}});
 metal(g,'#24262a',190);g.tube([[.375,1.02,-.33],[.42,1.035,-.20],[.45,1.02,-.08],[.45,1.02,.08],[.42,1.035,.20],[.375,1.02,.33]],.016,8);grips(g,[.385,1.022,.29],[.345,1.010,.415],'#121213',{end:'#c81c1c'});both(s=>{metal(g,'#24262a',190);g.rod([.35,1.01,s*.42],[.33,.965,s*.445],.006,4);pod(g,[[.300,.955,.450,.014,.034,2.6],[.330,.955,.452,.020,.044,2.6],[.352,.955,.450,.006,.014]],{one:s,m:8,n:2})})};
const body=g=>{
 // a red tube frame with the biggest engine that fits in it
 both(s=>{gloss(g,'#c01616',220);g.tube(thru([[.46,.90,s*.04],[.30,.80,s*.135],[.02,.66,s*.165],[-.22,.55,s*.165],[-.32,.42,s*.160]],3),.022,8);g.tube(thru([[.46,.82,s*.04],[.40,.56,s*.12],[.34,.28,s*.150],[.20,.20,s*.155],[-.16,.20,s*.160],[-.32,.32,s*.160]],3),.022,8)});
 matt(g,'#1b1c20',100);slab(g,[[-.28,.34],[-.22,.21],[.20,.20],[.32,.30],[.29,.44],[.14,.50],[-.16,.50],[-.28,.44]],-.150,.150,{one:1,bev:.035});for(const [k,dx] of [[1,.13],[-1,-.12]])for(const z of [-.062,.062]){const a=[.03+k*.09,.45,z],b=[.03+k*.09+dx,.665,z];matt(g,'#26272c',120);finned(g,a,b,.070,5,8);metal(g,'#c3c9cf',240);pipe(g,[b,[b[0]+dx*.18,b[1]+.04,z]],[.066,.052],8)}
 both(s=>{const D=(x,y,r,z0,z1,c)=>{c();const P=[[r,z0],[r*.94,z1-.012],[r*.70,z1],[0,z1]];lathe(g,s>0?P:P.map(([a,b])=>[a,-b]).reverse(),20,{x,y})};D(-.13,.335,.115,.12,.186,()=>metal(g,'#2a2c31',210));D(.13,.31,.080,.12,.180,()=>metal(g,'#c3c9cf',245));D(-.13,.335,.060,.18,.196,()=>paint(g,235))});core(g,[.52,.72],[.42,.36],.13,8);
 // the arm, low and thick
 metal(g,'#1d1e22',190);slab(g,[[-.24,.46],[-.22,.31],[-.50,.255],[-.84,.29],[-.87,.345],[-.82,.395],[-.52,.42]],.168,.208,{bev:.014});paint(g,220);slab(g,[[-.34,.385],[-.33,.345],[-.56,.31],[-.74,.325],[-.74,.350],[-.54,.365]],.2085,.2125);metal(g,'#8d9298');g.rod([R[0],R[1],-.225],[R[0],R[1],.225],.024,8);
 // four pipes a side? no: two fat ones, cut at a slant, still burning inside
 both(s=>{for(const [x0,y0,y1,xe,ye] of [[.27,.63,.40,-.62,.545],[-.20,.60,.475,-.56,.655]]){const P=thru([[x0,y0,s*.10],[x0+.09,y0-.10,s*.185],[x0+.02,y1,s*.220],[mix(x0,xe,.45),mix(y1,ye,.25),s*.232],[xe,ye,s*.236]],4),v=g.v;metal(g,'#fff',235);pipe(g,P,t=>t<.4?.030:mix(.030,.047,cl((t-.4)/.3)),11,{cap:0});tintBy(g,v,x=>ramp([[-.62,'#26272b'],[-.30,'#33343a'],[-.02,'#8a5a30'],[.18,'#6a6fa0'],[.34,'#a9aeb4']],x));const e=P[P.length-1],d=nor(sub(e,P[P.length-2])),q=k=>[e[0]+d[0]*k,e[1]+d[1]*k,e[2]+d[2]*k];metal(g,'#c3c9cf',250);pipe(g,[q(-.004),q(.026)],.050,11,{cap:0});matt(g,'#070707',0);pipe(g,[q(-.13),q(.010)],.043,9,{cap:0});glow(g,'#ff5210',80);pipe(g,[q(-.13),q(-.08)],.040,9)}});
 // the body: tank and seat in one long pull, wide at the front, wasp-waisted at the rider
 const K=knife([[-.32,.640,.715,.085,.5,.05,.06],[-.20,.615,.735,.120,.5,.07,.08],[-.08,.600,.835,.150,.55,.08,.075],[.08,.600,.950,.196,.58,.09,.085],[.24,.635,.995,.206,.60,.10,.090],[.38,.71,.985,.166,.58,.09,.070],[.49,.80,.945,.086,.55,.05,.035],[.53,.85,.90,.010,.5,.006,.005]],4);shell(g,K,(i,j)=>j===0?matt(g,BK):paint(g,242),{crease:.9});
 gloss(g,BK,235);on(g,K,[[.47,.86],[.30,.905],[.06,.865],[-.14,.72],[-.05,.715],[.10,.795],[.30,.825],[.45,.815]],.009,{cut:.022});gloss(g,'#f2ece0',220);on(g,K,[[.46,.868],[.30,.916],[.05,.876],[-.15,.728],[-.135,.722],[.06,.866],[.30,.905],[.46,.859]],.011,{cut:.022});
 // the ducts that feed it, and the blower through the tank
 pod(g,[[-.06,.66,.175,.016,.010,3],[.02,.68,.205,.045,.030,3.4],[.18,.705,.232,.072,.050,3.6],[.34,.735,.236,.084,.054,3.6],[.42,.750,.232,.088,.056,3.6]],{m:18,f:()=>paint(g,240)});pod(g,[[.405,.748,.232,.090,.058,3.6],[.430,.752,.231,.090,.058,3.6]],{m:18,n:1,f:()=>metal(g,'#c3c9cf',250)});pod(g,[[.424,.751,.231,.080,.049,3.6],[.425,.751,.231,.001,.001,3.6]],{m:18,n:1,f:()=>matt(g,'#070707',0)});metal(g,'#4a4d52',190);both(s=>{for(const d of [-.030,0,.030])g.rod([.427,.751+d,s*.185],[.427,.751+d,s*.277],.004,3)});
 pod(g,[[.02,.955,0,.012,.040,3],[.07,.985,0,.045,.070,3.4],[.17,1.015,0,.058,.082,3.6],[.27,1.022,0,.062,.084,3.6]],{one:1,m:18,f:()=>metal(g,'#c3c9cf',245)});pod(g,[[.266,1.022,0,.054,.075,3.6],[.267,1.022,0,.001,.001,3.6]],{one:1,m:18,n:1,f:()=>matt(g,'#070707',0)});metal(g,'#7d8288',220);for(let i=0;i<6;i++){const x=.075+i*.032;both(s=>g.tube([[x,.985,s*.078],[x,1.045+i*.006,s*.062],[x,1.050+i*.0065,0]],.0045,4))}for(const z of [-.044,0,.044]){paint(g,230);pipe(g,[[.270,1.022,z],[.276,1.022,z]],.0185,10)}
 // a bucket of a seat, a chopped tail
 matt(g,'#131315',35);skin(g,egg([[-.60,.79,.875,.055],[-.55,.735,.880,.115,.5,3],[-.45,.690,.780,.148,.5,3],[-.30,.670,.738,.146,.5,3],[-.18,.690,.752,.085,.5,3],[-.15,.71,.745,.03]],3,6));metal(g,'#9a1414',160);for(let i=0;i<4;i++){const x=-.49+i*.06;both(s=>g.rod([x,.700+(i<1?.075:.045),s*.02],[x+.02,.700+(i<1?.075:.042),s*.105],.0035,3))}
 const L=knife([[-.42,.64,.70,.10,.5,.06,.07],[-.54,.665,.83,.135,.6,.07,.085],[-.68,.715,.895,.135,.62,.06,.080],[-.82,.785,.905,.110,.60,.045,.060],[-.92,.850,.900,.060,.55,.025,.030],[-.95,.872,.885,.008,.5,.004,.004]].reverse(),3);shell(g,L,(i,j)=>j<2?gloss(g,BK,200):paint(g,242),{crease:.9});gloss(g,BK,235);on(g,L,[[-.90,.875],[-.60,.800],[-.50,.735],[-.62,.765],[-.90,.858]],.004);
 brake(g);both(s=>{on(g,L,[[-.935,.888],[-.80,.862],[-.80,.874],[-.93,.896]],.006,{one:s});stalk(g,-.80,.755,.150,s)});matt(g,'#17171a',90);g.tube([[-.80,.345,-.21],[-1.06,.46,-.21],[-1.16,.47,-.12]],.011,5);g.tube([[-1.16,.47,-.12],[-1.17,.47,0]],.011,5);plate(g,'p2',-1.185,.47);guard(g,R[0],R[1],.362,.120,1.35,2.45,{n:6,d:.02,f:()=>matt(g,'#17171a',110)});
 pegs(g,.22,.335,.15,.29);
 neon(g,200);both(s=>{pipe(g,thru([[-.30,.250,s*.168],[-.14,.178,s*.166],[.20,.176,s*.160],[.35,.255,s*.155]],3),.0095,6);pipe(g,[[-.36,.262,s*.186],[-.70,.262,s*.186]],.006,5)})};
reg(1,{stand:[-.10,.24],f:F,r:R,head:H,wf:wheel(.235,1),wr:wheel(.44,0),fork,body,glow:{at:[-.62,.38,.12,.20]},rd:{lean:-.46,hx:-.36,hy:.80,grip:[.355,1.015,.345],peg:[.20,.385,.22]}})}

// ================= 2 · GHOST RIDER: an electric café racer you can see through =================
{const F=[.72,.320],R=[-.70,.320],H=[.42,.94],WH='#eef2f5',BK='#0c0f12',at=along(F,H);
const wf=g=>{const hw=.19;tyre(g,hw,.78,{n:34});rim(g,hw,.78,()=>paint(g),{in:()=>gloss(g,BK,200),n:34});neon(g,150);ring(g,.700,.735,hw*.70,34,hw*.62);spokes(g,3,[[.08,-.10],[.40,-.050],[.70,-.030],[.70,.030],[.40,.050],[.08,.10]],hw*.30,()=>paint(g),()=>gloss(g,BK,220),{a:PI/2});metal(g,'#9fb4be');hub(g,hw*.7,.14);rotor(g,hw*.66,.40,.56,24)};
const wr=g=>{const hw=.27;tyre(g,hw,.78,{n:34});rim(g,hw,.78,()=>paint(g),{n:34});const P=[[.70,-hw*.46],[.52,-hw*.66],[.20,-hw*.78],[0,-hw*.80]];gloss(g,WH,225);lathe(g,[...P].reverse(),34);lathe(g,P.map(([r,z])=>[r,-z]),34);neon(g,150);ring(g,.560,.600,hw*.655,34,hw*.62);gloss(g,BK,220);ring(g,.0,.22,hw*.805,20);for(let i=0;i<3;i++){const a=i/3*P2;both(s=>{const p=(r,t)=>[cos(a+t)*r,sin(a+t)*r,s*hw*(.80-.23*r)];const Q=[p(.27,-.16),p(.50,-.10),p(.50,.10),p(.27,.16)];gloss(g,BK,220);s>0?g.quad(...Q,0,0,1,1,1,1):g.quad(Q[1],Q[0],Q[3],Q[2],0,0,1,1,1,1)})}};
const fork=g=>{legs(g,at,F,.092,{f:()=>gloss(g,BK,220),in:'#aebfc8',cal:'#1c2a32',yoke:[.76,.98]});
 // white blades down the legs, and a ring of light with nothing in it
 both(s=>{paint(g,235);const q=(t,d)=>{const p=at(t,s*.128,d);return p},A=[q(1.02,.055),q(.70,.062),q(.16,.030)],B=[q(1.02,-.040),q(.70,-.030),q(.16,-.022)];for(let i=0;i<2;i++)s>0?g.quad(B[i+1],A[i+1],A[i],B[i],0,0,1,1,1,1):g.quad(A[i+1],B[i+1],B[i],A[i],0,0,1,1,1,1);gloss(g,'#c3cdd2',200);const C=A.map(p=>[p[0],p[1],s*.108]);for(let i=0;i<2;i++)s>0?g.quad(A[i+1],C[i+1],C[i],A[i],0,0,1,1,1,1):g.quad(C[i+1],A[i+1],A[i],C[i],0,0,1,1,1,1)});
 {const c=[.625,.905],P=[];gloss(g,BK,240);pipe(g,[[.52,.905,0],[.565,.905,0],[c[0]-.004,c[1],0]],[.040,.082,.092],24);for(let i=0;i<=30;i++){const a=i/30*P2;P.push([c[0],c[1]+sin(a)*.082,cos(a)*.082])}g.mt('white',7,110,2).col('#fff');pipe(g,P,.011,7,{cap:0});lamp(g,'#eafcff');g.ball(c[0]-.002,c[1],0,.016,.034,.034,14,7)}
 guard(g,F[0],F[1],.340,.066,.80,2.15,{n:7,pt:1,f:()=>paint(g)});
 metal(g,'#20262b',190);g.tube([[.385,.975,-.31],[.41,.985,-.16],[.425,.985,0],[.41,.985,.16],[.385,.975,.31]],.014,7);grips(g,[.392,.977,.24],[.372,.972,.375],'#23282c',{end:'#9fb4be'});both(s=>{metal(g,'#9fb4be',220);g.rod([.368,.972,s*.375],[.34,1.000,s*.425],.005,4);gloss(g,'#20262b',200);pipe(g,[[.336,1.005,s*.448],[.344,1.006,s*.448],[.356,1.007,s*.448]],[.040,.040,.022],16)})};
const body=g=>{
 // the battery: one black block, floating, with light running along it
 const B=[[.36,.735],[.30,.77],[.06,.725],[-.12,.655],[-.24,.52],[-.27,.36],[-.17,.245],[.18,.235],[.31,.36]];gloss(g,BK,225);slab(g,B,-.118,.118,{one:1,bev:.028});matt(g,'#1c2227',70);for(let i=0;i<6;i++){const x=.235-i*.066;slab(g,[[x,.585],[x-.030,.585],[x-.060,.315],[x-.030,.315]],.1185,.126)}
 neon(g,170);both(s=>{g.tube([[.325,.700,s*.121],[.07,.660,s*.121],[-.10,.598,s*.121],[-.195,.495,s*.121]],.0065,5);g.tube([[-.205,.350,s*.121],[-.145,.285,s*.121],[.155,.275,s*.121],[.245,.365,s*.121]],.0065,5)});
 both(s=>{const D=(r,z0,z1,c)=>{c();const P=[[r,z0],[r*.96,z1-.008],[r*.80,z1],[0,z1]];lathe(g,s>0?P:P.map(([a,b])=>[a,-b]).reverse(),26,{x:-.20,y:.395})};D(.125,.09,.150,()=>metal(g,'#aebfc8',230));D(.090,.15,.160,()=>gloss(g,BK,230));D(.030,.16,.168,()=>metal(g,'#aebfc8',240))});neon(g,170);both(s=>{const P=[];for(let i=0;i<=24;i++){const a=i/24*P2;P.push([-.20+cos(a)*.106,.395+sin(a)*.106,s*.152])}pipe(g,P,.005,5,{cap:0})});
 metal(g,'#aebfc8',225);both(s=>{g.rod([.40,.86,s*.035],[.27,.74,s*.075],.015,7);g.rod([.02,.80,s*.06],[-.03,.68,s*.085],.012,6);g.rod([-.40,.80,s*.06],[-.20,.58,s*.09],.012,6)});g.rod([.435,.86,0],[.405,.985,0],.036,9);
 // the arm
 paint(g,230);slab(g,[[-.16,.465],[-.15,.345],[-.40,.285],[-.72,.285],[-.76,.322],[-.72,.358],[-.42,.385]],.128,.152,{bev:.010});metal(g,'#8d9298');g.rod([R[0],R[1],-.165],[R[0],R[1],.165],.018,8);
 // the shell: one white line from the lamp to the tail, with the seat let into it
 const K=knife([[-.99,.955,.985,.012,.5,.006,.006],[-.90,.910,.978,.060,.55,.030,.034],[-.72,.840,.935,.098,.58,.050,.060],[-.52,.795,.885,.118,.60,.065,.080],[-.32,.770,.858,.124,.60,.070,.086],[-.16,.752,.880,.132,.60,.072,.080],[.00,.738,.945,.156,.60,.082,.080],[.16,.745,.990,.170,.62,.090,.084],[.30,.785,.995,.146,.60,.085,.072],[.42,.840,.975,.100,.58,.060,.048],[.50,.880,.945,.050,.55,.03,.024],[.53,.905,.920,.006,.5,.003,.003]],4);shell(g,K,(i,j)=>j===0?gloss(g,BK,160):paint(g,240),{crease:.9});
 gloss(g,BK,235);on(g,K,[[.49,.912],[.34,.875],[.14,.838],[-.02,.812],[-.20,.800],[-.50,.822],[-.80,.888],[-.96,.958],[-.80,.872],[-.50,.806],[-.20,.782],[-.02,.790],[.14,.812],[.36,.855]],.004);neon(g,150);both(s=>{const P=[];for(let i=0;i<=22;i++){const x=mix(-.86,.40,i/22),y=ramp2(x);const [p,n]=side(K,x,y);P.push([p[0]+n[0]*.004,p[1]+n[1]*.004,(p[2]+n[2]*.004)*s])}pipe(g,P,.0036,4)});
 matt(g,'#20262b',60);skin(g,egg([[-.66,.895,.945,.03],[-.58,.865,.945,.092,.5,3],[-.40,.830,.905,.112,.5,3],[-.24,.825,.890,.106,.5,3],[-.12,.840,.898,.05,.5,3],[-.10,.86,.89,.01]],3,6));
 brake(g);{const P=[];both(s=>g.quad([-.985,.962,s*.012],[-.905,.932,s*.055],[-.905,.945,s*.055],[-.985,.974,s*.012],0,0,1,1,1,1))}both(s=>stalk(g,-.78,.855,.120,s));metal(g,'#20262b',160);both(s=>g.tube([[-.72,.322,s*.150],[-1.00,.46,s*.10],[-1.04,.47,0]],.009,5));plate(g,'p3',-1.055,.475);
 pegs(g,-.17,.395,.150,.25,'#9fb4be');
 neon(g,200);both(s=>pipe(g,thru([[-.27,.300,s*.095],[-.17,.226,s*.100],[.18,.216,s*.100],[.29,.300,s*.100]],3),.0085,6))};
function ramp2(x){const S=[[-.96,.958],[-.80,.880],[-.50,.814],[-.20,.791],[-.02,.801],[.14,.825],[.36,.865],[.49,.912]];for(let i=1;i<S.length;i++)if(x<=S[i][0])return mix(S[i-1][1],S[i][1],(x-S[i-1][0])/(S[i][0]-S[i-1][0]));return .9}
reg(2,{stand:[-.18,.27],f:F,r:R,head:H,wf,wr,fork,body,turn:.65,glow:{at:[-.30,.30,.10,.22]},rd:{lean:-.50,hx:-.30,hy:.965,grip:[.385,.945,.310],peg:[-.18,.435,.215]}})}

// ================= 3 · GOLD RUSH: a slammed bagger on a wheel as big as they come =================
{const F=[1.00,.390],R=[-.72,.325],H=[.47,.985],BK='#100f0e',at=along(F,H),gold=(g,e=240)=>g.mt('white',9,e,1).col('#fff'),rich=(g,e=240)=>metal(g,'#f2ae34',e),chrome=g=>metal(g,'#e6e9ec',252);
const BL=[[.11,-.055],[.34,-.090],[.76,-.045],[.77,.005],[.40,-.020],[.12,.055]];
const wf=g=>{const hw=.165;tyre(g,hw,.83,{n:40});rim(g,hw,.83,()=>gold(g),{in:()=>gloss(g,BK,220),n:40});spokes(g,12,BL,hw*.44,()=>gold(g),()=>gloss(g,BK,230),{bev:.018});neon(g,120);ring(g,.765,.785,hw*.70,40,hw*.62);chrome(g);hub(g,hw*.8,.12);rotor(g,hw*.68,.34,.46,26)};
const wr=g=>{const hw=.36;tyre(g,hw,.74,{n:32});rim(g,hw,.74,()=>gold(g),{in:()=>gloss(g,BK,220),n:32});spokes(g,9,BL.map(([x,y])=>[x*.89,y*1.15]),hw*.40,()=>gold(g),()=>gloss(g,BK,230),{bev:.03});chrome(g);hub(g,hw*.62,.15);rotor(g,hw*.55,.28,.44)};
const fork=g=>{legs(g,at,F,.105,{f:()=>gloss(g,BK,230),in:'#e6e9ec',cal:'#c98f1e',yoke:[.62,.96]});both(s=>{chrome(g);pipe(g,[at(.44,s*.105),at(.47,s*.105)],.034,12)});
 guard(g,F[0],F[1],.412,.090,.42,2.75,{n:16,pt:1,f:(i,j)=>gold(g)});gloss(g,BK,235);guard(g,F[0],F[1],.4155,.030,.47,2.66,{n:16,d:.003});
 // the fairing goes round with the bars: a wide low brow over one long lamp
 const M=knife([[.40,.90,1.205,.190,.45,.12,.10],[.50,.835,1.225,.262,.42,.13,.14],[.62,.805,1.195,.285,.42,.13,.15],[.74,.810,1.115,.265,.42,.12,.13],[.85,.835,1.020,.205,.45,.10,.09],[.925,.875,.945,.110,.5,.05,.04],[.945,.900,.918,.012,.5,.006,.005]],4);shell(g,M,(i,j)=>j<2?gloss(g,BK,225):gold(g),{crease:.92});
 matt(g,'#0c0c0c',30);slab(g,[[.402,.93],[.408,.93],[.408,1.19],[.402,1.19]],0,.135);gloss(g,BK,235);on(g,M,[[-.205,.935],[-.120,.965],[.120,.965],[.205,.935],[.150,.880],[-.150,.880]],.005,{front:1,one:1,cut:.045});
 for(const z of [-.078,0,.078]){const [p]=front(M,z,.920);chrome(g);pipe(g,[[p[0]-.006,p[1],z],[p[0]+.013,p[1],z]],[.030,.032],14,{cap:0});lamp(g,'#fff4d6');g.ball(p[0]+.002,p[1],z,.014,.028,.028,12,6)}neon(g,170);on(g,M,[[-.200,.962],[-.118,.988],[.118,.988],[.200,.962],[.116,.978],[-.116,.978]],.006,{front:1,one:1,cut:.045});
 gloss(g,BK,230);on(g,M,[[.86,.935],[.70,1.00],[.48,1.04],[.44,.985],[.60,.935],[.80,.885]],.011,{cut:.022});trace(g,M,[[.845,.957],[.70,1.018],[.48,1.060]],.0035,.009);
 screen(g,[[.53,.435,1.19,1.345,.150],[.59,.50,1.19,1.340,.156],[.66,.60,1.175,1.275,.138],[.72,.70,1.150,1.190,.085],[.745,.745,1.140,1.150,.030]],()=>glass(g,'#1a1408'));
 gloss(g,BK,220);both(s=>g.tube(thru([[.46,1.02,s*.06],[.40,1.10,s*.16],[.28,1.125,s*.28],[.20,1.115,s*.32]],3),.015,7));grips(g,[.235,1.118,.305],[.140,1.100,.400],'#121212',{end:'#e6e9ec'});both(s=>{blink(g,s);const [p]=side(M,.66,.86);g.ball(p[0],p[1],s*(p[2]+.004),.034,.011,.010,8,5)})};
const body=g=>{
 gloss(g,BK,225);both(s=>g.tube(thru([[.47,.93,s*.03],[.43,.62,s*.09],[.40,.30,s*.125],[.28,.185,s*.140],[-.20,.180,s*.150],[-.40,.23,s*.155]],3),.022,8));
 // the engine, all polish
 chrome(g);slab(g,[[-.20,.26],[-.12,.195],[.20,.195],[.29,.27],[.25,.41],[.10,.465],[-.10,.465],[-.21,.39]],-.138,.138,{one:1,bev:.032});for(const k of [1,-1]){const a=[.04+k*.055,.42,0],b=[.04+k*.175,.665,0];metal(g,'#c3c8cd',235);finned(g,a,b,.100,6,12);gold(g);pipe(g,[b,[b[0]+k*.014,b[1]+.032,0],[b[0]+k*.024,b[1]+.056,0]],[.104,.106,.070],14)}
 both(s=>{const D=(x,y,r,z0,z1,c)=>{c();const P=[[r,z0],[r*.95,z1-.014],[r*.72,z1],[0,z1+.003]];lathe(g,s>0?P:P.map(([a,b])=>[a,-b]).reverse(),24,{x,y})};D(-.07,.325,.110,.12,.172,()=>gold(g));D(-.07,.325,.050,.17,.180,()=>gloss(g,BK,230));D(.145,.305,.072,.12,.165,()=>chrome(g));for(const k of [1,-1]){chrome(g);g.rod([.04+k*.05,.40,s*.125],[.04+k*.165,.65,s*.095],.009,6)}});
 {chrome(g);pod(g,[[-.05,.56,.120,.03,.03,2],[.00,.56,.150,.070,.045,2.2],[.09,.56,.155,.075,.050,2.2],[.14,.56,.140,.04,.03,2]],{one:1});gold(g);const P=[[.050,.195],[.046,.206],[0,.208]];lathe(g,P,18,{x:.045,y:.56})}
 // long pipes, low, coming out from under the bags
 both(s=>{chrome(g);const P=thru([[.27,.61,s*.085],[.355,.50,s*.150],[.30,.295,s*.190],[.10,.232,s*.200],[-.40,.215,s*.205],[-1.20,.205,s*.215]],4);pipe(g,P,t=>t<.5?.027:mix(.027,.044,cl((t-.5)/.12)),12,{cap:0});gold(g);pipe(g,[[-1.17,.2055,s*.2147],[-1.27,.203,s*.216]],[.047,.050],14,{cap:0});matt(g,'#060606',0);pipe(g,[[-1.10,.206,s*.2140],[-1.262,.203,s*.2159]],.043,12)});
 // chin and floorboards
 {const C=knife([[.24,.165,.205,.150,.5,.12,.12],[.33,.160,.300,.158,.5,.11,.12],[.42,.185,.420,.135,.5,.08,.09],[.475,.27,.460,.080,.5,.04,.05],[.495,.34,.42,.010,.5,.005,.005]],3);shell(g,C,(i,j)=>j<2?gloss(g,BK):gold(g),{crease:.92})}both(s=>{matt(g,'#1a1a1b',60);slab(g,[[.18,.285],[.44,.300],[.455,.320],[.44,.316],[.18,.300]],s>0?.170:.170,.285,{one:s});gold(g);g.rod([.18,.290,s*.288],[.445,.306,s*.288],.007,5)});
 // tank, drawn out long, running into the side covers and the bags
 const K=knife([[-.30,.665,.720,.060,.5,.04,.04],[-.18,.660,.790,.110,.52,.06,.06],[-.02,.665,.900,.158,.54,.08,.075],[.14,.690,.985,.180,.56,.09,.085],[.28,.745,1.010,.170,.56,.09,.080],[.40,.825,.985,.120,.55,.06,.055],[.47,.88,.945,.040,.5,.02,.02]],4);shell(g,K,(i,j)=>gold(g),{crease:.93});
 gloss(g,BK,240);on(g,K,[[.45,.905],[.34,.945],[.14,.905],[-.08,.790],[-.24,.700],[-.10,.715],[.10,.770],[.30,.845],[.42,.880]],.009,{cut:.022});rich(g);trace(g,K,[[.455,.915],[.34,.956],[.14,.916],[-.08,.801],[-.25,.706]],.0032,.007);trace(g,K,[[.43,.872],[.30,.834],[.10,.759],[-.10,.704]],.0032,.007);{const [p]=side(K,.20,.862);both(s=>{rich(g);const P=[[.034,.006],[.030,.010],[0,.010]];lathe(g,s>0?P.map(([r,z])=>[r,z+p[2]+.007]):P.map(([r,z])=>[r,-(z+p[2]+.007)]).reverse(),20,{x:.20,y:.862})})}chrome(g);g.ball(.20,1.012,0,.036,.012,.036,14,5);
 const J=knife([[-.36,.43,.66,.130,.5,.10,.10],[-.24,.41,.70,.150,.55,.11,.11],[-.12,.45,.69,.140,.55,.10,.10],[-.04,.55,.67,.110,.5,.08,.08]],3);shell(g,J,(i,j)=>gold(g),{crease:.92});gloss(g,BK,235);on(g,J,[[-.10,.655],[-.30,.655],[-.33,.50],[-.24,.47],[-.13,.53]],.008,{cut:.022});rich(g);trace(g,J,[[-.115,.625],[-.30,.625]],.003,.009);trace(g,J,[[-.125,.600],[-.305,.600]],.003,.009);
 // the bags
 const bag=[[-.27,.46,.205,.030,.030,4],[-.36,.445,.232,.125,.060,4],[-.56,.432,.250,.172,.083,4],[-.86,.420,.254,.178,.088,4],[-1.08,.408,.246,.160,.078,4],[-1.21,.395,.232,.120,.055,4],[-1.245,.390,.226,.020,.012,3]];pod(g,bag,{m:22,n:4,f:()=>gold(g)});
 both(s=>{gloss(g,BK,235);const Z=thru(bag,4),z=x=>{for(let i=1;i<Z.length;i++)if(x>=Z[i][0]){const a=Z[i-1],b=Z[i],t=(x-a[0])/(b[0]-a[0]);return mix(a[2],b[2],t)+mix(a[4],b[4],t)}return .2},pan=(P,d)=>{const V0=P.map(([x,y])=>[x,y,s*(z(x)+d)]);for(let i=0;i<V0.length/2-1;i++){const a=V0[i],b=V0[i+1],c=V0[V0.length-2-i],e=V0[V0.length-1-i];s>0?g.quad(e,c,b,a,0,0,1,1,1,1):g.quad(c,e,a,b,0,0,1,1,1,1)}};
  {const lo=[],hi=[];for(let i=0;i<=16;i++){const x=mix(-.42,-1.16,i/16),e=pow(abs(i/8-1),8);lo.push([x,.307+pow(i/8-1.1,2)*.022+e*.03]);hi.unshift([x,mix(.452,.408,i/16)-e*.03])}pan([...lo,...hi],.007)};rich(g);for(const [y0,y1] of [[.452,.412],[.322,.318]])g.tube([-.42,-.62,-.86,-1.06,-1.16].map((x,i)=>[x,mix(y0,y1,i/4),s*(z(x)+.004)]),.003,4);matt(g,'#0a0a0a',30);g.tube([-.34,-.56,-.86,-1.08,-1.20].map((x,i)=>[x,mix(.530,.500,i/4),s*(z(x)+.0005)]),.003,4);chrome(g);g.box(-.80,.505,s>0?.337:-.350,-.72,.525,s>0?.350:-.337,'nsewtb')});
 guard(g,R[0],R[1],.372,.150,.75,3.45,{n:16,d:.05,f:()=>gold(g)});gloss(g,BK,235);guard(g,R[0],R[1],.3755,.060,1.0,3.40,{n:14,d:.003});
 brake(g);{const c=a=>[R[0]+cos(a)*.392,R[1]+sin(a)*.392],A=c(2.86),B=c(3.02);g.quad([A[0],A[1],.105],[A[0],A[1],-.105],[B[0],B[1],-.105],[B[0],B[1],.105],0,0,1,1,1,1);both(s=>pod(g,[[-1.235,.455,.225,.004,.02],[-1.252,.450,.224,.012,.036,3],[-1.256,.430,.223,.010,.034,3]],{one:s,m:8,n:1}))}both(s=>{blink(g,s);g.ball(-1.246,.355,s*.226,.012,.012,.034,8,5)});plate(g,'p4',-1.125,.335);
 // the seat, stitched in diamonds
 const Q=egg([[-.86,.735,.790,.04],[-.78,.700,.822,.120,.5,3],[-.60,.680,.800,.148,.5,3],[-.50,.675,.775,.150,.5,3],[-.44,.670,.742,.150,.5,3],[-.28,.655,.722,.140,.5,3],[-.16,.68,.745,.10,.5,3],[-.12,.71,.74,.03]],3,6);matt(g,'#2a1710',80);skin(g,Q);rich(g,200);for(let i=0;i<7;i++){const x=-.75+i*.085;for(const d of [.085,-.085]){const P=[];for(let k=0;k<=6;k++){const t=k/6*2-1,X=x+d*t*.5,s=secAt(Q,X),y=(()=>{const z=abs(t)*.105;for(let j=s.length-1;j>0;j--)if(s[j-1][2]>=z&&s[j-1][1]>s[0][1]+.02){const u=cl((z-s[j][2])/((s[j-1][2]-s[j][2])||1));return mix(s[j][1],s[j-1][1],u)}return s[s.length-1][1]})();P.push([X,y+.002,t*.105])}g.tube(P,.0022,3)}}
 neon(g,200);both(s=>{pipe(g,thru([[.44,.190,s*.115],[.34,.155,s*.150],[.10,.160,s*.160],[-.24,.170,s*.165]],3),.0085,6);pipe(g,[[-.36,.262,s*.300],[-.62,.248,s*.318],[-.90,.244,s*.322],[-1.14,.270,s*.290]],.0075,6)})};
reg(3,{stand:[-.02,.22],f:F,r:R,head:H,wf,wr,fork,body,turn:.55,glow:{at:[-1.05,.40,.20,.18]},rd:{lean:-.04,hx:-.33,hy:.790,grip:[.205,1.085,.345],peg:[.30,.365,.235]}})}

// ================= 4 · SUNSET RIDER: an eighties endurance racer, painted at six in the evening =================
{const F=[.72,.312],R=[-.70,.320],H=[.42,.92],at=along(F,H),SKY=[[0,'#ffd24a'],[.20,'#ff9a30'],[.42,'#ff4a62'],[.66,'#b52a92'],[1,'#3a1f86']],INK='#150b26',sky=(g,v,y0,y1,k=0)=>tintBy(g,v,(x,y)=>ramp(SKY,cl((y-y0-x*k)/(y1-y0))));
const W3=[[.10,-.17],[.26,-.12],[.62,-.20],[.66,-.10],[.66,.10],[.62,.20],[.26,.12],[.10,.17]];
const wheel=(hw,fr)=>g=>{tyre(g,hw,.72,{n:32});rim(g,hw,.72,()=>metal(g,'#f2ae34',235),{in:()=>gloss(g,'#f4f1ee',210),n:32});neon(g,140);ring(g,.655,.690,hw*.72,32,hw*.68);spokes(g,3,W3,hw*.42,()=>gloss(g,'#f4f1ee',220),()=>gloss(g,'#ff4a62',210),{bev:.05});metal(g,'#9aa0a6');hub(g,hw*.66,.13);rotor(g,hw*(fr?.68:.52),fr?.34:.22,fr?.56:.38,22)};
const fork=g=>{legs(g,at,F,.100,{f:()=>metal(g,'#8d6ad0',220),cal:'#ff8a2a'});const v=g.v;guard(g,F[0],F[1],.334,.074,.05,2.60,{n:12,pt:1,f:()=>gloss(g,'#fff',225)});tintBy(g,v,x=>ramp(SKY,cl((x-.40)/.65)));matt(g,'#17191c',90);both(s=>g.rod([.40,.93,s*.09],[.35,.955,s*.20],.013,6));grips(g,[.355,.955,.180],[.310,.940,.315],'#15121c',{end:'#ff4a62'})};
const body=g=>{
 matt(g,'#1b1a22',90);slab(g,[[-.24,.38],[-.18,.27],[.16,.24],[.24,.40],[.20,.62],[-.10,.66],[-.24,.56]],-.135,.135,{one:1,bev:.03});metal(g,'#b9bec4',225);slab(g,[[.44,.94],[.30,.93],[-.02,.74],[-.26,.58],[-.28,.38],[-.17,.36],[-.13,.54],[.14,.64],[.44,.82]],.098,.136,{bev:.012});slab(g,[[-.16,.48],[-.14,.37],[-.72,.285],[-.77,.320],[-.71,.360],[-.50,.375]],.112,.146,{bev:.012});slab(g,[[-.34,.415],[-.42,.385],[-.60,.375],[-.46,.470],[-.38,.475]],.118,.140,{bev:.008});chain(g,[-.12,.37],.035,R,.105,-.108);g.rod([R[0],R[1],-.16],[R[0],R[1],.16],.018,8);
 // the fairing: all in one piece, square-shouldered, the evening sky from the shoulders down to the belly
 const S=knife([[-.36,.27,.47,.120,.55,.07,.09],[-.24,.200,.60,.165,.55,.08,.11],[-.06,.165,.74,.205,.60,.09,.13],[.14,.155,.86,.228,.66,.09,.15],[.32,.185,.95,.238,.70,.10,.155],[.46,.33,1.000,.238,.66,.11,.15],[.58,.52,1.005,.230,.58,.12,.14],[.70,.615,.980,.212,.52,.12,.125],[.81,.660,.935,.180,.50,.11,.10],[.88,.705,.885,.130,.50,.08,.07],[.915,.750,.840,.050,.5,.03,.03],[.922,.785,.805,.006,.5,.003,.003]],4);
 let v=g.v;shell(g,S,(i,j)=>{if(j===0)return gloss(g,INK,200);gloss(g,'#fff',225)},{crease:.92});sky(g,v,.30,.97,.05);v=0;
 gloss(g,INK,225);on(g,S,[[.44,.355],[.30,.300],[.06,.290],[-.16,.310],[-.35,.375],[-.35,.300],[-.23,.215],[-.05,.180],[.14,.170],[.32,.200]],.003);
 // the sun going down over a grid of light
 {const cx=.060,cy=.402,r=.205,row=(y0,y1)=>{const q=y=>Math.sqrt(max(0,r*r-(y-cy)*(y-cy))),m=(y0+y1)/2;return[[cx-q(y0),y0],[cx+q(y0),y0],[cx+q(m),m],[cx+q(y1),y1],[cx-q(y1),y1],[cx-q(m),m]]};v=g.v;g.mt('white',7,34,0).col('#fff');for(const [a,b] of [[.330,.346],[.356,.378],[.389,.418],[.430,.468],[.480,.530],[.530,.590]])on(g,S,row(a,b),.005,{cut:.05});on(g,S,[...oval(cx,cy,r,r,28).filter(p=>p[1]>=.589)],.005,{cut:.05});tintBy(g,v,(x,y)=>ramp([[.33,'#ff3f7a'],[.44,'#ff8a2a'],[.60,'#fff0a0']],y));
  neon(g,120);for(const y of [.303,.277,.243])trace(g,S,[[.36,y+.018],[.20,y],[.0,y],[-.20,y+.022]],.0028,.005);for(let i=0;i<8;i++){const x=.33-i*.075;trace(g,S,[[x,.306],[x+(x-.05)*.45,.205]],.0024,.005,2)}}
 // slots, a white band, the doors its lights hide behind
 matt(g,'#08060e',10);for(let i=0;i<4;i++)on(g,S,[[.420-i*.040,.720],[.402-i*.040,.720],[.370-i*.040,.590],[.388-i*.040,.590]],.004,{cut:.06});
 gloss(g,'#f7f3ee',225);on(g,S,[[.86,.850],[.62,.892],[.36,.858],[.05,.720],[-.20,.560],[-.22,.545],[.05,.698],[.36,.836],[.62,.868],[.86,.828]],.004);
 gloss(g,INK,245);on(g,S,oval(0,.795,.150,.060,26),.005,{front:1,one:1,cut:.035});for(const z of [-.072,.072]){const [p]=front(S,z,.795);metal(g,'#e6e9ec',250);pipe(g,[[p[0]-.02,p[1],z],[p[0]+.014,p[1],z]],[.050,.053],20,{cap:0});lamp(g,'#fff3cf');g.ball(p[0]-.004,p[1],z,.022,.049,.049,16,8);glow(g,'#ffd873',30);g.ball(p[0]+.010,p[1],z,.010,.018,.018,10,5)}
 screen(g,[[.42,.320,.975,1.205,.150],[.50,.415,.985,1.222,.160],[.60,.54,.980,1.165,.146],[.69,.665,.965,1.060,.108],[.745,.745,.955,.970,.045]],()=>g.mt('white',3,250,0).col('#4a1240'));
 both(s=>{gloss(g,INK,200);g.rod([.56,.97,s*.17],[.52,1.03,s*.27],.008,5);pod(g,[[.465,1.04,.315,.028,.050,4],[.49,1.04,.315,.036,.058,4],[.545,1.035,.310,.012,.022,3]],{one:s,m:12,n:2});blink(g,s);const [p,n]=side(S,.60,.76);g.ball(p[0],p[1],s*(p[2]+.004),.036,.016,.012,8,5)});
 // the tank, the seat, a tail like a filing cabinet
 v=g.v;const K=knife([[-.20,.70,.820,.060,.5,.04,.045],[-.12,.68,.915,.138,.60,.08,.10],[.04,.68,1.000,.176,.64,.10,.125],[.20,.70,1.022,.178,.64,.10,.125],[.33,.78,.995,.140,.62,.09,.09],[.41,.86,.945,.040,.5,.02,.02]],4);shell(g,K,()=>gloss(g,'#fff',225),{crease:.92});sky(g,v,.52,1.02,.05);gloss(g,'#f7f3ee',225);on(g,K,[[.38,.905],[.20,.915],[-.02,.860],[-.17,.775],[-.17,.752],[-.02,.835],[.20,.890],[.38,.882]],.004);metal(g,'#c3c9cf');g.ball(.13,1.024,0,.034,.012,.034,14,5);
 v=g.v;const L=knife([[-.20,.660,.790,.100,.55,.07,.07],[-.36,.690,.815,.128,.55,.09,.095],[-.52,.735,.860,.134,.55,.09,.100],[-.68,.785,.965,.134,.55,.09,.100],[-.84,.830,.985,.128,.55,.085,.095],[-.97,.865,.975,.116,.55,.08,.085],[-.985,.870,.970,.112,.55,.078,.082]].reverse(),3);shell(g,L,()=>gloss(g,'#fff',225),{crease:.92});sky(g,v,.64,1.0,-.12);gloss(g,'#f7f3ee',225);on(g,L,[[-.24,.735],[-.60,.840],[-.96,.915],[-.96,.895],[-.60,.818],[-.24,.715]],.004);
 matt(g,'#0d0914',20);g.quad([-.986,.968,-.080],[-.986,.968,.080],[-.986,.872,.076],[-.986,.872,-.076],0,0,1,1,1,1);brake(g);for(let i=0;i<4;i++){const y=.886+i*.022;g.quad([-.989,y+.013,-.074],[-.989,y+.013,.074],[-.989,y,.074],[-.989,y,-.074],0,0,1,1,1,1)}
 matt(g,'#1b1524',40);skin(g,egg([[-.62,.855,.935,.05],[-.56,.835,.905,.108,.5,3],[-.40,.800,.855,.124,.5,3],[-.26,.775,.835,.110,.5,3],[-.17,.775,.845,.075,.5,3],[-.14,.80,.84,.02]],3,6));both(s=>stalk(g,-.88,.835,.155,s));matt(g,'#15161a');g.rod([-.90,.86,0],[-1.02,.69,0],.013,5);plate(g,'p5',-1.035,.665);guard(g,R[0],R[1],.340,.100,1.0,2.35,{n:8,pt:1,f:()=>gloss(g,INK,200)});
 // four into one, and a megaphone
 metal(g,'#d9dde1',245);pipe(g,thru([[.02,.200,.03],[-.14,.215,.12],[-.28,.270,.180],[-.42,.318,.195]],4),[.030,.030,.034,.034],10);pipe(g,[[-.40,.311,.194],[-.52,.350,.200],[-.98,.480,.208],[-1.00,.486,.208]],[.034,.052,.058,.050],14,{cap:0});matt(g,'#060508',0);pipe(g,[[-.90,.457,.2065],[-.992,.484,.208]],.045,12);gloss(g,INK,180);pipe(g,[[-.70,.4005,.2035],[-.74,.412,.2042]],.0595,14,{cap:0});
 pegs(g,-.22,.44,.13,.24);
 {g.mt('white',7,200,2);for(const s of [1,-1])pipe(g.col('#fff'),thru([[-.32,.250,s*.09],[-.20,.175,s*.105],[.04,.140,s*.115],[.22,.150,s*.115],[.36,.225,s*.11]],3),.009,6)}};
reg(4,{stand:[-.18,.27],f:F,r:R,head:H,wf:wheel(.21,1),wr:wheel(.31,0),fork,body,turn:.55,glow:{at:[-.34,.38,.11,.17]},rd:{lean:-.60,hx:-.31,hy:.920,grip:[.345,.940,.270],peg:[-.24,.480,.20]}})}

// ================= 5 · MOON RIDER: a long low cruiser from some other year =================
{const F=[.88,.336],R=[-.84,.352],H=[.82,.70],VI='#8f78ff',NB='#0b0e22',SV='#c9cede';
// the moon in each wheel turns as it rolls
const wheel=(hw,n)=>g=>{tyre(g,hw,.78,{n:34});rim(g,hw,.78,()=>metal(g,SV,240),{in:()=>gloss(g,NB,200),n:34});gloss(g,NB,245);const P=[[.72,-hw*.60],[.50,-hw*.74],[.20,-hw*.80],[0,-hw*.81]];lathe(g,[...P].reverse(),34);lathe(g,P.map(([r,z])=>[r,-z]),34);
 const A=[],B=[];for(let i=0;i<=18;i++){const a=-1.95+i/18*3.9;A.push([cos(a)*.635,sin(a)*.635]);if(i&&i<18){const b=-1.52+i/18*3.04;B.push([-.225+cos(b)*.590,sin(b)*.590])}}neon(g,170);slab(g,[...A,...B.reverse()],hw*.30,hw*.80,{e:()=>gloss(g,NB,200)});g.mt('white',7,110,0).col('#fff');for(const [r,a,q] of [[.52,2.5,.018],[.36,3.5,.012],[.60,3.35,.013],[.30,2.7,.010],[.55,4.05,.012]])slab(g,oval(cos(a)*r,sin(a)*r,q,q,6),hw*.30,hw*.80,{e:()=>gloss(g,NB,200)});metal(g,SV,240);hub(g,hw*.86,.10)};
const fork=g=>{metal(g,'#6b7288',215);g.rod([F[0],F[1],-.165],[F[0],F[1],.165],.030,10);both(s=>pipe(g,[[F[0]-.05,F[1]+.10,s*.118],[F[0],F[1],s*.122],[F[0]+.03,F[1]-.09,s*.118]],[.016,.034,.014],8));caliper(g,F[0],F[1],.088,3.3,'#8f78ff')};
const body=g=>{
 // one hull: nose, cowl, a dip to sit in, the deck behind
 const S=knife([[-1.19,.665,.700,.020,.5,.012,.012],[-1.08,.640,.785,.085,.50,.06,.05],[-.92,.690,.845,.135,.48,.10,.075],[-.74,.690,.868,.158,.48,.11,.085],[-.60,.560,.850,.172,.50,.12,.100],[-.50,.400,.760,.180,.52,.12,.115],[-.40,.270,.640,.186,.56,.11,.130],[-.22,.190,.590,.196,.60,.10,.150],[.02,.175,.590,.206,.62,.10,.155],[.18,.180,.655,.212,.62,.10,.145],[.31,.240,.775,.214,.62,.11,.120],[.44,.390,.870,.208,.58,.13,.105],[.58,.565,.905,.196,.50,.13,.095],[.74,.660,.885,.172,.46,.12,.085],[.90,.692,.832,.138,.46,.09,.065],[1.05,.672,.765,.092,.48,.06,.040],[1.16,.625,.690,.040,.5,.02,.015],[1.185,.640,.660,.005,.5,.002,.002]],4);
 const v=g.v;shell(g,S,(i,j)=>{if(j===0)return gloss(g,NB,150);gloss(g,'#fff',240)},{crease:.93});tintBy(g,v,(x,y)=>V.mixc(ramp([[.18,'#4a2f9a'],[.34,'#232a6e'],[.60,'#151b46'],[.90,'#1c2768']],y),'#5a3bb0',cl((-x-.55)/.7)*.55));
 // black glass along the flanks, with slots that let the light out
 gloss(g,NB,248);on(g,S,loop([[.300,.480],[.200,.500],[.0,.468],[-.24,.446],[-.39,.462],[-.425,.420],[-.36,.330],[-.22,.262],[.0,.238],[.17,.246],[.265,.310],[.310,.410]]),.005,{cut:.03});for(let i=0;i<4;i++){const y=.300+i*.044;neon(g,120);on(g,S,[[.13+i*.035,y],[-.20-i*.028,y+.010],[-.215-i*.028,y+.026],[.14+i*.035,y+.013]],.007,{cut:.06})}
 metal(g,SV,240);trace(g,S,[[1.15,.660],[.90,.775],[.66,.800],[.46,.735],[.28,.632],[.02,.532],[-.28,.500],[-.46,.590],[-.62,.735],[-.86,.780],[-1.10,.725]],.0055,.004);
 // light across the nose, a crescent lying down
 lamp(g,'#f4f1ff');on(g,S,[[1.165,.664],[1.05,.728],[.88,.782],[.80,.792],[.90,.764],[1.05,.704],[1.15,.648]],.006,{cut:.05});neon(g,190);on(g,S,[[1.15,.640],[1.05,.694],[.90,.752],[.78,.783],[.90,.744],[1.04,.684]],.007,{cut:.05});
 // stars, very small ones
 {let n=11;const r=()=>(n=(n*16807)%2147483647)/2147483647;g.mt('white',7,90,0);for(let i=0;i<34;i++){const x=r()<.5?mix(.46,1.0,r()):mix(-1.02,-.58,r()),s=secAt(S,x),b=s[3][1],t=s[s.length-2][1],y=mix(b,t,r());g.col(r()<.6?'#ffffff':'#b8a8ff');on(g,S,oval(x,y,.0025+r()*.0028,.0025+r()*.0028,5),.003,{cut:.3})}}
 // the glass
 screen(g,[[.40,.325,.83,1.045,.142],[.48,.41,.85,1.050,.150],[.58,.54,.875,1.005,.134],[.70,.685,.880,.935,.094],[.775,.775,.872,.882,.035]],()=>glass(g,'#120f2a'));matt(g,'#0c0d14',30);g.quad([.405,.83,.110],[.405,.83,-.110],[.365,.975,-.080],[.365,.975,.080],0,0,1,1,1,1);neon(g,90);g.quad([.392,.865,.058],[.392,.865,-.058],[.374,.930,-.052],[.374,.930,.052],0,0,1,1,1,1);
 // bars that reach back to the rider; they are fixed, the wheel turns under the nose
 metal(g,'#3a4060',210);both(s=>g.tube(thru([[.40,.86,s*.10],[.33,.915,s*.18],[.25,.925,s*.25]],3),.014,7));grips(g,[.262,.925,.235],[.185,.912,.345],'#14162a',{end:VI});both(s=>{gloss(g,NB,230);g.rod([.46,.88,s*.17],[.44,.955,s*.27],.007,4);pod(g,[[.385,.965,.300,.014,.036,3],[.41,.968,.300,.022,.046,3],[.47,.960,.298,.006,.012]],{one:s,m:8,n:2})});
 // the tub: seat and a back to lean on
 matt(g,'#17182a',70);skin(g,egg([[-.545,.70,.852,.05],[-.52,.640,.862,.110,.5,3],[-.475,.600,.800,.136,.5,3],[-.41,.580,.690,.150,.5,3],[-.32,.565,.632,.152,.5,3],[-.12,.560,.618,.140,.5,3],[-.02,.57,.612,.08,.5,3],[.0,.585,.605,.02]],3,6));neon(g,110);both(s=>pipe(g,thru([[-.505,.800,s*.128],[-.45,.690,s*.150],[-.32,.608,s*.155],[-.10,.594,s*.142]],4),.0042,4));
 // arms to the wheels, on both sides, thick at the root
 both(s=>{metal(g,'#8a91a8',230);slab(g,[[.30,.430],[.34,.300],[.62,.270],[.88,.292],[.925,.336],[.88,.380],[.62,.390],[.44,.455]],.172,.200,{one:s,bev:.012});gloss(g,NB,235);slab(g,[[.42,.395],[.44,.340],[.66,.310],[.82,.322],[.66,.352]],.2002,.2035,{one:s});metal(g,'#8a91a8',230);slab(g,[[-.26,.420],[-.30,.285],[-.60,.270],[-.84,.300],[-.892,.352],[-.84,.404],[-.60,.410],[-.40,.470]],.176,.210,{one:s,bev:.012});gloss(g,NB,235);slab(g,[[-.36,.400],[-.38,.330],[-.62,.312],[-.77,.332],[-.62,.365]],.2102,.2135,{one:s})});metal(g,SV,240);g.rod([R[0],R[1],-.222],[R[0],R[1],.222],.030,12);both(s=>{const P=[[.045,.198],[.040,.212],[0,.214]];lathe(g,s>0?P:P.map(([r,z])=>[r,-z]).reverse(),16,{x:F[0],y:F[1]})});
 // the back of it: a red line like the edge of an eclipse, a plate slung off the arm
 brake(g);on(g,S,[[-1.175,.690],[-1.06,.745],[-.88,.786],[-.80,.790],[-.90,.768],[-1.06,.720],[-1.165,.676]],.006,{cut:.05});both(s=>{blink(g,s);on(g,S,[[-.80,.735],[-.94,.722],[-.94,.712],[-.80,.722]],.006,{one:s})});matt(g,'#17182a',90);g.tube([[-.86,.352,-.20],[-1.18,.46,-.18],[-1.24,.47,0]],.011,5);plate(g,'p6',-1.255,.470);
 metal(g,SV,220);both(s=>g.rod([.24,.300,s*.20],[.24,.300,s*.31],.014,7));
 neon(g,210);both(s=>{pipe(g,thru([[.42,.300,s*.110],[.30,.205,s*.120],[.12,.158,s*.120],[-.20,.170,s*.118],[-.40,.250,s*.118]],3),.0095,6);pipe(g,thru([[.98,.690,s*.080],[.80,.672,s*.112],[.64,.630,s*.122]],3),.005,5);pipe(g,thru([[-1.06,.655,s*.062],[-.88,.698,s*.098],[-.70,.688,s*.112]],3),.005,5)})};
reg(5,{stand:[-.10,.22],f:F,r:R,head:H,wf:wheel(.215),wr:wheel(.34),fork,body,turn:.40,glow:{at:[-.46,.44,.12,.19]},rd:{lean:-.20,hx:-.33,hy:.690,grip:[.250,.895,.290],peg:[.24,.345,.25],sk:0}})}

// ================= underglow =================
// What each one does with its light: GLOW[i](t, speed in m/s, its own number) gives the colour at the front and at the back
// (0-255), how strong, and how it moves along the road: 0 still, 1 running backwards in waves, 2 like embers, 3 twinkling.
const wave=(t,s)=>.5+.5*sin(t*P2/s),GLOW=[
 (t,v,n)=>{const k=cl(v/26);return{a:V.mixc('#2dff5a','#5affc8',k),b:V.mixc('#12c93a','#28e0ff',k),k:.92+.16*wave(t+n,1.6)+k*.35,m:1}},
 (t,v,n)=>({a:'#ff2a14',b:V.mixc('#ff1408','#ff7a14',.35+.35*sin(t*3.1+n)*sin(t*1.7)),k:.95+.10*sin(t*5.3+n)*sin(t*2.9)+cl(v/30)*.3,m:2}),
 (t,v,n)=>{const q=wave(t+n,3.6);return{a:V.mixc('#10b0ff','#7eeaff',q*.7),b:V.mixc('#0a78ff','#30d0ff',q),k:.60+.62*q*q+cl(v/30)*.25,m:0}},
 (t,v,n)=>({a:'#ffb020',b:'#ff8408',k:1.05+.08*wave(t+n,2.4)+cl(v/30)*.2,m:3}),
 (t,v,n)=>{const q=wave(t+n,7);return{a:V.mixc('#ff8a1a','#ff3f7a',q),b:V.mixc('#ff2a8a','#7a2cff',q),k:1.05+cl(v/30)*.3,m:0}},
 (t,v,n)=>{const q=wave(t+n,5);return{a:V.mixc('#7a5cff','#4a7aff',q),b:V.mixc('#b04cff','#7a5cff',q),k:.95+.12*wave(t+n,2.7)+cl(v/30)*.3,m:3}}];
// On the road: the light two tubes throw on the ground, their blurred reflection in it, and a tail that draws out behind with speed.
const UG=40;let um=null,uN=0,uA,uB,uC,uD;
function initUnder(){const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3));q.setIndex([0,1,2,0,2,3]);const at=n=>{const a=new T.InstancedBufferAttribute(new Float32Array(UG*4),4);a.setUsage(T.DynamicDrawUsage);q.setAttribute(n,a);return a};uA=at('aA');uB=at('aB');uC=at('aC');uD=at('aD');
 const m=V.mat({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:-5,vs:`attribute vec4 aA,aB,aC,aD;varying vec2 vq;varying vec3 vW;flat varying vec4 vB,vC,vD;flat varying float vA;
  void main(){float R=1.55;vq=vec2(mix(aB.x-R-aC.w,aB.y+R,position.x),mix(-1.7,1.7,position.y));float c=cos(aA.w),s=sin(aA.w);vW=vec3(aA.x+vq.x*c-vq.y*s,aA.y,aA.z+vq.x*s+vq.y*c);vB=aB;vC=aC;vD=aD;vA=aA.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fs:`varying vec2 vq;varying vec3 vW;flat varying vec4 vB,vC,vD;flat varying float vA;
  float seg(float x,float d2){float a=x-vB.x,b=x-vB.y;return .5*(a/sqrt(a*a+d2)-b/sqrt(b*b+d2));}
  void main(){float H=vB.w,md=floor(vD.w),k=fract(vD.w)*8.,tail=vC.w;vec3 v=normalize(vW-cameraPosition),r=vec3(v.x,-v.y,v.z);float c=cos(vA),s=sin(vA);
   float n=texture2D(uNoise,vW.xz*1.7).r,n2=texture2D(uNoise,vW.xz*.31+7.).g;
   float E=0.,M=0.,Q=0.,z=(vq.x-vB.x)/max(tail,.01);vec2 q=vq+vec2(r.x*c+r.z*s,-r.x*s+r.z*c)*min(H/max(r.y,.06),1.6)+(vec2(texture2D(uNoise,vW.xz*.8).g,texture2D(uNoise,vW.zx*.8+3.).r)-.5)*.075+(vec2(n,texture2D(uNoise,vW.zx*2.3).g)-.5)*.03;
   for(int i=0;i<2;i++){float o=i==0?vB.z:-vB.z,d=vq.y-o,D=H*H+d*d;E+=H*H/D*seg(vq.x,D);
    float e=q.y-o;M+=exp(-e*e/.0036)*smoothstep(vB.x-.10,vB.x+.06,q.x)*smoothstep(vB.y+.10,vB.y-.06,q.x);
    if(tail>.02&&z<0.){float w=.045+.10*-z;Q+=exp(-d*d/(w*w))*pow(max(1.+z,0.),1.6)*.85;}}
   float p=1.;if(md>.5&&md<1.5)p=.80+.34*sin(vq.x*4.6+uTime*7.5);else if(md>1.5&&md<2.5)p=.72+.62*texture2D(uNoise,vq*.22+vec2(uTime*.16,uTime*.05)).r;else if(md>2.5)p=.90+.9*pow(texture2D(uNoise,vq*.55+vec2(uTime*.035,-uTime*.02)).r,5.);
   float fr=mix(.30,1.,pow(1.-clamp(r.y,0.,1.),3.)),a=(pow(E,.82)*.95+Q)*(.72+.56*n)*p+M*fr*(.5+.7*n2);
   vec2 g=smoothstep(vec2(1.7,1.7),vec2(.9,.7),vec2(max(max(vB.x-tail-vq.x,vq.x-vB.y),0.)+.15,abs(vq.y)));a*=g.x*g.y*k;if(a<.003)discard;
   vec3 col=mix(vD.rgb,vC.rgb,smoothstep(vB.x-.3,vB.y+.2,vq.x));gl_FragColor=vec4(col*a+vec3(1.)*pow(M*fr,2.)*.10*k*dot(col,vec3(.33)),clamp(a*.75,0.,.72));}`});m.premultipliedAlpha=true;   // it takes the place of some of the light that is there already, so the colour stays strong under street lamps

 um=new T.Mesh(q,m);um.frustumCulled=false;um.renderOrder=1001;um.visible=false;V.scene.add(um)}
V.underBegin=()=>{uN=0};
V.underEnd=()=>{if(!um)return;um.geometry.instanceCount=uN;um.visible=uN>0;if(uN)for(const a of [uA,uB,uC,uD]){a.clearUpdateRanges();a.addUpdateRange(0,uN*4);a.needsUpdate=true}};
const lin3=c=>V.hex(c).map(v=>pow(v/255,2.2));
// the light under one bike this frame. Gives back the colour for its tubes. d: how far off (m), v: speed (m/s), h: height of the road under it
V.underglow=(D,c,x,y,ang,h,v,d,k1=1)=>{const i=c.mod.s,g=GLOW[i](V.time,abs(v),(c.i||0)*1.7),nt=V.u.uNight.value,a=V.hex(g.a),b=V.hex(g.b),k=g.k*k1,mid=[0,1,2].map(j=>(a[j]*.6+b[j]*.4)*pow(k,.45));
 if(d<70&&uN<UG){if(!um)initUnder();const G=D.glow.at,j=uN++*4,A=lin3(a),B=lin3(b),on=V.indoor?.85:mix(.62,1.25,nt),f=k*on*cl((70-d)/20),t=cl((abs(v)-3)/22)*3.4*(v<0?0:1);
  uA.array.set([x*V.U,h+.014,y*V.U,ang],j);uB.array.set([G[0],G[1],G[2],G[3]],j);uC.array.set([A[0],A[1],A[2],t],j);uD.array.set([B[0],B[1],B[2],g.m+min(.98,f/8)],j)}
 const L=lin3(mid),e=(V.indoor?1.1:.15+1.5*nt)*k;V.light(x,y,2.6,L[0]*e,L[1]*e,L[2]*e);return mid};
})();
