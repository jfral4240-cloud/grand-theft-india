// The 3D view, part 4: the ground. The streets, gullies, fields and beaches are painted by the game's own painters (the
// same ones that paint the flat view and the map), here onto squares of ground: small sharp ones round you, bigger and
// coarser ones further off. Anything that stands up (buildings, trees, stalls, parked cars) is left out, because
// js/3d/city.js builds it for real. Water is marked in the picture's alpha, and the shader makes it move and shine.
(()=>{const V=V3,T=THREE,U=V.U,BASE=256,TOP=8;   // the smallest square is 2.56 m; each level is twice the last
const WET={'#2c5566':0,'#4f6a5c':.46,'#2fb5d6':.62,'#45c4e0':.62,'#5f8a96':.55,'#4f93b4':.6,'#2f3a33':.5,'#3f7f9a':.6,'#3a7a94':.6,'#4a90a8':.6,'#9fb8bd':.72,'#4a555a':.5};   // water colours: how solid the painted colour stays (0: open sea)
V.WET=WET;
const fsd=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'fillStyle');
function wetContext(g){for(const m of ['fill','fillRect']){const f=g[m];g[m]=function(...a){const s=fsd.get.call(this);if(typeof s==='string'){const k=WET[s];if(k!==undefined){const o=this.globalCompositeOperation,al=this.globalAlpha;this.globalCompositeOperation='destination-out';this.globalAlpha=1;f.apply(this,a);this.globalCompositeOperation=o;if(k){this.globalAlpha=k;f.apply(this,a)}this.globalAlpha=al;return}}return f.apply(this,a)}}return g}
// ---------- painters that are left off the ground ----------
V.painting=false;
const LEAVE='drawLaneSign,drawLaneLamp,drawHouse,drawSmallHouse,drawShop,drawStall,drawBit,drawCow,drawStation,drawMosque,drawToilet,drawTank,drawPillar,drawMBld,drawPine,drawPalm,drawPeak,drawSnowHut,drawGompa,drawFlags,drawBeachStall,drawUmbrella,drawBoat,drawLifeguard,drawBlrBld,drawCrane,drawBillboard,drawAppaWall,drawBungalow,drawStudio,drawArms,drawShed,drawContainer,drawKatta,drawHall,drawCST,drawDGate,drawChawl,drawGarage,drawGovWall,drawMandir,drawParked,drawMangrove,drawHut,drawCountryTree,drawPavilion,drawShopFront,drawHotel,drawGateway,drawDhobiLines,drawAuctionRoof,drawPylon,drawMachwa,drawBreakwater,drawLodge,plant,drawCar,vehicleModel,person,drawSigns,drawMetroShadows'.split(',');
V.leave=LEAVE;
V.hush=()=>{for(const n of LEAVE){let f;try{f=eval(n)}catch(e){continue}if(typeof f!=='function'||f._v3)continue;const w=function(...a){if(V.painting)return;return f.apply(this,a)};w._v3=f;try{eval(n+'=w')}catch(e){}}};
// ---------- the squares ----------
const nodes=new Map(),queue=[];let mat=null,plane=null,job=null,budget=5;const pool=[];
const GROUND_FS=()=>`precision highp sampler2DArray;uniform sampler2DArray uTex;uniform sampler2D uMap;uniform float uLod;varying vec3 vW;varying vec2 vUv;
 void main(){vec4 t=texture2D(uMap,vUv);vec3 v=normalize(cameraPosition-vW);float d=length(cameraPosition-vW);vec3 n=vec3(0.,1.,0.);
  float wf=smoothstep(.97,.80,t.a);vec3 c;
  float a=texture2D(uNoise,vW.xz*.9).g,b=texture2D(uNoise,vW.xz*3.7).b,big=texture2D(uNoise,vW.xz*.013).r;float near=1.-smoothstep(5.,38.,d);
  vec3 alb=t.rgb/max(t.a,.02);float mx=max(alb.r,max(alb.g,alb.b)),ro=mix(.26,1.,smoothstep(.20,.55,(mx-min(alb.r,min(alb.g,alb.b)))/max(mx,.001)));   // grey is paved and smooth, brown is trodden earth
  {float sat=(mx-min(alb.r,min(alb.g,alb.b)))/max(mx,.001);alb*=mix(1.,1./(1.+max(0.,mx-.10)*2.6),(1.-smoothstep(.44,.58,sat))*smoothstep(-.012,.012,alb.r-alb.b));}   // concrete and paving slabs are paler on the map than they are in the sun
  {float gk=smoothstep(.02,.07,alb.g-max(alb.r,alb.b))*step(alb.b,alb.r);alb*=1.-.20*gk;gk*=1.-smoothstep(9.,42.,d);if(gk>.01)alb*=mix(1.,clamp(dot(texture(uTex,vec3(vW.xz*.62,float(${V.L.lawn}))).rgb,vec3(.3,.6,.1))*7.1,.42,1.75),gk*.8);}   // what is painted green close by is grass, blade by blade
  alb*=.88+.24*big;alb*=1.+((a-.5)*.34*ro+(b-.5)*.40)*near;
  float e=.03;vec2 g=vec2(texture2D(uNoise,(vW.xz+vec2(e,0.))*2.3).g-texture2D(uNoise,vW.xz*2.3).g,texture2D(uNoise,(vW.xz+vec2(0.,e))*2.3).g-texture2D(uNoise,vW.xz*2.3).g);
  n=normalize(vec3(-g.x*.62*near*ro,1.,-g.y*.62*near*ro));
  if(wf<.999)c=lit(alb,n,vW,v,1.,.045*smoothstep(.30,.0,dot(alb,vec3(.333))),.03,0.);
  if(wf>.001){float sea=smoothstep(.50,.10,t.a);vec2 p=vW.xz;float s=mix(.55,1.,sea);
   vec2 w1=texture2D(uNoise,p*.055+vec2(uTime*.012,uTime*.007)).gb-.5,w2=texture2D(uNoise,p*.021-vec2(uTime*.006,uTime*.009)).gb-.5,w3=texture2D(uNoise,p*.23+vec2(-uTime*.03,uTime*.021)).gb-.5;
   float fl=1./(1.+d*.012);vec3 m=normalize(vec3((w1.x*.55+w2.x*.6+w3.x*.35*fl)*s*.42,1.,(w1.y*.55+w2.y*.6+w3.y*.35*fl)*s*.42));
   vec3 deep=mix(alb*.8,vec3(.020,.075,.085),sea);float fr=.03+.97*pow(1.-max(dot(m,v),0.),5.);fr=min(fr,.85);
   vec3 r=reflect(-v,m);r.y=abs(r.y)+.01;vec3 sk=skyCol(normalize(r));vec3 h=normalize(uSunDir+v);float sp=pow(max(dot(m,h),0.),420.)*26.*step(.02,uSunDir.y);
   float sh=sunShadow(vW,vec3(0.,1.,0.));vec3 L=lampAt(vW);vec3 wc=deep*(uAmbSky*.9+uSunCol*.24*sh+L*.5)+sk*fr*mix(.62,.9,sea)+uSunCol*sp*fr*sh+L*.10*fr;
   float foam=smoothstep(.55,.95,t.a)*sea;c=mix(wf<.999?c:wc,mix(wc,alb*(uAmbSky+uSunCol*.5*sh),foam),wf);}
  gl_FragColor=vec4(fogIt(c,vW),1.);}`;
function init(){mat=V.mat({u:{uTex:V.u.uTex,uMap:{value:null},uLod:{value:0}},vs:'varying vec3 vW;varying vec2 vUv;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fs:GROUND_FS()});
 plane=new T.BufferGeometry();plane.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,1,1,0,1,1,0,0,0,0,0]),3));plane.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),3));plane.setAttribute('uv',new T.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,1]),2));plane.setIndex([0,1,2,0,2,3]);V.groundRoot=new T.Group();V.scene.add(V.groundRoot)}
