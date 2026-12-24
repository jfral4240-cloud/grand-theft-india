// The 3D view, part 3: building shapes. A Geo collects triangles (in metres) with a surface, a tint and some shading at
// each corner, and turns into one mesh. push(x, y, z, angle, scale) builds a thing in its own space; angles run the
// same way as in the game (clockwise from east, seen from above).
(()=>{const V=V3,T=THREE,HEX=new Map();
const hex=V.hex=c=>{if(Array.isArray(c))return c;let q=HEX.get(c);if(!q){if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1),16);q=[n>>16,n>>8&255,n&255]}else{const m=c.match(/[\d.]+/g)||[255,255,255];q=[+m[0],+m[1],+m[2]]}HEX.set(c,q)}return q};
V.tint=(c,k)=>{const q=hex(c);return k<0?q.map(v=>v*(1+k)):q.map(v=>v+(255-v)*k)};
V.mixc=(a,b,t)=>{a=hex(a);b=hex(b);return a.map((v,i)=>v+(b[i]-v)*t)};
const BREAK=new Set(['plaster','grime','concrete','roof','rock','snow','asphalt','slum']);   // plain surfaces whose repeats the shader hides by mixing in a second, shifted copy
class Geo{
 constructor(n=2048){this.cap=n;this.p=new Float32Array(n*3);this.nn=new Int8Array(n*4);this.t=new Float32Array(n*2);this.cc=new Uint8Array(n*4);this.mm=new Uint8Array(n*4);this.ix=new Uint32Array(n*2);this.v=0;this.i=0;
  this.st=[];this.X=0;this.Y=0;this.Z=0;this.C=1;this.S=0;this.K=1;this.r=this.g=this.b=255;this.L=0;this.F=0;this.E=0;this.Q=0;this.mw=4;this.mh=4;this.lo=1;this.hi=1}
 grow(){const n=this.cap*2,g=(a,A,k)=>{const b=new A(n*k);b.set(a);return b};this.p=g(this.p,Float32Array,3);this.nn=g(this.nn,Int8Array,4);this.t=g(this.t,Float32Array,2);this.cc=g(this.cc,Uint8Array,4);this.mm=g(this.mm,Uint8Array,4);this.cap=n}
 growI(){const b=new Uint32Array(this.ix.length*2);b.set(this.ix);this.ix=b}
 push(x,y,z,a=0,k=1){this.st.push([this.X,this.Y,this.Z,this.C,this.S,this.K]);const c=Math.cos(a),s=Math.sin(a);this.X+=(x*this.C-z*this.S)*this.K;this.Z+=(x*this.S+z*this.C)*this.K;this.Y+=y*this.K;const C=this.C*c-this.S*s;this.S=this.S*c+this.C*s;this.C=C;this.K*=k;return this}
 pop(){[this.X,this.Y,this.Z,this.C,this.S,this.K]=this.st.pop();return this}
 // the surface: layer name, flag, extra (0-255), seed (0-255)
 mt(l,f=0,e,q){this.L=V.L[l];this.F=f;this.E=e??(f===0&&BREAK.has(l)?255:0);if(q!=null)this.Q=q&255;const m=V.M[l];this.mw=m[0];this.mh=m[1];return this}
 col(c,k=0){const q=k?V.tint(c,k):hex(c);this.r=q[0];this.g=q[1];this.b=q[2];return this}
 ao(lo,hi=1){this.lo=lo;this.hi=hi;return this}   // shading at the bottom and the top of upright faces
 vert(x,y,z,nx,ny,nz,u,v,a){if(this.v>=this.cap)this.grow();const i=this.v++,p=i*3,q=i*4,C=this.C,S=this.S,K=this.K;this.p[p]=(x*C-z*S)*K+this.X;this.p[p+1]=y*K+this.Y;this.p[p+2]=(x*S+z*C)*K+this.Z;
  this.nn[q]=(nx*C-nz*S)*127;this.nn[q+1]=ny*127;this.nn[q+2]=(nx*S+nz*C)*127;this.t[i*2]=u;this.t[i*2+1]=v;this.cc[q]=this.r;this.cc[q+1]=this.g;this.cc[q+2]=this.b;this.cc[q+3]=a*255;this.mm[q]=this.L;this.mm[q+1]=this.F;this.mm[q+2]=this.Q;this.mm[q+3]=this.E;return i}
 tri(a,b,c){if(this.i+3>this.ix.length)this.growI();this.ix[this.i++]=a;this.ix[this.i++]=b;this.ix[this.i++]=c}
 // four corners, anticlockwise from the bottom left as you look at the face
 quad(a,b,c,d,u0=0,v0=0,u1=1,v1=1,lo=this.lo,hi=this.hi){const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2],wx=d[0]-b[0],wy=d[1]-b[1],wz=d[2]-b[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const i=this.vert(a[0],a[1],a[2],nx,ny,nz,u0,v0,lo);this.vert(b[0],b[1],b[2],nx,ny,nz,u1,v0,lo);this.vert(c[0],c[1],c[2],nx,ny,nz,u1,v1,hi);this.vert(d[0],d[1],d[2],nx,ny,nz,u0,v1,hi);this.tri(i,i+1,i+2);this.tri(i,i+2,i+3);return this}
 // an upright wall from (x0,z0) to (x1,z1): you see its face with (x0,z0) on your left. whole: stretch so whole windows fit
 wall(x0,z0,x1,z1,y0,y1,whole,uo=0){const l=Math.hypot(x1-x0,z1-z0);if(l<.001||y1<=y0)return this;let u=l/this.mw,v=(y1-y0)/this.mh;if(whole){u=Math.max(1,Math.round(u));v=Math.max(1,Math.round(v))}
  return this.quad([x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0],uo,0,u+uo,v)}
 flat(x0,z0,x1,z1,y,a=1){const m=this.mw,h=this.mh;const i=this.vert(x0,y,z1,0,1,0,x0/m,-z1/h,a);this.vert(x1,y,z1,0,1,0,x1/m,-z1/h,a);this.vert(x1,y,z0,0,1,0,x1/m,-z0/h,a);this.vert(x0,y,z0,0,1,0,x0/m,-z0/h,a);this.tri(i,i+1,i+2);this.tri(i,i+2,i+3);return this}
 under(x0,z0,x1,z1,y,a=.6){const m=this.mw,h=this.mh;const i=this.vert(x0,y,z0,0,-1,0,x0/m,z0/h,a);this.vert(x1,y,z0,0,-1,0,x1/m,z0/h,a);this.vert(x1,y,z1,0,-1,0,x1/m,z1/h,a);this.vert(x0,y,z1,0,-1,0,x0/m,z1/h,a);this.tri(i,i+1,i+2);this.tri(i,i+2,i+3);return this}
 // faces: any of n s e w t b. The default leaves out the bottom
 box(x0,y0,z0,x1,y1,z1,f='nsewt',whole){for(const k of f){if(k==='s')this.wall(x0,z1,x1,z1,y0,y1,whole);else if(k==='e')this.wall(x1,z1,x1,z0,y0,y1,whole);else if(k==='n')this.wall(x1,z0,x0,z0,y0,y1,whole);else if(k==='w')this.wall(x0,z0,x0,z1,y0,y1,whole);else if(k==='t')this.flat(x0,z0,x1,z1,y1,this.hi);else this.under(x0,z0,x1,z1,y0)}return this}
 slab(cx,cy,cz,w,h,d,f){return this.box(cx-w/2,cy-h/2,cz-d/2,cx+w/2,cy+h/2,cz+d/2,f||'nsewtb')}   // a box by its middle
 // an outline (list of [x,z], clockwise seen from above with z towards you... either way round works) pushed up into a block
 prism(pts,y0,y1,top=true,whole){let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1]}const P=a>0?pts.slice().reverse():pts,n=P.length;let uo=0;
  if(y1>y0)for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];this.wall(p[0],p[1],q[0],q[1],y0,y1,whole,whole?0:uo);uo+=Math.hypot(q[0]-p[0],q[1]-p[1])/this.mw}
  if(top){const f=T.ShapeUtils.triangulateShape(P.map(p=>new T.Vector2(p[0],-p[1])),[]),o=this.v;for(const p of P)this.vert(p[0],y1,p[1],0,1,0,p[0]/this.mw,-p[1]/this.mh,this.hi);for(const t of f)this.tri(o+t[0],o+t[1],o+t[2])}return this}
 cyl(x,y,z,r0,r1,h,n=10,cap=1,uv=1){if(h<r0*8||!this.slim(Math.max(r0,r1)))return this.can(x,y,z,r0,r1,h,n,cap,uv);this.can(x,y,z,r0,r1,h,n,cap,uv);return this.fat()}
 can(x,y,z,r0,r1,h,n,cap,uv){const u=Math.max(1,Math.round(2*Math.PI*r0/this.mw)),v=h/this.mh*uv,o=this.v,sl=(r0-r1)/Math.hypot(h,r0-r1),ch=Math.sqrt(1-sl*sl);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);this.vert(x+c*r0,y,z+s*r0,c*ch,sl,s*ch,-i/n*u,0,this.lo);this.vert(x+c*r1,y+h,z+s*r1,c*ch,sl,s*ch,-i/n*u,v,this.hi)}
  for(let i=0;i<n;i++){const k=o+i*2;this.tri(k,k+1,k+3);this.tri(k,k+3,k+2)}if(cap&&r1>.001){const q=this.vert(x,y+h,z,0,1,0,0,0,this.hi);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;this.vert(x+Math.cos(a)*r1,y+h,z+Math.sin(a)*r1,0,1,0,Math.cos(a)*r1/this.mw,Math.sin(a)*r1/this.mh,this.hi)}for(let i=0;i<n;i++)this.tri(q,q+2+i,q+1+i)}return this}
 // thin things are marked with how thin they are (in millimetres): the shader never lets them get narrower than a pixel
 slim(r){if(!this.thin||this.F===1||this.F>15||r>=.13)return false;this.F0=this.F;this.Q0=this.Q;this.F+=16;this.Q=Math.max(1,Math.min(255,Math.round(r*this.K*1000)));return true}
 fat(){this.F=this.F0;this.Q=this.Q0;return this}
 // a bar between two points
 rod(a,b,r,n=5){if(!this.slim(r))return this.bar(a,b,r,n);this.bar(a,b,r,n);return this.fat()}
 bar(a,b,r,n){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);if(l<1e-6)return this;d[0]/=l;d[1]/=l;d[2]/=l;const q=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],e=[d[1]*q[2]-d[2]*q[1],d[2]*q[0]-d[0]*q[2],d[0]*q[1]-d[1]*q[0]],m=Math.hypot(...e);e[0]/=m;e[1]/=m;e[2]/=m;const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]],o=this.v;
  for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t),nx=e[0]*c+f[0]*s,ny=e[1]*c+f[1]*s,nz=e[2]*c+f[2]*s;this.vert(a[0]+nx*r,a[1]+ny*r,a[2]+nz*r,nx,ny,nz,i/n,0,this.hi);this.vert(b[0]+nx*r,b[1]+ny*r,b[2]+nz*r,nx,ny,nz,i/n,l/this.mh,this.hi)}
  for(let i=0;i<n;i++){const k=o+i*2;this.tri(k,k+3,k+1);this.tri(k,k+2,k+3)}return this}
 tube(p,r,n=4){for(let i=1;i<p.length;i++)this.rod(p[i-1],p[i],r,n);return this}
 wire(a,b,sag,r=.012,k=6){const p=[];for(let i=0;i<=k;i++){const t=i/k;p.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t])}return this.tube(p,r,3)}
 // a rounded lump: rx, ry, rz radii; from and to pick part of it (0 bottom, 1 top)
 ball(x,y,z,rx,ry,rz,n=10,m=7,from=0,to=1,wob=0){const o=this.v;for(let j=0;j<=m;j++){const f=(from+(to-from)*j/m)*Math.PI,sy=-Math.cos(f),q=Math.sin(f);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,w=wob?1+wob*Math.sin((i%n)*2.4+j*1.9+x*3):1,c=Math.cos(a)*q,s=Math.sin(a)*q;let nx=c/rx,ny=sy/ry,nz=s/rz;const l=Math.hypot(nx,ny,nz)||1;this.vert(x+c*rx*w,y+sy*ry*w,z+s*rz*w,nx/l,ny/l,nz/l,-i/n*Math.max(1,Math.round(rx*6.28/this.mw)),j/m*Math.max(1,Math.round(ry*2/this.mh)),this.lo+(this.hi-this.lo)*j/m)}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i,b=a+n+1;this.tri(a,b,b+1);this.tri(a,b+1,a+1)}return this}
 // a pitched roof over a rectangle; along: the ridge runs along 'x' or 'z'; ov: how far the eaves stick out
 gable(x0,z0,x1,z1,y,h,along='x',ov=.3,ends=true){const a=x0-ov,b=x1+ov,c=z0-ov,d=z1+ov;if(along==='x'){const m=(z0+z1)/2,k=ov*h/((z1-z0)/2),s=Math.hypot((d-c)/2,h+k)/this.mh,u=(b-a)/this.mw;this.quad([a,y-k,d],[b,y-k,d],[b,y+h,m],[a,y+h,m],0,0,u,s,.8,1);this.quad([b,y-k,c],[a,y-k,c],[a,y+h,m],[b,y+h,m],0,0,u,s,.8,1);
   if(ends){this.t3([x1,y,z1],[x1,y,z0],[x1,y+h,m]);this.t3([x0,y,z0],[x0,y,z1],[x0,y+h,m])}}
  else{const m=(x0+x1)/2,k=ov*h/((x1-x0)/2),s=Math.hypot((b-a)/2,h+k)/this.mh,u=(d-c)/this.mw;this.quad([b,y-k,d],[b,y-k,c],[m,y+h,c],[m,y+h,d],0,0,u,s,.8,1);this.quad([a,y-k,c],[a,y-k,d],[m,y+h,d],[m,y+h,c],0,0,u,s,.8,1);
   if(ends){this.t3([x0,y,z1],[x1,y,z1],[m,y+h,z1]);this.t3([x1,y,z0],[x0,y,z0],[m,y+h,z0])}}return this}
 hip(x0,z0,x1,z1,y,h,ov=.4){const a=x0-ov,b=x1+ov,c=z0-ov,d=z1+ov,w=b-a,l=d-c,q=Math.min(w,l)/2,R=w>l?[[a+q,(c+d)/2],[b-q,(c+d)/2]]:[[(a+b)/2,c+q],[(a+b)/2,d-q]],s=Math.hypot(q,h)/this.mh,Y=y+h,mw=this.mw;
  if(w>l){this.quad([a,y,d],[b,y,d],[R[1][0],Y,R[1][1]],[R[0][0],Y,R[0][1]],0,0,w/mw,s,.8,1);this.quad([b,y,c],[a,y,c],[R[0][0],Y,R[0][1]],[R[1][0],Y,R[1][1]],0,0,w/mw,s,.8,1);this.t3([b,y,d],[b,y,c],[R[1][0],Y,R[1][1]]);this.t3([a,y,c],[a,y,d],[R[0][0],Y,R[0][1]])}
  else{this.quad([b,y,d],[b,y,c],[R[0][0],Y,R[0][1]],[R[1][0],Y,R[1][1]],0,0,l/mw,s,.8,1);this.quad([a,y,c],[a,y,d],[R[1][0],Y,R[1][1]],[R[0][0],Y,R[0][1]],0,0,l/mw,s,.8,1);this.t3([a,y,d],[b,y,d],[R[1][0],Y,R[1][1]]);this.t3([b,y,c],[a,y,c],[R[0][0],Y,R[0][1]])}return this}
 t3(a,b,c){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const w=Math.hypot(ux,uy,uz),h=2*l/2/w;
  const i=this.vert(a[0],a[1],a[2],nx,ny,nz,0,0,this.lo);this.vert(b[0],b[1],b[2],nx,ny,nz,w/this.mw,0,this.lo);this.vert(c[0],c[1],c[2],nx,ny,nz,w/2/this.mw,l/w/this.mh,this.hi);this.tri(i,i+1,i+2);return this}
 // a flat card with holes in it (leaves, grass, fences), seen from both sides; tilt leans it back
 card(x,y,z,w,h,a,u=1,v=1,tilt=0,up=.75){const c=Math.cos(a),s=Math.sin(a),dx=c*w/2,dz=s*w/2,tx=-s*tilt,tz=c*tilt,ny=up,nx=-s*(1-up),nz=c*(1-up),l=Math.hypot(nx,ny,nz);const i=this.vert(x-dx,y,z-dz,nx/l,ny/l,nz/l,0,0,this.lo);this.vert(x+dx,y,z+dz,nx/l,ny/l,nz/l,u,0,this.lo);this.vert(x+dx+tx,y+h,z+dz+tz,nx/l,ny/l,nz/l,u,v,this.hi);this.vert(x-dx+tx,y+h,z-dz+tz,nx/l,ny/l,nz/l,0,v,this.hi);this.tri(i,i+1,i+2);this.tri(i,i+2,i+3);return this}
 // once: this shape is only drawn, never read again, so its numbers need not stay in the page's memory after they are handed over
 geometry(once){const g=new T.BufferGeometry(),n=this.v;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.nn.slice(0,n*4),4,true));g.setAttribute('uv',new T.BufferAttribute(this.t.slice(0,n*2),2));g.setAttribute('aC',new T.BufferAttribute(this.cc.slice(0,n*4),4,true));g.setAttribute('aM',new T.BufferAttribute(this.mm.slice(0,n*4),4,false));
  g.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(this.ix.subarray(0,this.i)):this.ix.slice(0,this.i),1));g.computeBoundingSphere();g.computeBoundingBox();g.userData.b=n*28+this.i*(n<65536?2:4);if(once){for(const k in g.attributes)g.attributes[k].onUpload(letGo);g.index.onUpload(letGo)}return g}
 clear(){this.v=this.i=0;this.st.length=0;this.X=this.Y=this.Z=0;this.C=1;this.S=0;this.K=1;this.lo=this.hi=1;return this}
}
function letGo(){this.array=null}
V.Geo=Geo;
// ---------- signs: lettering painted once into shared sheets ----------
// A sheet lives on the graphics card only: each board is painted on a scratch canvas and copied to its place. A board counts
// how many built things show it (hold, let go); when room runs out, the places of boards nobody shows any more are used
// again, and a sheet with nothing left on it is thrown away. So however far you travel, only what stands near you is kept.
const SH=2048,SV=1024,sheets=V.sheets=[],SIGNS=new Map();let pen=null,penT=null;
function sheet(){const t=new T.DataTexture(null,SH,SV,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.source.dataReady=false;t.needsUpdate=true;V.R.initTexture(t);t.generateMipmaps=false;
 const s={t,rows:[],y:0,n:0,dirty:false,mat:signMat(t)};let i=sheets.indexOf(null);if(i<0)i=sheets.length;sheets[i]=s;return i}
const take=(r,w)=>{for(let k=0;k<r.free.length;k++){const f=r.free[k];if(f[1]-f[0]>=w){const x=f[0];f[0]+=w;if(f[0]>=f[1])r.free.splice(k,1);return x}}return -1};
// a place w by h: in a row about as high as it, else in an empty row or a new one
function placeOn(w,h){for(let i=0;i<sheets.length;i++){const s=sheets[i];if(!s)continue;for(const r of s.rows){if(r.h<h||r.h>h*1.22+6)continue;const x=take(r,w);if(x>=0)return{s:i,r,x}}}
 for(let i=0;i<sheets.length;i++){const s=sheets[i];if(!s)continue;for(let k=0;k<s.rows.length;k++){const r=s.rows[k];if(r.h<h||r.n)continue;const H=Math.min(r.h,Math.ceil(h/8)*8);if(r.h-H>=24){s.rows.splice(k+1,0,{y:r.y+H,h:r.h-H,n:0,free:[[0,SH]]});r.h=H}return{s:i,r,x:take(r,w)}}
  const H=Math.min(SV-s.y,Math.ceil(h/8)*8);if(H>=h){const r={y:s.y,h:H,n:0,free:[[0,SH]]};s.y+=H;s.rows.push(r);return{s:i,r,x:take(r,w)}}}
 return null}
function wipe(q){const s=sheets[q.s],r=q.r,f=[q.x,q.x+q.w];SIGNS.delete(q.key);r.n--;s.n--;r.free.push(f);r.free.sort((a,b)=>a[0]-b[0]);for(let k=r.free.length-1;k>0;k--)if(r.free[k-1][1]>=r.free[k][0]){r.free[k-1][1]=Math.max(r.free[k-1][1],r.free[k][1]);r.free.splice(k,1)}
 if(!r.n){let k=s.rows.indexOf(r);const join=(i)=>{const a=s.rows[i],b=s.rows[i+1];if(a&&b&&!a.n&&!b.n){a.h+=b.h;s.rows.splice(i+1,1);return true}};join(k);if(k>0&&join(k-1))k--;const l=s.rows[s.rows.length-1];if(l&&!l.n){s.y=l.y;s.rows.pop()}}}
const unused=age=>{const now=performance.now();let k=0;for(const q of [...SIGNS.values()])if(q.refs<=0&&now-q.at>age){wipe(q);k++}return k};
V.signHold=q=>{q.refs++};V.signFree=q=>{q.refs--;q.at=performance.now()};
const SIGN_VS=`attribute vec4 aC,aM;varying vec3 vW,vN;varying vec2 vUv;varying vec4 vC;flat varying vec4 vM;void main(){vec4 p=vec4(position,1.);vC=vec4(aC.rgb*(aC.rgb*(aC.rgb*.305306+.682171)+.012523),aC.a);vM=aM;vUv=uv;vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
 vec4 w=modelMatrix*p;vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
const signMat=t=>V.mat({u:{uS:{value:t}},vs:SIGN_VS,polygonOffset:-1,fs:`uniform sampler2D uS;varying vec3 vW,vN;varying vec2 vUv;varying vec4 vC;flat varying vec4 vM;void main(){vec4 t=texture2D(uS,vUv);if(t.a<.35)discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 a=t.rgb*vC.rgb;float e=vM.w/255.;vec3 c=lit(a,n,vW,normalize(cameraPosition-vW),vC.a,0.,.04,0.)+a*e*mix(.10,1.9,uNight);gl_FragColor=vec4(fogIt(c,vW),1.);}`});
// a painted board: text, its shape (w : h), colours. Returns where it is: {s: sheet, u0,v0,u1,v1}
V.sign=(text,ratio,o={})=>{const key=text+'|'+ratio.toFixed(2)+'|'+JSON.stringify(o);let q=SIGNS.get(key);if(q)return q;const h=o.px||(ratio>9?72:112),w=Math.min(SH,Math.max(24,Math.round(h*ratio))),SK=V.tight?.8:1,W1=Math.min(SH-4,Math.ceil(w*SK)),H1=Math.ceil(h*SK);   // (a little smaller only where the browser has run out of memory before: V.comeback)

 let at=placeOn(W1+4,H1+4);if(!at&&unused(0))at=placeOn(W1+4,H1+4);if(!at){sheet();at=placeOn(W1+4,H1+4)}const s=sheets[at.s];s.n++;at.r.n++;s.dirty=true;
 if(!pen){pen=document.createElement('canvas');penT=new T.CanvasTexture(pen);penT.colorSpace=T.SRGBColorSpace}pen.width=W1+4;pen.height=H1+4;
 const g=pen.getContext('2d',{willReadFrequently:true}),x=0,y=0;g.translate(2,2);g.scale(W1/w,H1/h);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();if(o.bg){g.fillStyle=o.bg;g.fillRect(x,y,w,h)}
 if(o.paint)o.paint(g,x,y,w,h);else{if(o.bg&&!o.plain){const k=g.createLinearGradient(0,y,0,y+h);k.addColorStop(0,'rgba(255,255,255,.18)');k.addColorStop(.5,'rgba(255,255,255,0)');k.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=k;g.fillRect(x,y,w,h);g.strokeStyle=o.edge||o.fg||'#fff';g.globalAlpha=.7;g.lineWidth=h*.035;g.strokeRect(x+h*.05,y+h*.05,w-h*.1,h-h*.1);g.globalAlpha=1}
  const lines=String(text).split('\n'),fs=Math.min(h*(o.size||.56)/lines.length*(lines.length>1?1.15:1),999);g.textAlign='center';g.textBaseline='middle';g.font=`${o.weight||'bold'} ${fs}px ${o.font||'system-ui'},"Noto Sans Devanagari",sans-serif`;
  lines.forEach((l,i)=>{const cy=y+h/2+(i-(lines.length-1)/2)*fs*1.12+fs*.04;if(o.shadow!==0&&o.bg){g.fillStyle='rgba(0,0,0,.35)';g.fillText(l,x+w/2+fs*.05,cy+fs*.06,w-h*.3)}g.fillStyle=o.fg||'#fff';g.fillText(l,x+w/2,cy,w-h*.3)})}
 if(o.worn){g.globalCompositeOperation='source-atop';for(let i=0;i<w*h/260;i++){g.fillStyle=i%2?'rgba(60,45,30,.16)':'rgba(255,255,255,.10)';g.fillRect(x+rnd(i+w)*w,y+rnd(i*1.7+h)*h,1+rnd(i)*5,1+rnd(i+.3)*3)}}
 g.restore();const X=at.x,Y=at.r.y;V.R.copyTextureToTexture(penT,s.t,null,new T.Vector2(X,Y));   // (the sheets are the right way up in memory: v runs downwards)
 q={s:at.s,u0:(X+2)/SH,v0:(Y+2+H1)/SV,u1:(X+2+W1)/SH,v1:(Y+2)/SV,key,r:at.r,x:X,w:W1+4,refs:0,at:performance.now()};SIGNS.set(key,q);return q};
// the smaller versions for far away are made again a few times a second at most, or at once if something is to be seen now
let signAt=0,tidyAt=0;const mips=s=>{const g=V.R.getContext(),p=V.R.properties.get(s.t);V.R.state.bindTexture(g.TEXTURE_2D,p.__webglTexture);g.generateMipmap(g.TEXTURE_2D)};
V.signUpload=all=>{const now=performance.now();if(!all&&now-signAt<330)return;for(const s of sheets)if(s&&s.dirty){s.dirty=false;mips(s);signAt=now;if(!all)break}
 if(now-tidyAt>4000){tidyAt=now;unused(6000);let left=0;for(const s of sheets)if(s)left++;for(let i=0;i<sheets.length&&left>1;i++){const s=sheets[i];if(s&&!s.n){s.t.dispose();s.mat.dispose();sheets[i]=null;left--}}}};
V.signStats=()=>({sheets:sheets.filter(Boolean).length,signs:SIGNS.size,shown:[...SIGNS.values()].filter(q=>q.refs>0).length});
})();