const sizeOf=l=>BASE*2**l;
let clock=0;function node(l,i,j){const k=l+':'+i+':'+j;let n=nodes.get(k);if(!n){n={k,l,i,j,s:sizeOf(l),tex:null,mesh:null,seen:0,at:0,state:0};nodes.set(k,n)}n.seen=V.frame;n.at=clock;return n}
function meshOf(n){if(n.mesh)return n.mesh;const m=n.mesh=new T.Mesh(plane,mat),e=n.s*.0006;m.position.set((n.i*n.s-e)*U,-n.l*.0015,(n.j*n.s-e)*U);m.scale.set((n.s+e*2)*U,1,(n.s+e*2)*U);m.receiveShadow=true;m.onBeforeRender=()=>{mat.uniforms.uMap.value=n.tex;mat.uniforms.uLod.value=n.l;mat.uniformsNeedUpdate=true};m.visible=false;m.matrixAutoUpdate=false;m.updateMatrix();m.renderOrder=20+n.l;V.groundRoot.add(m);return m}
function drop(n){if(n.tex)n.tex.dispose();if(n.mesh)V.groundRoot.remove(n.mesh);nodes.delete(n.k)}
let stamp=0;
function objectsIn(x,y,s){const out=[];stamp++;const a=Math.floor(x/TILE),b=Math.floor((x+s-1)/TILE),c=Math.floor(y/TILE),d=Math.floor((y+s-1)/TILE);
 for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const l=TILE_OBJ.get(i+','+j);if(!l)continue;for(const o of l)if(o._g!==stamp){o._g=stamp;if(o.no3)continue;if(s<TILE&&(o.x>x+s||o.x+o.w<x||o.y>y+s||o.y+o.h<y))continue;out.push(o)}}
 if(a!==b||c!==d)out.sort((p,q)=>p.layer-q.layer||p.i-q.i);return out}
V.objectsIn=objectsIn;
// paint one square, a few objects at a time so the game never waits for it
function*paint(n){const px=V.q.ground,s=n.s,x=n.i*s,y=n.j*s,k=px/s,cv=pool.pop()||document.createElement('canvas');if(cv.width!==px||cv.height!==px){cv.width=px;cv.height=px}
 const g=cv.getContext('2d',{willReadFrequently:false});g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,px,px);if(!cv._wet){cv._wet=1;cullable(g);wetContext(g)}
 g.save();g.scale(k,k);g.translate(-x,-y);g._mv=0;g.fillStyle='#5f5444';const l=Math.max(x,GX0),t=Math.max(y,GY0),r=Math.min(x+s,WORLD.w),b=Math.min(y+s,WORLD.h);if(r>l&&b>t)g.fillRect(l,t,r-l,b-t);
 const at={x,y},list=objectsIn(x,y,s),small=Math.max(1,.8/k);let t0=performance.now();
 const on=()=>{G=g;CULL=at;TSZ=s;TILE_AT.x=x;TILE_AT.y=y;G3=small;V.painting=true},offf=()=>{G=null;CULL=null;TSZ=TILE;G3=0;V.painting=false};
 for(let q=0;q<list.length;q++){on();try{list[q].draw()}catch(e){V.paintErr=(V.paintErr||0)+1;V.lastErr=e}offf();if(performance.now()-t0>1.6){yield;t0=performance.now()}}
 g.restore();yield;
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=n.l<3?8:4;tx.premultiplyAlpha=true;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;tx.onUpdate=()=>{if(tx.image===cv){tx.source.data=null;pool.push(cv);tx.onUpdate=null}};tx.needsUpdate=true;
 V.R.initTexture(tx);if(n.tex)n.tex.dispose();n.tex=tx;n.px=px;n.state=2}
// which squares are wanted: split until each is small enough for how close it is
function want(l,i,j,px,py,min,out){const s=sizeOf(l),x=i*s,y=j*s,dx=Math.max(x-px,0,px-x-s),dy=Math.max(y-py,0,py-y-s),d=Math.hypot(dx,dy);const n=node(l,i,j);n.d=d;
 if(!n.tex&&n.state===0){n.state=1;queue.push(n)}
 if(l>min&&d<s*V.q.gk){let all=true;const kids=[];for(let a=0;a<2;a++)for(let b=0;b<2;b++)kids.push([i*2+a,j*2+b]);
  for(const [a,b] of kids){const c=node(l-1,a,b);const cx=a*s/2,cy=b*s/2;c.d=Math.hypot(Math.max(cx-px,0,px-cx-s/2),Math.max(cy-py,0,py-cy-s/2));if(!c.tex){all=false;if(c.state===0){c.state=1;queue.push(c)}}}
  if(all){for(const [a,b] of kids)want(l-1,a,b,px,py,min,out);return}}
 out.push(n)}
V.ground=(px,py,speed=0)=>{if(!mat)init();clock=performance.now();const s=sizeOf(TOP),R=V.q.far*100,out=[],min=Math.max(V.q.gmin,speed>2600?3:speed>1400?2:speed>420?1:0);
 for(let i=Math.floor((px-R)/s);i<=Math.floor((px+R)/s);i++)for(let j=Math.floor((py-R)/s);j<=Math.floor((py+R)/s);j++)want(TOP,i,j,px,py,min,out);
 for(const n of nodes.values())if(n.mesh)n.mesh.visible=false;for(const n of out)if(n.tex)meshOf(n).visible=true;
 if(clock-swept>500){swept=clock;sweep()}};
// squares that have not been wanted for four seconds go, and sooner when they add up to more than there is room for (by the clock, not by frames: a slow computer needs the room most)
let swept=0;const sweep=()=>{let b=0;const old=[];for(const n of [...nodes.values()]){if(n.state!==1&&clock-n.at>4000){drop(n);continue}if(n.tex){b+=n.px*n.px*5.4;if(n.state===2&&clock-n.at>600)old.push(n)}}
 if(b>V.room.ground){old.sort((p,q)=>p.at-q.at);for(const n of old){if(b<=V.room.ground)break;b-=n.px*n.px*5.4;drop(n)}}};
// paint what is still missing: coarse squares first, then the closest
V.paintGround=(ms=budget)=>{const t=performance.now();while(performance.now()-t<ms){if(!job){for(let i=queue.length-1;i>=0;i--)if(V.frame-queue[i].seen>8&&clock-queue[i].at>900){queue[i].state=queue[i].tex?2:0;queue.splice(i,1)}if(!queue.length)return true;
   let b=0,bs=1e18;queue.forEach((n,i)=>{const v=(n.d+n.s*.1)/n.s-n.l*.35;if(v<bs){bs=v;b=i}});const n=queue.splice(b,1)[0];job=paint(n);job.n=n}
  if(job.next().done)job=null}return false};
V.groundBusy=()=>queue.length+(job?1:0);
V.groundNear=(x,y,r=2600)=>{let k=0;for(const n of queue)if(n.d<r&&n.s*V.U<=41)k++;if(job&&job.n.d<r)k++;return k};   // squares close by that are still to be painted
// something changed on the ground (a stall smashed, a house boarded up): paint those squares again
V.repaint=r=>{for(const n of nodes.values())if(n.tex&&n.i*n.s<r.x+r.w&&(n.i+1)*n.s>r.x&&n.j*n.s<r.y+r.h&&(n.j+1)*n.s>r.y&&n.state===2){n.state=1;queue.push(n)}};
V.groundVisible=v=>{if(V.groundRoot)V.groundRoot.visible=v};
V.groundStats=()=>({nodes:nodes.size,queue:queue.length,tex:[...nodes.values()].filter(n=>n.tex).length,pool:pool.length});
})();
